'use strict';
/* PREMIER ÉVEILLÉ — tous les nombres du jeu. « G » en commentaire : valeur du guide de l'auteur. « ~ » : adaptée pour le jeu. */
const STATS = { f: { n: 'Force', q: 'coups lourds' }, a: { n: 'Agilité', q: 'esquives, vitesse' }, r: { n: 'Robustesse', q: 'coups encaissés' }, d: { n: 'Dextérité', q: 'précision' } };
/* effort demandé par le n-ième point : les premiers viennent vite, la suite se mérite (roman : « l'évolution n'était pas linéaire ») */
const coutPoint = n => n < 1 ? 12 : Math.round(15 * 1.5 ** n);
const NIVEAU = { points: 10, bonus: 1.2, pv: 100, mana: 100 };                      // G : 10 points = 1 niveau, +20 %
const JOUR = { duree: 300, nuit: 105, cycle: 10 };                                 // ~ secondes de l'aube au soir, puis de nuit ; G : quota tous les 10 jours
const VITESSE = 4.5, RAYON = .34;

const ARMES = {
  mains: { n: 'Mains nues', dit: 'L’acide ronge ce qu’on y plonge.', b: .48, cad: .4, por: 1.3, demi: .16, eff: { f: 1 }, sc: { f: .55 }, mode: 'poing', noyau: 1.2, acide: 1.1, rec: 2 },
  stalagmite: { n: 'Éclat de stalagmite', dit: 'Lourd, mal équilibré. Il écrase.', b: 4.4, cad: 1.02, por: 1.75, demi: .42, eff: { f: 1.7 }, sc: { f: .26 }, mode: 'marteau', noyau: 1.6, poids: 3, rec: 7, contondant: .5, modele: 'stalagmite' },
  poignard_r: { n: 'Poignard rouillé', dit: 'Ne pèse presque rien. L’Agilité le porte, la Dextérité l’aligne.', b: 2.3, cad: .36, por: 1.5, demi: .15, eff: { a: .32, d: .2 }, sc: { f: .08, a: .1, d: .1 }, mode: 'estoc', noyau: 3, legere: 1, rec: 2, prix: 5, modele: 'poignard_r' },
  poignard_f: { n: 'Poignard de fer', dit: 'Lame propre, équilibre parfait.', b: 3.3, cad: .33, por: 1.55, demi: .16, eff: { a: .34, d: .22 }, sc: { f: .08, a: .1, d: .1 }, mode: 'estoc', noyau: 3, legere: 1, rec: 2, prix: 5, niv: 2, modele: 'poignard_f' },
  epee: { n: 'Épée courte', dit: 'Large, elle fauche plusieurs cibles.', b: 4.1, cad: .56, por: 1.95, demi: 1.05, eff: { f: .55, d: .22 }, sc: { f: .17, d: .07 }, mode: 'taille', noyau: 2.2, rec: 4, prix: 5, niv: 2, modele: 'epee' },
  masse: { n: 'Masse de fer', dit: 'Elle ouvre les carapaces. Il faut la Force de la tenir.', b: 7.4, cad: .98, por: 1.85, demi: .7, eff: { f: 1.8 }, sc: { f: .24 }, mode: 'marteau', noyau: 1.7, poids: 3, rec: 9, contondant: .75, prix: 5, niv: 2, modele: 'masse' },
  hache: { n: 'Hache à deux mains', dit: 'Jax avait raison sur un point : rien ne résiste. Encore faut-il la lever.', b: 10.5, cad: 1.18, por: 2.0, demi: .95, eff: { f: 2.1 }, sc: { f: .25 }, mode: 'marteau', noyau: 1.9, poids: 5, rec: 9, contondant: .4, prix: 120, niv: 9, modele: 'hache' },
  lance: { n: 'Lance', dit: 'Elle garde les crocs loin de soi.', b: 4.3, cad: .66, por: 2.85, demi: .13, eff: { d: .6, f: .3 }, sc: { f: .12, d: .12 }, mode: 'estoc', noyau: 2.6, rec: 6, prix: 5, niv: 2, modele: 'lance' },
};
const JETS = { pierre: { n: 'Pierre', c: 'pierres', b: 1.7, v: 15, eff: { d: 1.05 }, sc: { d: .17, f: .06 }, noyau: 2.6, cad: .55, max: 12, r: .16, contondant: .3 }, couteau: { n: 'Couteau de lancer', c: 'couteaux', b: 3.4, v: 20, eff: { d: 1.1 }, sc: { d: .18 }, noyau: 3, cad: .42, max: 6, r: .14, prix: 5, niv: 2, lot: 6 } };
const ESQUIVE = { d: 3.5, t: .27, cd: .62, iv: .24 };

