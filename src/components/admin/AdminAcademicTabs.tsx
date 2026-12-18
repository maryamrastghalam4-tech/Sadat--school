import React from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import type {
  AdminOverviewData,
  GradeLevel,
  GradeRecord,
  HomeworkItem,
  StudentRecord,
  Weekday,
  WeeklyScheduleItem,
} from '../../types';
import { api } from '../../services/api';
import { formatScore, isValidIranMobile, toEnglishDigits, toPersianDigits } from '../../utils/persian';
import { ConfirmDeleteModal } from './AdminConfirmModal';

const GRADES: GradeLevel[] = ['هفتم', 'هشتم', 'نهم'];
const WEEKDAYS: Weekday[] = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'];

// ==================== STUDENTS MANAGER ====================
export function AdminStudentsTab({
  students,
  onReload,
  onNotify,
}: {
  students: StudentRecord[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [fullName, setFullName] = React.useState('');
  const [gradeLevel, setGradeLevel] = React.useState<GradeLevel>('هفتم');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isActive, setIsActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<StudentRecord | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setGradeLevel('هفتم');
    setPhone('');
    setPassword('');
    setIsActive(true);
  };

  const handleEdit = (s: StudentRecord) => {
    setEditingId(s.id);
    setFullName(s.fullName);
    setGradeLevel(s.gradeLevel);
    setPhone(s.phone);
    setPassword('');
    setIsActive(s.isActive);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = toEnglishDigits(phone).replace(/\s+/g, '');
    if (fullName.trim().length < 3 || !isValidIranMobile(cleanPhone)) {
      onNotify('err', 'نام کامل و شماره تلفن همراه معتبر (۰۹...) الزامی است.');
      return;
    }
    if (!editingId && password.length < 4) {
      onNotify('err', 'برای ثبت دانش‌آموز جدید، رمز عبور حداقل ۴ کاراکتری وارد کنید.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await api.updateStudent(editingId, {
          fullName: fullName.trim(),
          gradeLevel,
          phone: cleanPhone,
          isActive,
          ...(password ? { password } : {}),
        });
        onNotify('ok', 'اطلاعات دانش‌آموز با موفقیت ویرایش شد.');
      } else {
        await api.createStudent({
          fullName: fullName.trim(),
          gradeLevel,
          phone: cleanPhone,
          password,
          isActive,
        });
        onNotify('ok', 'حساب دانش‌آموز جدید با موفقیت ایجاد شد.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ذخیره اطلاعات دانش‌آموز.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.deleteStudent(deleteTarget.id);
      onNotify('ok', 'حساب دانش‌آموز حذف شد.');
      setDeleteTarget(null);
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در حذف دانش‌آموز.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-4 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          {editingId ? 'ویرایش دانش‌آموز' : 'افزودن دانش‌آموز جدید'}
        </h3>

        <div className="space-y-1">
          <label className="block text-xs font-medium">نام و نام خانوادگی</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium">پایه تحصیلی</label>
          <select
            value={gradeLevel}
            onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                پایه {g}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium">شماره تلفن همراه</label>
          <input
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09130000000"
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium">
            {editingId ? 'رمز عبور جدید (اختیاری)' : 'رمز عبور اولیه'}
          </label>
          <input
            type="password"
            dir="ltr"
            required={!editingId}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-left"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="rounded accent-[#68418D]"
          />
          <span>حساب کاربری فعال باشد</span>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'ذخیره تغییرات' : 'ثبت دانش‌آموز'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 text-xs font-semibold"
            >
              انصراف
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-8 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] overflow-hidden">
        <div className="p-5 border-b border-[#EDE2F8] dark:border-[#68418D]/30 flex items-center justify-between">
          <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
            فهرست دانش‌آموزان ({toPersianDigits(students.length)})
          </h3>
        </div>

        {students.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
            هنوز دانش‌آموزی ثبت نشده است.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-[#F5EFFB] dark:bg-[#261B36] text-xs text-[#4A2B68] dark:text-[#EDE2F8]">
                <tr>
                  <th className="py-3 px-4">نام و نام خانوادگی</th>
                  <th className="py-3 px-4">پایه</th>
                  <th className="py-3 px-4">شماره همراه</th>
                  <th className="py-3 px-4">وضعیت</th>
                  <th className="py-3 px-4">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE2F8] dark:divide-[#68418D]/30">
                {students.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-semibold">{s.fullName}</td>
                    <td className="py-3 px-4">{s.gradeLevel}</td>
                    <td className="py-3 px-4 tabular-nums" dir="ltr">
                      {toPersianDigits(s.phone)}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      <span
                        className={
                          s.isActive
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-red-600 dark:text-red-300'
                        }
                      >
                        {s.isActive ? 'فعال' : 'غیرفعال'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(s)}
                          aria-label={`ویرایش ${s.fullName}`}
                          className="p-1.5 rounded-lg hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          aria-label={`حذف ${s.fullName}`}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDeleteModal
          title="حذف حساب دانش‌آموز"
          message={`آیا از حذف حساب «${deleteTarget.fullName}» و تمام نمرات و سوابق مرتبط اطمینان دارید؟`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          busy={saving}
        />
      )}
    </div>
  );
}

// ==================== HOMEWORK MANAGER ====================
export function AdminHomeworkTab({
  homework,
  onReload,
  onNotify,
}: {
  homework: HomeworkItem[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [gradeLevel, setGradeLevel] = React.useState<GradeLevel>('هفتم');
  const [subject, setSubject] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [teacherName, setTeacherName] = React.useState('');
  const [assignedDate, setAssignedDate] = React.useState('');
  const [dueDate, setDueDate] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<HomeworkItem | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setGradeLevel('هفتم');
    setSubject('');
    setTitle('');
    setTeacherName('');
    setAssignedDate('');
    setDueDate('');
    setDescription('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        gradeLevel,
        subject: subject.trim(),
        title: title.trim(),
        teacherName: teacherName.trim(),
        assignedDate: assignedDate.trim() || dueDate.trim(),
        dueDate: dueDate.trim(),
        description: description.trim(),
      };
      if (editingId) {
        await api.updateHomework(editingId, payload);
        onNotify('ok', 'تکلیف با موفقیت ویرایش شد.');
      } else {
        await api.createHomework(payload);
        onNotify('ok', 'تکلیف جدید ثبت شد.');
      }
      resetForm();
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ثبت تکلیف.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await api.deleteHomework(deleteTarget.id);
      onNotify('ok', 'تکلیف حذف شد.');
      setDeleteTarget(null);
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در حذف تکلیف.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3.5 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          {editingId ? 'ویرایش تکلیف' : 'ثبت تکلیف جدید'}
        </h3>

        <select
          value={gradeLevel}
          onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        >
          {GRADES.map((g) => (
            <option key={g} value={g}>
              پایه {g}
            </option>
          ))}
        </select>

        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="نام درس (مثال: ریاضی)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان تکلیف"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <input
          type="text"
          value={teacherName}
          onChange={(e) => setTeacherName(e.target.value)}
          placeholder="نام دبیر (اختیاری)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={assignedDate}
            onChange={(e) => setAssignedDate(e.target.value)}
            placeholder="تاریخ ثبت (مثال: ۱۴۰۵/۰۹/۰۳)"
            className="w-full px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-xs"
          />
          <input
            type="text"
            required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            placeholder="مهلت تحویل (مثال: ۱۴۰۵/۰۹/۰۷)"
            className="w-full px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-xs"
          />
        </div>

        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="شرح تکلیف"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] text-white text-xs font-semibold"
          >
            {editingId ? 'بروزرسانی تکلیف' : 'ثبت تکلیف'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-2.5 rounded-xl border border-[#DCC5F2] text-xs"
            >
              انصراف
            </button>
          )}
        </div>
      </form>

      <div className="lg:col-span-8 space-y-3">
        {homework.length === 0 ? (
          <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
            هنوز تکلیفی ثبت نشده است.
          </div>
        ) : (
          homework.map((hw) => (
            <div
              key={hw.id}
              className="rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#9B72C5]">
                  پایه {hw.gradeLevel} · {hw.subject} {hw.teacherName ? `· ${hw.teacherName}` : ''}
                </p>
                <h4 className="text-base font-bold text-[#3B2154] dark:text-white">{hw.title}</h4>
                <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE]">{hw.description}</p>
                <p className="text-xs text-[#6E568C] dark:text-[#C9B8DE] tabular-nums">
                  ثبت: {toPersianDigits(hw.assignedDate)} · مهلت: {toPersianDigits(hw.dueDate)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(hw.id);
                    setGradeLevel(hw.gradeLevel);
                    setSubject(hw.subject);
                    setTitle(hw.title);
                    setTeacherName(hw.teacherName);
                    setAssignedDate(hw.assignedDate);
                    setDueDate(hw.dueDate);
                    setDescription(hw.description);
                  }}
                  className="p-2 rounded-lg hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2]"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(hw)}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {deleteTarget && (
        <ConfirmDeleteModal
          title="حذف تکلیف"
          message={`آیا تکلیف «${deleteTarget.title}» حذف شود؟`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          busy={saving}
        />
      )}
    </div>
  );
}

// ==================== WEEKLY SCHEDULE MANAGER ====================
export function AdminSchedulesTab({
  schedules,
  onReload,
  onNotify,
}: {
  schedules: WeeklyScheduleItem[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [gradeLevel, setGradeLevel] = React.useState<GradeLevel>('هفتم');
  const [dayOfWeek, setDayOfWeek] = React.useState<Weekday>('شنبه');
  const [startTime, setStartTime] = React.useState('08:00');
  const [endTime, setEndTime] = React.useState('09:15');
  const [subject, setSubject] = React.useState('');
  const [teacherName, setTeacherName] = React.useState('');
  const [room, setRoom] = React.useState('');
  const [colorTheme, setColorTheme] = React.useState('lavender');
  const [filterGrade, setFilterGrade] = React.useState<GradeLevel>('هفتم');
  const [saving, setSaving] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        gradeLevel,
        dayOfWeek,
        startTime,
        endTime,
        subject: subject.trim(),
        teacherName: teacherName.trim(),
        room: room.trim(),
        colorTheme,
      };
      if (editingId) {
        await api.updateSchedule(editingId, payload);
        onNotify('ok', 'زنگ درسی ویرایش شد.');
      } else {
        await api.createSchedule(payload);
        onNotify('ok', 'زنگ درسی به برنامه هفتگی اضافه شد.');
      }
      setEditingId(null);
      setSubject('');
      setTeacherName('');
      setRoom('');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ذخیره برنامه.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteSchedule(id);
      onNotify('ok', 'زنگ درسی حذف شد.');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در حذف زنگ درسی.');
    }
  };

  const filtered = schedules.filter((s) => s.gradeLevel === filterGrade);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3.5 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          {editingId ? 'ویرایش برنامه کلاسی' : 'افزودن به برنامه هفتگی'}
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={gradeLevel}
            onChange={(e) => setGradeLevel(e.target.value as GradeLevel)}
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                پایه {g}
              </option>
            ))}
          </select>
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value as Weekday)}
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          >
            {WEEKDAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            dir="ltr"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            placeholder="08:00"
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-center"
          />
          <input
            type="text"
            dir="ltr"
            required
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            placeholder="09:15"
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-center"
          />
        </div>

        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="نام درس"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={teacherName}
            onChange={(e) => setTeacherName(e.target.value)}
            placeholder="نام دبیر (اختیاری)"
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          />
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="شماره کلاس"
            className="px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          />
        </div>

        <select
          value={colorTheme}
          onChange={(e) => setColorTheme(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        >
          <option value="lavender">رنگ یاسی</option>
          <option value="pink">رنگ صورتی ملایم</option>
          <option value="lilac">رنگ بنفش روشن</option>
          <option value="mint">رنگ سبز نعنایی</option>
          <option value="sky">رنگ آبی آسمانی</option>
        </select>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] text-white text-xs font-semibold"
        >
          {editingId ? 'بروزرسانی زنگ' : 'افزودن زنگ درسی'}
        </button>
      </form>

      <div className="lg:col-span-8 space-y-4">
        <div className="flex items-center gap-2">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setFilterGrade(g)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                filterGrade === g
                  ? 'bg-[#68418D] text-white'
                  : 'bg-white dark:bg-[#1E1629] border border-[#DCC5F2]/70 dark:border-[#68418D]/40'
              }`}
            >
              پایه {g}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
            برنامه هفتگی برای پایه {filterGrade} هنوز ثبت نشده است.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((slot) => (
              <div
                key={slot.id}
                className="rounded-2xl border border-[#DCC5F2]/70 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-semibold text-[#9B72C5] tabular-nums">
                    {slot.dayOfWeek} · {toPersianDigits(slot.startTime)} تا {toPersianDigits(slot.endTime)}
                  </p>
                  <p className="text-sm font-bold text-[#3B2154] dark:text-white mt-0.5">
                    {slot.subject}{' '}
                    {slot.teacherName ? `(${slot.teacherName})` : ''}
                    {slot.room ? ` · کلاس ${toPersianDigits(slot.room)}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(slot.id);
                      setGradeLevel(slot.gradeLevel);
                      setDayOfWeek(slot.dayOfWeek);
                      setStartTime(slot.startTime);
                      setEndTime(slot.endTime);
                      setSubject(slot.subject);
                      setTeacherName(slot.teacherName);
                      setRoom(slot.room);
                      setColorTheme(slot.colorTheme);
                    }}
                    className="p-2 rounded-lg hover:bg-[#EDE2F8] dark:hover:bg-[#2F2142] text-[#68418D] dark:text-[#DCC5F2]"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(slot.id)}
                    className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==================== GRADES & REPORT CARD MANAGER ====================
