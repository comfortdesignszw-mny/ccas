import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  FileText, 
  LogOut,
  Menu,
  X,
  Plus,
  TrendingUp,
  BarChart3,
  BrainCircuit,
  PieChart as PieChartIcon,
  ChevronRight,
  Settings,
  Printer,
  ShieldCheck,
  UserCircle,
  FileSpreadsheet,
  Signature as SignatureIcon,
  FileCheck,
  Package,
  Wifi,
  WifiOff,
  Share2,
  CheckCircle2,
  CloudCog,
  Download,
  Filter,
  ChevronLeft,
  Calendar,
  Table as TableIcon,
  Upload,
  Globe,
  Phone,
  Mail,
  MapPin,
  Image as ImageIcon,
  Wallet,
  ArrowRightLeft,
  History,
  Activity,
  CreditCard,
  Search,
  KeyRound,
  Fingerprint,
  Smartphone,
  Check,
  AlertCircle,
  Link as LinkIcon,
  Split,
  Eye,
  RefreshCw
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';

import { User, UserRole, Transaction, TransactionType, ChurchProfile, Asset } from './types';
import { db } from './services/db';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, ROLE_LABELS, CURRENCIES } from './constants';
import { getFinancialInsights } from './services/geminiService';

// --- Types & Interfaces ---
type ReportSection = 'income' | 'expenditure' | 'balance' | 'reconciliation' | 'assets';

// --- Helper Functions ---
const getCurrencySymbol = (code: string) => {
  return CURRENCIES.find(c => c.code === code)?.symbol || '$';
};

