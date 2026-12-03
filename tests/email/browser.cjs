const assert=require('node:assert/strict')
const path=require('node:path')
const {chromium}=require(process.env.BT_EMAIL_PLAYWRIGHT||'playwright')
const base=process.env.BT_EMAIL_BROWSER_ORIGIN||'http://127.0.0.1:4185'
const harness=process.env.BT_EMAIL_HARNESS_ORIGIN||'http://127.0.0.1:4186'
const endpoint='https://api.synthetic.invalid/functions/v1/bt-email-confirm'
const testToken='A'.repeat(43)
async function run(){
 const browser=await chromium.launch({executablePath:process.env.BT_EMAIL_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try {
  const page=await browser.newPage({viewport:{width:470,height:680},serviceWorkers:'block'})
  page.setDefaultTimeout(8000)
  const actions=[]
  await page.route('**/*',async route=>{
   const req=route.request()
   if(req.url().startsWith(base+'/')||req.url().startsWith(harness+'/'))return route.continue()
   if(req.url()!==endpoint)return route.abort()
   const headers={'access-control-allow-origin':base,'access-control-allow-methods':'POST, OPTIONS',
    'access-control-allow-headers':'content-type','cache-control':'no-store'}
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers})
   const body=req.postDataJSON()
   actions.push(body)
   assert.equal(body.token,testToken)
   return route.fulfill({status:200,headers,contentType:'application/json',
    body:JSON.stringify({state:body.action==='verify'?'verified_receipt':'authorized'})})
  })
  await page.goto(base+'/#/confirmar-correo?t='+testToken)
  await page.getByRole('button',{name:'Verificar mi buzón'}).waitFor()
  assert.equal(page.url(),base+'/#/confirmar-correo')
  assert.equal(actions.length,0)
  await page.getByRole('button',{name:'Verificar mi buzón'}).click()
  const approve=page.getByRole('button',{name:'Autorizar envío'})
  await approve.waitFor()
  assert.equal(await approve.isDisabled(),true)
  if(process.env.BT_EMAIL_SCREENSHOT_DIR) await page.screenshot({path:path.join(process.env.BT_EMAIL_SCREENSHOT_DIR,'confirmacion-recibo.png')})
  await page.getByRole('checkbox').check()
  await approve.click()
  await page.getByText('Autorización registrada. Puedes cerrar esta página.').waitFor()
  assert.deepEqual(actions.map(x=>x.action),['verify','authorize'])
  assert.equal(actions[1].terms,'BT-EMAIL-COMMUNICATION-1')
  console.log('PASS Chromium SELFREG consent requires verified mailbox and separate checkbox')
  await page.goto(harness+'/email-recipient.html')
  for(const [kind,label] of [['quote','Cotización'],['report','Informe de ejecución'],['handover','Constancia de entrega']]){
   const section=page.getByRole('region',{name:label})
   await section.getByRole('button',{name:'Solicitar autorización de envío'}).click()
   await section.getByText(/El destinatario debe verificar su buzón/).waitFor()
   assert.equal(await section.getByRole('button',{name:'Enviar PDF original'}).count(),0)
   await page.evaluate(value=>window.approveSyntheticEmail(value),kind)
   await section.getByRole('button',{name:'Consultar estado del correo'}).click()
   await section.getByRole('button',{name:'Enviar PDF original'}).click()
   await section.getByText('Aceptado por el servicio de correo.').waitFor()
   console.log('PASS Chromium '+label+' operator flow with synthetic RPC')
  }
 } finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
