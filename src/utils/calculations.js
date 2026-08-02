export const toNumber = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Core billing formula used everywhere in the app.
 * Subtotal   = Acres x Rate
 * GrandTotal = Subtotal + ExtraCharges - Discount
 * Balance    = GrandTotal - AdvancePaid
 */
export const computeBillTotals = ({
  acres = 0,
  ratePerAcre = 0,
  extraCharges = 0,
  discount = 0,
  advancePaid = 0,
}) => {
  const subtotal = toNumber(acres) * toNumber(ratePerAcre);
  const grandTotal = subtotal + toNumber(extraCharges) - toNumber(discount);
  const balance = grandTotal - toNumber(advancePaid);
  return {
    subtotal: round2(subtotal),
    grandTotal: round2(grandTotal),
    balance: round2(balance),
  };
};

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(toNumber(n));

export const formatAcres = (n) => `${toNumber(n).toFixed(2)} ac`;

export const generateBillNumber = (existingCount) => {
  const year = new Date().getFullYear();
  const seq = String(existingCount + 1).padStart(4, '0');
  return `AABS-${year}-${seq}`;
};
