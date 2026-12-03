import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import type { AuthController } from '../../src/auth/controller'
import WorkshopPrivacy from '../../src/workshops/privacy/WorkshopPrivacy'
import WorkshopTerms from '../../src/pilotTerms/WorkshopTerms'
import '../../src/design-system/tokens.css'
import '../../src/styles.css'
import '../../src/premium.css'

const workshop = '00000000-0000-4000-8000-000000000001'
const user = '00000000-0000-4000-8000-000000000011'
const port = new URLSearchParams(location.search).get('pg')
if (!port || !/^\d{4,5}$/.test(port) || location.hostname !== '127.0.0.1') throw Error('FIXTURE_LOOPBACK')
const snapshot = { phase: 'authorized', authorityVersion: 1, context: {
  userId: user, workshop: { id: workshop, name: 'Taller sintético' }, role: 'owner',
} }
const controller = {
  getSnapshot: () => snapshot,
  personalPlanClient: async () => ({
    rpc: async (name: string, args: Record<string, unknown>) => {
      const res = await fetch('http://127.0.0.1:' + port + '/rpc', { method:'POST', body:JSON.stringify({ name, args }) })
      return res.json()
    },
  }),
} as unknown as AuthController

function PilotTermsFixture() {
  const [revision, setRevision] = useState(0)
  return <main className="dashboard-main">
    <WorkshopTerms controller={controller} workshop={workshop} owner onAccepted={()=>setRevision(v=>v+1)}>
      <WorkshopPrivacy key={revision} controller={controller} workshopId={workshop} />
    </WorkshopTerms>
  </main>
}
createRoot(document.getElementById('root')!).render(<PilotTermsFixture />)
