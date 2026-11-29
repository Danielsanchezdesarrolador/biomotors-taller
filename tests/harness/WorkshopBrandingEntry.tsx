import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import type {AuthController} from '../../src/auth/controller'
import {useWorkshopLogo} from '../../src/workshops/branding/useWorkshopLogo'
import {WorkshopLogoView} from '../../src/workshops/presentation/WorkshopLogoView'
import '../../src/styles.css'
import '../../src/workshops/workshops.css'
const id=(n:number)=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
let snapshot={phase:'authorized',authorityVersion:1,context:{userId:id(9),workshop:{id:id(1),name:'Taller sintético A'},role:'owner'}}
const listeners=new Set<()=>void>()
const controller={getSnapshot:()=>snapshot,subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>listeners.delete(fn)},directoryClient:async()=>({functions:{invoke:async(name:string,options:{method:string;body?:Blob;headers?:HeadersInit})=>{const response=await fetch('/synthetic-branding?'+name.split('?')[1],{method:options.method,body:options.body,headers:options.headers});return response.ok?{data:response.headers.get('content-type')?.startsWith('image/')?await response.blob():await response.json(),error:null}:{data:null,error:{context:response}}}}})} as unknown as AuthController
function Harness(){const [,update]=useState(0);useEffect(()=>controller.subscribe(()=>update(x=>x+1)),[]);const logo=useWorkshopLogo(controller)
 return <main className="workshop-settings"><h1>Mi taller · Laboratorio sintético</h1><button onClick={()=>{snapshot={...snapshot,authorityVersion:snapshot.authorityVersion+1,context:{...snapshot.context,workshop:{id:id(2),name:'Taller sintético B'}}};for(const f of listeners)f()}}>Cambiar al taller B</button><button onClick={()=>{snapshot={...snapshot,phase:'signed-out',authorityVersion:snapshot.authorityVersion+1,context:undefined as never};for(const f of listeners)f()}}>Revocar sesión sintética</button><section className="dashboard-card"><WorkshopLogoView {...logo}/></section></main>
}
createRoot(document.getElementById('root')!).render(<Harness/>)
