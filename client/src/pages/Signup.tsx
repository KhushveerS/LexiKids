import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';
import GlassInput from '../components/GlassInput';
import GlassButton from '../components/GlassButton';

export default function Signup() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ username: '', age: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', { username: form.username, age: Number(form.age), password: form.password });
      setAuth(data.accessToken, data.user);
      navigate('/home');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={pageStyle}>
      <button onClick={() => navigate('/')} style={backStyle}>← Back</button>

      <div style={cardStyle}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2.75rem', marginBottom: '0.5rem' }}>⚖️</div>
          <h1 style={{
            fontSize: '28px', fontWeight: 800,
            background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Join LexKids
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.3rem', fontSize: '0.9rem', fontWeight: 600 }}>
            Learn your rights. Level up!
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <GlassInput id="username" label="Username" type="text" placeholder="coolkid123" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required autoComplete="off" />
          <GlassInput id="age" label="Your Age" type="number" placeholder="8 – 16" min={8} max={16} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required />
          <GlassInput id="password" label="Password" type="password" placeholder="Make it strong!" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />

          {error && (
            <div style={{ background: 'rgba(255,107,107,0.08)', border: '1.5px solid rgba(255,107,107,0.3)', borderRadius: '14px', padding: '0.6rem 0.9rem', color: 'var(--color-coral)', fontSize: '0.85rem', fontWeight: 700 }}>
              ⚠️ {error}
            </div>
          )}

          <GlassButton variant="primary" type="submit" fullWidth disabled={loading} style={{ marginTop: '0.25rem', padding: '0.85rem', fontSize: '1rem' }}>
            {loading ? 'Creating account...' : "Let's Go! 🚀"}
          </GlassButton>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--color-text-secondary)', fontSize: '0.88rem', fontWeight: 600 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-candy-pink)', fontWeight: 800, textDecoration: 'none' }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '2rem 1.5rem',
  position: 'relative',
  background: 'var(--color-bg-main)',
  animation: 'slideUpFade 0.25s ease',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '420px',
  background: 'white',
  borderRadius: '24px',
  padding: '2.5rem',
  boxShadow: '0 16px 48px rgba(255,107,157,0.15)',
  border: '1.5px solid rgba(255,107,157,0.1)',
};

const backStyle: React.CSSProperties = {
  position: 'absolute',
  top: '1.25rem',
  left: '1.25rem',
  background: 'white',
  border: '1.5px solid rgba(79,195,247,0.2)',
  borderRadius: '12px',
  color: 'var(--color-text-secondary)',
  padding: '0.4rem 0.8rem',
  cursor: 'pointer',
  fontSize: '0.82rem',
  fontFamily: 'var(--font-body)',
  fontWeight: 700,
  boxShadow: '0 2px 8px rgba(79,195,247,0.08)',
};
