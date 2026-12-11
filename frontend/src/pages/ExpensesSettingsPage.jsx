import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import { useLanguage } from '../hooks/useLanguage';

const ExpensesSettingsPage = ({ mode = 'expenses' }) => {
  const { t } = useLanguage();
  const [expenses, setExpenses] = useState([]);
  const [expForm, setExpForm] = useState({ category: 'Transportation', amount: '', paymentMode: 'Cash', description: '' });
  const [settings, setSettings] = useState({ businessName: '', address: '', mobile: '', defaultRateDeduction: '2' });

  const isExpenses = mode === 'expenses';

  useEffect(() => {
    if (isExpenses) {
      api.get('/transactions/expenses').then((res) => setExpenses(res.data.data.expenses || [])).catch(() => {});
    } else {
      api.get('/master/settings').then((res) => {
        const s = res.data.data.settings || {};
        setSettings({
          businessName: s.businessName || '',
          address: s.address || '',
          mobile: s.mobile || '',
          defaultRateDeduction: String((s.defaultRateDeductionPaise || 200) / 100),
        });
      }).catch(() => {});
    }
  }, [mode]);

  const addExpense = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions/expenses', { ...expForm, amount: Number(expForm.amount) });
      toast.success('Expense recorded');
      setExpForm({ category: 'Transportation', amount: '', paymentMode: 'Cash', description: '' });
      const res = await api.get('/transactions/expenses');
      setExpenses(res.data.data.expenses || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding expense');
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/master/settings', {
        ...settings,
        defaultRateDeduction: Number(settings.defaultRateDeduction || 0),
      });
      toast.success('Settings updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating settings');
    }
  };

  if (!isExpenses) {
    return (
      <div className="max-w-xl space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Business Settings</h2>
        <form onSubmit={saveSettings} className="rounded-xl bg-white p-5 border border-slate-200 space-y-4">
          <input required placeholder="Business Name" value={settings.businessName} onChange={(e) => setSettings({ ...settings, businessName: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input required placeholder="Address" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input required placeholder="Mobile" value={settings.mobile} onChange={(e) => setSettings({ ...settings, mobile: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Default Rate Deduction (₹)" value={settings.defaultRateDeduction} onChange={(e) => setSettings({ ...settings, defaultRateDeduction: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
          <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Save Settings</button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Business Expenses</h2>
      <form onSubmit={addExpense} className="rounded-xl bg-white p-4 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select value={expForm.category} onChange={(e) => setExpForm({ ...expForm, category: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
          <option value="Transportation">Transportation</option>
          <option value="Labour">Labour</option>
          <option value="Loading / Unloading">Loading / Unloading</option>
          <option value="Warehouse Rent">Warehouse Rent</option>
          <option value="Electricity">Electricity</option>
          <option value="Mandi Commission">Mandi Commission</option>
          <option value="Packaging">Packaging</option>
          <option value="Other">Other</option>
        </select>
        <input required type="number" step="0.01" placeholder="Amount (₹)" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <input placeholder="Description" value={expForm.description} onChange={(e) => setExpForm({ ...expForm, description: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Add Expense</button>
      </form>

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {expenses.map((ex) => (
              <tr key={ex._id}>
                <td className="px-4 py-3 font-medium text-emerald-700">{ex.expenseId}</td>
                <td className="px-4 py-3">{ex.category}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(ex.amountPaise)}</td>
                <td className="px-4 py-3">{ex.description || '-'}</td>
                <td className="px-4 py-3">{new Date(ex.date).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpensesSettingsPage;
