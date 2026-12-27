import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, PhoneCall, Workflow, MessageCircle, BarChart3, Check, Play, Sparkles, Zap } from 'lucide-react';

export default function HomePage(){
  const navigate = useNavigate();
  const [count, setCount] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setCount(c => c < 5000 ? c + 37 : 5000), 20);
    return () => clearInterval(t);
  }, []);

  const features = [
    ['Unified Calling', PhoneCall, 'Connect every call to your CRM automatically. No manual dialing, no missed follow-ups.'],
    ['Visual Pipelines', Workflow, 'Move leads through a clear and customizable sales journey. Drag, drop, done.'],
    ['WhatsApp Inbox', MessageCircle, 'Manage conversations and approved templates together. Call ke baad auto WhatsApp.'],
    ['Actionable Reports', BarChart3, 'Track team, campaign and pipeline performance. 15+ live reports.'],
  ];

  return (
    <div className="min-h-screen bg-[#0f0a2e] text-white overflow-x-hidden font-sans">
      <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}} @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}} .float{animation:float 3s ease-in-out infinite}`}</style>

      <header className="flex justify-between items-center px-4 md:px-12 py-4 md:py-5 relative z-10">
        <div className="flex items-center gap-2 text-xl md:text-2xl font-black"><span className="bg-orange-500 w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0">DM</span>Dial<span className="text-orange-400 -ml-2">Mitra</span></div>
        <nav className="hidden md:flex gap-8 text-sm text-white/70"><a href="#features">Features</a><a href="#pricing">Pricing</a><a href="#how">How it works</a></nav>
        <div className="flex gap-2 shrink-0">
          <button onClick={()=>navigate('/login')} className="px-3 md:px-4 py-2 text-sm md:text-base rounded-full border border-white/30 hover:bg-white/10">Sign in</button>
          <button onClick={()=>navigate('/login')} className="px-3 md:px-5 py-2 text-sm md:text-base rounded-full bg-orange-500 font-bold hover:scale-105 transition shadow-lg shadow-orange-500/40">Start Free</button>
        </div>
      </header>

      <div className="relative px-4 md:px-12 pt-8 md:pt-14 pb-12 md:pb-16 text-center">
        <div className="absolute w-[280px] md:w-[400px] h-[280px] md:h-[400px] bg-purple-600/40 blur-[100px] md:blur-[120px] rounded-full -top-20 -left-20 animate-pulse"></div>
        <div className="absolute w-[250px] md:w-[350px] h-[250px] md:h-[350px] bg-orange-500/30 blur-[100px] md:blur-[120px] rounded-full top-40 -right-20 animate-pulse"></div>

        <div className="relative">
          <span className="bg-white/10 border border-white/20 px-3 md:px-4 py-1.5 rounded-full text-[11px] md:text-xs tracking-wide inline-flex items-center gap-1"><Sparkles size={14}/> #1 Telecalling CRM in India</span>
          <h1 className="text-[32px] sm:text-5xl md:text-7xl font-black leading-[1.08] mt-5 md:mt-6">Power every conversation.<br/><span className="bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">Grow every relationship.</span></h1>
          <p className="text-white/60 max-w-xl mx-auto mt-4 md:mt-5 text-[15px] md:text-lg">DialMitra brings calling, leads, pipelines, WhatsApp and analytics into one modern workspace. Team din me 3x zyada calls karegi.</p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 mt-7 md:mt-8 max-w-sm sm:max-w-none mx-auto">
            <button onClick={()=>navigate('/login')} className="bg-orange-500 px-7 py-3.5 rounded-full font-bold text-base md:text-lg hover:scale-105 hover:shadow-xl hover:shadow-orange-500/30 transition flex items-center justify-center gap-2 w-full sm:w-auto">Start for free <ArrowRight size={18}/></button>
            <button onClick={()=>document.querySelector('#pricing')?.scrollIntoView({behavior:'smooth'})} className="bg-white text-black px-7 py-3.5 rounded-full font-bold text-base md:text-lg hover:scale-105 transition flex items-center justify-center gap-2 w-full sm:w-auto"><Play size={18}/> View pricing</button>
          </div>
          <p className="text-sm text-white/50 mt-4">No credit card needed • <b className="text-white">{count}+</b> teams already using</p>

          <div className="relative max-w-4xl mx-auto mt-10 md:mt-12">
            <div className="bg-white text-black rounded-[20px] md:rounded-[24px] p-4 md:p-6 shadow-2xl md:rotate-[-1deg] hover:rotate-0 transition duration-500 text-left">
              <div className="flex justify-between items-center gap-2"><b className="text-sm md:text-base truncate">Good morning, Arya 👋</b><span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs shrink-0">● Live</span></div>
              <div className="grid grid-cols-3 gap-2 md:gap-3 mt-4">
                {[['Calls','248','bg-purple-100'],['Leads','132','bg-green-100'],['Revenue','₹4.8L','bg-orange-100']].map(([l,v,c])=>(
                  <div key={l} className={`${c} p-3 md:p-4 rounded-2xl min-w-0`}><p className="text-[11px] md:text-xs text-gray-500">{l}</p><p className="text-lg md:text-3xl font-black truncate">{v}</p></div>
                ))}
              </div>
              <div className="mt-4 space-y-2 text-sm">
                {[['Aarya Sharma','Interested • Follow-up tomorrow'],['Ira Agarwal','Did not pick • Retry at 5 PM'],['Sara Gupta','Call Back Later']].map(([n,s])=>(
                  <div key={n} className="flex justify-between items-center gap-2 bg-gray-50 p-3 rounded-xl"><span className="min-w-0 truncate">📞 <b>{n}</b> <span className="text-gray-500 hidden md:inline">- {s}</span></span><button onClick={()=>navigate('/login')} className="bg-purple-700 text-white px-3 py-1.5 rounded-full text-xs shrink-0">Call Now</button></div>
                ))}
              </div>
            </div>
            <div className="absolute -left-2 md:-left-10 -top-6 bg-white text-black px-4 py-3 rounded-2xl shadow-xl float hidden md:block text-left">🎉 <b>New Lead!</b><br/><span className="text-xs text-gray-500">Arjun Mehta • Just now</span></div>
            <div className="absolute -right-2 md:-right-10 top-24 bg-white text-black px-4 py-3 rounded-2xl shadow-xl animate-pulse hidden md:block text-left">💬 <b>WhatsApp Sent</b><br/><span className="text-xs text-gray-500">Template delivered</span></div>
          </div>
        </div>
      </div>

      <div className="bg-orange-500 py-3 overflow-hidden whitespace-nowrap"><div className="inline-block animate-[marquee_20s_linear_infinite] font-bold text-sm md:text-base">AUTO-DIALER • SMART PIPELINE • WHATSAPP • CALL RECORDING • REPORTS • LEAD MANAGEMENT • AUTO-DIALER • SMART PIPELINE • WHATSAPP •&nbsp;</div></div>

      <section id="features" className="px-4 md:px-12 py-12 md:py-16">
        <p className="text-center text-orange-400 font-bold text-xs md:text-sm tracking-widest">ONE CONNECTED WORKSPACE</p>
        <h2 className="text-[28px] md:text-5xl font-black text-center mt-2 leading-tight">Everything your sales team needs</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mt-8 md:mt-10 max-w-6xl mx-auto">
          {features.map(([title, Icon, text])=>(
            <article key={title} className="bg-white/5 border border-white/10 p-5 md:p-6 rounded-3xl hover:bg-white/10 md:hover:-translate-y-2 transition duration-300 cursor-pointer group">
              <span className="bg-orange-500/20 w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition"><Icon size={22}/></span>
              <h3 className="font-bold text-lg md:text-xl mt-4">{title}</h3><p className="text-white/60 text-sm mt-1">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how" className="px-4 md:px-12 pb-12 md:pb-16">
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-purple-600 to-pink-500 rounded-[24px] md:rounded-[32px] p-6 md:p-12 text-center">
          <h2 className="text-2xl md:text-4xl font-black flex items-center justify-center gap-2"><Zap/> 3 Step me shuru karo</h2>
          <div className="grid md:grid-cols-3 gap-4 md:gap-6 mt-7 md:mt-8 text-left">
            {[['1','Leads Upload Karo','Excel / Manual / Integration se'],['2','Campaign Banao','Pipeline + Agents select karo'],['3','Calling Shuru','Auto-dialer ON, dispose & follow-up']].map(([n,t,d])=>(
              <div key={n} className="bg-black/20 p-5 rounded-2xl hover:bg-black/30 transition"><span className="bg-white text-black w-10 h-10 rounded-full flex items-center justify-center font-black">{n}</span><h3 className="font-bold mt-3">{t}</h3><p className="text-white/70 text-sm">{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="px-4 md:px-12 pb-12 md:pb-16">
        <p className="text-center text-orange-400 font-bold text-xs md:text-sm tracking-widest">SIMPLE PRICING</p>
        <h2 className="text-[28px] md:text-5xl font-black text-center mt-2 leading-tight">Choose the plan that fits your team</h2>
        <div className="grid md:grid-cols-2 gap-6 md:gap-5 max-w-4xl mx-auto mt-10">
          {[['Lite','17,999','10 users','15k contacts','2 pipelines', false],['Plus','24,999','20 users','2 lakh contacts','4 pipelines', true]].map(([name,price,users,contacts,pipelines,featured])=>(
            <article key={name} className={featured ? "bg-gradient-to-b from-orange-500 to-pink-500 p-6 md:p-7 rounded-3xl relative md:hover:-translate-y-2 transition shadow-2xl shadow-orange-500/30" : "bg-white text-black p-6 md:p-7 rounded-3xl md:hover:-translate-y-2 transition"}>
              {featured && <span className="absolute -top-3 right-6 bg-white text-black text-xs font-bold px-3 py-1 rounded-full">MOST POPULAR 🔥</span>}
              <span className="font-bold">{name}</span><h3 className="text-3xl md:text-4xl font-black mt-1">₹{price}<small className="text-base font-normal opacity-60">/ year</small></h3><p className="text-sm opacity-70 mt-1">New Year Offer</p>
              {[users,contacts,pipelines,'WhatsApp integrations','Priority support'].map(v=><div key={v} className="flex items-center gap-2 text-sm mt-2"><Check size={15}/>{v}</div>)}
              <button onClick={()=>navigate('/login')} className={featured ? "w-full mt-6 bg-white text-black py-3 rounded-full font-bold" : "w-full mt-6 bg-black text-white py-3 rounded-full font-bold"}>Get started</button>
            </article>
          ))}
        </div>
      </section>

      <div className="px-4 pb-12 md:pb-16 text-center">
        <h2 className="text-[28px] md:text-5xl font-black leading-tight">Ready ho? Aaj hi <span className="text-orange-400">DialMitra</span> try karo.</h2>
        <button onClick={()=>navigate('/login')} className="mt-6 bg-orange-500 px-8 py-4 rounded-full font-bold text-base md:text-lg hover:scale-105 transition w-full max-w-sm sm:w-auto">Get Started Free →</button>
        <p className="text-white/40 text-sm mt-8">© 2026 DialMitra • Made for Indian Sales Teams 🇮🇳</p>
      </div>
    </div>
  );
}