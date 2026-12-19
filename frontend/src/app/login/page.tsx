'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Layers } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACCENT = '#6366f1';

const inputStyle = (hasError: boolean): React.CSSProperties => ({
  width: '100%', background: '#0a0a0f', borderRadius: '10px', padding: '0.75rem',
  color: 'white', outline: 'none', fontSize: '0.9rem',
  border: `1px solid ${hasError ? '#ef4444' : '#2a2a3a'}`,
});
const labelStyle: React.CSSProperties = {
  color: '#9ca3af', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase',
  letterSpacing: '0.05em', display: 'block', marginBottom: '6px',
};
const errStyle: React.CSSProperties = { color: '#ef4444', fontSize: '0.75rem', marginTop: '4px' };

export default function LoginPage() {
  const { user, loading, login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [user, loading, router]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!EMAIL_RE.test(email)) e.email = 'Enter a valid email';
    if (mode === 'register' && password.length < 8) e.password = 'Use at least 8 characters';
    if (mode === 'login' && !password) e.password = 'Password is required';
    if (mode === 'register' && confirm !== password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(email, password);
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m: 'login' | 'register') => { setMode(m); setErrors({}); setConfirm(''); };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '52px', height: '52px', background: `linear-gradient(135deg, ${ACCENT}, #8b5cf6)`, borderRadius: '14px', marginBottom: '0.75rem' }}>
            <Layers size={24} color="white" />
          </div>
          <h1 style={{ color: 'white', fontSize: '1.8rem', fontWeight: 800 }}>AppGen</h1>
          <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Build apps from JSON, instantly</p>
        </div>

        <form onSubmit={submit} noValidate style={{ background: '#111118', border: '1px solid #2a2a3a', borderRadius: '20px', padding: '2rem' }}>
          <div style={{ display: 'flex', background: '#0a0a0f', borderRadius: '12px', padding: '4px', marginBottom: '1.5rem' }}>
            {([['login', 'Sign In'], ['register', 'Create Account']] as const).map(([m, label]) => (
              <button key={m} type="button" onClick={() => switchMode(m)}
                style={{ flex: 1, padding: '0.6rem', borderRadius: '9px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                  background: mode === m ? ACCENT : 'transparent', color: mode === m ? 'white' : '#6b7280' }}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
              autoComplete="email" style={inputStyle(!!errors.email)} />
            {errors.email && <p style={errStyle}>{errors.email}</p>}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} style={inputStyle(!!errors.password)} />
            {errors.password && <p style={errStyle}>{errors.password}</p>}
          </div>

          {mode === 'register' && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={labelStyle}>Confirm Password</label>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••"
                autoComplete="new-password" style={inputStyle(!!errors.confirm)} />
              {errors.confirm && <p style={errStyle}>{errors.confirm}</p>}
            </div>
          )}

          <button type="submit" disabled={busy}
            style={{ width: '100%', marginTop: '0.5rem', background: busy ? '#1a1a24' : `linear-gradient(135deg, ${ACCENT}, #8b5cf6)`, border: 'none', borderRadius: '12px', padding: '0.85rem', color: 'white', fontWeight: 700, fontSize: '0.95rem', cursor: busy ? 'not-allowed' : 'pointer' }}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.85rem', marginTop: '1rem' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <span onClick={() => switchMode(mode === 'login' ? 'register' : 'login')} style={{ color: '#818cf8', cursor: 'pointer', fontWeight: 600 }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
