import { Navigate, useLocation } from "react-router-dom";
import AuthBanner from "../components/auth/AuthBanner";
import TwoFactorVerifyForm from "../components/auth/TwoFactorVerifyForm";
import useAuthStore from "../store/authStore";
import { DEFAULT_OTP_EXPIRY_SECONDS } from "../hooks/useOtpCountdown";

export default function TwoFactorVerifyPage() {
  const location = useLocation();
  // No pending 2FA login (e.g. direct URL hit, or already refreshed away) —
  // send them back to start over.
  const pendingTempToken = useAuthStore((s) => s.pendingTempToken);
  const pendingMaskedEmail = useAuthStore((s) => s.pendingMaskedEmail);
  const pendingExpiresInSeconds = useAuthStore((s) => s.pendingExpiresInSeconds);

  if (!pendingTempToken) {
    return <Navigate to="/login" replace />;
  }

  const maskedEmail = pendingMaskedEmail || location.state?.maskedEmail || null;
  const expiresInSeconds =
    pendingExpiresInSeconds ??
    location.state?.expiresInSeconds ??
    DEFAULT_OTP_EXPIRY_SECONDS;

  return (
    <main className="bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 pt-0 pb-6 sm:px-6 lg:px-8">
        <div className="grid items-center lg:grid-cols-2">
          <AuthBanner />
          <TwoFactorVerifyForm
            maskedEmail={maskedEmail}
            expiresInSeconds={expiresInSeconds}
          />
        </div>
      </div>
    </main>
  );
}
