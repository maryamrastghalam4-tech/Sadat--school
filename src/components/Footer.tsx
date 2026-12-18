import React from 'react';
import { MapPin, ShieldCheck } from 'lucide-react';
import type { PageRoute } from '../types';
import { SchoolEmblem } from './FloralDecor';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-[#F5EFFB] dark:bg-[#191124] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* School Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <SchoolEmblem className="w-10 h-10 shrink-0" />
              <div>
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
                  دبیرستان دخترانه سادات
                </h2>
                <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                  دوره اول متوسطه · سال تأسیس ۱۴۰۵–۱۴۰۶
                </p>
              </div>
            </div>
            <p className="text-sm leading-7 text-[#5A4673] dark:text-[#C9B8DE] max-w-sm">
              محیطی امن، آرام و پویا برای یادگیری، شکوفایی استعدادها، پرورش اندیشه و ساختن آینده‌ای روشن.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-[#4A2B68] dark:text-[#F6F1FC] mb-4">
              دسترسی سریع
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-[#5A4673] dark:text-[#C9B8DE] hover:text-[#68418D] dark:hover:text-white transition-colors"
                >
                  صفحه اصلی
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="text-[#5A4673] dark:text-[#C9B8DE] hover:text-[#68418D] dark:hover:text-white transition-colors"
                >
                  درباره مدرسه
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="text-[#5A4673] dark:text-[#C9B8DE] hover:text-[#68418D] dark:hover:text-white transition-colors"
                >
                  اخبار و اطلاعیه‌ها
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="text-[#5A4673] dark:text-[#C9B8DE] hover:text-[#68418D] dark:hover:text-white transition-colors"
                >
                  گالری تصاویر
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('registration')}
                  className="text-[#5A4673] dark:text-[#C9B8DE] hover:text-[#68418D] dark:hover:text-white transition-colors"
                >
                  ثبت‌نام
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('student-portal')}
                  className="text-[#5A4673] dark:text-[#C9B8DE] hover:text-[#68418D] dark:hover:text-white transition-colors"
                >
                  پنل دانش‌آموزی
                </button>
              </li>
            </ul>
          </div>

          {/* Address & Admin Link */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
              نشانی و دسترسی مدیریت
            </h3>
            <div className="flex items-center gap-2 text-sm text-[#5A4673] dark:text-[#C9B8DE]">
              <MapPin className="w-4 h-4 text-[#9B72C5] shrink-0" />
              <span>استان و شهر: اصفهان</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin-portal')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-[#DCC5F2] dark:border-[#68418D]/60 bg-white dark:bg-[#231932] text-[#68418D] dark:text-[#EDE2F8] hover:bg-[#EDE2F8] dark:hover:bg-[#312247] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>ورود به پنل مدیریت مدرسه</span>
            </button>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#DCC5F2]/60 dark:border-[#68418D]/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E568C] dark:text-[#B9A4D3]">
          <p>
            تمامی حقوق مادی و معنوی این سامانه متعلق به دبیرستان دخترانه سادات (دوره اول) اصفهان است.
          </p>
          <p>سال تحصیلی ۱۴۰۵–۱۴۰۶</p>
        </div>
      </div>
    </footer>
  );
}
