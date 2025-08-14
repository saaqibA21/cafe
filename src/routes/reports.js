import express from 'express';
import Order from '../models/Order.js';
import { auth, requireRole } from '../middleware/auth.js';
const router = express.Router();

router.get('/reports/snapshot', auth, requireRole('manager'), async (req, res, next) => {
  try {
    const TZ = process.env.REPORTS_TZ || 'UTC';

    // --- TODAY ---
    const [todayAgg] = await Order.aggregate([
      { $match: { status: 'PAID' } },
      {
        $match: {
          $expr: {
            $eq: [
              { $dateTrunc: { date: '$createdAt', unit: 'day', timezone: TZ } },
              { $dateTrunc: { date: '$$NOW',     unit: 'day', timezone: TZ } }
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          sales:  { $sum: { $ifNull: ['$subTotal', 0] } }, // ex-tax revenue
          orders: { $sum: 1 },
          profit: { $sum: { $ifNull: ['$profit', 0] } },
          tax:    { $sum: { $ifNull: ['$taxAmount', 0] } },
        }
      }
    ]);

    // --- MONTH (first day of this month -> today) ---
    const [monthAgg] = await Order.aggregate([
      { $match: { status: 'PAID' } },
      {
        $match: {
          $expr: {
            $eq: [
              { $dateTrunc: { date: '$createdAt', unit: 'month', timezone: TZ } },
              { $dateTrunc: { date: '$$NOW',     unit: 'month', timezone: TZ } }
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          sales:  { $sum: { $ifNull: ['$subTotal', 0] } },
          orders: { $sum: 1 },
          profit: { $sum: { $ifNull: ['$profit', 0] } },
          tax:    { $sum: { $ifNull: ['$taxAmount', 0] } },
        }
      }
    ]);

    const toBucket = (x) => x ? ({
      sales: x.sales || 0,
      orders: x.orders || 0,
      profit: x.profit || 0,
      tax: x.tax || 0
    }) : ({ sales:0, orders:0, profit:0, tax:0 });

    res.json({
      today: toBucket(todayAgg),
      month: toBucket(monthAgg),
      timezone: TZ
    });
  } catch (e) {
    next(e);
  }
});



router.get('/reports/daily', async (req, res) => {
  const { from, to } = req.query;
  const match = { status: 'PAID' };
  if (from || to) match.createdAt = {};
  if (from) match.createdAt.$gte = new Date(from);
  if (to) match.createdAt.$lte = new Date(to);

  const rows = await Order.aggregate([
    { $match: match },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
      orders: { $sum: 1 },
      revenueExTax: { $sum: '$subTotal' },
      tax: { $sum: '$taxAmount' },
      discount: { $sum: '$discountAmount' },
      service: { $sum: '$serviceCharge' },
      grandTotal: { $sum: '$grandTotal' }
    }},
    { $sort: { _id: 1 } }
  ]);
  res.json(rows);
});

export default router;
