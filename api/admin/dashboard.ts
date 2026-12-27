import { computeDashboardStats, type LeadSummaryRow } from "../../src/lib/adminServer.js";
import { requireAdmin, sbFetch } from "../_lib/supabaseAdmin.js";

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const url = new URL(request.url);
  const days = Number(url.searchParams.get("days") || "14");

  try {
    const [leads, articles, offices] = await Promise.all([
      sbFetch<
        (LeadSummaryRow & {
          reference_code: string;
          full_name: string;
          phone: string;
          office_name: string;
        })[]
      >(
        "/rest/v1/leads?select=id,reference_code,full_name,phone,office_name,status,utm_source,gclid,source_referrer,created_at&order=created_at.desc&limit=500"
      ),
      sbFetch<
        {
          id: string;
          slug: string;
          title: string;
          status: string;
          is_visible: boolean;
          published_at: string;
          scheduled_at: string | null;
          deleted_at: string | null;
          updated_at: string;
        }[]
      >(
        "/rest/v1/articles?select=id,slug,title,status,is_visible,published_at,scheduled_at,deleted_at,updated_at&order=updated_at.desc&limit=200"
      ),
      sbFetch<{ id: string; is_visible: boolean }[]>(
        "/rest/v1/offices?select=id,is_visible&limit=200"
      ),
    ]);

    const stats = computeDashboardStats({
      leads,
      articles,
      offices,
      days: Number.isFinite(days) ? days : 14,
    });

    return Response.json({
      ok: true,
      ...stats,
      recentLeads: leads.slice(0, 6),
      recentArticles: articles.filter((a) => !a.deleted_at).slice(0, 6),
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Không thể tải dữ liệu tổng quan.",
      },
      { status: 500 }
    );
  }
}
