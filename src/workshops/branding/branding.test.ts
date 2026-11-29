import {createClient} from '@supabase/supabase-js'
import type {AuthController} from '../../auth/controller'
import {brandingRepository} from './repository'
import {describe,it,expect} from 'vitest'
import UPNG from '../../../server/branding/pngCodec'
import jpeg from 'jpeg-js'
import {normalizeLogo,digest} from '../../../server/branding/image'
import {brandingHandler,type BrandingPorts,type LogoRef} from '../../../server/branding/handler'
const wid='00000000-0000-4000-8000-000000000001',rid='00000000-0000-4000-8000-000000000002'
const png=()=>new Uint8Array(UPNG.encode([new Uint8Array([0,90,255,255,255,255,255,255]).buffer],2,1,0))
describe('Branding server decoder — actual synthetic files',()=>{
 it('decodes/reencodes PNG pixels rather than trusting MIME or headers',async()=>{const a=await normalizeLogo(png(),'image/png');expect(a.width).toBe(2);expect(a.height).toBe(1);expect(await digest(a.bytes)).toBe(a.hash);expect(new Uint8Array(UPNG.toRGBA8(UPNG.decode(a.bytes.slice().buffer))[0])).toEqual(new Uint8Array([0,90,255,255,255,255,255,255]))})
 it('fully decodes JPEG and removes metadata through PNG encoding',async()=>{const jpg=jpeg.encode({width:2,height:1,data:new Uint8Array([0,90,255,255,255,255,255,255])},90).data;const r=await normalizeLogo(new Uint8Array(jpg),'image/jpeg');expect([...r.bytes.slice(0,8)]).toEqual([137,80,78,71,13,10,26,10]);expect(r.width).toBe(2)})
 for(const [label,bytes,type]of [['signature-only',new Uint8Array([137,80,78,71,13,10,26,10]),'image/png'],['forged-jpeg',new Uint8Array([255,216,255,1,1,1,255,217]),'image/jpeg'],['SVG',new TextEncoder().encode('<svg>not allowed</svg>'),'image/svg+xml'],['MIME mismatch',png(),'image/jpeg'],['oversize',new Uint8Array(2097153),'image/png'],['truncated',png().slice(0,-2),'image/png'],['trailing data',new Uint8Array([...png(),0]),'image/png']] as const)it('rejects '+label,async()=>{await expect(normalizeLogo(bytes,type)).rejects.toThrow(/^BR_/)})
 it('rejects CRC mutation',async()=>{const b=png();b[20]^=1;await expect(normalizeLogo(b,'image/png')).rejects.toThrow('BR_IMAGE_INVALID')})
 it('bounds dimensions before decoding a large real PNG',async()=>{const b=new Uint8Array(UPNG.encode([new Uint8Array(4097*4).buffer],4097,1,0));await expect(normalizeLogo(b,'image/png')).rejects.toThrow('BR_IMAGE_DIMENSIONS')})
 it('scales valid large images within 1024 pixels',async()=>{const b=new Uint8Array(UPNG.encode([new Uint8Array(1200*2*4).fill(255).buffer],1200,2,0));const r=await normalizeLogo(b,'image/png');expect(r.width).toBe(1024);expect(r.height).toBe(2)})
})
function fixture(){let bytes:Uint8Array=new Uint8Array(),allowed=true,uploads=0;let reference:LogoRef
 const ports:BrandingPorts={status:async()=>({enabled:true,canManage:true,revision:0,logo:null}),reserve:async(_a,w,_r,_e,hash,size,width,height)=>reference={version:'BT-BRANDING-1',workshopId:w,id:rid,revision:1,path:w+'/logos/'+rid+'.png',sha256:hash,size,width,height},upload:async(_r,b)=>{uploads++;bytes=b},read:async()=>bytes,attest:async()=>{},commit:async()=>reference,authorizeRead:async()=>{if(!allowed)throw Error('revoked');return reference}}
 return {ports,get uploads(){return uploads},revoke(){allowed=false},corrupt(){bytes=new Uint8Array([1])}}
}
const put=(body:Uint8Array=png(),query='requestId='+rid+'&expectedRevision=0')=>new Request('https://api.invalid/functions/v1/bt-workshop-branding?workshopId='+wid+'&'+query,{method:'PUT',headers:{authorization:'Bearer synthetic','content-type':'image/png'},body:body.slice().buffer})
describe('complete branding HTTP contract',()=>{
 it('uploads verified bytes and releases only a reauthorized read',async()=>{const f=fixture(),h=brandingHandler(f.ports);const r=await h(put());expect(r.status).toBe(200);const ref=await r.json();const read=await h(new Request('https://api.invalid/?workshopId='+wid+'&logoId='+ref.id,{headers:{authorization:'Bearer synthetic'}}));expect(read.status).toBe(200);expect(read.headers.get('Cache-Control')).toBe('no-store');expect(await digest(new Uint8Array(await read.arrayBuffer()))).toBe(ref.sha256);expect(f.uploads).toBe(1)})
 for(const query of ['requestId=no&expectedRevision=0','requestId='+rid+'&expectedRevision=-1','requestId='+rid+'&expectedRevision=0&extra=1','requestId='+rid+'&expectedRevision=0&logoId='+rid,'requestId='+rid+'&expectedRevision=0&expectedRevision=0'])it('rejects strict fields '+query,async()=>{const f=fixture();expect((await brandingHandler(f.ports)(put(png(),query))).status).toBe(400);expect(f.uploads).toBe(0)})
 it('rejects disabled server gate before upload',async()=>{const f=fixture();f.ports.status=async()=>({enabled:false,canManage:true,revision:0,logo:null});expect((await brandingHandler(f.ports)(put())).status).toBe(503);expect(f.uploads).toBe(0)})
 it('rejects a mechanic before decoding or reserving',async()=>{const f=fixture();f.ports.status=async()=>({enabled:true,canManage:false,revision:0,logo:null});expect((await brandingHandler(f.ports)(put())).status).toBe(403);expect(f.uploads).toBe(0)})
 it('rejects mismatched stored bytes without confirming',async()=>{const f=fixture();f.ports.read=async()=>new Uint8Array([1]);let committed=false;f.ports.commit=async()=>{committed=true;throw Error()};expect((await brandingHandler(f.ports)(put())).status).toBe(409);expect(committed).toBe(false)})
 it('revocation during read releases zero original bytes',async()=>{const f=fixture(),h=brandingHandler(f.ports);await h(put());const original=f.ports.read;f.ports.read=async r=>{const b=await original(r);f.revoke();return b};const r=await h(new Request('https://api.invalid/?workshopId='+wid+'&logoId='+rid,{headers:{authorization:'Bearer synthetic'}}));expect(r.status).not.toBe(200);expect(r.headers.get('Content-Type')).not.toBe('image/png')})
 it('requires JWT and rejects hostile origin and unsupported methods',async()=>{const f=fixture(),h=brandingHandler(f.ports);expect((await h(new Request('https://api.invalid/?workshopId='+wid))).status).toBe(401);expect((await h(new Request('https://api.invalid/',{headers:{origin:'https://hostile.invalid'}}))).status).toBe(403);expect((await h(new Request('https://api.invalid/?workshopId='+wid,{method:'POST',headers:{authorization:'Bearer synthetic'}}))).status).toBe(405)})
})

