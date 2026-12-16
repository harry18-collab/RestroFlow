import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './routes/router'
import { OrderStoreProvider } from './context/OrderStoreContext'
import { PortalDataProvider } from './context/PortalDataContext'
import { PortalSessionProvider } from './context/PortalSessionContext'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import './styles.css'
import './styles/portal-theme.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary label="RestroFlow">
      <OrderStoreProvider>
        <PortalDataProvider>
          <PortalSessionProvider>
            <RouterProvider router={router} />
          </PortalSessionProvider>
        </PortalDataProvider>
      </OrderStoreProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
