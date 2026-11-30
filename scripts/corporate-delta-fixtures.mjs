/** Synthetic replay only: bind existing SQL fixtures to the NEW candidate registry. Never edits originals. */
import{readFile,writeFile,mkdir}from'node:fs/promises';import{createHash}from'node:crypto';import assert from'node:assert/strict'
const[from,out]=process.argv.slice(2);assert(out.startsWith('/tmp/')&&from!==out);await mkdir(out,{recursive:true})
const policy=JSON.parse(await readFile('server/branding/corporate/policy.json','utf8')),hash=s=>createHash('sha256').update(s).digest('hex')
function envelope(e){const c=JSON.parse(e.canonical);c.policy=policy;c.policyCanonical=JSON.stringify(policy);c.policyHash=hash(c.policyCanonical);const canonical=JSON.stringify(c);return{canonical,hash:hash(canonical)}}
for(const label of['with-logo','without-logo']){
 const q=JSON.parse(await readFile(from+'/'+label+'-quote-snapshot.json','utf8'));q.workshop.branding=envelope(q.workshop.branding);await writeFile(out+'/'+label+'-quote-snapshot.json',JSON.stringify(q))
 const source=JSON.parse(await readFile(from+'/'+label+'-closing-source.json','utf8'));source.branding=envelope(source.branding);await writeFile(out+'/'+label+'-closing-source.json',JSON.stringify(source))
 const work=JSON.parse(await readFile(from+'/'+label+'-mp-worker.json','utf8'));work.snapshot.branding=envelope(work.snapshot.branding);Object.assign(work.snapshot.policy,{rendererSource:policy.snapshotRendererSource,brandingHeaderSource:policy.rendererSource,layoutSource:policy.layoutSource});work.snapshot.policyHash=hash(JSON.stringify(work.snapshot.policy));work.canonical=JSON.stringify(work.snapshot);work.snapshotHash=hash(work.canonical);await writeFile(out+'/'+label+'-mp-worker.json',JSON.stringify(work))
}
const draft=JSON.parse(await readFile(from+'/quote-draft-source.json','utf8'));draft.capture=envelope(draft.capture);await writeFile(out+'/quote-draft-source.json',JSON.stringify(draft));await writeFile(out+'/storage-synthetic.json',await readFile(from+'/storage-synthetic.json'))
await writeFile(out+'/FIXTURE_SCOPE.json',JSON.stringify({scope:'SYNTHETIC_PRESENTATION_REPLAY',sourceDelivery:'4406731cf129f1938e62b13743ef4800a9605cc8',businessDataUnchanged:true,newCandidatePolicyOnly:true,newHTTPOrPGAuthorizationTest:false,production:false},null,2)+'\n')
