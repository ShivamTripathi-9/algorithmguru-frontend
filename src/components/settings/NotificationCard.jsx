import { useState } from "react";
import toast from "react-hot-toast";

const STORAGE_KEY = "algoguru_notification_prefs";

const DEFAULT_PREFS = {
  emailNotifications: true,
  learningReminders: true,
  weeklyReport: false,
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function NotificationCard() {
  const [prefs, setPrefs] = useState(loadPrefs);

  const togglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        toast.success("Notification preference saved");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-xl font-semibold text-[#16223A]">Notifications</h2>
      <p className="mt-1 text-sm text-[#5B6E8C]">
        Preferences are saved for this browser session.
      </p>

      <div className="mt-5 space-y-4 text-sm text-[#16223A]">
        <label className="flex cursor-pointer items-center justify-between">
          <span>Email Notifications</span>
          <input
            type="checkbox"
            checked={prefs.emailNotifications}
            onChange={() => togglePref("emailNotifications")}
            className="h-4 w-4 accent-[#119DA4]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between">
          <span>Learning Reminders</span>
          <input
            type="checkbox"
            checked={prefs.learningReminders}
            onChange={() => togglePref("learningReminders")}
            className="h-4 w-4 accent-[#119DA4]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between">
          <span>Weekly Progress Report</span>
          <input
            type="checkbox"
            checked={prefs.weeklyReport}
            onChange={() => togglePref("weeklyReport")}
            className="h-4 w-4 accent-[#119DA4]"
          />
        </label>
      </div>
    </div>
  );
}
