'use strict';
/* PREMIER ÉVEILLÉ — le guide : le voile, le fil de la descente, et ce qui est déjà fait dans une partie.
   La partie est seulement LUE (rangement du navigateur ou fichier choisi) : rien n'est jamais écrit, ni envoyé. */
(() => {
  const $ = i => document.getElementById(i), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, B = document.body;

  /* ---------- le voile de l'étage 2 ---------- */
  function franchir(va) { const e = $('etage2'); if (!e.hidden) return; e.hidden = false; $('franchir').parentElement.hidden = true; const L = document.querySelector('.fil a[href="#voile"]').closest('ul'); L.innerHTML = '<li><a href="#ciel">Le Ciel Renversé</a></li>'; suit(); montre(); if (va) e.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); }
  /* et, sous le soleil, celui de l'étage 3 */
  function tomber(va) { const e = $('etage3'); if (!e.hidden) return; e.hidden = false; $('franchir3').parentElement.hidden = true; const f = document.querySelector('.fil'); f.insertAdjacentHTML('beforeend', '<p>Étage 3</p><ul><li><a href="#ossuaire">L’Ossuaire</a></li></ul>'); suit(); montre(); if (va) e.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); }
  $('franchir3').addEventListener('click', () => tomber(1));
  $('franchir').addEventListener('click', () => franchir(1)); $('plonger').addEventListener('click', () => { scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' }); });

  /* ---------- où l'on en est de la descente ---------- */
  let T = []; const F = document.querySelector('.fil');
  function suit() { T = [...document.querySelectorAll('.fil a')].map(a => [a, $(a.hash.slice(1))]).filter(t => t[1]); place(); }
  function place() { const h = innerHeight; /* le fil s'efface sur les grandes images */ F.classList.toggle('vu', ![...document.querySelectorAll('.ouverture, .plein, .voile, .fin')].some(e => { const r = e.getBoundingClientRect(); return r.height && r.top < h * .78 && r.bottom > h * .25; })); let ici = null; for (const [a, e] of T) if (e.getBoundingClientRect().top < h * .42) ici = a; for (const [a] of T) a.classList.toggle('ici', a === ici); }
  let prevu = 0; addEventListener('scroll', () => { if (!prevu) prevu = requestAnimationFrame(() => { prevu = 0; place(); }); }, { passive: true }); addEventListener('resize', place);

  /* ---------- ce qu'une partie prouve ---------- */
  const un = n => { let c = 0; for (n = n | 0; n; n &= n - 1) c++; return c; }, vu = k => s => !!(s.vus && s.vus[k]), tue = k => s => ((s.tue || {})[k] || 0) > 0, bat = (t, n = 1) => s => s.bat.some(b => b.t === t && b.niv >= n), ou = (...L) => s => L.some(f => f(s));
  const FAIT = { ...Object.fromEntries(['poignard_f', 'epee', 'lance', 'masse', 'hache'].map(a => ['a_' + a, s => s.j.armes.includes(a)])),
    niveau1: s => s.j.niv >= 1, niveau2: s => s.j.niv >= 2, comp5: s => !!s.j.comp && s.j.comp.n >= 5, stalagmite: ou(vu('stalagmite'), s => s.j.armes.includes('stalagmite')), arme: ou(vu('poignard'), s => s.j.armes.some(a => a !== 'mains' && a !== 'stalagmite')),
    module: vu('module'), repas: vu('repas'), sacdos: s => !!(s.j || {}).dos, cabane2: s => s.bat.some(b => b.t === 'cabane' && b.niv > 1 && !b.pour), quota1: s => ((s.quota || {}).reussis || 0) >= 1, quota2: s => ((s.quota || {}).reussis || 0) >= 2,
    auberge: bat('auberge'), infirmerie: bat('infirmerie'), maison: bat('maison'), tablee: vu('tablee'), chope: s => (s.gens || []).some(g => g.aveu > 0), halo: vu('halo'), bain: vu('bain'), acier: s => Object.values(s.j.q || {}).some(q => q > 1), armure: s => !!s.j.armure, exo: vu('salle'), enseigner: vu('enseigner'), forge: vu('forge'),
    compagnon: s => ((s.vus || {}).ordres || 0) > 0 || (s.gens || []).some(g => g.grp === 'elias'), secours: ou(vu('secours'), s => (s.gens || []).some(g => g.sauv)), feu: vu('feu'), confie: vu('confie'), voisin: s => (s.gens || []).some(g => g.voisin > 0), carnet: s => (s.carnet || []).length > 1, croise: ou(vu('croise'), vu('croiseMal')), croise2: vu('croise2'), releveE: ou(vu('releveE'), s => (s.gens || []).some(g => g.sauveE > 0)), ordre: vu('ordre'),
    clan: s => !!s.j.clan && s.j.clan !== 'elias', monclan: vu('monclan'), racketFin: vu('racketFin'), racketTu: vu('racketTu'), vote: vu('vote'), corps: s => Object.values(s.corps || {}).some(n => un(n) > 0), corps5: s => Object.values(s.corps || {}).some(n => un(n) === 5), duel: vu('duel'), duelP: vu('duelP'),
    descente: ou(vu('descente'), s => s.prof >= 1), zone2: s => s.prof >= 2, zone3: s => s.prof >= 3, slime: tue('slime'), rat: tue('rat'), scarabee: tue('scarabee'), sterne: tue('sterne'), heron: tue('heron'), raie: tue('raie'), etoile: tue('etoile'), reflet: tue('reflet'), pierre2: vu('pierre2'), echouee: vu('echouee'), nuitCiel: vu('nuitCiel'), soleil: vu('soleil'), stele: s => s.etage2 > 1,
    acierL: s => s.j.aciers > 0 || s.j.eclats > 0, offert: ou(vu('offert'), s => (s.gens || []).some(g => g.recu > 0)), etage3: s => s.etage3 > 0, stele3: s => s.etage3 > 1, quatre3: vu('quatre3'), brasier: ou(vu('brasier1'), s => !!s.os && s.os.fe.some(Boolean)), cinq: ou(vu('cinqF'), s => !!s.os && s.os.fe.every(Boolean)), panoplie: vu('panoplie'), eclatL: s => s.j.eclats > 0, gardien: tue('gardien'), archer: tue('archer'), lancier: tue('lancier'), bourreau: tue('bourreau'), veilleur: tue('veilleur'), dernier: vu('dernier'), dernierVu: s => !!s.os && s.os.bo.vu > 0, pilier: vu('pilier'), dernierT: s => s.vaincu > 0,
  };
  const bon = s => s && s.v === 1 && s.j && Array.isArray(s.j.armes) && Array.isArray(s.bat) && s.tue && Number.isFinite(s.jour) && Number.isFinite(s.j.niv) ? s : null;
  const essaie = (k, s) => { try { return !!(FAIT[k] && FAIT[k](s)); } catch (e) { return false; } };
  let partie = null; const P = [];
  function trouve() { for (const i of [1, 2, 3]) try { const s = bon(JSON.parse(localStorage.getItem('premier-eveille.partie.' + i))); if (s) P.push(['Partie ' + i, s]); } catch (e) { /* rangement refusé ou partie illisible : on fait sans */ } let d = 0; try { d = +localStorage.getItem('premier-eveille.place') || 0; } catch (e) { /* rien */ } const n = P.findIndex(p => p[0] === 'Partie ' + d); return n < 0 ? 0 : n; }
  function choix(n) { const c = $('partieChoix'); c.hidden = P.length < 2; c.innerHTML = ''; P.forEach(([t, s], i) => { const o = document.createElement('option'); o.value = i; o.textContent = `${t}, jour ${s.jour}`; o.selected = i === n; c.append(o); }); partie = P[n] || null; if (partie && partie[1].etage2 > 0) franchir(0); if (partie && partie[1].etage3 > 0) tomber(0); montre(); }
  function montre() {
    if (!partie) return; const [t, s] = partie; let oui = 0, tout = 0; B.classList.add('lit'); for (const e of document.querySelectorAll('[data-f]')) { const f = essaie(e.dataset.f, s), a = e.querySelector(':scope > .fait'); e.classList.toggle('oui', f); if (f && !a) { const m = document.createElement('span'); m.className = 'fait'; m.textContent = /^a_/.test(e.dataset.f) ? 'à vous' : 'fait'; (e.matches('.rang') ? e.querySelector('b') : e.querySelector(':scope > h3, :scope > h4, :scope > div > h3') || e).append(m); } else if (!f) for (const m of e.querySelectorAll('.fait')) m.remove(); if (e.offsetParent !== null || !e.closest('[hidden]')) { tout++; if (f) oui++; } }
    $('partieMot').textContent = `${t}, jour ${s.jour}, Niveau ${s.j.niv}\u00a0: ${oui} choses faites sur ${tout}.`; $('resteL').hidden = false; $('partieAide').textContent = P.length ? 'La partie est lue dans ce navigateur. Rien n’est envoyé ni modifié.' : '';
  }
  $('partieChoix').addEventListener('change', e => choix(+e.target.value)); $('reste').addEventListener('change', e => B.classList.toggle('estompe', e.target.checked)); $('partieLire').addEventListener('click', () => { $('partieFichier').value = ''; $('partieFichier').click(); });
  $('partieFichier').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; let s = null; try { if (f.size < 3e6) { const d = JSON.parse(await f.text()); s = bon(d && d.jeu === 'premier-eveille' ? d.partie : null); } } catch (x) { /* pas une partie */ } if (!s) { $('partieAide').textContent = 'Ce fichier n’est pas une partie de Premier Éveillé.'; return; } const n = P.findIndex(p => p[0] === 'Fichier'); if (n >= 0) P.splice(n, 1); P.push(['Fichier', s]); choix(P.length - 1); });
  /* ouvert depuis le jeu (jeu.js, « guide ») : Échap et les liens vers le jeu le referment ; rouvert, il relit la partie */
  if (window.name === 'guide-du-jeu' && parent !== window) {
    B.classList.add('dedans'); const dis = o => parent.postMessage(o, '*'); addEventListener('keydown', e => { if (!e.repeat && !/^(INPUT|SELECT)$/.test(e.target.tagName)) dis({ guide: 'touche', code: e.code }); }); document.addEventListener('click', e => { const a = e.target.closest('a[href$="../index.html"]'); if (a) { e.preventDefault(); dis({ guide: 'ferme' }); } });
    addEventListener('message', e => { if (e.source !== parent || !e.data || e.data.guide !== 'relis') return; const f = P.filter(p => p[0] === 'Fichier'); P.length = 0; const n = trouve(); P.push(...f); if (P.length) choix(n); });
  }
  suit(); const n0 = trouve(); if (P.length) choix(n0); window.GUIDE = { FAIT, essaie, franchir, get partie() { return partie; } };
})();
