import { Menu, Plus, RefreshCw, RotateCcw } from 'lucide-react';
import { NavSection } from '../types';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onRefresh: () => void;
  onOpenAddPharmacy: () => void;
  onOpenAddUser: () => void;
  onRetryAllFailed: () => void;
  failedCount: number;
  isRefreshing: boolean;
}

const SECTION_TITLES: Record<NavSection, string> = {
  [NavSection.Dashboard]: 'داشبورد زنده',
  [NavSection.Pharmacies]: 'مدیریت داروخانه‌ها',
  [NavSection.Users]: 'کاربران و دسترسی‌ها',
  [NavSection.Queue]: 'صف انتظار آفلاین',
};

export function TopBar({
  activeSection,
  onOpenMobileMenu,
  onRefresh,
  onOpenAddPharmacy,
  onOpenAddUser,
  onRetryAllFailed,
  failedCount,
  isRefreshing,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="باز کردن منو"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline font-mono text-slate-400 whitespace-nowrap shrink-0">
            Anbarify
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="truncate text-base sm:text-lg font-semibold text-slate-900">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {activeSection === NavSection.Dashboard && (
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <RefreshCw
              className={`h-4 w-4 text-slate-500 ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span>بروزرسانی وضعیت</span>
          </button>
        )}

        {activeSection === NavSection.Pharmacies && (
          <button
            type="button"
            onClick={onOpenAddPharmacy}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
          >
            <Plus className="h-4 w-4" />
            <span>افزودن داروخانه</span>
          </button>
        )}

        {activeSection === NavSection.Users && (
          <button
            type="button"
            onClick={onOpenAddUser}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
          >
            <Plus className="h-4 w-4" />
            <span>کاربر جدید</span>
          </button>
        )}

        {activeSection === NavSection.Queue && (
          <button
            type="button"
            onClick={onRetryAllFailed}
            disabled={failedCount === 0}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              failedCount > 0
                ? 'bg-teal-700 text-white hover:bg-teal-800'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            <span>تلاش مجدد ناموفق‌ها</span>
          </button>
        )}
      </div>
    </header>
  );
}
