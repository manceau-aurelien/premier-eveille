'use strict';
/* PREMIER ÉVEILLÉ — le territoire (version 1.8) : où chacun bâtit, et pourquoi. Rien n'est dessiné ici.
   Roman, jour 10 : « Vous avez des affinités ? » Personne ne répond, alors Elias met les filles d'un côté et les garçons de l'autre. Les premières nuits suivent cette règle (Camp.terrain). Ensuite ils se connaissent, et chacun rebâtit : près de qui il aime, de ce qu'il sait faire, des siens ; loin de qui il craint.
   Le rapport de force se lit au sol : le clan le plus fort prend le centre et le terrain le plus large, les autres sont repoussés ; piquets à ses couleurs, feu à soi, portique, palissades quand la rancune monte.
   Enregistré : S.terr = { elan (jour jusqu'où l'on déménage beaucoup), j (jour des derniers départs), n (combien ce jour-là), dom (clan qui tient le centre), c: { <clan>: { x, z (son cœur), p [x, z …] piquets, m [x, z, angle, longueur …] palissades, g [x, z, angle] portique } } }, S.feux (feux des clans), et par personne g.dj (jour du dernier déménagement), g.voisin (Elias l'a invité près de chez lui), g.vd (raison de son emplacement).
   Jamais enregistré : b.por (la Cabane est sur le dos de son propriétaire) et b.vers (où elle va). Textes inventés par Claude, à valider par Aurélien. */
const DEMENAGE = {
  maya: { ami: 'Huit pas entre ta porte et la mienne, {X}. J’ai compté.', elias: 'D’ici, je te vois partir le matin. Je pars mieux.', loin: 'Trop de bruit, là-bas. Ici, j’entends mes appuis.' },
  marcus: { ami: 'Voisins, {X}. Si tu cries, je t’entends.', elias: 'Je préfère qu’on soit à portée de voix, toi et moi.', loin: 'Quelques pas de côté. Juste pour mieux voir tout le monde.' },
  arthur: { ami: 'Je dors juste à côté, {X}. Pour les matins où tu ne te lèves pas.', elias: 'Je me suis rapproché. Si tu as besoin de bras, tu n’auras pas à crier.', loin: 'Je me suis poussé un peu. Je prends de la place.' },
  romy: { ami: 'Le sol est plus plat, ici. … Ça n’a rien à voir avec {X}.', elias: 'Ne fais pas cette tête. Le sol est plus plat, ici.', loin: 'Voilà. On respire.' },
  jax: { ami: 'Hé, {X} ! Je te préviens, je ronfle !', elias: 'Comme ça, quand tu descends, je t’entends. Tu ne partiras plus sans moi !', loin: 'Enfin de l’air ! Vous étiez tous dans mes pattes.' },
  victor: { ami: 'Nos portes étaient trop loin, {X}. Je l’ai mesuré. C’était du gaspillage.', elias: 'La moitié de mes questions sont pour toi. Autant réduire la distance.', loin: 'Le bruit nuit au raisonnement. Je me décale.' },
  silas: { ami: 'Deux sorties, et un voisin qui ne crie pas. Tu ne me verras même pas, {X}.', elias: 'Près de toi, c’est l’endroit où il arrive le moins de choses. J’ai vérifié.', loin: 'D’ici, je vois tout le monde. Et personne ne me voit.' },
  simon: { ami: 'Je peux… ? Merci, {X}. La nuit, c’est moins long à deux.', elias: 'Je me suis mis là. Si ça te gêne, je repars. … Ça te gêne ?', loin: 'Je préfère être loin de… Enfin. Loin.' },
  leo: { ami: 'D’ici, on voit la ligne, et on voit {X}. Les deux, c’est mieux.', elias: 'Si quelqu’un trouve la sortie, ce sera toi. Je veux être à côté.', loin: 'Le bord est plus près, ici. Vingt pas de moins chaque matin.' },
  sarah: { ami: 'S’il t’arrive quelque chose la nuit, {X}, je n’aurai qu’une porte à pousser.', elias: 'Tu rentres toujours blessé. Autant que je sois tout près.', loin: 'J’avais besoin de dormir sans entendre crier.' },
  soren: { ami: 'Ce voisinage me fait gagner neuf minutes par jour, {X}. N’y voyez pas de l’affection.', elias: 'Vous êtes la variable la plus intéressante du camp. Je me rapproche de la mesure.', loin: 'Le silence a un rendement. Personne ne le note.' },
  kaia: { ami: 'Pousse ton bois, {X} ! On va se tenir chaud !', elias: 'Un camp, ça commence par des voisins. Bonsoir, voisin !', loin: 'Je prends un peu de champ. On me verra mieux.' },
  claire: { ami: 'D’ici, je t’entends tousser, {X}. C’est fait exprès.', elias: 'Tu dis que tu n’as besoin de personne. Je serai juste à côté.', loin: 'Je m’écarte un peu. Moi aussi, j’ai le droit.' },
  noeline: { ami: '{X} respire lentement, la nuit. Ça m’aide à dormir.', elias: 'Chez toi, la pierre ne grince pas. J’aime bien.', loin: 'Ici, j’entends mon propre cœur. Cela faisait longtemps.' },
  lazare: { ami: 'Tu ouvres ta porte à droite, et moi à gauche. On est faits pour s’entendre, {X}.', elias: 'J’ai marché à l’envers, et voilà : ton voisin !', loin: 'Tout le monde s’est mis d’un côté. Alors moi, de l’autre.' },
  marthe: { ami: 'Je t’ai vu{e} cuisiner, {X}. Il fallait que quelqu’un se rapproche.', elias: 'Quelqu’un qui vit seul mange mal. Je suis à deux pas.', loin: 'Là-bas, on marchait dans mes bols.' },
  gaspard: { ami: 'Distance correcte entre deux portes : sept pas. Voilà, {X}. Nous sommes en règle.', elias: 'En cas d’incident, se rapprocher d’Elias. Ce n’est écrit nulle part. Je l’ai écrit.', loin: 'Je me suis éloigné des incidents. Il y en a toujours près des gens.' },
  joran: { ami: 'On garde ses amis près de soi, {X}. Les autres aussi, d’ailleurs.', elias: 'Il faut vivre près de ceux qu’on ne comprend pas. Bonsoir, voisin.', loin: 'Un peu de recul. On voit mieux qui parle à qui.' },
  tibor: { ami: 'J’ai porté ta poutre avec la mienne, {X}. C’était sur le chemin.', elias: 'Tu m’avais dit de porter. J’ai porté jusqu’ici.', loin: 'Ici, personne ne marche sur mes sacs.' },
  anselme: { ami: 'Une seule barque pour deux rives. Bonsoir, {X}.', elias: 'J’ai passé ma vie entre deux berges. J’essaie la tienne, quelques nuits.', loin: 'Un passeur n’habite jamais tout près du bruit.' },
};
const QUARTIER_MOTS = {
  accueil: ['Tu as mis le temps.', 'Voisins, alors ?', 'Si tu ronfles, je déménage.', 'Bien. Ça fait une lumière de plus.', 'J’entendrai ta porte. Ça me va.', 'Je t’avais gardé la place.', 'Tu verras, le matin, on entend le feu craquer.', 'Pose ça là. Je t’aide.'],
  clan: { lance: ['On a tracé au cordeau. Ma place était marquée.', 'Les miens s’alignent. Je m’aligne.'], ruche: ['Ils m’ont gardé une place près du feu.', 'Ici, quand on éternue, trois personnes répondent.'], loups: ['{C} a dit : ici. Alors, ici.', 'On dort mieux quand on sait qui garde la porte.'], elias: ['Autour de chez toi, il restait de la place.', 'Tu ne l’as pas demandé. Je le fais quand même.'], ami: ['{C} a dit : mets-toi là. Alors voilà.', 'On s’est serrés. On est mieux à plusieurs.'] },
  chasse: ['Ce n’est rien. C’est juste une maison.', 'Ils ont demandé poliment. C’est ça, le pire.', 'Je dormais bien, là-bas.', 'Ne dis rien. S’il te plaît. Ne dis rien.', 'Il y a toujours quelqu’un qui a plus besoin de place que moi.'],
  entre: { lance: ['Tu es sur la ligne. Passe, passe.', 'Ici, on se lève tôt. Tu tombes bien.', 'Personne n’entre armé. Sauf toi. J’imagine.'], ruche: ['Entre ! Il reste de la soupe.', 'Assieds-toi. Tu n’as pas besoin de raison.', 'Tu es venu nous voir, ou tu t’es perdu ? Les deux nous vont.'], loups: ['Vous êtes chez nous, Elias.', 'On regarde. On ne touche pas.', 'C’est une visite, ou une inspection ?'], elias: ['Tu rentres ? Le feu tient encore.', 'On t’a gardé la place.', 'Tout va bien, ici. Repose-toi.'], ami: ['Tu viens voir ton ami ? Il n’est jamais loin.', 'Entre. On ne mord pas.', 'Ici, c’est chez nous. Un peu chez toi aussi.'] },
  /* ce qu'ils s'en disent : [le premier, la réponse] */
  dit: {
    demenage: [['Tu as vu où {X} s’est mis{e} ?', 'Ça fait des jours que ça se préparait.'], ['{X} a changé de place.', '{Il} n’a pas changé de place. {Il} a choisi.'], ['C’est plus vide, sans la Cabane {deX} en face.', 'C’est plus plein, là où {il} est.']],
    chasse: [['Ils ont pris la place {deX}.', 'La place de qui, la prochaine fois ?'], ['{X} dort au bord, maintenant.', 'Au bord, on n’a de voisins que d’un côté.']],
    feuC: [['Il y a deux feux, maintenant.', 'Je n’aime pas compter ça.'], ['Tu t’assois où, ce soir ?', 'Avant, on ne se posait pas la question.']],
    palis: [['Des planches. Ils ont mis des planches.', 'Contre les Rats ?'], ['Avant, je passais par là pour aller au feu.', 'Eh bien, tu feras le tour. C’est fait pour ça.']],
  },
};

