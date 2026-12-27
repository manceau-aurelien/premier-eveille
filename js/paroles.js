'use strict';
/* PREMIER ÉVEILLÉ — ce que les dix se disent. Texte seulement : c'est journees.js qui choisit qui parle, à qui, et quand.
   {X} : celui dont on parle ou à qui l'on parle ; {il} {Il} {lui} {le} {e} s'accordent avec lui. Une phrase = une bulle. */

/* ---------- ce qui vient d'arriver, vu par chacun : [à l'intéressé, la réponse de l'intéressé, dans son dos] ---------- */
const ECHOS = {
  maya: {
    chute: ['Tu as attaqué de face. Je l’ai vu avant toi.', 'Un demi-pas de trop. Je sais exactement lequel.', '{X} est tombé{e} parce qu’{il} regardait la bête, pas ses pieds.'],
    sauve: ['On est venu te chercher. Compte-le.', 'J’étais sûre de mon calcul. Il manquait quelqu’un dedans.', 'Quelqu’un a ramené {X}. Ça ne se calcule pas, ce genre de geste.'],
    niveau: ['Ton appui a changé. Même ta façon de respirer.', 'Tout va plus lentement, maintenant. Ou c’est moi qui vais plus vite.', '{X} a passé la barrière. Regarde comment {il} marche.'],
    scarab: ['Tu as visé le ventre ?', 'Le ventre. Toujours le ventre. Le reste ne sert à rien.', '{X} a couché un Scarabée. Je veux savoir par quel côté.'],
    toit: ['Quatre murs. Tu dors mieux ?', 'Je dors porte ouverte. Mais j’ai une porte.', '{X} a son toit. Un souci de moins.'],
    arme: ['Tiens-la plus bas. Oui, comme ça.', 'Elle pèse moins que ma peur. C’est déjà ça.', '{X} a une vraie lame. Reste à apprendre le geste.'],
    don: ['Elias ne donne rien sans raison. Demande-toi laquelle.', 'Il m’a aidée. J’ai noté le jour.', 'Elias a aidé {X}. Il voit plus de choses qu’il n’en dit.'],
    refus: ['Il a dit non. Ce n’est pas un jugement, c’est un calcul.', 'J’aurais dit non, à sa place.', 'Elias n’a pas pris {X}. {Il} s’en remettra. Ou {il} progressera.'],
    faim: ['Tu trembles. Mange avant de parler.', 'Deux jours que je calcule mal. C’est la faim.', '{X} n’a rien mangé. Ça se voit à ses mains.'],
    mort: ['', '', 'Je connaissais la longueur de ses pas. Maintenant, je ne sais plus quoi en faire.'],
    bon: ['Bien. C’est un progrès mesurable.', 'Je l’avais prévu. Presque.', 'Alors c’est possible. Je retiens.'], mauvais: ['Il y avait une erreur. Il y en a toujours une.', 'On ne la refera pas.', 'Tais-toi une minute. S’il te plaît.'],
    va: ['Tu as laissé ton flanc gauche ouvert. Je dis ça comme ça.', 'Je prends l’autre couloir.'], gagne: ['Trois coups. J’en avais prévu quatre.'], blesse: ['Ce n’est rien. C’est gênant, c’est tout.'], aide: ['À droite ! Prends la droite !'], tiens: ['Prends. Tu es plus utile debout.'],
    retour: ['Tu as mis plus de temps qu’hier.', 'Assieds-toi. Où est-ce que ça saigne ?'], duel: ['Encore. Plus lentement.', 'Tu regardes ma main. Regarde mon épaule.'], soin: ['Ne bouge pas. Je serre.'], halte: ['On souffle. Une minute, pas deux.', 'Écoute. Ils sont derrière cette paroi.'],
  },
  marcus: {
    chute: ['Tu nous as fait peur. Ne refais jamais ça sans moi.', 'J’étais devant. C’est ma place. Quelqu’un devait y être.', '{X} est tombé{e}, et moi j’étais où ? Voilà ce que je me demande.'],
    sauve: ['On ne laisse personne. Tu l’aurais fait aussi.', 'On m’a porté. Moi. J’ai détesté ça, et j’ai failli pleurer.', 'On a ramené {X}. C’est ça, un camp. Rien d’autre.'],
    niveau: ['Regardez-moi ça ! Niveau {n} ! Je le savais !', 'Je me sens capable de tous vous porter. Ne me tentez pas.', 'Tu as vu {X} ? Je veux que tout le monde ait vu {X}.'],
    scarab: ['Un Scarabée ! Et tu nous dis ça comme ça ?', 'Je l’ai tenu, les autres ont frappé. Écris-le comme ça.', '{X} a eu un Scarabée. Demain, tout le monde voudra le sien. Il faudra les calmer.'],
    toit: ['Une Cabane de plus. Bientôt ce sera une rue.', 'Ma porte n’a pas de verrou. C’est fait exprès.', '{X} dort au sec. J’en ai compté un{e} de moins dehors.'],
    arme: ['Bien. Maintenant, tu restes à ma gauche.', 'Une épée. J’aurais préféré une charrue, mais bon.', '{X} est armé{e}. Je {le} prends dans la ligne dès demain.'],
    don: ['Tu vois ? Il fait partie du groupe. Il ne le sait pas encore.', 'Elias m’a tendu la main. Je n’ai pas su quoi dire.', 'Elias a aidé {X}. Il se croit seul, mais regarde ce qu’il fait.'],
    refus: ['Viens avec nous. Chez nous, personne ne passe d’examen.', 'Il a ses raisons. J’aimerais juste qu’il les dise.', 'Elias a laissé {X} derrière. J’irai lui parler. Calmement.'],
    faim: ['Prends mon bol. Je te dis de le prendre.', 'J’ai donné ma part. Ça va. Ça ira.', '{X} n’a pas mangé. Qui a une Essence ? Une seule !'],
    mort: ['', '', 'J’ai dit « on y va », ce matin-là. C’est moi qui l’ai dit.'],
    bon: ['Voilà ! C’est ça que je veux entendre.', 'On avance. Tous. C’est tout ce que je demande.', 'Tu vois ? Je te l’avais dit, le premier jour.'], mauvais: ['On en parlera ce soir. Tous ensemble.', 'C’est à moi que ça revient. Pas à toi.', 'Demain, on y retourne à plusieurs. Personne seul.'],
    va: ['Tout le monde est entier, chez toi ?', 'On tient ce couloir. Passe, on te couvre.'], gagne: ['Personne de blessé ! Tu entends ? Personne !'], blesse: ['Un peu de casse. On rentre doucement.'], aide: ['Elias ! Par ici, vite !'], tiens: ['Ne discute pas. Prends ça.'],
    retour: ['Vous voilà. Tous ? Tous. Bien.', 'Doucement, je te tiens. Je te tiens.'], duel: ['Bouclier haut ! Voilà, comme ça.', 'Bien ! Encore une fois, et on mange.'], soin: ['Serre les dents. J’ai presque fini.'], halte: ['On s’assoit. Tout le monde boit, tout le monde respire.', 'Regardez-vous. Il y a dix jours, on courait.'],
  },
  arthur: {
    chute: ['Je ne t’ai pas porté{e} assez vite. Pardon.', 'Je suis tombé comme un arbre, il paraît. J’aurais aimé voir ça.', '{X} ne pèse rien, quand on {le} porte. C’est ça qui fait peur.'],
    sauve: ['Tu serres fort, quand tu as peur. J’ai encore la marque.', 'Il a fallu s’y mettre à plusieurs, non ? Désolé pour vos dos.', 'On a ramené {X}. J’ai marché derrière, au cas où.'],
    niveau: ['Eh bien. Il va falloir que je lève la tête pour te parler.', 'J’ai cassé ma cuillère, ce matin. Sans faire exprès.', '{X} a changé. {Il} se tient plus droit{e}.'],
    scarab: ['Ça résonne jusque dans les dents, hein ?', 'C’est comme cogner une porte. À la fin, elle s’ouvre.', '{X} a ouvert un Scarabée. Je n’en reviens pas.'],
    toit: ['Si la poutre grince, appelle-moi. J’ai l’oreille.', 'Je me cogne à la porte tous les matins. J’adore cette porte.', '{X} a une Cabane. J’ai proposé de porter les meubles. Il n’y a pas de meubles.'],
    arme: ['Attention aux doigts. Je dis ça, j’en ai de gros.', 'Elle est lourde. Enfin quelque chose à ma taille.', '{X} s’est armé{e}. Il faudrait que quelqu’un aiguise tout ça.'],
    don: ['Il a bon cœur, Elias. Il le range, c’est tout.', 'Il m’a donné ça sans me regarder. J’ai fait semblant de ne pas voir.', 'Elias a pensé à {X}. Ça m’a fait du bien, à moi aussi.'],
    refus: ['Il a dit non ? Viens casser des cailloux avec moi. Ça aide.', 'Pas de souci. J’ai de quoi faire ici.', '{X} avait mis ses bottes, et Elias a dit non. J’ai eu de la peine.'],
    faim: ['Tiens. J’ai de la réserve, regarde-moi.', 'Mon ventre parle plus que moi, en ce moment.', '{X} a faim et ne le dit pas. Je connais ça.'],
    mort: ['', '', 'Je l’ai porté{e} jusqu’ici. Je crois que je l’ai encore sur l’épaule.'],
    bon: ['Ah ! Ça, ça me fait plaisir.', 'Tu vois, on n’est pas si mauvais.', 'Je vais sourire toute la soirée, moi.'], mauvais: ['Ah. … Ah.', 'J’aurais dû être devant.', 'Je n’ai pas les mots. Je peux rester là, si tu veux.'],
    va: ['Belle journée. Enfin, façon de parler.', 'Attention, ça glisse, par là.'], gagne: ['Il m’a mordu l’épaule. Il s’est cassé une dent.'], blesse: ['Ça pique. C’est bon signe, non ?'], aide: ['Je les tiens ! Mais pas toute la journée !'], tiens: ['Prends-le. Moi, je cicatrise.'],
    retour: ['Entier{e} ? Entier{e}. Ouf.', 'Appuie-toi sur moi. Plus fort que ça.'], duel: ['Tape. N’aie pas peur, tape.', 'Joli. Je l’ai presque senti.'], soin: ['J’ai de grosses mains, mais je fais attention.'], halte: ['Je m’assois. La pierre va me détester.', 'Quelqu’un veut mon morceau ? Non ? Sûr ?'],
  },
  romy: {
    chute: ['Tu es tombé{e}. Tu t’es relevé{e}. Voilà.', 'J’ai déjà eu pire.', '{X} saigne encore. {Il} fait semblant que non.'],
    sauve: ['Tu as eu de la chance.', 'Je n’avais rien demandé.', 'On a porté {X}. Moi, personne ne m’aurait portée. Avant.'],
    niveau: ['Je l’ai senti. L’air a bougé.', 'C’est chaud. À l’intérieur.', '{X} n’a plus la même ombre.'],
    scarab: ['Il a crié ?', 'Il a fini par se retourner. J’ai attendu.', '{X} en a tué un. Un gros. Bien.'],
    toit: ['Un toit. Pour quoi faire ?', 'Je n’y dors pas. J’y pose mes lames.', '{X} a une porte à fermer, maintenant.'],
    arme: ['Montre le fil. … Non. Donne, je vais l’aiguiser.', 'Rouillée. Ça fait plus mal.', '{X} tient sa lame comme une cuillère.'],
    don: ['Il te l’a donné. Garde-le.', 'Je ne lui dois rien. … Si.', 'Elias a donné quelque chose à {X}. Je l’ai vu hésiter avant.'],
    refus: ['Il a dit non. Descends quand même.', '…', '{X} attendait un oui. Il ne faut rien attendre.'],
    faim: ['Mange. Je n’ai pas faim.', 'Ça passe. Au bout de trois jours, on n’y pense plus.', '{X} a faim. Ça sent la peur, la faim.'],
    mort: ['', '', 'Sa lame est encore là. Je l’ai nettoyée.'],
    bon: ['Bien.', 'Hm.', 'J’ai presque souri. Tu as vu ?'], mauvais: ['…', 'Demain, j’irai les chercher. Ceux qui ont fait ça.', 'Ne dis rien.'],
    va: ['Toi.', 'Il en reste deux, au fond. Je te les laisse.'], gagne: ['Fini.'], blesse: ['Ce n’est pas mon sang. Pas tout.'], aide: ['Elias. Maintenant.'], tiens: ['Tiens. Vite.'],
    retour: ['Tu es revenu{e}.', 'Assieds-toi. Donne ton bras.'], duel: ['Plus vite.', 'Tu es mort{e}. Recommence.'], soin: ['Ça va brûler. Bien.'], halte: ['Je surveille. Asseyez-vous.', 'Silence. … Non. Rien.'],
  },
  jax: {
    chute: ['T’as mangé la poussière ! Ça arrive même aux meilleurs. Enfin, à toi.', 'J’ai glissé. J’AI GLISSÉ. Il y avait de la gelée partout !', '{X} s’est fait avoir. Moi, à sa place, j’aurais chargé.'],
    sauve: ['On t’a porté comme un sac. Un joli sac.', 'J’allais me relever. Dans deux secondes. Trois.', 'Ils ont ramené {X}. Franchement ? J’ai couru aussi. Le répète pas.'],
    niveau: ['Quoi ? AVANT MOI ? … Bon. Bravo. Bravo !', 'Vous avez vu cette lumière ? C’était MOI, cette lumière !', '{X} a pris un niveau. Demain, j’en prends deux.'],
    scarab: ['Un Scarabée ? Tout{e} seul{e} ? Raconte ! Non, raconte pas, ça m’énerve.', 'CRAC ! Comme une noix ! Vous auriez dû entendre ça !', '{X} a eu un Scarabée. Je vais en avoir un plus gros.'],
    toit: ['Sympa, ta cabane. La mienne aura deux étages.', 'J’ai déjà cassé la table. Je m’entraînais.', '{X} fait la poussière chez {lui}, maintenant. On aura tout vu.'],
    arme: ['Enfin du métal ! Frappe fort, réfléchis après.', 'Regarde-moi cette hache. REGARDE-LA.', '{X} a une arme. {Il} n’ose pas la salir.'],
    don: ['Il t’a fait un cadeau ? À moi, il me fait des remarques.', 'Il m’a filé un coup de main. J’en avais pas besoin. … Un peu.', 'Elias gâte {X}. C’est bien. C’est très bien. Je dis rien.'],
    refus: ['Il t’a dit non ? On s’en fiche, viens, on y va tous les deux !', 'Il a peur que je lui fasse de l’ombre, c’est tout.', 'Elias a refusé {X}. Moi, il m’a refusé aussi. On devrait fonder un club.'],
    faim: ['Mange, bon sang. Tu tiens plus debout.', 'J’ai pas faim. J’ai JAMAIS faim. … Il reste du pain ?', '{X} a rien mangé. Moi non plus, remarque.'],
    mort: ['', '', 'J’ai crié son nom dans le gouffre. Il a répondu avec ma voix.'],
    bon: ['HA ! Ça, c’est du bon !', 'Pas mal. Presque aussi bien que moi.', 'Ça s’arrose. Avec quoi ? On s’en fiche !'], mauvais: ['Fichu trou. Fichu, fichu trou.', 'Je vais taper quelque chose.', 'Parle d’autre chose. Vite.'],
    va: ['Hé ! C’est MON couloir, ici !', 'T’en es à combien ? Non, dis rien. Je suis devant.'], gagne: ['T’as vu ça ? Dis-moi que t’as vu ça !'], blesse: ['Rien ! Une égratignure ! Aïe. Rien !'], aide: ['Bon, d’accord, là, je veux bien un coup de main !'], tiens: ['Prends, et fais pas cette tête.'],
    retour: ['Ah ! Quand même ! J’allais descendre te chercher !', 'T’es dans un état… Qui t’a fait ça ? Je vais le trouver.'], duel: ['Allez ! Frappe ! T’appelles ça frapper ?', 'Aïe ! … J’ai rien senti !'], soin: ['Bouge pas. J’ai dit bouge pas !'], halte: ['Déjà ? Je commençais à m’amuser.', 'Cinq minutes. Après, on tape.'],
  },
  victor: {
    chute: ['Une chute sur quatre arrive en remontant. Je te l’avais dit ? Non ? Pardon.', 'J’ai mal estimé la distance. De quarante centimètres.', '{X} est tombé{e}. J’ai refait le calcul trois fois. Il était juste. C’est ça qui m’inquiète.'],
    sauve: ['Statistiquement, tu ne devrais pas être ici. Je suis content que tu y sois.', 'Ils ont couru vers moi. Aucun modèle ne prévoyait ça.', '{X} est rentré{e} à dos d’homme. Je l’ai ajouté au registre : « secours ».'],
    niveau: ['Niveau {n} ! Donne-moi tes mesures. Toutes. Assieds-toi.', 'La courbe s’est brisée, puis elle est repartie plus haut. C’est exactement ce que dit le Module.', '{X} a franchi le palier. Cela change nos chances. En bien.'],
    scarab: ['Cinquante Essences ! Tu as noté l’angle d’attaque ?', 'Vingt-deux carreaux. Le vingt-deuxième était le bon.', '{X} a vaincu un Scarabée. Il en reste neuf. Je les ai numérotés.'],
    toit: ['Un toit réduit de moitié les blessures du matin. Enfin, je crois.', 'J’ai de quoi écrire, et un mur pour m’adosser. Je n’ai besoin de rien d’autre.', '{X} a son toit. Nous sommes un village, techniquement.'],
    arme: ['Prends-en soin. Elle vaut cinq repas.', 'Je peux enfin être utile de loin. C’est ma distance préférée.', '{X} est armé{e}. Nos chances montent. Un peu.'],
    don: ['Elias t’a aidé{e}. Tu sais qu’il ne note jamais ce qu’il donne ?', 'J’ai inscrit ma dette envers Elias. Il a ri. Enfin, presque.', 'Elias a donné à {X}. C’est irrationnel. Et ça marche.'],
    refus: ['Son refus n’est pas définitif. Rien ne l’est, ici.', 'Il a dit non. J’ai vérifié ses raisons : elles tiennent.', 'Elias n’a pas pris {X}. Il se trompe rarement. Rarement.'],
    faim: ['Tu perds la moitié de ta Force. Mange. C’est écrit noir sur blanc.', 'J’ai oublié de manger. Vraiment oublié. Je lisais.', '{X} n’a plus d’Essence. Le Module, lui, compte quand même.'],
    mort: ['', '', 'La ligne a changé, dans le Module. À la seconde même. Je l’ai vue changer.'],
    bon: ['Parfait. Je l’écris.', 'C’est mieux que prévu. Je n’aime pas dire ça, mais c’est mieux.', 'Intéressant. Très intéressant.'], mauvais: ['Laisse-moi refaire le calcul.', 'Je n’ai pas de chiffre pour ça.', 'On aurait pu le prévoir. J’aurais pu.'],
    va: ['Dix-sept pas jusqu’au prochain. Vérifie, si tu veux.', 'Ne prends pas à gauche. Je t’expliquerai.'], gagne: ['Zéro blessé. C’est presque élégant.'], blesse: ['Le rapport bénéfice-risque est… discutable.'], aide: ['Elias ! Mes chiffres ne prévoyaient pas ça !'], tiens: ['Prends. Tu me rembourseras. Non, oublie.'],
    retour: ['Quatre minutes de retard. J’ai compté.', 'Allonge-toi. Dis-moi ce que tu as vu, ça occupe.'], duel: ['Position suivante. Non, l’autre pied.', 'Ton temps de réaction s’améliore. Continue.'], soin: ['J’ai lu comment faire. Une fois.'], halte: ['Pause. Laissez-moi dessiner ce couloir.', 'Si l’on m’écoute, c’est à droite. On ne m’écoute jamais.'],
  },
  silas: {
    chute: ['Il fallait partir plus tôt. Il faut toujours partir plus tôt.', 'Je n’ai pas vu celui de derrière. Je regarde toujours derrière, pourtant.', '{X} est resté{e} trop longtemps. C’est toujours comme ça que ça arrive.'],
    sauve: ['Tu en vaux la peine, apparemment.', 'Personne n’était obligé. J’essaie de comprendre.', 'Ils sont retournés chercher {X}. Je serais parti, moi. Enfin… je crois.'],
    niveau: ['Félicitations. Les gros morceaux vont te viser en premier, maintenant.', 'Je vois dans le noir, un peu. Je vois surtout les sorties.', '{X} est passé{e} au Niveau {n}. Je vais marcher derrière {lui}.'],
    scarab: ['Et tu es resté{e} jusqu’au bout ? Pourquoi ?', 'Je lançais, je reculais. Il a fini par se lasser de vivre.', '{X} a tenu face à un Scarabée. Je n’aurais pas parié.'],
    toit: ['Une seule porte ? Fais-en une deuxième. Crois-moi.', 'J’ai compté les planches. Il y en a trois qui s’enlèvent.', '{X} dort derrière un mur. C’est bien, un mur. Ça retarde.'],
    arme: ['Garde-la sur toi la nuit. Toujours.', 'Je préfère les armes qu’on lâche avant d’être touché.', '{X} a une arme. {Il} se croit à l’abri, maintenant.'],
    don: ['Et il a demandé quoi, en échange ? … Rien ? Vraiment rien ?', 'Il m’a aidé. Je cherche encore pourquoi.', 'Elias donne sans compter. Ou il compte très loin.'],
    refus: ['Au moins, il est honnête.', 'Je m’y attendais. On n’est jamais déçu, comme ça.', 'Elias n’a pas voulu de {X}. {Il} a regardé la sortie en premier. Moi aussi, je l’ai vu.'],
    faim: ['J’ai caché un quignon. Ne dis pas où.', 'J’ai appris à ne pas avoir faim. Avant. Je ne sais plus où.', '{X} n’a rien. Personne n’a rien dit. Je le dis.'],
    mort: ['', '', 'Il y avait une sortie. À six pas. Je la voyais. J’aurais dû crier.'],
    bon: ['Tant mieux. Tant que ça dure.', 'Bon. Ça fait une raison de rester.', 'Je ne m’y attendais pas. C’est rare.'], mauvais: ['Je l’avais senti. Je n’ai rien dit.', 'Ça aurait pu être nous.', 'On devrait fermer la porte.'],
    va: ['Je ne fais que passer.', 'Par là, ça sent le Rat. Enfin, plus que d’habitude.'], gagne: ['On s’en sort bien. Partons avant que ça change.'], blesse: ['Je t’avais dit qu’on restait trop.'], aide: ['Là ! Derrière toi ! Derrière NOUS !'], tiens: ['Prends-le avant que je change d’avis.'],
    retour: ['Tu es revenu{e}. J’avais parié que non. Content de perdre.', 'Qui t’a laissé{e} dans cet état ?'], duel: ['Je préférerais qu’on fasse semblant.', 'Et là, tu cours. C’est ça, la leçon.'], soin: ['Je fais vite. Je n’aime pas voir ça.'], halte: ['Je m’assois près du couloir. Comme ça.', 'Trois issues. On est bien, ici.'],
  },
  simon: {
    chute: ['Tu… tu vas bien ? Tu es sûr{e} ? Vraiment ?', 'J’ai entendu un bruit mou, et c’était moi.', '{X} est tombé{e}. Si même {lui} tombe… moi, qu’est-ce que je fais ici ?'],
    sauve: ['J’ai prié. Je ne sais pas qui. Quelqu’un a dû écouter.', 'Quelqu’un est revenu. Pour moi ! Pour MOI !', 'Ils ont ramené {X} ! Je n’ai pas dormi, j’attendais.'],
    niveau: ['C’est toi qui brillais ? C’était beau. Ça m’a fait moins peur.', 'Moi ? Niveau {n} ? Il y a une erreur. Il y a forcément une erreur.', '{X} est devenu{e} fort{e}. On est un peu plus en sécurité, non ?'],
    scarab: ['Un Scarabée… Et tu en parles debout ?', 'J’avais les yeux fermés. Presque tout le temps.', '{X} a tué une montagne. Une montagne avec des pattes !'],
    toit: ['Je peux passer, le soir ? Juste cinq minutes ?', 'J’ai une porte. Une vraie. Je l’ai fermée quatre fois, pour voir.', '{X} a une Cabane. On voit la lumière, d’ici. C’est joli.'],
    arme: ['Ne la pointe pas vers moi, s’il te plaît…', 'Le bouclier, c’est bien. On est derrière.', '{X} a une arme. {Il} l’a posée loin de son lit. Je ferais pareil.'],
    don: ['Il est gentil, Elias. Je le dis depuis le début !', 'Il m’a aidé. Il n’a même pas soupiré.', 'Elias a pensé à {X}. Peut-être qu’il pensera à moi, après.'],
    refus: ['Il a dit non ? À moi aussi. On peut être tristes à deux.', 'Ce n’est rien. Je n’étais pas prêt. Je ne suis jamais prêt.', 'Elias n’a pas emmené {X}. Et {il} est plus fort{e} que moi…'],
    faim: ['J’ai gardé la moitié de ma soupe. Tiens. Si, si.', 'J’ai rêvé de pain. Toute la nuit. Du pain avec de la croûte.', '{X} a faim. Je connais ce regard. Je l’ai tous les matins.'],
    mort: ['', '', 'J’ai posé son bol avec les autres. Je n’arrive pas à le ranger.'],
    bon: ['C’est vrai ? C’est vraiment vrai ?', 'Oh. Ça fait du bien, une bonne nouvelle.', 'Je vais le répéter à tout le monde !'], mauvais: ['Je ne veux pas savoir. Si. Non.', 'Et si c’est nous, demain ?', 'Reste un peu. S’il te plaît.'],
    va: ['C’est toi ! J’ai cru que… c’est toi. Ouf.', 'On va où, là ? On remonte bientôt ?'], gagne: ['On a réussi ? On a réussi !'], blesse: ['Il m’a touché. Il m’a touché ! C’est grave ?'], aide: ['Elias ! ELIAS !'], tiens: ['Tiens, c’est mon dernier. Mais prends-le.'],
    retour: ['Tu es là ! Il reste de la soupe. J’en ai gardé.', 'Oh non. Oh non non non. Assieds-toi.'], duel: ['Pas trop fort, hein ? Pas trop fort !', 'J’ai paré ? J’ai paré !'], soin: ['Je tremble, mais je sais faire. Regarde ailleurs.'], halte: ['On peut s’arrêter ? On s’arrête ? Merci.', 'On entend quelque chose, ou c’est mon cœur ?'],
  },
  leo: {
    chute: ['Tu as vu quoi, quand tu es tombé{e} ? Une lumière ? Un passage ?', 'J’ai vu le plafond de très près. Il n’y a pas de trou, dedans.', '{X} est tombé{e} près du couloir nord. Il n’est même pas sur mon plan.'],
    sauve: ['On t’a sorti{e} de là. Tu vois qu’il existe des sorties.', 'Ils m’ont tiré par les pieds. Meilleure sortie de ma vie.', 'On a sorti {X} de là. C’est la seule sortie qu’on ait trouvée, pour l’instant.'],
    niveau: ['Tu dois voir plus loin, maintenant. Tu vois quoi ?', 'J’ai couru jusqu’au bord du monde et je n’étais même pas essoufflé.', '{X} a grandi. Je lui ai demandé de regarder l’horizon pour moi.'],
    scarab: ['Est-ce qu’il gardait quelque chose ? Une porte ?', 'La lance est longue. J’ai béni chaque centimètre.', '{X} a tué un des gardiens. Ils gardent bien quelque chose, non ?'],
    toit: ['Tu as mis la porte de quel côté ? Moi, vers l’horizon.', 'J’ai une fenêtre. Elle donne sur rien. Je la regarde quand même.', '{X} s’installe. Ça veut dire qu’on reste, tu crois ?'],
    arme: ['Bien. Maintenant, on peut aller voir plus loin.', 'Avec ça, je peux sonder les murs. Et les Rats.', '{X} a une arme. On pourrait explorer l’est, maintenant.'],
    don: ['C’est Elias ? Il a dit quelque chose sur la sortie ?', 'Il m’a aidé. Un jour, je lui montrerai le chemin.', 'Elias a aidé {X}. Il doit savoir qu’on aura besoin de tout le monde.'],
    refus: ['Il finira par dire oui. Il faut demander tous les jours.', 'J’ai demandé, il a dit non. J’ai mis une marque sur mon mur.', 'Elias n’a pas pris {X}. Il a peut-être vu quelque chose, en bas.'],
    faim: ['On ne trouve rien, le ventre vide. J’ai essayé.', 'J’ai marché au lieu de manger. Je confonds, parfois.', '{X} n’a rien mangé. Dehors, il y aura des arbres. Avec des fruits.'],
    mort: ['', '', 'Peut-être que c’était ça, sa sortie. Non. Non, je ne veux pas croire ça.'],
    bon: ['Tu vois ! Tout finit par s’ouvrir !', 'Je l’ajoute à la carte.', 'C’est un signe. Je crois aux signes, maintenant.'], mauvais: ['On n’aurait pas dû rester si longtemps ici.', 'Il faut trouver la sortie. Vite.', 'Je vais marcher un peu.'],
    va: ['Tu n’as pas vu de courant d’air, par là ?', 'Ce couloir tourne. Ils tournent tous.'], gagne: ['Le passage est libre ! On continue ?'], blesse: ['Je boite, mais je boite vers la sortie.'], aide: ['Elias ! Ils sont entre nous et le voile !'], tiens: ['Prends ça. On sort tous, ou personne.'],
    retour: ['Alors ? Il y avait une porte ?', 'Appuie-toi sur la lance. Elle sert enfin à quelque chose.'], duel: ['Attends, attends ! … D’accord, vas-y.', 'Je recule, mais c’est une tactique !'], soin: ['Tiens bon. Je connais le nœud, c’est celui de mes piquets.'], halte: ['Je marque l’endroit. Trois pierres.', 'Si on creusait, là ? Non ? Juste un peu ?'],
  },
  sarah: {
    chute: ['Laisse-moi voir. Je ne regarde pas le sang, je regarde ton visage.', 'J’ai eu froid, d’un coup. Comme le premier jour.', '{X} est tombé{e}. J’ai lavé ses bandes. L’eau ne redevenait pas claire.'],
    sauve: ['Tu as parlé, cette nuit. Tu as dit merci plusieurs fois.', 'J’ai entendu vos voix de très loin. Je les ai suivies.', '{X} respire bien. Je suis allée écouter trois fois.'],
    niveau: ['Tu es brûlant{e}… Non. C’est autre chose. C’est beau.', 'Pour la première fois, je n’ai plus froid.', '{X} rayonne. Pour de vrai. Je me suis réchauffé les mains.'],
    scarab: ['Et toi, tu n’as rien ? Montre. Montre-moi.', 'J’ai tenu. Je ne sais pas comment. J’ai tenu.', '{X} est rentré{e} en riant. J’ai quand même vérifié ses côtes.'],
    toit: ['J’ai mis une couverture devant ta porte.', 'J’ai fait deux lits. On ne sait jamais qui aura besoin.', '{X} n’aura plus froid la nuit. C’est tout ce que je voulais entendre.'],
    arme: ['Promets-moi de la garder pour les bêtes.', 'Un bâton, ça sert aussi à marcher. Je préfère le voir comme ça.', '{X} a une arme. J’ai préparé des bandes, au cas où.'],
    don: ['Il t’a aidé{e} ? Dis-le-lui. On oublie de le lui dire.', 'Elias a vu que je tremblais. Il n’a rien dit. Il a juste aidé.', 'Elias a aidé {X}. Il a l’air fatigué, tu ne trouves pas ?'],
    refus: ['Viens t’asseoir. Tu y retourneras quand tu seras prêt{e}.', 'Je comprends. Je ralentis tout le monde.', '{X} est resté{e} au bord du gouffre un moment, après. J’y suis allée.'],
    faim: ['Bois d’abord. Doucement. Voilà.', 'Il y avait plus maigre que moi. J’ai donné ma part.', '{X} cache qu’{il} a faim. {Il} rit trop fort.'],
    mort: ['', '', 'J’ai gardé ses bandes. Je sais que ça ne sert à rien.'],
    bon: ['Oh, merci. Merci de me l’avoir dit.', 'Ça me réchauffe, d’entendre ça.', 'Je vais mieux dormir.'], mauvais: ['Où est-ce qu’{il} a mal ? J’y vais.', 'Il faut de l’eau. Il faut toujours de l’eau.', 'Donne-moi ta main. Juste un instant.'],
    va: ['Tu es pâle. Tu dors, au moins ?', 'Fais attention à toi. Vraiment.'], gagne: ['Personne n’a rien ? Montrez-moi vos mains.'], blesse: ['Ce n’est pas profond. Je crois. Ne me fais pas regarder.'], aide: ['Elias ! On a besoin de toi !'], tiens: ['Laisse-moi faire. Ça va aller.'],
    retour: ['Te voilà. Respire. C’est fini.', 'Ne parle pas. Je m’occupe de tout.'], duel: ['Je n’aime pas ça. Mais continue.', 'Pardon ! Je t’ai fait mal ?'], soin: ['Regarde-moi. Pas ta jambe. Moi.'], halte: ['Montrez-moi vos bras. Tous. Oui, toi aussi.', 'On s’assoit un peu ? J’ai de l’eau.'],
  },
};

