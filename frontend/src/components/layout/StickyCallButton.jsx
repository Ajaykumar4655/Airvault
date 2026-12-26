import { Phone } from 'lucide-react';
import { COMPANY } from '../../utils/constants';

export default function StickyCallButton() {
  return (
    <a
      href={COMPANY.phoneHref}
      aria-label={`Call ${COMPANY.name} Trade Desk on ${COMPANY.phone}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/25 ring-2 ring-white transition-all hover:bg-emerald-500 hover:scale-105 active:scale-95"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-200 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
      </span>
      <Phone className="h-4 w-4" />
      <span className="hidden sm:inline">Trade Desk {COMPANY.phone}</span>
      <span className="sm:hidden">Call Counter</span>
    </a>
  );
}
