import { InputHTMLAttributes, useState } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  accentColor?: string;
  glowColor?: string;
}

export default function GlassInput({ label, id, accentColor, glowColor, ...props }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
      <label htmlFor={id} style={{
        fontWeight: 700,
        fontSize: '13px',
        color: focused ? 'var(--color-candy-pink)' : 'var(--color-text-secondary)',
        textTransform: 'uppercase',
        letterSpacing: '0.03em',
        transition: 'color 0.2s',
      }}>
        {label}
      </label>
      <input
        id={id}
        {...props}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
        style={{
          background: 'white',
          color: 'var(--color-text-primary)',
          border: `2px solid ${focused ? 'var(--color-candy-pink)' : '#E0E0F0'}`,
          boxShadow: focused ? '0 0 0 3px rgba(255,107,157,0.12)' : 'none',
          padding: '0.8rem 1rem',
          fontSize: '0.95rem',
          fontWeight: 600,
          fontFamily: 'var(--font-body)',
          outline: 'none',
          width: '100%',
          borderRadius: '14px',
          transition: 'border 0.2s, box-shadow 0.2s',
          ...props.style,
        }}
      />
    </div>
  );
}
