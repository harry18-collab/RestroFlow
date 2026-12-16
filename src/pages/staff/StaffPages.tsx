import { useMemo } from 'react'
import { ArrowRight, Clock3, ClipboardList, ChefHat, ShoppingBag, Table2, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useOrderStore } from '../../context/OrderStoreContext'
import { usePortalData } from '../../context/PortalDataContext'
import { usePortalSession } from '../../context/PortalSessionContext'
import type { KitchenOrder } from '../../types'
import { formatCurrency } from '../../utils/format'

function StaffHeading({ kicker = 'STAFF WORKSPACE', title, detail }: { kicker?: string; title: string; detail: string }) { return <header className="portal-page-heading"><div><span className="portal-page-eyebrow">{kicker}</span><h1>{title}</h1><p>{detail}</p></div></header> }
function StaffOrderRows({ orders }: { orders: KitchenOrder[] }) { return <div className="portal-table-scroll"><table className="portal-data-table"><thead><tr><th>ORDER</th><th>SOURCE</th><th>TABLE</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>{order.id}</strong><small>{order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</small></td><td>{order.source === 'qr' ? 'QR / Dine-in' : order.source === 'walk-in' ? 'Walk-in' : `Manual ${order.source} demo`}</td><td>{order.tableNumber ?? 'Takeaway'}</td><td>{formatCurrency(order.total ?? 0)}</td><td>{order.paymentStatus === 'Paid' ? 'Paid (demo)' : order.paymentStatus}</td><td><span className={`portal-status-pill portal-status-${order.status.toLowerCase()}`}>{order.status}</span></td></tr>)}</tbody></table></div> }

export function StaffDashboardPage() {
  const { orders } = useOrderStore()
  const { tables } = usePortalData()
  const { session } = usePortalSession()
  const operational = useMemo(() => orders.filter((order) => !order.demoHistory), [orders])
  const open = operational.filter((order) => ['New', 'Accepted', 'Preparing', 'Ready'].includes(order.status))
  return <><StaffHeading title={`Good shift, ${session?.name.split(' ')[0] ?? 'team'}.`} detail="Your role-based workspace is ready. Changes are shared across demo portals in this session."/><div className="staff-kpi-grid"><article className="portal-panel"><span className="portal-feature-icon"><ClipboardList/></span><strong>{open.length}</strong><small>Open kitchen orders</small></article><article className="portal-panel"><span className="portal-feature-icon"><Table2/></span><strong>{tables.filter((table) => table.occupied).length}/{tables.length}</strong><small>Demo occupied tables</small></article><article className="portal-panel"><span className="portal-feature-icon"><Clock3/></span><strong>{operational.filter((order) => order.status === 'Ready').length}</strong><small>Orders ready to serve</small></article></div><section className="portal-panel"><div className="portal-panel-toolbar"><div><strong>Recent orders</strong><small>Shared order stream</small></div><Link className="portal-text-link" to="/staff/orders">View all <ArrowRight size={14}/></Link></div><StaffOrderRows orders={operational.slice().sort((a,b) => Date.parse(b.receivedAt)-Date.parse(a.receivedAt)).slice(0,5)}/></section><div className="staff-quick-actions"><Link to="/staff/pos"><ShoppingBag size={17}/><span><strong>Open POS</strong><small>Create a walk-in or manual demo order</small></span><ArrowRight size={15}/></Link><Link to="/staff/kitchen"><ChefHat size={17}/><span><strong>Kitchen board</strong><small>Move orders through preparation</small></span><ArrowRight size={15}/></Link></div></>
}

export function StaffOrdersPage() {
  const { orders } = useOrderStore()
  const operational = useMemo(() => orders.filter((order) => !order.demoHistory).sort((a,b) => Date.parse(b.receivedAt)-Date.parse(a.receivedAt)), [orders])
  return <><StaffHeading title="Service orders" detail="Order state is shared with the Kitchen, POS and customer tracking demo."/><div className="portal-callout"><span className="portal-callout-dot"/>Use Kitchen to update preparation status. Payment states are demo records.</div><section className="portal-panel"><div className="portal-panel-toolbar"><div><strong>All current orders</strong><small>{operational.length} sample orders</small></div></div><StaffOrderRows orders={operational}/></section></>
}

export function StaffTablesPage() {
  const { tables, setTables } = usePortalData()
  return <><StaffHeading title="Floor & tables" detail="Review the sample floor plan and keep table occupancy up to date."/><div className="portal-table-grid">{tables.filter((table) => table.enabled).map((table) => <article className={`portal-table-card ${table.occupied ? 'portal-table-occupied' : ''}`} key={table.id}><span className="portal-table-number">{table.id}</span><strong>{table.label}</strong><small>{table.occupied ? 'In service' : 'Available'}</small><button className="portal-secondary-button" onClick={() => setTables((current) => current.map((entry) => entry.id === table.id ? { ...entry, occupied: !entry.occupied } : entry))}>{table.occupied ? 'Mark available' : 'Seat guests'}</button></article>)}</div></>
}

export function StaffProfilePage() {
  const { session } = usePortalSession()
  return <><StaffHeading title="My profile" detail="This sample identity is only a browser session label."/><section className="portal-panel portal-profile-card"><span className="portal-profile-mark"><UserRound size={24}/></span><span className="portal-page-eyebrow">DEMO STAFF PROFILE</span><h2>{session?.name}</h2><span className="portal-status-pill">{session?.role}</span><p>Role-specific access is presented for interface demonstration only. A production app must authenticate users and enforce permissions on the server.</p></section></>
}
