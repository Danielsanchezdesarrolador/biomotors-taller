const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process'),path=require('node:path');
const [candidatePath,expectedBlob]=process.argv.slice(2);
const sourcePath='scripts/verify-multipunto-delta-browser.cjs';
const git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8'}).trim();
assert.equal(git('rev-parse','HEAD'),'c18cf3f83492aa5ed09d0892833ef3d3efaab1a0');
assert.equal(git('rev-parse','HEAD:'+sourcePath),'5697fe1e95fb5143047a813fe2b7c77de7cace1e');
assert.equal(git('hash-object',candidatePath),expectedBlob);
const original=fs.readFileSync(sourcePath,'utf8'),candidate=fs.readFileSync(candidatePath,'utf8');
const old="await wait(old.seen);await p.evaluate(id=>window.multipuntoDelta.order(id),B);await p.getByText('Sin informes definitivos emitidos.',{exact:true}).waitFor();const next=f.hold('prepare',B);await f.consent();",replacement="await wait(old.seen);const infoB=f.hold('info',B);await p.evaluate(id=>window.multipuntoDelta.order(id),B);await p.locator('[data-current-order]').filter({hasText:B}).waitFor();await wait(infoB.seen);assert.equal(await p.getByRole('button',{name:'Emitir informe definitivo',exact:true}).count(),0);infoB.release();await wait(infoB.done);await p.getByText('Revisión propuesta: R2.',{exact:false}).waitFor();await p.getByText('Sin informes definitivos emitidos.',{exact:true}).waitFor();assert.equal(await f.ack().isChecked(),false);assert.equal(await f.paid().isChecked(),false);const next=f.hold('prepare',B);await f.consent();assert.equal(await f.ack().isChecked(),true);assert.equal(await f.paid().isChecked(),true);";
assert.equal(original.split(old).length,2);assert.equal(candidate,original.replace(old,replacement));
const marker=" try{\n  for(const width";
const start=candidate.indexOf("  await test('RI-03 old finally cannot clear new context busy state'");
const end=candidate.indexOf("  await test('RI-03 stale permission denial",start);
assert.ok(candidate.indexOf(marker)>0&&start>candidate.indexOf(marker)&&end>start);
let prefix=candidate.slice(0,candidate.indexOf(marker));
const anchor="  p.on('pageerror',e=>errors.push(e.message));";
assert.equal(prefix.split(anchor).length,2);
prefix=prefix.replace(anchor,anchor+"\n  await p.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort('blockedbyclient'));");
const proof=String.raw`  await test('RI-03 controlled cross-order consent interleaving',async()=>{
   const f=await fixture(),{p,trace}=f;await f.consent();const old=f.hold('status',A),button=p.getByRole('button',{name:'Emitir informe definitivo',exact:true});await button.click();await wait(old.seen);
   await p.getByText('Sin informes definitivos emitidos.',{exact:true}).waitFor();assert.equal(await f.ack().isChecked(),true);assert.equal(await f.paid().isChecked(),false);
   // Execute the unchanged consent helper's first check in A, then the second in B.
   if(await f.ack().isVisible())await f.ack().check();
   await p.evaluate(id=>window.multipuntoDelta.order(id),B);await p.locator('[data-current-order]').filter({hasText:B}).waitFor();await p.getByText('Revisión propuesta: R2.',{exact:false}).waitFor();
   if(await f.paid().isVisible())await f.paid().check();
   assert.equal(await f.ack().isChecked(),false);assert.equal(await f.paid().isChecked(),true);assert.equal(await button.isDisabled(),true);assert.equal(trace.filter(x=>x.action==='prepare'&&x.orderId===B).length,0);
   await f.ack().check();assert.equal(await button.isDisabled(),false);
   const completed=await p.evaluate(()=>window.multipuntoDeltaCompleted.length);old.release();await wait(old.done);await p.waitForFunction(n=>window.multipuntoDeltaCompleted.length>n,completed);await f.clean();
  });
`;
const suffix="  assert.equal(results.length,2);fs.writeFileSync(out+'/'+engine+'-ci-fix02-results.json',JSON.stringify({status:'PASS',engine,cases:results,scope:'Controlled interleaving and exact corrected RI-03 scenario; isolated real React and FunctionsClient; no production, no other cases'},null,2));console.log('CI_FIX_02_FOCUSED_PASS',engine,results.length);\n }finally{await browser.close()}\n})().catch(e=>{console.error(e);process.exit(1)});\n";
const driver=prefix+" try{\n"+proof+candidate.slice(start,end)+suffix;
assert.equal(new URL(process.env.BT_MPF_BASE).origin,'http://127.0.0.1:5184');
const target='scripts/.bt-ci-fix02-focused.cjs';
fs.writeFileSync(target,driver,{flag:'wx'});
try{cp.execFileSync(process.execPath,['--check',target],{stdio:'inherit'});for(const engine of ['chromium','webkit'])cp.execFileSync(process.execPath,[target],{stdio:'inherit',env:{...process.env,BT_MPF_BROWSER:engine,BT_MPF_DELTA_CASES:'all'}})}finally{fs.unlinkSync(target)}
