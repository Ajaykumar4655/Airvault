require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const BACKUP_ROOT = path.join(__dirname, '..', 'backups');

async function runBackup() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Backup] Could not connect to MongoDB. Backup aborted.');
    process.exit(1);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = path.join(BACKUP_ROOT, `airvault-${stamp}`);
  fs.mkdirSync(outDir, { recursive: true });

  // Never export password hashes in plain backup snapshots unless encrypted
  const [users, products, orders] = await Promise.all([
    User.find().select('-password').lean(),
    Product.find().lean(),
    Order.find().lean(),
  ]);

  fs.writeFileSync(path.join(outDir, 'users.json'), JSON.stringify(users, null, 2));
  fs.writeFileSync(path.join(outDir, 'products.json'), JSON.stringify(products, null, 2));
  fs.writeFileSync(path.join(outDir, 'orders.json'), JSON.stringify(orders, null, 2));

  console.log(`[Backup] Saved snapshot to ${outDir}`);
  console.log(`  users=${users.length}, products=${products.length}, orders=${orders.length}`);
  await mongoose.disconnect();
}

runBackup().catch((err) => {
  console.error('[Backup] Failed:', err.message);
  process.exit(1);
});
