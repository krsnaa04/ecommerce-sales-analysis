const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const CSV_PATH = path.resolve(__dirname, '../../dataset/processed/superstore_cleaned.csv');

let records = [];

function loadDataset() {
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(`Cleaned dataset not found at ${CSV_PATH}. Run notebooks/data_cleaning.ipynb first.`);
  }
  const raw = fs.readFileSync(CSV_PATH, 'utf8');
  const parsed = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  records = parsed.map((r) => ({
    orderItemId: Number(r['Order Item ID']),
    orderId: r['Order ID'],
    orderDate: r['Order Date'].slice(0, 10),
    shipDate: r['Ship Date'].slice(0, 10),
    shipMode: r['Ship Mode'],
    customerId: r['Customer ID'],
    customerName: r['Customer Name'],
    segment: r['Segment'],
    country: r['Country'],
    city: r['City'],
    state: r['State'],
    postalCode: r['Postal Code'],
    region: r['Region'],
    regionalManager: r['Regional Manager'],
    productId: r['Product ID'],
    category: r['Category'],
    subCategory: r['Sub-Category'],
    productName: r['Product Name'],
    sales: Number(r['Sales']),
    quantity: Number(r['Quantity']),
    discount: Number(r['Discount']),
    profit: Number(r['Profit']),
    unitPrice: Number(r['Unit Price']),
    profitMargin: Number(r['Profit Margin']),
    orderYear: Number(r['Order Year']),
    orderMonth: Number(r['Order Month']),
    orderYearMonth: r['Order Year-Month'],
    orderQuarter: r['Order Quarter'],
    shippingDays: Number(r['Shipping Days']),
    discountBand: r['Discount Band'],
    isReturned: String(r['Is Returned']).toLowerCase() === 'true',
  }));
  console.log(`Loaded ${records.length} cleaned order line items from ${CSV_PATH}`);
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function filterRecords(query) {
  const { startDate, endDate, region, category, segment } = query;
  return records.filter((r) => {
    if (startDate && r.orderDate < startDate) return false;
    if (endDate && r.orderDate > endDate) return false;
    if (region && region !== 'All' && r.region !== region) return false;
    if (category && category !== 'All' && r.category !== category) return false;
    if (segment && segment !== 'All' && r.segment !== segment) return false;
    return true;
  });
}

