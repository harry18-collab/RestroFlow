import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { PortalName } from '../../context/PortalSessionContext'
import { usePortalSession } from '../../context/PortalSessionContext'

export function PortalGate({ portal, children }: { portal: PortalName; children: ReactNode }) {
  const { session } = usePortalSession()
  const location = useLocation()
  if (!session || session.portal !== portal) return <Navigate to={`/${portal}/login`} replace state={{ from: location.pathname }} />
  return children
}
