import { useMemo, useState } from 'react';
import { ArrowDownToLine, BarChart3, PhoneCall, Target, TrendingUp, Users } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, PageFrame, PageHeader, SelectFilter, StatCard } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { downloadCsv } from '../utils/exportCsv';
import { getStored, OPPORTUNITY_STAGES } from '../utils/storage';

const colors = ['#4F46E5', '#0EA5E9', '#D97706', '#059669', '#DC2626'];

export default function Insights() {
  const [range, setRange] = useState('7 Days');
  const [activeTab, setActiveTab] = useState('Calls');
  const [calls] = useState(() => getStored('calls'));
  const [opportunities] = useState(() => getStored('opportunities'));
  const [people] = useState(() => getStored('people'));
  const toast = useToast();
  const days = range === 'Today' ? 1 : range === '7 Days' ? 7 : 30;
  const filteredCalls = calls.filter((call) => Date.now() - new Date(call.date).getTime() <= days * 86400000);
  const callSeries = useMemo(() => {
    const slots = days === 1 ? 8 : days === 7 ? 7 : 6;
    const interval = days === 1 ? 3 * 3600000 : days === 7 ? 86400000 : 5 * 86400000;
    return Array.from({ length: slots }, (_, index) => {
      const start = Date.now() - (slots - index) * interval;
      const end = start + interval;
      const slice = filteredCalls.filter((call) => new Date(call.date).getTime() >= start && new Date(call.date).getTime() < end);
      return {
        label: days === 1 ? `${String((new Date(start).getHours() + 3) % 24).padStart(2, '0')}:00` : new Date(start).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        calls: slice.length,
        connected: slice.filter((call) => call.outcome === 'Connected').length,
      };
    });
  }, [filteredCalls, days]);
  const stageSeries = OPPORTUNITY_STAGES.map((stage) => ({ stage, count: opportunities.filter((item) => item.stage === stage).length }));
  const outcomes = ['Connected', 'Missed', 'Busy', 'No Answer'].map((name) => ({ name, value: filteredCalls.filter((call) => call.outcome === name).length })).filter((item) => item.value > 0);
  const topAgents = [...new Set(calls.map((call) => call.agent))].map((agent) => {
    const agentCalls = filteredCalls.filter((call) => call.agent === agent);
    return { agent, calls: agentCalls.length, connected: agentCalls.filter((call) => call.outcome === 'Connected').length, success: agentCalls.length ? Math.round(agentCalls.filter((call) => call.outcome === 'Connected').length / agentCalls.length * 100) : 0 };
  }).sort((a, b) => b.calls - a.calls);
  const connected = filteredCalls.filter((call) => call.outcome === 'Connected').length;
  const avgDuration = filteredCalls.length ? Math.round(filteredCalls.reduce((sum, call) => sum + call.duration, 0) / filteredCalls.length) : 0;
  const stats = [
    { label: 'Total Calls', value: filteredCalls.length, note: range, Icon: PhoneCall, tint: 'indigo' },
    { label: 'Connected Rate', value: `${filteredCalls.length ? Math.round(connected / filteredCalls.length * 100) : 0}%`, note: 'Calls connected', Icon: TrendingUp, tint: 'emerald' },
    { label: 'Open Opportunities', value: opportunities.length, note: 'Across all stages', Icon: Target, tint: 'sky' },
    { label: 'People', value: people.length, note: 'In your workspace', Icon: Users, tint: 'amber' },
  ];

  function exportReport() {
    const rows = filteredCalls.map((call) => ({ type: 'Call', name: call.name, stage: call.outcome, value: call.duration, date: new Date(call.date).toLocaleString() }));
    downloadCsv('dialmitra-insights.csv', rows, [['type', 'Record type'], ['name', 'Person'], ['stage', 'Outcome'], ['value', 'Duration seconds'], ['date', 'Date']]);
    toast('Insights report exported');
  }

  return <PageFrame>
    <PageHeader title="Insights" subtitle="Understand calling activity, opportunity progress, and team performance." tabs={['Calls', 'Opportunities', 'Agents']} activeTab={activeTab} onTabChange={setActiveTab}
      filter={<SelectFilter label="Date range" value={range} onChange={setRange} options={['Today', '7 Days', '30 Days'].map((value) => ({ value, label: value }))} />}
      action={<button onClick={exportReport} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"><ArrowDownToLine size={16} />Export Report</button>}
    />
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <StatCard key={stat.label} {...stat} />)}</div>
    {activeTab === 'Calls' && <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card className="p-4 sm:p-5"><h2 className="font-bold text-slate-900">Calls and connections</h2><p className="mt-1 text-xs text-slate-500">Conversation volume by date range</p><div className="mt-3 h-[250px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={callSeries}><defs><linearGradient id="insightsCallsGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent-color)" stopOpacity={0.3} /><stop offset="100%" stopColor="var(--accent-color)" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid stroke="#E8ECF4" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: 12, boxShadow: '0 12px 30px rgba(30, 41, 59, .12)' }} /><Area type="monotone" dataKey="calls" name="Calls" stroke="var(--accent-color)" fill="url(#insightsCallsGradient)" strokeWidth={2.5} animationDuration={750} /><Area type="monotone" dataKey="connected" name="Connected" stroke="#059669" fill="#059669" fillOpacity={0.06} strokeWidth={2.5} animationDuration={900} /></AreaChart></ResponsiveContainer></div></Card>
      <Card className="p-4 sm:p-5"><h2 className="font-bold text-slate-900">Call outcomes</h2><p className="mt-1 text-xs text-slate-500">Distribution in the selected range</p><div className="relative mt-2 h-[240px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={outcomes} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={4}>{outcomes.map((item, index) => <Cell key={item.name} fill={colors[index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 grid place-items-center"><div className="text-center"><p className="text-2xl font-extrabold text-slate-900">{filteredCalls.length}</p><p className="text-[11px] font-semibold text-slate-500">Total calls</p></div></div></div><div className="flex flex-wrap justify-center gap-x-4 gap-y-2">{outcomes.map((item, index) => <span key={item.name} className="flex items-center gap-1.5 text-xs text-slate-600"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: colors[index] }} />{item.name}: {item.value}</span>)}</div></Card>
    </div>}
    {activeTab === 'Opportunities' && <Card className="p-4 sm:p-5"><h2 className="font-bold text-slate-900">Opportunities by stage</h2><p className="mt-1 text-xs text-slate-500">Current distribution of open opportunities</p><div className="mt-3 h-[300px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={stageSeries}><CartesianGrid stroke="#E8ECF4" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="stage" tick={{ fontSize: 10, fill: '#7C8498' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: 12, boxShadow: '0 12px 30px rgba(30, 41, 59, .12)' }} /><Bar dataKey="count" name="Opportunities" fill="var(--accent-color)" radius={[6, 6, 0, 0]} animationDuration={750} /></BarChart></ResponsiveContainer></div></Card>}
    {activeTab === 'Agents' && <Card className="overflow-hidden"><div className="p-5"><h2 className="font-bold text-slate-900">Top agents</h2><p className="mt-1 text-xs text-slate-500">Call performance for {range.toLowerCase()}</p></div><div className="overflow-x-auto"><table className="w-full min-w-[400px] text-left"><thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Agent</th><th className="px-3 py-3">Calls</th><th className="px-3 py-3">Connected</th><th className="px-3 py-3">Rate</th></tr></thead><tbody className="divide-y divide-slate-100">{topAgents.map((agent) => <tr key={agent.agent}><td className="px-5 py-3.5 text-sm font-bold text-slate-800">{agent.agent}</td><td className="px-3 py-3.5 text-sm text-slate-600">{agent.calls}</td><td className="px-3 py-3.5 text-sm text-slate-600">{agent.connected}</td><td className="px-3 py-3.5 text-sm font-bold text-emerald-700">{agent.success}%</td></tr>)}</tbody></table>{topAgents.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No agent activity in this range.</p>}</div><div className="mx-5 mb-5 mt-4 flex items-center gap-2 rounded-xl bg-indigo-50 p-3 text-xs font-semibold text-indigo-700"><BarChart3 size={15} />Average call duration: {Math.floor(avgDuration / 60)}:{String(avgDuration % 60).padStart(2, '0')}</div></Card>}
  </PageFrame>;
}
