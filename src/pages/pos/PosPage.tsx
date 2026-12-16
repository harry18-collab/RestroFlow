import { useMemo, useRef, useState } from 'react'
import { Bike, Check, ChevronDown, Clock3, CreditCard, IndianRupee, ListFilter, Minus, PackageCheck, Plus, QrCode, Search, ShoppingBag, Store, Table2, Trash2, Wallet } from 'lucide-react'
import { ItemCustomizerDialog } from '../../components/customer/ItemCustomizerDialog'
import { MenuItemCard } from '../../components/customer/MenuItemCard'
import { activeRestaurant, customerMenu } from '../../data/mockData'
import { getMenuDisplayGroupId, groupMenuItems, menuDisplayGroups } from '../../data/menuPresentation'
import { useCustomerCart } from '../../hooks/useCustomerCart'
import { useOrderStore } from '../../context/OrderStoreContext'
import { usePortalData } from '../../context/PortalDataContext'
import type { CustomerMenuItem, KitchenOrder, KitchenOrderSource, KitchenOrderStatus, KitchenPaymentMethod, PricedCustomerCartLine } from '../../types'
import { formatCurrency } from '../../utils/format'
import '../customer/customer-menu.css'
import './pos.css'

type PosSource = 'walk-in' | 'zomato' | 'swiggy'
type PosTab = 'new-order' | 'orders'
type DateFilter = 'today' | '7days' | '30days' | 'all'
type PosPaymentMethod = Extract<KitchenPaymentMethod, 'Cash' | 'UPI' | 'Card'>
interface CustomizerState { item: CustomerMenuItem; lineId?: string; quantity: number; addonIds: string[]; instructions: string }

const sourceLabels: Record<KitchenOrderSource, string> = { qr: 'QR', 'walk-in': 'Walk-in', zomato: 'Zomato', swiggy: 'Swiggy' }
const statusOptions: KitchenOrderStatus[] = ['New', 'Accepted', 'Preparing', 'Ready', 'Served', 'Rejected', 'Cancelled']
const paymentMethods: { id: PosPaymentMethod; label: string; icon: typeof Wallet }[] = [
  { id: 'Cash', label: 'Cash', icon: Wallet }, { id: 'UPI', label: 'UPI', icon: QrCode }, { id: 'Card', label: 'Card', icon: CreditCard },
]

function orderTime(date: string) {
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(date))
}

function orderDateMatches(order: KitchenOrder, filter: DateFilter) {
  if (filter === 'all') return true
  const now = new Date()
  const created = new Date(order.receivedAt)
  if (filter === 'today') {
    const start = new Date(now)
    start.setHours(0, 0, 0, 0)
    return created >= start
  }
  const days = filter === '7days' ? 7 : 30
  return created.getTime() >= now.getTime() - days * 24 * 60 * 60 * 1000
}

function OrderStatusBadge({ status }: { status: KitchenOrderStatus }) {
  return <span className={`pos-status-badge pos-status-${status.toLowerCase()}`}><i />{status}</span>
}

function OrderSourceBadge({ source }: { source: KitchenOrderSource }) {
  const Icon = source === 'qr' ? QrCode : source === 'walk-in' ? Store : source === 'swiggy' ? Bike : ShoppingBag
  return <span className={`pos-source-badge pos-source-${source}`}><Icon size={13} />{sourceLabels[source]}</span>
}

function paymentStatusClass(status: KitchenOrder['paymentStatus']) {
  if (status.startsWith('Paid')) return 'paid'
  return status.toLowerCase().replaceAll(' ', '-')
}

