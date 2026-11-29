import {useEffect,useRef,useState} from 'react'
import type {ShellSearch} from './contracts'
export function useShellState(search?:ShellSearch){
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false),
    [showAccount, setShowAccount] = useState(false),
    [showNotifications, setShowNotifications] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if (search && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', focus)
    return () => window.removeEventListener('keydown', focus)
  }, [search])
 return {mobileMenuOpen,setMobileMenuOpen,showAccount,setShowAccount,showNotifications,setShowNotifications,searchRef}
}
