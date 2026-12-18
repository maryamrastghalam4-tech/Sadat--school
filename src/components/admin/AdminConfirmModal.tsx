import React from 'react';
import { AlertTriangle, Upload, X } from 'lucide-react';
import { api } from '../../services/api';

export function ConfirmDeleteModal({
  title,
  message,
  onConfirm,
  onCancel,
  busy = false,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        className="bg-white dark:bg-[#1E1629] border border-[#DCC5F2] dark:border-[#68418D]/60 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#3B2154] dark:text-white">{title}</h3>
            <p className="text-sm text-[#5A4673] dark:text-[#D9C7EE] leading-6">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#DCC5F2] dark:border-[#68418D]/50 text-xs font-semibold text-[#5A4673] dark:text-[#D9C7EE]"
          >
            انصراف
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-semibold"
          >
            {busy ? 'در حال حذف...' : 'تأیید و حذف'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ImageUploadField({
  value,
  onChange,
  label = 'تصویر',
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [uploading, setUploading] = React.useState(false);
  const [err, setErr] = React.useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setErr('فقط فرمت‌های PNG، JPG و WEBP مجاز هستند.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErr('حجم تصویر باید کمتر از ۵ مگابایت باشد.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('خواندن فایل با خطا مواجه شد.'));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadImage(dataUrl);
      onChange(res.url);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'خطا در بارگذاری تصویر.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#4A2B68] dark:text-[#EDE2F8]">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#9B72C5] bg-[#F8F3FD] dark:bg-[#261B36] text-xs font-semibold text-[#68418D] dark:text-[#DCC5F2] hover:bg-[#EDE2F8] dark:hover:bg-[#312247] transition-colors">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'در حال بارگذاری...' : 'انتخاب فایل تصویر'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <X className="w-3.5 h-3.5" />
            <span>حذف تصویر</span>
          </button>
        )}
      </div>
      {value && (
        <div className="w-40 aspect-[4/3] rounded-xl overflow-hidden border border-[#DCC5F2] dark:border-[#68418D]/50">
          <img
            src={value}
            alt="پیش‌نمایش"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}
      {err && <p className="text-xs text-red-600 dark:text-red-300">{err}</p>}
    </div>
  );
}
