import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import { api } from "../lib/api";
import { GroupCount, Overview, TrendPoint } from "../lib/types";
import { Card, Label, Select, Spinner, TextInput, fmtMinutes } from "../components/ui";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#64748b"];

export default function DashboardPage() {
  const [filters, setFilters] = useState<{ date_from?: string; date_to?: string; priority?: string; status?: string }>({});
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));

  const q = <T,>(key: string, url: string) =>
    useQuery({ queryKey: [key, params], queryFn: async () => (await api.get<T>(url, { params })).data });

  const overview = q<Overview>("overview", "/api/dashboard/overview");
  const byHospital = q<{ items: GroupCount[] }>("by-hospital", "/api/dashboard/by-hospital");
  const byCategory = q<{ items: GroupCount[] }>("by-category", "/api/dashboard/by-category");
  const byStatus = q<{ items: GroupCount[] }>("by-status", "/api/dashboard/by-status");
  const byPriority = q<{ items: GroupCount[] }>("by-priority", "/api/dashboard/by-priority");
  const byTech = q<{ items: GroupCount[] }>("by-technician", "/api/dashboard/by-technician");
  const trends = q<{ items: TrendPoint[] }>("trends", "/api/dashboard/trends");

  if (overview.isLoading) return <Spinner />;
  const o = overview.data;

  const stat = (label: string, value: number | string, tone = "text-slate-800") => (
    <Card className="p-4"><p className="text-xs text-slate-500">{label}</p><p className={`text-2xl font-bold ${tone}`}>{value}</p></Card>
  );

  const PR_AR: Record<string, string> = { LOW: "منخفضة", MEDIUM: "متوسطة", HIGH: "عالية", CRITICAL: "حرجة" };
  const ST_AR: Record<string, string> = { NEW: "جديدة", ASSIGNED: "مُسندة", IN_PROGRESS: "قيد المعالجة", WAITING: "بالانتظار", RESOLVED: "تم الحل", CLOSED: "مغلقة", CANCELLED: "ملغاة" };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">لوحة التحكم</h1>

      <Card className="p-3 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div><Label>من تاريخ</Label><TextInput type="date" value={filters.date_from ?? ""} onChange={(e) => setFilters((f) => ({ ...f, date_from: e.target.value }))} /></div>
        <div><Label>إلى تاريخ</Label><TextInput type="date" value={filters.date_to ?? ""} onChange={(e) => setFilters((f) => ({ ...f, date_to: e.target.value }))} /></div>
        <div><Label>الأولوية</Label>
          <Select value={filters.priority ?? ""} onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}>
            <option value="">الكل</option>{["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((p) => <option key={p} value={p}>{PR_AR[p]}</option>)}
          </Select>
        </div>
        <div><Label>الحالة</Label>
          <Select value={filters.status ?? ""} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
            <option value="">الكل</option>{["NEW", "ASSIGNED", "IN_PROGRESS", "WAITING", "RESOLVED", "CLOSED", "CANCELLED"].map((s) => <option key={s} value={s}>{ST_AR[s]}</option>)}
          </Select>
        </div>
      </Card>

      {o && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stat("إجمالي الطلبات", o.total, "text-brand-700")}
            {stat("غير مُسندة", o.unassigned, "text-amber-600")}
            {stat("قيد المعالجة", o.in_progress, "text-indigo-600")}
            {stat("تم الحل", o.resolved, "text-emerald-600")}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stat("متأخرة", o.overdue, "text-orange-600")}
            {stat("خرق الاتفاقية", o.sla_breached, "text-red-600")}
            {stat("الالتزام بالاتفاقية", o.sla_compliance_percent != null ? `${o.sla_compliance_percent}%` : "—", "text-emerald-600")}
            {stat("متوسط زمن الحل", fmtMinutes(o.avg_resolution_minutes))}
          </div>
        </>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="الطلبات حسب الحالة">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byStatus.data?.items ?? []} dataKey="count" nameKey="label" outerRadius={90} label>
                {(byStatus.data?.items ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="الطلبات حسب الأولوية">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byPriority.data?.items ?? []}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {(byPriority.data?.items ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="الطلبات حسب المستشفى">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byHospital.data?.items ?? []} layout="vertical">
              <XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="label" width={140} /><Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="الطلبات حسب الفئة">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byCategory.data?.items ?? []} layout="vertical">
              <XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="label" width={140} /><Tooltip />
              <Bar dataKey="count" fill="#16a34a" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="اتجاه الطلبات عبر الزمن" full>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trends.data?.items ?? []}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis allowDecimals={false} /><Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="الطلبات حسب الفني" full>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byTech.data?.items ?? []}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function ChartCard({ title, children, full }: { title: string; children: React.ReactNode; full?: boolean }) {
  return (
    <Card className={`p-4 ${full ? "lg:col-span-2" : ""}`}>
      <h2 className="font-semibold text-sm mb-3">{title}</h2>
      {children}
    </Card>
  );
}