/* ---------- conversations écrites pour deux personnes précises. Une seule fois chacune, dans l'ordre. si : condition facultative (o = les deux, dans l'ordre du nom) ---------- */
const PAIRES = {
  marcus_arthur: [
    ['marcus:Combien tu portes, là ?', 'arthur:Je ne sais pas. Deux Simon.', 'marcus:Et tu pourrais en porter trois ?', 'arthur:Si le troisième arrête de bouger, oui.'],
    ['arthur:Tu ne dors pas beaucoup, Marcus.', 'marcus:Je dors debout. C’est plus rapide.', 'arthur:Cette nuit, c’est moi qui compte les lits. D’accord ?', 'marcus:… D’accord. Dix. Il doit y en avoir dix.'],
    ['marcus:Si un jour je ne peux plus mener…', 'arthur:Tu ne sais même pas t’asseoir. Alors t’arrêter…', 'marcus:Je suis sérieux.', 'arthur:Moi aussi. Mange.'],
  ],
  marcus_simon: [
    ['marcus:Tu tiens ton bouclier comme une porte.', 'simon:C’est mal ?', 'marcus:Non. Une porte, ça protège une maison.'],
    ['simon:Pourquoi tu m’attends toujours ?', 'marcus:Parce que tu arrives toujours.', 'simon:… En retard.', 'marcus:En retard, c’est arriver.'],
  ],
  marcus_leo: [
    ['leo:Si je trouve la sortie, tu viens ?', 'marcus:Si tout le monde sort, oui. En dernier.', 'leo:En dernier ? Mais la porte pourrait se refermer !', 'marcus:C’est bien pour ça que ce sera moi.'],
  ],
  marcus_jax: [
    ['marcus:Dans une ligne, personne ne sort de la ligne.', 'jax:Une ligne, c’est pour les gens qui ont peur.', 'marcus:J’ai peur tous les jours, Jax.', 'jax:… Ah.'],
    ['jax:Tu me surveilles, ou quoi ?', 'marcus:Oui.', 'jax:Au moins, t’es franc.', 'marcus:Je surveille ceux que je n’ai pas envie de porter.'],
  ],
  marcus_maya: [
    ['marcus:Tu pourrais leur apprendre. Ils t’écouteraient.', 'maya:Ils me ralentiraient.', 'marcus:Un mois à dix, c’est plus loin qu’un an toute seule.', 'maya:Tu as fait le calcul ?', 'marcus:Non. J’ai juste regardé.'],
  ],
  marcus_sarah: [
    ['sarah:Ta main tremble.', 'marcus:Elle fait ça quand tout va bien. Quand ça va mal, elle s’arrête.', 'sarah:Donne-la-moi quand même.'],
  ],
  marcus_romy: [
    ['marcus:Il reste une place, dans le groupe.', 'romy:Il en reste toujours une ?', 'marcus:Je la garde.', 'romy:… Garde-la.'],
  ],
  marcus_victor: [
    ['victor:J’ai calculé la meilleure formation. Tu es au centre.', 'marcus:Je suis devant.', 'victor:Devant, tu tombes en premier.', 'marcus:C’est l’idée, Victor.'],
  ],
  arthur_jax: [
    ['jax:Bras de fer ?', 'arthur:Tu as perdu hier.', 'jax:Hier, j’étais fatigué.', 'arthur:Tu étais fatigué avant-hier aussi.'],
    ['arthur:Tu cries quand tu frappes. Pourquoi ?', 'jax:Ça leur fait peur !', 'arthur:Ils sont sourds, les Slimes.', 'jax:… Ça leur fait peur QUAND MÊME.'],
  ],
  arthur_maya: [
    ['maya:Tu encaisses des coups que tu pourrais éviter.', 'arthur:Si je les évite, ils vont sur quelqu’un d’autre.', 'maya:…', 'maya:Je n’avais pas compté ça.'],
  ],
  arthur_simon: [
    ['simon:Ça fait quoi, d’être fort ?', 'arthur:On te demande de porter des choses.', 'simon:Moi, on ne me demande jamais rien.', 'arthur:Tiens. Porte ça. Voilà. Merci.'],
    ['arthur:Tu as rangé les bols par taille ?', 'simon:Par personne.', 'arthur:Lequel est le mien ?', 'simon:Celui qui est fendu. Tu le serres trop.'],
  ],
  victor_silas: [
    ['silas:Combien de sorties, dans le Dédale ?', 'victor:Deux. L’entrée, et la suite.', 'silas:Alors ça ne fait qu’une sortie.', 'victor:… Techniquement, oui.'],
    ['victor:Tu ne parles jamais d’avant.', 'silas:Personne ne se souvient d’avant.', 'victor:Toi, tu fais comme si.', 'silas:J’ai des habitudes dont je ne connais pas la raison. C’est pire.'],
    ['victor:Tu lances mieux que moi. Quel est ton secret ?', 'silas:Je m’imagine que c’est la dernière lame.', 'victor:Et quand c’est vraiment la dernière ?', 'silas:Je ne la lance pas.'],
  ],
  victor_sarah: [
    ['sarah:Qu’est-ce qu’il y a d’écrit, sur celle-là ?', 'victor:La même chose que partout. « Quota ». « Projet ». « Échec ».', 'sarah:Il n’y a pas un mot gentil ?', 'victor:J’ai cherché. Il y a « Succès ». C’est ce que j’ai trouvé de mieux.'],
  ],
  silas_sarah: [
    ['sarah:Tu t’assois toujours près de la porte.', 'silas:Toi, toujours près des lits.', 'sarah:On surveille tous les deux quelque chose.'],
  ],
  maya_romy: [
    ['maya:Tu respires mal, quand tu attaques.', 'romy:Je ne respire pas, quand j’attaque.', 'maya:C’est ce que je dis.'],
    ['romy:Pourquoi tu dors près de ma porte ?', 'maya:Le sol est plus plat.', 'romy:Il est pareil partout.', 'maya:Alors c’est pour autre chose.'],
    ['maya:Si tu descends seule, dis-moi au moins par où.', 'romy:Pour que tu me suives ?', 'maya:Pour que je sache où chercher.', 'romy:… Couloir ouest.'],
  ],
  maya_jax: [
    ['maya:Ta hache part trois dixièmes trop tard.', 'jax:Et ta langue, trois dixièmes trop tôt !', 'maya:Tu progresses. C’était presque drôle.'],
  ],
  simon_leo: [
    ['leo:J’ai planté un piquet de plus. Vers le nord.', 'simon:Et derrière le piquet, il y a quoi ?', 'leo:Pour l’instant ? Le piquet suivant.'],
    ['simon:Tu crois que quelqu’un nous cherche, dehors ?', 'leo:J’en suis sûr.', 'simon:Comment tu peux en être sûr ?', 'leo:Parce que moi, je nous cherche.'],
    ['simon:Si tu pars, tu me préviens ?', 'leo:Si je pars, tu viens.', 'simon:Même si j’ai peur ?', 'leo:Surtout si tu as peur. Tu vois les dangers avant tout le monde.'],
  ],
  simon_sarah: [
    ['simon:Comment tu fais ? Avec le sang ?', 'sarah:Je pense à autre chose.', 'simon:À quoi ?', 'sarah:À quelqu’un qui ouvre les yeux.'],
    ['sarah:Tu chantais, ce matin.', 'simon:Moi ? Non. Je… Peut-être.', 'sarah:Continue. Les blessés aimaient bien.'],
  ],
  leo_sarah: [
    ['leo:S’il y avait une porte, là, maintenant, tu la prendrais ?', 'sarah:Il y a quelqu’un d’allongé ?', 'leo:Je ne sais pas. Peut-être.', 'sarah:Alors non.'],
  ],
  romy_jax: [
    ['jax:T’en as eu combien, aujourd’hui ?', 'romy:Je ne compte pas.', 'jax:Plus que moi ?', 'romy:Oui.', 'jax:Tu viens de dire que tu comptais pas !'],
  ],
  romy_sarah: [
    ['sarah:Tu as du sang sur la joue.', 'romy:Ce n’est pas le mien.', 'sarah:Je peux quand même l’essuyer ?', 'romy:…', 'romy:Oui.'],
  ],
  romy_silas: [
    ['silas:Tu ne regardes jamais où est la sortie.', 'romy:Je regarde où est la bête.', 'silas:À nous deux, on ferait quelqu’un de normal.'],
  ],
  jax_simon: [
    ['jax:Bouh !', 'simon:AAH !', 'jax:Pardon. … Pardon. J’ai cru que ce serait drôle.', 'simon:C’était… un peu drôle.'],
  ],
  jax_silas: [
    ['jax:T’étais où, quand ça chauffait ?', 'silas:Là où ça ne chauffait pas.', 'jax:Lâche.', 'silas:Vivant.'],
  ],
  jax_victor: [
    ['victor:Tu as frappé onze fois à côté.', 'jax:Et la douzième ?', 'victor:La douzième a fendu le sol.', 'jax:Donc j’ai gagné contre le sol.'],
  ],
  victor_maya: [
    ['victor:Tes temps sont réguliers à deux centièmes près.', 'maya:Trois. J’ai ralenti hier.', 'victor:J’ai enfin quelqu’un avec qui parler.'],
  ],
  victor_leo: [
    ['leo:Le monde fait combien de pas ?', 'victor:J’en ai compté quatre-vingt-huit, d’un bord à l’autre.', 'leo:Et après le bord ?', 'victor:Après, le compte repart de l’autre côté. Je n’aime pas ce chiffre.'],
  ],
  arthur_sarah: [
    ['arthur:Je peux t’aider ? Je porte l’eau, si tu veux.', 'sarah:Tu devrais te reposer.', 'arthur:Porter de l’eau, c’est reposant. Elle ne mord pas.'],
  ],
  silas_leo: [
    ['silas:Tu cherches LA sortie. C’est ton erreur.', 'leo:Pourquoi ?', 'silas:Il en faut toujours deux. La première, tout le monde la connaît.'],
  ],
};

