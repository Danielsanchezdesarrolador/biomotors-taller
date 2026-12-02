import { DurableObject } from 'cloudflare:workers'
import { initialize, reserve } from './ledger.mjs'

const LIMIT = 8192
const KEY = /^[A-Za-z0-9_-]{43}$/
const DIGEST = /^[a-f0-9]{64}$/
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const ALLOWED_UPSTREAM_ERRORS = new Set([400, 403, 404, 408, 409, 413, 415, 422, 429, 503])
const encoder = new TextEncoder()

export class SelfregRateLedger extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    initialize(ctx.storage.sql)
  }

  async fetch(request) {
    try {
      if (request.method !== 'POST' || new URL(request.url).pathname !== '/reserve') return new Response(null, { status: 404 })
      const client = await request.text()
      if (!DIGEST.test(client)) return new Response(null, { status: 400 })
      const status = this.ctx.storage.transactionSync(() => reserve(this.ctx.storage.sql, client, Date.now()))
      if (status === 204) await this.ctx.storage.sync()
      return new Response(null, { status })
    } catch {
      return new Response(null, { status: 503 })
    }
  }
}

function makeResponse(status, origin, value) {
  const headers = new Headers({
    'Cache-Control': 'no-store', Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
  })
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin)
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    headers.set('Access-Control-Allow-Headers', 'content-type, apikey')
  }
  if (status === 204) return new Response(null, { status, headers })
  return Response.json(value ?? { error: status === 429 ? 'RATE_LIMIT' : status === 503 ? 'UNAVAILABLE' : 'REJECTED' }, { status, headers })
}

function trustedIp(request) {
  // Only valid at the dedicated Cloudflare ingress after checking zone isolation.
  if (request.headers.has('CF-Worker')) return null
  const ip = request.headers.get('CF-Connecting-IP') ?? ''
  if (/^(?:0|[1-9][0-9]{0,2})(?:\.(?:0|[1-9][0-9]{0,2})){3}$/.test(ip) &&
      ip.split('.').every(part => Number(part) <= 255)) return ip
  if (!ip.includes(':') || !/^[0-9a-f:.]{2,45}$/i.test(ip)) return null
  try {
    const canonical = new URL('https://[' + ip + ']').hostname
    const mapped = /^\[::ffff:([a-f\d]{1,4}):([a-f\d]{1,4})\]$/i.exec(canonical)
    if (!mapped) return canonical
    const [a, b] = mapped.slice(1).map(hex => parseInt(hex, 16))
    return [a >> 8, a & 255, b >> 8, b & 255].join('.')
  } catch {
    return null
  }
}

async function fingerprint(ip, key) {
  const secret = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const bytes = await crypto.subtle.sign('HMAC', secret, encoder.encode(ip))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}

function within(promise, timeout) {
  let id
  return Promise.race([
    promise,
    new Promise((_, reject) => { id = setTimeout(() => reject(Error('DEADLINE')), timeout) }),
  ]).finally(() => clearTimeout(id))
}

