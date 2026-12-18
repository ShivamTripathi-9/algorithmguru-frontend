import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  User as UserIcon,
  LayoutDashboard,
  FolderKanban,
  Award,
  Trophy,
  Settings,
  Menu,
  X,
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import BrandLogo from "../common/BrandLogo";

const guestNavLinks = [
  { label: "Projects", path: "/projects" },
  { label: "About", path: "/about" },
  { label: "Support", path: "/support" },
  { label: "Contact", path: "/contact" },
];

const authNavLinks = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Projects", path: "/projects" },
  { label: "Certificates", path: "/certificates" },
  { label: "Support", path: "/support" },
];

export default function Navbar() {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    setMobileMenuOpen(false);
    navigate("/");
  };

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";
  const navLinks = isAuthenticated ? authNavLinks : guestNavLinks;

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? "text-[#119DA4] bg-[#119DA4]/10"
        : "text-[#16223A]/70 hover:text-[#119DA4]"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full bg-[#F7FAFB]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center"
        >
          <BrandLogo size="md" />
        </Link>

        {/* Desktop navigation links */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <NavLink key={item.path} to={item.path} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <div
              className="relative"
              onMouseEnter={() => setShowUserMenu(true)}
              onMouseLeave={() => setShowUserMenu(false)}
            >
              <button
                type="button"
                onClick={() => setShowUserMenu((prev) => !prev)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#16223A]/5"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#119DA4] text-sm font-semibold text-white">
                  {initial}
                </div>
                <span className="hidden text-sm font-medium text-[#16223A] sm:block">
                  {user?.name || "Account"}
                </span>
                <ChevronDown size={14} className="text-[#16223A]/50" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-1 w-52 rounded-xl bg-white p-2 shadow-lg shadow-[#16223A]/10">
                  <Link
                    to="/dashboard"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#16223A]/80 hover:bg-[#119DA4]/10 hover:text-[#119DA4]"
                  >
                    <LayoutDashboard size={14} />
                    Dashboard
                  </Link>
                  <Link
                    to="/projects"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#16223A]/80 hover:bg-[#119DA4]/10 hover:text-[#119DA4]"
                  >
                    <FolderKanban size={14} />
                    Projects
                  </Link>
                  <Link
                    to="/certificates"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#16223A]/80 hover:bg-[#119DA4]/10 hover:text-[#119DA4]"
                  >
                    <Award size={14} />
                    Certificates
                  </Link>
                  <Link
                    to="/achievements"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#16223A]/80 hover:bg-[#119DA4]/10 hover:text-[#119DA4]"
                  >
                    <Trophy size={14} />
                    Achievements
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
                    <Settings size={14} className="text-[#119DA4]" />
                    2FA & Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-[#16223A]/10 px-3 py-2 pt-3 text-left text-sm text-red-500 hover:bg-red-50"
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-[#16223A]/70 hover:text-[#119DA4]"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-[#16223A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#119DA4]"
              >
                Get started
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="rounded-lg p-2 text-[#16223A] hover:bg-[#16223A]/5 md:hidden"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#16223A]/10 bg-white px-6 py-4 md:hidden">
          <nav className="space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-[#119DA4]/10 text-[#119DA4]"
                      : "text-[#16223A]/80 hover:bg-[#16223A]/5"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {!isAuthenticated && (
            <div className="mt-4 flex flex-col gap-2 border-t border-[#16223A]/10 pt-4 sm:hidden">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-[#16223A]/15 px-4 py-2 text-center text-sm font-medium text-[#16223A]"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-[#16223A] px-4 py-2 text-center text-sm font-medium text-white"
              >
                Get started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
