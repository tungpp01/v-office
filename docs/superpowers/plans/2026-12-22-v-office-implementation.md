# V-Office Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the **V-Office** Hanoi office rental web application in an Apple-inspired minimalist Bento Grid aesthetic, complete with real-time filtering, monthly rent cost estimation, and tour booking validation.

**Architecture:** Single-page React + TypeScript application bundled with Vite and styled with Tailwind CSS following `design-system/MASTER.md`. Business logic (office filtering, monthly cost calculation, Vietnam phone & booking validation) lives in pure TypeScript modules under `src/lib/` covered by Vitest unit tests; UI components under `src/components/` stay declarative and accessible.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, `lucide-react`, Vitest.

**Spec:** `v-office/docs/superpowers/specs/2026-12-22-v-office-design.md`

## Global Constraints
- Project root is `c:\Users\Admin\Desktop\lam viec\v-office`.
- Design strictly follows `design-system/MASTER.md`: `#F5F5F7` page bg, `#FFFFFF` cards, `#000000`/`#1D1D1F` dark bands, `#0071E3` single accent, `Inter` + Apple system font stack.
- Zero emojis as UI icons — use `lucide-react` SVGs only.
- All interactive elements have `cursor-pointer`, visible keyboard focus rings, and smooth transitions respecting `prefers-reduced-motion`.
- Copy is in natural, concise Vietnamese tailored to Hanoi commercial real estate.

## Review Focus
- Filtering with empty search query, combined district + type + grade filters, and zero matching results (must show a clean empty state with a "Đặt lại bộ lọc" button).
- Cost calculator with area below building minimum, above maximum, zero, or negative numbers (must clamp or report invalid range gracefully without `NaN`).
- Booking form with invalid Vietnamese phone numbers (letters, too short, missing leading `0`/`+84`), empty name, or past tour date (must block submit and display inline Vietnamese errors).
- Keyboard accessibility & modal closing (pressing `Escape` or clicking backdrop closes office detail modal and booking modal cleanly).
- Mobile responsiveness at `375px` width (navbar, filter pills, Bento grid, and modals must not cause horizontal overflow).

---

### Task 1: Project Scaffold, Tailwind Design Tokens & Hanoi Office Dataset

**Files:**
- Create: `v-office/package.json`
- Create: `v-office/index.html`
- Create: `v-office/vite.config.ts`
- Create: `v-office/tsconfig.json`
- Create: `v-office/src/index.css`
- Create: `v-office/src/types/office.ts`
- Create: `v-office/src/data/offices.ts`

**Interfaces:**
- Produces:
  - `export type District = "Hoàn Kiếm" | "Ba Đình" | "Cầu Giấy" | "Đống Đa" | "Nam Từ Liêm" | "Thanh Xuân";`
  - `export type OfficeType = "Văn phòng truyền thống" | "Văn phòng trọn gói" | "Coworking" | "Văn phòng ảo";`
  - `export type BuildingGrade = "A" | "B" | "C";`
  - `export interface OfficeListing { id: string; name: string; building: string; district: District; address: string; type: OfficeType; grade: BuildingGrade; pricePerSqmUsd: number; serviceFeePerSqmUsd: number; minAreaSqm: number; maxAreaSqm: number; availableUnits: number; imageUrl: string; highlights: string[]; amenities: string[]; description: string; featured?: boolean; }`
  - `export const HANOI_OFFICES: OfficeListing[]` (12 realistic Hanoi listings across all 6 districts and 4 types).

- [ ] **Step 1: Initialize Vite + React + TypeScript + Tailwind + Vitest project in `v-office/`**
  - Configure `package.json` with scripts `dev`, `build`, `preview`, `test` (`vitest run`).
  - Configure `index.html` with Vietnamese `<html lang="vi">`, title `V-Office — Cho Thuê Văn Phòng Cao Cấp Tại Hà Nội`, and Google Font `Inter`.
  - Configure `src/index.css` with Tailwind CSS and Apple design tokens (`--bg-page`, `--bg-surface`, `--accent`, smooth scroll, reduced motion).