const MONSTRES = {
  slime: { n: 'Slime', pv: 6, ess: 1, r: .52, v: .95, sens: 3.0, dit: 'Lent, sourd, aveugle : il sent les vibrations. Un noyau opaque flotte dans sa gelée.' },          // G : 1 Essence
  rat: { n: 'Rat des Cryptes', pv: 11, ess: 5, r: .42, v: 4.7, sens: 9.5, mord: 13, dit: 'Il bondit droit devant lui. Manquez sa gueule, et son flanc est à vous.' },          // G : 5 Essences
  scarabee: { n: 'Scarabée Frondeur', pv: 74, ess: 50, r: 1.05, v: 2.1, sens: 11, charge: 26, dit: 'Sa carapace renvoie les lames. Son ventre, non. Une paroi l’assomme.' },     // G : 50 Essences
};
/* ---------- l'étage 2, « Le Ciel Renversé » : tout est « ~ » (le guide s'arrête à l'étage 1). Aucune n'a d'yeux : elles écoutent l'eau. Pas de Boss avant l'étage 10 (G) ---------- */
Object.assign(MONSTRES, {
  sterne: { n: 'Sterne Rasoir', pv: 68, ess: 25, r: .5, v: 6, e: 2, pique: 31, dit: 'On ne la voit que dans l’eau. Elle pique, jaillit à hauteur de poitrine, puis reste posée un instant : c’est là qu’il faut frapper. Un arbre l’assomme.' },
  heron: { n: 'Héron Lancier', pv: 340, ess: 125, r: .6, v: 3.5, e: 2, lance: 66, aile: 36, dit: 'Il frappe là où l’eau a bougé, et son bec reste planté. Sa tête est alors à votre portée ; le reste du temps, vous n’avez que ses pattes. Une pierre jetée le trompe.' },
  raie: { n: 'Raie des Nuées', pv: 1150, ess: 1000, r: 2.3, v: 3.4, e: 2, gueule: 3.4, saut: 112, retombe: 38, queue: 30, echoue: 6.4, dit: 'Quand le ciel s’assombrit sous vos pieds, courez. Elle saute dans la direction où elle nage : si elle retombe sur un îlot, elle est échouée.' },
  etoile: { n: 'Étoile Filante', pv: 1, ess: 150, r: .45, v: .5, e: 2, dit: 'Il suffit de se pencher. À condition que l’eau n’ait pas bougé.' },
  reflet: { n: 'Reflet', pv: 400, ess: 400, r: .42, e: 2, dit: 'Il porte exactement ce que vous portez : votre arme, votre force, votre Essence. Il ne se lève qu’une fois, au-dessus du soleil. Vaincu, il vous laisse passer.' },
});
MONSTRES.rival = { n: 'Duel', pv: 100, ess: 0, r: .42, dit: '' };                      // quelqu'un des vingt, le temps d'un duel (clans.js) : jamais dans S.mo
const vieMax = m => m.pvm || MONSTRES[m.t].pv;

