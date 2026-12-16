import { useMemo } from 'react'
import { ClipboardList, ChefHat, LayoutDashboard, ShoppingBag, Table2, UserRound } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { PortalFrame } from '../components/layout/PortalFrame'
import { usePortalSession } from '../context/PortalSessionContext'

const roleRoutes: Record<string, string[]> = {
  Manager: ['/staff/dashboard', '/staff/orders', '/staff/pos', '/staff/kitchen', '/staff/tables', '/staff/profile'],
  Cashier: ['/staff/dashboard', '/staff/orders', '/staff/pos', '/staff/profile'],
  Waiter: ['/staff/dashboard', '/staff/orders', '/staff/tables', '/staff/profile'],
  'Kitchen Staff': ['/staff/dashboard', '/staff/orders', '/staff/kitchen', '/staff/profile'],
}
const routeDetails = [
  { label: 'Dashboard', to: '/staff/dashboard', icon: LayoutDashboard },
  { label: 'Orders', to: '/staff/orders', icon: ClipboardList },
  { label: 'Point of sale', to: '/staff/pos', icon: ShoppingBag },
  { label: 'Kitchen', to: '/staff/kitchen', icon: ChefHat },
  { label: 'Tables', to: '/staff/tables', icon: Table2 },
  { label: 'My profile', to: '/staff/profile', icon: UserRound },
]

export function StaffLayout() {
  const { session } = usePortalSession()
  const { pathname } = useLocation()
  const allowed = roleRoutes[session?.role ?? 'Manager']
  const navigation = useMemo(() => routeDetails.filter((item) => allowed.includes(item.to)), [allowed])
  if (!allowed.includes(pathname)) return <Navigate to={allowed[0]} replace />
  return <PortalFrame portalLabel={`STAFF · ${session?.role?.toUpperCase() ?? 'MANAGER'}`} navigation={navigation} activeBase="/staff/dashboard" />
}
