import { useState } from 'react';
import { previewPrices, validPrice } from '../../utils/priceMath';
import { money } from '../../utils/budgetMath';
const BulkPriceUpdate = ({ tasks, categories, busy, onApply }) => {
  const [category, setCategory] = useState('');
  const [percent, setPercent] = useState('10');
  const [rounding, setRounding] = useState('1000');
  const [preview, setPreview] = useState(null);
  const field = 'mt-1 w-full rounded-md border border-slate-300 p-2';
  const change = (setter, value) => { setter(value); setPreview(null); };
  return <details className="mt-5 rounded-lg border border-slate-200 p-4"><summary className="cursor-pointer font-bold text-sky-800">Actualización masiva</summary>
    <p className="mt-2 text-sm text-slate-600">Solo tareas activas con precio mayor a cero. Usá un porcentaje negativo para reducir precios.</p>
    <fieldset disabled={busy} className="mt-3 grid gap-3 sm:grid-cols-3">
      <label>Categoría<select className={field} value={category} onChange={e => change(setCategory,e.target.value)}><option value="">Todas</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Variación (%)<input type="number" min="-100" max="10000" step="0.01" className={field} value={percent} onChange={e => change(setPercent,e.target.value)} /></label>
      <label>Redondeo<select className={field} value={rounding} onChange={e => change(setRounding,e.target.value)}>{[['0.01','Centavos'],['1','$1'],['100','$100'],['500','$500'],['1000','$1.000']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <button type="button" onClick={() => setPreview(previewPrices(tasks,category,percent,rounding))} disabled={percent.trim()==='' || !Number.isFinite(Number(percent)) || Number(percent)<-100 || Number(percent)>10000} className="rounded bg-sky-700 px-3 py-2 text-white disabled:opacity-50">Previsualizar</button>
    </fieldset>
    {preview && <div className="mt-4"><p className="font-semibold">{preview.length} precios cambiarán</p>{preview.map(t => <div key={t.id} className="flex flex-wrap justify-between gap-2 border-b border-slate-100 py-2 text-sm"><span>{t.name}</span><span>{money(t.price)} → <strong>{money(t.newPrice)}</strong></span></div>)}
      {preview.some(t => !validPrice(t.newPrice)) && <p className="text-red-700">Hay precios fuera del rango permitido.</p>}
      <div className="mt-3 flex gap-2"><button type="button" disabled={busy || !preview.length || preview.some(t => !validPrice(t.newPrice))} onClick={async () => { if (await onApply(preview)) setPreview(null); }} className="rounded bg-emerald-700 px-3 py-2 text-white disabled:opacity-50">Confirmar actualización</button><button type="button" disabled={busy} onClick={() => setPreview(null)} className="rounded bg-slate-200 px-3 py-2">Cancelar</button></div>
    </div>}
  </details>;
};
export default BulkPriceUpdate;
