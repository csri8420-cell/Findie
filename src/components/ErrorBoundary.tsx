import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Compass } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in FindIE:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed === 'object' && parsed.error) {
          if (String(parsed.error).toLowerCase().includes('permission')) {
            friendlyMessage =
              'Database permission check failed. Please sign in with a verified Google account or verify your access to this record.';
          } else {
            friendlyMessage = String(parsed.error);
          }
        }
      } catch {
        // Non-JSON error string
      }

      return (
        <div className="min-h-screen cyber-grid-bg text-slate-100 flex items-center justify-center p-4 font-sans">
          <div className="max-w-md w-full bg-[#0d101a] border border-rose-500/40 rounded-3xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-950/70 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400">
                <Compass className="w-4 h-4" />
                <span>FindIE Recovery</span>
              </div>
              <h1 className="text-xl font-black text-white">Something went wrong</h1>
              <p className="text-xs text-slate-300 leading-relaxed break-words">
                {friendlyMessage}
              </p>
            </div>
            <button
              onClick={this.handleReload}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload FindIE</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
