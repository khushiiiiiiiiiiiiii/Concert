import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('GIG GRID ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendlyMessage = 'Something went wrong while loading this view.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.operationType) {
          friendlyMessage =
            'We could not complete that database action due to permissions or connectivity. Please sign in again or reload.';
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-screen bg-[#09090B] text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#111114] border border-zinc-800 rounded-xl p-6 space-y-4">
            <h1 className="font-display text-2xl font-bold text-white">GIG GRID hit a snag</h1>
            <p className="text-sm text-zinc-400 leading-relaxed">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 bg-[#C6FF00] text-black text-sm font-semibold rounded-lg hover:bg-[#d8ff4d] transition-colors cursor-pointer"
            >
              Reload GIG GRID
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
