import { ADMIN_COOKIE_NAME, extractAdminBearerOrCookie } from "../../src/lib/adminServer.js";

export interface AdminSessionUser {
  userId: string;
  email: string;
  role: string;
}

export function getEnv(name: string): string {
  return (process.env[name] ?? "").trim();
}

export function getSupabaseAdminConfig(): {
  url: string;
  serviceRoleKey: string;
} | null {
  const url = getEnv("SUPABASE_URL");
  const serviceRoleKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceRoleKey) return null;
  return { url, serviceRoleKey };
}

export async function sbFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const cfg = getSupabaseAdminConfig();
  if (!cfg) {
    throw new Error("SUPABASE_NOT_CONFIGURED");
  }
  const response = await fetch(`${cfg.url}${path}`, {
    ...init,
    headers: {
      apikey: cfg.serviceRoleKey,
      Authorization: `Bearer ${cfg.serviceRoleKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Supabase HTTP ${response.status}: ${text.slice(0, 220)}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }
  return undefined as T;
}

export function buildAdminCookie(token: string, maxAgeSeconds = 60 * 60 * 12): string {
  const isProd = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearAdminCookie(): string {
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export async function verifyAdminToken(token: string): Promise<AdminSessionUser | null> {
  const cfg = getSupabaseAdminConfig();
  if (!cfg || !token) return null;

  // 1. Validate JWT directly with Supabase Auth GoTrue /auth/v1/user
  const userRes = await fetch(`${cfg.url}/auth/v1/user`, {
    headers: {
      apikey: cfg.serviceRoleKey,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!userRes.ok) return null;
  const authUser = (await userRes.json()) as { id?: string; email?: string };
  if (!authUser.id || !authUser.email) return null;

  // 2. Verify server-side allowlist in public.admin_users (is_active = true)
  const rows = await sbFetch<{ user_id: string; email: string; role: string; is_active: boolean }[]>(
    `/rest/v1/admin_users?user_id=eq.${encodeURIComponent(authUser.id)}&is_active=eq.true&select=user_id,email,role,is_active&limit=1`
  );
  const adminRow = rows[0];
  if (!adminRow) return null;

  return {
    userId: adminRow.user_id,
    email: adminRow.email,
    role: adminRow.role,
  };
}

export async function requireAdmin(
  request: Request
): Promise<{ admin: AdminSessionUser } | { response: Response }> {
  const cfg = getSupabaseAdminConfig();
  if (!cfg) {
    return {
      response: Response.json(
        {
          ok: false,
          error:
            "Máy chủ chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY trên Vercel.",
        },
        { status: 503 }
      ),
    };
  }

  const token = extractAdminBearerOrCookie(request);
  if (!token) {
    return {
      response: Response.json(
        { ok: false, error: "Chưa đăng nhập quản trị." },
        { status: 401 }
      ),
    };
  }

  try {
    const admin = await verifyAdminToken(token);
    if (!admin) {
      return {
        response: Response.json(
          { ok: false, error: "Phiên đăng nhập hết hạn hoặc tài khoản không có quyền admin." },
          { status: 403 }
        ),
      };
    }
    return { admin };
  } catch {
    return {
      response: Response.json(
        { ok: false, error: "Không thể xác thực quyền quản trị lúc này." },
        { status: 500 }
      ),
    };
  }
}

export function getPreviewSecret(): string {
  return getEnv("RATE_LIMIT_SALT") || getEnv("SUPABASE_SERVICE_ROLE_KEY") || "v-office-preview-secret";
}
