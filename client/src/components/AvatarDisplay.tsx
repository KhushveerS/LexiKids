import { AvatarConfig } from '../store/useAvatarStore';

const ITEM_EMOJIS: Record<string, string> = {
  skin_light: '🟡', skin_medium: '🟠', skin_tan: '🟤', skin_dark: '⚫', skin_cool: '🔵', skin_galaxy: '🌌',
  hair_short: '💇', hair_long: '👱', hair_curly: '🌀', hair_bun: '🎀', hair_spiky: '⚡', hair_rainbow: '🌈',
  outfit_casual: '👕', outfit_school: '🎒', outfit_sport: '🏃', outfit_lawyer: '⚖️', outfit_hero: '🦸', outfit_judge: '👨‍⚖️',
  acc_none: '', acc_glasses: '👓', acc_headphones: '🎧', acc_crown: '👑', acc_shield: '🛡️', acc_star: '⭐',
  frame_none: '', frame_gold: '🟡', frame_fire: '🔥', frame_rainbow: '🌈', frame_legal: '🦅', frame_champion: '🏆',
};

interface Props {
  config: AvatarConfig;
  username: string;
  size?: number;
}

export default function AvatarDisplay({ config, username, size = 52 }: Props) {
  const initials = username.slice(0, 2).toUpperCase();
  const skinEmoji = ITEM_EMOJIS[config.skin] ?? '🟡';
  const accEmoji  = ITEM_EMOJIS[config.accessories] ?? '';
  const frameEmoji = ITEM_EMOJIS[config.badgeFrame] ?? '';

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {/* Rainbow gradient border */}
      <div style={{
        width: size, height: size, borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-sky-blue), var(--color-mint-green)) border-box',
        border: '3px solid transparent',
        backgroundClip: 'border-box',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        boxShadow: '0 4px 16px rgba(255,107,157,0.2)',
        animation: 'floatUp 3s ease infinite',
      }}>
        <div style={{
          width: size - 6, height: size - 6, borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFF0F8, #F0F8FF)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: size * 0.32, fontWeight: 900, color: 'var(--color-text-primary)',
          position: 'relative', overflow: 'hidden',
        }}>
          <span style={{ fontSize: size * 0.22, position: 'absolute', top: '3px', left: '3px', opacity: 0.5 }}>{skinEmoji}</span>
          <span style={{ fontSize: size * 0.3, zIndex: 1 }}>{initials}</span>
          {accEmoji && (
            <span style={{ fontSize: size * 0.2, position: 'absolute', top: '2px', right: '2px' }}>{accEmoji}</span>
          )}
        </div>
      </div>
      {frameEmoji && (
        <span style={{
          position: 'absolute', bottom: '-4px', right: '-4px',
          fontSize: size * 0.28, lineHeight: 1,
          filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))',
        }}>
          {frameEmoji}
        </span>
      )}
    </div>
  );
}
