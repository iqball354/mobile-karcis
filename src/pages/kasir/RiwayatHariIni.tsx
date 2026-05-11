import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { Search, History, Eye, Printer, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import dayjs from 'dayjs';

export default function RiwayatHariIni() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchTickets();
  }, [search]);

  const fetchTickets = async () => {
    try {
      const { data } = await api.get(`/tickets?search=${search}`);
      setTickets(data);
    } catch (err) {
      toast.error('Gagal memuat riwayat');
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

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-gray-900">Riwayat Hari Ini</h2>
        <p className="text-gray-500 text-sm font-medium italic">{dayjs().format('dddd, DD MMMM YYYY')}</p>
      </div>

      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-11 pr-4 py-3.5 bg-white border-2 border-transparent rounded-2xl focus:border-blue-500 shadow-sm transition-all font-medium"
          placeholder="Cari Nama atau No. Tiket..."
        />
        <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
      </div>

      <div className="space-y-4">
        {loading && <div className="text-center p-10 text-gray-400">Memuat riwayat...</div>}
        {!loading && tickets.length === 0 && (
          <div className="bg-white p-10 rounded-3xl text-center border border-dashed border-gray-200">
             <History className="w-12 h-12 text-gray-200 mx-auto mb-4" />
             <p className="text-gray-400 font-bold uppercase text-xs tracking-widest">Belum ada tiket hari ini</p>
          </div>
        )}

        {tickets.map((ticket, idx) => (
          <motion.div 
            key={ticket.id}
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => navigate(`/kasir/struk/${ticket.id}`)}
            className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between group active:scale-[0.98] transition-all"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-tighter bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">{ticket.ticket_code}</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{dayjs(ticket.created_at).format('HH:mm')}</span>
              </div>
              <p className="font-bold text-gray-900">{ticket.visitor_name}</p>
              <p className="text-xs font-bold text-blue-500 uppercase">{formatRupiah(ticket.total_price)}</p>
            </div>

            <div className="flex flex-col items-end gap-2">
               <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                  ticket.status === 'valid' ? 'bg-green-50 text-green-600 border-green-100' : 
                  ticket.status === 'used' ? 'bg-gray-100 text-gray-500 border-gray-200' :
                  'bg-red-50 text-red-600 border-red-100'
               }`}>
                 {ticket.status === 'valid' ? 'Belum Pakai' : ticket.status === 'used' ? 'Sudah Pakai' : ticket.status}
               </span>
               <div className="p-2 bg-gray-50 rounded-xl text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                  <Printer className="w-4 h-4" />
               </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
