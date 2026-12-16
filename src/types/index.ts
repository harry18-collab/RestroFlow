export interface Restaurant {
  id: string
  slug: string
  name: string
  location: string
  currency: string
}

export interface RestaurantTable {
  id: string
  label: string
}

export interface Metric {
  label: string
  value: string
  change: string
  trend: 'up' | 'down'
}

export interface SalesPoint {
  time: string
  sales: number
  orders: number
}

export interface Order {
  id: string
  guest: string
  items: string
  total: string
  status: 'Preparing' | 'Ready' | 'Served'
  time: string
}

export interface DashboardMetric {
  label: string
  value: number
  change: number
  comparison: string
  direction: 'up' | 'down'
}

export interface SalesChartPoint {
  label: string
  sales: number
}

export type SalesPeriod = 'daily' | 'weekly' | 'monthly'

export interface SalesChannel {
  id: 'dine-in' | 'pos' | 'zomato' | 'swiggy'
  name: string
  revenue: number
  orders: number
}

export interface PopularDish {
  id: string
  name: string
  category: string
  quantitySold: number
  revenue: number
}

export interface DashboardOrder {
  id: string
  guest: string
  source: SalesChannel['id']
  tableNumber?: string
  amount: number
  paymentStatus: 'Paid' | 'Pending' | 'Refunded'
  status: 'Preparing' | 'Ready' | 'Completed' | 'Cancelled'
  time: string
}

export type KitchenOrderSource = 'qr' | 'zomato' | 'swiggy' | 'walk-in'
export type KitchenOrderStatus = 'New' | 'Accepted' | 'Preparing' | 'Ready' | 'Served' | 'Rejected' | 'Cancelled'

export interface KitchenOrderItem {
  itemId?: string
  name: string
  quantity: number
  customization?: string
  addons?: MenuAddon[]
  instructions?: string
  unitPrice?: number
  lineTotal?: number
}

export type KitchenPaymentStatus = 'Paid' | 'Paid (demo)' | 'Pending' | 'Unpaid' | 'Refunded'
export type KitchenPaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Pay at Counter' | 'Online payment (demo)' | 'Online platform (demo)'

export interface KitchenOrder {
  id: string
  restaurantSlug?: string
  restaurantName?: string
  sharedWithKitchenDemo?: true
  demoHistory?: true
  source: KitchenOrderSource
  tableNumber?: string
  orderType?: 'Dine-in' | 'Takeaway'
  guestName?: string
  receivedAt: string
  items: KitchenOrderItem[]
  specialInstructions?: string
  subtotal?: number
  discount?: number
  tax?: number
  total?: number
  paymentMethod?: KitchenPaymentMethod
  paymentStatus: KitchenPaymentStatus
  status: KitchenOrderStatus
  lastActionBy?: string
  updatedAt?: string
  rejectionReason?: string
  rejectedAt?: string
  cancellationReason?: string
  cancelledAt?: string
  acceptedAt?: string
  preparationStartedAt?: string
  readyAt?: string
  servedAt?: string
  refundAmount?: number
}

export interface MenuCategory {
  id: string
  name: string
  description: string
}

export interface MenuAddon {
  id: string
  name: string
  price: number
}

export interface CustomerMenuItem {
  id: string
  categoryId: string
  category: string
  name: string
  description: string
  image?: string
  imageUrl?: string
  price: number
  foodType: 'veg' | 'non-veg'
  isVegetarian: boolean
  available: boolean
  isActive: boolean
  popular?: boolean
  addons: MenuAddon[]
}

export interface CustomerMenuData {
  currency: string
  categories: MenuCategory[]
  items: CustomerMenuItem[]
}

export type DemoDiscountConfig =
  | { mode: 'none'; label: string }
  | { mode: 'flat'; label: string; amount: number }
  | { mode: 'percentage'; label: string; ratePercent: number }

export type DemoTaxConfig =
  | { mode: 'not-configured'; label: string }
  | { mode: 'flat'; label: string; amount: number }
  | { mode: 'percentage'; label: string; ratePercent: number }

export interface CustomerPricingConfig {
  discount: DemoDiscountConfig
  tax: DemoTaxConfig
}

export interface CustomerCartLine {
  lineId: string
  itemId: string
  quantity: number
  addonIds: string[]
  instructions: string
}

export interface PricedCustomerCartLine extends CustomerCartLine {
  item: CustomerMenuItem
  selectedAddons: MenuAddon[]
  unitPrice: number
  lineTotal: number
}

export type DemoPaymentMethod = 'counter' | 'online-demo'
export type DemoPaymentStatus = 'Due at counter' | 'Paid (demo)'

export interface CustomerDemoOrder extends KitchenOrder {
  restaurantName: string
  sharedWithKitchenDemo: true
}
