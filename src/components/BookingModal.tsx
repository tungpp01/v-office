import { useEffect, useRef, useState } from "react";
import { AlertCircle, CalendarCheck2, CheckCircle2, Loader2, Phone, X } from "lucide-react";
import type { OfficeListing } from "../types/office";
import { FIELD_LIMITS, validateBooking, type BookingInput } from "../lib/officeUtils";
import { getStoredAttribution, trackLeadConversion } from "../lib/tracking";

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

const HOTLINE = "0896928111";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `vo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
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
    consentAccepted: false,
  });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof BookingInput, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SavedBooking | null>(null);
  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());

  useEffect(() => {
    if (isOpen) {
      setSubmitted(null);
      setErrors({});
      setServerError(null);
      setIsSubmitting(false);
      setHoneypot("");
      idempotencyKeyRef.current = createIdempotencyKey();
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
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setServerError(null);
    const result = validateBooking(form, todayIso);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const attribution = getStoredAttribution();
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          phone: form.phone,
          email: form.email,
          officeId: form.officeId,
          preferredDate: form.preferredDate,
          note: form.note ?? "",
          consentAccepted: form.consentAccepted === true,
          idempotencyKey: idempotencyKeyRef.current,
          website: honeypot,
          sourceReferrer: attribution.sourceReferrer,
          utmSource: attribution.utmSource,
          utmMedium: attribution.utmMedium,
          utmCampaign: attribution.utmCampaign,
          utmTerm: attribution.utmTerm,
          utmContent: attribution.utmContent,
          gclid: attribution.gclid,
          landingPage: attribution.landingPage,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        referenceCode?: string;
        officeName?: string;
        preferredDate?: string;
        error?: string;
        fieldErrors?: Partial<Record<keyof BookingInput, string>>;
      } | null;

      if (!response.ok || !data?.ok || !data.referenceCode) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setServerError(
          data?.error ||
            "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi trực tiếp hotline để được hỗ trợ ngay."
        );
        return;
      }

      const saved: SavedBooking = {
        ...form,
        id: data.referenceCode,
        officeName: data.officeName ?? "Văn phòng V-Office",
        preferredDate: data.preferredDate ?? form.preferredDate,
        createdAt: new Date().toISOString(),
      };
      setSubmitted(saved);
      trackLeadConversion({
        referenceCode: saved.id,
        officeId: saved.officeId,
        officeName: saved.officeName,
        formLocation: "modal",
      });
      onSuccess(saved);
    } catch {
      setServerError(
        "Kết nối mạng bị gián đoạn nên yêu cầu chưa được lưu. Vui lòng thử lại hoặc gọi trực tiếp hotline."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Đóng biểu mẫu đặt lịch"
          className="cursor-pointer absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] transition-colors hover:bg-black/10 disabled:opacity-40"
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
              Yêu cầu của <strong className="text-[#1D1D1F]">{submitted.fullName}</strong> đã được
              ghi nhận trên hệ thống. Chuyên viên V-Office Hà Nội sẽ gọi xác nhận trong vòng 15
              phút.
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

            {serverError && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-800"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <div>
                    <p className="font-medium">{serverError}</p>
                    <a
                      href={`tel:${HOTLINE}`}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-red-700"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Gọi ngay Hotline: {HOTLINE}</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {/* Hidden honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="bk-website">Website</label>
                <input
                  id="bk-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1D1D1F]" htmlFor="bk-name">
                  Họ và tên *
                </label>
                <input
                  id="bk-name"
                  type="text"
                  maxLength={FIELD_LIMITS.fullNameMax}
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Nguyễn Minh Anh"
                  className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#9E5B30] focus:outline-none focus:ring-2 focus:ring-[#9E5B30]/20"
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
                    maxLength={FIELD_LIMITS.phoneMax}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="0896 928 111"
                    className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#9E5B30] focus:outline-none focus:ring-2 focus:ring-[#9E5B30]/20"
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
                    maxLength={FIELD_LIMITS.emailMax}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ban@congty.vn"
                    className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#9E5B30] focus:outline-none focus:ring-2 focus:ring-[#9E5B30]/20"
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
                  className="cursor-pointer mt-1 w-full rounded-xl border border-black/12 bg-white px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#9E5B30] focus:outline-none focus:ring-2 focus:ring-[#9E5B30]/20"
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
                  className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#9E5B30] focus:outline-none focus:ring-2 focus:ring-[#9E5B30]/20"
                />
                {errors.preferredDate && (
                  <p className="mt-1 text-[12px] text-red-600">{errors.preferredDate}</p>
                )}
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#1D1D1F]" htmlFor="bk-note">
                  Nhu cầu bổ sung (tối đa {FIELD_LIMITS.noteMax} ký tự)
                </label>
                <textarea
                  id="bk-note"
                  rows={2}
                  maxLength={FIELD_LIMITS.noteMax}
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="Ví dụ: Cần diện tích khoảng 150m², vào làm việc đầu tháng sau..."
                  className="mt-1 w-full rounded-xl border border-black/12 px-4 py-2.5 text-[14px] text-[#1D1D1F] focus:border-[#9E5B30] focus:outline-none focus:ring-2 focus:ring-[#9E5B30]/20"
                />
                {errors.note && <p className="mt-1 text-[12px] text-red-600">{errors.note}</p>}
              </div>

              {/* Personal Data Collection Notice & Explicit Consent Checkbox */}
              <div className="rounded-xl border border-black/8 bg-[#FBF7F4] p-3.5 text-[12px] leading-relaxed text-[#5C4E45]">
                <label className="cursor-pointer flex items-start gap-2.5">
                  <input
                    id="bk-consent"
                    type="checkbox"
                    checked={form.consentAccepted === true}
                    onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#16100D]"
                  />
                  <span>
                    Tôi đồng ý để <strong>V-Office</strong> thu thập và lưu trữ họ tên, số điện
                    thoại, email trên nhằm mục đích liên hệ tư vấn báo giá và sắp xếp lịch xem văn
                    phòng. V-Office cam kết bảo mật và không chia sẻ cho bên thứ ba. *
                  </span>
                </label>
                {errors.consentAccepted && (
                  <p className="mt-1.5 text-[12px] font-medium text-red-600">
                    {errors.consentAccepted}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#16100D] px-6 py-3 text-[15px] font-medium text-[#F2C9A5] transition-colors hover:bg-[#2A1E18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C67B48] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Đang gửi yêu cầu...</span>
                  </>
                ) : (
                  <span>Xác nhận đặt lịch xem miễn phí</span>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
