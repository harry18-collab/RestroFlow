import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type PortalName = 'admin' | 'staff' | 'customer'
export type StaffRole = 'Manager' | 'Cashier' | 'Waiter' | 'Kitchen Staff'
export interface PortalSession { portal: PortalName; name: string; role?: StaffRole }

interface PortalSessionValue {
  session: PortalSession | null
  signIn: (portal: PortalName, role?: StaffRole, name?: string) => void
  signOut: () => void
}

const PortalSessionContext = createContext<PortalSessionValue | null>(null)
const storageKey = 'restroflow-demo-session'

function loadSession(): PortalSession | null {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (!raw) return null
    const session = JSON.parse(raw) as PortalSession
    return ['admin', 'staff', 'customer'].includes(session.portal) ? session : null
  } catch { return null }
}

export function PortalSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<PortalSession | null>(loadSession)
  function signIn(portal: PortalName, role?: StaffRole, name?: string) {
    const next: PortalSession = { portal, name: name?.trim() || (portal === 'customer' ? 'Demo Guest' : 'Jamie Morgan'), ...(portal === 'staff' ? { role: role ?? 'Manager' } : {}) }
    sessionStorage.setItem(storageKey, JSON.stringify(next))
    setSession(next)
  }
  function signOut() { sessionStorage.removeItem(storageKey); setSession(null) }
  const value = useMemo(() => ({ session, signIn, signOut }), [session])
  return <PortalSessionContext.Provider value={value}>{children}</PortalSessionContext.Provider>
}

export function usePortalSession() {
  const value = useContext(PortalSessionContext)
  if (!value) throw new Error('usePortalSession must be used inside PortalSessionProvider')
  return value
}
