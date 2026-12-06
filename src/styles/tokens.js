/* ─────────────────────────────────────────────────
   UNSTUCK — Design Tokens
   Three distinct visual systems:
     student  → lime / cream / black retro
     teacher  → ivory / charcoal / pastel
     profile  → white / windows-blue / structured
───────────────────────────────────────────────── */

export const tokens = {
  /* ── Shared ───────────────────────────────────── */
  shared: {
    fontDisplay: '"Space Grotesk", sans-serif',
    fontBody:    '"DM Sans", sans-serif',
    fontMono:    '"DM Mono", monospace',
    black:  '#0d0d0d',
    white:  '#ffffff',
  },

  /* ── Student Interface ───────────────────────── */
  student: {
    // Colours
    lime:        '#c6f135',
    limeDark:    '#9ec200',
    cream:       '#faf4e1',
    creamDark:   '#f0e8c8',
    black:       '#111111',
    outline:     '#1a1a1a',
    // Typography
    fontDisplay: '"Space Grotesk", sans-serif',
    // Spacing
    radius:      '4px',
    radiusCard:  '6px',
    // Shadows (neo-brutalist)
    shadowCard:       '3px 3px 0px #111111',
    shadowCardHover:  '5px 5px 0px #111111',
    shadowButton:     '2px 2px 0px #111111',
    shadowButtonHover:'4px 4px 0px #111111',
    // Border
    border: '2px solid #111111',
    borderRadius: '4px',
  },

  /* ── Teacher Interface ───────────────────────── */
  teacher: {
    // Colours
    ivory:    '#faf9f6',
    charcoal: '#2c2c2c',
    pink:     '#f7c5d0',
    yellow:   '#fde98e',
    sage:     '#b8d8b0',
    blue:     '#a8cce4',
    muted:    '#6b6b6b',
    sidebarBg:'#2c2c2c',
    sidebarText: '#e8e4dc',
    // Typography
    fontDisplay: '"Space Grotesk", sans-serif',
    // Spacing
    radius:      '8px',
    radiusCard:  '10px',
    // Shadows
    shadowCard:  '0 2px 12px rgba(0,0,0,0.07)',
    shadowCardHover: '0 6px 24px rgba(0,0,0,0.12)',
    // Border
    border:  '1px solid rgba(0,0,0,0.08)',
    borderRadius: '10px',
  },

  /* ── Profile Interface ───────────────────────── */
  profile: {
    // Colours
    white:       '#ffffff',
    blue:        '#0055cc',
    blueLight:   '#3a85ff',
    blueBorder:  '#1a69e0',
    silver:      '#d0d7de',
    bg:          '#f3f6fa',
    text:        '#1a1a2e',
    muted:       '#5a6a7a',
    // Typography
    fontDisplay: '"Space Grotesk", sans-serif',
    fontMono:    '"DM Mono", monospace',
    // Spacing
    radius:      '2px',
    radiusCard:  '4px',
    // Shadows
    shadowCard:  '0 0 0 2px #0055cc',
    shadowFocus: '0 0 0 3px rgba(0,85,204,0.3)',
    // Border
    border:  '2px solid #0055cc',
    borderRadius: '2px',
  },
}

export default tokens
