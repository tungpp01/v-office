import type { BuildingGrade, District, OfficeListing, OfficeType } from "../types/office";

export interface OfficeFilterCriteria {
  query: string;
  district: District | "Tất cả";
  type: OfficeType | "Tất cả";
  grade: BuildingGrade | "Tất cả";
  sortBy: "featured" | "price-asc" | "price-desc";
}

export interface CostEstimate {
  areaSqm: number;
  baseRentUsd: number;
  serviceFeeUsd: number;
  totalMonthlyUsd: number;
  totalMonthlyVnd: number;
  isValid: boolean;
  error?: string;
}

export interface BookingInput {
  fullName: string;
  phone: string;
  email: string;
  officeId: string;
  preferredDate: string;
  note?: string;
}

export const DEFAULT_USD_TO_VND = 25400;

export function filterOffices(
  offices: OfficeListing[],
  criteria: OfficeFilterCriteria
): OfficeListing[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  const filtered = offices.filter((office) => {
    if (criteria.district !== "Tất cả" && office.district !== criteria.district) {
      return false;
    }
    if (criteria.type !== "Tất cả" && office.type !== criteria.type) {
      return false;
    }
    if (criteria.grade !== "Tất cả" && office.grade !== criteria.grade) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const haystack = `${office.name} ${office.building} ${office.address} ${office.district} ${office.type}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (criteria.sortBy === "price-asc") {
      return a.pricePerSqmUsd - b.pricePerSqmUsd;
    }
    if (criteria.sortBy === "price-desc") {
      return b.pricePerSqmUsd - a.pricePerSqmUsd;
    }
    const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    if (featDiff !== 0) return featDiff;
    return a.pricePerSqmUsd - b.pricePerSqmUsd;
  });
}

export function estimateMonthlyCost(
  office: OfficeListing,
  areaSqm: number,
  exchangeRate: number = DEFAULT_USD_TO_VND
): CostEstimate {
  if (!Number.isFinite(areaSqm) || areaSqm <= 0) {
    return {
      areaSqm: 0,
      baseRentUsd: 0,
      serviceFeeUsd: 0,
      totalMonthlyUsd: 0,
      totalMonthlyVnd: 0,
      isValid: false,
      error: "Vui lòng nhập diện tích lớn hơn 0 m².",
    };
  }

  if (areaSqm < office.minAreaSqm || areaSqm > office.maxAreaSqm) {
    return {
      areaSqm,
      baseRentUsd: 0,
      serviceFeeUsd: 0,
      totalMonthlyUsd: 0,
      totalMonthlyVnd: 0,
      isValid: false,
      error: `Diện tích khả dụng tại ${office.building} từ ${office.minAreaSqm} đến ${office.maxAreaSqm} m².`,
    };
  }

  const baseRentUsd = Math.round(office.pricePerSqmUsd * areaSqm);
  const serviceFeeUsd = Math.round(office.serviceFeePerSqmUsd * areaSqm);
  const totalMonthlyUsd = baseRentUsd + serviceFeeUsd;
  const totalMonthlyVnd = Math.round(totalMonthlyUsd * exchangeRate);

  return {
    areaSqm,
    baseRentUsd,
    serviceFeeUsd,
    totalMonthlyUsd,
    totalMonthlyVnd,
    isValid: true,
  };
}

const VN_PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateBooking(
  input: BookingInput,
  todayIso: string = new Date().toISOString().slice(0, 10)
): { valid: boolean; errors: Partial<Record<keyof BookingInput, string>> } {
  const errors: Partial<Record<keyof BookingInput, string>> = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = "Vui lòng nhập họ và tên (tối thiểu 2 ký tự).";
  }

  const normalizedPhone = input.phone.replace(/[\s.-]/g, "");
  if (!VN_PHONE_REGEX.test(normalizedPhone)) {
    errors.phone = "Số điện thoại Việt Nam chưa hợp lệ (ví dụ: 0912345678).";
  }

  if (!EMAIL_REGEX.test(input.email.trim())) {
    errors.email = "Vui lòng nhập địa chỉ email hợp lệ.";
  }

  if (!input.officeId.trim()) {
    errors.officeId = "Vui lòng chọn tòa nhà văn phòng muốn xem.";
  }

  if (!input.preferredDate || input.preferredDate < todayIso) {
    errors.preferredDate = "Ngày xem văn phòng phải từ hôm nay trở đi.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}
