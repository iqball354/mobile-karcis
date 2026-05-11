import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { 
  Calendar, 
  Download, 
  FileSpreadsheet, 
  FileText,
  Filter,
  BarChart2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import dayjs from 'dayjs';

export default function Rekap() {
  const [report, setReport] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start_date: dayjs().subtract(20, 'day').format('YYYY-MM-DD'),
    end_date: dayjs().format('YYYY-MM-DD')
  });

  useEffect(() => {
    fetchReport();
  }, [dateRange]);

  const fetchReport = async () => {
    try {
       setLoading(true);
       const { data } = await api.get(`/reports/visitors?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`);
       setReport(data);
    } catch (err) {
       toast.error('Gagal memuat rekap');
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
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-gray-900">Rekap Pengunjung</h2>
        <p className="text-gray-500 text-sm font-medium italic">Laporan Harian Periode Tertentu</p>
      </div>

      {/* Filter Date Range */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-4">
        <div className="flex items-center gap-2 mb-2">
           <Filter className="w-4 h-4 text-blue-600" />
           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Filter Rentang Tanggal</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 ml-1">Mulai</label>
            <input 
              type="date" 
              value={dateRange.start_date}
              onChange={e => setDateRange(p => ({ ...p, start_date: e.target.value }))}
              className="w-full p-2.5 bg-gray-50 rounded-xl text-xs font-bold border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1 ml-1">Sampai</label>
            <input 
              type="date" 
              value={dateRange.end_date}
              onChange={e => setDateRange(p => ({ ...p, end_date: e.target.value }))}
              className="w-full p-2.5 bg-gray-50 rounded-xl text-xs font-bold border-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Mini Chart */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
         <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
               <BarChart data={[...report].reverse()}>
                  <XAxis dataKey="visit_date" tickFormatter={v => dayjs(v).format('DD/MM')} fontSize={10} hide />
                  <Tooltip labelFormatter={v => dayjs(v).format('DD MMM')} />
                  <Bar dataKey="total_visitors" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} hide />
               </BarChart>
            </ResponsiveContainer>
         </div>
         <div className="flex justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5">
               <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
               <span className="text-[10px] font-bold text-gray-500 uppercase">Pengunjung</span>
            </div>
            <div className="flex items-center gap-1.5">
               <div className="w-2 h-2 bg-green-500 rounded-full"></div>
               <span className="text-[10px] font-bold text-gray-500 uppercase">Pendapatan</span>
            </div>
         </div>
      </div>

      {/* Export Buttons */}
      <div className="grid grid-cols-2 gap-4">
         <button className="flex items-center justify-center gap-2 p-4 bg-green-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-green-100 opacity-50 cursor-not-allowed">
            <FileSpreadsheet className="w-4 h-4" /> Excel
         </button>
         <button className="flex items-center justify-center gap-2 p-4 bg-red-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-red-100 opacity-50 cursor-not-allowed">
            <FileText className="w-4 h-4" /> PDF
         </button>
      </div>

      {/* Table Data */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
         <div className="p-4 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Detail Laporan</h3>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{report.length} Hari</span>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="border-b border-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-wider">
                     <th className="px-5 py-4">Tanggal</th>
                     <th className="px-5 py-4 text-center">Total</th>
                     <th className="px-5 py-4 text-right">Pendapatan</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-50">
                  {report.map((row) => (
                     <tr key={row.visit_date} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-5 py-4">
                           <p className="text-xs font-bold text-gray-900">{dayjs(row.visit_date).format('DD MMM YYYY')}</p>
                           <p className="text-[10px] text-gray-500 font-medium italic">{row.adult}D | {row.child}A</p>
                        </td>
                        <td className="px-5 py-4 text-center">
                           <span className="text-xs font-black text-blue-600">{row.total_visitors}</span>
                        </td>
                        <td className="px-5 py-4 text-right">
                           <p className="text-xs font-black text-gray-900">{formatRupiah(row.income)}</p>
                        </td>
                     </tr>
                  ))}
                  {report.length === 0 && !loading && (
                     <tr><td colSpan={3} className="p-10 text-center text-gray-400 font-medium italic text-sm">Tidak ada data di periode ini</td></tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
}
