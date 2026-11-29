import {BrandingError,need,normalizeLogo,MAX_LOGO_BYTES,digest} from './image'
export type LogoRef={version:'BT-BRANDING-1';workshopId:string;id:string;revision:number;path:string;sha256:string;size:number;width:number;height:number}
export type BrandingPorts={
 status:(authorization:string,wid:string)=>Promise<{enabled:boolean;canManage:boolean;revision:number;logo:LogoRef|null}>
 reserve:(authorization:string,wid:string,rid:string,expected:number,hash:string,size:number,width:number,height:number)=>Promise<LogoRef>
 upload:(ref:LogoRef,bytes:Uint8Array)=>Promise<void>
 read:(ref:LogoRef)=>Promise<Uint8Array>
 attest:(ref:LogoRef)=>Promise<void>
 commit:(authorization:string,wid:string,rid:string)=>Promise<LogoRef>
 authorizeRead:(authorization:string,wid:string,id:string)=>Promise<LogoRef>
}
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i
export function brandingHandler(ports:BrandingPorts,origin='https://bytetorque.cl'){
 return async(request:Request)=>{
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':origin,'Vary':'Origin'}
 try{
 need(!request.headers.get('origin')||request.headers.get('origin')===origin,'BR_ORIGIN_DENIED',403)
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET,PUT,OPTIONS','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info'}})
 const auth=request.headers.get('authorization')||'';need(/^Bearer [^\s]+$/.test(auth),'BR_SESSION_REQUIRED',401)
 const url=new URL(request.url);need([...url.searchParams.keys()].every(k=>['workshopId','requestId','expectedRevision','logoId'].includes(k))&&[...new Set(url.searchParams.keys())].length===[...url.searchParams.keys()].length,'BR_FIELDS_INVALID')
 const wid=url.searchParams.get('workshopId')||'';need(uuid.test(wid),'BR_WORKSHOP_INVALID')
 const rid=url.searchParams.get('requestId'),id=url.searchParams.get('logoId'),expected=url.searchParams.get('expectedRevision')
 if(request.method==='GET'){
 need(!rid&&!expected,'BR_FIELDS_INVALID')
 if(!id)return Response.json(await ports.status(auth,wid),{headers})
 need(uuid.test(id),'BR_ID_INVALID');const ref=await ports.authorizeRead(auth,wid,id),bytes=await ports.read(ref);need(bytes.length===ref.size&&await digest(bytes)===ref.sha256,'BR_INTEGRITY',409)
 const fresh=await ports.authorizeRead(auth,wid,id);need(JSON.stringify(fresh)===JSON.stringify(ref),'BR_SESSION_CHANGED',403)
 return new Response(bytes.slice().buffer,{headers:{...headers,'Content-Type':'application/octet-stream','Content-Disposition':'inline; filename="workshop-logo.png"'}})
 }
 need(request.method==='PUT','BR_METHOD',405);need(!id&&rid&&uuid.test(rid)&&expected!==null&&/^(0|[1-9][0-9]*)$/.test(expected)&&Number.isSafeInteger(Number(expected)),'BR_FIELDS_INVALID')
 const state=await ports.status(auth,wid);need(state.enabled,'BR_DISABLED',503);need(state.canManage===true,'BR_PERMISSION',403)
 const len=request.headers.get('content-length');need(len===null||/^\d+$/.test(len)&&Number(len)<=MAX_LOGO_BYTES,'BR_IMAGE_SIZE',413)
 const reader=request.body?.getReader();need(reader,'BR_IMAGE_INVALID');const chunks:Uint8Array[]=[];let size=0
 for(;;){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>MAX_LOGO_BYTES){await reader.cancel();throw new BrandingError('BR_IMAGE_SIZE',413)}chunks.push(part.value)}
 const body=new Uint8Array(size);let offset=0;for(const c of chunks){body.set(c,offset);offset+=c.length}
 const image=await normalizeLogo(body,request.headers.get('content-type')||'')
 const ref=await ports.reserve(auth,wid,rid,Number(expected),image.hash,image.size,image.width,image.height)
 need(ref.workshopId===wid&&ref.sha256===image.hash&&ref.size===image.size,'BR_INTEGRITY',409)
 await ports.upload(ref,image.bytes);const stored=await ports.read(ref);need(stored.length===ref.size&&await digest(stored)===ref.sha256,'BR_INTEGRITY',409)
 await ports.attest(ref);return Response.json(await ports.commit(auth,wid,rid),{headers})
 }catch(e){const error=e instanceof BrandingError?e:new BrandingError('BR_UNAVAILABLE',503);return Response.json({code:error.code},{status:error.status,headers})}
 }
}