- [ ] **Step 2: Create `src/types/office.ts` and `src/data/offices.ts`**
  - Define exact interfaces above and 12 curated Hanoi office listings (e.g., Capital Place Ba Đình, Keangnam Landmark 72 Nam Từ Liêm, Lotte Center Ba Đình, CornerStone Hoàn Kiếm, Discovery Complex Cầu Giấy, Vincom Center Nguyễn Chí Thanh Đống Đa, Thanh Xuân Complex, etc.) with high-resolution curated office photography URLs.

- [ ] **Step 3: Verify dependencies install and TypeScript compiles**
  - Run: `npm install && npx tsc --noEmit` inside `v-office/`
  - Expected: Exit code 0 with zero TypeScript errors.

---

### Task 2: Core Business Logic with TDD (Filtering, Cost Calculator, Booking Validation)

**Files:**
- Create: `v-office/src/lib/officeUtils.ts`
- Test: `v-office/src/lib/officeUtils.test.ts`

**Interfaces:**
- Consumes: `OfficeListing`, `District`, `OfficeType`, `BuildingGrade` from `src/types/office.ts`
- Produces:
  - `export interface OfficeFilterCriteria { query: string; district: District | "Tất cả"; type: OfficeType | "Tất cả"; grade: BuildingGrade | "Tất cả"; sortBy: "featured" | "price-asc" | "price-desc"; }`
  - `export function filterOffices(offices: OfficeListing[], criteria: OfficeFilterCriteria): OfficeListing[]`
  - `export interface CostEstimate { areaSqm: number; baseRentUsd: number; serviceFeeUsd: number; totalMonthlyUsd: number; totalMonthlyVnd: number; isValid: boolean; error?: string; }`
  - `export function estimateMonthlyCost(office: OfficeListing, areaSqm: number, exchangeRate?: number): CostEstimate`
  - `export interface BookingInput { fullName: string; phone: string; email: string; officeId: string; preferredDate: string; note?: string; }`
  - `export function validateBooking(input: BookingInput, todayIso?: string): { valid: boolean; errors: Partial<Record<keyof BookingInput, string>> }`

- [ ] **Step 1: Write failing unit tests in `src/lib/officeUtils.test.ts`**
  - Test `filterOffices`: district filter, type filter, grade filter, Vietnamese keyword search (case-insensitive), price ascending/descending sort, empty result when no match.
  - Test `estimateMonthlyCost`: valid area returns exact rent + service fee + VND conversion (`25400` default rate); area `<= 0` or `NaN` returns `isValid: false`; area outside `[minAreaSqm, maxAreaSqm]` returns `isValid: false` with range message.
  - Test `validateBooking`: valid Vietnam phone (`0912345678`, `+84912345678`) passes; invalid phone, empty name, invalid email, or past `preferredDate` returns specific Vietnamese error messages.

- [ ] **Step 2: Run Vitest to confirm tests fail before implementation**
  - Run: `npm test`
  - Expected: FAIL (`officeUtils` not found / functions undefined).

- [ ] **Step 3: Implement `src/lib/officeUtils.ts`**
  - Implement `filterOffices`, `estimateMonthlyCost`, and `validateBooking` cleanly matching the exact signatures above.

- [ ] **Step 4: Run Vitest to confirm all unit tests pass**
  - Run: `npm test`
  - Expected: PASS (all tests green).

---

### Task 3: Apple-Style Navigation, Cinematic Hero & Bento Value Grid

**Files:**
- Create: `v-office/src/components/Navbar.tsx`
- Create: `v-office/src/components/Hero.tsx`
- Create: `v-office/src/components/BentoShowcase.tsx`

**Interfaces:**
- Consumes: `District`, `OfficeType` from `src/types/office.ts`
- Produces:
  - `Navbar({ onOpenBooking: () => void })`
  - `Hero({ onQuickSearch: (district: District | "Tất cả", type: OfficeType | "Tất cả") => void; onOpenBooking: () => void })`
  - `BentoShowcase({ onSelectDistrict: (district: District) => void })`

