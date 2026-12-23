export type District =
  | "Cầu Giấy"
  | "Thanh Xuân"
  | "Ba Đình"
  | "Đống Đa"
  | "Nam Từ Liêm"
  | "Hà Đông"
  | "Hoàng Mai";

export type OfficeType =
  | "Văn phòng trọn gói"
  | "Văn phòng truyền thống"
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
  "Cầu Giấy",
  "Thanh Xuân",
  "Ba Đình",
  "Đống Đa",
  "Nam Từ Liêm",
  "Hà Đông",
  "Hoàng Mai",
];

export const OFFICE_TYPES: OfficeType[] = [
  "Văn phòng trọn gói",
  "Văn phòng truyền thống",
  "Coworking",
  "Văn phòng ảo",
];

export const BUILDING_GRADES: BuildingGrade[] = ["A", "B", "C"];
