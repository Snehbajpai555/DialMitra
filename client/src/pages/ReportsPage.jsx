import { BarChart3, Download, TrendingUp, PhoneCall, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
const data=[{name:'New',value:40},{name:'Qualified',value:68},{name:'Proposal',value:52},{name:'Won',value:34},{name:'Lost',value:18}];
export default function ReportsPage(){
 return <>
 <div className="page-heading"><div><p className="eyebrow">Analytics</p><h1>Reports</h1></div><button className="secondary-button" onClick={()=>window.print()}><Download size={16}/>Export Report</button></div>
 <div className="report-types"><button><PhoneCall/><span>Call Report</span></button><button><Users/><span>Lead Report</span></button><button><TrendingUp/><span>Agent Report</span></button><button><BarChart3/><span>Campaign Report</span></button></div>
 <section className="panel chart-panel tall"><div className="panel-head"><div><h2>Lead Conversion</h2><p>Stage-wise performance</p></div><select><option>This month</option></select></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name" axisLine={false}/><YAxis axisLine={false}/><Tooltip/><Bar dataKey="value" fill="#6d5ce8" radius={[6,6,0,0]} barSize={38}/></BarChart></ResponsiveContainer></div></section>
 </>
}
