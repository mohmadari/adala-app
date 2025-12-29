
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Case, Lawyer, Hearing, CaseStatus, CaseType } from '../types';
import { Briefcase, Clock, CalendarDays, Wallet, TrendingUp } from 'lucide-react';

interface DashboardProps {
  cases: Case[];
  lawyers: Lawyer[];
  hearings: Hearing[];
  isGM: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ cases, lawyers, hearings }) => {
  const totalFees = cases.reduce((acc, c) => acc + c.totalFees, 0);
  const activeCases = cases.filter(c => c.status !== CaseStatus.CLOSED && c.status !== CaseStatus.EXCLUDED).length;
  
  const stats = [
    { label: 'إجمالي القضايا', value: cases.length, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'القضايا الجارية', value: activeCases, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'جلسات اليوم', value: hearings.filter(h => h.date === new Date().toISOString().split('T')[0]).length, icon: CalendarDays, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'إجمالي الأتعاب (ريال)', value: totalFees.toLocaleString(), icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  // حساب توزيع أنواع القضايا بشكل ديناميكي
  const typeData = Object.values(CaseType).map(type => ({
    name: type,
    count: cases.filter(c => c.type === type).length
  })).filter(item => item.count > 0);

  const lawyerEfficiency = lawyers.map(l => ({
    name: l.name,
    cases: cases.filter(c => c.assignedLawyerId === l.id).length,
    hearings: hearings.filter(h => h.lawyerId === l.id).length
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#6366f1'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-6 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className={`${stat.bg} ${stat.color} p-5 rounded-2xl group-hover:scale-110 transition-transform`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-slate-400 text-xs font-black uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-black mt-1 text-slate-800 tracking-tight">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2"><TrendingUp className="text-amber-500" /> تحليل أداء المحامين</h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border">إحصائيات فورية</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lawyerEfficiency} barGap={12}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} style={{ fontSize: '10px', fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} style={{ fontSize: '10px' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="cases" name="عدد القضايا" fill="#3b82f6" radius={[10, 10, 0, 0]} barSize={20} />
                <Bar dataKey="hearings" name="عدد الجلسات" fill="#f59e0b" radius={[10, 10, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-2"><Briefcase className="text-amber-500" /> توزيع أنواع القضايا</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="count"
                >
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-8 space-y-3 overflow-y-auto max-h-40 scrollbar-hide">
             {typeData.map((t, i) => (
               <div key={i} className="flex justify-between items-center text-xs">
                 <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                   <span className="font-bold text-slate-600">{t.name}</span>
                 </div>
                 <span className="font-black text-slate-800">{t.count}</span>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
