export const coolCycleTokens = {
  light: {
    primary: '#00B4D8',
    secondary: '#90E0EF',
    accent: '#FFD166',
    background: '#F8F9FA',
    text: '#023047',
  },
  dark: {
    primary: '#00E5FF',
    secondary: '#014F86',
    accent: '#FF6B6B',
    background: '#0A1128',
    text: '#F8FBFF',
    panel: '#0A1128CC',
  },
  motion: {
    fast: 0.18,
    normal: 0.28,
    slow: 0.5,
    spring: { type: 'spring' as const, stiffness: 320, damping: 24, mass: 0.8 },
  },
} as const;

export type CoolCycleTheme = 'light' | 'dark';
