import Counter from '../models/Counter.js';

export async function nextOrderNo() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth()+1).padStart(2,'0');
  const dd = String(today.getDate()).padStart(2,'0');
  const key = `R-${yyyy}-${mm}-${dd}`;
  const doc = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );
  const n = String(doc.seq).padStart(4,'0');
  return `${key}-${n}`;
}
