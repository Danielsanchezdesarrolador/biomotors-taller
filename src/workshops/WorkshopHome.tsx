import type {AuthController} from '../auth/controller'
import {useWorkshopHome} from './useWorkshopHome'
import {WorkshopHomeView} from './presentation/WorkshopHomeView'
import '../auth/personal.css'
export function WorkshopHome(props:{controller:AuthController;planSnapshot?:string;onCreated?:(id:string)=>Promise<void>}){return <WorkshopHomeView {...useWorkshopHome(props)}/>}
