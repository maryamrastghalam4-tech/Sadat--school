import type {
  AchievementItem,
  AdminOverviewData,
  AuthUser,
  GalleryItem,
  GradeRecord,
  HomeworkItem,
  HomeworkStatus,
  NewsItem,
  ParentVisitRecord,
  PublicBootstrapData,
  RegistrationRecord,
  SchoolAboutSettings,
  SchoolContactSettings,
  StudentDashboardData,
  StudentRecord,
  WeeklyScheduleItem,
} from '../types';

let memoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  let data: unknown = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
  }

  if (!response.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'خطایی در ارتباط با سرور رخ داد. لطفاً دوباره تلاش کنید.';
    throw new Error(errMsg);
  }

  return data as T;
}

export const api = {
  getPublicBootstrap: () => request<PublicBootstrapData>('/api/public/bootstrap'),

  submitRegistration: (payload: {
    studentFullName: string;
    gradeLevel: string;
    parentFullName: string;
    parentPhone: string;
    notes: string;
  }) =>
    request<{ id: string; message: string }>('/api/public/registrations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  studentLogin: (payload: {
    fullName: string;
    gradeLevel: string;
    phone: string;
    password: string;
  }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/student/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminSetup: (payload: { fullName: string; username: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/admin/setup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminLogin: (payload: { username: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  // Student Portal
  getStudentDashboard: () => request<StudentDashboardData>('/api/student/dashboard'),

  updateHomeworkStatus: (homeworkId: string, status: HomeworkStatus) =>
    request<{ homeworkId: string; status: HomeworkStatus; updatedAt: string }>(
      `/api/student/homework/${encodeURIComponent(homeworkId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
    ),

  createParentVisit: (payload: {
    parentName: string;
    preferredDate: string;
    topic: string;
    description: string;
  }) =>
    request<ParentVisitRecord>('/api/student/parent-visits', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Portal
  getAdminOverview: () => request<AdminOverviewData>('/api/admin/overview'),

  uploadImage: (dataUrl: string) =>
    request<{ url: string }>('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl }),
    }),

  createStudent: (payload: {
    fullName: string;
    gradeLevel: string;
    phone: string;
    password: string;
    isActive: boolean;
  }) =>
    request<StudentRecord>('/api/admin/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateStudent: (
    id: string,
    payload: {
      fullName?: string;
      gradeLevel?: string;
      phone?: string;
      password?: string;
      isActive?: boolean;
    },
  ) =>
    request<StudentRecord>(`/api/admin/students/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteStudent: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/students/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createNews: (payload: Partial<NewsItem>) =>
    request<NewsItem>('/api/admin/news', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateNews: (id: string, payload: Partial<NewsItem>) =>
    request<NewsItem>(`/api/admin/news/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteNews: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/news/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createGalleryItem: (payload: Partial<GalleryItem>) =>
    request<GalleryItem>('/api/admin/gallery', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateGalleryItem: (id: string, payload: Partial<GalleryItem>) =>
    request<GalleryItem>(`/api/admin/gallery/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteGalleryItem: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/gallery/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createAchievement: (payload: Partial<AchievementItem>) =>
    request<AchievementItem>('/api/admin/achievements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAchievement: (id: string, payload: Partial<AchievementItem>) =>
    request<AchievementItem>(`/api/admin/achievements/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteAchievement: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/achievements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createHomework: (payload: Partial<HomeworkItem>) =>
    request<HomeworkItem>('/api/admin/homework', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateHomework: (id: string, payload: Partial<HomeworkItem>) =>
    request<HomeworkItem>(`/api/admin/homework/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteHomework: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/homework/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createSchedule: (payload: Partial<WeeklyScheduleItem>) =>
    request<WeeklyScheduleItem>('/api/admin/schedules', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateSchedule: (id: string, payload: Partial<WeeklyScheduleItem>) =>
    request<WeeklyScheduleItem>(`/api/admin/schedules/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteSchedule: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/schedules/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createGrade: (payload: Partial<GradeRecord>) =>
    request<GradeRecord>('/api/admin/grades', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateGrade: (id: string, payload: Partial<GradeRecord>) =>
    request<GradeRecord>(`/api/admin/grades/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteGrade: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/grades/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateParentVisit: (id: string, payload: { status: string; adminNote: string }) =>
    request<ParentVisitRecord>(`/api/admin/parent-visits/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteParentVisit: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/parent-visits/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateRegistration: (id: string, payload: { status: string; adminNote: string }) =>
    request<RegistrationRecord>(`/api/admin/registrations/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteRegistration: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/registrations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateAboutSettings: (payload: SchoolAboutSettings) =>
    request<SchoolAboutSettings>('/api/admin/settings/school_about', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updateContactSettings: (payload: SchoolContactSettings) =>
    request<SchoolContactSettings>('/api/admin/settings/school_contact', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
