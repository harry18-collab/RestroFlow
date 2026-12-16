import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BarChart3, BookOpen, ChefHat, ClipboardList, LayoutDashboard, Menu, RotateCcw, Settings2, ShoppingBag, Table2, UsersRound, UtensilsCrossed, X } from 'lucide-react'
import { activeRestaurant } from '../../data/mockData'
import { useOrderStore } from '../../context/OrderStoreContext'
import { formatToday } from '../../utils/format'
import './app-layout.css'

const navigation = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard },
  { label: 'Orders', icon: ClipboardList },
  { label: 'Menu Management', icon: BookOpen },
  { label: 'Tables', icon: Table2 },
  { label: 'Kitchen', to: '/kitchen', icon: ChefHat },
  { label: 'Point of Sale', to: '/pos', icon: ShoppingBag },
  { label: 'Sales & Analytics', to: '/admin#analytics-title', icon: BarChart3 },
  { label: 'Staff Management', icon: UsersRound },
]

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { resetDemoData } = useOrderStore()
  const location = useLocation()

  useEffect(() => {
    if (location.hash !== '#analytics-title') return
    let attempts = 0
    const timer = window.setInterval(() => {
      const section = document.getElementById('analytics-title')
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' })
        window.clearInterval(timer)
      } else if (++attempts >= 20) window.clearInterval(timer)
    }, 50)
    return () => window.clearInterval(timer)
  }, [location.hash])

  function handleReset() {
    if (!window.confirm('Reset all demo order changes and restore the original sample orders?')) return
    resetDemoData()
  }

  return <div className="app-frame">
    {mobileOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-row"><div className="brand-mark"><UtensilsCrossed size={19} strokeWidth={2.2} /></div><span className="brand-name">restro<span>flow</span></span><button className="icon-button sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
      <div className="restaurant-switcher"><span className="restaurant-avatar">GF</span><span className="restaurant-copy"><strong>{activeRestaurant.name}</strong><small>{activeRestaurant.location}</small></span></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav className="primary-nav" aria-label="Main navigation">
        {navigation.map(({ label, to, icon: Icon }) => to ? <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => {
          const selected = label === 'Overview' ? isActive && location.hash !== '#analytics-title' : label === 'Sales & Analytics' ? isActive && location.hash === '#analytics-title' : isActive
          return `nav-link ${selected ? 'nav-link-active' : ''}`
        }}><Icon size={18} strokeWidth={1.8} /><span>{label}</span></NavLink> : <div key={label} className="nav-link nav-link-disabled" aria-disabled="true" title={`${label} is not available in this demo`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span><span className="nav-coming-soon">SOON</span></div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="online-card"><span className="online-dot" /><span><strong>DEMO ENVIRONMENT</strong><small>Sample restaurant data · local only</small></span></div>
        <button className="demo-reset-button" type="button" onClick={handleReset}><RotateCcw size={14} /> Reset demo data</button>
        <div className="nav-link nav-link-disabled" aria-disabled="true" title="Settings is not available in this demo"><Settings2 size={18} /><span>Settings</span><span className="nav-coming-soon">SOON</span></div>
        <div className="profile-row"><div className="profile-avatar">JM</div><span className="profile-copy"><strong>Jamie Morgan</strong><small>Restaurant owner · demo profile</small></span></div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button><span className="topbar-restaurant"><span className="topbar-restaurant-mark">GF</span><span><strong>{activeRestaurant.name}</strong><small>{activeRestaurant.location}</small></span></span></div><div className="topbar-right"><span className="demo-topbar-label">DEMO</span><span className="date-label">{formatToday()}</span><div className="topbar-profile"><div className="topbar-avatar">JM</div><span><strong>Jamie Morgan</strong><small>Demo owner</small></span></div></div></header>
      <div className="page-content"><Outlet /></div>
    </main>
  </div>
}
