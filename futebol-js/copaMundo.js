/* ==============================================================================================================================
   copaMundo.js — (8.0.39, pedido do Herick) A COPA DO MUNDO: o que ela tem de próprio na tela e no som.
   - A competição em si (os 12 grupos, os melhores terceiros e o mata-mata até a final) fica no selecoes.js (o motor) e é jogada
     pelo livre.js (a partida livre) e pelo selecao.js (o modo história). Aqui ficam, do mesmo jeito do libertadores.js e do
     campeoes.js: o escudo da copa (logo: a taça dos dois braços segurando o globo, com as duas faixas verdes na base, dentro do aro
     dourado), a música (o "hino": tímpanos, caixa de marcha, metais, coral, cordas, flauta e harpa, tudo sintetizado, com melodia
     própria em ré maior), a vinheta de abertura (a noite azul com as estrelas piscando, o globo girando atrás da taça, os fachos de
     luz, o papel dourado caindo, o nome letra por letra e os dois escudos) e o pano redondo do círculo central.
   - A taça de verdade (o modelo 3D levantado na festa) e a premiação no palco ficam no festa.js (trofeu 'mundo', o.mundial).
   - O livre.js baixa este arquivo com Fases.carregar('copaMundo') e usa window.CopaMundo (intro, tocar, parar, preparar, pano,
     logoURL), pelo tema 'mundial' (J.tema). O serieb.js usa a mesma abertura nos jogos da Copa do modo história.
   DESEMPENHO: a vinheta é um canvas de 270 linhas (o 3D fica parado enquanto ela passa); o fundo, o brilho e os escudos são
   desenhados uma vez; a música é gravada antes (OfflineAudioContext) e toca como um som só.
   ============================================================================================================================== */
