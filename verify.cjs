const fs=require('node:fs'),crypto=require('node:crypto');
if(process.env.RENDER==='true'){
const sha=require('child_process').execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(sha!==process.env.RENDER_GIT_COMMIT)throw Error('Render commit does not match checkout');
}
const parts=["android-release/part-0","android-release/part-1","android-release/part-2","android-release/part-3","android-release/part-4"];
const apk=Buffer.concat(parts.map(p=>fs.readFileSync(p)));
if(crypto.createHash('sha256').update(apk).digest('hex')!=='381b19b9ea2a47f0a84f9b2547421e8df954f0cf7b25d700ffeacdfad6ad8ddc')throw Error('APK integrity');
fs.mkdirSync('dist/android',{recursive:true});
fs.writeFileSync('dist/android/ByteTorque.apk',apk);
const m=fs.readFileSync('dist/bt-prod-artifact.sha256','utf8');
for(const l of m.trimEnd().split(/\r?\n/)){
const h=l.slice(0,64),p=l.slice(68);
if(crypto.createHash('sha256').update(fs.readFileSync('dist/'+p)).digest('hex')!==h)throw Error(p)}
