import { Component } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('[Walzade ErrorBoundary]', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center bg-[#FFF9F5] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5E7EB] p-7 text-center shadow-lg space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF9F5] border border-[#EF4444]/25 text-[#EF4444]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#18212F]">
              Unable to render this section
            </h2>
            <p className="text-xs sm:text-sm text-[#697386] leading-relaxed">
              {this.state.errorMessage}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center gap-1.5 rounded-xl brand-cta-bg px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Try Again
              </button>
              <a
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] px-5 py-2.5 text-xs font-bold text-[#18212F]"
              >
                <Home className="h-3.5 w-3.5" /> Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
