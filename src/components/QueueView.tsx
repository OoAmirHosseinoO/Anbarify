import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  RotateCcw,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  OperationType,
  Pharmacy,
  QueueItem,
  QueueStatus,
} from '../types';
import {
  formatNumberFa,
  formatToman,
  OPERATION_META,
  QUEUE_STATUS_META,
} from '../data/mockData';

interface QueueViewProps {
  items: QueueItem[];
  pharmacies: Pharmacy[];
  initialPharmacyFilter: string;
  onChangePharmacyFilter: (pharmacyId: string) => void;
  onRetryItem: (itemId: string) => void;
  retryingIds: Record<string, boolean>;
}

const STATUS_TABS: ('ALL' | QueueStatus)[] = [
  'ALL',
  QueueStatus.Pending,
  QueueStatus.Sent,
  QueueStatus.Done,
  QueueStatus.Failed,
];

function StatusLabel({ status }: { status: QueueStatus }) {
  const meta = QUEUE_STATUS_META[status];
  const Icon =
    status === QueueStatus.Done
      ? CheckCircle2
      : status === QueueStatus.Failed
      ? AlertTriangle
      : status === QueueStatus.Sent
      ? Send
      : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${meta.textClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="font-mono text-[11px] font-semibold">{meta.code}</span>
      <span className="text-slate-400" aria-hidden="true">·</span>
      <span>{meta.label}</span>
    </span>
  );
}