export function AdminGradesTab({
  students,
  grades,
  onReload,
  onNotify,
}: {
  students: AdminOverviewData['students'];
  grades: GradeRecord[];
  onReload: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', msg: string) => void;
}) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [studentId, setStudentId] = React.useState('');
  const [subject, setSubject] = React.useState('');
  const [term, setTerm] = React.useState('نوبت اول');
  const [continuousScore, setContinuousScore] = React.useState('18');
  const [finalScore, setFinalScore] = React.useState('19');
  const [teacherNote, setTeacherNote] = React.useState('');
  const [isPublished, setIsPublished] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (!studentId && students.length > 0) {
      setStudentId(students[0].id);
    }
  }, [students, studentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cont = Number(toEnglishDigits(continuousScore));
    const fin = Number(toEnglishDigits(finalScore));
    if (!studentId) {
      onNotify('err', 'ابتدا باید دانش‌آموزی در سیستم ثبت شده باشد.');
      return;
    }
    if (Number.isNaN(cont) || Number.isNaN(fin) || cont < 0 || cont > 20 || fin < 0 || fin > 20) {
      onNotify('err', 'نمرات مستمر و پایانی باید بین ۰ تا ۲۰ باشند.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.updateGrade(editingId, {
          subject: subject.trim(),
          term: term.trim(),
          continuousScore: cont,
          finalScore: fin,
          teacherNote: teacherNote.trim(),
          isPublished,
        });
        onNotify('ok', 'نمره کارنامه ویرایش شد.');
      } else {
        await api.createGrade({
          studentId,
          subject: subject.trim(),
          term: term.trim(),
          continuousScore: cont,
          finalScore: fin,
          teacherNote: teacherNote.trim(),
          isPublished,
        });
        onNotify('ok', 'نمره در کارنامه ثبت شد.');
      }
      setEditingId(null);
      setSubject('');
      setTeacherNote('');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در ثبت نمره.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteGrade(id);
      onNotify('ok', 'نمره حذف شد.');
      await onReload();
    } catch (err) {
      onNotify('err', err instanceof Error ? err.message : 'خطا در حذف نمره.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] p-5 space-y-3.5 h-fit"
      >
        <h3 className="text-base font-bold text-[#4A2B68] dark:text-white">
          {editingId ? 'ویرایش نمره' : 'ثبت نمره کارنامه'}
        </h3>

        {!editingId && (
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
          >
            {students.length === 0 ? (
              <option value="">دانش‌آموزی ثبت نشده است</option>
            ) : (
              students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} (پایه {s.gradeLevel})
                </option>
              ))
            )}
          </select>
        )}

        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="نام درس"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <input
          type="text"
          required
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="نوبت (مثال: نوبت اول)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs mb-1">نمره مستمر</label>
            <input
              type="text"
              dir="ltr"
              required
              value={continuousScore}
              onChange={(e) => setContinuousScore(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-center"
            />
          </div>
          <div>
            <label className="block text-xs mb-1">نمره پایانی</label>
            <input
              type="text"
              dir="ltr"
              required
              value={finalScore}
              onChange={(e) => setFinalScore(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm text-center"
            />
          </div>
        </div>

        <input
          type="text"
          value={teacherNote}
          onChange={(e) => setTeacherNote(e.target.value)}
          placeholder="توضیح دبیر (اختیاری)"
          className="w-full px-3.5 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 bg-[#FCFAFF] dark:bg-[#261B36] text-sm"
        />

        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="rounded accent-[#68418D]"
          />
          <span>انتشار در کارنامه دانش‌آموز</span>
        </label>

        <button
          type="submit"
          disabled={saving || students.length === 0}
          className="w-full py-2.5 rounded-xl bg-[#68418D] hover:bg-[#553277] disabled:opacity-60 text-white text-xs font-semibold"
        >
          {editingId ? 'ذخیره تغییرات نمره' : 'ثبت نمره'}
        </button>
      </form>

      <div className="lg:col-span-8 rounded-2xl border border-[#DCC5F2]/80 dark:border-[#68418D]/40 bg-white dark:bg-[#1E1629] overflow-hidden">
        {grades.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#6E568C] dark:text-[#C9B8DE]">
            هنوز نمره‌ای در سیستم ثبت نشده است.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-[#F5EFFB] dark:bg-[#261B36] text-xs text-[#4A2B68] dark:text-[#EDE2F8]">
                <tr>
                  <th className="py-3 px-4">دانش‌آموز</th>
                  <th className="py-3 px-4">درس / نوبت</th>
                  <th className="py-3 px-4">مستمر</th>
                  <th className="py-3 px-4">پایانی</th>
                  <th className="py-3 px-4">کل</th>
                  <th className="py-3 px-4">وضعیت</th>
                  <th className="py-3 px-4">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE2F8] dark:divide-[#68418D]/30">
                {grades.map((g) => (
                  <tr key={g.id}>
                    <td className="py-3 px-4 font-semibold">
                      {g.studentName}
                      <span className="block text-xs font-normal text-[#6E568C]">
                        پایه {g.gradeLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {g.subject}
                      <span className="block text-xs text-[#6E568C]">{g.term}</span>
                    </td>
                    <td className="py-3 px-4 tabular-nums">{formatScore(g.continuousScore)}</td>
                    <td className="py-3 px-4 tabular-nums">{formatScore(g.finalScore)}</td>
                    <td className="py-3 px-4 font-bold text-[#68418D] dark:text-[#DCC5F2] tabular-nums">
                      {formatScore(g.totalScore)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {g.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(g.id);
                            setStudentId(g.studentId);
                            setSubject(g.subject);
                            setTerm(g.term);
                            setContinuousScore(String(g.continuousScore));
                            setFinalScore(String(g.finalScore));
                            setTeacherNote(g.teacherNote);
                            setIsPublished(g.isPublished);
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#EDE2F8] text-[#68418D]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(g.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
