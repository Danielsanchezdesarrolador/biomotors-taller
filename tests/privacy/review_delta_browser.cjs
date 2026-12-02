const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const path = require('node:path')
const playwright = process.env.BT_PLAYWRIGHT_PATH || 'playwright'
const { chromium, webkit } = require(playwright)
const playwrightVersion = require(path.join(path.dirname(require.resolve(playwright)), 'package.json')).version
const site = 'http://127.0.0.1:5188'
const pageUrl = site + '/workshop-privacy.html'
const out = process.env.BT_PRIVACY_EVIDENCE
if (!out) throw Error('EVIDENCE_DIRECTORY_REQUIRED')
async function run(engine,options,capture){
  const browser=await engine.launch(options)
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1024}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>route.request().url().startsWith(site+'/')?route.continue():route.abort())
    await page.goto(pageUrl+'?history')
    await page.getByRole('button',{name:'Autorregistro',exact:true}).click()
    await page.getByText('Servicio de autorregistro no activo').waitFor()
    const issue=page.getByRole('button',{name:'Crear enlace de 24 horas'})
    assert.equal(await issue.isDisabled(),true)
    const revoke=page.getByRole('button',{name:'Revocar enlace'})
    await revoke.waitFor()
    await page.waitForFunction(()=>[...document.querySelectorAll('button')].some(x=>x.textContent==='Revocar enlace'&&!x.disabled))
    if(capture)await page.screenshot({path:path.join(out,'historial-admision-off-1440.png'),fullPage:true})
    await revoke.click()
    await page.getByText(/Revocado ·/).waitFor()
    await page.getByRole('button',{name:'Revisar',exact:true}).click()
    await page.getByLabel('Verifiqué la identidad y los datos de contacto.').check()
    await page.getByLabel('Verifiqué que el vehículo corresponde a este cliente.').check()
    await page.getByRole('button',{name:'Aceptar e incorporar'}).click()
    await page.getByRole('heading',{name:'Solicitudes históricas'}).waitFor()
    await page.getByText(/Incorporada ·/).waitFor()
    assert.equal(await issue.isDisabled(),true)
    await page.setViewportSize({width:390,height:844})
    await page.goto(pageUrl+'?conditions')
    await page.getByRole('button',{name:'Autorregistro',exact:true}).click()
    const file=page.getByLabel('Verificar el documento contractual que recibiste')
    const check=page.getByLabel('He revisado y acepto la versión verificada.')
    const accept=page.getByRole('button',{name:'Registrar aceptación'})
    assert.equal(await check.isDisabled(),true)
    await file.setInputFiles({name:'fixture.txt',mimeType:'text/plain',buffer:Buffer.from('Bytes distintos.')})
    await page.getByText('El archivo no coincide con el documento registrado.').waitFor()
    assert.equal(await accept.isDisabled(),true)
    await file.setInputFiles({name:'fixture.txt',mimeType:'text/plain',buffer:Buffer.from('Documento sintetico de validacion. No es un contrato aprobado.')})
    await page.getByText('El archivo coincide con la versión registrada.').waitFor()
    assert.equal(await check.isChecked(),false)
    if(capture)await page.screenshot({path:path.join(out,'contrato-verificado-390.png'),fullPage:true})
    await check.check()
    await accept.click()
    await page.getByText('Guardado correctamente.').waitFor()
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true)
    assert.deepEqual(errors,[])
    return ['Histórico, revocación y revisión con admisión y ruta pública OFF', 'Huella contractual discrepante denegada y versión exacta aceptada']
  }finally{ await browser.close() }
}
;(async()=>{
  const webkitOnly=process.argv.includes('--webkit-only')
  const nativeWebkit=existsSync(webkit.executablePath())
  if(webkitOnly){
    assert.equal(playwrightVersion,'1.65.1')
    assert.match(webkit.executablePath(),/webkit-2388[\\/]/)
    if(!nativeWebkit){
      console.log(JSON.stringify({status:'BLOCKED_ENVIRONMENT',playwrightVersion,webkitBuild:2388}))
      process.exitCode=2
      return
    }
  }
  const chrome=webkitOnly?null:await run(chromium,{executablePath:process.env.BT_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']},true)
  const safari=nativeWebkit?await run(webkit,{},false):'BLOCKED_ENVIRONMENT: WebKit nativo no instalado'
  console.log(JSON.stringify({status:'PASS',chromium:chrome,webkit:safari,playwrightVersion,scope:'loopback synthetic RPC; public SELFREG OFF'},null,2))
})().catch(error=>{console.error(error.message);process.exitCode=1})
