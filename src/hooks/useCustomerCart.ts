import { useMemo, useState } from 'react'
import { customerPricingConfig } from '../data/mockData'
import type { CustomerCartLine, CustomerMenuItem, CustomerPricingConfig, PricedCustomerCartLine } from '../types'

function makeLineId() {
  return globalThis.crypto?.randomUUID?.() ?? `cart-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function roundMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

function getDiscount(subtotal: number, config: CustomerPricingConfig['discount']) {
  if (config.mode === 'flat') return Math.min(subtotal, Math.max(0, config.amount))
  if (config.mode === 'percentage') return roundMoney(subtotal * Math.min(100, Math.max(0, config.ratePercent)) / 100)
  return 0
}

function getTax(taxableAmount: number, config: CustomerPricingConfig['tax']) {
  if (config.mode === 'flat') return Math.max(0, config.amount)
  if (config.mode === 'percentage') return roundMoney(taxableAmount * Math.min(100, Math.max(0, config.ratePercent)) / 100)
  return 0
}

export function useCustomerCart(menuItems: CustomerMenuItem[], pricingConfig: CustomerPricingConfig = customerPricingConfig) {
  const [lines, setLines] = useState<CustomerCartLine[]>([])

  const pricedLines = useMemo<PricedCustomerCartLine[]>(() => lines.flatMap((line) => {
    const item = menuItems.find((menuItem) => menuItem.id === line.itemId)
    if (!item) return []
    const selectedAddons = item.addons.filter((addon) => line.addonIds.includes(addon.id))
    const unitPrice = item.price + selectedAddons.reduce((sum, addon) => sum + addon.price, 0)
    return [{ ...line, item, selectedAddons, unitPrice, lineTotal: unitPrice * line.quantity }]
  }), [lines, menuItems])

  const subtotal = useMemo(() => pricedLines.reduce((sum, line) => sum + line.lineTotal, 0), [pricedLines])
  const discount = getDiscount(subtotal, pricingConfig.discount)
  const tax = getTax(Math.max(0, subtotal - discount), pricingConfig.tax)
  const total = roundMoney(Math.max(0, subtotal - discount) + tax)
  const itemCount = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines])

  function saveItem(selection: Omit<CustomerCartLine, 'lineId'>, lineId?: string) {
    const quantity = Math.max(1, Math.min(99, Math.floor(selection.quantity)))
    const cleanSelection = { ...selection, quantity, addonIds: [...new Set(selection.addonIds)].sort(), instructions: selection.instructions.trim() }
    if (lineId) {
      setLines((current) => current.map((line) => line.lineId === lineId ? { ...cleanSelection, lineId } : line))
      return
    }
    setLines((current) => {
      const matching = current.find((line) => line.itemId === cleanSelection.itemId
        && line.instructions === cleanSelection.instructions
        && line.addonIds.slice().sort().join('|') === cleanSelection.addonIds.join('|'))
      if (matching) return current.map((line) => line.lineId === matching.lineId ? { ...line, quantity: Math.min(99, line.quantity + cleanSelection.quantity) } : line)
      return [...current, { ...cleanSelection, lineId: makeLineId() }]
    })
  }

  function updateQuantity(lineId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(lineId)
      return
    }
    setLines((current) => current.map((line) => line.lineId === lineId ? { ...line, quantity: Math.min(99, Math.floor(quantity)) } : line))
  }

  function removeItem(lineId: string) {
    setLines((current) => current.filter((line) => line.lineId !== lineId))
  }

  function clearCart() {
    setLines([])
  }

  return { lines: pricedLines, itemCount, subtotal, discount, tax, total, saveItem, updateQuantity, removeItem, clearCart }
}
