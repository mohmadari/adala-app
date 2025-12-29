
import React, { useState } from 'react';
import { Case, CaseType, CaseStatus, Lawyer, Court } from '../types';
import { Plus, Search, Scale, User, Wallet, Calendar, Info, BrainCircuit, Loader2, AlertCircle, Edit2, X } from 'lucide-react';
import { analyzeCaseDescription } from '../services/geminiService';

interface CaseManagerProps {
  cases: Case[];
  lawyers: Lawyer[];
  courts: Court[];
  isGM: boolean;
  onAddCase: (c: Case) => void;
  onUpdateCase: (c: Case) => void;
}

const CaseManager: React.FC<CaseManagerProps> = ({ cases, lawyers, courts, isGM, onAddCase, onUpdateCase }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<Partial<Case>>({ 
    type: CaseType.CIVIL,
    hijriYear: '1446'
  });

  const handleAIAnalyze = async () => {
    if (!form.subject) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeCaseDescription(form.subject);
      setForm(prev => ({
        ...prev,
        priority: result.suggestedPriority,
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const validateDuplicate = () => {
    return cases.some(c => 
      c.id !== editingCase?.id &&
      c.caseSeqNumber === form.caseSeqNumber && 
      c.courtId === form.courtId && 
      c.type === form.type && 
      c.hijriYear === form.hijriYear
    );
  };

  const handleSave = () => {
    setError('');
    if (!form.title || !form.plaintiff || !form.defendant || !form.caseSeqNumber || !form.courtId) {
      setError('يرجى إكمال كافة الحقول الأساسية');
      return;
    }

    if (validateDuplicate()) {
      setError('عذراً، هذا الرقم مسجل مسبقاً لهذه المحكمة وهذا النوع في نفس العام');
      return;
    }

    if (editingCase) {
      const compoundNumber = `${form.caseSeqNumber} / ${form.type} / ${form.hijriYear}هـ`;
      onUpdateCase({
        ...editingCase,
        ...form,
        caseNumber: compoundNumber,
      } as Case);
      setEditingCase(null);
    } else {
      const caseId = Math.random().toString(36).substr(2, 9);
      const compoundNumber = `${form.caseSeqNumber} / ${form.type} / ${form.hijriYear}هـ`;
      onAddCase({
        ...form as Case,
        id: caseId,
        caseNumber: compoundNumber,
        status: CaseStatus.NEW,
        receivedAmount: 0,
        createdAt: new Date().toISOString(),
      });
      setIsAdding(false);
    }
    resetForm();
  };

  const startEdit = (c: Case) => {
    setEditingCase(c);
    setForm(c);
  };

  const resetForm = () => {
    setForm({ type: CaseType.CIVIL, hijriYear: '1446' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
        <div className="relative w-96">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input className="w-full pr-12 pl-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-amber-500 font-bold text-sm" placeholder="بحث برقم القضية، الموكل، أو المسمى..." />
        </div>
        {isGM && (
          <button onClick={() => { resetForm(); setIsAdding(true); }} className="bg-slate-950 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-black transition-all font-bold text-sm shadow-xl shadow-slate-900/20">
            <Plus size={20} /> قيد قضية جديدة
          </button>
        )}
      </div>

      {(isAdding || editingCase) && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border-2 border-amber-100 overflow-y-auto max-h-[85vh] animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-center mb-8 border-b pb-4">
            <h3 className="text-2xl font-black text-slate-800">{editingCase ? 'تعديل بيانات القضية' : 'تفاصيل قيد ملف قضية'}</h3>
            <button onClick={() => { setIsAdding(false); setEditingCase(null); }} className="text-slate-400 hover:text-red-500 transition-colors">✕</button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold animate-pulse">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">رقم القضية في السجل</label>
              <input 
                className="w-full border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-amber-500 font-bold bg-slate-50/50" 
                placeholder="مثال: 456"
                value={form.caseSeqNumber || ''}
                onChange={e => setForm({...form, caseSeqNumber: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">نوع القضية</label>
              <select value={form.type} className="w-full border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-amber-500 font-bold bg-slate-50/50" onChange={e => setForm({...form, type: e.target.value as CaseType})}>
                {Object.values(CaseType).map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">العام الهجري</label>
              <input 
                className="w-full border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-amber-500 font-bold bg-slate-50/50" 
                value={form.hijriYear}
                onChange={e => setForm({...form, hijriYear: e.target.value})} 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">عنوان القضية</label>
              <input value={form.title || ''} className="w-full border border-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-amber-500" placeholder="مثال: تعويض مادي..." onChange={e => setForm({...form, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">المدعي (الموكل)</label>
              <input value={form.plaintiff || ''} className="w-full border border-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-amber-500" onChange={e => setForm({...form, plaintiff: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">المدعي عليه</label>
              <input value={form.defendant || ''} className="w-full border border-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-amber-500" onChange={e => setForm({...form, defendant: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">المحكمة</label>
              <select value={form.courtId || ''} className="w-full border border-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-amber-500" onChange={e => setForm({...form, courtId: e.target.value})}>
                <option value="">اختر المحكمة المختصة</option>
                {courts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">المحامي المسلم للملف</label>
              <select value={form.assignedLawyerId || ''} className="w-full border border-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-amber-500" onChange={e => setForm({...form, assignedLawyerId: e.target.value})}>
                <option value="">إسناد إلى محامي</option>
                {lawyers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">إجمالي الأتعاب (ريال)</label>
              <input value={form.totalFees || 0} type="number" className="w-full border border-slate-200 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-amber-500" onChange={e => setForm({...form, totalFees: Number(e.target.value)})} />
            </div>
          </div>

          <div className="mt-8 space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">موضوع القضية</label>
            <div className="relative">
              <textarea value={form.subject || ''} rows={4} className="w-full border border-slate-200 rounded-[2rem] p-6 outline-none focus:ring-2 focus:ring-amber-500 text-sm leading-relaxed" placeholder="اشرح ملخص النزاع القانوني هنا للتحليل..." onChange={e => setForm({...form, subject: e.target.value})}></textarea>
              <button 
                onClick={handleAIAnalyze}
                disabled={isAnalyzing || !form.subject}
                className="absolute bottom-6 left-6 flex items-center gap-2 bg-slate-950 text-white px-6 py-3 rounded-2xl text-xs hover:bg-black transition-all shadow-xl shadow-slate-900/20"
              >
                {isAnalyzing ? <Loader2 className="animate-spin w-4 h-4" /> : <BrainCircuit size={18} />}
                تحليل الموضوع بالذكاء الاصطناعي
              </button>
            </div>
          </div>

          <div className="flex gap-4 mt-10 pt-8 border-t">
            <button onClick={handleSave} className="bg-amber-600 text-white px-12 py-4 rounded-2xl font-black text-sm hover:bg-amber-700 transition-all shadow-xl shadow-amber-600/20">
              {editingCase ? 'تحديث البيانات' : 'اعتماد وقيد القضية'}
            </button>
            <button onClick={() => { setIsAdding(false); setEditingCase(null); }} className="bg-slate-100 text-slate-600 px-12 py-4 rounded-2xl font-black text-sm hover:bg-slate-200 transition-all">إلغاء</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-4">
        {cases.map(c => (
          <div key={c.id} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all border-r-[6px] border-r-amber-500 group overflow-hidden">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-amber-600 uppercase tracking-[0.2em]">{c.caseNumber}</span>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">{courts.find(ct => ct.id === c.courtId)?.name}</p>
                </div>
                <div className="flex gap-2">
                   <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[9px] font-black rounded-full group-hover:bg-amber-500 group-hover:text-white transition-colors">{c.type}</span>
                   {isGM && (
                     <button onClick={() => startEdit(c)} className="p-1 text-slate-400 hover:text-amber-600 transition-colors"><Edit2 size={16}/></button>
                   )}
                </div>
              </div>
              
              <h4 className="font-black text-slate-900 text-lg mb-4 leading-tight truncate">{c.title}</h4>
              
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-bold">المدعي:</span>
                    <span className="text-slate-800 font-black">{c.plaintiff}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-bold">المدعي عليه:</span>
                    <span className="text-slate-800 font-black">{c.defendant}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                   <div className="flex items-center gap-2">
                     <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center text-white text-xs font-black shadow-lg shadow-slate-900/10">
                       {lawyers.find(l => l.id === c.assignedLawyerId)?.name.charAt(2)}
                     </div>
                     <span className="text-xs font-bold text-slate-600">{lawyers.find(l => l.id === c.assignedLawyerId)?.name}</span>
                   </div>
                   <div className="text-left">
                     <p className="text-[9px] font-black text-slate-400 uppercase">الأتعاب</p>
                     <p className="text-sm font-black text-emerald-600">{c.totalFees.toLocaleString()} <span className="text-[10px]">ريال</span></p>
                   </div>
                </div>
              </div>
            </div>
            <div className="bg-slate-50/80 px-8 py-3 flex justify-between items-center">
               <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1"><Calendar size={12}/> {c.receiptDate}</span>
               <button className="text-amber-600 hover:text-amber-700 font-black text-[10px] flex items-center gap-1 uppercase tracking-widest">
                 التفاصيل الكاملة <Scale size={14}/>
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CaseManager;
