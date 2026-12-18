import { Component } from "react";
import { reportClientError } from "../../lib/api";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    reportClientError({
      source: "react-error-boundary",
      message: error?.message || "Unhandled React render error",
      stack: [error?.stack, errorInfo?.componentStack].filter(Boolean).join("\n"),
      route: typeof window !== "undefined" ? window.location.pathname : "/",
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F7FAFB] px-4">
          <div className="max-w-md rounded-2xl border border-[#16223A]/10 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-semibold text-[#16223A]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#5B6E8C]">
              An unexpected error occurred and has been reported automatically. Please refresh to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-[#16223A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#119DA4]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
