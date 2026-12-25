import { useState } from "react";
import { AlertCircle, ArrowLeft, Building2, Loader2, Lock } from "lucide-react";
import { adminFetch, type AdminUser } from "./adminTypes";

interface AdminLoginProps {
  onSuccess: (user: AdminUser) => void;
  onBackHome: () => void;
}

export function AdminLogin({ onSuccess, onBackHome }: AdminLoginProps) {
  const [email, setEmail] = useState("officevietnamv@gmail.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await adminFetch<{ ok: true; admin: AdminUser }>("/api/admin/auth", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onSuccess(res.admin);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1F33] px-4 py-10 text-white">
      <div className="w-full max-w-[430px] rounded-[28px] border border-white/10 bg-white p-7 text-[#0F172A] shadow-[0_28px_70px_rgba(0,0,0,0.4)] sm:p-9">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F2942] text-[#F5C18A]">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[19px] font-bold tracking-tight text-[#0F2942]">
              V-Office<span className="text-[#B4692C]">.</span> Admin
            </p>
            <p className="text-[12px] text-slate-500">Hệ thống quản trị nội dung & khách hàng</p>
          </div>
        </div>

        <h1 className="mt-6 text-[22px] font-bold text-[#0F2942]">Đăng nhập quản trị viên</h1>
        <p className="mt-1 text-[13px] text-slate-600">
          Chỉ tài khoản được cấp quyền trong hệ thống mới có thể truy cập bảng điều khiển.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-[12px] font-semibold text-[#0F2942]">
              Email quản trị
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="officevietnamv@gmail.com"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] text-[#0F172A] focus:border-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#0F2942]/15"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[12px] font-semibold text-[#0F2942]"
            >
              Mật khẩu
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] text-[#0F172A] focus:border-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#0F2942]/15"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F2942] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#173A5E] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang xác thực...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 text-[#F5C18A]" aria-hidden="true" />
                <span>Đăng nhập</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:text-[#0F2942]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quay lại website công khai</span>
          </button>
        </div>
      </div>
    </div>
  );
}
