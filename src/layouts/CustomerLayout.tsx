import type { ReactNode } from 'react'

interface CustomerLayoutProps {
  children: ReactNode
}

export function CustomerLayout({ children }: CustomerLayoutProps) {
  return <div className="customer-page">{children}</div>
}
