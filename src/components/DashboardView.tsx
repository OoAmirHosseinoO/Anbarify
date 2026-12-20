import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Search,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  Pharmacy,
  PharmacyStatus,
  QueueItem,
  QueueStatus,
  User,
} from '../types';
import { formatNumberFa } from '../data/mockData';

interface DashboardViewProps {
  pharmacies: Pharmacy[];
  users: User[];
  queueItems: QueueItem[];
  onCopyApiKey: (key: string, pharmacyName: string) => void;
  onToggleStatus: (pharmacyId: string) => void;
  onInspectPharmacyQueue: (pharmacyId: string) => void;
}

type StatusFilter = 'ALL' | PharmacyStatus;

export function DashboardView({
  pharmacies,
  users,
  queueItems,
  onCopyApiKey,
  onToggleStatus,
  onInspectPharmacyQueue,
}: DashboardViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalPharmacies = pharmacies.length;
    const online = pharmacies.filter((p) => p.status === PharmacyStatus.Online).length;
    const offline = totalPharmacies - online;
    const totalUsers = users.length;
    return { totalPharmacies, online, offline, totalUsers };
  }, [pharmacies, users]);

  const onlineRatio =
    stats.totalPharmacies > 0
      ? Math.round((stats.online / stats.totalPharmacies) * 100)
      : 0;

  const filteredPharmacies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pharmacies.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });
  }, [pharmacies, search, statusFilter]);

  const handleCopy = (pharmacy: Pharmacy) => {
    onCopyApiKey(pharmacy.agentApiKey, pharmacy.name);
    setCopiedId(pharmacy.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === pharmacy.id ? null : prev));
    }, 1500);
  };

  return (
    <div className="space-y-8">
      {/* 4 KPI Summary Strip (unified elevation with hairline dividers) */}
      <section aria-label="آمار کلی شبکه">
        <div className="grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          <div className="p-5 sm:p-6 sm:border-b sm:border-l lg:border-b-0 border-slate-200">
            <div className="text-xs font-medium text-slate-500">کل داروخانه‌ها</div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
                {formatNumberFa(stats.totalPharmacies)}
              </span>
              <span className="text-xs text-slate-500">شعبه ثبت‌شده</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 sm:border-b lg:border-b-0 lg:border-l border-slate-200">
            <div className="text-xs font-medium text-slate-500">داروخانه‌های آنلاین</div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-emerald-700">
                {formatNumberFa(stats.online)}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {formatNumberFa(onlineRatio)}٪ فعال
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 sm:border-l border-slate-200">
            <div className="text-xs font-medium text-slate-500">داروخانه‌های آفلاین</div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span
                className={`text-3xl font-semibold tracking-tight tabular-nums ${
                  stats.offline > 0 ? 'text-rose-700' : 'text-slate-900'
                }`}
              >
                {formatNumberFa(stats.offline)}
              </span>
              <span className="text-xs text-slate-500">
                {stats.offline > 0 ? 'نیازمند بررسی اتصال' : 'بدون قطعی'}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="text-xs font-medium text-slate-500">کل کاربران</div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
                {formatNumberFa(stats.totalUsers)}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {formatNumberFa(users.filter((u) => u.active).length)} کاربر فعال
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Pharmacy Status Section */}
      <section aria-label="وضعیت زنده داروخانه‌ها" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              وضعیت لحظه‌ای داروخانه‌ها
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              پایش آخرین اتصال عامل محلی، کاربران اختصاص‌یافته و عملیات صف آفلاین
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو نام، شهر یا شناسه..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 sm:w-56"
              />
            </div>

            <div
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
              role="group"
              aria-label="فیلتر وضعیت"
            >
              {(
                [
                  { id: 'ALL', label: 'همه' },
                  { id: PharmacyStatus.Online, label: 'آنلاین' },
                  { id: PharmacyStatus.Offline, label: 'آفلاین' },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredPharmacies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              داروخانه‌ای با این فیلتر پیدا نشد.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
              }}
              className="mt-3 text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
            >
              پاک کردن فیلترها
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredPharmacies.map((pharmacy) => {
              const isOnline = pharmacy.status === PharmacyStatus.Online;
              const pharmacyUsersCount = users.filter(
                (u) => u.pharmacyId === pharmacy.id
              ).length;
              const pendingOps = queueItems.filter(
                (item) =>
                  item.pharmacyId === pharmacy.id &&
                  (item.status === QueueStatus.Pending ||
                    item.status === QueueStatus.Failed)
              ).length;
              const failedOps = queueItems.filter(
                (item) =>
                  item.pharmacyId === pharmacy.id &&
                  item.status === QueueStatus.Failed
              ).length;

              return (
                <article
                  key={pharmacy.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">{pharmacy.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pharmacy.city}</span>
                        </div>
                        <h3 className="mt-1 truncate text-[15px] font-semibold text-slate-900">
                          {pharmacy.name}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
                          isOnline ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isOnline ? (
                          <Wifi className="h-3.5 w-3.5" />
                        ) : (
                          <WifiOff className="h-3.5 w-3.5" />
                        )}
                        <span>{isOnline ? 'آنلاین' : 'آفلاین'}</span>
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-slate-100 border-y border-slate-100 py-3">
                      <div className="pl-3">
                        <div className="text-[11px] text-slate-500">آخرین اتصال</div>
                        <div className="mt-1 text-xs font-medium text-slate-900 tabular-nums">
                          {pharmacy.lastSeenAt}
                        </div>
                      </div>
                      <div className="px-3">
                        <div className="text-[11px] text-slate-500">کاربران</div>
                        <div className="mt-1 text-xs font-semibold text-slate-900 tabular-nums">
                          {formatNumberFa(pharmacyUsersCount)} نفر
                        </div>
                      </div>
                      <div className="pr-3">
                        <div className="text-[11px] text-slate-500">صف آفلاین</div>
                        <div
                          className={`mt-1 text-xs font-semibold tabular-nums ${
                            failedOps > 0
                              ? 'text-rose-700'
                              : pendingOps > 0
                              ? 'text-amber-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {pendingOps > 0
                            ? `${formatNumberFa(pendingOps)} مورد`
                            : 'همگام'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleCopy(pharmacy)}
                        className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                      >
                        {copiedId === pharmacy.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedId === pharmacy.id ? 'کپی شد' : 'کپی کلید'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleStatus(pharmacy.id)}
                        className="font-medium text-slate-500 hover:text-teal-700 whitespace-nowrap"
                      >
                        {isOnline ? 'شبیه‌سازی قطع' : 'اتصال مجدد'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectPharmacyQueue(pharmacy.id)}
                      className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap"
                    >
                      <span>مشاهده صف</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
