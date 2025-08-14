import 'dotenv/config';
import mongoose from 'mongoose';
import Category from './models/Category.js';
import MenuItem from '../models/MenuItem.js';

async function main() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'restaurant_pos' });
  console.log('Connected, seeding...');

  await Category.deleteMany({});
  await MenuItem.deleteMany({});

  const cats = await Category.insertMany([
    { name: 'Pizzas', sort: 1 },
    { name: 'Burgers', sort: 2 },
    { name: 'Beverages', sort: 3 }
  ]);

  const byName = (n) => cats.find(c=>c.name===n)._id;

  await MenuItem.insertMany([
    { name: 'Margherita',  categoryId: byName('Pizzas'),  price: 199, cost: 90,  taxRate: 5 },
    { name: 'Farmhouse',   categoryId: byName('Pizzas'),  price: 299, cost: 135, taxRate: 5 },
    { name: 'Veg Burger',  categoryId: byName('Burgers'), price: 149, cost: 60,  taxRate: 5 },
    { name: 'Paneer Burger',categoryId:byName('Burgers'), price: 169, cost: 70,  taxRate: 5 },
    { name: 'Lemon Soda',  categoryId: byName('Beverages'), price: 59, cost: 15, taxRate: 5 }
  ]);

  console.log('Seeded.'); 
  process.exit(0);
}

main().catch(e=>{ console.error(e); process.exit(1); });
