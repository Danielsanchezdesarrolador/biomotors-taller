// Exercises the owner and mechanic surfaces with strict synthetic HTTP.
const {chromium,webkit}=require('playwright')
const {PDFDocument}=require('pdf-lib')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const {spawn}=require('node:child_process')
const {cp04Page,uuid,tenant}=require('../tests/harness/cp04BrowserFixture.cjs')
const base='http://127.0.0.1:5252'
const engine=process.argv[2]??'chromium'
const out=process.env.BT_MPF_EVIDENCE
const sourceHash='a'.repeat(64),snapshotHash='b'.repeat(64)
const documentId=uuid(901)
const action='Finalizar y emitir informe definitivo'
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=(route,data)=>route.fulfill({json:data})
function deferred(){
 let resolve
 const promise=new Promise(done=>{resolve=done})
 return {promise,resolve}
}

async function verify(){
 assert.ok(out&&['chromium','webkit'].includes(engine))
 assert.equal(require('playwright/package.json').version,'1.65.1')
 if(engine==='webkit')assert.match(webkit.executablePath(),/webkit-2388/)
 fs.mkdirSync(out,{recursive:true})
 const doc=await PDFDocument.create()
 doc.addPage().drawText('Original definitivo sintético UX-009')
 const original=process.env.BT_MP_FINAL_PDF?fs.readFileSync(process.env.BT_MP_FINAL_PDF):Buffer.from(await doc.save())
 const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--config','vite.harness.config.ts','--host','127.0.0.1','--port','5252','--strictPort'],
  {env:{...process.env,VITE_BT_AUTH_R1_ENABLED:'true',VITE_BT_CP03_PRIVATE_ENABLED:'true',VITE_BT_CP04_PRIVATE_ENABLED:'true',
   VITE_BT_PLAN04_WORKSHOPS_ENABLED:'true',VITE_BT_MULTIPUNTO_V2_ENABLED:'true',VITE_BT_MULTIPUNTO_COMPACT_ENABLED:'true'},stdio:'inherit'})
 let browser
 const cases=[]
 try{
  for(let attempt=0;attempt<100;attempt++){
   assert.equal(server.exitCode,null)
   if(await fetch(base+'/').then(r=>r.ok).catch(()=>false))break
   await new Promise(resolve=>setTimeout(resolve,150))
  }
  browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{}:{executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
  const viewport={width:390,height:844}
  const metadata=(workshop,order)=>({id:documentId,revision:2,workshop_id:workshop,order_id:order,
   pdf_hash:digest(original),byte_length:original.length})
  function info({workshopId,orderId},count,canIssue,originals,draft=false){
   return {version:2,workshopId,orderId,plan:'full',canIssue,nextRevision:2,orderStatus:'inspecting',sourceHash,snapshotHash,
    originals,sourceProblem:null,items:Array.from({length:34},(_,i)=>({id:String(i),state:i>=count?'unreviewed':['ok','attention','immediate'][i%3]})),
    ...(draft?{eligibleCredit:{id:uuid(999),snapshotHash,expiresAt:new Date(Date.now()+300000).toISOString()}}:{})}
  }
  function servePdf(route,body){
   assert.equal(body.documentId,documentId)
   assert.equal(body.jobId,undefined)
   return route.fulfill({contentType:'application/pdf',body:original})
  }
  async function geometry(page){
   const bar=page.locator('.mp-action-bar')
   const bounds=await bar.evaluate(element=>{
    const rect=element.getBoundingClientRect()
    const nav=document.querySelector('.bottom-nav')
    const footer=document.querySelector('.guided-dialog>footer')
    const visibleTop=node=>node?.getBoundingClientRect().height?node.getBoundingClientRect().top:innerHeight
    return {top:rect.top,bottom:rect.bottom,limit:Math.min(visibleTop(nav),visibleTop(footer)),width:innerWidth,scrollWidth:document.documentElement.scrollWidth}
   })
   assert.ok(bounds.top>=0&&bounds.bottom<=bounds.limit+1,JSON.stringify(bounds))
   assert.equal(bounds.scrollWidth,bounds.width)
   return bounds
  }
  async function download(page,button){
   const pending=page.waitForEvent('download')
   await button.click()
   assert.equal(digest(fs.readFileSync(await (await pending).path())),digest(original))
  }
  for(const count of [3,34]){
   const page=await browser.newPage({viewport,acceptDownloads:true,serviceWorkers:'block',reducedMotion:'reduce'})
   page.setDefaultTimeout(10000)
   const errors=[],external=[],submitted=[],arrived=deferred(),stored=deferred()
   page.on('pageerror',e=>errors.push(e.message))
   await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin===base||['chrome:','chrome-extension:'].includes(url.protocol))return route.continue()
    external.push(url.origin);return route.abort()
   })
   let prepared=false,confirmed=false,ownerJob
   await page.route('**/pilot-archive-mp',async route=>{
    const body=route.request().postDataJSON()
    if(body.action==='read')return servePdf(route,body)
    if(body.action==='prepare'){
     submitted.push(body)
     assert.equal(body.kind,'final')
     assert.equal(body.partialAck,count<34)
     assert.equal(body.maxAdditionalUnits,1)
     prepared=true
     ownerJob={id:body.requestId,order_id:body.orderId,workshop_id:body.workshopId,document_id:documentId,kind:'final',state:'ISSUED'}
     return json(route,count<34?{documentId,state:'ISSUED'}:{document:metadata(body.workshopId,body.orderId),state:'ISSUED'})
    }
    if(body.action==='status'){
     assert.equal(body.jobId,ownerJob?.id)
     return json(route,ownerJob)
    }
    assert.equal(body.action,'info')
    if(prepared&&!confirmed){arrived.resolve();await stored.promise;confirmed=true}
    return json(route,info(body,count,true,confirmed?[metadata(body.workshopId,body.orderId)]:[]))
   })
   await page.goto(base+'/guided-qa?stage=3&notes&archive-pilot&status=inspecting&shell')
   await page.getByRole('button',{name:/Recepción ficticia · Continuar$/}).click()
   await page.getByRole('button',{name:'Abrir inspección multipunto'}).click()
   const primary=page.getByRole('button',{name:action,exact:true})
   await primary.waitFor()
   assert.equal(await page.getByRole('progressbar',{name:'Componentes evaluados'}).getAttribute('value'),String(count))
   const summary=page.getByLabel('Resumen de los 34 componentes')
   for(const label of ['OK','Requiere atención','Cambio inmediato','Sin revisar'])
    assert.ok((await summary.innerText()).includes(label))
   await page.getByText('Inspección guardada · Pendiente de emisión definitiva',{exact:true}).waitFor()
   const bounds=await geometry(page)
   await primary.click()
   assert.equal(submitted.length,0)
   assert.equal(await page.locator(':focus').getAttribute('aria-label'),'Confirmaciones de emisión')
   await page.getByLabel(/Autorizo como máximo/).check()
   if(count<34){
    await primary.click()
    assert.equal(submitted.length,0)
    await page.getByLabel(/Confirmo emitir una inspección parcial/).check()
   }else assert.equal(await page.getByLabel(/Confirmo emitir una inspección parcial/).count(),0)
   await primary.click()
   await page.waitForFunction(()=>document.querySelector('.mp-closure')?.textContent.includes('Verificando en servidor'))
   let timeout
   try{
    await Promise.race([arrived.promise,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('No se observó la confirmación de custodia')),10000)})])
   }finally{clearTimeout(timeout)}
   assert.equal(await page.locator('.mp-action-confirmed').count(),0)
   assert.equal(await page.getByRole('button',{name:'Visualizar PDF original'}).count(),0)
   stored.resolve()
   await page.getByText('Original custodiado · R2',{exact:true}).waitFor()
   assert.equal(submitted.length,1)
   assert.equal(await primary.count(),0)
   await page.getByRole('button',{name:'Visualizar PDF original'}).click()
   const viewer=page.getByRole('dialog')
   await viewer.locator('iframe').waitFor()
   await viewer.getByRole('button',{name:'Cerrar vista previa'}).click()
   await download(page,page.getByRole('button',{name:'Descargar PDF original'}))
   await page.screenshot({path:out+'/'+engine+'-owner-'+count+'.png'})
   await page.getByRole('button',{name:'Continuar a cotización'}).click()
   await page.getByRole('heading',{name:'4. Cotización',exact:true}).waitFor()
   assert.deepEqual(errors,[])
   assert.deepEqual(external,[])
   cases.push({name:count===34?'owner-complete':'owner-partial',bounds,sha256:digest(original),status:'PASS'})
   await page.close()
  }

  process.env.CP04_BASE_URL=base
  let draftJob=null,exposed=false
  const f=await cp04Page(browser,390,{role:'mechanic',operationsEnabled:true,documentsEnabled:true,onMultipunto:async(route,body)=>{
   assert.equal(body.version,3)
   assert.equal(body.workshopId,tenant)
   const orderId=uuid(201),identity={workshopId:tenant,orderId}
   if(body.action==='info'){
    assert.equal(body.orderId,orderId)
    return json(route,info(identity,3,false,exposed?[metadata(tenant,orderId)]:[],!!draftJob))
   }
   if(body.action==='prepare'){
    assert.equal(body.orderId,orderId)
    assert.equal(body.kind,'draft')
    draftJob=body.requestId
    return json(route,{state:'DRAFT_CONFIRMED'})
   }
   if(body.action==='status'){
    assert.equal(body.jobId,draftJob)
    return json(route,{id:draftJob,kind:'draft',state:'DRAFT_CONFIRMED',order_id:orderId,workshop_id:tenant})
   }
   assert.equal(body.action,'read')
   assert.equal(body.orderId,orderId)
   return servePdf(route,body)
  }})
  const page=f.p
  await page.setViewportSize(viewport)
  await page.locator('.cp04-order').nth(1).click()
  await page.getByRole('tab',{name:'Inspección multipunto',exact:true}).click()
  await page.getByText('El informe definitivo lo emite un propietario o administrador.',{exact:true}).waitFor()
  assert.equal(await page.getByRole('button',{name:action,exact:true}).count(),0)
  assert.equal(await page.getByRole('progressbar',{name:'Componentes evaluados'}).getAttribute('value'),'3')
  await page.getByLabel(/Autorizo como máximo/).check()
  await page.getByRole('button',{name:'Guardar borrador PDF'}).click()
  await page.getByText('Borrador PDF guardado · Con marca de agua',{exact:true}).waitFor()
  await page.getByRole('tab',{name:'Resumen',exact:true}).click()
  await page.getByRole('tab',{name:'Inspección multipunto',exact:true}).click()
  await page.getByText('Borrador PDF guardado · Con marca de agua',{exact:true}).waitFor()
  exposed=true
  await page.getByRole('button',{name:'Consultar estado actual'}).click()
  await page.getByText('Último original custodiado · R2',{exact:true}).waitFor()
  await download(page,page.getByRole('button',{name:'Descargar PDF original'}))
  const bounds=await geometry(page)
  await page.screenshot({path:out+'/'+engine+'-mechanic.png'})
  assert.deepEqual(f.errors,[])
  cases.push({name:'mechanic-authorized-draft-and-original',bounds,status:'PASS'})
  await page.close()
  fs.writeFileSync(out+'/'+engine+'-ux02.json',JSON.stringify({status:'PASS',engine,runtime:browser.version(),playwright:'1.65.1',cases},null,2)+'\n')
  console.log('UX_009_PASS',engine,cases.length)
 }finally{
  await browser?.close()
  if(server.exitCode===null)server.kill('SIGTERM')
 }
}
verify().catch(error=>{console.error(error);process.exitCode=1})
