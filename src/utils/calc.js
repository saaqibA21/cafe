export function calcOrder(lines, discountAmount = 0, serviceCharge = 0) {
  const subTotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const taxable = Math.max(0, subTotal - discountAmount);
  const taxAmount = lines.reduce((s, l) => {
    const lineGross = l.qty * l.price;
    const lineRatio = subTotal ? lineGross / subTotal : 0;
    const lineDiscount = discountAmount * lineRatio;
    const lineTaxable = Math.max(0, lineGross - lineDiscount);
    return s + lineTaxable * (l.taxRate / 100);
  }, 0);
  const grandTotal = taxable + taxAmount + serviceCharge;
  const cogs = lines.reduce((s, l) => s + l.qty * l.cost, 0);
  const revenueExTax = taxable;
  const profit = revenueExTax - cogs;
  return { subTotal, taxAmount, grandTotal, cogs, profit };
}
