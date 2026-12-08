import { useEffect, useState } from 'react';
import { fetchProfitSummary } from '../../lib/appointmentsApi';
import { money } from '../../utils/budgetMath';

const currentMonth = () => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
  return `${parts.find(p => p.type === 'year').value}-${parts.find(p => p.type === 'month').value}-01`;
};

const ProfitSummary = ({ month, revision = 0, monthly = false, hidden = false, onToggleVisibility }) => {
  const period = month ?? currentMonth();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setResult(null);
    setError('');
    const load = async () => {
      try {
        const { data, error } = await fetchProfitSummary(period);
        if (error) throw error;
        if (active) setResult(data);
      } catch (err) {
        if (active) setError(err.message || 'Error de conexión');
      }
    };
    load();
    return () => { active = false; };
  }, [period, revision, retry]);
  const cards = monthly ? [
    ['Cobrado en el mes', 'month_paid'], ['Pendiente de cobro (actividades del mes)', 'pending_month'],
    ['Actividades realizadas', 'completed_month'], ['Actividades pendientes', 'open_month'],
  ] : [['Cobrado este mes', 'month_paid'], ['Pendiente de cobro (total)', 'pending_all'], ['Cobrado este año', 'year_paid']];
  return <section className="mt-4 rounded-xl bg-white p-4 shadow-sm" aria-label={monthly ? 'Resumen mensual' : 'Resumen de ganancias'}>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h3 className="font-bold text-slate-900">{monthly ? 'Resumen del mes seleccionado' : 'Ganancias'}</h3>
      {onToggleVisibility && <button type="button" onClick={onToggleVisibility} aria-pressed={hidden} className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700">{hidden ? 'Mostrar importes' : 'Ocultar importes'}</button>}
    </div>
    {error ? <p role="alert" className="text-sm text-red-700">No se pudo cargar el resumen. <button type="button" onClick={() => setRetry(n => n + 1)} className="underline">Reintentar</button></p> : !result ? <p role="status" className="text-sm text-slate-500">Calculando resumen...</p> : <div className={`grid grid-cols-1 gap-2 ${monthly ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
      {cards.map(([label, key]) => {
        const count = key.endsWith('_month') && (key.startsWith('completed') || key.startsWith('open'));
        const pending = key.startsWith('pending');
        return <div key={key} className={`min-w-0 rounded-lg p-3 ${count ? 'bg-slate-100 text-slate-700' : pending ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'}`}>
          <p className="text-xs font-medium">{label}</p><p className="mt-1 wrap-break-words text-xl font-bold">{count ? result[key] : hidden ? '••••••' : money(Number(result[key]))}</p>
        </div>;
      })}
    </div>}
    <p className="mt-2 text-xs text-slate-500">Los importes cobrados se suman por fecha de cobro, no por fecha del trabajo.</p>
  </section>;
};
export default ProfitSummary;
