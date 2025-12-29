
import React, { useState } from 'react';
import { Court } from '../types';
import { Building2, Plus, Phone, MapPin, Search, Edit2, X } from 'lucide-react';

interface CourtManagerProps {
  courts: Court[];
  onAddCourt: (court: Court) => void;
  onUpdateCourt: (court: Court) => void;
}

const CourtManager: React.FC<CourtManagerProps> = ({ courts, onAddCourt, onUpdateCourt }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);
  const [formData, setFormData] = useState<Partial<Court>>({});

  const handleSave = () => {
    if (!formData.name || !formData.location) return;
    
    if (editingCourt) {
      onUpdateCourt({
        ...editingCourt,
        ...formData,
      } as Court);
      setEditingCourt(null);
    } else {
      onAddCourt({
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name || '',
        location: formData.location || '',
        address: formData.address || '',
        phone: formData.phone || '',
      });
      setIsAdding(false);
    }
    setFormData({});
  };

  const startEdit = (court: Court) => {
    setEditingCourt(court);
    setFormData(court);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Building2 className="text-amber-600" /> إدارة المحاكم
        </h2>
        <button 
          onClick={() => { setFormData({}); setIsAdding(true); }}
          className="bg-slate-900 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-black transition-all font-bold"
        >
          <Plus size={20} /> إضافة محكمة
        </button>
      </div>

      {(isAdding || editingCourt) && (
        <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-amber-100 animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">{editingCourt ? 'تعديل بيانات المحكمة' : 'إضافة محكمة جديدة'}</h3>
            <button onClick={() => { setIsAdding(false); setEditingCourt(null); }} className="text-slate-400 hover:text-red-500"><X size={20}/></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">اسم المحكمة</label>
              <input 
                value={formData.name || ''}
                className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" 
                placeholder="مثال: محكمة الاستئناف بالقاهرة"
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">الموقع (URL الخريطة)</label>
              <input 
                value={formData.location || ''}
                className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" 
                placeholder="رابط خرائط جوجل"
                onChange={e => setFormData({...formData, location: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">العنوان بالتفصيل</label>
              <input 
                value={formData.address || ''}
                className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" 
                placeholder="الشارع، الحي، المدينة"
                onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">رقم الهاتف</label>
              <input 
                value={formData.phone || ''}
                className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-amber-500" 
                placeholder="02-xxxxxxx"
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
          </div>
          <div className="flex gap-4 mt-8">
            <button onClick={handleSave} className="bg-amber-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-amber-700 transition-all">
              {editingCourt ? 'تحديث البيانات' : 'حفظ البيانات'}
            </button>
            <button onClick={() => { setIsAdding(false); setEditingCourt(null); }} className="bg-slate-100 text-slate-600 px-8 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all">إلغاء</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courts.map(court => (
          <div key={court.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:border-amber-200 transition-all relative group">
            <button onClick={() => startEdit(court)} className="absolute top-4 left-4 p-2 text-slate-400 hover:text-amber-600 transition-all">
              <Edit2 size={16}/>
            </button>
            <div className="bg-amber-50 w-12 h-12 rounded-2xl flex items-center justify-center text-amber-600 mb-4">
              <Building2 size={24} />
            </div>
            <h3 className="font-bold text-lg text-slate-800 mb-4">{court.name}</h3>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center gap-2"><MapPin size={16} className="text-slate-400" /> {court.address}</div>
              <div className="flex items-center gap-2"><Phone size={16} className="text-slate-400" /> {court.phone}</div>
            </div>
            <a href={court.location} target="_blank" className="mt-6 block text-center py-2 bg-slate-50 rounded-xl text-amber-600 font-bold text-xs hover:bg-amber-50 transition-all">فتح الموقع على الخريطة</a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourtManager;
