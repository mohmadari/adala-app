
import React, { useState, useMemo } from 'react';
import { 
  Hearing, Case, Payment, HearingStatus, CaseStatus, 
  CaseType, Lawyer, Court, UserRole, UserAccount 
} from '../types';
import { 
  FileText, Search, Calendar, Clock, User, Gavel, 
  Wallet, Filter, Download, Printer, ChevronDown, 
  TrendingUp, AlertCircle, CheckCircle2, Building2,
  Briefcase, ArrowUpRight, ArrowDownRight, LayoutGrid
} from 'lucide-react';

interface ReportsCenterProps {
  hearings: Hearing[];
  cases: Case[];
  payments: Payment[];
  lawyers: Lawyer[];
  courts: Court[];
  currentUser: UserAccount;
}

type ReportType = 'hearings' | 'cases' | 'finance' | 'performance';

const ReportsCenter: React.FC<ReportsCenterProps> = ({ 
  hearings, cases, payments, lawyers, courts, currentUser 
}) => {
  const [activeReport, setActiveReport] = useState<ReportType>('hearings');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filters State
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    lawyerId: currentUser.role === UserRole.GM ? '' : (currentUser.lawyerId || ''),
    caseType: '' as CaseType | '',
    caseStatus: '' as CaseStatus | '',
    courtId: '',
    minFees: '',
    maxFees: '',
    hearingStatus: '' as HearingStatus | '',
  });

  const isGM = currentUser.role === UserRole.GM;

  // --- Filtering Logic ---
  const filteredData = useMemo(() => {
    const lawyerFilteredCases = isGM ? cases : cases.filter(c => c.assignedLawyerId === currentUser.lawyerId);
    const lawyerFilteredHearings = isGM ? hearings : hearings.filter(h => h.lawyerId === currentUser.lawyerId);
    const lawyerFilteredPayments = isGM ? payments : payments.filter(p => {
      const c = cases.find(cs => cs.id === p.caseId);
      return c?.assignedLawyerId === currentUser.lawyerId;
    });

    switch (activeReport) {
      case 'hearings':
        return lawyerFilteredHearings.filter(h => {
          const caseObj = cases.find(c => c.id === h.caseId);
          const matchDate = (!filters.dateFrom || h.date >= filters.dateFrom) && (!filters.dateTo || h.date <= filters.dateTo);
          const matchLawyer = !filters.lawyerId || h.lawyerId === filters.lawyerId;
          const matchStatus = !filters.hearingStatus || h.status === filters.hearingStatus;
          const matchSearch = !searchTerm || caseObj?.title.includes(searchTerm) || caseObj?.caseNumber.includes(searchTerm);
          return matchDate && matchLawyer && matchStatus && matchSearch;
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      case 'cases':
        return lawyerFilteredCases.filter(c => {
          const matchSearch = !searchTerm || c.title.includes(searchTerm) || c.plaintiff.includes(searchTerm) || c.defendant.includes(searchTerm) || c.caseNumber.includes(searchTerm);
          const matchType = !filters.caseType || c.type === filters.caseType;
          const matchStatus = !filters.caseStatus || c.status === filters.caseStatus;
          const matchCourt = !filters.courtId || c.courtId === filters.courtId;
          const matchLawyer = !filters.lawyerId || c.assignedLawyerId === filters.lawyerId;
          const matchFees = (!filters.minFees || c.totalFees >= Number(filters.minFees)) && (!filters.maxFees || c.totalFees <= Number(filters.maxFees));
          return matchSearch && matchType && matchStatus && matchCourt && matchLawyer && matchFees;
        });

      case 'finance':
        return lawyerFilteredPayments.filter(p => {
          const caseObj = cases.find(c => c.id === p.caseId);
          const matchDate = (!filters.dateFrom || p.date >= filters.dateFrom) && (!filters.dateTo || p.date <= filters.dateTo);
          const matchSearch = !searchTerm || caseObj?.title.includes(searchTerm) || caseObj?.caseNumber.includes(searchTerm);
          const matchLawyer = !filters.lawyerId || caseObj?.assignedLawyerId === filters.lawyerId;
          return matchDate && matchSearch && matchLawyer;
        });

      case 'performance':
        // Logic handled in render specifically
        return [];
      
      default:
        return [];
    }
  }, [activeReport, filters, searchTerm, cases, hearings, payments, isGM, currentUser.lawyerId]);

  // --- KPI Calculations ---
  const kpis = useMemo(() => {
    if (activeReport === 'hearings') {
      return [
        { label: 'إجمالي الجلسات', value: filteredData.length, icon: Calendar, color: 'text-blue-600' },
        { label: 'جلسات مجدولة', value: filteredData.filter((h: any) => h.status === HearingStatus.SCHEDULED).length, icon: Clock, color: 'text-amber-600' },
        { label: 'قرارات نهائية', value: filteredData.filter((h: any) => h.status === HearingStatus.FINAL_DECISION).length, icon: CheckCircle2, color: 'text-emerald-600' },
      ];
    }
    if (activeReport === 'cases') {
      const totalFees = (filteredData as Case[]).reduce((sum, c) => sum + c.totalFees, 0);
      return [
        { label: 'عدد القضايا', value: filteredData.length, icon: Briefcase, color: 'text-slate-900' },
        { label: 'قضايا منتهية', value: filteredData.filter((c: any) => c.status === CaseStatus.CLOSED).length, icon: CheckCircle2, color: 'text-emerald-600' },
        { label: 'إجمالي القيمة', value: `${totalFees.toLocaleString()} ريال`, icon: Wallet, color: 'text-amber-600' },
      ];
    }
    if (activeReport === 'finance') {
      const total = (filteredData as Payment[]).reduce((sum, p) => sum + p.amount, 0);
      return [
        { label: 'عدد الدفعات', value: filteredData.length, icon: FileText, color: 'text-blue-600' },
        { label: 'إجمالي المحصل', value: `${total.toLocaleString()} ريال`, icon: Wallet, color: 'text-emerald-600' },
      ];
    }
    return [];
  }, [activeReport, filteredData]);

  const handlePrint = () => window.print();

  return (
    <div className="space-y-8 animate-in fade-in duration-500 print:bg-white print:p-0">
      {/* Header & Tabs */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 print:hidden">
        <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full md:w-auto overflow-x-auto no-scrollbar">
          {[
            { id: 'hearings', label: 'تقارير الجلسات', icon: Gavel },
            { id: 'cases', label: 'تقارير القضايا', icon: Briefcase },
            { id: 'finance', label: 'التقارير المالية', icon: Wallet },
            { id: 'performance', label: 'مؤشرات الإنجاز', icon: TrendingUp },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveReport(tab.id as ReportType); resetFilters(); }}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black transition-all whitespace-nowrap ${
                activeReport === tab.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <tab.icon size={16} /> {tab.label}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-3">
           <button onClick={handlePrint} className="p-4 bg-slate-50 text-slate-600 rounded-2xl hover:bg-slate-100 transition-all border border-slate-100">
             <Printer size={20} />
           </button>
           <button className="flex items-center gap-2 px-6 py-4 bg-slate-950 text-white rounded-2xl font-black text-xs hover:bg-black transition-all shadow-xl shadow-slate-900/20">
             <Download size={18} /> تصدير التقرير
           </button>
        </div>
      </div>

      {/* Statistics Quick View */}
      {activeReport !== 'performance' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {kpis.map((kpi, idx) => (
            <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-amber-200 transition-all">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{kpi.label}</p>
                <h4 className={`text-2xl font-black ${kpi.color}`}>{kpi.value}</h4>
              </div>
              <div className={`p-4 bg-slate-50 rounded-2xl ${kpi.color}`}>
                <kpi.icon size={24} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter Engine */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 print:hidden">
        <div className="flex items-center gap-3 mb-8">
           <Filter className="text-amber-600" size={20} />
           <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">محرك البحث المتقدم</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Search Term */}
          <div className="lg:col-span-2 relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="بحث بالاسم، الرقم، أو العنوان..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-12 pl-4 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-amber-500 outline-none font-bold text-sm transition-all"
            />
          </div>

          {/* Date Range */}
          {(activeReport === 'hearings' || activeReport === 'finance') && (
            <>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 pr-2">من تاريخ</label>
                <input 
                  type="date" 
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl font-bold text-xs" 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 pr-2">إلى تاريخ</label>
                <input 
                  type="date" 
                  value={filters.dateTo}
                  onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl font-bold text-xs" 
                />
              </div>
            </>
          )}

          {/* GM Specific Filter: Lawyer */}
          {isGM && (
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 pr-2">حسب المحامي</label>
              <select 
                value={filters.lawyerId}
                onChange={(e) => setFilters({...filters, lawyerId: e.target.value})}
                className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl font-bold text-xs"
              >
                <option value="">جميع المحامين</option>
                {lawyers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
          )}

          {/* Case Specific Filters */}
          {activeReport === 'cases' && (
            <>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 pr-2">نوع القضية</label>
                <select 
                  value={filters.caseType}
                  onChange={(e) => setFilters({...filters, caseType: e.target.value as CaseType})}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl font-bold text-xs"
                >
                  <option value="">جميع الأنواع</option>
                  {Object.values(CaseType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 pr-2">المحكمة</label>
                <select 
                  value={filters.courtId}
                  onChange={(e) => setFilters({...filters, courtId: e.target.value})}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl font-bold text-xs"
                >
                  <option value="">جميع المحاكم</option>
                  {courts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 pr-2">حالة القضية</label>
                <select 
                  value={filters.caseStatus}
                  onChange={(e) => setFilters({...filters, caseStatus: e.target.value as CaseStatus})}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl font-bold text-xs"
                >
                  <option value="">جميع الحالات</option>
                  {Object.values(CaseStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </>
          )}

          {/* Hearing Status Filter */}
          {activeReport === 'hearings' && (
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 pr-2">حالة الجلسة</label>
              <select 
                value={filters.hearingStatus}
                onChange={(e) => setFilters({...filters, hearingStatus: e.target.value as HearingStatus})}
                className="w-full p-4 bg-slate-50 border-2 border-slate-50 rounded-2xl font-bold text-xs"
              >
                <option value="">جميع الحالات</option>
                {Object.values(HearingStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Report Result Area */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        {activeReport === 'hearings' && renderHearingsTable(filteredData as Hearing[], cases, lawyers)}
        {activeReport === 'cases' && renderCasesTable(filteredData as Case[], lawyers, courts)}
        {activeReport === 'finance' && renderFinanceTable(filteredData as Payment[], cases)}
        {activeReport === 'performance' && renderPerformanceReport(cases, hearings, lawyers, isGM)}
      </div>

      <style>{`
        @media print {
          body { background: white; }
          .no-print { display: none; }
          main { margin-right: 0 !important; padding: 0 !important; }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );

  function resetFilters() {
    setFilters({
      dateFrom: '', dateTo: '', lawyerId: isGM ? '' : (currentUser.lawyerId || ''),
      caseType: '', caseStatus: '', courtId: '', minFees: '', maxFees: '', hearingStatus: ''
    });
    setSearchTerm('');
  }

  // --- Rendering Helpers ---

  function renderHearingsTable(data: Hearing[], cases: Case[], lawyers: Lawyer[]) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
            <tr>
              <th className="px-8 py-6">تاريخ الجلسة</th>
              <th className="px-8 py-6">رقم القضية</th>
              <th className="px-8 py-6">مسمى القضية</th>
              <th className="px-8 py-6">المحامي المسئول</th>
              <th className="px-8 py-6">الحالة</th>
              <th className="px-8 py-6">تاريخ القادمة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length > 0 ? data.map(h => {
              const c = cases.find(cs => cs.id === h.caseId);
              const l = lawyers.find(law => law.id === h.lawyerId);
              return (
                <tr key={h.id} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-5 font-black text-slate-700">{h.date}</td>
                  <td className="px-8 py-5 font-bold text-amber-600 text-xs">{c?.caseNumber}</td>
                  <td className="px-8 py-5 font-bold text-slate-800 text-sm max-w-xs truncate">{c?.title}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-[10px] text-white font-black">{l?.name.charAt(0)}</div>
                      <span className="text-xs font-bold text-slate-600">{l?.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black ${
                      h.status === HearingStatus.FINAL_DECISION ? 'bg-emerald-100 text-emerald-700' : 
                      h.status === HearingStatus.POSTPONED ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {h.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 font-bold text-blue-600 text-xs">{h.nextHearingDate || '--'}</td>
                </tr>
              );
            }) : (
              <tr><td colSpan={6} className="px-8 py-20 text-center text-slate-400 font-bold">لا توجد نتائج مطابقة</td></tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function renderCasesTable(data: Case[], lawyers: Lawyer[], courts: Court[]) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
            <tr>
              <th className="px-8 py-6">رقم القضية</th>
              <th className="px-8 py-6">النوع</th>
              <th className="px-8 py-6">الموكل (المدعي)</th>
              <th className="px-8 py-6">الخصم</th>
              <th className="px-8 py-6">المحكمة</th>
              <th className="px-8 py-6">الأتعاب</th>
              <th className="px-8 py-6">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length > 0 ? data.map(c => (
              <tr key={c.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-8 py-5 font-black text-amber-600 text-xs">{c.caseNumber}</td>
                <td className="px-8 py-5 font-bold text-slate-500 text-xs">{c.type}</td>
                <td className="px-8 py-5 font-black text-slate-800 text-sm">{c.plaintiff}</td>
                <td className="px-8 py-5 font-bold text-slate-600 text-sm">{c.defendant}</td>
                <td className="px-8 py-5 text-xs font-bold">{courts.find(ct => ct.id === c.courtId)?.name}</td>
                <td className="px-8 py-5 font-black text-emerald-600 text-sm">{c.totalFees.toLocaleString()} ريال</td>
                <td className="px-8 py-5">
                   <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[9px] font-black rounded-full">{c.status}</span>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={7} className="px-8 py-20 text-center text-slate-400 font-bold">لا توجد نتائج مطابقة</td></tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function renderFinanceTable(data: Payment[], cases: Case[]) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
            <tr>
              <th className="px-8 py-6">تاريخ السند</th>
              <th className="px-8 py-6">رقم القضية</th>
              <th className="px-8 py-6">اسم الموكل</th>
              <th className="px-8 py-6">المبلغ المستلم</th>
              <th className="px-8 py-6">ملاحظات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length > 0 ? data.map(p => {
              const c = cases.find(cs => cs.id === p.caseId);
              return (
                <tr key={p.id} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-5 font-black text-slate-700">{p.date}</td>
                  <td className="px-8 py-5 font-bold text-amber-600 text-xs">{c?.caseNumber}</td>
                  <td className="px-8 py-5 font-black text-slate-800 text-sm">{c?.plaintiff}</td>
                  <td className="px-8 py-5 font-black text-emerald-600 text-base">+{p.amount.toLocaleString()} ريال</td>
                  <td className="px-8 py-5 text-slate-400 text-xs font-bold">{p.note}</td>
                </tr>
              );
            }) : (
              <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-bold">لا توجد نتائج مطابقة</td></tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  function renderPerformanceReport(cases: Case[], hearings: Hearing[], lawyers: Lawyer[], isGM: boolean) {
    // تقرير الإنجاز يحسب أداء كل محامي
    const targets = isGM ? lawyers : lawyers.filter(l => l.id === currentUser.lawyerId);

    return (
      <div className="p-8 space-y-10">
        <div className="flex items-center gap-4 border-b pb-6">
           <div className="w-12 h-12 bg-amber-600 rounded-2xl flex items-center justify-center text-white">
             <TrendingUp size={24} />
           </div>
           <div>
             <h3 className="text-xl font-black text-slate-900">مؤشرات الأداء القانوني</h3>
             <p className="text-xs font-bold text-slate-400 mt-1">تقييم سرعة الفصل والإنجاز السنوي</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {targets.map(l => {
             const lawyerCases = cases.filter(c => c.assignedLawyerId === l.id);
             const closedCases = lawyerCases.filter(c => c.status === CaseStatus.CLOSED).length;
             const completionRate = lawyerCases.length > 0 ? Math.round((closedCases / lawyerCases.length) * 100) : 0;
             const lawyerHearings = hearings.filter(h => h.lawyerId === l.id).length;

             return (
               <div key={l.id} className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 hover:shadow-lg transition-all space-y-6">
                 <div className="flex justify-between items-center">
                   <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black">{l.name.charAt(0)}</div>
                     <div>
                       <h4 className="font-black text-slate-800">{l.name}</h4>
                       <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">{l.specialty}</p>
                     </div>
                   </div>
                   <div className="text-left">
                     <span className="text-2xl font-black text-slate-900">{completionRate}%</span>
                     <p className="text-[9px] font-black text-slate-400 uppercase">معدل الإغلاق</p>
                   </div>
                 </div>

                 {/* Progress Bar */}
                 <div className="space-y-2">
                   <div className="flex justify-between text-[10px] font-black text-slate-400">
                     <span>إجمالي القضايا: {lawyerCases.length}</span>
                     <span>مغلقة: {closedCases}</span>
                   </div>
                   <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                     <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${completionRate}%` }}></div>
                   </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center">
                       <p className="text-[9px] font-black text-slate-400 uppercase mb-1">إجمالي الحضور</p>
                       <span className="font-black text-slate-800">{lawyerHearings} جلسة</span>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-100 text-center">
                       <p className="text-[9px] font-black text-slate-400 uppercase mb-1">القضايا الجارية</p>
                       <span className="font-black text-amber-600">{lawyerCases.length - closedCases} ملف</span>
                    </div>
                 </div>
               </div>
             );
           })}
        </div>
      </div>
    );
  }
};

export default ReportsCenter;
