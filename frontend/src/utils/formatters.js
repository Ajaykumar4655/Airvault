export const formatAUD = (value = 0) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: 2,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateStr));
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
};

export const getEffectivePrice = (product, user) => {
  if (!product) return 0;
  const isTrade =
    user?.role === 'trade' || user?.role === 'admin' || user?.isTradeApproved;
  if (isTrade && product.tradePrice != null) return Number(product.tradePrice);
  return Number(product.retailPrice ?? product.price ?? 0);
};

export const calcGST = (exGstAmount = 0) => Number((exGstAmount * 0.1).toFixed(2));

export const calcDiscountPercent = (retail, trade) => {
  if (!retail || !trade || trade >= retail) return 0;
  return Math.round(((retail - trade) / retail) * 100);
};

export const slugify = (text = '') =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
