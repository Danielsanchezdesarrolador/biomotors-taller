import type {MPInfo} from '../multipunto/repository'
import {UUID} from '../clientes/cp03PilotContracts'
import {ArchiveFailure,verifyArchivedBytes,type ArchiveDocumentSet,type ArchivedDocument} from './contracts'
import {archiveZipManifest,MAX_ARCHIVE_BYTES,verifyOriginalArchiveZip} from './originalZip'

export type InspectionOriginal = {
  id:string
  revision:number
  doc:Omit<ArchivedDocument,'kind'|'bucket'|'path'>
}

export function findInspectionOriginal(info:MPInfo,set:ArchiveDocumentSet):InspectionOriginal|null {
  if(info?.workshopId!==set.workshopId||info.orderId!==set.orderId)
    throw new ArchiveFailure('denied')
  if(info.version!==2||!Array.isArray(info.originals))throw new ArchiveFailure('integrity')
  if(info.plan==='basic')return null
  if(!['plus','full'].includes(info.plan))throw new ArchiveFailure('integrity')

  const ids=new Set<string>(), revisions=new Set<number>()
  let latest:InspectionOriginal|null=null
  for(const original of info.originals){
    if(original?.workshop_id!==set.workshopId||original.order_id!==set.orderId)
      throw new ArchiveFailure('denied')
    const {id,revision,pdf_hash:sha256,byte_length:byteLength}=original
    if(typeof id!=='string'||!UUID.test(id)||ids.has(id)||revisions.has(revision)||
       !Number.isSafeInteger(revision)||revision<1||typeof sha256!=='string'||!/^[a-f0-9]{64}$/.test(sha256)||
       !Number.isSafeInteger(byteLength)||byteLength<12||byteLength>20_000_000)
      throw new ArchiveFailure('integrity')
    ids.add(id)
    revisions.add(revision)
    if(!latest||revision>latest.revision)
      latest={id,revision,doc:{sha256,byteLength,contentType:'application/pdf',fileName:'INSPECCION_MULTIPUNTO_R'+revision+'_'+id+'.pdf'}}
  }
  return latest
}

export function verifyInspectionBytes(bytes:Uint8Array,original:InspectionOriginal){
  // The read route validates private storage ownership. Only the PDF envelope and pins are consumed here.
  return verifyArchivedBytes(bytes,original.doc)
}

function crc32(bytes:Uint8Array){
  let crc=0xffffffff
  for(const byte of bytes){
    crc^=byte
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^(crc&1?0xedb88320:0)
  }
  return (crc^0xffffffff)>>>0
}

/** Append a STORE entry to the proven ZIP3 envelope while keeping its original records verbatim. */
export async function zipWithInspection(zip:Uint8Array,set:ArchiveDocumentSet,original:InspectionOriginal,pdf:Uint8Array){
  const manifest=archiveZipManifest(set)
  if(manifest.some(entry=>entry.doc.sha256===original.doc.sha256||entry.name===original.doc.fileName))
    throw new ArchiveFailure('integrity')
  if(manifest.reduce((total,{doc})=>total+doc.byteLength,original.doc.byteLength)>MAX_ARCHIVE_BYTES)
    throw new ArchiveFailure('too_large')
  await verifyOriginalArchiveZip(zip,set)
  await verifyInspectionBytes(pdf,original)

  const end=zip.length-22, oldView=new DataView(zip.buffer,zip.byteOffset,zip.byteLength)
  const oldCentral=oldView.getUint32(end+16,true)
  const name=new TextEncoder().encode(original.doc.fileName)
  const newCentral=oldCentral+30+name.length+pdf.length
  const centralEntry=newCentral+end-oldCentral
  const newEnd=centralEntry+46+name.length
  const bytes=new Uint8Array(newEnd+22), view=new DataView(bytes.buffer)
  const u16=(offset:number,value:number)=>view.setUint16(offset,value,true)
  const u32=(offset:number,value:number)=>view.setUint32(offset,value,true)
  const crc=crc32(pdf)

  bytes.set(zip.subarray(0,oldCentral))
  u32(oldCentral,0x04034b50)
  u16(oldCentral+4,20)
  u16(oldCentral+6,0x0800)
  u16(oldCentral+12,0x21)
  u32(oldCentral+14,crc)
  u32(oldCentral+18,pdf.length)
  u32(oldCentral+22,pdf.length)
  u16(oldCentral+26,name.length)
  bytes.set(name,oldCentral+30)
  bytes.set(pdf,oldCentral+30+name.length)

  bytes.set(zip.subarray(oldCentral,end),newCentral)
  u32(centralEntry,0x02014b50)
  u16(centralEntry+4,20)
  u16(centralEntry+6,20)
  u16(centralEntry+8,0x0800)
  u16(centralEntry+14,0x21)
  u32(centralEntry+16,crc)
  u32(centralEntry+20,pdf.length)
  u32(centralEntry+24,pdf.length)
  u16(centralEntry+28,name.length)
  u32(centralEntry+42,oldCentral)
  bytes.set(name,centralEntry+46)

  bytes.set(zip.subarray(end),newEnd)
  u16(newEnd+8,4)
  u16(newEnd+10,4)
  u32(newEnd+12,newEnd-newCentral)
  u32(newEnd+16,newCentral)
  return bytes
}
