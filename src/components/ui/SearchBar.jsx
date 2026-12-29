import { Search, X } from 'lucide-react';

export default function SearchBar({
  value = '',
  onChange,
  placeholder = 'Cari data...',
  className = '',
}) {
  return (
    <div className={`relative w-full ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
        <Search className="w-4 h-4 text-[#6B7280]" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-9 py-2.5 text-sm text-[#1F2937] placeholder:text-[#6B7280]/70 transition-all duration-200 focus:outline-none focus:border-[#DC2626] focus:ring-4 focus:ring-[#FECACA]/70"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
          aria-label="Hapus pencarian"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
