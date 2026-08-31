import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { Category } from "../lib/types";
import { Button, Card, EmptyState, Label, Modal, Spinner, TextInput, Toggle } from "../components/ui";

export default function CategoriesPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<{ item?: Category } | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["categories-admin"],
    queryFn: async () => (await api.get<{ items: Category[] }>("/api/categories", { params: { include_inactive: true } })).data.items,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">فئات المشاكل</h1>
        <Button onClick={() => setModal({})}><Plus className="w-4 h-4" /> فئة جديدة</Button>
      </div>
      <Card>
        {isLoading ? <Spinner /> : !data || data.length === 0 ? <EmptyState message="لا توجد فئات." /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-right"><tr>{["الاسم", "الوصف", "الحالة", ""].map((h, i) => <th key={i} className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y">
              {data.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-medium">{c.name}</td>
                  <td className="px-4 py-2 text-slate-500">{c.description ?? "—"}</td>
                  <td className="px-4 py-2"><Toggle active={c.is_active} /></td>
                  <td className="px-4 py-2"><button onClick={() => setModal({ item: c })} className="text-slate-400 hover:text-brand-600"><Pencil className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {modal && <CategoryModal item={modal.item} onClose={() => setModal(null)} onDone={() => { setModal(null); qc.invalidateQueries({ queryKey: ["categories-admin"] }); }} />}
    </div>
  );
}

function CategoryModal({ item, onClose, onDone }: { item?: Category; onClose: () => void; onDone: () => void }) {
  const editing = !!item;
  const [form, setForm] = useState({ name: item?.name ?? "", description: item?.description ?? "", is_active: item?.is_active ?? true });
  const [error, setError] = useState<string>();
  const mut = useMutation({
    mutationFn: (): Promise<unknown> => editing
      ? api.patch(`/api/categories/${item!.id}`, form)
      : api.post("/api/categories", { name: form.name, description: form.description || undefined }),
    onSuccess: onDone, onError: (e) => setError(apiErrorMessage(e)),
  });
  return (
    <Modal open onClose={onClose} title={editing ? "تعديل فئة" : "فئة جديدة"}>
      <div className="space-y-3">
        <div><Label>الاسم</Label><TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
        <div><Label>الوصف</Label><TextInput value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
        {editing && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} /> مُفعّل</label>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button loading={mut.isPending} onClick={() => mut.mutate()}>{editing ? "حفظ" : "إنشاء"}</Button></div>
      </div>
    </Modal>
  );
}
