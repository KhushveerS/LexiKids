import { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'yellow' | 'green' | 'blue' | 'pink' | 'ghost';
  fullWidth?: boolean;
}

const variants = {
  yellow: { bg: 'var(--neu-yellow)', color: '#1a1a1a', shadow: '4px 4px 0px #fff' },
  green:  { bg: 'var(--neu-green)',  color: '#1a1a1a', shadow: '4px 4px 0px #fff' },
  blue:   { bg: 'var(--neu-blue)',   color: '#1a1a1a', shadow: '4px 4px 0px #fff' },
  pink:   { bg: 'var(--neu-pink)',   color: '#1a1a1a', shadow: '4px 4px 0px #fff' },
  ghost:  { bg: 'transparent',       color: 'var(--neu-yellow)', shadow: '4px 4px 0px var(--neu-yellow)' },
};

export default function NeuButton({ variant = 'yellow', fullWidth, children, style, ...props }: Props) {
  const v = variants[variant];
  return (
    <button
      {...props}
      style={{
        background: v.bg,
        color: v.color,
        border: '2px solid var(--neu-yellow)',
        boxShadow: v.shadow,
        padding: '0.75rem 1.5rem',
        fontSize: '1rem',
        fontWeight: 800,
        fontFamily: 'var(--font-sans)',
        cursor: 'pointer',
        width: fullWidth ? '100%' : undefined,
        borderRadius: 0,
        transition: 'transform 0.08s, box-shadow 0.08s',
        letterSpacing: '0.02em',
        ...style,
      }}
      onMouseDown={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = 'translate(2px,2px)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
        props.onMouseDown?.(e);
      }}
      onMouseUp={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = '';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = v.shadow;
        props.onMouseUp?.(e);
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = '';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = v.shadow;
        props.onMouseLeave?.(e);
      }}
    >
      {children}
    </button>
  );
}
