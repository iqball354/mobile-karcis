import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { 
  Search, 
  History, 
  Trash2, 
  Printer, 
  Filter, 
  Calendar,
  ChevronDown,
  XCircle,
  Ticket
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import dayjs from 'dayjs';

export default function ManajemenTiket() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [date, setDate] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  useEffect(() => {
    fetchTickets();
  }, [search, status, date]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/tickets?search=${search}&status=${status}&date=${date}&all=true`);
      setTickets(data);
    } catch (err) {
      toast.error('Gagal memuat tiket');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelTicket = async (id: number) => {
    if (!confirm('Batalkan tiket ini? Pengunjung tidak bisa masuk jika dibatalkan.')) return;
    try {
       await api.patch(`/tickets/${id}/cancel`);
       toast.success('Tiket dibatalkan');
       fetchTickets();
       setSelectedTicket(null);
    } catch (err) {
       toast.error('Gagal membatalkan tiket');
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
        <h2 className="text-2xl font-bold text-gray-900">Manajemen Tiket</h2>
        <p className="text-gray-500 text-sm font-medium italic">Semua database tiket tersimpan</p>
      </div>

      <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4">
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all font-medium text-sm"
            placeholder="Cari Nama / No. Tiket..."
          />
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        </div>

        <div className="grid grid-cols-2 gap-3">
           <div className="relative">
              <select 
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="w-full pl-3 pr-8 py-2.5 bg-gray-50 border-none rounded-xl text-[11px] font-bold uppercase tracking-wider appearance-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Semua Status</option>
                <option value="valid">Valid</option>
                <option value="used">Digunakan</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
              <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
           </div>
           <div className="relative">
              <input 
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border-none rounded-xl text-[11px] font-bold uppercase tracking-wider focus:ring-2 focus:ring-blue-500"
              />
           </div>
        </div>
      </div>

      <div className="space-y-3">
        {loading && <div className="text-center py-10 text-gray-400">Memuat data...</div>}
        {!loading && tickets.length === 0 && (
          <div className="bg-white p-12 rounded-3xl text-center border border-dashed border-gray-100">
             <Ticket className="w-12 h-12 text-gray-100 mx-auto mb-4" />
             <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Tidak ada tiket ditemukan</p>
          </div>
        )}

        {tickets.map((ticket) => (
          <motion.div 
            key={ticket.id}
            layoutId={`card-${ticket.id}`}
            onClick={() => setSelectedTicket(ticket)}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex items-center justify-between active:scale-[0.98] transition-all"
          >
            <div className="space-y-1">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{ticket.ticket_code}</p>
              <p className="text-sm font-bold text-gray-900">{ticket.visitor_name}</p>
              <p className="text-[10px] font-bold text-blue-500 uppercase">{dayjs(ticket.visit_date).format('DD MMM YYYY')}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
               <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                  ticket.status === 'valid' ? 'bg-green-50 text-green-600 border-green-100' : 
                  ticket.status === 'used' ? 'bg-gray-100 text-gray-500 border-gray-200' :
                  'bg-red-50 text-red-600 border-red-100'
               }`}>
                 {ticket.status}
               </span>
               <p className="text-xs font-black text-gray-900">{formatRupiah(ticket.total_price)}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal Detail */}
      <AnimatePresence>
        {selectedTicket && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-4"
            onClick={() => setSelectedTicket(null)}
          >
             <motion.div 
               initial={{ y: 100 }}
               animate={{ y: 0 }}
               exit={{ y: 100 }}
               className="bg-white w-full max-w-sm rounded-[2rem] overflow-hidden"
               onClick={e => e.stopPropagation()}
             >
                <div className="bg-gray-900 p-6 text-white text-center relative">
                   <button onClick={() => setSelectedTicket(null)} className="absolute top-4 right-4 text-gray-500 hover:text-white">
                      <XCircle className="w-6 h-6" />
                   </button>
                   <h3 className="text-lg font-black uppercase tracking-widest">Detail Tiket</h3>
                   <p className="text-gray-400 text-xs font-bold mt-1">{selectedTicket.ticket_code}</p>
                </div>
                <div className="p-8 space-y-6">
                   <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Nama</p>
                        <p className="font-bold text-gray-900">{selectedTicket.visitor_name}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</p>
                        <p className={`font-bold uppercase text-xs ${selectedTicket.status === 'valid' ? 'text-green-600' : 'text-red-500'}`}>{selectedTicket.status}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Tanggal Kunjungan</p>
                        <p className="font-bold text-gray-900">{dayjs(selectedTicket.visit_date).format('DD/MM/YYYY')}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Kasir</p>
                        <p className="font-bold text-gray-900">{selectedTicket.cashier_name || 'N/A'}</p>
                      </div>
                   </div>

                   <div className="space-y-4 pt-6 border-t border-gray-100">
                      <button 
                         onClick={() => navigate(`/kasir/struk/${selectedTicket.id}`)}
                         className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-blue-100"
                      >
                         <Printer className="w-5 h-5" /> Cetak Ulang Struk
                      </button>
                      
                      {selectedTicket.status !== 'cancelled' && (
                        <button 
                          onClick={() => handleCancelTicket(selectedTicket.id)}
                          className="w-full py-4 bg-white text-red-600 border-2 border-red-50 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all"
                        >
                          <Trash2 className="w-5 h-5" /> Batalkan Tiket
                        </button>
                      )}
                   </div>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
