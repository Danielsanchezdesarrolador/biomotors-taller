// Each SecureStore key is a single record. The head is the only publication point.
export type Vault = {
  getItem(key: string): Promise<string | null>
  setItem(key: string, value: string): Promise<void>
  removeItem(key: string): Promise<void>
}

type Slot = 'a' | 'b'
type Head = { marker: null | typeof tombstone; slot: null } |
  { marker: string; slot: Slot; size: number; digest: string }
const maxParts = 32
const partSize = 400
const tombstone = 'deleted'

function count(marker: string) {
  const size = Number(marker)
  if (!/^[1-9][0-9]*$/.test(marker) || size > maxParts) throw Error('SECURE_RECORD_CORRUPT')
  return size
}

export function secureJournal(store: Vault, hash: (value: string) => Promise<string>): Vault {
  const queue = new Map<string, Promise<unknown>>()
  async function serial<T>(key: string, task: () => Promise<T>) {
    const operation = (queue.get(key) ?? Promise.resolve()).catch(() => {}).then(task)
    queue.set(key, operation)
    try {
      return await operation
    } finally {
      if (queue.get(key) === operation) queue.delete(key)
    }
  }
  const prefix = (key: string, slot: Slot) => key + '.journal.' + slot
  async function copy(key: string, size: number) {
    const parts = await Promise.all(Array.from({ length: size }, (_, i) => store.getItem(key + '.' + i)))
    if (parts.some(part => part === null)) throw Error('SECURE_RECORD_CORRUPT')
    return parts.join('')
  }
  async function head(key: string): Promise<Head> {
    const marker = await store.getItem(key + '.journal.head')
    if (marker === null || marker === tombstone) return { marker, slot: null }
    const [slot, size, digest, ...extra] = marker.split(':')
    if ((slot !== 'a' && slot !== 'b') || !/^[a-f0-9]{64}$/.test(digest ?? '') || extra.length)
      throw Error('SECURE_RECORD_CORRUPT')
    return { marker, slot, size: count(size), digest }
  }
  async function erase(key: string, legacy = false) {
    const marker = await store.getItem(key + '.parts')
    if (marker === null && !legacy) return
    // Legacy deletion removed its marker first. Sweep the historical maximum.
    const size = legacy ? maxParts : count(marker!)
    for (let i = 0; i < size; i++) await store.removeItem(key + '.' + i)
    await store.removeItem(key + '.parts')
  }
  async function retireLegacy(key: string) {
    const retired = key + '.journal.legacy-retired'
    if (await store.getItem(retired) === '1') return
    await erase(key, true)
    await store.setItem(retired, '1')
  }
  async function sweep(key: string, live: Slot | null) {
    for (const slot of ['a', 'b'] as const) {
      if (slot !== live) {
        try { await erase(prefix(key, slot)) } catch { /* Later operations retry cleanup. */ }
      }
    }
    try { await retireLegacy(key) } catch { /* A committed head never reads the legacy copy. */ }
  }
  return {
    getItem: key => serial(key, async () => {
      const state = await head(key)
      if (state.marker === null) {
        const old = await store.getItem(key + '.parts')
        return old === null ? null : copy(key, count(old))
      }
      let value = null
      if (state.slot) {
        value = await copy(prefix(key, state.slot), state.size)
        if (await hash(value) !== state.digest) throw Error('SECURE_RECORD_CORRUPT')
      }
      await sweep(key, state.slot)
      return value
    }),
    setItem: (key, value) => serial(key, async () => {
      const chars = Array.from(value)
      const size = Math.ceil(chars.length / partSize)
      if (size > maxParts || !size) throw Error('SECURE_RECORD_LIMIT')
      const previous = await head(key)
      const slot = previous.slot === 'a' ? 'b' : 'a'
      const target = prefix(key, slot)
      await erase(target)
      await store.setItem(target + '.parts', String(size))
      for (let i = 0; i < size; i++)
        await store.setItem(target + '.' + i, chars.slice(i * partSize, (i + 1) * partSize).join(''))
      const digest = await hash(value)
      if (await hash(await copy(target, size)) !== digest) throw Error('SECURE_RECORD_CORRUPT')
      await store.setItem(key + '.journal.head', [slot, size, digest].join(':'))
      await sweep(key, slot)
    }),
    removeItem: key => serial(key, async () => {
      await store.setItem(key + '.journal.head', tombstone)
      await sweep(key, null)
    }),
  }
}
