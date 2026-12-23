import { useEffect, useState } from "react";
import { CalendarCheck2, CheckCircle2, X } from "lucide-react";
import type { OfficeListing } from "../types/office";
import { validateBooking, type BookingInput } from "../lib/officeUtils";

export interface SavedBooking extends BookingInput {
  id: string;
  officeName: string;
  createdAt: string;
}

interface BookingModalProps {
  isOpen: boolean;
  offices: OfficeListing[];
  initialOfficeId?: string;
  onClose: () => void;
  onSuccess: (booking: SavedBooking) => void;
}

export function BookingModal({
  isOpen,
  offices,
  initialOfficeId,
  onClose,
  onSuccess,
}: BookingModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState<BookingInput>({
    fullName: "",
    phone: "",
    email: "",
    officeId: initialOfficeId || offices[0]?.id || "",
    preferredDate: todayIso,
    note: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof BookingInput, string>>>({});
  const [submitted, setSubmitted] = useState<SavedBooking | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(null);
      setErrors({});
      setForm((prev) => ({
        ...prev,
        officeId: initialOfficeId || prev.officeId || offices[0]?.id || "",
        preferredDate: prev.preferredDate < todayIso ? todayIso : prev.preferredDate,
      }));
    }
  }, [isOpen, initialOfficeId, offices, todayIso]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateBooking(form, todayIso);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    const matchedOffice = offices.find((o) => o.id === form.officeId);
    const saved: SavedBooking = {
      ...form,
      id: `VO-${Date.now().toString().slice(-6)}`,
      officeName: matchedOffice?.name ?? "Văn phòng V-Office",
      createdAt: new Date().toISOString(),
    };
    setErrors({});
    setSubmitted(saved);
    onSuccess(saved);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng biểu mẫu đặt lịch"
          className="cursor-pointer absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] transition-colors hover:bg-black/10"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-[24px] font-semibold tracking-tight text-[#1D1D1F]">
              Đặt lịch xem thành công
            </h3>
            <p className="mt-2 text-[15px] text-[#6E6E73]">
              Chuyên viên V-Office Hà Nội sẽ gọi xác nhận cho{" "}
              <strong className="text-[#1D1D1F]">{submitted.fullName}</strong> trong vòng 15 phút.
            </p>

            <div className="mt-6 space-y-2 rounded-2xl bg-[#F5F5F7] p-4 text-left text-[14px]">
              <div className="flex justify-between">
                <span className="text-[#6E6E73]">Mã lịch hẹn</span>
                <strong className="text-[#1D1D1F]">{submitted.id}</strong>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#6E6E73]">Tòa nhà</span>
                <strong className="text-right text-[#1D1D1F]">{submitted.officeName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6E73]">Ngày xem dự kiến</span>
                <strong className="text-[#1D1D1F]">{submitted.preferredDate}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer mt-6 inline-flex w-full items-center justify-center rounded-full bg-[#1D1D1F] px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-black"
            >
              Hoàn tất
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#9E5B30]">
              <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
              <span>Tư vấn & dẫn xem miễn phí 100%</span>
            </div>
            <h3
              id="booking-modal-title"
              className="mt-2 text-[26px] font-semibold tracking-tight text-[#1D1D1F]"
            >
              Đặt lịch xem văn phòng
            </h3>
            <p className="mt-1 text-[14px] text-[#6E6E73]">
              Để lại thông tin để nhận báo giá gốc từ tòa nhà và lịch khảo sát thực tế.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="block text-[13px] font-medium text-[#1D1D1F]" htmlFor="bk-name">
                  Họ và tên *
                </label>
                <input
                  id="bk-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Nguyễn Minh Anh"
                  className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
                />
                {errors.fullName && (
                  <p className="mt-1 text-[12px] text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className="block text-[13px] font-medium text-[#1D1D1F]"
                    htmlFor="bk-phone"
                  >
                    Số điện thoại *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0912 345 678"
                    className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
                  />
                  {errors.phone && <p className="mt-1 text-[12px] text-red-600">{errors.phone}</p>}
                </div>

                <div>
                  <label
                    className="block text-[13px] font-medium text-[#1D1D1F]"
                    htmlFor="bk-email"
                  >
                    Email doanh nghiệp *
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ban@congty.vn"
                    className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
                  />
                  {errors.email && <p className="mt-1 text-[12px] text-red-600">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label
                  className="block text-[13px] font-medium text-[#1D1D1F]"
                  htmlFor="bk-office"
                >
                  Tòa nhà quan tâm *
                </label>
                <select
                  id="bk-office"
                  value={form.officeId}
                  onChange={(e) => setForm({ ...form, officeId: e.target.value })}
                  className="cursor-pointer mt-1 w-full rounded-xl border border-black/12 bg-white px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
                >
                  {offices.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} — Quận {o.district} (${o.pricePerSqmUsd}/m²)
                    </option>
                  ))}
                </select>
                {errors.officeId && (
                  <p className="mt-1 text-[12px] text-red-600">{errors.officeId}</p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1D1D1F]" htmlFor="bk-date">
                  Ngày xem dự kiến *
                </label>
                <input
                  id="bk-date"
                  type="date"
                  min={todayIso}
                  value={form.preferredDate}
                  onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
                />
                {errors.preferredDate && (
                  <p className="mt-1 text-[12px] text-red-600">{errors.preferredDate}</p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1D1D1F]" htmlFor="bk-note">
                  Nhu cầu bổ sung (không bắt buộc)
                </label>
                <textarea
                  id="bk-note"
                  rows={2}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="Ví dụ: Cần diện tích khoảng 150m², vào làm việc đầu tháng sau..."
                  className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#0071E3] focus:outline-none focus:ring-2 focus:ring-[#0071E3]/20"
                />
              </div>

              <button
                type="submit"
                className="cursor-pointer mt-2 inline-flex w-full items-center justify-center rounded-full bg-[#16100D] px-6 py-3 text-[15px] font-medium text-[#F2C9A5] transition-colors hover:bg-[#2A1E18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67B48]"
              >
                Xác nhận đặt lịch xem miễn phí
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
