'use strict';
/* PREMIER ÉVEILLÉ — l'étage 3, le dernier (S.lieu === 'etage3', version 1.9) : un labyrinthe qui change à chaque Ultimatum, des squelettes de cinq classes, cinq brasiers à rallumer, et la salle du fond. Rien n'est dessiné ici (voir os.js).
   Demande d'Aurélien (27/12/2026) : carte labyrinthique, squelettes à plusieurs classes, boss final, et une équipe qu'on équipe au maximum. Tout est inventé (« ~ »), à valider : ETAGE-3-a-valider.md. Rien ne dit qui ils étaient, ni qui est le dernier : c'est à Aurélien d'en décider.
   Enregistré : S.etage3 (0 inconnu, 1 trouvé, 2 la stèle a été touchée), S.os = { cy (numéro du labyrinthe), fe [0/1 × 5] brasiers rallumés, bo { pv, deg, mort, vu } }. Les squelettes sont dans S.mo avec m.e === 3.
   Guide A.1.3 : un Boss ne guérit pas. Il garde ses blessures jusqu'au labyrinthe suivant ; sa récompense se partage selon ce que chacun lui a fait, même les jours d'avant.
   Os.Z : les coups annoncés au sol { f (cercle, couloir, cone, anneau), x, z, a, r, l, w, t, d }. L'affichage les montre, les compagnons les fuient. */
