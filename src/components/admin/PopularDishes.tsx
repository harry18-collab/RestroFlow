import { ArrowUpRight, Utensils } from 'lucide-react'
import type { KitchenOrder } from '../../types'
import { reportTotals } from '../../utils/analytics'
import { formatCurrency } from '../../utils/format'

export function PopularDishes({ orders }: { orders: KitchenOrder[] }) {
  const popularDishes = reportTotals(orders).bestDishes
  return <section className="panel admin-dishes-panel" aria-labelledby="popular-dishes-title">
    <div className="admin-panel-heading"><div><span className="admin-section-kicker">MENU HIGHLIGHTS</span><h2 id="popular-dishes-title">Popular dishes</h2><p>Top-selling items today</p></div><span className="dish-date-pill">TODAY</span></div>
    {popularDishes.length === 0 ? <div className="admin-empty-list"><Utensils size={18} /><strong>No completed dish sales yet</strong><span>Served orders will appear here.</span></div> : <div className="popular-dish-list">{popularDishes.map((dish, index) => <article className="popular-dish-row" key={dish.name}>
      <span className={`dish-rank dish-rank-${index + 1}`}>{String(index + 1).padStart(2, '0')}</span><span className="dish-thumbnail"><Utensils size={16} strokeWidth={1.7} /></span><div className="dish-main"><strong>{dish.name}</strong><small>Completed order sales</small></div><div className="dish-sales"><strong>{dish.quantity}<small> sold</small></strong><span>{formatCurrency(dish.revenue)}</span></div><ArrowUpRight size={14} className="dish-trend" />
    </article>)}</div>}
    <div className="dishes-panel-foot"><span>Ranked by quantity · served orders only</span><span className="dish-foot-indicator"><i /> Demo data</span></div>
  </section>
}
