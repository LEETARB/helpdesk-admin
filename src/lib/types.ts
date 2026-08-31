export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type TicketStatus =
  | "NEW" | "ASSIGNED" | "IN_PROGRESS" | "WAITING" | "RESOLVED" | "CLOSED" | "CANCELLED";
export type Role = "ADMIN" | "IT_MANAGER" | "TECHNICIAN";

export interface User {
  id: number; full_name: string; username: string; email: string; phone?: string | null;
  role: Role; hospital_id?: number | null; department_id?: number | null; is_active: boolean;
  last_login_at?: string | null; created_at?: string;
}
export interface UserPublic { id: number; full_name: string; username: string; role: Role; }

export interface TicketSLA {
  response_time_minutes: number; resolution_time_minutes: number;
  response_deadline: string; resolution_deadline: string;
  response_met: boolean | null; resolution_met: boolean | null;
  response_breached_at: string | null; resolution_breached_at: string | null;
}
export interface TicketListItem {
  id: number; ticket_number: string; status: TicketStatus; priority: Priority;
  hospital: string; floor: string; department: string | null; category: string | null; problem_type: string | null;
  complainant_name: string; assigned_to: UserPublic | null;
  created_at: string; resolved_at: string | null; sla: TicketSLA | null;
}
export interface Comment { id: number; comment: string; is_internal: boolean; author: UserPublic | null; created_at: string; }
export interface Attachment { id: number; original_filename: string; mime_type: string; file_size: number; is_public: boolean; uploaded_by: UserPublic | null; created_at: string; }
export interface HistoryEntry { id: number; old_status?: string; new_status?: string; old_priority?: string; new_priority?: string; note?: string | null; reason?: string | null; changed_by: UserPublic | null; created_at: string; }
export interface TicketDetail extends TicketListItem {
  hospital_id: number; floor_id: number; department_id: number | null; category_id: number | null; problem_type_id: number | null;
  room_number: string | null; complainant_phone: string | null; complainant_email: string | null; description: string;
  assigned_at: string | null; started_at: string | null; waiting_at: string | null; closed_at: string | null;
  first_response_at: string | null; updated_at: string;
  rating: { rating: number; comment: string | null; created_at: string } | null;
  comments: Comment[]; attachments: Attachment[]; status_history: HistoryEntry[]; priority_history: HistoryEntry[];
  assignments: { id: number; assigned_to: UserPublic | null; assigned_by: UserPublic | null; reason: string | null; assigned_at: string; unassigned_at: string | null }[];
}
export interface Paginated<T> { items: T[]; pagination: { page: number; page_size: number; total: number; total_pages: number }; }

export interface Hospital { id: number; name: string; code: string; type?: string | null; address?: string | null; is_active: boolean; }
export interface Floor { id: number; hospital_id: number; name: string; level?: number | null; sort_order: number; is_active: boolean; }
export interface Department { id: number; floor_id: number; name: string; sort_order: number; is_active: boolean; }
export interface Category { id: number; name: string; description?: string | null; sort_order: number; is_active: boolean; }
export interface ProblemType { id: number; category_id: number; name: string; description?: string | null; sort_order: number; is_active: boolean; }
export interface SLAPolicy { id: number; priority: Priority; response_time_minutes: number; resolution_time_minutes: number; is_active: boolean; }
export interface QRCode { id: number; code: string; label?: string | null; hospital_id: number; floor_id: number; department_id: number | null; hospital: string | null; floor: string | null; department: string | null; is_active: boolean; created_at: string; }
export interface SystemSetting { key: string; value: string | null; description?: string | null; updated_at?: string; }
export interface AuditLog { id: number; user: UserPublic | null; action: string; entity_type: string | null; entity_id: string | null; old_values: unknown; new_values: unknown; ip_address: string | null; created_at: string; }

export interface Overview {
  total: number; new: number; assigned: number; in_progress: number; waiting: number;
  resolved: number; closed: number; cancelled: number; unassigned: number; overdue: number; sla_breached: number;
  avg_resolution_minutes: number | null; sla_compliance_percent: number | null;
}
export interface GroupCount { label: string; count: number; }
export interface TrendPoint { date: string; count: number; }
export interface TechPerformance {
  technician_id: number; technician: string; assigned: number; resolved: number; closed: number;
  open: number; in_progress: number; waiting: number; overdue: number; sla_breached: number;
  avg_response_minutes: number | null; avg_resolution_minutes: number | null;
  sla_compliance_percent: number | null; customer_rating: number | null;
}
