/** SmartBuy red, black and white. Every page is night, with coal for what sits on it. White is kept for paper: slips, tickets and the barcode. Blush marks what is chosen or earned. */
export const color = {
  page: '#ffffff', tile: '#f1f1f3', text: '#171717', soft: '#56565c', line: '#e4e4e7', control: '#85858b',
  red: '#e10020', redDown: '#b8001a', blush: '#ffd9dd', rose: '#ff9aa6', black: '#171717', white: '#ffffff', bad: '#b42318', scrim: 'rgba(23,23,23,0.55)',
  night: '#141416', coal: '#242427', coal2: '#343438', mist: '#b9b9c0', edge: '#3d3d42', dim: '#6e6e76',
} as const;
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, edge: 16 } as const;
export const radius = { tile: 20, card: 28, sheet: 32, pill: 28 } as const;
export const font = { regular: 'Manrope_400Regular', strong: 'Manrope_600SemiBold', figure: 'Manrope_700Bold' } as const;
/** The round navigation floats over the page, so tab pages end this much lower. */
export const NAV = 104;
