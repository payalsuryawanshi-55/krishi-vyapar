import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import { useLanguage } from '../hooks/useLanguage';

const InventorySalesPage = ({ mode = 'inventory' }) => {
  const { t } = useLanguage();
  const [batches, setBatches] = useState([]);
  const [sales, setSales] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [form, setForm] = useState({ batchId: '', buyerId: '', quantitySold: '', sellingRate: '', paymentReceived: '0' });

  const isInventory = mode === 'inventory';

  const loadData = async () => {
    try {
      const [invRes, salRes, buyRes] = await Promise.all([
        api.get('/transactions/inventory'),
        api.get('/transactions/sales'),
        api.get('/master/buyers'),
      ]);
      setBatches(invRes.data.data.batches || []);
      setSales(salRes.data.data.sales || []);
      setBuyers(buyRes.data.data.buyers || []);
    } catch {
      toast.error('Failed to load inventory/sales');
    }
  };

  useEffect(() => {
    loadData();
  }, [mode]);

  const handleSale = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions/sales', {
        ...form,
        quantitySold: Number(form.quantitySold),
        sellingRate: Number(form.sellingRate),
        paymentReceived: Number(form.paymentReceived || 0),
      });
      toast.success('Sale recorded & stock deducted');
      setForm({ batchId: '', buyerId: '', quantitySold: '', sellingRate: '', paymentReceived: '0' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error recording sale');
    }
  };

  if (isInventory) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Inventory Batches</h2>
        <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-4 py-3">Batch</th>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3">Sold</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Cost/Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {batches.map((b) => (
                <tr key={b._id}>
                  <td className="px-4 py-3 font-medium text-emerald-700">{b.batchCode}</td>
                  <td className="px-4 py-3">{b.crop?.name}</td>
                  <td className="px-4 py-3">{b.quantityReceived} {b.unit}</td>
                  <td className="px-4 py-3">{b.quantitySold} {b.unit}</td>
                  <td className="px-4 py-3 font-semibold">{b.quantityAvailable} {b.unit}</td>
                  <td className="px-4 py-3">{formatINR(b.costPerUnitPaise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Mandi & Buyer Sales</h2>
      <form onSubmit={handleSale} className="rounded-xl bg-white p-4 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select required value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
          <option value="">Select Inventory Batch</option>
          {batches.filter((b) => b.quantityAvailable > 0).map((b) => (
            <option key={b._id} value={b._id}>{b.batchCode} - {b.crop?.name} ({b.quantityAvailable} {b.unit} avail)</option>
          ))}
        </select>
        <select required value={form.buyerId} onChange={(e) => setForm({ ...form, buyerId: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
          <option value="">Select Buyer</option>
          {buyers.map((b) => <option key={b._id} value={b._id}>{b.name} ({b.buyerId})</option>)}
        </select>
        <input required type="number" step="0.01" placeholder="Qty Sold" value={form.quantitySold} onChange={(e) => setForm({ ...form, quantitySold: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <input required type="number" step="0.01" placeholder="Selling Rate (₹)" value={form.sellingRate} onChange={(e) => setForm({ ...form, sellingRate: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <input type="number" step="0.01" placeholder="Payment Received (₹)" value={form.paymentReceived} onChange={(e) => setForm({ ...form, paymentReceived: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
        <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Confirm Sale</button>
      </form>

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3">Sale No</th>
              <th className="px-4 py-3">Buyer</th>
              <th className="px-4 py-3">Crop</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Net Amount</th>
              <th className="px-4 py-3">Pending</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sales.map((s) => (
              <tr key={s._id}>
                <td className="px-4 py-3 font-medium text-emerald-700">{s.saleNumber}</td>
                <td className="px-4 py-3">{s.buyer?.name}</td>
                <td className="px-4 py-3">{s.crop?.name}</td>
                <td className="px-4 py-3">{s.quantitySold} {s.unit}</td>
                <td className="px-4 py-3 font-medium">{formatINR(s.netSaleAmountPaise)}</td>
                <td className="px-4 py-3 text-red-600">{formatINR(s.pendingReceivablePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventorySalesPage;