export function QueueView({
  items,
  pharmacies,
  initialPharmacyFilter,
  onChangePharmacyFilter,
  onRetryItem,
  retryingIds,
}: QueueViewProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | QueueStatus>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | OperationType>('ALL');
  const [search, setSearch] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const pharmacyMap = useMemo(() => {
    const map = new Map<string, Pharmacy>();
    pharmacies.forEach((p) => map.set(p.id, p));
    return map;
  }, [pharmacies]);

  const counts = useMemo(() => {
    const base =
      initialPharmacyFilter === 'ALL'
        ? items
        : items.filter((item) => item.pharmacyId === initialPharmacyFilter);

    return {
      ALL: base.length,
      [QueueStatus.Pending]: base.filter((i) => i.status === QueueStatus.Pending).length,
      [QueueStatus.Sent]: base.filter((i) => i.status === QueueStatus.Sent).length,
      [QueueStatus.Done]: base.filter((i) => i.status === QueueStatus.Done).length,
      [QueueStatus.Failed]: base.filter((i) => i.status === QueueStatus.Failed).length,
    };
  }, [items, initialPharmacyFilter]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (initialPharmacyFilter !== 'ALL' && item.pharmacyId !== initialPharmacyFilter) {
        return false;
      }
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (typeFilter !== 'ALL' && item.type !== typeFilter) return false;
      if (!q) return true;
      const pName = pharmacyMap.get(item.pharmacyId)?.name.toLowerCase() ?? '';
      return (
        item.id.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        pName.includes(q)
      );
    });
  }, [items, initialPharmacyFilter, statusFilter, typeFilter, search, pharmacyMap]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? null,
    [items, selectedItemId]
  );

  return (
    <div className="space-y-6">
      {/* Summary Strip acting as Status Filter */}
      <section aria-label="خلاصه وضعیت صف آفلاین">
        <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-3 lg:grid-cols-5">
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab;
            const label =
              tab === 'ALL' ? 'همه عملیات' : QUEUE_STATUS_META[tab].label;
            const code = tab === 'ALL' ? 'TOTAL' : tab;
            const countColor =
              tab === QueueStatus.Failed && counts[tab] > 0
                ? 'text-rose-700'
                : tab === QueueStatus.Pending && counts[tab] > 0
                ? 'text-amber-700'
                : tab === QueueStatus.Sent
                ? 'text-sky-700'
                : tab === QueueStatus.Done
                ? 'text-emerald-700'
                : 'text-slate-900';

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`border-b border-slate-200 px-4 py-4 text-right transition-colors lg:border-b-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 ${
                  isActive ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600 truncate">
                    {label}
                  </span>
                  <span className="font-mono text-[10px] font-medium text-slate-400">
                    {code}
                  </span>
                </div>
                <div className={`mt-2 text-2xl font-semibold tabular-nums ${countColor}`}>
                  {formatNumberFa(counts[tab])}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو شناسه، شرح یا کد مرجع..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 sm:w-64"
            />
          </div>

          <select
            value={initialPharmacyFilter}
            onChange={(e) => onChangePharmacyFilter(e.target.value)}
            aria-label="فیلتر بر اساس داروخانه"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          >
            <option value="ALL">همه داروخانه‌ها</option>
            {pharmacies.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <div
            className="inline-flex items-center overflow-x-auto rounded-lg border border-slate-200 bg-slate-100 p-1"
            role="group"
            aria-label="نوع عملیات"
          >
            {(
              [
                { id: 'ALL', label: 'همه' },
                { id: OperationType.Sale, label: 'فروش' },
                { id: OperationType.StockCount, label: 'انبارگردانی' },
                { id: OperationType.PurchaseInvoice, label: 'فاکتور خرید' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
          نمایش {formatNumberFa(filteredItems.length)} مورد
        </div>
      </div>

      {/* Queue Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                <th className="py-3.5 pr-5 pl-3">شناسه عملیات</th>
                <th className="px-3 py-3.5">داروخانه</th>
                <th className="px-3 py-3.5">نوع / شرح</th>
                <th className="px-3 py-3.5">مبلغ / اقلام</th>
                <th className="px-3 py-3.5">تلاش</th>
                <th className="px-3 py-3.5">وضعیت</th>
                <th className="py-3.5 pr-3 pl-5 text-left">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    عملیاتی در صف با فیلترهای انتخاب‌شده وجود ندارد.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const pharmacy = pharmacyMap.get(item.pharmacyId);
                  const isRetrying = Boolean(retryingIds[item.id]);
                  const canRetry =
                    item.status === QueueStatus.Failed ||
                    item.status === QueueStatus.Pending;

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="py-3.5 pr-5 pl-3 whitespace-nowrap">
                        <div className="font-mono text-xs font-medium tabular-nums text-slate-900">
                          {item.id}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                          {item.referenceCode}
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="text-sm font-medium text-slate-900">
                          {pharmacy?.name ?? item.pharmacyId}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                          {item.createdAt}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 max-w-[260px]">
                        <div className="text-xs font-semibold text-teal-800">
                          {OPERATION_META[item.type].short}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-600">
                          {item.summary}
                        </div>
                        {item.errorMessage && item.status === QueueStatus.Failed && (
                          <div className="mt-1 truncate text-[11px] text-rose-700">
                            {item.errorMessage}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <div className="text-xs font-medium text-slate-900 tabular-nums">
                          {item.amountToman
                            ? formatToman(item.amountToman)
                            : 'ثبت تعدادی'}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                          {formatNumberFa(item.itemCount)} قلم
                        </div>
                      </td>

                      <td className="px-3 py-3.5 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {formatNumberFa(item.attempts)} بار
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <StatusLabel status={item.status} />
                      </td>

                      <td className="py-3.5 pr-3 pl-5 text-left whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {canRetry && (
                            <button
                              type="button"
                              disabled={isRetrying}
                              onClick={() => onRetryItem(item.id)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                                item.status === QueueStatus.Failed
                                  ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              } disabled:opacity-60`}
                            >
                              <RotateCcw
                                className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin' : ''}`}
                              />
                              <span>{isRetrying ? 'در حال ارسال...' : 'تلاش مجدد'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedItemId(item.id)}
                            title="مشاهده جزئیات"
                            aria-label="مشاهده جزئیات عملیات"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspector Drawer for Queue Payload */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="جزئیات عملیات صف آفلاین"
        >
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
            onClick={() => setSelectedItemId(null)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white border-r border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  جزئیات عملیات
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-500">
                  {selectedItem.id} · {selectedItem.referenceCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                aria-label="بستن جزئیات"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <span className="text-xs text-slate-500">وضعیت فعلی</span>
                <StatusLabel status={selectedItem.status} />
              </div>

              <dl className="grid grid-cols-2 gap-y-4 gap-x-4 text-xs">
                <div>
                  <dt className="text-slate-500">داروخانه</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {pharmacyMap.get(selectedItem.pharmacyId)?.name ??
                      selectedItem.pharmacyId}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">نوع عملیات</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {OPERATION_META[selectedItem.type].label}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">زمان ثبت</dt>
                  <dd className="mt-1 tabular-nums text-slate-800">
                    {selectedItem.createdAt}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">آخرین بروزرسانی</dt>
                  <dd className="mt-1 tabular-nums text-slate-800">
                    {selectedItem.updatedAt}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">تعداد اقلام</dt>
                  <dd className="mt-1 font-medium tabular-nums text-slate-900">
                    {formatNumberFa(selectedItem.itemCount)} قلم
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">تعداد تلاش</dt>
                  <dd className="mt-1 font-medium tabular-nums text-slate-900">
                    {formatNumberFa(selectedItem.attempts)} بار
                  </dd>
                </div>
              </dl>

              {selectedItem.errorMessage && (
                <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3.5 text-xs leading-relaxed text-rose-800">
                  <div className="mb-1 font-semibold">پیام خطا</div>
                  <p>{selectedItem.errorMessage}</p>
                </div>
              )}

              <div>
                <div className="mb-2 text-xs font-medium text-slate-500">
                  داده ارسالی (Payload JSON)
                </div>
                <pre
                  dir="ltr"
                  className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-4 text-left font-mono text-xs leading-relaxed text-slate-100"
                >
                  {JSON.stringify(selectedItem.payload, null, 2)}
                </pre>
              </div>
            </div>

            {(selectedItem.status === QueueStatus.Failed ||
              selectedItem.status === QueueStatus.Pending) && (
              <div className="border-t border-slate-200 px-5 py-4">
                <button
                  type="button"
                  disabled={Boolean(retryingIds[selectedItem.id])}
                  onClick={() => onRetryItem(selectedItem.id)}
                  className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
                >
                  <RotateCcw
                    className={`h-4 w-4 ${retryingIds[selectedItem.id] ? 'animate-spin' : ''}`}
                  />
                  <span>
                    {retryingIds[selectedItem.id]
                      ? 'در حال ارسال مجدد...'
                      : 'تلاش مجدد برای همگام‌سازی'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
