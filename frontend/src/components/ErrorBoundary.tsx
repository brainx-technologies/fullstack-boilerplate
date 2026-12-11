import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Hook an error reporting service (Sentry etc.) in here.
    console.error('Unhandled UI error', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="bg-secondary-50 flex min-h-screen items-center justify-center p-6">
          <div className="max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
            <h1 className="text-secondary-900 text-xl font-semibold">Something went wrong</h1>
            <p className="text-secondary-600 mt-2 text-sm">
              An unexpected error occurred. Reload the page to try again.
            </p>
            <button
              type="button"
              className="btn-primary mt-6"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
