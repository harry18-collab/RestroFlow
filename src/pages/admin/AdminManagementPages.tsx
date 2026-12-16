import { useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ArrowDownToLine, ArrowRight, Bike, Check, ChefHat, ClipboardList, CreditCard, Plus, QrCode, Save, Search, ShoppingBag, Store, Trash2, Utensils, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AnalyticsReports } from '../../components/admin/AnalyticsReports'
import { SalesChannels } from '../../components/admin/SalesChannels'
import './admin-dashboard.css'
import { activeRestaurant, customerMenu } from '../../data/mockData'
import { useOrderStore } from '../../context/OrderStoreContext'
import { usePortalData } from '../../context/PortalDataContext'
import type { CustomerMenuItem, KitchenOrder, KitchenOrderSource, KitchenOrderStatus } from '../../types'
import type { StaffRole } from '../../context/PortalSessionContext'
import { formatCurrency } from '../../utils/format'

function PortalPageHeader({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy: string; action?: ReactNode }) {
  return <header className="portal-page-heading"><div><span className="portal-page-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{copy}</p></div>{action}</header>
}

function DemoCallout({ children }: { children: ReactNode }) { return <div className="portal-callout"><span className="portal-callout-dot"/>{children}</div> }

const sources: Record<KitchenOrderSource, string> = { qr: 'QR / Dine-in', 'walk-in': 'Walk-in / POS', zomato: 'Manually entered Zomato demo', swiggy: 'Manually entered Swiggy demo' }
function orderTime(order: KitchenOrder) { return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(order.receivedAt)) }
function SharedOrdersTable({ orders }: { orders: KitchenOrder[] }) {
  return <div className="portal-table-scroll"><table className="portal-data-table"><thead><tr><th>ORDER</th><th>SOURCE</th><th>TABLE</th><th>AMOUNT</th><th>PAYMENT</th><th>STATUS</th><th>TIME</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><strong>{order.id}</strong><small>{order.guestName ?? order.items.map((item) => item.name).slice(0, 2).join(', ')}</small></td><td>{sources[order.source]}</td><td>{order.tableNumber ?? 'Takeaway'}</td><td>{formatCurrency(order.total ?? 0)}</td><td><span className="portal-status-pill">{order.paymentStatus === 'Paid' ? 'Paid (demo)' : order.paymentStatus}</span></td><td><span className={`portal-status-pill portal-status-${order.status.toLowerCase()}`}>{order.status}</span></td><td>{orderTime(order)}</td></tr>)}</tbody></table></div>
}

export function AdminOrdersPage() {
  const { orders } = useOrderStore()
  const [status, setStatus] = useState<'All' | KitchenOrderStatus>('All')
  const [source, setSource] = useState<'All' | KitchenOrderSource>('All')
  const visible = useMemo(() => orders.filter((order) => !order.demoHistory && (status === 'All' || order.status === status) && (source === 'All' || order.source === source)).sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt)), [orders, status, source])
  return <><PortalPageHeader eyebrow="ADMIN · OPERATIONS" title="Restaurant orders" copy="A single view of the shared QR, counter, delivery and kitchen order stream."/><DemoCallout>Local demo orders appear here from Customer, POS and Kitchen. No live platform feed is connected.</DemoCallout><section className="portal-panel"><div className="portal-panel-toolbar"><div><strong>Order activity</strong><small>{visible.length} matching orders</small></div><div className="portal-filter-row"><select value={source} onChange={(event) => setSource(event.target.value as typeof source)} aria-label="Filter order source"><option value="All">All sources</option>{(Object.keys(sources) as KitchenOrderSource[]).map((key) => <option value={key} key={key}>{sources[key]}</option>)}</select><select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} aria-label="Filter order status"><option value="All">All statuses</option>{(['New', 'Accepted', 'Preparing', 'Ready', 'Served', 'Rejected', 'Cancelled'] as KitchenOrderStatus[]).map((value) => <option key={value}>{value}</option>)}</select></div></div>{visible.length ? <SharedOrdersTable orders={visible}/> : <div className="portal-empty"><ClipboardList/><strong>No orders in this view</strong><span>New demo orders will appear here.</span></div>}</section></>
}

