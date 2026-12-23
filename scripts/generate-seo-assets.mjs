import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const publicDir = path.join(rootDir, "public");

const SITE_URL = "https://v-office-eight.vercel.app";
const TODAY = new Date().toISOString().slice(0, 10);

const DISTRICTS = [
  { name: "Cầu Giấy", slug: "cau-giay", minPrice: 9, count: 3 },
  { name: "Thanh Xuân", slug: "thanh-xuan", minPrice: 15, count: 2 },
  { name: "Ba Đình", slug: "ba-dinh", minPrice: 21, count: 1 },
  { name: "Đống Đa", slug: "dong-da", minPrice: 26, count: 1 },
  { name: "Nam Từ Liêm", slug: "nam-tu-liem", minPrice: 16, count: 1 },
  { name: "Hà Đông", slug: "ha-dong", minPrice: 16, count: 1 },
  { name: "Hoàng Mai", slug: "hoang-mai", minPrice: 14, count: 1 },
];

const BUILDINGS = [
  { id: "voffice-viet-a-duy-tan", name: "V-Office Việt Á — Tầng 6", district: "Cầu Giấy", price: 20, address: "Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân, Phường Cầu Giấy, TP. Hà Nội" },
  { id: "voffice-icon4-de-la-thanh", name: "V-Office ICON4 — Tầng 6", district: "Đống Đa", price: 26, address: "Tầng 06, Tòa nhà Icon4, Số 243A Đê La Thành, Phường Láng, TP. Hà Nội" },
  { id: "voffice-ho-guom-plaza-hadong", name: "V-Office Hồ Gươm Plaza — Tầng 9", district: "Hà Đông", price: 16, address: "Tầng 9, Tòa nhà Hồ Gươm Plaza, Số 102 Phố Trần Phú, Phường Hà Đông, TP. Hà Nội" },
  { id: "voffice-3d-center-duy-tan", name: "V-Office 3D Center — Tầng 9", district: "Cầu Giấy", price: 17, address: "Tầng 9, Tòa nhà 3D Center, Số 3 Phố Duy Tân, Phường Cầu Giấy, TP. Hà Nội" },
  { id: "voffice-kim-anh-duy-tan", name: "V-Office Kim Ánh — Tầng 1-2", district: "Cầu Giấy", price: 9, address: "Tầng 1-2, Tòa nhà Kim Ánh, Số 1 Ngõ 78 Phố Duy Tân, Phường Cầu Giấy, TP. Hà Nội" },
  { id: "voffice-ladeco-doi-can", name: "V-Office Ladeco — Tầng 10", district: "Ba Đình", price: 21, address: "Tầng 10, Tòa nhà Ladeco, Số 266 Phố Đội Cấn, Phường Ngọc Hà, TP. Hà Nội" },
  { id: "voffice-md-complex-my-dinh", name: "V-Office MD Complex — Tầng 6", district: "Nam Từ Liêm", price: 16, address: "Tầng 6, Tòa nhà MD Complex, Số 68 Nguyễn Cơ Thạch, Phường Từ Liêm, TP. Hà Nội" },
  { id: "voffice-licogi13-t12-thanhxuan", name: "V-Office Licogi 13 — Tầng 12", district: "Thanh Xuân", price: 18, address: "Tầng 12, Tòa nhà Licogi 13, Số 164 Khuất Duy Tiến, Phường Thanh Xuân, TP. Hà Nội" },
  { id: "voffice-licogi13-t8-thanhxuan", name: "V-Office Licogi 13 — Tầng 8", district: "Thanh Xuân", price: 15, address: "Tầng 8, Tòa nhà Licogi 13, Số 164 Khuất Duy Tiến, Phường Thanh Xuân, TP. Hà Nội" },
  { id: "voffice-minori-truong-dinh", name: "V-Office Minori — Tầng 9", district: "Hoàng Mai", price: 14, address: "Tầng 9, Tòa nhà Minori, Số 67A Trương Định, Phường Tương Mai, TP. Hà Nội" },
];

const ARTICLES = [
  {
    slug: "bang-gia-thue-van-phong-ha-noi-2026",
    title: "Bảng giá thuê văn phòng tại 7 quận Hà Nội mới nhất 2026",
    description:
      "Cập nhật chi tiết mức giá thuê văn phòng trọn gói, truyền thống và coworking tại 7 quận trọng điểm Hà Nội.",
  },
  {
    slug: "so-sanh-van-phong-tron-goi-va-truyen-thong",
    title: "So sánh văn phòng trọn gói và văn phòng truyền thống cho doanh nghiệp",
    description:
      "Phân tích chi tiết chi phí đầu tư ban đầu, thời gian bàn giao và tính linh hoạt giữa văn phòng trọn gói và truyền thống tại Hà Nội.",
  },
  {
    slug: "kinh-nghiem-thue-van-phong-pho-duy-tan-cau-giay",
    title: "Kinh nghiệm thuê văn phòng phố Duy Tân, Cầu Giấy cho công ty công nghệ",
    description:
      "Review 3 cơ sở nổi bật ngay phố Duy Tân (Việt Á, 3D Center, Kim Ánh) cùng lưu ý khi thuê văn phòng Cầu Giấy.",
  },
];

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function injectHeadTags(baseHtml, { title, description, canonical, jsonLd }) {
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapeHtml(description)}" />`
    )
    .replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/,
      `<link rel="canonical" href="${canonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${escapeHtml(title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${escapeHtml(description)}" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/,
      `<meta property="og:url" content="${canonical}" />`
    );

  const ldTag = `<script id="v-office-static-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
  html = html.replace("</head>", `  ${ldTag}\n  </head>`);
  return html;
}

