import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import type {
  AchievementCategory,
  AchievementItem,
  GradeLevel,
  PageRoute,
  SchoolContactSettings,
} from '../types';
import { api } from '../services/api';
import { isValidIranMobile, toEnglishDigits } from '../utils/persian';
import { FloralCorner, SafeImage } from '../components/FloralDecor';

const ACHIEVEMENT_CATEGORIES: ('همه' | AchievementCategory)[] = [
  'همه',
  'موفقیت‌های علمی دانش‌آموزان',
  'مقام‌های ورزشی',
  'فعالیت‌های فرهنگی',
  'مسابقات و جشنواره‌ها',
  'دستاوردهای آموزشی',
  'تقدیرنامه‌ها',
];

export function AchievementsPage({
  achievements,
  onNavigate,
}: {
  achievements: AchievementItem[];
  onNavigate: (page: PageRoute) => void;
}) {
  const [activeCategory, setActiveCategory] = React.useState<'همه' | AchievementCategory>('همه');
  const filtered = achievements.filter(
    (item) => activeCategory === 'همه' || item.category === activeCategory,
  );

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
          افتخارات دبیرستان دخترانه سادات
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ACHIEVEMENT_CATEGORIES.map((cat) => (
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

      {filtered.length === 0 ? (
        <div className="relative overflow-hidden rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-12 text-center space-y-4">
          <FloralCorner position="top-left" className="absolute top-0 left-0 w-32 h-32 opacity-60" />
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EDE2F8] dark:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2] flex items-center justify-center">
            <Award className="w-7 h-7" />
          </div>
          <p className="text-base sm:text-lg font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
            افتخارات و موفقیت‌های مدرسه به‌زودی در این قسمت منتشر خواهند شد.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ach) => (
            <article
              key={ach.id}
              className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] overflow-hidden shadow-sm flex flex-col"
            >
              {ach.imageUrl && (
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#DCC5F2]/50 dark:border-[#68418D]/30">
                  <SafeImage
                    src={ach.imageUrl}
                    alt={ach.title}
                    fallbackTitle={ach.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-5 space-y-2.5 flex-1">
                <div className="flex items-center gap-2 text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                  <span className="font-semibold text-[#68418D] dark:text-[#DCC5F2]">
                    {ach.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{ach.date}</span>
                </div>
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-white">{ach.title}</h2>
                <p className="text-sm leading-7 text-[#5A4673] dark:text-[#D9C7EE]">
                  {ach.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function RegistrationPage({ onNavigate }: { onNavigate: (page: PageRoute) => void }) {
  const [studentFullName, setStudentFullName] = React.useState('');
  const [gradeLevel, setGradeLevel] = React.useState<GradeLevel>('هفتم');
  const [parentFullName, setParentFullName] = React.useState('');
  const [parentPhone, setParentPhone] = React.useState('');
  const [notes, setNotes] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (studentFullName.trim().length < 3) {
      setErrorMsg('لطفاً نام و نام خانوادگی دانش‌آموز را به‌طور کامل وارد کنید.');
      return;
    }
    if (parentFullName.trim().length < 3) {
      setErrorMsg('لطفاً نام و نام خانوادگی ولی دانش‌آموز را وارد کنید.');
      return;
    }
    const cleanPhone = toEnglishDigits(parentPhone).replace(/\s+/g, '');
    if (!isValidIranMobile(cleanPhone)) {
      setErrorMsg('شماره تلفن همراه ولی باید با ۰۹ شروع شود و ۱۱ رقم باشد.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitRegistration({
        studentFullName: studentFullName.trim(),
        gradeLevel,
        parentFullName: parentFullName.trim(),
        parentPhone: cleanPhone,
        notes: notes.trim(),
      });
      setSuccessMsg(res.message);
      setStudentFullName('');
      setParentFullName('');
      setParentPhone('');
      setNotes('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'خطا در ارسال درخواست.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-8">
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
          درخواست ثبت‌نام در دبیرستان دخترانه سادات
        </h1>
        <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE] mt-2 leading-7">
          فرم زیر را برای ثبت درخواست اولیه تکمیل نمایید. توجه داشته باشید که ارسال این درخواست به معنای پذیرش قطعی دانش‌آموز نیست و نتیجه پس از بررسی توسط مدیریت مدرسه اطلاع‌رسانی خواهد شد.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 sm:p-8 shadow-sm space-y-5"
      >
        {errorMsg && (
          <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 p-4 flex items-start gap-2.5 text-sm text-red-700 dark:text-red-200">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 p-4 flex items-start gap-2.5 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="reg-student-name" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
              نام و نام خانوادگی دانش‌آموز
            </label>
            <input
              id="reg-student-name"
              type="text"
              required
              value={studentFullName}
              onChange={(e) => setStudentFullName(e.target.value)}
              placeholder="مثال: زهرا محمدی"
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-grade" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
              پایه تحصیلی موردنظر
            </label>
            <select
              id="reg-grade"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
            >
              <option value="هفتم">پایه هفتم</option>
              <option value="هشتم">پایه هشتم</option>
              <option value="نهم">پایه نهم</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="reg-parent-name" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
              نام و نام خانوادگی ولی
            </label>
            <input
              id="reg-parent-name"
              type="text"
              required
              value={parentFullName}
              onChange={(e) => setParentFullName(e.target.value)}
              placeholder="مثال: مریم محمدی"
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-parent-phone" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
              شماره تلفن همراه ولی دانش‌آموز
            </label>
            <input
              id="reg-parent-phone"
              type="tel"
              dir="ltr"
              required
              value={parentPhone}
              onChange={(e) => setParentPhone(e.target.value)}
              placeholder="09130000000"
              className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-notes" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
            توضیحات تکمیلی (اختیاری)
          </label>
          <textarea
            id="reg-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="در صورت نیاز، اطلاعات تکمیلی یا سؤالات خود را بنویسید..."
            className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#68418D] hover:bg-[#553277] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'در حال ارسال درخواست...' : 'ارسال درخواست ثبت‌نام'}</span>
        </button>
      </form>
    </div>
  );
}

export function AddressPage({
  contact,
  onNavigate,
}: {
  contact: SchoolContactSettings;
  onNavigate: (page: PageRoute) => void;
}) {
  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-8">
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
          آدرس دبیرستان دخترانه سادات
        </h1>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-8 sm:p-10 shadow-sm space-y-6">
        <FloralCorner position="top-left" className="absolute top-0 left-0 w-36 h-36 opacity-60" />

        <div className="relative z-10 flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EDE2F8] dark:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2] flex items-center justify-center shrink-0">
            <MapPin className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#6E568C] dark:text-[#C9B8DE]">
              استان و شهر
            </p>
            <p className="text-2xl font-extrabold text-[#4A2B68] dark:text-white">
              {contact.provinceCity || 'اصفهان'}
            </p>
          </div>
        </div>

        {contact.detailedAddress && (
          <div className="relative z-10 pt-4 border-t border-[#EDE2F8] dark:border-[#68418D]/30 space-y-1">
            <p className="text-xs font-medium text-[#6E568C] dark:text-[#C9B8DE]">
              نشانی دقیق
            </p>
            <p className="text-sm leading-7 text-[#4A2B68] dark:text-[#EDE2F8]">
              {contact.detailedAddress}
            </p>
          </div>
        )}

        {contact.phone && (
          <div className="relative z-10 flex items-center gap-3 pt-2 text-sm text-[#4A2B68] dark:text-[#EDE2F8]">
            <Phone className="w-4 h-4 text-[#9B72C5]" />
            <span dir="ltr">{contact.phone}</span>
          </div>
        )}

        {!contact.detailedAddress && !contact.phone && (
          <p className="relative z-10 text-sm text-[#6E568C] dark:text-[#C9B8DE] pt-4 border-t border-[#EDE2F8] dark:border-[#68418D]/30">
            اطلاعات تکمیلی نشانی، شماره تماس و موقعیت مکانی مدرسه پس از ثبت توسط مدیریت در همین صفحه نمایش داده خواهد شد.
          </p>
        )}
      </div>
    </div>
  );
}
