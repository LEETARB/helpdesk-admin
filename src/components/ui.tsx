import { ReactNode } from "react";
import { X } from "lucide-react";
import { Priority, TicketStatus } from "../lib/types";
import { PRIORITY_AR, STATUS_AR } from "../lib/labels";

const inputBase =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none disabled:bg-slate-100";

export const TextInput = (p: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...p} className={`${inputBase} ${p.className ?? ""}`} />
);
export const TextArea = (p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...p} className={`${inputBase} ${p.className ?? ""}`} />
);
export const Select = (p: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...p} className={`${inputBase} bg-white ${p.className ?? ""}`}>{p.children}</select>
);
export const Label = ({ children }: { children: ReactNode }) => (
  <label className="block text-sm font-medium text-slate-700 mb-1">{children}</label>
);

export function Button({
  children, loading, variant = "primary", ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; variant?: "primary" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-brand-600 hover:bg-brand-700 text-white",
    ghost: "bg-white border border-slate-300 hover:bg-slate-50 text-slate-700",
    danger: "bg-red-600 hover:bg-red-700 text-white",
  }[variant];
  return (
    <button {...props} disabled={props.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${styles} ${props.className ?? ""}`}>
      {loading && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
      {children}
    </button>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className ?? ""}`}>{children}</div>;
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

const STATUS_STYLES: Record<TicketStatus, string> = {
  NEW: "bg-slate-100 text-slate-700", ASSIGNED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-indigo-100 text-indigo-700", WAITING: "bg-amber-100 text-amber-700",
  RESOLVED: "bg-emerald-100 text-emerald-700", CLOSED: "bg-slate-200 text-slate-600",
  CANCELLED: "bg-red-100 text-red-700",
};
const PRIORITY_STYLES: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-600", MEDIUM: "bg-sky-100 text-sky-700",
  HIGH: "bg-orange-100 text-orange-700", CRITICAL: "bg-red-100 text-red-700",
};
export const StatusBadge = ({ status }: { status: TicketStatus }) => (
  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[status]}`}>{STATUS_AR[status] ?? status}</span>
);
export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${PRIORITY_STYLES[priority]}`}>{PRIORITY_AR[priority] ?? priority}</span>
);

export const Spinner = () => (
  <div className="flex justify-center p-8"><span className="w-6 h-6 border-2 border-slate-300 border-t-brand-600 rounded-full animate-spin" /></div>
);
export const EmptyState = ({ message }: { message: string }) => (
  <div className="text-center text-sm text-slate-400 py-10">{message}</div>
);
export const Toggle = ({ active }: { active: boolean }) => (
  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
    {active ? "مُفعّل" : "معطّل"}
  </span>
);

export function fmtMinutes(m: number | null): string {
  if (m == null) return "—";
  if (m < 60) return `${Math.round(m)}m`;
  if (m < 1440) return `${(m / 60).toFixed(1)}h`;
  return `${(m / 1440).toFixed(1)}d`;
}
