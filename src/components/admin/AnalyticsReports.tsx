import { Activity, BadgePercent, Banknote, ChefHat, CircleDollarSign, CreditCard, TrendingDown, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { KitchenOrder } from '../../types'
import { formatCurrency } from '../../utils/format'
import { monthlyComparison, paymentBreakdown, performanceRates, reportTotals, salesHeatmap, weekdayComparison } from '../../utils/analytics'

const money = (value: number) => formatCurrency(value)
const heatColors = ['#10241f', '#15352c', '#1d5343', '#08745c', '#a7f3d0']
const paymentColors = ['#a7f3d0', '#d3a45f', '#8ba8c2', '#cf8274', '#67b7a0']

export function AnalyticsReports({ orders }: { orders: KitchenOrder[] }) {
  const totals = reportTotals(orders)
  const rates = performanceRates(orders)
  const heat = salesHeatmap(orders)
  const maxHeat = Math.max(...heat.flat(), 1)
  const weekday = weekdayComparison(orders)
  const months = monthlyComparison(orders)
  const payments = paymentBreakdown(orders)
  const worst = [...totals.worstDishes].reverse()
  const metrics = [
    { label: 'Gross order value', value: money(totals.grossOrderValue), icon: CircleDollarSign },
    { label: 'Discounts', value: money(totals.discounts), icon: BadgePercent },
    { label: 'Tax recorded', value: money(totals.tax), icon: Banknote },
    { label: 'Refunds recorded', value: money(totals.refunds), icon: TrendingDown },
    { label: 'Net collected', value: money(totals.netCollected), icon: CreditCard },
    { label: 'Platform commissions · demo', value: money(totals.commission), icon: Activity },
    { label: 'Estimated food cost', value: money(totals.foodCost), icon: ChefHat },
    { label: 'Estimated profit', value: money(totals.estimatedProfit), icon: TrendingUp },
  ]

  return <section className="analytics-reports" aria-labelledby="analytics-title">
    <div className="analytics-heading"><div><span className="admin-section-kicker">OWNER REPORTS · DEMO DATA</span><h2 id="analytics-title">Performance & profitability</h2><p>Revenue charts include served orders only. Payment collections exclude unpaid tickets.</p></div><span className="analytics-config-note">Food cost and platform commission are configurable demo assumptions.</span></div>
    <div className="analytics-metrics-grid">{metrics.map(({ label, value, icon: Icon }) => <article className={`analytics-metric ${label === 'Estimated profit' ? 'analytics-profit' : ''}`} key={label}><span><Icon size={15} /></span><small>{label}</small><strong>{value}</strong>{label === 'Estimated profit' && <em>Estimate · after food cost and platform commission</em>}</article>)}</div>
    <div className="analytics-submetrics"><div><span>Average order value</span><strong>{money(totals.averageOrderValue)}</strong><small>Net sales ÷ served orders ({totals.completed.length})</small></div><div><span>Cancellation rate</span><strong>{rates.cancellationRate.toFixed(1)}%</strong><small>Cancelled ÷ all demo orders</small></div><div><span>Rejection rate</span><strong>{rates.rejectionRate.toFixed(1)}%</strong><small>Rejected ÷ all demo orders</small></div><div><span>Average preparation</span><strong>{rates.averagePrepMinutes === null ? '—' : `${rates.averagePrepMinutes.toFixed(0)} min`}</strong><small>Started preparation to marked ready</small></div></div>

    <div className="analytics-chart-grid">
      <article className="panel analytics-panel analytics-heatmap"><div className="admin-panel-heading"><div><span className="admin-section-kicker">BUSY PERIODS</span><h3>Hourly sales heatmap</h3><p>Completed sales by weekday and hour · all available demo history.</p></div></div><div className="heatmap-scroll"><div className="heatmap-grid"><span className="heatmap-corner" />{Array.from({ length: 24 }, (_, hour) => <span className="heatmap-hour" key={hour}>{hour % 3 === 0 ? `${String(hour).padStart(2, '0')}` : ''}</span>)}{heat.map((row, day) => <div className="heatmap-row" key={day}><span>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]}</span>{row.map((sales, hour) => { const shade = sales === 0 ? 0 : Math.min(4, Math.ceil(sales / maxHeat * 4)); return <i key={hour} title={`${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day]} ${String(hour).padStart(2, '0')}:00 · ${money(sales)}`} style={{ backgroundColor: heatColors[shade] }} /> })}</div>)}</div></div><div className="analytics-legend"><span>Lower</span>{heatColors.map((color) => <i style={{ backgroundColor: color }} key={color} />)}<span>Higher</span></div></article>

      <article className="panel analytics-panel"><div className="admin-panel-heading"><div><span className="admin-section-kicker">WEEKDAY COMPARISON</span><h3>Sales by weekday</h3><p>All completed demo orders grouped by day of week.</p></div></div><div className="analytics-chart-small"><ResponsiveContainer width="100%" height="100%"><BarChart data={weekday} margin={{ top: 8, right: 6, bottom: 0, left: -17 }}><CartesianGrid vertical={false} stroke="#244239" strokeDasharray="3 5"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 10 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 9 }} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`}/><Tooltip formatter={(value) => [money(Number(value ?? 0)), 'Completed sales']} contentStyle={{ border: '1px solid #315849', borderRadius: 8, background: '#0b1d18', color: '#edf6f0', fontSize: 11 }}/><Bar dataKey="sales" fill="#62b98e" radius={[4, 4, 0, 0]} maxBarSize={28}/></BarChart></ResponsiveContainer></div></article>

      <article className="panel analytics-panel"><div className="admin-panel-heading"><div><span className="admin-section-kicker">MONTH-ON-MONTH</span><h3>Monthly sales comparison</h3><p>Completed order value for the last six months.</p></div></div><div className="analytics-chart-small"><ResponsiveContainer width="100%" height="100%"><BarChart data={months} margin={{ top: 8, right: 6, bottom: 0, left: -17 }}><CartesianGrid vertical={false} stroke="#244239" strokeDasharray="3 5"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 10 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 9 }} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`}/><Tooltip formatter={(value) => [money(Number(value ?? 0)), 'Completed sales']} contentStyle={{ border: '1px solid #315849', borderRadius: 8, background: '#0b1d18', color: '#edf6f0', fontSize: 11 }}/><Bar dataKey="sales" fill="#d3a45f" radius={[4, 4, 0, 0]} maxBarSize={30}/></BarChart></ResponsiveContainer></div></article>

      <article className="panel analytics-panel payment-panel"><div className="admin-panel-heading"><div><span className="admin-section-kicker">COMPLETED ORDERS</span><h3>Payment method mix</h3><p>Payment statuses and methods recorded on served orders.</p></div></div>{payments.length ? <div className="payment-breakdown"><div className="payment-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={payments} dataKey="count" nameKey="method" innerRadius="60%" outerRadius="84%" paddingAngle={3}>{payments.map((payment, index) => <Cell key={payment.method} fill={paymentColors[index % paymentColors.length]} />)}</Pie><Tooltip contentStyle={{ border: '1px solid #244239', borderRadius: 8, background: '#091a16', color: '#edf6f0', fontSize: 11 }} /></PieChart></ResponsiveContainer><div><strong>{payments.reduce((sum, item) => sum + item.count, 0)}</strong><small>orders</small></div></div><div className="payment-legend">{payments.map((payment, index) => <div key={payment.method}><i style={{ background: paymentColors[index % paymentColors.length] }}/><span>{payment.method}</span><strong>{payment.count}</strong></div>)}</div></div> : <div className="analytics-empty">Payment method data will appear after completed orders.</div>}</article>

      <article className="panel analytics-panel dish-rank-panel"><div className="admin-panel-heading"><div><span className="admin-section-kicker">SERVED ORDERS</span><h3>Best and worst selling dishes</h3><p>Ranked by units sold. Dish data comes from completed orders.</p></div></div><div className="dish-rank-columns"><div><h4><TrendingUp size={14}/> Best sellers</h4>{totals.bestDishes.length ? totals.bestDishes.slice(0, 4).map((dish, index) => <div className="dish-rank-item" key={`best-${dish.name}`}><i>{index + 1}</i><span>{dish.name}</span><strong>{dish.quantity}</strong></div>) : <small>No completed dish sales yet.</small>}</div><div><h4><TrendingDown size={14}/> Lowest sellers</h4>{worst.length ? worst.slice(0, 4).map((dish, index) => <div className="dish-rank-item" key={`worst-${dish.name}`}><i>{index + 1}</i><span>{dish.name}</span><strong>{dish.quantity}</strong></div>) : <small>No completed dish sales yet.</small>}</div></div></article>
    </div>
    <div className="analytics-footnote">Gross order value is before discounts and tax. Net collected includes paid demo records only, less recorded refunds. Cancelled and rejected orders are excluded from sales. No real payment or platform data is connected.</div>
  </section>
}
