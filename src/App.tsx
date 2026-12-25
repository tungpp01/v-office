import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { HANOI_OFFICES } from "./data/offices";
import type { SeoArticle } from "./data/articles";
import { filterOffices, type OfficeFilterCriteria } from "./lib/officeUtils";
import { parseRoute } from "./lib/seoRoutes";
import { applySeoToDocument, buildSeoPayload } from "./lib/seo";
import { captureAttribution, initGoogleTags } from "./lib/tracking";
import type { District, OfficeListing, OfficeType } from "./types/office";
import { Navbar } from "./components/Navbar";
import { ElevatorHero } from "./components/ElevatorHero";
import { ServicePackages } from "./components/ServicePackages";
import { BentoShowcase } from "./components/BentoShowcase";
import { OfficeExplorer } from "./components/OfficeExplorer";
import { InlineLeadSection } from "./components/InlineLeadSection";
import { OfficeDetailModal } from "./components/OfficeDetailModal";
import { BookingModal, type SavedBooking } from "./components/BookingModal";
import { FaqAndGuides } from "./components/FaqSection";
import { ProcessAndTestimonials } from "./components/ProcessAndTestimonials";
import { Footer } from "./components/Footer";
import { FloatingContactBar } from "./components/FloatingContactBar";
import { DistrictSeoPage } from "./components/DistrictSeoPage";
import { BuildingSeoPage } from "./components/BuildingSeoPage";
import { ArticleSeoPage } from "./components/ArticleSeoPage";
import { PrivacyPolicyPage } from "./components/PrivacyPolicyPage";

const AdminApp = lazy(() => import("./components/admin/AdminApp"));

const INITIAL_FILTERS: OfficeFilterCriteria = {
  query: "",
  district: "Tất cả",
  type: "Tất cả",
  grade: "Tất cả",
  sortBy: "featured",
};

const STORAGE_KEY = "v-office-bookings-v1";

