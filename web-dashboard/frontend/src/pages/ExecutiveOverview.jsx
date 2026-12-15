import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
} from 'recharts';
import { DollarSign, TrendingUp, ShoppingCart, Users, Receipt, Percent } from 'lucide-react';
import KpiCard from '../components/KpiCard';
import { formatCurrency, formatCompactCurrency, formatNumber, formatPercent, truncateLabel } from '../utils/formatters';

const CATEGORY_COLORS = ['#2563EB', '#10B981', '#F59E0B'];

export default function ExecutiveOverview({ data }) {
  const { kpis, monthlyTrend, categories, regions, topProductsByRevenue, subCategories } = data;

  const topProductsChart = topProductsByRevenue.map((p) => ({
    ...p,
    shortName: truncateLabel(p.productName, 26),
  }));

  return (
    <div className="space-y-6">
      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Total Revenue"
          value={formatCompactCurrency(kpis.totalRevenue)}
          subtitle={formatCurrency(kpis.totalRevenue, 2)}
          icon={DollarSign}
          accent="blue"
        />
        <KpiCard
          title="Total Profit"
          value={formatCompactCurrency(kpis.totalProfit)}
          subtitle={formatCurrency(kpis.totalProfit, 2)}
          icon={TrendingUp}
          accent="emerald"
        />
        <KpiCard
          title="Total Orders"
          value={formatNumber(kpis.totalOrders)}
          subtitle={`${formatNumber(kpis.totalQuantity)} units sold`}
          icon={ShoppingCart}
          accent="indigo"
        />
        <KpiCard
          title="Total Customers"
          value={formatNumber(kpis.totalCustomers)}
          subtitle={`${formatPercent(kpis.repeatCustomerPct, 1)} repeat`}
          icon={Users}
          accent="sky"
        />
        <KpiCard
          title="Avg Order Value"
          value={formatCurrency(kpis.averageOrderValue, 2)}
          subtitle={`${formatNumber(kpis.totalLineItems)} line items`}
          icon={Receipt}
          accent="amber"
        />
        <KpiCard
          title="Profit Margin"
          value={formatPercent(kpis.profitMarginPct, 2)}
          subtitle={`Return rate: ${formatPercent(kpis.returnRatePct, 2)}`}
          icon={Percent}
          accent={kpis.profitMarginPct >= 10 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Row 2: Monthly Trend + Revenue by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Monthly Revenue & Profit Trend</h2>
            <p className="text-xs text-slate-500">Time-series revenue vs. net profit trajectory</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="yearMonth" tick={{ fontSize: 11 }} minTickGap={24} />
                <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatCurrency(val, 2)} />
                <Legend />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2563EB" strokeWidth={2} fill="url(#revGrad)" />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#10B981" strokeWidth={2} fill="url(#profGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Revenue by Category</h2>
            <p className="text-xs text-slate-500">Share & profit margin across 3 categories</p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {categories.map((entry, idx) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatCurrency(val, 2)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
            {categories.map((c, idx) => (
              <div key={c.category} className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }} />
                  {c.category}
                </span>
                <span className="text-slate-600">
                  {formatCompactCurrency(c.revenue)} · <strong className={c.marginPct < 5 ? 'text-rose-600' : 'text-emerald-600'}>{c.marginPct}%</strong> margin
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Revenue by Region + Top 10 Products + Sales vs Profit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Revenue & Profit by Region</h2>
            <p className="text-xs text-slate-500">Regional comparison across US territories</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="region" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatCurrency(val, 2)} />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Top 10 Products by Revenue</h2>
            <p className="text-xs text-slate-500">Red bars indicate net loss-making SKUs</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProductsChart} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="shortName" width={135} tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(val, name, props) => [formatCurrency(val, 2), `${name} (Profit: ${formatCurrency(props.payload.profit, 2)})`]}
                />
                <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]}>
                  {topProductsChart.map((entry) => (
                    <Cell key={entry.productName} fill={entry.profit < 0 ? '#EF4444' : '#2563EB'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Sales vs. Profit (Sub-Categories)</h2>
            <p className="text-xs text-slate-500">Bubble size represents total units sold</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 15, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" dataKey="revenue" name="Revenue" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <YAxis type="number" dataKey="profit" name="Profit" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <ZAxis type="number" dataKey="quantity" range={[60, 420]} name="Units" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="bg-white border border-slate-200 rounded-lg p-2.5 shadow text-xs">
                        <p className="font-semibold text-slate-900">{item.subCategory} ({item.category})</p>
                        <p>Revenue: {formatCurrency(item.revenue, 2)}</p>
                        <p>Profit: {formatCurrency(item.profit, 2)} ({item.marginPct}%)</p>
                        <p>Units: {formatNumber(item.quantity)}</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={subCategories} fill="#6366F1">
                  {subCategories.map((s) => (
                    <Cell key={s.subCategory} fill={s.profit < 0 ? '#EF4444' : '#10B981'} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
