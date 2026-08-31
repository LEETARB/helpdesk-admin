import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Send, Lock, Paperclip, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { api, apiErrorMessage, API_BASE } from "../lib/api";
import { TicketDetail, TicketStatus, User } from "../lib/types";
import { Button, Card, Label, PriorityBadge, Select, Spinner, StatusBadge, TextArea } from "../components/ui";
import { PRIORITY_AR, STATUS_AR } from "../lib/labels";

const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export default function TicketDetailPage() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [comment, setComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [error, setError] = useState<string>();

  const { data: ticket, isLoading } = useQuery({
    queryKey: ["ticket", id],
    queryFn: async () => (await api.get<TicketDetail>(`/api/tickets/${id}`)).data,
  });
  const techs = useQuery({
    queryKey: ["technicians"],
    queryFn: async () => (await api.get<{ items: User[] }>("/api/users", { params: { role: "TECHNICIAN", active: "true" } })).data.items,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["ticket", id] });
  const onErr = (e: unknown) => setError(apiErrorMessage(e));

  const assignMut = useMutation({ mutationFn: (uid: number) => api.post(`/api/tickets/${id}/assign`, { assigned_to: uid }), onSuccess: invalidate, onError: onErr });
  const priorityMut = useMutation({ mutationFn: (p: string) => api.patch(`/api/tickets/${id}/priority`, { priority: p }), onSuccess: invalidate, onError: onErr });
  const commentMut = useMutation({ mutationFn: () => api.post(`/api/tickets/${id}/comments`, { comment, is_internal: isInternal }), onSuccess: () => { setComment(""); invalidate(); }, onError: onErr });
  const closeMut = useMutation({ mutationFn: () => api.post(`/api/tickets/${id}/close`, {}), onSuccess: invalidate, onError: onErr });
  const reopenMut = useMutation({ mutationFn: () => api.post(`/api/tickets/${id}/reopen`, {}), onSuccess: invalidate, onError: onErr });
  const cancelMut = useMutation({ mutationFn: () => api.patch(`/api/tickets/${id}/status`, { status: "CANCELLED" }), onSuccess: invalidate, onError: onErr });

  if (isLoading || !ticket) return <Spinner />;

  const info: [string, string | null][] = [
    ["المستشفى", ticket.hospital], ["الطابق", ticket.floor], ["القسم", ticket.department], ["الغرفة", ticket.room_number],
    ["مقدّم الطلب", ticket.complainant_name], ["الهاتف", ticket.complainant_phone], ["البريد الإلكتروني", ticket.complainant_email],
    ["الفئة", ticket.category], ["نوع المشكلة", ticket.problem_type],
    ["تاريخ الإنشاء", new Date(ticket.created_at).toLocaleString()],
    ["تاريخ الحل", ticket.resolved_at ? new Date(ticket.resolved_at).toLocaleString() : null],
    ["الموعد النهائي للحل", ticket.sla ? new Date(ticket.sla.resolution_deadline).toLocaleString() : null],
    ["حالة الاتفاقية", ticket.sla?.resolution_met == null ? "قيد الانتظار" : ticket.sla.resolution_met ? "ملتزم" : "مخروق"],
  ];

  return (
    <div className="space-y-4">
      <Link to="/tickets" className="text-sm text-brand-600 hover:underline inline-flex items-center gap-1">
        <ArrowLeft className="w-4 h-4 rotate-180" /> العودة إلى الطلبات
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-brand-700">{ticket.ticket_number}</h1>
          <div className="flex items-center gap-2 mt-1"><StatusBadge status={ticket.status} /> <PriorityBadge priority={ticket.priority} /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          {["RESOLVED"].includes(ticket.status) && <Button onClick={() => closeMut.mutate()}><CheckCircle2 className="w-4 h-4" /> إغلاق</Button>}
          {["RESOLVED", "CLOSED"].includes(ticket.status) && <Button variant="ghost" onClick={() => reopenMut.mutate()}><RotateCcw className="w-4 h-4" /> إعادة فتح</Button>}
          {!["CLOSED", "CANCELLED", "RESOLVED"].includes(ticket.status) && <Button variant="danger" onClick={() => cancelMut.mutate()}><XCircle className="w-4 h-4" /> إلغاء</Button>}
        </div>
      </div>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>}

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-4">
            <h2 className="font-semibold text-sm mb-2">الوصف</h2>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{ticket.description}</p>
          </Card>

          <Card className="p-4">
            <h2 className="font-semibold text-sm mb-3">التعليقات والملاحظات</h2>
            <div className="space-y-2 mb-3">
              {ticket.comments.length === 0 && <p className="text-sm text-slate-400">لا توجد تعليقات بعد.</p>}
              {ticket.comments.map((c) => (
                <div key={c.id} className={`rounded-lg p-3 text-sm border ${c.is_internal ? "bg-amber-50 border-amber-200" : "bg-slate-50"}`}>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-medium text-slate-700">{c.author?.full_name ?? "النظام"} {c.is_internal && <span className="inline-flex items-center gap-0.5 text-amber-700"><Lock className="w-3 h-3" /> داخلية</span>}</span>
                    <span>{new Date(c.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-700 whitespace-pre-wrap">{c.comment}</p>
                </div>
              ))}
            </div>
            <TextArea rows={3} placeholder="أضف تعليقاً…" value={comment} onChange={(e) => setComment(e.target.value)} />
            <div className="flex items-center justify-between mt-2">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} /> ملاحظة داخلية
              </label>
              <Button loading={commentMut.isPending} disabled={!comment.trim()} onClick={() => commentMut.mutate()}><Send className="w-4 h-4" /> نشر</Button>
            </div>
          </Card>

          {ticket.attachments.length > 0 && (
            <Card className="p-4">
              <h2 className="font-semibold text-sm mb-2">المرفقات</h2>
              <ul className="space-y-1">
                {ticket.attachments.map((a) => (
                  <li key={a.id} className="text-sm">
                    <a className="text-brand-600 hover:underline inline-flex items-center gap-1" href={`${API_BASE}/api/tickets/${ticket.id}/attachments/${a.id}`}>
                      <Paperclip className="w-3 h-3" /> {a.original_filename}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <h2 className="font-semibold text-sm">الإدارة</h2>
            <div>
              <Label>الإسناد إلى</Label>
              <Select value={ticket.assigned_to?.id ?? ""} onChange={(e) => e.target.value && assignMut.mutate(Number(e.target.value))}>
                <option value="">غير مُسند</option>
                {(techs.data ?? []).map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
              </Select>
            </div>
            <div>
              <Label>الأولوية</Label>
              <Select value={ticket.priority} onChange={(e) => priorityMut.mutate(e.target.value)}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_AR[p as keyof typeof PRIORITY_AR] ?? p}</option>)}
              </Select>
            </div>
            {ticket.rating && (
              <div className="text-sm">
                <Label>تقييم المستفيد</Label>
                <p className="text-amber-500">{"★".repeat(ticket.rating.rating)}{"☆".repeat(5 - ticket.rating.rating)}</p>
                {ticket.rating.comment && <p className="text-xs text-slate-500">{ticket.rating.comment}</p>}
              </div>
            )}
          </Card>

          <Card className="p-4">
            <h2 className="font-semibold text-sm mb-2">التفاصيل</h2>
            <dl className="divide-y divide-slate-100">
              {info.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 text-sm gap-2">
                  <dt className="text-slate-500">{k}</dt><dd className="font-medium text-slate-800 text-left">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-4">
            <h2 className="font-semibold text-sm mb-2">سجل النشاط</h2>
            <ol className="space-y-2 text-xs">
              {ticket.status_history.map((h) => (
                <li key={h.id} className="flex gap-2">
                  <span className="text-slate-400 whitespace-nowrap">{new Date(h.created_at).toLocaleString()}</span>
                  <span className="text-slate-700">{h.old_status ? `${STATUS_AR[h.old_status as TicketStatus] ?? h.old_status} ← ` : ""}{STATUS_AR[h.new_status as TicketStatus] ?? h.new_status}{h.changed_by ? ` · ${h.changed_by.full_name}` : ""}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
