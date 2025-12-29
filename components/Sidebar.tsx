
import React from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  CalendarDays, 
  Settings, 
  Gavel,
  LogOut,
  Building2,
  WalletCards,
  ShieldCheck,
  FileBarChart,
  X
} from 'lucide-react';
import { UserAccount, UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserAccount;
  onLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout, isOpen, onClose }) => {
  const isGM = user.role === UserRole.GM;

  const gmItems = [
    { id: 'dashboard', label: 'الإحصائيات العامة', icon: LayoutDashboard },
    { id: 'cases', label: 'إدارة القضايا', icon: Briefcase },
    { id: 'lawyers', label: 'إدارة المحامين', icon: Users },
    { id: 'courts', label: 'إدارة المحاكم', icon: Building2 },
    { id: 'finance', label: 'المالية والأتعاب', icon: WalletCards },
    { id: 'reports', label: 'مركز التقارير', icon: FileBarChart },
    { id: 'settings', label: 'إعدادات المدير', icon: Settings },
  ];

  const lawyerItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'lawyer-cases', label: 'قضاياي', icon: Briefcase },
    { id: 'hearings', label: 'الجلسات اليومية', icon: CalendarDays },
    { id: 'reports', label: 'التقارير والإنجاز', icon: FileBarChart },
  ];

  const menuItems = isGM ? gmItems : lawyerItems;

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[60] lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={`
        fixed right-0 top-0 h-screen bg-slate-950 text-white flex flex-col border-l border-slate-800 shadow-2xl z-[70] transition-transform duration-300 ease-in-out
        w-72 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8 flex items-center justify-between border-b border-slate-900 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-600 rounded-lg">
              <Gavel className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter">عدالة</h1>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 mt-8 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          <p className="text-[10px] text-slate-500 font-bold px-4 mb-4 uppercase tracking-[0.2em]">القائمة الرئيسية</p>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (onClose) onClose();
              }}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${
                activeTab === item.id 
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'group-hover:text-amber-500 transition-colors'} />
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="p-6 border-t border-slate-900 bg-slate-950/80 space-y-4">
          <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800/50 flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-amber-600/10 flex items-center justify-center border border-amber-600/20">
               <ShieldCheck size={20} className="text-amber-500" />
             </div>
             <div className="flex-1 min-w-0">
               <p className="text-[10px] text-amber-500 font-black uppercase mb-0.5">{user.role}</p>
               <p className="text-xs font-bold text-slate-200 truncate">{user.name}</p>
             </div>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-3 py-4 text-red-400 hover:bg-red-500/10 rounded-2xl transition-all font-bold text-sm"
          >
            <LogOut size={18} />
            <span>خروج آمن</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
