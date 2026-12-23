import { describe, it, expect } from "vitest";
import { DISTRICTS } from "../types/office";
import { HANOI_OFFICES } from "../data/offices";
import { SEO_ARTICLES } from "../data/articles";
import {
  getAllSeoPaths,
  getArticlePath,
  getBuildingPath,
  getDistrictPath,
  parseRoute,
  PRIVACY_PATH,
} from "./seoRoutes";

describe("seoRoutes", () => {
  it("generates 22 unique clean SEO paths (1 home + 1 privacy + 7 districts + 10 buildings + 3 articles)", () => {
    const paths = getAllSeoPaths();
    expect(paths.length).toBe(2 + DISTRICTS.length + HANOI_OFFICES.length + SEO_ARTICLES.length);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.every((p) => p.startsWith("/"))).toBe(true);
    expect(paths).toContain(PRIVACY_PATH);
  });

  it("parses home, privacy, district, building, and article routes accurately", () => {
    expect(parseRoute("/")).toEqual({ kind: "home" });
    expect(parseRoute(PRIVACY_PATH)).toEqual({ kind: "privacy" });

    const districtRoute = parseRoute(getDistrictPath("Cầu Giấy"));
    expect(districtRoute.kind).toBe("district");
    if (districtRoute.kind === "district") {
      expect(districtRoute.district).toBe("Cầu Giấy");
      expect(districtRoute.slug).toBe("cau-giay");
    }

    const buildingRoute = parseRoute(getBuildingPath("voffice-viet-a-duy-tan"));
    expect(buildingRoute.kind).toBe("building");
    if (buildingRoute.kind === "building") {
      expect(buildingRoute.office.building).toBe("Tòa nhà Việt Á");
    }

    const articleRoute = parseRoute(getArticlePath("bang-gia-thue-van-phong-ha-noi-2026"));
    expect(articleRoute.kind).toBe("article");
    if (articleRoute.kind === "article") {
      expect(articleRoute.article.slug).toBe("bang-gia-thue-van-phong-ha-noi-2026");
    }
  });

  it("handles trailing slashes and falls back to home for unknown paths", () => {
    const withSlash = parseRoute("/cho-thue-van-phong-ba-dinh/");
    expect(withSlash.kind).toBe("district");
    expect(parseRoute("/khong-ton-tai-404")).toEqual({ kind: "home" });
  });
});
