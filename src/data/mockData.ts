import type { CustomerMenuData, CustomerPricingConfig, KitchenOrder, Restaurant, RestaurantTable } from '../types'
import { actualMenuCatalogue, menuCategories } from './menuCatalogue'

export const restaurants: Restaurant[] = [
  { id: 'rest_001', slug: 'the-golden-fig', name: 'The Golden Fig', location: 'Bandra West, Mumbai', currency: 'INR' },
  { id: 'rest_002', slug: 'little-olive', name: 'Little Olive', location: 'Koregaon Park, Pune', currency: 'INR' },
]

export const customerMenu: CustomerMenuData = { currency: 'INR', categories: menuCategories, items: actualMenuCatalogue }

export const customerPricingConfig: CustomerPricingConfig = {
  discount: { mode: 'none', label: 'Discount' },
  tax: { mode: 'not-configured', label: 'Taxes' },
}

export const activeRestaurant = restaurants[0]

export const restaurantTables: RestaurantTable[] = Array.from({ length: 24 }, (_, index) => {
  const id = String(index + 1).padStart(2, '0')
  return { id, label: `Table ${id}` }
})

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

export const kitchenOrders: KitchenOrder[] = [
  {
    id: 'RF-2085', restaurantSlug: 'the-golden-fig', source: 'qr', tableNumber: '04', orderType: 'Dine-in', receivedAt: minutesAgo(4), status: 'New', paymentStatus: 'Pending', paymentMethod: 'Pay at Counter', subtotal: 1200, discount: 0, tax: 0, total: 1200,
    items: [
      { name: 'Paneer tikka', quantity: 2, customization: 'No onion · medium spice' },
      { name: 'Butter naan', quantity: 3 },
      { name: 'Mango lassi', quantity: 1, customization: 'Less sugar' },
    ], specialInstructions: 'One guest has a sesame allergy. Please use clean tongs.',
  },
  {
    id: 'RF-2084', restaurantSlug: 'the-golden-fig', source: 'zomato', orderType: 'Takeaway', receivedAt: minutesAgo(6), status: 'New', paymentStatus: 'Paid', paymentMethod: 'Online platform (demo)', subtotal: 1110, discount: 0, tax: 0, total: 1110,
    items: [
      { name: 'Hyderabadi chicken biryani', quantity: 1, customization: 'Mild spice' },
      { name: 'Chicken 65', quantity: 1 },
      { name: 'Gulab jamun', quantity: 2 },
    ], specialInstructions: 'Pack raita separately.',
  },
  {
    id: 'RF-2083', restaurantSlug: 'the-golden-fig', source: 'swiggy', orderType: 'Takeaway', receivedAt: minutesAgo(8), status: 'New', paymentStatus: 'Paid', paymentMethod: 'Online platform (demo)', subtotal: 620, discount: 0, tax: 0, total: 620,
    items: [
      { name: 'Masala dosa', quantity: 2, customization: 'Extra crisp' },
      { name: 'Filter coffee', quantity: 2 },
    ],
  },
  {
    id: 'RF-2082', restaurantSlug: 'the-golden-fig', source: 'walk-in', tableNumber: '11', orderType: 'Dine-in', receivedAt: minutesAgo(9), status: 'Accepted', paymentStatus: 'Pending', paymentMethod: 'Pay at Counter', subtotal: 715, discount: 0, tax: 0, total: 715,
    items: [
      { name: 'Dal makhani', quantity: 1 },
      { name: 'Jeera rice', quantity: 1 },
      { name: 'Tandoori roti', quantity: 4 },
    ], specialInstructions: 'Serve all dishes together.', lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(7),
  },
  {
    id: 'RF-2081', restaurantSlug: 'the-golden-fig', source: 'qr', tableNumber: '02', orderType: 'Dine-in', receivedAt: minutesAgo(14), status: 'Preparing', paymentStatus: 'Paid', paymentMethod: 'UPI', subtotal: 635, discount: 0, tax: 0, total: 635,
    items: [
      { name: 'Butter chicken', quantity: 1, customization: 'Extra gravy' },
      { name: 'Garlic naan', quantity: 2 },
    ], specialInstructions: 'Please send the naan as soon as it is ready.', lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(11),
  },
  {
    id: 'RF-2080', restaurantSlug: 'the-golden-fig', source: 'zomato', orderType: 'Takeaway', receivedAt: minutesAgo(17), status: 'Preparing', paymentStatus: 'Paid', paymentMethod: 'Online platform (demo)', subtotal: 515, discount: 0, tax: 0, total: 515,
    items: [
      { name: 'Paneer lababdar', quantity: 1, customization: 'No cream' },
      { name: 'Steamed basmati rice', quantity: 1 },
    ], lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(13),
  },
  {
    id: 'RF-2079', restaurantSlug: 'the-golden-fig', source: 'swiggy', orderType: 'Takeaway', receivedAt: minutesAgo(20), status: 'Preparing', paymentStatus: 'Paid', paymentMethod: 'Online platform (demo)', subtotal: 935, discount: 0, tax: 0, total: 935,
    items: [
      { name: 'Chicken tikka wrap', quantity: 2, customization: 'Mint chutney on side' },
      { name: 'Masala fries', quantity: 1 },
    ], specialInstructions: 'Do not add raw onion.', lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(16),
  },
  {
    id: 'RF-2078', restaurantSlug: 'the-golden-fig', source: 'qr', tableNumber: '06', orderType: 'Dine-in', receivedAt: minutesAgo(23), status: 'Ready', paymentStatus: 'Pending', paymentMethod: 'Pay at Counter', subtotal: 780, discount: 0, tax: 0, total: 780,
    items: [
      { name: 'Veg dum biryani', quantity: 1 },
      { name: 'Paneer tikka', quantity: 1, customization: 'No capsicum' },
    ], lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(2),
  },
  {
    id: 'RF-2077', restaurantSlug: 'the-golden-fig', source: 'walk-in', tableNumber: '09', orderType: 'Dine-in', receivedAt: minutesAgo(36), status: 'Served', paymentStatus: 'Paid', paymentMethod: 'Cash', subtotal: 535, discount: 0, tax: 0, total: 535,
    items: [{ name: 'Palak paneer', quantity: 1 }, { name: 'Butter naan', quantity: 2 }],
    lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(12),
  },
  {
    id: 'RF-2076', restaurantSlug: 'the-golden-fig', source: 'zomato', orderType: 'Takeaway', receivedAt: minutesAgo(28), status: 'Cancelled', paymentStatus: 'Paid', paymentMethod: 'Online platform (demo)', subtotal: 505, discount: 0, tax: 0, total: 505,
    items: [{ name: 'Chicken korma', quantity: 1 }, { name: 'Roomali roti', quantity: 2 }],
    cancellationReason: 'Guest placed this order twice.', cancelledAt: minutesAgo(22), lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(22),
  },
  {
    id: 'RF-2075', restaurantSlug: 'the-golden-fig', source: 'swiggy', orderType: 'Takeaway', receivedAt: minutesAgo(32), status: 'Rejected', paymentStatus: 'Paid', paymentMethod: 'Online platform (demo)', subtotal: 150, discount: 0, tax: 0, total: 150,
    items: [{ name: 'Nut-free dessert box', quantity: 1 }], specialInstructions: 'Please confirm there are no traces of nuts.',
    rejectionReason: 'Unable to verify allergen requirements for this item.', rejectedAt: minutesAgo(29), lastActionBy: 'Kitchen staff (demo)', updatedAt: minutesAgo(29),
  },
]

