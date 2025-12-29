
import React, { useState } from 'react';
import { Lawyer, LawyerSpecialty, UserAccount, UserRole } from '../types';
import { Plus, UserPlus, Phone, Shield, Search, Edit2, Trash2, X } from 'lucide-react';

interface LawyerManagerProps {
  lawyers: Lawyer[];
  users: UserAccount[];
  onAddLawyer: (lawyer: Lawyer, user: UserAccount) => void;
  onUpdateLawyer: (lawyer: Lawyer, user: Partial<UserAccount>) => void;
}

const LawyerManager: React.FC<LawyerManagerProps> = ({ lawyers, users, onAddLawyer, onUpdateLawyer }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingLawyer, setEditingLawyer] = useState<Lawyer | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    specialty: LawyerSpecialty.CIVIL,
    username: '',
    password: ''
  });

  const handleSave = () => {
    if (!formData.name || !formData.username) return;
    
    if (editingLawyer) {
      const updatedLawyer: Lawyer = {
        ...editingLawyer,
        name: formData.name,
        phone: formData.phone,
        specialty: formData.specialty,
      };
      onUpdateLawyer(updatedLawyer, { name: formData.name, username: formData.username, password: formData.password || undefined });
      setEditingLawyer(null);
    } else {
      const lawyerId = Math.random().toString(36).substr(2, 9);
      const userId = Math.random().toString(36).substr(2, 9);
      const newLawyer: Lawyer = {
        id: lawyerId,
        userId: userId,
        name: formData.name,
        phone: formData.phone,
        specialty: formData.specialty,
        status: 'available'
      };
      const newUser: UserAccount = {
        id: userId,
        username: formData.username,
        name: formData.name,
        role: UserRole.LAWYER,
        password: formData.password,
        lawyerId: lawyerId
      };
      onAddLawyer(newLawyer, newUser);
      setIsAdding(false);
    }
    resetForm();
  };

  const startEdit = (lawyer: Lawyer) => {
    const user = users.find(u => u.lawyerId === lawyer.id);
    setEditingLawyer(lawyer);
    setFormData({
      name: lawyer.name,
      phone: lawyer.phone,
      specialty: lawyer.specialty,
      username: user?.username || '',
      password: ''
    });
  };

  const resetForm = () => {
    setFormData({ name: '', phone: '', specialty: LawyerSpecialty.CIVIL, username: '', password: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
        <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
          <Shield className="text-amber-600" /> إدارة الطاقم القانوني
        </h2>
        <button 
          onClick={() => { resetForm(); setIsAdding(true); }}
          className="bg-slate-950 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-black transition-all font-bold text-sm shadow-xl shadow-slate-900/20"
        >
          <UserPlus size={20} /> إضافة محامي جديد
        </button>
      </div>

      {(isAdding || editingLawyer) && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border-2 border-amber-100 animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <h3 className="text-lg font-bold">{editingLawyer ? 'تعديل بيانات المحامي' : 'بيانات الحساب والمهنة'}</h3>
            <button onClick={() => { setIsAdding(false); setEditingLawyer(null); }} className="text-slate-400 hover:text-red-500"><X size={20}/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">الاسم الكامل</label>
              <input value={formData.name} className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" placeholder="أ. محمد .." onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">رقم الهاتف</label>
              <input value={formData.phone} className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" placeholder="05xxxxxxxx" onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest">التخصص</label>
              <select value={formData.specialty} className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" onChange={e => setFormData({...formData, specialty: e.target.value as LawyerSpecialty})}>
                {Object.values(LawyerSpecialty).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-amber-600 uppercase tracking-widest">اسم المستخدم</label>
              <input value={formData.username} className="w-full border border-amber-100 bg-amber-50/30 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" placeholder="lawyer_user" onChange={e => setFormData({...formData, username: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-amber-600 uppercase tracking-widest">كلمة المرور {editingLawyer && '(اتركها فارغة لعدم التغيير)'}</label>
              <input type="password" value={formData.password} className="w-full border border-amber-100 bg-amber-50/30 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" placeholder="••••••••" onChange={e => setFormData({...formData, password: e.target.value})} />
            </div>
          </div>
          <div className="flex gap-4 mt-8 pt-6 border-t">
            <button onClick={handleSave} className="bg-amber-600 text-white px-10 py-3 rounded-xl font-bold hover:bg-amber-700 transition-all">
              {editingLawyer ? 'تحديث البيانات' : 'اعتماد المحامي'}
            </button>
            <button onClick={() => { setIsAdding(false); setEditingLawyer(null); }} className="bg-slate-100 text-slate-600 px-10 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all">إلغاء</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lawyers.map(l => (
          <div key={l.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:border-amber-500 transition-all group">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-slate-950 rounded-2xl flex items-center justify-center text-white font-black text-xl group-hover:bg-amber-600 transition-all">
                {l.name.charAt(2)}
              </div>
              <div className="flex-1">
                <h4 className="font-black text-slate-800">{l.name}</h4>
                <p className="text-[10px] text-amber-600 font-bold uppercase tracking-[0.2em]">{l.specialty}</p>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => startEdit(l)} className="p-2 hover:bg-amber-50 rounded-lg text-slate-400 hover:text-amber-600"><Edit2 size={14}/></button>
              </div>
            </div>
            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold flex items-center gap-1"><Phone size={12}/> الهاتف:</span>
                <span className="text-slate-700 font-bold">{l.phone}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold flex items-center gap-1"><Shield size={12}/> المستخدم:</span>
                <span className="text-amber-600 font-black">{users.find(u => u.lawyerId === l.id)?.username}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LawyerManager;
