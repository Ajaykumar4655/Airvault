import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatAUD, getEffectivePrice } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import placeholderImg from '../../assets/placeholder-part.svg';

export default function CartItemRow({ item, onQtyChange, onRemove, compact = false }) {
  const { user, isTrade } = useAuth();
  const unitPrice = getEffectivePrice(
    item,
    isTrade ? { ...user, isTradeApproved: true } : user
  );

  return (
    <div className={`flex gap-3 ${compact ? 'py-3' : 'py-4'} border-b border-slate-100 last:border-b-0`}>
      <img
        src={item.image || placeholderImg}
        alt={item.name}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = placeholderImg;
        }}
        className={`${compact ? 'h-16 w-16' : 'h-20 w-20'} shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover`}
      />
      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-semibold text-sky-700">{item.sku}</p>
            <h4 className="truncate text-sm font-semibold text-slate-900">{item.name}</h4>
            <p className="text-xs text-slate-500">
              {formatAUD(unitPrice)} each {item.isBulky && '• Bulky'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item._id)}
            aria-label={`Remove ${item.name}`}
            className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
            <button
              type="button"
              onClick={() => onQtyChange(item._id, item.qty - 1)}
              className="p-1.5 text-slate-600 hover:bg-slate-200 rounded-l-lg cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-8 text-center text-xs font-bold text-slate-900">
              {item.qty}
            </span>
            <button
              type="button"
              onClick={() => onQtyChange(item._id, item.qty + 1)}
              className="p-1.5 text-slate-600 hover:bg-slate-200 rounded-r-lg cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-sm font-bold text-slate-900">
            {formatAUD(unitPrice * item.qty)}
          </p>
        </div>
      </div>
    </div>
  );
}
