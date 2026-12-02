const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { existsSync } = require('node:fs')
const path = require('node:path')
const { chromium, webkit } = require(process.env.BT_PLAYWRIGHT_PATH || 'playwright')
const site = 'http://127.0.0.1:5187'
const pageUrl = site + '/workshop-privacy.html'
const out = process.env.BT_PRIVACY_EVIDENCE
if (!out) throw Error('EVIDENCE_DIRECTORY_REQUIRED')
async function run(engine, options, save) {
  const browser = await engine.launch(options)
  const checks = []
  const page = await browser.newPage({ viewport:{width:1440,height:1024} })
  const old = {name:'Taller Sintético Aurora',version:'SELFREG-CL-20990101-1',text:'Aviso sintético inicial para el laboratorio.'}
  const current = {...old,version:'SELFREG-CL-20990101-2',text:'Aviso sintético actualizado para el laboratorio.'}
  for (const item of [old,current]) item.hash = createHash('sha256').update(item.text).digest('hex')
  let noticeReads = 0
  const issued=[]
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',async route=>{
    const url = route.request().url()
    if (url.startsWith(site+'/')) return route.continue()
    if(url!=='https://perimeter.invalid/client-selfreg')return route.abort()
    const req=route.request().postDataJSON()
    const headers={'access-control-allow-origin':site,'content-type':'application/json',
      'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type'}
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers})
    assert.equal(req.token,'A'.repeat(43))
    if(req.action==='notice')return route.fulfill({status:200,headers,body:JSON.stringify(noticeReads++?current:old)})
    issued.push(req)
    if(issued.length===1)return route.fulfill({status:409,headers,body:JSON.stringify({error:'NOTICE_CHANGED'})})
    return route.fulfill({status:202,headers,body:JSON.stringify({status:'received',receipt:'00000000-0000-4000-8000-000000000451'})})
  })
  async function shot(name) { if (save) await page.screenshot({path:path.join(out,name+'.png'),fullPage:true,animations:'disabled'}) }
  try {
    await page.goto(pageUrl)
    await page.getByRole('heading',{name:'Datos empresariales y privacidad'}).waitFor()
    await shot('01-datos-1440')
    await page.getByLabel('RUT').fill('11111111-2')
    await page.getByRole('button',{name:'Guardar datos empresariales'}).click()
    await page.getByText('Revisa los campos requeridos, el RUT y los correos electrónicos.').waitFor()
    await page.getByLabel('RUT').fill('11111111-1')
    await page.getByLabel('Domicilio comercial').fill('Avenida Sintética 202')
    await page.getByRole('button',{name:'Guardar datos empresariales'}).click()
    await page.getByText('Guardado correctamente.').waitFor()
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('input[value="Avenida Sintética 202"]'))
    checks.push('Datos: validación RUT, guardado y recarga del fixture RPC')
    await page.getByRole('button',{name:'Aviso',exact:true}).click()
    await page.getByLabel('Confirmo los datos mostrados y este texto exacto.').check()
    await page.getByRole('button',{name:'Confirmar y solicitar aprobación'}).click()
    await page.getByText('Pendiente de aprobación',{exact:true}).first().waitFor()
    await shot('02-aviso-1440')
    await page.getByRole('button',{name:'Autorregistro',exact:true}).click()
    await page.getByText('Servicio de autorregistro no activo').waitFor()
    assert.equal(await page.getByRole('button',{name:'Crear enlace de 24 horas'}).isDisabled(),true)
    await shot('03-preparacion-1440')
    checks.push('Aviso pendiente y emisión/QR bloqueados')
    await page.setViewportSize({width:390,height:844})
    await page.getByRole('button',{name:'Datos',exact:true}).click()
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true)
    await shot('05-admin-390')
    await page.getByRole('button',{name:'Editar datos'}).click()
    assert.ok((await page.getByRole('button',{name:'Guardar datos empresariales'}).boundingBox()).height>=44)
    checks.push('Administrador móvil: sin scroll horizontal, control >=44 px')
    await page.goto(pageUrl+'?public')
    await page.getByLabel('Nombre completo').waitFor()
    const accept=page.getByLabel('Acepto el aviso de privacidad y el tratamiento de mis datos personales.')
    assert.equal(await accept.isChecked(),false)
    await shot('04-cliente-390')
    for(const [label,value] of Object.entries({'Nombre completo':'Persona Sintética','RUT':'11111111-1',
      'Correo electrónico':'cliente@example.test','Teléfono móvil':'+56900000001','Marca':'Toyota','Modelo':'Corolla','Año':'2024','Patente':'QAAA51'}))
      await page.getByLabel(label,{exact:true}).fill(value)
    await accept.check()
    await page.getByRole('button',{name:'Enviar solicitud'}).click()
    await page.getByText('El aviso cambió. Revísalo y confirma la nueva versión antes de enviar.').waitFor()
    await accept.waitFor()
    assert.equal(await accept.isChecked(),false)
    await accept.check()
    await page.getByRole('button',{name:'Enviar solicitud'}).click()
    await page.getByText('Tu solicitud fue recibida correctamente.').waitFor()
    assert.equal(issued.length,2)
    assert.deepEqual(issued.map(r=>r.noticeHash),[old.hash,current.hash])
    assert.notEqual(issued[0].requestId,issued[1].requestId)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true)
    assert.deepEqual(errors,[])
    await shot('04-cliente-confirmacion-390')
    checks.push('Cliente: aviso por taller, consentimiento inicial desmarcado, reconfirmación y recibo sin alta')
    await page.setViewportSize({width:1440,height:1024})
    await page.goto(pageUrl+'?authorized')
    await page.getByRole('button',{name:'Autorregistro',exact:true}).click()
    await page.getByRole('button',{name:'Crear enlace de 24 horas'}).click()
    const qr=page.getByRole('img',{name:'Código QR del enlace recién emitido'})
    await qr.waitFor()
    assert.ok((await qr.getAttribute('src')).startsWith('data:image/png;base64,'))
    assert.equal(await page.getByRole('link',{name:'Descargar código QR'}).getAttribute('download'),'registro-del-taller.png')
    assert.equal(await page.getByRole('button',{name:'Copiar enlace'}).isEnabled(),true)
    assert.deepEqual(errors,[])
    checks.push('Servicio autorizado sintético: RPC de emisión existente, QR local, opción de copia y descarga')
    return checks
  } finally { await browser.close() }
}
;(async()=>{
  const chrome=await run(chromium,{executablePath:process.env.BT_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']},true)
  const safari=existsSync(webkit.executablePath())?await run(webkit,{},false):'BLOCKED_ENVIRONMENT: runtime WebKit no instalado'
  console.log(JSON.stringify({chromium:chrome,webkit:safari,scope:'loopback + browser fixtures, no hosted access'},null,2))
})().catch(error=>{console.error(error.message);process.exitCode=1})
