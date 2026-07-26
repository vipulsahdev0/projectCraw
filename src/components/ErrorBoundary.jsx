import { Component } from 'react';

// Catches render errors anywhere in the tree and shows a friendly fallback.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-full flex-col items-center justify-center gap-3 p-8 text-center">
          <h1 className="text-xl font-bold text-slate-800">Something went wrong</h1>
          <p className="max-w-md text-sm text-slate-500">
            An unexpected error occurred while rendering this page. Try reloading.
          </p>
          <button
            className="btn-secondary mt-2"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
