'use strict';
/* PREMIER ÉVEILLÉ — l'étage 2, « Le Ciel Renversé » (S.lieu === 'etage2') : une eau peu profonde qui reflète un ciel absent. Rien n'est dessiné ici (voir eau.js).
   La loi de l'étage : aucune bête n'a d'yeux, toutes écoutent l'eau. p.on = distance à laquelle l'eau trahit quelqu'un (Elias ou l'un des dix) ; immobile ou à pas feutrés, on n'existe plus.
   m.e === 2 : bête de cet étage, rangée dans S.mo avec les autres. m.pl === 1 : elle est « dans le reflet », hors d'atteinte (le même champ que les Slimes du plafond) ; m.y : sa hauteur dans ce ciel-là. */
const Ciel = (() => {
  const BORD = [-50, -114], STELE = { x: 0, z: -58, r: 9 }, SOLEIL = { x: 0, z: -163, r: 9.5 }, NOMS = { 4: 'la Grève', 5: 'la Roselière', 6: 'le Grand Miroir' }, TAU = Math.PI * 2, V = {};
  const zone = z => z > BORD[0] ? 4 : z > BORD[1] ? 5 : 6, rnd = Math.random, ici = () => S.lieu === 'etage2';

  /* ---------- le lieu : un plateau d'eau, au bord duquel tout tombe ---------- */
  const BASSINS = [[0, 1, 7.5], [0, -14, 20], [-28, -26, 18], [28, -24, 18], [0, -40, 19], [-43, -40, 12], [44, -40, 12], [0, -62, 17], [-24, -76, 18], [24, -79, 19], [-43, -93, 13], [43, -97, 13], [0, -97, 21], [-20, -113, 15], [22, -114, 14], [0, -161, 44], [-30, -133, 16], [30, -135, 16]];
  const ILES = [{ x: 0, z: 3.4, r: 6.2 }, { x: STELE.x, z: STELE.z, r: 9, trou: 5.6 }];   // l'îlot de la stèle est un anneau : au milieu, un trou d'eau parfaitement rond
  let L = null;
  function lieu() {
    if (L) return L; const R = Hasard(2026), brut = (x, z) => { let m = 99; for (const [a, b, r] of BASSINS) { const d = Math.hypot(x - a, z - b) - r, q = Math.max(6 - Math.abs(m - d), 0) / 6; m = Math.min(m, d) - q * q * 1.5; } return m; };
    L = new Carte.Lieu('etage2', -62, -210, 62, 10, (x, z) => brut(x, z) + (fbm(x * .07, z * .07, 41) - .5) * 7 * liss(0, -12, z) < 0 && z < 7.6); L.lum = []; const loin = (P, x, z, d) => P.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 > d * d);
    // îlots : des bancs de sable au début, des dalles autour du soleil à la fin
    for (let n = 0, e = 0; n < 12 && e < 3000; e++) { const x = -48 + R() * 96, z = -9 - R() * 41, r = 2.1 + R() * 2.9; if (L.dm(x, z) < r + 1.5 || ILES.some(i => Math.hypot(i.x - x, i.z - z) < i.r + r + 5.5)) continue; ILES.push({ x, z, r }); n++; }
    for (let n = 0, e = 0; n < 10 && e < 3000; e++) { const x = -46 + R() * 92, z = -66 - R() * 48, r = 1.7 + R() * 1.6; if (L.dm(x, z) < r + 1.2 || ILES.some(i => Math.hypot(i.x - x, i.z - z) < i.r + r + 7)) continue; ILES.push({ x, z, r }); n++; }
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5; ILES.push({ x: SOLEIL.x + Math.sin(a) * 18.5, z: SOLEIL.z + Math.cos(a) * 17.5, r: 2.5 + R() * .7 }); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .15, x = SOLEIL.x + Math.sin(a) * 32, z = SOLEIL.z + 2 + Math.cos(a) * 31, r = 2.3 + R() * 1.1; if (L.dm(x, z) > r + 1) ILES.push({ x, z, r }); }
    const { w, h } = L, T = L.ter = new Float32Array(w * h).fill(-9), P = .25; for (const I of ILES) { const q = I.r + 3.4, i0 = Math.max(0, Math.floor((I.x - q - L.x0) / P)), i1 = Math.min(w - 1, Math.ceil((I.x + q - L.x0) / P)), j0 = Math.max(0, Math.floor((I.z - q - L.z0) / P)), j1 = Math.min(h - 1, Math.ceil((I.z + q - L.z0) / P)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = L.x0 + i * P, z = L.z0 + j * P, d = Math.hypot(x - I.x, z - I.z), t = Math.min(I.r - d + (fbm(x * .42, z * .42, 61) - .5) * 1.9 * Math.min(1, I.r / 3), I.trou ? d - I.trou : 99); if (t > T[j * w + i]) T[j * w + i] = t; } }
    L.haut = (x, z) => { const t = L.lit(T, x, z); return t > 0 ? Math.min(.34, .02 + t * .2) : Math.max(-.07, t * .3); };
    // roseaux en bancs serrés (on les contourne), arbres blancs, nénuphars, galets
    const ob = [], de = L.deco = [], met = (t, x, z, s, r) => { de.push({ t, x, z, a: R() * TAU, s }); if (r) ob.push({ x, z, r }); }, calme = (x, z) => Math.hypot(x - STELE.x, z - STELE.z) > 11 && z < -8 && Math.hypot(x - SOLEIL.x, z - SOLEIL.z) > 15;
    for (let e = 0; e < 9000 && ob.length < 330; e++) { const x = -60 + R() * 120, z = -12 - R() * 122, zo = zone(z), f = fbm(x * .062, z * .078, 90), s = zo === 5 ? .545 : zo === 4 ? .7 : .73; if (f < s || L.dm(x, z) < .6 || L.lit(T, x, z) > -.1 || !calme(x, z) || !loin(ob, x, z, 1.32)) continue; const q = .85 + R() * .35; met('roseau' + ((R() * 3) | 0), x, z, q, .52 * q); }
    const ar = []; for (let e = 0; e < 4000 && ar.length < 30; e++) { const x = -56 + R() * 112, z = -12 - R() * 182; if (L.dm(x, z) < 2 || !calme(x, z) || !loin(ar, x, z, 13) || !loin(ob, x, z, 2.6)) continue; ar.push({ x, z }); met('arbre' + ((R() * 3) | 0), x, z, .95 + R() * .3, .3); }
    const nu = []; for (let e = 0; e < 4000 && nu.length < 90; e++) { const x = -58 + R() * 116, z = -6 - R() * 118, f = fbm(x * .09, z * .09, 17); if (f < .52 || L.dm(x, z) < 1 || L.lit(T, x, z) > -1.2 || !loin(nu, x, z, 2.4) || !loin(ob, x, z, 1.5) || Math.hypot(x - STELE.x, z - STELE.z) < 12) continue; nu.push({ x, z }); de.push({ t: 'nenu' + (R() < .45 ? 1 : 0), x, z, a: R() * TAU, s: .9 + R() * .7, eau: 1 }); }
    L.tas = []; for (const I of ILES) for (let k = 0; k < Math.round(I.r); k++) { const a = R() * TAU, x = I.x + Math.sin(a) * I.r * .8, z = I.z + Math.cos(a) * I.r * .8, t = L.lit(T, x, z); if (t < .1 || Math.hypot(x - STELE.x, z - STELE.z) < 11) continue; de.push({ t: 'galet' + (k % 2), x, z, a: R() * TAU, s: .7 + R() * .7 }); if (k === 1 && L.tas.length < 18) L.tas.push({ x: x + .5, z: z + .3 }); }
    L.obstacles(ob); atteint(); return L;
  }
  /* ce qu'on peut rejoindre à pied depuis l'entrée (cases de 0,5 m) : on n'y met rien d'autre */
  function atteint() { const w = L.aw = Math.floor((L.x1 - L.x0) * 2) + 1, h = Math.floor((L.z1 - L.z0) * 2) + 1, A = L.att = new Uint8Array(w * h), Q = [Math.round((-1 - L.z0) * 2) * w + Math.round(-L.x0 * 2)]; A[Q[0]] = 1; for (let i = 0; i < Q.length; i++) { const q = Q[i], a = q % w, b = (q / w) | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + u, z = b + v, k = z * w + x; if (x < 0 || z < 0 || x >= w || z >= h || A[k] || L.d(L.x0 + x / 2, L.z0 + z / 2) < .4) continue; A[k] = 1; Q.push(k); } } L.pied = Q; L.parZone = { 4: [], 5: [], 6: [] }; for (const q of Q) { const x = L.x0 + (q % w) / 2, z = L.z0 + ((q / w) | 0) / 2; if (z < -9 && L.dm(x, z) > 1.4) L.parZone[zone(z)].push(x, z); } }
  const terre = (x, z) => L ? L.lit(L.ter, x, z) : -9, sec = p => terre(p.x, p.z) > .12;
  /* le sable le plus proche, à d mètres au plus : on y souffle au sec. Renvoie un point de l'îlot */
  const ilot = (p, d) => { let c = null, b = d; for (const I of ILES) { const e = Math.hypot(I.x - p.x, I.z - p.z), q = I.trou ? Math.abs(e - 7) : Math.max(0, e - I.r * .6); if (q < b && e > .01) { b = q; const k = (I.trou ? 7 : Math.min(e, I.r * .5)) / e; c = [I.x + (p.x - I.x) * k, I.z + (p.z - I.z) * k]; } } return c; };
  const LIEUX = { stele: STELE, soleil: SOLEIL };

  /* ---------- la population du jour ---------- */
  function peuple() {
    if (!(S.etage2 > 0)) return; lieu(); const R = Hasard(S.graine + S.jour * 6007 + 17), j = S.j; S.mo = S.mo.filter(m => m.t !== 'reflet' && !m.nuit); let id = 1; const viv = {}; for (const m of S.mo) { id = Math.max(id, m.id + 1); if (m.e) viv[m.t + m.zo] = (viv[m.t + m.zo] || 0) + 1; }
    const au = zo => { const p = L.parZone[zo], i = ((R() * p.length / 2) | 0) * 2; return [p[i], p[i + 1]]; }, ok = (x, z) => (!ici() || Math.hypot(x - j.x, z - j.z) > 19) && !Duo.tout_pres('etage2', x, z, 19) && Math.hypot(x - STELE.x, z - STELE.z) > 15 && Math.hypot(x - SOLEIL.x, z - SOLEIL.z) > 16, pris = (t, x, z, d) => S.mo.some(m => m.e && m.t === t && Math.hypot(m.hx - x, m.hz - z) < d), met = (t, zo, x, z, o = {}) => { const m = { id: id++, e: 2, t, zo, x, z, hx: x, hz: z, a: R() * TAU, pv: MONSTRES[t].pv, et: 'calme', tm: R() * 3, al: R(), ...o }; nettoie(m); S.mo.push(m); };
    for (const zo of [4, 5, 6]) {
      const P = PEUPLE2[zo], reste = t => P[t] - (viv[t + zo] || 0); let n = reste('sterne'); for (let e = 0; n > 0 && e < 4000; e++) { const [x, z] = au(zo); if (!ok(x, z) || pris('sterne', x, z, e < 2500 ? 13 : 7)) continue; const g = Math.min(n, zo === 4 ? 2 + ((R() * 3) | 0) : zo === 5 ? 3 + ((R() * 3) | 0) : 4 + ((R() * 4) | 0)), me = id; for (let i = 0; i < g; i++) met('sterne', zo, x + R() - .5, z + R() - .5, { me, hx: x, hz: z }); n -= g; }
      n = reste('heron'); for (let e = 0; n > 0 && e < 4000; e++) { const [x, z] = au(zo); if (!ok(x, z) || terre(x, z) > -.2 || L.d(x, z) < 1 || pris('heron', x, z, zo > 4 && R() < .3 ? 4.5 : 9)) continue; met('heron', zo, x, z); n--; }
      n = reste('raie'); for (let e = 0; n > 0 && e < 4000; e++) { const [x, z] = au(zo); if (!ok(x, z) || L.dm(x, z) < 6 || pris('raie', x, z, e < 2500 ? 22 : 12)) continue; met('raie', zo, x, z); n--; }
      n = reste('etoile'); for (let e = 0; n > 0 && e < 4000; e++) { const [x, z] = au(zo); if (!ok(x, z) || terre(x, z) > -1 || L.d(x, z) < 1.2 || pris('etoile', x, z, 13)) continue; met('etoile', zo, x, z); n--; }
    } S.tas2 = L.tas.map((_, i) => Math.max((S.tas2 || [])[i] || 0, 3));
  }
  /* quand la nuit tombe, d'autres étoiles se posent, jusqu'à l'aube */
  function etoilesDeNuit() { let id = 1; for (const m of S.mo) id = Math.max(id, m.id + 1); const j = S.j; for (let i = 0, e = 0; i < 9 && e < 400; e++) { const a = rnd() * TAU, d = 9 + rnd() * 34, x = j.x + Math.sin(a) * d, z = j.z + Math.cos(a) * d; if (L.dm(x, z) < 2 || terre(x, z) > -.8 || L.d(x, z) < 1.2 || !marchable(x, z) || S.mo.some(m => m.t === 'etoile' && Math.hypot(m.x - x, m.z - z) < 7)) continue; const m = { id: id++, e: 2, t: 'etoile', zo: zone(z), x, z, hx: x, hz: z, a: 0, pv: 1, et: 'calme', tm: 1, al: rnd(), nuit: 1 }; nettoie(m); S.mo.push(m); i++; } }
  const marchable = (x, z) => !!L.att[Math.round((z - L.z0) * 2) * L.aw + Math.round((x - L.x0) * 2)];
  /* au repos : où elle vit, et rien d'autre */
  function nettoie(m) { if (m.ba) { m.x = m.ba.x; m.z = m.ba.z; m.ba = null; } m.pl = m.t === 'heron' ? 0 : 1; m.y = m.t === 'sterne' ? 4.5 + m.al * 2.5 : m.t === 'raie' ? 10 : .4; m.et = 'calme'; m.sonne = 0; m.ent = -99; m.v = 0; m.dej = null; }

  /* ---------- l'eau parle ---------- */
  const SONS = [];
  function son(x, z, r, src = 0) { if (!ici()) return; const t = terre(x, z) > .12; if (Duo.invite) Duo.agit.son(x, z, r); else SONS.push({ x, z, r: t ? r * .45 : r, t: .5, src }); dit('ploc', { x, z, r: t ? 0 : r }); }
  /* v : vitesse ; o : { doux, esq, coup } */
  function bruit(p, v, dt, o = {}) { const s = sec(p); let c = v < .45 ? 0 : o.doux && v < 5.2 ? 1.9 : 8 + borne(v - 4.5, 0, 5) * .6; if (s) c = v < .45 ? 0 : o.doux ? 0 : 2.4; if (o.esq) c = s ? 4 : 12.5; if (o.coup) c = Math.max(c, s ? 4.5 : 9); p.on = c >= (p.on || 0) ? c : Math.max(c, (p.on || 0) - dt * 8); }
  const gens = () => { const Q = (M.allies || []).filter(g => g.pv > 0 && g.lieu === 'etage2'); if (!M.fin && !M.terre && S.j.pv > 0) Q.push(S.j); return Q; };
  /* ce qui trouble l'eau à portée : quelqu'un, ou une pierre qui tombe. f : finesse de l'oreille */
  function entend(m, f) { const nu = S.h > 1 ? 1.25 : 1; let c = null, b = 1e9; const prof = m.pl === 1 ? m.y * .5 : 0; /* plus elle nage profond, moins elle entend */ for (const p of gens()) { const d = Math.hypot(p.x - m.x, p.z - m.z, prof); if (d < Math.max((p.on || 0) * f * nu, m.pl || m.ba ? 0 : .8) && d < b) { b = d; c = p; } } for (const s of SONS) { const d = Math.hypot(s.x - m.x, s.z - m.z); if (s.src !== m.id && d < s.r * f * nu && d * .7 < b) { b = d * .7; c = s; } } if (!c) return null; m.ent = S.joue; m.lx = c.x; m.lz = c.z; m.pie = c.r ? 1 : 0; if (m.pie && !S.vus.pierre2) dit('pierre2'); return c; }
  const depuis = m => S.joue - (m.ent ?? -99);
  function perd(m) { const p = S.j, d = dist(m, p); m.et = 'calme'; m.tm = 1 + rnd() * 3; if (d < 9) dit('perdu', { x: m.x, z: m.z, mt: m.t, d }); }

  /* ---------- frapper ---------- */
  const seg = (p, x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, k = borne(((p.x - x0) * dx + (p.z - z0) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(p.x - x0 - dx * k, p.z - z0 - dz * k); };
  const pousse = (p, ux, uz, q) => { L.bouge(p, ux * q, uz * q, RAYON); if (p === S.j) p.but = null; };
  /* tous ceux que le coup traverse, une seule fois chacun. Renvoie le nombre de blessés */
  function fauche(m, x0, z0, x1, z1, l, q, o) { let n = 0; const D = m.dej = m.dej || new Set(), a = Math.hypot(x1 - x0, z1 - z0) || 1; for (const p of gens()) { if (D.has(p) || seg(p, x0, z0, x1, z1) > l) continue; D.add(p); if (Sim.mord(m, p, q * alea(.9, 1.1), o)) { n++; if (o.pousse) pousse(p, (x1 - x0) / a, (z1 - z0) / a, o.pousse); } } return n; }
  function souffle(m, x, z, r, q, o) { let n = 0; for (const p of gens()) { const d = Math.hypot(p.x - x, p.z - z); if (d > r) continue; if (Sim.mord(m, p, q * alea(.9, 1.1) * (d < r * .55 ? 1 : .7), o)) { n++; if (o.pousse) pousse(p, (p.x - x) / (d || 1), (p.z - z) / (d || 1), o.pousse); } } return n; }
  /* ce que vaut un coup sur chacune : [force, point vital, ricoche] */
  function touche(m, q, o, crit, vital) {
    const c = o.contondant || 0, bas = m.sonne > 0; if (m.t === 'sterne') return [o.loin ? q * .8 : q, vital || (bas || m.et === 'recup') && rnd() < .4 + crit * 1.8 || rnd() < crit * .5, false];
    if (m.t === 'heron') { if (vital || m.et === 'plante' || bas) return [q, true, false]; if (o.loin) return [q * .6, rnd() < .3, false]; m.jb = (m.jb || 0) + q * (.3 + c * 1.7); if (m.jb > 95 && m.et !== 'lance') { m.jb = 0; genou(m); } return [q * (.22 + c * .3), false, false]; }   /* de près, on n'atteint que ses pattes : la masse le fait plier */
    if (m.t === 'raie') { const e = m.et === 'echoue' || bas; return [o.loin || !e ? q * .5 : q, e && (vital || rnd() < .3 + crit * 1.2), false]; }
    if (m.t === 'reflet') return [q, vital || rnd() < (bas || m.et === 'recup' ? .3 + crit : crit * .4), false]; return [q, vital, false];
  }
  function genou(m) { if (m.ba) return; m.ba = { x: m.x, z: m.z }; m.x += Math.sin(m.a) * 1.25; m.z += Math.cos(m.a) * 1.25; m.sonne = 2.8; m.et = 'recup'; m.tm = .3; dit('genou', { m: m.id, x: m.x, z: m.z }); }
  /* blessée, elle sait d'où ça vient, et sa volée aussi */
  function alerte(m, P) { m.ent = S.joue; m.lx = P.x; m.lz = P.z; if (m.et === 'calme') reveille(m); }
  function recul(m, P, o) { if (m.t !== 'sterne' && m.t !== 'reflet' || !o.rec) return; const l = Math.hypot(m.x - P.x, m.z - P.z) || 1, k = o.rec / (m.t === 'reflet' ? 4.5 : 2.4); m.px = (m.x - P.x) / l * k; m.pz = (m.z - P.z) / l * k; if (m.t === 'reflet' && m.et === 'arme' && o.contondant) m.tm += .12; }
  function reveille(m) { if (m.t === 'sterne') { let n = 0; for (const s of S.mo) if (s.e && s.me === m.me && s.t === 'sterne' && s.et === 'calme') { s.et = 'guet'; s.tm = .35 + rnd() * .5; s.lx = m.lx; s.lz = m.lz; s.ent = m.ent; n++; } dit('sternes', { x: m.x, z: m.z, n }); } else if (m.t === 'heron') { m.et = 'guet'; m.tm = .85; dit('heron', { m: m.id, x: m.x, z: m.z }); } else if (m.t === 'raie') { m.et = 'monte'; m.tm = 9; dit('raie', { m: m.id, x: m.x, z: m.z }); } }

  /* ---------- chacune à sa façon ---------- */
  /* voler dans le reflet : rien ne l'arrête, sauf le bord du monde */
  function vole(m, x, z, v, dt, tr = 4) { const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz); if (d < .05) return d; Sim.tourne(m, angle(dx, dz), dt, tr); const q = Math.min(v * dt, d), a = Math.abs(ecart(angle(dx, dz), m.a)) > 1.4 ? .45 : 1; m.x += (dx / d * .55 + Math.sin(m.a) * .45) * q * a; m.z += (dz / d * .55 + Math.cos(m.a) * .45) * q * a; m.v = v; return d; }
  const vers = (v, b, q) => v + borne(b - v, -q, q);
  function bete(m, D, dt) { if (m.sonne > 0) { m.v = 0; return; } (m.t === 'sterne' ? sterne : m.t === 'heron' ? heron : m.t === 'raie' ? raie : m.t === 'etoile' ? etoile : reflet)(m, D, dt); }

  /* Sterne Rasoir : elle tourne sous vos pieds, pique vers la surface, jaillit à hauteur de poitrine, puis reste posée un instant. C'est là qu'on la tue */
  function sterne(m, D, dt) {
    const c = entend(m, 1), t = S.joue; if (m.et === 'calme') { const a = t * (.42 + m.al * .2) + m.al * TAU, r = 2 + m.al * 2.6; vole(m, m.hx + Math.sin(a) * r, m.hz + Math.cos(a) * r, 4, dt); m.y = vers(m.y, 4.4 + m.al * 2.6 + Math.sin(t * .9 + m.id) * .5, dt * 2); if (c) reveille(m); return; }
    if (m.et === 'guet') { m.y = vers(m.y, 3.6, dt * 3); vole(m, m.lx, m.lz, 5, dt); if (m.tm <= 0) { m.et = 'tourne'; m.tm = alea(.3, 1.5); m.cote = rnd() < .5 ? -1 : 1; } return; }
    if (m.et === 'tourne') {
      if (depuis(m) > 3.6) { m.hx = mel(m.hx, m.x, .3); m.hz = mel(m.hz, m.z, .3); return perd(m); } const a = t * 1.15 * m.cote + m.al * TAU; vole(m, m.lx + Math.sin(a) * 4.6, m.lz + Math.cos(a) * 4.6, D.v * 1.15, dt, 7); m.y = vers(m.y, 3 + m.al * 1.4, dt * 4); const Q = S.mo.filter(s => s.t === 'sterne' && s.et !== 'calme' && Math.abs(s.x - m.lx) < 14 && Math.abs(s.z - m.lz) < 14), jet = Math.min(m.zo > 5 ? 3 : m.zo > 4 ? 2 : 1, 1 + ((Q.length / 4) | 0)); if (m.tm > 0 || depuis(m) > 1.1 || Q.filter(s => s.et === 'arme' || s.et === 'bond').length >= jet) return;
      // d'où jaillir ? De l'eau libre, à trois mètres, en ligne droite
      const b0 = angle(m.x - m.lx, m.z - m.lz); for (let i = 0; i < 9; i++) { const b = b0 + (i % 2 ? 1 : -1) * ((i + 1) >> 1) * .38, x = m.lx + Math.sin(b) * 3.3, z = m.lz + Math.cos(b) * 3.3; if (terre(x, z) > -.05 || L.d(x, z) < .5 || !L.libre(x, z, m.lx, m.lz, .22)) continue; m.et = 'arme'; m.tm = .78; m.sx = x; m.sz = z; dit('pique', { m: m.id, x, z }); return; } m.tm = .7; return;
    }
    if (m.et === 'arme') { const k = Math.min(1, dt / Math.max(.05, m.tm - .16)); m.x += (m.sx - m.x) * k; m.z += (m.sz - m.z) * k; m.y = vers(m.y, .25, dt * 5.4); if (c && !c.r && m.tm > .16) { m.lx = c.x; m.lz = c.z; } Sim.tourne(m, angle(m.lx - m.x, m.lz - m.z), dt, 14); m.v = 6; if (m.tm <= 0) { m.x = m.sx; m.z = m.sz; m.a = angle(m.lx - m.x, m.lz - m.z); m.et = 'bond'; m.tm = .46; m.pl = 0; m.y = .9; m.dej = null; m.mordu = 0; m.v = 15; dit('jaillit', { m: m.id, x: m.x, z: m.z, a: m.a }); } return; }
    if (m.et === 'bond') { const q = 14.8 * dt, x = m.x, z = m.z, f = L.bouge(m, Math.sin(m.a) * q, Math.cos(m.a) * q, .3); if (fauche(m, x, z, m.x, m.z, .82, D.pique, { k: 'aile', saigne: 6 })) m.mordu = 1; if (f < q * .4 && m.tm > .08) { m.et = 'recup'; m.sonne = 2.3; m.tm = .6; m.y = 0; dit('assomme', { x: m.x, z: m.z, m: m.id }); return; } if (m.tm <= 0) { m.et = 'recup'; m.y = 0; m.tm = (m.mordu ? .75 : 1.35) + (sec(m) ? 1.2 : 0); m.gl = 5; dit('posee', { x: m.x, z: m.z, s: sec(m) ? 1 : 0 }); } return; }
    if (m.et === 'recup') { m.v = 0; if (m.gl > .1) { L.bouge(m, Math.sin(m.a) * m.gl * dt, Math.cos(m.a) * m.gl * dt, .3); m.gl *= Math.exp(-dt * 5); } if (m.tm <= 0) { m.et = 'replonge'; m.tm = .34; } return; }
    if (m.et === 'replonge') { m.y = Math.sin(borne(1 - m.tm / .34, 0, 1) * Math.PI) * .7; if (sec(m)) { const g = L.grad(m.x, m.z, L.ter); L.bouge(m, -g[0] * 7 * dt, -g[1] * 7 * dt, .3); if (m.tm <= 0 && terre(m.x, m.z) > -.05) m.tm = .1; } if (m.tm <= 0) { m.pl = 1; m.y = .6; m.et = 'tourne'; m.tm = alea(1.3, 2.7); dit('plonge', { x: m.x, z: m.z, r: 1 }); } }
  }

  /* Héron Lancier : une statue. Il frappe là où l'eau a bougé, et son bec reste planté. Alors sa tête est à votre portée */
  const PORTEE = 5.6;
  function heron(m, D, dt) {
    const c = entend(m, 1.15), dl = angle((m.lx ?? m.x) - m.x, (m.lz ?? m.z + 1) - m.z), d = Math.hypot((m.lx ?? 99) - m.x, (m.lz ?? 99) - m.z), dt2 = depuis(m); if (m.et !== 'plante' && m.ba) { m.x = m.ba.x; m.z = m.ba.z; m.ba = null; }
    if (m.et === 'calme') { m.pas = (m.pas || 0) - dt; if (m.pas > 0) { Sim.tourne(m, m.da, dt, 1.4); Sim.marche(m, m.a, .85, dt); } else { m.v = 0; if (m.tm <= 0) { m.tm = alea(4, 11); if (rnd() < .5) { m.pas = alea(.9, 2); m.da = Math.hypot(m.hx - m.x, m.hz - m.z) > 5 ? angle(m.hx - m.x, m.hz - m.z) : alea(TAU); } } } if (c) reveille(m); return; }
    /* un seul Héron avance à la fois (deux dans le Grand Miroir) : les autres se tournent, et attendent leur tour */
    if (m.et === 'guet') { m.v = 0; Sim.tourne(m, dl, dt, 3); if (m.tm <= 0) { if (dt2 < 1.3) { let n = 0; for (const o of S.mo) if (o !== m && o.t === 'heron' && o.et !== 'calme' && o.et !== 'guet' && Math.hypot(o.lx - m.lx, o.lz - m.lz) < 6) n++; if (n >= (m.zo > 5 ? 2 : 1)) { m.tm = .5; return; } m.et = 'approche'; m.tm = .2; } else if (dt2 > 2.3) perd(m); } return; }
    if (m.et === 'approche') {
      if (dt2 > 2.4) { m.et = 'guet'; m.tm = 1.1; dit('cherche', { m: m.id, x: m.x, z: m.z }); return; } if (Math.hypot(m.x - m.hx, m.z - m.hz) > 34) { m.hx = m.x; m.hz = m.z; }
      const f = Math.abs(ecart(dl, m.a)); if (d > 4.7) { const v = c && c === S.j && !L.libre(m.x, m.z, m.lx, m.lz, .4) ? Sim.suivre(m, S.j, dl) : dl; Sim.tourne(m, v, dt, 3.2); Sim.marche(m, m.a, D.v * (f > 1 ? .4 : 1), dt); } else { m.v = 0; Sim.tourne(m, dl, dt, 3.4); }
      m.pr = d < 2 ? (m.pr || 0) + dt : Math.max(0, (m.pr || 0) - dt); if (m.pr > .65 && m.tm <= .2) { m.pr = 0; m.et = 'aile'; m.tm = .62; dit('aileH', { m: m.id, x: m.x, z: m.z, r: 3 }); return; } if (m.tm <= 0 && d < PORTEE + .5 && f < .3 && dt2 < 1.6) { m.et = 'arme'; m.tm = .82; m.nl = (m.nl || 0) + 1; dit('coude', { m: m.id, x: m.x, z: m.z, l: PORTEE }); } return;
    }
    if (m.et === 'arme') { m.v = 0; if (m.tm > .2) Sim.tourne(m, dl, dt, 3.6); if (m.tm <= 0) { m.et = 'lance'; m.tm = .1; m.dej = null; const x = m.x + Math.sin(m.a) * PORTEE, z = m.z + Math.cos(m.a) * PORTEE; m.tx = x; m.tz = z; m.mordu = fauche(m, m.x + Math.sin(m.a) * .9, m.z + Math.cos(m.a) * .9, x, z, .56, D.lance, { k: 'bec', saigne: 9, pousse: 1.1 }) ? 1 : 0; dit('bec', { m: m.id, x, z, x0: m.x, z0: m.z, s: terre(x, z) > 0 ? 1 : 0 }); son(x, z, 6, m.id); } return; }
    if (m.et === 'lance') { if (m.tm <= 0) { if (m.mordu) { m.et = 'recup'; m.tm = .75; } else { m.ba = { x: m.x, z: m.z }; const g = { x: m.x, z: m.z }, w = 1 - 1.05 / PORTEE; /* le bec est planté ; la tête, un mètre avant */ L.bouge(g, (m.tx - m.x) * w, (m.tz - m.z) * w, .2); m.x = g.x; m.z = g.z; m.et = 'plante'; m.tm = terre(m.x, m.z) > 0 ? 2.3 : 1.5; dit('plante', { m: m.id, x: m.x, z: m.z, d: m.tm }); } } return; }
    if (m.et === 'plante') { m.v = 0; if (m.tm <= 0) { if (m.ba) { m.x = m.ba.x; m.z = m.ba.z; m.ba = null; } m.et = 'recup'; m.tm = .55; } return; }
    if (m.et === 'aile') { m.v = 0; if (m.tm <= 0) { souffle(m, m.x, m.z, 3, D.aile, { k: 'aile', pousse: 2.8 }); dit('balaie', { x: m.x, z: m.z, r: 3 }); m.et = 'recup'; m.tm = .9; } return; }
    m.v = 0; if (m.tm <= 0) { m.et = 'approche'; m.tm = alea(.5, 1.2); }
  }

  /* Raie des Nuées : elle monte de très loin, sous vos pieds, et saute. Si elle retombe sur un îlot, elle est échouée */
  function raie(m, D, dt) {
    const c = entend(m, .95), t = S.joue; if (m.et === 'calme') { const a = t * .17 + m.al * TAU, r = 9 + m.al * 5; vole(m, m.hx + Math.sin(a) * r, m.hz + Math.cos(a) * r * .8, D.v, dt, 1.2); m.y = vers(m.y, 9.5 + Math.sin(t * .4 + m.id) * 1.6, dt * 1.5); if (L.dm(m.x, m.z) < 2) { m.x += (m.hx - m.x) * dt * .3; m.z += (m.hz - m.z) * dt * .3; } if (c) reveille(m); return; }
    if (m.et === 'monte') {
      const d = Math.hypot(m.lx - m.x, m.lz - m.z), pier = terre(m.lx, m.lz) > .1; if (depuis(m) > 3.4 || m.tm <= 0) { m.y = Math.max(m.y, 3); return perd(m); } if (pier) { const a = t * .7 + m.al * TAU; vole(m, m.lx + Math.sin(a) * 8, m.lz + Math.cos(a) * 8, 6.4, dt, 2.4); m.y = vers(m.y, 4.5, dt * 3); return; }
      vole(m, m.lx, m.lz, d > 7 ? 8.2 : 6.9, dt, 3); m.y = vers(m.y, d < 9 ? 2.2 : 5, dt * 3.4); if (d < 1.9 && m.y < 3.4) { m.et = 'arme'; m.tm = 1.05; const p = m.pie ? null : S.j, v = p && dist(p, { x: m.lx, z: m.lz }) < 1.5 ? .2 : 0; m.sx = m.lx + (v ? S.j.mvx / Math.max(dt, .001) * v : 0); m.sz = m.lz + (v ? S.j.mvz / Math.max(dt, .001) * v : 0); dit('souleve', { m: m.id, x: m.sx, z: m.sz, r: D.gueule }); } return;
    }
    if (m.et === 'arme') { const k = Math.min(1, dt * 5); m.x += (m.sx - m.x) * k; m.z += (m.sz - m.z) * k; m.y = vers(m.y, .5, dt * 2.6); m.v = 2; if (m.tm <= 0) { m.et = 'bond'; m.tm = 1.2; m.pl = 0; m.y = .3; m.dej = null; dit('saute', { m: m.id, x: m.x, z: m.z, r: D.gueule }); m.mordu = souffle(m, m.x, m.z, D.gueule, D.saut, { k: 'raie', pousse: 2.4, saigne: 4 }) ? 1 : 0; } return; }
    if (m.et === 'bond') { const u = 1 - borne(m.tm / 1.2, 0, 1), q = 6.4 * dt, x = m.x + Math.sin(m.a) * q, z = m.z + Math.cos(m.a) * q; if (L.dm(x, z) > 2.2) { m.x = x; m.z = z; } m.y = Math.sin(u * Math.PI) * 3.4 + .2; m.v = 6; if (m.tm <= 0) { const ux = Math.sin(m.a), uz = Math.cos(m.a), I = Math.max(...[[0, 0], [1.5, 0], [-1.5, 0], [0, 2.1], [0, -2.1]].map(([p, q]) => terre(m.x + ux * p + uz * q, m.z + uz * p - ux * q))); if (I > -.35) { m.et = 'echoue'; m.tm = D.echoue; m.y = .12; m.fo = 1.9; m.v = 0; dit('echoue', { m: m.id, x: m.x, z: m.z }); } else { souffle(m, m.x, m.z, 3.2, D.retombe, { k: 'raie', pousse: 1.8 }); dit('retombe', { x: m.x, z: m.z, r: 3.4 }); fond(m); } } return; }
    if (m.et === 'echoue') { m.v = 0; m.fo -= dt; if (m.fo < .55 && !m.arc) { m.arc = 1; dit('fouet', { m: m.id, x: m.x, z: m.z, a: m.a + Math.PI, r: 4.4 }); } if (m.fo <= 0) { m.fo = 2.1; m.arc = 0; for (const p of gens()) { const e = Math.hypot(p.x - m.x, p.z - m.z); if (e < 4.4 && e > .6 && Math.abs(ecart(angle(p.x - m.x, p.z - m.z), m.a + Math.PI)) < .95) Sim.mord(m, p, D.queue, { k: 'queue', saigne: 5 }); } } if (m.tm <= 0) { m.arc = 0; dit('retombe', { x: m.x, z: m.z, r: 2.4 }); fond(m); } return; }
    if (m.et === 'fond') { m.y = vers(m.y, 9, dt * 3); vole(m, m.sx, m.sz, 7, dt, 2); if (m.tm <= 0) { m.et = 'monte'; m.tm = 9; m.ent = S.joue - 2; } }
  }
  function fond(m) { m.pl = 1; m.y = 1.4; m.et = 'fond'; m.tm = alea(2.6, 4.4); const a = rnd() * TAU; m.sx = m.x + Math.sin(a) * 15; m.sz = m.z + Math.cos(a) * 15; }

  /* Étoile Filante : il suffit de se pencher, à condition que l'eau n'ait pas bougé */
  function etoile(m, D, dt) {
    m.y = .4; if (m.et === 'fuit') { const q = 12.5 * dt, x = m.x + Math.sin(m.a) * q, z = m.z + Math.cos(m.a) * q; if (L.dm(x, z) > 1.5 && terre(x, z) < -.4) { m.x = x; m.z = z; } else m.a += 1.3; m.v = 12; if (m.tm <= 0) { m.et = 'calme'; m.tm = 1.5; m.hx = m.x; m.hz = m.z; m.v = 0; if (m.fui > 3) { S.mo.splice(S.mo.indexOf(m), 1); dit('sombre', { x: m.x, z: m.z }); } } return; }
    const a = S.joue * .3 + m.al * TAU; m.x += (m.hx + Math.sin(a) * .7 - m.x) * Math.min(1, dt); m.z += (m.hz + Math.cos(a * 1.3) * .7 - m.z) * Math.min(1, dt); m.v = 0; const c = entend(m, .55); if (c) { m.et = 'fuit'; m.tm = alea(.8, 1.25); m.fui = (m.fui || 0) + 1; m.a = angle(m.x - c.x, m.z - c.z) + alea(-.7, .7); dit('file', { x: m.x, z: m.z }); }
  }
  const etoilePres = (d = 1.5) => { let c = null; for (const m of S.mo) if (m.t === 'etoile' && m.et === 'calme') { const e = dist(m, S.j); if (e < d) { d = e; c = m; } } return c; };
  function cueille() { const m = etoilePres(); if (!m) return false; m.pl = 0; Sim.effort('d', 2.4); dit('cueille', { x: m.x, z: m.z }); Sim.blesse(m, 9, { k: 'mains', vital: 1, eff: null }); return true; }

  /* ---------- le Reflet : au-dessus du soleil, celui qui vous imite s'arrête ---------- */
  const dessus = p => Math.hypot(p.x - SOLEIL.x, p.z - SOLEIL.z) <= 5;
  /* chacun a son ombre, et une seule (2.5, Aurélien) : qui l'a vaincue, ou qui l'a vu vaincre par un autre, peut aller à l'étage 3 (p.om). Perdue ou fuie, elle attend toujours */
  function vaincu(k) { const p = k === 'elias' ? M.ail ? M.ail.j : S.j : Camp.de(k); if (!p) return; p.om = 1; if (k === 'elias') S.reflets = (S.reflets || 0) + 1; dit('ombre', { k }); }
  /* une partie d'avant la 2.5 : ceux qui étaient déjà passés par le soleil n'ont plus rien à prouver */
  function ombres() { const j = S.j, v = j.om === undefined; if (v) j.om = (S.reflets || 0) > 0 || S.etage3 > 0 || (S.tue.reflet || 0) > 0 ? 1 : 0; for (const g of S.gens) if (g.om === undefined) { const T = g.tue || {}; g.om = v && S.etage3 > 0 && (g.os || g.arme > 4 || g.lieu === 'etage3' || ['reflet', ...CLASSES3, 'boss'].some(k => T[k] > 0)) ? 1 : 0; } }
  function duel() {
    if (S.mo.some(m => m.t === 'reflet')) { M.duel = 0; return; } const j = S.j, F = Duo.ami(), prets = g => g.vivant && g.lieu === 'etage2' && !(g.terre > 0);
    /* Elias d'abord, avec ceux qui l'accompagnent ; sinon l'ami, pour son propre compte (2.2). Seuls se lèvent les reflets jamais vaincus */
    const GE = !M.ail && !M.fin && !M.terre && dessus(j) ? [['elias', j], ...S.gens.filter(g => g.grp === 'elias' && !g.avec && prets(g) && dist(g, j) < 13).map(g => [g.k, g])].filter(([, p]) => !p.om) : [], E = GE.length > 0, GA = !E && F && prets(F) && F.pv > 0 && dessus(F) ? [[F.k, F], ...Camp.suite(F.k).filter(g => prets(g) && dist(g, F) < 13).map(g => [g.k, g])].filter(([, p]) => !p.om) : [], A = GA.length > 0; if (!E && !A) { M.duel = 0; return; } M.duel = (M.duel || 0) + 1; if (M.duel < 12) return; let id = 1; for (const m of S.mo) id = Math.max(id, m.id + 1);
    const L2 = E ? GE : GA; L2.forEach(([k, p], i) => { const a = (p.a || 0) + (i ? (i > 1 ? 1 : -1) * .9 : 0), n = Math.min(8, S.reflets || 0), m = { id: id++, e: 2, t: 'reflet', qui: k, zo: 6, x: p.x + Math.sin(a) * 2.8, z: p.z + Math.cos(a) * 2.8, a: a + Math.PI, al: rnd(), et: 'nait', tm: 2.5 + i * .5, pl: 1, y: 0, hx: SOLEIL.x, hz: SOLEIL.z, cdE: 1, cdR: 5, nb: 0 };
      if (k === 'elias') { const A = Sim.armeDe(), c = Sim.cadence(A), s = j.st; Object.assign(m, { arme: j.arme, pv: Math.round(Math.max(60, Sim.puissance(A) / c * REFLET.duree * (1 + .1 * n))), q: REFLET.part * s.pvm / s.red * (1 + .05 * n), por: A.por, demi: Math.max(.5, Math.min(1.1, A.demi + .15)), arm: borne(c * .55, .34, .62), vit: s.vit * .88, ess: Math.round(borne(j.ess, REFLET.min, REFLET.max)), ful: j.comp ? 1 : 0 }); }
      else { const O = Camp.arme(p), s = Camp.stat(p); let b = O.b * Camp.LAME[p.arme]; for (const q in O.sc) b *= 1 + O.sc[q] * s[q]; /* 2.3 : une panoplie est le rang 5, qui manquait ici ; la vie du Reflet n'était plus un nombre, et il ne mourait jamais. L'ami dit lui-même ce que valent ses coups */ const fo = Duo.pilote(p) && Duo.dps ? Duo.dps * REFLET.duree : b / O.cad * 20; Object.assign(m, { arme: p.arme > 4 && p.pan ? PANOPLIES[p.pan].arme : p.arme ? p.lame || DIX[k].arme : 'mains', pv: Math.round(Math.max(90, fo)), q: REFLET.part * s.pvm / s.red, por: O.loin ? 1.7 : O.por, demi: .7, arm: .5, vit: s.vit * .95, ess: Duo.pilote(p) ? Math.round(borne(p.ess, REFLET.min, REFLET.max)) : REFLET.autre, ful: 0 }); } m.pvm = m.pv; S.mo.push(m); }); M.duel = 0; if (E) disent('reflet', 1.4); dit('reflet', { x: L2[0][1].x, z: L2[0][1].z, n: L2.length });
  }
  function reflet(m, D, dt) {
    const j = S.j, src = m.qui === 'elias' ? j : Camp.de(m.qui); if (m.et === 'nait') { m.v = 0; if (src) Sim.tourne(m, angle(src.x - m.x, src.z - m.z), dt, 3); m.y = -1.9 * borne((m.tm - .2) / 1.3, 0, 1); if (m.tm < 1.5 && m.pl) { m.pl = 2; dit('leve2', { m: m.id, x: m.x, z: m.z }); } if (m.tm <= 0) { m.pl = 0; m.y = 0; m.et = 'approche'; m.tm = alea(.5, .9); m.cote = 1; } return; }
    const G = gens(); let c = G.includes(src) ? src : null, d = c ? dist(c, m) : 1e9; if (!c) for (const p of G) { const e = dist(p, m); if (e < d) { d = e; c = p; } } /* il suit celui qu'il imite ; un ami répond du sien */ if (!c || dist(src && Duo.pilote(src) ? src : src && src.avec ? Camp.mene(src) : j, m) > 27) { S.mo.splice(S.mo.indexOf(m), 1); dit('sombre', { x: m.x, z: m.z }); return; }
    const dir = angle(c.x - m.x, c.z - m.z), vf = m.fu > 0 ? 1.55 : 1; m.cdE -= dt; m.cdR -= dt; m.fu = Math.max(0, (m.fu || 0) - dt); if (m.ful && m.cdR <= 0 && m.pv < m.pvm * .75) { m.fu = 2.6; m.cdR = 12; dit('fulR', { m: m.id, x: m.x, z: m.z }); }
    if (m.esq > 0) { m.esq -= dt; L.bouge(m, Math.sin(m.ed) * 12.5 * dt, Math.cos(m.ed) * 12.5 * dt, RAYON); m.v = 0; return; }
    // il lit l'élan de celui dont il est le reflet, et s'écarte
    if (c === j && j.att && !j.att.fait && d < (Sim.armeDe().por || 1.5) + 1 && m.cdE <= 0 && (m.et === 'approche' || m.et === 'recup' && m.tm < .3) && rnd() < dt * 11) { m.esq = .27; m.cdE = 1.9 / vf; m.ed = dir + (rnd() < .5 ? 1.75 : -1.75); m.et = 'approche'; m.tm = .22; dit('esquiveR', { x: m.x, z: m.z }); return; }
    if (m.et === 'approche') { Sim.tourne(m, dir, dt, 12); const v = m.vit * vf; if (d > m.por + .75) Sim.marche(m, dir, v, dt); else { const k = d < m.por * .75 ? -.7 : .1, a = Math.atan2(Math.sin(dir) * k + Math.cos(dir) * m.cote * .8, Math.cos(dir) * k - Math.sin(dir) * m.cote * .8); Sim.marche(m, a, v * .5, dt); if (rnd() < dt * .7) m.cote = -m.cote; } if (m.tm <= 0 && d < m.por + .85) { m.et = 'arme'; m.tm = m.arm / vf; m.nb = m.pv < m.pvm * .5 ? 2 : 1; dit('armeR', { m: m.id, x: m.x, z: m.z }); } return; }
    if (m.et === 'arme') { m.v = 0; if (m.tm > .1) Sim.tourne(m, dir, dt, 9); if (m.tm <= 0) { L.bouge(m, Math.sin(m.a) * .55, Math.cos(m.a) * .55, RAYON); m.coup = S.joue; const e = dist(c, m); let ok = false; if (e < m.por + .45 && Math.abs(ecart(angle(c.x - m.x, c.z - m.z), m.a)) < m.demi + .25) ok = Sim.mord(m, c, m.q * alea(.92, 1.08), { k: 'reflet', saigne: 3 }); dit('coupR', { m: m.id, x: m.x, z: m.z, a: m.a, por: m.por, arme: m.arme }); if (!ok && c === j && j.iv > 0) { m.nb = 0; m.et = 'recup'; m.tm = 1.15; return; } if (m.nb-- > 0) { m.et = 'arme'; m.tm = m.arm * .72 / vf; } else { m.et = 'recup'; m.tm = alea(.6, .95) / vf; } } return; }
    m.v = 0; if (m.tm <= 0) { m.et = 'approche'; m.tm = alea(.25, .8); }
  }

  /* ce que disent ceux qui descendent avec Elias, une seule fois chacun (CIEUX, dans paroles.js) */
  const mots = []; function disent(quoi, t = 1) { const D = S.dits = S.dits || {}; for (const g of S.gens) { const cle = quoi + g.k; if (g.grp !== 'elias' || !g.vivant || g.lieu !== 'etage2' || g.terre > 0 || D[cle]) continue; D[cle] = S.jour; mots.push([t, g.k, CIEUX[g.k][quoi]]); t += 4.6; } }
  /* ---------- un instant ---------- */
  /* un reflet ne reste pas là sans celui qu'il imite : parti trop loin, remonté au camp, ou tombé */
  function orphelins() { for (const m of S.mo.filter(m => m.t === 'reflet')) { const s = m.qui === 'elias' ? null : Camp.de(m.qui), a = s && Duo.pilote(s), p = a ? s.lieu === 'etage2' ? s : null : s && s.avec ? Camp.lieuM(s) === 'etage2' ? Camp.mene(s) : null : M.ail ? null : S.j; if (p && dist(p, m) < 29) continue; S.mo.splice(S.mo.indexOf(m), 1); dit('sombre', { x: m.x, z: m.z }); } }
  function pas(dt) {
    if (!ici()) return; orphelins(); for (let i = mots.length - 1; i >= 0; i--) if ((mots[i][0] -= dt) <= 0) { const [, k, t] = mots.splice(i, 1)[0], g = Camp.de(k); if (g && g.lieu === 'etage2') Camp.parle(g, t, 5.5); } if (!M.ail && Math.hypot(S.j.x - STELE.x, S.j.z - STELE.z) < 9.5) disent('camp', .6); for (let i = SONS.length - 1; i >= 0; i--) if ((SONS[i].t -= dt) <= 0) SONS.splice(i, 1); const j = S.j; duel(); if ((V.ro = (V.ro || 0) - dt) <= 0 && j.on > 5 && (j.v > 1 || j.esq > 0)) { V.ro = .75; dit('ronde', { x: j.x, z: j.z, r: j.on * (S.h > 1 ? 1.25 : 1) }); } if (S.h > 1 && S.nuit2 !== S.jour) { S.nuit2 = S.jour; etoilesDeNuit(); dit('nuit2'); } if (M.ail) return; const z = zone(j.z); if (z > (S.prof2 || 3)) { S.prof2 = z; dit('zoneCiel', { z }); }
    if (!S.vus.raie && S.mo.some(m => m.t === 'raie' && dist(m, j) < 9)) dit('vueRaie'); if (S.etage2 > 0 && Math.hypot(j.x - SOLEIL.x, j.z - SOLEIL.z) < SOLEIL.r) dit('soleil');
  }
  /* franchir le voile de l'étage 1 */
  function arrive() { if (!(S.etage2 > 0)) { S.etage2 = 1; peuple(); dit('ciel', { premier: 1 }); } else dit('ciel', {}); SONS.length = mots.length = 0; S.j.on = 0; disent('voit'); }
  function eveille() { if (S.etage2 > 1) return false; S.etage2 = 2; dit('steleR'); return true; }
  const reprend = () => { SONS.length = mots.length = 0; V.ro = 0; M.duel = 0; if (S.etage2 > 0) { lieu(); if (!S.tas2) S.tas2 = L.tas.map(() => 3); } };

  /* ---------- en mots ---------- */
  const ou = g => { if (Math.hypot(g.x - STELE.x, g.z - STELE.z) < 12) return 'près de la stèle renversée'; if (Math.hypot(g.x - SOLEIL.x, g.z - SOLEIL.z) < 12) return 'au-dessus du soleil'; return 'dans ' + NOMS[zone(g.z)]; }, endroit = g => ou(g).replace(/^dans /, '');
  const silence = () => { const o = S.j.on || 0; return o < .6 ? 'L’eau dort' : o < 4 ? 'À peine une ride' : `L’eau vous trahit à ${Math.round(o * (S.h > 1 ? 1.25 : 1))} m`; };
  return { vaincu, ombres, lieu, peuple, nettoie, bete, touche, alerte, recul, bruit, son, pas, arrive, eveille, reprend, cueille, etoilePres, terre, sec, ilot, zone, marchable, ou, endroit, silence, NOMS, STELE, SOLEIL, LIEUX, ILES, BORD, PORTEE, get L() { return L; } };
})();
