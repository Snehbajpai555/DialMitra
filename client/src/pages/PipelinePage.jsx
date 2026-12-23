import { useEffect, useState } from 'react';
import { Plus, MoreHorizontal } from 'lucide-react';
import api from '../services/api';
import { Modal, Alert, EmptyState } from '../components/Ui';

export default function PipelinePage(){
 const [pipelines,setPipelines]=useState([]);const [leads,setLeads]=useState([]);const [open,setOpen]=useState(false);const [error,setError]=useState('');
 const [name,setName]=useState('');const [stages,setStages]=useState(['New','Contacted','Qualified','Proposal','Won']);
 useEffect(()=>{Promise.all([api.get('/pipelines'),api.get('/leads')]).then(([p,l])=>{setPipelines(p.data);setLeads(l.data)}).catch(e=>setError(e.message))},[]);
 async function create(e){e.preventDefault();try{await api.post('/pipelines',{name,stages:stages.map((n,i)=>({name:n,color:['#7c6fe9','#8d7af1','#4aa3a6','#e8a33e','#47a47c'][i],probability:[10,25,50,75,100][i]}))});setOpen(false);setName('');const r=await api.get('/pipelines');setPipelines(r.data)}catch(e){setError(e.message)}}
 const pipeline=pipelines[0];
 const stageNames=pipeline?.stages?.map(s=>s.name)||stages;
 return <>
  <div className="page-heading"><div><p className="eyebrow">Sales workflow</p><h1>Pipeline</h1></div><div className="heading-actions"><select className="filter-select"><option>{pipeline?.name||'Default Pipeline'}</option></select><button className="primary-button" onClick={()=>setOpen(true)}><Plus size={16}/>Create Pipeline</button></div></div>
  <Alert error={error}/>
  {stageNames.length===0?<EmptyState/>:<div className="kanban">{stageNames.map((stage,i)=>{const stageLeads=leads.filter(l=>l.stage===stage);return <section className="kanban-column" key={stage}><header><span className="stage-dot" style={{background:['#7c6fe9','#8d7af1','#4aa3a6','#e8a33e','#47a47c'][i]}}/><strong>{stage}</strong><b>{stageLeads.length}</b><button><MoreHorizontal size={16}/></button></header>{stageLeads.length?stageLeads.map(l=><article className="lead-card" key={l._id}><strong>{l.title}</strong><p>{l.contact?.name||'Lead'}</p><footer><span>₹{l.value||0}</span><small>{l.owner?.name?.[0]||'A'}</small></footer></article>):<div className="kanban-empty">Drop leads here</div>}</section>})}</div>}
  <Modal open={open} title="Create Pipeline" onClose={()=>setOpen(false)} footer={<><button className="secondary-button" onClick={()=>setOpen(false)}>Cancel</button><button className="primary-button" onClick={create}>Create</button></>}>
   <div className="form-grid"><label>Pipeline name<input value={name} onChange={e=>setName(e.target.value)} placeholder="New Sales Pipeline"/></label><label>Stages<textarea value={stages.join('\n')} onChange={e=>setStages(e.target.value.split('\n').filter(Boolean))}/></label></div>
  </Modal>
 </>
}
