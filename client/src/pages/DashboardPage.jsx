import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area } from 'recharts';
import { PhoneCall, UsersRound, Coffee, ClipboardList, CheckCircle2 } from 'lucide-react';
import { getRole, ROLE_DESC, ROLE_LABEL } from '../utils/roles';

const DATA = {
  today: [{ day: 'Mon', calls: 42, connected: 28 }, { day: 'Tue', calls: 58, connected: 35 }, { day: 'Wed', calls: 48, connected: 30 }, { day: 'Thu', calls: 72, connected: 48 }],
  week: [{ day: 'Mon', calls: 42, connected: 28 }, { day: 'Tue', calls: 58, connected: 35 }, { day: 'Wed', calls: 48, connected: 30 }, { day: 'Thu', calls: 72, connected: 48 }, { day: 'Fri', calls: 65, connected: 42 }, { day: 'Sat', calls: 38, connected: 22 }, { day: 'Sun', calls: 25, connected: 15 }],
  month: [{ day: 'W1', calls: 210, connected: 140 }, { day: 'W2', calls: 280, connected: 190 }, { day: 'W3', calls: 240, connected: 165 }, { day: 'W4', calls: 310, connected: 210 }],
};
const gaugeData = [{ name: 'Connected', value: 68, fill: 'var(--accent-color)' }];
const leadsByStage = [
  { label: 'Lead generated', value: 17, pct: '33.33%', dot: '#4F46E5', bg: '#EEF2FF' },
  { label: 'Calling', value: 0, pct: '0%', dot: '#0EA5E9', bg: '#F0F9FF' },
  { label: 'Interested', value: 1, pct: '1.96%', dot: '#D97706', bg: '#FFFBEB' },
  { label: 'Action', value: 0, pct: '0%', dot: '#059669', bg: '#ECFDF5' },
  { label: 'Follow-up', value: 5, pct: '9.80%', dot: '#DC2626', bg: '#FEF2F2' },
];
const teamMembers = [
  { n: 'Agent 1', s: 'Active', c: 48, col: '#059669' },
  { n: 'Agent 2', s: 'On Break', c: 32, col: '#D97706' },
  { n: 'Agent 3', s: 'Active', c: 55, col: '#059669' },
];

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('Overview');
  const [range, setRange] = useState('week');
  const [selectedCard, setSelectedCard] = useState(null);
  const navigate = useNavigate();
  const role = getRole();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    setUser(u);
  }, []);

  const chartData = DATA[range] || DATA.week;

  const tabsByRole = {
    admin: ['Overview', 'Calls', 'Data', 'Team'],
    manager: ['Overview', 'Calls', 'Data', 'Team'],
    team_leader: ['Overview', 'Calls', 'Data', 'Team'],
    agent: ['Overview', 'Calls', 'Data'],
  };

  const quickAccessByRole = {
    admin: [
      { label: 'Call History', path: '/call-logs', accent: '#4F46E5' },
      { label: 'Login Insights', path: '/reports', accent: '#0E7490' },
      { label: 'Upload Excel Sheet', path: '/leads', accent: '#059669' },
      { label: 'Create Drive', path: '/campaigns', accent: '#D97706' },
      { label: 'Add Lead', path: '/leads', accent: '#7C3AED' },
    ],
    manager: [
      { label: 'Call History', path: '/call-logs', accent: '#4F46E5' },
      { label: 'Team Insights', path: '/reports', accent: '#0E7490' },
      { label: 'Create Drive', path: '/campaigns', accent: '#D97706' },
      { label: 'Add Lead', path: '/leads', accent: '#7C3AED' },
      { label: 'Sales Flow', path: '/pipeline', accent: '#059669' },
    ],
    agent: [
      { label: 'My Call History', path: '/call-logs', accent: '#4F46E5' },
      { label: 'My Data', path: '/leads', accent: '#7C3AED' },
      { label: 'My Data', path: '/leads', accent: '#059669' },
      { label: 'WhatsApp', path: '/whatsapp', accent: '#0E7490' },
      { label: 'Mitra AI', path: '/ai-agent', accent: '#D97706' },
    ],
  };

  const tabs = tabsByRole[role] || tabsByRole.agent;
  const quickAccess = quickAccessByRole[role] || quickAccessByRole.agent;

  const tools = [
    { title: 'User Trends', desc: 'How your calls, conversations and breaks have evolved over time.', tag: 'ANALYTICS', path: '/reports', accent: '#4F46E5', bg: '#EEF2FF' },
    { title: 'Business Trend', desc: 'Insights on conversions, calls and what is driving results.', tag: 'INSIGHTS', path: '/reports', accent: '#059669', bg: '#ECFDF5' },
    { title: 'Workflow', desc: 'Create workflows to handle actions like WhatsApp messages and more.', tag: 'AUTOMATION', path: '/templates', accent: '#D97706', bg: '#FFFBEB' },
  ].filter(t => role === 'admin' || role === 'manager' || t.path === '/templates');

  const toggleCard = (label) => setSelectedCard(selectedCard === label ? null : label);
  const cardClass = (label) => `cursor-pointer text-left w-full ${selectedCard === label ? 'ring-2 ring-indigo-500' : ''}`;

  function detailRows() {
    if (!selectedCard) return [];
    if (selectedCard === 'Total Calls') return chartData.map(d => ({ name: d.day, detail: `${d.calls} calls`, extra: `${d.connected} connected` }));
    if (selectedCard === 'Connected') return chartData.map(d => ({ name: d.day, detail: `${d.connected} connected`, extra: `out of ${d.calls} calls` }));
    if (selectedCard === 'Active Agents') return teamMembers.filter(a => a.s === 'Active').map(a => ({ name: a.n, detail: a.s, extra: `${a.c} calls today` }));
    if (selectedCard === 'On-Break Agents') return teamMembers.filter(a => a.s === 'On Break').map(a => ({ name: a.n, detail: a.s, extra: `${a.c} calls today` }));
    if (selectedCard === 'Assigned') return leadsByStage.map(l => ({ name: l.label, detail: `${l.value} assigned`, extra: l.pct }));
    if (selectedCard === 'Completed') return leadsByStage.filter(l => ['Interested', 'Action', 'Follow-up'].includes(l.label)).map(l => ({ name: l.label, detail: `${l.value} completed`, extra: l.pct }));
    const stage = leadsByStage.find(l => l.label === selectedCard);
    if (stage) return [{ name: stage.label, detail: `${stage.value} records`, extra: stage.pct }];
    return [];
  }

  return (
    <div className="dashboard-page p-4 sm:p-6 max-w-[1450px] mx-auto w-full">
      <style>{`.card-hover{transition:all .25s ease}.card-hover:hover{transform:translateY(-3px);box-shadow:0 16px 30px rgba(79,70,229,.10)}`}</style>

      <div className="flex flex-wrap justify-between items-start gap-4 mb-5">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight text-slate-900">Welcome, {user?.name?.split(' ')[0] || 'User'}</h1>
          <p className="text-slate-500 text-sm mt-1">{ROLE_LABEL[role]} - {ROLE_DESC[role]}</p>
          <div className="flex max-w-full gap-1 overflow-x-auto bg-white border border-slate-200 rounded-xl p-1 mt-4 w-fit shadow-sm">
            {tabs.map(t => (
              <button key={t} onClick={() => setTab(t)} className="px-4 py-2 rounded-lg text-sm font-semibold transition" style={tab === t ? { background: '#4F46E5', color: '#fff' } : { color: '#64748B' }}>{t}</button>
            ))}
          </div>
        </div>
        <select value={range} onChange={(e) => setRange(e.target.value)} className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100">
          <option value="today">Today</option><option value="week">Last 7 Days</option><option value="month">Last 30 Days</option>
        </select>
      </div>

      {tab === 'Overview' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            <div className="card-hover bg-gradient-to-br from-indigo-50 via-white to-violet-50 rounded-2xl p-5 border border-indigo-100 shadow-sm">
              <div className="flex justify-between"><h3 className="font-bold">Call Overview</h3><button onClick={() => navigate('/call-logs')} className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-indigo-700">View Report</button></div>
              <button type="button" onClick={() => toggleCard('Connected')} className="relative block h-[185px] w-full cursor-pointer">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart cx="50%" cy="85%" innerRadius="72%" outerRadius="100%" barSize={16} data={gaugeData} startAngle={180} endAngle={0}>
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar dataKey="value" cornerRadius={12} background={{ fill: '#EEF2FF' }} animationDuration={800} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-1"><span className="text-[28px] font-extrabold text-indigo-700">68%</span><span className="text-xs text-slate-500 font-semibold">Connected - Click for details</span></div>
              </button>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <button type="button" onClick={() => toggleCard('Connected')} className={`flex items-center gap-3 rounded-xl bg-gradient-to-br from-indigo-100 to-white p-3 text-left ${cardClass('Connected')}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm"><PhoneCall size={17} /></span><span><span className="block text-2xl font-extrabold leading-none text-indigo-700">142</span><span className="mt-1 block text-[11px] font-bold text-indigo-600">CONNECTED</span></span></button>
                <button type="button" onClick={() => toggleCard('Total Calls')} className={`flex items-center gap-3 rounded-xl bg-gradient-to-br from-slate-100 to-white p-3 text-left ${cardClass('Total Calls')}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-700 text-white shadow-sm"><PhoneCall size={17} /></span><span><span className="block text-2xl font-extrabold leading-none text-slate-800">210</span><span className="mt-1 block text-[11px] font-bold text-slate-500">TOTAL CALLS</span></span></button>
              </div>
            </div>

            {(role === 'admin' || role === 'manager' || role === 'team_leader') && (
              <div className="card-hover bg-gradient-to-br from-emerald-50 via-white to-teal-50 rounded-2xl p-5 border border-emerald-100 shadow-sm">
                <h3 className="font-bold mb-4">Agent Activity</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => toggleCard('Active Agents')} className={`bg-gradient-to-br from-emerald-100 to-white border border-emerald-200 rounded-xl p-4 transition hover:-translate-y-0.5 ${cardClass('Active Agents')}`}><div className="flex items-center justify-between"><div className="text-[11px] font-bold text-emerald-700">ACTIVE AGENTS</div><UsersRound size={17} className="text-emerald-600" /></div><div className="text-[32px] font-extrabold mt-1 text-emerald-800">2 <span className="text-sm text-emerald-500">/ 7</span></div><div className="text-xs font-semibold mt-1 text-emerald-600">Live Now - Click</div></button>
                  <button type="button" onClick={() => toggleCard('On-Break Agents')} className={`bg-gradient-to-br from-amber-100 to-white border border-amber-200 rounded-xl p-4 transition hover:-translate-y-0.5 ${cardClass('On-Break Agents')}`}><div className="flex items-center justify-between"><div className="text-[11px] font-bold text-amber-700">ON-BREAK AGENTS</div><Coffee size={17} className="text-amber-600" /></div><div className="text-[32px] font-extrabold mt-1 text-amber-800">1 <span className="text-sm text-amber-500">/ 7</span></div><div className="text-xs font-semibold mt-1 text-amber-600">On Break - Click</div></button>
                </div>
                <button onClick={() => setTab('Team')} className="w-full mt-4 py-2.5 rounded-lg border border-slate-200 text-sm font-bold hover:bg-slate-50">View Team</button>
              </div>
            )}

            {role === 'agent' && (
              <div className="card-hover bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 rounded-2xl p-5 border border-violet-100 shadow-sm">
                <h3 className="font-bold mb-4">My Tasks Today</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => toggleCard('Assigned')} className={`bg-gradient-to-br from-indigo-100 to-white rounded-xl p-4 ${cardClass('Assigned')}`}><div className="flex items-center justify-between"><div className="text-[11px] font-bold text-indigo-700">ASSIGNED</div><ClipboardList size={17} className="text-indigo-600" /></div><div className="text-[32px] font-extrabold mt-1 text-indigo-800">24</div><div className="text-xs font-semibold text-indigo-600">Click for details</div></button>
                  <button type="button" onClick={() => toggleCard('Completed')} className={`bg-gradient-to-br from-emerald-100 to-white rounded-xl p-4 ${cardClass('Completed')}`}><div className="flex items-center justify-between"><div className="text-[11px] font-bold text-emerald-700">COMPLETED</div><CheckCircle2 size={17} className="text-emerald-600" /></div><div className="text-[32px] font-extrabold mt-1 text-emerald-800">16</div><div className="text-xs font-semibold text-emerald-600">Click for details</div></button>
                </div>
                <button onClick={() => navigate('/leads')} className="w-full mt-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-bold">Open My Data</button>
              </div>
            )}

            <div className="card-hover bg-gradient-to-br from-sky-50 via-white to-cyan-50 rounded-2xl p-5 border border-sky-100 shadow-sm">
              <div className="flex justify-between items-center mb-4"><h3 className="font-bold">Data by Stage</h3><button onClick={() => navigate('/leads')} className="text-xs font-bold text-indigo-600">View All</button></div>
              <div className="flex flex-col gap-2">
                {leadsByStage.map(l => (
                  <button key={l.label} onClick={() => toggleCard(l.label)} className={`flex justify-between items-center p-2.5 rounded-xl text-left hover:opacity-80 transition ${selectedCard === l.label ? 'ring-2 ring-indigo-500' : ''}`} style={{ background: l.bg }}>
                    <div className="flex items-center gap-3"><span className="w-2 h-7 rounded-full" style={{ background: l.dot }} /><div><div className="text-[18px] font-extrabold leading-none">{l.value}</div><div className="text-xs text-slate-500 mt-0.5">{l.label} - Click</div></div></div>
                    <span className="text-xs font-bold text-slate-600 bg-white px-2 py-1 rounded-full">{l.pct}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedCard && (
            <div className="mb-5 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div><h3 className="font-bold text-slate-900">{selectedCard} - Full Details</h3><p className="mt-1 text-xs text-slate-500">{detailRows().length} records</p></div>
                <div className="flex gap-2">
                  <button onClick={() => navigate(selectedCard.includes('Agent') ? '/reports' : selectedCard.includes('Call') || selectedCard === 'Connected' ? '/call-logs' : '/leads')} className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">Open Full Page</button>
                  <button onClick={() => setSelectedCard(null)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">Close</button>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {detailRows().map((row, index) => (
                  <div key={`${row.name}-${index}`} className="flex items-center justify-between px-5 py-3.5 text-sm hover:bg-slate-50">
                    <span className="font-bold text-slate-800">{row.name}</span>
                    <span className="text-slate-600">{row.detail}</span>
                    <span className="text-xs font-semibold text-slate-400">{row.extra}</span>
                  </div>
                ))}
                {detailRows().length === 0 && <div className="p-8 text-center text-sm text-slate-500">Is card me koi record nahi hai.</div>}
              </div>
            </div>
          )}

          <h3 className="font-bold text-[16px] mb-3">Tools to Improve Efficiency & Outcomes</h3>
          <div className="grid grid-cols-1 gap-4 mb-5 sm:grid-cols-2 xl:grid-cols-3">
            {tools.map(t => (
              <button key={t.title} onClick={() => navigate(t.path)} className="card-hover bg-white rounded-2xl p-5 border border-slate-100 shadow-sm text-left">
                <span className="text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full" style={{ background: t.bg, color: t.accent }}>{t.tag}</span>
                <h4 className="font-bold mt-3">{t.title}</h4>
                <p className="text-[13px] text-slate-500 leading-relaxed mt-1">{t.desc}</p>
                <div className="text-sm font-bold mt-3" style={{ color: t.accent }}>Explore</div>
              </button>
            ))}
          </div>

          <h3 className="font-bold text-[16px] mb-3">Quick Access</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {quickAccess.map((q, index) => (
              <button key={`${q.label}-${index}`} onClick={() => navigate(q.path)} className="card-hover bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-left">
                <span className="w-8 h-8 rounded-lg grid place-items-center text-white text-xs font-bold mb-3" style={{ background: q.accent }}>Go</span>
                <div className="font-bold text-[13px] leading-tight">{q.label}</div>
                <div className="text-xs text-slate-400 mt-2">Open</div>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {tab === 'Calls' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="flex justify-between mb-3"><h3 className="font-bold">Calls - {range}</h3><button onClick={() => navigate('/call-logs')} className="text-sm font-bold text-indigo-600">View Call History</button></div>
          <div className="h-[340px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="dashboardCallsGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent-color)" stopOpacity={0.34} /><stop offset="100%" stopColor="var(--accent-color)" stopOpacity={0.02} /></linearGradient><linearGradient id="dashboardConnectedGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10B981" stopOpacity={0.2} /><stop offset="100%" stopColor="#10B981" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#E8ECF4" vertical={false} /><XAxis dataKey="day" tick={{ fontSize: 12, fill: '#7C8498' }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 12, fill: '#7C8498' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: 12, boxShadow: '0 12px 30px rgba(30, 41, 59, .12)' }} /><Area type="monotone" dataKey="calls" stroke="var(--accent-color)" fill="url(#dashboardCallsGradient)" strokeWidth={2.5} animationDuration={750} /><Area type="monotone" dataKey="connected" stroke="#059669" fill="url(#dashboardConnectedGradient)" strokeWidth={2.5} animationDuration={900} /></AreaChart></ResponsiveContainer></div>
          <div className="mt-4 divide-y divide-slate-100">{chartData.map(d => <button key={d.day} onClick={() => { setTab('Overview'); setSelectedCard('Total Calls'); }} className="flex w-full items-center justify-between py-3 text-left text-sm hover:bg-slate-50"><span className="font-bold">{d.day}</span><span>{d.calls} calls</span><span className="text-emerald-600 font-semibold">{d.connected} connected</span></button>)}</div>
        </motion.div>
      )}

      {tab === 'Data' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <div className="flex justify-between mb-4"><h3 className="font-bold">Data by Stage</h3><button onClick={() => navigate('/leads')} className="text-sm font-bold text-indigo-600">Go to Data</button></div>
          <div className="h-[300px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={leadsByStage}><defs><linearGradient id="dashboardStageGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent-color)" stopOpacity={0.78} /><stop offset="100%" stopColor="var(--accent-color)" /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#E8ECF4" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7C8498' }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: '#7C8498' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: 12, boxShadow: '0 12px 30px rgba(30, 41, 59, .12)' }} /><Bar dataKey="value" fill="url(#dashboardStageGradient)" radius={[8, 8, 0, 0]} barSize={40} animationDuration={750} /></BarChart></ResponsiveContainer></div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{leadsByStage.map(l => <button key={l.label} onClick={() => { setTab('Overview'); setSelectedCard(l.label); }} className="rounded-xl p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm" style={{ background: l.bg }}><div className="text-lg font-extrabold">{l.value}</div><div className="text-xs text-slate-500">{l.label}</div></button>)}</div>
        </motion.div>
      )}

      {tab === 'Team' && ['admin', 'manager', 'team_leader'].includes(role) && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {teamMembers.map(a => (
              <button key={a.n} onClick={() => toggleCard(a.n)} className={`bg-white rounded-2xl p-5 border border-slate-100 shadow-sm text-left ${selectedCard === a.n ? 'ring-2 ring-indigo-500' : ''}`}>
                <div className="font-bold">{a.n}</div>
                <div className="text-xs mt-1 font-semibold" style={{ color: a.col }}>{a.s} - {a.c} calls today - Click for details</div>
              </button>
            ))}
          </div>
          {selectedCard && teamMembers.some(a => a.n === selectedCard) && (
            <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              {teamMembers.filter(a => a.n === selectedCard).map(a => <div key={a.n}><h3 className="font-bold">{a.n} - Full Details</h3><p className="mt-2 text-sm text-slate-600">Status: {a.s}</p><p className="text-sm text-slate-600">Calls today: {a.c}</p><button onClick={() => navigate('/reports')} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white">View Insights</button><button onClick={() => setSelectedCard(null)} className="ml-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-bold">Close</button></div>)}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}