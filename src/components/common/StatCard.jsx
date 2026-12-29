import Card from '../ui/Card';

const ACCENT_CLASSES = {
  red: 'bg-[#FFF1F2] text-[#DC2626]',
  darkRed: 'bg-[#991B1B] text-white',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  gray: 'bg-gray-100 text-gray-600',
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'red',
  className = '',
}) {
  return (
    <Card hover className={className}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm font-medium text-[#6B7280]">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#1F2937] mt-1.5 tracking-tight">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-[#6B7280] mt-1.5">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              ACCENT_CLASSES[accent] || ACCENT_CLASSES.red
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  );
}