const PEUPLE2 = { 4: { sterne: 18, heron: 5, raie: 0, etoile: 3 }, 5: { sterne: 32, heron: 16, raie: 1, etoile: 4 }, 6: { sterne: 40, heron: 9, raie: 5, etoile: 5 } };   // 90 Sternes, 30 Hérons, 6 Raies, 12 Étoiles : environ 13 800 Essences par jour, contre 1 700 à l'étage 1
const REFLET = { duree: 15, part: .165, min: 400, max: 3000, autre: 200 };           // il tient quinze secondes sous vos coups, et chacun des siens prend un sixième de votre vie, quel que soit votre niveau
const PEUPLE = { 1: { slime: 150, rat: 20, scarabee: 0 }, 2: { slime: 40, rat: 80, scarabee: 1 }, 3: { slime: 10, rat: 100, scarabee: 9 } };                                    // G, section C.2
/* prix : premier niveau ; suite : niveaux 2 et 3 (G, guide D.2 et D.3 ; « ~ » : le guide ne donne pas de prix). apport : ce que chaque niveau ajoute. Le Module montre le prix du niveau suivant mais cache son contenu (guide D.2). */
const BATIMENTS = {
  cabane: { n: 'Cabane de l’Aventurier', prix: 10, dit: 'Un toit, une paillasse, une table. Nourriture, soin et arme contre de l’Essence.' },
  auberge: { n: 'Auberge', prix: 1000, suite: [2000, 4000], dit: 'Deux grandes tables, douze places. On y mange ensemble, et on y décide du lendemain.', apport: ['La Soupe, 12 repas en réserve, un sac de 4', 'Le Repas complet et l’alcool, 24 repas, un sac de 7', 'Le Festin, 40 repas, un sac de 10'] },
  infirmerie: { n: 'Infirmerie', prix: 1000, suite: [2000, 4000], dit: 'Trois lits sous un halo vert : allongé, on y guérit trois fois plus vite.', apport: ['Potion mineure, halo × 3, réserve commune', 'Potion de Soin supérieure, halo × 4', 'La Résurrection, halo × 5'] },
  maison: { n: 'Maison individuelle', prix: 1000, suite: [2000, 4000], dit: 'Un salon, une chambre à l’étage, un vrai lit, un bain. Pour une seule personne.', apport: ['La Soupe, un vrai lit : Vie et Mana + 10 %', 'Le Repas complet, le lit : + 14 % pendant deux jours', 'Le Festin, le lit : + 18 % pendant trois jours'] },
  armurerie: { n: 'Armurerie', prix: 5000, suite: [10000], dit: 'Armes d’acier, cuir durci, armures de fer.', apport: ['Armes d’acier, cuir et fer', 'Armes trempées et plates'] },
  entrainement: { n: 'Salle d’entraînement', prix: 2000, dit: 'Mannequin, cible, poteaux, bille de bois. On s’y endurcit sans risquer sa vie, jusqu’au Niveau 1.' },                    // ~ prix
  forge: { n: 'Forge', prix: 10000, dit: 'Un foyer, une enclume. On y améliore soi-même ce qu’on porte.' },
  halle: { n: 'Halle', prix: 2500, suite: [5000, 10000], dit: 'La maison d’un clan : une cuisine, une table, des couchettes, et un garde-manger qui n’est qu’à lui.', apport: ['La Soupe, deux couchettes, 18 repas de côté', 'Le Repas complet, une couchette de plus, 36 repas', 'Le Festin, 60 repas'] },   // ~ (2.5)
};
const ORDRE_BAT = ['auberge', 'infirmerie', 'maison', 'armurerie', 'entrainement', 'forge'];
/* à table : G pour les prix ; les effets sont adaptés (~) */
const PLATS = {   /* bon : forces en plus (%) ; dur : jusqu'au combientième matin ; emp : prix à emporter (2.5, « ~ ») */
  ecuelle: { n: 'La Soupe claire', prix: 1, niv: 9, pv: 12, bon: 0, dur: 1, emp: 1, dit: 'Celle de la Cabane. Elle calme la faim, et c’est tout.', o: 'bol' },   /* seulement à la table d'une Cabane (2.7) */
  soupe: { n: 'La Soupe', prix: 1, niv: 1, pv: 20, bon: 5, dur: 1, emp: 3, dit: 'Plus consistante que celle de la Cabane, mais sans saveur.', o: 'bol' },
  complet: { n: 'Le Repas complet', prix: 2, niv: 2, pv: 40, bon: 10, dur: 2, emp: 12, dit: 'Il tient au corps : demain matin, pas de faim.', o: 'assiette' },
  alcool: { n: 'Une chope', prix: 1, niv: 2, pv: 0, dit: 'Les langues se délient. La main, elle, tremble un moment.', o: 'chope' },
  festin: { n: 'Le Festin', prix: 3, niv: 3, pv: 60, bon: 16, dur: 3, emp: 40, dit: 'Deux matins sans faim. On se surprend à se tenir droit.', o: 'assiette' },
};
/* qualité des armes : 0 rouillée, 1 fer (Cabane niveau 2), 2 acier (Armurerie), 3 trempée (Armurerie niveau 2) ; la Forge ajoute 7 % par degré, cinq fois */
const QUALITE = [{ n: '', k: 1 }, { n: '', k: 1 }, { n: ' d’acier', k: 1.4, prix: 120 }, { n: ' trempée', nm: ' trempé', k: 1.85, prix: 400 }], FORGE = { max: 5, k: .07, prix: n => Math.round(40 * 1.8 ** n / 5) * 5 };
const ARMURES = { cuir: { n: 'Cuir durci', prix: 80, red: .8, vit: 1, niv: 1, dit: 'Souple. Un coup sur cinq s’y perd.', o: 'cuir' }, fer: { n: 'Armure de fer', prix: 300, red: .62, vit: .96, niv: 1, dit: 'Les crocs glissent dessus. Les jambes le sentent un peu.', o: 'plates' }, plates: { n: 'Plates d’acier', prix: 900, red: .48, vit: .92, niv: 2, dit: 'Plus de la moitié de la douleur reste dehors.', o: 'plates' } };
const AME = 10000;                                                                 // G : 10 000, puis le double à chaque mort
const PRIX = { repas: 1, onguent: 2, potion: 20, superieure: 60, cabane2: 50 };                    // G ; Cabane niveau 2 : roman, jour 10
/* le sac à dos (2.7, demande d'Aurélien) : une fois pour toutes, à la table d'une Cabane. Ce qu'on porte en plus */
const DOS = { prix: 15, repas: 4, pierres: 12, onguents: 2, potions: 2, superieures: 1 };
const SOIN = { repas: 12, onguent: 26, potion: 40, superieure: 90, maxOnguents: 4, maxPotions: 4, accoutume: 75 };
const quotaDu = c => 100 * 10 ** (c - 1);                                          // G : × 10 à chaque cycle réussi
/* ---------- l'Armurerie, étage 3 en vue (version 1.9, demande d'Aurélien du 27/12/2026 ; noms, prix et textes « ~ », à valider) ----------
   Une panoplie = une arme et une armure du même nom. Le Module la révèle quand quelqu'un a vaincu (ou cueilli) la créature qu'elle imite (guide A.1.5, le Savoir par l'Exploit). Rien n'est ramassé sur les bêtes (guide A.1.1). */
