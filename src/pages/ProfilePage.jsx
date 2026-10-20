import { useEffect, useState } from "react";
import { Check, Pencil, X, FolderOpen, Trophy } from "lucide-react";
import useAuthStore from "../store/authStore";
import * as api from "../lib/api";
import toast from "react-hot-toast";
import TwoFactorSettings from "../components/settings/TwoFactorSettings";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api
      .getDashboard()
      .then((data) => {
        if (cancelled) return;
        const projects = Array.isArray(data?.projects) ? data.projects : [];
        const completed = projects.filter((p) => p.stats?.progress === 100).length;

        setStats({
          projectsStarted: data?.activeProjects ?? 0,
          completed,
        });
      })
      .catch(() => {
        if (!cancelled) setStats(null);
      })
      .finally(() => {
        if (!cancelled) setStatsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const initial = user?.name ? user.name.trim()[0].toUpperCase() : "?";

  const startEditing = () => {
    setName(user?.name || "");
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setName(user?.name || "");
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error("Name can't be empty");
      return;
    }

    try {
      setSaving(true);
      const updated = await api.updateProfile({ name: trimmed });
      updateUser({ name: updated?.name ?? trimmed });
      toast.success("Profile updated");
      setEditing(false);
    } catch (err) {
      toast.error(err.message || "Couldn't update profile");
    } finally {
      setSaving(false);
    }
  };

  const statCards = [
    { label: "Projects Started", value: stats?.projectsStarted, icon: FolderOpen },
    { label: "Completed", value: stats?.completed, icon: Trophy },
  ];

  return (
    <div className="mx-auto min-h-[calc(100vh-4rem)] max-w-2xl px-4 py-16">
      <div className="rounded-2xl border border-[#16223A]/8 bg-white p-8">
        <div className="flex flex-col items-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#119DA4] text-4xl font-semibold text-white">
            {initial}
          </div>

          {editing ? (
            <div className="mt-5 flex w-full flex-col items-center gap-3">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full max-w-xs rounded-lg border border-[#16223A]/15 px-4 py-2 text-center text-xl font-semibold text-[#16223A] outline-none focus:border-[#119DA4]"
                placeholder="Your name"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 rounded-lg bg-[#119DA4] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0C7E83] disabled:opacity-60"
                >
                  <Check size={15} />
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={cancelEditing}
                  disabled={saving}
                  className="flex items-center gap-1.5 rounded-lg border border-[#16223A]/10 px-4 py-2 text-sm font-medium text-[#16223A] transition hover:bg-[#16223A]/5"
                >
                  <X size={15} />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#16223A]">
                {user?.name || "Your name"}
              </h1>
              <p className="mt-2 text-[#5B6E8C]">{user?.email || "—"}</p>

              <button
                onClick={startEditing}
                className="mt-6 flex items-center gap-2 rounded-lg bg-[#119DA4] px-6 py-3 font-medium text-white transition hover:bg-[#0C7E83]"
              >
                <Pencil size={15} />
                Edit profile
              </button>
            </>
          )}
        </div>

        {/* Stats */}
        <div className="mt-10 grid grid-cols-2 gap-5 border-t border-[#16223A]/8 pt-8">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-2xl border border-[#16223A]/8 bg-[#F7FAFB] p-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#119DA4]/10">
                  <Icon className="text-[#119DA4]" size={20} />
                </div>
                <h3 className="mt-3 text-3xl font-semibold tracking-tight text-[#16223A]">
                  {statsLoading ? "—" : item.value ?? "—"}
                </h3>
                <p className="mt-1 text-sm text-[#5B6E8C]">{item.label}</p>
              </div>
            );
          })}
        </div>

        {/* Two-Factor Authentication Section */}
        <div className="mt-8 border-t border-[#16223A]/8 pt-6">
          <TwoFactorSettings />
        </div>
      </div>
    </div>
  );
}