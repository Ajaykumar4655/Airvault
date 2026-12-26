import ProductCard from './ProductCard';
import EmptyState from '../common/EmptyState';
import Loader from '../common/Loader';

export default function ProductGrid({ products = [], loading = false, onReset }) {
  if (loading) return <Loader label="Loading HVAC spare parts..." />;

  if (!products.length) {
    return (
      <EmptyState
        title="No matching HVAC parts found"
        description="Try clearing your category filter or searching by SKU, brand, or capacitance."
        actionLabel={onReset ? 'Reset Filters' : undefined}
        onAction={onReset}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
