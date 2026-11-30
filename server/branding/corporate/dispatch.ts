/** Server-only render port. Policy comes from immutable capture, never HTTP flags. */
import type {Snapshot} from '../../../src/cp05/contracts'
import type {HeaderLogo} from '../../../src/documents/brandingContracts'
import {quotePdf} from '../../../src/cp05/pdf'
import {renderHeader} from '../headerRenderer'
import {isCorporate,corporateIdentity} from './capture'
import {quotePdfCorporate} from './quote'
export async function renderQuoteVersion(snapshot:Snapshot,assets:Parameters<typeof quotePdf>[1],load:(ref:HeaderLogo)=>Promise<Uint8Array>,draft=false){
 const envelope=snapshot.workshop.branding
 if(isCorporate(envelope)){
  const identity=await corporateIdentity(envelope!,snapshot.workshop.id,'quote',load)
  return quotePdfCorporate(snapshot,{...assets,identity},draft)
 }
 const base=await quotePdf(snapshot,assets,draft)
 return envelope?renderHeader(base,envelope,snapshot.workshop.id,'quote',load):base
}
