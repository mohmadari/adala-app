
import React, { useState, useEffect, useRef } from 'react';
import { Hearing, HearingStatus, Case, CaseStatus, AIDecisionAnalysis } from '../types';
import { Calendar, Clock, BrainCircuit, Loader2, CheckCircle2, AlertCircle, Scale, Plus, Mic, MicOff, UserCheck, Gavel, X, Search, ChevronDown, History, FileText, Edit2, CheckCircle, Lock, Volume2 } from 'lucide-react';
import { analyzeHearingDecision } from '../services/geminiService';

interface HearingManagerProps {
  hearings: Hearing[];
  cases: Case[];
  lawyerId?: string;
  onUpdateHearing: (id: string, updates: Partial<Hearing>) => void;
  onAddHearing: (hearing: Hearing) => void;
  onDeleteHearing: (id: string) => void;
}

const HearingManager: React.FC<HearingManagerProps> = ({ hearings, cases, lawyerId, onUpdateHearing, onAddHearing, onDeleteHearing }) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHearing, setEditingHearing] = useState<Hearing | null>(null);
  
  const [sessionDate, setSessionDate] = useState('');
  const [summaryText, setSummaryText] = useState('');
  const [interimText, setInterimText] = useState(''); // النص المؤقت أثناء الحديث
  const [nextDate, setNextDate] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [presence, setPresence] = useState({ p: true, d: true });
  const [decisionType, setDecisionType] = useState<'ruled' | 'postponed' | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');

  const recognitionRef = useRef<any>(null);

  // ترتيب الجلسات بحسب التاريخ (الأحدث في الأعلى)
  const caseHearings = hearings
    .filter(h => h.caseId === selectedCaseId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const selectedCase = cases.find(c => c.id === selectedCaseId);
  const isCaseClosed = selectedCase?.status === CaseStatus.CLOSED;

  const isLastHearing = (hearing: Hearing) => {
    if (caseHearings.length === 0) return true;
    return caseHearings[0].id === hearing.id;
  };

  const isNextDateEditable = (hearing: Hearing) => {
    if (!hearing.nextHearingDate) return true;
    const nextHearing = hearings.find(h => 
      h.caseId === hearing.caseId && 
      h.date === hearing.nextHearingDate && 
      h.id !== hearing.id
    );
    return !nextHearing || nextHearing.status === HearingStatus.SCHEDULED || isLastHearing(hearing);
  };

  // تهيئة محرك التعرف على الكلام
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'ar-SA';

      recognition.onresult = (event: any) => {
        let finalBatch = '';
        let interimBatch = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalBatch += event.results[i][0].transcript;
          } else {
            interimBatch += event.results[i][0].transcript;
          }
        }

        if (finalBatch) {
          setSummaryText(prev => {
            const lastChar = prev.trim().slice(-1);
            const needsSpace = prev.length > 0 && !['.', '!', '?'].includes(lastChar);
            return prev.trim() + (needsSpace ? ' ' : '') + finalBatch.trim();
          });
          setInterimText('');
        } else {
          setInterimText(interimBatch);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setError('عذراً، يجب السماح بالوصول للميكروفون لاستخدام ميزة الإملاء.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      setError('متصفحك لا يدعم ميزة التعرف على الكلام.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setError('');
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error('Failed to start recognition', e);
      }
    }
  };

  const handleOpenAddModal = () => {
    if (!selectedCaseId) return;
    setSessionDate(new Date().toISOString().split('T')[0]);
    setSummaryText('');
    setInterimText('');
    setNextDate('');
    setDecisionType(null);
    setEditingHearing(null);
    setPresence({ p: true, d: true });
    setShowAddModal(true);
  };

  const handleOpenEditModal = (hearing: Hearing) => {
    setEditingHearing(hearing);
    setSessionDate(hearing.date);
    setSummaryText(hearing.decision);
    setInterimText('');
    setNextDate(hearing.nextHearingDate || '');
    if (hearing.status === HearingStatus.FINAL_DECISION) {
      setDecisionType('ruled');
    } else {
      setDecisionType('postponed');
    }
    setPresence({ p: hearing.plaintiffPresent, d: hearing.defendantPresent });
    setShowAddModal(true);
  };

  const handleAnalyze = async () => {
    if (!summaryText) return;
    setIsAnalyzing(true);
    setError('');
    try {
      const result = await analyzeHearingDecision(summaryText);
      if (result.suggestedNextDate && decisionType === 'postponed' && (!editingHearing || isNextDateEditable(editingHearing))) {
        setNextDate(result.suggestedNextDate);
      }
      setSummaryText(prev => `${prev}\n\n[تحليل ذكي]: ${result.summary}\nالخطوة التالية: ${result.nextStep}`);
    } catch (err) {
      console.error(err);
      setError('فشل في تحليل النص باستخدام الذكاء الاصطناعي.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveSession = () => {
    if (!sessionDate || !decisionType) {
      setError('يرجى تحديد تاريخ الجلسة ومنطوق القرار');
      return;
    }

    const hearingData = {
      date: sessionDate,
      status: decisionType === 'ruled' ? HearingStatus.FINAL_DECISION : HearingStatus.POSTPONED,
      decision: summaryText,
      nextHearingDate: decisionType === 'postponed' ? nextDate : undefined,
      plaintiffPresent: presence.p,
      defendantPresent: presence.d,
    };

    if (editingHearing) {
      onUpdateHearing(editingHearing.id, hearingData);
    } else {
      onAddHearing({
        ...hearingData,
        id: Math.random().toString(36).substr(2, 9),
        caseId: selectedCaseId,
        lawyerId: selectedCase?.assignedLawyerId || lawyerId || '',
      } as Hearing);
    }

    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setSessionDate('');
    setSummaryText('');
    setInterimText('');
    setNextDate('');
    setDecisionType(null);
    setEditingHearing(null);
    setError('');
    if (isListening && recognitionRef.current) recognitionRef.current.stop();
  };

  const isAddButtonDisabled = !selectedCaseId || isCaseClosed || caseHearings.length > 0;
  const canEditNextDate = !editingHearing || isNextDateEditable(editingHearing);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden">
        <div className={`absolute top-0 right-0 w-32 h-32 ${isCaseClosed ? 'bg-emerald-50' : 'bg-amber-50'} rounded-full -mr-16 -mt-16 opacity-50 transition-colors`}></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
              <Gavel className={isCaseClosed ? 'text-emerald-600' : 'text-amber-600'} /> إدارة الجلسات
              {isCaseClosed && (
                <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-full animate-bounce">
                  <CheckCircle size={14} /> قضية منتهية بحكم
                </span>
              )}
            </h2>
            <p className="text-slate-400 text-xs font-bold">إدارة محاضر الجلسات اليومية وتاريخ التأجيلات</p>
          </div>

          <div className="flex-1 max-w-xl">
            <div className="relative group">
              <Search className={`absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:${isCaseClosed ? 'text-emerald-600' : 'text-amber-600'} transition-colors`} size={20} />
              <select 
                value={selectedCaseId}
                onChange={(e) => setSelectedCaseId(e.target.value)}
                className={`w-full pr-12 pl-4 py-4 bg-slate-50 border-2 ${isCaseClosed ? 'border-emerald-100 focus:border-emerald-500' : 'border-slate-100 focus:border-amber-500'} rounded-2xl outline-none font-bold text-slate-800 transition-all appearance-none cursor-pointer`}
              >
                <option value="">-- اضغط لاختيار القضية --</option>
                {cases.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.status === CaseStatus.CLOSED ? '✓ ' : ''} {c.caseNumber} | {c.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={handleOpenAddModal}
              disabled={isAddButtonDisabled}
              className={`px-8 py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-3 shadow-xl ${
                isAddButtonDisabled 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50 shadow-none' 
                : 'bg-amber-600 text-white hover:bg-amber-700 shadow-amber-600/20'
              }`}
            >
              <Plus size={20} /> تسجيل محضر جديد
            </button>
          </div>
        </div>
      </div>

      {selectedCaseId ? (
        <div className="space-y-6 animate-in slide-in-from-bottom-4">
          <div className="flex items-center gap-3 px-4">
            <History className="text-slate-400" size={20} />
            <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">الأرشيف الزمني للجلسات: {selectedCase?.caseNumber}</h3>
          </div>

          <div className={`bg-white rounded-[2.5rem] shadow-sm border ${isCaseClosed ? 'border-emerald-100' : 'border-slate-100'} overflow-hidden transition-all`}>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className={`${isCaseClosed ? 'bg-emerald-50/30' : 'bg-slate-50/50'} text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100`}>
                  <tr>
                    <th className="px-8 py-6">تاريخ الجلسة</th>
                    <th className="px-8 py-6">الحضور</th>
                    <th className="px-8 py-6">تاريخ التأجيل</th>
                    <th className="px-8 py-6">حالة القضية</th>
                    <th className="px-8 py-6 text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {caseHearings.length > 0 ? (
                    caseHearings.map(h => (
                      <tr key={h.id} className={`group ${h.status === HearingStatus.FINAL_DECISION ? 'bg-emerald-50/30' : 'hover:bg-slate-50/50'} transition-colors`}>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <Calendar size={16} className={h.status === HearingStatus.FINAL_DECISION ? 'text-emerald-500' : 'text-amber-500'} />
                            <span className={`font-black ${h.status === HearingStatus.FINAL_DECISION ? 'text-emerald-900' : 'text-slate-700'}`}>{h.date}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex gap-2">
                            <span className={`px-2 py-1 rounded-md text-[9px] font-bold ${h.plaintiffPresent ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>مدعي</span>
                            <span className={`px-2 py-1 rounded-md text-[9px] font-bold ${h.defendantPresent ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>مدعى عليه</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 font-bold text-amber-600 text-sm">
                          {h.nextHearingDate || '--'}
                        </td>
                        <td className="px-8 py-6">
                          <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase ${
                            h.status === HearingStatus.FINAL_DECISION ? 'bg-emerald-600 text-white shadow-md' : 
                            h.status === HearingStatus.POSTPONED ? 'bg-amber-100 text-amber-700' : 
                            h.status === HearingStatus.SCHEDULED ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {h.status === HearingStatus.FINAL_DECISION ? 'حكمت المحكمة' : 
                             h.status === HearingStatus.POSTPONED ? 'تأجلت الجلسة' : 
                             h.status === HearingStatus.SCHEDULED ? 'مجدولة قادمة' : 'منعقدة'}
                          </span>
                        </td>
                        <td className="px-8 py-6 text-left">
                          <div className="flex items-center gap-2">
                            <button 
                              type="button"
                              onClick={() => handleOpenEditModal(h)}
                              className={`p-3 rounded-xl transition-all shadow-sm ${h.status === HearingStatus.FINAL_DECISION ? 'bg-emerald-600 text-white hover:bg-emerald-700' : h.status === HearingStatus.SCHEDULED ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-100 text-slate-500 hover:bg-amber-600 hover:text-white'}`}
                              title="تعديل المحضر"
                            >
                              <Edit2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-8 py-20 text-center text-slate-400">
                        <div className="flex flex-col items-center gap-4">
                          <AlertCircle size={40} className="opacity-20" />
                          <p className="font-bold">لا يوجد أرشيف جلسات لهذه القضية</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-24 rounded-[3rem] border-2 border-dashed border-slate-100 text-center space-y-4">
           <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
             <History size={48} />
           </div>
           <p className="text-slate-400 font-bold text-lg">يرجى اختيار قضية من القائمة أعلاه لعرض أرشيف جلساتها</p>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[70] flex items-center justify-center p-6 overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl shadow-2xl animate-in zoom-in-95 flex flex-col max-h-[90vh]">
            <div className={`p-8 ${decisionType === 'ruled' ? 'bg-emerald-600' : 'bg-slate-950'} text-white flex justify-between items-center shrink-0 transition-colors`}>
              <div className="flex items-center gap-4">
                <div className={`${decisionType === 'ruled' ? 'bg-emerald-500' : 'bg-amber-600'} p-3 rounded-2xl`}>
                  <FileText className="text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-black">{editingHearing ? 'تعديل محضر الجلسة' : 'تسجيل محضر جلسة جديد'}</h3>
                  <p className={`${decisionType === 'ruled' ? 'text-emerald-100' : 'text-amber-500'} text-xs font-bold mt-1`}>
                    رقم القضية: {selectedCase?.caseNumber}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar">
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-xs font-bold border border-red-100 animate-in shake">
                  <AlertCircle size={18} /> {error}
                </div>
              )}

              <section className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar size={14} className="text-amber-600" /> تاريخ الجلسة
                </label>
                <input 
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-4 outline-none focus:border-amber-500 font-bold text-slate-800"
                />
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <UserCheck size={14} className="text-amber-600" /> 1. إثبات حضور الأطراف
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button"
                    onClick={() => setPresence(p => ({...p, p: !p.p}))}
                    className={`p-4 rounded-2xl border-2 font-bold text-sm transition-all flex items-center justify-center gap-3 ${presence.p ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 bg-slate-50 text-slate-400'}`}
                  >
                    <CheckCircle2 size={18} className={presence.p ? 'opacity-100' : 'opacity-20'} /> المدعي (حاضر)
                  </button>
                  <button 
                    type="button"
                    onClick={() => setPresence(p => ({...p, d: !p.d}))}
                    className={`p-4 rounded-2xl border-2 font-bold text-sm transition-all flex items-center justify-center gap-3 ${presence.d ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-100 bg-slate-50 text-slate-400'}`}
                  >
                    <CheckCircle2 size={18} className={presence.d ? 'opacity-100' : 'opacity-20'} /> المدعى عليه (حاضر)
                  </button>
                </div>
              </section>

              <section className="space-y-4">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">2. منطوق قرار الجلسة</div>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button"
                    onClick={() => setDecisionType('ruled')}
                    className={`py-5 rounded-2xl font-black text-sm transition-all flex flex-col items-center gap-2 border-2 ${decisionType === 'ruled' ? 'border-emerald-600 bg-emerald-600 text-white shadow-lg' : 'border-slate-100 text-slate-400 hover:border-emerald-200'}`}
                  >
                    <Scale size={20} /> حكمت المحكمة
                  </button>
                  <button 
                    type="button"
                    onClick={() => setDecisionType('postponed')}
                    className={`py-5 rounded-2xl font-black text-sm transition-all flex flex-col items-center gap-2 border-2 ${decisionType === 'postponed' ? 'border-amber-600 bg-amber-600 text-white shadow-lg' : 'border-slate-100 text-slate-400 hover:border-amber-200'}`}
                  >
                    <Clock size={20} /> تأجلت الجلسة
                  </button>
                </div>
              </section>

              {decisionType === 'postponed' && (
                <section className="space-y-3 animate-in slide-in-from-top-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Calendar size={14} className="text-amber-600" /> 3. تاريخ الجلسة القادمة
                    </label>
                    {!canEditNextDate && (
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-600 text-[9px] font-black rounded-full border border-red-200">
                        <Lock size={12} /> الحقل مقفل قانونياً
                      </span>
                    )}
                  </div>
                  <div className="relative group">
                    <input 
                      type="date" 
                      value={nextDate}
                      onChange={e => setNextDate(e.target.value)}
                      disabled={!canEditNextDate}
                      className={`w-full border-2 rounded-2xl p-4 outline-none font-bold text-sm transition-all ${
                        canEditNextDate 
                        ? 'bg-amber-50 border-amber-100 focus:ring-2 focus:ring-amber-500' 
                        : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-70'
                      }`}
                    />
                  </div>
                </section>
              )}

              <section className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <FileText size={14} className="text-amber-600" /> 4. ملخص الوقائع والقرار
                  </div>
                  
                  {/* زر الإملاء الصوتي المطور */}
                  <div className="flex items-center gap-2">
                    {isListening && (
                      <div className="flex items-center gap-1.5 bg-red-50 px-3 py-1.5 rounded-full border border-red-100 animate-pulse">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                        <span className="text-[10px] font-black text-red-600">جاري الإملاء...</span>
                      </div>
                    )}
                    <button 
                      type="button"
                      onClick={toggleListening}
                      className={`relative flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black transition-all duration-300 shadow-sm ${
                        isListening 
                        ? 'bg-red-600 text-white hover:bg-red-700 ring-4 ring-red-100' 
                        : 'bg-slate-900 text-white hover:bg-black'
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff size={14} /> إيقاف الإملاء
                        </>
                      ) : (
                        <>
                          <Mic size={14} /> بدء الإملاء الصوتي
                        </>
                      )}
                      {isListening && (
                        <span className="absolute -inset-1 rounded-full border-2 border-red-400 animate-ping opacity-30"></span>
                      )}
                    </button>
                  </div>
                </div>

                <div className="relative group">
                  <div className="relative w-full">
                    <textarea 
                      value={summaryText}
                      onChange={e => setSummaryText(e.target.value)}
                      rows={8}
                      className={`w-full bg-slate-50 border-2 rounded-[2.5rem] p-8 outline-none transition-all font-bold text-sm leading-relaxed ${
                        isListening ? 'border-red-200 bg-red-50/10' : 'border-slate-100 focus:border-amber-500'
                      }`}
                      placeholder="اكتب هنا تفاصيل القرار، أو استخدم زر الإملاء الصوتي للتحدث مباشرة..."
                    ></textarea>
                    
                    {/* عرض النص المباشر أثناء الحديث */}
                    {interimText && (
                      <div className="absolute top-8 left-8 right-8 text-slate-400 pointer-events-none italic opacity-50 bg-white/50 p-2 rounded-lg">
                        {interimText}...
                      </div>
                    )}
                  </div>

                  <button 
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !summaryText}
                    className="absolute bottom-6 left-6 p-3 bg-slate-950 text-amber-500 rounded-2xl hover:scale-105 transition-all disabled:opacity-20 shadow-xl border border-slate-800"
                    title="تحليل ذكي للمنطوق"
                  >
                    {isAnalyzing ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
                  </button>
                </div>
                
                {isListening && (
                  <p className="text-[10px] text-center text-slate-400 font-bold animate-pulse">
                    <Volume2 size={12} className="inline-block mr-1" /> جاري تحويل صوتك إلى نص باللغة العربية...
                  </p>
                )}
              </section>

              <button 
                type="button"
                onClick={handleSaveSession}
                className={`w-full ${decisionType === 'ruled' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-950 hover:bg-black'} text-white py-6 rounded-[2.5rem] font-black text-lg transition-all shadow-2xl mt-4 mb-2 flex items-center justify-center gap-3`}
              >
                <CheckCircle2 size={24} className="text-amber-500" />
                {editingHearing ? 'حفظ التعديلات' : (decisionType === 'ruled' ? 'اعتماد الحكم النهائي' : 'حفظ المحضر')}
              </button>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
};

export default HearingManager;