/* ---------- petites choses qu'on se dit près du feu, à table, en attendant : [celui qui ouvre, réponses possibles] ---------- */
const BRIBES = [
  ['On était dix devant une pierre. Regarde ça, maintenant.', ['Dix, et un drôle de type avec une stalagmite.', 'Je ne regarde pas. J’ai peur que ça disparaisse.', 'Il manque encore des fenêtres.']],
  ['Tu te souviens de quelque chose, toi ? D’avant ?', ['Non. Et toi non plus. Arrête de demander.', 'D’une odeur. Je ne sais pas de quoi.', 'Je me souviens que j’ai oublié. C’est tout.']],
  ['Il fait toujours ce gris, là-haut ?', ['Toujours. Même la nuit est grise.', 'Hier, il était un peu plus clair. Si, si.', 'On s’y fait. C’est ça qui m’inquiète.']],
  ['Tu crois qu’on versera assez, cette fois ?', ['On n’a pas le choix.', 'Si chacun met un peu, oui.', 'Demande au Module. Il adore cette question.']],
  ['Le feu, c’était une bonne idée.', ['C’était ma planche. Mais oui.', 'On se voit mieux. Je ne sais pas si c’est une bonne chose.', 'Personne ne dort loin, depuis.']],
  ['Elias mange quand, au juste ?', ['Quand personne ne regarde.', 'Il mange debout. Je l’ai vu.', 'Pose-lui la question. Moi, je n’ose pas.']],
  ['Dix jours tout seul. Tu aurais tenu, toi ?', ['Non.', 'Deux jours. Trois, en criant.', 'Je n’ai même pas envie d’y penser.']],
  ['Qu’est-ce qu’il y a, au deuxième étage ?', ['Pire.', 'Un voile. Et derrière, personne ne sait.', 'Peut-être un ciel.']],
  ['J’ai mal partout.', ['C’est que tu es vivant{e}.', 'Moi, c’est surtout là. Et là. Et là.', 'Demain, ce sera de la Robustesse.']],
  ['Écoute. On n’entend rien.', ['Justement. J’aime pas.', 'Si. Le gouffre. Il respire.', 'Profite. Ça ne dure jamais.']],
  ['Si on sort d’ici, tu fais quoi en premier ?', ['Je dors. Dans de l’herbe.', 'Je mange quelque chose qui a un goût.', 'Je cherche quelqu’un. Je ne sais pas qui.']],
  ['Combien de jours, déjà ?', ['{j}. J’ai tout marqué.', '{j}. Ou cent. Je ne sais plus.', 'Assez pour connaître ton rire.']],
];
/* ce qu'on entend le plus souvent : de quoi ne pas se répéter */
const ENCORE = {
  maya: { bon: ['Continue de raconter. J’écoute en travaillant.', 'C’est cohérent avec ce que j’ai vu.', 'Hm. Je n’aurais pas parié dessus.'], mauvais: ['Montre-moi où. Je veux comprendre.'], va: ['Trois Slimes derrière moi. Ils sont lents, prends ton temps.', 'Tu respires trop vite. Ralentis.', 'Je compte mes pas. Ne me fais pas perdre le fil.'], gagne: ['Propre. Presque trop.'], blesse: ['J’ai mal lu son épaule. Une fois.'], aide: ['Je peux en tenir un. Pas deux !'] },
  marcus: { bon: ['Ça, je le redirai ce soir, près du feu.', 'Bien. Très bien. Assieds-toi, raconte-moi tout.', 'On va finir par y arriver, tu sais.'], mauvais: ['Demain, je passe devant.'], va: ['Si tu vois Simon, dis-lui qu’on l’attend.', 'Tu manges avec nous, ce soir ?', 'Ça va, toi ? Réponds-moi vraiment.'], gagne: ['Beau travail. Tous. Même toi, là-bas !'], blesse: ['J’ai connu pire. Hier, par exemple.'], aide: ['À nous ! Restez groupés !'] },
  arthur: { bon: ['Je le savais. Enfin, je l’espérais.', 'Raconte encore, je n’ai pas tout suivi.', 'Voilà qui donne faim.'], mauvais: ['Je vais porter quelque chose. Ça m’aide à réfléchir.'], va: ['Pousse-toi un peu, je tiens toute la place.', 'J’ai trouvé un joli caillou. Regarde. Non ? Bon.', 'Si tu as besoin d’un mur, je suis là.'], gagne: ['Il est tombé plus doucement que moi, d’habitude.'], blesse: ['Je colle un peu. C’est la gelée.'], aide: ['Si quelqu’un passe par là… ce serait gentil !'] },
  romy: { bon: ['D’accord.', 'Tant mieux.', 'Je m’en doutais.'], mauvais: ['Où ?'], va: ['Tu fais du bruit.', 'Passe.', '… Salut.'], gagne: ['Suivant.'], blesse: ['Ça sèche.'], aide: ['Ils sont trop. Viens.'] },
  jax: { bon: ['Ouais ! OUAIS !', 'Raconte plus fort, qu’on t’entende du gouffre !', 'Bon. D’accord. Respect.'], mauvais: ['Qui a fait ça ? Je lui casse les dents.'], va: ['Reste derrière, c’est plus sûr. Pour toi, hein.', 'Quoi ? Je cours pas. J’avance vite.', 'Si tu vois ma hache… ah non, je l’ai.'], gagne: ['Et d’un ! Et de deux ! … C’était quoi, après ?'], blesse: ['C’est EUX que tu devrais plaindre !'], aide: ['Je gère ! JE GÈRE ! … Non, je gère pas !'] },
  victor: { bon: ['Attends, je prends une autre ardoise.', 'Cela confirme la tendance.', 'J’avais écrit l’inverse. J’efface avec plaisir.'], mauvais: ['Il me faudrait une ligne pour ça. Je n’en ai pas.'], va: ['Ce couloir mesure quarante-deux pas. Quarante et un, si l’on court.', 'Le sol sonne creux, ici. Je note.', 'Tu as cinq minutes ? Non. Évidemment.'], gagne: ['Treize secondes. Un record personnel.'], blesse: ['J’avais prévu une marge. Elle est épuisée.'], aide: ['Je recharge ! Il me faut six secondes ! Six !'] },
  silas: { bon: ['Profitons-en. Vite.', 'D’accord. Celle-là, je l’accepte.', 'Tu en es sûr{e} ? Bon.'], mauvais: ['J’ai compté les pas jusqu’à la porte. Par réflexe.'], va: ['Tu ne m’as pas vu. Merci.', 'Si tu entends courir, c’est moi.', 'La sortie est derrière toi. À titre d’information.'], gagne: ['Plus rien ne bouge. C’est comme ça que je les préfère.'], blesse: ['Il m’a eu de côté. J’avais regardé l’autre côté.'], aide: ['Je n’ai plus de lames ! Plus une !'] },
  simon: { bon: ['On devrait fêter ça ! Avec… avec de la soupe !', 'Tu crois que ça veut dire qu’on va s’en sortir ?', 'Répète. Je veux l’entendre deux fois.'], mauvais: ['On peut changer de sujet ? Vite ?'], va: ['Ne me dis pas ce qu’il y a derrière. Je préfère ne pas savoir.', 'Tu restes dans le coin ? Tu restes, hein ?', 'J’ai compté mes doigts. Ils y sont tous.'], gagne: ['C’est moi qui ai fait ça ? C’est moi !'], blesse: ['Je crois que je suis mort. Non ? Non. D’accord.'], aide: ['Au secours ! Je veux dire : si quelqu’un est libre !'] },
  leo: { bon: ['Je savais qu’il fallait continuer !', 'Et si c’était lié à la sortie ?', 'On avance ! Même sans bouger, on avance !'], mauvais: ['J’ai besoin d’air. Il n’y en a pas. C’est bien le problème.'], va: ['J’ai tapé sur ce mur. Il a répondu. Presque.', 'Tu vas vers le fond ? Dis-moi ce que tu vois !', 'Encore un cul-de-sac. J’en ai une collection.'], gagne: ['Ils gardaient quoi, à ton avis ? Regarde derrière !'], blesse: ['Il m’a eu à la jambe. Pas la bonne. Enfin, les deux sont bonnes.'], aide: ['Je les tiens à distance ! La distance diminue !'] },
  sarah: { bon: ['Raconte-moi. Doucement, depuis le début.', 'Je suis contente. Je suis vraiment contente.', 'Alors on peut souffler. Un tout petit peu.'], mauvais: ['Je reste avec toi, si tu veux.'], va: ['Il me reste des bandes, si tu en as besoin.', 'Tu as mangé, ce matin ?', 'J’ai entendu un cri. Ce n’était pas toi, alors.'], gagne: ['C’est fini ? Tout le monde respire ?'], blesse: ['Je sais quoi faire. Je sais quoi faire. Je sais quoi faire.'], aide: ['Il y a quelqu’un ? S’il vous plaît !'] },
};
for (const k in ENCORE) for (const c in ENCORE[k]) ECHOS[k][c].push(...ENCORE[k][c]);

