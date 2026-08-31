import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, LogIn } from "lucide-react";
import { useAuth } from "../lib/auth";
import { apiErrorMessage } from "../lib/api";
import { Button, Card, Label, TextInput } from "../components/ui";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error && err.message.includes("administrators")
        ? "هذه البوابة مخصّصة للمسؤولين فقط."
        : apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900">
      <Card className="w-full max-w-sm p-6">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="mt-3 text-lg font-semibold">لوحة الإدارة</h1>
          <p className="text-sm text-slate-500">وحدة إدارة مكتب الدعم الفني</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <div><Label>اسم المستخدم</Label><TextInput value={username} onChange={(e) => setUsername(e.target.value)} autoFocus /></div>
          <div><Label>كلمة المرور</Label><TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading} className="w-full"><LogIn className="w-4 h-4" /> تسجيل الدخول</Button>
        </form>
      </Card>
    </div>
  );
}
