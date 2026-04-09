import { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'yellow' | 'green' | 'blue' | 'pink' | 'ghost' | 'danger' | 'orange' | 'primary' | 'secondary';
  fullWidth?: boolean;
}

const variants: Record<string, {
  bg: string; color: string; border: string; shadow: string;
  hoverBg: string; hoverShadow: string; hoverTransform: string;
}> = {
  primary: {
    bg: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-coral))',
    color: 'white',
    border: 'none',
    shadow: '0 6px 16px rgba(255,107,157,0.35)',
    hoverBg: 'linear-gradient(135deg, #ff5a8e, #ff5a5a)',
    hoverShadow: '0 10px 24px rgba(255,107,157,0.45)',
    hoverTransform: 'translateY(-2px)',
  },
  secondary: {
    bg: 'white',
    color: 'var(--color-sky-blue)',
    border: '2px solid var(--color-sky-blue)',
    shadow: 'none',
    hoverBg: 'var(--color-sky-blue)',
    hoverShadow: '0 4px 12px rgba(79,195,247,0.3)',
    hoverTransform: 'translateY(-1px)',
  },
  yellow: {
    bg: 'linear-gradient(135deg, var(--color-sunny-yellow), var(--color-peach))',
    color: '#2D2D5B',
    border: 'none',
    shadow: '0 6px 16px rgba(255,214,10,0.35)',
    hoverBg: 'linear-gradient(135deg, #ffc800, #ffa030)',
    hoverShadow: '0 10px 24px rgba(255,214,10,0.45)',
    hoverTransform: 'translateY(-2px)',
  },
  green: {
    bg: 'linear-gradient(135deg, var(--color-mint-green), var(--color-lime))',
    color: '#2D2D5B',
    border: 'none',
    shadow: '0 6px 16px rgba(78,205,196,0.35)',
    hoverBg: 'linear-gradient(135deg, #3dbdb5, #96d050)',
    hoverShadow: '0 10px 24px rgba(78,205,196,0.45)',
    hoverTransform: 'translateY(-2px)',
  },
  blue: {
    bg: 'linear-gradient(135deg, var(--color-sky-blue), var(--color-lavender))',
    color: 'white',
    border: 'none',
    shadow: '0 6px 16px rgba(79,195,247,0.35)',
    hoverBg: 'linear-gradient(135deg, #3ab5e8, #a08dcc)',
    hoverShadow: '0 10px 24px rgba(79,195,247,0.45)',
    hoverTransform: 'translateY(-2px)',
  },
  pink: {
    bg: 'linear-gradient(135deg, var(--color-candy-pink), var(--color-lavender))',
    color: 'white',
    border: 'none',
    shadow: '0 6px 16px rgba(255,107,157,0.35)',
    hoverBg: 'linear-gradient(135deg, #ff5a8e, #a08dcc)',
    hoverShadow: '0 10px 24px rgba(255,107,157,0.45)',
    hoverTransform: 'translateY(-2px)',
  },
  orange: {
    bg: 'linear-gradient(135deg, var(--color-peach), var(--color-coral))',
    color: 'white',
    border: 'none',
    shadow: '0 6px 16px rgba(255,179,71,0.35)',
    hoverBg: 'linear-gradient(135deg, #ffa030, #ff5a5a)',
    hoverShadow: '0 10px 24px rgba(255,179,71,0.45)',
    hoverTransform: 'translateY(-2px)',
  },
  ghost: {
    bg: 'white',
    color: 'var(--color-sky-blue)',
    border: '2px solid var(--color-sky-blue)',
    shadow: 'none',
    hoverBg: 'var(--color-sky-blue)',
    hoverShadow: '0 4px 12px rgba(79,195,247,0.3)',
    hoverTransform: 'translateY(-1px)',
  },
  danger: {
    bg: 'white',
    color: 'var(--color-coral)',
    border: '2px solid var(--color-coral)',
    shadow: 'none',
    hoverBg: 'var(--color-coral)',
    hoverShadow: '0 4px 12px rgba(255,107,107,0.3)',
    hoverTransform: 'translateY(-1px)',
  },
};

export default function GlassButton({ variant = 'primary', fullWidth, children, style, disabled, ...props }: Props) {
  const v = variants[variant] ?? variants.primary;
  return (
    <button
      {...props}
      disabled={disabled}
      style={{
        background: v.bg,
        color: v.color,
        border: v.border,
        boxShadow: disabled ? 'none' : v.shadow,
        padding: '0.75rem 1.5rem',
        fontSize: '1rem',
        fontWeight: 800,
        fontFamily: 'var(--font-body)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        width: fullWidth ? '100%' : undefined,
        borderRadius: '16px',
        transition: 'all 0.15s ease',
        letterSpacing: '0.01em',
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        const el = e.currentTarget;
        el.style.background = v.hoverBg;
        el.style.boxShadow = v.hoverShadow;
        el.style.transform = v.hoverTransform;
        if (variant === 'ghost' || variant === 'secondary' || variant === 'danger') {
          el.style.color = 'white';
        }
        props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        const el = e.currentTarget;
        el.style.background = v.bg;
        el.style.boxShadow = v.shadow;
        el.style.transform = '';
        el.style.color = v.color;
        props.onMouseLeave?.(e);
      }}
      onMouseDown={(e) => {
        if (disabled) return;
        e.currentTarget.style.transform = 'translateY(1px) scale(0.98)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(255,107,157,0.2)';
        props.onMouseDown?.(e);
      }}
      onMouseUp={(e) => {
        if (disabled) return;
        e.currentTarget.style.transform = v.hoverTransform;
        e.currentTarget.style.boxShadow = v.hoverShadow;
        props.onMouseUp?.(e);
      }}
    >
      {children}
    </button>
  );
}
