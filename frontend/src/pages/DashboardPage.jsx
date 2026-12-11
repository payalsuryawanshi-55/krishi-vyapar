import { useEffect, useState } from 'react';
import { Users, ShoppingCart, Warehouse, TrendingUp, Wallet, Receipt } from 'lucide-react';
import api from '../services/api';
import { useLanguage } from '../hooks/useLanguage';
import { formatINR } from '../utils/currency';
import HistoricalFilters from '../components/HistoricalFilters';

const DashboardPage = () => {
  const { t } = useLanguage();
  const [summary, setSummary] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [filters, setFilters] = useState({ financialYear: '', seasonId: '', startDate: '', endDate: '' });

  const loadDashboard = (activeFilters = filters) => {
    const params = new URLSearchParams();
    if (activeFilters.financialYear) params.set('financialYear', activeFilters.financialYear);
    if (activeFilters.seasonId) params.set('seasonId', activeFilters.seasonId);
    if (activeFilters.startDate) params.set('startDate', activeFilters.startDate);
    if (activeFilters.endDate) params.set('endDate', activeFilters.endDate);
    api.get(`/reports/dashboard?${params.toString()}`)
      .then((res) => setSummary(res.data.data.summary))
      .catch(() => {});
  };

  useEffect(() => {
    loadDashboard();
    api.get('/master/seasons').then((res) => setSeasons(res.data.data.seasons || [])).catch(() => {});
  }, []);

  const cards = [
    { label: t.totalFarmers, value: summary?.totalFarmers ?? 0, icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: t.totalPurchases, value: formatINR(summary?.totalPurchaseAmountPaise ?? 0), icon: ShoppingCart, color: 'text-blue-600 bg-blue-50' },
    { label: t.advancesGiven, value: formatINR(summary?.totalAdvancesPaise ?? 0), icon: Wallet, color: 'text-amber-600 bg-amber-50' },
    { label: t.totalStock, value: `${summary?.totalStockAvailable ?? 0} ${t.quintal}`, icon: Warehouse, color: 'text-indigo-600 bg-indigo-50' },
    { label: t.totalSales, value: formatINR(summary?.totalSalesAmountPaise ?? 0), icon: TrendingUp, color: 'text-purple-600 bg-purple-50' },
    { label: t.estProfit, value: formatINR(summary?.estimatedProfitPaise ?? 0), icon: Receipt, color: 'text-emerald-700 bg-emerald-100' },
  ];

  return (
    <div className="space-y-6">
      <HistoricalFilters
        filters={filters}
        seasons={seasons}
        onChange={(next) => { setFilters(next); loadDashboard(next); }}
        onReset={() => { const empty = { financialYear: '', seasonId: '', startDate: '', endDate: '' }; setFilters(empty); loadDashboard(empty); }}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl bg-white p-5 border border-slate-200 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DashboardPage;
