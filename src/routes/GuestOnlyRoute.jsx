import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../store/authStore";

// Wraps routes that should only be visible to logged-out users (Home).
// Logged-in users get redirected straight to their dashboard.
export default function GuestOnlyRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
}