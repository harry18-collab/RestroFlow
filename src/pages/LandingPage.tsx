import { ArrowRight, BarChart3, ChefHat, UtensilsCrossed, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'

const portals = [
  { name: 'ADMIN PORTAL', title: 'Business management', copy: 'Sales, restaurant setup and business control.', href: '/admin/login', icon: BarChart3, tone: 'admin' },
  { name: 'STAFF PORTAL', title: 'Daily operations', copy: 'Kitchen, POS, tables and shared order management.', href: '/staff/login', icon: ChefHat, tone: 'staff' },
  { name: 'CUSTOMER PORTAL', title: 'A seat at the table', copy: 'Browse the menu, place an order and follow its progress.', href: '/customer/login', icon: UserRound, tone: 'customer' },
]

export function LandingPage() {
  return <main className="landing-page"><header className="landing-topbar"><Link to="/" className="landing-brand"><span><UtensilsCrossed size={18}/></span><strong>RestroFlow</strong></Link><span className="landing-demo-chip">LOCAL DEMO · NO ACCOUNT REQUIRED</span></header>
    <section className="landing-hero"><div className="landing-kicker"><i/> RESTAURANT OPERATIONS, IN RHYTHM</div><h1>Welcome to <em>RestroFlow.</em></h1><p>One considered workspace for the people who run the restaurant and the guests who make it matter.</p><div className="landing-portal-grid">{portals.map(({ name, title, copy, href, icon: Icon, tone }) => <Link className={`landing-portal-card landing-${tone}`} to={href} key={name}><span className="landing-card-icon"><Icon size={20}/></span><span className="landing-card-eyebrow">{name}</span><strong>{title}</strong><p>{copy}</p><span className="landing-card-enter">Enter portal <ArrowRight size={15}/></span></Link>)}</div><div className="landing-public-qr"><span className="landing-qr-icon">⌗</span><span><strong>Dining at the restaurant?</strong><small>Scan your table QR or open the public menu directly.</small></span><Link to="/menu/the-golden-fig/01">Open sample table menu <ArrowRight size={14}/></Link></div></section>
    <footer className="landing-footer"><span>RESTROFLOW · CLIENT PREVIEW</span><span>All restaurant, order and payment data is illustrative.</span></footer>
  </main>
}
