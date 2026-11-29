import '../commercial.css'
import type {ChangeEvent} from 'react'
import {Button,StatusMessage} from '../../design-system/primitives'
export type WorkshopLogoViewProps={url:string;selected:boolean;busy:boolean;enabled:boolean;canManage:boolean;message:string;onSelect:(file:File)=>void;onSave:()=>void;onCancel:()=>void}
export function WorkshopLogoView(p:WorkshopLogoViewProps){
 function choose(e:ChangeEvent<HTMLInputElement>){const file=e.target.files?.[0];e.target.value='';if(file)p.onSelect(file)}
 return <div className="workshop-logo-editor"><h3>Logo del taller</h3><div className="commercial-logo">{p.url?<img src={p.url} alt={p.selected?'Vista previa del logo seleccionado':'Logo privado del taller'} style={{width:'100%',maxWidth:240,height:100,objectFit:'contain'}}/>:<span>Identidad de tu taller</span>}</div>
 <p>PNG o JPEG · Máximo 2 MiB. La marca oficial ByteTorque se conserva.</p>
 {!p.enabled&&<p>La personalización está pendiente de habilitación segura.</p>}
 {p.canManage&&<><label>Seleccionar logo<input type="file" accept="image/png,image/jpeg" disabled={p.busy||!p.enabled} onChange={choose}/></label><Button variant="primary" disabled={p.busy||!p.selected||!p.enabled} onClick={p.onSave}>{p.busy?'Verificando…':'Guardar logo'}</Button><Button disabled={p.busy||!p.selected} onClick={p.onCancel}>Cancelar selección</Button></>}
 <StatusMessage>{p.message}</StatusMessage><p>El reemplazo se aplica a documentos nuevos bajo el contrato habilitado. Los originales anteriores se conservan.</p></div>
}
