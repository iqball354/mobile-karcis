import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { User, Phone, Calendar, Users, Ticket, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

export default function InputTiket() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const [formData, setFormData] = useState({
    visitor_name: '',
    visitor_phone: '',
    visit_date: new Date().toISOString().split('T')[0],
    adult_count: 1,
    child_count: 0,
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data);
    } catch (err) {
      toast.error('Gagal mengambil data pengaturan');
    }
  };

  const calculateTotal = () => {
    if (!settings) return 0;
    const adultTotal = formData.adult_count * parseInt(settings.price_adult);
    const childTotal = formData.child_count * parseInt(settings.price_child);
    return adultTotal + childTotal;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/tickets', formData);
      toast.success('Tiket berhasil dibuat!');
      navigate(`/kasir/struk/${data.id}`);
    } catch (err) {
      toast.error('Gagal membuat tiket');
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  };

  if (!settings) return <div className="flex items-center justify-center p-20 text-gray-400 font-medium">Memuat pengaturan...</div>;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-gray-900">Input Tiket Baru</h2>
        <p className="text-gray-500 text-sm font-medium">{settings.site_name}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nama Pengunjung</label>
            <div className="relative">
              <input
                type="text"
                required
                value={formData.visitor_name}
                onChange={e => setFormData({ ...formData, visitor_name: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-semibold"
                placeholder="Contoh: Budi Santoso"
              />
              <User className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Nomor HP</label>
            <div className="relative">
              <input
                type="tel"
                required
                value={formData.visitor_phone}
                onChange={e => setFormData({ ...formData, visitor_phone: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-semibold"
                placeholder="08xxxxxxxx"
              />
              <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tanggal</label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={formData.visit_date}
                  onChange={e => setFormData({ ...formData, visit_date: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all font-semibold text-sm"
                />
                <Calendar className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-400" />
              </div>
            </div>
            <div className="bg-blue-50 rounded-2xl p-3 flex flex-col justify-center border border-blue-100">
               <p className="text-[10px] font-bold text-blue-500 uppercase tracking-tight">Status</p>
               <p className="text-sm font-bold text-blue-700">SIAP BAYAR</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Dewasa</p>
                <p className="text-[10px] text-gray-500 font-bold uppercase">{formatRupiah(parseInt(settings.price_adult))}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button 
                type="button"
                onClick={() => setFormData(p => ({ ...p, adult_count: Math.max(1, p.adult_count - 1) }))}
                className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 font-bold hover:bg-gray-50"
              >-</button>
              <span className="font-bold text-lg min-w-[20px] text-center">{formData.adult_count}</span>
              <button 
                type="button"
                onClick={() => setFormData(p => ({ ...p, adult_count: p.adult_count + 1 }))}
                className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shadow-blue-100"
              >+</button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-gray-400 opacity-60" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Anak-anak</p>
                <p className="text-[10px] text-gray-500 font-bold uppercase">{formatRupiah(parseInt(settings.price_child))}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button 
                type="button"
                onClick={() => setFormData(p => ({ ...p, child_count: Math.max(0, p.child_count - 1) }))}
                className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 font-bold hover:bg-gray-50"
              >-</button>
              <span className="font-bold text-lg min-w-[20px] text-center">{formData.child_count}</span>
              <button 
                type="button"
                onClick={() => setFormData(p => ({ ...p, child_count: p.child_count + 1 }))}
                className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shadow-blue-100"
              >+</button>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
             <div className="flex justify-between items-end">
               <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Harga</p>
               <motion.p 
                 key={calculateTotal()}
                 initial={{ scale: 0.95 }}
                 animate={{ scale: 1 }}
                 className="text-2xl font-black text-blue-600"
                >
                  {formatRupiah(calculateTotal())}
                </motion.p>
             </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          {loading ? 'Memproses...' : 'Buat & Cetak Tiket'}
          <Ticket className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
