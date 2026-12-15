import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ReferenceLine,
} from 'recharts';
import { formatCurrency, formatCompactCurrency, formatNumber } from '../utils/formatters';

export default function RegionalAnalysis({ data }) {
  const { regions, states } = data;
  const top15States = states.slice(0, 15);

  return (
    <div className="space-y-6">
      {/* Regional Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {regions.map((r) => (
          <div key={r.region} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{r.region}</h3>
              <span
                className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                  r.marginPct >= 12 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}
              >
                {r.marginPct}% margin
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Manager: {r.manager}</p>
            <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-slate-400">Revenue</p>
                <p className="font-bold text-slate-900">{formatCurrency(r.revenue, 0)}</p>
              </div>
              <div>
                <p className="text-slate-400">Profit</p>
                <p className="font-bold text-emerald-600">{formatCurrency(r.profit, 0)}</p>
              </div>
              <div>
                <p className="text-slate-400">Orders</p>
                <p className="font-semibold text-slate-700">{formatNumber(r.orders)}</p>
              </div>
              <div>
                <p className="text-slate-400">Customers</p>
                <p className="font-semibold text-slate-700">{formatNumber(r.customers)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Regional Sales vs. Profit Comparison</h2>
          <p className="text-xs text-slate-500 mb-4">West & East dominate both revenue and margin</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="region" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(v, 2)} />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Top 15 States — Net Profit / Loss</h2>
          <p className="text-xs text-slate-500 mb-4">California & New York lead; Texas, Ohio, Pennsylvania & Illinois lose money</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top15States} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="state" width={95} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v, name, props) => [formatCurrency(v, 2), `${name} (Rev: ${formatCurrency(props.payload.revenue, 2)})`]}
                />
                <ReferenceLine x={0} stroke="#0F172A" />
                <Bar dataKey="profit" name="Profit" radius={[0, 4, 4, 0]}>
                  {top15States.map((s) => (
                    <Cell key={`${s.state}-${s.region}`} fill={s.profit < 0 ? '#EF4444' : '#10B981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* State Performance Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">State-Wise Performance Breakdown</h2>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200 sticky top-0">
              <tr>
                <th className="py-2.5 px-3">State</th>
                <th className="py-2.5 px-3">Region</th>
                <th className="py-2.5 px-3 text-right">Orders</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
                <th className="py-2.5 px-3 text-right">Profit</th>
                <th className="py-2.5 px-3 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {states.map((s) => (
                <tr key={`${s.state}-${s.region}`} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-medium text-slate-800">{s.state}</td>
                  <td className="py-2 px-3 text-slate-500">{s.region}</td>
                  <td className="py-2 px-3 text-right">{formatNumber(s.orders)}</td>
                  <td className="py-2 px-3 text-right font-medium">{formatCurrency(s.revenue, 2)}</td>
                  <td className={`py-2 px-3 text-right font-bold ${s.profit < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {formatCurrency(s.profit, 2)}
                  </td>
                  <td className={`py-2 px-3 text-right ${s.marginPct < 0 ? 'text-rose-600' : 'text-slate-700'}`}>
                    {s.marginPct}%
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
