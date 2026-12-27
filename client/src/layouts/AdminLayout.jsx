import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Target, GitBranch, Megaphone, PhoneCall, Sparkles, MessageCircle, FileText, BarChart3, Settings, LifeBuoy, Bell, LogOut, ChevronLeft, ChevronRight, Search, Menu, Home, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { canAccess, getRole, ROLE_LABEL } from '../utils/roles';

const menu = [
  { label: 'Overview', path: '/dashboard', Icon: LayoutDashboard, color: '#6366f1' },
  { label: 'Team', path: '/contacts', Icon: Users, color: '#0ea5e9' },
  { label: 'Data', path: '/leads', Icon: Target, color: '#f59e0b' },
  { label: 'Sales Flow', path: '/pipeline', Icon: GitBranch, color: '#8b5cf6' },
  { label: 'Drives', path: '/campaigns', Icon: Megaphone, color: '#ec4899' },
  { label: 'Calling History', path: '/call-logs', Icon: PhoneCall, color: '#10b981' },
  { label: 'Mitra AI', path: '/ai-agent', Icon: Sparkles, color: '#7c3aed' },
  { label: 'WhatsApp', path: '/whatsapp', Icon: MessageCircle, color: '#22c55e' },
  { label: 'Templates', path: '/templates', Icon: FileText, color: '#f97316' },
  { label: 'Insights', path: '/reports', Icon: BarChart3, color: '#06b6d4' },
];

const bottomMenu = [
  { label: 'Settings', path: '/settings', Icon: Settings, color: '#64748b' },
  { label: 'Help & Support', path: '/help', Icon: LifeBuoy, color: '#14b8a6' },
];

