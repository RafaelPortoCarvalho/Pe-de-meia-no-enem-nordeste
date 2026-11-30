try { const t = localStorage.getItem('enem-theme'); if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t; } catch (_) {}

// O tema é restaurado antes da renderização; o botão só existe depois do HTML.
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const syncTheme = () => { const dark = root.dataset.theme === 'dark'; toggle.setAttribute('aria-pressed', String(dark)); toggle.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo escuro'); };
  syncTheme();
  toggle.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; syncTheme(); try { localStorage.setItem('enem-theme', root.dataset.theme); } catch (_) {} });
});