const blankItem = (): CustomerMenuItem => ({ id: '', categoryId: customerMenu.categories[0].id, category: customerMenu.categories[0].name, name: '', description: '', price: 0, foodType: 'veg', isVegetarian: true, available: true, isActive: true, addons: [] })
export function AdminMenuPage() {
  const { menuItems, setMenuItems } = usePortalData()
  const [editing, setEditing] = useState<CustomerMenuItem | null>(null)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [foodFilter, setFoodFilter] = useState<'all' | 'veg' | 'non-veg'>('all')
  const [includeArchived, setIncludeArchived] = useState(false)
  const filtered = menuItems.filter((item) => (includeArchived || item.isActive)
    && (categoryFilter === 'all' || item.categoryId === categoryFilter)
    && (foodFilter === 'all' || item.foodType === foodFilter)
    && `${item.name} ${item.description}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()))

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const category = customerMenu.categories.find((entry) => entry.id === editing.categoryId) ?? customerMenu.categories[0]
    let id = editing.id
    if (!id) {
      const base = `demo-${editing.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
      id = base
      let suffix = 2
      while (menuItems.some((item) => item.id === id)) id = `${base}-${suffix++}`
    }
    const next = { ...editing, id, category: category.name, price: Math.max(0, Number(editing.price)), isVegetarian: editing.foodType === 'veg', addons: editing.addons ?? [] }
    setMenuItems((current) => editing.id ? current.map((item) => item.id === editing.id ? next : item) : [...current, next])
    setEditing(null)
  }

  function toggleAvailability(itemId: string) {
    setMenuItems((current) => current.map((item) => item.id === itemId ? { ...item, available: !item.available } : item))
  }

  function toggleActive(item: CustomerMenuItem) {
    if (item.isActive && !window.confirm(`Archive ${item.name}? It will disappear from customer and POS ordering.`)) return
    setMenuItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, isActive: !entry.isActive } : entry))
  }

  return <>
    <PortalPageHeader eyebrow="ADMIN · CATALOG" title="Menu management" copy="One shared menu catalogue powers the customer QR menu and POS." action={<button className="portal-primary-button" onClick={() => setEditing(blankItem())}><Plus size={15}/> Add dish</button>}/>
    <DemoCallout>Imported printed prices are preserved. Descriptions are blank where none were supplied. No printed-menu photography was provided.</DemoCallout>
    <section className="portal-panel">
      <div className="portal-panel-toolbar"><div><strong>Menu items</strong><small>{menuItems.length} dishes · {customerMenu.categories.length} categories · {menuItems.filter((item) => item.isActive).length} active</small></div>
        <div className="portal-filter-row">
          <label className="portal-search"><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dishes" aria-label="Search menu items"/></label>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category"><option value="all">All categories</option>{customerMenu.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
          <select value={foodFilter} onChange={(event) => setFoodFilter(event.target.value as typeof foodFilter)} aria-label="Filter by food type"><option value="all">All food types</option><option value="veg">Veg</option><option value="non-veg">Non-veg</option></select>
          <label className="portal-check"><input type="checkbox" checked={includeArchived} onChange={(event) => setIncludeArchived(event.target.checked)}/> Include archived</label>
        </div>
      </div>
      <div className="portal-menu-table">{filtered.length ? filtered.map((item) => <article className={`portal-menu-row ${!item.isActive ? 'portal-menu-archived' : ''}`} key={item.id}>
        <span className={`portal-veg-mark ${item.foodType === 'veg' ? '' : 'portal-nonveg-mark'}`} title={item.foodType === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}/>
        <div className="portal-menu-copy"><strong>{item.name}</strong><small>{item.category} · {item.foodType === 'veg' ? 'Veg' : 'Non-veg'} · {item.isActive ? item.available ? 'Available' : 'Unavailable' : 'Archived'}</small></div>
        <strong className="portal-menu-price">{formatCurrency(item.price)}</strong>
        <button className="portal-icon-action" onClick={() => setEditing({ ...item, addons: [...item.addons] })} aria-label={`Edit ${item.name}`}>Edit</button>
        {item.isActive && <button className="portal-icon-action" onClick={() => toggleAvailability(item.id)} aria-label={`Toggle availability for ${item.name}`}>{item.available ? 'Mark unavailable' : 'Mark available'}</button>}
        <button className={`portal-icon-action ${item.isActive ? 'portal-danger-action' : ''}`} onClick={() => toggleActive(item)} aria-label={`${item.isActive ? 'Archive' : 'Restore'} ${item.name}`}>{item.isActive ? 'Archive' : 'Restore'}</button>
      </article>) : <div className="portal-empty"><Utensils/><strong>No menu items match</strong><span>Adjust your search or filters.</span></div>}</div>
    </section>
    {editing && <div className="portal-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setEditing(null)}><form className="portal-form-card portal-menu-editor" onSubmit={saveItem}>
      <button className="portal-modal-close" type="button" onClick={() => setEditing(null)} aria-label="Close editor"><X size={17}/></button><span className="portal-page-eyebrow">MENU ITEM EDITOR</span><h2>{editing.id ? 'Edit dish' : 'Add a dish'}</h2>
      <label className="portal-field">Dish name<input required value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })}/></label>
      <label className="portal-field">Description<textarea value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })}/></label>
      <label className="portal-field">Category<select value={editing.categoryId} onChange={(event) => setEditing({ ...editing, categoryId: event.target.value })}>{customerMenu.categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      <label className="portal-field">Price (INR)<input type="number" min="0" step="1" required value={editing.price} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })}/></label>
      <label className="portal-field">Food classification<select value={editing.foodType} onChange={(event) => setEditing({ ...editing, foodType: event.target.value as CustomerMenuItem['foodType'], isVegetarian: event.target.value === 'veg' })}><option value="veg">Veg</option><option value="non-veg">Non-veg</option></select></label>
      <label className="portal-field">Image URL (optional)<input type="url" value={editing.image ?? ''} onChange={(event) => setEditing({ ...editing, image: event.target.value || undefined })} placeholder="No image set"/></label>
      <label className="portal-check"><input type="checkbox" checked={editing.available} onChange={(event) => setEditing({ ...editing, available: event.target.checked })}/> Available to order</label>
      <button className="portal-primary-button" type="submit"><Save size={15}/> Save dish</button>
    </form></div>}
  </>
}
export function AdminSalesPage() { const { orders } = useOrderStore(); return <div className="admin-dashboard"><PortalPageHeader eyebrow="ADMIN · FINANCE" title="Sales & analytics" copy="Completed orders, collections and channel performance from the central demo order store."/><SalesChannels orders={orders}/><AnalyticsReports orders={orders}/></div> }

