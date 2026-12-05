type PreviewFile = {
  name: string
  create: () => void
  write: (bytes: Uint8Array) => void
  erase: () => void
  contentUri: () => Promise<string>
}

const pdfSuffix = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.pdf$/
export const previewLifetimeMs = 5 * 60 * 1000

export function previewCustody(port: {
  newFile: () => PreviewFile
  files: () => Pick<PreviewFile, 'name' | 'erase'>[]
  open: (uri: string) => Promise<unknown>
  now: () => number
}, prefix: string) {
  const active = new Map<string, { cancel: () => void; deadline: number }>()
  function reap() {
    for (const lease of active.values()) {
      if (port.now() >= lease.deadline) lease.cancel()
    }
    try {
      for (const file of port.files()) {
        if (!active.has(file.name) && file.name.startsWith(prefix) && pdfSuffix.test(file.name.slice(prefix.length))) {
          try { file.erase() } catch { /* Retry orphan cleanup on foreground. */ }
        }
      }
    } catch { /* Cache can be temporarily unavailable. */ }
  }
  return {
    reap,
    closeAll: () => {
      for (const lease of active.values()) lease.cancel()
      reap()
    },
    async view(bytes: Uint8Array, assertCurrent: () => void, signal: AbortSignal) {
      assertCurrent()
      if (signal.aborted || active.size > 0) throw Error('PREVIEW_UNAVAILABLE')
      const file = port.newFile()
      const deadline = port.now() + previewLifetimeMs
      let closed = false
      function cancel() {
        if (closed) return
        closed = true
        clearTimeout(timer)
        signal.removeEventListener('abort', cancel)
        active.delete(file.name)
        try { file.erase() } catch { /* The orphan remains eligible for reaping. */ }
      }
      const timer = setTimeout(cancel, previewLifetimeMs)
      signal.addEventListener('abort', cancel, { once: true })
      active.set(file.name, { cancel, deadline })
      try {
        file.create()
        file.write(bytes)
        const uri = await file.contentUri()
        if (closed || port.now() >= deadline || !uri.startsWith('content://')) throw Error('PREVIEW_UNAVAILABLE')
        assertCurrent()
        await port.open(uri)
      } finally {
        cancel()
      }
    },
  }
}
