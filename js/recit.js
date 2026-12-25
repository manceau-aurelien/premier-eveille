'use strict';
/* PREMIER ÉVEILLÉ — le récit : ce qu'Elias pense, au moment où ça arrive. Phrases tirées ou inspirées du roman de l'auteur, « Le donjon ».
   Chaque passage ne se dit qu'une fois. [clé, condition, phrases]. Une phrase = texte, ou [qui parle, texte]. */
const Recit = (() => {
  const T = {
    reveil: ['Le froid fut la première chose que je ressentis.', 'Pas de soleil. Une voûte grise, et une lumière qui ne chauffait rien.', 'Une tunique. Pas d’arme. Pas d’eau. Pas de souvenirs.'],
    batiment: ['Deux choses seulement existaient dans ce monde mort : un gouffre, et ce bâtiment.'],
    apresModule: ['Cent Essences. En dix jours.', 'Je regardai mes mains nues. C’était tout ce que j’avais.'],
    descente: ['Il n’y avait pas de torches. Pourtant je voyais : une lueur laiteuse battait dans les veines de la pierre.'],
    premierSlime: ['Un bruit de succion mouillée. Une masse translucide, de la taille d’un gros chien.', 'Au cœur de la gelée, un noyau. C’était son point faible, la logique le dictait.'],
    acide: ['L’acide me rongeait les phalanges. Mais je refusais d’abandonner.'],
    premierKill: ['Une Essence.', 'Mon bras tremblait d’avoir éliminé la créature la plus faible de ce gouffre.', 'Continuer à mains nues n’était pas du courage. Il me fallait un outil. N’importe quoi.'],
    stalagmite: ['La pierre était lourde, atrocement mal équilibrée. Ce serait mon marteau.'],
    force: ['Une décharge de chaleur. Mon corps venait de comprendre le mouvement.'], robustesse: ['Ma chair se densifia. La douleur n’était plus qu’une information.'], agilite: ['Une décharge froide parcourut mes nerfs. Mon temps de réaction venait de s’ajuster.'], dexterite: ['Mon poignet venait d’assimiler le poids de l’objet, l’angle, la distance.'],
    premierRat: ['Deux points d’un rouge écarlate venaient de s’allumer dans les ténèbres.'],
    ratTue: ['Cinq Essences. D’un coup.'],
    dix: ['Dix Essences. Le prix exact de la Cabane.', 'Remonter. Vite, avant d’en croiser un autre.'],
    cabane: ['Mille Essences pour un seul bâtiment… J’avais failli mourir pour dix.', 'Mais c’était un abri. Le premier de ce monde.'],
    vide: ['Il y avait de quoi me soigner. De quoi m’armer. Et mon compte affichait zéro.'],
    faim: ['La faim me réveilla comme un coup de poing dans l’estomac.', 'Mes bras tremblaient. La Force et l’Agilité que j’avais gagnées semblaient divisées par deux.'],
    repas: ['La crampe se relâcha. Mes muscles retrouvèrent leur souplesse.'],
    poignard: ['Il ne pesait presque rien. Ce n’était plus la Force qui comptait : c’était l’Agilité et la Dextérité.'],
    trois: ['La règle des trois. Un rat, une cible. Deux, un duel. Trois paires d’yeux : je recule.'],
    dome: ['Le sol tapissé de Slimes. Et ce bruit de succion, qui ne venait pas seulement du sol…'], plafond: ['Le plafond !'],
    cycle: ['Ils étaient tous revenus. Le donjon respirait : une journée, un souffle.'],
    zone2: ['L’air devint sec. La roche, noire et coupante comme du silex.', 'Au-delà de cette ligne, les rats ne chassaient plus seuls.'], clic: ['Un cliquetis lourd, régulier. Comme des pierres qu’on entrechoque.'], scarabee: ['De la taille d’un petit poney. Une carapace d’obsidienne.', 'Frapper au-dessus ne servait à rien. Il me fallait son ventre.'], scarabeeTue: ['Cinquante Essences. La bête entière s’évapora.'], zone3: ['Des cristaux. Et le silence de tout ce qui se cache.'],
    niveau: ['Mes appuis plus solides, ma vision presque douloureuse. La barrière venait de céder.', 'Et au fond de mon crâne, un interrupteur que je n’avais jamais eu.'],
    quotaPlein: ['La jauge s’illumina. J’avais sauvé ma peau.', 'Demain ou après-demain, ce monde ne serait plus à moi seul.'],
    nuit: ['La lumière baissait. Le corps aussi.'], soir: ['Il fallait dormir. Ce monde ne pardonnait pas la fatigue.'], echec: ['La jauge était vide. Le monde envoya sa réponse.'],
    voile2: ['Derrière ce voile, l’étage suivant. Personne ne l’avait encore franchi.', 'Pas aujourd’hui. Pas seul.'],
    dixArrives: [['', 'Dix éclairs déchirèrent la brume.'], ['Marcus', 'Personne ne bouge ! On se regroupe. Toi, là-bas… Qui es-tu ?'], ['Elias', 'Je m’appelle Elias. Dans dix jours, ce monde nous demandera mille Essences.'], ['Elias', 'Je ne me battrai pas à votre place. Mais je peux vous donner un toit, et une lame.']],
    chacun: ['Je m’attendais à devoir les guider. Chacun avait déjà choisi sa façon de survivre.', 'Je n’étais plus seul à écrire cette histoire.'],
    auberge: ['Douze places. Nous étions onze. Le Module savait compter.'], tablee: ['Je m’assis. Depuis combien de jours n’avais-je pas mangé assis ?'], infirmerie: ['Un air filtré, presque stérile. Trois lits, et une lumière verte qui ne brûlait pas.'], halo: ['Sous le halo, la douleur devenait lointaine. Il suffisait de ne pas bouger.'], maison: ['Un étage. Un vrai lit. Une porte qui ne servait qu’à moi. Un luxe, et j’en avais un peu honte.'], bain: ['De l’eau chaude. J’avais oublié que cela existait.'], revele: ['Une ligne nouvelle venait d’apparaître. Le Module ne montrait que ce qu’on avait mérité de voir.'], armurerie: ['Des lames sans une tache de rouille. Du cuir. Du fer. Nous n’étions plus des proies en haillons.'], entrainement: ['Un endroit où l’on pouvait échouer sans en mourir. Certains en avaient plus besoin que moi.'], salle: ['Frapper du bois. Recommencer. Le corps ne faisait pas la différence.'], enseigner: ['Je ne pouvais pas me battre à leur place. Mais je pouvais leur montrer où poser les pieds.'], forge: ['Le métal chantait. Je comprenais enfin ce que je tenais dans la main.'], ranime: ['Le Module avait pris son prix. Et quelqu’un respirait de nouveau.'], retour: ['Je me souvenais de la fin. Elle avait seulement été annulée.'],
    ordre: ['Je n’avais jamais donné d’ordre à personne. Trois mots suffiraient.'], ordreNon: ['Ce n’étaient pas des soldats. Ils avaient le droit de dire non.'], ordreFait: ['Je l’avais dit, et quelqu’un l’avait fait. C’était presque effrayant.'],
    feu: ['Un feu. Personne ne l’avait demandé au Module.', 'Je m’assis. Ils continuèrent de parler, comme si j’avais toujours été là.'], croise: ['Je n’étais plus le seul à faire du bruit, en bas.'], croiseMal: ['Ils ne tiendraient pas longtemps. Je pouvais passer mon chemin. Je pouvais aussi ne pas le faire.'], tend: ['Dix jours plus tôt, personne n’était là pour voir que je saignais.'], confie: ['On ne m’avait jamais demandé ce que je pensais. Seulement ce que je savais faire.'], destin: ['Je l’avais vu arriver, ce premier matin. Ce n’était plus tout à fait la même personne.'],
    demande: ['On venait me demander mon avis. C’était nouveau.'], chute: ['Un cri, plus loin. Quelqu’un venait de tomber.'], secours: ['Une main tendue, une autre qui la serre. Le Module n’afficha aucun gain.'], desert: ['Des couloirs déserts. Quelqu’un était passé avant moi.'],
  };
  let file = [], cours = null, reste = 0, coupe = 0;
  const vu = k => S.vus[k]; function joue(k, force) { if (!T[k] || (S.vus[k] && !force)) return false; S.vus[k] = 1; T[k].forEach((l, i) => file.push({ n: performance.now() + i * 4200, k: k + i, q: Array.isArray(l) ? l[0] : 'Elias', t: Array.isArray(l) ? l[1] : l, pense: !Array.isArray(l) })); return true; }
  function maj(dt) { if (cours) { reste -= dt; if (reste <= 0) { cours = null; UI.phrase(null); coupe = .35; } return; } coupe -= dt; while (file.length && performance.now() - file[0].n > 6500 && !/^(dixA|reveil|apresM)/.test(file[0].k)) file.shift(); if (coupe > 0 || !file.length) return; cours = file.shift(); const d = Son.dis(cours.k); reste = Math.max(d ? d + .45 : 0, 1.5 + cours.t.length * .05); UI.phrase(cours); }
  const passe = () => { if (cours) { reste = 0; Son.tais(); return true; } return false; }, vide = () => { file = []; cours = null; UI.phrase(null); Son.tais(); };
  /* réagit aux événements du monde */
  function entend(e) {
    const j = S.j; if (e.perso) return; switch (e.t) {
      case 'point': if (S.j.pts.f + S.j.pts.a + S.j.pts.r + S.j.pts.d < 8) joue({ f: 'force', a: 'agilite', r: 'robustesse', d: 'dexterite' }[e.s]); break;
      case 'tue': if (S.tue.slime === 1 && e.mt === 'slime') joue('premierKill'); if (e.mt === 'rat') joue('ratTue'); if (e.mt === 'scarabee') joue('scarabeeTue'); break;
      case 'coup': if (e.mt === 'slime' && e.k === 'mains' && j.eff.f > 5 && !S.tue.slime) joue('acide'); break;
      case 'yeux': joue('premierRat'); break; case 'arme_en_main': if (e.k === 'stalagmite') joue('stalagmite'); break; case 'achat': if (e.k === 'poignard_r') joue('poignard'); break;
      case 'bati': if (e.b.t === 'cabane' && !e.niv) joue('cabane'); break; case 'faim': joue('faim'); break; case 'repas': joue('repas'); break; case 'niveau': if (e.n === 1) joue('niveau'); break; case 'plafond': joue('plafond'); break;
      case 'zone': joue(e.z === 2 ? 'zone2' : e.z === 3 ? 'zone3' : 'descente'); break; case 'clic': joue('clic'); break; case 'scarabee': joue('scarabee'); break; case 'verse': if (e.ou === 'quota' && e.plein && S.cycle === 1) joue('quotaPlein'); break; case 'nuit': joue('soir'); break; case 'voile2': joue('voile2'); break; case 'quota': if (!e.ok) joue('echec'); break; case 'arrivee': joue('dixArrives'); break;
    }
  }
  function veille() { const j = S.j, L = Carte.LIEUX; if (S.lieu === 'donjon') { if (j.ess >= 10 && !S.bat.length) joue('dix'); if (Math.hypot(j.x - L.dome.x, j.z - L.dome.z) < L.dome.r + .5) joue('dome'); if (!vu('premierSlime') && S.mo.some(m => m.t === 'slime' && dist(m, j) < 6.5)) joue('premierSlime'); if (S.jour > 1 && S.tue.slime > 10 && j.z > -24) joue('cycle'); if (!vu('desert') && S.gens.length && j.z < -26 && j.z > -70 && S.gens.reduce((a, g) => a + g.tue.slime, 0) > 25 && !S.mo.some(m => Math.abs(m.x - j.x) < 15 && Math.abs(m.z - j.z) < 15)) joue('desert'); if (!vu('trois') && S.tue.rat > 1) { let n = 0; for (const m of S.mo) if (m.t === 'rat' && m.et !== 'calme' && dist(m, j) < 12) n++; if (n > 2) joue('trois'); } } else if (vu('reveil') && Math.hypot(j.x, j.z) < 9) joue('batiment'); }
  /* le prochain pas, en une ligne */
  function but() {
    const j = S.j, d = S.lieu === 'donjon', k = Touches.nom, te = S.gens.find(g => g.terre > 0 && g.lieu === 'donjon' && g.vivant), dm = S.gens.find(g => g.etat === 'demande' && g.lieu === S.lieu); if (te && (d ? Math.hypot(te.x - j.x, te.z - j.z) < 60 : S.nouv.some(e => e[2] === 'alerte' && e[4] === te.k && e[0] === S.jour))) return [`Relever ${DIX[te.k].n}`, `${Camp.ou(te).replace(/^./, c => c.toUpperCase())} · ${Math.ceil(te.terre)} secondes`]; if (dm && !d) return [`${DIX[dm.k].n} voudrait vous parler`, `Allez à sa rencontre, puis ${k('act')}`]; if (!S.vus.module) return ['Toucher la stèle noire', `Approchez-vous, puis ${k('act')}`]; if (S.tue.slime < 1) return d ? ['Tuer un Slime à mains nues', `Visez le noyau avec la souris · ${k('att')}`] : ['Descendre dans le gouffre', 'Au nord, sous l’arche de roche'];
    if (!S.bat.length) { if (j.ess >= 10) return d ? ['Remonter à la surface', 'Le voile, au sud de la première grotte'] : ['Invoquer la Cabane de l’Aventurier', 'Au Module Central']; if (d && !j.armes.includes('stalagmite')) return ['Trouver de quoi frapper', 'Une colonne s’est effondrée dans la première grotte']; return [`Réunir 10 Essences · ${j.ess} / 10`, 'Slime 1 · Rat des Cryptes 5']; }
    if (S.mo.some(m => m.surf)) return ['Défendre le camp', 'Dix monstres sont à la surface']; if (j.faim) return j.ess ? ['Manger', (Ville.niv('auberge') ? 'À l’Auberge, ou sur la table d’une Cabane' : 'Sur la table de la Cabane') + ' · 1 Essence'] : ['Trouver 1 Essence pour manger', 'La faim divise la Force et l’Agilité par deux']; if (S.h > 1) return ['Dormir', 'La paillasse de la Cabane'];
    if (!j.armes.some(a => ARMES[a].prix) && S.cycle === 1) return ['S’armer', 'Poignard rouillé, 5 Essences, à la Cabane']; const q = S.quota; if (q.verse < q.requis) { const r = q.fin - S.jour + 1; return [`Ultimatum du Monde · ${q.verse} / ${q.requis}`, `${r} jour${r > 1 ? 's' : ''} pour verser l’Essence au Module`]; } if (j.niv < 1) return ['Atteindre le Niveau 1', `${Sim.pointsTot()} points sur 10`];
    if (S.gens.some(g => g.vivant && g.ess < 1 && g.faim)) return ['Certains n’ont plus de quoi manger', 'Un repas coûte 1 Essence : parlez-leur']; return ['Tenir jusqu’au jour ' + (q.fin + 1), S.prof < 3 ? 'Le Dédale, puis les Profondeurs, vous attendent' : 'Le voile du deuxième étage est au fond'];
  }
  return { T, joue, maj, passe, vide, entend, veille, but, get occupe() { return !!cours || file.length > 0; } };
})();