function computeDashboard(filtered) {
  const orderIds = new Set();
  const returnedOrderIds = new Set();
  const customerIds = new Set();

  let totalRevenue = 0;
  let totalProfit = 0;
  let totalQuantity = 0;
  let lossLines = 0;
  let grossLoss = 0;

  const monthlyMap = new Map();
  const categoryMap = new Map();
  const subCatMap = new Map();
  const regionMap = new Map();
  const stateMap = new Map();
  const productMap = new Map();
  const customerMap = new Map();
  const segmentMap = new Map();
  const discountBandMap = new Map();

  for (const r of filtered) {
    orderIds.add(r.orderId);
    if (r.isReturned) returnedOrderIds.add(r.orderId);
    customerIds.add(r.customerId);

    totalRevenue += r.sales;
    totalProfit += r.profit;
    totalQuantity += r.quantity;
    if (r.profit < 0) {
      lossLines += 1;
      grossLoss += r.profit;
    }

    // Monthly
    if (!monthlyMap.has(r.orderYearMonth)) {
      monthlyMap.set(r.orderYearMonth, { yearMonth: r.orderYearMonth, revenue: 0, profit: 0, orders: new Set() });
    }
    const m = monthlyMap.get(r.orderYearMonth);
    m.revenue += r.sales;
    m.profit += r.profit;
    m.orders.add(r.orderId);

    // Category
    if (!categoryMap.has(r.category)) {
      categoryMap.set(r.category, { category: r.category, revenue: 0, profit: 0, quantity: 0, orders: new Set() });
    }
    const c = categoryMap.get(r.category);
    c.revenue += r.sales;
    c.profit += r.profit;
    c.quantity += r.quantity;
    c.orders.add(r.orderId);

    // Sub-Category
    const subKey = `${r.category}|${r.subCategory}`;
    if (!subCatMap.has(subKey)) {
      subCatMap.set(subKey, { category: r.category, subCategory: r.subCategory, revenue: 0, profit: 0, quantity: 0 });
    }
    const sc = subCatMap.get(subKey);
    sc.revenue += r.sales;
    sc.profit += r.profit;
    sc.quantity += r.quantity;

    // Region
    if (!regionMap.has(r.region)) {
      regionMap.set(r.region, { region: r.region, manager: r.regionalManager, revenue: 0, profit: 0, orders: new Set(), customers: new Set() });
    }
    const reg = regionMap.get(r.region);
    reg.revenue += r.sales;
    reg.profit += r.profit;
    reg.orders.add(r.orderId);
    reg.customers.add(r.customerId);

    // State
    const stKey = `${r.state}|${r.region}`;
    if (!stateMap.has(stKey)) {
      stateMap.set(stKey, { state: r.state, region: r.region, revenue: 0, profit: 0, orders: new Set() });
    }
    const st = stateMap.get(stKey);
    st.revenue += r.sales;
    st.profit += r.profit;
    st.orders.add(r.orderId);

    // Product
    const pKey = `${r.productName}|${r.category}|${r.subCategory}`;
    if (!productMap.has(pKey)) {
      productMap.set(pKey, {
        productName: r.productName,
        category: r.category,
        subCategory: r.subCategory,
        revenue: 0,
        profit: 0,
        quantity: 0,
        discountSum: 0,
        lines: 0,
      });
    }
    const pr = productMap.get(pKey);
    pr.revenue += r.sales;
    pr.profit += r.profit;
    pr.quantity += r.quantity;
    pr.discountSum += r.discount;
    pr.lines += 1;

    // Customer
    if (!customerMap.has(r.customerId)) {
      customerMap.set(r.customerId, {
        customerId: r.customerId,
        customerName: r.customerName,
        segment: r.segment,
        revenue: 0,
        profit: 0,
        quantity: 0,
        orders: new Set(),
      });
    }
    const cust = customerMap.get(r.customerId);
    cust.revenue += r.sales;
    cust.profit += r.profit;
    cust.quantity += r.quantity;
    cust.orders.add(r.orderId);

    // Segment
    if (!segmentMap.has(r.segment)) {
      segmentMap.set(r.segment, { segment: r.segment, revenue: 0, profit: 0, customers: new Set(), orders: new Set() });
    }
    const seg = segmentMap.get(r.segment);
    seg.revenue += r.sales;
    seg.profit += r.profit;
    seg.customers.add(r.customerId);
    seg.orders.add(r.orderId);

    // Discount Band
    if (!discountBandMap.has(r.discountBand)) {
      discountBandMap.set(r.discountBand, { band: r.discountBand, lines: 0, lossLines: 0, revenue: 0, profit: 0, discountSum: 0 });
    }
    const db = discountBandMap.get(r.discountBand);
    db.lines += 1;
    if (r.profit < 0) db.lossLines += 1;
    db.revenue += r.sales;
    db.profit += r.profit;
    db.discountSum += r.discount;
  }

  const totalOrders = orderIds.size;
  const totalCustomers = customerIds.size;
  const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const profitMarginPct = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const returnRatePct = totalOrders > 0 ? (returnedOrderIds.size / totalOrders) * 100 : 0;

  const monthlyTrend = Array.from(monthlyMap.values())
    .sort((a, b) => a.yearMonth.localeCompare(b.yearMonth))
    .map((m) => ({
      yearMonth: m.yearMonth,
      revenue: round2(m.revenue),
      profit: round2(m.profit),
      orders: m.orders.size,
      marginPct: m.revenue > 0 ? round2((m.profit / m.revenue) * 100) : 0,
    }));

  const categories = Array.from(categoryMap.values())
    .map((c) => ({
      category: c.category,
      revenue: round2(c.revenue),
      profit: round2(c.profit),
      quantity: c.quantity,
      orders: c.orders.size,
      marginPct: c.revenue > 0 ? round2((c.profit / c.revenue) * 100) : 0,
      revenueSharePct: totalRevenue > 0 ? round2((c.revenue / totalRevenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const subCategories = Array.from(subCatMap.values())
    .map((s) => ({
      category: s.category,
      subCategory: s.subCategory,
      revenue: round2(s.revenue),
      profit: round2(s.profit),
      quantity: s.quantity,
      marginPct: s.revenue > 0 ? round2((s.profit / s.revenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const regions = Array.from(regionMap.values())
    .map((reg) => ({
      region: reg.region,
      manager: reg.manager,
      revenue: round2(reg.revenue),
      profit: round2(reg.profit),
      orders: reg.orders.size,
      customers: reg.customers.size,
      marginPct: reg.revenue > 0 ? round2((reg.profit / reg.revenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const states = Array.from(stateMap.values())
    .map((s) => ({
      state: s.state,
      region: s.region,
      revenue: round2(s.revenue),
      profit: round2(s.profit),
      orders: s.orders.size,
      marginPct: s.revenue > 0 ? round2((s.profit / s.revenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const allProducts = Array.from(productMap.values()).map((p) => ({
    productName: p.productName,
    category: p.category,
    subCategory: p.subCategory,
    revenue: round2(p.revenue),
    profit: round2(p.profit),
    quantity: p.quantity,
    avgDiscountPct: round2((p.discountSum / p.lines) * 100),
    marginPct: p.revenue > 0 ? round2((p.profit / p.revenue) * 100) : 0,
  }));

  const topProductsByRevenue = [...allProducts].sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  const topProductsByProfit = [...allProducts].sort((a, b) => b.profit - a.profit).slice(0, 10);
  const topProductsByQuantity = [...allProducts].sort((a, b) => b.quantity - a.quantity).slice(0, 10);
  const lossMakingProducts = [...allProducts].filter((p) => p.profit < 0).sort((a, b) => a.profit - b.profit).slice(0, 15);

  const customersList = Array.from(customerMap.values()).map((c) => ({
    customerId: c.customerId,
    customerName: c.customerName,
    segment: c.segment,
    orders: c.orders.size,
    quantity: c.quantity,
    revenue: round2(c.revenue),
    profit: round2(c.profit),
    avgOrderValue: c.orders.size > 0 ? round2(c.revenue / c.orders.size) : 0,
  }));

  const repeatCustomers = customersList.filter((c) => c.orders > 1).length;
  const repeatCustomerPct = totalCustomers > 0 ? round2((repeatCustomers / totalCustomers) * 100) : 0;
  const avgRevenuePerCustomer = totalCustomers > 0 ? round2(totalRevenue / totalCustomers) : 0;

  // Frequency distribution
  const freqMap = new Map();
  for (const c of customersList) {
    freqMap.set(c.orders, (freqMap.get(c.orders) || 0) + 1);
  }
  const purchaseFrequency = Array.from(freqMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([ordersCount, customerCount]) => ({ ordersCount, customerCount }));

  const topCustomers = [...customersList].sort((a, b) => b.revenue - a.revenue).slice(0, 10);

  const segments = Array.from(segmentMap.values())
    .map((s) => ({
      segment: s.segment,
      revenue: round2(s.revenue),
      profit: round2(s.profit),
      customers: s.customers.size,
      orders: s.orders.size,
      marginPct: s.revenue > 0 ? round2((s.profit / s.revenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const bandOrder = ['No Discount (0%)', 'Low (1%-15%)', 'Medium (16%-30%)', 'High (>30%)'];
  const discountBands = bandOrder
    .filter((b) => discountBandMap.has(b))
    .map((b) => {
      const db = discountBandMap.get(b);
      return {
        band: db.band,
        lines: db.lines,
        lossLines: db.lossLines,
        lossRatePct: db.lines > 0 ? round2((db.lossLines / db.lines) * 100) : 0,
        avgDiscountPct: db.lines > 0 ? round2((db.discountSum / db.lines) * 100) : 0,
        revenue: round2(db.revenue),
        profit: round2(db.profit),
        marginPct: db.revenue > 0 ? round2((db.profit / db.revenue) * 100) : 0,
      };
    });

  return {
    kpis: {
      totalRevenue: round2(totalRevenue),
      totalProfit: round2(totalProfit),
      totalOrders,
      totalCustomers,
      totalQuantity,
      totalLineItems: filtered.length,
      averageOrderValue: round2(aov),
      profitMarginPct: round2(profitMarginPct),
      returnRatePct: round2(returnRatePct),
      returnedOrders: returnedOrderIds.size,
      repeatCustomers,
      repeatCustomerPct,
      avgRevenuePerCustomer,
      lossLines,
      lossRatePct: filtered.length > 0 ? round2((lossLines / filtered.length) * 100) : 0,
      grossLoss: round2(grossLoss),
    },
    monthlyTrend,
    categories,
    subCategories,
    regions,
    states,
    topProductsByRevenue,
    topProductsByProfit,
    topProductsByQuantity,
    lossMakingProducts,
    productsTable: [...allProducts].sort((a, b) => b.revenue - a.revenue),
    topCustomers,
    purchaseFrequency,
    segments,
    discountBands,
  };
}

loadDataset();

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', rowsLoaded: records.length });
});

app.get('/api/filters', (req, res) => {
  const dates = records.map((r) => r.orderDate).sort();
  res.json({
    minDate: dates[0],
    maxDate: dates[dates.length - 1],
    regions: Array.from(new Set(records.map((r) => r.region))).sort(),
    categories: Array.from(new Set(records.map((r) => r.category))).sort(),
    segments: Array.from(new Set(records.map((r) => r.segment))).sort(),
  });
});

app.get('/api/dashboard', (req, res) => {
  const filtered = filterRecords(req.query);
  res.json(computeDashboard(filtered));
});

app.listen(PORT, () => {
  console.log(`E-Commerce Sales Analytics API listening on http://localhost:${PORT}`);
});
