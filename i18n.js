/* Loads locales/ui.<lang>.json, fills [data-i18n], handles the language switcher. */
(function (global) {
  'use strict';
  var LANGS = ['uk', 'pl', 'en'], KEY = 'kacperkowo.lang';
  var dict = {}, lang = 'uk', listeners = [];

  function detect() {
    var s; try { s = localStorage.getItem(KEY); } catch (e) {}
    if (LANGS.indexOf(s) > -1) return s;
    var n = (navigator.language || 'uk').slice(0, 2);
    return LANGS.indexOf(n) > -1 ? n : 'uk';
  }
  function t(path, params) {
    var v = path.split('.').reduce(function (o, k) { return o && o[k]; }, dict);
    if (typeof v === 'string' && params) v = v.replace(/\{(\w+)\}/g, function (m, k) { return params[k] !== undefined ? params[k] : m; });
    return v;
  }
  function plural(unit, n) {
    var cat = new Intl.PluralRules(lang).select(n);
    var forms = t('units.' + unit) || {};
    return forms[cat] || forms.other || '';
  }
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n) || ''; });
    document.title = t('meta.title') || document.title;
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    listeners.forEach(function (f) { f(lang); });
  }
  function load(l) {
    return Promise.all([fetch('locales/ui.' + l + '.json'), fetch('locales/tasks.' + l + '.json')]).then(function (r) { return Promise.all([r[0].json(), r[1].json()]); }).then(function (r) {
      dict = r[0]; dict.tasks = r[1]; lang = l; try { localStorage.setItem(KEY, l); } catch (e) {} apply();
    });
  }
  function init() {
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.addEventListener('click', function () { load(b.dataset.lang); });
    });
    return load(detect());
  }
  global.I18n = { init: init, t: t, plural: plural, onChange: function (f) { listeners.push(f); }, get lang() { return lang; } };
})(window);
