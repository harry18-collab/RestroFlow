import { ArrowLeft, Check, CircleHelp, CreditCard, ShieldCheck, Wallet } from 'lucide-react'
import { useState } from 'react'
import type { DemoPaymentMethod, PricedCustomerCartLine } from '../../types'
import { formatCurrency } from '../../utils/format'

interface CustomerCheckoutProps {
  restaurantName: string
  tableId: string
  lines: PricedCustomerCartLine[]
  subtotal: number
  discount: number
  tax: number
  total: number
  taxConfigured: boolean
  onBack: () => void
  onPlaceOrder: (method: DemoPaymentMethod) => void
}

export function CustomerCheckout({ restaurantName, tableId, lines, subtotal, discount, tax, total, taxConfigured, onBack, onPlaceOrder }: CustomerCheckoutProps) {
  const [paymentMethod, setPaymentMethod] = useState<DemoPaymentMethod>('counter')
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)

  return <main className="customer-checkout-page"><button className="checkout-back-button" type="button" onClick={onBack}><ArrowLeft size={15} /> Back to menu</button><div className="checkout-heading"><span className="checkout-kicker">A FEW LAST DETAILS</span><h1>Review your order</h1><p>Everything look good? We'll save this as a demo order for the table.</p></div>
    <div className="checkout-layout"><section className="checkout-main-column"><section className="checkout-info-card"><div className="checkout-card-heading"><span className="checkout-step-number">01</span><div><h2>Dining details</h2><p>We’ll keep the order with your table.</p></div></div><div className="checkout-restaurant-row"><span className="checkout-restaurant-initial">{restaurantName.slice(0, 1)}</span><span><strong>{restaurantName}</strong><small>Dine-in order</small></span><span className="checkout-table-badge">Table {tableId}</span></div></section>
      <section className="checkout-info-card"><div className="checkout-card-heading"><span className="checkout-step-number">02</span><div><h2>How would you like to pay?</h2><p>Choose a demo payment option.</p></div></div><div className="payment-methods"><button className={`payment-method-card ${paymentMethod === 'counter' ? 'payment-method-selected' : ''}`} type="button" aria-pressed={paymentMethod === 'counter'} onClick={() => setPaymentMethod('counter')}><span className="payment-method-icon"><Wallet size={18} /></span><span><strong>Pay at Counter</strong><small>Settle your bill with the team</small></span><span className="payment-method-radio">{paymentMethod === 'counter' && <i />}</span></button><button className={`payment-method-card ${paymentMethod === 'online-demo' ? 'payment-method-selected' : ''}`} type="button" aria-pressed={paymentMethod === 'online-demo'} onClick={() => setPaymentMethod('online-demo')}><span className="payment-method-icon payment-online-icon"><CreditCard size={18} /></span><span><strong>Online payment <em>SIMULATED</em></strong><small>No gateway · no real money collected</small></span><span className="payment-method-radio">{paymentMethod === 'online-demo' && <i />}</span></button></div><div className="checkout-demo-notice"><CircleHelp size={16} /><p><strong>Prototype checkout.</strong> This order appears on the in-app Kitchen and POS demo boards in this session. No external restaurant service is contacted.</p></div></section></section>
      <aside className="checkout-summary-card"><div className="checkout-summary-heading"><div><span className="checkout-step-number">03</span><h2>Order summary</h2></div><span>{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div><div className="checkout-lines">{lines.map((line) => <div className="checkout-line" key={line.lineId}><div><strong><span>{line.quantity} ×</span> {line.item.name}</strong>{line.selectedAddons.map((addon) => <small key={addon.id}>+ {addon.name}</small>)}{line.instructions && <small>Note: {line.instructions}</small>}</div><span>{formatCurrency(line.lineTotal)}</span></div>)}</div><div className="checkout-totals"><div><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></div><div><span>Discount</span><strong>{formatCurrency(discount)}</strong></div><div><span>Taxes</span><strong>{taxConfigured ? formatCurrency(tax) : 'Not configured'}</strong></div><div className="checkout-total"><span>Payable amount</span><strong>{formatCurrency(total)}</strong></div></div><button className="checkout-place-button" type="button" onClick={() => onPlaceOrder(paymentMethod)}>{paymentMethod === 'counter' ? <><Check size={16} /> Place demo order</> : <><ShieldCheck size={16} /> Simulate online payment</>}</button><p className="checkout-secure-note"><ShieldCheck size={13} /> Demo only — no actual payment processing</p></aside></div>
  </main>
}