// Historical completed tickets are part of the same canonical order store as live demo tickets.
// They give analytics a useful time range without maintaining a second transaction dataset.
// Historical sales fixtures retain the prices and names from the original demo menu.
// They are order snapshots, not a second active catalogue; catalogue edits never rewrite history.
const historicalMenu = [
  { id: 'paneer-tikka', name: 'Tandoori paneer tikka', price: 385 },
  { id: 'chicken-tikka', name: 'Murgh malai tikka', price: 445 },
  { id: 'chicken-biryani', name: 'Hyderabadi dum biryani', price: 495 },
  { id: 'paneer-lababdar', name: 'Paneer lababdar', price: 365 },
  { id: 'dal-makhani', name: 'Dal makhani', price: 325 },
  { id: 'garlic-naan', name: 'Tandoori garlic naan', price: 95 },
  { id: 'laccha-paratha', name: 'Laccha paratha', price: 75 },
  { id: 'gulab-jamun', name: 'Warm gulab jamun', price: 165 },
  { id: 'mango-lassi', name: 'Alphonso mango lassi', price: 145 },
  { id: 'masala-chai', name: 'House masala chai', price: 85 },
]
const historicalSources: KitchenOrder['source'][] = ['qr', 'walk-in', 'zomato', 'swiggy']
const historicalPaymentMethods: NonNullable<KitchenOrder['paymentMethod']>[] = ['Cash', 'UPI', 'Card', 'Online platform (demo)']

