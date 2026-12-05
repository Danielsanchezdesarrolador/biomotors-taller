import { createHash, timingSafeEqual } from 'node:crypto'

const digest = value => createHash('sha256').update(value).digest()
const equal = (left, right) => timingSafeEqual(digest(left), digest(right))

export function validWorkerIngressJwt(value) {
  return value.length <= 8192 - 'Bearer '.length && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)
}

export function workerAuthorization(request, keyHeader, workerKey, ingressJwt) {
  const offered = request.headers.get(keyHeader) ?? ''
  const authorization = request.headers.get('authorization') ?? ''
  const originAbsent = !request.headers.has('origin')
  const workerHeaderWithinLimit = offered.length <= 256
  const authorizationWithinLimit = authorization.length <= 8192
  // RFC 6750 defines a case-insensitive scheme followed by one or more ASCII spaces.
  const bearer = authorizationWithinLimit ? /^Bearer +([A-Za-z0-9._~+/-]+=*)$/i.exec(authorization) : null
  const workerKeyMatches = workerKey.length >= 32 && workerHeaderWithinLimit && equal(offered, workerKey)
  const serviceTokenMatches = validWorkerIngressJwt(ingressJwt) && bearer !== null && equal(bearer[1], ingressJwt)
  return {
    originAbsent, workerHeaderWithinLimit, authorizationWithinLimit,
    bearerValid: bearer !== null, workerKeyMatches, serviceTokenMatches,
    canonicalForm: bearer !== null && authorization === 'Bearer ' + bearer[1],
    authorized: originAbsent && workerKeyMatches && serviceTokenMatches,
  }
}
