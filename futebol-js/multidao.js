/* =====================================================================
   FUTEBOL JS · multidao.js · (8.4.0, pedido do Herick) MUITA GENTE DE UMA VEZ, QUASE DE GRAÇA
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'multidao' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa:
       chegada.js ......... a torcida na rua e no portão, na chegada dos ônibus
       arquibancada.js .... as fileiras atrás dos torcedores em destaque
       povo.js ............ as praças, os bares e as ruas do mundo na festa do título
       estadiosA.js ....... quem caminha para o estádio (a cena de fora)
   - criar({ lista }): cada pessoa é { x, y, z, ang, modo, fase, vel, alc, cam, pele, cab, calca, esc, acc }. A multidão inteira é UMA chamada de
     desenho (InstancedMesh): ~120 triângulos por pessoa. O boneco é o mesmo de sempre em versão simples (rosto, cabelo, braços e pernas) e o
     movimento é feito na placa de vídeo: a pessoa anda com a perna de verdade (o passo é contado pela distância), pula, bate palma, acena,
     vaia, filma com o celular, abre o cachecol, canta abraçada.
   - bandeiras(lista, textura, cel), pano(op) e fumaca(op): as bandeiras com mastro, a faixa de tecido e a fumaça colorida, uma chamada cada.
   - Tudo é função do tempo (quadro(t)), então pausar, pular e filmar dão sempre o mesmo resultado. fechar() devolve a memória.
   - (9.5.0, pedido do Herick) Quem está parado perto demais é afastado ao montar (afastar).
   ===================================================================== */