QUALITE.push({ n: '', k: 2.7, prix: 1600 });                                       // 4 : une arme de panoplie
Object.assign(ARMES, {
  bec: { n: 'Bec de Héron', dit: 'Longue, étroite. Elle veut toujours aller tout droit.', b: 3.6, cad: .34, por: 1.95, demi: .18, eff: { a: .34, d: .22 }, sc: { f: .08, a: .1, d: .1 }, mode: 'estoc', noyau: 3, legere: 1, rec: 3, niv: 9, pan: 'heron', modele: 'bec' },
  echine: { n: 'Échine de Raie', dit: 'Taillée d’une seule pièce. Quand elle tombe, tout ce qui est autour tombe un peu aussi.', b: 9.4, cad: 1.0, por: 2.2, demi: 1.0, eff: { f: 2 }, sc: { f: .25 }, mode: 'marteau', noyau: 1.9, poids: 5, rec: 11, contondant: .9, niv: 9, pan: 'raie', modele: 'echine' },
  croissant: { n: 'Croissant d’Étoile', dit: 'Une lame courbe, si légère qu’on la croit partie avant soi.', b: 4.7, cad: .5, por: 2.1, demi: 1.1, eff: { d: .5, a: .22 }, sc: { f: .1, d: .12, a: .05 }, mode: 'taille', noyau: 2.4, legere: 1, rec: 4, niv: 9, pan: 'etoile', modele: 'croissant' },
});
Object.assign(ARMURES, {
  heron: { n: 'Plumage du Héron', prix: 1900, red: .37, vit: 1.05, niv: 2, dit: 'Des lames d’acier fines comme des plumes. On ne l’entend pas marcher.', o: 'arm_heron', pan: 'heron' },
  raie: { n: 'Dos de Raie', prix: 1900, red: .32, vit: .94, niv: 2, dit: 'Large, sombre, lourde. Les coups y glissent comme de l’eau.', o: 'arm_raie', pan: 'raie' },
  etoile: { n: 'Manteau d’Étoile', prix: 1900, red: .38, vit: 1.03, niv: 2, dit: 'Il garde un peu de lumière dans ses coutures.', o: 'arm_etoile', pan: 'etoile' },
});
const PANOPLIES = {
  heron: { n: 'La panoplie du Héron', arme: 'bec', armure: 'heron', bete: 'heron', c: '#9fdcf2', dit: 'Après une esquive, le coup suivant compte triple.', cache: 'Quelqu’un doit d’abord vaincre un Héron, à l’étage 2.' },
  raie: { n: 'La panoplie de la Raie', arme: 'echine', armure: 'raie', bete: 'raie', c: '#a99af0', dit: 'Chaque coup étourdit tout ce qui entoure la cible, et qui vous frappe en souffre.', cache: 'Quelqu’un doit d’abord vaincre une Raie, à l’étage 2.' },
  etoile: { n: 'La panoplie de l’Étoile', arme: 'croissant', armure: 'etoile', bete: 'etoile', c: '#ffcf86', dit: 'Les lames de lancer frappent bien plus fort et traversent un ennemi de plus.', cache: 'Quelqu’un doit d’abord cueillir une Étoile, à l’étage 2.' },
};
/* arm : niveau de l'Armurerie. perce : combien d'ennemis elle traverse ; retour : elle revient dans la main */
Object.assign(JETS, {
  acier: { n: 'Couteau d’acier', np: 'Huit couteaux d’acier', c: 'aciers', dit: 'Équilibré, deux fois plus mordant que ceux de la Cabane. Se ramasse.', b: 6.4, v: 23, eff: { d: 1.1 }, sc: { d: .18 }, noyau: 3, cad: .4, max: 8, r: .15, prix: 60, lot: 8, arm: 1 },
  eclat: { n: 'Éclat d’Étoile', np: 'Cinq Éclats d’Étoile', c: 'eclats', dit: 'Il traverse trois ennemis et revient dans la main.', b: 11.5, v: 27, eff: { d: 1.15 }, sc: { d: .19 }, noyau: 3, cad: .42, max: 5, r: .2, prix: 500, lot: 5, arm: 2, perce: 3, retour: 1 },
});
/* ---------- l'étage 3, le dernier : tout est « ~ ». Le guide place les Boss tous les dix étages ; celui-ci est un choix d'Aurélien (27/12/2026).
   v : vitesse ; por : allonge ; q : force du coup avant l'armure ; arm : secondes pendant lesquelles il annonce son coup. Rien ne dit d'où ils viennent : c'est à Aurélien d'en décider ---------- */
