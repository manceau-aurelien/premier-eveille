'use strict';
/* PREMIER ÉVEILLÉ — la vie au camp à deux (version 2.1, demandée par Aurélien le 27/12/2026 après son premier essai avec un ami : « il ne peut rien faire »).
   L'ami appuie sur les mêmes menus qu'Elias. Sa demande part chez l'hôte, qui la fait avec la bourse de sa personne (g.ess), puis répond « fait ». Rien n'est jamais payé chez l'invité.
   Ce fichier ne contient que les règles, chez l'hôte : aucun dessin, aucun réseau. Les menus de l'invité sont dans ui.js (Duo.invite), ses boutons et ses réponses dans salon.js.
   Tout ce qui arrive ici vient d'un autre ordinateur : on ne croit ni les nombres ni les noms. */
const Ami = (() => {
  const nb = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : 0, mot = v => typeof v === 'string' && /^\w{1,40}$/.test(v) ? v : '', paie = (g, n) => g.ess >= n && (g.ess -= n, true), la = t => Ville.niv(t), sienne = t => typeof t === 'string' && /^halle_[a-z]{3,6}$/.test(t) && Object.hasOwn(CLANS, t.slice(6)), cuisineDe = g => { const b = S.bat.find(b => (b.t === 'auberge' || b.t === 'halle') && Carte.dedans(b, g, .8)); return b ? b.t === 'halle' ? 'halle_' + b.c : 'auberge' : ''; };
  const VEUT = ['dormir', 'treve', 'alliance'];   /* pour le reste, il fait ce qu'il veut (2.2) */

  /* chaque geste rend un petit objet s'il est fait, rien s'il est refusé. Dans la demande : v, quoi ; k, à qui ; c, combien (n est le numéro de la partie envoyée) */
  const FAIT = {
    /* à la stèle */
    verse(g, m) { const ou = m.v === 'quota' || ORDRE_BAT.includes(m.v) || sienne(m.v) && Ville.visible(m.v) ? m.v : '', n = ou && Camp.verse(g, ou, Math.min(g.ess, nb(m.c, 0, 1e6) | 0)); return n ? { n, plein: ou === 'quota' ? S.quota.verse >= S.quota.requis ? 1 : 0 : Ville.pret(ou) ? 1 : 0 } : null; },
    /* poser un bâtiment dont la jauge est pleine, ou son propre toit */
    construit(g, m) {
      const x = Math.round(nb(m.x, -99, 99) * 2) / 2, z = Math.round(nb(m.z, -99, 99) * 2) / 2; if (m.v === 'cabane') return Camp.batitIci(g, x, z) ? {} : null;
      if (!ORDRE_BAT.includes(m.v) && !(sienne(m.v) && m.v === 'halle_' + Clans.chefDe(g)) || !Ville.pret(m.v) || !Sim.libreChantier(m.v, x, z)) return null; Ville.pose(m.v, x, z, g.k); Camp.note('pose', g.k, m.v); for (const h of S.gens) if (h.lieu === 'surface' && !h.tient) Camp.degage(h); if (!S.j.tient) Camp.degage(S.j); return {};
    },
    /* déplacer un bâtiment, au même prix qu'Elias (2.3) */
    bouge(g, m) { const b = S.bat.find(b => b.t === m.v && Math.hypot(b.x - nb(m.x0, -99, 99), b.z - nb(m.z0, -99, 99)) < .3), j = S.j; if (!b || b.t === 'cabane' && b.pour !== g.k) return null; const e = j.ess, c = j.clan; j.ess = g.ess; j.clan = g.clan; let ok; try { ok = Ville.deplace(b, Math.round(nb(m.x, -99, 99) * 2) / 2, Math.round(nb(m.z, -99, 99) * 2) / 2); } finally { g.ess = j.ess; j.ess = e; j.clan = c; } return ok ? {} : null; },
    /* à la table d'une Cabane, au comptoir du diagnostic */
    achete(g, m) {
      const v = m.v; if (v === 'repas') { if (!g.faim && g.pv >= Camp.stat(g).pvm - 1 || !paie(g, PRIX.repas)) return null; const f = g.faim ? 1 : 0; g.faim = 0; return { f }; } if (v === 'ecuelle') { if (Forme.nb(g) >= Forme.place(g) || !paie(g, PLATS.ecuelle.emp)) return null; Forme.sac(g).ecuelle++; return {}; } if (v === 'dos') { if (g.dos || !paie(g, DOS.prix)) return null; g.dos = 1; return {}; }
      const P = { onguent: ['ong', Forme.max(g, 'onguents'), 0], potion: ['po', Forme.max(g, 'potions'), 1], superieure: ['ps', Forme.max(g, 'superieures'), 2] }; if (Object.hasOwn(P, v)) { const [c, max, niv] = P[v]; if ((g[c] || 0) >= max || la('infirmerie') < niv || !paie(g, PRIX[v])) return null; g[c] = (g[c] || 0) + 1; return {}; }
      if (v === 'arme') { if (g.arme || !paie(g, 5)) return null; g.arme = 1; Camp.note('arme', g.k); return {}; }
      if (v === 'couteau') return paie(g, 5) ? {} : null; if (['epee', 'masse', 'lance', 'poignard_f'].includes(v)) { const k = v === 'poignard_f' ? 'poignard_r' : v; if (!S.bat.some(b => b.t === 'cabane' && b.niv > 1) || (Sac.sorte(g) === k ? g.arme : (g.sac || {})[k] || 0) > 1 || !paie(g, ARMES[v].prix)) return null; Sac.range(g); Sac.tient(g, k, 2); Camp.note('soffre', g.k, `lame_${k}_1`); return {}; }
      if (v === 'arme2') { if (g.arme !== 1 || !S.bat.some(b => b.t === 'cabane' && b.niv > 1) || !paie(g, 5)) return null; g.arme = 2; Camp.note('arme2', g.k); return {}; }
      if (v === 'cabane2') { const b = S.bat.find(b => b.t === 'cabane' && b.niv === 1 && !b.por && (!b.pour || b.pour === g.k) && Math.hypot(b.x - g.x, b.z - g.z) < 4); if (!b || !paie(g, PRIX.cabane2)) return null; b.niv = 2; Carte.batis(M.lieux.surface, S.bat); Camp.note(b.pour ? 'cab2' : 'cab2E', g.k); dit('campBouge'); return {}; } return null;
    },
    /* à l'Armurerie, aux prix de tout le monde */
    main(g, m) { return Sac.change(g, mot(m.v)) ? {} : null; },
    /* donner ce qu'on a, à quelqu'un du camp ou à Elias (2.3) */
    cede(g, m) { const o = Sac.donne(g.k, mot(m.k), mot(m.v)); return o ? {} : null; },
    /* payer de l'équipement pour quelqu'un d'autre, et le forger */
    donne(g, m) { const k = mot(m.k); return k !== g.k && Camp.donne(k, mot(m.v), g) ? {} : null; },
    forgeA(g, m) { const k = mot(m.v), h = Camp.de(k), c = nb(m.c, 0, 3) | 0; if (!h || h === g) return null; const e = g.ess; Ville.forgeA(k, c, g); return g.ess < e ? { c, n: h.fg } : null; },
    equipe(g, m) { const av = Camp.pan(g); if (!Camp.sOffre(g, mot(m.v))) return null; const p = Camp.pan(g); return { p: p !== av ? p : '' }; },
    /* à l'enclume : trois coups, comptés chez lui */
    forge(g, m) { const c = nb(m.c, 0, 3) | 0, n = g.fg || 0, p = FORGE.prix(n); if (!la('forge') || g.arme < 2 || n >= FORGE.max || g.ess < p) return null; if (!c) { g.ess -= Math.round(p / 2); return { c: 0 }; } g.ess -= c > 2 ? Math.round(p * .8) : p; g.fg = n + 1; Camp.note('forge', g.k, '', g.fg); return { c, n: g.fg }; },
    /* à table : on paie au comptoir, on mange assis */
    commande(g, m) { const P = Object.hasOwn(PLATS, m.v) && PLATS[m.v]; const b = S.bat.find(b => ['auberge', 'maison', 'halle'].includes(b.t) && Carte.dedans(b, g, .8)); if (!P || !b || b.niv < P.niv || !paie(g, P.prix)) return null; if (b.t === 'halle' && b.c !== g.clan) Halles.paie(b.c, P.prix); return {}; },
    /* repas à emporter, réserves (2.5) : où il se tient fait foi */
    prepare(g, m) { const [vers, k, n] = mot(m.v).split('_'), ou = cuisineDe(g); return ou && Object.hasOwn(PLATS, k) && Forme.prepare(g, ou, k, nb(+n, 0, 20), vers === 'sac' ? 'sac' : 'garde') ? {} : null; },
    ration(g, m) { const [q, k] = mot(m.v).split('_'); if (!Forme.SORTES.includes(k)) return null; if (q === 'mange') { if (!Forme.croque(g, k)) return null; Forme.partage(g); return {}; } const ou = cuisineDe(g); if (!ou) return null; if (q === 'vole') { if (!ou.startsWith('halle_') || Forme.permis(g, ou)) return null; const r = Clans.pour(g, () => Halles.chaparde(g, ou.slice(6), k)); return r ? { u: r.vu } : null; } return (q === 'prend' ? Forme.prend : Forme.range)(g, ou, k, 1) ? {} : null; },
    mange(g, m) { const P = Object.hasOwn(PLATS, m.v) && PLATS[m.v]; if (!P) return null; if (P.pv) Forme.nourrit(g, m.v); else g.trauma = Math.max(0, Math.round((g.trauma - .2) * 100) / 100); for (const h of S.gens) if (h !== g && h.tient && h.tient.k === 'banc' && dist(h, g) < 2.6) Camp.lie(g, h, .02); return {}; },
    /* la réserve commune, et la stèle des âmes */
    depose(g, m) { const k = m.v === 'potion' ? 'potion' : 'onguent', c = k === 'potion' ? 'po' : 'ong', s = Ville.stock(); if (!la('infirmerie') || !(g[c] > 0) || s[k] >= Ville.LIMITE[k]) return null; g[c]--; s[k]++; Camp.note('stock', g.k, k); return {}; },
    puise(g, m) { const k = m.v === 'potion' ? 'potion' : 'onguent', c = k === 'potion' ? 'po' : 'ong', s = Ville.stock(); if (!la('infirmerie') || !s[k] || (g[c] || 0) >= Forme.max(g, k === 'potion' ? 'potions' : 'onguents')) return null; s[k]--; g[c] = (g[c] || 0) + 1; Camp.note('reserve', g.k, k); return {}; },
    ame(g, m) { const k = mot(m.v), h = Camp.de(k); if (k === 'elias' ? S.loi !== 'livre' : !h || h.vivant) return null; const n = Ville.verseAme(k, Math.min(g.ess, nb(m.c, 0, 1e6) | 0)); if (!n) return null; g.ess -= n; g.donne += n; Camp.note('ame', g.k, k, n); return { n }; },
    /* s'asseoir, s'allonger, s'exercer : une place, une personne */
    place(g, m) {
      const b = (m.b === 'feu' ? Quartiers.feux() : S.bat.filter(b => b.t === m.b)).find(b => Math.hypot(b.x - nb(m.x, -1e3, 1e3), b.z - nb(m.z, -1e3, 1e3)) < .6), p = b && Carte.places(b).find(q => q.i === m.i); if (!p || !['banc', 'chaise', 'siege', 'lit', 'exo'].includes(p.k) && !(p.k === 'poste' && b.t === 'entrainement') || !Ville.libre(b, p)) return null;
      const q = Ville.monde(b, p); if (Math.hypot(q.wx - g.x, q.wz - g.z) > 6) return null; if (g.tient) Camp.quitte(g); Camp.r(g).pl = q; g.tient = { k: q.k, s: q.s, a: q.a, y: q.y || 0, x: q.wx, z: q.wz, ax: q.wax, az: q.waz, t: b.t }; return {};
    },
    /* parler à quelqu'un : il s'arrête un instant, et s'en souvient une fois par jour */
    cause(g, m) { const h = Camp.de(mot(m.v)); if (!h || !h.vivant || h.lieu !== 'surface' || h.dort || dist(h, g) > 5) return null; if (h.clan && h.clan === Clans.chefDe(g)) Union.contact(h); const R = Camp.r(h); R.stop = Math.max(R.stop || 0, 5); if (!h.tient) h.a = angle(g.x - h.x, g.z - h.z); if (R.amiJ !== S.jour) { R.amiJ = S.jour; Camp.lie(g, h, .02); } return {}; },
    /* donner : à quelqu'un du camp, ou à Elias */
    offre(g, m) {
      const k = mot(m.k), quoi = m.v; if (k === 'elias') { const j = S.j; if (M.ail || dist(j, g) > 6) return null; if (quoi === 'pot') { if (!(g.ong > 0) || j.onguents >= Forme.max(j, 'onguents')) return null; g.ong--; } else if (quoi === 'onguent') { if (S.lieu !== 'surface' || j.onguents >= Forme.max(j, 'onguents') || !paie(g, PRIX.onguent)) return null; } else if (quoi === 'repas') { if (S.lieu !== 'surface' || !j.faim || !paie(g, PRIX.repas)) return null; j.faim = 0; Sim.derive(); Camp.note('nourrit', g.k, 'elias'); return {}; } else if (quoi === 'ration') { const q = Forme.choisit(g); if (!q || Forme.nb(j) > 9) return null; Forme.sac(g)[q]--; Forme.sac(j)[q]++; Camp.note('tend', g.k); dit('tend', { k: g.k }); return {}; } else return null; j.onguents++; Camp.note('tend', g.k); dit('tend', { k: g.k }); return {}; }
      const h = Camp.de(k); if (!h || h === g || !h.vivant || h.lieu !== S.lieu || h.terre > 0 || dist(h, g) > 6) return null; if (quoi === 'repas') { if (S.lieu !== 'surface' || !h.faim || !paie(g, PRIX.repas)) return null; h.faim = 0; Camp.lie(g, h, .08); Camp.note('nourrit', g.k, h.k); return {}; }
      if (quoi === 'abri') { if (S.lieu !== 'surface' || h.abri || g.ess < 10 || !Camp.batit(h, 0)) return null; g.ess -= 10; Camp.lie(g, h, .2); Camp.note('recoit', h.k, g.k + '__toit'); return {}; } if (quoi === 'arme') { if (S.lieu !== 'surface' || h.arme || !paie(g, 5)) return null; h.arme = 1; Camp.lie(g, h, .15); Camp.note('recoit', h.k, g.k + '__a_' + Sac.sorte(h)); return {}; } if (quoi === 'ration') { const q = Forme.choisit(g); if (!q || Forme.nb(h) > 9 || h.k === 'elias') return null; Forme.sac(g)[q]--; Forme.sac(h)[q]++; Forme.grignote(h, .9); Camp.lie(g, h, .03 + PLATS[q].bon / 200); return {}; } if (quoi !== 'onguent' && quoi !== 'pot') return null; const s = Camp.stat(h); if (h.pv >= s.pvm * .95) return null; if (quoi === 'pot') { if (!(g.ong > 0)) return null; g.ong--; } else if (S.lieu !== 'surface' || !paie(g, PRIX.onguent)) return null; h.pv = Math.min(s.pvm, h.pv + SOIN.onguent * NIVEAU.bonus ** h.niv); Camp.lie(g, h, .06); Camp.note('soin', g.k, h.k); return {};
    },
    /* « Descends avec moi » : il a ses propres compagnons (2.3), autant qu'Elias */
    invite(g, m) { const r = Camp.inviteA(mot(m.v), g); return r ? { m: r } : null; },
    /* ---------- l'âge des clans : les mêmes scènes que pour Elias, tenues chez l'hôte (clans.js) ---------- */
    scene(g, m) { return Clans.sceneA(g, mot(m.v), mot(m.k), mot(m.x)); }, dit(g, m) { return Clans.choixA(g, nb(m.c, 0, 30) | 0); }, finScene(g) { Clans.fermeA(g); return {}; },
    clan(g, m) { return Clans.regleA(g, mot(m.k), mot(m.v)); }, marche(g, m) { return Clans.marche(g, m.v === 'elias'); },
    accepte(g) { const c = Clans.chefDe(g); return c && Union.accepteJ(c) ? {} : null; },   /* le pacte qu'Elias lui propose */
    /* proposer ce qui se fait forcément à deux : dormir. Elias décide, et seulement s'il est au camp */
    veut(g, m) { if (!VEUT.includes(m.v) || M.ail || PACTES[m.v] && !Union.proposeJ(Clans.chefDe(g), m.v)) return null; Duo.H.veut = { q: m.v, t: S.joue, h: Date.now() }; dit('veut', { k: g.k, q: m.v }); return {}; },
  };
  /* au fond, on ne peut que se passer un onguent */
  const EN_BAS = new Set(['ration', 'offre', 'main', 'invite', 'finScene']);
  function fait(g, m) { const q = mot(m.q), F = Object.hasOwn(FAIT, q) ? FAIT[q] : null, peut = F && !(g.terre > 0) && !M.fin && g.lieu === S.lieu && (S.lieu === 'surface' || EN_BAS.has(q)), r = peut ? F(g, m) : null; return { t: 'fait', q, v: mot(m.v), k: mot(m.k), ...(r || {}), ok: r ? 1 : 0 }; }

  /* ---------- ce que l'invité doit savoir du camp, renvoyé quand ça change ---------- */
  const camp = g => [S.proj || {}, S.plein || {}, Ville.stock(), S.rappel || {}, S.sait || {}, g.ver || 0, Object.keys(PANOPLIES).filter(Ville.connue), Sac.bref('elias'), S.garde || {}];
  function campLu(c) {
    if (!Array.isArray(c)) return; const nombres = (o, ok) => { const q = {}; if (o && typeof o === 'object') for (const k of Object.keys(o)) if (ok(k) && Number.isFinite(o[k])) q[k] = o[k]; return q; }, bat = k => ORDRE_BAT.includes(k) || sienne(k); { const G = c[8] && typeof c[8] === 'object' ? c[8] : {}; S.garde = {}; for (const k of ['auberge', ...Object.keys(CLANS)]) if (G[k]) S.garde[k] = nombres(G[k], q => Forme.SORTES.includes(q)); } S.proj = Object.assign(Object.fromEntries(ORDRE_BAT.map(t => [t, 0])), nombres(c[0], bat)); S.plein = nombres(c[1], bat); S.stock = Object.assign({ onguent: 0, potion: 0 }, nombres(c[2], k => k === 'onguent' || k === 'potion')); S.rappel = nombres(c[3], k => k === 'elias' || Object.hasOwn(DIX, k)); S.sait = nombres(c[4], k => /^\w{1,20}$/.test(k)); S.j.ver = nb(c[5], 0, 1e9); S.conn = Array.isArray(c[6]) ? c[6].filter(k => Object.hasOwn(PANOPLIES, k)) : []; S.invE = Sac.lit(c[7]);
  }
  /* le conseil du soir : ce qu'on y propose, où, et combien de voix */
  const conseil = c => [c.e, c.i | 0, c.d, c.x, c.z, c.ry, c.moiA ?? -1, c.jg || '', c.w ?? -1, c.P.map(p => [p.k, p.c || '', p.qui || '', Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100, p.n | 0])];
  function conseilLu(q) { if (!Array.isArray(q) || !Array.isArray(q[10])) return null; const P = q[10].filter(p => Array.isArray(p) && Object.hasOwn(EDITS, p[0])).map(p => ({ k: p[0], c: Object.hasOwn(CLANS, p[1]) ? p[1] : '', qui: p[2] === 'elias' || Object.hasOwn(DIX, p[2]) ? p[2] : 'elias', x: nb(p[3], -99, 99), z: nb(p[4], -99, 99), n: nb(p[5], 0, 40) })); if (!P.length) return null; return { t: nb(q[0], 0, 999), e: ['appel', 'parole', 'vote', 'compte'].includes(q[1]) ? q[1] : 'appel', i: Math.min(P.length - 1, nb(q[2], 0, 9)), d: nb(q[3], 0, 200), x: nb(q[4], -99, 99), z: nb(q[5], -99, 99), ry: nb(q[6], 0, 9), moi: Math.min(P.length - 1, nb(q[7], -1, 9)), jg: Object.hasOwn(CLANS, q[8]) ? q[8] : '', w: Math.min(P.length - 1, nb(q[9], -1, 9)), P, V: {} }; }
  return { fait, camp, campLu, conseil, conseilLu, VEUT };
})();
