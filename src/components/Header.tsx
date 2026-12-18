import React from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { AuthUser, PageRoute } from '../types';
import { SchoolEmblem } from './FloralDecor';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  currentUser: AuthUser | null;
}

const NAV_ITEMS: { id: PageRoute; label: string; prominent?: boolean }[] = [
  { id: 'home', label: 'صفحه اصلی' },
  { id: 'gallery', label: 'گالری تصاویر' },
  { id: 'achievements', label: 'افتخارات' },
  { id: 'news', label: 'اخبار و اطلاعیه‌ها' },
  { id: 'about', label: 'درباره مدرسه' },
  { id: 'address', label: 'آدرس مدرسه' },
  { id: 'registration', label: 'ثبت‌نام', prominent: true },
  { id: 'student-portal', label: 'پنل دانش‌آموزی', prominent: true },
];

export function Header({
  currentPage,
  onNavigate,
  isDark,
  onToggleTheme,
  currentUser,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleSelect = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#191124]/90 backdrop-blur-md border-b border-[#DCC5F2]/60 dark:border-[#68418D]/40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 text-right shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B72C5] rounded-lg px-1 py-1"
        >
          <SchoolEmblem className="w-9 h-9 shrink-0" />
          <span className="text-base sm:text-lg font-bold text-[#4A2B68] dark:text-[#EDE2F8] whitespace-nowrap">
            دبیرستان دخترانه سادات
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1.5" aria-label="منوی اصلی">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            if (item.id === 'student-portal') {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                    isActive
                      ? 'bg-[#68418D] text-white shadow-sm'
                      : 'bg-[#9B72C5] hover:bg-[#68418D] text-white shadow-sm'
                  }`}
                >
                  {currentUser?.role === 'student' ? 'داشبورد دانش‌آموز' : item.label}
                </button>
              );
            }
            if (item.id === 'registration') {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-all duration-150 ${
                    isActive
                      ? 'bg-[#EDE2F8] dark:bg-[#3A2754] text-[#68418D] dark:text-white border-[#9B72C5]'
                      : 'bg-[#F8E5EF]/80 dark:bg-[#2B1D3B] text-[#68418D] dark:text-[#EDE2F8] border-[#DCC5F2] dark:border-[#68418D]/60 hover:bg-[#EDE2F8] dark:hover:bg-[#3A2754]'
                  }`}
                >
                  {item.label}
                </button>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#68418D] dark:text-white bg-[#EDE2F8]/80 dark:bg-[#2F2142] font-semibold'
                    : 'text-[#4C3966] dark:text-[#D9C7EE] hover:text-[#68418D] dark:hover:text-white hover:bg-[#EDE2F8]/50 dark:hover:bg-[#281B38]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => handleSelect('admin-portal')}
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#2E1E44] dark:bg-[#DCC5F2] text-white dark:text-[#1D122A] whitespace-nowrap shrink-0"
            >
              پنل مدیریت
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            title={isDark ? 'حالت روشن' : 'حالت تاریک'}
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-[#68418D] dark:text-[#EDE2F8] hover:bg-[#EDE2F8] dark:hover:bg-[#342449] transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منوی اصلی'}
            aria-expanded={mobileOpen}
            className="xl:hidden w-10 h-10 inline-flex items-center justify-center rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-[#68418D] dark:text-[#EDE2F8]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#DCC5F2]/60 dark:border-[#68418D]/40 bg-white dark:bg-[#191124] px-4 py-4">
          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-2" aria-label="منوی موبایل">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full text-right px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    item.id === 'student-portal'
                      ? 'bg-[#9B72C5] text-white font-semibold'
                      : item.id === 'registration'
                        ? 'bg-[#F8E5EF] dark:bg-[#2E1E3F] text-[#68418D] dark:text-[#EDE2F8] font-semibold border border-[#DCC5F2] dark:border-[#68418D]/50'
                        : isActive
                          ? 'bg-[#EDE2F8] dark:bg-[#2F2142] text-[#68418D] dark:text-white font-semibold'
                          : 'text-[#4C3966] dark:text-[#D9C7EE] hover:bg-[#EDE2F8]/60 dark:hover:bg-[#251A34]'
                  }`}
                >
                  {item.id === 'student-portal' && currentUser?.role === 'student'
                    ? 'داشبورد دانش‌آموز'
                    : item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect('admin-portal')}
              className="w-full text-right px-4 py-3 rounded-xl text-sm font-medium border border-[#DCC5F2] dark:border-[#68418D]/50 text-[#68418D] dark:text-[#DCC5F2] hover:bg-[#EDE2F8]/50 dark:hover:bg-[#251A34]"
            >
              پنل مدیریت مدرسه
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
