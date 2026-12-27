import fs from "node:fs";
import path from "node:path";
import { isArticlePubliclyVisible, verifyPreviewToken } from "../src/lib/adminServer.js";
import { escapeHtml } from "../src/lib/leadServer.js";
import { buildSeoPayload } from "../src/lib/seo.js";
import { parseRoute, SITE_URL } from "../src/lib/seoRoutes.js";
import { getPreviewSecret, getSupabaseAdminConfig, sbFetch } from "./_lib/supabaseAdmin.js";

function readBaseIndexHtml(): string {
  const candidates = [
    path.join(process.cwd(), "dist", "index.html"),
    path.join(process.cwd(), "index.html"),
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      return fs.readFileSync(file, "utf-8");
    }
  }
  return "<!doctype html><html lang=\"vi\"><head><title>V-Office Hà Nội</title></head><body><div id=\"root\"></div></body></html>";
}

function injectHead(
  baseHtml: string,
  meta: {
    title: string;
    description: string;
    canonical: string;
    ogImage: string;
    ogType?: "website" | "article";
    noIndex?: boolean;
    jsonLd?: Record<string, unknown>[];
    noscriptHtml?: string;
  }
): string {
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`
    )
    .replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/,
      `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/,
      `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`
    )
    .replace(
      /<meta\s+property="og:image"[\s\S]*?\/>/,
      `<meta property="og:image" content="${escapeHtml(meta.ogImage)}" />`
    );

  const extraHead: string[] = [];
  if (meta.noIndex) {
    extraHead.push('<meta name="robots" content="noindex, nofollow" />');
  }
  if (meta.ogType) {
    extraHead.push(`<meta property="og:type" content="${meta.ogType}" />`);
  }
  if (meta.jsonLd && meta.jsonLd.length > 0) {
    extraHead.push(
      `<script id="v-office-ssr-jsonld" type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>`
    );
  }
  if (extraHead.length > 0) {
    html = html.replace("</head>", `  ${extraHead.join("\n  ")}\n  </head>`);
  }
  if (meta.noscriptHtml) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${meta.noscriptHtml}</div>`
    );
  }
  return html;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawPath = url.searchParams.get("path") || url.pathname || "/";
  const cleanPath = (rawPath.startsWith("/") ? rawPath : `/${rawPath}`).replace(/\/+$/, "") || "/";
  const previewToken = (url.searchParams.get("preview_token") || "").trim();

  const cfg = getSupabaseAdminConfig();
  const baseHtml = readBaseIndexHtml();

  // 1. Check 301 redirects in Supabase url_redirects
  if (cfg && !cleanPath.startsWith("/admin")) {
    try {
      const redirects = await sbFetch<{ to_path: string; status_code: number }[]>(
        `/rest/v1/url_redirects?from_path=eq.${encodeURIComponent(cleanPath)}&select=to_path,status_code&limit=1`
      );
      if (redirects[0]?.to_path) {
        return new Response(null, {
          status: 301,
          headers: {
            Location: redirects[0].to_path,
            "Cache-Control": "public, max-age=3600",
          },
        });
      }
    } catch {
      // Fallback gracefully if DB unavailable
    }
  }

  // 2. Dynamic Article SEO + HTML content from Supabase
  if (cfg && cleanPath.startsWith("/cam-nang/")) {
    const slug = cleanPath.slice("/cam-nang/".length);
    try {
      const rows = await sbFetch<
        {
          slug: string;
          title: string;
          description: string;
          seo_title: string;
          seo_description: string;
          og_image: string;
          image_url: string;
          content_html: string;
          published_at: string;
          status: string;
          is_visible: boolean;
          deleted_at: string | null;
          scheduled_at: string | null;
        }[]
      >(`/rest/v1/articles?slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`);
      const article = rows[0];
      if (article) {
        const isPublic = isArticlePubliclyVisible(article);
        const isValidPreview =
          !isPublic && previewToken && verifyPreviewToken(slug, previewToken, getPreviewSecret());

        if (isPublic || isValidPreview) {
          const canonical = `${SITE_URL}/cam-nang/${article.slug}`;
          const title = article.seo_title || `${article.title} | V-Office Hà Nội`;
          const description = article.seo_description || article.description;
          const ogImage = article.og_image || article.image_url;
          const html = injectHead(baseHtml, {
            title,
            description,
            canonical,
            ogImage,
            ogType: "article",
            noIndex: Boolean(isValidPreview),
            jsonLd: [
              {
                "@context": "https://schema.org",
                "@type": "Article",
                headline: article.title,
                description,
                image: ogImage,
                datePublished: article.published_at,
                mainEntityOfPage: canonical,
              },
            ],
            noscriptHtml: `<article style="max-width:800px;margin:40px auto;padding:0 20px;font-family:sans-serif;"><h1>${escapeHtml(
              article.title
            )}</h1><p>${escapeHtml(description)}</p>${article.content_html || ""}</article>`,
          });
          return new Response(html, {
            status: 200,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              ...(isValidPreview
                ? { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" }
                : { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }),
            },
          });
        }
      }
    } catch {
      // Fall through to static SEO fallback
    }
  }

  // 3. Dynamic Office Building SEO from Supabase
  if (cfg && cleanPath.startsWith("/toa-nha/")) {
    const id = cleanPath.slice("/toa-nha/".length);
    try {
      const rows = await sbFetch<
        {
          id: string;
          name: string;
          district: string;
          address: string;
          type: string;
          price_per_sqm_usd: number;
          image_url: string;
          description: string;
        }[]
      >(`/rest/v1/offices?id=eq.${encodeURIComponent(id)}&is_visible=eq.true&select=*&limit=1`);
      const office = rows[0];
      if (office) {
        const canonical = `${SITE_URL}/toa-nha/${office.id}`;
        const title = `${office.name} (${office.district}) — Giá $${office.price_per_sqm_usd}/m² | V-Office`;
        const description = `Cho thuê ${office.type.toLowerCase()} tại ${office.address}. Giá từ $${office.price_per_sqm_usd}/m², miễn phí dẫn xem.`;
        const html = injectHead(baseHtml, {
          title,
          description,
          canonical,
          ogImage: office.image_url,
          ogType: "website",
          noscriptHtml: `<main style="max-width:800px;margin:40px auto;padding:0 20px;font-family:sans-serif;"><h1>${escapeHtml(
            office.name
          )}</h1><p>${escapeHtml(office.address)}</p><p>${escapeHtml(office.description)}</p></main>`,
        });
        return new Response(html, {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          },
        });
      }
    } catch {
      // Fall through to static fallback
    }
  }

  // 4. Fallback to static SEO payload (works even if Supabase is sleeping/down)
  const route = parseRoute(cleanPath);
  const seo = buildSeoPayload(route);
  const html = injectHead(baseHtml, {
    title: seo.title,
    description: seo.description,
    canonical: seo.canonical,
    ogImage: seo.ogImage,
    ogType: seo.ogType,
    noIndex: cleanPath.startsWith("/admin"),
    jsonLd: seo.jsonLd,
  });

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...(cleanPath.startsWith("/admin")
        ? { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" }
        : { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }),
    },
  });
}
