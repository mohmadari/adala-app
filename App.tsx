
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CaseManager from './components/CaseManager';
import HearingManager from './components/HearingManager';
import ReportsCenter from './components/ReportsCenter';
import CourtManager from './components/CourtManager';
import LawyerManager from './components/LawyerManager';
import FinanceManager from './components/FinanceManager';
import Login from './components/Login';
import { 
  Case, Lawyer, CaseStatus, 
  Hearing, HearingStatus, UserAccount, UserRole, Court, Payment 
} from './types';
import { Menu, RefreshCw, ShieldCheck, Home, Briefcase, Wallet, MoreHorizontal } from 'lucide-react';
import { cloudDb } from './services/supabase';

const INITIAL_GM: UserAccount = {
  id: 'gm1',
  username: 'admin',
  password: '123',
  name: 'المدير العام',
  role: UserRole.GM
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle');

  const [users, setUsers] = useState<UserAccount[]>([INITIAL_GM]);
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [hearings, setHearings] = useState<Hearing[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    const loadAllData = async () => {
      setIsLoading(true);
      try {
        const [u, l, ct, cs, h, p] = await Promise.all([
          cloudDb.getAll('users'),
          cloudDb.getAll('lawyers'),
          cloudDb.getAll('courts'),
          cloudDb.getAll('cases'),
          cloudDb.getAll('hearings'),
          cloudDb.getAll('payments')
        ]);

        if (u && u.length > 0) setUsers(u);
        else await cloudDb.upsert('users', INITIAL_GM);

        if (l) setLawyers(l);
        if (ct) setCourts(ct);
        if (cs) setCases(cs);
        if (h) setHearings(h);
        if (p) setPayments(p);
      } catch (err) {
        console.error("Cloud sync error:", err);
        setSyncStatus('error');
      } finally {
        setIsLoading(false);
      }
    };

    loadAllData();
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const isGM = currentUser?.role === UserRole.GM;
  const filteredCases = isGM ? cases : cases.filter(c => c.assignedLawyerId === currentUser?.lawyerId);
  const filteredHearings = isGM ? hearings : hearings.filter(h => h.lawyerId === currentUser?.lawyerId);

  const onAddLawyer = async (l: Lawyer, u: UserAccount) => {
    setLawyers(prev => [...prev, l]);
    setUsers(prev => [...prev, u]);
    setSyncStatus('syncing');
    try {
      await cloudDb.upsert('lawyers', l);
      await cloudDb.upsert('users', u);
    } finally { setSyncStatus('idle'); }
  };

  const onAddCase = async (c: Case) => {
    setCases(prev => [c, ...prev]);
    setSyncStatus('syncing');
    try { await cloudDb.upsert('cases', c); } finally { setSyncStatus('idle'); }
  };

  const onUpdateCase = async (c: Case) => {
    setCases(prev => prev.map(item => item.id === c.id ? c : item));
    setSyncStatus('syncing');
    try { await cloudDb.upsert('cases', c); } finally { setSyncStatus('idle'); }
  };

  const onAddCourt = async (c: Court) => {
    setCourts(prev => [c, ...prev]);
    setSyncStatus('syncing');
    try { await cloudDb.upsert('courts', c); } finally { setSyncStatus('idle'); }
  };

  const onUpdateCourt = async (c: Court) => {
    setCourts(prev => prev.map(item => item.id === c.id ? c : item));
    setSyncStatus('syncing');
    try { await cloudDb.upsert('courts', c); } finally { setSyncStatus('idle'); }
  };

  const onAddPayment = async (p: Payment) => {
    setPayments(prev => [p, ...prev]);
    setSyncStatus('syncing');
    try { await cloudDb.upsert('payments', p); } finally { setSyncStatus('idle'); }
  };

  const onAddHearing = async (h: Hearing) => {
    setHearings(prev => [h, ...prev]);
    setSyncStatus('syncing');
    try {
      await cloudDb.upsert('hearings', h);
      if (h.status === HearingStatus.FINAL_DECISION) {
        const targetCase = cases.find(c => c.id === h.caseId);
        if (targetCase) {
          const updated = { ...targetCase, status: CaseStatus.CLOSED };
          setCases(prev => prev.map(c => c.id === h.caseId ? updated : c));
          await cloudDb.upsert('cases', updated);
        }
      }
    } finally { setSyncStatus('idle'); }
  };

  if (!currentUser) return <Login onLogin={setCurrentUser} users={users} />;

  return (
    <div className="min-h-screen bg-slate-50 flex font-['Cairo'] overflow-hidden" dir="rtl">
      <Sidebar 
        activeTab={activeTab} setActiveTab={setActiveTab} 
        user={currentUser} onLogout={() => setCurrentUser(null)} 
        isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 lg:mr-72 flex flex-col h-screen overflow-hidden relative">
        <header className="flex justify-between items-center px-4 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-100 z-50 lg:hidden shrink-0">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-amber-500 shadow-lg border-2 border-slate-800">
               <ShieldCheck size={20} />
             </div>
             <div>
               <h1 className="text-sm font-black text-slate-900">عدالة سحابي</h1>
               <div className="flex items-center gap-1.5">
                 <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                 <span className="text-[9px] font-bold text-slate-400 uppercase">{isOnline ? 'سحابي' : 'أوفلاين'}</span>
               </div>
             </div>
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2.5 bg-slate-100 rounded-xl text-slate-600 active:scale-90 transition-transform">
            <Menu size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 pt-4 pb-32 lg:p-8">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
              <RefreshCw size={48} className="text-amber-600 animate-spin opacity-40" />
              <p className="text-sm font-black text-slate-400">جاري الاتصال بالسحابة...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && <Dashboard cases={filteredCases} lawyers={lawyers} hearings={filteredHearings} isGM={isGM} />}
              {activeTab === 'cases' && <CaseManager cases={filteredCases} lawyers={lawyers} courts={courts} isGM={isGM} onAddCase={onAddCase} onUpdateCase={onUpdateCase} />}
              {activeTab === 'hearings' && <HearingManager hearings={filteredHearings} cases={filteredCases} lawyerId={currentUser.lawyerId} onUpdateHearing={(id, upd)=>{
                const h = hearings.find(item=>item.id===id);
                if(h) {
                  const updated = {...h, ...upd};
                  setHearings(prev=>prev.map(item=>item.id===id?updated:item));
                  cloudDb.upsert('hearings', updated);
                }
              }} onAddHearing={onAddHearing} onDeleteHearing={(id)=>{
                setHearings(prev=>prev.filter(h=>h.id!==id));
                cloudDb.delete('hearings', id);
              }} />}
              {activeTab === 'finance' && <FinanceManager cases={cases} payments={payments} onAddPayment={onAddPayment} />}
              {activeTab === 'lawyers' && <LawyerManager lawyers={lawyers} users={users} onAddLawyer={onAddLawyer} onUpdateLawyer={()=>{}} />}
              {activeTab === 'courts' && <CourtManager courts={courts} onAddCourt={onAddCourt} onUpdateCourt={onUpdateCourt} />}
              {activeTab === 'reports' && <ReportsCenter hearings={hearings} cases={cases} payments={payments} lawyers={lawyers} courts={courts} currentUser={currentUser} />}
            </>
          )}
        </div>

        <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-2xl border-t border-slate-100 px-6 py-4 lg:hidden flex justify-between items-center z-[60] pb-8 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'dashboard' ? 'text-amber-600' : 'text-slate-400'}`}>
            <Home size={22} strokeWidth={activeTab === 'dashboard' ? 3 : 2} />
            <span className="text-[9px] font-black">الرئيسية</span>
          </button>
          <button onClick={() => setActiveTab('cases')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'cases' ? 'text-amber-600' : 'text-slate-400'}`}>
            <Briefcase size={22} strokeWidth={activeTab === 'cases' ? 3 : 2} />
            <span className="text-[9px] font-black">القضايا</span>
          </button>
          <div className="relative -mt-12">
            <button 
              onClick={() => setActiveTab('hearings')}
              className="w-14 h-14 bg-slate-900 rounded-full flex items-center justify-center text-white shadow-xl shadow-slate-900/40 border-4 border-slate-50 active:scale-95 transition-transform"
            >
              <RefreshCw size={24} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
            </button>
          </div>
          <button onClick={() => setActiveTab('finance')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'finance' ? 'text-amber-600' : 'text-slate-400'}`}>
            <Wallet size={22} strokeWidth={activeTab === 'finance' ? 3 : 2} />
            <span className="text-[9px] font-black">المالية</span>
          </button>
          <button onClick={() => setIsSidebarOpen(true)} className="flex flex-col items-center gap-1.5 text-slate-400">
            <MoreHorizontal size={22} />
            <span className="text-[9px] font-black">المزيد</span>
          </button>
        </nav>
      </main>
    </div>
  );
};

export default App;
