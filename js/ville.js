'use strict';
/* PREMIER ÉVEILLÉ — la ville : ce qui se débloque, ce que chaque lieu permet, qui occupe quelle place. Rien n'est dessiné ici.
   Un bâtiment posé : S.bat[i] = { t, x, z, niv, j, pour }. L'Essence versée vers le prochain niveau : S.proj[t]. Les meubles et les places viennent de Carte.PLANS. */
const Ville = (() => {
  const base = t => t.startsWith('halle_') ? 'halle' : t, bat = t => t === 'feu' ? S.feu : t.startsWith('halle_') ? S.bat.find(b => b.t === 'halle' && b.c === t.slice(6)) : S.bat.find(b => b.t === t), niv = t => { const b = bat(t); return b ? b.niv : 0; };
  /* ---------- ce que le Module montre (guide D.3) ---------- */
  function visible(t) { if (t === 'cabane') return true; if (!bat('cabane')) return false; if (t.startsWith('halle_')) return Halles.visible(t.slice(6)); if (t === 'armurerie') return niv('auberge') > 0 && niv('infirmerie') > 0; if (t === 'entrainement') return niv('armurerie') > 0; if (t === 'forge') return niv('armurerie') > 1; return true; }
  /* la prochaine étape d'un bâtiment : le construire, ou l'agrandir */
  function etape(t) { const B = BATIMENTS[base(t)], b = bat(t), n = (b ? b.niv : 0) + 1, prix = n === 1 ? B.prix : (B.suite || [])[n - 2]; return prix && visible(t) && t !== 'cabane' ? { t, n, prix, verse: Math.min(prix, S.proj[t] || 0), b } : null; }
  const etapes = () => ORDRE_BAT.map(etape).filter(Boolean), pret = t => { const e = etape(t); return !!e && e.n === 1 && e.verse >= e.prix; };
  const sait = (t, n) => niv(t) >= n || !!(S.sait && S.sait[t + n]);
  /* verser vers une étape. Renvoie ce qui a été pris ; un agrandissement plein se fait tout seul, un nouveau bâtiment attend qu'on lui choisisse une place */
  function pousse(t, n) { const e = etape(t); if (!e) return 0; n = Math.min(n, e.prix - e.verse); if (n <= 0) return 0; S.proj[t] = e.verse + n; if (S.proj[t] >= e.prix) { if (e.n > 1) agrandit(t); else { S.plein = S.plein || {}; S.plein[t] = S.jour; } } return n; }
  const vus = () => ORDRE_BAT.filter(visible).join(); function revele(avant) { for (const t of ORDRE_BAT) if (visible(t) && !avant.includes(t)) dit('revele', { b: t }); }
  function agrandit(t) { const b = bat(t), av = vus(); if (!b) return; b.niv++; S.proj[t] = 0; Carte.batis(M.lieux.surface, S.bat); dit('bati', { b, niv: b.niv }); revele(av); }
  function pose(t, x, z, qui) { const av = vus(), b = { t: base(t), x, z, niv: 1, j: S.jour }; if (t !== b.t) b.c = t.slice(6); S.bat.push(b); if (t !== 'cabane') { S.proj[t] = 0; if (S.plein) delete S.plein[t]; } Carte.batis(M.lieux.surface, S.bat); Quartiers.apres(); dit('bati', { b, qui }); revele(av); return b; }
  /* déplacer ce qui est déjà debout : le Module défait et refait ailleurs, pour un vingtième du prix */
  const prixBouge = b => b.t === 'cabane' ? 2 : Math.max(20, Math.round(BATIMENTS[b.t].prix * .05)), bougeable = b => b.t === 'halle' ? b.c === S.j.clan && (b.c === 'elias' || !!Duo.invite || Clans.joue(b.c)) : !(Clans.on() && S.clans.portes[b.t] && S.clans.portes[b.t].c !== S.j.clan);
  function deplace(b, x, z) { const j = S.j, p = prixBouge(b); if (!bougeable(b) || j.ess < p || !Sim.libreChantier(b.t, x, z, b)) return false; j.ess -= p; for (const g of S.gens) if (g.tient && g.tient.t === b.t && Math.hypot(g.x - b.x, g.z - b.z) < 9) Camp.quitte(g); const x0 = b.x, z0 = b.z; b.x = x; b.z = z; Carte.batis(M.lieux.surface, S.bat); Quartiers.apres(); for (const g of S.gens) if (g.lieu === 'surface' && !g.tient) Camp.degage(g); dit('paye', { n: p }); dit('bati', { b, bouge: 1, x0, z0 }); return true; }
  /* une place libre dans la zone lumineuse, sans trop s'éloigner (Victor : « il lui faut de l'espace ») */
  function terrain(t) { for (let q = 9; q < Carte.chantier(S.bat); q += 1.5) for (let i = 0; i < 26; i++) { const a = (i % 2 ? 1 : -1) * (.5 + (i >> 1) * .19), x = Math.round(Math.sin(a) * q * 2) / 2, z = Math.round(Math.cos(a) * q * 2) / 2; if (Sim.libreChantier(t, x, z)) return [x, z]; } return null; }

  /* ---------- les places : un banc, un lit, un poste, pour une seule personne à la fois ---------- */
  const monde = (b, q) => ({ ...q, b, wx: b.x + q.x, wz: b.z + q.z, wax: b.x + q.ax, waz: b.z + q.az });
  /* chez un invité, on ne sait des autres que l'endroit où ils sont assis */
  const libre = (b, q) => !(S.j.tient && S.j.tient.b === b && S.j.tient.i === q.i) && (Duo.invite ? !S.gens.some(g => g.tient && Math.hypot(g.tient.x - b.x - q.x, g.tient.z - b.z - q.z) < .4) : !Camp.occupe(b, q.i));
  /* plusieurs feux, depuis que chaque clan a le sien : toutes les places à la fois */
  const libres = (t, k, s) => { if (t === 'feu') return Quartiers.feux().flatMap(b => Carte.places(b, k).filter(q => libre(b, q)).map(q => monde(b, q))); const b = bat(t); return b ? Carte.places(b, k).filter(q => (!s || q.s === s) && libre(b, q)).map(q => monde(b, q)) : []; };
  /* Elias s'installe */
  function installe(q) { const j = S.j; j.tient = { b: q.b, i: q.i, k: q.k, s: q.s, x: q.wx, z: q.wz, a: q.a, y: q.y || 0, ax: q.wax, az: q.waz, t: 0 }; Object.assign(j, { x: q.wx, z: q.wz, a: q.a, but: null, att: null, esq: 0, v: 0 }); if (Duo.invite) Duo.agit.place(q); dit('installe', { k: q.k, s: q.s }); }
  function leve() { const j = S.j, q = j.tient; if (!q) return; j.tient = null; j.x = q.ax; j.z = q.az; j.but = null; dit('leve', { k: q.k }); }
  const HALO = () => [1, 3, 4, 5][niv('infirmerie')] || 1;
  /* tant qu'il est assis, couché ou à l'exercice. Renvoie combien de fois le temps passe plus vite */
  const allure = () => { const q = S.j.tient; return !q ? 1 : q.k === 'lit' || q.k === 'exo' || q.k === 'poste' ? 6 : 1; };
  function tenu(dt) {
    const j = S.j, q = j.tient, st = j.st; q.t += dt; j.v = 0; j.x = q.x; j.z = q.z; if (j.saigne > 0) { j.saigne = Math.max(0, j.saigne - dt * (q.k === 'lit' ? 6 : 1)); if (!j.saigne) dit('coagule'); } if (j.hot > 0) { const h = Math.min(j.hot, dt * 7.5); j.hot -= h; j.pv = Math.min(st.pvm, j.pv + h); }
    j.pv = Math.min(st.pvm, j.pv + dt * (.22 + .13 * st.r) * (j.faim ? .3 : 1) * (q.k === 'lit' ? HALO() : 1)); if (j.niv) j.mana = Math.min(st.manam, j.mana + dt * 3.1);
    if (q.k === 'banc' || q.k === 'chaise') { if (j.plat && q.t > 2.6) mange(j.plat); } if (j.rep) Forme.pas(dt, false);
    if (q.k === 'lit' && j.pv >= st.pvm && !q.fini) { q.fini = 1; dit('remis'); }
    if (q.k === 'exo') exerce(q, dt); if (q.k === 'poste') enseigne(dt);
  }

  /* ---------- à table ---------- */
  function commande(k, b) { const P = PLATS[k], j = S.j; if (!P || !b || b.niv < P.niv || j.ess < P.prix) return false; j.ess -= P.prix; if (b.t === 'halle' && b.c !== j.clan && !Duo.invite) Halles.paie(b.c, P.prix); j.plat = k; dit('paye', { n: P.prix }); dit('commande', { k }); return true; }
  function mange(k) {
    const j = S.j, P = PLATS[k]; j.plat = ''; if (Duo.invite) Duo.agit.fait('mange', { v: k }); if (k === 'alcool') { j.ivre = 70; Sim.derive(); const L = voisins(); for (const g of L) { g.trauma = Math.max(0, +(g.trauma - .2).toFixed(2)); g.conf = +borne(g.conf + .05, 0, 1).toFixed(2); } const g = L.filter(g => (g.aveu || 0) < 2 && g.conf > .3).sort((a, b) => (a.aveu || 0) - (b.aveu || 0))[0]; dit('trinque', { n: L.length }); if (g && !Duo.invite) { dit('aveu', { k: g.k, i: g.aveu || 0 }); g.aveu = (g.aveu || 0) + 1; } return; }
    j.pv = Math.min(j.st.pvm, j.pv + P.pv * NIVEAU.bonus ** j.niv); Forme.nourrit(j, k); Sim.derive(); for (const g of voisins()) g.conf = +borne(g.conf + .015, 0, 1).toFixed(3); dit('repas', { k });
  }
  /* ceux qui sont attablés près d'Elias */
  const voisins = () => S.gens.filter(g => g.vivant && g.tient && ['banc', 'siege'].includes(g.tient.k) && Math.hypot(g.x - S.j.x, g.z - S.j.z) < 3.4);

  /* ---------- soigner : la réserve commune, la potion supérieure, les âmes ---------- */
  const stock = () => S.stock || (S.stock = { onguent: 0, potion: 0 }), LIMITE = { onguent: 12, potion: 8 };
  function depose(k) { const j = S.j, c = k === 'potion' ? 'potions' : 'onguents', s = stock(); if (!j[c] || s[k] >= LIMITE[k]) return false; j[c]--; s[k]++; dit('depose', { k }); return true; }
  function puise(k) { const j = S.j, c = k === 'potion' ? 'potions' : 'onguents', s = stock(), m = k === 'potion' ? SOIN.maxPotions : SOIN.maxOnguents; if (!s[k] || j[c] >= m) return false; s[k]--; j[c]++; dit('achat', { k }); return true; }
  function lave() { const j = S.j; j.saigne = 0; if (j.propre === S.jour) return false; j.propre = S.jour; j.soins = []; dit('lave'); return true; }
  const prixAme = k => AME * 2 ** (k === 'elias' ? S.j.ames || 0 : (Camp.de(k) || {}).ames || 0), rappel = k => (S.rappel || {})[k] || 0;
  function verseAme(k, n, qui) { S.rappel = S.rappel || {}; n = Math.min(n, prixAme(k) - rappel(k)); if (n <= 0 || niv('infirmerie') < 3) return 0; S.rappel[k] = rappel(k) + n; if (k !== 'elias' && S.rappel[k] >= prixAme(k)) { S.rappel[k] = 0; Camp.ranime(k); } return n; }
  /* loi du livre : si l'âme d'Elias est déjà payée, il rouvre les yeux à l'Infirmerie */
  function sauveElias() { const j = S.j; if (niv('infirmerie') < 3 || rappel('elias') < prixAme('elias')) return false; S.rappel.elias = 0; j.ames = (j.ames || 0) + 1; return true; }

  /* ---------- s'endurcir ---------- */
  const EXO = { f: 'Frapper le mannequin', d: 'Viser la cible', a: 'Tourner entre les poteaux', r: 'Encaisser la bille de bois' };
  function exerce(q, dt) {
    const j = S.j; q.n = (q.n || 0) + dt; if (Sim.pointsTot() < NIVEAU.points) { Sim.effort(q.s, dt * .34); return; } if (j.comp && j.comp.n < 3) { Sim.maitrise(dt * .07); if (!q.dit) { q.dit = 1; dit('exo', { c: 1 }); } } else if (!q.dit) { q.dit = 1; dit('exo', { c: 0 }); }
  }
  /* Elias enseigne : ceux qui s'exercent apprennent deux fois plus vite, et s'en souviennent */
  function enseigne(dt) { for (const g of S.gens) if (g.tient && g.tient.k === 'exo') { g.eleve = 2; g.conf = borne(g.conf + dt * .0009, 0, 1); } }

  /* ---------- s'équiper, forger ---------- */
  /* une panoplie se révèle quand quelqu'un, n'importe qui, a vaincu ou cueilli la créature qu'elle imite (guide A.1.5) */
  const connue = k => { if (Duo.invite && S.conn) return S.conn.includes(k); const b = PANOPLIES[k].bete; return (S.tue[b] || 0) > 0 || S.gens.some(g => (g.tue[b] || 0) > 0); };
  const qualite = k => (S.j.q || {})[k] ?? (ARMES[k].pan ? 4 : k === 'poignard_r' || k === 'stalagmite' || k === 'mains' ? 0 : 1), fg = k => (S.j.fg || {})[k] || 0, facteur = k => QUALITE[qualite(k)].k * (1 + FORGE.k * fg(k)), COURT = { poignard_f: 'Poignard', masse: 'Masse' }, nomNeuf = (k, q) => (q > 1 && COURT[k] || ARMES[k].n) + (q === 3 && /^(poignard|bouclier|baton)/.test(k) ? QUALITE[q].nm : q === 3 && k === 'couteaux' ? ' trempés' : QUALITE[q].n), nomArme = k => nomNeuf(k, qualite(k)) + (fg(k) ? ' +' + fg(k) : '');
  function acheteArme(k, q) { const j = S.j, pan = ARMES[k] && ARMES[k].pan; if (pan) q = 4; const Q = QUALITE[q]; if (!ARMES[k] || (pan ? niv('armurerie') < 2 || !connue(pan) : q > niv('armurerie') + 1) || j.ess < Q.prix || (j.armes.includes(k) && qualite(k) >= q)) return false; j.ess -= Q.prix; j.q = j.q || {}; j.q[k] = q; if (!j.armes.includes(k)) j.armes.push(k); if (k === 'poignard_f') j.armes = j.armes.filter(a => a !== 'poignard_r'); if (k === 'masse' || k === 'hache') j.armes = j.armes.filter(a => a !== 'stalagmite'); Sim.prend(k); dit('paye', { n: Q.prix }); dit('achat', { k }); return true; }
  function acheteArmure(k) { const j = S.j, A = ARMURES[k]; if (!A || A.niv > niv('armurerie') || A.pan && !connue(A.pan) || j.armure === k) return false; const sac = j.sac = j.sac || {}, la = sac[k] || 0; if (!la && j.ess < A.prix) return false; if (!la) j.ess -= A.prix; if (j.armure) sac[j.armure] = 1 + (j.fa || 0); /* l'ancienne va dans le sac (2.3) */ delete sac[k]; j.armure = k; j.fa = la ? la - 1 : 0; Sim.derive(); dit('paye', { n: la ? 0 : A.prix }); dit('achat', { k }); return true; }
  /* les armes de lancer de l'Armurerie : l'acier se perd et se rachète, les Éclats s'achètent une fois */
  function acheteJet(k) { const j = S.j, J = JETS[k]; if (!J || !J.arm || J.arm > niv('armurerie') || (j[J.c] || 0) >= J.max || j.ess < J.prix) return false; j.ess -= J.prix; j[J.c] = Math.min(J.max, (j[J.c] || 0) + J.lot); j.jet = k; dit('paye', { n: J.prix }); dit('achat', { k }); return true; }
  /* k : une arme, ou 'armure'. coups : 0 à 3 frappes justes */
  const degre = k => k === 'armure' ? S.j.fa || 0 : fg(k), prixForge = k => FORGE.prix(degre(k));
  function forge(k, coups) { const j = S.j, p = prixForge(k); if (degre(k) >= FORGE.max || j.ess < p || !niv('forge')) return 0; Sim.effort('f', 2 + coups * 1.5); if (!coups) { j.ess -= Math.round(p / 2); dit('forge', { ok: 0, k }); return 0; } j.ess -= coups === 3 ? Math.round(p * .8) : p; if (k === 'armure') j.fa = (j.fa || 0) + 1; else { j.fg = j.fg || {}; j.fg[k] = fg(k) + 1; } Sim.derive(); dit('forge', { ok: 1, k, parfait: coups === 3, n: degre(k) }); return 1; }
  /* l'arme de quelqu'un d'autre : même prix, même geste. Les degrés suivent la personne, même si elle change d'arme */
  function forgeA(k, coups, par) { const j = par || S.j, g = Camp.de(k), p = g ? FORGE.prix(g.fg || 0) : 0; if (!g || !g.vivant || g.arme < 2 || (g.fg || 0) >= FORGE.max || j.ess < p || !niv('forge')) return 0; if (!par) Sim.effort('f', 2 + coups * 1.5); if (!coups) { j.ess -= Math.round(p / 2); if (!par) dit('forge', { ok: 0, k }); return 0; } const paye = coups === 3 ? Math.round(p * .8) : p; j.ess -= paye; g.fg = (g.fg || 0) + 1; g.recu = (g.recu || 0) + paye; if (par) Camp.lie(par, g, .02 + p / 9000); else g.conf = borne(g.conf + .02 + p / 9000, 0, 1); Camp.note('forgeE', k, par ? par.k : '', g.fg); if (!par) dit('forge', { ok: 1, k, qui: k, parfait: coups === 3, n: g.fg }); return 1; }

  /* ---------- où est-on ? ---------- */
  const dedans = p => S.lieu === 'surface' ? S.bat.find(b => Carte.dedans(b, p, .1)) || null : null;
  function monte(b, haut) { b.et = haut ? 1 : 0; Carte.batis(M.lieux.surface, S.bat); const q = Carte.PLANS[haut ? 'etage' : 'maison'].i.find(i => i.k === (haut ? 'descendre' : 'monter')); Object.assign(S.j, { et: haut ? 1 : 0, x: b.x + q.x, z: b.z + q.z, but: null }); dit('escalier', { haut }); }
  function reprend() { S.proj = Object.assign({ auberge: 0, infirmerie: 0, maison: 0 }, S.proj); for (const t of ORDRE_BAT) S.proj[t] = S.proj[t] || 0; { const vu = {}; S.bat = S.bat.filter(b => b.t !== 'halle' || CLANS[b.c] && !vu[b.c] && (vu[b.c] = 1)); } for (const b of S.bat) { delete b.et; if (b.niv > 3 || !(b.niv >= 1)) b.niv = 1; } stock(); const j = S.j; j.et = 0; j.tient = null; j.plat = j.plat || ''; if (j.armure && !ARMURES[j.armure]) j.armure = ''; { const s = Sac.net(j.sac); j.sac = {}; for (const k in s) if (Sac.estArmure(k)) j.sac[k] = s[k]; } Resu.lache(j); }
  return { base, prixBouge, bougeable, deplace, bat, niv, visible, etape, etapes, pret, sait, pousse, pose, terrain, agrandit, libre, libres, monde, installe, leve, tenu, allure, commande, mange, voisins, stock, LIMITE, depose, puise, lave, prixAme, rappel, verseAme, sauveElias, EXO, qualite, facteur, nomArme, nomNeuf, connue, acheteArme, acheteArmure, acheteJet, degre, prixForge, forge, forgeA, dedans, monte, reprend, HALO };
})();
