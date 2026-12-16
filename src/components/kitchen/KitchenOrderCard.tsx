import { Bike, Check, CheckCheck, ChefHat, CircleX, Clock3, PackageCheck, QrCode, RotateCcw, ShoppingBag, Store, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { KitchenOrder, KitchenOrderSource, KitchenOrderStatus } from '../../types'

const sourceDetails: Record<KitchenOrderSource, { label: string; icon: LucideIcon; className: string }> = {
  qr: { label: 'QR order', icon: QrCode, className: 'kds-source-qr' },
  zomato: { label: 'Zomato', icon: ShoppingBag, className: 'kds-source-zomato' },
  swiggy: { label: 'Swiggy', icon: Bike, className: 'kds-source-swiggy' },
  'walk-in': { label: 'Walk-in', icon: Store, className: 'kds-source-walkin' },
}

const statusLabels: Record<KitchenOrderStatus, string> = {
  New: 'New order', Accepted: 'Accepted', Preparing: 'Preparing', Ready: 'Ready to serve', Served: 'Served', Rejected: 'Rejected', Cancelled: 'Cancelled',
}

function elapsedLabel(receivedAt: string, now: number) {
  const minutes = Math.max(0, Math.floor((now - new Date(receivedAt).getTime()) / 60_000))
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

function clockLabel(date: string) {
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(date))
}

interface KitchenOrderCardProps {
  order: KitchenOrder
  now: number
  onAction: (id: string, action: 'accept' | 'prepare' | 'ready' | 'serve') => void
  onReason: (id: string, action: 'reject' | 'cancel') => void
}

export function KitchenOrderCard({ order, now, onAction, onReason }: KitchenOrderCardProps) {
  const paymentStyle = order.paymentStatus.startsWith('Paid') ? 'paid' : order.paymentStatus.toLowerCase()
  const source = sourceDetails[order.source]
  const SourceIcon = source.icon
  const isTerminal = order.status === 'Served' || order.status === 'Rejected' || order.status === 'Cancelled'
  const isNew = order.status === 'New'
  const mainAction: { label: string; action: 'accept' | 'prepare' | 'ready' | 'serve'; icon: LucideIcon } | null = order.status === 'New'
    ? { label: 'Accept order', action: 'accept', icon: Check }
    : order.status === 'Accepted'
      ? { label: 'Start preparing', action: 'prepare', icon: ChefHat }
      : order.status === 'Preparing'
        ? { label: 'Mark as ready', action: 'ready', icon: PackageCheck }
        : order.status === 'Ready'
          ? { label: 'Mark as served', action: 'serve', icon: CheckCheck }
          : null
  const MainIcon = mainAction?.icon

  return <article className={`kds-order-card kds-card-${order.status.toLowerCase()}`}>
    <div className="kds-ticket-top"><div className="kds-ticket-id-wrap"><span className="kds-ticket-label">ORDER</span><strong className="kds-ticket-id">{order.id}</strong></div><span className={`kds-order-status kds-status-${order.status.toLowerCase()}`}><i />{statusLabels[order.status]}</span></div>
    <div className="kds-ticket-context"><span className={`kds-source-badge ${source.className}`}><SourceIcon size={14} />{source.label}</span>{order.tableNumber ? <span className="kds-table-badge">Table <strong>{order.tableNumber}</strong></span> : order.orderType === 'Takeaway' && <span className="kds-table-badge">Takeaway</span>}<span className={`kds-ticket-timer ${elapsedLabel(order.receivedAt, now).startsWith('1h') || elapsedLabel(order.receivedAt, now).startsWith('2h') ? 'kds-timer-long' : ''}`}><Clock3 size={13} />{elapsedLabel(order.receivedAt, now)}</span></div>
    <div className="kds-received-time">Placed at {clockLabel(order.receivedAt)}</div>
    <div className="kds-items-list"><div className="kds-items-heading"><span>ITEMS</span><span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} total</span></div>{order.items.map((item, index) => <div className="kds-item" key={`${item.name}-${index}`}><span className="kds-item-qty">{item.quantity}<span>×</span></span><span className="kds-item-copy"><strong>{item.name}</strong>{item.customization && <small><RotateCcw size={11} />{item.customization}</small>}</span></div>)}</div>
    {order.specialInstructions && <div className="kds-special-instructions"><TriangleAlert size={15} /><div><strong>Special instructions</strong><p>{order.specialInstructions}</p></div></div>}
    {order.status === 'Rejected' && order.rejectionReason && <div className="kds-closed-reason"><span>Rejection reason</span><p>{order.rejectionReason}</p></div>}
    {order.status === 'Cancelled' && order.cancellationReason && <div className="kds-closed-reason kds-cancellation-reason"><span>Cancellation reason</span><p>{order.cancellationReason}</p><small>Cancelled {order.cancelledAt ? clockLabel(order.cancelledAt) : ''}</small></div>}
    <div className="kds-ticket-meta"><span className="kds-payment-label">PAYMENT</span><span className={`kds-payment-status kds-payment-${paymentStyle}`}><i />{order.paymentStatus === 'Paid' ? 'Paid (demo)' : order.paymentStatus}</span>{order.status === 'Cancelled' && <span className="kds-payment-note">unchanged</span>}</div>
    <div className="kds-ticket-footer">{order.lastActionBy ? <span>Last action · {order.lastActionBy}{order.updatedAt ? ` · ${clockLabel(order.updatedAt)}` : ''}</span> : <span>Kitchen staff · demo</span>}</div>
    {!isTerminal && <div className="kds-card-actions">{mainAction && MainIcon && <button type="button" className="kds-primary-action" onClick={() => onAction(order.id, mainAction.action)}><MainIcon size={16} />{mainAction.label}</button>}{isNew && <button type="button" className="kds-text-action kds-reject-action" onClick={() => onReason(order.id, 'reject')}><CircleX size={15} />Reject</button>}<button type="button" className="kds-text-action kds-cancel-action" onClick={() => onReason(order.id, 'cancel')}><CircleX size={15} />Cancel</button></div>}
    {order.status === 'Served' && <div className="kds-complete-note"><CheckCheck size={14} /> Served to guest</div>}
    {order.status === 'Rejected' && <div className="kds-rejected-note"><CircleX size={14} /> Rejected · not a cancellation</div>}
  </article>
}
