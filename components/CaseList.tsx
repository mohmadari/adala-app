
import React, { useState } from 'react';
import { Case, CaseStatus, AIAnalysisResult, Lawyer } from '../types';
import { Plus, Search, BrainCircuit, Loader2, User, Calendar, Tag } from 'lucide-react';
import { analyzeCaseDescription } from '../services/geminiService';

interface CaseListProps {
  cases: Case[];
  lawyers: Lawyer[];
  onAddCase: (newCase: Partial<Case>) => void;
}

const CaseList: React.FC<CaseListProps> = ({ cases, lawyers, onAddCase }) => {
  const [isAdding, setIsAdding] = useState(false);
  // Fix: Renamed description state to subject to match Case interface
  const [subject, setSubject] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  // Fix: Renamed clientName state to plaintiff to match Case interface
  const [plaintiff, setPlaintiff] = useState('');
  const [title, setTitle] = useState('');

  const handleAnalyze = async () => {
    if (!subject) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeCaseDescription(subject);
      setAnalysis(result);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = () => {
    if (!title || !plaintiff || !analysis) return;
    onAddCase({
      title,
      // Fix: renamed property to match Case interface
      plaintiff,
      // Fix: renamed property to match Case interface
      subject,
      // Fix: mapped suggestedSpecialty to type (using any due to potential enum string mismatch)
      type: analysis.suggestedSpecialty as any,
      priority: analysis.suggestedPriority,
      status: CaseStatus.NEW,
      createdAt: new Date().toISOString(),
    });
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setSubject('');
    setAnalysis(null);
    setPlaintiff('');
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="relative w-96">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="بحث عن قضية..." 
            className="w-full pr-10 pl-4 py-2 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-500 transition-all"
          />
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-amber-900/10 font-bold"
        >
          <Plus size={20} />
          <span>قضية جديدة</span>
        </button>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-8 space-y-6">
              <h2 className="text-2xl font-bold text-slate-800">إضافة قضية جديدة</h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">اسم الموكل</label>
                  <input 
                    value={plaintiff}
                    onChange={(e) => setPlaintiff(e.target.value)}
                    type="text" 
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                    placeholder="مثال: محمد أحمد"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-600">عنوان القضية</label>
                  <input 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    type="text" 
                    className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 outline-none" 
                    placeholder="مثال: نزاع تجاري - شركة الأمل"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600">تفاصيل القضية (التحليل الذكي)</label>
                <div className="relative">
                  <textarea 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-4 min-h-[120px] focus:ring-2 focus:ring-amber-500 outline-none" 
                    placeholder="اشرح تفاصيل القضية هنا ليقوم الذكاء الاصطناعي بتصنيفها واقتراح المحامي الأنسب..."
                  ></textarea>
                  <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !subject}
                    className="absolute bottom-4 left-4 flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm hover:bg-black transition-all disabled:opacity-50"
                  >
                    {isAnalyzing ? <Loader2 className="animate-spin w-4 h-4" /> : <BrainCircuit size={16} />}
                    تحليل ذكي
                  </button>
                </div>
              </div>

              {analysis && (
                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 space-y-4 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-center">
                    <span className="bg-amber-600 text-white px-3 py-1 rounded-full text-xs font-bold">نتائج التحليل</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      analysis.suggestedPriority === 'high' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                      أولوية: {analysis.suggestedPriority === 'high' ? 'عالية' : 'عادية'}
                    </span>
                  </div>
                  <p className="text-amber-900 text-sm font-semibold">التخصص المقترح: {analysis.suggestedSpecialty}</p>
                  <p className="text-slate-600 text-sm">{analysis.summary}</p>
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-500">إجراءات مقترحة:</p>
                    <ul className="grid grid-cols-2 gap-2">
                      {analysis.recommendedActions.map((action, i) => (
                        <li key={i} className="text-xs text-slate-600 bg-white/50 p-2 rounded-lg border border-amber-200/50">
                          • {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={handleSave}
                  disabled={!analysis || !title || !plaintiff}
                  className="flex-1 bg-amber-600 text-white py-3 rounded-xl font-bold hover:bg-amber-700 transition-all shadow-lg shadow-amber-900/10 disabled:opacity-50"
                >
                  حفظ القضية
                </button>
                <button 
                  onClick={() => { setIsAdding(false); resetForm(); }}
                  className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {cases.map((c) => (
          <div key={c.id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                c.status === CaseStatus.NEW ? 'bg-blue-100 text-blue-600' : 
                c.status === CaseStatus.IN_COURT ? 'bg-purple-100 text-purple-600' :
                'bg-slate-100 text-slate-600'
              }`}>
                {c.status}
              </span>
              <span className="text-slate-400 group-hover:text-amber-600 transition-colors">
                <Tag size={18} />
              </span>
            </div>
            
            <h4 className="text-lg font-bold text-slate-800 mb-2 line-clamp-1">{c.title}</h4>
            {/* Fix: Property 'description' does not exist on type 'Case', using 'subject' instead */}
            <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed">{c.subject}</p>
            
            <div className="space-y-3 pt-4 border-t border-slate-50">
              <div className="flex items-center gap-2 text-slate-600">
                <User size={16} className="text-slate-400" />
                {/* Fix: Property 'clientName' does not exist on type 'Case', using 'plaintiff' instead */}
                <span className="text-sm font-medium">{c.plaintiff}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar size={16} className="text-slate-400" />
                <span className="text-xs">{new Date(c.createdAt).toLocaleDateString('ar-SA')}</span>
              </div>
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    c.priority === 'high' ? 'bg-red-500' : c.priority === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}></span>
                  <span className="text-xs font-bold text-slate-500">
                    {c.priority === 'high' ? 'أولوية قصوى' : 'أولوية عادية'}
                  </span>
                </div>
                <button className="text-amber-600 hover:underline text-xs font-bold">التفاصيل</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CaseList;
