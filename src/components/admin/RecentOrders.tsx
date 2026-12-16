import { Bike, QrCode, ShoppingBag, Store } from 'lucide-react'
import type { KitchenOrder } from '../../types'
import { formatCurrency } from '../../utils/format'
import { channelForSource, channelNames } from '../../utils/analytics'

const sourceDetails = {
  'dine-in': { icon: QrCode, className: 'source-dinein' }, pos: { icon: Store, className: 'source-pos' },
  zomato: { icon: ShoppingBag, className: 'source-zomato' }, swiggy: { icon: Bike, className: 'source-swiggy' },
}

function OrderStatus({ status }: { status: KitchenOrder['status'] }) {
  return <span className={`admin-status-badge admin-status-${status.toLowerCase()}`}><i />{status}</span>
}

function PaymentStatus({ status }: { status: KitchenOrder['paymentStatus'] }) {
  const styleStatus = status.startsWith('Paid') ? 'paid' : status.toLowerCase()
  return <span className={`payment-status payment-${styleStatus}`}><i />{status === 'Paid' ? 'Paid (demo)' : status}</span>
}

function recentTime(date: string) { return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(date)) }

export function RecentOrders({ orders }: { orders: KitchenOrder[] }) {
  const recentOrders = [...orders].filter((order) => !order.demoHistory).sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt)).slice(0, 6)
  return <section className="panel admin-orders-panel" aria-labelledby="recent-orders-title">
    <div className="admin-panel-heading recent-orders-heading"><div><span className="admin-section-kicker">ORDER ACTIVITY</span><h2 id="recent-orders-title">Recent orders <span className="orders-count">{recentOrders.length}</span></h2><p>Latest orders across all channels.</p></div><span className="demo-live-indicator"><i /> Demo feed</span></div>
    {recentOrders.length === 0 ? <div className="admin-empty-orders"><span className="empty-orders-icon"><ShoppingBag size={19} /></span><strong>No orders just yet</strong><p>New orders will show here as they come in.</p></div> : <div className="admin-orders-scroll"><table className="admin-orders-table"><thead><tr><th>ORDER</th><th>ORDER SOURCE</th><th>TABLE</th><th>AMOUNT</th><th>PAYMENT</th><th>ORDER STATUS</th><th>TIME</th></tr></thead><tbody>{recentOrders.map((order) => {
      const channel = channelForSource(order.source)
      const source = sourceDetails[channel]
      const SourceIcon = source.icon
      return <tr key={order.id}><td><span className="admin-order-id">{order.id}</span><small>{order.guestName ?? order.items.map((item) => item.name).slice(0, 2).join(', ')}</small></td><td><span className={`order-source ${source.className}`}><SourceIcon size={14} />{channelNames[channel]}</span></td><td className="admin-table-number">{order.tableNumber ?? '—'}</td><td className="admin-order-amount">{formatCurrency(order.total ?? 0)}</td><td><PaymentStatus status={order.paymentStatus} /></td><td><OrderStatus status={order.status} /></td><td className="admin-order-time">{recentTime(order.receivedAt)}</td></tr>
    })}</tbody></table></div>}
    <div className="admin-orders-foot"><span>Latest orders from the shared order store</span><span>Amounts shown in INR <b>₹</b></span></div>
  </section>
}
