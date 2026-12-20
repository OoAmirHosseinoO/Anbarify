import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Search,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { Pharmacy, PharmacyStatus } from '../types';
import { formatNumberFa, maskApiKey } from '../data/mockData';

interface PharmaciesViewProps {
  pharmacies: Pharmacy[];
  showAddForm: boolean;
  onToggleAddForm: (show: boolean) => void;
  onAddPharmacy: (input: {
    name: string;
    city: string;
    address: string;
    phone: string;
    status: PharmacyStatus;
  }) => void;
  onCopyApiKey: (key: string, name: string) => void;
  onRegenerateKey: (pharmacyId: string) => void;
  onToggleStatus: (pharmacyId: string) => void;
  onDeletePharmacy: (pharmacyId: string) => void;
}

export function PharmaciesView({
  pharmacies,
  showAddForm,
  onToggleAddForm,
  onAddPharmacy,
  onCopyApiKey,
  onRegenerateKey,
  onToggleStatus,
  onDeletePharmacy,
}: PharmaciesViewProps) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [initialStatus, setInitialStatus] = useState<PharmacyStatus>(
    PharmacyStatus.Online
  );
  const [formError, setFormError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PharmacyStatus>('ALL');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pharmacies.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.agentApiKey.toLowerCase().includes(q)
      );
    });
  }, [pharmacies, search, statusFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('وارد کردن نام داروخانه الزامی است.');
      return;
    }
    if (!city.trim()) {
      setFormError('وارد کردن نام شهر الزامی است.');
      return;
    }
    onAddPharmacy({
      name: name.trim(),
      city: city.trim(),
      address: address.trim() || `${city.trim()} — ثبت‌شده از پنل مدیریت`,
      phone: phone.trim() || 'ثبت نشده',
      status: initialStatus,
    });
    setName('');
    setCity('');
    setAddress('');
    setPhone('');
    setInitialStatus(PharmacyStatus.Online);
    setFormError('');
    onToggleAddForm(false);
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (p: Pharmacy) => {
    onCopyApiKey(p.agentApiKey, p.name);
    setCopiedId(p.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === p.id ? null : prev));
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Add Pharmacy Form */}
      {showAddForm && (
        <section
          aria-label="فرم افزودن داروخانه جدید"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                ثبت داروخانه جدید
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                پس از ثبت، شناسه یکتا و کلید اختصاصی AgentApiKey به‌صورت خودکار ساخته می‌شود.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleAddForm(false)}
              aria-label="بستن فرم"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="ph-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  نام داروخانه *
                </label>
                <input
                  id="ph-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="مثلاً: داروخانه دکتر راد"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="ph-city"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  شهر *
                </label>
                <input
                  id="ph-city"
                  type="text"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="مثلاً: تهران"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="ph-phone"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  شماره تماس
                </label>
                <input
                  id="ph-phone"
                  type="text"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="021-88001234"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-left font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="ph-status"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  وضعیت اولیه
                </label>
                <select
                  id="ph-status"
                  value={initialStatus}
                  onChange={(e) =>
                    setInitialStatus(e.target.value as PharmacyStatus)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  <option value={PharmacyStatus.Online}>آنلاین (ONLINE)</option>
                  <option value={PharmacyStatus.Offline}>آفلاین (OFFLINE)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ph-address"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                نشانی شعبه
              </label>
              <input
                id="ph-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="خیابان، پلاک و جزئیات موقعیت داروخانه..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-rose-700" role="alert">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onToggleAddForm(false)}
                className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>ثبت داروخانه و ساخت کلید</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در نام، ID یا AgentApiKey..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 sm:w-72"
            />
          </div>

          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
            role="group"
            aria-label="فیلتر وضعیت داروخانه‌ها"
          >
            {(
              [
                { id: 'ALL', label: 'همه' },
                { id: PharmacyStatus.Online, label: 'آنلاین' },
                { id: PharmacyStatus.Offline, label: 'آفلاین' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          نمایش {formatNumberFa(filtered.length)} از {formatNumberFa(pharmacies.length)} داروخانه
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                <th className="py-3.5 pr-5 pl-3">ID</th>
                <th className="px-3 py-3.5">نام داروخانه</th>
                <th className="px-3 py-3.5">AgentApiKey</th>
                <th className="px-3 py-3.5">وضعیت</th>
                <th className="px-3 py-3.5">آخرین اتصال</th>
                <th className="py-3.5 pr-3 pl-5 text-left">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    هیچ داروخانه‌ای مطابق جستجوی شما یافت نشد.
                  </td>
                </tr>
              ) : (
                filtered.map((pharmacy) => {
                  const isRevealed = Boolean(revealedIds[pharmacy.id]);
                  const isOnline = pharmacy.status === PharmacyStatus.Online;
                  const isCopied = copiedId === pharmacy.id;
                  const isConfirmingDelete = pendingDeleteId === pharmacy.id;

                  return (
                    <tr
                      key={pharmacy.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="py-3.5 pr-5 pl-3 font-mono text-xs font-medium tabular-nums text-slate-700 whitespace-nowrap">
                        {pharmacy.id}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="font-medium text-slate-900">
                          {pharmacy.name}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {pharmacy.city}
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span className="font-mono tabular-nums" dir="ltr">
                            {pharmacy.phone}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="inline-flex items-center gap-1.5">
                          <code
                            dir="ltr"
                            className="font-mono text-xs text-slate-700 tabular-nums select-all"
                          >
                            {isRevealed
                              ? pharmacy.agentApiKey
                              : maskApiKey(pharmacy.agentApiKey)}
                          </code>
                          <button
                            type="button"
                            onClick={() => toggleReveal(pharmacy.id)}
                            title={isRevealed ? 'مخفی کردن کلید' : 'نمایش کامل کلید'}
                            aria-label={isRevealed ? 'مخفی کردن کلید' : 'نمایش کامل کلید'}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            {isRevealed ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(pharmacy)}
                            title="کپی AgentApiKey"
                            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                              isCopied
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'text-teal-700 hover:bg-teal-50'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>کپی شد</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>کپی</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleStatus(pharmacy.id)}
                          title="برای تغییر وضعیت آزمایشی کلیک کنید"
                          className={`inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80 ${
                            isOnline ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isOnline ? (
                            <Wifi className="h-3.5 w-3.5" />
                          ) : (
                            <WifiOff className="h-3.5 w-3.5" />
                          )}
                          <span>{isOnline ? 'آنلاین' : 'آفلاین'}</span>
                        </button>
                      </td>

                      <td className="px-3 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        <div>{pharmacy.lastSeenAt}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                          {pharmacy.version}
                        </div>
                      </td>

                      <td className="py-3.5 pr-3 pl-5 text-left whitespace-nowrap">
                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeletePharmacy(pharmacy.id);
                                setPendingDeleteId(null);
                              }}
                              className="font-semibold text-rose-700 hover:underline"
                            >
                              تأیید حذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(null)}
                              className="text-slate-500 hover:text-slate-800"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onRegenerateKey(pharmacy.id)}
                              title="بازتولید AgentApiKey"
                              aria-label="بازتولید کلید"
                              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                            >
                              <KeyRound className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(pharmacy.id)}
                              title="حذف داروخانه"
                              aria-label="حذف داروخانه"
                              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
