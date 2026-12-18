export type GradeLevel = 'هفتم' | 'هشتم' | 'نهم';

export type PageRoute =
  | 'home'
  | 'gallery'
  | 'achievements'
  | 'news'
  | 'about'
  | 'registration'
  | 'address'
  | 'student-portal'
  | 'admin-portal';

export type NewsCategory =
  | 'آموزشی'
  | 'فرهنگی'
  | 'مذهبی و مناسبتی'
  | 'امتحانات'
  | 'اطلاعیه‌های مهم';

export type GalleryCategory =
  | 'مراسم مدرسه'
  | 'فعالیت‌های فرهنگی'
  | 'مناسبت‌های مذهبی'
  | 'فعالیت‌های آموزشی'
  | 'فضای مدرسه';

export type AchievementCategory =
  | 'موفقیت‌های علمی دانش‌آموزان'
  | 'مقام‌های ورزشی'
  | 'فعالیت‌های فرهنگی'
  | 'مسابقات و جشنواره‌ها'
  | 'دستاوردهای آموزشی'
  | 'تقدیرنامه‌ها';

export type HomeworkStatus = 'انجام نشده' | 'در حال انجام' | 'تکمیل شده';
export type Weekday = 'شنبه' | 'یکشنبه' | 'دوشنبه' | 'سه‌شنبه' | 'چهارشنبه';
export type VisitStatus = 'در انتظار بررسی' | 'تأیید شده' | 'رد شده';
export type RegistrationStatus = 'در انتظار بررسی' | 'بررسی شده' | 'تأیید اولیه' | 'رد شده';

export interface NewsItem {
  id: string;
  title: string;
  subtitle: string | null;
  summary: string;
  content: string;
  category: NewsCategory;
  imageUrl: string | null;
  publishDate: string;
  isPublished: boolean;
  highlights: string[];
  hashtags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category: GalleryCategory;
  imageUrl: string;
  sortOrder: number;
  createdAt: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: AchievementCategory;
  description: string;
  date: string;
  imageUrl: string | null;
  createdAt: string;
}

export interface SchoolAboutSettings {
  management: string;
  educationalGoals: string;
  culturalActivities: string;
  facilities: string;
  staff: string;
}

export interface SchoolContactSettings {
  provinceCity: string;
  detailedAddress: string;
  phone: string;
  mapUrl: string;
}

export interface AuthUser {
  id: string;
  role: 'student' | 'admin';
  name: string;
  gradeLevel: GradeLevel | null;
}

export interface AuthSetupState {
  hasAdmin: boolean;
  hasEnvPasscode: boolean;
}

export interface StudentRecord {
  id: string;
  fullName: string;
  gradeLevel: GradeLevel;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

export interface HomeworkItem {
  id: string;
  gradeLevel: GradeLevel;
  subject: string;
  title: string;
  teacherName: string;
  assignedDate: string;
  dueDate: string;
  description: string;
  submissionStatus?: HomeworkStatus;
  createdAt: string;
}

export interface WeeklyScheduleItem {
  id: string;
  gradeLevel: GradeLevel;
  dayOfWeek: Weekday;
  startTime: string;
  endTime: string;
  subject: string;
  teacherName: string;
  room: string;
  colorTheme: string;
  createdAt: string;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  studentName?: string;
  gradeLevel?: GradeLevel;
  subject: string;
  term: string;
  continuousScore: number;
  finalScore: number;
  totalScore: number;
  teacherNote: string;
  isPublished: boolean;
  createdAt: string;
}

export interface ParentVisitRecord {
  id: string;
  studentId: string;
  parentName: string;
  studentName: string;
  gradeLevel: GradeLevel;
  preferredDate: string;
  topic: string;
  description: string;
  status: VisitStatus;
  adminNote: string;
  createdAt: string;
}

export interface RegistrationRecord {
  id: string;
  studentFullName: string;
  gradeLevel: GradeLevel;
  parentFullName: string;
  parentPhone: string;
  notes: string;
  status: RegistrationStatus;
  adminNote: string;
  createdAt: string;
}

export interface PublicBootstrapData {
  news: NewsItem[];
  gallery: GalleryItem[];
  achievements: AchievementItem[];
  settings: {
    about: SchoolAboutSettings;
    contact: SchoolContactSettings;
  };
  authStatus: AuthSetupState;
}

export interface StudentDashboardData {
  student: StudentRecord;
  homework: HomeworkItem[];
  weeklySchedules: WeeklyScheduleItem[];
  grades: GradeRecord[];
  parentVisits: ParentVisitRecord[];
}

export interface AdminOverviewData {
  students: StudentRecord[];
  news: NewsItem[];
  gallery: GalleryItem[];
  achievements: AchievementItem[];
  homework: HomeworkItem[];
  weeklySchedules: WeeklyScheduleItem[];
  grades: GradeRecord[];
  parentVisits: ParentVisitRecord[];
  registrations: RegistrationRecord[];
  settings: {
    about: SchoolAboutSettings;
    contact: SchoolContactSettings;
  };
}
