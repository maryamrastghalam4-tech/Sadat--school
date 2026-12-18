import React from 'react';

export function SchoolEmblem({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="12"
        className="fill-[#EDE2F8] dark:fill-[#2D203E] stroke-[#9B72C5] dark:stroke-[#B892E0]"
        strokeWidth="1.5"
      />
      <path
        d="M14 31C17.5 29 21.5 29 24 31C26.5 29 30.5 29 34 31V18C30.5 16 26.5 16 24 18C21.5 16 17.5 16 14 18V31Z"
        className="stroke-[#68418D] dark:stroke-[#DCC5F2]"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 18V31"
        className="stroke-[#68418D] dark:stroke-[#DCC5F2]"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M24 11C25.5 13 27 14 29 14C27 14 25.5 15 24 17C22.5 15 21 14 19 14C21 14 22.5 13 24 11Z"
        className="fill-[#9B72C5] dark:fill-[#DCC5F2]"
      />
    </svg>
  );
}

export function FloralCorner({
  position = 'top-left',
  className = '',
}: {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}) {
  const rotation =
    position === 'top-left'
      ? ''
      : position === 'top-right'
        ? '-scale-x-100'
        : position === 'bottom-left'
          ? '-scale-y-100'
          : '-scale-x-100 -scale-y-100';

  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${rotation} ${className}`}
      aria-hidden="true"
    >
      <path
        d="M12 12C45 18 70 40 82 74C52 64 26 42 12 12Z"
        className="fill-[#DCC5F2]/35 dark:fill-[#9B72C5]/15"
      />
      <path
        d="M16 16C48 12 86 24 112 46C80 48 44 38 16 16Z"
        className="fill-[#F8E5EF]/50 dark:fill-[#68418D]/20"
      />
      <path
        d="M14 18C18 54 32 92 56 122C50 86 36 48 14 18Z"
        className="fill-[#EDE2F8]/60 dark:fill-[#9B72C5]/15"
      />
      <circle cx="48" cy="48" r="10" className="fill-[#DCC5F2]/40 dark:fill-[#B892E0]/15" />
      <circle cx="48" cy="48" r="4" className="fill-[#9B72C5]/35 dark:fill-[#DCC5F2]/25" />
      <circle cx="88" cy="30" r="6" className="fill-[#F8E5EF]/70 dark:fill-[#9B72C5]/20" />
      <circle cx="30" cy="88" r="6" className="fill-[#DCC5F2]/45 dark:fill-[#9B72C5]/20" />
    </svg>
  );
}

export function SafeImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string | null | undefined;
  alt: string;
  fallbackTitle?: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EDE2F8] via-[#F8E5EF] to-[#DCC5F2] dark:from-[#261B36] dark:via-[#2E1E3E] dark:to-[#1E1629] text-[#68418D] dark:text-[#DCC5F2] p-6 text-center ${className}`}
      >
        <SchoolEmblem className="w-12 h-12 mb-2 opacity-80" />
        {fallbackTitle && (
          <span className="text-xs font-medium opacity-80 line-clamp-2 max-w-[200px]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
