'use strict';
/* PREMIER ÉVEILLÉ — inviter un ami, ou rejoindre quelqu'un : le lien, le choix de la personne, et ce que l'invité a à l'écran. Les règles sont dans duo.js, la liaison dans reseau.js. */
const Salon = (() => {
  const $ = UI.$, SITE = 'https://manceau-aurelien.github.io/premier-eveille/', R = { vue: '', msg: '', L: [], code: '', moi: '', essais: 0, copie: 0, jour: 0 }, nom = k => DIX[k] ? DIX[k].n : '', esc = UI.esc;
  const lien = c => (/^http/.test(location.protocol) ? location.origin + location.pathname : SITE) + '#salon=' + c, ecran = h => { $('ecran').innerHTML = `<div class="plein noir"><div class="bloc salon">${h}</div></div>`; }, dit_ = () => `<p class="note">${esc(R.msg)}</p>`;

  /* ---------- chez Elias : ouvrir sa partie ---------- */
  function montre() {
    Jeu.sous = 1; if (!S.gens.length) return ecran(`<h2>Jouer à deux</h2><p>Un ami peut entrer dans votre partie et jouer l’une des personnes du camp. Mais personne n’est encore arrivé.</p><p>Remplissez le premier Ultimatum : dix personnes viendront.</p><div class="bts"><button class="bt" data-a="retour">Retour</button></div>`);
    if (R.vue === 'ouvre') return ecran('<h2>Jouer à deux</h2><p>La partie s’ouvre…</p>');
    if (Duo.role !== 'hote') return ecran(`<h2>Jouer à deux</h2><p>Un ami entre dans votre partie et joue l’une des personnes du camp, à la place de l’ordinateur : il marche, se bat, achète, verse, bâtit et descend avec vous, avec l’Essence de cette personne. Quand il s’en va, cette personne reprend sa vie.</p><p>Votre partie reste ici, chez vous. Tant qu’il est là, le temps ne s’arrête plus quand vous ouvrez un menu.</p><div class="bts"><button class="bt fort" data-a="duoOuvre">Ouvrir ma partie à un ami</button><button class="bt" data-a="retour">Retour</button></div>${dit_()}`);
    const l = lien(R.code), q = Duo.qui; ecran(`<h2>${q ? esc(nom(q)) + ' joue avec vous' : 'Votre partie est ouverte'}</h2>${q ? `<p>${esc(nom(q))} est votre ami, tant qu’il est là.</p>` : '<p>Envoyez ce lien à votre ami. Il l’ouvre sur un ordinateur, choisit quelqu’un du camp, et vous rejoint.</p>'}<div class="lien"><input id="lienDuo" readonly value="${esc(l)}"><button class="bt fort" data-a="duoCopie">${R.copie ? 'Copié' : 'Copier le lien'}</button></div><p class="note">Ou le code, depuis l’écran titre : <b>${esc(R.code)}</b></p><div class="bts"><button class="bt" data-a="retour">Revenir au jeu</button><button class="bt" data-a="duoFerme">${q ? 'Terminer à deux' : 'Fermer la partie aux amis'}</button></div>${dit_()}`);
  }
  async function ouvre() {
    R.vue = 'ouvre'; R.msg = ''; montre(); try { R.code = await Net.heberge(); Duo.ouvre(m => Net.envoie(m)); Duo.E.fige = Jeu.fige; Net.h.arrive = () => { }; Net.h.recoit = m => { const q = Duo.qui; if (m && m.t === 'adieu') { if (q) { Duo.rend(); Jeu.evenements(); } rafraichit(); return; } Duo.recoit(m); if (q !== Duo.qui) rafraichit(); }; Net.h.part = () => { const k = Duo.qui; if (k) { Duo.rend(); Jeu.evenements(); } rafraichit(); }; } catch (e) { R.msg = e.message; } R.vue = ''; rafraichit(); }
  const rafraichit = () => { if (Jeu.etat === 'pause' && Jeu.sous && document.querySelector('.salon')) montre(); };
  async function copie() { const e = $('lienDuo'); try { await navigator.clipboard.writeText(e.value); } catch (er) { e.select(); try { document.execCommand('copy'); } catch (e2) { /* il reste à le copier à la main */ } } R.copie = 1; montre(); setTimeout(() => { R.copie = 0; rafraichit(); }, 2200); }
  /* un mot avant de couper : l'autre sait tout de suite que c'est voulu */
  function coupeNet() { if (Net.role) Net.envoie({ t: 'adieu' }); const N = Net, c = Net.code; setTimeout(() => { if (N.code === c) N.ferme(); }, 260); }
  function ferme() { coupeNet(); Duo.ferme(); R.code = R.moi = R.msg = ''; Jeu.evenements(); }

  /* ---------- chez l'ami : rejoindre, choisir quelqu'un ---------- */
  function demande(msg = '') { Jeu.sous = 1; R.msg = msg; ecran(`<h2>Rejoindre un ami</h2><p>Votre ami ouvre sa partie depuis le menu Échap, « Jouer à deux », et vous donne un lien ou un code.</p><div class="lien"><input id="codeDuo" maxlength="5" placeholder="ABCDE" autocomplete="off" spellcheck="false"><button class="bt fort" data-a="duoRejoint">Rejoindre</button></div><div class="bts"><button class="bt" data-a="titre">Retour</button></div>${dit_()}`); const i = $('codeDuo'); i.addEventListener('keydown', e => { if (e.key === 'Enter') rejoint(i.value); }); i.focus(); }
  function invitation(code) { R.code = code; Jeu.sous = 1; ecran('<h2>Un ami vous attend</h2><p>Il vous ouvre sa partie de « Premier Éveillé ». Vous y jouerez l’une des personnes du camp, à ses côtés.</p><div class="bts"><button class="bt fort" data-a="duoRejoint">Entrer dans sa partie</button><button class="bt" data-a="titre">Pas maintenant</button></div>'); }
  async function rejoint(code) {
    const e = $('codeDuo'); code = code || e && e.value || R.code; R.code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(-5); ecran('<h2>Rejoindre un ami</h2><p>On cherche sa partie…</p><div class="bts"><button class="bt" data-a="titre">Annuler</button></div>');
    Net.h.arrive = () => { }; Net.h.recoit = recoit; Net.h.part = coupe; Duo.rejoint(m => Net.envoie(m)); Duo.E.pret = pret; Duo.E.fin = fin; Duo.E.lit = t => { const d = Jeu.valide(`{"jeu":"premier-eveille","v":1,"partie":${t},"aube":${t}}`); return d && d.partie; }; try { await Net.rejoint(R.code); R.essais = 0; Net.envoie({ t: 'liste' }); return true; } catch (er) { if (!R.moi) { Duo.ferme(); demande(er.message); } return false; }
  }
  function recoit(m) {
    if (!m) return; if (m.t === 'adieu') { fini('Votre ami a fermé sa partie. À bientôt.'); return; } if (m.t === 'refus') { if (!R.moi) fini(String(m.m).slice(0, 90)); return; }   /* pendant une coupure, l'hôte peut croire quelques secondes que l'ancienne liaison tient encore : on réessaiera */ if (m.t === 'salon' || m.t === 'pris') { if (m.t === 'salon' && m.v !== Duo.V) { fini('Vos deux jeux n’ont pas la même version. Rechargez la page tous les deux (Ctrl + F5).'); return; } if (!Array.isArray(m.L)) return; R.L = m.L.filter(g => g && DIX[g.k]); if (m.jour) R.jour = m.jour | 0; if (m.t === 'salon' && R.moi && R.L.some(g => g.k === R.moi)) { Net.envoie({ t: 'choix', k: R.moi }); return; } choix(m.t === 'pris' ? 'Cette personne n’est plus libre.' : R.note || ''); R.note = ''; return; }
    const av = Duo.invite; Duo.recoit(m); if (m.t === 'etat' && !Duo.invite && !av) fini('La partie de votre ami n’a pas pu être lue.');
  }
  const LIEU = { surface: 'au camp', donjon: 'à l’étage 1', etage2: 'à l’étage 2', etage3: 'à l’étage 3' };
  function choix(msg) { R.moi = ''; if (Jeu.etat !== 'titre') { Jeu.etat = 'titre'; $('hud').hidden = true; } Jeu.sous = 1; ecran(`<h2>Qui voulez-vous être ?</h2>${msg ? `<p class="note haut">${esc(msg)}</p>` : `<p>Jour ${R.jour}. Vous prendrez sa place, avec ses armes, son Essence et ce qu’elle a appris. Elias sera juste à côté.</p>`}<div class="quiduo">${R.L.map(g => `<button data-a="duoChoix" data-v="${g.k}">${UI.visage(g.k)}<b>${esc(nom(g.k))}<em>${g.ess | 0} Essence${g.ess > 1 ? 's' : ''}</em></b><span>Niveau ${g.niv | 0} · ${esc(String(g.arme).slice(0, 30))}</span><small>${esc(DIX[g.k].qui)}</small></button>`).join('') || '<p>Personne n’est en état de se lever pour l’instant. Les blessés se remettent en un jour ou deux.</p>'}</div><div class="bts"><button class="bt" data-a="titre">Partir</button></div>`); }
  function prend(k) { R.moi = k; ecran(`<h2>${esc(nom(k))}</h2><p>Vous ouvrez les yeux…</p>`); Net.envoie({ t: 'choix', k }); }

  /* la partie est là : on regarde par les yeux de quelqu'un d'autre */
  function pret(r) {
    const t0 = performance.now(), k = Duo.qui, prem = Jeu.etat === 'titre' || Vis.moi !== k; if (!prem) Jeu.lache();   /* Elias change d'étage pendant qu'on est à l'Armurerie : le menu se referme */ R.moi = k; R.essais = 0; if (Vis.moi !== k) Vis.incarne(k); EV.length = 0; Vis.vide(); Object.assign(Vis.etatHeros, { mort: 0, tenir: null, veine: 0, geste: null }); Monde.L.rBrume = undefined; if (prem) Jeu.explo(S.explo, S.explo2, S.explo3); Monde.batir(); Monde.entre(S.lieu); Object.assign(Monde.C, { x: S.j.x, z: S.j.z }); Jeu.plan = null; Jeu.sang = 0; Jeu.noirNow = 1; Jeu.noir = 0; Jeu.noirV = prem ? .8 : 1.8; R.ms = Math.round(performance.now() - t0);
    if (prem) { $('ecran').innerHTML = ''; $('module').hidden = true; document.querySelector('#vie .qui b').textContent = nom(k); $('hud').hidden = false; $('hud').classList.remove('loin'); Jeu.sous = 0; Jeu.etat = 'jeu'; UI.systeme('Vous êtes ' + nom(k), { c: 'long', d: DIX[k].qui, ms: 6500 }); Son.joue('arrivee', undefined, undefined, .5); UI.aide(`${UI.K('act')} pour tout toucher : la stèle, les tables, les gens, et relever quelqu’un. ${['acheve', 'couvre', 'recule'].map(o => UI.K(o) + ' ' + ORDRES[o].n).join(' · ')} pour le crier.`, 11); }
    else if (r === 'aube') { UI.systeme('Jour ' + S.jour, { c: 'long froid', d: 'Elias a dormi. Vous aussi', ms: 5200 }); Son.joue('module'); } else if (r === 'passage') { Son.joue(S.lieu === 'etage2' ? 'plouf' : 'voile'); UI.systeme({ surface: 'Le camp', donjon: 'Étage 1', etage2: 'Étage 2', etage3: 'Étage 3' }[S.lieu], { c: 'froid', d: { surface: 'Vous remontez avec Elias', donjon: 'Vous descendez avec Elias', etage2: 'Le Ciel Renversé', etage3: 'L’Ossuaire' }[S.lieu] }); } else if (r === 'retour') UI.systeme('Cette mort n’a pas eu lieu', { c: 'long froid', d: 'L’histoire reprend à l’aube' });
  }
  /* sa personne est tombée pour de bon : il peut en choisir une autre */
  function fin(r, k) { R.moi = ''; R.note = r === 'mort' ? `${nom(k)} est mort. Loi du livre : c’est définitif. Vous pouvez être quelqu’un d’autre.` : `Personne n’est venu à temps. ${nom(k)} se réveillera au camp, dans un lit. Vous pouvez être quelqu’un d’autre.`; Net.envoie({ t: 'liste' }); }
  async function coupe() {
    if (Duo.role !== 'invite') return; const k = R.moi; if (!k) return fini('Votre ami a fermé sa partie.'); if (++R.essais > 9) return fini('La liaison est perdue. Votre ami a peut-être fermé son jeu.'); if (R.essais < 2) UI.systeme('La liaison s’est coupée', { c: 'petit froid', d: 'On essaie de la rétablir', ms: 4000 }); const code = R.code; for (let i = 0; i < 6 && R.moi === k; i++) { await new Promise(r => setTimeout(r, 1500 + i * 1500)); if (R.moi !== k || !Duo.role) return; Net.h.recoit = recoit; Net.h.part = coupe; try { await Net.rejoint(code); Net.envoie({ t: 'liste' }); return; } catch (e) { /* on réessaie */ } } if (R.moi === k) fini('La liaison est perdue. Votre ami a peut-être fermé son jeu.');
  }
  function fini(msg) { quitte(); Jeu.titre(); demande(msg); }
  /* retour au titre : tout redevient comme avant, et les parties de l'ami n'ont pas bougé */
  function quitte() { const r = Duo.role; R.moi = ''; if (!r) return; if (r === 'invite') { document.querySelector('#vie .qui b').textContent = 'Elias'; Vis.incarne(''); } coupeNet(); Duo.ferme(); R.code = ''; }

  /* ---------- l'écran de l'ami, en jeu ---------- */
  const e_ = () => Camp.de('elias'), loin = () => { const e = e_(); return e ? Math.hypot(e.x - S.j.x, e.z - S.j.z) : 0; };
  function but() {
    const e = e_(); if (M.terre) return ['À terre', `Elias, ou quelqu’un d’autre, peut encore vous relever · ${Math.ceil(M.terre.t)} s`]; if (e && e.terre > 0) return ['Relever Elias', loin() < 2.2 ? `Appuyez sur ${Touches.nom('act')}` : `Il est à ${Math.round(loin())} pas`]; const g = S.gens.find(g => g.terre > 0 && g.lieu === S.lieu && g.k !== 'elias'); if (g) return ['Relever ' + nom(g.k), `À ${Math.round(Math.hypot(g.x - S.j.x, g.z - S.j.z))} pas`];
    { const B = S.lieu === 'etage3' && Os.dansSalle(S.j) && S.mo.find(m => m.t === 'boss' && m.et !== 'calme'); if (B) return ['Affronter le Dernier', `Il lui reste ${Math.ceil(B.pv / MONSTRES.boss.pv * 100)} % de ses forces`]; } if (loin() > 24) return ['Rejoindre Elias', `Il est à ${Math.round(loin())} pas`]; if (S.lieu === 'etage3') { const n = S.os.fe.filter(Boolean).length; return n < 5 ? ['Rallumer les brasiers', `${n} sur 5 · avec Elias`] : ['La porte du fond est ouverte', 'Allez-y ensemble']; } if (M.cons && S.lieu === 'surface') return M.cons.e === 'vote' ? ['Voter', 'Tenez-vous près d’une bannière'] : ['Écouter le conseil', 'On votera avec les pieds']; if (S.lieu !== 'surface') return ['Avancer avec Elias', 'Restez près de lui']; return S.j.faim ? ['Manger quelque chose', 'À la table d’une Cabane, ou à l’Auberge'] : ['Se préparer, avec Elias', 'La stèle, les tables, les bâtiments'];
  }
  function proche() {
    const j = S.j, L = []; if (M.terre) return null; for (const g of S.gens) if (g.lieu === S.lieu && g.terre > 0) { const d = Math.hypot(g.x - j.x, g.z - j.z); if (d < 2.4) L.push({ d: d - 4, x: g.x, z: g.z, y: 1.1, t: 'Relever ' + nom(g.k), f: () => { Duo.agit.releve(g.k); Vis.etatHeros.tenir = 'accroupi'; setTimeout(() => { if (Vis.etatHeros.tenir === 'accroupi') Vis.etatHeros.tenir = null; }, 700); Son.joue('soin'); } }); }
    if (S.lieu === 'etage2') { const e = Ciel.etoilePres(1.7); if (e) L.push({ d: 0, x: e.x, z: e.z, y: .3, t: 'Cueillir l’étoile', f: () => { if (Ciel.cueille()) Vis.geste('tend', .7); } }); } if (S.lieu === 'etage3') { const s = Os.brasier(); if (s) L.push({ d: 1, x: s.x, z: s.z, y: 2, t: 'Rallumer le brasier', f: () => { if (Os.gardes(s)) { Son.joue('refus'); UI.aide('Ceux qui gardent cette salle ne vous en laisseront pas le temps.', 4); return; } Vis.geste('tend', .9); j.a = angle(s.x - j.x, s.z - j.z); Os.rallume(s); } }); }
    return L.sort((a, b) => a.d - b.d)[0] || null;
  }
  /* ---------- la vie au camp : chaque bouton de l'ami part chez Elias, qui répond « fait » (règles : ami.js) ---------- */
  const VEUT = { dormir: { dit: 'voudrait dormir jusqu’à l’aube', oui: 'D’accord, dormir jusqu’à l’aube' }, etage2: { dit: 'voudrait plonger vers l’étage 2', oui: 'D’accord, plonger vers l’étage 2' }, etage3: { dit: 'voudrait descendre à l’étage 3', oui: 'D’accord, descendre à l’étage 3' }, descendre: { dit: 'voudrait descendre', oui: 'D’accord, descendre' } };
  let att = 0; const veux = (q, o) => { const t = performance.now(); if (t - att < 900) return; att = t; Duo.agit.fait(q, o); }, propose = q => { if (Jeu.etat === 'module') Jeu.ferme(); veux('veut', { v: q }); };
  const CHEZ = { verse: (v, c) => veux('verse', { v, c }), ame: (v, c) => veux('ame', { v, c }), plongee: () => propose('etage2'), plongee3: () => propose('etage3'), attendre: () => propose('dormir'), offre: v => veux('offre', { v, k: Jeu.avec }), invite: () => veux('invite', { v: Jeu.avec }) }; for (const a of ['achete', 'equipe', 'commande', 'depose', 'puise']) CHEZ[a] = v => veux(a, { v });
  /* la réponse d'Elias : ici seulement, on entend, on mange, on voit */
  function fait(e, o) {
    att = 0; const j = S.j, q = e.q; if (q === 'cause' || q === 'mange') return; if (q === 'place') { if (!e.ok && j.tient) { Ville.leve(); UI.aide('La place est déjà prise.', 2.5); } return; }
    if (!e.ok) { Son.joue('refus'); if (Jeu.etat === 'jeu') UI.aide(q === 'construit' ? 'Impossible ici : l’emplacement n’est plus libre.' : 'Pas maintenant.', 3); o.refait(); return; }
    if (q === 'verse' || q === 'ame') { dit('verse', { ou: e.v, n: e.n, plein: e.plein }); if (q === 'verse' && e.plein && e.v !== 'quota') { const b = Ville.bat(e.v); if (!b) UI.aide(`La jauge est pleine : choisissez l’emplacement.`, 5); } }
    else if (q === 'achete' && e.v === 'repas') { j.pv = Math.min(j.st.pvm, j.pv + SOIN.repas); j.faim = 0; Sim.derive(); dit('repas'); } else if (q === 'commande') { j.plat = e.v; dit('commande', { k: e.v }); o.ferme(); UI.aide('Choisissez une place.', 5); return; }
    else if (q === 'equipe') { Son.joue('achat'); if (PANOPLIES[e.p]) dit('panoplieE', { p: e.p }); } else if (q === 'forge') dit('forge', { ok: e.c ? 1 : 0, k: j.arme, parfait: e.c > 2 ? 1 : 0, n: e.n || 0 }); else if (q === 'construit') { Son.joue('bati'); UI.systeme(e.v === 'cabane' ? 'Votre Cabane' : BATIMENTS[e.v].n, { c: 'froid', d: 'Invocation' }); return; }
    else if (q === 'offre') { Son.joue('soin'); UI.parle(e.k, 1, 'merci'); return; } else if (q === 'invite') { UI.parle(Jeu.avec, 1, e.m === 'plein' ? 'Vous êtes déjà assez nombreux.' : e.m); return; }
    else if (q === 'veut') { Son.joue('texte'); UI.aide('Elias reçoit votre proposition. À lui de décider.', 4); return; } else Son.joue(q === 'depose' || q === 'puise' ? 'ramasse' : 'achat');
    o.refait();
  }

  /* ce qui ne se passe qu'à deux */
  function evenement(e, o) {
    const j = S.j, V = Vis; switch (e.t) {
      case 'fait': fait(e, o); return true;
      case 'veut': if (VEUT[e.q]) { Son.joue('ordre', undefined, undefined, .8); UI.systeme(`${nom(e.k)} ${VEUT[e.q].dit}`, { c: 'petit froid', d: `${Touches.nom('act')} pour accepter`, ms: 7000 }); } return true;
      case 'amiEntre': { const g = Camp.de(e.k); UI.systeme(nom(e.k), { c: 'long', d: 'Votre ami est entré dans la partie', ms: 6000 }); Son.joue('arrivee', undefined, undefined, .5); if (g) for (let i = 0; i < 3; i++) V.sol({ t: 4, x: g.x, z: g.z, r: 2 + i * 1.6, vie: .7 + i * .3, c: [.7, .9, 1], al: 1, vite: 1 }); return true; }
      case 'amiPart': UI.systeme(nom(e.k), { c: 'petit froid', d: e.perdu ? 'Personne n’est venu à temps' : 'Votre ami est parti. ' + nom(e.k) + ' reprend sa vie', ms: 5000 }); Son.joue('voile', undefined, undefined, .5); return true;
      case 'cri': { const O = ORDRES[e.o], g = e.k ? Camp.de(e.k) : null; if (!O) return true; if (!e.k) { V.geste('ordre', .7); Son.joue('ordre', undefined, undefined, .8); UI.nombre(j.x, 2.5, j.z, O.n + ' !', O.c, 18); } else if (g) { Son.joue('ordre', g.x, g.z, 1); UI.nombre(g.x, 2.7, g.z, O.n + ' !', O.c, 26); UI.aide(`${nom(e.k)} crie : « ${O.n} ! »`, 3); } return true; }
      case 'aTerreI': o.lache(); Son.joue('mort', undefined, undefined, .6); o.sec(.5); o.R.lent = .5; o.R.sang = 1; o.R.tenu.clear(); V.etatHeros.tenir = null; UI.invite(null); UI.systeme('À terre', { c: 'long froid', d: 'Elias, ou quelqu’un du camp, peut encore vous relever' }); return true;
      case 'leveE': o.eclat(e.x, e.z, 8, [1, .74, .42], 1.2, 1.2); Son.joue('soin', e.x, e.z, 1); return true;
      case 'finDuo': UI.systeme('Le Dernier est tombé', { c: 'long', d: 'Vous étiez là', ms: 7000 }); Son.joue('niveau'); o.sec(.8); return true;
    } return false;
  }
  /* un onglet caché n'a plus d'images : un battement à part garde le monde de l'hôte en vie pour son ami */
  let tic = null, der = 0; function veille() {
    const v = document.hidden && Duo.hote_; if (v && !tic) { try { tic = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 33)'], { type: 'text/javascript' }))); der = performance.now(); tic.onmessage = () => { const t = performance.now(), dt = Math.min(.1, (t - der) / 1000); der = t; if (document.hidden && Duo.hote_) Jeu.avance(dt); }; } catch (e) { tic = null; } } else if (!v && tic) { tic.terminate(); tic = null; }
  }
  document.addEventListener('visibilitychange', veille); addEventListener('pagehide', () => { if (Net.role) Net.envoie({ t: 'adieu' }); }); setInterval(veille, 2000);
  function parLien() { const m = /^#salon=([A-Za-z0-9]{5})$/.exec(location.hash); if (!m) return false; history.replaceState(null, '', location.pathname + location.search); invitation(m[1].toUpperCase()); return true; }
  const ACT = { duo: montre, duoOuvre: ouvre, duoCopie: copie, duoFerme: () => { ferme(); montre(); }, duoCode: () => demande(), duoRejoint: () => rejoint(), duoChoix: prend };
  return { R, ACT, CHEZ, VEUT, propose, montre, but, proche, evenement, quitte, parLien, lien, veille };
})();
