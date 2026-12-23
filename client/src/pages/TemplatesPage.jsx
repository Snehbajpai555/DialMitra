import { useEffect, useMemo, useState } from 'react';
import { Copy, Mail, MessageSquareText, Pencil, Plus, Trash2, Workflow } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, fieldClass, labelClass, Modal, PageFrame, PageHeader, SearchBox } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { getStored, makeId, setStored } from '../utils/storage';

const categories = ['All', 'Call Script', 'WhatsApp Message', 'Email'];
const languages = ['English', 'Hindi', 'Hinglish', 'Marathi', 'Bengali', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Gujarati', 'Punjabi', 'Other'];
const languageCodes = { English: 'en', Hindi: 'hi', Hinglish: 'hi-Latn', Marathi: 'mr', Bengali: 'bn', Tamil: 'ta', Telugu: 'te', Kannada: 'kn', Malayalam: 'ml', Gujarati: 'gu', Punjabi: 'pa' };
const emptyTemplate = { name: '', category: 'Call Script', language: 'English', customLanguage: '', content: '' };
const iconByCategory = { 'Call Script': Workflow, 'WhatsApp Message': MessageSquareText, Email: Mail };
const tintByCategory = { 'Call Script': 'bg-indigo-50 text-indigo-600', 'WhatsApp Message': 'bg-emerald-50 text-emerald-700', Email: 'bg-sky-50 text-sky-700' };

async function translateText(text, targetLanguage) {
  const code = languageCodes[targetLanguage];
  if (!code || !text) return text;
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${code}&dt=t&q=${encodeURIComponent(text)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Translation failed');
  const data = await response.json();
  return (data[0] || []).map((part) => part[0]).join('');
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState(() => getStored('templates'));
  const [category, setCategory] = useState('All');
  const [displayLanguage, setDisplayLanguage] = useState('Original');
  const [translated, setTranslated] = useState({});
  const [translating, setTranslating] = useState(false);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTemplate);
  const navigate = useNavigate();
  const toast = useToast();

  const visible = useMemo(() => templates.filter((template) => {
    const query = search.trim().toLowerCase();
    const language = template.language || 'English';
    return (category === 'All' || template.category === category)
      && (!query || `${template.name} ${template.content} ${language}`.toLowerCase().includes(query));
  }), [templates, category, search]);

  useEffect(() => {
    if (displayLanguage === 'Original' || !languageCodes[displayLanguage]) return;
    const pending = visible.filter((template) => (template.language || 'English') !== displayLanguage && !translated[`${template.id}_${displayLanguage}`]);
    if (!pending.length) return;
    setTranslating(true);
    Promise.all(pending.map(async (template) => {
      try {
        const text = await translateText(template.content, displayLanguage);
        return [`${template.id}_${displayLanguage}`, text];
      } catch {
        return [`${template.id}_${displayLanguage}`, template.content];
      }
    })).then((entries) => {
      setTranslated((current) => ({ ...current, ...Object.fromEntries(entries) }));
    }).finally(() => setTranslating(false));
  }, [displayLanguage, visible]);

  const getContent = (template) => {
    if (displayLanguage === 'Original' || (template.language || 'English') === displayLanguage) return template.content;
    return translated[`${template.id}_${displayLanguage}`] || template.content;
  };

  function persist(next) { setTemplates(next); setStored('templates', next); }
  function startCreate() { setEditing(null); setForm(emptyTemplate); setOpen(true); }

  function startEdit(template) {
    setEditing(template);
    const language = template.language || 'English';
    setForm({ name: template.name, category: template.category, language: languages.includes(language) ? language : 'Other', customLanguage: languages.includes(language) ? '' : language, content: template.content });
    setOpen(true);
  }

  function save(event) {
    event.preventDefault();
    const language = form.language === 'Other' ? form.customLanguage.trim() : form.language;
    if (!language) { toast('Please enter a language name', 'error'); return; }
    const data = { name: form.name, category: form.category, language, content: form.content };
    if (editing) {
      persist(templates.map((template) => template.id === editing.id ? { ...template, ...data, updatedAt: new Date().toISOString() } : template));
      setTranslated({});
      toast('Template updated');
    } else {
      persist([{ ...data, id: makeId('template'), updatedAt: new Date().toISOString() }, ...templates]);
      toast('Template created');
    }
    setOpen(false);
  }

  async function copy(template) {
    try {
      await navigator.clipboard.writeText(getContent(template));
      toast('Template copied to clipboard');
    } catch {
      toast('Clipboard access is unavailable in this browser', 'error');
    }
  }

  function remove(template) {
    if (!window.confirm(`Delete the ${template.name} template?`)) return;
    persist(templates.filter((item) => item.id !== template.id));
    toast('Template deleted');
  }

  function useTemplate(template) {
    const content = getContent(template);
    if (template.category === 'WhatsApp Message') {
      navigate('/whatsapp', { state: { templateText: content } });
      return;
    }
    if (template.category === 'Call Script') {
      navigate('/campaigns', { state: { templateText: content } });
      toast('Call script selected for your next drive');
      return;
    }
    navigate('/campaigns');
    toast('Email template selected. Choose an audience in Drives to use it.');
  }

  return <PageFrame>
    <PageHeader title="Templates" subtitle="Reuse consistent messages and call scripts across your team." tabs={categories} activeTab={category} onTabChange={setCategory}
      filter={<div className="flex w-full flex-wrap gap-2 sm:w-auto"><div className="w-full sm:w-64"><SearchBox value={search} onChange={setSearch} placeholder="Search templates" /></div><select value={displayLanguage} onChange={(event) => setDisplayLanguage(event.target.value)} aria-label="View templates in language" className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-600 outline-none focus:border-indigo-500"><option value="Original">Original Language</option>{languages.filter((value) => value !== 'Other').map((language) => <option key={language} value={language}>View in {language}</option>)}</select></div>}
      action={<button onClick={startCreate} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Plus size={16} />Create Template</button>}
    />
    {translating && <Card className="mb-4 p-3 text-center text-sm font-semibold text-indigo-600">Translating templates to {displayLanguage}...</Card>}
    {visible.length === 0 ? <Card className="p-12 text-center text-sm text-slate-500">No templates in this category. Create one to get started.</Card> : <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {visible.map((template) => {
        const Icon = iconByCategory[template.category] || Workflow;
        const content = getContent(template);
        return <Card key={template.id} className="flex min-h-[250px] flex-col p-5">
          <div className="flex items-start justify-between"><span className={`grid h-11 w-11 place-items-center rounded-xl ${tintByCategory[template.category] || tintByCategory['Call Script']}`}><Icon size={20} /></span><div className="flex gap-1.5"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">{displayLanguage === 'Original' ? (template.language || 'English') : displayLanguage}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{template.category}</span></div></div>
          <h2 className="mt-4 text-base font-extrabold text-slate-900">{template.name}</h2>
          <p className="mt-2 line-clamp-3 flex-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-500">{content}</p>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button onClick={() => copy(template)} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"><Copy size={14} />Copy</button>
            <button onClick={() => useTemplate(template)} className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">Use template</button>
            <div className="ml-auto flex gap-1"><button onClick={() => startEdit(template)} aria-label={`Edit ${template.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"><Pencil size={14} /></button><button onClick={() => remove(template)} aria-label={`Delete ${template.name}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button></div>
          </div>
        </Card>;
      })}
    </div>}
    <Modal open={open} title={editing ? 'Edit template' : 'Create template'} onClose={() => setOpen(false)} onSubmit={save} submitLabel={editing ? 'Save changes' : 'Create template'}>
      <label><span className={labelClass}>Template name</span><input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Customer follow-up" className={fieldClass} /></label>
      <label><span className={labelClass}>Category</span><select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} className={fieldClass}>{categories.slice(1).map((value) => <option key={value}>{value}</option>)}</select></label>
      <label><span className={labelClass}>Language</span><select value={form.language} onChange={(event) => setForm((current) => ({ ...current, language: event.target.value }))} className={fieldClass}>{languages.map((value) => <option key={value}>{value}</option>)}</select></label>
      {form.language === 'Other' && <label><span className={labelClass}>Enter language name</span><input required value={form.customLanguage} onChange={(event) => setForm((current) => ({ ...current, customLanguage: event.target.value }))} placeholder="e.g. Urdu, Assamese" className={fieldClass} /></label>}
      <label><span className={labelClass}>Content</span><textarea rows={5} required value={form.content} onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))} placeholder="Write a reusable message or script." className={fieldClass} /></label>
    </Modal>
  </PageFrame>;
}