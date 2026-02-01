
export enum UserRole {
  ADMIN = 'admin',
  FINANCE_OFFICER = 'finance_officer',
  LEADER = 'leader',
  AUDITOR = 'auditor'
}

export interface User {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  password?: string; // Simulated hashing
  role: UserRole;
  status: 'active' | 'disabled';
  isFirstLogin?: boolean;
}

export type TransactionType = 'income' | 'expense';
export type PaymentMethod = 'cash' | 'bank' | 'mobile_money';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  categoryId: string;
  type: TransactionType;
  paymentMethod: PaymentMethod;
  description: string;
  eventName?: string;
  recordedBy: string; // User ID
  createdAt: string;
  isSynced?: boolean;
}

export interface Asset {
  id: string;
  name: string;
  quantity: number;
  serialNumber: string;
  condition: 'new' | 'used';
  location: string;
  purchaseDate: string;
  purchaseValue: number;
  status: 'active' | 'damaged' | 'sold';
  createdAt: string;
  isSynced?: boolean;
}

export interface ChurchEvent {
  id: string;
  name: string;
  date: string;
  expectedContribution: number;
  description: string;
}

export interface EventContribution {
  id: string;
  eventId: string;
  transactionId: string;
  amount: number;
}

export interface ChurchProfile {
  name: string;
  logoUrl?: string;
  address: string;
  email: string;
  website?: string;
  phone?: string;
  defaultCurrency: string;
}
