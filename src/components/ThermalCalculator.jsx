import { useState } from 'react';
import { thermalRows, REGION_FACTOR } from '../data/thermalFactors';
import { calculateThermal, rowTotal } from '../utils/thermalMath';

const format = (value) => value.toLocaleString('es-AR', { maximumFractionDigits: 2 });
const groups = [...new Set(thermalRows.map((row) => row.group))];
const field = 'mt-1 w-full rounded-md border border-slate-300 bg-white p-2 text-base text-slate-900 focus:border-sky-500';
// Ayudas para el público general. No modifican los coeficientes de la planilla.
const groupHelp = [
  ['Superficie de vidrio (m²)', 'Medí el ancho y el alto del vidrio en metros y multiplicalos. Ejemplo: 2 m × 1,5 m = 3 m². Si hay varias ventanas con la misma orientación, sombra y tipo de vidrio, sumá sus superficies. La orientación es hacia donde mira la ventana desde el interior. Si no la conocés, usá una brújula.'],
  ['Superficie de vidrio (m²)', 'Volvé a contar todas las ventanas que separan el ambiente del exterior o de espacios más calientes, incluso las que ya cargaste en el paso anterior. Aquí se calcula otro tipo de ingreso de calor. Sumá ancho × alto de cada vidrio según sea simple o doble (DVH).'],
  ['Largo de pared (metros lineales)', 'Medí únicamente el largo horizontal de cada pared, de extremo a extremo. Una pared de 4 m de largo y 3 m de alto se carga como 4, NO como 12 m². Separá las paredes exteriores que miran al sur de las demás. Las interiores solo se cuentan cuando separan el ambiente a refrigerar de otro sin climatización.'],
  ['Superficie de techo (m²)', 'Medí el largo y el ancho de la superficie del techo o cielorraso. Para uno horizontal de 4 m × 3 m, ingresá 12 m². Elegí el tipo que corresponda a cada sector; no cargues la misma superficie en dos filas.'],
  ['Superficie de piso (m²)', 'Multiplicá el largo por el ancho del piso. Ejemplo: 4 m × 3 m = 12 m². Si el piso está directamente sobre tierra, dejá este campo vacío o en cero.'],
  ['Cantidad de personas', 'Ingresá cuántas personas suelen estar simultáneamente en el ambiente cuando se utiliza el aire acondicionado. Ejemplo: 3 personas = 3.'],
  ['Potencia eléctrica (W)', 'Sumá la potencia eléctrica de los equipos y luces que funcionan habitualmente al mismo tiempo en el ambiente. Consultá sus etiquetas. Ejemplo: 100 W + 60 W = 160 W. No ingreses kWh ni la capacidad frigorífica del aire acondicionado que querés dimensionar.'],
  ['Ancho de abertura (metros lineales)', 'Medí solo el ancho libre de cada paso que permanece abierto hacia un espacio sin climatizar, por ejemplo un arco o un pasillo sin puerta. Una abertura de 0,90 m de ancho por 2 m de alto se carga como 0,90, NO como 1,80 m². Sumá los anchos de las aberturas que correspondan.'],
];
const rowHelp = {
  18: 'Un solo vidrio.', 19: 'Dos vidrios separados por una cámara (DVH).',
  21: 'Paredes que dan al exterior y miran al sur.',
  22: 'Paredes que dan al exterior y miran a cualquier otra orientación.',
  23: 'Paredes que separan este ambiente de otro sin climatizar; no contar las que separan dos espacios acondicionados.',
  25: 'Techo expuesto sin aislante térmico.',
  26: 'Techo con aislante térmico de 25 mm según la planilla.',
  27: 'Hay otro ambiente ocupado por encima, por ejemplo otro departamento.',
  28: 'Hay un altillo o entretecho y el cielorraso tiene aislación.',
  29: 'Hay un altillo o entretecho y el cielorraso no tiene aislación.',
};
const optionLabels = {
  'Noche': 'Noche (sin sol)',
  'Sin sombra': 'Sin sombra (sol directo sobre el vidrio)',
  'Sombra interior': 'Sombra interior (cortinas o persianas internas)',
  'Sombra exterior': 'Sombra exterior (toldos, aleros o persianas externas)',
  'Día · construcción liviana': 'Día · pared liviana (ej. paneles livianos)',
  'Día · construcción pesada': 'Día · pared pesada (ej. mampostería maciza)',
};
const quantityLabel = (row) => ({
  'm²': 'Superficie en metros cuadrados (m²)',
  'm lineal': 'Largo en metros lineales (m)',
  'm de ancho': 'Ancho en metros lineales (m)',
  'personas': 'Cantidad de personas',
  'W': 'Potencia eléctrica total (W)',
}[row.unit] ?? `Cantidad (${row.unit})`);

