import React from 'react';
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  FileSpreadsheet,
  LogIn,
  LogOut,
  MessageSquarePlus,
  TrendingUp,
} from 'lucide-react';
import type {
  AuthUser,
  GradeLevel,
  GradeRecord,
  HomeworkStatus,
  PageRoute,
  StudentDashboardData,
  Weekday,
} from '../types';
import { api, setAuthToken } from '../services/api';
import {
  formatJalaliShort,
  formatJalaliToday,
  formatScore,
  isValidIranMobile,
  toEnglishDigits,
  toPersianDigits,
} from '../utils/persian';
import { FloralCorner } from '../components/FloralDecor';

interface StudentPortalPageProps {
  currentUser: AuthUser | null;
  onLoginSuccess: (user: AuthUser) => void;
  onLogoutToHome: () => void;
  onNavigate: (page: PageRoute) => void;
}

type StudentTab = 'homework' | 'schedule' | 'report-card' | 'parent-visit' | 'analytics';

const WEEKDAYS: Weekday[] = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'];

const SCHEDULE_COLOR_CLASSES: Record<string, string> = {
  lavender:
    'bg-[#EDE2F8] dark:bg-[#2F2142] border-[#DCC5F2] dark:border-[#68418D]/50 text-[#4A2B68] dark:text-[#F6F1FC]',
  pink: 'bg-[#F8E5EF] dark:bg-[#3A2034] border-[#ECC8DB] dark:border-[#8D416E]/50 text-[#5C2344] dark:text-[#FCEAF4]',
  lilac:
    'bg-[#E5D4F6] dark:bg-[#281E3D] border-[#C9AEEB] dark:border-[#7853A8]/50 text-[#3F245C] dark:text-[#EFE4FA]',
  mint: 'bg-[#E6F4EF] dark:bg-[#19322C] border-[#BFE2D5] dark:border-[#2E6B5B]/50 text-[#1D4D3F] dark:text-[#DCF5EC]',
  sky: 'bg-[#E8F1FA] dark:bg-[#1A293B] border-[#C5DAF0] dark:border-[#395B82]/50 text-[#1F3D5E] dark:text-[#E1EFFD]',
};

function getScoreStatusLabel(score: number): { label: string; colorClass: string } {
  if (score >= 17) {
    return {
      label: 'بسیار خوب (برتر)',
      colorClass: 'text-emerald-700 dark:text-emerald-300',
    };
  }
  if (score >= 14) {
    return {
      label: 'خوب',
      colorClass: 'text-[#68418D] dark:text-[#DCC5F2]',
    };
  }
  if (score >= 10) {
    return {
      label: 'قابل قبول',
      colorClass: 'text-amber-700 dark:text-amber-300',
    };
  }
  return {
    label: 'نیازمند تلاش بیشتر',
    colorClass: 'text-red-700 dark:text-red-300',
  };
}

