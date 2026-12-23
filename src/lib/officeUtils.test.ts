import { describe, it, expect } from "vitest";
import { HANOI_OFFICES } from "../data/offices";
import {
  filterOffices,
  estimateMonthlyCost,
  validateBooking,
  type OfficeFilterCriteria,
} from "./officeUtils";

const defaultCriteria: OfficeFilterCriteria = {
  query: "",
  district: "Tất cả",
  type: "Tất cả",
  grade: "Tất cả",
  sortBy: "featured",
};

describe("filterOffices", () => {
  it("returns all 10 Hanoi listings when no filters are applied", () => {
    const result = filterOffices(HANOI_OFFICES, defaultCriteria);
    expect(result.length).toBe(10);
  });

  it("filters by district, type, and grade combined", () => {
    const result = filterOffices(HANOI_OFFICES, {
      ...defaultCriteria,
      district: "Đống Đa",
      type: "Văn phòng trọn gói",
      grade: "A",
    });
    expect(result.length).toBe(1);
    expect(result[0].id).toBe("voffice-icon4-de-la-thanh");
  });

  it("matches Vietnamese keywords case-insensitively across name, building, and address", () => {
    const result = filterOffices(HANOI_OFFICES, {
      ...defaultCriteria,
      query: "duy tân",
    });
    expect(result.length).toBe(3);
    expect(result.every((o) => o.district === "Cầu Giấy")).toBe(true);
  });

  it("sorts by price ascending and descending", () => {
    const asc = filterOffices(HANOI_OFFICES, { ...defaultCriteria, sortBy: "price-asc" });
    const desc = filterOffices(HANOI_OFFICES, { ...defaultCriteria, sortBy: "price-desc" });
    expect(asc[0].pricePerSqmUsd).toBeLessThanOrEqual(asc[asc.length - 1].pricePerSqmUsd);
    expect(desc[0].pricePerSqmUsd).toBeGreaterThanOrEqual(desc[desc.length - 1].pricePerSqmUsd);
  });

  it("returns empty array when no listing matches", () => {
    const result = filterOffices(HANOI_OFFICES, {
      ...defaultCriteria,
      district: "Ba Đình",
      grade: "C",
    });
    expect(result).toEqual([]);
  });
});

describe("estimateMonthlyCost", () => {
  const sampleOffice = HANOI_OFFICES[0]; // V-Office Việt Á: $20 rent + $4 service, 15..250 sqm

  it("calculates base rent, service fee, total USD and VND accurately", () => {
    const estimate = estimateMonthlyCost(sampleOffice, 100, 25000);
    expect(estimate.isValid).toBe(true);
    expect(estimate.baseRentUsd).toBe(2000);
    expect(estimate.serviceFeeUsd).toBe(400);
    expect(estimate.totalMonthlyUsd).toBe(2400);
    expect(estimate.totalMonthlyVnd).toBe(60000000);
  });

  it("rejects zero, negative, or NaN area gracefully", () => {
    expect(estimateMonthlyCost(sampleOffice, 0).isValid).toBe(false);
    expect(estimateMonthlyCost(sampleOffice, -50).isValid).toBe(false);
    expect(estimateMonthlyCost(sampleOffice, Number.NaN).isValid).toBe(false);
  });

  it("rejects area outside the building min/max range with a helpful Vietnamese message", () => {
    const tooSmall = estimateMonthlyCost(sampleOffice, 5);
    expect(tooSmall.isValid).toBe(false);
    expect(tooSmall.error).toContain("15");

    const tooLarge = estimateMonthlyCost(sampleOffice, 500);
    expect(tooLarge.isValid).toBe(false);
    expect(tooLarge.error).toContain("250");
  });
});

describe("validateBooking", () => {
  it("accepts valid booking with 09x or +84 Vietnamese phone number", () => {
    const res1 = validateBooking(
      {
        fullName: "Nguyễn Minh Anh",
        phone: "0912345678",
        email: "minhanh@company.vn",
        officeId: "voffice-viet-a-duy-tan",
        preferredDate: "2026-12-25",
      },
      "2026-12-22"
    );
    expect(res1.valid).toBe(true);
    expect(res1.errors).toEqual({});

    const res2 = validateBooking(
      {
        fullName: "Trần Đức Huy",
        phone: "+84987654321",
        email: "huy@startup.io",
        officeId: "voffice-icon4-de-la-thanh",
        preferredDate: "2026-12-22",
      },
      "2026-12-22"
    );
    expect(res2.valid).toBe(true);
  });

  it("flags empty name, invalid phone, invalid email, and past date", () => {
    const res = validateBooking(
      {
        fullName: " ",
        phone: "12345",
        email: "khong-hop-le",
        officeId: "",
        preferredDate: "2026-12-20",
      },
      "2026-12-22"
    );
    expect(res.valid).toBe(false);
    expect(res.errors.fullName).toBeDefined();
    expect(res.errors.phone).toBeDefined();
    expect(res.errors.email).toBeDefined();
    expect(res.errors.officeId).toBeDefined();
    expect(res.errors.preferredDate).toBeDefined();
  });
});
