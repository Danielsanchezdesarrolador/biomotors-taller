/**
 * CP04 authenticated private panel. The only identity source is the existing
 * verified R1 controller; the repository uses the same publishable SDK and
 * is disposed as soon as this session-bound component unmounts.
 */
import { useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { AuthController, Context } from '../auth/controller'
import { cp04PcRepository } from './cp04PcRepository'
import { Cp04OrdersView } from './Cp04OrdersView'

function VerifiedOrderScreen({
  client,
  context,
  controller,
  onQuote, onGuided
}: {
  client: SupabaseClient
  context: Context
  controller: AuthController
  onGuided?: (id: string) => void
  onQuote?: (id: string) => void
}) {
  const [repository, setRepository] = useState<ReturnType<typeof cp04PcRepository> | null>(null)
  // Each effect lifetime owns a fresh binding. StrictMode cleanup invalidates
  // its predecessor; the next mount must never reuse that disposed repository.
  useEffect(() => {
    const binding = cp04PcRepository(client,context,controller)
    setRepository(binding)
    return () => binding.dispose()
  }, [client,context,controller])
  if (!repository) return <p role="status">Preparando órdenes autorizadas…</p>
  return <Cp04OrdersView repository={repository} context={context} onGuided={onGuided} onQuote={onQuote} />
}
export function Cp04PrivatePanel({
  controller,
  onQuote, onGuided
}: {
  controller: AuthController
  onGuided?: (id: string) => void
  onQuote?: (id: string) => void
}) {
  const [ready, setReady] = useState<{ client: SupabaseClient; context: Context } | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    let active = true
    const initial=controller.getSnapshot()
    const stop=controller.subscribe(()=>{
      const now=controller.getSnapshot()
      if(now.authorityVersion!==initial.authorityVersion || now.context?.userId!==initial.context?.userId ||
         now.context?.workshop.id!==initial.context?.workshop.id || now.context?.role!==initial.context?.role ||
         (now.phase!=='authorized'&&now.phase!=='restricted')){
        active=false
        setReady(null);setError(true)
      }
    })
    void controller
      .directoryClient()
      .then((client) => {
        if (!active) return
        const state = controller.getSnapshot()
        if (
          !client ||
          !state.context ||
          (state.phase !== 'authorized' && state.phase !== 'restricted')
        ) {
          setError(true)
          return
        }
        setReady({ client, context: state.context })
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
      stop()
    }
  }, [controller])
  if (error)
    return (
      <p role="alert">
        No se pudo verificar la sesión para las órdenes. Cierra sesión e inténtalo de nuevo.
      </p>
    )
  if (!ready) return <p role="status">Preparando órdenes del taller autorizado…</p>
  return (
    <VerifiedOrderScreen
      key={ready.context.userId + '-' + ready.context.workshop.id}
      onGuided={onGuided} onQuote={onQuote}
      controller={controller}
      client={ready.client}
      context={ready.context}
    />
  )
}
