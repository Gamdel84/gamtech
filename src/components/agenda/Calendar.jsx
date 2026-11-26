import { calendarDays, dateKey, moveMonth } from '../../utils/calendarUtils';

const Calendar = ({ month, selected, appointments, onSelect, onMonthChange }) => {
  const today = dateKey(new Date());
  const days = calendarDays(month);
  return (
    <div className="rounded-xl border border-slate-200 p-2 sm:p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button type="button" aria-label="Mes anterior" onClick={() => onMonthChange(moveMonth(month, -1))} className="rounded-md bg-slate-100 px-4 py-2">❮</button>
        <h3 className="font-bold capitalize text-slate-900">{month.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}</h3>
        <button type="button" aria-label="Mes siguiente" onClick={() => onMonthChange(moveMonth(month, 1))} className="rounded-md bg-slate-100 px-4 py-2">❯</button>
        <button type="button" onClick={() => onSelect(today)} className="rounded-md bg-sky-700 px-3 py-2 text-white">Hoy</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500">
        {['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(day => <div key={day}>{day}</div>)}
        {days.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} />;
          const jobs = appointments.filter(job => job.day === day);
          return (
            <button key={day} type="button" aria-pressed={selected === day} aria-label={`${day}: ${jobs.map(job => job.reference).join(', ') || 'Sin actividades'}`} onClick={() => onSelect(day)} className={`flex min-h-20 min-w-0 flex-col items-start gap-1 overflow-hidden rounded-md border p-1 text-left sm:p-2 ${jobs.length ? 'border-emerald-300 bg-emerald-100 text-emerald-900' : 'border-slate-200 bg-white text-slate-700'} ${selected === day ? 'ring-2 ring-sky-500 ring-inset' : ''}`}>
              <span className={`text-sm font-semibold ${day === today ? 'text-sky-700 underline' : ''}`}>{Number(day.slice(-2))}</span>
              {jobs.slice(0, 2).map(job => <span key={job.id} title={job.reference} className={`w-full truncate text-[10px] leading-tight sm:text-xs ${job.completed ? 'line-through opacity-60' : ''}`}>{job.reference}</span>)}
              {jobs.length > 2 && <span className="text-[10px]">+{jobs.length - 2} más</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-slate-600">Verde: día con actividades · Borde azul: día seleccionado · Tachado: realizada</p>
    </div>
  );
};
export default Calendar;
