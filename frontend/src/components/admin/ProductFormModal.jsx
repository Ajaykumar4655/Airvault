import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { CATEGORIES } from '../../utils/constants';

const EMPTY = {
  sku: '',
  name: '',
  brand: '',
  category: 'compressors',
  retailPrice: '',
  tradePrice: '',
  stock: '',
  weightKg: '1',
  isBulky: false,
  arcRequired: false,
  description: '',
};

export default function ProductFormModal({ isOpen, onClose, initialProduct, onSave }) {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (initialProduct) {
      setForm({
        ...EMPTY,
        ...initialProduct,
        retailPrice: String(initialProduct.retailPrice ?? ''),
        tradePrice: String(initialProduct.tradePrice ?? ''),
        stock: String(initialProduct.stock ?? ''),
        weightKg: String(initialProduct.weightKg ?? '1'),
      });
    } else {
      setForm(EMPTY);
    }
  }, [initialProduct, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      _id: initialProduct?._id || `av-${Date.now()}`,
      retailPrice: Number(form.retailPrice) || 0,
      tradePrice: Number(form.tradePrice) || 0,
      stock: Number(form.stock) || 0,
      weightKg: Number(form.weightKg) || 1,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={initialProduct ? 'Edit HVAC Part' : 'Add New HVAC Part'}
      subtitle="Manage Guildford warehouse stock, trade pricing, and freight flags."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="product-form">
            {initialProduct ? 'Save Changes' : 'Create Part'}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="SKU"
            name="sku"
            required
            placeholder="AAP-CAP-4505"
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
          />
          <Input
            label="Brand"
            name="brand"
            required
            placeholder="Copeland / Danfoss"
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
          />
        </div>

        <Input
          label="Part Name"
          name="name"
          required
          placeholder="Dual Run Capacitor 45+5 µF 440V AC"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
            >
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Weight (kg)"
            name="weightKg"
            type="number"
            step="0.1"
            value={form.weightKg}
            onChange={(e) => setForm({ ...form, weightKg: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Retail Price (AUD)"
            name="retailPrice"
            type="number"
            step="0.01"
            required
            value={form.retailPrice}
            onChange={(e) => setForm({ ...form, retailPrice: e.target.value })}
          />
          <Input
            label="Trade Price (AUD)"
            name="tradePrice"
            type="number"
            step="0.01"
            required
            value={form.tradePrice}
            onChange={(e) => setForm({ ...form, tradePrice: e.target.value })}
          />
          <Input
            label="Stock Qty"
            name="stock"
            type="number"
            required
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Technical specifications, compatible models, refrigerant ratings..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isBulky}
              onChange={(e) => setForm({ ...form, isBulky: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-sky-600"
            />
            StarTrack Bulky Freight
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.arcRequired}
              onChange={(e) => setForm({ ...form, arcRequired: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-sky-600"
            />
            ARCtick Licence Required
          </label>
        </div>
      </form>
    </Modal>
  );
}
