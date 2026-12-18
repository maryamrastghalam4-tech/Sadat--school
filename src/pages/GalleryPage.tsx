import React from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import type { GalleryCategory, GalleryItem, PageRoute } from '../types';
import { SafeImage } from '../components/FloralDecor';

interface GalleryPageProps {
  gallery: GalleryItem[];
  lightboxIndex: number | null;
  onChangeLightboxIndex: (index: number | null) => void;
  onNavigate: (page: PageRoute) => void;
}

const GALLERY_CATEGORIES: ('همه' | GalleryCategory)[] = [
  'همه',
  'مراسم مدرسه',
  'فعالیت‌های فرهنگی',
  'مناسبت‌های مذهبی',
  'فعالیت‌های آموزشی',
  'فضای مدرسه',
];

export function GalleryPage({
  gallery,
  lightboxIndex,
  onChangeLightboxIndex,
  onNavigate,
}: GalleryPageProps) {
  const [activeCat, setActiveCat] = React.useState<'همه' | GalleryCategory>('همه');
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const filtered = gallery.filter(
    (item) => activeCat === 'همه' || item.category === activeCat,
  );

  const activeItem =
    lightboxIndex !== null && filtered[lightboxIndex]
      ? filtered[lightboxIndex]
      : lightboxIndex !== null && gallery[lightboxIndex]
        ? gallery[lightboxIndex]
        : null;

  const activeList =
    lightboxIndex !== null && filtered[lightboxIndex] ? filtered : gallery;

  const handleNext = React.useCallback(() => {
    if (lightboxIndex === null || activeList.length === 0) return;
    onChangeLightboxIndex((lightboxIndex + 1) % activeList.length);
  }, [lightboxIndex, activeList.length, onChangeLightboxIndex]);

  const handlePrev = React.useCallback(() => {
    if (lightboxIndex === null || activeList.length === 0) return;
    onChangeLightboxIndex((lightboxIndex - 1 + activeList.length) % activeList.length);
  }, [lightboxIndex, activeList.length, onChangeLightboxIndex]);

  React.useEffect(() => {
    if (lightboxIndex === null) {
      setIsFullscreen(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChangeLightboxIndex(null);
      if (e.key === 'ArrowLeft') handleNext();
      if (e.key === 'ArrowRight') handlePrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, handleNext, handlePrev, onChangeLightboxIndex]);

  return (
    <div className="space-y-8 pb-8">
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
          گالری تصاویر دبیرستان دخترانه سادات
        </h1>
        <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE] mt-1">
          روی هر تصویر کلیک کنید تا در اندازه بزرگ و تمام‌صفحه مشاهده شود.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCat(cat)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              activeCat === cat
                ? 'bg-[#68418D] text-white'
                : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/80 dark:border-[#68418D]/40 text-[#5A4673] dark:text-[#D9C7EE] hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-12 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
          در این دسته‌بندی هنوز تصویری ثبت نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeLightboxIndex(idx)}
              className="group text-right rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] overflow-hidden shadow-sm hover:border-[#9B72C5] transition-all"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <p className="text-xs font-medium text-[#6E568C] dark:text-[#C9B8DE]">
                  {item.category}
                </p>
                <h2 className="text-base font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
                  {item.title}
                </h2>
                {item.description && (
                  <p className="text-xs leading-6 text-[#5A4673] dark:text-[#D9C7EE] line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => onChangeLightboxIndex(null)}
        >
          <div
            className={`relative bg-[#1A1224] border border-[#68418D]/60 overflow-hidden flex flex-col transition-all ${
              isFullscreen
                ? 'w-screen h-screen rounded-none'
                : 'max-w-5xl w-full max-h-[92vh] rounded-3xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Controls */}
            <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 border-b border-white/10 text-white">
              <div className="min-w-0">
                <p className="text-xs text-[#DCC5F2]">{activeItem.category}</p>
                <h3 className="text-sm sm:text-base font-bold truncate">{activeItem.title}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFullscreen((prev) => !prev)}
                  aria-label={isFullscreen ? 'خروج از تمام‌صفحه' : 'نمایش تمام‌صفحه'}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLightboxIndex(null)}
                  aria-label="بستن پنجره تصویر"
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image Stage */}
            <div className="relative flex-1 min-h-[280px] flex items-center justify-center bg-black/40 p-2 sm:p-4 overflow-hidden">
              <SafeImage
                src={activeItem.imageUrl}
                alt={activeItem.title}
                fallbackTitle={activeItem.title}
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl"
              />

              {activeList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="تصویر قبلی"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-[#68418D] text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="تصویر بعدی"
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-[#68418D] text-white flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {activeItem.description && (
              <div className="px-4 sm:px-6 py-3.5 border-t border-white/10 text-xs sm:text-sm text-[#E5D7F5]">
                {activeItem.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
