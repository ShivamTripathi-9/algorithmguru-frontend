import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  BookOpen,
  User,
  Settings,
  Award,
} from "lucide-react";
import BrandLogo from "../common/BrandLogo";

const menus = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Projects",
    path: "/projects",
    icon: FolderKanban,
  },
  {
    title: "Achievements",
    path: "/achievements",
    icon: BookOpen,
  },
  {
    title: "Certificates",
    path: "/certificates",
    icon: Award,
  },
  {
    title: "Profile",
    path: "/profile",
    icon: User,
  },
  {
    title: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function AppSidebar() {
  return (
    <aside className="hidden h-screen w-72 flex-col border-r border-[#16223A]/8 bg-white lg:flex">
      <div className="border-b border-[#16223A]/8 p-6">
        <BrandLogo
          size="md"
          subtitle="AI Learning Platform"
          wordmarkClassName="text-xl"
          subtitleClassName="mt-0.5 text-xs"
        />
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {menus.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#119DA4] text-white"
                    : "text-[#5B6E8C] hover:bg-[#16223A]/5 hover:text-[#16223A]"
                }`
              }
            >
              <Icon size={18} />
              {item.title}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#16223A]/8 p-4">
        <NavLink
          to="/achievements"
          className="block rounded-xl bg-[#119DA4]/8 p-4 transition hover:bg-[#119DA4]/15"
        >
          <p className="text-sm font-medium text-[#0C7E83]">Milestones</p>
          <p className="mt-1 text-xs text-[#5B6E8C]">View unlocked badges & progress</p>
        </NavLink>
      </div>
    </aside>
  );
}