function loadSavedBookings(): SavedBooking[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedBooking[]) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || "/");
  const [liveOffices, setLiveOffices] = useState<OfficeListing[]>(HANOI_OFFICES);
  const [liveArticles, setLiveArticles] = useState<(SeoArticle & { contentHtml?: string })[]>([]);
  const [criteria, setCriteria] = useState<OfficeFilterCriteria>(INITIAL_FILTERS);
  const [selectedOffice, setSelectedOffice] = useState<OfficeListing | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingOfficeId, setBookingOfficeId] = useState<string | undefined>(undefined);
  const [savedBookings, setSavedBookings] = useState<SavedBooking[]>(loadSavedBookings);

  const route = useMemo(() => parseRoute(pathname), [pathname]);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, "", nextPath);
      setPathname(nextPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname || "/");
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    captureAttribution();
    initGoogleTags();
  }, []);

  // Load live CMS data from Supabase via /api/public-data (graceful fallback to static data)
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const params = new URLSearchParams(window.location.search);
    const previewToken = params.get("preview_token");
    const previewSlug = pathname.startsWith("/cam-nang/") ? pathname.slice("/cam-nang/".length) : "";
    const qs =
      previewToken && previewSlug
        ? `?preview_slug=${encodeURIComponent(previewSlug)}&preview_token=${encodeURIComponent(previewToken)}`
        : "";

    fetch(`/api/public-data${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.ok) return;
        if (Array.isArray(data.offices) && data.offices.length > 0) {
          setLiveOffices(
            data.offices.map((o: Record<string, unknown>) => ({
              id: String(o.id),
              name: String(o.name),
              building: String(o.building),
              district: o.district as District,
              address: String(o.address),
              type: o.type as OfficeType,
              grade: o.grade as OfficeListing["grade"],
              pricePerSqmUsd: Number(o.price_per_sqm_usd),
              minAreaSqm: Number(o.min_area_sqm),
              maxAreaSqm: Number(o.max_area_sqm),
              availableUnits: Number(o.available_units ?? 1),
              imageUrl: String(o.image_url),
              highlights: Array.isArray(o.highlights) ? (o.highlights as string[]) : [],
              amenities: Array.isArray(o.amenities) ? (o.amenities as string[]) : [],
              description: String(o.description),
              featured: Boolean(o.featured),
            }))
          );
        }
        const mergedArticles: Record<string, unknown>[] = [
          ...(Array.isArray(data.articles) ? data.articles : []),
          ...(data.previewArticle ? [data.previewArticle] : []),
        ];
        if (mergedArticles.length > 0) {
          setLiveArticles(
            mergedArticles.map((a) => ({
              slug: String(a.slug),
              title: String(a.title),
              description: String(a.description || ""),
              category: String(a.category || "Cẩm nang"),
              publishedAt: String(a.published_at || ""),
              readMinutes: Number(a.read_minutes || 4),
              imageUrl: String(a.image_url || ""),
              sections: [],
              contentHtml: typeof a.content_html === "string" ? a.content_html : undefined,
            }))
          );
        }
      })
      .catch(() => {
        // Silent fallback to bundled static data
      });
  }, [pathname]);

  useEffect(() => {
    applySeoToDocument(buildSeoPayload(route));
  }, [route]);

  const filteredOffices = useMemo(
    () => filterOffices(liveOffices, criteria),
    [liveOffices, criteria]
  );

  // Admin CMS route (/admin) renders isolated lazy-loaded workspace
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#0B1F33] text-sm text-slate-300">
            Đang tải V-Office Admin CMS...
          </div>
        }
      >
        <AdminApp onNavigatePublic={navigate} />
      </Suspense>
    );
  }

  // Resolve dynamic CMS article (including newly published or preview articles not in static bundle)
  const dynamicArticle =
    pathname.startsWith("/cam-nang/")
      ? liveArticles.find((a) => a.slug === pathname.slice("/cam-nang/".length))
      : undefined;

  const scrollToExplorer = () => {
    if (pathname !== "/") {
      window.history.pushState({}, "", "/");
      setPathname("/");
      setTimeout(() => {
        document.getElementById("khong-gian")?.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return;
    }
    document.getElementById("khong-gian")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleQuickSearch = (district: District | "Tất cả", type: OfficeType | "Tất cả") => {
    setCriteria((prev) => ({ ...prev, district, type }));
    scrollToExplorer();
  };

  const handleSelectDistrictFromBento = (district: District) => {
    setCriteria((prev) => ({ ...prev, district }));
    scrollToExplorer();
  };

  const handleSelectTypeFromPackages = (type: OfficeType) => {
    setCriteria((prev) => ({ ...prev, type }));
    scrollToExplorer();
  };

  const handleOpenBookingForOffice = (office?: OfficeListing) => {
    setSelectedOffice(null);
    setBookingOfficeId(office?.id);
    setBookingOpen(true);
  };

  const handleBookingSuccess = (booking: SavedBooking) => {
    setSavedBookings((prev) => {
      const next = [booking, ...prev];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#0F172A]">
      <Navbar
        onOpenBooking={() => handleOpenBookingForOffice(undefined)}
        bookingCount={savedBookings.length}
        onNavigateHome={() => navigate("/")}
        isSubPage={route.kind !== "home"}
      />

      <main>
        {route.kind === "privacy" && <PrivacyPolicyPage onNavigate={navigate} />}

        {route.kind === "district" && (
          <DistrictSeoPage
            district={route.district}
            onNavigate={navigate}
            onBookOffice={(office) => handleOpenBookingForOffice(office)}
          />
        )}

        {route.kind === "building" && (
          <BuildingSeoPage
            office={route.office}
            onNavigate={navigate}
            onBookOffice={(office) => handleOpenBookingForOffice(office)}
          />
        )}

        {(route.kind === "article" || Boolean(dynamicArticle)) && (
          <ArticleSeoPage
            article={dynamicArticle ?? (route.kind === "article" ? route.article : liveArticles[0])}
            onNavigate={navigate}
            onOpenBooking={() => handleOpenBookingForOffice(undefined)}
          />
        )}

        {route.kind === "home" && !dynamicArticle && (
          <>
            <ElevatorHero
              onQuickSearch={handleQuickSearch}
              onOpenBooking={() => handleOpenBookingForOffice(undefined)}
            />
            <ServicePackages
              onSelectType={handleSelectTypeFromPackages}
              onOpenBooking={() => handleOpenBookingForOffice(undefined)}
            />
            <BentoShowcase
              onSelectDistrict={handleSelectDistrictFromBento}
              onNavigate={navigate}
            />
            <OfficeExplorer
              offices={filteredOffices}
              criteria={criteria}
              onChangeCriteria={setCriteria}
              onResetFilters={() => setCriteria(INITIAL_FILTERS)}
              onSelectOffice={(office) => setSelectedOffice(office)}
              onBookOffice={(office) => handleOpenBookingForOffice(office)}
              onNavigate={navigate}
            />
            <InlineLeadSection
              offices={liveOffices}
              onSuccess={handleBookingSuccess}
            />
            <FaqAndGuides onNavigate={navigate} />
            <ProcessAndTestimonials onOpenBooking={() => handleOpenBookingForOffice(undefined)} />
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />

      <FloatingContactBar onOpenBooking={() => handleOpenBookingForOffice(undefined)} />

      <OfficeDetailModal
        office={selectedOffice}
        onClose={() => setSelectedOffice(null)}
        onBookOffice={(office) => handleOpenBookingForOffice(office)}
      />

      <BookingModal
        isOpen={bookingOpen}
        offices={liveOffices}
        initialOfficeId={bookingOfficeId}
        onClose={() => setBookingOpen(false)}
        onSuccess={handleBookingSuccess}
      />
    </div>
  );
}

export default App;
