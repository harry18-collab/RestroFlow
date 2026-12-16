import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { historicalCompletedOrders, kitchenOrders } from '../data/mockData'
import type { CustomerDemoOrder, KitchenOrder, KitchenOrderStatus } from '../types'

const allowedTransitions: Record<KitchenOrderStatus, KitchenOrderStatus[]> = {
  New: ['Accepted', 'Rejected', 'Cancelled'],
  Accepted: ['Preparing', 'Cancelled'],
  Preparing: ['Ready', 'Cancelled'],
  Ready: ['Served', 'Cancelled'],
  Served: [],
  Rejected: [],
  Cancelled: [],
}

export type NewRestaurantOrder = Omit<KitchenOrder, 'id' | 'receivedAt' | 'status' | 'updatedAt' | 'lastActionBy'> & {
  receivedAt?: string
  status?: KitchenOrderStatus
  lastActionBy?: string
}

type NewCustomerOrder = Omit<CustomerDemoOrder, 'id' | 'status' | 'sharedWithKitchenDemo' | 'source' | 'orderType' | 'lastActionBy' | 'updatedAt' | 'guestName'>

interface OrderStoreValue {
  orders: KitchenOrder[]
  createOrder: (input: NewRestaurantOrder, submissionKey?: string) => KitchenOrder
  createCustomerOrder: (input: NewCustomerOrder, submissionKey?: string) => CustomerDemoOrder
  transitionOrder: (id: string, status: KitchenOrderStatus, reason?: string) => boolean
  findOrder: (id: string) => KitchenOrder | undefined
  findCustomerOrder: (id: string) => CustomerDemoOrder | undefined
  resetDemoData: () => void
}

const OrderStoreContext = createContext<OrderStoreValue | null>(null)
let idSequence = 0

function cloneSeedOrders() {
  return [...kitchenOrders, ...historicalCompletedOrders].map((order) => ({ ...order, items: order.items.map((item) => ({ ...item, addons: item.addons?.map((addon) => ({ ...addon })) })) }))
}

function buildUniqueOrderId(existing: KitchenOrder[]) {
  let id: string
  do {
    idSequence += 1
    id = `RF-${Date.now().toString(36).toUpperCase()}-${idSequence.toString().padStart(3, '0')}`
  } while (existing.some((order) => order.id === id))
  return id
}

export function OrderStoreProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<KitchenOrder[]>(cloneSeedOrders)
  const ordersRef = useRef(orders)
  const creationKeys = useRef(new Map<string, string>())

  const createOrder = useCallback((input: NewRestaurantOrder, submissionKey?: string) => {
    const existingId = submissionKey ? creationKeys.current.get(submissionKey) : undefined
    const existingOrder = existingId ? ordersRef.current.find((order) => order.id === existingId) : undefined
    if (existingOrder) return existingOrder

    const receivedAt = input.receivedAt ?? new Date().toISOString()
    const order: KitchenOrder = {
      ...input,
      id: buildUniqueOrderId(ordersRef.current),
      receivedAt,
      status: input.status ?? 'New',
      updatedAt: receivedAt,
      lastActionBy: input.lastActionBy ?? 'POS staff (demo)',
    }
    const next = [...ordersRef.current, order]
    ordersRef.current = next
    setOrders(next)
    if (submissionKey) creationKeys.current.set(submissionKey, order.id)
    return order
  }, [])

  const createCustomerOrder = useCallback((input: NewCustomerOrder, submissionKey?: string) => {
    const existingId = submissionKey ? creationKeys.current.get(submissionKey) : undefined
    const existingCustomerOrder = existingId ? ordersRef.current.find((order) => order.id === existingId && order.sharedWithKitchenDemo) as CustomerDemoOrder | undefined : undefined
    if (existingCustomerOrder) return existingCustomerOrder

    const id = buildUniqueOrderId(ordersRef.current)
    const receivedAt = input.receivedAt ?? new Date().toISOString()
    const order: CustomerDemoOrder = {
      ...input,
      id,
      restaurantSlug: input.restaurantSlug,
      restaurantName: input.restaurantName,
      source: 'qr',
      tableNumber: input.tableNumber,
      orderType: 'Dine-in',
      guestName: 'QR guest',
      receivedAt,
      status: 'New',
      sharedWithKitchenDemo: true,
      lastActionBy: 'Guest QR (demo)',
      updatedAt: receivedAt,
    }
    const nextOrders = [...ordersRef.current, order]
    ordersRef.current = nextOrders
    setOrders(nextOrders)
    if (submissionKey) creationKeys.current.set(submissionKey, id)
    return order
  }, [])

  const transitionOrder = useCallback((id: string, status: KitchenOrderStatus, reason?: string) => {
    const current = ordersRef.current.find((order) => order.id === id)
    if (!current || !allowedTransitions[current.status].includes(status)) return false
    const cleanReason = reason?.trim()
    if ((status === 'Rejected' || status === 'Cancelled') && !cleanReason) return false

    const now = new Date().toISOString()
    const nextOrder: KitchenOrder = {
      ...current,
      status,
      updatedAt: now,
      lastActionBy: 'Kitchen staff (demo)',
      ...(status === 'Rejected' ? { rejectionReason: cleanReason, rejectedAt: now } : {}),
      ...(status === 'Cancelled' ? { cancellationReason: cleanReason, cancelledAt: now } : {}),
      ...(status === 'Accepted' ? { acceptedAt: now } : {}),
      ...(status === 'Preparing' ? { preparationStartedAt: now } : {}),
      ...(status === 'Ready' ? { readyAt: now } : {}),
      ...(status === 'Served' ? { servedAt: now } : {}),
    }
    const nextOrders = ordersRef.current.map((order) => order.id === id ? nextOrder : order)
    ordersRef.current = nextOrders
    setOrders(nextOrders)
    return true
  }, [])

  const findOrder = useCallback((id: string) => ordersRef.current.find((order) => order.id === id), [])
  const findCustomerOrder = useCallback((id: string) => {
    const order = ordersRef.current.find((candidate) => candidate.id === id && candidate.sharedWithKitchenDemo)
    return order as CustomerDemoOrder | undefined
  }, [])
  const resetDemoData = useCallback(() => {
    const seed = cloneSeedOrders()
    ordersRef.current = seed
    creationKeys.current.clear()
    idSequence = 0
    setOrders(seed)
  }, [])
  const value = useMemo(() => ({ orders, createOrder, createCustomerOrder, transitionOrder, findOrder, findCustomerOrder, resetDemoData }), [orders, createOrder, createCustomerOrder, transitionOrder, findOrder, findCustomerOrder, resetDemoData])

  return <OrderStoreContext.Provider value={value}>{children}</OrderStoreContext.Provider>
}

export function useOrderStore() {
  const value = useContext(OrderStoreContext)
  if (!value) throw new Error('useOrderStore must be used inside OrderStoreProvider')
  return value
}
