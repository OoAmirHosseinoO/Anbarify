export enum NavSection {
  Dashboard = 'dashboard',
  Pharmacies = 'pharmacies',
  Users = 'users',
  Queue = 'queue',
}

export enum PharmacyStatus {
  Online = 'ONLINE',
  Offline = 'OFFLINE',
}

export enum UserRole {
  Admin = 'ADMIN',
  Pharmacist = 'PHARMACIST',
  Seller = 'SELLER',
  Inventory = 'INVENTORY',
}

export enum OperationType {
  Sale = 'SALE',
  StockCount = 'STOCK_COUNT',
  PurchaseInvoice = 'PURCHASE_INVOICE',
}

export enum QueueStatus {
  Pending = 'PENDING',
  Sent = 'SENT',
  Done = 'DONE',
  Failed = 'FAILED',
}

export interface Pharmacy {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  agentApiKey: string;
  status: PharmacyStatus;
  lastSeenAt: string; // Display relative/time string in Persian
  lastSyncMs: number;
  version: string;
  createdAt: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  pharmacyId: string;
  role: UserRole;
  active: boolean;
  lastLoginAt: string;
}

export interface QueueItem {
  id: string;
  pharmacyId: string;
  type: OperationType;
  referenceCode: string;
  summary: string;
  amountToman?: number;
  itemCount: number;
  status: QueueStatus;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
  payload: Record<string, unknown>;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}
