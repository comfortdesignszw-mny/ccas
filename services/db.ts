
import { Transaction, Asset, ChurchEvent, User, UserRole, ChurchProfile } from '../types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'sacredledger_transactions',
  ASSETS: 'sacredledger_assets',
  EVENTS: 'sacredledger_events',
  USERS: 'sacredledger_users',
  CHURCH_PROFILE: 'sacredledger_church_profile',
  SESSION: 'sacredledger_session',
};

const getFromStorage = <T,>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

const saveToStorage = <T,>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const db = {
  getTransactions: () => getFromStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []),
  
  saveTransaction: (tx: Transaction) => {
    const list = db.getTransactions();
    if (tx.isSynced === undefined) tx.isSynced = false;
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, [tx, ...list]);
  },

  updateTransactions: (txs: Transaction[]) => {
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, txs);
  },
  
  getAssets: () => getFromStorage<Asset[]>(STORAGE_KEYS.ASSETS, []),
  
  saveAsset: (asset: Asset) => {
    const list = db.getAssets();
    if (asset.isSynced === undefined) asset.isSynced = false;
    saveToStorage(STORAGE_KEYS.ASSETS, [asset, ...list]);
  },

  updateAssets: (assets: Asset[]) => {
    saveToStorage(STORAGE_KEYS.ASSETS, assets);
  },
  
  getEvents: () => getFromStorage<ChurchEvent[]>(STORAGE_KEYS.EVENTS, []),
  
  getUsers: () => getFromStorage<User[]>(STORAGE_KEYS.USERS, []),
  
  saveUser: (user: User) => {
    const users = db.getUsers();
    const index = users.findIndex(u => u.id === user.id || u.phone === user.phone);
    if (index > -1) {
      users[index] = { ...users[index], ...user };
    } else {
      users.push(user);
    }
    saveToStorage(STORAGE_KEYS.USERS, users);
  },

  getUserByPhone: (phone: string) => {
    return db.getUsers().find(u => u.phone === phone);
  },

  setSession: (user: User | null) => {
    saveToStorage(STORAGE_KEYS.SESSION, user);
  },

  getSession: () => {
    return getFromStorage<User | null>(STORAGE_KEYS.SESSION, null);
  },
  
  getProfile: () => getFromStorage<ChurchProfile>(STORAGE_KEYS.CHURCH_PROFILE, {
    name: 'Sacred Community Church',
    address: '123 Faith Street, District HQ',
    email: 'info@sacredchurch.org',
    defaultCurrency: 'USD'
  }),
  
  saveProfile: (profile: ChurchProfile) => saveToStorage(STORAGE_KEYS.CHURCH_PROFILE, profile),

  simulateSync: async (): Promise<number> => {
    const txs = db.getTransactions();
    const assets = db.getAssets();
    const unsyncedTxs = txs.filter(t => !t.isSynced);
    const unsyncedAssets = assets.filter(a => !a.isSynced);
    if (unsyncedTxs.length === 0 && unsyncedAssets.length === 0) return 0;
    await new Promise(resolve => setTimeout(resolve, 1500));
    const updatedTxs = txs.map(t => ({ ...t, isSynced: true }));
    const updatedAssets = assets.map(a => ({ ...a, isSynced: true }));
    db.updateTransactions(updatedTxs);
    db.updateAssets(updatedAssets);
    return unsyncedTxs.length + unsyncedAssets.length;
  }
};
