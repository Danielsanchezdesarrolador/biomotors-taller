const fs=require('node:fs'),crypto=require('node:crypto');
if(process.env.RENDER==='true'){
const sha=require('child_process').execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(sha!==process.env.RENDER_GIT_COMMIT)throw Error('Render commit does not match checkout');
}
const m=fs.readFileSync('dist/bt-prod-artifact.sha256','utf8');
for(const l of m.trimEnd().split(/\r?\n/)){
const h=l.slice(0,64),p=l.slice(68);
if(crypto.createHash('sha256').update(fs.readFileSync('dist/'+p)).digest('hex')!==h)throw Error(p)}
