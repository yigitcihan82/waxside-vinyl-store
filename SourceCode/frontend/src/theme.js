import { createTheme, alpha } from '@mui/material/styles';

// WaxSide palette: underground record shop / listening bar.
export const colors = {
  bg: '#0E0E10',
  surface: '#18181C',
  surfaceHi: '#202026',
  line: '#2A2A31',
  text: '#F4F3EE',
  muted: '#9A9AA4',
  accent: '#F5141E',
  red: '#E53935',
  green: '#7BC47F',
};

export const fonts = {
  display: '"Space Grotesk", "Inter", system-ui, sans-serif',
  body: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, "Cascadia Mono", Consolas, monospace',
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: colors.bg, paper: colors.surface },
    primary: { main: colors.accent, contrastText: '#FFFFFF' },
    secondary: { main: colors.text, contrastText: colors.bg },
    error: { main: colors.red },
    success: { main: colors.green },
    warning: { main: colors.accent },
    text: { primary: colors.text, secondary: colors.muted },
    divider: colors.line,
  },
  shape: { borderRadius: 3 },
  typography: {
    fontFamily: fonts.body,
    h1: { fontFamily: fonts.display, fontWeight: 700, letterSpacing: '-0.03em' },
    h2: { fontFamily: fonts.display, fontWeight: 700, letterSpacing: '-0.03em' },
    h3: { fontFamily: fonts.display, fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontFamily: fonts.display, fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontFamily: fonts.display, fontWeight: 600, letterSpacing: '-0.01em' },
    h6: { fontFamily: fonts.display, fontWeight: 600 },
    button: { fontFamily: fonts.display, fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
    overline: { fontFamily: fonts.mono, letterSpacing: '0.14em', fontSize: '0.7rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: colors.bg },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', border: `1px solid ${colors.line}` },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 2, paddingInline: 18 },
        containedPrimary: { '&:hover': { backgroundColor: '#C90F18' } },
        outlined: { borderColor: colors.line },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 2, fontFamily: fonts.mono, fontSize: '0.72rem', letterSpacing: '0.04em' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 2,
          backgroundColor: alpha('#000', 0.25),
          '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.line },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: colors.muted },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { fontFamily: fonts.display, textTransform: 'none', fontWeight: 600, fontSize: '0.95rem' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: colors.line },
        head: { fontFamily: fonts.mono, fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: colors.muted, whiteSpace: 'nowrap' },
      },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { borderRadius: 2, fontFamily: fonts.mono, fontSize: '0.72rem' } },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 2 } } },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: alpha(colors.text, 0.06) } } },
  },
});

export default theme;
