import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props {
  /**
   * Content to render when no error has occurred.
   */
  children: ReactNode
  /**
   * Optional label shown in the fallback card to identify which part of the
   * app failed (e.g. "Admin portal", "Kitchen board"). Defaults to "This section".
   */
  label?: string
}

interface State {
  hasError: boolean
  error: Error | null
}

/**
 * Reusable React error boundary.
 *
 * Usage:
 *   <ErrorBoundary label="Admin portal">
 *     <AdminLayout />
 *   </ErrorBoundary>
 *
 * The fallback renders inside the same DOM position as the failed subtree, so
 * it inherits any wrapping layout (page background, etc.) without disrupting
 * the router or context providers above it.
 *
 * "Try again" resets boundary state, which remounts the failed subtree.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In production this is where you would forward to a logging service.
    console.error('[RestroFlow] Unhandled render error:', error, info.componentStack)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    const label = this.props.label ?? 'This section'
    const message = this.state.error?.message ?? 'An unexpected error occurred.'

    return (
      <div className="rf-error-boundary">
        <div className="rf-error-card">
          <span className="rf-error-icon" aria-hidden="true">⚠</span>
          <span className="portal-page-eyebrow">UNEXPECTED ERROR</span>
          <h2>{label} could not be displayed</h2>
          <p>{message}</p>
          <p className="rf-error-hint">
            This error is isolated to {label.toLowerCase()}. The rest of the
            app is unaffected. You can try reloading this section or reset the
            demo data from the sidebar.
          </p>
          <button className="portal-primary-button" onClick={this.handleReset}>
            Try again
          </button>
        </div>
      </div>
    )
  }
}
