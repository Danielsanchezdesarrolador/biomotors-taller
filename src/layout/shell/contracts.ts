import type {ReactNode,RefObject} from 'react'
import type {LucideIcon} from 'lucide-react'
import type {PlanStatus} from '../../plans/planStatus'
export type Screen = 'inicio' | 'agenda' | 'ordenes' | 'clientes' | 'informes' | 'configuracion' | 'mitaller'
export type ShellCopy = {
  workshopTitle: string
  workshopSubtitle: string
  workshopStatus: string
  version: string
  accountTitle: string
  accountSubtitle: string
  accountPlan?: PlanStatus | null
  personalPlan?: PlanStatus | null
  notifications: string
  avatarText?: string
  notificationDot?: boolean
}
export type ShellItem={id:Screen;label:string;compact:string;icon:LucideIcon}
export type ShellSearch={value:string;onChange:(value:string)=>void;label:string}
export type AppShellProps={screen:Screen;onNavigate:(screen:Screen)=>void;search?:ShellSearch;copy?:ShellCopy;accountControls?:ReactNode;preserveNavigationPosition?:boolean;children:ReactNode}
export type ShellViewProps={screen:Screen;items:readonly ShellItem[];search?:ShellSearch;copy:ShellCopy;accountControls?:ReactNode;preserveNavigationPosition:boolean;agendaEnabled:boolean;children:ReactNode;searchRef:RefObject<HTMLInputElement|null>;mobileMenuOpen:boolean;showAccount:boolean;showNotifications:boolean;navigate:(screen:Screen)=>void;onMenuChange:(open:boolean)=>void;onAccountChange:(open:boolean)=>void;onNotificationsChange:(open:boolean)=>void}
