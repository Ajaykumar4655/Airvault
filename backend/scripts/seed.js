require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const SEED_PRODUCTS = [
  {
    sku: 'AAP-CMP-ZR48KCE',
    name: 'Copeland Scroll Compressor ZR48KCE-TFD-522 (R410A/R407C)',
    slug: 'copeland-scroll-compressor-zr48kce',
    category: 'compressors',
    brand: 'Copeland',
    retailPrice: 1290.0,
    tradePrice: 985.0,
    stock: 14,
    weightKg: 32.5,
    isBulky: true,
    isFeatured: true,
    arcRequired: true,
    voltage: '415V 3-Phase 50Hz',
    refrigerant: 'R410A / R407C',
    warranty: '12 Months Manufacturer',
    image: '/images/compressor.jpg',
    description:
      'High-efficiency commercial scroll compressor designed for rooftop packaged units and ducted split systems across Australia. Ships via StarTrack Road Express from our Guildford warehouse.',
    specs: {
      Capacity: '4.0 HP / 11.4 kW Cooling',
      'Connection Type': 'Sweat / Braze',
      Oil: 'POE 1.24 L',
      'Dispatch Hub': 'Guildford NSW 2161',
    },
  },
  {
    sku: 'AAP-CMP-MTZ036',
    name: 'Danfoss Reciprocating Compressor MTZ036JG4 (R404A/R134a)',
    slug: 'danfoss-reciprocating-compressor-mtz036',
    category: 'compressors',
    brand: 'Danfoss',
    retailPrice: 1120.0,
    tradePrice: 845.0,
    stock: 8,
    weightKg: 28.0,
    isBulky: true,
    isFeatured: true,
    arcRequired: true,
    voltage: '380-400V 3-Phase',
    refrigerant: 'R404A / R407C / R134a',
    warranty: '12 Months Manufacturer',
    image: '/images/compressor.jpg',
    description:
      'Heavy-duty medium-to-high back pressure Maneurop reciprocating compressor engineered for Australian cool rooms and commercial refrigeration cabinets.',
    specs: {
      Displacement: '60.47 cm³/rev',
      'Connection Type': 'Rotolock',
      Weight: '28.0 kg',
      'Dispatch Hub': 'Guildford NSW 2161',
    },
  },
  {
    sku: 'AAP-FLT-MERV13-2025',
    name: 'MERV 13 Pleated Panel Air Filter 500x625x50mm (Box of 12)',
    slug: 'merv-13-pleated-panel-filter-500x625',
    category: 'air-filtration',
    brand: 'AirVault Pro',
    retailPrice: 198.0,
    tradePrice: 142.0,
    stock: 64,
    weightKg: 6.4,
    isBulky: false,
    isFeatured: true,
    arcRequired: false,
    warranty: 'Quality Guaranteed',
    image: '/images/air-filter.jpg',
    description:
      'Synthetic electrostatic pleated media with moisture-resistant beverage board frame and galvanised support mesh.',
    specs: {
      Efficiency: 'MERV 13 / F7',
      Dimensions: '500 × 625 × 50 mm',
      'Pack Qty': '12 Filters per Carton',
      'Max Temp': '80 °C Continuous',
    },
  },
  {
    sku: 'AAP-FLT-BAG-F8',
    name: 'F8 6-Pocket Rigid Synthetic Bag Filter 592x592x535mm',
    slug: 'f8-bag-filter-592x592x535',
    category: 'air-filtration',
    brand: 'Camfil-Spec',
    retailPrice: 145.0,
    tradePrice: 108.5,
    stock: 41,
    weightKg: 3.1,
    isBulky: false,
    isFeatured: false,
    arcRequired: false,
    warranty: '12 Months',
    image: '/images/air-filter.jpg',
    description:
      'Low pressure drop ultrasonic-welded pocket filter for hospital, office tower, and industrial HVAC air handling units.',
    specs: {
      Class: 'EN779 F8 / ISO ePM1 70%',
      Header: '25 mm Galvanised Steel',
      Pockets: '6 Pockets',
      Airflow: '3400 m³/h Nominal',
    },
  },
  {
    sku: 'AAP-MTR-ECM550',
    name: 'Universal ECM Brushless Condenser Fan Motor 1/2 HP 240V',
    slug: 'universal-ecm-condenser-fan-motor',
    category: 'fan-motors',
    brand: 'Regal Rexnord',
    retailPrice: 365.0,
    tradePrice: 274.0,
    stock: 27,
    weightKg: 5.2,
    isBulky: false,
    isFeatured: true,
    arcRequired: false,
    voltage: '240V AC 50Hz',
    warranty: '24 Months Trade Warranty',
    image: '/images/fan-motor.jpg',
    description:
      'Drop-in energy-saving ECM motor with reversible rotation, IP54 weatherproof enclosure, and variable speed PWM compatibility.',
    specs: {
      Power: '375W (1/2 HP)',
      Speed: '300 – 1075 RPM',
      Shaft: '12.7 mm Stainless',
      Enclosure: 'IP54 Outdoor Rated',
    },
  },
  {
    sku: 'AAP-MTR-PSC140',
    name: 'PSC Evaporator Blower Motor 140W 4-Speed Double Shaft',
    slug: 'psc-evaporator-blower-motor-140w',
    category: 'fan-motors',
    brand: 'Fasco',
    retailPrice: 185.0,
    tradePrice: 136.0,
    stock: 35,
    weightKg: 4.1,
    isBulky: false,
    isFeatured: false,
    arcRequired: false,
    voltage: '240V AC 50Hz',
    warranty: '12 Months',
    image: '/images/fan-motor.jpg',
    description:
      'Reliable thermally protected permanent split capacitor blower motor ideal for residential ducted indoor fan coil units.',
    specs: {
      Power: '140W',
      Speeds: '4-Speed Tap',
      Bearing: 'Sealed Ball Bearing',
      Capacitor: '5 µF Included',
    },
  },
  {
    sku: 'AAP-CAP-4505-DUAL',
    name: 'Dual Run Capacitor 45+5 µF 440V AC Metal Can (P2)',
    slug: 'dual-run-capacitor-45-5uf-440v',
    category: 'run-capacitors',
    brand: 'Ducati / Titan',
    retailPrice: 34.5,
    tradePrice: 21.8,
    stock: 210,
    weightKg: 0.28,
    isBulky: false,
    isFeatured: true,
    arcRequired: false,
    voltage: '440V AC 50/60Hz',
    warranty: '24 Months Replacement',
    image: '/images/capacitor.jpg',
    description:
      'Heavy-duty P2 explosion-proof polypropylene metallized film dual run capacitor built for extreme Australian summer rooftop temperatures up to 85 °C.',
    specs: {
      Capacitance: '45 + 5 µF ±5%',
      Terminals: '6.3 mm Quad Quick-Connect',
      Temp: '-40 °C to +85 °C',
      Compliance: 'IEC 60252-1 / RCM',
    },
  },
  {
    sku: 'AAP-CAP-35-RUN',
    name: 'Motor Run Capacitor 35 µF 450V AC Stud Mount',
    slug: 'motor-run-capacitor-35uf-450v',
    category: 'run-capacitors',
    brand: 'AirVault Pro',
    retailPrice: 24.0,
    tradePrice: 15.2,
    stock: 180,
    weightKg: 0.2,
    isBulky: false,
    isFeatured: false,
    arcRequired: false,
    voltage: '450V AC',
    warranty: '24 Months',
    image: '/images/capacitor.jpg',
    description:
      'Compact aluminium-can motor run capacitor with M8 bottom stud mount for condenser fans and single-phase split system compressors.',
    specs: {
      Capacitance: '35 µF ±5%',
      Voltage: '450V AC',
      Mount: 'M8 Stud',
      Compliance: 'RCM Certified',
    },
  },
  {
    sku: 'AAP-BRS-FLARE-KIT',
    name: 'SAE Brass Flare Nut & Union Trade Pack (1/4" to 5/8" — 60pc)',
    slug: 'sae-brass-flare-nut-union-kit',
    category: 'refrigeration-brassware',
    brand: 'HydroBrass AU',
    retailPrice: 129.0,
    tradePrice: 92.0,
    stock: 48,
    weightKg: 2.9,
    isBulky: false,
    isFeatured: true,
    arcRequired: false,
    warranty: 'Lifetime Brass Integrity',
    image: '/images/brassware.jpg',
    description:
      'Forged heavy-wall DZR refrigeration brass flare nuts, dead plugs, and unions in a heavy-duty compartmentalised van storage case.',
    specs: {
      Sizes: '1/4", 3/8", 1/2", 5/8"',
      Pressure: 'Rated 4200 kPa (R410A/R32)',
      Material: 'Forged Brass C37700',
      Pieces: '60 Pieces + Van Case',
    },
  },
  {
    sku: 'AAP-BRS-BALL-58',
    name: 'Refrigeration Isolation Ball Valve 5/8" ODS with Access Port',
    slug: 'refrigeration-ball-valve-5-8-ods',
    category: 'refrigeration-brassware',
    brand: 'Castel',
    retailPrice: 68.0,
    tradePrice: 48.5,
    stock: 52,
    weightKg: 0.45,
    isBulky: false,
    isFeatured: false,
    arcRequired: false,
    warranty: '12 Months',
    image: '/images/brassware.jpg',
    description:
      'Bi-directional full-port forged brass ball valve with Schrader service port and PTFE seals compatible with R32, R410A, and R404A.',
    specs: {
      Size: '5/8" (15.88 mm) ODS',
      'Max Pressure': '45 Bar',
      Temp: '-40 °C to +130 °C',
      'Access Port': '1/4" SAE Schrader',
    },
  },
  {
    sku: 'AAP-CTL-CONT-40A',
    name: 'Definite Purpose Contactor 40A 3-Pole 24V AC Coil',
    slug: 'definite-purpose-contactor-40a-3-pole',
    category: 'controls-sensors',
    brand: 'Schneider-Spec',
    retailPrice: 54.0,
    tradePrice: 36.9,
    stock: 93,
    weightKg: 0.55,
    isBulky: false,
    isFeatured: false,
    arcRequired: false,
    voltage: '24V AC Coil / 600V Contacts',
    warranty: '12 Months',
    image: '/images/controls.jpg',
    description:
      'Heavy-duty silver-cadmium oxide contacts with enclosed arc shield and quick-connect lugs for commercial HVAC switchboards.',
    specs: {
      Amperage: '40A FLA / 50A RES',
      Poles: '3-Pole',
      Coil: '24V AC 50/60Hz',
      Mounting: 'DIN / Base Plate',
    },
  },
  {
    sku: 'AAP-CTL-STAT-PRO',
    name: 'Commercial Programmable 7-Day Heat/Cool Thermostat (24V)',
    slug: 'commercial-7-day-thermostat-24v',
    category: 'controls-sensors',
    brand: 'Honeywell-Spec',
    retailPrice: 179.0,
    tradePrice: 132.0,
    stock: 22,
    weightKg: 0.35,
    isBulky: false,
    isFeatured: false,
    arcRequired: false,
    voltage: '24V AC',
    warranty: '24 Months',
    image: '/images/controls.jpg',
    description:
      'Backlit digital thermostat supporting 2H/2C multi-stage commercial packaged systems with keypad lockout and remote NTC sensor input.',
    specs: {
      Stages: 'Up to 2 Heat / 2 Cool',
      Schedule: '7-Day / 4 Periods',
      Power: '24V AC Hardwired',
      Lockout: 'PIN Trade Lockout',
    },
  },
];

