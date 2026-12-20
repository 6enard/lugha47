import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import type { ReactNode } from 'react';

/* ── LoadingScreen ──────────────────────────────────── */
export function LoadingScreen({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-forest-50/60 to-white px-4">
      <div className="relative w-20 h-20 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-forest-100 border-t-forest-600 animate-spin" />
        <img
          src="/logo2.0.jpeg"
          alt=""
          className="absolute inset-0 m-auto w-12 h-12 object-contain"
        />
      </div>
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold text-forest-700 font-heading tracking-tight">LUGHA47</span>
        <span className="text-ink-400 font-medium text-sm">{label}</span>
      </div>
      <div className="mt-4 flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full bg-forest-400 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s`, animationDuration: '1s' }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── ScreenHeader ───────────────────────────────────── */
interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  icon?: ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  backLabel = 'Back',
  icon,
}: ScreenHeaderProps) {
  return (
    <div className="mb-8">
      {onBack && (
        <button
          onClick={onBack}
          className="group flex items-center gap-1.5 text-forest-700 font-semibold text-sm mb-4 transition-all duration-200 hover:gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-300 rounded-lg px-1"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="text-xs transition-transform group-hover:-translate-x-0.5" />
          {backLabel}
        </button>
      )}
      <div className="flex items-start gap-3">
        {icon && <div className="flex-shrink-0 mt-1">{icon}</div>}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink-900 leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-ink-500 mt-1 text-sm md:text-base">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── ProgressBar ────────────────────────────────────── */
interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
}

export function ProgressBar({ current, total, className = '' }: ProgressBarProps) {
  const segments = Array.from({ length: total }, (_, i) => i);
  return (
    <div className={`flex gap-1.5 ${className}`}>
      {segments.map((idx) => (
        <div
          key={idx}
          className={`h-2.5 flex-1 rounded-full transition-all duration-300 ${
            idx < current
              ? 'bg-forest-500'
              : idx === current
              ? 'bg-forest-400'
              : 'bg-gray-200'
          }`}
        />
      ))}
    </div>
  );
}

/* ── StatPill ───────────────────────────────────────── */
interface StatPillProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  variant?: 'forest' | 'sun' | 'lake';
}

export function StatPill({
  icon,
  label,
  value,
  variant = 'forest',
}: StatPillProps) {
  const styles = {
    forest: 'bg-forest-50 text-forest-700 border-forest-200',
    sun: 'bg-sun-50 text-sun-700 border-sun-200',
    lake: 'bg-lake-50 text-lake-700 border-lake-200',
  };
  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full border font-semibold text-sm ${styles[variant]}`}
    >
      {icon}
      <span className="text-xs text-ink-400 font-medium hidden sm:inline">{label}</span>
      <span>{value}</span>
    </div>
  );
}
