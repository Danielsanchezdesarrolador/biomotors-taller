/** Test-only loopback HTTP receiver. Reads the Blob bytes off the socket, never Playwright metadata. */
import type {IncomingMessage,ServerResponse} from 'node:http'
import {createHash} from 'node:crypto'
const id=(n:number)=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
export function brandingHttpFixture(){
 let fail=false,hold=false,revision=0,logo:Record<string,unknown>|null=null,bytes:Buffer|null=null,uploads=0
 const waiters=new Set<()=>void>(),receipts:{method:string;wid:string;sha256:string;byteLength:number;base64:string;status:number}[]=[]
 const release=()=>{for(const fn of waiters)fn();waiters.clear()}
 const reply=(res:ServerResponse,value:unknown,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(value))}
 async function body(req:IncomingMessage){const chunks:Buffer[]=[];let size=0;for await(const c of req){const b=Buffer.from(c);size+=b.length;if(size>2097152)throw Error('SYNTHETIC_BODY_LIMIT');chunks.push(b)}return Buffer.concat(chunks)}
 return async(req:IncomingMessage,res:ServerResponse,next:()=>void)=>{
  const url=new URL(req.url||'','http://127.0.0.1');if(!['/synthetic-branding','/__branding-control'].includes(url.pathname))return next()
  if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress||''))return reply(res,{code:'SYNTHETIC_LOOPBACK_ONLY'},403)
  try{
   if(url.pathname==='/__branding-control'){
    if(req.method==='GET')return reply(res,{uploads,revision,receipts,pending:waiters.size})
    if(req.method!=='POST')return reply(res,{code:'SYNTHETIC_METHOD'},405)
    const command=JSON.parse((await body(req)).toString('utf8')) as Record<string,unknown>
    if(Object.keys(command).some(k=>!['reset','fail','hold'].includes(k))||Object.values(command).some(v=>typeof v!=='boolean'))return reply(res,{code:'SYNTHETIC_CONTROL'},400)
    if(command.reset){hold=false;release();fail=false;revision=uploads=0;logo=bytes=null;receipts.length=0}
    if('fail'in command)fail=command.fail as boolean
    if('hold'in command){hold=command.hold as boolean;if(!hold)release()}
    return reply(res,{ok:true})
   }
   const wid=url.searchParams.get('workshopId')||''
   if(![id(1),id(2)].includes(wid))return reply(res,{code:'SYNTHETIC_TENANT'},403)
   if(req.method==='PUT'){
    // Drain and record the actual wire bytes even for a deliberately failed response.
    const received=await body(req),receipt={method:'PUT',wid,sha256:createHash('sha256').update(received).digest('hex'),byteLength:received.length,base64:received.toString('base64'),status:0};receipts.push(receipt)
    if(received.length<33||req.headers['content-type']!=='image/png'||!received.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))){receipt.status=400;return reply(res,{code:'SYNTHETIC_PNG_REQUIRED'},400)}
    if(hold)await new Promise<void>(resolve=>waiters.add(resolve))
    if(fail){receipt.status=503;return reply(res,{code:'BR_UNAVAILABLE'},503)}
    bytes=received;revision++;uploads++;receipt.status=200
    logo={version:'BT-BRANDING-1',workshopId:wid,id:id(3),revision,path:wid+'/logos/'+id(3)+'.png',sha256:receipt.sha256,size:bytes.length,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)}
    return reply(res,logo)
   }
   if(req.method!=='GET')return reply(res,{code:'SYNTHETIC_METHOD'},405)
   if(url.searchParams.has('logoId')){if(!logo||!bytes||logo.workshopId!==wid||logo.id!==url.searchParams.get('logoId'))return reply(res,{code:'SYNTHETIC_MISSING'},404);res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'no-store'});res.end(bytes);return}
   return reply(res,{enabled:true,revision,logo:wid===id(1)?logo:null})
  }catch{if(!res.headersSent)reply(res,{code:'SYNTHETIC_HTTP_ERROR'},400);else res.end()}
 }
}
