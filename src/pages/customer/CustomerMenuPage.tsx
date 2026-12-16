import { useMemo, useRef, useState } from 'react'
import { Search, ShoppingBag, Sparkles, UtensilsCrossed, X } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CartPanel } from '../../components/customer/CartPanel'
import { CustomerCheckout } from '../../components/customer/CustomerCheckout'
import { CustomerOrderTracking } from '../../components/customer/CustomerOrderTracking'
import { ItemCustomizerDialog } from '../../components/customer/ItemCustomizerDialog'
import { MenuItemCard } from '../../components/customer/MenuItemCard'
import { customerMenu } from '../../data/mockData'
import { getMenuDisplayGroupId, groupMenuItems, menuDisplayGroups } from '../../data/menuPresentation'
import { useOrderStore } from '../../context/OrderStoreContext'
import { usePortalData } from '../../context/PortalDataContext'
import { useActiveRestaurant } from '../../hooks/useActiveRestaurant'
import { useCustomerCart } from '../../hooks/useCustomerCart'
import { CustomerLayout } from '../../layouts/CustomerLayout'
import type { CustomerMenuItem, DemoPaymentMethod, PricedCustomerCartLine } from '../../types'
import { formatCurrency } from '../../utils/format'
import './customer-menu.css'

type PageStage = 'menu' | 'checkout' | 'tracking'
interface CustomizerState { item: CustomerMenuItem; lineId?: string; quantity: number; addonIds: string[]; instructions: string }

