export type District =
  | "Hoàn Kiếm"
  | "Ba Đình"
  | "Cầu Giấy"
  | "Đống Đa"
  | "Nam Từ Liêm"
  | "Thanh Xuân";

export type OfficeType =
  | "Văn phòng truyền thống"
  | "Văn phòng trọn gói"
  | "Coworking"
  | "Văn phòng ảo";

export type BuildingGrade = "A" | "B" | "C";

export interface OfficeListing {
  id: string;
  name: string;
  building: string;
  district: District;
  address: string;
  type: OfficeType;
  grade: BuildingGrade;
  pricePerSqmUsd: number;
  serviceFeePerSqmUsd: number;
  minAreaSqm: number;
  maxAreaSqm: number;
  availableUnits: number;
  imageUrl: string;
  highlights: string[];
  amenities: string[];
  description: string;
  featured?: boolean;
}

export const DISTRICTS: District[] = [
  "Hoàn Kiếm",
  "Ba Đình",
  "Cầu Giấy",
  "Đống Đa",
  "Nam Từ Liêm",
  "Thanh Xuân",
];

export const OFFICE_TYPES: OfficeType[] = [
  "Văn phòng truyền thống",
  "Văn phòng trọn gói",
  "Coworking",
  "Văn phòng ảo",
];

export const BUILDING_GRADES: BuildingGrade[] = ["A", "B", "C"];
