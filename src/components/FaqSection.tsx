import { useState } from "react";
import { ArrowUpRight, BookOpen, ChevronDown, HelpCircle } from "lucide-react";
import { SEO_ARTICLES, SEO_FAQS } from "../data/articles";
import { getArticlePath } from "../lib/seoRoutes";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface FaqAndGuidesProps {
  onNavigate: (path: string) => void;
}

export function FaqAndGuides({ onNavigate }: FaqAndGuidesProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section id="cam-nang" className="bg-[#FBF7F4] py-20 text-[#1F1510] sm:py-28">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <ScrollReveal3D>
          {/* SEO Guides / Blog Section */}
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.2em] text-[#9E5B30] uppercase">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cẩm nang thuê văn phòng Hà Nội</span>
              </p>
              <h2 className="font-editorial mt-2 text-[32px] leading-[1.1] font-semibold text-[#1F1510] sm:text-[44px]">
                Kiến thức thị trường &{" "}
                <span className="italic font-medium text-[#7A5036]">kinh nghiệm thực tế.</span>
              </h2>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SEO_ARTICLES.map((article) => {
              const href = getArticlePath(article.slug);
              return (
                <article
                  key={article.slug}
                  className="luxury-card-light group flex flex-col overflow-hidden"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#E8DFD7]">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between text-[12px] font-medium text-[#9E5B30]">
                      <span>{article.category}</span>
                      <span className="text-[#6E5E53]">{article.readMinutes} phút đọc</span>
                    </div>
                    <h3 className="font-editorial mt-2.5 text-[20px] leading-snug font-semibold text-[#1F1510]">
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(href);
                        }}
                        className="hover:text-[#9E5B30]"
                      >
                        {article.title}
                      </a>
                    </h3>
                    <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-[#6E5E53]">
                      {article.description}
                    </p>
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(href);
                      }}
                      className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1F1510] transition-colors hover:text-[#9E5B30]"
                    >
                      <span>Đọc bài viết</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* FAQ Section matching FAQPage JSON-LD */}
          <div id="faq" className="mt-20">
            <div className="max-w-[680px]">
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.2em] text-[#9E5B30] uppercase">
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Câu hỏi thường gặp</span>
              </p>
              <h2 className="font-editorial mt-2 text-[32px] leading-[1.1] font-semibold text-[#1F1510] sm:text-[42px]">
                Giải đáp nhanh khi thuê văn phòng tại Hà Nội.
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {SEO_FAQS.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={faq.question}
                    className="rounded-[20px] border border-[#1F1510]/10 bg-white px-6 py-5"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="cursor-pointer flex w-full items-start justify-between gap-4 text-left"
                    >
                      <span className="text-[15px] font-semibold text-[#1F1510]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`mt-0.5 h-4 w-4 shrink-0 text-[#9E5B30] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-[14px] leading-relaxed text-[#6E5E53]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
