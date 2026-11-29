import {CalendarDays,Store,CarFront,FileText,House,Settings2,Wrench} from 'lucide-react'
import type {AppShellProps,ShellCopy} from './shell/contracts'
export type {Screen} from './shell/contracts'
import type {Screen} from './shell/contracts'
import {AppShellView} from './shell/AppShellView'
import {useShellState} from './shell/useShellState'
import type {LucideIcon} from 'lucide-react'
export const navItems: { id: Screen; label: string; compact: string; icon: LucideIcon }[] = [
  { id: 'inicio', label: 'Inicio', compact: 'Inicio', icon: House },
  ...(import.meta.env.VITE_BT_AGENDA_ENABLED==='true' ? [{id:'agenda' as const,label:'Agenda',compact:'Agenda',icon:CalendarDays}] : []),
  { id: 'ordenes', label: 'Órdenes de trabajo', compact: 'Órdenes', icon: Wrench },
  { id: 'clientes', label: 'Clientes y vehículos', compact: 'Clientes', icon: CarFront },
  { id: 'informes', label: 'Informes y cotizaciones', compact: 'Informes', icon: FileText },
  { id: 'configuracion', label: 'Configuración', compact: 'Config.', icon: Settings2 }
]
const officialCopy: ShellCopy = {
  workshopTitle: 'Tu taller aún no está configurado',
  workshopSubtitle: 'Acceso seguro en preparación',
  workshopStatus: 'Configuración pendiente',
  version: 'ByteTorque · Gestión de talleres',
  accountTitle: 'Acceso en preparación',
  accountSubtitle: 'Sin sesión iniciada',
  notifications: 'No hay notificaciones disponibles. El acceso seguro aún está en preparación.'
}
export function AppShell({screen,onNavigate,search,copy=officialCopy,children,accountControls,preserveNavigationPosition=false}:AppShellProps){
  const items=preserveNavigationPosition&&import.meta.env.VITE_BT_PLAN04_WORKSHOPS_ENABLED==='true'?[...navItems.slice(0,-1),{id:'mitaller' as const,label:'Mi taller',compact:'Mi taller',icon:Store},navItems.at(-1)!]:navItems
 const {mobileMenuOpen,setMobileMenuOpen,showAccount,setShowAccount,showNotifications,setShowNotifications,searchRef}=useShellState(search)
  function navigate(next: Screen) {
    onNavigate(next)
    setMobileMenuOpen(false)
    setShowAccount(false)
    setShowNotifications(false)
    if (!preserveNavigationPosition) window.scrollTo({ top: 0, behavior: 'smooth' })
  }
 return <AppShellView screen={screen} items={items} search={search} copy={copy} accountControls={accountControls} preserveNavigationPosition={preserveNavigationPosition} agendaEnabled={import.meta.env.VITE_BT_AGENDA_ENABLED==='true'} searchRef={searchRef} mobileMenuOpen={mobileMenuOpen} showAccount={showAccount} showNotifications={showNotifications} navigate={navigate} onMenuChange={setMobileMenuOpen} onAccountChange={setShowAccount} onNotificationsChange={setShowNotifications}>{children}</AppShellView>
}
