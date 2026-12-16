import { createContext, useContext, useMemo, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import { activeRestaurant, customerMenu, customerPricingConfig, restaurantTables } from '../data/mockData'
import type { CustomerMenuItem, CustomerPricingConfig, RestaurantTable } from '../types'
import type { StaffRole } from './PortalSessionContext'

export interface DemoTable extends RestaurantTable { enabled: boolean; occupied: boolean }
export interface DemoStaffMember { id: string; name: string; email: string; role: StaffRole; active: boolean }
export interface RestaurantSettings { name: string; location: string; description: string }
export interface DemoIntegrations { zomato: boolean; swiggy: boolean }

interface PortalDataValue {
  menuItems: CustomerMenuItem[]
  setMenuItems: Dispatch<SetStateAction<CustomerMenuItem[]>>
  tables: DemoTable[]
  setTables: Dispatch<SetStateAction<DemoTable[]>>
  staff: DemoStaffMember[]
  setStaff: Dispatch<SetStateAction<DemoStaffMember[]>>
  pricing: CustomerPricingConfig
  setPricing: Dispatch<SetStateAction<CustomerPricingConfig>>
  integrations: DemoIntegrations
  setIntegrations: Dispatch<SetStateAction<DemoIntegrations>>
  restaurant: RestaurantSettings
  setRestaurant: Dispatch<SetStateAction<RestaurantSettings>>
  resetPortalData: () => void
}

const PortalDataContext = createContext<PortalDataValue | null>(null)
const initialRestaurant: RestaurantSettings = { name: activeRestaurant.name, location: activeRestaurant.location, description: 'Thoughtful Indian cooking, made fresh and served with warmth.' }
const initialStaff: DemoStaffMember[] = [
  { id: 'staff-01', name: 'Jamie Morgan', email: 'jamie@example.demo', role: 'Manager', active: true },
  { id: 'staff-02', name: 'Riya Shah', email: 'riya@example.demo', role: 'Cashier', active: true },
  { id: 'staff-03', name: 'Arjun Mehta', email: 'arjun@example.demo', role: 'Waiter', active: true },
  { id: 'staff-04', name: 'Neha Rao', email: 'neha@example.demo', role: 'Kitchen Staff', active: true },
]

function cloneMenu() { return customerMenu.items.map((item) => ({ ...item, addons: item.addons.map((addon) => ({ ...addon })) })) }
function cloneTables(): DemoTable[] { return restaurantTables.map((table, index) => ({ ...table, enabled: true, occupied: index % 6 === 0 })) }
function cloneStaff() { return initialStaff.map((member) => ({ ...member })) }
function clonePricing(): CustomerPricingConfig { return structuredClone(customerPricingConfig) }

export function PortalDataProvider({ children }: { children: ReactNode }) {
  const [menuItems, setMenuItems] = useState<CustomerMenuItem[]>(cloneMenu)
  const [tables, setTables] = useState<DemoTable[]>(cloneTables)
  const [staff, setStaff] = useState<DemoStaffMember[]>(cloneStaff)
  const [pricing, setPricing] = useState<CustomerPricingConfig>(clonePricing)
  const [integrations, setIntegrations] = useState<DemoIntegrations>({ zomato: false, swiggy: false })
  const [restaurant, setRestaurant] = useState<RestaurantSettings>({ ...initialRestaurant })
  function resetPortalData() {
    setMenuItems(cloneMenu()); setTables(cloneTables()); setStaff(cloneStaff()); setPricing(clonePricing())
    setIntegrations({ zomato: false, swiggy: false }); setRestaurant({ ...initialRestaurant })
  }
  const value = useMemo(() => ({ menuItems, setMenuItems, tables, setTables, staff, setStaff, pricing, setPricing, integrations, setIntegrations, restaurant, setRestaurant, resetPortalData }), [menuItems, tables, staff, pricing, integrations, restaurant])
  return <PortalDataContext.Provider value={value}>{children}</PortalDataContext.Provider>
}

export function usePortalData() {
  const value = useContext(PortalDataContext)
  if (!value) throw new Error('usePortalData must be used inside PortalDataProvider')
  return value
}
