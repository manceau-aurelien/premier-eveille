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
  lance: { n: 'Lance', dit: 'Elle garde les crocs loin de soi.', b: 4.3, cad: .66, por: 2.85, demi: .13, eff: { d: .6, f: .3 }, sc: { f: .12, d: .12 }, mode: 'estoc', noyau: 2.6, rec: 6, prix: 5, niv: 2, modele: 'lance' },
};
const JETS = { pierre: { n: 'Pierre', b: 1.7, v: 15, eff: { d: 1.05 }, sc: { d: .17, f: .06 }, noyau: 2.6, cad: .55, max: 12, r: .16, contondant: .3 }, couteau: { n: 'Couteau de lancer', b: 3.4, v: 20, eff: { d: 1.1 }, sc: { d: .18 }, noyau: 3, cad: .42, max: 6, r: .14, prix: 5, niv: 2, lot: 6 } };
const ESQUIVE = { d: 3.5, t: .27, cd: .62, iv: .24 };

const MONSTRES = {
  slime: { n: 'Slime', pv: 6, ess: 1, r: .52, v: .95, sens: 3.0, dit: 'Lent, sourd, aveugle : il sent les vibrations. Un noyau opaque flotte dans sa gelée.' },          // G : 1 Essence
  rat: { n: 'Rat des Cryptes', pv: 11, ess: 5, r: .42, v: 4.7, sens: 9.5, mord: 13, dit: 'Il bondit droit devant lui. Manquez sa gueule, et son flanc est à vous.' },          // G : 5 Essences
  scarabee: { n: 'Scarabée Frondeur', pv: 74, ess: 50, r: 1.05, v: 2.1, sens: 11, charge: 26, dit: 'Sa carapace renvoie les lames. Son ventre, non. Une paroi l’assomme.' },     // G : 50 Essences
};
const PEUPLE = { 1: { slime: 150, rat: 20, scarabee: 0 }, 2: { slime: 40, rat: 80, scarabee: 1 }, 3: { slime: 10, rat: 100, scarabee: 9 } };                                    // G, section C.2
const BATIMENTS = {
  cabane: { n: 'Cabane de l’Aventurier', prix: 10, dit: 'Un toit, une paillasse, une table. Nourriture, soin et arme contre de l’Essence.' },
  auberge: { n: 'Auberge', prix: 1000, dit: 'Deux grandes tables, douze places, une soupe qui tient au corps.' },
  infirmerie: { n: 'Infirmerie', prix: 1000, dit: 'Trois lits sous un halo vert : on y guérit trois fois plus vite.' },
  maison: { n: 'Maison individuelle', prix: 1000, dit: 'Un vrai lit, un étage, une porte à soi. Pour une seule personne.' },
};
const PRIX = { repas: 1, onguent: 2, potion: 20, cabane2: 50 };                    // G ; Cabane niveau 2 : roman, jour 10
const SOIN = { repas: 12, onguent: 26, potion: 40, maxOnguents: 4, maxPotions: 4, accoutume: 75 };
const quotaDu = c => 100 * 10 ** (c - 1);                                          // G : × 10 à chaque cycle réussi

/* compétences uniques du niveau 1, proposées d'après la répartition des quatre statistiques */
const POUVOIRS = {
  fulgurance: { n: 'Fulgurance Perceptive', p: { a: 1, d: .35 }, cout: 0, dit: 'Votre perception s’accélère. Le monde s’englue ; vous, à peine.', use: 'Maintenez {comp} : le temps ralentit tant qu’il reste du Mana.' },
  foulee: { n: 'Foulée Chirurgicale', p: { a: .75, d: .75 }, cout: 28, dit: 'Vous passez dans l’angle mort de la cible, et votre lame trouve seule le point vital.', use: '{comp} en visant un monstre, jusqu’à 8 mètres.' },
  oeil: { n: 'Œil des Brumes', p: { d: 1.12 }, cout: 24, dit: 'Un tir silencieux que ni l’ombre ni l’armure n’arrêtent.', use: '{comp} vers une cible, même derrière une carapace.' },
  breche: { n: 'Onde de Brèche', p: { f: 1.12 }, cout: 34, dit: 'Votre coup ouvre la roche devant vous et couche tout ce qui s’y tient.', use: '{comp} : onde de 7 mètres qui étourdit.' },
  ecorce: { n: 'Écorce d’Obsidienne', p: { r: 1.15 }, cout: 40, dit: 'Votre peau se change en pierre noire et rend les coups qu’elle reçoit.', use: '{comp} : 5 secondes sans douleur ; chaque morsure se paie.' },
  rempart: { n: 'Charge du Rempart', p: { f: .72, r: .72 }, cout: 32, dit: 'Vous traversez la meute, épaule en avant.', use: '{comp} : charge qui renverse tout sur son passage.' },
};
/* les dix du premier cycle (roman, jour 10) */
const DIX = {
  maya: { n: 'Maya', arme: 'poignard_r', st: 'a', k: 1.15, ps: 'Montre-moi comment on se bat.' }, marcus: { n: 'Marcus', arme: 'epee', st: 'f', k: 1.2, ps: 'On se regroupe. Personne ne descend seul.' }, arthur: { n: 'Arthur', arme: 'masse', st: 'r', k: 1.0, ps: 'Dis-moi qui il faut porter.' }, romy: { n: 'Romy', arme: 'poignard_r', st: 'r', k: 1.05, ps: '…' }, jax: { n: 'Jax', arme: 'hache', st: 'f', k: 1.1, ps: 'J’en prends trois à la fois s’il le faut !' },
  victor: { n: 'Victor', arme: 'arbalete', st: 'd', k: .95, ps: 'J’ai déjà lu toutes les lignes du Module. Deux fois.' }, silas: { n: 'Silas', arme: 'couteau', st: 'd', k: .9, ps: 'Je préfère rester en retrait.' }, simon: { n: 'Simon', arme: 'bouclier', st: 'r', k: .45, ps: 'Je veux juste rentrer chez moi…' }, leo: { n: 'Léo', arme: 'lance', st: 'd', k: .5, ps: 'Il y a forcément une sortie, non ?' }, sarah: { n: 'Sarah', arme: 'baton', st: 'd', k: .5, ps: 'Il fait si froid, ici.' },
};
