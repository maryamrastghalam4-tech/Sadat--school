import React from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import type {
  AchievementCategory,
  AchievementItem,
  GalleryCategory,
  GalleryItem,
  NewsCategory,
  NewsItem,
  ParentVisitRecord,
  RegistrationRecord,
  RegistrationStatus,
  SchoolAboutSettings,
  SchoolContactSettings,
  VisitStatus,
} from '../../types';
import { api } from '../../services/api';
import { formatJalaliShort, toPersianDigits } from '../../utils/persian';
import { SafeImage } from '../FloralDecor';
import { ConfirmDeleteModal, ImageUploadField } from './AdminConfirmModal';

const NEWS_CATEGORIES: NewsCategory[] = [
  'آموزشی',
  'فرهنگی',
  'مذهبی و مناسبتی',
  'امتحانات',
  'اطلاعیه‌های مهم',
];

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'مراسم مدرسه',
  'فعالیت‌های فرهنگی',
  'مناسبت‌های مذهبی',
  'فعالیت‌های آموزشی',
  'فضای مدرسه',
];

const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'موفقیت‌های علمی دانش‌آموزان',
  'مقام‌های ورزشی',
  'فعالیت‌های فرهنگی',
  'مسابقات و جشنواره‌ها',
  'دستاوردهای آموزشی',
  'تقدیرنامه‌ها',
];

