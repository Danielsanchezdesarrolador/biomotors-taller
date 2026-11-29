import {StrictMode,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import type {AuthController} from '../../src/auth/controller'
import {WorkshopHome} from '../../src/workshops/WorkshopHome'
function WorkshopBehavior(){
 const scope=useRef<{user:string;context?:{workshop:{id:string}}}>({user:'synthetic-A'}),[epoch,setEpoch]=useState(0),[chosen,setChosen]=useState('')
 const controller=useRef({getSnapshot:()=>scope.current,choose:async(id:string)=>{scope.current={...scope.current,context:{workshop:{id}}};setChosen(id)},personalPlanClient:async()=>({rpc:async(name:string,args:Record<string,unknown>)=>{const r=await fetch('/synthetic-workshop-rpc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,args})});return r.json()}})})
 return <><button onClick={()=>{scope.current={user:'synthetic-B'};setEpoch(x=>x+1)}}>Cambiar identidad sintética</button><p data-chosen>{chosen}</p><WorkshopHome controller={controller.current as unknown as AuthController} planSnapshot={String(epoch)}/></>
}
createRoot(document.getElementById('root')!).render(<StrictMode><WorkshopBehavior/></StrictMode>)
