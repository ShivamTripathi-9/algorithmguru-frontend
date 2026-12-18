import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import useAuthStore from "../store/authStore";

export default function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const completeOAuthExchange = useAuthStore((s) => s.completeOAuthExchange);

  const code = searchParams.get("code");
  const oauthError = searchParams.get("oauth_error");

  useEffect(() => {
    let active = true;

    if (oauthError) {
      toast.error(oauthError);
      navigate("/login", { replace: true });
      return () => {
        active = false;
      };
    }

    if (!code) {
      toast.error("Missing OAuth sign-in code. Please try logging in again.");
      navigate("/login", { replace: true });
      return () => {
        active = false;
      };
    }

    completeOAuthExchange(code)
      .then((result) => {
        if (!active) return;
        const target = result?.redirect || "/dashboard";
        if (result?.requires2FA) {
          navigate("/2fa/verify", {
            replace: true,
            state: {
              from: target,
              maskedEmail: result.maskedEmail,
              expiresInSeconds: result.expiresInSeconds,
            },
          });
          return;
        }
        toast.success("Signed in successfully!");
        navigate(target, { replace: true });
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err?.message || "Social login failed. Please try again.");
        navigate("/login", { replace: true });
      });

    return () => {
      active = false;
    };
  }, [code, oauthError, completeOAuthExchange, navigate]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-white px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#16223A]/10 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#119DA4]" />
        <h1 className="text-lg font-semibold text-[#16223A]">Completing sign-in...</h1>
        <p className="mt-2 text-sm text-[#5B6E8C]">
          Verifying your account session and redirecting you cleanly.
        </p>
      </div>
    </main>
  );
}
