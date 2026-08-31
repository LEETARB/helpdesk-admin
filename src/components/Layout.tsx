import { ReactNode, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Ticket, Inbox, Users, Building2, Tags, ListTree, Timer,
  FileBarChart, ScrollText, QrCode, Settings, LogOut, ShieldCheck, Menu, X,
} from "lucide-react";
import { useAuth } from "../lib/auth";

const nav = [
  { to: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { to: "/tickets", label: "الطلبات", icon: Ticket },
  { to: "/unassigned", label: "غير المُسندة", icon: Inbox },
  { to: "/users", label: "المستخدمون", icon: Users },
  { to: "/hospitals", label: "المستشفيات", icon: Building2 },
  { to: "/categories", label: "الفئات", icon: Tags },
  { to: "/problem-types", label: "أنواع المشاكل", icon: ListTree },
  { to: "/sla", label: "اتفاقيات الخدمة", icon: Timer },
  { to: "/reports", label: "التقارير", icon: FileBarChart },
  { to: "/audit-logs", label: "سجلات التدقيق", icon: ScrollText },
  { to: "/qr-codes", label: "رموز QR", icon: QrCode },
  { to: "/settings", label: "الإعدادات", icon: Settings },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-200 w-60">
      <div className="px-4 py-4 flex items-center gap-2 border-b border-slate-800">
        <ShieldCheck className="w-5 h-5 text-brand-500" />
        <span className="font-semibold">إدارة مكتب الدعم</span>
      </div>
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${isActive ? "bg-brand-600 text-white" : "hover:bg-slate-800"}`}>
            <n.icon className="w-4 h-4" /> {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-slate-800 text-xs">
        <p className="font-medium text-white">{user?.full_name}</p>
        <p className="text-slate-400">{user?.role}</p>
        <button onClick={() => { logout(); navigate("/login"); }}
          className="mt-2 flex items-center gap-1 text-slate-300 hover:text-white">
          <LogOut className="w-4 h-4" /> تسجيل الخروج
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-full flex">
      <aside className="hidden lg:block">{sidebar}</aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative z-50">{sidebar}</div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
          <button onClick={() => setOpen(!open)}>{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
          <span className="font-semibold">إدارة مكتب الدعم</span>
          <button onClick={() => { logout(); navigate("/login"); }}><LogOut className="w-5 h-5" /></button>
        </header>
        <main className="flex-1 p-4 md:p-6 bg-slate-100 min-w-0">{children}</main>
      </div>
    </div>
  );
}
