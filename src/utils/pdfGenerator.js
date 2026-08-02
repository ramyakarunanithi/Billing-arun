import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import dayjs from 'dayjs';

// ---------------------------------------------------------------------
// A4 invoice PDF, built in millimetres for pixel-perfect, predictable
// alignment (A4 = 210 x 297mm). Palette mirrors the app's "field ledger"
// theme (deep emerald + harvest gold), with a simulated gradient header,
// a decorative diagonal pattern, and a payment-progress bar so the PDF
// reads as a genuinely designed document rather than a plain table dump.
//
// IMPORTANT — currency glyph fix:
// jsPDF's built-in Helvetica font has no ₹ (U+20B9) glyph, so
// Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
// output renders as garbled superscript characters ("¹2,000.00") in the
// exported PDF even though it looks correct on screen. The fix used here
// is to format PDF amounts with an explicit "Rs." prefix instead of the
// ₹ symbol — every amount in this file goes through `money()` below,
// never the app's screen-only formatCurrency().
// ---------------------------------------------------------------------

const money = (n) => `Rs. ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;

const COLORS = {
  deep: [14, 59, 44],
  deepMid: [17, 82, 60],
  deepSoft: [21, 122, 86],
  bright: [31, 174, 124],
  ink: [13, 31, 23],
  muted: [108, 120, 112],
  gold: [198, 145, 46],
  goldDark: [156, 112, 30],
  line: [227, 231, 225],
  paleGreen: [230, 243, 236],
  paleGold: [250, 240, 220],
  white: [255, 255, 255],
  trackBg: [236, 238, 233],
};

export const generateInvoicePDF = (bill, settings) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  doc.setFont('helvetica', 'normal');

  // ---------- Outer hairline border (premium letterhead feel) -------------
  doc.setDrawColor(...COLORS.line);
  doc.setLineWidth(0.25);
  doc.rect(6, 6, PAGE_W - 12, PAGE_H - 12);

  // ---------- Header band (simulated gradient, deep -> mid -> bright) -----
  const headerH = 36;
  const bandCount = 24;
  for (let i = 0; i < bandCount; i++) {
    const t = i / (bandCount - 1);
    const r = lerp(COLORS.deep[0], COLORS.bright[0], t * 0.55);
    const g = lerp(COLORS.deep[1], COLORS.bright[1], t * 0.55);
    const b = lerp(COLORS.deep[2], COLORS.bright[2], t * 0.55);
    doc.setFillColor(r, g, b);
    doc.rect(6 + (i * (PAGE_W - 12)) / bandCount, 6, (PAGE_W - 12) / bandCount + 0.5, headerH, 'F');
  }
  // subtle diagonal texture over the gradient, echoing the app's hero banner
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.15);
  for (let x = -headerH; x < PAGE_W; x += 7) {
    doc.line(6 + x, 6, 6 + x + headerH, 6 + headerH);
  }
  // clip overflow of the diagonal lines by repainting outside the header rect
  doc.setFillColor(...COLORS.white);
  doc.rect(0, 0, PAGE_W, 6, 'F');
  doc.rect(0, 6 + headerH, PAGE_W, PAGE_H, 'F');
  doc.rect(0, 6, 6, headerH, 'F');
  doc.rect(PAGE_W - 6, 6, 6, headerH, 'F');
  // (re-draw the border + gradient edge cleanly)
  doc.setDrawColor(...COLORS.line);
  doc.rect(6, 6, PAGE_W - 12, PAGE_H - 12);

  // gold underline accent
  doc.setFillColor(...COLORS.gold);
  doc.rect(6, 6 + headerH, PAGE_W - 12, 1.2, 'F');

  let logoW = 0;
  if (settings.logo) {
    try {
      const dims = getImageDims(settings.logo);
      const boxSize = 16;
      const ratio = dims ? Math.min(boxSize / dims.w, boxSize / dims.h) : 1;
      const w = dims ? dims.w * ratio : boxSize;
      const h = dims ? dims.h * ratio : boxSize;
      doc.addImage(settings.logo, MARGIN, 6 + (headerH - h) / 2, w, h, undefined, 'FAST');
      logoW = boxSize + 5;
    } catch (e) {
      /* skip unreadable logo data */
    }
  }

  doc.setTextColor(...COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(settings.businessName || 'Arun Agriculture Services', MARGIN + logoW, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(220, 231, 224);
  const addressLines = doc.splitTextToSize(settings.address || '', PAGE_W - MARGIN - logoW - 62);
  doc.text(addressLines, MARGIN + logoW, 21.5);
  doc.text(`Mobile: ${settings.mobile || '-'}`, MARGIN + logoW, 21.5 + addressLines.length * 3.8 + 2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...COLORS.white);
  doc.text('INVOICE', PAGE_W - MARGIN, 17, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(220, 231, 224);
  doc.text(bill.billNumber, PAGE_W - MARGIN, 23, { align: 'right' });
  doc.text(dayjs(bill.billDate).format('DD MMM YYYY'), PAGE_W - MARGIN, 27.5, { align: 'right' });

  // ---------- Bill To / Status pill row -------------------------------------
  let y = 6 + headerH + 15;
  doc.setTextColor(...COLORS.muted);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('BILL TO', MARGIN, y);

  const isDue = bill.balance > 0;
  const pillLabel = isDue ? 'BALANCE DUE' : 'PAID IN FULL';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  const pillTextW = doc.getTextWidth(pillLabel);
  const pillW = pillTextW + 9;
  const pillH = 6.8;
  const pillX = PAGE_W - MARGIN - pillW;
  doc.setFillColor(...(isDue ? COLORS.paleGold : COLORS.paleGreen));
  doc.roundedRect(pillX, y - 5.2, pillW, pillH, 2.2, 2.2, 'F');
  doc.setDrawColor(...(isDue ? COLORS.gold : COLORS.deepSoft));
  doc.setLineWidth(0.25);
  doc.roundedRect(pillX, y - 5.2, pillW, pillH, 2.2, 2.2, 'S');
  doc.setTextColor(...(isDue ? COLORS.goldDark : COLORS.deepSoft));
  doc.text(pillLabel, pillX + pillW / 2, y - 0.6, { align: 'center' });

  y += 7;
  doc.setTextColor(...COLORS.ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text(bill.customerName, MARGIN, y);

  y += 5.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text(`Mobile: ${bill.mobile}`, MARGIN, y);
  y += 5;
  doc.text(`Village: ${bill.village}`, MARGIN, y);

  // ---------- Work details table --------------------------------------------
  autoTable(doc, {
    startY: y + 8,
    margin: { left: MARGIN, right: MARGIN },
    tableWidth: CONTENT_W,
    head: [['Description', 'Machine', 'Crop', 'Acres', 'Rate/Acre', 'Amount']],
    body: [[
      'Naduvu (Paddy Planting) Work',
      bill.machineType,
      bill.cropType,
      Number(bill.acres).toFixed(2),
      money(bill.ratePerAcre),
      money(bill.subtotal),
    ]],
    theme: 'grid',
    headStyles: {
      fillColor: COLORS.deepMid,
      textColor: 255,
      fontSize: 8,
      fontStyle: 'bold',
      halign: 'left',
      cellPadding: { top: 4, bottom: 4, left: 3.5, right: 3.5 },
    },
    bodyStyles: {
      fontSize: 8.7,
      textColor: COLORS.ink,
      cellPadding: { top: 4.5, bottom: 4.5, left: 3.5, right: 3.5 },
      lineColor: COLORS.line,
      lineWidth: 0.15,
    },
    alternateRowStyles: { fillColor: [250, 251, 249] },
    columnStyles: {
      0: { cellWidth: CONTENT_W * 0.27 },
      1: { cellWidth: CONTENT_W * 0.23 },
      2: { cellWidth: CONTENT_W * 0.12 },
      3: { cellWidth: CONTENT_W * 0.1, halign: 'right' },
      4: { cellWidth: CONTENT_W * 0.14, halign: 'right' },
      5: { cellWidth: CONTENT_W * 0.14, halign: 'right', fontStyle: 'bold' },
    },
  });

  // ---------- Payment progress bar ("graph") --------------------------------
  let py = doc.lastAutoTable.finalY + 12;
  const paidRatio = bill.grandTotal > 0 ? Math.min(1, Math.max(0, bill.advancePaid / bill.grandTotal)) : 0;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...COLORS.muted);
  doc.text('PAYMENT PROGRESS', MARGIN, py);
  doc.setFont('helvetica', 'normal');
  doc.text(`${Math.round(paidRatio * 100)}% paid`, PAGE_W - MARGIN, py, { align: 'right' });

  py += 3;
  const barH = 4.5;
  doc.setFillColor(...COLORS.trackBg);
  doc.roundedRect(MARGIN, py, CONTENT_W, barH, 2.2, 2.2, 'F');
  if (paidRatio > 0) {
    const fillW = Math.max(paidRatio * CONTENT_W, barH); // keep rounded cap visible
    doc.setFillColor(...COLORS.bright);
    doc.roundedRect(MARGIN, py, Math.min(fillW, CONTENT_W), barH, 2.2, 2.2, 'F');
  }
  py += barH + 4.5;

  doc.setFontSize(7.3);
  doc.setTextColor(...COLORS.deepSoft);
  doc.text(`Advance Paid: ${money(bill.advancePaid)}`, MARGIN, py);
  doc.setTextColor(...(isDue ? COLORS.goldDark : COLORS.deepSoft));
  doc.text(`Balance Due: ${money(bill.balance)}`, PAGE_W - MARGIN, py, { align: 'right' });

  // ---------- Totals summary (right-aligned box) -----------------------------
  const summaryW = 82;
  const summaryX = PAGE_W - MARGIN - summaryW;
  let sy = py + 11;

  const summaryRows = [
    ['Subtotal', money(bill.subtotal)],
    ['Extra Charges', `+ ${money(bill.extraCharges)}`],
    ['Discount', `- ${money(bill.discount)}`],
  ];

  doc.setFontSize(9);
  summaryRows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.muted);
    doc.text(label, summaryX, sy);
    doc.setTextColor(...COLORS.ink);
    doc.text(value, PAGE_W - MARGIN, sy, { align: 'right' });
    sy += 6;
  });

  doc.setDrawColor(...COLORS.line);
  doc.line(summaryX, sy - 2, PAGE_W - MARGIN, sy - 2);
  sy += 2.5;

  // Grand total callout band
  doc.setFillColor(...COLORS.paleGreen);
  doc.roundedRect(summaryX - 4, sy - 5.3, summaryW + 4, 9.5, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.deepSoft);
  doc.text('Grand Total', summaryX, sy);
  doc.text(money(bill.grandTotal), PAGE_W - MARGIN, sy, { align: 'right' });
  sy += 10.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.muted);
  doc.text('Advance Paid', summaryX, sy);
  doc.setTextColor(...COLORS.ink);
  doc.text(`- ${money(bill.advancePaid)}`, PAGE_W - MARGIN, sy, { align: 'right' });
  sy += 6.5;

  doc.setDrawColor(...COLORS.line);
  doc.line(summaryX, sy - 2, PAGE_W - MARGIN, sy - 2);
  sy += 3;

  // Balance due callout — bold, colored by status
  doc.setFillColor(...(isDue ? COLORS.paleGold : COLORS.paleGreen));
  doc.roundedRect(summaryX - 4, sy - 6, summaryW + 4, 11, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(...(isDue ? COLORS.goldDark : COLORS.deepSoft));
  doc.text('Balance Due', summaryX, sy);
  doc.text(money(bill.balance), PAGE_W - MARGIN, sy, { align: 'right' });

  // ---------- Footer (pinned to bottom of the page) -----------------------
  const footerY = PAGE_H - 20;
  doc.setDrawColor(...COLORS.line);
  doc.setLineWidth(0.2);
  doc.line(MARGIN, footerY - 7, PAGE_W - MARGIN, footerY - 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.deepSoft);
  doc.text(settings.businessName || 'Arun Agriculture Services', MARGIN, footerY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...COLORS.muted);
  doc.text('Thank you for choosing our Naduvu Machine service for your paddy planting work.', MARGIN, footerY + 4.5);
  doc.text('This is a computer-generated invoice and does not require a signature.', MARGIN, footerY + 8.5);

  doc.setFontSize(7.6);
  doc.text(`Generated ${dayjs().format('DD MMM YYYY, hh:mm A')}`, PAGE_W - MARGIN, footerY, { align: 'right' });
  doc.text('Page 1 of 1', PAGE_W - MARGIN, footerY + 4.5, { align: 'right' });

  doc.save(`${bill.billNumber}.pdf`);
};

const lerp = (a, b, t) => Math.round(a + (b - a) * t);

// Reads the natural pixel dimensions of a base64 PNG synchronously by
// parsing the IHDR chunk header bytes directly (no async Image load needed,
// keeps generateInvoicePDF fully synchronous).
function getImageDims(dataUrl) {
  try {
    const base64 = dataUrl.split(',')[1];
    const binary = atob(base64);
    if (dataUrl.includes('image/png')) {
      const w = (binary.charCodeAt(16) << 24) | (binary.charCodeAt(17) << 16) | (binary.charCodeAt(18) << 8) | binary.charCodeAt(19);
      const h = (binary.charCodeAt(20) << 24) | (binary.charCodeAt(21) << 16) | (binary.charCodeAt(22) << 8) | binary.charCodeAt(23);
      if (w > 0 && h > 0) return { w, h };
    }
    return { w: 1, h: 1 };
  } catch (e) {
    return null;
  }
}
