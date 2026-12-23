import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Phone, Send, ShieldCheck } from "lucide-react";
import type { OfficeListing } from "../types/office";
import { FIELD_LIMITS, validateBooking, type BookingInput } from "../lib/officeUtils";
import { getStoredAttribution, trackLeadConversion } from "../lib/tracking";
import type { SavedBooking } from "./BookingModal";

interface InlineLeadSectionProps {
  offices: OfficeListing[];
  onSuccess: (booking: SavedBooking) => void;
}

const HOTLINE = "0896928111";

function createKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `vo-inline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function InlineLeadSection({ offices, onSuccess }: InlineLeadSectionProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState<BookingInput>({
    fullName: "",
    phone: "",
    email: "",
    officeId: offices[0]?.id || "",
    preferredDate: todayIso,
    note: "",
    consentAccepted: false,
  });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof BookingInput, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SavedBooking | null>(null);
  const idempotencyKeyRef = useRef<string>(createKey());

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
          ...form,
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
        if (data?.fieldErrors) setErrors(data.fieldErrors);
        setServerError(
          data?.error ||
            "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi trực tiếp hotline."
        );
        return;
      }

      const saved: SavedBooking = {
        ...form,
        id: data.referenceCode,
        officeName: data.officeName ?? "V-Office",
        preferredDate: data.preferredDate ?? form.preferredDate,
        createdAt: new Date().toISOString(),
      };
      setSubmitted(saved);
      trackLeadConversion({
        referenceCode: saved.id,
        officeId: saved.officeId,
        officeName: saved.officeName,
        formLocation: "inline_home",
      });
      onSuccess(saved);
    } catch {
      setServerError("Kết nối mạng bị gián đoạn. Vui lòng thử lại hoặc gọi trực tiếp hotline.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="nhan-bao-gia" className="bg-white py-16 text-[#0F172A] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 overflow-hidden rounded-[32px] border border-slate-200/80 bg-[#0F2942] p-6 text-white shadow-[0_28px_70px_rgba(15,41,66,0.18)] sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:p-12">
          {/* Left: Consultation Promise */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-[#F5C18A]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Miễn phí 100% tư vấn & dẫn xem</span>
              </span>
              <h2 className="mt-4 text-[30px] leading-[1.15] font-bold tracking-[-0.02em] sm:text-[38px]">
                Nhận báo giá gốc & danh sách mặt bằng trống trong 15 phút
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
                Để lại nhu cầu của bạn — chuyên viên V-Office tại Hà Nội sẽ gửi bảng so sánh 3–5
                cơ sở khớp nhất về giá, diện tích và sắp xếp lịch xem thực tế hoàn toàn miễn phí.
              </p>

              <ul className="mt-6 space-y-2.5 text-[14px] text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C18A]" aria-hidden="true" />
                  <span>Cập nhật diện tích trống trực tiếp tại 10 tòa nhà Hà Nội</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C18A]" aria-hidden="true" />
                  <span>Báo giá gốc, không thu bất kỳ phí môi giới nào</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C18A]" aria-hidden="true" />
                  <span>Hỗ trợ thương lượng giá thuê và thời gian fit-out</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 rounded-2xl border border-white/12 bg-white/[0.06] p-5">
              <p className="text-[12px] text-slate-300">Cần tư vấn gấp? Gọi trực tiếp 24/7</p>
              <a
                href={`tel:${HOTLINE}`}
                className="mt-1 inline-flex items-center gap-2 text-[24px] font-bold text-[#F5C18A] hover:underline"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                <span>{HOTLINE}</span>
              </a>
            </div>
          </div>

          {/* Right: Embedded Real /api/leads Form */}
          <div className="rounded-[24px] bg-white p-6 text-[#0F172A] sm:p-8">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-[22px] font-bold text-[#0F2942]">
                  Đã ghi nhận yêu cầu báo giá
                </h3>
                <p className="mt-2 text-[14px] text-slate-600">
                  Mã yêu cầu <strong>{submitted.id}</strong> tại{" "}
                  <strong>{submitted.officeName}</strong>. Chuyên viên sẽ gọi lại trong 15 phút.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(null);
                    idempotencyKeyRef.current = createKey();
                  }}
                  className="cursor-pointer mt-6 rounded-full bg-[#0F2942] px-6 py-2.5 text-[14px] font-semibold text-white"
                >
                  Gửi thêm yêu cầu khác
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-800"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="font-medium">{serverError}</p>
                        <a
                          href={`tel:${HOTLINE}`}
                          className="mt-1.5 inline-flex items-center gap-1 font-semibold text-red-700 underline"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>Gọi ngay {HOTLINE}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F2942]">
                      Họ và tên *
                    </label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.fullNameMax}
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Nguyễn Minh Anh"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.fullName}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F2942]">
                      Số điện thoại *
                    </label>
                    <input
                      type="tel"
                      maxLength={FIELD_LIMITS.phoneMax}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="0896 928 111"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F2942]">
                      Email *
                    </label>
                    <input
                      type="email"
                      maxLength={FIELD_LIMITS.emailMax}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="ban@congty.vn"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.email}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#0F2942]">
                      Ngày xem dự kiến *
                    </label>
                    <input
                      type="date"
                      min={todayIso}
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
                    />
                    {errors.preferredDate && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.preferredDate}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F2942]">
                    Cơ sở quan tâm *
                  </label>
                  <select
                    value={form.officeId}
                    onChange={(e) => setForm({ ...form, officeId: e.target.value })}
                    className="cursor-pointer mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] focus:border-[#0F2942] focus:outline-none"
                  >
                    {offices.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} — Quận {o.district} (${o.pricePerSqmUsd}/m²)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#0F2942]">
                    Nhu cầu diện tích / số nhân sự
                  </label>
                  <textarea
                    rows={2}
                    maxLength={FIELD_LIMITS.noteMax}
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    placeholder="Ví dụ: Công ty 15 người, cần phòng trọn gói khu Cầu Giấy..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px] focus:border-[#0F2942] focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-[#F5F5F7] p-3 text-[12px] text-slate-600">
                  <label className="cursor-pointer flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={form.consentAccepted === true}
                      onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
                      className="mt-0.5 h-4 w-4 accent-[#0F2942]"
                    />
                    <span>
                      Tôi đồng ý để <strong>V-Office</strong> thu thập thông tin trên theo{" "}
                      <a
                        href="/chinh-sach-bao-mat"
                        className="font-semibold text-[#0F2942] underline hover:text-[#B4692C]"
                      >
                        Chính sách bảo mật
                      </a>{" "}
                      nhằm liên hệ tư vấn báo giá và đặt lịch xem văn phòng. *
                    </span>
                  </label>
                  {errors.consentAccepted && (
                    <p className="mt-1 font-medium text-red-600">{errors.consentAccepted}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F2942] px-6 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#173A5E] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Đang gửi yêu cầu...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Nhận báo giá miễn phí ngay</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
