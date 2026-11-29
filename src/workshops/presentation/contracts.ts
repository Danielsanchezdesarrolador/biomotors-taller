import type {FormEvent} from 'react'
export type WorkshopHomeViewProps={eligible:boolean;loading:boolean;name:string;notice:string;own:{id:string;name:string}|null;failed:boolean;unavailableOwn:boolean;onNameChange:(name:string)=>void;onRetry:()=>void;onCreate:(event:FormEvent)=>Promise<void>;onOpenOwn:()=>void}
