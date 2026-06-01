import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { 
  Sun, Moon, Menu, X, LayoutDashboard, MessageSquareShare, 
  Ticket, BookOpen, Calendar, User, LogOut, ShieldAlert,
  Activity, Zap, ShieldCheck
} from "lucide-react";

export default function DashboardLayout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Sidebar Links Configuration based on user roles
  const customerLinks = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Chat Support", path: "/chat", icon: MessageSquareShare },
    { name: "Tickets Desk", path: "/tickets", icon: Ticket },
    { name: "Knowledge Base", path: "/kb", icon: BookOpen },
    { name: "Schedule Visit", path: "/schedule", icon: Calendar },
    { name: "Profile Settings", path: "/profile", icon: User },
  ];

  const adminLinks = [
    { name: "Admin Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Ticket Desk", path: "/admin/tickets", icon: Ticket },
    { name: "Knowledge Base Manager", path: "/admin/kb", icon: BookOpen },
    { name: "Technician Dispatch", path: "/admin/visits", icon: Calendar },
    { name: "Profile Settings", path: "/profile", icon: User },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  // Determine current active page title
  const activeLink = links.find(l => l.path === location.pathname);
  const pageTitle = activeLink ? activeLink.name : "Nature Tek Solar";

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-solar-dark dark:text-slate-100 solar-grid flex">
      {/* Premium ambient light background gradients */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_20%_15%,rgba(37,99,235,0.08),transparent_28%),radial-gradient(circle_at_80%_10%,rgba(34,197,94,0.06),transparent_28%),radial-gradient(circle_at_50%_90%,rgba(37,99,235,0.04),transparent_35%)]" />

      {/* LEFT SIDEBAR - Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white/90 dark:bg-slate-900/90 border-r border-slate-200/80 dark:border-slate-800/80 z-20 backdrop-blur-xl h-screen sticky top-0 shrink-0">
        {/* Branding */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/60 flex items-center gap-3">
          <div className="h-10 w-10 rounded-[8px] bg-blue-600 flex items-center justify-center text-white shadow-md relative group overflow-hidden">
            <Zap className="h-5 w-5 text-yellow-300 animate-pulse relative z-10" />
            <div className="absolute inset-0 bg-gradient-to-tr from-green-400 to-blue-600 opacity-80 group-hover:scale-110 transition duration-300" />
          </div>
          <div>
            <h1 className="font-bold font-sans text-[17px] leading-tight tracking-tight text-blue-600 dark:text-blue-400">Nature Tek</h1>
            <p className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider">Solar Support</p>
          </div>
        </div>

        {/* User Badge Info */}
        <div className="p-5 mx-4 my-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/40">
          <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Current Account</p>
          <h2 className="font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">{user?.name || "Solar Customer"}</h2>
          <span className={`inline-flex items-center gap-1 mt-2 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${isAdmin ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'}`}>
            {isAdmin ? <ShieldAlert className="h-2.5 w-2.5" /> : <ShieldCheck className="h-2.5 w-2.5" />}
            {isAdmin ? "Admin Desk" : "Warranty Holder"}
          </span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto scroll-soft">
          {links.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-[8px] font-semibold text-[14px] transition duration-200 ${
                  active 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${active ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-900"}`} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer & Logout */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/60">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[8px] font-bold text-[14px] text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition duration-200"
          >
            <LogOut className="h-4.5 w-4.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER & SLIDE NAVIGATION */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800/80 z-30 flex items-center justify-between px-4 backdrop-blur-xl">
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-[8px] border border-slate-200 dark:border-slate-800"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-blue-600 animate-pulse" />
          <span className="font-bold text-[16px] text-blue-600 dark:text-blue-400">Nature Tek</span>
        </div>

        <button 
          onClick={toggleTheme} 
          className="p-2 rounded-[8px] border border-slate-200 dark:border-slate-800"
        >
          {theme === "dark" ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-slate-600" />}
        </button>
      </div>

      {/* MOBILE SIDEBAR PANEL */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-20 bg-slate-950/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 max-w-[80vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col pt-20" onClick={(e) => e.stopPropagation()}>
            <nav className="flex-1 px-4 py-2 space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                const active = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-[8px] font-semibold text-[14px] transition duration-200 ${
                      active 
                        ? "bg-blue-600 text-white" 
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {link.name}
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[8px] font-bold text-[14px] text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition duration-200"
              >
                <LogOut className="h-4.5 w-4.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT SPACE */}
      <div className="flex-1 flex flex-col min-w-0 md:pt-0 pt-16 z-10 relative">
        {/* TOPBAR (Desktop only) */}
        <header className="hidden md:flex h-20 bg-white/60 dark:bg-slate-900/40 border-b border-slate-200/80 dark:border-slate-800/80 items-center justify-between px-8 backdrop-blur-md sticky top-0 z-20">
          <div>
            <h2 className="font-bold text-[19px] tracking-tight text-slate-800 dark:text-slate-100 font-sans">{pageTitle}</h2>
          </div>

          <div className="flex items-center gap-6">
            {/* Live Telemetry Panel */}
            <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900/80 border border-slate-150 dark:border-slate-800/80 px-4 py-2 rounded-[8px] text-[12px] font-semibold text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-bold">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
                Online
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-blue-500" />
                Generation: <strong className="text-slate-800 dark:text-slate-200">{isAdmin ? "Total Fleet: 124 kW" : "Peak: 4.8 kW"}</strong>
              </span>
            </div>

            {/* Dark Mode Switcher */}
            <button 
              onClick={toggleTheme} 
              className="grid h-10 w-10 place-items-center rounded-[8px] border border-slate-200 bg-white text-slate-600 transition duration-200 hover:border-blue-500 hover:text-blue-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400 dark:hover:border-blue-400 dark:hover:text-blue-400"
              title="Toggle Light/Dark Theme"
            >
              {theme === "dark" ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* ACTIVE ROUTE CONTAINER */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto scroll-soft">
          {children}
        </main>
      </div>
    </div>
  );
}
