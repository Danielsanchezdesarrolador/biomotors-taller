/** Native runtime replay of the EXACT sources captured by the four real HTTP paths. */
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {quotePdf} from '../../src/cp05/pdf'
import {closingDocumentPdf} from '../../server/branding/closingRenderer'
import {prepareClosingPacket} from '../../src/entrega/finalPackage'
import {renderHeader,headerCapture} from '../../server/branding/headerRenderer'
import {renderMultipunto} from '../../server/branding/multipuntoRenderer'
const [out,destination]=process.argv.slice(2);await mkdir(destination,{recursive:true});globalThis.fetch=async()=>{throw Error('NETWORK_FORBIDDEN')}
const bytes=async(p:string)=>new Uint8Array(await readFile(p)),font=await bytes('public/cp05/DejaVuSans.ttf'),logo=await bytes('assets/brand/generated/icon-192.png'),light=await bytes('apps/android/assets/brand/logo-horizontal.png'),dark=await bytes('apps/android/assets/brand/logo-horizontal-dark.png')
const stored=new Map<string,string>(JSON.parse(await readFile(out+'/storage-synthetic.json','utf8'))),load=async(ref:{path:string})=>new Uint8Array(Buffer.from(stored.get('bt-workshop-branding/'+ref.path)!,'base64')),hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex'),results=[]
for(const label of ['without-logo','with-logo']){
 const snapshot=JSON.parse(await readFile(out+'/'+label+'-quote-snapshot.json','utf8')),work=JSON.parse(await readFile(out+'/'+label+'-mp-worker.json','utf8')),source=JSON.parse(await readFile(out+'/'+label+'-closing-source.json','utf8'))
 const packet=prepareClosingPacket(source.quote,source.revision,source.evidence),capture=await headerCapture(source.branding,source.quote.workshop_id,'execution')
 const renders={quote:async()=>renderHeader(await quotePdf(snapshot,{font,logo}),snapshot.workshop.branding,snapshot.workshop.id,'quote',load),multipunto:()=>renderMultipunto(work,{font,light,dark},load),report:async()=>renderHeader(await closingDocumentPdf({...packet,workshop:{id:packet.workshop.id,name:capture.profile.name}},'report',{font,logo}),source.branding,packet.workshop.id,'execution',load),handover:async()=>renderHeader(await closingDocumentPdf({...packet,workshop:{id:packet.workshop.id,name:capture.profile.name}},'handover',{font,logo}),source.branding,packet.workshop.id,'execution',load)}
 for(const [family,render]of Object.entries(renders)){
  const a=await render(),b=await render(),original=await bytes(out+'/'+label+'-'+family+'.pdf');await writeFile(destination+'/'+label+'-'+family+'-1.pdf',a);await writeFile(destination+'/'+label+'-'+family+'-2.pdf',b)
  assert.equal(hash(a),hash(b),'native repeatability '+label+family);assert.equal(hash(a),hash(original),'real HTTP original '+label+family)
  results.push({sample:label+'-'+family,firstSHA256:hash(a),secondSHA256:hash(b),httpSHA256:hash(original),bytes:a.length})
 }
}
await writeFile(destination+'/identity.json',JSON.stringify({runtime:process.versions,results},null,2)+'\n');console.log('BRANDING_NATIVE_REAL_ROUTE_IDENTITY_PASS',results.length)
