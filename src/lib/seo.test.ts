import { describe, it, expect } from "vitest";
import { HANOI_OFFICES } from "../data/offices";
import { SEO_ARTICLES, SEO_FAQS } from "../data/articles";
import { buildSeoPayload } from "./seo";
import { getAllSeoPaths, parseRoute, SITE_URL } from "./seoRoutes";

describe("buildSeoPayload", () => {
  it("produces valid title, description, canonical, and JSON-LD for every single SEO path", () => {
    const paths = getAllSeoPaths();
    for (const path of paths) {
      const route = parseRoute(path);
      const seo = buildSeoPayload(route);

      expect(seo.title.length).toBeGreaterThan(25);
      expect(seo.description.length).toBeGreaterThan(60);
      expect(seo.canonical).toBe(`${SITE_URL}${path}`);
      expect(seo.ogImage).toMatch(/^https:\/\//);
      expect(seo.jsonLd.length).toBeGreaterThanOrEqual(2);
      for (const schema of seo.jsonLd) {
        expect(schema["@context"]).toBe("https://schema.org");
        expect(typeof schema["@type"]).toBe("string");
      }
    }
  });

  it("includes RealEstateAgent, ItemList (10 buildings), and FAQPage schemas on home route", () => {
    const homeSeo = buildSeoPayload({ kind: "home" });
    const types = homeSeo.jsonLd.map((s) => s["@type"]);
    expect(types).toContain("RealEstateAgent");
    expect(types).toContain("ItemList");
    expect(types).toContain("FAQPage");

    const faqSchema = homeSeo.jsonLd.find((s) => s["@type"] === "FAQPage");
    expect((faqSchema?.mainEntity as unknown[]).length).toBe(SEO_FAQS.length);
  });

  it("includes LocalBusiness with PostalAddress and 3-level BreadcrumbList on building pages", () => {
    const office = HANOI_OFFICES[0];
    const seo = buildSeoPayload({ kind: "building", office });
    const localBiz = seo.jsonLd.find((s) => s["@type"] === "LocalBusiness");
    const breadcrumb = seo.jsonLd.find((s) => s["@type"] === "BreadcrumbList");

    expect(localBiz?.name).toBe(office.name);
    expect((localBiz?.address as Record<string, string>)?.addressLocality).toBe(office.district);
    expect((breadcrumb?.itemListElement as unknown[]).length).toBe(3);
  });

  it("includes Article schema and ogType='article' on guide pages", () => {
    const article = SEO_ARTICLES[0];
    const seo = buildSeoPayload({ kind: "article", article });
    expect(seo.ogType).toBe("article");
    const articleSchema = seo.jsonLd.find((s) => s["@type"] === "Article");
    expect(articleSchema?.headline).toBe(article.title);
  });
});
