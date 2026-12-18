import React from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Images,
  Newspaper,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { GalleryItem, NewsItem, PageRoute } from '../types';
import { FloralCorner, SafeImage } from '../components/FloralDecor';

interface HomePageProps {
  news: NewsItem[];
  gallery: GalleryItem[];
  onNavigate: (page: PageRoute) => void;
  onOpenNews: (item: NewsItem) => void;
  onOpenGalleryImage: (index: number) => void;
}

export function HomePage({
  news,
  gallery,
  onNavigate,
  onOpenNews,
  onOpenGalleryImage,
}: HomePageProps) {
  const quickLinks: {
    title: string;
    desc: string;
    page: PageRoute;
    icon: React.ReactNode;
  }[] = [
    {
      title: 'اخبار مدرسه',
      desc: 'اطلاعیه‌ها، برنامه‌ها و رویدادهای روز مدرسه',
      page: 'news',
      icon: <Newspaper className="w-5 h-5" />,
    },
    {
      title: 'گالری تصاویر',
      desc: 'مجموعه تصاویر مراسم‌ها و فعالیت‌های آموزشی',
      page: 'gallery',
      icon: <Images className="w-5 h-5" />,
    },
    {
      title: 'افتخارات',
      desc: 'دستاوردهای علمی، فرهنگی و تربیتی دانش‌آموزان',
      page: 'achievements',
      icon: <Award className="w-5 h-5" />,
    },
    {
      title: 'ثبت‌نام',
      desc: 'تکمیل و ارسال فرم درخواست پیش‌ثبت‌نام',
      page: 'registration',
      icon: <UserCheck className="w-5 h-5" />,
    },
    {
      title: 'پنل دانش‌آموزی',
      desc: 'مشاهده تکالیف، کارنامه، برنامه هفتگی و پیشرفت',
      page: 'student-portal',
      icon: <GraduationCap className="w-5 h-5" />,
    },
    {
      title: 'برنامه‌های آموزشی',
      desc: 'مشاهده برنامه هفتگی در پنل اختصاصی دانش‌آموزان',
      page: 'student-portal',
      icon: <CalendarDays className="w-5 h-5" />,
    },
  ];

  const activities = [
    {
      title: 'آموزش علمی و پژوهش‌محور',
      text: 'تقویت پایه درسی دانش‌آموزان دوره اول با تکیه بر آموزش مفهومی، برنامه‌ریزی منظم و پیگیری مستمر تکالیف.',
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      title: 'فعالیت‌های فرهنگی و تربیتی',
      text: 'برگزاری آیین‌های مناسبتی، ترویج فرهنگ کتاب‌خوانی، طرح‌های مهربانی و فعالیت‌های جمعی دانش‌آموزی.',
      icon: <Sparkles className="w-5 h-5" />,
    },
    {
      title: 'همراهی مستمر با اولیا',
      text: 'ارتباط شفاف میان خانه و مدرسه از طریق کارنامه تحلیلی، گزارش پیشرفت تحصیلی و سامانه هماهنگی ملاقات اولیا.',
      icon: <GraduationCap className="w-5 h-5" />,
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-20 pb-8">
      {/* Section 1: Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-gradient-to-bl from-[#EDE2F8] via-white to-[#F8E5EF] dark:from-[#261A36] dark:via-[#1C1429] dark:to-[#2A1935] p-6 sm:p-10 lg:p-12 shadow-sm">
        <FloralCorner position="top-left" className="absolute top-0 left-0 w-40 h-40 opacity-80" />
        <FloralCorner position="bottom-right" className="absolute bottom-0 right-0 w-40 h-40 opacity-70" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <p className="text-xs sm:text-sm font-semibold text-[#68418D] dark:text-[#DCC5F2]">
              دبیرستان دخترانه سادات (دوره اول) · اصفهان
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-[#3B2154] dark:text-white [text-wrap:balance]">
              به دبیرستان دخترانه سادات خوش آمدید
            </h1>
            <p className="text-base sm:text-lg leading-8 text-[#5A4673] dark:text-[#D9C7EE] max-w-xl">
              «مدرسه‌ای برای یادگیری، شکوفایی استعدادها، پرورش اندیشه و ساختن آینده‌ای روشن.»
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-6 py-3 rounded-2xl bg-[#68418D] hover:bg-[#553277] text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>آشنایی با مدرسه</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="px-6 py-3 rounded-2xl border border-[#9B72C5] dark:border-[#DCC5F2]/50 bg-white/85 dark:bg-[#271C38] hover:bg-[#EDE2F8] dark:hover:bg-[#342449] text-[#68418D] dark:text-[#F6F1FC] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                مشاهده اخبار
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 flex items-center"
          >
            <div className="w-full rounded-2xl overflow-hidden border border-[#DCC5F2]/80 dark:border-[#68418D]/50 shadow-sm bg-white dark:bg-[#191124]">
              <SafeImage
                src="/assets/aistudio/photo_31794060868_x_58fcec15.jfif"
                alt="تابلوی رسمی دبیرستان دخترانه‌ی دوره اول سادات"
                fallbackTitle="دبیرستان دخترانه سادات"
                className="w-full h-auto object-contain block"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Short School Introduction */}
      <section className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
              دبیرستان دخترانه سادات، دوره اول
            </h2>
            <p className="text-sm sm:text-base leading-8 text-[#5A4673] dark:text-[#D9C7EE]">
              دبیرستان دخترانه سادات در سال تحصیلی ۱۴۰۵–۱۴۰۶ افتتاح گردیده است. این مجموعه آموزشی با رویکردی نوین و محیطی آرام و صمیمی در شهر اصفهان، همراه دانش‌آموزان در مسیر رشد علمی، فرهنگی و تربیتی است.
            </p>
          </div>
          <div className="rounded-2xl bg-[#F5EFFB] dark:bg-[#271C38] border border-[#DCC5F2]/70 dark:border-[#68418D]/40 p-5 space-y-2 text-center">
            <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">سال افتتاح</p>
            <p className="text-lg font-extrabold text-[#68418D] dark:text-[#EDE2F8]">
              سال تحصیلی ۱۴۰۵–۱۴۰۶
            </p>
            <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">شهر اصفهان</p>
          </div>
        </div>
      </section>

      {/* Section 3: Quick Access */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
              دسترسی سریع به بخش‌های سامانه
            </h2>
            <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE] mt-1">
              ورود مستقیم به خدمات آموزشی، اطلاع‌رسانی و دانش‌آموزی مدرسه
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onNavigate(item.page)}
              className="group text-right rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] hover:border-[#9B72C5] dark:hover:border-[#B892E0] p-5 transition-all duration-150 hover:-translate-y-0.5 shadow-sm flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EDE2F8] dark:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2] flex items-center justify-center shrink-0 group-hover:bg-[#9B72C5] group-hover:text-white transition-colors">
                {item.icon}
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm leading-6 text-[#6E568C] dark:text-[#C9B8DE]">
                  {item.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 4: Latest News */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
              آخرین اخبار و اطلاعیه‌ها
            </h2>
            <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE] mt-1">
              تازه‌ترین اطلاعیه‌های آموزشی، فرهنگی و امتحانات مدرسه
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="text-sm font-semibold text-[#68418D] dark:text-[#DCC5F2] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>همه اخبار</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        {news.length === 0 ? (
          <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
            هنوز خبری منتشر نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {news.slice(0, 4).map((item) => (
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
                    <h3 className="text-lg font-bold text-[#3B2154] dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <p className="text-xs font-medium text-[#9B72C5] dark:text-[#DCC5F2]">
                        {item.subtitle}
                      </p>
                    )}
                    <p className="text-sm leading-7 text-[#5A4673] dark:text-[#D9C7EE]">
                      {item.summary}
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onOpenNews(item)}
                      className="px-4 py-2 rounded-xl bg-[#EDE2F8] dark:bg-[#2F2142] hover:bg-[#DCC5F2] dark:hover:bg-[#3F2D57] text-[#68418D] dark:text-[#F6F1FC] text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>مشاهده کامل</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 5: Featured Gallery */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
              گالری منتخب مدرسه
            </h2>
            <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE] mt-1">
              گوشه‌ای از فضاها و مراسم‌های دبیرستان دخترانه سادات
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="text-sm font-semibold text-[#68418D] dark:text-[#DCC5F2] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>مشاهده همه تصاویر</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {gallery.slice(0, 3).map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenGalleryImage(idx)}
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
              <div className="p-4 space-y-1">
                <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">{item.category}</p>
                <h3 className="text-sm font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
                  {item.title}
                </h3>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 6: Educational & Cultural Activities */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
            رویکرد آموزشی، فرهنگی و تربیتی
          </h2>
          <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE] mt-1">
            ستون‌های اصلی فعالیت در دبیرستان دخترانه سادات
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activities.map((act) => (
            <div
              key={act.title}
              className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-[#FAF6FE] dark:bg-[#1E1629] p-6 space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#2F2142] border border-[#DCC5F2] dark:border-[#68418D]/50 text-[#68418D] dark:text-[#DCC5F2] flex items-center justify-center">
                {act.icon}
              </div>
              <h3 className="text-base font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
                {act.title}
              </h3>
              <p className="text-sm leading-7 text-[#5A4673] dark:text-[#D9C7EE]">
                {act.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
