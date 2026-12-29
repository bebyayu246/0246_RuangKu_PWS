import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-[#DC2626] text-white hover:bg-[#991B1B] focus:ring-[#FECACA] shadow-sm',
  secondary:
    'bg-[#FFF1F2] text-[#991B1B] hover:bg-[#FECACA]/60 focus:ring-[#FECACA]',
  outline:
    'border border-gray-200 bg-white text-[#1F2937] hover:bg-[#FFF1F2] hover:border-[#FECACA] focus:ring-[#FECACA]',
  ghost:
    'bg-transparent text-[#6B7280] hover:bg-[#FFF1F2] hover:text-[#DC2626] focus:ring-[#FECACA]',
  danger:
    'bg-[#991B1B] text-white hover:bg-red-950 focus:ring-[#FECACA] shadow-sm',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-5 py-3 text-base gap-2',
};

export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon = null,
  className = '',
  fullWidth = false,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-4 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
