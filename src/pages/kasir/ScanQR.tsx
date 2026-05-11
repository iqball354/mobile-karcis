import { useState, useEffect } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import api from '../../lib/api';
import { CheckCircle2, XCircle, AlertCircle, RefreshCw, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import dayjs from 'dayjs';

export default function ScanQR() {
  const [scanResult, setScanResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [scanner, setScanner] = useState<any>(null);

  useEffect(() => {
    const config = { 
      fps: 10, 
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1.0,
      formatsToSupport: [ Html5QrcodeSupportedFormats.QR_CODE ]
    };

    const newScanner = new Html5QrcodeScanner("reader", config, false);
    newScanner.render(onScanSuccess, onScanError);
    setScanner(newScanner);

    return () => {
      newScanner.clear();
    };
  }, []);

  async function onScanSuccess(decodedText: string) {
    if (loading) return;
    setLoading(true);
    // Beep sound would be nice but window.audio might be blocked or noisy
    try {
      const { data } = await api.post('/tickets/scan', { code: decodedText });
      setScanResult(data);
      if (data.status === 'valid') {
        toast.success('Valid: Silakan Masuk');
      } else if (data.status === 'already_used') {
        toast.error('Sudah Digunakan');
      } else {
        toast.error(data.message);
      }
    } catch (err: any) {
      toast.error('Tiket Tidak Ditemukan');
      setScanResult({ status: 'error', message: 'Tiket tidak valid atau tidak terdaftar' });
    } finally {
      setLoading(false);
    }
  }

  function onScanError(err: any) {
    // console.warn(err);
  }

  const resetScan = () => {
    setScanResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">Validasi Tiket</h2>
        <p className="text-sm text-gray-500 font-medium italic">Arahkan kamera ke QR Code Tiket</p>
      </div>

      <div className="relative overflow-hidden rounded-[2.5rem] bg-black shadow-2xl border-4 border-white aspect-square">
        <div id="reader" className="w-full h-full overflow-hidden"></div>
        <div className="absolute inset-0 border-[60px] border-black/40 pointer-events-none flex items-center justify-center">
            <div className="w-full h-full border-2 border-white/80 rounded-3xl relative">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 -mb-1 -mr-1"></div>
            </div>
        </div>
      </div>

      <AnimatePresence>
        {scanResult && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed inset-x-4 bottom-24 p-6 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 flex flex-col items-center text-center gap-4"
          >
            {scanResult.status === 'valid' && (
              <>
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-green-600 uppercase tracking-tight">TIKET VALID</h3>
                  <p className="text-gray-900 font-bold mt-1 text-lg">{scanResult.ticket.visitor_name}</p>
                  <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-full text-xs font-bold text-gray-500 uppercase">
                    {scanResult.ticket.adult_count} Dewasa • {scanResult.ticket.child_count} Anak
                  </div>
                </div>
              </>
            )}

            {scanResult.status === 'already_used' && (
              <>
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-10 h-10 text-orange-600" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-orange-600 uppercase tracking-tight">SUDAH DIGUNAKAN</h3>
                  <p className="text-gray-500 text-sm font-medium mt-1">Selesai pada {dayjs(scanResult.scanned_at).format('HH:mm WIB')}</p>
                   <p className="text-gray-900 font-bold mt-2 text-lg">{scanResult.ticket.visitor_name}</p>
                </div>
              </>
            )}

            {scanResult.status === 'error' && (
              <>
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="w-10 h-10 text-red-600" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-red-600 uppercase tracking-tight">TIDAK DITEMUKAN</h3>
                  <p className="text-gray-500 text-sm font-medium mt-1">Kode tidak terdaftar di sistem</p>
                </div>
              </>
            )}

            <button 
              onClick={resetScan}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold mt-2 flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Scan Tiket Lain
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {!scanResult && (
        <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex items-center gap-4">
           <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
             <Camera className="w-6 h-6 text-blue-600" />
           </div>
           <div>
             <p className="text-sm font-bold text-blue-900 leading-tight">Posisi Kamera</p>
             <p className="text-xs text-blue-700 font-medium mt-1">Pastikan QR Code terang dan tidak silau</p>
           </div>
        </div>
      )}
    </div>
  );
}
