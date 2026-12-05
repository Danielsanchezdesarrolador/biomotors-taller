import { productionOrigin } from './productionBinding.js'

export function productionFetch(send: (url: string, init: RequestInit) => Promise<Response>) {
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : 'url' in input ? input.url : input.href)
    if (url.origin !== productionOrigin || url.username || url.password)
      throw new Error('ANDROID_REQUEST_DENIED')

    const request = typeof input === 'object' && 'url' in input ? input : undefined
    const signal = init?.signal ?? request?.signal
    const controller = new AbortController()
    const abort = () => controller.abort()
    if (signal?.aborted) abort()
    else signal?.addEventListener('abort', abort, { once: true })
    const timer = setTimeout(abort, 12000)
    try {
      return await send(url.href, { method: request?.method, headers: request?.headers, body: request?.body,
        ...init, signal: controller.signal, redirect: 'error', credentials: 'omit' })
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
    }
  }
}
