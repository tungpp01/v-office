import { useCallback, useEffect, useMemo, useState } from "react";
import { HANOI_OFFICES } from "./data/offices";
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

  useEffect(() => {
    applySeoToDocument(buildSeoPayload(route));
  }, [route]);

  const filteredOffices = useMemo(
    () => filterOffices(HANOI_OFFICES, criteria),
    [criteria]
  );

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

        {route.kind === "article" && (
          <ArticleSeoPage
            article={route.article}
            onNavigate={navigate}
            onOpenBooking={() => handleOpenBookingForOffice(undefined)}
          />
        )}

        {route.kind === "home" && (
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
              offices={HANOI_OFFICES}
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
        offices={HANOI_OFFICES}
        initialOfficeId={bookingOfficeId}
        onClose={() => setBookingOpen(false)}
        onSuccess={handleBookingSuccess}
      />
    </div>
  );
}

export default App;
