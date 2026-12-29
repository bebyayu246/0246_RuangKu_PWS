export default function Card({
  children,
  className = '',
  padding = 'p-6',
  hover = false,
  ...props
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-red-100/80 shadow-sm ${
        hover ? 'transition-all duration-200 hover:shadow-md hover:border-[#FECACA]' : ''
      } ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 mb-5 ${className}`}>
      <div>
        <h3 className="text-base font-semibold text-[#1F2937]">{title}</h3>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
