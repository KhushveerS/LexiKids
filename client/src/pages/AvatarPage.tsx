import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAvatarStore, AvatarConfig, AvatarItem } from '../store/useAvatarStore';
import { useAuthStore } from '../store/useAuthStore';
import AvatarDisplay from '../components/AvatarDisplay';
import GlassButton from '../components/GlassButton';

type Category = 'skin' | 'hair' | 'outfit' | 'accessory' | 'frame';

const CATEGORIES: { key: Category; label: string; emoji: string; configKey: keyof AvatarConfig; accent: string }[] = [
  { key: 'skin',      label: 'Skin',      emoji: '🎨', configKey: 'skin',        accent: 'var(--color-peach)' },
  { key: 'hair',      label: 'Hair',      emoji: '💇', configKey: 'hair',        accent: 'var(--color-candy-pink)' },
  { key: 'outfit',    label: 'Outfit',    emoji: '👕', configKey: 'outfit',      accent: 'var(--color-sky-blue)' },
  { key: 'accessory', label: 'Accessory', emoji: '✨', configKey: 'accessories', accent: 'var(--color-lavender)' },
  { key: 'frame',     label: 'Frame',     emoji: '🖼️', configKey: 'badgeFrame',  accent: 'var(--color-mint-green)' },
];

function unlockLabel(item: AvatarItem): string {
  const { type, threshold, badgeName, worldSlug } = item.unlockCondition;
  if (type === 'level')         return `Level ${threshold}`;
  if (type === 'badge')         return `Badge: ${badgeName}`;
  if (type === 'worldComplete') return `Complete ${worldSlug} world`;
  return '';
}

