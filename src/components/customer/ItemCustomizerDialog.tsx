import { useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import type { CustomerMenuItem } from '../../types'
import { formatCurrency } from '../../utils/format'

interface ItemCustomizerDialogProps {
  item: CustomerMenuItem
  quantity: number
  addonIds: string[]
  instructions: string
  editing: boolean
  onClose: () => void
  onSave: (selection: { quantity: number; addonIds: string[]; instructions: string }) => void
}

export function ItemCustomizerDialog({ item, quantity: initialQuantity, addonIds: initialAddonIds, instructions: initialInstructions, editing, onClose, onSave }: ItemCustomizerDialogProps) {
  const [quantity, setQuantity] = useState(initialQuantity)
  const [addonIds, setAddonIds] = useState(initialAddonIds)
  const [instructions, setInstructions] = useState(initialInstructions)
  const [imageFailed, setImageFailed] = useState(false)
  const image = item.image ?? item.imageUrl
  const selectedAddons = item.addons.filter((addon) => addonIds.includes(addon.id))
  const unitPrice = item.price + selectedAddons.reduce((sum, addon) => sum + addon.price, 0)

  function toggleAddon(id: string) {
    setAddonIds((current) => current.includes(id) ? current.filter((addonId) => addonId !== id) : [...current, id])
  }

  return <div className="customer-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }} onKeyDown={(event) => { if (event.key === 'Escape') onClose() }}><section className="customer-customizer" role="dialog" aria-modal="true" aria-labelledby="customizer-title">
    <button className="customer-modal-close" type="button" onClick={onClose} aria-label="Close customisation"><X size={18} /></button>
    <div className="customizer-photo">{image && !imageFailed ? <img src={image} alt="" onError={() => setImageFailed(true)} /> : <div className="menu-image-fallback"><span>RF</span></div>}<span className={`food-mark ${item.foodType === 'veg' ? 'food-mark-veg' : 'food-mark-nonveg'}`}><i /></span></div>
    <div className="customizer-body"><div className="customizer-title-row"><div><h2 id="customizer-title">{item.name}</h2><p>{item.description}</p></div><strong>{formatCurrency(item.price)}</strong></div>
      {item.addons.length > 0 && <div className="customizer-section"><div className="customizer-section-title"><span>Add a little extra</span><small>OPTIONAL</small></div>{item.addons.map((addon) => <label className="addon-option" key={addon.id}><span><strong>{addon.name}</strong><small>{addon.price === 0 ? 'No extra charge' : `+ ${formatCurrency(addon.price)}`}</small></span><input type="checkbox" checked={addonIds.includes(addon.id)} onChange={() => toggleAddon(addon.id)} /></label>)}</div>}
      <label className="customizer-notes-label" htmlFor="item-cooking-notes">Cooking instructions <span>OPTIONAL</span></label><textarea id="item-cooking-notes" className="customizer-notes" value={instructions} maxLength={180} onChange={(event) => setInstructions(event.target.value)} placeholder="e.g. Mild spice, sauce on the side" />
      <div className="customizer-bottom"><div className="quantity-stepper"><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))}><Minus size={15} /></button><strong>{quantity}</strong><button type="button" aria-label="Increase quantity" disabled={quantity >= 99} onClick={() => setQuantity((current) => Math.min(99, current + 1))}><Plus size={15} /></button></div><button type="button" className="add-customized-button" onClick={() => onSave({ quantity, addonIds, instructions })}><span>{editing ? 'Save changes' : 'Add to order'}</span><strong>{formatCurrency(unitPrice * quantity)}</strong></button></div>
    </div>
  </section></div>
}
