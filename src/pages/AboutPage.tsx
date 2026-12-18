import React from 'react';
import { ArrowRight, BookOpen, Building2, Compass, HeartHandshake, Users } from 'lucide-react';
import type { PageRoute, SchoolAboutSettings } from '../types';
import { FloralCorner } from '../components/FloralDecor';

interface AboutPageProps {
  about: SchoolAboutSettings;
  onNavigate: (page: PageRoute) => void;
}

export function AboutPage({ about, onNavigate }: AboutPageProps) {
  const sections: {
    key: keyof SchoolAboutSettings;
    title: string;
    icon: React.ReactNode;
  }[] = [
    { key: 'management', title: 'معرفی مدیریت مدرسه', icon: <Users className="w-5 h-5" /> },
    { key: 'educationalGoals', title: 'اهداف آموزشی و تربیتی', icon: <Compass className="w-5 h-5" /> },
    { key: 'culturalActivities', title: 'فعالیت‌های فرهنگی', icon: <HeartHandshake className="w-5 h-5" /> },
    { key: 'facilities', title: 'امکانات مدرسه', icon: <Building2 className="w-5 h-5" /> },
    { key: 'staff', title: 'معرفی کادر آموزشی', icon: <BookOpen className="w-5 h-5" /> },
  ];

  return (
    <div className="space-y-10 pb-8">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#68418D] dark:text-[#DCC5F2] hover:underline"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به صفحه اصلی</span>
        </button>
      </div>

      {/* Main Intro Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 sm:p-10 shadow-sm space-y-6">
        <FloralCorner position="top-left" className="absolute top-0 left-0 w-36 h-36 opacity-70" />
        <div className="relative z-10 space-y-4 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4A2B68] dark:text-white">
            درباره دبیرستان دخترانه سادات
          </h1>
          <p className="text-base leading-8 text-[#5A4673] dark:text-[#D9C7EE]">
            دبیرستان دخترانه سادات در سال تحصیلی ۱۴۰۵–۱۴۰۶ افتتاح گردیده است. این مجموعه با هدف فراهم کردن محیطی مناسب برای آموزش، یادگیری، رشد علمی و پرورش استعدادهای دانش‌آموزان فعالیت خود را آغاز کرده است.
          </p>
        </div>

        <dl className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#DCC5F2]/60 dark:border-[#68418D]/30">
          <div className="rounded-2xl bg-[#F8F3FD] dark:bg-[#261B36] p-4">
            <dt className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">نام مدرسه</dt>
            <dd className="text-sm font-bold text-[#4A2B68] dark:text-white mt-1">
              دبیرستان دخترانه سادات
            </dd>
          </div>
          <div className="rounded-2xl bg-[#F8F3FD] dark:bg-[#261B36] p-4">
            <dt className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">دوره تحصیلی</dt>
            <dd className="text-sm font-bold text-[#4A2B68] dark:text-white mt-1">دوره اول</dd>
          </div>
          <div className="rounded-2xl bg-[#F8F3FD] dark:bg-[#261B36] p-4">
            <dt className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">سال افتتاح</dt>
            <dd className="text-sm font-bold text-[#4A2B68] dark:text-white mt-1">
              سال تحصیلی ۱۴۰۵–۱۴۰۶
            </dd>
          </div>
          <div className="rounded-2xl bg-[#F8F3FD] dark:bg-[#261B36] p-4">
            <dt className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">شهر</dt>
            <dd className="text-sm font-bold text-[#4A2B68] dark:text-white mt-1">اصفهان</dd>
          </div>
        </dl>
      </section>

      {/* Expandable School Profile Sections (Admin-editable, zero fake info) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sections.map((sec) => {
          const content = about[sec.key]?.trim();
          return (
            <div
              key={sec.key}
              className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EDE2F8] dark:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2] flex items-center justify-center shrink-0">
                  {sec.icon}
                </div>
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
                  {sec.title}
                </h2>
              </div>
              {content ? (
                <p className="text-sm leading-7 text-[#5A4673] dark:text-[#D9C7EE] whitespace-pre-line">
                  {content}
                </p>
              ) : (
                <p className="text-sm text-[#8671A3] dark:text-[#9E8AB8]">
                  اطلاعات این بخش پس از تکمیل توسط مدیریت مدرسه در همین قسمت نمایش داده خواهد شد.
                </p>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
