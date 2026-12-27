import {
  buildAdminCookie,
  buildClearAdminCookie,
  getSupabaseAdminConfig,
  requireAdmin,
  sbFetch,
} from "../_lib/supabaseAdmin.js";

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;
  return Response.json({ ok: true, admin: auth.admin });
}

export async function POST(request: Request): Promise<Response> {
  const cfg = getSupabaseAdminConfig();
  if (!cfg) {
    return Response.json(
      {
        ok: false,
        error: "Máy chủ chưa cấu hình SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return Response.json({ ok: false, error: "Dữ liệu đăng nhập không hợp lệ." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return Response.json(
      { ok: false, error: "Vui lòng nhập đầy đủ email và mật khẩu." },
      { status: 400 }
    );
  }

  // Authenticate via Supabase Auth password grant
  const authRes = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: cfg.serviceRoleKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!authRes.ok) {
    return Response.json(
      { ok: false, error: "Email hoặc mật khẩu không chính xác." },
      { status: 401 }
    );
  }

  const tokenData = (await authRes.json()) as {
    access_token?: string;
    expires_in?: number;
    user?: { id?: string; email?: string };
  };

  if (!tokenData.access_token || !tokenData.user?.id) {
    return Response.json(
      { ok: false, error: "Không nhận được phiên đăng nhập hợp lệ." },
      { status: 401 }
    );
  }

  // Verify admin_users allowlist server-side
  const rows = await sbFetch<{ user_id: string; email: string; role: string; is_active: boolean }[]>(
    `/rest/v1/admin_users?user_id=eq.${encodeURIComponent(tokenData.user.id)}&is_active=eq.true&select=user_id,email,role,is_active&limit=1`
  );
  const adminRow = rows[0];
  if (!adminRow) {
    return Response.json(
      {
        ok: false,
        error: "Tài khoản này chưa được cấp quyền quản trị viên V-Office.",
      },
      { status: 403 }
    );
  }

  const maxAge = Math.min(Math.max(tokenData.expires_in ?? 3600, 1800), 60 * 60 * 24);
  return Response.json(
    {
      ok: true,
      admin: {
        userId: adminRow.user_id,
        email: adminRow.email,
        role: adminRow.role,
      },
    },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildAdminCookie(tokenData.access_token, maxAge),
      },
    }
  );
}

export async function DELETE(): Promise<Response> {
  return Response.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildClearAdminCookie(),
      },
    }
  );
}
