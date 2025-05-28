// Theme configuration for QuadBoard

export const colors = {
  // Primary colors
  mint: 'rgb(110, 237, 200)',    // Main brand color
  navy: 'rgb(43, 72, 111)',      // Dark accent color
  white: 'rgb(255, 255, 255)',   // White
  
  // Secondary colors
  coral: '#FF7F50',              // For warnings and highlights
  lavender: '#E6E6FA',           // For subtle highlights
  
  // UI colors
  lightGray: 'rgba(43, 72, 111, 0.05)',
  darkGray: 'rgba(43, 72, 111, 0.1)',
  shadow: 'rgba(43, 72, 111, 0.1)',
  
  // Functional colors
  success: '#4CAF50',            // Success states
  error: '#F44336',              // Error states
  warning: '#FF9800',            // Warning states
  info: '#2196F3'                // Information states
};

export const shadows = {
  small: '0 2px 4px rgba(43, 72, 111, 0.1)',
  medium: '0 4px 12px rgba(43, 72, 111, 0.15)',
  large: '0 8px 24px rgba(43, 72, 111, 0.2)',
  glow: '0 0 15px rgba(110, 237, 200, 0.4)'
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px'
};

export const typography = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  
  // Font sizes
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    md: '1rem',       // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    xxl: '1.5rem',    // 24px
    xxxl: '2rem'      // 32px
  },
  
  // Font weights
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700
  },
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    loose: 1.8
  }
};

export const borderRadius = {
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  round: '50%'
};

export const transitions = {
  fast: 'all 0.2s ease',
  normal: 'all 0.3s ease',
  slow: 'all 0.5s ease'
};

export const breakpoints = {
  xs: '480px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  xxl: '1536px'
};

export const zIndex = {
  base: 1,
  dropdown: 1000,
  sticky: 1100,
  fixed: 1200,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
  overlay: 9000,
  max: 10000
};

export default {
  colors,
  shadows,
  spacing,
  typography,
  borderRadius,
  transitions,
  breakpoints,
  zIndex
}; 