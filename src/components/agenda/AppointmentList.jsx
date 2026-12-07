import { useState } from 'react';

const AppointmentList = ({ appointments, onEdit, onToggle, onDelete, busy }) => {
  const [confirmId, setConfirmId] = useState(null);
  if (!appointments.length) return <p className="my-4 text-sm text-slate-500">No hay actividades agendadas para este día.</p>;
  return <div className="mt-4 space-y-3">{appointments.map(job => <article key={job.id} className="wrap-break-words rounded-lg border border-emerald-200 border-l-4 border-l-emerald-500 p-3">
    <h4 className="font-bold text-slate-900">{job.time ? `${job.time.slice(0, 5)} hs · ` : ''}<span className={job.completed ? 'line-through' : ''}>{job.reference}</span></h4>
    <p className="text-sm text-slate-600">{[job.service, job.client, job.phone, job.address].filter(Boolean).join(' · ')}</p>
    {job.description && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{job.description}</p>}
    {job.completed && <p className="mt-1 text-xs font-semibold text-emerald-700">Realizada</p>}
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" disabled={busy} onClick={() => onEdit(job)} className="rounded bg-sky-100 px-3 py-2 text-sm text-sky-800">Editar</button>
      <button type="button" disabled={busy} onClick={() => onToggle(job)} className="rounded bg-emerald-100 px-3 py-2 text-sm text-emerald-800">{job.completed ? 'Reabrir' : 'Marcar realizada'}</button>
      {confirmId === job.id ? <><button type="button" disabled={busy} onClick={async () => { await onDelete(job.id); setConfirmId(null); }} className="rounded bg-red-600 px-3 py-2 text-sm text-white">Confirmar eliminación</button><button type="button" onClick={() => setConfirmId(null)} className="rounded bg-slate-100 px-3 py-2 text-sm">Cancelar</button></> : <button type="button" disabled={busy} onClick={() => setConfirmId(job.id)} className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">Eliminar</button>}
    </div>
  </article>)}</div>;
};
export default AppointmentList;
