export const perimeterKeyPattern = /^[A-Za-z0-9_-]{43}$/
const header = 'x-bt-selfreg-perimeter'
const encoder = new TextEncoder()
const challenge = encoder.encode('BT-SELFREG-PERIMETER-1')
const algorithm = {name:'HMAC',hash:'SHA-256'}
const importKey = (key: string, usage: 'sign'|'verify') =>
  crypto.subtle.importKey('raw',encoder.encode(key),algorithm,false,[usage])

export function requireSelfregPerimeter(key: string, handler: (request: Request) => Promise<Response>) {
  const expected = perimeterKeyPattern.test(key)
    ? importKey(key,'sign').then(secret=>crypto.subtle.sign('HMAC',secret,challenge))
    : null
  return async (request: Request) => {
    if (!expected) return Response.json({error:'UNAVAILABLE'}, {status:503,headers:{'Cache-Control':'no-store'}})
    const provided = request.headers.get(header)
    // Native HMAC verification avoids comparing secrets in application code.
    if (!provided || !perimeterKeyPattern.test(provided) ||
        !await crypto.subtle.verify('HMAC',await importKey(provided,'verify'),await expected,challenge)) {
      return Response.json({error:'NOT_FOUND'}, {status:404,headers:{'Cache-Control':'no-store'}})
    }
    return handler(request)
  }
}