export function AdminTablesPage() {
  const { tables, setTables } = usePortalData()
  return <><PortalPageHeader eyebrow="ADMIN · FLOOR" title="Tables & QR codes" copy="Manage sample table availability and open a public QR menu for any enabled table."/><DemoCallout>QR menu links open without a login. Pausing a table disables demo ordering for that table.</DemoCallout><div className="portal-table-grid">{tables.map((table) => <article className={`portal-table-card ${table.occupied ? 'portal-table-occupied' : ''}`} key={table.id}><div className="portal-table-card-top"><span className="portal-table-number">{table.id}</span><span className={`portal-status-pill ${table.enabled ? 'portal-status-served' : 'portal-status-cancelled'}`}>{table.enabled ? 'Enabled' : 'Paused'}</span></div><strong>{table.label}</strong><small>{table.occupied ? 'Demo occupied' : 'Demo available'}</small><div className="portal-table-actions"><button className="portal-secondary-button" onClick={() => setTables((current) => current.map((entry) => entry.id === table.id ? { ...entry, enabled: !entry.enabled } : entry))}>{table.enabled ? 'Pause QR' : 'Enable QR'}</button>{table.enabled ? <Link className="portal-secondary-button" to={`/menu/${activeRestaurant.slug}/${table.id}`}><QrCode size={14}/> Open QR menu</Link> : <span className="portal-secondary-button" aria-disabled="true">QR paused</span>}</div></article>)}</div></>
}

