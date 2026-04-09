import { useNavigate } from 'react-router-dom';
import GlassButton from '../components/GlassButton';

const FEATURES = [
  { emoji: '🤖', title: 'AI Legal Companion', desc: 'Lexi answers your legal questions in simple language, 24/7. No scary jargon, just real answers.', color: 'var(--color-sky-blue)' },
  { emoji: '🧠', title: 'AI Quiz Generator',  desc: 'Endless fresh quizzes on every legal topic. No two quizzes are ever the same.',                color: 'var(--color-candy-pink)' },
  { emoji: '🎭', title: 'Scenario Simulator', desc: 'Face real-life situations and make decisions. See what actually happens — safely.',              color: 'var(--color-mint-green)' },
  { emoji: '📖', title: 'Story Generator',    desc: 'Your character, your story — with a real legal lesson baked right in.',                          color: 'var(--color-lavender)' },
  { emoji: '👆', title: 'Swipe Game',         desc: 'Legal or illegal? Swipe fast, score big. 30 seconds of pure instinct training.',                 color: 'var(--color-peach)' },
  { emoji: '🎙️', title: 'Voice Roleplay',     desc: 'Talk to a school counselor, a police officer, or a classmate — all powered by AI.',             color: 'var(--color-coral)' },
];

const WORLDS = [
  { emoji: '🏫', name: 'School World',   accent: 'var(--world-school-accent)',   bg: 'var(--world-school-bg)',   desc: 'Bullying, discipline, right to education' },
  { emoji: '🌐', name: 'Internet World', accent: 'var(--world-internet-accent)', bg: 'var(--world-internet-bg)', desc: 'Cyberbullying, privacy, digital rights' },
  { emoji: '🏠', name: 'Home World',     accent: 'var(--world-home-accent)',     bg: 'var(--world-home-bg)',     desc: 'Child rights, safety, reporting' },
  { emoji: '⚖️', name: 'Court World',    accent: 'var(--world-court-accent)',    bg: 'var(--world-court-bg)',    desc: 'Laws, FIR, rights when questioned' },
];

const STATS = [
  { value: '4',  label: 'Legal Worlds',  color: 'var(--color-sunny-yellow)' },
  { value: '6',  label: 'Game Modes',    color: 'var(--color-sky-blue)' },
  { value: '∞',  label: 'AI Questions',  color: 'var(--color-mint-green)' },
  { value: '$0', label: 'Cost. Ever.',   color: 'var(--color-candy-pink)' },
];

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', fontFamily: 'var(--font-body)', background: 'var(--color-bg-main)' }}>
      <LandingNav navigate={navigate} />
      <HeroSection navigate={navigate} />
      <StatsStrip />
      <FeaturesSection />
      <WorldsSection navigate={navigate} />
      <CTASection navigate={navigate} />
      <LandingFooter />
    </div>
  );
}

function LandingNav({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 200,
      background: 'rgba(240,244,255,0.9)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1.5px solid rgba(79,195,247,0.12)',
      padding: '0 1.5rem',
      height: '62px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      boxShadow: '0 4px 16px rgba(79,195,247,0.08)',
    }}>
      <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '1.5rem' }}>⚖️</span>
        <span style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--color-text-primary)', letterSpacing: '-0.5px' }}>LexKids</span>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <GlassButton variant="ghost" onClick={() => navigate('/login')} style={{ padding: '0.45rem 1.1rem', fontSize: '0.88rem' }}>
          Log In
        </GlassButton>
        <GlassButton variant="primary" onClick={() => navigate('/signup')} style={{ padding: '0.45rem 1.1rem', fontSize: '0.88rem' }}>
          Sign Up Free
        </GlassButton>
      </div>
    </nav>
  );
}

