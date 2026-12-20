import { FormEvent, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Pharmacy, User, UserRole } from '../types';
import { formatNumberFa, ROLE_META } from '../data/mockData';

interface UsersViewProps {
  users: User[];
  pharmacies: Pharmacy[];
  showAddForm: boolean;
  onToggleAddForm: (show: boolean) => void;
  onAddUser: (input: {
    fullName: string;
    email: string;
    pharmacyId: string;
    role: UserRole;
  }) => void;
  onUpdateRole: (userId: string, role: UserRole) => void;
  onToggleUserActive: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
}

const ROLE_OPTIONS: UserRole[] = [
  UserRole.Admin,
  UserRole.Pharmacist,
  UserRole.Seller,
  UserRole.Inventory,
];

export function UsersView({
  users,
  pharmacies,
  showAddForm,
  onToggleAddForm,
  onAddUser,
  onUpdateRole,
  onToggleUserActive,
  onDeleteUser,
}: UsersViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [pharmacyId, setPharmacyId] = useState(pharmacies[0]?.id ?? '');
  const [role, setRole] = useState<UserRole>(UserRole.Pharmacist);
  const [formError, setFormError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [pharmacyFilter, setPharmacyFilter] = useState<string>('ALL');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const pharmacyMap = useMemo(() => {
    const map = new Map<string, Pharmacy>();
    pharmacies.forEach((p) => map.set(p.id, p));
    return map;
  }, [pharmacies]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (pharmacyFilter !== 'ALL' && u.pharmacyId !== pharmacyFilter) return false;
      if (!q) return true;
      const pName = pharmacyMap.get(u.pharmacyId)?.name.toLowerCase() ?? '';
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        pName.includes(q)
      );
    });
  }, [users, roleFilter, pharmacyFilter, search, pharmacyMap]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setFormError('وارد کردن نام و نام خانوادگی الزامی است.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('لطفاً یک ایمیل یا نام کاربری معتبر وارد کنید.');
      return;
    }
    const targetPharmacy = pharmacyId || pharmacies[0]?.id;
    if (!targetPharmacy) {
      setFormError('ابتدا حداقل یک داروخانه ثبت کنید.');
      return;
    }
    onAddUser({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      pharmacyId: targetPharmacy,
      role,
    });
    setFullName('');
    setEmail('');
    setRole(UserRole.Pharmacist);
    setFormError('');
    onToggleAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Create User Form */}
      {showAddForm && (
        <section
          aria-label="فرم ایجاد کاربر جدید"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                ساخت کاربر و تعیین سطح دسترسی
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                داروخانه محل فعالیت و نقش کاربر را انتخاب کنید.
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

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="usr-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  نام و نام خانوادگی *
                </label>
                <input
                  id="usr-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="مثلاً: دکتر علی حسینی"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="usr-email"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  ایمیل سازمانی *
                </label>
                <input
                  id="usr-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="user@pharmacy.ir"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-left font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="usr-pharmacy"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  داروخانه *
                </label>
                <select
                  id="usr-pharmacy"
                  value={pharmacyId || pharmacies[0]?.id || ''}
                  onChange={(e) => setPharmacyId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  {pharmacies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.city})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="usr-role"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  نقش کاربری *
                </label>
                <select
                  id="usr-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r} — {ROLE_META[r].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                <span className="font-mono font-medium text-slate-700">{role}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                {ROLE_META[role].description}
              </p>

              <div className="flex items-center justify-end gap-2.5 shrink-0">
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
                  <span>ایجاد کاربر</span>
                </button>
              </div>
            </div>

            {formError && (
              <p className="text-xs font-medium text-rose-700" role="alert">
                {formError}
              </p>
            )}
          </form>
        </section>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو نام، ایمیل یا داروخانه..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 sm:w-60"
            />
          </div>

          <select
            value={pharmacyFilter}
            onChange={(e) => setPharmacyFilter(e.target.value)}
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
            aria-label="فیلتر نقش کاربری"
          >
            <button
              type="button"
              onClick={() => setRoleFilter('ALL')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                roleFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              همه
            </button>
            {ROLE_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-md px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  roleFilter === r
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
          نمایش {formatNumberFa(filteredUsers.length)} از {formatNumberFa(users.length)} کاربر
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-right text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                <th className="py-3.5 pr-5 pl-3">کاربر</th>
                <th className="px-3 py-3.5">داروخانه</th>
                <th className="px-3 py-3.5">نقش دسترسی</th>
                <th className="px-3 py-3.5">وضعیت</th>
                <th className="px-3 py-3.5">آخرین ورود</th>
                <th className="py-3.5 pr-3 pl-5 text-left">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    کاربری با فیلترهای انتخاب‌شده پیدا نشد.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const pharmacy = pharmacyMap.get(user.pharmacyId);
                  const roleMeta = ROLE_META[user.role];
                  const isConfirmingDelete = pendingDeleteId === user.id;

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="py-3.5 pr-5 pl-3">
                        <div className="font-medium text-slate-900">
                          {user.fullName}
                        </div>
                        <div
                          dir="ltr"
                          className="mt-0.5 text-right font-mono text-xs text-slate-500"
                        >
                          {user.email}
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="text-sm text-slate-800">
                          {pharmacy?.name ?? 'نامشخص'}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">
                          {pharmacy ? `${pharmacy.city} · ${pharmacy.id}` : user.pharmacyId}
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          <select
                            value={user.role}
                            onChange={(e) =>
                              onUpdateRole(user.id, e.target.value as UserRole)
                            }
                            aria-label={`تغییر نقش ${user.fullName}`}
                            className={`w-fit rounded-md border border-transparent bg-transparent py-0.5 pr-0 pl-1 font-mono text-xs font-semibold hover:border-slate-200 hover:bg-white focus:border-teal-600 focus:bg-white focus:outline-none ${roleMeta.colorClass}`}
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                          <span className="text-[11px] text-slate-500">
                            {roleMeta.label}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleUserActive(user.id)}
                          className={`text-xs font-medium hover:underline ${
                            user.active ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          {user.active ? 'فعال' : 'غیرفعال'}
                        </button>
                      </td>

                      <td className="px-3 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {user.lastLoginAt}
                      </td>

                      <td className="py-3.5 pr-3 pl-5 text-left whitespace-nowrap">
                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteUser(user.id);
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
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(user.id)}
                            title="حذف کاربر"
                            aria-label="حذف کاربر"
                            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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
