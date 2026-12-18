import React from 'react';
import {
  AlertCircle,
  Award,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  Images,
  LogOut,
  MessageSquare,
  Newspaper,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AdminOverviewData, AuthSetupState, AuthUser } from '../types';
import { api, setAuthToken } from '../services/api';
import {
  AdminGradesTab,
  AdminHomeworkTab,
  AdminSchedulesTab,
  AdminStudentsTab,
} from '../components/admin/AdminAcademicTabs';
import {
  AdminAchievementsTab,
  AdminGalleryTab,
  AdminNewsTab,
  AdminRegistrationsTab,
  AdminSettingsTab,
  AdminVisitsTab,
} from '../components/admin/AdminPublicTabs';
import { FloralCorner } from '../components/FloralDecor';

interface AdminPortalPageProps {
  currentUser: AuthUser | null;
  authStatus: AuthSetupState;
  onLoginSuccess: (user: AuthUser) => void;
  onLogoutToHome: () => void;
  onPublicDataChanged: () => Promise<void>;
}

type AdminTab =
  | 'students'
  | 'homework'
  | 'schedules'
  | 'grades'
  | 'visits'
  | 'registrations'
  | 'news'
  | 'gallery'
  | 'achievements'
  | 'settings';

export function AdminPortalPage({
  currentUser,
  authStatus,
  onLoginSuccess,
  onLogoutToHome,
  onPublicDataChanged,
}: AdminPortalPageProps) {
  // First-run setup form
  const [setupFullName, setSetupFullName] = React.useState('');
  const [setupUsername, setSetupUsername] = React.useState('');
  const [setupPassword, setSetupPassword] = React.useState('');

  // Login form
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [authLoading, setAuthLoading] = React.useState(false);
  const [authError, setAuthError] = React.useState('');

  // Admin Overview State
  const [activeTab, setActiveTab] = React.useState<AdminTab>('students');
  const [overview, setOverview] = React.useState<AdminOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = React.useState(false);
  const [toast, setToast] = React.useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const isAdmin = currentUser?.role === 'admin';
  const needsFirstRunSetup = !authStatus.hasAdmin && !authStatus.hasEnvPasscode;

  const notify = React.useCallback((type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
  }, []);

  const loadOverview = React.useCallback(async () => {
    setLoadingOverview(true);
    try {
      const data = await api.getAdminOverview();
      setOverview(data);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'خطا در دریافت اطلاعات پنل مدیریت.');
    } finally {
      setLoadingOverview(false);
    }
  }, [notify]);

  const handleReloadAll = React.useCallback(async () => {
    await Promise.all([loadOverview(), onPublicDataChanged()]);
  }, [loadOverview, onPublicDataChanged]);

  React.useEffect(() => {
    if (isAdmin) {
      loadOverview();
    } else {
      setOverview(null);
    }
  }, [isAdmin, loadOverview]);

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.adminSetup({
        fullName: setupFullName.trim(),
        username: setupUsername.trim(),
        password: setupPassword,
      });
      setAuthToken(res.token);
      setSetupPassword('');
      onLoginSuccess(res.user);
      await onPublicDataChanged();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'خطا در راه‌اندازی حساب مدیریت.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.adminLogin({
        username: username.trim(),
        password,
      });
      setAuthToken(res.token);
      setPassword('');
      onLoginSuccess(res.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'خطا در ورود به پنل مدیریت.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors on logout
    }
    setAuthToken(null);
    setOverview(null);
    onLogoutToHome();
  };

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/50 bg-white dark:bg-[#1E1629] p-6 sm:p-8 shadow-sm space-y-6">
          <FloralCorner position="top-left" className="absolute top-0 left-0 w-32 h-32 opacity-60" />

          <div className="relative z-10 text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EDE2F8] dark:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#4A2B68] dark:text-white">
              {needsFirstRunSetup
                ? 'راه‌اندازی اولیه حساب مدیریت مدرسه'
                : 'ورود به پنل مدیریت مدرسه'}
            </h1>
            <p className="text-xs sm:text-sm text-[#6E568C] dark:text-[#C9B8DE] leading-6">
              {needsFirstRunSetup
                ? 'برای نخستین ورود، نام و اطلاعات حساب مدیریت مدرسه را تعیین کنید. این فرم پس از ایجاد حساب قفل می‌شود.'
                : 'این بخش مستقل از پنل دانش‌آموزی بوده و صرفاً برای مدیران مجاز دبیرستان دخترانه سادات است.'}
            </p>
          </div>

          {authError && (
            <div className="relative z-10 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 p-3.5 flex items-start gap-2 text-sm text-red-700 dark:text-red-200">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {needsFirstRunSetup ? (
            <form onSubmit={handleFirstRunSetup} className="relative z-10 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">نام و نام خانوادگی مدیر</label>
                <input
                  type="text"
                  required
                  value={setupFullName}
                  onChange={(e) => setSetupFullName(e.target.value)}
                  placeholder="مثال: سرکار خانم ..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">نام کاربری یا ایمیل (انگلیسی)</label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={setupUsername}
                  onChange={(e) => setSetupUsername(e.target.value)}
                  placeholder="admin@sadat.school"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">رمز عبور مدیریت (حداقل ۸ کاراکتر)</label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  minLength={8}
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-2xl bg-[#68418D] hover:bg-[#553277] text-white text-sm font-semibold"
              >
                {authLoading ? 'در حال ثبت...' : 'ایجاد حساب مدیریت و ورود'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="relative z-10 space-y-4">
              {!authStatus.hasEnvPasscode && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium">نام کاربری یا ایمیل</label>
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">رمز عبور مدیریت</label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-2xl bg-[#68418D] hover:bg-[#553277] text-white text-sm font-semibold"
              >
                {authLoading ? 'در حال بررسی...' : 'ورود به پنل مدیریت'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'students', label: 'دانش‌آموزان', icon: <Users className="w-4 h-4" /> },
    { id: 'homework', label: 'تکالیف', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'schedules', label: 'برنامه هفتگی', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'grades', label: 'کارنامه و نمرات', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'visits', label: 'مراجعه اولیا', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'registrations', label: 'ثبت‌نام‌ها', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'news', label: 'اخبار و اطلاعیه‌ها', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'gallery', label: 'گالری تصاویر', icon: <Images className="w-4 h-4" /> },
    { id: 'achievements', label: 'افتخارات', icon: <Award className="w-4 h-4" /> },
    { id: 'settings', label: 'درباره و نشانی', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-10">
      <div className="rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/50 bg-gradient-to-l from-[#EDE2F8] via-white to-[#F8E5EF] dark:from-[#261A36] dark:via-[#1E1629] dark:to-[#2B1B36] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#68418D] dark:text-[#DCC5F2]">
            پنل مدیریت دبیرستان دخترانه سادات
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#3B2154] dark:text-white mt-0.5">
            خوش آمدید، {currentUser.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="self-start sm:self-center px-4 py-2.5 rounded-xl border border-red-300 dark:border-red-700/60 bg-white dark:bg-[#2A1724] text-red-700 dark:text-red-200 text-xs font-semibold inline-flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>خروج از پنل مدیریت</span>
        </button>
      </div>

      {toast && (
        <div
          className={`rounded-2xl p-4 flex items-center justify-between gap-3 text-sm border ${
            toast.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.msg}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="text-xs underline">
            بستن
          </button>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCC5F2]/70 dark:border-[#68418D]/40 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#68418D] text-white'
                : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/80 dark:border-[#68418D]/40 text-[#5A4673] dark:text-[#D9C7EE] hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {loadingOverview || !overview ? (
        <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-12 text-center text-sm text-[#6E568C]">
          در حال بارگذاری اطلاعات مدیریتی...
        </div>
      ) : (
        <>
          {activeTab === 'students' && (
            <AdminStudentsTab
              students={overview.students}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'homework' && (
            <AdminHomeworkTab
              homework={overview.homework}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'schedules' && (
            <AdminSchedulesTab
              schedules={overview.weeklySchedules}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'grades' && (
            <AdminGradesTab
              students={overview.students}
              grades={overview.grades}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'visits' && (
            <AdminVisitsTab
              visits={overview.parentVisits}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'registrations' && (
            <AdminRegistrationsTab
              registrations={overview.registrations}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'news' && (
            <AdminNewsTab
              news={overview.news}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'gallery' && (
            <AdminGalleryTab
              gallery={overview.gallery}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'achievements' && (
            <AdminAchievementsTab
              achievements={overview.achievements}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
          {activeTab === 'settings' && (
            <AdminSettingsTab
              about={overview.settings.about}
              contact={overview.settings.contact}
              onReload={handleReloadAll}
              onNotify={notify}
            />
          )}
        </>
      )}
    </div>
  );
}
