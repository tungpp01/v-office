import { ArrowLeft, CalendarCheck } from "lucide-react";
import { SEO_ARTICLES, type SeoArticle } from "../data/articles";
import { getArticlePath } from "../lib/seoRoutes";

interface ArticleSeoPageProps {
  article: SeoArticle;
  onNavigate: (path: string) => void;
  onOpenBooking: () => void;
}

export function ArticleSeoPage({ article, onNavigate, onOpenBooking }: ArticleSeoPageProps) {
  const related = SEO_ARTICLES.filter((a) => a.slug !== article.slug);

  return (
    <article className="bg-[#0F2942] pt-[88px] text-white">
      <header className="mx-auto max-w-[860px] px-5 pt-8 pb-12 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px] text-[#A8998E]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="inline-flex items-center gap-1 hover:text-[#F2C9A5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Trang chủ</span>
          </a>
          <span>/</span>
          <span className="text-[#F2C9A5]">Cẩm nang</span>
        </nav>

        <div className="mt-6 flex items-center gap-3 text-[12px] font-medium text-[#E8B892]">
          <span className="uppercase tracking-[0.16em]">{article.category}</span>
          <span>•</span>
          <time dateTime={article.publishedAt}>{article.publishedAt}</time>
          <span>•</span>
          <span>{article.readMinutes} phút đọc</span>
        </div>

        <h1 className="font-editorial mt-3 text-[34px] leading-[1.12] font-semibold text-[#FAF5F0] sm:text-[48px]">
          {article.title}
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-[#B8A99D]">{article.description}</p>

        <div className="mt-8 overflow-hidden rounded-[24px] border border-[#F2C9A5]/15">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="h-[260px] w-full object-cover sm:h-[380px]"
          />
        </div>
      </header>

      <div className="bg-[#F5F5F7] py-16 text-[#0F172A]">
        <div className="mx-auto max-w-[860px] px-5 sm:px-8">
          <div className="space-y-8 rounded-[28px] border border-slate-200/80 bg-white p-7 sm:p-11">
            {"contentHtml" in article && typeof (article as { contentHtml?: string }).contentHtml === "string" && (article as { contentHtml?: string }).contentHtml ? (
              <div
                className="prose prose-slate max-w-none text-[16px] leading-relaxed text-slate-700 [&_h2]:mt-6 [&_h2]:text-[24px] [&_h2]:font-bold [&_h2]:text-[#0F2942] [&_h3]:mt-4 [&_h3]:text-[19px] [&_h3]:font-semibold [&_h3]:text-[#0F2942] [&_img]:my-4 [&_img]:rounded-2xl [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-[#B4692C] [&_a]:underline"
                dangerouslySetInnerHTML={{
                  __html: (article as { contentHtml: string }).contentHtml,
                }}
              />
            ) : (
              article.sections.map((sec) => (
                <section key={sec.heading}>
                  <h2 className="font-editorial text-[24px] font-semibold text-[#0F2942] sm:text-[28px]">
                    {sec.heading}
                  </h2>
                  <div className="mt-3 space-y-3 text-[16px] leading-relaxed text-slate-700">
                    {sec.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </section>
              ))
            )}

            <div className="rounded-2xl bg-[#16100D] p-6 text-[#FAF5F0] sm:flex sm:items-center sm:justify-between sm:p-8">
              <div>
                <h3 className="font-editorial text-[22px] font-semibold">
                  Cần báo giá chi tiết theo diện tích của bạn?
                </h3>
                <p className="mt-1 text-[14px] text-[#B8A99D]">
                  Chuyên viên V-Office gửi bảng so sánh 3–5 tòa nhà phù hợp nhất miễn phí.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenBooking}
                className="cursor-pointer mt-4 inline-flex items-center gap-2 rounded-full bg-[#F2C9A5] px-6 py-3 text-[14px] font-semibold text-[#1A110C] hover:bg-[#F7D8BC] sm:mt-0"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Nhận tư vấn ngay</span>
              </button>
            </div>
          </div>

          <div className="mt-12">
            <h2 className="font-editorial text-[22px] font-semibold text-[#1F1510]">
              Bài viết liên quan
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {related.map((item) => {
                const href = getArticlePath(item.slug);
                return (
                  <a
                    key={item.slug}
                    href={href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(href);
                    }}
                    className="rounded-2xl border border-[#1F1510]/10 bg-white p-5 hover:border-[#9E5B30]"
                  >
                    <span className="text-[12px] font-medium text-[#9E5B30]">{item.category}</span>
                    <p className="font-editorial mt-1 text-[18px] font-semibold text-[#1F1510]">
                      {item.title}
                    </p>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
