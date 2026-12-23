import { useMemo, useState } from 'react';
import { MessageCircle, Paperclip, Send, Smile, Users } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Card, PageFrame, PageHeader, SearchBox, StatCard } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { getStored, makeId, setStored } from '../utils/storage';

const quickMessages = [
  { label: 'Introduction', text: 'Hello {{name}}, thanks for connecting with DialMitra. How can we help you today?' },
  { label: 'Follow-up', text: 'Hi {{name}}, I am following up on our recent conversation. Is there a good time to connect?' },
  { label: 'Share details', text: 'Hello {{name}}, I have the details we discussed ready. Would you like me to share them here?' },
];

function initials(name) {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('');
}

export default function WhatsAppPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('Inbox');
  const [people] = useState(() => getStored('people'));
  const [chats, setChats] = useState(() => getStored('chats'));
  const [selectedId, setSelectedId] = useState(people[0]?.id);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(() => location.state?.templateText || '');
  const toast = useToast();
  const selected = people.find((person) => person.id === selectedId);
  const conversation = chats[selectedId] || [];

  const visiblePeople = useMemo(() => people.filter((person) => {
    const query = search.trim().toLowerCase();
    const last = chats[person.id]?.at(-1)?.text || '';
    return !query || [person.name, person.company, last].some((value) => value?.toLowerCase().includes(query));
  }), [people, chats, search]);

  const messages = Object.values(chats).flat();
  const stats = [
    { label: 'Messages Sent', value: messages.filter((item) => item.direction === 'out').length, note: 'From this workspace', Icon: Send, tint: 'indigo' },
    { label: 'Delivered', value: messages.filter((item) => item.direction === 'out' && ['Delivered', 'Read'].includes(item.status)).length, note: 'Successfully delivered', Icon: MessageCircle, tint: 'emerald' },
    { label: 'Read', value: messages.filter((item) => item.direction === 'out' && item.status === 'Read').length, note: 'Read by recipients', Icon: Users, tint: 'sky' },
  ];

  function persist(next) {
    setChats(next);
    setStored('chats', next);
  }

  function sendMessage(event) {
    event.preventDefault();
    if (!selected || !message.trim()) return;
    const nextMessage = { id: makeId('message'), direction: 'out', text: message.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'Delivered' };
    persist({ ...chats, [selectedId]: [...conversation, nextMessage] });
    setMessage('');
    toast('Message added to the conversation');
  }

  function insertTemplate(template) {
    const personName = selected?.name.split(' ')[0] || 'there';
    setMessage((current) => `${current}${current ? ' ' : ''}${template.text.replaceAll('{{name}}', personName)}`);
  }

  return <PageFrame>
    <PageHeader title="WhatsApp" subtitle="Keep customer conversations together and reply with reusable messages." tabs={['Inbox', 'Contacts']} activeTab={activeTab} onTabChange={setActiveTab} />
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">{stats.map((stat) => <StatCard key={stat.label} {...stat} />)}</div>
    {activeTab === 'Contacts' ? <Card className="overflow-hidden">
      <div className="border-b border-slate-100 p-4"><h2 className="font-bold text-slate-900">WhatsApp contacts</h2><p className="mt-1 text-xs text-slate-500">Choose a person to open their conversation.</p></div>
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">{visiblePeople.map((person) => <button key={person.id} onClick={() => { setSelectedId(person.id); setActiveTab('Inbox'); }} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:border-indigo-100 hover:bg-indigo-50/40"><span className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{initials(person.name)}</span><span className="min-w-0"><span className="block truncate text-sm font-bold text-slate-800">{person.name}</span><span className="mt-1 block truncate text-xs text-slate-500">{person.phone}</span></span></button>)}</div>
    </Card> : <Card className="grid min-h-[560px] grid-cols-1 overflow-hidden lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="border-b border-slate-100 lg:border-b-0 lg:border-r">
        <div className="border-b border-slate-100 p-4"><h2 className="font-bold text-slate-900">Conversations</h2><div className="mt-3"><SearchBox value={search} onChange={setSearch} placeholder="Search conversations" /></div></div>
        <div className="max-h-[480px] overflow-y-auto">
          {visiblePeople.map((person) => {
            const lastMessage = chats[person.id]?.at(-1);
            return <button key={person.id} onClick={() => setSelectedId(person.id)} className={`flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left transition hover:bg-indigo-50/50 ${selectedId === person.id ? 'bg-indigo-50' : 'bg-white'}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{initials(person.name)}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold text-slate-800">{person.name}</span><span className="shrink-0 text-[10px] text-slate-400">{lastMessage?.time || ''}</span></span><span className="mt-1 block truncate text-xs text-slate-500">{lastMessage?.text || person.company}</span></span>
            </button>;
          })}
          {visiblePeople.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No conversations found.</p>}
        </div>
      </aside>
      <section className="flex min-h-[560px] min-w-0 flex-col">
        {selected ? <>
          <header className="flex items-center gap-3 border-b border-slate-100 p-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{initials(selected.name)}</span><span><span className="block text-sm font-bold text-slate-900">{selected.name}</span><span className="mt-0.5 block text-xs text-slate-500">{selected.company || selected.phone}</span></span><a href={`tel:${selected.phone}`} className="ml-auto rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Call</a></header>
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
            <div className="mx-auto rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-slate-400 shadow-sm">Conversation saved on this device</div>
            {conversation.map((item) => <div key={item.id} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[70%] ${item.direction === 'out' ? 'ml-auto rounded-br-md bg-indigo-600 text-white' : 'mr-auto rounded-bl-md border border-slate-100 bg-white text-slate-800'}`}><p className="whitespace-pre-wrap text-sm leading-relaxed">{item.text}</p><p className={`mt-1.5 text-right text-[10px] ${item.direction === 'out' ? 'text-indigo-100' : 'text-slate-400'}`}>{item.time} {item.direction === 'out' ? `| ${item.status}` : ''}</p></div>)}
            {conversation.length === 0 && <div className="m-auto text-center text-sm text-slate-500">Start a conversation with {selected.name.split(' ')[0]}.</div>}
          </div>
          <div className="border-t border-slate-100 p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap gap-2">{quickMessages.map((template) => <button key={template.label} onClick={() => insertTemplate(template)} className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100">{template.label}</button>)}</div>
            <form onSubmit={sendMessage} className="flex items-center gap-2"><button type="button" onClick={() => toast('Message attachments are not available in local preview')} aria-label="Add attachment" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><Paperclip size={17} /></button><button type="button" onClick={() => setMessage((current) => `${current}${current ? ' ' : ''}Thanks for reaching out!`)} aria-label="Insert quick reply" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><Smile size={17} /></button><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a message" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" /><button disabled={!message.trim()} aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"><Send size={16} /></button></form>
          </div>
        </> : <div className="grid flex-1 place-items-center text-sm text-slate-500">Choose a conversation to view messages.</div>}
      </section>
    </Card>}
  </PageFrame>;
}
