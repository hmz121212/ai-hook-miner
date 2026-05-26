import { reactive } from 'vue'

const themeColors = {
  bg: '#0f0f1a',
  surface: '#1a1a2e',
  surfaceLight: '#25253e',
  accent: '#7c3aed',
  accentGradient: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  textPrimary: '#e2e8f0',
  textSecondary: '#94a3b8',
  border: '#2d2d4a',
  cardShadow: '0 4px 24px rgba(124, 58, 237, 0.08)'
}

export function useTheme() {
  const colors = reactive(themeColors)

  function applyGlobalTheme() {
    const root = document.documentElement
    root.style.setProperty('--app-bg', colors.bg)
    root.style.setProperty('--app-surface', colors.surface)
    root.style.setProperty('--app-surface-light', colors.surfaceLight)
    root.style.setProperty('--app-accent', colors.accent)
    root.style.setProperty('--app-accent-gradient', colors.accentGradient)
    root.style.setProperty('--app-success', colors.success)
    root.style.setProperty('--app-warning', colors.warning)
    root.style.setProperty('--app-danger', colors.danger)
    root.style.setProperty('--app-text-primary', colors.textPrimary)
    root.style.setProperty('--app-text-secondary', colors.textSecondary)
    root.style.setProperty('--app-border', colors.border)
    root.style.setProperty('--app-card-shadow', colors.cardShadow)
  }

  return { colors, applyGlobalTheme }
}
