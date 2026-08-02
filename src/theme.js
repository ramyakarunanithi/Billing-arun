import { createTheme } from '@mui/material/styles';

// ---- Design tokens ----------------------------------------------------
// A richer "premium billing software" palette: deep emerald field green,
// a refined harvest-gold ink for money figures, warm soil brown accents,
// and a soft warm-white canvas. Fraunces (a high-contrast display serif)
// carries headings and invoice figures; Plus Jakarta Sans carries all UI
// chrome; JetBrains Mono is used for bill numbers / tabular codes.

export const tokens = {
  fieldDeep: '#0E3B2C',    // deepest green - app bar / sidebar / invoice header
  fieldPrimary: '#157A56', // primary brand green
  fieldBright: '#1FAE7C',  // lighter accent green
  sprout: '#22C58D',       // success / positive
  harvestGold: '#C6912E',  // accent - money, highlights
  amber: '#DDA53A',
  soil: '#8A6642',         // secondary accent
  paper: '#F7F7F2',        // canvas background (light mode)
  surface: '#FFFFFF',      // card surface (light mode)
  paperDark: '#0A1512',    // canvas background (dark mode)
  surfaceDark: '#0F1B16',  // card surface (dark mode)
  ink: '#0D1F17',          // primary text (light mode)
  ledgerLine: 'rgba(13,31,23,0.09)',
};

// A small supporting accent palette so KPI/stat cards can each carry their
// own distinct color (the way Zoho/Stripe dashboards color-code metrics)
// instead of everything reading as "the same green card four times".
export const accents = {
  emerald: '#157A56',
  gold: '#C6912E',
  terracotta: '#C1602F',
  sky: '#2E7DA6',
  plum: '#7A4E8C',
  clay: '#B0562F',
};

// Hero banner gradient used on the Dashboard welcome strip.
export const heroGradient =
  'linear-gradient(120deg, #0E3B2C 0%, #157A56 55%, #1FAE7C 100%)';

// Soft, layered "Stripe-style" elevation — two shadows stacked, one tight
// contact shadow and one broad ambient one, rather than a single hard blur.
const cardShadow = (dark, level = 1) => {
  const layers = {
    1: dark
      ? '0 1px 2px rgba(0,0,0,0.5), 0 6px 18px rgba(0,0,0,0.35)'
      : '0 1px 2px rgba(13,31,23,0.05), 0 8px 22px rgba(13,31,23,0.06)',
    2: dark
      ? '0 2px 4px rgba(0,0,0,0.55), 0 14px 32px rgba(0,0,0,0.42)'
      : '0 2px 6px rgba(13,31,23,0.07), 0 16px 34px rgba(13,31,23,0.10)',
  };
  return layers[level];
};

export const getAppTheme = (mode) => {
  const dark = mode === 'dark';

  const theme = createTheme({
    palette: {
      mode,
      primary: {
        main: tokens.fieldPrimary,
        dark: tokens.fieldDeep,
        light: tokens.fieldBright,
        contrastText: '#fff',
      },
      secondary: {
        main: tokens.harvestGold,
        contrastText: '#1B2420',
      },
      success: { main: tokens.sprout },
      warning: { main: tokens.amber },
      background: {
        default: dark ? tokens.paperDark : tokens.paper,
        paper: dark ? tokens.surfaceDark : tokens.surface,
      },
      text: {
        primary: dark ? '#EDF5EF' : tokens.ink,
        secondary: dark ? 'rgba(237,245,239,0.62)' : 'rgba(13,31,23,0.58)',
      },
      divider: dark ? 'rgba(31,174,124,0.14)' : tokens.ledgerLine,
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: '"Plus Jakarta Sans", "Inter", "Segoe UI", sans-serif',
      h1: { fontFamily: '"Fraunces", serif', fontWeight: 700, letterSpacing: '-0.015em' },
      h2: { fontFamily: '"Fraunces", serif', fontWeight: 700, letterSpacing: '-0.015em' },
      h3: { fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.01em' },
      h4: { fontFamily: '"Fraunces", serif', fontWeight: 600, letterSpacing: '-0.01em' },
      h5: { fontFamily: '"Fraunces", serif', fontWeight: 600 },
      h6: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 },
      subtitle2: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 700 },
      overline: { letterSpacing: '0.1em', fontWeight: 700 },
      caption: { fontSize: '0.76rem' },
    },
    transitions: {
      easing: {
        premium: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage: dark
              ? 'radial-gradient(circle at 8% -6%, rgba(31,174,124,0.16), transparent 42%), radial-gradient(circle at 96% 6%, rgba(198,145,46,0.07), transparent 38%)'
              : 'radial-gradient(circle at 8% -6%, rgba(21,122,86,0.07), transparent 42%), radial-gradient(circle at 96% 6%, rgba(198,145,46,0.06), transparent 38%)',
            backgroundAttachment: 'fixed',
          },
          '*': { scrollbarWidth: 'thin' },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            border: `1px solid ${dark ? 'rgba(31,174,124,0.14)' : tokens.ledgerLine}`,
            boxShadow: cardShadow(dark, 1),
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            paddingInline: 18,
            paddingBlock: 9.5,
            transition: 'transform 0.15s ease, box-shadow 0.2s ease, background-color 0.2s ease',
          },
          contained: {
            boxShadow: 'none',
            '&:hover': { boxShadow: dark ? '0 8px 20px rgba(0,0,0,0.5)' : '0 8px 20px rgba(14,59,44,0.26)', transform: 'translateY(-1px)' },
            '&:active': { transform: 'translateY(0)' },
          },
          outlined: {
            borderColor: dark ? 'rgba(31,174,124,0.30)' : 'rgba(13,31,23,0.18)',
            '&:hover': { borderColor: tokens.fieldPrimary, backgroundColor: dark ? 'rgba(31,174,124,0.08)' : 'rgba(21,122,86,0.05)' },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: { transition: 'background-color 0.15s ease, transform 0.15s ease' },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 700, borderRadius: 999, fontSize: '0.72rem' },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: 'background-color 0.15s ease',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottomColor: dark ? 'rgba(31,174,124,0.10)' : tokens.ledgerLine,
          },
          head: {
            fontWeight: 700,
            fontSize: '0.7rem',
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: dark ? 'rgba(237,245,239,0.55)' : 'rgba(13,31,23,0.48)',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            transition: 'box-shadow 0.15s ease',
            '&.Mui-focused': {
              boxShadow: `0 0 0 3px ${dark ? 'rgba(31,174,124,0.22)' : 'rgba(21,122,86,0.14)'}`,
            },
          },
        },
      },
      MuiDrawer: {
        styleOverrides: { paper: { backgroundImage: 'none' } },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { fontSize: '0.72rem', fontWeight: 600, borderRadius: 8 },
        },
      },
    },
  });

  theme.customShadows = { card: cardShadow(dark, 1), cardHover: cardShadow(dark, 2) };
  return theme;
};

// Premium "surface" card style — a crisp bordered card + soft double-shadow,
// the language used by Stripe/Zoho-style dashboards.
export const glassSx = (dark) => ({
  background: dark ? tokens.surfaceDark : tokens.surface,
  border: `1px solid ${dark ? 'rgba(31,174,124,0.14)' : tokens.ledgerLine}`,
  boxShadow: cardShadow(dark, 1),
});

export const glassSxHover = (dark) => cardShadow(dark, 2);
