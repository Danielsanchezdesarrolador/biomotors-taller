export const path = '/hooks/resend'
export const maxBytes = 65_536
export const providerHeaders = ['svix-id','svix-timestamp','svix-signature']
export const hopHeaders = ['x-bt-hop-time','x-bt-hop-signature']
export const deliveryEvent = 'email.delivered'
export const webhookSecretValid = value => typeof value === 'string' &&
  /^whsec_[A-Za-z0-9+/]{24,}={0,2}$/.test(value)
const encoder = new TextEncoder()
const bytes = value => Uint8Array.from(atob(value), char => char.charCodeAt(0))
const base64 = /^[A-Za-z0-9+/]{43}=$/
const base64url = /^[A-Za-z0-9_-]{43}$/
const eventId = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$/
const timestamp = /^\d{10}$/

export function senderOf(value) {
  if(typeof value!=='string'||value.length>256||/[\x00-\x1f\x7f]/.test(value))return ''
  const display=/^[^<>,;]+ <([^<>]+)>$/.exec(value)
  const sender=display?.[1]??value
  return addressValid(sender)?sender.toLowerCase():''
}
export const addressValid = address => typeof address==='string'&&address.length<=254&&/^[^\s<>,;@]+@[^\s<>,;@]+\.[^\s<>,;@]+$/.test(address)
export const hopSecretValid = value => typeof value==='string' && base64url.test(value)

const key = (decoded, usage) => crypto.subtle.importKey('raw',decoded,{name:'HMAC',hash:'SHA-256'},false,[usage])
const join = (prefix, body) => {
  const head=encoder.encode(prefix)
  const wire=new Uint8Array(head.length+body.length)
  wire.set(head); wire.set(body,head.length)
  return wire
}
const seconds=now=>Math.floor(now/1000)
const fresh=(value,now,window)=>typeof value==='string'&&timestamp.test(value)&&Math.abs(seconds(now)-Number(value))<=window
export function providerShape(headers) {
  const [id,ts,sig]=providerHeaders.map(name=>headers[name])
  return typeof id==='string'&&eventId.test(id)&&typeof ts==='string'&&timestamp.test(ts)&&
    typeof sig==='string'&&sig.length<=2048&&sig.length>0
}
export async function verifyProvider(secret, headers, raw, now=Date.now()) {
  if(!providerShape(headers)||!fresh(headers['svix-timestamp'],now,300))return false
  const wire=join(headers['svix-id']+'.'+headers['svix-timestamp']+'.',raw)
  const hmac=await key(bytes(secret.slice(6)),'verify')
  for(const sig of headers['svix-signature'].split(' ')){
    if(sig.startsWith('v1,')&&base64.test(sig.slice(3))&&
      await crypto.subtle.verify('HMAC',hmac,bytes(sig.slice(3)),wire))return true
  }
  return false
}
function hopWire(ts, headers, raw) {
  // JSON framing is unambiguous even when a provider signature header contains spaces.
  return join(JSON.stringify(['BT-RESEND-HOP-1','POST',path,ts,...providerHeaders.map(name=>headers[name])])+'\n',raw)
}
const hopBytes=secret=>bytes(secret.replaceAll('-','+').replaceAll('_','/')+'=')
export function hopShape(headers, now=Date.now()){
  return fresh(headers[hopHeaders[0]],now,60)&&
    typeof headers[hopHeaders[1]]==='string'&&base64.test(headers[hopHeaders[1]])
}
export async function signHop(secret, headers, raw, now=Date.now()) {
  const ts=String(seconds(now))
  const sig=await crypto.subtle.sign('HMAC',await key(hopBytes(secret),'sign'),hopWire(ts,headers,raw))
  return {[hopHeaders[0]]:ts,[hopHeaders[1]]:btoa(String.fromCharCode(...new Uint8Array(sig)))}
}
export async function verifyHop(secret, headers, raw, now=Date.now()){
  return hopSecretValid(secret)&&providerShape(headers)&&hopShape(headers,now)&&
    await crypto.subtle.verify('HMAC',await key(hopBytes(secret),'verify'),bytes(headers[hopHeaders[1]]),
      hopWire(headers[hopHeaders[0]],headers,raw))
}

// Shared by the perimeter and direct Edge entry points. Bound time even with a stalled sender.
export async function readIngressBody(request) {
  const length = request.headers.get('content-length')
  if (length !== null && (!/^\d+$/.test(length) || Number(length)>maxBytes)) return null
  if (!request.body) return new Uint8Array()
  const buffer = new Uint8Array(maxBytes)
  const reader = request.body.getReader()
  let offset = 0
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    void reader.cancel().catch(() => {})
  }, 5000)
  try {
    for (;;) {
      const {done,value} = await reader.read()
      if (timedOut) throw Error('BODY_TIMEOUT')
      if (done) return buffer.subarray(0,offset)
      if (offset+value.length>maxBytes) {
        void reader.cancel().catch(() => {})
        return null
      }
      buffer.set(value,offset)
      offset += value.length
    }
  } finally { clearTimeout(timer); reader.releaseLock() }
}

export const decodeEvent = raw => JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw))
export const pickHeaders = (headers, names) => Object.fromEntries(names.map(name => [name,headers.get(name)]))
