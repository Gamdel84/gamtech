import { useState } from 'react';
import LaborCalculator from './LaborCalculator';
import MaterialsCalculator, { createEmptyMaterial } from './MaterialsCalculator';
import { amount, money, lineTotal, MATERIAL_MARKUP, taskLabel, materialLabel, budgetNote } from '../utils/budgetMath';
import { generateBudgetPdf } from '../utils/generateBudgetPdf';

const TRAVEL_RATES = [0, 5, 8, 12];

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-sky-700';
const AdminQuickCalculator = ({ catalogActive }) => {
  const [clientName, setClientName] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [tasks, setTasks] = useState([]);
  const [materials, setMaterials] = useState(() => [createEmptyMaterial()]);
  const [labor, setLabor] = useState('');
  const [travelRate, setTravelRate] = useState(0);
  const [message, setMessage] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const validMaterials = materials.filter((m) => m.name.trim() || m.price !== '');
  const subtotalMaterials = validMaterials.reduce((sum,m) => sum+lineTotal(m),0);
  const laborAmount = amount(labor);
  const subtotalLabor = tasks.reduce((sum,t) => sum+lineTotal(t),0)+laborAmount;
  const materialsWithMarkup = subtotalMaterials*(1+MATERIAL_MARKUP);
  const subtotal = subtotalLabor + materialsWithMarkup;
  const travelAmount = subtotal * travelRate / 100;
  const total = Math.round((subtotal + travelAmount) * 100) / 100;
  const invalidNumber = (v) => String(v).trim() === '' || !Number.isFinite(Number(v)) || Number(v)<0;
  const validate = () => {
    if (tasks.some((t) => invalidNumber(t.price) || invalidNumber(t.quantity) || Number(t.quantity)<1 || !Number.isInteger(Number(t.quantity)))) {
      setMessage('Revisá los precios y cantidades de las tareas seleccionadas.'); return false;
    }
    if (validMaterials.some((m) => !m.name.trim() || invalidNumber(m.price) || invalidNumber(m.quantity) || Number(m.quantity)<=0)) {
      setMessage('Completá nombre, cantidad y precio de los materiales cargados.'); return false;
    }
    if (labor !== '' && invalidNumber(labor)) { setMessage('Revisá la mano de obra adicional.'); return false; }
    return true;
  };
  const handleClear = () => {
    setClientName(''); setTaskDescription(''); setTasks([]); setMaterials([createEmptyMaterial()]); setLabor(''); setTravelRate(0); setMessage(''); setResetKey((old) => old+1);
  };
  const buildBudgetText = () => {
    const taskLines = tasks.map((t) => `- ${taskLabel(t)}`);
    if (laborAmount > 0) taskLines.push('- Mano de obra adicional según descripción.');
    return `Presupuesto - GAM Soluciones Técnicas\n\nCliente: ${clientName.trim() || 'Sin especificar'}\nFecha: ${new Date().toLocaleDateString('es-AR')}\n\nDescripción de los trabajos:\n${taskDescription.trim() || 'Sin descripción detallada.'}\n\nDetalle de mano de obra:\n${taskLines.join('\n') || 'Según descripción de los trabajos.'}\n\nMateriales necesarios:\n${validMaterials.map((m) => `- ${materialLabel(m)}`).join('\n') || 'No incluye materiales o corren por cuenta del cliente.'}\n\n${validMaterials.length ? 'Materiales + mano de obra' : 'Mano de obra'}: ${money(total)}\n\n${budgetNote}`;
  };
  const handleCopyBudget = async () => {
    if (!validate()) return;
    try { await navigator.clipboard.writeText(buildBudgetText()); setMessage('Presupuesto copiado.'); }
    catch (error) { console.error(error); setMessage('No se pudo copiar automáticamente.'); }
  };
  const handleDownloadPdf = async () => {
    if (!validate()) return;
    setDownloading(true);
    try { await generateBudgetPdf({ clientName, taskDescription, tasks, materials: validMaterials, labor: laborAmount, total }); setMessage('PDF generado.'); }
    catch (error) { console.error(error); setMessage('No se pudo generar el PDF.'); }
    finally { setDownloading(false); }
  };
  return (
    <section className="mt-10 rounded-2xl bg-white p-4 text-slate-900 shadow-md sm:p-6">
      <h2 className="text-2xl font-bold">Formulario de presupuesto</h2>
      <div className="mt-6 grid gap-4" onChange={() => setMessage('')}>
        <label className="text-sm font-semibold">Cliente<input className={inputClass} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Ej: Juan Pérez" /></label>
        <label className="text-sm font-semibold">Descripción de los trabajos<textarea className={inputClass} rows="4" value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} placeholder="Ej: Reparación de fuga y puesta en funcionamiento del equipo..." /></label>
      </div>
      <div onChange={() => setMessage('')} onClick={() => setMessage('')}>
        <LaborCalculator catalogActive={catalogActive} key={resetKey} tasks={tasks} setTasks={setTasks} labor={labor} setLabor={setLabor} subtotal={subtotalLabor} />
        <MaterialsCalculator materials={materials} setMaterials={setMaterials} subtotal={subtotalMaterials} />
      </div>
      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-semibold">Viáticos (uso interno)</p>
        <div role="group" aria-label="Porcentaje de viáticos" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TRAVEL_RATES.map((rate) => (
            <button
              key={rate}
              type="button"
              aria-pressed={travelRate === rate}
              onClick={() => { setTravelRate(rate); setMessage(''); }}
              className={`rounded-md border px-3 py-2 text-sm font-semibold transition-colors ${travelRate === rate ? 'border-sky-700 bg-sky-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
            >
              {rate === 0 ? 'Sin viáticos' : `${rate}%`}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-600">Se incluye en el total, sin detallarse en el presupuesto del cliente.</p>
      </div>
      <div className="mt-6 rounded-xl bg-slate-900 p-5 text-white">
        <div className="flex justify-between gap-4 text-sm text-slate-300"><span>Mano de obra</span><strong>{money(subtotalLabor)}</strong></div>
        <div className="mt-2 flex justify-between gap-4 text-sm text-slate-300"><span>Materiales</span><strong>{money(materialsWithMarkup)}</strong></div>
        {travelRate > 0 && <div className="mt-2 flex justify-between gap-4 text-sm text-slate-300"><span>Viáticos ({travelRate}%)</span><strong>{money(travelAmount)}</strong></div>}
        <div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-slate-700 pt-4 text-xl font-bold"><span>Total final</span><span>{money(total)}</span></div>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={handleCopyBudget} className="rounded-md bg-emerald-500 px-5 py-3 font-semibold text-white hover:bg-emerald-600">Copiar presupuesto</button>
        <button type="button" onClick={handleDownloadPdf} disabled={downloading} className="rounded-md bg-sky-700 px-5 py-3 font-semibold text-white hover:bg-sky-800 disabled:opacity-50">{downloading ? 'Generando...' : 'Descargar PDF'}</button>
        <button type="button" onClick={handleClear} className="rounded-md bg-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-300">Limpiar</button>
      </div>
      {message && <p role="status" className="mt-3 text-sm font-medium text-slate-600">{message}</p>}
    </section>
  );
};
export default AdminQuickCalculator;
