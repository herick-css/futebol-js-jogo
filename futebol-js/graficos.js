/* =====================================================================
   FUTEBOL JS · graficos.js · versão 8.1.15
   OS MODOS DE GRÁFICOS "Bonito" e "O melhor" (pedido do Herick), valendo para o jogo todo.
   ---------------------------------------------------------------------
   Quem chama: o GRAFICOS do jogo.js. Este arquivo só é baixado por quem sai do Padrão; no Padrão nada daqui existe nem roda.
     window.GraficosJogo.criar() -> { definir(nivel), desenhar(dt), nivel, info() }
     nivel 0 = Padrão (o desenho de sempre), 1 = Bonito, 2 = O melhor.
   Como funciona: o jogo inteiro usa UM renderizador, UMA cena, UM sol e UM ponto que desenha (o frame do jogo.js). O desenhar()
     entra no lugar do renderer.render: guarda as luzes que o jogo pôs, clareia/esquenta do jeito do modo, desenha e DEVOLVE tudo como
     estava. Assim nenhum outro arquivo precisa saber dos modos (cidade, cidade grande, interiores, cenas, partida).
   Onde está o jogo (lugar): 'campo' (partida e cenas no estádio), 'rua' (cidadezinha), 'mapa' (a maquete da cidade grande),
     'dentro' (interiores) e 'outro' (a casa da Fase 1 e 2, o criador). A cidade conta pelo TempoCidade.lugar() (cidade.js).

   BONITO (quase de graça: nenhum passe a mais, umas 5 chamadas de desenho):
     - (8.1.11) as texturas (grama, terra, folhas, telha, tijolo, reboco, vidro) e a ÁGUA com ondas: ver "AS TEXTURAS E A ÁGUA"
     - (8.1.15) um MATERIAL para cada coisa (vidro, metal, lataria, tinta, madeira, carpete, tecido, cimento...): ver "OS MATERIAIS"
     - luzes por horário, céu em degradê com estrelas e o brilho do sol, contraste e vinheta (8.8.6: no fim de cada material, GLSL_COR; era CSS)
     - no campo: o gramado repintado uma vez (contraste, fiapos, uso, as poças de luz dos refletores), halo e feixe nos refletores
     - sombra comprida dos bonecos: quatro à noite no estádio, uma pelo sol de dia, a do poste mais perto na rua de noite
   O MELHOR (aparelhos fortes): tudo do Bonito e mais
     - sombra de verdade (mapa de 2048 em volta do ponto que a câmera olha), contorno de luz nos bonecos, brilho e cor final
     - (8.1.11) a água com o dobro das ondas e refletindo o cenário de verdade
     - 540 linhas (ou mais, se a "Qualidade gráfica" pedir) e o chão molhado quando chove (campo e rua): só as poças são espelho; o gramado e a terra não refletem (8.1.15)
   Os shaders do three são emendados UMA vez, atrás de #ifdef USE_SHADOWMAP: sem a sombra ligada (Padrão e Bonito), o que a placa
     compila é igual ao de antes.
   Se O melhor engasgar (menos de 24 quadros por segundo por 8 s seguidos), o jogo volta sozinho para o Bonito e avisa, uma vez por sessão.
   Erro aqui dentro nunca para o jogo: volta ao desenho do Padrão.
   Memória (8.8.4): os mapas daqui (ramos, vestidos, aguas) só podem guardar o que ainda existe. Peça que não é árvore não entra em ramos: uma peça guardada
     segura o lugar inteiro (ela conhece o grupo dela), e era assim que cada loja visitada ficava na memória.
   Teste: window.__GFX_SEM_QUEDA = true desliga a volta automática (o navegador de teste não tem placa de vídeo).
   ===================================================================== */
