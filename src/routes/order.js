import express from 'express';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import { calcOrder } from '../utils/calc.js';
import { nextOrderNo } from '../utils/orderNo.js';

const router = express.Router();

router.post('/orders', async (req, res, next) => {
  try {
    const { items, discountAmount = 0, serviceCharge = 0, payments = [], outlet, tableNo, cashierId } = req.body;
    if (!items?.length) return res.status(400).json({ error: 'No items' });

    const ids = items.map(x => x.itemId);
    const dbItems = await MenuItem.find({ _id: { $in: ids } });

    const lines = items.map(x => {
      const m = dbItems.find(d => String(d._id) === String(x.itemId));
      if (!m) throw new Error('Menu item missing');
      return {
        itemId: m._id,
        name: m.name,
        qty: x.qty,
        price: m.price,
        cost: m.cost,
        taxRate: m.taxRate,
        notes: x.notes || ''
      };
    });

    const { subTotal, taxAmount, grandTotal, cogs, profit } = calcOrder(lines, discountAmount, serviceCharge);

    const order = await Order.create({
      orderNo: await nextOrderNo(),
      items: lines,
      subTotal, taxAmount, grandTotal,
      discountAmount, serviceCharge,
      payments, outlet, tableNo, cashierId,
      status: 'PAID'
    });

    res.json({ order, metrics: { cogs, profit } });
  } catch (e) { next(e); }
});

export default router;