const ThermalCalculator = () => {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState({});
  const [region, setRegion] = useState(String(REGION_FACTOR));
  const update = (id, key, value) => setEntries((prev) => ({ ...prev, [id]: { ...prev[id], [key]: value } }));
  const result = calculateThermal(entries, region);
  const reset = () => { setEntries({}); setRegion(String(REGION_FACTOR)); };
  const loadExample = () => {
    setEntries(Object.fromEntries(thermalRows.map((row) => [row.id, { quantity: String(row.example), option: row.default, glass: 1 }])));
    setRegion(String(REGION_FACTOR));
  };
  return (
    <div className="mt-5">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="rounded-lg bg-sky-700 px-5 py-3 font-semibold text-white hover:bg-sky-600">{open ? 'Ocultar calculadora' : 'Realizar cálculo térmico sin cargo'}</button>
      {open && <div className="mt-4 rounded-xl bg-slate-100 p-3 text-slate-900 sm:p-6">
        <h3 className="text-xl font-bold">Estimación térmica</h3>
        <p className="mt-2 text-sm text-slate-600">Calculá un ambiente por vez. Completá solo las filas que correspondan. Los campos vacíos equivalen a cero. Usá metros para medir y elegí las condiciones reales de uso; si buscás refrigerar durante el día, no selecciones Noche para reducir el resultado.</p>
        <div className="mt-4 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm"><strong>Antes de empezar: no es lo mismo m que m².</strong><p className="mt-1">Metro lineal (m): una sola medida de largo o ancho. Metro cuadrado (m²): dos medidas multiplicadas. Ejemplo: 4 m de largo × 3 m de ancho = 12 m².</p></div>
        <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={loadExample} className="rounded-md border border-sky-700 px-3 py-2 text-sky-800">Cargar ejemplo de la planilla</button><button type="button" onClick={reset} className="rounded-md border border-slate-400 px-3 py-2">Limpiar</button></div>
        {groups.map((group, index) => <fieldset key={group} className="mt-5 rounded-lg border border-slate-300 bg-white p-3">
          <legend className="px-2 font-bold text-sky-800">{index + 1}. {group}</legend>
          <div className="mb-2 rounded-md bg-sky-50 p-3 text-sm text-slate-700"><strong className="block text-sky-900">{groupHelp[index][0]}</strong><p className="mt-1">{groupHelp[index][1]}</p>{index === 0 && <p className="mt-2">Sin sombra: el sol llega al vidrio. Sombra interior: la protección está detrás del vidrio, dentro del ambiente. Sombra exterior: la protección está antes del vidrio, afuera. Considerá si realmente cubre la ventana durante las horas de uso. Si hay distintas condiciones para una misma orientación, esta versión no permite separarlas: consultá al técnico.</p>}{index === 2 && <p className="mt-2">Construcción liviana y pesada son categorías de la planilla. Si no conocés la composición de la pared, consultá antes de elegir.</p>}</div>
          {thermalRows.filter((row) => row.group === group).map((row) => {
            const entry = entries[row.id] ?? {};
            const option = entry.option ?? row.default;
            return <div key={row.id} className="grid gap-2 border-b border-slate-200 py-3 last:border-0 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              <div className="font-semibold sm:col-span-2 lg:col-span-1">{row.label}{rowHelp[row.id] && <p className="mt-1 text-xs font-normal text-slate-600">{rowHelp[row.id]}</p>}</div>
              <label className="text-sm">{quantityLabel(row)}<input type="number" min="0" step={row.id === 31 ? '1' : 'any'} value={entry.quantity ?? ''} placeholder="0" onChange={(e) => update(row.id, 'quantity', e.target.value)} className={field}/></label>
              <label className="text-sm">{row.options.length === 1 ? "Factor de cálculo fijo" : "Elegí la condición"}<select disabled={row.options.length === 1} value={option} onChange={(e) => update(row.id, 'option', Number(e.target.value))} className={field}>{row.options.map((o, i) => <option key={i} value={i}>{optionLabels[o.label] ?? o.label} · {format(o.factor)}</option>)}</select></label>
              <div className="rounded bg-sky-50 p-2 text-right text-sm text-sky-900"><span className="block">Carga (kcal/h)</span><strong>{format(rowTotal(row, entry))}</strong></div>
              {row.solar && <label className="text-sm sm:col-span-2 lg:col-span-4">Tipo de vidrio (radiación solar)<select value={entry.glass ?? 1} onChange={(e) => update(row.id, 'glass', Number(e.target.value))} className={field}><option value={1}>Vidrio simple (una hoja) × 1</option><option value={0.8}>Vidrio doble (DVH) × 0,8</option><option value={0.5}>Ladrillos de vidrio × 0,5</option></select></label>}
            </div>;
          })}
        </fieldset>)}
        <label className="mt-5 block text-sm font-semibold">Factor de región<input type="number" min="0.01" step="any" value={region} onChange={(e) => setRegion(e.target.value)} className={field}/></label>
        <p className="mt-1 text-xs text-slate-600">Este número ajusta el cálculo según la región climática. 0,95 es el valor del ejemplo de la planilla, no una constante universal. Si no conocés el factor de tu localidad, consultá al técnico antes de tomar una decisión de compra.</p>
        <div aria-live="polite" className="mt-5 rounded-xl bg-slate-900 p-5 text-white"><p className="text-sm text-slate-300">Carga total sin corrección: {format(result.base)} kcal/h</p><p className="mt-3 text-sm text-sky-300">Carga térmica corregida</p><p className="text-2xl font-bold">{format(result.corrected)} kcal/h</p><p className="mt-2 text-lg">{format(result.watts)} W frigoríficos</p></div>
        <p className="mt-3 text-xs text-slate-600">Estimación orientativa según la planilla de referencia. Requiere revisión técnica antes de elegir un equipo. Los watts indicados corresponden a capacidad frigorífica, no a consumo eléctrico.</p>
      </div>}
    </div>
  );
};
export default ThermalCalculator;