const roleOptions: StaffRole[] = ['Manager', 'Cashier', 'Waiter', 'Kitchen Staff']
export function AdminStaffPage() {
  const { staff, setStaff } = usePortalData()
  const [name, setName] = useState('')
  const [role, setRole] = useState<StaffRole>('Waiter')
  function addStaff(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!name.trim()) return; setStaff((current) => [...current, { id: `staff-${Date.now().toString(36)}`, name: name.trim(), email: `${name.trim().toLowerCase().replaceAll(' ', '.')}@example.demo`, role, active: true }]); setName('') }
  return <><PortalPageHeader eyebrow="ADMIN · PEOPLE" title="Staff & permissions" copy="Demo team members use role-based staff navigation. This does not grant real account access."/><DemoCallout>Roles are demonstration permissions only. Production access checks must be enforced by a backend.</DemoCallout><section className="portal-panel"><form className="portal-inline-form" onSubmit={addStaff}><label className="portal-field">Team member<input value={name} required onChange={(event) => setName(event.target.value)} placeholder="Full name"/></label><label className="portal-field">Role<select value={role} onChange={(event) => setRole(event.target.value as StaffRole)}>{roleOptions.map((item) => <option key={item}>{item}</option>)}</select></label><button className="portal-primary-button"><Plus size={15}/> Add teammate</button></form><div className="portal-menu-table">{staff.map((member) => <article className="portal-menu-row" key={member.id}><span className="portal-staff-avatar">{member.name.split(' ').map((part) => part[0]).join('').slice(0,2)}</span><div className="portal-menu-copy"><strong>{member.name}</strong><small>{member.email}</small></div><span className="portal-status-pill">{member.role}</span><button className="portal-icon-action" onClick={() => setStaff((current) => current.map((entry) => entry.id === member.id ? { ...entry, active: !entry.active } : entry))}>{member.active ? 'Active' : 'Paused'}</button><button className="portal-icon-action portal-danger-action" onClick={() => setStaff((current) => current.filter((entry) => entry.id !== member.id))} aria-label={`Remove ${member.name}`}><Trash2 size={14}/></button></article>)}</div></section></>
}

export function AdminIntegrationsPage() {
  const rows = [{ id: 'zomato' as const, name: 'Zomato', icon: ShoppingBag, detail: 'Manually enter demo delivery orders in POS.' }, { id: 'swiggy' as const, name: 'Swiggy', icon: Bike, detail: 'Manually enter demo delivery orders in POS.' }]
  return <><PortalPageHeader eyebrow="ADMIN · CONNECTIONS" title="Integrations" copy="Review external order channels included in this prototype."/><DemoCallout>No API credentials are collected. Delivery platform connections are not available in this prototype.</DemoCallout><div className="portal-card-grid">{rows.map(({ name, icon: Icon, detail }) => <article className="portal-panel portal-integration-card" key={name}><span className="portal-feature-icon"><Icon size={19}/></span><div><span className="portal-page-eyebrow">DELIVERY CHANNEL</span><h2>{name}</h2><p>{detail}</p></div><span className="portal-status-pill portal-status-cancelled">Not connected</span><small>Demo orders may be entered manually in POS. No data is sent to {name}.</small></article>)}</div></>
}

