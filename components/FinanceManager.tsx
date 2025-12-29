
import React, { useState, useMemo } from 'react';
import { Case, Payment, PaymentCurrency, PaymentMethod } from '../types';
import { Wallet, Plus, User, ShieldCheck, Printer, X, FileText, Landmark, Banknote, Hash, CreditCard, ArrowRightLeft } from 'lucide-react';

interface FinanceManagerProps {
  cases: Case[];
  payments: Payment[];
  onAddPayment: (payment: Payment) => void;
}

const FinanceManager: React.FC<FinanceManagerProps> = ({ cases, payments, onAddPayment }) => {
  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showReceipt, setShowReceipt] = useState<Payment | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    amountOriginal: 0,
    currency: 'YER' as PaymentCurrency,
    exchangeRate: 1,
    payerName: '',
    payerRole: 'الموكل',
    receiverName: '',
    receiverRole: 'أمين الصندوق',
    paymentMethod: 'cash' as PaymentMethod,
    referenceNumber: '',
    date: new Date().toISOString().split('T')[0],
    note: 'دفعة أتعاب محاماة'
  });

  const selectedCase = useMemo(() => cases.find(c => c.id === selectedCaseId), [cases, selectedCaseId]);

  const totalFees = cases.reduce((acc, c) => acc + c.totalFees, 0);
  const totalReceived = payments.reduce((acc, p) => acc + p.amount, 0);
  const remainingTotal = totalFees - totalReceived;

  const currentCaseReceived = payments.filter(p => p.caseId === selectedCaseId).reduce((acc, p) => acc + p.amount, 0);
  const currentCaseRemaining = selectedCase ? selectedCase.totalFees - currentCaseReceived : 0;

  const handleCurrencyChange = (curr: PaymentCurrency) => {
    let rate = 1;
    if (curr === 'USD') rate = 535; // سعر افتراضي للدولار مقابل الريال اليمني
    if (curr === 'SAR') rate = 141; // سعر افتراضي للسعودي
    if (curr === 'AED') rate = 145; // سعر افتراضي للدرهم
    setFormData({ ...formData, currency: curr, exchangeRate: rate });
  };

  const handleSavePayment = () => {
    if (!selectedCaseId || formData.amountOriginal <= 0 || !formData.payerName || !formData.receiverName) {
      alert('يرجى إكمال كافة بيانات السند الأساسية');
      return;
    }

    if ((formData.paymentMethod === 'check' || formData.paymentMethod === 'transfer') && !formData.referenceNumber) {
      alert(`يرجى إدخال رقم ${formData.paymentMethod === 'check' ? 'الشيك' : 'الحوالة'}`);
      return;
    }

    const amountInYER = formData.amountOriginal * formData.exchangeRate;
    const remainingAfter = currentCaseRemaining - amountInYER;

    const newPayment: Payment = {
      id: Math.random().toString(36).substr(2, 9),
      caseId: selectedCaseId,
      amount: amountInYER,
      date: formData.date,
      note: formData.note,
      payerName: formData.payerName,
      payerRole: formData.payerRole,
      receiverName: formData.receiverName,
      receiverRole: formData.receiverRole,
      paymentMethod: formData.paymentMethod,
      referenceNumber: formData.referenceNumber,
      currency: formData.currency,
      exchangeRate: formData.exchangeRate,
      amountOriginal: formData.amountOriginal,
      remainingAfter: remainingAfter
    };

    onAddPayment(newPayment);
    setIsAdding(false);
    setShowReceipt(newPayment);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      amountOriginal: 0,
      currency: 'YER',
      exchangeRate: 1,
      payerName: '',
      payerRole: 'الموكل',
      receiverName: '',
      receiverRole: 'أمين الصندوق',
      paymentMethod: 'cash',
      referenceNumber: '',
      date: new Date().toISOString().split('T')[0],
      note: 'دفعة أتعاب محاماة'
    });
    setSelectedCaseId('');
  };

  const handlePrint = () => window.print();

  return (
    <div className="space-y-8 animate-in fade-in duration-500 print:p-0">
      {/* KPI Section (Hidden in Print) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:hidden">
        <div className="bg-slate-950 p-8 rounded-[2.5rem] text-white shadow-xl shadow-slate-900/10 border-b-4 border-amber-600">
          <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">إجمالي الأتعاب المقيدة</p>
          <h3 className="text-3xl font-black">{totalFees.toLocaleString()} <span className="text-xs opacity-50">YER</span></h3>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm border-b-4 border-emerald-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">إجمالي المحصل</p>
          <h3 className="text-3xl font-black text-emerald-600">{totalReceived.toLocaleString()} <span className="text-xs opacity-50">YER</span></h3>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm border-b-4 border-red-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">المتبقي طرف الموكلين</p>
          <h3 className="text-3xl font-black text-red-500">{remainingTotal.toLocaleString()} <span className="text-xs opacity-50">YER</span></h3>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 print:hidden">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xl font-black flex items-center gap-3"><Wallet className="text-amber-600" /> سجل السندات المالية</h3>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-amber-600 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-amber-700 transition-all flex items-center gap-2 shadow-lg shadow-amber-600/20"
          >
            <Plus size={20} /> تحرير سند قبض جديد
          </button>
        </div>

        {isAdding && (
          <div className="mb-10 p-10 bg-slate-50 rounded-[3rem] border-2 border-amber-100 animate-in slide-in-from-top-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              
              {/* 1. اختيار القضية */}
              <div className="space-y-2 lg:col-span-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">1. ملف القضية</label>
                <select 
                  className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-bold"
                  onChange={e => setSelectedCaseId(e.target.value)}
                  value={selectedCaseId}
                >
                  <option value="">-- اختر ملف القضية --</option>
                  {cases.map(c => <option key={c.id} value={c.id}>{c.caseNumber} - {c.title}</option>)}
                </select>
                {selectedCase && (
                  <p className="text-[10px] font-black text-amber-600 px-2">الرصيد المتبقي: {currentCaseRemaining.toLocaleString()} ريال يمني</p>
                )}
              </div>

              {/* 2. التاريخ */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">2. تاريخ السداد</label>
                <input 
                  type="date" 
                  value={formData.date}
                  className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-bold" 
                  onChange={e => setFormData({...formData, date: e.target.value})}
                />
              </div>

              {/* 3. أسلوب الدفع */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">3. طريقة الدفع</label>
                <select 
                  value={formData.paymentMethod}
                  className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-bold"
                  onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})}
                >
                  <option value="cash">نقداً (Cash)</option>
                  <option value="transfer">حوالة بنكية (Transfer)</option>
                  <option value="check">شيك (Check)</option>
                </select>
              </div>

              {/* حقل رقم المرجع (يظهر عند الشيك أو الحوالة) */}
              {(formData.paymentMethod === 'check' || formData.paymentMethod === 'transfer') && (
                <div className="space-y-2 animate-in zoom-in-95 lg:col-span-4">
                  <div className="bg-amber-50 p-6 rounded-3xl border border-amber-200">
                    <label className="text-[10px] font-black text-amber-600 uppercase tracking-widest px-1 block mb-2">
                       رقم {formData.paymentMethod === 'check' ? 'الشيك المصرفي' : 'مرجع الحوالة البنكية'}
                    </label>
                    <div className="relative">
                      {formData.paymentMethod === 'check' ? <Hash className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400" size={20} /> : <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400" size={20} />}
                      <input 
                        type="text" 
                        value={formData.referenceNumber}
                        placeholder={`أدخل الرقم التسلسلي لـ ${formData.paymentMethod === 'check' ? 'الشيك' : 'الحوالة'}`}
                        className="w-full pr-14 pl-4 py-4 bg-white border-2 border-amber-200 rounded-2xl outline-none focus:border-amber-600 font-black text-amber-900" 
                        onChange={e => setFormData({...formData, referenceNumber: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 4. العملة والمبلغ */}
              <div className="space-y-2 lg:col-span-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">4. المبلغ والعملة المسددة</label>
                <div className="flex gap-3">
                  <input 
                    type="number" 
                    placeholder="0.00"
                    value={formData.amountOriginal}
                    className="flex-1 p-5 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-black text-2xl text-slate-900" 
                    onChange={e => setFormData({...formData, amountOriginal: Number(e.target.value)})}
                  />
                  <select 
                    value={formData.currency}
                    className="w-32 p-5 bg-slate-900 text-amber-500 border-none rounded-2xl outline-none font-black text-lg cursor-pointer"
                    onChange={e => handleCurrencyChange(e.target.value as PaymentCurrency)}
                  >
                    <option value="YER">YER (ريال يمني)</option>
                    <option value="USD">USD (دولار)</option>
                    <option value="SAR">SAR (سعودي)</option>
                    <option value="AED">AED (درهم)</option>
                  </select>
                </div>
              </div>

              {/* 5. سعر الصرف (يظهر فقط إذا كانت العملة غير يمنية) */}
              {formData.currency !== 'YER' && (
                <div className="space-y-2 animate-in slide-in-from-right-4 lg:col-span-2">
                  <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest px-2">5. سعر صرف {formData.currency} مقابل الـ YER</label>
                  <div className="relative">
                    <ArrowRightLeft className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400" size={20} />
                    <input 
                      type="number" 
                      value={formData.exchangeRate}
                      className="w-full pr-14 pl-4 py-5 bg-emerald-50 border-2 border-emerald-100 rounded-2xl outline-none focus:border-emerald-500 font-black text-2xl text-emerald-700" 
                      onChange={e => setFormData({...formData, exchangeRate: Number(e.target.value)})}
                    />
                  </div>
                  <p className="text-[9px] font-bold text-emerald-600 px-2 italic">المعادل: {(formData.amountOriginal * formData.exchangeRate).toLocaleString()} ريال يمني</p>
                </div>
              )}

              {/* 6. الأطراف */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">اسم المسلم (الموكل)</label>
                <input 
                  type="text" 
                  value={formData.payerName}
                  placeholder="الاسم الكامل.."
                  className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-bold" 
                  onChange={e => setFormData({...formData, payerName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">صفة المسلم</label>
                <input 
                  type="text" 
                  value={formData.payerRole}
                  className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-bold" 
                  onChange={e => setFormData({...formData, payerRole: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">اسم المستلم (المكتب)</label>
                <input 
                  type="text" 
                  value={formData.receiverName}
                  placeholder="اسم المحاسب.."
                  className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-bold" 
                  onChange={e => setFormData({...formData, receiverName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">صفة المستلم</label>
                <input 
                  type="text" 
                  value={formData.receiverRole}
                  className="w-full p-4 bg-white border-2 border-slate-100 rounded-2xl outline-none focus:border-amber-500 font-bold" 
                  onChange={e => setFormData({...formData, receiverRole: e.target.value})}
                />
              </div>

              <div className="lg:col-span-4 flex justify-end gap-4 pt-6 mt-4 border-t border-slate-200">
                <button 
                  onClick={handleSavePayment} 
                  className="bg-slate-950 text-white px-12 py-5 rounded-[2rem] font-black text-lg hover:bg-black transition-all flex items-center gap-3 shadow-2xl shadow-slate-950/20"
                >
                  <FileText size={24} className="text-amber-500" /> اعتماد السند وحفظه
                </button>
                <button onClick={() => setIsAdding(false)} className="bg-slate-200 text-slate-600 px-10 py-5 rounded-[2rem] font-black hover:bg-slate-300 transition-all">إلغاء</button>
              </div>
            </div>
          </div>
        )}

        {/* جدول الدفعات */}
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="text-[10px] font-black text-slate-400 uppercase border-b border-slate-100">
              <tr>
                <th className="px-6 py-6">التاريخ</th>
                <th className="px-6 py-6">رقم القضية</th>
                <th className="px-6 py-6">المسلم</th>
                <th className="px-6 py-6">الوسيلة / المرجع</th>
                <th className="px-6 py-6">المبلغ المقبوض</th>
                <th className="px-6 py-6">المعادل (YER)</th>
                <th className="px-6 py-6 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {payments.map(p => {
                const c = cases.find(cs => cs.id === p.caseId);
                return (
                  <tr key={p.id} className="group hover:bg-slate-50/50 transition-all">
                    <td className="px-6 py-6 font-bold text-slate-600 text-sm">{p.date}</td>
                    <td className="px-6 py-6 font-black text-slate-800 text-sm">{c?.caseNumber}</td>
                    <td className="px-6 py-6">
                      <p className="font-bold text-slate-700 text-sm">{p.payerName}</p>
                      <p className="text-[9px] text-slate-400 uppercase font-black">{p.payerRole}</p>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-slate-600">
                          {p.paymentMethod === 'cash' ? 'نقداً' : p.paymentMethod === 'transfer' ? 'حوالة' : 'شيك'}
                        </span>
                        {p.referenceNumber && (
                          <span className="text-[10px] text-amber-600 font-bold">#{p.referenceNumber}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-6 text-slate-900 font-black text-base">
                      {p.amountOriginal.toLocaleString()} <span className="text-[10px] text-amber-600">{p.currency}</span>
                    </td>
                    <td className="px-6 py-6 text-emerald-600 font-black text-sm">
                      {p.amount.toLocaleString()} <span className="text-[10px]">YER</span>
                    </td>
                    <td className="px-6 py-6 text-left">
                      <button 
                        onClick={() => setShowReceipt(p)}
                        className="p-3 bg-slate-100 text-slate-400 rounded-xl hover:bg-amber-600 hover:text-white transition-all shadow-sm"
                        title="عرض السند للطباعة"
                      >
                        <Printer size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* مودال سند القبض المحدث */}
      {showReceipt && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md z-[100] flex items-center justify-center p-6 print:p-0 print:bg-white print:backdrop-blur-none overflow-y-auto">
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 print:shadow-none print:rounded-none print:w-full my-auto">
            {/* Toolbar */}
            <div className="p-6 bg-slate-950 text-white flex justify-between items-center print:hidden">
              <h3 className="font-black text-lg flex items-center gap-3"><FileText className="text-amber-500" /> سند قبض مالي رسمي</h3>
              <div className="flex gap-4">
                <button onClick={handlePrint} className="bg-amber-600 px-8 py-3 rounded-xl font-bold hover:bg-amber-700 transition-all shadow-lg shadow-amber-600/20 flex items-center gap-2">
                  <Printer size={18} /> طباعة السند
                </button>
                <button onClick={() => setShowReceipt(null)} className="p-3 text-slate-400 hover:text-white"><X size={24} /></button>
              </div>
            </div>

            {/* Receipt Body */}
            <div className="p-12 print:p-0">
               <div className="border-4 border-double border-slate-900 p-8 rounded-[2rem] print:border-slate-300">
                  <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8 mb-10">
                    <div className="space-y-1">
                      <h1 className="text-3xl font-black text-slate-900">مكتب عدالة للمحاماة</h1>
                      <p className="text-sm font-bold text-slate-500 italic">Justice Law Firm & Legal Services</p>
                    </div>
                    <div className="text-center">
                      <div className="w-20 h-20 bg-slate-950 rounded-2xl flex items-center justify-center text-white text-3xl font-black mb-2 mx-auto">ع</div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">سند قبض رقم: {showReceipt.id.substr(0,5).toUpperCase()}</p>
                    </div>
                    <div className="text-left space-y-1">
                      <p className="text-sm font-black text-slate-800">التاريخ: {showReceipt.date}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-10">
                    <div className="space-y-6">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">استلمنا من السيد / السادة</p>
                        <h4 className="text-xl font-black text-slate-900 border-b border-slate-200 pb-2">{showReceipt.payerName}</h4>
                        <p className="text-xs font-bold text-amber-600 mt-1">بصفته: {showReceipt.payerRole}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">وذلك عن ملف القضية</p>
                        <h4 className="text-base font-black text-slate-800 border-b border-slate-200 pb-2">
                          {cases.find(c => c.id === showReceipt.caseId)?.caseNumber} | {cases.find(c => c.id === showReceipt.caseId)?.title}
                        </h4>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-10 rounded-3xl border border-slate-100 flex flex-col justify-center items-center gap-2">
                       <p className="text-[10px] font-black text-slate-400 uppercase">المبلغ المقبوض</p>
                       <div className="flex items-baseline gap-2">
                         <span className="text-5xl font-black text-slate-950">{showReceipt.amountOriginal.toLocaleString()}</span>
                         <span className="text-xl font-black text-amber-600">{showReceipt.currency}</span>
                       </div>
                       {showReceipt.currency !== 'YER' && (
                         <div className="mt-4 pt-4 border-t border-slate-200 w-full text-center">
                           <p className="text-[11px] font-bold text-emerald-600">سعر الصرف المعتمد: {showReceipt.exchangeRate} YER</p>
                           <p className="text-[11px] font-black text-slate-500">المعادل بالريال اليمني: {showReceipt.amount.toLocaleString()} ريال</p>
                         </div>
                       )}
                    </div>
                  </div>

                  <div className="bg-slate-950 text-white p-8 rounded-2xl mb-12 flex flex-col gap-4 print:bg-slate-100 print:text-black">
                     <div className="flex justify-between items-center w-full">
                       <div className="flex items-center gap-6">
                         <div className="flex items-center gap-2 font-black text-sm">
                           <Banknote className="text-amber-500" size={20} /> طريقة الدفع: {showReceipt.paymentMethod === 'cash' ? 'نقداً' : showReceipt.paymentMethod === 'transfer' ? 'حوالة' : 'شيك'}
                         </div>
                         {showReceipt.referenceNumber && (
                           <div className="flex items-center gap-2 font-black text-sm border-r border-slate-800 pr-6 print:border-slate-300">
                             <Hash size={20} className="text-amber-500" /> رقم المرجع: {showReceipt.referenceNumber}
                           </div>
                         )}
                       </div>
                       <div className="text-sm font-black border-r border-slate-800 pr-6 print:border-slate-300">
                          المتبقي طرف الموكل: {showReceipt.remainingAfter.toLocaleString()} YER
                       </div>
                     </div>
                     <p className="text-[11px] font-bold italic opacity-60">
                       {showReceipt.paymentMethod !== 'cash' ? `تم استلام المبلغ بموجب الوثيقة المرجعية رقم (${showReceipt.referenceNumber})` : 'تم استلام المبلغ نقداً في مقر المكتب'}
                     </p>
                  </div>

                  <div className="grid grid-cols-2 gap-20 py-8">
                     <div className="text-center space-y-16">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase">اسم وتوقيع المستلم</p>
                          <h4 className="font-black text-slate-800 text-lg">{showReceipt.receiverName}</h4>
                          <p className="text-[9px] font-bold text-slate-400 uppercase">{showReceipt.receiverRole}</p>
                        </div>
                        <div className="w-48 h-px bg-slate-300 mx-auto"></div>
                     </div>
                     <div className="text-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-4">ختم المكتب الرسمي</p>
                        <div className="w-36 h-36 border-2 border-dashed border-slate-200 rounded-full mx-auto flex items-center justify-center text-[10px] text-slate-300 font-black">OFFICIAL STAMP</div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden; }
          .fixed { position: absolute; left: 0; top: 0; visibility: visible; }
          .fixed * { visibility: visible; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default FinanceManager;
