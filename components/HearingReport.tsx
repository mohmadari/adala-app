
import React, { useState } from 'react';
import { Hearing, Case, HearingStatus } from '../types';
import { Calendar, Filter, Search, Download, FileText, ChevronRight, User } from 'lucide-react';

interface HearingReportProps {
  hearings: Hearing[];
  cases: Case[];
  lawyerId?: string;
}

const HearingReport: React.FC<HearingReportProps> = ({ hearings, cases, lawyerId }) => {
  const [dateRange, setDateRange] = useState({
    from: new Date().toISOString().split('T')[0],
    to: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const filteredHearings = hearings.filter(h => {
    const hearingDate = new Date(h.date);
    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);
    return hearingDate >= fromDate && hearingDate <= toDate;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
          <div className="space-y-4 flex-1">
            <h3 className="text-xl font-black flex items-center gap-3">
              <FileText className="text-amber-600" /> تقرير جدول الجلسات القادمة
            </h3>
            <div className="flex gap-4">
              <div className="space-y-1 flex-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">من تاريخ</label>
                <input 
                  type="date" 
                  value={dateRange.from}
                  onChange={e => setDateRange({...dateRange, from: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-500" 
                />
              </div>
              <div className="space-y-1 flex-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">إلى تاريخ</label>
                <input 
                  type="date" 
                  value={dateRange.to}
                  onChange={e => setDateRange({...dateRange, to: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm font-bold outline-none focus:ring-2 focus:ring-amber-500" 
                />
              </div>
            </div>
          </div>
          <button className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs hover:bg-black transition-all flex items-center gap-2 shadow-xl shadow-slate-900/10">
            <Download size={18} /> طباعة التقرير / PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredHearings.length > 0 ? (
          filteredHearings.map(h => {
            const c = cases.find(cs => cs.id === h.caseId);
            return (
              <div key={h.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:border-amber-500 transition-all flex items-center gap-8 group">
                <div className="w-24 h-24 bg-slate-950 rounded-3xl flex flex-col items-center justify-center text-white shadow-lg group-hover:bg-amber-600 transition-colors">
                  <span className="text-[10px] font-bold opacity-60 uppercase">{new Date(h.date).toLocaleDateString('ar-SA', { month: 'short' })}</span>
                  <span className="text-3xl font-black leading-none">{new Date(h.date).getDate()}</span>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">{c?.caseNumber}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
                    <span className="text-xs font-bold text-slate-400 uppercase">{c?.type}</span>
                  </div>
                  <h4 className="text-lg font-black text-slate-900">{c?.title}</h4>
                  <div className="flex gap-4 mt-3">
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
                       <User size={14} className="text-amber-500" /> الخصم: {c?.defendant}
                    </div>
                  </div>
                </div>

                <div className="text-left space-y-2">
                   <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase text-center ${
                     h.status === HearingStatus.SCHEDULED ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-500'
                   }`}>
                     {h.status}
                   </div>
                   <button className="text-slate-300 group-hover:text-amber-600 transition-colors">
                     <ChevronRight size={24} />
                   </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white p-20 rounded-[3rem] border-2 border-dashed border-slate-100 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
               <Calendar size={40} />
            </div>
            <p className="text-slate-400 font-bold">لا توجد جلسات مجدولة في النطاق الزمني المحدد</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HearingReport;
