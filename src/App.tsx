import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './stores/authStore';

// Pages - Will be created next
import Login from './pages/Login';
import Dashboard from './pages/admin/Dashboard';
import Rekap from './pages/admin/Rekap';
import ManajemenTiket from './pages/admin/ManajemenTiket';
import Pengaturan from './pages/admin/Pengaturan';
import InputTiket from './pages/kasir/InputTiket';
import Struk from './pages/kasir/Struk';
import ScanQR from './pages/kasir/ScanQR';
import RiwayatHariIni from './pages/kasir/RiwayatHariIni';

// Layout
import MainLayout from './components/MainLayout';

function ProtectedRoute({ children, role }: { children: React.ReactNode, role?: 'admin' | 'kasir' }) {
  const { token, user } = useAuthStore();
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/kasir/input'} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Kasir Routes */}
        <Route element={<ProtectedRoute role="kasir"><MainLayout /></ProtectedRoute>}>
          <Route path="/kasir/input" element={<InputTiket />} />
          <Route path="/kasir/struk/:id" element={<Struk />} />
          <Route path="/kasir/scan" element={<ScanQR />} />
          <Route path="/kasir/riwayat" element={<RiwayatHariIni />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute role="admin"><MainLayout /></ProtectedRoute>}>
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/rekap" element={<Rekap />} />
          <Route path="/admin/tiket" element={<ManajemenTiket />} />
          <Route path="/admin/pengaturan" element={<Pengaturan />} />
          
          {/* Admin also gets kasir access */}
          <Route path="/admin/kasir/input" element={<InputTiket />} />
          <Route path="/admin/kasir/struk/:id" element={<Struk />} />
          <Route path="/admin/kasir/scan" element={<ScanQR />} />
          <Route path="/admin/kasir/riwayat" element={<RiwayatHariIni />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
