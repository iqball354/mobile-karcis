import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { 
  Home, 
  TicketPlus, 
  ScanQrCode, 
  History, 
  LayoutDashboard, 
  BarChart3, 
  Settings, 
  LogOut,
  Ticket
} from 'lucide-react';

export default function MainLayout() {
  const { user, logout } = useAuthStore();
  const location = useLocation();

  const kasirNav = [
    { name: 'Input Tiket', path: '/kasir/input', icon: TicketPlus },
    { name: 'Scan QR', path: '/kasir/scan', icon: ScanQrCode },
    { name: 'Riwayat', path: '/kasir/riwayat', icon: History },
  ];

  const adminNav = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Manajemen Tiket', path: '/admin/tiket', icon: Ticket },
    { name: 'Rekap', path: '/admin/rekap', icon: BarChart3 },
    { name: 'Kasir Tools', path: '/admin/kasir/input', icon: Home },
    { name: 'Pengaturan', path: '/admin/pengaturan', icon: Settings },
  ];

  const navItems = user?.role === 'admin' ? adminNav : kasirNav;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-10 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Ticket className="text-white w-5 h-5" />
          </div>
          <h1 className="font-bold text-gray-900 tracking-tight">KarcisWisata<span className="text-blue-600">Pro</span></h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium text-gray-900 leading-tight">{user?.name}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">{user?.role}</p>
          </div>
          <button 
            onClick={logout}
            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* Bottom Navigation (Mobile-First) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-2 flex justify-around items-center z-20">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                isActive ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
              <span className={`text-[10px] font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
