'use strict';
/* PREMIER ÉVEILLÉ — à deux (version 2.0, demandé par Aurélien le 27/12/2026 ; la vie au camp : version 2.1, js/ami.js ; chacun son étage : version 2.2, « chacun fait sa vie »). Un ami entre dans la partie et joue l'une des vingt personnes du camp.
   Chez l'hôte (Elias), le monde tourne comme d'habitude et ses règles font foi. La personne jouée n'est plus conduite par vies.js, mais par ce que l'invité envoie.
   Chez l'invité, cette personne prend la place de S.j : les mêmes gestes, pouvoirs et esquives qu'Elias (Sim.elias). Elias y devient quelqu'un comme les autres (clé « elias »). Rien d'autre n'y est calculé : bêtes, gens et heures viennent de l'hôte.
   Qui décide quoi : l'invité, de sa place, de sa vie et de ses coups ; l'hôte, de tout le reste. Un coup de bête part donc chez l'invité, qui l'encaisse ou l'esquive selon ce qu'il voit.
   Rien n'est dessiné ni envoyé ici : salon.js branche Duo.sort sur le réseau, outils/essai-duo.js branche deux moteurs l'un sur l'autre. */
const Duo = (() => {
  const V = '2.2', TAUX = 1 / 15, ENVOI = 1 / 20, E = { role: '', qui: '', sort: null, vie: 0, fige: () => JSON.stringify(S), lit: t => JSON.parse(t), pret: null, fin: null };
  const nb = (v, a = -1e5, b = 1e5) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : 0, r2 = v => Math.round(v * 100) / 100, mot = v => typeof v === 'string' && /^\w{0,40}$/.test(v) ? v : '', dis = m => { if (E.sort) E.sort(m); };
  let H = null, G = null;   // H : ce que sait l'hôte de son invité ; G : ce que l'invité a reçu

  /* ---------- ce qu'on se passe : seulement ce qui a changé ---------- */
  /* le réseau ne porte que des nombres, des noms simples, et quelques objets connus, mis à plat */
  const TAIT = new Set(['hx', 'hz', 'al2', 'cht', 'chx', 'chz', 'ci', 'clic', 'bl', 'px', 'pz', 'da', 'va', 'rso', 'br', 'neuf', 'mordu', 'nc3', 'vu', 'zo', 'gar']), PLATS_ = new Set(['ba', 'tient', 'ge', 'sceau', 'reg']);
  function plat(o, tait) { const q = {}; for (const k in o) { if (tait && tait.has(k)) continue; const v = o[k]; if (typeof v === 'number') { if (Number.isFinite(v)) q[k] = r2(v); } else if (typeof v === 'boolean') q[k] = v ? 1 : 0; else if (typeof v === 'string') { if (v.length < 220) q[k] = v; } else if (v && PLATS_.has(k)) { const p = {}; for (const c in v) if (typeof v[c] === 'number' && Number.isFinite(v[c])) p[c] = r2(v[c]); else if (typeof v[c] === 'string' && v[c].length < 41) p[c] = v[c]; q[k] = JSON.stringify(p); } } return q; }
  /* av : ce qui a déjà été envoyé (mis à jour) ; rend les champs nouveaux ou changés, null pour ceux qui ont disparu */
  function ecartDe(av, q) { let d = null; for (const k in q) if (av[k] !== q[k]) { (d = d || {})[k] = q[k]; av[k] = q[k]; } for (const k in av) if (!(k in q)) { (d = d || {})[k] = null; delete av[k]; } return d; }

  /* ==================== chez l'hôte ==================== */
  const neuf = n => ({ n, t: 0, tl: 9, vu: null, ev: [], m: new Map(), tm: new Map(), g: new Map(), e: {}, z: new Map(), f: new Map(), p: new WeakSet(), num: 1, eq: '', bat: '', ids: null, na: 0, ne: 0, etat: '', sien: 0, cri: 0, camp: '', cons: '', veut: null, al: 1, file: 1, la_: [] });
  function ouvre(sort) { ferme(); E.role = 'hote'; E.sort = sort; H = neuf(1); }
  const pilote = g => E.role === 'hote' && E.qui !== '' && !!g && g.k === E.qui, lui = () => E.role === 'hote' && E.qui ? Camp.de(E.qui) : null;
  /* ---------- chacun son étage (2.2) ----------
     Le moteur ne connaît qu'un lieu à la fois : S.lieu, M.L, et S.j qui s'y trouve. Quand l'ami est à un autre étage qu'Elias, son étage tourne à part, juste après celui d'Elias (ailleurs) : le temps de ce calcul, ces trois noms désignent l'étage de l'ami, et S.j n'est plus qu'une ombre posée à sa place, sans vie, que rien ne vise. C'est l'ami, lui, que les bêtes voient (il est dans M.allies).
     M.ail : ce qu'on a mis de côté ({ j : le vrai Elias, lieu }). Tant qu'il est là, Elias n'est pas ici : rien ne doit lui être dit, demandé ni donné. Ce qui se raconte pendant ce temps part chez l'ami ; Elias n'apprend que ce qui le regarde (POUR_ELIAS). */
  const loin = () => { const g = lui(); return g && g.vivant && g.lieu !== (M.ail ? M.ail.lieu : S.lieu) ? g : null; }, B = { flux: 0, actifs: 0, proj: [], duel: 0, lent: 1, allies: [] }, MIS = ['L', 'proj', 'flux', 'actifs', 'duel', 'lent', 'terre', 'fin', 'cons', 'rival', 'fantome', 'ful', 'ecorce', 'allies', 'marque'];
  const NEUF = () => ({ flux: 0, actifs: 0, proj: [], duel: 0, lent: 1, allies: [] });   /* il vient de changer d'étage */
  const ombre = g => ({ x: g.x, z: g.z, a: g.a || 0, v: g.v || 0, pv: 0, iv: 9, mvx: 0, mvz: 0, doux: g.doux || 0, on: g.on || 0, esq: 0, att: null, but: null, tient: null, et: 0, st: { ...(g.st || Camp.stat(g)), marge: .1 }, pts: g.pts, niv: g.niv, comp: null, ess: 0, gagne: 0, arme: 'mains', armes: ['mains'], armure: '', onguents: 9, potions: 9, clan: g.clan || '', soins: [] });
  const POUR_ELIAS = new Set(['nouv', 'veut', 'amiVa', 'amiRamene', 'campBouge', 'bati', 'demonte', 'rebati', 'revele', 'feuC', 'palis', 'ranime', 'destin']);
  function chezLui(f) {
    const g = loin(); if (!g || M.ail) return f(g); const av = EV.splice(0), ici = {}, j = S.j, lieu = S.lieu; for (const k of MIS) ici[k] = M[k]; M.ail = { j, lieu }; S.lieu = g.lieu; S.j = ombre(g); Object.assign(M, B, { L: M.lieux[g.lieu], terre: null, fin: 0, cons: null, rival: null, fantome: 1, ful: false, ecorce: 0, marque: 0 });
    try { return f(g); } finally { for (const k in B) B[k] = M[k]; for (const k of MIS) M[k] = ici[k]; S.lieu = lieu; S.j = j; M.ail = null; const L = EV.splice(0); for (const e of av) EV.push(e); for (const e of L) { if (H) H.la_.push(e); if (POUR_ELIAS.has(e.t)) EV.push({ ...e, dit: 1 }); else if (e.t === 'tue' && e.nouv) EV.push({ t: 'savoirLoin', mt: e.mt }); else if (e.t === 'brasier' || e.t === 'bossMort') EV.push({ t: 'amiLoin', q: e.t, n: e.n || 0, k: g.k }); } }
  }
  /* un instant à l'étage de l'ami, quand ce n'est pas celui d'Elias (appelé par Sim.pas ; et par le jeu, quand une scène arrête le temps d'Elias) */
  function ailleurs(dt) { const g = loin(); if (!g || !H || H.etat || !M.lieux[g.lieu]) return; const f = () => chezLui(() => { const l = M.lent = M.fulA ? S.lieu === 'etage3' ? .62 : .42 : 1, q = dt * l; Sim.monstres(q); Camp.pasAmi(q); Ciel.pas(q); Os.pas(q); }); if (E.strict) return f(); try { f(); } catch (e) { /* ce qui casse chez l'ami ne doit pas arrêter Elias */ rate(e); } }
  /* cette personne vit en ce moment du côté de l'ami : on ne la fait pas vivre deux fois */
  const garde = h => { const g = loin(); return !!g && (h === g || h.lieu === g.lieu && Math.abs(h.x - g.x) < 27 && Math.abs(h.z - g.z) < 27); };
  /* l'ami est là, à moins de d pas : rien ne doit naître sous ses pieds */
  const tout_pres = (l, x, z, d) => { const g = lui(); return !!g && g.vivant && g.lieu === l && Math.hypot(g.x - x, g.z - z) < d; };
  /* quelqu'un d'autre regarde-t-il cet étage, en plus de celui qu'on est en train de calculer ? */
  const suivi = l => { if (M.ail) return M.ail.lieu === l; const g = loin(); return !!g && g.lieu === l; };
  /* celui qu'il faut compter avec Elias pour réveiller les bêtes : il est au même étage que lui, debout ou non */
  const ami = () => { const g = lui(); return g && g.vivant && g.lieu === S.lieu ? g : null; }, pres = (g, r = 27) => { const a = ami(); return !!a && g.lieu === S.lieu && Math.abs(g.x - a.x) < r && Math.abs(g.z - a.z) < r; };
  /* qui l'ami peut devenir */
  /* un blessé garde le lit : on ne le tire pas de là */
  const libres = () => S.gens.filter(g => g.vivant && !(g.terre > 0) && !g.blesse), choix = () => libres().map(g => ({ k: g.k, niv: g.niv, pts: Camp.pts(g), arme: Camp.arme(g).n, armure: g.armure || '', conf: g.conf, comp: g.comp || '', ess: g.ess, lieu: g.lieu }));
  function place(g) { const j = S.j, L = M.L; g.lieu = S.lieu; for (let i = 0; i < 26; i++) { const a = j.a + Math.PI + i * .7, d = 1.3 + i * .06, x = j.x + Math.sin(a) * d, z = j.z + Math.cos(a) * d; if (L.d(x, z) > .4 && L.libre(j.x, j.z, x, z, .1)) { g.x = x; g.z = z; g.a = j.a; return; } } g.x = j.x; g.z = j.z; g.a = j.a; }
  /* il laisse ce qu'il faisait */
  function suivre(g) { Vivre.finit(g, 0); Camp.quitte(g); const R = Camp.r(g); Object.assign(R, { oc: null, ch: null, cible: 0, hl: 0, dit: null, ord: null, ful: 0, inv: 0 }); Object.assign(g, { grp: 'elias', suit: 1, dm: '', dort: 0, blesse: 0, etat: g.lieu === 'surface' ? 'camp' : 'chasse', charge: 0, tient: null, pose: '', gt: 0, esq: 0, ge: null }); }
  /* re : la liaison s'était coupée, il redevient la même personne. Elle a continué sa vie : il la reprend où elle est */
  function prend(k, re) {
    const g = Camp.de(k); if (E.role !== 'hote' || !g || !g.vivant || g.terre > 0 || g.blesse) return false; if (E.qui && E.qui !== k) rend(); for (const h of S.gens) if (h !== g && h.grp === g.k) h.grp = '';
    suivre(g); if (!re || !sain(g)) place(g); E.qui = k; E.vie = 0; H = neuf(H.n + 1); g.st = Camp.stat(g); g.pv = Math.max(g.pv, Math.round(g.st.pvm * .6)); H.etat = 'entre'; dit('amiEntre', { k }); return true;
  }
  /* là où il est, peut-on se tenir debout ? */
  const sain = g => { const L = M.lieux[g.lieu]; return !!L && Number.isFinite(g.x) && Number.isFinite(g.z) && L.d(g.x, g.z) > .28; };
  /* il s'en va : sa personne reprend sa vie, à côté d'Elias, ou toute seule si elle est ailleurs */
  function rend() { const seule = !!loin(), g = lui(), k = E.qui; E.qui = ''; M.fulA = 0; if (!g) return; delete g.doux; delete g.iv; if (g.vivant && !(g.terre > 0)) { suivre(g); Camp.r(g).souf = 60; if (seule && g.lieu !== 'surface') g.etat = 'rentre'; } if (seule) { g.grp = ''; g.suit = 0; } g.st = Camp.stat(g); g.pv = Math.min(g.pv, g.st.pvm); if (H) H.vu = null; dit('amiPart', { k }); }

  /* un instant de la personne jouée : elle va où l'invité la mène */
  function vit(g, dt) {
    const R = Camp.r(g), T = H.vu; R.pres = true; R.hor = (R.hor || 0) + dt; g.st = Camp.stat(g); g.mv = 0; g.gt = Math.max(0, (g.gt || 0) - dt); g.esq = Math.max(0, (g.esq || 0) - dt); if (g.ge && (g.ge.t += dt) > g.ge.d) g.ge = null; if (R.motT > 0) R.motT -= dt; if (R.cs > 0) R.cs -= dt; g.garde = 0; g.charge = 0;
    if (g.terre > 0) { g.v = 0; g.pose = ''; if ((g.terre -= dt) <= 0) perdu(g); return; }
    if (!M.ail && (H.la = (H.la || 0) + dt) > 150 && H.page !== S.jour) { H.page = S.jour; Carnet.fait('ami2', g.k); }   /* assez longtemps ensemble pour qu'Elias s'en aperçoive */
    if (!T || T.l !== S.lieu) { g.v = 0; return; } if (g.tient) { /* assis, couché, à l'exercice : il s'en va quand l'invité se lève */ if (!(T.f & 64) && S.joue - (H.assis || 0) > .4) Camp.quitte(g); else { const q = g.tient; g.x = q.x; g.z = q.z; g.a = q.a; g.v = 0; g.pose = ''; g.pv = Math.min(T.pv, g.st.pvm); if (q.k === 'poste') for (const h of S.gens) if (h.tient && h.tient.k === 'exo') h.eleve = 2; /* il enseigne : ils apprennent deux fois plus vite */ return; } } const dx = T.x - g.x, dz = T.z - g.z, d = Math.hypot(dx, dz), q = d > 4.5 ? 1 : Math.min(1, dt * 17); g.x += dx * q; g.z += dz * q; g.a += ecart(T.a, g.a) * Math.min(1, dt * 18); g.v = T.v; g.recule = T.f & 16 ? 1 : 0; g.doux = T.f & 1; g.pose = T.f & 2 ? 'bander' : ''; g.obsi = T.f & 8 ? 1 : 0; g.pv = Math.min(T.pv, g.st.pvm);
    if (S.lieu === 'donjon') Destins.plusBas(g); else if (S.lieu === 'etage2') { Ciel.bruit(g, g.v, dt, { doux: g.doux, esq: g.esq > 0, coup: g.gt > .1 }); if (!g.ciel) { g.ciel = S.jour; Camp.note('ciel', g.k); } }
  }
  /* une bête le touche : c'est chez lui que ça se joue. L'esquive juste, l'armure, l'écorce, tout y est */
  function touche(g, q, m, o = {}) { if (g.terre > 0) return false; dis({ t: 'recu', q: r2(q), i: m && m.id || 0, b: m ? m.t : '', x: m ? r2(m.x) : r2(g.x), z: m ? r2(m.z) : r2(g.z), a: m ? r2(m.a || 0) : 0, k: mot(o.k), s: o.saigne || 0, e: o.er === undefined ? -1 : o.er }); return true; }
  /* quelqu'un du camp l'a soigné : sa vie est chez lui */
  const soigne = (v, g) => dis({ t: 'soin', v: r2(v), k: g.k });
  const pousse = (g, x, z) => dis({ t: 'pousse', x: r2(x), z: r2(z) });
  function tombe(g, par) { if (g.terre > 0) return; g.pv = 0; g.terre = 80; g.dm = ''; g.trauma = Math.min(1, g.trauma + .28); Camp.r(g).parQui = par; Camp.note('tombe', g.k, par); dit('tombe', { k: g.k, x: g.x, z: g.z }); }
  /* quelqu'un l'a relevé (vies.js) */
  function releve(g, par) { g.etat = g.lieu === 'surface' ? 'camp' : 'chasse'; g.grp = 'elias'; g.suit = 1; dis({ t: 'debout', pv: g.pv, k: par || 'elias' }); }
  /* personne n'est venu à temps (ou il ne veut plus attendre). Loi du récit : il se réveille au camp, presque sans vie, sans l'Essence gagnée depuis l'aube ; il reste la même personne. La même règle vaut pour Elias tant qu'un ami est là (jeu.js, ramene) : la mort de l'un ne fait pas recommencer la journée de l'autre. Loi du livre : c'est fini, l'ami choisit quelqu'un d'autre */
  const perte = p => Math.max(0, Math.min(p.ess, p.gagne - (p.hier ?? p.gagne)));
  function perdu(g) { const k = g.k; if (S.loi !== 'livre') { const n = perte(g), pvm = Camp.stat(g).pvm; Camp.perdu(g); g.blesse = 0; g.ess -= n; g.pv = Math.round(pvm * .2); suivre(g); g.lieu = 'surface'; if (!sain(g)) sort_(g); H.vu = null; H.n++; H.etat = 'ramene'; dit('amiRamene', { k, n }); return; } E.qui = ''; M.fulA = 0; H.vu = null; delete g.doux; Camp.perdu(g); dis({ t: 'perdu', k, m: g.vivant ? 0 : 1 }); dit('amiPart', { k, perdu: 1 }); }
  /* quand Elias tombe : l'ami, s'il est debout, a le temps de venir, même d'un autre étage */
  const secours = () => { const g = lui(); return g && g.vivant && !(g.terre > 0) ? g.k : ''; }, DELAI = () => loin() ? 75 : 40;
  /* une nuit a passé, ou l'histoire est revenue en arrière : il reste où il est. Seule exception, le labyrinthe qui change sous ses pieds : il se retrouve à l'entrée, comme Elias */
  function reprise(raison) { if (E.role !== 'hote' || !E.qui) return; const g = lui(); if (!g || !g.vivant) { const k = E.qui; E.qui = ''; dis({ t: 'perdu', k, m: 1 }); return; } suivre(g); g.terre = 0; if (!M.lieux[g.lieu]) place(g); else if (g.lieu === 'etage3' && H.cy !== undefined && H.cy !== S.os.cy) { g.x = Os.ENTREE.x + 1; g.z = Os.ENTREE.z; g.a = Math.PI; } if (!sain(g)) { if (g.lieu === S.lieu) place(g); else sort_(g); } g.st = Camp.stat(g); g.pv = Math.max(g.pv, Math.round(g.st.pvm * .5)); H.vu = null; H.n++; H.etat = raison; }
  /* pris dans un mur : on le pousse jusqu'à l'air libre */
  function sort_(g) { const L = M.lieux[g.lieu]; for (let i = 0; i < 80 && L.d(g.x, g.z) < .4; i++) { const [x, z] = L.grad(g.x, g.z); g.x += x * .2; g.z += z * .2; } }
  /* la partie entière lui est renvoyée : il vient de changer d'étage */
  const passage = () => { if (E.role === 'hote' && E.qui) { H.n++; H.vu = null; H.etat = 'passage'; } };
  /* les passages, les mêmes que ceux d'Elias : d'où, vers où, à quelle condition, et où l'on arrive. Un étage qu'Elias n'a pas découvert reste fermé : la première fois est à lui */
  const pres_ = (g, x, z, d) => Math.hypot(g.x - x, g.z - z) < d, NON = 'non', PASSE = {
    surface: { donjon: g => pres_(g, 0, Carte.GOUFFRE.z - 2, 7) && [0, 3.2, Math.PI], etage2: g => S.etage2 > 1 && !S.mo.some(m => m.surf) && pres_(g, 0, 0, 7) && [Ciel.STELE.x, Ciel.STELE.z + 7.2, 0], etage3: g => S.etage3 > 1 && !S.mo.some(m => m.surf) && pres_(g, 0, 0, 7) && [Os.STELE.x - .9, Os.STELE.z + 1.4, Math.PI] },
    donjon: { surface: g => g.z > 1 && [0, Carte.GOUFFRE.z + 1.4, 0], etage2: g => S.etage2 > 0 && pres_(g, Carte.LIEUX.voile2.x, Carte.LIEUX.voile2.z, 7) && [0, 3, Math.PI] },
    etage2: { donjon: g => g.z > 1 && [Carte.LIEUX.voile2.x, Carte.LIEUX.voile2.z + 1.6, 0], surface: g => S.etage2 > 1 && pres_(g, Ciel.STELE.x, Ciel.STELE.z, 13) && [0, 1.9, 0], etage3: g => S.etage3 > 0 && fond(g) && pres_(g, Ciel.SOLEIL.x, Ciel.SOLEIL.z, 9) && [Os.ENTREE.x, Os.ENTREE.z + 1.5, Math.PI] },
    etage3: { etage2: g => g.z > 2 && [Ciel.SOLEIL.x, Ciel.SOLEIL.z + 6, 0], surface: g => S.etage3 > 1 && pres_(g, Os.STELE.x, Os.STELE.z, 5) && [0, 1.9, 0] } };
  /* une fois un reflet vaincu, ce jour-là, le soleil n'a plus de fond : ni pour l'un, ni pour l'autre */
  const fond = g => (S.refl === S.jour || g.refl === S.jour) && !S.mo.some(m => m.t === 'reflet');
  function va(g, l) {
    const F = Object.hasOwn(PASSE, g.lieu) && Object.hasOwn(PASSE[g.lieu], l) ? PASSE[g.lieu][l] : null, p = F && !(g.terre > 0) && F(g); if (!p) { dis({ t: NON, l }); return false; } const l0 = g.lieu; Camp.quitte(g); [g.x, g.z, g.a] = p; g.lieu = l; g.etat = l === 'surface' ? 'camp' : 'chasse'; Object.assign(Camp.r(g), { ch: null, cible: 0 });
    for (let i = 0; i < 12 && M.lieux[l].d(g.x, g.z) < .4; i++) { const [x, z] = M.lieux[l].grad(g.x, g.z); g.x += x * .2; g.z += z * .2; } if (l !== 'surface' && l0 === 'surface') g.sorties = (g.sorties || 0) + 1; if (l === 'etage2') g.on = 0; dit('amiVa', { k: g.k, l, x: g.x, z: g.z, la: l === (M.ail ? M.ail.lieu : S.lieu) ? 1 : 0 }); passage(); return true;
  }

  /* ce que l'ami voit d'Elias : une personne de plus */
  const RANG = k => { const A = ARMES[k]; if (!A || k === 'mains') return 0; if (A.pan) return 5; const q = (S.j.q || {})[k] || 0; return q > 2 ? 4 : q > 1 ? 3 : k === 'poignard_r' ? 1 : 2; };
  function elias() { const j = S.j, p = j.pts, bas = M.terre || M.fin; return { lieu: S.lieu, x: r2(j.x), z: r2(j.z), a: r2(j.a), v: r2(Math.min(9, j.v || 0)), gt: j.att ? r2((1 - Math.min(1, j.att.t / j.att.c)) * .4) : j.tir > 0 ? r2(j.tir) : 0, nc: j.nco || 0, esq: r2(Math.max(0, j.esq || 0)), recule: j.v > .5 && Math.abs(ecart(angle(j.mvx, j.mvz), j.a)) > 1.9 ? 1 : 0, pose: bas ? '' : j.canal > 0 ? 'bander' : '', terre: M.terre ? r2(M.terre.t) : M.fin ? .1 : 0, pv: r2(Math.max(0, j.pv)), arme: RANG(j.arme), outil: mot(j.arme), pan: Sim.panoplie('heron') ? 'heron' : Sim.panoplie('raie') ? 'raie' : Sim.panoplie('etoile') ? 'etoile' : ARMES[j.arme].pan || '', armure: j.armure || '', niv: j.niv, clan: j.clan || '', obsi: M.ecorce > 0 ? 1 : 0, dort: j.et ? 1 : 0, pf: p.f, pa: p.a, pr: p.r, pd: p.d, ess: j.ess, faim: j.faim ? 1 : 0, ong: j.onguents || 0, ...(j.tient ? { tient: JSON.stringify({ k: j.tient.k, s: j.tient.s, a: r2(j.tient.a), y: r2(j.tient.y || 0), x: r2(j.tient.x), z: r2(j.tient.z), ax: r2(j.tient.ax), az: r2(j.tient.az), t: j.tient.b.t }) } : {}) }; }
  const VITE = ['x', 'z', 'a', 'v', 'gt', 'nc', 'esq', 'garde', 'recule', 'charge', 'pose', 'obsi', 'terre', 'pv', 'tient', 'ge', 'sceau', 'dort', 'lieu', 'etat', 'grp', 'suit'], LENT = ['arme', 'pan', 'armure', 'niv', 'clan', 'abri', 'faim', 'vivant', 'blesse', 'jet', 'comp', 'ess'];
  function personne(g, tout) { const o = {}, R = Camp.r(g); for (const k of VITE) if (g[k] !== undefined && g[k] !== null) o[k] = g[k]; if (tout) { for (const k of LENT) if (g[k] !== undefined) o[k] = g[k]; for (const s of 'fard') o['p' + s] = g.pts[s]; } if (R.motT > 0) { o.mot = R.mot; o.motT = Math.ceil(R.motT * 2) / 2; } if (R.cs > 0) o.cs = Math.ceil(R.cs * 2) / 2; if (R.regT > 0 && R.reg) { o.reg = R.reg; o.regT = Math.ceil(R.regT); } return plat(o); }

  /* ---------- ce qui se passe, raconté du point de vue de l'ami ---------- */
  const TELS = new Set(('tue yeux arme bond chute splash scarabee clic gratte fonce cabre ecrase assomme impact compAllie rateAllie soinAllie tombe lueurLoin rumeur mortAllie toucheAllie coupAllie pointAllie niveauAllie essenceAllie nouv onde3 ' +
    'ploc ronde sternes heron raie cherche perdu pique jaillit posee plonge coude bec plante aileH balaie genou souleve saute retombe echoue fouet file sombre cueille reflet leve2 armeR coupR esquiveR fulR sortA plongeA nuit2 ' +
    'releve3 arme3 coup3 garde3 rompu priere ranime3 fleche follet impact3 boss mue saut3 pluie3 fonce3 pilier appel3 brasier porte3 close donAllie').split(' ')), SIENS = new Set(['coup', 'rompu', 'garde3', 'coupAllie', 'rateAllie']), DE_LUI = new Set(['toucheAllie', 'coupAllie', 'pointAllie', 'niveauAllie', 'compAllie', 'tombe', 'donAllie']);
  const POUV = { breche: 1, foulee: 1, oeil: 1, ecorce: 1, rempart: 1 };
  /* Elias est à un autre étage : l'ami n'entend plus que ce qui concerne tout le camp, et ce qui arrive à Elias lui-même */
  const DE_LOIN = { nouv: e => e, aTerre: () => ({ t: 'eliasLoin', q: 'terre', l: S.lieu }), releveE: () => ({ t: 'eliasLoin', q: 'debout', l: S.lieu }), passage: e => ({ t: 'eliasLoin', q: 'va', l: e.l }), bossMort: () => ({ t: 'eliasLoin', q: 'boss', l: S.lieu }), brasier: e => ({ t: 'eliasLoin', q: 'brasier', l: S.lieu, n: e.n }) };
  function traduit(e) {
    const k = E.qui, j = S.j; if (e.sien && SIENS.has(e.t)) return null; if (e.loin) return Object.hasOwn(DE_LOIN, e.t) ? DE_LOIN[e.t](e) : null;
    switch (e.t) {
      case 'coup': return e.perso === k ? null : { ...e, perso: e.perso || 'elias' };
      case 'touche': return { t: 'toucheAllie', k: 'elias', x: e.x, z: e.z, q: e.q };
      case 'point': return { t: 'pointAllie', k: 'elias', s: e.s, n: e.n }; case 'niveau': return { t: 'niveauAllie', k: 'elias', n: e.n };
      case 'essence': return { t: 'essenceAllie', k: 'elias', n: e.n, x: e.x, z: e.z }; case 'soin': return { t: 'soinAllie', x: j.x, z: j.z };
      case 'elan': return { t: 'coupAllie', k: 'elias' }; case 'aTerre': case 'mort': return { t: 'tombe', k: 'elias', x: e.x, z: e.z }; case 'releveE': return { t: 'leveE', x: e.x, z: e.z };
      case 'essenceAllie': return e.k === k ? { t: 'essence', n: e.n, x: e.x, z: e.z } : e; case 'tue': return { ...e, perso: e.perso === k ? 0 : e.perso || 'elias' };
      case 'passage': return { t: 'eliasLoin', q: 'vient', l: e.l }; case 'bossMort': return { t: 'finDuo', x: e.x, z: e.z }; case 'ordre': return null; case 'verse': return { t: 'donAllie', k: 'elias', ou: e.ou, n: e.n };
    }
    if (POUV[e.t]) return { t: 'compAllie', k: 'elias', c: e.t, x: e.x, z: e.z, a: e.a || 0 }; if (!TELS.has(e.t) || DE_LUI.has(e.t) && e.k === k) return null; return e;
  }
  /* appelé par le jeu juste avant qu'il ne montre ces événements chez l'hôte */
  function capte(L) { if (E.role !== 'hote' || !E.qui) return; const siens = H.la_; H.la_ = []; if (H.etat) return; const l = loin() ? 1 : 0; for (const e of L) if (!e.dit) verse_(l ? { ...e, loin: 1 } : e); for (const e of siens) verse_(e); if (H.ev.length > 160) H.ev.splice(0, H.ev.length - 160); }
  function verse_(e) { const q = traduit(e); if (!q) return; if (q.t === 'nouv') { H.ev.push({ t: 'nouv', e: q.e.map(v => typeof v === 'number' ? r2(v) : mot(v)) }); return; } const o = {}; for (const c in q) { const v = q[c]; if (typeof v === 'number' && Number.isFinite(v)) o[c] = r2(v); else if (typeof v === 'string') o[c] = v; else if (typeof v === 'boolean') o[c] = v ? 1 : 0; } H.ev.push(o); }

  /* ---------- quinze fois par seconde, ce qui l'entoure ---------- */
  function envoieEtat() { const g = lui(), r = H.etat; H = Object.assign(neuf(H.n), { na: H.na, ne: H.ne, la: H.la, page: H.page, veut: H.veut, cy: S.os ? S.os.cy : undefined }); H.ids = new Set(S.mo.map(m => m.id)); H.bat = plan(); dis({ t: 'etat', n: H.n, k: E.qui, r, l: g.lieu, x: r2(g.x), z: r2(g.z), a: r2(g.a || 0), s: E.fige() }); }
  const plan = () => S.bat.map(b => [b.t, r2(b.x), r2(b.z), b.niv, b.por ? 1 : 0].join()).join(';');
  function hote(dt) {
    if (E.role !== 'hote' || !E.qui) return; const g = lui(); if (!g) return; if (H.etat) { envoieEtat(); return; } H.t += dt; H.tl += dt; if (H.t < TAUX) return; const A = loin() ? { ...B, l: g.lieu } : { lent: M.lent || 1, actifs: M.actifs || 0, proj: M.proj, l: S.lieu }; H.t = Math.min(H.t - TAUX, TAUX); const lent = H.tl > 1; if (lent) H.tl = 0;
    const o = { t: 'vue', n: H.n, j: r2(S.joue), h: Math.round(S.h * 1e4) / 1e4, l: r2(A.lent), a: A.actifs }, e = ecartDe(H.e, elias()); if (e) o.e = e;
    { const L = []; for (const h of S.gens) { if (h === g) continue; const la = h.lieu === g.lieu && Math.abs(h.x - g.x) < 36 && Math.abs(h.z - g.z) < 36; if (!la && !lent) continue; let av = H.g.get(h.k); if (!av) H.g.set(h.k, av = {}); const d = ecartPartiel(av, personne(h, lent)); if (d) L.push([h.k, d]); } if (L.length) o.g = L; }
    { const L = [], X = [], vus = new Set(), mien = new Set(); for (const m of S.mo) { if (Sim.lieuDe(m) !== g.lieu || Math.abs(m.x - g.x) > 33 || Math.abs(m.z - g.z) > 34) continue; vus.add(m.id); let av = H.m.get(m.id); if (!av) { H.m.set(m.id, av = {}); mien.add(m.id); } const q = plat(m, TAIT); if (q.v !== undefined) q.v = Math.round(q.v * 5) / 5; if (q.tm !== undefined) { /* un compte à rebours s'écoule aussi chez l'invité : on ne l'envoie que s'il a sauté */ const T = av.tm !== undefined && H.tm.get(m.id), pr = T ? T[0] - (S.joue - T[1]) * A.lent : NaN; if (Math.abs(q.tm - pr) < .07) q.tm = av.tm; else H.tm.set(m.id, [q.tm, S.joue]); } if (m.zq) { const z = H.z.get(m.zq); if (z) q.zq = z; } const d = ecartDe(av, q); if (d) L.push([m.id, d]); } if (lent || !H.ids) { const ici = new Set(S.mo.map(m => m.id)); for (const id of H.ids || []) if (!ici.has(id)) { X.push(id); H.m.delete(id); } H.ids = ici; } else for (const id of H.m.keys()) if (!vus.has(id) && !S.mo.some(m => m.id === id)) { X.push(id); H.m.delete(id); H.ids.delete(id); } for (const id of mien) H.ids.add(id); if (L.length) o.m = L; if (X.length) o.x = X; }
    if (g.lieu === 'etage3') { const Zn = [], Zx = [], la = new Set(Os.Z), F = []; for (const q of Os.Z) if (!H.z.has(q)) { const i = H.num++; H.z.set(q, i); Zn.push([i, plat(q)]); } for (const [q, i] of H.z) if (!la.has(q)) { Zx.push(i); H.z.delete(q); } for (const f of Os.F) { let i = H.f.get(f); if (!i) H.f.set(f, i = H.num++); F.push([i, f.k, r2(f.x), r2(f.z), r2(f.a), f.v, f.gros ? 1 : 0]); } if (Zn.length) o.z = Zn; if (Zx.length) o.zx = Zx; if (F.length || H.fl) o.f = F; H.fl = F.length; }
    { const P = []; for (const p of A.proj) if (!H.p.has(p) && !p.ami) { H.p.add(p); if (p.k !== 'oeil') P.push([mot(p.k), r2(p.x), r2(p.z), r2(p.vx), r2(p.vz), r2(p.max || 9)]); } if (P.length) o.p = P; B.proj = []; }
    if (lent) { const q = S.quota; o.q = [S.jour, q.verse, q.requis, q.fin, S.etage2 || 0, S.etage3 || 0]; if (S.os) o.os = { fe: S.os.fe.map(v => v ? 1 : 0), mort: S.os.bo.mort ? 1 : 0 }; const b = plan(); if (b !== H.bat) { H.bat = b; o.bat = JSON.parse(JSON.stringify(S.bat, (k, v) => ['et', 'por', 'vers', 'pq'].includes(k) ? undefined : v)); } const eq = JSON.stringify([g.arme, g.pan || '', g.armure || '', g.jet || '', g.fg || 0, g.ong || 0, g.ess, g.faim || 0, g.clan || '', g.abri || 0, g.po || 0, g.ps || 0, S.etage3 > 0 && fond(g) ? 1 : 0]); { const c = JSON.stringify(Ami.camp(g)); if (c !== H.camp) { H.camp = c; o.c = JSON.parse(c); } } if (eq !== H.eq) { H.eq = eq; o.eq = JSON.parse(eq); } }
    { const c = S.lieu === 'surface' && g.lieu === 'surface' && M.cons ? JSON.stringify(Ami.conseil(M.cons)) : ''; if (c !== H.cons) { H.cons = c; o.co = c ? [r2(M.cons.t), ...JSON.parse(c)] : 0; } } if (H.file !== H.al) { H.al = H.file; o.al = H.al; }
    if (H.ev.length) { o.ev = H.ev; H.ev = []; } dis(o);
  }
  /* pour les gens, un envoi rapide ne contient pas les champs lents : ils n'ont pas disparu pour autant */
  const LENTS = new Set([...LENT, 'pf', 'pa', 'pr', 'pd']); function ecartPartiel(av, q) { let d = null; for (const k in q) if (av[k] !== q[k]) { (d = d || {})[k] = q[k]; av[k] = q[k]; } for (const k in av) if (!(k in q) && !LENTS.has(k)) { (d = d || {})[k] = null; delete av[k]; } return d; }

  /* ---------- ce que l'invité envoie, contrôlé avant de servir ---------- */
  function chezHote(m) {
    if (m.t === 'choix') { const k = mot(m.k); if (!prend(k, m.re ? 1 : 0)) dis({ t: 'pris', L: choix() }); return; } if (m.t === 'liste') { dis({ t: 'salon', v: V, jour: S.jour, L: choix() }); return; } const g = lui(); if (!g) return; if (m.t === 'va') { if (m.n === H.n && !H.etat && chezLui(() => va(g, mot(m.l)))) Object.assign(B, NEUF()); return; } chezLui(() => fais(g, m));
  }
  /* le reste se passe là où il est */
  function fais(g, m) {
    if (m.t === 'moi') { if (m.n !== H.n || H.etat) return; const T = { l: g.lieu, x: nb(m.x), z: nb(m.z), a: nb(m.a, -50, 50), v: nb(m.v, 0, 24), pv: nb(m.pv, 0, 5e3), f: nb(m.f, 0, 255) | 0 }; if (M.L.d(T.x, T.z) < -.4) return; E.vie = Math.round(nb(m.m, 50, 5e3)); if (m.na !== H.na) { H.na = m.na; g.gt = .4; dit('coupAllie', { k: g.k }); } if (m.ne !== H.ne) { H.ne = m.ne; g.esq = .27; } H.vu = T; M.fulA = T.f & 32 ? 1 : 0; return; }
    if (m.t === 'coups') { if (m.n === H.n && !(g.terre > 0) && Array.isArray(m.L)) for (const c of m.L.slice(0, 40)) if (Array.isArray(c)) coup(g, c); return; }
    if (m.t === 'jet') { if (m.n !== H.n) return; const p = { k: ['pierre', 'couteau', 'acier', 'eclat'].includes(m.k) ? m.k : 'couteau', vis: 1, ami: 1, x: nb(m.x), z: nb(m.z), y: 1.35, vx: nb(m.vx, -60, 60), vz: nb(m.vz, -60, 60), d: 0, max: nb(m.m, 1, 30), perce: 0 }; if (Math.hypot(p.x - g.x, p.z - g.z) < 6) { M.proj.push(p); g.gt = Math.max(g.gt || 0, .3); } return; }
    if (m.t === 'pouvoir') { if (POUVOIRS[m.k]) dit('compAllie', { k: g.k, c: m.k, x: g.x, z: g.z, a: nb(m.a) }); return; } if (m.t === 'son') { if (S.lieu === 'etage2') Ciel.son(nb(m.x), nb(m.z), nb(m.r, 0, 16)); return; }
    if (m.t === 'fait') { if (m.n !== H.n || H.etat) return; H.ev.push(Ami.fait(g, m)); if (m.q === 'place') H.assis = S.joue; H.t = H.tl = 9; return; }   /* ce qu'il fait au camp : la réponse part tout de suite, avec sa bourse */
    if (m.t === 'terre') { if (g.tient) Camp.quitte(g); tombe(g, mot(m.par)); return; } if (m.t === 'lache') { if (g.terre > 0) perdu(g); return; } if (m.t === 'bu') { const c = m.k === 'potion' ? 'po' : m.k === 'superieure' ? 'ps' : 'ong'; g[c] = Math.max(0, (g[c] || 0) - 1); return; } if (m.t === 'gain') { gain(g, m); return; }
    if (m.t === 'releve') { if (g.terre > 0) return; if (m.k === 'elias') { if (M.terre && Math.hypot(S.j.x - g.x, S.j.z - g.z) < 3.4) { g.sauveE = (g.sauveE || 0) + 1; const r0 = S.j.releve; Sim.debout(g); S.j.releve = r0; /* un ami relève autant de fois qu'il le faut */ Camp.note('sauveE', g.k); } return; } const h = Camp.de(mot(m.k)); if (h && h.terre > 0 && Math.hypot(h.x - g.x, h.z - g.z) < 3.4) Camp.releve(h.k, g); return; }
    if (m.t === 'brasier') { if (S.lieu !== 'etage3' || !Os.plan) return; const s = Os.plan.S5.find(s => s.i === m.i); if (s && !S.os.fe[s.i] && Math.hypot(s.x - g.x, s.z - g.z) < 4) Os.rallume(s); return; }
    if (m.t === 'cri') { if (ORDRES[m.o] && S.joue - H.cri > .4) { H.cri = S.joue; dit('cri', { k: g.k, o: m.o }); } }
  }
  /* un coup de l'ami : déjà calculé chez lui (force finale, point vital, ricochet). Ici, il compte */
  function coup(g, c) {
    const m = S.mo.find(q => q.id === c[0]); if (!m || m.pv <= 0 || !Sim.memeLieu(m) || Math.hypot(m.x - g.x, m.z - g.z) > 26) return; const f = nb(c[3], 0, 63) | 0, so = nb(c[8], 0, 3.2), n0 = EV.length; if (so > 0 && m.t !== 'boss' && so > (m.sonne || 0) && m.pl !== 1) { m.sonne = so; if (m.et !== 'bond' && !(f & 32)) { m.et = 'recup'; m.tm = .3; } }
    Sim.blesse(m, nb(c[2], 0, 6e3), { perso: g, brut: 1, q0: nb(c[1], 0, 6e3), vital: f & 1, ric: f & 2, jet: f & 4 ? 1 : 0, perce: f & 8 ? 1 : 0, noyauT: f & 16 ? 1 : 0, k: mot(c[4]) || 'allie', dir: nb(c[5], -50, 50), rec: nb(c[6], 0, 14), contondant: nb(c[7], 0, 1), noyau: 2, crit: 0, eff: 0 }); for (let i = n0; i < EV.length; i++) if (SIENS.has(EV[i].t)) EV[i].sien = 1;
  }
  /* ce que la pratique lui a appris reste à sa personne. On n'accepte que des progrès, et à petits pas */
  function gain(g, m) { let ok = false; for (const s of 'fard') { const v = nb((m.p || {})[s], 0, 60) | 0, a = g.pts[s]; if (v > a && v <= a + 3 && Camp.pts(g) < 60) { g.pts[s] = v; ok = true; Camp.note('point', g.k, s, v); } g.eff[s] = nb((m.e || {})[s], 0, 1e4); } const niv = Math.floor(Camp.pts(g) / NIVEAU.points); if (niv > g.niv) { g.niv = niv; ok = true; } if (POUVOIRS[m.c] && !g.comp) g.comp = m.c; if (ok) { const p = g.pv; g.st = Camp.stat(g); g.pv = Math.min(p, g.st.pvm); } }

  /* ==================== chez l'invité ==================== */
  const invite = () => E.role === 'invite' && !!G;
  /* ses armes : celles du camp qu'Elias n'a pas, tenues par un joueur. Elles n'existent que chez l'invité */
  const LAMES = {
    arbalete: { n: 'Arbalète', dit: 'Lente à tendre. Elle frappe de loin, et juste.', b: 7.5, cad: 1.2, por: 14, demi: .1, eff: { d: 1 }, sc: { d: .17 }, mode: 'tir', noyau: 3, rec: 4, niv: 9, modele: 'arbalete', vit: 31 },
    couteaux: { n: 'Couteaux de lancer', dit: 'Une poignée de lames, et toujours une de plus.', b: 3.4, cad: .54, por: 10.5, demi: .1, eff: { d: .55 }, sc: { d: .17 }, mode: 'tir', noyau: 3, rec: 2, niv: 9, modele: 'couteau', vit: 22 },
    fronde: { n: 'Fronde', dit: 'Des pierres, et un bon œil.', b: 3.6, cad: .6, por: 11.5, demi: .1, eff: { d: .6 }, sc: { d: .18 }, mode: 'tir', noyau: 3.2, contondant: .3, rec: 3, niv: 9, modele: 'fronde', vit: 24, jet: 'pierre' },
    bouclier: { n: 'Bouclier', dit: 'Il encaisse, puis il rend.', b: 4.6, cad: .78, por: 1.6, demi: .7, eff: { f: .9, r: .5 }, sc: { f: .2 }, mode: 'marteau', noyau: 1.7, contondant: .55, rec: 9, niv: 9, modele: 'bouclier', garde: .72 },
    baton: { n: 'Bâton', dit: 'Il tient tout le monde à distance.', b: 3.7, cad: .57, por: 2.1, demi: .95, eff: { f: .5, d: .4 }, sc: { f: .15, d: .08 }, mode: 'taille', noyau: 1.9, contondant: .5, rec: 5, niv: 9, modele: 'baton' } };
  const TIENT = { poignard_r: 'poignard_f', couteau: 'couteaux' }, armeDe = g => { if (!g.arme) return 'mains'; if (g.arme > 4 && PANOPLIES[g.pan]) return PANOPLIES[g.pan].arme; const a = DIX[g.k].arme; return a === 'poignard_r' && g.arme < 2 ? a : TIENT[a] || a; };
  const LUI = { n: 'Elias', arme: 'poignard_r', st: 'a', k: 1, conf: 1, car: { aud: .5, lien: .5, don: .5, prud: .5, mene: .5, seul: .3, ass: .5 }, qui: '', ps: '', mots: {}, hote: 1 };
  function outille() { for (const k in LAMES) { LAMES[k].k = k; ARMES[k] = LAMES[k]; } DIX.elias = LUI; OUTILS.poignard_f = OUTILS.poignard_r; OUTILS.stalagmite = OUTILS.masse; }
  function range() { for (const k in LAMES) delete ARMES[k]; delete DIX.elias; delete OUTILS.poignard_f; delete OUTILS.stalagmite; }
  const enPersonne = (e, o) => ({ k: 'elias', x: e.x, z: e.z, a: e.a || 0, hx: e.x, hz: e.z, pv: e.pv, pts: { ...e.pts }, eff: { f: 0, a: 0, r: 0, d: 0 }, niv: e.niv, comp: e.comp ? e.comp.k : '', ess: e.ess || 0, gagne: e.gagne || 0, vivant: 1, lieu: o.lieu, etat: o.lieu === 'surface' ? 'camp' : 'chasse', grp: '', suit: 0, arme: e.arme === 'mains' ? 0 : 2, outil: e.arme, armure: e.armure || '', abri: 1, conf: 1, liens: {}, clan: e.clan || '', ong: e.onguents || 0, faim: e.faim ? 1 : 0, vu: 1, tue: { ...o.tue }, trauma: 0, blesse: 0 });
  function equipe(j, q) { const [arme, pan, armure, jet, fg, ong, ess, faim, clan, abri, po, ps, fo] = q, g = { k: E.qui, arme, pan }, a = armeDe(g); if (!ARMES[a]) return; j.per = { k: E.qui, arme: arme | 0, pan: PANOPLIES[pan] ? pan : '', armure: ARMURES[armure] ? armure : '', jet: JETS[jet] ? jet : '', fg: fg | 0, abri: abri ? 1 : 0, vivant: 1, pts: j.pts, armeN: a }; j.potions = nb(po, 0, 99); j.superieures = nb(ps, 0, 99); if (fo !== undefined) j.fond = fo ? 1 : 0; if (j.arme !== a || !j.armes.includes(a)) { j.armes = a === 'mains' ? ['mains'] : ['mains', a]; j.arme = a; j.att = null; } j.q = { [a]: arme > 4 ? 4 : arme > 3 ? 3 : arme > 2 ? 2 : a === 'poignard_r' ? 0 : 1 }; j.fg = { [a]: fg }; j.armure = ARMURES[armure] ? armure : ''; j.onguents = ong; j.faim = faim; j.clan = clan; j.ess = ess; if (jet === 'acier' && !j.aciers) j.aciers = JETS.acier.max; if (jet === 'eclat' && !j.eclats) j.eclats = JETS.eclat.max; if (JETS[jet]) j.jet = jet; }
  function enJoueur(g, av) { const j = { x: g.x, z: g.z, a: g.a || 0, pv: g.pv, mana: av ? av.mana : 60, eff: { f: 0, a: 0, r: 0, d: 0, ...g.eff }, pts: { ...g.pts }, niv: g.niv, comp: g.comp ? av && av.comp && av.comp.k === g.comp ? av.comp : { k: g.comp, n: Math.max(1, Math.min(5, g.niv + 1)), e: 0 } : null, ess: g.ess, gagne: g.gagne || 0, arme: 'mains', armes: ['mains'], pierres: av ? av.pierres : 4, couteaux: 0, aciers: av ? av.aciers || 0 : 0, eclats: av ? av.eclats || 0 : 0, jet: 'pierre', onguents: g.ong || 0, potions: 0, faim: g.faim ? 1 : 0, fatigue: 0, saigne: 0, soins: [], armure: g.armure || '', clan: g.clan || '' }; if (av) for (const c of ['repu', 'festin', 'plat', 'ivre', 'propre', 'soins', 'hot']) if (av[c] !== undefined) j[c] = av[c]; equipe(j, [g.arme, g.pan || '', g.armure || '', g.jet || '', g.fg || 0, g.ong || 0, g.ess, j.faim, g.clan || '', g.abri || 0, g.po || 0, g.ps || 0]); return j; }

  function rejoint(sort) { ferme(); E.role = 'invite'; E.sort = sort; }
  /* la partie de l'hôte arrive : on y entre à la place de quelqu'un, à son étage, qui n'est pas forcément celui d'Elias */
  const LIEUX_ = ['surface', 'donjon', 'etage2', 'etage3'];
  function entre(m) {
    const o = E.lit(m.s), k = mot(m.k), g = o && o.gens && o.gens.find(q => q.k === k); if (!g) return false; const av = G && E.qui === k && S ? S.j : null, l = LIEUX_.includes(m.l) && (m.l !== 'etage2' || o.etage2 > 0) && (m.l !== 'etage3' || o.etage3 > 0) ? m.l : o.lieu, chezE = o.lieu; outille(); E.qui = k; g.x = nb(m.x); g.z = nb(m.z); g.a = nb(m.a);
    o.gens = o.gens.map(q => q === g ? enPersonne(o.j, { lieu: chezE, tue: o.tue }) : q); o.lieu = l; o.j = enJoueur(g, av); o.tue = Object.fromEntries(Object.keys(MONSTRES).map(k => [k, av && G ? S.tue[k] || 0 : (g.tue || {})[k] || 0]));   /* ses bêtes à lui */ o.explo = av && G ? undefined : o.explo; Object.assign(M, { terre: null, fin: 0, ful: 0, fulA: 0, ecorce: 0, ramasse: null, proj: [], actifs: 0, lent: 1, cons: null, rival: null, allies: [] }); Sim.reprend(o); S.vus = { ...S.vus, module: 1, onze: 1, ordres: 3 };
    G = { n: m.n | 0, r: mot(m.r), m: new Map(), p: new Map(), z: new Map(), f: new Map(), coups: [], t: 0, tg: 0, na: G ? G.na : 0, ne: G ? G.ne : 0, nco: S.j.nco || 0, esq: 0, gain: '', ful: 0, vu: performance_(), actifs: 0, al: 1 }; if (S.lieu === 'etage3') Os.Z.length = Os.F.length = 0; if (E.pret) E.pret(G.r); return true;
  }
  const performance_ = () => typeof performance === 'undefined' ? Date.now() : performance.now();

  /* ---------- ce que l'hôte raconte ---------- */
  function fusionne(q, d) { for (const k in d) { const v = d[k]; if (v === null) { delete q[k]; continue; } if (PLATS_.has(k) && typeof v === 'string') { try { q[k] = JSON.parse(v); } catch (e) { delete q[k]; } } else if (typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string') q[k] = v; } }
  /* une chose qui bouge : où elle va, et à quelle allure, pour glisser entre deux nouvelles */
  function vise(P, clef, o, d) { let q = P.get(clef); if (!q) { q = { o, x: d.x ?? o.x, z: d.z ?? o.z, a: d.a ?? o.a ?? 0, vx: 0, vz: 0, t: 0 }; P.set(clef, q); if (d.x !== undefined) o.x = d.x; if (d.z !== undefined) o.z = d.z; } const x = d.x ?? q.x, z = d.z ?? q.z, dt = Math.max(TAUX * .6, q.t); q.vx = borne((x - q.x) / dt, -16, 16); q.vz = borne((z - q.z) / dt, -16, 16); if (Math.hypot(x - q.x, z - q.z) > 5) { q.vx = q.vz = 0; o.x = x; o.z = z; } q.x = x; q.z = z; if (d.a !== undefined && d.a !== null) q.a = d.a; q.t = 0; q.o = o; return q; }
  const RUN = new Set(['mot', 'motT', 'cs', 'reg', 'regT']);
  function unePersonne(g, d) { const R = Camp.r(g), p = {}; for (const k in d) { if (k === 'x' || k === 'z' || k === 'a') { p[k] = nb(d[k]); continue; } if (RUN.has(k)) { fusionne(R, { [k]: d[k] }); continue; } if (/^p[fard]$/.test(k)) { g.pts[k[1]] = nb(d[k], 0, 99); continue; } if (k === 'lieu') { if (g.lieu !== d.lieu && d.x !== undefined) { g.x = nb(d.x); g.z = nb(d.z); G.p.delete(g.k); } } if (k === 'pan' && !PANOPLIES[d.pan]) { g.pan = ''; continue; } if (k === 'armure' && !ARMURES[d.armure]) { g.armure = ''; continue; } fusionne(g, { [k]: d[k] }); if (d[k] === null) g[k] = typeof d[k] === 'string' ? '' : 0; } vise(G.p, g.k, g, p); }
  function voit(m) {
    if (m.n !== G.n) return; G.vu = performance_(); const e = nb(m.j) - S.joue; S.joue += Math.abs(e) > .25 ? e : e * .12; S.h = nb(m.h, 0, 3); M.lent = nb(m.l, .1, 1) || 1; G.actifs = m.a | 0;
    if (m.e) { const g = Camp.de('elias'); if (g) { if (m.e.outil && OUTILS[m.e.outil]) LUI.arme = m.e.outil; unePersonne(g, m.e); if (m.e.outil !== undefined) g.outil = mot(m.e.outil); g.vivant = 1; if (!LIEUX_.includes(g.lieu)) g.lieu = S.lieu; } }
    for (const [k, d] of m.g || []) { const g = Camp.de(k); if (g && d) unePersonne(g, d); }
    for (const [id, d] of m.m || []) { let q = G.m.get(id), b = q ? q.o : S.mo.find(x => x.id === id); if (!b) { if (!MONSTRES[d.t]) continue; b = { id, t: d.t, x: nb(d.x), z: nb(d.z), hx: nb(d.x), hz: nb(d.z), a: 0, pv: 1, et: 'calme', tm: 0, al: .5 }; S.mo.push(b); } const p = {}, r = {}; for (const c in d) if (c === 'x' || c === 'z' || c === 'a') p[c] = nb(d[c]); else if (c === 'zq') r.zq_ = d.zq; else if (c !== 'id' && c !== 't') r[c] = d[c]; q = vise(G.m, id, b, p); q.F = q.F || {}; for (const c in r) if (r[c] === null) delete q.F[c]; else q.F[c] = r[c]; fusionne(b, r); if (r.zq_ !== undefined) b.zq = r.zq_ === null ? null : G.z.get(r.zq_) || null; if (r.tm === undefined && b.tm !== undefined && q.F.tm !== undefined) q.F.tm = b.tm; }
    if (m.x) { const X = new Set(m.x); for (const id of X) G.m.delete(id); S.mo = S.mo.filter(b => !X.has(b.id)); }
    for (const [i, d] of m.z || []) { const q = {}; fusionne(q, d); G.z.set(i, q); Os.Z.push(q); for (const b of S.mo) if (b.zq_ === i) b.zq = q; } for (const i of m.zx || []) { const q = G.z.get(i); G.z.delete(i); const n = Os.Z.indexOf(q); if (n >= 0) Os.Z.splice(n, 1); }
    if (m.f) { const la = new Set(); for (const [i, k, x, z, a, v, gros] of m.f) { la.add(i); let f = G.f.get(i); if (!f) { G.f.set(i, f = { k: k === 'follet' ? 'follet' : 'fleche', x: nb(x), z: nb(z), t: 9, gros: gros ? 1 : 0 }); Os.F.push(f); } f.a = nb(a); f.v = nb(v, 0, 60); f.x += (nb(x) - f.x) * .6; f.z += (nb(z) - f.z) * .6; } for (const [i, f] of G.f) if (!la.has(i)) { G.f.delete(i); const n = Os.F.indexOf(f); if (n >= 0) Os.F.splice(n, 1); } }
    for (const [k, x, z, vx, vz, max] of m.p || []) if (JETS[k]) M.proj.push({ k, vis: 1, x: nb(x), z: nb(z), y: 1.35, vx: nb(vx, -60, 60), vz: nb(vz, -60, 60), d: 0, max: nb(max, 1, 30), perce: 0 });
    if (m.q) { S.jour = m.q[0] | 0; Object.assign(S.quota, { verse: nb(m.q[1], 0, 1e9), requis: nb(m.q[2], 1, 1e9), fin: nb(m.q[3], 0, 1e5) }); S.etage2 = nb(m.q[4], 0, 2) | 0; S.etage3 = nb(m.q[5], 0, 2) | 0; } if (m.os && S.os) { S.os.fe = m.os.fe.map(v => v ? 1 : 0); S.os.bo.mort = m.os.mort; } if (Array.isArray(m.bat)) { S.bat = m.bat.filter(b => b && BATIMENTS[b.t]); Carte.batis(M.lieux.surface, S.bat); if (S.lieu === 'surface' && !S.j.tient) Camp.degage(S.j); dit('campBouge'); }
    if (m.c) Ami.campLu(m.c); if (m.co !== undefined) M.cons = m.co ? Ami.conseilLu(m.co) : null; if (m.al) G.al = nb(m.al, 1, 6) | 0;
    for (const q of m.ev || []) montre(q); if (Array.isArray(m.eq)) { equipe(S.j, m.eq); Sim.derive(); }   /* après les gains : la bourse de l'hôte les compte déjà */
  }
  const AVEC = new Set(['toucheAllie', 'coupAllie', 'pointAllie', 'niveauAllie', 'essenceAllie', 'compAllie', 'rateAllie', 'soinAllie', 'tombe', 'lueurLoin', 'rumeur', 'mortAllie', 'plongeA', 'donAllie']), CHEZ_LUI = new Set([...TELS, 'coup', 'essence', 'leveE', 'finDuo', 'fait', 'eliasLoin']);
  function montre(q) { if (!q || !CHEZ_LUI.has(q.t) || AVEC.has(q.t) && q.k !== undefined && !Camp.de(q.k) || q.t === 'pointAllie' && !STATS[q.s] || q.t === 'compAllie' && !POUVOIRS[q.c]) return; if (q.t === 'nouv') { if (Array.isArray(q.e) && q.e.length > 4 && DIX[q.e[3]] && q.e[3] !== E.qui) dit('nouv', { e: q.e }); return; } if (q.t === 'essence') { S.j.ess += nb(q.n, 0, 1e5); S.j.gagne += nb(q.n, 0, 1e5); } if (q.t === 'tue' && !q.perso && MONSTRES[q.mt]) S.tue[q.mt] = (S.tue[q.mt] || 0) + 1; const { t, ...o } = q; dit(t, o); }

  /* ---------- un instant chez l'invité : lui seul bouge pour de vrai ---------- */
  function pas(cmd, dt) {
    if (!G || dt <= 0) return; const j = S.j; if (j.gele > 0) { j.gele -= dt; dt *= .12; } S.joue += dt; G.dt = dt; if (M.terre) { M.terre.t = Math.max(0, M.terre.t - dt); } else if (!M.fin) { const e0 = j.esq > 0; Sim.elias(cmd, dt); if ((j.nco || 0) !== G.nco) { G.nco = j.nco || 0; G.na = (G.na + 1) % 1e6; } if (j.esq > 0 && !e0) G.ne = (G.ne + 1) % 1e6; tient(j); }
    if (!!M.ful !== !!G.ful) { G.ful = M.ful; G.t = 9; } Sim.projectiles(dt); glisse(dt); if (M.cons) M.cons.t += dt; M.allies = S.gens.filter(g => g.lieu === S.lieu && g.vivant && !(g.terre > 0)); M.actifs = G.actifs; envoie(dt);
  }
  /* les passages (2.2) : il s'y avance, les mêmes qu'Elias ; l'hôte ouvre (PASSE) et renvoie la partie, vue de l'autre étage. En attendant, il reste au bord */
  const BORD = { surface: j => j.z < Carte.GOUFFRE.z - 2.6 && Math.abs(j.x) < 2.6 ? 'donjon' : '', donjon: j => j.z > 5.2 ? 'surface' : j.z < Carte.LIEUX.voile2.z - 2.1 ? 'etage2' : '', etage2: j => j.z > 6.3 ? 'donjon' : '', etage3: j => j.z > 6.2 ? 'etage2' : '' };
  function tient(j) { if (G.va && performance_() - G.va > 5000) { G.va = 0; dit('nonI', { l: '' }); }   /* pas de réponse : on rallume */ const l = BORD[S.lieu](j); if (l) passe(l); borde(j, .3); }
  const borde = (j, q) => { const L = S.lieu; if (L === 'surface') { if (Math.abs(j.x) < 3) j.z = Math.max(j.z, Carte.GOUFFRE.z - 2.6 - q); } else if (L === 'donjon') j.z = borne(j.z, Carte.LIEUX.voile2.z - 2.1 - q, 5.2 + q); else j.z = Math.min(j.z, (L === 'etage2' ? 6.3 : 6.2) + q); };
  /* demander à passer ; vrai si la demande part */
  function passe(l) { if (!G || M.terre || G.va && performance_() - G.va < 5000) return false; G.va = performance_(); dis({ t: 'va', n: G.n, l }); dit('passeI', { l }); return true; }
  function glisse(dt) {
    const k = 1 - Math.exp(-dt * 16), l = M.lent || 1; for (const P of [G.p, G.m]) for (const [id, q] of P) { const o = q.o; q.t += dt; if (q.t > 3 && P === G.m && !(q.vx || q.vz)) { continue; } const av = q.t < .12 ? q.t : Math.max(0, .12 - (q.t - .12) * 1.5);   /* sans nouvelle, c'est qu'il s'est arrêté */ o.x += (q.x + q.vx * av - o.x) * k; o.z += (q.z + q.vz * av - o.z) * k; o.a = (o.a || 0) + ecart(q.a, o.a || 0) * Math.min(1, dt * 15); if (P === G.m) { const F = q.F; if (F) { if (F.et !== undefined) o.et = F.et; if (F.pl !== undefined) o.pl = F.pl; o.sonne = F.sonne ? Math.max(0, F.sonne - q.t * l) : 0; if (F.tm !== undefined) o.tm = F.tm - q.t * l; } } else { const R = Camp.r(o); o.gt = Math.max(0, (o.gt || 0) - dt); o.esq = Math.max(0, (o.esq || 0) - dt); if (R.motT > 0) R.motT -= dt; if (R.cs > 0) R.cs -= dt; if (o.ge && (o.ge.t += dt) > o.ge.d) o.ge = null; if (o.terre > 0) o.terre = Math.max(.05, o.terre - dt); } }
    for (const q of G.z.values()) q.t = (q.t || 0) + dt * l; for (const f of G.f.values()) { f.x += Math.sin(f.a) * f.v * dt * l; f.z += Math.cos(f.a) * f.v * dt * l; }
  }
  function envoie(dt) {
    const j = S.j; if (G.coups.length) { dis({ t: 'coups', n: G.n, L: G.coups }); G.coups = []; } G.t += dt / file(); G.tg += dt / file();
    if (G.t >= ENVOI) { G.t = G.t > 5 ? 0 : Math.min(G.t - ENVOI, ENVOI); dis({ t: 'moi', n: G.n, x: r2(j.x), z: r2(j.z), a: r2(j.a), v: r2(j.v || 0), pv: r2(Math.max(0, j.pv)), m: j.st.pvm, na: G.na, ne: G.ne, f: (j.doux ? 1 : 0) | (j.canal > 0 ? 2 : 0) | (j.charge > 0 ? 4 : 0) | (M.ecorce > 0 ? 8 : 0) | (j.v > .5 && Math.abs(ecart(angle(j.mvx || 0, j.mvz || 0), j.a)) > 1.9 ? 16 : 0) | (M.ful ? 32 : 0) | (j.tient ? 64 : 0) }); }
    if (G.tg > 1) { G.tg = 0; const p = {}, e = {}; for (const s of 'fard') { p[s] = j.pts[s]; e[s] = r2(j.eff[s]); } const m = { t: 'gain', p, e, c: j.comp ? j.comp.k : '' }, s = JSON.stringify(m); if (s !== G.gain) { G.gain = s; dis(m); } }
  }
  /* il frappe (appelé par Sim.blesse) : l'effet se voit tout de suite, l'hôte décide de ce qui reste de la bête */
  function frappe(m, q0, q, vital, ric, o) {
    const ch = { breche: 1, rempart: 1, raie: 1 }[o.k] ? r2(Math.min(3.2, m.sonne || 0)) : 0; G.coups.push([m.id, r2(q0), r2(q), (vital ? 1 : 0) | (ric ? 2 : 0) | (o.jet ? 4 : 0) | (o.perce ? 8 : 0) | (o.noyauT ? 16 : 0) | (o.k === 'raie' ? 32 : 0), mot(o.k), r2(o.dir || 0), o.rec || 0, o.contondant || 0, ch]);
    m.pv = Math.max(.5, m.pv - q); m.vu = 1; dit('coup', { m: m.id, mt: m.t, x: m.x, z: m.z, q, vital, ric, mort: false, k: o.k, perso: 0, dx: m.x - S.j.x, dz: m.z - S.j.z }); if (o.eff) { for (const s in o.eff) Sim.effort(s, o.eff[s] * (ric ? .55 : 1)); if (vital && o.legere !== undefined) Sim.effort('d', .55); if (vital && o.jet) Sim.effort('d', .8); }
  }
  function tombeI(src, o) { const j = S.j, par = o.k === 'acide' ? 'slime' : src ? src.t : o.k || ''; j.pv = 1; j.saigne = 0; M.ful = false; Object.assign(j, { att: null, but: null, esq: 0, charge: 0, canal: 0, v: 0 }); M.terre = { t: 80, qui: '', par, aide: 0 }; G.t = 9; envoie(0); dis({ t: 'terre', par: mot(par) }); dit('aTerreI', { x: j.x, z: j.z }); }
  function chezInvite(m) {
    if (m.t === 'etat') { entre(m); return; } if (!G) return; const j = S.j;
    if (m.t === 'vue') return voit(m); if (m.t === NON) { G.va = 0; borde(j, -.7); dit('nonI', { l: LIEUX_.includes(m.l) ? m.l : '' }); return; }
    if (m.t === 'recu') { if (M.terre) return; const b = S.mo.find(b => b.id === m.i), src = m.b === 'boss' || b ? Object.assign(b ? {} : { t: 'boss', id: 0 }, b, { x: nb(m.x), z: nb(m.z), pv: 1 }) : MONSTRES[m.b] ? { t: m.b, id: 0, x: nb(m.x), z: nb(m.z), a: nb(m.a), pv: 1 } : null, o = { k: mot(m.k) || 'coup' }; if (m.s > 0) o.saigne = nb(m.s, 0, 20); if (m.e >= 0) o.er = nb(m.e, 0, 2); if (Sim.mord(b || src, j, nb(m.q, 0, 5e3), o) && m.k === 'charge') { j.pousse = 1; M.L.bouge(j, Math.sin(nb(m.a)) * 1.6, Math.cos(nb(m.a)) * 1.6, RAYON); } return; }
    if (m.t === 'soin') { const g = Camp.de(mot(m.k)); if (M.terre || !g) return; j.pv = Math.min(j.st.pvm, j.pv + nb(m.v, 0, 500)); j.saigne = 0; dit('soinE', { k: g.k, x: j.x, z: j.z }); return; }
    if (m.t === 'pousse') { if (!(j.iv > 0)) { M.L.bouge(j, nb(m.x, -6, 6), nb(m.z, -6, 6), RAYON); j.but = null; } return; }
    if (m.t === 'debout') { if (!M.terre) return; M.terre = null; j.pv = Math.round(j.st.pvm * .35); j.iv = 2; M.touche = 0; const g = Camp.de(mot(m.k)); if (g) dit('releveE', { k: g.k, x: j.x, z: j.z }); return; }
    if (m.t === 'perdu') { const f = E.fin; G = null; M.terre = null; if (f) f(m.m ? 'mort' : 'perdu', mot(m.k)); return; } if (m.t === 'cri') { if (ORDRES[m.o]) dit('cri', { k: 'elias', o: m.o }); }
  }
  /* ce qu'il peut faire de ses mains, à part se battre */
  const agit = { va: l => passe(l), lache: () => dis({ t: 'lache' }), bu: k => dis({ t: 'bu', k: mot(k) }), fait: (q, o = {}) => dis({ ...o, t: 'fait', n: G.n, q }), place: q => { G.t = 9; dis({ t: 'fait', n: G.n, q: 'place', b: q.b.t, x: r2(q.b.x), z: r2(q.b.z), i: q.i }); envoie(0); }, releve: k => dis({ t: 'releve', k }), brasier: i => dis({ t: 'brasier', i }), son: (x, z, r) => dis({ t: 'son', x: r2(x), z: r2(z), r: r2(r) }), jet: p => dis({ t: 'jet', n: G.n, k: p.k === 'oeil' ? 'couteau' : p.k, x: r2(p.x), z: r2(p.z), vx: r2(p.vx), vz: r2(p.vz), m: r2(p.max) }), pouvoir: (k, a) => dis({ t: 'pouvoir', k, a: r2(a || 0) }) };
  /* au lit ou à l'exercice, le temps file ; à deux, seulement quand les deux y sont */
  const REPOS = new Set(['lit', 'exo', 'poste']), allure = () => { const g = lui(); return g && g.tient && REPOS.has(g.tient.k) ? 6 : 1; }, file = () => G && S.j.tient && REPOS.has(S.j.tient.k) ? Math.max(1, G.al) : 1;
  /* ce que l'ami propose, et qu'Elias décide. Une proposition s'oublie au bout de vingt secondes */
  const veut = () => { const v = E.role === 'hote' && E.qui && H.veut; return v && Date.now() - v.h < 20000 && S.lieu === 'surface' ? v.q : ''; };
  /* X, V, B : entre joueurs, un ordre est un cri */
  function crie(o, muet) { dis({ t: 'cri', o }); if (!muet) dit('cri', { k: '', o }); }

  /* ==================== les deux ==================== */
  const rate = e => { E.rates = (E.rates || 0) + 1; const t = String(e && e.message).slice(0, 160); if (E.rate !== t && typeof console !== 'undefined') console.error('à deux : ' + t, e && e.stack); E.rate = t; };
  function recoit(m) { if (!m || typeof m !== 'object') return; const f = E.role === 'hote' ? chezHote : E.role === 'invite' ? chezInvite : null; if (!f) return; if (E.strict) return f(m); try { f(m); } catch (e) { /* un message abîmé ne doit rien casser, ni chez l'un ni chez l'autre */ rate(e); } }
  function ferme() { if (E.role === 'hote' && E.qui) rend(); if (E.role === 'invite') range(); E.role = ''; E.qui = ''; E.sort = null; M.fulA = 0; H = G = null; }
  /* la poursuite : les bêtes ont un champ de distances vers Elias ; il en faut un second vers l'ami */
  let L2 = null; function champ(L, g) { if (!L2 || Object.getPrototypeOf(L2) !== L) { L2 = Object.create(L); L2.fd = L2.fq = null; } L2.flux(g.x, g.z, 24); } const vers = (x, z) => L2 && Object.getPrototypeOf(L2) === M.L ? L2.vers(x, z) : null;
  return { V, E, ouvre, rejoint, ferme, recoit, prend, rend, choix, pilote, ami, lui, pres, vit, touche, soigne, pousse, releve, secours, DELAI, perte, reprise, passage, capte, hote, ailleurs, garde, suivi, loin, tout_pres, pas, frappe, tombe: tombeI, agit, crie, champ, vers, armeDe, get role() { return E.role; }, get qui() { return E.qui; }, get vie() { return E.vie; }, get invite() { return invite(); }, get hote_() { return E.role === 'hote' && E.qui !== ''; }, allure, get file() { return file(); }, set file(v) { if (H) H.file = v; }, get veut() { return veut(); }, oublie() { if (H) H.veut = null; }, get G() { return G; }, get H() { return H; } };
})();
