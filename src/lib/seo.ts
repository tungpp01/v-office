import { HANOI_OFFICES } from "../data/offices.js";
import { SEO_FAQS } from "../data/articles.js";
import {
  getArticlePath,
  getBuildingPath,
  getDistrictPath,
  PRIVACY_PATH,
  SITE_URL,
  type AppRoute,
} from "./seoRoutes.js";

export interface SeoHeadPayload {
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  ogType: "website" | "article";
  jsonLd: Record<string, unknown>[];
}

const DEFAULT_OG_IMAGE =
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85";

function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "V-Office Hà Nội",
    url: SITE_URL,
    telephone: "+84-896-928-111",
    email: "officevietnamv@gmail.com",
    areaServed: "Hà Nội, Việt Nam",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Tầng 6, Tòa nhà Việt Á, Số 9 Phố Duy Tân",
      addressLocality: "Cầu Giấy",
      addressRegion: "Hà Nội",
      addressCountry: "VN",
    },
  };
}

function buildFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SEO_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildSeoPayload(route: AppRoute): SeoHeadPayload {
  if (route.kind === "privacy") {
    const canonical = `${SITE_URL}${PRIVACY_PATH}`;
    return {
      title: "Chính Sách Bảo Mật Thông Tin | V-Office Hà Nội",
      description:
        "Chính sách thu thập, sử dụng và bảo vệ dữ liệu cá nhân khách hàng khi đăng ký nhận báo giá và đặt lịch xem văn phòng tại V-Office Hà Nội.",
      canonical,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: "website",
      jsonLd: [
        buildOrganizationSchema(),
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: "Chính sách bảo mật",
              item: canonical,
            },
          ],
        },
      ],
    };
  }

  if (route.kind === "district") {
    const offices = HANOI_OFFICES.filter((o) => o.district === route.district);
    const minPrice = offices.length > 0 ? Math.min(...offices.map((o) => o.pricePerSqmUsd)) : 14;
    const path = getDistrictPath(route.district);
    const canonical = `${SITE_URL}${path}`;

    return {
      title: `Cho Thuê Văn Phòng Quận ${route.district}, Hà Nội — Từ $${minPrice}/m² | V-Office`,
      description: `Danh sách ${offices.length} tòa nhà văn phòng trọn gói, truyền thống & coworking tại Quận ${route.district}, Hà Nội. Giá gốc từ $${minPrice}/m²/tháng, 0đ phí môi giới.`,
      canonical,
      ogImage: offices[0]?.imageUrl ?? DEFAULT_OG_IMAGE,
      ogType: "website",
      jsonLd: [
        buildOrganizationSchema(),
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: `Văn phòng Quận ${route.district}`,
              item: canonical,
            },
          ],
        },
        {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Văn phòng cho thuê tại Quận ${route.district}`,
          itemListElement: offices.map((o, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: o.name,
            url: `${SITE_URL}${getBuildingPath(o.id)}`,
          })),
        },
      ],
    };
  }

  if (route.kind === "building") {
    const { office } = route;
    const canonical = `${SITE_URL}${getBuildingPath(office.id)}`;
    return {
      title: `${office.name} (${office.district}) — Giá $${office.pricePerSqmUsd}/m² | V-Office`,
      description: `Cho thuê ${office.type.toLowerCase()} tại ${office.address}. Diện tích ${office.minAreaSqm}–${office.maxAreaSqm}m², giá từ $${office.pricePerSqmUsd}/m², miễn phí dẫn xem.`,
      canonical,
      ogImage: office.imageUrl,
      ogType: "website",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: office.name,
          description: office.description,
          image: office.imageUrl,
          url: canonical,
          telephone: "+84-896-928-111",
          priceRange: `$${office.pricePerSqmUsd}/m²`,
          address: {
            "@type": "PostalAddress",
            streetAddress: office.address,
            addressLocality: office.district,
            addressRegion: "Hà Nội",
            addressCountry: "VN",
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: `Quận ${office.district}`,
              item: `${SITE_URL}${getDistrictPath(office.district)}`,
            },
            { "@type": "ListItem", position: 3, name: office.building, item: canonical },
          ],
        },
      ],
    };
  }

  if (route.kind === "article") {
    const { article } = route;
    const canonical = `${SITE_URL}${getArticlePath(article.slug)}`;
    return {
      title: `${article.title} | Cẩm Nang V-Office Hà Nội`,
      description: article.description,
      canonical,
      ogImage: article.imageUrl,
      ogType: "article",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.description,
          image: article.imageUrl,
          datePublished: article.publishedAt,
          author: { "@type": "Organization", name: "V-Office Hà Nội" },
          publisher: { "@type": "Organization", name: "V-Office Hà Nội" },
          mainEntityOfPage: canonical,
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: article.title, item: canonical },
          ],
        },
      ],
    };
  }

  // Home route
  return {
    title: "V-Office — Cho Thuê Văn Phòng Trọn Gói, Truyền Thống & Ảo Tại Hà Nội",
    description:
      "Hệ thống 10 cơ sở văn phòng cho thuê tại 7 quận Hà Nội (Cầu Giấy, Đống Đa, Ba Đình, Thanh Xuân, Nam Từ Liêm, Hà Đông, Hoàng Mai). Báo giá gốc, 0đ phí môi giới.",
    canonical: `${SITE_URL}/`,
    ogImage: DEFAULT_OG_IMAGE,
    ogType: "website",
    jsonLd: [
      buildOrganizationSchema(),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Hệ thống 10 tòa nhà văn phòng V-Office tại Hà Nội",
        itemListElement: HANOI_OFFICES.map((o, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: o.name,
          url: `${SITE_URL}${getBuildingPath(o.id)}`,
        })),
      },
      buildFaqSchema(),
    ],
  };
}

export function applySeoToDocument(payload: SeoHeadPayload): void {
  if (typeof document === "undefined") return;
  document.title = payload.title;

  const setMeta = (selector: string, attr: "name" | "property", key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };

  setMeta('meta[name="description"]', "name", "description", payload.description);
  setMeta('meta[property="og:title"]', "property", "og:title", payload.title);
  setMeta('meta[property="og:description"]', "property", "og:description", payload.description);
  setMeta('meta[property="og:url"]', "property", "og:url", payload.canonical);
  setMeta('meta[property="og:image"]', "property", "og:image", payload.ogImage);
  setMeta('meta[property="og:type"]', "property", "og:type", payload.ogType);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }
  canonical.setAttribute("href", payload.canonical);

  const scriptId = "v-office-dynamic-jsonld";
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement("script");
    script.id = scriptId;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload.jsonLd);
}
