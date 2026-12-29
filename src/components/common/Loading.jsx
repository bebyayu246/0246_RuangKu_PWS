import { Loader2 } from 'lucide-react';

export default function Loading({
  text = 'Memuat...',
  fullScreen = false,
  className = '',
}) {
  const content = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className="w-10 h-10 rounded-full bg-[#FFF1F2] flex items-center justify-center">
        <Loader2 className="w-5 h-5 text-[#DC2626] animate-spin" />
      </div>
      {text && <p className="text-sm font-medium text-[#6B7280]">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[#FFF1F2]/80 backdrop-blur-xs flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
