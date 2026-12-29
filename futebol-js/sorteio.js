/* =====================================================================
   FUTEBOL JS · sorteio.js · (9.2.0, pedido do Herick) O SORTEIO DA SAÍDA DE BOLA
   ---------------------------------------------------------------------
   - O PEDIDO: "Aproveita para adicionar o sorteio de saída em TODAS as partidas, não só se tiver casa e fora. Faça uma cutscene mais
     elaborada para o sorteio, já existe uma, mas antiga que sempre resulta em eu vencer."
   - Registrado com FutebolJS.registrarFase({ id: 'sorteio' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa é o
     SaidaBola (jogo.js), que decide quando a cena roda, guarda o resultado em G.saida (0 = o seu time, 1 = o outro) e dá a saída:
       · nas partidas com abertura (carreira, Copa do Mundo e partida livre) a cena é a última da abertura (livre.js, cenaSorteio);
       · nas outras (escola, sintético, futsal, várzea, torneios da cidade, peneira, seleção, Mestre de Clube) ela roda antes do apito.
     No 2º tempo sai quem não saiu no 1º (fimDoIntervalo). Quem entra do banco não vê a cena; a saída é sorteada do mesmo jeito.
   - O SORTEIO É DE VERDADE: 50% para cada lado, tirado na hora. Se você é o capitão (na carreira, só com a faixa; nas outras, sempre),
     você pede cara ou coroa e, ganhando, escolhe sair jogando ou sair no 2º tempo. Sem a faixa, quem pede é o capitão.
   - DUAS FORMAS: a MOEDA, com o árbitro, e o PAR OU ÍMPAR das peladas (escola, sintético e futsal sem campeonato).
   - AS PARTES (cada uma sorteada, sem repetir a última; futebolJs.sorteio.v1):
       encontro .. 0 a caminhada até o meio · 1 o aperto de mão · 2 a troca de flâmulas · 3 ninguém desvia o olhar · 4 a foto com a arbitragem
       moeda ..... 0 a câmera sobe com ela · 1 vista do alto · 2 ela escapa e cai no chão · 3 o tempo quase para e a câmera dá a volta
       quem ganhou 5 jeitos · quem perdeu 5 jeitos · o fim 3 jeitos
     Todas terminam com a moeda de perto, mostrando a face que caiu.
   - Um toque passa para a próxima parte; PULAR (ou Esc) corta tudo e o resultado sai na hora. Na escolha: toque, setas e Enter, ou o controle.
   - São os próprios jogadores e o árbitro da partida (os atos do vestiario.js). No fim a pose sai e o kickoff() devolve cada um ao lugar.
   - Salva só a lista das últimas cenas. DESEMPENHO: nenhum boneco novo; a moeda, a bola e as duas flâmulas (até 6 desenhos), descartadas no fim.
   - (9.5.0, pedido do Herick) A bola fica inteira em cima da grama, do lado do corpo do árbitro, e a foto tem mais espaço.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const t = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  const CHAVE = 'futebolJs.sorteio.v1';
  const TX = {
    e0: X('No centro do campo, a hora do sorteio', 'At the center spot, time for the toss', 'En el centro del campo, llega el sorteo', 'A centrocampo, è l’ora del sorteggio', 'Au centre du terrain, c’est l’heure du tirage au sort'),
    e1: X('O aperto de mão antes do jogo', 'The handshake before the game', 'El apretón de manos antes del partido', 'La stretta di mano prima della partita', 'La poignée de main avant le match'),
    e2: X('A troca de flâmulas', 'The exchange of pennants', 'El intercambio de banderines', 'Lo scambio dei gagliardetti', 'L’échange des fanions'),
    e3: X('Ninguém desvia o olhar', 'Nobody looks away', 'Nadie aparta la mirada', 'Nessuno distoglie lo sguardo', 'Personne ne baisse les yeux'),
    e4: X('A foto com a arbitragem', 'The photo with the officials', 'La foto con los árbitros', 'La foto con gli arbitri', 'La photo avec les arbitres'),
    p0: X('Quem sai com a bola? No par ou ímpar', 'Who kicks off? Odds or evens', '¿Quién saca? A pares o nones', 'Chi batte il calcio d’inizio? A pari o dispari', 'Qui engage ? À pair ou impair'),
    qual: X('Cara ou coroa?', 'Heads or tails?', '¿Cara o cruz?', 'Testa o croce?', 'Pile ou face ?'),
    qualP: X('Par ou ímpar?', 'Odds or evens?', '¿Pares o nones?', 'Pari o dispari?', 'Pair ou impair ?'),
    cara: X('Cara', 'Heads', 'Cara', 'Testa', 'Face'), coroa: X('Coroa', 'Tails', 'Cruz', 'Croce', 'Pile'),
    par: X('Par', 'Evens', 'Pares', 'Pari', 'Pair'), impar: X('Ímpar', 'Odds', 'Nones', 'Dispari', 'Impair'),
    pede: X('{0} pede: {1}', '{0} calls: {1}', '{0} pide: {1}', '{0} chiama: {1}', '{0} annonce : {1}'),
    ganhou: X('{0} ganhou o sorteio', '{0} won the toss', '{0} ganó el sorteo', '{0} ha vinto il sorteggio', '{0} a gagné le tirage au sort'),
    voce: X('Você ganhou o sorteio', 'You won the toss', 'Ganaste el sorteo', 'Hai vinto il sorteggio', 'Tu as gagné le tirage au sort'),
    ja: X('Sair jogando', 'Kick off now', 'Sacar ahora', 'Iniziare subito', 'Engager'), jaS: X('a bola é sua agora', 'the ball is yours now', 'la pelota es tuya ahora', 'la palla è tua adesso', 'le ballon est à toi maintenant'),
    dep: X('Sair no 2º tempo', 'Kick off the 2nd half', 'Sacar en el 2º tiempo', 'Iniziare nel 2º tempo', 'Attendre la 2e'), depS: X('o outro time começa', 'the other team starts', 'empieza el otro equipo', 'comincia l’altra squadra', 'l’autre équipe commence'),
    sai: X('{0} sai jogando', '{0} will kick off', '{0} saca del medio', '{0} batte il calcio d’inizio', '{0} donne le coup d’envoi'),
    prefere: X('{0} ganhou e prefere sair no 2º tempo: a bola é de {1}', '{0} won and will kick off the 2nd half: {1} start with the ball', '{0} ganó y prefiere sacar en el 2º tiempo: la pelota es de {1}', '{0} ha vinto e preferisce iniziare nel 2º tempo: palla a {1}', '{0} a gagné et préfère engager en 2e mi-temps : le ballon est à {1}'),
    pular: X('Pular', 'Skip', 'Saltar', 'Salta', 'Passer'),
  };

  // ================================================================== O QUE VALE NESTA PARTIDA
  const nomeTime = (k) => { try { return T(PARTIDA.timesObj[k].nome) || ''; } catch (e) { return ''; } };
  const naPelada = () => { const C = PARTIDA.competicao || {}; return PARTIDA.campo.estadio === 'society' && (C.tipo || 'amistoso') === 'amistoso' && !C.rodada; };   // sem campeonato: par ou ímpar
  const meuCapitao = () => { const u = PARTIDA.usuario || {}; return !!(user && user.team === 0 && !user.out && user.mesh && players.includes(user) && !G.espectador && u.capitao !== false); };
  function capitaoDe(time) {
    const L = TEAMS[time].filter((p) => !p.out && p.mesh), cm = time === 0 && PARTIDA.capId && L.find((p) => p.dados && p.dados.idM === PARTIDA.capId); if (cm) return cm; if (time === 0 && meuCapitao()) return user;   // capId: o capitão escolhido no Mestre de Clube
    const M = L.filter((p) => p.role !== 'GK' && !(p.isUser && time === 0)); return M.find((p) => p.dados && p.dados.capitao) || M.slice().sort((a, b) => ((b.dados && b.dados.media) || 0) - ((a.dados && a.dados.media) || 0))[0] || L[0];
  }
  const nomeDe = (p) => (p === user && !PARTIDA.controleTime && PARTIDA.usuario && PARTIDA.usuario.nome ? T(PARTIDA.usuario.nome) : p.name);
  // as partes não repetem a última vez
  function semRepetir(k, L) { let R = {}; try { R = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { R = {}; } const O = L.filter((x) => x !== R[k]), id = O.length ? O[Math.floor(Math.random() * O.length)] : L[0]; R[k] = id; try { localStorage.setItem(CHAVE, JSON.stringify(R)); } catch (e) { /* sem espaço: só repete mais */ } return id; }

  // ================================================================== OS DESENHOS (pixel)
  // a moeda: a cara é um rosto de perfil com o cabelo ao vento; a coroa, uma coroa com a bola embaixo. Serve para o 3D e para os botões
  const CARA = ['................', '.....######.....', '...##########...', '..############..', '..######....##..', '..#####......#..', '..####...##..#..', '..####.......##.', '..#####.......#.', '...####......#..', '....###...###...', '....###.....#...', '....####...##...', '...#######......', '..#########.....', '................'];
  const COROA = ['................', '................', '..#....##....#..', '..##..####..##..', '..############..', '..############..', '..#.##.##.##.#..', '..############..', '................', '.....######.....', '....##.##.##....', '....#..##..#....', '....########....', '....##.##.##....', '.....######.....', '................'];
  function pintaMoeda(g, n, face) {
    const c = n / 2, u = n / 22; g.clearRect(0, 0, n, n);
    for (const [r, cor] of [[1, '#8a6414'], [0.95, '#f2cf5a'], [0.82, '#c99a26'], [0.77, '#e8c040']]) { g.fillStyle = cor; g.beginPath(); g.arc(c, c, c * r, 0, PI * 2); g.fill(); }
    const D = face ? COROA : CARA, x0 = c - 8 * u; for (const [dx, cor] of [[u * 0.55, '#fff0b0'], [0, '#7a5410']]) { g.fillStyle = cor; D.forEach((l, y) => { for (let x = 0; x < 16; x++) if (l[x] === '#') g.fillRect(x0 + x * u + dx, x0 + y * u + dx, u + 0.6, u + 0.6); }); }
  }
  // a mão com n dedos levantados (o par ou ímpar)
  function pintaMao(g, n, esp, pele, borda) {
    const E = borda || '#2a1206'; g.clearRect(0, 0, 64, 64); g.save(); if (esp) { g.translate(64, 0); g.scale(-1, 1); }
    const r = (x, y, w, h) => { g.fillStyle = E; g.fillRect(x - 2, y - 2, w + 4, h + 4); }, c = (x, y, w, h) => { g.fillStyle = pele; g.fillRect(x, y, w, h); };
    const ds = [[36, 6, 8, 28], [26, 4, 8, 30], [16, 8, 8, 26], [46, 12, 8, 22]].slice(0, Math.min(4, n)), pol = n === 5, P = [16, 32, 38, 22]; r(...P); r(22, 52, 26, 12); for (const d of ds) r(...d); if (pol) r(4, 34, 14, 9);
    c(...P); c(22, 50, 26, 14); for (const d of ds) c(...d); if (pol) c(4, 34, 16, 9); g.fillStyle = 'rgba(0,0,0,.28)'; if (!pol) g.fillRect(20, 40, 20, 3); for (let i = n; i < 4; i++) { const x = [[36], [26], [16], [46]][i][0]; g.fillRect(x + 8, 33, 2, 10); }
    g.restore();
  }
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
  function textura(c) { const x = new THREE.CanvasTexture(c); x.magFilter = THREE.NearestFilter; return x; }
  function criarMoeda() {
    const faces = [0, 1].map((f) => new THREE.MeshLambertMaterial({ map: textura(tela(88, 88, (g) => { g.fillStyle = '#e8c040'; g.fillRect(0, 0, 88, 88); pintaMoeda(g, 88, f); })), emissive: 0x3a2c08 })), borda = new THREE.MeshLambertMaterial({ color: 0xc99a26, emissive: 0x2a1e04 });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.016, 20), [borda, faces[0], faces[1]]); m.rotation.order = 'YXZ'; m.frustumCulled = false; return m;
  }
  // a flâmula do clube: o pano em ponta com as cores, o escudo e a franja
  function criarFlamula(k) {
    const U = PARTIDA.uniformes[k], cv = tela(72, 96, (g) => {
      const pano = (a) => { g.beginPath(); g.moveTo(4 + a, 6); g.lineTo(68 - a, 6); g.lineTo(68 - a, 52); g.lineTo(36, 92 - a * 1.4); g.lineTo(4 + a, 52); g.closePath(); g.fill(); }; g.fillStyle = '#e8c040'; pano(0); g.fillStyle = U.camisa; pano(4); g.save(); pano(4); g.clip(); g.fillStyle = U.listra || U.gola || '#ffffff'; g.fillRect(4, 48, 64, 7); g.restore();
      g.fillStyle = '#5a3a1a'; g.fillRect(0, 2, 72, 5); try { desenharEmblema(g, 20, 12, 32, 32, PARTIDA.timesObj[k].emblema); } catch (e) { /* sem escudo */ }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshLambertMaterial({ map: textura(cv), alphaTest: 0.5, transparent: true, side: THREE.DoubleSide, emissive: 0x181818 })); m.frustumCulled = false; return m;
  }

  // ================================================================== OS SONS (o contexto do jogo): o tinido da moeda e o tique da contagem
  function som(tipo) {
    try {
      const A = typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio : null; if (!A || !A.ctx || A.ctx.state !== 'running') return; const c = A.ctx, t0 = c.currentTime + 0.02;
      for (const [q, f, d, v] of tipo === 'ting' ? [[0, 3140, 0.55, 0.05], [0, 4710, 0.35, 0.028], [0.01, 6280, 0.2, 0.014]] : tipo === 'cai' ? [[0, 2630, 0.16, 0.05], [0.09, 2800, 0.12, 0.03], [0.16, 2940, 0.1, 0.018]] : [[0, 620, 0.07, 0.05]]) {
        const o = c.createOscillator(), g = c.createGain(); o.type = tipo === 'tique' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + q); g.gain.linearRampToValueAtTime(v, t0 + q + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + q + d); o.connect(g).connect(A.saida || A.mestre || c.destination); o.start(t0 + q); o.stop(t0 + q + d + 0.03);
      }
    } catch (e) { /* sem som */ }
  }

  // ================================================================== A TELA: a legenda, o pular, a escolha e a conta dos dedos
  let ui = null;
  function css() {
    if (document.getElementById('srCss')) return; const st = document.createElement('style'); st.id = 'srCss';
    st.textContent = `
#srTela { position: absolute; inset: 0; z-index: 46; pointer-events: none; color: #fff; }
#srTela [hidden] { display: none !important; }
#srLeg { position: absolute; left: 50%; bottom: 20px; transform: translateX(-50%); box-sizing: border-box; max-width: calc(100% - 290px); padding: 6px 12px; background: rgba(8, 6, 4, .72); text-align: center; font: 700 14px/1.25 var(--font-display); letter-spacing: .05em; text-shadow: 0 2px 0 #000; }
#srLeg.forte { bottom: 50px; font-size: 30px; line-height: 1; letter-spacing: .1em; color: #ffe07a; text-transform: uppercase; padding: 9px 20px; }
#srPular { position: absolute; right: 14px; bottom: 14px; width: auto !important; min-width: 110px; min-height: 44px !important; --p: var(--p2, 2px) !important; font-size: 12px !important; pointer-events: auto; touch-action: none; }
#srEsc { position: absolute; left: 0; right: 0; bottom: 10px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
#srEsc > b { font: 700 16px/1.15 var(--font-display); letter-spacing: .05em; padding: 5px 12px; background: rgba(8, 6, 4, .72); text-shadow: 0 2px 0 #000; }
#srEsc > div { display: flex; gap: 10px; }
#srEsc .pxBtn { width: 186px !important; min-height: 62px !important; height: auto !important; padding: 5px 8px !important; --p: var(--p2, 2px) !important; display: flex; align-items: center; justify-content: center; gap: 9px; pointer-events: auto; touch-action: none; text-transform: none; }
#srEsc .pxBtn.on { outline: 3px solid #ffe07a; outline-offset: 1px; }
#srEsc canvas { width: 42px; height: 42px; flex: none; image-rendering: pixelated; }
#srEsc span { display: flex; flex-direction: column; gap: 3px; font: 700 14px/1.1 var(--font-display); text-align: left; min-width: 0; }
#srEsc small { font: 600 11px/1.15 var(--font-body); opacity: .92; }
#srConta { position: absolute; left: 50%; top: 3px; transform: translateX(-50%); display: flex; align-items: center; gap: 10px; padding: 1px 14px; font: 700 24px/1 var(--font-display); white-space: nowrap; }
#srConta canvas { width: 38px; height: 38px; image-rendering: pixelated; }
#srConta em { font-style: normal; color: #ffe07a; }
#srFlash { position: absolute; inset: 0; background: #fff; opacity: 0; }`;
    document.head.appendChild(st);
  }
  function abrirTela(aoPular) {
    css(); fecharTela(); ui = document.createElement('div'); ui.id = 'srTela'; ui.innerHTML = '<div id="srFlash"></div><div id="srConta" hidden></div><div id="srLeg" hidden></div><div id="srEsc" hidden></div><button type="button" id="srPular" class="pxBtn"></button>';
    (document.getElementById('raizJogo') || document.body).appendChild(ui); const b = ui.querySelector('#srPular'); b.textContent = T(TX.pular) + ' ▶'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); aoPular(); });
  }
  const fecharTela = () => { if (ui) ui.remove(); ui = null; };
  const el = (id) => (ui ? ui.querySelector('#' + id) : null);
  const legenda = (tx, forte) => { const e = el('srLeg'); if (!e) return; e.textContent = tx || ''; e.hidden = !tx; e.className = forte ? 'forte' : ''; };

  // ================================================================== A CENA
  let VS = null, atual = null;
  const poses = () => { const PO = VS.PO; if (PO.srPalma) return; const E = [0.05, 0.86, -0.4], pE = [-0.4, -0.4, -1], pD = [-0.3, -0.8, 1]; Object.assign(PO, {
    srPalma: (c) => ({ lean: -0.04, cab: -0.2, mD: [0.46, 1.12 + sin(c * 1.6) * 0.006, 0.05], pD, mE: E, pE }),                                             // a moeda na palma, à mostra
    srExplica: (c) => { const q = sin(c * 2.6) * 0.09; return { lean: -0.05, cab: -0.04, vira: sin(c * 1.5) * 0.4, mD: [0.46, 1.12, 0.05], pD, mE: [0.4, 1.12 + Math.abs(q), -0.3 + q], pE: [-0.2, -0.8, -0.8] }; },
    srLanca: (c, a, l) => { const d = suave(l / 0.28), s = suave((l - 0.3) / 0.13), v = suave((l - 0.6) / 0.5); return { lean: -0.04 - 0.05 * d + 0.07 * s, cab: 0.02, mD: [0.46 - 0.04 * s, 1.12 - 0.16 * d + mix(0.52 * s, 0.16, v), 0.05], pD, mE: E, pE }; },   // o impulso: desce, joga e espera
    srCobre: (c, a, l) => { const k = suave(l / 0.18); return { lean: -0.06, cab: -0.24, mD: [0.42, 1.12, 0.03], pD, mE: [mix(0.1, 0.42, k), mix(0.9, 1.19, k), mix(-0.36, -0.0, k)], pE: [-0.2, -0.7, -1] }; },                 // pegou e tampou com a outra mão
    srAbre: (c, a, l) => { const k = suave(l / 0.25); return { lean: -0.08, cab: -0.3, mD: [0.42, 1.12, 0.03], pD, mE: [mix(0.42, 0.22, k), mix(1.19, 1.0, k), mix(-0.0, -0.36, k)], pE: [-0.2, -0.7, -1] }; },
    srOlhaChao: (c) => ({ lean: -0.34, cab: -0.3, mE: [0.32, 0.72, -0.3], mD: [0.32, 0.72, 0.3], lLz: 0.12, lRz: 0.12, jL: -0.24, jR: -0.24 }),
    srBola: (c) => ({ lean: -0.02, cab: 0.02, mE: [0.05, 0.86, -0.4], pE, mD: [0.1, 0.76, 0.56], pD: [-0.5, -0.4, 1] }),                                    // a bola embaixo do braço
    srFlam: (c, a) => ({ lean: -0.04, cab: -0.08, mD: [0.3 + 0.16 * (a.dar || 0), 1.14, 0.16 - 0.1 * (a.dar || 0)], pD: [-0.3, -0.8, 0.9], mE: E, pE }),
    srPe: (c) => ({ lean: 0.02, cab: 0.03, lRz: 1.55, jR: -1.05, mE: [0.04, 0.9, -0.36], pE: [-0.4, 0, -1], mD: [0.04, 0.9, 0.36], pD: [-0.4, 0, 1] }),       // o pé em cima da bola, mãos na cintura; (9.5.0) a bola inteira em cima da grama e a sola em cima dela (ela ficava metade enterrada e o pé entrava nela)
    srPar: (c, a, l) => { const w = lim(l / 0.5, 0, 2.999), q = w - Math.floor(w), k = l < 1.5 ? sin(q * PI) * 0.24 : 0, f = suave((l - 1.5) / 0.12); return { lean: -0.08 - 0.06 * f, cab: -0.1, mD: [mix(0.36, 0.5, f), mix(0.98 + k, 1.1, f), 0.08], pD: [-0.2, -0.9, 0.8], mE: [-0.2, 0.92, -0.16], pE: [-1, 0, -0.8] }; },   // conta três vezes e mostra a mão (a outra nas costas)
  }); };
  // a mão de um ator num ponto do mundo (o aperto de mão)
  function maoEm(a, lado, wx, wy, wz, k) {
    const dx = wx - a.x, dz = wz - a.z, c = cos(a.ang), s = sin(a.ang), e = a.m.raiz.scale.y || 1, b = lado > 0 ? a.m.bracoD : a.m.bracoE, r = VS._t.ik(lado, [(dx * c + dz * s) / e, wy / e, (-dx * s + dz * c) / e], [-0.2, -0.8, lado * 0.7]), q = suave(k), cot = b.cotovelo ? b.cotovelo.rotation : { x: 0, z: 0 };
    b.rotation.set(mix(b.rotation.x, r[1], q), 0, mix(b.rotation.z, r[0], q)); usarCotovelo(b, mix(cot.x, r[2], q) || 0.001, mix(cot.z, r[3], q) || 0.001);
  }

  // Monta a cena e já a põe na tela (o primeiro quadro), com o relógio andando. Quem chama abre o preto por cima e espera o .fim, que
  //   devolve quem sai com a bola (0 ou 1). op: { curto: só a parte da moeda, encontro, lanca, forma, face: escolhas para os testes }
  async function montar(op) {
    op = op || {}; VS = VS || await Fases.carregar('vestiario'); poses(); if (atual) atual.fechar();
    const peq = PARTIDA.criancas ? 1 : 0, forma = op.forma || (naPelada() ? 'par' : 'moeda'), eu = meuCapitao(), c0 = capitaoDe(0), c1 = capitaoDe(1), ref = officials.find((o) => o.role === 'REF' && o.mesh), ARs = officials.filter((o) => o.role === 'AR' && o.mesh && PARTIDA.regras.impedimento);
    if (!c0 || !c1 || !ref) throw new Error('faltou alguém para o sorteio');
    const Q = { T: 0, off: 0, vivo: true, pulou: false, toque: false }, A = [], extras = [], est0 = G.state, vis = [ball.mesh.visible, ball.shadow.visible, ball.hidden], semN = G.semNomes;
    const anel = [userRing, targetRing, dribbleRing, aimArrow].filter(Boolean), escC = c0.mesh.raiz.scale.y || 1, HM = 1.42 * escC;   // HM: a altura do rosto
    const ator = (p, x, z, ang) => { const a = VS.ator(p.mesh, x, z, ang); a.p = p; a.esc = p.mesh.raiz.scale.y || 1; p.mesh.raiz.visible = true; a.grupo = A; A.push(a); return a; };   // (9.5.0) a.grupo: um não passa por dentro do outro (vestiario.js)
    const novo = (o) => { extras.push(o); scene.add(o); return o; };
    G.state = 'menu'; G.semNomes = true; ball.hidden = true; ball.mesh.visible = ball.shadow.visible = false; for (const o of anel) o.visible = false; setLetterbox(true);

    // ---- quem está em campo: os dois no meio, o árbitro atrás da moeda e o resto de cada time do seu lado, se mexendo (ninguém parado)
    const R = ator(ref, 0, forma === 'par' ? 1.9 : 0.86, -PI / 2), D = forma === 'par' ? 0.68 : 1.02, a0 = ator(c0, -D, 0, 0), a1 = ator(c1, D, 0, PI), C = [a0, a1];
    { const PF = ['solta', 'parado', 'cintura', 'alonga', 'skipping', 'palmas', 'quadril', 'cruzados'], cont = [0, 0]; for (const p of players) { if (p === c0 || p === c1 || p.out || !p.mesh) continue; const s = p.team === 0 ? -1 : 1, i = cont[p.team]++, gx = Math.min(9.5 + Math.floor(i / 2) * 3.4, HALF_L - 6), gz = (i % 2 ? 1 : -1) * (2.4 + ((i * 7) % 5) * 0.9) + 4.6; const a = ator(p, s * gx, lim(gz, -HALF_W + 3, HALF_W - 3), s < 0 ? 0 : PI); a.faz(-1, PF[(i * 3 + p.team) % PF.length]); a.ang += (((i * 5) % 7) - 3) * 0.1; a.fundo = true; } }
    ARs.forEach((o, i) => { const a = ator(o, i ? 1.35 : -1.35, 1.5, -PI / 2); a.fundo = true; });
    const moeda = novo(criarMoeda()); moeda.visible = false; const bola = novo(ball.mesh.clone()); bola.visible = true; bola.position.set(-2.4, 0.22, 0.4);
    const M = { x: 0, y: 0, z: 0, giro: 0, yaw: 0, on: false, naMao: true, esc: 1 }, YAW = [-PI / 2, PI / 2];   // YAW: a face em pé para quem olha de frente
    const naPalma = () => { const c = cos(R.ang), s = sin(R.ang); return [R.x + c * 0.46 - s * 0.05, 1.2, R.z + s * 0.46 + c * 0.05]; };
    const cam = (px, py, pz, tx, ty, tz) => { camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); };
    let quadroFase = null;
    const quadro = (rdt) => {
      const dt = Math.min(0.1, rdt || 0.016); Q.T += dt; ball.mesh.visible = ball.shadow.visible = false; for (const o of anel) o.visible = false;
      for (const a of A) { a.quadro(Q.T); if (a.p.team !== 2) { a.p.x = a.x; a.p.z = a.z; a.p.angle = a.ang; } }
      if (Q.depois) Q.depois(Q.T); if (quadroFase) quadroFase(dt);
      moeda.visible = M.on; if (M.on) { if (M.naMao) { const q = naPalma(); M.x = q[0]; M.y = q[1]; M.z = q[2]; } moeda.position.set(M.x, M.y, M.z); moeda.rotation.set(M.giro, M.yaw, 0); moeda.scale.setScalar(M.esc); }
      try { particulas.atualizar(0); } catch (e) { /* sem chuva */ }
    };
    GANCHO_RENDER = quadro;
    // uma parte da cena: fn(k de 0 a 1, segundos). Um toque passa para a próxima (o relógio dos atos pula junto: ninguém fica no meio do caminho)
    const parte = (dur, fn) => new Promise((ok) => {
      if (Q.pulou || !Q.vivo) return ok(); let l = 0; Q.toque = false; quadroFase = null; fn(0, 0);
      quadroFase = (dt) => { l += dt; if (Q.toque && l > 0.45 && dur < 90) { Q.T += Math.max(0, dur - l); l = dur; } Q.toque = false; fn(lim(l / dur, 0, 1), l); if (l >= dur || Q.pulou || !Q.vivo) { quadroFase = (d2) => { l += d2; fn(1, l); }; ok(); } };
    });
    // a escolha do jogador: dois botões; devolve 0 ou 1 (sem PULAR no meio: null)
    const escolher = (tit, ops, camera2) => new Promise((ok) => {
      const E = el('srEsc'); if (Q.pulou || !E) return ok(null); let foco = -1, padAntes = true; legenda('');
      E.innerHTML = '<b></b><div></div>'; E.firstChild.textContent = tit; const cx = E.lastChild, bs = ops.map((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pxBtn'; if (o.cv) b.appendChild(o.cv); const s = document.createElement('span'); s.textContent = o.tx; if (o.sub) { const m = document.createElement('small'); m.textContent = o.sub; s.appendChild(m); } b.appendChild(s); cx.appendChild(b); return b; });
      const fim = (v) => { if (!quadroEsc) return; quadroEsc = null; E.hidden = true; E.innerHTML = ''; window.removeEventListener('keydown', tecla, true); Q.toque = false; ok(v); };
      const marca = (i) => { foco = i; bs.forEach((b, j) => b.classList.toggle('on', j === i)); };
      const tecla = (e) => { const k = e.key; if (k === 'ArrowLeft' || k === 'a') marca(0); else if (k === 'ArrowRight' || k === 'd') marca(1); else if ((k === 'Enter' || k === ' ') && foco >= 0) fim(foco); else if (k === '1' || k === '2') fim(k - 1); else return; e.preventDefault(); e.stopPropagation(); };
      bs.forEach((b, i) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { Som.clique && Som.clique(); } catch (er) { /* nada */ } fim(i); })); window.addEventListener('keydown', tecla, true); E.hidden = false; let l = 0;
      let quadroEsc = quadroFase = (dt) => { l += dt; camera2(l); if (Q.pulou || !Q.vivo) return fim(null); const P = navigator.getGamepads ? [...navigator.getGamepads()].find((x) => x && x.connected) : null, on = !!P && P.buttons.some((x, i) => x && x.pressed && [0, 14, 15].includes(i)); if (on && !padAntes) { if (P.buttons[14] && P.buttons[14].pressed) marca(0); else if (P.buttons[15] && P.buttons[15].pressed) marca(1); else if (foco >= 0) return fim(foco); } padAntes = on; };
    });
    const aoToque = (e) => { if (!(e.target && e.target.closest && e.target.closest('#srTela button'))) Q.toque = true; }, aoEsc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); Q.pulou = true; } };
    window.addEventListener('pointerdown', aoToque, true); window.addEventListener('keydown', aoEsc, true); abrirTela(() => { Q.pulou = true; });

    // ================================================================ 1. O ENCONTRO
    const encontro = async () => {
      const grande = !!(PARTIDA.eventosRaros && (PARTIDA.eventosRaros.final || PARTIDA.eventosRaros.rival)), L = forma === 'par' || peq ? [0, 1, 3] : [0, 1, 2, 3].concat(ARs.length > 1 ? [4] : []).concat(grande ? [3] : []), v = op.encontro != null ? op.encontro : semRepetir('encontro', L), T0 = Q.T;
      legenda(t(forma === 'par' ? TX.p0 : TX['e' + v])); R.faz(T0 - 1, forma === 'par' ? 'cruzados' : 'srBola'); const bolaNoBraco = () => { if (forma === 'par') { bola.position.set(0, 0.22, 0.95); return; } const c = cos(R.ang), s = sin(R.ang); bola.position.set(R.x + c * 0.1 - s * 0.54, 1.0, R.z + s * 0.1 + c * 0.54); };   // (9.5.0) do lado do corpo (ficava metade dentro do tronco do árbitro)
      if (v === 0) {                                                    // a caminhada: cada um vem do seu campo, a câmera baixa subindo na frente do árbitro
        for (const [i, a] of C.entries()) { const s = i ? 1 : -1; a.atos.length = 0; a.x = s * (D + 5.6); a.z = 0; a.ang = i ? PI : 0; a.atos.push({ t0: T0 - 9, x: a.x, z: 0, ang0: a.ang, ang: a.ang, pose: 'parado' }); a.anda(T0, [[s * D, 0]], 2.05, a.ang, 'cintura'); }
        await parte(3.6, (k, l) => { bolaNoBraco(); const q = suave(k); cam(mix(-2.6, 0.5, q), mix(0.55, 1.75, q), mix(-5.4, -3.5, q), 0, mix(0.95, 1.12, q) * escC, 0.3); });
      } else if (v === 1) {                                             // o aperto de mão, começando nas mãos e subindo para os rostos
        const p0 = [a0, a1].map((a) => a.x); a0.faz(T0 - 1, 'parado'); a1.faz(T0 - 1, 'parado'); const jt = forma === 'par' ? 0 : D - 0.55; C.forEach((a, i) => a.anda(T0, [[(i ? 1 : -1) * (D - jt), 0]], 1.1, a.ang, 'parado'));
        await parte(3.5, (k, l) => { bolaNoBraco(); const q = suave((l - 0.2) / 2.2); cam(mix(-0.35, 0.55, q), mix(1.02, 1.5, q) * escC, mix(-1.35, -2.7, q), 0, mix(1.0, 1.28, q) * escC, 0.1); const s = suave((l - 0.35) / 0.35) * (1 - suave((l - 2.7) / 0.4)); if (s > 0.01) { const y = (1.03 + sin(l * 9) * 0.03 * (l > 0.8 && l < 2.2 ? 1 : 0)) * escC; Q.depois = () => { maoEm(a0, 1, -0.03, y, 0, s); maoEm(a1, 1, 0.03, y, 0, s); }; } else Q.depois = null; });
        Q.depois = null; if (jt) C.forEach((a, i) => a.faz(Q.T, 'cintura')); void p0;
      } else if (v === 2) {                                             // as flâmulas trocam de mão
        const F = [novo(criarFlamula(0)), novo(criarFlamula(1))]; C.forEach((a) => { a.dar = 0; a.faz(T0 - 1, 'srFlam'); });
        const lugar = (a) => { const c = cos(a.ang), s = sin(a.ang), f = 0.36 + 0.16 * (a.dar || 0), z = 0.16 - 0.1 * (a.dar || 0); return [a.x + c * f - s * z, 0.98, a.z + s * f + c * z - 0.06]; };
        await parte(3.9, (k, l) => { bolaNoBraco(); const d = suave((l - 0.7) / 0.6) * (1 - suave((l - 2.0) / 0.6)); a0.dar = a1.dar = d; const tr = suave((l - 1.35) / 0.5), P = [lugar(a0), lugar(a1)]; F.forEach((f, i) => { const A1 = P[i], B = P[1 - i]; f.position.set(mix(A1[0], B[0], tr), 0.96 + sin(tr * PI) * 0.05, mix(A1[2], B[2], tr) - (i ? -1 : 1) * sin(tr * PI) * 0.12 - 0.05); f.rotation.set(0, PI + sin(l * 2 + i) * 0.12, 0); }); cam(mix(-0.3, 0.3, suave(k)), mix(1.12, 1.42, k), mix(-1.75, -2.5, suave(k)), 0, mix(1.05, 1.15, k), 0.05); });
        for (const f of F) f.visible = false; C.forEach((a) => a.faz(Q.T, 'cintura'));
      } else if (v === 3) {                                             // de perto, baixo, a câmera passando na frente dos dois
        const PZ = ['cruzados', 'cintura']; a0.faz(T0 - 1, PZ[Math.random() < 0.5 ? 0 : 1]); a1.faz(T0 - 1, PZ[Math.random() < 0.5 ? 0 : 1]); C.forEach((a, i) => a.anda(T0 + 0.3, [[(i ? 1 : -1) * 0.5, 0]], 0.34, a.ang, a.atos[1].pose));
        await parte(3.5, (k) => { bolaNoBraco(); const q = suave(k), an = mix(-2.2, -1.38, q); cam(cos(an) * mix(2.9, 2.2, q), mix(0.85, 1.32, q) * escC, sin(an) * mix(2.9, 2.2, q), 0, 1.3 * escC, 0); });
        C.forEach((a, i) => a.faz(Q.T, 'cintura'));
      } else {                                                          // os cinco de frente para a foto, com os flashes
        const X5 = [[a0, -2.02], [A.find((a) => a.p === ARs[0]), -1.0], [R, 0], [A.find((a) => a.p === ARs[1]), 1.12], [a1, 2.1]], volta = X5.map(([a]) => [a, a.x, a.z, a.ang]); X5.forEach(([a, x], i) => { a.atos.length = 0; a.atos.push({ t0: T0 - 9, x, z: 0.5, ang0: -PI / 2, ang: -PI / 2, pose: i === 2 ? 'srBola' : 'parado' }); });
        const fl = el('srFlash'), QD = [0.9, 1.35, 2.4]; await parte(3.4, (k, l) => { bolaNoBraco(); if (fl) fl.style.opacity = Math.max(0, ...QD.map((q) => (l > q ? 0.55 - (l - q) * 5 : 0))); cam(mix(1.3, 0.2, suave(k)), mix(1.25, 1.5, k), mix(-3.8, -4.5, suave(k)), 0, 1.08, 0.5); });
        if (fl) fl.style.opacity = 0; for (const [a, x, z, ang] of volta) { a.atos.length = 0; a.atos.push({ t0: Q.T - 9, x, z, ang0: ang, ang, pose: 'parado' }); }
      }
      bola.position.set(forma === 'par' ? 0 : -2.4, 0.22, forma === 'par' ? 0.95 : 0.4);
    };
    // os dois voltam para o lugar da escolha (depois de um encontro mais perto ou mais longe), num corte
    const arruma = (d, pose) => { C.forEach((a, i) => { a.atos.length = 0; a.atos.push({ t0: Q.T - 9, x: (i ? 1 : -1) * d, z: 0, ang0: i ? PI : 0, ang: i ? PI : 0, pose: pose || 'cintura' }); }); };

    // ================================================================ 2. A MOEDA
    const moedaCena = async () => {
      let quem = eu ? 0 : PARTIDA.neutro ? (Math.random() < 0.5 ? 0 : 1) : 1 - (PARTIDA.mandante === 1 ? 1 : 0), pede = Math.random() < 0.5 ? 0 : 1;   // sem você, quem pede é o visitante (no campo neutro, qualquer um)
      const T0 = Q.T; arruma(D, 'cintura'); C.forEach((a) => { a.olho = R; }); R.faz(T0 - 1, 'srExplica'); M.on = true; M.naMao = true; M.giro = 0; M.yaw = YAW[0]; ref.mesh && (R.olho = null);
      if (eu) {
        const r = await escolher(t(TX.qual), [{ tx: t(TX.cara), cv: tela(44, 44, (g) => pintaMoeda(g, 44, 0)) }, { tx: t(TX.coroa), cv: tela(44, 44, (g) => pintaMoeda(g, 44, 1)) }], (l) => { const q = suave(l / 6); cam(mix(0.55, -0.1, q), mix(1.6, 1.5, q), mix(-3.2, -2.9, q), 0, 0.98 * (peq ? 0.92 : 1), 0.35); });
        if (r != null) pede = r;
      } else await parte(1.7, (k, l) => { const s = quem ? 1 : -1, q = suave(k); if (l > 0.35) legenda(t(TX.pede, nomeDe(quem ? c1 : c0), t(pede ? TX.coroa : TX.cara))); cam(-s * mix(0.15, 0.02, q), mix(1.6, 1.52, q) * escC, mix(-2.35, -2.05, q), s * 0.5, 1.2 * escC, 0.12); });
      const face = op.face != null ? op.face : Math.random() < 0.5 ? 0 : 1, v = op.lanca != null ? op.lanca : semRepetir('lanca', [0, 1, 2, 3]), venc = pede === face ? quem : 1 - quem; if (Q.pulou) return venc;
      legenda(t(TX.pede, nomeDe(quem ? c1 : c0), t(pede ? TX.coroa : TX.cara)));
      // o voo: v é o tempo (0 a 1) e w o caminho; no alto o tempo quase para
      const TV = v === 3 ? 3.0 : 2.1, H = v === 1 ? 2.9 : v === 3 ? 1.75 : 2.4, T1 = Q.T, L0 = 0.42; R.faz(T1, 'srLanca'); C.forEach((a) => { a.sobre = (P) => { if (!M.naMao) P.cab = lim((M.y - 1.5) * 0.24, -0.34, 0.36); }; }); R.sobre = C[0].sobre; const cai = v === 2, voltas = (cai ? 7 : 6) * 2 * PI;
      const ini = naPalma(), fimP = cai ? [0.12, 0.012, -0.12] : ini, DUR = L0 + TV + (cai ? 1.7 : 0.35); let tin = false, bat = false;
      await parte(DUR, (k, l) => {
        const u = lim((l - L0) / TV, 0, 1), w = lim(u + (v === 3 ? 0.135 : 0.1) * sin(2 * PI * u), 0, 1), alt = 4 * H * w * (1 - w);
        if (l > L0 && !tin) { tin = true; som('ting'); }
        if (l <= L0) { M.naMao = true; } else if (u < 1) { M.naMao = false; M.x = mix(ini[0], fimP[0], w); M.z = mix(ini[2], fimP[2], w); M.y = mix(ini[1] + 0.3 * (1 - w), fimP[1], w) + alt; M.giro = voltas * w + (face ? PI : 0); M.yaw = YAW[face]; M.esc = 1 + 0.7 * sin(Math.min(1, w) * PI); }   // no ar ela cresce um pouco: de longe, sumia
        else if (!cai) { if (!bat) { bat = true; som('cai'); R.sobre = null; R.faz(Q.T, 'srCobre'); } M.naMao = true; M.giro = face ? PI : 0; M.yaw = YAW[face]; M.esc = 1; M.y = 1.2; }
        else { if (!bat) { bat = true; som('cai'); R.sobre = null; R.faz(Q.T, 'srOlhaChao'); C.forEach((a) => { a.sobre = null; a.faz(Q.T + 0.15, 'srOlhaChao'); }); } const q = l - L0 - TV, m = Math.max(0, 1 - q / 1.45), pu = q < 0.3 ? sin(q / 0.3 * PI) * 0.16 : 0; M.y = 0.014 + pu + 0.09 * sin(m * 0.62); const f = q * 13 + q * q * 9; M.giro = (face ? PI : 0) + 0.62 * m * cos(f); M.yaw = YAW[face] + 0.62 * m * sin(f); M.esc = 1.25; M.x = fimP[0] + 0.1 * (1 - m); M.z = fimP[2] - 0.05 * (1 - m); }
        const q = suave(l / DUR), my = M.naMao ? 1.2 : M.y;
        if (v === 0) { const d = suave((my - 1.35) / 0.7); cam(mix(0.35, 0.2, q), Math.max(1.25, my - 0.42), mix(-1.75, -0.62, d), M.naMao ? ini[0] : M.x, my, M.naMao ? ini[2] : M.z); }
        else if (v === 1) { camera.position.set(0.02, 5.1, 0.05); camera.lookAt(0.0, 0, 0.38); }
        else if (v === 2) { const b = suave((l - L0 - TV * 0.55) / (TV * 0.45)); cam(mix(0.4, 0.42, b), mix(1.35, 0.2, b), mix(-2.9, -0.98, b), mix(0, M.x, b), mix(Math.min(my, 1.9), Math.max(0.07, M.y), b), mix(0.2, M.z, b)); }
        else { const an = mix(-2.2, -0.95, suave(u)); cam(cos(an) * 3.0, mix(1.5, 1.15, sin(u * PI)), 0.3 + sin(an) * 3.0, 0, mix(1.25, my, 0.5), 0.3); }
      });
      if (Q.pulou) return venc;
      // a revelação: de perto, com a face para cima e o nome dela
      if (!cai) R.faz(Q.T, 'srAbre'); M.giro = face ? PI : 0; M.yaw = YAW[face]; M.esc = 1; legenda(t(face ? TX.coroa : TX.cara), true);
      await parte(1.55, (k) => { const mm = cai ? [M.x, 0.02, M.z] : naPalma(), q = suave(k), d = mix(0.52, 0.42, q); cam(mm[0] + 0.05, mm[1] + d, mm[2] - d * 0.62, mm[0], mm[1], mm[2] + 0.015); });
      M.on = false; C.forEach((a) => { a.sobre = null; }); R.sobre = null; R.faz(Q.T, 'parado'); return venc;
    };
    // ================================================================ 2. O PAR OU ÍMPAR
    const parCena = async () => {
      let pede = Math.random() < 0.5 ? 0 : 1; const quem = eu ? 0 : Math.random() < 0.5 ? 0 : 1; arruma(D, 'cintura'); C.forEach((a) => { a.olho = null; });
      const ic = (n) => tela(64, 64, (g) => pintaMao(g, n, false, '#c98d62'));
      if (eu) { const r = await escolher(t(TX.qualP), [{ tx: t(TX.par), cv: ic(2) }, { tx: t(TX.impar), cv: ic(1) }], (l) => { const q = suave(l / 6); cam(mix(0.6, -0.1, q), mix(1.5, 1.45, q) * escC, mix(-3.2, -2.9, q), 0, 0.98 * escC, 0.1); }); if (r != null) pede = r; }
      const face = op.face != null ? op.face : Math.random() < 0.5 ? 0 : 1, venc = pede === face ? quem : 1 - quem; if (Q.pulou) return venc;   // o lado sai primeiro (50%); os dedos são sorteados para dar esse lado
      const n0 = 1 + Math.floor(Math.random() * 5), op1 = [1, 2, 3, 4, 5].filter((n) => (n0 + n) % 2 === face), n1 = op1[Math.floor(Math.random() * op1.length)];
      legenda(t(TX.pede, nomeDe(quem ? c1 : c0), t(pede ? TX.impar : TX.par))); C.forEach((a) => a.faz(Q.T, 'srPar')); let n = 0, foi = false;
      await parte(3.7, (k, l) => {
        if (l > 0.25 + n * 0.5 && n < 3) { n++; som('tique'); }
        if (l > 1.62 && !foi) { foi = true; som('cai'); const E = el('srConta'); if (E) { const pele = (p) => (p.dados && p.dados.pele) || (p === user && PARTIDA.usuario && PARTIDA.usuario.aparencia && PARTIDA.usuario.aparencia.pele) || '#c98d62'; E.append(tela(64, 64, (g) => pintaMao(g, n0, false, pele(c0), '#fff0c8')), '+', tela(64, 64, (g) => pintaMao(g, n1, true, pele(c1), '#fff0c8'))); const em = document.createElement('em'); em.textContent = '= ' + (n0 + n1); E.appendChild(em); E.hidden = false; } }
        if (l > 2.3) legenda(t(face ? TX.impar : TX.par), true); const q = suave(l / 1.7); cam(mix(-1.5, 0.12, q), mix(1.45, 1.3, q) * escC, mix(-2.8, -2.4, q), 0, 1.2 * escC, 0);
      });
      const E = el('srConta'); if (E) { E.hidden = true; E.textContent = ''; } return venc;
    };
    // ================================================================ 3. QUEM GANHOU, A DECISÃO E O FIM
    const depoisDoSorteio = async (venc) => {
      const dois = PARTIDA.regras && PARTIDA.regras.tempos > 1, W = C[venc], P = C[1 - venc], T0 = Q.T, meu = venc === 0 && eu, s = venc ? 1 : -1; arruma(0.95, 'cintura'); C.forEach((a) => { a.olho = null; });
      W.faz(T0 + 0.05, semRepetir('ganha', ['vibra', 'punho', 'ceu', 'palmas', 'grito'])); P.faz(T0 + 0.2, semRepetir('perde', ['cintura', 'chutaChao', 'cabeca', 'concorda', 'baixa'])); if (forma !== 'par') { R.faz(T0, 'aponta', Math.atan2(W.z - R.z, W.x - R.x)); }
      try { crowd.agitar(venc, 0.5); } catch (e) { /* sem torcida */ } G.torcidaCena = PARTIDA.campo.semTorcida ? null : venc === (PARTIDA.mandante === 1 ? 1 : 0) ? 0.8 : 0.45; legenda(t(TX.ganhou, nomeTime(venc)));
      await parte(2.2, (k) => { const q = suave(k), an = (venc ? PI : 0) + s * mix(1.42, 1.18, q); cam(W.x + cos(an) * mix(2.9, 2.5, q), 1.5 * escC, -Math.abs(sin(an)) * mix(2.9, 2.5, q), W.x, 1.24 * escC, 0.05); });
      let sai = venc, preferiu = false;
      if (dois) {
        if (meu) { W.faz(Q.T, 'queixo'); P.faz(Q.T, 'cintura'); const r = await escolher(t(TX.voce), [{ tx: t(TX.ja), sub: t(TX.jaS), cv: tela(44, 44, (g) => pintaTempo(g, 1)) }, { tx: t(TX.dep), sub: t(TX.depS), cv: tela(44, 44, (g) => pintaTempo(g, 2)) }], (l) => { const q = suave(l / 6); cam(mix(0.75, 0.45, q), 1.55 * escC, mix(-3.2, -2.95, q), -0.4, 0.98 * escC, 0.15); }); if (r === 1) { sai = 1; preferiu = true; } }
        else if (Math.random() < 0.25) { sai = 1 - venc; preferiu = true; }
      }
      if (Q.pulou) return sai;
      // o fim: quem sai fica com a bola; o outro volta para o seu campo
      const f = op.fim != null ? op.fim : semRepetir('fim', [0, 1, 2]), S = C[sai], O = C[1 - sai], q0 = sai ? 1 : -1, T2 = Q.T, bx = S.x + (sai ? -1 : 1) * 0.56; legenda(preferiu && !meu ? t(TX.prefere, nomeTime(venc), nomeTime(sai)) : t(TX.sai, nomeTime(sai))); if (forma !== 'par') R.faz(T2, 'apresenta', -PI / 2);
      S.faz(T2 + 0.55, f === 2 ? 'chama' : 'srPe', f === 2 ? (sai ? -0.6 : PI + 0.6) : undefined); O.anda(T2 + 0.35, [[-q0 * 7.5, 1.4]], 1.9, undefined, 'palmas'); const b0 = [forma === 'par' ? 0 : 0.0, forma === 'par' ? 0.95 : 0.62];
      await parte(preferiu ? 3.0 : 2.5, (k, l) => {
        const q = suave(k), r = suave(l / 0.5); bola.position.set(mix(b0[0], bx, r), 0.22, mix(b0[1], 0.02, r)); bola.rotation.z -= (1 - r) * 0.2 * q0;
        if (f === 0) cam(q0 * mix(-0.6, -2.2, q), mix(1.1, 4.4, q), mix(-2.9, -6.2, q), q0 * mix(0.7, 0.1, q), mix(0.95, 0.6, q), 0.2);        // sobe e mostra os dois campos
        else if (f === 1) cam(bx - q0 * mix(0.9, 1.5, q), mix(0.32, 0.95, q), mix(-1.2, -2.3, q), mix(bx, S.x, q), mix(0.16, 1.05, q), 0.02);     // da bola no pé até o rosto
        else cam(S.x + q0 * mix(1.5, 1.9, q), 1.5 * escC, mix(-2.2, -2.6, q), S.x + q0 * 0.25, 1.12 * escC, 0.2);                                  // chamando o time para o jogo
      });
      return sai;
    };
    function pintaTempo(g, n) { g.fillStyle = '#1e5a24'; g.fillRect(2, 6, 40, 32); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(4, 8, 36, 28); g.beginPath(); g.moveTo(22, 8); g.lineTo(22, 36); g.stroke(); g.fillStyle = '#ffe07a'; g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillRect(12, 12, 20, 20); g.fillStyle = '#2a1206'; g.fillText(String(n), 22, 23); }   // o número do tempo em cima do campo

    G.torcidaCena = PARTIDA.campo.semTorcida ? null : 0.5;
    const fechar = () => {
      if (!Q.vivo) return; Q.vivo = false; if (atual === X0) atual = null; window.removeEventListener('pointerdown', aoToque, true); window.removeEventListener('keydown', aoEsc, true); fecharTela(); if (GANCHO_RENDER === quadro) GANCHO_RENDER = null; quadroFase = null; G.torcidaCena = null; G.semNomes = semN;
      for (const a of A) { try { VS.soltar(a.m); } catch (e) { /* nada */ } a.m.raiz.visible = a.p.out ? false : a.p.role === 'AR' ? !!PARTIDA.regras.impedimento : true; }
      for (const o of extras) { scene.remove(o); if (o === bola) continue; o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.map) m.map.dispose(); m.dispose(); } }
      ball.mesh.visible = vis[0]; ball.shadow.visible = vis[1]; ball.hidden = vis[2]; if (G.state === 'menu') G.state = est0;
    };
    const X0 = atual = { fechar, get pulou() { return Q.pulou; }, pular: () => { Q.pulou = true; }, fim: null, _t: { Q, C, R, M } };
    SaidaBola.cartaoCampo(true);   // (9.6.2) o tempo e o gramado, se a entrada dos times ainda não mostrou
    X0.fim = (async () => { if (!op.curto) await encontro(); const venc = forma === 'par' ? await parCena() : await moedaCena(); const sai = await depoisDoSorteio(venc); return { sai, venc, pulou: Q.pulou }; })();
    return X0;
  }
  const escolheVoce = () => meuCapitao();
  window.FutebolJS.registrarFase({ id: 'sorteio', nome: 'O sorteio da saída', nucleoMinimo: '9.5.0', iniciar: async () => {}, montar, escolheVoce, fechar: () => { if (atual) atual.fechar(); }, _t: { TX, pintaMoeda, pintaMao, naPelada, capitaoDe } });
})();
