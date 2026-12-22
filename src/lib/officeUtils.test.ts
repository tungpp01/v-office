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
  it("returns all listings when no filters are applied", () => {
    const result = filterOffices(HANOI_OFFICES, defaultCriteria);
    expect(result.length).toBe(HANOI_OFFICES.length);
  });

  it("filters by district, type, and grade combined", () => {
    const result = filterOffices(HANOI_OFFICES, {
      ...defaultCriteria,
      district: "Ba Đình",
      type: "Văn phòng trọn gói",
      grade: "A",
    });
    expect(result.length).toBe(1);
    expect(result[0].id).toBe("lotte-center-badinh");
  });

  it("matches Vietnamese keywords case-insensitively across name, building, and address", () => {
    const result = filterOffices(HANOI_OFFICES, {
      ...defaultCriteria,
      query: "liễu giai",
    });
    expect(result.length).toBe(2);
    expect(result.every((o) => o.district === "Ba Đình")).toBe(true);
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
      district: "Hoàn Kiếm",
      grade: "C",
    });
    expect(result).toEqual([]);
  });
});

describe("estimateMonthlyCost", () => {
  const sampleOffice = HANOI_OFFICES[0]; // Capital Place: $34 rent + $7 service, 120..1200 sqm

  it("calculates base rent, service fee, total USD and VND accurately", () => {
    const estimate = estimateMonthlyCost(sampleOffice, 200, 25000);
    expect(estimate.isValid).toBe(true);
    expect(estimate.baseRentUsd).toBe(6800);
    expect(estimate.serviceFeeUsd).toBe(1400);
    expect(estimate.totalMonthlyUsd).toBe(8200);
    expect(estimate.totalMonthlyVnd).toBe(205000000);
  });

  it("rejects zero, negative, or NaN area gracefully", () => {
    expect(estimateMonthlyCost(sampleOffice, 0).isValid).toBe(false);
    expect(estimateMonthlyCost(sampleOffice, -50).isValid).toBe(false);
    expect(estimateMonthlyCost(sampleOffice, Number.NaN).isValid).toBe(false);
  });

  it("rejects area outside the building min/max range with a helpful Vietnamese message", () => {
    const tooSmall = estimateMonthlyCost(sampleOffice, 50);
    expect(tooSmall.isValid).toBe(false);
    expect(tooSmall.error).toContain("120");

    const tooLarge = estimateMonthlyCost(sampleOffice, 2000);
    expect(tooLarge.isValid).toBe(false);
    expect(tooLarge.error).toContain("1200");
  });
});

describe("validateBooking", () => {
  it("accepts valid booking with 09x or +84 Vietnamese phone number", () => {
    const res1 = validateBooking(
      {
        fullName: "Nguyễn Minh Anh",
        phone: "0912345678",
        email: "minhanh@company.vn",
        officeId: "capital-place-badinh",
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
        officeId: "keangnam-landmark72",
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
