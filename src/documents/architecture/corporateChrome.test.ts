import {describe,it,expect} from 'vitest'
import {PDFDocument,StandardFonts} from 'pdf-lib'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {corporateHeader,corporateFooter,embedCorporateIsotype,officialIsotypeBytes,needsNeutralSurface} from '../../../server/branding/corporate/chrome'
import UPNG from '../../../server/branding/pngCodec'
const image=(w:number,h:number,dark:boolean,transparent:boolean)=>{const p=new Uint8Array(w*h*4);for(let i=0;i<p.length;i+=4){p[i]=dark?5:240;p[i+1]=dark?20:240;p[i+2]=dark?40:240;p[i+3]=transparent&&i%8===0?0:255}return new Uint8Array(UPNG.encode([p.buffer],w,h,0))}
describe('Corporate A shared visual delta',()=>{
 it('uses the exact official isotype bytes without transformations',()=>{expect(createHash('sha256').update(officialIsotypeBytes()).digest('hex')).toBe(createHash('sha256').update(readFileSync('assets/brand/generated/icon-192.png')).digest('hex'))})
 it('adds neutral surface only to dark translucent ink',()=>{expect(needsNeutralSurface(image(20,10,true,true))).toBe(true);expect(needsNeutralSurface(image(20,10,false,true))).toBe(false);expect(needsNeutralSurface(image(20,10,true,false))).toBe(false)})
 it('fits long valid commercial names and all family titles in the shortest header',async()=>{for(const title of ['Cotización','Inspección multipunto','Trabajos realizados','Entrega del vehículo'])for(const ratio of [null,[120,20],[20,20],[20,80]]){const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),page=pdf.addPage([595.28,841.89]),logo=ratio?image(ratio[0],ratio[1],true,true):undefined,own=logo?await pdf.embedPng(logo):null,icon=await embedCorporateIsotype(pdf);expect(()=>corporateHeader(page,font,{profile:{name:('TALLER DE MANTENIMIENTO Y REPARACIONES MULTIMARCA SINTÉTICO ').repeat(3).slice(0,120),email:'',phone:'',address:''},logo},own,title,{height:57})).not.toThrow();corporateFooter(page,font,icon,{baseline:2,pageLabel:'MP · R2 · 1/2'});expect((await pdf.save()).length).toBeGreaterThan(1000)}})
})