export function StudentPortalPage({
  currentUser,
  onLoginSuccess,
  onLogoutToHome,
  onNavigate,
}: StudentPortalPageProps) {
  // Login Form State
  const [fullName, setFullName] = React.useState('');
  const [gradeLevel, setGradeLevel] = React.useState<GradeLevel>('هفتم');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [loginLoading, setLoginLoading] = React.useState(false);
  const [loginError, setLoginError] = React.useState('');
  const [loginSuccess, setLoginSuccess] = React.useState('');

  // Dashboard State
  const [activeTab, setActiveTab] = React.useState<StudentTab>('homework');
  const [dashboard, setDashboard] = React.useState<StudentDashboardData | null>(null);
  const [loadingDash, setLoadingDash] = React.useState(false);
  const [dashError, setDashError] = React.useState('');

  // Filters & Sub-forms
  const [hwStatusFilter, setHwStatusFilter] = React.useState<'همه' | HomeworkStatus>('همه');
  const [selectedDay, setSelectedDay] = React.useState<'همه' | Weekday>('همه');
  const [selectedTerm, setSelectedTerm] = React.useState<string>('همه');

  // Parent Visit Form
  const [parentName, setParentName] = React.useState('');
  const [preferredDate, setPreferredDate] = React.useState('');
  const [visitTopic, setVisitTopic] = React.useState('');
  const [visitDesc, setVisitDesc] = React.useState('');
  const [visitSubmitting, setVisitSubmitting] = React.useState(false);
  const [visitFeedback, setVisitFeedback] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isStudentAuthenticated = currentUser?.role === 'student';

  const loadDashboard = React.useCallback(async () => {
    setLoadingDash(true);
    setDashError('');
    try {
      const data = await api.getStudentDashboard();
      setDashboard(data);
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'خطا در دریافت اطلاعات داشبورد.');
    } finally {
      setLoadingDash(false);
    }
  }, []);

  React.useEffect(() => {
    if (isStudentAuthenticated) {
      loadDashboard();
    } else {
      setDashboard(null);
    }
  }, [isStudentAuthenticated, loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccess('');

    if (fullName.trim().length < 3) {
      setLoginError('لطفاً نام و نام خانوادگی دانش‌آموز را کامل وارد کنید.');
      return;
    }
    const cleanPhone = toEnglishDigits(phone).replace(/\s+/g, '');
    if (!isValidIranMobile(cleanPhone)) {
      setLoginError('شماره تلفن همراه باید با ۰۹ شروع شود و ۱۱ رقم باشد.');
      return;
    }
    if (password.length < 4) {
      setLoginError('رمز عبور باید حداقل ۴ کاراکتر باشد.');
      return;
    }

    setLoginLoading(true);
    try {
      const res = await api.studentLogin({
        fullName: fullName.trim(),
        gradeLevel,
        phone: cleanPhone,
        password,
      });
      setAuthToken(res.token);
      setLoginSuccess('ورود با موفقیت انجام شد. در حال انتقال به داشبورد...');
      setPassword('');
      onLoginSuccess(res.user);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'خطا در ورود به پنل دانش‌آموزی.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors during logout; still clear client state securely
    }
    setAuthToken(null);
    setDashboard(null);
    setFullName('');
    setPhone('');
    setPassword('');
    onLogoutToHome();
  };

  const handleHomeworkStatusChange = async (homeworkId: string, status: HomeworkStatus) => {
    if (!dashboard) return;
    try {
      await api.updateHomeworkStatus(homeworkId, status);
      setDashboard((prev) =>
        prev
          ? {
              ...prev,
              homework: prev.homework.map((hw) =>
                hw.id === homeworkId ? { ...hw, submissionStatus: status } : hw,
              ),
            }
          : prev,
      );
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'خطا در تغییر وضعیت تکلیف.');
    }
  };

  const handleSubmitVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVisitFeedback(null);
    if (parentName.trim().length < 3 || preferredDate.trim().length < 3 || visitTopic.trim().length < 3) {
      setVisitFeedback({
        type: 'err',
        text: 'لطفاً نام ولی، تاریخ پیشنهادی و موضوع مراجعه را وارد کنید.',
      });
      return;
    }
    setVisitSubmitting(true);
    try {
      const created = await api.createParentVisit({
        parentName: parentName.trim(),
        preferredDate: preferredDate.trim(),
        topic: visitTopic.trim(),
        description: visitDesc.trim(),
      });
      setDashboard((prev) =>
        prev ? { ...prev, parentVisits: [created, ...prev.parentVisits] } : prev,
      );
      setParentName('');
      setPreferredDate('');
      setVisitTopic('');
      setVisitDesc('');
      setVisitFeedback({
        type: 'ok',
        text: 'درخواست ملاقات شما با موفقیت ثبت شد و برای بررسی به مدیریت مدرسه ارسال گردید.',
      });
    } catch (err) {
      setVisitFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'خطا در ثبت درخواست ملاقات.',
      });
    } finally {
      setVisitSubmitting(false);
    }
  };

  // ==================== LOGIN SCREEN ====================
  if (!isStudentAuthenticated) {
    return (
      <div className="max-w-lg mx-auto py-6 sm:py-10 space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/50 bg-white dark:bg-[#1E1629] p-6 sm:p-8 shadow-sm space-y-6">
          <FloralCorner position="top-left" className="absolute top-0 left-0 w-32 h-32 opacity-60" />

          <div className="relative z-10 space-y-2 text-center">
            <h1 className="text-2xl font-extrabold text-[#4A2B68] dark:text-white">
              ورود به پنل دانش‌آموزی سادات
            </h1>
            <p className="text-sm text-[#6E568C] dark:text-[#C9B8DE]">
              برای مشاهده تکالیف، برنامه هفتگی، کارنامه و پیشرفت تحصیلی وارد شوید.
            </p>
          </div>

          <form onSubmit={handleLogin} className="relative z-10 space-y-4">
            {loginError && (
              <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 p-3.5 flex items-start gap-2 text-sm text-red-700 dark:text-red-200">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            {loginSuccess && (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 p-3.5 flex items-start gap-2 text-sm text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{loginSuccess}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="stu-fullname" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                نام و نام خانوادگی دانش‌آموز
              </label>
              <input
                id="stu-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="نام و نام خانوادگی ثبت‌شده در مدرسه"
                className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="stu-grade" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                انتخاب پایه تحصیلی
              </label>
              <select
                id="stu-grade"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
              >
                <option value="هفتم">پایه هفتم</option>
                <option value="هشتم">پایه هشتم</option>
                <option value="نهم">پایه نهم</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="stu-phone" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                شماره تلفن همراه
              </label>
              <input
                id="stu-phone"
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09130000000"
                className="w-full px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="stu-password" className="block text-sm font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                رمز عبور
              </label>
              <div className="relative">
                <input
                  id="stu-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left text-[#2A1D3D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6E568C] dark:text-[#C9B8DE] hover:text-[#4A2B68] dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-2xl bg-[#68418D] hover:bg-[#553277] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{loginLoading ? 'در حال بررسی اطلاعات...' : 'ورود به پنل دانش‌آموزی'}</span>
            </button>
          </form>

          <div className="relative z-10 pt-4 border-t border-[#EDE2F8] dark:border-[#68418D]/30 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E568C] dark:text-[#C9B8DE]">
            <span>حساب کاربری دانش‌آموزان توسط مدیریت مدرسه ایجاد می‌شود.</span>
            <button
              type="button"
              onClick={() => onNavigate('admin-portal')}
              className="font-semibold text-[#68418D] dark:text-[#DCC5F2] hover:underline"
            >
              ورود مدیر مدرسه
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED DASHBOARD ====================
  const terms = dashboard
    ? Array.from(new Set(dashboard.grades.map((g) => g.term)))
    : [];

  const visibleGrades: GradeRecord[] = dashboard
    ? dashboard.grades.filter((g) => selectedTerm === 'همه' || g.term === selectedTerm)
    : [];

  const overallGpa =
    visibleGrades.length > 0
      ? visibleGrades.reduce((sum, g) => sum + g.totalScore, 0) / visibleGrades.length
      : null;

  const filteredHomework = dashboard
    ? dashboard.homework.filter(
        (hw) => hwStatusFilter === 'همه' || (hw.submissionStatus ?? 'انجام نشده') === hwStatusFilter,
      )
    : [];

  // Analytics computed strictly from real grades
  const subjectAverages = React.useMemo(() => {
    if (!dashboard || dashboard.grades.length === 0) return [];
    const map = new Map<string, { sum: number; count: number }>();
    for (const g of dashboard.grades) {
      const curr = map.get(g.subject) ?? { sum: 0, count: 0 };
      curr.sum += g.totalScore;
      curr.count += 1;
      map.set(g.subject, curr);
    }
    return Array.from(map.entries())
      .map(([subject, val]) => ({
        subject,
        avg: Math.round((val.sum / val.count) * 100) / 100,
      }))
      .sort((a, b) => b.avg - a.avg);
  }, [dashboard]);

  const termAverages = React.useMemo(() => {
    if (!dashboard || dashboard.grades.length === 0) return [];
    const map = new Map<string, { sum: number; count: number }>();
    for (const g of dashboard.grades) {
      const curr = map.get(g.term) ?? { sum: 0, count: 0 };
      curr.sum += g.totalScore;
      curr.count += 1;
      map.set(g.term, curr);
    }
    return Array.from(map.entries()).map(([term, val]) => ({
      term,
      avg: Math.round((val.sum / val.count) * 100) / 100,
    }));
  }, [dashboard]);

  const tabs: { id: StudentTab; label: string; icon: React.ReactNode }[] = [
    { id: 'homework', label: 'تکالیف', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'schedule', label: 'برنامه هفتگی', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'report-card', label: 'کارنامه', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'parent-visit', label: 'مراجعه اولیا', icon: <MessageSquarePlus className="w-4 h-4" /> },
    { id: 'analytics', label: 'پیشرفت تحصیلی', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Top Student Banner */}
      <section className="rounded-3xl border border-[#DCC5F2]/80 dark:border-[#68418D]/50 bg-gradient-to-l from-[#EDE2F8] via-white to-[#F8E5EF] dark:from-[#261A36] dark:via-[#1E1629] dark:to-[#2B1B36] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#68418D] dark:text-[#DCC5F2]">
              {formatJalaliToday()}
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#3B2154] dark:text-white">
              خوش آمدی، {currentUser.name}
            </h1>
            <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE]">
              دانش‌آموز پایه {currentUser.gradeLevel} · دبیرستان دخترانه سادات
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="self-start md:self-center px-5 py-2.5 rounded-2xl border border-red-300 dark:border-red-700/60 bg-white dark:bg-[#2A1724] hover:bg-red-50 dark:hover:bg-red-950/50 text-red-700 dark:text-red-200 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج از پنل</span>
          </button>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#DCC5F2]/70 dark:border-[#68418D]/40 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#68418D] text-white shadow-sm'
                : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/80 dark:border-[#68418D]/40 text-[#5A4673] dark:text-[#D9C7EE] hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {loadingDash ? (
        <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-12 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
          در حال بارگذاری اطلاعات پنل دانش‌آموزی...
        </div>
      ) : dashError ? (
        <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 p-5 text-sm text-red-700 dark:text-red-200">
          {dashError}
        </div>
      ) : dashboard ? (
        <>
          {/* TAB 1: HOMEWORK */}
          {activeTab === 'homework' && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-white">
                  تکالیف پایه {dashboard.student.gradeLevel}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {(['همه', 'انجام نشده', 'در حال انجام', 'تکمیل شده'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setHwStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        hwStatusFilter === st
                          ? 'bg-[#9B72C5] text-white'
                          : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/70 dark:border-[#68418D]/40 text-[#5A4673] dark:text-[#D9C7EE]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHomework.length === 0 ? (
                <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center space-y-2">
                  <BookOpen className="w-8 h-8 mx-auto text-[#9B72C5]" />
                  <p className="text-sm font-semibold text-[#4A2B68] dark:text-[#F6F1FC]">
                    در حال حاضر تکلیفی در این بخش ثبت نشده است.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredHomework.map((hw) => {
                    const status = hw.submissionStatus ?? 'انجام نشده';
                    return (
                      <div
                        key={hw.id}
                        className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-[#9B72C5] dark:text-[#DCC5F2]">
                              درس {hw.subject}
                              {hw.teacherName ? ` · دبیر: ${hw.teacherName}` : ''}
                            </p>
                            <h3 className="text-base font-bold text-[#3B2154] dark:text-white mt-0.5">
                              {hw.title}
                            </h3>
                          </div>
                          <select
                            aria-label={`وضعیت تکلیف ${hw.title}`}
                            value={status}
                            onChange={(e) =>
                              handleHomeworkStatusChange(hw.id, e.target.value as HomeworkStatus)
                            }
                            className="px-3 py-1.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/60 bg-[#FAF6FE] dark:bg-[#271C38] text-xs font-semibold text-[#4A2B68] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9B72C5]"
                          >
                            <option value="انجام نشده">انجام نشده</option>
                            <option value="در حال انجام">در حال انجام</option>
                            <option value="تکمیل شده">تکمیل شده</option>
                          </select>
                        </div>

                        <p className="text-sm leading-7 text-[#5A4673] dark:text-[#D9C7EE]">
                          {hw.description}
                        </p>

                        <div className="pt-2 border-t border-[#EDE2F8] dark:border-[#68418D]/30 flex flex-wrap items-center gap-4 text-xs text-[#6E568C] dark:text-[#C9B8DE] tabular-nums">
                          <span>تاریخ ثبت: {toPersianDigits(hw.assignedDate)}</span>
                          <span>مهلت تحویل: {toPersianDigits(hw.dueDate)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* TAB 2: WEEKLY SCHEDULE */}
          {activeTab === 'schedule' && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-white">
                  برنامه هفتگی پایه {dashboard.student.gradeLevel}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedDay('همه')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      selectedDay === 'همه'
                        ? 'bg-[#68418D] text-white'
                        : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/70 dark:border-[#68418D]/40 text-[#5A4673] dark:text-[#D9C7EE]'
                    }`}
                  >
                    همه روزها
                  </button>
                  {WEEKDAYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                        selectedDay === day
                          ? 'bg-[#68418D] text-white'
                          : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/70 dark:border-[#68418D]/40 text-[#5A4673] dark:text-[#D9C7EE]'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {dashboard.weeklySchedules.length === 0 ? (
                <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center space-y-2">
                  <CalendarDays className="w-8 h-8 mx-auto text-[#9B72C5]" />
                  <p className="text-sm font-semibold text-[#4A2B68] dark:text-[#F6F1FC]">
                    برنامه هفتگی رسمی هنوز توسط مدیریت مدرسه ثبت نشده است.
                  </p>
                  <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                    پس از ثبت برنامه در پنل مدیریت، کلاس‌های هر روز در اینجا نمایش داده می‌شوند.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {WEEKDAYS.filter((day) => selectedDay === 'همه' || selectedDay === day).map((day) => {
                    const dayClasses = dashboard.weeklySchedules.filter((s) => s.dayOfWeek === day);
                    return (
                      <div
                        key={day}
                        className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3"
                      >
                        <h3 className="text-base font-bold text-[#4A2B68] dark:text-[#F6F1FC]">
                          {day}
                        </h3>
                        {dayClasses.length === 0 ? (
                          <p className="text-xs text-[#8671A3] dark:text-[#9E8AB8]">
                            کلاسی برای این روز ثبت نشده است.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {dayClasses.map((slot) => (
                              <div
                                key={slot.id}
                                className={`rounded-xl border p-3.5 space-y-1.5 ${
                                  SCHEDULE_COLOR_CLASSES[slot.colorTheme] ??
                                  SCHEDULE_COLOR_CLASSES.lavender
                                }`}
                              >
                                <div className="flex items-center gap-1.5 text-xs opacity-80 tabular-nums">
                                  <Clock className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {toPersianDigits(slot.startTime)} تا {toPersianDigits(slot.endTime)}
                                  </span>
                                </div>
                                <p className="text-sm font-bold">{slot.subject}</p>
                                {slot.teacherName && (
                                  <p className="text-xs opacity-85">دبیر: {slot.teacherName}</p>
                                )}
                                {slot.room && (
                                  <p className="text-xs opacity-75">کلاس: {toPersianDigits(slot.room)}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* TAB 3: REPORT CARD */}
          {activeTab === 'report-card' && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-white">
                  کارنامه تحصیلی
                </h2>
                {terms.length > 0 && (
                  <select
                    aria-label="فیلتر نوبت کارنامه"
                    value={selectedTerm}
                    onChange={(e) => setSelectedTerm(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-white dark:bg-[#1E1629] text-xs sm:text-sm text-[#4A2B68] dark:text-white"
                  >
                    <option value="همه">همه نوبت‌ها</option>
                    {terms.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {visibleGrades.length === 0 ? (
                <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center space-y-2">
                  <FileSpreadsheet className="w-8 h-8 mx-auto text-[#9B72C5]" />
                  <p className="text-sm font-semibold text-[#4A2B68] dark:text-[#F6F1FC]">
                    هنوز کارنامه یا نمره‌ای برای شما منتشر نشده است.
                  </p>
                </div>
              ) : (
                <>
                  {/* GPA Summary */}
                  {overallGpa !== null && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5">
                        <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">معدل کل</p>
                        <p className="text-2xl font-extrabold text-[#68418D] dark:text-[#EDE2F8] mt-1 tabular-nums">
                          {formatScore(overallGpa)} از ۲۰
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5">
                        <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">تعداد دروس ثبت‌شده</p>
                        <p className="text-2xl font-extrabold text-[#4A2B68] dark:text-white mt-1 tabular-nums">
                          {toPersianDigits(visibleGrades.length)} درس
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5">
                        <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">وضعیت کلی</p>
                        <p
                          className={`text-lg font-bold mt-1 ${
                            getScoreStatusLabel(overallGpa).colorClass
                          }`}
                        >
                          {getScoreStatusLabel(overallGpa).label}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Grades Table */}
                  <div className="overflow-x-auto rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] shadow-sm">
                    <table className="w-full text-right text-sm">
                      <thead className="bg-[#F5EFFB] dark:bg-[#261B36] text-[#4A2B68] dark:text-[#EDE2F8] text-xs">
                        <tr>
                          <th className="py-3.5 px-4 font-bold">نام درس</th>
                          <th className="py-3.5 px-4 font-bold">نوبت</th>
                          <th className="py-3.5 px-4 font-bold">نمره مستمر</th>
                          <th className="py-3.5 px-4 font-bold">نمره پایانی</th>
                          <th className="py-3.5 px-4 font-bold">نمره کل</th>
                          <th className="py-3.5 px-4 font-bold">وضعیت تحصیلی</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EDE2F8] dark:divide-[#68418D]/30">
                        {visibleGrades.map((grade) => {
                          const st = getScoreStatusLabel(grade.totalScore);
                          return (
                            <tr
                              key={grade.id}
                              className="hover:bg-[#FAF6FE] dark:hover:bg-[#241A33] transition-colors"
                            >
                              <td className="py-3.5 px-4 font-semibold text-[#3B2154] dark:text-white">
                                {grade.subject}
                                {grade.teacherNote && (
                                  <p className="text-xs font-normal text-[#6E568C] dark:text-[#C9B8DE] mt-0.5">
                                    {grade.teacherNote}
                                  </p>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-[#5A4673] dark:text-[#D9C7EE]">
                                {grade.term}
                              </td>
                              <td className="py-3.5 px-4 tabular-nums">{formatScore(grade.continuousScore)}</td>
                              <td className="py-3.5 px-4 tabular-nums">{formatScore(grade.finalScore)}</td>
                              <td className="py-3.5 px-4 font-bold text-[#68418D] dark:text-[#EDE2F8] tabular-nums">
                                {formatScore(grade.totalScore)}
                              </td>
                              <td className={`py-3.5 px-4 text-xs font-semibold ${st.colorClass}`}>
                                {st.label}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Report Card Visual Bar Chart */}
                  <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 space-y-4">
                    <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
                      نمودار نمرات دروس
                    </h3>
                    <div className="space-y-3">
                      {visibleGrades.map((g) => (
                        <div key={g.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                              {g.subject} ({g.term})
                            </span>
                            <span className="font-bold text-[#68418D] dark:text-[#DCC5F2] tabular-nums">
                              {formatScore(g.totalScore)} / ۲۰
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#EDE2F8] dark:bg-[#2F2142] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#9B72C5] dark:bg-[#B892E0] transition-all duration-300"
                              style={{ width: `${Math.min(100, (g.totalScore / 20) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* TAB 4: PARENT VISITS */}
          {activeTab === 'parent-visit' && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSubmitVisit}
                className="lg:col-span-5 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 space-y-4 h-fit"
              >
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-white">
                  ثبت درخواست ملاقات اولیا
                </h2>

                {visitFeedback && (
                  <div
                    className={`rounded-xl p-3 text-xs leading-6 ${
                      visitFeedback.type === 'ok'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/50'
                        : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-200 border border-red-200 dark:border-red-800/50'
                    }`}
                  >
                    {visitFeedback.text}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-[#F8F3FD] dark:bg-[#261B36] p-3">
                    <span className="text-[#6E568C] dark:text-[#C9B8DE] block">نام دانش‌آموز</span>
                    <span className="font-bold text-[#4A2B68] dark:text-white">
                      {dashboard.student.fullName}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#F8F3FD] dark:bg-[#261B36] p-3">
                    <span className="text-[#6E568C] dark:text-[#C9B8DE] block">پایه تحصیلی</span>
                    <span className="font-bold text-[#4A2B68] dark:text-white">
                      {dashboard.student.gradeLevel}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                    نام و نام خانوادگی ولی
                  </label>
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="نام ولی دانش‌آموز"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                    تاریخ پیشنهادی ملاقات
                  </label>
                  <input
                    type="text"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    placeholder="مثال: دوشنبه ۱۴۰۵/۰۹/۱۰ ساعت ۱۰"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                    موضوع مراجعه
                  </label>
                  <input
                    type="text"
                    required
                    value={visitTopic}
                    onChange={(e) => setVisitTopic(e.target.value)}
                    placeholder="مثال: گفت‌وگو درباره وضعیت تحصیلی"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
                    توضیحات (اختیاری)
                  </label>
                  <textarea
                    rows={3}
                    value={visitDesc}
                    onChange={(e) => setVisitDesc(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={visitSubmitting}
                  className="w-full py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {visitSubmitting ? 'در حال ثبت...' : 'ارسال درخواست ملاقات'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-lg font-bold text-[#4A2B68] dark:text-white">
                  وضعیت درخواست‌های ثبت‌شده
                </h2>
                {dashboard.parentVisits.length === 0 ? (
                  <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
                    هنوز درخواست ملاقاتی ثبت نشده است.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {dashboard.parentVisits.map((visit) => (
                      <div
                        key={visit.id}
                        className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-[#3B2154] dark:text-white">
                            {visit.topic}
                          </h3>
                          <span
                            className={`text-xs font-bold ${
                              visit.status === 'تأیید شده'
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : visit.status === 'رد شده'
                                  ? 'text-red-700 dark:text-red-300'
                                  : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            وضعیت: {visit.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                          ولی: {visit.parentName} · تاریخ پیشنهادی: {toPersianDigits(visit.preferredDate)} · ثبت‌شده در {formatJalaliShort(visit.createdAt)}
                        </p>
                        {visit.description && (
                          <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE]">
                            {visit.description}
                          </p>
                        )}
                        {visit.adminNote && (
                          <p className="text-xs rounded-xl bg-[#F8F3FD] dark:bg-[#261B36] p-3 text-[#4A2B68] dark:text-[#EDE2F8]">
                            پاسخ مدیریت: {visit.adminNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* TAB 5: ANALYTICS */}
          {activeTab === 'analytics' && (
            <section className="space-y-6">
              <h2 className="text-lg font-bold text-[#4A2B68] dark:text-white">
                تحلیل پیشرفت تحصیلی
              </h2>

              {dashboard.grades.length === 0 ? (
                <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-12 text-center space-y-2">
                  <BarChart3 className="w-9 h-9 mx-auto text-[#9B72C5]" />
                  <p className="text-base font-semibold text-[#4A2B68] dark:text-[#F6F1FC]">
                    اطلاعات نمره‌ای برای تحلیل پیشرفت تحصیلی هنوز ثبت نشده است.
                  </p>
                  <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                    پس از انتشار نمرات دروس در کارنامه، نمودار روند پیشرفت، میانگین نمرات و نقاط قوت به‌طور خودکار محاسبه می‌شوند.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Top KPIs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5">
                      <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">میانگین کل نمرات</p>
                      <p className="text-2xl font-extrabold text-[#68418D] dark:text-[#EDE2F8] mt-1 tabular-nums">
                        {formatScore(
                          dashboard.grades.reduce((s, g) => s + g.totalScore, 0) /
                            dashboard.grades.length,
                        )}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5">
                      <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">قوی‌ترین درس</p>
                      <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                        {subjectAverages[0]?.subject} ({formatScore(subjectAverages[0]?.avg ?? 0)})
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5">
                      <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">نیازمند توجه بیشتر</p>
                      <p className="text-lg font-bold text-amber-700 dark:text-amber-300 mt-1">
                        {subjectAverages[subjectAverages.length - 1]?.subject} (
                        {formatScore(subjectAverages[subjectAverages.length - 1]?.avg ?? 0)})
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Subject Comparison */}
                    <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-[#9B72C5]" />
                        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
                          مقایسه میانگین نمرات بر اساس درس
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {subjectAverages.map((item) => (
                          <div key={item.subject} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#4A2B68] dark:text-[#EDE2F8]">
                                {item.subject}
                              </span>
                              <span className="tabular-nums text-[#68418D] dark:text-[#DCC5F2] font-bold">
                                {formatScore(item.avg)}
                              </span>
                            </div>
                            <div className="h-3 rounded-full bg-[#EDE2F8] dark:bg-[#2F2142] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-l from-[#68418D] to-[#9B72C5]"
                                style={{ width: `${Math.min(100, (item.avg / 20) * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Term Trend Chart */}
                    <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-[#9B72C5]" />
                        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
                          روند معدل در دوره‌های ثبت‌شده
                        </h3>
                      </div>

                      {termAverages.length === 1 ? (
                        <div className="rounded-xl bg-[#FAF6FE] dark:bg-[#261B36] p-6 text-center space-y-1">
                          <p className="text-sm font-bold text-[#4A2B68] dark:text-white">
                            {termAverages[0].term}: {formatScore(termAverages[0].avg)} از ۲۰
                          </p>
                          <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE]">
                            با ثبت نمرات دوره‌های بعدی، نمودار مقایسه‌ای روند پیشرفت رسم خواهد شد.
                          </p>
                        </div>
                      ) : (
                        <div className="pt-2">
                          <svg viewBox="0 0 360 160" className="w-full h-44 overflow-visible">
                            {[5, 10, 15, 20].map((val) => {
                              const y = 130 - (val / 20) * 110;
                              return (
                                <g key={val}>
                                  <line
                                    x1="30"
                                    y1={y}
                                    x2="345"
                                    y2={y}
                                    className="stroke-[#EDE2F8] dark:stroke-[#392752]"
                                    strokeDasharray="3 3"
                                  />
                                  <text
                                    x="22"
                                    y={y + 4}
                                    textAnchor="end"
                                    className="fill-[#6E568C] dark:fill-[#C9B8DE] text-[10px]"
                                  >
                                    {toPersianDigits(val)}
                                  </text>
                                </g>
                              );
                            })}
                            {(() => {
                              const pts = termAverages.map((t, i) => {
                                const x =
                                  termAverages.length === 1
                                    ? 185
                                    : 55 + (i * 270) / (termAverages.length - 1);
                                const y = 130 - (t.avg / 20) * 110;
                                return { ...t, x, y };
                              });
                              const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');
                              return (
                                <>
                                  <polyline
                                    fill="none"
                                    stroke="#9B72C5"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    points={polyline}
                                  />
                                  {pts.map((p) => (
                                    <g key={p.term}>
                                      <circle
                                        cx={p.x}
                                        cy={p.y}
                                        r="5"
                                        className="fill-[#68418D] dark:fill-[#DCC5F2] stroke-white dark:stroke-[#1E1629]"
                                        strokeWidth="2"
                                      />
                                      <text
                                        x={p.x}
                                        y={p.y - 10}
                                        textAnchor="middle"
                                        className="fill-[#4A2B68] dark:fill-white text-[10px] font-bold"
                                      >
                                        {formatScore(p.avg)}
                                      </text>
                                      <text
                                        x={p.x}
                                        y="150"
                                        textAnchor="middle"
                                        className="fill-[#6E568C] dark:fill-[#C9B8DE] text-[10px]"
                                      >
                                        {p.term}
                                      </text>
                                    </g>
                                  ))}
                                </>
                              );
                            })()}
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}