export default function AdminLayout() {
  const [user, setUser] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const navigate = useNavigate();
  const location = useLocation();
  const role = getRole();
  const { logout } = useAuth();

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    if (!u) navigate('/');
    setUser(u);
  }, [navigate]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const visibleMenu = menu.filter(item => canAccess(item.path));
  const visibleBottomMenu = bottomMenu.filter(item => canAccess(item.path));
  const activeItem = [...menu, ...bottomMenu].find(m => m.path === location.pathname);
  const showMobileHome = isMobile && location.pathname === '/dashboard';

  const handleLogout = () => { logout(); navigate('/'); };
  const closeMobileMenu = () => { if (isMobile) setMobileOpen(false); };

  const handleSearch = (e) => {
    if (e.key !== 'Enter' || !search.trim()) return;
    const q = search.toLowerCase();
    if (q.includes('data') && canAccess('/leads')) navigate('/leads');
    else if (q.includes('team') && canAccess('/contacts')) navigate('/contacts');
    else if ((q.includes('drive') || q.includes('campaign')) && canAccess('/campaigns')) navigate('/campaigns');
    else if (q.includes('call') && canAccess('/call-logs')) navigate('/call-logs');
    else navigate('/dashboard');
  };

  const bottomNav = [
    { label: 'Home', path: '/dashboard', Icon: Home },
    { label: 'Data', path: '/leads', Icon: Target },
    { label: 'WhatsApp', path: '/whatsapp', Icon: MessageCircle },
    { label: 'Calls', path: '/call-logs', Icon: PhoneCall },
    { label: 'Settings', path: '/settings', Icon: Settings },
  ].filter(item => canAccess(item.path));

  return (
    <div className="admin-shell flex min-h-screen bg-[#F6F7FB] font-sans">
      {!showMobileHome && mobileOpen && <button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-[15] bg-slate-950/45 md:hidden" />}
      {!showMobileHome && (
      <aside className={`admin-sidebar fixed left-0 top-0 z-20 flex h-screen flex-col bg-[#0B0B22] text-white transition-all duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`} style={{ width: collapsed ? '76px' : '260px' }}>
        <div className="flex items-center gap-3 px-5 h-[68px] border-b border-white/10">
          <div className="w-9 h-9 rounded-xl grid place-items-center font-extrabold text-[18px] shrink-0" style={{ background: 'var(--accent-color)' }}>D</div>
          {!collapsed && <div className="leading-none"><div className="font-extrabold text-[17px] tracking-tight">DialMitra</div><div className="text-[11px] text-white/50 mt-1">Smart Calling CRM</div></div>}
          <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-white/60 hover:text-white">{collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}</button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {!collapsed && <div className="text-[11px] font-bold tracking-widest text-white/40 px-3 mb-2">MAIN MENU</div>}
          <nav className="flex flex-col gap-1">
            {visibleMenu.map(({ label, path, Icon }) => (
              <NavLink key={path} to={path} onClick={closeMobileMenu} className={({ isActive }) => `sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition ${isActive ? 'text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
                <Icon size={18} className="shrink-0" />{!collapsed && <span>{label}</span>}
                {!collapsed && label === 'Mitra AI' && <span className="ml-auto text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">NEW</span>}
              </NavLink>
            ))}
          </nav>
          <div className="my-4 border-t border-white/10" />
          {!collapsed && <div className="text-[11px] font-bold tracking-widest text-white/40 px-3 mb-2">SUPPORT</div>}
          <nav className="flex flex-col gap-1">
            {visibleBottomMenu.map(({ label, path, Icon }) => (
              <NavLink key={path} to={path} onClick={closeMobileMenu} className={({ isActive }) => `sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition ${isActive ? 'text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
                <Icon size={18} className="shrink-0" />{!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
            <div className="w-9 h-9 rounded-full grid place-items-center font-bold text-sm shrink-0" style={{ background: 'var(--accent-color)' }}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
            {!collapsed && <div className="flex-1 min-w-0 leading-tight"><div className="font-bold text-[13px] truncate">{user?.name || 'User'}</div><div className="text-[11px] text-white/50 truncate">{ROLE_LABEL[role]} - {user?.email || ''}</div></div>}
            {!collapsed && <button onClick={handleLogout} className="text-white/60 hover:text-red-400"><LogOut size={18} /></button>}
          </div>
        </div>
      </aside>
      )}

      <div className="admin-workspace flex min-w-0 flex-1 flex-col transition-all duration-300" style={{ marginLeft: isMobile ? '0px' : (collapsed ? '76px' : '260px') }}>
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200 h-[68px] flex items-center gap-4 px-6">
          {!showMobileHome && <button onClick={() => setMobileOpen(true)} aria-label="Open navigation" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 md:hidden"><Menu size={19} /></button>}
          <div className="flex-1">
            <div className="relative w-full max-w-[420px] hidden md:block">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={handleSearch} placeholder="Search Team, Data, Drives... (Enter)" className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:bg-white transition" />
            </div>
            <div className="md:hidden font-extrabold text-[16px]">{showMobileHome ? 'DialMitra' : (activeItem?.label || 'DialMitra')}</div>
          </div>
          <div className="hidden md:block text-sm"><span className="text-slate-400">You are in </span><span className="font-bold text-slate-800">{activeItem?.label || 'Overview'}</span></div>
          <button onClick={() => canAccess('/call-logs') ? navigate('/call-logs') : navigate('/help')} className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 grid place-items-center"><Bell size={18} className="text-slate-600" /></button>
          <button onClick={() => canAccess('/settings') ? navigate('/settings') : navigate('/dashboard')} className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full">
            <span className="w-9 h-9 rounded-full text-white grid place-items-center font-bold text-sm" style={{ background: 'var(--accent-color)' }}>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
            <span className="text-left leading-tight hidden sm:block"><span className="block font-bold text-[13px]">{user?.name || 'User'}</span><span className="block text-[11px] text-slate-400">{ROLE_LABEL[role]}</span></span>
          </button>
        </header>

        <main className="admin-main flex-1 w-full">
          {showMobileHome ? (
            <div className="mobile-home">
              <div className="mobile-welcome">
                <div className="text-[13px] opacity-80">Welcome</div>
                <div className="text-[22px] font-extrabold leading-tight">{user?.name || 'User'}</div>
                <div className="text-[12px] opacity-80 mt-1">{ROLE_LABEL[role]}</div>
                <button className="mobile-restart" onClick={() => navigate(canAccess('/leads') ? '/leads' : '/call-logs')}>
                  <Play size={18} /> Restart Calling
                </button>
              </div>
              <div className="mobile-tiles">
                {[...visibleMenu, ...visibleBottomMenu].filter(i => i.path !== '/dashboard').map(({ label, path, Icon, color }) => (
                  <button key={path} className="mobile-tile" onClick={() => navigate(path)}>
                    <span className="mobile-tile-icon" style={{ background: color }}><Icon size={24} /></span>
                    <span>{label}</span>
                  </button>
                ))}
                <button className="mobile-tile" onClick={handleLogout}>
                  <span className="mobile-tile-icon" style={{ background: '#ef4444' }}><LogOut size={24} /></span>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          ) : <Outlet />}
        </main>

        {isMobile && (
          <nav className="mobile-bottom-nav">
            {bottomNav.map(({ label, path, Icon }) => (
              <NavLink key={path} to={path} className={({ isActive }) => `mobile-bottom-link ${isActive ? 'active' : ''}`}>
                <Icon size={21} /><span>{label}</span>
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}