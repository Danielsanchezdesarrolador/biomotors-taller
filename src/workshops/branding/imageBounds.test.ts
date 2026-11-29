import {it,expect} from 'vitest'
import {deflateSync} from 'node:zlib'
import {normalizeLogo} from '../../../server/branding/image'
function chunk(type:string,data:Uint8Array){const t=new TextEncoder().encode(type),out=new Uint8Array(data.length+12),v=new DataView(out.buffer);v.setUint32(0,data.length);out.set(t,4);out.set(data,8);let n=0xffffffff;for(const b of out.slice(4,-4)){n^=b;for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)}v.setUint32(out.length-4,(n^0xffffffff)>>>0);return out}
function png(raw:Uint8Array,animated=false,large16=false){const header=new Uint8Array(13),v=new DataView(header.buffer);v.setUint32(0,large16?4096:1);v.setUint32(4,large16?4096:1);header[8]=large16?16:8;header[9]=6;return new Uint8Array([137,80,78,71,13,10,26,10,...chunk('IHDR',header),...(animated?chunk('acTL',new Uint8Array([0,0,0,1,0,0,0,0])):[]),...chunk('IDAT',deflateSync(raw)),...chunk('IEND',new Uint8Array())])}
it('caps decoded inflation before allocating a misleading PNG image',async()=>{await expect(normalizeLogo(png(new Uint8Array(5_000_000)),'image/png')).rejects.toThrow('BR_IMAGE_INFLATION_LIMIT')})
it('rejects APNG rather than silently selecting a frame',async()=>{await expect(normalizeLogo(png(new Uint8Array(5),true),'image/png')).rejects.toThrow('BR_ANIMATION_NOT_ALLOWED')})

it('rejects invalid PNG scanline filters despite valid CRC and compressed size',async()=>{await expect(normalizeLogo(png(new Uint8Array([5,0,0,0,255])),'image/png')).rejects.toThrow('BR_IMAGE_INVALID_FILTER')})

it('rejects excessive decoded 16-bit buffers before inflation',async()=>{await expect(normalizeLogo(png(new Uint8Array(5),false,true),'image/png')).rejects.toThrow('BR_IMAGE_DECODED_LIMIT')})
