import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Copy, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { adminFetch, type AdminMedia } from "./adminTypes";

interface AdminMediaProps {
  pickerMode?: boolean;
  onSelect?: (media: AdminMedia) => void;
  onClosePicker?: () => void;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_RAW_BYTES = 5 * 1024 * 1024;

async function compressImageToWebp(file: File): Promise<{
  base64Data: string;
  mimeType: string;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Tệp không phải ảnh hợp lệ."));
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            base64Data: String(reader.result || ""),
            mimeType: file.type,
            width,
            height,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const webpDataUrl = canvas.toDataURL("image/webp", 0.82);
        const isWebp = webpDataUrl.startsWith("data:image/webp");
        resolve({
          base64Data: isWebp ? webpDataUrl : canvas.toDataURL("image/jpeg", 0.84),
          mimeType: isWebp ? "image/webp" : "image/jpeg",
          width,
          height,
        });
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export function AdminMediaLibrary({
  pickerMode = false,
  onSelect,
  onClosePicker,
}: AdminMediaProps) {
  const [items, setItems] = useState<AdminMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [altInput, setAltInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<{ ok: true; items: AdminMedia[] }>("/api/admin/media");
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải thư viện ảnh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Chỉ hỗ trợ ảnh JPG, PNG, WebP hoặc AVIF.");
      return;
    }
    if (file.size > MAX_RAW_BYTES) {
      setError("Dung lượng ảnh vượt quá 5 MB.");
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const compressed = await compressImageToWebp(file);
      const res = await adminFetch<{ ok: true; item: AdminMedia }>("/api/admin/media", {
        method: "POST",
        body: JSON.stringify({
          fileName: file.name,
          mimeType: compressed.mimeType,
          base64Data: compressed.base64Data,
          width: compressed.width,
          height: compressed.height,
          altText: altInput.trim() || file.name.replace(/\.[^.]+$/, ""),
        }),
      });
      if (res.item) setItems((prev) => [res.item, ...prev]);
      setAltInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tải ảnh lên thất bại.");
    } finally {
      setUploading(false);
    }
  };

  const handleAltSave = async (id: string, alt_text: string) => {
    try {
      await adminFetch("/api/admin/media", {
        method: "PATCH",
        body: JSON.stringify({ id, alt_text }),
      });
    } catch {
      // ignore transient alt edit error
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminFetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa ảnh.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-[#0F2942]">
            {pickerMode ? "Chọn ảnh từ Thư viện" : "Thư viện ảnh"}
          </h1>
          <p className="text-[12px] text-slate-600">
            Tự động nén sang WebP tối ưu SEO • Giới hạn 5 MB • Chỉ nhận JPG, PNG, WebP, AVIF.
          </p>
        </div>
        {pickerMode && onClosePicker && (
          <button
            type="button"
            onClick={onClosePicker}
            className="cursor-pointer rounded-full p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Upload bar */}
      <div className="flex flex-col gap-3 rounded-[20px] border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center">
        <input
          type="text"
          value={altInput}
          onChange={(e) => setAltInput(e.target.value)}
          placeholder="Nhập mô tả ảnh (Alt text chuẩn SEO) trước khi tải lên..."
          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] focus:border-[#0F2942] focus:outline-none"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#0F2942] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#173A5E] disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Đang nén & tải lên...</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
              <span>Tải ảnh lên</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-[200px] animate-pulse rounded-[18px] bg-slate-200/70" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-slate-300 bg-white p-10 text-center text-[14px] text-slate-500">
          Thư viện ảnh đang trống. Hãy tải lên ảnh tòa nhà hoặc ảnh minh họa bài viết đầu tiên.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-[18px] border border-slate-200/80 bg-white"
            >
              <div className="aspect-[16/10] bg-slate-100">
                <img
                  src={item.public_url}
                  alt={item.alt_text || item.file_name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3">
                <input
                  type="text"
                  defaultValue={item.alt_text}
                  onBlur={(e) => handleAltSave(item.id, e.target.value)}
                  placeholder="Nhập alt text..."
                  aria-label="Mô tả ảnh Alt"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-[12px] text-[#0F2942] focus:border-[#0F2942] focus:outline-none"
                />
                <p className="text-[11px] text-slate-400">
                  {Math.round(item.size_bytes / 1024)} KB • {item.mime_type.replace("image/", "").toUpperCase()}
                </p>
                <div className="mt-auto flex items-center justify-between gap-1.5 pt-1">
                  {pickerMode && onSelect ? (
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      className="cursor-pointer w-full rounded-full bg-[#0F2942] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#173A5E]"
                    >
                      Chọn ảnh này
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(item.public_url);
                          setCopiedId(item.id);
                          setTimeout(() => setCopiedId(null), 1500);
                        }}
                        className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-[11px] font-semibold text-[#0F2942] hover:bg-slate-200"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span>Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Chép URL</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Xóa ảnh"
                        className="cursor-pointer rounded-full p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
