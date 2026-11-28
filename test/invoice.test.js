var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

test('invoice matches the billed order total and HSN GST breakdown', function () {
  var order = {
    id: 1004,
    items: [{ id: 5, name: 'Cold-Pressed Groundnut Oil 5L', hsn: '1508', price: 1120, qty: 2 }],
    coupon: 'SAVE10',
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    total: 2194.5
  };
  var figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, order.subtotal);
  assert.equal(figures.discount, order.discount);
  assert.equal(figures.tax, order.tax);
  assert.equal(figures.cgst, 52.25);
  assert.equal(figures.sgst, 52.25);
  assert.equal(figures.total, order.total);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 104.5);
  assert.equal(figures.rows[0].lineDiscount, 150);
  assert.equal(figures.rows[0].taxable, 2090);

  var html = invoice.render(order);
  assert.match(html, /Gross: .*2240\.00/);
  assert.match(html, /Discount: -.*150\.00/);
  assert.match(html, /Taxable: .*2090\.00/);
});

test('invoice uses the same HSN slab and totals as order pricing', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 100, qty: 2 }];
  var priced = pricing.computeTotals(items, '');
  var order = {
    id: 1,
    items: items,
    coupon: '',
    subtotal: priced.subtotal,
    discount: priced.discount,
    tax: priced.tax,
    total: priced.total
  };
  var figures = invoice.computeInvoiceFigures(order);

  assert.equal(priced.tax, 10);
  assert.equal(priced.total, 210);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.tax, priced.tax);
  assert.equal(figures.total, priced.total);
  assert.doesNotMatch(invoice.render(order), /Invoice computed total/);
});

test('invoice uses the same coupon discount and discounted taxable amount as order pricing', function () {
  var items = [{ id: 2, name: 'Tea', hsn: '0902', price: 100, qty: 2 }];
  var priced = pricing.computeTotals(items, 'WELCOME');
  var order = {
    id: 2,
    items: items,
    coupon: 'WELCOME',
    subtotal: priced.subtotal,
    discount: priced.discount,
    tax: priced.tax,
    total: priced.total
  };
  var figures = invoice.computeInvoiceFigures(order);

  assert.deepEqual(
    { subtotal: priced.subtotal, discount: priced.discount, tax: priced.tax, total: priced.total },
    { subtotal: 200, discount: 10, tax: 34.2, total: 224.2 }
  );
  assert.deepEqual(
    { subtotal: figures.subtotal, discount: figures.discount, tax: figures.tax, total: figures.total },
    { subtotal: 200, discount: 10, tax: 34.2, total: 224.2 }
  );
  assert.equal(figures.tax, order.tax);
  assert.doesNotMatch(invoice.render(order), /Invoice computed total/);
});

test('invoice resolves a decimal gstRate consistently with order pricing', function () {
  var order = {
    id: 3,
    items: [{ name: 'Ghee', price: 100, qty: 1, gstRate: 0.12 }],
    coupon: '',
    total: 112
  };
  var figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.rows[0].gstPercent, 12);
  assert.equal(figures.tax, 12);
  assert.equal(figures.total, 112);
});
