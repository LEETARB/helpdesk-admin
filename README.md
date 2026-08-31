# بوابة الإدارة — Admin Portal

واجهة الإدارة (ADMIN / IT_MANAGER): لوحات، إسناد الطلبات، المستخدمون، المستشفيات، الفئات،
اتفاقيات الخدمة، التقارير، سجلات التدقيق، رموز QR، الإعدادات. جزء من نظام مكتب الدعم الفني.
تطبيق React + Vite + TypeScript مستقل النشر.

## التشغيل محلياً
```bash
npm install
cp .env.example .env    # وضع VITE_API_BASE_URL = رابط الباكيند
npm run dev             # http://localhost:5175
```

## النشر على Vercel (دومين مستقل من الجذر)
- Framework Preset: **Vite** · Build: `npm run build` · Output: `dist`
- متغيّر البيئة:
  - `VITE_API_BASE_URL` = رابط الباكيند
  - **لا تضبط** `VITE_BASE_PATH` (يبقى `/`).
- `vercel.json` يوجّه مسارات الـ SPA.

> داخل Docker الموحّد تُقدَّم تحت `/admin/`. على Vercel من الجذر تلقائياً.
