/** Corporate Premium v1: presentation only. No identity lookup, IO or authorization. */
import {rgb,type PDFPage,type PDFFont,type PDFImage} from 'pdf-lib'
export const CORPORATE_TEMPLATE='BT-CORPORATE-PREMIUM-1'
export type CorporateIdentity={profile:{name:string;email:string;phone:string;address:string};logo?:Uint8Array}
const navy=rgb(6/255,28/255,57/255),blue=rgb(4/255,105/255,246/255),muted=rgb(83/255,110/255,147/255)
function fitLines(value:string,font:PDFFont,width:number,size:number){
 const lines:string[]=[];let line=''
 for(const ch of value.replace(/[\u0000-\u001f\u007f]/g,' ')){
  if(line&&font.widthOfTextAtSize(line+ch,size)>width){lines.push(line.trim());line=''}line+=ch
 }
 if(line)lines.push(line.trim());return lines
}
export function corporateHeader(page:PDFPage,font:PDFFont,identity:CorporateIdentity,image:PDFImage|null,title:string,options:{top?:number;height?:number;continuation?:boolean}={}){
 const W=page.getWidth(),H=page.getHeight(),m=29,top=options.top??8,h=options.height??84
 page.drawRectangle({x:0,y:H-top-h,width:W,height:h,color:rgb(1,1,1)})
 page.drawRectangle({x:0,y:H-top,width:W,height:3,color:navy});page.drawRectangle({x:0,y:H-top,width:118,height:3,color:blue})
 const box={x:m,y:H-top-h+17,width:222,height:h-27}
 if(image){
  const compact=image.width/image.height<1.1,areaWidth=compact?66:box.width,fit=image.scaleToFit(areaWidth,box.height)
  page.drawImage(image,{x:box.x,y:box.y+(box.height-fit.height)/2,width:fit.width,height:fit.height})
  if(compact){let size=16;while(size>9&&fitLines(identity.profile.name,font,143,size).length>3)size-=.5;fitLines(identity.profile.name,font,143,size).forEach((line,i)=>page.drawText(line,{x:m+78,y:H-top-28-i*(size+3),size,font,color:navy}))}
 }else{
  let size=22;while(size>9&&fitLines(identity.profile.name,font,222,size).length>2)size-=.5
  fitLines(identity.profile.name,font,222,size).forEach((line,i)=>page.drawText(line,{x:m,y:H-top-30-i*(size+3),size,font,color:navy}))
 }
 let titleSize=19;while(titleSize>9&&font.widthOfTextAtSize(title,titleSize)>W-m-280)titleSize-=.5
 page.drawText(title,{x:280,y:H-top-35,size:titleSize,font,color:navy})
 page.drawText(options.continuation?'Continuación · Corporate Premium':'DOCUMENTO DEL TALLER',{x:281,y:H-top-53,size:7.5,font,color:muted})
 // Logo and name are both authoritative captured inputs, never rewritten by layout.
 if(image&&image.width/image.height>=1.1){let size=8;while(size>6&&font.widthOfTextAtSize(identity.profile.name,size)>W-2*m)size-=.25;page.drawText(identity.profile.name,{x:m,y:H-top-h+4,size,font,color:muted})}
}
export function corporateFooter(page:PDFPage,font:PDFFont,icon:PDFImage,options:{baseline?:number;pageLabel?:string}={}){
 const m=29,y=options.baseline??12,W=page.getWidth()
 page.drawLine({start:{x:m,y:y+15},end:{x:W-m,y:y+15},thickness:.5,color:rgb(.84,.89,.97)})
 const square=icon.width/icon.height<1.5
 if(square){const fit=icon.scaleToFit(13,13);page.drawImage(icon,{x:m,y:y-2,width:fit.width,height:fit.height})}
 page.drawText('Powered by ByteTorque',{x:m+(square?19:0),y,size:8,font,color:muted})
 if(options.pageLabel){const text=options.pageLabel;page.drawText(text,{x:W-m-font.widthOfTextAtSize(text,7),y,size:7,font,color:muted})}
}
