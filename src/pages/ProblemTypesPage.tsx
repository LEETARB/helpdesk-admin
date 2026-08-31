import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { Category, ProblemType } from "../lib/types";
import { Button, Card, EmptyState, Label, Modal, Select, Spinner, TextInput, Toggle } from "../components/ui";

export default function ProblemTypesPage() {
  const qc = useQueryClient();
  const [categoryId, setCategoryId] = useState<string>("");
  const [modal, setModal] = useState<{ item?: ProblemType } | null>(null);

  const categories = useQuery({ queryKey: ["categories-admin"], queryFn: async () => (await api.get<{ items: Category[] }>("/api/categories", { params: { include_inactive: true } })).data.items });
  const { data, isLoading } = useQuery({
    queryKey: ["problem-types-admin", categoryId],
    queryFn: async () => (await api.get<{ items: ProblemType[] }>("/api/problem-types", { params: { include_inactive: true, category_id: categoryId || undefined } })).data.items,
  });
  const catName = (id: number) => categories.data?.find((c) => c.id === id)?.name ?? "—";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">أنواع المشاكل</h1>
        <Button onClick={() => setModal({})} disabled={!categories.data?.length}><Plus className="w-4 h-4" /> نوع مشكلة جديد</Button>
      </div>
      <Card className="p-3">
        <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="md:w-64">
          <option value="">كل الفئات</option>
          {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Card>
      <Card>
        {isLoading ? <Spinner /> : !data || data.length === 0 ? <EmptyState message="لا توجد أنواع مشاكل." /> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-right"><tr>{["الاسم", "الفئة", "الحالة", ""].map((h, i) => <th key={i} className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y">
              {data.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-medium">{p.name}</td>
                  <td className="px-4 py-2 text-slate-500">{catName(p.category_id)}</td>
                  <td className="px-4 py-2"><Toggle active={p.is_active} /></td>
                  <td className="px-4 py-2"><button onClick={() => setModal({ item: p })} className="text-slate-400 hover:text-brand-600"><Pencil className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {modal && <PTModal item={modal.item} categories={categories.data ?? []} defaultCategory={categoryId}
        onClose={() => setModal(null)} onDone={() => { setModal(null); qc.invalidateQueries({ queryKey: ["problem-types-admin"] }); }} />}
    </div>
  );
}

function PTModal({ item, categories, defaultCategory, onClose, onDone }: {
  item?: ProblemType; categories: Category[]; defaultCategory: string; onClose: () => void; onDone: () => void;
}) {
  const editing = !!item;
  const [form, setForm] = useState({
    name: item?.name ?? "", category_id: String(item?.category_id ?? defaultCategory ?? categories[0]?.id ?? ""),
    is_active: item?.is_active ?? true,
  });
  const [error, setError] = useState<string>();
  const mut = useMutation({
    mutationFn: (): Promise<unknown> => editing
      ? api.patch(`/api/problem-types/${item!.id}`, { name: form.name, category_id: Number(form.category_id), is_active: form.is_active })
      : api.post("/api/problem-types", { name: form.name, category_id: Number(form.category_id) }),
    onSuccess: onDone, onError: (e) => setError(apiErrorMessage(e)),
  });
  return (
    <Modal open onClose={onClose} title={editing ? "تعديل نوع مشكلة" : "نوع مشكلة جديد"}>
      <div className="space-y-3">
        <div><Label>الفئة</Label><Select value={form.category_id} onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
        <div><Label>الاسم</Label><TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
        {editing && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} /> مُفعّل</label>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>إلغاء</Button><Button loading={mut.isPending} disabled={!form.category_id} onClick={() => mut.mutate()}>{editing ? "حفظ" : "إنشاء"}</Button></div>
      </div>
    </Modal>
  );
}
