'use strict';
/* PREMIER ÉVEILLÉ — lumière commune à toutes les matières, et modèles sortis de Blender.
   La lumière du donjon est cuite dans une petite image (tLum : couleur, et force des veines en alpha) ; ce que le héros voit est calculé dans une autre (tVis). */
const Mat = (() => {
  const V4 = THREE.Vector4, V3 = THREE.Vector3, NP = 8;
  const U = { uTemps: { value: 0 }, tLum: { value: null }, uLumB: { value: new V4(0, 0, 1, 1) }, tVis: { value: null }, uVisB: { value: new V4(0, 0, 1, 1) }, uDonjon: { value: 0 }, uPos: { value: Array.from({ length: NP }, () => new V4(0, -99, 0, 1)) }, uCol: { value: Array.from({ length: NP }, () => new V3()) }, uBrume: { value: new THREE.Color(.3, .32, .36) }, uBrumeK: { value: 1 }, uRim: { value: new THREE.Color(.5, .75, .8) }, uRimF: { value: .35 }, tRoc: { value: null }, uCentre: { value: new THREE.Vector2() }, uBrumeR: { value: new THREE.Vector2(24, 46) }, uMiroir: { value: 0 }, uClair: { value: 0 } };   // uCentre : d'où l'on mesure la brume (le Module en haut, Elias à l'étage 2) ; uBrumeR : où elle commence, où elle cache tout ; uMiroir : on dessine le reflet ; uClair : sol lumineux, les signes au sol se peignent au lieu de s'ajouter
  const TETE = `uniform float uTemps, uDonjon, uBrumeK, uRimF; uniform sampler2D tLum, tVis; uniform vec4 uLumB, uVisB; uniform vec4 uPos[${NP}]; uniform vec3 uCol[${NP}]; uniform vec3 uBrume, uRim; uniform vec2 uCentre, uBrumeR; uniform float uMiroir, uClair; varying vec3 vMonde;
  float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float br3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
  vec4 litLum(vec2 p){ vec4 t = texture2D(tLum, (p - uLumB.xy) * uLumB.zw); return vec4(t.rgb * t.rgb * 3., t.a); }
  float litVis(vec2 p){ vec2 u = (p - uVisB.xy) * uVisB.zw; vec2 q = abs(u - .5); if (max(q.x, q.y) > .495) return 0.; return texture2D(tVis, u).r; }
  vec3 brume(vec3 c, vec3 w){ if (uDonjon > .5) return c; if (uMiroir > .5) c = mix(c, uBrume, clamp((w.y - 5.) / 24., 0., .6)); float r = length(w.xz - uCentre), k = smoothstep(uBrumeR.x, uBrumeR.y, r + 5. * br3(vec3(w.xz * .11, uTemps * .05))) * uBrumeK; k = max(k, smoothstep(26., 70., length(w - cameraPosition)) * .75 * uBrumeK); return mix(c, uBrume, clamp(k, 0., 1.)); }`;
  /* après les lumières de Three.js : on les teinte par la lumière cuite, puis on ajoute les lueurs proches */
  const LUM = `
  { vec3 nM = normalize((vec4(normal, 0.) * viewMatrix).xyz), vM = normalize(cameraPosition - vMonde); float vis = 1.; vec3 lm = litLum(vMonde.xz + nM.xz * 1.15).rgb;
    if (uDonjon > .5) { vis = litVis(vMonde.xz); float lg = dot(lm, vec3(.33)); vec3 k = (mix(lm, vec3(lg), .35) * (.35 + lg * 1.5) + vec3(.02, .025, .03)) * mix(.14, 1., vis); reflectedLight.directDiffuse *= k; reflectedLight.directSpecular *= k; reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= k; }
    else reflectedLight.indirectDiffuse += diffuseColor.rgb * lm * (.45 + .55 * max(0., nM.y)) * (1. - .9 * smoothstep(3.8, 5.6, vMonde.y));   /* les lampes n'éclairent pas le haut des cheminées */
    for (int i = 0; i < ${NP}; i++) { vec4 P = uPos[i]; vec3 d = P.xyz - vMonde; float q = dot(d, d) / (P.w * P.w); if (q >= 1.) continue; float a = (1. - q); a *= a; float l = sqrt(max(dot(d, d), 1e-4)); d /= l; float nl = max(0., dot(nM, d) * .8 + .2); vec3 hh = normalize(d + vM); float sp = pow(max(0., dot(nM, hh)), mix(70., 6., roughnessFactor)) * (1. - roughnessFactor) * 1.6; reflectedLight.directDiffuse += uCol[i] * a * (diffuseColor.rgb * nl); reflectedLight.directSpecular += uCol[i] * a * sp * mix(vec3(.25), diffuseColor.rgb, metalnessFactor); } }`;
  function branche(s, u) {
    Object.assign(s.uniforms, U, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMonde;').replace('#include <project_vertex>', `vec4 mM = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        mM = instanceMatrix * mM;
      #endif
      vMonde = (modelMatrix * mM).xyz;\n#include <project_vertex>`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + TETE).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LUM).replace('#include <opaque_fragment>', 'outgoingLight = brume(outgoingLight, vMonde);\n#include <opaque_fragment>');
  }
  /* lueurs ponctuelles : les plus fortes gagnent une place */
  const lueurs = []; function lueur(x, y, z, r, c, i) { lueurs.push([x, y, z, r, c, i]); }
  function poseLueurs(cx, cz) { lueurs.sort((a, b) => (b[5] * b[3] / (4 + Math.hypot(b[0] - cx, b[2] - cz))) - (a[5] * a[3] / (4 + Math.hypot(a[0] - cx, a[2] - cz)))); for (let i = 0; i < NP; i++) { const l = lueurs[i], p = U.uPos.value[i], c = U.uCol.value[i]; if (!l) { p.set(0, -99, 0, 1); c.set(0, 0, 0); continue; } p.set(l[0], l[1], l[2], l[3]); c.set(l[4][0] * l[5], l[4][1] * l[5], l[4][2] * l[5]); } lueurs.length = 0; }
  return { U, TETE, LUM, branche, lueur, poseLueurs };
})();

const Modeles = (() => {
  const cache = {}, b64 = s => { const t = atob(s), n = t.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = t.charCodeAt(i); return a.buffer; };
  function geo(nom) {
    if (cache[nom]) return cache[nom]; const d = MODELES[nom]; if (!d) throw new Error('modèle inconnu : ' + nom); const b = b64(d.d), n = d.nv; let o = 0;
    const p = new Uint16Array(b, o, n * 4); o += n * 8; const q = new Int8Array(b, o, n * 4); o += n * 4; const c = new Uint8Array(b, o, n * 4); o += n * 4; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Me = new Float32Array(n);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = d.min[k] + p[i * 4 + k] / 65535 * (d.max[k] - d.min[k]); N[i * 3 + k] = q[i * 4 + k] / 127; } Me[i] = q[i * 4 + 3] / 127; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('aMet', new THREE.BufferAttribute(Me, 1));
    if (d.os) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(b, o, n * 4), 4)); o += n * 4; g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(b, o, n * 4), 4, true)); o += n * 4; }
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(b, o, d.ni) : new Uint32Array(b.slice(o)), 1)); g.boundingBox = new THREE.Box3(new THREE.Vector3(...d.min), new THREE.Vector3(...d.max)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); d.d = null; return cache[nom] = { g, os: d.os, h: d.max[1] };
  }
  /* o : { rim, lum, teinte } */
  function matiere(o = {}) {
    const m = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, transparent: !!o.transparent }); const u = m.userData.u = { uFlash: { value: 0 }, uFlashC: { value: new THREE.Color(1, 1, 1) }, uMort: { value: 0 }, uMortC: { value: new THREE.Color(.5, .9, 1) }, uTeinte: { value: new THREE.Color(1, 1, 1) }, uLueur: { value: o.lum ?? 1.2 }, uRimK: { value: o.rim ?? 1 }, uFant: { value: 0 }, uFantC: { value: new THREE.Color(.4, .8, 1) }, uVeine: { value: 0 }, uPierre: { value: 0 }, uSale: { value: 0 } };
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCol; attribute float aMet; varying vec4 vCol; varying float vMet; varying vec3 vLoc;' + (o.vent ? ' uniform float uTemps;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvCol = aCol; vMet = aMet; vLoc = position;' + (o.vent ? '\n#ifdef USE_INSTANCING\n{ vec2 q = instanceMatrix[3].xz; float h = transformed.y * transformed.y, t = uTemps * 1.25 + q.x * .31 + q.y * .23; transformed.x += h * (.018 * sin(t) + .009 * sin(t * 2.7 + position.x * 9.)); transformed.z += h * .014 * sin(t * .8 + 1.3 + position.z * 7.); }\n#endif' : '')); Mat.branche(s, u);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vCol; varying float vMet; varying vec3 vLoc; uniform float uFlash, uMort, uLueur, uRimK, uFant, uVeine, uPierre, uSale; uniform vec3 uFlashC, uTeinte, uFantC, uMortC;' + (o.roc ? '\nprecision highp sampler2DArray; uniform sampler2DArray tRoc; float hPi = 0.; vec4 pierre3(vec3 w, vec3 n, float c, float e){ vec3 b = pow(abs(n), vec3(4.)); b /= b.x + b.y + b.z; return b.y * texture(tRoc, vec3(w.xz * e, c)) + b.x * texture(tRoc, vec3(w.zy * e + .37, c)) + b.z * texture(tRoc, vec3(w.xy * e + .71, c)); }' : ''))
        .replace('#include <color_fragment>', `vec3 peint = pow(max(vCol.rgb, vec3(0.)), vec3(2.2)) * uTeinte;
#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR)
peint *= vColor.rgb;
#endif
if (uSale > 0.) { float t = smoothstep(.62 - uSale * .3, .8, br3(vLoc * 9.)); peint = mix(peint, peint * vec3(.35, .28, .24), t * .75); } if (uPierre > 0.) { float t = br3(vLoc * 6.); peint = mix(peint, vec3(.03, .032, .045) + .05 * t, uPierre); }
${o.roc ? 'if (vCol.a < .2) { vec3 nw = normalize((vec4(vNormal, 0.) * viewMatrix).xyz); vec4 q = pierre3(vMonde, nw, uDonjon < .5 ? 3. : vMonde.z > -78. ? 0. : vMonde.z > -152. ? 1. : 2., .42); hPi = q.a; peint = q.rgb * q.rgb * (.35 + 1.9 * dot(peint, vec3(.33))) * 1.15; }' : ''}
diffuseColor.rgb = peint * (1. - clamp(vCol.a, 0., 1.) * .8); float dis = 0.; if (uMort > 0.) { float nb = br3(vLoc * 6.) * .72 + br3(vLoc * 17.) * .28; if (nb < uMort) discard; dis = smoothstep(uMort + .14, uMort, nb); }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.86, .32, max(vMet, 0.)), .22, uPierre);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(max(vMet, 0.) * .85, .5, uPierre);')
        .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += peint * max(vCol.a, 0.) * uLueur * (1. + .1 * sin(uTemps * 2.4 + vLoc.y * 4.)); { float fr = pow(1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), 3.); float vv = uDonjon > .5 ? .25 + .75 * litVis(vMonde.xz) : 1.; totalEmissiveRadiance += uRim * fr * uRimF * uRimK * (.25 + peint * 1.5) * vv; totalEmissiveRadiance += uMortC * dis * 4.;
          if (uVeine > 0.) { float q = abs(br3(vLoc * vec3(9., 5., 9.) + vec3(0., -uTemps * .8, 0.)) - .5); totalEmissiveRadiance += vec3(1., .5, .16) * uVeine * (smoothstep(.055, 0., q) * 2.6 + fr * 1.3 + .12); } if (uPierre > 0.) { float q = abs(br3(vLoc * 7.) - .5); totalEmissiveRadiance += vec3(.45, .75, 1.) * uPierre * (smoothstep(.03, 0., q) * 1.4 + fr * .8); }
          if (uFant > 0.) { diffuseColor.rgb = mix(diffuseColor.rgb, uFantC * .3, uFant); totalEmissiveRadiance = mix(totalEmissiveRadiance, uFantC * (fr * 2.2 + .22 + peint), uFant); } totalEmissiveRadiance = mix(totalEmissiveRadiance, uFlashC, uFlash); }`);
    if (o.roc) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float hx = dFdx(hPi), hy = dFdy(hPi); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float de = dot(px, r1); vec3 g = sign(de) * (hx * r1 + hy * r2) * .12; normal = normalize(max(abs(de), 1e-6) * normal - g); }');
    }; m.customProgramCacheKey = () => 'pe-modele' + (o.roc ? 'r' : '') + (o.vent ? 'v' : ''); return m;
  }
  function anime(nom, op) { const G = geo(nom), mat = matiere(op), bones = [], par = {}; G.os.forEach(([n, p, x, y, z]) => { const b = new THREE.Bone(); b.name = n; const q = p >= 0 ? G.os[p] : [0, 0, 0, 0, 0]; b.position.set(x - q[2], y - q[3], z - q[4]); b.userData.p0 = b.position.clone(); if (p >= 0) bones[p].add(b); bones.push(b); par[n] = b; }); const m = new THREE.SkinnedMesh(G.g, mat); m.add(bones[0]); const sk = new THREE.Skeleton(bones); m.bind(sk); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.layers.enable(2); const o = new THREE.Group(); o.add(m); return { o, m, os: par, sk, mat, u: mat.userData.u, h: G.h, nom, plus: {} }; }
  /* un vêtement posé sur le même squelette */
  function habille(a, nom, mat) { if (a.plus[nom]) return a.plus[nom]; const m = new THREE.SkinnedMesh(geo(nom).g, mat || a.mat); m.bind(a.sk, a.m.bindMatrix); m.castShadow = /_(rang|cape)$/.test(nom);   /* ce qui colle au corps n'a pas besoin de sa propre ombre */ m.receiveShadow = true; m.frustumCulled = false; m.layers.enable(2); a.cal = -1; a.o.add(m); return a.plus[nom] = m; }
  function fixe(nom, mat) { const m = new THREE.Mesh(geo(nom).g, mat || matiere()); m.castShadow = true; m.receiveShadow = true; m.layers.enable(2); return m; }
  return { geo, matiere, anime, habille, fixe };
})();