export function PosPage() {
  const { menuItems, pricing, tables, restaurant: restaurantSettings } = usePortalData()
  const restaurant = { ...activeRestaurant, ...restaurantSettings }
  const { orders, createOrder } = useOrderStore()
  const cart = useCustomerCart(menuItems, pricing)
  const [tab, setTab] = useState<PosTab>('new-order')
  const [source, setSource] = useState<PosSource>('walk-in')
  const [tableSelection, setTableSelection] = useState('takeaway')
  const [paymentMethod, setPaymentMethod] = useState<PosPaymentMethod>('Cash')
  const [categoryId, setCategoryId] = useState('all')
  const [foodFilter, setFoodFilter] = useState<'all' | 'veg' | 'non-veg'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [orderInstructions, setOrderInstructions] = useState('')
  const [customizer, setCustomizer] = useState<CustomizerState | null>(null)
  const [orderSourceFilter, setOrderSourceFilter] = useState<'all' | KitchenOrderSource>('all')
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | KitchenOrderStatus>('all')
  const [dateFilter, setDateFilter] = useState<DateFilter>('today')
  const [successMessage, setSuccessMessage] = useState('')
  const submittedRef = useRef(false)

  const isExternalSource = source === 'zomato' || source === 'swiggy'

  const visibleMenuItems = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase()
    return menuItems.filter((item) => item.isActive && (() => {
      const category = customerMenu.categories.find((entry) => entry.id === item.categoryId)
      const displayGroup = menuDisplayGroups.find((group) => group.id === getMenuDisplayGroupId(item))
      return (categoryId === 'all' || getMenuDisplayGroupId(item) === categoryId || Boolean(query))
        && (foodFilter === 'all' || item.foodType === foodFilter)
        && (!query || `${item.name} ${item.description} ${category?.name ?? ''} ${displayGroup?.label ?? ''}`.toLocaleLowerCase().includes(query))
    })())
  }, [categoryId, foodFilter, searchQuery, menuItems])
  const visibleMenuSections = useMemo(() => groupMenuItems(visibleMenuItems), [visibleMenuItems])

  const cartItemCount = useMemo(() => cart.lines.reduce<Record<string, number>>((counts, line) => {
    counts[line.itemId] = (counts[line.itemId] ?? 0) + line.quantity
    return counts
  }, {}), [cart.lines])

  const restaurantOrders = useMemo(() => orders.filter((order) => !order.demoHistory && (!order.restaurantSlug || order.restaurantSlug === activeRestaurant.slug)), [orders])
  const filteredOrders = useMemo(() => restaurantOrders.filter((order) =>
    (orderSourceFilter === 'all' || order.source === orderSourceFilter)
    && (orderStatusFilter === 'all' || order.status === orderStatusFilter)
    && orderDateMatches(order, dateFilter),
  ).sort((left, right) => Date.parse(right.receivedAt) - Date.parse(left.receivedAt)), [restaurantOrders, orderSourceFilter, orderStatusFilter, dateFilter])

  function unlockOrder() {
    submittedRef.current = false
    setSuccessMessage('')
  }

  function setOrderSource(nextSource: PosSource) {
    unlockOrder()
    setSource(nextSource)
    if (nextSource !== 'walk-in') setTableSelection('takeaway')
  }

  function addItem(item: CustomerMenuItem) {
    unlockOrder()
    setCustomizer({ item, quantity: 1, addonIds: [], instructions: '' })
  }

  function editLine(line: PricedCustomerCartLine) {
    unlockOrder()
    setCustomizer({ item: line.item, lineId: line.lineId, quantity: line.quantity, addonIds: line.addonIds, instructions: line.instructions })
  }

  function saveCustomization(selection: { quantity: number; addonIds: string[]; instructions: string }) {
    if (!customizer) return
    unlockOrder()
    cart.saveItem({ itemId: customizer.item.id, ...selection }, customizer.lineId)
    setCustomizer(null)
  }

  function createPosOrder() {
    if (submittedRef.current || cart.lines.length === 0) return
    if (source === 'walk-in' && tableSelection === '') return
    submittedRef.current = true
    const receivedAt = new Date().toISOString()
    const order = createOrder({
      restaurantSlug: restaurant.slug,
      source,
      tableNumber: source === 'walk-in' && tableSelection !== 'takeaway' ? tableSelection : undefined,
      orderType: source === 'walk-in' && tableSelection !== 'takeaway' ? 'Dine-in' : 'Takeaway',
      guestName: source === 'walk-in' ? 'Walk-in guest' : `${sourceLabels[source]} demo guest`,
      receivedAt,
      items: cart.lines.map((line) => {
        const customization = [...line.selectedAddons.map((addon) => addon.name), line.instructions].filter(Boolean).join(' · ')
        return { name: line.item.name, quantity: line.quantity, customization: customization || undefined, addons: line.selectedAddons, instructions: line.instructions, unitPrice: line.unitPrice, lineTotal: line.lineTotal }
      }),
      specialInstructions: orderInstructions.trim() || undefined,
      subtotal: cart.subtotal,
      discount: cart.discount,
      tax: cart.tax,
      total: cart.total,
      paymentMethod: isExternalSource ? 'Online platform (demo)' : paymentMethod,
      paymentStatus: isExternalSource ? 'Paid (demo)' : 'Paid (demo)',
      lastActionBy: 'POS staff (demo)',
    }, `pos:${restaurant.slug}:${receivedAt}`)
    setSuccessMessage(`${order.id} added to the shared Kitchen and Orders board.`)
    cart.clearCart()
    setOrderInstructions('')
    setTableSelection('takeaway')
    setPaymentMethod('Cash')
    setTab('orders')
  }

  const activeCount = restaurantOrders.filter((order) => ['New', 'Accepted', 'Preparing', 'Ready'].includes(order.status)).length

  return <div className="pos-page">
    <header className="pos-page-heading"><div><span className="pos-page-kicker">POINT OF SALE <span>·</span> {restaurant.name.toUpperCase()}</span><h1>Service, made simple.</h1><p>Build a table or takeaway order, then send it to the shared kitchen queue.</p></div><div className="pos-demo-badge"><span /> DEMO POS</div></header>
    <div className="pos-workspace-tabs"><button type="button" className={tab === 'new-order' ? 'pos-tab-active' : ''} onClick={() => setTab('new-order')}><Plus size={15} /> New order</button><button type="button" className={tab === 'orders' ? 'pos-tab-active' : ''} onClick={() => setTab('orders')}><ListFilter size={15} /> Central orders <span>{activeCount}</span></button><div className="pos-tab-caption"><span className="pos-sync-dot" /> Shared order state</div></div>

    {tab === 'new-order' ? <>
      <div className="pos-source-strip"><div><span className="pos-strip-heading">Start a new order</span><span className="pos-strip-subheading">Select the order source to get started.</span></div><div className="pos-source-actions"><button className={source === 'walk-in' ? 'pos-source-action pos-source-action-active' : 'pos-source-action'} type="button" onClick={() => setOrderSource('walk-in')}><Store size={15} /> Walk-in</button><button className={source === 'zomato' ? 'pos-source-action pos-source-action-active pos-source-action-zomato' : 'pos-source-action'} type="button" onClick={() => setOrderSource('zomato')}><ShoppingBag size={15} /> Manually enter Zomato demo</button><button className={source === 'swiggy' ? 'pos-source-action pos-source-action-active pos-source-action-swiggy' : 'pos-source-action'} type="button" onClick={() => setOrderSource('swiggy')}><Bike size={15} /> Manually enter Swiggy demo</button></div></div>
      {isExternalSource && <div className="pos-platform-notice"><ShoppingBag size={15} /><span><strong>Manual {sourceLabels[source]} entry · demo only</strong><small>This is not connected to {sourceLabels[source]}. Nothing is imported from or sent to that platform.</small></span></div>}
      {successMessage && <div className="pos-success-banner"><Check size={16} />{successMessage}</div>}

      <div className="pos-builder-layout"><section className="pos-menu-panel"><div className="pos-menu-toolbar"><div><span className="pos-section-overline">MENU</span><h2>Choose dishes</h2></div><label className="pos-search"><Search size={15} /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} aria-label="Search menu items" placeholder="Search the menu" /></label></div><div className="menu-food-filters pos-food-filters" aria-label="Filter POS dishes by food type">{(['all', 'veg', 'non-veg'] as const).map((filter) => <button type="button" key={filter} aria-pressed={foodFilter === filter} className={foodFilter === filter ? 'menu-food-filter-active' : ''} onClick={() => setFoodFilter(filter)}>{filter === 'all' ? 'All' : filter === 'veg' ? 'Veg' : 'Non-Veg'}</button>)}</div><nav className="pos-category-nav" aria-label="POS menu categories"><button type="button" className={categoryId === 'all' ? 'pos-category-active' : ''} onClick={() => setCategoryId('all')}>All categories <span>{menuItems.filter((item) => item.isActive).length}</span></button>{menuDisplayGroups.filter((group) => menuItems.some((item) => item.isActive && getMenuDisplayGroupId(item) === group.id)).map((group) => <button type="button" key={group.id} className={categoryId === group.id ? 'pos-category-active' : ''} onClick={() => setCategoryId(group.id)}>{group.label}<span>{menuItems.filter((item) => item.isActive && getMenuDisplayGroupId(item) === group.id).length}</span></button>)}</nav>{visibleMenuSections.length === 0 ? <div className="pos-menu-empty"><Search size={18} /><strong>No menu items found</strong><span>Try another search or food type.</span></div> : <div className="pos-menu-sections">{visibleMenuSections.map(({ id, label, items }) => <section className="pos-menu-section" key={id}><h3>{label}<span>{items.length}</span></h3><div className="pos-menu-grid">{items.map((item) => <MenuItemCard item={item} key={item.id} quantityInCart={cartItemCount[item.id] ?? 0} onAdd={addItem} />)}</div></section>)}</div>}</section>

        <aside className="pos-ticket-panel"><div className="pos-ticket-heading"><div><span className="pos-ticket-icon"><ShoppingBag size={16} /></span><span><h2>Current order</h2><small>{cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'} · New ticket</small></span></div><span className="pos-source-mini">{source === 'walk-in' ? 'WALK-IN' : `DEMO ${source.toUpperCase()}`}</span></div>
          {source === 'walk-in' ? <div className="pos-table-selector"><label htmlFor="pos-table-select"><Table2 size={15} /> Table or takeaway</label><div className="pos-select-wrap"><select id="pos-table-select" value={tableSelection} onChange={(event) => { unlockOrder(); setTableSelection(event.target.value) }}><option value="takeaway">Takeaway order</option>{tables.map((table) => <option value={table.id} key={table.id}>{table.label}</option>)}</select><ChevronDown size={14} /></div></div> : <div className="pos-external-table-note"><Store size={14} /> Delivery / takeaway · No table</div>}
          <div className="pos-ticket-lines">{cart.lines.length === 0 ? <div className="pos-ticket-empty"><span><ShoppingBag size={20} /></span><strong>Start building this order</strong><small>Choose a dish from the menu to add it here.</small></div> : cart.lines.map((line) => <div className="pos-ticket-line" key={line.lineId}><div className="pos-line-main"><div><strong>{line.item.name}</strong><small>{line.selectedAddons.map((addon) => addon.name).join(', ') || 'Standard preparation'}{line.instructions ? ` · ${line.instructions}` : ''}</small></div><button type="button" className="pos-remove-line" aria-label={`Remove ${line.item.name}`} onClick={() => { unlockOrder(); cart.removeItem(line.lineId) }}><Trash2 size={13} /></button></div><div className="pos-line-bottom"><div className="pos-line-stepper"><button type="button" aria-label={`Decrease ${line.item.name}`} onClick={() => { unlockOrder(); cart.updateQuantity(line.lineId, line.quantity - 1) }}><Minus size={12} /></button><strong>{line.quantity}</strong><button type="button" aria-label={`Increase ${line.item.name}`} onClick={() => { unlockOrder(); cart.updateQuantity(line.lineId, line.quantity + 1) }}><Plus size={12} /></button></div><button type="button" className="pos-edit-line" onClick={() => editLine(line)}>Customise</button><strong>{formatCurrency(line.lineTotal)}</strong></div></div>)}</div>
          {cart.lines.length > 0 && <><label className="pos-special-note" htmlFor="pos-order-note">Kitchen note <span>OPTIONAL</span><textarea id="pos-order-note" maxLength={240} value={orderInstructions} onChange={(event) => { unlockOrder(); setOrderInstructions(event.target.value) }} placeholder="Anything the kitchen should know?" /></label><div className="pos-payment-select"><div className="pos-payment-heading"><span>Payment method</span><small>{isExternalSource ? 'Recorded from demo platform' : 'Recorded as demo payment'}</small></div>{isExternalSource ? <div className="pos-external-payment"><Check size={14} /> Online platform · Paid (demo)</div> : <div className="pos-payment-options">{paymentMethods.map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-pressed={paymentMethod === id} className={paymentMethod === id ? 'pos-payment-option pos-payment-active' : 'pos-payment-option'} onClick={() => { unlockOrder(); setPaymentMethod(id) }}><Icon size={14} />{label}</button>)}</div>}</div><div className="pos-bill-lines"><div><span>Subtotal</span><strong>{formatCurrency(cart.subtotal)}</strong></div><div><span>{pricing.discount.label} <small>{pricing.discount.mode === 'none' ? 'No offer' : 'Demo offer'}</small></span><strong>{formatCurrency(cart.discount)}</strong></div><div><span>{pricing.tax.label} <small>{pricing.tax.mode === 'not-configured' ? 'Not configured' : 'Demo estimate'}</small></span><strong>{pricing.tax.mode === 'not-configured' ? '—' : formatCurrency(cart.tax)}</strong></div><div className="pos-final-total"><span>Amount due</span><strong>{formatCurrency(cart.total)}</strong></div></div>{pricing.tax.mode === 'not-configured' && <p className="pos-tax-note">Tax is configurable in demo data. No GST rate is assumed.</p>}<p className="pos-payment-disclaimer"><IndianRupee size={13} /> Demo record only · No payment is processed</p><button type="button" className="pos-create-order" disabled={cart.lines.length === 0 || (source === 'walk-in' && tableSelection === '') || submittedRef.current} onClick={createPosOrder}><PackageCheck size={16} />{source === 'walk-in' ? 'Create walk-in order' : `Create ${sourceLabels[source]} demo order`}<span>{formatCurrency(cart.total)}</span></button></>}
        </aside>
      </div>
      {customizer && <ItemCustomizerDialog item={customizer.item} quantity={customizer.quantity} addonIds={customizer.addonIds} instructions={customizer.instructions} editing={Boolean(customizer.lineId)} onClose={() => setCustomizer(null)} onSave={saveCustomization} />}
    </> : <section className="pos-orders-panel"><div className="pos-orders-heading"><div><span className="pos-section-overline">SHARED ORDER MANAGEMENT</span><h2>All restaurant orders</h2><p>One live demo list for QR, counter, delivery and kitchen tickets.</p></div><button type="button" className="pos-back-to-create" onClick={() => setTab('new-order')}><Plus size={15} /> Create an order</button></div>{successMessage && <div className="pos-success-banner"><Check size={16} />{successMessage}</div>}
        <div className="pos-order-filters"><label><Store size={14} /><select aria-label="Filter orders by source" value={orderSourceFilter} onChange={(event) => setOrderSourceFilter(event.target.value as typeof orderSourceFilter)}><option value="all">All sources</option><option value="qr">QR</option><option value="walk-in">Walk-in</option><option value="zomato">Zomato</option><option value="swiggy">Swiggy</option></select><ChevronDown size={13} /></label><label><Check size={14} /><select aria-label="Filter orders by status" value={orderStatusFilter} onChange={(event) => setOrderStatusFilter(event.target.value as typeof orderStatusFilter)}><option value="all">All statuses</option>{statusOptions.map((status) => <option value={status} key={status}>{status}</option>)}</select><ChevronDown size={13} /></label><label><Clock3 size={14} /><select aria-label="Filter orders by date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value as DateFilter)}><option value="today">Today</option><option value="7days">Last 7 days</option><option value="30days">Last 30 days</option><option value="all">All time</option></select><ChevronDown size={13} /></label><span className="pos-orders-result-count">{filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'}</span></div>
        {filteredOrders.length === 0 ? <div className="pos-orders-empty"><span><ShoppingBag size={21} /></span><strong>No orders match these filters</strong><small>Try widening the date range or changing the filters.</small></div> : <div className="pos-order-table-wrap"><table className="pos-order-table"><thead><tr><th>ORDER</th><th>SOURCE</th><th>TABLE</th><th>AMOUNT</th><th>PAYMENT</th><th>STATUS</th><th>TIME</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.id}><td><strong className="pos-order-id">{order.id}</strong><small>{order.guestName ?? order.items.map((item) => item.name).slice(0, 2).join(', ')}</small></td><td><OrderSourceBadge source={order.source} /></td><td>{order.tableNumber ? <span className="pos-table-number">{order.tableNumber}</span> : <span className="pos-takeaway-label">Takeaway</span>}</td><td className="pos-table-amount">{order.total === undefined ? '—' : formatCurrency(order.total)}</td><td><span className={`pos-payment-status pos-payment-${paymentStatusClass(order.paymentStatus)}`}>{order.paymentStatus === 'Paid' ? 'Paid (demo)' : order.paymentStatus}</span><small className="pos-payment-method-label">{order.paymentMethod ?? '—'}</small></td><td><OrderStatusBadge status={order.status} /></td><td className="pos-table-time">{orderTime(order.receivedAt)}</td></tr>)}</tbody></table></div>}
        <div className="pos-orders-footer"><span><span className="pos-sync-dot" /> Changes from Kitchen appear here immediately.</span><span>Demo orders · No external platform connection</span></div>
      </section>}
  </div>
}