(() => {
  'use strict';
  const NOME = 'Copa do Mundo';
  const Tx = (s) => (typeof T === 'function' ? T(s) : s);
  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const OURO = ['#fff4c2', '#f2c230', '#c8901a', '#7a5210'], NOITE = ['#02040c', '#06122b', '#0a2550', '#124a86'];
  const PICADO = ['#f2c230', '#fff4c2', '#f4f4f0', '#c8901a', '#f2c230', '#2bb673', '#f4f4f0'];   // o papel da final é quase todo dourado e branco
  const VERDE = ['#3fd08a', '#1f8a4a', '#0e4a28'];                      // as duas faixas verdes da base da taça

  // ============================================================================================ O ESCUDO DA COPA
  //   O disco azul-noite com o aro dourado, as estrelas em volta (giram na vinheta), a taça dourada (dois braços que sobem em espiral
  //   da base e seguram o globo; as duas faixas verdes na base) e os ramos de louro. Desenhado em baixa resolução (pixel art).
  function ouro(g, x0, y0, x1, y1) { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, OURO[0]); gr.addColorStop(0.35, OURO[1]); gr.addColorStop(0.75, OURO[2]); gr.addColorStop(1, OURO[3]); return gr; }
  function estrela5(g, x, y, r, rot) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  }
  // desenha o escudo em g (centro cx, cy; tamanho s); giro: as estrelas girando (vinheta); brilho: o reflexo no globo (0 a 1)
  function desenharLogo(g, cx, cy, s, giro, brilho, semRaios) {
    const u = s / 100;
    g.save(); g.translate(cx - 50 * u, cy - 50 * u);
    if (!semRaios) {                                                     // as 12 estrelas em volta do aro
      g.fillStyle = ouro(g, 0, 0, 100 * u, 100 * u);
      for (let i = 0; i < 12; i++) { const a = (giro || 0) + i * Math.PI / 6; estrela5(g, 50 * u + Math.cos(a) * 45.5 * u, 50 * u + Math.sin(a) * 45.5 * u, (i % 2 ? 2.6 : 3.6) * u, a); }
    }
    g.fillStyle = ouro(g, 0, 12 * u, 0, 88 * u); g.beginPath(); g.arc(50 * u, 50 * u, 39 * u, 0, Math.PI * 2); g.fill();   // o aro
    g.fillStyle = NOITE[1]; g.beginPath(); g.arc(50 * u, 50 * u, 35 * u, 0, Math.PI * 2); g.fill();
    g.strokeStyle = OURO[2]; g.lineWidth = 1.2 * u; g.beginPath(); g.arc(50 * u, 50 * u, 32 * u, 0, Math.PI * 2); g.stroke();
    // os ramos de louro (as folhinhas dos dois lados, de baixo para cima)
    g.fillStyle = ouro(g, 20 * u, 40 * u, 80 * u, 80 * u);
    for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) {
      const a = Math.PI / 2 + sd * (0.42 + k * 0.27), x = 50 * u + Math.cos(a) * 27.5 * u, y = 52 * u + Math.sin(a) * 27.5 * u;
      g.save(); g.translate(x, y); g.rotate(a + sd * 0.9); g.beginPath(); g.ellipse(0, 0, 4 * u, 1.6 * u, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    // a taça: a base redonda com as duas faixas verdes, o corpo que afina na cintura e abre em dois braços, e o globo em cima
    g.fillStyle = ouro(g, 38 * u, 0, 62 * u, 0);
    g.beginPath(); g.moveTo(40 * u, 74 * u); g.lineTo(60 * u, 74 * u); g.lineTo(58.5 * u, 63 * u);
    g.quadraticCurveTo(54 * u, 58 * u, 54.5 * u, 52 * u); g.quadraticCurveTo(57 * u, 46 * u, 61 * u, 41 * u); g.lineTo(57 * u, 37 * u);
    g.quadraticCurveTo(50 * u, 47 * u, 43 * u, 37 * u); g.lineTo(39 * u, 41 * u); g.quadraticCurveTo(43 * u, 46 * u, 45.5 * u, 52 * u);
    g.quadraticCurveTo(46 * u, 58 * u, 41.5 * u, 63 * u); g.closePath(); g.fill();
    g.fillStyle = VERDE[1]; g.fillRect(40.6 * u, 65.2 * u, 18.8 * u, 2.2 * u); g.fillRect(40.2 * u, 69.6 * u, 19.6 * u, 2.2 * u);   // as faixas verdes
    g.fillStyle = VERDE[0]; g.fillRect(40.6 * u, 65.2 * u, 18.8 * u, 0.7 * u); g.fillRect(40.2 * u, 69.6 * u, 19.6 * u, 0.7 * u);
    g.strokeStyle = 'rgba(90,56,8,.75)'; g.lineWidth = 1 * u;           // as linhas dos dois braços subindo em espiral
    g.beginPath(); g.moveTo(44 * u, 62 * u); g.quadraticCurveTo(53 * u, 54 * u, 49 * u, 46 * u); g.stroke();
    g.beginPath(); g.moveTo(56 * u, 62 * u); g.quadraticCurveTo(47 * u, 55 * u, 52 * u, 47 * u); g.stroke();
    g.fillStyle = ouro(g, 39 * u, 20 * u, 61 * u, 44 * u); g.beginPath(); g.arc(50 * u, 32.5 * u, 10.5 * u, 0, Math.PI * 2); g.fill();   // o globo
    g.strokeStyle = 'rgba(90,56,8,.7)'; g.lineWidth = 0.9 * u;
    g.beginPath(); g.ellipse(50 * u, 32.5 * u, 10.5 * u, 3.4 * u, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(50 * u, 32.5 * u, 4.4 * u, 10.5 * u, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(50 * u, 22 * u); g.lineTo(50 * u, 43 * u); g.stroke();
    // o reflexo no globo
    g.fillStyle = 'rgba(255,250,220,' + (0.45 + 0.5 * (brilho || 0)) + ')';
    g.beginPath(); g.ellipse(45.5 * u, 28 * u, 3.2 * u, 1.9 * u, -0.7, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  const LOGOS = {};
  function logo(px) {
    px = px || 64; if (LOGOS[px]) return LOGOS[px];
    const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
    desenharLogo(g, px / 2, px / 2, px * 0.98, 0, 0);
    return (LOGOS[px] = c);
  }
  const URLS = {};
  const logoURL = (px) => URLS[px] || (URLS[px] = logo(px).toDataURL());

  // o pano redondo do círculo central: azul-noite com o aro dourado, as estrelas, a taça e o nome em volta
  function pano() {
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    const gr = g.createRadialGradient(N / 2, N / 2, 10, N / 2, N / 2, N / 2); gr.addColorStop(0, NOITE[3]); gr.addColorStop(0.6, NOITE[2]); gr.addColorStop(1, NOITE[0]);
    g.fillStyle = gr; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 1, 0, Math.PI * 2); g.fill();
    g.strokeStyle = OURO[1]; g.lineWidth = 5; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 6, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = OURO[2]; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 31, 0, Math.PI * 2); g.stroke();
    // a faixa de quadradinhos dourados e brancos em volta (entre os dois aros, embaixo do texto)
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = N / 2 - 12; g.fillStyle = PICADO[i % PICADO.length]; g.globalAlpha = 0.28; g.fillRect(N / 2 + Math.cos(a) * r - 2, N / 2 + Math.sin(a) * r - 2, 4, 4); }
    g.globalAlpha = 1;
    desenharLogo(g, N / 2, N / 2, 160, 0, 0.3);
    const txt = (Tx(NOME).toUpperCase() + ' · ').repeat(2);
    g.fillStyle = OURO[0]; g.font = "bold 16px 'Silkscreen', 'Courier New', monospace"; g.textAlign = 'center'; g.textBaseline = 'middle';
    const R = N / 2 - 18, n = txt.length;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; g.save(); g.translate(N / 2 + Math.cos(a) * R, N / 2 + Math.sin(a) * R); g.rotate(a + Math.PI / 2); g.fillText(txt[i], 0, 0); g.restore(); }
    return c;
  }

  // ============================================================================================ A MÚSICA (o "hino" da copa)
  //   Melodia e harmonia próprias, em ré maior, no clima de final de Copa: os tímpanos e a caixa de marcha, a fanfarra dos metais,
  //   o coral cantando o tema, a flauta dobrando por cima, as cordas e a harpa nos acordes, e os pratos. Duas partes:
  //     'intro' (≈ 8,4 s): os tímpanos e a caixa crescendo, a fanfarra dos metais e o coral (a vinheta).
  //     'hino'  (≈ 21 s): o coral e a flauta cantando o tema inteiro, terminando em ré maior com prato, bombo e harpa.
  //   Sai pelo volume de MÚSICA do jogo (Som.audio.musica) e respeita o mudo. Gravada antes (preparar), como a da Libertadores.
  const BPM = 96, BT = 60 / BPM;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const VOG = { a: [[800, 1, 7], [1150, 0.55, 9], [2800, 0.14, 13]], o: [[460, 1, 7], [820, 0.5, 8], [2830, 0.08, 13]], e: [[480, 1, 7], [1900, 0.45, 10], [2600, 0.12, 13]] };
  let MUS = null;
  function audio() { return typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio : null; }
  function impulso(c, seg) {
    const n = Math.floor(c.sampleRate * seg), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.8); }
    return b;
  }
  let RUIDO = null;
  function ruido(c) { if (!RUIDO || RUIDO.sampleRate !== c.sampleRate) { RUIDO = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = RUIDO.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return RUIDO; }
  function env(c, g, t, ataque, vol, fim, solta) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque);
    g.gain.setValueAtTime(vol, Math.max(t + ataque, fim - 0.04)); g.gain.exponentialRampToValueAtTime(0.0001, fim + solta);
  }
  function coro(c, dst, t, m, dur, vol, vog) {
    const f = hz(m), src = c.createGain(), e = c.createGain(), fim = t + dur; src.gain.value = 0.62;
    const os = [-10, 0, 9].map((d) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(src); return o; });
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 4.8 + Math.random() * 0.8; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.009, t + 0.45); lfo.connect(lg); for (const o of os) lg.connect(o.frequency);
    for (const [fr, gn, q] of VOG[vog || 'a']) { const bp = c.createBiquadFilter(), gg = c.createGain(); bp.type = 'bandpass'; bp.frequency.value = fr; bp.Q.value = q; gg.gain.value = gn; src.connect(bp); bp.connect(gg); gg.connect(e); }
    env(c, e, t, 0.12, vol, fim, 0.45); e.connect(dst);
    for (const o of os.concat(lfo)) { o.start(t); o.stop(fim + 0.55); }
  }
  function cordas(c, dst, t, m, dur, vol) {
    const f = hz(m), e = c.createGain(), lp = c.createBiquadFilter(), fim = t + dur; lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = 0.6;
    const os = [-6, 7].map((d) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); return o; });
    lp.connect(e); env(c, e, t, 0.28, vol, fim, 0.6); e.connect(dst);
    for (const o of os) { o.start(t); o.stop(fim + 0.7); }
  }
  function metal(c, dst, t, m, dur, vol) {
    const f = hz(m), e = c.createGain(), lp = c.createBiquadFilter(), fim = t + dur; lp.type = 'lowpass'; lp.Q.value = 1.3;
    lp.frequency.setValueAtTime(450, t); lp.frequency.exponentialRampToValueAtTime(2900, t + 0.07); lp.frequency.exponentialRampToValueAtTime(1600, t + 0.35);
    const o1 = c.createOscillator(), o2 = c.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f; o2.detune.value = 5;
    const g2 = c.createGain(); g2.gain.value = 0.3; o1.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(e); env(c, e, t, 0.04, vol, fim, 0.2); e.connect(dst);
    for (const o of [o1, o2]) { o.start(t); o.stop(fim + 0.3); }
  }
  // a flauta: o tom quase puro (seno + triângulo), o vibrato que chega depois e o sopro (ruído filtrado na nota)
  function flauta(c, dst, t, m, dur, vol) {
    const f = hz(m), e = c.createGain(), fim = t + dur;
    const o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain(); o1.type = 'sine'; o2.type = 'triangle'; o1.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = 0.18;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(0, t + 0.18); lg.gain.linearRampToValueAtTime(f * 0.012, t + 0.5);
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    o1.connect(e); o2.connect(g2); g2.connect(e);
    const s = c.createBufferSource(), bp = c.createBiquadFilter(), gs = c.createGain(); s.buffer = ruido(c); bp.type = 'bandpass'; bp.frequency.value = f * 1.5; bp.Q.value = 3; gs.gain.value = 0.25;
    s.connect(bp); bp.connect(gs); gs.connect(e);
    env(c, e, t, 0.07, vol, fim, 0.18); e.connect(dst);
    for (const o of [o1, o2, lfo]) { o.start(t); o.stop(fim + 0.25); }
    s.start(t, Math.random(), dur + 0.25);
  }
  // a harpa: a corda beliscada (o brilho do filtro cai rápido) em duas oitavas
  function belisca(c, dst, t, m, vol, dec) {
    const f = hz(m), e = c.createGain(), lp = c.createBiquadFilter(); dec = dec || 0.32;
    lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(700, t + dec);
    const o1 = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f * 2; o2.detune.value = 6; g2.gain.value = 0.25;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(e);
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(vol, t + 0.003); e.gain.exponentialRampToValueAtTime(0.0001, t + dec);
    e.connect(dst); for (const o of [o1, o2]) { o.start(t); o.stop(t + dec + 0.05); }
  }
  // o arpejo da harpa num acorde (uma nota a cada meia batida, subindo e descendo)
  function harpa(c, dst, t, notas, dur, vol, sobe) {
    const n = Math.floor(dur / (BT / 2)), seq = notas.concat(notas.slice(1, -1).reverse());
    for (let i = 0; i < n; i++) belisca(c, dst, t + i * BT / 2, seq[i % seq.length] + 12, vol * (sobe ? 0.4 + 0.6 * (i / n) : 1), 0.55);
  }
  // o bombo e a caixa: o couro grave (seno que desce) e, com "borda", a batida seca da caixa (ruído curto)
  function bombo(c, dst, t, vol, borda) {
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(borda ? 140 : 92, t); o.frequency.exponentialRampToValueAtTime(borda ? 110 : 52, t + 0.18);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + (borda ? 0.12 : 0.55));
    o.connect(g); g.connect(dst); o.start(t); o.stop(t + 0.6);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), gs = c.createGain(); s.buffer = ruido(c); f.type = borda ? 'highpass' : 'bandpass'; f.frequency.value = borda ? 2400 : 180; f.Q.value = 1;
    gs.gain.setValueAtTime(vol * (borda ? 0.5 : 0.35), t); gs.gain.exponentialRampToValueAtTime(0.0001, t + (borda ? 0.05 : 0.09)); s.connect(f); f.connect(gs); gs.connect(dst); s.start(t, Math.random(), 0.12);
  }
  // a marcha numa batida: o bombo no tempo, a caixa no contratempo; rufo = a caixa rufando no fim da batida (antes de uma entrada)
  function marcha(c, dst, t, vol, rufo) {
    bombo(c, dst, t, vol); bombo(c, dst, t + BT * 0.5, vol * 0.5, true);
    if (rufo) for (let k = 0; k < 4; k++) bombo(c, dst, t + BT * (0.5 + k * 0.125), vol * (0.3 + k * 0.1), true);
  }
  function prato(c, dst, t, vol, dur, sobe) {
    const s = c.createBufferSource(), hp = c.createBiquadFilter(), bp = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido(c);
    hp.type = 'highpass'; hp.frequency.value = 4400; bp.type = 'peaking'; bp.frequency.value = 8200; bp.gain.value = 6;
    if (sobe) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.05); }
    else { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
    s.connect(hp); hp.connect(bp); bp.connect(g); g.connect(dst); s.loop = true; s.start(t); s.stop(t + dur + 0.1);
  }
  function tambor(c, dst, t, m, vol, dec) {
    const f = hz(m); dec = dec || 1.6;
    for (const [k, v] of [[1, 1], [1.5, 0.3], [2.0, 0.12]]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * k * 1.05, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dec / k);
      o.connect(g); g.connect(dst); o.start(t); o.stop(t + dec + 0.05);
    }
  }
  // as notas MIDI usadas
  const N = { D2: 38, E2: 40, G2: 43, A2: 45, B2: 47, D3: 50, E3: 52, Fs3: 54, G3: 55, A3: 57, B3: 59, Cs4: 61, D4: 62, E4: 64, Fs4: 66, G4: 67, A4: 69, B4: 71,
    Cs5: 73, D5: 74, E5: 76, Fs5: 78, G5: 79, A5: 81, B5: 83, D6: 86, Fs6: 90, A6: 93 };
  const AC = { D: [N.D4, N.Fs4, N.A4, N.D5], G: [N.G3, N.B3, N.D4, N.G4], A: [N.A3, N.Cs4, N.E4, N.A4], Bm: [N.B3, N.D4, N.Fs4, N.B4], Em: [N.E3, N.G3, N.B3, N.E4] };
  function tocarIntro(c, dst, t0) {
    const b = (x) => t0 + x * BT;
    for (let x = 0; x < 4; x++) { tambor(c, dst, b(x), N.D2, 0.18 + x * 0.09, 1.4); marcha(c, dst, b(x), 0.08 + x * 0.04, x === 3); }   // os tímpanos e a caixa crescendo
    for (const m of [N.D3, N.A3]) cordas(c, dst, b(0), m, 4 * BT, 0.05);
    harpa(c, dst, b(0), AC.D, 4 * BT, 0.03, true); prato(c, dst, b(3), 0.06, BT, true);
    // a fanfarra: ré-ré-lá, fá sustenido-lá-ré (os metais em oitavas) com o coral por baixo
    tambor(c, dst, b(4), N.D2, 0.5, 2.2); prato(c, dst, b(4), 0.1, 3);
    [[4, N.D5, 0.5], [4.5, N.D5, 0.5], [5, N.A5, 1], [6, N.Fs5, 0.5], [6.5, N.A5, 0.5], [7, N.D6, 1]].forEach(([x, m, d]) => { metal(c, dst, b(x), m, d * BT, 0.09); metal(c, dst, b(x), m - 12, d * BT, 0.06); });
    for (const [m, v] of [[N.D4, 'o'], [N.A4, 'o'], [N.D5, 'o'], [N.Fs5, 'o']]) coro(c, dst, b(4), m, 4 * BT, 0.1, v);
    for (let x = 4; x < 8; x++) marcha(c, dst, b(x), 0.2, x === 7);
    harpa(c, dst, b(4), AC.D, 4 * BT, 0.03);
    // a subida final: sol, lá e o ré maior com tudo junto
    for (const [m, v] of [[N.G3, 'a'], [N.D4, 'a'], [N.G4, 'a'], [N.B4, 'a']]) coro(c, dst, b(8), m, 1.5 * BT, 0.1, v);
    for (const [m, v] of [[N.A3, 'a'], [N.E4, 'a'], [N.A4, 'a'], [N.Cs5, 'a']]) coro(c, dst, b(9.5), m, 1.5 * BT, 0.1, v);
    for (const [m, v] of [[N.D4, 'o'], [N.A4, 'o'], [N.Fs5, 'o'], [N.D5, 'o']]) coro(c, dst, b(11), m, 1.8 * BT, 0.12, v);
    metal(c, dst, b(8), N.B4, 1.5 * BT, 0.08); metal(c, dst, b(9.5), N.Cs5, 1.5 * BT, 0.08); metal(c, dst, b(11), N.D5, 1.8 * BT, 0.1); metal(c, dst, b(11), N.Fs5, 1.8 * BT, 0.07);
    flauta(c, dst, b(8), N.B5, 1.5 * BT, 0.05); flauta(c, dst, b(9.5), N.Cs5 + 12, 1.5 * BT, 0.05); flauta(c, dst, b(11), N.D6, 1.8 * BT, 0.06);
    harpa(c, dst, b(8), AC.G, 1.5 * BT, 0.03); harpa(c, dst, b(9.5), AC.A, 1.5 * BT, 0.03);
    for (let x = 8; x < 11; x++) marcha(c, dst, b(x), 0.22, x === 10);
    bombo(c, dst, b(11), 0.5); tambor(c, dst, b(11), N.D2, 0.45, 2.4); prato(c, dst, b(11), 0.09, 2.8);
    return 13.4 * BT;
  }
  function tocarHino(c, dst, t0) {
    const b = (x) => t0 + x * BT;
    // o tema (8 compassos de 4 batidas): [início em batidas, nota, duração]
    const S = [[0, N.A4, 1], [1, N.D5, 1.5], [2.5, N.E5, 0.5], [3, N.Fs5, 1],
      [4, N.G5, 1.5], [5.5, N.Fs5, 0.5], [6, N.E5, 1], [7, N.D5, 1],
      [8, N.B4, 1], [9, N.D5, 1], [10, N.Fs5, 1], [11, N.A5, 1],
      [12, N.G5, 2], [14, N.E5, 2],
      [16, N.A4, 1], [17, N.D5, 1.5], [18.5, N.E5, 0.5], [19, N.Fs5, 1],
      [20, N.A5, 1.5], [21.5, N.G5, 0.5], [22, N.Fs5, 1], [23, N.E5, 1],
      [24, N.D5, 1], [25, N.B4, 1], [26, N.E5, 1], [27, N.G5, 1],
      [28, N.Fs5, 1], [29, N.E5, 1], [30, N.D5, 4.5]];
    // os acordes: [início, acorde, baixo]
    const H = [[0, 'D', N.D3], [4, 'G', N.G2], [8, 'Bm', N.B2], [12, 'Em', N.E3], [14, 'A', N.A2], [16, 'D', N.D3], [20, 'Bm', N.B2], [22, 'G', N.G2], [24, 'Bm', N.B2], [26, 'Em', N.E3], [28, 'A', N.A2], [30, 'D', N.D3]];
    const fimDe = (i) => (i + 1 < H.length ? H[i + 1][0] : 34.5);
    for (const [x, m, d] of S) { coro(c, dst, b(x), m, d * BT, 0.15, x >= 28 ? 'o' : 'a'); flauta(c, dst, b(x), m + 12, d * BT, x >= 16 ? 0.045 : 0.03); }
    H.forEach(([x, ac, bx], i) => {
      const d = (fimDe(i) - x) * BT, A = AC[ac];
      coro(c, dst, b(x), A[1], d, 0.09, 'a'); coro(c, dst, b(x), A[2], d, 0.09, 'a'); coro(c, dst, b(x), bx + 12, d, 0.1, 'o');
      cordas(c, dst, b(x), bx, d, 0.06); cordas(c, dst, b(x), A[0], d, 0.035);
      harpa(c, dst, b(x), A, d, x >= 16 ? 0.03 : 0.022);
    });
    for (let x = 0; x < 30; x++) marcha(c, dst, b(x), x < 16 ? 0.14 : 0.2, x === 15 || x === 29);
    for (const [x, m, d] of S) if (x >= 16) { metal(c, dst, b(x), m - 12, d * BT, 0.06); metal(c, dst, b(x), m - 24, d * BT, 0.045); }
    for (const x of [0, 8, 16, 20, 24, 28]) tambor(c, dst, b(x), N.D2, 0.3, 1.8);
    prato(c, dst, b(15), 0.06, BT, true); prato(c, dst, b(16), 0.08, 2.5); prato(c, dst, b(29), 0.07, BT, true);
    bombo(c, dst, b(30), 0.55); tambor(c, dst, b(30), N.D2, 0.55, 3); prato(c, dst, b(30), 0.11, 4.2);
    metal(c, dst, b(30), N.D6, 4 * BT, 0.07); metal(c, dst, b(30), N.A5, 4 * BT, 0.05);
    [N.D6, N.Fs6, N.A6, N.Fs6, N.D6].forEach((m, i) => belisca(c, dst, b(30.5 + i * 0.25), m, 0.05, 0.5));
    return 35 * BT;
  }
  // A MÚSICA PRÉ-GRAVADA: cada parte é gravada UMA vez num OfflineAudioContext (preparar(), na tela do confronto) e toca como um
  //   buffer só (tocar ao vivo, com dezenas de osciladores de uma vez, engasga no celular). Se pedirem antes de ficar pronta,
  //   começa quando ficar, já no ponto certo; sem OfflineAudioContext, toca ao vivo.
  const PARTES = { intro: { f: tocarIntro, bt: 13.4 }, hino: { f: tocarHino, bt: 35 } };
  const BUF = {};
  let IMP = null;
  function cadeia(c, saida) {                                         // o barramento com a reverberação (um estádio grande à noite)
    const bus = c.createGain(), seco = c.createGain(), rev = c.createConvolver(), molhado = c.createGain();
    if (!IMP || IMP.sampleRate !== c.sampleRate) IMP = impulso(c, 2.6);
    rev.buffer = IMP; seco.gain.value = 0.78; molhado.gain.value = 0.5;
    bus.gain.value = 1; bus.connect(seco); bus.connect(rev); rev.connect(molhado); seco.connect(saida); molhado.connect(saida);
    return { bus, nos: [seco, rev, molhado] };
  }
  function gravar(parte) {
    if (BUF[parte]) return BUF[parte];
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
    try {
      const A = typeof Som !== 'undefined' && Som.audio ? Som.audio : null, sr = A ? A.ctx.sampleRate : 44100;
      const dur = PARTES[parte].bt * BT + 4, c = new OAC(2, Math.ceil(dur * sr), sr), k = cadeia(c, c.destination);
      PARTES[parte].f(c, k.bus, 0.02);
      const p = new Promise((ok) => {
        const fim = (b) => { BUF[parte] = b || null; ok(b || null); };
        c.oncomplete = (e) => fim(e.renderedBuffer);
        const r = c.startRendering(); if (r && r.then) r.then(fim, () => fim(null));
      });
      BUF[parte] = p; return p;
    } catch (e) { BUF[parte] = null; return null; }
  }
  function preparar() { const p = gravar('intro'); if (p && p.then) p.then(() => gravar('hino')); else gravar('hino'); }
  function tocar(parte) {
    const A = audio(); if (!A) return 0;
    parar(0.25);
    const c = A.ctx; try { if (c.state !== 'running') c.resume(); } catch (e) { /* nada */ }
    const saida = A.musica || A.mestre, dur = PARTES[parte].bt * BT;
    const pedido = c.currentTime, b = BUF[parte] || gravar(parte);
    if (b) {
      const g = c.createGain(); g.gain.value = 1; g.connect(saida);
      const eu = { bus: g, nos: [], src: null, fim: pedido + dur + 4 };
      MUS = eu;
      const soltar = (buf) => {
        if (!buf || MUS !== eu) return;
        const atraso = Math.max(0, c.currentTime - pedido);
        if (atraso >= buf.duration - 0.5) return;
        const s = c.createBufferSource(); s.buffer = buf; s.connect(g); s.start(c.currentTime + 0.03, atraso); eu.src = s;
        s.onended = () => { if (MUS === eu) MUS = null; desligar(eu); };
      };
      if (b.then) b.then(soltar); else soltar(b);
      return dur;
    }
    const k = cadeia(c, saida), t0 = c.currentTime + 0.06;
    PARTES[parte].f(c, k.bus, t0);
    const eu = { bus: k.bus, nos: k.nos, fim: t0 + dur + 3.5 };
    MUS = eu;
    setTimeout(() => { if (MUS === eu) MUS = null; desligar(eu); }, (dur + 4) * 1000);
    return dur;
  }
  function desligar(m) { try { if (m.src) m.src.stop(); } catch (e) { /* já parou */ } try { m.bus.disconnect(); for (const n of m.nos) n.disconnect(); } catch (e) { /* nada */ } }
  function parar(seg) {
    const m = MUS; if (!m) return; MUS = null;
    const A = typeof Som !== 'undefined' && Som.audio ? Som.audio : null, c = A ? A.ctx : null;
    if (!c) { desligar(m); return; }
    const t = c.currentTime, s = Math.max(0.05, seg == null ? 1.2 : seg);
    try { m.bus.gain.cancelScheduledValues(t); m.bus.gain.setValueAtTime(Math.max(0.0001, m.bus.gain.value), t); m.bus.gain.exponentialRampToValueAtTime(0.0001, t + s); } catch (e) { /* nada */ }
    setTimeout(() => desligar(m), (s + 0.2) * 1000);
  }

  // ============================================================================================ A VINHETA DE ABERTURA
  //   op = { a: { nome, url }, b: { ... } (mandante e visitante), fase (texto), estadio (texto), dur (segundos), parar: () => true
  //   quando o jogador tocou em PULAR }. A tela é desenhada em 270 linhas (pixel art), dentro do #raizJogo, e cobre o jogo:
  //   a noite azul com o brilho no meio, as estrelas piscando, o globo girando atrás da taça, os fachos de luz, o papel dourado
  //   caindo, o nome da copa letra por letra e os dois escudos entrando.
  function carregarImg(url) { return new Promise((ok) => { if (!url) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; }); }
  async function intro(op) {
    const raiz = document.getElementById('raizJogo') || document.body, el = document.createElement('canvas'), g = el.getContext('2d');
    let H = 270, oy = 0;
    const medir = () => {
      const r = raiz.getBoundingClientRect(), w = Math.max(1, r.width || innerWidth), h = Math.max(1, r.height || innerHeight), pr = w / h;
      let W = Math.round(270 * pr), HH = 270;
      if (W < 320) { W = 320; HH = Math.round(320 / pr); }
      if (el.width !== W || el.height !== HH) { el.width = W; el.height = HH; }
      H = HH; oy = Math.round((HH - 270) / 2);
    };
    medir();
    el.id = 'cpVinheta'; el.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:43;image-rendering:pixelated;background:#02040c';
    raiz.appendChild(el);
    const soltar = () => { try { if (typeof pausarRender === 'function') pausarRender(false); } catch (e) { /* nada */ } };
    const [ia0, ib0] = await Promise.all([carregarImg(op.a && op.a.url), carregarImg(op.b && op.b.url)]);
    // o que não muda de um quadro para o outro fica pronto antes: o fundo (por tamanho), o brilho da taça, os escudos com a sombra
    const comSombra = (img) => { if (!img) return null; const e = 64, c = document.createElement('canvas'); c.width = c.height = e + 16; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.shadowColor = 'rgba(0,0,0,.75)'; q.shadowBlur = 6; q.drawImage(img, 8, 8, e, e); return c; };
    const ia = comSombra(ia0), ib = comSombra(ib0);
    const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(255,230,150,.85)'); gr.addColorStop(0.45, 'rgba(120,190,255,.3)'); gr.addColorStop(1, 'rgba(60,140,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return c; })();
    let fundo = null;
    const fundoDe = (W, HT) => {
      if (fundo && fundo.width === W && fundo.height === HT) return fundo;
      fundo = document.createElement('canvas'); fundo.width = W; fundo.height = HT; const q = fundo.getContext('2d'), cx = W / 2;
      const gr = q.createRadialGradient(cx, HT / 2 - 18, 8, cx, HT / 2 - 18, Math.max(W, HT) * 0.72); gr.addColorStop(0, NOITE[3]); gr.addColorStop(0.42, NOITE[2]); gr.addColorStop(1, NOITE[0]);
      q.fillStyle = gr; q.fillRect(0, 0, W, HT); return fundo;
    };
    let larguras = null, nQ = 0;
    const dur = op.dur || 8.4, rnd = (n) => ((Math.sin(n * 91.17) * 43758.5453) % 1 + 1) % 1;
    const ESTRELAS = Array.from({ length: 70 }, (_, i) => ({ x: rnd(i + 31), y: rnd(i + 97), f: 0.8 + rnd(i + 53) * 2.4, ph: rnd(i + 11) * 6.3, g: rnd(i + 5) > 0.8 ? 2 : 1 }));   // o céu
    const CONF = Array.from({ length: 110 }, (_, i) => ({ x: rnd(i + 1), y0: rnd(i + 200), v: 18 + rnd(i + 400) * 30, w: 2 + Math.floor(rnd(i + 500) * 2), cor: i % 3 === 0 ? OURO[1] : PICADO[i % PICADO.length], f: 1 + rnd(i + 700) * 3, ph: rnd(i + 800) * 6.3 }));
    const fonte = (px) => "bold " + px + "px 'Silkscreen', 'Courier New', monospace";
    const titulo = Tx(NOME).toUpperCase();
    const suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    try { if (typeof pausarRender === 'function') pausarRender(true); } catch (e) { /* nada */ }   // a tela inteira é nossa: o 3D escondido não é desenhado
    const t0 = performance.now();
    await new Promise((ok) => {
      const quadro = () => { try { desenhar(); } catch (e) { console.error('[Copa do Mundo] vinheta:', e); soltar(); ok(); } };   // um erro no desenho não prende a vinheta (nem o 3D parado)
      const desenhar = () => {
        const t = (performance.now() - t0) / 1000;
        if (t >= dur || (op.parar && op.parar())) { soltar(); ok(); return; }
        if (nQ++ % 20 === 0) medir();                                    // (medir força o layout da página: a cada 20 quadros basta)
        const W = el.width, cx = W / 2, HT = H;
        g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
        g.drawImage(fundoDe(W, HT), 0, 0);
        // as estrelas do céu piscando
        for (const e of ESTRELAS) { const k = 0.35 + 0.65 * Math.abs(Math.sin(t * e.f + e.ph)); g.fillStyle = 'rgba(220,235,255,' + k.toFixed(2) + ')'; g.fillRect(Math.round(e.x * W), Math.round(e.y * HT * 0.8), e.g, e.g); }
        // o papel dourado caindo
        for (const p of CONF) {
          const y = ((p.y0 * HT + t * p.v) % (HT + 10)) - 5, x = p.x * W + Math.sin(t * p.f + p.ph) * 6;
          if (y < 40) continue;
          g.fillStyle = p.cor; g.fillRect(Math.round(x), Math.round(y), Math.abs(Math.sin(t * p.f * 2 + p.ph)) > 0.4 ? p.w : 1, p.w);
        }
        g.setTransform(1, 0, 0, 1, 0, oy);
        { const H = 270;
          // os fachos de luz subindo do chão (como os holofotes do estádio), balançando
          for (let i = 0; i < 6; i++) {
            const bx = cx + (i - 2.5) * W * 0.16, a = Math.sin(t * 0.7 + i * 1.3) * 0.28 + (i - 2.5) * 0.09;
            g.save(); g.translate(bx, H + 6); g.rotate(a); g.fillStyle = 'rgba(150,200,255,' + (0.05 + 0.03 * Math.sin(t * 1.4 + i)).toFixed(3) + ')';
            g.beginPath(); g.moveTo(-3, 0); g.lineTo(-26, -H * 1.2); g.lineTo(26, -H * 1.2); g.lineTo(3, 0); g.closePath(); g.fill(); g.restore();
          }
          // a taça: sobe de baixo crescendo, brilha e depois sobe para dar lugar aos escudos
          const k1 = suave(t / 1.7), k2 = suave((t - 3.7) / 1.0);
          const tam = (36 + 96 * k1) * (1 - 0.34 * k2), ly = H * (0.62 - 0.18 * k1 - 0.15 * k2);
          {                                                              // o globo girando atrás da taça (os meridianos passando)
            const rg = tam * 0.78; g.save(); g.globalAlpha = k1 * 0.5; g.strokeStyle = 'rgba(140,200,255,.9)'; g.lineWidth = 1;
            g.beginPath(); g.arc(cx, ly, rg, 0, Math.PI * 2); g.stroke();
            for (let m = 0; m < 6; m++) { const ph = ((t * 0.35 + m / 6) % 1) * Math.PI, rx = Math.abs(Math.cos(ph)) * rg; g.beginPath(); g.ellipse(cx, ly, Math.max(0.5, rx), rg, 0, 0, Math.PI * 2); g.stroke(); }
            for (const k of [-0.5, 0, 0.5]) { const yy = ly + k * rg, rx = Math.sqrt(1 - k * k) * rg; g.beginPath(); g.ellipse(cx, yy, rx, rx * 0.16, 0, 0, Math.PI * 2); g.stroke(); }
            g.restore();
          }
          { const hs = tam * (1.35 + 0.12 * Math.sin(t * 3.2)); g.save(); g.globalAlpha = k1 * 0.9; g.imageSmoothingEnabled = true; g.drawImage(halo, cx - hs / 2, ly - hs / 2, hs, hs); g.restore(); }   // o brilho da taça (sprite pronto)
          g.save(); g.globalAlpha = k1; desenharLogo(g, cx, ly, tam, t * 0.6, Math.max(0, Math.sin(t * 2.4))); g.restore();
          // o nome da copa (letra por letra, cada uma caindo no lugar) com o brilho passando
          const nL = Math.floor(Math.max(0, t - 1.3) * 12);
          if (nL > 0) {
            const ty = ly + tam * 0.5 + 18; g.font = fonte(19); g.textAlign = 'left'; g.textBaseline = 'middle';
            if (!larguras) larguras = { tudo: g.measureText(titulo).width, ch: [...titulo].map((c) => g.measureText(c).width) };   // a fonte não muda: mede uma vez
            const larg = larguras.tudo; let xx = cx - larg / 2;
            const gt = g.createLinearGradient(0, ty - 10, 0, ty + 10); gt.addColorStop(0, OURO[0]); gt.addColorStop(0.55, OURO[1]); gt.addColorStop(1, OURO[3]);
            for (let i = 0; i < Math.min(nL, titulo.length); i++) {
              const ch = titulo[i], wc = larguras.ch[i], ti = t - 1.3 - i / 12, cai = (1 - suave(ti / 0.25)) * 10;
              g.fillStyle = '#000'; g.fillText(ch, xx + 1, ty + 2 - cai);
              g.fillStyle = gt; g.fillText(ch, xx, ty - cai);
              xx += wc;
            }
            const bx = cx - larg / 2 + ((t * 0.8) % 1.7) / 1.7 * (larg + 60) - 30;
            g.save(); g.beginPath(); g.rect(bx, ty - 11, 10, 22); g.clip(); g.fillStyle = 'rgba(255,250,220,.85)'; g.textAlign = 'center'; g.fillText(titulo.slice(0, nL), cx - (larg - g.measureText(titulo.slice(0, nL)).width) / 2, ty); g.restore();
          }
          // os dois escudos entrando pelos lados, o "x" e a fase
          const k3 = suave((t - 4.3) / 0.9);
          if (k3 > 0) {
            const ys = H * 0.73, e = 64, dx = W * 0.26;
            const lado = (img, nome, s) => {
              const x = cx + s * (dx + (1 - k3) * W * 0.5);
              g.save(); g.fillStyle = 'rgba(150,200,255,.16)'; g.beginPath(); g.arc(x, ys - 8, e * 0.62, 0, Math.PI * 2); g.fill(); g.restore();
              if (img) g.drawImage(img, Math.round(x - e / 2) - 8, Math.round(ys - e / 2 - 8) - 8);   // (a sombra já vem no desenho)
              const mw = W * 0.44;
              g.font = fonte(9); g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText(nome, x + 1, ys + e / 2 + 2, mw); g.fillStyle = OURO[0]; g.fillText(nome, x, ys + e / 2 + 1, mw);
            };
            lado(ia, ((op.a && op.a.nome) || '').toUpperCase(), -1); lado(ib, ((op.b && op.b.nome) || '').toUpperCase(), 1);
            g.globalAlpha = k3; g.font = fonte(22); g.textAlign = 'center'; g.fillStyle = '#000'; g.fillText('x', cx + 1, ys - 6); g.fillStyle = OURO[1]; g.fillText('x', cx, ys - 8);
            g.font = fonte(9); const linha = [op.fase, op.estadio].filter(Boolean).join(' · ').toUpperCase();
            g.fillStyle = 'rgba(2,4,12,.7)'; const lw = Math.min(W - 8, g.measureText(linha).width + 18); g.fillRect(cx - lw / 2, H - 26, lw, 15);
            g.fillStyle = OURO[2]; g.fillRect(cx - lw / 2, H - 26, lw, 1); g.fillRect(cx - lw / 2, H - 12, lw, 1);
            g.fillStyle = OURO[0]; g.fillText(linha, cx, H - 18, W - 20); g.globalAlpha = 1;
          }
        }
        g.setTransform(1, 0, 0, 1, 0, 0);
        const esc = Math.max(1 - suave(t / 0.6), suave((t - dur + 0.45) / 0.45));
        if (esc > 0) { g.fillStyle = 'rgba(0,0,0,' + esc.toFixed(3) + ')'; g.fillRect(0, 0, W, HT); }
        requestAnimationFrame(quadro);
      };
      requestAnimationFrame(quadro);
    });
    return { fechar: () => { soltar(); if (el.parentNode) el.parentNode.removeChild(el); } };
  }

  // ============================================================================================ OS TEXTOS (en, es, it, fr)
  const TRAD = {
    'Copa do Mundo': ['World Cup', 'Copa del Mundo', 'Coppa del Mondo', 'Coupe du monde'],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];

  const API = { NOME, logo, logoURL, desenharLogo, pano, tocar, parar, preparar, intro, esperar, _som: { hz, audio, cadeia, coro, cordas, metal, flauta, belisca, bombo, prato, tambor },   /* (9.4.0) os instrumentos, para a música dos Mundiais de clubes (mundialTema.js) */ _t: { tocarIntro, tocarHino, gravadas: () => ({ intro: BUF.intro, hino: BUF.hino }) } };
  window.CopaMundo = API;
  if (window.FutebolJS && window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(Object.assign({ id: 'copaMundo', nome: 'Copa do Mundo', nucleoMinimo: '7.5', iniciar: async () => {} }, API));
})();
