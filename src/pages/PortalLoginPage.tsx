import { useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, ChefHat, CircleUserRound, ShieldCheck, UtensilsCrossed } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { usePortalSession } from '../context/PortalSessionContext'
import type { PortalName, StaffRole } from '../context/PortalSessionContext'

const loginDetails: Record<PortalName, { label: string; title: string; copy: string; icon: typeof ShieldCheck; target: string }> = {
  admin: { label: 'ADMIN PORTAL', title: 'Welcome back, Jamie.', copy: 'Step into your restaurant workspace.', icon: ShieldCheck, target: '/admin/overview' },
  staff: { label: 'STAFF PORTAL', title: 'Ready for service?', copy: 'Choose a demo role to see its working tools.', icon: ChefHat, target: '/staff/dashboard' },
  customer: { label: 'CUSTOMER PORTAL', title: 'Make yourself at home.', copy: 'Continue to the sample guest experience.', icon: CircleUserRound, target: '/customer/dashboard' },
}
const roles: StaffRole[] = ['Manager', 'Cashier', 'Waiter', 'Kitchen Staff']

export function PortalLoginPage({ portal }: { portal: PortalName }) {
  const { session, signIn } = usePortalSession()
  const [role, setRole] = useState<StaffRole>('Manager')
  const [name, setName] = useState('')
  const navigate = useNavigate()
  const details = loginDetails[portal]
  const Icon = details.icon
  if (session?.portal === portal) return <Navigate to={details.target} replace />
  function enterDemo() { signIn(portal, role, portal === 'customer' ? name : undefined); navigate(details.target, { replace: true }) }

  return <main className={`portal-auth portal-auth-${portal}`}><header className="auth-topbar"><Link to="/" className="auth-brand"><span><UtensilsCrossed size={18}/></span><strong>RestroFlow</strong></Link><span className="landing-demo-chip">DEMO ENVIRONMENT</span></header><section className="auth-card"><Link to="/" className="auth-back"><ArrowLeft size={14}/> All portals</Link><div className="auth-emblem"><Icon size={22}/></div><span className="auth-eyebrow">{details.label} · SAMPLE ACCESS</span><h1>{details.title}</h1><p className="auth-copy">{details.copy}</p>{portal === 'staff' && <label className="auth-field"><span>Demo role</span><select value={role} onChange={(event) => setRole(event.target.value as StaffRole)}>{roles.map((staffRole) => <option key={staffRole}>{staffRole}</option>)}</select><small>Navigation reflects the selected role. This is a local prototype.</small></label>}{portal === 'customer' && <label className="auth-field"><span>Your name <i>OPTIONAL</i></span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="For example, Aisha" maxLength={40}/></label>}<button type="button" className="auth-enter-button" onClick={enterDemo}>Enter demo portal <ArrowRight size={16}/></button><div className="auth-security-note"><BadgeCheck size={15}/><span><strong>No password required for this demo.</strong><small>This browser-only session is not secure authentication and does not protect real restaurant data.</small></span></div><div className="auth-customer-note"><span>PUBLIC QR MENU</span><Link to="/menu/the-golden-fig/01">Continue without login <ArrowRight size={13}/></Link></div></section><footer className="auth-footer">No credentials are collected or stored. Demo session ends when this browser tab closes.</footer></main>
}