describe('actual pinned Supabase FunctionsClient contract',()=>{
 it('keeps binary PNG intact through SDK invocation, repository digest and blob URL type',async()=>{
  const f=fixture(),handler=brandingHandler(f.ports),calls:string[]=[]
  const client=createClient('https://synthetic.invalid','sb_publishable_synthetic',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:'Bearer synthetic'},fetch:async(input,init)=>{const request=new Request(input,init);expect(new URL(request.url).pathname).toBe('/functions/v1/bt-workshop-branding');calls.push(request.method);return handler(request)}}})
  const snapshot={phase:'authorized',context:{workshop:{id:wid},role:'owner'}}
  const controller={getSnapshot:()=>snapshot,directoryClient:async()=>client} as unknown as AuthController
  const repo=brandingRepository(controller);expect((await repo.status()).enabled).toBe(true)
  const ref=await repo.save(new Blob([png().slice().buffer],{type:'image/png'}),rid,0),blob=await repo.read(ref)
  expect(blob.type).toBe('image/png');expect(await digest(new Uint8Array(await blob.arrayBuffer()))).toBe(ref.sha256);expect(calls).toEqual(['GET','PUT','GET']);expect(f.uploads).toBe(1)
 })
 it('allows the exact preflight headers emitted by the installed SDK',async()=>{const r=await brandingHandler(fixture().ports)(new Request('https://synthetic.invalid/',{method:'OPTIONS',headers:{origin:'https://bytetorque.cl','Access-Control-Request-Method':'PUT','Access-Control-Request-Headers':'authorization,apikey,content-type,x-client-info'}}));expect(r.status).toBe(204);expect(r.headers.get('Access-Control-Allow-Headers')).toBe('authorization,apikey,content-type,x-client-info');expect(r.headers.get('Access-Control-Allow-Origin')).toBe('https://bytetorque.cl')})
})
