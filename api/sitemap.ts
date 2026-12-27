import { isArticlePubliclyVisible } from "../src/lib/adminServer.js";
import { getAllSeoPaths, SITE_URL } from "../src/lib/seoRoutes.js";
import { getSupabaseAdminConfig, sbFetch } from "./_lib/supabaseAdmin.js";

export async function GET(): Promise<Response> {
  const today = new Date().toISOString().slice(0, 10);
  const urls = new Map<string, { lastmod: string; priority: string; changefreq: string }>();

  // Base static routes as reliable fallback
  for (const p of getAllSeoPaths()) {
    urls.set(`${SITE_URL}${p}`, {
      lastmod: today,
      priority: p === "/" ? "1.0" : p.startsWith("/cho-thue-van-phong-") ? "0.9" : "0.8",
      changefreq: p === "/chinh-sach-bao-mat" ? "yearly" : "weekly",
    });
  }

  const cfg = getSupabaseAdminConfig();
  if (cfg) {
    try {
      const [offices, articles] = await Promise.all([
        sbFetch<{ id: string; updated_at?: string }[]>(
          "/rest/v1/offices?is_visible=eq.true&select=id,updated_at"
        ),
        sbFetch<
          {
            slug: string;
            status: string;
            is_visible: boolean;
            deleted_at: string | null;
            scheduled_at: string | null;
            updated_at?: string;
          }[]
        >("/rest/v1/articles?select=slug,status,is_visible,deleted_at,scheduled_at,updated_at"),
      ]);

      for (const o of offices) {
        urls.set(`${SITE_URL}/toa-nha/${o.id}`, {
          lastmod: (o.updated_at || today).slice(0, 10),
          priority: "0.8",
          changefreq: "weekly",
        });
      }

      const nowMs = Date.now();
      for (const a of articles) {
        const loc = `${SITE_URL}/cam-nang/${a.slug}`;
        if (isArticlePubliclyVisible(a, nowMs)) {
          urls.set(loc, {
            lastmod: (a.updated_at || today).slice(0, 10),
            priority: "0.7",
            changefreq: "monthly",
          });
        } else {
          urls.delete(loc);
        }
      }
    } catch {
      // Keep fallback static URLs if DB unavailable
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Array.from(urls.entries())
  .map(
    ([loc, meta]) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${meta.lastmod}</lastmod>
    <changefreq>${meta.changefreq}</changefreq>
    <priority>${meta.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