const Os = (() => {
  const P = 9, H = 2.3, NC = 11, NR = 11, X0 = -45, Z0 = -17, TAU = Math.PI * 2, rnd = Math.random, V = {};
  const cx = c => X0 + c * P, cz = r => Z0 - r * P, FOND = cz(NR - 1), PORTE = { x: 0, z: FOND - 9.4 }, SALLE = { x: 0, z: FOND - 35, r: 21 }, STELE = { x: 3.7, z: -3.2 }, ENTREE = { x: 0, z: -4.5 }, ici = () => S.lieu === 'etage3';
  let L = null, plan = null;
  const cycle = (j = S.jour) => Math.max(1, Math.ceil(j / JOUR.cycle)), graine = () => S.graine * 7 + S.os.cy * 104729 + 31;

  /* ---------- le labyrinthe : une grille de onze sur onze, des boucles, cinq salles ---------- */
  function trace(g) {
    const R = Hasard(g), n = NC * NR, D = new Uint8Array(n), B = new Uint8Array(n), id = (c, r) => r * NC + c, ferme = (a, b) => { const q = Math.min(a, b), w = Math.max(a, b) - q; return w === 1 ? !D[q] : !B[q]; }, ouvre = (a, b) => { const q = Math.min(a, b); if (Math.max(a, b) - q === 1) D[q] = 1; else B[q] = 1; }, vois = q => { const c = q % NC, r = (q / NC) | 0, T = []; if (c) T.push(q - 1); if (c < NC - 1) T.push(q + 1); if (r) T.push(q - NC); if (r < NR - 1) T.push(q + NC); return T; };
    const vu = new Set([id(5, 0)]), pile = [id(5, 0)]; while (pile.length) { /* surtout le dernier (de longs couloirs), parfois un plus ancien (des carrefours) */ const i = R() < .82 ? pile.length - 1 : (R() * pile.length) | 0, q = pile[i], T = vois(q).filter(v => !vu.has(v)); if (!T.length) { pile.splice(i, 1); continue; } const v = T[(R() * T.length) | 0]; vu.add(v); ouvre(q, v); pile.push(v); }
    for (let e = 0, k = 0; k < 17 && e < 900; e++) { const q = (R() * n) | 0, T = vois(q), v = T[(R() * T.length) | 0]; if (!ferme(q, v)) continue; ouvre(q, v); k++; }
    /* cinq salles, une par région, gardées chacune par une classe */
    const S5 = [], regions = [[0, 3, 1, 3], [6, 9, 1, 3], [0, 3, 6, 9], [6, 9, 6, 9], [3, 6, 4, 6]], cl = CLASSES3.slice(); for (let i = 4; i > 0; i--) { const j = (R() * (i + 1)) | 0; [cl[i], cl[j]] = [cl[j], cl[i]]; } regions.forEach(([a, b, c, d], i) => { for (let e = 0; e < 400; e++) { const x = a + ((R() * (b - a + 1)) | 0), r = c + ((R() * (d - c + 1)) | 0), q = e < 200 ? 3 : 2; if (x > NC - 2 || r > NR - 2 || x === 5 && r === 0 || S5.some(s => Math.abs(s.c - x) < q && Math.abs(s.r - r) < q)) continue; S5.push({ c: x, r, x: cx(x) + P / 2, z: cz(r) - P / 2, k: cl[i], i }); break; } });
    for (const s of S5) { const q = id(s.c, s.r); ouvre(q, q + 1); ouvre(q, q + NC); ouvre(q + 1, q + 1 + NC); ouvre(q + NC, q + NC + 1); }
    return { D, B, S5, id, vois, ferme, R };
  }
  const salleDe = (c, r) => plan.S5.some(s => c >= s.c && c <= s.c + 1 && r >= s.r && r <= s.r + 1);
  function lieu() {
    if (L && L.cy === S.os.cy && L.gr === graine()) return L; plan = trace(graine()); const { D, B, S5, id } = plan, R = Hasard(graine() + 5), g = graine() % 97, use = (x, z) => (fbm(x * .55, z * .55, g) - .5) * .26 + (bruit2(x * 1.7, z * 1.7, g + 3) - .5) * .07;   /* des murs bâtis : à peine de travers */
    /* des niches creusées dans les murs des couloirs */ const N = plan.N = []; for (let e = 0; e < 520 && N.length < 74; e++) { const c = (R() * NC) | 0, r = (R() * NR) | 0, s = (R() * 4) | 0, q = id(c, r), op = s === 0 ? c < NC - 1 && D[q] : s === 1 ? c && D[q - 1] : s === 2 ? r < NR - 1 && B[q] : r && B[q - NC]; if (op || salleDe(c, r) || c === 5 && (r === 0 && s === 3 || r === NR - 1 && s === 2)) continue; const dx = s === 0 ? 1 : s === 1 ? -1 : 0, dz = s === 2 ? -1 : s === 3 ? 1 : 0, n = { x: cx(c) + dx * (H + .15), z: cz(r) + dz * (H + .15), dx, dz }; if (N.some(m => Math.hypot(m.x - n.x, m.z - n.z) < 5)) continue; N.push(n); }
    const dans = (x, z) => {
      const u = use(x, z), h = H + u; if (z > Z0 + H + 1.2) return Math.abs(x) < 6.4 + u && z < .9 + u || Math.abs(x) < 2.1 + u * .4 && z < 7.4 && z > 0 || Math.abs(x) < h && z < -8;   // l'entrée, et le puits de lumière par où l'on descend
      if (z < FOND - H - .4) { if (z > PORTE.z - 4.4 && Math.abs(x) < 2.35 + u * .5) return true; if (z > PORTE.z - 1.6 && z < FOND - 4.2 && Math.abs(x) < 4.8 + u) return true; return Math.hypot(x - SALLE.x, z - SALLE.z) < SALLE.r + u * 1.4; }
      const fc = (x - X0) / P, fr = (Z0 - z) / P, c = Math.round(fc), r = Math.round(fr); if (c >= 0 && r >= 0 && c < NC && r < NR) { const dx = x - cx(c), dz = z - cz(r), ax = Math.abs(dx), az = Math.abs(dz), q = id(c, r); if (ax < h && az < h && Math.max(0, ax - h + .55) + Math.max(0, az - h + .55) < .72) return true; if (az < h) { if (dx > 0 && c < NC - 1 && D[q]) return true; if (dx < 0 && c && D[q - 1]) return true; } if (ax < h) { if (dz < 0 && r < NR - 1 && B[q]) return true; if (dz > 0 && r && B[q - NC]) return true; if (c === 5 && dz < 0 && r === NR - 1) return true; if (c === 5 && dz > 0 && r === 0) return true; } }
      for (const s of S5) if (Math.abs(x - s.x) < P / 2 + h && Math.abs(z - s.z) < P / 2 + h) return true; for (const n of N) if (Math.abs(x - n.x) < 1.6 && Math.abs(z - n.z) < 1.6 && Math.hypot((x - n.x) * (n.dx ? .9 : 1), (z - n.z) * (n.dz ? .9 : 1)) < .98 + u * .3) return true; return false;
    };
    L = new Carte.Lieu('etage3', -54, SALLE.z - SALLE.r - 5, 54, 10, dans); L.cy = S.os.cy; L.gr = graine(); L.lum = []; L.tas = []; decore(R); V.bris = new Set(); atteint(); murs(); M.lieux.etage3 = L; if (ici()) M.L = L; return L;
  }
  /* ce qui meuble les couloirs. fixes : obstacles qui ne bougent pas */
  let fixes = [];
  function decore(R) {
    const de = L.deco = [], ob = fixes = [], lu = L.lum, FROID = [.36, .72, 1], CIRE = [1, .66, .32], met = (t, x, z, a, s = 1) => de.push({ t, x, z, a, s }), loin = (T, x, z, d) => T.every(q => Math.hypot(q.x - x, q.z - z) > d);
    lu.push({ x: 0, z: 5, r: 12, c: [1, .74, .42], i: 1.3 }, { x: STELE.x, z: STELE.z, r: 7, c: [.42, .82, 1], i: .7 }); met('stele', STELE.x, STELE.z, 0, .62); ob.push({ x: STELE.x, z: STELE.z, r: .62 });
    for (const s of plan.S5) { lu.push({ x: s.x, z: s.z, r: 9.5, c: [.72, .78, .86], i: .34 }); met('brasier', s.x, s.z, 0); ob.push({ x: s.x, z: s.z, r: .72 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = s.x + a * 3.9, z = s.z + b * 3.9; met((R() < .3) || b > 0 ? 'colonne3b' : 'colonne3', x, z, R() * TAU);   /* celles de devant sont brisées : debout, elles cacheraient la salle */ ob.push({ x, z, r: .55 }); lu.push({ x: x + a * .9, z: z + b * .9, r: 4.6, c: CIRE, i: .42 }); met('cierges' + ((R() * 2) | 0), x + a * 1.05, z + b * 1.05, R() * TAU); } for (const [a, b] of [[-1, 0], [1, 0]]) if (R() < .75) { const x = s.x + a * 5.8, z = s.z + b * 5.8; if (L.dm(x, z) > .75) { met('sarcophage', x, z, Math.PI / 2 + (R() - .5) * .12); ob.push({ x, z, hx: .52, hz: 1.08 }); } } }
    plan.N.forEach((n, i) => { const a = angle(-n.dx, -n.dz), x = n.x + n.dx * .32, z = n.z + n.dz * .32, u = R(); if (u < .4) { met('cierges' + ((R() * 2) | 0), x, z, R() * TAU); lu.push({ x: n.x, z: n.z, r: 7.2, c: CIRE, i: .8 }); } else if (u < .74) { met('gisant' + ((R() * 2) | 0), x, z, a); if (R() < .4) lu.push({ x: n.x, z: n.z, r: 5.5, c: FROID, i: .5 }); } else { met('cranes', x, z, a); } });
    /* des os au pied des murs, des pierres tombées */ const T = []; for (let e = 0; e < 2600 && T.length < 150; e++) { const x = -48 + R() * 96, z = -8 + R() * (FOND - 6 + 8), d = L.dm(x, z); if (d < .35 || d > 1.05 || !loin(T, x, z, 3.4)) continue; T.push({ x, z }); met(R() < .6 ? 'ossements' + ((R() * 3) | 0) : 'gravats' + ((R() * 2) | 0), x, z, R() * TAU, .8 + R() * .5); }
    /* une clarté égale partout, faible : assez pour lire un couloir ; les cierges font le reste */ for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) lu.push({ x: cx(c), z: cz(r), r: 8.6, c: [.8, .8, .84], i: .3 }); for (const z of [-3, -10, FOND - 7, PORTE.z - 4]) lu.push({ x: 0, z, r: 9, c: [.8, .8, .84], i: .3 });
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) if ((c * 3 + r * 5 + ((R() * 3) | 0)) % 3 === 0 && !salleDe(c, r)) lu.push({ x: cx(c) + (R() - .5) * 2, z: cz(r) + (R() - .5) * 2, r: 8.4, c: R() < .6 ? FROID : CIRE, i: .42 });
    /* la porte aux cinq flammes, et la salle du fond : huit piliers qu'une charge peut briser */ met('porte3', PORTE.x, PORTE.z, 0); lu.push({ x: 0, z: PORTE.z + 3, r: 8, c: FROID, i: .7 }); PIL.length = 0; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16, x = SALLE.x + Math.sin(a) * 13, z = SALLE.z + Math.cos(a) * 13; PIL.push({ x, z, r: 1.05, i }); lu.push({ x: x * .94 + SALLE.x * .06, z: z + 1.3, r: 6.5, c: CIRE, i: .6 }); lu.push({ x: SALLE.x + Math.sin(a) * 17.6, z: SALLE.z + Math.cos(a) * 17.6, r: 8, c: i % 2 ? CIRE : FROID, i: .7 }); met('cierges' + (i % 2), SALLE.x + Math.sin(a) * 19.2, SALLE.z + Math.cos(a) * 19.2, a, 1.2); } lu.push({ x: SALLE.x, z: SALLE.z, r: 24, c: [.8, .8, .86], i: .62 }); for (let i = 0; i < 26; i++) { const a = R() * TAU, q = 15.5 + R() * 4.4; met('ossements' + ((R() * 3) | 0), SALLE.x + Math.sin(a) * q, SALLE.z + Math.cos(a) * q, R() * TAU, 1 + R() * .5); }
    /* de quoi garnir la main : des pierres, comme partout */ for (let e = 0; e < 900 && L.tas.length < 20; e++) { const x = -47 + R() * 94, z = -12 + R() * (FOND + 12), d = L.dm(x, z); if (d < .5 || d > 1.3 || !loin(L.tas, x, z, 13) || !loin(ob, x, z, 1.4)) continue; L.tas.push({ x, z }); }
  }
  const PIL = [], ouverte = () => S.os.fe.every(Boolean);
  function murs() { L.obstacles([...fixes, ...PIL.filter(p => !V.bris.has(p.i)), ...(ouverte() ? [{ x: -2.1, z: PORTE.z, hx: .5, hz: .5 }, { x: 2.1, z: PORTE.z, hx: .5, hz: .5 }] : [{ x: 0, z: PORTE.z, hx: 2.7, hz: .55 }])]); }
  /* ce qu'on peut rejoindre à pied (cases d'un demi-mètre), porte comprise */
  function atteint() { L.obstacles([...fixes, ...PIL]); const w = L.aw = Math.floor((L.x1 - L.x0) * 2) + 1, h = Math.floor((L.z1 - L.z0) * 2) + 1, A = L.att = new Uint8Array(w * h), Q = [Math.round((ENTREE.z - L.z0) * 2) * w + Math.round((ENTREE.x - L.x0) * 2)]; A[Q[0]] = 1; for (let i = 0; i < Q.length; i++) { const q = Q[i], a = q % w, b = (q / w) | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + u, z = b + v, k = z * w + x; if (x < 0 || z < 0 || x >= w || z >= h || A[k] || L.d(L.x0 + x / 2, L.z0 + z / 2) < .4) continue; A[k] = 1; Q.push(k); } } L.pied = Q; }
  const marchable = (x, z) => !!L.att[Math.round((z - L.z0) * 2) * L.aw + Math.round((x - L.x0) * 2)], dansSalle = p => Math.hypot(p.x - SALLE.x, p.z - SALLE.z) < SALLE.r + 1;
  /* un point libre près de (x, z) */
  function pose(x, z, r = .6) { for (let i = 0; i < 26; i++) { const a = i * 2.4, q = i * .22, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; if (L.d(X, Z) > r && marchable(X, Z)) return [X, Z]; } return [x, z]; }

  /* ---------- la garnison du jour ---------- */
  const SALLES = { gardien: ['gardien', 'gardien', 'gardien', 'archer', 'veilleur'], archer: ['archer', 'archer', 'archer', 'archer', 'gardien'], lancier: ['lancier', 'lancier', 'lancier', 'lancier', 'veilleur'], bourreau: ['bourreau', 'bourreau', 'gardien', 'archer'], veilleur: ['veilleur', 'veilleur', 'gardien', 'gardien', 'lancier'] };
  function nouvel() { S.os = { cy: cycle(), fe: [0, 0, 0, 0, 0], bo: { pv: MONSTRES.boss.pv, deg: {}, mort: 0, vu: 0 } }; }
  function peuple() {
    if (!(S.etage3 > 0)) return; if (!S.os || S.os.cy !== cycle()) { const change = !!S.os; nouvel(); S.mo = S.mo.filter(m => m.e !== 3); if (change) { S.explo3 = ''; dit('labyrinthe'); if (ici()) V.retour = 1; } } lieu(); const R = Hasard(S.graine + S.jour * 8887 + 41), j = S.j; let id = 1; for (const m of S.mo) id = Math.max(id, m.id + 1); S.mo = S.mo.filter(m => m.e !== 3 || m.t === 'boss'); T3.length = 0;
    const met = (t, x, z, me, o = {}) => { const [a, b] = pose(x, z); const m = { id: id++, e: 3, t, zo: zone(b), x: a, z: b, hx: a, hz: b, a: R() * TAU, pv: MONSTRES[t].pv, et: 'calme', tm: R() * 3, al: R(), me, ...o }; nettoie(m); S.mo.push(m); return m; }, trop = (x, z) => ici() && Math.hypot(x - j.x, z - j.z) < 16;
    for (const s of plan.S5) { if (trop(s.x, s.z)) continue; const me = id; SALLES[s.k].forEach((t, i) => { const a = i / SALLES[s.k].length * TAU + .4, q = t === 'archer' || t === 'veilleur' ? 5 : 2.9; met(t, s.x + Math.sin(a) * q, s.z + Math.cos(a) * q, me, { sa: s.i, a: a + Math.PI * (t === 'archer' ? 0 : 1) }); }); }
    /* les couloirs : plus on s'enfonce, plus ils sont nombreux et mêlés */ const pris = []; for (let e = 0, k = 0; e < 2200 && k < 30; e++) { const c = (R() * NC) | 0, r = (R() ** .82 * NR) | 0; if (c === 5 && r < 1 || salleDe(c, r) || pris.some(p => Math.abs(p[0] - c) + Math.abs(p[1] - r) < 2) || trop(cx(c), cz(r))) continue; pris.push([c, r]); k++; const f = r / (NR - 1), n = 1 + ((R() * (2 + f * 2.8)) | 0), me = id, ronde = R() < .26 ? 1 : 0; for (let i = 0; i < n; i++) { const u = R(), t = i === 0 ? (u < .5 ? 'gardien' : u < .82 ? 'lancier' : f > .35 ? 'bourreau' : 'gardien') : u < .34 ? 'archer' : u < .56 ? 'lancier' : u < .74 ? 'gardien' : u < .93 ? 'veilleur' : 'bourreau'; met(t, cx(c) + (R() - .5) * 3, cz(r) + (R() - .5) * 3, me, ronde ? { ro: 1 } : {}); } }
    if (!S.os.bo.mort && !S.mo.some(m => m.t === 'boss')) met('boss', SALLE.x, SALLE.z - 6, 0, { a: 0, pv: S.os.bo.pv, deg: { ...S.os.bo.deg } }); S.tas3 = L.tas.map(() => 3);
  }
  const zone = z => z < FOND - 6 ? 9 : z < cz(6) ? 8 : 7;
  /* au repos : un tas d'os, l'arme plantée à côté ; ceux qui font leur ronde restent debout */
  function nettoie(m) { m.et = 'calme'; m.sonne = 0; m.v = 0; m.pl = 0; m.leve = m.ro || m.t === 'boss' ? 1 : 0; m.ch = null; m.gar = 0; m.nc = 0; m.inc = 0; if (m.t === 'boss') { m.x = m.hx; m.z = m.hz; m.a = 0; m.dej = null; } }

  /* ---------- les coups annoncés ---------- */
  const Z = [], F = [], T3 = []; let att = 0;   // Z : zones ; F : flèches et feux follets ; T3 : les morts qu'un Veilleur peut relever
  /* f : cercle (r) · couloir (l, w) · cone (r, demi) · anneau (r : jusqu'où il s'étend) ; d : durée de l'annonce */
  const annonce = (m, f, d, o) => { const q = { f, m: m.id, t: 0, d, x: m.x, z: m.z, a: m.a, ...o }; Z.push(q); return q; };
  function touchee(q, p, marge = 0) {
    const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (q.f === 'cercle') return d < q.r + marge; if (q.f === 'cone') return d < q.r + marge && (d < .7 || Math.abs(ecart(angle(dx, dz), q.a)) < q.demi + marge / Math.max(1, d)); if (q.f === 'anneau') return Math.abs(d - q.r * borne((q.t - q.d) / q.ex, 0, 1)) < .75 + marge;
    const ux = Math.sin(q.a), uz = Math.cos(q.a), k = dx * ux + dz * uz, l = Math.abs(dx * uz - dz * ux); return k > -.4 - marge && k < q.l + marge && l < q.w + marge;
  }
  /* pour les compagnons : la zone qui le menace, et par où en sortir */
  function danger(p) {
    for (const q of Z) { if (q.f === 'anneau') { const d = Math.hypot(p.x - q.x, p.z - q.z), r = q.r * borne((q.t - q.d) / q.ex, 0, 1); if (q.t > q.d && d > r - .4 && d < r + 1.7) return { q, x: q.x, z: q.z, saute: 1 }; continue; } if (!touchee(q, p, .5)) continue; const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1; let ux, uz; if (q.f === 'cercle') { ux = dx / d; uz = dz / d; } else { const a = Math.sin(q.a), b = Math.cos(q.a), l = dx * b - dz * a, c = l < 0 ? -1 : 1; ux = b * c; uz = -a * c; if (q.f === 'cone' && d > q.r * .55) { ux = ux * .5 + dx / d; uz = uz * .5 + dz / d; } } const k = Math.hypot(ux, uz) || 1; return { q, ux: ux / k, uz: uz / k, reste: q.d - q.t }; } return null;
  }
  const gens = () => { const Q = (M.allies || []).filter(g => g.pv > 0 && g.lieu === 'etage3'); if (!M.fin && !M.terre && S.j.pv > 0) Q.push(S.j); return Q; };
  const pousse = (p, ux, uz, q) => { if (Duo.pilote(p)) return Duo.pousse(p, ux * q, uz * q); L.bouge(p, ux * q, uz * q, RAYON); if (p === S.j) p.but = null; };
  /* tous ceux que la zone touche, une fois chacun */
  function frappe(m, q, force, o = {}) { let n = 0; const D = q.dej = q.dej || new Set(); for (const p of gens()) { if (D.has(p) || !touchee(q, p) || !L.libre(q.x, q.z, p.x, p.z, .02, L.mur)) continue; D.add(p); if (Sim.mord(m, p, force * alea(.92, 1.08), { k: o.k || 'lame', er: .22, saigne: o.saigne })) { n++; if (o.pousse) { const d = Math.hypot(p.x - m.x, p.z - m.z) || 1; pousse(p, (p.x - m.x) / d, (p.z - m.z) / d, o.pousse); } } } return n; }

  /* ---------- ce que vaut un coup sur eux : [force, point vital, ricoche] ---------- */
  function touche(m, q, o, crit, vital) {
    const c = o.contondant || 0, bas = m.sonne > 0 || m.et === 'recup' || m.et === 'plante' || m.et === 'leve', P = o.perso || S.j; if (m.inc && m.t === 'veilleur') { m.inc = 0; m.et = 'recup'; m.tm = 1.2; dit('rompu', { x: m.x, z: m.z }); }
    if (bouclier(m)) { const dir = o.dir !== undefined ? ecart(o.dir + Math.PI, m.a) : ecart(angle(P.x - m.x, P.z - m.z), m.a); if (Math.abs(dir) < 1.08) { m.gar = (m.gar || 0) + q * (.35 + c * 1.5); if (m.gar > (m.t === 'boss' ? 2600 : 420)) { m.gar = 0; m.sonne = m.t === 'boss' ? 2 : 2.4; m.et = 'recup'; m.tm = .3; dit('garde3', { m: m.id, x: m.x, z: m.z }); return [q, true, false]; } return [q * (.07 + c * .2), false, true]; } }
    if (m.t === 'archer' && o.jet) q *= 1.5; if (m.t === 'boss' && o.loin) q *= .7; return [q, vital || rnd() < (bas ? .3 + crit * 1.1 : crit * .55), false];
  }
  const bouclier = m => m.t === 'gardien' && !(m.sonne > 0) && ['guet', 'approche', 'pousse'].includes(m.et) || m.t === 'boss' && phase(m) === 1 && !(m.sonne > 0) && (m.et === 'approche' || m.et === 'guet');
  function alerte(m, P) { if (m.et === 'calme') reveille(m); m.qui = P === S.j ? 'elias' : P.k; }
  function recul(m, P, o) { if (m.t === 'boss' || m.t === 'bourreau' || !o.rec) return; const l = Math.hypot(m.x - P.x, m.z - P.z) || 1, k = o.rec / (m.t === 'gardien' ? 5 : 3.4); m.px = (m.x - P.x) / l * k; m.pz = (m.z - P.z) / l * k; if (o.contondant && m.et === 'arme' && m.t !== 'gardien') m.tm += .1; }
  function reveille(m) { let n = 0; for (const s of S.mo) if (s.e === 3 && s.me === m.me && s.et === 'calme') { s.et = s.leve ? 'guet' : 'leve'; s.tm = s.leve ? .25 + rnd() * .3 : .75 + rnd() * .55; s.leve = 1; n++; } if (n) dit('releve3', { x: m.x, z: m.z, n, t: m.t, m: m.id }); }
  /* il tombe : un Veilleur peut encore le relever, une seule fois */
  function tombe(m) { for (let i = Z.length - 1; i >= 0; i--) if (Z[i].m === m.id) Z.splice(i, 1); if (m.t === 'boss') return finBoss(m); T3.push({ t: m.t, x: m.x, z: m.z, a: m.a, me: m.me, zo: m.zo, sa: m.sa, rel: m.rel ? 1 : 0, t0: S.joue, id: m.id }); if (T3.length > 40) T3.shift(); }
  function releve(q, m) { T3.splice(T3.indexOf(q), 1); let id = 1; for (const s of S.mo) id = Math.max(id, s.id + 1); const n = { id, e: 3, t: q.t, zo: q.zo, x: q.x, z: q.z, hx: q.x, hz: q.z, a: q.a, pv: Math.round(MONSTRES[q.t].pv * .5), al: rnd(), me: m.me, sa: q.sa, rel: 1 }; nettoie(n); n.leve = 1; n.et = 'leve'; n.tm = 1.1; S.mo.push(n); dit('ranime3', { x: q.x, z: q.z, t: q.t }); }

  /* ---------- marcher dans le labyrinthe ---------- */
  function chemine(m, x, z, v, dt) {
    if (L.libre(m.x, m.z, x, z, .3)) { m.ch = null; const a = angle(x - m.x, z - m.z); return pas(m, a, v, dt); } m.cht = (m.cht || 0) - dt; if (!m.ch || m.cht <= 0 || Math.hypot(m.chx - x, m.chz - z) > 2.4) { m.ch = Camp.chemin('etage3', m.x, m.z, x, z, 6000); m.ci = 0; m.chx = x; m.chz = z; m.cht = 1.1 + rnd() * .5; if (!m.ch) return 0; }
    for (let i = Math.min(m.ch.length - 1, m.ci + 4); i > m.ci; i--) if (L.libre(m.x, m.z, m.ch[i][0], m.ch[i][1], .3)) { m.ci = i; break; } const q = m.ch[m.ci]; if (!q) { m.ch = null; return 0; } if (Math.hypot(q[0] - m.x, q[1] - m.z) < .5 && m.ci < m.ch.length - 1) m.ci++; return pas(m, angle(q[0] - m.x, q[1] - m.z), v, dt);
  }
  function pas(m, a, v, dt) { m.v = L.bouge(m, Math.sin(a) * v * dt, Math.cos(a) * v * dt, MONSTRES[m.t].r * .8) / Math.max(dt, .001); return m.v; }
  const voit = (m, c, d, R) => d < R && L.libre(m.x, m.z, c.x, c.z, .02, L.mur);
  /* la cible : le plus proche, mais une Raie attire les coups sur elle */
  const appel = p => p === S.j ? (Sim.panoplie('raie') ? .62 : 1) : (p.attr || 1) * (Camp.pan(p) === 'raie' ? .55 : 1.05);
  function cible(m) { let c = null, b = 1e9; for (const p of gens()) { if (p === S.j && M.fantome) continue; const d = dist(m, p) * appel(p); if (d < b) { b = d; c = p; } } return c ? [c, dist(m, c)] : [null, 99]; }
  /* deux mêlées à la fois sur la même personne, trois quand ils sont nombreux : les autres tournent et attendent */
  const jetons = c => { let n = 0; for (const s of S.mo) if (s.e === 3 && s.et === 'arme' && s.vers === c && s.t !== 'archer' && s.t !== 'veilleur') n++; return n; };

  function bete(m, D, dt) {
    if (m.t === 'boss') return boss(m, D, dt); if (m.sonne > 0) { m.v = 0; m.inc = 0; for (let i = Z.length - 1; i >= 0; i--) if (Z[i].m === m.id && Z[i].t < Z[i].d) Z.splice(i, 1); if (m.et === 'arme') { m.et = 'recup'; m.tm = .3; } return; }
    const [c, d] = cible(m); if (m.et === 'calme') return repos(m, c, d, dt); if (!c || d > 27) { m.et = 'calme'; m.hx = m.x; m.hz = m.z; m.v = 0; return; } const dir = angle(c.x - m.x, c.z - m.z), vue = L.libre(m.x, m.z, c.x, c.z, .05, L.mur);
    if (m.et === 'leve') { m.v = 0; if (m.tm <= 0) { m.et = 'guet'; m.tm = .2 + rnd() * .3; } return; } if (m.et === 'guet') { m.v = 0; Sim.tourne(m, dir, dt, 5); if (m.tm <= 0) { m.et = 'approche'; m.tm = .3 + rnd() * .7; m.cote = rnd() < .5 ? -1 : 1; } return; }
    if (m.et === 'recup' || m.et === 'plante') { m.v = 0; if (m.tm <= 0) { m.et = 'approche'; m.tm = .35 + rnd() * .9; } return; } CLASSE[m.t](m, D, c, d, dir, vue, dt); separe(m, D, dt);
  }
  function repos(m, c, d, dt) {
    if (c) { const k = (c.doux ? .55 : 1) * (S.h > 1 ? 1.2 : 1); if (voit(m, c, d, (m.leve ? 10.5 : 8.2) * k)) return reveille(m); } if (!m.ro) { m.v = 0; return; }
    /* la ronde : de carrefour en carrefour, la lanterne au poing */ if (m.id !== m.me) { const t = S.mo.find(s => s.id === m.me && s.et === 'calme'); if (t) { const i = m.id - m.me, x = t.x - Math.sin(t.a) * 1.5 * i, z = t.z - Math.cos(t.a) * 1.5 * i; if (Math.hypot(x - m.x, z - m.z) > .6) { chemine(m, x, z, 1.5, dt); Sim.tourne(m, m.v > .2 ? angle(x - m.x, z - m.z) : t.a, dt, 4); } else m.v = 0; return; } }
    if (!m.rx || Math.hypot(m.rx - m.x, m.rz - m.z) < 1.2 || m.tm < -26) { const c0 = borne(Math.round((m.x - X0) / P), 0, NC - 1), r0 = borne(Math.round((Z0 - m.z) / P), 0, NR - 1), q = plan.id(c0, r0), T = plan.vois(q).filter(v => !plan.ferme(q, v) && v !== m.rq), v = T.length ? T[(rnd() * T.length) | 0] : m.rq ?? q; m.rq = q; m.rx = cx(v % NC); m.rz = cz((v / NC) | 0); m.tm = rnd() < .25 ? 1.8 : 0; } if (m.tm > 0) { m.v = 0; return; } if (chemine(m, m.rx, m.rz, 1.25, dt) > .1) Sim.tourne(m, angle(m.rx - m.x, m.rz - m.z), dt, 3);
  }
  function separe(m, D, dt) { for (const n of S.mo) if (n !== m && n.e === 3 && n.et !== 'calme' && Math.abs(n.x - m.x) < 2 && Math.abs(n.z - m.z) < 2) { const r = D.r + MONSTRES[n.t].r + .18, e = Math.hypot(m.x - n.x, m.z - n.z); if (e < r && e > .001) { const q = (r - e) * Math.min(1, dt * 8); L.bouge(m, (m.x - n.x) / e * q, (m.z - n.z) / e * q, D.r * .8); } } }
  /* tourner autour en gardant ses distances */
  function rode(m, c, d, dir, R, v, dt) { const k = d < R - .5 ? -.8 : d > R + .5 ? .9 : 0, a = Math.atan2(Math.sin(dir) * k + Math.cos(dir) * m.cote * .8, Math.cos(dir) * k - Math.sin(dir) * m.cote * .8); Sim.tourne(m, dir, dt, 6); if (pas(m, a, v, dt) < v * .3) m.cote = -m.cote; if (rnd() < dt * .3) m.cote = -m.cote; }
  const arme = (m, c, D, f, o) => { m.et = 'arme'; m.tm = D.arm; m.vers = c; m.v = 0; m.zq = annonce(m, f, D.arm, o); dit('arme3', { m: m.id, mt: m.t, x: m.x, z: m.z }); };
  /* l'annonce suit le visage jusqu'au dernier quart de seconde, puis se fige : c'est là qu'on esquive */
  const suit = (m, dir, dt, v = 3.4, fige = .24) => { m.v = 0; if (m.tm > fige) Sim.tourne(m, dir, dt, v); if (m.zq) { m.zq.x = m.x; m.zq.z = m.z; m.zq.a = m.a; } };

  const CLASSE = {
    /* il avance derrière son bouclier, frappe large, et s'ouvre */
    gardien(m, D, c, d, dir, vue, dt) {
      if (m.et === 'approche') { if (vue && d < 2.5 && m.tm <= 0 && jetons(c) < 2) return arme(m, c, D, 'cone', { r: D.por + .25, demi: .82 }); if (vue && d > 3.6 && d < 6.4 && m.tm <= 0 && !m.dp && rnd() < dt * .7) { m.et = 'pousse'; m.tm = .95; m.dp = 1; m.zq = annonce(m, 'couloir', .5, { l: 5.4, w: .8 }); dit('arme3', { m: m.id, mt: 'pousse', x: m.x, z: m.z }); return; } if (vue && d < 2.3) { m.v = 0; Sim.tourne(m, dir, dt, 3.1); return; } if (vue && d < 4.4 && jetons(c) > 1) return rode(m, c, d, dir, 3.4, D.v * .6, dt); Sim.tourne(m, dir, dt, 3.3); chemine(m, c.x, c.z, D.v, dt); return; }
      if (m.et === 'pousse') { if (m.tm > .45) return suit(m, dir, dt, 3, .55); const v = 10.5; if (L.bouge(m, Math.sin(m.a) * v * dt, Math.cos(m.a) * v * dt, D.r * .8) < v * dt * .4) m.tm = 0; m.v = v; m.zq.x = m.x; m.zq.z = m.z; for (const p of gens()) if (dist(p, m) < 1.15 && !(m.dej = m.dej || new Set()).has(p)) { m.dej.add(p); if (Sim.mord(m, p, D.q * .5, { k: 'bouclier', er: .5 })) pousse(p, Math.sin(m.a), Math.cos(m.a), 1.8); } if (m.tm <= 0) { m.dej = null; m.et = 'recup'; m.tm = .75; m.dp = 0; } return; }
      suit(m, dir, dt); if (m.tm <= 0) { m.zq.t = m.zq.d; const n = frappe(m, m.zq, D.q); dit('coup3', { m: m.id, mt: m.t, x: m.x, z: m.z, a: m.a, n }); m.et = 'recup'; m.tm = .95; m.dp = 0; }
    },
    /* il tient ses distances ; sa ligne de tir se voit au sol, un mur l'arrête */
    archer(m, D, c, d, dir, vue, dt) {
      if (m.et === 'approche') { if (d < 4.2 && (m.fui = (m.fui || 0) - dt) < 0) { const a = dir + Math.PI + m.cote * .5; Sim.tourne(m, dir, dt, 6); if (pas(m, a, D.v, dt) < D.v * .35) { m.cote = -m.cote; m.fui = 1.4; } return; } if (vue && d < D.por && m.tm <= 0) return arme(m, c, D, 'couloir', { l: 15, w: .34, fleche: 1 }); if (!vue || d > D.por - 1.5) { Sim.tourne(m, dir, dt, 5); chemine(m, c.x, c.z, D.v * .85, dt); return; } return rode(m, c, d, dir, 9, D.v * .5, dt); }
      suit(m, dir, dt, 4.4, .2); if (m.zq) m.zq.l = L.portee(m.x, m.z, Math.sin(m.a), Math.cos(m.a), 15, .05, L.mur); if (m.tm <= 0) { m.zq.t = m.zq.d; tire(m, m.a, D.q, 21); m.et = 'recup'; m.tm = .5; m.att = 1.4 + rnd(); }
    },
    /* une longue allonge, deux coups de suite, et le temps de ramener la lance */
    lancier(m, D, c, d, dir, vue, dt) {
      if (m.et === 'approche') { if (vue && d < D.por - .5 && m.tm <= 0 && jetons(c) < 2) { m.nc = 0; return arme(m, c, D, 'couloir', { l: D.por, w: .42 }); } if (vue && d < 2.2) { Sim.tourne(m, dir, dt, 5); pas(m, dir + Math.PI, D.v * .75, dt); return; } if (vue && d < 5) return rode(m, c, d, dir, 3.7, D.v * .65, dt); Sim.tourne(m, dir, dt, 5); chemine(m, c.x, c.z, D.v, dt); return; }
      suit(m, dir, dt, 4, .16); if (m.tm <= 0) { m.zq.t = m.zq.d; const n = frappe(m, m.zq, D.q); dit('coup3', { m: m.id, mt: m.t, x: m.x, z: m.z, a: m.a, n }); if (m.nc++ < 1) { m.tm = .4; m.zq = annonce(m, 'couloir', .4, { l: D.por + .3, w: .42 }); return; } m.et = 'recup'; m.tm = 1.05; }
    },
    /* lent, terrible ; sa hache reste plantée */
    bourreau(m, D, c, d, dir, vue, dt) {
      if (m.et === 'approche') { if (vue && d < D.por && m.tm <= 0) { const n = gens().filter(p => dist(p, m) < 3.2).length; if (n > 1 && rnd() < .55) { m.tour = 1; return arme(m, c, { arm: .9 }, 'cercle', { r: 3.3 }); } m.tour = 0; return arme(m, c, D, 'cercle', { r: 2.35 }); } Sim.tourne(m, dir, dt, 2.6); if (!vue || d > 1.8) chemine(m, c.x, c.z, D.v, dt); else m.v = 0; return; }
      if (m.tour) { m.v = 0; m.a += dt * (m.tm < .3 ? 16 : 1); } else { m.v = 0; if (m.tm > .34) Sim.tourne(m, dir, dt, 2.2); const q = Math.min(2.1, Math.max(1.3, d)); if (m.tm > .34) { m.zq.x = m.x + Math.sin(m.a) * q; m.zq.z = m.z + Math.cos(m.a) * q; } } if (m.tm <= 0) { m.zq.t = m.zq.d; const n = frappe(m, m.zq, D.q * (m.tour ? .55 : 1), { pousse: m.tour ? 1.4 : .5, k: 'hache' }); dit('ecrase', { x: m.zq.x, z: m.zq.z, r: m.zq.r }); dit('coup3', { m: m.id, mt: m.t, x: m.x, z: m.z, a: m.a, n }); m.et = m.tour ? 'recup' : 'plante'; m.tm = m.tour ? 1.1 : 1.5; }
    },
    /* il reste en arrière et relève les morts ; un seul coup rompt sa prière */
    veilleur(m, D, c, d, dir, vue, dt) {
      if (m.et === 'incante') { m.v = 0; const q = T3.find(q => q.id === m.inc); if (!q) { m.et = 'approche'; m.tm = .5; m.inc = 0; return; } Sim.tourne(m, angle(q.x - m.x, q.z - m.z), dt, 5); if (m.tm <= 0) { m.inc = 0; releve(q, m); m.et = 'recup'; m.tm = 1; m.rep = 5.5; } return; } m.rep = Math.max(0, (m.rep || 0) - dt);
      if (m.et === 'approche') { if (m.rep <= 0) { const q = T3.find(q => !q.rel && S.joue - q.t0 > 1.4 && S.joue - q.t0 < 26 && Math.hypot(q.x - m.x, q.z - m.z) < 14); if (q) { m.et = 'incante'; m.inc = q.id; m.tm = 2.4; dit('priere', { m: m.id, x: m.x, z: m.z, x2: q.x, z2: q.z }); return; } } if (d < 5 && (m.fui = (m.fui || 0) - dt) < 0) { Sim.tourne(m, dir, dt, 6); if (pas(m, dir + Math.PI + m.cote * .5, D.v, dt) < D.v * .35) { m.cote = -m.cote; m.fui = 1.6; } return; } if (vue && d < D.por && m.tm <= 0) { m.et = 'arme'; m.tm = D.arm; m.vers = c; dit('arme3', { m: m.id, mt: 'veilleur', x: m.x, z: m.z }); return; } if (!vue || d > D.por - 1) { Sim.tourne(m, dir, dt, 5); chemine(m, c.x, c.z, D.v * .8, dt); return; } return rode(m, c, d, dir, 8.6, D.v * .45, dt); }
      m.v = 0; Sim.tourne(m, dir, dt, 5); if (m.tm <= 0) { F.push({ k: 'follet', x: m.x + Math.sin(dir) * .5, z: m.z + Math.cos(dir) * .5, a: dir, v: 5.6, t: 3.6, q: D.q, m, c }); dit('follet', { x: m.x, z: m.z, m: m.id }); m.et = 'recup'; m.tm = 1.3 + rnd() * .8; }
    },
  };
  function tire(m, a, q, v, o = {}) { F.push({ k: 'fleche', x: m.x + Math.sin(a) * .5, z: m.z + Math.cos(a) * .5, a, v, t: 1.2, q, m, ...o }); dit('fleche', { x: m.x, z: m.z, a, m: m.id }); }
  /* flèches et feux follets : un mur, un pilier ou un bouclier levé les arrêtent */
  function vole(dt) {
    for (const f of F) { f.t -= dt; if (f.k === 'follet' && f.c && f.c.pv > 0) f.a += borne(ecart(angle(f.c.x - f.x, f.c.z - f.z), f.a), -1.5 * dt, 1.5 * dt); const n = Math.ceil(f.v * dt / .2); for (let i = 0; i < n && f.t > 0; i++) { f.x += Math.sin(f.a) * f.v * dt / n; f.z += Math.cos(f.a) * f.v * dt / n; if (L.d(f.x, f.z) < .06) { f.t = 0; dit('impact3', { x: f.x, z: f.z, k: f.k }); break; } for (const p of gens()) if (Math.hypot(p.x - f.x, p.z - f.z) < (f.k === 'follet' ? .62 : .46) && !(f.dej && f.dej.has(p))) { const iv = p === S.j && p.iv > 0; if (Sim.mord(f.m, p, f.q * alea(.92, 1.08), { k: f.k === 'follet' ? 'feu' : 'fleche', er: .25, saigne: f.k === 'fleche' ? 3 : 0 }) || !iv) f.t = 0; else (f.dej = f.dej || new Set()).add(p); break; } } }
    for (let i = F.length - 1; i >= 0; i--) if (F[i].t <= 0) F.splice(i, 1);
  }

  /* ---------- le dernier ---------- */
  /* 1 : l'épée et le bouclier · 2 : l'arc · 3 : la lance · 4 : la hache */
  const phase = m => { const u = m.pv / MONSTRES.boss.pv; return u > .75 ? 1 : u > .5 ? 2 : u > .25 ? 3 : 4; };
  function boss(m, D, dt) {
    const B = S.os.bo, dedans = gens().filter(dansSalle), c0 = dedans.length ? dedans.map(p => [dist(p, m) * appel(p), p]).sort((a, b) => a[0] - b[0])[0][1] : null; B.pv = m.pv; B.deg = m.deg || B.deg; if (m.sonne > 0) { m.v = 0; for (let i = Z.length - 1; i >= 0; i--) if (Z[i].m === m.id && Z[i].t < Z[i].d) Z.splice(i, 1); return; }
    if (m.et === 'calme') { m.v = 0; if (Math.hypot(m.hx - m.x, m.hz - m.z) > 1) { chemine(m, m.hx, m.hz, D.v, dt); Sim.tourne(m, angle(m.hx - m.x, m.hz - m.z), dt, 3); } else Sim.tourne(m, 0, dt, 1.5); if (c0 && dist(c0, m) < 24) { m.et = 'guet'; m.tm = B.vu ? 1.1 : 3.4; m.ph = phase(m); dit('boss', { x: m.x, z: m.z, premier: !B.vu }); B.vu = 1; } return; }
    if (!c0) { m.vide = (m.vide || 0) + dt; m.v = 0; if (m.vide > 3) { m.et = 'calme'; m.vide = 0; dit('bossSeul'); } return; } m.vide = 0; const c = c0, d = dist(c, m), dir = angle(c.x - m.x, c.z - m.z), ph = phase(m); if (m.et === 'guet') { m.v = 0; Sim.tourne(m, dir, dt, 2.4); if (m.tm <= 0) { m.et = 'approche'; m.tm = .4; } return; }
    /* il change d'arme : un temps mort, et tout le monde le voit */ if (m.ph !== ph && m.et !== 'charge') { m.ph = ph; m.et = 'mue'; m.tm = 2.6; m.nc = 0; m.v = 0; for (let i = Z.length - 1; i >= 0; i--) if (Z[i].m === m.id && Z[i].t < Z[i].d) Z.splice(i, 1); dit('mue', { x: m.x, z: m.z, ph }); return; } if (m.et === 'mue') { m.v = 0; Sim.tourne(m, dir, dt, 1.6); if (m.tm <= 0) { m.et = 'approche'; m.tm = .3; } return; }
    if (m.et === 'recup') { m.v = 0; if (m.tm <= 0) { m.et = 'approche'; m.tm = .35 + rnd() * .5; } return; } [epee, arc, lance, hache][ph - 1](m, D, c, d, dir, dt);
  }
  const armeB = (m, c, t, f, o, k) => { m.et = 'arme'; m.tm = t; m.vers = c; m.v = 0; m.geste = k; m.zq = annonce(m, f, t, o); dit('arme3', { m: m.id, mt: 'boss', k, x: m.x, z: m.z }); };
  const avance = (m, c, d, dir, R, v, dt) => { Sim.tourne(m, dir, dt, 2.7); if (d > R) chemine(m, c.x, c.z, v, dt); else m.v = 0; };
  function epee(m, D, c, d, dir, dt) {
    if (m.et === 'approche') { if (d < 2.4 && m.tm <= 0 && rnd() < .5) return armeB(m, c, .62, 'cone', { r: 4.2, demi: .9 }, 'bouclier'); if (d < 4.8 && m.tm <= 0) return armeB(m, c, .92, 'cone', { r: D.por + .6, demi: 1.3 }, 'taille'); return avance(m, c, d, dir, 2.6, D.v, dt); }
    suit(m, dir, dt, 2.2, .3); if (m.tm > 0) return; m.zq.t = m.zq.d; const b = m.geste === 'bouclier', n = frappe(m, m.zq, D.q * (b ? .6 : 1), { pousse: b ? 3.4 : .8, k: b ? 'bouclier' : 'lame' }); dit('coup3', { m: m.id, mt: 'boss', k: m.geste, x: m.x, z: m.z, a: m.a, n }); if (!b && (m.nc = (m.nc || 0) + 1) % 2) return armeB(m, c, .7, 'cone', { r: D.por + .6, demi: 1.3 }, 'taille'); m.et = 'recup'; m.tm = b ? .7 : 1.5;
  }
  function arc(m, D, c, d, dir, dt) {
    if (m.et === 'approche') {
      if (d < 6 && (m.bnd = (m.bnd || 0) - dt) < 0) { /* il saute au loin, à l'autre bout de la salle */ let bx = m.x, bz = m.z, s = -1; for (let i = 0; i < 10; i++) { const a = rnd() * TAU, x = SALLE.x + Math.sin(a) * 15, z = SALLE.z + Math.cos(a) * 15, q = Math.hypot(x - c.x, z - c.z); if (q > s && L.d(x, z) > 1.3) { s = q; bx = x; bz = z; } } m.et = 'saute'; m.tm = .62; m.bx = (bx - m.x) / .62; m.bz = (bz - m.z) / .62; m.bnd = 4.2; dit('saut3', { x: m.x, z: m.z }); return; }
      if (m.tm <= 0) { if ((m.nc = (m.nc || 0) + 1) % 3 === 0) { m.et = 'pluie'; m.tm = 1.7; m.v = 0; for (const p of gens().filter(dansSalle)) annonce(m, 'cercle', 1.35, { x: p.x, z: p.z, r: 2.1, chute: 1 }); for (let i = 0; i < 6; i++) { const a = rnd() * TAU, q = 2.6 + rnd() * 6; annonce(m, 'cercle', 1.35 + rnd() * .3, { x: c.x + Math.sin(a) * q, z: c.z + Math.cos(a) * q, r: 2.1, chute: 1 }); } dit('pluie3', { x: m.x, z: m.z }); return; } armeB(m, c, .9, 'couloir', { l: 32, w: .5 }, 'arc'); m.zs = [m.zq, annonce(m, 'couloir', .9, { l: 32, w: .5 }), annonce(m, 'couloir', .9, { l: 32, w: .5 })]; return; }
      Sim.tourne(m, dir, dt, 3); if (d > 17) chemine(m, c.x, c.z, D.v * .8, dt); else m.v = 0; return;
    }
    if (m.et === 'saute') { m.x += m.bx * dt; m.z += m.bz * dt; m.v = 8; Sim.tourne(m, dir, dt, 8); if (m.tm <= 0) { if (L.d(m.x, m.z) < .9) [m.x, m.z] = pose(m.x, m.z, 1.1); m.et = 'approche'; m.tm = .5; m.v = 0; dit('ecrase', { x: m.x, z: m.z, r: 2 }); } return; } if (m.et === 'pluie') { m.v = 0; Sim.tourne(m, dir, dt, 2); if (m.tm <= 0) { m.et = 'recup'; m.tm = .8; } return; }
    m.v = 0; if (m.tm > .26) Sim.tourne(m, dir, dt, 3); (m.zs || []).forEach((q, i) => { q.x = m.x; q.z = m.z; q.a = m.a + (i ? (i === 1 ? .3 : -.3) : 0); q.l = L.portee(m.x, m.z, Math.sin(q.a), Math.cos(q.a), 32, .1); }); if (m.tm <= 0) { for (const q of m.zs) { q.t = q.d; tire(m, q.a, D.q * .8, 26, { gros: 1, t: 1.6 }); } m.zs = null; m.et = 'recup'; m.tm = .75; }
  }
  function lance(m, D, c, d, dir, dt) {
    if (m.et === 'approche') { if (d > 5.5 && m.tm <= 0 || d > 3 && m.tm <= 0 && rnd() < .45) { armeB(m, c, .85, 'couloir', { l: 19, w: 1.25 }, 'charge'); return; } if (d < 6 && m.tm <= 0) { m.nc = 0; return armeB(m, c, .55, 'couloir', { l: 7.4, w: .62 }, 'estoc'); } return avance(m, c, d, dir, 4.2, D.v * 1.1, dt); }
    if (m.et === 'charge') { const v = 21; m.v = v; m.zq.x = m.x; m.zq.z = m.z; m.zq.l = 1.6; m.zq.t = 0; for (const p of gens()) if (dist(p, m) < 1.95 && !m.dej.has(p)) { m.dej.add(p); if (Sim.mord(m, p, D.q * 1.25, { k: 'charge', er: .22, saigne: 4 })) pousse(p, Math.sin(m.a), Math.cos(m.a), 2.6); } const x0 = m.x, z0 = m.z; L.bouge(m, Math.sin(m.a) * v * dt, Math.cos(m.a) * v * dt, 1.05); if (Math.hypot(m.x - x0, m.z - z0) < v * dt * .5) { const p = PIL.find(p => !V.bris.has(p.i) && Math.hypot(p.x - m.x, p.z - m.z) < 2.9); m.dej = null; if (p) { /* contre un pilier : il le brise, et ne s'en remet pas tout de suite */ V.bris.add(p.i); murs(); m.sonne = 4.2; m.et = 'recup'; m.tm = .2; dit('pilier', { x: p.x, z: p.z, i: p.i }); } else { m.et = 'recup'; m.tm = 1.5; dit('ecrase', { x: m.x, z: m.z, r: 2 }); } return; } if (m.tm <= 0) { m.dej = null; m.et = 'recup'; m.tm = 1; } return; }
    suit(m, dir, dt, m.geste === 'charge' ? 2.6 : 3.4, .22); if (m.tm > 0) return; m.zq.t = m.zq.d; if (m.geste === 'charge') { m.et = 'charge'; m.tm = .95; m.dej = new Set(); m.zq = annonce(m, 'couloir', .95, { l: 1.6, w: 1.25 }); dit('fonce3', { x: m.x, z: m.z, a: m.a }); return; } const n = frappe(m, m.zq, D.q * .85, { k: 'lame', pousse: .6 }); dit('coup3', { m: m.id, mt: 'boss', k: 'estoc', x: m.x, z: m.z, a: m.a, n }); if (m.nc++ < 2) { const k = m.nc; armeB(m, c, .42, 'couloir', { l: 7.4, w: .62 }, 'estoc'); m.nc = k; return; } m.et = 'recup'; m.tm = 1.4;
  }
  function hache(m, D, c, d, dir, dt) {
    if (m.et === 'approche') { if (!m.app && m.pv < D.pv * .15) { /* une seule fois, il appelle les siens */ m.app = 1; m.et = 'appel'; m.tm = 2.2; m.v = 0; dit('appel3', { x: m.x, z: m.z }); return; } if (m.tm <= 0 && d < 5.4) { const k = (m.nc = (m.nc || 0) + 1) % 3; if (k === 2) { m.et = 'toupie'; m.tm = 4; m.v = 0; m.zq = annonce(m, 'cercle', 1, { r: 3.9 }); dit('arme3', { m: m.id, mt: 'boss', k: 'toupie', x: m.x, z: m.z }); return; } return armeB(m, c, 1.08, 'cercle', { r: 3 }, 'fente'); } return avance(m, c, d, dir, 3, D.v, dt); }
    if (m.et === 'appel') { m.v = 0; if (m.tm <= 0) { let id = 1; for (const s of S.mo) id = Math.max(id, s.id + 1); ['gardien', 'lancier', 'archer'].forEach((t, i) => { const a = m.a + (i - 1) * 1.3, [x, z] = pose(m.x + Math.sin(a) * 4.5, m.z + Math.cos(a) * 4.5); const n = { id: id++, e: 3, t, zo: 9, x, z, hx: x, hz: z, a: m.a, pv: Math.round(MONSTRES[t].pv * .6), al: rnd(), me: -9, rel: 1 }; nettoie(n); n.leve = 1; n.et = 'leve'; n.tm = 1.2; S.mo.push(n); dit('ranime3', { x, z, t }); }); m.et = 'recup'; m.tm = .6; } return; }
    if (m.et === 'toupie') { m.a += dt * 13; const lancee = m.tm < 3; m.zq.x = m.x; m.zq.z = m.z; if (lancee) { m.zq.t = 0; pas(m, dir, 3.5, dt); m.hit = (m.hit || 0) - dt; if (m.hit <= 0) { m.hit = .55; m.zq.dej = null; frappe(m, m.zq, D.q * .5, { k: 'hache', pousse: 1 }); dit('coup3', { m: m.id, mt: 'boss', k: 'toupie', x: m.x, z: m.z, a: m.a, n: 0 }); } } if (m.tm <= 0) { m.zq.t = m.zq.d; m.et = 'recup'; m.tm = 2; m.hit = 0; } return; }
    m.v = 0; if (m.tm > .36) { Sim.tourne(m, dir, dt, 2.3); const q = Math.min(3.6, Math.max(2, d)); m.zq.x = m.x + Math.sin(m.a) * q; m.zq.z = m.z + Math.cos(m.a) * q; } if (m.tm > 0) return; m.zq.t = m.zq.d; const n = frappe(m, m.zq, D.q * 1.5, { k: 'hache', pousse: .8 }); dit('ecrase', { x: m.zq.x, z: m.zq.z, r: 4 }); dit('coup3', { m: m.id, mt: 'boss', k: 'fente', x: m.x, z: m.z, a: m.a, n }); /* la dalle se soulève en cercles : on passe à travers en esquivant */ annonce(m, 'anneau', .12, { x: m.zq.x, z: m.zq.z, r: 13, ex: 1.15, onde: 1 }); if (m.pv < D.pv * .14) annonce(m, 'anneau', .75, { x: m.zq.x, z: m.zq.z, r: 13, ex: 1.15, onde: 1 }); m.et = 'recup'; m.tm = 1.6;
  }
  function finBoss(m) { const B = S.os.bo; B.pv = 0; B.mort = S.jour; B.deg = m.deg || {}; S.vaincu = S.vaincu || S.jour; for (const s of S.mo.slice()) if (s.e === 3 && s.me === -9) { s.pv = 0; S.mo.splice(S.mo.indexOf(s), 1); } Z.length = F.length = 0; dit('bossMort', { x: m.x, z: m.z, premier: S.vaincu === S.jour }); }

  /* ---------- les brasiers ---------- */
  function brasier() { if (!ici()) return null; const s = plan.S5.find(s => Math.hypot(s.x - S.j.x, s.z - S.j.z) < 2.3); return s && !S.os.fe[s.i] ? s : null; }
  const gardes = s => S.mo.filter(m => m.e === 3 && m.sa === s.i && m.pv > 0 && (m.et !== 'calme' || Math.hypot(m.x - s.x, m.z - s.z) < 9)).length;
  function rallume(s) { if (gardes(s)) return false; if (Duo.invite) { Duo.agit.brasier(s.i); return true; } S.os.fe[s.i] = 1; const n = S.os.fe.filter(Boolean).length; dit('brasier', { i: s.i, n, x: s.x, z: s.z, k: s.k }); if (n === 5) { murs(); dit('porte3', { x: PORTE.x, z: PORTE.z }); } return true; }

  /* ---------- un instant ---------- */
  function pas_(dt) {
    if (!ici()) { if (Z.length || F.length) Z.length = F.length = 0; return; } if (V.retour) { V.retour = 0; Sim.va('etage3', ENTREE.x, ENTREE.z, Math.PI); } for (let i = Z.length - 1; i >= 0; i--) { const q = Z[i]; q.t += dt; if (q.chute && q.t >= q.d) { frappe({ id: q.m, t: 'boss', x: q.x, z: q.z, pv: 1 }, q, MONSTRES.boss.q * .7, { k: 'fleche' }); dit('impact3', { x: q.x, z: q.z, k: 'pluie' }); Z.splice(i, 1); continue; } if (q.onde && q.t > q.d) { frappe({ id: q.m, t: 'boss', x: q.x, z: q.z, pv: 1 }, q, MONSTRES.boss.q * .8, { k: 'onde' }); if (q.t > q.d + q.ex) { Z.splice(i, 1); continue; } } else if (q.t > q.d + .12 && !q.onde) Z.splice(i, 1); else if (!q.onde && !q.chute && !S.mo.some(m => m.id === q.m)) Z.splice(i, 1); } vole(dt);
    for (let i = T3.length - 1; i >= 0; i--) if (S.joue - T3[i].t0 > 40) T3.splice(i, 1); mots(dt); const j = S.j; if (!V.porte && !ouverte() && Math.hypot(j.x - PORTE.x, j.z - PORTE.z) < 4.5) { V.porte = 1; dit('close', { n: S.os.fe.filter(Boolean).length }); } if (V.porte && Math.hypot(j.x - PORTE.x, j.z - PORTE.z) > 12) V.porte = 0;
  }
  /* ceux qui descendent avec lui : un mot en arrivant, un mot devant le Dernier (g.v3 : 1 dit en arrivant, 2 dit devant lui) */
  function mots(dt) {
    if ((V.mots = (V.mots ?? 2) - dt) > 0) return; V.mots = 1.4; const j = S.j, B = S.mo.find(m => m.t === 'boss'), la = B && dansSalle(j) && dist(B, j) < 25; for (const g of S.gens) { const n = g.v3 || 0; if (g.lieu !== 'etage3' || g.grp !== 'elias' || g.terre > 0 || !g.vivant || dist(g, j) > 11 || Camp.mot(g.k) || !(la ? !(n & 2) : !(n & 1) && !(M.actifs > 0))) continue; g.v3 = n | (la ? 2 : 1); Camp.parle(g, OSSUAIRE[g.k][la ? 1 : 0]); V.mots = 4; break; }
  }
  function arrive() { if (S.etage3) return; S.etage3 = 1; peuple(); dit('etage3'); }
  function touchera() { if (S.etage3 > 1) return false; S.etage3 = 2; dit('stele3'); return true; }
  function reprend() {
    const nb = Number.isFinite; S.etage3 = nb(S.etage3) ? borne(Math.round(S.etage3), 0, 2) : 0; const o = S.os; if (S.etage3 && (!o || typeof o !== 'object' || !nb(o.cy) || !Array.isArray(o.fe) || !o.bo || typeof o.bo !== 'object')) S.os = null; if (S.os) { S.os.fe = [0, 1, 2, 3, 4].map(i => o.fe[i] ? 1 : 0); const B = S.os.bo; B.pv = nb(B.pv) ? borne(B.pv, 0, MONSTRES.boss.pv) : MONSTRES.boss.pv; B.mort = nb(B.mort) ? B.mort : 0; B.vu = B.vu ? 1 : 0; if (!B.deg || typeof B.deg !== 'object' || Array.isArray(B.deg)) B.deg = {}; for (const k in B.deg) if (!nb(B.deg[k])) delete B.deg[k]; } else delete S.os; Z.length = F.length = T3.length = 0; V.porte = V.retour = 0; if (!S.etage3) { S.mo = S.mo.filter(m => m.e !== 3); if (S.lieu === 'etage3') { S.lieu = 'surface'; S.j.x = 0; S.j.z = 8; } return; } if (!S.os || !S.mo.some(m => m.e === 3)) peuple(); else lieu();
  }
  /* où se trouve quelqu'un, en mots */
  const ou = p => { if (dansSalle(p)) return 'dans la salle du fond'; if (p.z < FOND - 4) return 'devant la porte aux cinq flammes'; if (p.z > Z0 + 6) return 'près de la stèle'; const s = plan && plan.S5.find(s => Math.max(Math.abs(s.x - p.x), Math.abs(s.z - p.z)) < 7); return s ? 'dans la salle ' + { gardien: 'des Gardiens', archer: 'des Archers', lancier: 'des Lanciers', bourreau: 'des Bourreaux', veilleur: 'des Veilleurs' }[s.k] : 'dans les couloirs'; };
  return { P, H, NC, NR, FOND, PORTE, SALLE, STELE, ENTREE, PIL, Z, F, T3, lieu, trace, cycle, zone, peuple, nettoie, bete, touche, alerte, recul, reveille, tombe, danger, touchee, phase, bouclier, brasier, gardes, rallume, ouverte, ou, dansSalle, marchable, pose, arrive, touchera, reprend, pas: pas_, nouvel, get L() { return L; }, get plan() { return plan; }, get bris() { return V.bris; } };
})();
