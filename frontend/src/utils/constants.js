export const COMPANY = {
  appName: import.meta.env.VITE_APP_NAME || 'AirVault',
  name: import.meta.env.VITE_COMPANY_NAME || 'Advanced Air Parts Pty Ltd',
  abn: import.meta.env.VITE_COMPANY_ABN || '48 612 345 789',
  phone: import.meta.env.VITE_COMPANY_PHONE || '(02) 9632 0000',
  phoneHref: import.meta.env.VITE_COMPANY_PHONE_HREF || 'tel:+61296320000',
  address: import.meta.env.VITE_COMPANY_ADDRESS || '42 Woodville Rd, Guildford NSW 2161',
  email: import.meta.env.VITE_COMPANY_EMAIL || 'trade@advancedairparts.com.au',
  hours: 'Mon–Fri: 6:30am – 5:00pm | Sat: 7:30am – 12:00pm AEST',
  suburb: 'Guildford, NSW 2161',
};

export const CATEGORIES = [
  {
    id: 'compressors',
    slug: 'compressors',
    name: 'Compressors',
    shortDesc: 'Scroll, rotary & reciprocating HVAC-R compressors',
    icon: 'Cpu',
    count: 148,
  },
  {
    id: 'air-filtration',
    slug: 'air-filtration',
    name: 'Air Filtration Media',
    shortDesc: 'Pleated panels, bag filters, HEPA & washable media',
    icon: 'Wind',
    count: 214,
  },
  {
    id: 'fan-motors',
    slug: 'fan-motors',
    name: 'Fan Motors',
    shortDesc: 'ECM, PSC condenser & evaporator replacement motors',
    icon: 'Fan',
    count: 162,
  },
  {
    id: 'run-capacitors',
    slug: 'run-capacitors',
    name: 'Run Capacitors',
    shortDesc: 'Dual run, motor start & heavy-duty metal can caps',
    icon: 'Zap',
    count: 195,
  },
  {
    id: 'refrigeration-brassware',
    slug: 'refrigeration-brassware',
    name: 'Refrigeration Brassware',
    shortDesc: 'Flare nuts, unions, valves, manifolds & copper fittings',
    icon: 'Wrench',
    count: 320,
  },
  {
    id: 'controls-sensors',
    slug: 'controls-sensors',
    name: 'Controls & Thermostats',
    shortDesc: 'Smart zoning, contactors, relays & NTC thermistors',
    icon: 'Gauge',
    count: 128,
  },
];

export const SHIPPING_METHODS = [
  {
    id: 'auspost_standard',
    carrier: 'Australia Post',
    name: 'AusPost eParcel Standard',
    eta: '2–5 business days (NSW/ACT 1–2 days)',
    baseRate: 14.95,
    freeOver: 450,
  },
  {
    id: 'auspost_express',
    carrier: 'Australia Post',
    name: 'AusPost Express Post',
    eta: 'Next business day (Metro)',
    baseRate: 26.5,
    freeOver: 850,
  },
  {
    id: 'startrack_road',
    carrier: 'StarTrack',
    name: 'StarTrack Road Express (Bulky)',
    eta: '1–3 business days (Compressors & pallet freight)',
    baseRate: 42.0,
    freeOver: 1200,
  },
  {
    id: 'guildford_pickup',
    carrier: 'Counter Pickup',
    name: 'Guildford Trade Counter Click & Collect',
    eta: 'Ready in 45 minutes (42 Woodville Rd, NSW 2161)',
    baseRate: 0,
    freeOver: 0,
  },
];

export const ORDER_STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  confirmed: 'bg-sky-100 text-sky-800 border-sky-200',
  packing: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  dispatched: 'bg-purple-100 text-purple-800 border-purple-200',
  delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const AU_STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
