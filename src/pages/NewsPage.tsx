import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Search, X } from 'lucide-react';
import type { NewsCategory, NewsItem, PageRoute } from '../types';
import { SafeImage } from '../components/FloralDecor';

interface NewsPageProps {
  news: NewsItem[];
  selectedNews: NewsItem | null;
  onSelectNews: (item: NewsItem | null) => void;
  onNavigate: (page: PageRoute) => void;
}

const CATEGORIES: ('همه' | NewsCategory)[] = [
  'همه',
  'آموزشی',
  'فرهنگی',
  'مذهبی و مناسبتی',
  'امتحانات',
  'اطلاعیه‌های مهم',
];

export function NewsPage({
  news,
  selectedNews,
  onSelectNews,
  onNavigate,
}: NewsPageProps) {
  const [activeCategory, setActiveCategory] = React.useState<'همه' | NewsCategory>('همه');
  const [searchQuery, setSearchQuery] = React.useState('');

  const filtered = news.filter((item) => {
    const matchesCat = activeCategory === 'همه' || item.category === activeCategory;
    const q = searchQuery.trim();
    const matchesSearch =
      !q ||
      item.title.includes(q) ||
      item.summary.includes(q) ||
      item.content.includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#68418D] dark:text-[#DCC5F2] hover:underline mb-2"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به صفحه اصلی</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4A2B68] dark:text-white">
            اخبار و اطلاعیه‌های مدرسه
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#8671A3] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جست‌وجو در اخبار..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-white dark:bg-[#1E1629] text-sm text-[#2A1D3D] dark:text-white placeholder:text-[#9683B2] focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              activeCategory === cat
                ? 'bg-[#68418D] text-white'
                : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/80 dark:border-[#68418D]/40 text-[#5A4673] dark:text-[#D9C7EE] hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* News Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-12 text-center space-y-2">
          <p className="text-base font-semibold text-[#4A2B68] dark:text-[#F6F1FC]">
            خبری با این مشخصات یافت نشد.
          </p>
          <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE]">
            می‌توانید دسته‌بندی دیگری را انتخاب کنید یا عبارت جست‌وجو را تغییر دهید.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] overflow-hidden shadow-sm flex flex-col"
            >
              {item.imageUrl && (
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#DCC5F2]/50 dark:border-[#68418D]/30">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                    <span className="font-semibold text-[#68418D] dark:text-[#DCC5F2]">
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.publishDate}</span>
                  </div>

                  <h2 className="text-xl font-bold text-[#3B2154] dark:text-white leading-snug">
                    {item.title}
                  </h2>

                  {item.subtitle && (
                    <p className="text-xs font-semibold text-[#9B72C5] dark:text-[#DCC5F2]">
                      {item.subtitle}
                    </p>
                  )}

                  <p className="text-sm leading-7 text-[#5A4673] dark:text-[#D9C7EE]">
                    {item.summary}
                  </p>

                  {item.highlights.length > 0 && (
                    <ul className="space-y-1.5 pt-2 border-t border-[#EDE2F8] dark:border-[#68418D]/30">
                      {item.highlights.map((hl, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-xs sm:text-sm text-[#4A2B68] dark:text-[#EDE2F8]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#9B72C5] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectNews(item)}
                    className="px-4 py-2.5 rounded-xl bg-[#EDE2F8] dark:bg-[#2F2142] hover:bg-[#DCC5F2] dark:hover:bg-[#3F2D57] text-[#68418D] dark:text-[#F6F1FC] text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>مطالعه متن کامل</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Article Reader Modal */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={() => onSelectNews(null)}
        >
          <div
            className="bg-white dark:bg-[#1E1629] border border-[#DCC5F2] dark:border-[#68418D]/50 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedNews.imageUrl && (
              <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#DCC5F2]/60 dark:border-[#68418D]/40">
                <SafeImage
                  src={selectedNews.imageUrl}
                  alt={selectedNews.title}
                  fallbackTitle={selectedNews.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                    <span className="font-semibold text-[#68418D] dark:text-[#DCC5F2]">
                      {selectedNews.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedNews.publishDate}</span>
                  </div>
                  <h2
                    id="news-modal-title"
                    className="text-xl sm:text-2xl font-extrabold text-[#3B2154] dark:text-white"
                  >
                    {selectedNews.title}
                  </h2>
                  {selectedNews.subtitle && (
                    <p className="text-sm font-medium text-[#9B72C5] dark:text-[#DCC5F2]">
                      {selectedNews.subtitle}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectNews(null)}
                  aria-label="بستن خبر"
                  className="w-9 h-9 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 flex items-center justify-center text-[#68418D] dark:text-[#EDE2F8] hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {selectedNews.highlights.length > 0 && (
                <div className="rounded-2xl bg-[#F8F3FD] dark:bg-[#261B36] border border-[#DCC5F2]/70 dark:border-[#68418D]/40 p-4 space-y-2">
                  <p className="text-xs font-bold text-[#68418D] dark:text-[#DCC5F2]">
                    نکات کلیدی اطلاعیه
                  </p>
                  <ul className="space-y-1.5">
                    {selectedNews.highlights.map((hl, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-[#4A2B68] dark:text-[#F6F1FC]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#9B72C5] shrink-0 mt-1" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-sm sm:text-base leading-8 text-[#3A2853] dark:text-[#E5D7F5] whitespace-pre-line">
                {selectedNews.content}
              </div>

              {selectedNews.hashtags.length > 0 && (
                <div className="pt-4 border-t border-[#EDE2F8] dark:border-[#68418D]/30 flex flex-wrap gap-2 text-xs text-[#68418D] dark:text-[#DCC5F2]">
                  {selectedNews.hashtags.map((tag, i) => (
                    <span key={i}>{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
