import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = express.Router();

/**
 * TEMP: POST /api/seed-user
 * Body: { name: string, role: "manager" | "cashier", pin: string | number }
 * Upserts (create/update) a user with a bcrypt-hashed PIN.
 * RETURN: { ok: true, user: { name, role } }
 *
 * SECURITY: This route should only be enabled temporarily via ALLOW_SEED=1
 */
router.post('/seed-user', async (req, res) => {
  try {
    const { name, role, pin } = req.body || {};
    if (!name || !role || !pin) {
      return res.status(400).json({ error: 'name, role, pin are required' });
    }
    if (!['manager', 'cashier'].includes(role)) {
      return res.status(400).json({ error: 'role must be "manager" or "cashier"' });
    }

    const pinHash = await bcrypt.hash(String(pin), 10);
    await User.updateOne(
      { name },
      { $set: { role, pinHash } },
      { upsert: true }
    );

    return res.json({ ok: true, user: { name, role } });
  } catch (e) {
    console.error('seed-user error:', e);
    return res.status(500).json({ error: 'seed-user failed' });
  }
});

export default router;
