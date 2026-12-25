/* =====================================================================
   FUTEBOL JS · bilhetes.js · (8.13.0, pedido do Herick) OS BILHETES: AS DICAS DOS SEGREDOS (arquivo SEPARADO)
   ---------------------------------------------------------------------
   - O PEDIDO: "ao pescar, tem 1% de chance de pescarmos um bilhete, um pedaço de papel. O jogador estranha; ao ler, vê um desenho pixelado, dando dicas do que fazer só
     com o desenho, normalmente sem texto (...) Não faça o bilhete com css, faça em pixel art mesmo".
   - CADA BILHETE é um desenho de 200 x 128 pixels feito ponto a ponto num canvas (papel velho, tinta e lápis de cor), ampliado sem borrar. Nenhum tem frase: só
     números (a hora, a data, o preço).
       trovao      a nuvem, o raio, 00:00 e o bagre com raios (o bagre-trovão do pesca.js: de meia-noite a 1h, com chuva)
       duke        a folha do calendário no dia 13/05 e o porco com rabo de peixe saltando do lago
       noite       a lua, 20:00, a planta do cemitério com as três marcas (o olho, a asa e o chifre) e as pegadas até a vaca (rasgaMortalha.js)
       cadu        o píer, os dois dias do fim de semana, o peixe de coroa voltando para a água e o menino do balde (a cena secreta do pesca.js)
       halloween   a abóbora, o dia 30/10, a barraca, a máscara e a moeda de 1000 (halloween.js)
   - ACHAR: o pesca.js pergunta sorteia() a cada mordida (CHANCE = 1%, só os que ele ainda não tem) e chama achou(id). LER DE NOVO: o botão Bilhetes no celular.
   - Segredo já descoberto ganha um carimbo no canto do papel.
   - abrir(id, soEste) mostra a tela e devolve uma promessa que termina quando ela fecha (X, Esc ou toque fora do papel).
   - Bilhete novo: uma entrada em DES (o desenho), uma em ORDEM e uma em FEITO.
   - Salva dados.bilhetes = { id: o dia em que achou }. DESEMPENHO: o desenho é feito uma vez, quando é aberto; nada roda por quadro.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = { fechar: X('Guardar o bilhete', 'Put the note away', 'Guardar la nota', 'Metti via il biglietto', 'Ranger le billet'), ant: X('Bilhete anterior', 'Previous note', 'Nota anterior', 'Biglietto precedente', 'Billet précédent'), prox: X('Próximo bilhete', 'Next note', 'Nota siguiente', 'Biglietto successivo', 'Billet suivant'), bilhetes: X('Bilhetes', 'Notes', 'Notas', 'Biglietti', 'Billets'), conta: X('{0} de {1} encontrados no lago', '{0} of {1} found in the lake', '{0} de {1} encontradas en el lago', '{0} di {1} trovati nel lago', '{0} sur {1} trouvés dans le lac') };
  const W = 200, H = 128, CHANCE = 0.01, ORDEM = ['trovao', 'duke', 'noite', 'cadu', 'halloween'];
  // tinta e lápis de cor: poucos tons, como num papel velho
  const C = { k: '#33241a', K: '#5a4230', p: '#e6d3a2', q: '#d9c28c', Q: '#c4a86e', s: '#a98a54', b: '#3f6a94', B: '#28466a', c: '#86b2c8', y: '#e8b430', Y: '#f6dc74', r: '#b83a2c', R: '#7c2219', g: '#5f8a42', G: '#3f6230', o: '#d9742a', O: '#a84e18', w: '#f7efd6', n: '#26304e', N: '#3c4a72', i: '#e39a9a', I: '#c06a72', v: '#6a4a86', z: '#8d8578', Z: '#6a645a' };
  const NUM = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };

  // ================================================================ O LÁPIS: tudo em pixels inteiros
  function caneta(g) {
    let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return (s & 0xffffff) / 0xffffff; };
    const P = (x, y, w, h, c) => { g.fillStyle = C[c] || c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const L = (x0, y0, x1, y1, c, e) => { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let er = dx + dy; for (;;) { P(x0, y0, e || 1, e || 1, c); if (x0 === x1 && y0 === y1) break; const q = 2 * er; if (q >= dy) { er += dy; x0 += sx; } if (q <= dx) { er += dx; y0 += sy; } } };
    // elipse cheia com contorno; meio = a cor da metade de baixo (sombra)
    const E = (cx, cy, rx, ry, c, ct, meio) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01)))); P(cx - w, cy + y, w * 2 + 1, 1, meio && y > ry * 0.25 ? meio : c); if (ct) { P(cx - w, cy + y, 1, 1, ct); P(cx + w, cy + y, 1, 1, ct); } } if (ct) for (let x = -rx; x <= rx; x++) { const h = Math.round(ry * Math.sqrt(Math.max(0, 1 - (x * x) / (rx * rx + 0.01)))); P(cx + x, cy - h, 1, 1, ct); P(cx + x, cy + h, 1, 1, ct); } };
    const S = (x, y, linhas, e) => { e = e || 1; linhas.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.' && l[i] !== ' ') P(x + i * e, y + j * e, e, e, l[i]); }); };
    // polígono cheio (linha a linha) com contorno
    const F = (pts, c, ct) => { let a = 1e9, b = -1e9; for (const q of pts) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); } for (let y = Math.round(a); y <= Math.round(b); y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= y && q[1] > y) || (q[1] <= y && p[1] > y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) P(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i]) + 1), 1, c); } if (ct) for (let i = 0; i < pts.length; i++) L(pts[i][0], pts[i][1], pts[(i + 1) % pts.length][0], pts[(i + 1) % pts.length][1], ct); };
    const num = (t, x, y, e, c) => { for (const ch of String(t)) { if (ch === ':') { P(x, y + e, e, e, c); P(x, y + 3 * e, e, e, c); x += 2 * e; continue; } if (ch === '/') { for (let k = 0; k < 5; k++) P(x + (2 - Math.floor(k / 2)) * e, y + k * e, e, e, c); x += 4 * e; continue; } const m = NUM[ch]; if (!m) { x += 2 * e; continue; } for (let k = 0; k < 15; k++) if (m[k] === '1') P(x + (k % 3) * e, y + Math.floor(k / 3) * e, e, e, c); x += 4 * e; } return x; };
    const xadrez = (x, y, w, h, c, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f ? f(i, j) : (i + j) % 2 === 0) P(x + i, y + j, 1, 1, c); };
    return { P, L, E, S, F, num, xadrez, rnd };
  }
  // o papel: a borda rasgada e molhada, as dobras, as manchas e a sujeira
  function papel(D, semente) {
    const { P, rnd } = D; for (let k = 0; k < semente; k++) rnd(); const bo = (n) => { const L = []; let v = 3; for (let i = 0; i < n; i++) { v += rnd() < 0.34 ? (rnd() < 0.5 ? -1 : 1) : 0; v = Math.max(1, Math.min(6, v)); L.push(v); } return L; }, a = bo(W), b = bo(W), e = bo(H), d = bo(H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const m = Math.min(y - a[x], H - 1 - b[x] - y, x - e[y], W - 1 - d[y] - x); if (m < 0) continue; let c = 'p'; const r = rnd(); if (m === 0) c = 's'; else if (m < 3) c = (x + y) % 2 ? 'Q' : 'q'; else if (m < 7) c = r < 0.45 ? 'q' : 'p'; else if (r < 0.035) c = 'q'; else if (r < 0.043) c = 'Q'; P(x, y, 1, 1, c);
    }
    for (const x of [66, 133]) for (let y = 6; y < H - 6; y++) { if (rnd() < 0.82) P(x, y, 1, 1, 'q'); if (rnd() < 0.5) P(x + 1, y, 1, 1, 'w'); } for (let x = 6; x < W - 6; x++) { if (rnd() < 0.82) P(x, 64, 1, 1, 'q'); if (rnd() < 0.5) P(x, 65, 1, 1, 'w'); }   // as dobras
    const cx = 20 + rnd() * 30, cy = H - 26 - rnd() * 14, R = 13; for (let k = 0; k < 90; k++) { const t = k / 90 * 6.283, q = R + (rnd() < 0.4 ? 1 : 0); if (rnd() < 0.75) P(cx + Math.cos(t) * q, cy + Math.sin(t) * q * 0.8, 1, 1, 'Q'); }   // a marca de um copo
    for (let k = 0; k < 14; k++) P(8 + rnd() * (W - 16), 8 + rnd() * (H - 16), 1, 1, 'Q');
  }
  const agua = (D, y, x0, x1) => { for (let j = 0; j < 4; j++) for (let x = x0; x < x1; x += 10) { const o = (j % 2) * 5; D.P(x + o, y + j * 5, 5, 1, j % 2 ? 'c' : 'b'); D.P(x + o + 5, y + j * 5 - 1, 3, 1, j % 2 ? 'c' : 'b'); } };
  const raio = (D, x, y, e) => D.F([[x + 6 * e, y], [x, y + 9 * e], [x + 4 * e, y + 9 * e], [x + 1 * e, y + 18 * e], [x + 10 * e, y + 6 * e], [x + 5.5 * e, y + 6 * e], [x + 10 * e, y]], 'y', 'k');
  // a folha de calendário: o mês em cima, o dia grande embaixo
  function folhinha(D, x, y, mes, dia) { const { P, num } = D; P(x + 2, y + 2, 50, 46, 'Q'); P(x, y, 50, 46, 'k'); P(x + 1, y + 1, 48, 44, 'w'); P(x + 1, y + 1, 48, 13, 'r'); D.xadrez(x + 1, y + 11, 48, 3, 'R'); for (const q of [9, 38]) { P(x + q, y - 3, 3, 7, 'k'); P(x + q + 1, y - 2, 1, 5, 'z'); } num(mes, x + 17, y + 3, 2, 'w'); num(dia, x + 7, y + 18, 5, 'k'); }

  // ================================================================ OS DESENHOS
  const DES = {
    trovao(D) {
      const { P, L, E, F, S, num, rnd } = D; for (const [x, y, rx, ry] of [[34, 28, 14, 9], [50, 21, 17, 12], [70, 25, 15, 10], [84, 30, 10, 7]]) E(x, y, rx, ry, 'N', 'n', 'n'); P(26, 27, 60, 9, 'N'); P(26, 34, 60, 3, 'n'); for (const [x, y, rx, ry] of [[48, 18, 9, 4], [68, 21, 7, 3]]) E(x, y, rx, ry, '#5a6a94'); raio(D, 52, 37, 2);
      for (let i = 0; i < 26; i++) { const x = 24 + (i * 23) % 66, y = 41 + (i * 17) % 42; if (x > 50 && x < 74 && y < 76) continue; L(x, y, x - 2, y + 4, 'b'); }
      P(112, 16, 68, 28, 'k'); P(114, 18, 64, 24, 'n'); P(114, 18, 64, 2, 'N'); for (const q of [[114, 18], [177, 18], [114, 41], [177, 41]]) P(q[0], q[1], 1, 1, 'k'); num('00:00', 119, 22, 3, 'Y'); P(118, 44, 6, 3, 'k'); P(168, 44, 6, 3, 'k');   // o relógio
      agua(D, 102, 22, 180);
      F([[98, 82], [106, 70], [122, 64], [140, 64], [154, 69], [163, 78], [162, 87], [150, 93], [128, 95], [108, 91]], 'N', 'k'); F([[104, 88], [128, 93], [150, 91], [161, 85], [150, 93], [128, 95]], 'c', null); F([[100, 82], [84, 68], [88, 82], [82, 96], [100, 86]], 'n', 'k'); F([[122, 65], [128, 52], [138, 64]], 'n', 'k'); F([[136, 92], [128, 101], [144, 95]], 'n', 'k'); E(153, 76, 3, 3, 'Y', 'k'); P(153, 75, 2, 2, 'k'); L(163, 84, 154, 87, 'k'); for (const [x, y] of [[176, 74], [178, 82], [174, 92]]) { L(162, 82, x, y, 'k'); } L(148, 72, 146, 88, 'n');
      for (const [x, y] of [[112, 72], [128, 70]]) S(x, y, ['..Y', '.YY', 'YYY', '.Y.', 'Y..'], 2); raio(D, 88, 44, 1); raio(D, 164, 50, 1); raio(D, 70, 84, 1); for (const [x, y] of [[104, 60], [170, 100], [150, 56]]) { P(x, y - 2, 1, 5, 'y'); P(x - 2, y, 5, 1, 'y'); }
    },
    duke(D) {
      const { P, L, E, F } = D; folhinha(D, 20, 20, '05', '13'); agua(D, 100, 20, 182);
      // o porco-peixe saltando: o corpo, a barriga, as barbatanas, o rabo de peixe
      F([[88, 100], [84, 84], [90, 66], [104, 52], [122, 44], [142, 44], [158, 52], [166, 64], [164, 78], [152, 88], [134, 90], [118, 92], [106, 100]], 'i', 'k'); F([[106, 98], [118, 88], [138, 84], [158, 78], [164, 74], [162, 80], [152, 88], [134, 90], [118, 92]], 'w', null); L(106, 99, 118, 91, 'k'); L(118, 91, 134, 89, 'k'); L(134, 89, 152, 87, 'k');
      F([[112, 49], [108, 28], [120, 36], [124, 24], [132, 34], [140, 26], [144, 44]], 'g', 'k'); for (const [a, b] of [[110, 32], [124, 28], [139, 30]]) L(a, b, a + 4, 45, 'G'); F([[118, 78], [98, 90], [104, 74], [96, 70], [120, 68]], 'g', 'k'); L(102, 86, 116, 74, 'G'); L(102, 72, 116, 71, 'G');
      F([[88, 98], [76, 86], [66, 88], [74, 98], [64, 108], [80, 106], [92, 104]], 'g', 'k'); L(80, 98, 70, 91, 'G'); L(80, 100, 70, 105, 'G');
      F([[146, 46], [150, 32], [160, 48]], 'i', 'k'); F([[150, 43], [152, 37], [156, 46]], 'I', null); F([[132, 46], [130, 34], [142, 44]], 'i', 'k'); E(168, 66, 8, 7, 'I', 'k'); P(165, 64, 2, 4, 'k'); P(171, 64, 2, 4, 'k'); E(152, 60, 3, 3, 'w', 'k'); P(153, 60, 2, 2, 'k'); L(148, 53, 156, 55, 'k', 1); F([[158, 76], [161, 68], [165, 76]], 'w', 'k'); L(150, 77, 168, 76, 'k'); D.xadrez(100, 60, 34, 14, 'I', (i, j) => (i * 3 + j * 5) % 11 === 0);
      for (const [x, y] of [[78, 74], [70, 80], [110, 104], [124, 100], [64, 94]]) { P(x, y, 3, 4, 'c'); P(x + 1, y - 2, 1, 2, 'c'); P(x + 1, y + 1, 1, 1, 'w'); } for (const [x, y] of [[88, 28], [178, 34], [174, 92]]) { P(x, y - 3, 1, 7, 'y'); P(x - 3, y, 7, 1, 'y'); P(x - 1, y - 1, 3, 3, 'Y'); }
    },
    noite(D) {
      const { P, L, E, F, S, num } = D; P(12, 12, 176, 30, 'n'); D.xadrez(12, 42, 176, 2, 'n'); for (const [x, y] of [[20, 18], [58, 36], [98, 16], [116, 36], [184, 18], [122, 26], [74, 18], [128, 18]]) P(x, y, 1, 1, 'w'); E(38, 27, 11, 11, 'Y', 'y'); for (const [x, y, r] of [[34, 23, 3], [43, 30, 2], [36, 33, 2]]) E(x, y, r, r, 'y'); num('20:00', 60, 20, 3, 'Y');
      // a sombra de asas, de braços abertos no céu, com os dois olhos
      F([[158, 22], [150, 17], [140, 19], [128, 28], [134, 28], [132, 34], [140, 31], [142, 38], [150, 33], [155, 41], [161, 41], [166, 33], [174, 38], [176, 31], [184, 34], [182, 28], [187, 28], [176, 19], [166, 17]], 'k', '#0e0a10'); E(158, 21, 5, 5, 'k'); P(155, 20, 2, 2, 'r'); P(160, 20, 2, 2, 'r');
      // a planta do cemitério, vista de cima: o muro, o portão à esquerda, a capela à direita e os túmulos
      P(14, 48, 114, 39, 'K'); P(16, 50, 110, 35, 'q'); P(14, 63, 2, 9, 'p'); P(11, 62, 5, 2, 'k'); P(11, 71, 5, 2, 'k'); P(16, 66, 96, 4, 'Q'); P(111, 59, 12, 17, 'z'); P(113, 61, 8, 13, 'w'); P(116, 63, 2, 9, 'r'); P(114, 65, 6, 2, 'r');
      const X0 = [0, 1, 2, 3, 4].map((i) => 19 + i * 5), X1 = [0, 1, 2, 3, 4, 5, 6].map((i) => 48 + i * 5), X2 = [0, 1, 2, 3, 4].map((i) => 86 + i * 5); for (const y of [51, 58, 72, 79]) for (const x of [...X0, ...X1, ...X2]) P(x, y, 3, 5, 'z');
      const marca = (x, y, bx, des) => { P(x - 1, y - 1, 5, 7, 'r'); P(x, y, 3, 5, 'w'); const by = 104; L(x + 1, y + 6, x + 1, 88, 'r'); L(x + 1, 88, bx, by - 10, 'r'); F([[bx - 12, by + 11], [bx - 12, by - 4], [bx - 8, by - 9], [bx + 8, by - 9], [bx + 12, by - 4], [bx + 12, by + 11]], 'z', 'k'); P(bx - 10, by + 7, 21, 4, 'Z'); S(bx - 6, by - 5, des); P(bx - 15, by + 11, 31, 2, 'k'); };
      marca(X0[1], 79, 28, ['k...........k', 'kk.........kk', 'kkkk.....kkkk', '.kkkkk.kkkkk.', '..kkkkkkkkk..', '...kkk.kkk...', '....k...k....']); marca(X1[2], 51, 66, ['....kkkkk....', '..kkwwwwwkk..', '.kwwwkkkwwwk.', 'kwwwkkrkkwwwk', '.kwwwkkkwwwk.', '..kkwwwwwkk..', '....kkkkk....']); marca(X2[2], 72, 104, ['kk.........kk', 'kwk.......kwk', 'kwwk.....kwwk', '.kwwkkkkkwwk.', '..kwwwwwwwk..', '...kkkkkkk...', '.....kkk.....']);
      // as pegadas até a cerca e a vaca
      for (const [x, y] of [[134, 100], [139, 104], [144, 99], [149, 103], [154, 98]]) { P(x, y, 2, 3, 'k'); P(x, y + 4, 2, 1, 'k'); } for (const x of [160, 172, 184]) { P(x, 82, 2, 24, 'K'); } P(156, 87, 32, 2, 'K'); P(156, 96, 32, 2, 'K');
      F([[144, 66], [148, 61], [170, 60], [174, 64], [174, 74], [146, 75]], 'w', 'k'); for (const x of [147, 153, 166, 171]) { P(x, 75, 3, 8, 'w'); P(x - 1, 75, 1, 8, 'k'); P(x + 3, 75, 1, 8, 'k'); P(x, 81, 3, 2, 'k'); } E(154, 66, 4, 3, 'k'); E(166, 70, 3, 2, 'k'); F([[172, 58], [182, 57], [186, 64], [182, 70], [174, 68]], 'w', 'k'); P(181, 65, 6, 5, 'i'); P(177, 60, 2, 2, 'k'); L(173, 57, 171, 53, 'k'); L(180, 56, 183, 52, 'k'); L(144, 66, 140, 74, 'k'); P(139, 74, 3, 3, 'k');
      D.xadrez(134, 106, 54, 4, 'g', (i, j) => (i + j * 2) % 3 === 0);
    },
    cadu(D) {
      const { P, L, E, F, S } = D; P(16, 16, 58, 30, 'k'); P(17, 17, 56, 28, 'w'); P(17, 17, 56, 7, 'r'); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) P(19 + i * 8 - (i > 4 ? -1 : 0), 26 + j * 6, 5, 4, i > 4 ? 'y' : 'q'); P(58, 24, 16, 1, 'r'); P(58, 44, 16, 1, 'r'); P(58, 24, 1, 21, 'r'); P(73, 24, 1, 21, 'r');   // o fim de semana, marcado
      agua(D, 98, 20, 182); P(20, 76, 78, 4, 'K'); P(20, 80, 78, 1, 'k'); for (const x of [26, 52, 78, 92]) P(x, 81, 4, 20, 'K'); for (let x = 24; x < 98; x += 9) P(x, 76, 1, 4, 'k');   // o píer
      // o menino do balde, sentado na beira
      P(74, 58, 12, 13, 'b'); P(73, 57, 14, 1, 'k'); P(73, 58, 1, 13, 'k'); P(86, 58, 1, 13, 'k'); P(74, 44, 13, 13, '#d8a070'); P(73, 42, 15, 5, 'k'); P(73, 46, 2, 5, 'k'); P(84, 49, 2, 2, 'k'); P(80, 49, 2, 2, 'k'); P(82, 53, 4, 1, 'k'); P(76, 71, 18, 5, 'n'); P(92, 72, 4, 12, 'n'); P(92, 84, 7, 3, 'k'); L(86, 62, 96, 58, 'k', 2); L(96, 60, 120, 40, 'K'); P(56, 65, 12, 11, 'z'); P(55, 64, 14, 2, 'k'); L(56, 64, 61, 58, 'k'); L(61, 58, 67, 64, 'k'); for (const [x, y] of [[90, 36], [96, 34]]) { P(x, y, 2, 6, 'r'); P(x, y + 8, 2, 2, 'r'); }
      // o peixe de coroa voltando para a água, das mãos abertas
      F([[128, 62], [138, 54], [154, 54], [166, 62], [154, 71], [138, 71]], 'y', 'k'); F([[130, 62], [118, 53], [121, 62], [118, 72]], 'o', 'k'); F([[142, 54], [148, 46], [154, 54]], 'o', 'k'); E(158, 60, 2, 2, 'w', 'k'); P(158, 60, 1, 1, 'k'); for (const [x, y] of [[136, 60], [142, 63], [142, 57], [148, 60], [148, 66]]) { P(x, y, 3, 1, 'O'); P(x + 2, y + 1, 1, 2, 'O'); } S(158, 43, ['y...y...y', 'yy.yyy.yy', 'yyyyyyyyy', 'yryybyyry', 'yyyyyyyyy']); P(157, 48, 11, 1, 'k');
      F([[126, 30], [144, 28], [150, 34], [146, 38], [130, 40]], '#d8a070', 'k'); for (const y of [30, 34]) L(144, y, 152, y + 2, 'k'); F([[176, 28], [164, 28], [158, 33], [162, 38], [178, 40]], '#d8a070', 'k'); L(164, 31, 158, 34, 'k'); for (let k = 0; k < 4; k++) { P(150 - k * 0.5, 76 + k * 6, 2, 3, 'k'); } F([[144, 98], [155, 98], [149.5, 105]], 'k', null); for (const [x, y] of [[136, 94], [162, 92], [130, 98], [168, 97]]) { P(x, y, 2, 4, 'c'); P(x, y - 2, 1, 2, 'c'); }
      for (const [x, y] of [[180, 58], [112, 60], [172, 74]]) { P(x, y - 3, 1, 7, 'y'); P(x - 3, y, 7, 1, 'y'); }
    },
    halloween(D) {
      const { P, L, E, F, S, num } = D; folhinha(D, 20, 20, '10', '30');
      E(46, 90, 15, 13, 'o', 'k', 'O'); E(37, 90, 8, 12, 'o', 'O', 'O'); E(55, 90, 8, 12, 'o', 'O', 'O'); E(46, 90, 7, 13, 'o', 'O', 'O'); P(44, 72, 5, 7, 'G'); L(48, 74, 53, 72, 'G', 2); F([[36, 88], [41, 81], [44, 88]], 'k', null); F([[49, 88], [52, 81], [57, 88]], 'k', null); F([[35, 93], [58, 93], [52, 100], [41, 100]], 'k', null); P(42, 93, 3, 3, 'o'); P(49, 97, 3, 3, 'o'); P(38, 86, 3, 2, 'Y'); P(51, 86, 3, 2, 'Y');
      // a barraca de listras, com a máscara no balcão
      for (const x of [88, 142]) P(x, 48, 3, 58, 'K'); P(86, 82, 62, 24, 'K'); P(87, 83, 60, 22, '#8a6238'); for (let x = 92; x < 146; x += 10) P(x, 83, 1, 22, 'K'); P(84, 79, 66, 5, 'k'); P(85, 80, 64, 3, 'Q'); P(91, 50, 51, 29, 'n'); for (let i = 0; i < 7; i++) F([[93 + i * 7, 24], [100 + i * 7, 24], [82 + (i + 1) * 10, 45], [82 + i * 10, 45]], i % 2 ? 'v' : 'o', 'k'); for (let i = 0; i < 7; i++) E(87 + i * 10, 46, 4, 4, i % 2 ? 'v' : 'o', 'k');
      F([[98, 56], [110, 53], [122, 56], [121, 68], [115, 77], [105, 77], [99, 68]], 'w', 'k'); F([[101, 62], [108, 64], [107, 68], [102, 67]], 'k', null); F([[119, 62], [112, 64], [113, 68], [118, 67]], 'k', null); L(105, 73, 115, 73, 'k'); P(107, 74, 2, 3, 'r'); P(112, 74, 2, 3, 'r'); F([[128, 78], [128, 66], [124, 64], [133, 52], [140, 64], [137, 66], [137, 78]], 'v', 'k');   // a máscara de dentes e o chapéu
      E(168, 66, 13, 13, 'y', 'k', '#c8922a'); E(168, 66, 9, 9, 'Y', 'O'); F([[168, 59], [170, 64], [175, 64], [171, 67], [173, 72], [168, 69], [163, 72], [165, 67], [161, 64], [166, 64]], 'O', null); num('1000', 153, 83, 2, 'k');
      const morc = (x, y) => S(x, y, ['k...........k', 'kk...k.k...kk', 'kkk..kkk..kkk', 'kkkkkkkkkkkkk', '.kk.kkkkk.kk.', '.....kkk.....', '......k......']); morc(156, 20); morc(172, 36); morc(72, 62);
    },
  };
  const FEITO = { trovao: (d) => !!(d.pesca && d.pesca.bagre), duke: (d) => !!(d.pesca && d.pesca.dukeVisto), noite: (d) => !!(d.rasga && d.rasga.n), cadu: (d) => !!(d.pesca && d.pesca.cenaSecretaCadu), halloween: (d) => !!(d.fantasias && Object.keys(d.fantasias.tem || {}).length) };
  function carimbo(D) { const { E, S } = D; E(181, 112, 9, 8, 'r', 'R'); S(176, 107, ['.....w.....', '.....w.....', '....www....', 'wwwwwwwwwww', '..wwwwwww..', '...wwwww...', '..www.www..', '..w.....w..'].map((l) => l.replace(/w/g, 'Y'))); }
  function desenhar(id, feito) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), D = caneta(g); papel(D, ORDEM.indexOf(id) * 11 + 3); DES[id](D); if (feito) carimbo(D); return c; }

  // ================================================================ A TELA
  function criar(api) {
    const dd = () => api.S().dados, tem = () => ORDEM.filter((id) => (dd().bilhetes || {})[id]); let el = null, fim = null;
    function css() { if (document.getElementById('blCss')) return; const s = document.createElement('style'); s.id = 'blCss'; s.textContent = '#blT{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;gap:10px;background:rgba(10,7,14,.8);touch-action:none;-webkit-user-select:none;user-select:none}#blT canvas{flex:0 1 auto;min-width:0;max-height:94%;max-width:calc(100% - 132px);width:auto;height:94%;object-fit:contain;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated;animation:blAbre .22s steps(4)}#blT button{flex:none;width:50px;height:50px;padding:0;border:0;background:#2a1206;box-shadow:inset 0 0 0 3px #f0a020;color:#fff;display:grid;place-items:center;cursor:pointer;touch-action:none}#blT button[hidden]{visibility:hidden;display:grid}#blT .x{position:absolute;right:8px;top:8px}@keyframes blAbre{from{transform:scaleX(.1)}to{transform:none}}'; document.head.appendChild(s); }
    const ic = (l) => { const n = l.length; let r = ''; l.forEach((q, y) => { for (let x = 0; x < q.length; x++) if (q[x] === '#') r += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>'; }); return '<svg viewBox="0 0 ' + l[0].length + ' ' + n + '" width="22" height="22" fill="#fff" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>'; };
    function fechar() { if (!el) return; window.removeEventListener('keydown', tecla, true); el.remove(); el = null; const f = fim; fim = null; if (f) f(); }
    function tecla(e) { if (!el) return; if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); fechar(); } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); const b = el.querySelector(e.code === 'ArrowLeft' ? '.a' : '.p'); if (b && !b.hidden) b.click(); } }
    function abrir(id, soEste) {
      fechar(); css(); const L = soEste ? [id] : tem(); let i = Math.max(0, L.indexOf(id)); if (!L.length) return Promise.resolve();
      el = document.createElement('div'); el.id = 'blT'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', T(TX.bilhetes)); const bt = (cl, l, t) => { const b = document.createElement('button'); b.type = 'button'; b.className = cl; b.innerHTML = ic(l); b.setAttribute('aria-label', T(t)); return b; };
      const a = bt('a', ['....#', '...##', '..###', '.####', '..###', '...##', '....#'], TX.ant), p = bt('p', ['#....', '##...', '###..', '####.', '###..', '##...', '#....'], TX.prox), x = bt('x', ['##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'], TX.fechar); let c = null;
      const por = () => { const n = desenhar(L[i], FEITO[L[i]](dd())); if (c) c.replaceWith(n); else el.appendChild(n); c = n; a.hidden = i <= 0; p.hidden = i >= L.length - 1; }; el.appendChild(a); por(); el.append(p, x); a.onclick = (e) => { e.stopPropagation(); if (i > 0) { i--; por(); som(); } }; p.onclick = (e) => { e.stopPropagation(); if (i < L.length - 1) { i++; por(); som(); } }; x.onclick = (e) => { e.stopPropagation(); fechar(); }; el.onclick = (e) => { if (e.target === el) fechar(); };
      (document.getElementById('raizJogo') || document.body).appendChild(el); window.addEventListener('keydown', tecla, true); som(); return new Promise((r) => { fim = r; });
    }
    function som() { try { const A = typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio : null; if (!A || !A.ctx) return; const q = A.ctx, t = q.currentTime + 0.012, n = Math.floor(q.sampleRate * 0.16), b = q.createBuffer(1, n, q.sampleRate), v = b.getChannelData(0); for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * (0.5 + 0.5 * Math.sin(i / 90)); const s = q.createBufferSource(), f = q.createBiquadFilter(), g = q.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 3200; g.gain.value = 0.22; s.connect(f); f.connect(g); g.connect(A.saida || A.master || q.destination); s.start(t); } catch (e) { /* sem som */ } }   // o papel desdobrando
    // para o pesca.js: qual bilhete vem nesta mordida (null = é peixe mesmo)
    const M = { forcado: false };
    function sorteia() { const F = ORDEM.filter((id) => !(dd().bilhetes || {})[id]); if (!F.length || (!M.forcado && Math.random() >= CHANCE)) return null; return F[Math.floor(Math.random() * F.length)]; }
    function achou(id) { const d = dd(); (d.bilhetes || (d.bilhetes = {}))[id] = d.dia || 1; api.gravar(d.ponto || 'chegada'); }
    return { abrir, fechar, aberto: () => !!el, tem, sorteia, achou, rotulo: () => T(TX.bilhetes), conta: () => T(TX.conta).split('{0}').join(tem().length).split('{1}').join(ORDEM.length), limpar: fechar, ORDEM, _M: M };
  }

  const mod = { id: 'bilhetes', nome: 'Os bilhetes (as dicas dos segredos)', nucleoMinimo: '8.13.0', iniciar: async () => {}, criar, desenhar, ORDEM, CHANCE };
  window.FutebolJS = window.FutebolJS || {}; window.FutebolJS._bilhetes = mod; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(mod);
})();
