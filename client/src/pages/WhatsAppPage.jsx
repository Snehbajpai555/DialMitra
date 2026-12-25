import { useCallback, useEffect, useMemo, useState } from 'react';
import { MessageCircle, Paperclip, Send, Smile, Users } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Card, PageFrame, PageHeader, SearchBox, StatCard } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import api from '../services/api';
import { getRole } from '../utils/roles';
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
  const toast = useToast();
  const role = getRole();
  const isAdmin = role === 'admin';
  const canSend = role === 'admin' || role === 'agent';
  const [activeTab, setActiveTab] = useState('Inbox');
  const [people] = useState(() => getStored('people'));
  const [legacyChats] = useState(() => getStored('chats'));
  const [chats, setChats] = useState([]);
  const [agents, setAgents] = useState([]);
  const [agentFilter, setAgentFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState(() => location.state?.templateText || '');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const selected = chats.find((chat) => String(chat._id) === String(selectedId));
  const selectedContact = people.find((person) => person.id === selectedContactId);
  const conversation = selected?.messages || (selectedContact ? legacyChats[selectedContact.id] || [] : []);

  const loadChats = useCallback(async () => {
    setLoading(true);
    try {
      if (role !== 'agent') {
        const { data } = await api.get('/team');
        setAgents((Array.isArray(data) ? data : []).filter((person) => person.role === 'agent'));
      }

      const params = isAdmin && agentFilter !== 'All' ? { agentId: agentFilter } : undefined;
      const { data: serverChats } = await api.get('/whatsapp/chats', { params });
      let nextChats = Array.isArray(serverChats) ? serverChats : [];

      if (role === 'agent') {
        const missingPeople = people.filter((person) =>
          (legacyChats[person.id] || []).length > 0
          && !nextChats.some((chat) => chat.phone === person.phone));
        if (missingPeople.length) {
          await Promise.all(missingPeople.map((person) => api.post('/whatsapp/chats', {
            name: person.name,
            phone: person.phone,
            company: person.company || '',
            initialMessages: legacyChats[person.id],
          })));
          const { data: refreshed } = await api.get('/whatsapp/chats');
          nextChats = Array.isArray(refreshed) ? refreshed : [];
        }
      }

      setChats(nextChats);
      setSelectedId((current) => nextChats.some((chat) => String(chat._id) === String(current))
        ? current
        : nextChats[0]?._id || null);
      setSelectedContactId(null);
    } catch (error) {
      toast(error.message || 'Could not load WhatsApp conversations', 'error');
    } finally {
      setLoading(false);
    }
  }, [agentFilter, isAdmin, legacyChats, people, role, toast]);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const visiblePeople = useMemo(() => people.filter((person) => {
    const query = search.trim().toLowerCase();
    const last = legacyChats[person.id]?.at(-1)?.text || '';
    return !query || [person.name, person.company, last].some((value) => value?.toLowerCase().includes(query));
  }), [people, legacyChats, search]);

  const visibleChats = useMemo(() => chats.filter((chat) => {
    const query = search.trim().toLowerCase();
    const last = chat.messages?.at(-1)?.text || '';
    return !query || [chat.name, chat.company, chat.phone, chat.agent?.name, last]
      .some((value) => String(value || '').toLowerCase().includes(query));
  }), [chats, search]);
  const messages = chats.flatMap((chat) => chat.messages || []);
  const stats = [
    { label: 'Messages Sent', value: messages.filter((item) => item.direction === 'out').length, note: 'From visible conversations', Icon: Send, tint: 'indigo' },
    { label: 'Delivered', value: messages.filter((item) => item.direction === 'out' && ['Delivered', 'Read'].includes(item.status)).length, note: 'Successfully delivered', Icon: MessageCircle, tint: 'emerald' },
    { label: 'Read', value: messages.filter((item) => item.direction === 'out' && item.status === 'Read').length, note: 'Read by recipients', Icon: Users, tint: 'sky' },
  ];

  async function sendMessage(event) {
    event.preventDefault();
    const recipient = selected || selectedContact;
    if (!recipient || !message.trim() || !canSend) return;
    setSending(true);
    try {
      let activeChat = selected;
      if (!activeChat && selectedContact && role === 'agent') {
        const { data } = await api.post('/whatsapp/chats', {
          name: selectedContact.name,
          phone: selectedContact.phone,
          company: selectedContact.company || '',
        });
        activeChat = data;
        setSelectedId(data._id);
        setSelectedContactId(null);
        setChats((current) => [data, ...current.filter((chat) => String(chat._id) !== String(data._id))]);
      }
      if (!activeChat) {
        toast('Select an agent conversation before sending a message', 'error');
        return;
      }

      const text = message.trim();
      const { data } = await api.post(`/whatsapp/chats/${activeChat._id}/messages`, { text });
      setChats((current) => [data, ...current.filter((chat) => String(chat._id) !== String(data._id))]);

      if (role === 'agent') {
        const person = people.find((item) => item.phone === data.phone);
        if (person) {
          const legacyMessage = { id: makeId('message'), direction: 'out', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), status: 'Delivered' };
          const currentLegacyChats = getStored('chats');
          setStored('chats', { ...currentLegacyChats, [person.id]: [...(currentLegacyChats[person.id] || []), legacyMessage] });
        }
      }
      setMessage('');
      toast('Message added to the conversation');
    } catch (error) {
      toast(error.message || 'Could not send this message', 'error');
    } finally {
      setSending(false);
    }
  }

  function insertTemplate(template) {
    const personName = (selected?.name || selectedContact?.name || '').split(' ')[0] || 'there';
    setMessage((current) => `${current}${current ? ' ' : ''}${template.text.replaceAll('{{name}}', personName)}`);
  }

  const selectedName = selected?.name || selectedContact?.name;
  const selectedPhone = selected?.phone || selectedContact?.phone;
  const formatMessageTime = (item) => item.sentAt
    ? new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : item.time || '';
  const senderLabel = (item) => item.senderRole === 'admin'
    ? `Admin${item.senderName ? ` · ${item.senderName}` : ''}`
    : item.senderRole === 'agent'
      ? item.senderName || selected?.agent?.name || 'Agent'
      : item.senderRole === 'contact' || item.direction === 'in'
        ? selected?.name || selectedContact?.name || 'Contact'
        : item.senderName || '';

  return <PageFrame>
    <PageHeader title="WhatsApp" subtitle="Keep customer conversations together and reply with reusable messages." tabs={['Inbox', 'Contacts']} activeTab={activeTab} onTabChange={setActiveTab}
      filter={isAdmin && <select aria-label="Filter chats by agent" value={agentFilter} onChange={(event) => setAgentFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 outline-none focus:border-indigo-400"><option value="All">All Agents</option>{agents.map((agent) => <option key={agent._id} value={agent._id}>{agent.name}</option>)}</select>}
    />
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">{stats.map((stat) => <StatCard key={stat.label} {...stat} />)}</div>
    {activeTab === 'Contacts' ? <Card className="overflow-hidden">
      <div className="border-b border-slate-100 p-4"><h2 className="font-bold text-slate-900">WhatsApp contacts</h2><p className="mt-1 text-xs text-slate-500">Choose a person to open their conversation.</p></div>
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">{visiblePeople.map((person) => <button key={person.id} onClick={() => { setSelectedId(null); setSelectedContactId(person.id); setActiveTab('Inbox'); }} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-indigo-100 hover:bg-indigo-50/40"><span className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{initials(person.name)}</span><span className="min-w-0"><span className="block truncate text-sm font-bold text-slate-800">{person.name}</span><span className="mt-1 block truncate text-xs text-slate-500">{person.phone}</span></span></button>)}</div>
    </Card> : <Card className="grid min-h-[560px] grid-cols-1 overflow-hidden lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="border-b border-slate-100 lg:border-b-0 lg:border-r">
        <div className="border-b border-slate-100 p-4"><h2 className="font-bold text-slate-900">Conversations</h2><div className="mt-3"><SearchBox value={search} onChange={setSearch} placeholder="Search conversations" /></div></div>
        <div className="max-h-[560px] overflow-y-auto">
          {loading && <p className="p-6 text-center text-sm text-slate-500">Loading conversations...</p>}
          {!loading && visibleChats.map((chat) => {
            const lastMessage = chat.messages?.at(-1);
            return <button key={chat._id} onClick={() => { setSelectedId(chat._id); setSelectedContactId(null); }} className={`flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left transition hover:bg-indigo-50/50 ${String(selectedId) === String(chat._id) ? 'bg-indigo-50' : 'bg-white'}`}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{initials(chat.name || '?')}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold text-slate-800">{chat.name}</span><span className="shrink-0 text-[10px] text-slate-400">{lastMessage ? formatMessageTime(lastMessage) : ''}</span></span><span className="mt-1 block truncate text-[11px] font-semibold text-indigo-600">Agent: {chat.agent?.name || 'Agent'}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{lastMessage?.text || chat.company || chat.phone}</span></span>
            </button>;
          })}
          {!loading && visibleChats.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No conversations found.</p>}
        </div>
      </aside>
      <section className="flex min-h-[560px] min-w-0 flex-col">
        {selected || selectedContact ? <>
          <header className="flex items-center gap-3 border-b border-slate-100 p-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{initials(selectedName || '?')}</span><span className="min-w-0"><span className="block truncate text-sm font-bold text-slate-900">{selectedName}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{selected?.company || selectedPhone}</span>{selected?.agent && <span className="mt-1 block text-[11px] font-semibold text-indigo-600">Agent: {selected.agent.name}</span>}</span><a href={`tel:${selectedPhone}`} className="ml-auto rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50">Call</a></header>
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
            <div className="mx-auto rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-slate-400 shadow-sm">{selected ? 'Conversation synced with your workspace' : 'Start a new conversation'}</div>
            {conversation.map((item) => <div key={item._id || item.id} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[70%] ${item.direction === 'out' ? 'ml-auto rounded-br-md bg-indigo-600 text-white' : 'mr-auto rounded-bl-md border border-slate-100 bg-white text-slate-800'}`}><p className="whitespace-pre-wrap text-sm leading-relaxed">{item.text}</p><p className={`mt-1.5 flex flex-wrap items-center justify-end gap-x-1 text-right text-[10px] ${item.direction === 'out' ? 'text-indigo-100' : 'text-slate-400'}`}>{isAdmin && <span className="font-bold">{senderLabel(item)}</span>}<span>{formatMessageTime(item)} {item.direction === 'out' ? `| ${item.status || 'Delivered'}` : ''}</span></p></div>)}
            {conversation.length === 0 && <div className="m-auto text-center text-sm text-slate-500">Start a conversation with {(selectedName || 'this contact').split(' ')[0]}.</div>}
          </div>
          {canSend ? <div className="border-t border-slate-100 p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap gap-2">{quickMessages.map((template) => <button key={template.label} onClick={() => insertTemplate(template)} className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100">{template.label}</button>)}</div>
            <form onSubmit={sendMessage} className="flex items-center gap-2"><button type="button" onClick={() => toast('Message attachments are not available in local preview')} aria-label="Add attachment" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><Paperclip size={17} /></button><button type="button" onClick={() => setMessage((current) => `${current}${current ? ' ' : ''}Thanks for reaching out!`)} aria-label="Insert quick reply" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><Smile size={17} /></button><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a message" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" /><button disabled={!message.trim() || sending} aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"><Send size={16} /></button></form>
          </div> : <div className="border-t border-slate-100 p-3 text-center text-xs font-semibold text-slate-500">Read-only conversation view</div>}
        </> : <div className="grid flex-1 place-items-center text-sm text-slate-500">{loading ? 'Loading conversations...' : 'Choose a conversation to view messages.'}</div>}
      </section>
    </Card>}
  </PageFrame>;
}