- [ ] **Step 1: Implement `Navbar.tsx`**
  - Fixed `52px` frosted glass header (`bg-white/80 backdrop-blur-xl border-b border-black/5`), `V-Office` wordmark with crisp SVG mark, 4 anchor links (`Không gian`, `Lợi thế`, `Quy trình`, `Liên hệ`), blue pill CTA `Đặt lịch xem`, and mobile menu toggle.

- [ ] **Step 2: Implement `Hero.tsx`**
  - Full-bleed dark `#000000` Apple-style hero with large display typography (`Không gian làm việc. Nâng tầm doanh nghiệp tại Hà Nội.`), subtle radial spotlight, glassmorphic quick-search pill bar (Quận + Loại hình + Tìm kiếm), and editorial architectural hero showcase image.

- [ ] **Step 3: Implement `BentoShowcase.tsx`**
  - Asymmetric Apple Bento Grid on `#F5F5F7` (`grid-cols-1 md:grid-cols-6`) showcasing: 50+ tòa nhà Hạng A/B, 6 quận trung tâm Hà Nội (clickable pills that filter directly), 0đ phí tư vấn môi giới, và Bàn giao nhanh trong 24h.

---

### Task 4: Interactive Office Explorer, Detail Modal with Cost Calculator & Booking Modal

**Files:**
- Create: `v-office/src/components/OfficeExplorer.tsx`
- Create: `v-office/src/components/OfficeDetailModal.tsx`
- Create: `v-office/src/components/BookingModal.tsx`
- Create: `v-office/src/components/ProcessAndTestimonials.tsx`
- Create: `v-office/src/components/Footer.tsx`
- Modify: `v-office/src/App.tsx`
- Modify: `v-office/src/main.tsx`

**Interfaces:**
- Consumes: `HANOI_OFFICES`, `filterOffices`, `estimateMonthlyCost`, `validateBooking`, `Navbar`, `Hero`, `BentoShowcase`.
- Produces: Complete wired `App.tsx` with synchronized quick-search → explorer filters, office detail modal with live cost estimator, and booking modal persisted to `localStorage`.

- [ ] **Step 1: Implement `OfficeExplorer.tsx`**
  - Pill filters for District, OfficeType, BuildingGrade, search input, sort selector, result count, responsive 3-column Apple card grid, and clean empty state with `Đặt lại bộ lọc` button.

- [ ] **Step 2: Implement `OfficeDetailModal.tsx`**
  - Full-featured Apple sheet modal with `Escape` key & backdrop close, building specs, amenities list, interactive **Ước tính chi phí thuê/tháng** calculator using `estimateMonthlyCost`, and direct `Đặt lịch xem tòa nhà này` CTA.

- [ ] **Step 3: Implement `BookingModal.tsx`**
  - Clean modal form validated with `validateBooking`, inline Vietnamese error feedback, pre-selected office dropdown, confirmation state showing booking summary, and `localStorage` persistence.

- [ ] **Step 4: Implement `ProcessAndTestimonials.tsx`, `Footer.tsx`, and wire everything in `App.tsx`**
  - Add dark-mode 3-step process band (`Tư vấn chọn lọc` → `Khảo sát thực tế` → `Ký hợp đồng minh bạch`), client testimonials, Apple-style minimal footer with Hanoi office contact info, and assemble full page flow in `App.tsx`.

---

### Task 5: End-to-End Verification (Unit Tests, Production Build & Browser Visual Check)

**Files:**
- Verify: All files in `v-office/`

- [ ] **Step 1: Run unit tests and production build**
  - Run: `npm test && npm run build` inside `v-office/`
  - Expected: All Vitest tests PASS and `vite build` succeeds with 0 errors.

- [ ] **Step 2: Visual & interactive verification in browser**
  - Start local dev server (`npm run dev`), inspect desktop (`1440px`) and mobile (`375px`) layout, verify zero console errors, test filtering, cost calculator, and booking modal submission.
