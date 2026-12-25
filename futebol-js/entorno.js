/* =====================================================================
   FUTEBOL JS · entorno.js · (8.2.3) O QUE EXISTE EM VOLTA DA CIDADEZINHA (arquivo SEPARADO, como cemiterio.js)
   ---------------------------------------------------------------------
   Pedido do Herick: a barreira invisível ficava colada no lago, a borda do mundo aparecia (estradas que acabavam no nada) e os NPCs
   sumiam no meio do gramado. Agora a cidade acaba numa CERCA DE ARAME de sítio, 17 m mais longe, e do outro lado existe roça:
     · AND: até onde o jogador anda (a cerca). LIM (cidade.js) continua sendo o tamanho da textura do chão.
     · As ESTRADAS DE TERRA passam pelas porteiras e vão até algum lugar: dois sítios ao norte, a vila ao sul e a estrada do girassol
       atrás do lago. As duas de terra do oeste chegam na rua que dobra. As ruas que dobram têm casas e fazem a curva para trás dos morros.
     · SAIDAS: os caminhos de gente que passam da cerca e acabam na PORTA de uma casa (cidade.js põe na rede de caminhos): ninguém
       some no gramado, todo mundo entra em casa.
     · A AVENIDA acaba num túnel (oeste) e numa mata fechada (leste): os carros e o ônibus entram neles.
     · Roças: milho, cana, café, horta, girassol, laranjal, pasto com vacas, rolos de feno, trator que anda de dia, cata-vento que gira,
       a caixa d'água e a linha de alta tensão.
     · O PANORAMA: um cilindro com a serra, os morros, a mata e a cidade grande ao longe (as luzes dela acendem à noite) e outro com
       nuvens que andam devagar. Os dois acompanham a câmera: nunca se chega neles, e a cor sai do céu da hora.
   (8.8.5) A SERRA DE LONGE: os morros, a mata de fora e as torres (FOG_SERRA) aparecem de qualquer lugar da cidade e só mudam de cor com a distância; o panorama e as
     nuvens são sempre o fundo do quadro. Com neblina, a serra pintada e a de verdade se apagam juntas. Ver ligarSerra.
   DESEMPENHO: tudo parado é uma malha só (a cidade.js reparte em setores, setorizarPecas), os morros viraram uma peça (eram 33 chamadas
     de desenho), as estradas são duas e o panorama, duas (três à noite). Por quadro só mexem o cata-vento, o trator e as nuvens.
   (8.13.0) v.fora = 1 tira uma vaca do pasto; os estados 'presa' e 'foge' são da cena do rasgaMortalha.js.
   (8.6.2) O GADO também responde: vaca(H, v, acao, confianca) é chamado pelo animais.js quando o jogador mexe com uma vaca na cerca (estado 'gente'); deitada, ela só faz conta 6 vezes por segundo.
   (8.3.1) O GADO: dois rebanhos (11 bichos, com 2 bezerros) que pastam, andam, olham, bebem, deitam e dormem. Ver "O GADO".
   O cidade.js chama: criar(api) antes de montarCidade · montar(g, te) · tick(dt, hora) · ceu(cor, alcance, noite, nuv).
   Não salva nada.
   ===================================================================== */
