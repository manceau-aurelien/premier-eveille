'use strict';
/* PREMIER ÉVEILLÉ — la politique des clans (version 2.4, choix d'Aurélien du 01/01/2027 : « A et B ensemble »). Règles seulement ; les mots sont dans serments.js, les scènes se jouent comme les autres (clans.js).
   A. Les pactes entre clans : trêve, alliance, promesses avec une échéance. Une parole tenue ou trahie ne s'oublie pas.
   B. La vie d'un clan : sa cohésion, ce que les siens demandent, trois rôles, des disputes, des départs, une scission. Qui doute range sa cape : on le voit au camp.
   Les mêmes règles pour Elias et pour son ami (Clans.pour) ; les trois autres clans ont aussi leur cohésion et leurs pactes, décidés par l'ordinateur.
   Enregistré dans S.clans : pac = [{ a, b, k, j, f }] (pactes), pro = [{ de, a, k, v, n, f }] (promesses), cred = { a_b: confiance de a envers b, de -1 à 1 }, mem = [[jour, quoi, de, a]] ; et dans chaque clan : evt = [[jour, quoi, valeur, qui]], dem = [{ k, t, q, v, n, j, f, a }] (demandes ; a : promise), rol = { second, intendant, voix }, coh, disp. Sur une personne : dou (elle doute), demJ. */
