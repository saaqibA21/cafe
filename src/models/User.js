import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },          // e.g., "Admin"
  role: { type: String, enum: ['manager','cashier'], required: true },
  pinHash: { type: String, required: true }                       // bcrypt hash of 4–6 digit PIN
}, { timestamps: true });

export default mongoose.model('User', UserSchema);
