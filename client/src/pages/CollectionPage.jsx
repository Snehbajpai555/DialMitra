import { useEffect, useState } from 'react';
import { Plus, Search, Upload, MoreHorizontal, Trash2 } from 'lucide-react';
import api from '../services/api';
import { Modal, Alert, EmptyState, StatusBadge } from '../components/Ui';

export default function CollectionPage({ type='contacts', title='Contacts', fields=['name','phone','email','company','status'] }) {
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true); const [error,setError]=useState('');
  const [open,setOpen]=useState(false); const [search,setSearch]=useState('');
  const [form,setForm]=useState(Object.fromEntries(fields.map(f=>[f,''])));
  async function load(){setLoading(true);try{const {data}=await api.get(`/${type}`);setItems(data)}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load()},[type]);
  async function save(e){e.preventDefault();try{await api.post(`/${type}`,form);setOpen(false);setForm(Object.fromEntries(fields.map(f=>[f,''])));load()}catch(e){setError(e.message)}}
  async function remove(id){if(!window.confirm('Delete this record?'))return;try{await api.delete(`/${type}/${id}`);load()}catch(e){setError(e.message)}}
  const visible=items.filter(i=>JSON.stringify(i).toLowerCase().includes(search.toLowerCase()));
  const labels={name:'Name',phone:'Phone',email:'Email',company:'Company',status:'Status',title:'Title',value:'Value',stage:'Stage',name2:'Name'};
  return <>
    <div className="page-heading"><div><p className="eyebrow">Manage</p><h1>{title}</h1></div><div className="heading-actions"><button className="secondary-button"><Upload size={16}/>Import</button><button className="primary-button" onClick={()=>setOpen(true)}><Plus size={16}/>Add {title.replace(/s$/,'')}</button></div></div>
    <section className="panel table-panel"><div className="table-toolbar"><div className="table-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${title.toLowerCase()}`}/></div><button className="filter-button">Filters</button></div>
      <Alert error={error}/>
      {loading?<div className="loading">Loading {title.toLowerCase()}...</div>:visible.length===0?<EmptyState title={`No ${title.toLowerCase()} yet`} text={`Add a ${title.replace(/s$/,'').toLowerCase()} to begin.`}/>:<div className="table-wrap"><table><thead><tr>{fields.map(f=><th key={f}>{labels[f]||f}</th>)}<th>Created</th><th></th></tr></thead><tbody>{visible.map(item=><tr key={item._id}>{fields.map(f=><td key={f}>{f==='status'?<StatusBadge value={item[f]}/>:String(item[f]??'-')}</td>)}<td>{item.createdAt?new Date(item.createdAt).toLocaleDateString():'-'}</td><td><button className="row-menu" onClick={()=>remove(item._id)} aria-label="Delete"><Trash2 size={15}/></button></td></tr>)}</tbody></table></div>}
    </section>
    <Modal open={open} title={`Add ${title.replace(/s$/,'')}`} onClose={()=>setOpen(false)} footer={<><button className="secondary-button" onClick={()=>setOpen(false)}>Cancel</button><button className="primary-button" onClick={save}>Save</button></>}>
      <div className="form-grid">{fields.map(f=><label key={f}>{labels[f]||f}<input value={form[f]} onChange={e=>setForm({...form,[f]:e.target.value})} required={['name','phone','title'].includes(f)} placeholder={`Enter ${labels[f]?.toLowerCase()||f}`}/></label>)}</div>
    </Modal>
  </>
}
