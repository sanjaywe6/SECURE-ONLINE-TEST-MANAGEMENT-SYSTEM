import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Info,
  Award,
  User,
  LogOut,
  Shield,
  PlusCircle,
  Upload,
  Users,
  BarChart,
} from "lucide-react";
import { cn } from "./ui/utils";

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
}

interface SidebarNavProps {
  userType: "student" | "admin";
  onLogout?: () => void;
  user?: any;
}

export function SidebarNav({ userType, onLogout, user }: SidebarNavProps) {
  const location = useLocation();

  const studentNavItems: NavItem[] = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      title: "My Exams",
      href: "/dashboard#exams",
      icon: <FileText className="w-5 h-5" />,
    },
    {
      title: "Instructions",
      href: "/dashboard#instructions",
      icon: <Info className="w-5 h-5" />,
    },
    {
      title: "Results",
      href: "/profile#results",
      icon: <Award className="w-5 h-5" />,
    },
    {
      title: "Profile",
      href: "/profile",
      icon: <User className="w-5 h-5" />,
    },
  ];

  const adminNavItems: NavItem[] = [
    {
      title: "Dashboard",
      href: "/admin/dashboard",
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      title: "Create Exam",
      href: "/admin/create-exam",
      icon: <PlusCircle className="w-5 h-5" />,
    },
    {
      title: "Student List",
      href: "/admin/students",
      icon: <Users className="w-5 h-5" />,
    },
    {
      title: "Results",
      href: "/admin/results",
      icon: <Award className="w-5 h-5" />,
    },
    {
      title: "Analytics",
      href: "/admin/analytics",
      icon: <BarChart className="w-5 h-5" />,
    },
  ];

  const navItems = userType === "student" ? studentNavItems : adminNavItems;

  return (
    <div className="flex flex-col h-screen w-64 bg-[#0B3D91] text-white fixed left-0 top-0">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8" />
          <div>
            <h2 className="font-semibold text-lg">SECURE ONLINE TEST MANAGEMENT SYSTEM</h2>
            <p className="text-xs opacity-80">SECURE ONLINE TEST MANAGEMENT SYSTEM</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-6 overflow-y-auto">
        <ul className="space-y-1 px-3">
          {navItems.map((item, index) => (
            <li key={`${item.href}-${index}`}>
              <Link
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded transition-colors",
                  (location.pathname + location.hash === item.href ||
                   (location.pathname === item.href && location.hash === ""))
                    ? "bg-white/10 text-white"
                    : "text-white/80 hover:bg-white/5 hover:text-white"
                )}
              >
                {item.icon}
                <span>{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-white/10">
        {user && (
          <div className="mb-4 pb-4 border-b border-white/10">
            <p className="text-sm text-white/80 truncate">
              {user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.email || "User"}
            </p>
            <p className="text-xs text-white/60">
              {user.role === "TEACHER" ? "Teacher" : user.role === "COLLEGE_ADMIN" ? "College Admin" : user.role || "User"}
            </p>
          </div>
        )}
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 rounded w-full text-white/80 hover:bg-white/5 hover:text-white transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
