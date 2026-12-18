import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { db, generateId, initDatabase, UPLOADS_DIR } from './server/db.ts';
import {
  hashPassword,
  isValidIranMobile,
  normalizePersianDigits,
  normalizeText,
  sanitizeImageUrl,
  signSessionToken,
  timingSafeEqualStrings,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './server/security.ts';

interface AuthenticatedRequest extends Request {
  user?: SessionPayload;
}

const VALID_GRADES = ['هفتم', 'هشتم', 'نهم'] as const;
const VALID_NEWS_CATEGORIES = ['آموزشی', 'فرهنگی', 'مذهبی و مناسبتی', 'امتحانات', 'اطلاعیه‌های مهم'] as const;
const VALID_GALLERY_CATEGORIES = ['مراسم مدرسه', 'فعالیت‌های فرهنگی', 'مناسبت‌های مذهبی', 'فعالیت‌های آموزشی', 'فضای مدرسه'] as const;
const VALID_ACHIEVEMENT_CATEGORIES = [
  'موفقیت‌های علمی دانش‌آموزان',
  'مقام‌های ورزشی',
  'فعالیت‌های فرهنگی',
  'مسابقات و جشنواره‌ها',
  'دستاوردهای آموزشی',
  'تقدیرنامه‌ها',
] as const;
const VALID_HOMEWORK_STATUSES = ['انجام نشده', 'در حال انجام', 'تکمیل شده'] as const;
const VALID_WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'] as const;
const VALID_VISIT_STATUSES = ['در انتظار بررسی', 'تأیید شده', 'رد شده'] as const;
const VALID_REG_STATUSES = ['در انتظار بررسی', 'بررسی شده', 'تأیید اولیه', 'رد شده'] as const;

initDatabase();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function isTokenRevoked(jti: string): boolean {
  const row = db.prepare('SELECT jti FROM revoked_tokens WHERE jti = ?').get(jti);
  return Boolean(row);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'احراز هویت انجام نشده است. لطفاً وارد شوید.' });
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload || isTokenRevoked(payload.jti)) {
    res.status(401).json({ error: 'نشست کاربری شما منقضی یا لغو شده است. لطفاً مجدداً وارد شوید.' });
    return;
  }
  req.user = payload;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (!req.user || req.user.role !== 'admin') {
      res.status(403).json({ error: 'دسترسی فقط برای مدیر مدرسه مجاز است.' });
      return;
    }
    next();
  });
}

function requireStudent(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (!req.user || req.user.role !== 'student') {
      res.status(403).json({ error: 'این بخش مخصوص دانش‌آموزان است.' });
      return;
    }
    const student = db.prepare('SELECT id, isActive FROM students WHERE id = ?').get(req.user.sub) as
      | { id: string; isActive: number }
      | undefined;
    if (!student || student.isActive !== 1) {
      res.status(403).json({ error: 'حساب کاربری دانش‌آموز فعال نیست.' });
      return;
    }
    next();
  });
}

