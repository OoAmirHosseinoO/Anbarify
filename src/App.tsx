import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  NavSection,
  Pharmacy,
  PharmacyStatus,
  QueueItem,
  QueueStatus,
  ToastMessage,
  User,
  UserRole,
} from './types';
import {
  formatNumberFa,
  generateAgentApiKey,
  INITIAL_PHARMACIES,
  INITIAL_QUEUE_ITEMS,
  INITIAL_USERS,
} from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { PharmaciesView } from './components/PharmaciesView';
import { UsersView } from './components/UsersView';
import { QueueView } from './components/QueueView';
import { Toast } from './components/Toast';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(NavSection.Dashboard);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [pharmacies, setPharmacies] = useState<Pharmacy[]>(INITIAL_PHARMACIES);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [queueItems, setQueueItems] = useState<QueueItem[]>(INITIAL_QUEUE_ITEMS);

  const [showAddPharmacy, setShowAddPharmacy] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [queuePharmacyFilter, setQueuePharmacyFilter] = useState<string>('ALL');

  const [retryingIds, setRetryingIds] = useState<Record<string, boolean>>({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const onlineCount = useMemo(
    () => pharmacies.filter((p) => p.status === PharmacyStatus.Online).length,
    [pharmacies]
  );

  const failedQueueCount = useMemo(
    () => queueItems.filter((i) => i.status === QueueStatus.Failed).length,
    [queueItems]
  );

  const attentionQueueCount = useMemo(
    () =>
      queueItems.filter(
        (i) => i.status === QueueStatus.Failed || i.status === QueueStatus.Pending
      ).length,
    [queueItems]
  );

  const handleCopyApiKey = useCallback(
    (key: string, pharmacyName: string) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(key).catch(() => {
          // Clipboard may be restricted in some preview frames
        });
      }
      showToast(`کلید AgentApiKey برای «${pharmacyName}» کپی شد.`);
    },
    [showToast]
  );

  const handleRefreshDashboard = useCallback(() => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setPharmacies((prev) =>
        prev.map((p) =>
          p.status === PharmacyStatus.Online
            ? { ...p, lastSeenAt: 'همین الان' }
            : p
        )
      );
      setIsRefreshing(false);
      showToast('وضعیت زنده داروخانه‌ها بروزرسانی شد.', 'info');
    }, 450);
  }, [showToast]);

  const handleAddPharmacy = useCallback(
    (input: {
      name: string;
      city: string;
      address: string;
      phone: string;
      status: PharmacyStatus;
    }) => {
      const nextNum = 1001 + pharmacies.length;
      const newPharmacy: Pharmacy = {
        id: `PH-${nextNum}`,
        name: input.name,
        city: input.city,
        address: input.address,
        phone: input.phone,
        agentApiKey: generateAgentApiKey(),
        status: input.status,
        lastSeenAt:
          input.status === PharmacyStatus.Online ? 'همین الان' : 'هنوز متصل نشده',
        lastSyncMs: 0,
        version: 'Agent 2.4.1',
        createdAt: 'امروز',
      };
      setPharmacies((prev) => [newPharmacy, ...prev]);
      showToast(`«${newPharmacy.name}» با شناسه ${newPharmacy.id} اضافه شد.`);
    },
    [pharmacies.length, showToast]
  );

  const handleTogglePharmacyStatus = useCallback(
    (pharmacyId: string) => {
      setPharmacies((prev) =>
        prev.map((p) => {
          if (p.id !== pharmacyId) return p;
          const nextOnline = p.status !== PharmacyStatus.Online;
          showToast(
            nextOnline
              ? `اتصال «${p.name}» برقرار شد.`
              : `«${p.name}» به حالت آفلاین تغییر یافت.`,
            nextOnline ? 'success' : 'info'
          );
          return {
            ...p,
            status: nextOnline ? PharmacyStatus.Online : PharmacyStatus.Offline,
            lastSeenAt: nextOnline ? 'همین الان' : 'چند لحظه پیش',
          };
        })
      );
    },
    [showToast]
  );

  const handleRegenerateKey = useCallback(
    (pharmacyId: string) => {
      setPharmacies((prev) =>
        prev.map((p) =>
          p.id === pharmacyId
            ? { ...p, agentApiKey: generateAgentApiKey() }
            : p
        )
      );
      showToast('کلید AgentApiKey جدید صادر شد.', 'info');
    },
    [showToast]
  );

  const handleDeletePharmacy = useCallback(
    (pharmacyId: string) => {
      const target = pharmacies.find((p) => p.id === pharmacyId);
      setPharmacies((prev) => prev.filter((p) => p.id !== pharmacyId));
      setUsers((prev) => prev.filter((u) => u.pharmacyId !== pharmacyId));
      setQueueItems((prev) => prev.filter((q) => q.pharmacyId !== pharmacyId));
      if (target) {
        showToast(`«${target.name}» از فهرست حذف شد.`, 'info');
      }
    },
    [pharmacies, showToast]
  );

  const handleAddUser = useCallback(
    (input: {
      fullName: string;
      email: string;
      pharmacyId: string;
      role: UserRole;
    }) => {
      const nextId = `USR-${String(users.length + 1).padStart(2, '0')}`;
      const newUser: User = {
        id: nextId,
        fullName: input.fullName,
        email: input.email,
        pharmacyId: input.pharmacyId,
        role: input.role,
        active: true,
        lastLoginAt: 'هنوز وارد نشده',
      };
      setUsers((prev) => [newUser, ...prev]);
      showToast(`کاربر «${newUser.fullName}» با نقش ${newUser.role} ایجاد شد.`);
    },
    [users.length, showToast]
  );

  const handleUpdateUserRole = useCallback(
    (userId: string, role: UserRole) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role } : u))
      );
      showToast(`نقش کاربر به ${role} تغییر یافت.`, 'info');
    },
    [showToast]
  );

  const handleToggleUserActive = useCallback(
    (userId: string) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u))
      );
    },
    []
  );

  const handleDeleteUser = useCallback(
    (userId: string) => {
      const target = users.find((u) => u.id === userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      if (target) {
        showToast(`دسترسی «${target.fullName}» حذف شد.`, 'info');
      }
    },
    [users, showToast]
  );

  const handleRetryQueueItem = useCallback(
    (itemId: string) => {
      if (retryingIds[itemId]) return;
      setRetryingIds((prev) => ({ ...prev, [itemId]: true }));

      setQueueItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? {
                ...item,
                status: QueueStatus.Sent,
                attempts: item.attempts + 1,
                updatedAt: 'همین الان',
                errorMessage: undefined,
              }
            : item
        )
      );

      window.setTimeout(() => {
        setQueueItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  status: QueueStatus.Done,
                  updatedAt: 'همین الان',
                }
              : item
          )
        );
        setRetryingIds((prev) => {
          const next = { ...prev };
          delete next[itemId];
          return next;
        });
        showToast(`عملیات ${itemId} با موفقیت همگام‌سازی شد.`);
      }, 950);
    },
    [retryingIds, showToast]
  );

  const handleRetryAllFailed = useCallback(() => {
    const failedIds = queueItems
      .filter((item) => item.status === QueueStatus.Failed)
      .map((item) => item.id);

    if (failedIds.length === 0) return;

    const flagMap: Record<string, boolean> = {};
    failedIds.forEach((id) => {
      flagMap[id] = true;
    });
    setRetryingIds((prev) => ({ ...prev, ...flagMap }));

    setQueueItems((prev) =>
      prev.map((item) =>
        failedIds.includes(item.id)
          ? {
              ...item,
              status: QueueStatus.Sent,
              attempts: item.attempts + 1,
              updatedAt: 'همین الان',
              errorMessage: undefined,
            }
          : item
      )
    );

    window.setTimeout(() => {
      setQueueItems((prev) =>
        prev.map((item) =>
          failedIds.includes(item.id)
            ? { ...item, status: QueueStatus.Done, updatedAt: 'همین الان' }
            : item
        )
      );
      setRetryingIds((prev) => {
        const next = { ...prev };
        failedIds.forEach((id) => delete next[id]);
        return next;
      });
      showToast(
        `${formatNumberFa(failedIds.length)} عملیات ناموفق با موفقیت دوباره ارسال شد.`
      );
    }, 1050);
  }, [queueItems, showToast]);

  const handleInspectPharmacyQueue = useCallback((pharmacyId: string) => {
    setQueuePharmacyFilter(pharmacyId);
    setActiveSection(NavSection.Queue);
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelect={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        attentionQueueCount={attentionQueueCount}
        onlineCount={onlineCount}
        totalPharmacies={pharmacies.length}
      />

      <div className="flex min-h-screen flex-col lg:pr-64">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={handleRefreshDashboard}
          onOpenAddPharmacy={() => setShowAddPharmacy(true)}
          onOpenAddUser={() => setShowAddUser(true)}
          onRetryAllFailed={handleRetryAllFailed}
          failedCount={failedQueueCount}
          isRefreshing={isRefreshing}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {activeSection === NavSection.Dashboard && (
            <DashboardView
              pharmacies={pharmacies}
              users={users}
              queueItems={queueItems}
              onCopyApiKey={handleCopyApiKey}
              onToggleStatus={handleTogglePharmacyStatus}
              onInspectPharmacyQueue={handleInspectPharmacyQueue}
            />
          )}

          {activeSection === NavSection.Pharmacies && (
            <PharmaciesView
              pharmacies={pharmacies}
              showAddForm={showAddPharmacy}
              onToggleAddForm={setShowAddPharmacy}
              onAddPharmacy={handleAddPharmacy}
              onCopyApiKey={handleCopyApiKey}
              onRegenerateKey={handleRegenerateKey}
              onToggleStatus={handleTogglePharmacyStatus}
              onDeletePharmacy={handleDeletePharmacy}
            />
          )}

          {activeSection === NavSection.Users && (
            <UsersView
              users={users}
              pharmacies={pharmacies}
              showAddForm={showAddUser}
              onToggleAddForm={setShowAddUser}
              onAddUser={handleAddUser}
              onUpdateRole={handleUpdateUserRole}
              onToggleUserActive={handleToggleUserActive}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeSection === NavSection.Queue && (
            <QueueView
              items={queueItems}
              pharmacies={pharmacies}
              initialPharmacyFilter={queuePharmacyFilter}
              onChangePharmacyFilter={setQueuePharmacyFilter}
              onRetryItem={handleRetryQueueItem}
              retryingIds={retryingIds}
            />
          )}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
