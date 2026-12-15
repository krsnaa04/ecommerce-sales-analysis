import React, { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import FilterBar from './components/FilterBar';
import ExecutiveOverview from './pages/ExecutiveOverview';
import ProductPerformance from './pages/ProductPerformance';
import CustomerAnalytics from './pages/CustomerAnalytics';
import RegionalAnalysis from './pages/RegionalAnalysis';

const DEFAULT_FILTERS = {
  startDate: '2015-01-03',
  endDate: '2018-12-30',
  region: 'All',
  category: 'All',
  segment: 'All',
};

const PAGE_TITLES = {
  overview: {
    title: 'Executive Overview',
    subtitle: 'Company-wide revenue, profitability, order volume, and category dynamics',
  },
  products: {
    title: 'Product Performance',
    subtitle: 'Top SKUs, category & sub-category margins, discount impact, and loss-making items',
  },
  customers: {
    title: 'Customer Analytics',
    subtitle: 'Retention rate, purchase frequency, segment profitability, and top accounts',
  },
  regions: {
    title: 'Regional Analysis',
    subtitle: 'Territory performance, regional managers, and state-level profit distribution',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    minDate: '2015-01-03',
    maxDate: '2018-12-30',
    regions: ['Central', 'East', 'South', 'West'],
    categories: ['Furniture', 'Office Supplies', 'Technology'],
    segments: ['Consumer', 'Corporate', 'Home Office'],
  });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dataSourceMode, setDataSourceMode] = useState('api');

  useEffect(() => {
    fetch('/api/filters')
      .then((res) => {
        if (!res.ok) throw new Error('API unavailable');
        return res.json();
      })
      .then((opts) => {
        setFilterOptions(opts);
        setFilters((prev) => ({
          ...prev,
          startDate: opts.minDate,
          endDate: opts.maxDate,
        }));
      })
      .catch(() => {
        // Fallback options already initialized from dataset bounds
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({
          startDate: filters.startDate,
          endDate: filters.endDate,
          region: filters.region,
          category: filters.category,
          segment: filters.segment,
        });
        const res = await fetch(`/api/dashboard?${params.toString()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!cancelled) {
          setData(json);
          setDataSourceMode('api');
        }
      } catch (err) {
        try {
          const fallbackRes = await fetch('/data/dashboard_snapshot.json');
          if (!fallbackRes.ok) throw new Error('Snapshot unavailable');
          const snap = await fallbackRes.json();
          if (!cancelled) {
            setData(snap);
            setDataSourceMode('snapshot');
          }
        } catch (fallbackErr) {
          if (!cancelled) {
            setError('Unable to reach backend API (/api/dashboard). Start web-dashboard/backend/server.js.');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setFilters({
      startDate: filterOptions.minDate,
      endDate: filterOptions.maxDate,
      region: 'All',
      category: 'All',
      segment: 'All',
    });
  };

  const pageMeta = PAGE_TITLES[activePage];

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        rowCount={data?.kpis?.totalLineItems}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{pageMeta.title}</h1>
            <p className="text-sm text-slate-500">{pageMeta.subtitle}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium border ${
              dataSourceMode === 'api'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            {dataSourceMode === 'api' ? 'Live Express API Connected' : 'Processed JSON Snapshot (Start API for live filtering)'}
          </span>
        </header>

        <FilterBar
          options={filterOptions}
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleReset}
        />

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading processed Superstore analytics...
          </div>
        ) : (
          data && (
            <>
              {activePage === 'overview' && <ExecutiveOverview data={data} />}
              {activePage === 'products' && <ProductPerformance data={data} />}
              {activePage === 'customers' && <CustomerAnalytics data={data} />}
              {activePage === 'regions' && <RegionalAnalysis data={data} />}
            </>
          )
        )}
      </main>
    </div>
  );
}
