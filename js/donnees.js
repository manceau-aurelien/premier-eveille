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
/* les dix du premier cycle (roman, jours 10 à 12). Chacun décide pour lui-même : voir js/vies.js.
   car : aud (audace), lien (goût des autres), don (générosité), prud (prudence), mene (il entraîne les autres), seul (il préfère y aller seul), ass (assiduité). conf : confiance de départ envers Elias. */
const DIX = {
  maya: { n: 'Maya', f: 1, arme: 'poignard_r', st: 'a', k: 1.15, conf: .45, car: { aud: .6, lien: .35, don: .45, prud: .6, mene: .3, seul: .55, ass: .85 }, qui: 'Athlète. Elle observe, elle calcule, puis elle frappe une seule fois.', ps: 'Montre-moi comment on se bat.',
    mots: { seul: 'Je descends seule. À plusieurs, l’effort se dilue.', mene: 'Ceux qui veulent apprendre, derrière moi.', suit: 'Je prends votre flanc.', demande: 'Tu bouges mieux que nous tous. Je peux descendre avec toi ?', oui: 'Logique. Je garde mes distances, et j’apprends.', non: 'Pas aujourd’hui. J’ai besoin de travailler sans filet.', mal: 'Je remonte. C’est le calcul le plus simple.', merci: 'Je ne l’oublierai pas. Je compte tout, moi.', refus: 'Compris. Je me débrouillerai.', reste: 'Je récupère. Combattre abîmée, c’est une erreur de calcul.', chasse: 'Un pas de côté, puis le noyau. C’est presque de la géométrie.' } },
  marcus: { n: 'Marcus', arme: 'epee', st: 'f', k: 1.1, conf: .5, car: { aud: .65, lien: .95, don: .85, prud: .5, mene: 1, seul: .1, ass: .85 }, qui: 'Il rassemble. Personne ne descend seul s’il peut l’empêcher.', ps: 'On se regroupe. Personne ne descend seul.',
    mots: { seul: 'Personne ne me suit ? Alors j’ouvre la voie.', mene: 'On se regroupe. Qui vient avec moi ?', suit: 'Je prends l’avant.', demande: 'Elias. Descendons ensemble, pour une fois.', oui: 'Avec plaisir. Je couvre ta gauche.', non: 'Je ne peux pas les laisser seuls aujourd’hui.', mal: 'On rentre. Personne ne reste derrière.', merci: 'Je te revaudrai ça. Vraiment.', refus: 'Bien. Fais en sorte de revenir entier.', reste: 'Je souffle une journée. Pas deux.', chasse: 'On tient la ligne. C’est tout ce qui compte.' } },
  arthur: { n: 'Arthur', arme: 'masse', st: 'r', k: 1.0, conf: .5, car: { aud: .6, lien: .85, don: .75, prud: .4, mene: .2, seul: .15, ass: .8 }, qui: 'Le colosse. Il prend les coups à la place des autres.', ps: 'Dis-moi qui il faut porter.',
    mots: { seul: 'Je vais taper un peu. Tranquillement.', mene: 'Venez. Je marche devant.', suit: 'Je passe devant. J’encaisse mieux que vous.', demande: 'Tu veux quelqu’un pour prendre les coups ?', oui: 'Je marche devant toi.', non: 'On compte sur moi, là-bas.', mal: 'J’ai encore pris le plus gros…', merci: 'Tu m’as porté. D’habitude, c’est moi.', refus: 'Pas de souci. Une autre fois.', reste: 'Mes bras ne répondent plus. Demain.', chasse: 'Ça brûle un peu moins chaque jour.' } },
  romy: { n: 'Romy', f: 1, arme: 'poignard_r', st: 'r', k: 1.05, conf: .2, car: { aud: .9, lien: .1, don: .15, prud: .08, mene: 0, seul: .9, ass: .7 }, qui: 'Elle ne parle pas. Elle ne recule pas non plus.', ps: '…',
    mots: { seul: 'Je n’ai besoin de personne.', mene: 'Suivez. Ou pas.', suit: 'J’y vais aussi.', demande: 'Toi. On y va ?', oui: 'Bien.', non: 'Non.', mal: 'Ce n’est que du sang.', merci: 'Tu aurais pu me laisser.', refus: '…', reste: 'Je dors.', chasse: 'Quand ils mordent, ils ne bougent plus.' } },
  jax: { n: 'Jax', arme: 'hache', st: 'f', k: 1.05, conf: .15, car: { aud: 1, lien: .2, don: .2, prud: .05, mene: .25, seul: .85, ass: .85 }, qui: 'Une hache trop lourde et aucune patience.', ps: 'J’en prends trois à la fois s’il le faut !',
    mots: { seul: 'Vous me saoulez avec vos formations. Je me casse plus loin !', mene: 'Ceux qui ont du cran, avec moi !', suit: 'D’accord, mais traînez pas.', demande: 'Elias ! Toi et moi, tout au fond. T’en dis quoi ?', oui: 'Enfin quelqu’un qui avance !', non: 'Je vaux mieux que de marcher derrière toi.', mal: 'Ça brûle, ça brûle… C’est rien !', merci: 'J’allais m’en sortir. … Merci.', refus: 'Tant pis pour toi.', reste: 'Encore un jour à regarder le plafond…', chasse: 'J’en prends trois à la fois, maintenant !' } },
  victor: { n: 'Victor', arme: 'arbalete', st: 'd', k: .95, conf: .45, car: { aud: .38, lien: .4, don: .55, prud: .85, mene: .35, seul: .2, ass: .7 }, qui: 'Il a déjà lu toutes les lignes du Module. Deux fois.', ps: 'J’ai déjà lu toutes les lignes du Module. Deux fois.',
    mots: { seul: 'Un tir, un pas en arrière. Je n’ai besoin de rien d’autre.', mene: 'J’ai un plan. Il suffit de le suivre.', suit: 'Je couvre depuis l’arrière.', demande: 'Statistiquement, te suivre est l’option la plus sûre. Je peux ?', oui: 'Je reste à neuf mètres derrière toi.', non: 'Avec ce que tu attires en bas ? Les chiffres disent non.', mal: 'Le rapport bénéfice-risque vient de basculer. Je remonte.', merci: 'Je note ma dette. Au sens propre.', refus: 'C’est ton droit. J’irai avec les autres.', reste: 'Je relis le Module. Il cache quelque chose.', chasse: 'Mes carreaux coûtent cher. Mais je ne rate presque plus.' } },
  silas: { n: 'Silas', arme: 'couteau', st: 'd', k: .9, conf: .25, car: { aud: .3, lien: .3, don: .15, prud: .9, mene: 0, seul: .3, ass: .6 }, qui: 'Toujours en retrait, toujours près de la sortie.', ps: 'Je préfère rester en retrait.',
    mots: { seul: 'J’y vais de mon côté. Sans me presser.', mene: 'Si ça tourne mal, chacun pour soi.', suit: 'Je reste derrière. Loin derrière.', demande: 'Tu sais te battre, toi. Je peux rester dans ton ombre ?', oui: 'Je vise, tu prends les risques. Marché conclu.', non: 'Non merci. J’ai vu dans quel état tu remontes.', mal: 'Je n’ai jamais dit que je resterais jusqu’au bout.', merci: 'Tu n’y gagnais rien, pourtant…', refus: 'Je m’en doutais.', reste: 'Pas aujourd’hui. J’ai un mauvais pressentiment.', chasse: 'Un bon lancer, et on n’approche jamais.' } },
  simon: { n: 'Simon', arme: 'bouclier', st: 'r', k: .5, conf: .4, car: { aud: .05, lien: .7, don: .4, prud: .9, mene: 0, seul: 0, ass: .35 }, qui: 'Il pleure, il tremble, il a peur. Il est encore là.', ps: 'Je veux juste rentrer chez moi…',
    mots: { seul: 'Juste un. Juste un Slime, et je remonte.', mene: 'On… on y va ensemble ?', suit: 'Attendez-moi ! Ne me laissez pas derrière !', demande: 'Je ne veux plus avoir faim. Tu peux rester près de moi, en bas ?', oui: 'D’accord. Tu ne me laisses pas, hein ?', non: 'Je ne peux pas. Pas en bas. Désolé…', mal: 'Je veux remonter. Je veux remonter !', merci: 'Tu es revenu… Tu es revenu pour moi.', refus: 'Ah. Oui. Je comprends…', reste: 'Je veux juste rentrer chez moi…', chasse: 'J’en ai eu un. Tout seul. Tu te rends compte ?', manger: 'Tu n’aurais pas une Essence ? Une seule. Je tiens à peine debout.' } },
  leo: { n: 'Léo', arme: 'lance', st: 'd', k: .55, conf: .4, car: { aud: .12, lien: .6, don: .4, prud: .9, mene: 0, seul: .05, ass: .4 }, qui: 'Il cherche une sortie. Il la cherche vraiment.', ps: 'Il y a forcément une sortie, non ?',
    mots: { seul: 'Je reste près du voile. Comme ça, je peux courir.', mene: 'Si on reste groupés, ça ira. Non ?', suit: 'Je garde ma lance entre eux et nous.', demande: 'Il y a forcément une sortie, plus bas. Tu m’emmènes ?', oui: 'Vraiment ? Je tiens la lance. Je la tiens bien.', non: 'Pas encore. Je préfère chercher une sortie en haut.', mal: 'Courez !', merci: 'J’ai cru que… Merci. Merci.', refus: 'D’accord. Je continuerai à chercher.', reste: 'Regarde cette ligne. Et si on marchait tout droit ?', chasse: 'Avec la longueur de la lance, ils ne m’atteignent pas.', manger: 'Je n’ai rien avalé depuis hier. Tu peux m’avancer un repas ?' } },
  sarah: { n: 'Sarah', f: 1, arme: 'baton', st: 'd', k: .55, conf: .4, car: { aud: .15, lien: .75, don: .7, prud: .8, mene: 0, seul: .05, ass: .5 }, qui: 'Le sang la terrifie. Elle reste quand même auprès des autres.', ps: 'Il fait si froid, ici.',
    mots: { seul: 'Je vais essayer. Sans regarder le sang.', mene: 'Restons ensemble, s’il vous plaît.', suit: 'Je surveille vos arrières.', demande: 'Je ne sais pas me battre. Mais je peux surveiller tes arrières ?', oui: 'Je ne te ralentirai pas. Promis.', non: 'Quelqu’un doit rester avec les blessés.', mal: 'Il y a trop de sang…', merci: 'Rien ne t’y obligeait. Merci.', refus: 'Je comprends. Fais attention à toi.', reste: 'Il fait si froid, ici. Je reste avec eux.', chasse: 'Je tremble encore. Mais je ne recule plus.', manger: 'Simon n’a rien mangé non plus. Tu aurais de quoi nous dépanner ?' } },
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
  baton: { n: 'Bâton', b: 2.8, cad: 1.15, por: 1.95, noyau: 1.8, contondant: .5, eff: { f: .45, d: .45 }, sc: { f: .15, d: .08 }, rec: 5 },
};
