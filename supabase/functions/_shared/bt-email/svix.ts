import { Webhook } from 'npm:standardwebhooks@1.0.0'

export function verifyResendSignature(secret: string) {
  const verifier = new Webhook(secret)
  return ({ raw, headers }: { raw: Uint8Array; headers: Record<string, string> }) => {
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(raw)
    return verifier.verify(text, {
      'webhook-id': headers.id, 'webhook-timestamp': headers.timestamp, 'webhook-signature': headers.signature,
    })
  }
}
