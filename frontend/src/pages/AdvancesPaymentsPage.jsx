import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import { useLanguage } from '../hooks/useLanguage';

const AdvancesPaymentsPage = ({ mode = 'advances' }) => {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [form, setForm] = useState({ farmerId: '', amount: '', paymentMode: 'Cash', notes: '' });

  const isAdvance = mode === 'advances';

  const loadData = async () => {
    try {
      const [listRes, fRes] = await Promise.all([
        api.get(`/transactions/${isAdvance ? 'advances' : 'payments'}`),
        api.get('/farmers?limit=100'),
      ]);
      setItems(isAdvance ? listRes.data.data.advances : listRes.data.data.payments);
      setFarmers(fRes.data.data.farmers || []);
    } catch {
      toast.error('Failed to load records');
    }
  };

  useEffect(() => {
    loadData();
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/transactions/${isAdvance ? 'advances' : 'payments'}`, {
        ...form,
        amount: Number(form.amount),
      });
      toast.success(isAdvance ? 'Advance recorded' : 'Payment recorded');
      setForm({ farmerId: '', amount: '', paymentMode: 'Cash', notes: '' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving record');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">
        {isAdvance ? t.farmerAdvances : t.farmerPayments}
      </h2>

      <form onSubmit={handleSubmit} className="rounded-xl bg-white p-4 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select required value={form.farmerId} onChange={(e) => setForm({ ...form, farmerId: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
          <option value="">{t.selectFarmer}</option>
          {farmers.map((f) => <option key={f._id} value={f._id}>{f.name} ({f.farmerId})</option>)}
        </select>
        <input required type="number" step="0.01" placeholder={t.amountPh} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
          <option value="Cash">Cash</option>
          <option value="UPI">UPI</option>
          <option value="Bank Transfer">Bank Transfer</option>
        </select>
        <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
          {isAdvance ? t.recordAdvance : t.recordPayment}
        </button>
      </form>

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Farmer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Mode</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => (
              <tr key={item._id}>
                <td className="px-4 py-3 font-medium text-emerald-700">{item.advanceId || item.paymentId}</td>
                <td className="px-4 py-3">{item.farmer?.name}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(item.amountPaise)}</td>
                <td className="px-4 py-3">{item.paymentMode}</td>
                <td className="px-4 py-3">{new Date(item.date || item.paymentDate).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdvancesPaymentsPage;
