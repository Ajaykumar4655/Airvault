import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading AirVault...', fullPage = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-slate-600 ${
        fullPage ? 'min-h-[60vh]' : 'py-14'
      }`}
    >
      <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
