/* =====================================================================
   FUTEBOL JS · animaisSons.js · (8.6.2) OS SONS DOS ANIMAIS E DO PARQUINHO
   ---------------------------------------------------------------------
   O pedido do Herick: "crie uns sons específicos para cada animal, e para quando interagimos também. Lembre de evitar o chiado e sons bugando".

   COMO É FEITO: cada voz é uma corda vocal (onda dente de serra com a altura da nota andando) passando por uma "boca" (dois ou três filtros que
     abrem e fecham), como nos bichos de verdade. O que é sopro ou mastigar usa um ruído GRAVE (sem os agudos, que são o chiado).
   POR QUE NÃO CHIA NEM ESTALA:
     · nada é sintetizado na hora: cada som é gravado uma vez (AudioJogo.gravar, fora da linha do tempo do jogo) e depois só toca pronto;
     · todo som nasce e morre em volume zero (subida de 10 ms ou mais, descida macia), então não tem estalo no começo nem no fim;
     · no máximo VOZES ao mesmo tempo e um intervalo mínimo entre dois iguais; o volume cai com a distância e, longe, ele nem é ligado;
     · o pico de todos é medido e igualado depois de gravado: nenhum passa do limite (não estoura) e nenhum some.
   QUEM CHAMA: animais.js (chácara e vacas) e parquinho.js. Devolve { tocar(nome, x, z, vol, rate), preparar(lista), calar(), pronto(nome) }.
   DESEMPENHO: grava um som por vez, só quando o jogador chega perto de quem faz aquele som; gravado, fica guardado até fechar o jogo.
   Não salva nada.
   ===================================================================== */
