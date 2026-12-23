import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarDays, CheckCircle2, CirclePause, CirclePlay, Megaphone, Plus, PhoneCall, Trash2 } from 'lucide-react';
import { Card, fieldClass, labelClass, Modal, PageFrame, PageHeader, SelectFilter, StatCard } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { getStored, makeId, setStored } from '../utils/storage';

const blankDrive = { name: '', type: 'Outbound calling', audience: '', date: '', script: '' };
const statusClass = { Active: 'bg-emerald-50 text-emerald-700', Paused: 'bg-amber-50 text-amber-700', Completed: 'bg-slate-100 text-slate-600' };

export default function Drives() {
  const [drives, setDrives] = useState(() => getStored('drives'));
  const [activeTab, setActiveTab] = useState('Drives');
  const [filter, setFilter] = useState('All statuses');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blankDrive);
  const location = useLocation();
  const toast = useToast();
  const visible = useMemo(() => filter === 'All statuses' ? drives : drives.filter((drive) => drive.status === filter), [drives, filter]);
  const calls = drives.reduce((sum, drive) => sum + Number(drive.calls || 0), 0);

  useEffect(() => {
    if (!location.state?.templateText) return;
    setForm({ ...blankDrive, script: location.state.templateText });
    setOpen(true);
    toast('Template loaded. Add the drive details and save.');
  }, [location.key, location.pathname, location.state, toast]);

  function persist(next) { setDrives(next); setStored('drives', next); }

  function createDrive(event) {
    event.preventDefault();
    const drive = { ...form, id: makeId('drive'), status: 'Active', calls: 0, target: 200, connected: 0 };
    persist([drive, ...drives]);
    setForm(blankDrive);
    setOpen(false);
    toast('Drive created and activated');
  }

  function toggleDrive(drive) {
    const status = drive.status === 'Active' ? 'Paused' : 'Active';
    persist(drives.map((item) => item.id === drive.id ? { ...item, status } : item));
    toast(`Drive ${status.toLowerCase()}`);
  }

  function deleteDrive(drive) {
    if (!window.confirm(`Delete the ${drive.name} drive?`)) return;
    persist(drives.filter((item) => item.id !== drive.id));
    toast('Drive deleted');
  }

  const stats = [
    { label: 'Total Drives', value: drives.length, note: 'Created in this workspace', Icon: Megaphone, tint: 'indigo' },
    { label: 'Active', value: drives.filter((drive) => drive.status === 'Active').length, note: 'Currently running', Icon: CirclePlay, tint: 'emerald' },
    { label: 'Completed', value: drives.filter((drive) => drive.status === 'Completed').length, note: 'Finished successfully', Icon: CheckCircle2, tint: 'sky' },
    { label: 'Total Calls', value: calls.toLocaleString('en-IN'), note: 'Across all drives', Icon: PhoneCall, tint: 'amber' },
  ];

  return <PageFrame>
    <PageHeader title="Drives" subtitle="Plan and track outbound calling activities across your team." tabs={['Drives', 'Performance']} activeTab={activeTab} onTabChange={setActiveTab}
      filter={<SelectFilter label="Filter by status" value={filter} onChange={setFilter} options={['All statuses', 'Active', 'Paused', 'Completed'].map((value) => ({ value, label: value }))} />}
      action={<button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Plus size={16} />Create Drive</button>}
    />
    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <StatCard key={stat.label} {...stat} />)}</div>
    {activeTab === 'Performance' ? <Card className="overflow-hidden">
      <div className="border-b border-slate-100 p-5"><h2 className="font-bold text-slate-900">Drive performance</h2><p className="mt-1 text-xs text-slate-500">Calls and connections by drive</p></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left"><thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Drive</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Calls / target</th><th className="px-4 py-3">Connected</th><th className="px-4 py-3">Progress</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map((drive) => <tr key={drive.id}><td className="px-5 py-3.5 text-sm font-bold text-slate-800">{drive.name}</td><td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass[drive.status] || statusClass.Paused}`}>{drive.status}</span></td><td className="px-4 py-3.5 text-sm text-slate-600">{drive.calls} / {drive.target}</td><td className="px-4 py-3.5 text-sm text-slate-600">{drive.connected}</td><td className="px-4 py-3.5 text-sm font-bold text-indigo-700">{drive.target ? Math.min(100, Math.round(drive.calls / drive.target * 100)) : 0}%</td></tr>)}</tbody></table></div>
      {visible.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No drive data for this filter.</p>}
    </Card> : <>
    <div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-slate-900">Your drives</h2><span className="text-xs font-semibold text-slate-500">{visible.length} displayed</span></div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 md:grid-cols-2">
      {visible.map((drive) => {
        const progress = drive.target ? Math.min(100, Math.round(drive.calls / drive.target * 100)) : 0;
        return <Card key={drive.id} className="p-5">
          <div className="flex items-start justify-between gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Megaphone size={20} /></span><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusClass[drive.status] || statusClass.Paused}`}>{drive.status}</span></div>
          <h3 className="mt-4 text-base font-extrabold text-slate-900">{drive.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{drive.type} | {drive.audience}</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500"><CalendarDays size={15} />{drive.date ? new Date(`${drive.date}T00:00:00`).toLocaleDateString() : 'Date not set'}</div>
          <div className="mt-5 flex items-center justify-between text-xs"><span className="font-bold text-slate-700">Call progress</span><span className="font-semibold text-slate-500">{drive.calls} / {drive.target}</span></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} /></div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-400"><span>{progress}% completed</span><span>{drive.connected} connected</span></div>
          <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
            {drive.status !== 'Completed' && <button onClick={() => toggleDrive(drive)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100">{drive.status === 'Active' ? <><CirclePause size={15} />Pause</> : <><CirclePlay size={15} />Start</>}</button>}
            <button onClick={() => deleteDrive(drive)} aria-label={`Delete ${drive.name}`} className="rounded-xl border border-slate-200 px-3 py-2.5 text-slate-500 hover:border-red-100 hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button>
          </div>
        </Card>;
      })}
      {visible.length === 0 && <Card className="col-span-full p-10 text-center text-sm text-slate-500">No drives match this status.</Card>}
    </div>
    </>}
    <Modal open={open} title="Create drive" onClose={() => setOpen(false)} onSubmit={createDrive} submitLabel="Create drive">
      <label><span className={labelClass}>Drive name</span><input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="New customer outreach" className={fieldClass} /></label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label><span className={labelClass}>Drive type</span><select className={fieldClass} value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}>{['Outbound calling', 'Renewal', 'Product launch', 'Follow-up', 'Customer survey'].map((type) => <option key={type}>{type}</option>)}</select></label>
        <label><span className={labelClass}>Start date</span><input required type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} className={fieldClass} /></label>
      </div>
      <label><span className={labelClass}>Audience</span><input required value={form.audience} onChange={(event) => setForm((current) => ({ ...current, audience: event.target.value }))} placeholder="New prospects or existing customers" className={fieldClass} /></label>
      <label><span className={labelClass}>Call script or notes</span><textarea rows={3} value={form.script} onChange={(event) => setForm((current) => ({ ...current, script: event.target.value }))} placeholder="Optional notes for this drive" className={fieldClass} /></label>
    </Modal>
  </PageFrame>;
}
