import { HANOI_OFFICES } from "../data/offices.js";
import { SEO_ARTICLES, type SeoArticle } from "../data/articles.js";
import { DISTRICTS, type District, type OfficeListing } from "../types/office.js";

export const SITE_URL = "https://v-office-eight.vercel.app";

export const DISTRICT_SLUGS: Record<District, string> = {
  "Cầu Giấy": "cau-giay",
  "Thanh Xuân": "thanh-xuan",
  "Ba Đình": "ba-dinh",
  "Đống Đa": "dong-da",
  "Nam Từ Liêm": "nam-tu-liem",
  "Hà Đông": "ha-dong",
  "Hoàng Mai": "hoang-mai",
};

export function getDistrictPath(district: District): string {
  return `/cho-thue-van-phong-${DISTRICT_SLUGS[district]}`;
}

export function getBuildingPath(officeId: string): string {
  return `/toa-nha/${officeId}`;
}

export function getArticlePath(slug: string): string {
  return `/cam-nang/${slug}`;
}

export const PRIVACY_PATH = "/chinh-sach-bao-mat";

export type AppRoute =
  | { kind: "home" }
  | { kind: "privacy" }
  | { kind: "district"; district: District; slug: string }
  | { kind: "building"; office: OfficeListing }
  | { kind: "article"; article: SeoArticle };

export function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean === "/") {
    return { kind: "home" };
  }

  if (clean === PRIVACY_PATH) {
    return { kind: "privacy" };
  }

  if (clean.startsWith("/cho-thue-van-phong-")) {
    const slug = clean.slice("/cho-thue-van-phong-".length);
    const matchedDistrict = DISTRICTS.find((d) => DISTRICT_SLUGS[d] === slug);
    if (matchedDistrict) {
      return { kind: "district", district: matchedDistrict, slug };
    }
  }

  if (clean.startsWith("/toa-nha/")) {
    const id = clean.slice("/toa-nha/".length);
    const matchedOffice = HANOI_OFFICES.find((o) => o.id === id);
    if (matchedOffice) {
      return { kind: "building", office: matchedOffice };
    }
  }

  if (clean.startsWith("/cam-nang/")) {
    const slug = clean.slice("/cam-nang/".length);
    const matchedArticle = SEO_ARTICLES.find((a) => a.slug === slug);
    if (matchedArticle) {
      return { kind: "article", article: matchedArticle };
    }
  }

  return { kind: "home" };
}

export function getAllSeoPaths(): string[] {
  return [
    "/",
    PRIVACY_PATH,
    ...DISTRICTS.map((d) => getDistrictPath(d)),
    ...HANOI_OFFICES.map((o) => getBuildingPath(o.id)),
    ...SEO_ARTICLES.map((a) => getArticlePath(a.slug)),
  ];
}
