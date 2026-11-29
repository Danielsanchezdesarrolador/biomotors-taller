import jpeg from 'jpeg-js'
import UPNG from './pngCodec'
export const MAX_LOGO_BYTES=2*1024*1024
export class BrandingError extends Error {constructor(public code:string,public status=400){super(code)}}
export function need(ok:unknown,code:string,status=400):asserts ok{if(!ok)throw new BrandingError(code,status)}
export const digest=async(bytes:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.slice().buffer)),b=>b.toString(16).padStart(2,'0')).join('')
function crc(bytes:Uint8Array){let n=0xffffffff;for(const b of bytes){n^=b;for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)}return (n^0xffffffff)>>>0}
/** Decode before trusting dimensions/content. Reject animation and bound inflation before UPNG. */
async function png(bytes:Uint8Array){
 need(bytes.length>=45&&[137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b),'BR_IMAGE_INVALID')
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let p=8,w=0,h=0,end=false;const compressed:Uint8Array[]=[];let idatEnded=false,hadIdat=false
 while(p<bytes.length){need(p+12<=bytes.length,'BR_IMAGE_INVALID');const n=v.getUint32(p),type=String.fromCharCode(...bytes.slice(p+4,p+8));need(n<=MAX_LOGO_BYTES&&p+n+12<=bytes.length,'BR_IMAGE_INVALID')
  need(crc(bytes.slice(p+4,p+8+n))===v.getUint32(p+8+n),'BR_IMAGE_INVALID')
  if(p===8){need(type==='IHDR'&&n===13,'BR_IMAGE_INVALID');w=v.getUint32(p+8);h=v.getUint32(p+12);need(w>0&&h>0&&w<=4096&&h<=4096,'BR_IMAGE_DIMENSIONS');need(({0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]} as Record<number,number[]>)[bytes[p+17]]?.includes(bytes[p+16])&&bytes[p+18]===0&&bytes[p+19]===0&&bytes[p+20]===0,'BR_NORMALIZED_PNG_REQUIRED')}
  else need(type!=='IHDR','BR_IMAGE_INVALID')
  need(!['acTL','fcTL','fdAT'].includes(type),'BR_ANIMATION_NOT_ALLOWED')
  if(type==='IDAT'){need(!idatEnded,'BR_IMAGE_INVALID');hadIdat=true;compressed.push(bytes.slice(p+8,p+8+n))}else if(hadIdat)idatEnded=true
  if(type==='IEND'){need(n===0&&hadIdat,'BR_IMAGE_INVALID');end=true;p+=12;break}
  need(['IHDR','IDAT','IEND','PLTE'].includes(type)||type[0]===type[0].toLowerCase(),'BR_IMAGE_INVALID');p+=n+12
 }
 need(end&&p===bytes.length,'BR_IMAGE_INVALID')
 const channels=({0:1,2:3,3:1,4:2,6:4} as Record<number,number>)[bytes[25]],stride=Math.ceil(w*channels*bytes[24]/8)+1,limit=stride*h
 need(limit<=4096*4096*4+4096,'BR_IMAGE_DECODED_LIMIT')
 const stream=new Blob(compressed.map(c=>c.slice().buffer)).stream().pipeThrough(new DecompressionStream('deflate')),reader=stream.getReader();let total=0
 try{for(;;){const r=await reader.read();if(r.done)break;const offset=total;total+=r.value.length;if(total>limit){await reader.cancel();throw new BrandingError('BR_IMAGE_INFLATION_LIMIT')}for(let i=(stride-offset%stride)%stride;i<r.value.length;i+=stride)need(r.value[i]<=4,'BR_IMAGE_INVALID_FILTER')}}catch(e){await reader.cancel().catch(()=>undefined);if(e instanceof BrandingError)throw e;throw new BrandingError('BR_IMAGE_INVALID')}finally{reader.releaseLock()}
 need(total===limit,'BR_IMAGE_INVALID');const decoded=UPNG.decode(bytes.slice().buffer),frames=UPNG.toRGBA8(decoded);need(frames.length===1&&frames[0].byteLength===w*h*4,'BR_IMAGE_INVALID');return {width:w,height:h,data:new Uint8Array(frames[0])}
}
export async function normalizeLogo(bytes:Uint8Array,type:string){
 need(bytes.length>=8&&bytes.length<=MAX_LOGO_BYTES,'BR_IMAGE_SIZE')
 let image:{width:number;height:number;data:Uint8Array}
 try{if(type==='image/png')image=await png(bytes);else{need(type==='image/jpeg'&&bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217,'BR_IMAGE_INVALID');image=jpeg.decode(bytes,{useTArray:true,formatAsRGBA:true,maxResolutionInMP:17,maxMemoryUsageInMB:128,tolerantDecoding:false});need(image.width>0&&image.height>0&&image.width<=4096&&image.height<=4096,'BR_IMAGE_DIMENSIONS')}}catch(e){if(e instanceof BrandingError)throw e;throw new BrandingError('BR_IMAGE_INVALID')}
 const scale=Math.min(1,1024/Math.max(image.width,image.height)),width=Math.max(1,Math.round(image.width*scale)),height=Math.max(1,Math.round(image.height*scale)),rgba=new Uint8Array(width*height*4)
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const from=(Math.min(image.height-1,Math.floor(y/scale))*image.width+Math.min(image.width-1,Math.floor(x/scale)))*4;rgba.set(image.data.subarray(from,from+4),(y*width+x)*4)}
 const result=new Uint8Array(UPNG.encode([rgba.buffer],width,height,0));need(result.length<=MAX_LOGO_BYTES,'BR_IMAGE_SIZE');return {bytes:result,hash:await digest(result),width,height,size:result.length}
}
