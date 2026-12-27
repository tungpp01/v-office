import crypto from "node:crypto";

export const ADMIN_COOKIE_NAME = "voffice_admin_token";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export type ArticleStatus = "draft" | "published" | "hidden" | "scheduled" | "trashed";
export type LeadStatus = "new" | "contacted" | "scheduled" | "closed" | "spam";

export function slugifyVi(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 110);
}

const ALLOWED_HTML_TAGS = new Set([
  "h2",
  "h3",
  "h4",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "img",
  "figure",
  "figcaption",
  "hr",
]);

const VOID_HTML_TAGS = new Set(["br", "hr", "img"]);

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function isSafeUrl(url: string, allowRelativeAndContact: boolean): boolean {
  const normalized = url.replace(/[\u0000-\u0020]+/g, "").toLowerCase();
  if (normalized.startsWith("https://") || normalized.startsWith("http://")) return true;
  if (allowRelativeAndContact) {
    if (
      normalized.startsWith("mailto:") ||
      normalized.startsWith("tel:") ||
      normalized.startsWith("/") ||
      normalized.startsWith("#")
    ) {
      return true;
    }
  } else if (normalized.startsWith("/")) {
    return true;
  }
  return false;
}

export function sanitizeArticleHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return "";

  // 1. Remove dangerous block elements and HTML comments completely
  let html = dirtyHtml
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|textarea|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|button)\b[^>]*\/?>/gi, "");

  // 2. Filter every remaining HTML tag against strict allowlist
  html = html.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (_match, slash, rawTag, rawAttrs) => {
    const tag = String(rawTag).toLowerCase();
    if (!ALLOWED_HTML_TAGS.has(tag)) return "";
    if (slash) {
      return VOID_HTML_TAGS.has(tag) ? "" : `</${tag}>`;
    }

    const attrs: Record<string, string> = {};
    const attrRegex = /([a-zA-Z][a-zA-Z0-9:-]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let m: RegExpExecArray | null;
    while ((m = attrRegex.exec(String(rawAttrs || ""))) !== null) {
      const name = m[1].toLowerCase();
      const val = (m[2] ?? m[3] ?? m[4] ?? "").trim();
      if (name.startsWith("on") || name === "style") continue;

      if (tag === "a") {
        if (name === "href" && isSafeUrl(val, true)) attrs.href = val;
        if (name === "title" && val) attrs.title = val.slice(0, 200);
      } else if (tag === "img") {
        if (name === "src" && isSafeUrl(val, false)) attrs.src = val;
        if (name === "alt") attrs.alt = val.slice(0, 200);
        if (name === "title" && val) attrs.title = val.slice(0, 200);
        if ((name === "width" || name === "height") && /^\d{1,4}$/.test(val)) attrs[name] = val;
      }
    }

    if (tag === "a" && attrs.href) {
      const isExternal = attrs.href.startsWith("http://") || attrs.href.startsWith("https://");
      if (isExternal) {
        attrs.target = "_blank";
        attrs.rel = "noopener noreferrer";
      }
    }

    if (tag === "img") {
      if (!attrs.src) return "";
      attrs.loading = "lazy";
    }

    const attrStr = Object.entries(attrs)
      .map(([k, v]) => ` ${k}="${escapeAttr(v)}"`)
      .join("");

    return VOID_HTML_TAGS.has(tag) ? `<${tag}${attrStr} />` : `<${tag}${attrStr}>`;
  });

  return html.trim();
}

export function validateMediaUpload(params: {
  mimeType: string;
  sizeBytes: number;
  fileName: string;
}): { ok: boolean; error?: string } {
  const mime = params.mimeType.toLowerCase().trim();
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    return {
      ok: false,
      error: "Chỉ chấp nhận ảnh định dạng JPG, PNG, WebP hoặc AVIF.",
    };
  }
  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, error: "Tệp ảnh rỗng hoặc không hợp lệ." };
  }
  if (params.sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    return { ok: false, error: "Dung lượng ảnh vượt quá giới hạn 5 MB." };
  }
  if (!params.fileName.trim()) {
    return { ok: false, error: "Thiếu tên tệp ảnh." };
  }
  return { ok: true };
}

