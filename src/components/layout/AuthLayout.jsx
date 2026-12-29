import { Building2, CalendarCheck, MapPin, ShieldCheck } from 'lucide-react';
import Logo from '../common/Logo';
import { APP_DESCRIPTION, APP_TAGLINE } from '../../utils/constants';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-[#FFF1F2] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl border border-red-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Panel Ilustratif Merah */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#DC2626] via-[#B91C1C] to-[#991B1B] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Dekorasi CSS geometris */}
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-white/10" />
          <div className="absolute top-1/2 right-6 w-20 h-20 rounded-2xl rotate-12 bg-white/5" />

          <div className="relative z-10">
            <Logo variant="light" size="lg" />
            <h2 className="mt-8 text-2xl sm:text-3xl font-bold leading-snug">
              {APP_TAGLINE}
            </h2>
            <p className="mt-3 text-sm text-red-100 leading-relaxed">
              {APP_DESCRIPTION}
            </p>
          </div>

          <div className="relative z-10 mt-10 space-y-3.5">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
              <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Building2 className="w-4.5 h-4.5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold">Cek Ketersediaan Gedung</p>
                <p className="text-[11px] text-red-100">
                  Pantau ruang kuliah, lab, dan aula Fapertek
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
              <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <CalendarCheck className="w-4.5 h-4.5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold">Pengajuan Terstruktur</p>
                <p className="text-[11px] text-red-100">
                  Proses persetujuan transparan & terpantau
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 text-xs text-red-100">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Universitas Muhammadiyah Yogyakarta</span>
              <span className="mx-1">•</span>
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Fapertek</span>
            </div>
          </div>
        </div>

        {/* Form Area */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-[#1F2937] tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-[#6B7280] mt-1.5">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
