import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export { DATA_DIR, UPLOADS_DIR };

export const db = new DatabaseSync(path.join(DATA_DIR, 'sadat.db'));

export function initDatabase(): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      fullName TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      passwordHash TEXT NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      fullName TEXT NOT NULL,
      gradeLevel TEXT NOT NULL,
      phone TEXT NOT NULL,
      passwordHash TEXT NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS news (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      imageUrl TEXT,
      publishDate TEXT NOT NULL,
      isPublished INTEGER NOT NULL DEFAULT 1,
      highlights TEXT NOT NULL DEFAULT '[]',
      hashtags TEXT NOT NULL DEFAULT '[]',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL,
      imageUrl TEXT NOT NULL,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      imageUrl TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS homework (
      id TEXT PRIMARY KEY,
      gradeLevel TEXT NOT NULL,
      subject TEXT NOT NULL,
      title TEXT NOT NULL,
      teacherName TEXT,
      assignedDate TEXT NOT NULL,
      dueDate TEXT NOT NULL,
      description TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS homework_submissions (
      id TEXT PRIMARY KEY,
      homeworkId TEXT NOT NULL,
      studentId TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'انجام نشده',
      updatedAt TEXT NOT NULL,
      UNIQUE(homeworkId, studentId),
      FOREIGN KEY (homeworkId) REFERENCES homework(id) ON DELETE CASCADE,
      FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS weekly_schedules (
      id TEXT PRIMARY KEY,
      gradeLevel TEXT NOT NULL,
      dayOfWeek TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      subject TEXT NOT NULL,
      teacherName TEXT,
      room TEXT,
      colorTheme TEXT NOT NULL DEFAULT 'lavender',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS grades (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      subject TEXT NOT NULL,
      term TEXT NOT NULL,
      continuousScore REAL NOT NULL,
      finalScore REAL NOT NULL,
      totalScore REAL NOT NULL,
      teacherNote TEXT,
      isPublished INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS parent_visits (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      parentName TEXT NOT NULL,
      studentName TEXT NOT NULL,
      gradeLevel TEXT NOT NULL,
      preferredDate TEXT NOT NULL,
      topic TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'در انتظار بررسی',
      adminNote TEXT,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (studentId) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      studentFullName TEXT NOT NULL,
      gradeLevel TEXT NOT NULL,
      parentFullName TEXT NOT NULL,
      parentPhone TEXT NOT NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'در انتظار بررسی',
      adminNote TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS revoked_tokens (
      jti TEXT PRIMARY KEY,
      expiresAt INTEGER NOT NULL
    );
  `);

  seedInitialPublicData();
}

function seedInitialPublicData(): void {
  const now = new Date().toISOString();

  const newsCount = db.prepare('SELECT COUNT(*) AS count FROM news').get() as { count: number };
  if (newsCount.count === 0) {
    const insertNews = db.prepare(`
      INSERT INTO news (id, title, subtitle, summary, content, category, imageUrl, publishDate, isPublished, highlights, hashtags, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertNews.run(
      'news-nazr-ketab',
      '📚💛 نذر کتاب، نذر دانایی',
      'هفته کتاب و کتابخوانی گرامی باد',
      'به مناسبت هفته کتاب و کتابخوانی و در ایام شهادت حضرت زهرا (س)، دبیرستان دخترانه سادات میزبان کتاب‌های سالم و خواندنی شما برای ترویج فرهنگ مطالعه و دانایی است.',
      `گاهی زیباترین هدیه‌ای که می‌توانیم به دیگری ببخشیم، یک کتاب است...

کتابی که شاید برای ما خوانده شده باشد، اما برای دیگری آغاز یک دنیای تازه باشد. 🌱

با اهدای کتاب‌های سالم و خواندنی، می‌توانیم:

✨ فرهنگ مطالعه را گسترش دهیم.

✨ چراغ دانایی را روشن‌تر کنیم.

✨ فرصت یادگیری را به دیگران هدیه دهیم.

✨ مهربانی را در کنار دانایی ترویج کنیم.

بیایید کتاب‌هایی را که دیگر به آن‌ها نیاز نداریم، بهانه‌ای برای رشد و آگاهی دیگران کنیم.

✅ در ایام شهادت حضرت زهرا سلام الله علیها، مادر مهربانی ها و به نیابت از ایشان پذیرای کتاب های ارزشمند شما عزیزان به مدرسه هستیم. 🌷🙏✨

قطعا یک کتاب از شما، هزاران صفحه دانایی برای دیگری... 💚`,
      'مذهبی و مناسبتی',
      '/src/assets/images/news_book_charity_1796320335699.jpg',
      'آبان‌ماه',
      1,
      JSON.stringify([
        'اهدای کتاب‌های سالم و خواندنی در ایام شهادت حضرت زهرا (س)',
        'ترویج فرهنگ کتاب‌خوانی و گسترش دانایی در مدرسه',
      ]),
      JSON.stringify([
        '#نذر_کتاب',
        '#نذر_دانایی',
        '#فرهنگ_کتابخوانی',
        '#مدرسه_مهربانی',
        '#اهدای_کتاب',
        '#دبیرستان_دخترانه_سادات_دوره_اول',
      ]),
      now,
      now,
    );

    insertNews.run(
      'news-continuous-exams',
      'اطلاعیه برنامه امتحانات مستمر',
      null,
      'زمان امتحانات مستمر از دوم آذر لغایت نوزده آذر و شروع امتحان رأس ساعت ۷:۳۰ صبح می‌باشد. حضور حداقل ۱۰ دقیقه قبل از شروع و عدم همراه داشتن وسایل الکترونیکی الزامی است.',
      `عرض سلام و ادب . 🌷

📝 احتراما تاریخ امتحانات مستمر خدمتتان ارسال می شود:

دوم آذر لغایت نوزده آذر

دانش آموزان عزیز به نکات زیر توجه نمائید:

۱ - شروع امتحان راس ساعت ۷:۳۰ صبح می باشد .

۲ - حداقل ۱۰ دقیقه قبل از شروع امتحان در مدرسه حضور داشته باشید .

۳ - به همراه داشتن هرگونه وسیله الکترونیکی ( ساعت هوشمند ، ایرپاد و ... ) ممنوع می باشد.

با تشکر 🌷`,
      'امتحانات',
      null,
      'آذرماه',
      1,
      JSON.stringify([
        'زمان امتحانات: دوم آذر لغایت نوزده آذر',
        'شروع امتحان: ساعت ۷:۳۰ صبح',
        'زمان حضور: حداقل ۱۰ دقیقه قبل',
        'همراه داشتن وسایل الکترونیکی ممنوع است.',
      ]),
      JSON.stringify([
        '#برنامه_امتحانات_مستمر',
        '#دبیرستان_دخترانه_سادات_دوره_اول',
      ]),
      now,
      now,
    );
  }

  const galleryCount = db.prepare('SELECT COUNT(*) AS count FROM gallery').get() as { count: number };
  if (galleryCount.count === 0) {
    const insertGallery = db.prepare(`
      INSERT INTO gallery (id, title, description, category, imageUrl, sortOrder, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insertGallery.run(
      'gallery-ceremony-pink',
      'دکوراسیون و تزئینات مراسم مدرسه',
      'دکوراسیون و تزئینات مراسم مدرسه با پارچه‌های صورتی و گل‌های بادکنکی',
      'مراسم مدرسه',
      '/assets/aistudio/photo_31792762097_x_8f8152ff.jfif',
      1,
      now,
    );

    insertGallery.run(
      'gallery-cultural-quran',
      'فضای فرهنگی و مذهبی مدرسه',
      'فضای فرهنگی و مذهبی مدرسه با پارچه سبز، قرآن و وسایل تزئینی',
      'مناسبت‌های مذهبی',
      '/assets/aistudio/photo_31792762969_x_416bd856.jfif',
      2,
      now,
    );

    insertGallery.run(
      'gallery-academic-opening',
      'فضاسازی مراسم آغاز سال تحصیلی',
      'فضاسازی مراسم آغاز سال تحصیلی با دکور بنفش، گل‌های تزئینی و بنر خوشامدگویی',
      'مراسم مدرسه',
      '/assets/aistudio/photo_31792774108_x_87ab7960.jfif',
      3,
      now,
    );
  } else {
    const migrateGalleryImage = db.prepare('UPDATE gallery SET imageUrl = ? WHERE imageUrl = ?');
    migrateGalleryImage.run(
      '/assets/aistudio/photo_31792762097_x_8f8152ff.jfif',
      '/src/assets/images/gallery_ceremony_pink_1796320334430.jpg',
    );
    migrateGalleryImage.run(
      '/assets/aistudio/photo_31792762969_x_416bd856.jfif',
      '/src/assets/images/gallery_cultural_quran_1796320334644.jpg',
    );
    migrateGalleryImage.run(
      '/assets/aistudio/photo_31792774108_x_87ab7960.jfif',
      '/src/assets/images/gallery_academic_opening_1796320334328.jpg',
    );
  }

  const upsertSetting = db.prepare(`
    INSERT OR IGNORE INTO settings (key, value, updatedAt)
    VALUES (?, ?, ?)
  `);

  upsertSetting.run(
    'school_about',
    JSON.stringify({
      management: '',
      educationalGoals: '',
      culturalActivities: '',
      facilities: '',
      staff: '',
    }),
    now,
  );

  upsertSetting.run(
    'school_contact',
    JSON.stringify({
      provinceCity: 'اصفهان',
      detailedAddress: '',
      phone: '',
      mapUrl: '',
    }),
    now,
  );

  // Clean expired revoked tokens on boot
  const nowSec = Math.floor(Date.now() / 1000);
  db.prepare('DELETE FROM revoked_tokens WHERE expiresAt < ?').run(nowSec);
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}
