import { useEffect, useState } from 'react';
import Calendar from './Calendar';
import AppointmentForm from './AppointmentForm';
import AppointmentList from './AppointmentList';
import { dateKey, parseDate, monthStart, moveMonth } from '../../utils/calendarUtils';
import { fetchAppointments, createAppointment, updateAppointment, removeAppointment } from '../../lib/appointmentsApi';

const emptyForm = (day) => ({ day, reference: '', time: '', client: '', phone: '', address: '', service: 'Climatización', description: '' });

const WorkAgenda = () => {
  const [selected, setSelected] = useState(() => dateKey(new Date()));
  const [month, setMonth] = useState(() => monthStart(new Date()));
  const [form, setForm] = useState(() => emptyForm(dateKey(new Date())));
  const [appointments, setAppointments] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [revision, setRevision] = useState(0);
  const start = dateKey(month);
  const end = dateKey(moveMonth(month, 1));

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data, error } = await fetchAppointments(start, end);
        if (error) throw error;
        if (active) setAppointments(data ?? []);
      } catch (err) {
        if (active) { setAppointments([]); setError(`No se pudo cargar la agenda: ${err.message}`); }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [start, end, revision]);

  const selectDay = (day) => {
    if (busy) return;
    setSelected(day);
    setMonth(monthStart(parseDate(day)));
    setEditing(null);
    setForm(emptyForm(day));
    setMessage('');
  };
  const changeField = (field, value) => setForm(current => ({ ...current, [field]: value }));
  const cancelEdit = () => { setEditing(null); setForm(emptyForm(selected)); };
  const edit = (job) => {
    setEditing(job.id);
    setForm({ day: job.day, reference: job.reference, time: job.time?.slice(0,5) ?? '', client: job.client ?? '', phone: job.phone ?? '', address: job.address ?? '', service: job.service, description: job.description ?? '' });
    setMessage('');
  };
  const mutate = async (action, success, after = () => {}) => {
    setBusy(true); setError(''); setMessage('');
    try {
      const { error } = await action();
      if (error) throw error;
      after();
      setMessage(success);
      setRevision(current => current + 1);
    } catch (err) {
      setError(`No se pudo completar la operación: ${err.message}`);
    } finally { setBusy(false); }
  };
  const save = async (event) => {
    event.preventDefault();
    if (busy) return;
    if (!form.reference.trim() || !form.day) { setError('Completá la referencia y la fecha.'); return; }
    const values = { ...form, reference: form.reference.trim(), time: form.time || null, client: form.client.trim(), phone: form.phone.trim(), address: form.address.trim(), description: form.description.trim() };
    await mutate(() => editing ? updateAppointment(editing, values) : createAppointment(values), editing ? 'Actividad actualizada.' : 'Actividad agendada.', () => {
      setSelected(values.day); setMonth(monthStart(parseDate(values.day))); setEditing(null); setForm(emptyForm(values.day));
    });
  };
  const toggle = (job) => mutate(() => updateAppointment(job.id, { completed: !job.completed }), job.completed ? 'Actividad reabierta.' : 'Actividad realizada.');
  const remove = (id) => mutate(() => removeAppointment(id), 'Actividad eliminada.', () => { if (editing === id) cancelEdit(); });
  const daily = appointments.filter(job => job.day === selected);
  return (
    <section className="mt-6 rounded-xl bg-white p-3 text-slate-900 shadow-md sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-2xl font-bold">Agenda de trabajos</h2><button type="button" disabled={busy || loading} onClick={() => setRevision(current => current + 1)} className="rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">Actualizar</button></div>
      <Calendar month={month} selected={selected} appointments={appointments.filter(job => job.day >= start && job.day < end)} onSelect={selectDay} onMonthChange={next => selectDay(dateKey(next))} />
      {error && <p role="alert" className="mt-3 rounded bg-red-100 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="mt-3 rounded bg-emerald-100 p-3 text-sm text-emerald-800">{message}</p>}
      <h3 className="mt-5 font-bold capitalize">{parseDate(selected).toLocaleDateString('es-AR', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}</h3>
      {loading ? <p className="my-3 text-sm text-slate-500">Cargando actividades...</p> : <AppointmentList key={selected} appointments={daily} onEdit={edit} onToggle={toggle} onDelete={remove} busy={busy} />}
      <AppointmentForm form={form} onChange={changeField} onSubmit={save} onCancel={cancelEdit} editing={editing !== null} busy={busy} />
    </section>
  );
};
export default WorkAgenda;