/* ---------- l'étage 2 (1.5) : un ciel, pour la première fois depuis leur arrivée ----------
   voit : en franchissant le voile ; va : à Elias, qu'on croise en bas (1.7) ; camp : près de la stèle, quand on voit le camp sous l'eau ; reflet : quand le sien se lève ; echo : au camp, à celui qui en revient, de soi-même, et dans son dos. Textes inventés, à valider par Aurélien. */
const CIEUX = {
  maya: { voit: 'Le ciel est par terre. Je vais devoir refaire tous mes calculs.', va: ['Cinq pas, un silence, cinq pas. Elles ne m’entendent plus.', 'Ne marche pas dans mes rides. Fais les tiennes.'], camp: 'Je compte les toits. D’ici, on croirait des gens heureux.', reflet: 'Elle a mon poids, ma portée, ma vitesse. Il faudra donc tricher.', echo: ['C’est vrai, ce qu’on dit ? Un ciel, en bas ?', 'Oui, un ciel. À l’envers. J’ai cessé de mesurer au bout de dix pas.', '{X} a vu le ciel. {Il} n’en a presque rien dit. C’est ce qui m’inquiète.'] },
  marcus: { voit: 'Personne ne court. Vous avez vu ce qui passe, là-dessous ?', va: ['Toi aussi, tu descends ? Alors on descend tous.', 'Le sable est sûr. Si ça tourne mal, on s’y retrouve.'], camp: 'Ils sont tous là. On dirait qu’on pourrait les prendre dans la main.', reflet: 'Chacun le sien. Et on rentre tous.', echo: ['Alors, ce ciel ? Raconte. On en a tous besoin.', 'Il y a un ciel, en bas. Je vous y emmènerai. Tous.', 'Si {X} en est revenu{e}, c’est qu’on peut y aller. Un par un, s’il le faut.'] },
  arthur: { voit: 'C’est beau. … C’est normal, d’avoir peur de quelque chose de beau ?', va: ['Je marche doucement. Enfin, j’essaie. C’est l’eau qui fait du bruit.', 'Il reste de la place à côté de moi, sur le sable.'], camp: 'Regarde, le feu. D’ici, on voit qui s’assoit à côté de qui.', reflet: 'Il est plus grand que je croyais, vu d’en face.', echo: ['Il est de quelle couleur, ton ciel ?', 'Bleu. Un vrai bleu. Je l’ai porté dans ma tête jusqu’en haut.', '{X} marche en regardant par terre, depuis. Je {le} comprends.'] },
  romy: { voit: 'Je vois mon visage. Ça faisait longtemps.', va: ['Chut.', 'Sous ton pied gauche. … Voilà. Partie.'], camp: 'Ils ont l’air petits. Ils le sont.', reflet: 'Enfin quelqu’un qui ne parle pas.', echo: ['Un ciel. … Et ça mord ?', 'C’est bleu. Et ça mord.', '{X} sourit sans raison, depuis le ciel. Moi aussi, peut-être.'] },
  jax: { voit: 'UN CIEL ! … Quoi ? Pourquoi vous chuchotez ?', va: ['Chuchoter ? MOI ? … D’accord. D’accord, je chuchote.', 'Le grand échassier, là-bas, il est à moi. Je l’ai vu le premier.'], camp: 'Hé ! On est là ! LÀ-HAUT ! … Ils n’entendent rien, ces sourds.', reflet: 'Lui, au moins, il va me donner du mal.', echo: ['T’as vu le ciel et t’as même pas essayé de sauter dedans ?', 'J’ai marché sur un ciel, moi. Sur. Un. Ciel.', '{X} est descendu{e} avant moi. AVANT MOI. J’y vais ce soir.'] },
  victor: { voit: 'Un ciel, en bas. Statistiquement, je préfère croire que je dors.', va: ['Elles t’entendent courir à onze mètres. J’ai vérifié. Une seule fois.', 'J’ai lancé six pierres. Elles préfèrent les pierres à moi. Excellente nouvelle.'], camp: 'Nous sommes deux étages sous ce camp, et il est sous nous. Laissez-moi m’asseoir.', reflet: 'Il me ressemble trait pour trait. Je déteste ses chances.', echo: ['Décris-moi le ciel. Lentement. Je note.', 'J’ai vérifié trois fois. Le haut est en bas. Je n’ai pas de quatrième hypothèse.', '{X} dit qu’il y a un ciel sous le donjon. Le Module ne dit pas le contraire. C’est pire.'] },
  silas: { voit: 'Où est la sortie ? … Ici, je ne vois pas la sortie.', va: ['Rien n’a d’yeux, ici. Je me sens presque à l’aise.', 'Je reste près de la stèle. Au cas où. Toujours au cas où.'], camp: 'On peut les voir, et eux ne le savent pas. Ça devrait me plaire.', reflet: 'Il reste en retrait, lui aussi. Lequel de nous deux va commencer ?', echo: ['Et personne ne t’a vu{e} ? Vraiment personne ?', 'Rien n’a d’yeux, en bas. Je m’y suis presque senti chez moi.', 'Un ciel. {X} est sûr{e} que ce n’est pas un piège ? Moi, non.'] },
  simon: { voit: 'C’est bleu. J’avais oublié que c’était bleu.', va: ['Je suis descendu ! Pas tout seul. Mais je suis descendu !', 'Tu crois qu’elles entendent, quand on tremble ?'], camp: 'On voit le camp. On voit tout le camp… Je peux rester un peu ?', reflet: 'Il pleure aussi. Elias, il pleure aussi.', echo: ['Il y avait des nuages ? … Des vrais ?', 'J’ai vu des nuages. J’ai marché dessus. Je n’ai pas pleuré. Presque pas.', '{X} a vu des nuages. J’ai demandé trois fois. {Il} a dit oui trois fois.'] },
  leo: { voit: 'Je l’ai trouvée. La sortie. Elle est là, sous l’eau… Pourquoi est-ce que je ne passe pas ?', va: ['J’ai fait le tour de cet îlot. Ça ne sort nulle part. Mais ça brille.', 'Si le ciel est en bas, la sortie est peut-être en haut. … Non ?'], camp: 'Alors en bas, c’est chez nous. Et chez nous, c’est en bas. … Il n’y a pas de dehors, hein ?', reflet: 'S’il peut sortir de l’eau, c’est qu’on peut y entrer.', echo: ['Un ciel ! Je vous l’avais dit ! Il y a un dehors !', 'J’ai tapé du pied sur le ciel. Il n’a pas cédé. Pas encore.', 'Si {X} a vu un ciel, c’est qu’il y a quelque chose derrière. Forcément.'] },
  sarah: { voit: 'Il fait chaud. Elias, il fait chaud, ici.', va: ['Tu n’as rien ? Montre tes mains.', 'J’ai gardé des bandes au sec. Viens me voir, si tu saignes.'], camp: 'Toutes ces petites lumières… C’est nous qui avons fait ça ?', reflet: 'Elle tremble comme moi. Je ne sais pas si je vais pouvoir.', echo: ['Il faisait bon, là-bas ? … J’irais, rien que pour ça.', 'Le soleil est sous l’eau. J’ai gardé un peu de chaud dans les mains.', '{X} est revenu{e} avec des couleurs aux joues. De vraies couleurs.'] },
};
for (const k in CIEUX) { ECHOS[k].ciel = CIEUX[k].echo; ECHOS[k].va2 = CIEUX[k].va; }

