const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { writeFileSync } = require('node:fs')
const playwright = require('playwright')

const browserName = process.env.BT_SELFREG_BROWSER || 'chromium'
const browserType = playwright[browserName]
const endpoint = 'https://selfreg-perimeter.invalid/client-selfreg'
const token='A'.repeat(43)
const notice='Aviso sintético para comprobar que el formulario presenta el texto antes del envío. '.repeat(4)
const values={name:'Persona Sintética',rut:'11.111.111-1',phone:'+56 9 0000 0001',email:'one@example.com',plate:'QAAA11',make:'Toyota',model:'Corolla',year:'2024',mileage:'45.000'}

async function main(){
  if(browserName==='webkit'){
    assert.equal(require('playwright/package.json').version,'1.65.1')
    assert.match(browserType.executablePath(),/webkit-2388/)
  }
  const browser=await browserType.launch(browserName==='chromium'?{executablePath:'/usr/bin/chromium',args:['--no-sandbox']}:{})
  const results=[]
  try{
    for(const [i,approved] of [false,true].entries()){
      const port=5266+i
      const app='http://127.0.0.1:'+port
      const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',String(port),'--strictPort'],{
        stdio:['ignore','ignore','inherit'],
        env:{...process.env,VITE_BT_AUTH_R1_ENABLED:'true',VITE_BT_CP03_PRIVATE_ENABLED:'true',VITE_BT_CLIENT_SELFREG_ENABLED:'true',
          VITE_SUPABASE_URL:'https://selfreg-db.invalid',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_synthetic_only',
          VITE_BT_SELFREG_NOTICE_APPROVED:String(approved),VITE_BT_SELFREG_NOTICE_VERSION:'SELFREG-CL-20990101-1',
          VITE_BT_SELFREG_PERIMETER_URL:endpoint,VITE_BT_SELFREG_NOTICE_TEXT:notice}
      })
      const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})
      const posts=[]
      let direct=0
      try{
        for(let check=0;check<100;check++){
          if(vite.exitCode!==null)throw Error('VITE_EXITED')
          if(await fetch(app).then(r=>r.ok,()=>false))break
          await new Promise(r=>setTimeout(r,100))
        }
        await context.route('https://**/*',async route=>{
          const headers={'Access-Control-Allow-Origin':app,'Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST, OPTIONS'}
          if(route.request().url()!==endpoint){direct++;return route.abort()}
          if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers})
          posts.push({body:route.request().postDataJSON(),headers:route.request().headers()})
          await route.fulfill({status:202,headers,json:{status:'received',receipt:'00000000-0000-4000-8000-000000000041'}})
        })
        const page=await context.newPage()
        await page.goto(app+'/#/registro-cliente?t='+token)
        await page.getByRole('heading',{name:'Registra tu vehículo'}).waitFor()
        assert.ok(!page.url().includes(token))
        if(!approved){
          await page.getByText('El registro aún no está disponible.').waitFor()
          assert.equal(await page.getByRole('button',{name:'Enviar solicitud'}).count(),0)
        }else{
          await page.getByText('Aviso de tratamiento de datos',{exact:true}).click()
          await page.getByText(notice.trim(),{exact:true}).waitFor()
          for(const [name,value] of Object.entries(values))await page.locator('input[name="'+name+'"]').fill(value)
          await page.getByRole('checkbox').check()
          await page.getByRole('button',{name:'Enviar solicitud'}).click()
          await page.getByRole('heading',{name:'Solicitud recibida'}).waitFor()
          assert.equal(posts[0].body.payload.noticeVersion,'SELFREG-CL-20990101-1')
          assert.equal(posts[0].headers.apikey,undefined)
          assert.equal(posts[0].headers['x-bt-selfreg-perimeter'],undefined)
        }
        assert.equal(direct,0)
        assert.equal(posts.length,approved?1:0)
        results.push({noticeApproved:approved,result:'PASS'})
      }finally{
        await context.close()
        vite.kill()
      }
    }
  }finally{await browser.close()}
  writeFileSync(process.env.BT_SELFREG_UI_RECEIPT,JSON.stringify({status:'PASS',browser:browserName,playwright:require('playwright/package.json').version,results},null,2)+'\n')
}
main().catch(error=>{console.error(error);process.exitCode=1})
