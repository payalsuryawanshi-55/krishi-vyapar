import { useEffect, useState } from 'react';
import { Plus, Search, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import { useLanguage } from '../hooks/useLanguage';
import HistoricalFilters from '../components/HistoricalFilters';

const FarmersPage = () => {
  const { t } = useLanguage();
  const [ledgerFilters, setLedgerFilters] = useState({ financialYear: '', startDate: '', endDate: '' });
  const [farmers, setFarmers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [ledgerData, setLedgerData] = useState(null);
  const [form, setForm] = useState({ name: '', mobile: '', village: '', district: '', state: 'Madhya Pradesh' });

  const fetchFarmers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/farmers?search=${encodeURIComponent(search)}`);
      setFarmers(data.data.farmers || []);
    } catch {
      toast.error('Failed to load farmers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarmers();
  }, [search]);

  useEffect(() => {
    api.get('/master/seasons').then((res) => setSeasons(res.data.data.seasons || [])).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    const requiredTextFields = ['name', 'mobile', 'village', 'district'];
    const hasBlankRequiredField = requiredTextFields.some(
      (field) =>
        typeof form[field] !== 'string' || form[field].trim() === ''
    );

    if (hasBlankRequiredField) {
      toast.error('Error registering farmer');
      return;
    }

    try {
      await api.post('/farmers', form);
      toast.success('Farmer registered');
      setShowForm(false);
      setForm({ name: '', mobile: '', village: '', district: '', state: 'Madhya Pradesh' });
      fetchFarmers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error registering farmer');
    }
  };

  const viewLedger = async (id, activeFilters = ledgerFilters) => {
    try {
      const params = new URLSearchParams();
      if (activeFilters.financialYear) params.set('financialYear', activeFilters.financialYear);
      if (activeFilters.seasonId) params.set('seasonId', activeFilters.seasonId);
      if (activeFilters.startDate) params.set('startDate', activeFilters.startDate);
      if (activeFilters.endDate) params.set('endDate', activeFilters.endDate);
      const { data } = await api.get(`/farmers/${id}/ledger?${params.toString()}`);
      setLedgerData(data.data);
    } catch {
      toast.error('Failed to load ledger');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">{t.farmers}</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" /> {t.addFarmer}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl bg-white p-4 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input required placeholder="Farmer Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="10-digit Mobile" maxLength={10} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="Village" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Save Farmer</button>
        </form>
      )}

      <div className="relative">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
        <input
          placeholder="Search by name, mobile, ID or village..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm"
        />
      </div>

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Village / District</th>
              <th className="px-4 py-3">Advance Bal</th>
              <th className="px-4 py-3">Payable Bal</th>
              <th className="px-4 py-3">Ledger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>
            ) : farmers.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-400">No farmers found</td></tr>
            ) : farmers.map((f) => (
              <tr key={f._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-emerald-700">{f.farmerId}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{f.name}</td>
                <td className="px-4 py-3">{f.mobile}</td>
                <td className="px-4 py-3">{f.village}, {f.district}</td>
                <td className="px-4 py-3 text-amber-700">{formatINR(f.advanceBalancePaise)}</td>
                <td className="px-4 py-3 text-red-700 font-medium">{formatINR(f.payableBalancePaise)}</td>
                <td className="px-4 py-3">
                  <button onClick={() => viewLedger(f._id)} className="inline-flex items-center gap-1 text-emerald-600 hover:underline">
                    <BookOpen className="h-4 w-4" /> Ledger
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {ledgerData && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="text-lg font-bold">{ledgerData.farmer.name} ({ledgerData.farmer.farmerId})</h3>
                <p className="text-xs text-slate-500">Advance: {formatINR(ledgerData.farmer.advanceBalancePaise)} | Payable: {formatINR(ledgerData.farmer.payableBalancePaise)}</p>
              </div>
              <button onClick={() => setLedgerData(null)} className="text-sm font-medium text-slate-500 hover:text-slate-800">Close</button>
            </div>
            <HistoricalFilters
              filters={ledgerFilters}
              seasons={seasons}
              showSeason={true}
              onChange={(next) => { setLedgerFilters(next); viewLedger(ledgerData.farmer._id, next); }}
              onReset={() => { const empty = { financialYear: '', seasonId: '', startDate: '', endDate: '' }; setLedgerFilters(empty); viewLedger(ledgerData.farmer._id, empty); }}
            />
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-2">Date</th>
                  <th className="p-2">Txn ID</th>
                  <th className="p-2">Description</th>
                  <th className="p-2">Debit</th>
                  <th className="p-2">Credit</th>
                  <th className="p-2">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {ledgerData.entries.map((e) => (
                  <tr key={e._id}>
                    <td className="p-2">{new Date(e.date).toLocaleDateString('en-IN')}</td>
                    <td className="p-2 font-medium">{e.transactionId}</td>
                    <td className="p-2">{e.description}</td>
                    <td className="p-2 text-red-600">{formatINR(e.debitPaise)}</td>
                    <td className="p-2 text-emerald-600">{formatINR(e.creditPaise)}</td>
                    <td className="p-2 font-semibold">{formatINR(e.runningBalancePaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmersPage;
