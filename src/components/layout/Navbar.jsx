import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, User as UserIcon, LayoutDashboard } from "lucide-react";
import useAuthStore from "../../store/authStore";

export default function Navbar() {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate("/");
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  // ---- Minimal navbar for authenticated users ----
  if (isAuthenticated) {
    return (
      <header className="sticky top-0 z-50 w-full bg-[#F7FAFB]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16223A] text-sm font-semibold text-white">
              AG
            </div>
            <span className="text-base font-semibold text-[#16223A]">AlgorithmGuru</span>
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setShowUserMenu(true)}
            onMouseLeave={() => setShowUserMenu(false)}
          >
            <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#16223A]/5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#119DA4] text-sm font-semibold text-white">
                {initial}
              </div>
              <span className="hidden text-sm font-medium text-[#16223A] sm:block">
                {user?.name || "Account"}
              </span>
              <ChevronDown size={14} className="text-[#16223A]/50" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-1 w-48 rounded-xl bg-white p-2 shadow-lg shadow-[#16223A]/10">
                <Link
                  to="/dashboard"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#16223A]/80 hover:bg-[#119DA4]/10 hover:text-[#119DA4]"
                >
                  <LayoutDashboard size={14} />
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#16223A]/80 hover:bg-[#119DA4]/10 hover:text-[#119DA4]"
                >
                  <UserIcon size={14} />
                  Profile
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#16223A]/80 hover:bg-[#119DA4]/10 hover:text-[#119DA4]"
                >
                  <LayoutDashboard size={14} className="text-[#119DA4]" />
                  2FA & Settings
                </Link>
                <button
                  onClick={handleLogout}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-[#16223A]/10 px-3 py-2 pt-3 text-left text-sm text-red-500 hover:bg-red-50"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    );
  }

  // ---- Marketing navbar for logged-out visitors ----
  return (
    <header className="sticky top-0 z-50 w-full bg-[#F7FAFB]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16223A] text-sm font-semibold text-white">
            AG
          </div>
          <span className="text-base font-semibold text-[#16223A]">AlgorithmGuru</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-[#16223A]/70 hover:text-[#119DA4]">
            Login
          </Link>
          <Link
            to="/signup"
            className="rounded-lg bg-[#16223A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#119DA4]"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}