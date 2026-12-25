export type AdminSection =
  | "overview"
  | "articles"
  | "categories"
  | "media"
  | "offices"
  | "pages"
  | "leads"
  | "settings";

export interface AdminUser {
  userId: string;
  email: string;
  role: string;
}

export interface AdminLead {
  id: string;
  reference_code: string;
  full_name: string;
  phone: string;
  email: string;
  office_id: string;
  office_name: string;
  preferred_date: string;
  note: string;
  status: "new" | "contacted" | "scheduled" | "closed" | "spam";
  source_referrer: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_term: string;
  gclid: string;
  landing_page: string;
  email_status: "pending" | "sent" | "failed" | "skipped";
  email_error: string | null;
  consent_accepted_at: string;
  created_at: string;
}

export interface AdminArticle {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  category_id: string | null;
  published_at: string;
  read_minutes: number;
  image_url: string;
  cover_alt: string;
  content_html: string;
  status: "draft" | "published" | "hidden" | "scheduled" | "trashed";
  scheduled_at: string | null;
  deleted_at: string | null;
  seo_title: string;
  seo_description: string;
  og_image: string;
  is_visible: boolean;
  updated_at: string;
  previewUrl?: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
}

export interface AdminMedia {
  id: string;
  storage_path: string;
  public_url: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  alt_text: string;
  created_at: string;
}

export interface AdminRecipient {
  id: string;
  email: string;
  label: string;
  is_enabled: boolean;
  last_test_sent_at: string | null;
  created_at: string;
}

export const LEAD_STATUS_META: Record<
  AdminLead["status"],
  { label: string; badgeClass: string }
> = {
  new: { label: "Mới", badgeClass: "bg-amber-100 text-amber-800 border-amber-200" },
  contacted: { label: "Đã liên hệ", badgeClass: "bg-sky-100 text-sky-800 border-sky-200" },
  scheduled: { label: "Đã hẹn xem", badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  closed: { label: "Đã chốt", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  spam: { label: "Spam", badgeClass: "bg-slate-200 text-slate-600 border-slate-300" },
};

export const ARTICLE_STATUS_META: Record<
  AdminArticle["status"],
  { label: string; badgeClass: string }
> = {
  published: { label: "Đã xuất bản", badgeClass: "bg-emerald-100 text-emerald-800" },
  draft: { label: "Bản nháp", badgeClass: "bg-slate-100 text-slate-700" },
  scheduled: { label: "Hẹn giờ", badgeClass: "bg-sky-100 text-sky-800" },
  hidden: { label: "Đang ẩn", badgeClass: "bg-amber-100 text-amber-800" },
  trashed: { label: "Thùng rác", badgeClass: "bg-red-100 text-red-700" },
};

export async function adminFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & { ok?: boolean; error?: string };
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || `Lỗi máy chủ (${res.status})`);
  }
  return data;
}

export function formatDateTimeVi(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
