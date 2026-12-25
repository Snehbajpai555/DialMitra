import { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, FileUp, Plus, Search, Trash2, Pencil, X } from 'lucide-react';
import api from '../services/api';
import { getRole, ROLE_LABEL } from '../utils/roles';
import { parseImportFile } from '../utils/parseImportFile';
import { useToast } from '../components/Toast';

const STATUSES = ['New', 'Active', 'Qualified', 'Inactive'];
const DATA_TYPES = ['Loan', 'Call Center', 'General', 'Insurance', 'Real Estate', 'Other'];
const emptyForm = { name: '', phone: '', email: '', company: '', city: '', source: 'Manual', dataType: 'Loan', status: 'New', owner: '', teamLeaderId: '', notes: '' };
const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500';

export default function Opportunities() {
  const myRole = getRole();
  const canEdit = ['admin', 'manager', 'team_leader'].includes(myRole);
  const [rows, setRows] = useState([]);
  const [team, setTeam] = useState([]);
  const [allTeam, setAllTeam] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dataTypeFilter, setDataTypeFilter] = useState('All');
  const [teamLeaderFilter, setTeamLeaderFilter] = useState('All');
  const [importDataType, setImportDataType] = useState('Loan');
  const [customImportType, setCustomImportType] = useState('');
  const [customFormType, setCustomFormType] = useState('');
  const [importTeamLeaderId, setImportTeamLeaderId] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [transferAgent, setTransferAgent] = useState('');
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const teamLeaders = useMemo(() => allTeam.filter((user) => user.role === 'team_leader' && user.status !== 'inactive'), [allTeam]);
  const leaderOfAgent = (agentId) => teamLeaders.find((leader) => (leader.assignedAgents || []).some((agent) => String(agent._id || agent) === String(agentId)));
  const agentsForLeader = (leaderId) => !leaderId ? team : team.filter((agent) => String(leaderOfAgent(agent._id)?._id || '') === String(leaderId));

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/contacts');
      setRows(Array.isArray(data) ? data : []);
      setSelectedIds([]);
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'Could not load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (canEdit) {
      api.get('/team')
        .then(({ data }) => {
          const users = Array.isArray(data) ? data : [];
          setAllTeam(users);
          setTeam(users.filter((user) => user.role === 'agent' && user.status !== 'inactive'));
        })
        .catch((requestError) => toast(requestError.message || 'Could not load agents', 'error'));
    }
  }, []);

  const filtered = useMemo(() => rows.filter((row) => {
    const ownerId = row.owner?._id || row.owner;
    const leader = leaderOfAgent(ownerId);
    const matchesSearch = [row.name, row.phone, row.email, row.city, row.company, row.owner?.name, leader?.name].join(' ').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || row.status === statusFilter;
    const matchesType = dataTypeFilter === 'All' || (row.dataType || 'General') === dataTypeFilter;
    const matchesLeader = teamLeaderFilter === 'All' || String(leader?._id || '') === String(teamLeaderFilter);
    return matchesSearch && matchesStatus && matchesType && matchesLeader;
  }), [rows, search, statusFilter, dataTypeFilter, teamLeaderFilter, allTeam]);

  const dataTypes = [...new Set([...DATA_TYPES, ...rows.map((row) => row.dataType).filter(Boolean)])];
  const allVisibleSelected = filtered.length > 0 && filtered.every((row) => selectedIds.includes(row._id));

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setCustomFormType('');
    setShowForm(true);
  }

  function openEdit(row) {
    setEditing(row);
    const ownerId = row.owner?._id || row.owner || '';
    setCustomFormType('');
    setForm({
      name: row.name || '', phone: row.phone || '', email: row.email || '', company: row.company || '',
      city: row.city || '', source: row.source || 'Manual', dataType: row.dataType || 'General',
      status: row.status || 'New', owner: ownerId, teamLeaderId: leaderOfAgent(ownerId)?._id || '', notes: row.notes || '',
    });
    setShowForm(true);
  }

  async function submit(event) {
    event.preventDefault();
    try {
      setSaving(true);
      const payload = { ...form };
      if (payload.dataType === 'Other') {
        if (!customFormType.trim()) { toast('Please enter a name for the new data type', 'error'); setSaving(false); return; }
        payload.dataType = customFormType.trim();
      }
      delete payload.teamLeaderId;
      if (!payload.owner) payload.owner = null;
      if (!payload.email) delete payload.email;
      if (editing) await api.patch(`/contacts/${editing._id}`, payload);
      else await api.post('/contacts', payload);
      setShowForm(false);
      await load();
      toast(editing ? 'Data record updated' : 'Lead added');
    } catch (requestError) {
      toast(requestError.message || 'Could not save this record', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.name}'s data record?`)) return;
    try {
      await api.delete(`/contacts/${row._id}`);
      await load();
      toast('Data record deleted');
    } catch (requestError) {
      toast(requestError.message || 'Could not delete this record', 'error');
    }
  }

  async function importData(file) {
    if (!file) return;
    setImporting(true);
    try {
      const rowsToImport = await parseImportFile(file);
      if (!rowsToImport.every((row) => row.name && row.phone)) {
        throw new Error('Every data row must include Name and Phone columns.');
      }
      const leader = teamLeaders.find((item) => String(item._id) === String(importTeamLeaderId));
      const preparedRows = rowsToImport.map((row) => ({
        ...row,
        teamLeader: row.teamLeader || row.team_leader || row['Team Leader'] || leader?.name || '',
        teamLeaderId: row.teamLeaderId || importTeamLeaderId || '',
      }));
      const finalImportType = importDataType === 'Other' ? customImportType.trim() : importDataType;
      if (!finalImportType) throw new Error('You selected Other, please enter a new data type name.');
      const { data } = await api.post('/contacts/import', { rows: preparedRows, dataType: finalImportType, teamLeaderId: importTeamLeaderId || null });
      await load();
      toast(`${data.imported} records imported; ${data.skipped} skipped`);
    } catch (requestError) {
      toast(requestError.message || 'Data import failed', 'error');
    } finally {
      setImporting(false);
    }
  }

  async function transferSelected() {
    if (!transferAgent || selectedIds.length === 0) {
      toast('Select records and an agent before transferring', 'error');
      return;
    }
    try {
      const { data } = await api.post('/contacts/transfer', { contactIds: selectedIds, agentId: transferAgent });
      await load();
      setTransferAgent('');
      toast(`${data.transferred} records transferred to the agent`);
    } catch (requestError) {
      toast(requestError.message || 'Data transfer failed', 'error');
    }
  }

  const setSelected = (id, checked) => setSelectedIds((current) => checked ? [...new Set([...current, id])] : current.filter((value) => value !== id));

  return (
    <div className="data-page mx-auto w-full max-w-[1450px] p-4 sm:p-6">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-[26px] font-extrabold tracking-tight text-slate-900">Data</h1><p className="mt-1 text-sm text-slate-500">{rows.length} records in your workspace</p></div>
        <div className="flex flex-wrap gap-2">
          {canEdit && <><select value={importDataType} onChange={(event) => setImportDataType(event.target.value)} aria-label="Imported data type" className={inputClass + ' w-auto'}>{dataTypes.filter((value) => value !== 'All').map((type) => <option key={type} value={type}>{type}</option>)}</select>{importDataType === 'Other' && <input value={customImportType} onChange={(event) => setCustomImportType(event.target.value)} placeholder="Enter new data type name" className={inputClass + ' w-auto'} />}<select value={importTeamLeaderId} onChange={(event) => setImportTeamLeaderId(event.target.value)} aria-label="Import team leader" className={inputClass + ' w-auto'}><option value="">Import: No Team Leader</option>{teamLeaders.map((leader) => <option key={leader._id} value={leader._id}>TL: {leader.name}</option>)}</select><label className={`flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 ${importing ? 'pointer-events-none opacity-60' : ''}`}><FileUp size={16} />{importing ? 'Importing...' : 'Import Data'}<input type="file" accept=".csv,.xlsx" className="sr-only" disabled={importing} onChange={(event) => { importData(event.target.files?.[0]); event.target.value = ''; }} /></label></>}
          {canEdit && <button onClick={openAdd} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Plus size={16} />Add Lead One by One</button>}
        </div>
      </header>

      <section className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
        <div className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, phone, company, team leader..." className={`${inputClass} pl-9`} /></div>
        <select value={dataTypeFilter} onChange={(event) => setDataTypeFilter(event.target.value)} aria-label="Filter by data type" className={inputClass + ' w-auto min-w-[150px]'}><option value="All">All Data Types</option>{dataTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select>
        <select value={teamLeaderFilter} onChange={(event) => setTeamLeaderFilter(event.target.value)} aria-label="Filter by team leader" className={inputClass + ' w-auto min-w-[160px]'}><option value="All">All Team Leaders</option>{teamLeaders.map((leader) => <option key={leader._id} value={leader._id}>{leader.name}</option>)}</select>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status" className={inputClass + ' w-auto min-w-[140px]'}><option value="All">All Statuses</option>{STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select>
      </section>

      {canEdit && <section className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
        <span className="mr-1 text-sm font-semibold text-slate-600">{selectedIds.length} selected</span>
        <select value={transferAgent} onChange={(event) => setTransferAgent(event.target.value)} aria-label="Select agent for transfer" className={inputClass + ' w-auto min-w-[190px]'}><option value="">Transfer to agent...</option>{team.map((agent) => <option key={agent._id} value={agent._id}>{agent.name}{leaderOfAgent(agent._id) ? ` (TL: ${leaderOfAgent(agent._id).name})` : ''}</option>)}</select>
        <button onClick={transferSelected} disabled={!selectedIds.length || !transferAgent} className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3.5 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"><ArrowRightLeft size={16} />Transfer Data to Agent</button>
      </section>}

      {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left text-sm">
            <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500"><tr>{canEdit && <th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select all visible data" checked={allVisibleSelected} onChange={(event) => setSelectedIds(event.target.checked ? [...new Set([...selectedIds, ...filtered.map((row) => row._id)])] : selectedIds.filter((id) => !filtered.some((row) => row._id === id)))} /></th>}<th className="px-5 py-3.5">Name</th><th className="px-4 py-3.5">Phone</th><th className="px-4 py-3.5">Data Type</th><th className="px-4 py-3.5">City</th><th className="px-4 py-3.5">Source</th><th className="px-4 py-3.5">Assigned Agent</th><th className="px-4 py-3.5">Team Leader</th><th className="px-4 py-3.5">Status</th>{canEdit && <th className="px-4 py-3.5 text-right">Actions</th>}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {loading && <tr><td colSpan={canEdit ? 10 : 8} className="p-10 text-center text-slate-500">Loading data...</td></tr>}
              {!loading && filtered.map((row) => <tr key={row._id} className="hover:bg-slate-50/70">{canEdit && <td className="px-4 py-3.5"><input type="checkbox" aria-label={`Select ${row.name}`} checked={selectedIds.includes(row._id)} onChange={(event) => setSelected(row._id, event.target.checked)} /></td>}<td className="px-5 py-3.5"><span className="font-bold text-slate-800">{row.name}</span><span className="mt-0.5 block text-xs text-slate-400">{row.email || row.company || ''}</span></td><td className="px-4 py-3.5 text-slate-600">{row.phone}</td><td className="px-4 py-3.5"><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">{row.dataType || 'General'}</span></td><td className="px-4 py-3.5 text-slate-600">{row.city || '-'}</td><td className="px-4 py-3.5 text-slate-600">{row.source || 'Manual'}</td><td className="px-4 py-3.5 text-slate-600">{row.owner?.name || 'Unassigned'}</td><td className="px-4 py-3.5 text-slate-600">{leaderOfAgent(row.owner?._id || row.owner)?.name || row.teamLeader?.name || row.teamLeader || 'Unassigned'}</td><td className="px-4 py-3.5 text-slate-600">{row.status || 'New'}</td>{canEdit && <td className="px-4 py-3.5"><div className="flex justify-end gap-2"><button onClick={() => openEdit(row)} aria-label={`Edit ${row.name}`} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600"><Pencil size={15} /></button><button onClick={() => remove(row)} aria-label={`Delete ${row.name}`} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-600"><Trash2 size={15} /></button></div></td>}</tr>)}
              {!loading && filtered.length === 0 && <tr><td colSpan={canEdit ? 10 : 8} className="p-10 text-center text-slate-500">No data matches these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4"><form onSubmit={submit} className="my-4 max-h-[92vh] w-full max-w-[500px] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center"><h2 className="flex-1 text-lg font-extrabold">{editing ? 'Edit Data' : 'Add Lead One by One'}</h2><button type="button" onClick={() => setShowForm(false)} aria-label="Close form" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={19} /></button></div>
        <div className="flex flex-col gap-3">
          <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Name" className={inputClass} />
          <input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone" className={inputClass} />
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email (optional)" className={inputClass} />
          <input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} placeholder="Company" className={inputClass} />
          <input value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} placeholder="City" className={inputClass} />
          <label className="text-xs font-bold text-slate-600">Data Type
            <select value={form.dataType} onChange={(event) => setForm({ ...form, dataType: event.target.value })} className={`${inputClass} mt-1.5`}>{dataTypes.filter((value) => value !== 'All').map((type) => <option key={type} value={type}>{type}</option>)}</select>
          </label>
          {form.dataType === 'Other' && <label className="text-xs font-bold text-slate-600">New Data Type Name<input required value={customFormType} onChange={(event) => setCustomFormType(event.target.value)} placeholder="Enter new data type name - e.g. Credit Card, Education" className={`${inputClass} mt-1.5`} /></label>}
          <input value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })} placeholder="Source" className={inputClass} />
          <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className={inputClass}>{STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select>
          <label className="text-xs font-bold text-slate-600">Team Leader
            <select value={form.teamLeaderId} onChange={(event) => setForm({ ...form, teamLeaderId: event.target.value, owner: '' })} className={`${inputClass} mt-1.5`}><option value="">All / No Team Leader</option>{teamLeaders.map((leader) => <option key={leader._id} value={leader._id}>{leader.name}</option>)}</select>
          </label>
          <label className="text-xs font-bold text-slate-600">Assigned Agent
            <select value={form.owner} onChange={(event) => setForm({ ...form, owner: event.target.value, teamLeaderId: leaderOfAgent(event.target.value)?._id || form.teamLeaderId })} className={`${inputClass} mt-1.5`}><option value="">Leave unassigned</option>{agentsForLeader(form.teamLeaderId).map((agent) => <option key={agent._id} value={agent._id}>{agent.name} ({ROLE_LABEL[agent.role]})</option>)}</select>
            {form.teamLeaderId && agentsForLeader(form.teamLeaderId).length === 0 && <span className="mt-1 block font-normal text-slate-500">No agents are assigned to this team leader.</span>}
          </label>
          <textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Notes" rows={3} className={inputClass} />
        </div>
        <button disabled={saving} className="mt-5 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">{saving ? 'Saving...' : editing ? 'Save changes' : 'Add Lead'}</button>
      </form></div>}
    </div>
  );
}