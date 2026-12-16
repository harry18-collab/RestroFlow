import { lazy, Suspense } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ErrorBoundary } from '../components/common/ErrorBoundary'
import { PortalGate } from '../components/common/PortalGate'
import { AdminLayout } from '../layouts/AdminLayout'
import { StaffLayout } from '../layouts/StaffLayout'
import { CustomerPortalLayout } from '../layouts/CustomerPortalLayout'

const LandingPage = lazy(() => import('../pages/LandingPage').then((module) => ({ default: module.LandingPage })))
const PortalLoginPage = lazy(() => import('../pages/PortalLoginPage').then((module) => ({ default: module.PortalLoginPage })))
const AdminOverview = lazy(() => import('../pages/admin/AdminPage').then((module) => ({ default: module.AdminPage })))
const AdminOrders = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminOrdersPage })))
const AdminMenu = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminMenuPage })))
const AdminSales = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminSalesPage })))
const AdminTables = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminTablesPage })))
const AdminStaff = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminStaffPage })))
const AdminIntegrations = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminIntegrationsPage })))
const AdminPayments = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminPaymentsPage })))
const AdminSettings = lazy(() => import('../pages/admin/AdminManagementPages').then((module) => ({ default: module.AdminSettingsPage })))
const StaffExisting = {
  KitchenPage: lazy(() => import('../pages/kitchen/KitchenPage').then((module) => ({ default: module.KitchenPage }))),
  PosPage: lazy(() => import('../pages/pos/PosPage').then((module) => ({ default: module.PosPage }))),
}
const StaffDashboard = lazy(() => import('../pages/staff/StaffPages').then((module) => ({ default: module.StaffDashboardPage })))
const StaffOrders = lazy(() => import('../pages/staff/StaffPages').then((module) => ({ default: module.StaffOrdersPage })))
const StaffTables = lazy(() => import('../pages/staff/StaffPages').then((module) => ({ default: module.StaffTablesPage })))
const StaffProfile = lazy(() => import('../pages/staff/StaffPages').then((module) => ({ default: module.StaffProfilePage })))
const CustomerDashboard = lazy(() => import('../pages/customer/CustomerPortalPages').then((module) => ({ default: module.CustomerDashboardPage })))
const CustomerMenuPortal = lazy(() => import('../pages/customer/CustomerPortalPages').then((module) => ({ default: module.CustomerMenuPortalPage })))
const CustomerOrders = lazy(() => import('../pages/customer/CustomerPortalPages').then((module) => ({ default: module.CustomerOrdersPage })))
const CustomerProfile = lazy(() => import('../pages/customer/CustomerPortalPages').then((module) => ({ default: module.CustomerProfilePage })))
const CustomerMenuPage = lazy(() => import('../pages/customer/CustomerMenuPage').then((module) => ({ default: module.CustomerMenuPage })))

function LoadingState() { return <div className="route-loading" role="status"><span className="route-loading-mark"/>Opening demo workspace…</div> }
const load = (Page: LazyExoticComponent<ComponentType>) => <Suspense fallback={<LoadingState/>}><Page/></Suspense>
const login = (portal: 'admin' | 'staff' | 'customer') => <Suspense fallback={<LoadingState/>}><PortalLoginPage portal={portal}/></Suspense>

export const router = createBrowserRouter([
  { path: '/', element: load(LandingPage) },
  { path: '/admin/login', element: login('admin') },
  { path: '/staff/login', element: login('staff') },
  { path: '/customer/login', element: login('customer') },
  {
    path: '/admin',
    element: <ErrorBoundary label="Admin portal"><PortalGate portal="admin"><AdminLayout/></PortalGate></ErrorBoundary>,
    children: [
      { index: true, element: <Navigate to="overview" replace/> },
      { path: 'overview', element: load(AdminOverview) },
      { path: 'orders', element: load(AdminOrders) },
      { path: 'menu', element: load(AdminMenu) },
      { path: 'sales', element: load(AdminSales) },
      { path: 'tables', element: load(AdminTables) },
      { path: 'staff', element: load(AdminStaff) },
      { path: 'integrations', element: load(AdminIntegrations) },
      { path: 'payments', element: load(AdminPayments) },
      { path: 'settings', element: load(AdminSettings) },
    ],
  },
  {
    path: '/staff',
    element: <ErrorBoundary label="Staff portal"><PortalGate portal="staff"><StaffLayout/></PortalGate></ErrorBoundary>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace/> },
      { path: 'dashboard', element: load(StaffDashboard) },
      { path: 'orders', element: load(StaffOrders) },
      { path: 'pos', element: load(StaffExisting.PosPage) },
      { path: 'kitchen', element: load(StaffExisting.KitchenPage) },
      { path: 'tables', element: load(StaffTables) },
      { path: 'profile', element: load(StaffProfile) },
    ],
  },
  {
    path: '/customer',
    element: <ErrorBoundary label="Customer portal"><PortalGate portal="customer"><CustomerPortalLayout/></PortalGate></ErrorBoundary>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace/> },
      { path: 'dashboard', element: load(CustomerDashboard) },
      { path: 'menu', element: load(CustomerMenuPortal) },
      { path: 'orders', element: load(CustomerOrders) },
      { path: 'profile', element: load(CustomerProfile) },
    ],
  },
  { path: '/menu/:restaurantSlug/:tableId', element: <ErrorBoundary label="QR menu">{load(CustomerMenuPage)}</ErrorBoundary> },
  { path: '/admin/*', element: <Navigate to="/admin/overview" replace/> },
  { path: '/staff/*', element: <Navigate to="/staff/dashboard" replace/> },
  { path: '/customer/*', element: <Navigate to="/customer/dashboard" replace/> },
  { path: '/pos', element: <Navigate to="/staff/pos" replace/> },
  { path: '/kitchen', element: <Navigate to="/staff/kitchen" replace/> },
  { path: '*', element: <Navigate to="/" replace/> },
])