function parseJsonArray(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function parseJsonObject<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function formatNewsRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: String(row.title),
    subtitle: row.subtitle ? String(row.subtitle) : null,
    summary: String(row.summary),
    content: String(row.content),
    category: String(row.category),
    imageUrl: row.imageUrl ? String(row.imageUrl) : null,
    publishDate: String(row.publishDate),
    isPublished: Number(row.isPublished) === 1,
    highlights: parseJsonArray(row.highlights),
    hashtags: parseJsonArray(row.hashtags),
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

function getAuthSetupState() {
  const row = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'").get() as { count: number };
  const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
  return {
    hasAdmin: row.count > 0,
    hasEnvPasscode,
  };
}

// Serve uploaded images safely
app.get('/uploads/:filename', (req: Request, res: Response) => {
  const filename = req.params.filename;
  if (!filename || !/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(filename)) {
    res.status(400).json({ error: 'نام فایل نامعتبر است.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'دسترسی غیرمجاز.' });
    return;
  }
  if (!fs.existsSync(resolved)) {
    res.status(404).json({ error: 'تصویر یافت نشد.' });
    return;
  }
  res.sendFile(resolved);
});

// Public bootstrap endpoint (no PII)
app.get('/api/public/bootstrap', (_req: Request, res: Response) => {
  const newsRows = db
    .prepare('SELECT * FROM news WHERE isPublished = 1 ORDER BY createdAt DESC')
    .all()
    .map(formatNewsRow);

  const galleryRows = db
    .prepare('SELECT id, title, description, category, imageUrl, sortOrder, createdAt FROM gallery ORDER BY sortOrder ASC, createdAt DESC')
    .all();

  const achievementRows = db
    .prepare('SELECT id, title, category, description, date, imageUrl, createdAt FROM achievements ORDER BY createdAt DESC')
    .all();

  const aboutRow = db.prepare("SELECT value FROM settings WHERE key = 'school_about'").get() as { value: string } | undefined;
  const contactRow = db.prepare("SELECT value FROM settings WHERE key = 'school_contact'").get() as { value: string } | undefined;

  res.json({
    news: newsRows,
    gallery: galleryRows,
    achievements: achievementRows,
    settings: {
      about: parseJsonObject(aboutRow?.value, {
        management: '',
        educationalGoals: '',
        culturalActivities: '',
        facilities: '',
        staff: '',
      }),
      contact: parseJsonObject(contactRow?.value, {
        provinceCity: 'اصفهان',
        detailedAddress: '',
        phone: '',
        mapUrl: '',
      }),
    },
    authStatus: getAuthSetupState(),
  });
});

// Public registration request
app.post('/api/public/registrations', (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const studentFullName = typeof body.studentFullName === 'string' ? normalizeText(body.studentFullName) : '';
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : '';
  const parentFullName = typeof body.parentFullName === 'string' ? normalizeText(body.parentFullName) : '';
  const parentPhoneRaw = typeof body.parentPhone === 'string' ? normalizePersianDigits(body.parentPhone) : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';

  if (studentFullName.length < 3 || studentFullName.length > 100) {
    res.status(400).json({ error: 'لطفاً نام و نام خانوادگی دانش‌آموز را به‌درستی وارد کنید.' });
    return;
  }
  if (!VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number])) {
    res.status(400).json({ error: 'پایه تحصیلی انتخاب‌شده معتبر نیست.' });
    return;
  }
  if (parentFullName.length < 3 || parentFullName.length > 100) {
    res.status(400).json({ error: 'لطفاً نام و نام خانوادگی ولی دانش‌آموز را به‌درستی وارد کنید.' });
    return;
  }
  if (!isValidIranMobile(parentPhoneRaw)) {
    res.status(400).json({ error: 'شماره تلفن همراه ولی باید با ۰۹ شروع شود و ۱۱ رقم باشد.' });
    return;
  }

  const id = generateId('reg');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO registrations (id, studentFullName, gradeLevel, parentFullName, parentPhone, notes, status, adminNote, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, 'در انتظار بررسی', '', ?)`,
  ).run(id, studentFullName, gradeLevel, parentFullName, parentPhoneRaw, notes, now);

  res.status(201).json({
    id,
    message: 'درخواست ثبت‌نام شما با موفقیت ثبت شد و پس از بررسی توسط مدیریت مدرسه به شما اطلاع‌رسانی خواهد شد.',
  });
});

// Current authenticated user
app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({
    user: {
      id: req.user!.sub,
      role: req.user!.role,
      name: req.user!.name,
      gradeLevel: req.user!.gradeLevel ?? null,
    },
  });
});

// Student login
app.post('/api/auth/student/login', (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const fullName = typeof body.fullName === 'string' ? normalizeText(body.fullName) : '';
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : '';
  const phone = typeof body.phone === 'string' ? normalizePersianDigits(body.phone) : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (fullName.length < 3 || !VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number]) || !isValidIranMobile(phone) || password.length < 4) {
    res.status(400).json({ error: 'لطفاً نام و نام خانوادگی، پایه تحصیلی، شماره تلفن همراه معتبر و رمز عبور را کامل وارد کنید.' });
    return;
  }

  const candidates = db
    .prepare('SELECT * FROM students WHERE gradeLevel = ? AND phone = ?')
    .all(gradeLevel, phone);

  const matched = candidates.find((row) => normalizeText(String(row.fullName)) === fullName);
  if (!matched) {
    res.status(401).json({ error: 'اطلاعات ورود مطابقت ندارد. لطفاً مشخصات خود را بررسی کنید.' });
    return;
  }
  if (Number(matched.isActive) !== 1) {
    res.status(403).json({ error: 'حساب کاربری شما غیرفعال شده است. با مدیریت مدرسه تماس بگیرید.' });
    return;
  }
  if (!verifyPassword(password, String(matched.passwordHash))) {
    res.status(401).json({ error: 'رمز عبور نادرست است.' });
    return;
  }

  const token = signSessionToken({
    sub: String(matched.id),
    role: 'student',
    name: String(matched.fullName),
    gradeLevel: String(matched.gradeLevel),
  });

  res.json({
    token,
    user: {
      id: String(matched.id),
      role: 'student',
      name: String(matched.fullName),
      gradeLevel: String(matched.gradeLevel),
    },
  });
});

// One-time Admin Setup (only when no admin exists and ADMIN_PASSCODE is unset)
app.post('/api/auth/admin/setup', (req: Request, res: Response) => {
  const state = getAuthSetupState();
  if (state.hasAdmin || state.hasEnvPasscode) {
    res.status(409).json({ error: 'حساب مدیریت قبلاً پیکربندی شده است.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const fullName = typeof body.fullName === 'string' ? normalizeText(body.fullName) : '';
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (fullName.length < 3 || fullName.length > 80) {
    res.status(400).json({ error: 'نام مدیر باید بین ۳ تا ۸۰ کاراکتر باشد.' });
    return;
  }
  if (!/^[a-z0-9._@-]{3,60}$/.test(username)) {
    res.status(400).json({ error: 'نام کاربری باید شامل حروف انگلیسی، عدد یا ایمیل معتبر (حداقل ۳ کاراکتر) باشد.' });
    return;
  }
  if (password.length < 8 || password.length > 100) {
    res.status(400).json({ error: 'رمز عبور مدیریت باید حداقل ۸ کاراکتر باشد.' });
    return;
  }

  const id = generateId('adm');
  const now = new Date().toISOString();
  try {
    db.prepare(
      `INSERT INTO users (id, fullName, username, role, passwordHash, isActive, createdAt)
       VALUES (?, ?, ?, 'admin', ?, 1, ?)`,
    ).run(id, fullName, username, hashPassword(password), now);
  } catch {
    res.status(409).json({ error: 'این نام کاربری قبلاً ثبت شده است.' });
    return;
  }

  const token = signSessionToken({
    sub: id,
    role: 'admin',
    name: fullName,
  });

  res.status(201).json({
    token,
    user: {
      id,
      role: 'admin',
      name: fullName,
      gradeLevel: null,
    },
  });
});

// Admin Login
app.post('/api/auth/admin/login', (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!password) {
    res.status(400).json({ error: 'لطفاً رمز عبور مدیریت را وارد کنید.' });
    return;
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && timingSafeEqualStrings(password, envPasscode)) {
    const token = signSessionToken({
      sub: 'env-admin',
      role: 'admin',
      name: 'مدیریت دبیرستان سادات',
    });
    res.json({
      token,
      user: {
        id: 'env-admin',
        role: 'admin',
        name: 'مدیریت دبیرستان سادات',
        gradeLevel: null,
      },
    });
    return;
  }

  if (!username) {
    res.status(400).json({ error: 'نام کاربری و رمز عبور الزامی است.' });
    return;
  }

  const adminUser = db
    .prepare("SELECT * FROM users WHERE username = ? AND role = 'admin' AND isActive = 1")
    .get(username);

  if (!adminUser || !verifyPassword(password, String(adminUser.passwordHash))) {
    res.status(401).json({ error: 'نام کاربری یا رمز عبور مدیریت نادرست است.' });
    return;
  }

  const token = signSessionToken({
    sub: String(adminUser.id),
    role: 'admin',
    name: String(adminUser.fullName),
  });

  res.json({
    token,
    user: {
      id: String(adminUser.id),
      role: 'admin',
      name: String(adminUser.fullName),
      gradeLevel: null,
    },
  });
});

// Logout (server-side token revocation)
app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (req.user) {
    db.prepare('INSERT OR REPLACE INTO revoked_tokens (jti, expiresAt) VALUES (?, ?)').run(
      req.user.jti,
      req.user.exp,
    );
  }
  res.json({ ok: true });
});

// ==================== STUDENT PORTAL ROUTES ====================

app.get('/api/student/dashboard', requireStudent, (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.sub;
  const student = db
    .prepare('SELECT id, fullName, gradeLevel, phone, isActive, createdAt FROM students WHERE id = ?')
    .get(studentId);

  if (!student) {
    res.status(404).json({ error: 'اطلاعات دانش‌آموز یافت نشد.' });
    return;
  }

  const gradeLevel = String(student.gradeLevel);

  const homeworkList = db
    .prepare(
      `SELECT h.*, COALESCE(hs.status, 'انجام نشده') AS submissionStatus
       FROM homework h
       LEFT JOIN homework_submissions hs
         ON hs.homeworkId = h.id AND hs.studentId = ?
       WHERE h.gradeLevel = ?
       ORDER BY h.createdAt DESC`,
    )
    .all(studentId, gradeLevel);

  const schedules = db
    .prepare('SELECT * FROM weekly_schedules WHERE gradeLevel = ? ORDER BY startTime ASC')
    .all(gradeLevel);

  const grades = db
    .prepare('SELECT id, subject, term, continuousScore, finalScore, totalScore, teacherNote, createdAt FROM grades WHERE studentId = ? AND isPublished = 1 ORDER BY createdAt ASC')
    .all(studentId);

  const parentVisits = db
    .prepare('SELECT * FROM parent_visits WHERE studentId = ? ORDER BY createdAt DESC')
    .all(studentId);

  res.json({
    student,
    homework: homeworkList,
    weeklySchedules: schedules,
    grades,
    parentVisits,
  });
});

app.patch('/api/student/homework/:homeworkId/status', requireStudent, (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.sub;
  const homeworkId = req.params.homeworkId;
  const status = typeof req.body?.status === 'string' ? req.body.status.trim() : '';

  if (!VALID_HOMEWORK_STATUSES.includes(status as (typeof VALID_HOMEWORK_STATUSES)[number])) {
    res.status(400).json({ error: 'وضعیت تکلیف معتبر نیست.' });
    return;
  }

  const student = db.prepare('SELECT gradeLevel FROM students WHERE id = ?').get(studentId) as { gradeLevel: string } | undefined;
  const hw = db.prepare('SELECT id, gradeLevel FROM homework WHERE id = ?').get(homeworkId) as { id: string; gradeLevel: string } | undefined;

  if (!student || !hw || hw.gradeLevel !== student.gradeLevel) {
    res.status(404).json({ error: 'تکلیف موردنظر برای پایه تحصیلی شما یافت نشد.' });
    return;
  }

  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO homework_submissions (id, homeworkId, studentId, status, updatedAt)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(homeworkId, studentId) DO UPDATE SET status = excluded.status, updatedAt = excluded.updatedAt`,
  ).run(generateId('hws'), homeworkId, studentId, status, now);

  res.json({ homeworkId, status, updatedAt: now });
});