/* ---------- l'étage 3 (1.9) : un mot chacun, la première fois qu'il y descend avec Elias, et la première fois qu'il voit le Dernier. Textes de Claude, à valider (ETAGE-3-a-valider.md) ---------- */
const OSSUAIRE = {
  maya: ['Trop de virages. Je compte les pas, toi, compte les portes.', 'Il se lève lentement. Retiens ça.'],
  marcus: ['On reste groupés. Personne ne tourne un coin tout seul.', 'Tout le monde est là ? Alors on y va.'],
  arthur: ['C’est étroit. Je passe devant, vous n’aurez qu’à rester derrière.', 'Il est plus grand que moi. C’est bien la première fois.'],
  romy: ['Des os. Bien.', 'Enfin.'],
  jax: ['Ils se relèvent ? Tant mieux. Je n’avais pas fini.', 'Celui-là, il est à moi ! … D’accord. À nous.'],
  victor: ['J’ai dessiné le plan. Il sera faux dans quelques jours. Je l’ai dessiné quand même.', 'Il ne guérit pas. C’est la seule phrase du Module que je trouve rassurante.'],
  silas: ['La stèle est derrière nous. Je le dis pour tout le monde.', 'Je reste près de la porte. Quelqu’un doit bien rester près de la porte.'],
  simon: ['Je n’ai pas peur. Je tremble, c’est différent.', 'Il nous regarde. Il n’a plus d’yeux, et il nous regarde.'],
  leo: ['Un labyrinthe, ça a forcément une sortie. C’est même tout le principe.', 'Derrière lui, il y a un mur. Juste un mur. J’ai regardé.'],
  sarah: ['Au moins, eux, ils ne saignent pas.', 'Si quelqu’un tombe, je le vois. Battez-vous tranquilles.'],
  soren: ['Un couloir, un ennemi à la fois. C’est le meilleur endroit du donjon.', 'Tout le monde a une habitude. Donnez-moi une minute, je trouve la sienne.'],
  kaia: ['Chantez quelque chose. N’importe quoi. Ces murs n’ont rien entendu depuis longtemps.', 'Respirez ! Il est seul, et nous, on est une meute !'],
  claire: ['Restez où je peux vous voir. Tous.', 'Si ça tourne mal, on remonte. Personne n’a rien à prouver ici.'],
  noeline: ['Les murs bougent. Pas maintenant. Mais ils y pensent.', 'Écoutez. Rien. Il ne fait aucun bruit. C’est ça qui me fait peur.'],
  lazare: ['Un labyrinthe de droitiers. Tout tourne dans le mauvais sens.', 'Il tient son épée de la main droite. Le pauvre.'],
  marthe: ['On est descendus à plusieurs. On remontera au même nombre. Je compte.', 'Bien. On y va en ordre. Et on revient en ordre, vous m’entendez ?'],
  gaspard: ['Le règlement ne dit rien sur les squelettes. Rien du tout. J’ai vérifié.', 'J’ai bougé. Vous avez vu ? J’ai bougé.'],
  joran: ['Regardez-les dormir. Ils ont encore leurs armes. Personne n’a eu l’idée de les leur prendre.', 'Voilà à quoi ça ressemble, d’être craint : on vous laisse seul dans une grande pièce.'],
  tibor: ['C’est bas de plafond. Ça va.', 'Il est lourd. Je prends les pieds.'],
  anselme: ['J’ai connu des brouillards plus bavards.', 'Il attend le passage, lui aussi. Depuis longtemps, on dirait.'],
};