(function () {
  'use strict';
  const XO = -58.4, XL = 57;                                              // o meio das duas estradas de terra norte-sul
  const AND = { x0: -121.2, x1: 121.2, z0: -92.2, z1: 92.2 }, CERCA = { x: 122.2, z: 93.2 };
  const VAOS_X = [[-61, -55.8], [54.4, 59.6]];                             // onde as estradas de terra passam pela cerca (norte e sul)
  const VAOS_O = [[-38.2, -33.4], [35.8, 40.6]], AVENIDA = [-5.4, 10.8];   // e no oeste; a avenida e as calçadas passam dos dois lados
  // as casas onde acaba o caminho de quem vai embora: a porta fica em (px, pz)
  const SITIO_N = { x: -58.4, z: -121, giro: 0, px: -60.1, pz: -117.2 }, SITIO_L = { x: 57, z: -121, giro: 0, px: 55.3, pz: -117.2 }, VILA = { x: 48.6, z: 110, giro: Math.PI / 2, px: 52.4, pz: 111.7 };
  const Z_CASA = 62;                                                       // a porta das casas das ruas que dobram (a de número do meio)
  // os caminhos de gente que passam da cerca. O último ponto é a porta
  const SAIDAS = [[[XO, -72], [XO, -92], [XO, -106], [-60.1, -114], [SITIO_N.px, SITIO_N.pz]], [[XL, -72], [XL, -92], [XL, -106], [55.3, -114], [SITIO_L.px, SITIO_L.pz]], [[XL, 72], [XL, 92], [XL, 106], [55.6, 111.7], [VILA.px, VILA.pz]]];
  const ZONAS = [{ x0: -62, x1: -55, z0: -118, z1: -74 }, { x0: 53.5, x1: 60, z0: -118, z1: -74 }, { x0: 51.8, x1: 60, z0: 74, z1: 113 }, { x0: -137, x1: -118, z0: -38, z1: -33.6 }, { x0: -137, x1: -118, z0: 36, z1: 40.4 }];
  // está num vão da cerca (estrada ou avenida)? É onde ele desiste e volta; no resto a cerca segura
  const noVao = (x, z) => (Math.abs(x) > 119 ? (z > AVENIDA[0] && z < AVENIDA[1]) || (x < 0 && VAOS_O.some(([a, b]) => z > a && z < b)) : VAOS_X.some(([a, b]) => x > a && x < b));

  // (8.8.5, defeito que o Herick mostrou: "eu consigo ver elas sendo cortadas") A SERRA DE LONGE. O horizonte pintado ficava a uns 220 m, e os morros de verdade, que
  //   vão de 80 a 480 m, passavam por DENTRO dele: de longe não existiam, e de perto iam furando a pintura, brancos de névoa. Agora:
  //     - o panorama e as nuvens são sempre o fundo do quadro, na frente de nada (FUNDO_LONGE);
  //     - os morros, a mata em cima deles e as torres têm FOG_SERRA no material: com a distância a cor vai para o verde azulado da mata pintada (e não para o
  //       branco do céu), e o que passa do fim da câmera não é cortado, só empurrado para o fundo, na ordem certa.
  //   Não custa nada: os 36 morros são 2.160 triângulos numa chamada só, e sem os dois nomes no material o desenho é o de sempre.
  const NEVOA = (f) => '(0.75 * clamp(1.0 - (' + f + ' - 70.0) / 90.0, 0.0, 1.0))';   // com neblina (ou a distância de renderização curta) a serra toda fica apagada, a pintada e a de verdade; o pé dela some na névoa do chão
  function ligarSerra() {
    const K = THREE.ShaderChunk; if (K.fog_vertex.indexOf('FOG_SERRA') >= 0) return;
    K.fog_vertex += '\n#ifdef FOG_SERRA\n\t{ float dS = gl_Position.w, fS = projectionMatrix[3][2] / (projectionMatrix[2][2] + 1.0), iS = fS * 0.9; if (dS > iS) gl_Position.z = mix(projectionMatrix[3][2] / iS - projectionMatrix[2][2], 0.99998, 1.0 - iS / dS) * dS; vSerraY = (modelMatrix * vec4(position, 1.0)).y; }\n#endif';
    for (const k of ['fog_pars_vertex', 'fog_pars_fragment']) K[k] += '\n#ifdef FOG_SERRA\n\tvarying float vSerraY;\n#endif';
    K.fog_fragment = '#if defined(FOG_SERRA) && defined(USE_FOG) && !defined(FOG_EXP2)\n\t{ float kS = smoothstep(fogNear * 0.85, fogFar * 1.5, fogDepth), nS = ' + NEVOA('fogFar') + '; vec3 tS = mix(fogColor * vec3(0.52, 0.66, 0.60), fogColor, max(nS, 1.0 - smoothstep(0.0, mix(9.0, 26.0, nS), vSerraY)));\n\t\tgl_FragColor.rgb = mix(gl_FragColor.rgb, tS, 0.92 * kS + 0.08 * kS * nS); }\n#else\n' + K.fog_fragment + '\n#endif';
  }
  const ALCANCE = { value: 215 };                                         // até onde se enxerga agora (ceu)
  const deFundo = (m, z, serra) => { m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tgl_Position.z = float(FUNDO_LONGE) * gl_Position.w;'); sh.uniforms.uAlc = ALCANCE; sh.fragmentShader = 'uniform float uAlc;\n' + sh.fragmentShader.replace('#include <fog_fragment>', '#ifdef FUNDO_SERRA\n\tgl_FragColor.rgb = mix(gl_FragColor.rgb, diffuse, ' + NEVOA('uAlc') + ');\n#endif'); }; m.defines = Object.assign({ FUNDO_LONGE: z }, serra ? { FUNDO_SERRA: 1 } : null); return m; };

  function criar(api) {
    ligarSerra();
    const { Geo, MAT, guardar, texCanvas, granular, semente, janela, porta, telhado, escurece, AV, RUA_FORA, TONS_GRAMA, TONS_TERRA, ESTRADA_L } = api, S = api.S;
    const M = { pas: null, trator: null, tt: 0, pan: null, luz: null, nuv: null, giroN: 0 };
    const rnd = semente(8116), pk = (l) => l[Math.floor(rnd() * l.length)];

    // copia uma peça montada na origem para o lugar dela, girada
    function juntar(D, G, x, z, giro) {
      const c = Math.cos(giro), sn = Math.sin(giro);
      for (let k = 0; k < G.p.length; k += 3) { const px = G.p[k], pz = G.p[k + 2], nx = G.n[k], nz = G.n[k + 2]; D.p.push(x + px * c + pz * sn, G.p[k + 1], z - px * sn + pz * c); D.n.push(nx * c + nz * sn, G.n[k + 1], -nx * sn + nz * c); }
      for (const v of G.c) D.c.push(v);
    }
    // uma casa simples (a frente é +z antes de girar): parede, barrado, telhado, porta, duas janelas na frente, uma de cada lado, varanda se pedir
    function casinha(D, x, z, giro, cor, o) {
      o = o || {}; const w = o.w || 8, d = o.d || 6.4, h = 2.9, G = new Geo(); G.vid = new Geo();
      G.gt = 4; G.box(w, h, d, cor, 0, 0, 0); G.gt = Math.round(x + z) % 2 ? 26 : 4; G.box(w + 0.08, 0.6, d + 0.08, escurece(cor, 0.72), 0, 0, 0); G.gt = 0;
      const uP = o.uP == null ? -1.7 : o.uP; porta(G, w, d, 'f', uP, 0.95, 2.1, pk(['#7a4a2a', '#3a5f8a', '#8a2f2a', '#2f6a4a']));
      janela(G, w, d, 'f', uP + 2.6, 1.0, 1.2, 1.05); janela(G, w, d, 'r', 0, 1.0, 1.0, 1.0); janela(G, w, d, 'l', 0, 1.0, 1.0, 1.0); janela(G, w, d, 'b', 0.8, 1.0, 1.0, 1.0);
      telhado(G, w, d, h, 1.5, 0.45, o.telha || pk(['#b5552e', '#9c4a2a', '#a8603a']), 'x', cor);
      if (o.varanda) { for (const u of [-w / 2 + 0.2, w / 2 - 0.2]) G.box(0.16, 2.3, 0.16, '#6b4a2b', u, 0, d / 2 + 1.7); G.quad([-w / 2, 2.35, d / 2 + 1.95], [w / 2, 2.35, d / 2 + 1.95], [w / 2, 2.85, d / 2], [-w / 2, 2.85, d / 2], '#9c4a2a', [0, 1, 0.3]); G.quad([-w / 2, 2.33, d / 2 + 1.95], [w / 2, 2.33, d / 2 + 1.95], [w / 2, 2.83, d / 2], [-w / 2, 2.83, d / 2], '#5b3a22', [0, -1, -0.3]); G.box(w, 0.1, 1.9, '#b8a888', 0, 0, d / 2 + 0.95); }
      if (o.chamine) G.box(0.55, 1.4, 0.55, '#a5583a', w * 0.28, 3.6, -0.8);
      juntar(D, G, x, z, giro);
      if (G.vid.p.length) juntar(S.vidros || (S.vidros = new Geo()), G.vid, x, z, giro);   // as janelas que acendem à noite
    }
    const arvore = (G, x, z, k, frutas) => {
      const ht = 1.9 * k; G.feito(1, () => {
        G.box(0.32 * k, ht, 0.32 * k, '#6c4a2a', x, 0, z); const n = 2 + Math.floor(rnd() * 2), V = ['#3f7a33', '#4f8a3a', '#5a9a44', '#356b2c'];
        for (let i = 0; i < n; i++) { const s = (2.6 - i * 0.6 + rnd() * 0.4) * k; G.box(s, (1.1 + rnd() * 0.4) * k, s * (0.85 + rnd() * 0.3), pk(V), x + (rnd() - 0.5) * 0.5 * k, ht * 0.85 + i * 0.95 * k, z + (rnd() - 0.5) * 0.5 * k); }
      });
      if (frutas) for (let i = 0; i < 7; i++) { const a = rnd() * 6.28; G.box(0.24, 0.24, 0.24, '#f08a24', x + Math.cos(a) * 1.28 * k, ht + 0.1 + rnd() * 1.1 * k, z + Math.sin(a) * 1.28 * k); }
    };
    // uma fita de estrada seguindo os pontos (u = metros ao longo / comp, v = de um lado ao outro)
    function fita(D, pts, larg, comp, y) {
      let L = 0; const E = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz) || 1, px = -dz / n * larg / 2, pz = dx / n * larg / 2;
        if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        E.push([pts[i][0] + px, pts[i][1] + pz, pts[i][0] - px, pts[i][1] - pz, L / comp]);
      }
      for (let i = 1; i < E.length; i++) { const a = E[i - 1], b = E[i];
        for (const [x, z, u, v] of [[a[0], a[1], a[4], 0], [b[0], b[1], b[4], 0], [b[2], b[3], b[4], 1], [a[0], a[1], a[4], 0], [b[2], b[3], b[4], 1], [a[2], a[3], a[4], 1]]) { D.p.push(x, y, z); D.n.push(0, 1, 0); D.u.push(u, v); } }
    }
    // pontos de uma curva suave passando pelos dados (Catmull-Rom)
    function curva(P, passo) {
      const R = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / (passo || 5)));
        for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; R.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
      R.push(P[P.length - 1]); return R;
    }
    const malhaFita = (D, mat) => { const q = guardar(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.Float32BufferAttribute(D.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(D.n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(D.u, 2)); return new THREE.Mesh(q, mat); };
    // a terra batida das estradas: quadradinhos com a beira torta (a mesma cara das ruas de terra pintadas no chão da cidade)
    const TERRA_L = 24, texTerra = () => { const t = texCanvas(256, 56, (g, w, h) => {
      const r = semente(2468), c = 6; let a = 0, b = 0; g.clearRect(0, 0, w, h);
      for (let i = 0; i < w / c; i++) { a = Math.max(0, Math.min(5, a + (r() - 0.5) * 4)); b = Math.max(0, Math.min(5, b + (r() - 0.5) * 4));
        for (let y = Math.round(a); y < h - b; y += c) { const beira = y < 9 || y > h - 14, verde = r() < (beira ? 0.24 : 0.035); g.fillStyle = verde ? TONS_GRAMA[Math.floor(r() * TONS_GRAMA.length)] : TONS_TERRA[Math.floor(r() * TONS_TERRA.length)]; g.fillRect(i * c, y, c, Math.min(c, h - b - y)); } }
      g.globalAlpha = 0.35; for (const y of [17, 37]) for (let x = 0; x < w; x += 5) if (r() < 0.7) { g.fillStyle = '#9c7445'; g.fillRect(x, y + Math.floor(r() * 3), 4, 3); } g.globalAlpha = 1;   // as duas marcas de pneu
    }, false); t.wrapS = THREE.RepeatWrapping; return t; };

    // ================================================================ OS MORROS (uma peça só): as mesmas esferas facetadas, agora com capões de mato
    const MORROS = [];
    function morros(g) {
      const r = semente(5150), base = new THREE.SphereGeometry(1, 12, 7).toNonIndexed(), P = base.attributes.position, D = { p: [], n: [], c: [] }, C = [0x6f9a4a, 0x5f8a40, 0x7ea558].map((h) => new THREE.Color(h)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], n = new THREE.Vector3(), u = new THREE.Vector3();
      const morro = (x, z, rx, ry, rz) => {
        const cor = C[Math.floor(r() * 3)], g0 = r() * 3; MORROS.push({ x, z, rx, ry, rz, g: g0 }); q.setFromEuler(e.set(0, g0, 0)); m4.compose(u.set(x, -ry * 0.35, z), q, n.set(rx, ry, rz));
        for (let i = 0; i < P.count; i += 3) { let fundo = true; for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(P, i + k).applyMatrix4(m4); if (v[k].y > -0.5) fundo = false; } if (fundo) continue;   // o que fica debaixo do chão não é guardado
          n.subVectors(v[1], v[0]); u.subVectors(v[2], v[0]); n.cross(u).normalize(); const k = 0.94 + r() * 0.12;
          for (const w of v) { D.p.push(w.x, w.y, w.z); D.n.push(n.x, n.y, n.z); D.c.push(cor.r * k, cor.g * k, cor.b * k); } }
      };
      for (let i = 0; i < 16; i++) morro(-270 + i * 36 + r() * 14, -168 - r() * 50, 30 + r() * 26, 15 + r() * 17, 20 + r() * 14);   // ao norte, a serra
      for (let i = 0; i < 11; i++) morro(-260 + i * 52 + r() * 18, 168 + r() * 44, 28 + r() * 20, 9 + r() * 10, 18 + r() * 12);
      for (const s of [-1, 1]) for (const z of [-118, -84, 78, 112]) morro(s * (196 + r() * 30), z + r() * 12, 24 + r() * 14, 10 + r() * 10, 20 + r() * 10);
      morro(-292, 2, 32, 30, 46);                                        // o morro do túnel
      const mat = guardar(new THREE.MeshLambertMaterial({ vertexColors: true })); mat.defines = { FOG_SERRA: 1 }; mat.userData.gfxChao = 1;   // (8.1.11) os morros também ganham a grama
      const q2 = guardar(new THREE.BufferGeometry()); for (const [k, a] of [['position', D.p], ['normal', D.n], ['color', D.c]]) q2.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); base.dispose(); const mo = new THREE.Mesh(q2, mat); mo.frustumCulled = false; g.add(mo);   // (8.8.5) sempre à vista, numa chamada só
    }
    // a altura do morro num ponto (para plantar árvore em cima dele)
    function alturaMorro(x, z) { let h = 0; for (const m of MORROS) { const c = Math.cos(-m.g), s = Math.sin(-m.g), dx = x - m.x, dz = z - m.z, lx = (dx * c + dz * s) / m.rx, lz = (-dx * s + dz * c) / m.rz, r2 = lx * lx + lz * lz; if (r2 < 1) h = Math.max(h, m.ry * (Math.sqrt(1 - r2) * 0.96 - 0.35)); } return h; }

    // ================================================================ AS ROÇAS
    const chaoR = (G, x0, x1, z0, z1, cor) => G.quad([x0, 0.02, z0], [x1, 0.02, z0], [x1, 0.02, z1], [x0, 0.02, z1], cor, [0, 1, 0]);
    function leiras(G, x0, x1, z0, z1, passo, larg, alt, cores, chao, topo) {   // fileiras compridas ao longo de x
      chaoR(G, x0 - 1, x1 + 1, z0 - 1, z1 + 1, chao);
      let i = 0; for (let z = z0; z <= z1 + 0.01; z += passo, i++) for (let x = x0; x < x1; x += 8) { const w = Math.min(8, x1 - x), h = alt * (0.88 + rnd() * 0.24); G.feito(9, () => G.box(w, h, larg, cores[Math.floor(rnd() * cores.length)], x + w / 2, 0, z)); if (topo) for (let k = 0.6; k < w; k += topo.passo) if (rnd() < 0.85) G.box(topo.t, topo.t * 0.7, topo.t, pk(topo.cores), x + k, h - 0.05 + rnd() * 0.25, z + (rnd() - 0.5) * 0.3); }
    }
    // ================================================================ O GADO (8.3.1, pedido do Herick: "adicione animações e melhore os modelos das vacas")
    //   Cada vaca é feita de 12 pedaços (corpo, pescoço, cabeça, rabo e, por perna, coxa e canela) com o corpo arredondado, manchas próprias e quatro
    //   raças (holandesa preta, holandesa vermelha, jersey e nelore, a do cupim); há dois bezerros, que andam atrás da mãe.
    //   Elas PASTAM (a cabeça no capim, arrancando e dando um passo de vez em quando), ANDAM, OLHAM (viram a cabeça para quem chega na cerca), BEBEM no
    //   cocho, RUMINAM deitadas e DORMEM de noite; o rabo espanta as moscas. Quando o jogador fica na cerca, uma curiosa chega perto.
    //   DESEMPENHO: cada rebanho é UMA chamada de desenho (SkinnedMesh; os pedaços são os "ossos", sem árvore de objetos). Só faz conta com o
    //   jogador a menos de 80 m e na frente da câmera; a mais de 135 m o rebanho nem é desenhado.
    const GADO = [], OSSOS = 12;
    const RACAS = [{ a: '#f3efe6', b: '#2a2523', foc: '#d9a49a', manchas: 6 }, { a: '#f3ece0', b: '#8f4526', foc: '#dba898', manchas: 6 }, { a: '#bb7f47', b: '#8a5630', foc: '#4a3530', manchas: 0 }, { a: '#e4e1da', b: '#a9a59d', foc: '#3f3a38', manchas: 0, cupim: true }];
    function pecasDaVaca(R, bezerro) {                                     // devolve [osso, Geo]; cada pedaço é montado com a junta dele na origem. A frente é +x
      const P = [], B = []; for (let i = 0; i < R.manchas; i++) B.push([-0.92 + i * 0.35 + rnd() * 0.16, 0.95 + rnd() * 0.48, (rnd() < 0.5 ? -1 : 1) * (0.12 + rnd() * 0.26), 0.19 + rnd() * 0.15]);
      const tom = (cor, k) => (k >= 1 ? cor : escurece(cor, k));
      // um tubo ao longo de x: S = [x, y do meio, meia altura, meia largura]; lados = quantos lados; cor(x, y, z) por face
      const tubo = (G, S, lados, cor) => {
        const an = (i, q) => { const t = (q + 0.5) / lados * 6.28318, c = Math.cos(t), s = Math.sin(t), e = 0.78, m = S[i]; return [m[0], m[1] + Math.sign(s) * Math.pow(Math.abs(s), e) * m[2], Math.sign(c) * Math.pow(Math.abs(c), e) * m[3]]; };
        for (let i = 0; i + 1 < S.length; i++) for (let q = 0; q < lados; q++) { const a = an(i, q), b = an(i + 1, q), c = an(i + 1, q + 1), d = an(i, q + 1), mx = (a[0] + b[0]) / 2, my = (a[1] + c[1]) / 2, mz = (a[2] + c[2]) / 2; G.quad(a, b, c, d, cor(mx, my, mz), [(S[i][2] - S[i + 1][2]) * 0.6, my - (S[i][1] + S[i + 1][1]) / 2, mz]); }
        for (const [i, f] of [[0, -1], [S.length - 1, 1]]) for (let q = 1; q + 1 < lados; q++) { const a = an(i, 0), b = an(i, q), c = an(i, q + 1); G.tri(a, b, c, cor(a[0], S[i][1], 0), [f, 0, 0]); }
      };
      const manchado = (x, y, z) => { for (const m of B) if (Math.hypot(x - m[0], (y - m[1]) * 0.9, z - m[2]) < m[3]) return R.b; return y < 0.74 ? tom(R.a, 0.86) : R.a; };
      const novo = (osso) => { const G = new Geo(); G.gt = 28; P.push([osso, G]); return G; };
      { const G = novo(0), cp = R.cupim ? 0.13 : 0, S = [[-0.94, 1.14, 0.17, 0.13], [-0.88, 1.10, 0.29, 0.23], [-0.72, 1.07, 0.35, 0.30], [-0.48, 1.03, 0.385, 0.33], [-0.20, 1.00, 0.405, 0.355], [0.08, 0.99, 0.41, 0.36], [0.32, 1.01 + cp * 0.3, 0.40 + cp * 0.3, 0.335], [0.50, 1.04 + cp, 0.39 + cp, 0.30], [0.66, 1.06 + cp * 0.7, 0.36 + cp * 0.7, 0.26], [0.82, 1.09, 0.28, 0.20], [0.92, 1.12, 0.17, 0.13]];
        const S2 = []; for (let i = 0; i < S.length; i++) { S2.push(S[i]); if (R.manchas && i > 0 && i + 2 < S.length) S2.push(S[i].map((v, k) => (v + S[i + 1][k]) / 2)); }   // as malhadas têm mais fatias: a mancha fica com contorno
        tubo(G, S2, R.manchas ? 12 : 10, manchado);
        if (!bezerro) { const c = '#e6b3a6'; tubo(G, [[-0.70, 0.66, 0.05, 0.08], [-0.60, 0.62, 0.11, 0.15], [-0.42, 0.62, 0.11, 0.15], [-0.30, 0.67, 0.05, 0.08]], 6, () => c); for (const x of [-0.58, -0.44]) for (const z of [-0.07, 0.07]) G.box(0.035, 0.08, 0.035, '#d89a8c', x, 0.45, z); } }   // o úbere
      { const G = novo(1); tubo(G, [[-0.14, -0.02, 0.29, 0.20], [0.08, 0.00, 0.24, 0.16], [0.28, 0.03, 0.19, 0.135], [0.50, 0.05, 0.155, 0.12]], 8, (x) => (R.manchas ? (x < 0.2 ? R.b : R.a) : R.a));
        G.quad([-0.05, -0.28, 0], [0.40, -0.12, 0], [0.34, -0.20, 0], [0.05, -0.40, 0], tom(R.a, 0.9), [0, 0, 1]); G.quad([-0.05, -0.28, 0], [0.40, -0.12, 0], [0.34, -0.20, 0], [0.05, -0.40, 0], tom(R.a, 0.9), [0, 0, -1]); }   // a barbela
      { const G = novo(2), lado = R.manchas ? R.b : R.a;
        tubo(G, [[-0.08, 0.02, 0.12, 0.10], [0.02, 0.03, 0.165, 0.145], [0.16, 0.01, 0.15, 0.135], [0.30, -0.02, 0.115, 0.10], [0.40, -0.03, 0.105, 0.105]], 8, (x, y, z) => (Math.abs(z) < 0.07 && y > 0 && R.manchas ? '#f6f3ea' : lado));
        tubo(G, [[0.395, -0.03, 0.110, 0.112], [0.47, -0.035, 0.105, 0.115], [0.525, -0.04, 0.07, 0.085]], 8, () => R.foc);
        G.gt = 22; for (const z of [-1, 1]) { G.box(0.02, 0.035, 0.035, '#2a1c1a', 0.52, -0.03, z * 0.045); G.box(0.06, 0.06, 0.03, '#120e0d', 0.165, 0.035, z * 0.138); G.box(0.02, 0.02, 0.034, '#f4f4f0', 0.182, 0.066, z * 0.139); } G.gt = 28;   // as ventas e os olhos
        G.box(0.10, 0.012, 0.10, '#8a5a52', 0.45, -0.122, 0);              // a boca
        for (const z of [-1, 1]) { G.quad([-0.02, 0.10, z * 0.12], [0.05, 0.06, z * 0.12], [0.05, 0.00, z * 0.34], [-0.05, 0.05, z * 0.31], lado, [1, 1, 0]); G.quad([-0.02, 0.10, z * 0.12], [0.05, 0.06, z * 0.12], [0.05, 0.00, z * 0.34], [-0.05, 0.05, z * 0.31], '#d8a698', [-1, -1, 0]); }   // as orelhas
        if (!bezerro) for (const z of [-1, 1]) { G.box(0.05, 0.05, 0.08, '#d8cdb2', -0.01, 0.15, z * 0.115); G.box(0.04, 0.10, 0.04, '#cfc3a4', 0.0, 0.17, z * 0.155); G.box(0.03, 0.06, 0.03, '#5a5044', 0.012, 0.265, z * 0.15); }
        G.box(0.10, 0.05, 0.09, R.manchas ? '#f6f3ea' : tom(R.a, 0.8), 0.0, 0.18, 0);
        if (!bezerro) G.box(0.012, 0.07, 0.06, '#f2c230', 0.03, 0.02, 0.27); }   // o topete e o brinco amarelo
      { const G = novo(3); G.box(0.055, 0.62, 0.055, R.a, 0, -0.62, 0); G.box(0.10, 0.22, 0.10, R.manchas ? '#f0ece2' : '#3a302a', 0, -0.82, 0); }
      const pe = R.manchas ? '#f0ece2' : tom(R.a, 0.8);
      for (let i = 0; i < 4; i++) { const tras = i > 1, C = novo(4 + i), h = tras ? 0.42 : 0.40;
        const secao = (G, y0, y1, a0, a1, b0, b1, dx, cor) => { const p = (y, a, b, sx, sz, d) => [d + sx * a, y, sz * b]; for (const [s1, t1, s2, t2, f] of [[1, -1, 1, 1, [1, 0, 0]], [-1, -1, -1, 1, [-1, 0, 0]], [-1, 1, 1, 1, [0, 0, 1]], [-1, -1, 1, -1, [0, 0, -1]]]) G.quad(p(y0, a0, b0, s1, t1, 0), p(y0, a0, b0, s2, t2, 0), p(y1, a1, b1, s2, t2, dx), p(y1, a1, b1, s1, t1, dx), cor, f); };
        secao(C, 0.16, -0.14, tras ? 0.20 : 0.15, tras ? 0.13 : 0.10, 0.09, 0.075, 0, R.manchas && rnd() < 0.6 ? R.b : R.a); secao(C, -0.14, -h, tras ? 0.13 : 0.10, 0.062, 0.075, 0.055, 0, R.a);
        const L = novo(8 + i), fim = tras ? -0.40 : -0.38; secao(L, 0.03, -0.05, 0.068, 0.062, 0.06, 0.056, 0, R.a); secao(L, -0.05, fim + 0.17, 0.062, 0.046, 0.056, 0.044, 0, pe); secao(L, fim + 0.17, fim + 0.08, 0.046, 0.058, 0.044, 0.055, 0.005, pe); L.gt = 22; secao(L, fim + 0.08, fim, 0.060, 0.082, 0.057, 0.068, 0.012, '#2c2622'); }
      return P;
    }
    // area: onde o rebanho anda. evita: [x, z, raio]. cocho: [x, z, para onde olha] ou null
    function rebanho(g, area, lista, evita, cocho) {
      const D = { p: [], n: [], c: [], i: [], w: [] }, V = [], ossos = [];
      lista.forEach((t, n) => { const bez = t[1] === 'b', R = RACAS[t[0]];
        for (const [o, G] of pecasDaVaca(R, bez)) { for (const v of G.p) D.p.push(v); for (const v of G.n) D.n.push(v); for (const v of G.c) D.c.push(v); for (let k = 0; k < G.p.length / 3; k++) { D.i.push(n * OSSOS + o, 0, 0, 0); D.w.push(1, 0, 0, 0); } }
        for (let k = 0; k < OSSOS; k++) { const b = new THREE.Bone(); b.matrixAutoUpdate = false; ossos.push(b); }
        V.push({ x: t[2], z: t[3], yaw: rnd() * 6.28, vy: 0, st: 'pasta', t: 2 + rnd() * 6, k: bez ? 0.56 : 0.96 + rnd() * 0.10, bez, mae: bez ? n - 1 : -1, pes: 0.65, cab: -0.2, lado: 0, fase: rnd() * 6, vel: 0, dt: 0, desl: rnd() * 9, ax: 0, az: 0, passo: 0 }); });
      const q = guardar(new THREE.BufferGeometry()); for (const [k, a] of [['position', D.p], ['normal', D.n], ['color', D.c]]) q.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
      q.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(D.i, 4)); q.setAttribute('skinWeight', new THREE.Float32BufferAttribute(D.w, 4));
      const cx = (area[0] + area[1]) / 2, cz = (area[2] + area[3]) / 2; q.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, 0.8, cz), Math.hypot(area[1] - area[0], area[3] - area[2]) / 2 + 1.5);
      const m = new THREE.SkinnedMesh(q, guardar(new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true }))); m.userData.fixo = true; m.userData.semRamo = true;
      const inv = ossos.map(() => new THREE.Matrix4()), esq = new THREE.Skeleton(ossos, inv); guardar({ dispose() { esq.dispose(); } }); m.bindMode = 'detached'; m.bind(esq, new THREE.Matrix4()); g.add(m); const up = esq.update.bind(esq); esq.update = () => { if (H.sujo) { H.sujo = false; up(); } };   // (8.6.2) as juntas só vão para a placa de vídeo quando alguma vaca se mexeu ·   // (detached: os ossos ficam nas medidas da cidade, que é montada longe do estádio)
      const H = { m, V, ossos, area, evita, cocho, cx, cz, bebe: null, curiosa: null, pronto: false, sujo: true, lim: cz < 0 ? [area[0] - 1, area[1] + 1, area[2], -94.7] : [area[0] - 1, area[1] + 1, 94.7, area[3]] }; GADO.push(H); D.p = D.n = D.c = D.i = D.w = null; return H;
    }
    const gE = new THREE.Euler(), gM = new THREE.Matrix4(), gQ = new THREE.Matrix4(), gV = new THREE.Vector3();
    const osso = (H, i, pai, x, y, z, rx, ry, rz) => { gE.set(rx, ry, rz); gM.makeRotationFromEuler(gE).setPosition(x, y, z); H.ossos[i].matrixWorld.multiplyMatrices(pai, gM); return H.ossos[i].matrixWorld; };
    const giroPara = (a, b, k) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return a + clampG(d, -k, k); }, clampG = (v, a, b) => (v < a ? a : v > b ? b : v);
    function livreG(H, v, x, z, folga) { const A = H.area; if (x < A[0] || x > A[1] || z < A[2] || z > A[3]) return false; for (const e of H.evita) if (Math.hypot(x - e[0], z - e[1]) < e[2] + 0.9) return false; for (const o of H.V) if (o !== v && Math.hypot(x - o.x, z - o.z) < (folga || 2.3) * (o.bez || v.bez ? 0.75 : 1)) return false; return true; }
    function mudarG(H, v, noite, J) {                                      // o que ela faz agora
      const r = rnd(), A = H.area; if (H.bebe === v) H.bebe = null; if (H.curiosa === v) H.curiosa = null;
      const reto = (x, z) => { const L = Math.hypot(x - v.x, z - v.z), n = Math.ceil(L / 0.7); for (let i = 1; i < n; i++) { const px = v.x + (x - v.x) * i / n, pz = v.z + (z - v.z) * i / n; for (const e of H.evita) if (Math.hypot(px - e[0], pz - e[1]) < e[2] + 0.45) return false; for (const o of H.V) if (o !== v && Math.hypot(px - o.x, pz - o.z) < 1.5) return false; } return true; };   // o caminho até lá está livre?
      const ir = (x, z, depois) => { if (!reto(x, z)) { v.st = 'pasta'; v.t = 3 + rnd() * 5; return; } v.st = 'anda'; v.ax = x; v.az = z; v.depois = depois || 'pasta'; v.t = 26; };
      if (noite && r < 0.8) { if (livreG(H, v, v.x, v.z, 1.9)) { v.st = 'deita'; v.t = 60 + rnd() * 80; return; } }
      if (v.st === 'deita') { v.st = 'olha'; v.t = 4 + rnd() * 4; return; }
      if (v.bez) { const M = H.V[v.mae]; if (Math.hypot(M.x - v.x, M.z - v.z) > 3.4) for (let k = 0; k < 8; k++) { const a = rnd() * 6.28, x = M.x + Math.cos(a) * 2.3, z = M.z + Math.sin(a) * 2.3; if (livreG(H, v, x, z, 2) && reto(x, z)) return ir(x, z); } }
      else {
        const dj = J ? Math.hypot(J.x - v.x, J.z - v.z) : 99, beira = J && Math.abs(J.z - H.cz) < 26 && J.x > A[0] - 3 && J.x < A[1] + 3;
        if (beira && !H.curiosa && dj < 26 && dj > 5 && r < 0.45) { const z = clampG(J.z, A[2] + 0.4, A[3] - 0.4), x = clampG(J.x + (rnd() - 0.5) * 3, A[0], A[1]); if (livreG(H, v, x, z) && reto(x, z)) { H.curiosa = v; return ir(x, z, 'olha'); } }
        if (H.cocho && !H.bebe && r < 0.16 && livreG({ area: [-99, 99, -199, 199], evita: [], V: H.V }, v, H.cocho[0], H.cocho[1]) && reto(H.cocho[0], H.cocho[1])) { H.bebe = v; return ir(H.cocho[0], H.cocho[1], 'bebe'); }
        if (r > 0.93) { v.st = 'deita'; v.t = 20 + rnd() * 30; if (livreG(H, v, v.x, v.z, 1.9)) return; }
      }
      if (r < 0.42) for (let k = 0; k < 10; k++) { const a = v.yaw + (rnd() - 0.5) * 3.4, d = 4 + rnd() * 9, x = v.x + Math.cos(a) * d, z = v.z - Math.sin(a) * d; if (livreG(H, v, x, z) && reto(x, z)) return ir(x, z); }
      if (r < 0.60) { v.st = 'olha'; v.t = 4 + rnd() * 5; return; }
      v.st = 'pasta'; v.t = 9 + rnd() * 16;
    }
    function tickGado(dt, hora) {
      const J = S.jog, noite = hora >= 20 || hora < 5.6; const dtQ = Math.min(dt, 0.1);
      for (const H of GADO) {
        const d = J ? Math.hypot(J.x - clampG(J.x, H.area[0], H.area[1]), J.z - clampG(J.z, H.area[2], H.area[3])) : 0; H.m.visible = d < 135; if (H.pronto && (d > 80 || !H.m.visible)) continue; const novoH = !H.pronto; H.pronto = true;
        for (let n = 0; n < H.V.length; n++) { const v = H.V[n]; let dt = dtQ; if (v.fora) { if (v.fora === 1) { v.fora = 2; v.x = 900; v.vel = 0; H.sujo = true; for (let k = 0; k < OSSOS; k++) H.ossos[n * OSSOS + k].matrixWorld.makeScale(0, 0, 0); } continue; } if (v.st === 'deita' && v.dt > 0.98 && !novoH) { v.ac6 = (v.ac6 || 0) + dtQ; if (v.ac6 < 0.16) continue; dt = v.ac6; v.ac6 = 0; } H.sujo = true; v.desl += dt; if ((v.t -= dt) <= 0) mudarG(H, v, noite, J);
          let quer = 0, neck = 0.62, cab = -0.75, lado = 0; const t = v.desl;
          if (v.st === 'anda') {
            const dx = v.ax - v.x, dz = v.az - v.z, dd = Math.hypot(dx, dz), al = Math.atan2(-dz, dx); neck = 0.10 + Math.sin(v.fase * 2) * 0.03; cab = -0.42;
            if (dd < 0.35) { v.st = v.depois; v.t = v.depois === 'bebe' ? 9 + rnd() * 6 : v.depois === 'olha' ? 12 + rnd() * 10 : 9 + rnd() * 14; }
            else { v.yaw = giroPara(v.yaw, al, dt * 0.9); quer = Math.cos(al - v.yaw) > 0.55 ? (v.bez ? 0.72 : 0.62) : 0.16;
              const fx = v.x + Math.cos(v.yaw) * 1.5, fz = v.z - Math.sin(v.yaw) * 1.5; for (const o of H.V) if (o !== v && Math.hypot(fx - o.x, fz - o.z) < 1.5 * (o.bez || v.bez ? 0.7 : 1)) { quer = 0; v.para = (v.para || 0) + dt; if (v.para > 1.5) { v.para = 0; v.st = 'pasta'; v.t = 5 + rnd() * 6; } } }
          } else if (v.st === 'pasta') {
            neck = -1.22 + Math.sin(t * 0.5) * 0.05; cab = -0.26 + Math.max(0, Math.sin(t * 8.5)) * 0.10 * (Math.sin(t * 0.7) > -0.5 ? 1 : 0); lado = Math.sin(t * 0.43) * 0.38;   // arranca o capim, muda de lado
            v.passo -= dt; if (v.passo < 0) { v.passo = 5 + rnd() * 6; v.anda = 1.5; } if (v.anda > 0) { v.anda -= dt; const fx = v.x + Math.cos(v.yaw) * 1.7, fz = v.z - Math.sin(v.yaw) * 1.7; if (livreG(H, v, fx, fz, 1.6)) quer = 0.30; else v.yaw += dt * 0.5; }
          } else if (v.st === 'bebe') { const C = H.cocho; v.yaw = giroPara(v.yaw, C[2], dt * 1.2); neck = -0.62; cab = -0.62 + Math.sin(t * 3.2) * 0.03; }
          else if (v.st === 'gente') {                                        // (8.6.2) com o jogador na cerca: estica o pescoço para a mão dele, mastiga, ou levanta a cabeça e muge
            const dj = J ? Math.hypot(J.x - v.x, J.z - v.z) : 99; let a = J ? (Math.atan2(-(J.z - v.z), J.x - v.x) - v.yaw) % 6.28318 : 0; if (a > 3.14159) a -= 6.28318; if (a < -3.14159) a += 6.28318; if (Math.abs(a) > 0.25) v.yaw += clampG(a, -dt * 0.9, dt * 0.9); lado = clampG(a, -1, 1);
            if (v.ac === 'carinho') { neck = 0.30 + Math.sin(t * 4.2) * 0.07; cab = -0.42 + Math.sin(t * 4.2 + 1) * 0.10; } else if (v.ac === 'comida') { neck = 0.16; cab = -0.40 + Math.sin(t * 9) * 0.07; } else { const q = Math.sin(Math.min(1, (v.t0 - v.t) / 2) * 3.14159); neck = 0.55 + q * 0.30; cab = -0.66 + q * 0.62; }
            if ((v.ac === 'comida' || v.ac === 'carinho') && dj > 2.35) { const fx = v.x + Math.cos(v.yaw) * 0.35, fz = v.z - Math.sin(v.yaw) * 0.35; if (Math.abs(a) < 0.5 && livreG({ area: H.lim || H.area, evita: H.evita, V: H.V }, v, fx, fz, 1.5)) quer = 0.5; } if (dj > 9) v.t = 0;
          }
          else if (v.st === 'presa') { neck = 0.42 + Math.sin(t * 5) * 0.22; cab = -0.2 + Math.sin(t * 6.3 + 1) * 0.3; lado = Math.sin(t * 3.7) * 0.7; v.t = 9; }   // (8.13.0) nas garras da Rasga-Mortalha: quem move é o rasgaMortalha.js (v.x, v.z, v.alt e v.incl)
          else if (v.st === 'foge') { const L = v.x + Math.cos(v.yaw) * 2.2, K = v.z - Math.sin(v.yaw) * 2.2; neck = 0.3; cab = -0.35; v.yaw = giroPara(v.yaw, v.af, dt * 3.2); if (L > A9(H, 0) && L < A9(H, 1) && K > A9(H, 2) && K < A9(H, 3)) quer = 2.6; else v.af += dt * 2.4; if (v.t < 0.1) { v.st = 'olha'; v.t = 8; } }   // (8.13.0) correndo de susto
          else {                                                            // olhando ou deitada: rumina
            const m = Math.sin(t * 5.2) * 0.022; neck = v.st === 'deita' ? (noite ? 0.05 : 0.40) + Math.sin(t * 0.3) * 0.05 : 0.46; cab = -0.66 + m;
            const dj = J ? Math.hypot(J.x - v.x, J.z - v.z) : 99; if (dj < 15 && !(noite && v.st === 'deita')) { let a = (Math.atan2(-(J.z - v.z), J.x - v.x) - v.yaw) % 6.28318; if (a > 3.14159) a -= 6.28318; if (a < -3.14159) a += 6.28318; lado = clampG(a, -1.0, 1.0); if (v.st === 'olha' && Math.abs(a) > 1.1) v.yaw = giroPara(v.yaw, v.yaw + a, dt * 0.5); } else lado = Math.sin(t * 0.23) * 0.7;
          }
          // anda, abaixa, levanta: tudo aos poucos
          v.vel += (quer - v.vel) * Math.min(1, dt * 3); v.x += Math.cos(v.yaw) * v.vel * dt; v.z -= Math.sin(v.yaw) * v.vel * dt; v.fase += v.vel * dt * (v.bez ? 7.4 : 4.6);
          if (v.vel > 0.02) { for (const e of H.evita) { const ex = v.x - e[0], ez = v.z - e[1], l = Math.hypot(ex, ez) || 1, f = e[2] + 0.3 - l; if (f > 0) { v.x += ex / l * f; v.z += ez / l * f; } } for (const o of H.V) if (o !== v) { const ex = v.x - o.x, ez = v.z - o.z, l = Math.hypot(ex, ez) || 1, f = (o.bez || v.bez ? 1.15 : 1.5) - l; if (f > 0) { v.x += ex / l * f * Math.min(1, dt * 4); v.z += ez / l * f * Math.min(1, dt * 4); } } }   // corpo com corpo, árvore e cocho: escorrega para o lado
          v.pes += (neck - v.pes) * Math.min(1, dt * 1.7); v.cab += (cab - v.cab) * Math.min(1, dt * 5); v.lado += (lado - v.lado) * Math.min(1, dt * 1.6); v.dt += ((v.st === 'deita' ? 1 : 0) - v.dt) * Math.min(1, dt * 1.1);
          // a pose
          const k0 = n * OSSOS, L = v.dt, pr = v.st === 'presa', amp = pr ? 1.5 : Math.min(1, v.vel / 0.5), f = pr ? t * 8.5 : v.fase, resp = Math.sin(t * 1.6) * 0.004; gE.set(0, v.yaw, pr ? v.incl || 0 : 0); gE.order = 'YXZ'; gQ.makeRotationFromEuler(gE).scale(gV.set(v.k, v.k, v.k)).setPosition(v.x, pr ? v.alt || 0 : 0, v.z); gE.order = 'XYZ';
          const C = osso(H, k0, gQ, 0, -0.545 * L + Math.abs(Math.sin(f)) * 0.012 * amp + resp, 0, Math.sin(f) * 0.022 * amp + 0.10 * L, 0, 0.03 * L * Math.sin(L * 3.14) * 6);
          const Pz = osso(H, k0 + 1, C, 0.74, 1.20, 0, 0, v.lado * 0.62, v.pes + Math.sin(f * 2) * 0.035 * amp), kc = v.bez ? 1.22 : 1; osso(H, k0 + 2, Pz, 0.48, 0.05, 0, 0, v.lado * 0.45, v.cab); if (v.bez) H.ossos[k0 + 2].matrixWorld.scale(gV.set(kc, kc, kc));
          const mosca = Math.max(0, Math.sin(t * 0.9 + n * 2)) ; osso(H, k0 + 3, C, -0.93, 1.27, 0, Math.sin(t * 3.4 + n) * (0.12 + 0.55 * mosca * mosca) * (1 - 0.6 * L), 0, -0.14 - 0.10 * mosca - 0.5 * L);
          for (let i = 0; i < 4; i++) { const tras = i > 1, s = i % 2 ? 1 : -1, p = f + (tras ? 0 : 1.5708) + (s > 0 ? 0 : 3.14159), av = Math.sin(p), sobe = Math.max(0, Math.cos(p));   // o passo da vaca: um pé de cada vez
            const co = av * 0.36 * amp, ca = -(sobe * 0.62) * amp * (tras ? 0.85 : 1);
            const Q = osso(H, k0 + 4 + i, C, tras ? -0.66 : 0.56, 0.80 + (tras ? 0.02 : -0.02), s * (tras ? 0.20 : 0.19), s * -0.22 * L, 0, mixG(co, tras ? 1.25 : 1.35, L)); osso(H, k0 + 8 + i, Q, 0, tras ? -0.42 : -0.40, 0, 0, 0, mixG(ca + Math.max(0, -av) * 0.05 * amp, tras ? -2.75 : -2.85, L)); }
        }
      }
    }
    const mixG = (a, b, t) => a + (b - a) * t, A9 = (H, i) => H.area[i] + (i % 2 ? -0.4 : 0.4);
    // (8.6.2, pedido do Herick) mexer com uma vaca (animais.js): ac = 'carinho', 'comida', 'chama' ou 'olhar' (tocada de longe). Dormindo, ela só abre o olho. As do lado olham também
    function vaca(H, v, ac, conf) {
      const h = S.dados ? S.dados.hora : 12, noite = h >= 20 || h < 5.6; if (H.bebe === v) H.bebe = null; if (v.st === 'deita' && noite && ac !== 'chama') return 'sono'; const J = S.jog; if (v.st === 'deita') { v.st = 'olha'; v.t = 3; return 'levanta'; }
      if (ac === 'olhar' || ac === 'chama') { for (const o of H.V) if (o !== v && o.st === 'pasta' && Math.hypot(o.x - v.x, o.z - v.z) < 11) { o.st = 'olha'; o.t = 4 + rnd() * 3; } if (ac === 'chama' && J && (conf || 0) >= 1 && !H.curiosa) { const x = clampG(J.x, H.area[0], H.area[1]), z = clampG(J.z, H.area[2] + 0.2, H.area[3] - 0.2); for (const o of H.V) if (o !== v && !o.bez && o.st !== 'deita' && livreG(H, o, x + 2.6, z)) { H.curiosa = o; o.st = 'anda'; o.ax = x + 2.6; o.az = z; o.depois = 'olha'; o.t = 26; break; } } }
      v.st = 'gente'; v.ac = ac; v.t = v.t0 = ac === 'comida' ? 4.4 : ac === 'carinho' ? 3.6 : 2.6; v.vam = 1; return 'ok';
    }
    function feno(G, x, z) { G.box(1.5, 1.4, 1.3, '#d8b860', x, 0, z); G.box(1.52, 0.9, 1.32, '#c9a650', x, 0.25, z); }
    function cataVento(G, g, x, z) {
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { G.box(0.14, 8.4, 0.14, '#9aa0a6', x + a * 0.55, 0, z + b * 0.55); } for (const y of [2, 4.2, 6.4]) { G.box(1.2, 0.08, 1.2, '#8a9096', x, y, z); }
      G.box(1.9, 0.12, 0.08, '#8a9096', x - 0.6, 8.6, z); G.box(0.7, 0.7, 0.05, '#c8352b', x - 1.6, 8.3, z);
      const Gp = new Geo(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = Math.cos(a), s = Math.sin(a), l = 0.34; Gp.quad([0, c * 0.25 - s * 0.08, s * 0.25 + c * 0.08], [0, c * 1.7 - s * l, s * 1.7 + c * l], [0.1, c * 1.7 + s * l, s * 1.7 - c * l], [0.1, c * 0.25 + s * 0.08, s * 0.25 - c * 0.08], i % 2 ? '#e8e6de' : '#cfd4d8', [1, 0, 0]); }
      const pas = Gp.malha(guardar(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))); guardar(pas.geometry); pas.position.set(x + 0.45, 8.65, z); g.add(pas); M.pas = pas;
    }
    function trator(g) {
      const G = new Geo(); G.box(1.7, 0.7, 0.9, '#c8352b', 0.55, 0.85, 0); G.box(1.2, 0.35, 1.3, '#a82a22', -0.75, 0.9, 0); G.box(0.1, 1.5, 0.1, '#2a2a2e', 0.9, 1.5, 0.25);
      for (const px of [-1.25, -0.15]) for (const pz of [-0.55, 0.55]) G.box(0.08, 1.25, 0.08, '#2a2a2e', px, 1.2, pz); G.box(1.4, 0.1, 1.4, '#f2efe6', -0.7, 2.45, 0);
      for (const pz of [-0.75, 0.75]) { G.box(1.3, 1.3, 0.35, '#1f1f22', -0.8, 0, pz); G.box(0.5, 0.5, 0.38, '#f2c230', -0.8, 0.4, pz); G.box(0.8, 0.8, 0.28, '#1f1f22', 1.0, 0, pz * 0.8); G.box(0.3, 0.3, 0.31, '#f2c230', 1.0, 0.25, pz * 0.8); }
      G.box(0.42, 0.6, 0.5, '#3a64b8', -0.75, 1.25, 0); G.box(0.36, 0.36, 0.36, '#946042', -0.72, 1.85, 0); G.box(0.6, 0.06, 0.6, '#d8c070', -0.72, 2.18, 0); G.box(0.36, 0.14, 0.36, '#d8c070', -0.72, 2.22, 0);   // quem dirige, de chapéu de palha
      G.box(1.0, 0.25, 2.2, '#5a6068', -2.0, 0.25, 0);                     // o arado
      const m = G.malha(MAT); guardar(m.geometry); g.add(m); M.trator = m; m.position.set(-100, 0, 0);
    }

    // ================================================================ A CERCA (mourões e três fios) e as porteiras
    function cerca(G) {
      const trecho = (x0, z0, x1, z1) => {
        const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4)), v = Math.abs(z1 - z0) > Math.abs(x1 - x0);
        for (let i = 0; i <= n; i++) { const t = i / n; G.box(0.16, 1.3 + rnd() * 0.12, 0.16, pk(['#7a5a3a', '#6b4a2b', '#8a6a4a']), x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t); }
        for (const y of [0.42, 0.78, 1.12]) G.box(v ? 0.025 : L, 0.025, v ? L : 0.025, '#b8b4a8', (x0 + x1) / 2, y, (z0 + z1) / 2);
      };
      const { x: X, z: Z } = CERCA;
      for (const s of [-1, 1]) { let a = -X; for (const [v0, v1] of VAOS_X) { trecho(a, s * Z, v0, s * Z); a = v1; } trecho(a, s * Z, X, s * Z); }
      trecho(X, -Z, X, AVENIDA[0]); trecho(X, AVENIDA[1], X, Z);
      trecho(-X, -Z, -X, VAOS_O[0][0]); trecho(-X, VAOS_O[0][1], -X, AVENIDA[0]); trecho(-X, AVENIDA[1], -X, VAOS_O[1][0]); trecho(-X, VAOS_O[1][1], -X, Z);
      // as porteiras: dois moirões grossos e a folha de tábuas aberta para o lado de fora
      for (const s of [-1, 1]) for (const [v0, v1] of VAOS_X) {
        for (const x of [v0, v1]) { G.box(0.34, 1.9, 0.34, '#5b3a22', x, 0, s * Z); G.box(0.42, 0.1, 0.42, '#6b4a2b', x, 1.9, s * Z); }
        const L = v1 - v0 - 0.6, z = s * (Z + 0.3 + L / 2), x = v1 + 0.05; for (const y of [0.3, 0.6, 0.9, 1.2]) G.box(0.07, 0.15, L, '#8a6238', x, y, z); for (const k of [-0.48, 0, 0.48]) G.box(0.09, 1.15, 0.14, '#6b4a2b', x, 0.25, z + k * L);
      }
    }

    // ================================================================ MONTAR
    function montar(g, te) {
      const G = new Geo(), R0 = RUA_FORA, CORES = ['#e6c88e', '#c9d6c3', '#e8d4b8', '#bfcfdc', '#e3c4c4', '#d6d0a8', '#f0e2c8', '#d9b38c'];
      morros(g); cerca(G);
      // ---- as estradas
      const Dt = { p: [], n: [], u: [] }, Da = { p: [], n: [], u: [] };
      const ter = (P, l) => fita(Dt, curva(P, 4), l || 5.6, TERRA_L, 0.012);
      ter([[XO, -75.6], [XO, -90], [XO, -104], [-63, -112], [-74, -117.5], [-92, -120], [-125, -124], [-170, -140], [-230, -150]]);
      ter([[XL, -75.6], [XL, -90], [XL, -104], [62, -112], [74, -117.5], [92, -120], [125, -124], [170, -140], [230, -150]]);
      ter([[XL, 75.6], [XL, 100], [XL, 125], [58.5, 142], [66, 156], [90, 168], [130, 180]]);
      ter([[XO, 74.5], [XO, 96], [-62, 108], [-73, 115], [-92, 118], [-130, 124], [-190, 140]]);
      ter([[-119.6, -35.8], [-128, -35.8], [-(R0.a0 + 0.2), -35.8]], 4.6); ter([[-119.6, 38.2], [-128, 38.2], [-(R0.a0 + 0.2), 38.2]], 4.6);
      ter([[-58.4, -104], [-59.4, -110], [-60.1, -117]], 2.2); ter([[57, -104], [56, -110], [55.3, -117]], 2.2);   // o caminho do sítio
      const mt = guardar(new THREE.MeshLambertMaterial({ map: guardar(texTerra()), alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); mt.userData.gfxChao = [1 / TERRA_L, 1 / 5.6]; g.add(malhaFita(Dt, mt));
      const xr = (R0.a0 + R0.a1) / 2;                                      // as ruas que dobram: fazem a curva para trás dos morros
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) fita(Da, curva([[sx * xr, sz * R0.zf], [sx * xr, sz * 98], [sx * (xr + 5), sz * 114], [sx * (xr + 20), sz * 130], [sx * (xr + 48), sz * 141], [sx * 250, sz * 148]], 5), AV.z1 - AV.z0 - 1.4, ESTRADA_L, 0.006);
      const ma = guardar(new THREE.MeshLambertMaterial({ map: te, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); ma.userData.gfxChao = 1; g.add(malhaFita(Da, ma));
      // ---- as casas das ruas que dobram (fecham a vista entre a cidade e a rua) e, do outro lado, mais algumas com quintal
      let k = 0;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        for (const z of [51.5, Z_CASA, 72.5]) casinha(G, sx * 130, sz * z, sx * Math.PI / 2, CORES[k++ % 8], { uP: (sx * sz > 0 ? -1 : 1) * 0, w: 8.6, d: 6.4 });
        for (const z of [34, 46, 58, 70]) if (!(sx > 0 && sz > 0 && z < 40)) casinha(G, sx * (R0.co + 5), sz * z, -sx * Math.PI / 2, CORES[k++ % 8], { w: 8.4 });
        for (const z of [57, 67.2]) { G.box(6.4, 1.7, 0.18, '#cfc4a8', sx * 130, 0, sz * z); arvore(G, sx * 125.2, sz * (z - 4 + rnd() * 3), 0.8 + rnd() * 0.3); }
        G.box(0.18, 1.7, 30.5, '#d8cdb0', sx * 124.4, 0, sz * 62); G.box(0.24, 0.1, 30.6, '#a89c80', sx * 124.4, 1.7, sz * 62);   // o muro dos quintais
      }
      // ---- os sítios (norte) e a vila (sul)
      casinha(G, SITIO_N.x, SITIO_N.z, 0, '#f0e2c8', { w: 9, d: 7.2, uP: -1.7, varanda: true, chamine: true, telha: '#9c4a2a' });
      casinha(G, SITIO_L.x, SITIO_L.z, 0, '#cfe0e8', { w: 9, d: 7.2, uP: -1.7, varanda: true, chamine: true, telha: '#b5552e' });
      { // o celeiro e o silo do sítio do oeste, o curral do leste
        const C = new Geo(); C.box(9, 4, 7, '#a8382c', 0, 0, 0); telhado(C, 9, 7, 4, 2.4, 0.4, '#6e6a62', 'z', '#a8382c'); C.box(2.8, 2.9, 0.12, '#f2efe6', 0, 0, 3.52); C.box(2.4, 2.6, 0.16, '#7a2a20', 0, 0, 3.52); C.box(1.1, 1.0, 0.14, '#f2efe6', 0, 3.9, 3.52); juntar(G, C, -41, -124, 0);
        G.box(2.8, 7.5, 2.8, '#c9ced4', -34, 0, -126); G.box(3.0, 0.35, 3.0, '#9aa0a6', -34, 7.5, -126); G.box(2.0, 0.6, 2.0, '#aab0b6', -34, 7.85, -126); for (const y of [2, 4, 6]) G.box(2.9, 0.12, 2.9, '#aab0b6', -34, y, -126);
        for (let i = 0; i < 5; i++) feno(G, -47.5 + (i % 3) * 1.8, -117.5 - Math.floor(i / 3) * 1.6); }
      for (const [x, z, gi, c] of [[VILA.x, VILA.z, VILA.giro, '#e3c4c4'], [48.6, 121, Math.PI / 2, '#f0e2c8'], [48.8, 132, Math.PI / 2, '#c9d6c3'], [65.8, 106, -Math.PI / 2, '#bfcfdc'], [65.6, 117.5, -Math.PI / 2, '#e6c88e'], [65.8, 129, -Math.PI / 2, '#d9b38c']]) casinha(G, x, z, gi, c, { uP: gi > 0 ? -1.7 : 1.7, w: 8.4 });
      for (const [x, z] of [[44, 104], [43, 126], [71, 111], [71, 124], [53, 146]]) arvore(G, x, z, 1 + rnd() * 0.4);
      { // a caixa d'água da vila: quatro pernas e o tanque
        const x = 82, z = 126; for (const a of [-1.4, 1.4]) for (const b of [-1.4, 1.4]) G.box(0.4, 9, 0.4, '#b8b1a0', x + a, 0, z + b); G.box(3.6, 0.3, 3.6, '#a59d8a', x, 4.4, z); G.box(4.6, 3.6, 4.6, '#e8e4d8', x, 9, z); G.box(4.8, 0.3, 4.8, '#3a64b8', x, 10.6, z); G.box(3.4, 0.6, 3.4, '#d8d2c0', x, 12.6, z); }
      // ---- as roças
      leiras(G, -48, -14, -116, -98, 1.9, 0.9, 1.9, ['#5f9a3a', '#6aa544', '#4f8a34'], '#8a6a40', { passo: 1.3, t: 0.26, cores: ['#f2d060', '#e8c040', '#7aa54a'] });   // o milho
      leiras(G, -112, -72, -110, -98, 1.6, 1.0, 2.3, ['#8fb04a', '#7fa040', '#9aba58'], '#7a5c38');                                                                       // a cana
      leiras(G, 72, 112, -111, -98, 2.6, 1.3, 1.1, ['#2f6a34', '#38783c', '#2a5f30'], '#a5744a', { passo: 1.5, t: 0.2, cores: ['#c8352b', '#a82a22', '#4f8a3a'] });        // o café
      leiras(G, -114, -70, 98, 109, 1.7, 0.7, 1.0, ['#4f8a34', '#5a9a3e'], '#8a6a40', { passo: 1.05, t: 0.52, cores: ['#f2c230', '#f6cf4a', '#e8b020'] });                  // os girassóis
      leiras(G, 4, 38, 99, 109, 1.5, 0.7, 0.28, ['#6cae3e', '#8fc25a', '#5a9a3a'], '#7a5534');                                                                             // a horta
      chaoR(G, -46, 46, 119, 134, '#9a6f45'); for (let z = 120; z < 134; z += 1.4) G.box(92, 0.16, 0.6, '#86603a', 0, 0, z);                                               // a terra arada (o trator trabalha aqui)
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) arvore(G, 80 + i * 7.5, 98.5 + j * 6, 0.95, true);                                                             // o laranjal
      // ---- o pasto do norte (vacas, cocho, sombra) e o do lago (feno e cata-vento)
      // (8.3.1) os dois rebanhos: [raça, 'b' = bezerro da vaca de antes, x, z]. A área fica entre a cerca e as árvores
      rebanho(g, [-10, 42, -111.5, -95.4], [[0, '', -5, -101], [1, '', 3, -107], [2, '', 9, -103], [2, 'b', 11, -105.5], [0, '', 19, -99], [3, '', 26, -105], [0, '', 33, -100], [0, 'b', 35.5, -101.5]], [[10.9, -97, 1.3], [13.1, -97, 1.3], [20, -113, 1.0], [33, -115, 1.0], [-4, -114, 1.0]], [12, -98.75, -Math.PI / 2]);
      rebanho(g, [-33, -10, 96.2, 109], [[1, '', -18, 100], [3, '', -27, 104], [0, '', -13, 105]], [[-30, 111, 2.2], [-36, 100, 2.0], [-8, 100, 1.0]], null);
      G.box(3.4, 0.5, 0.9, '#7a7a74', 12, 0, -97); G.box(3.1, 0.1, 0.6, '#5a9ab8', 12, 0.46, -97); arvore(G, 20, -113, 1.7); arvore(G, 33, -115, 1.4); arvore(G, -4, -114, 1.5);
      for (const [x, z] of [[-44, 101], [-40, 105], [-47, 107], [-36, 100], [-4, 112]]) feno(G, x, z); cataVento(G, g, -30, 111); arvore(G, -50, 101, 1.3); arvore(G, -8, 100, 1.2);
      trator(g);
      // ---- a mata: atrás das roças, na beira dos morros (e em cima deles)
      const longeDe = (x, z) => { for (const D of [Dt, Da]) for (let i = 0; i < D.p.length; i += 18) if (Math.abs(D.p[i] - x) < 7 && Math.abs(D.p[i + 2] - z) < 7) return false; return true; };
      const livreR = [[-116, -30, -128, -93], [-50, 50, -128, -93], [50, 116, -122, -93], [-118, 48, 93, 137], [40, 122, 93, 140]];
      const Gm = new Geo();                                                // (8.8.5) a mata de fora, as torres e as pontas da avenida: a mesma cor de longe dos morros
      let n = 0; for (let t = 0; t < 900 && n < 150; t++) {
        const x = -235 + rnd() * 470, z = -200 + rnd() * 400; if (Math.abs(x) < 123.5 && Math.abs(z) < 94.5) continue;
        if (Math.abs(z - AV.zc) < 12 || (Math.abs(x) < 190 && Math.abs(x) > 122 && Math.abs(z) < 80) || livreR.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]) || !longeDe(x, z)) continue;
        const h = alturaMorro(x, z), k0 = 1 + rnd() * 0.9; n++;
        if (h < 0.2) arvore(Gm, x, z, k0); else Gm.feito(1, () => { Gm.box(0.4 * k0, h + 1.6, 0.4 * k0, '#6c4a2a', x, 0, z); Gm.box(3 * k0, 2 * k0, 3 * k0, pk(['#3f7a33', '#4a8238', '#356b2c']), x, h + 1.2, z); Gm.box(1.9 * k0, 1.3 * k0, 1.9 * k0, '#4f8a3a', x + 0.3, h + 1.2 + 1.9 * k0, z); });
      }
      for (const sg of [-1, 1]) for (const z of [-30, -21, -12, 17, 26, 32]) arvore(Gm, sg * (123.6 + rnd()), z + rnd() * 2, 0.9 + rnd() * 0.4);   // a faixa de grama entre a cerca e os prédios das esquinas
      // ---- a linha de alta tensão, no pé da serra
      { let ant = null; for (let i = 0; i < 8; i++) { const x = -210 + i * 60, z = -146 - (i % 2) * 5, h = 17, y0 = Math.max(0, alturaMorro(x, z) - 0.5);
        for (const a of [-1, 1]) for (const b of [-1, 1]) Gm.quad([x + a * 1.6, y0, z + b * 1.6], [x + a * 1.6 + 0.22, y0, z + b * 1.6], [x + a * 0.3 + 0.18, y0 + h, z + b * 0.3], [x + a * 0.3, y0 + h, z + b * 0.3], '#7a8088', [0, 0, b]);
        for (const [y, l] of [[h - 4.5, 7], [h - 2, 5]]) Gm.box(0.3, 0.25, l, '#7a8088', x, y0 + y, z); for (const y of [4, 8, 12]) Gm.box(2.6 - y * 0.16, 0.16, 2.6 - y * 0.16, '#8a9096', x, y0 + y, z);
        if (ant) for (const [y, l] of [[h - 4.5, 3.4], [h - 4.5, -3.4], [h - 2, 2.4], [h - 2, -2.4]]) { let q = null; for (let s = 0; s <= 5; s++) { const t = s / 5, p = [ant.x + (x - ant.x) * t, ant.y + (y0 - ant.y) * t + y - 9 * t * (1 - t) * 0.9, ant.z + (z - ant.z) * t + l]; if (q) Gm.quad(q, p, [p[0], p[1] + 0.09, p[2]], [q[0], q[1] + 0.09, q[2]], '#4a4e54', [0, 0, 1]); q = p; } }
        ant = { x, z, y: y0 }; } }
      // ---- a avenida: o túnel do oeste e a mata fechada do leste (onde os carros entram)
      { const x = -262, zc = AV.zc; Gm.box(0.5, 6.6, 15, '#a9a79f', x - 0.3, 0, zc); Gm.box(0.7, 0.7, 16, '#8c8a83', x - 0.2, 6.6, zc); Gm.box(0.2, 4.9, 10.4, '#141519', x + 0.0, 0, zc); Gm.box(0.3, 0.5, 11, '#c9c4b4', x + 0.02, 4.9, zc); for (const s of [-1, 1]) { Gm.box(0.34, 5, 0.6, '#c9c4b4', x + 0.02, 0, zc + s * 5.4); for (let i = 0; i < 4; i++) Gm.box(4, 5.4 - i * 1.2, 0.6, '#a9a79f', x + 2 + i * 4, 0, zc + s * (7.6 + i * 0.8)); }
        for (const z of [-0.6, 4.6]) Gm.box(0.24, 0.24, 1.0, '#f2e2a0', x + 0.04, 4.3, z);
        const xl = 258; Gm.box(0.3, 7, 13, '#10190f', xl + 14, 0, zc); Gm.feito(1, () => { for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const px = xl + i * 4.4, pz = zc + s * (7.4 + rnd()); Gm.box(0.7, 5, 0.7, '#5b3f24', px, 0, pz); Gm.box(5, 5.5, 6.6, pk(['#2f5f2a', '#356b2c', '#3f7a33']), px, 3.8 + rnd(), pz + s * 1.4); Gm.box(5, 3.2, 8, pk(['#2f5f2a', '#356b2c', '#2a5626']), px, 5.6 + rnd() * 0.5, zc + s * 3); }
          for (let i = 0; i < 26; i++) { const px = xl - 4 + rnd() * 34, s = rnd() < 0.5 ? -1 : 1, pz = zc + s * (14 + rnd() * 42), kk = 1.5 + rnd() * 1.1; Gm.box(0.6, 4, 0.6, '#5b3f24', px, 0, pz); Gm.box(4.4 * kk, 3.4 * kk, 4.4 * kk, pk(['#2f5f2a', '#356b2c', '#3f7a33', '#4a8238']), px, 2.4, pz); Gm.box(3 * kk, 1.8 * kk, 3 * kk, '#4a8238', px, 2.4 + 3.3 * kk, pz); } }); }
      const mm = G.malha(MAT); guardar(mm.geometry); g.add(mm);
      { const mt2 = guardar(new THREE.MeshLambertMaterial({ vertexColors: true })); mt2.defines = { FOG_SERRA: 1 }; const m2 = Gm.malha(mt2); guardar(m2.geometry); g.add(m2); }   // (8.8.5) a setorizarPecas reparte em quadrados, como as outras
      panorama(g);
    }

    // ================================================================ O PANORAMA (a serra, a mata e a cidade grande ao longe) e as nuvens
    //   A textura guarda QUANTO do céu cada camada tem (perto de 1 = quase céu): a cor final é o céu da hora vezes isso, então amanhece,
    //   entardece e anoitece junto, em qualquer modo gráfico. A base se desfaz na névoa, onde o chão também já virou céu.
    const PW = 1024, PH = 52;
    function crista(r, h0, amp, oct) {                                    // uma linha de serra que emenda na volta (senos de número inteiro de ondas)
      const F = []; for (let i = 0; i < oct; i++) F.push([Math.round(3 + i * i * 2.2 + r() * 4), r() * 6.28, amp / (1 + i * 0.75)]);
      return (x) => { let y = h0; for (const [n, f, a] of F) y += a * Math.sin(x / PW * 6.28318 * n + f); return y; };
    }
    function texPanorama(luzes) {
      const r = semente(909), t = texCanvas(PW, PH, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        const camada = (f, cor, mata) => { for (let x = 0; x < w; x++) { let y = f(x); if (mata) y += (r() < 0.5 ? 1 : 0) + (r() < 0.12 ? 1 : 0); const Y = Math.round(y); if (!luzes) { g.fillStyle = cor[r() < 0.25 ? 1 : 0]; g.fillRect(x, h - Y, 1, Y); } } };
        camada(crista(r, 25, 6.5, 6), ['#d3dfee', '#cfdcec']);
        camada(crista(r, 18, 4.2, 6), ['#b4c9d4', '#afc5d0']);
        // a cidade grande, a leste e um pouco ao norte: prédios, antena e guindaste
        { const x0 = Math.round(w * 0.93); for (let i = 0; i < 34; i++) { const x = (x0 + i * 3 + Math.floor(r() * 2)) % w, hh = 13 + Math.round(12 * Math.exp(-(((i - 17) / 8) ** 2)) * (0.6 + r() * 0.6)), ww = 2 + Math.floor(r() * 2);
          if (!luzes) { g.fillStyle = r() < 0.5 ? '#a3b4c4' : '#acbcca'; g.fillRect(x, h - hh, ww, hh); if (i === 17 || i === 9) g.fillRect(x, h - hh - 5, 1, 5); }
          else for (let y = 8; y < hh - 1; y += 2) for (let q = 0; q < ww; q++) if (r() < 0.42) { g.fillStyle = r() < 0.7 ? '#ffd890' : '#cfe4ff'; g.fillRect(x + q, h - y, 1, 1); } } }
        camada(crista(r, 11, 2.6, 7), ['#93b0a4', '#8daa9d'], true);
        if (luzes) for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,214,140,' + (0.35 + r() * 0.4).toFixed(2) + ')'; g.fillRect(Math.floor(r() * w), h - 6 - Math.floor(r() * 4), 1, 1); }   // sítios acesos na mata
        camada(crista(r, 7, 1.6, 7), ['#7f9f86', '#789880'], true);
        if (!luzes) for (let y = 0; y < 9; y++) { g.globalAlpha = Math.pow(1 - y / 9, 1.3); g.fillStyle = '#ffffff'; g.fillRect(0, h - 1 - y, w, 1); g.globalAlpha = 1; }
      }, false); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t;
    }
    function texNuvens() {
      const r = semente(313), t = texCanvas(512, 48, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        for (let i = 0; i < 15; i++) { const x = Math.floor(i * w / 15 + r() * 14), y = 14 + Math.floor(r() * 26), l = 12 + Math.floor(r() * 22);
          for (const d of [-w, 0, w]) { g.fillStyle = '#ffffff'; g.fillRect(x + d, y - 3, l, 3); g.fillRect(x + d + 3, y - 5, l - 8, 2); g.fillRect(x + d + 6, y - 7, Math.max(2, l - 16), 2); g.fillStyle = '#dde6ee'; g.fillRect(x + d - 2, y, l + 5, 1); g.fillRect(x + d + 2, y + 1, l - 3, 1); } }
      }, false); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t;
    }
    function panorama(g) {
      const segue = function (rr, sc, cam) { this.position.set(cam.position.x - g.position.x, 0, cam.position.z); this.updateMatrixWorld(true); };   // sempre no meio: a câmera nunca chega perto (vale também para os cortes de cena)
      const H = 6.28318 * PH / PW, geo = guardar(new THREE.CylinderGeometry(1, 1, H, 48, 1, true)); geo.translate(0, H / 2, 0);
      const peca = (map, y, o, fundo) => { const m = new THREE.Mesh(geo, guardar(deFundo(new THREE.MeshBasicMaterial(Object.assign({ map: guardar(map), side: THREE.BackSide, fog: false, alphaTest: 0.5 }, o || {})), fundo || 0.99999, !fundo && !o))); m.frustumCulled = false; m.userData.fixo = true; m.userData.y0 = y; m.onBeforeRender = segue; g.add(m); return m; };
      M.pan = peca(texPanorama(false), 0); M.luz = peca(texPanorama(true), 0, { transparent: true, alphaTest: 0, blending: THREE.AdditiveBlending, depthWrite: false }); M.luz.visible = false;
      const gn = guardar(new THREE.CylinderGeometry(1, 1, 0.5, 48, 1, true)); gn.translate(0, 0.36, 0); M.nuv = peca(texNuvens(), 0, null, 0.999985); M.nuv.geometry = gn; M.nuv.material.map.repeat.set(1, 1);
      ceu(new THREE.Color(0x9fd0ef), 215, 0, 0);
    }
    // a cidade.js chama junto com o céu: a cor do céu, até onde se enxerga, quanto é noite (0 a 1) e quanto está nublado (0 a 1)
    const BRANCO = new THREE.Color(1, 1, 1);
    function ceu(cor, alcance, noite, nuv) {
      if (!M.pan) return; const r = alcance * 1.03; ALCANCE.value = alcance;
      M.pan.material.color.copy(cor); M.pan.scale.setScalar(r); M.luz.scale.setScalar(r * 0.998); M.nuv.scale.setScalar(r * 1.02);
      M.luz.material.opacity = 0.72 * noite * (1 - 0.5 * nuv); M.luz.visible = noite > 0.05;
      M.nuv.material.color.copy(cor).lerp(BRANCO, 0.62 * (1 - 0.86 * noite) * (1 - 0.55 * nuv));
    }
    function tick(dt, hora) {
      if (M.pas) M.pas.rotation.x += dt * 1.6;
      if (GADO.length) tickGado(dt, hora);                                 // (8.3.1) as vacas
      if (M.nuv) M.nuv.material.map.offset.x = (M.nuv.material.map.offset.x + dt * 0.0011) % 1;
      const T = M.trator; if (T) { const on = hora >= 6.5 && hora < 17.5; T.visible = on;
        if (on) { M.tt += dt * 1.5; const L = 80, volta = L * 2 + 8, u = M.tt % volta, faixa = Math.floor(M.tt / volta) % 4, z0 = 121.5 + faixa * 2.8;   // vai e volta na terra arada, uma leira por vez
          if (u < L) { T.position.set(-40 + u, 0, z0); T.rotation.y = 0; } else if (u < L + 4) { const k = (u - L) / 4; T.position.set(40 + Math.sin(k * 3.14) * 1.6, 0, z0 + k * 1.4); T.rotation.y = -k * 3.1416; } else if (u < L * 2 + 4) { T.position.set(40 - (u - L - 4), 0, z0 + 1.4); T.rotation.y = Math.PI; } else { const k = (u - L * 2 - 4) / 4; T.position.set(-40 - Math.sin(k * 3.14) * 1.6, 0, z0 + 1.4 + k * (faixa === 3 ? -9.8 : 1.4)); T.rotation.y = Math.PI - k * 3.1416; }
          T.position.y = Math.sin(M.tt * 9) * 0.02; } }
    }
    return { montar, tick, ceu, vaca, _M: M, _t: { GADO } };
  }

  window.FutebolJS.registrarFase({ id: 'entorno', nome: 'Em volta da cidade', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar, AND, CERCA, SAIDAS, ZONAS, Z_CASA, noVao });
})();
