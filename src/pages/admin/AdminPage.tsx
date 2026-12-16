import { Ban, ClipboardList, IndianRupee, ReceiptText, ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { DashboardMetric } from '../../types'
import { formatCurrency } from '../../utils/format'
import { PopularDishes } from '../../components/admin/PopularDishes'
import { RecentOrders } from '../../components/admin/RecentOrders'
import { SalesChannels } from '../../components/admin/SalesChannels'
import { SalesOverview } from '../../components/admin/SalesOverview'
import { AnalyticsReports } from '../../components/admin/AnalyticsReports'
import { useOrderStore } from '../../context/OrderStoreContext'
import { usePortalData } from '../../context/PortalDataContext'
import { usePortalSession } from '../../context/PortalSessionContext'
import { reportTotals } from '../../utils/analytics'
import { currentGreeting } from '../../utils/greeting'
import { formatToday } from '../../utils/format'
import './admin-dashboard.css'

const metricIcons: LucideIcon[] = [IndianRupee, ClipboardList, ReceiptText, Ban]

function MetricCard({ metric, icon: Icon }: { metric: DashboardMetric; icon: LucideIcon }) {
  const isFavorable = metric.label === 'Cancelled orders' ? metric.direction === 'down' : metric.direction === 'up'
  const formattedValue = metric.label === "Today's sales" || metric.label === 'Average order value'
    ? formatCurrency(metric.value)
    : new Intl.NumberFormat('en-IN').format(metric.value)

  return <article className="admin-metric-card">
    <div className="admin-metric-top"><span className="admin-metric-label">{metric.label}</span><span className="admin-metric-icon"><Icon size={17} strokeWidth={1.8} /></span></div>
    <strong className="admin-metric-value">{formattedValue}</strong>
    <div className="admin-metric-foot"><span className={`admin-metric-change ${isFavorable ? 'metric-change-good' : 'metric-change-bad'}`}>{metric.direction === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{metric.change.toFixed(1)}%</span><span>{metric.comparison}</span></div>
  </article>
}

export function AdminPage() {
  const { orders } = useOrderStore()
  const { restaurant } = usePortalData()
  const { session } = usePortalSession()
  const firstName = session?.name?.split(' ')[0]
  const greeting = currentGreeting(firstName)
  const greetingEmoji = new Date().getHours() < 17 ? '☀' : '🌙'
  const totals = reportTotals(orders)
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
  const tomorrow = new Date(todayStart); tomorrow.setDate(tomorrow.getDate() + 1)
  const yesterday = new Date(todayStart); yesterday.setDate(yesterday.getDate() - 1)
  const todayCompleted = totals.completed.filter((order) => new Date(order.servedAt ?? order.receivedAt) >= todayStart && new Date(order.servedAt ?? order.receivedAt) < tomorrow)
  const previousCompleted = totals.completed.filter((order) => new Date(order.servedAt ?? order.receivedAt) >= yesterday && new Date(order.servedAt ?? order.receivedAt) < todayStart)
  const todaySales = todayCompleted.reduce((sum, order) => sum + (order.total ?? 0), 0)
  const previousSales = previousCompleted.reduce((sum, order) => sum + (order.total ?? 0), 0)
  const cancelledToday = orders.filter((order) => order.status === 'Cancelled' && order.cancelledAt && new Date(order.cancelledAt) >= todayStart).length
  const cancelledYesterday = orders.filter((order) => order.status === 'Cancelled' && order.cancelledAt && new Date(order.cancelledAt) >= yesterday && new Date(order.cancelledAt) < todayStart).length
  const changePercent = (current: number, previous: number) => previous ? ((current - previous) / previous) * 100 : 0
  const metrics: DashboardMetric[] = [
    { label: "Today's sales", value: todaySales, change: Math.abs(changePercent(todaySales, previousSales)), comparison: 'vs. yesterday', direction: todaySales >= previousSales ? 'up' : 'down' },
    { label: 'Completed orders', value: todayCompleted.length, change: Math.abs(changePercent(todayCompleted.length, previousCompleted.length)), comparison: 'vs. yesterday', direction: todayCompleted.length >= previousCompleted.length ? 'up' : 'down' },
    { label: 'Average order value', value: todayCompleted.length ? todaySales / todayCompleted.length : totals.averageOrderValue, change: 0, comparison: 'completed orders', direction: 'up' },
    { label: 'Cancelled orders', value: cancelledToday, change: Math.abs(changePercent(cancelledToday, cancelledYesterday)), comparison: 'vs. yesterday', direction: cancelledToday <= cancelledYesterday ? 'down' : 'up' },
  ]
  return <div className="admin-dashboard">
    <div className="admin-page-heading"><div><div className="admin-heading-eyebrow">{formatToday(new Date(), 'en-IN').toUpperCase()} <span className="admin-demo-tag">DEMO DATA</span></div><h1>{greeting} <span aria-hidden="true">{greetingEmoji}</span></h1><p>A clear picture of your restaurant, all in one place.</p></div><div className="admin-location-note"><span className="admin-location-dot" /> Demo workspace <span className="location-divider">·</span> {restaurant.name}</div></div>

    <section className="admin-metric-grid" aria-label="Today's performance">
      {metrics.map((metric, index) => { const Icon = metricIcons[index]; return <MetricCard key={metric.label} metric={metric} icon={Icon} /> })}
    </section>

    <div className="admin-primary-grid"><SalesOverview orders={orders} /><SalesChannels orders={orders} /></div>
    <div className="admin-secondary-grid"><PopularDishes orders={orders} /><RecentOrders orders={orders} /></div>
    <AnalyticsReports orders={orders} />
    <div className="admin-dashboard-footer"><span>RestroFlow overview</span><span>Illustrative data for product preview · All amounts in Indian rupees</span></div>
  </div>
}