async function runSeed() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Seed] Could not connect to local MongoDB at 127.0.0.1:27017. Please start MongoDB and re-run.');
    process.exit(1);
  }

  let admin = await User.findOne({ email: 'admin@advancedairparts.com.au' });
  if (!admin) {
    admin = await User.create({
      name: 'Guildford Admin',
      username: 'guildford admin',
      email: 'admin@advancedairparts.com.au',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
      phone: '(02) 9632 0000',
      company: 'Advanced Air Parts Pty Ltd',
      abn: '48 612 345 789',
      dateOfBirth: new Date('1990-01-15'),
      acceptedGuidelines: true,
      guidelinesAcceptedAt: new Date(),
      role: 'admin',
      isTradeApproved: true,
    });
    console.log('[Seed] Created admin user: admin@advancedairparts.com.au');
  }

  let trader = await User.findOne({ email: 'liam@wshvac.com.au' });
  if (!trader) {
    trader = await User.create({
      name: 'Liam Carter',
      username: 'liam carter',
      email: 'liam@wshvac.com.au',
      password: process.env.SEED_TRADE_PASSWORD || 'Trade@123',
      phone: '0412 345 678',
      company: 'Western Sydney HVAC Pty Ltd',
      abn: '51 824 753 556',
      arcLicence: 'AU49218',
      dateOfBirth: new Date('1994-06-20'),
      acceptedGuidelines: true,
      guidelinesAcceptedAt: new Date(),
      role: 'trade',
      isTradeApproved: true,
      isTradeRequest: true,
    });
    console.log('[Seed] Created trade user: liam@wshvac.com.au');
  }

  const pendingEmail = 'orders@parraair.com.au';
  const pendingExists = await User.findOne({ email: pendingEmail });
  if (!pendingExists) {
    await User.create({
      name: 'Priya Nair',
      username: 'priya nair',
      email: pendingEmail,
      password: process.env.SEED_TRADE_PASSWORD || 'Trade@123',
      phone: '0421 887 332',
      company: 'Parramatta Air Systems',
      abn: '64 118 442 901',
      arcLicence: 'AU51804',
      dateOfBirth: new Date('1996-03-11'),
      acceptedGuidelines: true,
      guidelinesAcceptedAt: new Date(),
      role: 'customer',
      isTradeApproved: false,
      isTradeRequest: true,
    });
    console.log('[Seed] Created pending trade account: orders@parraair.com.au');
  }

  for (const prod of SEED_PRODUCTS) {
    await Product.findOneAndUpdate({ sku: prod.sku }, prod, {
      upsert: true,
      returnDocument: 'after',
      setDefaultsOnInsert: true,
    });
  }
  console.log(`[Seed] Upserted ${SEED_PRODUCTS.length} HVAC spare parts with local studio images.`);

  const existingOrder = await Order.findOne({ orderNumber: 'AV-2026-1042' });
  if (!existingOrder) {
    await Order.create({
      orderNumber: 'AV-2026-1042',
      user: trader._id,
      customerName: 'Western Sydney HVAC Pty Ltd',
      email: trader.email,
      phone: trader.phone,
      poNumber: 'JOB-WS-441',
      items: [
        { sku: 'AAP-CMP-ZR48KCE', name: 'Copeland Scroll Compressor ZR48KCE', qty: 1, price: 985.0 },
        { sku: 'AAP-MTR-ECM550', name: 'Universal ECM Condenser Fan Motor', qty: 1, price: 274.0 },
      ],
      shippingAddress: {
        street: '18 Parramatta Rd',
        suburb: 'Auburn',
        state: 'NSW',
        postcode: '2144',
      },
      shippingMethodId: 'startrack_road',
      carrier: 'StarTrack',
      trackingNumber: 'ST884920192AU',
      subtotal: 1259.0,
      shippingCost: 0,
      gst: 125.9,
      total: 1384.9,
      status: 'dispatched',
    });
    console.log('[Seed] Created sample order AV-2026-1042.');
  }

  console.log('\n[Seed] Complete! Login with email OR full name:');
  console.log('  Admin -> admin@advancedairparts.com.au (or "Guildford Admin") / Admin@123');
  console.log('  Trade -> liam@wshvac.com.au (or "Liam Carter") / Trade@123');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('[Seed] Failed:', err.message);
  process.exit(1);
});