export function AdminPaymentsPage() {
  const { pricing, setPricing } = usePortalData()
  const taxMode = pricing.tax.mode
  const taxRate = pricing.tax.mode === 'percentage' ? pricing.tax.ratePercent : pricing.tax.mode === 'flat' ? pricing.tax.amount : 0
  const discountMode = pricing.discount.mode
  const discountValue = pricing.discount.mode === 'percentage' ? pricing.discount.ratePercent : pricing.discount.mode === 'flat' ? pricing.discount.amount : 0
  return <><PortalPageHeader eyebrow="ADMIN · BILLING" title="Payments & billing" copy="Set demo checkout assumptions used by both POS and QR cart totals."/><DemoCallout>There is no gateway or card processing. These settings change frontend totals only and do not set a tax or GST rate unless you enter one.</DemoCallout><section className="portal-card-grid"><article className="portal-panel portal-settings-card"><span className="portal-feature-icon"><Store size={19}/></span><span className="portal-page-eyebrow">CHECKOUT CONFIGURATION</span><h2>Tax placeholder</h2><p>Leave unconfigured until the restaurant's applicable tax rules are confirmed.</p><label className="portal-field">Tax calculation<select value={taxMode} onChange={(event) => setPricing((current) => ({ ...current, tax: event.target.value === 'not-configured' ? { mode: 'not-configured', label: 'Taxes' } : event.target.value === 'flat' ? { mode: 'flat', label: 'Taxes', amount: 0 } : { mode: 'percentage', label: 'Taxes', ratePercent: 0 } }))}><option value="not-configured">Not configured</option><option value="percentage">Demo percentage</option><option value="flat">Demo flat amount</option></select></label>{taxMode !== 'not-configured' && <label className="portal-field">{taxMode === 'percentage' ? 'Rate (%)' : 'Amount (INR)'}<input type="number" min="0" step="0.1" value={taxRate} onChange={(event) => setPricing((current) => ({ ...current, tax: current.tax.mode === 'percentage' ? { ...current.tax, ratePercent: Number(event.target.value) } : current.tax.mode === 'flat' ? { ...current.tax, amount: Number(event.target.value) } : current.tax }))}/></label>}<span className="portal-config-status"><Check size={14}/> Applies to new demo carts immediately</span></article><article className="portal-panel portal-settings-card"><span className="portal-feature-icon"><ArrowDownToLine size={19}/></span><span className="portal-page-eyebrow">CHECKOUT CONFIGURATION</span><h2>Discount placeholder</h2><p>Optional demo offer. The final discount cannot exceed the subtotal.</p><label className="portal-field">Discount type<select value={discountMode} onChange={(event) => setPricing((current) => ({ ...current, discount: event.target.value === 'none' ? { mode: 'none', label: 'Discount' } : event.target.value === 'flat' ? { mode: 'flat', label: 'Discount', amount: 0 } : { mode: 'percentage', label: 'Discount', ratePercent: 0 } }))}><option value="none">No discount</option><option value="percentage">Demo percentage</option><option value="flat">Demo flat amount</option></select></label>{discountMode !== 'none' && <label className="portal-field">{discountMode === 'percentage' ? 'Rate (%)' : 'Amount (INR)'}<input type="number" min="0" step="0.1" value={discountValue} onChange={(event) => setPricing((current) => ({ ...current, discount: current.discount.mode === 'percentage' ? { ...current.discount, ratePercent: Number(event.target.value) } : current.discount.mode === 'flat' ? { ...current.discount, amount: Number(event.target.value) } : current.discount }))}/></label>}<span className="portal-config-status"><Check size={14}/> Applies to new demo carts immediately</span></article><article className="portal-panel portal-settings-card"><span className="portal-feature-icon"><CreditCard size={19}/></span><span className="portal-page-eyebrow">SIMULATION ONLY</span><h2>Payment methods</h2><p>Guest online checkout and POS payments create demo status records only.</p><div className="portal-setting-line"><span>Cash / UPI / Card</span><strong>Recorded · no processing</strong></div><div className="portal-setting-line"><span>Online demo checkout</span><strong>Simulated · no gateway</strong></div><div className="portal-setting-line"><span>Refunds</span><strong>Never issued automatically</strong></div></article></section></>
}

export function AdminSettingsPage() {
  const { restaurant, setRestaurant, resetPortalData } = usePortalData()
  return <><PortalPageHeader eyebrow="ADMIN · WORKSPACE" title="Restaurant settings" copy="Manage the sample restaurant identity and review prototype configuration."/><DemoCallout>Edits are saved in this browser session and reset with demo data.</DemoCallout><section className="portal-card-grid"><article className="portal-panel portal-settings-card"><span className="portal-feature-icon"><Utensils size={19}/></span><span className="portal-page-eyebrow">RESTAURANT PROFILE</span><h2>Public details</h2><label className="portal-field">Restaurant name<input value={restaurant.name} onChange={(event) => setRestaurant((current) => ({ ...current, name: event.target.value }))}/></label><label className="portal-field">Location<input value={restaurant.location} onChange={(event) => setRestaurant((current) => ({ ...current, location: event.target.value }))}/></label><label className="portal-field">Guest welcome copy<textarea value={restaurant.description} onChange={(event) => setRestaurant((current) => ({ ...current, description: event.target.value }))}/></label><span className="portal-config-status"><Check size={14}/> Saved for this session</span></article><article className="portal-panel portal-settings-card"><span className="portal-feature-icon"><ChefHat size={19}/></span><span className="portal-page-eyebrow">PROTOTYPE BOUNDARIES</span><h2>Local demo workspace</h2><p>This prototype uses in-memory shared state for orders and session state for the demo portal. It has no production authentication, durable database, payment gateway or external platform connection.</p><button className="portal-secondary-button" onClick={resetPortalData}><ArrowRight size={14}/> Restore sample menu, tables and settings</button></article></section></>
}
