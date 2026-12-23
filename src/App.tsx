import { useMemo, useState } from "react";
import { HANOI_OFFICES } from "./data/offices";
import { filterOffices, type OfficeFilterCriteria } from "./lib/officeUtils";
import type { District, OfficeListing, OfficeType } from "./types/office";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { StorytellingJourney } from "./components/StorytellingJourney";
import { BentoShowcase } from "./components/BentoShowcase";
import { OfficeExplorer } from "./components/OfficeExplorer";
import { OfficeDetailModal } from "./components/OfficeDetailModal";
import { BookingModal, type SavedBooking } from "./components/BookingModal";
import { ProcessAndTestimonials } from "./components/ProcessAndTestimonials";
import { Footer } from "./components/Footer";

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
  const [criteria, setCriteria] = useState<OfficeFilterCriteria>(INITIAL_FILTERS);
  const [selectedOffice, setSelectedOffice] = useState<OfficeListing | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingOfficeId, setBookingOfficeId] = useState<string | undefined>(undefined);
  const [savedBookings, setSavedBookings] = useState<SavedBooking[]>(loadSavedBookings);

  const filteredOffices = useMemo(
    () => filterOffices(HANOI_OFFICES, criteria),
    [criteria]
  );

  const scrollToExplorer = () => {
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
    <div className="min-h-screen bg-[#0D0907] text-[#FAF5F0]">
      <Navbar
        onOpenBooking={() => handleOpenBookingForOffice(undefined)}
        bookingCount={savedBookings.length}
      />

      <main>
        <Hero
          onQuickSearch={handleQuickSearch}
          onOpenBooking={() => handleOpenBookingForOffice(undefined)}
        />
        <StorytellingJourney onExploreDistrict={handleSelectDistrictFromBento} />
        <BentoShowcase onSelectDistrict={handleSelectDistrictFromBento} />
        <OfficeExplorer
          offices={filteredOffices}
          criteria={criteria}
          onChangeCriteria={setCriteria}
          onResetFilters={() => setCriteria(INITIAL_FILTERS)}
          onSelectOffice={(office) => setSelectedOffice(office)}
          onBookOffice={(office) => handleOpenBookingForOffice(office)}
        />
        <ProcessAndTestimonials onOpenBooking={() => handleOpenBookingForOffice(undefined)} />
      </main>

      <Footer />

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