const Quartiers = (() => {
  const de = k => Camp.de(k), r = g => Camp.r(g), car = g => Camp.car(g), lien = (g, k) => Camp.lien(g, k), hasard = Math.random, un = L => L[(hasard() * L.length) | 0];
  const T = () => S.terr, clans = () => Clans.on() ? Clans.TOUS.filter(c => S.clans.L[c] && Clans.membres(c).length > 1) : [], toit = g => S.bat.find(b => b.t === 'cabane' && b.pour === g.k), loin = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  /* chez Elias : la Maison, ou sa première Cabane */
  const chezE = () => S.bat.find(b => b.t === 'maison') || S.bat.find(b => b.t === 'cabane' && !b.pour) || null, feux = () => [S.feu, ...(S.feux || [])].filter(Boolean), feuDe = c => (S.feux || []).find(f => f.c === c);
  const estChef = g => Clans.on() && Clans.estChef(g), exile = g => Destins.trait(g, 'exil') || estChef(g) && ((S.clans.L || {})[g.clan] || {}).exil > S.jour;
  /* les premières nuits, ils ne se connaissent pas (roman, jour 10) */
  const nouveaux = g => DIX[g.k].v === 2 ? false : S.jour - (S.arr || 11) < 3;

  /* ---------- ce que chacun aime avoir près de lui, à part les gens ---------- */
  const CHER = { maya: { entrainement: .34, armurerie: .12, gouffre: .1 }, marcus: { entrainement: .2, stele: .2, auberge: .1, infirmerie: .1 }, arthur: { forge: .34, infirmerie: .1, auberge: .1 }, romy: { gouffre: .36, armurerie: .1 }, jax: { gouffre: .22, armurerie: .2, forge: .12 }, victor: { stele: .3, armurerie: .1 }, silas: { gouffre: .22, armurerie: .1 }, simon: { auberge: .34, feu: .2 }, leo: { bord: .42 }, sarah: { infirmerie: .4 }, soren: { stele: .12, armurerie: .2, calme: .15 }, kaia: { feu: .25, auberge: .15 }, claire: { infirmerie: .35 }, noeline: { calme: .4 }, lazare: { forge: .3, calme: .1 }, marthe: { auberge: .4 }, gaspard: { armurerie: .25, stele: .15 }, joran: { armurerie: .25, stele: .1 }, tibor: { entrainement: .25, auberge: .15 }, anselme: { feu: .2, bord: .14 } };
  /* autour de quoi chaque clan se rassemble */
  const PHARE = { lance: { entrainement: 1, stele: .4, armurerie: .3, infirmerie: .1 }, ruche: { auberge: 1, infirmerie: .7, feu: .5 }, loups: { armurerie: 1, forge: .7, gouffre: .25, entrainement: .1 }, elias: { maison: 1 }, ami: { stele: .5, feu: .4, auberge: .3 } };
  const lieu = t => t === 'stele' ? { x: 0, z: 0 } : t === 'gouffre' ? { x: 0, z: -22 } : t === 'feu' ? S.feu : S.bat.find(b => b.t === t);

  /* ---------- où peut-on poser une Cabane ? Plus large que la règle du joueur : de quoi circuler, un coin à côté, et la place du milieu laissée libre ---------- */
  let cacheF = null; const oublie = () => { cacheF = null; };
  function fixe(x, z) {
    const c = cacheF || (cacheF = new Map()), k = Math.round(x * 2) * 1000 + Math.round(z * 2); let v = c.get(k); if (v !== undefined) return v; v = true; const q = Math.hypot(x, z), L = M.lieux.surface, tyran = T() && T().dom; if (q > Carte.chantier(S.bat) - 2 || q < (tyran ? 11 : 14) || z < 0 && Math.abs(x) < 6 || z < -10 && Math.hypot(x, z - Carte.GOUFFRE.z) < 12.5 || L.dm(x - 2.6, z - 2.4) < .9 || L.dm(x + 2.6, z - 2.4) < .9 || L.dm(x - 2.6, z + 2.4) < .9 || L.dm(x + 2.6, z + 2.4) < .9) v = false;
    if (v) for (const b of S.bat) { if (b.pour) continue; const [a, d] = Carte.EMPRISE[b.t]; if (Math.abs(b.x - x) < a + 3.8 && Math.abs(b.z - z) < d + 4.6 || Math.abs(b.x - x) < 5 && z > b.z && z - b.z < d + 9) { v = false; break; } } if (v) for (const f of feux()) if (Math.abs(f.x - x) < 5.9 && Math.abs(f.z - z) < 5.9 || Math.abs(f.x - x) < 5 && z > f.z && z - f.z < 9) { v = false; break; } c.set(k, v); return v;
  }
  const voisine = (x, z, h) => Math.abs(h.x - x) < 6.3 && Math.abs(h.z - z) < 7, libreV = (x, z, k, H) => fixe(x, z) && H.every(h => h.k === k || !voisine(x, z, h));
  const maisons = () => S.bat.filter(b => b.pour).map(b => ({ k: b.pour, x: (b.vers || [b.x])[0], z: b.vers ? b.vers[1] : b.z }));
  /* un emplacement de feu : dégagé, et pas dans les pattes d'un autre */
  const libreFeu = (x, z, H, c) => { const q = Math.hypot(x, z); if (q < 13 || q > Carte.chantier(S.bat) - 6 || Math.abs(x) < 6.5 && z < 3 || z < -8 && Math.hypot(x, z - Carte.GOUFFRE.z) < 14 || M.lieux.surface.dm(x, z) < 5) return false; for (const f of feux()) if (f.c !== c && Math.hypot(f.x - x, f.z - z) < 13) return false; for (const b of S.bat) { if (b.pour) continue; const [a, d] = Carte.EMPRISE[b.t]; if (Math.abs(b.x - x) < a + 3.6 && Math.abs(b.z - z) < d + 4) return false; } return H.every(h => Math.abs(h.x - x) > 5.6 || Math.abs(h.z - z) > 5.6); };

  /* ---------- ce que vaut un endroit pour quelqu'un ---------- */
  const pres = (d, a, b) => liss(b, a, d), rancune = c => Clans.on() && S.clans.L[c] ? S.clans.L[c].ranc : 0;
  /* H : les maisons, réelles ou prévues */
  function contexte(g, H) {
    const c = g.clan, D = car(g), F = [], C = []; for (const h of S.gens) { if (h === g || !h.vivant) continue; const p = H.find(q => q.k === h.k) || { x: h.hx, z: h.hz, nu: 1 }, w = lien(g, h.k), a = Math.max(0, w - .42) * 1.6 * (p.nu ? .3 : 1), v = Math.max(0, .2 - w) * 3; if (a || v) F.push([p.x, p.z, a, v, h.k]); }
    for (const q in T().c) { const o = T().c[q]; C.push([o.x, o.z, q, q === c ? 1 : 0, .4 + .6 * Math.min(1, (rancune(q) + rancune(c)) / 70)]); }
    const L = []; for (const t in CHER[g.k]) { const p = t === 'bord' || t === 'calme' ? null : lieu(t); if (p) L.push([p.x, p.z, CHER[g.k][t], t]); } const siens = c ? H.filter(h => h.k !== g.k && (de(h.k) || {}).clan === c) : [], peur = g.clan === 'loups' ? 0 : (g.peur || 0) * 1.1 + Math.min(g.prisN || 0, 30) / 30 * .35 + (g.chz ? .2 : 0), E = chezE();
    return { g, c, D, F, C, L, H, siens, E, peur, loups: peur > .05 ? H.filter(h => (de(h.k) || {}).clan === 'loups') : [], pr: borne((Clans.puis(g) - 6) / 18, 0, 1), chef: estChef(g), dom: T().dom, amiE: Math.max(0, g.conf - .62) * 1.55 + (g.voisin ? .5 : 0) + (c === 'elias' ? .3 : 0), froidE: Math.max(0, .3 - g.conf) * .8, bord: CHER[g.k].bord || 0, calme: CHER[g.k].calme || 0 };
  }
  /* det : liste où noter ce qui compte, [raison, poids] */
  function vaut(X, x, z, det) {
    let s = 0, a = 0; const q = Math.hypot(x, z), n = (k, v) => { s += v; if (det && Math.abs(v) > .01) det.push([k, v]); };
    for (const f of X.F) { const d = Math.hypot(f[0] - x, f[1] - z); if (f[2]) { const v = f[2] * liss(21, 7, d); a += v; if (det && v > .05) det.push([f[4], v * .8]); } if (f[3]) n('fuit_' + f[4], -f[3] * liss(26, 9, d)); } s += 1 - Math.exp(-a);
    if (X.E) { const d = loin(X.E, { x, z }); if (X.amiE) n('elias', X.amiE * liss(24, 8, d)); if (X.froidE) n('fuit_elias', -X.froidE * liss(22, 8, d)); }
    for (const [cx, cz, c, moi, k] of X.C) { const d = Math.hypot(cx - x, cz - z); if (moi) { n(c, .86 * liss(23, 8, d)); if (c === 'ruche' && Math.abs(d - 8.4) < 1.9) n('rond', .2); if (c === 'elias' && d > 6 && d < 12) n('rond', .16); if (c === 'loups') { const u = ((x - cx) * cx + (z - cz) * cz) / (Math.hypot(cx, cz) || 1); n('rang', X.chef ? .16 * liss(-3, 5, u) : .1 * liss(4, -4, u)); } if (Math.abs(x - cx) < 4.6 && z > cz && z - cz < 9) n('cache', -.3); } else if (X.c) n('rival', -.34 * k * liss(26, 10, d)); else n('rival', -.2 * liss(20, 8, d)); }
    if (X.c === 'lance') { let al = 0; for (const h of X.siens) if (loin(h, { x, z }) < 22 && (Math.abs(h.x - x) < .3 || Math.abs(h.z - z) < .3)) al++; if (al) n('ligne', .13 + .05 * Math.min(2, al)); } if (X.c === 'loups' && X.siens.length) { let m = 99; for (const h of X.siens) m = Math.min(m, loin(h, { x, z })); n('ecart', m < 7.6 ? -.12 : m < 13 ? .1 : 0); }
    for (const [px, pz, v, t] of X.L) n(t, v * liss(28, 8, Math.hypot(px - x, pz - z))); if (X.bord) n('bord', X.bord * liss(Carte.chantier(S.bat) - 22, Carte.chantier(S.bat) - 6, q)); if (X.calme) { let v = 0; for (const h of X.H) if (h.k !== X.g.k) v += liss(16, 7, loin(h, { x, z })); n('calme', X.calme * Math.exp(-v * .7)); }
    n('centre', liss(40, 14, q) * (.16 + .3 * X.pr) * (1 - X.D.seul * .9) * (!X.dom ? 1 : X.dom === X.c ? 1.9 : X.dom === 'elias' ? .7 : .25));   /* quand un clan tient le camp, le centre est à lui */ if (X.D.seul > .5) n('large', liss(18, 40, q) * .52 * (X.D.seul - .5)); if (X.dom && X.dom !== X.c && q < 31) n('tyran', (X.dom === 'elias' ? -.18 : -.62) * liss(31, 14, q)); if (X.peur) { let m = 99; for (const h of X.loups) m = Math.min(m, loin(h, { x, z })); n('peur', -X.peur * liss(30, 10, m)); }
    /* serré contre quelqu'un qu'on n'a pas choisi */ { let v = 0; for (const h of X.H) if (h.k !== X.g.k && Math.abs(h.x - x) < 9 && Math.abs(h.z - z) < 9 && lien(X.g, h.k) < .42) v += .11; if (v) n('serre', -Math.min(.33, v)); } if (z < -8) n('nord', -.05); return s;
  }
  /* la meilleure place : une grille large, puis on ajuste au demi-pas. H : les autres maisons ; ici : sa place actuelle, qu'il garde à avantage égal ; fuit : la place d'où on le chasse, et ses environs ; pres : [x, z, rayon], quand il a promis de vivre près de là */
  function cherche(g, H, ici, fuit, pres) {
    const X = contexte(g, H), R = Carte.chantier(S.bat), i0 = S.gens.indexOf(g); let b = null, m = -1e9; const essaie = (x, z, bonus = 0) => { if (fuit && Math.hypot(x - fuit.x, z - fuit.z) < 14 || pres && Math.hypot(x - pres[0], z - pres[1]) > pres[2] || !libreV(x, z, g.k, H)) return; const v = vaut(X, x, z) + bonus; if (v > m) { m = v; b = [x, z]; } }; for (let z = -R; z <= R; z += 3) for (let x = -R; x <= R; x += 3) { if (x * x + z * z > R * R) continue; const u = h2(x, z, i0), v = h2(z, x, i0 + 7); essaie(Math.round((x + (u - .5) * 2.4) * 2) / 2, Math.round((z + (v - .5) * 2.4) * 2) / 2); } if (b) for (const p of [2, 1, .5]) { const [x, z] = b; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) essaie(x + i * p, z + j * p); }
    if (g.clan === 'lance') { const L = X.siens; for (const h of L) for (const k of L) if (h !== k) essaie(h.x, k.z); for (const h of L) for (const d of [7, 7.5, -7, -7.5]) { essaie(h.x + d, h.z); essaie(h.x, h.z + d); } } if (ici) { const v = vaut(X, ici.x, ici.z) + (ici.subi ? -.22 : .12); if (v >= m) { m = v; b = [ici.x, ici.z]; } } return b && { x: b[0], z: b[1], v: m, X };
  }
  /* pour une première Cabane */
  function place(g) { oublie(); const q = cherche(g, maisons()); oublie(); return q ? [q.x, q.z] : null; }

  /* ---------- pourquoi il vit là ---------- */
  function raisons(g, x, z) { const L = []; vaut(contexte(g, maisons()), x, z, L); return L.sort((a, b) => b[1] - a[1]); }
  const POURQUOI = ['elias', 'gouffre', 'bord', 'calme', 'stele', 'feu', 'auberge', 'infirmerie', 'armurerie', 'entrainement', 'forge', 'centre', 'large'];
  const raison = (g, x, z) => { const q = raisons(g, x, z).find(([k, v]) => v > .09 && (DIX[k] || CLANS[k] || POURQUOI.includes(k))); return q ? q[0] : 'large'; };

  /* ---------- le cœur de chaque clan : le plus fort choisit d'abord, et s'approche du centre ---------- */
  const total = () => S.gens.reduce((a, g) => a + (g.vivant ? Clans.puis(g) + 2 : 0), 0) + (S.j.clan ? Clans.puisE() + 2 : 0), part = c => Clans.poids(c) / Math.max(1, total());
  function domine() { const L = clans().map(c => [part(c), c]).sort((a, b) => b[0] - a[0]); if (!L[0]) return ''; const s = T().dom === L[0][1] ? .38 : .43; return L[0][0] > s && L[0][0] > (L[1] ? L[1][0] : 0) * 1.35 ? L[0][1] : ''; }
  function coeurs() {
    const t = T(), L = clans().sort((a, b) => Clans.poids(b) - Clans.poids(a)), H = maisons(), E = chezE(); for (const c in t.c) if (!L.includes(c)) delete t.c[c]; const pris = [];
    for (const c of L) {
      const N = Clans.membres(c), av = t.c[c], R = mel(35, 18, liss(.13, .46, part(c))) + (t.dom && t.dom !== c ? 6 : 0), siens = H.filter(h => N.some(g => g.k === h.k)), autres = H.filter(h => !N.some(g => g.k === h.k)), mx = siens.reduce((a, h) => a + h.x, 0) / Math.max(1, siens.length), mz = siens.reduce((a, h) => a + h.z, 0) / Math.max(1, siens.length), conf = N.reduce((a, g) => a + g.conf, 0) / N.length, halle = S.bat.find(b => b.t === 'halle' && b.c === c); let b = null, m = -1e9;
      const f = feuDe(c), sites = []; /* il tient à sa place, sauf s'il est devenu le plus fort : alors il vient prendre le centre */ const roi = t.dom === c; if (av) sites.push([av.x, av.z, (roi && Math.hypot(av.x, av.z) > 26 ? .1 : .75 + (f ? .6 : 0))]); for (let i = 0; i < 40; i++) for (let j = -1; j < 4; j++) { const a = i * Math.PI / 20, q = Math.max(15, R + j * 3.5); sites.push([Math.round(Math.sin(a) * q * 2) / 2, Math.round(Math.cos(a) * q * 2) / 2, 0]); }
      for (const [x, z, reste] of sites) {
        const q = Math.hypot(x, z); if (!libreFeu(x, z, H, c)) continue; const p = { x, z }; let s = reste - Math.abs(q - R) * (roi ? .07 : .035); for (const k in PHARE[c]) { const l = lieu(k); if (l) s += PHARE[c][k] * liss(36, 10, loin(l, p)) * (c === 'elias' ? 1.6 : 1); } if (siens.length) s += .8 * liss(28, 4, Math.hypot(mx - x, mz - z)) * (t.elan >= S.jour ? .4 : 1); if (halle) s += .7 * liss(24, 10, loin(halle, p));   /* leur Halle les retient : elle prend la place de leurs cabanes, et les faisait partir (2.5.1) */
        for (const o of pris) s -= 1.3 * liss(30, 15, loin(o, p)); if (E && c !== 'elias') s -= .55 * (1.1 - conf) * liss(20, 9, loin(E, p)); if (av) s += .35 * liss(16, 2, loin(av, p)); let n = 0; for (let u = -10.5; u < 11; u += 3.5) for (let w = -10.5; w < 11; w += 3.5) if (u * u + w * w < 125 && fixe(x + u, z + w) && autres.every(h => !voisine(x + u, z + w, h))) n++; s += .9 * Math.min(1, n / (N.length * 2.6 + 3)); if (s > m) { m = s; b = p; }
      } if (b) { t.c[c] = { ...(av || {}), x: b.x, z: b.z }; pris.push(b); } else if (av) pris.push(av);
    }
  }

  /* ---------- qui voudrait bouger ? On imagine le camp une fois tout le monde installé, puis chacun va droit à sa place ---------- */
  let plan = []; const fige_ = g => !g.vivant || exile(g) || g.blesse > 1 || Destins.trait(g, 'exil');
  function prevoit() {
    oublie(); const t = T(), H = maisons(), av = new Map(H.map(h => [h.k, { x: h.x, z: h.z }])); for (const h of H) { const g = de(h.k); if (g && g.dj === undefined) h.subi = 1; } const G = S.gens.filter(g => av.has(g.k) && !fige_(g)).sort((a, b) => (estChef(b) - estChef(a)) || Clans.puis(b) - Clans.puis(a)); for (let n = 0; n < 3; n++) for (const g of G) { const h = H.find(q => q.k === g.k), q = cherche(g, H, h); if (q) { if (q.x !== h.x || q.z !== h.z) h.subi = 0; h.x = q.x; h.z = q.z; } }
    const s0 = t.elan >= S.jour ? .16 : .42; plan = []; for (const g of G) { const h = H.find(q => q.k === g.k), a = av.get(g.k); if (loin(h, a) < 5 || S.jour - (g.dj ?? -9) < 4 || nouveaux(g)) continue; const X = contexte(g, H), v = vaut(X, h.x, h.z) - vaut(X, a.x, a.z) + (g.dj === undefined ? .2 : 0); if (v > s0) { const E = chezE(), pE = E && loin(E, h) < 18 && loin(E, a) > 18; plan.push({ k: g.k, x: h.x, z: h.z, v, o: v + (pE ? .7 * g.conf : 0) + (estChef(g) ? .5 : 0) }); } } plan.sort((a, b) => b.o - a.o); oublie(); return plan;
  }
  const parJour = () => T().elan >= S.jour ? S.gens.length > 12 ? 7 : 4 : 2;

  /* ---------- déménager : ranger, porter, rebâtir ---------- */
  const refait = () => { Carte.batis(M.lieux.surface, S.bat); for (const h of S.gens) if (h.lieu === 'surface' && !h.tient) Camp.degage(h); if (S.lieu === 'surface' && !S.j.tient && !S.j.et) Camp.degage(S.j); dit('campBouge'); };
  /* q : { x, z } où il va ; pq : la raison, si elle est imposée ; att : combien de temps il range */
  function part_(g, q, pq = '', att = 4) { const b = toit(g); if (!b || b.por || Duo.pilote(g)) return false; Vivre.commence(g, { k: 'demenage', e: 0, t: att, x: q.x, z: q.z, pq }); return true; }
  function pose(g, b) {
    const [x, z] = b.vers || [b.x, b.z], pq = b.pq || ''; let p = { x, z }; const H = maisons(); oublie(); if (!libreV(x, z, g.k, H)) { const R = H.filter(h => h.k !== g.k), q = pq === 'elias' && cherche(g, R, null, null, chezMoi()) || cherche(g, R); if (q) p = q; } delete b.por; delete b.vers; delete b.pq; b.x = p.x; b.z = p.z; g.dj = S.jour; g.hx = Math.round(p.x * 100) / 100; g.hz = Math.round((p.z + 3.4) * 100) / 100; oublie(); const w = pq || raison(g, p.x, p.z); g.vd = w; refait(); dit('rebati', { k: g.k, b, pq: w }); Camp.note('demenage', g.k, w); if (w === 'chasse') return; const ami = DIX[w] ? de(w) : null; if (ami) Camp.lie(g, ami, .04); if (w === 'elias') { g.conf = +borne(g.conf + .02, 0, 1).toFixed(2); dit('voisin', { k: g.k }); }
  }
  /* ce qu'il en dit, une fois arrivé */
  function annonce(g, w) { const D = DEMENAGE[g.k], ami = DIX[w] ? de(w) : null, C = CLANS[w] && Clans.chef(w); const t = w === 'chasse' ? un(QUARTIER_MOTS.chasse) : w === 'elias' ? D.elias : ami ? Vivre.accord(D.ami, ami) : CLANS[w] ? un(QUARTIER_MOTS.clan[w]).replace('{C}', C ? DIX[C.k].n : 'Le chef') : D.loin; const la = ami && ami.vivant && ami.lieu === 'surface' && !ami.dort && loin(ami, g) < 9 ? ami : null; Vivre.dis(la ? [[g.k, t], [la.k, un(QUARTIER_MOTS.accueil)]] : [[g.k, t]], .4); }
  function fait(g, o, dt, pr, va) {
    const b = toit(g); if (!b) return Vivre.finit(g); if (o.e === 0) { if (!o.la) { if (!va(b.x + .95, b.z + 3.1, .8, .55)) return; o.la = 1; } Sim.tourne(g, angle(b.x - g.x, b.z - g.z), dt, 8); g.pose = 'accroupi'; o.t -= dt; if (o.t > 0 || S.lieu === 'surface' && Carte.dedans(b, S.j, .5)) return; b.vers = [o.x, o.z]; b.pq = o.pq; dit('demonte', { k: g.k, b, x: b.x, z: b.z }); o.e = 1; o.t = 1.15; return; }
    if (o.e === 1) { g.pose = 'accroupi'; if ((o.t -= dt) > 0) return; b.por = 1; refait(); o.e = 2; o.va = 0; return; }
    if (o.e === 2) { g.charge = 1; if (!va(b.vers[0] + .5, b.vers[1] + 3.3, .74, .7)) return; o.e = 3; o.t = 1.5; return; }
    Sim.tourne(g, angle(b.vers[0] - g.x, b.vers[1] - g.z), dt, 9); g.pose = 'toucher'; if ((o.t -= dt) > 0) return; pose(g, b); Vivre.finit(g, 5 + hasard() * 5); r(g).t = 6 + hasard() * 12; if (pr && !Camp.absent) annonce(g, g.vd);
  }
  /* quoi qu'il arrive (attaque, nuit, enregistrement), une Cabane ne reste jamais sur un dos */
  function veille() { for (const b of S.bat) if ((b.por || b.vers) && b.pour) { const g = de(b.pour), o = g && r(g).oc; if (!g || !g.vivant || !o || o.k !== 'demenage' || g.etat !== 'fait') { if (g && b.por) pose(g, b); else { delete b.vers; delete b.pq; delete b.por; } } } }
  /* on le chasse de chez lui : il va où il peut, loin d'eux */
  function force(g) { const b = toit(g); if (!b) return false; g.chz = S.jour; T().ch = S.jour; oublie(); const H = maisons().filter(h => h.k !== g.k), q = cherche(g, H, null, b); if (!q) return false; g.dj = -9; return part_(g, q, 'chasse', 2.4); }
  /* qui gêne ce clan ? Quelqu'un d'autre, plus faible, qui vit sur le terrain qu'il voudrait */
  function genant(c) { const o = T().c[c]; if (!o || S.jour - (T().ch || -9) < 3) return null; const L = maisons().filter(h => (de(h.k) || {}).clan === c), d = g => L.reduce((m, h) => Math.min(m, loin(h, toit(g))), loin(toit(g), o) + 2); return S.gens.filter(g => g.vivant && g.clan !== c && !estChef(g) && !g.blesse && toit(g) && g.grp !== 'elias' && S.jour - (g.chz || -9) > 6 && Clans.puis(g) < 24 && d(g) < 17).sort((a, b) => Clans.puis(a) - Clans.puis(b) + (d(a) - d(b)) * .5)[0] || null; }
  const chezMoi = () => (E => E && [E.x, E.z, 19.5])(chezE());
  /* « Viens habiter près de chez moi » : oui, non, ou « plein » s'il n'y a plus un carré de libre autour de chez Elias */
  function invitable(g) { const b = toit(g), E = chezE(); return !!(b && E && !b.por && !exile(g) && !nouveaux(g) && !g.blesse && loin(b, E) > 17 && !(g.voisin && S.jour - g.voisin < 3)); }
  function invite(k) { const g = de(k); if (!invitable(g)) return null; const D = car(g), s = g.conf - (g.clan && g.clan !== S.j.clan ? .16 : 0) - (estChef(g) ? .25 : 0) - D.seul * .12 + (g.sauv ? .1 : 0) + (h2(S.jour, S.gens.indexOf(g), 5) - .5) * .1; g.voisin = S.jour; if (s < .5) { g.voisin = 0; return false; } oublie(); const q = cherche(g, maisons().filter(h => h.k !== k), null, null, chezMoi()); if (!q) { g.voisin = 0; return 'plein'; } g.dj = -9; Camp.quitte(g); r(g).oc = null; part_(g, q, 'elias', 2); return true; }

  /* ---------- le terrain de chacun : qui pèse le plus ici ? ---------- */
  const PASG = 3, N0 = -17, NG = 35, poidsG = g => (.8 + Clans.puis(g) / 18) * (estChef(g) ? 1.15 : 1);
  function champs() { const F = {}, tot = {}; for (const c of clans()) { tot[c] = .86 + .5 * part(c); F[c] = []; for (const g of Clans.membres(c)) { const b = toit(g); if (b && !b.por) F[c].push([b.x, b.z, poidsG(g) * tot[c]]); } const f = feuDe(c); if (f) F[c].push([f.x, f.z, .9]); for (const t in S.clans.portes) if (S.clans.portes[t].c === c) { const b = Ville.bat(t); if (b) F[c].push([b.x, b.z, 1.7]); } } return F; }
  const pese = (L, x, z) => { let s = 0; for (const [a, b, w] of L) { const d = ((a - x) ** 2 + (b - z) ** 2) / 64; if (d < 7) s += w * Math.exp(-d); } return s; };
  /* positif : chez c. Le milieu du camp n'est à personne, sauf quand un clan le tient */
  function chez(F, c, x, z) { let m = .42; for (const q in F) if (q !== c) m = Math.max(m, 1.12 * pese(F[q], x, z)); let n = 0; if (T().dom !== c) n = 1.6 * liss(13, 8, Math.hypot(x, z)) + (S.feu ? 1.6 * liss(8, 4.5, Math.hypot(S.feu.x - x, S.feu.z - z)) : 0); const E = chezE(); if (E && c !== 'elias' && S.j.clan !== c) n += 1.4 * liss(8, 5, loin(E, { x, z })); if (z < -6) n += 1.6 * liss(6, 3.5, Math.abs(x)); return pese(F[c], x, z) - m - n; }
  /* le contour, par carrés de trois pas : ses sommets tombent toujours sur les mêmes lignes, un piquet ne saute donc pas quand un voisin bouge. Rend des boucles de points */
  function contour(F, c, P = PASG) {
    const n = Math.round(102 / P) + 1, o = -51, V = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) V[j * n + i] = !i || !j || i === n - 1 || j === n - 1 ? -1 : chez(F, c, o + i * P, o + j * P); const pt = (a, b) => { const t = V[a] / (V[a] - V[b]), xa = o + (a % n) * P, za = o + ((a / n) | 0) * P, xb = o + (b % n) * P, zb = o + ((b / n) | 0) * P; return [xa + (xb - xa) * t, za + (zb - za) * t]; }, N = new Map(), S1 = new Map();
    const rel = (a, b, d, e) => { const u = a < b ? a * 1e5 + b : b * 1e5 + a, v = d < e ? d * 1e5 + e : e * 1e5 + d; if (!S1.has(u)) S1.set(u, pt(a, b)); if (!S1.has(v)) S1.set(v, pt(d, e)); (N.get(u) || N.set(u, []).get(u)).push(v); (N.get(v) || N.set(v, []).get(v)).push(u); };
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, d = a + n, e = d + 1, k = (V[a] > 0 ? 1 : 0) | (V[b] > 0 ? 2 : 0) | (V[e] > 0 ? 4 : 0) | (V[d] > 0 ? 8 : 0); if (!k || k === 15) continue; if (k === 1 || k === 14) rel(a, b, a, d); else if (k === 2 || k === 13) rel(a, b, b, e); else if (k === 4 || k === 11) rel(b, e, d, e); else if (k === 8 || k === 7) rel(a, d, d, e); else if (k === 3 || k === 12) rel(a, d, b, e); else if (k === 6 || k === 9) rel(a, b, d, e); else if (k === 5) { rel(a, b, b, e); rel(a, d, d, e); } else { rel(a, b, a, d); rel(b, e, d, e); } }
    const vu = new Set(), B = []; for (const u of N.keys()) { if (vu.has(u)) continue; const l = []; let q = u, av = -1; while (q !== undefined && !vu.has(q)) { vu.add(q); l.push(S1.get(q)); const s = N.get(q).filter(v => v !== av && !vu.has(v)); av = q; q = s[0]; } if (l.length > 4) B.push(l); } return B;
  }
  /* des points réguliers le long d'un contour, à partir de l'un de ses sommets */
  const fil = (l, i0, s, pas) => { const R = [l[i0].slice()], N = l.length; let [x, z] = l[i0], i = i0, r_ = pas; for (let n = 0; n < N; n++) { i = (i + s + N) % N; const q = l[i]; let d = Math.hypot(q[0] - x, q[1] - z); while (d >= r_) { x += (q[0] - x) / d * r_; z += (q[1] - z) / d * r_; R.push([x, z]); d -= r_; r_ = pas; } r_ -= d; [x, z] = q; } return R; };
  /* des planches ? Les Loups vite, la Lance quand ça chauffe, la Ruche jamais. Une trêve les fait tomber */
  function mure(c) { if (Guerre.mure(c)) return true; if (c === 'ruche' || Clans.loi('treve')) return false; const o = T().c[c], k = o && o.mu ? .6 : 1, te = Clans.tension(); return c === 'loups' ? rancune(c) > 11 * k || te > 22 * k : c === 'lance' ? rancune(c) > 40 * k || te > 44 * k : te > 55 * k; }
  function trace() {
    const coins = Vivre.coins(), F = champs(), L = M.lieux.surface, t = T(), libre = (x, z, d) => L.dm(x, z) > 1 && !S.bat.some(b => { const [a, e] = Carte.EMPRISE[b.t]; return Math.abs(b.x - x) < a + d && Math.abs(b.z - z) < e + d || Math.abs(b.x - x) < 1.7 && z > b.z && z - b.z < e + 4.2; }) && feux().every(f => Math.hypot(f.x - x, f.z - z) > 4) && coins.every(q => Math.abs(q.x - x) > 2 + d || Math.abs(q.z - z) > 1.4 + d) && Math.hypot(x, z) > 5.5 && !(Math.abs(x) < 3 && z < 0);
    for (const c in t.c) {
      const o = t.c[c]; o.g = []; if (!F[c] || F[c].length < 2) { o.p = []; o.m = []; continue; }
      { /* le portique : à l'entrée, du côté de la stèle */ const d = Math.hypot(o.x, o.z), ux = -o.x / d, uz = -o.z / d; let q = chez(F, c, o.x, o.z) > .1 ? 0 : 99; while (q < d - 9 && chez(F, c, o.x + ux * q, o.z + uz * q) > 0) q += .5; let m = 1e9; /* on doit voir le passage, et y arriver tout droit : rien à trois pas devant, ni à trois pas derrière */ const passe = (x, z) => [3, 1.8, -1.8, -3].every(v => libre(x + ux * v, z + uz * v, .5)); if (q < d - 8) for (let w = -12; w <= 12; w += .75) for (let e = -2; e <= 3; e += .5) { const x = o.x + ux * (q + e) - uz * w, z = o.z + uz * (q + e) + ux * w, s = Math.abs(w) + Math.abs(e) + (passe(x, z) ? 0 : 40); if (s < m && Math.abs(chez(F, c, x, z)) < .5 && libre(x, z, 1.7) && [-1.4, 1.4].every(v => libre(x - uz * v, z + ux * v, .6))) { m = s; o.g = [+x.toFixed(2), +z.toFixed(2), +Math.atan2(ux, uz).toFixed(3)]; } } if (m >= 40) o.g = []; /* aucun passage clair : pas de portique */ }
    }
    /* devant et derrière un portique, à qui que ce soit, rien ne barre le chemin */
    const passage = (x, z, m) => { for (const c in t.c) { const g = t.c[c].g; if (!g || !g.length) continue; const ux = Math.sin(g[2]), uz = Math.cos(g[2]), dx = x - g[0], dz = z - g[1]; if (Math.abs(dx * uz - dz * ux) < m && Math.abs(dx * ux + dz * uz) < 5) return true; } return false; };
    for (const c in t.c) {
      const o = t.c[c]; if (!F[c] || F[c].length < 2) continue; const B = contour(F, c), P = [], W = [], mur = mure(c);
      if (mur) { /* la palissade part du portique, de chaque côté, et fait face aux autres ; une ouverture tous les quatre panneaux */
        const g0 = o.g.length ? o.g : [0, 0]; let l = null, i0 = 0, m = 1e9; for (const b of B) b.forEach(([x, z], i) => { const d = Math.hypot(x - g0[0], z - g0[1]); if (d < m) { m = d; l = b; i0 = i; } }); const face = (x, z, nx, nz) => { if ((-x * nx - z * nz) / (Math.hypot(x, z) || 1) > .1) return true; for (const q in F) if (q !== c && pese(F[q], x + nx * 6, z + nz * 6) > .16) return true; return false; };
        if (l) for (const s of [1, -1]) { const R = fil(l, i0, s, .59); let n = 0; for (let k = o.g.length ? 4 : 0; k + 4 < R.length / 2 && n < 12; k += 4) { if (n && n % 4 === 0) k += 3; const [x, z] = R[k], q = R[k + 4]; if (!q) break; const lg = Math.hypot(q[0] - x, q[1] - z), mx = (x + q[0]) / 2, mz = (z + q[1]) / 2; let nx = (q[1] - z) / lg, nz = -(q[0] - x) / lg; if (chez(F, c, mx + nx, mz + nz) > chez(F, c, mx - nx, mz - nz)) { nx = -nx; nz = -nz; } if (lg < 2 || passage(mx, mz, 2.45) || !face(mx, mz, nx, nz) || !libre(mx, mz, 1.4) || !libre(x, z, .9) || !libre(q[0], q[1], .9)) continue; W.push(+mx.toFixed(2), +mz.toFixed(2), +Math.atan2(nx, nz).toFixed(3), +lg.toFixed(2)); n++; } } }
      for (const l of B) for (const [x, z] of l) { if (!libre(x, z, .7) || passage(x, z, 1.2) || o.g.length && Math.hypot(o.g[0] - x, o.g[1] - z) < 2.4) continue; let pris = false; for (let i = 0; i < W.length; i += 4) if (Math.hypot(W[i] - x, W[i + 1] - z) < 1.7) { pris = true; break; } if (!pris) P.push(+x.toFixed(2), +z.toFixed(2)); }
      o.p = P; o.m = W; o.mu = o.mu || 0; const ch = Clans.chef(c) || Clans.membres(c)[0]; if (mur && !o.mu && W.length) { o.mu = 1; if (ch) Camp.note('palis', ch.k, c); dit('palis', { c, x: W[0], z: W[1] }); } else if (!mur && o.mu) { o.mu = 0; if (ch) Camp.note('palisF', ch.k, c); }
    } ver++;
  }
  /* tout le monde doit pouvoir passer : ce qui enferme quelqu'un est retiré */
  function ouvre() { const t = T(); for (let n = 0; n < 4; n++) { if (!Object.values(t.c).some(o => o.m && o.m.length)) return; Carte.batis(M.lieux.surface, S.bat); const D = S.bat.filter(b => !b.por).map(b => [b.x, b.z + Carte.EMPRISE[b.t][1] + 1.1]).concat(feux().map(f => [f.x + 3.2, f.z]), [[0, -22]]).filter(([x, z]) => !Camp.chemin('surface', 0, 3, x, z)); if (!D.length) return; for (const c in t.c) { const W = t.c[c].m || [], G = []; for (let i = 0; i < W.length; i += 4) if (n < 3 && D.every(([x, z]) => Math.hypot(W[i] - x, W[i + 1] - z) > 7 + n * 5)) G.push(W[i], W[i + 1], W[i + 2], W[i + 3]); t.c[c].m = G; } } }
  /* ce que tout cela ajoute aux obstacles (lu par Carte.batis) */
  function obstacles() { const L = []; if (typeof S === 'undefined' || !S || !S.terr) return L; for (const f of S.feux || []) for (const [x, z, hx, hz] of Carte.PLANS.feu.m) L.push({ x: f.x + x, z: f.z + z, hx, hz }); for (const c in S.terr.c) { const o = S.terr.c[c], g = o.g || [], W = o.m || []; if (g.length) for (const s of [-1.38, 1.38]) L.push({ x: g[0] + Math.cos(g[2]) * s, z: g[1] - Math.sin(g[2]) * s, r: .17 }); for (let i = 0; i < W.length; i += 4) L.push({ x: W[i], z: W[i + 1], hx: W[i + 3] / 2, hz: .11, a: W[i + 2] }); } return L; }
  let ver = 0;

  /* ---------- un feu par clan : quand ils sont assez nombreux à vivre autour ---------- */
  function foyers() {
    const t = T(); S.feux = (S.feux || []).filter(f => { const o = t.c[f.c]; if (o) o.fe = 1; if (o && loin(o, f) < 1) return true; const ch = f.c && Clans.on() && S.clans.L[f.c] && (Clans.chef(f.c) || Clans.membres(f.c)[0]); if (ch && !o) Camp.note('feuM', ch.k, f.c); return false; }); for (const g of S.gens) if (g.tient && g.tient.k === 'siege' && !feux().some(f => loin(f, g) < 3)) Camp.quitte(g);
  }
  const voudraitFeu = () => { for (const c in T().c) if (!feuDe(c)) { const o = T().c[c]; if (S.gens.filter(g => g.vivant && g.clan === c && toit(g) && loin(toit(g), o) < 16).length > 2 || (c === 'elias' || o.fe || S.bat.some(b => b.t === 'halle' && b.c === c)) && Clans.membres(c).length > 2) return c; } return ''; };   /* un clan qui a déjà eu son feu, ou qui a sa Halle, le rallume même éparpillé (2.5.1) */
  function allume(c) { const o = T().c[c]; if (!o || feuDe(c)) return; if (!libreFeu(o.x, o.z, maisons(), c)) return; (S.feux = S.feux || []).push({ t: 'feu', niv: 1, c, x: o.x, z: o.z, j: S.jour }); refait(); ver++; const g = Clans.chef(c) || Clans.membres(c)[0]; if (g) Camp.note('feuC', g.k, c); dit('feuC', { c, x: o.x, z: o.z, n: feux().length }); }

  /* ---------- la nuit : on compte les forces, on imagine demain ---------- */
  function nuit() {
    if (!S.gens.length) return; const t = T(); veille(); if (S.arr && S.jour === S.arr + 3 || S.vague && S.jour === S.vague + 1) t.elan = Math.max(t.elan, S.jour + 2); const d = domine(); if (d !== t.dom) { const a = t.dom; t.dom = d; if (d) { const g = Clans.chef(d) || Clans.membres(d)[0]; if (g) Camp.note('centre', g.k, d); dit('domine', { c: d }); } else if (a && S.clans.L[a]) dit('domineF', { c: a }); }
    /* on vit à côté : on se connaît mieux */ const H = maisons(); for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) if (loin(H[i], H[j]) < 9) { const a = de(H[i].k), b = de(H[j].k); if (a && b) Camp.lie(a, b, a.clan && b.clan && a.clan !== b.clan ? .005 : .01); }
    oublie(); coeurs(); foyers(); for (const g of S.gens) if (g.vivant && !toit(g)) nue(g); prevoit(); trace(); ouvre(); Carte.batis(M.lieux.surface, S.bat); dit('campBouge');
  }
  /* sans toit : il traîne près de qui l'héberge, ou près des siens */
  function nue(g) { if (exile(g)) return; const b = Camp.abri(g), o = b || g.clan && T().c[g.clan] || null; if (!o) return; const L = M.lieux.surface, n = S.gens.indexOf(g); for (let i = 0; i < 12; i++) { const a = n * 1.9 + i * .55, q = 3.6 + i * .3, x = o.x + Math.sin(a) * q, z = o.z + 3.2 + Math.cos(a) * q * .6; if (L.d(x, z) > .7) { g.hx = +x.toFixed(2); g.hz = +z.toFixed(2); return; } } }

  /* ---------- le jour : ceux qui partent ce matin, puis les autres, un à un ---------- */
  let att = 5, sale = 0; const pret = g => g && g.vivant && g.lieu === 'surface' && !g.dort && !g.blesse && !(g.terre > 0) && g.grp !== 'elias' && !g.dm && !Clans.victimes().some(h => r(h).oc.q === g.k) && (g.etat === 'camp' || g.etat === 'fait' && !(r(g).oc && (['duel', 'soin', 'demenage'].includes(r(g).oc.k) || Clans.OC.has(r(g).oc.k))) || g.etat === 'place' && g.tient && ['siege', 'banc', 'coin'].includes(g.tient.k));
  const compte = () => { const t = T(); if (t.j !== S.jour) { t.j = S.jour; t.n = 0; } return t.n; };
  function suivant(attente) { while (plan.length && compte() < parJour()) { const i = plan.findIndex(p => pret(de(p.k))); if (i < 0) return false; const [p] = plan.splice(i, 1), g = de(p.k); if (!part_(g, p, '', attente)) continue; T().n++; return true; } return false; }
  /* au moment du conseil du matin, avant que les groupes se forment */
  function matin() { if (!T() || S.h > .3) return; if (clans().length && !Object.keys(T().c).length) { T().elan = Math.max(T().elan, S.jour + 2); oublie(); coeurs(); prevoit(); } for (let i = 0; i < (T().elan >= S.jour ? 3 : 1); i++) if (!suivant(2 + i * 6 + hasard() * 3)) break; att = 9; }
  function pas(dt) {
    if (!S.gens.length || !T()) return; veille(); if ((att -= dt) > 0) return; att = 4; if (M.cons || S.mo.some(m => m.surf)) return; if (S.h > .03 && S.h < .55 && plan.length && suivant(3 + hasard() * 3)) { att = T().elan >= S.jour ? 11 : 26; sale = 1; return; }
    if (sale && !S.bat.some(b => b.por || b.vers) && Clans.on()) { sale = 0; trace(); ouvre(); refait(); } if (S.h > .6 && S.h < .95 && Clans.on() && T().fj !== S.jour) { const c = voudraitFeu(); if (c) { T().fj = S.jour; allume(c); trace(); ouvre(); refait(); } }
  }
  /* on vient de bâtir ou de déplacer quelque chose : les bornes s'écartent */
  function apres() { if (!S.gens.length || !T()) return; oublie(); if (Clans.on()) { trace(); ouvre(); Carte.batis(M.lieux.surface, S.bat); } }
  /* une trêve : les planches tombent tout de suite */
  function paix() { let n = 0; for (const c in (T() || { c: {} }).c) if (T().c[c].mu) { T().c[c].m = []; T().c[c].mu = 0; n++; const g = Clans.chef(c) || Clans.membres(c)[0]; if (g) Camp.note('palisF', g.k, c); } if (n) { ver++; refait(); } }

  /* ---------- reprise : une partie d'avant la 1.8 découvre un sol plus grand ---------- */
  /* avant toute chose, même avant de dresser les murs : ne garder que ce qui tient debout. Vrai si la partie n'avait pas encore de territoire */
  function nettoie() {
    const nb = Number.isFinite, ob = x => x && typeof x === 'object' && !Array.isArray(x) ? x : null, neuf = !ob(S.terr), t = S.terr = ob(S.terr) || { elan: S.gens.length ? S.jour + 3 : 0, j: 0, n: 0, dom: '', c: {} }; for (const k of ['elan', 'j', 'n']) if (!nb(t[k])) t[k] = 0; if (t.ch !== undefined && !nb(t.ch)) delete t.ch; if (!CLANS[t.dom]) t.dom = ''; t.c = ob(t.c) || {}; const nums = (L, p) => Array.isArray(L) && L.length % p === 0 && L.length < 400 && L.every(nb) ? L : [];
    for (const c in t.c) { const o = t.c[c]; if (!CLANS[c] || !ob(o) || !nb(o.x) || !nb(o.z)) { delete t.c[c]; continue; } o.mu = o.mu ? 1 : 0; o.p = nums(o.p, 2); o.m = nums(o.m, 4); o.g = nums(o.g, 3).slice(0, 3); } S.feux = (Array.isArray(S.feux) ? S.feux : []).filter(f => ob(f) && CLANS[f.c] && nb(f.x) && nb(f.z)).slice(0, 4).map(f => ({ t: 'feu', niv: 1, c: f.c, x: f.x, z: f.z, j: nb(f.j) ? f.j : S.jour })); for (const b of S.bat) { delete b.por; delete b.vers; delete b.pq; } return neuf;
  }
  let neuve = false; const avant = () => { neuve = nettoie(); };
  function reprend() {
    const nb = Number.isFinite, neuf = nettoie() || neuve, t = S.terr; neuve = false; plan = []; att = 5; sale = 0; ver++; oublie(); sent = null;
    for (const g of S.gens) { if (g.voisin !== undefined && !nb(g.voisin)) g.voisin = 0; if (g.dj !== undefined && !nb(g.dj)) g.dj = -9; if (g.chz !== undefined && !nb(g.chz)) g.chz = 0; } if (!S.gens.length) return; if (neuf) { coeurs(); trace(); ouvre(); t.brume = 1; } prevoit(); Carte.batis(M.lieux.surface, S.bat);
  }

  /* ---------- les sentiers : à force d'aller voir les mêmes, ils ont tracé des chemins. Calculés peu à peu, seulement pour être vus ---------- */
  const PS = .5, SX = -70, SZ = -56, SW = 281, SH = 253; let sent = null;
  /* qui va chez qui : [x, z, x, z, force, de, vers] */
  function liens() {
    const L = [], st = [0, 2.6], E = chezE(), porte = b => [b.x, b.z + (b.t === 'cabane' ? 2.9 : Carte.PLANS[b.t].b + 1.1)]; L.push([0, 2.6, 0, -22, 1, 'stele', 'gouffre']); if (S.feu) L.push([...st, S.feu.x, S.feu.z - 3.4, .8, 'stele', 'feu']); for (const b of S.bat) if (!b.por && b.t !== 'cabane') L.push([...porte(b), ...st, b === E ? .85 : .6, b.t, 'stele']); if (E && E.t === 'cabane') L.push([...porte(E), ...st, .8, 'elias', 'stele']);
    for (const g of S.gens) { const b = toit(g); if (!g.vivant || !b || b.por) continue; const p = porte(b); L.push([...p, ...st, .34, g.k, 'stele']); const f = g.clan && feuDe(g.clan); if (f) L.push([...p, f.x + (b.x > f.x ? 3.2 : -3.2), f.z + .6, .6, g.k, 'feu_' + g.clan]); if (E && g.conf > .72) L.push([...p, ...porte(E), g.conf - .3, g.k, 'elias']); for (const t in CHER[g.k]) { const l = CHER[g.k][t] > .3 && Ville.bat(t); if (l && t !== 'feu') L.push([...p, ...porte(l), .42, g.k, t]); }
      const A = S.gens.filter(h => h !== g && h.vivant && h.k > g.k && toit(h) && !toit(h).por && Math.min(lien(g, h.k), lien(h, g.k)) > .52).sort((a, c) => lien(g, c.k) - lien(g, a.k)).slice(0, 4); for (const h of A) L.push([...p, ...porte(toit(h)), .2 + (lien(g, h.k) - .5) * 1.2, g.k, h.k]); }
    return L.sort((a, b) => b[4] - a[4]);
  }
  /* quelques chemins par image ; rend vrai quand le sol a changé */
  function sentiers(max = 2) {
    const L = M.lieux.surface, cle = ver + '_' + L.ver + '_' + S.jour; if (!sent) sent = { d: new Float32Array(SW * SH), n: null, L: null, i: 0, cle: '' }; if (sent.cle !== cle && !S.bat.some(b => b.por)) { sent.cle = cle; sent.L = liens(); sent.i = 0; sent.n = new Float32Array(SW * SH); const N = Camp.nav('surface'); sent.us = new Float32Array(N.w * N.h); } if (!sent.L) return false;
    for (let q = 0; q < max && sent.i < sent.L.length; q++) { const [x0, z0, x1, z1, w] = sent.L[sent.i++], P = Camp.chemin('surface', x0, z0, x1, z1, 9000, sent.us); if (P) use([[x0, z0], ...P], w); } if (sent.i < sent.L.length) return false; sent.d = sent.n; sent.L = null; return true;
  }
  /* le passage de quelqu'un, arrondi, creuse un peu le sol ; et rend ce chemin plus tentant pour le suivant */
  function use(P, w) {
    const N = Camp.nav('surface'); for (let n = 0; n < 2; n++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; Q.push([a * .75 + c * .25, b * .75 + d * .25], [a * .25 + c * .75, b * .25 + d * .75]); } Q.push(P[P.length - 1]); P = Q; } const R = new Map(); let av = -1;
    for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], l = Math.hypot(c - a, d - b), m = Math.max(1, Math.ceil(l / .3)); for (let k = 0; k < m; k++) { const x = a + (c - a) * k / m, z = b + (d - b) * k / m, u = Math.round((x - SX) / PS), v = Math.round((z - SZ) / PS); for (let i2 = -2; i2 < 3; i2++) for (let j2 = -2; j2 < 3; j2++) { const X = u + i2, Z = v + j2; if (X < 0 || Z < 0 || X >= SW || Z >= SH) continue; const e = Math.hypot(SX + X * PS - x, SZ + Z * PS - z), f = liss(.98, .12, e), q = Z * SW + X; if (f > (R.get(q) || 0)) R.set(q, f); } const s = Math.round((x - N.x0) / .75) + Math.round((z - N.z0) / .75) * N.w; if (s !== av && s >= 0 && s < sent.us.length) { av = s; sent.us[s] = Math.min(1, sent.us[s] + w * .5); } } } for (const [q, f] of R) sent.n[q] = 1 - (1 - sent.n[q]) * (1 - f * w * .55);
  }

  /* ---------- pour l'affichage ---------- */
  const ici = p => { if (!Clans.on() || S.lieu !== 'surface') return ''; const F = champs(); let b = '', m = 0; for (const c in F) { const v = chez(F, c, p.x, p.z); if (v > m) { m = v; b = c; } } return b; }, NOM = { lance: 'Le quartier de la Lance', ruche: 'Le quartier de la Ruche', loups: 'Chez les Loups', elias: 'Autour de chez vous', get ami() { return 'Chez ' + CLANS.ami.q; } };
  const bat = t => Clans.bat(t), OU = { gouffre: 'près du gouffre', bord: 'face à l’horizon', calme: 'à l’écart du bruit', stele: 'tout près de la stèle', feu: 'près du feu', centre: 'au cœur du camp', large: 'un peu à l’écart' };
  const pres_ = t => 'près ' + bat(t).replace(/^l’/, 'de l’').replace(/^la /, 'de la ').replace(/^le /, 'du ');
  /* « près de Maya, et de l'Infirmerie » : les deux premières raisons */
  function dit_(g) { const b = toit(g); if (!b) { const h = Camp.abri(g); return h && h.pour ? 'Dort chez ' + DIX[h.pour].n : 'N’a pas encore de toit'; } if (g.vd === 'chasse' && S.jour - (g.dj || 0) < 9) return 'Là où on l’a laissé' + (DIX[g.k].f ? 'e' : '') + ' s’installer'; if (g.dj === undefined && b.j < (S.arr || 11) + 3 && !DIX[g.k].v) return 'Là où vous l’aviez mis' + (DIX[g.k].f ? 'e' : '') + ', le premier jour'; const L = raisons(g, b.x, b.z).filter(([k, v]) => v > .09 && (DIX[k] || CLANS[k] || POURQUOI.includes(k))), A = L.filter(q => DIX[q[0]]).slice(0, 2).map(q => DIX[q[0]].n), M1 = [], o = L.filter(q => !DIX[q[0]] && q[0] !== 'centre' && q[0] !== 'large'); if (o.some(q => q[0] === 'elias')) M1.push('près de chez vous'); if (A.length) M1.push('près ' + A.map(n => (/^[AEIOUÉ]/.test(n) ? 'd’' : 'de ') + n).join(' et ')); const c = o.find(q => CLANS[q[0]] && q[0] !== 'elias'); if (c) M1.push('parmi les siens'); const l = o.find(q => !CLANS[q[0]]); if (l && M1.length < 3) M1.push(OU[l[0]] || pres_(l[0])); if (!M1.length) M1.push(L[0] ? OU[L[0][0]] || OU.large : OU.large); const t = M1.slice(0, 2).join(', '); return t.charAt(0).toUpperCase() + t.slice(1); }
  /* de qui il se tient loin */
  const evite = g => S.gens.filter(h => h !== g && h.vivant && lien(g, h.k) < .16).map(h => h.k).concat(g.peur > .15 && g.clan !== 'loups' && Clans.on() ? Clans.membres('loups').map(h => h.k) : []).filter((k, i, L) => L.indexOf(k) === i);
  /* à quel feu s'asseoir ? Celui du milieu, ou celui des siens ; plus le camp est tendu, moins on se mélange */
  const gout = (g, f) => { const d = -Math.hypot(f.x - g.x, f.z - g.z) / 70, te = Clans.on() ? Clans.tension() / 100 : 0; return !f.c ? d + (g.clan && feuDe(g.clan) ? -.3 * te : .15) : f.c === g.clan ? d + .3 + te : d - .55 - te * 1.6; };
  const vers = a => a === 'elias' ? 'près de chez vous' : DIX[a] ? 'près ' + Camp.d_(a) : CLANS[a] ? 'parmi les siens' : OU[a] || (BATIMENTS[a] ? pres_(a) : 'ailleurs');
  /* ce qu'on s'en raconte (lu par Vivre.sujet) */
  function sujets(a, b, L, D) { const E = QUARTIER_MOTS.dit, vu = new Set(); for (let i = S.nouv.length - 1; i >= 0 && S.nouv[i][0] >= S.jour - 1; i--) { const [j, , c, X] = S.nouv[i]; if (!E[c] || vu.has(c) || X === a.k || X === b.k) continue; const cle = 't' + j + c.slice(0, 4) + X + a.k.slice(0, 3); if (D[cle] || (D['T' + j + c + X] || 0) > 1) continue; vu.add(c); const x = de(X); if (!x) continue; L.push([c === 'demenage' ? 1.7 : 2.6, () => { D[cle] = S.jour; D['T' + j + c + X] = (D['T' + j + c + X] || 0) + 1; return un(E[c]).map((t, n) => [n ? b.k : a.k, Vivre.accord(t.replace('{deX}', (/^[AEIOUÉ]/.test(DIX[X].n) ? 'd’' : 'de ') + DIX[X].n), x)]); }]); } }
  return { gout, vers, CHER, PHARE, chezE, feux, feuDe, toit, place, cherche, maisons, raisons, raison, coeurs, prevoit, part_, fait, veille, force, genant, invitable, invite, champs, chez, contour, trace, ouvre, obstacles, foyers, voudraitFeu, allume, nuit, matin, pas, paix, reprend, avant, apres, liens, sentiers, ici, NOM, dit: dit_, evite, sujets, domine, part, nouveaux, mure, refait, annonce, exile, get plan() { return plan; }, get ver() { return ver; }, get usure() { return sent && sent.d; }, SOL: { PS, SX, SZ, SW, SH } };
})();