(function () {
  'use strict';
  const VOZES = 4, PRONTOS = new Map(), FILA = []; let gravando = false, ruido = null;
  // um ruído grave (ruído "marrom"): sem agudos, para sopro, asa e capim. É criado uma vez
  function grave(c) {
    if (!ruido) { const n = 22050, d = new Float32Array(n); let a = 0, r = 12345; for (let i = 0; i < n; i++) { r = (r * 1103515245 + 12345) & 0x7fffffff; a = a * 0.97 + (r / 0x7fffffff * 2 - 1) * 0.09; d[i] = a; } const k = 2000; for (let i = 0; i < k; i++) { const t = i / k; d[i] = d[i] * t + d[n - k + i] * (1 - t); } ruido = d.subarray(0, n - k); }   // o fim emenda no começo: repetindo, não estala
    const b = c.createBuffer(1, ruido.length, 22050); b.getChannelData(0).set(ruido); return b;
  }
  // uma curva suave que passa pelos valores de V, igualmente espaçados no tempo
  const noTempo = (p, t, dur, V, f) => { const n = Math.max(2, Math.ceil(dur * 120)), c = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / (n - 1) * (V.length - 1), k = Math.min(V.length - 2, Math.floor(u)), q = u - k, e = q * q * (3 - 2 * q); c[i] = (V[k] + (V[k + 1] - V[k]) * e) * (f ? f(i / (n - 1)) : 1); } p.setValueCurveAtTime(c, t, dur); };
  // UMA VOZ: t (quando), d (duração), f (altura ao longo do som), v (volume ao longo do som; começa e termina em zero), boca [[frequência ao longo do som, abertura, volume]],
  //   treme [vezes por segundo, quanto na altura, quanto no volume], onda, corte (o agudo máximo)
  function voz(c, dst, o) {
    const s = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), d = o.d, tr = o.treme; s.type = o.onda || 'sawtooth'; s.frequency.value = o.f[0];
    noTempo(s.frequency, o.t, d, o.f, tr ? (k) => 1 + Math.sin(k * d * 6.28318 * tr[0]) * tr[1] : null);
    g.gain.value = 0; noTempo(g.gain, o.t, d, [0].concat(o.v, 0), tr && tr[2] ? (k) => 1 - tr[2] * (0.5 + 0.5 * Math.sin(k * d * 6.28318 * tr[0] + 1.2)) : null);
    lp.type = 'lowpass'; lp.frequency.value = o.corte || 2600; lp.Q.value = 0.4; lp.connect(g); g.connect(dst);
    if (o.boca) for (const [fs, q, vol] of o.boca) { const b = c.createBiquadFilter(), h = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.value = fs[0]; if (fs.length > 1) noTempo(b.frequency, o.t, d, fs); h.gain.value = vol; s.connect(b); b.connect(h); h.connect(lp); } else s.connect(lp);
    s.start(o.t); s.stop(o.t + d + 0.02);
  }
  // UM SOPRO: o ruído grave passando por um filtro que anda; treme deixa "brrr" (o beiço do cavalo, a asa)
  function sopro(c, dst, o) {
    const s = c.createBufferSource(), b = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = grave(c); s.loop = true; s.playbackRate.value = o.r || 1; b.type = 'bandpass'; b.Q.value = o.q || 0.8; b.frequency.value = o.f[0]; if (o.f.length > 1) noTempo(b.frequency, o.t, o.d, o.f); l.type = 'lowpass'; l.frequency.value = o.corte || 1500; l.Q.value = 0.3;
    g.gain.value = 0; noTempo(g.gain, o.t, o.d, [0].concat(o.v, 0), o.treme ? (k) => 1 - o.treme[1] * (0.5 + 0.5 * Math.sin(k * o.d * 6.28318 * o.treme[0])) : null); s.connect(b); b.connect(l); l.connect(g); g.connect(dst); s.start(o.t, (o.de || 0) % 0.8); s.stop(o.t + o.d + 0.02);
  }
  const nota = (c, d, t, dur, f, v, onda) => voz(c, d, { t, d: dur, f, v, onda: onda || 'sine', corte: 4200 });

  // ================================================================ OS SONS: [segundos, volume, quem canta]
  const SONS = {
    // ---- a vaca: grave, boca abrindo devagar (mmm-uuu-ooo)
    vaca: [1.95, 0.9, (c, d) => { voz(c, d, { t: 0.02, d: 1.85, f: [104, 122, 150, 158, 150, 128, 96], v: [0.35, 0.8, 1, 1, 0.8, 0.4], boca: [[[230, 300, 470, 540, 470, 330], 3, 1], [[620, 760, 980, 900, 700], 5, 0.42], [[2100], 6, 0.06]], corte: 1700, treme: [5.2, 0.012, 0.08] }); }],
    vacaCurta: [1.05, 0.75, (c, d) => { voz(c, d, { t: 0.02, d: 0.95, f: [112, 128, 134, 120, 104], v: [0.6, 1, 0.9, 0.4], boca: [[[220, 270, 330, 280], 3, 1], [[640, 720, 640], 5, 0.25]], corte: 1200 }); }],
    // ---- a cabra: o "bééé" tremido
    cabra: [0.95, 0.8, (c, d) => { voz(c, d, { t: 0.02, d: 0.85, f: [300, 352, 362, 350, 330, 296], v: [0.9, 1, 0.95, 0.8, 0.45], boca: [[[560, 760, 780, 700], 4, 1], [[1500, 1750, 1650], 6, 0.55], [[2500], 8, 0.16]], treme: [10.5, 0.035, 0.62], corte: 2900 }); }],
    cabrito: [0.62, 0.7, (c, d) => { voz(c, d, { t: 0.02, d: 0.52, f: [470, 560, 566, 520, 450], v: [0.9, 1, 0.8, 0.4], boca: [[[820, 980, 900], 4, 1], [[1900, 2100], 6, 0.4]], treme: [12, 0.04, 0.55], corte: 3000 }); }],
    // ---- o cavalo: o relincho que desce tremendo, e o bufo
    cavalo: [1.75, 0.8, (c, d) => { voz(c, d, { t: 0.02, d: 1.5, f: [560, 860, 1010, 960, 840, 700, 560, 430, 320], v: [0.6, 1, 1, 0.9, 0.85, 0.7, 0.5, 0.25], boca: [[[900, 1250, 1200, 980, 760], 2.4, 1], [[2000, 2300, 1900], 5, 0.25]], treme: [11.5, 0.075, 0.42], corte: 2700 }); sopro(c, d, { t: 1.28, d: 0.42, f: [420, 300], v: [0.6, 0.5, 0.25], treme: [21, 0.8], corte: 900 }); }],
    bufo: [0.72, 0.7, (c, d) => { sopro(c, d, { t: 0.02, d: 0.6, f: [760, 620, 430], v: [0.5, 1, 0.85, 0.35], treme: [19, 0.85], corte: 1200, q: 1.1 }); voz(c, d, { t: 0.03, d: 0.5, f: [92, 86, 74], v: [0.05, 0.07, 0.03], corte: 420, treme: [19, 0, 0.7] }); }],
    // ---- a galinha: "có, có, có-cóóó", o susto e a conversa baixinha
    galinha: [1.25, 0.7, (c, d) => { const co = (t, f, l, v) => voz(c, d, { t, d: l, f: [f * 0.86, f * 1.1, f, f * 0.8], v: [v, v * 0.8, v * 0.35], boca: [[[760, 940, 820], 3.4, 1], [[1900], 6, 0.28]], corte: 2600 }); co(0.02, 430, 0.10, 0.7); co(0.22, 420, 0.10, 0.75); co(0.42, 440, 0.11, 0.8); voz(c, d, { t: 0.63, d: 0.52, f: [470, 640, 700, 610, 480, 400], v: [0.9, 1, 0.85, 0.5, 0.25], boca: [[[860, 1200, 1080, 860], 3.2, 1], [[2100], 6, 0.24]], corte: 2700 }); }],
    galinhaBaixa: [0.62, 0.55, (c, d) => { for (const [t, f] of [[0.02, 330], [0.19, 318], [0.37, 340]]) voz(c, d, { t, d: 0.13, f: [f * 0.9, f * 1.06, f * 0.9], v: [0.8, 0.7, 0.3], boca: [[[620, 720, 600], 3, 1]], corte: 1700 }); }],
    galinhaSusto: [1.0, 0.75, (c, d) => { for (const [t, f, l] of [[0.02, 620, 0.12], [0.17, 700, 0.12], [0.33, 760, 0.13], [0.5, 690, 0.42]]) voz(c, d, { t, d: l, f: [f * 0.8, f * 1.14, f, f * 0.72], v: [1, 0.9, 0.4], boca: [[[1050, 1400, 1150], 2.8, 1], [[2300], 6, 0.2]], corte: 2900 }); }],
    // ---- o galo: có-có-ri-cóóó
    galo: [2.15, 0.85, (c, d) => { const s = (t, l, f, v, bo) => voz(c, d, { t, d: l, f, v, boca: [[bo, 2.8, 1], [[2150], 6, 0.24]], corte: 3000 }); s(0.02, 0.20, [470, 610, 590, 560], [0.7, 0.8, 0.5], [820, 1050]); s(0.25, 0.17, [610, 680, 640], [0.8, 0.8, 0.5], [900, 1150]); s(0.45, 0.26, [720, 930, 960, 900], [0.9, 1, 0.8], [1250, 1550]); s(0.73, 1.32, [860, 1010, 1000, 970, 900, 760, 560, 420], [1, 1, 0.95, 0.9, 0.7, 0.45, 0.2], [1250, 1420, 1300, 1000, 760]); }],
    // ---- o pato (nasal) e o patinho (um pio)
    pato: [0.78, 0.7, (c, d) => { for (const [t, l, v] of [[0.02, 0.19, 1], [0.26, 0.17, 0.85], [0.48, 0.24, 0.7]]) voz(c, d, { t, d: l, f: [205, 236, 214, 176], v: [v, v * 0.95, v * 0.4], boca: [[[960, 1240, 1050], 3.6, 1], [[2250], 5, 0.4], [[430], 2, 0.35]], corte: 2800 }); }],
    patinho: [0.62, 0.55, (c, d) => { for (const [t, f] of [[0.02, 2050], [0.2, 2180], [0.39, 2000]]) voz(c, d, { t, d: 0.12, f: [f * 0.84, f * 1.18, f * 0.95], v: [0.9, 1, 0.3], onda: 'triangle', corte: 3200 }); }],
    // ---- o cachorro: au-au, o ganido de alegria e o ronco
    cachorro: [0.62, 0.9, (c, d) => { for (const [t, v] of [[0.02, 1], [0.31, 0.9]]) { voz(c, d, { t, d: 0.2, f: [250, 420, 380, 260, 190], v: [1, 0.95, 0.5, 0.18], boca: [[[560, 860, 700, 480], 2.2, 1], [[1500, 1750, 1300], 4, 0.4]], corte: 2500 }); sopro(c, d, { t, d: 0.12, f: [700, 480], v: [0.5 * v, 0.25 * v], corte: 1100 }); } }],
    ganido: [0.72, 0.6, (c, d) => { for (const [t, f] of [[0.02, 760], [0.36, 820]]) voz(c, d, { t, d: 0.3, f: [f, f * 1.36, f * 1.24, f * 0.8], v: [0.7, 1, 0.7, 0.25], onda: 'triangle', boca: [[[1000, 1300, 950], 1.4, 1], [[620], 1, 0.6]], corte: 2600 }); }],
    ronco: [1.7, 0.4, (c, d) => { sopro(c, d, { t: 0.02, d: 0.75, f: [180, 260, 200], v: [0.5, 1, 0.5], treme: [24, 0.6], corte: 480, q: 1.2 }); sopro(c, d, { t: 0.95, d: 0.7, f: [340, 240], v: [0.35, 0.4, 0.2], corte: 560 }); }],
    // ---- as interações
    carinho: [0.95, 0.35, (c, d) => { for (const t of [0.02, 0.45]) sopro(c, d, { t, d: 0.4, f: [380, 620, 420], v: [0.7, 1, 0.5], corte: 900, q: 0.6, de: t }); }],
    mastigar: [1.05, 0.5, (c, d) => { for (let i = 0; i < 4; i++) { const t = 0.02 + i * 0.25; sopro(c, d, { t, d: 0.09, f: [880, 620], v: [1, 0.4], corte: 1300, q: 1.6, de: i * 0.17 }); sopro(c, d, { t: t + 0.09, d: 0.08, f: [560, 420], v: [0.6, 0.25], corte: 900, q: 1.4, de: i * 0.11 }); } }],
    bicada: [0.42, 0.45, (c, d) => { for (const [t, f] of [[0.02, 520], [0.15, 470], [0.27, 545]]) nota(c, d, t, 0.07, [f, f * 0.72, f * 0.5], [1, 0.35, 0.08], 'triangle'); }],
    asas: [0.78, 0.6, (c, d) => { for (let i = 0; i < 7; i++) sopro(c, d, { t: 0.02 + i * 0.098, d: 0.09, f: [260, 420, 240], v: [1 - i * 0.1, 0.6 - i * 0.06], corte: 760, q: 0.7, de: i * 0.13 }); }],
    agua: [0.85, 0.5, (c, d) => { [[0.02, 420, 0.12], [0.11, 610, 0.1], [0.2, 500, 0.13], [0.34, 720, 0.1], [0.48, 560, 0.12], [0.6, 800, 0.09]].forEach(([t, f, l], i) => nota(c, d, t, l, [f, f * 1.28, f * 1.62], [1 - i * 0.12, 0.6 - i * 0.07, 0.12])); sopro(c, d, { t: 0.02, d: 0.5, f: [520, 380], v: [0.5, 0.35, 0.12], corte: 900 }); }],
    graos: [0.5, 0.4, (c, d) => { for (let i = 0; i < 7; i++) nota(c, d, 0.02 + i * 0.055 + (i % 3) * 0.012, 0.045, [900 + (i * 137) % 420, 640], [0.8 - i * 0.07, 0.2], 'triangle'); }],
    cascos: [0.62, 0.6, (c, d) => { for (const [t, f, v] of [[0.02, 210, 1], [0.13, 182, 0.75], [0.31, 224, 0.95], [0.42, 176, 0.7]]) { nota(c, d, t, 0.1, [f * 1.5, f, f * 0.66], [v, v * 0.35, v * 0.08], 'triangle'); } }],
    cabecada: [0.42, 0.85, (c, d) => { nota(c, d, 0.02, 0.32, [190, 104, 66, 54], [1, 0.55, 0.22, 0.06]); nota(c, d, 0.02, 0.11, [620, 340], [0.8, 0.2], 'triangle'); }],
    bola: [0.3, 0.6, (c, d) => { nota(c, d, 0.02, 0.2, [232, 170, 128, 112], [1, 0.4, 0.12, 0.04]); }],
    lancar: [0.42, 0.3, (c, d) => { sopro(c, d, { t: 0.02, d: 0.34, f: [300, 640, 380], v: [0.4, 1, 0.4], corte: 900, q: 1 }); }],
    porteira: [1.0, 0.4, (c, d) => { voz(c, d, { t: 0.02, d: 0.72, f: [142, 176, 158, 196, 168], v: [0.5, 0.8, 0.6, 0.8, 0.3], boca: [[[620, 760, 690, 820], 9, 1], [[1280], 9, 0.3]], treme: [17, 0.03, 0.5], corte: 1700 }); nota(c, d, 0.78, 0.18, [180, 120, 84], [0.8, 0.3, 0.06]); }],
    // ---- o parquinho
    rangido: [0.62, 0.34, (c, d) => { voz(c, d, { t: 0.02, d: 0.54, f: [228, 262, 292, 250], v: [0.5, 0.9, 0.8, 0.3], boca: [[[940, 1120, 1000], 10, 1], [[1720], 10, 0.22]], treme: [23, 0.025, 0.45], corte: 1900 }); }],
    tum: [0.4, 0.75, (c, d) => { nota(c, d, 0.02, 0.32, [128, 88, 60, 50], [0.8, 0.4, 0.15, 0.05]); nota(c, d, 0.02, 0.16, [330, 220, 160], [0.75, 0.25, 0.05], 'triangle'); sopro(c, d, { t: 0.02, d: 0.1, f: [420, 260], v: [0.5, 0.15], corte: 700 }); }],
    corrente: [0.5, 0.3, (c, d) => { voz(c, d, { t: 0.02, d: 0.42, f: [318, 352, 330], v: [0.6, 1, 0.5, 0.2], boca: [[[1240, 1400, 1260], 12, 1]], treme: [13, 0.02, 0.35], corte: 1900 }); }],
    vento: [0.9, 0.36, (c, d) => { sopro(c, d, { t: 0.02, d: 0.82, f: [240, 560, 260], v: [0.35, 1, 0.8, 0.3], corte: 820, q: 0.8 }); }],
    escorrega: [1.1, 0.42, (c, d) => { sopro(c, d, { t: 0.02, d: 1.0, f: [360, 520, 720, 560], v: [0.5, 0.8, 1, 0.5], corte: 1000, q: 0.8 }); }],
    degrau: [0.24, 0.4, (c, d) => { nota(c, d, 0.02, 0.16, [410, 330, 292], [1, 0.4, 0.1], 'triangle'); }],
    risada: [1.15, 0.5, (c, d) => { for (const [t, f, l] of [[0.02, 520, 0.14], [0.2, 600, 0.13], [0.37, 570, 0.13], [0.54, 540, 0.13], [0.72, 500, 0.3]]) voz(c, d, { t, d: l, f: [f * 0.92, f * 1.08, f * 0.86], v: [1, 0.8, 0.3], boca: [[[980, 1080, 900], 4, 1], [[1650], 6, 0.4], [[2700], 9, 0.1]], corte: 3000 }); }],
  };

  // grava um por vez; iguala o pico e garante o zero nas pontas (sem estalo)
  async function gravarUm(nome) {
    const [seg, , canta] = SONS[nome], A = window.AudioJogo; if (!A || !A.gravar) return null;
    const b = await A.gravar(seg, canta); if (!b) return null; const x = b.getChannelData(0), n = x.length, r = b.sampleRate, k = Math.floor(r * 0.008); let m = 0; for (let i = 0; i < n; i++) { const a = Math.abs(x[i]); if (a > m) m = a; } const g = m > 1e-5 ? 0.8 / m : 1; for (let i = 0; i < n; i++) x[i] *= g; for (let i = 0; i < k; i++) { x[i] *= i / k; x[n - 1 - i] *= i / k; } return b;
  }
  async function laco() { if (gravando) return; gravando = true; try { while (FILA.length) { const q = FILA.shift(); if (PRONTOS.has(q)) continue; let b = null; try { b = await gravarUm(q); } catch (e) { console.warn('[Animais] som', q, e); } PRONTOS.set(q, b); await new Promise((r) => setTimeout(r, 90)); } } finally { gravando = false; } }
  function preparar(L) { for (const q of L) if (SONS[q] && !PRONTOS.has(q) && !FILA.includes(q)) FILA.push(q); if (FILA.length) laco(); }

  function criar(api) {
    const { S } = api, vivas = new Set(), ultimo = {};
    // nome, onde (mundo da cidade; sem x: é o jogador), volume extra e a velocidade (1 = normal; menor = mais grave). Devolve true se tocou
    function tocar(nome, x, z, vol, rate) {
      const M = typeof Som !== 'undefined' ? Som : null, A = M && !M.mudo ? M.audio : null, J = S.jog; if (!A || !SONS[nome] || A.ctx.state !== 'running' || !J) return false; const b = PRONTOS.get(nome); if (b === undefined) { preparar([nome]); return false; } if (!b) return false;
      const dx = x == null ? 0 : x - J.x, dz = x == null ? 0 : z - J.z, d = Math.hypot(dx, dz), v = SONS[nome][1] * (vol == null ? 1 : vol) / (1 + (d / 7) * (d / 7)) * 0.34, c = A.ctx, t = c.currentTime; if (v < 0.006 || vivas.size >= VOZES || t - (ultimo[nome] || -9) < 0.11) return false; ultimo[nome] = t;
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = (rate || 1) * (0.96 + Math.random() * 0.08); g.gain.value = v; s.connect(g); let fim = g;
      if (d > 1.2 && c.createStereoPanner && S.cam) { const p = c.createStereoPanner(), sy = Math.sin(S.cam.yaw), cy = Math.cos(S.cam.yaw); p.pan.value = Math.max(-0.7, Math.min(0.7, (dx * cy - dz * sy) / d * 0.7)); g.connect(p); fim = p; }   // vem do lado certo da câmera
      fim.connect(A.efeitos || A.mestre); const q = { s, g }; vivas.add(q); s.onended = () => { vivas.delete(q); try { s.disconnect(); g.disconnect(); if (fim !== g) fim.disconnect(); } catch (e) { /* já saiu */ } }; s.start(t + 0.012); return true;
    }
    function calar() { for (const q of vivas) try { const c = q.g.context, t = c.currentTime; q.g.gain.setTargetAtTime(0, t, 0.03); q.s.stop(t + 0.2); } catch (e) { /* já parou */ } }
    return { tocar, preparar, calar, pronto: (n) => !!PRONTOS.get(n), _vivas: vivas };
  }
  window.FutebolJS.registrarFase({ id: 'animaisSons', nome: 'Os sons dos animais', nucleoMinimo: '8.4.2', iniciar: async () => {}, criar, _SONS: SONS, _gravar: gravarUm });
})();
