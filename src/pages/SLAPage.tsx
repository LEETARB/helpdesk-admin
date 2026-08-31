import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { SLAPolicy } from "../lib/types";
import { Button, Card, Label, Modal, PriorityBadge, Spinner, TextInput, Toggle, fmtMinutes } from "../components/ui";
import { PRIORITY_AR as PR_AR } from "../lib/labels";

export default function SLAPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<SLAPolicy | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["sla"], queryFn: async () => (await api.get<{ items: SLAPolicy[] }>("/api/admin/sla-policies")).data.items,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">اتفاقيات مستوى الخدمة</h1>
      <p className="text-sm text-slate-500">أهداف الاستجابة والحل لكل أولوية. تعديل السياسة يؤثر على الطلبات المستقبلية فقط — كل طلب يحفظ نسخة من اتفاقيته عند إنشائه.</p>
      <Card>
        {isLoading ? <Spinner /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-right"><tr>{["الأولوية", "هدف الاستجابة", "هدف الحل", "الحالة", ""].map((h, i) => <th key={i} className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y">
              {data?.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2"><PriorityBadge priority={p.priority} /></td>
                  <td className="px-4 py-2">{fmtMinutes(p.response_time_minutes)} <span className="text-xs text-slate-400">({p.response_time_minutes} د)</span></td>
                  <td className="px-4 py-2">{fmtMinutes(p.resolution_time_minutes)} <span className="text-xs text-slate-400">({p.resolution_time_minutes} د)</span></td>
                  <td className="px-4 py-2"><Toggle active={p.is_active} /></td>
                  <td className="px-4 py-2"><button onClick={() => setEditing(p)} className="text-slate-400 hover:text-brand-600"><Pencil className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {editing && <SLAModal policy={editing} onClose={() => setEditing(null)} onDone={() => { setEditing(null); qc.invalidateQueries({ queryKey: ["sla"] }); }} />}
    </div>
  );
}

function SLAModal({ policy, onClose, onDone }: { policy: SLAPolicy; onClose: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ response: policy.response_time_minutes, resolution: policy.resolution_time_minutes, is_active: policy.is_active });
  const [error, setError] = useState<string>();
  const mut = useMutation({
    mutationFn: () => api.patch(`/api/admin/sla-policies/${policy.id}`, {
      response_time_minutes: form.response, resolution_time_minutes: form.resolution, is_active: form.is_active,
    }),
    onSuccess: onDone, onError: (e) => setError(apiErrorMessage(e)),
  });
  return (
    <Modal open onClose={onClose} title={`تعديل الاتفاقية — ${PR_AR[policy.priority] ?? policy.priority}`}>
      <div className="space-y-3">
        <div><Label>زمن الاستجابة (بالدقائق)</Label><TextInput type="number" value={form.response} onChange={(e) => setForm((f) => ({ ...f, response: Number(e.target.value) }))} /></div>
        <div><Label>زمن الحل (بالدقائق)</Label><TextInput type="number" value={form.resolution} onChange={(e) => setForm((f) => ({ ...f, resolution: Number(e.target.value) }))} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} /> مُفعّل</label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button loading={mut.isPending} onClick={() => mut.mutate()}>حفظ</Button></div>
      </div>
    </Modal>
  );
}
