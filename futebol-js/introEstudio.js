/* =====================================================================
   FUTEBOL JS · introEstudio.js · (8.0.34, pedido do Herick) A PRIMEIRA INTRO: O ESTÚDIO (Atropos Moth Studio)
   ---------------------------------------------------------------------
   - A ordem ao abrir o jogo: ESTA intro (a mariposa-caveira, cerca de 13,6 s) -> a vinheta do Harbor (Abertura, jogo.js) -> a
     escolha do idioma. O jogo.js chama IntroEstudio.tocar(aoFim) no lugar onde chamava a Abertura; sem este arquivo, o Harbor
     abre direto como antes.
   - (8.0.35) QUEM CARREGA: o index.html traz este arquivo junto; aberto pelo carregador do Canva (que baixa só o jogo.js), o próprio
     jogo.js busca este arquivo (Fases.script) antes de chamar a intro. Antes disso, no Canva a intro nunca aparecia.
   - É a animação da página do Herick ("Atropos Moth Studio - intro"), sem mudar o desenho: a mariposa em quatro estilos (sprites de
     pixel art 128 x 128) com o zoom contínuo na caveira, a troca que estilhaça a prancha, o logo em pixel art com o nome e o voo de
     saída. Só mudou a moldura: uma tampa preta por cima de tudo (z-index 61, acima da tampa branca do Harbor), o palco 16:9 no
     tamanho da tela, sem o botão de repetir.
   - (8.0.38) SONS em 8 bits feitos na hora (sem arquivo): fundo dramático no zoom, fogo e whoosh nas trocas, bipes no logo e o bater
     das asas na saída. Como o som só toca depois de um toque, a intro espera o toque por até 5 s (igual ao Harbor).
   - (8.0.36) TELA CHEIA: o desenho nasce no formato da tela (sem faixas dos lados) e o relógio conta só os quadros desenhados, para
     a animação ir até o fim mesmo com o jogo carregando por trás.
   - Um toque (ou uma tecla) depois de 0,6 s pula para o Harbor. Sem som: o som do jogo continua acordando no Harbor.
   DESEMPENHO: os 4 sprites, a sombra e as runas são feitos uma vez; por quadro, só drawImage (e o quantizar de uma tela de 320 x 180
   no final). Nada fica rodando depois que a intro some (o canvas sai do DOM).
   ===================================================================== */
