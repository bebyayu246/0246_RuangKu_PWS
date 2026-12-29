import { Building2 } from 'lucide-react';
import { APP_FACULTY, APP_NAME } from '../../utils/constants';

export default function Logo({
  variant = 'default', // 'default' | 'light'
  showSubtitle = true,
  size = 'md', // 'sm' | 'md' | 'lg'
}) {
  const isLight = variant === 'light';

  const iconBoxSize =
    size === 'lg' ? 'w-11 h-11 rounded-2xl' : size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'lg' ? 'w-6 h-6' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const titleSize = size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconBoxSize} flex items-center justify-center shadow-sm ${
          isLight
            ? 'bg-white text-[#DC2626]'
            : 'bg-[#DC2626] text-white'
        }`}
      >
        <Building2 className={iconSize} />
      </div>
      <div className="leading-tight">
        <span
          className={`block font-bold tracking-tight ${titleSize} ${
            isLight ? 'text-white' : 'text-[#1F2937]'
          }`}
        >
          {APP_NAME}
        </span>
        {showSubtitle && (
          <span
            className={`block text-[11px] font-medium ${
              isLight ? 'text-red-100' : 'text-[#6B7280]'
            }`}
          >
            {APP_FACULTY}
          </span>
        )}
      </div>
    </div>
  );
}
