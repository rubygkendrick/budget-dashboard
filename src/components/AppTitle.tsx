// Reusable app title component that displays the 'budget dashboard' 
// heading with alternating colors.

import { useAuth } from "../context/AuthContext";
const titleColors = [
  'var(--color-neon-yellow)',
  'var(--color-neon-orange)',
  'var(--color-neon-green)',
  'var(--color-neon-pink)',
];

export default function AppTitle() {
  const { user } = useAuth();

  return (
    <h1 style={{
      fontFamily: 'var(--font-sans)',
      fontSize: '3rem',
      fontWeight: 700,
      letterSpacing: '0.02em',
      margin: 0,
    }}>
      {(`Welcome back, ${user?.name ?? ''}!`).split('').map((char, i) => (
        <span key={i} style={{ color: titleColors[i % 4] }}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h1>
  );
}