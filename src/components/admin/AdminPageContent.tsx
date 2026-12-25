import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import { adminFetch } from "./adminTypes";

type ContentTab = "settings" | "districts" | "faqs" | "testimonials";

interface SiteSettings {
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  hotline: string;
  email: string;
  headquarters_address: string;
  seo_title: string;
  seo_description: string;
  seo_og_image: string;
}

interface DistrictRow {
  slug: string;
  district: string;
  seo_title: string;
  seo_description: string;
  intro_copy: string;
}

interface FaqRow {
  id: string;
  question: string;
  answer: string;
  is_visible: boolean;
}

interface TestimonialRow {
  id: string;
  quote: string;
  author: string;
  role: string;
  is_visible: boolean;
}

export function AdminPageContent() {
  const [tab, setTab] = useState<ContentTab>("settings");
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [districts, setDistricts] = useState<DistrictRow[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);

  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");
  const [newQuote, setNewQuote] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newRole, setNewRole] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, dRes, fRes, tRes] = await Promise.all([
        adminFetch<{ ok: true; item: SiteSettings }>("/api/admin/content?resource=settings"),
        adminFetch<{ ok: true; items: DistrictRow[] }>("/api/admin/content?resource=districts"),
        adminFetch<{ ok: true; items: FaqRow[] }>("/api/admin/content?resource=faqs"),
        adminFetch<{ ok: true; items: TestimonialRow[] }>(
          "/api/admin/content?resource=testimonials"
        ),
      ]);
      setSettings(sRes.item);
      setDistricts(dRes.items);
      setFaqs(fRes.items);
      setTestimonials(tRes.items);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Không thể tải nội dung trang.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setFeedback(null);
    try {
      await adminFetch("/api/admin/content?resource=settings", {
        method: "PATCH",
        body: JSON.stringify(settings),
      });
      setFeedback({ type: "ok", text: "Đã lưu nội dung trang chủ, liên hệ và thẻ SEO mặc định!" });
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Lưu thất bại." });
    } finally {
      setSaving(false);
    }
  };

  const saveDistrict = async (d: DistrictRow) => {
    setSaving(true);
    setFeedback(null);
    try {
      await adminFetch("/api/admin/content?resource=districts", {
        method: "PATCH",
        body: JSON.stringify(d),
      });
      setFeedback({ type: "ok", text: `Đã lưu nội dung SEO Quận ${d.district}!` });
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Lưu thất bại." });
    } finally {
      setSaving(false);
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    await adminFetch("/api/admin/content?resource=faqs", {
      method: "POST",
      body: JSON.stringify({ question: newFaqQ.trim(), answer: newFaqA.trim(), is_visible: true }),
    });
    setNewFaqQ("");
    setNewFaqA("");
    void load();
  };

  const deleteFaq = async (id: string) => {
    await adminFetch(`/api/admin/content?resource=faqs&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuote.trim() || !newAuthor.trim()) return;
    await adminFetch("/api/admin/content?resource=testimonials", {
      method: "POST",
      body: JSON.stringify({
        quote: newQuote.trim(),
        author: newAuthor.trim(),
        role: newRole.trim() || "Khách hàng doanh nghiệp",
        is_visible: true,
      }),
    });
    setNewQuote("");
    setNewAuthor("");
    setNewRole("");
    void load();
  };

  const deleteTestimonial = async (id: string) => {
    await adminFetch(`/api/admin/content?resource=testimonials&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
  };

  const tabs: { key: ContentTab; label: string }[] = [
    { key: "settings", label: "Trang chủ, Liên hệ & SEO" },
    { key: "districts", label: "Nội dung 7 Quận" },
    { key: "faqs", label: `Câu hỏi FAQ (${faqs.length})` },
    { key: "testimonials", label: `Đánh giá (${testimonials.length})` },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-[#0F2942]">Quản lý Nội dung Trang</h1>
        <p className="text-[13px] text-slate-600">
          Chỉnh sửa nội dung trang chủ, thông tin liên hệ, SEO mặc định, 7 trang quận, FAQ và đánh
          giá khách hàng.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setFeedback(null);
            }}
            className={`cursor-pointer rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${
              tab === t.key
                ? "bg-[#0F2942] text-white"
                : "bg-white text-slate-600 hover:text-[#0F2942]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border p-3.5 text-[13px] ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="h-[240px] animate-pulse rounded-[20px] bg-slate-200/70" />
      ) : (
        <>
          {tab === "settings" && settings && (
            <form
              onSubmit={saveSettings}
              className="space-y-4 rounded-[20px] border border-slate-200/80 bg-white p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#0F2942]">Tiêu đề Hero trang chủ</label>
                  <input
                    type="text"
                    value={settings.hero_title}
                    onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#0F2942]">Mô tả Hero trang chủ</label>
                  <textarea
                    rows={2}
                    value={settings.hero_subtitle}
                    onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F2942]">Hotline 24/7</label>
                  <input
                    type="text"
                    value={settings.hotline}
                    onChange={(e) => setSettings({ ...settings, hotline: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0F2942]">Email liên hệ</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#0F2942]">Địa chỉ trụ sở chính</label>
                  <input
                    type="text"
                    value={settings.headquarters_address}
                    onChange={(e) =>
                      setSettings({ ...settings, headquarters_address: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#0F2942]">SEO Title mặc định</label>
                  <input
                    type="text"
                    value={settings.seo_title}
                    onChange={(e) => setSettings({ ...settings, seo_title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#0F2942]">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={settings.seo_description}
                    onChange={(e) => setSettings({ ...settings, seo_description: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#0F2942]">Ảnh chia sẻ OG mặc định</label>
                  <input
                    type="url"
                    value={settings.seo_og_image}
                    onChange={(e) => setSettings({ ...settings, seo_og_image: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173A5E]"
              >
                <Save className="h-4 w-4 text-[#F5C18A]" />
                <span>Lưu cài đặt trang chủ</span>
              </button>
            </form>
          )}

          {tab === "districts" && (
            <div className="space-y-4">
              {districts.map((d, idx) => (
                <div
                  key={d.slug}
                  className="space-y-3 rounded-[20px] border border-slate-200/80 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] font-bold text-[#0F2942]">
                      Quận {d.district}{" "}
                      <span className="font-mono text-[12px] font-normal text-slate-400">
                        /cho-thue-van-phong-{d.slug}
                      </span>
                    </h3>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveDistrict(d)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#0F2942] px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-[#173A5E]"
                    >
                      <Save className="h-3.5 w-3.5 text-[#F5C18A]" />
                      <span>Lưu</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={d.seo_title}
                    onChange={(e) =>
                      setDistricts((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, seo_title: e.target.value } : row))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                    placeholder="SEO Title"
                  />
                  <textarea
                    rows={2}
                    value={d.intro_copy}
                    onChange={(e) =>
                      setDistricts((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, intro_copy: e.target.value } : row))
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                    placeholder="Đoạn giới thiệu khu vực"
                  />
                </div>
              ))}
            </div>
          )}

          {tab === "faqs" && (
            <div className="space-y-4">
              <form
                onSubmit={addFaq}
                className="space-y-3 rounded-[20px] border border-slate-200/80 bg-white p-5"
              >
                <input
                  type="text"
                  required
                  value={newFaqQ}
                  onChange={(e) => setNewFaqQ(e.target.value)}
                  placeholder="Câu hỏi thường gặp mới..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                />
                <textarea
                  rows={2}
                  required
                  value={newFaqA}
                  onChange={(e) => setNewFaqA(e.target.value)}
                  placeholder="Câu trả lời chi tiết..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                />
                <button
                  type="submit"
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-4 py-2 text-[13px] font-semibold text-white"
                >
                  <Plus className="h-4 w-4 text-[#F5C18A]" />
                  <span>Thêm FAQ</span>
                </button>
              </form>

              {faqs.map((f) => (
                <div
                  key={f.id}
                  className="flex items-start justify-between gap-3 rounded-[18px] border border-slate-200/80 bg-white p-4"
                >
                  <div>
                    <p className="text-[14px] font-bold text-[#0F2942]">{f.question}</p>
                    <p className="mt-1 text-[13px] text-slate-600">{f.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFaq(f.id)}
                    className="cursor-pointer rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "testimonials" && (
            <div className="space-y-4">
              <form
                onSubmit={addTestimonial}
                className="space-y-3 rounded-[20px] border border-slate-200/80 bg-white p-5"
              >
                <textarea
                  rows={2}
                  required
                  value={newQuote}
                  onChange={(e) => setNewQuote(e.target.value)}
                  placeholder="Nội dung đánh giá của khách hàng..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Tên khách hàng (vd: Nguyễn Văn A)"
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="Chức danh & công ty"
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-[14px]"
                  />
                </div>
                <button
                  type="submit"
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-4 py-2 text-[13px] font-semibold text-white"
                >
                  <Plus className="h-4 w-4 text-[#F5C18A]" />
                  <span>Thêm đánh giá</span>
                </button>
              </form>

              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-3 rounded-[18px] border border-slate-200/80 bg-white p-4"
                >
                  <div>
                    <p className="text-[14px] italic text-slate-700">“{t.quote}”</p>
                    <p className="mt-1.5 text-[12px] font-semibold text-[#0F2942]">
                      {t.author} <span className="font-normal text-slate-500">— {t.role}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTestimonial(t.id)}
                    className="cursor-pointer rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
