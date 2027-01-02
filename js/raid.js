'use strict';
/* PREMIER ÉVEILLÉ — le raid (version 2.6, idée d'Aurélien du 01/01/2027 : « s'il y a une bonne cohésion dans le clan et qu'ils nous apprécient, on peut motiver tout le groupe pour qu'ils nous suivent sur un raid »).
   Un clan uni descend tout entier à l'étage 3, derrière qui le mène : la limite de trois compagnons ne compte plus, pour ce jour-là. Chacun répond pour lui-même, et dit pourquoi il reste.
   Quatre rôles, parce qu'à huit sans se parler on ne vaut pas mieux qu'à cinq : le Rempart tient le Dernier de face, les Lames passent dans son dos, les Tireurs restent loin, le Secours relève et soigne.
   Les mêmes règles pour Elias et pour son ami. Enregistré dans S.clans.raid[clan] (pas plus bas : le contrôle des parties refuse ce qui est trop profond) = { j, et ('appel', 'part', 'fini'), G: { k: { o (il vient), r (rôle), m (pourquoi il reste), s (il a quitté le raid), t (tombé) } }, b0, n, t, bas, v, res }, et S.clans.L[clan].raidJ, le jour du dernier départ. */
const ROLES_R = {
  rempart: { n: 'Rempart', p: 'Remparts', c: '#f2b880', d: 'Tient le Dernier de face, attire ses coups et en encaisse moins.' },
  frappe: { n: 'Lame', p: 'Lames', c: '#ff9d8c', d: 'Passe dans son dos, là où chaque coup porte plus.' },
  tir: { n: 'Tireur', p: 'Tireurs', c: '#a9d8f5', d: 'Reste à distance et lance. Il lui faut des lames de lancer.' },
  releve: { n: 'Secours', p: 'Secours', c: '#a8dcb4', d: 'Relève qui tombe, soigne qui faiblit, et se bat peu.' },
};
/* pourquoi quelqu'un reste : ce que dit la page du raid */
const REFUS_R = { blesse: 'au lit', loin: 'n’est pas au camp', reste: 'ne descend plus', ombre: 'n’a pas vaincu son ombre', arme: 'pas assez équipé', doute: 'doute du clan', aime: 'ne vous suit pas encore jusque-là', peur: 'a trop peur' };
/* ce qu'ils disent, selon leur voix (VOIX_) : oui (2), non, garde, souffle, debout, gagne */
const MOTS_RAID = {
  sec: { oui: ['J’en suis.', 'Compte sur moi.'], non: 'Non. Pas cette fois.', garde: 'Il est à moi.', souffle: 'Je recule.', debout: 'Debout.', gagne: 'C’est fini.' },
  chaud: { oui: ['Bien sûr que je viens.', 'On y va ensemble, on revient ensemble.'], non: 'Je vous attendrai. Revenez tous.', garde: 'Derrière moi, tout le monde !', souffle: 'Une minute. Juste une minute.', debout: 'Je te tiens. Lève-toi.', gagne: 'On l’a fait. Tous. Regardez-vous !' },
  peur: { oui: ['D’accord. D’accord. Je viens.', 'Si on y va tous… alors moi aussi.'], non: 'Je ne peux pas. Pardon.', garde: 'Regarde-moi ! Par ici !', souffle: 'Je n’en peux plus !', debout: 'Vite, vite, lève-toi !', gagne: 'Il ne bouge plus ? Il ne bouge plus !' },
  feu: { oui: ['ENFIN !', 'Et comment !'], non: 'Sans moi, aujourd’hui.', garde: 'Hé ! Le grand ! C’est moi, que tu veux !', souffle: 'Je souffle et j’y retourne !', debout: 'Allez ! On n’a pas fini !', gagne: 'OUAIS ! IL EST TOMBÉ !' },
  sage: { oui: ['Ensemble, c’est faisable.', 'J’ai fait le calcul. Je viens.'], non: 'Le calcul dit non. Désolé.', garde: 'Je fixe son attention.', souffle: 'Je me retire un moment.', debout: 'Respire. Voilà. Debout.', gagne: 'Alors c’était possible.' },
};

