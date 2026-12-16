import { useState } from 'react'
import { ArrowRight, Award, BookOpen, ForkKnife, MapPin, PackageCheck, UtensilsCrossed, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { activeRestaurant } from '../../data/mockData'
import { useOrderStore } from '../../context/OrderStoreContext'
import { usePortalData } from '../../context/PortalDataContext'
import { usePortalSession } from '../../context/PortalSessionContext'
import type { CustomerDemoOrder } from '../../types'
import { formatCurrency } from '../../utils/format'

function CustomerHeading({ title, copy }: { title: string; copy: string }) { return <header className="portal-page-heading"><div><span className="portal-page-eyebrow">GUEST EXPERIENCE · DEMO</span><h1>{title}</h1><p>{copy}</p></div></header> }
function OrderState({ order }: { order: CustomerDemoOrder }) { return <span className={`portal-status-pill portal-status-${order.status.toLowerCase()}`}>{order.status}</span> }

export function CustomerDashboardPage() {
  const { session } = usePortalSession()
  const { restaurant } = usePortalData()
  const { orders } = useOrderStore()
  const customerOrders = orders.filter((order): order is CustomerDemoOrder => Boolean(order.sharedWithKitchenDemo))
  return <><CustomerHeading title={`Good to see you, ${session?.name.split(' ')[0] ?? 'there'}.`} copy={`${restaurant.name} welcomes you. Explore the menu or check the orders you placed in this demo session.`}/><section className="customer-portal-hero"><div><span className="portal-page-eyebrow">YOUR TABLE IS WAITING</span><h2>Made fresh, shared gladly.</h2><p>Browse today's Indian kitchen favourites, customise a dish and follow its demo order status.</p><Link className="portal-primary-button" to="/customer/menu"><BookOpen size={15}/> Browse the menu <ArrowRight size={14}/></Link></div><span className="customer-hero-emblem"><UtensilsCrossed size={32}/></span></section><div className="staff-kpi-grid"><article className="portal-panel"><span className="portal-feature-icon"><PackageCheck/></span><strong>{customerOrders.length}</strong><small>Orders in this session</small></article><article className="portal-panel"><span className="portal-feature-icon"><Award/></span><strong>Coming soon</strong><small>Loyalty rewards</small></article></div>{customerOrders.length > 0 && <section className="portal-panel"><div className="portal-panel-toolbar"><div><strong>Your recent orders</strong><small>Tracked in this browser session</small></div><Link to="/customer/orders" className="portal-text-link">View history <ArrowRight size={14}/></Link></div><CustomerOrderCards orders={customerOrders.slice().sort((a,b)=>Date.parse(b.receivedAt)-Date.parse(a.receivedAt)).slice(0,3)}/></section>}</>
}

export function CustomerMenuPortalPage() {
  const { restaurant, tables } = usePortalData()
  const enabledTables = tables.filter((table) => table.enabled)
  return <><CustomerHeading title="Choose your table" copy="The public QR menu does not require a login. Select a demo table to start browsing."/><section className="portal-panel"><div className="portal-panel-toolbar"><div><strong>{restaurant.name}</strong><small><MapPin size={13}/> {restaurant.location}</small></div><span className="portal-status-pill">PUBLIC QR MENU</span></div><div className="portal-table-grid">{enabledTables.map((table) => <article className="portal-table-card" key={table.id}><span className="portal-table-number">{table.id}</span><strong>{table.label}</strong><small>{table.occupied ? 'Currently occupied · demo' : 'Available · demo'}</small><Link className="portal-secondary-button" to={`/menu/${activeRestaurant.slug}/${table.id}`}><UtensilsCrossed size={14}/> View menu</Link></article>)}</div></section></>
}

function CustomerOrderCards({ orders }: { orders: CustomerDemoOrder[] }) {
  if (!orders.length) return <div className="portal-empty"><PackageCheck/><strong>No demo orders yet</strong><span>Your placed orders will appear in this list.</span><Link className="portal-secondary-button" to="/customer/menu">Browse menu</Link></div>
  return <div className="customer-order-list">{orders.map((order) => <article className="customer-order-row" key={order.id}><span className="portal-order-mark"><ForkKnife size={17}/></span><div><strong>{order.id}</strong><small>Table {order.tableNumber} · {order.items.length} dishes · {new Intl.DateTimeFormat('en-IN', { day:'2-digit', month:'short', hour:'numeric', minute:'2-digit' }).format(new Date(order.receivedAt))}</small></div><strong>{formatCurrency(order.total ?? 0)}</strong><OrderState order={order}/><Link className="portal-icon-action" to={`/menu/${order.restaurantSlug ?? activeRestaurant.slug}/${order.tableNumber ?? '01'}?order=${order.id}`} aria-label={`Track ${order.id}`}><ArrowRight size={15}/></Link></article>)}</div>
}

export function CustomerOrdersPage() {
  const { orders } = useOrderStore()
  const customerOrders = orders.filter((order): order is CustomerDemoOrder => Boolean(order.sharedWithKitchenDemo)).sort((a,b)=>Date.parse(b.receivedAt)-Date.parse(a.receivedAt))
  return <><CustomerHeading title="Your orders" copy="Order history for this demo session, including the latest shared kitchen status."/><section className="portal-panel"><div className="portal-panel-toolbar"><div><strong>Order history</strong><small>{customerOrders.length} demo orders</small></div><Link to="/customer/menu" className="portal-secondary-button">Order something <ArrowRight size={14}/></Link></div><CustomerOrderCards orders={customerOrders}/></section></>
}

export function CustomerProfilePage() {
  const { session, signIn } = usePortalSession()
  const [name, setName] = useState(session?.name ?? '')
  const { restaurant } = usePortalData()
  return <><CustomerHeading title="Your profile" copy="A lightweight guest profile for the RestroFlow customer demo."/><section className="portal-panel portal-profile-card"><span className="portal-profile-mark"><UserRound size={23}/></span><span className="portal-page-eyebrow">GUEST PROFILE · LOCAL DEMO</span><label className="portal-field">Name<input value={name} maxLength={40} onChange={(event) => setName(event.target.value)}/></label><label className="portal-field">Favourite restaurant<input value={restaurant.name} readOnly/></label><button className="portal-primary-button" onClick={() => signIn('customer', undefined, name)}>Save demo profile</button><div className="loyalty-placeholder"><Award size={18}/><span><strong>Loyalty is on the menu</strong><small>Points and rewards will be available in a future release.</small></span></div></section></>
}
