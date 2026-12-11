import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import { useLanguage } from '../hooks/useLanguage';

const CropsSeasonsPage = () => {
  const { t } = useLanguage();
  const [crops, setCrops] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [cropForm, setCropForm] = useState({ name: '', localName: '', unit: 'quintal', standardRate: '', defaultRateDeduction: '2' });
  const [seasonForm, setSeasonForm] = useState({ name: '', type: 'Rabi', startDate: '' });

  const loadData = async () => {
    try {
      const [cRes, sRes] = await Promise.all([api.get('/master/crops'), api.get('/master/seasons')]);
      setCrops(cRes.data.data.crops || []);
      setSeasons(sRes.data.data.seasons || []);
    } catch {
      toast.error('Failed to load crops & seasons');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addCrop = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/crops', {
        ...cropForm,
        standardRate: Number(cropForm.standardRate || 0),
        defaultRateDeduction: Number(cropForm.defaultRateDeduction || 0),
      });
      toast.success('Crop added');
      setCropForm({ name: '', localName: '', unit: 'quintal', standardRate: '', defaultRateDeduction: '2' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding crop');
    }
  };

  const addSeason = async (e) => {
    e.preventDefault();
    try {
      await api.post('/master/seasons', seasonForm);
      toast.success('Season added');
      setSeasonForm({ name: '', type: 'Rabi', startDate: '' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding season');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{t.cropsHeading}</h2>
        <form onSubmit={addCrop} className="rounded-xl bg-white p-4 border border-slate-200 grid grid-cols-2 gap-3">
          <input required placeholder={t.cropNamePh} value={cropForm.name} onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input placeholder={t.localNamePh} value={cropForm.localName} onChange={(e) => setCropForm({ ...cropForm, localName: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <select value={cropForm.unit} onChange={(e) => setCropForm({ ...cropForm, unit: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
            <option value="quintal">{t.quintal}</option>
            <option value="kg">{t.kg}</option>
          </select>
          <input type="number" step="0.01" placeholder={t.standardRatePh} value={cropForm.standardRate} onChange={(e) => setCropForm({ ...cropForm, standardRate: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <input type="number" step="0.01" placeholder={t.defaultDeductionPh} value={cropForm.defaultRateDeduction} onChange={(e) => setCropForm({ ...cropForm, defaultRateDeduction: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">{t.addCrop}</button>
        </form>
        <div className="rounded-xl bg-white border border-slate-200 divide-y">
          {crops.map((c) => (
            <div key={c._id} className="p-3 flex justify-between items-center text-sm">
              <div>
                <span className="font-semibold">{c.name}</span> {c.localName && <span className="text-slate-500">({c.localName})</span>}
                <p className="text-xs text-slate-500">Unit: {c.unit} | Default Deduction: {formatINR(c.defaultRateDeductionPaise)}</p>
              </div>
              <span className="text-xs font-medium text-emerald-700">{formatINR(c.standardRatePaise)}/{c.unit}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{t.seasonsHeading}</h2>
        <form onSubmit={addSeason} className="rounded-xl bg-white p-4 border border-slate-200 grid grid-cols-2 gap-3">
          <input required placeholder={t.seasonNamePh} value={seasonForm.name} onChange={(e) => setSeasonForm({ ...seasonForm, name: e.target.value })} className="rounded-lg border px-3 py-2 text-sm col-span-2" />
          <select value={seasonForm.type} onChange={(e) => setSeasonForm({ ...seasonForm, type: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
            <option value="Rabi">Rabi</option>
            <option value="Kharif">Kharif</option>
            <option value="Zaid">Zaid</option>
            <option value="Custom">Custom</option>
          </select>
          <input required type="date" value={seasonForm.startDate} onChange={(e) => setSeasonForm({ ...seasonForm, startDate: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
          <button type="submit" className="col-span-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">{t.addSeason}</button>
        </form>
        <div className="rounded-xl bg-white border border-slate-200 divide-y">
          {seasons.map((s) => (
            <div key={s._id} className="p-3 flex justify-between items-center text-sm">
              <div>
                <span className="font-semibold">{s.name}</span>
                <p className="text-xs text-slate-500">{s.type} | Start: {new Date(s.startDate).toLocaleDateString('en-IN')}</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">{s.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CropsSeasonsPage;
