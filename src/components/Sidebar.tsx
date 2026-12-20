import {
  Activity,
  Building2,
  ListRestart,
  Users,
  X,
} from 'lucide-react';
import { NavSection } from '../types';
import { formatNumberFa } from '../data/mockData';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  attentionQueueCount: number;
  onlineCount: number;
  totalPharmacies: number;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof Activity;
}[] = [
  { id: NavSection.Dashboard, label: 'داشبورد زنده', icon: Activity },
  { id: NavSection.Pharmacies, label: 'مدیریت داروخانه‌ها', icon: Building2 },
  { id: NavSection.Users, label: 'کاربران و دسترسی‌ها', icon: Users },
  { id: NavSection.Queue, label: 'صف انتظار آفلاین', icon: ListRestart },
];

export function Sidebar({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
  attentionQueueCount,
  onlineCount,
  totalPharmacies,
}: SidebarProps) {
  const handleSelect = (section: NavSection) => {
    onSelect(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-l border-slate-200">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
        <button
          type="button"
          onClick={() => handleSelect(NavSection.Dashboard)}
          className="flex items-center gap-3 text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M12 3v18" />
              <path d="M3 12h18" />
              <rect x="4" y="4" width="16" height="16" rx="3" strokeWidth="1.8" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-mono text-[17px] font-semibold tracking-tight text-slate-900 whitespace-nowrap">
              Anbarify
            </span>
            <span className="text-[11px] text-slate-500 whitespace-nowrap">
              کنترل شبکه داروخانه‌ها
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="بستن منو"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="منوی اصلی">
        <div className="mb-2 px-3 text-[11px] font-medium text-slate-400">
          بخش‌های مدیریت
        </div>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const showQueueCount =
              item.id === NavSection.Queue && attentionQueueCount > 0;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    isActive
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        isActive ? 'text-teal-700' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {showQueueCount && (
                    <span className="font-mono text-xs font-semibold tabular-nums text-rose-700 shrink-0">
                      {formatNumberFa(attentionQueueCount)}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 border-t border-slate-100 pt-5 px-3">
          <div className="text-[11px] font-medium text-slate-400 mb-2">
            خلاصه وضعیت شبکه
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 py-1">
            <span>داروخانه‌های آنلاین</span>
            <span className="font-semibold tabular-nums text-emerald-700">
              {formatNumberFa(onlineCount)} از {formatNumberFa(totalPharmacies)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-slate-600 py-1">
            <span>صف نیازمند بررسی</span>
            <span
              className={`font-semibold tabular-nums ${
                attentionQueueCount > 0 ? 'text-amber-700' : 'text-slate-500'
              }`}
            >
              {formatNumberFa(attentionQueueCount)} مورد
            </span>
          </div>
        </div>
      </nav>

      {/* Admin profile footer */}
      <div className="border-t border-slate-200 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
            ار
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-slate-900">
              امیرحسین رضایی
            </div>
            <div className="truncate text-xs text-slate-500">
              مدیر کل · ADMIN
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar (right side in RTL) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:right-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="منوی ناوبری"
        >
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 right-0 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
