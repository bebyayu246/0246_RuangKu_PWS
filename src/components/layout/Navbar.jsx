import { Link } from 'react-router-dom';
import { Bell, Menu, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { APP_FACULTY } from '../../utils/constants';

export default function Navbar({ onOpenSidebar, role = 'user' }) {
  const { user } = useAuth();
  const isAdmin = role === 'admin';
  const profilePath = isAdmin ? '/admin/profile' : '/profile';

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-red-100/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="p-2 rounded-xl text-[#1F2937] hover:bg-[#FFF1F2] hover:text-[#DC2626] lg:hidden cursor-pointer"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#6B7280]">
          <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
          <span>Sistem Peminjaman Ruangan • {APP_FACULTY}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {!isAdmin && (
          <Link
            to="/notifications"
            className="relative p-2 rounded-xl text-[#6B7280] hover:bg-[#FFF1F2] hover:text-[#DC2626] transition-colors"
            aria-label="Notifikasi"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#DC2626] ring-2 ring-white" />
          </Link>
        )}

        <Link
          to={profilePath}
          className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-[#FFF1F2] transition-colors border border-transparent hover:border-[#FECACA]"
        >
          <div className="w-8 h-8 rounded-lg bg-[#DC2626] text-white flex items-center justify-center shrink-0">
            {isAdmin ? (
              <ShieldCheck className="w-4 h-4" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </div>
          <div className="hidden sm:block text-left leading-tight">
            <p className="text-xs font-semibold text-[#1F2937] max-w-[140px] truncate">
              {user?.nama || user?.name || (isAdmin ? 'Admin Fapertek' : 'Pengguna')}
            </p>
            <p className="text-[11px] text-[#6B7280] capitalize">
              {isAdmin ? 'Administrator' : 'Mahasiswa / Dosen'}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
