import { demoFallbackFoodCostRate, demoFoodCostByItem, demoFoodCostByName, demoPlatformCommissionRates } from '../data/mockData'
import type { KitchenOrder, KitchenOrderSource } from '../types'

export type AnalyticsChannel = 'dine-in' | 'pos' | 'zomato' | 'swiggy'
export const channelNames: Record<AnalyticsChannel, string> = {
  'dine-in': 'QR / Dine-in', pos: 'Walk-in / POS', zomato: 'Zomato', swiggy: 'Swiggy',
}
export const channelForSource = (source: KitchenOrderSource): AnalyticsChannel => source === 'qr' ? 'dine-in' : source === 'walk-in' ? 'pos' : source
export const completedOrders = (orders: KitchenOrder[]) => orders.filter((order) => order.status === 'Served')
const orderValue = (order: KitchenOrder) => order.total ?? Math.max(0, (order.subtotal ?? order.items.reduce((sum, item) => sum + (item.lineTotal ?? (item.unitPrice ?? 0) * item.quantity), 0)) - (order.discount ?? 0) + (order.tax ?? 0))
const paid = (order: KitchenOrder) => order.paymentStatus === 'Paid' || order.paymentStatus === 'Paid (demo)' || order.paymentStatus === 'Refunded'

export function reportTotals(orders: KitchenOrder[]) {
  const completed = completedOrders(orders)
  const grossOrderValue = completed.reduce((sum, order) => sum + (order.subtotal ?? orderValue(order) + (order.discount ?? 0) - (order.tax ?? 0)), 0)
  const discounts = completed.reduce((sum, order) => sum + (order.discount ?? 0), 0)
  const tax = completed.reduce((sum, order) => sum + (order.tax ?? 0), 0)
  const refunds = orders.reduce((sum, order) => sum + (order.refundAmount ?? 0), 0)
  const netSales = grossOrderValue - discounts + tax
  const netCollected = orders.reduce((sum, order) => sum + (paid(order) ? orderValue(order) : 0), 0) - refunds
  const commission = completed.reduce((sum, order) => sum + (order.source === 'zomato' || order.source === 'swiggy' ? orderValue(order) * demoPlatformCommissionRates[order.source] : 0), 0)
  const foodCost = completed.reduce((sum, order) => {
    const orderQuantity = order.items.reduce((quantity, item) => quantity + item.quantity, 0) || 1
    return sum + order.items.reduce((itemSum, item) => {
      const knownUnitCost = demoFoodCostByItem[item.itemId ?? ''] ?? demoFoodCostByName[item.name.toLocaleLowerCase()]
      const estimatedRevenue = item.lineTotal ?? ((item.unitPrice ?? (order.subtotal ?? orderValue(order)) / orderQuantity) * item.quantity)
      return itemSum + (knownUnitCost ?? estimatedRevenue / Math.max(1, item.quantity) * demoFallbackFoodCostRate) * item.quantity
    }, 0)
  }, 0)
  const estimatedProfit = netSales - foodCost - commission
  const dishTotals = new Map<string, { name: string; quantity: number; revenue: number }>()
  completed.forEach((order) => order.items.forEach((item) => {
    const key = item.itemId ?? item.name.toLocaleLowerCase()
    const value = dishTotals.get(key) ?? { name: item.name, quantity: 0, revenue: 0 }
    value.quantity += item.quantity
    value.revenue += item.lineTotal ?? (item.unitPrice ?? 0) * item.quantity
    dishTotals.set(key, value)
  }))
  return { completed, grossOrderValue, discounts, tax, refunds, netSales, netCollected, commission, foodCost, estimatedProfit, averageOrderValue: completed.length ? netSales / completed.length : 0,
    bestDishes: [...dishTotals.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5), worstDishes: [...dishTotals.values()].sort((a, b) => a.quantity - b.quantity).slice(0, 5) }
}

export function completedInRange(orders: KitchenOrder[], start: Date, end: Date) {
  return completedOrders(orders).filter((order) => { const date = new Date(order.servedAt ?? order.updatedAt ?? order.receivedAt); return date >= start && date < end })
}

const completionDate = (order: KitchenOrder) => new Date(order.servedAt ?? order.updatedAt ?? order.receivedAt)

export function dailySeries(orders: KitchenOrder[], days: number) {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today); date.setDate(date.getDate() - (days - index - 1))
    const end = new Date(date); end.setDate(end.getDate() + 1)
    const rows = completedInRange(orders, date, end)
    return { label: days <= 1 ? 'Today' : date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }), sales: rows.reduce((sum, order) => sum + orderValue(order), 0), orders: rows.length }
  })
}

export function channelBreakdown(orders: KitchenOrder[]) {
  return (Object.keys(channelNames) as AnalyticsChannel[]).map((channel) => {
    const rows = completedOrders(orders).filter((order) => channelForSource(order.source) === channel)
    return { id: channel, name: channelNames[channel], revenue: rows.reduce((sum, order) => sum + orderValue(order), 0), orders: rows.length }
  })
}

export function salesHeatmap(orders: KitchenOrder[]) {
  const grid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0))
  completedOrders(orders).forEach((order) => { const date = completionDate(order); grid[date.getDay()][date.getHours()] += orderValue(order) })
  return grid
}

export function weekdayComparison(orders: KitchenOrder[]) {
  return Array.from({ length: 7 }, (_, day) => {
    const rows = completedOrders(orders).filter((order) => completionDate(order).getDay() === day)
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day], sales: rows.reduce((sum, order) => sum + orderValue(order), 0), orders: rows.length }
  })
}

export function monthlyComparison(orders: KitchenOrder[]) {
  const current = new Date(); current.setDate(1); current.setHours(0, 0, 0, 0)
  return Array.from({ length: 6 }, (_, index) => {
    const start = new Date(current); start.setMonth(start.getMonth() - (5 - index))
    const end = new Date(start); end.setMonth(end.getMonth() + 1)
    const rows = completedInRange(orders, start, end)
    return { month: start.toLocaleDateString('en-IN', { month: 'short' }), sales: rows.reduce((sum, order) => sum + orderValue(order), 0), orders: rows.length }
  })
}

export function paymentBreakdown(orders: KitchenOrder[]) {
  const values = new Map<string, number>()
  completedOrders(orders).forEach((order) => { const method = order.paymentMethod ?? 'Unspecified'; values.set(method, (values.get(method) ?? 0) + 1) })
  return [...values].map(([method, count]) => ({ method, count }))
}

export function performanceRates(orders: KitchenOrder[]) {
  const total = orders.length || 1
  const cancelled = orders.filter((order) => order.status === 'Cancelled').length
  const rejected = orders.filter((order) => order.status === 'Rejected').length
  const prep = completedOrders(orders).flatMap((order) => {
    if (!order.preparationStartedAt || !order.readyAt) return []
    return [(Date.parse(order.readyAt) - Date.parse(order.preparationStartedAt)) / 60_000]
  }).filter((minutes) => minutes >= 0)
  return { cancellationRate: cancelled / total * 100, rejectionRate: rejected / total * 100, averagePrepMinutes: prep.length ? prep.reduce((sum, minutes) => sum + minutes, 0) / prep.length : null }
}