export const historicalCompletedOrders: KitchenOrder[] = Array.from({ length: 360 }, (_, index) => {
  const daysAgo = Math.floor(index / 2)
  const hour = index % 2 === 0 ? 12 : 19
  const received = new Date()
  received.setDate(received.getDate() - daysAgo)
  received.setHours(hour + (index % 3), (index * 7) % 60, 0, 0)
  const first = historicalMenu[(index * 3) % historicalMenu.length]
  const second = historicalMenu[(index * 5 + 2) % historicalMenu.length]
  const items = [first, second].map((menuItem, itemIndex) => {
    const quantity = 1 + ((index + itemIndex) % 3)
    return { itemId: menuItem.id, name: menuItem.name, quantity, unitPrice: menuItem.price, lineTotal: menuItem.price * quantity }
  })
  const subtotal = items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0)
  const discount = index % 5 === 0 ? Math.round(subtotal * 0.05) : 0
  const source = historicalSources[index % historicalSources.length]
  const completedAt = new Date(received.getTime() + (18 + (index % 24)) * 60_000).toISOString()
  return {
    id: `RF-H${String(index + 1).padStart(4, '0')}`, restaurantSlug: activeRestaurant.slug, demoHistory: true,
    source, tableNumber: source === 'qr' || (source === 'walk-in' && index % 2 === 0) ? String((index % 24) + 1).padStart(2, '0') : undefined,
    orderType: source === 'qr' || source === 'walk-in' ? 'Dine-in' : 'Takeaway', receivedAt: received.toISOString(),
    acceptedAt: new Date(received.getTime() + 2 * 60_000).toISOString(),
    preparationStartedAt: new Date(received.getTime() + 4 * 60_000).toISOString(),
    readyAt: completedAt, servedAt: new Date(received.getTime() + (25 + (index % 24)) * 60_000).toISOString(),
    updatedAt: completedAt, lastActionBy: 'Historical demo record', items, subtotal, discount, tax: 0,
    total: subtotal - discount, paymentMethod: historicalPaymentMethods[index % historicalPaymentMethods.length],
    paymentStatus: index % 7 === 0 ? 'Pending' : 'Paid (demo)', status: 'Served',
  }
})

export const demoFoodCostByItem: Record<string, number> = {
  'paneer-tikka': 145, 'chicken-tikka': 175, 'chicken-biryani': 205, 'paneer-lababdar': 138,
  'dal-makhani': 112, 'garlic-naan': 24, 'laccha-paratha': 20, 'gulab-jamun': 48,
  'rasmalai': 56, 'mango-lassi': 42, 'masala-chai': 18,
}

export const demoFoodCostByName: Record<string, number> = {
  'paneer tikka': 145, 'butter naan': 24, 'hyderabadi chicken biryani': 205, 'chicken 65': 132,
  'dal makhani': 112, 'jeera rice': 48, 'tandoori roti': 18, 'butter chicken': 188,
  'garlic naan': 24, 'paneer lababdar': 138, 'steamed basmati rice': 44, 'chicken tikka wrap': 155,
  'masala fries': 52, 'veg dum biryani': 145, 'palak paneer': 126, 'chicken korma': 171,
  'roomali roti': 20, 'nut-free dessert box': 54, 'gulab jamun': 48, 'filter coffee': 21,
  'masala dosa': 78,
}
export const demoFallbackFoodCostRate = 0.35
export const demoPlatformCommissionRates: Record<'zomato' | 'swiggy', number> = { zomato: 0.18, swiggy: 0.20 }