const Union = (() => {
  const O = Clans.outils, { J, J0, K, moi, moiE, mien, aime, plait, peine, rancune, cl, reg, joue, rejoint, prend, retient, fin, dis, un, libre, chefDe, convainc, lit, texte, SCENES } = O, de = k => Camp.de(k), r = g => Camp.r(g), car = g => Camp.car(g), lien = (g, k) => Camp.lien(g, k), hasard = Math.random, C = () => S.clans, TOUS = Clans.TOUS, TROIS = Clans.TROIS, au1 = v => Math.round(v * 10) / 10;
  const clanE = () => Duo.invite ? (Camp.de('elias') || {}).clan || '' : moiE();   /* chez l'ami, Elias est quelqu'un comme les autres */
  const nomC = c => c === 'elias' ? Duo.invite || O.act() ? 'le clan d’Elias' : 'votre clan' : CLANS[c].n, duC = c => c === 'elias' ? Duo.invite || O.act() ? 'du clan d’Elias' : 'de votre clan' : CLANS[c].de, voix = k => VOIX_[k] || 'sage';
  /* ---------- qui mène, et qui suit ---------- */
  const existe = c => !!cl(c) && (c !== 'elias' || clanE() === 'elias'), menee = c => existe(c) && (c === 'elias' || joue(c)), tete = c => c === 'elias' ? 'elias' : cl(c) ? cl(c).chef : '', siens = c => Clans.membres(c).filter(g => g.k !== tete(c));
  /* ce que g pense de qui mène le clan */
  const tientA = (g, c) => c === 'elias' ? g.conf : tete(c) ? lien(g, tete(c)) : 0, attache = (g, c, q) => { if (c === 'elias') g.conf = +borne(g.conf + q, 0, 1).toFixed(2); else { const a = de(tete(c)); if (a) Camp.lie(a, g, q); } };
  /* là où se tient celui qui mène (au camp seulement) */
  const ouTete = c => { if (c === 'elias') { const j = J0(); return (M.ail ? M.ail.lieu : S.lieu) === 'surface' ? j : null; } const a = de(tete(c)); return a && a.vivant && a.lieu === 'surface' ? a : null; };
  const affiche = c => c === 'elias' ? (Clans.membres('elias')[0] || S.gens.find(g => g.vivant)).k : tete(c);

  /* ---------- la cohésion ---------- */
  /* ce qui s'est passé pèse une semaine, de moins en moins */
  const evt = (c, quoi, v, k = '') => { const o = cl(c); if (!o) return; (o.evt = o.evt || []).push([S.jour, quoi, v, k]); if (o.evt.length > 14) o.evt.shift(); o.coh = calcule(c).v; }, poidsE = e => e[2] * Math.max(0, 1 - (S.jour - e[0]) / 7);
  function entreEux(c) { const M2 = Clans.membres(c); let s = 0, n = 0, riv = []; for (let i = 0; i < M2.length; i++) for (let j = i + 1; j < M2.length; j++) { const l = lien(M2[i], M2[j].k); s += l; n++; if (l < .14) riv.push([M2[i].k, M2[j].k]); } return { l: n ? s / n : .45, riv }; }
  function calcule(c) {
    const M2 = siens(c); if (!existe(c) || !M2.length) return { v: 0, att: 0, l: 0, riv: [], e: 0, n: 0 }; const att = M2.reduce((a, g) => a + tientA(g, c), 0) / M2.length, { l, riv } = entreEux(c), e = (cl(c).evt || []).reduce((a, q) => a + poidsE(q), 0);
    return { v: Math.round(borne(100 * (.08 + .48 * att + .4 * l) + borne(e, -35, 16) - Math.min(18, riv.length * 5) - Math.max(0, M2.length - 6) * 1.5, 0, 100)), att, l, riv, e, n: M2.length };
  }
  const coh = c => { const o = cl(c); return o ? o.coh ?? calcule(c).v : 0; }, niveau = v => { let n = COHESION[0][1]; for (const [s, t] of COHESION) if (v >= s) n = t; return n; };
  /* ce qui soude, ce qui divise : en clair, du plus lourd au plus léger */
  const RAISON = { promesse: 'une promesse tenue aux siens', oubli: 'une promesse oubliée', parole: 'une parole tenue à un autre clan', parjure: 'une parole trahie', trahi: 'un clan allié nous a trahis, et ça rapproche', rassemble: 'on s’est retrouvés tous ensemble', absents: 'un appel, et trop d’absents', merci: 'un merci, devant tout le monde', depart: 'quelqu’un est parti', scission: 'le clan s’est coupé en deux', paix: 'une dispute apaisée', dispute: 'une dispute que personne n’a arrêtée', parti: 'un parti pris dans une dispute', role: 'chacun sait à quoi il sert', repas: 'personne n’a dormi le ventre vide', refus: 'une demande repoussée', demain: 'on sait où on va', flou: 'on ne sait pas où on va' };
  function raisons(c) {
    const q = calcule(c), P = [], N = [], met = (v, t) => (v > 0 ? P : N).push([Math.abs(v), t]), chez = c === 'elias' && !Duo.invite || tete(c) === K() || Duo.invite && tete(c) === Duo.qui ? 'à vous' : 'à leur chef'; if (!q.n) return { P: [], N: [] }; if (q.att > .58) met(q.att * 20, `ils tiennent ${chez}`); else if (q.att < .42) met(-(1 - q.att) * 20, `ils ne tiennent pas assez ${chez}`); if (q.l > .42) met(q.l * 20, 'ils se connaissent bien'); else if (q.l < .27) met(-(1 - q.l) * 14, 'ils se connaissent mal'); for (const [a, b] of q.riv.slice(0, 2)) met(-5, `${DIX[a].n} et ${DIX[b].n} ne se supportent pas`); const V2 = {}; for (const e of cl(c).evt || []) V2[e[1]] = (V2[e[1]] || 0) + poidsE(e); for (const k in V2) if (RAISON[k] && Math.abs(V2[k]) >= 1) met(V2[k], RAISON[k]); const tri = L => L.sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]); return { P: tri(P), N: tri(N) };
  }
  /* quelqu'un doute-t-il ? De 0 à 1. Au-delà de .3, il range sa cape ; au-delà de .4, il pense à partir */
  function doute(g, c = g.clan) {
    if (!c || !existe(c) || g.k === tete(c) || Duo.pilote(g)) return 0; if (!menee(c)) return Clans.gout(g, c) < Clans.libreG(g) - .1 ? .36 : 0; const M2 = Clans.membres(c).filter(h => h !== g), l = M2.length ? M2.reduce((a, h) => a + lien(g, h.k), 0) / M2.length : .3, o = cl(c);
    return borne(.66 - tientA(g, c) * .8 - l * .35 + (M2.some(h => lien(g, h.k) < .14) ? .08 : 0) - (Object.values(o.rol || {}).includes(g.k) ? .12 : 0) + Math.max(0, 40 - coh(c)) / 160 + ((o.dem || []).some(d => d.k === g.k && d.a && S.jour >= d.f) ? .12 : 0), 0, 1);
  }

  /* ---------- A. les pactes ---------- */
  const lies = (a, b) => a && b && a !== b ? (C().pac || []).find(p => p.a === a && p.b === b || p.a === b && p.b === a) || null : null, allies = (a, b) => { const p = lies(a, b); return !!p && p.k === 'alliance'; }, cred = (a, b) => (C().cred || {})[a + '_' + b] || 0, credite = (a, b, q) => { const o = C().cred = C().cred || {}; o[a + '_' + b] = +borne(cred(a, b) + q, -1, 1).toFixed(2); };
  const souvient = (quoi, d, a) => { const m = C().mem = C().mem || []; m.push([S.jour, quoi, d, a]); if (m.length > 14) m.shift(); }, enleve = p => { C().pac = (C().pac || []).filter(q => q !== p); };
  function conclut(a, b, k) { if (!existe(a) || !existe(b) || a === b) return false; const p = lies(a, b); if (p) enleve(p); (C().pac = C().pac || []).push({ a, b, k, j: S.jour, f: S.jour + PACTES[k].j }); credite(a, b, .06); credite(b, a, .06); souvient(k, a, b); const [x, y] = b === 'elias' || a !== 'elias' ? [a, b] : [b, a]; Camp.note('pacte', affiche(x), k + '__' + y); for (const t in C().portes) if (k === 'alliance' && (C().portes[t].c === a || C().portes[t].c === b)) dit('porte', { t2: t, c: C().portes[t].c, muet: 1 }); dit('pacte', { a, b, k }); return true; }
  /* d manque à sa parole envers a. Tout le monde l'apprend ; les siens n'en sont pas fiers */
  function trahit(d, a, quoi) {
    const p = lies(d, a); if (p) enleve(p); credite(a, d, -.6); for (const c of TOUS) if (c !== d && c !== a && existe(c)) credite(c, d, -.15); souvient('trahi', d, a); rancune(d, 14); evt(d, 'parjure', -11); if (menee(a)) evt(a, 'trahi', 4); for (const g of siens(d)) if ((car(g).don + car(g).ass) / 2 > .5) attache(g, d, -.07); for (const g of Clans.membres(a)) peine(g, d, -.14);
    C().pro = (C().pro || []).filter(q => !(q.de === a && q.a === d)); const [x, y] = a === 'elias' ? [d, a] : [a, d]; Camp.note(a === 'elias' ? 'trahit' : 'trahi', affiche(x), y); dit('trahison', { de: d, a, q: quoi || '' });
  }
  function rompt(d, a) { const p = lies(d, a); if (!p) return false; enleve(p); credite(a, d, -.15); souvient('rompu', d, a); Camp.note('rompu', affiche(a === 'elias' ? d : a), a === 'elias' ? a : d); dit('pacteFin', { a: d, b: a, rompu: 1 }); return true; }
  /* par fait quelque chose contre g : si leurs clans ont un pacte, il vient de le trahir */
  const acte = (par, g, quoi) => { const c = g && g.clan; if (par && c && existe(par) && lies(par, c)) trahit(par, c, quoi); };
  /* ---- les promesses entre clans ---- */
  function promet(d, a, k, v, n, f) { (C().pro = C().pro || []).push({ de: d, a, k, v: v || '', n: n || 0, f }); souvient('promet', d, a); dit('promesse', { de: d, a, k }); }
  function tenue(p) { C().pro = C().pro.filter(q => q !== p); credite(p.a, p.de, .32); for (const c of TOUS) if (c !== p.de && c !== p.a && existe(c)) credite(c, p.de, .05); souvient('tenu', p.de, p.a); evt(p.de, 'parole', 6); for (const g of Clans.membres(p.a)) peine(g, p.de, .05); Camp.note('tenu_', affiche(p.a === 'elias' ? p.de : p.a), p.a === 'elias' ? p.a : p.de); dit('promesseT', { de: p.de, a: p.a, k: p.k }); }
  const ditP = p => p.k === 'loi' ? `soutenir « ${EDITS[p.v].n.toLowerCase()} » au prochain conseil` : p.k === 'verse' ? `verser encore ${p.n} Essence${p.n > 1 ? 's' : ''} ${Clans.au(p.v)}` : `rouvrir ${Clans.bat(p.v)}`;
  /* quelqu'un du clan c a versé n Essences quelque part : une promesse s'en trouve-t-elle tenue ? */
  function verse(c, ou, n) { if (!Clans.on() || !c) return; for (const p of (C().pro || []).slice()) if (p.de === c && p.k === 'verse' && p.v === ou) { p.n -= n; if (p.n <= 0) tenue(p); return; } }

  /* ---------- B. ce que les siens demandent ---------- */
  const EQ = g => (g.arme || 0) + 10 * Sac.rangA(g.armure), LOIS = ['part', 'table', 'merite', 'treve'];
  function besoin(g, c) {
    const D = car(g), o = cl(c), L = []; if (Ville.niv('armurerie') && (g.arme || 0) < 4 && Sac.rangA(g.armure) < 3) L.push(['equip', 1.1 + D.aud * .5, '', EQ(g)]); if (!g.abri && !Quartiers.toit(g)) L.push(['toit', 2.2]); if (g.faim || g.ess < 1) L.push(['faim', 2.6]); if (g.sorties !== undefined && D.ass > .45 && !(g.fin && Destins.trait(g, 'reste'))) L.push(['descente', .7 + D.lien * .6]); { const v = D.don > .6 ? 'table' : D.ass > .8 ? 'part' : D.prud > .65 ? 'treve' : D.seul > .55 ? 'merite' : ''; if (v && v !== reg(c).loi && v !== C().edit) L.push(['loi', .8, v]); } { const q = siens(c).filter(h => h !== g && lien(g, h.k) < .2).sort((a, b) => lien(g, a.k) - lien(g, b.k))[0]; if (q) L.push(['rival', 1.3, q.k]); } if (D.mene > .5 && !Object.values(o.rol || {}).includes(g.k) && Object.values(o.rol || {}).filter(Boolean).length < 3) L.push(['role', 1 + D.mene * .5]); if (D.don > .5 && Object.values(C().portes).some(p => p.c === c)) L.push(['porte', 1.5]);
    if (!L.length) return null; let t = L.reduce((a, q) => a + q[1], 0) * hasard(); for (const q of L) if ((t -= q[1]) <= 0) return q; return L[0];
  }
  const libelle = d => DEMANDES[d.t].n.replace('{L}', d.q && EDITS[d.q] ? EDITS[d.q].n : '').replace('{Y}', d.q && DIX[d.q] ? DIX[d.q].n : ''), phrase = (d, k) => DEMANDES[d.t][voix(k)].replace('{L}', d.q && EDITS[d.q] ? EDITS[d.q].n.toLowerCase() : '').replace('{Y}', d.q && DIX[d.q] ? DIX[d.q].n : '');
  function exaucee(c, d) {
    const g = de(d.k); switch (d.t) { case 'equip': return (g.arme || 0) > d.n % 10 || Sac.rangA(g.armure) > Math.floor(d.n / 10); case 'toit': return !!(g.abri || Quartiers.toit(g)); case 'faim': return !g.faim && g.ess > 0 || !g.faim && d.a && S.jour === d.j; case 'descente': return g.grp === 'elias' && (g.avec || '') === (c === 'elias' ? '' : tete(c)) && g.lieu !== 'surface'; case 'loi': return !!d.v; case 'rival': return !de(d.q) || !de(d.q).vivant || de(d.q).clan !== c || lien(g, d.q) > .32; case 'role': return Object.values(cl(c).rol || {}).includes(g.k); case 'porte': return !Object.values(C().portes).some(p => p.c === c); } return false;
  }
  function suitDemandes(c) { const o = cl(c); for (const d of (o.dem || []).slice()) { const g = de(d.k); if (!g || !g.vivant || g.clan !== c) { o.dem = o.dem.filter(q => q !== d); continue; } if (!exaucee(c, d)) continue; o.dem = o.dem.filter(q => q !== d); if (!d.a) { attache(g, c, .03); continue; } attache(g, c, .1); evt(c, 'promesse', 8, g.k); Camp.note('demT', g.k, c); Camp.parle(g, PAROLES_.tenu[voix(g.k)], 4.5); dit('demTenue', { k: g.k, c, d: d.t }); } }

  /* ---------- les rôles ---------- */
  const fait_ = (g, q) => { const D = car(g); return q === 'second' ? D.mene * .6 + D.ass * .45 : q === 'intendant' ? D.don * .65 + D.prud * .4 : D.lien * .55 + D.don * .25 + (1 - D.aud) * .25; };
  /* confier un rôle, ou le reprendre. Qui n'est pas fait pour ça refuse */
  function confie(c, q, k) {
    const o = cl(c), g = de(k); if (!Object.hasOwn(ROLES, q) || !o) return null; const R = o.rol = o.rol || {}; if (R[q] === k || !k) { delete R[q]; return { q, fini: 1 }; } if (!g || g.clan !== c || g.k === tete(c) || Duo.pilote(g)) return null; if (fait_(g, q) < .42) { Camp.parle(g, MOTS_UNION.role.non, 4); return { q, non: 1, k }; } for (const x in R) if (R[x] === k) delete R[x]; R[q] = k; if (!o.evt || !o.evt.some(e => e[1] === 'role' && e[3] === k)) { evt(c, 'role', fait_(g, q) > .6 ? 4 : 2, k); attache(g, c, .05); } Camp.parle(g, MOTS_UNION.role.oui[q], 4); dit('role', { k, c, q }); return { q, k };
  }
  const aRole = (c, q) => { const k = ((cl(c) || {}).rol || {})[q], g = k && de(k); return g && g.vivant && g.clan === c ? g : null; };

  /* ---------- partir ---------- */
  function part(g, c) { const o = cl(c); for (const q in o.rol || {}) if (o.rol[q] === g.k) delete o.rol[q]; rejoint(g, '', 1); peine(g, c, -.18); evt(c, 'depart', -5, g.k); Camp.note('adieu', g.k, c); dit('adieu', { k: g.k, c, d: ADIEUX[g.k] }); }
  function scission(c) {
    const o = cl(c), M2 = siens(c).filter(g => !Duo.pilote(g)), a = M2.filter(g => doute(g, c) > .16).sort((x, y) => car(y).mene - car(x).mene)[0]; if (!a) return false; const L = M2.filter(g => g !== a && lien(g, a.k) > tientA(g, c) - .12 && doute(g, c) > .1).sort((x, y) => lien(y, a.k) - lien(x, a.k)).slice(0, Math.max(1, Math.round(M2.length * .6) - 1)); if (!L.length) return false; for (const g of [a, ...L]) { for (const q in o.rol || {}) if (o.rol[q] === g.k) delete o.rol[q]; rejoint(g, '', 1); peine(g, c, -.2); } const vers = TROIS.filter(q => q !== c && cl(q) && !joue(q)).map(q => [Clans.gout(a, q) - Clans.libreG(a), q]).sort((x, y) => y[0] - x[0])[0]; if (vers && vers[0] > -.1) for (const g of [a, ...L]) rejoint(g, vers[1], 1); evt(c, 'scission', -9, a.k); Camp.note('scission', a.k, c, L.length); dit('scission', { k: a.k, c, n: L.length + 1, v: vers && vers[0] > -.1 ? vers[1] : '' }); return true;
  }

  /* ---------- chaque matin ---------- */
  function matin() {
    if (!Clans.on()) return; const c0 = C(); for (const c of TOUS) if (existe(c)) { const o = cl(c); o.evt = (o.evt || []).filter(e => S.jour - e[0] < 7); o.coh = calcule(c).v; } else if (cl(c)) cl(c).coh = 0;
    /* les pactes arrivés à leur terme, sans accroc : c'est aussi une parole tenue */
    for (const p of (c0.pac || []).slice()) if (!existe(p.a) || !existe(p.b)) enleve(p); else if (S.jour > p.f) { enleve(p); credite(p.a, p.b, .12); credite(p.b, p.a, .12); souvient('terme', p.a, p.b); dit('pacteFin', { a: p.a, b: p.b }); }
    for (const p of (c0.pro || []).slice()) if (!existe(p.de) || !existe(p.a)) c0.pro = c0.pro.filter(q => q !== p); else if (p.k === 'ouvre' && !(c0.portes[p.v] && c0.portes[p.v].c === p.de)) tenue(p); else if (S.jour > p.f) { c0.pro = c0.pro.filter(q => q !== p); trahit(p.de, p.a, 'promesse'); }
    for (const c of TOUS) if (menee(c)) matinChez(c); else if (existe(c)) { /* chez les autres, on se dispute aussi : les liens y bougent, et qui doute le montre */ if (hasard() < .2) { const M2 = siens(c); if (M2.length > 1) { const a = un(M2), b = un(M2.filter(q => q !== a)); Camp.lie(a, b, hasard() < .55 ? .05 : -.06); } } }
    politique();
  }
  function matinChez(c) {
    const o = cl(c), M2 = siens(c); o.disp = null; for (const d of (o.dem || []).slice()) if (d.a && S.jour > d.f) { o.dem = o.dem.filter(q => q !== d); const g = de(d.k); if (!g || g.clan !== c) continue; attache(g, c, -.1); evt(c, 'oubli', -9, g.k); Camp.note('demM', g.k, c); dit('demManquee', { k: g.k, c, d: d.t }); } else if (!d.a && S.jour - d.j > 2) { o.dem = o.dem.filter(q => q !== d); evt(c, 'refus', -2, d.k); }
    /* ne jamais leur parler, c'est déjà les perdre : au-delà de trois jours sans un mot, sans une descente, l'attachement s'use */ for (const g of M2) { if (g.grp === 'elias' && (g.avec || '') === (c === 'elias' ? '' : tete(c))) g.vuC = S.jour; if (!Duo.pilote(g) && !aRole(c, 'second') && S.jour - Math.max(g.vuC ?? 0, o.j || 0) > 3) attache(g, c, -.035); }
    for (const q in o.rol || {}) if (!aRole(c, q)) delete o.rol[q]; if ((o.dem = o.dem || []).length < 2 && hasard() < .72) { const L = M2.filter(g => !Duo.pilote(g) && !g.blesse && S.jour - (g.demJ ?? -9) > 2 && !o.dem.some(d => d.k === g.k)).map(g => [g, besoin(g, c)]).filter(x => x[1]); if (L.length) { const [g, [t, , q, n]] = un(L); g.demJ = S.jour; o.dem.push({ k: g.k, t, q: q || '', v: 0, n: n || 0, j: S.jour, f: 0, a: 0 }); } }
    for (const g of M2) if (!Duo.pilote(g) && doute(g, c) > .4 && hasard() < .5) { part(g, c); break; } if (coh(c) < 24 && siens(c).length > 3 && hasard() < .45) scission(c); { const L = entreEux(c), P = M2.flatMap((a, i) => M2.slice(i + 1).map(b => [lien(a, b.k) + hasard() * .12, a.k, b.k])).sort((a, b) => a[0] - b[0])[0]; if (P && P[0] < .36 && hasard() < .2 + Math.max(0, 70 - coh(c)) / 130 + L.riv.length * .1) o.disp = { a: P[1], b: P[2] }; } o.coh = calcule(c).v;
  }
  /* ce que décident les chefs que personne ne joue : se rapprocher, se trahir, venir proposer */
  function politique() {
    const c0 = C(), IA = TROIS.filter(c => existe(c) && !joue(c) && !cl(c).exil && siens(c).length), J2 = ['elias', ...TOUS.filter(c => c !== 'elias')].filter(c => menee(c) && siens(c).length); c0.amb = null; c0.offre = null; if (Clans.loi('treve')) return;
    for (const p of (c0.pac || []).slice()) for (const [x, y] of [[p.a, p.b], [p.b, p.a]]) if (IA.includes(x) && lies(x, y) === p && S.jour > p.j + 1) { const D = car(Clans.chef(x)), q = borne(.015 + .11 * (1 - D.don) + .05 * D.aud - .1 * D.ass - cred(x, y) * .1 + (Clans.vaut(x) > Clans.vaut(y) * 1.5 ? .05 : 0), 0, .16); if (hasard() < q) { trahit(x, y, 'seul'); const v = siens(y).filter(g => !g.blesse && !Duo.pilote(g)).sort((a, b) => Clans.puis(a) - Clans.puis(b))[0]; if (x === 'loups' && v) c0.mis.loups = 'racket_' + v.k; } }
    /* deux clans s'allient contre le plus fort */
    const F = [...IA, ...J2].sort((a, b) => Clans.vaut(b) - Clans.vaut(a)), fort = F[0], F2 = IA.filter(c => c !== fort); if (F2.length > 1 && !lies(F2[0], F2[1]) && hasard() < .3 + (Clans.vaut(fort) > Clans.vaut(F2[0]) * 1.5 ? .25 : 0) && cred(F2[0], F2[1]) > -.3) c0.amb = { de: F2[0], a: F2[1], k: cred(F2[0], F2[1]) > .1 ? 'alliance' : 'treve', par: cl(F2[0]).chef };
    /* ou l'un d'eux vient voir un joueur */
    if (J2.length && hasard() < .42) { const c = un(J2), L = IA.filter(x => !lies(x, c) && cred(x, c) > -.35 && S.jour - ((cl(x).off || {})[c] ?? -9) > 3).map(x => [cred(x, c) + tientAu(x, c) * .6 + (x !== fort ? .2 : 0) + hasard() * .4, x]).sort((a, b) => b[0] - a[0])[0]; if (L && L[0] > .25) c0.offre = { c: L[1], a: c, k: cred(L[1], c) > .15 ? 'alliance' : 'treve' }; }
  }
  /* ce que le chef de x pense de qui mène c */
  const tientAu = (x, c) => { const g = Clans.chef(x); return !g ? 0 : c === 'elias' ? g.conf : tete(c) ? lien(g, tete(c)) : 0; };

  /* ---------- dans la journée (toutes les demi-secondes, appelé par clans.js) ---------- */
  let compte = 0; function tique() {
    const c0 = C(), h = S.h; if (++compte % 4 === 0) { for (const c of TOUS) if (existe(c)) cl(c).coh = calcule(c).v; for (const g of S.gens) { const d = g.clan && g.vivant && doute(g) > .3 ? 1 : 0; if ((g.dou || 0) !== d) g.dou = d; } } for (const c of TOUS) if (menee(c)) suitDemandes(c); for (const p of (c0.pro || []).slice()) if (p.k === 'ouvre' && !(c0.portes[p.v] && c0.portes[p.v].c === p.de)) tenue(p); if (Camp.absent || M.cons) { if (Camp.absent && h > .5 && c0.amb) { const q = c0.amb; c0.amb = null; if (accepteIA(q)) conclut(q.de, q.a, q.k); } return; }
    const dispo = h > .1 && h < .86, enRoute = S.gens.some(g => r(g).oc && r(g).oc.k === 'envoye');
    for (const c of TOUS) if (menee(c) && dispo) {
      const o = cl(c), T = ouTete(c); if (T && !enRoute && !(c === 'elias' ? M.rival : M.rivalA)) { const d = (o.dem || []).find(d => !d.a && !d.vu && (g => g && libre(g))(de(d.k))); if (d && (o.at = (o.at || 0) + 1) > 12) { o.at = 0; d.vu = 1; prend(de(d.k), { k: 'envoye', q: tete(c), m: 'dem', t: 70 }); } else if (!d && c0.offre && c0.offre.a === c && !c0.offre.vu && h > .25) { const g = Clans.chef(c0.offre.c); if (g && libre(g)) { c0.offre.vu = 1; (cl(c0.offre.c).off = cl(c0.offre.c).off || {})[c] = S.jour; prend(g, { k: 'envoye', q: tete(c), m: 'pacte', c: c0.offre.k, t: 75 }); } } }
      if (o.disp && h > .2) { const a = de(o.disp.a), b = de(o.disp.b); if (!a || !b || a.clan !== c || b.clan !== c) o.disp = null; else if (libre(a) && libre(b) && dist(a, b) < 26) { o.disp = null; prend(a, { k: 'dispute', q: b.k, s: 1, t: 30, c }); prend(b, { k: 'dispute', q: a.k, s: 0, t: 40, c }); } }
      const s = aRole(c, 'second'); if (s && o.secJ !== S.jour && h > .22 && h < .75 && libre(s)) { const L = S.gens.filter(g => g !== s && !g.clan && !Clans.estChef(g) && libre(g) && !Duo.pilote(g)).map(g => [Clans.gout(g, c) - Clans.libreG(g) + lien(g, s.k) * .25, g]).sort((a, b) => b[0] - a[0])[0]; o.secJ = S.jour; if (L && L[0] > -.25 && siens(c).length < 10) prend(s, { k: 'recrute', q: L[1].k, c }); }
    }
    if (c0.amb && !c0.amb.vu && h > .3) { const a = de(c0.amb.par), b = Clans.chef(c0.amb.a); if (a && b && libre(a) && libre(b)) { c0.amb.vu = 1; prend(a, { k: 'ambassade', q: b.k, m: c0.amb.k, c: c0.amb.de }); } }
  }
  const accepteIA = q => existe(q.de) && existe(q.a) && !lies(q.de, q.a) && cred(q.a, q.de) + .5 + (car(Clans.chef(q.a) || {}).lien || .3) * .2 > .42;

  /* ---------- ce qu'on les voit faire ---------- */
  const OC = new Set(['envoye', 'ambassade', 'dispute', 'rassemble']);
  function fait(g, o, dt, pres, va) {
    const q = o.q && o.q !== 'elias' ? de(o.q) : null, face = (x, z) => Sim.tourne(g, angle(x - g.x, z - g.z), dt, 8); switch (o.k) {
      /* il vient parler à qui mène son clan, ou le clan d'en face */
      case 'envoye': { const c = o.m === 'pacte' ? (C().offre || {}).a : g.clan, T = c && ouTete(c); if (!T || tete(c) !== o.q || o.m === 'dem' && !(cl(c).dem || []).some(d => d.k === g.k && !d.a)) return fin(g); if (o.arret) { face(T.x, T.z); return; } o.t -= dt; if (o.t <= 0) return fin(g, 8); o.va = 0; if (!o.dit && Math.hypot(T.x - g.x, T.z - g.z) < 9) { o.dit = 1; dit('envoye', { k: g.k, q: o.q, m: o.m }); } if (Math.hypot(T.x - g.x, T.z - g.z) > (o.la ? 3.2 : 2.3)) { o.la = 0; Camp.va(g, T.x, T.z, g.st.vit * .95, dt, pres, 2); } else { o.la = 1; face(T.x, T.z); } return; }
      /* deux chefs, ou un envoyé et un chef : on les voit se parler, puis se saluer */
      case 'ambassade': { if (!q || !q.vivant || q.lieu !== 'surface' || q.dort) return fin(g); if (!o.la) { if (!va(q.x, q.z, .95, 1.7)) return; o.la = 1; o.t = 9; retient(q, 9.5); const W = MOTS_UNION.ambassade[o.m], a = q.clan, oui = o.oui = o.c && a ? envoieS(g, o.c, a, o.m) : false, H = CHEFS[q.k] || CHEFS.def; if (pres) dis([[g.k, W[0]], [q.k, cred(a, o.c) < -.25 ? H.trahi : H.ouvre], [g.k, W[1]], [q.k, oui ? H.oui : H.non]], .2); } o.t -= dt; face(q.x, q.z); Sim.tourne(q, angle(g.x - q.x, g.z - q.z), dt, 8); if (o.t <= 0) { if (pres) for (const p of [g, q]) p.ge = { k: 'salue', t: 0, d: 1.2 }; const b = q.clan; if (o.oui && b) conclut(o.c, b, o.m); dit('ambassadeF', { k: g.k, q: q.k, c: o.c, oui: o.oui ? 1 : 0, m: o.m }); fin(g); } return; }
      case 'dispute': { const H = q && r(q).oc; if (!q || !H || H.k !== 'dispute' || H.q !== g.k || q.terre > 0) return fin(g); if (!o.la) { if (o.s ? !va(q.x, q.z, .9, 1.35) : dist(g, q) > 1.7) { if (!o.s) face(q.x, q.z); return; } o.la = 1; } face(q.x, q.z); g.garde = 0; if (o.s && !o.dit) { o.dit = 1; if (pres) { const W = un(MOTS_UNION.dispute); dis([[g.k, W[0]], [q.k, W[1]]], .2); dit('dispute', { k: g.k, q: q.k, c: o.c, x: g.x, z: g.z }); } } if (o.arret || H.arret) return; if (!o.s) return; o.t -= dt; if (pres && hasard() < dt * .25) { const a = hasard() < .5 ? g : q; if (!a.ge) a.ge = { k: 'touche', t: 0, d: .5 }; } if (o.t <= 0) { Camp.lie(g, q, -.07); if (menee(o.c)) evt(o.c, 'dispute', -4, g.k); if (pres) { const W = un(MOTS_UNION.froid); dis([[g.k, W[0]], [q.k, W[1]]], .1); } fin(q, 6); fin(g, 6); } return; }
      /* l'appel : qui tient au clan vient faire cercle */
      case 'rassemble': { const c = g.clan, T = c && ouTete(c); if (!T || tete(c) !== o.q) return fin(g); o.t -= dt; if (o.t <= 0) return fin(g); const n = 7, rg = Math.floor(o.i / n), a = ((o.i % n) - (Math.min(n, o.n - rg * n) - 1) / 2) * .5, d = 2.9 + rg * 1.2, x = (o.x ?? T.x) + Math.sin(a) * d, z = (o.z ?? T.z) - Math.cos(a) * d * .9; if (Math.hypot(x - g.x, z - g.z) > (o.la ? 1 : .5)) { o.va = 0; if (Camp.va(g, x, z, g.st.vit * 1.15, dt, pres, .5) === 'non') o.la = 1; } else { if (!o.la && pres && o.i < 2) Camp.parle(g, un(MOTS_UNION.rassemble), 2.6); o.la = 1; face(T.x, T.z); } return; }
    } fin(g);
  }
  /* un envoyé plaide la cause de c auprès de a : son talent, la confiance qui reste, et ce que le chef pense de qui l'envoie */
  const envoieS = (g, c, a, k) => existe(c) && existe(a) && !(lies(c, a) && lies(c, a).k === k) && .24 + cred(a, c) * .4 + tientAu(a, c) * .34 + lien(g, tete(a)) * .2 + (aRole(c, 'voix') === g ? fait_(g, 'voix') * .22 : .08) - (k === 'alliance' ? .12 : 0) >= .5;

  /* celui qui mène leur a parlé, offert quelque chose, ou les a réunis */
  const contact = g => { if (g) g.vuC = S.jour; };
  /* ---------- se retrouver : on voit qui vient, et qui ne vient pas ---------- */
  function rassemble(c) {
    const o = cl(c), T = ouTete(c); if (!menee(c) || !T || o.rasJ === S.jour || S.h > .9 || M.cons || S.mo.some(m => m.surf) || (c === 'elias' ? M.rival : M.rivalA)) return null; const M2 = siens(c).filter(g => g.lieu === 'surface' && !g.blesse && !(g.terre > 0) && !Duo.pilote(g)), V2 = M2.filter(g => !g.dort && doute(g, c) < .3 && (g.grp === 'elias' || libre(g) || ['place', 'conseil', 'descend', 'demande'].includes(g.etat))), n = V2.length; if (!M2.length) return null; o.rasJ = S.jour; V2.forEach((g, i) => { contact(g); /* il allait descendre : il reste */ if (g.grp && g.grp !== 'elias') { if (g.grp === g.k) for (const h of S.gens) if (h !== g && h.grp === g.k) { h.grp = ''; if (['conseil', 'descend'].includes(h.etat)) h.etat = 'camp'; } g.grp = ''; } g.dm = ''; prend(g, { k: 'rassemble', q: tete(c), i, n, t: 46, x: au1(T.x), z: au1(T.z) }); }); for (const g of M2) if (!V2.includes(g) && !g.dort && dist(g, T) < 20 && hasard() < .6) Camp.parle(g, un(MOTS_UNION.pasVenu), 3); evt(c, n >= M2.length * .7 ? 'rassemble' : 'absents', n >= M2.length * .7 ? 4 : -3); o.ras = { j: S.jour, n, t: M2.length, d: 0 }; dit('rassemble', { c, n, t: M2.length, q: tete(c) }); return { n, t: M2.length };
  }
  const cercle = c => S.gens.filter(g => r(g).oc && r(g).oc.k === 'rassemble' && r(g).oc.q === tete(c));

  /* ---------- le conseil : a-t-on soutenu ce qu'on avait promis ? a-t-on proposé ce que les siens voulaient ? ---------- */
  function loi(w, jg, P, vE, vA) {
    if (jg) return; for (const p of (C().pro || []).slice()) if (p.k === 'loi' && p.f <= S.jour) { const v = p.de === 'elias' ? vE : joue(p.de) ? vA : P.findIndex(q => q.k === p.v); if (v >= 0 && P[v] && P[v].k === p.v || !P.some(q => q.k === p.v)) tenue(p); else { C().pro = C().pro.filter(q => q !== p); trahit(p.de, p.a, 'loi'); } } for (const c of TOUS) if (menee(c)) for (const d of cl(c).dem || []) if (d.t === 'loi' && P.some(p => p.c === c && p.k === d.q)) d.v = 1;
  }
  /* le soir : l'intendant fait le tour */
  function nuit() { for (const c of TOUS) if (menee(c)) { const g = aRole(c, 'intendant'); if (!g) continue; let n = 0; for (const h of siens(c)) if (h !== g && h.ess < 1 && g.ess > 2 && n < 4) { g.ess--; h.ess++; n++; Camp.lie(g, h, .03); } if (n) { evt(c, 'repas', 2, g.k); Camp.note('intend', g.k, '', n); } } }

  /* ---------- les scènes ---------- */
  const NC = c => CLANS[c].n, bien = (t, s = null) => [[t, s]];
  /* de clan à clan : ce qu'on peut proposer au chef d'en face */
  SCENES.pacte = g => {
    const a = chefDe(g), m = mien(), H = CHEFS[g.k] || CHEFS.def, p = lies(a, m), q = cred(a, m), B = [], V2 = C().pro || [], porteM = Object.keys(C().portes).find(t => C().portes[t].c === m); if (!a || moi() !== m || !cl(m)) return { k: g.k, L: ['Il me faudrait parler à quelqu’un qui mène un clan.'], B: bien('Une autre fois.') };
    const L = [H.ouvre, q > .25 ? H.tenu : q < -.25 ? H.trahi : p ? `Nous avons ${PACTES[p.k].le}, jusqu’au jour ${p.f}.` : 'Pour l’instant, rien ne nous lie.'];
    const base = k => .3 + q * .38 + (aime(g) - .4) * .5 + (Clans.vaut(a) < Clans.vaut(m) ? .05 : -.03) + (aRole(m, 'voix') ? .1 : 0) + (k === 'alliance' ? p ? 0 : -.14 : .04) - (a === 'loups' ? .04 : 0), signe = (k, plus) => convainc(g, 'pacte', base(k) + (plus ? .22 : 0), () => { conclut(m, a, k); if (plus) promet(m, a, ...plus); }, { cle: k, oui: H.oui, dit: plus ? 'Une promesse, maintenant. J’écoute.' : 'J’écoute.' });
    const contre = k => ({ k: g.k, L: ['Et qu’est-ce que j’y gagne ?'], B: [[`Notre voix pour « ${EDITS[reg_(a)].n.toLowerCase()} », au prochain conseil.`, () => signe(k, ['loi', reg_(a), 0, Math.max(S.jour, C().cons)])], [`Quarante Essences ${Clans.au(Clans.phare(a))}, avant deux jours.`, () => signe(k, ['verse', Clans.phare(a), 40, S.jour + 2])], ...(porteM ? [[`Nous rouvrons ${Clans.bat(porteM)}.`, () => signe(k, ['ouvre', porteM, 0, S.jour + 1])]] : []), ['Rien de plus.', () => signe(k)]] });
    if (!p) B.push(['Une trêve. Cinq jours sans lame ni menace entre nos clans.', () => signe('treve')], ['Une trêve, et je vous promets quelque chose en échange.', () => contre('treve')]); if (!p || p.k === 'treve') B.push(['Une alliance. Nos portes, vos portes.', () => signe('alliance')], ['Une alliance, et une promesse en échange.', () => contre('alliance')]); if (p) B.push(['Nous reprenons notre parole. Je préfère le dire en face.', () => { rompt(m, a); return { k: g.k, L: [H.rompu], B: bien('Voilà. C’est dit.') }; }]);
    const du = V2.find(x => x.de === m && x.a === a); if (du) L.push(`Vous deviez ${ditP(du)}.`); B.push(['Rien pour aujourd’hui.', null]); return { k: g.k, clan: a, L, g: lit(g), B };
  };
  const reg_ = c => joue(c) ? reg(c).loi : CLANS[c].loi;
  /* un chef est venu proposer */
  SCENES.envoye = g => { const o = r(g).oc, a = chefDe(g), m = mien(), H = CHEFS[g.k] || CHEFS.def, k = o && o.c === 'alliance' ? 'alliance' : 'treve'; if (!o || o.k !== 'envoye' || !a) return { k: g.k, L: ['Rien. Je passais.'], B: bien('Bien.') }; o.arret = 1; const ferme_ = f => () => { f(); o.arret = 0; o.t = 0; return null; }; return { k: g.k, clan: a, L: [H[k], PACTES[k].d], g: lit(g), B: [['D’accord. C’est dit.', () => { conclut(m, a, k); plait(g, .05); o.arret = 0; o.t = 0; return { k: g.k, L: [H.oui], oui: 1, B: bien('À bientôt.') }; }], ['Pas comme ça. Je viendrai en parler.', ferme_(() => credite(a, m, .02))], ['Non.', ferme_(() => { credite(a, m, -.06); plait(g, -.03); })]] }; };
  /* un des siens demande quelque chose */
  SCENES.demandeC = g => {
    const c = g.clan, o = cl(c) || {}, d = (o.dem || []).find(d => d.k === g.k && !d.a), oc = r(g).oc, V2 = voix(g.k); if (!d || c !== mien()) return { k: g.k, L: ['Non, rien. Tout va bien.'], B: bien('Bien.') }; if (oc && oc.k === 'envoye') oc.arret = 1; const lache = () => { if (oc && oc.k === 'envoye') { oc.arret = 0; oc.t = 0; } };
    const oui = () => { d.a = 1; d.f = S.jour + 3; if (d.t === 'loi') reg(c).loi = d.q; attache(g, c, .03); lache(); return { k: g.k, L: [PAROLES_.oui[V2]], oui: 1, B: bien('À bientôt.') }; }, non = () => { o.dem = o.dem.filter(q => q !== d); attache(g, c, -.04); evt(c, 'refus', -2, g.k); lache(); return { k: g.k, L: [PAROLES_.pas[V2]], B: bien('…') }; };
    return { k: g.k, clan: c, L: [phrase(d, g.k)], g: lit(g), B: [...(d.t === 'faim' && J().ess > 0 && g.faim ? [['Tiens. Mange d’abord.', () => { J().ess--; g.faim = 0; d.a = 1; d.f = S.jour + 1; lache(); return { k: g.k, L: [PAROLES_.tenu[V2]], oui: 1, B: bien('De rien.') }; }]] : []), [d.t === 'loi' ? 'Ce sera notre prochaine proposition.' : d.t === 'rival' ? 'Je vais vous aider à vous parler.' : 'C’est promis. Avant trois jours.', oui], ['Je ne peux rien promettre.', non]] };
  };
  /* deux des siens se disputent */
  SCENES.dispute = g => {
    const o = r(g).oc, h = o && de(o.q), c = g.clan; if (!o || o.k !== 'dispute' || !h || !r(h).oc) return { k: g.k, L: ['C’est fini. On a fini.'], B: bien('Bien.') }; const a = o.s ? g : h, b = o.s ? h : g, oa = r(a).oc; oa.arret = 1; if (r(b).oc) r(b).oc.arret = 1; const clos = W => { if (W) dis([[a.k, W[0]], [b.k, W[1]]], .2); fin(a, 7); fin(b, 7); };
    return { k: a.k, clan: c, L: [`${DIX[b.k].n} et moi, on discute.`, 'Ça se voit, non ?'], g: lit(a), B: [[`Calmer ${DIX[a.k].n}.`, () => convainc(a, 'calme', .34 + (aime(a) - .4) * .5, () => { Camp.lie(a, b, .28); evt(c, 'paix', 6, a.k); plait(b, .03); clos(un(MOTS_UNION.paix)); dit('disputeF', { k: a.k, q: b.k, ok: 1 }); }, { X: b.k, dit: 'Quoi ?' })], [`${DIX[a.k].n} a raison.`, () => { plait(a, .06); plait(b, -.11); Camp.lie(a, b, -.05); evt(c, 'parti', -2, b.k); clos(un(MOTS_UNION.froid)); return null; }], [`${DIX[b.k].n} a raison.`, () => { plait(b, .06); plait(a, -.11); Camp.lie(a, b, -.05); evt(c, 'parti', -2, a.k); clos(un(MOTS_UNION.froid)); return null; }], ['Je ne m’en mêle pas.', () => { oa.arret = 0; if (r(b).oc) r(b).oc.arret = 0; return null; }]] };
  };
  /* devant les siens réunis */
  SCENES.cercle = () => {
    const c = mien(), o = cl(c) || {}, L = cl(c) ? cercle(c) : [], R = o.ras || { n: L.length, t: L.length }, clos = () => { for (const g of L) { fin(g, 6); } if (o.ras) o.ras.d = 1; }; if (!L.length) return { k: '', L: ['Plus personne n’écoute.'], B: bien('Tant pis.') };
    return { k: '', L: [`${R.n} sur ${R.t} ${R.n > 1 ? 'sont venus' : 'est venu'}.`, R.n >= R.t ? 'Personne ne manque.' : 'On voit bien qui manque.'], B: [['Merci d’être là. Tous.', () => { for (const g of L) { plait(g, .02); for (const h of L) if (h.k > g.k) Camp.lie(g, h, .02); } evt(c, 'merci', 3); dis([[L[0].k, un(MOTS_UNION.merci)]], .3); clos(); return null; }], ['Dites-moi ce qui ne va pas.', () => { const q = raisons(c), D = siens(c).filter(g => doute(g, c) > .3).map(g => DIX[g.k].n); clos(); return { k: '', L: [q.N.length ? `On vous répond, à voix basse : ${q.N.slice(0, 2).join(' ; ')}.` : 'On vous répond que tout va bien. On dirait que c’est vrai.', D.length ? `Et ${Camp.liste(D)} ${D.length > 1 ? 'ne portent' : 'ne porte'} plus votre couleur.` : 'Personne ne pense à partir.'], B: bien('Merci de me l’avoir dit.') }; }], ['Bientôt, j’aurai besoin de tout le monde.', () => { const ok = coh(c) >= 52; evt(c, ok ? 'demain' : 'flou', ok ? 3 : -2); dis([[L[0].k, un(MOTS_UNION.demain[ok ? 'oui' : 'non'])]], .3); clos(); return null; }]] };
  };
  /* ce qui s'ajoute quand on parle des clans à quelqu'un (SCENES.clans) */
  function ajoute(g, B) {
    const m = moi(), M1 = mien(), a = chefDe(g); if (!cl(M1) || m !== M1) return; if (a && a !== M1) B.unshift(['Parlons de nos deux clans.', () => SCENES.pacte(g)]); if (g.clan !== M1 || Duo.pilote(g)) return; if ((cl(M1).dem || []).some(d => d.k === g.k && !d.a)) B.unshift(['Il y avait quelque chose à me demander ?', () => SCENES.demandeC(g)]);
    if (aRole(M1, 'voix') === g) for (const c of TROIS) if (c !== M1 && existe(c) && Clans.chef(c) && !allies(c, M1)) { const k = lies(c, M1) ? 'alliance' : 'treve'; B.unshift([`Va proposer ${PACTES[k].le} à ${NC(c)}.`, () => { const h = Clans.chef(c); if (!libre(g) && g.grp !== 'elias' || !h || h.lieu !== 'surface' || h.dort || C().ambJ === S.jour * 10 + TOUS.indexOf(M1)) return { k: g.k, L: ['Pas maintenant. J’irai demain.'], B: bien('D’accord.') }; C().ambJ = S.jour * 10 + TOUS.indexOf(M1); envoi.push([g, { k: 'ambassade', q: h.k, m: k, c: M1 }]); return { k: g.k, L: ['J’y vais. Je choisirai mes mots.'], oui: 1, B: bien('Merci.') }; }]); }
    B.unshift(['Comment ça va, chez nous ?', () => { const q = raisons(M1), d = doute(g, M1); return { k: g.k, clan: M1, L: [d > .3 ? 'Honnêtement ? Je me demande ce que je fais encore là.' : coh(M1) > 60 ? 'Bien. Mieux que je ne pensais.' : 'Ça dépend des jours.', q.N.length ? `Ce qui pèse : ${q.N.slice(0, 2).join(' ; ')}.` : q.P.length ? `Ce qui tient : ${q.P.slice(0, 2).join(' ; ')}.` : 'On se connaît encore peu.'], g: lit(g), B: bien('Merci.') }; }]);
  }
  /* un envoyé part une fois la conversation finie (fermer une scène libère les gens) */
  const envoi = []; const partez = () => { for (const [g, oc] of envoi.splice(0)) if (g.vivant && g.lieu === 'surface') { if (g.grp === 'elias') { g.grp = ''; g.suit = 0; } prend(g, oc); } };

  /* ---------- entre les deux joueurs ---------- */
  let offreJ = null; const autre = c => c === 'elias' ? TOUS.find(q => q !== 'elias' && cl(q) && joue(q)) || '' : clanE() === 'elias' ? 'elias' : '';
  const proposeJ = (d, k) => { const a = autre(d); if (!Clans.on() || !Object.hasOwn(PACTES, k) || !a || !menee(d) || !menee(a) || lies(d, a) && lies(d, a).k === k) return false; offreJ = { de: d, a, k, t: S.joue }; return true; }, accepteJ = a => { const o = offreJ; offreJ = null; return !!o && o.a === a && S.joue - o.t < 40 && conclut(o.de, o.a, o.k); };
  /* les réglages de la page des clans : rôles et appel */
  function regle(c, v) { if (v === 'rassemble') return rassemble(c); if (v === 'rompt') { const a = autre(c); return a && rompt(c, a) ? {} : null; } const m = /^(second|intendant|voix)_(\w+)$/.exec(v); return m ? confie(c, m[1], m[2]) : null; }

  /* ---------- lu par clans.js : une partie enregistrée, ou ce que l'hôte en dit ---------- */
  function sain(c0) {
    const clan = c => typeof c === 'string' && Object.hasOwn(CLANS, c), arr = v => Array.isArray(v) ? v : [], num = Number.isFinite, pers = k => typeof k === 'string' && Object.hasOwn(DIX, k); c0.pac = arr(c0.pac).filter(p => p && clan(p.a) && clan(p.b) && p.a !== p.b && Object.hasOwn(PACTES, p.k) && num(p.j) && num(p.f)).slice(-8); c0.pro = arr(c0.pro).filter(p => p && clan(p.de) && clan(p.a) && num(p.f) && num(p.n) && (p.k === 'loi' ? Object.hasOwn(EDITS, p.v) : p.k === 'verse' ? p.v === 'quota' || Object.hasOwn(BATIMENTS, p.v) : p.k === 'ouvre' && Clans.PORTES.includes(p.v))).slice(-8); { const q = c0.cred && typeof c0.cred === 'object' ? c0.cred : {}; c0.cred = {}; for (const k in q) { const [a, b] = k.split('_'); if (clan(a) && clan(b) && num(q[k])) c0.cred[k] = borne(q[k], -1, 1); } } c0.mem = arr(c0.mem).filter(e => Array.isArray(e) && num(e[0]) && typeof e[1] === 'string' && clan(e[2]) && clan(e[3])).slice(-14); for (const k of ['amb', 'offre']) if (c0[k] !== undefined && (!c0[k] || typeof c0[k] !== 'object')) c0[k] = null;
    if (c0.ra !== undefined) { const t = v => arr(v).filter(x => typeof x === 'string').slice(0, 5).map(x => x.slice(0, 120)), q = c0.ra, f = q && q.f && typeof q.f === 'object' ? q.f : {}; if (Duo.invite && q && clan(q.c)) c0.ra = { c: q.c, P: t(q.P), N: t(q.N), f: Object.fromEntries(Object.keys(f).filter(pers).map(k => [k, String(f[k]).slice(0, 3)])) }; else delete c0.ra; }
    for (const c in c0.L) { const o = c0.L[c]; o.evt = arr(o.evt).filter(e => Array.isArray(e) && num(e[0]) && typeof e[1] === 'string' && num(e[2])).slice(-14); o.dem = arr(o.dem).filter(d => d && pers(d.k) && Object.hasOwn(DEMANDES, d.t) && num(d.j)).slice(0, 3).map(d => ({ k: d.k, t: d.t, q: typeof d.q === 'string' ? d.q : '', v: d.v ? 1 : 0, n: num(d.n) ? d.n : 0, j: d.j, f: num(d.f) ? d.f : 0, a: d.a ? 1 : 0, vu: d.vu ? 1 : 0 })); const R = o.rol && typeof o.rol === 'object' ? o.rol : {}; o.rol = {}; for (const q in ROLES) if (pers(R[q])) o.rol[q] = R[q]; if (!num(o.coh)) delete o.coh; if (o.disp && !(pers(o.disp.a) && pers(o.disp.b))) o.disp = null; if (o.ras && !num(o.ras.n)) delete o.ras; if (o.off && typeof o.off !== 'object') delete o.off; }
  }
  /* ce que l'hôte envoie à son ami : ce qui soude et divise le clan de l'ami, et ce que chacun y pense (l'invité ne connaît pas tous les liens) */
  const pourLui = () => { const c = TOUS.find(q => q !== 'elias' && cl(q) && joue(q)); if (!c) return undefined; const q = raisons(c), f = {}, v = L => L.map(t => t.replace('à leur chef', 'à vous')); for (const g of siens(c)) for (const x in ROLES) if (fait_(g, x) >= .42) f[g.k] = (f[g.k] || '') + x[0]; return { c, P: v(q.P), N: v(q.N), f }; };
  /* qui pourrait tenir quel rôle, et ce qui soude : vrai chez l'hôte comme chez l'invité */
  const peut = (c, q) => { const l = C().ra; return siens(c).filter(g => !Duo.pilote(g) && (Duo.invite && l && l.f ? (l.f[g.k] || '').includes(q[0]) : fait_(g, q) >= .42)); }, soude = c => Duo.invite && C().ra && C().ra.c === c ? C().ra : raisons(c);
  const reprend = () => { offreJ = null; envoi.length = 0; compte = 0; };
  return { contact, pourLui, peut, soude, OC, sain, reprend, matin, tique, fait, loi, nuit, verse, acte, lies, allies, cred, conclut, trahit, rompt, promet, ditP, calcule, coh, niveau, raisons, doute, siens, menee, existe, tete, confie, aRole, fait_, rassemble, cercle, ajoute, partez, libelle, phrase, besoin, evt, part, scission, proposeJ, accepteJ, autre, regle, nomC, duC, politique, suitDemandes, get offreJ() { return offreJ; } };
})();
