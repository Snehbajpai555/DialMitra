import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const inputStyle = { width: '100%', padding: '13px 14px', border: '1px solid #e2e8f0', borderRadius: 12, outline: 'none', fontSize: 16, boxSizing: 'border-box', background: '#fff' };
const labelStyle = { display: 'block', fontSize: 12, fontWeight: 700, letterSpacing: '0.4px', textTransform: 'uppercase', marginBottom: 7, color: '#475569' };

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const navigate = useNavigate();
  const { login, register } = useAuth();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (mode === 'register') {
      if (!name.trim() || !password || (!cleanEmail && !cleanPhone)) {
        setError('Please fill all required fields');
        return;
      }
    } else {
      if ((!cleanEmail && !cleanPhone) || !password) {
        setError('Email / Phone and password are required');
        return;
      }
      if (!role) {
        setError('Please select your role');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await register({ name: name.trim(), email: cleanEmail, phone: cleanPhone, password, role: 'admin' });
      } else {
        await login({ identifier: cleanEmail || cleanPhone, password, role });
      }
      navigate('/dashboard');
    } catch (err) { setError(err.message || 'Unable to continue. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100dvh', fontFamily: 'Inter, system-ui, sans-serif', background: '#f1f5f9' }}>
      {!isMobile && (
      <div style={{ flex: 1.1, position: 'relative', overflow: 'hidden', background: 'linear-gradient(160deg, #0B0B22 0%, #1A1A3A 45%, #2E2A6B 100%)', color: '#fff', padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ position: 'absolute', width: 420, height: 420, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', top: -120, right: -120 }} />
        <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(99,102,241,0.25)', bottom: -80, left: -80, filter: 'blur(40px)' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: '#fff', color: '#0B0B22', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 20 }}>D</span>
            <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px' }}>DialMitra</span>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.5px', background: 'rgba(255,255,255,0.15)', padding: '4px 8px', borderRadius: 20 }}>PRO</span>
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#A5B4FC', marginBottom: 14 }}>Sales Dialer Platform</div>
          <h1 style={{ fontSize: 44, lineHeight: 1.08, letterSpacing: '-1.5px', margin: '0 0 16px', fontWeight: 800 }}>Close more deals,<br />with less effort.</h1>
          <p style={{ color: '#C7D2FE', fontSize: 16, lineHeight: 1.6, maxWidth: 430 }}>Auto-dialer, smart pipeline, WhatsApp follow-ups and live reports - everything your team needs in one place.</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 30 }}>
            <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, padding: '16px', flex: 1 }}><div style={{ fontSize: 22, fontWeight: 800 }}>3x</div><div style={{ fontSize: 12, color: '#C7D2FE', marginTop: 2 }}>Faster Calling</div></div>
            <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, padding: '16px', flex: 1 }}><div style={{ fontSize: 22, fontWeight: 800 }}>98%</div><div style={{ fontSize: 12, color: '#C7D2FE', marginTop: 2 }}>Connect Rate</div></div>
            <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, padding: '16px', flex: 1 }}><div style={{ fontSize: 22, fontWeight: 800 }}>24/7</div><div style={{ fontSize: 12, color: '#C7D2FE', marginTop: 2 }}>Support</div></div>
          </div>
        </div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#A5B4FC' }}><span style={{ fontWeight: 700, color: '#fff' }}>4.9 / 5</span><span>-</span><span>Trusted by 500+ sales teams</span></div>
      </div>
      )}

      {isMobile && (
        <div style={{ background: 'linear-gradient(160deg, #0B0B22 0%, #2E2A6B 100%)', color: '#fff', padding: '28px 20px 56px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 38, height: 38, borderRadius: 10, background: '#fff', color: '#0B0B22', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 20 }}>D</span>
            <span style={{ fontSize: 20, fontWeight: 800 }}>DialMitra</span>
            <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(255,255,255,0.15)', padding: '4px 8px', borderRadius: 20 }}>PRO</span>
          </div>
          <h1 style={{ fontSize: 28, lineHeight: 1.15, margin: '20px 0 6px', fontWeight: 800 }}>Close more deals,<br />with less effort.</h1>
          <p style={{ color: '#C7D2FE', fontSize: 14, margin: 0 }}>Auto-dialer, pipeline aur WhatsApp follow-ups, sab ek jagah.</p>
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', justifyContent: 'center', padding: isMobile ? '0 16px 24px' : 24, marginTop: isMobile ? -36 : 0 }}>
        <div style={{ width: '100%', maxWidth: 440, background: '#fff', borderRadius: 20, padding: isMobile ? 22 : 32, boxShadow: '0 20px 50px rgba(11,11,34,0.08)', border: '1px solid #F1F5F9', boxSizing: 'border-box' }}>
          <h2 style={{ margin: '0 0 6px', fontSize: isMobile ? 23 : 26, letterSpacing: '-0.5px', fontWeight: 800 }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: 14 }}>{mode === 'login' ? 'Login with your email or phone number' : 'Join your team in 30 seconds'}</p>
          <div style={{ display: 'flex', background: '#F1F5F9', padding: 4, borderRadius: 12, marginBottom: 22 }}>
            <button type="button" onClick={() => { setMode('login'); setError(''); }} style={{ flex: 1, padding: 10, borderRadius: 9, border: 'none', background: mode === 'login' ? '#0B0B22' : 'transparent', color: mode === 'login' ? '#fff' : '#64748b', fontWeight: 700, cursor: 'pointer' }}>Login</button>
            <button type="button" onClick={() => { setMode('register'); setError(''); }} style={{ flex: 1, padding: 10, borderRadius: 9, border: 'none', background: mode === 'register' ? '#0B0B22' : 'transparent', color: mode === 'register' ? '#fff' : '#64748b', fontWeight: 700, cursor: 'pointer' }}>Create Account</button>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <>
                <div><label style={labelStyle}>Full Name</label><input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" autoComplete="name" /></div>
                <div><label style={labelStyle}>Phone Number</label><input style={inputStyle} type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Your phone number" autoComplete="tel" /></div>
              </>
            )}
            <div><label style={labelStyle}>Email</label><input style={inputStyle} type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" autoComplete="email" /></div>
            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input style={{ ...inputStyle, paddingRight: 58 }} type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, color: '#6366F1' }}>{showPass ? 'HIDE' : 'SHOW'}</button>
              </div>
            </div>
            {mode === 'login' && (
              <div>
                <label style={labelStyle}>Select Your Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="team_leader">Team Leader</option>
                  <option value="agent">Agent</option>
                </select>
              </div>
            )}
            {error && <p style={{ color: '#DC2626', background: '#FEF2F2', border: '1px solid #FECACA', padding: '10px 12px', borderRadius: 10, fontSize: 13, margin: 0 }}>{error}</p>}
            <button type="submit" disabled={loading} style={{ padding: 14, borderRadius: 12, border: 'none', background: '#0B0B22', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</button>
            <p style={{ textAlign: 'center', fontSize: 12, color: '#94A3B8', margin: 0 }}>By continuing, you agree to our Terms and Privacy Policy</p>
          </form>
        </div>
      </div>
    </div>
  );
}