Object.assign(MONSTRES, {
  gardien: { n: 'Gardien', pv: 3600, ess: 285, r: .46, v: 2.7, e: 3, por: 2.5, q: 200, arm: .66, dit: 'De face, tout glisse sur son bouclier. Passez sur le côté, ou attendez qu’il frappe : c’est là qu’il s’ouvre.' },
  archer: { n: 'Archer', pv: 1700, ess: 210, r: .42, v: 3.3, e: 3, por: 13, q: 150, arm: .95, dit: 'Il recule quand on approche. Un mur l’arrête, une lame lancée aussi.' },
  lancier: { n: 'Lancier', pv: 2500, ess: 235, r: .43, v: 3.0, e: 3, por: 4.4, q: 172, arm: .52, dit: 'Il touche deux fois plus loin que vous. Après son second coup, il doit ramener la lance.' },
  bourreau: { n: 'Bourreau', pv: 6000, ess: 550, r: .58, v: 2.2, e: 3, por: 3, q: 360, arm: 1.12, dit: 'Lent. Un seul coup suffit. Sa hache reste plantée dans la dalle : comptez jusqu’à un, et frappez.' },
  veilleur: { n: 'Veilleur', pv: 1500, ess: 390, r: .42, v: 2.6, e: 3, por: 11, q: 105, arm: .8, dit: 'Tant qu’il tient sa lanterne, les morts se relèvent. Un seul coup rompt sa prière.' },
  boss: { n: 'Le Dernier', pv: 220000, ess: 36000, r: 1.15, v: 3.1, e: 3, por: 5.4, q: 230, arm: .9, dit: 'Il a pris les armes de tous les autres. Ses blessures ne se referment pas.' },
});
const CLASSES3 = ['gardien', 'archer', 'lancier', 'bourreau', 'veilleur'];

/* compétences uniques du niveau 1, proposées d'après la répartition des quatre statistiques */
const POUVOIRS = {
  fulgurance: { n: 'Fulgurance Perceptive', p: { a: 1, d: .35 }, cout: 0, dit: 'Votre perception s’accélère. Autour de vous, l’air s’englue ; vous, à peine.', use: 'Maintenez {comp} : le temps ralentit autour de vous, à 4 mètres, puis un de plus par niveau.' },
  foulee: { n: 'Foulée Chirurgicale', p: { a: .75, d: .75 }, cout: 28, dit: 'Vous passez dans l’angle mort de la cible, et votre lame trouve seule le point vital.', use: '{comp} en visant un monstre, jusqu’à 8 mètres.' },
  oeil: { n: 'Œil des Brumes', p: { d: 1.12 }, cout: 24, dit: 'Un tir silencieux que ni l’ombre ni l’armure n’arrêtent.', use: '{comp} vers une cible, même derrière une carapace.' },
  breche: { n: 'Onde de Brèche', p: { f: 1.12 }, cout: 34, dit: 'Votre coup ouvre la roche devant vous et couche tout ce qui s’y tient.', use: '{comp} : onde de 7 mètres qui étourdit.' },
  ecorce: { n: 'Écorce d’Obsidienne', p: { r: 1.15 }, cout: 40, dit: 'Votre peau se change en pierre noire et rend les coups qu’elle reçoit.', use: '{comp} : de 5 à 7 secondes sans douleur ; chaque morsure se paie. Puis la pierre refroidit.' },
  rempart: { n: 'Charge du Rempart', p: { f: .72, r: .72 }, cout: 32, dit: 'Vous traversez la meute, épaule en avant.', use: '{comp} : charge qui renverse tout sur son passage.' },
};
/* les dix du premier cycle (roman, jours 10 à 12). Chacun décide pour lui-même : voir js/vies.js.
   car : aud (audace), lien (goût des autres), don (générosité), prud (prudence), mene (il entraîne les autres), seul (il préfère y aller seul), ass (assiduité). conf : confiance de départ envers Elias. */
