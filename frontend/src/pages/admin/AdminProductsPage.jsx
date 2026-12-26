import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchProducts,
  addProductLocal,
  updateProductLocal,
  deleteProductLocal,
} from '../../redux/productSlice';
import { productService } from '../../services/productService';
import { formatAUD } from '../../utils/formatters';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import ProductFormModal from '../../components/admin/ProductFormModal';

export default function AdminProductsPage() {
  const dispatch = useDispatch();
  const { items: products } = useSelector((state) => state.products);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const filtered = products.filter((p) =>
    `${p.sku} ${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(query.toLowerCase())
  );

  const handleSave = async (product) => {
    const isMongoId = editing && /^[a-f0-9]{24}$/i.test(editing._id);
    try {
      if (editing && isMongoId) {
        const res = await productService.updateProduct(editing._id, product);
        dispatch(updateProductLocal(res.product || product));
        toast.success(`Updated ${product.sku} in database`);
      } else if (!editing) {
        const res = await productService.createProduct(product);
        dispatch(addProductLocal(res.product || product));
        toast.success(`Created ${product.sku} in database`);
      } else {
        dispatch(updateProductLocal(product));
        toast.success(`Updated ${product.sku} (local preview)`);
      }
    } catch {
      if (editing) dispatch(updateProductLocal(product));
      else dispatch(addProductLocal(product));
      toast.success(`${editing ? 'Updated' : 'Added'} ${product.sku} (preview mode — backend offline)`);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = async (product) => {
    const isMongoId = /^[a-f0-9]{24}$/i.test(product._id);
    try {
      if (isMongoId) await productService.deleteProduct(product._id);
      dispatch(deleteProductLocal(product._id));
      toast.success(`Removed ${product.sku}`);
    } catch {
      dispatch(deleteProductLocal(product._id));
      toast.success(`Removed ${product.sku} (preview mode)`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Inventory & Parts</h1>
          <p className="text-sm text-slate-500">
            Manage retail/trade pricing, Guildford stock counts, and freight classifications.
          </p>
        </div>
        <Button
          leftIcon={Plus}
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          Add HVAC Part
        </Button>
      </div>

      <div className="card-surface p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKU, brand, category..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">SKU</th>
                <th className="px-5 py-3">Part Name</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-right">Retail</th>
                <th className="px-5 py-3 text-right">Trade</th>
                <th className="px-5 py-3 text-center">Stock</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-sky-700">
                    {p.sku}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.brand}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone="slate">{p.category}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right text-slate-600">
                    {formatAUD(p.retailPrice)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-amber-700">
                    {formatAUD(p.tradePrice)}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <Badge tone={p.stock <= 15 ? 'amber' : 'emerald'}>{p.stock}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(p);
                          setModalOpen(true);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-sky-50 hover:text-sky-700 cursor-pointer"
                        aria-label={`Edit ${p.sku}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        aria-label={`Delete ${p.sku}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        initialProduct={editing}
        onSave={handleSave}
      />
    </div>
  );
}
