/* Apply the device preference before first paint, including on the help pages. */
(function (root) {
  'use strict';
  const key = 'kamoshi-theme';
  const modes = ['system', 'light', 'dark'];
  const device = root.matchMedia('(prefers-color-scheme: dark)');
  const meta = document.querySelector('meta[name=theme-color]');
  let mode = 'system';

  function apply() {
    const dark = mode === 'system' ? device.matches : mode === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    meta.content = dark ? '#101c26' : '#faf8f1';
  }
  function set(next) {
    if (!modes.includes(next)) return;
    mode = next;
    try { root.localStorage.setItem(key, mode); } catch (_) {}
    apply();
  }
  try {
    const saved = root.localStorage.getItem(key);
    if (modes.includes(saved)) mode = saved;
  } catch (_) {}
  apply();
  device.addEventListener('change', apply);
  root.KB_THEME = Object.freeze({ modes, set, get mode() { return mode; } });
})(window);
