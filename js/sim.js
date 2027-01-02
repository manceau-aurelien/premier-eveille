'use strict';
/* PREMIER ÉVEILLÉ — le monde : état S (enregistrable en JSON), temps, effort, combat, monstres, camp. Ne dessine rien : raconte ce qui se passe dans EV. */
let S = null; const EV = [], M = { lieux: {}, L: null, proj: [], ralenti: 1, flux: 0, jetons: 0 };
/* M.ail : on calcule l'étage de l'ami, Elias n'y est pas (duo.js) ; son carnet n'en saura rien */
const dit = (t, o = {}) => { o.t = t; EV.push(o); if (typeof Carnet !== 'undefined' && !M.ail) Carnet.entend(o); return o; }, alea = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const angle = (dx, dz) => Math.atan2(dx, dz), ecart = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

const Sim = (() => {
  /* ---------- naissance ---------- */
  function nouveau(loi = 'recit') {
    S = { v: 1, loi, graine: (Math.random() * 1e9) | 0, jour: 1, h: .04, cycle: 1, quota: { verse: 0, requis: quotaDu(1), fin: JOUR.cycle, rates: 0 }, lieu: 'surface', joue: 0, morts: 0,
      j: { x: 2.2, z: 11.5, a: Math.PI, pv: NIVEAU.pv, mana: 0, eff: { f: 0, a: 0, r: 0, d: 0 }, pts: { f: 0, a: 0, r: 0, d: 0 }, niv: 0, comp: null, ess: 0, gagne: 0, arme: 'mains', armes: ['mains'], pierres: 0, couteaux: 0, jet: 'pierre', onguents: 0, potions: 0, faim: 0, fatigue: 0, saigne: 0, soins: [], rat: {}, om: 0 },
      bat: [], proj: { auberge: 0, infirmerie: 0, maison: 0 }, connu: {}, vus: {}, tue: { slime: 0, rat: 0, scarabee: 0, sterne: 0, heron: 0, raie: 0, etoile: 0, reflet: 0 }, gens: [], nouv: [], mo: [], tas: null, prof: 0, etage2: 0, etage3: 0 };
    for (const k in MONSTRES) S.tue[k] = 0; Ville.reprend(); Forme.reprend(); Os.reprend(); lieux(); peuple(true); derive(); Camp.reprend(); Ciel.reprend(); return S;
  }
  function lieux() { M.lieux.donjon = M.lieux.donjon || Carte.etage(); M.lieux.etage2 = M.lieux.etage2 || Ciel.lieu(); M.lieux.etage3 = S.etage3 ? Os.lieu() : null; M.lieux.surface = Carte.surface(S.bat); M.L = M.lieux[S.lieu]; { const T = M.lieux.donjon.tas; if (!S.tas) S.tas = T.map(plein_); for (let i = S.tas.length; i < T.length; i++) S.tas.push(plein_(T[i])); } M.proj = []; }
  const plein_ = t => t && t.q || 3;
  function reprend(o) { S = o; M.terre = null; S.j.jet = S.j.jet || 'pierre'; for (const k in MONSTRES) S.tue[k] = S.tue[k] || 0; Ville.reprend(); Forme.reprend(); Ciel.ombres(); Quartiers.avant(); Os.reprend(); lieux(); for (const m of S.mo) nettoie(m); derive(); Camp.reprend(); Ciel.reprend(); }
  const nettoie = m => { m.tm = 0; m.alerte = 0; if (m.e) return etage(m).nettoie(m); m.et = 'calme'; m.sonne = 0; };
  /* les règles de l'étage d'où vient cette bête */
  const etage = m => m.e === 3 ? Os : Ciel;
  /* ce qui se déduit des points */
  function derive() {
    const j = S.j, k = NIVEAU.bonus ** j.niv, e = {}; for (const s in j.pts) e[s] = j.pts[s] * k; const F = Forme.kr(j), faim = (j.faim ? .5 : 1) * F, K = Forme.kl(j), A = ARMURES[j.armure], fat = j.fatigue ? .92 : 1;   /* 2.5 : le repas donne des forces, le lit du souffle (forme.js) ; veiller ne coûte presque rien */ e.r *= F; e.d *= F;
    j.st = { f: e.f * faim, a: e.a * faim, r: e.r, d: e.d, pvm: Math.round(NIVEAU.pv * k * K), manam: j.niv ? Math.round(NIVEAU.mana * NIVEAU.bonus ** (j.niv - 1) * K) : 0, vit: VITESSE * (1 + .062 * e.a * faim) * (j.faim ? .9 : 1) * fat * (A ? A.vit : 1), red: (A ? A.red * (1 - .05 * (j.fa || 0)) : 1) / (1 + .11 * e.r) * ((ARMES[j.arme] || {}).garde || 1), crit: .03 + .035 * e.d, marge: (.1 + .024 * e.d) * (j.ivre > 0 ? .4 : 1) }; j.pv = Math.min(j.pv, j.st.pvm); j.mana = Math.min(j.mana, j.st.manam);
  }
  const pointsTot = (p = S.j.pts) => p.f + p.a + p.r + p.d;

  /* ---------- la Loi de l'Effort ---------- */
  function effort(s, q) {
    const j = S.j; if (q <= 0) return; j.eff[s] += q * Forme.kl(j); const c = coutPoint(j.pts[s]); if (j.eff[s] < c) return; j.eff[s] -= c; j.pts[s]++; derive(); dit('point', { s, n: j.pts[s], total: pointsTot() }); if (pointsTot() >= (j.niv + 1) * NIVEAU.points) niveau();
  }
  function niveau() { const j = S.j, a = j.st.pvm; j.niv++; derive(); j.pv = Math.min(j.st.pvm, j.pv + (j.st.pvm - a) + 30); j.mana = j.st.manam; dit('niveau', { n: j.niv, choix: j.niv === 1 && !j.comp ? propose() : null }); }
  /* les deux compétences qui ressemblent le plus à la façon de se battre */
  function propose(p = S.j.pts) { const t = Math.max(1, Math.hypot(p.f, p.a, p.r, p.d)); return Object.keys(POUVOIRS).map(k => { const q = POUVOIRS[k].p, l = Math.hypot(...Object.values(q)); let s = 0; for (const c in q) s += p[c] / t * q[c]; return [k, s / l * (l > 1 ? 1.02 : 1)]; }).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]); }
  function choisit(k) { S.j.comp = { k, n: 1, e: 0 }; S.j.mana = S.j.st.manam; dit('competence', { k }); }
  function maitrise(q) { const c = S.j.comp; if (!c) return; c.e += q; const but = 22 * 1.8 ** (c.n - 1); if (c.e >= but && c.n < 5) { c.e -= but; c.n++; dit('maitrise', { k: c.k, n: c.n }); } }

  /* ---------- la population du donjon ---------- */
  function peuple(tout) {
    const L = M.lieux.donjon, R = Hasard(S.graine + S.jour * 7919), Z = { 1: [], 2: [], 3: [] }; if (!L.parZone) { L.parZone = { 1: [], 2: [], 3: [] }; for (const q of L.cases) { const x = L.x0 + (q % L.w) * .25, z = L.z0 + ((q / L.w) | 0) * .25; if (L.d(x, z) > .75 && z < -7 && z > Carte.FOND + 9) L.parZone[Carte.zone(z)].push(x, z); } }
    let id = 1; for (const m of S.mo) id = Math.max(id, m.id + 1); if (tout) S.mo = []; const vivants = {}; for (const m of S.mo) { const k = m.t + m.zo; vivants[k] = (vivants[k] || 0) + 1; } const j = S.j, P = Carte.LIEUX;
    const au = zo => { const p = L.parZone[zo], i = ((R() * p.length / 2) | 0) * 2; return [p[i], p[i + 1]]; }, loinJ = (x, z) => (S.lieu !== 'donjon' || Math.hypot(x - j.x, z - j.z) > 17) && !Duo.tout_pres('donjon', x, z, 17), met = (t, zo, x, z, o = {}) => S.mo.push({ id: id++, t, zo, x, z, hx: x, hz: z, a: R() * 6.28, pv: MONSTRES[t].pv, et: 'calme', tm: R() * 3, al: R(), ...o });
    for (const zo of [1, 2, 3]) for (const t of ['scarabee', 'rat', 'slime']) {
      let n = PEUPLE[zo][t] - (vivants[t + zo] || 0); if (n <= 0) continue;
      if (t === 'slime') {
        if (zo === 1) { const dome = S.mo.filter(m => m.dome).length, D = P.dome; for (let i = dome; i < 44 && n > 0; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * (D.r - 2.4), x = D.x + Math.cos(a) * r, z = D.z + Math.sin(a) * r; if (L.d(x, z) < .6 || !loinJ(x, z)) continue; met('slime', 1, x, z, { dome: 1, pl: i % 5 > 1 ? 1 : 0 }); n--; }
          if (tout && S.jour === 1) { met('slime', 1, P.entree.x - 2.6, P.entree.z + 1.2, { premier: 1 }); met('slime', 1, P.entree.x + 5.6, P.entree.z + 2.6); met('slime', 1, P.entree.x - 5.4, P.entree.z - 4.2); n -= 3; } }
        for (let e = 0; n > 0 && e < 4000; e++) { const [x, z] = au(zo); if (!loinJ(x, z) || Math.hypot(x - P.dome.x, z - P.dome.z) < P.dome.r) continue; if (zo === 1 && z > -24 && R() < (S.jour === 1 ? .72 : .4)) continue; const g = zo === 1 && z < -36 ? 1 + ((R() * 4) | 0) : 1; for (let i = 0; i < g && n > 0; i++) { const a = R() * 6.28, x2 = x + Math.cos(a) * i * .75, z2 = z + Math.sin(a) * i * .75; if (L.d(x2, z2) > .5) { met('slime', zo, x2, z2); n--; } } }
      } else if (t === 'rat') {
        let g = 1; for (let e = 0; n > 0 && e < 6000; e++) { const [x, z] = au(zo); if (!loinJ(x, z)) continue; if (zo === 1 && (z > -36 || (S.jour < 3 && z > -48) || Math.hypot(x - P.dome.x, z - P.dome.z) < 14)) continue; if (zo === 2 && Math.hypot(x - P.arene.x, z - P.arene.z) < 9) continue;
          const mx = zo === 1 ? (z < -58 ? 3 : 1) : zo === 2 ? 5 : 10, mn = zo === 3 ? 4 : 1; g = Math.min(n, mn + ((R() ** 1.3 * (mx - mn + 1)) | 0)); const meute = id; for (let i = 0; i < g; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * Math.min(3, .8 + g * .3), x2 = x + Math.cos(a) * r, z2 = z + Math.sin(a) * r; if (L.d(x2, z2) > .55) { met('rat', zo, x2, z2, { me: meute }); n--; } } }
      } else { const pl = zo === 2 ? [[P.arene.x, P.arene.z]] : [[P.seuil.x - 4, P.seuil.z - 5], [P.seuil.x + 5, P.seuil.z - 3], [P.seuil.x, P.seuil.z - 9], [P.mineral1.x - 3, P.mineral1.z], [P.mineral2.x, P.mineral2.z], [P.mineral2.x - 4, P.mineral2.z + 4], [P.mineral3.x, P.mineral3.z], [P.mineral3.x + 5, P.mineral3.z + 3], [P.mineral3.x - 3, P.mineral3.z - 6]]; for (const [x, z] of pl) { if (n <= 0) break; if (S.mo.some(m => m.t === 'scarabee' && Math.hypot(m.hx - x, m.hz - z) < 1)) continue; const q = { x, z }; for (let i = 0; i < 40 && L.d(q.x, q.z) < 1.6; i++) { const [gx, gz] = L.grad(q.x, q.z); q.x += gx * .3; q.z += gz * .3; } met('scarabee', zo, q.x, q.z, { hx: x, hz: z }); n--; } }
    }
    for (let i = 0; i < S.tas.length; i++) S.tas[i] = Math.max(S.tas[i], plein_(M.lieux.donjon.tas[i])); Ciel.peuple(); Os.peuple(); if (S.etage3) M.lieux.etage3 = Os.lieu(); if (S.lieu === 'etage3') M.L = M.lieux.etage3;
  }

  /* ---------- le temps ---------- */
  const affame = v => { const j = S.j; if (!!j.faim === !!v) return; j.faim = v ? 1 : 0; derive(); if (v) dit('faim'); };
  /* où l'on dort change la nuit : une paillasse, un vrai lit, ou le halo de l'Infirmerie */
  function aube(dormi, ou) {
    const j = S.j; M.terre = null; Carnet.soir(ou, dormi); Camp.finDuJour(); S.jour++; S.h = 0; j.hier = j.gagne; M.nuitDite = 0; j.fatigue = dormi ? 0 : 1; j.soins = []; if (dormi) { const s = j.st; j.pv = Math.min(s.pvm, j.pv + (55 + 9 * s.r) * NIVEAU.bonus ** j.niv * (ou === 'infirmerie' ? Ville.HALO() : ou === 'maison' ? 1.8 : 1)); j.saigne = 0; j.mana = s.manam; } if (dormi) { const b = ou === 'halle' ? Ville.bat('halle_' + (j.clan || '')) : ou === 'cabane' ? S.bat.find(b => b.t === 'cabane' && !b.pour) || S.bat.find(b => b.t === 'cabane') : ou ? Ville.bat(ou) : null; Forme.repose(j, ou || '', b ? b.niv : 1); } j.ivre = 0; derive(); if (dormi && Forme.lit(j)) j.pv = Math.max(j.pv, Math.min(j.st.pvm, j.pv * Forme.kl(j))); Camp.nuit(); affame(j.repu >= S.jour ? 0 : 1);
    if (S.jour > S.quota.fin) jugement(); if (!S.vague && S.gens.length && (S.quota.reussis || 0) > 1) Camp.arrivee(); peuple(false); Duo.reprise('aube'); dit('aube', { jour: S.jour, dormi });
  }
  function jugement() {
    const q = S.quota, ok = q.verse >= q.requis; if (ok) { S.cycle++; q.reussis = (q.reussis || 0) + 1; const n = q.requis; q.verse = 0; q.moi = 0; q.requis = n * 10; q.fin += JOUR.cycle; Camp.arrivee(); dit('quota', { ok, requis: q.requis }); }
    else { q.rates++; q.verse = 0; q.moi = 0; q.requis *= 2; q.fin += JOUR.cycle; dit('quota', { ok, requis: q.requis }); let id = 1; for (const m of S.mo) id = Math.max(id, m.id + 1); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, r = 9 + (i % 3) * 1.6, t = i < 6 + Math.min(3, S.cycle) ? 'rat' : 'slime'; S.mo.push({ id: id++, t, zo: 0, surf: 1, x: Math.cos(a) * r, z: Math.sin(a) * r, hx: Math.cos(a) * r, hz: Math.sin(a) * r, a: 0, pv: MONSTRES[t].pv, et: 'calme', tm: 1.2 + i * .1, al: Math.random(), me: -1 }); } }
  }

  /* ---------- blesser, soigner, mourir ---------- */
  function subit(q, src, o = {}) {
    const j = S.j; if (M.fin || M.terre || j.iv > 0 || M.dieu) return 0; if (M.ecorce > 0) { dit('pare', { x: j.x, z: j.z }); if (src && src.pv > 0) blesse(src, 5 + S.j.st.r * 1.6 + (S.j.comp.n - 1) * 2, { eff: {}, perce: 1, k: 'ecorce' }); effort('r', q * .12); maitrise(1.2); return 0; }
    const r = Math.max(o.min || 0, q * j.st.red * (S.gens.length || 1 ? 1 : 1)); j.pv -= r; M.touche = 0; if (src && src.pv > 0 && src.id && src.t !== 'rival' && panoplie('raie') && !M.rendu) { M.rendu = 1; blesse(src, r * .9 + 6, { eff: {}, k: 'raie', rec: 2 }); M.rendu = 0; } effort('r', r * (o.er ?? .3)); if (!o.muet) dit('touche', { x: j.x, z: j.z, q: r, sx: src ? src.x : j.x, sz: src ? src.z : j.z, k: o.k || 'coup' }); if (o.saigne && j.saigne < 1) { const d = o.saigne / (1 + .28 * j.st.r); if (d > 1.6) { j.saigne = d; dit('saigne'); } } if (j.pv <= 0) { if (src && src.t === 'rival') { j.pv = 1; Clans.finDuel(false); return r; } if (src && src.t === 'ennemi' && !Duo.invite) { Guerre.tombeE(); return r; } meurt(src, o); } return r;
  }
  /* à terre : si quelqu'un est assez près, et tient assez à lui, il accourt (Camp.sauveur, une fois par jour). Sinon, c'est la fin */
  function meurt(src, o) { if (Duo.invite) return Duo.tombe(src, o); const j = S.j, par = o.k === 'acide' ? 'slime' : src ? src.t : o.k, qui = Camp.sauveur() || Duo.secours(); if (!qui) return acheve(par); j.pv = 1; j.saigne = 0; M.ful = false; Object.assign(j, { att: null, but: null, esq: 0, charge: 0, canal: 0, v: 0 }); { const t = qui === Duo.qui ? Duo.DELAI() : 16 + Math.ceil(Resu.attente(j)); M.terre = { t, n: t, qui, par }; } Resu.lache(j); dit('aTerre', { k: qui, x: j.x, z: j.z }); }
  function acheve(par) { const j = S.j; M.terre = null; j.pv = 0; M.fin = 1; S.morts++; dit('mort', { x: j.x, z: j.z, par }); }
  function gisant(dt) { if (M.terre.par === 'guerre') return Guerre.gisant(dt); const T = M.terre, g = Camp.de(T.qui); if (!Resu.actif(S.j)) T.t -= dt; const ami = !!T.qui && T.qui === Duo.qui; /* l'ami a le droit d'arriver d'un autre étage */ if (!g || !g.vivant || g.terre > 0 || g.lieu !== S.lieu && !ami) { T.qui = Camp.sauveur(T.qui) || Duo.secours(); if (!ami && T.qui && T.qui === Duo.qui) T.t = T.n = Math.max(T.t, 25); } if (T.t <= 0 || !T.qui) acheve(T.par); }
  /* ne plus attendre personne */
  const renonce = () => { if (M.terre && M.terre.par === 'guerre') M.terre.t = 0; else if (M.terre) acheve(M.terre.par); };
  function debout(g) { const j = S.j; M.terre = null; j.pv = Math.round(j.st.pvm * .35); j.iv = 2; j.releve = S.jour; Resu.compte(j); M.touche = 0; dit('releveE', { k: g.k, x: j.x, z: j.z }); }
  /* accoutumance (guide A.2.4) : 100 %, 50 %, 25 % si on enchaîne */
  function soigne(k) { const j = S.j, c = k === 'potion' ? 'potions' : k === 'superieure' ? 'superieures' : 'onguents'; if (!j[c]) return 'vide'; if (j.pv >= j.st.pvm - .5 && !j.saigne) return 'plein'; j[c]--; if (Duo.invite) Duo.agit.bu(k); const t = S.joue; j.soins = j.soins.filter(s => t - s < SOIN.accoutume); const f = .5 ** j.soins.length; j.soins.push(t); j.hot = (j.hot || 0) + SOIN[k] * f * NIVEAU.bonus ** j.niv; j.saigne = 0; dit('soin', { k, f }); return 'ok'; }
  function mange() { const j = S.j; if (!j.faim && j.pv >= j.st.pvm - .5) { dit('pasFaim'); return false; } if (!paie(PRIX.repas)) return false; const f = j.faim ? 1 : 0; j.pv = Math.min(j.st.pvm, j.pv + SOIN.repas); affame(0); dit('repas', { ici: 1, f }); return true; }
  const paie = n => { if (S.j.ess < n) { dit('pauvre', { n }); return false; } S.j.ess -= n; dit('paye', { n }); return true; };
  const gagne = (n, x, z, m) => { const j = M.ail ? M.ail.j : S.j; j.ess += n; j.gagne += n; Clans.gagne(n); if (!M.ail) dit('essence', { n, x, z, m }); };   /* sa part lui revient, même s'il est à un autre étage */

  /* un coup sur un monstre. o : { eff, noyau, perce, contondant, dos, k (outil), perso (celui des dix qui frappe, sinon Elias), crit, loin (hors de vue : rien à montrer) } */
  function blesse(m, q, o) {
    if (m.t === 'ennemi') return Guerre.touche(m, q, o);
    if (m.pv <= 0 || m.zone) return;   /* une pluie de flèches ou une onde n'est pas quelqu'un : lui rendre le coup « tuait » un faux Dernier, 36 000 Essences à chaque fois (corrigé en 2.6) */ const D = MONSTRES[m.t], j = S.j, P = o.perso || j, crit = o.perso ? o.crit || .05 : j.st.crit, q0 = q; let vital = false, ric = false;
    if (o.vital) vital = true;
    if (o.brut) { if (m.e) etage(m).touche(m, o.q0, o, 0, false); vital = !!o.vital; ric = !!o.ric; }   /* le coup d'un ami : tout est déjà calculé chez lui (duo.js) */
    else if (m.t === 'slime') { if (o.noyauT) { vital = true; if (o.k === 'mains' && j.pts.f < 1) { vital = false; } } }
    else if (m.t === 'rival') { if (!vital && Math.random() < (m.et === 'recup' || m.sonne > 0 ? .3 + crit : crit * .5)) vital = true; }
    else if (m.t === 'rat') { if (!vital && (m.sonne > 0 || m.et === 'recup' || (o.dir !== undefined && Math.abs(ecart(o.dir, m.a)) < 1.0)) && Math.random() < .35 + crit * 2.2) vital = true; else if (!vital && Math.random() < crit) vital = true; }
    else if (m.e) { [q, vital, ric] = etage(m).touche(m, q, o, crit, vital); } else if (!o.perce) { const ventre = m.sonne > 0 || m.et === 'cabre'; if (ventre) { vital = true; } else { const c = o.contondant || 0; q *= .05 + c * .62; ric = !c; } }
    if (vital && !o.brut) q *= m.t === 'scarabee' ? 1.35 : m.t === 'raie' || m.t === 'boss' ? Math.min(1.9, o.noyau || 2) : m.e === 3 ? Math.min(2.4, o.noyau || 2) : o.noyau || 2; if (Duo.invite && !o.perso) return Duo.frappe(m, q0, q, vital, ric, o); (m.deg = m.deg || {})[o.perso ? P.k : 'elias'] = ((m.deg || {})[o.perso ? P.k : 'elias'] || 0) + Math.min(q, m.pv); m.pv -= q; m.vu = 1; const mort = m.pv <= 0; if (!o.loin) { dit('coup', { m: m.id, mt: m.t, x: m.x, z: m.z, q, vital, ric, mort, k: o.k, perso: o.perso ? P.k : 0, dx: m.x - P.x, dz: m.z - P.z }); if (m.e) etage(m).alerte(m, P); else if (m.t !== 'rival') alerte(m); }
    if (!o.perso && o.eff) { for (const s in o.eff) effort(s, o.eff[s] * (ric ? .55 : 1)); if (vital && o.legere !== undefined) effort('d', .55); if (vital && o.jet) effort('d', .8); }
    if (mort) tue(m, o); else if (o.rec) { if (o.loin) return; if (m.e) return etage(m).recul(m, P, o); const l = Math.hypot(m.x - P.x, m.z - P.z) || 1, k = o.rec / (m.t === 'scarabee' ? 9 : m.t === 'slime' ? 2.6 : 2); m.px = (m.x - P.x) / l * k; m.pz = (m.z - P.z) / l * k; if (m.t === 'rat' && (q > 4.5 || vital) && m.et !== 'bond') { m.et = 'recup'; m.tm = .3; } if (m.t === 'slime' && m.et === 'arme') { m.et = 'approche'; m.tm = .5; } }
  }
  function tue(m, o = {}) {
    if (m.t === 'rival') { m.pv = 1; return Clans.finDuel(true, 0, m); } const D = MONSTRES[m.t]; m.pv = 0; const i = S.mo.indexOf(m); if (i >= 0) S.mo.splice(i, 1); { const T = o.perso ? o.perso.tue : S.tue; T[m.t] = (T[m.t] || 0) + 1; } if (m.t === 'reflet') Ciel.vaincu(m.qui); const nouv = !S.connu[m.t]; S.connu[m.t] = 1; if (!o.loin) dit('tue', { m: m.id, mt: m.t, x: m.x, z: m.z, nouv, premier: m.premier, perso: o.perso ? o.perso.k : 0 }); if (!m.rel) partage(m, o.perso ? o.perso.k : 'elias', o.loin); if (m.e === 3) Os.tombe(m);
    if (m.dome) { let n = 0; for (const s of S.mo) if (s.pl && s.dome && dist(s, m) < 6.5 && n < 3 && Math.random() < .55) { s.pl = o.loin ? 0 : 2; s.tm = .5 + Math.random() * 1.4 + n * .3; n++; } if (n && !o.loin) dit('plafond', { x: m.x, z: m.z }); return n; }
  }
  /* guide A.1.2 : l'Essence se partage selon ce que chacun a fait, plus un petit bonus pour qui achève. Ceux qui sont à terre n'ont rien (A.1.4) */
  function partage(m, exec, loin) {
    const E = m.ess || MONSTRES[m.t].ess, deg = m.deg || {}; let L = Object.keys(deg).filter(k => { if (k === 'elias') return !M.fin; const g = Camp.de(k); return g && g.vivant && !(g.terre > 0); }); if (!L.length) L = [exec]; const tot = L.reduce((a, k) => a + (deg[k] || 1), 0), P = L.map(k => { const v = E * (.9 * (deg[k] || 1) / tot + (k === exec ? .1 : 0)); return { k, n: Math.floor(v), r: v % 1 }; }).sort((a, b) => b.r - a.r); let reste = E - P.reduce((a, p) => a + p.n, 0);
    for (let i = 0; reste > 0; i++, reste--) P[i % P.length].n++; for (const p of P) if (p.n) { if (p.k === 'elias') gagne(p.n, m.x, m.z, m.t); else Camp.recoit(Camp.de(p.k), p.n, m, loin); }
  }
  /* la meute et la grappe réagissent (guide C.2) */
  function alerte(m) { if (m.et === 'calme' || m.et === 'guet') { m.et = 'approche'; m.tm = .1; } m.al2 = 12; for (const s of S.mo) if (s !== m && s.et === 'calme' && !s.pl && ((m.t === 'rat' && s.me === m.me) || (m.t === 'slime' && s.t === 'slime' && dist(s, m) < 3.6 && m.z < -34))) { s.et = 'approche'; s.tm = Math.random() * .4; s.al2 = 10; } }

  /* ---------- Elias ---------- */
  const armeDe = () => ARMES[S.j.arme];
  /* une panoplie ne vaut que complète : l'arme en main et l'armure sur le dos */
  const panoplie = k => { const j = S.j, a = ARMURES[j.armure]; return !!(a && a.pan === k && ARMES[j.arme].pan === k); };
  function poidsLourd(A) { return A.poids ? borne((S.j.st.f + 1.35) / (A.poids + 1), .5, 1.12) : 1; }
  /* l'onde de la Raie étourdit, mais on s'y fait : la même cible y résiste ensuite deux secondes et demie */
  /* étourdir (2.6, demande d'Aurélien) : le Dernier s'habitue. La première fois compte en entier, la deuxième à moitié, la troisième au quart, puis plus rien ; vingt secondes sans être étourdi, et il l'oublie. Le compte est le même pour tous ceux qui se battent. Chez l'invité, c'est l'hôte qui décide (duo.js) */
  const HABITUDE = { k: [1, .5, .25], oubli: 20 };
  function etourdit(m, d) { if (m.t !== 'boss' || Duo.invite) { m.sonne = Math.max(m.sonne || 0, d); return true; } if (m.sonne > .05) return false; if (S.joue - (m.rzt ?? -99) > HABITUDE.oubli) m.rz = 0; const k = HABITUDE.k[m.rz || 0]; if (!k) { if (!(S.joue - (m.rzd ?? -99) < 2)) { m.rzd = S.joue; dit('resiste', { m: m.id, x: m.x, z: m.z }); } return false; } m.rz = (m.rz || 0) + 1; m.rzt = S.joue; m.sonne = d * k; return true; }
  const ebranle = (m, t) => { if (m.t === 'boss' || m.rso > S.joue) return; m.sonne = Math.max(m.sonne || 0, t); m.rso = S.joue + t + 2.5; };
  const cadence = A => A.cad / (A.poids ? poidsLourd(A) : 1 + .045 * S.j.st.a) / (S.j.fatigue ? .88 : 1);
  const puissance = A => { let k = 1; for (const s in A.sc) k += A.sc[s] * S.j.st[s]; return A.b * k * (A === armeDe() ? Ville.facteur(S.j.arme) : 1); };
  const leger = A => !A.poids || S.j.st.f >= A.poids;                                // Seuil de Légèreté (guide B.7.3)
  /* cmd : { mx, mz (direction clavier), but {x,z} (clic), vise {x,z}, att, jet, esq, comp, dt } */
  function elias(cmd, dt) {
    if (S.j.ivre > 0) { S.j.ivre -= dt; if (S.j.ivre <= 0) { S.j.ivre = 0; derive(); } } if (S.j.tient) { if (cmd.mx || cmd.mz || cmd.but || cmd.esq || cmd.att || cmd.jet || M.actifs > 0) Ville.leve(); else { Ville.tenu(dt); return; } }
    const j = S.j, L = M.L, st = j.st, A = armeDe(); j.iv = Math.max(0, (j.iv || 0) - dt); j.rip = Math.max(0, (j.rip || 0) - dt); j.cdE = Math.max(0, (j.cdE || 0) - dt); j.cdA = Math.max(0, (j.cdA || 0) - dt); j.cdJ = Math.max(0, (j.cdJ || 0) - dt); j.bou = 0; M.touche = (M.touche || 0) + dt; let vx = 0, vz = 0; const ox = j.x, oz = j.z;
    if (cmd.vise) { j.vx = cmd.vise.x; j.vz = cmd.vise.z; } const av = angle(j.vx - j.x, j.vz - j.z);
    let mx = cmd.mx || 0, mz = cmd.mz || 0; const cl = mx || mz; if (cl) { const l = Math.hypot(mx, mz); mx /= l; mz /= l; j.but = null; } else if (cmd.but) { j.but = { x: cmd.but.x, z: cmd.but.z }; j.bute = 0; } if (cmd.stop) j.but = null;
    // esquive : elle passe avant tout le reste
    if (cmd.esq && j.cdE <= 0 && !(j.esq > 0) && !(j.charge > 0)) { let dx = mx, dz = mz; if (!cl) { if (j.but) { dx = j.but.x - j.x; dz = j.but.z - j.z; } else { dx = j.vx - j.x; dz = j.vz - j.z; } const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; } j.esq = ESQUIVE.t; j.ex = dx; j.ez = dz; j.iv = Math.max(j.iv, ESQUIVE.iv + .006 * st.a); j.cdE = ESQUIVE.cd / (1 + .035 * st.a) + ESQUIVE.t; j.att = null; j.juste = 0; if (panoplie('heron')) j.rip = 1.35; dit('esquive', { x: j.x, z: j.z, dx, dz }); if (S.lieu !== 'surface') effort('a', .12); }
    /* à pas feutrés : ni l'eau ni la roche ne vous trahissent */ j.doux = cmd.doux && !(j.esq > 0) ? 1 : 0;
    let f = 1; if (j.att) f = A.poids ? .42 : A.mode === 'taille' ? .68 : .8; if (j.canal > 0) f = .5; if (j.doux) f *= .44;
    if (j.esq > 0) { const v = ESQUIVE.d * (1 + .02 * st.a) / ESQUIVE.t; L.bouge(j, j.ex * v * dt, j.ez * v * dt, RAYON); j.esq -= dt; }
    else if (j.charge > 0) { j.charge -= dt; const q = L.bouge(j, j.ex * 15 * dt, j.ez * 15 * dt, RAYON); for (const m of cibles()) if (Math.abs(m.x - j.x) < (m.e ? 4 : 2) && memeLieu(m) && !(m.e && m.pl) && dist(m, j) < 1.1 + MONSTRES[m.t].r && !j.frappes.has(m.id)) { j.frappes.add(m.id); const nc = j.comp ? j.comp.n - 1 : 0; if (etourdit(m, (m.t === 'scarabee' ? 1.4 : 1.8) + .15 * nc)) { m.et = 'recup'; m.tm = .4; } blesse(m, (6 + st.f * 1.2 + st.r * .8) * (1 + .2 * nc), { eff: { f: 1.2 }, contondant: 1, rec: 12, k: 'rempart' }); maitrise(1.5); } if (q < 15 * dt * .4) { if (j.charge > .06) dit('choc', { x: j.x, z: j.z, r: 3 }); j.charge = 0; } }
    else if (cl) L.bouge(j, mx * st.vit * f * dt, mz * st.vit * f * dt, RAYON);
    else if (j.but) { const r = L.pasVers(j, j.but.x, j.but.z, st.vit * f * dt, RAYON); if (r === 'arrive') j.but = null; else if (r === 'bute') { j.bou = 1; j.bute = (j.bute || 0) + dt; if (j.bute > .12) j.but = null; } }
    j.v = Math.hypot(j.x - ox, j.z - oz) / Math.max(dt, .001); const marche = j.v > .5 && !(j.esq > 0); j.mvx = j.x - ox; j.mvz = j.z - oz; Clans.barre(j, ox, oz);
    // regard : vers la cible quand on frappe, sinon vers la marche
    const va = j.att || j.tir > 0 || cmd.att ? av : marche ? angle(j.mvx, j.mvz) : j.esq > 0 ? angle(j.ex, j.ez) : j.a; j.a += borne(ecart(va, j.a), -1, 1) * Math.min(1, dt * (j.att || cmd.att ? 26 : 15));
    /* un geste à la fois : on frappe ou on lance, jamais les deux (Aurélien, 28/12/2026). Une demande faite pendant l'autre geste attend son tour un court instant ; un coup pas encore porté s'efface devant une lame qui part */
    const pris = j.esq > 0 || j.charge > 0 || j.canal > 0; j.occ = Math.max(0, (j.occ || 0) - dt); j.fA = cmd.att && j.occ > 0 ? .35 : Math.max(0, (j.fA || 0) - dt); j.fJ = cmd.jet && j.att && j.att.fait ? .35 : Math.max(0, (j.fJ || 0) - dt); j.tir = Math.max(0, (j.tir || 0) - dt); if ((cmd.jet || j.fJ > 0) && j.cdJ <= 0 && !pris && !(j.att && j.att.fait)) { j.fJ = 0; lance(av); }
    // frapper
    if ((cmd.att || j.fA > 0) && !j.att && !(j.occ > 0) && j.cdA <= 0 && !pris) { j.fA = 0; const c = cadence(A); j.att = { t: 0, c, n: j.nco = ((j.nco || 0) + 1) % 4, fait: 0 }; dit('elan', { k: j.arme, n: j.nco, c }); }
    if (j.att) { j.att.t += dt; const u = j.att.t / j.att.c; if (!j.att.fait && u > (A.poids ? .5 : .32)) { j.att.fait = 1; frappe(A, av); } if (u >= 1) { j.att = null; } }
    // se soigner
    if (cmd.soin && !(j.canal > 0)) { const k = cmd.soin; const n = k === 'potion' ? j.potions : k === 'superieure' ? j.superieures : j.onguents; if (!n) dit('vide', { k }); else if (j.pv >= j.st.pvm - .5 && !j.saigne) dit('plein'); else { j.canal = k === 'onguent' ? .85 : .45; j.canalK = k; dit('canal', { k }); } } if (j.canal > 0) { j.canal -= dt; if (j.canal <= 0) soigne(j.canalK); }
    if (cmd.repas) Forme.commence(); if (j.rep) Forme.pas(dt, cl || !!j.but || j.esq > 0 || !!j.att || j.tir > 0 || j.canal > 0 || j.charge > 0);
    pouvoir(cmd, av, dt);
    // courir devant un danger, c'est de l'Agilité
    if (marche && S.lieu !== 'surface') { let p = 0; for (const m of S.mo) if ((m.t !== 'slime') && m.et !== 'calme' && Math.abs(m.x - j.x) < 8 && memeLieu(m) && m.t !== 'etoile' && dist(m, j) < 7) p++; if (p) { if (j.doux) effort('d', dt * .3); else effort('a', dt * .3 * Math.min(3, p)); } } if (S.lieu === 'etage2') Ciel.bruit(j, j.v, dt, { doux: j.doux, esq: j.esq > 0, coup: !!j.att });
    // sang, repos, faim
    if (j.saigne > 0) { j.saigne -= dt; j.pv -= dt * 1.5 * st.red; if (S.loi === 'recit') j.pv = Math.max(j.pv, Math.min(4, j.pv + dt * 1.5 * st.red)); M.goutte = (M.goutte || 0) - dt; if (M.goutte <= 0) { M.goutte = .5; dit('goutte', { x: j.x, z: j.z }); } if (j.saigne <= 0) { j.saigne = 0; dit('coagule'); } if (j.pv <= 0) meurt(null, { k: 'sang' }); }
    if (j.hot > 0) { const q = Math.min(j.hot, dt * 7.5); j.hot -= q; j.pv = Math.min(st.pvm, j.pv + q); } if (M.touche > 5 && j.pv > 0) j.pv = Math.min(st.pvm, j.pv + dt * (.22 + .13 * st.r) * (j.faim ? .3 : 1)); if (j.niv) j.mana = Math.min(st.manam, j.mana + dt * (M.ful ? 0 : 3.1 + .25 * (j.comp ? j.comp.n : 0)));
  }
  /* les armes qui frappent de loin : celles qu'un ami peut tenir (duo.js) */
  function tire(A, av) { const j = S.j, v = A.vit || 24, a = av + (Math.random() - .5) * Math.max(.015, .09 - .02 * j.st.d), p = { k: A.jet || 'couteau', x: j.x + Math.sin(a) * .4, z: j.z + Math.cos(a) * .4, y: 1.35, vx: Math.sin(a) * v, vz: Math.cos(a) * v, d: 0, max: A.por, but: 0, perce: 1, J: { b: puissance(A), eff: A.eff, sc: {}, noyau: A.noyau, contondant: A.contondant, r: .15 } }; M.proj.push(p); if (Duo.invite) Duo.agit.jet(p); dit('lance', { k: p.k, x: j.x, z: j.z, a }); }
  function frappe(A, av) {
    if (A.mode === 'tir') return tire(A, av);
    const j = S.j, L = M.L, st = j.st, por = A.por + (A.poids ? 0 : .0), ux = Math.sin(av), uz = Math.cos(av), q = puissance(A), T = [], rip = j.rip > 0, onde = panoplie('raie'); let n = 0;
    for (const m of cibles()) { if (m.pl || Math.abs(m.x - j.x) > 6 || Math.abs(m.z - j.z) > 6 || !memeLieu(m)) continue; const D = MONSTRES[m.t], dx = m.x - j.x, dz = m.z - j.z, d = Math.hypot(dx, dz), r = m.t === 'scarabee' ? .95 : D.r; if (d > por + r) continue; const e = Math.abs(ecart(angle(dx, dz), av)), lat = Math.asin(Math.min(1, r / Math.max(d, r + .001))); if (e > A.demi + lat * .92 && d > r + .12) continue; if (!L.libre(j.x, j.z, m.x, m.z, .02, L.mur)) continue; T.push([d, m]); }
    T.sort((a, b) => a[0] - b[0]); const max = A.mode === 'taille' ? 6 : A.mode === 'marteau' ? 4 : A.k === 'lance' ? 2 : 1;
    // un estoc choisit d'abord la cible que pointe vraiment la souris
    if (max === 1 && T.length > 1) T.sort((a, b) => Math.abs((a[1].x - j.x) * uz - (a[1].z - j.z) * ux) - Math.abs((b[1].x - j.x) * uz - (b[1].z - j.z) * ux));
    for (const [d, m] of T.slice(0, max)) {
      const o = { eff: n ? moitie(A.eff) : A.eff, noyau: A.noyau, contondant: A.contondant, rec: A.rec, k: j.arme, dir: av, legere: A.legere }; if (m.t === 'slime') { const [nx, nz] = noyau(m), lx = nx - j.x, lz = nz - j.z, c = Math.abs(lx * uz - lz * ux), w = A.mode === 'taille' ? .3 : A.mode === 'marteau' ? .32 : .06; o.noyauT = c < st.marge + w && (leger(A) || c < .2); }
      let k = q; if (leger(A) && Math.random() < st.crit * .5) { o.vital = m.t === 'rat' ? true : o.vital; k *= 1.15; } if (rip && !n) { k *= 3; o.vital = true; j.rip = 0; dit('riposte', { x: m.x, z: m.z }); } if (onde && !n) for (const v of cibles()) if (v !== m && !v.pl && v.pv > 0 && memeLieu(v) && dist(v, m) < 2.9) { ebranle(v, .5); blesse(v, k * .3, { eff: {}, contondant: .9, rec: 5, k: 'raie', dir: angle(v.x - m.x, v.z - m.z) }); } if (onde && !n) ebranle(m, .32); if (onde && !n) dit('onde3', { x: m.x, z: m.z }); blesse(m, k * alea(.92, 1.08), o); if (A.acide && m.t === 'slime') subit(A.acide, null, { k: 'acide', muet: 1, er: .9 }); n++;
    } dit('frappe', { k: j.arme, x: j.x, z: j.z, a: av, n, por, demi: A.demi, mode: A.mode, co: j.nco }); if (!n && A.poids) dit('sol', { x: j.x + ux * 1.3, z: j.z + uz * 1.3 }); if (!n && S.lieu !== 'surface') for (const s in A.eff) effort(s, A.eff[s] * .04);
  }
  const moitie = e => { const r = {}; for (const k in e) r[k] = e[k] * .5; return r; };
  /* le noyau dérive dans la gelée */
  const noyau = m => { const t = S.joue * .9 + m.id * 2.7, r = .2; return [m.x + Math.cos(t) * r * Math.sin(t * .37 + 1), m.z + Math.sin(t * 1.13) * r]; };
  /* ce qu'une lame peut toucher : les bêtes, et l'adversaire d'un duel */
  const cibles = () => { const L = M.rival ? S.mo.concat(M.rival) : S.mo, G = M.guerre && Guerre.cibles(); return G ? L.concat(G) : L; };   /* et, pendant une bataille entre les clans, ceux d'en face (guerre.js) */
  const lieuDe = m => m.surf ? 'surface' : m.e === 3 ? 'etage3' : m.e ? 'etage2' : 'donjon', memeLieu = m => lieuDe(m) === S.lieu;
  /* ce qui partirait maintenant. Les Éclats reviennent toujours : on compte seulement ceux qui sont en l'air */
  const enMain = k => (S.j[JETS[k].c] || 0) - (JETS[k].retour ? M.proj.filter(p => p.k === k && !p.perso).length : 0), jetDe = () => enMain(S.j.jet) > 0 ? S.j.jet : ['eclat', 'acier', 'couteau', 'pierre'].find(k => enMain(k) > 0) || null;
  /* passer d'une arme de lancer à l'autre */
  function autreJet() { const L = ['eclat', 'acier', 'couteau', 'pierre'].filter(k => (S.j[JETS[k].c] || 0) > 0); if (L.length < 2) return false; S.j.jet = L[(L.indexOf(jetDe()) + 1) % L.length]; dit('jet', { k: S.j.jet }); return true; }
  function lance(av) {
    const j = S.j, k = jetDe(); if (!k) { j.cdJ = .4; dit('vide', { k: j.eclats ? 'eclat' : 'pierre' }); return; } const J = JETS[k]; if (!J.retour) j[J.c]--; j.cdJ = j.occ = J.cad / (1 + .03 * j.st.d); j.tir = .28; j.att = null; const dis = Math.max(.02, .14 - .03 * j.st.d) * (j.faim ? 1.4 : 1), a = av + (Math.random() - .5) * dis, dv = Math.hypot(j.vx - j.x, j.vz - j.z);
    M.proj.push({ k, x: j.x + Math.sin(a) * .4, z: j.z + Math.cos(a) * .4, y: 1.35, vx: Math.sin(a) * J.v, vz: Math.cos(a) * J.v, d: 0, max: J.retour ? borne(dv + 2.5, 8, 17) : borne(dv + 1.4, 5, 13 + st('f')), but: dv, perce: (J.perce || 1) + (J.perce && panoplie('etoile') ? 1 : 0), pui: panoplie('etoile') ? 1.6 : 1 }); if (Duo.invite) Duo.agit.jet(M.proj[M.proj.length - 1]); dit('lance', { k, x: j.x, z: j.z, a });
  }
  const st = s => S.j.st[s];
  function projectiles(dt0) {
    const L = M.L, j = S.j; for (const p of M.proj) {
      if (p.fini) continue; const dt = dt0 * temps(p.x, p.z, 'jet'); if (p.ret) { /* il revient : tout droit vers la main, et coupe encore au passage */ const dx = j.x - p.x, dz = j.z - p.z, l = Math.hypot(dx, dz) || 1, v = 29; p.vx = dx / l * v; p.vz = dz / l * v; p.y = 1.2; if (l < .8) { p.fini = 1; p.main = 1; dit('retour', { x: p.x, z: p.z }); continue; } } const J = p.k === 'oeil' ? { b: 9, eff: { d: 1.4 }, sc: { d: .2 }, noyau: 2.4, r: .3 } : p.J || JETS[p.k], v = Math.hypot(p.vx, p.vz), n = Math.ceil(v * dt / .2);
      for (let i = 0; i < n && !p.fini; i++) {
        const q = dt / n; p.x += p.vx * q; p.z += p.vz * q; p.d += v * q; p.y = mel(1.3, .3, borne(p.d / p.max, 0, 1) ** 2);
        for (const m of cibles()) { if (p.vis || m.pl === 1 || !memeLieu(m) || (p.T && p.T.has(m.id))) continue; const D = MONSTRES[m.t], d = Math.hypot(m.x - p.x, m.z - p.z); if (d > D.r * .92 + J.r) continue; if (J.perce) (p.T = p.T || new Set()).add(m.id); const l = Math.hypot(p.vx, p.vz), ux = p.vx / l, uz = p.vz / l, o = { eff: p.perso ? null : J.eff, noyau: J.noyau, contondant: J.contondant, jet: 1, rec: 3, k: p.k, dir: angle(ux, uz), perso: p.perso }; if (m.t === 'slime') { const [nx, nz] = noyau(m); o.noyauT = Math.abs((nx - p.x) * uz - (nz - p.z) * ux) < j.st.marge + .05 + J.r; } if (p.k === 'oeil') { o.perce = 1; o.vital = m.t !== 'slime' || true; maitrise(1.5); (p.T = p.T || new Set()).add(m.id); } let b = J.b * (p.pui || 1); if (!p.perso) for (const s in J.sc) b *= 1 + J.sc[s] * j.st[s]; blesse(m, b * (p.ret ? .6 : 1), o); if (J.perce) { if (!p.ret && --p.perce <= 0) { p.ret = 1; p.T = new Set([m.id]); } } else if (p.k !== 'oeil') { p.fini = 1; p.sol = 1; } break; }
        if (!p.fini && p.k === 'eclat' && !p.vis) { if (!p.ret && (p.d >= p.max || L.dm(p.x, p.z) < .1 || L.d(p.x, p.z) < .02)) { if (p.d < p.max) dit('impact', { k: p.k, x: p.x, z: p.z }); Ciel.son(p.x, p.z, 9); p.ret = 1; p.T = new Set(); break; } } else if (!p.fini && (p.d >= p.max || L.dm(p.x, p.z) < .05 || (p.k !== 'oeil' && L.d(p.x, p.z) < .02))) { p.fini = 1; p.sol = 1; dit('impact', { k: p.k, x: p.x, z: p.z }); if (!p.vis && p.k !== 'oeil') Ciel.son(p.x, p.z, 11); }
      }
      if (p.fini && !p.perso && !p.J && p.k !== 'oeil' && !JETS[p.k].retour && !p.vis && Math.random() < (p.k === 'pierre' ? .7 : .92)) { const q = { x: p.x - p.vx * .02, z: p.z - p.vz * .02 }; M.ramasse = M.ramasse || []; M.ramasse.push({ k: p.k, x: q.x, z: q.z, t: S.joue, l: S.lieu }); }
    } M.proj = M.proj.filter(p => !p.fini);
    if (M.ramasse) { M.ramasse = M.ramasse.filter(r => { if (r.l !== S.lieu) return S.joue - r.t < 90; const c = JETS[r.k].c; if (S.joue - r.t > .45 && Math.hypot(r.x - j.x, r.z - j.z) < 1.05 && (j[c] || 0) < (r.k === 'pierre' ? Forme.max(j, c) : JETS[r.k].max)) { j[c] = (j[c] || 0) + 1; dit('ramasse', { k: r.k, x: r.x, z: r.z }); return false; } return S.joue - r.t < 90; }); if (M.ramasse.length > 60) M.ramasse.shift(); }
  }
  /* la compétence unique */
  function pouvoir(cmd, av, dt) {
    const j = S.j, c = j.comp; M.ecorce = Math.max(0, (M.ecorce || 0) - dt); if (!c || c.k !== 'fulgurance') M.ful = false; if (!c) return; const k = c.k, P = POUVOIRS[k], ux = Math.sin(av), uz = Math.cos(av); j.cdC = Math.max(0, (j.cdC || 0) - dt);
    if (k === 'fulgurance') { const on = cmd.compT && j.mana > (M.ful ? .5 : 8); if (on && !M.ful) dit('fulgurance', { on: 1 }); if (!on && M.ful) dit('fulgurance', { on: 0 }); M.ful = on; if (on) { j.mana -= dt * (20 - c.n * 1.6); let p = 0; for (const m of S.mo) if (m.et !== 'calme' && memeLieu(m) && dist(m, j) < rayon(c.n)) p++; maitrise(dt * 1.6 * Math.min(2, p)); if (j.mana <= .5 && !M.vide) { dit('surchauffe'); } } return; }
    if (!cmd.comp || j.cdC > 0) return; const cout = Math.max(12, P.cout - (c.n - 1) * 3); if (j.mana < cout) { dit('mana'); j.cdC = .3; return; }
    if (k === 'foulee') { let b = null, bs = 1e9; for (const m of cibles()) { if (m.pl || !memeLieu(m)) continue; const d = dist(m, j); if (d > 8.5 || !M.L.libre(j.x, j.z, m.x, m.z, .05, M.L.mur)) continue; const s = Math.hypot(m.x - j.vx, m.z - j.vz); if (s < bs) { bs = s; b = m; } } if (!b || bs > 3.4) { dit('sanscible'); j.cdC = .25; return; } j.mana -= cout; j.cdC = .5; const r = MONSTRES[b.t].r + .62; let best = null; for (let i = 0; i < 12; i++) { const a = b.a + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r; if (M.L.d(x, z) > RAYON) { best = [x, z]; break; } } if (!best) return; const x0 = j.x, z0 = j.z; [j.x, j.z] = best; j.but = null; j.iv = .35; j.a = angle(b.x - j.x, b.z - j.z); dit('foulee', { x0, z0, x: j.x, z: j.z }); j.att = null; j.gele = .1; blesse(b, (puissance(armeDe()) * 1.6 + 3 + j.st.a * .6 + c.n) * (1 + .15 * (c.n - 1)), { eff: { a: .8, d: .8 }, vital: 1, perce: 1, noyau: 2.4, rec: 3, k: 'foulee', legere: 1, noyauT: 1 }); maitrise(2); }
    if (k === 'oeil') { j.mana -= cout; j.cdC = .6; j.tir = j.occ = .3; j.att = null; M.proj.push({ k: 'oeil', x: j.x, z: j.z, y: 1.3, vx: ux * 30, vz: uz * 30, d: 0, max: 17, pui: 1 + .2 * (c.n - 1) }); dit('oeil', { x: j.x, z: j.z, a: av }); }
    if (k === 'breche') { j.mana -= cout; j.cdC = 1; j.att = null; j.gele = .12; dit('breche', { x: j.x, z: j.z, a: av }); for (const m of cibles()) { if (!memeLieu(m) || m.pl === 1) continue; const d = dist(m, j); if (d > 7.4) continue; if (Math.abs(ecart(angle(m.x - j.x, m.z - j.z), av)) > .62 && d > 1.4) continue; if (!M.L.libre(j.x, j.z, m.x, m.z, .02, M.L.mur)) continue; if (etourdit(m, 1.8 + .25 * c.n)) { m.et = 'recup'; m.tm = .2; } blesse(m, 5 + j.st.f * 1.5 + c.n, { eff: { f: 1.3 }, contondant: 1, noyauT: 1, noyau: 1.4, rec: 8, k: 'breche' }); maitrise(1); } }
    if (k === 'ecorce') { j.mana -= cout; M.ecorce = 4.6 + .5 * c.n; j.cdC = M.ecorce + 14 - c.n;   /* la pierre doit refroidir (2.6) : sans ce repos, on ne prenait plus jamais un coup dès le niveau 4 */ j.saigne = 0; dit('ecorce'); }
    if (k === 'rempart') { j.mana -= cout; j.cdC = .8; j.ex = ux; j.ez = uz; j.charge = .5; j.iv = .55; j.frappes = new Set(); j.att = null; j.but = null; dit('rempart', { x: j.x, z: j.z, a: av }); }
  }

  /* ---------- les monstres ---------- */
  function cibleDe(m) { let c = S.j, d = dist(m, S.j); if (M.fin || M.fantome || M.terre) d = 99; for (const g of M.allies || []) if (g.pv > 0) { const e = dist(m, g) * (g.attr || 1.05); if (e < d) { d = e; c = g; } } return [c, d]; }
  function mord(m, c, q, o) { if (c === S.j) { if (S.j.iv > 0) { juste(m); return false; } subit(q, m, o); return true; } return Camp.blesseAllie(c, q, m, 0, o); }
  /* esquive juste : passer à travers une attaque qui aurait touché */
  function juste(m) { const j = S.j; if (j.esq > 0 && !j.juste) { j.juste = 1; effort('a', 3.4); j.cdE = Math.min(j.cdE, .12); dit('juste', { x: j.x, z: j.z }); } }
  function monstres(dt0) {
    const j = S.j, L = M.L, am = Duo.ami(); M.flux -= dt0; if (M.flux <= 0) { M.flux = .3; if (!M.ail) L.flux(j.x, j.z, 24); if (am) Duo.champ(L, am); } let pris = 0, actifs = 0; if (M.rival) { Clans.rival(dt0); actifs++; } if (Guerre.enBataille('elias')) actifs += 2; if (M.rivalA && (M.ail || !Duo.loin())) { Clans.rival(dt0, M.rivalA); if (M.ail) actifs++; } for (const m of S.mo) if (m.et === 'arme' || m.et === 'bond') pris += m.t === 'rat' ? 1 : 0;
    for (const m of S.mo.slice()) { const dt = dt0 * tempsM(m);
      if (!memeLieu(m)) continue; const ddx = m.x - j.x, ddz = m.z - j.z; if ((Math.abs(ddx) > 30 || Math.abs(ddz) > 30) && !(am && Math.abs(m.x - am.x) < 30 && Math.abs(m.z - am.z) < 30)) { if (m.et !== 'calme') { nettoie(m); } continue; }
      const D = MONSTRES[m.t], [c, d] = cibleDe(m), dir = angle(c.x - m.x, c.z - m.z); m.tm -= dt; m.sonne = Math.max(0, (m.sonne || 0) - dt); m.bl = Math.max(0, (m.bl || 0) - dt);
      if (m.px || m.pz) { L.bouge(m, m.px * dt, m.pz * dt, D.r * .7); const f = Math.exp(-dt * 7); m.px *= f; m.pz *= f; if (Math.abs(m.px) + Math.abs(m.pz) < .05) m.px = m.pz = 0; }
      if (m.e) { etage(m).bete(m, D, dt); if (m.et !== 'calme' && m.t !== 'etoile') actifs++; continue; }
      if (m.pl === 1) continue; if (m.pl === 2) { if (m.tm <= 0) { m.pl = 3; m.tm = .62; const p = Math.random() < .6 ? .32 : 0; m.x = mel(m.x, c.x + (c === j ? j.mvx * 18 : 0), p); m.z = mel(m.z, c.z + (c === j ? j.mvz * 18 : 0), p); if (L.d(m.x, m.z) < .5) { m.x = m.hx; m.z = m.hz; } dit('chute', { x: m.x, z: m.z, m: m.id }); } continue; } if (m.pl === 3) { if (m.tm <= 0) { m.pl = 0; m.et = 'approche'; m.tm = .7; m.al2 = 14; dit('splash', { x: m.x, z: m.z, r: 1 }); if (d < 1.15) mord(m, c, 7, { k: 'acide', er: .5 }); } continue; }
      if (m.et !== 'calme') actifs++; if (m.sonne > 0) { m.v = 0; continue; }
      (m.t === 'slime' ? slime : m.t === 'rat' ? rat : scarabee)(m, D, c, d, dir, dt, pris); if (m.t === 'rat' && m.et === 'arme' && m.neuf) { m.neuf = 0; pris++; }
      // ils ne se montent pas les uns sur les autres
      if (m.et !== 'bond' && m.et !== 'fonce') for (const n of S.mo) if (n !== m && Math.abs(n.x - m.x) < 1.6 && Math.abs(n.z - m.z) < 1.6 && !n.pl && !n.e) { const r = (D.r + MONSTRES[n.t].r) * (m.t === 'rat' ? 1.12 : .9), e = Math.hypot(m.x - n.x, m.z - n.z); if (e < r && e > .001) { const q = (r - e) * Math.min(1, dt * 11); L.bouge(m, (m.x - n.x) / e * q, (m.z - n.z) / e * q, D.r * .7); } }
    } M.actifs = actifs;
  }
  const tourne = (m, a, dt, v) => { m.a += borne(ecart(a, m.a), -v * dt, v * dt); };
  function marche(m, a, v, dt) { const D = MONSTRES[m.t]; m.v = M.L.bouge(m, Math.sin(a) * v * dt, Math.cos(a) * v * dt, D.r * .72) / Math.max(dt, .001); }
  /* direction de poursuite : tout droit si on voit, sinon par le champ de distances */
  function suivre(m, c, dir) { const am = c !== S.j && Duo.pilote(c); if (c !== S.j && !am || M.L.libre(m.x, m.z, c.x, c.z, .22)) return dir; const v = am ? Duo.vers(m.x, m.z) : M.L.vers(m.x, m.z); return v ? angle(v[0], v[1]) : dir; }
  const voit = (m, c, d, sens) => d < sens && M.L.libre(m.x, m.z, c.x, c.z, .02, M.L.mur);
  const rode = (m, dt, v, R) => { if (m.tm <= 0) { m.tm = alea(1.2, 4.5); m.va = Math.random() < .45 ? 0 : v; const r = Math.hypot(m.hx - m.x, m.hz - m.z); m.da = r > R ? angle(m.hx - m.x, m.hz - m.z) : alea(6.28); } if (m.va) { tourne(m, m.da, dt, 2.4); marche(m, m.a, m.va, dt); if (m.v < m.va * .3) m.tm = Math.min(m.tm, .1); } else m.v = 0; };
  function slime(m, D, c, d, dir, dt) {
    if (m.et === 'calme') { rode(m, dt, .3, 2.6); if (d < D.sens * (m.premier ? .55 : 1) * (c.doux ? .5 : 1) && Math.abs(c.v || 0) > .5 && voit(m, c, d, D.sens)) { m.et = 'approche'; m.al2 = 8; m.tm = .4; } return; }
    m.al2 = (m.al2 || 0) - dt; if (d < 5) m.al2 = Math.max(m.al2, 5); if (m.al2 <= 0 && m.et === 'approche') { m.et = 'calme'; m.hx = m.x; m.hz = m.z; return; }
    if (m.et === 'approche') { const a = suivre(m, c, dir); tourne(m, a, dt, 3); marche(m, m.a, D.v * (.55 + .45 * Math.sin(S.joue * 5 + m.id) ** 2) * (m.premier ? .8 : 1), dt); if (d < 1.95 && m.tm <= 0) { m.et = 'arme'; m.tm = .55; m.vx = c.x; m.vz = c.z; dit('arme', { m: m.id, mt: 'slime' }); } }
    else if (m.et === 'arme') { m.v = 0; tourne(m, dir, dt, 5); if (m.tm <= 0) { m.et = 'bond'; m.tm = .34; const l = Math.max(.01, Math.hypot(c.x - m.x, c.z - m.z)), p = Math.min(l, 2.0); m.bx = (c.x - m.x) / l * p / .34; m.bz = (c.z - m.z) / l * p / .34; m.mordu = 0; } }
    else if (m.et === 'bond') { M.L.bouge(m, m.bx * dt, m.bz * dt, D.r * .6); if (m.tm <= 0) { m.et = 'recup'; m.tm = alea(1.0, 1.7); dit('splash', { x: m.x, z: m.z, r: .7 }); if (d < .98) mord(m, c, 6, { k: 'acide', er: .55 }); } }
    else if (m.tm <= 0) { m.et = 'approche'; m.tm = .3; }
    if (d < .62 && m.et !== 'bond') { m.br = (m.br || 0) - dt; if (m.br <= 0) { m.br = .5; if (c === S.j) { if (!(S.j.iv > 0)) subit(1.6, null, { k: 'acide', er: .7 }); } else Camp.blesseAllie(c, 1.6, m); } }
  }
  function rat(m, D, c, d, dir, dt, pris) {
    if (m.et === 'calme') { rode(m, dt, .9, 4); if (voit(m, c, d, D.sens * (c.doux ? .6 : 1))) { m.et = 'guet'; m.tm = .55; dit('yeux', { m: m.id, x: m.x, z: m.z }); for (const s of S.mo) if (s !== m && s.me === m.me && s.et === 'calme') { s.et = 'guet'; s.tm = .6 + Math.random() * .4; } } return; }
    if (m.et === 'guet') { m.v = 0; tourne(m, dir, dt, 7); if (m.tm <= 0) { m.et = 'approche'; m.tm = alea(.1, .6); m.cote = Math.random() < .5 ? -1 : 1; } return; }
    const meute = S.mo.filter(s => s.me === m.me && s !== m && s.et !== 'calme').length + 1;
    if (m.et === 'fuit') { marche(m, m.da, D.v * 1.1, dt); tourne(m, m.da, dt, 12); if (m.v < 1) m.da += 1.2; if (m.tm <= 0) { m.et = d > 13 ? 'calme' : 'approche'; m.tm = .5; } return; }
    if (d > 20 && m.et === 'approche') { m.et = 'calme'; return; }
    if (m.et === 'approche') {
      if (!m.fui && m.pv < D.pv * .45 && meute === 1 && S.tue.rat > 3 && Math.random() < .35) { m.fui = 1; m.et = 'fuit'; m.tm = 2.6; m.da = dir + Math.PI; return; } m.fui = m.fui || (m.pv < D.pv * .45 ? 1 : 0);
      const vue = M.L.libre(m.x, m.z, c.x, c.z, .22), cercle = 3.5; if (!vue || d > cercle + 1.2) { const a = suivre(m, c, dir); tourne(m, a, dt, 9); marche(m, a, D.v, dt); return; }
      // il tourne autour, cherche le flanc, et attend son tour (un ou deux à la fois)
      const jet = meute > 6 ? 3 : meute > 2 ? 2 : 1; if (m.tm <= 0 && d < 5 && pris < jet && m.sonne <= 0) { m.et = 'arme'; m.tm = .42; m.neuf = 1; dit('arme', { m: m.id, mt: 'rat', x: m.x, z: m.z }); return; }
      const v = d < cercle - .8 ? -.75 : d > cercle + .4 ? .8 : 0, a = Math.atan2(Math.sin(dir) * v + Math.cos(dir) * (m.cote || 1) * .9, Math.cos(dir) * v - Math.sin(dir) * (m.cote || 1) * .9); tourne(m, dir, dt, 10); marche(m, a, D.v * .62, dt); if (m.v < 1) { m.cote = -(m.cote || 1); } if (Math.random() < dt * .35) m.cote = -(m.cote || 1);
    } else if (m.et === 'arme') { m.v = 0; tourne(m, dir, dt, m.tm > .12 ? 9 : 0); if (m.tm <= 0) { m.et = 'bond'; m.tm = .36; const p = Math.min(5.2, d + 1.5); m.bx = Math.sin(m.a) * p / .36; m.bz = Math.cos(m.a) * p / .36; m.mordu = 0; dit('bond', { x: m.x, z: m.z }); } }
    else if (m.et === 'bond') { M.L.bouge(m, m.bx * dt, m.bz * dt, D.r * .7); const cd = Math.hypot(c.x - m.x, c.z - m.z); if (!m.mordu && cd < .88) { if (mord(m, c, D.mord * alea(.85, 1.15), { k: 'morsure', saigne: 5 })) m.mordu = 1; else m.mordu = 2; } if (m.tm <= 0) { m.et = 'recup'; m.tm = m.mordu === 1 ? .5 : .85; } }
    else if (m.et === 'recup') { m.v = 0; if (m.tm <= 0) { m.et = 'approche'; m.tm = alea(.5, 1.5) + (meute > 2 ? .4 : 0); } }
  }
  function scarabee(m, D, c, d, dir, dt) {
    if (m.et === 'calme') { rode(m, dt, .8, 5); m.clic = (m.clic || 0) - dt; if (m.v > .2 && m.clic <= 0) { m.clic = .55; dit('clic', { x: m.x, z: m.z }); } if (voit(m, c, d, D.sens * (c.doux ? .6 : 1))) { m.et = 'guet'; m.tm = .9; dit('scarabee', { x: m.x, z: m.z, m: m.id }); } return; }
    if (d > 22) { m.et = 'calme'; return; }
    if (m.et === 'guet') { m.v = 0; tourne(m, dir, dt, 2.6); if (m.tm <= 0) { m.et = 'approche'; m.tm = .4; } return; }
    if (m.et === 'approche') { const a = suivre(m, c, dir); tourne(m, a, dt, 2.1); marche(m, m.a, D.v, dt); m.clic = (m.clic || 0) - dt; if (m.clic <= 0) { m.clic = .42; dit('clic', { x: m.x, z: m.z }); } const f = Math.abs(ecart(dir, m.a)); if (m.tm <= 0 && d < 2.7 && f < .8) { m.et = 'cabre'; m.tm = 1.0; m.v = 0; dit('cabre', { x: m.x, z: m.z, m: m.id }); } else if (m.tm <= 0 && d > 3.2 && d < 12 && f < .22 && M.L.libre(m.x, m.z, c.x, c.z, .5)) { m.et = 'gratte'; m.tm = .85; dit('gratte', { x: m.x, z: m.z, m: m.id }); } }
    else if (m.et === 'gratte') { m.v = 0; tourne(m, dir, dt, m.tm > .28 ? 1.9 : 0); if (m.tm <= 0) { m.et = 'fonce'; m.tm = 1.25; m.mordu = 0; dit('fonce', { x: m.x, z: m.z }); } }
    else if (m.et === 'fonce') { const x = m.x, z = m.z, L = M.L.bouge(m, Math.sin(m.a) * 12.5 * dt, Math.cos(m.a) * 12.5 * dt, D.r * .8); m.v = 12.5; if (!m.mordu && dist(m, c) < 1.45) { if (mord(m, c, D.charge, { k: 'charge', saigne: 3 })) { m.mordu = 1; if (c === S.j) { S.j.pousse = 1; M.L.bouge(S.j, Math.sin(m.a) * 1.6, Math.cos(m.a) * 1.6, RAYON); } } else m.mordu = 2; } if (L < 12.5 * dt * .45) { m.et = 'recup'; m.sonne = 2.9; m.tm = .2; m.v = 0; dit('assomme', { x: m.x + Math.sin(m.a), z: m.z + Math.cos(m.a), m: m.id }); } else if (m.tm <= 0) { m.et = 'recup'; m.tm = .7; m.v = 0; } }
    else if (m.et === 'cabre') { m.v = 0; tourne(m, dir, dt, m.tm > .4 ? 1.2 : 0); if (m.tm <= 0) { m.et = 'recup'; m.tm = 1.0; const px = m.x + Math.sin(m.a) * 1.1, pz = m.z + Math.cos(m.a) * 1.1; dit('ecrase', { x: px, z: pz, r: 2.3 }); if (Math.hypot(c.x - px, c.z - pz) < 2.3) mord(m, c, 24, { k: 'ecrase' }); } }
    else if (m.tm <= 0) { m.et = 'approche'; m.tm = alea(.5, 1.3); }
  }

  /* la touche maintenue près de quelqu'un à terre (M.geste : qui) : on ne bouge plus, on le relève. Esquiver, c'est lâcher. Le même geste sert à l'ami (duo.js), chez qui il n'est qu'une image : l'hôte compte */
  let geA = ''; function gesteE(cmd, qui, dt) {
    const k = cmd.esq ? '' : M.geste || ''; if (geA && geA !== k) { const g = Camp.de(geA); if (g && g.rq === qui) Resu.lache(g); } geA = k; const r = k ? Resu.geste(S.j, k, qui, dt) : 0; if (r > 1) { const g = Camp.de(k); S.j.v = 0; S.j.but = null; S.j.a = angle(g.x - S.j.x, g.z - S.j.z); } if (r === 3 && qui === 'elias') { const g = Camp.de(k); geA = M.geste = ''; if (Camp.releve(k)) dit('releveA', { k, x: g.x, z: g.z }); } return M.gesteN = r;
  }
  /* ---------- un instant ---------- */
  /* ---------- le temps ralenti (2.6, demande d'Aurélien) : seulement autour de qui s'en sert ----------
     La zone le suit, et grandit avec le niveau : 4 mètres, puis un de plus à chaque fois, 8 au niveau 5. Tout y ralentit, chacun selon l'endroit où il est : les bêtes et leurs flèches au cinquième (les morts de l'étage 3, moins), les compagnons et l'autre joueur à moitié. Le reste de l'étage garde son rythme, et le soleil aussi.
     M.ful : je m'en sers. M.fulA : l'ami s'en sert, et à quel niveau (chez l'hôte). Duo.zoneA : la zone de l'autre joueur. */
  const allure = n => Math.min(1.05, .62 + .09 * n), rayon = n => 3 + n, GENS = .5;
  function zones(l = S.lieu) { const L = [], a = Duo.zoneA(l); if (M.ful && l === S.lieu) L.push({ x: S.j.x, z: S.j.z, n: S.j.comp ? S.j.comp.n : 1, moi: 1 }); if (a) L.push(a); return L; }
  /* à quel rythme le temps passe, à cet endroit : 1, ou moins. Deux zones l'une sur l'autre ne comptent pas double */
  function temps(x, z, quoi = 'bete', marge = 0, l = S.lieu) { if (!M.ful && !M.fulA && !Duo.invite) return 1; for (const q of zones(l)) if (Math.hypot(q.x - x, q.z - z) < rayon(q.n) + marge) return quoi === 'gens' ? GENS : quoi === 'jet' ? .55 : l === 'etage3' ? .46 : .2;   /* sur des morts, le temps a moins de prise */ return 1; }
  const tempsM = m => temps(m.x, m.z, 'bete', (MONSTRES[m.t] || {}).r * .7 || 0, lieuDe(m));
  /* celui qui joue : freiné par sa propre Fulgurance, de moins en moins ; et par la zone de l'autre. S'en servir soi-même en protège : tout à fait à niveau égal ou supérieur, un peu moins par niveau de retard */
  function tempsMoi() { const n = M.ful ? S.j.comp.n : 0, a = Duo.zoneA(S.lieu), b = n ? allure(n) : 1; if (!a || Math.hypot(a.x - S.j.x, a.z - S.j.z) >= rayon(a.n)) return b; return n ? Math.max(GENS, b * (1 - .125 * Math.max(0, a.n - n))) : GENS; }
  function pas(cmd, dt) {
    if (!S || dt <= 0) return; const j = S.j, dt0 = dt; if (j.gele > 0) { j.gele -= dt; dt *= .12; } S.joue += dt; const moi = tempsMoi();
    const ge = M.terre || M.fin ? 0 : gesteE(cmd, 'elias', dt0); if (M.terre) gisant(dt); else if (!M.fin) elias(ge > 1 ? { vise: cmd.vise } : cmd, dt * moi); monstres(dt); projectiles(dt); Camp.pas(dt); Ciel.pas(dt); Os.pas(dt); if (!M.fin) Carnet.pas(dt); if (Duo.hote_ && !Duo.loin()) Duo.secourt(dt0); Duo.ailleurs(dt0 / (M.vit || 1));   /* l'ami, à un autre étage : son monde à lui, à son propre rythme */
    if (!M.fin) { S.h += dt / JOUR.duree; if (S.h > 1 && !M.nuitDite) { M.nuitDite = 1; dit('nuit'); } if (S.h > 1 + JOUR.nuit / JOUR.duree) aube(false); passages(); if (!S.scene1) premierRat(); }
  }
  /* roman, jour 1 : vers la quatrième Essence, un Rat isolé vient barrer la route */
  function premierRat() {
    const j = S.j; if (S.scene1 || S.jour > 1 || S.lieu !== 'donjon' || j.gagne < 4 || j.z < -40 || j.att || S.mo.some(m => m.et !== 'calme' && dist(m, j) < 6)) return; if (S.tue.rat) { S.scene1 = 1; return; } const m = S.mo.find(m => m.t === 'rat' && m.zo === 1); if (!m) return;
    for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, d = alea(8.2, 9.2), x = j.x + Math.sin(a) * d, z = j.z + Math.cos(a) * d; if (z > -5 || M.L.d(x, z) < .7 || !M.L.libre(j.x, j.z, x, z, .1, M.L.mur)) continue; S.scene1 = 1; Object.assign(m, { x, z, hx: x, hz: z, me: m.id, et: 'guet', tm: 1.5, a: angle(j.x - x, j.z - z) }); dit('yeux', { m: m.id, x, z }); return; }
  }
  /* le voile entre le gouffre et la surface */
  function passages() {
    const j = S.j; if (S.lieu === 'surface' && j.z < Carte.GOUFFRE.z - 2.6 && Math.abs(j.x) < 2.6) va('donjon', 0, 3.2, Math.PI); else if (S.lieu === 'donjon' && j.z > 5.2) va('surface', 0, Carte.GOUFFRE.z + 1.4, 0); else if (S.lieu === 'donjon' && j.z < Carte.LIEUX.voile2.z - 2.1) { va('etage2', 0, 3, Math.PI); Ciel.arrive(); } else if (S.lieu === 'etage3' && j.z > 6.2) va('etage2', Ciel.SOLEIL.x, Ciel.SOLEIL.z + 6, 0); else if (S.lieu === 'etage2' && j.z > 6.3) va('donjon', Carte.LIEUX.voile2.x, Carte.LIEUX.voile2.z + 1.6, 0);
    if (S.lieu === 'donjon') { const z = Carte.zone(j.z); if (z > S.prof) { S.prof = z; dit('zone', { z }); } if (j.z < Carte.LIEUX.voile2.z + 4 && !M.dit2) { M.dit2 = 1; dit('voile2'); } }
  }
  function va(l, x, z, a) { if (S.lieu === 'surface' && l !== 'surface') Raid.emporte(''); S.lieu = l; M.L = M.lieux[l]; Object.assign(S.j, { x, z, a, but: null, att: null, esq: 0 }); M.proj = []; M.flux = 0; M.actifs = 0; Camp.suit(x, z); dit('passage', { l }); }

  /* ---------- le Module, la Cabane ---------- */
  function construit(t, x, z) { if (!libreChantier(t, x, z)) return false; if (t === 'cabane') { if (!paie(BATIMENTS.cabane.prix)) return false; } else if (!Ville.pret(t)) return false; else if (t.startsWith('halle_') && Halles.clan(t) !== S.j.clan) return false; Ville.pose(t, x, z); const j = S.j; if (S.lieu === 'surface' && M.L.d(j.x, j.z) < RAYON) for (let i = 0; i < 60 && M.L.d(j.x, j.z) < RAYON + .1; i++) { const [gx, gz] = M.L.grad(j.x, j.z); j.x += gx * .15; j.z += gz * .15; } return true; }
  /* sauf : le bâtiment qu'on est en train de déplacer, qui ne se gêne pas lui-même */
  function libreChantier(t, x, z, sauf) { const [a, c] = Carte.EMPRISE[t.startsWith('halle_') ? 'halle' : t], L = M.lieux.surface; if (L && Math.min(L.dm(x - a, z - c), L.dm(x + a, z - c), L.dm(x - a, z + c), L.dm(x + a, z + c)) < .8) return false; if (Math.hypot(x, z) > Carte.chantier(S.bat) || z < -13 && Math.hypot(x, z - Carte.GOUFFRE.z) < 9 + a) return false; if (Math.abs(x) < a + 5.2 && Math.abs(z) < c + 5.6) return false; if (Math.abs(x) < a + 2 && z < 0) return false; const fe = /^halle/.test(t) ? [3.7, 4.1] : [2.8, 2.8];   /* plus large pour une Halle : sinon le clan voisin déplacerait son feu (quartiers.js, libreFeu) */ if (Quartiers.feux().some(f => Math.abs(f.x - x) < a + fe[0] && Math.abs(f.z - z) < c + fe[1])) return false; return S.bat.every(b => { if (b === sauf || b.por) return true; const [p, q] = Carte.EMPRISE[b.t], sud = b.t === 'halle' && z > b.z || /^halle/.test(t) && b.z > z ? 2.6 : 0;   /* devant une Halle, de quoi garder l'entrée (2.5) */ return Math.abs(b.x - x) > a + p + .4 || Math.abs(b.z - z) > c + q + 1.1 + sud; }); }
  function verse(ou, n) { const j = S.j; n = Math.min(n, j.ess); if (ou === 'quota') n = Math.min(n, S.quota.requis - S.quota.verse); else n = Ville.pousse(ou, n); if (n <= 0) return 0; j.ess -= n; if (ou === 'quota') { S.quota.verse += n; S.quota.moi = (S.quota.moi || 0) + n; Clans.versE(n); } Union.verse(j.clan, ou, n); dit('verse', { ou, n, plein: ou === 'quota' ? S.quota.verse >= S.quota.requis : Ville.pret(ou) }); return n; }
  function achete(k) {
    const j = S.j; if (k === 'repas') return mange(); if (k === 'ecuelle') { if (Forme.nb(j) >= Forme.place(j)) { dit('trop'); return false; } if (!paie(PLATS.ecuelle.emp)) return false; Forme.sac(j).ecuelle++; dit('achat', { k }); return true; } if (k === 'dos') { if (j.dos || !paie(DOS.prix)) return false; j.dos = 1; dit('achat', { k }); dit('sacDos'); return true; } if (k === 'onguent') { if (j.onguents >= Forme.max(j, 'onguents')) { dit('trop'); return false; } if (!paie(PRIX.onguent)) return false; j.onguents++; dit('achat', { k }); return true; } if (k === 'potion') { if (j.potions >= Forme.max(j, 'potions')) { dit('trop'); return false; } if (!paie(PRIX.potion)) return false; j.potions++; dit('achat', { k }); return true; } if (k === 'superieure') { if (Ville.niv('infirmerie') < 2) return false; if ((j.superieures || 0) >= Forme.max(j, 'superieures')) { dit('trop'); return false; } if (!paie(PRIX.superieure)) return false; j.superieures = (j.superieures || 0) + 1; dit('achat', { k }); return true; }
    if (k === 'couteau') { if (j.couteaux >= JETS.couteau.max) { dit('trop'); return false; } if (!paie(5)) return false; j.couteaux = JETS.couteau.max; j.jet = 'couteau'; dit('achat', { k }); return true; } if (k === 'cabane2') { const b = S.bat.find(b => b.t === 'cabane' && b.niv === 1); if (!b || !paie(PRIX.cabane2)) return false; b.niv = 2; Carte.batis(M.lieux.surface, S.bat); dit('bati', { b, niv: 2 }); return true; }
    const A = ARMES[k]; if (!A || j.armes.includes(k) || !paie(A.prix)) return false; j.armes = j.armes.filter(a => a !== 'mains' || true); j.armes.push(k); if (k === 'poignard_f') j.armes = j.armes.filter(a => a !== 'poignard_r'); if (k === 'masse') j.armes = j.armes.filter(a => a !== 'stalagmite'); prend(k); dit('achat', { k }); return true;
  }
  function prend(k) { if (!S.j.armes.includes(k)) return; S.j.arme = k; S.j.att = null; if (Duo.invite) Duo.main(k); derive(); dit('arme_en_main', { k }); }
  function suivante(s = 1) { const L = S.j.armes.filter(a => a !== 'mains' || S.j.armes.length === 1 || true), i = L.indexOf(S.j.arme); prend(L[(i + s + L.length) % L.length]); }
  const tasIci = () => S.lieu === 'etage3' ? S.tas3 || [] : S.lieu === 'etage2' ? S.tas2 || [] : S.tas;
  function ramasseTas(i) { const j = S.j, T = tasIci(), m = Forme.max(j, 'pierres'); if (T[i] <= 0) return 0; if (j.pierres >= m) { if (M.pleinT !== i) { M.pleinT = i; dit('poches', { n: m, d: j.dos ? 1 : 0 }); } return 0; } const n = Math.min(T[i], m - j.pierres); j.pierres += n; T[i] -= n; dit('tas', { n, i }); return n; }
  function prendStalagmite() { const j = S.j; if (j.armes.includes('stalagmite') || j.armes.includes('masse')) return; j.armes.push('stalagmite'); prend('stalagmite'); dit('achat', { k: 'stalagmite' }); }
  function dort(ou) { if (M.fin) return; aube(true, ou); }
  /* loi du récit : on revient à l'aube enregistrée */
  return { nouveau, reprend, derive, pas, monstres, elias, projectiles, effort, niveau, propose, choisit, maitrise, peuple, aube, dort, subit, blesse, tue, soigne, mange, construit, libreChantier, verse, achete, prend, suivante, ramasseTas, prendStalagmite, cadence, puissance, leger, armeDe, noyau, va, gagne, pointsTot, memeLieu, lieuDe, tasIci, mord, ebranle, etourdit, allure, rayon, zones, temps, tempsM, tempsMoi, panoplie, jetDe, enMain, autreJet, jugement, marche, tourne, suivre, nettoie, debout, renonce, gesteE };
})();
