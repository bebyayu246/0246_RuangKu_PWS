const STATUS_VARIANTS = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-[#DC2626] border-[#FECACA]',
  cancelled: 'bg-gray-100 text-gray-600 border-gray-200',
  cancellation_requested: 'bg-amber-50 text-amber-700 border-amber-200',
  tersedia: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  tidak_tersedia: 'bg-red-50 text-[#DC2626] border-[#FECACA]',
  primary: 'bg-[#FFF1F2] text-[#991B1B] border-[#FECACA]',
  neutral: 'bg-gray-100 text-[#1F2937] border-gray-200',
};

const DEFAULT_LABELS = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  cancelled: 'Dibatalkan',
  cancellation_requested: 'Menunggu Pembatalan',
  tersedia: 'Tersedia',
  tidak_tersedia: 'Tidak Tersedia',
};

export default function Badge({
  status,
  variant,
  children,
  className = '',
}) {
  const normalizedStatus = status?.toLowerCase?.();
  const resolvedVariant = variant || normalizedStatus || 'neutral';
  const colorClasses =
    STATUS_VARIANTS[resolvedVariant] || STATUS_VARIANTS.neutral;
  const label = children || DEFAULT_LABELS[normalizedStatus] || status;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${colorClasses} ${className}`}
    >
      {label}
    </span>
  );
}
