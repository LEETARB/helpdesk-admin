import { Priority, Role, TicketStatus } from "./types";

export const STATUS_AR: Record<TicketStatus, string> = {
  NEW: "جديدة",
  ASSIGNED: "مُسندة",
  IN_PROGRESS: "قيد المعالجة",
  WAITING: "بالانتظار",
  RESOLVED: "تم الحل",
  CLOSED: "مغلقة",
  CANCELLED: "ملغاة",
};

export const PRIORITY_AR: Record<Priority, string> = {
  LOW: "منخفضة",
  MEDIUM: "متوسطة",
  HIGH: "عالية",
  CRITICAL: "حرجة",
};

export const ROLE_AR: Record<Role, string> = {
  ADMIN: "مدير النظام",
  IT_MANAGER: "مدير تقنية المعلومات",
  TECHNICIAN: "فني",
};

// أسماء إجراءات سجل التدقيق بالعربية
export const AUDIT_ACTION_AR: Record<string, string> = {
  login: "تسجيل دخول",
  logout: "تسجيل خروج",
  ticket_created: "إنشاء طلب",
  ticket_assigned: "إسناد طلب",
  ticket_reassigned: "إعادة إسناد",
  ticket_status_changed: "تغيير الحالة",
  ticket_priority_changed: "تغيير الأولوية",
  user_created: "إنشاء مستخدم",
  user_updated: "تعديل مستخدم",
  user_disabled: "تعطيل مستخدم",
  user_enabled: "تفعيل مستخدم",
  user_password_reset: "إعادة تعيين كلمة المرور",
  hospital_created: "إنشاء مستشفى",
  hospital_updated: "تعديل مستشفى",
  floor_created: "إنشاء طابق",
  floor_updated: "تعديل طابق",
  department_created: "إنشاء قسم",
  department_updated: "تعديل قسم",
  category_created: "إنشاء فئة",
  category_updated: "تعديل فئة",
  problem_type_created: "إنشاء نوع مشكلة",
  problem_type_updated: "تعديل نوع مشكلة",
  sla_updated: "تعديل اتفاقية خدمة",
  settings_changed: "تغيير الإعدادات",
  qr_created: "إنشاء رمز QR",
  qr_deactivated: "تعطيل رمز QR",
};
