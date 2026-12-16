import { ArrowLeft, Check, Circle, Clock3, MapPin, UtensilsCrossed } from 'lucide-react'
import type { CustomerDemoOrder } from '../../types'
import { formatCurrency } from '../../utils/format'

function dateTimeLabel(date: string) {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(date))
}

function kitchenStatusCopy(status: CustomerDemoOrder['status']) {
  const copy: Record<CustomerDemoOrder['status'], { title: string; note: string }> = {
    New: { title: 'New order', note: 'Waiting for the kitchen demo to accept this ticket.' },
    Accepted: { title: 'Accepted by kitchen', note: 'The demo kitchen has accepted this ticket.' },
    Preparing: { title: 'Being prepared', note: 'The demo kitchen has started preparation.' },
    Ready: { title: 'Ready to serve', note: 'The demo kitchen marked this order ready.' },
    Served: { title: 'Served', note: 'The demo kitchen marked this order served.' },
    Rejected: { title: 'Rejected', note: 'The demo kitchen rejected this ticket.' },
    Cancelled: { title: 'Cancelled', note: 'The demo kitchen cancelled this ticket.' },
  }
  return copy[status]
}

export function CustomerOrderTracking({ order, onBack }: { order: CustomerDemoOrder; onBack: () => void }) {
  const statusCopy = kitchenStatusCopy(order.status)
  const isTerminal = order.status === 'Served' || order.status === 'Rejected' || order.status === 'Cancelled'
  const isSuccessful = order.status === 'Served'
  const reason = order.status === 'Cancelled' ? order.cancellationReason : order.status === 'Rejected' ? order.rejectionReason : undefined

  return <main className="customer-tracking-page"><button className="tracking-back-button" type="button" onClick={onBack}><ArrowLeft size={15} /> Back to menu</button><div className="tracking-success-mark"><Check size={26} /></div><span className="tracking-eyebrow">DEMO ORDER CREATED</span><h1>Your order is on the shared demo board.</h1><p className="tracking-intro">This order is visible in the RestroFlow Kitchen and POS demo views in this browser session. No external restaurant service is connected.</p>
    <section className="tracking-order-card"><div className="tracking-order-top"><div><small>DEMO ORDER ID</small><strong>{order.id}</strong></div><span className="tracking-status-pill"><i /> {order.status}</span></div><div className="tracking-order-meta"><span><MapPin size={14} /> Table {order.tableNumber ?? '—'}</span><span><Clock3 size={14} /> {dateTimeLabel(order.receivedAt)}</span></div><div className="tracking-separator" /><div className="tracking-summary-title"><UtensilsCrossed size={15} /><strong>Order summary</strong></div><div className="tracking-lines">{order.items.map((item, index) => <div className="tracking-line" key={`${item.itemId ?? item.name}-${index}`}><div><span>{item.quantity} × {item.name}</span>{item.addons?.map((addon) => <small key={addon.id}>+ {addon.name}</small>)}{item.instructions && <small>Note: {item.instructions}</small>}</div><strong>{formatCurrency(item.lineTotal ?? item.unitPrice ?? 0)}</strong></div>)}</div><div className="tracking-totals"><div><span>Subtotal</span><strong>{formatCurrency(order.subtotal ?? 0)}</strong></div><div><span>Discount</span><strong>{formatCurrency(order.discount ?? 0)}</strong></div><div><span>Taxes</span><strong>{order.tax === undefined ? 'Not configured' : order.tax === 0 ? 'Not configured' : formatCurrency(order.tax)}</strong></div><div className="tracking-total"><span>Payable amount</span><strong>{formatCurrency(order.total ?? 0)}</strong></div></div><div className="tracking-payment"><span>Payment · {order.paymentMethod === 'Pay at Counter' ? 'Pay at Counter' : 'Online payment (simulated)'}</span><strong>{order.paymentStatus}</strong></div></section>
    <section className="tracking-timeline"><div className="tracking-timeline-heading"><h2>Order tracking</h2><span>SHARED DEMO STATE</span></div><div className="tracking-step tracking-step-current"><span className="tracking-step-icon"><Check size={14} /></span><div><strong>Order placed</strong><small>{dateTimeLabel(order.receivedAt)} · Stored in this session</small></div><span className="tracking-step-state">Done</span></div><div className={`tracking-step ${isTerminal ? 'tracking-step-current' : 'tracking-step-pending'}`}><span className="tracking-step-icon">{isTerminal ? <Check size={14} /> : <Circle size={13} />}</span><div><strong>Kitchen demo board · {statusCopy.title}</strong><small>{statusCopy.note}</small></div><span className="tracking-step-state">{isTerminal ? 'Updated' : 'Live'}</span></div>{reason && <div className="tracking-status-reason"><strong>{order.status === 'Cancelled' ? 'Cancellation' : 'Rejection'} reason</strong><span>{reason}</span></div>}<div className="tracking-disclaimer">Online payment is simulated. No money was collected. The shared kitchen board is a local frontend demo, not a real restaurant connection.</div></section>
    <button className="tracking-menu-button" type="button" onClick={onBack}>{isSuccessful ? 'Order another meal' : 'Continue browsing menu'}</button>
  </main>
}
