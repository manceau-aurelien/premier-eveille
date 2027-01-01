'use strict';
/* PREMIER ÉVEILLÉ — relever quelqu'un (version 2.3, règle d'Aurélien du 01/01/2027) : trois secondes de geste, la touche maintenue. Puis, pour la même personne, dix secondes d'attente avant de pouvoir recommencer, quinze la fois d'après, vingt ensuite ; le compte repart de zéro à l'aube.
   Être touché n'interrompt rien : relever sous les coups est un choix. Lâcher la touche ou s'éloigner annule. La règle est la même pour Elias, pour l'ami et pour les vingt.
   Sur la personne à terre (g, ou S.j pour Elias) : rz, combien de fois aujourd'hui ; rzj, quel jour ; rzt, à quel moment du jour ; ra, où en est le geste ; rq, qui le fait ; rv, la dernière fois qu'on y a touché. rh, chez l'invité : où en est le geste, vu par l'hôte.
   L'heure du jour (S.h) sert d'horloge : elle avance aussi pendant que le camp vit sans Elias, la nuit. */
const Resu = (() => {
  const G = { geste: 3, base: 10, plus: 5, pres: 2.7 }, h = () => S.h * JOUR.duree;
  const rang = p => p && p.rzj === S.jour ? p.rz || 0 : 0, duree = p => { const n = rang(p); return n ? G.base + G.plus * (n - 1) : 0; };
  /* combien de secondes avant de pouvoir le relever encore */
  const attente = p => { const d = duree(p); return d ? borne(d - (h() - (p.rzt || 0)), 0, d) : 0; };
  const frais = p => Math.abs(h() - (p.rv ?? -99)) < .7, actif = p => p.ra > 0 && frais(p), lache = p => { if (p) { delete p.ra; delete p.rq; delete p.rv; } };
  /* quelqu'un se penche sur lui. Vrai quand c'est fait */
  function aide(p, qui, dt) { if (p.rq && p.rq !== qui && frais(p)) return false; if (attente(p) > 0) { p.ra = 0; p.rq = qui; p.rv = h(); return false; } if (p.rq !== qui || !frais(p)) p.ra = 0; p.rq = qui; p.rv = h(); p.ra = Math.min(G.geste, (p.ra || 0) + dt); return p.ra >= G.geste; }
  function compte(p) { p.rz = rang(p) + 1; p.rzj = S.jour; p.rzt = Math.round(h() * 100) / 100; lache(p); }
  /* de 0 à 1, pour le rond : le geste, et l'attente qui s'écoule */
  const avance = p => Math.max(actif(p) ? p.ra / G.geste : 0, p.rh || 0), patience = p => { const d = duree(p), a = attente(p); return a > 0 ? 1 - a / d : 1; };
  /* le geste d'un joueur : k, celui qu'il relève ; rend 0 (personne), 1 (il faut attendre), 2 (il le relève), 3 (c'est fait) */
  function geste(j, k, qui, dt) { const g = k && Camp.de(k); if (!g || !g.vivant || !(g.terre > 0) || g.lieu !== S.lieu || Math.hypot(g.x - j.x, g.z - j.z) > G.pres) return 0; return aide(g, qui, dt) ? 3 : attente(g) > 0 ? 1 : 2; }
  return { G, rang, duree, attente, aide, compte, lache, actif, avance, patience, geste };
})();
