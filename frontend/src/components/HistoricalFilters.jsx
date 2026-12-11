import { RotateCcw } from 'lucide-react';

const FINANCIAL_YEARS = ['2026-27', '2025-26', '2024-25', '2023-24', '2022-23'];

const HistoricalFilters = ({ filters, onChange, onReset, seasons = [], showSeason = true }) => {
  return (
    <div className="rounded-xl bg-white p-3.5 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
      <select
        value={filters.financialYear || ''}
        onChange={(e) => onChange({ ...filters, financialYear: e.target.value })}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white"
      >
        <option value="">All Financial Years</option>
        {FINANCIAL_YEARS.map((fy) => (
          <option key={fy} value={fy}>FY {fy}</option>
        ))}
      </select>

      {showSeason && (
        <select
          value={filters.seasonId || ''}
          onChange={(e) => onChange({ ...filters, seasonId: e.target.value })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm bg-white"
        >
          <option value="">All Seasons</option>
          {seasons.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </select>
      )}

      <input
        type="date"
        value={filters.startDate || ''}
        onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
        aria-label="From Date"
      />
      <input
        type="date"
        value={filters.endDate || ''}
        onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
        aria-label="To Date"
      />

      <button
        type="button"
        onClick={onReset}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <RotateCcw className="h-4 w-4" /> Reset
      </button>
    </div>
  );
};

export default HistoricalFilters;