export function isArticlePubliclyVisible(
  article: {
    status: string;
    is_visible?: boolean;
    deleted_at?: string | null;
    scheduled_at?: string | null;
  },
  nowMs: number = Date.now()
): boolean {
  if (article.is_visible === false) return false;
  if (article.deleted_at) return false;
  if (article.status === "published") return true;
  if (article.status === "scheduled" && article.scheduled_at) {
    const scheduledMs = Date.parse(article.scheduled_at);
    return Number.isFinite(scheduledMs) && scheduledMs <= nowMs;
  }
  return false;
}

export function parseCookieHeader(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function extractAdminBearerOrCookie(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookieHeader(request.headers.get("cookie"));
  return cookies[ADMIN_COOKIE_NAME] || null;
}

export function createPreviewToken(slug: string, secret: string, ttlSeconds = 3600): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${slug}:${exp}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex").slice(0, 32);
  return `${exp}.${sig}`;
}

export function verifyPreviewToken(
  slug: string,
  token: string,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const exp = Number(parts[0]);
  const sig = parts[1];
  if (!Number.isFinite(exp) || exp < nowSeconds || !sig) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${slug}:${exp}`)
    .digest("hex")
    .slice(0, 32);
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export interface LeadSummaryRow {
  id: string;
  status: string;
  created_at: string;
  utm_source?: string | null;
  gclid?: string | null;
  source_referrer?: string | null;
}

export function classifyLeadSource(lead: {
  utm_source?: string | null;
  gclid?: string | null;
  source_referrer?: string | null;
}): string {
  const utm = (lead.utm_source || "").trim().toLowerCase();
  if (lead.gclid && lead.gclid.trim().length > 0) return "Google Ads";
  if (utm === "google" || utm === "google_ads" || utm === "adwords") return "Google Ads";
  if (utm === "facebook" || utm === "fb" || utm === "meta") return "Facebook";
  if (utm === "zalo") return "Zalo";
  if (utm) return utm.charAt(0).toUpperCase() + utm.slice(1);

  const ref = (lead.source_referrer || "").trim().toLowerCase();
  if (!ref || ref === "direct") return "Trực tiếp";
  if (ref.includes("google.")) return "Google Tìm kiếm";
  if (ref.includes("facebook.") || ref.includes("fb.")) return "Facebook";
  if (ref.includes("zalo.")) return "Zalo";
  return "Nguồn khác";
}

export function computeDashboardStats(params: {
  leads: LeadSummaryRow[];
  articles: { status: string; is_visible?: boolean; deleted_at?: string | null; scheduled_at?: string | null }[];
  offices: { is_visible?: boolean }[];
  days?: number;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  const days = Math.min(Math.max(params.days ?? 14, 7), 30);
  const monthPrefix = now.toISOString().slice(0, 7); // YYYY-MM

  const newLeads = params.leads.filter((l) => l.status === "new").length;
  const monthLeads = params.leads.filter(
    (l) => l.status !== "spam" && l.created_at.startsWith(monthPrefix)
  ).length;
  const publishedArticles = params.articles.filter((a) =>
    isArticlePubliclyVisible(a, now.getTime())
  ).length;
  const visibleOffices = params.offices.filter((o) => o.is_visible !== false).length;

  // Build daily bucket map for last N days
  const dayBuckets: { date: string; label: string; count: number }[] = [];
  const bucketIndex = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    const iso = d.toISOString().slice(0, 10);
    const label = `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
    bucketIndex.set(iso, dayBuckets.length);
    dayBuckets.push({ date: iso, label, count: 0 });
  }

  const sourceCounts = new Map<string, number>();
  for (const lead of params.leads) {
    if (lead.status === "spam") continue;
    const dayKey = lead.created_at.slice(0, 10);
    const idx = bucketIndex.get(dayKey);
    if (idx !== undefined) {
      dayBuckets[idx].count += 1;
    }
    const source = classifyLeadSource(lead);
    sourceCounts.set(source, (sourceCounts.get(source) ?? 0) + 1);
  }

  const leadsBySource = Array.from(sourceCounts.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  return {
    kpis: {
      newLeads,
      monthLeads,
      publishedArticles,
      visibleOffices,
      totalOffices: params.offices.length,
    },
    leadsByDay: dayBuckets,
    leadsBySource,
  };
}