app.post('/api/student/parent-visits', requireStudent, (req: AuthenticatedRequest, res: Response) => {
  const studentId = req.user!.sub;
  const student = db.prepare('SELECT id, fullName, gradeLevel FROM students WHERE id = ?').get(studentId) as
    | { id: string; fullName: string; gradeLevel: string }
    | undefined;

  if (!student) {
    res.status(404).json({ error: 'اطلاعات دانش‌آموز یافت نشد.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const parentName = typeof body.parentName === 'string' ? normalizeText(body.parentName) : '';
  const preferredDate = typeof body.preferredDate === 'string' ? body.preferredDate.trim().slice(0, 60) : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 150) : '';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 1000) : '';

  if (parentName.length < 3 || preferredDate.length < 3 || topic.length < 3) {
    res.status(400).json({ error: 'لطفاً نام ولی، تاریخ پیشنهادی و موضوع مراجعه را به‌درستی تکمیل کنید.' });
    return;
  }

  const id = generateId('visit');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO parent_visits (id, studentId, parentName, studentName, gradeLevel, preferredDate, topic, description, status, adminNote, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'در انتظار بررسی', '', ?)`,
  ).run(id, student.id, parentName, student.fullName, student.gradeLevel, preferredDate, topic, description, now);

  const created = db.prepare('SELECT * FROM parent_visits WHERE id = ?').get(id);
  res.status(201).json(created);
});

// ==================== ADMIN PANEL ROUTES ====================

app.get('/api/admin/overview', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
  const students = db
    .prepare('SELECT id, fullName, gradeLevel, phone, isActive, createdAt FROM students ORDER BY createdAt DESC')
    .all()
    .map((s) => ({ ...s, isActive: Number(s.isActive) === 1 }));

  const news = db.prepare('SELECT * FROM news ORDER BY createdAt DESC').all().map(formatNewsRow);
  const gallery = db.prepare('SELECT * FROM gallery ORDER BY sortOrder ASC, createdAt DESC').all();
  const achievements = db.prepare('SELECT * FROM achievements ORDER BY createdAt DESC').all();
  const homework = db.prepare('SELECT * FROM homework ORDER BY createdAt DESC').all();
  const weeklySchedules = db.prepare('SELECT * FROM weekly_schedules ORDER BY gradeLevel ASC, startTime ASC').all();
  const grades = db
    .prepare(
      `SELECT g.*, s.fullName AS studentName, s.gradeLevel AS gradeLevel
       FROM grades g
       JOIN students s ON s.id = g.studentId
       ORDER BY g.createdAt DESC`,
    )
    .all()
    .map((g) => ({ ...g, isPublished: Number(g.isPublished) === 1 }));

  const parentVisits = db.prepare('SELECT * FROM parent_visits ORDER BY createdAt DESC').all();
  const registrations = db.prepare('SELECT * FROM registrations ORDER BY createdAt DESC').all();

  const aboutRow = db.prepare("SELECT value FROM settings WHERE key = 'school_about'").get() as { value: string } | undefined;
  const contactRow = db.prepare("SELECT value FROM settings WHERE key = 'school_contact'").get() as { value: string } | undefined;

  res.json({
    students,
    news,
    gallery,
    achievements,
    homework,
    weeklySchedules,
    grades,
    parentVisits,
    registrations,
    settings: {
      about: parseJsonObject(aboutRow?.value, {
        management: '',
        educationalGoals: '',
        culturalActivities: '',
        facilities: '',
        staff: '',
      }),
      contact: parseJsonObject(contactRow?.value, {
        provinceCity: 'اصفهان',
        detailedAddress: '',
        phone: '',
        mapUrl: '',
      }),
    },
  });
});

// Secure image upload
app.post('/api/admin/upload', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'فرمت تصویر مجاز نیست. فقط PNG، JPG و WEBP پذیرفته می‌شوند.' });
    return;
  }

  const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
  const buffer = Buffer.from(match[3], 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'حجم تصویر باید کمتر از ۵ مگابایت باشد.' });
    return;
  }

  const filename = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(403).json({ error: 'مسیر فایل نامعتبر است.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);
  res.status(201).json({ url: `/uploads/${filename}` });
});

// Admin: Students CRUD
app.post('/api/admin/students', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const fullName = typeof body.fullName === 'string' ? normalizeText(body.fullName) : '';
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : '';
  const phone = typeof body.phone === 'string' ? normalizePersianDigits(body.phone) : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const isActive = body.isActive !== false ? 1 : 0;

  if (fullName.length < 3 || !VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number]) || !isValidIranMobile(phone) || password.length < 4) {
    res.status(400).json({ error: 'نام کامل، پایه معتبر، شماره موبایل ۱۱ رقمی (۰۹...) و رمز عبور حداقل ۴ کاراکتری الزامی است.' });
    return;
  }

  const id = generateId('stu');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO students (id, fullName, gradeLevel, phone, passwordHash, isActive, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, fullName, gradeLevel, phone, hashPassword(password), isActive, now);

  res.status(201).json({ id, fullName, gradeLevel, phone, isActive: isActive === 1, createdAt: now });
});

app.patch('/api/admin/students/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = req.params.id;
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'دانش‌آموز یافت نشد.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const fullName = typeof body.fullName === 'string' ? normalizeText(body.fullName) : String(existing.fullName);
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : String(existing.gradeLevel);
  const phone = typeof body.phone === 'string' ? normalizePersianDigits(body.phone) : String(existing.phone);
  const isActive = typeof body.isActive === 'boolean' ? (body.isActive ? 1 : 0) : Number(existing.isActive);
  const newPassword = typeof body.password === 'string' && body.password.length > 0 ? body.password : null;

  if (fullName.length < 3 || !VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number]) || !isValidIranMobile(phone)) {
    res.status(400).json({ error: 'اطلاعات دانش‌آموز معتبر نیست.' });
    return;
  }
  if (newPassword && newPassword.length < 4) {
    res.status(400).json({ error: 'رمز عبور جدید باید حداقل ۴ کاراکتر باشد.' });
    return;
  }

  const passwordHash = newPassword ? hashPassword(newPassword) : String(existing.passwordHash);
  db.prepare(
    `UPDATE students SET fullName = ?, gradeLevel = ?, phone = ?, passwordHash = ?, isActive = ? WHERE id = ?`,
  ).run(fullName, gradeLevel, phone, passwordHash, isActive, id);

  res.json({ id, fullName, gradeLevel, phone, isActive: isActive === 1, createdAt: existing.createdAt });
});

app.delete('/api/admin/students/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'دانش‌آموز یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: News CRUD
app.post('/api/admin/news', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : '';
  const subtitle = typeof body.subtitle === 'string' && body.subtitle.trim() ? body.subtitle.trim().slice(0, 200) : null;
  const summary = typeof body.summary === 'string' ? body.summary.trim().slice(0, 500) : '';
  const content = typeof body.content === 'string' ? body.content.trim().slice(0, 8000) : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const imageUrl = sanitizeImageUrl(body.imageUrl);
  const publishDate = typeof body.publishDate === 'string' ? body.publishDate.trim().slice(0, 60) : '';
  const isPublished = body.isPublished !== false ? 1 : 0;
  const highlights = Array.isArray(body.highlights)
    ? body.highlights.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 10)
    : [];
  const hashtags = Array.isArray(body.hashtags)
    ? body.hashtags.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 15)
    : [];

  if (title.length < 3 || summary.length < 5 || content.length < 10 || !VALID_NEWS_CATEGORIES.includes(category as (typeof VALID_NEWS_CATEGORIES)[number]) || !publishDate) {
    res.status(400).json({ error: 'لطفاً عنوان، دسته‌بندی، تاریخ انتشار، خلاصه و متن کامل خبر را تکمیل کنید.' });
    return;
  }

  const id = generateId('news');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO news (id, title, subtitle, summary, content, category, imageUrl, publishDate, isPublished, highlights, hashtags, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, title, subtitle, summary, content, category, imageUrl, publishDate, isPublished, JSON.stringify(highlights), JSON.stringify(hashtags), now, now);

  const created = db.prepare('SELECT * FROM news WHERE id = ?').get(id)!;
  res.status(201).json(formatNewsRow(created));
});

app.patch('/api/admin/news/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM news WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'خبر یافت نشد.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : String(existing.title);
  const subtitle = body.subtitle === null ? null : typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 200) || null : (existing.subtitle ? String(existing.subtitle) : null);
  const summary = typeof body.summary === 'string' ? body.summary.trim().slice(0, 500) : String(existing.summary);
  const content = typeof body.content === 'string' ? body.content.trim().slice(0, 8000) : String(existing.content);
  const category = typeof body.category === 'string' ? body.category.trim() : String(existing.category);
  const imageUrl = body.imageUrl === null || body.imageUrl === '' ? null : (body.imageUrl !== undefined ? sanitizeImageUrl(body.imageUrl) : (existing.imageUrl ? String(existing.imageUrl) : null));
  const publishDate = typeof body.publishDate === 'string' ? body.publishDate.trim().slice(0, 60) : String(existing.publishDate);
  const isPublished = typeof body.isPublished === 'boolean' ? (body.isPublished ? 1 : 0) : Number(existing.isPublished);
  const highlights = Array.isArray(body.highlights)
    ? body.highlights.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 10)
    : parseJsonArray(existing.highlights);
  const hashtags = Array.isArray(body.hashtags)
    ? body.hashtags.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 15)
    : parseJsonArray(existing.hashtags);

  if (title.length < 3 || summary.length < 5 || content.length < 10 || !VALID_NEWS_CATEGORIES.includes(category as (typeof VALID_NEWS_CATEGORIES)[number])) {
    res.status(400).json({ error: 'اطلاعات خبر معتبر نیست.' });
    return;
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE news SET title = ?, subtitle = ?, summary = ?, content = ?, category = ?, imageUrl = ?, publishDate = ?, isPublished = ?, highlights = ?, hashtags = ?, updatedAt = ? WHERE id = ?`,
  ).run(title, subtitle, summary, content, category, imageUrl, publishDate, isPublished, JSON.stringify(highlights), JSON.stringify(hashtags), now, req.params.id);

  const updated = db.prepare('SELECT * FROM news WHERE id = ?').get(req.params.id)!;
  res.json(formatNewsRow(updated));
});

