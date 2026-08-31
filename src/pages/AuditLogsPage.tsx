import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { AuditLog, Paginated } from "../lib/types";
import { Card, EmptyState, Select, Spinner, TextInput } from "../components/ui";
import { AUDIT_ACTION_AR } from "../lib/labels";

const ACTIONS = [
  "", "login", "logout", "ticket_created", "ticket_assigned", "ticket_reassigned",
  "ticket_status_changed", "ticket_priority_changed", "user_created", "user_updated",
  "user_disabled", "hospital_created", "category_created", "sla_updated", "settings_changed",
];

export default function AuditLogsPage() {
  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [page, setPage] = useState(1);

  const params = { action: action || undefined, entity_type: entityType || undefined, page, page_size: 50 };
  const { data, isLoading } = useQuery({
    queryKey: ["audit", params],
    queryFn: async () => (await api.get<Paginated<AuditLog>>("/api/admin/audit-logs", { params })).data,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">سجلات التدقيق</h1>
      <Card className="p-3 flex flex-col md:flex-row gap-2">
        <Select value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} className="md:w-64">
          {ACTIONS.map((a) => <option key={a} value={a}>{a ? (AUDIT_ACTION_AR[a] ?? a.replace(/_/g, " ")) : "كل الإجراءات"}</option>)}
        </Select>
        <TextInput placeholder="نوع الكيان (مثال: ticket, user)" value={entityType} onChange={(e) => { setEntityType(e.target.value); setPage(1); }} className="md:w-64" />
      </Card>
      <Card>
        {isLoading ? <Spinner /> : !data || data.items.length === 0 ? <EmptyState message="لا توجد سجلات." /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-right"><tr>{["التاريخ", "المستخدم", "الإجراء", "الكيان", "IP"].map((h, i) => <th key={i} className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
                <tbody className="divide-y">
                  {data.items.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2 text-slate-500 whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
                      <td className="px-4 py-2">{l.user?.full_name ?? <span className="text-slate-400">النظام/عام</span>}</td>
                      <td className="px-4 py-2"><span className="px-2 py-0.5 rounded bg-slate-100 text-xs">{AUDIT_ACTION_AR[l.action] ?? l.action}</span></td>
                      <td className="px-4 py-2 text-slate-500">{l.entity_type ?? "—"}{l.entity_id ? ` #${l.entity_id}` : ""}</td>
                      <td className="px-4 py-2 text-slate-400 text-xs">{l.ip_address ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-slate-500">صفحة {data.pagination.page} من {data.pagination.total_pages || 1} · {data.pagination.total} سجل</span>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded border disabled:opacity-40">السابق</button>
                <button disabled={page >= (data.pagination.total_pages || 1)} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded border disabled:opacity-40">التالي</button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
