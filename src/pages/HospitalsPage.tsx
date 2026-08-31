import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, ChevronRight } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { Department, Floor, Hospital } from "../lib/types";
import { Button, Card, Label, Modal, Spinner, TextInput, Toggle } from "../components/ui";

export default function HospitalsPage() {
  const qc = useQueryClient();
  const [hospitalId, setHospitalId] = useState<number>();
  const [floorId, setFloorId] = useState<number>();
  const [modal, setModal] = useState<{ type: "hospital" | "floor" | "department"; item?: any } | null>(null);

  const hospitals = useQuery({ queryKey: ["hospitals"], queryFn: async () => (await api.get<{ items: Hospital[] }>("/api/hospitals", { params: { include_inactive: true } })).data.items });
  const floors = useQuery({
    queryKey: ["floors", hospitalId], enabled: !!hospitalId,
    queryFn: async () => (await api.get<{ items: Floor[] }>(`/api/hospitals/${hospitalId}/floors`, { params: { include_inactive: true } })).data.items,
  });
  const departments = useQuery({
    queryKey: ["departments", floorId], enabled: !!floorId,
    queryFn: async () => (await api.get<{ items: Department[] }>(`/api/floors/${floorId}/departments`, { params: { include_inactive: true } })).data.items,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["hospitals"] });
    qc.invalidateQueries({ queryKey: ["floors"] });
    qc.invalidateQueries({ queryKey: ["departments"] });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">المستشفيات والمواقع</h1>
      <p className="text-sm text-slate-500">إدارة المستشفيات وطوابقها وأقسامها. العناصر المعطّلة تُخفى من نموذج الطلب لكنها تبقى محفوظة للطلبات السابقة.</p>

      <div className="grid md:grid-cols-3 gap-4">
        {/* المستشفيات */}
        <Column title="المستشفيات" onAdd={() => setModal({ type: "hospital" })}>
          {hospitals.isLoading ? <Spinner /> : hospitals.data?.map((h) => (
            <Row key={h.id} active={h.id === hospitalId} onClick={() => { setHospitalId(h.id); setFloorId(undefined); }}
              onEdit={() => setModal({ type: "hospital", item: h })}
              label={`${h.name} (${h.code})`} isActive={h.is_active} chevron />
          ))}
        </Column>

        {/* الطوابق */}
        <Column title="الطوابق" disabled={!hospitalId} onAdd={hospitalId ? () => setModal({ type: "floor" }) : undefined}>
          {!hospitalId ? <Hint text="اختر مستشفى" /> : floors.isLoading ? <Spinner /> : floors.data?.length === 0 ? <Hint text="لا توجد طوابق بعد" /> :
            floors.data?.map((f) => (
              <Row key={f.id} active={f.id === floorId} onClick={() => setFloorId(f.id)}
                onEdit={() => setModal({ type: "floor", item: f })} label={f.name} isActive={f.is_active} chevron />
            ))}
        </Column>

        {/* الأقسام */}
        <Column title="الأقسام" disabled={!floorId} onAdd={floorId ? () => setModal({ type: "department" }) : undefined}>
          {!floorId ? <Hint text="اختر طابقاً" /> : departments.isLoading ? <Spinner /> : departments.data?.length === 0 ? <Hint text="لا توجد أقسام بعد" /> :
            departments.data?.map((d) => (
              <Row key={d.id} onEdit={() => setModal({ type: "department", item: d })} label={d.name} isActive={d.is_active} />
            ))}
        </Column>
      </div>

      {modal && (
        <EntityModal type={modal.type} item={modal.item} hospitalId={hospitalId} floorId={floorId}
          onClose={() => setModal(null)} onDone={() => { setModal(null); refresh(); }} />
      )}
    </div>
  );
}

function Column({ title, children, onAdd, disabled }: { title: string; children: React.ReactNode; onAdd?: () => void; disabled?: boolean }) {
  return (
    <Card className="p-3">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-semibold text-sm">{title}</h2>
        {onAdd && <button onClick={onAdd} disabled={disabled} className="text-brand-600 hover:text-brand-800 disabled:opacity-40"><Plus className="w-4 h-4" /></button>}
      </div>
      <div className="space-y-1">{children}</div>
    </Card>
  );
}
function Row({ label, isActive, active, onClick, onEdit, chevron }: { label: string; isActive: boolean; active?: boolean; onClick?: () => void; onEdit: () => void; chevron?: boolean }) {
  return (
    <div className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${active ? "bg-brand-50 border border-brand-200" : "hover:bg-slate-50"}`}>
      <button className="flex-1 text-left flex items-center gap-1" onClick={onClick}>
        <span className={isActive ? "" : "text-slate-400 line-through"}>{label}</span>
        {!isActive && <span className="text-[10px] text-slate-400">(معطّل)</span>}
      </button>
      <div className="flex items-center gap-1">
        <button onClick={onEdit} className="text-slate-400 hover:text-brand-600"><Pencil className="w-3.5 h-3.5" /></button>
        {chevron && <ChevronRight className="w-4 h-4 text-slate-300" />}
      </div>
    </div>
  );
}
const Hint = ({ text }: { text: string }) => <p className="text-sm text-slate-400 px-3 py-4">{text}</p>;

function EntityModal({ type, item, hospitalId, floorId, onClose, onDone }: {
  type: "hospital" | "floor" | "department"; item?: any; hospitalId?: number; floorId?: number; onClose: () => void; onDone: () => void;
}) {
  const editing = !!item;
  const [form, setForm] = useState<any>({
    name: item?.name ?? "", code: item?.code ?? "", type: item?.type ?? "",
    is_active: item?.is_active ?? true,
  });
  const [error, setError] = useState<string>();
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const mut = useMutation({
    mutationFn: (): Promise<unknown> => {
      if (type === "hospital") {
        return editing
          ? api.patch(`/api/hospitals/${item.id}`, { name: form.name, type: form.type || null, is_active: form.is_active })
          : api.post("/api/hospitals", { name: form.name, code: form.code, type: form.type || undefined });
      }
      if (type === "floor") {
        return editing
          ? api.patch(`/api/floors/${item.id}`, { name: form.name, is_active: form.is_active })
          : api.post("/api/floors", { hospital_id: hospitalId, name: form.name });
      }
      return editing
        ? api.patch(`/api/departments/${item.id}`, { name: form.name, is_active: form.is_active })
        : api.post("/api/departments", { floor_id: floorId, name: form.name });
    },
    onSuccess: onDone,
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const titles = { hospital: "مستشفى", floor: "طابق", department: "قسم" };
  return (
    <Modal open onClose={onClose} title={`${editing ? "تعديل" : "إضافة"} ${titles[type]}`}>
      <div className="space-y-3">
        <div><Label>الاسم</Label><TextInput value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
        {type === "hospital" && !editing && <div><Label>الرمز (2–10 أحرف)</Label><TextInput value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} /></div>}
        {type === "hospital" && <div><Label>النوع</Label><TextInput value={form.type} onChange={(e) => set("type", e.target.value)} placeholder="مثال: مستشفى عام" /></div>}
        {editing && (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} /> مُفعّل</label>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button loading={mut.isPending} onClick={() => mut.mutate()}>{editing ? "حفظ" : "إنشاء"}</Button></div>
      </div>
    </Modal>
  );
}