app.delete('/api/admin/news/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM news WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'خبر یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Gallery CRUD
app.post('/api/admin/gallery', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : '';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 500) : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const imageUrl = sanitizeImageUrl(body.imageUrl);

  if (title.length < 2 || !VALID_GALLERY_CATEGORIES.includes(category as (typeof VALID_GALLERY_CATEGORIES)[number]) || !imageUrl) {
    res.status(400).json({ error: 'عنوان، دسته‌بندی معتبر و تصویر الزامی است.' });
    return;
  }

  const id = generateId('gal');
  const now = new Date().toISOString();
  const maxRow = db.prepare('SELECT COALESCE(MAX(sortOrder), 0) AS maxOrder FROM gallery').get() as { maxOrder: number };
  const sortOrder = Number(maxRow.maxOrder) + 1;

  db.prepare(
    `INSERT INTO gallery (id, title, description, category, imageUrl, sortOrder, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, title, description, category, imageUrl, sortOrder, now);

  res.status(201).json({ id, title, description, category, imageUrl, sortOrder, createdAt: now });
});

app.patch('/api/admin/gallery/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM gallery WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'تصویر یافت نشد.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : String(existing.title);
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 500) : String(existing.description ?? '');
  const category = typeof body.category === 'string' ? body.category.trim() : String(existing.category);
  const imageUrl = body.imageUrl !== undefined ? sanitizeImageUrl(body.imageUrl) : String(existing.imageUrl);

  if (title.length < 2 || !VALID_GALLERY_CATEGORIES.includes(category as (typeof VALID_GALLERY_CATEGORIES)[number]) || !imageUrl) {
    res.status(400).json({ error: 'اطلاعات تصویر معتبر نیست.' });
    return;
  }

  db.prepare('UPDATE gallery SET title = ?, description = ?, category = ?, imageUrl = ? WHERE id = ?').run(
    title,
    description,
    category,
    imageUrl,
    req.params.id,
  );
  res.json(db.prepare('SELECT * FROM gallery WHERE id = ?').get(req.params.id));
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM gallery WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'تصویر یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Achievements CRUD
app.post('/api/admin/achievements', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 1500) : '';
  const date = typeof body.date === 'string' ? body.date.trim().slice(0, 60) : '';
  const imageUrl = sanitizeImageUrl(body.imageUrl);

  if (title.length < 3 || !VALID_ACHIEVEMENT_CATEGORIES.includes(category as (typeof VALID_ACHIEVEMENT_CATEGORIES)[number]) || description.length < 5 || !date) {
    res.status(400).json({ error: 'عنوان، دسته‌بندی، تاریخ و توضیحات افتخار الزامی است.' });
    return;
  }

  const id = generateId('ach');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO achievements (id, title, category, description, date, imageUrl, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, title, category, description, date, imageUrl, now);

  res.status(201).json({ id, title, category, description, date, imageUrl, createdAt: now });
});

app.patch('/api/admin/achievements/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM achievements WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'افتخار یافت نشد.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : String(existing.title);
  const category = typeof body.category === 'string' ? body.category.trim() : String(existing.category);
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 1500) : String(existing.description);
  const date = typeof body.date === 'string' ? body.date.trim().slice(0, 60) : String(existing.date);
  const imageUrl = body.imageUrl === null || body.imageUrl === '' ? null : (body.imageUrl !== undefined ? sanitizeImageUrl(body.imageUrl) : (existing.imageUrl ? String(existing.imageUrl) : null));

  if (title.length < 3 || !VALID_ACHIEVEMENT_CATEGORIES.includes(category as (typeof VALID_ACHIEVEMENT_CATEGORIES)[number]) || description.length < 5) {
    res.status(400).json({ error: 'اطلاعات افتخار معتبر نیست.' });
    return;
  }

  db.prepare('UPDATE achievements SET title = ?, category = ?, description = ?, date = ?, imageUrl = ? WHERE id = ?').run(
    title,
    category,
    description,
    date,
    imageUrl,
    req.params.id,
  );
  res.json(db.prepare('SELECT * FROM achievements WHERE id = ?').get(req.params.id));
});

app.delete('/api/admin/achievements/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM achievements WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'مورد یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Homework CRUD
app.post('/api/admin/homework', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : '';
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : '';
  const teacherName = typeof body.teacherName === 'string' ? body.teacherName.trim().slice(0, 80) : '';
  const assignedDate = typeof body.assignedDate === 'string' ? body.assignedDate.trim().slice(0, 60) : '';
  const dueDate = typeof body.dueDate === 'string' ? body.dueDate.trim().slice(0, 60) : '';
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 1500) : '';

  if (!VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number]) || subject.length < 2 || title.length < 2 || !dueDate || description.length < 3) {
    res.status(400).json({ error: 'لطفاً پایه، نام درس، عنوان تکلیف، مهلت تحویل و توضیحات را کامل وارد کنید.' });
    return;
  }

  const id = generateId('hw');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO homework (id, gradeLevel, subject, title, teacherName, assignedDate, dueDate, description, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, gradeLevel, subject, title, teacherName, assignedDate || dueDate, dueDate, description, now);

  res.status(201).json(db.prepare('SELECT * FROM homework WHERE id = ?').get(id));
});

app.patch('/api/admin/homework/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM homework WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'تکلیف یافت نشد.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : String(existing.gradeLevel);
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : String(existing.subject);
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 150) : String(existing.title);
  const teacherName = typeof body.teacherName === 'string' ? body.teacherName.trim().slice(0, 80) : String(existing.teacherName ?? '');
  const assignedDate = typeof body.assignedDate === 'string' ? body.assignedDate.trim().slice(0, 60) : String(existing.assignedDate);
  const dueDate = typeof body.dueDate === 'string' ? body.dueDate.trim().slice(0, 60) : String(existing.dueDate);
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 1500) : String(existing.description);

  if (!VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number]) || subject.length < 2 || title.length < 2) {
    res.status(400).json({ error: 'اطلاعات تکلیف معتبر نیست.' });
    return;
  }

  db.prepare(
    `UPDATE homework SET gradeLevel = ?, subject = ?, title = ?, teacherName = ?, assignedDate = ?, dueDate = ?, description = ? WHERE id = ?`,
  ).run(gradeLevel, subject, title, teacherName, assignedDate, dueDate, description, req.params.id);

  res.json(db.prepare('SELECT * FROM homework WHERE id = ?').get(req.params.id));
});

app.delete('/api/admin/homework/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM homework WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'تکلیف یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Weekly Schedules CRUD
app.post('/api/admin/schedules', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : '';
  const dayOfWeek = typeof body.dayOfWeek === 'string' ? body.dayOfWeek.trim() : '';
  const startTime = typeof body.startTime === 'string' ? normalizePersianDigits(body.startTime).slice(0, 10) : '';
  const endTime = typeof body.endTime === 'string' ? normalizePersianDigits(body.endTime).slice(0, 10) : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : '';
  const teacherName = typeof body.teacherName === 'string' ? body.teacherName.trim().slice(0, 80) : '';
  const room = typeof body.room === 'string' ? body.room.trim().slice(0, 40) : '';
  const colorTheme = typeof body.colorTheme === 'string' ? body.colorTheme.trim().slice(0, 20) : 'lavender';

  if (
    !VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number]) ||
    !VALID_WEEKDAYS.includes(dayOfWeek as (typeof VALID_WEEKDAYS)[number]) ||
    !startTime ||
    !endTime ||
    subject.length < 2
  ) {
    res.status(400).json({ error: 'لطفاً پایه، روز هفته، ساعت شروع و پایان و نام درس را وارد کنید.' });
    return;
  }

  const id = generateId('sch');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO weekly_schedules (id, gradeLevel, dayOfWeek, startTime, endTime, subject, teacherName, room, colorTheme, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, gradeLevel, dayOfWeek, startTime, endTime, subject, teacherName, room, colorTheme, now);

  res.status(201).json(db.prepare('SELECT * FROM weekly_schedules WHERE id = ?').get(id));
});

app.patch('/api/admin/schedules/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM weekly_schedules WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'برنامه یافت نشد.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const gradeLevel = typeof body.gradeLevel === 'string' ? body.gradeLevel.trim() : String(existing.gradeLevel);
  const dayOfWeek = typeof body.dayOfWeek === 'string' ? body.dayOfWeek.trim() : String(existing.dayOfWeek);
  const startTime = typeof body.startTime === 'string' ? normalizePersianDigits(body.startTime).slice(0, 10) : String(existing.startTime);
  const endTime = typeof body.endTime === 'string' ? normalizePersianDigits(body.endTime).slice(0, 10) : String(existing.endTime);
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : String(existing.subject);
  const teacherName = typeof body.teacherName === 'string' ? body.teacherName.trim().slice(0, 80) : String(existing.teacherName ?? '');
  const room = typeof body.room === 'string' ? body.room.trim().slice(0, 40) : String(existing.room ?? '');
  const colorTheme = typeof body.colorTheme === 'string' ? body.colorTheme.trim().slice(0, 20) : String(existing.colorTheme ?? 'lavender');

  if (!VALID_GRADES.includes(gradeLevel as (typeof VALID_GRADES)[number]) || !VALID_WEEKDAYS.includes(dayOfWeek as (typeof VALID_WEEKDAYS)[number]) || subject.length < 2) {
    res.status(400).json({ error: 'اطلاعات برنامه هفتگی معتبر نیست.' });
    return;
  }

  db.prepare(
    `UPDATE weekly_schedules SET gradeLevel = ?, dayOfWeek = ?, startTime = ?, endTime = ?, subject = ?, teacherName = ?, room = ?, colorTheme = ? WHERE id = ?`,
  ).run(gradeLevel, dayOfWeek, startTime, endTime, subject, teacherName, room, colorTheme, req.params.id);

  res.json(db.prepare('SELECT * FROM weekly_schedules WHERE id = ?').get(req.params.id));
});

app.delete('/api/admin/schedules/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM weekly_schedules WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'برنامه یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Grades CRUD
app.post('/api/admin/grades', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const studentId = typeof body.studentId === 'string' ? body.studentId.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : '';
  const term = typeof body.term === 'string' ? body.term.trim().slice(0, 60) : '';
  const continuousScore = Number(body.continuousScore);
  const finalScore = Number(body.finalScore);
  const teacherNote = typeof body.teacherNote === 'string' ? body.teacherNote.trim().slice(0, 300) : '';
  const isPublished = body.isPublished !== false ? 1 : 0;

  const student = db.prepare('SELECT id, fullName, gradeLevel FROM students WHERE id = ?').get(studentId) as
    | { id: string; fullName: string; gradeLevel: string }
    | undefined;
  if (!student) {
    res.status(404).json({ error: 'دانش‌آموز انتخاب‌شده یافت نشد.' });
    return;
  }
  if (
    subject.length < 2 ||
    term.length < 2 ||
    !Number.isFinite(continuousScore) ||
    !Number.isFinite(finalScore) ||
    continuousScore < 0 ||
    continuousScore > 20 ||
    finalScore < 0 ||
    finalScore > 20
  ) {
    res.status(400).json({ error: 'نام درس، نوبت و نمرات معتبر بین ۰ تا ۲۰ الزامی است.' });
    return;
  }

  const totalScore = Math.round(((continuousScore + finalScore) / 2) * 100) / 100;
  const id = generateId('grd');
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO grades (id, studentId, subject, term, continuousScore, finalScore, totalScore, teacherNote, isPublished, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, studentId, subject, term, continuousScore, finalScore, totalScore, teacherNote, isPublished, now);

  res.status(201).json({
    id,
    studentId,
    studentName: student.fullName,
    gradeLevel: student.gradeLevel,
    subject,
    term,
    continuousScore,
    finalScore,
    totalScore,
    teacherNote,
    isPublished: isPublished === 1,
    createdAt: now,
  });
});

app.patch('/api/admin/grades/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM grades WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'نمره یافت نشد.' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 80) : String(existing.subject);
  const term = typeof body.term === 'string' ? body.term.trim().slice(0, 60) : String(existing.term);
  const continuousScore = body.continuousScore !== undefined ? Number(body.continuousScore) : Number(existing.continuousScore);
  const finalScore = body.finalScore !== undefined ? Number(body.finalScore) : Number(existing.finalScore);
  const teacherNote = typeof body.teacherNote === 'string' ? body.teacherNote.trim().slice(0, 300) : String(existing.teacherNote ?? '');
  const isPublished = typeof body.isPublished === 'boolean' ? (body.isPublished ? 1 : 0) : Number(existing.isPublished);

  if (
    subject.length < 2 ||
    term.length < 2 ||
    !Number.isFinite(continuousScore) ||
    !Number.isFinite(finalScore) ||
    continuousScore < 0 ||
    continuousScore > 20 ||
    finalScore < 0 ||
    finalScore > 20
  ) {
    res.status(400).json({ error: 'نمرات باید بین ۰ تا ۲۰ باشند.' });
    return;
  }

  const totalScore = Math.round(((continuousScore + finalScore) / 2) * 100) / 100;
  db.prepare(
    `UPDATE grades SET subject = ?, term = ?, continuousScore = ?, finalScore = ?, totalScore = ?, teacherNote = ?, isPublished = ? WHERE id = ?`,
  ).run(subject, term, continuousScore, finalScore, totalScore, teacherNote, isPublished, req.params.id);

  const row = db
    .prepare(
      `SELECT g.*, s.fullName AS studentName, s.gradeLevel AS gradeLevel
       FROM grades g JOIN students s ON s.id = g.studentId WHERE g.id = ?`,
    )
    .get(req.params.id)!;
  res.json({ ...row, isPublished: Number(row.isPublished) === 1 });
});

app.delete('/api/admin/grades/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM grades WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'نمره یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Parent Visits
app.patch('/api/admin/parent-visits/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM parent_visits WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'درخواست ملاقات یافت نشد.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const status = typeof body.status === 'string' ? body.status.trim() : String(existing.status);
  const adminNote = typeof body.adminNote === 'string' ? body.adminNote.trim().slice(0, 500) : String(existing.adminNote ?? '');

  if (!VALID_VISIT_STATUSES.includes(status as (typeof VALID_VISIT_STATUSES)[number])) {
    res.status(400).json({ error: 'وضعیت انتخاب‌شده معتبر نیست.' });
    return;
  }

  db.prepare('UPDATE parent_visits SET status = ?, adminNote = ? WHERE id = ?').run(status, adminNote, req.params.id);
  res.json(db.prepare('SELECT * FROM parent_visits WHERE id = ?').get(req.params.id));
});

app.delete('/api/admin/parent-visits/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM parent_visits WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'درخواست یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Registrations
app.patch('/api/admin/registrations/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const existing = db.prepare('SELECT * FROM registrations WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'درخواست ثبت‌نام یافت نشد.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const status = typeof body.status === 'string' ? body.status.trim() : String(existing.status);
  const adminNote = typeof body.adminNote === 'string' ? body.adminNote.trim().slice(0, 500) : String(existing.adminNote ?? '');

  if (!VALID_REG_STATUSES.includes(status as (typeof VALID_REG_STATUSES)[number])) {
    res.status(400).json({ error: 'وضعیت درخواست معتبر نیست.' });
    return;
  }

  db.prepare('UPDATE registrations SET status = ?, adminNote = ? WHERE id = ?').run(status, adminNote, req.params.id);
  res.json(db.prepare('SELECT * FROM registrations WHERE id = ?').get(req.params.id));
});

app.delete('/api/admin/registrations/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const result = db.prepare('DELETE FROM registrations WHERE id = ?').run(req.params.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'درخواست یافت نشد.' });
    return;
  }
  res.json({ ok: true });
});

// Admin: Settings (About sections & School Contact/Address)
app.put('/api/admin/settings/:key', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const key = req.params.key;
  if (key !== 'school_about' && key !== 'school_contact') {
    res.status(400).json({ error: 'کلید تنظیمات معتبر نیست.' });
    return;
  }
  const payload = req.body && typeof req.body === 'object' ? req.body : {};
  const now = new Date().toISOString();

  if (key === 'school_about') {
    const clean = {
      management: typeof payload.management === 'string' ? payload.management.trim().slice(0, 3000) : '',
      educationalGoals: typeof payload.educationalGoals === 'string' ? payload.educationalGoals.trim().slice(0, 3000) : '',
      culturalActivities: typeof payload.culturalActivities === 'string' ? payload.culturalActivities.trim().slice(0, 3000) : '',
      facilities: typeof payload.facilities === 'string' ? payload.facilities.trim().slice(0, 3000) : '',
      staff: typeof payload.staff === 'string' ? payload.staff.trim().slice(0, 3000) : '',
    };
    db.prepare('INSERT OR REPLACE INTO settings (key, value, updatedAt) VALUES (?, ?, ?)').run(
      key,
      JSON.stringify(clean),
      now,
    );
    res.json(clean);
    return;
  }

  const cleanContact = {
    provinceCity: 'اصفهان',
    detailedAddress: typeof payload.detailedAddress === 'string' ? payload.detailedAddress.trim().slice(0, 500) : '',
    phone: typeof payload.phone === 'string' ? payload.phone.trim().slice(0, 40) : '',
    mapUrl: sanitizeImageUrl(payload.mapUrl) ?? '',
  };
  db.prepare('INSERT OR REPLACE INTO settings (key, value, updatedAt) VALUES (?, ?, ?)').run(
    key,
    JSON.stringify(cleanContact),
    now,
  );
  res.json(cleanContact);
});

async function startServer(): Promise<void> {
  const port = Number(process.env.PORT) || 3000;
  const distDir = path.resolve(process.cwd(), 'dist');

  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Sadat High School server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
