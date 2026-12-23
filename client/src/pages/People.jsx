import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2, Upload, Users, X } from 'lucide-react';
import api from '../services/api';
import { ROLE_LABEL, getRole } from '../utils/roles';
import { parseImportFile } from '../utils/parseImportFile';
import { useToast } from '../components/Toast';

const LEVEL = { admin: 4, manager: 3, team_leader: 2, agent: 1 };
const emptyForm = { name: '', email: '', phone: '', password: '', role: 'agent', status: 'active', assignedAgents: [], teamLeaderId: '' };
const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500';
const teamTabs = ['Agent', 'Team Leader', 'Calling History'];
const callTabs = ['Import', 'Interested', 'Not Interested', 'Call Data', 'Manage Data'];

export default function People() {
  const myRole = getRole();
  const canManageTeam = ['admin', 'manager', 'team_leader'].includes(myRole);
  const canManageCalls = ['admin', 'manager', 'team_leader'].includes(myRole);
  const [section, setSection] = useState('Agent');
  const [callSection, setCallSection] = useState('Call Data');
  const [users, setUsers] = useState([]);
  const [calls, setCalls] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [fileBusy, setFileBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const toast = useToast();

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/team');
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      toast(error.message || 'Could not load team members', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadCalls = useCallback(async () => {
    try {
      const { data } = await api.get('/calls');
      setCalls(Array.isArray(data) ? data : []);
    } catch (error) {
      toast(error.message || 'Could not load calling history', 'error');
    }
  }, [toast]);

  useEffect(() => {
    if (canManageTeam) loadTeam();
    loadCalls();
  }, [canManageTeam, loadTeam, loadCalls]);

  const agents = useMemo(() => users.filter((user) => user.role === 'agent'), [users]);
  const teamLeaders = useMemo(() => users.filter((user) => user.role === 'team_leader'), [users]);
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => (section === 'Team Leader'
      ? user.role === 'team_leader' || (myRole === 'admin' && user.role === 'manager')
      : user.role === 'agent')
      && [user.name, user.email, user.phone, ROLE_LABEL[user.role]].join(' ').toLowerCase().includes(query));
  }, [users, section, search, myRole]);

  const filteredCalls = useMemo(() => {
    const query = search.trim().toLowerCase();
    return calls.filter((call) => {
      const disposition = call.disposition || '';
      const matchesTab = callSection === 'Interested' ? disposition === 'Interested'
        : callSection === 'Not Interested' ? disposition === 'Not Interested'
          : true;
      const matchesQuery = !query || [call.contact?.name, call.contact?.phone, call.agent?.name, disposition]
        .some((value) => String(value || '').toLowerCase().includes(query));
      return matchesTab && matchesQuery;
    });
  }, [calls, callSection, search]);

  function openAdd(role) {
    setEditing(null);
    setForm({ ...emptyForm, role });
    setFormError('');
    setShowForm(true);
  }

  function openEdit(user) {
    setEditing(user);
    const currentLeader = teamLeaders.find((leader) => (leader.assignedAgents || []).some((agent) => String(agent._id || agent) === String(user._id)));
    setForm({
      name: user.name || '', email: user.email || '', phone: user.phone || '', password: '',
      role: user.role, status: user.status || 'active',
      assignedAgents: (user.assignedAgents || []).map((agent) => String(agent._id || agent)),
      teamLeaderId: currentLeader ? String(currentLeader._id) : '',
    });
    setFormError('');
    setShowForm(true);
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...form };
      const selectedLeaderId = payload.teamLeaderId;
      delete payload.teamLeaderId;
      if (!payload.password) delete payload.password;
      if (payload.role !== 'team_leader') delete payload.assignedAgents;
      let savedUser = editing;
      if (editing) await api.patch(`/team/${editing._id}`, payload);
      else {
        const { data } = await api.post('/team', payload);
        savedUser = data?.user || data;
      }
      if (form.role === 'agent' && savedUser?._id) {
        const agentId = String(savedUser._id);
        await Promise.all(teamLeaders.map(async (leader) => {
          const currentIds = (leader.assignedAgents || []).map((agent) => String(agent._id || agent));
          const shouldHave = String(leader._id) === String(selectedLeaderId);
          const hasAgent = currentIds.includes(agentId);
          if (shouldHave === hasAgent) return;
          const nextIds = shouldHave ? [...currentIds, agentId] : currentIds.filter((id) => id !== agentId);
          await api.patch(`/team/${leader._id}`, { assignedAgents: nextIds });
        }));
      }
      setShowForm(false);
      await loadTeam();
      toast(editing ? 'Team member updated' : `${ROLE_LABEL[form.role]} created`);
    } catch (error) {
      setFormError(error.message || 'Could not save this team member');
    } finally {
      setSaving(false);
    }
  }

  async function remove(user) {
    if (!window.confirm(`Delete ${user.name}?`)) return;
    try {
      await api.delete(`/team/${user._id}`);
      await loadTeam();
      toast('Team member deleted');
    } catch (error) {
      toast(error.message || 'Could not delete this team member', 'error');
    }
  }

  async function importCalls(file) {
    if (!file) return;
    setFileBusy(true);
    try {
      const rows = await parseImportFile(file);
      if (!rows.every((row) => row.phone && (row.disposition || row.outcome))) {
        throw new Error('Each call row needs Phone and Outcome (or Disposition) columns.');
      }
      const { data } = await api.post('/calls/import', { rows });
      await loadCalls();
      toast(`${data.imported} call records imported; ${data.skipped} skipped`);
    } catch (error) {
      toast(error.message || 'Call history import failed', 'error');
    } finally {
      setFileBusy(false);
    }
  }

  async function removeCall(call) {
    if (!window.confirm(`Delete the call record for ${call.contact?.name || 'this contact'}?`)) return;
    try {
      await api.delete(`/calls/${call._id}`);
      await loadCalls();
      toast('Call record deleted');
    } catch (error) {
      toast(error.message || 'Could not delete call record', 'error');
    }
  }

  const addRole = section === 'Team Leader' ? 'team_leader' : 'agent';
  const canCreate = canManageTeam && LEVEL[myRole] > LEVEL[addRole];

  return (
    <div className="mx-auto w-full max-w-[1450px] p-4 sm:p-6">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight text-slate-900">Team</h1>
          <p className="mt-1 text-sm text-slate-500">Manage agents, team leaders, and calling history.</p>
        </div>
        {section !== 'Calling History' && <div className="flex flex-wrap gap-2">
          {myRole === 'admin' && <button onClick={() => openAdd('manager')} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"><Plus size={16} />Add Manager</button>}
          {canCreate && <button onClick={() => openAdd(addRole)} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"><Plus size={16} />Add {ROLE_LABEL[addRole]}</button>}
        </div>}
      </header>

      <div className="mb-5 flex flex-wrap gap-2">
        {teamTabs.map((tab) => (
          <button key={tab} onClick={() => { setSection(tab); setSearch(''); }} className={`rounded-xl px-4 py-2.5 text-sm font-bold ${section === tab ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
            {tab}
          </button>
        ))}
      </div>

      {section !== 'Calling History' ? (
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800"><Users size={17} className="text-indigo-600" />{filteredUsers.length} {section === 'Agent' ? 'agents' : myRole === 'admin' ? 'team leaders and managers' : 'team leaders'}</div>
            <div className="relative w-full sm:w-[280px]">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or phone" className={`${inputClass} pl-9`} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3.5">Name</th><th className="px-4 py-3.5">Email</th><th className="px-4 py-3.5">Phone</th><th className="px-4 py-3.5">{section === 'Agent' ? 'Team Leader' : 'Assigned Agents'}</th><th className="px-4 py-3.5">Status</th><th className="px-4 py-3.5 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading && <tr><td colSpan={6} className="p-8 text-center text-slate-500">Loading team...</td></tr>}
                {!loading && filteredUsers.map((user) => {
                  const leaders = users.filter((leader) => leader.role === 'team_leader' && (leader.assignedAgents || []).some((agent) => String(agent._id || agent) === String(user._id)));
                  const assigned = section === 'Agent' ? leaders.map((leader) => leader.name).join(', ') || 'Unassigned' : (user.assignedAgents || []).map((agent) => agent.name || 'Agent').join(', ') || 'No agents assigned';
                  const canManageUser = canManageTeam && LEVEL[myRole] > LEVEL[user.role];
                  return <tr key={user._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5"><div className="font-bold text-slate-800">{user.name}</div><div className="mt-0.5 text-xs text-slate-400">{ROLE_LABEL[user.role]}</div></td>
                    <td className="px-4 py-3.5 text-slate-600">{user.email || '-'}</td>
                    <td className="px-4 py-3.5 text-slate-600">{user.phone || '-'}</td>
                    <td className="max-w-[260px] px-4 py-3.5 text-slate-600">{assigned}</td>
                    <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${user.status === 'inactive' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>{user.status || 'active'}</span></td>
                    <td className="px-4 py-3.5"><div className="flex justify-end gap-2">{canManageUser && <><button onClick={() => openEdit(user)} aria-label={`Edit ${user.name}`} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600"><Pencil size={15} /></button><button onClick={() => remove(user)} aria-label={`Delete ${user.name}`} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-600"><Trash2 size={15} /></button></>}</div></td>
                  </tr>;
                })}
                {!loading && filteredUsers.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-500">No {section.toLowerCase()} found.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {callTabs.map((tab) => <button key={tab} onClick={() => setCallSection(tab)} className={`rounded-xl px-3.5 py-2 text-sm font-bold ${callSection === tab ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{tab}</button>)}
          </div>
          {callSection === 'Import' ? (
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="font-bold text-slate-900">Import Calling History</h2>
              <p className="mt-1 text-sm text-slate-500">CSV or XLSX file must contain Phone and Outcome or Disposition columns. Phone numbers are matched to existing data.</p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700">
                <Upload size={16} />{fileBusy ? 'Importing...' : 'Choose call history file'}
                <input type="file" accept=".csv,.xlsx" className="sr-only" disabled={fileBusy} onChange={(event) => { importCalls(event.target.files?.[0]); event.target.value = ''; }} />
              </label>
            </section>
          ) : (
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
                <div><h2 className="font-bold text-slate-900">{callSection}</h2><p className="mt-1 text-xs text-slate-500">{filteredCalls.length} records</p></div>
                <div className="relative w-full sm:w-[280px]"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search contact or agent" className={`${inputClass} pl-9`} /></div>
                <button onClick={() => { const csv = ['Contact,Phone,Agent,Outcome,Duration,Notes', ...filteredCalls.map((call) => [call.contact?.name, call.contact?.phone, call.agent?.name, call.disposition, call.duration, call.remarks].map((value) => `"${String(value || '').replace(/"/g, '""')}"`).join(','))].join('\r\n'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'dialmitra-calling-history.csv'; link.click(); URL.revokeObjectURL(link.href); toast('Calling history exported'); }} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"><Download size={15} />Export CSV</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Contact</th><th className="px-4 py-3">Agent</th><th className="px-4 py-3">Outcome</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Date</th>{callSection === 'Manage Data' && <th className="px-4 py-3 text-right">Action</th>}</tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCalls.map((call) => <tr key={call._id} className="hover:bg-slate-50/70"><td className="px-5 py-3.5"><span className="font-bold text-slate-800">{call.contact?.name || 'Unknown'}</span><span className="mt-0.5 block text-xs text-slate-400">{call.contact?.phone || '-'}</span></td><td className="px-4 py-3.5 text-slate-600">{call.agent?.name || '-'}</td><td className="px-4 py-3.5 text-slate-600">{call.disposition}</td><td className="px-4 py-3.5 text-slate-600">{Math.floor((call.duration || 0) / 60)}:{String((call.duration || 0) % 60).padStart(2, '0')}</td><td className="px-4 py-3.5 text-slate-500">{new Date(call.createdAt).toLocaleString()}</td>{callSection === 'Manage Data' && <td className="px-4 py-3.5 text-right">{canManageCalls && <button onClick={() => removeCall(call)} aria-label={`Delete call record for ${call.contact?.name || 'contact'}`} className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-300 hover:text-red-600"><Trash2 size={15} /></button>}</td>}</tr>)}
                    {filteredCalls.length === 0 && <tr><td colSpan={callSection === 'Manage Data' ? 6 : 5} className="p-8 text-center text-slate-500">No calling history matches this section.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4">
          <form onSubmit={submit} className="my-4 max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center"><h2 className="flex-1 text-lg font-extrabold">{editing ? 'Edit' : 'Create'} {ROLE_LABEL[form.role]}</h2><button type="button" onClick={() => setShowForm(false)} aria-label="Close form" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={19} /></button></div>
            <div className="flex flex-col gap-3">
              <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Full name" className={inputClass} />
              <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email" className={inputClass} />
              <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone" className={inputClass} />
              <input type="password" required={!editing} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={editing ? 'New password (optional)' : 'Temporary password'} className={inputClass} />
              {form.role === 'agent' && (
                <label className="text-xs font-bold text-slate-600">Assign Team Leader
                  <select value={form.teamLeaderId} onChange={(event) => setForm({ ...form, teamLeaderId: event.target.value })} className={`${inputClass} mt-1.5`}>
                    <option value="">No Team Leader (Unassigned)</option>
                    {teamLeaders.map((leader) => <option key={leader._id} value={leader._id}>{leader.name}</option>)}
                  </select>
                  {teamLeaders.length === 0 && <span className="mt-1 block font-normal text-slate-500">Pehle Team Leader banao, fir yahan dikhega.</span>}
                </label>
              )}
              {form.role === 'team_leader' && <fieldset className="rounded-xl border border-slate-200 p-3"><legend className="px-1 text-xs font-bold text-slate-600">Assigned agents</legend><div className="max-h-36 space-y-2 overflow-y-auto">{agents.map((agent) => <label key={agent._id} className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={form.assignedAgents.includes(String(agent._id))} onChange={(event) => setForm((current) => ({ ...current, assignedAgents: event.target.checked ? [...current.assignedAgents, String(agent._id)] : current.assignedAgents.filter((id) => id !== String(agent._id)) }))} />{agent.name}</label>)}{agents.length === 0 && <p className="text-xs text-slate-500">Create agents first to assign them.</p>}</div></fieldset>}
              {editing && <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className={inputClass}><option value="active">Active</option><option value="inactive">Inactive</option></select>}
            </div>
            {formError && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
            <button disabled={saving} className="mt-5 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">{saving ? 'Saving...' : editing ? 'Save changes' : `Create ${ROLE_LABEL[form.role]}`}</button>
          </form>
        </div>
      )}
    </div>
  );
}