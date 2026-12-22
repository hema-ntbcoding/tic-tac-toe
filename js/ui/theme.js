import { THEMES } from '../config.js';

const THEME_COLORS = Object.freeze({
  [THEMES.DARK]: '#0a0e1a',
  [THEMES.LIGHT]: '#eef2f9',
});

/** Saved theme wins; otherwise follow the operating system preference. */
export function getInitialTheme(savedTheme) {
  if (savedTheme === THEMES.DARK || savedTheme === THEMES.LIGHT) return savedTheme;

  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  return prefersLight ? THEMES.LIGHT : THEMES.DARK;
}

export function applyTheme(theme, { toggleButton, themeColorMeta }) {
  document.documentElement.dataset.theme = theme;

  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', THEME_COLORS[theme]);
  }

  if (toggleButton) {
    const nextTheme = theme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
    const label = `Switch to ${nextTheme} theme`;
    toggleButton.setAttribute('aria-label', label);
    toggleButton.setAttribute('title', label);
  }
}
