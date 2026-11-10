/* Traduzione dell'interfaccia: i testi sono scritti in italiano nel codice e, se la lingua è "pt",
   vengono tradotti al volo (testi della pagina, segnaposto, suggerimenti, finestre di conferma, messaggi).
   Per aggiungere una traduzione basta inserire una riga in PT (testo esatto) o in PT_PATTERNS (testi con valori variabili). */
(function () {
  "use strict";
  const lang = localStorage.getItem("lang") || "it";
  window.I18N = { lang, tr: s => s, collect: null };
  if (lang !== "pt") return;

  const PT = window.I18N_PT || {};
  const PATTERNS = (window.I18N_PT_PATTERNS || []).map(([re, rep]) => [new RegExp("^" + re + "$", "s"), rep]);

  function tr(s) {
    if (s == null) return s;
    const str = String(s);
    const m = str.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const core = m[2];
    if (!core) return str;
    if (Object.prototype.hasOwnProperty.call(PT, core)) return m[1] + PT[core] + m[3];
    for (const [re, rep] of PATTERNS) {
      if (re.test(core)) return m[1] + core.replace(re, typeof rep === "function" ? rep : rep) + m[3];
    }
    // frasi composte da più righe (es. conferme): si traduce riga per riga
    if (core.includes("\n")) return m[1] + core.split("\n").map(l => tr(l)).join("\n") + m[3];
    return str;
  }
  window.I18N.tr = tr;

  const ATTRS = ["placeholder", "title", "aria-label", "label"];
  function translateNode(root) {
    if (!root) return;
    if (root.nodeType === 3) { const t = tr(root.nodeValue); if (t !== root.nodeValue) root.nodeValue = t; return; }
    if (root.nodeType !== 1) return;
    if (root.tagName === "SCRIPT" || root.tagName === "STYLE") return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = root;
    while (n) {
      if (n.nodeType === 3) {
        const p = n.parentNode;
        if (p && p.tagName !== "SCRIPT" && p.tagName !== "STYLE" && p.tagName !== "TEXTAREA") {
          const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
        }
      } else {
        for (const a of ATTRS) { const v = n.getAttribute && n.getAttribute(a); if (v) { const t = tr(v); if (t !== v) n.setAttribute(a, t); } }
        if (n.tagName === "INPUT" && (n.type === "button" || n.type === "submit") && n.value) n.value = tr(n.value);
      }
      n = walker.nextNode();
    }
  }
  const obs = new MutationObserver(muts => { for (const mu of muts) mu.addedNodes.forEach(translateNode); });
  function start() {
    translateNode(document.body);
    document.title = tr(document.title);
    obs.observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);

  const _confirm = window.confirm.bind(window), _prompt = window.prompt.bind(window), _alert = window.alert.bind(window);
  window.confirm = msg => _confirm(tr(msg));
  window.prompt = (msg, def) => _prompt(tr(msg), def);
  window.alert = msg => _alert(tr(msg));
  document.documentElement.lang = "pt-BR";
})();
