const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium, webkit } = require(process.env.BT_PLAYWRIGHT_PATH || 'playwright')

async function run() {
  const engine = process.env.BT_TERMS_BROWSER || 'chromium'
  if (!['chromium', 'webkit'].includes(engine)) throw Error('ENGINE')
  const runtime = engine === 'webkit' ? webkit : chromium
  if (engine === 'webkit') {
    const base = process.env.BT_PLAYWRIGHT_PATH
    const pkg = base ? path.join(base, 'package.json') : require.resolve('playwright/package.json')
    const core = path.join(path.dirname(require.resolve('playwright-core/package.json', { paths: [path.dirname(pkg)] })), 'browsers.json')
    assert.equal(require(pkg).version, '1.65.1')
    assert.equal(require(core).browsers.find(b => b.name === 'webkit').revision, '2388')
    if (!fs.existsSync(runtime.executablePath())) {
      console.log(JSON.stringify({ status:'BLOCKED_ENVIRONMENT', engine, cases:0, reason:'WEBKIT_2388_NATIVE_UNAVAILABLE' }))
      process.exitCode=2
      return
    }
  }
  const app = new URL(process.env.BT_TERMS_UI || 'http://127.0.0.1:5188')
  const api = new URL(process.env.BT_TERMS_PG_FIXTURE)
  for (const address of [app, api]) if (address.hostname !== '127.0.0.1') throw Error('FIXTURE_LOOPBACK')
  const args = engine === 'chromium' ? { executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox'] } : {}
  const browser = await runtime.launch(args)
  const out = process.env.BT_TERMS_EVIDENCE || '/tmp/bt-pilot-terms-browser'
  fs.mkdirSync(out,{recursive:true})
  const sizes = [{width:1440,height:960},{width:390,height:844}]
  try {
    for (const width of sizes) {
      const context = await browser.newContext({ viewport: width, acceptDownloads:true })
      await context.route('**/*', route => [app.origin,api.origin].includes(new URL(route.request().url()).origin)
        ? route.continue() : route.abort())
      const page = await context.newPage()
      const errors=[]
      page.on('pageerror',error=>errors.push(error.message))
      const rpcCase = async action => {
        const r=await context.request.post(new URL('/instruction',api).href,{data:{action}})
        assert.equal(r.status(),200)
      }
      await rpcCase('reset')
      await page.goto(new URL('/pilot-terms.html?pg='+api.port,app).href)
      if (width.width===390) await page.getByRole('button',{name:'Editar datos',exact:true}).click()
      for (const [label,text] of [['Nombre comercial','Aurora sintético'],['Razón social','Aurora sintético SpA'],
        ['RUT','11.111.111-1'],['Giro comercial','Reparación sintética'],['Representante legal','Representante sintético'],
        ['Domicilio comercial','Calle de Pruebas 100'],['Comuna','Comuna sintética'],['Región','Región sintética'],
        ['Teléfono','+56900000001'],['Correo comercial','aurora@example.test']]) {
        await page.getByRole('textbox',{name:new RegExp('^'+label)}).fill(text)
      }
      await page.getByRole('checkbox',{name:/Usar el correo comercial/}).check()
      await page.getByRole('button',{name:'Guardar datos empresariales',exact:true}).click()
      await page.getByText('Guardado correctamente.',{exact:true}).waitFor()
      await page.getByRole('button',{name:'Aviso',exact:true}).click()
      await page.getByRole('article',{name:'Documento de privacidad'}).getByText(/Aurora sintético SpA/).first().waitFor()
      const request=page.getByRole('button',{name:'Confirmar y solicitar aprobación'})
      assert.ok(await request.isDisabled())
      await page.getByRole('checkbox',{name:/Confirmo los datos mostrados/}).check()
      await request.click()
      await page.getByText('Pendiente de aprobación',{exact:true}).first().waitFor()
      await rpcCase('prepare')
      // Read both documents and notices again under the same verified account.
      await page.reload()
      await page.getByRole('button',{name:'Aceptar y comenzar'}).waitFor()
      await page.getByRole('button',{name:'Aviso',exact:true}).click()
      await page.getByText('RC3',{exact:true}).waitFor()
      const contract=page.getByRole('region',{name:'Contrato del taller'})
      const accept=contract.getByRole('button',{name:'Aceptar y comenzar'})
      assert.ok(await accept.isDisabled())
      await contract.getByText('Contrato SaaS y mandato de tratamiento',{exact:true}).click()
      const download=page.waitForEvent('download')
      await contract.getByRole('button',{name:'Descargar',exact:true}).click()
      assert.equal((await download).suggestedFilename(),'contrato-y-mandato.txt')
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await contract.screenshot({path:path.join(out,engine+'-contrato-'+width.width+'.png')})
      await contract.getByRole('checkbox').check()
      await accept.click()
      await contract.getByText(/Tu aceptación quedó registrada/).waitFor()
      await contract.getByRole('button',{name:'Ver comprobantes'}).click()
      const proof=page.waitForEvent('download')
      await contract.getByRole('button',{name:'Descargar comprobante'}).click()
      const file=await (await proof).path()
      const original=JSON.parse(fs.readFileSync(file,'utf8'))
      assert.equal(original.version,'fixture-web-v1')
      assert.equal(original.authorityDeclared,true)
      assert.match(original.termsSha,/^[a-f0-9]{64}$/)
      assert.ok(original.annex && original.terms && original.order)
      await rpcCase('deliver')
      await contract.getByRole('button',{name:'Actualizar estado'}).click()
      await contract.getByText('El contrato vigente está confirmado.').waitFor()
      await page.getByRole('button',{name:'Autorregistro',exact:true}).click()
      await page.getByText('Comprobante electrónico vinculado al aviso.').waitFor()
      assert.equal(await page.locator('input[type=file]').count(),0)
      assert.equal(await page.getByRole('button',{name:'Registrar aceptación'}).count(),0)
      await page.getByText('Admisión: Cerrada',{exact:true}).waitFor()
      await page.getByRole('region',{name:'Contrato del taller'}).screenshot({path:path.join(out,engine+'-recibo-'+width.width+'.png')})
      await page.reload()
      await page.getByRole('button',{name:'Comprobantes del contrato'}).waitFor()
      assert.equal(await page.getByRole('button',{name:'Aceptar y comenzar'}).count(),0)
      assert.deepEqual(errors,[])
      await context.close()
    }
    console.log(JSON.stringify({status:'PASS',engine,cases:2,viewports:sizes.map(x=>x.width),data:'PostgreSQL 17 via synthetic controller on loopback'}))
  } finally { await browser.close() }
}
run().catch(error=>{console.error(error);process.exitCode=1})