async function limitedBody(stream, timeout) {
  if (!stream) return { status: 400 }
  const reader = stream.getReader()
  const buffer = new Uint8Array(LIMIT)
  let size = 0
  try {
    return await within((async () => {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return { data: buffer.subarray(0, size) }
        if (size + value.byteLength > LIMIT) return { status: 413 }
        buffer.set(value, size)
        size += value.byteLength
      }
    })(), timeout)
  } catch {
    return { status: 408 }
  } finally {
    void reader.cancel().catch(() => {})
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.protocol !== 'https:' || url.host !== env.BT_SELFREG_PUBLIC_HOST || url.pathname !== '/client-selfreg')
      return makeResponse(404)
    if (url.href.includes('?')) return makeResponse(400)
    if (!['OPTIONS', 'POST'].includes(request.method)) return makeResponse(405)
    const origin = request.headers.get('Origin')
    if (!/^https:\/\/[^/:?#@]+(?::[0-9]+)?$/.test(env.BT_SELFREG_ALLOWED_ORIGIN ?? '') ||
        origin !== env.BT_SELFREG_ALLOWED_ORIGIN) return makeResponse(403)
    if (env.BT_SELFREG_PERIMETER_ENABLED !== 'true' ||
        !KEY.test(env.BT_SELFREG_PERIMETER_KEY ?? '') ||
        !KEY.test(env.BT_SELFREG_CLIENT_HMAC_KEY ?? '') ||
        env.BT_SELFREG_PERIMETER_KEY === env.BT_SELFREG_CLIENT_HMAC_KEY ||
        !/^sb_publishable_[A-Za-z0-9_-]+$/.test(env.BT_SELFREG_GATEWAY_APIKEY ?? '') ||
        !/^https:\/\/[a-z0-9-]+\.supabase\.co\/functions\/v1\/bt-client-selfreg-submit$/.test(env.BT_SELFREG_UPSTREAM_URL ?? ''))
      return makeResponse(503, origin)

    const ip = trustedIp(request)
    if (!ip) return makeResponse(403, origin)
    const type = request.headers.get('Content-Type')
    if (request.method === 'OPTIONS' && request.body) return makeResponse(400, origin)
    if (request.method === 'POST' && type?.split(';', 1)[0].trim().toLowerCase() !== 'application/json')
      return makeResponse(415, origin)
    const length = request.headers.get('Content-Length')
    if (length !== null && (!/^\d+$/.test(length) || Number(length) > LIMIT)) return makeResponse(413, origin)

    try {
      const client = await fingerprint(ip, env.BT_SELFREG_CLIENT_HMAC_KEY)
      const stub = env.SELFREG_LIMITER.get(env.SELFREG_LIMITER.idFromName('selfreg-global-v1'))
      const limit = await within(stub.fetch('https://rate.invalid/reserve', { method: 'POST', body: client }), 3000)
      if (limit.status !== 204) return makeResponse(limit.status === 429 ? 429 : 503, origin)

      const body = request.method === 'POST' ? await limitedBody(request.body, 5000) : {}
      if (body.status) return makeResponse(body.status, origin)
      const headers = new Headers({
        Origin: origin, apikey: env.BT_SELFREG_GATEWAY_APIKEY,
        'X-BT-Selfreg-Perimeter': env.BT_SELFREG_PERIMETER_KEY,
      })
      if (request.method === 'POST') headers.set('Content-Type', type)
      const upstream = await fetch(env.BT_SELFREG_UPSTREAM_URL, {
        method: request.method, headers, body: body.data, redirect: 'manual', signal: AbortSignal.timeout(12000),
      })
      if (request.method === 'OPTIONS' && upstream.status === 204) return makeResponse(204, origin)
      if (request.method === 'POST' && upstream.status === 200 && env.BT_SELFREG_WORKSHOP_NOTICE_ENABLED === 'true') {
        const requested = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body.data))
        if (requested?.action !== 'notice') return makeResponse(503, origin)
        const answer = await limitedBody(upstream.body, 3000)
        if (answer.status) return makeResponse(503, origin)
        const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(answer.data))
        if (typeof value?.name !== 'string' || typeof value?.text !== 'string' ||
            !/^SELFREG-CL-[0-9]{8}-[1-9][0-9]{0,2}$/.test(value?.version ?? '') || !DIGEST.test(value?.hash ?? ''))
          return makeResponse(503, origin)
        return makeResponse(200, origin, { name: value.name, version: value.version, hash: value.hash, text: value.text })
      }
      if (request.method === 'POST' && upstream.status === 409 && env.BT_SELFREG_WORKSHOP_NOTICE_ENABLED === 'true') {
        const answer = await limitedBody(upstream.body, 3000)
        if (answer.status) return makeResponse(503, origin)
        const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(answer.data))
        return makeResponse(409, origin, { error: value?.error === 'NOTICE_CHANGED' ? 'NOTICE_CHANGED' : 'REJECTED' })
      }
      if (request.method === 'POST' && upstream.status === 202) {
        const answer = await limitedBody(upstream.body, 3000)
        if (answer.status) return makeResponse(503, origin)
        const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(answer.data))
        if (value?.status === 'received' && typeof value.receipt === 'string' && UUID.test(value.receipt))
          return makeResponse(202, origin, { status: 'received', receipt: value.receipt })
        return makeResponse(503, origin)
      }
      if (upstream.body) void upstream.body.cancel().catch(() => {})
      return makeResponse(ALLOWED_UPSTREAM_ERRORS.has(upstream.status) ? upstream.status : 503, origin)
    } catch {
      return makeResponse(503, origin)
    }
  },
}
