import { useMemo, useState } from 'react';
import { Copy, Mail, MessageSquareText, Pencil, Plus, Trash2, Workflow } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, fieldClass, labelClass, Modal, PageFrame, PageHeader, SearchBox } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { getStored, makeId, setStored } from '../utils/storage';

const categories = ['All', 'Call Script', 'WhatsApp Message', 'Email'];
const emptyTemplate = { name: '', category: 'Call Script', content: '' };
const iconByCategory = { 'Call Script': Workflow, 'WhatsApp Message': MessageSquareText, Email: Mail };
const tintByCategory = { 'Call Script': 'bg-indigo-50 text-indigo-600', 'WhatsApp Message': 'bg-emerald-50 text-emerald-700', Email: 'bg-sky-50 text-sky-700' };

export default function TemplatesPage() {
  const [templates, setTemplates] = useState(() => getStored('templates'));
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTemplate);
  const navigate = useNavigate();
  const toast = useToast();
  const visible = useMemo(() => templates.filter((template) => {
    const query = search.trim().toLowerCase();
    return (category === 'All' || template.category === category) && (!query || `${template.name} ${template.content}`.toLowerCase().includes(query));
  }), [templates, category, search]);

  function persist(next) { setTemplates(next); setStored('templates', next); }

  function startCreate() { setEditing(null); setForm(emptyTemplate); setOpen(true); }

  function startEdit(template) {
    setEditing(template);
    setForm({ name: template.name, category: template.category, content: template.content });
    setOpen(true);
  }

  function save(event) {
    event.preventDefault();
    if (editing) {
      persist(templates.map((template) => template.id === editing.id ? { ...template, ...form, updatedAt: new Date().toISOString() } : template));
      toast('Template updated');
    } else {
      persist([{ ...form, id: makeId('template'), updatedAt: new Date().toISOString() }, ...templates]);
      toast('Template created');
    }
    setOpen(false);
  }

  async function copy(template) {
    try {
      await navigator.clipboard.writeText(template.content);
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
    if (template.category === 'WhatsApp Message') {
      navigate('/whatsapp', { state: { templateText: template.content } });
      return;
    }
    if (template.category === 'Call Script') {
      navigate('/campaigns', { state: { templateText: template.content } });
      toast('Call script selected for your next drive');
      return;
    }
    navigate('/campaigns');
    toast('Email template selected. Choose an audience in Drives to use it.');
  }

  return <PageFrame>
    <PageHeader title="Templates" subtitle="Reuse consistent messages and call scripts across your team." tabs={categories} activeTab={category} onTabChange={setCategory}
      filter={<div className="w-full sm:w-64"><SearchBox value={search} onChange={setSearch} placeholder="Search templates" /></div>}
      action={<button onClick={startCreate} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Plus size={16} />Create Template</button>}
    />
    {visible.length === 0 ? <Card className="p-12 text-center text-sm text-slate-500">No templates in this category. Create one to get started.</Card> : <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {visible.map((template) => {
        const Icon = iconByCategory[template.category] || Workflow;
        return <Card key={template.id} className="flex min-h-[250px] flex-col p-5">
          <div className="flex items-start justify-between"><span className={`grid h-11 w-11 place-items-center rounded-xl ${tintByCategory[template.category] || tintByCategory['Call Script']}`}><Icon size={20} /></span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{template.category}</span></div>
          <h2 className="mt-4 text-base font-extrabold text-slate-900">{template.name}</h2>
          <p className="mt-2 line-clamp-3 flex-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-500">{template.content}</p>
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
      <label><span className={labelClass}>Content</span><textarea rows={5} required value={form.content} onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))} placeholder="Write a reusable message or script." className={fieldClass} /></label>
    </Modal>
  </PageFrame>;
}
