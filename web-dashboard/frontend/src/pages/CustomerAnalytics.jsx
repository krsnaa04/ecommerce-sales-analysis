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
} from 'recharts';
import { Users, Repeat, DollarSign } from 'lucide-react';
import KpiCard from '../components/KpiCard';
import { formatCurrency, formatCompactCurrency, formatNumber, formatPercent } from '../utils/formatters';

export default function CustomerAnalytics({ data }) {
  const { kpis, topCustomers, purchaseFrequency, segments } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          title="Total Unique Customers"
          value={formatNumber(kpis.totalCustomers)}
          subtitle={`${formatNumber(kpis.totalOrders)} total orders placed`}
          icon={Users}
          accent="blue"
        />
        <KpiCard
          title="Repeat Customer Rate"
          value={formatPercent(kpis.repeatCustomerPct, 2)}
          subtitle={`${formatNumber(kpis.repeatCustomers)} repeat buyers (2+ orders)`}
          icon={Repeat}
          accent="emerald"
        />
        <KpiCard
          title="Avg Revenue per Customer"
          value={formatCurrency(kpis.avgRevenuePerCustomer, 2)}
          subtitle={`Avg ${kpis.totalCustomers ? (kpis.totalOrders / kpis.totalCustomers).toFixed(2) : '0'} orders / customer`}
          icon={DollarSign}
          accent="indigo"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Top 10 Customers by Lifetime Revenue</h2>
          <p className="text-xs text-slate-500 mb-4">Red bar indicates negative net profit despite high spend</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCustomers} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="customerName" width={125} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v, name, props) => [formatCurrency(v, 2), `${name} (Profit: ${formatCurrency(props.payload.profit, 2)})`]}
                />
                <Bar dataKey="revenue" name="Lifetime Revenue" radius={[0, 4, 4, 0]}>
                  {topCustomers.map((c) => (
                    <Cell key={c.customerId} fill={c.profit < 0 ? '#EF4444' : '#2563EB'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Customer Purchase Frequency Distribution</h2>
          <p className="text-xs text-slate-500 mb-4">Number of customers grouped by total orders placed</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={purchaseFrequency}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="ordersCount" tick={{ fontSize: 11 }} label={{ value: 'Orders Placed', position: 'insideBottom', offset: -4, fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [formatNumber(v), 'Customers']} />
                <Bar dataKey="customerCount" name="Customers" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Segment Breakdown & Top 10 Customers Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Customer Segmentation</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={segments}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="segment" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={formatCompactCurrency} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatCurrency(v, 2)} />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" name="Profit" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
            {segments.map((s) => (
              <div key={s.segment} className="flex justify-between">
                <span className="font-medium text-slate-700">{s.segment} ({s.customers} cust)</span>
                <span className="text-slate-600">{s.marginPct}% margin</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Top 10 Customers Detail</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">Customer</th>
                  <th className="py-2 px-3">Segment</th>
                  <th className="py-2 px-3 text-right">Orders</th>
                  <th className="py-2 px-3 text-right">AOV</th>
                  <th className="py-2 px-3 text-right">Revenue</th>
                  <th className="py-2 px-3 text-right">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topCustomers.map((c) => (
                  <tr key={c.customerId} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-medium text-slate-800">{c.customerName}</td>
                    <td className="py-2 px-3 text-slate-500">{c.segment}</td>
                    <td className="py-2 px-3 text-right">{c.orders}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(c.avgOrderValue, 2)}</td>
                    <td className="py-2 px-3 text-right font-semibold">{formatCurrency(c.revenue, 2)}</td>
                    <td className={`py-2 px-3 text-right font-bold ${c.profit < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {formatCurrency(c.profit, 2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
