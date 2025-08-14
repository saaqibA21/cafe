import mongoose from 'mongoose';
const MenuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  price: { type: Number, required: true },
  cost: { type: Number, required: true, default: 0 },
  taxRate: { type: Number, default: 0 },
  sku: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('MenuItem', MenuItemSchema);
