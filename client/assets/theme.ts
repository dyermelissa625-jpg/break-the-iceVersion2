// BreakTheIce — Design System v2
// Stack: Inter (body/UI) + Space Grotesk (display/headings)
// Palette: deep navy + pale frost only.

export const colors = {
  abyss:    '#07101E',
  deepNavy: '#0D1E36',
  navy:     '#162A44',
  steel:    '#1E3A5A',
  slate:    '#3D6A8A',
  haze:     '#6A9BC4',
  ice:      '#BDD8F0',
  frost:    '#EAF2FB',
  surface1: 'rgba(255,255,255,0.03)',
  surface2: 'rgba(189,216,240,0.05)',
  surface3: 'rgba(189,216,240,0.10)',
  border:   'rgba(189,216,240,0.12)',
  borderHi: 'rgba(189,216,240,0.22)',
};

export const fonts = {
  display:   'SpaceGrotesk_700Bold',
  displaySm: 'SpaceGrotesk_600SemiBold',
  regular:   'Inter_400Regular',
  medium:    'Inter_500Medium',
  semibold:  'Inter_600SemiBold',
  bold:      'Inter_700Bold',
};

export const radius = { sm: 6, md: 12, lg: 18, xl: 24, full: 100 };
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const springs = {
  gentle: { damping: 22, stiffness: 160 },
  snappy: { damping: 18, stiffness: 280 },
};