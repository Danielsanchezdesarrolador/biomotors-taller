/** Replay exact HTTP-generated workers in two native runtimes, network forbidden. */
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {renderMultipunto as renderCompact} from '../../server/multipunto/compact/renderer'
import {renderMultipunto} from '../../server/branding/corporate/multipunto'
const [out,destination]=process.argv.slice(2);await mkdir(destination,{recursive:true});globalThis.fetch=async()=>{throw Error('NETWORK_FORBIDDEN')}
const bytes=async(p:string)=>new Uint8Array(await readFile(p)),font=await bytes('public/cp05/DejaVuSans.ttf'),light=await bytes('apps/android/assets/brand/logo-horizontal.png'),dark=await bytes('apps/android/assets/brand/logo-horizontal-dark.png')
const stored=new Map<string,string>(JSON.parse(await readFile(out+'/storage-synthetic.json','utf8'))),load=async(ref:{path:string})=>new Uint8Array(Buffer.from(stored.get('bt-workshop-branding/'+ref.path)!,'base64')),hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),results=[]
for(const label of ['without-logo-draft','without-logo-final','with-logo-draft','with-logo-final','historical5']){
 const work=JSON.parse(await readFile(out+'/'+label+'-worker.json','utf8')),render=label==='historical5'?renderMultipunto:renderCompact
 const a=await render(work,{font,light,dark},load),b=await render(work,{font,light,dark},load),original=await bytes(out+'/'+label+'.pdf')
 await writeFile(destination+'/'+label+'-1.pdf',a);await writeFile(destination+'/'+label+'-2.pdf',b)
 assert.equal(hash(a),hash(b),'native repeatability '+label);assert.equal(hash(a),hash(original),'real HTTP original '+label)
 results.push({sample:label,firstSHA256:hash(a),secondSHA256:hash(b),httpSHA256:hash(original),bytes:a.length})
}
await writeFile(destination+'/identity.json',JSON.stringify({runtime:process.versions,results},null,2)+'\n');console.log('COMPACT_NATIVE_REAL_ROUTE_IDENTITY_PASS',results.length)
