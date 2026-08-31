import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, FileSpreadsheet, Download } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { Button, Card, Label, Select, Spinner, TextInput } from "../components/ui";

const REPORTS = [
  { key: "tickets", label: "تقرير الطلبات العام" },
  { key: "hospitals", label: "تقرير المستشفيات" },
  { key: "floors", label: "تقرير الطوابق" },
  { key: "departments", label: "تقرير الأقسام" },
  { key: "categories", label: "تقرير الفئات" },
  { key: "problem-types", label: "تقرير أنواع المشاكل" },
  { key: "priority", label: "تقرير الأولويات" },
  { key: "status", label: "تقرير الحالات" },
  { key: "technicians", label: "تقرير أداء الفنيين" },
  { key: "sla", label: "تقرير اتفاقيات الخدمة" },
];

// ترجمة رؤوس الأعمدة القادمة من الخادم
const HEADER_AR: Record<string, string> = {
  Status: "الحالة", Hospital: "المستشفى", Floor: "الطابق", Department: "القسم",
  Category: "الفئة", "Problem Type": "نوع المشكلة", Priority: "الأولوية", Tickets: "عدد الطلبات",
  Technician: "الفني", Assigned: "مُسندة", Resolved: "محلولة", Closed: "مغلقة", Open: "مفتوحة",
  "In Progress": "قيد المعالجة", Waiting: "بالانتظار", Overdue: "متأخرة", "SLA Breached": "خرق الاتفاقية",
  "Avg Response (min)": "متوسط الاستجابة (د)", "Avg Resolution (min)": "متوسط الحل (د)",
  "SLA %": "نسبة الالتزام %", Rating: "التقييم", Metric: "المؤشر", Value: "القيمة",
};
const VALUE_AR: Record<string, string> = {
  NEW: "جديدة", ASSIGNED: "مُسندة", IN_PROGRESS: "قيد المعالجة", WAITING: "بالانتظار",
  RESOLVED: "تم الحل", CLOSED: "مغلقة", CANCELLED: "ملغاة",
  LOW: "منخفضة", MEDIUM: "متوسطة", HIGH: "عالية", CRITICAL: "حرجة",
  "Response Compliance %": "نسبة الالتزام بالاستجابة %", "Resolution Compliance %": "نسبة الالتزام بالحل %",
  Breached: "المخروقة", Overdue: "المتأخرة",
};
const trHeader = (h: string) => HEADER_AR[h] ?? h;
const trValue = (v: string | number | null) => (v == null ? "—" : VALUE_AR[String(v)] ?? String(v));

interface ReportData { title: string; headers: string[]; rows: (string | number | null)[][]; }

export default function ReportsPage() {
  const [report, setReport] = useState("tickets");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [downloading, setDownloading] = useState<string>();
  const [error, setError] = useState<string>();

  const params = { date_from: dateFrom || undefined, date_to: dateTo || undefined };
  const { data, isLoading } = useQuery({
    queryKey: ["report", report, params],
    queryFn: async () => (await api.get<ReportData>(`/api/reports/${report}`, { params })).data,
  });

  async function download(fmt: "pdf" | "excel") {
    setError(undefined);
    setDownloading(fmt);
    try {
      const res = await api.get(`/api/reports/export/${fmt}`, {
        params: { report, ...params }, responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${report}-report.${fmt === "excel" ? "xlsx" : "pdf"}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setDownloading(undefined);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">التقارير</h1>

      <Card className="p-3 grid md:grid-cols-4 gap-3">
        <div className="md:col-span-2">
          <Label>التقرير</Label>
          <Select value={report} onChange={(e) => setReport(e.target.value)}>
            {REPORTS.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
          </Select>
        </div>
        <div><Label>من تاريخ</Label><TextInput type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} /></div>
        <div><Label>إلى تاريخ</Label><TextInput type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} /></div>
      </Card>

      <div className="flex gap-2">
        <Button variant="ghost" loading={downloading === "pdf"} onClick={() => download("pdf")}><FileText className="w-4 h-4" /> تصدير PDF</Button>
        <Button variant="ghost" loading={downloading === "excel"} onClick={() => download("excel")}><FileSpreadsheet className="w-4 h-4" /> تصدير Excel</Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <Card>
        {isLoading ? <Spinner /> : !data ? null : (
          <>
            <div className="px-4 py-3 border-b flex items-center justify-between">
              <h2 className="font-semibold text-sm">{REPORTS.find((r) => r.key === report)?.label ?? data.title}</h2>
              <span className="text-xs text-slate-400 flex items-center gap-1"><Download className="w-3 h-3" /> {data.rows.length} صف</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-right"><tr>{data.headers.map((h, i) => <th key={i} className="px-4 py-2 font-medium whitespace-nowrap">{trHeader(h)}</th>)}</tr></thead>
                <tbody className="divide-y">
                  {data.rows.length === 0 ? (
                    <tr><td colSpan={data.headers.length} className="px-4 py-8 text-center text-slate-400">لا توجد بيانات للفترة المحددة.</td></tr>
                  ) : data.rows.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      {row.map((cell, j) => <td key={j} className="px-4 py-2 whitespace-nowrap">{trValue(cell)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="px-4 py-2 text-xs text-slate-400 border-t">ملاحظة: ملفات PDF/Excel المُصدَّرة تكون باللغة الإنجليزية حالياً.</p>
          </>
        )}
      </Card>
    </div>
  );
}
