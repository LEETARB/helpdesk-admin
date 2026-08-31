import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, QrCode as QrIcon, Power, Download } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { Department, Floor, Hospital, QRCode } from "../lib/types";
import { Button, Card, EmptyState, Label, Modal, Select, Spinner, TextInput, Toggle } from "../components/ui";

export default function QRCodesPage() {
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ["qr"], queryFn: async () => (await api.get<{ items: QRCode[] }>("/api/admin/qr-codes")).data.items });
  const toggle = useMutation({
    mutationFn: (q: QRCode) => api.post(`/api/admin/qr-codes/${q.id}/${q.is_active ? "deactivate" : "activate"}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qr"] }),
  });

  async function downloadImage(q: QRCode) {
    const base = `${location.origin}`; // complainant portal served at same origin root
    const res = await api.get(`/api/admin/qr-codes/${q.id}/image`, { params: { base_url: base }, responseType: "blob" });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url; a.download = `qr-${q.code}.png`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">رموز QR للمواقع</h1>
        <Button onClick={() => setCreating(true)}><Plus className="w-4 h-4" /> رمز QR جديد</Button>
      </div>
      <p className="text-sm text-slate-500">ترمّز رموز QR إلى رمز موقع آمن يقوم بتعبئة نموذج الطلب مسبقاً بالمستشفى والطابق والقسم. لا تُخزَّن أي بيانات حساسة في الرمز.</p>

      <Card>
        {isLoading ? <Spinner /> : !data || data.length === 0 ? <EmptyState message="لا توجد رموز QR بعد." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-right"><tr>{["الموقع", "التسمية", "الرمز", "الحالة", "الإجراءات"].map((h, i) => <th key={i} className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
              <tbody className="divide-y">
                {data.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2">{q.hospital} · {q.floor}{q.department ? ` · ${q.department}` : ""}</td>
                    <td className="px-4 py-2 text-slate-500">{q.label ?? "—"}</td>
                    <td className="px-4 py-2 font-mono text-xs text-slate-400">{q.code.slice(0, 12)}…</td>
                    <td className="px-4 py-2"><Toggle active={q.is_active} /></td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2 text-slate-500">
                        <button title="تنزيل PNG" onClick={() => downloadImage(q)} className="hover:text-brand-600"><Download className="w-4 h-4" /></button>
                        <button title={q.is_active ? "تعطيل" : "تفعيل"} onClick={() => toggle.mutate(q)} className="hover:text-red-600"><Power className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && <QRModal onClose={() => setCreating(false)} onDone={() => { setCreating(false); qc.invalidateQueries({ queryKey: ["qr"] }); }} />}
    </div>
  );
}

function QRModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [hospitalId, setHospitalId] = useState<string>("");
  const [floorId, setFloorId] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string>();

  const hospitals = useQuery({ queryKey: ["hospitals"], queryFn: async () => (await api.get<{ items: Hospital[] }>("/api/hospitals")).data.items });
  const floors = useQuery({ queryKey: ["floors", hospitalId], enabled: !!hospitalId, queryFn: async () => (await api.get<{ items: Floor[] }>(`/api/hospitals/${hospitalId}/floors`)).data.items });
  const departments = useQuery({ queryKey: ["departments", floorId], enabled: !!floorId, queryFn: async () => (await api.get<{ items: Department[] }>(`/api/floors/${floorId}/departments`)).data.items });

  const mut = useMutation({
    mutationFn: () => api.post("/api/admin/qr-codes", {
      hospital_id: Number(hospitalId), floor_id: Number(floorId),
      department_id: departmentId ? Number(departmentId) : undefined, label: label || undefined,
    }),
    onSuccess: onDone, onError: (e) => setError(apiErrorMessage(e)),
  });

  return (
    <Modal open onClose={onClose} title="رمز QR جديد للموقع">
      <div className="space-y-3">
        <div><Label>المستشفى</Label><Select value={hospitalId} onChange={(e) => { setHospitalId(e.target.value); setFloorId(""); setDepartmentId(""); }}>
          <option value="">اختر…</option>{hospitals.data?.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</Select></div>
        <div><Label>الطابق</Label><Select value={floorId} disabled={!hospitalId} onChange={(e) => { setFloorId(e.target.value); setDepartmentId(""); }}>
          <option value="">اختر…</option>{floors.data?.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</Select></div>
        <div><Label>القسم (اختياري)</Label><Select value={departmentId} disabled={!floorId} onChange={(e) => setDepartmentId(e.target.value)}>
          <option value="">بدون</option>{departments.data?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select></div>
        <div><Label>التسمية (اختياري)</Label><TextInput value={label} onChange={(e) => setLabel(e.target.value)} placeholder="مثال: ملصق مدخل المختبر" /></div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button loading={mut.isPending} disabled={!hospitalId || !floorId} onClick={() => mut.mutate()}><QrIcon className="w-4 h-4" /> إنشاء</Button></div>
      </div>
    </Modal>
  );
}
