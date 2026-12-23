import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Phone, TrendingUp } from 'lucide-react';
import { Card, PageFrame, PageHeader, SelectFilter } from '../components/PagePrimitives';
import { useToast } from '../components/Toast';
import { getStored, OPPORTUNITY_STAGES, setStored } from '../utils/storage';

const tint = ['bg-indigo-600', 'bg-sky-500', 'bg-amber-500', 'bg-emerald-600', 'bg-red-500'];
const soft = ['bg-indigo-50', 'bg-sky-50', 'bg-amber-50', 'bg-emerald-50', 'bg-red-50'];

export default function SalesFlow() {
  const [opportunities, setOpportunities] = useState(() => getStored('opportunities'));
  const [range, setRange] = useState('All opportunities');
  const toast = useToast();
  const visible = useMemo(() => range === 'All opportunities' ? opportunities : opportunities.filter((item) => item.stage === range), [opportunities, range]);

  function move(item, direction) {
    const currentIndex = OPPORTUNITY_STAGES.indexOf(item.stage);
    const nextStage = OPPORTUNITY_STAGES[currentIndex + direction];
    if (!nextStage) return;
    const next = opportunities.map((opportunity) => opportunity.id === item.id ? { ...opportunity, stage: nextStage, updatedAt: new Date().toISOString() } : opportunity);
    setOpportunities(next);
    setStored('opportunities', next);
    toast(`${item.name} moved to ${nextStage}`);
  }

  return <PageFrame>
    <PageHeader title="Sales Flow" subtitle="Move opportunities through each step of your customer journey." filter={<SelectFilter label="Filter stages" value={range} onChange={setRange} options={['All opportunities', ...OPPORTUNITY_STAGES].map((value) => ({ value, label: value }))} />} />
    <div className="mb-4 flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800"><TrendingUp size={17} /><span>Drag-free stage controls keep your shared opportunity list in sync with this board.</span></div>
    <div className="grid grid-cols-1 gap-4 2xl:grid-cols-5 xl:grid-cols-3 md:grid-cols-2">
      {OPPORTUNITY_STAGES.map((stage, stageIndex) => {
        const cards = visible.filter((item) => item.stage === stage);
        const total = cards.reduce((sum, item) => sum + Number(item.value || 0), 0);
        return <section key={stage} className="min-w-0">
          <Card className="mb-3 p-4">
            <div className="flex items-center justify-between gap-2"><h2 className="text-sm font-extrabold text-slate-800">{stage}</h2><span className={`rounded-full px-2.5 py-1 text-xs font-bold text-slate-700 ${soft[stageIndex]}`}>{cards.length}</span></div>
            <p className="mt-2 text-xs font-semibold text-slate-500">Rs {total.toLocaleString('en-IN')} total value</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${tint[stageIndex]}`} style={{ width: `${opportunities.length ? Math.max(8, cards.length / opportunities.length * 100) : 0}%` }} /></div>
          </Card>
          <div className="space-y-3">
            {cards.map((item) => <Card key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-2"><div className="min-w-0"><h3 className="truncate text-sm font-extrabold text-slate-900">{item.name}</h3><p className="mt-1 truncate text-xs text-slate-500">{item.company}</p></div><span className="shrink-0 rounded-lg bg-slate-50 px-2 py-1 text-xs font-bold text-slate-700">Rs {Number(item.value).toLocaleString('en-IN')}</span></div>
              <a href={`tel:${item.phone}`} className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600"><Phone size={14} />{item.phone}</a>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <button disabled={stageIndex === 0} onClick={() => move(item, -1)} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft size={13} />Move back</button>
                <button disabled={stageIndex === OPPORTUNITY_STAGES.length - 1} onClick={() => move(item, 1)} className="flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40">Move forward<ArrowRight size={13} /></button>
              </div>
            </Card>)}
            {cards.length === 0 && <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-3 py-8 text-center text-xs text-slate-400">No opportunities in this stage</div>}
          </div>
        </section>;
      })}
    </div>
  </PageFrame>;
}
