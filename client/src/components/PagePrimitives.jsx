import { motion } from 'framer-motion';
import { Search, ChevronDown, X } from 'lucide-react';

export function PageFrame({ children }) {
  return <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="page-enter mx-auto w-full max-w-[1450px] p-4 sm:p-6">{children}</motion.div>;
}

export function PageHeader({ title, subtitle, tabs, activeTab, onTabChange, action, filter, children }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-start">
      <div className="min-w-0">
        <h1 className="text-[26px] font-extrabold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        {tabs?.length > 0 && (
          <div className="mt-4 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {tabs.map((tab) => <button key={tab} onClick={() => onTabChange(tab)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${activeTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{tab}</button>)}
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">{filter}{action}{children}</div>
    </div>
  );
}

export function Card({ children, className = '', ...props }) {
  return <section className={`card-hover rounded-2xl border border-slate-100 bg-white shadow-sm ${className}`} {...props}>{children}</section>;
}

export function StatCard({ label, value, note, Icon, tint = 'indigo', onClick, selected = false }) {
  const accents = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-700',
    sky: 'bg-sky-50 text-sky-700',
    red: 'bg-red-50 text-red-600',
  };
  return <Card onClick={onClick} className={`stat-card stat-card-${tint} p-4 sm:p-5 ${onClick ? 'cursor-pointer transition hover:-translate-y-0.5 hover:shadow-md' : ''} ${selected ? 'ring-2 ring-indigo-500' : ''}`}><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>{note && <p className="mt-1 text-xs text-slate-500">{note}</p>}{onClick && <p className="mt-1 text-[11px] font-bold text-indigo-600">{selected ? 'Details open - click to close' : 'Click for details'}</p>}</div><span className={`stat-icon grid h-11 w-11 shrink-0 place-items-center rounded-xl ${accents[tint]}`}><Icon size={20} /></span></div></Card>;
}

export function SearchBox({ value, onChange, placeholder = 'Search...' }) {
  return <label className="relative block min-w-[190px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" /></label>;
}

export function SelectFilter({ value, onChange, options, label }) {
  return <label className="relative"><span className="sr-only">{label}</span><select value={value} onChange={(event) => onChange(event.target.value)} className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-sm font-semibold text-slate-600 outline-none focus:border-indigo-400">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" /></label>;
}

export function Modal({ open, title, onClose, children, onSubmit, submitLabel = 'Save' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/35 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-xl rounded-2xl border border-slate-100 bg-white shadow-2xl">
        <form onSubmit={onSubmit}>
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h2 className="text-lg font-extrabold text-slate-900">{title}</h2><button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={17} /></button></header>
          <div className="space-y-4 p-5">{children}</div>
          <footer className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700">{submitLabel}</button></footer>
        </form>
      </section>
    </div>
  );
}

export const fieldClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';
export const labelClass = 'mb-1.5 block text-xs font-bold text-slate-600';
export const emptyClass = 'rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500';