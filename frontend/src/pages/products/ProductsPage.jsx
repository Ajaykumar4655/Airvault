import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, setFilters, resetFilters } from '../../redux/productSlice';
import { useDebounce } from '../../hooks/useDebounce';
import { useAuth } from '../../hooks/useAuth';
import { getEffectivePrice } from '../../utils/formatters';
import { CATEGORIES } from '../../utils/constants';
import ProductFilterBar from '../../components/products/ProductFilterBar';
import ProductGrid from '../../components/products/ProductGrid';
import Breadcrumb from '../../components/common/Breadcrumb';

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { items, loading, filters, usingMock } = useSelector((state) => state.products);
  const { user, isTrade } = useAuth();
  const debouncedSearch = useDebounce(filters.search, 200);

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const qParam = searchParams.get('q');
    if (categoryParam || qParam !== null) {
      dispatch(
        setFilters({
          ...(categoryParam ? { category: categoryParam } : {}),
          ...(qParam !== null ? { search: qParam } : {}),
        })
      );
    }
  }, [searchParams, dispatch]);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const filteredProducts = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const list = items.filter((p) => {
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.inStockOnly && p.stock <= 0) return false;
      if (q) {
        const haystack = `${p.name} ${p.sku} ${p.brand} ${p.category} ${p.description || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const priceUser = isTrade ? { ...user, isTradeApproved: true } : user;
    if (filters.sort === 'price-asc') {
      list.sort((a, b) => getEffectivePrice(a, priceUser) - getEffectivePrice(b, priceUser));
    } else if (filters.sort === 'price-desc') {
      list.sort((a, b) => getEffectivePrice(b, priceUser) - getEffectivePrice(a, priceUser));
    } else if (filters.sort === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [items, filters.category, filters.inStockOnly, filters.sort, debouncedSearch, user, isTrade]);

  const activeCategoryName =
    CATEGORIES.find((c) => c.slug === filters.category)?.name || 'All HVAC Spare Parts';

  return (
    <div className="container-page py-8">
      <Breadcrumb items={[{ label: 'Parts Catalogue', to: '/products' }, { label: activeCategoryName }]} />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {activeCategoryName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            In-stock components dispatched daily from Guildford NSW 2161.
          </p>
        </div>
        {usingMock && (
          <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
            Showing sample catalogue (connect backend API to load live MongoDB stock)
          </span>
        )}
      </div>

      <ProductFilterBar
        filters={filters}
        totalCount={filteredProducts.length}
        onChange={(patch) => dispatch(setFilters(patch))}
        onReset={() => dispatch(resetFilters())}
      />

      <ProductGrid
        products={filteredProducts}
        loading={loading}
        onReset={() => dispatch(resetFilters())}
      />
    </div>
  );
}
