import { Activity, ClipboardList, LayoutDashboard, MenuSquare, Settings2, Table2, Users, PlugZap, CreditCard } from 'lucide-react'
import { PortalFrame } from '../components/layout/PortalFrame'

const navigation = [
  { label: 'Overview', to: '/admin/overview', icon: LayoutDashboard },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
  { label: 'Menu management', to: '/admin/menu', icon: MenuSquare },
  { label: 'Sales & analytics', to: '/admin/sales', icon: Activity },
  { label: 'Tables & QR', to: '/admin/tables', icon: Table2 },
  { label: 'Staff & permissions', to: '/admin/staff', icon: Users },
  { label: 'Integrations', to: '/admin/integrations', icon: PlugZap },
  { label: 'Payments & billing', to: '/admin/payments', icon: CreditCard },
  { label: 'Restaurant settings', to: '/admin/settings', icon: Settings2 },
]

export function AdminLayout() {
  return <PortalFrame portalLabel="ADMIN PORTAL" navigation={navigation} activeBase="/admin/overview" />
}
