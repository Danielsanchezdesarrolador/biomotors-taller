// Custodian-only offline adapter. Inputs and stdout contain recipient data, so only use
// protected local files. Never include this output in a Git or CI artifact.
import { readFileSync } from 'node:fs'
import { recipientEvidence } from './recipient-evidence.mjs'

if (process.argv.length !== 6) {
 console.error('Uso: node verify-evidence.mjs Buzon.json Autorizacion.json BuzonPublico.pem AutorizacionPublica.pem')
 process.exitCode=2
} else {
 try {
  const [mailbox,authorization,mailboxKey,authorizationKey]=process.argv.slice(2).map(path=>readFileSync(path,'utf8'))
  const record=recipientEvidence(JSON.parse(mailbox),JSON.parse(authorization),{mailboxKey,authorizationKey})
  process.stdout.write(JSON.stringify(record)+'\n')
 } catch {
  console.error('EMAIL_EVIDENCE_REJECTED')
  process.exitCode=1
 }
}
