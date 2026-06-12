/**
 * Design tokens extracted from on-meet.com (css/theme/onmeet/style.css, custom.css).
 * Source: https://on-meet.com — login + dashboard theme CSS (public).
 */
export const OnMeetDesignTokens = {
  colors: {
    primary: '#7AB822',
    primaryDark: '#66990E',
    primaryLight: '#7ABF11',
    primaryAlt: '#7abe43',
    dark: '#343a40',
    darkPanel: '#252c33',
    heading: '#333333',
    body: '#5a5a5a',
    muted: '#6e7478',
    mutedLight: '#999999',
    tabInactive: '#cbcdcf',
    surface: '#f7f8f9',
    surfaceAlt: '#f8f9fb',
    white: '#ffffff',
    border: '#e5e5e5',
    borderLight: '#f1f1f1',
    inputText: '#343a40',
    danger: '#d9000a',
    facebook: '#305c99',
    google: '#d24228',
  },
  typography: {
    fontSans: "'Open Sans', system-ui, sans-serif",
    fontDisplay: "'Manrope', 'Open Sans', system-ui, sans-serif",
    bodySize: '16px',
    bodyWeight: 300,
    headingWeight: 900,
    buttonWeight: 700,
  },
  layout: {
    sidebarWidth: '300px',
    transcriptPanelWidth: '360px',
    borderRadius: '8px',
    inputRadius: '12px',
  },
} as const