const DIX = {
  maya: { n: 'Maya', f: 1, arme: 'poignard_r', st: 'a', k: 1.15, conf: .45, car: { aud: .6, lien: .35, don: .45, prud: .6, mene: .3, seul: .55, ass: .85 }, qui: 'Athlète. Elle observe, elle calcule, puis elle frappe une seule fois.', ps: 'Montre-moi comment on se bat.',
    mots: { seul: 'Je descends seule. À plusieurs, l’effort se dilue.', mene: 'Ceux qui veulent apprendre, derrière moi.', suit: 'Je prends votre flanc.', demande: 'Tu bouges mieux que nous tous. Je peux descendre avec toi ?', oui: 'Logique. Je garde mes distances, et j’apprends.', non: 'Pas aujourd’hui. J’ai besoin de travailler sans filet.', mal: 'Je remonte. C’est le calcul le plus simple.', merci: 'Je ne l’oublierai pas. Je compte tout, moi.', refus: 'Compris. Je me débrouillerai.', reste: 'Je récupère. Combattre abîmée, c’est une erreur de calcul.', chasse: 'Un pas de côté, puis le noyau. C’est presque de la géométrie.', aveu: ['Je compte mes pas depuis le premier jour. Quand je m’arrête, j’entends trop bien le silence.','Je t’ai regardé te battre cent fois. Je n’ai jamais réussi à prévoir ton troisième geste.'] } },
  marcus: { n: 'Marcus', arme: 'epee', st: 'f', k: 1.1, conf: .5, car: { aud: .65, lien: .95, don: .85, prud: .5, mene: 1, seul: .1, ass: .85 }, qui: 'Il rassemble. Personne ne descend seul s’il peut l’empêcher.', ps: 'On se regroupe. Personne ne descend seul.',
    mots: { seul: 'Personne ne me suit ? Alors j’ouvre la voie.', mene: 'On se regroupe. Qui vient avec moi ?', suit: 'Je prends l’avant.', demande: 'Elias. Descendons ensemble, pour une fois.', oui: 'Avec plaisir. Je couvre ta gauche.', non: 'Je ne peux pas les laisser seuls aujourd’hui.', mal: 'On rentre. Personne ne reste derrière.', merci: 'Je te revaudrai ça. Vraiment.', refus: 'Bien. Fais en sorte de revenir entier.', reste: 'Je souffle une journée. Pas deux.', chasse: 'On tient la ligne. C’est tout ce qui compte.', aveu: ['Tu sais ce qui me réveille ? Pas les Rats. Le nombre de lits. Je les recompte.','Quand je dis « on y va », j’espère toujours que quelqu’un dira non.'] } },
  arthur: { n: 'Arthur', arme: 'masse', st: 'r', k: 1.0, conf: .5, car: { aud: .6, lien: .85, don: .75, prud: .4, mene: .2, seul: .15, ass: .8 }, qui: 'Le colosse. Il prend les coups à la place des autres.', ps: 'Dis-moi qui il faut porter.',
    mots: { seul: 'Je vais taper un peu. Tranquillement.', mene: 'Venez. Je marche devant.', suit: 'Je passe devant. J’encaisse mieux que vous.', demande: 'Tu veux quelqu’un pour prendre les coups ?', oui: 'Je marche devant toi.', non: 'On compte sur moi, là-bas.', mal: 'J’ai encore pris le plus gros…', merci: 'Tu m’as porté. D’habitude, c’est moi.', refus: 'Pas de souci. Une autre fois.', reste: 'Mes bras ne répondent plus. Demain.', chasse: 'Ça brûle un peu moins chaque jour.', aveu: ['Les gens croient que je ne sens rien. Je sens tout. Je suis juste lent à me plaindre.','Un jour, j’aimerais porter autre chose que des blessés.'] } },
  romy: { n: 'Romy', f: 1, arme: 'poignard_r', st: 'r', k: 1.05, conf: .2, car: { aud: .9, lien: .1, don: .15, prud: .08, mene: 0, seul: .9, ass: .7 }, qui: 'Elle ne parle pas. Elle ne recule pas non plus.', ps: '…',
    mots: { seul: 'Je n’ai besoin de personne.', mene: 'Suivez. Ou pas.', suit: 'J’y vais aussi.', demande: 'Toi. On y va ?', oui: 'Bien.', non: 'Non.', mal: 'Ce n’est que du sang.', merci: 'Tu aurais pu me laisser.', refus: '…', reste: 'Je dors.', chasse: 'Quand ils mordent, ils ne bougent plus.', aveu: ['Le premier jour, j’ai souri. Ça vous a fait peur. À moi aussi.','Je dors mieux quand Maya est dans la pièce. Ne lui dis pas.'] } },
  jax: { n: 'Jax', arme: 'hache', st: 'f', k: 1.05, conf: .15, car: { aud: 1, lien: .2, don: .2, prud: .05, mene: .25, seul: .85, ass: .85 }, qui: 'Une hache trop lourde et aucune patience.', ps: 'J’en prends trois à la fois s’il le faut !',
    mots: { seul: 'Vous me saoulez avec vos formations. Je me casse plus loin !', mene: 'Ceux qui ont du cran, avec moi !', suit: 'D’accord, mais traînez pas.', demande: 'Elias ! Toi et moi, tout au fond. T’en dis quoi ?', oui: 'Enfin quelqu’un qui avance !', non: 'Je vaux mieux que de marcher derrière toi.', mal: 'Ça brûle, ça brûle… C’est rien !', merci: 'J’allais m’en sortir. … Merci.', refus: 'Tant pis pour toi.', reste: 'Encore un jour à regarder le plafond…', chasse: 'J’en prends trois à la fois, maintenant !', aveu: ['Le dôme… je l’entends encore, ce bruit. Je crie plus fort que lui, c’est tout.','Si je ralentis, je réfléchis. Alors je ne ralentis pas.'] } },
  victor: { n: 'Victor', arme: 'arbalete', st: 'd', k: .95, conf: .45, car: { aud: .38, lien: .4, don: .55, prud: .85, mene: .35, seul: .2, ass: .7 }, qui: 'Il a déjà lu toutes les lignes du Module. Deux fois.', ps: 'J’ai déjà lu toutes les lignes du Module. Deux fois.',
    mots: { seul: 'Un tir, un pas en arrière. Je n’ai besoin de rien d’autre.', mene: 'J’ai un plan. Il suffit de le suivre.', suit: 'Je couvre depuis l’arrière.', demande: 'Statistiquement, te suivre est l’option la plus sûre. Je peux ?', oui: 'Je reste à neuf mètres derrière toi.', non: 'Avec ce que tu attires en bas ? Les chiffres disent non.', mal: 'Le rapport bénéfice-risque vient de basculer. Je remonte.', merci: 'Je note ma dette. Au sens propre.', refus: 'C’est ton droit. J’irai avec les autres.', reste: 'Je relis le Module. Il cache quelque chose.', chasse: 'Mes carreaux coûtent cher. Mais je ne rate presque plus.', aveu: ['Il y a une ligne, dans le Module, que je ne comprends pas. Elle change quand quelqu’un meurt.','Je dis « statistiquement » quand j’ai peur. Tu avais remarqué ?'] } },
  silas: { n: 'Silas', arme: 'couteau', st: 'd', k: .9, conf: .25, car: { aud: .3, lien: .3, don: .15, prud: .9, mene: 0, seul: .3, ass: .6 }, qui: 'Toujours en retrait, toujours près de la sortie.', ps: 'Je préfère rester en retrait.',
    mots: { seul: 'J’y vais de mon côté. Sans me presser.', mene: 'Si ça tourne mal, chacun pour soi.', suit: 'Je reste derrière. Loin derrière.', demande: 'Tu sais te battre, toi. Je peux rester dans ton ombre ?', oui: 'Je vise, tu prends les risques. Marché conclu.', non: 'Non merci. J’ai vu dans quel état tu remontes.', mal: 'Je n’ai jamais dit que je resterais jusqu’au bout.', merci: 'Tu n’y gagnais rien, pourtant…', refus: 'Je m’en doutais.', reste: 'Pas aujourd’hui. J’ai un mauvais pressentiment.', chasse: 'Un bon lancer, et on n’approche jamais.', aveu: ['Je sais toujours où est la sortie. Dans chaque pièce. Même ici.','Tu m’as donné quelque chose sans rien demander. J’ai cherché le piège pendant trois jours.'] } },
  simon: { n: 'Simon', arme: 'bouclier', st: 'r', k: .5, conf: .4, car: { aud: .05, lien: .7, don: .4, prud: .9, mene: 0, seul: 0, ass: .35 }, qui: 'Il pleure, il tremble, il a peur. Il est encore là.', ps: 'Je veux juste rentrer chez moi…',
    mots: { seul: 'Juste un. Juste un Slime, et je remonte.', mene: 'On… on y va ensemble ?', suit: 'Attendez-moi ! Ne me laissez pas derrière !', demande: 'Je ne veux plus avoir faim. Tu peux rester près de moi, en bas ?', oui: 'D’accord. Tu ne me laisses pas, hein ?', non: 'Je ne peux pas. Pas en bas. Désolé…', mal: 'Je veux remonter. Je veux remonter !', merci: 'Tu es revenu… Tu es revenu pour moi.', refus: 'Ah. Oui. Je comprends…', reste: 'Je veux juste rentrer chez moi…', chasse: 'J’en ai eu un. Tout seul. Tu te rends compte ?', manger: 'Tu n’aurais pas une Essence ? Une seule. Je tiens à peine debout.', aveu: ['J’ai arrêté de pleurer le matin. Maintenant, c’est seulement le soir. C’est mieux, non ?','Quand vous descendez tous, je range les bols. Dans l’ordre où vous êtes partis.'] } },
  leo: { n: 'Léo', arme: 'lance', st: 'd', k: .55, conf: .4, car: { aud: .12, lien: .6, don: .4, prud: .9, mene: 0, seul: .05, ass: .4 }, qui: 'Il cherche une sortie. Il la cherche vraiment.', ps: 'Il y a forcément une sortie, non ?',
    mots: { seul: 'Je reste près du voile. Comme ça, je peux courir.', mene: 'Si on reste groupés, ça ira. Non ?', suit: 'Je garde ma lance entre eux et nous.', demande: 'Il y a forcément une sortie, plus bas. Tu m’emmènes ?', oui: 'Vraiment ? Je tiens la lance. Je la tiens bien.', non: 'Pas encore. Je préfère chercher une sortie en haut.', mal: 'Courez !', merci: 'J’ai cru que… Merci. Merci.', refus: 'D’accord. Je continuerai à chercher.', reste: 'Regarde cette ligne. Et si on marchait tout droit ?', chasse: 'Avec la longueur de la lance, ils ne m’atteignent pas.', manger: 'Je n’ai rien avalé depuis hier. Tu peux m’avancer un repas ?', aveu: ['J’ai marché tout droit, une fois. Longtemps. Je suis arrivé derrière ma Cabane.','S’il n’y a pas de sortie, il faudra bien que quelqu’un en ouvre une.'] } },
  sarah: { n: 'Sarah', f: 1, arme: 'baton', st: 'd', k: .55, conf: .4, car: { aud: .15, lien: .75, don: .7, prud: .8, mene: 0, seul: .05, ass: .5 }, qui: 'Le sang la terrifie. Elle reste quand même auprès des autres.', ps: 'Il fait si froid, ici.',
    mots: { seul: 'Je vais essayer. Sans regarder le sang.', mene: 'Restons ensemble, s’il vous plaît.', suit: 'Je surveille vos arrières.', demande: 'Je ne sais pas me battre. Mais je peux surveiller tes arrières ?', oui: 'Je ne te ralentirai pas. Promis.', non: 'Quelqu’un doit rester avec les blessés.', mal: 'Il y a trop de sang…', merci: 'Rien ne t’y obligeait. Merci.', refus: 'Je comprends. Fais attention à toi.', reste: 'Il fait si froid, ici. Je reste avec eux.', chasse: 'Je tremble encore. Mais je ne recule plus.', manger: 'Simon n’a rien mangé non plus. Tu aurais de quoi nous dépanner ?', aveu: ['Le sang me fait toujours peur. Mais plus que lui, j’ai peur d’un lit vide.','Je leur parle, quand ils dorment sous le halo. Je crois qu’ils entendent.'] } },
};
/* ce que les premières heures ont noué entre eux (roman) ; le reste part de 0,2 et change avec ce qu'ils vivent */
const LIENS = { marcus_arthur: .8, marcus_simon: .5, marcus_leo: .45, marcus_sarah: .5, marcus_maya: .45, marcus_victor: .4, marcus_silas: .3, marcus_jax: .15, marcus_romy: .25, arthur_jax: .4, arthur_maya: .4, arthur_simon: .4, victor_silas: .7, victor_sarah: .35, silas_sarah: .25, maya_romy: .45, maya_jax: .35, simon_leo: .75, simon_sarah: .55, leo_sarah: .5 };
/* leurs armes : les mêmes que celles d'Elias, dans des mains moins sûres (plus lentes) */
const OUTILS = {
  caillou: { n: 'Un caillou', b: 1.3, cad: 1.2, por: 1.4, noyau: 1.7, contondant: .3, eff: { f: .9 }, sc: { f: .3 }, rec: 2 },
  poignard_r: { n: 'Poignard rouillé', b: 2.3, cad: .78, por: 1.5, noyau: 3, eff: { a: .42, d: .32 }, sc: { f: .08, a: .1, d: .1 }, rec: 2 },
  epee: { n: 'Épée courte', b: 4, cad: 1.15, por: 1.9, noyau: 2.2, eff: { f: .75, d: .4 }, sc: { f: .17, d: .07 }, rec: 4, multi: 3 },
  masse: { n: 'Masse de fer', b: 7.2, cad: 1.7, por: 1.8, noyau: 1.7, poids: 2.4, contondant: .75, eff: { f: 1.25, r: .2 }, sc: { f: .2 }, rec: 8 },
  hache: { n: 'Hache à deux mains', b: 8.5, cad: 1.9, por: 1.95, noyau: 1.9, poids: 3.2, contondant: .35, eff: { f: 1.7 }, sc: { f: .22 }, rec: 8, multi: 3 },
  arbalete: { n: 'Arbalète', b: 5, cad: 2.5, por: 9, noyau: 3, loin: 1, eff: { d: 1.5 }, sc: { d: .17 }, rec: 3 },
  couteau: { n: 'Couteaux de lancer', b: 3.1, cad: 1.45, por: 7, noyau: 3, loin: 1, eff: { d: .95 }, sc: { d: .17 }, rec: 2 },
  bouclier: { n: 'Bouclier de bois', b: 2.2, cad: 1.7, por: 1.45, noyau: 1.6, contondant: .5, garde: .6, eff: { f: .8, r: .5 }, sc: { f: .22 }, rec: 5 },
  lance: { n: 'Lance', b: 4, cad: 1.35, por: 2.7, noyau: 2.6, eff: { d: .7, f: .4 }, sc: { f: .12, d: .12 }, rec: 5 },
  baton: { n: 'Bâton', b: 2.8, cad: 1.15, por: 1.95, noyau: 1.8, contondant: .5, eff: { f: .45, d: .45 }, sc: { f: .15, d: .08 }, rec: 5 },  /* les panoplies : elles changent la place de chacun dans l'équipe. Le Héron frappe vite, la Raie tient devant, l'Étoile frappe de loin */
  pan_heron: { n: 'Bec de Héron', b: 3.3, cad: .7, por: 1.95, noyau: 3, eff: { a: .42, d: .3 }, sc: { f: .08, a: .1, d: .1 }, rec: 3, pan: 'heron' },
  pan_raie: { n: 'Échine de Raie', b: 11.5, cad: 1.5, por: 2.15, noyau: 1.9, poids: 2.4, contondant: .9, garde: .72, eff: { f: 1.3, r: .3 }, sc: { f: .22 }, rec: 9, multi: 4, pan: 'raie' },
  pan_etoile: { n: 'Lames d’Étoile', b: 6.4, cad: 1.3, por: 9, noyau: 3, loin: 1, eff: { d: 1.15 }, sc: { d: .18 }, rec: 3, multi: 2, pan: 'etoile' },
};
