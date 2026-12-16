import { useOrderStore } from '../context/OrderStoreContext'

export function useKitchenOrders() {
  const { orders, transitionOrder } = useOrderStore()
  return {
    orders,
    acceptOrder: (id: string) => transitionOrder(id, 'Accepted'),
    startPreparation: (id: string) => transitionOrder(id, 'Preparing'),
    markReady: (id: string) => transitionOrder(id, 'Ready'),
    markServed: (id: string) => transitionOrder(id, 'Served'),
    rejectOrder: (id: string, reason: string) => transitionOrder(id, 'Rejected', reason),
    cancelOrder: (id: string, reason: string) => transitionOrder(id, 'Cancelled', reason),
  }
}
