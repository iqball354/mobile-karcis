import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../lib/api';
import { 
  Users, 
  Wallet, 
  Calendar, 
  ArrowUpRight, 
  ChevronRight,
  TrendingUp,
  Ticket
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import dayjs from 'dayjs';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/dashboard/stats');
      setData(data);
    } catch (err) {
      toast.error('Gagal memuat statistik');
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

  if (loading) return <div className="flex items-center justify-center p-20 text-gray-400 font-medium">Memuat dashboard...</div>;

  const statsCards = [
    { label: 'Pengunjung Hari Ini', value: data.stats.visitors_today, icon: Users, color: 'bg-blue-500', text: 'Orang' },
    { label: 'Pendapatan Hari Ini', value: formatRupiah(data.stats.income_today), icon: Wallet, color: 'bg-green-500', text: '' },
    { label: 'Pengunjung Bulan Ini', value: data.stats.visitors_month, icon: Calendar, color: 'bg-purple-500', text: 'Orang' },
    { label: 'Pendapatan Bulan Ini', value: formatRupiah(data.stats.income_month), icon: TrendingUp, color: 'bg-orange-500', text: '' },
  ];

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Admin</h2>
        <p className="text-gray-500 text-sm font-medium italic">Data Keuangan & Pengunjung</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        {statsCards.map((card, idx) => (
          <motion.div 
            key={card.label}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-3"
          >
            <div className={`w-10 h-10 ${card.color} rounded-2xl flex items-center justify-center shadow-lg shadow-gray-200`}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{card.label}</p>
              <p className="text-sm font-black text-gray-900 truncate">{card.value} <span className="text-[10px] text-gray-400">{card.text}</span></p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
            <h3 className="font-bold text-gray-900 uppercase text-xs tracking-widest">Kunjungan 7 Hari Terakhir</h3>
          </div>
          <Link to="/admin/rekap" className="text-[10px] font-bold text-blue-600 uppercase flex items-center gap-1">
            Lihat Rekap <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.chartData}>
              <XAxis 
                dataKey="visit_date" 
                tickFormatter={(val) => dayjs(val).format('DD/MM')}
                fontSize={10}
                fontWeight="bold"
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                labelFormatter={(val) => dayjs(val).format('dddd, DD MMM')}
              />
              <Bar dataKey="visitors" radius={[6, 6, 6, 6]} barSize={20}>
                {data.chartData.map((_: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={index === data.chartData.length - 1 ? '#2563eb' : '#e2e8f0'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Shortcut Section */}
      <div className="space-y-3">
         <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Navigasi Cepat</h4>
         <div className="grid grid-cols-1 gap-2">
            <Link to="/admin/tiket" className="bg-white p-4 rounded-2xl flex items-center justify-between border border-gray-100 shadow-sm active:scale-95 transition-all">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                    <Ticket className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Manajemen Semua Tiket</p>
                    <p className="text-xs text-gray-400 font-medium">Lihat, Cari, Batalkan Tiket</p>
                  </div>
               </div>
               <ArrowUpRight className="w-4 h-4 text-gray-300" />
            </Link>
            <Link to="/admin/pengaturan" className="bg-white p-4 rounded-2xl flex items-center justify-between border border-gray-100 shadow-sm active:scale-95 transition-all">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                    <Settings className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Pengaturan Sistem</p>
                    <p className="text-xs text-gray-400 font-medium">Ubah Harga & Kelola Kasir</p>
                  </div>
               </div>
               <ArrowUpRight className="w-4 h-4 text-gray-300" />
            </Link>
         </div>
      </div>
    </div>
  );
}
