import AppearanceCard from "../components/settings/AppearanceCard";
import NotificationCard from "../components/settings/NotificationCard";
import SecurityCard from "../components/settings/SecurityCard";
import AccountCard from "../components/settings/AccountCard";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-[#F7FAFB]">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#16223A]">Settings</h1>
          <p className="mt-1 text-sm text-[#5B6E8C]">Manage your account preferences and security.</p>
        </div>

        <AppearanceCard />
        <NotificationCard />
        <SecurityCard />
        <AccountCard />
      </div>
    </div>
  );
}
