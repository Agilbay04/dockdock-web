/* Load before rendering so the saved theme is applied on the first paint. */
(() => {
  const key = 'dockdock-web:theme';
  const choices = ['system', 'light', 'dark'];
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const meta = document.querySelector('meta[name="theme-color"]');
  const valid = value => choices.includes(value) ? value : 'system';
  let mode = 'system';
  let storage;
  try { storage = window.localStorage; mode = valid(storage.getItem(key)); } catch { /* Storage may be disabled. */ }

  function apply() {
    const resolved = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
    document.documentElement.dataset.theme = resolved;
    meta?.setAttribute('content', resolved === 'dark' ? '#10151c' : '#f5f8fc');
  }

  function change(value) {
    mode = valid(value);
    apply();
    window.dispatchEvent(new Event('dockdock-theme-change'));
  }

  window.dockdockTheme = {
    getMode: () => mode,
    cycle() {
      const next = choices[(choices.indexOf(mode) + 1) % choices.length];
      try { storage?.setItem(key, next); } catch { /* Keep the in-page preference. */ }
      change(next);
    },
  };
  system.addEventListener('change', () => { if (mode === 'system') apply(); });
  window.addEventListener('storage', event => {
    if (storage && event.storageArea === storage && (event.key === key || event.key === null)) change(event.newValue);
  });
  apply();
})();