export function CustomerMenuPage() {
  const restaurant = useActiveRestaurant()
  const { menuItems, pricing, tables } = usePortalData()
  const { findCustomerOrder, createCustomerOrder } = useOrderStore()
  const cart = useCustomerCart(menuItems, pricing)
  const { tableId: routeTableId } = useParams<{ tableId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const tableId = routeTableId ?? '—'
  const tableEnabled = tables.some((table) => table.id === tableId && table.enabled)
  const [stage, setStage] = useState<PageStage>(() => searchParams.has('order') ? 'tracking' : 'menu')
  const [categoryId, setCategoryId] = useState('all')
  const [foodFilter, setFoodFilter] = useState<'all' | 'veg' | 'non-veg'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [customizer, setCustomizer] = useState<CustomizerState | null>(null)
  const orderSubmittedRef = useRef(false)
  const requestedOrderId = searchParams.get('order')
  const demoOrder = requestedOrderId ? findCustomerOrder(requestedOrderId) : undefined

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase()
    return menuItems.filter((item) => {
      const category = customerMenu.categories.find((entry) => entry.id === item.categoryId)
      const displayGroup = menuDisplayGroups.find((group) => group.id === getMenuDisplayGroupId(item))
      const matchesCategory = categoryId === 'all' || getMenuDisplayGroupId(item) === categoryId || Boolean(query)
      const matchesFood = foodFilter === 'all' || item.foodType === foodFilter
      const matchesQuery = !query || `${item.name} ${item.description} ${category?.name ?? ''} ${displayGroup?.label ?? ''}`.toLocaleLowerCase().includes(query)
      return item.isActive && matchesCategory && matchesFood && matchesQuery
    })
  }, [categoryId, foodFilter, searchQuery, menuItems])

  const sections = useMemo(() => {
    const groups = groupMenuItems(filteredItems)
    return categoryId === 'all' || searchQuery.trim() ? groups : groups.filter((group) => group.id === categoryId)
  }, [categoryId, searchQuery, filteredItems])

  const itemQuantities = useMemo(() => cart.lines.reduce<Record<string, number>>((counts, line) => {
    counts[line.itemId] = (counts[line.itemId] ?? 0) + line.quantity
    return counts
  }, {}), [cart.lines])

  function beginAdd(item: CustomerMenuItem) {
    if (!tableEnabled || !item.available) return
    orderSubmittedRef.current = false
    setCustomizer({ item, quantity: 1, addonIds: [], instructions: '' })
  }

  function beginEdit(line: PricedCustomerCartLine) {
    setCustomizer({ item: line.item, lineId: line.lineId, quantity: line.quantity, addonIds: line.addonIds, instructions: line.instructions })
    setCartOpen(false)
  }

  function saveCustomization(selection: { quantity: number; addonIds: string[]; instructions: string }) {
    if (!customizer) return
    orderSubmittedRef.current = false
    cart.saveItem({ itemId: customizer.item.id, ...selection }, customizer.lineId)
    setCustomizer(null)
  }

  function beginCheckout() {
    if (cart.lines.length === 0 || !tableEnabled) return
    setCartOpen(false)
    setStage('checkout')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function placeDemoOrder(method: DemoPaymentMethod) {
    if (orderSubmittedRef.current || cart.lines.length === 0 || !tableEnabled) return
    orderSubmittedRef.current = true
    const createdAt = new Date().toISOString()
    const order = createCustomerOrder({
      restaurantSlug: restaurant.slug, restaurantName: restaurant.name, tableNumber: tableId, receivedAt: createdAt,
      items: cart.lines.map((line) => ({ itemId: line.itemId, name: line.item.name, quantity: line.quantity, addons: line.selectedAddons, instructions: line.instructions, unitPrice: line.unitPrice, lineTotal: line.lineTotal })),
      subtotal: cart.subtotal, discount: cart.discount, tax: cart.tax, total: cart.total,
      paymentMethod: method === 'counter' ? 'Pay at Counter' : 'Online payment (demo)', paymentStatus: method === 'counter' ? 'Pending' : 'Paid (demo)',
    }, `qr:${restaurant.slug}:${tableId}:${createdAt}`)
    setSearchParams({ order: order.id })
    cart.clearCart()
    setStage('tracking')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function backToMenu() {
    setSearchParams({}, { replace: true })
    setStage('menu')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openCart() {
    if (window.matchMedia('(max-width: 1250px)').matches) {
      setCartOpen(true)
      return
    }
    document.querySelector('.menu-cart-aside')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const cartPanelProps = {
    tableId, lines: cart.lines, subtotal: cart.subtotal, discount: cart.discount, tax: cart.tax, total: cart.total, itemCount: cart.itemCount, pricing,
    onQuantity: cart.updateQuantity, onRemove: cart.removeItem, onEdit: beginEdit, onCheckout: beginCheckout,
    onBrowse: () => { setCartOpen(false); setStage('menu') },
  }

  return <CustomerLayout><div className="customer-menu-app">
    <header className="menu-topbar"><Link className="menu-brand" to={`/menu/${restaurant.slug}/${tableId}`} aria-label={`${restaurant.name} menu`}><span className="menu-brand-mark"><UtensilsCrossed size={18} /></span><span className="menu-brand-name">{restaurant.name}<small>A RESTROFLOW MENU</small></span></Link><span className="menu-table-pill"><span className="table-pill-dot" /> DINE IN <i /> TABLE {tableId}</span>{stage === 'menu' ? <button className="menu-header-cart" type="button" onClick={openCart}><ShoppingBag size={17} /><span>Order</span>{cart.itemCount > 0 && <i>{cart.itemCount}</i>}</button> : <span className="menu-header-demo"><Sparkles size={14} /> DEMO EXPERIENCE</span>}</header>

    {stage === 'menu' && <>
      <main className="menu-page-content"><section className="menu-welcome-banner"><div className="menu-banner-copy"><span className="menu-banner-kicker"><Sparkles size={12} /> RESTAURANT MENU · DEMO ORDERING</span><h1>A seat at the table<br /><em>is waiting for you.</em></h1><p>Browse the supplied menu and place a demo order for your table.</p><span className="menu-banner-table"><span className="banner-table-icon">{tableId}</span> You’re dining at table {tableId}</span></div><div className="menu-banner-art"><div className="menu-art-disc menu-art-disc-back" /><div className="menu-art-disc menu-art-disc-front"><UtensilsCrossed size={42} /></div><span className="menu-art-star">✳</span><span className="menu-art-leaf">✦</span></div></section>

        <div className="menu-and-cart-layout"><div className="menu-catalog-column"><div className="menu-tools-row"><div><span className="menu-section-eyebrow">FROM OUR KITCHEN</span><h2>Find your favourite</h2></div><label className="menu-search"><Search size={16} /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} aria-label="Search menu" placeholder="Search dishes or ingredients" />{searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search"><X size={14} /></button>}</label></div>

          <div className="menu-food-filters" aria-label="Filter by food type">{(['all', 'veg', 'non-veg'] as const).map((filter) => <button type="button" key={filter} aria-pressed={foodFilter === filter} className={foodFilter === filter ? 'menu-food-filter-active' : ''} onClick={() => setFoodFilter(filter)}>{filter === 'all' ? 'All' : filter === 'veg' ? 'Veg' : 'Non-Veg'}</button>)}</div>
          <nav className="menu-category-nav" aria-label="Menu categories"><button className={categoryId === 'all' ? 'menu-category-active' : ''} type="button" aria-pressed={categoryId === 'all'} onClick={() => setCategoryId('all')}>All categories <span>{menuItems.filter((item) => item.isActive).length}</span></button>{menuDisplayGroups.filter((group) => menuItems.some((item) => item.isActive && getMenuDisplayGroupId(item) === group.id)).map((group) => <button key={group.id} className={categoryId === group.id ? 'menu-category-active' : ''} type="button" aria-pressed={categoryId === group.id} onClick={() => setCategoryId(group.id)}>{group.label}<span>{menuItems.filter((item) => item.isActive && getMenuDisplayGroupId(item) === group.id).length}</span></button>)}</nav>

          {!tableEnabled && <div className="menu-search-empty"><strong>Ordering is paused for this table</strong><p>Please ask restaurant staff for assistance. You can still browse the menu.</p></div>}
          {sections.length === 0 ? <div className="menu-search-empty"><span><Search size={19} /></span><strong>No dishes found</strong><p>Try a different dish or food type.</p><button type="button" onClick={() => { setSearchQuery(''); setCategoryId('all'); setFoodFilter('all') }}>Show the full menu</button></div> : sections.map(({ id, label, items }) => <section className="menu-category-section" key={id}><div className="menu-category-heading"><div><span className="menu-category-count">{String(items.length).padStart(2, '0')} DISHES</span><h2>{label}</h2></div><span className="menu-heading-flourish">✳</span></div><div className="menu-item-grid">{items.map((item) => <MenuItemCard item={item} key={item.id} quantityInCart={itemQuantities[item.id] ?? 0} onAdd={beginAdd} canOrder={tableEnabled} />)}</div></section>)}
          <div className="menu-bottom-note"><span><UtensilsCrossed size={14} /> Menu for your table</span><span>All prices in {customerMenu.currency === 'INR' ? 'Indian rupees' : customerMenu.currency}</span><small>Food type tags are menu classifications only. Ask staff about ingredients and cross-contact.</small></div>
        </div><aside className="menu-cart-aside"><CartPanel {...cartPanelProps} /></aside></div>
      </main>
      {cart.itemCount > 0 && <button type="button" className="mobile-cart-dock" onClick={() => setCartOpen(true)}><span className="mobile-cart-count"><ShoppingBag size={16} />{cart.itemCount}</span><span>View your order</span><strong>{formatCurrency(cart.total)}</strong></button>}
      {cartOpen && <div className="mobile-cart-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false) }}><div className="mobile-cart-drawer"><div className="mobile-drawer-heading"><span><strong>Your order</strong><small>Table {tableId}</small></span><button type="button" onClick={() => setCartOpen(false)} aria-label="Close cart"><X size={18} /></button></div><CartPanel {...cartPanelProps} className="drawer-cart-panel" /></div></div>}
      {customizer && <ItemCustomizerDialog item={customizer.item} quantity={customizer.quantity} addonIds={customizer.addonIds} instructions={customizer.instructions} editing={Boolean(customizer.lineId)} onClose={() => setCustomizer(null)} onSave={saveCustomization} />}
    </>}

    {stage === 'checkout' && <CustomerCheckout restaurantName={restaurant.name} tableId={tableId} lines={cart.lines} subtotal={cart.subtotal} discount={cart.discount} tax={cart.tax} total={cart.total} taxConfigured={pricing.tax.mode !== 'not-configured'} onBack={backToMenu} onPlaceOrder={placeDemoOrder} />}
    {stage === 'tracking' && demoOrder && <CustomerOrderTracking order={demoOrder} onBack={backToMenu} />}
    {stage === 'tracking' && !demoOrder && <main className="customer-tracking-page"><div className="tracking-success-mark"><UtensilsCrossed size={22} /></div><h1>This demo order is unavailable.</h1><p className="tracking-intro">Order history is kept in the current browser session. Start a new order from the menu.</p><button className="tracking-menu-button" type="button" onClick={backToMenu}>Back to menu</button></main>}
    <footer className="menu-footer"><span>{restaurant.name}</span><i>·</i><span>Powered by RestroFlow</span><span className="menu-footer-demo">DEMO MENU</span></footer>
  </div></CustomerLayout>
}
