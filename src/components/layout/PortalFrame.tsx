import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { UtensilsCrossed, X, Menu, RotateCcw, LogOut, ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useOrderStore } from '../../context/OrderStoreContext'
import { usePortalData } from '../../context/PortalDataContext'
import { usePortalSession } from '../../context/PortalSessionContext'

export interface PortalNavItem { label: string; to: string; icon: LucideIcon }

export function PortalFrame({ portalLabel, navigation, activeBase, customer = false }: { portalLabel: string; navigation: PortalNavItem[]; activeBase: string; customer?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { resetDemoData } = useOrderStore()
  const { resetPortalData, restaurant } = usePortalData()
  const { session, signOut } = usePortalSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  function handleReset() {
    if (!window.confirm('Restore all RestroFlow demo data to its original sample state?')) return
    resetDemoData(); resetPortalData()
  }
  function handleSignOut() { signOut(); navigate(`/${session?.portal ?? activeBase.split('/')[1]}/login`, { replace: true }) }

  return <div className={`portal-frame ${customer ? 'portal-frame-customer' : ''}`}>
    {mobileOpen && <button className="portal-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`portal-sidebar ${mobileOpen ? 'portal-sidebar-open' : ''}`}>
      <div className="portal-brand"><span><UtensilsCrossed size={17} /></span><strong>RestroFlow</strong><small>DEMO</small><button type="button" className="portal-mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={17} /></button></div>
      {!customer && <div className="portal-restaurant"><span className="portal-restaurant-mark">GF</span><span><strong>{restaurant.name}</strong><small>{restaurant.location}</small></span><i /> </div>}
      <div className="portal-nav-kicker">{portalLabel}</div>
      <nav aria-label={`${portalLabel} navigation`} className="portal-nav">{navigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === activeBase} onClick={() => setMobileOpen(false)} className={({ isActive }) => `portal-nav-link ${isActive ? 'portal-nav-link-active' : ''}`}><Icon size={17} /><span>{label}</span>{to === activeBase && <ChevronRight size={14} className="portal-nav-current" />}</NavLink>)}</nav>
      <div className="portal-sidebar-bottom">
        <div className="portal-demo-note"><i /><span><strong>Demo environment</strong><small>Local sample data only</small></span></div>
        {!customer && <button type="button" className="portal-reset" onClick={handleReset}><RotateCcw size={14} /> Reset demo data</button>}
        <button type="button" className="portal-signout" onClick={handleSignOut}><LogOut size={15} /> Sign out of demo</button>
        <div className="portal-identity"><span>{(session?.name ?? 'Demo').split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><div><strong>{session?.name ?? 'Demo user'}</strong><small>{session?.role ?? portalLabel}</small></div></div>
      </div>
    </aside>
    <main className="portal-main">
      <header className="portal-topbar"><button type="button" className="portal-menu-toggle" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><div className="portal-breadcrumb"><span>{portalLabel}</span><i>/</i><strong>{navigation.find((item) => pathname === item.to)?.label ?? 'Workspace'}</strong></div><div className="portal-topbar-actions"><span className="portal-topbar-demo">DEMO MODE</span><span className="portal-topbar-date">{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date())}</span></div></header>
      <div className="portal-content"><Outlet /></div>
    </main>
  </div>
}