(function () {
  'use strict';
  const T3 = window.THREE;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;

  // ---- as luzes do estádio por horário. sol: [cor, força], pos; ceu: [cor de cima, cor de baixo, força]
  const LUZ = {
    noite: { sol: [0xfff4e2, 0.84], pos: [26, 44, 22], ceu: [0xaac6ff, 0x1b3a1a, 0.66], fundo: 0x081322, halo: 1, feixe: 1 },
    tarde: { sol: [0xffab5c, 1.55], pos: [62, 22, 34], ceu: [0xc2c9f5, 0x6a583c, 0.86], fundo: 0xe59a64, halo: 0.35, feixe: 0.3 },
    dia:   { sol: [0xffefcf, 1.00], pos: [24, 52, 30], ceu: [0xdcecff, 0x4f6c38, 0.70], fundo: 0x8fc6f0, halo: 0, feixe: 0 },
  };
  // a cor final (O melhor): saturação, contraste, tom nas sombras, tom nas luzes, força e limiar do brilho, vinheta
  const COR = {
    noite:  [1.08, 1.08, 0.94, 0.98, 1.09, 1.02, 1.01, 0.99, 0.55, 0.88, 0.36],
    tarde:  [1.12, 1.08, 0.97, 0.96, 1.05, 1.07, 1.00, 0.90, 0.55, 0.82, 0.30],
    dia:    [1.10, 1.05, 0.99, 1.00, 1.03, 1.02, 1.01, 0.98, 0.28, 0.90, 0.20],
    dentro: [1.06, 1.05, 0.98, 0.99, 1.03, 1.02, 1.01, 0.98, 0.20, 0.93, 0.24],
  };

  function tela(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
  function texDe(c) { const t = new T3.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = T3.LinearFilter; return t; }

  // =====================================================================================================================
  // (8.1.11, pedido do Herick) AS TEXTURAS E A ÁGUA dos modos Bonito e O melhor
  //   Três imagens de 256 x 256 desenhadas aqui mesmo (nada é baixado), uma vez, quando o modo liga; todas se repetem sem emenda:
  //     tDet .... R fios de grama · G terra com pedrinhas · B folhas · A reboco/cimento
  //     tObra ... R tijolos · G telhas · B casca e veio de madeira · A manchas grandes e macias (o vento e a sujeira)
  //     tAgua ... R e G a inclinação das ondas · B a luz que dança no fundo (cáustica) · A espuma
  //   O que cada face é vem do tamanho da normal (classe Geo, cidade.js): 1 árvore, 2 água, 3 telha, 4 parede, 5 onda antiga (some), 6 água
  //   caindo, 7 chão, 8 vidro, 9 mato (os materiais da 8.1.15, de 8 em diante, estão em "OS MATERIAIS"). No chão de textura (userData.gfxChao) quem diz é a cor: o verde vira grama, o marrom vira terra, o resto cimento.
  //   As linhas do campo e as faixas da rua não são grama nem terra: continuam retas e limpas.
  //   A ÁGUA: ondas em 2 camadas (Bonito) ou 4 (O melhor), o fundo aparecendo no raso com a cáustica, o céu refletido (mais de longe e de
  //   raspão), o brilho do sol, a espuma que vai e volta na margem e os pingos quando chove. No O melhor ela reflete o cenário de verdade (a
  //   mesma imagem do chão molhado, só quando há água na tela).
  //   CUSTO: no Bonito, só um desenho a mais por árvore perto e de 1 a 4 leituras de textura por ponto; no O melhor, até o dobro disso e o reflexo. No Padrão nada disto existe.
  const UT = new Float32Array([0, 1, 0, 0]);          // tempo, escala do detalhe (a maquete da cidade grande é menor), chuva, ao ar livre
  const UV_ = new Float32Array([0, 0, 0, 0]);         // a câmera do desenho, há reflexo de verdade (0 ou 1)
  const US = new Float32Array([0, 1, 0, 0]);          // a direção do sol, a força do brilho dele na água
  const UL = new Float32Array([1, 1, 1, 0]);          // a cor do sol, o quanto é noite
  const UH = new Float32Array([0.7, 0.85, 0.95, 0]);  // a cor do céu no horizonte
  const UZ = new Float32Array([0.35, 0.6, 0.9, 0]);   // a cor do céu no alto
  const emb = (t) => ({ isWebGLRenderTarget: true, texture: t });   // o three CLONA textura que está no uniform de um material; embrulhada assim, todos usam a mesma
  let tDet = null, tObra = null, tAgua = null, tRamo = null, tFac = null, tRev = null;
  const TA = emb(null), TB = emb(null), TC = emb(null), TE = emb(null), TF = emb(null), TR = emb(null);   // (TR = o reflexo; sai do caminho enquanto o reflexo é desenhado)
  function criarTexturas() {
    if (tDet) return;
    const N = 256; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    // um desenho em tons de cinza que se repete: tudo é desenhado também do outro lado da borda
    const cinza = (fundo, fn) => {
      const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = 'rgb(' + fundo + ',' + fundo + ',' + fundo + ')'; g.fillRect(0, 0, N, N);
      const em = (x, y, raio, f) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) if (x + dx > -raio && x + dx < N + raio && y + dy > -raio && y + dy < N + raio) { g.save(); g.translate(x + dx, y + dy); f(g); g.restore(); } };
      fn(g, em); const d = g.getImageData(0, 0, N, N).data, o = new Float32Array(N * N); for (let i = 0; i < o.length; i++) o[i] = d[i * 4] / 255; return o;
    };
    const k = (v) => { v = Math.round(clamp(v, 0, 255)); return 'rgb(' + v + ',' + v + ',' + v + ')'; };
    // ruído macio que se repete (somado em várias oitavas)
    const ruido = (cel, oit, sem) => {
      const o = new Float32Array(N * N); let amp = 1, tot = 0; s = sem;
      for (let q = 0; q < oit; q++, cel *= 2, amp *= 0.5) {
        const G = new Float32Array(cel * cel); for (let i = 0; i < G.length; i++) G[i] = r(); tot += amp; const sm = (t) => t * t * (3 - 2 * t);
        for (let y = 0; y < N; y++) { const v = y / N * cel, j = Math.floor(v), f = sm(v - j), j1 = (j + 1) % cel; for (let x = 0; x < N; x++) { const u = x / N * cel, i = Math.floor(u), e = sm(u - i), i1 = (i + 1) % cel; o[y * N + x] += amp * mix(mix(G[j * cel + i], G[j * cel + i1], e), mix(G[j1 * cel + i], G[j1 * cel + i1], e), f); } }
      }
      for (let i = 0; i < o.length; i++) o[i] /= tot; return o;
    };
    // deixa a média em 0,5 (a textura não clareia nem escurece a cor de quem usa) e abre o contraste
    const nivelar = (o, forca) => { let m = 0; for (const v of o) m += v; m /= o.length; let dp = 0; for (const v of o) dp += (v - m) * (v - m); dp = Math.sqrt(dp / o.length) || 1; for (let i = 0; i < o.length; i++) o[i] = clamp(0.5 + (o[i] - m) / dp * forca, 0, 1); return o; };
    // células (Worley) que se repetem: devolve a distância para o centro mais perto e a diferença para o segundo
    const celulas = (n, sem) => {
      s = sem; const P = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.push([(i + 0.1 + r() * 0.8) / n, (j + 0.1 + r() * 0.8) / n]);
      const a = new Float32Array(N * N), b = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x / N, v = y / N, ci = Math.floor(u * n), cj = Math.floor(v * n); let d1 = 9, d2 = 9;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const i = ci + di, j = cj + dj, p = P[((j + n) % n) * n + ((i + n) % n)], ex = p[0] + (i < 0 ? -1 : i >= n ? 1 : 0) - u, ey = p[1] + (j < 0 ? -1 : j >= n ? 1 : 0) - v, d = Math.sqrt(ex * ex + ey * ey) * n; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
        a[y * N + x] = d1; b[y * N + x] = d2 - d1;
      }
      return [a, b];
    };
    const juntar = (R0, G1, B2, A3) => { const d = new Uint8Array(N * N * 4), C = [R0, G1, B2, A3]; for (let i = 0; i < N * N; i++) for (let c = 0; c < 4; c++) d[i * 4 + c] = clamp(Math.round(C[c][i] * 255), 0, 255);
      const t = new T3.DataTexture(d, N, N, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
    const m1 = ruido(4, 5, 101), m2 = ruido(8, 5, 202), fino = ruido(32, 3, 303);
    // grama: fios de trás (escuros) para a frente (claros), quase todos em pé, alguns tombados
    s = 17; const grama = cinza(70, (g, em) => { for (let i = 0; i < 1500; i++) { const t = i / 1500, x = r() * N, y = r() * N, c = 26 + r() * 36, a = (r() - 0.5) * (r() < 0.15 ? 2.6 : 1.1), v = 62 + t * 120 + r() * 50; em(x, y, c, (q) => { q.rotate(a); q.strokeStyle = k(v); q.lineWidth = 1.6 + r() * 0.01; q.beginPath(); q.moveTo(0, c / 2); q.quadraticCurveTo(a * 4, 0, a * 9, -c / 2); q.stroke(); }); } });
    // terra: grão fino, manchas e pedrinhas com luz em cima e sombra embaixo
    s = 29; const terra = cinza(120, (g, em) => { for (let i = 0; i < 260; i++) { const x = r() * N, y = r() * N, R0 = 1.2 + r() * r() * 6, v = 105 + r() * 95; em(x, y, R0 * 3, (q) => { q.scale(1, 0.72); q.fillStyle = 'rgba(20,20,20,0.55)'; q.beginPath(); q.arc(R0 * 0.25, R0 * 0.5, R0 * 1.08, 0, 7); q.fill(); q.fillStyle = k(v); q.beginPath(); q.arc(0, 0, R0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,0.35)'; q.beginPath(); q.arc(-R0 * 0.3, -R0 * 0.35, R0 * 0.45, 0, 7); q.fill(); }); } });
    for (let i = 0; i < terra.length; i++) terra[i] = terra[i] * 0.55 + (fino[i] - 0.5) * 0.9 + (m2[i] - 0.5) * 0.5;
    // folhas: camadas de folhinhas, com vão escuro entre elas e a nervura clara
    s = 41; const folha = cinza(26, (g, em) => { for (let i = 0; i < 900; i++) { const t = i / 900, x = r() * N, y = r() * N, c = 9 + r() * 7, l = c * 0.46, a = r() * 6.283, v = 42 + t * 150 + r() * 45; em(x, y, c * 1.3, (q) => { q.rotate(a); q.fillStyle = 'rgba(0,0,0,0.30)'; q.beginPath(); q.ellipse(1.5, 2, c, l, 0, 0, 7); q.fill(); q.fillStyle = k(v); q.beginPath(); q.moveTo(-c, 0); q.quadraticCurveTo(0, -l * 1.7, c, 0); q.quadraticCurveTo(0, l * 1.7, -c, 0); q.fill(); q.strokeStyle = 'rgba(255,255,255,0.22)'; q.lineWidth = 0.8; q.beginPath(); q.moveTo(-c, 0); q.lineTo(c, 0); q.stroke(); }); } });
    // reboco: grão, manchas macias e umas trincas
    s = 53; const trinca = cinza(255, (g, em) => { for (let i = 0; i < 7; i++) { let x = r() * N, y = r() * N, a = r() * 6.283; const P = [[0, 0]]; let px = 0, py = 0; for (let j = 0; j < 9; j++) { a += (r() - 0.5) * 1.3; px += Math.cos(a) * 8; py += Math.sin(a) * 8; P.push([px, py]); } em(x, y, 90, (q) => { q.strokeStyle = 'rgba(0,0,0,0.5)'; q.lineWidth = 0.9; q.beginPath(); P.forEach((p, n) => (n ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]))); q.stroke(); }); } });
    const reboco = new Float32Array(N * N); for (let i = 0; i < reboco.length; i++) reboco[i] = m1[i] * 0.7 + fino[i] * 0.8 - (1 - trinca[i]) * 0.35;
    tDet = juntar(nivelar(grama, 0.19), nivelar(terra, 0.17), nivelar(folha, 0.24), nivelar(reboco, 0.16));
    // tijolos: 4 por volta, 8 fiadas desencontradas, cada um de um tom, com a massa mais clara entre eles
    s = 67; const tij = cinza(196, (g) => { const H = N / 8, W = N / 4; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const x = i * W + (j % 2 ? W / 2 : 0), v = 92 + r() * 74; for (const dx of [-N, 0]) { g.fillStyle = k(v); g.fillRect(x + dx + 3, j * H + 3, W - 5, H - 5); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + dx + 3, j * H + 3, W - 5, 2); g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(x + dx + 3, j * H + H - 4, W - 5, 2); } } });
    for (let i = 0; i < tij.length; i++) tij[i] += (fino[i] - 0.5) * 0.25;
    // telhas: canais de barro; cada fiada faz sombra na de baixo
    s = 71; const telha = new Float32Array(N * N), tom = []; for (let i = 0; i < 64; i++) tom.push((r() - 0.5) * 0.22);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const j = Math.floor(y / 64), i = Math.floor(x / 32), fx = (x % 32) / 32, fy = (y % 64) / 64, arco = Math.sin(fx * Math.PI); telha[y * N + x] = 0.22 + 0.55 * Math.pow(arco, 0.7) + 0.16 * fy - (fy < 0.10 ? 0.34 * (1 - fy / 0.10) : 0) + tom[(j * 8 + i) % 64] + (fino[y * N + x] - 0.5) * 0.18; }
    // madeira e casca: veios em pé
    const casca = new Float32Array(N * N); { const v1 = ruido(8, 4, 83); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) casca[y * N + x] = v1[(Math.floor(y / 6) % N) * N + (x * 3 + Math.floor((m1[y * N + x] - 0.5) * 20) + N * 4) % N] + (fino[y * N + x] - 0.5) * 0.2; }
    tObra = juntar(nivelar(tij, 0.17), nivelar(telha, 0.20), nivelar(casca, 0.2), nivelar(ruido(3, 5, 97), 0.2));
    // água: a altura é uma soma de ondas em várias direções com um ruído; o que se guarda é a inclinação dela
    s = 109; const alt = new Float32Array(N * N), OND = []; for (let i = 0; i < 22; i++) { const f = 2 + Math.floor(r() * r() * 13), a = r() * 6.283, fx = Math.round(Math.cos(a) * f), fy = Math.round(Math.sin(a) * f), m = Math.hypot(fx, fy); if (m > 0) OND.push([fx, fy, r() * 6.283, 1 / Math.pow(m, 1.15)]); }
    const m3 = ruido(8, 4, 113), TAB = new Float32Array(1024); for (let i = 0; i < 1024; i++) TAB[i] = 1 - Math.abs(Math.sin(i / 1024 * Math.PI));   // (cristas mais finas que os vales)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let h = 0; for (const O of OND) h += O[3] * TAB[Math.floor(((x * O[0] + y * O[1]) / N * 2 + O[2] + 64) * 512) & 1023]; alt[y * N + x] = h * 0.8 + m3[y * N + x] * 1.4; }
    const ix = new Float32Array(N * N), iy = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { ix[y * N + x] = alt[y * N + (x + N - 1) % N] - alt[y * N + (x + 1) % N]; iy[y * N + x] = alt[((y + N - 1) % N) * N + x] - alt[((y + 1) % N) * N + x]; }
    const [, c2] = celulas(7, 127), [e1] = celulas(18, 131), caus = new Float32Array(N * N), esp = new Float32Array(N * N);
    for (let i = 0; i < caus.length; i++) { caus[i] = Math.pow(clamp(1 - c2[i] * 1.25, 0, 1), 3); esp[i] = clamp(1.15 - e1[i] * 1.2, 0, 1) * 0.55 + m2[i] * 0.55; }
    tAgua = juntar(nivelar(ix, 0.17), nivelar(iy, 0.17), caus, nivelar(esp, 0.2));
    TA.texture = tDet; TB.texture = tObra; TC.texture = tAgua; criarRevestimentos();
    // o ramo: um punhado de folhas soltas num quadrado transparente (o que tira a cara de caixa das copas)
    { s = 149; const M = 128, c = document.createElement('canvas'); c.width = c.height = M; const g = c.getContext('2d', { willReadFrequently: true });
      for (let i = 0; i < 46; i++) { const t = i / 46, R0 = Math.sqrt(r()) * 44, a = r() * 6.283, l = 10 + r() * 7, v = k(96 + t * 105 + r() * 50); g.save(); g.translate(M / 2 + Math.cos(a) * R0, M / 2 + Math.sin(a) * R0); g.rotate(a + (r() - 0.5) * 1.6); g.fillStyle = v; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.8, l, 0); g.quadraticCurveTo(0, l * 0.8, -l, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore(); }
      const d = g.getImageData(0, 0, M, M).data, o = new Uint8Array(M * M * 4); for (let i = 0; i < o.length; i += 4) { const cheio = d[i + 3] > 20; o[i] = cheio ? d[i] : 130; o[i + 1] = cheio ? d[i + 1] : 130; o[i + 2] = cheio ? d[i + 2] : 130; o[i + 3] = d[i + 3]; }
      tRamo = new T3.DataTexture(o, M, M, T3.RGBAFormat); tRamo.magFilter = T3.LinearFilter; tRamo.minFilter = T3.LinearMipmapLinearFilter; tRamo.generateMipmaps = true; tRamo.needsUpdate = true; }
  }

  // =====================================================================================================================
  // (8.1.15, pedido do Herick) OS MATERIAIS: cada coisa com a cara do que ela é
  //   Antes tudo que não era grama, telha ou parede levava o mesmo granulado do reboco: o carro, a porta e o vidro pareciam a mesma pedra. Agora
  //   cada face tem um material, e o granulado ficou só para o que é áspero de verdade (carpete e asfalto; a 8.3.1 tirou da parede e do cimento):
  //     8 vidro e espelho · 10 metal escovado, cromado e dourado · 11 lataria (pintura de carro) · 12 tinta lisa (esmalte, plástico, móvel pintado)
  //     13 parede pintada (lisa) · 14 carpete e tapete · 15 e 16 madeira (o veio em pé ou deitado)
  //     18 tecido (sofá, cama, cortina) · 20 piso polido (lajota, porcelanato) · 21 cimento e asfalto · 22 borracha e plástico escuro · 23 luz e tela
  //     acesa (não muda) · 24 planta de vaso
  //   (8.3.1) 4 parede de prédio (massa lisa; tijolo no avermelhado, tábua no marrom) · 30 a mesma com frisos · 25 calçada de placas · 26 barrado de
  //     filetes de pedra · 27 pastilha e azulejo · 28 pelo de bicho · 29 a guia da calçada. As imagens deles: criarRevestimentos
  //   QUEM DIZ O MATERIAL: (1) quem construiu a peça (gt no Geo ou no Lote; userData.gfxMat num material com imagem, como os pisos); (2) quando
  //   ninguém disse, o classificar() olha uma vez cada peça da malha: a cor, o tamanho e a posição (cinza fino = metal, marrom = madeira, azul-claro
  //   fino = vidro, chapa baixa no chão de dentro = tapete, parede grande = tinta de parede...). A resposta fica no tamanho da normal, como os outros
  //   tipos: não pesa na memória, e o Padrão desenha igual.
  //   O que brilha (metal, lataria, vidro, piso polido) reflete um ambiente calculado (gfxAmb): na rua o céu, o horizonte e o chão; dentro, as
  //   luminárias do teto. Nenhuma imagem a mais é lida para isso.
  const VERDES = [0x3f8a3a, 0x357a32, 0x4f9a46, 0x357a34, 0x4f9a3f, 0x4f8a3a, 0x3d7a31, 0x255321, 0x305f26, 0x5a9a3a, 0x6cae3e, 0x3f9a4a, 0x2f7a3a, 0x3f7a34, 0x5aa04a];   // as folhas dos vasos do jogo
  function materialDe(r, g, b, p, ny, area, dentro, lados) {                      // p = a peça: [largura, altura, comprimento, a base]
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, s = mx > 0.001 ? d / mx : 0, v = mx; let h = 0;
    if (d > 0.001) h = mx === r ? ((g - b) / d + 6) % 6 * 60 : mx === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
    const A = [p[0], p[1], p[2]].sort((x, y) => x - y), fino = A[0], meio = A[1], maior = A[2];
    if (dentro && lados < 13 && p[1] <= 0.045 && p[3] < 0.22 && Math.min(p[0], p[2]) > 0.34) return s < 0.10 && v > 0.42 ? 20 : 14;   // uma chapa rente ao chão: tapete ou capacho; clara e sem cor: lajota
    if (h > 183 && h < 226 && s > 0.095 && s < 0.48 && v > 0.52 && fino < 0.17 && meio > 0.05) return 8;   // azul-claro e fino: vidro ou espelho
    if (h > 195 && h < 226 && s > 0.30 && v > 0.12 && v < 0.36 && fino < 0.12 && maior < 3.2 && meio > 0.05) return 8;   // azul bem escuro e fino: para-brisa, tela apagada
    if (h > 34 && h < 52 && s > 0.5 && s < 0.9 && v > 0.55 && v < 0.9 && fino < 0.12 && meio < 0.5) return 10;   // dourado
    if (((s < 0.13 && v > 0.40 && v < 0.90) || (h > 190 && h < 235 && s < 0.23 && v > 0.36 && v < 0.88))) { if (fino < 0.6 && area < 4.5) return 10; return ny > 0.6 || (!dentro && fino > 0.3 && maior < 2.5) ? 21 : 13; }   // cinza: fino é metal; grande, no chão é cimento e em pé é parede
    if (h > 15 && h < 43 && s > 0.27 && s < 0.86 && v > 0.15 && v < 0.83 && maior > 0.16 && (dentro || maior < 5.5)) return maior === p[1] && !(Math.abs(ny) > 0.6) ? 15 : 16;   // marrom: madeira (o veio acompanha o lado comprido: ver classificar)
    if (h > 85 && h < 135 && s > 0.38 && v < 0.72 && fino > 0.1 && maior < 3.4 && fino > maior * 0.45 && Math.abs(p[0] - p[2]) < maior * 0.2) { const c = [r * 255, g * 255, b * 255]; for (const q of VERDES) if (Math.abs(c[0] - (q >> 16)) + Math.abs(c[1] - ((q >> 8) & 255)) + Math.abs(c[2] - (q & 255)) < 26) return 24; }
    if (area > 4.2 && Math.abs(ny) < 0.3 && (fino < 0.3 || p[3] < 0.1)) return 13;                         // um pano grande em pé: parede pintada
    if (v < 0.36 && s < 0.32 && ny > 0.6 && area > 7) return 21;           // um chão escuro e grande: asfalto
    if (v < 0.27) return 22;                                               // preto: borracha, plástico
    return 12;
  }
  // olha uma malha uma vez: junta as faces que se encostam (uma caixa, um prisma) numa peça e dá o material das que ninguém marcou
  const VISTAS = new WeakSet();
  function classificar(o, dentro, roupa) {                                // (8.4.2) roupa: peça de roupa de gente (gola, capuz, saia, avental): fica como é, sem material
    const G = o.geometry; if (VISTAS.has(G)) return; VISTAS.add(G);
    const P = G.attributes.position, N = G.attributes.normal, C = G.attributes.color, I = G.index; if (!P || !N || !C || !N.array || P.isInterleavedBufferAttribute || (N.isInterleavedBufferAttribute && !N.escala) || (C.isInterleavedBufferAttribute && !C.escala) || (P.usage && P.usage !== T3.StaticDrawUsage)) return;
    const p = P.array, n = N.array, c = C.array, cs = C.escala ? 4 : C.itemSize, ck = C.normalized ? 1 / 255 : 1, ns = N.escala ? 4 : 3, nk = N.escala ? 1 / N.escala : 1, tot = I ? I.count : P.count, ix = I ? I.array : null, feito = new Uint8Array(P.count); let mudou = false;
    const curta = !!N.escala, esticar = (i, tam) => { i *= ns; const k = tam / nk / (Math.hypot(n[i], n[i + 1], n[i + 2]) || 1); for (let e = 0; e < 3; e++) n[i + e] = curta ? Math.round(n[i + e] * k) : n[i + e] * k; };   // (8.8.5) serve para a peça comum e para a compacta
    const v0 = [], QX = (i) => Math.round(p[i * 3] * 500) * 73856093 ^ Math.round(p[i * 3 + 1] * 500) * 19349663 ^ Math.round(p[i * 3 + 2] * 500) * 83492791;
    let t = 0;
    while (t + 2 < tot) {
      // a peça: triângulos seguidos que dividem algum canto com os de antes (até 72)
      const ini = t; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; v0.length = 0;
      for (; t + 2 < tot && t - ini < 216; t += 3) {
        const a = ix ? ix[t] : t, b = ix ? ix[t + 1] : t + 1, d = ix ? ix[t + 2] : t + 2, ka = QX(a), kb = QX(b), kd = QX(d);
        if (t > ini && v0.indexOf(ka) < 0 && v0.indexOf(kb) < 0 && v0.indexOf(kd) < 0) break;
        for (const [i, k] of [[a, ka], [b, kb], [d, kd]]) { if (v0.indexOf(k) < 0) { if (v0.length > 40) v0.shift(); v0.push(k); } const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      }
      const pc = [x1 - x0, y1 - y0, z1 - z0, y0];
      for (let q = ini; q < t; q += 3) {
        const a = ix ? ix[q] : q, b = ix ? ix[q + 1] : q + 1, d = ix ? ix[q + 2] : q + 2, nx = n[a * ns] * nk, ny = n[a * ns + 1] * nk, nz = n[a * ns + 2] * nk, l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        // (8.4.2, a causa dos riscos na diagonal das golas) nas peças com cantos repartidos (gola, capuz, saia), o 2º triângulo da face era pulado e o 4º canto
        //   ficava sem material: no meio da face a conta passava por TODOS os materiais (vidro, ouro, tecido...). Agora ele herda o do canto ao lado
        if (feito[a]) { for (const i of [b, d]) if (!feito[i]) { feito[i] = 1; esticar(i, l); mudou = true; } continue; }
        if (!(l < 1.5 || (dentro && l > 7.5 && l < 8.5))) continue;   // só o que ninguém marcou (e, dentro de casa, o chão grande)
        // a área da face (o quadrado inteiro: dois destes triângulos)
        const ax = p[b * 3] - p[a * 3], ay = p[b * 3 + 1] - p[a * 3 + 1], az = p[b * 3 + 2] - p[a * 3 + 2], bx = p[d * 3] - p[a * 3], by = p[d * 3 + 1] - p[a * 3 + 1], bz = p[d * 3 + 2] - p[a * 3 + 2];
        const area = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx), uy = ny / (l || 1);
        let m = roupa ? 23 : materialDe(c[a * cs] * ck, c[a * cs + 1] * ck, c[a * cs + 2] * ck, pc, uy, area, dentro, (t - ini) / 3);
        if (m === 16 || m === 15) { const deitada = Math.abs(uy) > 0.6, cx = pc[0] >= pc[2]; m = deitada ? (cx ? 16 : 15) : pc[1] >= Math.max(Math.abs(nx) > Math.abs(nz) ? pc[2] : pc[0], 0.01) ? 15 : 16; }   // 15: o veio corre no segundo eixo da textura (para cima, ou em z); 16: no primeiro
        for (const i of [a, b, d]) if (!feito[i]) { feito[i] = 1; esticar(i, 1 + m); } mudou = true;
      }
    }
    if (mudou) N.needsUpdate = true;
  }

  // (8.3.1, pedido do Herick: "a aparência está de jogo de terror") OS REVESTIMENTOS da rua, LIMPOS: nada de granulado na parede nem na calçada.
  //   Duas imagens de 512 desenhadas aqui (só formas: cada peça de um tom, a quina clara em cima e a junta), que se repetem sem emenda:
  //     tFac ... R o tom de cada tijolo · G a massa entre os tijolos · B o tom de cada peça da calçada · A a junta da calçada
  //     tRev ... R a massa lisa (só a passada larga da desempenadeira) · G o tom de cada filete de pedra · B o vão entre os filetes · A a pastilha
  function criarRevestimentos() {
    const N = 512; let s = 23; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const canal = (fundo, fn) => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), k = (v, a) => { v = Math.round(clamp(v, 0, 1) * 255); return 'rgba(' + v + ',' + v + ',' + v + ',' + (a == null ? 1 : a) + ')'; };
      g.fillStyle = k(fundo); g.fillRect(0, 0, N, N); fn(g, k, (x, y, w, h, cor) => { g.fillStyle = cor; for (const d of [0, -N]) if (x + d + w > 0) g.fillRect(x + d, y, w, h); }); return g.getImageData(0, 0, N, N).data; };
    const juntas = (R0, G1, B2, A3) => { const d = new Uint8Array(N * N * 4); for (let i = 0; i < d.length; i += 4) { d[i] = R0[i]; d[i + 1] = G1[i]; d[i + 2] = B2[i]; d[i + 3] = A3[i]; }
      const t = new T3.DataTexture(d, N, N, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
    // peças desencontradas: nx por fiada, ny fiadas, j = a junta em pixels. A imagem é guardada de baixo para cima: a "luz" vai na linha de cima (y + h)
    const pecas = (nx, ny, j, tom, luz) => { const T = [], W = N / nx, H = N / ny; for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) T.push([a * W + (b % 2 ? W / 2 : 0) + j / 2, b * H + j / 2, W - j, H - j, tom()]);
      return [canal(0.5, (g, k, ret) => { for (const [x, y, w, h, v] of T) { ret(x, y, w, h, k(v)); if (luz) { ret(x, y + h - 3, w, 3, k(v + luz)); ret(x, y, w, 3, k(v - luz)); ret(x, y, 2, h, k(v + luz * 0.5)); ret(x + w - 2, y, 2, h, k(v - luz * 0.6)); } } }),
        canal(1, (g, k, ret) => { for (const [x, y, w, h] of T) ret(x, y, w, h, k(0)); })]; };
    const [tij, massa] = pecas(8, 16, 5, () => 0.32 + r() * 0.36, 0.10), [cal, junta] = pecas(4, 8, 4, () => [0.40, 0.46, 0.50, 0.54, 0.60][Math.floor(r() * 5)], 0.09);
    // a massa lisa: passadas largas e curvas, quase sem contraste
    const lisa = canal(0.5, (g, k) => { g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, R0 = 60 + r() * 90, a = r() * 6.283, v = r() < 0.5 ? 0.38 : 0.62; g.lineWidth = 34 + r() * 40; g.strokeStyle = k(v, 0.10); for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.arc(x + dx, y + dy, R0, a, a + 0.9 + r() * 0.01); g.stroke(); } } });
    // filetes de pedra: 16 fiadas, cada uma cortada em comprimentos diferentes
    const F = []; { const H = N / 16; for (let b = 0; b < 16; b++) { let x = r() * 60; const x0 = x; while (x < x0 + N - 1) { let w = 50 + r() * 90; if (x0 + N - x - w < 45) w = x0 + N - x; F.push([x, b * H, w, H, 0.28 + r() * 0.44]); x += w; } } }
    const filete = canal(0.5, (g, k, ret) => { for (const [x, y, w, h, v] of F) { ret(x + 1, y + 1, w - 2, h - 2, k(v)); ret(x + 1, y + h - 6, w - 2, 5, k(v + 0.13)); ret(x + 1, y + 1, w - 2, 5, k(v - 0.12)); } });
    const vao = canal(1, (g, k, ret) => { for (const [x, y, w, h] of F) ret(x + 1.5, y + 2, w - 3, h - 4, k(0)); });
    const past = canal(0.1, (g, k) => { const H = N / 16; for (let b = 0; b < 16; b++) for (let a = 0; a < 16; a++) { const v = 0.62 + r() * 0.24; g.fillStyle = k(v); g.fillRect(a * H + 2, b * H + 2, H - 4, H - 4); g.fillStyle = k(v + 0.12); g.fillRect(a * H + 2, b * H + H - 6, H - 4, 4); } });
    tFac = juntas(tij, massa, cal, junta); tRev = juntas(lisa, filete, vao, past); TE.texture = tFac; TF.texture = tRev;
  }

  const GLSL_V = '#if defined(GFX_TEX) || defined(GFX_CHAO) || defined(GFX_AGUA) || defined(GFX_MAT)\n\tvarying vec3 vGp;\n\tvarying vec3 vGn;\n\tvarying vec3 vGw;\n\tvarying float vGt;\n\tvarying vec3 vGm;\n#endif\n';
  // a folhagem: os cantos das caixas saem do lugar (a copa deixa de ser um cubo) e balançam com o vento. O tronco (marrom) fica parado
  // (8.8.5) o tamanho da normal (o material da face), também nas peças compactas do jogo.js (compactarGeo), que a guardam vezes 256 em 16 bits
  const GLSL_TAM = 'float gfxTam(vec3 n) { float l = length(n); return l < 0.25 ? l * 127.996 : l; }\n';
  const GLSL_FOLHA = 'uniform vec4 gfxT;\nvec3 gfxFolha(vec3 p, vec2 onde) {\n\tvec3 q = floor(p * gfxT.y * 24.0 + 0.5);\n\tvec3 h = fract(sin(vec3(dot(q, vec3(12.99, 78.23, 37.72)), dot(q, vec3(39.35, 11.14, 83.16)), dot(q, vec3(73.16, 52.24, 9.15)))) * 43758.55) - 0.5;\n' +
    '\tfloat v = gfxT.x * 1.5 + (onde.x + onde.y * 0.7) * gfxT.y * 0.35; vec3 b = vec3(sin(v) + 0.5 * sin(v * 2.3 + h.x * 4.0), 0.35 * sin(v * 1.7 + h.y * 5.0), cos(v * 0.8 + 1.0) * 0.7);\n\treturn p + (h * vec3(0.42, 0.34, 0.42) + b * 0.05) / gfxT.y;\n}\n';
  const GLSL_F = '#if defined(GFX_TEX) || defined(GFX_CHAO) || defined(GFX_AGUA) || defined(GFX_MAT)\n' + GLSL_V.split('\n').slice(1, 6).join('\n') + '\n' +
    'uniform vec4 gfxT; uniform vec4 gfxV; uniform vec4 gfxS; uniform vec4 gfxL; uniform vec4 gfxHz; uniform vec4 gfxZ;\n#ifndef USE_SHADOWMAP\n\tuniform vec4 gfxA;\n\tuniform sampler2D gfxRefl;\n#endif\n' +
    'uniform sampler2D gfxD1; uniform sampler2D gfxD2; uniform sampler2D gfxD3; uniform sampler2D gfxE1; uniform sampler2D gfxE2;\n' +
    // (8.8.6) os fios da grama, os grãos e as folhinhas, de longe, já se misturavam todos num tom só (a média da imagem é 0,5): de 38 m em diante eles somem aos poucos e, de 60 m em diante, nem são lidos
    'float gfxLg;\nvec4 gfxFio(vec2 p) { if (gfxLg > 0.995) return vec4(0.5); return mix(texture2D(gfxD1, p), vec4(0.5), gfxLg); }\n' +
    'float gfxDet(float v, float k) { return 1.0 + (v - 0.5) * 2.0 * k; }\n' +
    // o plano em que a textura é colada: o de cima ou o do lado para onde a face olha
    'vec2 gfxPlano(vec3 p, vec3 n) { vec3 a = abs(n); if (a.y > 0.62) return p.xz; return a.x > a.z ? vec2(p.z, p.y) : p.xy; }\n' +
    'vec3 gfxCeu(vec3 d) { return mix(gfxHz.rgb, gfxZ.rgb, pow(clamp(d.y, 0.0, 1.0), 0.55)); }\n' +
    // grama: fios, manchas de tom e o vento passando em ondas claras
    'vec3 gfxGrama(vec3 c, vec2 p) { float m = texture2D(gfxD2, p * 0.028).a, f = gfxFio(p * 0.46).r;\n' +
    '\t#ifdef GFX_ALTO\n\t\tfloat v = texture2D(gfxD2, p * 0.021 + gfxT.x * vec2(0.021, 0.009)).a;\n\t#else\n\t\tfloat v = 0.52 + 0.30 * sin(p.x * 0.19 + p.y * 0.08 + m * 7.0 - gfxT.x * 1.1);\n\t#endif\n' +
    '\tc *= gfxDet(f, 0.62) * gfxDet(m, 0.34); c = mix(c, c * vec3(1.13, 1.04, 0.78), clamp((m - 0.52) * 1.6, 0.0, 0.6)); return c * (1.0 + smoothstep(0.52, 0.86, v) * (0.12 + 0.30 * smoothstep(0.45, 0.9, f))); }\n' +
    'vec3 gfxTerra(vec3 c, vec2 p, float k) { float m = texture2D(gfxD2, p * 0.043 + 0.3).a; return c * gfxDet(gfxFio(p * 0.31).g, k) * gfxDet(m, k * 0.5); }\n' +
    'vec3 gfxPiso(vec3 c, vec2 p, float k) { k *= mix(1.25, 0.70, smoothstep(0.30, 0.62, dot(c, vec3(0.34)))); return c * gfxDet(gfxFio(p * 0.37).a, k) * gfxDet(texture2D(gfxD2, p * 0.06).a, k * 0.8); }\n' +
    // ---- (8.3.1) os revestimentos LIMPOS: a massa lisa, a calçada, a pedra da praça, o barrado de pedra, a pastilha
    'vec3 gfxMassa(vec3 c, vec2 p) { return c * gfxDet(texture2D(gfxE2, p * 0.24).r, 0.22); }\n' +
    'vec3 gfxCalcada(vec3 luz, vec2 p, vec3 cor, float k) { vec4 t = texture2D(gfxE1, p * 0.3125); vec3 a = mix(cor * vec3(1.02, 0.995, 0.96), cor * vec3(0.98, 1.0, 1.025), smoothstep(0.42, 0.58, t.b)) * gfxDet(t.b, k); return luz * mix(a, cor * 0.66, t.a); }\n' +
    // pelo tom do chão: verde = grama, marrom = terra, o resto = cimento e asfalto (e as linhas pintadas quase não mudam)
    'vec2 gfxQual(vec3 t) { float mx = max(max(t.r, t.g), 0.001), vd = smoothstep(0.05, 0.17, (t.g - max(t.r, t.b)) / mx); return vec2(vd, (1.0 - vd) * smoothstep(0.24, 0.42, (t.r - t.b) / mx)); }\n' +
    'vec3 gfxSolo(vec3 c, vec3 tom, vec2 p, float k) { vec2 q = gfxQual(tom); vec3 o = c; if (q.x > 0.01) o = mix(o, gfxGrama(c, p), q.x); if (q.y > 0.01) o = mix(o, gfxTerra(c, p, k * 1.05), q.y); float r = 1.0 - q.x - q.y, mn = min(tom.r, min(tom.g, tom.b)), pr = r * smoothstep(0.60, 0.655, mn) * (1.0 - smoothstep(0.765, 0.80, mn)) * step(0.06, tom.r - tom.b); if (pr > 0.01) o = mix(o, gfxCalcada(c / max(tom, vec3(0.05)), p.yx, vec3(0.74, 0.68, 0.56), 0.30), pr); r = (r - pr) * (1.0 - 0.85 * smoothstep(0.55, 0.75, mn)); if (r > 0.01) o = mix(o, gfxPiso(c, p, k), r); return o; }\n' +
    // os pingos da chuva: um anel que abre em cada quadradinho, cada um na sua hora
    'vec2 gfxPingos(vec2 p) { vec2 i = floor(p), f = fract(p) - 0.5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.55), t = fract(gfxT.x * 0.9 + h); vec2 o = (vec2(h, fract(h * 57.0)) - 0.5) * 0.5; vec2 d = f - o; float l = length(d), e = l - t * 0.42; return d / max(l, 0.001) * sin(e * 60.0) * smoothstep(0.06, 0.0, abs(e)) * (1.0 - t) * step(fract(h * 91.0), 0.7); }\n' +
    // ---- (8.1.15) os materiais. gfxAmb = o ambiente que as coisas lisas refletem; F = o quanto se vê de raspão
    'vec3 gfxAmb(vec3 d) { if (gfxZ.a > 0.5) { vec3 b = gfxHz.rgb * mix(0.34, 0.92, smoothstep(-0.7, 0.35, d.y)); if (d.y > 0.12) { vec2 q = abs(fract(d.xz / d.y * 0.42 + 0.25) - 0.5); b += vec3(1.0, 0.97, 0.90) * smoothstep(0.25, 0.15, q.x) * smoothstep(0.34, 0.24, q.y) * 1.15 * smoothstep(0.12, 0.35, d.y); } b += gfxHz.rgb * 0.30 * smoothstep(0.36, 0.40, abs(fract(d.x / (abs(d.z) + 0.25) * 0.9) - 0.5)) * smoothstep(0.40, 0.10, abs(d.y - 0.05)); return b; }\n' +
    '\tvec3 c = gfxCeu(vec3(0.0, max(d.y, 0.0) + 0.06, 0.0)); float linha = 0.05 + 0.05 * sin(d.x * 9.0) * sin(d.z * 7.0 + 1.0); c = mix(gfxHz.rgb * vec3(0.34, 0.33, 0.31), c, smoothstep(linha - 0.03, linha + 0.03, d.y)); return c; }\n' +
    'vec3 gfxMat(int k, vec3 c, vec3 tom, vec2 uv, vec3 n, vec3 w) {\n' +
    '\tvec3 V = gfxV.xyz - w; float ds = length(V); V /= ds; if (dot(n, V) < 0.0) n = -n; float nv = clamp(dot(n, V), 0.0, 1.0), rz = 1.0 - nv; rz *= rz; float barato = gfxHz.a, dia = 1.0 - 0.65 * gfxL.a, tl = clamp(dot(c, vec3(0.34)) / max(dot(tom, vec3(0.34)), 0.04), 0.0, 1.5);\n' +   // tl: a luz que chega nesta face (o reflexo não acende o que está no escuro)
    '\tvec3 cabe = vec3(1.0) - clamp(c, 0.0, 1.0) * 0.86;\n' +   // cabe: o quanto ainda cabe de brilho (o piso branco não pode estourar)
    '\t#ifndef GFX_ALTO\n\t\tif (k == 12 || k == 22) return c;\n\t#endif\n' +   // no Bonito, o liso é só a luz (de graça)
    '\tif (k == 12) { vec3 R = reflect(-V, n); float s = max(dot(R, gfxS.xyz), 0.0); return c + (gfxAmb(R) * (0.025 + 0.20 * rz * rz) + gfxL.rgb * gfxS.w * pow(s, 18.0) * 0.10) * tl * cabe; }\n' +
    '\tif (k == 13) return gfxMassa(c, uv);\n' +   // (8.3.1) parede pintada: lisa em todo lugar (o granulado e os escorridos saíram)
    '\tif (k == 4 || k == 26 || k == 27 || k == 30) {\n\t\tif (n.y > 0.6) return gfxMassa(c, uv);\n\t\tvec3 luz = c / max(tom, vec3(0.03)); float y = w.y * gfxT.y, pe = mix(1.0, 0.84 + 0.16 * smoothstep(0.0, 1.1, y), gfxT.w); vec3 o;\n' +
    '\t\tif (k == 26) { vec4 t = texture2D(gfxE2, uv * vec2(0.50, 0.62)); vec3 pd = mix(tom, vec3(dot(tom, vec3(0.34))) * vec3(1.06, 1.0, 0.92), 0.45); o = luz * mix(pd * gfxDet(t.g, 0.52), pd * 0.42, t.b); }\n' +
    '\t\telse if (k == 27) { float t = texture2D(gfxE2, uv * 0.50).a; o = c * (0.72 + 0.38 * t); }\n' +
    '\t\telse { float rg = tom.r / max(tom.g, 0.02), rb = tom.r / max(tom.b, 0.02), tj = smoothstep(1.74, 1.95, rg) * smoothstep(1.6, 1.9, rb), md = (1.0 - tj) * smoothstep(1.32, 1.44, rg) * smoothstep(1.9, 2.3, rb) * (1.0 - smoothstep(0.62, 0.76, tom.r));\n' +
    '\t\t\to = gfxMassa(c, uv); if (k == 30) { float f = abs(fract(y / 0.55) - 0.5) * 2.0, l = smoothstep(46.0, 20.0, ds); o *= 1.0 - 0.26 * l * smoothstep(0.93, 0.97, f) * step(0.9, y); }\n' +
    '\t\t\tif (tj > 0.02) { vec4 t = texture2D(gfxE1, uv * 0.42); vec3 b = tom * mix(vec3(0.86, 0.94, 1.02), vec3(1.10, 1.03, 0.92), t.r) * gfxDet(t.r, 0.50); o = mix(o, luz * mix(b, mix(tom, vec3(0.74, 0.68, 0.60), 0.62), t.g), tj); }\n' +
    '\t\t\tif (md > 0.02) { float v = texture2D(gfxD2, uv.yx * vec2(1.1, 0.22)).b, f = fract(y * 4.2); o = mix(o, c * gfxDet(v, 0.26) * (1.0 - 0.38 * smoothstep(0.90, 0.95, f)) * (1.0 + 0.10 * smoothstep(0.12, 0.02, f)), md); } }\n' +
    '\t\to *= pe;\n\t\t#ifdef GFX_ALTO\n\t\t\tvec3 R = reflect(-V, n); float s = max(dot(R, gfxS.xyz), 0.0), br = k == 27 ? 1.0 : 0.22; o += (gfxAmb(R) * (0.02 + 0.22 * rz * rz) + gfxL.rgb * gfxS.w * pow(s, k == 27 ? 48.0 : 10.0) * (k == 27 ? 0.20 : 0.05)) * tl * cabe * br;\n\t\t#endif\n\t\treturn o; }\n' +
    '\tif (k == 25) { vec3 o = gfxCalcada(c / max(tom, vec3(0.05)), uv, vec3(0.620, 0.608, 0.585), 0.26);\n\t\t#ifdef GFX_ALTO\n\t\t\tvec3 R = reflect(-V, n); o += (gfxAmb(R) * 0.16 * rz * rz + gfxL.rgb * gfxS.w * pow(max(dot(R, gfxS.xyz), 0.0), 14.0) * 0.07) * tl * cabe;\n\t\t#endif\n\t\treturn o; }\n' +
    '\tif (k == 29) return c / max(tom, vec3(0.05)) * vec3(0.66, 0.655, 0.63);\n' +                                   // a guia da calçada: concreto claro e liso
    '\tif (k == 28) { float f = gfxFio(uv * vec2(1.1, 2.3)).r; return c * gfxDet(f, 0.13) * (0.97 + 0.30 * rz); }\n' +   // o pelo dos bichos: curto, com a beirada clara
    '\tif (k == 10) { float e = (texture2D(gfxD2, uv * vec2(1.7, 0.10)).b - 0.5) * smoothstep(16.0, 4.0, ds); vec3 R = reflect(-V, normalize(n + vec3(e * 0.22, e * 0.10, -e * 0.22))), a = gfxAmb(R); float s = max(dot(R, gfxS.xyz), 0.0), al = dot(a, vec3(0.34)); vec3 mt = tom / max(max(tom.r, max(tom.g, tom.b)), 0.05); c *= 0.62 + 0.62 * al + e * 0.16; return c + mt * (a * (0.16 + 0.34 * rz) + gfxL.rgb * gfxS.w * (pow(s, 26.0) * 0.45 + pow(s, 160.0) * 0.6)) * tl * cabe; }\n' +
    '\tif (k == 11) { vec3 cv = w * gfxT.y; n = normalize(n + (abs(n.y) > 0.6 ? vec3(sin(cv.x * 2.1) * 0.13, 0.0, sin(cv.z * 2.1 + 1.0) * 0.13) : vec3(0.0, sin(cv.y * 3.4 - 1.9) * 0.34, 0.0)));\n' +   // a chapa é abaulada: o reflexo escorre e o horizonte corta a porta, como num carro de verdade
    '\t\tvec3 R = reflect(-V, n); float F = (0.20 + 0.50 * rz * rz) * mix(1.0, 0.55, smoothstep(0.5, 0.9, abs(n.y))), s = max(dot(R, gfxS.xyz), 0.0), g = max(dot(normalize(gfxS.xyz + V), n), 0.0); vec3 a = min(gfxAmb(R), vec3(1.0)); c *= 0.90 + 0.14 * nv; c += tom * gfxL.rgb * gfxS.w * pow(g, 14.0) * 0.22 * tl; if (ds < 9.0) c *= 1.0 + (gfxFio(uv * 3.1).g - 0.5) * 0.10 * smoothstep(9.0, 3.0, ds); return mix(c, a * (0.45 + 0.55 * tl), F * dia) + gfxL.rgb * gfxS.w * (pow(s, 60.0) * 0.30 + pow(s, 420.0) * 1.1) * tl; }\n' +
    '\tif (k == 8) { vec3 R = reflect(-V, n), a = gfxAmb(R); float es = smoothstep(0.42, 0.75, max(tom.r, max(tom.g, tom.b))), F = (gfxZ.a > 0.5 ? 0.22 + 0.16 * es : 0.34) + 0.50 * rz; float fx = fract((uv.x + uv.y) * 0.55 + 0.2), l = smoothstep(0.38, 0.40, fx) * smoothstep(0.62, 0.60, fx) + 0.6 * smoothstep(0.68, 0.70, fx) * smoothstep(0.76, 0.74, fx); float s = max(dot(R, gfxS.xyz), 0.0);\n' +
    '\t\tif (gfxZ.a < 0.5) F *= 1.0 - 0.80 * gfxL.a; c = mix(c, a, F * (0.35 + 0.65 * min(tl, 1.0))); return c * (1.0 + 0.16 * l * dia) + gfxL.rgb * gfxS.w * pow(s, 300.0) * 0.9 * tl; }\n' +
    '\tif (k == 14) { float f = gfxFio(uv * 1.55).r, g = gfxFio(uv.yx * 0.9 + 0.3).a; c *= gfxDet(f, 0.44) * gfxDet(g, 0.24); return c * (1.0 + 0.16 * rz); }\n' +
    '\tif (k == 15 || k == 16) { vec2 q = k == 15 ? uv : uv.yx; float a = texture2D(gfxD2, q * vec2(1.25, 0.17)).b, b = texture2D(gfxD2, q * vec2(0.37, 0.05) + 0.4).b; c *= gfxDet(a, k == 15 ? 0.24 : 0.22) * gfxDet(b, 0.20);\n\t\t#ifndef GFX_ALTO\n\t\t\treturn c;\n\t\t#endif\n\t\tvec3 R = reflect(-V, n); float s = max(dot(R, gfxS.xyz), 0.0); return c + (gfxAmb(R) * (0.03 + 0.26 * rz * rz) * (1.0 - 0.6 * barato) + gfxL.rgb * gfxS.w * pow(s, 22.0) * 0.12 * (0.6 + a * 0.8)) * tl * cabe; }\n' +
    '\tif (k == 18) { float f = smoothstep(7.0, 2.5, ds), t = sin(uv.x * 150.0) * sin(uv.y * 150.0); c *= 1.0 + t * 0.10 * f; c *= gfxDet(gfxFio(uv * 0.8).a, 0.13); return c * (0.97 + 0.22 * rz); }\n' +
    '\tif (k == 20) { c *= gfxDet(texture2D(gfxD2, uv * 0.11).a, 0.07 + 0.08 * barato); vec3 R = reflect(-V, n); float s = max(dot(R, gfxS.xyz), 0.0); c *= 0.955; return c + (gfxAmb(R) * (0.05 + 0.50 * rz * rz) + gfxL.rgb * gfxS.w * pow(s, 40.0) * 0.14) * tl * cabe * (1.0 - 0.55 * barato); }\n' +
    '\tif (k == 21) { if (max(tom.r, max(tom.g, tom.b)) < 0.44) return gfxPiso(c, uv, 0.17); return gfxMassa(c, uv) * gfxDet(texture2D(gfxD2, uv * 0.05).a, 0.05); }\n' +   // (8.3.1) o granulado é só do asfalto; o cimento é queimado, liso
    '\tif (k == 22) { vec3 R = reflect(-V, n); float s = max(dot(R, gfxS.xyz), 0.0); return c + (gfxAmb(R) * (0.022 + 0.13 * rz * rz) + gfxL.rgb * gfxS.w * pow(s, 9.0) * 0.045) * tl; }\n' +
    '\tif (k == 24) { float f = gfxFio(uv * 0.95).b; c *= gfxDet(f, 0.80); return c + c * vec3(0.45, 0.42, 0.05) * smoothstep(0.6, 1.0, f); }\n' +
    '\treturn c; }\n' +
    // A ÁGUA. base = a cor iluminada do fundo; w = o ponto no mundo; raso = 0 fundo, 1 raso; beira = metros até a margem (99 = longe)
    'vec3 gfxAgua(vec3 base, vec3 w, float raso, float beira) {\n' +
    '\tvec3 V = gfxV.xyz - w; float dist = length(V); V /= dist; float t = gfxT.x, e = gfxT.y; vec2 p = w.xz * e;\n' +
    '\tvec4 a = texture2D(gfxD3, p * 0.170 + t * vec2(0.026, 0.016)), b = texture2D(gfxD3, p.yx * 0.097 + t * vec2(-0.013, 0.017) + 0.37);\n\tvec2 n = (a.rg - 0.5) + (b.gr - 0.5) * 1.1; float h = a.a * 0.5 + b.a * 0.5;\n' +
    '\t#ifdef GFX_ALTO\n\t\tvec4 g = texture2D(gfxD3, p * 0.47 + t * vec2(-0.044, 0.053) + n * 0.03); n += (g.rg - 0.5) * 0.85; n += (texture2D(gfxD3, p * 0.019 + t * vec2(0.006, 0.004)).rg - 0.5) * 1.3;\n\t#endif\n' +
    '\tif (gfxT.z > 0.02 && dist < 30.0) n += gfxPingos(p * 1.7) * 1.5 * gfxT.z + gfxPingos(p * 2.3 + 5.3) * 1.2 * gfxT.z;\n' +
    '\tn *= 1.15 / (1.0 + dist * 0.012); vec3 N = normalize(vec3(n.x, 1.0, n.y)); float nv = clamp(dot(N, V), 0.03, 1.0), F = 0.03 + 0.97 * pow(1.0 - nv, 4.2); F = min(F, 0.72);\n' +
    // o fundo: a luz dançando no raso e o corpo da água mais verde nas cristas viradas para o sol
    '\tfloat dia = 1.0 - gfxL.a; if (raso > 0.02) { \n\t\t#ifdef GFX_ALTO\n\t\t\tvec2 q = p + n * 0.35; float c1 = texture2D(gfxD3, q * 0.21 + t * vec2(0.017, -0.011)).b, c2 = texture2D(gfxD3, q.yx * 0.17 - t * vec2(0.013, 0.015)).b;\n\t\t#else\n\t\t\tfloat c1 = a.b, c2 = b.b;\n\t\t#endif\n\t\tbase *= 1.0 + (min(c1, c2) * 1.9 + (c1 + c2) * 0.16 - 0.14) * raso * (0.30 + 0.70 * exp(-dist * 0.07)) * (0.25 + 0.75 * dia) * (0.25 + 0.75 * min(1.0, gfxS.w)); }\n' +
    '\tbase *= gfxDet(h, 0.10); base += base * vec3(0.10, 0.55, 0.45) * max(dot(normalize(vec3(n.x, 0.35, n.y)), gfxS.xyz), 0.0) * 0.30;\n' +
    // o que ela reflete: o céu e, no modo O melhor, o cenário
    '\tvec3 R = reflect(-V, N); R.y = abs(R.y); vec3 ceu = gfxCeu(vec3(0.0, R.y * 0.75 + 0.20, 0.0)) * 0.94;\n' +
    '\t#ifdef GFX_ALTO\n\t\tif (gfxV.w > 0.5) { vec2 q = gl_FragCoord.xy / gfxA.yz; q.y = 1.0 - q.y; q += vec2(n.x, n.y * 1.6) * 0.055 * min(1.0, 6.0 / dist + 0.25); vec4 rf = texture2D(gfxRefl, clamp(q, 0.002, 0.998)); ceu = mix(ceu, rf.rgb / max(rf.a, 0.001), clamp(rf.a, 0.0, 1.0)); }\n\t#endif\n' +
    '\tvec3 c = mix(base, ceu, F);\n' +
    // o sol: a mancha quebrada pelas ondas e as faíscas
    '\tfloat s = max(dot(R, gfxS.xyz), 0.0); c += gfxL.rgb * gfxS.w * (pow(s, 90.0) * 0.55 + pow(s, 700.0) * 1.8 + pow(s, 14.0) * smoothstep(0.70, 0.86, a.a * 0.5 + b.a * 0.5 + (a.r - 0.5) * 0.4) * 0.45);\n' +
    // a espuma: a linha que encosta na margem e duas ondinhas que chegam e somem
    '\tif (beira < 4.0) { float x = texture2D(gfxD3, p * 0.33 + n * 0.10 + t * vec2(0.008, -0.006)).a, vai = beira + (h - 0.5) * 1.3; float f = smoothstep(0.42, 0.0, vai) * 0.90; for (int k = 0; k < 2; k++) { float u = fract(t * 0.11 + float(k) * 0.5), lugar = mix(2.4, 0.10, u); f = max(f, smoothstep(0.17, 0.0, abs(vai - lugar)) * smoothstep(0.0, 0.25, u) * smoothstep(1.0, 0.75, u) * 0.55); }\n' +
    '\t\tf *= smoothstep(0.46, 0.66, x + f * 0.22); c = mix(c, vec3(0.94, 0.98, 1.0) * (0.30 + 0.70 * dia) , clamp(f, 0.0, 0.9)); }\n' +
    '\treturn c; }\n#endif\n';
  const GLSL_FIM = '#ifdef GFX_TEX\n{\n\tvec3 n = normalize(vGn), c = gl_FragColor.rgb; vec3 p = vGp * gfxT.y; vec2 uv = gfxPlano(p, n); int k = int(vGt + 0.5);\n' +
    '\tif (k == 1) {\n' +                                              // árvore: folha (verde e outras cores) ou tronco (marrom)
    '\t\tif (vColor.r > vColor.g * 1.12 && vColor.r < 0.60) c *= gfxDet(texture2D(gfxD2, uv * vec2(0.9, 0.35)).b, 0.75);\n' +
    '\t\telse { vec2 q = uv * 0.47 + vec2(0.012, 0.008) * sin(gfxT.x * 1.9 + p.x * 1.3 + p.z); float f = gfxFio(q).b, g = texture2D(gfxD2, uv * 0.13 + p.yy * 0.05).a; c *= gfxDet(f, 0.95) * gfxDet(g, 0.45); c *= 0.86 + 0.24 * n.y; c += c * vec3(0.55, 0.50, 0.05) * smoothstep(0.62, 1.0, f) * (0.35 + 0.65 * max(n.y, 0.0)); }\n' +
    '\t} else if (k == 2) {\n\t\tif (n.y > 0.5) { float l = dot(vColor, vec3(0.30, 0.59, 0.11)); c = gfxAgua(c * vec3(0.66, 0.74, 0.76), vGw, smoothstep(0.45, 0.80, l) * 0.6, 99.0); }\n' +
    '\t} else if (k == 6) {\n\t\tvec2 q = vec2(uv.x * 0.5, uv.y * 0.12 + gfxT.x * 0.45); float f = texture2D(gfxD3, q).a * 0.6 + texture2D(gfxD3, q * vec2(1.9, 1.3) + 0.4).a * 0.4; c = mix(c * (0.75 + 0.5 * f), vec3(1.0) * (0.35 + 0.65 * (1.0 - gfxL.a)), smoothstep(0.52, 0.80, f) * 0.8);\n' +
    '\t} else if (k == 3) {\n\t\tvec2 q = vec2(abs(n.x) > abs(n.z) ? p.z : p.x, p.y / max(sqrt(1.0 - n.y * n.y), 0.15)); c *= gfxDet(texture2D(gfxD2, q * vec2(0.55, -0.62)).g, 0.62) * gfxDet(texture2D(gfxD2, q * 0.07).a, 0.45);\n' +
    '\t} else if (k == 7 && gfxT.w > 0.5) c = gfxSolo(c, vColor, uv, min(vColor.r, min(vColor.g, vColor.b)) > 0.84 ? 0.04 : 0.15);\n' +
    '\telse if (k == 9) c *= gfxDet(gfxFio(uv * 0.30).b, 0.70) * gfxDet(texture2D(gfxD2, uv * 0.05).a, 0.45);\n\telse c = gfxMat(k == 0 || k == 7 ? 12 : k, c, vColor, uv, normalize(vGm), vGw);\n' +
    '\tgl_FragColor.rgb = c;\n}\n#elif defined(GFX_MAT)\n{\n\tvec3 n = normalize(vGn); gl_FragColor.rgb = gfxMat(GFX_MAT, gl_FragColor.rgb, diffuseColor.rgb, gfxPlano(vGp * gfxT.y, n), normalize(vGm), vGw);\n\t#if GFX_MAT == 8\n\t\t{ float q = 1.0 - abs(dot(normalize(vGm), normalize(gfxV.xyz - vGw))); gl_FragColor.a = min(1.0, gl_FragColor.a + 0.10 + 0.40 * q * q); }\n\t#endif\n}\n#endif\n' +
    '#ifdef GFX_CAMPO\n{\n\tvec2 p = vGw.xz, q = gfxQual(diffuseColor.rgb); float f = gfxFio(p * 0.52).r, v = texture2D(gfxD2, p * 0.021 + gfxT.x * vec2(0.021, 0.009)).a; vec3 c = gl_FragColor.rgb; c = mix(c, c * gfxDet(f, 0.42) * 1.06 * (1.0 + smoothstep(0.52, 0.86, v) * 0.16), q.x); gl_FragColor.rgb = mix(c, gfxTerra(c, p, 0.42), q.y);\n}\n#elif defined(GFX_CHAO)\n\tgl_FragColor.rgb = gfxSolo(gl_FragColor.rgb, diffuseColor.rgb, vGw.xz * gfxT.y, 0.30);\n#endif\n' +
    '#ifdef GFX_AGUA\n{\n\tfloat raso = 0.0, beira = 99.0;\n\t#ifdef GFX_LAGO\n\t\tvec4 fd = texture2D(map, vUv); beira = fd.g * 6.0;\n\t\t#ifdef GFX_ALTO\n\t\t\tfd = texture2D(map, vUv + vec2(texture2D(gfxD3, vGw.xz * 0.115 + gfxT.x * 0.018).r - 0.5, 0.0) * 0.012);\n\t\t#endif\n\t\t if (beira > 5.7) beira = 99.0; raso = 1.0 - smoothstep(0.10, 0.62, fd.r);\n' +
    '\t\tvec3 luz = gl_FragColor.rgb / max(diffuseColor.rgb, vec3(0.02)); vec3 agua = mix(mix(vec3(0.20, 0.42, 0.37), vec3(0.05, 0.27, 0.36), smoothstep(0.08, 0.42, fd.r)), vec3(0.012, 0.085, 0.20), smoothstep(0.42, 0.95, fd.r)); agua = mix(vec3(0.46, 0.42, 0.28), agua, smoothstep(0.0, 0.10, fd.r)); gl_FragColor.rgb = agua * luz;\n\t#endif\n' +
    '\t#ifdef GFX_PISCINA\n\t\traso = 0.85; vec2 pz = abs(fract(vGw.xz * 3.2 + (texture2D(gfxD3, vGw.xz * 0.4 + gfxT.x * 0.03).rg - 0.5) * 0.5) - 0.5); gl_FragColor.rgb *= 1.0 - smoothstep(0.44, 0.48, max(pz.x, pz.y)) * 0.18;\n\t#endif\n' +
    '\tgl_FragColor.rgb = gfxAgua(gl_FragColor.rgb, vGw, raso, beira);\n}\n#endif\n';

  // ---- a emenda nos shaders do three (uma vez). Os valores são Float32Array: o three não clona, então todos os materiais leem os mesmos números
  const UA = new Float32Array([0, 1, 1, 0]);          // molhado (0 a 1), largura e altura do desenho, -
  const UC = new Float32Array([0.4, 0.5, 0.65, 0]);   // a cor do céu na poça, a força do contorno dos bonecos
  const UR = new Float32Array([0.7, 0.8, 1, 0]);      // a cor do contorno
  const UD = new Float32Array([1e6, 0, 0, 0]);        // a altura onde a sombra corta o teto e o alto das paredes (interiores)
  // (8.8.6, pedido do Herick: "otimizar para o modo bonito funcionar em celulares mais fracos") A COR FINAL DO BONITO DENTRO DO DESENHO. A saturação, o contraste e o
  //   escuro dos cantos eram um filtro da página em cima da imagem: no celular isso refaz a tela inteira, em todos os pontos dela (uns 2,6 milhões), a cada quadro. Aqui a
  //   mesma conta é feita no fim de cada material, só nos pontos que o jogo desenha (uns 220 mil). UG: 0 desligada, 1 só os cantos,
  //   2 com a saturação e o contraste; a força dos cantos; 1 / largura; 1 / altura. Na cidadezinha e nos mapas é 1: lá o filtro da página já não valia (o bar.js apagava ele a cada
  //   quadro), e as cores da rua foram acertadas assim. Na partida e nos lugares da cidade grande é 2, como sempre foi.
  const UG = new Float32Array([0, 0, 1, 1]);
  const GLSL_COR = 'uniform vec4 gfxCor;\nvec3 gfxFinal(vec3 c) { c = clamp(c, 0.0, 1.0); if (gfxCor.x > 1.5) c = clamp(mix(vec3(dot(c, vec3(0.213, 0.715, 0.072))), c, 1.12), 0.0, 1.0) * 1.07 - 0.035;\n' +
    '\tvec2 q = (gl_FragCoord.xy * gfxCor.zw - vec2(0.5, 0.54)) * vec2(1.41421, 1.30946); return mix(clamp(c, 0.0, 1.0), vec3(0.0, 0.0157, 0.0627), gfxCor.y * clamp((length(q) - 0.52) / 0.48, 0.0, 1.0)); }\n';
  const GLSL_COR_FIM = '\n\tif (gfxCor.x > 0.5) gl_FragColor.rgb = gfxFinal(gl_FragColor.rgb);\n}';
  let rtRefl = null, emendado = false, tarde = false;                  // tarde: já havia materiais prontos quando a emenda chegou (trocou do Padrão no meio do jogo)
  function emendar() {
    if (emendado) return; emendado = true;
    rtRefl = new T3.WebGLRenderTarget(4, 4, { stencilBuffer: true }); TR.texture = rtRefl.texture;
    const L = T3.ShaderLib.lambert, D = T3.ShaderLib.depth;
    L.uniforms.gfxA = { value: UA }; L.uniforms.gfxC = { value: UC }; L.uniforms.gfxR = { value: UR }; L.uniforms.gfxRefl = { value: TR };
    for (const [n, v] of [['gfxT', UT], ['gfxV', UV_], ['gfxS', US], ['gfxL', UL], ['gfxHz', UH], ['gfxZ', UZ], ['gfxD1', TA], ['gfxD2', TB], ['gfxD3', TC], ['gfxE1', TE], ['gfxE2', TF]]) L.uniforms[n] = { value: v };   // (8.1.11)
    // (8.1.11) o tipo da face (o tamanho da normal), o ponto na peça e no mundo, e a folhagem balançando
    L.vertexShader = L.vertexShader.replace('void main() {', GLSL_V + GLSL_TAM + '#if defined(GFX_TEX) || defined(GFX_RAMO)\n' + GLSL_FOLHA + '#endif\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef GFX_TEX\n\tfloat gL = gfxTam(normal); vGt = floor(gL + 0.5) - 1.0; vGp = position; vGn = normal / max(length(normal), 0.0001);\n' +
        '\tif (vGt > 0.5 && vGt < 1.5 && !(color.r > color.g * 1.12 && color.r < 0.60)) transformed = gfxFolha(transformed, (modelMatrix * vec4(position, 1.0)).xz);\n\tif (vGt > 4.5 && vGt < 5.5) transformed = vec3(0.0);\n#endif\n#ifdef GFX_RAMO\n\t{ vec3 w = (modelMatrix * vec4(position, 1.0)).xyz * gfxT.y; float v = gfxT.x * 1.5 + w.x * 0.35 + w.z * 0.25; transformed += vec3(sin(v) + 0.6 * sin(v * 2.7 + w.y * 2.0), 0.5 * sin(v * 2.1 + w.x), cos(v * 0.8 + 1.0) * 0.7) * 0.045 / gfxT.y; }\n#endif')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n#if defined(GFX_TEX) || defined(GFX_CHAO) || defined(GFX_AGUA) || defined(GFX_MAT)\n\tvec4 gW = vec4(transformed, 1.0);\n\t#ifdef USE_INSTANCING\n\t\tgW = instanceMatrix * gW;\n\t#endif\n\tvGw = (modelMatrix * gW).xyz;\n\t{ vec3 gM = normal;\n\t#ifdef USE_INSTANCING\n\t\tgM = mat3(instanceMatrix) * gM;\n\t#endif\n\tvGm = mat3(modelMatrix) * gM / max(length(normal), 0.0001); }\n\t#ifndef GFX_TEX\n\t\tvGt = 0.0; vGp = position; vGn = normal;\n\t#endif\n#endif');
    L.vertexShader = L.vertexShader.replace('void main() {', '#ifdef USE_SHADOWMAP\n\tvarying vec4 vGfx;\n\t#ifdef GFX_BONECO\n\t\tvarying float vRim;\n\t#endif\n#endif\nvoid main() {')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_SHADOWMAP\n\tvGfx = vec4(worldPosition.xyz, dot(normalize(transformedNormal), viewMatrix[1].xyz));\n' +
        '\t#ifdef GFX_BONECO\n\t\t{ vec3 nv = normalize(transformedNormal); vec3 vd = normalize(-mvPosition.xyz); float ras = 1.0 - abs(dot(nv, vd)); vec3 tras = normalize((viewMatrix * vec4(-0.35, 0.75, -0.55, 0.0)).xyz); vRim = pow(ras, 1.6) * 0.55 + max(dot(nv, tras), 0.0) * ras * 0.75; }\n\t#endif\n#endif');
    L.fragmentShader = L.fragmentShader.replace('void main() {', '#ifdef USE_SHADOWMAP\n\tvarying vec4 vGfx;\n\tuniform vec4 gfxA;\n\tuniform vec4 gfxC;\n\tuniform vec4 gfxR;\n\tuniform sampler2D gfxRefl;\n\t#ifdef GFX_BONECO\n\t\tvarying float vRim;\n\t#endif\n' +
      '\tfloat gfxH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
      '\tfloat gfxN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gfxH(i), gfxH(i + vec2(1.0, 0.0)), f.x), mix(gfxH(i + vec2(0.0, 1.0)), gfxH(i + vec2(1.0, 1.0)), f.x), f.y); }\n#endif\nvoid main() {')
      .replace('#include <fog_fragment>', '#ifdef USE_SHADOWMAP\n\t#ifdef GFX_BONECO\n\t\tgl_FragColor.rgb += vRim * gfxC.w * gfxR.rgb * (0.35 + gl_FragColor.rgb);\n\t#endif\n' +
        '\tif (gfxA.x > 0.01 && vGfx.w > 0.9 && vGfx.y < 0.24 && vGfx.y > -0.4) {\n' +
        // (8.1.15, pedido do Herick: "um gramado molhado não reflete nada") só a POÇA é espelho. Na grama e na terra a poça tem borda de verdade e os
        //   fios furam a beirada; fora dela o gramado só escurece um pouco e ganha gotas que brilham na luz. No asfalto e no cimento fica um brilho fraco.
        '\t\tfloat mole = 0.0;\n\t\t#ifdef GFX_CAMPO\n\t\t\tmole = 1.0;\n\t\t#else\n\t\t\t{ vec3 td = diffuseColor.rgb; float tm = max(max(td.r, td.g), 0.001); mole = max(smoothstep(0.03, 0.10, (td.g - max(td.r, td.b)) / tm), smoothstep(0.24, 0.42, (td.r - td.b) / tm)); }\n\t\t#endif\n' +
        '\t\tfloat ag = gfxN(vGfx.xz * 0.22) * 0.7 + gfxN(vGfx.xz * 0.71) * 0.3, fio = gfxN(vGfx.xz * 9.0) - 0.5, poca = mix(smoothstep(0.46, 0.74, ag), smoothstep(0.655, 0.725, ag + fio * 0.05), mole);\n' +
        '\t\t{ float bri = step(0.986, gfxH(floor(vGfx.xz * 30.0))) * (1.0 - poca) * step(diffuseColor.r * 1.15, diffuseColor.g) * smoothstep(16.0, 5.0, length(cameraPosition - vGfx.xyz)); gl_FragColor.rgb *= 1.0 - 0.10 * mole * gfxA.x * (1.0 - poca); gl_FragColor.rgb += gl_FragColor.rgb * bri * 0.38 * gfxA.x; }\n' +
        '\t\tvec2 q = gl_FragCoord.xy / gfxA.yz; q.y = 1.0 - q.y; q.x += (gfxN(vGfx.xz * 3.0) - 0.5) * 0.004 * (1.0 - poca);\n' +
        '\t\tvec4 rf = texture2D(gfxRefl, q);\n' +
        '\t\tgl_FragColor.rgb = mix(gl_FragColor.rgb, gfxC.rgb, poca * 0.16 * gfxA.x);\n' +
        '\t\tgl_FragColor.rgb = mix(gl_FragColor.rgb, rf.rgb / max(rf.a, 0.001), clamp(rf.a, 0.0, 1.0) * gfxA.x * (0.12 * (1.0 - mole) + (0.59 + 0.10 * mole) * poca)); }\n#endif\n\t#include <fog_fragment>');
    // (8.1.11) as texturas entram depois da luz e antes do molhado e da neblina
    L.fragmentShader = L.fragmentShader.replace('void main() {', GLSL_F + 'void main() {\n#if defined(GFX_TEX) || defined(GFX_CHAO) || defined(GFX_AGUA) || defined(GFX_MAT)\n\t{ vec3 gq = (gfxV.xyz - vGw) * gfxT.y; gfxLg = clamp((dot(gq, gq) - 1444.0) * 0.000464, 0.0, 1.0); }\n#endif\n').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a );\n' + GLSL_FIM)
      .replace('#include <map_fragment>', '#ifdef GFX_LAGO\n#elif defined(GFX_JIT)\n\tvec4 texelColor = mapTexelToLinear(texture2D(map, vUv));\n' +       // o chão da cidade é de quadradinhos: na grama e na terra a borda deles fica irregular (as faixas da rua não mudam)
        '\tif (gfxLg < 0.995) { vec2 o = (gfxFio(vGw.xz * 0.075).ga - 0.5) * (1.0 - gfxLg);\n\t#ifdef GFX_ALTO\n\t\to += (gfxFio(vGw.xz * 0.42).ga - 0.5) * 0.5;\n\t#endif\n\t#ifdef GFX_BORDA\n\t\t{ vec2 fb = fract(vUv * vec2(1.0, GFX_BORDA)); fb = min(fb, 1.0 - fb) / (GFX_JIT * vec2(1.0, GFX_BORDA)); o *= clamp(min(fb.x, fb.y) * 0.4, 0.0, 1.0); }\n\t#endif\n\t vec4 x = mapTexelToLinear(texture2D(map, vUv + o * GFX_JIT * 2.6)); vec2 a = gfxQual(texelColor.rgb), b = gfxQual(x.rgb); texelColor = mix(texelColor, x, step(0.6, a.x + a.y) * step(0.6, b.x + b.y)); }\n\tdiffuseColor *= texelColor;\n#else\n\t#include <map_fragment>\n#endif');
    for (const k of ['basic', 'lambert', 'phong', 'standard', 'toon', 'matcap', 'points', 'dashed', 'sprite', 'shadow']) { const X = T3.ShaderLib[k]; if (!X) continue; X.uniforms.gfxCor = { value: UG }; const f = X.fragmentShader, z = f.lastIndexOf('}'); X.fragmentShader = f.slice(0, z).replace('void main() {', GLSL_COR + 'void main() {') + GLSL_COR_FIM; }   // (8.8.6)
    { const R0 = renderer.info.programs; tarde = !!(R0 && R0.length); renderer.gammaFactor = 2.0001; }   // (8.8.6) o gammaFactor só entra na CHAVE dos shaders (o jogo não usa essa correção): mudar o número faz o three montar os novos em vez de reaproveitar os de antes da emenda
    D.uniforms.gfxT = { value: UT };
    D.vertexShader = D.vertexShader.replace('void main() {', '#ifndef USE_COLOR\n\tattribute vec3 color;\n#endif\n' + GLSL_TAM + GLSL_FOLHA + 'void main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n\t{ float gL = gfxTam(normal); if (gL > 1.5 && gL < 2.5 && !(color.r > color.g * 1.12 && color.r < 0.60)) transformed = gfxFolha(transformed, (modelMatrix * vec4(position, 1.0)).xz); if (gL > 5.5 && gL < 6.5) transformed = vec3(0.0); }');
    D.uniforms.gfxD = { value: UD };
    D.vertexShader = D.vertexShader.replace('void main() {', 'varying float vAlt;\nvoid main() {').replace('vHighPrecisionZW = gl_Position.zw;',
      'vHighPrecisionZW = gl_Position.zw;\n\tvec4 gfxP = vec4(transformed, 1.0);\n\t#ifdef USE_INSTANCING\n\t\tgfxP = instanceMatrix * gfxP;\n\t#endif\n\tvAlt = (modelMatrix * gfxP).y;');
    D.fragmentShader = D.fragmentShader.replace('void main() {', 'varying float vAlt;\nuniform vec4 gfxD;\nvoid main() {\n\tif (vAlt > gfxD.x) discard;');
  }

  function criar() {
    const R = renderer, C = canvas;
    let nivel = 0, quebrou = false;
    const grupo = new T3.Group(); grupo.name = 'graficos'; grupo.visible = false; scene.add(grupo);
    const cidade = () => { if (window.LUGAR_GFX) return window.LUGAR_GFX;   // (8.3.0) o Mestre de Clube diz onde está: { lugar: 'mapa' | 'dentro', lamp, nuv, chuva, grande }
      try { return window.TempoCidade && window.TempoCidade.lugar ? window.TempoCidade.lugar() : null; } catch (e) { return null; } };

    // ------------------------------------------------------------------ onde o jogo está e que horas são
    const A = { lugar: 'outro', horario: 'noite', clima: 'seco', noite: 0, tarde: 0, nuv: 0, molhado: 0, barato: 1 };
    function ambiente() {
      const c = cidade(); A.cores = !c || (!!c.grande && c.lugar !== 'mapa');
      A.clima = 'seco'; A.molhado = 0; A.nuv = 0; A.barato = 1;
      if (c) {
        A.barato = c.lugar === 'mapa' ? 0.35 : c.grande ? 0 : 1;           // (8.1.15) cidadezinha: pintura barata; cidade grande: parede lisa
        A.lugar = c.lugar; A.horario = 'cidade'; A.noite = c.lamp; A.nuv = c.nuv;
        A.tarde = clamp((sun.color.r - sun.color.b) * 1.9, 0, 1) * (1 - c.lamp * 0.6);
        if (c.lugar === 'rua') { A.molhado = c.chuva; if (c.chuva > 0.2) A.clima = 'chuva'; }
      } else if (ESTADIO.visible && PARTIDA) {
        { const k = PARTIDA.campo && PARTIDA.campo.estadio; A.barato = k === 'arenaA' || k === 'oficial' ? 0.15 : 0.8; }
        A.lugar = 'campo'; A.horario = LUZ[PARTIDA.horario] ? PARTIDA.horario : 'noite'; A.clima = PARTIDA.clima || 'seco';
        A.noite = A.horario === 'noite' ? 1 : 0; A.tarde = A.horario === 'tarde' ? 1 : 0; A.molhado = A.clima === 'chuva' ? 1 : 0; A.nuv = A.clima === 'seco' ? 0 : 0.8;
      } else { A.lugar = 'outro'; A.horario = ''; A.noite = 0; A.tarde = 0; }
      return A;
    }

    // ------------------------------------------------------------------ as luzes: guarda as do jogo, põe as do modo e devolve depois do desenho
    const G0 = { sc: new T3.Color(), si: 0, sp: new T3.Vector3(), hc: new T3.Color(), hg: new T3.Color(), hi: 0, bg: null, bc: new T3.Color(), fc: new T3.Color(), tp: new T3.Vector3() };
    const cT = new T3.Color(), cU = new T3.Color(), dirSol = new T3.Vector3(0, 1, 0);
    function guardar() {
      G0.sc.copy(sun.color); G0.si = sun.intensity; G0.sp.copy(sun.position); G0.hc.copy(luzCeu.color); G0.hg.copy(luzCeu.groundColor); G0.hi = luzCeu.intensity;
      G0.bg = scene.background; if (G0.bg && G0.bg.isColor) G0.bc.copy(G0.bg); if (scene.fog) G0.fc.copy(scene.fog.color);
    }
    function devolver() {
      sun.color.copy(G0.sc); sun.intensity = G0.si; sun.position.copy(G0.sp); luzCeu.color.copy(G0.hc); luzCeu.groundColor.copy(G0.hg); luzCeu.intensity = G0.hi;
      if (G0.bg && G0.bg.isColor) G0.bg.copy(G0.bc); scene.background = G0.bg; if (scene.fog) scene.fog.color.copy(G0.fc);
      sun.target.position.set(0, 0, 0); sun.target.updateMatrixWorld();
    }
    function iluminar() {
      let min = 0.3;                                                       // o sol nunca fica mais baixo que isto (seno do ângulo): a sombra não cobre a cena toda
      if (A.lugar === 'campo') {
        const L = LUZ[A.horario], chuva = A.clima === 'chuva', k = chuva ? 0.92 : 1;
        sun.color.setHex(L.sol[0]); sun.intensity = L.sol[1] * k; sun.position.set(L.pos[0], L.pos[1], L.pos[2]);
        luzCeu.color.setHex(L.ceu[0]); luzCeu.groundColor.setHex(L.ceu[1]); luzCeu.intensity = L.ceu[2] * (chuva ? 1.08 : 1);
        if (A.clima === 'neve') { sun.intensity *= 0.86; luzCeu.intensity *= 0.95; }
        cT.setHex(L.fundo); if (A.clima !== 'seco') cT.lerp(cU.setHex(A.clima === 'neve' ? 0x6a7280 : 0x3c434e), A.horario === 'noite' ? 0.35 : 0.65);
        if (G0.bg && G0.bg.isColor && scene.fog && Math.abs(G0.bc.r - G0.fc.r) + Math.abs(G0.bc.g - G0.fc.g) + Math.abs(G0.bc.b - G0.fc.b) < 0.02) { G0.bg.copy(cT); scene.fog.color.copy(cT); }   // (uma cena com o céu próprio fica com o dela)
        min = 0.25;
      } else if (A.lugar === 'rua' || A.lugar === 'mapa') {
        // de dia o sol pesa mais e o céu menos (as sombras aparecem); no fim da tarde, mais quente; de noite, mais azul e a lua mais forte
        const d = 1 - A.noite;
        // (8.3.1, pedido do Herick: "está de jogo de terror") de dia o chão claro não estoura mais; de noite a rua fica bem mais clara e azulada
        const rua = A.lugar === 'rua';
        sun.intensity *= mix(1.7, (rua ? 1.0 : 1.45) + 0.3 * A.tarde - (rua ? 0.2 : 0.4) * A.nuv, d); luzCeu.intensity *= mix(rua ? 1.62 : 1.12, (rua ? 0.90 + 0.14 * A.tarde : 0.84) + 0.1 * A.nuv, d);
        sun.color.lerp(cU.setHex(0xffa860), 0.28 * A.tarde * d); luzCeu.color.lerp(cU.setHex(0xb8d0ff), 0.22 * d); luzCeu.groundColor.lerp(cU.setHex(0x7a6a50), 0.25 * d);
        if (rua && A.noite > 0) { luzCeu.color.lerp(cU.setHex(0x9fb6ee), 0.45 * A.noite); luzCeu.groundColor.lerp(cU.setHex(0x8a86a0), 0.6 * A.noite); }
        min = 0.42;
      } else {
        // interiores: a luz vem mais do alto (como a do teto), com o resto um pouco mais baixo
        sun.intensity *= 1.34; luzCeu.intensity *= 0.88; sun.color.lerp(cU.setHex(0xffe0b0), 0.18); luzCeu.color.lerp(cU.setHex(0xe4ecff), 0.2);
        min = 0.88;
      }
      dirSol.copy(sun.position).sub(sun.target.position); if (dirSol.lengthSq() < 1e-6) dirSol.set(0.3, 1, 0.2); dirSol.normalize();
      if (dirSol.y < min) { const h = Math.hypot(dirSol.x, dirSol.z) || 1, k = Math.sqrt(1 - min * min) / h; dirSol.set(dirSol.x * k, min, dirSol.z * k); }
      sun.position.copy(dirSol).multiplyScalar(60);
    }

    // ------------------------------------------------------------------ o céu em degradê (campo aberto e rua), com o brilho do sol e as estrelas
    const ceuU = { uHor: { value: new T3.Color() }, uAlto: { value: new T3.Color() }, uSol: { value: new T3.Vector3(0, 1, 0) }, uBrilho: { value: new T3.Color(0) }, uEst: { value: 0 }, uFaixa: { value: 0.5 }, gfxCor: { value: UG } };
    const ceu = new T3.Mesh(new T3.BoxGeometry(2, 2, 2), new T3.ShaderMaterial({
      uniforms: ceuU, side: T3.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }',
      fragmentShader: GLSL_COR + 'uniform vec3 uHor; uniform vec3 uAlto; uniform vec3 uSol; uniform vec3 uBrilho; uniform float uEst; uniform float uFaixa; varying vec3 vD;\n' +
        'float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }\n' +
        'void main() { vec3 d = normalize(vD); float a = smoothstep(0.0, uFaixa, d.y); vec3 c = mix(uHor, uAlto, a);\n' +
        '  float s = dot(d, uSol); if (s > 0.5) c += uBrilho * (pow(s, 10.0) * 0.45 + pow(s, 260.0) * 1.2);\n' +
        '  if (uEst > 0.01 && d.y > 0.03) { vec2 g = vec2(atan(d.z, d.x) * 34.0, d.y * 46.0); float r = h2(floor(g)); vec2 f = abs(fract(g) - 0.5); c += step(0.965, r) * step(max(f.x, f.y), 0.13) * uEst * a * (0.35 + 0.65 * h2(floor(g) + 7.0)); }\n' +
        '  gl_FragColor = vec4(c, 1.0); if (gfxCor.x > 0.5) gl_FragColor.rgb = gfxFinal(gl_FragColor.rgb); }',
    }));
    ceu.frustumCulled = false; ceu.renderOrder = 900; ceu.userData.gfx = true; grupo.add(ceu);
    function pintarCeu() {
      const on = (A.lugar === 'campo' || A.lugar === 'rua') && scene.background && scene.background.isColor && scene.fog && scene.fog.far < 5000;
      ceu.visible = !!on; if (!on && nivel === 1 && scene.background && scene.background.isColor) { ceu.visible = true; ceuU.uHor.value.copy(scene.background); ceuU.uAlto.value.copy(scene.background); ceuU.uBrilho.value.setRGB(0, 0, 0); ceuU.uEst.value = 0; return; }   // (8.8.6) o fundo liso das salas também passa pela cor final
      if (!on) return;
      const h = ceuU.uHor.value.copy(scene.background), z = ceuU.uAlto.value.copy(h), d = 1 - A.noite;
      z.r *= mix(0.42, 0.50, d); z.g *= mix(0.46, 0.70, d); z.b *= mix(0.62, 0.98, d);
      z.lerp(cU.setHex(0x4a4f96), 0.55 * A.tarde * d); z.lerp(cT.copy(h).multiplyScalar(0.8), 0.85 * A.nuv);
      ceuU.uSol.value.copy(dirSol); if (A.lugar === 'rua' && G0.sp.y > 0) ceuU.uSol.value.copy(G0.sp).normalize();
      ceuU.uBrilho.value.copy(sun.color).multiplyScalar(0.75 * d * (1 - A.nuv));
      ceuU.uFaixa.value = A.lugar === 'rua' ? 0.38 : 0.6;                  // (a câmera da rua só vê o comecinho do céu)
      ceuU.uEst.value = A.noite * (1 - A.nuv) * 0.85;
    }

    // ------------------------------------------------------------------ o gramado da partida (repintado uma vez por campo, horário e clima)
    let gramado = null, texJogo = null, texNova = null, chaveG = '';
    let semente = 7; const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    function tipoDoChao() {
      const ap = (PARTIDA.campo && PARTIDA.campo.aparencia) || {}, p = ap.padrao;
      if (p === 'terra' || p === 'manchas') return 'terra';
      const n = parseInt(String(ap.gramaA || '#2f7a31').slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
      return g > r * 1.15 && g > b * 1.15 ? 'grama' : 'quadra';
    }
    function pintarGramado(orig, P, melhor) {
      const horario = A.horario, clima = A.clima, tipo = tipoDoChao(), k = orig.width * 2 <= 2600 ? 2 : 1;
      return tela(orig.width * k, orig.height * k, (g, w, h) => {
        g.imageSmoothingEnabled = false; g.drawImage(orig, 0, 0, w, h);
        const PPM = w / P.width, HL = HALF_L, HW = HALF_W, X = (m) => (m + P.width / 2) * PPM, Y = (m) => (m + P.height / 2) * PPM;
        semente = 7;
        const mancha = (x, z, r, cor, a) => {
          const gr = g.createRadialGradient(X(x), Y(z), 0, X(x), Y(z), r * PPM);
          gr.addColorStop(0, 'rgba(' + cor + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + cor + ',0)');
          g.fillStyle = gr; g.fillRect(X(x - r), Y(z - r), r * 2 * PPM, r * 2 * PPM);
        };
        if (clima !== 'neve') {
          if (tipo === 'grama') {                                          // as faixas do próprio campo mais marcadas (ele por cima dele mesmo) e os fiapos
            const ap = PARTIDA.campo.aparencia || {};
            if (ap.padrao === 'faixas' || !ap.padrao) { const n = ap.faixas || 16, sw = HL * 2 / n; g.globalCompositeOperation = 'soft-light'; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,0.34)' : 'rgba(255,255,230,0.40)'; g.fillRect(X(-HL + i * sw), Y(-HW), sw * PPM + 1, HW * 2 * PPM); } }
          }
          if (tipo !== 'quadra') {
            g.globalCompositeOperation = 'soft-light';
            const n = Math.min(26000, Math.round(P.width * P.height * 3)), f = tipo === 'terra' ? 0.6 : 1;
            for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,' + 0.55 * f + ')' : 'rgba(255,255,210,' + 0.45 * f + ')'; g.fillRect((rnd() * w) | 0, (rnd() * h) | 0, 2, tipo === 'terra' ? 2 : 3 + ((rnd() * 4) | 0)); }
          }
          g.globalCompositeOperation = 'source-over';
          if (tipo === 'grama') {                                          // o uso: a frente dos gols e o meio um pouco gastos, tons diferentes de grama
            for (const s of [-1, 1]) { mancha(s * (HL - 2.5), 0, 6, '130,110,60', 0.30); mancha(s * HL, 0, 7, '0,20,0', 0.30); }
            mancha(0, 0, 7, '120,110,60', 0.14);
            for (let i = 0; i < 34; i++) mancha((rnd() * 2 - 1) * HL, (rnd() * 2 - 1) * HW, 3 + rnd() * 7, rnd() < 0.5 ? '0,30,0' : '150,190,70', 0.13);
          }
        }
        if (horario === 'noite') {                                         // as quatro poças de luz dos refletores; o resto do campo cai um pouco
          g.globalCompositeOperation = 'multiply'; g.fillStyle = tipo === 'grama' ? 'rgb(174,186,208)' : 'rgb(190,196,210)'; g.fillRect(0, 0, w, h);
          g.globalCompositeOperation = 'lighter';
          const c = tipo === 'grama' ? '48,62,34' : '44,44,42';
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) mancha(sx * HL * 0.52, sz * HW * 0.48, HL * 0.55, c, 0.5);
          mancha(0, 0, HL * 0.55, tipo === 'grama' ? '26,36,20' : '26,26,24', 0.3);
        } else {
          g.globalCompositeOperation = 'soft-light';
          const gr = g.createLinearGradient(X(HL), Y(HW), X(-HL), Y(-HW));   // o lado do sol mais quente
          const q = horario === 'tarde' ? ['rgba(255,190,90,0.75)', 'rgba(40,30,90,0.45)'] : ['rgba(255,250,200,0.45)', 'rgba(0,30,40,0.25)'];
          gr.addColorStop(0, q[0]); gr.addColorStop(1, q[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        }
        if (horario === 'dia' && tipo === 'grama') { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255,226,214)'; g.fillRect(0, 0, w, h); }   // de dia o verde fica menos "neon"
        g.globalCompositeOperation = 'source-over';
        if (clima === 'chuva') {                                           // o chão mais escuro e as poças puxando a cor do céu
          g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(200,210,216)'; g.fillRect(0, 0, w, h);
          g.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 90; i++) {
            const x = (rnd() * 2 - 1) * HL, z = (rnd() * 2 - 1) * HW, r = 0.8 + rnd() * 2.6;
            g.save(); g.translate(X(x), Y(z)); g.scale(1, 0.55 + rnd() * 0.3);
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * PPM);
            gr.addColorStop(0, 'rgba(70,92,120,' + (melhor ? 0.22 : 0.34) + ')'); gr.addColorStop(0.7, 'rgba(70,92,120,0.12)'); gr.addColorStop(1, 'rgba(70,92,120,0)');
            g.fillStyle = gr; g.fillRect(-r * PPM, -r * PPM, r * 2 * PPM, r * 2 * PPM); g.restore();
          }
          g.globalCompositeOperation = 'source-over';
        }
      });
    }
    function largarGramado() {
      if (gramado && texJogo) { if (ESTADIO.children.includes(gramado)) { if (gramado.material.map === texNova) gramado.material.map = texJogo; } else texJogo.dispose(); }   // o campo saiu de cena: a textura dele vai junto
      if (texNova) texNova.dispose(); gramado = texJogo = texNova = null; chaveG = '';
    }
    function cuidarDoGramado() {
      if (A.lugar !== 'campo') return;
      if (!gramado || !ESTADIO.children.includes(gramado)) {               // (o jogo esvazia o estádio sem mexer no .parent: só a lista de filhos diz a verdade)
        largarGramado(); gramado = ESTADIO.children.find((o) => o.name === 'gramado') || null; if (!gramado) return;
        texJogo = gramado.material.map;
      }
      const chave = A.horario + '|' + A.clima + '|' + (nivel === 2 && A.clima === 'chuva' ? 1 : 0);
      if (chave === chaveG || !texJogo || !texJogo.image) return; chaveG = chave;
      const t = new T3.CanvasTexture(pintarGramado(texJogo.image, gramado.geometry.parameters, nivel === 2));
      t.minFilter = T3.LinearMipmapLinearFilter; t.magFilter = T3.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      if (texNova) texNova.dispose(); texNova = t; gramado.material.map = t;
    }

    // ------------------------------------------------------------------ os refletores do estádio: halo e feixe
    let refletores = null, lampDe = null;
    const haloMat = new T3.SpriteMaterial({ map: texDe(tela(128, 128, (g) => {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.12, 'rgba(255,248,220,0.75)'); gr.addColorStop(0.45, 'rgba(255,240,200,0.14)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,250,230,0.22)'; g.fillRect(4, 63, 120, 2);
    })), blending: T3.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
    const feixeU = { uK: { value: 0.1 } };
    const feixeMat = new T3.ShaderMaterial({ uniforms: feixeU, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide,
      vertexShader: 'varying float vY; varying float vB; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vB = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz))); vY = uv.y; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uK; varying float vY; varying float vB; void main() { gl_FragColor = vec4(vec3(0.81, 0.88, 1.0) * uK * vB * vB * vY * vY, 1.0); }' });
    function cuidarDosRefletores() {
      if (A.lugar !== 'campo') { if (refletores) refletores.visible = false; return; }
      const mat = lampadasMat;
      if (mat !== lampDe) {
        lampDe = mat;
        if (refletores) { grupo.remove(refletores); refletores.children.forEach((o) => { if (o.isMesh) o.geometry.dispose(); }); refletores = null; }
        let m = null; if (mat) ESTADIO.traverse((o) => { if (o.isMesh && o.material === mat) m = o; });
        if (m) {
          refletores = new T3.Group(); grupo.add(refletores); m.updateWorldMatrix(true, false);
          const p = m.geometry.attributes.position, v = new T3.Vector3(), cel = new Map();
          for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (v.y < 4.5 || Math.abs(v.x) > HALF_L + 60 || Math.abs(v.z) > HALF_W + 60) continue; const k = Math.round(v.x / 9) + ',' + Math.round(v.z / 9); let c = cel.get(k); if (!c) cel.set(k, c = { s: new T3.Vector3(), n: 0 }); c.s.add(v); c.n++; }
          const pos = [...cel.values()].map((c) => c.s.divideScalar(c.n)), passo = Math.max(1, Math.ceil(pos.length / 14));
          for (let i = 0; i < pos.length; i += passo) {
            const q = pos[i], s = new T3.Sprite(haloMat), t = clamp(q.y * 0.9, 6, 19); s.position.copy(q); s.scale.set(t, t, 1); refletores.add(s);
            const dir = new T3.Vector3(q.x * 0.42, 0, q.z * 0.3).sub(q), len = dir.length() * 0.92, geo = new T3.CylinderGeometry(0.7, len * 0.16, len, 14, 1, true); geo.translate(0, -len / 2, 0);
            const cone = new T3.Mesh(geo, feixeMat); cone.position.copy(q); cone.quaternion.setFromUnitVectors(new T3.Vector3(0, -1, 0), dir.normalize()); refletores.add(cone);
          }
        }
      }
      if (!refletores) return;
      const L = LUZ[A.horario], f = A.clima === 'chuva' ? 1.35 : 1;
      refletores.visible = L.halo > 0; haloMat.opacity = Math.min(1, L.halo * f); feixeU.uK.value = 0.22 * L.feixe * f;
    }

    // ------------------------------------------------------------------ a sombra comprida dos bonecos (uma malha instanciada para todos)
    const MAXS = 220, somMat = new T3.MeshBasicMaterial({ map: texDe(tela(128, 64, (g) => {
      for (let x = 0; x < 128; x++) {
        const u = x / 127, meia = 14 + u * 12, a = Math.pow(1 - u, 1.1) * 0.95, gr = g.createLinearGradient(0, 32 - meia, 0, 32 + meia);
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.35, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(0.65, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x, 0, 1, 64);
      }
    })), transparent: true, depthWrite: false, opacity: 0.25, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const somGeo = new T3.PlaneGeometry(1, 1); somGeo.rotateX(-Math.PI / 2); somGeo.translate(0.5, 0, 0);
    const sombras = new T3.InstancedMesh(somGeo, somMat, MAXS); sombras.frustumCulled = false; sombras.count = 0; sombras.userData.gfx = true; grupo.add(sombras);
    const M4 = new T3.Matrix4(), QT = new T3.Quaternion(), VP = new T3.Vector3(), VS = new T3.Vector3(), EY = new T3.Vector3(0, 1, 0);
    let nS = 0;
    function umaSombra(px, y, pz, dx, dz, len, larg) {
      if (nS >= MAXS) return;
      QT.setFromAxisAngle(EY, Math.atan2(-dz, dx)); M4.compose(VP.set(px, y + 0.028 + nS * 0.00002, pz), QT, VS.set(len, 1, larg)); sombras.setMatrixAt(nS++, M4);
    }
    function sombrasCompridas() {
      nS = 0; let op = 0, len = 0, sol = false, postes = null, cantos = null, ox = 0, oz = 0;
      if (A.lugar === 'campo') {
        if (A.horario === 'noite') { cantos = true; op = nivel === 2 ? 0.18 : 0.40; len = 1.9; } else if (nivel === 1) { sol = true; op = A.horario === 'tarde' ? 0.55 : 0.34; len = A.horario === 'tarde' ? 4.2 : 1.2; }
        if (A.clima !== 'seco') op *= 0.65;
      } else if (A.lugar === 'rua') {
        const c = cidade(); if (A.noite > 0.55 && c && c.lampadas) { postes = c.lampadas; ox = c.ox; oz = c.oz; op = 0.42 * A.noite; len = 2.2; } else if (nivel === 1) { sol = true; len = clamp(1.5 * Math.hypot(dirSol.x, dirSol.z) / dirSol.y, 0.8, 3.2); op = 0.5 * (1 - A.nuv * 0.75) * (1 - A.noite); }
      } else if (nivel === 1 && A.lugar === 'dentro') { sol = true; op = 0.36; len = 1; }
      sombras.visible = op > 0.02;
      if (sombras.visible) {
        somMat.opacity = op; const h = Math.hypot(dirSol.x, dirSol.z) || 1, sx = -dirSol.x / h, sz = -dirSol.z / h, HL = HALF_L + 10, HW = HALF_W + 10, e = camera.position;
        for (const B of ATLETAS) {
          const r = B.raiz; if (!r.visible || !r.parent || (A.lugar === 'campo' && B.sombra && !B.sombra.visible)) continue;   // (na cidade a rodinha de sombra é outra malha: a do boneco fica sempre desligada)
          const m = r.matrixWorld.elements, px = m[12], pz = m[14], y = m[13]; if ((px - e.x) * (px - e.x) + (pz - e.z) * (pz - e.z) > 6400 || !naCenaVisivel(r)) continue;
          const esc = Math.hypot(m[4], m[5], m[6]), noChao = A.lugar === 'campo' ? 0 : y + 0.055, alt = A.lugar === 'campo' ? Math.max(0, y) : 0, enc = Math.max(0.5, 1 - alt * 0.3) * esc;
          if (sol) umaSombra(px + sx * alt * 0.6, noChao, pz + sz * alt * 0.6, sx, sz, len * enc, 0.85 * enc);
          else if (cantos) for (let i = 0; i < 4; i++) { let dx = px - (i & 1 ? HL : -HL), dz = pz - (i & 2 ? HW : -HW); const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; umaSombra(px + dx * alt * 0.6, 0, pz + dz * alt * 0.6, dx, dz, len * enc, 0.8 * enc); }
          else if (postes) {                                               // o poste mais perto; longe da luz dele a sombra vai afinando até sumir
            let b = null, bd = 1e9; for (const l of postes) { const d = Math.hypot(px - ox - l.px, pz - oz - l.pz) / (l.r * 1.35); if (d < bd) { bd = d; b = l; } }
            if (b && bd < 1) { let dx = px - ox - b.x, dz = pz - oz - b.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; umaSombra(px, noChao, pz, dx, dz, clamp(d * 0.5, 0.6, len) * enc, 0.8 * enc * clamp((1 - bd) * 3, 0, 1)); }
          }
        }
      }
      sombras.count = nS; sombras.visible = nS > 0; if (nS) sombras.instanceMatrix.needsUpdate = true;
    }

    // ------------------------------------------------------------------ (8.1.11) AS TEXTURAS: quem ganha o quê (os defines de cada material)
    //   vestidos: os materiais mexidos (saem da lista quando o jogo descarta o material); aguas: as malhas que são só água; comAgua: as malhas
    //   visíveis agora que têm água (para o reflexo).
    // o filtro das texturas: no Bonito, o mais barato; no O melhor, o que deixa o chão nítido de raspão
    function filtrar() { for (const t of [tDet, tObra, tAgua]) if (t) { t.anisotropy = nivel === 2 ? Math.min(4, R.capabilities.getMaxAnisotropy()) : 1; t.minFilter = nivel === 2 ? T3.LinearMipmapLinearFilter : T3.LinearMipmapNearestFilter; t.needsUpdate = true; } }
    const temTex = !!R.capabilities.isWebGL2, vestidos = new Map(), aguas = new Map(), comAgua = []; let tTex = 0, geoAnt = -1;   // geoAnt: chegou coisa nova na cena (outro lugar): os materiais entram já, sem esperar a próxima volta
    function vestir(m, defs) {
      const chave = Object.keys(defs).map((k) => k + defs[k]).join() + nivel, v = vestidos.get(m); if (v && v.chave === chave) return;
      const antes = v ? v.antes : m.defines; if (!v) { const fora = () => { vestidos.delete(m); m.removeEventListener('dispose', fora); }; m.addEventListener('dispose', fora); }
      vestidos.set(m, { antes, chave }); m.defines = Object.assign({}, antes, defs); if (nivel === 2) m.defines.GFX_ALTO = 1; m.needsUpdate = true;
    }
    function tomarAgua(o, u) {                                             // uma malha de água: a fundura no lugar do desenho antigo, e as camadas antigas de ondinha escondidas
      const m = o.material, G = { map: m.map, tex: null, some: [], soGfx: !!u.soGfx }; aguas.set(o, G);
      if (u.em) {
        const W = 256, H = 128, d = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = u.em((x + 0.5) / W, (y + 0.5) / H), i = (y * W + x) * 4; d[i] = clamp(q[0], 0, 1) * 255; d[i + 1] = clamp(q[1] / 6, 0, 1) * 255; d[i + 3] = 255; }
        G.tex = new T3.DataTexture(d, W, H, T3.RGBAFormat); G.tex.magFilter = G.tex.minFilter = T3.LinearFilter; G.tex.needsUpdate = true; m.map = G.tex;
      }
      for (const q of u.some || []) if (q.visible) { q.visible = false; G.some.push(q); }
      if (u.soGfx) o.visible = true;
      const fora = () => { o.geometry.removeEventListener('dispose', fora); if (G.tex) G.tex.dispose(); aguas.delete(o); }; o.geometry.addEventListener('dispose', fora);
      vestir(m, Object.assign({ GFX_AGUA: 1 }, u.em ? { GFX_LAGO: 1 } : null, u.tipo === 'piscina' ? { GFX_PISCINA: 1 } : null));
    }
    // os ramos de folhas em volta das copas: uma malha filha por malha de árvore, montada uma vez (2 triângulos por ramo, 1 desenho por malha).
    //   No Bonito só nas árvores perto de onde se anda (as soltas); no O melhor em todas.
    const ramos = new Map(); let matRamo = null, matRamoS = null;        // matRamoS (8.8.5): o das árvores da serra, que muda de cor com a distância junto com elas (FOG_SERRA, entorno.js)
    function porRamos(o) {
      if (ramos.has(o)) return; const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, I = g.index; if (!P || !N || !C || o.isInstancedMesh) { o.userData.semRamo = true; return; } ramos.set(o, null);
      const n = I ? I.count : P.count, em = (i) => (I ? I.getX(i) : i); let folhas = 0; for (let t = 0; t + 2 < n; t += 3) { const i = em(t), l = N.getX(i) ** 2 + N.getY(i) ** 2 + N.getZ(i) ** 2; if (l > 3 && l < 5) folhas++; }
      if (!folhas || (nivel === 1 && folhas > 400)) { if (folhas) ramos.delete(o); else { ramos.delete(o); o.userData.semRamo = true; } return; }   // (8.8.4) quem não é árvore sai do mapa: antes ficava nele para sempre e segurava na memória o lugar inteiro (parede, móveis e gente) de cada visita
      let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, p = [], nn = [], cc = [], uv = [], longe = folhas > 400, A1 = new T3.Vector3(), B1 = new T3.Vector3(), C1 = new T3.Vector3(), no = new T3.Vector3(), e1 = new T3.Vector3(), e2 = new T3.Vector3(), pt = new T3.Vector3();
      for (let t = 0; t + 2 < n; t += 3) {
        const i = em(t), j = em(t + 1), k = em(t + 2); no.fromBufferAttribute(N, i); const l = no.lengthSq(); if (l < 3 || l > 5) continue;
        const cr = C.getX(i), cg = C.getY(i), cb = C.getZ(i); if ((cr > cg * 1.12 && cr < 0.6) || (cr > 0.85 && cg > 0.85 && cb > 0.85)) continue;   // tronco e neve ficam de fora
        no.normalize(); if (no.y < -0.5) continue;
        A1.fromBufferAttribute(P, i); B1.fromBufferAttribute(P, j).sub(A1); C1.fromBufferAttribute(P, k).sub(A1);
        const area = e1.crossVectors(B1, C1).length() / 2, tam = Math.max(B1.length(), C1.length()) * 0.30, q = area / (tam * tam) * (longe ? 0.55 : 1.15), quantos = Math.min(10, Math.floor(q) + (r() < q % 1 ? 1 : 0));
        for (let z = 0; z < quantos; z++) {
          let a = r(), b = r(); if (a + b > 1) { a = 1 - a; b = 1 - b; } pt.copy(A1).addScaledVector(B1, a).addScaledVector(C1, b).addScaledVector(no, tam * (0.02 + r() * 0.16));
          e1.set(no.x + (r() - 0.5) * 1.5, no.y + (r() - 0.5) * 1.5, no.z + (r() - 0.5) * 1.5).normalize(); e2.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(e1).normalize(); e1.cross(e2).normalize();
          const h = tam * (0.75 + r() * 0.5), v = 0.95 + r() * 0.5, am = r() * 0.12, x = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
          for (const [sx, sy] of x) { p.push(pt.x + (e1.x * sx + e2.x * sy) * h, pt.y + (e1.y * sx + e2.y * sy) * h, pt.z + (e1.z * sx + e2.z * sy) * h); nn.push(no.x * 0.55, no.y * 0.55 + 0.7, no.z * 0.55); cc.push(Math.min(1, cr * v * 1.12 + am * cg), Math.min(1, cg * v * 1.12), cb * v); uv.push(sx * 0.5 + 0.5, sy * 0.5 + 0.5); }
        }
      }
      if (!p.length) return;
      if (!matRamo) { matRamo = new T3.MeshLambertMaterial({ map: tRamo, vertexColors: true, alphaTest: 0.45, side: T3.DoubleSide }); matRamo.defines = { GFX_RAMO: 1 }; }
      const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new T3.Float32BufferAttribute(nn, 3)); G.setAttribute('color', new T3.Float32BufferAttribute(cc, 3)); G.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
      const serra = !!(o.material.defines && o.material.defines.FOG_SERRA); if (serra && !matRamoS) { matRamoS = matRamo.clone(); matRamoS.defines = { GFX_RAMO: 1, FOG_SERRA: 1 }; }
      const m = new T3.Mesh(G, serra ? matRamoS : matRamo); m.userData.gfx = true; m.userData.boneco = true; o.add(m); m.updateMatrixWorld(true); ramos.set(o, m);   // (boneco: o BordaAssento não mede estes)
      const fora = () => { g.removeEventListener('dispose', fora); G.dispose(); ramos.delete(o); }; g.addEventListener('dispose', fora);
    }
    function despir() {                                                    // de volta ao Padrão
      for (const [o, m] of ramos) if (m) { o.remove(m); m.geometry.dispose(); } ramos.clear();
      for (const [m, v] of vestidos) { m.defines = v.antes; m.needsUpdate = true; }
      vestidos.clear(); comAgua.length = 0;
      for (const [o, G] of aguas) { o.material.map = G.map; o.material.needsUpdate = true; if (G.tex) G.tex.dispose(); for (const q of G.some) q.visible = true; if (G.soGfx) o.visible = false; }
      aguas.clear();
    }
    const temCor = (m) => !!(m && m.isMeshLambertMaterial && m.vertexColors && !m.map && !m.flatShading && !(m.userData && m.userData.partes) && !m.isBola && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile'));   // só cores nos cantos: quem ganha os materiais
    const uvm = (v) => 'vec2(' + v[0].toFixed(6) + ',' + v[1].toFixed(6) + ')';
    function texturizar() {
      if (!temTex) return; comAgua.length = 0;
      const um = (o, m) => {
        if (!m || !m.isMeshLambertMaterial || vestidos.has(m) && vestidos.get(m).nivel === nivel) return;
        const u = m.userData || {};
        if (u.gfxChao) vestir(m, Array.isArray(u.gfxChao) && m.map ? Object.assign({ GFX_CHAO: 1, GFX_JIT: uvm(u.gfxChao) }, u.gfxBorda ? { GFX_BORDA: u.gfxBorda.toFixed(1) } : null) : { GFX_CHAO: 1 });   // (8.18.0) gfxBorda: quantos pedaços a imagem tem de cima a baixo. Perto da beirada o desalinho da grama volta a zero: antes ele buscava a cor do outro pedaço e riscava o mapa de ponta a ponta
        else if (o.name === 'gramado') vestir(m, { GFX_CHAO: 1, GFX_CAMPO: 1 });   // (o campo já tem os fiapos pintados: aqui só os fios de perto e o vento; as faixas do corte e as linhas ficam limpas)
        else if (u.gfxMat) vestir(m, { GFX_MAT: u.gfxMat | 0 });           // (8.1.15) um material com imagem que diz do que é feito (os pisos)
        else if (temCor(m)) vestir(m, { GFX_TEX: 1 });
        else if (m.transparent && !m.map && !m.alphaMap && m.opacity > 0.08 && m.opacity < 0.72 && m.emissive && m.emissive.getHex() === 0 && !u.partes && !m.flatShading && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) vestir(m, { GFX_MAT: 8 });   // (8.1.15) transparente e liso: é vidro
        else return;
        if (vestidos.has(m)) vestidos.get(m).nivel = nivel;
      };
      // (8.4.2, defeito do Herick: "nas golas está com essa textura de vidro") gente: a gola amarela da jaqueta era reconhecida como DOURADO, a azul-clara
      //   como VIDRO. Tudo que está preso no corpo de um boneco é roupa; só o que está na mão (abaixo do cotovelo) continua sendo reconhecido
      const anda = (o, gente) => {
        const u = o.userData; if (u && u.gfx) return; if (u && u.atleta) gente = u.atleta; else if (gente && (o === gente.bracoE.cotovelo || o === gente.bracoD.cotovelo)) gente = null;
        if (o.isMesh && o.visible && !u.agua && !VISTAS.has(o.geometry) && (Array.isArray(o.material) ? o.material.some(temCor) : temCor(o.material))) { try { classificar(o, !aoArLivre(), !!gente); } catch (e) { VISTAS.add(o.geometry); console.warn('[Gráficos] material:', e); } }   // (8.1.15)
        if (u && u.agua && o.isMesh && !aguas.has(o)) tomarAgua(o, u.agua);
        if (!o.visible) return;
        if (o.isMesh) {
          if (u.agua) { if (u.agua.tipo !== 'rio') comAgua.push(o); } else { if (u.aguaY != null) comAgua.push(o); if (!ramos.has(o) && !u.semRamo && o.material && o.material.vertexColors && !o.material.map && o.material.isMeshLambertMaterial) porRamos(o); if (Array.isArray(o.material)) for (const m of o.material) um(o, m); else um(o, o.material); }
        }
        for (const f of o.children) anda(f, gente);
      };
      anda(scene, null);
    }
    // a hora, o vento, o sol e o céu que as texturas usam neste quadro
    const t0Tex = performance.now();
    // (8.1.15) está ao ar livre? As salas de verdade usam a neblina de 260 m ou de 400 m com um fundo escuro; as férias, a marina e as cenas de rua
    //   ficam com outra neblina ou com o céu claro atrás. Disso dependem o chão (grama e terra ou piso) e o que as coisas lisas refletem.
    function aoArLivre() {
      if (A.lugar === 'campo' || A.lugar === 'rua' || A.lugar === 'mapa') return true; if (A.lugar !== 'dentro') return false;
      const b = G0.bg && G0.bg.isColor ? G0.bc : null, f = scene.fog ? scene.fog.far : 0; return (f > 90 && f !== 260 && f !== 400) || (!!b && b.r * 0.3 + b.g * 0.59 + b.b * 0.11 > 0.3);
    }
    function climaDasTexturas() {
      UT[0] = ((performance.now() - t0Tex) / 1000) % 3600; UT[1] = A.lugar === 'mapa' ? 3.4 : 1; UT[2] = A.molhado;
      const aberto = aoArLivre(); UT[3] = aberto ? 1 : 0;   // (as férias rodam como um interior, mas são ao ar livre: a neblina longe diz isso)
      const e = camera.matrixWorld.elements; camera.updateMatrixWorld(); UV_[0] = e[12]; UV_[1] = e[13]; UV_[2] = e[14];
      US[0] = dirSol.x; US[1] = dirSol.y; US[2] = dirSol.z; US[3] = (A.lugar === 'dentro' && !aberto ? 0.25 : 1) * (1 - 0.75 * A.nuv);
      const f = Math.min(1.1, sun.intensity); UL[0] = sun.color.r * f; UL[1] = sun.color.g * f; UL[2] = sun.color.b * f; UL[3] = A.noite;
      if (ceu.visible) { cT.copy(ceuU.uHor.value); cU.copy(ceuU.uAlto.value); }
      else { if (scene.background && scene.background.isColor && aberto) cT.copy(scene.fog ? scene.fog.color : scene.background); else cT.copy(luzCeu.color).multiplyScalar(0.55 + 0.35 * (1 - A.noite)); cU.copy(cT); cU.r *= 0.42; cU.g *= 0.68; cU.b *= 0.98; }
      UH[3] = A.barato; UZ[3] = aberto ? 0 : 1;                            // (8.1.15) o quanto o lugar é simples (parede áspera) e se é dentro de casa (o que as coisas lisas refletem)
      UH[0] = cT.r; UH[1] = cT.g; UH[2] = cT.b; UZ[0] = cU.r; UZ[1] = cU.g; UZ[2] = cU.b;
    }
    // a árvore que fica transparente na frente da câmera (oclusor, cidade.js) esconde os ramos junto
    function cuidarDosRamos() { for (const [o, m] of ramos) if (m) m.visible = !(o.material && o.material.transparent); }
    // há água na tela? devolve a altura dela (null = não). A maquete da cidade fica só com o céu refletido
    const FR = new T3.Frustum(), M4F = new T3.Matrix4(), ESF = new T3.Sphere();
    function aguaNaTela() {
      if (A.lugar === 'mapa' || !comAgua.length) return null; let melhor = null, md = 1e9;
      M4F.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); FR.setFromProjectionMatrix(M4F);
      for (const o of comAgua) {
        if (!o.visible || !o.parent) continue; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); ESF.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (!FR.intersectsSphere(ESF)) continue;
        const e = camera.matrixWorld.elements, d = Math.hypot(ESF.center.x - e[12], ESF.center.y - e[13], ESF.center.z - e[14]) - ESF.radius, y = o.matrixWorld.elements[13] + (o.userData.aguaY || 0);
        if (d < 80 && d < md && e[13] > y + 0.05) { md = d; melhor = y; }
      }
      return melhor;
    }

    // ------------------------------------------------------------------ O MELHOR: a sombra de verdade
    const redes = [];
    let vistos = new WeakSet(); const PARTES_D = new WeakMap(); let tMarca = 0;
    const matBoneco = new WeakSet();
    function marcar() {                                                    // quem faz e quem recebe sombra (o que entra na cena é marcado em até 1/4 de segundo)
      for (const B of ATLETAS) { const m = B.fundido ? B.fundido.material : B.troncoInteiro && B.troncoInteiro.material; if (m && m.isMeshLambertMaterial && !matBoneco.has(m)) { matBoneco.add(m); m.defines = Object.assign({}, m.defines, { GFX_BONECO: 1 }); m.needsUpdate = true; } }
      const anda = (o, est) => {
        if (!o.visible || (o.userData && o.userData.gfx)) return;
        if (o.isMesh && !vistos.has(o)) {
          vistos.add(o); const m = Array.isArray(o.material) ? o.material[0] : o.material;
          if (est && m && m.transparent && m.map && m.map.minFilter === T3.NearestFilter && m.map.image && m.map.image.width <= 64) {   // a rede do gol: com mais linhas na tela, o fio não pode virar listra de longe
            const x = m.map; redes.push(x); x.generateMipmaps = true; x.minFilter = T3.LinearMipmapLinearFilter; x.anisotropy = 4; x.needsUpdate = true;
          }
          if (m && m.isMeshLambertMaterial) {
            const partes = m.userData && m.userData.partes, proprio = !partes && Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
            o.receiveShadow = !proprio;
            let faz = !proprio && !(m.alphaTest > 0) && (!m.transparent || m.opacity > 0.98) && m.colorWrite !== false;
            if (faz && est) { const g = o.geometry; if (o.isInstancedMesh) faz = false; else { if (!g.boundingSphere) g.computeBoundingSphere(); faz = g.boundingSphere.radius < 7; } }   // no estádio, a arquibancada não escurece o campo
            o.castShadow = faz;
            if ((A.lugar === 'dentro' || A.lugar === 'outro') && !est && !partes) (Array.isArray(o.material) ? o.material : [o.material]).forEach((q) => { q.shadowSide = T3.FrontSide; });   // a parede da frente da sala só existe pelo lado de dentro (não aparece na tela): também não faz sombra
            if (partes) {                                                  // o boneco fundido: a sombra usa a mesma conta das peças
              let d = PARTES_D.get(partes);
              if (!d) { const n = partes.value.length; d = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking }); PARTES_D.set(partes, d);
                d.onBeforeCompile = (sh) => { sh.uniforms.partes = partes; sh.vertexShader = 'attribute float parte;\nuniform mat4 partes[' + n + '];\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed = (partes[int(parte + 0.5)] * vec4(transformed, 1.0)).xyz;'); };
                d.customProgramCacheKey = () => 'atletaFundidoSombra' + n; }
              o.customDepthMaterial = d;
            }
          }
        }
        for (const f of o.children) anda(f, est || o === ESTADIO);
      };
      anda(scene, false);
    }
    let ext = 0; const VD = new T3.Vector3();
    function mirarSombra() {
      camera.updateMatrixWorld(); camera.getWorldDirection(VD);
      const e = VP.setFromMatrixPosition(camera.matrixWorld);
      const d = clamp(VD.y < -0.02 ? e.y / -VD.y : 40, 3, A.lugar === 'dentro' || A.lugar === 'outro' ? 16 : 42), quer = d * (A.lugar === 'dentro' || A.lugar === 'outro' ? 1.15 : 1.05);
      const D = [7, 11, 16, 24, 34, 46]; let alvo = D.find((v) => v >= quer) || 46; if (alvo < ext && quer > ext * 0.6) alvo = ext;   // degraus com folga: a sombra não fica tremendo quando a câmera anda
      const c = sun.shadow.camera;
      if (alvo !== ext) { ext = alvo; c.left = -ext; c.right = ext; c.top = ext; c.bottom = -ext; c.near = 1; c.far = 260; c.updateProjectionMatrix(); sun.shadow.normalBias = 0.012 + ext * 0.0007; sun.shadow.bias = -0.0003 - ext * 0.000006; }
      const passo = ext * 2 / 2048 * 8, fx = Math.round((e.x + VD.x * d) / passo) * passo, fz = Math.round((e.z + VD.z * d) / passo) * passo;
      sun.target.position.set(fx, 0, fz); sun.target.updateMatrixWorld(); sun.position.set(fx + dirSol.x * 120, dirSol.y * 120, fz + dirSol.z * 120);
      UD[0] = A.lugar === 'dentro' || A.lugar === 'outro' ? 2.25 : 1e6;
      for (const B of ATLETAS) if (B.fundido && B.raiz.visible && B.raiz.parent) B.fundido.onBeforeRender();   // quem está fora do quadro também faz sombra na pose certa
    }
    function sombraReal(on) {
      R.shadowMap.enabled = on; R.shadowMap.type = T3.PCFSoftShadowMap; sun.castShadow = on;
      if (!on) { for (const x of redes) { x.generateMipmaps = false; x.minFilter = T3.NearestFilter; x.anisotropy = 1; x.needsUpdate = true; } redes.length = 0; vistos = new WeakSet(); }
      if (on) { sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.5; ext = 0; tMarca = 0; } else if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }

    // ---- o chão molhado: a cena vista de baixo, numa imagem menor (só quando chove, no campo e na rua)
    const camRefl = new T3.PerspectiveCamera(), corClear = new T3.Color(), PL = { n: new T3.Vector3(), c: 0 };
    function refletir(w, h, yA) {                                          // (8.1.11) yA: a altura do espelho (0 = o chão molhado; a da água quando ela está na tela)
      const W = Math.max(2, w >> 1), H = Math.max(2, h >> 1); if (rtRefl.width !== W || rtRefl.height !== H) rtRefl.setSize(W, H);
      const e = VP.setFromMatrixPosition(camera.matrixWorld); if (e.y < yA + 0.1) { UA[0] = 0; UV_[3] = 0; return; }
      camera.getWorldDirection(VD);
      camRefl.fov = camera.fov; camRefl.aspect = camera.aspect; camRefl.near = camera.near; camRefl.far = Math.min(camera.far, 75); camRefl.updateProjectionMatrix();
      const yR = 2 * yA - e.y; camRefl.position.set(e.x, yR, e.z); camRefl.up.set(0, 1, 0); camRefl.lookAt(e.x + VD.x * 10, yR - VD.y * 10, e.z + VD.z * 10); camRefl.layers.mask = camera.layers.mask;
      const P = CLIP_COB.find((q) => q.constant > 1e5);                    // um dos planos de corte do jogo (livre fora das cobranças): o que está abaixo do chão não entra no reflexo
      if (P) { PL.n.copy(P.normal); PL.c = P.constant; P.normal.set(0, 1, 0); P.constant = -0.06 - yA; }
      const fundo = scene.background, auto = R.shadowMap.autoUpdate, alfa = R.getClearAlpha(), ga = grupo.visible, molh = UA[0]; R.getClearColor(corClear);
      const pingos = particulas.malhas ? particulas.malhas().filter((o) => o && o.visible) : []; for (const o of pingos) o.visible = false;
      scene.background = null; R.shadowMap.autoUpdate = false; R.setClearColor(0x000000, 0); grupo.visible = false; UA[0] = 0; TR.texture = tDet || TR.texture;   // (8.1.11) a imagem do reflexo não pode estar em uso enquanto é desenhada
      try { R.setRenderTarget(rtRefl); R.clear(); R.render(scene, camRefl); } finally {
        R.setRenderTarget(null); TR.texture = rtRefl.texture; scene.background = fundo; R.shadowMap.autoUpdate = auto; R.setClearColor(corClear, alfa); grupo.visible = ga; UA[0] = molh;
        for (const o of pingos) o.visible = true; if (P) { P.normal.copy(PL.n); P.constant = PL.c; }
      }
    }

    // ---- o brilho e a cor final
    const quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)); quad.frustumCulled = false; const cenaQ = new T3.Scene(); cenaQ.add(quad); const camQ = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const pass = (uniforms, fs) => new T3.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 vUv; uniform sampler2D t; ' + fs, depthTest: false, depthWrite: false });
    const mClaro = pass({ t: { value: null }, lim: { value: 0.8 }, px: { value: new T3.Vector2() } },
      'uniform float lim; uniform vec2 px; void main() { vec3 c = (texture2D(t, vUv - px).rgb + texture2D(t, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(t, vUv + px).rgb) * 0.25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(lim, lim + 0.18, l), 1.0); }');
    const mBorra = pass({ t: { value: null }, d: { value: new T3.Vector2() } },
      'uniform vec2 d; void main() { vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * 0.0702; gl_FragColor = vec4(c, 1.0); }');
    const mFinal = pass({ t: { value: null }, b1: { value: null }, b2: { value: null }, bloom: { value: 0.5 }, sat: { value: 1 }, con: { value: 1 }, som: { value: new T3.Vector3(1, 1, 1) }, luz: { value: new T3.Vector3(1, 1, 1) }, vin: { value: 0.3 } },
      'uniform sampler2D b1; uniform sampler2D b2; uniform float bloom; uniform float sat; uniform float con; uniform vec3 som; uniform vec3 luz; uniform float vin;\n' +
      'void main() { vec3 c = texture2D(t, vUv).rgb; vec3 b = texture2D(b1, vUv).rgb * 0.65 + texture2D(b2, vUv).rgb * 0.9; c += b * bloom * (1.0 - c * 0.6);\n' +
      '  float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat); c *= mix(som, luz, smoothstep(0.1, 0.75, l));\n' +
      '  c = (c - 0.45) * con + 0.45; vec2 q = vUv - 0.5; c *= 1.0 - vin * smoothstep(0.22, 0.75, dot(q, q) * 2.0); gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }');
    let rtCena = null, rts = [], tamAtual = ''; const tam = new T3.Vector2();
    function soltarAlvos() { if (rtCena) rtCena.dispose(); rts.forEach((r) => r.dispose()); rtCena = null; rts = []; tamAtual = ''; }
    function alvos(w, h) {
      const chave = w + 'x' + h; if (chave === tamAtual) return; soltarAlvos(); tamAtual = chave;
      if (R.capabilities.isWebGL2) { rtCena = new T3.WebGLMultisampleRenderTarget(w, h, { stencilBuffer: true }); rtCena.samples = 4; } else rtCena = new T3.WebGLRenderTarget(w, h, { stencilBuffer: true });   // (8.1.11) stencilBuffer: é ele que faz a profundidade ter 24 bits em vez de 16 (com 16, o que está rente ao chão ou à água sumia de longe: as vitórias-régias do lago)
      const a = (d) => new T3.WebGLRenderTarget(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d)), { depthBuffer: false }); rts = [a(4), a(4), a(8), a(8)];
    }
    const passar = (m, rt) => { quad.material = m; R.setRenderTarget(rt); R.render(cenaQ, camQ); };
    function borrar(src, a, b, div, w, h) {
      mBorra.uniforms.t.value = src.texture; mBorra.uniforms.d.value.set(div / w, 0); passar(mBorra, a);
      mBorra.uniforms.t.value = a.texture; mBorra.uniforms.d.value.set(0, div / h); passar(mBorra, b);
    }
    const cor = new Array(11);
    function corDoLugar() {
      const fora = A.lugar === 'campo' || A.lugar === 'rua' || A.lugar === 'mapa';
      for (let i = 0; i < 11; i++) cor[i] = fora ? mix(mix(COR.dia[i], COR.tarde[i], A.tarde), COR.noite[i], A.noite) : COR.dentro[i];
      if (A.lugar === 'rua' || A.lugar === 'mapa') { cor[1] = mix(cor[1], 1.02, A.noite); cor[10] = mix(cor[10], 0.2, A.noite); }   // a rua de noite já é escura: sem escurecer mais
      return cor;
    }

    // ------------------------------------------------------------------ o Bonito fecha o quadro com a cor final (8.8.6: dentro do desenho, ver GLSL_COR)
    function corFinal() { UG[1] = Math.round(corDoLugar()[10] * 25) / 25; }
    function naTela(fn, forca) {                                                  // liga a cor final só enquanto fn desenha na tela (retrato, vitrine e reflexo ficam sem)
      R.getDrawingBufferSize(tam); UG[2] = 1 / tam.x; UG[3] = 1 / tam.y; UG[0] = forca; try { fn(); } finally { UG[0] = 0; }
    }
    // (8.12.1, o Herick notou que o Bonito ficou mais lento na cidadezinha) OS CANTOS ESCUROS NUMA PEÇA SÓ. Desde a 8.8.6 a conta dos cantos ia no fim de cada material: o mesmo ponto da
    //   tela é pintado 2 ou 3 vezes (chão, casa, árvore) e pagava a conta em todas. Na cidadezinha, onde só existem os cantos (A.cores falso), agora é um anel por cima do quadro pronto,
    //   uma vez por ponto e sem tocar no meio da tela; o escuro já vem pronto nos vértices. A cor é a mesma. Na partida e nos lugares da cidade grande continua no material (lá o ganho foi o filtro da página).
    const uVin = { value: 0 }; const vin = (() => {
      const g = new T3.BufferGeometry(), p = [], a = [], ix = [], N = 48, RR = [[0.52, 0], [1, 1], [2.4, 1]]; for (let i = 0; i <= N; i++) { const t = i / N * 6.283185; for (const [r, e] of RR) { p.push((0.5 + Math.cos(t) * r / 1.41421) * 2 - 1, (0.54 + Math.sin(t) * r / 1.30946) * 2 - 1, 0); a.push(e); } }
      for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const q = i * 3 + k; ix.push(q, q + 1, q + 4, q, q + 4, q + 3); } g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('esc', new T3.Float32BufferAttribute(a, 1)); g.setIndex(ix);
      const m = new T3.Mesh(g, new T3.ShaderMaterial({ uniforms: { v: uVin }, transparent: true, depthTest: false, depthWrite: false, fog: false, side: T3.DoubleSide, vertexShader: 'attribute float esc; varying float vE; void main() { vE = esc; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform float v; varying float vE; void main() { gl_FragColor = vec4(0.0, 0.0157, 0.0627, vE * v); }' }));
      m.frustumCulled = false; m.renderOrder = 1e6; m.userData.gfx = m.userData.boneco = true; m.visible = false; grupo.add(m); return m;
    })();
    // materiais que já existiam antes da emenda (o jogador saiu do Padrão no meio do jogo): cada um é refeito uma vez, quando aparece
    const refeitos = new WeakSet(); let tRef = 0;
    function refazerAntigos() {
      if (!tarde || --tRef > 0) return; tRef = 20; const um = (m) => { if (m && !refeitos.has(m)) { refeitos.add(m); if (!m.isShaderMaterial) m.needsUpdate = true; } };
      scene.traverseVisible((o) => { const m = o.material; if (Array.isArray(m)) m.forEach(um); else um(m); });
    }

    // ------------------------------------------------------------------ O melhor engasgando: volta para o Bonito (uma vez por sessão)
    const Q = { t: 0, n: 0, ruim: 0, caiu: false };
    function medir(dt) {
      if (nivel !== 2 || Q.caiu || window.__GFX_SEM_QUEDA || document.hidden || !(dt > 0)) return;
      if (typeof ResAuto !== 'undefined' && ResAuto.podeBaixar) { Q.t = Q.n = Q.ruim = 0; return; }   // (8.8.6) primeiro a resolução automática tenta resolver
      if (dt > 0.6) { Q.t = Q.n = 0; return; }                             // um tranco de carregamento não conta
      Q.t += dt; Q.n++; if (Q.t < 1) return;
      Q.ruim = Q.n / Q.t < 24 ? Q.ruim + 1 : 0; Q.t = Q.n = 0;
      if (Q.ruim >= 8) { Q.caiu = true; Q.ruim = 0; setTimeout(() => { try { GRAFICOS.engasgou(); } catch (e) { /* segue */ } }, 0); }
    }

    function desenharNivel() {
      ambiente(); guardar();
      try {
        iluminar(); cuidarDoGramado(); cuidarDosRefletores(); pintarCeu(); climaDasTexturas(); { const g = R.info.memory.geometries; if (g !== geoAnt && tTex < 16) tTex = 0; geoAnt = g; } if (--tTex <= 0) { tTex = 20; texturizar(); } cuidarDosRamos(); sombrasCompridas(); if (nivel === 1) corFinal(); refazerAntigos(); grupo.visible = true;   // (8.1.11) climaDasTexturas e texturizar
        vin.visible = nivel === 1 && !A.cores && UG[1] > 0; if (nivel === 1) { if (A.cores) naTela(() => R.render(scene, camera), 2); else { uVin.value = UG[1]; R.render(scene, camera); } return; }   // (8.12.1) vin: os cantos da cidadezinha
        R.info.autoReset = false; R.info.reset();
        if (--tMarca <= 0) { tMarca = 15; marcar(); }
        mirarSombra();
        R.getDrawingBufferSize(tam); const w = tam.x, h = tam.y; alvos(w, h);
        UC[3] = (A.lugar === 'campo' || A.lugar === 'rua' ? mix(mix(0.28, 0.55, A.tarde), 0.62, A.noite) : 0.26); cU.setHex(0xffffff).lerp(cT.setHex(0xffc27a), A.tarde).lerp(cT.setHex(0xb9d2ff), A.noite); UR[0] = cU.r; UR[1] = cU.g; UR[2] = cU.b;
        UA[1] = w; UA[2] = h; UA[0] = A.molhado > 0.05 ? A.molhado : 0;
        if (UA[0]) { cT.copy(scene.background && scene.background.isColor ? scene.background : cU).multiplyScalar(1.25); UC[0] = Math.min(1, cT.r + 0.12); UC[1] = Math.min(1, cT.g + 0.14); UC[2] = Math.min(1, cT.b + 0.18); }
        const yA = temTex ? aguaNaTela() : null; UV_[3] = yA != null ? 1 : 0; if (UA[0] || yA != null) refletir(w, h, yA != null ? yA : 0);   // (8.1.11) o espelho da água (o mesmo desenho serve para o chão molhado)
        R.setRenderTarget(rtCena); R.render(scene, camera);
        const K = corDoLugar(), U = mFinal.uniforms;
        mClaro.uniforms.t.value = rtCena.texture; mClaro.uniforms.lim.value = K[9]; mClaro.uniforms.px.value.set(1 / w, 1 / h); passar(mClaro, rts[0]);
        borrar(rts[0], rts[1], rts[0], 4, w, h); borrar(rts[0], rts[2], rts[3], 8, w, h);
        U.t.value = rtCena.texture; U.b1.value = rts[0].texture; U.b2.value = rts[3].texture; U.sat.value = K[0]; U.con.value = K[1]; U.som.value.set(K[2], K[3], K[4]); U.luz.value.set(K[5], K[6], K[7]); U.bloom.value = K[8]; U.vin.value = K[10];
        passar(mFinal, null);
      } finally { R.setRenderTarget(null); R.info.autoReset = true; devolver(); grupo.visible = false; }   // (9.6.5, defeito do Herick: "a chuva no mapa perdeu a animação") sem religar, o three.js acha que o quadro nunca vira e não manda mais nenhuma geometria que muda (gotas, respingos, neve, fumaça) nas cenas desenhadas por fora daqui
    }

    return {
      get nivel() { return nivel; },
      info: () => Object.assign({ nivel, quebrou, ext, sombras: nS, calls: R.info.render.calls, tris: R.info.render.triangles }, A),
      definir(n) {
        n = quebrou ? 0 : clamp(Math.round(n) || 0, 0, 2); if (n === nivel) return; if (n) { emendar(); if (temTex) criarTexturas(); } if (nivel) despir(); nivel = n; tTex = 0; if (n) filtrar(); Q.t = Q.n = Q.ruim = 0;
        sombraReal(n === 2); chaveG = '';
        if (!n) largarGramado();
        if (n !== 2) { soltarAlvos(); R.info.autoReset = true; UA[0] = 0; if (rtRefl) rtRefl.setSize(4, 4); }
      },
      comCor(fn) { if (nivel === 1 && emendado) naTela(fn, 1); else fn(); },   // (8.8.6) a ilha do mapa, que tem a cena dela, desenha por aqui
      desenhar(dt) {
        if (!nivel) { R.render(scene, camera); return; }
        try { desenharNivel(); } catch (e) { console.error('[Gráficos]', e); quebrou = true; this.definir(0); R.render(scene, camera); return; }
        medir(dt);
      },
    };
  }

  window.GraficosJogo = { criar };
})();
