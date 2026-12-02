import { useEffect, useState } from 'react'
import { toDataURL } from 'qrcode'

export default function LinkQr({value}:{value:string}){
  const [image,setImage]=useState('')
  const [failed,setFailed]=useState(false)
  useEffect(()=>{
    let current=true
    setImage('');setFailed(false)
    void toDataURL(value,{width:224,margin:4,errorCorrectionLevel:'M'})
      .then(url=>{if(current)setImage(url)},()=>{if(current)setFailed(true)})
    return ()=>{current=false}
  },[value])
  if(failed)return <p role="status">El QR no está disponible. Puedes copiar el enlace.</p>
  if(!image)return <p role="status">Preparando código QR…</p>
  return <div className="selfreg-qr"><img src={image} width={160} height={160} alt="Código QR del enlace recién emitido"/>
    <a className="cp03-secondary" href={image} download="registro-del-taller.png">Descargar código QR</a></div>
}