(function () {
  'use strict';
  const MODO = { parado: 0, anda: 1, pula: 2, palmas: 3, acena: 4, sentado: 5, filma: 6, vaia: 7, cachecol: 8, abraco: 9, canta: 10, corre: 11 };
  const PELES = [0xf1c9a5, 0xe0ac7e, 0xbf8159, 0x946042, 0x6b4127, 0x4a2c1b], CABELOS = [0x1c140f, 0x3a2a1c, 0x6b4a2b, 0xb08a4a, 0xd6d6d2, 0x8a3a1c], CALCAS = [0x2f3a4f, 0x23262d, 0x4a5568, 0x6b5b45, 0x1f2937, 0x55657a];
  const hexDe = (v) => (typeof v === 'number' ? v : parseInt(String(v || '#888888').slice(1), 16));

  // ------------------------------------------------------------------ O BONECO (frente = x+). parte: 0 tronco e cabeça · 1/2 braço esq./dir. · 3/4 perna esq./dir.
  //   tipo da cor: 0 a da peça · 1 camisa · 2 pele · 3 cabelo · 4 calça. so: 0 sempre · 1 boné · 2 cachecol no pescoço · 6 o celular · 8 o cachecol aberto
  let GEO = null, MAT = null, U = null;
  function geometria() {
    if (GEO) return GEO;
    const P = [], N = [], C = [], Q = [], S = [], I = [];
    const caixa = (w, h, d, x, y, z, parte, tipo, tom, so, sem) => {
      const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      F.forEach((n, f) => {
        if (sem && sem.includes(f)) return;
        const u = n[0] ? [0, 1, 0] : [1, 0, 0], v = n[2] ? [0, 1, 0] : [0, 0, 1], b = P.length / 3, m = [w / 2, h / 2, d / 2], c = [x, y, z];
        for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { for (let k = 0; k < 3; k++) P.push(c[k] + (n[k] + u[k] * a + v[k] * e) * m[k]); N.push(n[0], n[1], n[2]); const q = typeof tom === 'number' && tipo === 0 ? [((tom >> 16) & 255) / 255, ((tom >> 8) & 255) / 255, (tom & 255) / 255] : [tom || 1, tom || 1, tom || 1]; C.push(q[0], q[1], q[2]); Q.push(parte, tipo); S.push(so || 0); }
        // o lado da face sai da conta (u x v contra n)
        const x1 = u[1] * v[2] - u[2] * v[1], y1 = u[2] * v[0] - u[0] * v[2], z1 = u[0] * v[1] - u[1] * v[0], ok = x1 * n[0] + y1 * n[1] + z1 * n[2] > 0;
        if (ok) I.push(b, b + 1, b + 2, b, b + 2, b + 3); else I.push(b, b + 2, b + 1, b, b + 3, b + 2);
      });
    };
    for (const s of [-1, 1]) { const p = s < 0 ? 3 : 4; caixa(0.2, 0.62, 0.2, 0, 0.43, s * 0.12, p, 4, 1, 0, [2, 3]); caixa(0.27, 0.12, 0.2, 0.03, 0.06, s * 0.12, p, 0, 0xe8e8e2, 0, [3]); }
    caixa(0.28, 0.6, 0.5, 0, 1.04, 0, 0, 1, 1, 0, [2, 3]);                 // o tronco
    for (const s of [-1, 1]) { const p = s < 0 ? 1 : 2; caixa(0.17, 0.26, 0.17, 0, 1.2, s * 0.335, p, 1, 0.86, 0, [3]); caixa(0.15, 0.32, 0.15, 0, 0.91, s * 0.335, p, 2, 1, 0); }
    caixa(0.4, 0.42, 0.42, 0, 1.56, 0, 0, 2, 1, 0, [2]);                   // a cabeça, os olhos e a boca
    for (const s of [-1, 1]) caixa(0.012, 0.06, 0.055, 0.205, 1.6, s * 0.095, 0, 0, 0x16120f, 0, [1, 2, 3, 4, 5]);
    caixa(0.012, 0.035, 0.13, 0.205, 1.45, 0, 0, 0, 0x5a2a22, 0, [1, 2, 3, 4, 5]);
    caixa(0.44, 0.12, 0.46, -0.01, 1.82, 0, 0, 3, 1, 0, [3]); caixa(0.1, 0.25, 0.46, -0.18, 1.635, 0, 0, 3, 0.9, 0, [0]);   // o cabelo (9.1.0: a parte de trás acaba onde a de cima começa; no mesmo plano as duas piscavam)
    caixa(0.48, 0.11, 0.48, 0, 1.84, 0, 0, 1, 0.9, 1, [3]); caixa(0.2, 0.035, 0.4, 0.3, 1.8, 0, 0, 1, 0.75, 1);   // o boné
    caixa(0.36, 0.1, 0.46, 0, 1.33, 0, 0, 1, 1.15, 2); caixa(0.05, 0.42, 0.13, 0.17, 1.12, 0.12, 0, 1, 1.15, 2, [1]);   // o cachecol no pescoço
    caixa(0.03, 0.19, 0.11, 0.02, 0.7, 0.3, 2, 0, 0x15171b, 6); caixa(0.012, 0.15, 0.09, 0.0, 0.7, 0.3, 2, 0, 0x9fd0ff, 6);   // o celular na mão direita
    caixa(0.04, 0.17, 1.14, 0.12, 1.98, 0, 0, 1, 1.12, 8);                // o cachecol aberto em cima da cabeça
    GEO = new THREE.BufferGeometry(); const at = (n, a, k) => GEO.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    at('position', P, 3); at('normal', N, 3); at('color', C, 3); at('aPeca', Q, 2); at('aSo', S, 1); GEO.setIndex(I); return GEO;
  }
  const GLSL = `
    #ifdef USE_INSTANCING
    { float md = floor(iA.x + 0.5), f = iA.y * 6.2832, T = uMult; float pe = aPeca.x;
      float some = aSo < 0.5 ? 0.0 : aSo < 2.5 ? (abs(aSo - iB.x) < 0.5 ? 0.0 : 1.0) : (abs(aSo - md) < 0.5 ? 0.0 : 1.0);
      float bx = 0.0, bz = 0.0, dx = 0.0, dz = 0.0, le = 0.0, ld = 0.0, y = 0.0, lean = 0.0, roll = 0.0, andou = 0.0, giro = 0.0;   // b = braço esquerdo, d = direito (z: para a frente; x: para o lado)
      float r = sin(T * 1.7 + f);
      if (md < 0.5) { bz = 0.06 + r * 0.03; dz = 0.06 - r * 0.03; roll = r * 0.015; giro = sin(T * 0.5 + f) * 0.25; }
      else if (md < 1.5 || md > 10.5) { float v = iA.z, w = T * v * 4.6 + f, a = md > 10.5 ? 0.85 : 0.5; le = sin(w) * a; ld = -le; bz = -le * 0.8; dz = le * 0.8; y = abs(cos(w)) * 0.045; lean = md > 10.5 ? -0.18 : -0.03; andou = v * T; if (md > 10.5) { bz += 0.5; dz += 0.5; } }
      else if (md < 2.5) { float k = max(0.0, sin(T * 7.0 + f)); y = k * 0.24; bz = 2.75 + k * 0.2; dz = 2.75 - k * 0.2; bx = 0.25; dx = 0.25; le = k * 0.2; ld = -k * 0.15; }
      else if (md < 3.5) { float k = max(0.0, sin(T * 9.0 + f)); bz = 1.5; dz = 1.5; bx = -0.32 + k * 0.34; dx = bx; }
      else if (md < 4.5) { dz = 2.8; dx = 0.42 + sin(T * 6.0 + f) * 0.3; bz = 0.1; y = max(0.0, sin(T * 3.0 + f)) * 0.05; }   // (9.5.0) acenando: a mão ia e voltava por dentro da própria cabeça
      else if (md < 5.5) { le = 1.5; ld = 1.5; y = -0.55; bz = 0.8; dz = 0.8 + max(0.0, r) * 0.5; }
      else if (md < 6.5) { dz = 1.95 + r * 0.05; dx = -0.35; bz = 0.12; giro = r * 0.06; }
      else if (md < 7.5) { float k = sin(T * 5.0 + f); dz = 1.75 + k * 0.45; bz = 1.55 - k * 0.45; dx = 0.15; bx = 0.15; lean = -0.12; y = max(0.0, k) * 0.05; }
      else if (md < 8.5) { bz = 2.95; dz = 2.95; bx = 0.42; dx = 0.42; roll = sin(T * 2.2 + iB.y) * 0.09; }
      else if (md < 9.5) { bz = 0.25; dz = 0.25; bx = 1.42; dx = 1.42; roll = sin(T * 2.6 + iB.y) * 0.14; y = abs(sin(T * 5.2 + iB.y)) * 0.1; }
      else { float k = sin(T * 4.6 + f); dz = 2.55 + k * 0.3; dx = 0.1; bz = 0.2; y = max(0.0, k) * 0.1; roll = k * 0.03; }
      vec3 q = transformed;
      if (pe > 0.5 && pe < 2.5) { float s = pe < 1.5 ? -1.0 : 1.0, az = s < 0.0 ? bz : dz, ax = s < 0.0 ? bx : dx; vec3 p = q - vec3(0.0, 1.27, s * 0.335);
        float cx = cos(ax * s), sx = sin(ax * s); p = vec3(p.x, p.y * cx + p.z * sx, -p.y * sx + p.z * cx);   // abre para fora
        float cz = cos(az), sz = sin(az); p = vec3(p.x * cz - p.y * sz, p.x * sz + p.y * cz, p.z); q = p + vec3(0.0, 1.27, s * 0.335);
        if (md > 8.5 && md < 9.5) { float w = clamp((abs(q.z) - 0.335) / 0.45, 0.0, 1.0); q.x -= 0.29 * w; q.y -= s * 0.07 * w; } }   // (9.5.0) abraçados: o braço passa por trás das costas do vizinho (entrava no peito dele)
      else if (pe > 2.5) { float a = pe < 3.5 ? le : ld; vec3 p = q - vec3(0.0, 0.74, 0.0); float c = cos(a), s = sin(a); q = vec3(p.x * c - p.y * s, p.x * s + p.y * c + 0.74, p.z); }
      if (q.y > 0.74 && pe < 2.5) { vec3 p = q - vec3(0.0, 0.74, 0.0); float c = cos(lean), s = sin(lean); q = vec3(p.x * c - p.y * s, p.x * s + p.y * c + 0.74, p.z); }
      { float c = cos(roll), s = sin(roll); q = vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c); }
      if (pe < 0.5 && transformed.y > 1.34) { float c = cos(giro), s = sin(giro); q = vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c); }
      q.y += y; if (iA.w > 0.0) q.x += mod(iB.z + andou, iA.w) - iB.z; else if (iA.w < 0.0) q.x += min(andou, -iA.w);
      transformed = some > 0.5 ? vec3(0.0, -50.0, 0.0) : q; }
    #endif`;
  function material() {
    if (MAT) return MAT;
    U = { uMult: { value: 0 } };
    MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
    MAT.onBeforeCompile = (sh) => {
      sh.uniforms.uMult = U.uMult;
      sh.vertexShader = 'attribute vec2 aPeca;\nattribute float aSo;\nuniform float uMult;\n#ifdef USE_INSTANCING\nattribute vec4 iA;\nattribute vec3 iB;\nattribute vec3 iCam;\nattribute vec3 iPele;\nattribute vec3 iCab;\nattribute vec3 iCalca;\n#endif\n' +
        sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING\n vColor.xyz = aPeca.y < 0.5 ? color.xyz : color.xyz * (aPeca.y < 1.5 ? iCam : aPeca.y < 2.5 ? iPele : aPeca.y < 3.5 ? iCab : iCalca);\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GLSL);
    };
    return MAT;
  }

  // ------------------------------------------------------------------ A MULTIDÃO
  // (9.5.0) ninguém nasce dentro de ninguém: quem está parado a menos de 66 cm de outro parado é afastado um pouco (uma vez só, ao montar). Quem anda ou corre e quem está abraçado fica como veio
  function afastar(L) {
    const P = L.filter((p) => { const m = typeof p.modo === 'string' ? p.modo : Object.keys(MODO)[p.modo | 0]; return m !== 'anda' && m !== 'corre' && m !== 'abraco' && m !== 'sentado'; }).sort((a, b) => a.x - b.x);
    for (let n = 0; n < 3; n++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length && P[j].x - P[i].x < 0.7; j++) {
      const a = P[i], b = P[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), D = 0.66 * ((a.esc || 1) + (b.esc || 1)) / 2; if (d >= D || Math.abs((a.y || 0) - (b.y || 0)) > 0.25) continue;
      const q = Math.min(0.12, (D - d) / 2), ux = d > 0.01 ? dx / d : 1, uz = d > 0.01 ? dz / d : 0; a.x -= ux * q; a.z -= uz * q; b.x += ux * q; b.z += uz * q;
    }
  }
  function criar(op) {
    afastar(op.lista);
    const L = op.lista, n = L.length, g = geometria().clone(), im = new THREE.InstancedMesh(g, material(), n);
    const A = new Float32Array(n * 4), B = new Float32Array(n * 3), K = [0, 1, 2, 3].map(() => new Float32Array(n * 3)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), c = new THREE.Color();
    const r = (i, k) => ((Math.sin((i + (op.semente || 1)) * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
    L.forEach((p, i) => {
      const e = p.esc || 0.94 + r(i, 1) * 0.12; E.set(0, -(p.ang || 0), 0); Q.setFromEuler(E); V.set(p.x, p.y || 0, p.z); Z.set(e, e, e); M.compose(V, Q, Z); im.setMatrixAt(i, M);
      A[i * 4] = typeof p.modo === 'string' ? MODO[p.modo] || 0 : p.modo || 0; A[i * 4 + 1] = p.fase == null ? r(i, 2) : p.fase; A[i * 4 + 2] = p.vel || 0; A[i * 4 + 3] = p.alc || 0;
      B[i * 3] = p.acc == null ? (r(i, 3) < 0.16 ? 1 : r(i, 3) < 0.3 ? 2 : 0) : p.acc; B[i * 3 + 1] = p.ritmo || 0; B[i * 3 + 2] = p.ini || 0;
      const cor = [p.cam == null ? 0xe8e8e2 : hexDe(p.cam), p.pele == null ? PELES[Math.floor(r(i, 4) * 6)] : hexDe(p.pele), p.cab == null ? CABELOS[Math.floor(r(i, 5) * r(i, 6) * 6)] : hexDe(p.cab), p.calca == null ? CALCAS[Math.floor(r(i, 7) * 6)] : hexDe(p.calca)];
      cor.forEach((h, k) => { c.setHex(h); K[k][i * 3] = c.r; K[k][i * 3 + 1] = c.g; K[k][i * 3 + 2] = c.b; });
    });
    const iA = new THREE.InstancedBufferAttribute(A, 4); g.setAttribute('iA', iA); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 3)); ['iCam', 'iPele', 'iCab', 'iCalca'].forEach((k, i) => g.setAttribute(k, new THREE.InstancedBufferAttribute(K[i], 3)));
    im.frustumCulled = false; im.userData.fixo = true;
    return { malha: im, n, quadro: (t) => { U.uMult.value = t; }, modo: (f) => { for (let i = 0; i < n; i++) { const m = f(L[i], i); if (m != null) A[i * 4] = typeof m === 'string' ? MODO[m] || 0 : m; } iA.needsUpdate = true; }, fechar: () => { if (im.parent) im.parent.remove(im); g.dispose(); try { im.dispose(); } catch (e) { /* nada */ } } };
  }
  // uma torcida: a camisa sai do uniforme. (8.20.0, pedido do Herick) 90% nas duas cores do time (60% a principal, 30% a segunda) e 10% de roupa comum, de qualquer cor
  const SOLTAS = [0xe8e8e2, 0x3a4048, 0x8c9199, 0xc9b48a, 0x5b7a6a, 0x7a3b4f, 0xd9a441, 0x5f86b3];
  function camisaDe(uni, k) { const c = Array.isArray(uni) ? uni : [uni.camisa, uni.listra]; return k < 0.6 ? hexDe(c[0]) : k < 0.9 ? hexDe(c[1] || c[0]) : SOLTAS[Math.floor((k - 0.9) * 10 * SOLTAS.length) % SOLTAS.length]; }

  // ------------------------------------------------------------------ TECIDO: bandeiras com mastro e faixas (balançam no vento, na placa de vídeo)
  let UP = null;
  function matPano(tex) {
    if (!UP) UP = { uPano: { value: 0 } };
    const m = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, alphaTest: 0.35 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uPano = UP.uPano;
      sh.vertexShader = 'attribute vec4 aVento;\nattribute vec3 aSobe;\nuniform float uPano;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float w = uPano * aVento.y + aVento.z; float o = sin(w - aVento.x * 5.0) * aVento.w * aVento.x; transformed += normal * o; transformed.y += sin(uPano * 2.3 + aVento.z) * 0.06 * aVento.w * step(0.01, aVento.x);
          float g = sin(uPano * aSobe.z + aVento.z) * aSobe.x; transformed.x += g * aSobe.y; }`);
    };
    return m;
  }
  // lista: { x, y, z (o pé do mastro), ang (para onde a frente olha), w, h, alto (altura do mastro), cel (o desenho na textura), agita (0 parada, 1 agitando) }
  function bandeiras(lista, tex, cel) {
    cel = cel || 1; const P = [], N = [], UV = [], I = [], W = [], S = [], g = new THREE.Group(), mastros = new Lote(), CC = 7;
    lista.forEach((b, q) => {
      const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), alto = b.alto || 3, w = b.w || 1.6, h = b.h || 1.05, k0 = ((b.cel || 0) % cel) / cel, f = q * 1.7;
      const lado = [-s, c], ini = P.length / 3;                               // o pano sai para o lado do mastro
      for (let l = 0; l < 2; l++) for (let i = 0; i < CC; i++) { const u = i / (CC - 1); P.push(b.x + lado[0] * u * w, (b.y || 0) + alto - l * h, b.z + lado[1] * u * w); N.push(c, 0, s); UV.push(k0 + (1 - u) / cel, 1 - l); W.push(u, 5.5, f, 0.16 * w / 1.6); S.push(0, 0, 0); }
      for (let i = 0; i < CC - 1; i++) { const a = ini + i, d = a + CC; I.push(a, d, a + 1, a + 1, d, d + 1); }
      mastros.caixa(0.04, alto, 0.04, 0xd9cfb4, b.x, (b.y || 0) + alto / 2, b.z);
    });
    const geo = new THREE.BufferGeometry(); const at = (n, a, k) => geo.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); at('position', P, 3); at('normal', N, 3); at('uv', UV, 2); at('aVento', W, 4); at('aSobe', S, 3); geo.setIndex(I);
    const m = new THREE.Mesh(geo, matPano(tex)), mm = mastros.malha(MAT_CORES); g.add(m); g.add(mm);
    return { malha: g, quadro: (t) => { UP.uPano.value = t; }, fechar: () => { if (g.parent) g.parent.remove(g); geo.dispose(); m.material.dispose(); if (tex.dispose) tex.dispose(); mm.geometry.dispose(); } };
  }
  // uma faixa de tecido esticada (w x h), o centro na origem, a frente em x+; amp: o quanto ela ondula
  function pano(op) {
    const CX = 14, CY = 3, P = [], N = [], UV = [], I = [], W = [], S = [], w = op.w, h = op.h, amp = op.amp == null ? 0.07 : op.amp;
    for (let l = 0; l <= CY; l++) for (let i = 0; i <= CX; i++) { const u = i / CX, v = l / CY; P.push(0, h / 2 - v * h, w / 2 - u * w); N.push(1, 0, 0); UV.push(u, 1 - v); W.push(Math.sin(u * Math.PI) * 0.8 + 0.2 * v + 0.02, 3.4, u * 9, amp); S.push(0, 0, 0); }
    for (let l = 0; l < CY; l++) for (let i = 0; i < CX; i++) { const a = l * (CX + 1) + i, d = a + CX + 1; I.push(a, d, a + 1, a + 1, d, d + 1); }
    const geo = new THREE.BufferGeometry(); const at = (n, a, k) => geo.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); at('position', P, 3); at('normal', N, 3); at('uv', UV, 2); at('aVento', W, 4); at('aSobe', S, 3); geo.setIndex(I);
    const m = new THREE.Mesh(geo, matPano(op.tex)); m.frustumCulled = false;
    return { malha: m, quadro: (t) => { UP.uPano.value = t; }, fechar: () => { if (m.parent) m.parent.remove(m); geo.dispose(); m.material.dispose(); op.tex.dispose(); } };
  }

  // ------------------------------------------------------------------ A FUMAÇA COLORIDA (o sinalizador): fontes = [[x, y, z]...]; e o papel picado
  let texF = null;
  const texFumaca = () => { if (texF) return texF; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), d = g.createRadialGradient(16, 16, 2, 16, 16, 15); d.addColorStop(0, 'rgba(255,255,255,.85)'); d.addColorStop(0.6, 'rgba(255,255,255,.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 32, 32); texF = new THREE.CanvasTexture(c); return texF; };
  function fumaca(op) {
    const F = op.fontes, n = (op.n || 26) * F.length, pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ size: op.tam || 2.6, map: texFumaca(), color: hexDe(op.cor), transparent: true, opacity: op.op || 0.42, depthWrite: false }), p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 3;
    const r = (i, k) => ((Math.sin(i * 41.3 + k * 17.7) * 9371.13) % 1 + 1) % 1, vento = op.vento || [0.35, 0.12], alto = op.alto || 5;
    return { malha: p, quadro: (t) => { for (let i = 0; i < n; i++) { const f = F[i % F.length], u = (t * (0.13 + r(i, 1) * 0.05) + r(i, 2)) % 1, e = u * u; pos[i * 3] = f[0] + (r(i, 3) - 0.5) * (0.5 + u * 3.4) + vento[0] * u * 9; pos[i * 3 + 1] = f[1] + u * alto; pos[i * 3 + 2] = f[2] + (r(i, 4) - 0.5) * (0.5 + u * 3.4) + vento[1] * e * 9; } g.attributes.position.needsUpdate = true; }, fechar: () => { if (p.parent) p.parent.remove(p); g.dispose(); m.dispose(); } };
  }
  function papel(op) {                                                     // o papel picado caindo numa caixa [x, y, z] (o centro de baixo) de tamanho [a, alto, c]
    const n = op.n || 220, pos = new Float32Array(n * 3), cor = new Float32Array(n * 3), g = new THREE.BufferGeometry(), c = new THREE.Color(), r = (i, k) => ((Math.sin(i * 12.71 + k * 53.1) * 7919.7) % 1 + 1) % 1, [cx, cy, cz] = op.em, [a, h, b] = op.caixa;
    for (let i = 0; i < n; i++) { c.setHex(hexDe(op.cores[i % op.cores.length])); cor[i * 3] = c.r; cor[i * 3 + 1] = c.g; cor[i * 3 + 2] = c.b; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); const m = new THREE.PointsMaterial({ size: op.tam || 0.1, vertexColors: true }), p = new THREE.Points(g, m); p.frustumCulled = false; const t0 = op.t0 || 0;
    return { malha: p, quadro: (t) => { p.visible = t >= t0; if (!p.visible) return; const q = t - t0; for (let i = 0; i < n; i++) { const v = 0.9 + r(i, 1) * 0.9, y0 = r(i, 2) * h, d = op.cai ? h + y0 - q * v * 1.6 : ((y0 - q * v) % h + h) % h; pos[i * 3] = cx + (r(i, 3) - 0.5) * a + Math.sin(q * 2 + i) * 0.25; pos[i * 3 + 1] = cy + Math.max(0.02, op.cai ? Math.min(d, h) : d); pos[i * 3 + 2] = cz + (r(i, 4) - 0.5) * b + Math.cos(q * 1.6 + i) * 0.2; } g.attributes.position.needsUpdate = true; }, fechar: () => { if (p.parent) p.parent.remove(p); g.dispose(); m.dispose(); } };
  }
  // a textura de uma bandeira: as listras do time e o escudo (cel desenhos lado a lado)
  function texBandeira(cores, emblema, texto) {
    const c = document.createElement('canvas'); c.width = 192; c.height = 48; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const [a, b] = cores.map((v) => (typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : v));
    const esc = (x, y, t) => { try { desenharEmblema(g, x, y, t, t, emblema); } catch (e) { /* sem escudo */ } };
    g.fillStyle = a; g.fillRect(0, 0, 64, 48); g.fillStyle = b; g.fillRect(0, 0, 64, 7); g.fillRect(0, 41, 64, 7); esc(20, 12, 24);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(64, i * 8, 64, 8); }
    g.fillStyle = b; g.fillRect(128, 0, 64, 48); g.fillStyle = a; g.beginPath(); g.moveTo(128, 0); g.lineTo(192, 48); g.lineTo(192, 30); g.lineTo(152, 0); g.closePath(); g.fill(); esc(134, 18, 26);
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t;
  }
  // ------------------------------------------------------------------ AS PLACAS: tudo o que tem texto ou desenho numa textura só (uma chamada; mais uma para as que brilham)
  //   P.poe(w, h, [x, y, z], ry, (g, W, H) => desenho, { px (pixels por metro), luz, rx })   P.texto(txt, fundo, cor, op) devolve um desenho pronto
  function placas(lado) {
    const T = lado || 1024, c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; let x = 0, y = 0, alt = 0; const Q = [], S = { grupo: new THREE.Group() };
    S.poe = (w, h, p, ry, fn, op) => {
      op = op || {}; let px = op.px || 64, W = Math.max(8, Math.round(w * px)), H = Math.max(8, Math.round(h * px)); if (W > T - 2) { px *= (T - 2) / W; W = T - 2; H = Math.max(8, Math.round(h * px)); }
      if (x + W + 2 > T) { x = 0; y += alt + 2; alt = 0; } if (y + H > T) { console.warn('[placas] sem espaço'); return S; }
      g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); fn(g, W, H); g.restore(); const q = { w, h, p, ry: ry || 0, rx: op.rx || 0, luz: !!op.luz, dois: !!op.dois, uv: [x / T, 1 - (y + H) / T, (x + W) / T, 1 - y / T] }; Q.push(q); x += W + 2; alt = Math.max(alt, H); S.ultimo = q; return S;
    };
    S.repete = (q, p, ry) => { Q.push(Object.assign({}, q, { p, ry: ry == null ? q.ry : ry })); return S; };   // a mesma arte em outro lugar
    S.texto = (txt, fundo, cor, op) => (g2, W, H) => { op = op || {}; if (fundo) { g2.fillStyle = fundo; g2.fillRect(0, 0, W, H); } if (op.borda) { g2.fillStyle = op.borda; const e = Math.max(2, H * 0.07); g2.fillRect(0, 0, W, e); g2.fillRect(0, H - e, W, e); } const L = String(txt).split('\n'); g2.fillStyle = cor; g2.textAlign = 'center'; g2.textBaseline = 'middle'; const hl = H * (op.enche || 0.8) / L.length; let f = Math.round(hl * 0.86); const fam = op.fam || 'Arial'; do { g2.font = 'bold ' + f + 'px ' + fam; f--; } while (f > 5 && L.some((l) => g2.measureText(l).width > W * (op.larg || 0.92))); L.forEach((l, i) => g2.fillText(l, W / 2, H / 2 + (i - (L.length - 1) / 2) * hl + 1)); };
    S.pronta = () => {
      const tex = new THREE.CanvasTexture(c); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; S.tex = tex;
      for (const luz of [false, true]) {
        const L = Q.filter((q) => q.luz === luz); if (!L.length) continue; const P = [], N = [], UV = [], I = [], v = new THREE.Vector3(), n = new THREE.Vector3(), E = new THREE.Euler(), M = new THREE.Matrix4();
        for (const q of L) for (const f of q.dois ? [0, 1] : [0]) { E.set(q.rx, q.ry + f * Math.PI, 0, 'YXZ'); M.makeRotationFromEuler(E); n.set(0, 0, 1).transformDirection(M); const b = P.length / 3; for (const [a, e] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { v.set(a * q.w / 2, e * q.h / 2, 0).applyMatrix4(M); P.push(q.p[0] + v.x + n.x * 0.004, q.p[1] + v.y, q.p[2] + v.z + n.z * 0.004); N.push(n.x, n.y, n.z); UV.push(a < 0 ? q.uv[0] : q.uv[2], e < 0 ? q.uv[1] : q.uv[3]); } I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(I);
        S.grupo.add(new THREE.Mesh(geo, new (luz ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ map: tex, transparent: true, alphaTest: 0.3 })));
      }
      return S.grupo;
    };
    return S;
  }
  window.Multidao = { criar, bandeiras, pano, fumaca, papel, texBandeira, placas, camisaDe, MODO, PELES, CABELOS, hexDe };
  window.FutebolJS.registrarFase({ id: 'multidao', nome: 'Multidão', nucleoMinimo: '8.4.0', iniciar: async () => {}, Multidao: window.Multidao });
})();
