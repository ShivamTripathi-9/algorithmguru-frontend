import TwoFactorSettings from "./TwoFactorSettings";

export default function SecurityCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div>
        <h2 className="text-xl font-semibold text-[#16223A]">
          Security
        </h2>
        <p className="mt-1 text-sm text-[#5B6E8C]">
          Update your password and manage two-factor authentication.
        </p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#16223A]">
            Current Password
          </label>
          <input
            type="password"
            placeholder="Enter current password"
            className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#16223A]">
            New Password
          </label>
          <input
            type="password"
            placeholder="Enter new password"
            className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none transition focus:border-[#119DA4] focus:ring-4 focus:ring-[#119DA4]/10"
          />
        </div>
      </div>

      <button
        type="button"
        className="mt-5 rounded-xl bg-[#16223A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E2E4A]"
      >
        Update Password
      </button>

      {/* Two-Factor Authentication Section */}
      <TwoFactorSettings />
    </div>
  );
}