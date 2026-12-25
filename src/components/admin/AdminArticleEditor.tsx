import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Bold,
  CheckCircle2,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Save,
} from "lucide-react";
import { adminFetch, type AdminArticle, type AdminCategory, type AdminMedia } from "./adminTypes";
import { AdminMediaLibrary } from "./AdminMedia";

interface AdminArticleEditorProps {
  articleId: string | null;
  categories: AdminCategory[];
  onBack: () => void;
  onSaved: () => void;
}

function slugifyClient(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 110);
}

export function AdminArticleEditor({
  articleId,
  categories,
  onBack,
  onSaved,
}: AdminArticleEditorProps) {
  const [loading, setLoading] = useState(Boolean(articleId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [originalSlug, setOriginalSlug] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mediaTarget, setMediaTarget] = useState<"content" | "cover" | "og" | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [status, setStatus] = useState<AdminArticle["status"]>("draft");
  const [scheduledAt, setScheduledAt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [coverAlt, setCoverAlt] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [contentHtml, setContentHtml] = useState("<p>Nhập nội dung bài viết tại đây...</p>");

  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!articleId) {
      if (editorRef.current) editorRef.current.innerHTML = "<p>Nhập nội dung bài viết tại đây...</p>";
      return;
    }
    setLoading(true);
    adminFetch<{ ok: true; item: AdminArticle; previewUrl?: string }>(
      `/api/admin/articles?id=${encodeURIComponent(articleId)}`
    )
      .then((res) => {
        const a = res.item;
        setTitle(a.title);
        setSlug(a.slug);
        setOriginalSlug(a.slug);
        setDescription(a.description || "");
        setCategoryId(a.category_id || categories[0]?.id || "");
        setStatus(a.status);
        setScheduledAt(a.scheduled_at ? a.scheduled_at.slice(0, 16) : "");
        setImageUrl(a.image_url || "");
        setCoverAlt(a.cover_alt || "");
        setSeoTitle(a.seo_title || "");
        setSeoDescription(a.seo_description || "");
        setOgImage(a.og_image || "");
        setContentHtml(a.content_html || "");
        setPreviewUrl(res.previewUrl ?? null);
        setTimeout(() => {
          if (editorRef.current) editorRef.current.innerHTML = a.content_html || "";
        }, 0);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Không thể tải bài viết."))
      .finally(() => setLoading(false));
  }, [articleId, categories]);

  const execFormat = (cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    if (editorRef.current) setContentHtml(editorRef.current.innerHTML);
  };

  const handleInsertLink = () => {
    const url = window.prompt("Nhập đường dẫn (https://...):", "https://");
    if (url && /^https?:\/\//i.test(url.trim())) {
      execFormat("createLink", url.trim());
    }
  };

  const handleSelectMedia = (media: AdminMedia) => {
    if (mediaTarget === "cover") {
      setImageUrl(media.public_url);
      if (!coverAlt) setCoverAlt(media.alt_text);
    } else if (mediaTarget === "og") {
      setOgImage(media.public_url);
    } else if (mediaTarget === "content") {
      const imgHtml = `<figure><img src="${media.public_url}" alt="${media.alt_text.replace(/"/g, "&quot;")}" /></figure><p></p>`;
      execFormat("insertHTML", imgHtml);
    }
    setMediaTarget(null);
  };

  const handleSave = async (overrideStatus?: AdminArticle["status"]) => {
    if (saving) return;
    setError(null);
    setNotice(null);
    const nextStatus = overrideStatus ?? status;
    const htmlNow = editorRef.current ? editorRef.current.innerHTML : contentHtml;
    const matchedCat = categories.find((c) => c.id === categoryId);

    setSaving(true);
    try {
      const payload = {
        ...(articleId ? { id: articleId } : {}),
        title,
        slug: slug || slugifyClient(title),
        description,
        category_id: categoryId || null,
        category: matchedCat?.name || "Cẩm nang",
        status: nextStatus,
        scheduled_at: nextStatus === "scheduled" && scheduledAt ? new Date(scheduledAt).toISOString() : null,
        image_url: imageUrl,
        cover_alt: coverAlt,
        seo_title: seoTitle,
        seo_description: seoDescription,
        og_image: ogImage,
        content_html: htmlNow,
      };

      const res = await adminFetch<{
        ok: true;
        item: AdminArticle;
        previewUrl?: string | null;
        redirectCreated?: string | null;
      }>("/api/admin/articles", {
        method: articleId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setStatus(res.item.status);
      setSlug(res.item.slug);
      setOriginalSlug(res.item.slug);
      if (res.previewUrl) setPreviewUrl(res.previewUrl);
      setNotice(
        res.redirectCreated
          ? `Đã lưu bài viết & tự tạo chuyển hướng 301 (${res.redirectCreated}).`
          : "Đã lưu bài viết thành công!"
      );
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lưu bài viết thất bại.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-[420px] animate-pulse rounded-[20px] bg-slate-200/70" />;
  }

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-[#0F2942]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Quay lại Danh sách bài viết</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-[#0F2942] hover:bg-slate-50"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xem trước</span>
            </a>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-[#0F2942] hover:bg-slate-50 disabled:opacity-50"
          >
            Lưu nháp
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#173A5E] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#F5C18A]" />}
            <span>{articleId ? "Cập nhật" : "Lưu & Xuất bản"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-[13px] text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 2-Column WordPress Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        {/* Main Column */}
        <div className="space-y-5">
          <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 space-y-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Tiêu đề bài viết *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!articleId) setSlug(slugifyClient(e.target.value));
                }}
                placeholder="Ví dụ: Bảng giá thuê văn phòng Quận Cầu Giấy mới nhất..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[16px] font-semibold text-[#0F2942] focus:border-[#0F2942] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Đường dẫn tĩnh (Slug)</label>
              <div className="mt-1.5 flex items-center rounded-xl border border-slate-200 bg-[#F5F5F7] px-3">
                <span className="text-[12px] text-slate-500">/cam-nang/</span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugifyClient(e.target.value))}
                  className="flex-1 bg-transparent py-2 pl-1 text-[13px] font-medium text-[#0F2942] focus:outline-none"
                />
              </div>
              {originalSlug && slug && slug !== originalSlug && (
                <p className="mt-1 text-[12px] font-medium text-amber-700">
                  ⚠ Đổi slug bài viết sẽ tự động tạo chuyển hướng 301 từ /cam-nang/{originalSlug} sang /cam-nang/{slug}.
                </p>
              )}
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Mô tả ngắn</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tóm tắt ngắn gọn nội dung bài viết..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#0F2942] focus:outline-none"
              />
            </div>

            {/* Rich Text Toolbar */}
            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Nội dung bài viết</label>
              <div className="mt-1.5 overflow-hidden rounded-2xl border border-slate-200">
                <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-[#F5F5F7] p-2">
                  <button type="button" onClick={() => execFormat("formatBlock", "H2")} title="Tiêu đề H2" className="cursor-pointer rounded-lg p-1.5 text-slate-700 hover:bg-white">
                    <Heading2 className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => execFormat("formatBlock", "H3")} title="Tiêu đề H3" className="cursor-pointer rounded-lg p-1.5 text-slate-700 hover:bg-white">
                    <Heading3 className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => execFormat("bold")} title="In đậm" className="cursor-pointer rounded-lg p-1.5 text-slate-700 hover:bg-white">
                    <Bold className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => execFormat("italic")} title="In nghiêng" className="cursor-pointer rounded-lg p-1.5 text-slate-700 hover:bg-white">
                    <Italic className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => execFormat("insertUnorderedList")} title="Danh sách chấm" className="cursor-pointer rounded-lg p-1.5 text-slate-700 hover:bg-white">
                    <List className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => execFormat("insertOrderedList")} title="Danh sách số" className="cursor-pointer rounded-lg p-1.5 text-slate-700 hover:bg-white">
                    <ListOrdered className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={handleInsertLink} title="Chèn liên kết" className="cursor-pointer rounded-lg p-1.5 text-slate-700 hover:bg-white">
                    <Link2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaTarget("content")}
                    title="Chèn ảnh từ Thư viện"
                    className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[12px] font-semibold text-[#0F2942] shadow-xs hover:bg-slate-50"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-[#B4692C]" />
                    <span>Chèn ảnh</span>
                  </button>
                </div>

                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={(e) => setContentHtml((e.target as HTMLDivElement).innerHTML)}
                  className="prose prose-slate min-h-[280px] max-w-none p-4 text-[14px] leading-relaxed focus:outline-none [&_h2]:mt-4 [&_h2]:text-[20px] [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:text-[17px] [&_h3]:font-semibold [&_img]:my-3 [&_img]:max-h-[360px] [&_img]:rounded-xl [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-[#B4692C] [&_a]:underline"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                HTML được tự động làm sạch ở máy chủ để chống XSS trước khi lưu vào cơ sở dữ liệu.
              </p>
            </div>
          </div>

          {/* SEO & Social Share Box */}
          <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 space-y-4">
            <h2 className="text-[15px] font-bold text-[#0F2942]">Tối ưu SEO & Ảnh chia sẻ (OG)</h2>
            <div>
              <div className="flex justify-between text-[12px]">
                <label className="font-semibold text-[#0F2942]">Meta Title</label>
                <span className="text-slate-400">{(seoTitle || title).length}/60</span>
              </div>
              <input
                type="text"
                maxLength={160}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder={title || "Để trống sẽ tự lấy theo tiêu đề bài viết"}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#0F2942] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between text-[12px]">
                <label className="font-semibold text-[#0F2942]">Meta Description</label>
                <span className="text-slate-400">{(seoDescription || description).length}/160</span>
              </div>
              <textarea
                rows={2}
                maxLength={320}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder={description || "Mô tả hiển thị trên kết quả tìm kiếm Google"}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#0F2942] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#0F2942]">Ảnh chia sẻ (OG Image)</label>
              <div className="mt-1 flex gap-2">
                <input
                  type="url"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  placeholder="URL ảnh chia sẻ Facebook / Zalo (mặc định dùng ảnh đại diện)"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#0F2942] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setMediaTarget("og")}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-[#F5F5F7] px-3 py-2 text-[12px] font-semibold text-[#0F2942] hover:bg-slate-200"
                >
                  Chọn ảnh
                </button>
              </div>
            </div>

            {/* Google SERP Preview */}
            <div className="rounded-xl border border-slate-200 bg-[#F5F5F7] p-3.5">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Xem trước trên Google</p>
              <p className="mt-1 text-[12px] text-emerald-700">
                https://v-office-eight.vercel.app/cam-nang/{slug || "duong-dan-bai-viet"}
              </p>
              <p className="text-[16px] font-medium text-[#1A0DAB] line-clamp-1">
                {seoTitle || title || "Tiêu đề bài viết V-Office Hà Nội"}
              </p>
              <p className="mt-0.5 text-[13px] text-slate-600 line-clamp-2">
                {seoDescription || description || "Mô tả bài viết hiển thị dưới tiêu đề trên Google..."}
              </p>
            </div>
          </div>
        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-5">
          <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 space-y-4">
            <h2 className="text-[14px] font-bold text-[#0F2942]">Trạng thái & Xuất bản</h2>
            <div>
              <label className="block text-[12px] font-semibold text-slate-600">Trạng thái</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AdminArticle["status"])}
                className="cursor-pointer mt-1 w-full rounded-xl border border-slate-200 bg-[#F5F5F7] px-3 py-2 text-[13px] font-semibold text-[#0F2942]"
              >
                <option value="draft">Bản nháp</option>
                <option value="published">Xuất bản ngay</option>
                <option value="scheduled">Hẹn giờ xuất bản</option>
                <option value="hidden">Đang ẩn</option>
              </select>
            </div>

            {status === "scheduled" && (
              <div>
                <label className="block text-[12px] font-semibold text-slate-600">
                  Thời điểm tự động đăng *
                </label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-[13px]"
                />
              </div>
            )}

            <div>
              <label className="block text-[12px] font-semibold text-slate-600">Danh mục</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="cursor-pointer mt-1 w-full rounded-xl border border-slate-200 bg-[#F5F5F7] px-3 py-2 text-[13px] font-medium text-[#0F2942]"
              >
                <option value="">— Chọn danh mục —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-[20px] border border-slate-200/80 bg-white p-5 space-y-3">
            <h2 className="text-[14px] font-bold text-[#0F2942]">Ảnh đại diện bài viết</h2>
            {imageUrl && (
              <img
                src={imageUrl}
                alt={coverAlt || title}
                className="aspect-[16/10] w-full rounded-xl object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => setMediaTarget("cover")}
              className="cursor-pointer w-full rounded-xl border border-slate-200 bg-[#F5F5F7] px-3 py-2 text-[12px] font-semibold text-[#0F2942] hover:bg-slate-200"
            >
              Chọn từ Thư viện ảnh
            </button>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Hoặc dán URL ảnh https://..."
              className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-[12px]"
            />
            <input
              type="text"
              value={coverAlt}
              onChange={(e) => setCoverAlt(e.target.value)}
              placeholder="Mô tả ảnh đại diện (Alt)"
              className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-[12px]"
            />
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      {mediaTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="max-h-[88vh] w-full max-w-[960px] overflow-y-auto rounded-[28px] bg-[#F5F5F7] p-5 sm:p-6">
            <AdminMediaLibrary
              pickerMode
              onSelect={handleSelectMedia}
              onClosePicker={() => setMediaTarget(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
