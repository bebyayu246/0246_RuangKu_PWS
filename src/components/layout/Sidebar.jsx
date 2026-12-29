import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  CalendarClock,
  ClipboardList,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import Logo from '../common/Logo';
import ConfirmDialog from '../common/ConfirmDialog';
import { useAuth } from '../../hooks/useAuth';

const USER_MENU = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Daftar Gedung', to: '/buildings', icon: Building2 },
  { label: 'Daftar Ruangan', to: '/rooms', icon: DoorOpen },
  { label: 'Ajukan Peminjaman', to: '/bookings/create', icon: PlusCircle },
  { label: 'Riwayat Peminjaman', to: '/bookings', icon: ClipboardList },
  { label: 'Notifikasi', to: '/notifications', icon: Bell },
  { label: 'Profil Saya', to: '/profile', icon: UserCircle },
];

const ADMIN_MENU = [
  { label: 'Dashboard Admin', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Kelola Gedung', to: '/admin/buildings', icon: Building2 },
  { label: 'Kelola Ruangan', to: '/admin/rooms', icon: DoorOpen },
  { label: 'Kelola Fasilitas', to: '/admin/facilities', icon: Sparkles },
  { label: 'Kelola Jadwal', to: '/admin/schedules', icon: CalendarClock },
  { label: 'Kelola Peminjaman', to: '/admin/bookings', icon: ClipboardList },
  { label: 'Profil Admin', to: '/admin/profile', icon: UserCircle },
];

export default function Sidebar({ role = 'user', isOpen, onClose }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isAdmin = role === 'admin';
  const menuItems = isAdmin ? ADMIN_MENU : USER_MENU;

  const handleLogout = async () => {
    await logout();
    setConfirmLogout(false);
    navigate('/login');
  };

  return (
    <>
      {/* Backdrop mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-68 bg-white border-r border-red-100 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
          isOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
        }`}
      >
        {/* Header Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-red-100/80">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#FFF1F2] hover:text-[#DC2626] lg:hidden cursor-pointer"
            aria-label="Tutup sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Indicator */}
        <div className="px-5 pt-4 pb-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#FFF1F2] text-[#991B1B] border border-[#FECACA]">
            {isAdmin ? 'Panel Administrator' : 'Portal Peminjam'}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/bookings' || item.to === '/rooms'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-[#DC2626] text-white shadow-sm'
                      : 'text-[#6B7280] hover:bg-[#FFF1F2] hover:text-[#991B1B]'
                  }`
                }
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-red-100/80 space-y-1.5">
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#6B7280] hover:bg-red-50 hover:text-[#DC2626] transition-colors cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <ConfirmDialog
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Keluar dari RuangKu"
        message="Apakah Anda yakin ingin keluar dari sesi saat ini?"
        confirmText="Ya, Keluar"
        cancelText="Batal"
      />
    </>
  );
}
