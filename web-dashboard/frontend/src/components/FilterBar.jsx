import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';

export default function FilterBar({ options, filters, onChange, onReset }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 mr-1">
          <Filter className="w-3.5 h-3.5 text-blue-600" />
          <span>Filters</span>
        </div>

        <div className="flex flex-col">
          <label className="text-[11px] font-medium text-slate-500 mb-0.5">Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            min={options.minDate}
            max={filters.endDate || options.maxDate}
            onChange={(e) => onChange('startDate', e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-[11px] font-medium text-slate-500 mb-0.5">End Date</label>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || options.minDate}
            max={options.maxDate}
            onChange={(e) => onChange('endDate', e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-[11px] font-medium text-slate-500 mb-0.5">Region</label>
          <select
            value={filters.region}
            onChange={(e) => onChange('region', e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Regions</option>
            {options.regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-[11px] font-medium text-slate-500 mb-0.5">Category</label>
          <select
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Categories</option>
            {options.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-[11px] font-medium text-slate-500 mb-0.5">Segment</label>
          <select
            value={filters.segment}
            onChange={(e) => onChange('segment', e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Segments</option>
            {options.segments.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onReset}
          className="ml-auto mt-3 sm:mt-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
    </div>
  );
}
