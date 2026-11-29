const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, sku, hsn, price, qty, gstRate) {
  return { id, name, sku, hsn, price, qty, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 mixed 18% and 5% items without coupon',
    items: [
      line(8, 'Assam CTC Masala Chai 250g', 'BEV-001', '0902', 140, 2, 18),
      line(2, 'Unpolished Toor Dal 1kg', 'GRN-002', '0713', 165, 2, 5)
    ],
    coupon: '',
    invoiceExpected: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9, gst: [18, 5], lineTax: [50.4, 16.5] },
    pricingExpected: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1002 SAVE10 applies checkout discount before 5% GST',
    items: [
      line(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', '1006', 640, 1, 5),
      line(4, 'Cold-Pressed Sunflower Oil 1L', 'OIL-001', '1512', 190, 2, 5)
    ],
    coupon: 'SAVE10',
    invoiceExpected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, gst: [5, 5], lineTax: [28.8, 17.1] },
    pricingExpected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1004 SAVE10 on ₹2,240 uses the ₹150 cap before GST',
    items: [
      line(5, 'Cold-Pressed Groundnut Oil 5L', 'OIL-002', '1508', 1120, 2, 5)
    ],
    coupon: 'SAVE10',
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, gst: [5], lineTax: [104.5] },
    pricingExpected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 all 18% items without coupon',
    items: [
      line(8, 'Assam CTC Masala Chai 250g', 'BEV-001', '0902', 140, 1, 18),
      line(12, 'Kokum Sherbet Concentrate 750ml', 'BEV-003', '2106', 180, 2, 18)
    ],
    coupon: '',
    invoiceExpected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, gst: [18, 18], lineTax: [25.2, 64.8] },
    pricingExpected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const order = { items: scenario.items, coupon: scenario.coupon };
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const pricingFigures = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total,
        gst: invoiceFigures.rows.map(row => row.gstPercent),
        lineTax: invoiceFigures.rows.map(row => row.lineTax)
      },
      scenario.invoiceExpected
    );
    assert.deepEqual(
      {
        subtotal: pricingFigures.subtotal,
        discount: pricingFigures.discount,
        tax: pricingFigures.tax,
        cgst: pricingFigures.cgst,
        sgst: pricingFigures.sgst,
        total: pricingFigures.total
      },
      scenario.pricingExpected
    );
  });
}

test('invoice matches checkout for capped SAVE10 after-tax GST calculation', () => {
  const items = [line(5, 'Cold-Pressed Groundnut Oil 5L', 'OIL-002', '1508', 1120, 2, 5)];
  const invoiceFigures = invoice.computeInvoiceFigures({ items, coupon: 'SAVE10' });
  const pricingFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total
    },
    {
      subtotal: pricingFigures.subtotal,
      discount: pricingFigures.discount,
      tax: pricingFigures.tax,
      cgst: pricingFigures.cgst,
      sgst: pricingFigures.sgst,
      total: pricingFigures.total
    }
  );
});
