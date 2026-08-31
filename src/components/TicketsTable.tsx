import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, UserPlus } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { Paginated, TicketListItem, User } from "../lib/types";
import { Button, Card, EmptyState, Label, Modal, PriorityBadge, Select, Spinner, StatusBadge, TextInput } from "./ui";

interface Props { bucket?: "unassigned"; title: string; }

const ST_AR: Record<string, string> = { NEW: "جديدة", ASSIGNED: "مُسندة", IN_PROGRESS: "قيد المعالجة", WAITING: "بالانتظار", RESOLVED: "تم الحل", CLOSED: "مغلقة", CANCELLED: "ملغاة" };
const PR_AR: Record<string, string> = { LOW: "منخفضة", MEDIUM: "متوسطة", HIGH: "عالية", CRITICAL: "حرجة" };

export default function TicketsTable({ bucket, title }: Props) {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [assignFor, setAssignFor] = useState<TicketListItem | null>(null);

  const params = {
    q: q || undefined, status: status || undefined, priority: priority || undefined,
    bucket, page, page_size: 20, sort: "-created_at",
  };
  const { data, isLoading } = useQuery({
    queryKey: ["tickets", params],
    queryFn: async () => (await api.get<Paginated<TicketListItem>>("/api/tickets", { params })).data,
  });

  const techs = useQuery({
    queryKey: ["technicians"],
    queryFn: async () => (await api.get<{ items: User[] }>("/api/users", { params: { role: "TECHNICIAN", active: "true" } })).data.items,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>

      <Card className="p-3 flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute right-3 top-2.5 text-slate-400" />
          <TextInput className="pr-9" placeholder="ابحث برقم الطلب أو الاسم أو الوصف" value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        {!bucket && (
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="md:w-44">
            <option value="">كل الحالات</option>
            {Object.entries(ST_AR).map(([s, l]) => <option key={s} value={s}>{l}</option>)}
          </Select>
        )}
        <Select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} className="md:w-40">
          <option value="">كل الأولويات</option>
          {Object.entries(PR_AR).map(([p, l]) => <option key={p} value={p}>{l}</option>)}
        </Select>
      </Card>

      <Card>
        {isLoading ? <Spinner /> : !data || data.items.length === 0 ? <EmptyState message="لا توجد طلبات." /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-right">
                  <tr>
                    {["الطلب", "الموقع", "الفئة", "الأولوية", "الحالة", "المُسند إليه", "تاريخ الإنشاء", ""].map((h, i) => (
                      <th key={i} className="px-4 py-2 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.items.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2">
                        <Link to={`/tickets/${t.id}`} className="font-medium text-brand-700 hover:underline">{t.ticket_number}</Link>
                        <p className="text-xs text-slate-400">{t.complainant_name}</p>
                      </td>
                      <td className="px-4 py-2 text-slate-600">{t.hospital}<br /><span className="text-xs text-slate-400">{t.floor}</span></td>
                      <td className="px-4 py-2 text-slate-600">{t.category ?? "—"}</td>
                      <td className="px-4 py-2"><PriorityBadge priority={t.priority} /></td>
                      <td className="px-4 py-2"><StatusBadge status={t.status} /></td>
                      <td className="px-4 py-2 text-slate-600">{t.assigned_to?.full_name ?? <span className="text-amber-600">غير مُسند</span>}</td>
                      <td className="px-4 py-2 text-slate-500 whitespace-nowrap">{new Date(t.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-2">
                        <button onClick={() => setAssignFor(t)} className="text-brand-600 hover:text-brand-800" title="Assign">
                          <UserPlus className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-slate-500">صفحة {data.pagination.page} من {data.pagination.total_pages || 1} · {data.pagination.total} طلب</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded border disabled:opacity-40">السابق</button>
                <button disabled={page >= (data.pagination.total_pages || 1)} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded border disabled:opacity-40">التالي</button>
              </div>
            </div>
          </>
        )}
      </Card>

      <AssignModal
        ticket={assignFor}
        technicians={techs.data ?? []}
        onClose={() => setAssignFor(null)}
        onDone={() => { setAssignFor(null); qc.invalidateQueries({ queryKey: ["tickets"] }); }}
      />
    </div>
  );
}

function AssignModal({ ticket, technicians, onClose, onDone }: {
  ticket: TicketListItem | null; technicians: User[]; onClose: () => void; onDone: () => void;
}) {
  const [techId, setTechId] = useState<number | "">("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const mut = useMutation({
    mutationFn: () => api.post(`/api/tickets/${ticket!.id}/assign`, { assigned_to: techId, reason: reason || undefined }),
    onSuccess: onDone,
    onError: (e) => setError(apiErrorMessage(e)),
  });

  return (
    <Modal open={!!ticket} onClose={onClose} title={`إسناد ${ticket?.ticket_number ?? ""}`}>
      <div className="space-y-3">
        <div>
          <Label>الفني</Label>
          <Select value={techId} onChange={(e) => setTechId(Number(e.target.value) || "")}>
            <option value="">اختر الفني…</option>
            {technicians.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
          </Select>
        </div>
        <div>
          <Label>السبب (اختياري)</Label>
          <TextInput value={reason} onChange={(e) => setReason(e.target.value)} placeholder="مثال: مختص بالشبكات" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>إلغاء</Button>
          <Button loading={mut.isPending} disabled={!techId} onClick={() => mut.mutate()}>إسناد</Button>
        </div>
      </div>
    </Modal>
  );
}
