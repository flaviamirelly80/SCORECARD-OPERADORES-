/* Camada temporaria local. Em producao, trocar por cliente da API. */
(function () {
  'use strict';
  var DATA_KEY = 'scorecard-portal-data-v2';
  var LEGACY_KEYS = ['scorecard-portal-data-v1'];
  var LOCAL_SESSION_KEY = 'scorecard-portal-session-v1';
  function isObject(value) { return value && typeof value === 'object' && !Array.isArray(value); }
  function isLocalResetAllowed() {
    var hostname = window.location.hostname;
    return window.PORTAL_CONFIG && window.PORTAL_CONFIG.dataSource === 'local' &&
      (hostname === 'localhost' || hostname === '127.0.0.1');
  }
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (error) { console.warn('Dados locais inválidos ignorados:', key, error); return null; }
  }
  function isCompatible(value) { return isObject(value) && Array.isArray(value.users); }
  function load() {
    var current = read(DATA_KEY);
    if (isCompatible(current)) return current;
    for (var index = 0; index < LEGACY_KEYS.length; index += 1) {
      var legacy = read(LEGACY_KEYS[index]);
      if (isCompatible(legacy)) { save(legacy); return legacy; }
    }
    return null;
  }
  function save(value) { if (isObject(value)) localStorage.setItem(DATA_KEY, JSON.stringify(value)); }
  function resetLocal() {
    if (!isLocalResetAllowed()) return false;
    localStorage.removeItem(DATA_KEY);
    LEGACY_KEYS.forEach(function (key) { localStorage.removeItem(key); });
    localStorage.removeItem(LOCAL_SESSION_KEY);
    return true;
  }
  window.DATA_SERVICE = { load: load, save: save, resetLocal: resetLocal, key: DATA_KEY };

  if (isLocalResetAllowed()) {
    var resetUrl = new URL(window.location.href);
    if (resetUrl.searchParams.get('reset') === '1') {
      resetLocal();
      resetUrl.searchParams.delete('reset');
      window.history.replaceState(null, '', resetUrl.pathname + resetUrl.search + resetUrl.hash);
      window.location.reload();
    }
  }
}());
