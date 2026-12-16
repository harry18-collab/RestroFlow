import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { AlarmClock, Ban, Bike, ChefHat, Check, ChevronDown, CircleCheckBig, CircleDot, ClipboardList, Filter, Flame, QrCode, ShoppingBag, Store, UtensilsCrossed, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { KitchenOrderCard } from '../../components/kitchen/KitchenOrderCard'
import { useKitchenOrders } from '../../hooks/useKitchenOrders'
import type { KitchenOrderSource, KitchenOrderStatus } from '../../types'
import './kitchen.css'

type SourceFilter = 'all' | KitchenOrderSource
type StatusFilter = 'Open orders' | 'All statuses' | KitchenOrderStatus
type ReasonAction = 'reject' | 'cancel'

const sourceFilters: { id: SourceFilter; label: string; icon?: LucideIcon }[] = [
  { id: 'all', label: 'All orders' }, { id: 'qr', label: 'QR', icon: QrCode },
  { id: 'zomato', label: 'Zomato', icon: ShoppingBag }, { id: 'swiggy', label: 'Swiggy', icon: Bike },
  { id: 'walk-in', label: 'Walk-in', icon: Store },
]

const statusOptions: StatusFilter[] = ['Open orders', 'All statuses', 'New', 'Accepted', 'Preparing', 'Ready', 'Served', 'Rejected', 'Cancelled']
const openStatuses: KitchenOrderStatus[] = ['New', 'Accepted', 'Preparing', 'Ready']

const summaryCards: { label: string; status: KitchenOrderStatus; icon: LucideIcon; className: string }[] = [
  { label: 'New orders', status: 'New', icon: ClipboardList, className: 'kds-summary-new' },
  { label: 'Preparing', status: 'Preparing', icon: Flame, className: 'kds-summary-preparing' },
  { label: 'Ready', status: 'Ready', icon: CircleCheckBig, className: 'kds-summary-ready' },
  { label: 'Cancelled', status: 'Cancelled', icon: Ban, className: 'kds-summary-cancelled' },
]

export function KitchenPage() {
  const { orders, acceptOrder, startPreparation, markReady, markServed, rejectOrder, cancelOrder } = useKitchenOrders()
  const operationalOrders = useMemo(() => orders.filter((order) => !order.demoHistory), [orders])
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Open orders')
  const [now, setNow] = useState(Date.now())
  const [reasonDialog, setReasonDialog] = useState<{ orderId: string; action: ReasonAction } | null>(null)
  const [reason, setReason] = useState('')

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const statusCounts = useMemo(() => operationalOrders.reduce<Record<KitchenOrderStatus, number>>((counts, order) => {
    counts[order.status] += 1
    return counts
  }, { New: 0, Accepted: 0, Preparing: 0, Ready: 0, Served: 0, Rejected: 0, Cancelled: 0 }), [operationalOrders])

  const matchedOrders = useMemo(() => operationalOrders.filter((order) => {
    const sourceMatches = sourceFilter === 'all' || order.source === sourceFilter
    const statusMatches = statusFilter === 'All statuses'
      || (statusFilter === 'Open orders' ? openStatuses.includes(order.status) : order.status === statusFilter)
    return sourceMatches && statusMatches
  }), [operationalOrders, sourceFilter, statusFilter])

  const cancelledOrders = matchedOrders.filter((order) => order.status === 'Cancelled')
  const kitchenTickets = matchedOrders.filter((order) => order.status !== 'Cancelled')
  const dialogOrder = reasonDialog ? orders.find((order) => order.id === reasonDialog.orderId) : undefined

  function handleAction(id: string, action: 'accept' | 'prepare' | 'ready' | 'serve') {
    if (action === 'accept') acceptOrder(id)
    if (action === 'prepare') startPreparation(id)
    if (action === 'ready') markReady(id)
    if (action === 'serve') markServed(id)
  }

  function openReasonDialog(orderId: string, action: ReasonAction) {
    setReason('')
    setReasonDialog({ orderId, action })
  }

  function closeReasonDialog() {
    setReasonDialog(null)
    setReason('')
  }

  function submitReason(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!reasonDialog || !reason.trim()) return
    const updated = reasonDialog.action === 'reject'
      ? rejectOrder(reasonDialog.orderId, reason)
      : cancelOrder(reasonDialog.orderId, reason)
    if (updated) closeReasonDialog()
  }

  const cancellationsVisible = statusFilter === 'Open orders' || statusFilter === 'All statuses' || statusFilter === 'Cancelled'
  const reasonIsCancellation = reasonDialog?.action === 'cancel'

  return <div className="kds-page">
    <header className="kds-page-heading"><div><div className="kds-eyebrow"><span className="kds-live-dot" /> KITCHEN DISPLAY SYSTEM <span className="kds-demo-label">DEMO MODE</span></div><h1>Kitchen order board</h1><p>Stay in sync, keep the pass moving, and get every plate out right.</p></div><div className="kds-station-pill"><span className="kds-station-icon"><ChefHat size={16} /></span><span><strong>Main kitchen</strong><small>Kitchen staff · demo</small></span><span className="kds-station-dot" /></div></header>

    <section className="kds-summary-grid" aria-label="Kitchen order overview">
      {summaryCards.map(({ label, status, icon: Icon, className }) => <article className={`kds-summary-card ${className}`} key={status}><span className="kds-summary-icon"><Icon size={17} /></span><span className="kds-summary-copy"><small>{label}</small><strong>{statusCounts[status]}</strong></span><span className="kds-summary-caption">{status === 'Cancelled' ? 'closed orders' : 'in this shift'}</span></article>)}
    </section>

    <section className="kds-orders-section" aria-labelledby="kds-orders-heading">
      <div className="kds-board-heading"><div><div className="kds-board-title-line"><h2 id="kds-orders-heading">Order tickets</h2><span className="kds-ticket-count">{kitchenTickets.length}</span></div><p>Accept, prepare, and hand off orders as they move through the kitchen.</p></div><div className="kds-board-key"><span><i className="key-new" />Needs action</span><span><i className="key-preparing" />In progress</span><span><i className="key-ready" />Ready to serve</span></div></div>

      <div className="kds-filter-bar"><div className="kds-source-filters" role="group" aria-label="Filter by order source">{sourceFilters.map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-pressed={sourceFilter === id} className={`kds-filter-chip ${sourceFilter === id ? 'kds-filter-chip-active' : ''}`} onClick={() => setSourceFilter(id)}>{Icon && <Icon size={14} />}{label}{id !== 'all' && <span>{operationalOrders.filter((order) => order.source === id).length}</span>}</button>)}</div><label className="kds-status-select"><Filter size={15} /><span className="kds-status-select-label">Status</span><select aria-label="Filter orders by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}>{statusOptions.map((status) => <option value={status} key={status}>{status}</option>)}</select><ChevronDown size={14} /></label></div>

      {kitchenTickets.length === 0 ? <div className="kds-empty-state"><span><UtensilsCrossed size={22} /></span><strong>No orders match these filters</strong><p>Try another source or status to see kitchen tickets.</p></div> : <div className="kds-ticket-grid">{kitchenTickets.map((order) => <KitchenOrderCard key={order.id} order={order} now={now} onAction={handleAction} onReason={openReasonDialog} />)}</div>}
    </section>

    {cancellationsVisible && <section className="kds-cancelled-section" aria-labelledby="cancelled-orders-heading"><div className="kds-cancelled-heading"><div className="kds-cancelled-icon"><Ban size={16} /></div><div><div className="kds-board-title-line"><h2 id="cancelled-orders-heading">Cancelled orders</h2><span className="kds-cancelled-count">{cancelledOrders.length}</span></div><p>Closed tickets stay here for the shift record. Payment status is never changed automatically.</p></div></div>{cancelledOrders.length === 0 ? <div className="kds-cancelled-empty">No cancelled orders for the selected filters.</div> : <div className="kds-ticket-grid kds-cancelled-grid">{cancelledOrders.map((order) => <KitchenOrderCard key={order.id} order={order} now={now} onAction={handleAction} onReason={openReasonDialog} />)}</div>}</section>}

    <footer className="kds-footer"><span><AlarmClock size={14} /> Order timers update every 30 seconds</span><span>Sample orders only · Kitchen actions are demo interactions</span></footer>

    {reasonDialog && dialogOrder && <div className="kds-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeReasonDialog() }} onKeyDown={(event) => { if (event.key === 'Escape') closeReasonDialog() }}><section className="kds-reason-dialog" role="dialog" aria-modal="true" aria-labelledby="kds-reason-title" aria-describedby="kds-reason-copy"><button type="button" className="kds-dialog-close" onClick={closeReasonDialog} aria-label="Close dialog"><X size={18} /></button><span className={`kds-dialog-icon ${reasonIsCancellation ? 'dialog-icon-cancel' : 'dialog-icon-reject'}`}>{reasonIsCancellation ? <Ban size={20} /> : <CircleDot size={20} />}</span><div className="kds-dialog-eyebrow">ORDER {dialogOrder.id}</div><h2 id="kds-reason-title">{reasonIsCancellation ? 'Cancel this order?' : 'Reject this new order?'}</h2><p id="kds-reason-copy">{reasonIsCancellation ? 'This will close the ticket and move it to Cancelled orders. Its current payment status will remain unchanged.' : 'This order will be marked Rejected and recorded separately from cancellations.'}</p><form onSubmit={submitReason}><label htmlFor="kds-reason-input">{reasonIsCancellation ? 'Cancellation reason' : 'Reason for rejection'} <span>Required</span></label><textarea id="kds-reason-input" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={280} placeholder={reasonIsCancellation ? 'Tell the team why this order is being cancelled…' : 'Add a clear reason for the guest and team…'} required autoFocus /><div className="kds-reason-hint">{reason.trim().length}/280 characters</div><div className="kds-dialog-actions"><button type="button" className="kds-dialog-back" onClick={closeReasonDialog}>Go back</button><button type="submit" className={reasonIsCancellation ? 'kds-dialog-confirm confirm-cancel' : 'kds-dialog-confirm confirm-reject'} disabled={!reason.trim()}>{reasonIsCancellation ? <><Ban size={15} />Cancel order</> : <><Check size={15} />Reject order</>}</button></div></form></section></div>}
  </div>
}
