import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { customerPricingConfig } from '../../data/mockData'
import type { CustomerPricingConfig, PricedCustomerCartLine } from '../../types'
import { formatCurrency } from '../../utils/format'

interface CartPanelProps {
  tableId: string
  lines: PricedCustomerCartLine[]
  subtotal: number
  discount: number
  tax: number
  total: number
  itemCount: number
  pricing?: CustomerPricingConfig
  onQuantity: (lineId: string, quantity: number) => void
  onRemove: (lineId: string) => void
  onEdit: (line: PricedCustomerCartLine) => void
  onCheckout: () => void
  onBrowse: () => void
  className?: string
}

export function CartPanel({ tableId, lines, subtotal, discount, tax, total, itemCount, pricing = customerPricingConfig, onQuantity, onRemove, onEdit, onCheckout, onBrowse, className = '' }: CartPanelProps) {
  return <section className={`customer-cart-panel ${className}`} aria-label="Your order">
    <div className="cart-panel-heading"><div><span className="cart-heading-icon"><ShoppingBag size={16} /></span><div><h2>Your order</h2><small>{itemCount} {itemCount === 1 ? 'item' : 'items'}</small></div></div><span className="cart-table-label">DINE IN · TABLE {tableId}</span></div>
    {lines.length === 0 ? <div className="cart-empty"><span className="cart-empty-illustration"><ShoppingBag size={22} /></span><strong>Your order is waiting</strong><p>Add something delicious to get started.</p><button type="button" onClick={onBrowse}>Explore the menu</button></div> : <>
      <div className="cart-lines">{lines.map((line) => <article className="cart-line" key={line.lineId}><div className="cart-line-top"><div><strong>{line.item.name}</strong><span>{formatCurrency(line.unitPrice)} each</span></div><button type="button" className="cart-remove-button" onClick={() => onRemove(line.lineId)} aria-label={`Remove ${line.item.name}`}><Trash2 size={14} /></button></div>{(line.selectedAddons.length > 0 || line.instructions) && <div className="cart-line-options">{line.selectedAddons.map((addon) => <span key={addon.id}>+ {addon.name}</span>)}{line.instructions && <span>Note: {line.instructions}</span>}</div>}<div className="cart-line-bottom"><div className="cart-quantity-stepper"><button type="button" onClick={() => onQuantity(line.lineId, line.quantity - 1)} aria-label={`Decrease ${line.item.name} quantity`}><Minus size={12} /></button><strong>{line.quantity}</strong><button type="button" onClick={() => onQuantity(line.lineId, line.quantity + 1)} aria-label={`Increase ${line.item.name} quantity`}><Plus size={12} /></button></div><button type="button" className="cart-edit-button" onClick={() => onEdit(line)}>Edit</button><strong className="cart-line-total">{formatCurrency(line.lineTotal)}</strong></div></article>)}</div>
      <button type="button" className="cart-add-more" onClick={onBrowse}><Plus size={14} /> Add another dish</button>
      <div className="cart-price-breakdown"><div><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></div><div><span>{pricing.discount.label} <small>{pricing.discount.mode === 'none' ? 'No offer applied' : 'Demo offer'}</small></span><strong>{formatCurrency(discount)}</strong></div><div><span>{pricing.tax.label} <small>{pricing.tax.mode === 'not-configured' ? 'Not configured' : 'Demo estimate'}</small></span><strong>{pricing.tax.mode === 'not-configured' ? '—' : formatCurrency(tax)}</strong></div></div>
      <div className="cart-payable"><span>Payable amount</span><strong>{formatCurrency(total)}</strong></div>
      {pricing.tax.mode === 'not-configured' && <p className="cart-tax-note">Taxes are not configured in this demo, so no GST rate is assumed.</p>}
      <button type="button" className="cart-checkout-button" onClick={onCheckout}>Continue to checkout <span>·</span> {formatCurrency(total)}</button>
      <div className="cart-demo-note">Demo only · Appears on the local Kitchen board</div>
    </>}
  </section>
}
