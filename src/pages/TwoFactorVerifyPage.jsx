import { Navigate } from "react-router-dom";
import AuthBanner from "../components/auth/AuthBanner";
import TwoFactorVerifyForm from "../components/auth/TwoFactorVerifyForm";
import useAuthStore from "../store/authStore";

export default function TwoFactorVerifyPage() {
  // No pending 2FA login (e.g. direct URL hit, or already refreshed away) —
  // send them back to start over.
  const pendingTempToken = useAuthStore((s) => s.pendingTempToken);
  if (!pendingTempToken) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="bg-white">
      <div className="mx-auto w-full max-w-6xl px-4  pt-0 pb-6 sm:px-6 lg:px-8">
        <div className="grid items-center lg:grid-cols-2">
          <AuthBanner />
          <TwoFactorVerifyForm />
        </div>
      </div>
    </main>
  );
}