const sitemapEntries = [
  { loc: `${SITE_URL}/`, priority: "1.0", changefreq: "weekly" },
  { loc: `${SITE_URL}/chinh-sach-bao-mat`, priority: "0.4", changefreq: "yearly" },
  ...DISTRICTS.map((d) => ({
    loc: `${SITE_URL}/cho-thue-van-phong-${d.slug}`,
    priority: "0.9",
    changefreq: "weekly",
  })),
  ...BUILDINGS.map((b) => ({
    loc: `${SITE_URL}/toa-nha/${b.id}`,
    priority: "0.8",
    changefreq: "weekly",
  })),
  ...ARTICLES.map((a) => ({
    loc: `${SITE_URL}/cam-nang/${a.slug}`,
    priority: "0.7",
    changefreq: "monthly",
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemapXml, "utf-8");

if (fs.existsSync(path.join(distDir, "index.html"))) {
  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml, "utf-8");
  const baseHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf-8");

  // 1. Pre-render 7 District SEO pages
  for (const d of DISTRICTS) {
    const routePath = `cho-thue-van-phong-${d.slug}`;
    const canonical = `${SITE_URL}/${routePath}`;
    const outDir = path.join(distDir, routePath);
    fs.mkdirSync(outDir, { recursive: true });
    const html = injectHeadTags(baseHtml, {
      title: `Cho Thuê Văn Phòng Quận ${d.name}, Hà Nội — Từ $${d.minPrice}/m² | V-Office`,
      description: `Danh sách ${d.count} tòa nhà văn phòng trọn gói, truyền thống & coworking tại Quận ${d.name}, Hà Nội. Giá gốc từ $${d.minPrice}/m²/tháng, 0đ phí môi giới.`,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: `Cho thuê văn phòng Quận ${d.name}`,
        url: canonical,
      },
    });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf-8");
  }

  // 2. Pre-render 10 Building SEO pages
  for (const b of BUILDINGS) {
    const routePath = `toa-nha/${b.id}`;
    const canonical = `${SITE_URL}/${routePath}`;
    const outDir = path.join(distDir, "toa-nha", b.id);
    fs.mkdirSync(outDir, { recursive: true });
    const html = injectHeadTags(baseHtml, {
      title: `${b.name} (${b.district}) — Giá $${b.price}/m² | V-Office`,
      description: `Cho thuê văn phòng tại ${b.address}. Giá từ $${b.price}/m²/tháng, miễn phí dẫn xem 100%.`,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: b.name,
        url: canonical,
        priceRange: `$${b.price}/m²`,
        address: {
          "@type": "PostalAddress",
          streetAddress: b.address,
          addressLocality: b.district,
          addressRegion: "Hà Nội",
          addressCountry: "VN",
        },
      },
    });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf-8");
  }

  // 3. Pre-render 3 Article SEO pages
  for (const a of ARTICLES) {
    const routePath = `cam-nang/${a.slug}`;
    const canonical = `${SITE_URL}/${routePath}`;
    const outDir = path.join(distDir, "cam-nang", a.slug);
    fs.mkdirSync(outDir, { recursive: true });
    const html = injectHeadTags(baseHtml, {
      title: `${a.title} | Cẩm Nang V-Office Hà Nội`,
      description: a.description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: a.title,
        description: a.description,
        mainEntityOfPage: canonical,
      },
    });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf-8");
  }

  // 4. Pre-render Privacy Policy page
  {
    const canonical = `${SITE_URL}/chinh-sach-bao-mat`;
    const outDir = path.join(distDir, "chinh-sach-bao-mat");
    fs.mkdirSync(outDir, { recursive: true });
    const html = injectHeadTags(baseHtml, {
      title: "Chính Sách Bảo Mật Thông Tin | V-Office Hà Nội",
      description:
        "Chính sách thu thập, sử dụng và bảo vệ dữ liệu cá nhân khách hàng khi đăng ký nhận báo giá và đặt lịch xem văn phòng tại V-Office Hà Nội.",
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "Chính sách bảo mật V-Office Hà Nội",
        url: canonical,
      },
    });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf-8");
  }

  console.log(
    `[SEO] Generated sitemap.xml (${sitemapEntries.length} URLs) and pre-rendered 21 static SEO HTML pages in dist/.`
  );
}
