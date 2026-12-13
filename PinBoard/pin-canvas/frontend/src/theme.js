export const THEMES = {
  dark: {
    name: 'dark',
    bg: '#111318',
    grid: 'rgba(255,255,255,0.07)',
    cardBg: '#1b1e26',
    cardTitle: '#e6e8ec',
    cardSub: '#9aa0ab',
    panelBg: '#5b7c8d',
    panelText: '#eef2f5'
  },
  light: {
    name: 'light',
    bg: '#eef1f4',
    grid: 'rgba(0,0,0,0.09)',
    cardBg: '#ffffff',
    cardTitle: '#20242b',
    cardSub: '#5b6470',
    panelBg: '#5b7c8d',
    panelText: '#eef2f5'
  }
}

const STORAGE_KEY = 'pin-canvas-theme'

export function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function saveTheme(name) {
  try {
    localStorage.setItem(STORAGE_KEY, name)
  } catch {
    // ignore — theme just won't persist
  }
}
