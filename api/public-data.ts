import { isArticlePubliclyVisible, verifyPreviewToken } from "../src/lib/adminServer.js";
import { getPreviewSecret, getSupabaseAdminConfig, sbFetch } from "./_lib/supabaseAdmin.js";

export async function GET(request: Request): Promise<Response> {
  const cfg = getSupabaseAdminConfig();
  if (!cfg) {
    return Response.json(
      { ok: false, fallback: true },
      { status: 200, headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } }
    );
  }

  const url = new URL(request.url);
  const previewSlug = (url.searchParams.get("preview_slug") || "").trim();
  const previewToken = (url.searchParams.get("preview_token") || "").trim();

  try {
    const [offices, articles, faqs, testimonials, settingsRows, districts] = await Promise.all([
      sbFetch<unknown[]>("/rest/v1/offices?is_visible=eq.true&select=*&order=sort_order.asc"),
      sbFetch<
        {
          slug: string;
          status: string;
          is_visible: boolean;
          deleted_at: string | null;
          scheduled_at: string | null;
        }[]
      >("/rest/v1/articles?select=*&order=published_at.desc"),
      sbFetch<unknown[]>("/rest/v1/faqs?is_visible=eq.true&select=*&order=sort_order.asc"),
      sbFetch<unknown[]>("/rest/v1/testimonials?is_visible=eq.true&select=*&order=sort_order.asc"),
      sbFetch<unknown[]>("/rest/v1/site_settings?id=eq.default&select=*&limit=1"),
      sbFetch<unknown[]>("/rest/v1/district_contents?select=*&order=sort_order.asc"),
    ]);

    const nowMs = Date.now();
    const visibleArticles = articles.filter((a) => isArticlePubliclyVisible(a, nowMs));

    let previewArticle: unknown = null;
    if (previewSlug && previewToken && verifyPreviewToken(previewSlug, previewToken, getPreviewSecret())) {
      previewArticle = articles.find((a) => a.slug === previewSlug) ?? null;
    }

    return Response.json(
      {
        ok: true,
        offices,
        articles: visibleArticles,
        previewArticle,
        faqs,
        testimonials,
        settings: settingsRows[0] ?? null,
        districts,
      },
      {
        headers: {
          "Cache-Control": previewArticle
            ? "no-store"
            : "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return Response.json(
      { ok: false, fallback: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
