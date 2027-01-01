'use strict';
/* PREMIER ÉVEILLÉ — les lieux : forme des grottes, distance aux parois, déplacements, regard, chemins des monstres.
   Repère : x vers la droite, z vers la caméra. On entre dans l'étage par le sud (z = 0) et on s'enfonce vers le nord (z négatif). Aucun appel à Three.js ici : tout s'essaie dans Node. */
const Hasard = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const borne = (v, a, b) => v < a ? a : v > b ? b : v, mel = (a, b, t) => a + (b - a) * t, liss = (a, b, x) => { x = borne((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const h2 = (i, j, g = 0) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(g, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const bruit2 = (x, y, g = 0) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mel(mel(h2(i, j, g), h2(i + 1, j, g), u), mel(h2(i, j + 1, g), h2(i + 1, j + 1, g), u), v); };
const fbm = (x, y, g = 0, n = 3) => { let s = 0, a = .5, t = 0; for (let k = 0; k < n; k++) { s += a * bruit2(x, y, g + k); t += a; a *= .5; x *= 2.03; y *= 2.03; } return s / t; };

const Carte = (() => {
  const PAS = .25;
  /* transformée de distance exacte (Felzenszwalb), en cases, au carré */
  function edt(src, w, h) {
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), G = new Float32Array(src);
    const un = m => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < m; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - (f[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; const r = q - v[k]; d[q] = r * r + f[v[k]]; } };
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = G[y * w + x]; un(h); for (let y = 0; y < h; y++) G[y * w + x] = d[y]; }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = G[y * w + x]; un(w); for (let x = 0; x < w; x++) G[y * w + x] = d[x]; } return G;
  }
  class Lieu {
    constructor(nom, x0, z0, x1, z1, ouvert) {
      this.nom = nom; this.x0 = x0; this.z0 = z0; this.x1 = x1; this.z1 = z1; const w = this.w = Math.round((x1 - x0) / PAS) + 1, h = this.h = Math.round((z1 - z0) / PAS) + 1, a = new Float32Array(w * h), b = new Float32Array(w * h), o = this.o = new Uint8Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, q = ouvert(x0 + i * PAS, z0 + j * PAS); o[k] = q ? 1 : 0; a[k] = q ? 1e9 : 0; b[k] = q ? 0 : 1e9; }
      this.murs(a, b); this.obs = [];
    }
    murs(a, b) { const { w, h } = this, A = edt(a, w, h), B = edt(b, w, h); this.mur = new Float32Array(w * h); for (let k = 0; k < w * h; k++) this.mur[k] = (A[k] > 0 ? Math.sqrt(A[k]) - .5 : .5 - Math.sqrt(B[k])) * PAS; this.tot = this.mur.slice(); }
    /* obstacles : { x, z, r } ou { x, z, hx, hz, a } ; bas : on voit par-dessus */
    obstacles(L) {
      this.obs = L; this.ver = (this.ver || 0) + 1; const { w, h, tot, mur } = this; for (let k = 0; k < tot.length; k++) tot[k] = Math.min(mur[k], 3);   // au-delà de 3 m, un obstacle n'est plus mesuré : ne jamais annoncer plus de vide que ce qu'on sait
      for (const o of L) { const R = (o.r || Math.hypot(o.hx, o.hz)) + 3, i0 = Math.max(0, Math.floor((o.x - R - this.x0) / PAS)), i1 = Math.min(w - 1, Math.ceil((o.x + R - this.x0) / PAS)), j0 = Math.max(0, Math.floor((o.z - R - this.z0) / PAS)), j1 = Math.min(h - 1, Math.ceil((o.z + R - this.z0) / PAS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Lieu.dobs(o, this.x0 + i * PAS, this.z0 + j * PAS), k = j * w + i; if (d < tot[k]) tot[k] = d; } }
    }
    static dobs(o, x, z) { let dx = x - o.x, dz = z - o.z; if (o.r) return Math.hypot(dx, dz) - o.r; if (o.a) { const c = Math.cos(o.a), s = Math.sin(o.a), t = dx * c - dz * s; dz = dx * s + dz * c; dx = t; } const qx = Math.abs(dx) - o.hx, qz = Math.abs(dz) - o.hz; return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0); }
    lit(F, x, z) { const { w, h } = this, u = borne((x - this.x0) / PAS, 0, w - 1.001), v = borne((z - this.z0) / PAS, 0, h - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * w + i; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + w] * (1 - a) + F[k + w + 1] * a) * b; }
    d(x, z) { return this.lit(this.tot, x, z); }
    dm(x, z) { return this.lit(this.mur, x, z); }
    grad(x, z, F = this.tot) { const e = .2, gx = this.lit(F, x + e, z) - this.lit(F, x - e, z), gz = this.lit(F, x, z + e) - this.lit(F, x, z - e), l = Math.hypot(gx, gz) || 1; return [gx / l, gz / l]; }
    /* déplace p de (dx, dz) en restant à r des parois ; glisse le long naturellement. Renvoie la distance parcourue */
    bouge(p, dx, dz, r) {
      const L = Math.hypot(dx, dz); if (L < 1e-6) return 0; const n = Math.ceil(L / .1), sx = dx / n, sz = dz / n, x0 = p.x, z0 = p.z;
      for (let i = 0; i < n; i++) { let x = p.x + sx, z = p.z + sz; for (let k = 0; k < 4; k++) { const d = this.d(x, z); if (d >= r - .002) break; const [gx, gz] = this.grad(x, z); x += gx * (r - d); z += gz * (r - d); } if (this.d(x, z) >= r - .04) { p.x = x; p.z = z; } else { const [gx, gz] = this.grad(p.x, p.z), q = sx * gx + sz * gz, tx = p.x + sx - q * gx + gx * .012, tz = p.z + sz - q * gz + gz * .012; if (q < 0 && this.d(tx, tz) >= r - .04) { p.x = tx; p.z = tz; } else break; } }
      return Math.hypot(p.x - x0, p.z - z0);
    }
    /* un cercle de rayon r passe-t-il tout droit ? F : tot (corps) ou mur (regard) */
    libre(x0, z0, x1, z1, r = .05, F = this.tot) { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz); if (L < .01) return true; let t = 0; for (let i = 0; i < 400 && t < L; i++) { const d = this.lit(F, x0 + dx * t / L, z0 + dz * t / L) - r; if (d <= 0) return false; t += Math.max(.06, d * .9); } return true; }
    /* jusqu'où va-t-on tout droit ? */
    portee(x0, z0, ux, uz, max, r = .05, F = this.tot) { let t = 0; for (let i = 0; i < 400 && t < max; i++) { const d = this.lit(F, x0 + ux * t, z0 + uz * t) - r; if (d <= 0) return t; t += Math.max(.05, d * .9); } return max; }
    /* un pas vers un clic : tout droit, et on s'arrête à la paroi. Seul un frôlement d'épaule est toléré. Renvoie 'va', 'arrive' ou 'bute' */
    pasVers(p, cx, cz, pas, r) {
      const dx = cx - p.x, dz = cz - p.z, D = Math.hypot(dx, dz); if (D < .06) return 'arrive'; const L = Math.min(pas, D), ux = dx / D, uz = dz / D, a = { x: p.x, z: p.z }; this.bouge(a, ux * L, uz * L, r); const av = (a.x - p.x) * ux + (a.z - p.z) * uz;
      if (av > L * .985) { p.x = a.x; p.z = a.z; return L >= D - .001 ? 'arrive' : 'va'; }
      if (av > L * .3 && this.libre(p.x, p.z, cx, cz, r * .45)) { p.x = a.x; p.z = a.z; return 'va'; }      // l'épaule frôle un angle : on passe
      const t = this.portee(p.x, p.z, ux, uz, L, r); if (t > .01) { p.x += ux * t * .98; p.z += uz * t * .98; } return 'bute';
    }
    /* champ de distances de marche autour d'un point, pour les poursuites (cases de 0,5 m) */
    flux(x, z, R = 26, r = .3) {
      const P = .5, n = this.fn = Math.ceil(R / P) * 2 + 1, m = n >> 1; if (!this.fd || this.fd.length !== n * n) { this.fd = new Float32Array(n * n); this.fq = new Int32Array(n * n * 2); } const D = this.fd, Q = this.fq; D.fill(1e9); const ox = this.fx = Math.round(x / P) * P - m * P, oz = this.fz = Math.round(z / P) * P - m * P; this.fr = R;
      let a = 0, b = 0; const k0 = m * n + m; D[k0] = 0; Q[b++] = k0; const V = [1, 0, 1, -1, 0, 1, 0, 1, 1, 0, -1, 1, 1, 1, 1.414, 1, -1, 1.414, -1, 1, 1.414, -1, -1, 1.414];
      while (a < b && b < Q.length - 8) { const k = Q[a++], i = k % n, j = (k / n) | 0, d = D[k]; for (let q = 0; q < 24; q += 3) { const i2 = i + V[q], j2 = j + V[q + 1]; if (i2 < 0 || j2 < 0 || i2 >= n || j2 >= n) continue; const k2 = j2 * n + i2, e = d + V[q + 2]; if (e >= D[k2] - .01) continue; if (this.d(ox + i2 * P, oz + j2 * P) < r) continue; D[k2] = e; Q[b++] = k2; } }
    }
    /* direction à suivre pour rejoindre le centre du champ */
    vers(x, z) { const P = .5, n = this.fn, D = this.fd; if (!D) return null; const i = Math.round((x - this.fx) / P), j = Math.round((z - this.fz) / P); if (i < 1 || j < 1 || i >= n - 1 || j >= n - 1) return null; let m = D[j * n + i], bi = 0, bj = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const d = D[(j + b) * n + i + a]; if (d < m - .001) { m = d; bi = a; bj = b; } } if (!bi && !bj) return null; const dx = this.fx + (i + bi) * P - x, dz = this.fz + (j + bj) * P - z, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l, m * P]; }
    dflux(x, z) { const P = .5, n = this.fn, D = this.fd; if (!D) return 1e9; const i = Math.round((x - this.fx) / P), j = Math.round((z - this.fz) / P); return i < 0 || j < 0 || i >= n || j >= n ? 1e9 : D[j * n + i] * P; }
  }

  /* ---------- l'étage 1 ---------- */
  const Z1 = -78, Z2 = -152, FOND = -226;             // limites des trois zones
  const LIEUX = {};                                   // points nommés, lus par le récit et la simulation
  function etage() {
    const R = Hasard(77), C = [], K = [], c = (x, z, r, n) => { C.push([x, z, r]); if (n) LIEUX[n] = { x, z, r }; return [x, z]; }, k = (a, b, r) => K.push([a[0], a[1], b[0], b[1], r]);
    // zone 1 : l'Antichambre
    const e = [0, 8], a0 = c(0, -15, 8.6, 'entree'), b = c(-25, -21, 7.6, 'ouest'), cc = c(23, -19, 7.4, 'est'), d = c(-1, -43, 9.4, 'clairiere'), dome = c(33, -47, 11.6, 'dome'), s = c(-33, -46, 8.2, 'suintante'), l = c(-9, -67, 8.4, 'lisiere'), al = c(47, -28, 4.4, 'alcove'), n1 = c(14, -68, 5.2);
    k(e, a0, 2.3); k(a0, b, 2.3); k(a0, cc, 2.2); k(a0, [-2, -30], 2.6); k([-2, -30], d, 1.75); k(b, s, 2.3); k(s, d, 2.2); k(cc, [24, -31], 2.1); k([24, -31], dome, 1.9); k(d, [16, -45], 2.4); k([16, -45], dome, 2.0); k(cc, al, 1.8); k(s, [-26, -60], 2.3); k([-26, -60], l, 2.3); k(d, l, 2.5); k(l, n1, 2.2); k(n1, dome, 1.8);
    // zone 2 : le Dédale des Ombres, un labyrinthe à boucles
    const N = [], gx = [-42, -22, -3, 17, 38], gz = [-90, -106, -122, -138]; gz.forEach((z, j) => gx.forEach((x, i) => { const p = [x + (R() - .5) * 7, z + (R() - .5) * 6]; N.push(p); C.push([p[0], p[1], j === 1 && i === 3 ? 10.6 : 2.6 + R() * 2.2]); if (j === 1 && i === 3) LIEUX.arene = { x: p[0], z: p[1], r: 10.6 }; }));
    const vus = new Set([2]), pile = [2], vois = q => { const i = q % 5, j = (q / 5) | 0, L = []; if (i) L.push(q - 1); if (i < 4) L.push(q + 1); if (j) L.push(q - 5); if (j < 3) L.push(q + 5); return L; }, couloir = (p, q) => { const m = [(p[0] + q[0]) / 2 + (R() - .5) * 5, (p[1] + q[1]) / 2 + (R() - .5) * 5], r = 1.45 + R() * .45; k(p, m, r); k(m, q, r); };
    while (pile.length) { const q = pile[pile.length - 1], L = vois(q).filter(v => !vus.has(v)); if (!L.length) { pile.pop(); continue; } const v = L[(R() * L.length) | 0]; vus.add(v); pile.push(v); couloir(N[q], N[v]); }
    for (let i = 0; i < 7; i++) { const q = (R() * 20) | 0, L = vois(q), v = L[(R() * L.length) | 0]; couloir(N[q], N[v]); }
    k(l, [-6, -80], 2.0); k([-6, -80], N[2], 1.9);
    // zone 3 : les Profondeurs Minérales
    const p1 = c(-6, -164, 11.5, 'mineral1'), p2 = c(-34, -178, 11, 'mineral2'), p3 = c(25, -181, 12.5, 'mineral3'), p4 = c(-3, -203, 13.5, 'seuil'), f = [-3, FOND + 1]; k(N[17], [N[17][0] - 1, -152], 2.2); k([N[17][0] - 1, -152], p1, 2.4); k(N[15], p2, 2.0); k(p1, p2, 2.9); k(p1, p3, 2.9); k(p2, p4, 2.8); k(p3, p4, 2.9); k(p4, f, 2.6); LIEUX.voile2 = { x: -3, z: FOND + 5 }; LIEUX.noeuds = N;
    const brut = (x, z) => {
      let m = 9; const u = (v, w) => { const q = Math.max(1.4 - Math.abs(v - w), 0) / 1.4; return Math.min(v, w) - q * q * .35; };
      for (const [a, b, r] of C) { const dx = x - a, dz = z - b; if (dx > r + 4 || dx < -r - 4 || dz > r + 4 || dz < -r - 4) continue; m = u(m, Math.hypot(dx, dz) - r); }
      for (const [xa, za, xb, zb, r] of K) { if (x < Math.min(xa, xb) - r - 4 || x > Math.max(xa, xb) + r + 4 || z < Math.min(za, zb) - r - 4 || z > Math.max(za, zb) + r + 4) continue; const dx = xb - xa, dz = zb - za, t = borne(((x - xa) * dx + (z - za) * dz) / (dx * dx + dz * dz), 0, 1); m = u(m, Math.hypot(x - xa - dx * t, z - za - dz * t) - r); }
      return m;
    }, gros = new Map(), f0 = (x, z) => {
      const ci = Math.round(x / 2), cj = Math.round(z / 2), ck = ci * 1000 + cj; let g0 = gros.get(ck); if (g0 === undefined) gros.set(ck, g0 = brut(ci * 2, cj * 2)); if (g0 > 5.2 || g0 < -5.2) return g0; const m = brut(x, z); if (m > 3.2 || m < -3.2) return m; const calme = Math.min(liss(-2, -9, z), liss(FOND + 8, FOND + 14, z)), q = z > Z1 ? 1 : z > Z2 ? .72 : 1.15; return m + ((fbm(x * .16, z * .16, 5) - .5) * 3.4 + (bruit2(x * .7, z * .7, 9) - .5) * .7) * q * calme;
    };
    const L = new Lieu('donjon', -58, FOND - 2, 58, 10, (x, z) => f0(x, z) < 0 && z < 9 && z > FOND);
    // on bouche ce qui n'est pas relié à l'entrée
    const { w, h, o } = L, vu = new Uint8Array(w * h), Q = [Math.round((-L.z0 - 15) / PAS) * w + Math.round(-L.x0 / PAS)]; vu[Q[0]] = 1; for (let i = 0; i < Q.length; i++) { const q = Q[i]; for (const v of [q - 1, q + 1, q - w, q + w]) if (o[v] && !vu[v]) { vu[v] = 1; Q.push(v); } }
    const A = new Float32Array(w * h), B = new Float32Array(w * h); for (let q = 0; q < w * h; q++) { o[q] = vu[q]; A[q] = vu[q] ? 1e9 : 0; B[q] = vu[q] ? 0 : 1e9; } L.murs(A, B); L.cases = Q; decore(L); return L;
  }
  const zone = z => z > Z1 ? 1 : z > Z2 ? 2 : 3;
  const PRES = [[6.1, -19.4, 6], [1.6, -7.2, 3], [-3.4, -15.6, 3], [6.2, -14.6, 3], [-7.6, -16.8, 3], [-25.4, -18, 4], [22.4, -16.6, 4], [1.2, -36.4, 4], [-3.6, -46.8, 4]];
  /* pierres, champignons, cristaux, veines qui luisent */
  function decore(L) {
    const R = Hasard(4242), ob = [], deco = L.deco = [], lum = L.lum = [], loin = (P, x, z, d) => P.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 > d * d), au = () => { const q = L.cases[(R() * L.cases.length) | 0]; return [L.x0 + (q % L.w) * PAS, L.z0 + ((q / L.w) | 0) * PAS]; };
    const col = LIEUX.colonne = { x: LIEUX.entree.x + 4.6, z: LIEUX.entree.z - 3.6 }; deco.push({ t: 'colonne', x: col.x, z: col.z, a: -.5, s: 1 }); ob.push({ x: col.x, z: col.z, r: .75 }, { x: col.x + 1.0, z: col.z + .55, r: .55 }, { x: col.x + 1.95, z: col.z + 1.1, r: .5 });
    lum.push({ x: 0, z: 6, r: 11, c: [.62, .82, .9], i: 1.25, voile: 1 }, { x: LIEUX.voile2.x, z: LIEUX.voile2.z - 2, r: 13, c: [.5, .85, 1], i: 1.5, voile: 1 });
    const interdit = (x, z) => Math.hypot(x - LIEUX.arene.x, z - LIEUX.arene.z) < 8.5 || Math.hypot(x, z + 7) < 5 || z > -4 || z < FOND + 10;
    // stalagmites et éboulis, jamais dans un passage étroit
    for (let i = 0; i < 5200; i++) {
      const [x, z] = au(), d = L.dm(x, z), zo = zone(z); if (interdit(x, z) || !loin(ob, x, z, 2.7)) continue; const large = Math.max(L.dm(x + 1.6, z), L.dm(x - 1.6, z), L.dm(x, z + 1.6), L.dm(x, z - 1.6)); if (large < 2.7) continue; const bord = d < 1.25; if (!bord && (R() < .82 || d < 2.4)) continue;
      const s = .75 + R() * .55, t = zo === 3 && R() < .55 ? 'cristal' + ((R() * 3) | 0) : R() < .62 ? 'stalag' + ((R() * 3) | 0) : 'roc' + ((R() * 3) | 0), r = t[0] === 's' ? .5 * s : t[0] === 'r' ? .55 * s : .5 * s; if (ob.length > 330) break; ob.push({ x, z, r }); deco.push({ t, x, z, a: R() * 6.28, s }); if (t[0] === 'c') lum.push({ x, z, r: 7.5, c: t === 'cristal1' ? [1, .62, .3] : [.3, .62, 1], i: .8 });
    }
    // lichens et champignons contre les parois, sans gêner la marche
    const chs = [];
    for (let i = 0; i < 2600; i++) { const [x, z] = au(), d = L.dm(x, z), zo = zone(z); if (d > .75 || d < .2 || interdit(x, z) || !loin(chs, x, z, zo === 1 ? 5.2 : zo === 2 ? 12 : 14)) continue; chs.push({ x, z }); deco.push({ t: 'champi' + ((R() * 2) | 0), x, z, a: R() * 6.28, s: .8 + R() * .6 }); lum.push({ x, z, r: 6.5, c: zo === 1 ? [.36, .9, .74] : zo === 2 ? [.55, .5, .85] : [.4, .8, 1], i: zo === 1 ? .8 : .5 }); }
    // veines laiteuses : partout, serrées en zone 1, rares en zone 2
    const v = []; for (let i = 0; i < 5000; i++) { const [x, z] = au(), zo = zone(z); if (!loin(v, x, z, zo === 1 ? 6.4 : zo === 2 ? 9 : 8.4)) continue; const q = { x, z, r: (zo === 1 ? 8.5 : zo === 2 ? 8 : 10) * (.85 + R() * .4), c: zo === 1 ? [.78, .88, .87] : zo === 2 ? [.66, .62, .9] : [.45, .62, 1], i: (zo === 1 ? .6 : zo === 2 ? .52 : .58) * (.45 + R() * .95), v: 1 }; v.push(q); lum.push(q); }
    // réserves de cailloux à ramasser
    L.tas = []; for (let i = 0; i < 4000 && L.tas.length < 46; i++) { const [x, z] = au(), d = L.d(x, z); if (d < .5 || d > 1.9 || z > -9 || !loin(L.tas, x, z, 8.5) || L.dm(x, z) > 2.6) continue; L.tas.push({ x, z, n: 0 }); }
    L.obstacles(ob);
    /* au début, il n'y en avait pas assez (2.7) : d'autres près de l'entrée, et six de plus, cachés derrière la colonne tombée. À la fin de la liste : les parties déjà commencées gardent leurs tas */
    for (const [x, z, q] of PRES) L.tas.push({ x, z, n: 0, q });
  }

  /* ---------- la surface ---------- */
  /* l'intérieur des bâtiments, en mètres autour de leur centre (x vers la droite, z vers la porte ; seule source, lue aussi par Blender).
     m : meubles [x, z, demi-largeur, demi-profondeur, à partir du niveau] ; p : places { k (sorte), x, z, a (regard), ax, az (d'où l'on y accède), y (hauteur), n (à partir du niveau) } ; i : ce qu'on touche { k, x, z, r, n } */
  const banc = (s, z, a) => [-.95, 0, .95].map(d => ({ k: 'banc', x: s * 2.45 + d, z, a, ax: s * .5, az: z })), tab = (x, z) => [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + .78; return { k: 'banc', x: x + Math.sin(a) * .95, z: z + Math.cos(a) * .95, a: a + Math.PI, ax: x + Math.sin(a) * 1.35, az: z + Math.cos(a) * 1.35, n: 3 }; });
  const siege = i => { const a = i / 6 * Math.PI * 2 + Math.PI / 6, x = Math.cos(a), z = -Math.sin(a); return { k: 'siege', x: x * 1.95, z: z * 1.95, a: Math.atan2(-x, -z), ax: x * 2.65, az: z * 2.65 }; };
  const PLANS = {
    auberge: { a: 4.6, b: 3.2, pp: .95, m: [[-2.45, 1.25, 1.45, .42], [2.45, 1.25, 1.45, .42], [-2.45, .42, 1.45, .15], [2.45, .42, 1.45, .15], [-2.45, 2.08, 1.45, .15], [2.45, 2.08, 1.45, .15], [2.75, -2.05, 1.45, .28], [-4.15, -.95, .4, .8], [-3.9, -2.7, .55, .4, 2], [-1.7, -1.45, .5, .5, 3]], p: [...banc(-1, .42, 0), ...banc(1, .42, 0), ...banc(-1, 2.08, Math.PI), ...banc(1, 2.08, Math.PI), ...tab(-1.7, -1.45), { k: 'poste', x: 2.4, z: -2.7, a: 0, ax: .9, az: -2.6 }], i: [{ k: 'comptoir', x: 2.3, z: -1.4, r: 1.7 }] },
    infirmerie: { a: 3.2, b: 2.6, pp: .9, m: [[-2.05, -1.35, .5, 1.02], [0, -1.35, .5, 1.02], [2.05, -1.35, .5, 1.02], [2.65, 1.55, .34, .36], [-2.7, 1.75, .3, .4], [-2.92, .45, .2, .6], [2.9, .3, .18, .3, 3]], p: [-2.05, 0, 2.05].map(x => ({ k: 'lit', x, z: -.2, a: 0, ax: x, az: .15, y: .62 })).concat([{ k: 'poste', x: -1.02, z: -.9, a: -1.57, ax: -1.02, az: 0 }]), i: [{ k: 'diagnostic', x: 2.0, z: 1.5, r: 1.2 }, { k: 'bassin', x: -2.1, z: 1.75, r: 1.0 }, { k: 'armoire', x: -2.35, z: .45, r: 1.0 }, { k: 'ames', x: 2.4, z: .35, r: 1.0, n: 3 }] },
    maison: { a: 2.5, b: 2.2, pp: .7, m: [[-1.35, -1.35, .55, .4], [1.8, -.85, .42, 1.1], [-2.05, .55, .25, .5]], p: [{ k: 'chaise', x: -1.35, z: -.55, a: Math.PI, ax: -.6, az: -.3 }], i: [{ k: 'tableM', x: -1.0, z: -.6, r: 1.1 }, { k: 'monter', x: 1.6, z: .6, r: .9 }, { k: 'carnet', x: -1.5, z: .55, r: .8 }] },
    etage: { a: 2.5, b: 2.2, pp: 0, m: [[-1.45, -.95, .72, 1.05], [1.5, 1.25, .55, .58], [1.86, -.85, .5, 1.15]], p: [{ k: 'litM', x: -1.45, z: 0, a: 0, ax: -.45, az: -.4, y: 0 }], i: [{ k: 'descendre', x: .95, z: -1.35, r: .8 }, { k: 'litM', x: -.4, z: -.5, r: .8 }, { k: 'bain', x: .7, z: 1.15, r: .9 }] },
    armurerie: { a: 3.8, b: 2.9, pp: .95, m: [[0, -1.7, 1.5, .3], [-3.4, -.5, .22, 1.7], [3.25, -1.6, .3, .3], [3.25, -.2, .3, .3], [3.25, 1.2, .3, .3, 2]], p: [{ k: 'poste', x: 0, z: -2.35, a: 0, ax: 2.0, az: -1.9 }], i: [{ k: 'armes', x: 0, z: -1.0, r: 1.6 }, { k: 'armures', x: 2.6, z: -.8, r: 1.2 }] },
    entrainement: { a: 4.8, b: 3.6, pp: 1.1, m: [[-3.3, -2.1, .3, .3], [3.3, -3.0, .45, .15], [0, -2.5, .28, .28], [-3.9, 1.5, .12, .12], [-2.9, 1.9, .12, .12], [-3.3, .8, .12, .12]], p: [{ k: 'exo', s: 'f', x: -3.3, z: -1.35, a: Math.PI, ax: -3.3, az: -1.2 }, { k: 'exo', s: 'f', x: -2.45, z: -2.1, a: -Math.PI / 2, ax: -2.3, az: -2.1 }, { k: 'exo', s: 'd', x: 2.7, z: .3, a: 3.0, ax: 2.7, az: .3 }, { k: 'exo', s: 'd', x: 3.8, z: .5, a: 3.3, ax: 3.8, az: .5 }, { k: 'exo', s: 'a', x: -2.2, z: 1.3, a: -1.5, ax: -2.0, az: 1.3 }, { k: 'exo', s: 'a', x: -3.3, z: 2.6, a: 2.9, ax: -3.0, az: 2.8 }, { k: 'exo', s: 'r', x: 0, z: -1.7, a: Math.PI, ax: 0, az: -1.5 }, { k: 'exo', s: 'r', x: .85, z: -2.4, a: -1.57, ax: 1.0, az: -2.4 }, { k: 'poste', x: .4, z: .5, a: 3.6, ax: .4, az: .5 }], i: [{ k: 'enseigner', x: .4, z: .7, r: 1.0 }] },
    /* la Halle d'un clan (2.5) : on y cuisine, on y mange, on y dort, et le garde-manger est à lui */
    halle: { a: 4.4, b: 3.1, pp: .95, m: [[-3.72, -1.55, .58, .95], [-1.95, -2.62, .95, .27], [-2.35, 1.0, 1.45, .4], [-2.35, .2, 1.45, .15], [-2.35, 1.8, 1.45, .15], [.72, -1.87, .5, 1.02, 2], [2.08, -1.87, .5, 1.02], [3.44, -1.87, .5, 1.02], [4.0, 1.05, .24, .95], [3.55, 2.62, .6, .3, 2], [-2.65, 3.65, .42, .42, 3], [2.65, 3.65, .42, .42, 3]], p: [-.95, 0, .95].flatMap(d => [{ k: 'banc', x: -2.35 + d, z: .2, a: 0, ax: -.55, az: .2 }, { k: 'banc', x: -2.35 + d, z: 1.8, a: Math.PI, ax: -.55, az: 1.8 }]).concat([{ k: 'poste', x: -1.95, z: -2.05, a: Math.PI, ax: -1.5, az: -1.5 }]), i: [{ k: 'cuisine', x: -2.5, z: -1.35, r: 1.35 }, { k: 'garde', x: 3.35, z: 1.05, r: 1.15 }, { k: 'couche', x: .72, z: -.55, r: .85, n: 2 }, { k: 'couche', x: 2.08, z: -.55, r: .85 }, { k: 'couche', x: 3.44, z: -.55, r: .85 }] },
    forge: { a: 3.2, b: 2.7, pp: .95, m: [[-2.05, -1.95, .85, .55], [-.2, -1.0, .32, .25], [1.6, -2.1, .4, .4], [2.75, .2, .3, .95]], p: [{ k: 'poste', x: -.2, z: -1.55, a: 0, ax: .75, az: -1.6 }], i: [{ k: 'enclume', x: -.2, z: -.4, r: 1.3 }] },
    /* le feu du camp (S.feu) : pas de murs, six sièges autour */
    feu: { a: 2.75, b: 2.75, pp: 0, m: [[0, 0, .58, .58], ...[0, 1, 2, 3, 4, 5].map(i => { const q = siege(i); return [q.x, q.z, .27, .27]; })], p: [0, 1, 2, 3, 4, 5].map(siege), i: [] },
  };
  /* b est un bâtiment posé ; q une place ou un meuble de son plan */
  const planDe = b => PLANS[b.et ? 'etage' : b.t], dedans = (b, p, m = 0) => { const [a, c] = b.t === 'cabane' ? b.niv > 1 ? [2.35, 2.0] : [2.0, 1.8] : [PLANS[b.t].a, PLANS[b.t].b]; return Math.abs(p.x - b.x) < a + m && Math.abs(p.z - b.z) < c + m; }, places = (b, k) => { const P = PLANS[b.t]; return P ? P.p.map((q, i) => ({ ...q, i })).filter(q => (!k || q.k === k) && (q.n || 1) <= b.niv) : []; };
  const PLAINE = 62, GOUFFRE = { x: 0, z: -27 }, CHANTIER = 24, LOIN = 50;
  /* la zone lumineuse s'étend avec la ville : 24 pas pour le premier toit, 50 quand chacun a le sien (1.8 ; avant : 21 à 33). La brume recule avec elle (Monde.ambiance) */
  const chantier = bat => { const c = bat.filter(b => b.t === 'cabane').length; return Math.min(LOIN, Math.max(CHANTIER, 20.6 + 3.5 * (bat.length - c) + .9 * c)); };
  /* le plateau : rond, mordu par la brume ; au nord, la falaise du gouffre, qui s'ouvre de chaque côté */
  const plaine = (x, z) => Math.hypot(x, z) < PLAINE + (fbm(x * .08, z * .08, 3) - .5) * 9 && z > -33.5 - 15 * liss(27, 45, Math.abs(x)) + (Math.abs(x) > 26 ? (fbm(x * .16, 2, 5) - .5) * 4 : 0);
  function surface(bat = []) { const L = new Lieu('surface', -70, -56, 70, 70, plaine); L.deco = []; L.lum = []; L.tas = []; batis(L, bat); return L; }
  const EMPRISE = { cabane: [2.45, 2.25], auberge: [5.1, 3.7], infirmerie: [3.7, 3.1], maison: [3.0, 2.7], armurerie: [4.3, 3.4], entrainement: [5.3, 4.1], forge: [3.7, 3.2], halle: [4.9, 3.6] };
  function batis(L, bat) {
    const o = [{ x: 0, z: 0, hx: .72, hz: .3 }]; for (const x of [-3.35, 3.35]) for (const z of [-3.35, 3.35]) o.push({ x, z, hx: .42, hz: .42 });
    const g = GOUFFRE; for (const s of [-1, 1]) o.push({ x: g.x + s * 3.9, z: g.z - .6, r: 1.5 }, { x: g.x + s * 4.9, z: g.z - 1.4, r: 1.7 }, { x: g.x + s * 3.5, z: g.z - 3, r: 1.4 }, { x: g.x + s * 3.4, z: g.z - 5, r: 1.4 }, { x: g.x + s * 6.4, z: g.z - 2, r: 2 }, { x: g.x + s * 8.5, z: g.z - 3.4, r: 2.4 }, { x: g.x + s * 12, z: g.z - 5, r: 3 });
    for (const b of bat) {
      if (b.por) continue;   /* sur le dos de son propriétaire, qui déménage */ const m = (x, z, hx, hz) => o.push({ x: b.x + x, z: b.z + z, hx, hz });
      if (b.t === 'cabane') { const [a, c] = b.niv > 1 ? [2.35, 2.0] : [2.0, 1.8]; m(0, -c, a + .1, .13); m(-a, 0, .13, c + .1); m(a, 0, .13, c + .1); m(-(a + .5) / 2, c, (a - .5) / 2, .13); m((a + .5) / 2, c, (a - .5) / 2, .13); m(-a + .62, -.3, .46, .95); m(a - .52, -c + .6, .38, .36); m(a - .55, .05, .2, .2); if (b.niv > 1) m(a + .5, -.3, .35, .8); }
      else { const P = planDe(b), { a, b: c, pp } = P; m(0, -c, a + .17, .17); m(-a, 0, .17, c + .17); m(a, 0, .17, c + .17); if (pp) { m(-(a + pp) / 2, c, (a - pp) / 2, .17); m((a + pp) / 2, c, (a - pp) / 2, .17); } else m(0, c, a + .17, .17); for (const [x, z, hx, hz, n] of P.m) if ((n || 1) <= b.niv) m(x, z, hx, hz); }
    } if (typeof Vivre !== 'undefined') o.push(...Vivre.obstacles()); if (typeof Quartiers !== 'undefined') o.push(...Quartiers.obstacles()); L.obstacles(o);
  }
  return { PAS, Lieu, etage, surface, batis, zone, LIEUX, GOUFFRE, CHANTIER, LOIN, chantier, PLAINE, EMPRISE, PLANS, planDe, dedans, places, Z1, Z2, FOND };
})();
