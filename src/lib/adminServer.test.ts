import { describe, it, expect } from "vitest";
import {
  classifyLeadSource,
  computeDashboardStats,
  createPreviewToken,
  isArticlePubliclyVisible,
  sanitizeArticleHtml,
  slugifyVi,
  validateMediaUpload,
  verifyPreviewToken,
} from "./adminServer";

describe("adminServer — XSS sanitization, slugify, media, preview, stats", () => {
  it("strips dangerous XSS vectors while preserving safe WordPress editorial tags", () => {
    const dirty = `
      <h2>Giá thuê văn phòng Cầu Giấy</h2>
      <p>Liên hệ <a href="https://v-office-eight.vercel.app">V-Office</a> hoặc <a href="javascript:alert(1)">xấu</a></p>
      <script>alert('xss')</script>
      <img src="https://cdn.example.com/office.webp" alt="Việt Á" onerror="alert(2)" />
      <ul><li>Mục 1</li></ul>
    `;
    const clean = sanitizeArticleHtml(dirty);
    expect(clean).toContain("<h2>Giá thuê văn phòng Cầu Giấy</h2>");
    expect(clean).toContain('rel="noopener noreferrer"');
    expect(clean).toContain('loading="lazy"');
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("javascript:");
    expect(clean).not.toContain("onerror");
  });

  it("slugifies Vietnamese text cleanly including đ/Đ and diacritics", () => {
    expect(slugifyVi("Bảng giá thuê văn phòng Đống Đa 2026!")).toBe(
      "bang-gia-thue-van-phong-dong-da-2026"
    );
  });

  it("enforces allowed image MIME types and 5MB size limit", () => {
    expect(
      validateMediaUpload({ mimeType: "image/webp", sizeBytes: 420_000, fileName: "office.webp" })
        .ok
    ).toBe(true);
    expect(
      validateMediaUpload({ mimeType: "image/svg+xml", sizeBytes: 2000, fileName: "bad.svg" }).ok
    ).toBe(false);
    expect(
      validateMediaUpload({
        mimeType: "image/jpeg",
        sizeBytes: 6 * 1024 * 1024,
        fileName: "huge.jpg",
      }).ok
    ).toBe(false);
  });

  it("correctly evaluates public visibility for published, scheduled, draft, hidden, and trashed articles", () => {
    const now = Date.parse("2026-12-25T10:00:00.000Z");
    expect(isArticlePubliclyVisible({ status: "published", is_visible: true }, now)).toBe(true);
    expect(
      isArticlePubliclyVisible(
        { status: "scheduled", is_visible: true, scheduled_at: "2026-12-25T09:00:00.000Z" },
        now
      )
    ).toBe(true);
    expect(
      isArticlePubliclyVisible(
        { status: "scheduled", is_visible: true, scheduled_at: "2026-12-26T09:00:00.000Z" },
        now
      )
    ).toBe(false);
    expect(isArticlePubliclyVisible({ status: "draft", is_visible: true }, now)).toBe(false);
    expect(isArticlePubliclyVisible({ status: "hidden", is_visible: false }, now)).toBe(false);
    expect(
      isArticlePubliclyVisible(
        { status: "published", is_visible: true, deleted_at: "2026-12-25T08:00:00.000Z" },
        now
      )
    ).toBe(false);
  });

  it("creates and verifies signed preview tokens and rejects wrong slug or expired tokens", () => {
    const secret = "test-secret-123";
    const token = createPreviewToken("bai-nhap-test", secret, 600);
    expect(verifyPreviewToken("bai-nhap-test", token, secret)).toBe(true);
    expect(verifyPreviewToken("slug-khac", token, secret)).toBe(false);
    expect(verifyPreviewToken("bai-nhap-test", `${token}x`, secret)).toBe(false);
    expect(verifyPreviewToken("bai-nhap-test", token, secret, Math.floor(Date.now() / 1000) + 9999)).toBe(
      false
    );
  });

  it("computes real KPI metrics, daily buckets, and lead sources excluding spam", () => {
    const now = new Date("2026-12-25T10:00:00.000Z");
    const stats = computeDashboardStats({
      now,
      days: 14,
      leads: [
        { id: "1", status: "new", created_at: "2026-12-25T08:00:00.000Z", gclid: "abc123" },
        { id: "2", status: "contacted", created_at: "2026-12-24T08:00:00.000Z", utm_source: "facebook" },
        { id: "3", status: "closed", created_at: "2026-12-25T09:00:00.000Z", source_referrer: "direct" },
        { id: "4", status: "spam", created_at: "2026-12-25T09:30:00.000Z", utm_source: "google" },
      ],
      articles: [
        { status: "published", is_visible: true },
        { status: "draft", is_visible: true },
      ],
      offices: [{ is_visible: true }, { is_visible: true }, { is_visible: false }],
    });

    expect(stats.kpis).toEqual({
      newLeads: 1,
      monthLeads: 3,
      publishedArticles: 1,
      visibleOffices: 2,
      totalOffices: 3,
    });
    expect(stats.leadsByDay).toHaveLength(14);
    expect(stats.leadsByDay[stats.leadsByDay.length - 1].count).toBe(2);
    expect(classifyLeadSource({ gclid: "xyz" })).toBe("Google Ads");
    expect(stats.leadsBySource.find((s) => s.source === "Google Ads")?.count).toBe(1);
    expect(stats.leadsBySource.find((s) => s.source === "Facebook")?.count).toBe(1);
  });
});
