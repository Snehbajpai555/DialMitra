import { useMemo, useState } from 'react';
import { ChevronDown, LifeBuoy, Mail, MessageCircle, Phone, Search, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, fieldClass, labelClass, PageFrame, PageHeader } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { getStored, makeId, setStored } from '../utils/storage';

const faqs = [
  { question: 'How do I add a person to my workspace?', answer: 'Open People from the sidebar, select Add People, complete the contact details, and save. The new record is stored in this browser and appears in your People list.' },
  { question: 'How can I move an opportunity to another stage?', answer: 'Open Opportunities and choose a new stage from the stage selector in the row, or use Sales Flow to move a card between stages.' },
  { question: 'How do I create and start a drive?', answer: 'Open Drives, select Create Drive, provide a name, type, audience, and date. Use Start or Pause on the drive card to change its status.' },
  { question: 'Can I export my call and opportunity data?', answer: 'Call History, Opportunities, and Insights have export controls that download CSV reports to your device.' },
  { question: 'Where are my settings and profile details saved?', answer: 'This preview stores workspace data in local storage on your current browser. Clearing browser storage removes this local demo data.' },
  { question: 'How do I use a message template?', answer: 'Open Templates and select Use template on a WhatsApp Message. You can also use quick message buttons directly in WhatsApp.' },
];

export default function HelpPage() {
  const [activeTab, setActiveTab] = useState('Help center');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [form, setForm] = useState({ name: '', issue: '' });
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const faqsVisible = useMemo(() => faqs.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(query.trim().toLowerCase())), [query]);

  function submit(event) {
    event.preventDefault();
    const requests = getStored('dialmitra_support') || [];
    setStored('dialmitra_support', [{ ...form, id: makeId('support-request'), createdAt: new Date().toISOString() }, ...requests]);
    setSent(true);
    setForm({ name: '', issue: '' });
    toast('Your support request has been saved');
  }

  return <PageFrame>
    <PageHeader title="Help & Support" subtitle="Find answers or get in touch with the DialMitra support team." tabs={['Help center', 'Contact support']} activeTab={activeTab} onTabChange={setActiveTab} />
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,.85fr)]">
      {activeTab === 'Help center' && <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><LifeBuoy size={19} /></span><div><h2 className="font-extrabold text-slate-900">Frequently asked questions</h2><p className="mt-1 text-xs text-slate-500">Search common questions about your workspace.</p></div></div>
        <label className="relative mt-5 block"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search help articles" className={`${fieldClass} pl-9`} /></label>
        <div className="mt-4 divide-y divide-slate-100">
          {faqsVisible.map((item, index) => <div key={item.question} className="py-1"><button onClick={() => setExpanded(expanded === index ? null : index)} aria-expanded={expanded === index} className="flex w-full items-center justify-between gap-4 py-3 text-left"><span className="text-sm font-bold text-slate-800">{item.question}</span><ChevronDown size={16} className={`shrink-0 text-slate-400 transition ${expanded === index ? 'rotate-180' : ''}`} /></button>{expanded === index && <p className="pb-4 pr-8 text-sm leading-relaxed text-slate-500">{item.answer}</p>}</div>)}
          {faqsVisible.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No help articles match your search.</p>}
        </div>
      </Card>}
      <div className="space-y-4">
        {activeTab === 'Contact support' && <Card id="support-form" className="p-5 sm:p-6">
          <h2 className="font-extrabold text-slate-900">Contact support</h2><p className="mt-1 text-xs text-slate-500">Tell us what you need help with.</p>
          {sent && <div role="status" className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">Your request was saved. Our team will follow up soon.</div>}
          <form onSubmit={submit} className="mt-4 space-y-4">
            <label><span className={labelClass}>Name</span><input required value={form.name} onChange={(event) => { setSent(false); setForm((current) => ({ ...current, name: event.target.value })); }} placeholder="Your name" className={fieldClass} /></label>
            <label><span className={labelClass}>Issue</span><textarea required minLength={8} rows={4} value={form.issue} onChange={(event) => { setSent(false); setForm((current) => ({ ...current, issue: event.target.value })); }} placeholder="Describe the issue you are experiencing" className={fieldClass} /></label>
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Send size={15} />Send request</button>
          </form>
        </Card>}
        <Card className="p-5"><h2 className="font-extrabold text-slate-900">Other ways to reach us</h2><div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 xl:grid-cols-1">
          <button onClick={() => navigate('/whatsapp')} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:bg-indigo-50/50"><span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><MessageCircle size={17} /></span><span><span className="block text-xs font-bold text-slate-800">Chat with us</span><span className="text-[10px] text-slate-500">Open WhatsApp inbox</span></span></button>
          <a href="mailto:support@dialmitra.in" className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:bg-indigo-50/50"><span className="grid h-9 w-9 place-items-center rounded-lg bg-sky-50 text-sky-700"><Mail size={17} /></span><span><span className="block text-xs font-bold text-slate-800">Email support</span><span className="text-[10px] text-slate-500">support@dialmitra.in</span></span></a>
          <a href="tel:+9118001234567" className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:bg-indigo-50/50"><span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-50 text-amber-700"><Phone size={17} /></span><span><span className="block text-xs font-bold text-slate-800">Call support</span><span className="text-[10px] text-slate-500">1800 123 4567</span></span></a>
        </div></Card>
      </div>
    </div>
  </PageFrame>;
}
