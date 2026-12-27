'use strict';
/* PREMIER ÉVEILLÉ — les commandes, toutes réglables (clavier et boutons de souris). On retient la place de la touche (code) et ce qui est écrit dessus. */
const Touches = (() => {
  const G = {
    'Marcher': [['haut', 'Vers le haut', 'KeyW', 'Z'], ['bas', 'Vers le bas', 'KeyS', 'S'], ['gauche', 'Vers la gauche', 'KeyA', 'Q'], ['droite', 'Vers la droite', 'KeyD', 'D'], ['marche', 'Aller vers le pointeur (maintenir)', 'KeyR', 'R'], ['doux', 'À pas feutrés, sans bruit (maintenir)', 'ShiftLeft', 'Maj']],
    'Se battre': [['att', 'Frapper vers le pointeur (maintenir)', 'Mouse0', 'Clic gauche'], ['esq', 'Esquiver', 'Space', 'Espace'], ['jet', 'Lancer une pierre ou un couteau', 'KeyQ', 'A'], ['comp', 'Compétence unique (le pouvoir)', 'Mouse2', 'Clic droit'], ['soin', 'Se soigner (onguent, puis potion)', 'KeyF', 'F'], ['arme', 'Arme suivante', 'KeyC', 'C']],
    'Commander ses compagnons': [['acheve', 'Achève (visez une bête pour la désigner)', 'KeyX', 'X'], ['couvre', 'Couvre-moi', 'KeyV', 'V'], ['recule', 'Recule', 'KeyB', 'B']],
    'Le reste': [['act', 'Toucher, ramasser, parler', 'KeyE', 'E'], ['etat', 'Voir son état et la carte (maintenir)', 'Tab', 'Tab']],
  };
  const D = {}, NOMS = {}; for (const l of Object.values(G)) for (const [a, n, c, t] of l) { D[a] = [c, t]; NOMS[a] = n; } let P = {}, clavier = null;
  const code = a => (P[a] || D[a])[0], nom = a => { if (P[a]) return P[a][1]; const [c, t] = D[a], k = clavier && /^Key/.test(c) && clavier.get(c); return k && k.length === 1 ? k.toUpperCase() : t; }, action = c => { for (const a in D) if (code(a) === c) return a; return null; };
  const INT = /^(Escape|Enter|NumpadEnter|Control|Alt|Meta|OS|F5|F11|F12|ContextMenu|Unidentified|Digit[1-6]|$)/, SOURIS = ['Clic gauche', 'Clic molette', 'Clic droit', 'Souris 4', 'Souris 5'];
  const lisible = ev => { const c = ev.code, F = { Space: 'Espace', Tab: 'Tab', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Maj g.', ShiftRight: 'Maj d.', CapsLock: 'Verr.', Backspace: 'Effacer', Delete: 'Suppr' }; return /^Mouse/.test(c) ? SOURIS[+c[5]] || c : F[c] || (/^Numpad\d/.test(c) ? 'Pavé ' + c[6] : ev.key && ev.key.length === 1 ? ev.key.toUpperCase() : /^Key/.test(c) ? c[3] : ev.key || c); };
  function change(a, ev) { if (INT.test(ev.code)) return { err: 'Cette touche est réservée. Choisissez-en une autre.' }; const autre = action(ev.code), av = [code(a), nom(a)]; if (autre === a) return {}; P[a] = [ev.code, lisible(ev)]; if (autre) P[autre] = av; for (const k in P) if (P[k][0] === D[k][0]) delete P[k]; return { autre }; }
  function lit(o) { P = {}; if (o && typeof o === 'object') for (const a in o) if (D[a] && Array.isArray(o[a]) && typeof o[a][0] === 'string') P[a] = [o[a][0], String(o[a][1] || o[a][0]).slice(0, 12)]; /* une commande nouvelle ne prend jamais une touche déjà choisie : elle va sur la première libre */ for (const a in D) if (!P[a] && Object.keys(P).some(b => P[b][0] === D[a][0])) { const l = ['G', 'T', 'Y', 'H', 'N', 'J', 'U', 'K', 'L'].find(l => !Object.keys(D).some(b => code(b) === 'Key' + l)); if (l) P[a] = ['Key' + l, l]; } const v = new Set(); for (const a in D) { if (v.has(code(a))) { P = {}; break; } v.add(code(a)); } }
  if (typeof navigator !== 'undefined' && navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { clavier = m; }).catch(() => { });
  return { G, NOMS, code, nom, action, change, lit, donnees: () => P, origine() { P = {}; }, k: a => `<kbd>${nom(a).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</kbd>` };
})();
