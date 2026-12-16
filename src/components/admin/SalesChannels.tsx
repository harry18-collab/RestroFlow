import type { LucideIcon } from 'lucide-react'
import { Bike, QrCode, ShoppingBag, Store } from 'lucide-react'
import type { KitchenOrder } from '../../types'
import { channelBreakdown } from '../../utils/analytics'
import type { SalesChannel } from '../../types'
import { formatCurrency } from '../../utils/format'

const channelDisplay: Record<SalesChannel['id'], { icon: LucideIcon; color: string; background: string }> = {
  'dine-in': { icon: QrCode, color: '#65845f', background: '#eff5ed' },
  pos: { icon: Store, color: '#8c6e44', background: '#f8f2e8' },
  zomato: { icon: ShoppingBag, color: '#b95950', background: '#fcf0ee' },
  swiggy: { icon: Bike, color: '#be8140', background: '#fbf4e9' },
}

export function SalesChannels({ orders }: { orders: KitchenOrder[] }) {
  const salesChannels = channelBreakdown(orders)
  const totalRevenue = salesChannels.reduce((sum, channel) => sum + channel.revenue, 0)
  const totalOrders = salesChannels.reduce((sum, channel) => sum + channel.orders, 0)
  const maxRevenue = Math.max(...salesChannels.map((channel) => channel.revenue), 1)

  return <section className="panel admin-channels-panel" aria-labelledby="channels-title">
    <div className="admin-panel-heading"><div><span className="admin-section-kicker">WHERE ORDERS COME FROM</span><h2 id="channels-title">Sales channels</h2><p>Revenue and order mix for today.</p></div></div>
    <div className="channels-total"><div><span>Total channel revenue</span><strong>{formatCurrency(totalRevenue)}</strong></div><span className="channels-orders">{totalOrders} orders</span></div>
    <div className="channel-list">{salesChannels.length === 0 ? <div className="admin-empty-inline">No channel data for this period.</div> : salesChannels.map((channel) => {
      const { icon: Icon, color, background } = channelDisplay[channel.id]
      const revenueShare = (channel.revenue / totalRevenue) * 100
      return <div className="channel-row" key={channel.id}>
        <span className="channel-icon" style={{ color, background }}><Icon size={17} strokeWidth={1.8} /></span>
        <div className="channel-details"><div className="channel-name-line"><strong>{channel.name}</strong><span>{formatCurrency(channel.revenue)}</span></div><div className="channel-track"><i style={{ width: `${(channel.revenue / maxRevenue) * 100}%`, backgroundColor: color }} /></div><div className="channel-meta"><span>{channel.orders} completed orders</span><span>{revenueShare.toFixed(0)}% revenue</span></div></div>
      </div>
    })}</div>
    <div className="channel-footnote">Revenue and completed order counts come from the same shared order store.</div>
  </section>
}
