import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'restaurant_pos' });
  async function upsert(name, role, pin) {
    const pinHash = await bcrypt.hash(String(pin), 10);
    await User.updateOne({ name }, { $set: { role, pinHash } }, { upsert: true });
    console.log(`Upserted: ${name} (${role}) PIN:${pin}`);
  }
  await upsert('Admin', 'manager', 1234);
  await upsert('Cashier', 'cashier', 0);
  process.exit(0);
}
seed().catch(e => { console.error(e); process.exit(1); });
