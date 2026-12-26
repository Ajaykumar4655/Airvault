import { ShieldCheck } from 'lucide-react';
import { formatAUD } from '../../utils/formatters';

export default function OrderSummary({
  subtotal,
  shippingCost,
  gst,
  total,
  totalWeight,
  carrierName,
  children,
}) {
  return (
    <div className="card-surface p-5 sm:p-6">
      <h3 className="mb-4 text-base font-bold text-slate-900">Order Summary</h3>
      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between text-slate-600">
          <dt>Parts Subtotal (ex GST)</dt>
          <dd className="font-medium text-slate-900">{formatAUD(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-slate-600">
          <dt>
            Freight {carrierName ? `(${carrierName})` : ''}
            {totalWeight > 0 && (
              <span className="block text-[11px] text-slate-400">Weight: {totalWeight} kg</span>
            )}
          </dt>
          <dd className="font-medium text-slate-900">
            {shippingCost === 0 ? (
              <span className="font-semibold text-emerald-600">FREE</span>
            ) : (
              formatAUD(shippingCost)
            )}
          </dd>
        </div>
        <div className="flex justify-between text-slate-600">
          <dt>GST (10%)</dt>
          <dd className="font-medium text-slate-900">{formatAUD(gst)}</dd>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
          <dt>Total (AUD inc GST)</dt>
          <dd>{formatAUD(total)}</dd>
        </div>
      </dl>

      {children && <div className="mt-5">{children}</div>}

      <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>ATO-compliant tax invoice generated automatically after order placement.</span>
      </div>
    </div>
  );
}
