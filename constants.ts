
import { Category, UserRole } from './types';

export const INCOME_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Tithes', type: 'income' },
  { id: 'cat-2', name: 'Offerings', type: 'income' },
  { id: 'cat-3', name: 'Donations', type: 'income' },
  { id: 'cat-4', name: 'Fundraising', type: 'income' },
  { id: 'cat-5', name: 'Pledges', type: 'income' },
  { id: 'cat-6', name: 'Special Projects', type: 'income' },
  { id: 'cat-7', name: 'Projects', type: 'income' },
];

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'cat-10', name: 'Utilities', type: 'expense' },
  { id: 'cat-11', name: 'Maintenance', type: 'expense' },
  { id: 'cat-12', name: 'Church Programs', type: 'expense' },
  { id: 'cat-13', name: 'Equipment', type: 'expense' },
  { id: 'cat-14', name: 'Administrative', type: 'expense' },
  { id: 'cat-15', name: 'Salaries', type: 'expense' },
  { id: 'cat-16', name: 'Outreach', type: 'expense' },
  { id: 'cat-17', name: 'Charity Work', type: 'expense' },
  { id: 'cat-18', name: 'Events Expenses', type: 'expense' },
];

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank', label: 'Bank Transfer' },
  { value: 'mobile_money', label: 'Mobile Money' },
];

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Administrator',
  [UserRole.FINANCE_OFFICER]: 'Finance Officer',
  [UserRole.LEADER]: 'Church Leader',
  [UserRole.AUDITOR]: 'Auditor',
};

export const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'US Dollar (USD)' },
  { code: 'ZAR', symbol: 'R', label: 'South African Rand (ZAR)' },
  { code: 'ZIG', symbol: 'ZiG', label: 'Zimbabwe Gold (ZiG)' },
  { code: 'BWP', symbol: 'P', label: 'Botswana Pula (BWP)' },
];
