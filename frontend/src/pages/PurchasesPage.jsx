import { useEffect, useState } from 'react';
import { FileDown, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import { formatINR } from '../utils/currency';

const PurchasesPage = () => {
  const [purchases, setPurchases] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [crops, setCrops] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [form, setForm] = useState({
    farmerId: '',
    cropId: '',
    seasonId: '',
    grossWeight: '',
    tareWeight: '0',
    quantityDeduction: '0',
    referenceRate: '',
    rateDeduction: '2',
    advanceAdjusted: '0',
    amountPaid: '0',
    paymentMode: 'Cash',
  });

  const loadAll = async () => {
    try {
      const [pRes, fRes, cRes, sRes] = await Promise.all([
        api.get('/transactions/purchases'),
        api.get('/farmers?limit=100'),
        api.get('/master/crops'),
        api.get('/master/seasons'),
      ]);
      setPurchases(pRes.data.data.purchases || []);
      setFarmers(fRes.data.data.farmers || []);
      setCrops(cRes.data.data.crops || []);
      setSeasons(sRes.data.data.seasons || []);
    } catch {
      toast.error('Failed to load purchase data');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Live preview calculation
  const grossW = Number(form.grossWeight || 0);
  const tareW = Number(form.tareWeight || 0);
  const qtyDed = Number(form.quantityDeduction || 0);
  const netW = Math.max(0, grossW - tareW);
  const finalQty = Math.max(0, netW - qtyDed);
  const refRate = Number(form.referenceRate || 0);
  const rateDed = Number(form.rateDeduction || 0);
  const finalRate = Math.max(0, refRate - rateDed);
  const grossAmt = finalQty * finalRate;
  const remaining = Math.max(0, grossAmt - Number(form.advanceAdjusted || 0) - Number(form.amountPaid || 0));

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions/purchases', {
        ...form,
        grossWeight: Number(form.grossWeight),
        tareWeight: Number(form.tareWeight || 0),
        quantityDeduction: Number(form.quantityDeduction || 0),
        referenceRate: Number(form.referenceRate),
        rateDeduction: Number(form.rateDeduction || 0),
        advanceAdjusted: Number(form.advanceAdjusted || 0),
        amountPaid: Number(form.amountPaid || 0),
      });
      toast.success('Purchase recorded & inventory updated');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error recording purchase');
    }
  };

  const shareWhatsApp = (p) => {
    const text = `Krishi Vyapar Receipt ${p.purchaseNumber}%0AFarmer: ${p.farmer?.name}%0ACrop: ${p.crop?.name} (${p.finalPayableQuantity} ${p.weightUnit})%0AAmount: ₹${(p.grossAmountPaise / 100).toFixed(2)}%0ARemaining Payable: ₹${(p.remainingPayablePaise / 100).toFixed(2)}`;
    window.open(`https://wa.me/91${p.farmer?.mobile}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Crop Purchases</h2>

      <form onSubmit={handleCreate} className="rounded-xl bg-white p-5 border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select required value={form.farmerId} onChange={(e) => setForm({ ...form, farmerId: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
            <option value="">Select Farmer</option>
            {farmers.map((f) => <option key={f._id} value={f._id}>{f.name} ({f.farmerId})</option>)}
          </select>
          <select required value={form.cropId} onChange={(e) => setForm({ ...form, cropId: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
            <option value="">Select Crop</option>
            {crops.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.unit})</option>)}
          </select>
          <select required value={form.seasonId} onChange={(e) => setForm({ ...form, seasonId: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
            <option value="">Select Season</option>
            {seasons.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <input required type="number" step="0.01" placeholder="Gross Weight" value={form.grossWeight} onChange={(e) => setForm({ ...form, grossWeight: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Tare Weight" value={form.tareWeight} onChange={(e) => setForm({ ...form, tareWeight: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Qty Deduction" value={form.quantityDeduction} onChange={(e) => setForm({ ...form, quantityDeduction: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input required type="number" step="0.01" placeholder="Ref Rate (₹)" value={form.referenceRate} onChange={(e) => setForm({ ...form, referenceRate: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Rate Deduction (₹)" value={form.rateDeduction} onChange={(e) => setForm({ ...form, rateDeduction: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Advance Adjusted (₹)" value={form.advanceAdjusted} onChange={(e) => setForm({ ...form, advanceAdjusted: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder="Amount Paid (₹)" value={form.amountPaid} onChange={(e) => setForm({ ...form, amountPaid: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <select value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>

        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm flex flex-wrap gap-4 justify-between items-center">
          <span>Net Weight: <b>{netW.toFixed(2)}</b></span>
          <span>Final Qty: <b>{finalQty.toFixed(2)}</b></span>
          <span>Final Rate: <b>₹{finalRate.toFixed(2)}</b></span>
          <span>Gross Amt: <b>₹{grossAmt.toFixed(2)}</b></span>
          <span className="text-red-700">Remaining: <b>₹{remaining.toFixed(2)}</b></span>
          <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
            Confirm Purchase
          </button>
        </div>
      </form>

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3">No.</th>
              <th className="px-4 py-3">Farmer</th>
              <th className="px-4 py-3">Crop</th>
              <th className="px-4 py-3">Final Qty</th>
              <th className="px-4 py-3">Gross Amt</th>
              <th className="px-4 py-3">Remaining</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {purchases.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3 font-medium text-emerald-700">{p.purchaseNumber}</td>
                <td className="px-4 py-3">{p.farmer?.name}</td>
                <td className="px-4 py-3">{p.crop?.name}</td>
                <td className="px-4 py-3">{p.finalPayableQuantity} {p.weightUnit}</td>
                <td className="px-4 py-3 font-medium">{formatINR(p.grossAmountPaise)}</td>
                <td className="px-4 py-3 text-red-600">{formatINR(p.remainingPayablePaise)}</td>
                <td className="px-4 py-3 flex gap-3">
                  <a href={`/api/reports/purchases/${p._id}/pdf`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                    <FileDown className="h-4 w-4" /> PDF
                  </a>
                  <button onClick={() => shareWhatsApp(p)} className="text-emerald-600 hover:underline inline-flex items-center gap-1">
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PurchasesPage;
