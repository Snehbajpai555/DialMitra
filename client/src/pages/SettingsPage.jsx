import { useMemo, useState } from 'react';
import { Bell, Building2, Check, CreditCard, Moon, Palette, ShieldCheck, Sun, UserRound } from 'lucide-react';
import { Card, fieldClass, labelClass, PageFrame, PageHeader } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { getStored, setStored } from '../utils/storage';
import { useTheme } from '../context/ThemeContext';

const tabs = [
  { label: 'Profile', Icon: UserRound },
  { label: 'Theme', Icon: Palette },
  { label: 'Workspace', Icon: Building2 },
  { label: 'Notifications', Icon: Bell },
  { label: 'Billing', Icon: CreditCard },
];

function getProfile() {
  const saved = getStored('profile');
  let session = {};
  try { session = JSON.parse(localStorage.getItem('dialmitra_user') || localStorage.getItem('user') || '{}'); } catch { session = {}; }
  return { ...saved, name: saved.name || session.name || '', email: saved.email || session.email || '', role: session.role || saved.role || 'Administrator' };
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('Profile');
  const [profile, setProfile] = useState(getProfile);
  const [notifications, setNotifications] = useState(() => getStored('notifications'));
  const [workspace, setWorkspace] = useState(() => getStored('dialmitra_workspace') || { name: profile.company || 'DialMitra Workspace', timezone: 'Asia/Kolkata', industry: 'Technology' });
  const [plan, setPlan] = useState(() => getStored('dialmitra_plan') || 'Plus');
  const [billingView, setBillingView] = useState('overview');
  const { theme, accent, accents, setTheme, setAccent } = useTheme();
  const toast = useToast();
  const currentTab = useMemo(() => tabs.find((tab) => tab.label === activeTab), [activeTab]);

  function saveProfile(event) {
    event.preventDefault();
    const next = { ...profile, company: workspace.name };
    setStored('profile', next);
    try {
      const current = JSON.parse(localStorage.getItem('dialmitra_user') || localStorage.getItem('user') || '{}');
      const updated = { ...current, name: next.name, email: next.email, role: next.role };
      if (localStorage.getItem('dialmitra_user')) localStorage.setItem('dialmitra_user', JSON.stringify(updated));
      if (localStorage.getItem('user')) localStorage.setItem('user', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('dialmitra:profile', { detail: updated }));
    } catch (error) {
      console.error('Profile saved locally, but the session display could not be refreshed', error);
    }
    toast('Profile settings saved');
  }

  function saveWorkspace(event) {
    event.preventDefault();
    setProfile((current) => ({ ...current, company: workspace.name }));
    setStored('profile', { ...profile, company: workspace.name });
    setStored('dialmitra_workspace', workspace);
    toast('Workspace settings saved');
  }

  function toggleNotification(key) {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    setStored('notifications', next);
    toast(`${notificationLabels[key]} ${next[key] ? 'enabled' : 'disabled'}`);
  }

  return <PageFrame>
    <PageHeader title="Settings" subtitle="Manage your profile, workspace, notification preferences, and plan." tabs={tabs.map((tab) => tab.label)} activeTab={activeTab} onTabChange={setActiveTab} />
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[230px_minmax(0,1fr)]">
      <Card className="h-fit p-2"><nav className="flex gap-1 overflow-x-auto xl:flex-col">
        {tabs.map(({ label, Icon }) => <button key={label} onClick={() => setActiveTab(label)} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold transition ${activeTab === label ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}><Icon size={17} />{label}</button>)}
      </nav></Card>
      <Card className="min-h-[450px] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">{currentTab && <currentTab.Icon size={19} />}</span><div><h2 className="font-extrabold text-slate-900">{activeTab} settings</h2><p className="mt-1 text-xs text-slate-500">Changes are saved to this browser profile.</p></div></div>
        {activeTab === 'Theme' && <div className="max-w-3xl space-y-8">
          <section>
            <h3 className="text-sm font-extrabold text-slate-900">Appearance</h3>
            <p className="mt-1 text-xs text-slate-500">Choose a light or dark workspace. Your selection applies immediately.</p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[{ value: 'light', label: 'Light theme', Icon: Sun, description: 'Bright surfaces for daytime work.' }, { value: 'dark', label: 'Dark theme', Icon: Moon, description: 'A softer, low-light workspace.' }].map(({ value, label, Icon, description }) => <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)} className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${theme === value ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                <span className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-100 text-indigo-700"><Icon size={19} /></span><span className="text-sm font-extrabold text-slate-900">{label}</span>{theme === value && <Check size={17} className="ml-auto text-indigo-600" />}</span>
                <span className="mt-3 block text-xs text-slate-500">{description}</span>
              </button>)}
            </div>
          </section>
          <section>
            <h3 className="text-sm font-extrabold text-slate-900">Accent colour</h3>
            <p className="mt-1 text-xs text-slate-500">Choose the highlight colour used for buttons, navigation, and charts.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {accents.map((name) => {
                const swatches = { Indigo: '#4f46e5', Purple: '#9333ea', Emerald: '#059669', Rose: '#e11d48', Orange: '#ea580c' };
                return <button key={name} type="button" aria-pressed={accent === name} onClick={() => setAccent(name)} className={`flex items-center gap-3 rounded-xl border p-3 text-left transition hover:-translate-y-0.5 ${accent === name ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                  <span className="h-7 w-7 rounded-full shadow-sm ring-2 ring-white" style={{ backgroundColor: swatches[name] }} />
                  <span className="text-sm font-bold text-slate-800">{name}</span>
                  {accent === name && <Check size={16} className="ml-auto text-indigo-600" />}
                </button>;
              })}
            </div>
          </section>
        </div>}
        {activeTab === 'Profile' && <form onSubmit={saveProfile} className="max-w-2xl space-y-4"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label><span className={labelClass}>Full name</span><input required value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} className={fieldClass} placeholder="Your name" /></label>
          <label><span className={labelClass}>Email address</span><input required type="email" value={profile.email} onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))} className={fieldClass} placeholder="you@company.in" /></label>
          <label><span className={labelClass}>Phone number</span><input type="tel" value={profile.phone || ''} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} className={fieldClass} placeholder="+91 98765 43210" /></label>
          <label><span className={labelClass}>Role</span><input value={profile.role} disabled className={`${fieldClass} bg-slate-50 text-slate-500`} /></label>
        </div><button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Check size={16} />Save profile</button></form>}
        {activeTab === 'Workspace' && <form onSubmit={saveWorkspace} className="max-w-2xl space-y-4"><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label><span className={labelClass}>Workspace name</span><input required value={workspace.name} onChange={(event) => setWorkspace((current) => ({ ...current, name: event.target.value }))} className={fieldClass} /></label>
          <label><span className={labelClass}>Industry</span><select value={workspace.industry} onChange={(event) => setWorkspace((current) => ({ ...current, industry: event.target.value }))} className={fieldClass}>{['Technology', 'Financial services', 'Retail', 'Healthcare', 'Education', 'Other'].map((industry) => <option key={industry}>{industry}</option>)}</select></label>
          <label><span className={labelClass}>Timezone</span><select value={workspace.timezone} onChange={(event) => setWorkspace((current) => ({ ...current, timezone: event.target.value }))} className={fieldClass}>{['Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'America/New_York'].map((timezone) => <option key={timezone}>{timezone}</option>)}</select></label>
        </div><button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Check size={16} />Save workspace</button></form>}
        {activeTab === 'Notifications' && <div className="max-w-2xl divide-y divide-slate-100">{Object.entries(notificationLabels).map(([key, title]) => <div key={key} className="flex items-center justify-between gap-5 py-4"><div><p className="text-sm font-bold text-slate-800">{title}</p><p className="mt-1 text-xs text-slate-500">{notificationDescriptions[key]}</p></div><button role="switch" aria-checked={notifications[key]} onClick={() => toggleNotification(key)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${notifications[key] ? 'bg-indigo-600' : 'bg-slate-300'}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${notifications[key] ? 'left-6' : 'left-1'}`} /></button></div>)}</div>}
        {activeTab === 'Billing' && <div className="max-w-2xl">
          {billingView === 'overview' && <>
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Current plan</p><h3 className="mt-2 text-2xl font-extrabold text-slate-900">DialMitra {plan}</h3><p className="mt-1 text-sm text-slate-600">Local plan preview, billed annually</p></div><span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700">Active</span></div><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{(plan === 'Plus' ? [['Team seats', '20'], ['People', 'Up to 200,000'], ['Sales flows', '4']] : [['Team seats', '10'], ['People', 'Up to 15,000'], ['Sales flows', '2']]).map(([label, value]) => <div key={label} className="rounded-xl bg-white p-3"><p className="text-[11px] text-slate-500">{label}</p><p className="mt-1 text-sm font-extrabold text-slate-800">{value}</p></div>)}</div></div>
            <div className="mt-5 flex flex-wrap gap-2"><button onClick={() => setBillingView('plans')} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><CreditCard size={16} />Manage plan</button><button onClick={() => setBillingView('history')} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50">Billing history</button></div>
          </>}
          {billingView === 'plans' && <div><button onClick={() => setBillingView('overview')} className="mb-4 text-xs font-bold text-indigo-700 hover:text-indigo-900">Back to plan details</button><h3 className="text-lg font-extrabold text-slate-900">Choose a plan preview</h3><p className="mt-1 text-xs text-slate-500">Plan selection is saved locally and does not create a payment.</p><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{[['Lite', 'Rs 17,999 / year', '10 users, 15,000 people, 2 sales flows'], ['Plus', 'Rs 24,999 / year', '20 users, 200,000 people, 4 sales flows']].map(([name, price, details]) => <button key={name} onClick={() => { setPlan(name); setStored('dialmitra_plan', name); setBillingView('overview'); toast(`${name} plan selected for this preview`); }} className={`rounded-2xl border p-4 text-left ${plan === name ? 'border-indigo-300 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'}`}><span className="text-sm font-extrabold text-slate-900">{name}</span><span className="mt-2 block text-sm font-bold text-indigo-700">{price}</span><span className="mt-2 block text-xs text-slate-500">{details}</span></button>)}</div></div>}
          {billingView === 'history' && <div><button onClick={() => setBillingView('overview')} className="mb-4 text-xs font-bold text-indigo-700 hover:text-indigo-900">Back to plan details</button><h3 className="text-lg font-extrabold text-slate-900">Billing history</h3><div className="mt-4 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">No billing records are available in this local preview.</div></div>}
        </div>}
        <div className="mt-8 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400"><ShieldCheck size={15} />Your settings are stored locally in this browser.</div>
      </Card>
    </div>
  </PageFrame>;
}

const notificationLabels = {
  email: 'Email activity summaries',
  campaign: 'Drive status updates',
  followUp: 'Opportunity follow-up reminders',
  weekly: 'Weekly performance report',
};

const notificationDescriptions = {
  email: 'Receive a summary of important workspace activity by email.',
  campaign: 'Get notified when a drive starts, pauses, or completes.',
  followUp: 'Receive reminders for follow-ups due soon.',
  weekly: 'Receive an overview of calls and opportunities each week.',
};
