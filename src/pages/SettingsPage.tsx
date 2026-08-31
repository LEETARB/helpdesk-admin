import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { SystemSetting } from "../lib/types";
import { Button, Card, Label, Spinner, TextInput } from "../components/ui";

const BOOLEAN_KEYS = ["allow_public_status_check", "rating_enabled", "sla_enabled"];

const KEY_AR: Record<string, string> = {
  system_name: "اسم النظام",
  allow_public_status_check: "السماح بتتبّع الحالة العام",
  max_attachment_size: "الحد الأقصى لحجم المرفق (بايت)",
  ticket_prefix_khd: "بادئة أرقام طلبات مستشفى خديجة",
  ticket_prefix_mjt: "بادئة أرقام طلبات مستشفى المجتبى",
  rating_enabled: "تفعيل تقييم المستفيد",
  sla_enabled: "تفعيل اتفاقيات الخدمة",
};

export default function SettingsPage() {
  const qc = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string>();
  const [error, setError] = useState<string>();

  const { data, isLoading } = useQuery({
    queryKey: ["settings"], queryFn: async () => (await api.get<{ items: SystemSetting[] }>("/api/admin/settings")).data.items,
  });

  useEffect(() => {
    if (data) setValues(Object.fromEntries(data.map((s) => [s.key, s.value ?? ""])));
  }, [data]);

  const saveMut = useMutation({
    mutationFn: (key: string) => api.put(`/api/admin/settings/${key}`, { value: values[key] }),
    onError: (e) => setError(apiErrorMessage(e)),
    onSettled: () => { setSaving(undefined); qc.invalidateQueries({ queryKey: ["settings"] }); },
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-bold">إعدادات النظام</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Card className="divide-y">
        {data?.map((s) => {
          const isBool = BOOLEAN_KEYS.includes(s.key);
          return (
            <div key={s.key} className="p-4 flex items-center justify-between gap-4">
              <div className="flex-1">
                <Label>{KEY_AR[s.key] ?? s.key}</Label>
                <p className="text-xs text-slate-400 font-mono">{s.key}</p>
              </div>
              <div className="flex items-center gap-2">
                {isBool ? (
                  <input type="checkbox" checked={values[s.key] === "true"}
                    onChange={(e) => setValues((v) => ({ ...v, [s.key]: e.target.checked ? "true" : "false" }))} className="w-5 h-5" />
                ) : (
                  <TextInput value={values[s.key] ?? ""} onChange={(e) => setValues((v) => ({ ...v, [s.key]: e.target.value }))} className="w-48" />
                )}
                <Button variant="ghost" loading={saving === s.key} onClick={() => { setSaving(s.key); saveMut.mutate(s.key); }}>
                  <Save className="w-4 h-4" /> حفظ
                </Button>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
