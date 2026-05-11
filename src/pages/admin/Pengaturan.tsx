import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { 
  Settings, 
  MapPin, 
  Clock, 
  Phone, 
  DollarSign, 
  UserPlus, 
  Trash2, 
  Lock,
  Save,
  User,
  Plus
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

export default function Pengaturan() {
  const [activeTab, setActiveTab] = useState<'info' | 'kasir'>('info');
  const [settings, setSettings] = useState<any>({});
  const [cashiers, setCashiers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // New Cashier Form
  const [showAddCashier, setShowAddCashier] = useState(false);
  const [newCashier, setNewCashier] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [settingsRes, cashiersRes] = await Promise.all([
        api.get('/settings'),
        api.get('/users/cashiers')
      ]);
      setSettings(settingsRes.data);
      setCashiers(cashiersRes.data);
    } catch (err) {
      toast.error('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', settings);
      toast.success('Pengaturan diperbarui');
    } catch (err) {
      toast.error('Gagal menyimpan pengaturan');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCashier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
       await api.post('/users/cashiers', newCashier);
       toast.success('Kasir berhasil ditambahkan');
       setNewCashier({ name: '', email: '', password: '' });
       setShowAddCashier(false);
       fetchData();
    } catch (err: any) {
       toast.error(err.response?.data?.message || 'Gagal menambah kasir');
    }
  };

  const handleDeleteCashier = async (id: number) => {
    if (!confirm('Hapus akun kasir ini?')) return;
    try {
       await api.delete(`/users/cashiers/${id}`);
       toast.success('Kasir dihapus');
       fetchData();
    } catch (err) {
       toast.error('Gagal menghapus kasir');
    }
  };

  if (loading) return <div className="flex items-center justify-center p-20 text-gray-400 font-medium">Memuat data...</div>;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-gray-900">Pengaturan</h2>
        <p className="text-gray-500 text-sm font-medium italic">Konfigurasi Sistem & Akun</p>
      </div>

      <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 mb-6">
         <button 
          onClick={() => setActiveTab('info')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'info' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'text-gray-400'}`}
         >
           Info Wisata
         </button>
         <button 
          onClick={() => setActiveTab('kasir')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'kasir' ? 'bg-blue-600 text-white shadow-md shadow-blue-100' : 'text-gray-400'}`}
         >
           Manajemen Kasir
         </button>
      </div>

      {activeTab === 'info' && (
        <motion.form 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handleUpdateSettings} 
          className="space-y-6"
        >
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
             <div className="grid grid-cols-1 gap-6">
                <div>
                   <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Nama Wisata</label>
                   <div className="relative">
                      <input 
                        type="text" 
                        value={settings.site_name}
                        onChange={e => setSettings({ ...settings, site_name: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500"
                      />
                      <Settings className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                   </div>
                </div>
                <div>
                   <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Alamat Lengkap</label>
                   <div className="relative">
                      <textarea 
                        rows={2}
                        value={settings.site_address}
                        onChange={e => setSettings({ ...settings, site_address: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500"
                      />
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">WhatsApp</label>
                      <div className="relative">
                         <input 
                           type="text" 
                           value={settings.site_phone}
                           onChange={e => setSettings({ ...settings, site_phone: e.target.value })}
                           className="w-full pl-9 pr-3 py-3 bg-gray-50 border-none rounded-xl text-xs font-bold"
                         />
                         <Phone className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                      </div>
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Jam Operasional</label>
                      <div className="relative">
                         <input 
                           type="text" 
                           value={settings.site_hours}
                           onChange={e => setSettings({ ...settings, site_hours: e.target.value })}
                           className="w-full pl-9 pr-3 py-3 bg-gray-50 border-none rounded-xl text-xs font-bold"
                         />
                         <Clock className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                      </div>
                   </div>
                </div>
             </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
             <h3 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-4">Pengaturan Harga Tiket</h3>
             <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Dewasa (Rp)</label>
                   <div className="relative">
                      <input 
                        type="number" 
                        value={settings.price_adult}
                        onChange={e => setSettings({ ...settings, price_adult: e.target.value })}
                        className="w-full pl-8 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-black text-blue-600"
                      />
                      <DollarSign className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                   </div>
                </div>
                <div>
                   <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Anak (Rp)</label>
                   <div className="relative">
                      <input 
                        type="number" 
                        value={settings.price_child}
                        onChange={e => setSettings({ ...settings, price_child: e.target.value })}
                        className="w-full pl-8 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-black text-blue-600"
                      />
                      <DollarSign className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
                   </div>
                </div>
             </div>
             <p className="text-[10px] text-gray-400 font-medium italic">Perubahan harga akan langsung berlaku pada form input tiket kasir.</p>
          </div>

          <button 
           type="submit"
           disabled={saving}
           className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
          </button>
        </motion.form>
      )}

      {activeTab === 'kasir' && (
        <motion.div 
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="flex justify-between items-center px-2">
             <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Daftar Akun Kasir</h3>
             <button 
                onClick={() => setShowAddCashier(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-tighter"
             >
                <Plus className="w-3 h-3" /> Tambah
             </button>
          </div>

          <div className="space-y-3">
             {cashiers.map(cashier => (
                <div key={cashier.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                         <User className="w-5 h-5 text-gray-400" />
                      </div>
                      <div>
                         <p className="text-sm font-bold text-gray-900">{cashier.name}</p>
                         <p className="text-[10px] text-gray-400 font-medium">{cashier.email}</p>
                      </div>
                   </div>
                   <button 
                    onClick={() => handleDeleteCashier(cashier.id)}
                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                   >
                      <Trash2 className="w-4 h-4" />
                   </button>
                </div>
             ))}
             {cashiers.length === 0 && (
                <div className="bg-white p-10 rounded-3xl text-center border border-dashed border-gray-100">
                   <p className="text-gray-400 text-xs font-bold uppercase tracking-widest italic">Belum ada kasir terdaftar</p>
                </div>
             )}
          </div>
        </motion.div>
      )}

      {/* Add Cashier Modal */}
      <AnimatePresence>
        {showAddCashier && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-6"
            onClick={() => setShowAddCashier(false)}
          >
             <motion.form 
               initial={{ scale: 0.9 }}
               animate={{ scale: 1 }}
               exit={{ scale: 0.9 }}
               onSubmit={handleAddCashier}
               className="bg-white w-full max-w-sm rounded-3xl p-8 space-y-6 shadow-2xl"
               onClick={e => e.stopPropagation()}
             >
                <div className="text-center">
                   <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <UserPlus className="w-6 h-6 text-blue-600" />
                   </div>
                   <h3 className="text-lg font-black uppercase tracking-widest text-gray-900">Tambah Kasir Baru</h3>
                </div>

                <div className="space-y-4">
                   <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Nama Kasir</label>
                      <input 
                        type="text" 
                        required
                        value={newCashier.name}
                        onChange={e => setNewCashier({ ...newCashier, name: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold"
                        placeholder="Nama Lengkap"
                      />
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Email</label>
                      <input 
                        type="email" 
                        required
                        value={newCashier.email}
                        onChange={e => setNewCashier({ ...newCashier, email: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold"
                        placeholder="email@wisata.com"
                      />
                   </div>
                   <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 ml-1">Password Awal</label>
                      <input 
                        type="password" 
                        required
                        value={newCashier.password}
                        onChange={e => setNewCashier({ ...newCashier, password: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold"
                        placeholder="••••••••"
                      />
                   </div>
                </div>

                <div className="flex gap-3 pt-2">
                   <button 
                    type="button" 
                    onClick={() => setShowAddCashier(false)}
                    className="flex-1 py-3 bg-gray-100 text-gray-500 rounded-xl font-bold text-xs uppercase"
                   >
                    Batal
                   </button>
                   <button 
                    type="submit" 
                    className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase shadow-lg shadow-blue-100"
                   >
                    Simpan
                   </button>
                </div>
             </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
