import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, Headphones, Pause, PhoneCall, PhoneMissed, Timer, Volume2, X } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, PageFrame, PageHeader, SearchBox, SelectFilter, StatCard } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { downloadCsv } from '../utils/exportCsv';
import { getStored } from '../utils/storage';

function durationLabel(seconds) { return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }

export default function CallHistory() {
  const [calls] = useState(() => getStored('calls'));
  const [range, setRange] = useState('7 Days');
  const [activeTab, setActiveTab] = useState('All calls');
  const [outcome, setOutcome] = useState('All outcomes');
  const [search, setSearch] = useState('');
  const [playingId, setPlayingId] = useState(null);
  const [progress, setProgress] = useState({});
  const [selectedCard, setSelectedCard] = useState(null);
  const toast = useToast();

  useEffect(() => {
    if (!playingId) return undefined;
    const timer = window.setInterval(() => {
      setProgress((current) => {
        const nextValue = Math.min(100, (current[playingId] || 0) + 4);
        if (nextValue >= 100) window.setTimeout(() => setPlayingId((id) => id === playingId ? null : id), 0);
        return { ...current, [playingId]: nextValue };
      });
    }, 350);
    return () => window.clearInterval(timer);
  }, [playingId]);

  const days = range === 'Today' ? 1 : range === '7 Days' ? 7 : 30;
  const filtered = useMemo(() => calls.filter((call) => {
    const age = Date.now() - new Date(call.date).getTime();
    const matchesDate = age <= days * 86400000;
    const matchesOutcome = outcome === 'All outcomes' || call.outcome === outcome;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [call.name, call.phone, call.agent].some((value) => value?.toLowerCase().includes(query));
    return matchesDate && matchesOutcome && matchesSearch && (activeTab === 'All calls' || call.recording);
  }), [calls, days, outcome, search, activeTab]);

  const chartData = useMemo(() => {
    const slots = days === 1 ? 8 : days === 7 ? 7 : 6;
    const interval = days === 1 ? 3 * 3600000 : days === 7 ? 86400000 : 5 * 86400000;
    return Array.from({ length: slots }, (_, index) => {
      const start = Date.now() - (slots - index) * interval;
      const end = start + interval;
      const segment = calls.filter((call) => new Date(call.date).getTime() >= start && new Date(call.date).getTime() < end);
      return {
        label: days === 1 ? `${String(Math.floor((new Date(start).getHours() + 3) % 24)).padStart(2, '0')}:00` : new Date(start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        calls: segment.length,
        connected: segment.filter((call) => call.outcome === 'Connected').length,
      };
    });
  }, [calls, days]);

  const connected = filtered.filter((call) => call.outcome === 'Connected').length;
  const missed = filtered.filter((call) => call.outcome === 'Missed' || call.outcome === 'No Answer').length;
  const avg = filtered.length ? Math.round(filtered.reduce((sum, call) => sum + Number(call.duration || 0), 0) / filtered.length) : 0;
  const stats = [
    { label: 'Total Calls', value: filtered.length, note: `In the last ${range.toLowerCase()} - Click for details`, Icon: PhoneCall, tint: 'indigo' },
    { label: 'Connected', value: connected, note: 'Successful conversations - Click for details', Icon: Headphones, tint: 'emerald' },
    { label: 'Missed', value: missed, note: 'Missed or unanswered - Click for details', Icon: PhoneMissed, tint: 'red' },
    { label: 'Avg Duration', value: durationLabel(avg), note: 'Average call length - Click for details', Icon: Timer, tint: 'amber' },
  ];

  const detailCalls = useMemo(() => {
    if (!selectedCard) return [];
    if (selectedCard === 'Connected') return filtered.filter((call) => call.outcome === 'Connected');
    if (selectedCard === 'Missed') return filtered.filter((call) => call.outcome === 'Missed' || call.outcome === 'No Answer');
    if (selectedCard === 'Avg Duration') return [...filtered].sort((a, b) => Number(b.duration || 0) - Number(a.duration || 0));
    return filtered;
  }, [filtered, selectedCard]);

  function play(call) {
    if (playingId === call.id) { setPlayingId(null); return; }
    if (!call.duration) { toast('There is no recording for this call', 'error'); return; }
    setProgress((current) => ({ ...current, [call.id]: 0 }));
    setPlayingId(call.id);
  }

  const callsTable = (list) => (
    <div className="overflow-x-auto"><table className="w-full min-w-[790px] text-left"><thead className="bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Person</th><th className="px-4 py-3">Agent</th><th className="px-4 py-3">Outcome</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Date and time</th><th className="px-4 py-3">Recording</th></tr></thead><tbody className="divide-y divide-slate-100">{list.map((call) => <tr key={call.id} className="hover:bg-indigo-50/30"><td className="px-5 py-3.5"><span className="block text-sm font-bold text-slate-800">{call.name}</span><span className="mt-1 block text-xs text-slate-400">{call.phone}</span></td><td className="px-4 py-3.5 text-sm text-slate-600">{call.agent}</td><td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${call.outcome === 'Connected' ? 'bg-emerald-50 text-emerald-700' : call.outcome === 'Busy' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-600'}`}>{call.outcome}</span></td><td className="px-4 py-3.5 text-sm text-slate-600">{durationLabel(call.duration)}</td><td className="px-4 py-3.5 text-xs text-slate-500">{new Date(call.date).toLocaleString()}</td><td className="px-4 py-3.5"><div className="flex min-w-[110px] items-center gap-2"><button onClick={() => play(call)} aria-label={`${playingId === call.id ? 'Pause' : 'Play'} recording for ${call.name}`} className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100">{playingId === call.id ? <Pause size={15} /> : <Volume2 size={15} />}</button><div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress[call.id] || 0}%` }} /></div></div></td></tr>)}</tbody></table>{list.length === 0 && <div className="p-10 text-center text-sm text-slate-500">Is card me koi record nahi hai.</div>}</div>
  );

  return <PageFrame>
    <PageHeader title="Call History" subtitle="Review team conversations, outcomes, and call recordings." tabs={['All calls', 'Recordings']} activeTab={activeTab} onTabChange={setActiveTab}
      filter={<SelectFilter label="Date range" value={range} onChange={setRange} options={['Today', '7 Days', '30 Days'].map((value) => ({ value, label: value }))} />}
      action={<button onClick={() => { downloadCsv('dialmitra-call-history.csv', filtered.map((call) => ({ ...call, duration: durationLabel(call.duration) })), [['name', 'Name'], ['phone', 'Phone'], ['agent', 'Agent'], ['outcome', 'Outcome'], ['duration', 'Duration'], ['date', 'Date']]); toast('Call history exported'); }} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"><ArrowDownToLine size={16} />Export CSV</button>}
    />
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <button key={stat.label} type="button" onClick={() => setSelectedCard(selectedCard === stat.label ? null : stat.label)} className={`cursor-pointer text-left transition hover:-translate-y-0.5 ${selectedCard === stat.label ? 'rounded-2xl ring-2 ring-indigo-500' : ''}`}><StatCard {...stat} /></button>)}</div>

    {selectedCard && <Card className="mb-4 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 p-4"><div><h2 className="font-bold text-slate-900">{selectedCard} - Full Details</h2><p className="mt-1 text-xs text-slate-500">{detailCalls.length} records{selectedCard === 'Avg Duration' ? ` - Average: ${durationLabel(avg)}` : ''}</p></div><button onClick={() => setSelectedCard(null)} aria-label="Close details" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
      {callsTable(detailCalls)}
    </Card>}

    <div className="mb-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card className="p-4 sm:p-5"><div className="mb-3"><h2 className="font-bold text-slate-900">Call activity</h2><p className="mt-1 text-xs text-slate-500">Total calls compared with connected calls</p></div><div className="h-[240px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="callHistoryCallsGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent-color)" stopOpacity={0.3} /><stop offset="100%" stopColor="var(--accent-color)" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid stroke="#E8ECF4" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: 12, boxShadow: '0 12px 30px rgba(30, 41, 59, .12)' }} /><Area type="monotone" dataKey="calls" name="Calls" stroke="var(--accent-color)" fill="url(#callHistoryCallsGradient)" strokeWidth={2.5} animationDuration={750} /><Area type="monotone" dataKey="connected" name="Connected" stroke="#059669" fill="#059669" fillOpacity={0.06} strokeWidth={2.5} animationDuration={900} /></AreaChart></ResponsiveContainer></div></Card>
      <Card className="p-4 sm:p-5"><div className="mb-3"><h2 className="font-bold text-slate-900">Connected by period</h2><p className="mt-1 text-xs text-slate-500">Conversation outcomes for selected date range</p></div><div className="h-[240px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid stroke="#E8ECF4" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: 12, boxShadow: '0 12px 30px rgba(30, 41, 59, .12)' }} /><Bar dataKey="connected" name="Connected" fill="var(--accent-color)" radius={[6, 6, 0, 0]} animationDuration={750} /></BarChart></ResponsiveContainer></div></Card>
    </div>
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between"><div><h2 className="font-bold text-slate-900">{activeTab === 'Recordings' ? 'Call recordings' : 'Recent calls'}</h2><p className="mt-1 text-xs text-slate-500">{filtered.length} call records</p></div><div className="flex flex-wrap gap-2"><SearchBox value={search} onChange={setSearch} placeholder="Search name or phone" /><SelectFilter label="Filter outcome" value={outcome} onChange={setOutcome} options={['All outcomes', 'Connected', 'Missed', 'Busy', 'No Answer'].map((value) => ({ value, label: value }))} /></div></div>
      {callsTable(filtered)}
    </Card>
  </PageFrame>;
}