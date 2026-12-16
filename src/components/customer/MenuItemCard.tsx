import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { CustomerMenuItem } from '../../types'
import { formatCurrency } from '../../utils/format'

export function MenuItemCard({ item, quantityInCart, onAdd, canOrder = true }: { item: CustomerMenuItem; quantityInCart: number; onAdd: (item: CustomerMenuItem) => void; canOrder?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false)
  const image = item.image ?? item.imageUrl
  return <article className={`menu-item-card ${item.available ? '' : 'menu-item-unavailable'}`}>
    <div className="menu-item-photo">{image && !imageFailed ? <img src={image} alt={item.name} loading="lazy" onError={() => setImageFailed(true)} /> : <div className="menu-image-fallback"><span>RF</span></div>}{item.popular && <span className="menu-popular-tag">Guest favourite</span>}<span className={`food-mark ${item.foodType === 'veg' ? 'food-mark-veg' : 'food-mark-nonveg'}`} title={item.foodType === 'veg' ? 'Vegetarian' : 'Non-vegetarian'} aria-label={item.foodType === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}><i /></span>{!item.available && <div className="sold-out-overlay"><span>Sold out</span></div>}</div>
    <div className="menu-item-copy"><div className="menu-item-title-row"><h3>{item.name}</h3>{quantityInCart > 0 && <span className="in-cart-count">{quantityInCart} in order</span>}</div><p>{item.description}</p><div className="menu-item-bottom"><strong className="menu-item-price">{formatCurrency(item.price)}</strong>{item.available && canOrder ? <button className="menu-add-button" type="button" onClick={() => onAdd(item)}><Plus size={15} /> Add</button> : <span className="sold-out-label">{canOrder ? 'Currently unavailable' : 'Ordering paused'}</span>}</div></div>
  </article>
}
