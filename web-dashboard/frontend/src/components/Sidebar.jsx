import React from 'react';
import { BarChart3, Package, Users, MapPin, Database, Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Executive Overview', icon: BarChart3 },
  { id: 'products', label: 'Product Performance', icon: Package },
  { id: 'customers', label: 'Customer Analytics', icon: Users },
  { id: 'regions', label: 'Regional Analysis', icon: MapPin },
];

export default function Sidebar({ activePage, onSelectPage, mobileOpen, setMobileOpen, rowCount }) {
  const navContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 w-64">
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow">
            ES
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-white">Superstore BI</h1>
            <p className="text-[11px] text-slate-400">E-Commerce Analytics</p>
          </div>
        </div>
        <button
          className="lg:hidden text-slate-400 hover:text-white"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Analytics Views
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectPage(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 m-3 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs text-slate-300 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-white">
          <Database className="w-3.5 h-3.5 text-emerald-400" />
          <span>Verified Dataset</span>
        </div>
        <p className="text-slate-400 leading-relaxed">
          Sample Superstore (2015–2018) · {rowCount?.toLocaleString() || '9,993'} cleaned order items
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10">{navContent}</div>
        </div>
      )}

      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-4 right-4 z-40 p-3 rounded-full bg-blue-600 text-white shadow-lg"
        aria-label="Open navigation"
      >
        <Menu className="w-5 h-5" />
      </button>
    </>
  );
}