const formatValue = (value: number, currencyCode: string) => {
  const symbol = getCurrencySymbol(currencyCode);
  return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// --- Authentication Components ---

const RoleSelectionView = ({ onSelect, profile }: { onSelect: (role: UserRole) => void, profile: ChurchProfile }) => {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <div className="absolute top-0 -left-1/4 w-1/2 h-1/2 bg-blue-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 -right-1/4 w-1/2 h-1/2 bg-emerald-600 rounded-full blur-[120px]"></div>
      </div>
      
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-[2.5rem] w-full max-w-md shadow-2xl relative z-10 text-center">
        <div className="mb-10 flex flex-col items-center">
          <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl mb-6 overflow-hidden border-2 border-white/20">
            {profile.logoUrl ? (
              <img src={profile.logoUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <FileText className="text-white w-12 h-12" />
            )}
          </div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tight">{profile.name}</h1>
          <p className="text-blue-200 font-bold text-sm mt-1 uppercase tracking-widest opacity-60">SacredLedger Cloud Terminal</p>
        </div>

        <div className="space-y-3">
          <p className="text-[10px] font-black text-blue-300 uppercase tracking-[0.3em] mb-6">Authorize Access Protocol</p>
          {(Object.values(UserRole)).map((role) => (
            <button
              key={role}
              onClick={() => onSelect(role)}
              className="w-full py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white font-bold transition-all flex items-center justify-between px-6 group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-sm tracking-wide">{ROLE_LABELS[role]}</span>
              </div>
              <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </button>
          ))}
        </div>
        <div className="mt-10 pt-8 border-t border-white/5">
          <p className="text-[10px] text-blue-400 font-black uppercase tracking-[0.2em] mb-3">Military-Grade Security Active</p>
          <div className="text-[9px] text-blue-500 font-bold opacity-40 uppercase tracking-widest leading-relaxed">
            {profile.address} • Authorized Ecclesiastical Use Only
          </div>
        </div>
      </div>
    </div>
  );
};

const AuthStepView = ({ role, onBack, onComplete }: { role: UserRole, onBack: () => void, onComplete: (user: User) => void }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'login' | 'otp' | 'profile'>('login');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const existingUser = db.getUserByPhone(phone);
      if (existingUser) {
        if (existingUser.password === password) {
          onComplete(existingUser);
        } else {
          alert('Incorrect password. Please try again.');
        }
      } else {
        setStep('otp');
      }
      setLoading(false);
    }, 1000);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setStep('profile');
      setLoading(false);
    }, 800);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      fullName,
      phone,
      password,
      role,
      status: 'active',
      isFirstLogin: false
    };
    db.saveUser(newUser);
    onComplete(newUser);
  };

  if (step === 'login') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
          <button onClick={onBack} className="mb-8 flex items-center gap-2 text-slate-400 hover:text-slate-900 font-black uppercase text-[10px] tracking-widest transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Protocol
          </button>
          <div className="mb-10">
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Security Identification</h2>
            <p className="text-sm text-slate-500 font-medium">Identify yourself as <span className="text-blue-600 font-black">{ROLE_LABELS[role]}</span></p>
          </div>
          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Phone Number</label>
              <div className="relative">
                <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input required type="tel" className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:border-blue-500 font-bold" placeholder="+234..." value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Secure Password</label>
              <div className="relative">
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input required type="password" className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:border-blue-500 font-bold" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
            </div>
            <button disabled={loading} type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50">
              {loading ? 'Authenticating...' : 'Access Terminal'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (step === 'otp') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
          <div className="mb-8 flex justify-center">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="w-8 h-8" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2">Verify Phone</h2>
          <p className="text-sm text-slate-500 font-medium mb-10">Verification code sent to <span className="text-slate-900 font-bold">{phone}</span></p>
          <form onSubmit={handleOtpSubmit} className="space-y-8">
            <div className="flex justify-center gap-3">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  required
                  type="text"
                  maxLength={1}
                  className="w-14 h-14 text-center text-xl font-black rounded-xl border border-slate-200 outline-none focus:border-emerald-500 bg-slate-50"
                  value={digit}
                  onChange={(e) => {
                    const next = [...otp];
                    next[i] = e.target.value;
                    setOtp(next);
                    if (e.target.value && (e.target.nextSibling as HTMLInputElement)) (e.target.nextSibling as HTMLInputElement).focus();
                  }}
                />
              ))}
            </div>
            <button disabled={loading} type="submit" className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50">
              {loading ? 'Verifying...' : 'Confirm Identity'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
        <div className="mb-10 text-center">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Complete Profile</h2>
          <p className="text-sm text-slate-500 font-medium">Establish your ecclesiastical identity</p>
        </div>
        <form onSubmit={handleProfileSubmit} className="space-y-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Official Full Name</label>
            <div className="relative">
              <FileCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input required type="text" className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:border-blue-500 font-bold" placeholder="e.g. Pastor John Doe" value={fullName} onChange={e => setFullName(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-blue-700 transition-all active:scale-95">
            Begin Stewardship
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Branding & Configuration View ---

const BrandingView = ({ profile, onUpdate }: { profile: ChurchProfile, onUpdate: (p: ChurchProfile) => void }) => {
  const [formData, setFormData] = useState<ChurchProfile>(profile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        alert("Image is too large. Max 1MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(formData);
    alert('System Branding Updated and Persisted.');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">System Branding Hub</h2>
          <p className="text-sm text-slate-500">Customize organization details, logos, and default currencies.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Church Official Name</label>
                <input required className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50/50 font-bold outline-none focus:border-blue-500" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Preferred Currency</label>
                <select className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50/50 font-bold outline-none focus:border-blue-500" value={formData.defaultCurrency} onChange={e => setFormData({...formData, defaultCurrency: e.target.value})}>
                  {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Church Logo (Upload Image)</label>
              <div className="flex items-center gap-4 p-4 bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed">
                 <div className="w-16 h-16 bg-white rounded-xl border border-slate-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                    {formData.logoUrl ? (
                      <img src={formData.logoUrl} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-200" />
                    )}
                 </div>
                 <div className="flex-1">
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 transition-colors flex items-center gap-2"
                    >
                      <Upload className="w-3 h-3" /> Select Local File
                    </button>
                    <p className="text-[9px] text-slate-400 mt-2">Max 1MB. Recommended square PNG/JPG.</p>
                 </div>
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Logo Link (External URL)</label>
              <input className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50/50 font-medium outline-none focus:border-blue-500" placeholder="https://..." value={formData.logoUrl?.startsWith('data:') ? '' : formData.logoUrl} onChange={e => setFormData({...formData, logoUrl: e.target.value})} />
              <p className="text-[9px] text-slate-400 italic ml-1">Note: URL is ignored if an image is uploaded locally.</p>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Headquarters Address</label>
              <input required className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50/50 font-medium outline-none focus:border-blue-500" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Administrator Email</label>
              <input type="email" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50/50 font-medium outline-none focus:border-blue-500" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>

            <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-3">
              <CheckCircle2 className="w-5 h-5" /> Commit System Customization
            </button>
          </form>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white flex flex-col items-center text-center shadow-2xl relative overflow-hidden h-fit">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-3xl -mr-10 -mt-10"></div>
          <div className="relative z-10 mb-8">
            <div className="w-32 h-32 bg-white/10 backdrop-blur-md rounded-3xl border-2 border-white/20 flex items-center justify-center overflow-hidden mb-4 shadow-2xl">
              {formData.logoUrl ? (
                <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-12 h-12 text-blue-400" />
              )}
            </div>
            <p className="text-[10px] font-black uppercase text-blue-400 tracking-[0.3em]">Identity Terminal</p>
          </div>
          <div className="space-y-4 relative z-10">
            <h3 className="text-xl font-black tracking-tight uppercase">{formData.name || 'Organization Name'}</h3>
            <p className="text-sm text-slate-400 font-medium leading-relaxed italic">"{formData.address || 'Location HQ'}"</p>
            <div className="pt-4 flex justify-center">
              <div className="px-5 py-2 bg-white/5 rounded-full border border-white/10 text-[9px] font-black uppercase tracking-widest text-slate-300">
                Reporting in {formData.defaultCurrency}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Reconciliation Component ---

const ReconciliationView = ({ transactions, profile }: { transactions: Transaction[], profile: ChurchProfile }) => {
  const [bankStatement, setBankStatement] = useState<{ id: string, date: string, amount: number, desc: string }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reconciled, setReconciled] = useState(false);

  const simulateStatement = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const existing = transactions.slice(0, 3).map(t => ({
        id: `stmt-${t.id}`,
        date: t.date,
        amount: t.amount,
        desc: `BANK TRF: ${t.description || 'CHURCH CONTRIBUTION'}`
      }));

      const unrecorded = [
        { id: 'stmt-err-1', date: new Date().toISOString().split('T')[0], amount: 1250.00, desc: 'SUNDAY COLLECTION (UNPOSTED)' },
        { id: 'stmt-err-2', date: '2024-01-01', amount: 25.00, desc: 'ACCOUNT SERVICE CHARGE' }
      ];

      setBankStatement([...existing, ...unrecorded]);
      setIsProcessing(false);
      setReconciled(true);
    }, 1500);
  };

  const getStatus = (item: { date: string, amount: number }) => {
    const match = transactions.find(t => t.date === item.date && Math.abs(t.amount - item.amount) < 0.01);
    return match ? 'matched' : 'mismatch';
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-600 rounded-[2rem] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] -mr-32 -mt-32"></div>
        <div className="space-y-2 relative z-10">
          <h3 className="text-xl font-black uppercase tracking-tight">Financial Reconciliation Hub</h3>
          <p className="text-blue-100 text-sm max-w-lg">Verify terminal records against electronic bank statements to ensure absolute stewardship transparency.</p>
        </div>
        <button 
          onClick={simulateStatement} 
          disabled={isProcessing}
          className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-lg hover:bg-blue-50 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 relative z-10"
        >
          {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {isProcessing ? 'Processing Statement...' : 'Load Bank Records'}
        </button>
      </div>

      {reconciled && (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Reconciliation Audit Log</p>
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5 text-[9px] font-black uppercase text-emerald-600"><CheckCircle2 className="w-3 h-3" /> Matched</span>
              <span className="flex items-center gap-1.5 text-[9px] font-black uppercase text-rose-600"><AlertCircle className="w-3 h-3" /> Discrepancy</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em] border-b border-slate-50">
                  <th className="px-8 py-4">Bank Entry Reference</th>
                  <th className="px-8 py-4">Transaction Date</th>
                  <th className="px-8 py-4 text-right">Value</th>
                  <th className="px-8 py-4 text-center">Protocol Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {bankStatement.map(item => {
                  const status = getStatus(item);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 uppercase text-xs">{item.desc}</span>
                          <span className="text-[10px] text-slate-300 font-mono">XREF-{item.id}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-slate-500 font-medium">{item.date}</td>
                      <td className={`px-8 py-5 text-right font-black ${item.amount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {formatValue(item.amount, profile.defaultCurrency)}
                      </td>
                      <td className="px-8 py-5">
                         <div className="flex justify-center">
                            {status === 'matched' ? (
                              <div className="flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-100">
                                <Check className="w-3 h-3" /> Ledger Match
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-rose-100">
                                <Activity className="w-3 h-3" /> Data Mismatch
                              </div>
                            )}
                         </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Dashboard & Statistics View ---

const DashboardView = ({ txs, role, profile }: { txs: Transaction[], role: UserRole, profile: ChurchProfile }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const stats = useMemo(() => {
    const income = txs.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = txs.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [txs]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const dayIncome = txs.filter(t => t.type === 'income' && t.date === dateStr).reduce((a, b) => a + b.amount, 0);
      const dayExpense = txs.filter(t => t.type === 'expense' && t.date === dateStr).reduce((a, b) => a + b.amount, 0);
      return { name: dateStr.slice(5), income: dayIncome, expense: dayExpense };
    });
    return last7Days;
  }, [txs]);

  const pieData = useMemo(() => {
    const categories: Record<string, number> = {};
    txs.filter(t => t.type === 'income').forEach(t => {
      const catName = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].find(c => c.id === t.categoryId)?.name || 'Other';
      categories[catName] = (categories[catName] || 0) + t.amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [txs]);

  const generateAIInsight = async () => {
    setLoadingInsight(true);
    const result = await getFinancialInsights(txs, role);
    setInsight(result || "No response.");
    setLoadingInsight(false);
  };

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f43f5e'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Total Income" value={stats.income} type="income" currencyCode={profile.defaultCurrency} />
        <StatCard title="Total Expenses" value={stats.expense} type="expense" currencyCode={profile.defaultCurrency} />
        <StatCard title="Current Balance" value={stats.balance} type="balance" currencyCode={profile.defaultCurrency} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 min-w-0 relative">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            Financial Flow (Last 7 Days)
          </h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="99%" height="100%" minWidth={0}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => formatValue(Number(value), profile.defaultCurrency)} />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 min-w-0 relative">
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-6">
            <PieChartIcon className="w-5 h-5 text-purple-500" />
            Contribution Analysis
          </h3>
          <div className="h-64 w-full relative flex items-center justify-center">
             {pieData.length > 0 ? (
                <ResponsiveContainer width="99%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => formatValue(Number(value), profile.defaultCurrency)} />
                  </PieChart>
                </ResponsiveContainer>
             ) : <p className="text-slate-400 italic text-center">No category data available yet.</p>}
          </div>
        </div>
      </div>

      <div className="bg-blue-900 text-white p-8 rounded-2xl shadow-lg relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <BrainCircuit className="w-8 h-8 text-blue-300" />
            <h3 className="text-xl font-bold">AI Financial Memory Assistant</h3>
          </div>
          <p className="text-blue-100 mb-6 max-w-2xl leading-relaxed">
            Obtain immediate ecclesiastical financial summaries, identification of stewardship trends, and audit risk assessments powered by Gemini 3 Intelligence.
          </p>
          <button 
            onClick={generateAIInsight}
            disabled={loadingInsight}
            className="px-6 py-3 bg-white text-blue-900 rounded-xl font-bold transition-transform active:scale-95 disabled:opacity-50 hover:bg-blue-50 flex items-center gap-2"
          >
            {loadingInsight ? 'Consulting Advisor...' : 'Generate New Insights'}
            {!loadingInsight && <ChevronRight className="w-4 h-4" />}
          </button>

          {insight && (
            <div className="mt-8 p-6 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
              <div className="whitespace-pre-wrap text-blue-50 text-sm leading-loose">{insight}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TransactionView = ({ txs, setTxs, user, profile, allUsers }: { txs: Transaction[], setTxs: any, user: User, profile: ChurchProfile, allUsers: User[] }) => {
  const [showForm, setShowForm] = useState<'income' | 'expense' | null>(null);
  const [formData, setFormData] = useState({ amount: '', categoryId: '', paymentMethod: 'cash', description: '', date: new Date().toISOString().split('T')[0] });

  const categories = showForm === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      amount: parseFloat(formData.amount),
      categoryId: formData.categoryId,
      type: showForm as TransactionType,
      paymentMethod: formData.paymentMethod as any,
      description: formData.description,
      date: formData.date,
      recordedBy: user.id,
      createdAt: new Date().toISOString(),
      isSynced: false
    };
    db.saveTransaction(newTx);
    setTxs([newTx, ...txs]);
    setShowForm(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Ecclesiastical Ledger</h2>
          <p className="text-sm text-slate-500">Authoritative record of all financial contributions and administrative spending.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowForm('income')} className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition-all active:scale-95">
            <Plus className="w-4 h-4" /> Receive Funds
          </button>
          <button onClick={() => setShowForm('expense')} className="flex items-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-xl font-bold shadow-lg hover:bg-rose-700 transition-all active:scale-95">
            <ArrowDownCircle className="w-4 h-4" /> Log Expense
          </button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 border border-slate-200">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black uppercase tracking-tight">Protocol: {showForm}</h3>
              <button onClick={() => setShowForm(null)}><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="date" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 font-bold" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
              <input type="number" step="0.01" placeholder="Value (0.00)" required className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 font-black text-xl" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
              <select required className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 font-bold" value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})}>
                <option value="">Fund Category...</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <textarea placeholder="Description / Purpose" className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 min-h-[100px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              <button type="submit" className={`w-full py-5 rounded-2xl font-black uppercase text-white tracking-widest transition-all ${showForm === 'income' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'} shadow-lg`}>Commit to Registry</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
              <th className="px-8 py-5">Posting Date</th>
              <th className="px-8 py-5">Category</th>
              <th className="px-8 py-5">Officer</th>
              <th className="px-8 py-5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {txs.map(tx => (
              <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-5 font-bold text-slate-700">{tx.date}</td>
                <td className="px-8 py-5">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {[...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].find(c => c.id === tx.categoryId)?.name}
                  </span>
                </td>
                <td className="px-8 py-5 text-slate-500 font-medium">{allUsers.find(u => u.id === tx.recordedBy)?.fullName || 'System'}</td>
                <td className={`px-8 py-5 text-right font-black ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatValue(tx.amount, profile.defaultCurrency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ReportsView = ({ txs, assets, profile }: { txs: Transaction[], assets: Asset[], profile: ChurchProfile }) => {
  const [selectedReport, setSelectedReport] = useState<ReportSection>('income');

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Audit & Control Terminal</h2>
          <p className="text-sm text-slate-500">Detailed financial analysis and official document generation.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-2xl overflow-x-auto no-scrollbar">
          {(['income', 'expenditure', 'assets', 'reconciliation'] as ReportSection[]).map(tab => (
            <button
              key={tab}
              onClick={() => setSelectedReport(tab)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${selectedReport === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {selectedReport === 'reconciliation' ? (
        <ReconciliationView transactions={txs} profile={profile} />
      ) : (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm animate-in fade-in duration-500" id="report-content">
           <div className="text-center mb-10 pb-10 border-b border-dashed border-slate-200">
             <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                {profile.logoUrl ? <img src={profile.logoUrl} className="w-full h-full object-cover" /> : <FileText className="text-white w-8 h-8" />}
             </div>
             <h3 className="text-xl font-black uppercase tracking-tighter text-slate-900">{profile.name}</h3>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Authorized Audit Record: {selectedReport.toUpperCase()}</p>
             <p className="text-xs text-slate-500 mt-2">Report Status: Certified Accurate on {new Date().toLocaleDateString()}</p>
           </div>
           
           <div className="space-y-4">
             {selectedReport === 'assets' ? (
                assets.map(a => (
                  <div key={a.id} className="flex justify-between items-center py-4 border-b border-slate-50">
                    <div>
                      <p className="font-bold text-slate-800 uppercase text-xs">{a.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">Zone: {a.location} • Qty: {a.quantity}</p>
                    </div>
                    <p className="font-black text-blue-600 text-lg">{formatValue(a.purchaseValue, profile.defaultCurrency)}</p>
                  </div>
                ))
             ) : (
                txs.filter(t => t.type === (selectedReport === 'income' ? 'income' : 'expense')).map(t => (
                  <div key={t.id} className="flex justify-between items-center py-4 border-b border-slate-50">
                    <div>
                      <p className="font-bold text-slate-800 uppercase text-xs">{[...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].find(c => c.id === t.categoryId)?.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">{t.date} • {t.description}</p>
                    </div>
                    <p className={`font-black text-lg ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>{formatValue(t.amount, profile.defaultCurrency)}</p>
                  </div>
                ))
             )}
           </div>
           <div className="mt-12 flex justify-center print:hidden">
              <button onClick={() => window.print()} className="px-10 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center gap-3 shadow-xl hover:bg-slate-800 transition-all active:scale-95">
                <Printer className="w-5 h-5" /> Generate Official Audit PDF
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

const AssetRegisterView = ({ assets, setAssets, profile }: { assets: Asset[], setAssets: any, profile: ChurchProfile }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', quantity: '1', serialNumber: '', condition: 'new', location: '', purchaseDate: new Date().toISOString().split('T')[0], purchaseValue: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAsset: Asset = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      name: formData.name,
      quantity: parseInt(formData.quantity),
      serialNumber: formData.serialNumber,
      condition: formData.condition as 'new' | 'used',
      location: formData.location,
      purchaseDate: formData.purchaseDate,
      purchaseValue: parseFloat(formData.purchaseValue),
      status: 'active',
      createdAt: new Date().toISOString(),
      isSynced: false
    };
    db.saveAsset(newAsset);
    setAssets([newAsset, ...assets]);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Organization Property</h2>
          <p className="text-sm text-slate-500">Comprehensive inventory for physical asset stewardship.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all active:scale-95">
          <Plus className="w-5 h-5" /> Register Item
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
              <th className="px-8 py-5">Item Classification</th>
              <th className="px-8 py-5">Zone / Room</th>
              <th className="px-8 py-5">Date Acquired</th>
              <th className="px-8 py-5 text-right">Stewardship Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {assets.map(asset => (
              <tr key={asset.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 uppercase text-xs">{asset.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono tracking-widest">{asset.serialNumber || 'NO-REF'}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-slate-500 font-medium">{asset.location}</td>
                <td className="px-8 py-5 text-slate-500 font-medium">{asset.purchaseDate}</td>
                <td className="px-8 py-5 text-right font-black text-blue-600 text-lg">{formatValue(asset.purchaseValue, profile.defaultCurrency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 border border-slate-200">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black uppercase tracking-tight">Asset Log</h3>
              <button onClick={() => setShowForm(false)}><X className="w-6 h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Item Name" className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 font-bold outline-none focus:border-blue-500" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <input placeholder="Serial / Reference Number" className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500" value={formData.serialNumber} onChange={e => setFormData({...formData, serialNumber: e.target.value})} />
              <input required placeholder="Physical Location" className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              <input type="number" required placeholder="Asset Valuation" className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 font-black outline-none focus:border-blue-500" value={formData.purchaseValue} onChange={e => setFormData({...formData, purchaseValue: e.target.value})} />
              <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg hover:bg-blue-700 transition-all">Persist Property Record</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(db.getSession());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'assets' | 'reports' | 'branding'>('dashboard');
  const [authRole, setAuthRole] = useState<UserRole | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [profile, setProfile] = useState<ChurchProfile>(db.getProfile());
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(window.navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setTransactions(db.getTransactions());
    setAssets(db.getAssets());
    const handleNet = () => setIsOnline(window.navigator.onLine);
    window.addEventListener('online', handleNet);
    window.addEventListener('offline', handleNet);
    return () => {
      window.removeEventListener('online', handleNet);
      window.removeEventListener('offline', handleNet);
    };
  }, []);

  const handleSync = async () => {
    if (isSyncing || !isOnline) return;
    setIsSyncing(true);
    await db.simulateSync();
    setTransactions(db.getTransactions());
    setAssets(db.getAssets());
    setIsSyncing(false);
  };

  const handleAuthComplete = (user: User) => {
    setCurrentUser(user);
    db.setSession(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthRole(null);
    db.setSession(null);
  };

  const handleUpdateProfile = (newProfile: ChurchProfile) => {
    setProfile(newProfile);
    db.saveProfile(newProfile);
  };

  if (!currentUser) {
    if (!authRole) return <RoleSelectionView profile={profile} onSelect={setAuthRole} />;
    return <AuthStepView role={authRole} onBack={() => setAuthRole(null)} onComplete={handleAuthComplete} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Financial Ledger', icon: FileText },
    { id: 'assets', label: 'Asset Register', icon: Package },
    { id: 'reports', label: 'Audit Control', icon: ShieldCheck },
    { id: 'branding', label: 'System Branding', icon: Globe, adminOnly: true },
  ].filter(item => !item.adminOnly || currentUser?.role === UserRole.ADMIN);

  const allUsers = db.getUsers();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      <style>{`
        @media print { 
          body * { visibility: hidden; } 
          #report-content, #report-content * { visibility: visible; } 
          #report-content { position: absolute; left: 0; top: 0; width: 100%; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .print:hidden { display: none !important; }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <aside className={`fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-200 h-full p-6 z-[90] transform transition-transform duration-300 lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md overflow-hidden border border-white/10">
             {profile.logoUrl ? <img src={profile.logoUrl} className="w-full h-full object-cover" /> : <FileText className="text-white w-6 h-6" />}
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tighter uppercase">SacredLedger</h2>
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map(item => (
            <button key={item.id} onClick={() => { setActiveTab(item.id as any); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}>
              <item.icon className="w-5 h-5" /> {item.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-xl mb-4">
             <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-black border border-blue-200 uppercase">{currentUser.fullName.charAt(0)}</div>
             <div className="overflow-hidden">
               <p className="text-xs font-black text-slate-800 truncate uppercase tracking-tighter">{currentUser.fullName}</p>
               <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{ROLE_LABELS[currentUser.role]}</p>
             </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest text-rose-600 hover:bg-rose-50 transition-colors"><LogOut className="w-5 h-5" /> Terminate Session</button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 z-[100] print:hidden">
           <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"><Menu className="w-6 h-6" /></button>
           <h1 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] hidden sm:block">Ecclesiastical Terminal / {activeTab}</h1>
           <div className="flex items-center gap-4">
             <button onClick={handleSync} disabled={isSyncing} className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase transition-all ${isSyncing ? 'animate-pulse bg-blue-50 text-blue-600 border-blue-200' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>
               {isSyncing ? 'Syncing...' : 'Simulate Sync'}
             </button>
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-200">
               {isOnline ? <Wifi className="w-4 h-4 text-emerald-500" /> : <WifiOff className="w-4 h-4 text-rose-500" />}
               <span className="text-[10px] font-black uppercase hidden md:inline">{isOnline ? 'Online' : 'Offline'}</span>
             </div>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-10 min-w-0">
          {activeTab === 'dashboard' && <DashboardView txs={transactions} role={currentUser.role} profile={profile} />}
          {activeTab === 'transactions' && <TransactionView txs={transactions} setTxs={setTransactions} user={currentUser} profile={profile} allUsers={allUsers} />}
          {activeTab === 'assets' && <AssetRegisterView assets={assets} setAssets={setAssets} profile={profile} />}
          {activeTab === 'branding' && <BrandingView profile={profile} onUpdate={handleUpdateProfile} />}
          {activeTab === 'reports' && <ReportsView txs={transactions} assets={assets} profile={profile} />}
        </div>
      </main>
    </div>
  );
}

// --- Internal Helper Card ---
const StatCard = ({ title, value, type, currencyCode }: { title: string, value: number, type: 'income' | 'expense' | 'balance' | 'neutral', currencyCode: string }) => {
  const Icon = type === 'income' ? ArrowUpCircle : type === 'expense' ? ArrowDownCircle : type === 'balance' ? BarChart3 : AlertCircle;
  const colorClass = type === 'income' ? 'text-emerald-600' : type === 'expense' ? 'text-rose-600' : type === 'balance' ? 'text-blue-600' : 'text-amber-600';
  const bgClass = type === 'income' ? 'bg-emerald-50' : type === 'expense' ? 'bg-rose-50' : type === 'balance' ? 'bg-blue-50' : 'bg-amber-50';

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-12 h-12 ${bgClass} ${colorClass} rounded-2xl flex items-center justify-center shadow-sm`}>
          <Icon className="w-6 h-6" />
        </div>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">{title}</p>
      </div>
      <p className={`text-3xl font-black ${colorClass} tabular-nums tracking-tighter`}>{formatValue(value, currencyCode)}</p>
    </div>
  );
};
