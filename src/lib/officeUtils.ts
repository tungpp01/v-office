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
  consentAccepted?: boolean;
}

export const FIELD_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 120,
  phoneMax: 24,
  emailMax: 160,
  officeIdMax: 100,
  noteMax: 1000,
  idempotencyKeyMax: 80,
} as const;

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
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function validateBooking(
  input: BookingInput,
  todayIso: string = new Date().toISOString().slice(0, 10)
): { valid: boolean; errors: Partial<Record<keyof BookingInput, string>> } {
  const errors: Partial<Record<keyof BookingInput, string>> = {};
  const trimmedName = input.fullName.trim();

  if (trimmedName.length < FIELD_LIMITS.fullNameMin) {
    errors.fullName = "Vui lòng nhập họ và tên (tối thiểu 2 ký tự).";
  } else if (trimmedName.length > FIELD_LIMITS.fullNameMax) {
    errors.fullName = `Họ và tên không vượt quá ${FIELD_LIMITS.fullNameMax} ký tự.`;
  }

  const normalizedPhone = input.phone.replace(/[\s.-]/g, "");
  if (
    input.phone.trim().length > FIELD_LIMITS.phoneMax ||
    !VN_PHONE_REGEX.test(normalizedPhone)
  ) {
    errors.phone = "Số điện thoại Việt Nam chưa hợp lệ (ví dụ: 0896928111).";
  }

  const trimmedEmail = input.email.trim();
  if (trimmedEmail.length > FIELD_LIMITS.emailMax || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "Vui lòng nhập địa chỉ email hợp lệ.";
  }

  const trimmedOfficeId = input.officeId.trim();
  if (!trimmedOfficeId || trimmedOfficeId.length > FIELD_LIMITS.officeIdMax) {
    errors.officeId = "Vui lòng chọn tòa nhà văn phòng muốn xem.";
  }

  if (
    !input.preferredDate ||
    !ISO_DATE_REGEX.test(input.preferredDate) ||
    input.preferredDate < todayIso
  ) {
    errors.preferredDate = "Ngày xem văn phòng phải từ hôm nay trở đi.";
  }

  if (input.note && input.note.trim().length > FIELD_LIMITS.noteMax) {
    errors.note = `Ghi chú không vượt quá ${FIELD_LIMITS.noteMax} ký tự.`;
  }

  if (input.consentAccepted === false) {
    errors.consentAccepted = "Vui lòng đồng ý cho V-Office liên hệ tư vấn trước khi gửi.";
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