export default function AvatarPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { items, config, setItems, setConfig } = useAvatarStore();
  const [activeTab, setActiveTab] = useState<Category>('skin');
  const [preview, setPreview] = useState<AvatarConfig>(config);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/avatar/items').then(({ data }) => setItems(data));
    api.get('/user/me').then(({ data }) => {
      if (data.avatarConfig) { setConfig(data.avatarConfig); setPreview(data.avatarConfig); }
    });
  }, []);

  function handleSelect(item: AvatarItem) {
    if (!item.unlocked) return;
    const catConfig = CATEGORIES.find((c) => c.key === activeTab);
    if (!catConfig) return;
    setPreview((prev) => ({ ...prev, [catConfig.configKey]: item.itemId }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await api.patch('/avatar/save', { avatarConfig: preview });
      setConfig(preview);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  const tabItems = items.filter((i) => i.category === activeTab);
  const activeCatConfig = CATEGORIES.find((c) => c.key === activeTab)!;
  const selectedItemId = preview[activeCatConfig.configKey];

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '560px', margin: '0 auto', background: 'var(--color-bg-main)', animation: 'slideUpFade 0.25s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/home')} style={backBtn}>← Home</button>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-text-primary)' }}>🎨 My Avatar</h1>
      </div>

      {/* Preview — rainbow gradient border */}
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '2rem',
        marginBottom: '1.25rem',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem',
        boxShadow: '0 8px 24px rgba(79,195,247,0.12)',
        border: '4px solid transparent',
        backgroundClip: 'padding-box',
        backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, var(--color-candy-pink), var(--color-sky-blue), var(--color-mint-green))',
        backgroundOrigin: 'border-box',
      }}>
        <AvatarDisplay config={preview} username={user?.username ?? 'Me'} size={80} />
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--color-text-primary)' }}>{user?.username}</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '2px', fontWeight: 600 }}>
            Level {user?.level} · {user?.xp} XP
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {CATEGORIES.map((cat) => {
            const item = items.find((i) => i.itemId === preview[cat.configKey]);
            return item ? (
              <span key={cat.key} style={{ background: `${cat.accent}15`, border: `1px solid ${cat.accent}30`, borderRadius: '100px', padding: '2px 10px', fontSize: '0.72rem', color: cat.accent, fontWeight: 700 }}>
                {item.emoji} {item.name}
              </span>
            ) : null;
          })}
        </div>
      </div>

      {/* Category tabs — pill shaped */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem', overflowX: 'auto', paddingBottom: '2px' }}>
        {CATEGORIES.map((cat) => (
          <button key={cat.key} onClick={() => setActiveTab(cat.key)} style={{
            background: activeTab === cat.key ? cat.accent : 'white',
            border: `1.5px solid ${activeTab === cat.key ? cat.accent : 'rgba(79,195,247,0.15)'}`,
            borderRadius: '100px', padding: '0.5rem 0.85rem',
            cursor: 'pointer', fontFamily: 'var(--font-body)',
            color: activeTab === cat.key ? 'white' : 'var(--color-text-secondary)',
            fontWeight: 800, fontSize: '0.8rem', whiteSpace: 'nowrap',
            transition: 'all 0.15s',
            boxShadow: activeTab === cat.key ? `0 4px 12px ${cat.accent}40` : '0 2px 6px rgba(79,195,247,0.06)',
          }}>
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Items grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem', marginBottom: '1.5rem' }}>
        {tabItems.map((item) => {
          const isSelected = selectedItemId === item.itemId;
          const accent = activeCatConfig.accent;
          return (
            <button key={item.itemId} onClick={() => handleSelect(item)} style={{
              background: isSelected ? `${accent}12` : item.unlocked ? 'white' : 'rgba(240,244,255,0.5)',
              border: `1.5px solid ${isSelected ? accent : item.unlocked ? 'rgba(79,195,247,0.12)' : 'rgba(160,160,192,0.1)'}`,
              borderRadius: '16px', padding: '1rem 0.5rem',
              cursor: item.unlocked ? 'pointer' : 'not-allowed',
              opacity: item.unlocked ? 1 : 0.5,
              filter: item.unlocked ? 'none' : 'grayscale(80%)',
              textAlign: 'center', fontFamily: 'var(--font-body)',
              boxShadow: isSelected ? `0 0 0 3px ${accent}` : item.unlocked ? '0 4px 12px rgba(79,195,247,0.08)' : 'none',
              transition: 'all 0.15s', position: 'relative',
            }}
              onMouseEnter={(e) => { if (item.unlocked && !isSelected) e.currentTarget.style.boxShadow = `0 0 0 3px var(--color-candy-pink)`; }}
              onMouseLeave={(e) => { if (item.unlocked && !isSelected) e.currentTarget.style.boxShadow = '0 4px 12px rgba(79,195,247,0.08)'; }}
            >
              <div style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
                {item.unlocked ? item.emoji || '✨' : '🔒'}
              </div>
              <p style={{ fontWeight: 700, fontSize: '0.75rem', color: isSelected ? accent : item.unlocked ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}>
                {item.name}
              </p>
              {!item.unlocked && (
                <p style={{ fontSize: '0.62rem', color: 'var(--color-text-muted)', marginTop: '2px', lineHeight: 1.3, fontWeight: 600 }}>
                  {unlockLabel(item)}
                </p>
              )}
              {isSelected && (
                <div style={{ position: 'absolute', top: '6px', right: '6px', width: '16px', height: '16px', borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: 'white', fontWeight: 900 }}>
                  ✓
                </div>
              )}
            </button>
          );
        })}
      </div>

      {saved ? (
        <div style={{ background: 'rgba(78,205,196,0.1)', border: '1.5px solid rgba(78,205,196,0.3)', borderRadius: '16px', padding: '0.85rem', textAlign: 'center', marginBottom: '0.75rem', animation: 'bounceIn 0.4s ease' }}>
          <p style={{ fontWeight: 800, color: 'var(--color-mint-green)', fontSize: '0.9rem' }}>✅ Avatar saved!</p>
        </div>
      ) : (
        <GlassButton variant="primary" fullWidth onClick={handleSave} disabled={saving} style={{ padding: '0.9rem', fontSize: '1rem', marginBottom: '0.75rem' }}>
          {saving ? 'Saving...' : 'Save Avatar 💾'}
        </GlassButton>
      )}

      <GlassButton variant="ghost" fullWidth onClick={() => navigate('/home')} style={{ padding: '0.75rem' }}>
        ← Back to Home
      </GlassButton>
    </div>
  );
}

const backBtn: React.CSSProperties = {
  background: 'white',
  border: '1.5px solid rgba(79,195,247,0.2)',
  borderRadius: '12px',
  color: 'var(--color-text-secondary)',
  padding: '0.4rem 0.8rem',
  cursor: 'pointer',
  fontSize: '0.85rem',
  fontFamily: 'var(--font-body)',
  fontWeight: 700,
  boxShadow: '0 2px 8px rgba(79,195,247,0.08)',
};