function HeroSection({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  return (
    <section style={{ padding: '5rem 1.5rem 4rem', maxWidth: '760px', margin: '0 auto', textAlign: 'center' }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        background: 'rgba(255,107,157,0.08)', border: '1.5px solid rgba(255,107,157,0.2)',
        borderRadius: '100px', padding: '5px 16px',
        fontSize: '0.78rem', fontWeight: 800, color: 'var(--color-candy-pink)',
        marginBottom: '2rem',
      }}>
        🎮 Free · No Ads · No Payments · Ever
      </div>

      <h1 style={{
        fontSize: 'clamp(2.2rem, 8vw, 4rem)', fontWeight: 900, lineHeight: 1.05, letterSpacing: '-2px',
        color: 'var(--color-text-primary)', marginBottom: '1.25rem',
      }}>
        Know Your{' '}
        <span style={{
          background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>Rights.</span>
        <br />
        Stay Safe.{' '}
        <span style={{
          background: 'linear-gradient(135deg, var(--color-mint-green), var(--color-sky-blue))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>Have Fun.</span>
      </h1>

      <p style={{
        fontSize: 'clamp(1rem, 2.5vw, 1.15rem)',
        color: 'var(--color-text-secondary)', fontWeight: 600, lineHeight: 1.7,
        maxWidth: '520px', margin: '0 auto 2.5rem',
      }}>
        LexKids is an AI-powered platform that teaches kids aged 8–16 about their legal rights
        through games, stories, quizzes, and voice roleplay.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <GlassButton variant="primary" onClick={() => navigate('/signup')} style={{ padding: '0.9rem 2.25rem', fontSize: '1.05rem' }}>
          Start for Free 🚀
        </GlassButton>
        <GlassButton variant="ghost" onClick={() => navigate('/login')} style={{ padding: '0.9rem 2.25rem', fontSize: '1.05rem' }}>
          I have an account
        </GlassButton>
      </div>

      {/* World preview cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem', marginTop: '3.5rem' }}>
        {WORLDS.map((w, i) => (
          <div key={w.name} style={{
            background: w.bg,
            border: `1.5px solid ${w.accent}25`,
            borderRadius: '24px',
            padding: '1.1rem 0.5rem',
            textAlign: 'center',
            boxShadow: '0 4px 16px rgba(79,195,247,0.08)',
            transition: 'transform 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }}
          >
            <div style={{ fontSize: '2rem', animation: `floatUp 3s ease ${i * 0.4}s infinite`, display: 'inline-block' }}>{w.emoji}</div>
            <p style={{ fontSize: '0.62rem', fontWeight: 800, color: w.accent, marginTop: '6px', lineHeight: 1.3 }}>{w.name}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatsStrip() {
  return (
    <div style={{
      background: 'white',
      borderTop: '1.5px solid rgba(79,195,247,0.1)',
      borderBottom: '1.5px solid rgba(79,195,247,0.1)',
      padding: '1.5rem',
      display: 'flex', justifyContent: 'center', gap: '0', overflowX: 'auto',
      boxShadow: '0 4px 16px rgba(79,195,247,0.06)',
    }}>
      {STATS.map((s, i) => (
        <div key={s.label} style={{
          textAlign: 'center', padding: '0 2.5rem', flexShrink: 0,
          borderRight: i < STATS.length - 1 ? '1.5px solid rgba(79,195,247,0.1)' : 'none',
        }}>
          <p style={{ fontSize: '2.25rem', fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.value}</p>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: '4px' }}>{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function FeaturesSection() {
  return (
    <section style={{ padding: '5rem 1.5rem', maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(79,195,247,0.08)', border: '1.5px solid rgba(79,195,247,0.2)', borderRadius: '100px', padding: '4px 14px', fontSize: '0.72rem', fontWeight: 800, color: 'var(--color-sky-blue)', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        What's inside
      </div>
      <h2 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', fontWeight: 900, color: 'var(--color-text-primary)', letterSpacing: '-1px', lineHeight: 1.15, marginBottom: '2.5rem' }}>
        Every way to learn,{' '}
        <span style={{ background: 'linear-gradient(135deg, var(--color-sky-blue), var(--color-lavender))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          all in one place
        </span>
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px,1fr))', gap: '1rem' }}>
        {FEATURES.map((f) => (
          <div key={f.title} style={{
            background: 'white', borderRadius: '24px', padding: '1.5rem',
            boxShadow: '0 8px 24px rgba(79,195,247,0.1)',
            border: '1.5px solid rgba(79,195,247,0.08)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(79,195,247,0.18)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,195,247,0.1)'; }}
          >
            <span style={{ fontSize: '2rem' }}>{f.emoji}</span>
            <h3 style={{ fontWeight: 800, fontSize: '1rem', color: f.color, margin: '0.65rem 0 0.4rem' }}>{f.title}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, fontWeight: 600 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function WorldsSection({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  return (
    <section style={{ padding: '5rem 1.5rem', background: 'white', borderTop: '1.5px solid rgba(79,195,247,0.08)', borderBottom: '1.5px solid rgba(79,195,247,0.08)' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(78,205,196,0.08)', border: '1.5px solid rgba(78,205,196,0.2)', borderRadius: '100px', padding: '4px 14px', fontSize: '0.72rem', fontWeight: 800, color: 'var(--color-mint-green)', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Explore
        </div>
        <h2 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', fontWeight: 900, color: 'var(--color-text-primary)', letterSpacing: '-1px', lineHeight: 1.15, marginBottom: '2.5rem' }}>
          4 worlds to{' '}
          <span style={{ background: 'linear-gradient(135deg, var(--color-mint-green), var(--color-sky-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            explore & conquer
          </span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px,1fr))', gap: '1rem' }}>
          {WORLDS.map((w, i) => (
            <div key={w.name} style={{
              background: w.bg, borderRadius: '24px', padding: '2rem 1.25rem',
              textAlign: 'center',
              boxShadow: '0 8px 24px rgba(79,195,247,0.08)',
              border: `1.5px solid ${w.accent}20`,
              transition: 'transform 0.2s, box-shadow 0.2s',
              overflow: 'hidden', position: 'relative',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(79,195,247,0.18)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(79,195,247,0.08)'; }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem', animation: `floatUp 3s ease ${i * 0.4}s infinite`, display: 'inline-block' }}>{w.emoji}</div>
              <h3 style={{ fontWeight: 800, fontSize: '1rem', color: w.accent, marginBottom: '0.4rem' }}>{w.name}</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, fontWeight: 600 }}>{w.desc}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <GlassButton variant="green" onClick={() => navigate('/signup')} style={{ padding: '0.85rem 2.25rem', fontSize: '1rem' }}>
            Unlock All Worlds →
          </GlassButton>
        </div>
      </div>
    </section>
  );
}

function CTASection({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  return (
    <section style={{ padding: '6rem 1.5rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
      <div style={{
        background: 'white', borderRadius: '24px', padding: '3.5rem 2rem',
        boxShadow: '0 16px 48px rgba(255,107,157,0.12)',
        border: '1.5px solid rgba(255,107,157,0.1)',
        borderTop: '6px solid var(--color-candy-pink)',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem', animation: 'floatUp 3s ease infinite', display: 'inline-block' }}>🚀</div>
        <h2 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.25rem)', fontWeight: 900, color: 'var(--color-text-primary)', letterSpacing: '-1px', lineHeight: 1.1, marginBottom: '1rem' }}>
          Ready to level up<br />
          <span style={{ background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            your legal knowledge?
          </span>
        </h2>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem', fontSize: '0.95rem', lineHeight: 1.6, fontWeight: 600 }}>
          Free forever. No email needed. Just pick a username and go.
        </p>
        <GlassButton variant="primary" fullWidth onClick={() => navigate('/signup')} style={{ padding: '1rem', fontSize: '1.05rem' }}>
          Create Your Account — It's Free 🎮
        </GlassButton>
        <p style={{ marginTop: '1.25rem', fontSize: '0.82rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: 'var(--color-candy-pink)', fontWeight: 800, cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'var(--font-body)' }}>
            Log in here
          </button>
        </p>
      </div>
    </section>
  );
}

function LandingFooter() {
  return (
    <footer style={{
      borderTop: '1.5px solid rgba(79,195,247,0.1)',
      padding: '1.5rem',
      textAlign: 'center',
      color: 'var(--color-text-muted)',
      fontSize: '0.8rem',
      fontWeight: 600,
      background: 'white',
    }}>
      <span style={{ fontWeight: 900, color: 'var(--color-candy-pink)' }}>⚖️ LexKids</span>
      {' '}— Teaching kids their rights, one level at a time. Free forever.
    </footer>
  );
}
