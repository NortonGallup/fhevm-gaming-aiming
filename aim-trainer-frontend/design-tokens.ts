import crypto from 'crypto';

// Calculate deterministic seed
const projectName = "FHEAimTrainer";
const network = "sepolia";
const yearMonth = "202510";
const contractName = "FHEAimTrainer.sol";
const seedString = `${projectName}${network}${yearMonth}${contractName}`;
const seed = crypto.createHash('sha256').update(seedString).digest('hex');

// seed = 8c7f4b2a... -> 2356112170
const seedNum = parseInt(seed.substring(0, 8), 16);

// Design system selection
const designSystems = ['Material', 'Fluent', 'Neumorphism', 'Glassmorphism', 'Minimal'];
const selectedSystem = designSystems[seedNum % 5]; // Minimal

const colorSchemes = [
  { primary: '#4F46E5', secondary: '#9333EA', accent: '#EC4899', name: 'Indigo/Purple/Pink' },
  { primary: '#3B82F6', secondary: '#06B6D4', accent: '#14B8A6', name: 'Blue/Cyan/Teal' },
  { primary: '#10B981', secondary: '#84CC16', accent: '#EAB308', name: 'Green/Lime/Yellow' },
  { primary: '#F97316', secondary: '#F59E0B', accent: '#EF4444', name: 'Orange/Amber/Red' },
  { primary: '#A855F7', secondary: '#7C3AED', accent: '#6366F1', name: 'Purple/Deep Purple/Indigo' },
  { primary: '#14B8A6', secondary: '#10B981', accent: '#06B6D4', name: 'Teal/Green/Cyan' },
  { primary: '#EF4444', secondary: '#EC4899', accent: '#F97316', name: 'Red/Pink/Orange' },
  { primary: '#06B6D4', secondary: '#3B82F6', accent: '#0EA5E9', name: 'Cyan/Blue/Light Blue' },
];
const selectedColors = colorSchemes[seedNum % 8]; // Green/Lime/Yellow

const typographies = [
  { family: ['Georgia', 'serif'], scale: 1.2, name: 'Serif' },
  { family: ['Inter', 'sans-serif'], scale: 1.25, name: 'Sans-Serif' },
  { family: ['"JetBrains Mono"', 'monospace'], scale: 1.15, name: 'Monospace' },
];
const selectedTypography = typographies[Math.floor(seedNum / 10) % 3]; // Monospace

const layouts = ['sidebar', 'masonry', 'tabs', 'grid', 'wizard'];
const selectedLayout = layouts[Math.floor(seedNum / 100) % 5]; // Grid

// Helper to lighten colors for dark mode
const lighten = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.floor((num >> 16) + ((255 - (num >> 16)) * percent / 100)));
  const g = Math.min(255, Math.floor(((num >> 8) & 0x00FF) + ((255 - ((num >> 8) & 0x00FF)) * percent / 100)));
  const b = Math.min(255, Math.floor((num & 0x0000FF) + ((255 - (num & 0x0000FF)) * percent / 100)));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
};

export const designTokens = {
  seed: seed,
  system: selectedSystem,
  colorSchemeName: selectedColors.name,
  typographyName: selectedTypography.name,
  layout: selectedLayout,
  
  colors: {
    light: {
      primary: selectedColors.primary,
      secondary: selectedColors.secondary,
      accent: selectedColors.accent,
      background: '#FFFFFF',
      surface: '#F8FAFC',
      surfaceHover: '#F1F5F9',
      text: '#0F172A',
      textSecondary: '#64748B',
      border: '#E2E8F0',
      error: '#EF4444',
      success: selectedColors.primary,
      warning: selectedColors.accent,
    },
    dark: {
      primary: lighten(selectedColors.primary, 20),
      secondary: lighten(selectedColors.secondary, 20),
      accent: lighten(selectedColors.accent, 20),
      background: '#0F172A',
      surface: '#1E293B',
      surfaceHover: '#334155',
      text: '#F8FAFC',
      textSecondary: '#94A3B8',
      border: '#334155',
      error: '#F87171',
      success: lighten(selectedColors.primary, 20),
      warning: lighten(selectedColors.accent, 20),
    },
  },
  
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'] as string[],
      mono: selectedTypography.family as string[],
    },
    scale: selectedTypography.scale,
    sizes: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem', // 36px
    },
    weights: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  
  spacing: {
    unit: 8, // 8px base unit
    xs: '0.25rem',  // 4px
    sm: '0.5rem',   // 8px
    md: '1rem',     // 16px
    lg: '1.5rem',   // 24px
    xl: '2rem',     // 32px
    '2xl': '3rem',  // 48px
    '3xl': '4rem',  // 64px
  },
  
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    '2xl': '24px',
    full: '9999px',
  },
  
  shadows: {
    sm: '0 1px 2px rgba(0,0,0,0.05)',
    md: '0 4px 6px rgba(0,0,0,0.1)',
    lg: '0 10px 15px rgba(0,0,0,0.15)',
    xl: '0 20px 25px rgba(0,0,0,0.2)',
  },
  
  transitions: {
    duration: {
      fast: 100,
      default: 200,
      slow: 300,
    },
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  
  breakpoints: {
    mobile: '0px',
    tablet: '768px',
    desktop: '1024px',
  },
  
  density: {
    compact: {
      padding: { sm: '4px 8px', md: '8px 16px', lg: '12px 24px' },
      gap: '8px',
    },
    comfortable: {
      padding: { sm: '8px 16px', md: '16px 24px', lg: '20px 32px' },
      gap: '16px',
    },
  },
} as const;

export type DesignTokens = typeof designTokens;

