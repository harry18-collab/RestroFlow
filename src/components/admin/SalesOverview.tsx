import { useMemo, useState } from 'react'
import type { KitchenOrder } from '../../types'
import { ArrowDownRight, CalendarDays } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SalesChartPoint, SalesPeriod } from '../../types'
import { dailySeries, monthlyComparison } from '../../utils/analytics'
import { formatCurrency } from '../../utils/format'

const periods: { id: SalesPeriod; label: string; range: string }[] = [
  { id: 'daily', label: 'Daily', range: 'Today' },
  { id: 'weekly', label: 'Weekly', range: 'Last 7 days' },
  { id: 'monthly', label: 'Monthly', range: 'This month' },
]

const chartCopy: Record<SalesPeriod, { title: string; comparison: string }> = {
  daily: { title: 'Today’s completed sales', comparison: 'completed orders only' },
  weekly: { title: '7-day sales trend', comparison: 'completed orders only' },
  monthly: { title: 'Month-on-month sales', comparison: 'last six months' },
}

function formatAxisValue(value: number) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)}L`
  if (value >= 1000) return `₹${Math.round(value / 1000)}k`
  return `₹${value}`
}

export function SalesOverview({ orders }: { orders: KitchenOrder[] }) {
  const [period, setPeriod] = useState<SalesPeriod>('daily')
  const data: SalesChartPoint[] = period === 'daily' ? dailySeries(orders, 1) : period === 'weekly' ? dailySeries(orders, 7) : monthlyComparison(orders).map(({ month, sales }) => ({ label: month, sales }))
  const details = chartCopy[period]
  const total = useMemo(() => data.reduce((sum, point) => sum + point.sales, 0), [data])

  return <section className="panel admin-sales-panel" aria-labelledby="sales-chart-title">
    <div className="admin-panel-heading sales-panel-heading">
      <div><span className="admin-section-kicker">REVENUE</span><h2 id="sales-chart-title">Sales performance</h2><p>Keep an eye on how your restaurant is doing.</p></div>
      <div className="admin-date-range" aria-label="Select sales date range">
        {periods.map(({ id, label }) => <button key={id} type="button" aria-pressed={period === id} className={period === id ? 'range-option range-option-active' : 'range-option'} onClick={() => setPeriod(id)}>{label}</button>)}
      </div>
    </div>
    <div className="admin-chart-summary"><div><span className="admin-chart-label">{details.title}</span><strong>{formatCurrency(total)}</strong></div><div className="admin-chart-change"><small>{details.comparison}</small></div><div className="admin-period-note"><CalendarDays size={14} /> {periods.find((item) => item.id === period)?.range}</div></div>
    <div className="admin-chart-wrap">
      {data.length === 0 ? <div className="admin-empty-chart"><span>No sales recorded for this period.</span></div> : <ResponsiveContainer width="100%" height="100%">
        {period === 'daily' ? <BarChart data={data} margin={{ top: 12, right: 8, left: -12, bottom: 0 }} barCategoryGap="35%">
          <CartesianGrid vertical={false} stroke="#244239" strokeDasharray="3 5" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 10 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 10 }} tickFormatter={formatAxisValue} />
          <Tooltip formatter={(value) => [formatCurrency(Number(value ?? 0)), 'Sales']} labelStyle={{ color: '#edf6f0', fontWeight: 600 }} contentStyle={{ border: '1px solid #244239', borderRadius: 10, background: '#091a16', color: '#edf6f0', fontSize: 12 }} />
          <Bar dataKey="sales" fill="#a7f3d0" radius={[5, 5, 0, 0]} maxBarSize={34} />
        </BarChart> : <AreaChart data={data} margin={{ top: 12, right: 8, left: -12, bottom: 0 }}>
          <defs><linearGradient id="adminSalesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#08745c" stopOpacity={0.45} /><stop offset="95%" stopColor="#08745c" stopOpacity={0.01} /></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="#244239" strokeDasharray="3 5" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 10 }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9cb5a8', fontSize: 10 }} tickFormatter={formatAxisValue} />
          <Tooltip formatter={(value) => [formatCurrency(Number(value ?? 0)), 'Sales']} labelStyle={{ color: '#edf6f0', fontWeight: 600 }} contentStyle={{ border: '1px solid #244239', borderRadius: 10, background: '#091a16', color: '#edf6f0', fontSize: 12 }} />
          {period === 'weekly' ? <Line type="monotone" dataKey="sales" stroke="#a7f3d0" strokeWidth={2.5} dot={{ r: 3, fill: '#a7f3d0', stroke: '#10241f', strokeWidth: 2 }} activeDot={{ r: 5, fill: '#a7f3d0', stroke: '#10241f', strokeWidth: 3 }} /> : <Area type="monotone" dataKey="sales" stroke="#a7f3d0" strokeWidth={2.5} fill="url(#adminSalesFill)" activeDot={{ r: 5, fill: '#a7f3d0', stroke: '#10241f', strokeWidth: 3 }} />}
        </AreaChart>}
      </ResponsiveContainer>}
    </div>
    <div className="admin-chart-foot"><span><i className="admin-legend-dot" /> Completed sales</span><span>Central demo order data <ArrowDownRight size={13} className="chart-foot-arrow" /></span></div>
  </section>
}
