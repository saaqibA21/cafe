import mongoose from 'mongoose';
const OrderItemSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: String,
  qty: Number,
  price: Number,
  cost: Number,
  taxRate: Number,
  notes: String
}, { _id: false });

const PaymentSchema = new mongoose.Schema({
  method: { type: String, enum: ['CASH','CARD','UPI','OTHER'], required: true },
  amount: Number,
  reference: String
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  orderNo: { type: String, unique: true },
  items: [OrderItemSchema],
  subTotal: Number,
  discountAmount: { type: Number, default: 0 },
  taxAmount: Number,
  serviceCharge: { type: Number, default: 0 },
  grandTotal: Number,
  payments: [PaymentSchema],
  status: { type: String, enum: ['OPEN','PAID','VOID'], default: 'PAID' },
  outlet: { type: String, default: 'Main' },
  tableNo: String,
  cashierId: String
}, { timestamps: true });

export default mongoose.model('Order', OrderSchema);