const Raid = (() => {
  const de = k => Camp.de(k), r = g => Camp.r(g), car = g => Camp.car(g), hasard = Math.random, cl = c => S.clans && S.clans.L ? S.clans.L[c] : null, voix = k => MOTS_RAID[VOIX_[k]] || MOTS_RAID.sage, REGLE = { coh: 52, min: 3, max: 10, repos: 3, tard: .62, soir: .92 };
  /* le raid du jour de ce clan ; et celui dont g fait partie, une fois parti */
  const fiche = c => S.clans && S.clans.raid && S.clans.raid[c], pose = (c, q) => { const R = S.clans.raid = S.clans.raid || {}; if (q) R[c] = q; else delete R[c]; return q; }, raid = c => { const q = cl(c) && fiche(c); return q && q.j === S.jour && q.et !== 'fini' ? q : null; };
  const sien = g => { if (!g || !g.clan) return null; const q = raid(g.clan), m = q && q.et === 'part' && q.G[g.k]; return m && m.o && !m.s ? q : null; }, role = g => { const q = sien(g); return q ? q.G[g.k].r : ''; }, actif = g => g.lieu === 'etage3' && !!sien(g);
  const clanDe = par => par ? Clans.TOUS.find(c => c !== 'elias' && cl(c) && cl(c).chef === par) || '' : 'elias', parDe = c => c === 'elias' ? '' : Union.tete(c), vont = q => Object.keys(q.G).filter(k => q.G[k].o && !q.G[k].s);
  /* combien le suivent aujourd'hui : lu par Camp.plein */
  const nombre = par => { const q = raid(clanDe(par)); return q && q.et === 'part' ? vont(q).length : 0; };
  /* qui mène : Elias, l'ami chez l'hôte, ou l'invité chez lui */
  const meneur = c => Duo.invite ? S.j : c === 'elias' ? Clans.outils.J0() : de(Union.tete(c)), lieuT = c => c === 'elias' ? M.ail ? M.ail.lieu : S.lieu : (de(Union.tete(c)) || {}).lieu;

  /* ---------- ce que chacun sait faire : de 0 à 1 ---------- */
  function apte(g, k) {
    const A = Camp.arme(g), P = g.pts || { f: 0, a: 0, r: 0, d: 0 }, D = car(g), pan = Camp.pan(g); return borne(k === 'rempart' ? .12 + (A.garde ? .38 : 0) + (pan === 'raie' ? .42 : g.armure ? .12 : 0) + P.r * .03 + D.aud * .15 + (g.k === 'arthur' || g.k === 'marcus' ? .18 : 0)
      : k === 'releve' ? D.don * .68 + D.lien * .22 + (['sarah', 'claire', 'marthe'].includes(g.k) ? .18 : 0) : k === 'tir' ? .08 + (A.loin ? .5 : 0) + (g.jet ? .38 : 0) + P.d * .03 + (pan === 'etoile' ? .22 : 0) : .2 + (g.arme || 0) * .07 + Math.max(P.f, P.a) * .03 + D.aud * .2 + (pan && pan !== 'raie' ? .15 : 0), 0, 1);
  }
  /* une répartition de départ, qu'on peut changer */
  function repartit(L) {
    const n = L.length, R = {}, prend = (k, q, seuil = 0) => { for (let i = 0; i < q; i++) { const g = L.filter(g => !R[g.k] && apte(g, k) >= seuil).sort((a, b) => apte(b, k) - apte(a, k))[0]; if (g) R[g.k] = k; } };
    prend('rempart', n > 5 ? 2 : 1); prend('releve', n > 7 ? 2 : n > 3 ? 1 : 0); prend('tir', Math.round(n / 4), .5); for (const g of L) R[g.k] = R[g.k] || 'frappe'; return R;
  }

  /* ---------- l'appel ---------- */
  /* ce qui empêche d'appeler : une phrase, ou rien */
  function bloque(c) {
    const o = cl(c), p = meneur(c); if (!o || !p || !(Duo.invite ? o.chef === Duo.qui : Union.menee(c))) return 'Il faut mener un clan.'; if (Union.siens(c).length < REGLE.min) return 'Il faut être au moins quatre, vous compris.'; if (!(S.etage3 > 1)) return 'Il faut d’abord connaître l’étage 3, et en avoir touché la stèle.'; if (!p.om) return 'Il faut d’abord vaincre votre ombre, au-dessus du soleil.';
    if (Union.coh(c) < REGLE.coh) return `Votre clan n’est pas assez soudé : ${Union.coh(c)} sur 100, il faut ${REGLE.coh}.`; if (o.raidJ && S.jour - o.raidJ < REGLE.repos) return `Ils se remettent du dernier raid. On pourra repartir au jour ${o.raidJ + REGLE.repos}.`; if (S.h > REGLE.tard) return 'Trop tard pour aujourd’hui. Un raid part le matin, ou en début d’après-midi.'; if (M.cons || S.mo.some(m => m.surf)) return 'Pas maintenant.'; return '';
  }
  function reponse(g, c) {
    if (g.blesse || g.terre > 0) return { o: 0, m: 'blesse' }; if (g.lieu !== 'surface') return { o: 0, m: 'loin' }; if (Destins.trait(g, 'reste')) return { o: 0, m: 'reste' }; if (!g.om) return { o: 0, m: 'ombre' }; const f = Camp.seule(g); if (f < 12) return { o: 0, m: 'arme' }; if (Union.doute(g, c) >= .3) return { o: 0, m: 'doute' };
    const a = c === 'elias' ? g.conf : Camp.lien(g, Union.tete(c)), D = car(g), v = .3 * Union.coh(c) / 100 + .5 * a + .22 * D.aud - .16 * D.prud - (g.trauma || 0) * .4 + (Object.values(cl(c).rol || {}).includes(g.k) ? .05 : 0) + (g.sauv ? .06 : 0) + Math.min(.14, (f - 12) * .012) + (h2(S.jour, S.gens.indexOf(g), 31) - .5) * .08; return v >= .42 ? { o: 1, m: '' } : { o: 0, m: a < .5 ? 'aime' : 'peur' };
  }
  function appelle(c) {
    if (bloque(c) || raid(c)) return null; const o = cl(c), G = {}, M2 = Union.siens(c).filter(g => !Duo.pilote(g)), L = []; for (const g of M2) { const q = reponse(g, c); G[g.k] = { o: q.o, r: '', m: q.m }; if (q.o) L.push(g); } L.sort((a, b) => Camp.seule(b) - Camp.seule(a)); for (const g of L.splice(REGLE.max)) G[g.k] = { o: 0, r: '', m: 'loin' }; const R = repartit(L); for (const g of L) G[g.k].r = R[g.k];
    pose(c, { j: S.jour, et: 'appel', G, b0: 0, n: L.length, t: 0, bas: 0, v: 0 }); cercle(c, L); M2.filter(g => !G[g.k].o && g.lieu === 'surface' && !g.dort).slice(0, 2).forEach((g, i) => { if (!Camp.absent && i < 2) Camp.parle(g, voix(g.k).non, 3); }); dit('raid', { q: 'appel', c, k: Union.tete(c), n: L.length, t: M2.length }); return { n: L.length, t: M2.length };
  }
  /* ils viennent faire cercle autour de qui les appelle */
  function degage(g) { if (g.grp && g.grp !== 'elias') { if (g.grp === g.k) for (const h of S.gens) if (h !== g && h.grp === g.k) { h.grp = ''; if (['conseil', 'descend'].includes(h.etat)) h.etat = 'camp'; } g.grp = ''; } g.dm = ''; }
  function cercle(c, L) { const T = meneur(c); if (!T || lieuT(c) !== 'surface') return; L.forEach((g, i) => { if (!(Clans.outils.libre(g) || g.grp === 'elias' || ['place', 'conseil', 'descend', 'demande'].includes(g.etat))) return; degage(g); Clans.outils.prend(g, { k: 'rassemble', q: Union.tete(c), i, n: L.length, t: 80, x: Math.round(T.x * 10) / 10, z: Math.round(T.z * 10) / 10 }); if (i < 3) { r(g).dit = [voix(g.k).oui[i % 2], .8 + i * 1.5]; } }); }
  function change(c, k, v) { const q = raid(c), m = q && q.G[k]; if (!m || !m.o || q.et !== 'appel' || !ROLES_R[v]) return null; m.r = v; return {}; }
  function annule(c) { const q = raid(c); if (!q || q.et !== 'appel') return null; for (const k of vont(q)) { const g = de(k), o = g && r(g).oc; if (o && o.k === 'rassemble') Clans.outils.fin(g, 6); } pose(c); return {}; }

  /* ---------- le départ ---------- */
  function part(c, auto = 0) {
    const q = raid(c), o = cl(c), T = meneur(c), par = parDe(c); if (!q || q.et !== 'appel' || lieuT(c) !== 'surface' || S.h > REGLE.soir || M.cons || S.mo.some(m => m.surf)) return null; const L = []; for (const k of vont(q)) { const g = de(k); if (!g || !g.vivant || g.lieu !== 'surface' || g.blesse || g.terre > 0 || g.clan !== c) { q.G[k].o = 0; q.G[k].m = g && g.blesse ? 'blesse' : 'loin'; } else L.push(g); } if (L.length < REGLE.min) return { non: 1, n: L.length };
    q.et = 'part'; q.n = L.length; q.b0 = S.os ? S.os.bo.pv : 0; q.t = q.bas = q.v = 0; o.raidJ = S.jour; if (!auto) for (const g of Camp.suite(par)) if (!L.includes(g)) Camp.separe(g); let repas = 0;
    /* on ne part pas le ventre vide : d'abord le garde-manger de la Halle, puis ce que chacun porte */
    const ou = 'halle_' + c, G = Ville.niv(ou) ? Forme.garde(ou) : null; for (const g of L) { degage(g); g.dort = 0; if (r(g).oc) Clans.outils.fin(g, 0); Camp.rejoint(g, par, 1); const k = G && [...Forme.SORTES].reverse().find(k => G[k]); if (k && (g.faim || PLATS[k].bon > Forme.repas(g))) { G[k]--; Forme.nourrit(g, k); repas++; } else Forme.grignote(g, .9); r(g).souffle = 0; }
    q.re = repas; Camp.note('raid', L[0].k, c, L.length); dit('raid', { q: 'part', c, k: Union.tete(c), n: L.length, r: repas, a: auto }); return { n: L.length, t: repas };
  }

  /* qui mène quitte le camp alors que les siens attendent, sans avoir dit « On descend » : ils le suivent quand même. Avant, seuls ses trois compagnons passaient (retour d'Aurélien, 02/01/2027). Appelé avant chaque descente, pour Elias comme pour l'ami */
  const emporte = par => { const c = clanDe(par), q = raid(c); return q && q.et === 'appel' ? part(c, 1) : null; };

  /* ---------- en route : deux par deux, dans les pas de qui mène ---------- */
  const TR = {}; function trace(par, j) { const T = TR[par] = TR[par] || []; if (T.lieu !== S.lieu) { T.length = 0; T.lieu = S.lieu; } const u = T[T.length - 1]; if (!u || Math.hypot(u[0] - j.x, u[1] - j.z) > .7) { if (u && Math.hypot(u[0] - j.x, u[1] - j.z) > 5) T.length = 0; T.push([j.x, j.z]); if (T.length > 34) T.shift(); } return T; }
  function marche(g, dt, pres) {
    const j = Camp.mene(g), par = g.avec || '', T = trace(par, j), N = Camp.suite(par), i = Math.max(0, N.indexOf(g)), rg = i >> 1, c = i % 2 ? 1 : -1, n = T.length - 1 - Math.round((1.5 + rg * 1.4) / .7), R = r(g), L = M.L; if (g.lieu !== Camp.lieuM(g)) { g.lieu = Camp.lieuM(g); g.x = j.x; g.z = j.z + .5; return; } let x, z;
    if (n >= 1) { const [a, b] = T[n], [u, w] = T[n - 1], q = angle(a - u, b - w); x = a + Math.cos(q) * c * .62; z = b - Math.sin(q) * c * .62; if (L.d(x, z) < .4) { x = a; z = b; } } else { const q = j.a + Math.PI + (i - (N.length - 1) / 2) * .42, D = 1.9 + rg * .45; x = j.x + Math.sin(q) * D; z = j.z + Math.cos(q) * D; if (L.d(x, z) < .4) { x = j.x; z = j.z; } }
    const d = Math.hypot(x - g.x, z - g.z), v = Math.max(g.st.vit, (j.st && j.st.vit || 4) * 1.03) * borne(d / 2.2, .55, 1.4); if (d > (R.suitM ? .6 : 1.3)) { R.suitM = 1; Camp.va(g, x, z, v, dt, pres, .45); } else R.suitM = 0;
  }

  /* ---------- au combat ---------- */
  let vuB = null, vuT = -1; const boss = () => { if (vuT !== S.joue) { vuT = S.joue; vuB = S.mo.find(m => m.t === 'boss' && m.et !== 'calme') || null; } return vuB && vuB.pv > 0 ? vuB : null; };
  const eux = (q, k) => vont(q).filter(x => q.G[x].r === k).map(de).filter(g => g && g.vivant && g.lieu === 'etage3' && !(g.terre > 0)), debout = (q, k) => eux(q, k).filter(g => !r(g).souffle), premier = (q, k) => debout(q, k).sort((a, b) => apte(b, k) - apte(a, k))[0];
  /* à quel point il attire le Dernier : 1, comme tout le monde ; moins, c'est lui d'abord (Os.cible) */
  function attrait(g) { const q = sien(g); if (!q) return 0; if (r(g).souffle) return 2.6; const k = q.G[g.k].r; return k === 'rempart' ? premier(q, 'rempart') === g ? .3 : .66 : k === 'releve' ? 1.8 : k === 'tir' ? 1.45 : 1.15; }
  /* ce que son rôle change à ses coups, et à ceux qu'il reçoit */
  function force(g, m) { const k = actif(g) ? role(g) : ''; if (!k) return 1; const a = apte(g, k); return k === 'rempart' ? .8 : k === 'releve' ? .7 : k === 'tir' ? .9 + .35 * a : m.t === 'boss' && Math.abs(ecart(angle(g.x - m.x, g.z - m.z), m.a)) > 1.6 ? 1.1 + .2 * a : 1; }
  const garde = g => actif(g) && role(g) === 'rempart' ? .76 - .14 * apte(g, 'rempart') : 1;
  let motT = -9; function mot(g, quoi, d = 2.4) { const R = r(g); if (S.joue - motT < 2.4 || S.joue - (R.motR ?? -99) < 14 || R.motT > 0) return; motT = R.motR = S.joue; Camp.parle(g, voix(g.k)[quoi], d); }
  /* un pas vers un point, sans chercher son chemin : la salle du Dernier est ouverte */
  function glisse(g, x, z, v, dt) { const ux = x - g.x, uz = z - g.z, l = Math.hypot(ux, uz) || 1, q = Math.min(l, v * dt); g.v = M.L.bouge(g, ux / l * q, uz / l * q, .32) / Math.max(dt, .001); g.mv = 1; return g.v; }

  function vit(g, dt, pres) {
    const R = r(g), s = g.st, q = sien(g), k = q.G[g.k].r, j = Camp.mene(g), p = g.pv / s.pvm; if (Camp.lieuM(g) === 'surface') { g.grp = ''; g.suit = 0; return Camp.remonte(g); } if (Camp.absent) return; if (!pres) { Camp.va(g, j.x, j.z, s.vit * 1.2, dt, pres, 3); return; }
    R.rs = Math.max(0, (R.rs || 0) - dt); R.lutte = 0; if (Camp.os3(g, dt)) return; if (Ordres.agit(g, dt, pres)) return; const B = boss(), m = Camp.menace(g, 11, true), danger = B && Math.hypot(B.x - g.x, B.z - g.z) < 24 || m;
    if (!R.souffle && p < .3 && danger) { R.souffle = 1; mot(g, 'souffle'); } if (R.souffle) { if (p > .7 || !danger) R.souffle = 0; else return souffle(g, B || m, dt); }
    if (!danger && p < .7) { if (R.rs <= 0 && g.ong > 0) { g.ong--; g.pv = Math.min(s.pvm, g.pv + s.pvm * .2); R.rs = 2.2; g.pose = 'bander'; } else if (R.rs <= 0 && Forme.grignote(g, .7)) R.rs = 2.5; }
    if (k === 'releve' || !debout(q, 'releve').length) { const t = tombe(g, q, k); if (t) return releve(g, t, dt, pres); } if (k === 'releve' && soigne(g, q, j, B, dt, pres)) return;
    if (B) { /* les siens, qu'il rappelle à la fin : une Lame sur deux et les Tireurs s'en occupent */ const S2 = S.mo.filter(o => o.me === -9 && o.pv > 0); if (S2.length && (k === 'tir' || k === 'frappe' && eux(q, 'frappe').indexOf(g) % 2)) { const o = S2.sort((a, b) => dist(a, g) - dist(b, g))[0]; if (dist(o, g) < 14) return Camp.combat(g, o, dt, pres); }
      if (k === 'rempart') { if (premier(q, 'rempart') === g && B.et === 'approche') mot(g, 'garde'); if (dist(B, g) > 30) return marche(g, dt, pres); return Camp.combat(g, B, dt, pres); } if (k === 'frappe') return flanc(g, q, B, dt) || Camp.combat(g, B, dt, pres); if (k === 'tir') return tire(g, q, B, dt, pres); }
    else if (m && k !== 'releve' && dist(m, j) < 15) return Camp.combat(g, m, dt, pres); else if (m && dist(m, g) < 3) return Camp.combat(g, m, dt, pres); marche(g, dt, pres);
  }
  /* il recule, loin de tout, et se panse ; il reviendra */
  function souffle(g, B, dt) { const R = r(g), d = dist(g, B); if (d < 11.5) { const a = angle(g.x - B.x, g.z - B.z), L = M.L; let b = null, m = -1; for (const e of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const u = Math.sin(a + e), v = Math.cos(a + e), l = Math.min(4, L.portee(g.x, g.z, u, v, 4, .4)), q = Math.hypot(g.x + u * l - B.x, g.z + v * l - B.z); if (q > m + .2) { m = q; b = [g.x + u * l, g.z + v * l]; } } if (b && m > d + .3) { glisse(g, b[0], b[1], g.st.vit * 1.2, dt); Sim.tourne(g, angle(b[0] - g.x, b[1] - g.z), dt, 9); return; } }
    Sim.tourne(g, angle(B.x - g.x, B.z - g.z), dt, 6); g.pose = 'bander'; g.pv = Math.min(g.st.pvm, g.pv + g.st.pvm * .013 * dt); if (R.rs <= 0) { if (g.ong > 0) { g.ong--; g.pv = Math.min(g.st.pvm, g.pv + g.st.pvm * .2); dit('soinAllie', { k: g.k, x: g.x, z: g.z }); } else if (!Forme.grignote(g, .7)) return; R.rs = 2.6; } }
  /* ---- le Secours ---- */
  const tombe = (g, q, k) => S.gens.filter(h => h !== g && h.vivant && h.terre > 0 && h.lieu === g.lieu && dist(h, g) < 36 && !(h.rq && h.rq !== g.k && Resu.actif(h)) && Resu.attente(h) < 8 && (k === 'releve' || vont(q).map(de).filter(o => o && !(o.terre > 0) && !r(o).souffle && o.lieu === 'etage3').sort((a, b) => dist(a, h) - dist(b, h))[0] === g)).sort((a, b) => Resu.attente(a) - Resu.attente(b) || dist(a, g) - dist(b, g))[0];
  function releve(g, h, dt, pres) { if (dist(h, g) > 1.5) { Camp.va(g, h.x, h.z, g.st.vit * 1.25, dt, pres, 1.1); return; } Sim.tourne(g, angle(h.x - g.x, h.z - g.z), dt, 9); g.pose = 'accroupi'; if (Resu.aide(h, g.k, dt)) { Camp.releve(h.k, g); mot(g, 'debout'); } }
  function soigne(g, q, j, B, dt, pres) {
    const R = r(g); let c = null, b = .74; for (const k of vont(q)) { const h = de(k); if (!h || h === g || h.terre > 0 || h.lieu !== g.lieu || dist(h, g) > 22) continue; const v = h.pv / Camp.stat(h).pvm + (q.G[k].r === 'rempart' ? -.1 : 0) + (r(h).souffle ? -.05 : 0); if (v < b) { b = v; c = h; } } const E = j === S.j && !g.avec && !M.fin && !M.terre && j.pv > 0 && j.pv < j.st.pvm * .62 && !(R.soE > S.joue) && dist(j, g) < 22; if (E && (!c || j.pv / j.st.pvm < b + .08)) c = j;
    if (!c || R.rs > 0) { if (!B) return false; /* à portée de tous, hors de portée de lui */ const a = angle(j.x - B.x, j.z - B.z), x = B.x + Math.sin(a) * 9, z = B.z + Math.cos(a) * 9; if (M.L.d(x, z) > .6 && Math.hypot(x - g.x, z - g.z) > 2.2) Camp.va(g, x, z, g.st.vit, dt, pres, 1.6); else Sim.tourne(g, angle(B.x - g.x, B.z - g.z), dt, 6); return true; }
    if (dist(c, g) > 1.9) { R.soT = 0; Camp.va(g, c.x, c.z, g.st.vit * 1.2, dt, pres, 1.5); return true; } Sim.tourne(g, angle(c.x - g.x, c.z - g.z), dt, 9); g.pose = 'bander'; if ((R.soT = (R.soT || 0) + dt) < .9) return true; R.soT = 0; R.rs = 2.6; const a = apte(g, 'releve'), v = c === j ? j.st.pvm * (.08 + .07 * a) : Camp.stat(c).pvm * (.11 + .09 * a); c.pv = Math.min(c === j ? j.st.pvm : Camp.stat(c).pvm, c.pv + v); if (c === j) { R.soE = S.joue + 8; j.saigne = 0; } dit('soinAllie', { k: g.k, x: c.x, z: c.z }); return true;
  }
  /* ---- la Lame : elle tourne autour de lui et se place dans son dos. Vrai tant qu'elle se place ---- */
  function flanc(g, q, B, dt) {
    const L = eux(q, 'frappe'), i = Math.max(0, L.indexOf(g)), off = [0, .6, -.6, 1.1, -1.1, 1.5, -1.5, .3][i % 8], por = Camp.arme(g).por + MONSTRES.boss.r * .7, d = dist(g, B), moi = angle(g.x - B.x, g.z - B.z), e = ecart(B.a + Math.PI + off, moi), loin = B.et === 'toupie' || B.et === 'charge' || B.et === 'mue'; if (d > 26) return false; if (!loin && d < por * 1.05 && Math.abs(e) < .8) return false; g.garde = 1;
    const a = moi + borne(e, -.8, .8), D = loin ? 5.4 : Math.abs(e) > .9 ? borne(d, por + .8, 4.6) : por * .78, x = B.x + Math.sin(a) * D, z = B.z + Math.cos(a) * D; if (M.L.d(x, z) < .4 || d > 9) Camp.va(g, x, z, g.st.vit * 1.15, dt, true, .4); else glisse(g, x, z, g.st.vit * 1.12, dt); Sim.tourne(g, moi + Math.PI, dt, 9); return true;
  }
  /* ---- le Tireur : sept ou huit mètres, de côté pour éviter le bouclier ---- */
  function tire(g, q, B, dt, pres) {
    const R = r(g), A = Camp.arme(g), L = eux(q, 'tir'), i = Math.max(0, L.indexOf(g)), moi = angle(g.x - B.x, g.z - B.z), d = dist(g, B), v = B.a + (i % 2 ? -1 : 1) * (1.9 + (i >> 1) * .35), e = ecart(v, moi), voit = M.L.libre(g.x, g.z, B.x, B.z, .05, M.L.mur); if (d > 26) return marche(g, dt, pres); g.garde = 1;
    if (voit && d < (A.loin ? A.por : 10.5)) { if (A.loin && g.cd <= 0) { Sim.tourne(g, moi + Math.PI, dt, 20); return Camp.frappe(g, B, pres); } if (!(R.cdJ > 0) && !(Os.bouclier(B) && Math.abs(ecart(moi, B.a)) < 1.1)) { Camp.jetteA(g, B, g.jet || 'pierre'); R.cdJ *= .62; return; } }
    if (d < 5.8 || d > 9.2 || !voit || Math.abs(e) > 1) { const a = moi + borne(e, -.5, .5), x = B.x + Math.sin(a) * 7.6, z = B.z + Math.cos(a) * 7.6; if (M.L.d(x, z) > .4 && voit) glisse(g, x, z, g.st.vit * .95, dt); else Camp.va(g, M.L.d(x, z) > .4 ? x : SALLE_().x, M.L.d(x, z) > .4 ? z : SALLE_().z, g.st.vit, dt, pres, .6); } Sim.tourne(g, moi + Math.PI, dt, 10);
  }
  const SALLE_ = () => Os.SALLE;

  /* ---------- les suites ---------- */
  /* quelqu'un du raid est tombé ; quelqu'un du raid se relève : il n'abandonne pas */
  const chute = g => { const q = sien(g); if (q) { q.t++; q.G[g.k].t = 1; } };
  function releveR(g) { const q = sien(g); if (!q || g.lieu !== 'etage3') return false; Camp.rejoint(g, parDe(g.clan), 1); g.etat = 'chasse'; g.pv = Math.round(Camp.stat(g).pvm * .42); r(g).souffle = 1; return true; }
  const ret = {}; function pas() { if (Duo.invite || !S.clans) return; for (const c of Clans.TOUS) { const q = raid(c); if (!q || q.et !== 'part') continue; const l = lieuT(c); if (l === 'etage3') q.bas = 1; if (q.bas && !q.v && S.os && S.os.bo.mort === S.jour) { q.v = 1; const L = vont(q).map(de).filter(g => g && g.lieu === 'etage3' && !(g.terre > 0)); L.slice(0, 3).forEach((g, i) => { r(g).dit = null; if (!i) { motT = -9; r(g).motR = -99; mot(g, 'gagne', 4); } }); } if (!(q.bas && l === 'surface')) { delete ret[c]; continue; } /* une seconde, le temps d'arriver : pendant un passage, l'ami ne reçoit rien */ ret[c] = ret[c] ?? S.joue + 1; if (S.joue >= ret[c]) { delete ret[c]; fini(c); } } }
  /* le soir tombe, ou l'on remonte : ce que le clan en retient */
  function fini(c) {
    const q = raid(c), o = cl(c); if (!q || q.et !== 'part') return null; q.et = 'fini'; const L = Object.keys(q.G).filter(k => q.G[k].o).map(de).filter(Boolean), max = MONSTRES.boss.pv, d = q.bas ? Math.round(borne((q.b0 - (q.v ? 0 : S.os ? S.os.bo.pv : 0)) / max, 0, 1) * 100) : 0, perdus = L.filter(g => !g.vivant || g.blesse || g.terre > 0), par = parDe(c);
    for (const g of L) { r(g).souffle = 0; if (g.vivant && g.grp === 'elias' && (g.avec || '') === par) { g.grp = ''; g.suit = 0; if (g.lieu === 'surface') { g.etat = 'table'; r(g).pt = r(g).pm = 0; } else g.etat = 'rentre'; } } if (!q.bas) { q.res = { d: 0, t: 0, p: 0, v: 0, n: L.length }; delete o.raidJ; return q.res; }
    const bon = q.v || d >= 25, mal = !q.v && (perdus.length > 1 || q.t >= L.length && d < 25), lie = q.v ? .08 : mal ? .03 : .05; for (let i = 0; i < L.length; i++) { const g = L[i]; if (!g.vivant) continue; for (let n = i + 1; n < L.length; n++) if (L[n].vivant) Camp.lie(g, L[n], lie); const a = q.v ? .07 : mal ? -.03 : .03; if (c === 'elias') g.conf = +borne(g.conf + a, 0, 1).toFixed(3); else { const h = de(Union.tete(c)); if (h) Camp.lie(h, g, a); } if (q.v) g.trauma = Math.max(0, (g.trauma || 0) - .2); }
    Union.evt(c, q.v ? 'raidV' : mal ? 'raidM' : 'raidB', q.v ? 14 : mal ? -7 : bon ? 6 : 3); q.res = { d, t: q.t, p: perdus.length, v: q.v ? 1 : 0, n: L.length }; Camp.note(q.v ? 'raidV' : 'raidF', (L.find(g => g.vivant) || L[0] || S.gens[0]).k, c, d); dit('raid', { q: 'fin', c, k: Union.tete(c), d, n: L.length, t: q.t, p: perdus.length, v: q.v ? 1 : 0, m: mal ? 1 : 0 }); return q.res;
  }
  const soir = () => { if (S.clans && !Duo.invite) for (const c of Clans.TOUS) { const q = raid(c); if (q && q.et === 'part') fini(c); } };

  /* ---------- la page du raid ---------- */
  /* ce qu'on peut en attendre, en un mot : la force de tous, et s'il manque un rôle */
  function promet(c) { const q = raid(c); if (!q) return null; const L = vont(q).map(de).filter(Boolean), a = k => L.filter(g => q.G[g.k].r === k), f = L.reduce((s, g) => s + Camp.seule(g) * (q.G[g.k].r === 'releve' ? .5 : .7 + .5 * apte(g, q.G[g.k].r)), 0), M2 = []; if (!a('rempart').length) M2.push('Personne ne tient le Dernier de face : il ira où il veut.'); if (L.length > 3 && !a('releve').length) M2.push('Personne au Secours : qui tombe risque d’y rester.'); if (!a('frappe').length && !a('tir').length) M2.push('Il faut aussi des gens pour le frapper.'); const F2 = Math.round(f * (a('rempart').length ? 1 : .75) * (L.length > 3 && !a('releve').length ? .85 : 1)), p = meneur(c), A = p && ARMURES[p.armure || p.pan]; /* v : la part de sa vie qu'une descente lui enlève, d'après outils/essai-raid.js */ return { f: F2, v: Math.round((A && A.pan ? 15 : 7) + .4 * F2), M: M2, n: L.length }; }
  /* les réglages envoyés par la page : raid, raid_part, raid_non, raid_<qui>_<rôle> */
  function regle(c, v) { if (v === 'raid') return appelle(c); if (v === 'raid_part') return part(c); if (v === 'raid_non') return annule(c); const m = /^raid_(\w+)_(rempart|frappe|tir|releve)$/.exec(v); return m ? change(c, m[1], m[2]) : null; }
  /* une partie enregistrée, ou ce que l'hôte en dit */
  function sain(c0) {
    const num = Number.isFinite, A = c0.raid && typeof c0.raid === 'object' ? c0.raid : {}; c0.raid = {}; for (const c in c0.L) if (c0.L[c].raidJ !== undefined && !num(c0.L[c].raidJ)) delete c0.L[c].raidJ;
    for (const c in A) { const q = A[c]; if (!c0.L[c] || !q || typeof q !== 'object' || !num(q.j) || !['appel', 'part', 'fini'].includes(q.et) || !q.G || typeof q.G !== 'object') continue; const G = {}; for (const k in q.G) if (Object.hasOwn(DIX, k) && q.G[k] && typeof q.G[k] === 'object') { const m = q.G[k]; G[k] = { o: m.o ? 1 : 0, r: ROLES_R[m.r] ? m.r : m.o ? 'frappe' : '', m: REFUS_R[m.m] ? m.m : '' }; if (m.s) G[k].s = 1; if (m.t) G[k].t = 1; }
      const R = q.res && typeof q.res === 'object' ? Object.fromEntries(['d', 't', 'p', 'v', 'n'].map(k => [k, num(q.res[k]) ? q.res[k] : 0])) : undefined; c0.raid[c] = { j: q.j, et: q.et, G, b0: num(q.b0) ? q.b0 : 0, n: num(q.n) ? q.n : 0, t: num(q.t) ? q.t : 0, bas: q.bas ? 1 : 0, v: q.v ? 1 : 0, ...(num(q.re) ? { re: q.re } : {}), ...(R ? { res: R } : {}) }; }
  }
  const reprend = () => { for (const k in TR) delete TR[k]; for (const c in ret) delete ret[c]; vuT = -1; vuB = null; motT = -9; };
  return { REGLE, fiche, de: raid, sien, role, actif, nombre, apte, repartit, bloque, reponse, appelle, annule, part, emporte, change, marche, vit, attrait, force, garde, chute, releve: releveR, pas, soir, fini, promet, regle, sain, reprend, vont };
})();