// ==================== NEWS MANAGER ====================
export function AdminNewsTab({
  news,
  onReload,
  onNotify,
}: {
  news: NewsItem[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState('');
  const [subtitle, setSubtitle] = React.useState('');
  const [category, setCategory] = React.useState<NewsCategory>('آموزشی');
  const [publishDate, setPublishDate] = React.useState('');
  const [summary, setSummary] = React.useState('');
  const [content, setContent] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('');
  const [highlightsText, setHighlightsText] = React.useState('');
  const [hashtagsText, setHashtagsText] = React.useState('');
  const [isPublished, setIsPublished] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<NewsItem | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubtitle('');
    setCategory('آموزشی');
    setPublishDate('');
    setSummary('');
    setContent('');
    setImageUrl('');
    setHighlightsText('');
    setHashtagsText('');
    setIsPublished(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        category,
        publishDate: publishDate.trim(),
        summary: summary.trim(),
        content: content.trim(),
        imageUrl: imageUrl || null,
        isPublished,
        highlights: highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        hashtags: hashtagsText
          .split(/\s+/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId) {
        await api.updateNews(editingId, payload);
        onNotify('ok', 'خبر با موفقیت بروزرسانی شد.');
      } else {
        await api.createNews(payload);
        onNotify('ok', 'خبر جدید ثبت شد.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ذخیره خبر.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3.5 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          {editingId ? 'ویرایش خبر' : 'افزودن خبر یا اطلاعیه جدید'}
        </h3>

        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان خبر"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="زیرعنوان (اختیاری)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <div className="grid grid-cols-2 gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as NewsCategory)}
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          >
            {NEWS_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={publishDate}
            onChange={(e) => setPublishDate(e.target.value)}
            placeholder="تاریخ انتشار (مثال: ۱۴۰۵/۰۹/۰۲)"
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          />
        </div>

        <textarea
          rows={2}
          required
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="خلاصه خبر"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <textarea
          rows={5}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="متن کامل خبر"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <textarea
          rows={2}
          value={highlightsText}
          onChange={(e) => setHighlightsText(e.target.value)}
          placeholder="نکات کلیدی (هر نکته در یک خط - اختیاری)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-xs"
        />

        <input
          type="text"
          value={hashtagsText}
          onChange={(e) => setHashtagsText(e.target.value)}
          placeholder="هشتگ‌ها با فاصله (اختیاری)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-xs"
        />

        <ImageUploadField value={imageUrl} onChange={setImageUrl} label="تصویر خبر (اختیاری)" />

        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="rounded accent-[#68418D]"
          />
          <span>انتشار عمومی در سایت (در غیر این صورت پیش‌نویس می‌ماند)</span>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] text-white text-xs font-semibold"
          >
            {editingId ? 'ذخیره ویرایش' : 'ثبت خبر'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-xl border border-[#DCC5F2] text-xs"
            >
              انصراف
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {news.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 flex items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                {item.category} · {item.publishDate} ·{' '}
                <span className={item.isPublished ? 'text-emerald-600' : 'text-amber-600'}>
                  {item.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                </span>
              </p>
              <h4 className="text-base font-bold text-[#3B2154] dark:text-white">{item.title}</h4>
              <p className="text-xs text-[#5A4673] dark:text-[#D9C7EE] line-clamp-2">
                {item.summary}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setTitle(item.title);
                  setSubtitle(item.subtitle ?? '');
                  setCategory(item.category);
                  setPublishDate(item.publishDate);
                  setSummary(item.summary);
                  setContent(item.content);
                  setImageUrl(item.imageUrl ?? '');
                  setHighlightsText(item.highlights.join('\n'));
                  setHashtagsText(item.hashtags.join(' '));
                  setIsPublished(item.isPublished);
                }}
                className="p-2 rounded-lg hover:bg-[#EDE2F8] text-[#68418D]"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="p-2 rounded-lg hover:bg-red-50 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {deleteTarget && (
        <ConfirmDeleteModal
          title="حذف خبر"
          message={`آیا خبر «${deleteTarget.title}» حذف شود؟`}
          onConfirm={async () => {
            setSaving(true);
            try {
              await api.deleteNews(deleteTarget.id);
              onNotify('ok', 'خبر حذف شد.');
              setDeleteTarget(null);
              await onReload();
            } catch (err) {
              onNotify('err', err instanceof Error ? err.message : 'خطا در حذف خبر.');
            } finally {
              setSaving(false);
            }
          }}
          onCancel={() => setDeleteTarget(null)}
          busy={saving}
        />
      )}
    </div>
  );
}

// ==================== GALLERY MANAGER ====================
export function AdminGalleryTab({
  gallery,
  onReload,
  onNotify,
}: {
  gallery: GalleryItem[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [category, setCategory] = React.useState<GalleryCategory>('مراسم مدرسه');
  const [imageUrl, setImageUrl] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<GalleryItem | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('مراسم مدرسه');
    setImageUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      onNotify('err', 'لطفاً یک تصویر بارگذاری کنید.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        imageUrl,
      };
      if (editingId) {
        await api.updateGalleryItem(editingId, payload);
        onNotify('ok', 'تصویر گالری بروزرسانی شد.');
      } else {
        await api.createGalleryItem(payload);
        onNotify('ok', 'تصویر جدید به گالری اضافه شد.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ذخیره تصویر.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3.5 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          {editingId ? 'ویرایش تصویر گالری' : 'افزودن تصویر به گالری'}
        </h3>

        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان تصویر"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as GalleryCategory)}
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        >
          {GALLERY_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="توضیحات تصویر (اختیاری)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <ImageUploadField value={imageUrl} onChange={setImageUrl} label="فایل تصویر گالری" />

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] text-white text-xs font-semibold"
          >
            {editingId ? 'ذخیره تغییرات' : 'افزودن به گالری'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-2.5 rounded-xl border border-[#DCC5F2] text-xs"
            >
              انصراف
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {gallery.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <SafeImage
                src={item.imageUrl}
                alt={item.title}
                fallbackTitle={item.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-[#6E568C]">{item.category}</p>
                <h4 className="text-sm font-bold text-[#3B2154] dark:text-white">{item.title}</h4>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(item.id);
                    setTitle(item.title);
                    setDescription(item.description);
                    setCategory(item.category);
                    setImageUrl(item.imageUrl);
                  }}
                  className="p-1.5 rounded-lg hover:bg-[#EDE2F8] text-[#68418D]"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {deleteTarget && (
        <ConfirmDeleteModal
          title="حذف تصویر گالری"
          message={`آیا تصویر «${deleteTarget.title}» از گالری حذف شود؟`}
          onConfirm={async () => {
            setSaving(true);
            try {
              await api.deleteGalleryItem(deleteTarget.id);
              onNotify('ok', 'تصویر از گالری حذف شد.');
              setDeleteTarget(null);
              await onReload();
            } catch (err) {
              onNotify('err', err instanceof Error ? err.message : 'خطا در حذف تصویر.');
            } finally {
              setSaving(false);
            }
          }}
          onCancel={() => setDeleteTarget(null)}
          busy={saving}
        />
      )}
    </div>
  );
}

// ==================== ACHIEVEMENTS MANAGER ====================
export function AdminAchievementsTab({
  achievements,
  onReload,
  onNotify,
}: {
  achievements: AchievementItem[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState('');
  const [category, setCategory] = React.useState<AchievementCategory>('موفقیت‌های علمی دانش‌آموزان');
  const [date, setDate] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('موفقیت‌های علمی دانش‌آموزان');
    setDate('');
    setDescription('');
    setImageUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        category,
        date: date.trim(),
        description: description.trim(),
        imageUrl: imageUrl || null,
      };
      if (editingId) {
        await api.updateAchievement(editingId, payload);
        onNotify('ok', 'افتخار بروزرسانی شد.');
      } else {
        await api.createAchievement(payload);
        onNotify('ok', 'افتخار جدید ثبت شد.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ثبت افتخار.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3.5 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          {editingId ? 'ویرایش افتخار' : 'ثبت افتخار جدید'}
        </h3>

        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان افتخار یا مقام"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as AchievementCategory)}
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        >
          {ACHIEVEMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <input
          type="text"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          placeholder="تاریخ (مثال: آذر ۱۴۰۵)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="توضیحات افتخار"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <ImageUploadField value={imageUrl} onChange={setImageUrl} label="تصویر افتخار (اختیاری)" />

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] text-white text-xs font-semibold"
          >
            {editingId ? 'ذخیره تغییرات' : 'ثبت افتخار'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="px-3 py-2.5 rounded-xl border text-xs">
              انصراف
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-8 space-y-3">
        {achievements.length === 0 ? (
          <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
            هنوز افتخاری ثبت نشده است.
          </div>
        ) : (
          achievements.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs text-[#6E568C]">
                  {a.category} · {a.date}
                </p>
                <h4 className="text-base font-bold text-[#3B2154] dark:text-white">{a.title}</h4>
                <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE]">{a.description}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(a.id);
                    setTitle(a.title);
                    setCategory(a.category);
                    setDate(a.date);
                    setDescription(a.description);
                    setImageUrl(a.imageUrl ?? '');
                  }}
                  className="p-2 rounded-lg hover:bg-[#EDE2F8] text-[#68418D]"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteAchievement(a.id);
                    onNotify('ok', 'افتخار حذف شد.');
                    await onReload();
                  }}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ==================== PARENT VISITS MANAGER ====================
export function AdminVisitsTab({
  visits,
  onReload,
  onNotify,
}: {
  visits: ParentVisitRecord[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [notes, setNotes] = React.useState<Record<string, string>>({});

  const handleUpdate = async (id: string, status: VisitStatus, currentNote: string) => {
    try {
      await api.updateParentVisit(id, {
        status,
        adminNote: notes[id] ?? currentNote,
      });
      onNotify('ok', 'وضعیت درخواست ملاقات بروزرسانی شد.');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در بروزرسانی درخواست.');
    }
  };

  if (visits.length === 0) {
    return (
      <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
        درخواست ملاقاتی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {visits.map((v) => (
        <div
          key={v.id}
          className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#3B2154] dark:text-white">
                {v.topic} — {v.studentName} (پایه {v.gradeLevel})
              </h4>
              <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                ولی: {v.parentName} · تاریخ پیشنهادی: {toPersianDigits(v.preferredDate)} · ثبت: {formatJalaliShort(v.createdAt)}
              </p>
            </div>
            <span className="text-xs font-bold text-[#68418D] dark:text-[#DCC5F2]">
              وضعیت فعلی: {v.status}
            </span>
          </div>

          {v.description && (
            <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE]">{v.description}</p>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="text"
              value={notes[v.id] ?? v.adminNote}
              onChange={(e) => setNotes((prev) => ({ ...prev, [v.id]: e.target.value }))}
              placeholder="پاسخ یا توضیحات مدیریت برای اولیا..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-xs"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleUpdate(v.id, 'تأیید شده', v.adminNote)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                تأیید ملاقات
              </button>
              <button
                type="button"
                onClick={() => handleUpdate(v.id, 'رد شده', v.adminNote)}
                className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
              >
                رد درخواست
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ==================== REGISTRATIONS MANAGER ====================
export function AdminRegistrationsTab({
  registrations,
  onReload,
  onNotify,
}: {
  registrations: RegistrationRecord[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [notes, setNotes] = React.useState<Record<string, string>>({});

  const handleUpdate = async (id: string, status: RegistrationStatus, currentNote: string) => {
    try {
      await api.updateRegistration(id, {
        status,
        adminNote: notes[id] ?? currentNote,
      });
      onNotify('ok', 'وضعیت درخواست ثبت‌نام بروزرسانی شد.');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در بروزرسانی ثبت‌نام.');
    }
  };

  if (registrations.length === 0) {
    return (
      <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
        درخواست ثبت‌نامی ارسال نشده است.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {registrations.map((r) => (
        <div
          key={r.id}
          className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-[#3B2154] dark:text-white">
                {r.studentFullName} (متقاضی پایه {r.gradeLevel})
              </h4>
              <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                ولی: {r.parentFullName} · تلفن: <span dir="ltr">{toPersianDigits(r.parentPhone)}</span> · تاریخ: {formatJalaliShort(r.createdAt)}
              </p>
            </div>
            <span className="text-xs font-bold text-[#68418D] dark:text-[#DCC5F2]">
              وضعیت: {r.status}
            </span>
          </div>

          {r.notes && <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE]">{r.notes}</p>}

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="text"
              value={notes[r.id] ?? r.adminNote}
              onChange={(e) => setNotes((prev) => ({ ...prev, [r.id]: e.target.value }))}
              placeholder="یادداشت داخلی مدیریت..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-xs"
            />
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {(['بررسی شده', 'تأیید اولیه', 'رد شده'] as RegistrationStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleUpdate(r.id, st, r.adminNote)}
                  className="px-3 py-2 rounded-xl border border-[#9B72C5] text-xs font-semibold text-[#68418D] dark:text-[#EDE2F8] hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142]"
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                onClick={async () => {
                  await api.deleteRegistration(r.id);
                  onNotify('ok', 'درخواست حذف شد.');
                  await onReload();
                }}
                className="p-2 rounded-xl hover:bg-red-50 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ==================== SCHOOL SETTINGS MANAGER ====================
export function AdminSettingsTab({
  about,
  contact,
  onReload,
  onNotify,
}: {
  about: SchoolAboutSettings;
  contact: SchoolContactSettings;
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [aboutForm, setAboutForm] = React.useState<SchoolAboutSettings>(about);
  const [contactForm, setContactForm] = React.useState<SchoolContactSettings>(contact);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setAboutForm(about);
  }, [about]);

  React.useEffect(() => {
    setContactForm(contact);
  }, [contact]);

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateAboutSettings(aboutForm);
      onNotify('ok', 'بخش‌های صفحه درباره مدرسه ذخیره شد.');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ذخیره تنظیمات.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateContactSettings(contactForm);
      onNotify('ok', 'اطلاعات نشانی و تماس ذخیره شد.');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ذخیره نشانی.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form
        onSubmit={handleSaveAbout}
        className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 space-y-4"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          تکمیل اطلاعات «درباره مدرسه»
        </h3>
        {(
          [
            ['management', 'معرفی مدیریت مدرسه'],
            ['educationalGoals', 'اهداف آموزشی و تربیتی'],
            ['culturalActivities', 'فعالیت‌های فرهنگی'],
            ['facilities', 'امکانات مدرسه'],
            ['staff', 'معرفی کادر آموزشی'],
          ] as [keyof SchoolAboutSettings, string][]
        ).map(([key, label]) => (
          <div key={key} className="space-y-1">
            <label className="block text-xs font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
              {label}
            </label>
            <textarea
              rows={2}
              value={aboutForm[key]}
              onChange={(e) => setAboutForm((prev) => ({ ...prev, [key]: e.target.value }))}
              className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] text-white text-xs font-semibold"
        >
          ذخیره بخش درباره مدرسه
        </button>
      </form>

      <form
        onSubmit={handleSaveContact}
        className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 space-y-4 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          تنظیمات نشانی مدرسه (اصفهان)
        </h3>
        <div className="space-y-1">
          <label className="block text-xs font-medium">استان و شهر</label>
          <input
            type="text"
            value="اصفهان"
            disabled
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#EDE2F8]/40 dark:bg-[#261B36] text-sm opacity-80"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium">نشانی دقیق (اختیاری - در صورت آماده‌بودن)</label>
          <textarea
            rows={2}
            value={contactForm.detailedAddress}
            onChange={(e) => setContactForm((p) => ({ ...p, detailedAddress: e.target.value }))}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-medium">شماره تماس مدرسه (اختیاری)</label>
          <input
            type="text"
            dir="ltr"
            value={contactForm.phone}
            onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] text-white text-xs font-semibold"
        >
          ذخیره اطلاعات تماس و نشانی
        </button>
      </form>
    </div>
  );
}
