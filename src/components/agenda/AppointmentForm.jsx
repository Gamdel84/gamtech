const fieldClass = 'mt-1 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none focus:border-sky-600';
const services = ['Climatización', 'Electricidad', 'Seguridad electrónica', 'Compra de materiales', 'Visita técnica', 'Tarea personal', 'Otro'];

const AppointmentForm = ({ form, onChange, onSubmit, onCancel, editing, busy }) => (
  <form onSubmit={onSubmit} className="mt-4 rounded-xl bg-slate-50 p-3 sm:p-5">
    <h3 className="mb-3 font-bold text-slate-900">{editing ? 'Editar actividad' : 'Agendar actividad'}</h3>
    <fieldset disabled={busy} className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="text-sm font-semibold sm:col-span-2">Referencia rápida *<input className={fieldClass} required maxLength={60} value={form.reference} onChange={e => onChange('reference', e.target.value)} placeholder="Ej: Pérez / Comprar materiales" /></label>
      <label className="text-sm font-semibold">Fecha *<input className={fieldClass} type="date" required value={form.day} onChange={e => onChange('day', e.target.value)} /></label>
      <label className="text-sm font-semibold">Horario<input className={fieldClass} type="time" value={form.time} onChange={e => onChange('time', e.target.value)} /></label>
      <label className="text-sm font-semibold">Cliente<input className={fieldClass} maxLength={120} value={form.client} onChange={e => onChange('client', e.target.value)} placeholder="Nombre del cliente" /></label>
      <label className="text-sm font-semibold">Teléfono<input className={fieldClass} type="tel" maxLength={60} value={form.phone} onChange={e => onChange('phone', e.target.value)} placeholder="Teléfono de contacto" /></label>
      <label className="text-sm font-semibold">Dirección<input className={fieldClass} maxLength={250} value={form.address} onChange={e => onChange('address', e.target.value)} placeholder="Lugar del trabajo" /></label>
      <label className="text-sm font-semibold">Tipo de actividad<select className={fieldClass} value={form.service} onChange={e => onChange('service', e.target.value)}>{services.map(service => <option key={service}>{service}</option>)}</select></label>
      <label className="text-sm font-semibold sm:col-span-2">Descripción<textarea className={fieldClass} rows={3} maxLength={2000} value={form.description} onChange={e => onChange('description', e.target.value)} placeholder="Detalles de la actividad..." /></label>
      <label className="text-sm font-semibold">Ganancia neta ($)<input className={fieldClass} type="number" min="0" max="9999999999.99" step="0.01" inputMode="decimal" value={form.profit} onChange={e => onChange('profit', e.target.value)} placeholder="Opcional" /></label>
      <label className="flex items-center gap-2 self-end rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"><input type="checkbox" className="size-5 accent-emerald-600" checked={form.paid} onChange={e => onChange('paid', e.target.checked)} />Cobrado</label>
      <p className="text-xs text-slate-500 sm:col-span-2">Ingresá la ganancia descontando gastos. Solo se suma al total cobrado si marcás Cobrado y guardás la actividad.</p>
      <div className="flex flex-wrap gap-2 sm:col-span-2"><button type="submit" className="rounded-md bg-sky-700 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Guardando...' : editing ? 'Guardar cambios' : 'Guardar actividad'}</button>{editing && <button type="button" onClick={onCancel} className="rounded-md bg-slate-200 px-4 py-3">Cancelar edición</button>}</div>
    </fieldset>
  </form>
);
export default AppointmentForm;
