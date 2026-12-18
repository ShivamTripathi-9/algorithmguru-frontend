import { Link } from "react-router-dom";
import TwoFactorSettings from "./TwoFactorSettings";

export default function SecurityCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div>
        <h2 className="text-xl font-semibold text-[#16223A]">Security</h2>
        <p className="mt-1 text-sm text-[#5B6E8C]">
          Manage your account security and email two-factor authentication.
        </p>
      </div>

      <div className="mt-5 rounded-xl border border-slate-200 bg-[#F7FAFB] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#16223A]">Password Management</p>
            <p className="mt-0.5 text-xs text-[#5B6E8C]">
              Self-service password updates are not yet enabled in this workspace. Contact support if you need help resetting access.
            </p>
          </div>
          <Link
            to="/contact?topic=support"
            className="shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#16223A] transition hover:border-[#119DA4] hover:text-[#119DA4]"
          >
            Contact Support
          </Link>
        </div>
      </div>

      {/* Two-Factor Authentication Section */}
      <TwoFactorSettings />
    </div>
  );
}
