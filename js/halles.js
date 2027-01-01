'use strict';
/* PREMIER ÉVEILLÉ — les Halles (version 2.5, demande d'Aurélien du 01/01/2027) : chaque clan bâtit la sienne, y cuisine, y dort, y garde ses repas. Et si sa politique est de ne laisser passer personne, quelqu'un surveille l'entrée.
   Un bâtiment S.bat = { t: 'halle', c: 'lance', x, z, niv, j }, nommé partout 'halle_lance'. La règle de l'entrée : S.clans.L[c].hal = 'tous' | 'allies' | 'clan'. Les portes elles-mêmes (gardes, passage, scènes) sont celles de clans.js. */
const Halles = (() => {
  const O = Clans.outils, { cl, joue, peine, rancune, moi, J, plait } = O, TOUS = Clans.TOUS, nom = c => 'halle_' + c, clan = t => t.startsWith('halle_') ? t.slice(6) : '', la = c => Ville.bat(nom(c)), hasard = Math.random, car = g => Camp.car(g);
  const REGLE = { lance: 'allies', ruche: 'tous', loups: 'clan', elias: 'tous', ami: 'tous' }, REGLES = ['tous', 'allies', 'clan'], regle = c => { const o = cl(c); return !o ? 'tous' : REGLES.includes(o.hal) ? o.hal : REGLE[c]; };
  const tous = () => S.bat.filter(b => b.t === 'halle' && b.c).map(b => nom(b.c)), assez = c => Clans.membres(c).length + (c === 'elias' && O.moiE() === 'elias' ? 1 : 0) > 2;
  const visible = c => Clans.on() && Ville.niv('auberge') > 0 && !!cl(c) && (!!la(c) || assez(c));
  /* la porte d'une Halle, vue comme les autres portes gardées (n : rien à verser) */
  const porte = t => { const c = clan(t); return c && la(c) && cl(c) && regle(c) !== 'tous' ? { c, m: regle(c), n: 0, h: 1 } : null; };
  /* la mienne : celle du clan avec qui je marche */
  const mienne = () => { const c = moi(); return c && visible(c) ? nom(c) : ''; };
  /* ---------- bâtir ---------- */
  /* au plus près des siens : là où le clan a son feu, sinon là où il y a de la place */
  function terrain(c) { const T = (S.terr || {}).c || {}, o = T[c], loin = (x, z) => Object.values(T).every(h => Math.abs(h.x - x) > 8.7 || Math.abs(h.z - z) > 7.8); if (o) for (let q = 8; q < 24; q += 1.5) for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, x = Math.round((o.x + Math.sin(a) * q) * 2) / 2, z = Math.round((o.z + Math.cos(a) * q) * 2) / 2; if (loin(x, z) && Sim.libreChantier('halle', x, z)) return [x, z]; } return Ville.terrain('halle'); }
  /* chaque matin : les siens cotisent selon leur cœur, le clan pose sa Halle dès qu'elle est payée, et l'on remplit le garde-manger */
  function matin() {
    if (!Clans.on()) return; for (const c of TOUS) {
      const t = nom(c); if (!visible(c) || cl(c).exil > S.jour) continue; if ((c === 'elias' || joue(c)) && !cl(c).hv) { cl(c).hv = S.jour; if (!la(c)) dit('halleR', { c }); } const L = Clans.membres(c).filter(g => !Duo.pilote(g)), e = Ville.etape(t); if (e && !Ville.pret(t)) { let n = 0; for (const g of L) { const libre = g.ess - 14 - Math.round(car(g).prud * 26), v = Math.floor(libre * (.1 + .22 * car(g).don) * (e.n > 1 ? .6 : 1)); if (v > 0) { const p = Ville.pousse(t, v); g.ess -= p; g.donne += p; n += p; } } if (n > 19) Camp.note('halleV', (Clans.chef(c) || L[0]).k, c, n); }
      if (Ville.pret(t) && !joue(c) && c !== 'elias') { const p = terrain(c); if (p) { Ville.pose(t, p[0], p[1], (Clans.chef(c) || L[0]).k); Camp.note('halleP', (Clans.chef(c) || L[0]).k, c); for (const h of S.gens) if (h.lieu === 'surface') Camp.degage(h); Camp.degage(S.j); } }
      if (la(c)) cuisine(c, L);
    }
  }
  /* les clans que personne ne joue tiennent leur réserve eux-mêmes ; chez un joueur, c'est le travail de l'intendant */
  function cuisine(c, L) { const t = nom(c), n = Ville.niv(t), ia = !joue(c) && c !== 'elias', K = Forme.SORTES.filter(k => PLATS[k].niv <= n).reverse(), but = Math.min(Forme.placeG(t), Math.ceil(L.length * (ia ? 1.6 : 1))), A = ia ? L : [Union.aRole(c, 'intendant')].filter(Boolean); for (const g of A) for (const k of K) { const p = Forme.prix(k, t), m = Math.min(but - Forme.nbG(t), Math.floor((g.ess - 10 - car(g).prud * 12) * (ia ? .3 : .6) / p)); if (m > 0) { Forme.garde(t)[k] += m; g.ess -= m * p; } } }
  /* ceux qui partent en chasse prennent de quoi tenir, quand il en reste pour les autres */
  function emporte(g) { const c = g.clan, t = c && nom(c); if (!t || !la(c) || Forme.nb(g) > 1) return; const r = Forme.garde(t); if (Forme.nbG(t) <= Clans.membres(c).length) return; const k = Forme.SORTES.find(k => r[k]); if (k) { r[k]--; Forme.sac(g)[k]++; } }
  /* ---------- servir, et se servir ---------- */
  /* quelqu'un remplit la réserve des siens : ça se sait */
  function merci(p, q) { const c = p === S.j ? moi() : p.clan; if (!c) return; for (const g of Clans.membres(c)) if (g !== p) { if (p === S.j && !Duo.invite) plait(g, Math.min(.03, q / 1500)); else if (p !== S.j) Camp.lie(p, g, Math.min(.03, q / 1500)); } }
  /* un étranger s'assoit à la table d'un autre clan, quand on l'y laisse : ce qu'il paie va à la Halle */
  function paie(c, n) { Ville.pousse(nom(c), n); rancune(c, 0); }
  /* prendre dans un garde-manger qui n'est pas le sien. L'Essence ne se vole pas ; une soupe, si. On est vu s'il y a quelqu'un du clan assez près */
  function chaparde(p, c, k) { const t = nom(c), r = Forme.garde(t); if (!r[k] || Forme.nb(p) >= Math.max(1, Forme.place(p))) return null; r[k]--; Forme.sac(p)[k]++; const vus = Clans.membres(c).filter(g => g.lieu === 'surface' && !g.dort && g.vivant && Math.hypot(g.x - p.x, g.z - p.z) < 11), m = moi(); if (vus.length) { for (const g of Clans.membres(c)) { if (m) peine(g, m, -.07); plait(g, vus.includes(g) ? -.08 : -.03); } if (m) { rancune(m, 7); Union.acte(m, vus[0], 'vol'); } Guerre.tort(Guerre.acteur(), 'vol', c); Camp.note('vole', vus[0].k, c); } else S.clans.vole = (S.clans.vole || 0) + 1; return { vu: vus.length ? vus[0].k : '' }; }
  /* ---------- la règle de l'entrée ---------- */
  function change(c, v) { const o = cl(c); if (!o || !REGLES.includes(v)) return false; const av = regle(c); o.hal = v; if (v === 'tous') for (const g of Clans.gardes(nom(c))) Vivre.finit(g); else if (v === 'clan' && av !== 'clan') for (const a of TOUS) if (a !== c && Union.allies(a, c)) for (const g of Clans.membres(a)) peine(g, c, -.05); return true; }
  const DIRE = { tous: 'Ouverte à tout le camp', allies: 'Les nôtres et nos alliés', clan: 'Les nôtres, et personne d’autre' };
  return { nom, clan, la, tous, regle, REGLES, DIRE, visible, porte, mienne, terrain, matin, emporte, merci, paie, chaparde, change };
})();
