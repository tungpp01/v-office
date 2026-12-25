import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { adminFetch, type AdminSection, type AdminUser } from "./adminTypes";
import { AdminLogin } from "./AdminLogin";
import { AdminDashboard } from "./AdminDashboard";
import { AdminArticles } from "./AdminArticles";
import { AdminCategories } from "./AdminCategories";
import { AdminMediaLibrary } from "./AdminMedia";
import { AdminOffices } from "./AdminOffices";
import { AdminPageContent } from "./AdminPageContent";
import { AdminLeads } from "./AdminLeads";
import { AdminSettings } from "./AdminSettings";

interface AdminAppProps {
  onNavigatePublic: (path: string) => void;
}

const MENU_ITEMS: { key: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "overview", label: "Tổng quan", icon: LayoutDashboard },
  { key: "articles", label: "Bài viết", icon: FileText },
  { key: "categories", label: "Danh mục", icon: FolderKanban },
  { key: "media", label: "Thư viện ảnh", icon: ImageIcon },
  { key: "offices", label: "Văn phòng", icon: Building2 },
  { key: "pages", label: "Nội dung trang", icon: LayoutTemplate },
  { key: "leads", label: "Khách hàng", icon: Users },
  { key: "settings", label: "Cài đặt", icon: Settings },
];

export function AdminApp({ onNavigatePublic }: AdminAppProps) {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [section, setSection] = useState<AdminSection>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [articleEditIntent, setArticleEditIntent] = useState<string | null>(null);
  const [articleCreateIntent, setArticleCreateIntent] = useState(false);

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await adminFetch<{ ok: true; admin: AdminUser }>("/api/admin/auth");
      setAdmin(res.admin);
    } catch {
      setAdmin(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE", credentials: "include" }).catch(() => {});
    setAdmin(null);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1F33] text-white">
        <div className="flex items-center gap-3 text-[14px] text-slate-300">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#F5C18A] border-t-transparent" />
          <span>Đang kiểm tra phiên đăng nhập quản trị...</span>
        </div>
      </div>
    );
  }

  if (!admin) {
    return <AdminLogin onSuccess={setAdmin} onBackHome={() => onNavigatePublic("/")} />;
  }

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    if (section === "overview") setSection("leads");
  };

  return (
    <div className="flex min-h-screen bg-[#F5F5F7] text-[#0F172A]">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Dark Collapsible Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0B1F33] text-slate-200 transition-all duration-200 lg:static ${
          collapsed ? "lg:w-[76px]" : "lg:w-[244px]"
        } ${mobileMenuOpen ? "w-[244px] translate-x-0" : "w-[244px] -translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5C18A] text-[#0B1F33]">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="truncate text-[16px] font-bold tracking-tight text-white">
                V-Office<span className="text-[#F5C18A]">.</span> CMS
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:text-white lg:hidden"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Menu quản trị V-Office">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setSection(item.key);
                  setMobileMenuOpen(false);
                }}
                title={collapsed ? item.label : undefined}
                className={`cursor-pointer flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                  active
                    ? "bg-[#163656] text-white shadow-xs ring-1 ring-[#F5C18A]/35"
                    : "text-slate-300 hover:bg-white/6 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? "text-[#F5C18A]" : "text-slate-400"}`}
                  aria-hidden="true"
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-3 lg:block">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="cursor-pointer flex w-full items-center justify-center gap-2 rounded-xl bg-white/6 px-3 py-2 text-[12px] font-medium text-slate-300 hover:bg-white/12 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            {!collapsed && <span>Thu gọn menu</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/92 px-4 backdrop-blur-md sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="cursor-pointer rounded-xl border border-slate-200 p-2 text-[#0F2942] lg:hidden"
              aria-label="Mở menu quản trị"
            >
              <Menu className="h-4 w-4" />
            </button>

            <form onSubmit={handleQuickSearchSubmit} className="relative hidden max-w-[360px] flex-1 sm:block">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Tìm nhanh lead, bài viết..."
                className="w-full rounded-full border border-slate-200 bg-[#F5F5F7] py-1.5 pr-4 pl-9 text-[13px] focus:border-[#0F2942] focus:bg-white focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0F2942] hover:bg-slate-50"
            >
              <span className="hidden sm:inline">Xem web</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <div className="hidden items-center gap-2 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-[12px] md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="max-w-[160px] truncate font-medium text-[#0F2942]">
                {admin.email}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất"
              className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1.5 text-[12px] font-semibold text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </header>

        {/* Active Section Body */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6">
          {section === "overview" && (
            <AdminDashboard
              onNavigateSection={setSection}
              onCreateArticle={() => {
                setArticleCreateIntent(true);
                setSection("articles");
              }}
              onEditArticle={(id) => {
                setArticleEditIntent(id);
                setSection("articles");
              }}
            />
          )}
          {section === "articles" && (
            <AdminArticles
              initialEditingId={articleEditIntent}
              startCreating={articleCreateIntent}
              onClearIntent={() => {
                setArticleEditIntent(null);
                setArticleCreateIntent(false);
              }}
              globalSearch={globalSearch}
            />
          )}
          {section === "categories" && <AdminCategories />}
          {section === "media" && <AdminMediaLibrary />}
          {section === "offices" && <AdminOffices />}
          {section === "pages" && <AdminPageContent />}
          {section === "leads" && <AdminLeads globalSearch={globalSearch} />}
          {section === "settings" && <AdminSettings />}
        </main>
      </div>
    </div>
  );
}

export default AdminApp;
