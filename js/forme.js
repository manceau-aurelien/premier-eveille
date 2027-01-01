'use strict';
/* PREMIER ÉVEILLÉ — la forme (version 2.5, demande d'Aurélien du 01/01/2027) : ce qu'on mange et où l'on dort rend plus fort, plus longtemps quand l'Auberge, la Maison ou la Halle grandissent ; des repas à emporter, et de vraies réserves.
   Le repas donne des forces (Force, Agilité, Robustesse, Dextérité). Le lit donne du souffle (Vie, Mana, apprentissage). Le ventre vide punit toujours ; veiller ne coûte presque rien.
   Les mêmes règles pour Elias, pour son ami et pour les vingt. p est S.j ou quelqu'un de S.gens :
   p.rq, p.rf : bonus du repas (en %) et jour où il finit ; p.lq, p.lf : les mêmes pour le lit ; p.repu : dernier matin sans faim ; p.rat = { soupe, complet, festin } : le sac. S.garde = { auberge: {…}, lance: {…} } : les réserves. */
const Forme = (() => {
  const SORTES = ['ecuelle', 'soupe', 'complet', 'festin'], GESTE = 3, SAC = [0, 4, 7, 10], PLACE = { auberge: [0, 12, 24, 40], halle: [0, 18, 36, 60] };
  const repas = p => p.rf > S.jour ? p.rq || 0 : 0, lit = p => p.lf > S.jour ? p.lq || 0 : 0, kr = p => 1 + repas(p) / 100, kl = p => 1 + lit(p) / 100, reste = f => Math.max(0, (f || 0) - S.jour);
  const moiP = p => p === S.j, soin = (p, k) => PLATS[k].pv * NIVEAU.bonus ** (p.niv || 0), clanDe = p => p.clan || '', derive = p => { if (moiP(p)) Sim.derive(); };
  /* ---------- manger ---------- */
  /* un repas plus faible ne remplace pas un meilleur : il nourrit, c'est tout */
  function nourrit(p, k) { const P = PLATS[k]; p.faim = 0; if (P.bon && P.bon >= repas(p)) { p.rq = P.bon; p.rf = S.jour + P.dur; } p.repu = Math.max(p.repu || 0, S.jour + (P.dur || 1) - 1); derive(p); }
  /* ---------- dormir ---------- */
  const LITS = { cabane: [[0, 1], [4, 1]], maison: [[10, 1], [14, 2], [18, 3]], halle: [[7, 1], [11, 2], [15, 3]], infirmerie: [[5, 1], [5, 1], [5, 1]] };
  const qualite = (t, n) => (LITS[t] || [])[Math.max(0, (n || 1) - 1)] || [0, 1];
  function repose(p, t, n) { const [q, d] = qualite(t, n); if (q && q >= lit(p)) { const av = lit(p); p.lq = q; p.lf = S.jour + d; if (moiP(p)) Sim.derive(); return q > av; } return false; }
  /* ---------- le sac ---------- */
  const sac = p => { const r = p.rat && typeof p.rat === 'object' ? p.rat : p.rat = {}; for (const k of SORTES) r[k] = Math.max(0, Math.min(99, r[k] | 0)); return r; }, nb = p => { const r = sac(p); return SORTES.reduce((a, k) => a + r[k], 0); };
  const cuisine = p => Math.max(Ville.niv('auberge'), clanDe(p) ? Ville.niv('halle_' + clanDe(p)) : 0), place = p => (SAC[cuisine(p)] || 0) + (p.dos ? DOS.repas : 0);
  /* combien on peut en porter : c est le nom du compte (pierres, onguents, potions, superieures) */
  const POCHES = { pierres: 12, onguents: SOIN.maxOnguents, potions: SOIN.maxPotions, superieures: 2 }, max = (p, c) => POCHES[c] + (p.dos ? DOS[c] : 0);
  /* lequel sortir du sac ? Le meilleur ; mais si l'on est déjà dans sa meilleure forme, le plus simple, pour se refaire */
  function choisit(p) { const r = sac(p), L = SORTES.filter(k => r[k]); if (!L.length) return ''; const m = L[L.length - 1]; return !p.faim && repas(p) >= PLATS[m].bon ? L[0] : m; }
  const utile = (p, pvm, k = choisit(p)) => p.faim || p.pv < pvm - .5 || !!k && PLATS[k].bon > repas(p);
  /* Elias, ou l'invité chez lui : trois secondes sans marcher. Les coups reçus n'arrêtent rien */
  function commence(v) { const j = S.j, k = v && sac(j)[v] ? v : choisit(j); if (j.rep) return false; if (!k) { dit('sacVide', { n: place(j) }); return false; } if (!utile(j, j.st.pvm, k)) { dit('pasFaim'); return false; } if (M.terre || M.fin) return false; j.but = null; j.att = null; j.rep = { k, t: 0 }; dit('mord', { k }); return true; }
  function pas(dt, bouge) { const j = S.j, r = j.rep; if (!r) return; if (bouge || M.terre || M.fin || !sac(j)[r.k]) { j.rep = null; dit('mordN'); return; } r.t += dt; if (r.t < GESTE) return; j.rep = null; croque(j, r.k); dit('ration', { k: r.k }); if (Duo.invite) Duo.agit.fait('ration', { v: 'mange_' + r.k }); else partage(j); }
  const avance = () => S.j.rep ? Math.min(1, S.j.rep.t / GESTE) : 0;
  function croque(p, k) { const r = sac(p); if (!r[k]) return false; r[k]--; if (moiP(p)) p.hot = (p.hot || 0) + soin(p, k); else p.pv = Math.min(Camp.stat(p).pvm, p.pv + soin(p, k)); nourrit(p, k); return true; }
  /* qui descend avec nous sort son propre repas en même temps que nous */
  function partage(p) { const L = (moiP(p) ? Camp.suite() : Camp.suite(p.k)).filter(g => !(g.terre > 0) && g.lieu === (moiP(p) ? S.lieu : p.lieu) && Math.hypot(g.x - p.x, g.z - p.z) < 9 && !Duo.pilote(g)); for (const g of L) grignote(g, .8); }
  /* quelqu'un des vingt mange ce qu'il porte, s'il en a l'usage */
  function grignote(g, seuil = .5) { const k = choisit(g); if (!k || !(g.faim || g.pv < Camp.stat(g).pvm * seuil || PLATS[k].bon > repas(g) && S.h < .8)) return false; return croque(g, k); }
  /* ---------- les réserves ---------- */
  /* ou : 'auberge' (à tout le camp), ou 'halle_lance' (à ce clan-là) */
  const cle = ou => ou.startsWith('halle_') ? ou.slice(6) : 'auberge', garde = ou => { const G = S.garde = S.garde && typeof S.garde === 'object' ? S.garde : {}, c = cle(ou), r = G[c] && typeof G[c] === 'object' ? G[c] : G[c] = {}; for (const k of SORTES) r[k] = Math.max(0, Math.min(99, r[k] | 0)); return r; }, nbG = ou => { const r = garde(ou); return SORTES.reduce((a, k) => a + r[k], 0); }, placeG = ou => (PLACE[ou.startsWith('halle_') ? 'halle' : 'auberge'])[Ville.niv(ou)] || 0;
  /* préparer coûte moitié moins dans sa propre Halle */
  const prix = (k, ou) => ou.startsWith('halle_') ? Math.ceil(PLATS[k].emp / 2) : PLATS[k].emp;
  function prepare(p, ou, k, n, vers) { const P = PLATS[k]; if (!P || !P.emp || Ville.niv(ou) < P.niv || !permis(p, ou)) return 0; n = Math.min(n | 0, Math.floor(p.ess / prix(k, ou)), vers === 'sac' ? place(p) - nb(p) : placeG(ou) - nbG(ou)); if (n < 1) return 0; p.ess -= n * prix(k, ou); if (vers === 'sac') sac(p)[k] += n; else garde(ou)[k] += n; if (vers !== 'sac' && ou.startsWith('halle_')) Halles.merci(p, n * PLATS[k].bon); return n; }
  function prend(p, ou, k, n) { if (!permis(p, ou)) return 0; const r = garde(ou); n = Math.min(n | 0, r[k] || 0, place(p) - nb(p)); if (n < 1) return 0; r[k] -= n; sac(p)[k] += n; return n; }
  function range(p, ou, k, n) { if (!Ville.niv(ou) || !permis(p, ou)) return 0; n = Math.min(n | 0, sac(p)[k], placeG(ou) - nbG(ou)); if (n < 1) return 0; sac(p)[k] -= n; garde(ou)[k] += n; return n; }
  /* l'Auberge est à tout le monde ; une Halle, à ceux qui en sont */
  const permis = (p, ou) => !ou.startsWith('halle_') || clanDe(p) === cle(ou);
  /* le matin des vingt : d'abord la réserve de son clan, puis son Essence, puis la réserve commune */
  function matin(g) {
    if (g.repu >= S.jour) { g.faim = 0; return 1; } const c = clanDe(g), h = c && 'halle_' + c, r = h && Ville.niv(h) ? garde(h) : null, k = r && [...SORTES].reverse().find(k => r[k]); if (k) { r[k]--; nourrit(g, k); return 1; }
    if (g.ess >= 1) { g.ess--; g.faim = 0; g.repu = S.jour; if (Ville.niv('auberge')) nourrit(g, 'soupe'); return 1; } const a = garde('auberge'), q = SORTES.find(k => a[k]); if (q) { a[q]--; nourrit(g, q); Camp.note('gardeM', g.k); return 1; } return 0;
  }
  /* en mots : ce qu'apporte un plat, ce que vaut un lit, et où l'on en est */
  const TEMPS = ['', 'jusqu’à demain matin', 'pendant deux jours', 'pendant trois jours'], effet = k => PLATS[k].bon ? `Forces + ${PLATS[k].bon} % ${TEMPS[PLATS[k].dur]}` : 'Calme la faim', effetLit = (t, n) => { const [q, d] = qualite(t, n); return q ? `Vie, Mana et apprentissage + ${q} % ${TEMPS[d]}` : 'On y dort. C’est déjà ça'; }, jours = n => n < 1 ? '' : n === 1 ? 'jusqu’à demain matin' : `encore ${n} jours`;
  /* une partie enregistrée, ou ce que l'hôte en dit */
  function net(p) { for (const k of ['rq', 'rf', 'lq', 'lf', 'repu']) if (!Number.isFinite(p[k])) p[k] = 0; p.rq = borne(p.rq, 0, 40); p.lq = borne(p.lq, 0, 40); sac(p); p.rep = null; if (p.festin >= S.jour && !p.rq) { p.rq = PLATS.complet.bon; p.rf = p.festin + 1; } delete p.festin; if (p.repos === S.jour && !p.lq) { p.lq = 10; p.lf = S.jour + 1; } delete p.repos; }
  function reprend() { net(S.j); for (const g of S.gens) { net(g); delete g.rep; } garde('auberge'); for (const c in S.garde) if (c !== 'auberge' && !CLANS[c]) delete S.garde[c]; }
  return { SORTES, GESTE, LITS, repas, lit, kr, kl, reste, nourrit, qualite, repose, sac, nb, place, max, cuisine, choisit, utile, commence, pas, avance, croque, partage, grignote, garde, nbG, placeG, prix, prepare, prend, range, permis, matin, effet, effetLit, jours, net, reprend, soin };
})();
