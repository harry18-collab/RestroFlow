import { BookOpen, ClipboardList, Home, UserRound } from 'lucide-react'
import { PortalFrame } from '../components/layout/PortalFrame'

const navigation = [
  { label: 'Home', to: '/customer/dashboard', icon: Home },
  { label: 'Browse menu', to: '/customer/menu', icon: BookOpen },
  { label: 'My orders', to: '/customer/orders', icon: ClipboardList },
  { label: 'My profile', to: '/customer/profile', icon: UserRound },
]

export function CustomerPortalLayout() {
  return <PortalFrame portalLabel="CUSTOMER PORTAL" navigation={navigation} activeBase="/customer/dashboard" customer />
}
