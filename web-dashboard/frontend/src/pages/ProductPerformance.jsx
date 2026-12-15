import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Search, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatCompactCurrency, formatNumber, truncateLabel } from '../utils/formatters';

export default function ProductPerformance({ data }) {
  const {
    topProductsByRevenue,
    topProductsByProfit,
    topProductsByQuantity,
    subCategories,
    lossMakingProducts,
    discountBands,
    productsTable,
  } = data;

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('revenue');
  const [onlyLoss, setOnlyLoss] = useState(false);

  const filteredTable = useMemo(() => {
    const q = search.trim().toLowerCase();
    return productsTable
      .filter((p) => {
        if (onlyLoss && p.profit >= 0) return false;
        if (!q) return true;
        return (
          p.productName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'profitAsc') return a.profit - b.profit;
        if (sortBy === 'profitDesc') return b.profit - a.profit;
        if (sortBy === 'quantity') return b.quantity - a.quantity;
        return b.revenue - a.revenue;
      })
      .slice(0, 50);
  }, [productsTable, search, sortBy, onlyLoss]);

  const topRevData = topProductsByRevenue.map((p) => ({ ...p, shortName: truncateLabel(p.productName, 24) }));
  const topProfData = topProductsByProfit.map((p) => ({ ...p, shortName: truncateLabel(p.productName, 24) }));
  const subSorted = [...subCategories].sort((a, b) => b.profit - a.profit);

  return (
    <div className="space-y-6">
      {/* Row 1: Top 10 by Sales & Top 10 by Profit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Top 10 Products by Sales</h2>
          <p className="text-xs text-slate-500 mb-4">Highest revenue-generating SKUs</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topRevData} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="shortName" width={145} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatCurrency(v, 2)} />
                <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Top 10 Products by Profit</h2>
          <p className="text-xs text-slate-500 mb-4">Most profitable SKUs by net profit contribution</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProfData} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="shortName" width={145} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatCurrency(v, 2)} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Sub-Category Net Profit & Discount Band Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Sub-Category Net Profit / Loss</h2>
          <p className="text-xs text-slate-500 mb-4">Copiers lead margin while Tables & Bookcases lose money</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subSorted} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="subCategory" width={95} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(v, 2)} />
                <ReferenceLine x={0} stroke="#0F172A" />
                <Bar dataKey="profit" name="Net Profit" radius={[0, 4, 4, 0]}>
                  {subSorted.map((entry) => (
                    <Cell key={entry.subCategory} fill={entry.profit < 0 ? '#EF4444' : '#10B981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Discount Band vs. Net Profit</h2>
          <p className="text-xs text-slate-500 mb-4">Discounts &gt;30% turn 97.8% of order lines unprofitable</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={discountBands}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="band" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v, name, props) => [
                    formatCurrency(v, 2),
                    `${name} (Margin: ${props.payload.marginPct}%, Loss rate: ${props.payload.lossRatePct}%)`,
                  ]}
                />
                <ReferenceLine y={0} stroke="#0F172A" />
                <Bar dataKey="profit" name="Total Profit" radius={[4, 4, 0, 0]}>
                  {discountBands.map((d) => (
                    <Cell key={d.band} fill={d.profit < 0 ? '#EF4444' : '#2563EB'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Top Quantity + Loss-Making Highlight */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Top 10 Products by Units Sold</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">Product</th>
                  <th className="py-2 px-3">Sub-Cat</th>
                  <th className="py-2 px-3 text-right">Units</th>
                  <th className="py-2 px-3 text-right">Revenue</th>
                  <th className="py-2 px-3 text-right">Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProductsByQuantity.map((p) => (
                  <tr key={p.productName} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-medium text-slate-800">{truncateLabel(p.productName, 36)}</td>
                    <td className="py-2 px-3 text-slate-500">{p.subCategory}</td>
                    <td className="py-2 px-3 text-right font-semibold">{formatNumber(p.quantity)}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(p.revenue, 2)}</td>
                    <td className={`py-2 px-3 text-right font-semibold ${p.profit < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {formatCurrency(p.profit, 2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-semibold text-slate-900">Top Loss-Making Products</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-rose-50 text-rose-900 uppercase border-b border-rose-100">
                <tr>
                  <th className="py-2 px-3">Product</th>
                  <th className="py-2 px-3">Sub-Cat</th>
                  <th className="py-2 px-3 text-right">Avg Disc</th>
                  <th className="py-2 px-3 text-right">Revenue</th>
                  <th className="py-2 px-3 text-right">Net Loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lossMakingProducts.slice(0, 10).map((p) => (
                  <tr key={p.productName} className="hover:bg-rose-50/40">
                    <td className="py-2 px-3 font-medium text-slate-800">{truncateLabel(p.productName, 34)}</td>
                    <td className="py-2 px-3 text-slate-500">{p.subCategory}</td>
                    <td className="py-2 px-3 text-right">{p.avgDiscountPct}%</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(p.revenue, 2)}</td>
                    <td className="py-2 px-3 text-right font-bold text-rose-600">{formatCurrency(p.profit, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Row 4: Interactive Product Performance Explorer Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Product Performance Explorer</h2>
            <p className="text-xs text-slate-500">Showing top 50 matching products from filtered dataset</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or category..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50"
            >
              <option value="revenue">Sort: Highest Revenue</option>
              <option value="profitDesc">Sort: Highest Profit</option>
              <option value="profitAsc">Sort: Biggest Loss</option>
              <option value="quantity">Sort: Most Units</option>
            </select>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 px-2.5 py-1.5 border border-slate-200 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={onlyLoss}
                onChange={(e) => setOnlyLoss(e.target.checked)}
                className="rounded text-rose-600"
              />
              Loss-making only
            </label>
          </div>
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200 sticky top-0">
              <tr>
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Sub-Category</th>
                <th className="py-2.5 px-3 text-right">Units</th>
                <th className="py-2.5 px-3 text-right">Avg Disc</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
                <th className="py-2.5 px-3 text-right">Profit</th>
                <th className="py-2.5 px-3 text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTable.map((p) => (
                <tr key={`${p.productName}-${p.subCategory}`} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-medium text-slate-800">{p.productName}</td>
                  <td className="py-2 px-3 text-slate-600">{p.category}</td>
                  <td className="py-2 px-3 text-slate-500">{p.subCategory}</td>
                  <td className="py-2 px-3 text-right">{formatNumber(p.quantity)}</td>
                  <td className="py-2 px-3 text-right">{p.avgDiscountPct}%</td>
                  <td className="py-2 px-3 text-right font-medium">{formatCurrency(p.revenue, 2)}</td>
                  <td className={`py-2 px-3 text-right font-semibold ${p.profit < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {formatCurrency(p.profit, 2)}
                  </td>
                  <td className={`py-2 px-3 text-right ${p.marginPct < 0 ? 'text-rose-600' : 'text-slate-700'}`}>
                    {p.marginPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
