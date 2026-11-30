/** Frozen MP5 geometry reference from the identical synthetic model. Not an emission. */
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {renderMultipunto} from '../../server/branding/corporate/multipunto'
const out=process.argv[2],policy=JSON.parse(await readFile(out+'/historical5-worker.json','utf8')).snapshot.policy,stored=new Map<string,string>(JSON.parse(await readFile(out+'/storage-synthetic.json','utf8')))
const bytes=async(p:string)=>new Uint8Array(await readFile(p)),assets={font:await bytes('public/cp05/DejaVuSans.ttf'),light:await bytes('apps/android/assets/brand/logo-horizontal.png'),dark:await bytes('apps/android/assets/brand/logo-horizontal-dark.png')}
for(const label of ['without-logo','with-logo']){
 const work=JSON.parse(await readFile(out+'/'+label+'-final-worker.json','utf8'));work.snapshot.policy=policy;work.canonical=JSON.stringify(work.snapshot);work.snapshotHash=createHash('sha256').update(work.canonical).digest('hex')
 await writeFile(out+'/'+label+'-frozen5-reference.pdf',await renderMultipunto(work,assets,async ref=>new Uint8Array(Buffer.from(stored.get('bt-workshop-branding/'+ref.path)!,'base64'))))
}
