// Focused loopback browser contract. Real MP issuance and renderer are proved separately.
const {chromium,webkit}=require('playwright')
const {PDFDocument}=require('pdf-lib')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const {spawn}=require('node:child_process')

const engine=process.argv[2]??'chromium'
const out=process.env.BT_MPF_EVIDENCE
assert.ok(out&&['chromium','webkit'].includes(engine))
const base='http://127.0.0.1:5252'
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const pdf=async title=>{
 const doc=await PDFDocument.create()
 doc.addPage().drawText(title)
 return Buffer.from(await doc.save())
}
function originalsInZip(zip){
 const entries=[]
 let offset=0
 while(zip.readUInt32LE(offset)===0x04034b50){
  const nameEnd=offset+30+zip.readUInt16LE(offset+26)
  const end=nameEnd+zip.readUInt32LE(offset+18)
  entries.push({name:zip.toString('utf8',offset+30,nameEnd),hash:sha(zip.subarray(nameEnd,end))})
  offset=end
 }
 assert.equal(zip.readUInt16LE(zip.length-12),entries.length)
 return entries
}
async function run(){
 fs.mkdirSync(out,{recursive:true})
 const executable=engine==='webkit'?webkit.executablePath():'/usr/bin/chromium'
 if(engine==='webkit')assert.match(executable,/webkit-2388/)
 assert.equal(require('playwright/package.json').version,'1.65.1')
 const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--config','vite.harness.config.ts','--host','127.0.0.1','--port','5252','--strictPort'],
  {env:{...process.env,VITE_BT_MULTIPUNTO_V2_ENABLED:'true'},stdio:'inherit'})
 let browser
 try{
  for(let attempt=0;attempt<100;attempt++){
   if(server.exitCode!==null)throw Error('LOOPBACK_HARNESS_EXITED')
   if(await fetch(base+'/archive-commercial-delta.html').then(r=>r.ok).catch(()=>false))break
   await new Promise(resolve=>setTimeout(resolve,150))
  }
  browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{}:{executablePath:executable,args:['--no-sandbox']})
  const [quote,report,handover]=await Promise.all(['COTIZACION','INFORME','CONSTANCIA'].map(pdf))
  const inspection=process.env.BT_MP_FINAL_PDF?fs.readFileSync(process.env.BT_MP_FINAL_PDF):await pdf('INSPECCION MULTIPUNTO DEFINITIVA SINTETICA')
  const wid=id(1),orderId=id(4),rid=id(6),docId=id(90),quoteId=id(5)
  const metadata=(w,o)=>({id:docId,revision:2,workshop_id:w,order_id:o,pdf_hash:sha(inspection),byte_length:inspection.length})
  const row={workshopId:wid,revisionId:rid,quoteId,orderId,vehicleId:id(3),customerId:id(2),revision:1,number:1,issuedAt:'2026-11-27T12:00:00Z',customerName:'Cliente sintético UX-007',plate:'QA1234',total:1000,complete:true,canArchive:false,customerArchived:false,vehicleArchived:false,orderCancelled:false,deliveryId:id(15),quoteStatus:'issued'}
  const bytes=[quote,report,handover]
  const manifest=['quote','report','handover'].map((kind,i)=>({kind,fileName:kind+'.pdf',bucket:i===0?'cp05-quote-documents':'bt-closing-documents',
   path:i===0?wid+'/quotes/'+quoteId+'/r1/'+'a'.repeat(64)+'.pdf':wid+'/closings/'+orderId+'/'+rid+'/'+id(15)+'/'+kind+'/'+sha(bytes[i])+'.pdf',
   sha256:sha(bytes[i]),byteLength:bytes[i].length,contentType:'application/pdf'}))
  const evidence=[]
  async function page(){
   const tab=await browser.newPage({viewport:{width:390,height:900},acceptDownloads:true,serviceWorkers:'block'})
   tab.setDefaultTimeout(10000)
   const errors=[],unexpected=[]
   tab.on('pageerror',error=>errors.push(error.message))
   await tab.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin===base||url.protocol==='chrome-extension:'||url.protocol==='chrome:')return route.continue()
    unexpected.push(url.origin)
    return route.abort()
   })
   return {tab,clean:async()=>{assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);await tab.close()}}
  }
  const json=(route,data,status=200)=>route.fulfill({json:data,status})
  const binary=(route,body,contentType='application/pdf')=>route.fulfill({body,contentType})
  const opened=await page(),tab=opened.tab
  let mode='final',zip3,reads=0,zipCalls=0
  await tab.route('**/archive-delta/*',async route=>{
   const action=new URL(route.request().url()).pathname.split('/').at(-1),body=route.request().postDataJSON()
   switch(action){
    case 'identity':return json(route,{data:{user:{id:id(7),email_confirmed_at:'confirmed'}},error:null})
    case 'rpc':{
     assert.equal(body.args.p_workshop_id,wid)
     if(body.name==='bt_final_archive_catalog')return json(route,{data:[row],error:null})
     if(body.name==='bt_final_archive_document'){
      assert.equal(body.args.p_revision_id,rid)
      const {workshopId,revisionId,quoteId,orderId,vehicleId,customerId,revision,issuedAt,complete}=row
      return json(route,{data:{workshopId,revisionId,quoteId,orderId,vehicleId,customerId,revision,issuedAt,complete,documents:manifest},error:null})
     }
     assert.equal(body.name,'bt_commercial_status')
     return json(route,{data:{workshopId:wid,plan:'full'},error:null})
    }
    case 'document':
     assert.equal(body.workshopId,wid)
     if(body.endpoint==='bt-final-archive'){
      assert.equal(body.revisionId,rid)
      assert.equal(body.action,'zip')
      assert.match(body.requestId,/^[a-f0-9-]{36}$/)
      zipCalls++
      return binary(route,zip3,'application/zip')
     }
     assert.equal(body.endpoint,'bt-multipunto-documents')
     assert.equal(body.version,2)
     assert.equal(body.orderId,orderId)
     if(body.action==='info')return json(route,{version:2,workshopId:wid,orderId,plan:'full',originals:mode==='empty'?[]:[metadata(mode==='wrong-workshop'?id(99):wid,orderId)]})
     assert.equal(body.action,'read')
     assert.equal(body.documentId,docId)
     assert.equal(body.jobId,undefined)
     reads++
     return binary(route,mode==='corrupt'?report:inspection)
    default:throw Error('Unexpected route')
   }
  })
  const archiveHome=base+'/archive-commercial-delta.html'
  const rowButton=tab.getByRole('button',{name:/Cliente sintético UX-007/})
  const zipButton=tab.getByRole('button',{name:'Descargar expediente ZIP'})
  await tab.goto(archiveHome)
  await tab.waitForFunction(()=>window.archiveDelta?.ready())
  zip3=Buffer.from(await tab.evaluate(async({row,manifest,pdfs})=>Array.from((await window.archiveDelta.pack({...row,documents:manifest},pdfs.map(p=>Uint8Array.from(p)))).bytes),{row,manifest,pdfs:bytes.map(b=>Array.from(b))}))
  async function download(page,button){
   const pending=page.waitForEvent('download')
   await button.click()
   const result=await pending
   return fs.readFileSync(await result.path())
  }
  await rowButton.click()
  await tab.getByRole('heading',{name:'Inspección multipunto definitiva'}).waitFor().catch(async error=>{console.error(await tab.locator("body").innerText());throw error})
  assert.equal(await tab.locator('.final-archive-document h3').first().textContent(),'Inspección multipunto definitiva')
  await tab.getByRole('button',{name:'Visualizar inspección multipunto definitiva'}).click()
  const viewer=tab.getByRole('dialog')
  await viewer.locator('iframe').waitFor()
  assert.deepEqual(await download(tab,viewer.getByRole('button',{name:'Descargar PDF autorizado'})),inspection)
  await viewer.getByRole('button',{name:'Cerrar vista previa'}).click()
  assert.deepEqual(await download(tab,tab.getByRole('button',{name:'Descargar inspección multipunto definitiva'})),inspection)
  const zip4=await download(tab,zipButton)
  if(engine==='chromium'){fs.writeFileSync(out+'/archive-with-inspection.zip',zip4);fs.writeFileSync(out+'/archive-three-originals.zip',zip3)}
  assert.deepEqual(originalsInZip(zip4).map(e=>e.hash),[...bytes.map(sha),sha(inspection)])
  assert.equal(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  await tab.screenshot({path:out+'/'+engine+'-expediente.png',fullPage:true})
  await tab.reload()
  await rowButton.click()
  await tab.getByRole('heading',{name:'Inspección multipunto definitiva'}).waitFor()
  evidence.push({case:'original-visor-descarga-zip4-recarga',sha256:sha(inspection),zipSha256:sha(zip4),status:'PASS'})
  mode='empty'
  await rowButton.click()
  assert.deepEqual(await download(tab,zipButton),zip3)
  assert.equal(originalsInZip(zip3).length,3)
  assert.equal(await tab.getByRole('heading',{name:'Inspección multipunto definitiva'}).count(),0)
  assert.equal(reads,4)
  evidence.push({case:'sin-final-zip3-idéntico',zipSha256:sha(zip3),status:'PASS'})
  mode='corrupt'
  await rowButton.click()
  await zipButton.click()
  await tab.getByRole('alert').filter({hasText:'no coincide'}).waitFor()
  mode='wrong-workshop'
  await rowButton.click()
  await tab.getByRole('alert').filter({hasText:'permisos'}).waitFor()
  assert.equal(await zipButton.count(),0)
  assert.equal(zipCalls,2)
  evidence.push({case:'integridad-y-aislamiento',status:'PASS'})
  await opened.clean()

  const guided=await page()
  let issued=false,consumes=0
  await guided.tab.route('**/pilot-archive-mp',route=>{
   const body=route.request().postDataJSON()
   if(body.action==='prepare'){
    assert.equal(body.kind,'final')
    assert.equal(body.partialAck,true)
    assert.equal(body.maxAdditionalUnits,1)
    consumes++
    issued=true
    return json(route,{state:'ISSUED',documentId:docId})
   }
   assert.equal(body.action,'info')
   return json(route,{version:2,workshopId:body.workshopId,orderId:body.orderId,plan:'full',canIssue:true,nextRevision:issued?3:2,orderStatus:'inspecting',
    sourceHash:'a'.repeat(64),snapshotHash:'b'.repeat(64),items:Array.from({length:34},(_,i)=>({id:String(i),state:i===0?'ok':'unreviewed'})),
    originals:issued?[metadata(body.workshopId,body.orderId)]:[]})
  })
  async function guidedStart(empty=false){
   await guided.tab.goto(base+'/guided-qa?stage=3&notes&archive-pilot&status=inspecting'+(empty?'&empty':''))
   await guided.tab.getByRole('button',{name:/Recepción ficticia · Continuar$/}).click()
   await guided.tab.getByRole('button',{name:'Abrir inspección multipunto'}).click()
   await guided.tab.getByRole('heading',{name:'Inspección multipunto · Documentos'}).waitFor()
  }
  await guidedStart()
  guided.tab.once('dialog',dialog=>{assert.match(dialog.message(),/aún no tiene un original definitivo/);return dialog.dismiss()})
  await guided.tab.getByRole('button',{name:'Continuar a cotización'}).click()
  await guided.tab.getByRole('heading',{name:'Inspección multipunto · Documentos'}).waitFor()
  await guided.tab.getByLabel(/Confirmo emitir una inspección parcial/).check()
  await guided.tab.getByLabel(/Autorizo como máximo/).check()
  await guided.tab.getByRole('button',{name:'Emitir informe definitivo'}).click()
  await guided.tab.getByRole('button',{name:'Consultar informe definitivo R2'}).waitFor()
  assert.equal(consumes,1)
  await guidedStart()
  await guided.tab.getByRole('button',{name:'Consultar informe definitivo R2'}).waitFor()
  evidence.push({case:'emisión-explícita-aviso-y-recuperación-guiada',status:'PASS'})
  issued=false
  await guidedStart(true)
  let dialogCount=0
  guided.tab.on('dialog',dialog=>{dialogCount++;return dialog.dismiss()})
  await guided.tab.getByRole('button',{name:'Continuar a cotización'}).click()
  await guided.tab.getByRole('heading',{name:'4. Cotización',exact:true}).waitFor()
  assert.equal(dialogCount,0)
  assert.equal(consumes,1)
  await guided.tab.goto(base+'/guided-qa?stage=4&archive-pilot&status=inspecting&empty')
  await guided.tab.getByRole('button',{name:/Recepción ficticia · Continuar$/}).click()
  await guided.tab.getByRole('button',{name:'Continuar atención',exact:true}).click()
  await guided.tab.getByRole('heading',{name:'5. Aprobación del cliente',exact:true}).waitFor()
  evidence.push({case:'orden-sin-inspección-no-bloqueada',status:'PASS'})
  await guided.clean()
  fs.writeFileSync(out+'/'+engine+'.json',JSON.stringify({status:'PASS',engine,browserVersion:browser.version(),playwright:'1.65.1',scope:'loopback synthetic HTTP',cases:evidence},null,2)+'\n')
  console.log('PILOT_MULTIPUNTO_ARCHIVE_BROWSER_PASS',engine,evidence.length)
 }finally{
  await browser?.close()
  if(server.exitCode===null)server.kill('SIGTERM')
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
