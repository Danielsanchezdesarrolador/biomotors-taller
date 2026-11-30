/** New template-only synthetic edge cases. No database authority or consumption. */
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {renderMultipuntoLayout} from '../../server/multipunto/pdfLayout'
import {multipuntoPdfModel} from '../../src/ordenes/cp04InspectionPdf'
import {projectSnapshot} from '../../server/multipunto/snapshot'
import {renderMultipunto} from '../../server/branding/corporate/multipunto'
import {quotePdfCorporate} from '../../server/branding/corporate/quote'
import {closingDocumentPdfCorporate} from '../../server/branding/corporate/closing'
import {prepareClosingPacket} from '../../src/entrega/finalPackage'
import UPNG from '../../server/branding/pngCodec'
const out=process.argv[2],bytes=async(p:string)=>new Uint8Array(await readFile(p)),font=await bytes('public/cp05/DejaVuSans.ttf'),logo=await bytes('assets/brand/generated/icon-192.png'),light=await bytes('apps/android/assets/brand/logo-horizontal.png'),dark=await bytes('apps/android/assets/brand/logo-horizontal-dark.png')
const stored=new Map<string,string>(JSON.parse(await readFile(out+'/storage-synthetic.json','utf8'))),load=async(ref:{path:string})=>new Uint8Array(Buffer.from(stored.get('bt-workshop-branding/'+ref.path)!,'base64'))
const work=JSON.parse(await readFile(out+'/with-logo-mp-worker.json','utf8'))
work.snapshot.items.forEach((r:any,i:number)=>{r.state=['ok','attention','immediate','unreviewed'][i%4];r.note=i===1?Array.from({length:30},(_,n)=>`Observación sintética ${n}: conservar contenido íntegro.`).join(' '):'';r.resolution=null})
work.canonical=JSON.stringify(work.snapshot);work.snapshotHash=createHash('sha256').update(work.canonical).digest('hex')
for(const kind of ['draft','final']){work.job.kind=kind;await writeFile(out+'/four-states-long-'+kind+'.pdf',await renderMultipunto(work,{font,light,dark},load))}
const projected=projectSnapshot(work.snapshot),model=multipuntoPdfModel({workshopName:projected.workshop.name,order:{order:{...projected.order,complaint:'',opened_by:projected.scope.workshopId,closed_at:null,updated_at:work.job.created_at},vehicle:{...projected.vehicle,plate_key:null,odometer_km:null}},findings:[],identity:{workshop_id:projected.scope.workshopId,order_id:projected.scope.orderId,vehicle_id:projected.vehicle.id,customer_id:projected.customer.id,ownerName:projected.customer.full_name,modelYear:projected.vehicle.model_year}})
model.rows=projected.items.map(row=>({id:row.id,group:row.category,label:row.name,state:row.state,note:row.note,resolution:row.resolution as 'pending'|'resolved'|'not_applicable'|null,provisional:false}));const count=(state:typeof model.rows[number]['state'])=>model.rows.filter(row=>row.state===state).length;model.counts={total:34,ok:count('ok'),attention:count('attention'),immediate:count('immediate'),unreviewed:count('unreviewed'),provisional:0}
await writeFile(out+'/four-states-historical-layout.pdf',await renderMultipuntoLayout(model,font,{light,dark},{kind:'final',createdAt:work.job.created_at,renderer:'historical-layout-comparison',documentId:work.job.document_id,jobId:work.job.id,revision:work.job.revision,snapshotHash:work.snapshotHash,historyDigest:projected.historyDigest,policyHash:projected.policyHash,policyId:String(work.snapshot.policyId),additional:projected.additional}))
const snapshot=JSON.parse(await readFile(out+'/without-logo-quote-snapshot.json','utf8')),source=JSON.parse(await readFile(out+'/without-logo-closing-source.json','utf8')),packet=prepareClosingPacket(source.quote,source.revision,source.evidence)
for(const [label,w,h]of [['wide',600,100],['square',100,100],['vertical',80,320]]as const){const pixels=new Uint8Array(w*h*4);for(let i=0;i<pixels.length;i+=4){pixels[i]=8;pixels[i+1]=50;pixels[i+2]=130;pixels[i+3]=255}const identity={profile:{name:'TALLER SINTÉTICO CORPORATE PREMIUM',email:'taller@example.invalid',phone:'Sin teléfono',address:'Dirección ficticia'},logo:new Uint8Array(UPNG.encode([pixels.buffer],w,h,0))};await writeFile(out+'/logo-'+label+'-quote.pdf',await quotePdfCorporate(snapshot,{font,logo,identity}));await writeFile(out+'/logo-'+label+'-report.pdf',await closingDocumentPdfCorporate(packet,'report',{font,logo,identity}))}
console.log('CORPORATE_VISUAL_EDGE_PDFS_GENERATED 8')
