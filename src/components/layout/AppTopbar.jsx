import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import useAuthStore from "../../store/authStore";

export default function AppTopbar() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/projects?search=${encodeURIComponent(trimmed)}` : "/projects");
  };

  return (
    <header className="flex items-center justify-between border-b border-[#16223A]/8 bg-white px-6 py-4">
      <form onSubmit={handleSearch} className="relative w-full max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5B6E8C]"
        />

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects..."
          className="w-full rounded-lg border border-[#16223A]/10 py-2 pl-10 pr-4 text-[#16223A] outline-none focus:border-[#119DA4]"
        />
      </form>

      <div className="ml-6 flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate("/achievements")}
          title="Achievements"
          className="rounded-lg bg-[#16223A]/5 p-3 transition hover:bg-[#16223A]/8"
        >
          <Bell size={18} className="text-[#16223A]" />
        </button>

        <button
          type="button"
          onClick={() => navigate("/profile")}
          title={user?.name || "Profile"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#119DA4] font-semibold text-white"
        >
          {initial}
        </button>
      </div>
    </header>
  );
}
