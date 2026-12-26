const SHIPPING_OPTIONS = {
  auspost_standard: {
    carrier: 'Australia Post',
    name: 'AusPost eParcel Standard',
    baseRate: 14.95,
    perKg: 1.15,
    freeOver: 450,
    eta: '2–5 business days',
  },
  auspost_express: {
    carrier: 'Australia Post',
    name: 'AusPost Express Post',
    baseRate: 26.5,
    perKg: 2.0,
    freeOver: 850,
    eta: 'Next business day (Metro)',
  },
  startrack_road: {
    carrier: 'StarTrack',
    name: 'StarTrack Road Express (Bulky)',
    baseRate: 42.0,
    perKg: 1.4,
    freeOver: 1200,
    eta: '1–3 business days',
  },
  guildford_pickup: {
    carrier: 'Counter Pickup',
    name: 'Guildford Trade Counter Click & Collect',
    baseRate: 0,
    perKg: 0,
    freeOver: 0,
    eta: 'Ready in 45 minutes',
  },
};

const calculateShippingQuote = ({ methodId = 'auspost_standard', weightKg = 1, subtotal = 0 }) => {
  const opt = SHIPPING_OPTIONS[methodId] || SHIPPING_OPTIONS.auspost_standard;
  const free = opt.freeOver > 0 && subtotal >= opt.freeOver;
  const extraKg = Math.max(0, Math.ceil(weightKg) - 2);
  const cost = opt.baseRate === 0 || free ? 0 : Number((opt.baseRate + extraKg * opt.perKg).toFixed(2));
  return {
    methodId,
    carrier: opt.carrier,
    name: opt.name,
    eta: opt.eta,
    cost,
    freeApplied: free,
  };
};

const generateTrackingNumber = (carrier) => {
  const rand = Math.floor(100000000 + Math.random() * 899999999);
  if (carrier === 'StarTrack') return `ST${rand}AU`;
  if (carrier === 'Australia Post') return `AP${rand}AU`;
  return `COUNTER-GDF-${String(rand).slice(0, 4)}`;
};

module.exports = { SHIPPING_OPTIONS, calculateShippingQuote, generateTrackingNumber };
