import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getOAuthProviders, getOAuthStartUrl } from "../../lib/api";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.85z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.86 8.88 4.75 12 4.75z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export default function SocialAuthButtons({ redirectTo = "/dashboard", mode = "login" }) {
  const [providers, setProviders] = useState({ google: false, github: false, loaded: false });

  useEffect(() => {
    let cancelled = false;
    getOAuthProviders().then((data) => {
      if (!cancelled) {
        setProviders({ google: data.google, github: data.github, loaded: true });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOAuthClick = (provider) => {
    if (providers.loaded && !providers[provider]) {
      const label = provider === "google" ? "Google" : "GitHub";
      toast.error(
        `${label} login is not configured on the backend yet. Add OAuth client credentials to enable it.`,
      );
      return;
    }
    window.location.assign(getOAuthStartUrl(provider, redirectTo));
  };

  const verb = mode === "signup" ? "Sign up" : "Continue";

  return (
    <div className="mt-6">
      <div className="relative flex items-center py-2">
        <div className="grow border-t border-slate-200" />
        <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-[#5B6E8C]">
          or {verb.toLowerCase()} with
        </span>
        <div className="grow border-t border-slate-200" />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleOAuthClick("google")}
          className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-[#16223A] transition hover:border-[#119DA4] hover:bg-slate-50"
        >
          <GoogleIcon />
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={() => handleOAuthClick("github")}
          className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-[#16223A] transition hover:border-[#119DA4] hover:bg-slate-50"
        >
          <GitHubIcon />
          <span>GitHub</span>
        </button>
      </div>
    </div>
  );
}
