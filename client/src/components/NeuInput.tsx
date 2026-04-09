import { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export default function NeuInput({ label, id, ...props }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label
        htmlFor={id}
        style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--neu-yellow)', textTransform: 'uppercase', letterSpacing: '0.05em' }}
      >
        {label}
      </label>
      <input
        id={id}
        {...props}
        style={{
          background: 'var(--input)',
          color: 'var(--foreground)',
          border: '2px solid var(--neu-yellow)',
          padding: '0.75rem 1rem',
          fontSize: '1rem',
          fontWeight: 600,
          fontFamily: 'var(--font-sans)',
          outline: 'none',
          width: '100%',
          borderRadius: 0,
          ...props.style,
        }}
      />
    </div>
  );
}
