# V-Office — Design System (MASTER)

> Generated with **UI UX Pro Max** (`Bento Grids — Apple-style` + `Minimal Swiss`) for **V-Office** (Cho thuê văn phòng tại Hà Nội).

## 1. Visual Philosophy (Apple Website Style)
- **Extreme clarity & generous whitespace:** Let photography, typography, and key numbers breathe.
- **High-contrast light/dark rhythm:** Alternate crisp `#FFFFFF` / `#F5F5F7` sections with cinematic `#000000` / `#1D1D1F` showcase bands.
- **Bento Grid modular storytelling:** Asymmetric rounded cards (`24px` radius) highlighting Hanoi districts, office tiers, and key perks.
- **Restrained single accent:** `#0071E3` (Apple Blue) reserved strictly for primary CTAs, links, and active filter pills.

## 2. Color Palette

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-page` | `#F5F5F7` | Main light page background |
| `--bg-surface` | `#FFFFFF` | Bento cards, listing cards, modals |
| `--bg-dark` | `#000000` | Hero / dark showcase sections |
| `--bg-dark-card` | `#1D1D1F` | Cards on dark sections |
| `--bg-glass` | `rgba(255, 255, 255, 0.78)` | Sticky navigation bar (`backdrop-filter: blur(20px)`) |
| `--text-primary` | `#1D1D1F` | Headings & primary copy on light (contrast > 16:1) |
| `--text-secondary` | `#6E6E73` | Captions, metadata, labels (contrast > 4.9:1) |
| `--text-on-dark` | `#F5F5F7` | Primary text on dark sections |
| `--accent` | `#0071E3` | Primary pill CTA, links, active states |
| `--accent-hover` | `#0077ED` | Primary CTA hover |
| `--border-subtle` | `rgba(0, 0, 0, 0.08)` | Hairline dividers & card strokes |
| `--status-available` | `#15803D` | "Còn trống" badge text on `#DCFCE7` |

## 3. Typography
- **Font Family:** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", sans-serif` (Google Font `Inter` loaded for Windows/Android parity with full Vietnamese diacritics).
- **Scale:**
  - Hero Display: `clamp(2.75rem, 6vw, 5rem)`, weight `700`, tracking `-0.03em`, line-height `1.05`
  - Section Heading: `clamp(2rem, 4vw, 3.25rem)`, weight `600`, tracking `-0.025em`, line-height `1.1`
  - Card Title: `1.375rem` (`22px`), weight `600`, tracking `-0.015em`
  - Body: `1.0625rem` (`17px`), weight `400`, line-height `1.55`
  - Caption / Eyebrow: `0.8125rem` (`13px`), weight `500`, tracking `0.02em`

## 4. Layout & Components
- **Max Container Width:** `1200px` (standard content), `1440px` (full-bleed hero/bento).
- **Navbar:** Fixed `52px` frosted glass bar, centered minimal links (`Trang chủ`, `Văn phòng`, `Quận Hà Nội`, `Tính chi phí`, `Đặt lịch`), single blue pill CTA `Đặt lịch xem`.
- **Buttons:** Pill radius (`9999px`), `12px 24px` padding, `cursor: pointer`, transition `200ms ease`.
- **Cards:** `24px` radius, `1px solid rgba(0,0,0,0.06)`, hover `translateY(-2px)` + soft elevation (`0 12px 32px rgba(0,0,0,0.08)`).
- **Icons:** Strictly SVG via `lucide-react` (zero emojis as UI icons).

## 5. Pre-Delivery Quality Checklist
- [ ] No emojis used as UI icons (SVG only via `lucide-react`).
- [ ] `cursor-pointer` on all interactive elements.
- [ ] Smooth transitions (`150–300ms`) and `prefers-reduced-motion` respected.
- [ ] Text contrast ≥ 4.5:1 across light and dark sections.
- [ ] Keyboard focus rings visible (`focus-visible:ring-2 focus-visible:ring-[#0071E3]`).
- [ ] Responsive verified at `375px`, `768px`, `1024px`, `1440px`.
