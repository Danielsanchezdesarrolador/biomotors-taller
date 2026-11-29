import {afterAll,beforeAll,beforeEach,describe,it,expect} from 'vitest'
import {createServer,type Server} from 'node:http'
import {createHash} from 'node:crypto'
import {brandingHttpFixture} from '../../../tests/harness/brandingHttpFixture'
import UPNG from '../../../server/branding/pngCodec'
const wid='00000000-0000-4000-8000-000000000001',image=new Uint8Array(UPNG.encode([new Uint8Array([0,90,255,255,255,255,255,255]).buffer],2,1,0))
let server:Server,origin:string
const control=(v?:unknown)=>fetch(origin+'/__branding-control',v?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(v)}:{}),upload=(b:Uint8Array=image)=>fetch(origin+'/synthetic-branding?workshopId='+wid,{method:'PUT',headers:{'content-type':'image/png'},body:new Blob([b.slice().buffer],{type:'image/png'})})
beforeAll(async()=>{const fixture=brandingHttpFixture();server=createServer((req,res)=>void fixture(req,res,()=>{res.writeHead(404);res.end()}));await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));origin='http://127.0.0.1:'+(server.address() as {port:number}).port})
afterAll(async()=>{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()))})
beforeEach(async()=>{expect((await control({reset:true})).status).toBe(200)})
describe('Actual loopback Blob byte receiver, never expected-hash substitution',()=>{
 it('hashes received bytes and serves the identical stored PNG',async()=>{const r=await upload(),logo=await r.json();expect(r.status).toBe(200);expect(logo.sha256).toBe(createHash('sha256').update(image).digest('hex'));expect(logo.size).toBe(image.length);const stored=await fetch(origin+'/synthetic-branding?workshopId='+wid+'&logoId='+logo.id);expect(new Uint8Array(await stored.arrayBuffer())).toEqual(image);const state=await(await control()).json();expect(Buffer.from(state.receipts[0].base64,'base64')).toEqual(Buffer.from(image))})
 it('rejects missing wire bytes even if a caller knows a desired digest',async()=>{expect((await upload(new Uint8Array())).status).toBe(400);const state=await(await control()).json();expect(state.uploads).toBe(0);expect(state.receipts[0].byteLength).toBe(0);expect((await control({expectedHash:createHash('sha256').update(image).digest('hex')})).status).toBe(400)})
 it('records real bytes on a failed response without replacing the stored original',async()=>{const first=await(await upload()).json();await control({fail:true});expect((await upload()).status).toBe(503);const s=await(await control()).json();expect(s.uploads).toBe(1);expect(s.revision).toBe(first.revision);expect(s.receipts.map((r:{status:number})=>r.status)).toEqual([200,503])})
 it('holds only the response; the actual request body arrives before release',async()=>{await control({hold:true});const pending=upload();await expect.poll(async()=>{const s=await(await control()).json();return [s.pending,s.receipts.length]}).toEqual([1,1]);expect((await(await control()).json()).receipts[0].byteLength).toBe(image.length);await control({hold:false});expect((await pending).status).toBe(200)})
 it('denies another tenant and unsupported methods',async()=>{expect((await fetch(origin+'/synthetic-branding?workshopId=foreign')).status).toBe(403);expect((await fetch(origin+'/synthetic-branding?workshopId='+wid,{method:'DELETE'})).status).toBe(405)})
})
