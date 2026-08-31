import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, KeyRound, Ban, CheckCircle2, Pencil } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { User } from "../lib/types";
import { Button, Card, EmptyState, Label, Modal, Select, Spinner, TextInput, Toggle } from "../components/ui";
import { ROLE_AR } from "../lib/labels";

const ROLES = ["TECHNICIAN", "IT_MANAGER", "ADMIN"];

export default function UsersPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);
  const [resetFor, setResetFor] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get<{ items: User[] }>("/api/users")).data.items,
  });

  const toggleMut = useMutation({
    mutationFn: (u: User) => api.post(`/api/users/${u.id}/${u.is_active ? "disable" : "enable"}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">المستخدمون</h1>
        <Button onClick={() => setCreating(true)}><Plus className="w-4 h-4" /> مستخدم جديد</Button>
      </div>

      <Card>
        {isLoading ? <Spinner /> : !data || data.length === 0 ? <EmptyState message="لا يوجد مستخدمون." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-right">
                <tr>{["الاسم", "اسم المستخدم", "البريد الإلكتروني", "الدور", "الحالة", "الإجراءات"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y">
                {data.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2 font-medium">{u.full_name}</td>
                    <td className="px-4 py-2 text-slate-600">{u.username}</td>
                    <td className="px-4 py-2 text-slate-600">{u.email}</td>
                    <td className="px-4 py-2"><span className="px-2 py-0.5 rounded bg-slate-100 text-xs">{ROLE_AR[u.role]}</span></td>
                    <td className="px-4 py-2"><Toggle active={u.is_active} /></td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2 text-slate-500">
                        <button title="تعديل" onClick={() => setEditing(u)} className="hover:text-brand-600"><Pencil className="w-4 h-4" /></button>
                        <button title="إعادة تعيين كلمة المرور" onClick={() => setResetFor(u)} className="hover:text-brand-600"><KeyRound className="w-4 h-4" /></button>
                        <button title={u.is_active ? "تعطيل" : "تفعيل"} onClick={() => toggleMut.mutate(u)} className="hover:text-red-600">
                          {u.is_active ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {(creating || editing) && (
        <UserModal user={editing} onClose={() => { setCreating(false); setEditing(null); }}
          onDone={() => { setCreating(false); setEditing(null); qc.invalidateQueries({ queryKey: ["users"] }); }} />
      )}
      {resetFor && <ResetModal user={resetFor} onClose={() => setResetFor(null)} />}
    </div>
  );
}

function UserModal({ user, onClose, onDone }: { user: User | null; onClose: () => void; onDone: () => void }) {
  const editing = !!user;
  const [form, setForm] = useState({
    full_name: user?.full_name ?? "", username: user?.username ?? "", email: user?.email ?? "",
    phone: user?.phone ?? "", role: user?.role ?? "TECHNICIAN", password: "",
  });
  const [error, setError] = useState<string>();
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const mut = useMutation({
    mutationFn: (): Promise<unknown> => editing
      ? api.patch(`/api/users/${user!.id}`, { full_name: form.full_name, email: form.email, phone: form.phone || null, role: form.role })
      : api.post("/api/users", { ...form, phone: form.phone || undefined }),
    onSuccess: onDone,
    onError: (e) => setError(apiErrorMessage(e)),
  });

  return (
    <Modal open onClose={onClose} title={editing ? "تعديل مستخدم" : "مستخدم جديد"}>
      <div className="space-y-3">
        <div><Label>الاسم الكامل</Label><TextInput value={form.full_name} onChange={(e) => set("full_name", e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>اسم المستخدم</Label><TextInput value={form.username} disabled={editing} onChange={(e) => set("username", e.target.value)} /></div>
          <div><Label>الدور</Label><Select value={form.role} onChange={(e) => set("role", e.target.value)}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_AR[r as keyof typeof ROLE_AR]}</option>)}</Select></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>البريد الإلكتروني</Label><TextInput type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
          <div><Label>الهاتف</Label><TextInput value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        </div>
        {!editing && <div><Label>كلمة المرور (8 أحرف على الأقل)</Label><TextInput type="password" value={form.password} onChange={(e) => set("password", e.target.value)} /></div>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>إلغاء</Button>
          <Button loading={mut.isPending} onClick={() => mut.mutate()}>{editing ? "حفظ" : "إنشاء"}</Button>
        </div>
      </div>
    </Modal>
  );
}

function ResetModal({ user, onClose }: { user: User; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();
  const mut = useMutation({
    mutationFn: () => api.post(`/api/users/${user.id}/reset-password`, { password }),
    onSuccess: () => setDone(true),
    onError: (e) => setError(apiErrorMessage(e)),
  });
  return (
    <Modal open onClose={onClose} title={`إعادة تعيين كلمة المرور — ${user.full_name}`}>
      {done ? (
        <div className="space-y-3"><p className="text-sm text-emerald-700">تم تحديث كلمة المرور.</p><Button onClick={onClose}>إغلاق</Button></div>
      ) : (
        <div className="space-y-3">
          <div><Label>كلمة مرور جديدة (8 أحرف على الأقل)</Label><TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>إلغاء</Button>
            <Button loading={mut.isPending} disabled={password.length < 8} onClick={() => mut.mutate()}>إعادة تعيين</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
