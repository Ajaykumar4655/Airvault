const express = require('express');
const router = express.Router();
const { calculateShippingQuote, SHIPPING_OPTIONS } = require('../services/shippingService');

router.get('/methods', (req, res) => {
  res.json({ success: true, methods: SHIPPING_OPTIONS });
});

router.post('/quote', (req, res) => {
  const { methodId, weightKg, subtotal } = req.body;
  const quote = calculateShippingQuote({ methodId, weightKg, subtotal });
  res.json({ success: true, quote });
});

router.get('/track/:trackingNumber', (req, res) => {
  const { trackingNumber } = req.params;
  const carrier = trackingNumber.startsWith('ST')
    ? 'StarTrack'
    : trackingNumber.startsWith('AP')
    ? 'Australia Post'
    : 'Counter Pickup';

  res.json({
    success: true,
    trackingNumber,
    carrier,
    status: 'In Transit — Departed Guildford NSW Facility',
    events: [
      {
        location: 'Guildford NSW 2161',
        description: 'Manifest received & parcel scanned for dispatch',
        timestamp: new Date().toISOString(),
      },
    ],
  });
});

module.exports = router;
