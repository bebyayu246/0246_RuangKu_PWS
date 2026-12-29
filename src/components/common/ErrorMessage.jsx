import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from '../ui/Button';

export default function ErrorMessage({
  title = 'Terjadi Kesalahan',
  message = 'Gagal memuat data. Silakan coba beberapa saat lagi.',
  onRetry = null,
  className = '',
}) {
  return (
    <div
      className={`rounded-2xl border border-[#FECACA] bg-[#FFF1F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-semibold text-[#991B1B]">{title}</h4>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={onRetry}
          className="shrink-0"
        >
          Coba Lagi
        </Button>
      )}
    </div>
  );
}
