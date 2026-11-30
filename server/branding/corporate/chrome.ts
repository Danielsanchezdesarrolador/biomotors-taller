/** Corporate Premium A: pure shared composition. No IO or authorization. */
import {rgb,type PDFPage,type PDFFont,type PDFImage,type PDFDocument} from 'pdf-lib'
import UPNG from '../pngCodec'
import mark from './isotype.json'
export const CORPORATE_TEMPLATE='BT-CORPORATE-PREMIUM-1'
export type CorporateIdentity={profile:{name:string;email:string;phone:string;address:string};logo?:Uint8Array}
const navy=rgb(6/255,28/255,57/255),blue=rgb(4/255,105/255,246/255),white=rgb(1,1,1),muted=rgb(.78,.86,.97)
export const officialIsotypeBytes=()=>Uint8Array.from(atob(mark.base64),c=>c.charCodeAt(0))
export const embedCorporateIsotype=(pdf:PDFDocument)=>pdf.embedPng(officialIsotypeBytes())
function fitLines(value:string,font:PDFFont,width:number,size:number){
 const lines:string[]=[];let line=''
 for(const word of value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().split(/\s+/)){
  if(line&&font.widthOfTextAtSize(line+' '+word,size)>width){lines.push(line);line=''}
  if(font.widthOfTextAtSize(word,size)<=width){line+=(line?' ':'')+word;continue}
  for(const ch of word){if(line&&font.widthOfTextAtSize(line+ch,size)>width){lines.push(line);line=''}line+=ch}
 }
 if(line)lines.push(line);return lines
}
/** A local neutral field only for low-contrast translucent ink; never alter/crop the image. */
export function needsNeutralSurface(bytes:Uint8Array){
 const decoded=UPNG.decode(bytes.slice().buffer),rgba=new Uint8Array(UPNG.toRGBA8(decoded)[0]);let visible=0,dark=0,transparent=0
 for(let i=0;i<rgba.length;i+=4){if(rgba[i+3]<240)transparent++;if(rgba[i+3]<32)continue;visible++;const luminance=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2];if(luminance<115)dark++}
 return transparent>0&&visible>0&&dark/visible>.18
}
export function corporateHeader(page:PDFPage,font:PDFFont,identity:CorporateIdentity,image:PDFImage|null,title:string,options:{top?:number;height?:number;continuation?:boolean}={}){
 const W=page.getWidth(),H=page.getHeight(),m=29,top=options.top??0,h=options.height??84,bottom=H-top-h
 page.drawRectangle({x:0,y:bottom,width:W,height:h,color:navy})
 const neutral=!!identity.logo&&needsNeutralSurface(identity.logo)
 if(neutral)page.drawRectangle({x:0,y:bottom+3,width:278,height:h-3,color:white})
 page.drawSvgPath('M 0 0 L 18 0 L 42 28 L 24 28 Z',{x:W-70,y:H-top,color:blue})
 page.drawSvgPath('M 0 0 L 7 0 L 31 28 L 24 28 Z',{x:W-95,y:H-top,color:rgb(0,.65,1)})
 page.drawRectangle({x:0,y:bottom,width:W,height:3,color:blue})
 page.drawLine({start:{x:291,y:bottom+13},end:{x:291,y:H-top-13},thickness:.7,color:rgb(.40,.63,.90)})
 const ink=neutral?navy:white,compact=!!image&&image.width/image.height<1.35
 const textX=image&&compact?m+78:m,textWidth=image&&compact?164:228,textHeight=image&&!compact?Math.min(h-20,32):h-22
 const maxLines=Math.floor(textHeight/8)
 let nameSize=image?(compact?14:8):22
 while(nameSize>6&&(fitLines(identity.profile.name,font,textWidth,nameSize).length>maxLines||fitLines(identity.profile.name,font,textWidth,nameSize).length*(nameSize+2)>textHeight))nameSize-=.25
 const lines=fitLines(identity.profile.name,font,textWidth,nameSize)
 if(lines.length>maxLines||lines.length*(nameSize+2)>textHeight)throw Error('CORPORATE_NAME_LAYOUT_OVERFLOW')
 if(image){const nameHeight=lines.length*(nameSize+2),area={x:m,y:bottom+(compact?13:nameHeight+8),width:compact?65:228,height:compact?h-26:h-nameHeight-17},fit=image.scaleToFit(area.width,area.height);page.drawImage(image,{x:area.x+(compact?(area.width-fit.width)/2:0),y:area.y+(area.height-fit.height)/2,width:fit.width,height:fit.height})}
 const first=image&&!compact?bottom+5+(lines.length-1)*(nameSize+2):bottom+(h+lines.length*(nameSize+2))/2-nameSize-2
 lines.forEach((line,i)=>page.drawText(line,{x:textX,y:first-i*(nameSize+2),size:nameSize,font,color:ink}))
 let titleSize=h<65?15:19;while(titleSize>9&&font.widthOfTextAtSize(title,titleSize)>W-m-310)titleSize-=.25
 if(font.widthOfTextAtSize(title,titleSize)>W-m-310)throw Error('CORPORATE_TITLE_LAYOUT_OVERFLOW')
 page.drawText(title,{x:310,y:bottom+h*.57,size:titleSize,font,color:white})
 page.drawText(options.continuation?'CONTINUACIÓN':'DOCUMENTO DEL TALLER',{x:310,y:bottom+h*.57-16,size:7,font,color:muted})
}
export function corporateFooter(page:PDFPage,font:PDFFont,icon:PDFImage,options:{baseline?:number;pageLabel?:string}={}){
 const m=29,y=options.baseline??12,W=page.getWidth(),compact=y<=4,height=compact?16:y+19,baseline=compact?4:y
 page.drawRectangle({x:0,y:0,width:W,height,color:navy});page.drawRectangle({x:0,y:height-2,width:W,height:2,color:blue})
 const fit=icon.scaleToFit(compact?11:15,compact?11:15);page.drawImage(icon,{x:m,y:baseline-2,width:fit.width,height:fit.height})
 page.drawText('Powered by ByteTorque',{x:m+20,y:baseline,size:compact?7:8,font,color:white})
 if(options.pageLabel){let size=compact?6:7;while(size>5&&font.widthOfTextAtSize(options.pageLabel,size)>250)size-=.25;if(font.widthOfTextAtSize(options.pageLabel,size)>250)throw Error('CORPORATE_FOOTER_LAYOUT_OVERFLOW');page.drawText(options.pageLabel,{x:W-m-font.widthOfTextAtSize(options.pageLabel,size),y:baseline,size,font,color:white})}
}
