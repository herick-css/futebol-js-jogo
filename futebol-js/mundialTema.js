/* ==============================================================================================================================
   FUTEBOL JS · mundialTema.js · (9.4.0, pedido do Herick) O QUE OS MUNDIAIS DE CLUBES TÊM DE PRÓPRIO NA TELA E NO SOM
   - As regras ficam no mundialClubes.js. Aqui, do mesmo jeito do copaMundo.js, do libertadores.js e do campeoes.js, dois temas:
       window.TemaInter (a COPA INTERCONTINENTAL): a noite azul-petróleo e a prata; o escudo é um globo de prata preso por seis arcos, um de cada
         continente, cada um da sua cor; na vinheta os seis feixes de luz vêm das beiradas e acendem os arcos.
       window.TemaMundialC (o MUNDIAL DE CLUBES): a noite cor de vinho e o ouro; o escudo é o disco de ouro com os anéis em volta e 32 marcas na borda, uma por
         clube; na vinheta os 32 pontos giram nos anéis até entrarem no disco.
   - Cada tema tem o escudo (logo, logoURL), a música (tocar 'intro' e 'hino', melodias próprias, tudo sintetizado), a vinheta (intro) e o pano do círculo central
     (pano). Quem usa: livre.js (TEMAS: 'inter' e 'mclub'), que também serve a história, a carreira e o Mestre de Clube.
   - A taça de cada um (o modelo 3D) fica no festa.js (trofeu 'inter' e 'mclub').
   - Precisa do copaMundo.js (jogo.js: PRECISA), de onde vêm os instrumentos (CopaMundo._som).
   DESEMPENHO: a vinheta é um canvas de 270 linhas, com o 3D parado enquanto ela passa; o fundo, o brilho e os escudos são desenhados uma vez; a música é
   gravada antes (OfflineAudioContext) e toca como um som só.
   ============================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const Tx = (s) => (typeof T === 'function' ? T(s) : s), PI2 = Math.PI * 2;
  const fonte = (px) => "bold " + px + "px 'Silkscreen', 'Courier New', monospace", suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, sorteio = (n) => ((Math.sin(n * 91.17) * 43758.5453) % 1 + 1) % 1;
  const metal = (g, M, x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, M[0]); gr.addColorStop(0.35, M[1]); gr.addColorStop(0.75, M[2]); gr.addColorStop(1, M[3]); return gr; };
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, PI2); }, elip = (g, x, y, a, b, rot) => { g.beginPath(); g.ellipse(x, y, Math.max(0.3, a), Math.max(0.3, b), rot || 0, 0, PI2); };
  const PRATA = ['#ffffff', '#d5dde6', '#98a6b5', '#4f5d6b'], OURO = ['#fff4c2', '#f2c230', '#c8901a', '#7a5210'];
  const SEIS = ['#2f6fe0', '#f2c230', '#e0483a', '#2fa35a', '#ee8a2c', '#46c8dc'];   // Europa, América do Sul, América do Norte, África, Ásia e Oceania

  // ============================================================================================ OS ESCUDOS (cx, cy: o centro; s: o tamanho; giro: em radianos; brilho: 0 a 1; k: quanto já se formou, 0 a 1)
  function escudoInter(g, cx, cy, s, giro, brilho, k) {
    const u = s / 100; k = k == null ? 1 : k; g.save(); g.translate(cx, cy);
    g.fillStyle = '#04080c'; circ(g, 0, 0, 47 * u); g.fill(); g.fillStyle = metal(g, PRATA, -40 * u, -40 * u, 40 * u, 40 * u); circ(g, 0, 0, 45 * u); g.fill(); g.fillStyle = '#0a1a24'; circ(g, 0, 0, 41.5 * u); g.fill();
    g.lineCap = 'butt'; g.lineWidth = 6.4 * u;                           // os seis arcos
    for (let i = 0; i < 6; i++) { const a = (giro || 0) + i * PI2 / 6 - Math.PI / 2, on = Math.max(0, Math.min(1, k * 6 - i)); g.strokeStyle = '#1b2c38'; g.beginPath(); g.arc(0, 0, 36 * u, a - 0.45, a + 0.45); g.stroke(); if (on > 0) { g.strokeStyle = SEIS[i]; g.beginPath(); g.arc(0, 0, 36 * u, a - 0.45 * on, a + 0.45 * on); g.stroke(); } }
    g.fillStyle = metal(g, PRATA, -20 * u, -24 * u, 22 * u, 26 * u); circ(g, 0, 0, 27 * u); g.fill();   // o globo
    g.strokeStyle = 'rgba(40,58,74,.75)'; g.lineWidth = 1.5 * u; for (let m = 0; m < 3; m++) { const ph = (((giro || 0) * 0.6 + m / 3) % 1 + 1) % 1 * Math.PI; elip(g, 0, 0, Math.abs(Math.cos(ph)) * 27 * u, 27 * u); g.stroke(); }
    for (const q of [-0.5, 0, 0.5]) { const rx = Math.sqrt(1 - q * q) * 27 * u; g.beginPath(); g.moveTo(-rx, q * 27 * u); g.quadraticCurveTo(0, q * 27 * u + 5 * u, rx, q * 27 * u); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.45 * (brilho || 0)).toFixed(2) + ')'; elip(g, -10 * u, -13 * u, 6.5 * u, 3.4 * u, -0.7); g.fill(); g.restore();
  }
  function escudoMC(g, cx, cy, s, giro, brilho, k) {
    const u = s / 100; k = k == null ? 1 : k; g.save(); g.translate(cx, cy);
    g.fillStyle = '#0a0408'; circ(g, 0, 0, 47 * u); g.fill(); g.fillStyle = metal(g, OURO, -40 * u, -44 * u, 40 * u, 44 * u); circ(g, 0, 0, 45 * u); g.fill(); g.fillStyle = '#1c0a18'; circ(g, 0, 0, 39.5 * u); g.fill();
    for (let i = 0; i < 32; i++) { const a = i / 32 * PI2 - Math.PI / 2; g.fillStyle = i / 32 < k ? '#3a1030' : 'rgba(58,16,48,.25)'; g.fillRect(Math.cos(a) * 42.2 * u - 1.1 * u, Math.sin(a) * 42.2 * u - 1.1 * u, 2.2 * u, 2.2 * u); }   // as 32 marcas
    g.lineWidth = 2.6 * u; [[34, 12, 0.5], [34, 12, 0.5 + Math.PI / 3], [34, 12, 0.5 + 2 * Math.PI / 3]].forEach(([a, b, r], i) => { g.strokeStyle = metal(g, OURO, -30 * u, -30 * u, 30 * u, 30 * u); g.globalAlpha = 0.45 + 0.55 * Math.min(1, Math.max(0, k * 3 - i)); elip(g, 0, 0, a * u, b * u, r + (giro || 0)); g.stroke(); }); g.globalAlpha = 1;
    g.fillStyle = metal(g, OURO, -14 * u, -16 * u, 14 * u, 16 * u); circ(g, 0, 0, 17 * u); g.fill(); g.fillStyle = '#3a1030'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * PI2 - Math.PI / 2; g.lineTo(Math.cos(a) * 7.6 * u, Math.sin(a) * 7.6 * u); } g.closePath(); g.fill();   // a bola no meio
    g.strokeStyle = '#3a1030'; g.lineWidth = 1.7 * u; for (let i = 0; i < 5; i++) { const a = i / 5 * PI2 - Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(a) * 7 * u, Math.sin(a) * 7 * u); g.lineTo(Math.cos(a) * 16.6 * u, Math.sin(a) * 16.6 * u); g.stroke(); }
    g.fillStyle = 'rgba(255,250,220,' + (0.35 + 0.55 * (brilho || 0)).toFixed(2) + ')'; elip(g, -7 * u, -10 * u, 4 * u, 2 * u, -0.7); g.fill(); g.restore();
  }

  // ============================================================================================ A MÚSICA
  //   As notas são MIDI. Um tema: { bt (segundos por batida), intro: { bt, f }, hino: { bt, f } }, com os instrumentos do copaMundo.js
  const SOM = () => (window.CopaMundo && window.CopaMundo._som) || null;
  //   A INTERCONTINENTAL, em mi menor: o pulso das cordas (a viagem), a chamada dos metais em quintas e o coral que abre para sol maior no fim
  const AI = { Em: [52, 59, 64, 67], C: [48, 55, 64, 67], G: [55, 59, 62, 67], D: [50, 57, 62, 66], Am: [57, 60, 64, 69], B: [47, 54, 63, 66] };
  function pulso(S, c, d, t, ac, n, bt, vol) { for (let i = 0; i < n * 2; i++) S.belisca(c, d, t + i * bt / 2, ac[[0, 2, 1, 3][i % 4]] + (i % 8 > 5 ? 12 : 0), vol * (i % 2 ? 0.7 : 1), 0.3); }
  function introI(S, c, d, t0, BT) {
    const b = (x) => t0 + x * BT; [['Em', 0], ['C', 2], ['Am', 4], ['B', 6]].forEach(([a, x], i) => { pulso(S, c, d, b(x), AI[a], 2, BT, 0.035 + i * 0.008); S.cordas(c, d, b(x), AI[a][0], 2 * BT, 0.06 + i * 0.012); S.cordas(c, d, b(x), AI[a][1], 2 * BT, 0.04); S.tambor(c, d, b(x), AI[a][0] - 12, 0.18 + i * 0.07, 1.5); });
    S.prato(c, d, b(6), 0.07, 2 * BT, true); S.tambor(c, d, b(8), 40, 0.55, 2.4); S.prato(c, d, b(8), 0.1, 3); S.bombo(c, d, b(8), 0.45);
    [[8, 76, 1], [9, 71, 0.5], [9.5, 76, 0.5], [10, 79, 1.5], [11.5, 78, 0.5], [12, 76, 1], [13, 74, 1], [14, 79, 2.4]].forEach(([x, m, l]) => { S.metal(c, d, b(x), m, l * BT, 0.085); S.metal(c, d, b(x), m - 12, l * BT, 0.055); });
    [['Em', 8, 2], ['C', 10, 2], ['D', 12, 2], ['G', 14, 2.6]].forEach(([a, x, l]) => { for (const m of AI[a].slice(1)) S.coro(c, d, b(x), m, l * BT, 0.085, a === 'G' ? 'a' : 'o'); S.cordas(c, d, b(x), AI[a][0], l * BT, 0.07); pulso(S, c, d, b(x), AI[a], 2, BT, 0.03); });
    for (let x = 8; x < 15; x++) { S.bombo(c, d, b(x), 0.22); S.bombo(c, d, b(x) + BT * 0.75, 0.1, true); } S.tambor(c, d, b(14), 43, 0.5, 2.6); S.prato(c, d, b(14), 0.09, 3);
  }
  function hinoI(S, c, d, t0, BT) {
    const b = (x) => t0 + x * BT;
    const M = [[0, 71, 1.5], [1.5, 76, 0.5], [2, 79, 1.5], [3.5, 78, 0.5], [4, 76, 1], [5, 72, 1], [6, 76, 2], [8, 74, 1.5], [9.5, 78, 0.5], [10, 81, 1], [11, 79, 1], [12, 78, 1.5], [13.5, 75, 0.5], [14, 71, 2],
      [16, 71, 1.5], [17.5, 76, 0.5], [18, 79, 1.5], [19.5, 81, 0.5], [20, 83, 1], [21, 81, 1], [22, 79, 2], [24, 81, 1], [25, 79, 0.5], [25.5, 78, 0.5], [26, 76, 1], [27, 74, 1], [28, 78, 1], [29, 81, 1], [30, 79, 4.4]];
    const H = [[0, 'Em', 4], [4, 'C', 4], [8, 'D', 4], [12, 'B', 4], [16, 'Em', 4], [20, 'C', 4], [24, 'Am', 2], [26, 'C', 2], [28, 'D', 2], [30, 'G', 4.4]];
    for (const [x, m, l] of M) { S.coro(c, d, b(x), m, l * BT, 0.14, x >= 28 ? 'a' : 'o'); S.flauta(c, d, b(x), m + 12, l * BT, x >= 16 ? 0.04 : 0.025); if (x >= 16) { S.metal(c, d, b(x), m - 12, l * BT, 0.06); } }
    for (const [x, a, l] of H) { for (const m of AI[a].slice(1)) { S.coro(c, d, b(x), m, l * BT, 0.07, 'a'); } S.cordas(c, d, b(x), AI[a][0], l * BT, 0.07); S.cordas(c, d, b(x), AI[a][2], l * BT, 0.035); pulso(S, c, d, b(x), AI[a], Math.floor(l), BT, x >= 16 ? 0.034 : 0.026); }
    for (let x = 0; x < 30; x++) { S.bombo(c, d, b(x), x % 2 ? 0.1 : 0.2, x % 2 === 1); if (x >= 16) S.bombo(c, d, b(x) + BT * 0.5, 0.08, true); }
    for (const x of [0, 8, 16, 24, 30]) S.tambor(c, d, b(x), 40, 0.32, 1.9); S.prato(c, d, b(15), 0.06, BT, true); S.prato(c, d, b(16), 0.08, 2.6); S.prato(c, d, b(29), 0.07, BT, true); S.prato(c, d, b(30), 0.11, 4); S.bombo(c, d, b(30), 0.5);
    [79, 83, 86, 91].forEach((m, i) => S.belisca(c, d, b(30.5 + i * 0.25), m, 0.05, 0.6));
  }
  //   O MUNDIAL DE CLUBES, em si bemol maior, mais largo: os sinos nos anéis, os metais em terças e o coral cheio
  const AM = { Bb: [46, 58, 62, 65], Eb: [51, 58, 63, 67], F: [53, 57, 60, 65], Gm: [55, 58, 62, 67], Cm: [48, 60, 63, 67], Dm: [50, 57, 62, 65] };
  const sinos = (S, c, d, t, L, passo, vol) => L.forEach((m, i) => S.belisca(c, d, t + i * passo, m, vol, 0.9));
  function introM(S, c, d, t0, BT) {
    const b = (x) => t0 + x * BT; for (const m of [34, 46, 53]) S.cordas(c, d, b(0), m, 4 * BT, 0.06); sinos(S, c, d, b(0), [82, 89, 94, 89, 82, 87, 94, 87, 84, 89, 96, 89, 86, 89, 98, 94], BT / 4, 0.04);
    for (let x = 0; x < 4; x++) S.tambor(c, d, b(x), 34, 0.14 + x * 0.1, 1.6); S.prato(c, d, b(2.5), 0.08, 1.5 * BT, true); S.tambor(c, d, b(4), 34, 0.6, 2.8); S.bombo(c, d, b(4), 0.5); S.prato(c, d, b(4), 0.11, 3.4);
    [[4, 70, 0.75], [4.75, 70, 0.25], [5, 74, 1], [6, 77, 1], [7, 82, 1], [8, 79, 0.75], [8.75, 79, 0.25], [9, 82, 1], [10, 84, 1], [11, 81, 1], [12, 82, 2.4]].forEach(([x, m, l]) => { S.metal(c, d, b(x), m, l * BT, 0.085); S.metal(c, d, b(x), m - (x === 12 ? 8 : 4), l * BT, 0.05); S.metal(c, d, b(x), m - 12, l * BT, 0.05); });
    [['Bb', 4, 2], ['Gm', 6, 2], ['Eb', 8, 2], ['F', 10, 2], ['Bb', 12, 2.6]].forEach(([a, x, l]) => { for (const m of AM[a].slice(1)) S.coro(c, d, b(x), m, l * BT, 0.09, x === 12 ? 'a' : 'o'); S.cordas(c, d, b(x), AM[a][0], l * BT, 0.07); });
    for (let x = 4; x < 12; x++) { S.bombo(c, d, b(x), 0.2); if (x % 2) for (let q = 0; q < 3; q++) S.bombo(c, d, b(x + 0.5 + q * 0.16), 0.08 + q * 0.03, true); } S.tambor(c, d, b(12), 34, 0.5, 3); S.prato(c, d, b(12), 0.1, 3.2); sinos(S, c, d, b(12), [82, 86, 89, 94, 98], BT / 4, 0.05);
  }
  function hinoM(S, c, d, t0, BT) {
    const b = (x) => t0 + x * BT;
    const M = [[0, 65, 1], [1, 70, 2], [3, 72, 1], [4, 74, 2], [6, 72, 1], [7, 70, 1], [8, 75, 2], [10, 74, 1], [11, 72, 1], [12, 72, 3], [15, 65, 1], [16, 70, 1], [17, 74, 1], [18, 77, 2], [20, 79, 1.5], [21.5, 77, 0.5], [22, 75, 1], [23, 74, 1],
      [24, 75, 1], [25, 77, 1], [26, 79, 1], [27, 82, 1], [28, 81, 1], [29, 79, 0.5], [29.5, 77, 0.5], [30, 82, 4.6]];
    const H = [[0, 'Bb', 4], [4, 'Gm', 4], [8, 'Eb', 4], [12, 'F', 4], [16, 'Bb', 4], [20, 'Gm', 2], [22, 'Dm', 2], [24, 'Eb', 2], [26, 'Cm', 2], [28, 'F', 2], [30, 'Bb', 4.6]];
    for (const [x, m, l] of M) { S.coro(c, d, b(x), m, l * BT, 0.15, x >= 28 ? 'a' : 'o'); if (x >= 16) { S.metal(c, d, b(x), m - 12, l * BT, 0.06); S.metal(c, d, b(x), m - 16, l * BT, 0.035); S.flauta(c, d, b(x), m + 12, l * BT, 0.04); } }
    H.forEach(([x, a, l], i) => { for (const m of AM[a].slice(1)) S.coro(c, d, b(x), m, l * BT, 0.075, 'a'); S.cordas(c, d, b(x), AM[a][0], l * BT, 0.08); S.cordas(c, d, b(x), AM[a][1] + 12, l * BT, 0.03); if (l >= 2) sinos(S, c, d, b(x), [AM[a][1] + 24, AM[a][2] + 24, AM[a][3] + 24, AM[a][2] + 24], BT / 2, i > 4 ? 0.035 : 0.026); });
    for (let x = 0; x < 30; x++) { if (x % 2 === 0) S.bombo(c, d, b(x), x < 16 ? 0.14 : 0.24); else S.bombo(c, d, b(x), x < 16 ? 0.07 : 0.13, true); } for (const x of [0, 4, 8, 12, 16, 20, 24, 28, 30]) S.tambor(c, d, b(x), 34, x < 16 ? 0.24 : 0.36, 2);
    S.prato(c, d, b(15), 0.07, BT, true); S.prato(c, d, b(16), 0.09, 2.8); S.prato(c, d, b(29), 0.08, BT, true); S.prato(c, d, b(30), 0.12, 4.4); S.bombo(c, d, b(30), 0.55); sinos(S, c, d, b(30.5), [82, 86, 89, 94, 98, 101], BT / 4, 0.05);
  }
  // a gravação antecipada e o toque (uma música de cada vez)
  function musicaDe(P, BT) {
    const BUF = {}; let MUS = null; const seg = (p) => P[p].bt * BT;
    const desligar = (m) => { try { if (m.src) m.src.stop(); } catch (e) { /* já parou */ } try { m.bus.disconnect(); for (const n of m.nos) n.disconnect(); } catch (e) { /* nada */ } };
    function gravar(p) {
      if (BUF[p]) return BUF[p]; const S = SOM(), OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC || !S) return null;
      try { const A = typeof Som !== 'undefined' && Som.audio ? Som.audio : null, sr = A ? A.ctx.sampleRate : 44100, c = new OAC(2, Math.ceil((seg(p) + 4) * sr), sr), k = S.cadeia(c, c.destination); k.bus.gain.value = 0.8; P[p].f(S, c, k.bus, 0.02, BT);
        return (BUF[p] = new Promise((ok) => { const fim = (b) => { BUF[p] = b || null; ok(b || null); }; c.oncomplete = (e) => fim(e.renderedBuffer); const r = c.startRendering(); if (r && r.then) r.then(fim, () => fim(null)); })); } catch (e) { return (BUF[p] = null); }
    }
    function parar(s0) { const m = MUS; if (!m) return; MUS = null; const A = typeof Som !== 'undefined' && Som.audio ? Som.audio : null, c = A && A.ctx; if (!c) return desligar(m); const t = c.currentTime, s = Math.max(0.05, s0 == null ? 1.2 : s0); try { m.bus.gain.cancelScheduledValues(t); m.bus.gain.setValueAtTime(Math.max(0.0001, m.bus.gain.value), t); m.bus.gain.exponentialRampToValueAtTime(0.0001, t + s); } catch (e) { /* nada */ } setTimeout(() => desligar(m), (s + 0.2) * 1000); }
    function tocar(p) {
      const S = SOM(), A = S && S.audio(); if (!A || !P[p]) return 0; parar(0.25); const c = A.ctx; try { if (c.state !== 'running') c.resume(); } catch (e) { /* nada */ }
      const pedido = c.currentTime, b = BUF[p] || gravar(p); if (!b) return 0; const g = c.createGain(); g.gain.value = 1; g.connect(A.musica || A.mestre); const eu = { bus: g, nos: [], src: null }; MUS = eu;
      const soltar = (buf) => { if (!buf || MUS !== eu) return; const at = Math.max(0, c.currentTime - pedido); if (at >= buf.duration - 0.5) return; const s = c.createBufferSource(); s.buffer = buf; s.connect(g); s.start(c.currentTime + 0.03, at); eu.src = s; s.onended = () => { if (MUS === eu) MUS = null; desligar(eu); }; }; if (b.then) b.then(soltar); else soltar(b); return seg(p);
    }
    return { gravar, tocar, parar, preparar: () => { const p = gravar('intro'); if (p && p.then) p.then(() => gravar('hino')); else gravar('hino'); }, gravadas: () => BUF };
  }

  // ============================================================================================ OS DOIS TEMAS
  const TI = { id: 'inter', nome: () => (window.MundialClubes ? window.MundialClubes.nomeDe('ic', typeof MundoGenero !== 'undefined' && MundoGenero.fem()) : 'Copa Intercontinental'), noite: ['#04080c', '#0a1a24', '#12384a', '#1f6a80'], M: PRATA, claro: '#e8f4fa', papel: ['#ffffff', '#d5dde6'].concat(SEIS), escudo: escudoInter, mus: musicaDe({ intro: { f: introI, bt: 16.6 }, hino: { f: hinoI, bt: 34.4 } }, 60 / 112),
    // os seis feixes de luz entrando das beiradas; o globo de linhas no fundo
    fundo(g, t, W, H, cx, ly, tam, k1) {
      g.strokeStyle = 'rgba(150,210,230,.16)'; g.lineWidth = 1; const rg = H * 0.62; for (let m = 0; m < 7; m++) { const ph = ((t * 0.08 + m / 7) % 1) * Math.PI; elip(g, cx, H * 0.5, Math.abs(Math.cos(ph)) * rg, rg); g.stroke(); } for (const q of [-0.66, -0.33, 0, 0.33, 0.66]) { g.beginPath(); g.moveTo(cx - Math.sqrt(1 - q * q) * rg, H * 0.5 + q * rg); g.lineTo(cx + Math.sqrt(1 - q * q) * rg, H * 0.5 + q * rg); g.stroke(); }
      for (let i = 0; i < 6; i++) { const a = i * PI2 / 6 - Math.PI / 2 + t * 0.25, ch = suave((t - 0.15 - i * 0.2) / 0.7), some = 1 - suave((t - 3.4) / 0.8); if (ch <= 0 || some <= 0) continue; const R1 = W * 0.62, r = R1 + (tam * 0.42 - R1) * ch; g.save(); g.globalAlpha = 0.85 * some; g.lineCap = 'round'; for (const [lw, al] of [[7, 0.18], [3, 0.5], [1.2, 1]]) { g.globalAlpha = some * al; g.strokeStyle = SEIS[i]; g.lineWidth = lw; g.beginPath(); g.moveTo(cx + Math.cos(a) * R1, ly + Math.sin(a) * R1); g.lineTo(cx + Math.cos(a) * r, ly + Math.sin(a) * r); g.stroke(); } g.restore(); } void k1;
    } };
  const TM = { id: 'mclub', nome: () => (window.MundialClubes ? window.MundialClubes.nomeDe('mc', typeof MundoGenero !== 'undefined' && MundoGenero.fem()) : 'Mundial de Clubes'), noite: ['#0a0408', '#1c0a18', '#3a1030', '#6e2050'], M: OURO, claro: '#fff4c2', papel: ['#f2c230', '#fff4c2', '#c8901a', '#d8478a', '#f4f4f0', '#f2c230'], escudo: escudoMC, mus: musicaDe({ intro: { f: introM, bt: 14.6 }, hino: { f: hinoM, bt: 34.6 } }, 60 / 100),
    // os 32 pontos girando nos anéis até entrarem no disco
    fundo(g, t, W, H, cx, ly, tam) {
      const raio = W * 0.44, some = 1 - suave((t - 3.5) / 0.8); g.lineWidth = 1; for (let q = 0; q < 3; q++) { const r = 0.5 + q * Math.PI / 3 + t * 0.12; g.strokeStyle = 'rgba(242,194,48,' + (0.1 + 0.16 * some).toFixed(3) + ')'; elip(g, cx, ly, raio * (0.55 + q * 0.2), raio * 0.24, r); g.stroke(); }
      if (some > 0) for (let i = 0; i < 32; i++) { const q = i % 3, r = 0.5 + q * Math.PI / 3 + t * 0.12, a = i * 2.399 + t * (1.1 + q * 0.25), en = suave((t - 1.1 - i * 0.055) / 0.6), A = raio * (0.55 + q * 0.2) * (1 - en) + tam * 0.42 * en, B = raio * 0.24 * (1 - en) + tam * 0.42 * en, px = Math.cos(a) * A, py = Math.sin(a) * B, x = cx + px * Math.cos(r) - py * Math.sin(r), y = ly + px * Math.sin(r) + py * Math.cos(r); g.fillStyle = 'rgba(242,194,48,' + (0.25 * some).toFixed(3) + ')'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5); g.fillStyle = i % 5 ? '#ffe48a' : '#ff9ac6'; g.globalAlpha = some; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.globalAlpha = 1; }
    } };

  function temaDe(TH) {
    const LOGOS = {}, URLS = {}, N0 = TH.noite, M = TH.M;
    const logo = (px) => { px = px || 64; if (LOGOS[px]) return LOGOS[px]; const c = document.createElement('canvas'); c.width = c.height = px; TH.escudo(c.getContext('2d'), px / 2, px / 2, px * 0.99, 0, 0.3); return (LOGOS[px] = c); }, logoURL = (px) => URLS[px] || (URLS[px] = logo(px).toDataURL());
    function pano() {                                                     // o pano redondo do círculo central
      const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), h = N / 2, gr = g.createRadialGradient(h, h, 10, h, h, h); gr.addColorStop(0, N0[3]); gr.addColorStop(0.6, N0[2]); gr.addColorStop(1, N0[0]); g.fillStyle = gr; circ(g, h, h, h - 1); g.fill();
      g.strokeStyle = M[1]; g.lineWidth = 5; circ(g, h, h, h - 6); g.stroke(); g.lineWidth = 1.5; g.strokeStyle = M[2]; circ(g, h, h, h - 31); g.stroke(); for (let i = 0; i < 48; i++) { const a = i / 48 * PI2, r = h - 12; g.fillStyle = TH.papel[i % TH.papel.length]; g.globalAlpha = 0.3; g.fillRect(h + Math.cos(a) * r - 2, h + Math.sin(a) * r - 2, 4, 4); } g.globalAlpha = 1;
      TH.escudo(g, h, h, 158, 0, 0.3); const tx = (Tx(TH.nome()).toUpperCase() + ' · ').repeat(Tx(TH.nome()).length > 22 ? 1 : 2), R = h - 18; g.fillStyle = TH.claro; g.font = fonte(tx.length > 46 ? 13 : 15); g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < tx.length; i++) { const a = -Math.PI / 2 + i / tx.length * PI2; g.save(); g.translate(h + Math.cos(a) * R, h + Math.sin(a) * R); g.rotate(a + Math.PI / 2); g.fillText(tx[i], 0, 0); g.restore(); } return c;
    }
    // A VINHETA: op = { a: { nome, url }, b: { ... }, fase, estadio, dur (segundos), parar: () => true quando o jogador tocou em PULAR }
    const img = (url) => new Promise((ok) => { if (!url) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
    async function intro(op) {
      const raiz = document.getElementById('raizJogo') || document.body, el = document.createElement('canvas'), g = el.getContext('2d'); let H = 270, oy = 0, nQ = 0, fd = null;
      const medir = () => { const r = raiz.getBoundingClientRect(), pr = Math.max(1, r.width || innerWidth) / Math.max(1, r.height || innerHeight); let W = Math.round(270 * pr), HH = 270; if (W < 320) { W = 320; HH = Math.round(320 / pr); } if (el.width !== W || el.height !== HH) { el.width = W; el.height = HH; fd = null; } H = HH; oy = Math.round((HH - 270) / 2); }; medir();
      el.id = 'cpVinheta'; el.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:43;image-rendering:pixelated;background:' + N0[0]; raiz.appendChild(el);
      const soltar = () => { try { if (typeof pausarRender === 'function') pausarRender(false); } catch (e) { /* nada */ } }, sombra = (i) => { if (!i) return null; const c = document.createElement('canvas'); c.width = c.height = 80; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.shadowColor = 'rgba(0,0,0,.75)'; q.shadowBlur = 6; q.drawImage(i, 8, 8, 64, 64); return c; };
      const [ia, ib] = (await Promise.all([img(op.a && op.a.url), img(op.b && op.b.url)])).map(sombra), dur = op.dur || 8.4, titulo = Tx(TH.nome()).toUpperCase();
      const halo = document.createElement('canvas'); halo.width = halo.height = 128; { const q = halo.getContext('2d'), gr = q.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, M === OURO ? 'rgba(255,226,140,.8)' : 'rgba(225,245,255,.75)'); gr.addColorStop(0.5, M === OURO ? 'rgba(216,71,138,.28)' : 'rgba(90,190,220,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); }
      const fundoDe = (W, HT) => { if (fd) return fd; fd = document.createElement('canvas'); fd.width = W; fd.height = HT; const q = fd.getContext('2d'), gr = q.createRadialGradient(W / 2, HT / 2 - 18, 8, W / 2, HT / 2 - 18, Math.max(W, HT) * 0.72); gr.addColorStop(0, N0[3]); gr.addColorStop(0.42, N0[2]); gr.addColorStop(1, N0[0]); q.fillStyle = gr; q.fillRect(0, 0, W, HT); return fd; };
      const PAPEL = Array.from({ length: 80 }, (_, i) => ({ x: sorteio(i + 1), y: sorteio(i + 200), v: 16 + sorteio(i + 400) * 30, w: 2 + (sorteio(i + 500) > 0.6 ? 1 : 0), c: TH.papel[i % TH.papel.length], f: 1 + sorteio(i + 700) * 3, p: sorteio(i + 800) * 6.3 }));
      let larg = null; try { if (typeof pausarRender === 'function') pausarRender(true); } catch (e) { /* nada */ } const t0 = performance.now();   // a tela inteira é nossa: o 3D escondido não é desenhado
      await new Promise((ok) => {
        const desenhar = () => {
          const t = (performance.now() - t0) / 1000; if (t >= dur || (op.parar && op.parar())) { soltar(); ok(); return; } if (nQ++ % 20 === 0) medir(); const W = el.width, cx = W / 2, HT = H;
          g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(fundoDe(W, HT), 0, 0);
          { const cai = suave((t - 2.6) / 1.2); if (cai > 0) { g.globalAlpha = cai; for (const p of PAPEL) { const y = ((p.y * HT + t * p.v) % (HT + 10)) - 5; g.fillStyle = p.c; g.fillRect(Math.round(p.x * W + Math.sin(t * p.f + p.p) * 6), Math.round(y), Math.abs(Math.sin(t * p.f * 2 + p.p)) > 0.4 ? p.w : 1, p.w); } g.globalAlpha = 1; } }
          g.setTransform(1, 0, 0, 1, 0, oy); const h = 270, k1 = suave(t / 1.7), k2 = suave((t - 3.7) / 1.0), tam = (40 + 96 * k1) * (1 - 0.34 * k2), ly = h * (0.62 - 0.18 * k1 - 0.15 * k2);
          TH.fundo(g, t, W, h, cx, ly, tam, k1); { const hs = tam * (1.5 + 0.12 * Math.sin(t * 3.2)); g.save(); g.globalAlpha = k1 * 0.9; g.imageSmoothingEnabled = true; g.drawImage(halo, cx - hs / 2, ly - hs / 2, hs, hs); g.restore(); }
          g.save(); g.globalAlpha = k1; TH.escudo(g, cx, ly, tam, t * 0.35, Math.max(0, Math.sin(t * 2.4)), suave((t - 0.6) / 2)); g.restore();
          const nL = Math.floor(Math.max(0, t - 1.3) * 14);               // o nome, letra por letra
          if (nL > 0) {
            const ty = ly + tam * 0.5 + 18; let px = 19; g.font = fonte(px); if (!larg) { while (px > 9 && g.measureText(titulo).width > W - 24) { px--; g.font = fonte(px); } larg = { px, tudo: g.measureText(titulo).width, ch: [...titulo].map((c) => g.measureText(c).width) }; } g.font = fonte(larg.px); g.textAlign = 'left'; g.textBaseline = 'middle';
            const gt = g.createLinearGradient(0, ty - 10, 0, ty + 10); gt.addColorStop(0, M[0]); gt.addColorStop(0.55, M[1]); gt.addColorStop(1, M[2]); let xx = cx - larg.tudo / 2; for (let i = 0; i < Math.min(nL, titulo.length); i++) { const cai = (1 - suave((t - 1.3 - i / 14) / 0.25)) * 10; g.fillStyle = '#000'; g.fillText(titulo[i], xx + 1, ty + 2 - cai); g.fillStyle = gt; g.fillText(titulo[i], xx, ty - cai); xx += larg.ch[i]; }
          }
          const k3 = suave((t - 4.3) / 0.9);                              // os dois escudos, o "x" e a fase
          if (k3 > 0) {
            const ys = h * 0.73, dx = W * 0.26, lado = (im, nome, s) => { const x = cx + s * (dx + (1 - k3) * W * 0.5); g.fillStyle = M === OURO ? 'rgba(242,194,48,.14)' : 'rgba(150,220,240,.15)'; circ(g, x, ys - 8, 40); g.fill(); if (im) g.drawImage(im, Math.round(x - 40), Math.round(ys - 48)); g.font = fonte(9); g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(nome, x + 1, ys + 34, W * 0.44); g.fillStyle = M[0]; g.fillText(nome, x, ys + 33, W * 0.44); };
            lado(ia, ((op.a && op.a.nome) || '').toUpperCase(), -1); lado(ib, ((op.b && op.b.nome) || '').toUpperCase(), 1); g.globalAlpha = k3; g.font = fonte(22); g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText('x', cx + 1, ys - 6); g.fillStyle = M[1]; g.fillText('x', cx, ys - 8);
            g.font = fonte(9); const li = [op.fase, op.estadio].filter(Boolean).join(' · ').toUpperCase(), lw = Math.min(W - 8, g.measureText(li).width + 18); g.fillStyle = 'rgba(4,4,10,.72)'; g.fillRect(cx - lw / 2, h - 26, lw, 15); g.fillStyle = M[2]; g.fillRect(cx - lw / 2, h - 26, lw, 1); g.fillRect(cx - lw / 2, h - 12, lw, 1); g.fillStyle = M[0]; g.fillText(li, cx, h - 18, W - 20); g.globalAlpha = 1;
          }
          g.setTransform(1, 0, 0, 1, 0, 0); const esc = Math.max(1 - suave(t / 0.6), suave((t - dur + 0.45) / 0.45)); if (esc > 0) { g.fillStyle = 'rgba(0,0,0,' + esc.toFixed(3) + ')'; g.fillRect(0, 0, W, HT); } requestAnimationFrame(quadro);
        }, quadro = () => { try { desenhar(); } catch (e) { console.error('[Mundial de clubes] vinheta:', e); soltar(); ok(); } };   // um erro no desenho não prende a vinheta
        requestAnimationFrame(quadro);
      });
      return { fechar: () => { soltar(); if (el.parentNode) el.parentNode.removeChild(el); } };
    }
    return { id: TH.id, nome: () => Tx(TH.nome()), logo, logoURL, desenharLogo: TH.escudo, pano, tocar: TH.mus.tocar, parar: TH.mus.parar, preparar: TH.mus.preparar, intro, _t: { gravadas: TH.mus.gravadas } };
  }
  window.TemaInter = temaDe(TI); window.TemaMundialC = temaDe(TM); void X;
  window.FutebolJS = window.FutebolJS || {};
  window.FutebolJS.registrarFase && window.FutebolJS.registrarFase({ id: 'mundialTema', nome: 'Os temas dos Mundiais de clubes', nucleoMinimo: '7.5', iniciar: async () => {}, inter: window.TemaInter, mclub: window.TemaMundialC });
})();
