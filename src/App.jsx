import { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/AppRoutes";
import useAuthStore from "./store/authStore";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { reportClientError } from "./lib/api";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const hydrating = useAuthStore((s) => s.hydrating);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onWindowError = (event) => {
      reportClientError({
        source: "window-error",
        message: event?.message || "Uncaught browser error",
        stack: event?.error?.stack,
        route: window.location.pathname,
      });
    };
    const onUnhandledRejection = (event) => {
      const reason = event?.reason;
      reportClientError({
        source: "unhandled-promise",
        message: reason?.message || String(reason || "Unhandled promise rejection"),
        stack: reason?.stack,
        route: window.location.pathname,
      });
    };
    window.addEventListener("error", onWindowError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      window.removeEventListener("error", onWindowError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  if (hydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFB]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-[#119DA4]" />
          <span className="text-xs font-medium text-[#5B6E8C]">Verifying session...</span>
        </div>
      </div>
    );
  }
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <Toaster position="top-right" toastOptions={{ duration: 2500 }} />
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;