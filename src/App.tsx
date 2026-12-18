import React from 'react';
import type { AuthUser, NewsItem, PageRoute, PublicBootstrapData } from './types';
import { api } from './services/api';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { NewsPage } from './pages/NewsPage';
import { GalleryPage } from './pages/GalleryPage';
import { AchievementsPage, AddressPage, RegistrationPage } from './pages/PublicPages';
import { StudentPortalPage } from './pages/StudentPortalPage';
import { AdminPortalPage } from './pages/AdminPortalPage';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center bg-[#FCFAFF] dark:bg-[#140E1C]">
          <div className="max-w-md rounded-3xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-white dark:bg-[#1E1629] p-8 space-y-4">
            <h1 className="text-xl font-bold text-[#4A2B68] dark:text-white">
              خطایی در نمایش صفحه رخ داد
            </h1>
            <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE]">
              لطفاً صفحه را مجدداً بارگذاری کنید.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#68418D] text-white text-sm font-semibold"
            >
              بارگذاری مجدد
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = React.useState<PageRoute>('home');
  const [isDark, setIsDark] = React.useState<boolean>(() => {
    try {
      return localStorage.getItem('sadat_theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [publicData, setPublicData] = React.useState<PublicBootstrapData | null>(null);
  const [loadingPublic, setLoadingPublic] = React.useState(true);
  const [publicError, setPublicError] = React.useState('');

  const [currentUser, setCurrentUser] = React.useState<AuthUser | null>(null);
  const [selectedNews, setSelectedNews] = React.useState<NewsItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sadat_theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  React.useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const fetchPublicData = React.useCallback(async () => {
    try {
      const data = await api.getPublicBootstrap();
      setPublicData(data);
      setPublicError('');
    } catch (err) {
      setPublicError(
        err instanceof Error ? err.message : 'خطا در دریافت اطلاعات اولیه سایت.',
      );
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  React.useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  const navigate = (page: PageRoute) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNewsFromHome = (item: NewsItem) => {
    setSelectedNews(item);
    navigate('news');
  };

  const handleOpenGalleryFromHome = (index: number) => {
    setLightboxIndex(index);
    navigate('gallery');
  };

  const handleLogoutToHome = () => {
    setCurrentUser(null);
    navigate('home');
  };

  return (
    <ErrorBoundary>
      <div
        dir="rtl"
        className="min-h-screen flex flex-col floral-subtle-bg text-[#2A1D3D] dark:text-[#F6F1FC] transition-colors"
      >
        <Header
          currentPage={currentPage}
          onNavigate={navigate}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          currentUser={currentUser}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          {loadingPublic ? (
            <div className="rounded-3xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-16 text-center space-y-3">
              <div className="w-8 h-8 mx-auto rounded-full border-2 border-[#9B72C5] border-t-transparent animate-spin" />
              <p className="text-sm font-medium text-[#6E568C] dark:text-[#C9B8DE]">
                در حال بارگذاری سامانه دبیرستان دخترانه سادات...
              </p>
            </div>
          ) : publicError || !publicData ? (
            <div className="rounded-3xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-950/30 p-10 text-center space-y-4">
              <p className="text-base font-bold text-red-700 dark:text-red-200">
                {publicError || 'ارتباط با سرور برقرار نشد.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoadingPublic(true);
                  fetchPublicData();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#68418D] text-white text-sm font-semibold"
              >
                تلاش مجدد
              </button>
            </div>
          ) : (
            <>
              {currentPage === 'home' && (
                <HomePage
                  news={publicData.news}
                  gallery={publicData.gallery}
                  onNavigate={navigate}
                  onOpenNews={handleOpenNewsFromHome}
                  onOpenGalleryImage={handleOpenGalleryFromHome}
                />
              )}
              {currentPage === 'about' && (
                <AboutPage about={publicData.settings.about} onNavigate={navigate} />
              )}
              {currentPage === 'news' && (
                <NewsPage
                  news={publicData.news}
                  selectedNews={selectedNews}
                  onSelectNews={setSelectedNews}
                  onNavigate={navigate}
                />
              )}
              {currentPage === 'gallery' && (
                <GalleryPage
                  gallery={publicData.gallery}
                  lightboxIndex={lightboxIndex}
                  onChangeLightboxIndex={setLightboxIndex}
                  onNavigate={navigate}
                />
              )}
              {currentPage === 'achievements' && (
                <AchievementsPage
                  achievements={publicData.achievements}
                  onNavigate={navigate}
                />
              )}
              {currentPage === 'registration' && (
                <RegistrationPage onNavigate={navigate} />
              )}
              {currentPage === 'address' && (
                <AddressPage
                  contact={publicData.settings.contact}
                  onNavigate={navigate}
                />
              )}
              {currentPage === 'student-portal' && (
                <StudentPortalPage
                  currentUser={currentUser}
                  onLoginSuccess={(user) => setCurrentUser(user)}
                  onLogoutToHome={handleLogoutToHome}
                  onNavigate={navigate}
                />
              )}
              {currentPage === 'admin-portal' && (
                <AdminPortalPage
                  currentUser={currentUser}
                  authStatus={publicData.authStatus}
                  onLoginSuccess={(user) => setCurrentUser(user)}
                  onLogoutToHome={handleLogoutToHome}
                  onPublicDataChanged={fetchPublicData}
                />
              )}
            </>
          )}
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </ErrorBoundary>
  );
}