(function () {
  'use strict';
  var feito = false, rodando = false;
  function tocar(aoFim) {
    if (feito || rodando) { if (feito && aoFim) aoFim(); return; }
    rodando = true;
    var raiz = document.getElementById('raizJogo') || document.body;
    var el = document.createElement('div'); el.id = 'introEstudio';
    el.style.cssText = 'position:fixed;inset:0;z-index:61;background:#0c0a09;display:grid;place-items:center;overflow:hidden;touch-action:none;';
    var cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;background:#000;';   // (8.0.36) ocupa a tela toda
    el.appendChild(cv); raiz.appendChild(el);
    // (8.0.36) o desenho nasce no formato da tela (antes era sempre 16:9 e sobravam faixas pretas dos lados): 720 de altura e a largura
    //   que a tela pedir (ou 1280 de largura e mais altura, em tela mais quadrada). Múltiplos de 40 por causa dos blocos da troca.
    var lw = el.clientWidth || window.innerWidth || 1280, lh = el.clientHeight || window.innerHeight || 720, prop = lw / Math.max(1, lh);
    if (prop >= 16 / 9) { cv.height = 720; cv.width = Math.min(2400, Math.max(1280, Math.round(720 * prop / 40) * 40)); }
    else { cv.width = 1280; cv.height = Math.min(1600, Math.max(720, Math.round(1280 / prop / 40) * 40)); }
    var render;
    try { render = montar(cv); } catch (e) { console.warn('[Intro do estúdio]', e); render = null; }
    // (8.0.38) SOM: o navegador só deixa tocar depois de um toque. Igual ao Harbor: se o som ainda não foi liberado, a intro espera um
    //   toque (tela escura e um triângulo piscando embaixo) por até 5 s; sem toque, começa assim mesmo, sem som.
    var som = criarSom(); som.ligar();
    var raf = 0, fase = 'espera', limite = null;
    var comecar = function () { if (fase !== 'espera') return; som.ligar(); fase = 'anima'; clearTimeout(limite); };
    var g2 = cv.getContext('2d');
    var espera = function (ms) {
      g2.setTransform(1, 0, 0, 1, 0, 0); g2.fillStyle = '#0c0a09'; g2.fillRect(0, 0, cv.width, cv.height);
      if (Math.floor(ms / 400) % 2 === 0) { g2.fillStyle = '#efe6cf'; var e = cv.height / 135; for (var i = 0; i < 3; i++) g2.fillRect(Math.round(cv.width / 2 - e + i * e), Math.round(cv.height - 8 * e + i * e), Math.ceil(e), Math.ceil((5 - 2 * i) * e)); }
    };
    var terminar = function () {
      if (fase === 'fim') return; fase = 'fim'; cancelAnimationFrame(raf); clearTimeout(limite); feito = true; rodando = false; som.fim();
      el.removeEventListener('pointerdown', toque); window.removeEventListener('keydown', tecla);
      try { if (aoFim) aoFim(); } catch (e) { console.error(e); }
      el.style.transition = 'opacity 0.35s ease'; el.style.opacity = '0';   // (a tampa continua engolindo os toques enquanto some)
      setTimeout(function () { el.remove(); }, 450);
    };
    var engole = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
    ['click', 'pointerup', 'touchend', 'mousedown', 'mouseup'].forEach(function (tp) { el.addEventListener(tp, engole); });
    var toque = function (ev) { if (ev) { if (ev.isTrusted === false) return; ev.preventDefault(); ev.stopPropagation(); } som.ligar(); if (fase === 'espera') comecar(); else if (tAnim > 0.6) terminar(); };   // (8.0.36) só toque de verdade pula (o controle manda teclas de mentira)
    var tecla = function (ev) { if (ev.key === 'Tab' || ev.isTrusted === false) return; toque(null); };
    el.addEventListener('pointerdown', toque); window.addEventListener('keydown', tecla);
    ['touchend', 'click', 'pointerup'].forEach(function (tp) { el.addEventListener(tp, function () { som.ligar(); }); });   // o iPhone só acorda o áudio no touchend / click
    if (!render) { terminar(); return; }
    // (8.0.36) o relógio da intro conta só o tempo dos quadros desenhados (no máximo 0,1 s por quadro). Antes era o relógio do mundo:
    //   enquanto o jogo carregava por trás e travava a tela, o tempo corria, a animação pulava pedaços e o Harbor entrava antes do fim.
    var tAnim = 0, antes = null;
    var laco = function (agora) {
      if (fase === 'fim') return;
      if (fase === 'espera') { if (som.pronto()) comecar(); else { espera(agora); raf = requestAnimationFrame(laco); return; } }
      if (antes !== null) tAnim += Math.min(0.1, Math.max(0, (agora - antes) / 1000));
      antes = agora;
      var t = Math.min(tAnim, DUR);
      try { render(t); } catch (e) { console.warn('[Intro do estúdio]', e); terminar(); return; }
      som.quadro(t);
      if (t >= DUR) { setTimeout(terminar, 250); return; }
      raf = requestAnimationFrame(laco);
    };
    limite = setTimeout(comecar, 5000);
    raf = requestAnimationFrame(laco);
  }
  // ---------------------------------------------------------------- (8.0.38) os sons da intro, no jeito dos 8 bits
  // Tudo é feito na hora com o Web Audio (onda quadrada, triangular e chiado), sem arquivo de som. Para ficar "abafado" como console
  // antigo, a mistura passa por degraus (poucos níveis de volume, como som de 4-5 bits) e por um filtro que corta os agudos.
  // Os sons seguem o relógio da ANIMAÇÃO (o mesmo tAnim do desenho), não o relógio do mundo: se a tela travar, o som espera junto.
  //   0 a 6,3 s    fundo dramático (ré menor: baixo, arpejo e batida, crescendo com o zoom)
  //   1,42 s       a prancha queimando e estalando (primeira troca)
  //   3,2 e 4,8 s  um "whoosh" em cada troca de desenho
  //   6,3 s        batida seca: a música para e fica só uma nota grave, que vai sumindo enquanto o logo aparece
  //   6,75 s       a caveira encolhendo (notas descendo);  7,0 s  o contorno se desenhando (tiques subindo);  7,05 s  as letras (bipes)
  //   10,6 s       o título se fechando (bipes descendo) e, daí em diante, só o bater das asas, que vai embora com a mariposa
  function criarSom() {
    var ctx = null, entrada = null, saida = null, chiadoBuf = null, cues = [], prox = 0, batida = -1;
    var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };   // sorteio que sai sempre igual (os estalos são os mesmos toda vez)
    var volume = function () { try { if (localStorage.getItem('futebolJsMudo') === '1') return 0; var v = JSON.parse(localStorage.getItem('futebolJs.volumes.v1') || 'null'); if (v && v.mudo && v.mudo.geral) return 0; return 0.55 * (v && v.vol && isFinite(v.vol.geral) ? v.vol.geral : 1); } catch (e) { return 0.55; } };   // o mesmo volume GERAL das configurações (igual ao Harbor)
    function ligar() {
      try {
        if (!ctx) {
          var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
          try { ctx = new AC({ latencyHint: 0.07 }); } catch (e1) { ctx = new AC(); }   // (8.2.1) folga para não picotar enquanto o jogo carrega
          entrada = ctx.createGain(); entrada.gain.value = 1;
          var degraus = ctx.createWaveShaper(), curva = new Float32Array(1024), N = 14;   // 14 degraus para cada lado: o som fica "quadriculado"
          for (var i = 0; i < 1024; i++) { var x = i / 511.5 - 1; curva[i] = Math.round(x * N) / N; }
          degraus.curve = curva;
          var abafa = ctx.createBiquadFilter(); abafa.type = 'lowpass'; abafa.frequency.value = 2600; abafa.Q.value = 0.6;   // corta os agudos: alto-falante de TV velha
          saida = ctx.createGain(); saida.gain.value = volume();
          entrada.connect(degraus); degraus.connect(abafa); abafa.connect(saida); saida.connect(ctx.destination);
          // chiado de console antigo: cada valor sorteado é repetido por vários instantes (fica grosso, não um "shhh" limpo)
          var n = ctx.sampleRate | 0, d; chiadoBuf = ctx.createBuffer(1, n, ctx.sampleRate); d = chiadoBuf.getChannelData(0);
          var r = rng(77), val = 0; for (var k = 0; k < n; k++) { if (k % 5 === 0) val = r() * 2 - 1; d[k] = val; }
        }
        if (ctx.state !== 'running' && ctx.state !== 'closed') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
      } catch (e) { ctx = null; }
    }
    function pronto() { return !!ctx && ctx.state === 'running'; }
    // uma nota: tipo da onda, frequência do começo e do fim (desliza), duração, volume, atraso em segundos
    function nota(tipo, f0, f1, dur, vol, atraso) {
      var t = ctx.currentTime + 0.01 + (atraso || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.setValueAtTime(vol, t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(entrada); o.start(t); o.stop(t + dur + 0.03);
    }
    // um chiado filtrado: duração, volume, frequência do filtro no começo e no fim, largura (q), atraso, e em que ponto fica mais forte (0..1)
    function chiado(dur, vol, f0, f1, q, atraso, pico) {
      var t = ctx.currentTime + 0.01 + (atraso || 0), b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), pk = pico == null ? 0.1 : pico;
      b.buffer = chiadoBuf; b.loop = true; f.type = 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.max(0.005, dur * pk)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      b.connect(f); f.connect(g); g.connect(entrada); b.start(t, (t * 0.37) % 0.9); b.stop(t + dur + 0.03);
    }
    var em = function (t, f) { cues.push({ t: t, f: f }); };
    // ---- o fundo dramático: 32 passos de 0,2 s (4 compassos: Ré menor, Si bemol, Sol menor, Lá) que acabam junto com o zoom
    var P = 0.2, BAIXO = [146.83, 116.54, 98.0, 110.0];
    var ARP = [[293.66, 349.23, 440.0, 349.23, 293.66, 349.23, 440.0, 587.33], [293.66, 349.23, 466.16, 349.23, 293.66, 349.23, 466.16, 587.33],
               [293.66, 392.0, 466.16, 392.0, 293.66, 392.0, 466.16, 587.33], [277.18, 329.63, 440.0, 329.63, 554.37, 659.25, 880.0, 1108.73]];
    for (var st = 0; st < 32; st++) (function (st) {
      var comp = st >> 3, i = st & 7, cresc = 0.6 + 0.4 * st / 31;       // vai crescendo com o zoom
      em(st * P, function () {
        nota('square', ARP[comp][i], ARP[comp][i], 0.17, 0.085 * cresc);
        if (i % 2 === 0) nota('square', BAIXO[comp], BAIXO[comp], 0.36, 0.11 * cresc);
        if (i % 4 === 0 || (comp === 3 && i % 2 === 0)) nota('triangle', 170, 48, 0.13, 0.34 * cresc);   // a batida (no último compasso, em dobro)
      });
    })(st);
    // ---- primeira troca: a prancha pega fogo (chiado grave que cresce + estalos soltos + um tom caindo)
    em(1.42, function () {
      chiado(0.5, 0.32, 900, 260, 0.7, 0, 0.35); nota('square', 240, 55, 0.42, 0.07);
      var r = rng(31), a = 0; for (var k = 0; k < 16; k++) { a += 0.012 + r() * 0.04; chiado(0.018 + r() * 0.03, 0.22 + r() * 0.3, 2200 + r() * 1800, 1500, 2.5, a, 0.05); }
    });
    // ---- as outras trocas de desenho: um "whoosh" (chiado que varre de grave a agudo; na segunda, de agudo a grave)
    em(3.17, function () { chiado(0.34, 0.42, 420, 3400, 1.3, 0, 0.6); });
    em(4.77, function () { chiado(0.36, 0.42, 3200, 380, 1.3, 0, 0.5); });
    // ---- a caveira em pixel: batida seca; a música para e sobra uma nota grave que vai sumindo durante o logo
    em(6.3, function () {
      nota('triangle', 190, 40, 0.3, 0.5); chiado(0.3, 0.3, 700, 180, 0.8, 0, 0.03);
      nota('square', 146.83, 146.83, 0.5, 0.12); nota('square', 220.0, 220.0, 0.5, 0.09); nota('square', 293.66, 293.66, 0.5, 0.08);
      var t = ctx.currentTime + 0.3, g = ctx.createGain(), o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = o2.type = 'triangle'; o1.frequency.value = 146.83; o2.frequency.value = 220.5;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + 4.0);   // some antes de a mariposa sair
      o1.connect(g); o2.connect(g); g.connect(entrada); o1.start(t); o2.start(t); o1.stop(t + 4.1); o2.stop(t + 4.1);
    });
    // ---- a caveira encolhendo: escadinha de notas descendo
    em(6.75, function () { for (var k = 0; k < 8; k++) nota('square', 740 * Math.pow(0.86, k), 740 * Math.pow(0.86, k), 0.06, 0.1, k * 0.07); });
    // ---- o contorno se desenhando (tiques subindo) e as letras aparecendo (bipes de duas notas), fechando com um "plim"
    em(7.0, function () { for (var k = 0; k < 10; k++) nota('square', 330 * Math.pow(1.1, k), 330 * Math.pow(1.1, k), 0.035, 0.07, k * 0.06); });
    em(7.05, function () { for (var k = 0; k < 9; k++) nota('triangle', k % 2 ? 1568 : 1174.66, k % 2 ? 1568 : 1174.66, 0.045, 0.2, 0.02 + k * 0.061); });
    em(7.62, function () { nota('square', 880, 880, 0.08, 0.11); nota('square', 1174.66, 1174.66, 0.3, 0.11, 0.08); nota('triangle', 587.33, 587.33, 0.34, 0.2, 0.08); });
    // ---- a saída: o título se fecha (bipes descendo) e, quando ela decola, um sopro
    em(10.6, function () { for (var k = 0; k < 9; k++) nota('triangle', 1400 * Math.pow(0.9, k), 1400 * Math.pow(0.9, k), 0.045, 0.18, k * 0.088); });
    em(11.5, function () { chiado(0.55, 0.2, 500, 2000, 1.0, 0, 0.5); });
    cues.sort(function (a, b) { return a.t - b.t; });
    // chamado a cada quadro com o tempo da animação
    function quadro(t) {
      var ok = pronto();
      while (prox < cues.length && cues[prox].t <= t) { if (ok && t - cues[prox].t < 0.3) { try { cues[prox].f(); } catch (e) { /* sem esse som */ } } prox++; }
      // o bater das asas: um sopro curto a cada batida do desenho (a mesma conta do voo), mais fraco conforme ela se afasta
      var ex = t - 10.6; if (ex <= 0) return;
      var u = clamp((ex - 0.9) / 2.1), n = Math.floor(ex * (6 + 3 * u));
      if (n !== batida) { batida = n; if (ok && u < 0.93) { var v = clamp(ex / 0.3) * (1 - 0.8 * u); try { chiado(0.055, 0.5 * v, 520, 210, 0.9, 0, 0.15); nota('triangle', 150, 80, 0.045, 0.22 * v); } catch (e) { /* nada */ } } }
    }
    function fim() { try { if (ctx && saida) { saida.gain.setTargetAtTime(0, ctx.currentTime, 0.08); var c = ctx; setTimeout(function () { try { c.close(); } catch (e) { /* nada */ } }, 600); } } catch (e) { /* nada */ } ctx = null; }
    return { ligar: ligar, pronto: pronto, quadro: quadro, fim: fim };
  }

  var DUR = 13.6;

  // ---------------------------------------------------------------- a animação (a mesma da página do Herick)
  function montar(cv) {
    var W = cv.width, H = cv.height, ZOOM_END = 6.3, S0 = 55, S1 = 300;   // (8.0.36) o tamanho vem da tela
    var LW = W / 4, LH = H / 4, OX = (LW - 320) / 2, OY = (LH - 180) / 2;   // a tela pequena do final (era 320 x 180) e quanto o logo anda para ficar no meio
    var ctx = cv.getContext('2d');
    var lo = document.createElement('canvas'); lo.width = LW; lo.height = LH;
    var lx = lo.getContext('2d', { willReadFrequently: true });

    function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function ease(x) { x = clamp(x); return x * x * (3 - 2 * x); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

    // as formas da mariposa (unidades: a caveira no centro 0,0; a cabeça para cima)
    function forePath(c) { c.beginPath(); c.moveTo(0.4, -1.0); c.bezierCurveTo(2.0, -2.6, 4.2, -2.9, 5.4, -2.3); c.bezierCurveTo(5.3, -1.2, 4.2, 0.2, 2.6, 0.5); c.bezierCurveTo(1.6, 0.7, 0.9, 0.6, 0.4, 0.5); c.closePath(); }
    function hindPath(c) { c.beginPath(); c.moveTo(0.5, 0.3); c.bezierCurveTo(1.8, 0.2, 3.2, 0.4, 3.7, 1.0); c.bezierCurveTo(3.4, 2.0, 2.0, 2.4, 0.7, 1.9); c.closePath(); }
    function abdPath(c) { c.beginPath(); c.moveTo(-0.8, 0.9); c.bezierCurveTo(-1.1, 2.0, -0.6, 3.4, 0, 4.1); c.bezierCurveTo(0.6, 3.4, 1.1, 2.0, 0.8, 0.9); c.closePath(); }
    function antPath(c) { c.beginPath(); c.moveTo(0.2, -1.5); c.quadraticCurveTo(0.7, -2.3, 1.5, -2.5); }

    var mott = (function () { var r = rng(7), a = []; for (var i = 0; i < 70; i++) a.push([0.6 + r() * 4.6, -2.8 + r() * 3.3, 0.05 + r() * 0.14]); return a; })();

    function drawAbd(c, st, lw) {
      abdPath(c); c.fillStyle = st.hind; c.fill();
      c.save(); c.clip();
      c.fillStyle = st.dark;
      for (var j = 0; j < 6; j++) c.fillRect(-1.3, 1.3 + j * 0.48, 2.6, 0.2);
      c.fillStyle = st.spine; c.fillRect(-0.17, 0.8, 0.34, 3.4);
      c.restore();
      abdPath(c); c.strokeStyle = st.line; c.lineWidth = lw; c.stroke();
    }
    // st.fa / st.ha: quanto as asas anteriores / posteriores giram para trás (0 = abertas)
    function drawMoth(c, st, S) {
      var lw = st.lw / S, fa = st.fa || 0, ha = st.ha || 0, closed = fa > 0, i; c.lineJoin = 'round'; c.lineCap = 'round'; c.setLineDash([]);
      if (closed) drawAbd(c, st, lw);
      for (var side = 1; side >= -1; side -= 2) {
        c.save(); c.scale(side, 1);
        if (!st.hideHind) {
          c.save(); c.translate(0.5, 0.4); c.rotate(ha); c.translate(-0.5, -0.4);
          hindPath(c); c.fillStyle = st.hind; c.fill();
          c.save(); c.clip();
          c.strokeStyle = st.dark;
          c.lineWidth = 0.24; c.beginPath(); c.moveTo(0.8, 1.8); c.quadraticCurveTo(2.7, 2.0, 3.7, 0.95); c.stroke();
          c.lineWidth = 0.16; c.beginPath(); c.moveTo(0.7, 1.15); c.quadraticCurveTo(2.0, 1.35, 3.0, 0.55); c.stroke();
          c.lineWidth = lw * 0.6; c.strokeStyle = st.vein; c.beginPath();
          for (i = 0; i < 7; i++) { c.moveTo(0.5, 0.6); c.lineTo(3.8, 0.5 + i * 0.3); } c.stroke();
          c.restore();
          hindPath(c); c.strokeStyle = st.line; c.lineWidth = lw; c.stroke();
          c.restore();
        }
        c.save(); c.translate(0.5, -0.4); c.rotate(fa); c.translate(-0.5, 0.4);
        forePath(c); c.fillStyle = st.fore; c.fill();
        c.save(); c.clip();
        c.fillStyle = st.mott;
        for (i = 0; i < mott.length; i++) { c.beginPath(); c.ellipse(mott[i][0], mott[i][1], mott[i][2] * 1.8, mott[i][2], -0.4, 0, 6.2832); c.fill(); }
        c.strokeStyle = st.band; c.lineWidth = 0.1;
        for (i = 0; i < 4; i++) { var x0 = 1.5 + i * 0.95; c.beginPath(); c.moveTo(x0, -3); c.bezierCurveTo(x0 + 0.7, -2.0, x0 - 0.5, -0.8, x0 + 0.1, 0.9); c.stroke(); }
        c.lineWidth = lw * 0.6; c.strokeStyle = st.vein; c.beginPath();
        for (i = 0; i < 8; i++) { c.moveTo(0.5, -0.4); c.lineTo(5.6, -2.6 + i * 0.42); } c.stroke();
        c.restore();
        forePath(c); c.strokeStyle = st.line; c.lineWidth = lw; c.stroke();
        c.restore();
        antPath(c); c.strokeStyle = st.line; c.lineWidth = Math.max(lw, 0.07); c.stroke();
        c.restore();
      }
      if (!closed) drawAbd(c, st, lw);
      c.fillStyle = st.thorax; c.strokeStyle = st.line; c.lineWidth = lw;
      c.beginPath(); c.ellipse(0, -1.3, 0.42, 0.3, 0, 0, 6.2832); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, 0, 1.0, 1.2, 0, 0, 6.2832); c.fill(); c.stroke();
    }

    // os quatro estilos, cada um vira um sprite 128 x 128
    var STY = [
      { name: 'prancha', bg: '#e8dbbd', lw: 1.4, fore: '#4a4a2c', hind: '#e9b84a', dark: '#2b2616', band: '#e8e0c4', mott: '#5d5a34', vein: '#3d3b22', line: '#2a2414', thorax: '#23201a', spine: '#2b2616', bone: '#f3ecd8', socket: '#1b1812' },
      { name: 'aquarela', fa: 1.36, hideHind: 1, tilt: 0.3, bg: '#f3f0e8', lw: 1.2, fore: '#3a2a1c', hind: '#f0a62a', dark: '#1e1610', band: '#d9a441', mott: '#5a3a24', vein: '#2a1d14', line: '#15100b', thorax: '#17130f', spine: '#4a3a1c', bone: '#e8d9c2', socket: '#2a1d14' },
      { name: 'gravura', fa: 1.22, hideHind: 1, tilt: -0.62, bg: '#2a221d', lw: 1.6, fore: '#2a221d', hind: '#2a221d', dark: '#d9cdb8', band: '#d9cdb8', mott: '#3a302a', vein: '#6b6054', line: '#e6dcc8', thorax: '#2a221d', spine: '#d9cdb8', bone: '#e6dcc8', socket: '#2a221d' },
      { name: 'pintura', bg: '#0f1110', lw: 1.0, fore: '#6b4a36', hind: '#f5b81f', dark: '#3a2413', band: '#c9713a', mott: '#8a6a58', vein: '#4a3020', line: '#1a0f08', thorax: '#3d2a20', spine: '#5a3a1c', bone: '#f2a93a', socket: '#2a160a' },
    ];
    var SEG = [
      { t0: 0, t1: 1.6, ox: -150, oy: -60 },
      { t0: 1.6, t1: 3.2, ox: 130, oy: -170 },
      { t0: 3.2, t1: 4.8, ox: -150, oy: -150 },
      { t0: 4.8, t1: 6.3, ox: 110, oy: -50 },
    ];
    var U = 11.5, SPX = 64.5, SPY = 42;   // os pixels do sprite por unidade; a posição da caveira no sprite
    var SKULL = ['...BBBBBBB...', '..BBBBBBBBB..', '.BBBBBBBBBBB.', 'BBBBBBBBBBBBB', 'BBBBBBBBBBBBB', 'BBDDDBBBDDDBB', 'BBDDDBBBDDDBB', 'BBDDDBBBDDDBB', 'BBBBBBDBBBBBB', '.BBBBDDDBBBB.', '..BBBBBBBBB..', '..BDBDBDBDB..', '..BDBDBDBDB..', '...BBBBBBB...'];
    function stampSkull(c, x0, y0, p, bone, dark) {
      for (var j = 0; j < 14; j++) for (var i = 0; i < 13; i++) {
        var ch = SKULL[j][i]; if (ch === '.') continue;
        c.fillStyle = ch === 'B' ? bone : dark;
        var x = Math.round(x0 + i * p), y = Math.round(y0 + j * p); c.fillRect(x, y, Math.round(x0 + (i + 1) * p) - x, Math.round(y0 + (j + 1) * p) - y);
      }
    }
    function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    function quant(c, w, h, pal) {
      var im = c.getImageData(0, 0, w, h), d = im.data;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
        var best = 0, bd = 1e9; for (var k = 0; k < pal.length; k++) { var q = pal[k], e = (d[i] - q[0]) * (d[i] - q[0]) + (d[i + 1] - q[1]) * (d[i + 1] - q[1]) + (d[i + 2] - q[2]) * (d[i + 2] - q[2]); if (e < bd) { bd = e; best = k; } }
        d[i] = pal[best][0]; d[i + 1] = pal[best][1]; d[i + 2] = pal[best][2]; d[i + 3] = 255;
      }
      c.putImageData(im, 0, 0);
    }
    function mk() { var k = document.createElement('canvas'); k.width = 128; k.height = 128; return k; }
    function makeSprite(st) {
      var k = mk(), c = k.getContext('2d', { willReadFrequently: true });
      c.translate(SPX, SPY); c.rotate(st.tilt || 0); c.scale(U, U); drawMoth(c, st, U); c.setTransform(1, 0, 0, 1, 0, 0);
      var pal = [], seen = {}; for (var key in st) { var v = st[key]; if (typeof v === 'string' && v[0] === '#' && key !== 'bg' && !seen[v]) { seen[v] = 1; pal.push(hex(v)); } }
      quant(c, 128, 128, pal);
      stampSkull(c, 58, 35, 1, st.bone, st.socket);
      return k;
    }
    function makeShadow(sp) { var k = mk(), c = k.getContext('2d'); c.drawImage(sp, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#cfcabd'; c.fillRect(0, 0, 128, 128); return k; }
    function makeRunes() {
      var k = mk(), c = k.getContext('2d', { willReadFrequently: true }), r = rng(21); c.strokeStyle = '#8f8576'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(64, 64, 62, 0, 6.2832); c.moveTo(116, 64); c.arc(64, 64, 52, 0, 6.2832);
      for (var i = 0; i < 40; i++) {
        var a = i / 40 * 6.2832, px = 64 + Math.cos(a) * 57, py = 64 + Math.sin(a) * 57;
        for (var m = 0; m < 2; m++) { c.moveTo(px + (r() - 0.5) * 6, py + (r() - 0.5) * 6); c.lineTo(px + (r() - 0.5) * 6, py + (r() - 0.5) * 6); }
      }
      c.stroke(); quant(c, 128, 128, [hex('#8f8576')]); return k;
    }
    var SPR = [], SHADOW, RUNES;
    for (var si = 0; si < 4; si++) SPR.push(makeSprite(STY[si]));
    SHADOW = makeShadow(SPR[1]); RUNES = makeRunes();
    var dust = (function () { var r = rng(99), a = []; for (var i = 0; i < 70; i++) a.push([(r() - 0.5) * 16, (r() - 0.5) * 12, r()]); return a; })();

    var buf = document.createElement('canvas'); buf.width = W; buf.height = H; var bctx = buf.getContext('2d');
    var BL = 40, blk = (function () { var r = rng(5), a = []; for (var i = 0; i < (W / BL) * (H / BL); i++) a.push(r()); return a; })();
    // desenha o estilo i no instante t; punch amplia e treme a cena (usado na troca de maior efeito)
    function scene(c, i, t, punch) {
      var sg = SEG[i], conv = 1 - t / ZOOM_END;
      var S = S0 * Math.pow(S1 / S0, Math.pow(t / ZOOM_END, 1.6)) * (1 + 0.35 * punch), b = S / U;   // b = o tamanho de um pixel do sprite na tela
      var cx = Math.round(W / 2 + sg.ox * conv + punch * 40 * Math.sin(t * 90)), cy = Math.round(H / 2 + sg.oy * conv + punch * 30 * Math.cos(t * 70));
      c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
      c.fillStyle = STY[i].bg; c.fillRect(0, 0, W, H);
      var x0 = Math.round(cx - SPX * b), y0 = Math.round(cy - SPY * b), sz = Math.round(128 * b);
      if (i === 1) c.drawImage(SHADOW, x0 + Math.round(4 * b), y0 + Math.round(5 * b), sz, sz);
      else if (i === 2) c.drawImage(RUNES, Math.round(cx - 64 * b), Math.round(cy - 58 * b), sz, sz);
      else if (i === 3) {
        c.fillStyle = '#f5b81f';
        for (var k = 0; k < dust.length; k++) { var d = dust[k], yy = d[1] - t * 0.5 * (0.4 + d[2]); c.fillRect(Math.round(cx + d[0] * S), Math.round(cy + yy * S), Math.ceil(b), Math.ceil(b)); }
      }
      c.drawImage(SPR[i], x0, y0, sz, sz);
    }
    var TR0 = 1.42, TR1 = 1.84;
    function zoomFrame(t) {
      if (t >= TR0 && t < TR1) {
        // a troca 1 -> 2: a prancha se estilhaça em blocos a partir da caveira, com tranco de zoom e tremor
        var pr = (t - TR0) / (TR1 - TR0), cols = W / BL, rows = H / BL;
        scene(bctx, 0, t, 0); scene(ctx, 1, t, Math.pow(1 - pr, 2));
        for (var by = 0; by < rows; by++) for (var bx = 0; bx < cols; bx++) {
          var dx = (bx + 0.5) * BL - W / 2, dy = (by + 0.5) * BL - H / 2, th = 0.12 + 0.62 * Math.sqrt(dx * dx + dy * dy) / 734 + 0.2 * blk[by * cols + bx];
          if (pr < th) {
            var fall = Math.max(0, pr - th + 0.22) / 0.22, off = Math.round(fall * fall * 60 / 8) * 8;
            ctx.drawImage(buf, bx * BL, by * BL, BL, BL, bx * BL + Math.round(dx / 734 * off), by * BL + Math.round(dy / 734 * off + off * 0.5), BL, BL);
          } else if (pr < th + 0.07) { ctx.fillStyle = ((bx + by) & 1) ? '#efe6cf' : '#e3a82b'; ctx.fillRect(bx * BL, by * BL, BL, BL); }
        }
        if (pr < 0.12) { ctx.fillStyle = 'rgba(239,230,207,' + (0.8 * (1 - pr / 0.12)) + ')'; ctx.fillRect(0, 0, W, H); }
        return;
      }
      var i = t < TR1 ? 0 : 1; if (t >= SEG[2].t0) i = 2; if (t >= SEG[3].t0) i = 3;
      scene(ctx, i, t, 0);
      var dt = t - SEG[i].t0; if (i > 1 && dt < 0.08) { ctx.fillStyle = 'rgba(239,230,207,' + (0.55 * (1 - dt / 0.08)) + ')'; ctx.fillRect(0, 0, W, H); }
    }

    // o final em pixel art
    var PAL = [[12, 10, 9], [239, 230, 207], [227, 168, 43], [91, 68, 36]];
    var FONT = { A: '01110100011000111111100011000110001', T: '11111001000010000100001000010000100', R: '11110100011000111110101001001010001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', S: '01111100001000001110000010000111110', M: '10001110111010110101100011000110001', H: '10001100011000111111100011000110001', U: '10001100011000110001100011000101110', D: '11110100011000110001100011000111110', I: '11111001000010000100001000010011111', G: '01111100001000010111100011000101111', C: '01111100001000010000100001000001111', E: '11111100001000011110100001000011111', N: '10001110011010110101100111000110001' };
    function pixText(str, x, y, s, col, n) {
      lx.fillStyle = col;
      for (var i = 0; i < str.length && i < n; i++) { var g = FONT[str[i]]; if (g) { for (var p = 0; p < 35; p++) if (g[p] === '1') lx.fillRect(x + (p % 5) * s, y + ((p / 5) | 0) * s, s, s); } x += 6 * s; }
    }
    var SKSPR = document.createElement('canvas'); SKSPR.width = 13; SKSPR.height = 14; stampSkull(SKSPR.getContext('2d'), 0, 0, 1, 'rgb(239,230,207)', 'rgb(12,10,9)');
    // a rota do voo de saída (coordenadas da tela 320 x 180): uma curva suave passando por estes pontos
    var FLY = [[88, 82], [95, 70], [124, 57], [158, 63], [186, 44], [181, 19], [206, 9], [252, 26], [302, -8], [372, -72]];
    function flyAt(q) {
      var n = FLY.length - 1, f = clamp(q) * n, i = Math.min(n - 1, Math.floor(f)), w = f - i;
      var p0 = FLY[Math.max(0, i - 1)], p1 = FLY[i], p2 = FLY[i + 1], p3 = FLY[Math.min(n, i + 2)], o = [];
      for (var k = 0; k < 2; k++) o.push(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * w + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * w * w + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * w * w * w));
      return o;
    }
    function finalFrame(t) {
      var a = ease((t - ZOOM_END - 0.45) / 0.6), p = ease((t - ZOOM_END - 0.7) / 0.6);
      var px = lerp(lerp(S1 / U, 28, clamp((t - ZOOM_END) / 0.45)), 12, a);   // o tamanho na tela de cada pixel da caveira
      var cx = lerp(160, 88, a) + OX, cy = lerp(90, 82, a) + OY;
      // a saída: o logo parado 3 s, depois o título se fecha e a mariposa bate as asas e voa para fora (3 s)
      var ex = t - (ZOOM_END + 1.3 + 3), flap = 1, nmax = 18, ang = 0;
      if (ex > 0) {
        var amp = clamp(ex / 0.4), u = clamp((ex - 0.9) / 2.1), q = Math.pow(u, 1.5);
        var ph = ex * 6.2832 * (6 + 3 * u);                                   // bate as asas mais rápido depois de decolar
        flap = 1 - amp * 0.6 * (0.5 - 0.5 * Math.cos(ph));
        var voo = function (k) { var f = flyAt(k); return [f[0] + OX + k * k * OX * 1.6, f[1] + OY - k * k * OY * 1.6]; };   // (8.0.36) em tela mais larga ela voa mais longe, até sair
        var P = voo(q), P2 = voo(Math.min(1, q + 0.03)), P1 = voo(Math.max(0, q - 0.01));
        var crouch = 3 * Math.sin(clamp((ex - 0.5) / 0.4) * 3.1416) * (u > 0 ? 0 : 1);   // encolhe um pouco antes de sair
        cx = P[0]; cy = P[1] + crouch + amp * 1.6 * Math.sin(ph);              // cada batida de asa sacode o corpo
        var head = Math.atan2(P2[0] - P1[0], -(P2[1] - P1[1]));               // o corpo aponta para onde ela vai
        ang = head * ease(u / 0.14) + 0.07 * amp * Math.sin(ex * 13);
        nmax = 18 - Math.floor(clamp(ex / 0.8) * 18);
      }
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.fillStyle = 'rgb(12,10,9)'; lx.fillRect(0, 0, LW, LH);
      if (p > 0) {
        var Sm = 13; lx.save(); lx.translate(cx, cy); lx.rotate(ang); lx.translate(0, 6); lx.scale(Sm, Sm);
        lx.lineCap = 'butt'; lx.lineJoin = 'miter'; lx.lineWidth = 2.6 / Sm;
        for (var side = 1; side >= -1; side -= 2) {
          lx.save(); lx.scale(side * flap, 1);
          lx.strokeStyle = 'rgb(227,168,43)'; lx.setLineDash([p * 9.2, 60]); forePath(lx); lx.stroke();
          lx.strokeStyle = 'rgb(91,68,36)'; lx.setLineDash([p * 4.2, 60]); hindPath(lx); lx.stroke();
          lx.strokeStyle = 'rgb(227,168,43)'; lx.setLineDash([p * 2, 60]); antPath(lx); lx.stroke();
          lx.restore();
        }
        lx.strokeStyle = 'rgb(91,68,36)'; lx.setLineDash([p * 3.4, 60]); abdPath(lx); lx.stroke();
        lx.restore();
      }
      lx.fillStyle = 'rgb(12,10,9)'; lx.beginPath(); lx.ellipse(cx, cy, 13 * px / 8 + 3, 14 * px / 8 + 3, 0, 0, 6.2832); lx.fill();
      var im = lx.getImageData(0, 0, LW, LH), d = im.data;
      for (var i = 0; i < d.length; i += 4) {
        var best = 0, bd = 1e9; for (var c = 0; c < 4; c++) { var qq = PAL[c], e = (d[i] - qq[0]) * (d[i] - qq[0]) + (d[i + 1] - qq[1]) * (d[i + 1] - qq[1]) + (d[i + 2] - qq[2]) * (d[i + 2] - qq[2]); if (e < bd) { bd = e; best = c; } }
        d[i] = PAL[best][0]; d[i + 1] = PAL[best][1]; d[i + 2] = PAL[best][2]; d[i + 3] = 255;
      }
      lx.putImageData(im, 0, 0);
      var n = Math.min(nmax, Math.floor(clamp((t - ZOOM_END - 0.75) / 0.55) * 18));
      pixText('ATROPOS', 170 + OX, 60 + OY, 3, 'rgb(239,230,207)', n);
      pixText('GAME STUDIO', 170 + OX, 92 + OY, 2, 'rgb(227,168,43)', n - 7);
      if (n >= 18) { lx.fillStyle = 'rgb(91,68,36)'; lx.fillRect(170 + OX, 86 + OY, 123, 1); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(lo, 0, 0, W, H);
      if (ang) { ctx.save(); ctx.translate(Math.round(cx * 4), Math.round(cy * 4)); ctx.rotate(ang); ctx.drawImage(SKSPR, -6.5 * px, -7 * px, 13 * px, 14 * px); ctx.restore(); }
      else stampSkull(ctx, cx * 4 - 6.5 * px, cy * 4 - 7 * px, px, 'rgb(239,230,207)', 'rgb(12,10,9)');
      var dt = t - ZOOM_END; if (dt < 0.08) { ctx.fillStyle = 'rgba(239,230,207,' + (0.55 * (1 - dt / 0.08)) + ')'; ctx.fillRect(0, 0, W, H); }
    }
    return function (t) { if (t < ZOOM_END) zoomFrame(t); else finalFrame(Math.min(t, DUR)); };
  }

  window.IntroEstudio = { tocar: tocar, get ativa() { return rodando; } };
})();
