/* =====================================================================
   FUTEBOL JS · imprensa.js · (7.6.20/7.6.21) A IMPRENSA (arquivo SEPARADO, baixado pelo serieb.js só quando tem entrevista)
   ---------------------------------------------------------------------
   UM SISTEMA DE CENÁRIOS (CENARIOS): cada cenário diz em que série acontece, o gatilho, o lugar que é montado, quantos repórteres,
   quais emissoras podem aparecer, as câmeras, o figurino, o peso e se está "pronto". O motor (cena) é um só: lê o cenário, monta o
   lugar (entrarLugarExtra do cidade.js), escolhe o repórter e as perguntas (as situações de verdade: tabela, sequência, clássico,
   gols, nota...), mostra as 4 respostas (Humilde, Tranquilo, Problemático, Boçal) e devolve o que foi respondido. Os EFEITOS
   (Espectros, confiança do técnico, popularidade) ficam no serieb.js, que conhece a tabela e o resultado.
   - Série B (prontos): CHEGADA (o ônibus chega ao estádio; antes do jogo), (7.6.21) AEROPORTO (antes do jogo fora, em outro estado; um
     pouco mais raro que a chegada), ZONA MISTA (depois do jogo) e COLETIVA (a sala de imprensa do clube: fim da temporada e títulos).
   - Série A: (7.6.21) prontos a entrada com tapete vermelho, a zona mista de luxo, o aeroporto e a coletiva do clube grande; o estúdio de
     TV e o programa de auditório (gatilho "convite"): (8.0.11) chamados pelo convite da TV (serieb.js tvGatilho + metropole.js + cenasMetro.js).
   - (7.6.21) OS LUGARES têm vida: decoração (luzes, plantas, quadros, troféus, faixas, bandeiras, a van da TV, o avião, a esteira de
     malas) e gente (fotógrafos com flash, seguranças, torcedores com bandeira, passageiros, os outros repórteres esperando a vez). O
     microfone fica em pé na mão (para cima e para dentro, apontado para quem fala) e nenhuma placa sai esticada.
   - 10 EMISSORAS de paródia (Esférico, Band-Aid, GravaçãoTV, Rede de Peixe TV, SóBateTV, ESPNeu, EsporTreva, TV Agricultura, CNNada,
     Velha Panela), cada uma com o logo em pixel art feito por código (a Grade e a fonte das Marcas do jogo.js), no cubo do microfone,
     no peito do repórter e na câmera do cinegrafista. 10 repórteres (5 mulheres, 5 homens), cada um com um jeito de perguntar;
     só as duas fofoqueiras fazem perguntas pessoais.
   Quem chama: serieb.js → cena(api, ctx). ctx: ver ctxImprensa no serieb.js. Devolve { cenario, rep, respostas: [{ sit, estilo,
   txt }], polemica }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const agora = () => performance.now() / 1000;
  const cot = (b, ax, az) => { try { usarCotovelo(b, ax, az); } catch (e) { /* sem cotovelo */ } };
  const ESTILOS = ['humilde', 'tranquilo', 'problematico', 'bocal'];

  // ------------------------------------------------------------------ AS EMISSORAS (paródias) e os LOGOS em pixel art
  //   Cada logo é um ícone 32 x 32 (a Grade das Marcas: elipse, disco, arco, polígono, linhas e o contorno) + o nome na fonte de pixels.
  const EMISSORAS = [
    { id: 'esferico', nome: 'Esférico', txt: 'ESFÉRICO', cor: '#1f5fbf', cor2: '#f2f2ee', parodia: 'Globo' },
    { id: 'bandaid', nome: 'Band-Aid', txt: 'BAND-AID', cor: '#e8a33a', cor2: '#7a3e12', parodia: 'Band' },
    { id: 'gravacao', nome: 'GravaçãoTV', txt: 'GRAVAÇÃO', cor: '#c8202e', cor2: '#f2f2ee', parodia: 'Record' },
    { id: 'redepeixe', nome: 'Rede de Peixe TV', txt: 'REDE DE PEIXE', cor: '#1d8a9c', cor2: '#f2f2ee', parodia: 'RedeTV' },
    { id: 'sobate', nome: 'SóBateTV', txt: 'SÓBATE', cor: '#7a3fb0', cor2: '#f2c230', parodia: 'SBT' },
    { id: 'espneu', nome: 'ESPNeu', txt: 'ESPNEU', cor: '#d11f26', cor2: '#1c1c1f', parodia: 'ESPN' },
    { id: 'esportreva', nome: 'EsporTreva', txt: 'ESPORTREVA', cor: '#1f2a44', cor2: '#7ad04a', parodia: 'SporTV' },
    { id: 'agricultura', nome: 'TV Agricultura', txt: 'TV AGRICULTURA', cor: '#3f8a2a', cor2: '#f2d860', parodia: 'TV Cultura' },
    { id: 'cnnada', nome: 'CNNada', txt: 'CNNADA', cor: '#cc1414', cor2: '#f4f4f0', parodia: 'CNN' },
    { id: 'velhapanela', nome: 'Velha Panela', txt: 'VELHA PANELA', cor: '#f07a1a', cor2: '#2a2a30', parodia: 'Jovem Pan' },
  ];
  const EMI = (id) => EMISSORAS.find((e) => e.id === id) || EMISSORAS[0];
  const M_ = () => window.Marcas;
  function grade() { const Mc = M_(); return Mc && Mc._Grade ? new Mc._Grade(32, 32) : null; }
  // os desenhos (G = Grade 32 x 32). (7.6.21) Mais detalhe e mais contraste: cada logo tem um contorno escuro grosso, luz e sombra
  //   (o volume) e as cores fortes da emissora contra um miolo claro, para ser lido de longe no cubo do microfone e no peito.
  const DESENHO = {
    esferico(G) {                                                     // a esfera azul com o brilho, a "tela" branca no meio e a bolinha dentro (o globo redondo)
      G.disco(16, 16, 14.5, '#1f5fbf', (x, y, u, v) => (u + v < -1.05 ? '#9fd6ff' : u + v < -0.45 ? '#5aa8f2' : u + v < 0.55 ? '#2a70d8' : u + v < 1.1 ? '#1a54b0' : '#0f3c88'));
      G.elip(16, 16, 9.2, 7.6, '#ffffff', (x, y, u, v) => (v > 0.55 ? '#d8e4f2' : '#ffffff'));
      G.disco(16, 16, 5.6, '#1f5fbf', (x, y, u, v) => (u + v < -0.6 ? '#6ab4f8' : u + v < 0.4 ? '#2a70d8' : '#123f8e'));
      G.px(14, 13, '#ffffff'); G.px(13, 14, '#ffffff'); G.px(14, 14, '#cfe8ff');
      G.arco(16, 16, 11.2, 12.6, -2.75, -1.75, '#e8f4ff'); G.px(7, 9, '#ffffff'); G.px(8, 8, '#ffffff');
      G.contorno('#061a40', true);
    },
    bandaid(G) {                                                      // o curativo inclinado (com luz e sombra), a gaze branca com a cruz vermelha e os furinhos
      G.poli([[2, 21], [21, 2], [30, 11], [11, 30]], '#f0a848', (x, y) => (x + y < 25 ? '#ffc672' : x + y > 39 ? '#c47a26' : '#f0a848'));
      for (let k = 0; k < 2; k++) { G.lin(4 + k, 21 - k, 21, 4 + k, '#ffd894'); }
      G.poli([[10, 13], [13, 10], [22, 19], [19, 22]], '#ffffff', (x, y) => (x - y > 2 ? '#e6e6e0' : '#ffffff'));
      G.ret(15, 13, 2, 6, '#e0262e'); G.ret(13, 15, 6, 2, '#e0262e');
      for (const [x, y] of [[6, 20], [8, 22], [9, 17], [11, 19], [20, 9], [22, 11], [17, 8], [19, 10], [23, 14], [14, 23]]) G.px(x, y, '#9a5a1a');
      G.contorno('#3a1806', true);
    },
    gravacao(G) {                                                     // o quadro preto, a bolinha vermelha do REC acesa e os três quadradinhos coloridos
      G.ret(2, 2, 28, 28, '#16181c'); G.ret(3, 3, 26, 1, '#30343c'); G.ret(3, 3, 1, 26, '#30343c');
      G.disco(11, 12, 7.5, '#d8202e', (x, y, u, v) => (u * u + v * v < 0.18 && u + v < 0 ? '#ff8a92' : u + v < -0.5 ? '#f0404c' : u + v > 0.8 ? '#a0141e' : '#d8202e'));
      G.px(8, 9, '#ffffff'); G.px(9, 9, '#ffffff'); G.px(8, 10, '#ffffff');
      G.ret(21, 5, 7, 6, '#2a72e6'); G.ret(21, 5, 7, 1, '#7ab0ff'); G.ret(21, 13, 7, 6, '#22c47a'); G.ret(21, 13, 7, 1, '#7ef0b4');
      G.ret(4, 22, 24, 7, '#c8202e'); G.ret(4, 28, 24, 1, '#7a0a12'); G.ret(4, 22, 24, 1, '#f0505a');
      G.contorno('#000000', true);
    },
    redepeixe(G) {                                                    // o mar (degradê), a rede branca e o peixe laranja com olho, barbatanas e escamas
      G.disco(16, 16, 14.5, '#1d8a9c', (x, y, u, v) => (v < -0.4 ? '#3ec8dc' : v < 0.3 ? '#1d9cb0' : '#126a7a'));
      for (let i = -32; i <= 32; i += 9) { G.lin(i, 0, i + 31, 31, '#d8f8ff'); G.lin(i + 31, 0, i, 31, '#d8f8ff'); }
      const fora = []; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + 0.5 - 16) ** 2 + (y + 0.5 - 16) ** 2 > 14.5 * 14.5) fora.push([x, y]);
      for (const [x, y] of fora) G.d[y * 32 + x] = null;
      G.elip(16, 17, 9, 5.2, '#ff8c1a', (x, y, u, v) => (v < -0.45 ? '#ffc04a' : v > 0.5 ? '#d8601a' : (x + y) % 3 === 0 && u < 0.5 ? '#f07812' : '#ff8c1a'));
      G.poli([[4, 12], [8, 17], [4, 22]], '#ff8c1a'); G.poli([[4, 12], [6, 15], [4, 16]], '#ffc04a');
      G.poli([[13, 12], [17, 9], [19, 12]], '#ffb030'); G.poli([[14, 21], [17, 24], [18, 21]], '#d8601a');
      G.disco(21.5, 15.5, 1.8, '#ffffff'); G.px(22, 15, '#101014'); G.px(22, 16, '#101014'); G.lin(24, 19, 25, 18, '#7a2a06');
      G.contorno('#04303a', true);
    },
    sobate(G) {                                                       // o disco de fatias (com as linhas pretas entre elas e o brilho) e o balão de fofoca com os três pontinhos
      const C = ['#ff3a30', '#ffcc22', '#22c45a', '#2a7aff', '#9a44e0', '#ff8a1a'];
      G.disco(14, 14, 12, '#fff', (x, y, u, v) => { const a = (Math.atan2(v, u) + Math.PI) / (2 * Math.PI) * 6, i = Math.floor(a) % 6, f = a - Math.floor(a); return f < 0.08 ? '#1a1024' : C[i]; });
      G.arco(14, 14, 9.6, 10.8, -2.7, -1.9, '#ffffff');
      G.disco(14, 14, 4.6, '#1a1024'); G.disco(14, 14, 3.6, '#ffffff'); G.px(13, 13, '#d8d8e0');
      G.elip(24, 24, 6.4, 4.6, '#ffffff'); G.poli([[19, 26], [17, 31], [23, 27]], '#ffffff');
      for (const x of [21, 24, 27]) { G.px(x, 24, '#1a1024'); G.px(x, 25, '#1a1024'); }
      G.contorno('#1a1024', true);
    },
    espneu(G) {                                                       // o pneu preto com os sulcos claros, o aro vermelho com brilho e o cubo prata com as porcas
      G.disco(16, 16, 14.5, '#202024', (x, y, u, v) => (u + v < -1.0 ? '#3a3a42' : '#202024'));
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; G.lin(16 + Math.cos(a) * 11.5, 16 + Math.sin(a) * 11.5, 16 + Math.cos(a) * 14, 16 + Math.sin(a) * 14, '#8a8a96'); }
      G.disco(16, 16, 9.4, '#e0242c', (x, y, u, v) => (u + v < -0.7 ? '#ff6a6a' : u + v > 0.8 ? '#a0141a' : '#e0242c'));
      G.disco(16, 16, 4.6, '#c9ced4', (x, y, u, v) => (u + v < -0.3 ? '#f4f6f8' : '#9aa0a8'));
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; G.px(16 + Math.cos(a) * 2.6, 16 + Math.sin(a) * 2.6, '#2a2a30'); }
      G.arco(16, 16, 9.6, 10.4, 0, 2 * Math.PI, '#101012');
      G.contorno('#000000', true);
    },
    esportreva(G) {                                                   // a noite (a treva) com as estrelas, a lua amarela forte e o risco verde-limão de esporte
      G.disco(16, 16, 14.5, '#141c36', (x, y, u, v) => (v < -0.5 ? '#22305a' : '#141c36'));
      G.disco(20, 11, 5.6, '#ffe45a', (x, y, u, v) => (u + v < -0.5 ? '#fff6b8' : '#ffe45a')); G.disco(22.6, 9.2, 4.8, '#141c36');
      for (const [x, y] of [[8, 8], [12, 5], [7, 14], [25, 18], [11, 11]]) G.px(x, y, '#ffffff');
      G.px(8, 7, '#9fb0e0'); G.px(8, 9, '#9fb0e0'); G.px(7, 8, '#9fb0e0'); G.px(9, 8, '#9fb0e0');
      G.poli([[3, 25], [28, 16], [29, 19], [5, 28]], '#6ef03a'); G.lin(4, 25, 28, 17, '#c8ff8a'); G.poli([[5, 28], [29, 19], [29, 21], [8, 29]], '#2a9a1a');
      G.contorno('#04060e', true);
    },
    agricultura(G) {                                                  // o céu claro, a terra arada, o broto com duas folhas e a espiga de milho com os grãos
      G.disco(16, 16, 14.5, '#9fdcff', (x, y, u, v) => (v < -0.3 ? '#bfe8ff' : '#8ad0f8'));
      G.poli([[0, 21], [32, 21], [32, 32], [0, 32]], '#7a4a2a'); for (let x = 0; x < 32; x += 3) G.lin(x, 21, x + 2, 31, '#5a321a');
      const fora = []; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + 0.5 - 16) ** 2 + (y + 0.5 - 16) ** 2 > 14.5 * 14.5) fora.push([x, y]);
      for (const [x, y] of fora) G.d[y * 32 + x] = null;
      G.ret(12, 10, 2, 12, '#2a8a2a'); G.ret(12, 10, 1, 12, '#58c048');
      G.poli([[12, 13], [4, 9], [6, 14], [12, 16]], '#3fb83a'); G.lin(11, 14, 6, 11, '#1f7a1f');
      G.poli([[14, 11], [21, 5], [21, 10], [14, 14]], '#58d04a'); G.lin(15, 12, 20, 7, '#2a8a2a');
      G.elip(23, 16, 3.2, 6.2, '#ffd23a', (x, y, u, v) => ((x + y) % 2 ? '#f0b81a' : '#ffe06a')); G.poli([[19, 22], [21, 12], [22, 22]], '#3fb83a'); G.poli([[27, 22], [26, 13], [24, 22]], '#2a8a2a');
      G.contorno('#0e3a0e', true);
    },
    cnnada(G) {                                                       // o quadrado vermelho com relevo e o "nada" (o círculo cortado) branco e grosso
      G.ret(2, 2, 28, 28, '#d8141c'); G.ret(2, 2, 28, 2, '#ff5a5a'); G.ret(2, 2, 2, 28, '#ff5a5a'); G.ret(2, 28, 28, 2, '#8a0a0e'); G.ret(28, 2, 2, 28, '#8a0a0e');
      G.arco(16, 16, 6.2, 10, -Math.PI, Math.PI, '#ffffff');
      for (let k = -1; k <= 1; k++) G.lin(9 + k, 23, 23 + k, 9, '#ffffff');
      G.arco(16, 16, 9.6, 10.2, 0.2, 1.6, '#d8d8d8');
      G.contorno('#2a0000', true);
    },
    velhapanela(G) {                                                  // o fundo laranja, a panela de aço com brilho, a tampa com o pegador, as alças pretas e o vapor
      G.disco(16, 16, 14.5, '#ff8a1a', (x, y, u, v) => (u + v < -0.8 ? '#ffb45a' : u + v > 1.0 ? '#d8600a' : '#ff8a1a'));
      G.ret(7, 15, 18, 11, '#5a6068'); G.ret(7, 15, 3, 11, '#c9ced4'); G.ret(10, 15, 2, 11, '#8a9098'); G.ret(22, 15, 3, 11, '#3a3f45');
      G.ret(6, 13, 20, 3, '#dfe3e8'); G.ret(6, 15, 20, 1, '#8a9098'); G.ret(14, 11, 4, 2, '#1c1c1f');
      G.ret(2, 17, 5, 3, '#1c1c1f'); G.ret(25, 17, 5, 3, '#1c1c1f'); G.ret(7, 22, 18, 2, '#ffffff');
      for (const x of [11, 16, 21]) { G.px(x, 9, '#ffffff'); G.px(x + 1, 8, '#ffffff'); G.px(x + 1, 7, '#ffffff'); G.px(x, 6, '#ffffff'); G.px(x, 5, '#ffffff'); G.px(x + 1, 4, '#ffffff'); }
      G.contorno('#2a1404', true);
    },
  };
  const _cacheLogo = {};
  // o ícone (canvas 32·esc) e o crachá (ícone + nome na fonte de pixels), cada um no cache
  function iconeEmi(id, esc) {
    esc = esc || 4; const k = id + '|i|' + esc; if (_cacheLogo[k]) return _cacheLogo[k];
    const c = document.createElement('canvas'); c.width = c.height = 32 * esc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const G = grade(); if (G) { DESENHO[id](G); G.desenhar(g, 0, 0, esc); } else { g.fillStyle = EMI(id).cor; g.fillRect(0, 0, c.width, c.height); }
    if (id === 'gravacao' && M_() && M_()._texto) M_()._texto(g, 9 * esc, 22 * esc, [{ t: 'REC', c: '#ffffff' }], { esc });
    return (_cacheLogo[k] = c);
  }
  function crachaEmi(id, esc) {                                       // 128 x 40 (·esc): o ícone à esquerda e o nome (pixel) à direita
    esc = esc || 2; const k = id + '|c|' + esc; if (_cacheLogo[k]) return _cacheLogo[k];
    const E = EMI(id), w = 128, h = 40, c = document.createElement('canvas'); c.width = w * esc; c.height = h * esc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#121418'; g.fillRect(0, 0, c.width, c.height);                         // (7.6.21) fundo sempre escuro: o nome branco aparece em qualquer emissora
    g.fillStyle = E.cor; g.fillRect(0, 0, 40 * esc, c.height); g.fillRect(0, (h - 4) * esc, c.width, 4 * esc);
    g.fillStyle = E.cor2; g.fillRect(40 * esc, 0, c.width - 40 * esc, 2 * esc);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(2 * esc, 2 * esc, 36 * esc, 34 * esc);
    g.drawImage(iconeEmi(id, esc), 4 * esc, 3 * esc);
    const Mc = M_(); if (Mc && Mc._texto && Mc._largura) {
      const palavras = E.txt.split(' '), linhas = palavras.length > 1 && Mc._largura(E.txt) > 80 ? palavras : [E.txt];
      const ex = 1;                                                       // (a mesma letra em todos os crachás)
      const sem = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');   // (7.6.21) a fonte de pixels não tem acento: as letras saem sem e o acento é desenhado por cima
      linhas.forEach((t, i) => {
        const b = sem(t), lw = Mc._largura(b), x0 = (43 + (82 - lw * ex) / 2) * esc, y0 = (linhas.length > 1 ? 6 + i * 14 : 13) * esc, k = esc * ex;
        Mc._texto(g, x0, y0, [{ t: b, c: '#ffffff' }], { esc: k, contorno: '#000000', passo: esc });
        [...t].forEach((ch, j) => {
          const d = ch.normalize('NFD'); if (d.length < 2) return;
          const cx = x0 + (j ? Mc._largura(b.slice(0, j)) + 1 : 0) * k, w = Mc._largura(b[j]), px = (a, c) => { g.fillStyle = '#000'; g.fillRect(cx + a * k - k, y0 + c * k - k, 3 * k, 3 * k); }, pb = (a, c) => { g.fillStyle = '#fff'; g.fillRect(cx + a * k, y0 + c * k, k, k); };
          const M = d[1] === '\u0301' ? [[Math.floor(w / 2), -2], [Math.floor(w / 2) + 1, -3]] : d[1] === '\u0303' ? [[0, -2], [1, -3], [2, -2], [3, -3]] : d[1] === '\u0327' ? [[Math.floor(w / 2), 7], [Math.floor(w / 2) - 1, 8]] : d[1] === '\u0302' ? [[Math.floor(w / 2) - 1, -2], [Math.floor(w / 2), -3], [Math.floor(w / 2) + 1, -2]] : [];
          M.forEach(([a, c]) => px(a, c)); M.forEach(([a, c]) => pb(a, c));
        });
      });
    }
    return (_cacheLogo[k] = c);
  }

  // ------------------------------------------------------------------ OS 10 REPÓRTERES (um por emissora; aparências fixas)
  //   estilo: séria · sensacionalista · estatistico · piadista · fofoqueira (só elas perguntam da vida pessoal)
  const REPORTERES = [
    { id: 'renata', nome: 'Renata Valente', fem: true, emi: 'esferico', estilo: 'seria', voz: 0, sem: 51017, cabelo: '#0e0a08', estiloCab: 12, pele: '#8a5a3a' },
    { id: 'geraldo', nome: 'Geraldo Brito', fem: false, emi: 'bandaid', estilo: 'piadista', voz: 3, sem: 51029, cabelo: '#2a1c12' },
    { id: 'marcos', nome: 'Marcos Sentinela', fem: false, emi: 'gravacao', estilo: 'sensacionalista', voz: 1, sem: 51031, cabelo: '#1c1c1f' },
    { id: 'kelly', nome: 'Kelly Anzol', fem: true, emi: 'redepeixe', estilo: 'fofoqueira', voz: 0, sem: 51043, cabelo: '#c8902a', estiloCab: 14 },
    { id: 'paty', nome: 'Paty Lima', fem: true, emi: 'sobate', estilo: 'fofoqueira', voz: 0, sem: 51047, cabelo: '#7a2a1c', estiloCab: 31 },
    { id: 'bruno', nome: 'Bruno Tabela', fem: false, emi: 'espneu', estilo: 'estatistico', voz: 3, sem: 51053, cabelo: '#3a2a1c' },
    { id: 'livia', nome: 'Lívia Prancheta', fem: true, emi: 'esportreva', estilo: 'estatistico', voz: 0, sem: 51059, cabelo: '#1c1c1f', estiloCab: 12 },
    { id: 'osvaldo', nome: 'Osvaldo Prado', fem: false, emi: 'agricultura', estilo: 'seria', voz: 1, sem: 51061, cabelo: '#d6d6d2', velho: true },
    { id: 'dani', nome: 'Dani Urgente', fem: true, emi: 'cnnada', estilo: 'sensacionalista', voz: 0, sem: 51067, cabelo: '#2a1c12', estiloCab: 37 },
    { id: 'zeca', nome: 'Zeca Trombone', fem: false, emi: 'velhapanela', estilo: 'piadista', voz: 4, sem: 51071, cabelo: '#5a3a1c' },
  ];
  const REP = (id) => REPORTERES.find((r) => r.id === id) || REPORTERES[0];

  // ------------------------------------------------------------------ OS TEXTOS
  //   {0} o jogador · {1} o clube · {2} o adversário · {3} um número (posição, gols, jogos) · {4} a competição · {5} quem namora
  //   {6} a frase polêmica de antes · {7} o técnico · "masc|fem": a forma do jogador
  const TX = {
    responde: X('O que você responde?', 'What do you say?', '¿Qué respondes?', 'Cosa rispondi?', 'Que réponds-tu ?'),
    chama: X('{0}! {0}! Uma palavrinha, por favor!', '{0}! {0}! A quick word, please!', '¡{0}! ¡{0}! ¡Unas palabritas, por favor!', '{0}! {0}! Una parolina, per favore!', '{0} ! {0} ! Juste un mot, s’il te plaît !'),
    coletiva: X('Entrevista coletiva', 'Press conference', 'Conferencia de prensa', 'Conferenza stampa', 'Conférence de presse'),
    zonaMista: X('ZONA MISTA', 'MIXED ZONE', 'ZONA MIXTA', 'ZONA MISTA', 'ZONE MIXTE'),
    salaImprensa: X('SALA DE IMPRENSA', 'PRESS ROOM', 'SALA DE PRENSA', 'SALA STAMPA', 'SALLE DE PRESSE'),
    delegacao: X('ACESSO DAS DELEGAÇÕES', 'TEAM ENTRANCE', 'ACCESO DE LAS DELEGACIONES', 'INGRESSO SQUADRE', 'ENTRÉE DES ÉQUIPES'),
    tecnico: X('Técnico', 'Coach', 'Entrenador', 'Allenatore', 'Entraîneur'),
    presidente: X('Presidente do clube', 'Club president', 'Presidente del club', 'Presidente del club', 'Président du club'),
    apresentacao: X('APRESENTAÇÃO', 'UNVEILING', 'PRESENTACIÓN', 'PRESENTAZIONE', 'PRÉSENTATION'),
    bemVindoJ: X('BEM-VINDO, {0}!|BEM-VINDA, {0}!', 'WELCOME, {0}!|WELCOME, {0}!', '¡BIENVENIDO, {0}!|¡BIENVENIDA, {0}!', 'BENVENUTO, {0}!|BENVENUTA, {0}!', 'BIENVENUE, {0} !|BIENVENUE, {0} !'),
    primeira: X('Sim, você aí.', 'Yes, you there.', 'Sí, usted.', 'Sì, prego.', 'Oui, vous, là.'),
    apresenta: X('E hoje no programa: {0}! Seja bem-vindo.|E hoje no programa: {0}! Seja bem-vinda.', 'And today on the show: {0}! Welcome.', 'Y hoy en el programa: ¡{0}! Bienvenido.|Y hoy en el programa: ¡{0}! Bienvenida.', 'E oggi in studio: {0}! Benvenuto.|E oggi in studio: {0}! Benvenuta.', 'Et aujourd’hui sur le plateau : {0} ! Bienvenue.'),
    proxima: X('Próxima pergunta. Sim, você aí.', 'Next question. Yes, you there.', 'Siguiente pregunta. Sí, usted.', 'Prossima domanda. Sì, lei.', 'Question suivante. Oui, vous, là.'),
    assessora: X('Assessora do clube', 'Club press officer', 'Jefa de prensa del club', 'Addetta stampa del club', 'Attachée de presse du club'),
    abre: X('Pessoal, vamos começar. Uma pergunta por veículo, por favor.', 'Okay, everyone, let’s begin. One question per outlet, please.', 'Bueno, empezamos. Una pregunta por medio, por favor.', 'Bene, cominciamo. Una domanda per testata, per favore.', 'Bien, on commence. Une question par média, s’il vous plaît.'),
    fecha: X('Obrigada a todos. A coletiva está encerrada.', 'Thank you all. The press conference is over.', 'Gracias a todos. La conferencia terminó.', 'Grazie a tutti. La conferenza è conclusa.', 'Merci à tous. La conférence est terminée.'),
    // (7.6.21) as placas dos lugares e o aeroporto
    vestiario: X('VESTIÁRIO', 'LOCKER ROOM', 'VESTUARIO', 'SPOGLIATOIO', 'VESTIAIRE'),
    saidaOnibus: X('SAÍDA · ÔNIBUS', 'EXIT · BUSES', 'SALIDA · AUTOBUSES', 'USCITA · PULLMAN', 'SORTIE · BUS'),
    saida: X('SAÍDA', 'EXIT', 'SALIDA', 'USCITA', 'SORTIE'),
    imprensa: X('IMPRENSA', 'PRESS', 'PRENSA', 'STAMPA', 'PRESSE'),
    bilheteria: X('BILHETERIA', 'TICKETS', 'TAQUILLA', 'BIGLIETTERIA', 'BILLETTERIE'),
    vai: X('VAI, {0}!', 'GO, {0}!', '¡VAMOS, {0}!', 'FORZA, {0}!', 'ALLEZ, {0} !'),
    desembarque: X('DESEMBARQUE', 'ARRIVALS', 'LLEGADAS', 'ARRIVI', 'ARRIVÉES'),
    bemVindo: X('BEM-VINDOS A {0}', 'WELCOME TO {0}', 'BIENVENIDOS A {0}', 'BENVENUTI A {0}', 'BIENVENUE À {0}'),
    cafe: X('CAFÉ', 'COFFEE', 'CAFÉ', 'CAFFÈ', 'CAFÉ'),
    // (7.6.21) os programas: a abertura (o {9} é o nome do programa) e a despedida
    abreTV1: X('Boa noite! Começa agora o {9}, e o convidado de hoje é {0}!|Boa noite! Começa agora o {9}, e a convidada de hoje é {0}!', 'Good evening! {9} starts now, and today’s guest is {0}!', '¡Buenas noches! Empieza ahora {9}, y el invitado de hoy es {0}!|¡Buenas noches! Empieza ahora {9}, y la invitada de hoy es {0}!', 'Buonasera! Inizia ora {9}, e l’ospite di oggi è {0}!', 'Bonsoir ! {9} commence maintenant, et l’invité du jour est {0} !|Bonsoir ! {9} commence maintenant, et l’invitée du jour est {0} !'),
    abreTV2: X('Está no ar o {9}! E aqui no estúdio: {0}. Seja bem-vindo!|Está no ar o {9}! E aqui no estúdio: {0}. Seja bem-vinda!', '{9} is on the air! And here in the studio: {0}. Welcome!', '¡Está al aire {9}! Y aquí en el estudio: {0}. ¡Bienvenido!|¡Está al aire {9}! Y aquí en el estudio: {0}. ¡Bienvenida!', 'È in onda {9}! E qui in studio: {0}. Benvenuto!|È in onda {9}! E qui in studio: {0}. Benvenuta!', '{9} est à l’antenne ! Et ici, sur le plateau : {0}. Bienvenue !'),
    abreTV3: X('Atenção, pessoal de casa: {0} está aqui no {9}! Palmas!', 'Attention, folks at home: {0} is here on {9}! A round of applause!', 'Atención, gente de casa: ¡{0} está aquí en {9}! ¡Aplausos!', 'Attenzione, gente a casa: {0} è qui a {9}! Applausi!', 'Attention, chers téléspectateurs : {0} est ici dans {9} ! On applaudit !'),
    abreTV4: X('No {9} de hoje, ninguém menos que {0}! Que honra!', 'On today’s {9}, none other than {0}! What an honor!', 'En {9} de hoy, ¡nada menos que {0}! ¡Qué honor!', 'A {9} di oggi, nientemeno che {0}! Che onore!', 'Dans {9} aujourd’hui, rien de moins que {0} ! Quel honneur !'),
    fechaTV1: X('Obrigado por vir ao {9}! A casa é sua.§Obrigada por vir ao {9}! A casa é sua.', 'Thanks for coming to {9}! Make yourself at home.', '¡Gracias por venir a {9}! Esta es tu casa.', 'Grazie per essere venuto a {9}! Sei a casa tua.|Grazie per essere venuta a {9}! Sei a casa tua.', 'Merci d’être venu dans {9} ! Tu es ici chez toi.|Merci d’être venue dans {9} ! Tu es ici chez toi.'),
    fechaTV2: X('E foi isso! Uma salva de palmas para {0}! Até a próxima, pessoal.', 'And that’s it! A round of applause for {0}! See you next time, folks.', '¡Y eso fue todo! ¡Un aplauso para {0}! Hasta la próxima, gente.', 'Ed è tutto! Un applauso per {0}! Alla prossima, gente.', 'Et voilà ! Une salve d’applaudissements pour {0} ! À la prochaine, tout le monde.'),
    gramado: X('GRAMADO', 'PITCH', 'CAMPO', 'CAMPO', 'TERRAIN'),
    camarim: X('CAMARIM', 'BACKSTAGE', 'CAMERINO', 'CAMERINO', 'LOGES'),
    noAr: X('NO AR', 'ON AIR', 'AL AIRE', 'IN ONDA', 'À L’ANTENNE'),
    aplausos: X('APLAUSOS', 'APPLAUSE', 'APLAUSOS', 'APPLAUSI', 'APPLAUDISSEMENTS'),
    chegadas: X('CHEGADAS', 'ARRIVALS', 'LLEGADAS', 'ARRIVI', 'ARRIVÉES'),
    voo: X('VOO', 'FLIGHT', 'VUELO', 'VOLO', 'VOL'),
    origem: X('ORIGEM', 'FROM', 'ORIGEN', 'DA', 'PROVENANCE'),
    hora: X('HORA', 'TIME', 'HORA', 'ORA', 'HEURE'),
    situacao: X('SITUAÇÃO', 'STATUS', 'ESTADO', 'STATO', 'STATUT'),
    pousou: X('POUSOU', 'LANDED', 'ATERRIZÓ', 'ATTERRATO', 'ATTERRI'),
    noHorario: X('NO HORÁRIO', 'ON TIME', 'A TIEMPO', 'IN ORARIO', 'À L’HEURE'),
    atrasado: X('ATRASADO', 'DELAYED', 'RETRASADO', 'IN RITARDO', 'EN RETARD'),
    desembarcando: X('DESEMBARCANDO', 'DEPLANING', 'DESEMBARCANDO', 'SBARCO', 'DÉBARQUEMENT'),
    chamaAero: X('{0}! {0}! Bem-vindo a {8}! Uma palavrinha antes do jogo?|{0}! {0}! Bem-vinda a {8}! Uma palavrinha antes do jogo?', '{0}! {0}! Welcome to {8}! A quick word before the game?',
      '¡{0}! ¡{0}! ¡Bienvenido a {8}! ¿Unas palabritas antes del partido?|¡{0}! ¡{0}! ¡Bienvenida a {8}! ¿Unas palabritas antes del partido?', '{0}! {0}! Benvenuto a {8}! Una parolina prima della partita?|{0}! {0}! Benvenuta a {8}! Una parolina prima della partita?',
      '{0} ! {0} ! Bienvenue à {8} ! Juste un mot avant le match ?'),
  };
  // como cada um abre a pergunta (o jeito do repórter); 2 de cada
  const ABRE = {
    seria: [X('{0}, com licença. Uma pergunta direta.', '{0}, excuse me. A straight question.', '{0}, con permiso. Una pregunta directa.', '{0}, permesso. Una domanda diretta.', '{0}, excusez-moi. Une question directe.'),
      X('{0}, obrigado pelo tempo. Vamos ao que interessa.§{0}, obrigada pelo tempo. Vamos ao que interessa.', '{0}, thanks for your time. Let’s get to the point.', '{0}, gracias por tu tiempo. Vamos a lo importante.', '{0}, grazie del tempo. Veniamo al punto.', '{0}, merci pour ton temps. Allons à l’essentiel.')],
    sensacionalista: [X('URGENTE! Estamos ao vivo com {0}! Exclusivo!', 'BREAKING! We’re live with {0}! Exclusive!', '¡URGENTE! ¡Estamos en vivo con {0}! ¡Exclusivo!', 'ULTIM’ORA! Siamo in diretta con {0}! In esclusiva!', 'URGENT ! On est en direct avec {0} ! Exclusif !'),
      X('Atenção, Brasil! {0} vai falar agora, só aqui!', 'Attention, Brazil! {0} is about to speak, only here!', '¡Atención, Brasil! ¡{0} va a hablar ahora, solo aquí!', 'Attenzione, Brasile! {0} sta per parlare, solo qui!', 'Attention, Brésil ! {0} va parler, seulement ici !')],
    estatistico: [X('{0}, os números não mentem.', '{0}, numbers don’t lie.', '{0}, los números no mienten.', '{0}, i numeri non mentono.', '{0}, les chiffres ne mentent pas.'),
      X('{0}, eu fiz as contas aqui na prancheta.', '{0}, I ran the numbers on my clipboard.', '{0}, hice las cuentas aquí en la tablilla.', '{0}, ho fatto i conti qui sulla cartellina.', '{0}, j’ai fait les calculs sur mon bloc.')],
    piadista: [X('{0}, vem cá, sem fugir da câmera!', '{0}, come here, don’t run from the camera!', '{0}, ven acá, ¡no te escapes de la cámara!', '{0}, vieni qui, non scappare dalla telecamera!', '{0}, viens par ici, ne fuis pas la caméra !'),
      X('Olha só quem apareceu! {0}, minha mãe mandou um beijo!', 'Look who showed up! {0}, my mom sends a kiss!', '¡Mira quién apareció! ¡{0}, mi mamá te manda un beso!', 'Guarda chi si vede! {0}, mia mamma ti manda un bacio!', 'Regardez qui voilà ! {0}, ma mère t’embrasse !')],
    fofoqueira: [X('{0}, meu amor, só uma perguntinha!', '{0}, darling, just one tiny question!', '{0}, cariño, ¡solo una preguntita!', '{0}, tesoro, solo una domandina!', '{0}, mon chou, juste une petite question !'),
      X('{0}! Que bom te ver! Rapidinho, prometo!', '{0}! So good to see you! Super quick, I promise!', '¡{0}! ¡Qué bueno verte! ¡Rapidito, lo prometo!', '{0}! Che bello vederti! Velocissimo, promesso!', '{0} ! Trop contente de te voir ! Vite fait, promis !')],
  };
  // a reação do repórter: [depois de uma resposta calma, depois de uma resposta polêmica]
  // no meio da entrevista (a 1ª de duas respostas foi polêmica): reage sem se despedir
  const MEIO = {
    seria: X('Hum. Anotado.', 'Hm. Noted.', 'Mmm. Anotado.', 'Mmm. Preso nota.', 'Hum. C’est noté.'),
    piadista: X('Eita! Essa vai pro ar!', 'Whoa! That one’s going on air!', '¡Epa! ¡Eso sale al aire!', 'Ops! Questa va in onda!', 'Oh là ! Celle-là passe à l’antenne !'),
    sensacionalista: X('Vocês ouviram isso?!', 'Did you hear that?!', '¡¿Escucharon eso?!', 'Avete sentito?!', 'Vous avez entendu ça ?!'),
    fofoqueira: X('Ai, gente! Que babado!', 'Oh my! What a scoop!', '¡Ay, por favor! ¡Qué chisme!', 'Oddio! Che scoop!', 'Oh là là ! Quel scoop !'),
    estatistico: X('Hum. Não é o que a planilha mostra.', 'Hm. That’s not what my spreadsheet says.', 'Mmm. No es lo que dice mi planilla.', 'Mmm. Non è quello che dice il mio foglio.', 'Hum. Ce n’est pas ce que dit mon tableau.'),
  };
  const REAGE = {
    seria: [X('Obrigado, {0}. Até a próxima.§Obrigada, {0}. Até a próxima.', 'Thank you, {0}. Until next time.', 'Gracias, {0}. Hasta la próxima.', 'Grazie, {0}. Alla prossima.', 'Merci, {0}. À la prochaine.'),
      X('...Anotado. Obrigado pela franqueza.§...Anotado. Obrigada pela franqueza.', '...Noted. Thanks for being frank.', '...Anotado. Gracias por la franqueza.', '...Preso nota. Grazie per la franchezza.', '...C’est noté. Merci pour la franchise.')],
    sensacionalista: [X('Vocês ouviram! Palavra de quem entende!', 'You heard it! Straight from the source!', '¡Lo escucharon! ¡Palabra de quien sabe!', 'Avete sentito! Parola di chi se ne intende!', 'Vous avez entendu ! Parole de connaisseur !'),
      X('BOMBA! Vocês ouviram! Isso vai dar o que falar!', 'BOMBSHELL! You heard it! This is going to make waves!', '¡BOMBA! ¡Lo escucharon! ¡Esto va a dar que hablar!', 'BOMBA! Avete sentito! Se ne parlerà a lungo!', 'BOMBE ! Vous avez entendu ! Ça va faire du bruit !')],
    estatistico: [X('Bate com os meus números. Obrigado.§Bate com os meus números. Obrigada.', 'Matches my numbers. Thank you.', 'Coincide con mis números. Gracias.', 'Torna con i miei numeri. Grazie.', 'Ça colle avec mes chiffres. Merci.'),
      X('Curioso. Os números dizem outra coisa. Obrigado.§Curioso. Os números dizem outra coisa. Obrigada.', 'Interesting. The numbers say otherwise. Thanks.', 'Curioso. Los números dicen otra cosa. Gracias.', 'Curioso. I numeri dicono altro. Grazie.', 'Curieux. Les chiffres disent autre chose. Merci.')],
    piadista: [X('Isso aí! Vou mostrar pra minha mãe!', 'That’s the spirit! I’m showing this to my mom!', '¡Eso! ¡Se lo voy a mostrar a mi mamá!', 'Così si fa! Lo faccio vedere a mia mamma!', 'C’est ça ! Je vais montrer ça à ma mère !'),
      X('Eita! Corta, corta! ...Não, deixa rodando.', 'Whoa! Cut, cut! ...No, keep rolling.', '¡Epa! ¡Corta, corta! ...No, deja grabando.', 'Ops! Taglia, taglia! ...No, lascia girare.', 'Oh là ! Coupez, coupez ! ...Non, laissez tourner.')],
    fofoqueira: [X('Que fofura! Obrigada, viu?', 'So sweet! Thanks, okay?', '¡Qué ternura! Gracias, ¿eh?', 'Che dolcezza! Grazie, eh?', 'Trop mignon ! Merci, hein ?'),
      X('Uiii! Isso vai render! Beijo, {0}!', 'Ooooh! This is going to be juicy! Kisses, {0}!', '¡Uyyy! ¡Esto va a dar que hablar! ¡Besos, {0}!', 'Uhhh! Questa farà rumore! Baci, {0}!', 'Ouhhh ! Ça va faire jaser ! Bisous, {0} !')],
  };
  // ---- AS SITUAÇÕES: id, quando (antes/depois/pessoal/coletiva/polemica), a pergunta e as 4 respostas (humilde, tranquilo,
  //   problemático, boçal). A ordem aqui não importa: a prioridade é decidida em escolherSituacoes.
  const S_ = (id, quando, q, r) => ({ id, quando, q, r });
  const SIT = [
    // ---------------- ANTES DO JOGO
    S_('final', 'antes', X('Final da {4} contra o {2}. Dá para dormir na véspera de um jogo desses?', '{4} final against {2}. Can you even sleep the night before a game like this?', 'Final de la {4} contra {2}. ¿Se puede dormir la noche antes de un partido así?', 'Finale di {4} contro {2}. Si riesce a dormire la notte prima di una partita così?', 'Finale de la {4} contre {2}. On arrive à dormir la veille d’un match pareil ?'), [
      X('Dormi pouco, confesso. Mas quem joga final é o grupo inteiro, não eu.', 'I barely slept, I admit. But it’s the whole squad that plays a final, not me.', 'Dormí poco, lo confieso. Pero la final la juega todo el grupo, no yo.', 'Ho dormito poco, lo ammetto. Ma una finale la gioca tutto il gruppo, non io.', 'J’ai peu dormi, je l’avoue. Mais une finale, c’est tout le groupe qui la joue, pas moi.'),
      X('Dormi bem. Final se joga com a cabeça fria.', 'I slept fine. You play a final with a cool head.', 'Dormí bien. Una final se juega con la cabeza fría.', 'Ho dormito bene. Una finale si gioca a mente fredda.', 'J’ai bien dormi. Une finale se joue la tête froide.'),
      X('Pressão é para quem não treinou. Eu treinei.', 'Pressure is for people who didn’t train. I did.', 'La presión es para quien no entrenó. Yo entrené.', 'La pressione è per chi non si è allenato. Io l’ho fatto.', 'La pression, c’est pour ceux qui ne se sont pas entraînés. Moi, si.'),
      X('Dormi feito pedra. Quem tem que perder o sono é o {2}.', 'Slept like a rock. {2} are the ones who should be losing sleep.', 'Dormí como una piedra. El que tiene que perder el sueño es {2}.', 'Ho dormito come un sasso. È {2} che deve perdere il sonno.', 'J’ai dormi comme une pierre. C’est {2} qui doit perdre le sommeil.')]),
    S_('decisao', 'antes', X('Hoje é decisão. Se perder, complica. Como o grupo está?', 'Today’s a decider. Lose and it gets tough. How’s the squad?', 'Hoy es una decisión. Si pierden, se complica. ¿Cómo está el grupo?', 'Oggi è decisiva. Se perdete, si complica. Come sta il gruppo?', 'Aujourd’hui, c’est décisif. Si vous perdez, ça se complique. Comment va le groupe ?'), [
      X('Unido. Cada um vai dar o que tem, e o que faltar a gente corre.', 'United. Everyone will give what they’ve got, and we’ll run for whatever’s missing.', 'Unido. Cada uno dará lo que tiene, y lo que falte lo corremos.', 'Unito. Ognuno darà quello che ha, e quello che manca lo corriamo.', 'Uni. Chacun va donner ce qu’il a, et ce qui manque, on le court.'),
      X('Tranquilo. A gente se preparou a semana toda para isso.', 'Calm. We prepared all week for this.', 'Tranquilo. Nos preparamos toda la semana para esto.', 'Tranquillo. Ci siamo preparati tutta la settimana per questo.', 'Serein. On s’est préparés toute la semaine pour ça.'),
      X('O grupo está pronto. Se alguém tremer, que fique no banco.', 'The squad is ready. If anyone’s shaking, they can stay on the bench.', 'El grupo está listo. Si alguien tiembla, que se quede en el banco.', 'Il gruppo è pronto. Se qualcuno trema, resti in panchina.', 'Le groupe est prêt. Si quelqu’un tremble, qu’il reste sur le banc.'),
      X('Decisão? Para mim é treino com torcida. Pode escrever o placar.', 'A decider? For me it’s practice with a crowd. You can write down the score.', '¿Decisión? Para mí es un entrenamiento con hinchada. Ya puedes anotar el marcador.', 'Decisiva? Per me è un allenamento col pubblico. Puoi già scrivere il risultato.', 'Décisif ? Pour moi, c’est un entraînement avec du public. Tu peux déjà écrire le score.')]),
    S_('viagem', 'antes', X('Foram horas de viagem até {8}. O cansaço pesa no jogo de hoje?', 'Hours of travel to {8}. Will the tiredness weigh on today’s game?', 'Fueron horas de viaje hasta {8}. ¿El cansancio pesará en el partido de hoy?', 'Ore di viaggio fino a {8}. La stanchezza peserà sulla partita di oggi?', 'Des heures de voyage jusqu’à {8}. La fatigue va peser sur le match d’aujourd’hui ?'), [
      X('O clube cuidou de tudo. Agora é descansar e respeitar o adversário.', 'The club took care of everything. Now we rest and respect the opponent.', 'El club se encargó de todo. Ahora toca descansar y respetar al rival.', 'Il club ha pensato a tutto. Ora si riposa e si rispetta l’avversario.', 'Le club s’est occupé de tout. Maintenant on se repose et on respecte l’adversaire.'),
      X('Viagem faz parte. Dormi no avião e estou inteiro.|Viagem faz parte. Dormi no avião e estou inteira.', 'Travel is part of it. I slept on the plane and I’m fine.', 'Viajar es parte del trabajo. Dormí en el avión y estoy entero.|Viajar es parte del trabajo. Dormí en el avión y estoy entera.', 'Il viaggio fa parte del lavoro. Ho dormito in aereo e sto benissimo.', 'Le voyage, ça fait partie du métier. J’ai dormi dans l’avion et je suis en forme.'),
      X('Cansaço é desculpa. Quem reclamar da viagem nem devia ter embarcado.', 'Tiredness is an excuse. Whoever complains about the trip shouldn’t have boarded.', 'El cansancio es una excusa. El que se queje del viaje ni debería haber subido al avión.', 'La stanchezza è una scusa. Chi si lamenta del viaggio non doveva nemmeno salire sull’aereo.', 'La fatigue, c’est une excuse. Celui qui se plaint du voyage n’aurait pas dû embarquer.'),
      X('Cansado? Eu vim de avião, não a pé. O {2} que se prepare.|Cansada? Eu vim de avião, não a pé. O {2} que se prepare.', 'Tired? I came by plane, not on foot. {2} had better get ready.', '¿Cansado? Vine en avión, no a pie. Que {2} se prepare.|¿Cansada? Vine en avión, no a pie. Que {2} se prepare.', 'Stanco? Sono venuto in aereo, non a piedi. Il {2} si prepari.|Stanca? Sono venuta in aereo, non a piedi. Il {2} si prepari.', 'Fatigué ? Je suis venu en avion, pas à pied. Que {2} se prépare.|Fatiguée ? Je suis venue en avion, pas à pied. Que {2} se prépare.')]),
    S_('classico', 'antes', X('Clássico contra o {2}. A cidade para. O que esse jogo significa para você?', 'Derby against {2}. The whole city stops. What does this game mean to you?', 'Clásico contra {2}. La ciudad se paraliza. ¿Qué significa este partido para ti?', 'Derby contro {2}. La città si ferma. Cosa significa per te questa partita?', 'Derby contre {2}. La ville s’arrête. Qu’est-ce que ce match représente pour toi ?'), [
      X('Significa muito para a torcida, e eu jogo por ela. Respeito o {2}.', 'It means a lot to the fans, and I play for them. I respect {2}.', 'Significa mucho para la hinchada, y yo juego por ella. Respeto a {2}.', 'Significa molto per i tifosi, e io gioco per loro. Rispetto {2}.', 'Ça compte énormément pour les supporters, et je joue pour eux. Je respecte {2}.'),
      X('São três pontos como os outros, só que com mais barulho.', 'It’s three points like any other, just louder.', 'Son tres puntos como los demás, solo que con más ruido.', 'Sono tre punti come gli altri, solo con più rumore.', 'Ce sont trois points comme les autres, juste avec plus de bruit.'),
      X('Significa que alguém vai sair chorando. E não vai ser a gente.', 'It means someone’s leaving in tears. And it won’t be us.', 'Significa que alguien va a salir llorando. Y no vamos a ser nosotros.', 'Significa che qualcuno uscirà in lacrime. E non saremo noi.', 'Ça veut dire que quelqu’un va repartir en pleurant. Et ce ne sera pas nous.'),
      X('O {2}? Vou guardar a camisa deles de lembrança no vestiário.', '{2}? I’m keeping their shirt as a souvenir in the locker room.', '¿{2}? Me voy a quedar con su camiseta de recuerdo en el vestuario.', '{2}? Mi terrò la loro maglia come ricordo nello spogliatoio.', '{2} ? Je vais garder leur maillot en souvenir dans le vestiaire.')]),
    S_('zona', 'antes', X('O {1} está brigando contra o rebaixamento. Dá medo?', '{1} are fighting relegation. Is it scary?', '{1} está peleando contra el descenso. ¿Da miedo?', '{1} lotta per non retrocedere. Fa paura?', '{1} lutte contre la relégation. Ça fait peur ?'), [
      X('Dá responsabilidade. A gente deve isso à torcida e vai lutar até o fim.', 'It gives us responsibility. We owe it to the fans and we’ll fight to the end.', 'Da responsabilidad. Se lo debemos a la hinchada y vamos a luchar hasta el final.', 'Dà responsabilità. Lo dobbiamo ai tifosi e lotteremo fino alla fine.', 'Ça donne des responsabilités. On le doit aux supporters et on se battra jusqu’au bout.'),
      X('Medo não resolve. Treino e calma resolvem.', 'Fear doesn’t fix anything. Training and calm do.', 'El miedo no resuelve nada. El entrenamiento y la calma, sí.', 'La paura non risolve niente. Allenamento e calma sì.', 'La peur ne règle rien. L’entraînement et le calme, si.'),
      X('Medo tem quem não joga. Tem gente aqui que precisa acordar.', 'Fear is for people who don’t play. Some people here need to wake up.', 'El miedo lo tiene quien no juega. Hay gente aquí que tiene que despertar.', 'La paura ce l’ha chi non gioca. Qui c’è gente che deve svegliarsi.', 'La peur, c’est pour ceux qui ne jouent pas. Certains ici doivent se réveiller.'),
      X('Rebaixamento? Comigo em campo? Isso é piada.', 'Relegation? With me on the pitch? That’s a joke.', '¿Descenso? ¿Conmigo en la cancha? Eso es un chiste.', 'Retrocessione? Con me in campo? È uno scherzo.', 'La relégation ? Avec moi sur le terrain ? C’est une blague.')]),
    S_('g4', 'antes', X('O {1} está no G4, brigando pelo acesso. Já dá para sonhar com a Série A?', '{1} are in the top four, chasing promotion. Can you dream of Série A yet?', '{1} está en el G4, peleando el ascenso. ¿Ya se puede soñar con la Serie A?', '{1} è tra le prime quattro, in corsa per la promozione. Si può già sognare la Serie A?', '{1} est dans le top 4, à la lutte pour la montée. On peut déjà rêver de la Série A ?'), [
      X('Sonhar a gente sonha, mas o pé fica no chão. Falta muito.', 'We do dream, but with our feet on the ground. There’s a long way to go.', 'Soñar soñamos, pero con los pies en la tierra. Falta mucho.', 'Sognare sì, ma coi piedi per terra. Manca tanto.', 'Rêver, on rêve, mais les pieds sur terre. Il reste beaucoup à faire.'),
      X('Um jogo de cada vez. A tabela a gente olha no fim.', 'One game at a time. We’ll look at the table at the end.', 'Partido a partido. La tabla la miramos al final.', 'Una partita alla volta. La classifica la guardiamo alla fine.', 'Un match à la fois. Le classement, on le regardera à la fin.'),
      X('Sonhar? Eu já estou fazendo as malas para a Série A.', 'Dream? I’m already packing my bags for Série A.', '¿Soñar? Yo ya estoy haciendo las maletas para la Serie A.', 'Sognare? Io sto già facendo le valigie per la Serie A.', 'Rêver ? Moi, je fais déjà mes valises pour la Série A.'),
      X('A Série A já devia ter mandado o convite. Está demorando.', 'Série A should have sent the invitation already. It’s taking a while.', 'La Serie A ya debería haber mandado la invitación. Se está tardando.', 'La Serie A avrebbe già dovuto mandare l’invito. Ci sta mettendo un po’.', 'La Série A aurait déjà dû envoyer l’invitation. Elle traîne.')]),
    S_('lider', 'antes', X('O {1} é o líder. O que falta para levantar a taça?', '{1} are top of the table. What’s missing to lift the trophy?', '{1} es el líder. ¿Qué falta para levantar la copa?', '{1} è in testa. Cosa manca per alzare la coppa?', '{1} est leader. Qu’est-ce qui manque pour soulever le trophée ?'), [
      X('Falta muito jogo. Ser líder agora não ganha nada.', 'Lots of games left. Being top now wins you nothing.', 'Faltan muchos partidos. Ser líder ahora no gana nada.', 'Mancano tante partite. Essere primi ora non fa vincere niente.', 'Il reste beaucoup de matchs. Être leader maintenant ne fait rien gagner.'),
      X('Continuar fazendo o simples. Liderança se mantém com trabalho.', 'Keep doing the simple things. You keep the lead with hard work.', 'Seguir haciendo lo simple. El liderato se mantiene trabajando.', 'Continuare a fare le cose semplici. Il primato si mantiene col lavoro.', 'Continuer à faire simple. La première place se garde en travaillant.'),
      X('Falta os outros aceitarem que não vão alcançar.', 'Just for the others to accept they won’t catch us.', 'Falta que los demás acepten que no nos van a alcanzar.', 'Manca solo che gli altri accettino che non ci raggiungeranno.', 'Il manque juste que les autres acceptent qu’ils ne nous rattraperont pas.'),
      X('Falta marcar a data da festa. O resto é detalhe.', 'Just setting a date for the party. The rest is details.', 'Falta poner la fecha de la fiesta. Lo demás es detalle.', 'Manca solo fissare la data della festa. Il resto sono dettagli.', 'Il manque juste la date de la fête. Le reste, ce sont des détails.')]),
    S_('seqBoa', 'antes', X('São {3} vitórias seguidas. Qual é o segredo?', '{3} wins in a row. What’s the secret?', 'Son {3} victorias seguidas. ¿Cuál es el secreto?', 'Sono {3} vittorie di fila. Qual è il segreto?', '{3} victoires d’affilée. Quel est le secret ?'), [
      X('O segredo é o grupo. Eu só faço a minha parte.', 'The secret is the squad. I just do my part.', 'El secreto es el grupo. Yo solo hago mi parte.', 'Il segreto è il gruppo. Io faccio solo la mia parte.', 'Le secret, c’est le groupe. Je fais juste ma part.'),
      X('Nenhum segredo. Trabalho e concentração.', 'No secret. Hard work and focus.', 'Ningún secreto. Trabajo y concentración.', 'Nessun segreto. Lavoro e concentrazione.', 'Aucun secret. Du travail et de la concentration.'),
      X('O segredo é que agora o time está me ouvindo.', 'The secret is that the team finally listens to me.', 'El secreto es que ahora el equipo me escucha.', 'Il segreto è che adesso la squadra mi ascolta.', 'Le secret, c’est que l’équipe m’écoute enfin.'),
      X('O segredo tem nome e sobrenome. Você está falando com ele.|O segredo tem nome e sobrenome. Você está falando com ela.', 'The secret has a first and last name. You’re talking to it.', 'El secreto tiene nombre y apellido. Estás hablando con él.|El secreto tiene nombre y apellido. Estás hablando con ella.', 'Il segreto ha nome e cognome. Ci stai parlando.', 'Le secret a un nom et un prénom. Tu lui parles.')]),
    S_('maFase', 'antes', X('Já são {3} jogos sem vencer. O que está acontecendo com o {1}?', 'That’s {3} games without a win. What’s going on with {1}?', 'Ya son {3} partidos sin ganar. ¿Qué le pasa a {1}?', 'Sono già {3} partite senza vincere. Cosa succede a {1}?', 'Déjà {3} matchs sans victoire. Qu’est-ce qui se passe avec {1} ?'), [
      X('Todo mundo tem culpa, eu também. A gente vai sair dessa junto.', 'Everyone’s to blame, me too. We’ll get out of this together.', 'Todos tenemos culpa, yo también. Vamos a salir de esta juntos.', 'È colpa di tutti, anche mia. Ne usciremo insieme.', 'Tout le monde est fautif, moi aussi. On va s’en sortir ensemble.'),
      X('Fase ruim passa. A gente precisa de uma vitória para destravar.', 'Bad spells pass. We need one win to get going again.', 'Las malas rachas pasan. Necesitamos una victoria para destrabarnos.', 'I periodi no passano. Ci serve una vittoria per sbloccarci.', 'Les mauvaises passes, ça passe. Il nous faut une victoire pour nous débloquer.'),
      X('Tem gente aqui que não está jogando o que sabe. Não vou citar nomes.', 'Some people here aren’t playing at their level. I won’t name names.', 'Hay gente aquí que no está jugando lo que sabe. No voy a dar nombres.', 'Qui c’è chi non gioca come sa. Non faccio nomi.', 'Certains ici ne jouent pas à leur niveau. Je ne citerai pas de noms.'),
      X('Pergunta para quem não está acertando um passe. Não sou eu.', 'Ask whoever can’t complete a pass. It’s not me.', 'Pregúntale a quien no acierta un pase. No soy yo.', 'Chiedi a chi non azzecca un passaggio. Non sono io.', 'Demande à celui qui ne réussit pas une passe. Ce n’est pas moi.')]),
    S_('seca', 'antes', X('Faz {3} jogos que você não marca. A seca preocupa?', 'You haven’t scored in {3} games. Is the drought worrying?', 'Hace {3} partidos que no marcas. ¿La sequía preocupa?', 'Non segni da {3} partite. Il digiuno preoccupa?', 'Tu n’as pas marqué depuis {3} matchs. La disette t’inquiète ?'), [
      X('Preocupa, mas se o time ganhar, o gol pode esperar.', 'It does, but if the team wins, my goal can wait.', 'Preocupa, pero si el equipo gana, el gol puede esperar.', 'Preoccupa, ma se la squadra vince, il gol può aspettare.', 'Un peu, mais si l’équipe gagne, le but peut attendre.'),
      X('Não. O gol é consequência. Ele vai sair.', 'No. Goals come naturally. It’ll come.', 'No. El gol es consecuencia. Va a llegar.', 'No. Il gol è una conseguenza. Arriverà.', 'Non. Le but est une conséquence. Il viendra.'),
      X('Se a bola chegasse direito, já tinha saído. Sigo esperando.', 'If the ball reached me properly, it would’ve come already. Still waiting.', 'Si la pelota me llegara bien, ya habría salido. Sigo esperando.', 'Se il pallone mi arrivasse bene, sarebbe già arrivato. Aspetto ancora.', 'Si le ballon m’arrivait correctement, il serait déjà venu. J’attends toujours.'),
      X('Seca? Estou economizando gol para os jogos que importam.', 'Drought? I’m saving goals for the games that matter.', '¿Sequía? Estoy ahorrando goles para los partidos que importan.', 'Digiuno? Sto risparmiando gol per le partite che contano.', 'Disette ? J’économise mes buts pour les matchs qui comptent.')]),
    S_('advForte', 'antes', X('O {2} é muito mais forte no papel. Dá para encarar?', '{2} are much stronger on paper. Can you take them on?', '{2} es mucho más fuerte en los papeles. ¿Se le puede hacer frente?', '{2} è molto più forte sulla carta. Si può affrontare?', '{2} est bien plus fort sur le papier. Vous pouvez lui tenir tête ?'), [
      X('No papel eles são melhores. Em campo, a gente vai correr o dobro.', 'On paper they’re better. On the pitch, we’ll run twice as hard.', 'En los papeles son mejores. En la cancha vamos a correr el doble.', 'Sulla carta sono migliori. In campo correremo il doppio.', 'Sur le papier, ils sont meilleurs. Sur le terrain, on va courir deux fois plus.'),
      X('Papel não entra em campo. Vamos jogar o nosso jogo.', 'Paper doesn’t play. We’ll play our game.', 'El papel no juega. Vamos a jugar nuestro partido.', 'La carta non scende in campo. Giocheremo il nostro gioco.', 'Le papier ne joue pas. On va jouer notre jeu.'),
      X('Mais forte no papel? Papel eu uso para outra coisa.', 'Stronger on paper? I use paper for other things.', '¿Más fuerte en los papeles? El papel lo uso para otra cosa.', 'Più forte sulla carta? La carta la uso per altro.', 'Plus fort sur le papier ? Le papier, je l’utilise pour autre chose.'),
      X('Mais forte? Eles é que têm que se preocupar comigo.', 'Stronger? They’re the ones who should worry about me.', '¿Más fuerte? Ellos son los que tienen que preocuparse por mí.', 'Più forte? Sono loro che devono preoccuparsi di me.', 'Plus fort ? C’est eux qui doivent s’inquiéter de moi.')]),
    S_('advFraco', 'antes', X('O {2} vem mal. É obrigação vencer hoje?', '{2} are in poor form. Is winning today a must?', '{2} viene mal. ¿Es obligación ganar hoy?', '{2} è in crisi. Vincere oggi è un obbligo?', '{2} est en difficulté. Gagner aujourd’hui, c’est une obligation ?'), [
      X('Não tem jogo fácil. Se a gente relaxar, eles castigam.', 'There’s no easy game. If we relax, they’ll punish us.', 'No hay partido fácil. Si nos relajamos, nos castigan.', 'Non ci sono partite facili. Se ci rilassiamo, ci puniscono.', 'Il n’y a pas de match facile. Si on se relâche, ils nous punissent.'),
      X('É um jogo para respeitar. A obrigação é jogar bem.', 'It’s a game to respect. The duty is to play well.', 'Es un partido para respetar. La obligación es jugar bien.', 'È una partita da rispettare. L’obbligo è giocare bene.', 'C’est un match à respecter. L’obligation, c’est de bien jouer.'),
      X('É obrigação, sim. Se não ganhar, alguém vai ter que se explicar.', 'It’s a must, yes. If we don’t win, someone will have to explain themselves.', 'Es obligación, sí. Si no ganamos, alguien tendrá que dar explicaciones.', 'È un obbligo, sì. Se non vinciamo, qualcuno dovrà spiegarsi.', 'C’est une obligation, oui. Si on ne gagne pas, quelqu’un devra s’expliquer.'),
      X('Vai ser goleada. Pode chamar o placar eletrônico de calculadora.', 'It’ll be a thrashing. You can call the scoreboard a calculator.', 'Va a ser goleada. Al marcador electrónico lo pueden llamar calculadora.', 'Sarà una goleada. Il tabellone potete chiamarlo calcolatrice.', 'Ça va être une raclée. Le tableau d’affichage, appelez-le calculatrice.')]),
    S_('estreia', 'antes', X('É a sua estreia com a camisa do {1}. O que a torcida pode esperar?', 'It’s your debut in the {1} shirt. What can the fans expect?', 'Es tu debut con la camiseta de {1}. ¿Qué puede esperar la hinchada?', 'È il tuo esordio con la maglia di {1}. Cosa possono aspettarsi i tifosi?', 'C’est tes débuts sous le maillot de {1}. À quoi les supporters peuvent-ils s’attendre ?'), [
      X('Muita entrega. Cheguei para somar e aprender com o grupo.', 'Total commitment. I came to add to the team and learn from the squad.', 'Mucha entrega. Llegué para sumar y aprender del grupo.', 'Tanta dedizione. Sono arrivato per dare una mano e imparare dal gruppo.|Tanta dedizione. Sono arrivata per dare una mano e imparare dal gruppo.', 'Beaucoup d’engagement. Je suis venu pour apporter et apprendre du groupe.|Beaucoup d’engagement. Je suis venue pour apporter et apprendre du groupe.'),
      X('Pode esperar trabalho. O resto vem com o tempo.', 'They can expect hard work. The rest comes with time.', 'Puede esperar trabajo. Lo demás llega con el tiempo.', 'Possono aspettarsi lavoro. Il resto viene col tempo.', 'Ils peuvent s’attendre à du travail. Le reste viendra avec le temps.'),
      X('Pode esperar gol. E quem não gostar, que se acostume.', 'They can expect goals. And whoever doesn’t like it can get used to it.', 'Puede esperar goles. Y al que no le guste, que se acostumbre.', 'Possono aspettarsi gol. E a chi non piace, si abitui.', 'Ils peuvent s’attendre à des buts. Et ceux que ça dérange s’y habitueront.'),
      X('Pode esperar o melhor jogador que já vestiu essa camisa.|Pode esperar a melhor jogadora que já vestiu essa camisa.', 'They can expect the best player to ever wear this shirt.', 'Puede esperar al mejor jugador que se puso esta camiseta.|Puede esperar a la mejor jugadora que se puso esta camiseta.', 'Possono aspettarsi il miglior giocatore che abbia mai indossato questa maglia.|Possono aspettarsi la miglior giocatrice che abbia mai indossato questa maglia.', 'Ils peuvent s’attendre au meilleur joueur à avoir porté ce maillot.|Ils peuvent s’attendre à la meilleure joueuse à avoir porté ce maillot.')]),
    S_('voltaExpulsao', 'antes', X('Você volta depois de ser expulso no último jogo. Aprendeu a lição?|Você volta depois de ser expulsa no último jogo. Aprendeu a lição?', 'You’re back after being sent off last game. Did you learn your lesson?', 'Vuelves después de ser expulsado en el último partido. ¿Aprendiste la lección?|Vuelves después de ser expulsada en el último partido. ¿Aprendiste la lección?', 'Torni dopo l’espulsione nell’ultima partita. Hai imparato la lezione?', 'Tu reviens après ton expulsion au dernier match. Tu as retenu la leçon ?'), [
      X('Aprendi. Deixei o time na mão e pedi desculpas ao grupo.', 'I did. I let the team down and apologized to the squad.', 'Aprendí. Dejé al equipo colgado y le pedí disculpas al grupo.', 'Sì. Ho lasciato la squadra in difficoltà e ho chiesto scusa al gruppo.', 'Oui. J’ai laissé tomber l’équipe et je me suis excusé auprès du groupe.|Oui. J’ai laissé tomber l’équipe et je me suis excusée auprès du groupe.'),
      X('Aprendi. Cabeça fria daqui para a frente.', 'I did. Cool head from now on.', 'Aprendí. Cabeza fría de aquí en adelante.', 'Sì. Mente fredda da qui in avanti.', 'Oui. La tête froide à partir de maintenant.'),
      X('O juiz também devia aprender alguma coisa, né?', 'The referee should learn something too, right?', 'El árbitro también debería aprender algo, ¿no?', 'Anche l’arbitro dovrebbe imparare qualcosa, no?', 'L’arbitre aussi devrait apprendre quelque chose, non ?'),
      X('Lição? Eu faria tudo de novo. E mais forte.', 'Lesson? I’d do it all again. And harder.', '¿Lección? Lo haría todo de nuevo. Y más fuerte.', 'Lezione? Rifarei tutto. E più forte.', 'Une leçon ? Je referais tout. Et plus fort.')]),
    S_('reserva', 'antes', X('Você vem de {3} jogos no banco. Está insatisfeito?|Você vem de {3} jogos no banco. Está insatisfeita?', 'You’ve started {3} games on the bench. Are you unhappy?', 'Vienes de {3} partidos en el banco. ¿Estás insatisfecho?|Vienes de {3} partidos en el banco. ¿Estás insatisfecha?', 'Vieni da {3} partite in panchina. Sei insoddisfatto?|Vieni da {3} partite in panchina. Sei insoddisfatta?', 'Tu sors de {3} matchs sur le banc. Tu es mécontent ?|Tu sors de {3} matchs sur le banc. Tu es mécontente ?'), [
      X('O professor sabe o que faz. Quando eu entrar, vou dar o meu melhor.', 'The coach knows best. When I get on, I’ll give my best.', 'El profe sabe lo que hace. Cuando entre, voy a dar lo mejor.', 'Il mister sa quello che fa. Quando entrerò, darò il meglio.', 'Le coach sait ce qu’il fait. Quand j’entrerai, je donnerai le meilleur.'),
      X('Faz parte. Eu treino e espero a minha chance.', 'It’s part of it. I train and wait for my chance.', 'Es parte del juego. Entreno y espero mi oportunidad.', 'Fa parte del gioco. Mi alleno e aspetto la mia occasione.', 'Ça fait partie du jeu. Je m’entraîne et j’attends ma chance.'),
      X('Insatisfeito, sim. Quem está jogando no meu lugar sabe disso.|Insatisfeita, sim. Quem está jogando no meu lugar sabe disso.', 'Unhappy, yes. Whoever’s playing in my place knows it.', 'Insatisfecho, sí. El que juega en mi lugar lo sabe.|Insatisfecha, sí. El que juega en mi lugar lo sabe.', 'Insoddisfatto, sì. Chi gioca al posto mio lo sa.|Insoddisfatta, sì. Chi gioca al posto mio lo sa.', 'Mécontent, oui. Celui qui joue à ma place le sait.|Mécontente, oui. Celui qui joue à ma place le sait.'),
      X('O banco está bem quentinho. Por mim, eu já tinha mudado de clube.', 'The bench is nice and warm. If it were up to me, I’d have changed clubs already.', 'El banco está calentito. Por mí, ya me habría cambiado de club.', 'La panchina è bella calda. Per me, avrei già cambiato squadra.', 'Le banc est bien chaud. Si ça ne tenait qu’à moi, j’aurais déjà changé de club.')]),
    // (7.6.21) os PROGRAMAS DE TV (estúdio e auditório): perguntas de bate-papo, fora do jogo
    S_('tvSonho', 'tv', X('Qual é o seu maior sonho no futebol?', 'What’s your biggest dream in football?', '¿Cuál es tu mayor sueño en el fútbol?', 'Qual è il tuo sogno più grande nel calcio?', 'Quel est ton plus grand rêve dans le football ?'), [
      X('Ajudar o {1} a ganhar algo grande. O resto vem depois.', 'Helping {1} win something big. The rest comes later.', 'Ayudar al {1} a ganar algo grande. Lo demás viene después.', 'Aiutare il {1} a vincere qualcosa di grande. Il resto viene dopo.', 'Aider {1} à gagner quelque chose de grand. Le reste viendra après.'),
      X('Jogar uma Copa do Mundo. Mas um passo de cada vez.', 'Playing in a World Cup. But one step at a time.', 'Jugar un Mundial. Pero paso a paso.', 'Giocare un Mondiale. Ma un passo alla volta.', 'Jouer une Coupe du monde. Mais étape par étape.'),
      X('Ser reconhecido de verdade. Aqui pouca gente dá valor.|Ser reconhecida de verdade. Aqui pouca gente dá valor.', 'Being truly recognized. Few people here value me.', 'Ser reconocido de verdad. Aquí poca gente me valora.|Ser reconocida de verdad. Aquí poca gente me valora.', 'Essere riconosciuto davvero. Qui pochi mi danno valore.|Essere riconosciuta davvero. Qui pochi mi danno valore.', 'Être vraiment reconnu. Ici, peu de gens me donnent de la valeur.|Être vraiment reconnue. Ici, peu de gens me donnent de la valeur.'),
      X('Sonho? Eu já sou o sonho de muita gente.', 'Dream? I’m already a lot of people’s dream.', '¿Sueño? Yo ya soy el sueño de mucha gente.', 'Sogno? Io sono già il sogno di tanta gente.', 'Un rêve ? Je suis déjà le rêve de beaucoup de gens.')]),
    S_('tvIdolo', 'tv', X('Quem foi o seu ídolo de infância?', 'Who was your childhood idol?', '¿Quién fue tu ídolo de la infancia?', 'Chi era il tuo idolo da bambino?', 'Qui était ton idole d’enfance ?'), [
      X('Meu pai, que me levava no campinho todo domingo.', 'My dad, who took me to the local pitch every Sunday.', 'Mi papá, que me llevaba a la canchita todos los domingos.', 'Mio padre, che mi portava al campetto ogni domenica.', 'Mon père, qui m’emmenait au terrain tous les dimanches.'),
      X('Vários. Eu via os jogos e tentava imitar tudo no quintal.', 'Several. I watched the games and tried to copy everything in the backyard.', 'Varios. Veía los partidos e intentaba imitar todo en el patio.', 'Tanti. Guardavo le partite e provavo a imitare tutto in cortile.', 'Plusieurs. Je regardais les matchs et j’essayais de tout imiter dans la cour.'),
      X('Ídolo? Hoje todo mundo vira ídolo por um lance no celular.', 'Idol? These days everyone becomes an idol from one clip on a phone.', '¿Ídolo? Hoy cualquiera es ídolo por una jugada en el celular.', 'Idolo? Oggi tutti diventano idoli per una giocata sul telefono.', 'Une idole ? Aujourd’hui, tout le monde devient une idole pour une action sur téléphone.'),
      X('Eu mesmo, no espelho. Desde pequeno.|Eu mesma, no espelho. Desde pequena.', 'Myself, in the mirror. Since I was little.', 'Yo mismo, en el espejo. Desde chico.|Yo misma, en el espejo. Desde chica.', 'Io stesso, allo specchio. Da piccolo.|Io stessa, allo specchio. Da piccola.', 'Moi-même, dans le miroir. Depuis tout petit.|Moi-même, dans le miroir. Depuis toute petite.')]),
    S_('tvRecado', 'tv', X('Manda um recado para a torcida do {1} que está em casa!', 'Send a message to the {1} fans watching at home!', '¡Manda un mensaje a la hinchada del {1} que está en casa!', 'Manda un messaggio ai tifosi del {1} che sono a casa!', 'Envoie un message aux supporters de {1} qui sont à la maison !'), [
      X('Obrigado pelo carinho de sempre. É tudo por vocês.|Obrigada pelo carinho de sempre. É tudo por vocês.', 'Thank you for the constant support. It’s all for you.', 'Gracias por el cariño de siempre. Todo es por ustedes.', 'Grazie per l’affetto di sempre. È tutto per voi.', 'Merci pour votre affection de toujours. Tout est pour vous.'),
      X('Fica tranquila, torcida. A gente está trabalhando forte.', 'Don’t worry, fans. We’re working hard.', 'Tranquila, hinchada. Estamos trabajando fuerte.', 'Tranquilli, tifosi. Stiamo lavorando sodo.', 'Soyez tranquilles, les supporters. On travaille dur.'),
      X('Torcida que vaia não ajuda. Ou apoia até o fim, ou fica em casa.', 'Fans who boo don’t help. Either support us to the end or stay home.', 'La hinchada que silba no ayuda. O apoya hasta el final, o se queda en casa.', 'I tifosi che fischiano non aiutano. O sostengono fino alla fine, o restano a casa.', 'Les supporters qui sifflent n’aident pas. Soit ils soutiennent jusqu’au bout, soit ils restent chez eux.'),
      X('Pode comprar o ingresso que o show é garantido.', 'Go ahead and buy the ticket, the show is guaranteed.', 'Compren la entrada, que el show está garantizado.', 'Comprate il biglietto, lo spettacolo è garantito.', 'Achetez votre billet, le spectacle est garanti.')]),
    S_('tvBastidor', 'tv', X('Conta um segredo do vestiário pra gente!', 'Tell us a locker room secret!', '¡Cuéntanos un secreto del vestuario!', 'Raccontaci un segreto dello spogliatoio!', 'Raconte-nous un secret du vestiaire !'), [
      X('O segredo é que o grupo é unido de verdade. Só isso.', 'The secret is the group is truly united. That’s all.', 'El secreto es que el grupo está realmente unido. Nada más.', 'Il segreto è che il gruppo è davvero unito. Tutto qui.', 'Le secret, c’est que le groupe est vraiment uni. C’est tout.'),
      X('O roupeiro canta pagode antes de todo jogo. Agora todo mundo sabe.', 'The kit man sings pagode before every game. Now everyone knows.', 'El utilero canta pagode antes de cada partido. Ahora todos lo saben.', 'Il magazziniere canta pagode prima di ogni partita. Ora lo sanno tutti.', 'L’intendant chante du pagode avant chaque match. Maintenant, tout le monde le sait.'),
      X('Tem gente que treina pouco e reclama muito. Não vou dar nome.', 'Some people train little and complain a lot. I won’t name names.', 'Hay gente que entrena poco y se queja mucho. No voy a dar nombres.', 'C’è chi si allena poco e si lamenta tanto. Non faccio nomi.', 'Il y en a qui s’entraînent peu et se plaignent beaucoup. Je ne donnerai pas de noms.'),
      X('O segredo sou eu. Sem mim, aquele vestiário é um velório.', 'The secret is me. Without me, that locker room is a funeral.', 'El secreto soy yo. Sin mí, ese vestuario es un velorio.', 'Il segreto sono io. Senza di me, quello spogliatoio è un funerale.', 'Le secret, c’est moi. Sans moi, ce vestiaire est une veillée funèbre.')]),
    S_('tvRotina', 'tv', X('Como é um dia normal na sua vida?', 'What’s a normal day in your life like?', '¿Cómo es un día normal en tu vida?', 'Com’è una giornata normale nella tua vita?', 'À quoi ressemble une journée normale dans ta vie ?'), [
      X('Treino, casa e família. Bem simples.', 'Training, home and family. Very simple.', 'Entrenamiento, casa y familia. Muy simple.', 'Allenamento, casa e famiglia. Molto semplice.', 'Entraînement, maison et famille. Très simple.'),
      X('Acordo cedo, treino, como bem e descanso. Rotina de atleta.', 'I wake up early, train, eat well and rest. An athlete’s routine.', 'Me levanto temprano, entreno, como bien y descanso. Rutina de atleta.', 'Mi sveglio presto, mi alleno, mangio bene e riposo. Routine da atleta.', 'Je me lève tôt, je m’entraîne, je mange bien et je me repose. Une routine d’athlète.'),
      X('Um dia normal é aguentar cobrança de todo lado.', 'A normal day is putting up with pressure from every side.', 'Un día normal es aguantar presión de todos lados.', 'Una giornata normale è sopportare pressioni da ogni parte.', 'Une journée normale, c’est supporter la pression de tous les côtés.'),
      X('Um dia normal é eu sendo melhor do que ontem. Todo dia.', 'A normal day is me being better than yesterday. Every day.', 'Un día normal es ser mejor que ayer. Todos los días.', 'Una giornata normale è essere migliore di ieri. Ogni giorno.', 'Une journée normale, c’est être meilleur qu’hier. Tous les jours.|Une journée normale, c’est être meilleure qu’hier. Tous les jours.')]),
    S_('tvDesafio', 'tv', X('Topa um desafio de embaixadinhas aqui no palco?', 'Up for a keepy-uppy challenge here on stage?', '¿Te animas a un desafío de jueguitos aquí en el escenario?', 'Ci stai a una sfida di palleggi qui sul palco?', 'Tu relèves un défi de jongles ici sur scène ?'), [
      X('Topo, mas vai com calma comigo!', 'I’m in, but go easy on me!', '¡Me animo, pero tranquilo conmigo!', 'Ci sto, ma andateci piano con me!', 'J’accepte, mais doucement avec moi !'),
      X('Claro. Bola no pé é comigo mesmo.', 'Sure. Ball at my feet is my thing.', 'Claro. La pelota en el pie es lo mío.', 'Certo. Il pallone tra i piedi è roba mia.', 'Bien sûr. Le ballon au pied, c’est mon truc.'),
      X('Não vim aqui para fazer palhaçada.', 'I didn’t come here to clown around.', 'No vine aquí a hacer payasadas.', 'Non sono venuto qui a fare il pagliaccio.|Non sono venuta qui a fare la pagliaccia.', 'Je ne suis pas venu ici pour faire le clown.|Je ne suis pas venue ici pour faire le clown.'),
      X('Cem embaixadinhas de olho fechado. Pode contar.', 'A hundred keepy-uppies with my eyes closed. Start counting.', 'Cien jueguitos con los ojos cerrados. Empiecen a contar.', 'Cento palleggi a occhi chiusi. Contate pure.', 'Cent jongles les yeux fermés. Vous pouvez compter.')]),
    S_('normalAntes', 'antes', X('Jogo contra o {2} hoje. Como está a preparação?', 'Game against {2} today. How’s the preparation?', 'Partido contra {2} hoy. ¿Cómo está la preparación?', 'Partita contro {2} oggi. Come va la preparazione?', 'Match contre {2} aujourd’hui. Comment se passe la préparation ?'), [
      X('Boa. O grupo trabalhou bem a semana toda.', 'Good. The squad worked well all week.', 'Bien. El grupo trabajó bien toda la semana.', 'Buona. Il gruppo ha lavorato bene tutta la settimana.', 'Bonne. Le groupe a bien travaillé toute la semaine.'),
      X('Tranquila. Mais um jogo, mais um passo.', 'Calm. Another game, another step.', 'Tranquila. Un partido más, un paso más.', 'Tranquilla. Un’altra partita, un altro passo.', 'Sereine. Un match de plus, un pas de plus.'),
      X('Boa. Só espero que a arbitragem esteja tão preparada quanto a gente.', 'Good. I just hope the referees are as prepared as we are.', 'Bien. Solo espero que el arbitraje esté tan preparado como nosotros.', 'Buona. Spero solo che l’arbitro sia preparato quanto noi.', 'Bonne. J’espère juste que l’arbitrage est aussi prêt que nous.'),
      X('Preparação? Eu nasci preparado.|Preparação? Eu nasci preparada.', 'Preparation? I was born ready.', '¿Preparación? Yo nací preparado.|¿Preparación? Yo nací preparada.', 'Preparazione? Io sono nato pronto.|Preparazione? Io sono nata pronta.', 'La préparation ? Je suis né prêt.|La préparation ? Je suis née prête.')]),
    // ---------------- DEPOIS DO JOGO (zona mista)
    S_('hattrick', 'depois', X('Três gols! Hat-trick! Para quem vai essa bola?', 'Three goals! A hat-trick! Who’s this match ball for?', '¡Tres goles! ¡Hat-trick! ¿Para quién es esta pelota?', 'Tre gol! Tripletta! A chi dedichi questo pallone?', 'Trois buts ! Un triplé ! Pour qui est ce ballon ?'), [
      X('Para o grupo. Sem os passes deles, não tinha nenhum.', 'For the squad. Without their passes, I’d have none.', 'Para el grupo. Sin sus pases, no tenía ninguno.', 'Per il gruppo. Senza i loro passaggi, non ne avrei fatto nessuno.', 'Pour le groupe. Sans leurs passes, je n’en aurais aucun.'),
      X('Para a minha família. Dia especial.', 'For my family. A special day.', 'Para mi familia. Un día especial.', 'Per la mia famiglia. Giornata speciale.', 'Pour ma famille. Un jour spécial.'),
      X('Para quem duvidou de mim. Eles sabem quem são.', 'For everyone who doubted me. They know who they are.', 'Para los que dudaron de mí. Ellos saben quiénes son.', 'Per chi ha dubitato di me. Sanno chi sono.', 'Pour ceux qui ont douté de moi. Ils se reconnaîtront.'),
      X('Para mim mesmo. Eu mereço.|Para mim mesma. Eu mereço.', 'For myself. I deserve it.', 'Para mí mismo. Me lo merezco.|Para mí misma. Me lo merezco.', 'Per me stesso. Me lo merito.|Per me stessa. Me lo merito.', 'Pour moi-même. Je le mérite.')]),
    S_('golBonito', 'depois', X('Que gol foi esse? {3}! Já tinha treinado isso?', 'What a goal! {3}! Had you practiced that?', '¿Qué golazo fue ese? ¡{3}! ¿Ya lo habías entrenado?', 'Che gol è stato? {3}! L’avevi già provato in allenamento?', 'C’était quoi, ce but ? {3} ! Tu l’avais travaillé ?'), [
      X('Treinei muito, e a bola caiu certinha. Sorte também conta.', 'I practiced a lot, and the ball dropped just right. Luck counts too.', 'Entrené mucho, y la pelota cayó justo. La suerte también cuenta.', 'Mi sono allenato tanto, e la palla è arrivata giusta. Conta anche la fortuna.|Mi sono allenata tanto, e la palla è arrivata giusta. Conta anche la fortuna.', 'Je l’ai beaucoup travaillé, et le ballon est bien tombé. La chance compte aussi.'),
      X('Treinei, sim. Saiu como deveria.', 'I did. It came off the way it should.', 'Lo entrené, sí. Salió como tenía que salir.', 'Sì, l’ho provato. È venuto come doveva.', 'Oui. C’est sorti comme il fallait.'),
      X('Treinei. O goleiro, pelo jeito, não.', 'I did. The keeper, apparently, didn’t.', 'Lo entrené. El arquero, por lo visto, no.', 'Io sì. Il portiere, a quanto pare, no.', 'Moi, oui. Le gardien, apparemment, non.'),
      X('Não treinei. Talento não precisa de treino.', 'I didn’t. Talent doesn’t need practice.', 'No lo entrené. El talento no necesita entrenamiento.', 'No. Il talento non ha bisogno di allenamento.', 'Non. Le talent n’a pas besoin d’entraînement.')]),
    S_('golsPerdidos', 'depois', X('Você teve {3} chances e não marcou. O que faltou?', 'You had {3} chances and didn’t score. What was missing?', 'Tuviste {3} oportunidades y no marcaste. ¿Qué faltó?', 'Hai avuto {3} occasioni e non hai segnato. Cosa è mancato?', 'Tu as eu {3} occasions et tu n’as pas marqué. Qu’est-ce qui a manqué ?'), [
      X('Faltou capricho meu. Vou treinar finalização dobrado.', 'I wasn’t sharp enough. I’ll do double finishing practice.', 'Me faltó precisión. Voy a entrenar el doble la definición.', 'Mi è mancata precisione. Raddoppierò l’allenamento al tiro.', 'J’ai manqué d’application. Je vais travailler la finition deux fois plus.'),
      X('Faltou um pouco de calma. Acontece.', 'A little calm was missing. It happens.', 'Faltó un poco de calma. Pasa.', 'È mancata un po’ di calma. Capita.', 'Il a manqué un peu de calme. Ça arrive.'),
      X('Faltou o gramado ajudar. Estava horrível.', 'The pitch didn’t help. It was awful.', 'Faltó que el césped ayudara. Estaba horrible.', 'Il campo non ha aiutato. Era orribile.', 'La pelouse n’a pas aidé. Elle était horrible.'),
      X('Faltou o goleiro sair da frente. Ele estava em todas.', 'The keeper needed to get out of the way. He was everywhere.', 'Faltó que el arquero se corriera. Estaba en todas.', 'Mancava che il portiere si spostasse. Era dappertutto.', 'Il fallait que le gardien se pousse. Il était partout.')]),
    S_('notaRuim', 'depois', X('Não foi o seu melhor jogo. Você concorda?', 'It wasn’t your best game. Do you agree?', 'No fue tu mejor partido. ¿Estás de acuerdo?', 'Non è stata la tua miglior partita. Sei d’accordo?', 'Ce n’était pas ton meilleur match. Tu es d’accord ?'), [
      X('Concordo. Devo mais à torcida e vou melhorar.', 'I agree. I owe the fans more and I’ll improve.', 'Estoy de acuerdo. Le debo más a la hinchada y voy a mejorar.', 'Sono d’accordo. Devo di più ai tifosi e migliorerò.', 'Je suis d’accord. Je dois plus aux supporters et je vais progresser.'),
      X('Concordo. Jogo ruim acontece. O próximo é outro.', 'I agree. Bad games happen. The next one’s different.', 'De acuerdo. Los partidos malos pasan. El próximo es otro.', 'D’accordo. Le partite storte capitano. La prossima è un’altra.', 'D’accord. Les mauvais matchs, ça arrive. Le prochain sera différent.'),
      X('Discordo. Vocês é que não entendem de futebol.', 'I disagree. You people just don’t understand football.', 'No estoy de acuerdo. Ustedes no entienden de fútbol.', 'Non sono d’accordo. Siete voi che non capite di calcio.', 'Pas d’accord. C’est vous qui n’y connaissez rien au foot.'),
      X('Meu pior jogo ainda é melhor que o melhor de muita gente.', 'My worst game is still better than a lot of people’s best.', 'Mi peor partido es mejor que el mejor de mucha gente.', 'La mia peggior partita è meglio della migliore di tanti.', 'Mon pire match est encore meilleur que le meilleur de beaucoup.')]),
    S_('notaOtima', 'depois', X('Grande atuação! Foi o seu melhor jogo com o {1}?', 'Great performance! Was it your best game for {1}?', '¡Gran actuación! ¿Fue tu mejor partido con {1}?', 'Grande prestazione! È stata la tua miglior partita con {1}?', 'Grosse prestation ! C’était ton meilleur match avec {1} ?'), [
      X('Foi bom, mas o mérito é do time todo.', 'It was good, but the credit goes to the whole team.', 'Fue bueno, pero el mérito es de todo el equipo.', 'È andata bene, ma il merito è di tutta la squadra.', 'C’était bien, mais le mérite revient à toute l’équipe.'),
      X('Um dos melhores. Fico feliz de ajudar.', 'One of the best. Happy to help.', 'Uno de los mejores. Me alegra ayudar.', 'Una delle migliori. Contento di aiutare.|Una delle migliori. Contenta di aiutare.', 'Un des meilleurs. Content d’aider.|Un des meilleurs. Contente d’aider.'),
      X('Foi normal. Vocês é que demoraram para perceber.', 'It was normal. You just took a while to notice.', 'Fue normal. Ustedes tardaron en darse cuenta.', 'Normale. Siete voi che ci avete messo un po’ ad accorgervene.', 'C’était normal. C’est vous qui avez mis du temps à le voir.'),
      X('Melhor jogo? Eu só aqueci hoje.', 'Best game? I was just warming up today.', '¿Mejor partido? Hoy solo calenté.', 'Miglior partita? Oggi mi sono solo riscaldato.|Miglior partita? Oggi mi sono solo riscaldata.', 'Meilleur match ? Aujourd’hui, je m’échauffais.')]),
    S_('expulsao', 'depois', X('Você foi expulso e o time ficou com um a menos. O que aconteceu?|Você foi expulsa e o time ficou com um a menos. O que aconteceu?', 'You were sent off and the team played a man down. What happened?', 'Te expulsaron y el equipo quedó con uno menos. ¿Qué pasó?', 'Sei stato espulso e la squadra è rimasta in dieci. Cosa è successo?|Sei stata espulsa e la squadra è rimasta in dieci. Cosa è successo?', 'Tu as été expulsé et l’équipe a joué à dix. Que s’est-il passé ?|Tu as été expulsée et l’équipe a joué à dix. Que s’est-il passé ?'), [
      X('Errei. Peço desculpas aos companheiros e à torcida.', 'I messed up. I apologize to my teammates and the fans.', 'Me equivoqué. Pido disculpas a mis compañeros y a la hinchada.', 'Ho sbagliato. Chiedo scusa ai compagni e ai tifosi.', 'J’ai fait une erreur. Je m’excuse auprès de mes coéquipiers et des supporters.'),
      X('Me excedi. Vou rever o lance e aprender.', 'I went too far. I’ll watch the replay and learn.', 'Me pasé. Voy a ver la jugada y aprender.', 'Ho esagerato. Rivedrò l’azione e imparerò.', 'Je suis allé trop loin. Je vais revoir l’action et apprendre.|Je suis allée trop loin. Je vais revoir l’action et apprendre.'),
      X('O juiz estava procurando isso desde o começo.', 'The referee was looking for that from the start.', 'El árbitro buscaba eso desde el principio.', 'L’arbitro lo cercava dall’inizio.', 'L’arbitre cherchait ça depuis le début.'),
      X('Fiz um favor ao juiz. Ele precisava aparecer.', 'I did the referee a favor. He needed the spotlight.', 'Le hice un favor al árbitro. Necesitaba aparecer.', 'Ho fatto un favore all’arbitro. Aveva bisogno di farsi notare.', 'J’ai rendu service à l’arbitre. Il avait besoin de se faire remarquer.')]),
    S_('vitoria', 'depois', X('Vitória sobre o {2}! O que decidiu o jogo?', 'Win over {2}! What decided the game?', '¡Victoria sobre {2}! ¿Qué definió el partido?', 'Vittoria su {2}! Cosa ha deciso la partita?', 'Victoire contre {2} ! Qu’est-ce qui a fait la différence ?'), [
      X('A entrega de todo mundo. Vitória do grupo.', 'Everyone’s effort. A team win.', 'La entrega de todos. Victoria del grupo.', 'L’impegno di tutti. Vittoria del gruppo.', 'L’engagement de tout le monde. La victoire du groupe.'),
      X('A paciência. A gente esperou o momento certo.', 'Patience. We waited for the right moment.', 'La paciencia. Esperamos el momento justo.', 'La pazienza. Abbiamo aspettato il momento giusto.', 'La patience. On a attendu le bon moment.'),
      X('A gente ser melhor. Simples assim.', 'Us being better. Simple as that.', 'Que fuimos mejores. Así de simple.', 'Che siamo più forti. Semplice.', 'Le fait qu’on soit meilleurs. C’est tout.'),
      X('Eu em campo. Próxima pergunta.', 'Me, on the pitch. Next question.', 'Yo en la cancha. Siguiente pregunta.', 'Io in campo. Prossima domanda.', 'Moi sur le terrain. Question suivante.')]),
    S_('empate', 'depois', X('Empate com o {2}. Ficou bom para vocês?', 'A draw with {2}. Is that a good result for you?', 'Empate con {2}. ¿Les sirve?', 'Pareggio con {2}. Va bene così?', 'Match nul contre {2}. C’est un bon résultat pour vous ?'), [
      X('Um ponto é um ponto. A gente respeita o adversário.', 'A point is a point. We respect the opponent.', 'Un punto es un punto. Respetamos al rival.', 'Un punto è un punto. Rispettiamo l’avversario.', 'Un point, c’est un point. On respecte l’adversaire.'),
      X('Dava para mais, mas está bom. Seguimos.', 'We could have had more, but it’s fine. We move on.', 'Daba para más, pero está bien. Seguimos.', 'Si poteva fare di più, ma va bene. Andiamo avanti.', 'On pouvait faire mieux, mais c’est bien. On continue.'),
      X('Não ficou bom. Tem gente que precisa render mais.', 'It’s not good. Some people need to perform better.', 'No sirve. Hay gente que tiene que rendir más.', 'Non va bene. Qualcuno deve rendere di più.', 'Non, ce n’est pas bon. Certains doivent faire mieux.'),
      X('Empate contra o {2} é vexame. E não foi culpa minha.', 'Drawing with {2} is embarrassing. And it wasn’t my fault.', 'Empatar con {2} es una vergüenza. Y no fue culpa mía.', 'Pareggiare con {2} è una figuraccia. E non è colpa mia.', 'Faire match nul contre {2}, c’est une honte. Et ce n’est pas ma faute.')]),
    S_('derrota', 'depois', X('Derrota para o {2}. O que deu errado?', 'Loss to {2}. What went wrong?', 'Derrota ante {2}. ¿Qué salió mal?', 'Sconfitta contro {2}. Cosa è andato storto?', 'Défaite contre {2}. Qu’est-ce qui n’a pas marché ?'), [
      X('Erramos todos, eu também. Vamos corrigir.', 'We all got it wrong, me too. We’ll fix it.', 'Nos equivocamos todos, yo también. Vamos a corregirlo.', 'Abbiamo sbagliato tutti, anch’io. Rimedieremo.', 'On s’est tous trompés, moi aussi. On va corriger ça.'),
      X('Hoje não encaixou. Cabeça erguida para o próximo.', 'It just didn’t click today. Heads up for the next one.', 'Hoy no salió. Cabeza en alto para el próximo.', 'Oggi non ha funzionato. Testa alta per la prossima.', 'Aujourd’hui, ça n’a pas marché. Tête haute pour le prochain.'),
      X('Deu errado o que sempre dá errado. Já falei lá dentro.', 'What always goes wrong went wrong. I’ve already said it in the locker room.', 'Salió mal lo que siempre sale mal. Ya lo dije adentro.', 'È andato storto quello che va sempre storto. L’ho già detto dentro.', 'Ce qui coince toujours a coincé. Je l’ai déjà dit dans le vestiaire.'),
      X('Deu errado o resto do time. Eu fiz a minha parte.', 'The rest of the team went wrong. I did my part.', 'Falló el resto del equipo. Yo hice mi parte.', 'Ha sbagliato il resto della squadra. Io ho fatto la mia parte.', 'C’est le reste de l’équipe qui a raté. Moi, j’ai fait ma part.')]),
    S_('derrotaZona', 'depois', X('Essa derrota afunda o {1} na zona. E agora?', 'This loss sinks {1} into the drop zone. What now?', 'Esta derrota hunde a {1} en la zona. ¿Y ahora?', 'Questa sconfitta affonda {1} in zona retrocessione. E adesso?', 'Cette défaite enfonce {1} dans la zone rouge. Et maintenant ?'), [
      X('Agora é união. A torcida pode confiar que a gente vai lutar.', 'Now we stick together. The fans can trust that we’ll fight.', 'Ahora toca unión. La hinchada puede confiar en que vamos a luchar.', 'Ora serve unione. I tifosi possono fidarsi: lotteremo.', 'Maintenant, il faut de l’union. Les supporters peuvent compter sur nous pour nous battre.'),
      X('Agora é trabalhar. Ainda tem jogo para virar isso.', 'Now we work. There are still games to turn it around.', 'Ahora toca trabajar. Todavía hay partidos para dar vuelta esto.', 'Ora si lavora. Ci sono ancora partite per ribaltarla.', 'Maintenant, on travaille. Il reste des matchs pour renverser ça.'),
      X('Agora alguém aqui precisa assumir a responsabilidade. Não sou eu.', 'Now someone here needs to take responsibility. It’s not me.', 'Ahora alguien tiene que hacerse responsable. No soy yo.', 'Ora qualcuno deve prendersi la responsabilità. Non io.', 'Maintenant, quelqu’un doit assumer. Ce n’est pas moi.'),
      X('Agora quem estiver com medo que peça para sair.', 'Now whoever’s scared can ask to leave.', 'Ahora el que tenga miedo, que pida irse.', 'Ora chi ha paura chieda di andarsene.', 'Maintenant, ceux qui ont peur peuvent demander à partir.')]),
    S_('vitoriaClassico', 'depois', X('Vitória no clássico contra o {2}! Qual é o sabor?', 'Derby win over {2}! How does it taste?', '¡Victoria en el clásico contra {2}! ¿Qué sabor tiene?', 'Vittoria nel derby contro {2}! Che sapore ha?', 'Victoire dans le derby contre {2} ! Elle a quel goût ?'), [
      X('Sabor de dever cumprido. Essa é da torcida.', 'It tastes like a job well done. This one’s for the fans.', 'Sabor a deber cumplido. Esta es de la hinchada.', 'Sapore di dovere compiuto. Questa è dei tifosi.', 'Le goût du devoir accompli. Celle-là, elle est pour les supporters.'),
      X('Muito bom. Clássico vencido é festa na cidade.', 'Very good. A derby win means a party in town.', 'Muy bueno. Clásico ganado es fiesta en la ciudad.', 'Buonissimo. Derby vinto vuol dire festa in città.', 'Très bon. Un derby gagné, c’est la fête en ville.'),
      X('Sabor de ver o {2} indo embora calado.', 'The taste of watching {2} leave in silence.', 'Sabor a ver a {2} irse callado.', 'Il sapore di vedere {2} andarsene in silenzio.', 'Le goût de voir {2} repartir sans un mot.'),
      X('Sabor de rotina. O {2} já está acostumado.', 'Tastes like routine. {2} are used to it by now.', 'Sabor a rutina. {2} ya está acostumbrado.', 'Sapore di routine. {2} ormai è abituato.', 'Le goût de la routine. {2} a l’habitude.')]),
    S_('derrotaClassico', 'depois', X('Perder o clássico para o {2} dói mais?', 'Does losing the derby to {2} hurt more than other defeats?', '¿Perder el clásico contra {2} duele más?', 'Perdere il derby con {2} fa più male?', 'Perdre le derby contre {2}, ça fait plus mal ?'), [
      X('Dói muito. Peço desculpas à torcida, ela merecia mais.', 'It hurts a lot. I apologize to the fans, they deserved more.', 'Duele mucho. Pido disculpas a la hinchada, merecía más.', 'Fa molto male. Chiedo scusa ai tifosi, meritavano di più.', 'Ça fait très mal. Je m’excuse auprès des supporters, ils méritaient mieux.'),
      X('Dói, mas clássico tem volta. A gente vai dar a resposta.', 'It hurts, but there’s a return leg. We’ll answer back.', 'Duele, pero el clásico tiene revancha. Vamos a responder.', 'Fa male, ma il derby ha il ritorno. Risponderemo.', 'Ça fait mal, mais il y a le match retour. On va répondre.'),
      X('Dói para quem não suou a camisa. Eu suei.', 'It hurts the ones who didn’t sweat for the shirt. I did.', 'Le duele al que no sudó la camiseta. Yo la sudé.', 'Fa male a chi non ha sudato la maglia. Io l’ho sudata.', 'Ça fait mal à ceux qui n’ont pas mouillé le maillot. Moi, si.'),
      X('Não dói nada. Eles comemoram porque ganham pouco.', 'It doesn’t hurt at all. They celebrate because they rarely win.', 'No duele nada. Festejan porque ganan poco.', 'Non fa per niente male. Festeggiano perché vincono poco.', 'Ça ne fait pas mal du tout. Ils fêtent parce qu’ils gagnent rarement.')]),
    // ---------------- PESSOAIS (só as fofoqueiras)
    S_('namoro', 'pessoal', X('{0}, a cidade toda comenta: você está namorando {5} mesmo? Conta tudo!', '{0}, the whole town is talking: are you and {5} really together? Spill!', '{0}, todo el pueblo comenta: ¿de verdad sales con {5}? ¡Cuéntalo todo!', '{0}, tutto il paese ne parla: esci davvero con {5}? Racconta!', '{0}, toute la ville en parle : toi et {5}, c’est sérieux ? Raconte tout !'), [
      X('Estamos, sim. Mas a vida pessoal fica em casa, combinado?', 'We are. But personal life stays at home, deal?', 'Sí, estamos. Pero la vida personal se queda en casa, ¿de acuerdo?', 'Sì, stiamo insieme. Ma la vita privata resta a casa, d’accordo?', 'Oui. Mais la vie privée reste à la maison, d’accord ?'),
      X('Estamos bem, obrigado. Vamos falar de futebol?|Estamos bem, obrigada. Vamos falar de futebol?', 'We’re doing well, thanks. Shall we talk football?', 'Estamos bien, gracias. ¿Hablamos de fútbol?', 'Stiamo bene, grazie. Parliamo di calcio?', 'On va bien, merci. On parle de foot ?'),
      X('E isso é da sua conta desde quando?', 'And since when is that any of your business?', '¿Y eso desde cuándo es asunto tuyo?', 'E da quando sono affari tuoi?', 'Et depuis quand ça te regarde ?'),
      X('Estamos. E pode avisar a cidade que eu sou muita areia para o caminhãozinho de muita gente.', 'We are. And you can tell the town I’m way out of most people’s league.', 'Estamos. Y puedes avisarle al pueblo que soy demasiado para mucha gente.', 'Sì. E puoi dire al paese che sono troppo per tanta gente.', 'Oui. Et tu peux dire à la ville que je suis bien trop bien pour la plupart des gens.')]),
    S_('cidade', 'pessoal', X('{0}, dizem que você ainda mora naquela cidadezinha e pega o ônibus no ponto. É verdade?', '{0}, word is you still live in that little town and catch the bus at the stop. True?', '{0}, dicen que todavía vives en ese pueblito y tomas el colectivo en la parada. ¿Es verdad?', '{0}, dicono che vivi ancora in quel paesino e prendi l’autobus alla fermata. È vero?', '{0}, on dit que tu vis encore dans ce petit bled et que tu prends le bus à l’arrêt. C’est vrai ?'), [
      X('É verdade. Gosto de lá. Foi onde tudo começou.', 'It’s true. I like it there. It’s where it all began.', 'Es verdad. Me gusta. Ahí empezó todo.', 'È vero. Mi piace. È lì che è cominciato tutto.', 'C’est vrai. J’aime bien. C’est là que tout a commencé.'),
      X('Pego, sim. O ônibus passa na hora, não tenho do que reclamar.', 'I do. The bus is on time, no complaints.', 'Sí. El colectivo pasa a horario, no me quejo.', 'Sì. L’autobus è puntuale, non mi lamento.', 'Oui. Le bus est à l’heure, je ne me plains pas.'),
      X('E daí? Vai fazer matéria sobre o ponto de ônibus agora?', 'So what? Doing a story on the bus stop now?', '¿Y qué? ¿Ahora vas a hacer una nota sobre la parada?', 'E allora? Adesso fai un servizio sulla fermata dell’autobus?', 'Et alors ? Tu vas faire un reportage sur l’arrêt de bus, maintenant ?'),
      X('Por enquanto. Logo vou estar de carro importado, pode esperar.', 'For now. Soon I’ll be in an imported car, just wait.', 'Por ahora. Pronto voy a tener un auto importado, ya verás.', 'Per ora. Presto avrò un’auto d’importazione, vedrai.', 'Pour l’instant. Bientôt, je roulerai en voiture importée, tu verras.')]),
    // ---------------- A POLÊMICA (os repórteres lembram)
    S_('polemica', 'polemica', X('Na última entrevista, você disse: "{6}". Mantém o que disse?', 'In your last interview, you said: “{6}”. Do you stand by it?', 'En la última entrevista dijiste: "{6}". ¿Mantienes lo que dijiste?', 'Nell’ultima intervista hai detto: "{6}". Confermi?', 'Lors de ta dernière interview, tu as dit : « {6} ». Tu maintiens ?'), [
      X('Não mantenho. Falei de cabeça quente e peço desculpas.', 'I don’t. I spoke in the heat of the moment and I apologize.', 'No lo mantengo. Hablé en caliente y pido disculpas.', 'No. Ho parlato a caldo e chiedo scusa.', 'Non. J’ai parlé à chaud et je m’excuse.'),
      X('Foi um exagero. Já conversei com quem precisava.', 'It was over the top. I’ve already talked to who I needed to.', 'Fue una exageración. Ya hablé con quien tenía que hablar.', 'È stata un’esagerazione. Ho già parlato con chi dovevo.', 'C’était exagéré. J’ai déjà parlé avec qui il fallait.'),
      X('Mantenho cada palavra.', 'I stand by every word.', 'Mantengo cada palabra.', 'Confermo ogni parola.', 'Je maintiens chaque mot.'),
      X('Mantenho. E hoje eu falaria pior.', 'I do. And today I’d say worse.', 'Lo mantengo. Y hoy diría algo peor.', 'Confermo. E oggi direi di peggio.', 'Je maintiens. Et aujourd’hui, je dirais pire.')]),
    // ---------------- A COLETIVA (a temporada)
    S_('colTitulo', 'coletiva', X('Campeão da {4}! O que esse título representa para você?|Campeã da {4}! O que esse título representa para você?', '{4} champions! What does this title mean to you?', '¡Campeón de la {4}! ¿Qué representa este título para ti?|¡Campeona de la {4}! ¿Qué representa este título para ti?', 'Campione della {4}! Cosa rappresenta per te questo titolo?|Campionessa della {4}! Cosa rappresenta per te questo titolo?', 'Champion de la {4} ! Que représente ce titre pour toi ?|Championne de la {4} ! Que représente ce titre pour toi ?'), [
      X('Representa o trabalho de todo mundo do clube, do roupeiro ao presidente.', 'It represents everyone at the club’s work, from the kit man to the president.', 'Representa el trabajo de todos en el club, del utilero al presidente.', 'Rappresenta il lavoro di tutti nel club, dal magazziniere al presidente.', 'Il représente le travail de tout le club, de l’intendant au président.'),
      X('Representa um ano de trabalho bem feito. Agora é descansar.', 'It represents a year of good work. Now it’s time to rest.', 'Representa un año de trabajo bien hecho. Ahora toca descansar.', 'Rappresenta un anno di buon lavoro. Ora si riposa.', 'Il représente une année de travail bien fait. Maintenant, repos.'),
      X('Representa que eu estava certo desde o começo.|Representa que eu estava certa desde o começo.', 'It means I was right from the start.', 'Representa que yo tenía razón desde el principio.', 'Vuol dire che avevo ragione fin dall’inizio.', 'Il prouve que j’avais raison depuis le début.'),
      X('Representa o primeiro de muitos. E todos por minha causa.', 'It’s the first of many. And all because of me.', 'Es el primero de muchos. Y todos gracias a mí.', 'È il primo di tanti. E tutti grazie a me.', 'C’est le premier d’une longue série. Et tous grâce à moi.')]),
    S_('colAcesso', 'coletiva', X('O {1} subiu para a Série A! Você se sente pronto para a elite?|O {1} subiu para a Série A! Você se sente pronta para a elite?', '{1} are going up to Série A! Do you feel ready for the top flight?', '¡{1} subió a la Serie A! ¿Te sientes listo para la élite?|¡{1} subió a la Serie A! ¿Te sientes lista para la élite?', '{1} è salito in Serie A! Ti senti pronto per l’élite?|{1} è salito in Serie A! Ti senti pronta per l’élite?', '{1} monte en Série A ! Tu te sens prêt pour l’élite ?|{1} monte en Série A ! Tu te sens prête pour l’élite ?'), [
      X('Vou chegar aprendendo. A Série A é outro nível.', 'I’ll arrive ready to learn. Série A is another level.', 'Voy a llegar aprendiendo. La Serie A es otro nivel.', 'Arriverò per imparare. La Serie A è un altro livello.', 'J’arriverai pour apprendre. La Série A, c’est un autre niveau.'),
      X('Pronto para trabalhar. O resto a gente vê em campo.|Pronta para trabalhar. O resto a gente vê em campo.', 'Ready to work. We’ll see the rest on the pitch.', 'Listo para trabajar. Lo demás lo vemos en la cancha.|Lista para trabajar. Lo demás lo vemos en la cancha.', 'Pronto a lavorare. Il resto lo vedremo in campo.|Pronta a lavorare. Il resto lo vedremo in campo.', 'Prêt à travailler. Le reste, on le verra sur le terrain.|Prête à travailler. Le reste, on le verra sur le terrain.'),
      X('A Série A é que precisa estar pronta para mim.', 'Série A is the one that needs to be ready for me.', 'La Serie A es la que tiene que estar lista para mí.', 'È la Serie A che deve essere pronta per me.', 'C’est la Série A qui doit être prête pour moi.'),
      X('A Série A ganhou o maior reforço do ano. Eu.', 'Série A just got the signing of the year. Me.', 'La Serie A ganó el mayor refuerzo del año. Yo.', 'La Serie A ha appena trovato il colpo dell’anno. Io.', 'La Série A vient de recevoir la recrue de l’année. Moi.')]),
    S_('colRebaixamento', 'coletiva', X('O {1} caiu. Qual é a sua parcela de culpa?', '{1} have been relegated. How much of it is on you?', '{1} descendió. ¿Cuál es tu parte de culpa?', '{1} è retrocesso. Qual è la tua parte di colpa?', '{1} est relégué. Quelle est ta part de responsabilité ?'), [
      X('Grande. Todos nós falhamos, eu também. Vou ficar e ajudar a voltar.', 'A big one. We all failed, me too. I’ll stay and help us come back.', 'Grande. Todos fallamos, yo también. Me voy a quedar para ayudar a volver.', 'Grande. Abbiamo fallito tutti, anch’io. Resterò per aiutare a risalire.', 'Grande. On a tous échoué, moi aussi. Je vais rester pour aider à remonter.'),
      X('A gente vai analisar com calma. Quem ficar vai trabalhar para voltar.', 'We’ll analyze it calmly. Whoever stays will work to come back.', 'Lo vamos a analizar con calma. El que se quede va a trabajar para volver.', 'Analizzeremo con calma. Chi resta lavorerà per tornare su.', 'On va analyser calmement. Ceux qui restent vont travailler pour remonter.'),
      X('A minha parcela eu fiz. Pergunta para os outros a deles.', 'I did my part. Ask the others about theirs.', 'Mi parte la hice. Pregúntales a los demás por la suya.', 'La mia parte l’ho fatta. Chiedi agli altri della loro.', 'Ma part, je l’ai faite. Demande aux autres la leur.'),
      X('Zero. Se dependesse de mim, a gente estava brigando pelo título.', 'Zero. If it were up to me, we’d have been fighting for the title.', 'Cero. Si dependiera de mí, estaríamos peleando el título.', 'Zero. Se dipendesse da me, lotteremmo per il titolo.', 'Zéro. Si ça ne tenait qu’à moi, on jouerait le titre.')]),
    S_('colBoa', 'coletiva', X('Foram {3} gols na temporada. Qual é a meta para o ano que vem?', '{3} goals this season. What’s the target for next year?', 'Fueron {3} goles en la temporada. ¿Cuál es la meta para el año que viene?', '{3} gol in stagione. Qual è l’obiettivo per l’anno prossimo?', '{3} buts cette saison. Quel est l’objectif pour l’an prochain ?'), [
      X('Ajudar mais o time. Gol é consequência.', 'Help the team more. Goals come with it.', 'Ayudar más al equipo. El gol es consecuencia.', 'Aiutare di più la squadra. Il gol è una conseguenza.', 'Aider davantage l’équipe. Les buts, c’est une conséquence.'),
      X('Repetir o trabalho e, quem sabe, superar.', 'Repeat the work and, who knows, do even better.', 'Repetir el trabajo y, quién sabe, superarlo.', 'Ripetere il lavoro e, chissà, fare meglio.', 'Refaire le même travail et, qui sait, faire mieux.'),
      X('O dobro. E com menos gente atrapalhando.', 'Double. With fewer people getting in the way.', 'El doble. Y con menos gente estorbando.', 'Il doppio. E con meno gente tra i piedi.', 'Le double. Et avec moins de gens dans les pattes.'),
      X('Bater o recorde do clube. Do país, se der tempo.', 'Break the club record. The country’s too, if there’s time.', 'Romper el récord del club. El del país, si da tiempo.', 'Battere il record del club. Quello del paese, se c’è tempo.', 'Battre le record du club. Celui du pays, s’il reste du temps.')]),
    S_('colRuim', 'coletiva', X('A temporada não foi das melhores para você. O que precisa mudar?', 'It wasn’t your best season. What needs to change?', 'La temporada no fue de las mejores para ti. ¿Qué tiene que cambiar?', 'Non è stata la tua stagione migliore. Cosa deve cambiare?', 'Ce n’était pas ta meilleure saison. Qu’est-ce qui doit changer ?'), [
      X('Muita coisa, e começa por mim: treinar mais e reclamar menos.', 'A lot, starting with me: train more and complain less.', 'Muchas cosas, y empieza por mí: entrenar más y quejarme menos.', 'Tante cose, a partire da me: allenarmi di più e lamentarmi di meno.', 'Beaucoup de choses, à commencer par moi : m’entraîner plus et me plaindre moins.'),
      X('Ajustar detalhes. Férias para recarregar e eu volto melhor.', 'Fine-tune details. A holiday to recharge and I’ll come back better.', 'Ajustar detalles. Vacaciones para recargar y vuelvo mejor.', 'Sistemare i dettagli. Le vacanze per ricaricarmi e torno migliore.', 'Ajuster des détails. Des vacances pour recharger et je reviens meilleur.|Ajuster des détails. Des vacances pour recharger et je reviens meilleure.'),
      X('Mudar o esquema, que nunca me favoreceu.', 'Change the system, it never suited me.', 'Cambiar el esquema, que nunca me favoreció.', 'Cambiare modulo, che non mi ha mai favorito.', 'Changer le système, il ne m’a jamais avantagé.|Changer le système, il ne m’a jamais avantagée.'),
      X('Mudar de clube, talvez. Aqui não me entendem.', 'Maybe change clubs. Nobody understands me here.', 'Cambiar de club, tal vez. Aquí no me entienden.', 'Cambiare squadra, forse. Qui non mi capiscono.', 'Changer de club, peut-être. Ici, on ne me comprend pas.')]),
    S_('colTorcida', 'coletiva', X('O estádio encheu mais este ano. O que você diz para a torcida?', 'The stadium filled up more this year. What do you say to the fans?', 'El estadio se llenó más este año. ¿Qué le dices a la hinchada?', 'Lo stadio si è riempito di più quest’anno. Cosa dici ai tifosi?', 'Le stade s’est davantage rempli cette année. Que dis-tu aux supporters ?'), [
      X('Obrigado. Vocês empurraram a gente o ano todo.|Obrigada. Vocês empurraram a gente o ano todo.', 'Thank you. You pushed us all year long.', 'Gracias. Ustedes nos empujaron todo el año.', 'Grazie. Ci avete spinto tutto l’anno.', 'Merci. Vous nous avez poussés toute l’année.'),
      X('Que continuem vindo. A gente vai retribuir em campo.', 'Keep coming. We’ll pay you back on the pitch.', 'Que sigan viniendo. Lo vamos a devolver en la cancha.', 'Continuate a venire. Ricambieremo in campo.', 'Continuez à venir. On vous le rendra sur le terrain.'),
      X('Que lotem mais. Eu mereço plateia cheia.', 'Pack it out even more. I deserve a full house.', 'Que lo llenen más. Me merezco el estadio lleno.', 'Riempitelo di più. Merito il tutto esaurito.', 'Remplissez-le encore plus. Je mérite une salle comble.'),
      X('Que tragam os amigos. Show assim não tem em lugar nenhum.', 'Bring your friends. There’s no show like this anywhere.', 'Que traigan a los amigos. Un show así no hay en ningún lado.', 'Portate gli amici. Uno spettacolo così non c’è da nessuna parte.', 'Amenez vos amis. Un spectacle pareil, il n’y en a nulle part ailleurs.')]),
    S_('colPosicao', 'coletiva', X('O {1} terminou em {3}º lugar. Que nota você dá para a temporada?', '{1} finished in {3}th place. How would you rate the season?', '{1} terminó en el {3}º lugar. ¿Qué nota le pones a la temporada?', '{1} ha chiuso al {3}º posto. Che voto dai alla stagione?', '{1} a terminé {3}e. Quelle note donnes-tu à la saison ?'), [
      X('Uma nota que o grupo inteiro dividiria. Dá para crescer.', 'A score the whole squad would share. There’s room to grow.', 'Una nota que compartiría todo el grupo. Hay margen para crecer.', 'Un voto che dividerei con tutto il gruppo. Si può crescere.', 'Une note que tout le groupe partagerait. On peut progresser.'),
      X('Uma nota justa. Tivemos altos e baixos.', 'A fair score. We had ups and downs.', 'Una nota justa. Tuvimos altibajos.', 'Un voto giusto. Abbiamo avuto alti e bassi.', 'Une note juste. On a eu des hauts et des bas.'),
      X('Dez para mim. Para o resto, prefiro não responder.', 'Ten for me. For the rest, I’d rather not say.', 'Diez para mí. Para el resto, prefiero no responder.', 'Dieci a me. Per il resto, preferisco non rispondere.', 'Dix pour moi. Pour le reste, je préfère ne pas répondre.'),
      X('Nota? Eu sou a régua.', 'A score? I’m the measuring stick.', '¿Nota? Yo soy la vara con la que se mide.', 'Voto? Il metro di misura sono io.', 'Une note ? C’est moi, l’étalon de mesure.')]),
    // ---------------- (8.0.10) A SÉRIE A: situações que só existem na elite (a estreia, a briga pela Libertadores, a artilharia, a
    //   seleção, a Europa, os gigantes; o primeiro gol na A, o gol que viralizou, a vitória sobre um gigante, o protesto da organizada;
    //   e, na coletiva, a primeira temporada na A e a vaga na Libertadores). A prioridade fica em situacoes().
    S_('aEstreia', 'antes', X('Primeiro jogo na Série A. O que passa pela cabeça antes de pisar nesse gramado?', 'First game in Série A. What goes through your mind before stepping onto this pitch?', 'Primer partido en la Serie A. ¿Qué se te pasa por la cabeza antes de pisar esta cancha?', 'Prima partita in Serie A. Cosa ti passa per la testa prima di entrare in campo?', 'Premier match en Série A. Qu’est-ce qui te passe par la tête avant d’entrer sur ce terrain ?'), [
      X('Passa todo mundo que me ajudou a chegar aqui. Vou jogar por eles.', 'Everyone who helped me get here. I’ll play for them.', 'Pasa toda la gente que me ayudó a llegar aquí. Voy a jugar por ellos.', 'Tutte le persone che mi hanno aiutato ad arrivare qui. Giocherò per loro.', 'Je pense à tous ceux qui m’ont aidé à arriver ici. Je vais jouer pour eux.|Je pense à tous ceux qui m’ont aidée à arriver ici. Je vais jouer pour eux.'),
      X('A bola é a mesma. Muda o tamanho do estádio, e eu gosto disso.', 'The ball is the same. The stadium is bigger, and I like that.', 'La pelota es la misma. Cambia el tamaño del estadio, y eso me gusta.', 'Il pallone è lo stesso. Cambia la grandezza dello stadio, e mi piace.', 'Le ballon est le même. C’est le stade qui change de taille, et ça me plaît.'),
      X('Muita gente duvidou que eu chegaria aqui. Hoje eles vão ter que assistir.', 'A lot of people doubted I’d get here. Today they’ll have to watch.', 'Mucha gente dudó que yo llegaría aquí. Hoy van a tener que mirar.', 'In tanti dubitavano che sarei arrivato qui. Oggi dovranno guardare.|In tanti dubitavano che sarei arrivata qui. Oggi dovranno guardare.', 'Beaucoup de gens doutaient que j’arrive ici. Aujourd’hui, ils vont devoir regarder.'),
      X('Na verdade, a Série A é que está estreando comigo.', 'Actually, it’s Série A that’s making its debut with me.', 'En realidad, es la Serie A la que debuta conmigo.', 'In realtà è la Serie A che debutta con me.', 'En fait, c’est la Série A qui fait ses débuts avec moi.')]),
    S_('aG6', 'antes', X('O {1} está no G6, na briga por vaga na Libertadores. Já dá para sonhar com a América?', '{1} are in the top six, chasing a Libertadores spot. Can you dream of South America yet?', '{1} está en el G6, peleando por un lugar en la Libertadores. ¿Ya se puede soñar con América?', '{1} è tra le prime sei, in corsa per la Libertadores. Si può già sognare il Sudamerica?', '{1} est dans le top 6, à la lutte pour une place en Libertadores. On peut déjà rêver du continent ?'), [
      X('Sonhar a gente sonha, mas quem decide é o trabalho de cada rodada.', 'We dream, but it’s the work in each round that decides.', 'Soñar soñamos, pero lo que decide es el trabajo de cada fecha.', 'Sognare sì, ma decide il lavoro di ogni giornata.', 'On rêve, bien sûr, mais c’est le travail de chaque journée qui décide.'),
      X('Ainda falta muito campeonato. Um jogo de cada vez.', 'There’s a lot of the season left. One game at a time.', 'Todavía falta mucho campeonato. Partido a partido.', 'Manca ancora tanto campionato. Una partita alla volta.', 'Il reste beaucoup de championnat. Un match à la fois.'),
      X('Sonhar é para quem está atrás. A gente quer a vaga e ponto.', 'Dreaming is for the teams behind us. We want the spot, period.', 'Soñar es para los que están detrás. Nosotros queremos el lugar y punto.', 'Sognare è per chi sta dietro. Noi vogliamo il posto e basta.', 'Rêver, c’est pour ceux qui sont derrière. Nous, on veut la place, point.'),
      X('A América que se prepare. Já estou vendo onde vou comemorar.', 'South America had better get ready. I’m already picking where to celebrate.', 'Que América se prepare. Ya estoy viendo dónde voy a festejar.', 'Il Sudamerica si prepari. Sto già scegliendo dove festeggiare.', 'Que le continent se prépare. Je choisis déjà où je vais fêter ça.')]),
    S_('aArtilharia', 'antes', X('Você está entre os artilheiros do Brasileirão A, com {3} gols. A artilharia virou meta?', 'You’re among the top scorers in Brasileirão A, with {3} goals. Is the scoring title a goal now?', 'Estás entre los goleadores del Brasileirão A, con {3} goles. ¿El título de goleador ya es una meta?', 'Sei tra i capocannonieri del Brasileirão A, con {3} gol. Il titolo di capocannoniere è un obiettivo?', 'Tu es parmi les meilleurs buteurs du Brasileirão A, avec {3} buts. Le titre de meilleur buteur est devenu un objectif ?'), [
      X('Os gols são do time. Eu só estou no lugar certo quando a bola chega.', 'The goals belong to the team. I’m just in the right place when the ball arrives.', 'Los goles son del equipo. Yo solo estoy en el lugar justo cuando llega la pelota.', 'I gol sono della squadra. Io mi faccio solo trovare al posto giusto.', 'Les buts sont à l’équipe. Je suis juste au bon endroit quand le ballon arrive.'),
      X('Se vier, ótimo. Mas a meta é o {1} lá em cima.', 'If it comes, great. But the goal is {1} near the top.', 'Si llega, genial. Pero la meta es el {1} arriba.', 'Se arriva, benissimo. Ma l’obiettivo è il {1} in alto.', 'Si ça vient, tant mieux. Mais l’objectif, c’est {1} en haut du classement.'),
      X('Meta não, obrigação. Quero ver quem me alcança.', 'Not a goal, an obligation. Let’s see who catches me.', 'Meta no, obligación. Quiero ver quién me alcanza.', 'Non un obiettivo, un dovere. Voglio vedere chi mi raggiunge.', 'Pas un objectif, une obligation. Je veux voir qui me rattrape.'),
      X('Podem ir mandando gravar o meu nome no troféu.', 'You can go ahead and get my name engraved on the trophy.', 'Ya pueden mandar a grabar mi nombre en el trofeo.', 'Potete già far incidere il mio nome sul trofeo.', 'Vous pouvez déjà faire graver mon nom sur le trophée.')]),
    S_('aSelecao', 'antes', X('Dizem que o técnico da seleção está de olho em você. Já pensa em vestir a camisa do país?', 'They say the national team coach has an eye on you. Are you thinking about wearing the country’s shirt?', 'Dicen que el técnico de la selección te tiene en la mira. ¿Ya piensas en ponerte la camiseta del país?', 'Si dice che il CT della nazionale ti tenga d’occhio. Pensi già a vestire la maglia del paese?', 'On dit que le sélectionneur te suit de près. Tu penses déjà à porter le maillot du pays ?'), [
      X('Seria um sonho de criança. Mas só chega lá quem joga bem pelo clube.', 'It would be a childhood dream. But you only get there by playing well for your club.', 'Sería un sueño de infancia. Pero solo llega quien juega bien en su club.', 'Sarebbe un sogno da bambino. Ma ci arriva solo chi gioca bene nel club.|Sarebbe un sogno da bambina. Ma ci arriva solo chi gioca bene nel club.', 'Ce serait un rêve d’enfant. Mais on n’y arrive qu’en jouant bien pour son club.'),
      X('Fico feliz, mas a minha cabeça está no jogo de hoje.', 'I’m happy, but my head is on today’s game.', 'Me alegra, pero mi cabeza está en el partido de hoy.', 'Mi fa piacere, ma ho la testa sulla partita di oggi.', 'Ça me fait plaisir, mais j’ai la tête au match d’aujourd’hui.'),
      X('Se não me chamar, o problema é dele, não meu.', 'If he doesn’t call me up, that’s his problem, not mine.', 'Si no me convoca, el problema es suyo, no mío.', 'Se non mi convoca, il problema è suo, non mio.', 'S’il ne me sélectionne pas, c’est son problème, pas le mien.'),
      X('Ele que corra, porque a minha agenda está ficando cheia.', 'He’d better hurry, because my schedule is filling up.', 'Que se apure, porque mi agenda se está llenando.', 'Che si sbrighi, perché la mia agenda si sta riempiendo.', 'Qu’il se dépêche, parce que mon agenda se remplit.')]),
    S_('aExterior', 'antes', X('Clubes da Europa estão perguntando por você. Você fica no {1} até o fim do contrato?', 'European clubs are asking about you. Will you stay at {1} until your contract ends?', 'Clubes de Europa están preguntando por ti. ¿Te quedas en el {1} hasta el final del contrato?', 'Club europei chiedono di te. Resti al {1} fino alla fine del contratto?', 'Des clubs européens se renseignent sur toi. Tu restes à {1} jusqu’à la fin de ton contrat ?'), [
      X('Eu devo muito ao {1}. Qualquer conversa passa primeiro pelo clube.', 'I owe {1} a lot. Any talks go through the club first.', 'Le debo mucho al {1}. Cualquier conversación pasa primero por el club.', 'Devo molto al {1}. Ogni discorso passa prima dal club.', 'Je dois beaucoup à {1}. Toute discussion passe d’abord par le club.'),
      X('Meu empresário cuida disso. Eu cuido de jogar bem.', 'My agent handles that. I handle playing well.', 'De eso se encarga mi representante. Yo me encargo de jugar bien.', 'Se ne occupa il mio procuratore. Io penso a giocare bene.', 'C’est mon agent qui s’en occupe. Moi, je m’occupe de bien jouer.'),
      X('Se a proposta for boa e o clube não valorizar, a gente conversa.', 'If the offer is good and the club doesn’t value me, we’ll talk.', 'Si la oferta es buena y el club no me valora, hablaremos.', 'Se l’offerta è buona e il club non mi valorizza, ne parleremo.', 'Si l’offre est bonne et que le club ne me valorise pas, on en parlera.'),
      X('A Europa está atrasada. Eu já devia estar lá faz tempo.', 'Europe is late. I should have been there long ago.', 'Europa llega tarde. Yo ya debería estar allá hace tiempo.', 'L’Europa è in ritardo. Dovrei essere lì da un pezzo.', 'L’Europe est en retard. Je devrais déjà y être depuis longtemps.')]),
    S_('aGigante', 'antes', X('Hoje é contra o {2}, um dos gigantes do país, com estádio cheio. Dá frio na barriga?', 'Today it’s {2}, one of the country’s giants, with a packed stadium. Butterflies?', 'Hoy es contra {2}, uno de los gigantes del país, con estadio lleno. ¿Te dan nervios?', 'Oggi c’è il {2}, una delle grandi del paese, con lo stadio pieno. Un po’ di emozione?', 'Aujourd’hui, c’est contre {2}, un des géants du pays, avec un stade plein. Tu as le trac ?'), [
      X('Dá, e isso é bom. Respeito muito a história do {2}.', 'Yes, and that’s good. I have great respect for {2}’s history.', 'Sí, y eso es bueno. Respeto mucho la historia de {2}.', 'Sì, ed è un bene. Rispetto molto la storia del {2}.', 'Oui, et c’est bien. Je respecte beaucoup l’histoire de {2}.'),
      X('Frio na barriga passa no primeiro toque na bola.', 'The butterflies go away with the first touch.', 'Los nervios se van con el primer toque.', 'L’emozione passa al primo tocco di palla.', 'Le trac passe dès la première touche de balle.'),
      X('Gigante é nome. Dentro de campo são onze contra onze.', 'Giant is just a label. On the pitch it’s eleven against eleven.', 'Gigante es un nombre. En la cancha son once contra once.', 'Grande è solo un nome. In campo è undici contro undici.', 'Géant, c’est juste un mot. Sur le terrain, c’est onze contre onze.'),
      X('Gigante? Hoje eles vão conhecer um gigante de verdade.', 'Giants? Today they’ll meet a real one.', '¿Gigante? Hoy van a conocer a un gigante de verdad.', 'Grande? Oggi conosceranno un vero gigante.', 'Un géant ? Aujourd’hui, ils vont en rencontrer un vrai.')]),
    S_('aGol1', 'depois', X('Seu primeiro gol na Série A! Para quem vai essa comemoração?', 'Your first goal in Série A! Who’s that celebration for?', '¡Tu primer gol en la Serie A! ¿Para quién es ese festejo?', 'Il tuo primo gol in Serie A! A chi dedichi l’esultanza?', 'Ton premier but en Série A ! À qui tu dédies cette célébration ?'), [
      X('Para a minha família e para quem me deu a primeira bola.', 'For my family and for whoever gave me my first ball.', 'Para mi familia y para quien me regaló la primera pelota.', 'Alla mia famiglia e a chi mi ha regalato il primo pallone.', 'Pour ma famille et pour celui qui m’a offert mon premier ballon.'),
      X('Para a torcida do {1}. E que venham os próximos.', 'For the {1} fans. And here’s to the next ones.', 'Para la hinchada del {1}. Y que vengan los próximos.', 'Ai tifosi del {1}. E che ne arrivino altri.', 'Pour les supporters de {1}. Et vivement les prochains.'),
      X('Para quem dizia que eu não tinha nível para a A.', 'For the people who said I wasn’t good enough for Série A.', 'Para los que decían que yo no tenía nivel para la A.', 'Per chi diceva che non ero all’altezza della A.', 'Pour ceux qui disaient que je n’avais pas le niveau pour la A.'),
      X('Para mim mesmo. Quem mais merece?|Para mim mesma. Quem mais merece?', 'For myself. Who deserves it more?', 'Para mí mismo. ¿Quién lo merece más?|Para mí misma. ¿Quién lo merece más?', 'A me stesso. Chi lo merita di più?|A me stessa. Chi lo merita di più?', 'Pour moi. Qui le mérite plus que moi ?')]),
    S_('aViral', 'depois', X('O seu gol já está rodando o país inteiro nas redes. Já viu a repercussão?', 'Your goal is already going around the whole country online. Have you seen the buzz?', 'Tu gol ya está dando vueltas por todo el país en las redes. ¿Ya viste la repercusión?', 'Il tuo gol sta già girando in tutto il paese sui social. Hai visto il clamore?', 'Ton but tourne déjà dans tout le pays sur les réseaux. Tu as vu le buzz ?'), [
      X('Ainda não vi. O mérito é de quem fez o passe.', 'Haven’t seen it yet. The credit goes to whoever made the pass.', 'Todavía no lo vi. El mérito es de quien dio el pase.', 'Non l’ho ancora visto. Il merito è di chi ha fatto il passaggio.', 'Pas encore vu. Le mérite revient à celui qui a fait la passe.'),
      X('Vou ver no ônibus. Gol bonito é sempre bom de rever.', 'I’ll watch it on the bus. A nice goal is always worth seeing again.', 'Lo veré en el autobús. Un gol lindo siempre vale la pena verlo otra vez.', 'Lo guarderò sul pullman. Un bel gol fa sempre piacere rivederlo.', 'Je le regarderai dans le bus. Un beau but, c’est toujours bon à revoir.'),
      X('Tomara que os que me criticavam estejam assistindo.', 'I hope the ones who criticized me are watching.', 'Ojalá los que me criticaban lo estén viendo.', 'Spero che quelli che mi criticavano stiano guardando.', 'J’espère que ceux qui me critiquaient regardent.'),
      X('Normal. Pode guardar espaço, porque vai ter mais.', 'Normal. Save some space, because there’s more coming.', 'Normal. Guarden espacio, porque va a haber más.', 'Normale. Tenete spazio, perché ne arriveranno altri.', 'Normal. Gardez de la place, il y en aura d’autres.')]),
    S_('aZebra', 'depois', X('Vitória sobre o {2}, um dos favoritos ao título! O {1} chegou para brigar lá em cima?', 'A win over {2}, one of the title favorites! Are {1} here to fight at the top?', '¡Victoria sobre {2}, uno de los favoritos al título! ¿El {1} llegó para pelear arriba?', 'Vittoria sul {2}, una delle favorite per il titolo! Il {1} è qui per lottare in alto?', 'Victoire contre {2}, un des favoris au titre ! {1} est là pour jouer le haut du classement ?'), [
      X('Foi um jogo de muito sacrifício. O {2} continua sendo favorito.', 'It took a lot of sacrifice. {2} are still the favorites.', 'Fue un partido de mucho sacrificio. {2} sigue siendo favorito.', 'È stata una partita di grande sacrificio. Il {2} resta favorito.', 'Ça a été un match de gros sacrifices. {2} reste favori.'),
      X('Mostramos que podemos jogar com qualquer um. Agora é manter.', 'We showed we can play with anyone. Now we keep it up.', 'Mostramos que podemos jugarle a cualquiera. Ahora hay que mantenerlo.', 'Abbiamo dimostrato di poter giocare con chiunque. Ora bisogna continuare.', 'On a montré qu’on peut rivaliser avec n’importe qui. Maintenant, il faut continuer.'),
      X('Favorito no papel. No campo, quem mandou fomos nós.', 'Favorites on paper. On the pitch, we were in charge.', 'Favorito en los papeles. En la cancha, mandamos nosotros.', 'Favorito sulla carta. In campo comandavamo noi.', 'Favori sur le papier. Sur le terrain, c’est nous qui commandions.'),
      X('Favorito era o {2}. Agora o favorito sou eu.|Favorito era o {2}. Agora a favorita sou eu.', '{2} were the favorites. Now the favorite is me.', 'El favorito era {2}. Ahora el favorito soy yo.|El favorito era {2}. Ahora la favorita soy yo.', 'Il favorito era il {2}. Ora il favorito sono io.|Il favorito era il {2}. Ora la favorita sono io.', 'Le favori, c’était {2}. Maintenant, le favori, c’est moi.|Le favori, c’était {2}. Maintenant, la favorite, c’est moi.')]),
    S_('aProtesto', 'depois', X('A torcida organizada protestou no fim do jogo. O que você diz para eles?', 'The supporters’ group protested at the end of the game. What do you say to them?', 'La barra protestó al final del partido. ¿Qué les dices?', 'Gli ultras hanno contestato a fine partita. Cosa dici loro?', 'Les ultras ont protesté à la fin du match. Qu’est-ce que tu leur dis ?'), [
      X('Eles têm razão de cobrar. A gente vai trabalhar para devolver a alegria.', 'They’re right to demand more. We’ll work to bring the joy back.', 'Tienen razón en exigir. Vamos a trabajar para devolverles la alegría.', 'Hanno ragione a pretendere. Lavoreremo per ridare loro la gioia.', 'Ils ont raison d’exiger. On va travailler pour leur rendre le sourire.'),
      X('Cobrança faz parte de clube grande. Respeito, e sigo trabalhando.', 'Pressure is part of a big club. I respect it and keep working.', 'La exigencia es parte de un club grande. La respeto y sigo trabajando.', 'Le pressioni fanno parte di un grande club. Le rispetto e continuo a lavorare.', 'La pression fait partie d’un grand club. Je la respecte et je continue à travailler.'),
      X('Protestar é fácil. Quero ver apoiar quando está difícil.', 'Protesting is easy. Let’s see them support us when it’s hard.', 'Protestar es fácil. Quiero verlos apoyar cuando está difícil.', 'Contestare è facile. Voglio vederli sostenerci quando è dura.', 'Protester, c’est facile. J’aimerais les voir soutenir quand c’est dur.'),
      X('Eles que joguem, então. Eu não ouvi nada.', 'Let them play, then. I didn’t hear a thing.', 'Que jueguen ellos, entonces. Yo no escuché nada.', 'Che giochino loro, allora. Io non ho sentito niente.', 'Qu’ils jouent, alors. Moi, je n’ai rien entendu.')]),
    S_('colPrimeiraA', 'coletiva', X('Foi a sua primeira temporada na Série A. O que você aprendeu na elite?', 'That was your first season in Série A. What did you learn at the top level?', 'Fue tu primera temporada en la Serie A. ¿Qué aprendiste en la élite?', 'È stata la tua prima stagione in Serie A. Cosa hai imparato ai massimi livelli?', 'C’était ta première saison en Série A. Qu’est-ce que tu as appris au plus haut niveau ?'), [
      X('Que cada detalhe conta. Aprendi muito com os mais experientes.', 'That every detail counts. I learned a lot from the veterans.', 'Que cada detalle cuenta. Aprendí mucho de los más experimentados.', 'Che ogni dettaglio conta. Ho imparato molto dai più esperti.', 'Que chaque détail compte. J’ai beaucoup appris des plus expérimentés.'),
      X('Que o ritmo é outro. Agora já estou adaptado.|Que o ritmo é outro. Agora já estou adaptada.', 'That the pace is different. I’ve adapted now.', 'Que el ritmo es otro. Ahora ya estoy adaptado.|Que el ritmo es otro. Ahora ya estoy adaptada.', 'Che il ritmo è un altro. Ora mi sono adattato.|Che il ritmo è un altro. Ora mi sono adattata.', 'Que le rythme est différent. Maintenant, je suis adapté.|Que le rythme est différent. Maintenant, je suis adaptée.'),
      X('Que tem muito jogador famoso que não é tudo isso.', 'That a lot of famous players aren’t all that.', 'Que hay muchos jugadores famosos que no son para tanto.', 'Che tanti giocatori famosi non sono poi così forti.', 'Qu’il y a plein de joueurs célèbres qui ne sont pas si forts.'),
      X('Aprendi? A elite é que aprendeu comigo.', 'Learned? The top level learned from me.', '¿Aprender? La élite aprendió de mí.', 'Imparato? È la Serie A che ha imparato da me.', 'Appris ? C’est l’élite qui a appris de moi.')]),
    S_('colLibertadores', 'coletiva', X('O {1} garantiu vaga na Libertadores! Como encarar a América no ano que vem?', '{1} have secured a Libertadores spot! How do you approach South America next year?', '¡El {1} aseguró su lugar en la Libertadores! ¿Cómo encarar América el año que viene?', 'Il {1} si è qualificato per la Libertadores! Come affrontare il Sudamerica l’anno prossimo?', '{1} a décroché une place en Libertadores ! Comment aborder le continent l’an prochain ?'), [
      X('Com humildade. Cada viagem vai ser uma lição para o grupo.', 'With humility. Every trip will be a lesson for the squad.', 'Con humildad. Cada viaje va a ser una lección para el grupo.', 'Con umiltà. Ogni trasferta sarà una lezione per il gruppo.', 'Avec humilité. Chaque déplacement sera une leçon pour le groupe.'),
      X('Com calma e planejamento. É outra competição, outro ritmo.', 'Calmly and with a plan. It’s a different competition, a different rhythm.', 'Con calma y planificación. Es otra competición, otro ritmo.', 'Con calma e programmazione. È un’altra competizione, un altro ritmo.', 'Avec calme et organisation. C’est une autre compétition, un autre rythme.'),
      X('O clube precisa reforçar o elenco. Só com este grupo não dá.', 'The club needs to strengthen the squad. This group alone won’t cut it.', 'El club tiene que reforzar el plantel. Solo con este grupo no alcanza.', 'Il club deve rinforzare la rosa. Solo con questo gruppo non basta.', 'Le club doit renforcer l’effectif. Avec ce groupe seul, ça ne suffira pas.'),
      X('Já pode reservar o voo da final. Eu vou estar nele.', 'You can book the flight to the final already. I’ll be on it.', 'Ya pueden reservar el vuelo de la final. Yo voy a estar en él.', 'Potete già prenotare il volo per la finale. Io ci sarò.', 'Vous pouvez déjà réserver le vol pour la finale. J’y serai.')]),
    // ---------------- (8.0.11) O MOTIVO DO CONVITE: a primeira pergunta do programa é sobre o que levou o jogador até ali
    S_('tvM_hat', 'tv', X('Três gols contra o {2}! Conta pra gente: em que momento você sentiu que ia ser a sua noite?', 'Three goals against {2}! Tell us: when did you feel it was going to be your night?', '¡Tres goles contra {2}! Cuéntanos: ¿en qué momento sentiste que iba a ser tu noche?', 'Tre gol contro il {2}! Raccontaci: quando hai capito che sarebbe stata la tua serata?', 'Trois buts contre {2} ! Raconte-nous : à quel moment tu as senti que ce serait ta soirée ?'), [
      X('Só depois do terceiro. Antes eu só pensava em ajudar o time.', 'Only after the third. Before that I was just thinking about helping the team.', 'Recién después del tercero. Antes solo pensaba en ayudar al equipo.', 'Solo dopo il terzo. Prima pensavo solo ad aiutare la squadra.', 'Seulement après le troisième. Avant, je pensais juste à aider l’équipe.'),
      X('No aquecimento a bola já estava entrando. Aí foi só repetir.', 'In the warm-up the ball was already going in. Then I just repeated it.', 'En la entrada en calor ya entraba todo. Después fue solo repetir.', 'Nel riscaldamento entrava già tutto. Poi ho solo ripetuto.', 'À l’échauffement, tout rentrait déjà. Après, il suffisait de répéter.'),
      X('Desde o vestiário. Eu avisei que ia ser assim e ninguém acreditou.', 'From the locker room. I said it would be like this and nobody believed me.', 'Desde el vestuario. Avisé que iba a ser así y nadie me creyó.', 'Dallo spogliatoio. L’avevo detto e nessuno mi ha creduto.', 'Dès le vestiaire. J’avais prévenu et personne ne m’a cru.'),
      X('Toda noite é minha. Essa só teve mais testemunha.', 'Every night is mine. This one just had more witnesses.', 'Todas las noches son mías. Esta solo tuvo más testigos.', 'Ogni serata è mia. Questa ha avuto solo più testimoni.', 'Chaque soirée est à moi. Celle-là avait juste plus de témoins.')]),
    S_('tvM_nota', 'tv', X('A crítica te deu a melhor nota da rodada. Qual foi o segredo daquela atuação?', 'The critics gave you the best rating of the round. What was the secret of that performance?', 'La crítica te dio la mejor nota de la fecha. ¿Cuál fue el secreto de esa actuación?', 'La critica ti ha dato il voto più alto della giornata. Qual è stato il segreto di quella prestazione?', 'La critique t’a donné la meilleure note de la journée. Quel était le secret de ce match ?'), [
      X('Não tem segredo: o time inteiro jogou bem e eu apareci junto.', 'No secret: the whole team played well and I came along with them.', 'No hay secreto: todo el equipo jugó bien y yo aparecí junto.', 'Nessun segreto: tutta la squadra ha giocato bene e io insieme a loro.', 'Pas de secret : toute l’équipe a bien joué et j’ai suivi.'),
      X('Dormi bem, comi direito e treinei a semana toda. Simples assim.', 'I slept well, ate right and trained all week. Simple as that.', 'Dormí bien, comí bien y entrené toda la semana. Así de simple.', 'Ho dormito bene, mangiato bene e mi sono allenato tutta la settimana.|Ho dormito bene, mangiato bene e mi sono allenata tutta la settimana.', 'J’ai bien dormi, bien mangé et je me suis entraîné toute la semaine.|J’ai bien dormi, bien mangé et je me suis entraînée toute la semaine.'),
      X('O segredo é que finalmente me deram a bola. Era só isso.', 'The secret is they finally gave me the ball. That was all.', 'El secreto es que por fin me dieron la pelota. Era solo eso.', 'Il segreto è che finalmente mi hanno passato la palla. Tutto qui.', 'Le secret, c’est qu’on m’a enfin donné le ballon. C’est tout.'),
      X('Segredo? Eu jogo assim toda semana, vocês é que começaram a prestar atenção agora.', 'Secret? I play like this every week, you just started paying attention.', '¿Secreto? Juego así todas las semanas, ustedes recién empezaron a prestar atención.', 'Segreto? Gioco così ogni settimana, siete voi che avete iniziato a guardare adesso.', 'Un secret ? Je joue comme ça chaque semaine, c’est vous qui faites attention maintenant.')]),
    S_('tvM_viral', 'tv', X('Aquele golaço contra o {2} já passou de milhões de visualizações! Você já viu quantas vezes?', 'That stunning goal against {2} has passed millions of views! How many times have you watched it?', '¡Ese golazo contra {2} ya pasó los millones de reproducciones! ¿Cuántas veces lo viste?', 'Quel golazo contro il {2} ha superato milioni di visualizzazioni! Quante volte l’hai rivisto?', 'Ce but magnifique contre {2} a dépassé des millions de vues ! Tu l’as regardé combien de fois ?'), [
      X('Umas duas. Minha mãe é que já viu umas cem.', 'Maybe twice. My mom has watched it about a hundred times.', 'Unas dos. Mi mamá ya lo vio como cien.', 'Un paio. Mia mamma l’avrà visto cento volte.', 'Deux fois peut-être. Ma mère l’a vu une centaine de fois.'),
      X('Vi algumas vezes, confesso. Foi bonito de verdade.', 'I’ve watched it a few times, I admit. It really was beautiful.', 'Lo vi varias veces, lo confieso. Fue lindo de verdad.', 'L’ho visto un po’ di volte, lo ammetto. È stato davvero bello.', 'Je l’ai vu plusieurs fois, je l’avoue. C’était vraiment beau.'),
      X('Vi, e vi também quem disse que foi sorte. Sorte duas vezes seguidas?', 'I did, and I also saw who said it was luck. Lucky twice in a row?', 'Lo vi, y también vi a quién dijo que fue suerte. ¿Suerte dos veces seguidas?', 'L’ho visto, e ho visto anche chi ha detto che era fortuna. Fortuna due volte di fila?', 'Oui, et j’ai aussi vu ceux qui ont parlé de chance. La chance deux fois de suite ?'),
      X('Perdi a conta. Eu sou o meu maior fã.|Perdi a conta. Eu sou a minha maior fã.', 'I lost count. I’m my own biggest fan.', 'Perdí la cuenta. Soy mi mayor fan.', 'Ho perso il conto. Sono il mio più grande fan.|Ho perso il conto. Sono la mia più grande fan.', 'J’ai arrêté de compter. Je suis mon plus grand fan.|J’ai arrêté de compter. Je suis ma plus grande fan.')]),
    S_('tvM_gol1', 'tv', X('O primeiro gol na Série A a gente nunca esquece. Como foi esse momento?', 'You never forget your first Série A goal. What was that moment like?', 'El primer gol en la Serie A nunca se olvida. ¿Cómo fue ese momento?', 'Il primo gol in Serie A non si scorda mai. Com’è stato quel momento?', 'On n’oublie jamais son premier but en Série A. C’était comment, ce moment ?'), [
      X('Passou um filme na cabeça: o campinho, a família, todo mundo que acreditou.', 'My whole life flashed by: the little pitch, my family, everyone who believed.', 'Me pasó una película por la cabeza: la canchita, la familia, todos los que creyeron.', 'Mi è passato davanti un film: il campetto, la famiglia, chi ci ha creduto.', 'Tout a défilé : le petit terrain, la famille, tous ceux qui ont cru en moi.'),
      X('Foi rápido. Quando vi, já estava todo mundo em cima de mim.', 'It was quick. Next thing I knew, everyone was piling on me.', 'Fue rápido. Cuando me di cuenta, ya estaban todos encima de mí.', 'È stato un attimo. Un secondo dopo erano tutti sopra di me.', 'C’est allé vite. L’instant d’après, tout le monde était sur moi.'),
      X('Foi um alívio. Demorou mais do que devia.', 'It was a relief. It took longer than it should have.', 'Fue un alivio. Tardó más de lo que debía.', 'È stato un sollievo. Ci è voluto più del dovuto.', 'Un soulagement. Ça a pris plus de temps que prévu.'),
      X('Foi o primeiro de muitos. Podem ir separando a fita.', 'It was the first of many. Start saving the tape.', 'Fue el primero de muchos. Vayan guardando la cinta.', 'Il primo di tanti. Tenete pronto il nastro.', 'Le premier d’une longue série. Gardez la cassette.')]),
    S_('tvM_zebra', 'tv', X('Vocês venceram o {2}, um dos líderes, e você marcou. Esse time pode sonhar alto?', 'You beat {2}, one of the leaders, and you scored. Can this team dream big?', 'Le ganaron a {2}, uno de los líderes, y tú marcaste. ¿Este equipo puede soñar en grande?', 'Avete battuto il {2}, una delle prime, e tu hai segnato. Questa squadra può sognare in grande?', 'Vous avez battu {2}, un des leaders, et tu as marqué. Cette équipe peut rêver grand ?'), [
      X('Pode sonhar, mas com os pés no chão. Foi uma vitória do grupo.', 'We can dream, but with our feet on the ground. It was a team win.', 'Puede soñar, pero con los pies en la tierra. Fue una victoria del grupo.', 'Può sognare, ma con i piedi per terra. È una vittoria del gruppo.', 'On peut rêver, mais les pieds sur terre. C’est une victoire du groupe.'),
      X('Mostramos que dá para jogar de igual com qualquer um.', 'We showed we can go toe to toe with anyone.', 'Mostramos que se puede jugar de igual a igual con cualquiera.', 'Abbiamo mostrato che possiamo giocare alla pari con chiunque.', 'On a montré qu’on peut rivaliser avec n’importe qui.'),
      X('Sonhar é pouco. Quem duvidou de nós que fique olhando a tabela.', 'Dreaming isn’t enough. Whoever doubted us can keep checking the table.', 'Soñar es poco. Quien dudó de nosotros que mire la tabla.', 'Sognare è poco. Chi ha dubitato di noi guardi la classifica.', 'Rêver, c’est peu. Ceux qui ont douté de nous n’ont qu’à regarder le classement.'),
      X('Com eu em campo, o líder somos nós. Só falta a tabela saber.', 'With me on the pitch, we’re the leaders. The table just doesn’t know it yet.', 'Conmigo en la cancha, los líderes somos nosotros. Solo falta que la tabla lo sepa.', 'Con me in campo, i primi siamo noi. La classifica deve solo saperlo.', 'Avec moi sur le terrain, les leaders c’est nous. Le classement ne le sait pas encore.')]),
    S_('tvM_art', 'tv', X('Você é o artilheiro do Brasileirão A! Já pensou em quantos gols quer fazer até o fim?|Você é a artilheira do Brasileirão A! Já pensou em quantos gols quer fazer até o fim?', 'You’re the top scorer in Brasileirão A! Have you thought about how many goals you want by the end?', '¡Eres el goleador del Brasileirão A! ¿Ya pensaste cuántos goles quieres hacer hasta el final?|¡Eres la goleadora del Brasileirão A! ¿Ya pensaste cuántos goles quieres hacer hasta el final?', 'Sei il capocannoniere del Brasileirão A! Hai pensato a quanti gol vuoi fare entro la fine?|Sei la capocannoniere del Brasileirão A! Hai pensato a quanti gol vuoi fare entro la fine?', 'Tu es le meilleur buteur du Brasileirão A ! Tu as pensé au nombre de buts que tu veux marquer d’ici la fin ?|Tu es la meilleure buteuse du Brasileirão A ! Tu as pensé au nombre de buts que tu veux marquer d’ici la fin ?'), [
      X('Não penso em número. Se o time ganhar, os gols aparecem.', 'I don’t think about numbers. If the team wins, the goals come.', 'No pienso en números. Si el equipo gana, los goles llegan.', 'Non penso ai numeri. Se la squadra vince, i gol arrivano.', 'Je ne pense pas aux chiffres. Si l’équipe gagne, les buts viennent.'),
      X('Tenho um número na cabeça, mas fica entre mim e o meu travesseiro.', 'I have a number in mind, but it stays between me and my pillow.', 'Tengo un número en la cabeza, pero queda entre mi almohada y yo.', 'Ho un numero in testa, ma resta tra me e il mio cuscino.', 'J’ai un chiffre en tête, mais il reste entre mon oreiller et moi.'),
      X('Quero bater o recorde. E quero ver quem vai me segurar.', 'I want to break the record. And I want to see who’s going to stop me.', 'Quiero batir el récord. Y quiero ver quién me va a frenar.', 'Voglio battere il record. E voglio vedere chi mi ferma.', 'Je veux battre le record. Et je veux voir qui va m’arrêter.'),
      X('Quantos? Todos. A rede já sabe o meu nome.', 'How many? All of them. The net already knows my name.', '¿Cuántos? Todos. La red ya sabe mi nombre.', 'Quanti? Tutti. La rete conosce già il mio nome.', 'Combien ? Tous. Le filet connaît déjà mon nom.')]),
    S_('tvM_fama', 'tv', X('Seu nome está em todo lugar: camisa, figurinha, propaganda. Como é ser tão famoso?|Seu nome está em todo lugar: camisa, figurinha, propaganda. Como é ser tão famosa?', 'Your name is everywhere: shirts, stickers, ads. What’s it like to be so famous?', 'Tu nombre está en todos lados: camisetas, figuritas, publicidad. ¿Cómo es ser tan famoso?|Tu nombre está en todos lados: camisetas, figuritas, publicidad. ¿Cómo es ser tan famosa?', 'Il tuo nome è ovunque: maglie, figurine, pubblicità. Com’è essere così famoso?|Il tuo nome è ovunque: maglie, figurine, pubblicità. Com’è essere così famosa?', 'Ton nom est partout : maillots, autocollants, pubs. Ça fait quoi d’être aussi célèbre ?'), [
      X('É estranho e bonito. Eu tento não esquecer de onde eu vim.', 'It’s strange and beautiful. I try not to forget where I came from.', 'Es raro y lindo. Intento no olvidar de dónde vengo.', 'È strano e bello. Cerco di non dimenticare da dove vengo.', 'C’est étrange et beau. J’essaie de ne pas oublier d’où je viens.'),
      X('Tem o lado bom e o lado cansativo. Mas o carinho compensa.', 'There’s a good side and a tiring side. But the love makes up for it.', 'Tiene su lado bueno y su lado cansador. Pero el cariño lo compensa.', 'Ha il lato bello e quello faticoso. Ma l’affetto ripaga tutto.', 'Il y a le bon côté et le côté fatigant. Mais l’affection compense.'),
      X('Cansa. Às vezes eu só quero comer em paz sem ninguém pedir foto.', 'It’s tiring. Sometimes I just want to eat in peace without anyone asking for a photo.', 'Cansa. A veces solo quiero comer tranquilo sin que nadie me pida una foto.|Cansa. A veces solo quiero comer tranquila sin que nadie me pida una foto.', 'Stanca. A volte voglio solo mangiare in pace senza che nessuno chieda una foto.', 'C’est fatigant. Parfois je veux juste manger tranquille sans qu’on me demande une photo.'),
      X('Eu já nasci famoso. O mundo é que demorou para perceber.|Eu já nasci famosa. O mundo é que demorou para perceber.', 'I was born famous. The world just took a while to notice.', 'Nací famoso. El mundo tardó en darse cuenta.|Nací famosa. El mundo tardó en darse cuenta.', 'Sono nato famoso. È il mondo che ci ha messo un po’ ad accorgersene.|Sono nata famosa. È il mondo che ci ha messo un po’ ad accorgersene.', 'Je suis né célèbre. C’est le monde qui a mis du temps à s’en rendre compte.|Je suis née célèbre. C’est le monde qui a mis du temps à s’en rendre compte.')]),
  ];
  const SIT_DE = (id) => SIT.find((s) => s.id === id);
  const TIPO_GOL = {
    bicicleta: X('De bicicleta', 'A bicycle kick', 'De chilena', 'In rovesciata', 'Un retourné acrobatique'),
    voleio: X('De voleio', 'A volley', 'De volea', 'Al volo', 'Une reprise de volée'),
    longe: X('De longe', 'From distance', 'De larga distancia', 'Da lontano', 'De loin'),
    cavadinha: X('De cavadinha', 'A chip', 'De vaselina', 'Con un pallonetto', 'Une pichenette'),
    calcanhar: X('De calcanhar', 'A backheel', 'De taco', 'Di tacco', 'Une talonnade'),   // (8.0.32)
    cabeca: X('De cabeça', 'A header', 'De cabeza', 'Di testa', 'De la tête'),
    falta: X('De falta', 'A free kick', 'De tiro libre', 'Su punizione', 'Sur coup franc'),
  };
  // a pergunta para o técnico (a coletiva) e o que ele responde, conforme a confiança no jogador
  const TEC = {
    q: X('Professor, o que o {0} representou para o elenco nesta temporada?|Professor, o que a {0} representou para o elenco nesta temporada?', 'Coach, what did {0} mean to the squad this season?', 'Profe, ¿qué representó {0} para el plantel esta temporada?', 'Mister, cosa ha rappresentato {0} per la squadra in questa stagione?', 'Coach, qu’a représenté {0} pour le groupe cette saison ?'),
    boa: X('Eu respondo essa. É um jogador que treina sério e ajuda o grupo. Conto com ele.|Eu respondo essa. É uma jogadora que treina sério e ajuda o grupo. Conto com ela.', 'I’ll take this one. A player who trains seriously and helps the group. I count on them.', 'Contesto yo. Es un jugador que entrena en serio y ayuda al grupo. Cuento con él.|Contesto yo. Es una jugadora que entrena en serio y ayuda al grupo. Cuento con ella.', 'Rispondo io. È un giocatore che si allena seriamente e aiuta il gruppo. Conto su di lui.|Rispondo io. È una giocatrice che si allena seriamente e aiuta il gruppo. Conto su di lei.', 'Je réponds. C’est un joueur qui s’entraîne sérieusement et aide le groupe. Je compte sur lui.|Je réponds. C’est une joueuse qui s’entraîne sérieusement et aide le groupe. Je compte sur elle.'),
    media: X('Talento tem. Agora precisa de regularidade. A gente vai trabalhar isso.', 'The talent is there. Now it’s about consistency. We’ll work on it.', 'Talento tiene. Ahora necesita regularidad. Lo vamos a trabajar.', 'Il talento c’è. Ora serve continuità. Ci lavoreremo.', 'Le talent est là. Maintenant, il faut de la régularité. On va y travailler.'),
    ruim: X('...Prefiro conversar sobre isso internamente.', '...I’d rather discuss that internally.', '...Prefiero hablarlo internamente.', '...Preferisco parlarne internamente.', '...Je préfère en parler en interne.'),
  };

  // (8.0.25) a coletiva de apresentação: o presidente abre, uma pergunta vai para ele (o {7} é o nome dele) e ele fecha
  const PRES = {
    abre: X('Boa tarde a todos. É uma alegria enorme para o {1} apresentar {0}. Seja muito bem-vindo.|Boa tarde a todos. É uma alegria enorme para o {1} apresentar {0}. Seja muito bem-vinda.', 'Good afternoon, everyone. It’s a huge pleasure for {1} to unveil {0}. A very warm welcome.|Good afternoon, everyone. It’s a huge pleasure for {1} to unveil {0}. A very warm welcome.', 'Buenas tardes a todos. Es una enorme alegría para {1} presentar a {0}. Muy bienvenido.|Buenas tardes a todos. Es una enorme alegría para {1} presentar a {0}. Muy bienvenida.', 'Buon pomeriggio a tutti. È una grande gioia per il {1} presentare {0}. Benvenuto.|Buon pomeriggio a tutti. È una grande gioia per il {1} presentare {0}. Benvenuta.', 'Bonjour à tous. C’est une immense joie pour {1} de présenter {0}. Sois le bienvenu.|Bonjour à tous. C’est une immense joie pour {1} de présenter {0}. Sois la bienvenue.'),
    q: X('{7}, quanto o clube investiu nessa contratação? A torcida quer saber.', '{7}, how much did the club invest in this signing? The fans want to know.', '{7}, ¿cuánto invirtió el club en este fichaje? La hinchada quiere saberlo.', '{7}, quanto ha investito il club in questo acquisto? I tifosi vogliono saperlo.', '{7}, combien le club a-t-il investi dans ce recrutement ? Les supporters veulent savoir.'),
    r: [X('Os números ficam entre o clube e a família do atleta. O que eu posso dizer é que foi um investimento pensado.', 'The figures stay between the club and the player’s family. What I can say is that it was a well-thought-out investment.', 'Los números quedan entre el club y la familia del jugador. Lo que puedo decir es que fue una inversión pensada.', 'I numeri restano tra il club e la famiglia dell’atleta. Posso dire che è stato un investimento ponderato.', 'Les chiffres restent entre le club et la famille du joueur. Ce que je peux dire, c’est que c’était un investissement réfléchi.'),
      X('Não foi barato, e nem devia ser. Talento custa, e a torcida vai ver em campo para onde o dinheiro foi.', 'It wasn’t cheap, and it shouldn’t be. Talent costs money, and the fans will see on the pitch where it went.', 'No fue barato, ni debía serlo. El talento cuesta, y la hinchada verá en la cancha adónde fue el dinero.', 'Non è stato economico, né doveva esserlo. Il talento costa, e i tifosi vedranno in campo dove sono finiti i soldi.', 'Ce n’était pas donné, et ça ne devait pas l’être. Le talent coûte cher, et les supporters verront sur le terrain où est passé l’argent.'),
      X('O valor certo para quem quer brigar lá em cima. E sem atrasar um salário sequer, isso eu garanto.', 'The right price for a club that wants to fight at the top. And without a single late paycheck, I guarantee that.', 'El precio justo para quien quiere pelear arriba. Y sin atrasar ni un sueldo, eso lo garantizo.', 'Il prezzo giusto per chi vuole lottare in alto. E senza ritardare nemmeno uno stipendio, questo lo garantisco.', 'Le juste prix pour qui veut jouer les premiers rôles. Et sans un seul salaire en retard, ça je le garantis.')],
    fecha: X('Obrigado, imprensa. Agora é trabalho, e a resposta vem no gramado.§Obrigada, imprensa. Agora é trabalho, e a resposta vem no gramado.', 'Thank you, press. Now it’s time to work, and the answer will come on the pitch.', 'Gracias, prensa. Ahora toca trabajar, y la respuesta llega en la cancha.', 'Grazie, stampa. Ora si lavora, e la risposta arriverà in campo.', 'Merci à la presse. Maintenant, place au travail, et la réponse viendra sur le terrain.'),
  };

  // ------------------------------------------------------------------ OS CENÁRIOS (a configuração)
  //   serie: onde vale · gatilho: antes | depois | coletiva (fim da temporada, título, acesso, rebaixamento) | convite (programa de
  //   TV) | exterior (jogo fora do país) · reps: quantos repórteres · emissoras: quais podem aparecer (null = todas) · cams: os planos
  //   · figurino · peso (sorteio entre os do mesmo gatilho) · pronto (false: usa o "equivalente" até a rodada da Série A)
  const CENARIOS = [
    { id: 'chegada', nome: 'Chegada do ônibus ao estádio', serie: ['B'], gatilho: 'antes', reps: 1, emissoras: null, peso: 1, pronto: true,
      lugar: 'calçada e corredor da entrada das delegações, gradil com torcedores, o ônibus do clube, o portão', cams: ['chegando', 'repórter (sobre o ombro do jogador)', 'jogador (sobre o ombro do repórter)', 'os dois'],
      figurino: { jogador: 'a roupa do dia', reporter: 'camisa da emissora com o logo no peito' }, monta: 'chegada' },
    { id: 'zonaMista', nome: 'Zona mista', serie: ['B'], gatilho: 'depois', reps: 1, emissoras: null, peso: 1, pronto: true,
      lugar: 'corredor na saída do gramado: piso de borracha, painel de patrocinadores (as Marcas) com o escudo, cordão separando a imprensa',
      cams: ['aberta', 'repórter', 'jogador', 'os dois'], figurino: { jogador: 'a roupa do dia', reporter: 'camisa da emissora' }, monta: 'zonaMista' },
    { id: 'coletiva', nome: 'Entrevista coletiva', serie: ['B'], gatilho: 'coletiva', reps: 5, emissoras: null, peso: 1, pronto: true,
      lugar: 'sala de imprensa do clube: mesa com toalha na cor do clube, backdrop com o escudo e as Marcas, microfones com logo, cadeiras dos repórteres, cinegrafistas no fundo, flashes',
      cams: ['a sala', 'quem pergunta', 'o jogador', 'o técnico'], figurino: { jogador: 'a roupa do dia', reporter: 'camisa da emissora', tecnico: 'agasalho do clube' }, monta: 'coletiva' },
    // ---- Série A (configurados; pronto: false até a rodada da Série A)
    { id: 'chegadaRica', nome: 'Entrada de estádio da Série A', serie: ['A'], gatilho: 'antes', reps: 3, emissoras: null, peso: 1, pronto: true, equivalente: 'chegada',
      lugar: 'tapete, backdrop iluminado com os logos das emissoras, cordão de isolamento, vários repórteres e flashes', cams: ['tapete', 'repórter', 'jogador'],
      figurino: { jogador: 'agasalho de viagem do clube', reporter: 'terno/tailleur com o crachá' }, monta: 'chegadaRica' },
    { id: 'zonaLuxo', nome: 'Zona mista de luxo', serie: ['A'], gatilho: 'depois', reps: 3, emissoras: null, peso: 1, pronto: true, equivalente: 'zonaMista',
      lugar: 'painel grande de LED, piso de borracha, 2 a 3 repórteres disputando a vez', cams: ['aberta', 'repórter', 'jogador'],
      figurino: { jogador: 'agasalho do clube', reporter: 'camisa da emissora' }, monta: 'zonaLuxo' },
    { id: 'estudio', nome: 'Estúdio de TV (mesa-redonda de domingo)', serie: ['A'], gatilho: 'convite', reps: 3, emissoras: ['esferico', 'bandaid', 'espneu', 'esportreva', 'agricultura', 'cnnada', 'velhapanela'], peso: 1, pronto: true, equivalente: 'zonaMista',
      lugar: 'bancada, telões, apresentador e comentaristas', cams: ['estúdio', 'apresentador', 'jogador'], figurino: { jogador: 'social', reporter: 'terno' }, monta: 'estudio' },
    { id: 'auditorio', nome: 'Programa de auditório / talk show', serie: ['A'], gatilho: 'convite', reps: 1, emissoras: ['sobate', 'redepeixe', 'gravacao'], peso: 1, pronto: true, equivalente: 'zonaMista',
      lugar: 'sofá, plateia, banda; o apresentador puxa brincadeira', cams: ['palco', 'sofá', 'plateia'], figurino: { jogador: 'social', reporter: 'figurino de palco' }, monta: 'auditorio' },
    { id: 'aeroporto', nome: 'Aeroporto (jogo fora, em outro estado)', serie: ['A', 'B'], gatilho: 'antes', requer: 'viagem', reps: 2, emissoras: null, peso: 0.75, pronto: true, equivalente: 'chegada',
      lugar: 'saguão de desembarque: a porta de vidro, o corredor de pedestais com a torcida, a janela da pista com o avião do clube, a esteira de malas, o painel de chegadas', cams: ['portão', 'repórter', 'jogador'],
      figurino: { jogador: 'agasalho de viagem do clube', reporter: 'casaco' }, monta: 'aeroporto' },
    // (8.0.25) a coletiva de apresentação no clube novo (serieb.js: apresentacaoClube): a sala do clube vestida nas cores dele
    { id: 'apresentacao', nome: 'Coletiva de apresentação', serie: ['A', 'B'], gatilho: 'apresentacao', reps: 5, emissoras: null, peso: 1, pronto: true,
      lugar: 'a sala de imprensa do clube vestida para a apresentação: as paredes nas cores do clube, o painel com o escudo estampado, a faixa de boas-vindas e a camisa dele num cavalete',
      cams: ['a sala', 'quem pergunta', 'o jogador', 'o presidente'], figurino: { jogador: 'a roupa do dia', reporter: 'camisa da emissora', presidente: 'terno' }, monta: 'apresentacao' },
    { id: 'coletivaGrande', nome: 'Coletiva de clube grande', serie: ['A'], gatilho: 'coletiva', reps: 5, emissoras: null, peso: 1, pronto: true, equivalente: 'coletiva',
      lugar: 'auditório de imprensa com palco, telão, duas fileiras de câmeras', cams: ['a sala', 'quem pergunta', 'o jogador'], figurino: { jogador: 'agasalho do clube', reporter: 'crachá' }, monta: 'coletivaGrande' },
  ];
  const CEN = (id) => CENARIOS.find((c) => c.id === id) || null;
  // o cenário de um momento (série + gatilho); se não estiver pronto, o equivalente (ex.: a Série A usa os da B por enquanto)
  function resolverCenario(ctx) {
    if (ctx.forcarCenario && CEN(ctx.forcarCenario)) return { cfg: CEN(ctx.forcarCenario), pedido: ctx.forcarCenario };
    const L = CENARIOS.filter((c) => c.serie.includes(ctx.serie || 'B') && c.gatilho === ctx.quando && (!c.requer || ctx[c.requer]));   // (7.6.21) requer: o aeroporto só quando é viagem
    let c = L.length ? pesoDe(L) : CENARIOS.find((x) => x.gatilho === ctx.quando && x.pronto);
    const pedido = c ? c.id : null;
    while (c && !c.pronto && c.equivalente) c = CEN(c.equivalente);
    return { cfg: c, pedido };
  }
  function pesoDe(L) { const tot = L.reduce((s, x) => s + (x.peso || 1), 0); let v = Math.random() * tot; for (const x of L) { v -= x.peso || 1; if (v <= 0) return x; } return L[L.length - 1]; }

  // ------------------------------------------------------------------ QUEM PERGUNTA E O QUÊ
  //   o repórter: quem não apareceu nas últimas 9 entrevistas (o que já apareceu espera os outros); n > 1 na coletiva
  function escolherReps(ctx, cfg, n) {
    const vistos = (ctx.vistosRep || []).slice(-9), pode = REPORTERES.filter((r) => !cfg.emissoras || cfg.emissoras.includes(r.emi));
    const novos = pode.filter((r) => !vistos.includes(r.id)), base = (novos.length >= n ? novos : pode).slice().sort(() => Math.random() - 0.5);
    if (ctx.forcarRep && REP(ctx.forcarRep)) { const f = REP(ctx.forcarRep); return [f].concat(base.filter((r) => r !== f)).slice(0, n); }
    return base.slice(0, n);
  }
  // as situações de agora, em ordem de prioridade (cada uma com as variáveis da frase)
  function situacoes(ctx) {
    const L = [], add = (id, v) => { if (SIT_DE(id) && !L.some((x) => x.id === id)) L.push({ id, v: v || {} }); };
    const r = ctx.res || {};
    if (polOk(ctx.polemica) && ctx.quando !== 'coletiva') add('polemica', { 6: { pol: ctx.polemica } });   // (8.0.45) só com a frase em mãos (polOk)
    if (ctx.quando === 'antes') {
      if (ctx.final) add('final');
      if (ctx.decisao) add('decisao');
      if (ctx.aEstreia) add('aEstreia');                                   // (8.0.10) a Série A
      if (ctx.noAeroporto && ctx.viagem) add('viagem', { 8: ctx.viagem.cidade });
      if (ctx.classico) add('classico');
      if (ctx.zona) add('zona');
      if (ctx.lider) add('lider'); else if (ctx.g4) add('g4'); else if (ctx.aG6) add('aG6');
      if (ctx.aArt) add('aArtilharia', { 3: ctx.aGols });
      if (ctx.seqV >= 3) add('seqBoa', { 3: ctx.seqV });
      if (ctx.semVencer >= 4 || ctx.seqD >= 3) add('maFase', { 3: Math.max(ctx.semVencer | 0, ctx.seqD | 0) });
      if (ctx.voltaExpulsao) add('voltaExpulsao');
      if (ctx.estreia) add('estreia');
      if (ctx.jogosSemGol >= 3) add('seca', { 3: ctx.jogosSemGol });
      if (ctx.banco >= 2) add('reserva', { 3: ctx.banco });
      if (ctx.forca === 'forte') add(ctx.aLiga ? 'aGigante' : 'advForte'); else if (ctx.forca === 'fraco') add('advFraco');
      if (ctx.aSelecao) add('aSelecao');
      if (ctx.aExterior) add('aExterior');
      add('normalAntes');
    } else if (ctx.quando === 'depois') {
      if (ctx.decisao && !r.venceu && !r.empate) add('derrota');            // eliminado (ou perdeu a decisão): é disso que se fala primeiro
      if (r.expulso) add('expulsao');
      if ((r.gols | 0) >= 3) add('hattrick');
      if (ctx.aGol1 && (r.gols | 0) > 0) add('aGol1');                    // (8.0.10) o primeiro gol na Série A
      const bonito = (r.golTipos || []).find((g) => TIPO_GOL[g] && g !== 'cabeca' && g !== 'falta') || (r.golTipos || []).find((g) => TIPO_GOL[g]);
      if (bonito && (r.gols | 0) < 3) { if (ctx.aLiga && Math.random() < 0.5) add('aViral'); else add('golBonito', { 3: { k: TIPO_GOL[bonito] } }); }   // (8.0.10) na A, o gol bonito viraliza
      if (ctx.aLiga && r.venceu && ctx.forca === 'forte' && ctx.aAdvTopo) add('aZebra');   // (o adversário forte E entre os 6 primeiros)
      if (ctx.aLiga && !r.venceu && !r.empate && (ctx.semVencer | 0) >= 4) add('aProtesto');
      if (!r.venceu && !r.empate && ctx.zona) add('derrotaZona');
      if (ctx.classico && r.venceu) add('vitoriaClassico'); else if (ctx.classico && !r.empate) add('derrotaClassico');
      if (!(r.gols > 0) && (r.chutes | 0) >= 3) add('golsPerdidos', { 3: r.chutes | 0 });
      if (r.nota >= 8) add('notaOtima'); else if (r.nota < 6) add('notaRuim');
      add(r.venceu ? 'vitoria' : r.empate ? 'empate' : 'derrota');
    } else if (ctx.quando === 'apresentacao') {                        // (8.0.25) a primeira do grupo mais importante, mais uma de outro grupo e as gerais
      const A = ctx.apres || {}, vistos = new Set(A.vistos || []), gr = (A.grupos || []).slice();
      const doGrupo = (g) => { const L0 = SIT.filter((x) => x.quando === 'ap_' + g), nv = L0.filter((x) => !vistos.has(x.id)), P = nv.length ? nv : L0; return P.length ? P[Math.floor(Math.random() * P.length)] : null; };
      const pegos = gr.length ? [gr[0]].concat(gr.slice(1).sort(() => Math.random() - 0.5).slice(0, 1)) : [];
      for (const g of pegos) { const x = doGrupo(g); if (x) add(x.id, A.v); }
      const ger = SIT.filter((x) => x.quando === 'ap_geral' && !vistos.has(x.id)), base = (ger.length >= 4 ? ger : SIT.filter((x) => x.quando === 'ap_geral')).slice().sort(() => Math.random() - 0.5);
      for (const x of base) { if (L.length >= 4) break; add(x.id, A.v); }
    } else if (ctx.quando === 'coletiva') {
      const t = ctx.temp || {};
      for (const tit of t.titulos || []) add('colTitulo', { 4: tit });
      if (t.subiu) add('colAcesso');
      if (t.caiu) add('colRebaixamento');
      if (ctx.aLiga && t.pos && t.pos <= 6 && !t.caiu) add('colLibertadores');   // (8.0.10)
      if (t.aTemp1) add('colPrimeiraA');
      if ((t.g | 0) >= 5 || (t.notaMedia || 0) >= 7) add('colBoa', { 3: t.g | 0 }); else if ((t.j | 0) >= 5) add('colRuim');
      if ((t.popGanho || 0) >= 5) add('colTorcida');
      if (t.pos) add('colPosicao', { 3: t.pos });
      if (polOk(ctx.polemica)) add('polemica', { 6: { pol: ctx.polemica } });   // (8.0.45) só com a frase em mãos (polOk)
    }
    return L;
  }
  // as perguntas de uma entrevista: a 1ª da lista, às vezes uma 2ª; a fofoqueira pode trocar a 2ª pela pessoal
  function escolherPerguntas(ctx, rep) {
    if (ctx.naTV && !ctx.forcarSit) {                                  // (7.6.21) no programa: 2 de bate-papo (o desafio só no auditório) e, às vezes, uma do jogo
      const tv = ['tvSonho', 'tvIdolo', 'tvRecado', 'tvBastidor', 'tvRotina'].concat(ctx.naTV === 'auditorio' ? ['tvDesafio', 'tvDesafio'] : []).sort(() => Math.random() - 0.5);
      // (8.0.11) o motivo do convite abre o programa (o adversário e os gols daquele jogo)
      if (ctx.motivoTV && SIT_DE('tvM_' + ctx.motivoTV)) return [{ id: 'tvM_' + ctx.motivoTV, v: { 2: ctx.tvAdv || '', 3: ctx.tvGols || 0 } }, { id: tv[0], v: {} }];
      const out = [{ id: tv[0], v: {} }]; const seg = tv.find((x) => x !== tv[0]); out.push(Math.random() < 0.35 ? (situacoes(ctx)[0] || { id: seg, v: {} }) : { id: seg, v: {} }); return out;
    }
    const L = situacoes(ctx); if (ctx.forcarSit) { const f = ctx.forcarSit.map((id) => L.find((x) => x.id === id) || { id, v: id === 'namoro' && ctx.parceiro ? { 5: ctx.parceiro.nome } : {} }); return f.slice(0, 2); }
    const out = L.slice(0, 1);
    const resto = L.slice(1).filter((x) => x.id !== 'normalAntes' || out[0].id === 'polemica');
    if (resto.length && Math.random() < 0.5) out.push(resto[0]);
    if (rep.estilo === 'fofoqueira' && Math.random() < 0.4) { const p = ctx.parceiro ? { id: 'namoro', v: { 5: ctx.parceiro.nome } } : { id: 'cidade', v: {} }; if (out.length > 1) out[1] = p; else out.push(p); }
    return out;
  }

  // ------------------------------------------------------------------ OS BONECOS (repórter, cinegrafista, fotógrafo, segurança, público)
  const mat = (cor) => new THREE.MeshLambertMaterial({ color: cor });
  const matLuz = (cor) => new THREE.MeshBasicMaterial({ color: cor });
  const texDe = (cv) => { if (cv && cv.isTexture) return cv; const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; };
  // (7.6.21) placas grandes vistas de longe (o painel de patrocinadores, as faixas): com mipmap, para não "tremer" com a distância
  const texMip = (cv) => { if (cv && cv.isTexture) return cv; const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; return t; };
  const matLogo = (id) => new THREE.MeshLambertMaterial({ map: texDe(iconeEmi(id, 4)) });
  function pessoa(api, sem, fem, cores, roupa, ap0, extra) {
    const ap = ap0 || api.gerarAparencia(sem, fem ? 'F' : 'M');
    if (fem && !ap0) { ap.barba = 0; if ([2, 4, 6, 8, 20].includes(ap.estilo)) ap.estilo = [12, 14, 31, 23][sem % 4]; }   // as mulheres da cena: cabelo comprido ou preso (nada careca)
    const A = api.criarNPCFixo(ap, fem, roupa == null ? 4 : roupa, cores, extra);
    A.ph = (sem % 97) * 0.37; A.y = 0; return A;
  }
  // o logo no peito (um quadradinho na frente do tronco)
  function logoNoPeito(A, id, tam) {
    const m = A.m; if (!m) return;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(tam || 0.2, tam || 0.2), matLogo(id));
    p.rotation.y = Math.PI / 2; p.position.set(0.168, 1.2, 0.0);   // (a frente do tronco fica em x = 0,16)
    (m.raiz).add(p); A.logo = p;
  }
  // (7.6.21) O MICROFONE DE MÃO, em pé (o eixo em +y): o cabo embaixo, o cubo com o logo nos 4 lados e a espuma em cima.
  //   Ele NÃO fica pendurado no antebraço: a cada quadro vai para a ponta da mão (micNaMao), em pé, um pouco inclinado para dentro
  //   (o lado do polegar) e para a boca de quem fala, como se segura um microfone de verdade.
  function microfone(id) {
    const g = new THREE.Group(), E = EMI(id);
    const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.2, 0.036), mat(0x1c1c1f)); cabo.position.y = 0.1; g.add(cabo);
    const anel = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.022, 0.044), mat(0x5a5e66)); anel.position.y = 0.012; g.add(anel);
    const mats = [matLogo(id), matLogo(id), mat(new THREE.Color(E.cor)), mat(new THREE.Color(E.cor)), matLogo(id), matLogo(id)];
    const cubo = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.085), mats); cubo.position.y = 0.243; g.add(cubo);
    const esp = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.076, 0.068), mat(0x34363c)); esp.position.y = 0.324; g.add(esp);
    const topo = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.052), mat(0x50545c)); topo.position.y = 0.368; g.add(topo);
    return g;
  }
  const _h = new THREE.Vector3(), _b = new THREE.Vector3(), _t = new THREE.Vector3(), _dm = new THREE.Vector3(), _qm = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _UP = new THREE.Vector3(0, 1, 0);
  function maoMundo(b, out) {
    const c = b.cotovelo;
    if (c) { out.set(0, -0.65 - c.position.y, 0); c.localToWorld(out); } else { out.set(0, -0.65, 0); b.localToWorld(out); }
    return out;
  }
  // a boca de um boneco (no mundo): o alvo do microfone
  function bocaDe(B, out) { if (!B || !B.m) return null; B.m.raiz.getWorldPosition(out); out.y += 1.5 * (B.m.raiz.scale.y || 1); return out; }
  const _alvo = new THREE.Vector3();
  function micNaMao(A, alvoB) {
    const mic = A.mic, m = A.m; if (!mic || !m) return;
    const pai = m.raiz.parent; if (!pai) return;
    if (mic.parent !== pai) pai.add(mic);
    m.raiz.updateMatrixWorld(true);
    maoMundo(m.bracoD, _h); m.raiz.getWorldPosition(_b);
    _dm.set(_b.x - _h.x, 0, _b.z - _h.z); const l = _dm.length(); if (l > 1e-4) _dm.multiplyScalar(0.3 / l);   // para dentro (o lado do polegar)
    _dm.y = 1;
    const alvo = bocaDe(alvoB || A, _alvo);
    if (alvo) { _t.copy(alvo).sub(_h); _t.y = Math.max(0, _t.y) * 0.4; const lt = _t.length(); if (lt > 1e-4) _dm.addScaledVector(_t, 0.42 / lt); }   // e para a boca de quem fala
    _dm.normalize();
    _qm.setFromUnitVectors(_UP, _dm);
    pai.updateMatrixWorld(true);
    mic.position.copy(_h).addScaledVector(_dm, -0.09); pai.worldToLocal(mic.position);   // a mão fecha no meio do cabo
    pai.getWorldQuaternion(_qp); mic.quaternion.copy(_qp.invert().multiply(_qm));
  }
  function darMicrofone(A, id, alvo) {
    if (!A.m || !A.m.bracoD) return;
    tirarMicrofone(A);
    A.mic = microfone(id); A.micAlvo = alvo || null;
  }
  function tirarMicrofone(A) { if (A.mic && A.mic.parent) A.mic.parent.remove(A.mic); A.mic = null; }
  // a câmera de ombro (com o logo dos dois lados e a lente na frente)
  function cameraOmbro(A, id) {
    const m = A.m; if (!m) return;
    const g = new THREE.Group(), z = (m.bracoD && m.bracoD.position.z) || 0.2;
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.15), mat(0x2a2a30)); g.add(corpo);
    const alca = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.04), mat(0x18181c)); alca.position.set(0, 0.13, 0); g.add(alca);
    const lente = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), mat(0x111114)); lente.position.x = 0.26; g.add(lente);
    const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.08, 0.08), mat(0x3a64b8)); vidro.position.x = 0.325; g.add(vidro);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), mat(0x111114)); visor.position.set(-0.2, 0.02, -0.1); g.add(visor);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), matLogo(id)); p.position.set(-0.02, 0.01, s * 0.077); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
    const luz = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.05), new THREE.MeshBasicMaterial({ color: 0xff3030 })); luz.position.set(0.12, 0.12, 0); g.add(luz);
    g.position.set(0.12, 1.58, z * 0.95); m.raiz.add(g); A.cam = g;
  }
  // a câmera de foto na frente do rosto (o fotógrafo): o corpo, a lente e o flash em cima
  function cameraFoto(A) {
    const m = A.m; if (!m) return null;
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.16), mat(0x1c1c1f)); g.add(corpo);
    const lente = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.08), mat(0x2a2a30)); lente.position.x = 0.1; g.add(lente);
    const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.06, 0.06), mat(0x30508a)); vidro.position.x = 0.165; g.add(vidro);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.07), mat(0x2a2a30)); fl.position.set(0, 0.075, 0); g.add(fl);
    const fv = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.035, 0.055), new THREE.MeshBasicMaterial({ color: 0xf4f4f0 })); fv.position.set(0.03, 0.078, 0); g.add(fv);
    g.position.set(0.3, 1.56, 0); m.raiz.add(g); A.foto = g;
    return g;
  }
  // as poses (poseFn: depois da pose base do cidade.js)
  function poseMic(A, m) {                                             // o braço direito à frente, o cotovelo dobrado: o microfone em pé na altura do queixo do outro
    m.bracoD.rotation.set(-0.15, 0, 1.2 + Math.sin(agora() * 1.3 + A.ph) * 0.03); cot(m.bracoD, 0.45, 1.3);
    m.bracoE.rotation.set(0, 0, 0.12); cot(m.bracoE, 0, 0.25);
    micNaMao(A, A.micAlvo);
  }
  function poseMicFala(A, m) {                                          // falando: o microfone perto da própria boca
    m.bracoD.rotation.set(-0.05, 0, 0.5); cot(m.bracoD, 0.45, 1.95);
    m.bracoE.rotation.set(0, 0, 0.1); cot(m.bracoE, 0, 0.2);
    micNaMao(A, null);
  }
  function poseMicEspera(A, m) {                                        // esperando a vez: o microfone no peito, já apontado
    m.bracoD.rotation.set(-0.1, 0, 0.62 + Math.sin(agora() * 0.9 + A.ph) * 0.04); cot(m.bracoD, 0.4, 1.35);
    m.bracoE.rotation.set(0, 0, 0.1); cot(m.bracoE, 0, 0.3);
    micNaMao(A, A.micAlvo);
  }
  function poseCinegrafista(A, m) {                                     // a mão direita segura a câmera no ombro, a esquerda no foco
    m.bracoD.rotation.set(0.15, 0, 2.15); cot(m.bracoD, 0.2, 1.6);
    m.bracoE.rotation.set(-0.35, 0, 1.45); cot(m.bracoE, -0.3, 0.9);
  }
  function poseFotografo(A, m) {                                        // as duas mãos na câmera, na frente do rosto
    m.bracoD.rotation.set(0.12, 0, 1.25); cot(m.bracoD, 0.55, 1.55);
    m.bracoE.rotation.set(-0.12, 0, 1.25); cot(m.bracoE, -0.55, 1.55);
  }
  function poseMaoLevantada(A, m) { m.bracoD.rotation.set(0.3, 0, 3.05); cot(m.bracoD, 0, 0.1); m.bracoE.rotation.set(-0.2, 0, 0.5); cot(m.bracoE, -0.3, 1.2); }
  function poseBloco(A, m) { m.bracoD.rotation.set(0.2, 0, 0.85); cot(m.bracoD, 0.4, 1.4); m.bracoE.rotation.set(-0.2, 0, 0.85); cot(m.bracoE, -0.4, 1.4); }   // anotando no bloquinho (sentado)
  function poseBracos(A, m) { m.bracoE.rotation.set(-0.32, 0, 0.62); m.bracoD.rotation.set(0.32, 0, 0.62); cot(m.bracoE, -1.05, 1.5); cot(m.bracoD, 1.05, 1.5); }
  function poseMesa(A, m) { m.bracoE.rotation.set(-0.15, 0, 1.05); m.bracoD.rotation.set(0.15, 0, 1.05); cot(m.bracoE, -0.2, 0.75); cot(m.bracoD, 0.2, 0.75); }   // os antebraços na mesa
  function poseCelular(A, m) { m.bracoD.rotation.set(0.05, 0, 0.75); cot(m.bracoD, 0.5, 1.45); m.bracoE.rotation.set(0, 0, 0.08); cot(m.bracoE, 0, 0.2); }   // olhando o celular
  function criarReporter(api, rep, cores) {
    const E = EMI(rep.emi), ap = api.gerarAparencia(rep.sem, rep.fem ? 'F' : 'M');
    if (rep.cabelo) { ap.cabelo = rep.cabelo; ap.corBarba = rep.cabelo; }
    if (rep.fem && rep.estiloCab != null) ap.estilo = rep.estiloCab;
    if (rep.pele) ap.pele = rep.pele;
    if (rep.fem) ap.barba = 0;
    const A = pessoa(api, rep.sem, rep.fem, cores || [E.cor, '#2a2c32', E.cor2 === '#f2f2ee' || E.cor2 === '#f4f4f0' ? '#f2f2ee' : E.cor2, '#2a2c32'], 0, ap);
    logoNoPeito(A, rep.emi); A.rep = rep;
    return A;
  }
  function criarCinegrafista(api, rep, sem) {
    const E = EMI(rep.emi), A = pessoa(api, sem, false, ['#2a2c32', '#23262d', E.cor, '#2a2c32'], 1);
    cameraOmbro(A, rep.emi); A.poseFn = poseCinegrafista; return A;
  }
  // o fotógrafo (de colete): a câmera no rosto e o flash que dispara de vez em quando (o motor da cena pisca)
  function criarFotografo(api, X0, sem, x, z, alvo) {
    const A = pessoa(api, sem, sem % 3 === 0, ['#3a3f45', '#23262d', '#c9a227', '#3a3f45'], 1);
    A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(alvo[0] - x, alvo[1] - z); A.poseFn = poseFotografo; cameraFoto(A);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFlash(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    const dx = Math.cos(A.yaw), dz = -Math.sin(A.yaw);
    f.scale.set(0.75, 0.75, 1); f.position.set(x + dx * 0.36, 1.66, z + dz * 0.36); f.visible = false; X0.L.grupo.add(f);
    X0.flashes.push({ f, prox: 0.6 + Math.random() * 2.5 }); X0.atores.push(A);
    return A;
  }
  // o segurança de colete (braços cruzados, olhando o movimento)
  function criarSeguranca(api, X0, sem, x, z, yaw) {
    const A = pessoa(api, sem, sem % 4 === 1, ['#f2d22a', '#23262d', '#1c1c1f', '#f2d22a'], 1);
    A.x = x; A.z = z; A.yaw = A.yawAlvo = yaw; A.poseFn = poseBracos; X0.atores.push(A); return A;
  }
  // a bandeira na mão (o mastro segue o antebraço levantado: aponta para cima)
  function bandeiraNaMao(A, c1, c2) {
    const b = A.m && A.m.bracoD; if (!b || !b.cotovelo) return;
    const g = new THREE.Group(), y0 = -0.65 - b.cotovelo.position.y;
    const mastro = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.0, 0.05), mat(0x4a3018)); mastro.position.y = y0 - 0.38; g.add(mastro);   // (escuro e grosso: a bandeira nunca parece solta no ar)
    const pano = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.4, 0.58), [mat(new THREE.Color(c1)), mat(new THREE.Color(c1)), mat(new THREE.Color(c2)), mat(new THREE.Color(c2)), mat(new THREE.Color(c1)), mat(new THREE.Color(c1))]);
    pano.position.set(0, y0 - 0.66, 0.31); g.add(pano);
    const faixa = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.1, 0.58), mat(new THREE.Color(c2))); faixa.position.set(0, y0 - 0.66, 0.31); g.add(faixa);
    b.cotovelo.add(g); A.bandeira = g;
  }

  // ------------------------------------------------------------------ OS LUGARES
  //   (7.6.21) Nada esticado: toda placa sai com a proporção do seu canvas (placa(..., h = null) calcula a altura) e o painel de
  //   patrocinadores é uma grade de quadrados de 128 px do tamanho exato da placa. E os lugares ganharam vida: decoração (luzes,
  //   plantas, quadros, troféus, faixas, bandeiras, a van da TV, o avião, a esteira de malas) e gente (fotógrafos com flash,
  //   seguranças, torcedores com bandeira, passageiros, os outros repórteres esperando a vez).
  const placa = (grupo, w, h, cv, x, y, z, ry, mip) => {
    const t = mip === false ? texDe(cv) : texMip(cv), im = t.image || cv;
    if (h == null) h = w * (im.height || 1) / (im.width || 1);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.1 }));
    p.position.set(x, y, z); if (ry) p.rotation.y = ry; grupo.add(p); return p;
  };
  const placaLuz = (grupo, w, h, cv, x, y, z, ry) => {                 // uma tela que acende (não depende da luz da cena)
    const t = texMip(cv), im = t.image || cv; if (h == null) h = w * im.height / im.width;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); p.position.set(x, y, z); if (ry) p.rotation.y = ry; grupo.add(p); return p;
  };
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g, w, h); return c; };
  function cvTexto(api, s, w, h, fundo, cor, px) {
    return canvas(w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.font = 'bold ' + (px || Math.round(h * 0.56)) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 2, w - 8); });
  }
  const emblemaEm = (g, x, y, w, h, c) => { try { desenharEmblema(g, x, y, w, h, c.clube.emb); } catch (e) { g.fillStyle = (c.clube.uni || {}).camisa || '#c8352b'; g.fillRect(x + w * 0.1, y, w * 0.8, h); } };
  // o painel de patrocinadores: uma grade de quadrados (o escudo do clube, as Marcas e, se pedir, os logos das emissoras), com a
  //   proporção EXATA da placa w x h (metros): nada esticado
  function cvBackdrop(c, w, h, comEmissoras) {
    const lin = Math.max(2, Math.round(h / 0.5)), H = lin * 128, W = Math.round(H * w / h), col = Math.max(2, Math.round(W / 176)), cw = W / col;
    return canvas(W, H, (g) => {
      g.fillStyle = '#f6f5f0'; g.fillRect(0, 0, W, H);
      const Mc = M_(), marcas = Mc && Mc.ids ? Mc.ids() : [], emis = EMISSORAS.map((e) => e.id);
      let km = 0, ke = 0;
      for (let j = 0; j < lin; j++) for (let i = 0; i < col; i++) {
        const x = i * cw, y = j * 128, cx = x + cw / 2, tipo = (i + j) % 3;     // (7.6.21) o escudo, a marca (o cartão com o ícone E o nome: lê como patrocinador) e a emissora
        if (tipo === 0) emblemaEm(g, cx - 42, y + 14, 84, 100, c);
        else if (tipo === 2 && comEmissoras) g.drawImage(crachaEmi(emis[ke++ % emis.length], 1), cx - 77, y + 40, 154, 48);
        else if (marcas.length && Mc.cartao) { try { g.drawImage(Mc.cartao(marcas[km++ % marcas.length], 1), cx - 72, y + 16, 144, 96); } catch (e) { /* nada */ } }
      }
    });
  }
  // a faixa de torcida (pano com as cores do clube e o texto)
  function cvFaixa(txt, c1, c2, w, h) {
    return canvas(w, h, (g) => {
      g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.fillRect(0, 0, w, h * 0.12); g.fillRect(0, h * 0.88, w, h * 0.12);
      const claro = (c) => { const n = parseInt(String(c).slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150; };
      g.font = 'bold ' + Math.round(h * 0.5) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = claro(c1) ? '#1c1c1f' : '#f4f4f0'; g.strokeStyle = claro(c1) ? '#f4f4f0' : '#1c1c1f'; g.lineWidth = Math.max(2, h * 0.04);
      g.strokeText(txt, w / 2, h / 2 + 2, w - 16); g.fillText(txt, w / 2, h / 2 + 2, w - 16);
    });
  }
  // o relógio de parede
  function cvRelogio(h) {
    return canvas(64, 64, (g) => {
      g.fillStyle = '#1c1c1f'; g.beginPath(); g.arc(32, 32, 31, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f6f5f0'; g.beginPath(); g.arc(32, 32, 27, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1c1c1f'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(32 + Math.cos(a) * 22 - 1.5, 32 + Math.sin(a) * 22 - 1.5, 3, 3); }
      const hh = (h % 12) / 12 * Math.PI * 2 - Math.PI / 2, mm = (h % 1) * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = '#1c1c1f'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(hh) * 13, 32 + Math.sin(hh) * 13); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(mm) * 20, 32 + Math.sin(mm) * 20); g.stroke(); g.fillStyle = '#c8202e'; g.fillRect(30, 30, 4, 4);
    });
  }
  // a foto do elenco (pixel art: três fileiras de jogadores com a camisa do clube) e o quadro de um ídolo
  function cvFotoTime(c) {
    const u = c.clube.uni || {};
    return canvas(96, 64, (g) => {
      g.fillStyle = '#2f7a3a'; g.fillRect(0, 0, 96, 64); g.fillStyle = '#7ab8e8'; g.fillRect(0, 0, 96, 22); g.fillStyle = '#9aa0a6'; g.fillRect(0, 14, 96, 8);
      const PELE = ['#f1c9a5', '#d9a57a', '#a8714a', '#6b4128'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
        const x = 6 + i * 11 + (r % 2) * 4, y = 18 + r * 14;
        g.fillStyle = PELE[(i * 3 + r) % 4]; g.fillRect(x + 2, y, 5, 5); g.fillStyle = '#1c1c1f'; g.fillRect(x + 2, y, 5, 1);
        g.fillStyle = u.camisa || '#c8352b'; g.fillRect(x, y + 5, 9, 6); g.fillStyle = u.listra || '#f4f4f0'; g.fillRect(x + 4, y + 5, 1, 6);
      }
      emblemaEm(g, 80, 46, 14, 16, c);
    });
  }
  // a tela da TV com o placar do jogo (zona mista) ou o logo de uma emissora
  function cvTV(c, emi) {
    return canvas(192, 108, (g) => {
      const E = EMI(emi); g.fillStyle = '#0b0d12'; g.fillRect(0, 0, 192, 108);
      g.fillStyle = '#1f6a2a'; g.fillRect(0, 54, 192, 54); for (let i = 0; i < 192; i += 24) { g.fillStyle = i % 48 ? '#237a30' : '#1f6a2a'; g.fillRect(i, 54, 24, 54); }
      g.drawImage(iconeEmi(emi, 1), 6, 6, 26, 26);
      const r = c.res;
      if (r && c.adv) {
        g.fillStyle = 'rgba(10,12,18,0.85)'; g.fillRect(38, 6, 150, 30);
        g.font = 'bold 17px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f4f4f0';
        g.fillText((c.clube.sigla || '') + ' ' + r.nos + ' x ' + r.eles + ' ' + (c.adv.sigla || ''), 113, 21, 144);
        g.fillStyle = E.cor; g.fillRect(38, 36, 150, 4);
      } else { g.fillStyle = E.cor; g.fillRect(40, 14, 146, 14); }
      g.fillStyle = '#f4f4f0'; g.fillRect(90, 70, 6, 6); g.fillStyle = '#1c1c1f'; g.fillRect(91, 71, 2, 2);   // a bola no gramado
    });
  }
  // ---- os objetos (na Geo: caixas; a base em y)
  const D = {
    planta(G, x, z, k) {
      k = k || 1; G.box(0.46 * k, 0.42 * k, 0.46 * k, '#8a5a3a', x, 0, z); G.box(0.5 * k, 0.05 * k, 0.5 * k, '#6a4028', x, 0.42 * k, z); G.box(0.4 * k, 0.03 * k, 0.4 * k, '#3a2a1c', x, 0.44 * k, z);
      G.box(0.72 * k, 0.34 * k, 0.72 * k, '#2f7a3a', x, 0.46 * k, z); G.box(0.56 * k, 0.32 * k, 0.56 * k, '#3f9a48', x + 0.04 * k, 0.78 * k, z - 0.03 * k); G.box(0.34 * k, 0.26 * k, 0.34 * k, '#58b85a', x - 0.03 * k, 1.08 * k, z + 0.02 * k);
      G.box(0.18 * k, 0.4 * k, 0.1 * k, '#3f9a48', x + 0.36 * k, 0.6 * k, z + 0.1 * k); G.box(0.1 * k, 0.36 * k, 0.18 * k, '#2f7a3a', x - 0.3 * k, 0.7 * k, z - 0.22 * k);
    },
    lixeira(G, x, z, cor) { G.box(0.4, 0.72, 0.4, cor || '#2a72d6', x, 0, z); G.box(0.44, 0.06, 0.44, '#1c1c1f', x, 0.72, z); G.box(0.2, 0.02, 0.06, '#0b0b0d', x, 0.78, z + 0.1); },
    cone(G, x, z) { G.box(0.42, 0.04, 0.42, '#e8742a', x, 0, z); G.box(0.26, 0.16, 0.26, '#e8742a', x, 0.04, z); G.box(0.2, 0.1, 0.2, '#f4f4f0', x, 0.2, z); G.box(0.13, 0.16, 0.13, '#e8742a', x, 0.3, z); },
    extintor(G, x, y, z) { G.box(0.18, 0.46, 0.16, '#c8202e', x, y, z); G.box(0.1, 0.08, 0.1, '#1c1c1f', x, y + 0.46, z); G.box(0.04, 0.2, 0.04, '#1c1c1f', x + 0.11, y + 0.3, z); },
    bebedouro(G, x, z) { G.box(0.42, 0.95, 0.36, '#e8e8e2', x, 0, z); G.box(0.3, 0.42, 0.3, '#7ab8e8', x, 0.95, z); G.box(0.32, 0.05, 0.32, '#3a64b8', x, 1.37, z); G.box(0.1, 0.06, 0.06, '#2a72d6', x - 0.06, 0.7, z + 0.2); },
    poste(G, x, z, h, cor) { G.box(0.18, h, 0.18, cor || '#5c6066', x, 0, z); G.box(0.34, 0.1, 0.34, cor || '#5c6066', x, 0, z); },
    banco(G, x, z, n, eixoX) {                                          // a fileira de cadeiras de espera (aeroporto)
      for (let i = 0; i < n; i++) { const a = x + (eixoX ? i * 0.62 : 0), b = z + (eixoX ? 0 : i * 0.62);
        G.box(0.56, 0.06, 0.5, '#2a3f66', a, 0.44, b); G.box(eixoX ? 0.56 : 0.06, 0.48, eixoX ? 0.06 : 0.5, '#2a3f66', eixoX ? a : a - 0.25, 0.5, eixoX ? b - 0.24 : b); }
      const L = (n - 1) * 0.62; G.box(eixoX ? L + 0.5 : 0.1, 0.06, eixoX ? 0.1 : L + 0.5, '#9aa0a6', x + (eixoX ? L / 2 : 0), 0.36, z + (eixoX ? 0 : L / 2));
      for (const t of [0, 1]) G.box(0.08, 0.36, 0.4, '#9aa0a6', x + (eixoX ? t * L : 0), 0, z + (eixoX ? 0 : t * L));
    },
    tripe(G, x, z, dir) {                                               // a câmera de TV no tripé (dir: para onde a lente olha, [dx, dz])
      for (const [a, b] of [[-0.22, -0.12], [0.22, -0.12], [0, 0.25]]) G.box(0.035, 1.25, 0.035, '#2a2a30', x + a, 0, z + b);
      G.box(0.16, 0.08, 0.16, '#2a2a30', x, 1.25, z);
      const lx = dir[0] * 0.26, lz = dir[1] * 0.26;
      G.box(Math.abs(dir[0]) > 0.5 ? 0.46 : 0.2, 0.24, Math.abs(dir[0]) > 0.5 ? 0.2 : 0.46, '#2a2a30', x, 1.33, z); G.box(0.14, 0.14, 0.14, '#111114', x + lx, 1.36, z + lz);
      G.box(0.06, 0.04, 0.06, '#c8202e', x - lx * 0.6, 1.58, z - lz * 0.6);
    },
    caixas(G, x, z, cores) { let y = 0; (cores || ['#2a72d6', '#e8742a', '#2a72d6']).forEach((c, i) => { G.box(0.5, 0.3, 0.38, c, x + (i % 2) * 0.03, y, z); G.box(0.52, 0.03, 0.4, '#f4f4f0', x, y + 0.27, z); y += 0.3; }); },
    vaso(G, x, z) { G.box(0.3, 0.6, 0.3, '#d8d4cc', x, 0, z); G.box(0.42, 0.55, 0.42, '#3f9a48', x, 0.6, z); G.box(0.3, 0.3, 0.3, '#58b85a', x, 1.15, z); },
  };
  // a luminária do teto (acesa: não depende da luz da cena)
  function luzTeto(grupo, x, y, z, w, d) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), matLuz(0xfffbe8)); m.position.set(x, y - 0.025, z); grupo.add(m); return m; }
  // a van da TV: a carroceria com a faixa da emissora, a cabine, as rodas, a antena parabólica e o logo dos dois lados
  function vanTV(grupo, G, x, z, emi, sentido) {
    const E = EMI(emi), s = sentido || 1;
    G.box(4.6, 2.1, 2.0, '#eeeeea', x, 0.42, z); G.box(4.62, 0.36, 2.02, E.cor, x, 1.02, z); G.box(1.3, 1.55, 1.96, '#eeeeea', x + s * 2.95, 0.42, z);
    G.box(0.06, 0.6, 1.7, '#22364a', x + s * 3.6, 1.25, z); for (const zz of [-1, 1]) G.box(0.9, 0.55, 0.04, '#22364a', x + s * 2.95, 1.25, z + zz * 0.99);
    for (const [a, b] of [[-1.5, -1], [-1.5, 1], [2.9, -1], [2.9, 1]]) G.box(0.72, 0.72, 0.3, '#1c1c1f', x + s * a, 0, z + b * 0.92);
    G.box(0.3, 0.5, 0.3, '#9aa0a6', x - s * 1.2, 2.52, z); G.box(0.12, 0.6, 0.12, '#9aa0a6', x - s * 1.2, 3.0, z + 0.2);
    G.box(0.1, 1.3, 1.3, '#d8d8d2', x - s * 1.05, 2.9, z); G.box(0.12, 0.2, 0.2, '#9aa0a6', x - s * 0.85, 3.45, z);
    G.box(0.5, 0.3, 0.5, '#9aa0a6', x + s * 1.0, 2.52, z); G.box(0.05, 1.1, 0.05, '#9aa0a6', x + s * 1.0, 2.82, z);
    for (const zz of [-1, 1]) { const p = placa(grupo, 1.9, null, crachaEmi(emi, 2), x - s * 0.2, 1.75, z + zz * 1.012, zz < 0 ? Math.PI : 0); p.material.transparent = false; }
  }
  // o avião (o voo fretado do clube): a fuselagem, as asas, a cauda com o escudo e a faixa nas cores do clube
  function aviao(grupo, G, x, y, z, c) {
    const u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
    G.box(16, 2.6, 2.6, '#f2f2ee', x, y, z); G.box(16.02, 0.4, 2.62, c1, x, y + 0.9, z); G.box(16.02, 0.12, 2.62, c2, x, y + 1.32, z);
    G.box(1.6, 2.2, 2.2, '#f2f2ee', x + 8.6, y + 0.2, z); G.box(0.9, 1.4, 1.6, '#f2f2ee', x + 9.6, y + 0.5, z); G.box(0.1, 0.5, 1.2, '#22364a', x + 9.9, y + 1.4, z);
    G.box(2.4, 1.6, 1.8, '#f2f2ee', x - 8.8, y + 0.8, z); G.box(2.2, 3.6, 0.3, c1, x - 9.0, y + 2.2, z); G.box(1.4, 0.6, 0.32, c2, x - 9.3, y + 4.6, z);
    G.box(3.6, 0.25, 11, '#d8d8d2', x - 0.6, y + 0.3, z); G.box(1.6, 0.2, 4.6, '#d8d8d2', x - 8.9, y + 1.9, z);
    for (const zz of [-3, 3]) { G.box(2.2, 1.0, 1.0, '#c9ced4', x + 0.4, y - 0.7, z + zz); G.box(0.1, 0.8, 0.8, '#3a3f45', x + 1.52, y - 0.6, z + zz); }
    for (let i = -6; i <= 6; i += 0.9) G.box(0.4, 0.34, 0.04, '#22364a', x + i, y + 1.55, z + 1.31);
    G.box(0.2, 1.95, 0.2, '#3a3f45', x + 6, y - 1.95, z); G.box(0.6, 0.6, 0.5, '#1c1c1f', x + 6, y - 2.55, z); for (const zz of [-1.6, 1.6]) { G.box(0.2, 1.95, 0.2, '#3a3f45', x - 0.5, y - 1.95, z + zz); G.box(0.7, 0.6, 0.5, '#1c1c1f', x - 0.5, y - 2.55, z + zz); }
    const emb = canvas(64, 64, (g) => emblemaEm(g, 6, 2, 52, 60, c));
    for (const s of [1, -1]) placa(grupo, 1.7, 1.7, emb, x - 9.0, y + 3.3, z + s * 0.17, s < 0 ? Math.PI : 0);
  }
  const LUZ_DIA = { ceu: '#ffffff', chao: '#55604a', hi: 0.76, sol: '#fff4e0', si: 0.78, sp: [18, 60, 28] };
  const LUZ_NOITE = { ceu: '#5a6a9a', chao: '#22252c', hi: 0.62, sol: '#ffe6bc', si: 0.62, sp: [6, 30, 26] };
  const LUZ_DENTRO = { ceu: '#fff8ec', chao: '#4a4a52', hi: 0.86, sol: '#fff4e0', si: 0.55, sp: [4, 20, 10] };
  const nomeArena = (c) => 'ARENA ' + String(c.clube.nome || '').toUpperCase().replace(/^(GRÊMIO|ATLÉTICO|EC|FC|SC|AA|AC)\s+/, '').replace(/\s+(EC|FC|SC|AC|AA)$/, '');
  // (7.6.21) OS PROGRAMAS: a "pele" de cada emissora sobre o molde do estúdio ou do auditório (o nome do programa é nome próprio: não traduz)
  const PROGRAMAS = {
    esferico: { formato: 'estudio', nome: 'Bola Redonda', fundo: '#0a1430', piso: '#16243e', parede: '#14203a', bancada: '#1f5fbf', tampo: '#0f2a5a', tapete: '#1f3a66', luz: 0x9fd0ff },
    bandaid: { formato: 'estudio', nome: 'Curativo Esportivo', fundo: '#1a0f06', piso: '#2e1e12', parede: '#2a1a10', bancada: '#e08a2a', tampo: '#4a2a10', tapete: '#5a3414', luz: 0xffd8a0 },
    espneu: { formato: 'estudio', nome: 'Linha de Fundo', fundo: '#120608', piso: '#241214', parede: '#1e1012', bancada: '#e0242c', tampo: '#2a1416', tapete: '#3a1418', luz: 0xff9a9a },
    esportreva: { formato: 'estudio', nome: 'Treva Total', fundo: '#04060e', piso: '#121a32', parede: '#0e1428', bancada: '#2a9a1a', tampo: '#0a2a10', tapete: '#16304a', luz: 0xb8ff9a },
    agricultura: { formato: 'estudio', nome: 'Roda de Milho', fundo: '#14200a', piso: '#4a3018', parede: '#2a3a14', bancada: '#f0b81a', tampo: '#3a5a1a', tapete: '#5a7a2a', luz: 0xfff0a0 },
    cnnada: { formato: 'estudio', nome: 'Nada a Declarar', fundo: '#100406', piso: '#1e1012', parede: '#1a0a0e', bancada: '#d8141c', tampo: '#1a0a0e', tapete: '#3a0e12', luz: 0xffb0b0 },
    velhapanela: { formato: 'estudio', nome: 'Panela de Pressão', fundo: '#160a02', piso: '#2e1a0c', parede: '#2a1608', bancada: '#ff8a1a', tampo: '#3a2414', tapete: '#5a2e10', luz: 0xffc890 },
    gravacao: { formato: 'auditorio', nome: 'Domingo Gravado', fundo: '#0e0a10', piso: '#1e1420', palco: '#2a2a32', sofa: '#c8202e', sofa2: '#8a1018', cortina: ['#5a0f16', '#7a1820'], cadeira: '#3a2a30', luz: 0xffa0a0, luzes: [0xff3a3a, 0xffffff, 0x3a8aff] },
    redepeixe: { formato: 'auditorio', nome: 'Pescaria da Bola', fundo: '#04121a', piso: '#0e2630', palco: '#1d6a7a', sofa: '#ff8c1a', sofa2: '#d8601a', cortina: ['#0f4a5a', '#1d8a9c'], cadeira: '#1a3a44', luz: 0xa0f0ff, luzes: [0x3ec8dc, 0xffc04a, 0xffffff, 0x7aff8a] },
    sobate: { formato: 'auditorio', nome: 'Show do Sobate', fundo: '#12081a', piso: '#3a1c4a', palco: '#5a2a7a', sofa: '#e8742a', sofa2: '#c85a1a', cortina: ['#7a1f3a', '#8a2a4a'], cadeira: '#7a2a3a', luz: 0xffd0f0, luzes: [0xff5a8a, 0xffd23a, 0x5ab4ff, 0x7aff8a] },
  };
  // a vinheta do programa (o nome, o logo e as faixas da emissora)
  function cvPrograma(Q, emi, w, h) {
    const E = EMI(emi);
    return canvas(w, h, (g) => {
      g.fillStyle = '#0b0d12'; g.fillRect(0, 0, w, h); g.fillStyle = E.cor; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8); g.fillStyle = E.cor2; g.fillRect(0, 8, w, 3); g.fillRect(0, h - 11, w, 3);
      g.drawImage(iconeEmi(emi, 1), 10, (h - 32) / 2, 32, 32); g.drawImage(iconeEmi(emi, 1), w - 42, (h - 32) / 2, 32, 32);
      g.font = 'bold ' + Math.round(h * 0.46) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#000'; g.fillStyle = '#ffffff';
      g.strokeText(Q.nome.toUpperCase(), w / 2, h / 2 + 1, w - 110); g.fillText(Q.nome.toUpperCase(), w / 2, h / 2 + 1, w - 110);
    });
  }
  const MONTA = {
    // ---- a entrada das delegações (antes do jogo): o corredor do ônibus até o portão, o gradil com a torcida atrás, a fachada do
    //   estádio com as janelas, as bandeiras e o nome, os refletores, a van da TV, os seguranças e os fotógrafos
    chegada(api, c, noite) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
      G.box(90, 0.1, 44, '#3c3f45', 0, -0.1, 2); G.box(90, 0.02, 0.14, '#e8c547', 0, 0.001, 5.4);
      for (let x = -40; x <= 40; x += 4) G.box(2, 0.02, 0.14, '#e8e8e2', x, 0.001, 9.5);   // a faixa tracejada da rua
      G.box(26, 0.03, 2.0, c1, -2, 0.002, 0.6); G.box(26, 0.035, 0.1, c2, -2, 0.002, -0.42); G.box(26, 0.035, 0.1, c2, -2, 0.002, 1.62);
      G.box(90, 0.14, 7, '#8d8a83', 0, 0, -5.2); G.box(90, 0.16, 0.25, '#b8b4aa', 0, 0, -1.7);   // a calçada e o meio-fio
      for (let x = -44; x <= 44; x += 1.5) G.box(0.04, 0.005, 7, '#7d7a73', x, 0.14, -5.2);
      const fz = -8.2;
      // a fachada: a parede, as colunas, as janelas em duas fileiras, a faixa nas cores do clube e a marquise
      G.box(64, 9, 0.6, '#a8a49b', 0, 0, fz - 0.3); G.box(64, 0.8, 0.06, c1, 0, 4.0, fz + 0.02); G.box(64, 0.12, 0.06, c2, 0, 4.85, fz + 0.02);
      G.box(64, 0.5, 0.9, '#8a867f', 0, 8.6, fz - 0.2);
      for (let x = -30; x <= 30; x += 6) if (Math.abs(x - 10) > 3) G.box(0.8, 9, 0.5, '#8a867f', x, 0, fz + 0.2);
      for (let x = -27; x <= 27; x += 6) {
        if (Math.abs(x - 10) < 4 || Math.abs(x + 3) < 3) continue;
        for (const [y, h] of [[1.3, 1.6], [5.2, 1.6]]) { G.box(3.6, h + 0.2, 0.08, '#e8e4da', x, y - 0.1, fz + 0.03); G.box(3.3, h, 0.1, noite ? '#f2d58a' : '#2e4258', x, y, fz + 0.04); G.box(0.1, h, 0.12, '#e8e4da', x, y, fz + 0.05); }
      }
      // a marquise da entrada (por cima do portão) e as catracas
      G.box(6, 0.25, 2.2, '#5c6066', 10, 3.6, fz + 1.0); G.box(6.1, 0.12, 0.08, c1, 10, 3.7, fz + 2.1);
      G.box(3.4, 3.2, 0.08, '#08090b', 10, 0, fz + 0.04); G.box(3.6, 0.2, 0.2, '#5c6066', 10, 3.2, fz + 0.1); for (const s of [-1, 1]) G.box(0.2, 3.2, 0.2, '#5c6066', 10 + s * 1.8, 0, fz + 0.1);
      // as arquibancadas por trás da fachada (o volume do estádio) e as torres de refletores
      for (let k = 0; k < 4; k++) G.box(64 - k * 2, 1.4, 3, k % 2 ? '#9a968e' : '#8e8a82', 0, 9 + k * 1.3, fz - 2.2 - k * 2.6);
      G.box(66, 0.4, 8, '#6a6e74', 0, 14.6, fz - 6);
      for (const x of [-30, 30]) { G.box(0.7, 22, 0.7, '#5c6066', x, 0, fz - 9); G.box(4.4, 2.4, 0.5, '#3a3f45', x, 21, fz - 8.8); }
      // os postes de luz na calçada (na frente da fachada, longe da câmera) e as lixeiras, as árvores e os cones
      for (const x of [-26, -16, 4, 18]) { D.poste(G, x, -6.6, 5.2); G.box(1.1, 0.12, 0.3, '#5c6066', x, 5.1, -6.35); }
      for (const x of [-26.5, -17.2, 15.5, 22]) D.planta(G, x, -7.2, 1.3);
      D.lixeira(G, -13.8, -2.2, '#2bb673'); D.lixeira(G, 9.8, -2.0, '#2a72d6');
      for (let x = -7; x <= 9; x += 4) D.cone(G, x, 3.3);
      // o gradil e a bilheteria
      const ferro = '#c3c8cf', zg = -2.2;
      G.box(22, 0.06, 0.06, ferro, -2, 1.02, zg); G.box(22, 0.05, 0.05, ferro, -2, 0.25, zg);
      for (let x = -13; x <= 9; x += 0.22) G.box(0.035, 1.0, 0.035, ferro, x, 0.04, zg);
      for (let x = -13; x <= 9; x += 2.2) G.box(0.5, 0.06, 0.3, '#9aa0a6', x, 0.0, zg);
      G.box(4.8, 2.8, 1.2, '#d8d4cc', -22, 0, fz + 0.9); for (const x of [-23.4, -20.6]) { G.box(1.0, 0.8, 0.06, '#2e4258', x, 1.1, fz + 1.52); G.box(1.2, 0.08, 0.3, '#8a867f', x, 1.0, fz + 1.6); }
      vanTV(grupo, G, -19, -4.4, c.repEmi || 'esferico', 1);
      grupo.add(G.malha(api.MAT));
      // as luzes que acendem: os postes, as janelas, os refletores (de noite) e as luminárias da marquise
      for (const x of [-26, -16, 4, 18]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.24), matLuz(noite ? 0xfff2c8 : 0xe8e6de)); l.position.set(x, 5.08, -6.3); grupo.add(l); }
      for (const x of [-30, 30]) { const l = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.0, 0.06), matLuz(noite ? 0xffffff : 0xd8dce2)); l.position.set(x, 21.2, fz - 8.5); grupo.add(l); }
      luzTeto(grupo, 10, 3.6, fz + 1.2, 4, 0.3);
      if (noite) { const pl = new THREE.PointLight(0xfff0d8, 0.9, 14, 1.6); pl.position.set(-4, 4, 1.5); grupo.add(pl); const p2 = new THREE.PointLight(0xfff0d8, 0.6, 16, 1.6); p2.position.set(8, 4, -3); grupo.add(p2); }
      placa(grupo, 3.6, null, cvTexto(api, api.T(TX.delegacao), 512, 64, '#16181c', '#f2f2ee', 30), 10, 3.95, fz + 2.13);
      placa(grupo, 12, null, cvTexto(api, nomeArena(c), 1024, 96, '#16181c', '#f2f2ee', 64), -3, 7.6, fz + 0.06, 0, true);
      placa(grupo, 3.2, null, cvTexto(api, api.T(TX.bilheteria), 384, 64, '#2a72d6', '#f4f4f0', 34), -22, 2.95, fz + 1.52);
      const emb = canvas(128, 128, (g) => emblemaEm(g, 8, 4, 112, 120, c));
      placa(grupo, 2.6, 2.6, emb, -3, 4.95, fz + 0.06, 0, true);
      // as bandeiras no alto da fachada e os estandartes entre as colunas
      for (let x = -27; x <= 27; x += 9) { const B = new api.Geo(); B.box(0.08, 2.4, 0.08, '#d8d8d2', x, 9.1, fz - 0.1); B.box(1.2, 0.7, 0.03, c1, x + 0.64, 10.6, fz - 0.1); B.box(1.2, 0.22, 0.036, c2, x + 0.64, 10.84, fz - 0.1); grupo.add(B.malha(api.MAT)); }
      const est = canvas(48, 128, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 48, 128); g.fillStyle = c2; g.fillRect(0, 0, 48, 10); g.fillRect(0, 118, 48, 10); g.fillRect(20, 10, 8, 108); emblemaEm(g, 6, 40, 36, 42, c); });
      for (const x of [-18, -6, 6, 18]) placa(grupo, 1.2, null, est, x, 5.2, fz + 0.16, 0, true);
      // as faixas da torcida penduradas no gradil
      const fx1 = cvFaixa(api.T(TX.vai).replace('{0}', c.clube.sigla || ''), c1, c2, 384, 64), fx2 = cvFaixa(String(c.clube.nome || '').toUpperCase(), c2, c1, 512, 64);
      placa(grupo, 3.4, null, fx1, -9.2, 0.62, zg + 0.07, 0, true); placa(grupo, 4.4, null, fx2, 3.9, 0.62, zg + 0.07, 0, true);
      let bus = null; try { bus = c.onibus && c.onibus(); if (bus) { bus.position.set(-15.5, 0, 2.4); grupo.add(bus); } } catch (e) { /* sem ônibus */ }
      return { grupo, bus, fundo: noite ? '#0b1322' : '#8ec5ea', luz: noite ? LUZ_NOITE : LUZ_DIA,
        P: { jIni: [-11.8, 4.0], jRota: [[-11.8, 4.6], [-9.0, 4.5], [-9.0, 0.6]], jPara: [-0.7, 0.6],   /* (8.0.7) desce pela porta (x -11,8; +z), sai do lado do ônibus, contorna a frente dele (até x -9,86) e só então vai para o tapete: antes nascia dentro do ônibus e atravessava a frente */ rep: [0.02, -0.12], porta: [[-0.7, 1.15], [10.6, 1.15], [10.6, -3.2], [10, -7.6]], publico: { z: [-2.75, -3.6], x: [-12, 8] },
          seg: [[5.2, -1.55, yawPara(-1, 0.5)], [-10.6, -1.4, yawPara(0.6, 1)]], foto: [[3.2, -1.65], [-4.4, -1.6]], extras: [[1.5, -1.5], [2.4, -1.35]] } };
    },
    // ---- a zona mista (depois do jogo): o túnel do gramado, o corredor com o painel atrás do jogador, o cordão da imprensa, os outros
    //   repórteres esperando, a TV com o placar, a porta do vestiário, as caixas de isotônico, as luzes do teto
    zonaMista(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
      G.box(22, 0.06, 12, '#2a2c30', 0, -0.06, 0); G.box(22, 0.012, 2.2, '#34363c', 0, 0, -2.4);
      for (let x = -10.5; x <= 10.5; x += 1.5) G.box(0.04, 0.014, 12, '#24262a', x, 0, 0);
      G.box(22, 4, 0.3, '#d8d4cc', 0, 0, -3.6); G.box(22, 0.9, 0.04, '#5c6066', 0, 0, -3.44); G.box(22, 0.16, 0.04, c1, 0, 0.9, -3.43);
      // a parede da esquerda com a boca do túnel (o gramado aceso lá no fundo)
      G.box(0.3, 4, 5.4, '#cfcac0', -11, 0, 3.3); G.box(0.3, 4, 0.75, '#cfcac0', -11, 0, -3.375); G.box(0.3, 1.0, 3.6, '#cfcac0', -11, 3.0, -1.2);
      G.box(6, 0.06, 3.6, '#2a2c30', -14, -0.06, -1.2); G.box(6, 0.3, 3.6, '#3a3c42', -14, 3.0, -1.2); for (const z of [-3.15, 0.75]) G.box(6, 3.0, 0.3, '#b8b4aa', -14, 0, z);
      G.box(0.3, 4, 12, '#cfcac0', 11, 0, 0); G.box(22, 4, 0.3, '#cfcac0', 0, 0, 6);
      G.box(22, 0.2, 12, '#e8e4dc', 0, 4, 0); for (const x of [-7.5, -2.5, 2.5, 7.5]) G.box(0.3, 0.3, 12, '#d8d4cc', x, 3.7, 0);
      // o cordão (os pedestais dourados e a fita do clube) e a fita amarela e preta no chão
      for (let x = -5; x <= 5; x += 2.5) { G.box(0.07, 1.0, 0.07, '#c9a227', x, 0, -0.95); G.box(0.3, 0.04, 0.3, '#2a2c30', x, 0, -0.95); }
      G.box(10.2, 0.05, 0.03, c1, 0, 0.92, -0.95);
      for (let x = -5; x < 5; x += 0.5) G.box(0.25, 0.01, 0.1, Math.round(x * 2) % 2 ? '#1c1c1f' : '#f2c230', x + 0.125, 0.001, -0.8);
      // a porta do vestiário, a saída dos ônibus, o extintor, o bebedouro, as caixas de isotônico, as plantas
      G.box(1.6, 2.6, 0.08, '#1c1c1f', -8.6, 0, -3.42); G.box(1.7, 0.1, 0.1, '#5c6066', -8.6, 2.6, -3.42); G.box(0.06, 0.3, 0.06, '#c9c9c9', -8.0, 1.1, -3.36);
      G.box(1.8, 2.6, 0.08, '#3a3f45', 8.9, 0, -3.42); G.box(0.8, 2.5, 0.02, '#4a5058', 8.5, 0.05, -3.37); G.box(0.8, 2.5, 0.02, '#4a5058', 9.3, 0.05, -3.37);
      D.extintor(G, -6.8, 0.95, -3.36); D.bebedouro(G, 10.55, -0.9); D.caixas(G, 10.3, -3.05); D.caixas(G, 10.3, -2.5, ['#e8742a', '#2a72d6']);
      D.planta(G, -10.3, 5.2); D.planta(G, 10.2, 1.2); D.lixeira(G, -10.3, -3.25, '#5c6066');
      D.tripe(G, 5.6, 0.7, [-0.8, -0.6]);
      grupo.add(G.malha(api.MAT));
      for (const x of [-6, -2, 2, 6]) for (const z of [-1.8, 1.5]) luzTeto(grupo, x, 4, z, 1.6, 0.5);
      { const T2 = new api.Geo(); for (const z of [-3.15, 0.75]) T2.box(0.42, 3.3, 0.36, c1, -10.86, 0, z); T2.box(0.42, 0.36, 4.26, c1, -10.86, 2.95, -1.2);   // a moldura da boca do túnel (cor do clube)
        for (let x = -16.5; x < -11; x += 1.5) T2.box(0.7, 0.012, 3.0, '#3a3c42', x, 0.002, -1.2); grupo.add(T2.malha(api.MAT)); }
      for (const x of [-15.5, -13]) luzTeto(grupo, x, 3.0, -1.2, 1.2, 0.4);
      { const p = placa(grupo, 1.8, null, cvTexto(api, api.T(TX.gramado), 256, 48, '#1f7a3a', '#f4f4f0', 26), -10.62, 3.45, -1.2, Math.PI / 2); p.renderOrder = 1; }
      const verde = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.0), matLuz(0x58c25a)); verde.rotation.y = Math.PI / 2; verde.position.set(-16.9, 1.5, -1.2); grupo.add(verde);
      const ceu = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.0), matLuz(0x0b1322)); ceu.rotation.y = Math.PI / 2; ceu.position.set(-16.88, 2.6, -1.2); grupo.add(ceu);
      const L1 = new THREE.PointLight(0xfff4e0, 0.7, 12, 1.4); L1.position.set(0, 3.4, 0.5); grupo.add(L1);
      const bdz = placa(grupo, 9.6, 2.8, cvBackdrop(c, 9.6, 2.8, false), 0, 1.97, -3.37, 0, true);
      placa(grupo, 1.6, null, cvTexto(api, api.T(TX.zonaMista), 256, 48, '#1c1c1f', '#f2f2ee', 26), -6.3, 3.35, -3.43);
      placa(grupo, 1.6, null, cvTexto(api, api.T(TX.vestiario), 256, 48, c1, '#f4f4f0', 26), -8.6, 2.95, -3.36);
      placa(grupo, 1.8, null, cvTexto(api, api.T(TX.saidaOnibus), 320, 48, '#1f7a3a', '#f4f4f0', 24), 8.9, 2.95, -3.36);
      placa(grupo, 1.4, null, cvTexto(api, api.T(TX.imprensa), 256, 48, '#1c1c1f', '#f2c230', 26), 3.4, 1.25, -0.93, 0, false);
      placa(grupo, 0.5, 0.5, cvRelogio(c.h + 2), 6.5, 3.05, -3.43);
      { const tv = placaLuz(grupo, 1.6, null, cvTV(c, c.repEmi || 'esferico'), 6.4, 2.35, -3.4); const B = new api.Geo(); B.box(1.7, 0.98, 0.06, '#111114', 6.4, 1.86, -3.44); grupo.add(B.malha(api.MAT)); tv.position.z = -3.4; }
      return { grupo, backdrop: bdz, fundo: '#16181c', luz: LUZ_DENTRO, P: { jIni: [-16.2, -1.2], jRota: [[-9.4, -1.6]], jPara: [-0.25, -1.45], rep: [0.45, -0.55], sai: [[-1.0, -1.9], [-8.6, -1.9], [-8.6, -3.2]],
        passa: { ini: [-8.4, -2.75], rota: [[-7.6, -2.85], [8.2, -2.85], [8.9, -3.3]], atraso: 0, vel: 1.45, some: true }, extras: [[2.6, -0.25], [3.5, -0.45]], foto: [[4.4, -0.3]], seg: [[-10.4, 3.4, yawPara(1, -0.6)]],
        assessora: [1.9, -2.2, yawPara(-1, 0.4)], camIni: { p: [-7.2, 1.85, 0.9], ate: -9.2 }, camX0: -10.2 } };
    },
    // ---- a sala de imprensa do clube (a coletiva): o tablado, a mesa com a toalha e os microfones de mesa, o painel de patrocinadores,
    //   a parede do fundo com a porta, os quadros, a estante de troféus, a bandeira, as plantas, a TV, as luzes do teto e os fotógrafos
    coletiva(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
      G.box(14, 0.06, 12.4, '#5a4632', 0, -0.06, 0.95); for (let z = -5; z <= 7; z += 0.7) G.box(14, 0.012, 0.03, '#4e3c2a', 0, 0, z);
      G.box(1.0, 0.014, 9.2, c1, 0, 0.002, 2.4); G.box(1.04, 0.012, 9.2, c2, 0, 0.001, 2.4);   // o tapete do corredor
      G.box(14, 3.8, 0.3, '#e4e0d6', 0, 0, -5.2); G.box(0.3, 3.8, 12.4, '#dcd8ce', -7, 0, 0.95); G.box(0.3, 3.8, 12.4, '#dcd8ce', 7, 0, 0.95); G.box(14, 3.8, 0.3, '#dcd8ce', 0, 0, 7.0);
      for (const [x, d] of [[-6.83, 12.4], [6.83, 12.4]]) { G.box(0.04, 0.9, d, '#5a4632', x, 0, 0.95); G.box(0.04, 0.12, d, c1, x, 0.9, 0.95); }
      G.box(14, 0.9, 0.04, '#5a4632', 0, 0, 6.83); G.box(14, 0.12, 0.04, c1, 0, 0.9, 6.83);
      G.box(14, 0.2, 12.4, '#efece4', 0, 3.8, 0.95);
      // a porta do fundo (dupla, com a placa de saída) e o relógio
      G.box(2.0, 2.4, 0.08, '#6a4a2a', 0, 0, 6.82); G.box(0.04, 2.3, 0.02, '#3a2818', 0, 0.05, 6.77); for (const s of [-1, 1]) G.box(0.06, 0.3, 0.06, '#c9c9c9', s * 0.2, 1.1, 6.74);
      // o tablado, a mesa com a toalha (o escudo na frente) e as cadeiras da mesa
      G.box(5.4, 0.25, 1.6, '#3a3a40', 0, 0, -3.6); G.box(5.42, 0.04, 0.04, c1, 0, 0.22, -2.8);
      G.box(4.6, 0.05, 0.95, c1, 0, 0.98, -3.15); G.box(4.6, 0.72, 0.04, c1, 0, 0.26, -2.68); G.box(4.62, 0.02, 0.97, '#f4f4f0', 0, 1.03, -3.15);
      for (const x of [-0.8, 0.8]) { G.box(0.5, 0.06, 0.5, '#2a2a30', x, 0.73, -3.75); G.box(0.5, 0.6, 0.06, '#2a2a30', x, 0.79, -4.0); }
      // as garrafas de água e os copos na mesa
      for (const x of [-1.25, 1.25]) { G.box(0.07, 0.22, 0.07, '#9ad0f0', x, 1.05, -3.3); G.box(0.05, 0.03, 0.05, '#2a72d6', x, 1.27, -3.3); G.box(0.07, 0.1, 0.07, '#e8f4fa', x + 0.14, 1.05, -3.22); }
      // as cadeiras dos repórteres
      for (let r = 0; r < 3; r++) for (const x of [-2.6, -0.9, 0.9, 2.6]) { const z = 0.2 + r * 1.35; G.box(0.48, 0.05, 0.48, '#3a5a8c', x, 0.45, z); G.box(0.48, 0.5, 0.05, '#3a5a8c', x, 0.5, z + 0.24); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) G.box(0.04, 0.45, 0.04, '#2a2a30', x + a, 0, z + b); }
      // os tripés com as câmeras, a estante de troféus, os quadros, a bandeira, as plantas, a TV, o bebedouro
      for (const x of [-1.5, 1.5]) D.tripe(G, x, 5.2, [0, -1]);
      G.box(0.5, 2.2, 2.4, '#4a3020', -6.6, 0, 1.6); for (const y of [0.5, 1.15, 1.8]) G.box(0.46, 0.04, 2.3, '#6a4a2a', -6.58, y, 1.6);
      const ouro = '#e8c040', prata = '#c9ced4';
      for (const [y, z, k, cor] of [[0.54, 0.8, 1, ouro], [0.54, 1.6, 1.3, ouro], [0.54, 2.4, 0.9, prata], [1.19, 1.0, 1.1, prata], [1.19, 2.1, 1.2, ouro], [1.84, 1.6, 1.4, ouro]]) {
        G.box(0.16 * k, 0.06, 0.16 * k, '#3a2818', -6.6, y, z); G.box(0.06 * k, 0.14 * k, 0.06 * k, cor, -6.6, y + 0.06, z); G.box(0.2 * k, 0.16 * k, 0.2 * k, cor, -6.6, y + 0.06 + 0.14 * k, z);
        G.box(0.04, 0.08 * k, 0.04, cor, -6.6, y + 0.12 + 0.18 * k, z - 0.13 * k); G.box(0.04, 0.08 * k, 0.04, cor, -6.6, y + 0.12 + 0.18 * k, z + 0.13 * k);
      }
      D.planta(G, -3.1, -4.6, 1.1); D.planta(G, 3.5, -4.6, 1.1); D.planta(G, -6.3, 6.3); D.planta(G, 6.3, 6.3); D.bebedouro(G, 6.55, 4.2);
      G.box(0.08, 3.0, 0.08, '#c9a227', 2.95, 0, -4.75); G.box(0.3, 0.1, 0.3, '#3a3a40', 2.95, 0, -4.75);   // o mastro da bandeira do clube
      for (const z of [-2.5, 3.0]) { G.box(0.06, 1.6, 2.4, '#e8e4da', 6.84, 1.2, z); G.box(0.08, 1.4, 2.2, '#9ec8e4', 6.8, 1.3, z); for (let y = 1.4; y < 2.7; y += 0.18) G.box(0.1, 0.06, 2.2, '#f4f4f0', 6.78, y, z); }   // as janelas com persiana
      grupo.add(G.malha(api.MAT));
      for (const x of [-4.2, 0, 4.2]) for (const z of [-2.6, 0.8, 4.2]) luzTeto(grupo, x, 3.8, z, 1.4, 0.6);
      { const v = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.9), new THREE.MeshBasicMaterial({ color: 0xcfe6f4, transparent: true, opacity: 0.22, depthWrite: false })); v.rotation.y = Math.PI / 2; v.position.set(-6.33, 1.15, 1.6); grupo.add(v); }
      const L1 = new THREE.PointLight(0xfff4e0, 0.8, 12, 1.3); L1.position.set(0, 3.3, -2); grupo.add(L1);
      placa(grupo, 7.2, 2.6, cvBackdrop(c, 7.2, 2.6, true), 0, 2.05, -5.03, 0, true);
      placa(grupo, 2.2, null, cvTexto(api, api.T(TX.salaImprensa), 384, 56, '#1c1c1f', '#f2f2ee', 28), 0, 3.55, -5.02);
      placa(grupo, 0.66, null, canvas(64, 64, (g) => emblemaEm(g, 4, 2, 56, 60, c)), 0, 0.62, -2.65, 0, false);   // o escudo na toalha
      placa(grupo, 1.0, null, cvTexto(api, api.T(TX.saida), 192, 48, '#1f7a3a', '#f4f4f0', 26), 0, 2.75, 6.83, Math.PI);
      placa(grupo, 0.5, 0.5, cvRelogio(c.h + 0.3), 3.2, 2.7, 6.83, Math.PI);
      const ft = cvFotoTime(c); for (const [z, k] of [[-2.6, 1.6], [4.4, 1.2]]) { const B = new api.Geo(); B.box(0.06, k * 0.72, k * 1.08, '#3a2818', -6.83, 1.55, z); grupo.add(B.malha(api.MAT)); placa(grupo, k, null, ft, -6.79, 1.55 + k * 0.36, z, Math.PI / 2); }
      { const B = new api.Geo(); B.box(0.08, 0.95, 1.65, '#111114', 6.82, 1.55, 0.3); grupo.add(B.malha(api.MAT)); placaLuz(grupo, 1.5, null, cvTV(c, c.repEmi || 'esportreva'), 6.77, 2.02, 0.3, -Math.PI / 2); }
      { const bd = canvas(32, 48, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 32, 48); g.fillStyle = c2; g.fillRect(0, 18, 32, 12); emblemaEm(g, 9, 12, 14, 22, c); }); const p = placa(grupo, 0.7, null, bd, 3.32, 2.4, -4.75); p.material.side = THREE.DoubleSide; }
      // os microfones de mesa: 3 na frente de cada um (no pedestal curto, apontados para a boca)
      const mics = [];
      [-0.8, 0.8].forEach((xs, si) => EMISSORAS.slice(si * 3, si * 3 + 3).forEach((e, i) => {
        const g = new THREE.Group(), base = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.12), mat(0x1c1c1f));
        base.position.y = 0.015; g.add(base);
        const m = microfone(e.id); m.scale.setScalar(0.8); m.position.set(0, 0.03, 0.03); const dx = (i - 1) * 0.15; m.rotation.set(-1.0, 0, dx * 1.4); g.add(m);   // quase deitado, a espuma para a boca de quem está sentado
        g.position.set(xs + dx, 1.05, -2.78); grupo.add(g); mics.push(g);
      }));
      return { grupo, fundo: '#16181c', luz: LUZ_DENTRO, P: { jog: [-0.8, -3.75], tec: [0.8, -3.75], assessora: [3.5, -2.6], filas: { z0: 0.2, dz: 1.35, x: [-2.6, -0.9, 0.9, 2.6] }, cin: [[-3.4, 4.6], [3.4, 4.6]],
        foto: [[-5.4, -1.6], [5.6, -3.5], [-5.6, 2.6]] } };
    },
    // ---- (7.6.21) O AEROPORTO (jogo fora, em outro estado): o saguão do desembarque, a porta de vidro que abre, o corredor de pedestais
    //   com a torcida e as faixas, a janela da pista com o avião fretado do clube, a esteira de malas girando, o painel de chegadas,
    //   as cadeiras de espera, o café, os passageiros passando
    aeroporto(api, c, noite) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
      G.box(32, 0.06, 18, '#c9ccd0', 0, -0.06, 1); for (let x = -16; x < 16; x += 2) for (let z = -8; z < 10; z += 2) if ((x + z) / 2 % 2 === 0) G.box(2, 0.008, 2, '#bcc0c4', x + 1, 0, z + 1);
      G.box(9.8, 0.06, 4, '#bcc0c4', -11.1, -0.06, -8);                                   // o corredor de trás da porta (a área restrita)
      // a parede do fundo: à esquerda a parede da porta do desembarque, à direita a janela da pista (do chão ao teto)
      G.box(5.4, 6, 0.3, '#e4e2dc', -13.3, 0, -6); G.box(1.4, 6, 0.3, '#e4e2dc', -6.7, 0, -6); G.box(3.2, 3.4, 0.3, '#e4e2dc', -9, 2.6, -6); G.box(10, 0.7, 0.05, c1, -11, 3.3, -5.84);
      G.box(9.8, 4, 0.3, '#d8d6d0', -11.1, 0, -10.15); G.box(0.3, 4, 4, '#d8d6d0', -6.2, 0, -8); G.box(0.3, 4, 4, '#d8d6d0', -16, 0, -8); G.box(9.8, 0.2, 4.3, '#eceae4', -11.1, 4, -8);
      G.box(22, 0.4, 0.4, '#9aa0a6', 5, 0, -6); G.box(22, 0.6, 0.4, '#9aa0a6', 5, 5.4, -6);
      for (let x = -6; x <= 16; x += 2.75) G.box(0.18, 5.0, 0.3, '#7d8894', x, 0.4, -6);
      // lá fora: o pátio, as faixas da pista, o avião e a ponte de embarque
      G.box(60, 0.05, 41, '#5e646a', 10, -0.3, -26.7); for (let x = -12; x <= 30; x += 5) G.box(2.6, 0.02, 0.25, '#f2f2ee', x, -0.25, -18);
      G.box(40, 0.02, 0.3, '#f2c230', 10, -0.25, -12.5);
      aviao(grupo, G, 6, 2.3, -15.5, c);
      G.box(2.4, 2.6, 7, '#b8bcc0', 15.5, 2.0, -10.55); G.box(0.4, 2.25, 0.4, '#7d8894', 15.5, -0.25, -12.2);
      G.box(3.4, 1.6, 2.0, '#f2c230', -2, -0.25, -11); for (const s of [-1, 1]) G.box(0.5, 0.5, 0.3, '#1c1c1f', -2 + s * 1.1, -0.25, -10);   // o carrinho de bagagem
      // a porta de vidro do desembarque (as folhas abrem quando ele passa) e o corredor de pedestais
      G.box(3.0, 0.3, 0.32, '#5c6066', -9, 2.6, -5.95); for (const s of [-1, 1]) G.box(0.25, 2.6, 0.32, '#5c6066', -9 + s * 1.62, 0, -5.95);
      for (const x of [-10.6, -7.4]) for (let z = -5.4; z <= -2.6; z += 1.4) { G.box(0.06, 1.0, 0.06, '#9aa0a6', x, 0, z); G.box(0.28, 0.04, 0.28, '#5c6066', x, 0, z); }
      for (const x of [-10.6, -7.4]) G.box(0.03, 0.06, 2.8, '#1c3f8a', x, 0.9, -4.0);
      // a esteira de malas (a borda, a lona e a placa do voo), o café, as cadeiras, as colunas, as plantas, as lixeiras
      G.box(8, 0.45, 1.6, '#9aa0a6', 7, 0, -3.4); G.box(7.8, 0.04, 1.2, '#2a2a30', 7, 0.45, -3.4); G.box(0.2, 2.2, 0.2, '#5c6066', 2.6, 0, -4.4); G.box(0.8, 0.5, 0.1, '#1c1c1f', 2.6, 2.2, -4.4);
      G.box(3.2, 1.1, 1.0, '#6a4a2a', -12.8, 0, 3.4); G.box(3.3, 0.06, 1.1, '#e8e4da', -12.8, 1.1, 3.4); G.box(3.4, 0.3, 1.3, '#c8352b', -12.8, 2.6, 3.2); for (const s of [-1, 1]) G.box(0.08, 1.5, 0.08, '#5c6066', -12.8 + s * 1.5, 1.1, 3.6);
      G.box(0.8, 0.3, 0.5, '#2a2a30', -13.6, 1.16, 3.3); G.box(0.2, 0.14, 0.2, '#f4f4f0', -12.4, 1.16, 3.3); G.box(0.2, 0.14, 0.2, '#f4f4f0', -12.0, 1.16, 3.3);
      D.banco(G, 6.2, 3.0, 8, true); D.banco(G, 6.2, 4.6, 8, true);
      for (const [x, z, cor] of [[-5.8, 1.0, '#2a72d6'], [4.6, 1.4, '#c8352b'], [-7.6, 3.2, '#3a3f45']]) {   // os carrinhos de mala, com as malas em cima
        G.box(1.0, 0.06, 0.6, '#9aa0a6', x, 0.3, z); G.box(0.06, 0.9, 0.6, '#9aa0a6', x - 0.5, 0.3, z); G.box(0.08, 0.08, 0.7, '#1c1c1f', x - 0.55, 1.15, z);
        for (const [a, b] of [[-0.4, -0.25], [-0.4, 0.25], [0.4, -0.25], [0.4, 0.25]]) G.box(0.1, 0.12, 0.06, '#1c1c1f', x + a, 0.0, z + b);
        G.box(0.8, 0.32, 0.5, cor, x + 0.05, 0.36, z); G.box(0.5, 0.22, 0.4, '#e8e4da', x + 0.1, 0.68, z);
      }
      for (let x = -14; x <= 14; x += 0.5) G.box(0.4, 0.008, 0.3, '#f2c230', x + 0.25, 0, 7.0);   // a faixa tátil da saída
      G.box(0.1, 1.3, 0.1, '#5c6066', -6, 4.7, 2); G.box(1.6, 0.5, 0.1, '#1c1c1f', -6, 4.2, 2);
      for (const [x, z] of [[-14.5, 6], [12.5, -0.6], [-14.5, -1]]) G.box(0.7, 6, 0.7, '#e4e2dc', x, 0, z);
      D.planta(G, -6.8, -5.4, 1.2); D.planta(G, -14.6, -5.2, 1.2); D.planta(G, 14.6, 2.2, 1.2); D.lixeira(G, -4.5, 3.3, '#5c6066'); D.lixeira(G, 12.5, 0.2, '#5c6066');
      G.box(32, 0.2, 18, '#eceae4', 0, 6, 1); for (let x = -14; x <= 14; x += 4) G.box(0.4, 0.5, 18, '#d8d6d0', x, 5.5, 1);
      grupo.add(G.malha(api.MAT));
      // o vidro da janela (um pouco azulado e transparente)
      const vidro = new THREE.Mesh(new THREE.PlaneGeometry(22, 5), new THREE.MeshBasicMaterial({ color: 0xbfe0f4, transparent: true, opacity: 0.18, depthWrite: false })); vidro.position.set(5, 2.9, -5.86); grupo.add(vidro);
      const folhas = [-1, 1].map((s) => { const f = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.55, 0.05), new THREE.MeshLambertMaterial({ color: 0xa8d0e8, transparent: true, opacity: 0.55 })); f.position.set(-9 + s * 0.75, 1.3, -5.9); f.userData.x0 = f.position.x; f.userData.s = s; grupo.add(f); return f; });
      for (let x = -12; x <= 12; x += 4) for (const z of [-3, 3]) luzTeto(grupo, x, 6, z, 2.4, 0.5);
      const L1 = new THREE.PointLight(0xfff4e0, 0.6, 16, 1.3); L1.position.set(0, 5, 0); grupo.add(L1);
      placa(grupo, 3.0, null, cvTexto(api, api.T(TX.desembarque), 384, 64, '#f2c230', '#1c1c1f', 36), -9, 3.25, -5.78);
      placa(grupo, 5.4, null, cvTexto(api, api.T(TX.bemVindo).replace('{0}', String((c.viagem && c.viagem.cidade) || '').toUpperCase()), 768, 80, '#1c3f8a', '#f4f4f0', 40), -11, 4.6, -5.82, 0, true);
      placa(grupo, 2.4, null, cvTexto(api, api.T(TX.cafe), 256, 64, '#c8352b', '#f4f4f0', 38), -12.8, 3.25, 3.86);
      placa(grupo, 1.5, null, cvTexto(api, 'TAXI', 256, 80, '#f2c230', '#1c1c1f', 52), -6, 4.45, 2.06);
      placaLuz(grupo, 4.2, null, cvPainelVoos(api, c), 3.2, 4.0, -4.6);
      { const B = new api.Geo(); B.box(4.4, 1.5, 0.12, '#1c1c1f', 3.2, 3.22, -4.68); B.box(0.08, 1.2, 0.08, '#5c6066', 2.0, 4.72, -4.68); B.box(0.08, 1.2, 0.08, '#5c6066', 4.4, 4.72, -4.68); grupo.add(B.malha(api.MAT)); }
      placa(grupo, 0.75, null, cvTexto(api, (c.viagem && c.viagem.voo) || 'FJ 2026', 160, 64, '#1c1c1f', '#f2c230', 30), 2.6, 2.45, -4.34);
      const fx1 = cvFaixa(api.T(TX.vai).replace('{0}', c.clube.sigla || ''), c1, c2, 384, 64); const pf = placa(grupo, 2.4, null, fx1, -11.85, 1.15, -3.8, Math.PI / 2, true); pf.material.side = THREE.DoubleSide;
      // as malas na esteira (andam em volta) e as malas paradas no chão
      const malas = []; const CORES = ['#1c1c1f', '#c8352b', '#2a72d6', '#3a3f45', '#e8742a', '#2a6a4a'];
      for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.26, 0.38), mat(new THREE.Color(CORES[i % 6]))); m.position.set(3.4 + i * 1.05, 0.62, -3.4); grupo.add(m); malas.push(m); }
      for (const [x, z, cor, h] of [[5.2, -2.2, '#1c1c1f', 0.62], [5.6, -2.15, '#c8352b', 0.48], [9.4, -2.25, '#2a72d6', 0.6], [-11.8, 2.2, '#3a3f45', 0.55]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.26), mat(new THREE.Color(cor))); m.position.set(x, h / 2, z); grupo.add(m); const a = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.04), mat(0x2a2a2a)); a.position.set(x, h + 0.15, z); grupo.add(a); }
      return { grupo, fundo: noite ? '#0b1322' : '#a8d0ee', luz: LUZ_DENTRO, folhas, malas,
        P: { jIni: [-9, -8.6], jRota: [[-9, -2.4]], jPara: [-0.6, -0.55], rep: [0.45, -0.3], porta: [[-0.6, 1.6], [9, 1.8]], extras: [[2.8, 0.4], [3.5, -0.6]],
          publico: { linhas: [[[-12.2, -5.0], [-12.2, -2.6]], [[-5.8, -5.0], [-5.8, -2.6]]], olha: [-9, -4] }, seg: [[-6.6, -5.5, yawPara(-0.5, 1)]], foto: [[-4.6, -3.2]],
          time: [[6.0, -1.9], [8.2, -1.85], [9.8, -1.95]], passa: { ini: [15, -2.0], rota: [[11.6, -1.6], [4.6, -1.4]], atraso: 1.5 }, passa2: { ini: [14, -5.1], rota: [[-4.4, -5.1]], atraso: 0.5, some: true },
          sentados: [[7.44, 3.0], [9.3, 3.0], [6.82, 4.6]] } };
    },
    // ---- a Série A: a entrada com o tapete vermelho, a zona mista de luxo, o estúdio, o programa de auditório e a coletiva do clube grande
    chegadaRica(api, c, noite) {
      const R = MONTA.chegada(api, c, noite), G = new api.Geo();
      G.box(26.2, 0.04, 2.3, '#8a1020', -2, 0.03, 0.6); for (let x = -8; x <= 4; x += 2) { G.box(0.07, 1.0, 0.07, '#d8b84a', x, 0, -0.4); G.box(0.07, 1.0, 0.07, '#d8b84a', x, 0, 1.6); }
      for (const z of [-0.4, 1.6]) G.box(12, 0.05, 0.05, '#8a1020', -2, 0.88, z);   // as cordas de veludo
      for (const x of [-9.5, 5.5]) { G.box(0.1, 2.2, 0.1, '#2a2a30', x, 0, -1.1); G.box(0.7, 0.7, 0.2, '#f4f4f0', x, 2.2, -1.1); }   // os refletores de foto
      G.box(6.2, 2.6, 0.12, '#1c1c1f', -2, 0.2, -1.72);
      R.grupo.add(G.malha(api.MAT)); placa(R.grupo, 6, 2.4, cvBackdrop(c, 6, 2.4, true), -2, 1.5, -1.64, 0, true);
      for (const x of [-9.5, 5.5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.04), matLuz(0xffffff)); l.position.set(x, 2.55, -0.99); R.grupo.add(l); }
      R.P.foto = R.P.foto.concat([[-6.5, -1.3], [4.6, -1.3]]); R.P.extras = [[1.4, -1.25], [2.3, -1.3]];
      R.P.jPara = [-0.5, -0.02]; R.P.rep = [0.25, -0.82];                // (a imprensa fica atrás da corda; o jogador para do lado de dentro, perto dela)
      return R;
    },
    zonaLuxo(api, c) {
      const R = MONTA.zonaMista(api, c), G = new api.Geo(); G.box(9.8, 2.9, 0.04, '#0a0c10', 0, 0.45, -3.42);
      G.box(21.6, 0.015, 11.6, '#3a2418', 0, 0.001, 0); G.box(9.9, 0.08, 0.08, '#d8b84a', 0, 3.33, -3.4); for (const x of [-4.92, 4.92]) G.box(0.08, 2.9, 0.08, '#d8b84a', x, 0.45, -3.4); G.box(0.06, 4, 11.6, '#4a3020', 10.7, 0, 0); G.box(0.06, 4, 5.2, '#4a3020', -10.8, 0, 3.2); G.box(0.06, 4, 0.4, '#4a3020', -10.8, 0, -3.2); G.box(0.06, 1.0, 3.6, '#4a3020', -10.8, 3.0, -1.2);   /* carpete, frisos dourados, madeira (sem tapar a boca do túnel) */
      R.grupo.add(G.malha(api.MAT)); if (R.backdrop) R.backdrop.visible = false; placa(R.grupo, 9.4, 2.7, cvBackdrop(c, 9.4, 2.7, true), 0, 1.92, -3.39, 0, true);
      const L2 = new api.Geo(); for (const x of [-5.6, 5.6]) L2.box(0.4, 0.04, 0.4, '#d8b84a', x, 0, -3.0); D.vaso(L2, -5.6, -3.0); D.vaso(L2, 5.6, -3.0);
      L2.box(2.4, 0.45, 0.9, '#5a2a1c', 8.0, 0, 2.4); L2.box(2.4, 0.5, 0.2, '#5a2a1c', 8.0, 0.45, 2.85); L2.box(1.0, 0.42, 0.6, '#d8b84a', 8.0, 0, 1.3); R.grupo.add(L2.malha(api.MAT));
      { const q = new THREE.PointLight(0xffd8a0, 0.6, 10, 1.4); q.position.set(-3, 3.2, -1.5); R.grupo.add(q); }
      const led = canvas(512, 32, (g) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, 512, 32); for (let i = 0; i < 8; i++) g.drawImage(iconeEmi(EMISSORAS[i].id, 1), 8 + i * 64, 0, 32, 32); });
      placaLuz(R.grupo, 9.6, null, led, 0, 3.55, -3.4);
      R.P.extras = [[2.0, -0.35], [2.9, -0.5], [3.8, -0.4]];
      return R;
    },
    // ---- (7.6.21) OS PROGRAMAS DE TV: um MOLDE só para o estúdio e outro para o auditório; as cores, o logo, o nome do programa e as
    //   luzes vêm da emissora (PROGRAMAS), então cada emissora parece um programa diferente. Para criar outro: uma linha em PROGRAMAS.
    estudio(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group(), emi = c.repEmi || 'espneu', E = EMI(emi), Q = PROGRAMAS[emi] || PROGRAMAS.espneu;
      G.box(16, 0.06, 12, Q.piso, 0, -0.06, 0); G.box(16, 4.5, 0.3, Q.parede, 0, 0, -4); G.box(0.3, 4.5, 12, Q.parede, 8, 0, 0);
      G.box(0.3, 4.5, 5.4, Q.parede, -8, 0, 3.3); G.box(0.3, 4.5, 2.8, Q.parede, -8, 0, -2.6); G.box(0.3, 1.7, 1.8, Q.parede, -8, 2.8, -0.3);   // a parede da esquerda com a porta do camarim
      G.box(3, 0.06, 1.8, Q.piso, -9.5, -0.06, -0.3); G.box(3, 2.8, 0.2, '#3a3a40', -9.5, 0, -1.3); G.box(3, 2.8, 0.2, '#3a3a40', -9.5, 0, 0.7); G.box(0.2, 2.8, 2.2, '#3a3a40', -11, 0, -0.3);
      for (const z of [-1.25, 0.65]) G.box(0.34, 2.9, 0.12, E.cor, -7.84, 0, z); G.box(0.34, 0.16, 2.0, E.cor, -7.84, 2.82, -0.3);   // a moldura da porta
      G.box(5, 0.9, 1.2, Q.bancada, 0, 0, -1.5); G.box(5.2, 0.06, 1.4, Q.tampo, 0, 0.9, -1.5); G.box(5.02, 0.1, 1.22, E.cor2, 0, 0.75, -1.5); G.box(7, 0.012, 3.4, Q.tapete, 0, 0, -1.6);
      for (const x of [-4.5, 4.5]) G.box(3, 2, 0.1, '#0a0c10', x, 1.2, -3.8);
      for (const x of [-6.5, -3.2, 3.2, 6.5]) { G.box(0.08, 3.4, 0.08, '#2a2a30', x, 0, 5.6); G.box(0.8, 0.6, 0.2, '#2a2a30', x, 3.4, 5.6); }   // os refletores (atrás das câmeras: não cruzam o quadro)
      for (const x of [-2.4, 2.4]) D.tripe(G, x, 4.4, [0, -1]);
      G.box(16, 0.3, 12, '#0a0c14', 0, 4.5, 0); for (let x = -7; x <= 7; x += 2) G.box(0.12, 0.12, 12, '#2a2a30', x, 4.3, 0);   // as treliças de luz
      for (const x of [-1.6, 1.6]) { G.box(0.6, 0.35, 0.3, '#1c1c1f', x, 0, 1.0); G.box(0.5, 0.26, 0.02, E.cor, x, 0.06, 0.84); }   // os monitores de retorno no chão
      for (let a = 0; a < 24; a++) G.box(0.2, 0.006, 0.2, E.cor, Math.cos(a / 24 * Math.PI * 2) * 2.4, 0, -0.4 + Math.sin(a / 24 * Math.PI * 2) * 1.2);
      D.planta(G, -6.8, -3.4, 1.2); D.planta(G, 6.8, -3.4, 1.2);
      grupo.add(G.malha(api.MAT));
      for (const x of [-6.5, -3.2, 3.2, 6.5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.04), matLuz(0xfff6e0)); l.position.set(x, 3.7, 5.48); grupo.add(l); }
      for (let x = -6; x <= 6; x += 3) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.3), matLuz(Q.luz)); l.position.set(x, 4.16, -2.6); grupo.add(l); }
      luzTeto(grupo, -9.5, 2.8, -0.3, 2.4, 0.5);
      const L1 = new THREE.PointLight(0xfff4e0, 0.9, 14, 1.3); L1.position.set(0, 3.6, 1.5); grupo.add(L1);
      const L2 = new THREE.PointLight(Q.luz, 0.5, 10, 1.5); L2.position.set(0, 3, -3); grupo.add(L2);
      for (const x of [-4.5, 4.5]) placaLuz(grupo, 2.8, null, crachaEmi(emi, 3), x, 2.2, -3.74);
      const led = canvas(384, 144, (g) => { g.fillStyle = '#1f6a2a'; g.fillRect(0, 0, 384, 144); for (let i = 0; i < 384; i += 32) { g.fillStyle = (i / 32) % 2 ? '#237a30' : '#1f6a2a'; g.fillRect(i, 0, 32, 144); }
        g.strokeStyle = '#e8f4e8'; g.lineWidth = 2; g.strokeRect(8, 8, 368, 128); g.beginPath(); g.moveTo(192, 8); g.lineTo(192, 136); g.stroke(); g.beginPath(); g.arc(192, 72, 22, 0, Math.PI * 2); g.stroke();
        g.strokeRect(8, 40, 44, 64); g.strokeRect(332, 40, 44, 64); emblemaEm(g, 120, 46, 40, 50, c); g.drawImage(iconeEmi(emi, 2), 224, 40);
        g.fillStyle = E.cor; g.fillRect(0, 0, 384, 6); g.fillRect(0, 138, 384, 6); });
      placaLuz(grupo, 5.2, null, led, 0, 2.6, -3.84);
      placaLuz(grupo, 4.4, null, cvPrograma(Q, emi, 512, 72), 0, 3.95, -3.84);
      const fita = canvas(512, 24, (g) => { g.fillStyle = E.cor; g.fillRect(0, 0, 512, 24); g.font = 'bold 15px monospace'; g.textBaseline = 'middle'; g.textAlign = 'center';
        g.fillStyle = '#ffffff'; g.fillText(((c.clube.sigla || '') + '  x  ' + (c.adv ? c.adv.nome || '' : '')).toUpperCase(), 256, 13, 500); });
      placa(grupo, 5.0, null, fita, 0, 0.5, -0.89);
      placa(grupo, 1.5, null, cvTexto(api, api.T(TX.camarim), 256, 56, E.cor, '#ffffff', 28), -7.8, 3.25, -0.3, Math.PI / 2);
      placaLuz(grupo, 1.1, null, cvTexto(api, api.T(TX.noAr), 192, 64, '#c8202e', '#ffffff', 36), 5.6, 3.6, -3.84);
      return { grupo, fundo: Q.fundo, luz: LUZ_DENTRO,
        P: { jIni: [-10.2, -0.3], jRota: [[-7.2, -0.4]], jPara: [-0.8, -0.6], rep: [0.4, -0.6], cinPos: [2.3, 0.6], camIni: { p: [-2.2, 2.1, 2.0], ate: -6.4 }, seg: [[6.4, 2.6, yawPara(-0.6, -1)]], bancada: [[-1.5, -2.2], [1.5, -2.2]] } };
    },
    auditorio(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group(), emi = c.repEmi || 'sobate', E = EMI(emi), Q = PROGRAMAS[emi] || PROGRAMAS.sobate, H = 0.45;
      G.box(18, 0.06, 14, Q.piso, 0, -0.06, 0);
      // o PALCO de verdade (0,45 m): a frente com a faixa da emissora, a escada da esquerda (por onde o convidado sobe) e o piso do palco
      G.box(10, H, 4, Q.palco, 0, 0, -3); G.box(10.04, 0.08, 0.04, E.cor2, 0, H - 0.08, -0.99); G.box(10.04, 0.12, 0.04, E.cor, 0, 0.12, -0.99);
      G.box(1.2, H / 2, 1.8, Q.palco, -5.6, 0, -3); G.box(0.6, H / 2, 1.8, Q.palco, -5.3, H / 2, -3);
      for (let x = -4.6; x <= 4.6; x += 0.8) G.box(0.3, 0.06, 0.04, '#ffe9a0', x, 0.24, -0.98);   // as luzinhas da frente do palco
      // o sofá e a poltrona do apresentador, em cima do palco
      G.box(2.4, 0.45, 0.8, Q.sofa, -1, H, -4.2); G.box(2.4, 0.7, 0.2, Q.sofa, -1, H + 0.45, -4.55); for (const s of [-1, 1]) G.box(0.25, 0.65, 0.8, Q.sofa2, -1 + s * 1.3, H, -4.2);
      G.box(0.9, 0.42, 0.8, Q.sofa2, 1.4, H, -4.2); G.box(0.9, 0.6, 0.2, Q.sofa2, 1.4, H + 0.42, -4.55); G.box(0.7, 0.35, 0.5, '#f4f4f0', 0.3, H, -3.7);
      // a cortina, as coxias (as abas dos lados, de onde se entra) e a banda
      G.box(18, 5, 0.3, '#1a0a12', 0, 0, -5.2); for (let x = -8; x <= 8; x += 1.0) G.box(0.5, 4.6, 0.08, x % 2 ? Q.cortina[0] : Q.cortina[1], x, H, -5.0);
      for (const s of [-1, 1]) { G.box(1.6, 4.6, 0.12, Q.cortina[1], s * 6.3, 0, -3.9); G.box(1.6, 4.6, 0.12, Q.cortina[0], s * 6.3, 0, -1.9); }
      G.box(1.0, 0.06, 1.6, Q.piso, -7.6, -0.06, -2.9);
      for (const [x, cor] of [[3.4, '#c8202e'], [4.2, '#f2c230'], [5.0, '#2a72d6']]) { G.box(0.5, 0.5, 0.5, cor, x, H, -4.2); G.box(0.06, 0.8, 0.06, '#c9ced4', x, H + 0.5, -4.2); }
      G.box(0.1, 1.5, 0.1, '#2a2a30', 3.0, H, -2.6); G.box(0.3, 0.2, 0.2, '#2a2a30', 3.0, H + 1.5, -2.6);
      // a plateia do fundo (de caixa, longe) e os lugares da frente (as pessoas sentam ali)
      const PELE = ['#f1c9a5', '#d9a57a', '#a8714a', '#6b4128'], ROUPA = ['#e84a5f', '#2a9df4', '#f2c230', '#3bb273', '#f2f2ee', '#9b59b6'];
      for (const lado of [-1, 1]) for (let r = 1; r < 3; r++) for (let z = -0.6; z <= 2.2; z += 0.7) { const x = lado * (5.4 + r * 0.9), k = Math.round((z + 0.6) / 0.7) + r * 5 + (lado > 0 ? 17 : 0), y = r * 0.3; G.box(0.5, 0.45 + y, 0.5, Q.cadeira, x, 0, z); G.box(0.3, 0.5, 0.42, ROUPA[k % 6], x, y + 0.45, z); G.box(0.3, 0.3, 0.3, PELE[(k * 7) % 4], x, y + 0.95, z); }
      for (const lado of [-1, 1]) for (let z = -0.6; z <= 2.2; z += 0.7) G.box(0.5, 0.45, 0.5, Q.cadeira, lado * 5.4, 0, z);
      grupo.add(G.malha(api.MAT));
      for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.04), matLuz(Q.luzes[i % Q.luzes.length])); l.position.set(-7 + i * 2, 4.4, -4.9); grupo.add(l); }
      const L1 = new THREE.PointLight(0xffe4f0, 0.9, 14, 1.3); L1.position.set(0, 3.6, -1); grupo.add(L1);
      const L2 = new THREE.PointLight(Q.luz, 0.6, 10, 1.5); L2.position.set(-1, 3, -3); grupo.add(L2);
      luzTeto(grupo, -7.6, 3.0, -2.9, 0.8, 1.2);
      placaLuz(grupo, 3.6, null, crachaEmi(emi, 3), 0, 2.55, -4.9);
      placaLuz(grupo, 4.6, null, cvPrograma(Q, emi, 512, 72), 0, 3.6, -4.9);
      placa(grupo, 2.0, null, cvTexto(api, api.T(TX.aplausos), 384, 64, '#c8202e', '#ffffff', 36), 0, 4.45, -4.88);
      return { grupo, fundo: Q.fundo, luz: LUZ_DENTRO, pisos: [{ x0: -5, x1: 5, z0: -5, z1: -1, y: H }, { x0: -5.6, x1: -5, z0: -3.9, z1: -2.1, y: H }, { x0: -6.2, x1: -5.6, z0: -3.9, z1: -2.1, y: H / 2 }],
        P: { jIni: [-8.0, -2.9], jRota: [[-5.6, -2.95]], jPara: [-1.4, -3.0], rep: [-0.2, -3.0], cinPos: [1.9, -1.6], yPalco: H, camIni: { p: [-2.2, 2.6, 0.6], ate: -1.5 },
          plateia: { x: [-5.4, 5.4], z: [-0.6, 0.1, 0.8, 1.5, 2.2] } } };
    },
    coletivaGrande(api, c) {                                            // a sala do clube grande: o praticável das câmeras no fundo e os painéis de LED nas laterais
      const R = MONTA.coletiva(api, c), G = new api.Geo(), c1 = (c.clube.uni || {}).camisa || '#c8352b';
      G.box(12, 0.4, 1.4, '#2a2a30', 0, 0, 5.6);
      for (const x of [-6.7, 6.7]) { G.box(0.12, 1.7, 4.3, '#0a0c10', x, 1.15, -2.6); G.box(0.14, 0.12, 4.3, c1, x, 2.85, -2.6); }
      R.grupo.add(G.malha(api.MAT));
      for (const x of [-6.62, 6.62]) placaLuz(R.grupo, 3.6, null, crachaEmi(x < 0 ? 'esferico' : 'espneu', 3), x, 2.0, -2.6, x < 0 ? Math.PI / 2 : -Math.PI / 2);
      R.P.cin = [[-3.4, 5.6], [3.4, 5.6], [-0.3, 6.0]]; R.P.cinY = 0.4; R.P.foto = R.P.foto.concat([[5.6, 2.6]]);
      return R;
    },
    // ---- (8.0.25) a sala da apresentação: a mesma sala (ou a do clube grande) vestida nas cores do clube: a parede do fundo pintada
    //   com as listras, o painel com o escudo estampado (e um escudo grande no meio), a faixa de boas-vindas, a camisa dele emoldurada
    //   num cavalete no tablado e as bandeiras do clube dos dois lados
    apresentacao(api, c) {
      const R = c.serie === 'A' ? MONTA.coletivaGrande(api, c) : MONTA.coletiva(api, c), G = new api.Geo(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra && u.listra !== c1 ? u.listra : '#f2f2ee';
      for (const sx of [-1, 1]) { G.box(3.3, 3.7, 0.04, c1, sx * 5.3, 0.05, -5.03); for (let k = 0; k < 4; k++) G.box(0.22, 3.7, 0.05, c2, sx * (4.0 + k * 0.85), 0.05, -5.02); }
      // o cavalete com a camisa emoldurada (no tablado, à esquerda da mesa)
      G.box(0.06, 1.5, 0.06, '#5a3a22', -2.35, 0.25, -3.45); for (const sx of [-1, 1]) G.box(0.05, 1.3, 0.05, '#5a3a22', -2.35 + sx * 0.32, 0.25, -3.2);
      G.box(0.82, 0.96, 0.05, '#c9a227', -2.35, 1.05, -3.17);
      // as bandeiras do clube nos mastros (dos dois lados do painel)
      for (const x of [-3.9, 3.9]) { G.box(0.07, 3.0, 0.07, '#c9a227', x, 0, -4.7); G.box(0.28, 0.1, 0.28, '#3a3a40', x, 0, -4.7); }
      R.grupo.add(G.malha(api.MAT));
      const cam = c.camisa || {}, cv = canvas(64, 76, (g) => {
        g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, 64, 76); g.fillStyle = c1; g.fillRect(16, 8, 32, 62); g.fillRect(6, 10, 12, 18); g.fillRect(46, 10, 12, 18);
        g.fillStyle = c2; g.fillRect(26, 8, 12, 3); g.fillRect(6, 24, 12, 4); g.fillRect(46, 24, 12, 4);
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(18, 16, 28, 10); g.fillRect(21, 31, 22, 28);
        g.fillStyle = '#f2f2ee'; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = String(cam.nome || c.nome || '').toUpperCase().slice(0, 12);
        g.font = 'bold ' + (n.length > 8 ? 6 : 8) + 'px monospace'; g.fillText(n, 32, 21, 26); g.font = 'bold 22px monospace'; g.fillText(String(cam.numero || 10), 32, 46, 24);
      });
      placa(R.grupo, 0.72, null, cv, -2.35, 1.05 + 0.43, -3.14, 0, false);
      const pano = canvas(32, 48, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 32, 48); g.fillStyle = c2; g.fillRect(0, 18, 32, 12); emblemaEm(g, 9, 12, 14, 22, c); });
      for (const x of [-3.9, 3.9]) { const p = placa(R.grupo, 0.7, null, pano, x + 0.37, 2.4, -4.7); p.material.side = THREE.DoubleSide; }
      // o painel da apresentação por cima do de patrocinadores: o escudo estampado, o escudo grande no meio e a faixa de boas-vindas
      const W = 7.2, H = 2.6, cvp = canvas(720, 260, (g) => {
        g.fillStyle = c1; g.fillRect(0, 0, 720, 260);
        g.globalAlpha = 0.28; for (let y = 0; y < 260; y += 52) for (let x = ((y / 52) % 2) * 36; x < 720; x += 72) emblemaEm(g, x + 8, y + 6, 40, 44, c); g.globalAlpha = 1;
        g.fillStyle = c2; g.fillRect(0, 0, 720, 8); g.fillRect(0, 252, 720, 8);
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(250, 24, 220, 212); emblemaEm(g, 268, 34, 184, 192, c);
        g.fillStyle = '#f2f2ee'; g.font = 'bold 30px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(c.clube.nome || '').toUpperCase(), 125, 130, 230); g.fillText(api.T(TX.apresentacao), 595, 130, 230);
      });
      placa(R.grupo, W, H, cvp, 0, 2.05, -5.0, 0, true);
      const bv = api.T(TX.bemVindoJ).split('|'), txt = (bv.length > 1 ? bv[c.fem ? 1 : 0] : bv[0]).replace('{0}', String(c.nome || '').toUpperCase());
      placa(R.grupo, 5.6, null, cvFaixa(txt, c1, c2, 640, 72), 0, 3.5, -4.99);
      R.P.pres = R.P.tec;
      return R;
    },
  };
  // o painel de chegadas (os voos, a cidade de origem, a hora e a situação; o voo do clube "desembarcando")
  function cvPainelVoos(api, c) {
    const T = api.T;
    return canvas(512, 168, (g) => {
      g.fillStyle = '#0b0f1a'; g.fillRect(0, 0, 512, 168); g.fillStyle = '#1c3f8a'; g.fillRect(0, 0, 512, 26);
      g.textBaseline = 'middle'; g.textAlign = 'left';
      const tx = (s, x, y, cor, px, max) => { g.font = 'bold ' + (px || 15) + 'px monospace'; g.fillStyle = cor; g.fillText(String(s).toUpperCase(), x, y, max || 200); };
      tx(T(TX.chegadas), 10, 14, '#f4f4f0', 17, 300);
      tx(T(TX.voo), 10, 38, '#9aa0a6', 12, 76); tx(T(TX.origem), 92, 38, '#9aa0a6', 12, 190); tx(T(TX.hora), 290, 38, '#9aa0a6', 12, 64); tx(T(TX.situacao), 362, 38, '#9aa0a6', 12, 146);
      const V = (c.viagem && c.viagem.voos) || [];
      V.slice(0, 5).forEach((v, i) => { const y = 60 + i * 22, cor = v.nosso ? '#f2c230' : '#f4f4f0';
        if (i % 2) { g.fillStyle = '#121828'; g.fillRect(0, y - 11, 512, 22); }
        tx(v.cod, 10, y, cor, 15, 78); tx(v.de, 92, y, cor, 15, 192); tx(v.h, 290, y, cor, 15, 66); tx(T(v.st), 362, y, v.st === TX.atrasado ? '#ff6a5a' : v.nosso ? '#7ad04a' : cor, 15, 146); });
    });
  }

  // ------------------------------------------------------------------ O MOTOR DA CENA
  function textos(api, c) {
    const T = api.T;
    // § separa a forma do repórter (masc§fem); | separa a do jogador (masc|fem)
    const fx = (k, v, rep) => {
      let s = T(k);
      if (s.indexOf('§') >= 0) { const q = s.split('§'); s = rep && rep.fem ? (q[1] || q[0]) : q[0]; }
      if (s.indexOf('|') >= 0) { const q = s.split('|'); s = c.fem ? (q[1] || q[0]) : q[0]; }
      const V = Object.assign({ 0: c.nome, 1: c.clube ? c.clube.nome : '', 2: c.adv ? c.adv.nome : '', 4: c.compNome || '', 7: c.tecnico ? c.tecnico.nome : '', 8: c.viagem ? c.viagem.cidade : '', 9: c.programa || '' }, v || {});
      return s.replace(/\{(\d)\}/g, (m, i) => { const x = V[i]; if (x == null) return m; if (typeof x === 'object' && x.k) return fx(x.k, {}, rep);
        if (typeof x === 'object' && x.pol) { const z = SIT_DE(x.pol.sit); return z && z.r[x.pol.i] ? fx(z.r[x.pol.i], x.pol.v || {}, rep).replace(/[.!…]+$/, '') : ''; } return String(x); });   // (a frase polêmica de antes, no idioma de agora)
    };
    return fx;
  }
  async function preparar(api, c, M) {
    const S = api.S(), J = S.jog, noite = c.h >= 18 || c.h < 6;
    const L = MONTA[M](api, c, noite);
    const R = { nome: 'imprensa_' + M, grupo: L.grupo, col: [], pisos: L.pisos || [], entrada: { x: 0, z: 2, yaw: 0 }, cam: { dist: 6, pitch: 0.4, yaw: 0 },
      fundo: L.fundo, lim: { x0: -40, x1: 40, z0: -30, z1: 30 }, semRelogio: true, semSaida: true, alvos: () => {}, luz: L.luz };
    api.entrarLugarExtra(R);
    const antes = { meus: S.meus.has(J.m), vis: J.m.raiz.visible, modo: S.modo, ctl: null };
    S.meus.add(J.m); J.m.raiz.visible = true; J.rota = null; J.sentado = false; J.gesto = null; J.poseFn = null;
    S.modo = 'cena'; try { api.aviso(''); } catch (e) { /* nada */ }
    try { const U = api.UI && api.UI(); if (U && U.ctl) { antes.ctl = U.ctl.hidden; U.ctl.hidden = true; } } catch (e) { /* nada */ }
    try { if (api.esconderHud) { api.esconderHud(true); antes.hud = true; } } catch (e) { /* nada */ }
    S.falantesExtra = S.falantesExtra || {};
    const X0 = { S, J, L, antes, atores: [], noite, flashes: [], vivo: true, extrasJ: [] };
    // (7.6.21) o que se mexe sozinho no lugar: os flashes dos fotógrafos, a porta de vidro do aeroporto e as malas na esteira
    const t0 = agora();
    const quadro = () => {
      if (!X0.vivo) return;
      const t = agora() - t0;
      for (const F of X0.flashes) { F.f.visible = t > F.prox && t < F.prox + 0.12; if (t > F.prox + 0.12) F.prox = t + 0.6 + Math.random() * 2.6; }
      if (L.folhas) { const d = Math.hypot(J.x - (-9), J.z - (-5.9)), alvo = d < 3.2 ? 1.45 : 0; for (const f of L.folhas) { const a = f.userData.a || 0, n = a + (alvo - a) * 0.12; f.userData.a = n; f.position.x = f.userData.x0 + f.userData.s * n; } }
      if (L.malas) L.malas.forEach((m, i) => { const p = ((t * 0.45 + i * 1.05) % 7.35); m.position.x = 3.4 + p; });
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
    return X0;
  }
  async function desmontar(api, X0) {
    const { S, J, antes } = X0;
    X0.vivo = false;
    try { api.Dialogo.esconder(); } catch (e) { /* nada */ }
    for (const k of ['rep', 'tec', 'ass', 'rep2', 'rep3', 'rep4', 'rep5']) try { delete S.falantesExtra[k]; } catch (e) { /* nada */ }
    J.poseFn = null; J.gesto = null; J.sentado = false;
    for (const o of X0.extrasJ) try { if (o.parent) o.parent.remove(o); } catch (e) { /* nada */ }   // a mochila de viagem do jogador
    for (const A of X0.atores) try { tirarMicrofone(A); } catch (e) { /* nada */ }
    try { if (X0.L.bus && X0.L.bus.userData && X0.L.bus.userData.descartar) X0.L.bus.userData.descartar(); } catch (e) { /* nada */ }
    S.camCena = null;
    await api.sairDoLugar(true);
    try { const U = api.UI && api.UI(); if (U && U.ctl && antes.ctl != null) U.ctl.hidden = antes.ctl; } catch (e) { /* nada */ }
    try { if (antes.hud && api.esconderHud) api.esconderHud(false); } catch (e) { /* nada */ }
    S.modo = antes.modo; if (!antes.meus) S.meus.delete(J.m); J.m.raiz.visible = antes.vis;
  }
  const camDe = (S) => (o) => { S.camCena = o; if (S.cam) S.cam.snap = true; };
  // o público: atrás do gradil (chegada) ou nos dois lados do corredor do desembarque (aeroporto). Uns acenam, uns batem palma, uns
  //   gravam com o celular, uns balançam a bandeira do clube; crianças na frente; dois seguram uma faixa
  function publico(api, X0, c) {
    const P = X0.L.P, u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee', cores = [c1, '#2a3f66', c2, c2];
    if (!P.publico) return;
    const lugares = [];
    if (P.publico.linhas) for (const [[x0, z0], [x1, z1]] of P.publico.linhas) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.78)); for (let i = 0; i <= n; i++) lugares.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, P.publico.olha]); }
    else for (const z of P.publico.z) for (let x = P.publico.x[0]; x <= P.publico.x[1]; x += 1.15) lugares.push([x, z, null]);
    let n = 0;
    for (const [x, z, olha] of lugares) {
      n++;
      if (!olha && n % 2 && z < -3) continue;
      const crianca = !olha && z > -3 && n % 7 === 3, fem = n % 3 === 1;
      const A = pessoa(api, 6100 + n * 17, fem, n % 4 === 3 ? ['#f2f2ee', '#23262d', c1, c1] : cores, n % 5 === 4 ? 0 : 4, null, crianca ? { cabecao: 1.5, escala: 0.68 } : null);
      A.x = x + (olha ? 0 : Math.sin(n * 5.1) * 0.15); A.z = z; A.yaw = A.yawAlvo = olha ? yawPara(olha[0] - x, olha[1] - z) : yawPara(0.1, 1);
      const k = n % 5;
      A.poseFn = k === 0 ? ((B, m) => { const f = agora() * 7 + B.ph; m.bracoD.rotation.set(-0.3 + Math.sin(f) * 0.3, 0, 2.7); cot(m.bracoD, 0, 0.3); })
        : k === 1 ? ((B, m) => { const f = agora() * 8 + B.ph, q = (Math.sin(f) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * q, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * q, 0, 1.2); cot(m.bracoE, -0.6, 0.6); cot(m.bracoD, 0.6, 0.6); })
          : k === 2 ? ((B, m) => { m.bracoD.rotation.set(0.1, 0, 2.2); cot(m.bracoD, 0.35, 0.9); })
            : k === 3 && !crianca ? ((B, m) => { const f = agora() * 3 + B.ph; m.bracoD.rotation.set(-0.15 + Math.sin(f) * 0.35, 0, 2.85); cot(m.bracoD, 0, 0.12); })
              : ((B, m) => { const f = agora() * 5 + B.ph; m.bracoE.rotation.set(-0.2, 0, 2.6 + Math.sin(f) * 0.15); m.bracoD.rotation.set(0.2, 0, 2.6 - Math.sin(f) * 0.15); cot(m.bracoE, 0, 0.2); cot(m.bracoD, 0, 0.2); });
      if (k === 3 && !crianca) bandeiraNaMao(A, n % 2 ? c1 : c2, n % 2 ? c2 : c1);
      if (olha && P.publico.faixa !== false && x < -11.5 && z > -4.6 && z < -3.0) A.poseFn = poseSeguraFaixa;
      X0.atores.push(A);
    }
  }
  function poseSeguraFaixa(A, m) { m.bracoE.rotation.set(-0.2, 0, 1.2); m.bracoD.rotation.set(0.2, 0, 1.2); cot(m.bracoE, -0.2, 0.3); cot(m.bracoD, 0.2, 0.3); }
  // a gente que dá vida ao lugar: seguranças, fotógrafos, os outros repórteres esperando a vez, a assessora, o time na esteira,
  //   os passageiros sentados e os que passam andando
  function figurantes(api, X0, c, cfg, rep, J) {
    const P = X0.L.P, u = c.clube.uni || {};
    (P.seg || []).forEach(([x, z, yaw], i) => criarSeguranca(api, X0, 7600 + i * 13, x, z, yaw));
    (P.foto || []).forEach(([x, z], i) => criarFotografo(api, X0, 7700 + i * 29, x, z, P.jPara || P.jog || [0, 0]));
    if (P.assessora && P.jPara) { const [x, z, yaw] = P.assessora; const A = pessoa(api, 7377, true, ['#1c1c1f', '#23262d', '#f2f2ee', '#1c1c1f'], 0); A.x = x; A.z = z; A.yaw = A.yawAlvo = yaw; A.poseFn = poseCelular; X0.atores.push(A); }
    if (P.extras && (cfg.reps > 1 || Math.random() < 0.7)) {             // os outros repórteres esperando a vez (com o microfone já apontado)
      const outros = REPORTERES.filter((r) => r !== rep && r.emi !== rep.emi).sort(() => Math.random() - 0.5);
      P.extras.slice(0, cfg.reps > 1 ? P.extras.length : 1).forEach(([x, z], i) => {
        const r = outros[i]; if (!r) return; const A = criarReporter(api, r); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(P.jPara[0] - x, P.jPara[1] - z);
        darMicrofone(A, r.emi, J); A.poseFn = poseMicEspera; X0.atores.push(A);
      });
    }
    if (P.time) P.time.forEach(([x, z], i) => { const A = pessoa(api, 7900 + i * 41, false, [u.camisa || '#c8352b', u.camisa || '#c8352b', u.listra || '#f2f2ee', '#23262d'], 1); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0.2, -1); A.poseFn = i === 1 ? poseCelular : null; X0.atores.push(A); });
    if (P.sentados) P.sentados.forEach(([x, z], i) => { const A = pessoa(api, 8000 + i * 23, i % 2 === 0, null, 4); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0, 1); A.sentado = true; A.assento = 0.47; A.poseFn = i === 0 ? poseCelular : null; X0.atores.push(A); });
    const ke = Math.max(0, EMISSORAS.findIndex((e) => e.id === c.repEmi));
    if (P.bancada) P.bancada.forEach(([x, z], i) => { const r = REPORTERES.filter((q) => q.emi !== c.repEmi)[(ke * 2 + i * 4) % (REPORTERES.length - 1)], A = criarReporter(api, r); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0, 1); A.sentado = true; A.assento = 0.5; A.poseFn = poseMesa; X0.atores.push(A); });   // os comentaristas na bancada
    if (P.plateia) { let k = 0; for (const x of P.plateia.x) for (const z of P.plateia.z) { const A = pessoa(api, 8100 + ke * 211 + (k++) * 19, k % 2 === 0, null, 4); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(-x, -3 - z); A.sentado = true; A.assento = 0.45; A.poseFn = k % 3 ? null : ((B, m) => { const f = agora() * 8 + B.ph, q = (Math.sin(f) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * q, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * q, 0, 1.2); cot(m.bracoE, -0.6, 0.6); cot(m.bracoD, 0.6, 0.6); }); X0.atores.push(A); } }
  }
  // os que passam andando (o companheiro indo para o vestiário, o passageiro): saem depois de um tempo, somem no fim se pedir
  function passantes(api, X0, c) {
    const P = X0.L.P, u = c.clube.uni || {};
    [P.passa, P.passa2].forEach((Q, qi) => {
      if (!Q) return;
      const n = qi === 0 && !X0.L.malas ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const time = qi === 0 && !X0.L.malas, B = pessoa(api, 6600 + qi * 97 + i * 31, !time && i % 2 === 1, time ? [u.camisa || '#c8352b', '#23262d', u.listra || '#f2f2ee', u.camisa || '#c8352b'] : null, time ? 1 : 4);
        B.x = Q.ini[0]; B.z = Q.ini[1]; B.vel = Q.vel || 1.1; B.tipo = 'cena'; B.yaw = B.yawAlvo = yawPara(Q.rota[0][0] - Q.ini[0], Q.rota[0][1] - Q.ini[1]); X0.atores.push(B);
        const ver = (v) => { B.m.raiz.visible = v; if (B.blob) B.blob.visible = v; };
        ver(false);
        setTimeout(() => { if (!X0.vivo) return; ver(true); api.andar(B, Q.rota, Q.vel || 1.1).then(() => { if (Q.some && X0.vivo) ver(false); }).catch(() => {}); }, ((Q.atraso || 0) + i * 1.6) * 1000);
      }
    });
  }
  // a mochila de viagem do jogador (no aeroporto): presa nas costas, sai junto com a cena
  function mochila(X0, J) {
    const g = new THREE.Group(), u = X0.cor || '#2a3f66';   // (na cor do clube)
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.34), mat(new THREE.Color(u))); g.add(corpo);
    const bolso = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.26), mat(0x1c1c1f)); bolso.position.set(-0.1, -0.08, 0); g.add(bolso);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), mat(0x1c1c1f)); a.position.set(0.16, 0.12, s * 0.12); g.add(a); }
    g.position.set(-0.24, 1.18, 0); J.m.raiz.add(g); X0.extrasJ.push(g);
  }
  // ---- UMA ENTREVISTA (chegada, zona mista, aeroporto e os da Série A): o jogador vem andando, o repórter chama, 1 ou 2 perguntas
  async function entrevista(api, c, cfg) {
    const [rep] = escolherReps(c, cfg, 1); c.repEmi = rep.emi;
    if (cfg.id === 'aeroporto') c.noAeroporto = true;
    if (cfg.monta === 'estudio' || cfg.monta === 'auditorio') { c.naTV = cfg.monta; c.programa = (PROGRAMAS[rep.emi] || {}).nome || EMI(rep.emi).nome; }
    const fx = textos(api, c), M = cfg.monta, X0 = await preparar(api, c, M), { S, J, L } = X0, P = L.P, cam = camDe(S);
    const perguntas = escolherPerguntas(c, rep), out = { cenario: cfg.id, rep: rep.id, emi: rep.emi, respostas: [] };
    try {
      publico(api, X0, c);
      const A = criarReporter(api, rep); A.x = P.rep[0]; A.z = P.rep[1]; A.yaw = A.yawAlvo = yawPara(P.jPara[0] - P.rep[0], P.jPara[1] - P.rep[1]); darMicrofone(A, rep.emi, J); A.poseFn = poseMicFala; X0.atores.push(A);
      const C = criarCinegrafista(api, rep, rep.sem + 7);
      { const ex = P.jPara[0] - P.rep[0], ez = P.jPara[1] - P.rep[1], en = Math.hypot(ex, ez) || 1, qx = -ez / en, qz = ex / en, sg = qz >= 0 ? 1 : -1;
        C.x = P.rep[0] - qx * sg * 0.5 - ex / en * 1.05; C.z = P.rep[1] - qz * sg * 0.5 - ez / en * 1.05;   // (7.6.21) AO LADO do repórter (1 m mais longe do jogador): nunca colado nas costas dele
        if (P.cinPos) { C.x = P.cinPos[0]; C.z = P.cinPos[1]; } }
      C.yaw = C.yawAlvo = yawPara(P.jPara[0] - C.x, P.jPara[1] - C.z); X0.atores.push(C);
      figurantes(api, X0, c, cfg, rep, J);
      S.falantesExtra.rep = { A, nome: rep.nome + ' · ' + EMI(rep.emi).nome, voz: rep.voz };
      if (X0.noite) { const lz = new THREE.PointLight(0xfff6e8, 1.1, 7, 1.4); lz.position.set(C.x, 2.0, C.z); L.grupo.add(lz); }   // a luz da câmera (de noite)
      if (M === 'aeroporto') { X0.cor = (c.clube.uni || {}).camisa; mochila(X0, J); }
      passantes(api, X0, c);
      // 1. o jogador chega andando
      const ini = P.jIni, rota = (P.jRota || []).concat([P.jPara]);
      J.x = ini[0]; J.z = ini[1]; J.y = 0; J.yaw = J.yawAlvo = yawPara(rota[0][0] - ini[0], rota[0][1] - ini[1]);
      const dx = P.jPara[0] - P.rep[0], dz = P.jPara[1] - P.rep[1], mx = (P.jPara[0] + P.rep[0]) / 2, mz = (P.jPara[1] + P.rep[1]) / 2, nn = Math.hypot(dx, dz) || 1;
      const ux = dx / nn, uz = dz / nn, px = -uz, pz = ux;                      // u: do repórter para o jogador · p: o lado da câmera
      const lado = pz >= 0 ? 1 : -1;                                             // a câmera fica do lado aberto (+z: os gradis e as paredes ficam sempre em −z)
      const yb = P.yPalco || 0;                                                   // (no palco do auditório, tudo sobe junto)
      const camL = { px: mx + px * lado * 5.4, py: 2.2 + yb, pz: mz + pz * lado * 5.4, tx: mx, ty: 1.0 + yb, tz: mz };
      const segue = () => (P.camIni && J.x < P.camIni.ate ? { px: P.camIni.p[0], py: P.camIni.p[1], pz: P.camIni.p[2], tx: J.x, ty: 1.1 + (J.y || 0), tz: J.z }   // (de dentro da sala: ele saindo do túnel)
        : { px: Math.max(P.camX0 == null ? -99 : P.camX0, J.x + px * lado * 5 + 1.2), py: 2.2, pz: Math.max(J.z + pz * lado * 5, J.z + 3.2), tx: J.x + 0.6, ty: 1.1, tz: J.z });   // (camX0: não sai da sala)
      cam(segue());
      await api.preto(false, 650);
      const anda = api.andar(J, rota, 1.35);
      cam(() => segue());   // (8.0.13) a câmera segue a cada quadro do jogo (antes: a cada 40 ms por um temporizador, e no celular ela andava aos trancos)
      const t0 = agora(); while (agora() - t0 < 12 && Math.hypot(J.x - P.jPara[0], J.z - P.jPara[1]) > 0.08) await api.esperar(40);
      await anda.catch(() => {});
      cam(camL);
      await api.fala('rep', fx(c.naTV ? [TX.abreTV1, TX.abreTV2, TX.abreTV3, TX.abreTV4][Math.floor(Math.random() * 4)] : M === 'aeroporto' ? TX.chamaAero : TX.chama, {}, rep));
      J.yawAlvo = yawPara(-dx, -dz); A.poseFn = poseMic;
      // os planos: dois-planos a 2,5 m, do lado aberto (a cabeça de quem está de costas não tapa o quadro)
      const camRep = { px: mx + ux * 0.7 + px * lado * 2.6, py: 1.62 + yb, pz: mz + uz * 0.7 + pz * lado * 2.6, tx: mx - ux * 0.4, ty: 1.42 + yb, tz: mz - uz * 0.4 };   // os dois no quadro, a favor de quem pergunta
      const camJ = { px: mx - ux * 0.7 + px * lado * 2.6, py: 1.62 + yb, pz: mz - uz * 0.7 + pz * lado * 2.6, tx: mx + ux * 0.4, ty: 1.42 + yb, tz: mz + uz * 0.4 };       // a favor de quem responde (o repórter fica de lado)
      await api.esperar(350);
      cam(camRep); A.poseFn = poseMicFala;
      const sit0 = perguntas[0] && SIT_DE(perguntas[0].id);
      if (!c.naTV && !(sit0 && sit0.rea)) await api.fala('rep', fx(ABRE[rep.estilo][Math.floor(Math.random() * 2)], {}, rep));   // (8.0.45) pergunta de escândalo (sit.rea) vai direto ao assunto: a abertura do jeito do repórter ("os números não mentem") não combina
      for (const q of perguntas) {
        const sit = SIT_DE(q.id); if (!sit) continue;
        cam(camRep); A.poseFn = poseMicFala;
        const pergunta = fx(sit.q, q.v, rep);
        await api.fala('rep', pergunta);
        A.poseFn = poseMic; cam(camJ);
        const ordem = [0, 1, 2, 3].sort(() => Math.random() - 0.5), ops = ordem.map((i) => fx(sit.r[i], q.v, rep));
        const k = await api.Escolha.mostrar(pergunta, ops), est = ordem[k];
        api.Dialogo.esconder();
        await api.fala('jog', ops[k]);
        out.respostas.push({ sit: q.id, estilo: ESTILOS[est], i: est, txt: ops[k], v: q.v });
        const ultima = q === perguntas[perguntas.length - 1], pol = est >= 2;
        if (sit.rea && sit.rea[est]) { cam(camRep); A.poseFn = poseMicFala; await api.fala('rep', fx(sit.rea[est], q.v, rep)); }   // (8.0.45, pedido do Herick) a situação tem a reação dela para cada resposta: o repórter responde ao que foi dito
        else if (pol || ultima) {                                               // no meio: só reage à polêmica (sem se despedir); no fim: a reação do estilo, que fecha
          cam(camRep); A.poseFn = poseMicFala;
          await api.fala('rep', ultima ? fx(REAGE[rep.estilo][pol ? 1 : 0], {}, rep) : fx(MEIO[rep.estilo], {}, rep));
        }
      }
      if (c.naTV) { cam(camRep); A.poseFn = poseMicFala; await api.fala('rep', fx(Math.random() < 0.5 ? TX.fechaTV1 : TX.fechaTV2, {}, rep)); }
      api.Dialogo.esconder();
      // 3. o jogador segue (para o portão, para o vestiário, para a saída do aeroporto); a câmera aberta
      A.poseFn = poseMicEspera; A.micAlvo = J; cam(camL);
      const fim = P.porta || P.sai; if (fim) { api.andar(J, fim, 1.4).catch(() => {}); await api.esperar(1700); }
      await api.preto(true, 600);
    } finally { await desmontar(api, X0); }
    return out;
  }
  // ---- A COLETIVA: 3 a 5 perguntas de emissoras diferentes; o técnico responde uma
  let _flash = null;
  const texFlash = () => _flash || (_flash = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,250,230,0.85)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })());
  async function coletiva(api, c, cfg) {
    const fx = textos(api, c), X0 = await preparar(api, c, cfg.monta), { S, J, L } = X0, P = L.P, cam = camDe(S), out = { cenario: cfg.id, reps: [], respostas: [] };
    const sits = situacoes(c).slice(0, 4), n = Math.max(3, Math.min(5, sits.length + 1)), reps = escolherReps(c, cfg, n);
    try {
      // a mesa: o jogador e o técnico sentados; a assessora em pé ao lado
      J.x = P.jog[0]; J.z = P.jog[1]; J.y = 0; J.yaw = J.yawAlvo = yawPara(0, 1); J.sentado = true; J.assento = 0.75; J.poseFn = poseMesa;   // (o cidade.js zera J.y sentado: o tablado vai no assento)
      const apr = cfg.gatilho === 'apresentacao', tc = apr ? (c.presidente || { nome: 'Presidente', fem: false }) : (c.tecnico || { nome: 'Técnico', fem: false }), u = c.clube.uni || {};   // (8.0.25) na apresentação, o presidente de terno no lugar do técnico
      const TEC_A = pessoa(api, apr ? 7319 : 7311, !!tc.fem, apr ? ['#1c1c26', '#1c1c26', '#f4f4f0', '#1c1c26'] : [u.camisa || '#c8352b', '#23262d', u.listra || '#f2f2ee', u.camisa || '#c8352b'], 1, tc.ap);
      TEC_A.x = P.tec[0]; TEC_A.z = P.tec[1]; TEC_A.y = 0.25; TEC_A.yaw = TEC_A.yawAlvo = yawPara(0, 1); TEC_A.sentado = true; TEC_A.assento = 0.5; TEC_A.poseFn = poseMesa; X0.atores.push(TEC_A);
      const AS = pessoa(api, 7377, true, ['#1c1c1f', '#23262d', '#f2f2ee', '#1c1c1f'], 0); AS.x = P.assessora[0]; AS.z = P.assessora[1]; AS.y = 0; AS.yaw = AS.yawAlvo = yawPara(-1, 0.4); X0.atores.push(AS);
      S.falantesExtra.tec = { A: TEC_A, nome: tc.nome + ' · ' + api.T(apr ? TX.presidente : TX.tecnico), voz: tc.fem ? 0 : 3 };
      S.falantesExtra.ass = { A: AS, nome: api.T(TX.assessora), voz: 0 };
      // os repórteres sentados nas fileiras (os que perguntam + figurantes de outras emissoras)
      const lugares = []; for (let r = 0; r < 3; r++) for (const x of P.filas.x) lugares.push([x, P.filas.z0 + r * P.filas.dz]);
      const quem = reps.concat(REPORTERES.filter((r) => !reps.includes(r))).slice(0, 8);
      const RA = {};
      const ORDEM = [0, 1, 2, 3, 5, 6, 9, 10, 4, 7, 8, 11];                         // quem pergunta senta na 1ª fileira (a 5ª pergunta, na 2ª)
      quem.forEach((rep, i) => { const [x, z] = lugares[ORDEM[i % ORDEM.length]]; const A = criarReporter(api, rep); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0, -1); A.sentado = true; A.assento = 0.5; A.poseFn = poseBloco; X0.atores.push(A); RA[rep.id] = A; });
      for (const [k, [x, z]] of P.cin.entries()) { const r = REPORTERES[(k * 3 + 2) % REPORTERES.length], C = criarCinegrafista(api, r, 7400 + k); C.x = x; C.z = z; C.y = P.cinY || 0; C.yaw = C.yawAlvo = yawPara(-x * 0.15, -1); X0.atores.push(C); }
      // os fotógrafos dos lados (com o flash na câmera) e o segurança da porta
      (P.foto || []).forEach(([x, z], i) => criarFotografo(api, X0, 7700 + i * 29, x, z, [0, -3.6]));
      criarSeguranca(api, X0, 7650, 5.3, 5.5, yawPara(-0.3, -1));
      const camSala = { px: 0.3, py: 3.3, pz: 6.3, tx: 0, ty: 1.0, tz: -2.6 };   // do fundo, por cima dos cinegrafistas
      const camPlateia = { px: 0, py: 3.2, pz: -3.1, tx: 0, ty: 1.05, tz: 2.2 };
      const camJ = { px: P.jog[0] + 0.25, py: 1.66, pz: P.jog[1] + 2.5, tx: P.jog[0], ty: 1.42, tz: P.jog[1] };
      const camT = { px: P.tec[0] - 0.25, py: 1.66, pz: P.tec[1] + 2.5, tx: P.tec[0], ty: 1.42, tz: P.tec[1] };
      cam(camSala); await api.preto(false, 650); await api.esperar(500);
      cam({ px: P.assessora[0] - 1.6, py: 1.75, pz: P.assessora[1] + 2.4, tx: P.assessora[0], ty: 1.55, tz: P.assessora[1] });
      await api.fala('ass', fx(TX.abre));
      if (apr) { cam(camT); await api.fala('tec', fx(PRES.abre)); }   // (8.0.25) o presidente dá as boas-vindas
      let iTec = sits.length >= 3 ? 2 : sits.length;                                   // a pergunta do técnico (no meio)
      const fila = sits.slice(0, n - 1); fila.splice(Math.min(iTec, fila.length), 0, { id: '__tec' });
      for (let qi = 0; qi < fila.length && qi < reps.length; qi++) {
        const q = fila[qi], rep = reps[qi], A = RA[rep.id]; if (!A) continue;
        S.falantesExtra.rep = { A, nome: rep.nome + ' · ' + EMI(rep.emi).nome, voz: rep.voz };
        const outros = Object.values(RA).filter((B) => B !== A && B.sentado).sort(() => Math.random() - 0.5).slice(0, 1 + (qi % 2));
        A.poseFn = poseMaoLevantada; for (const B of outros) B.poseFn = poseMaoLevantada;   // as mãos levantadas (a assessora escolhe)
        cam(camPlateia); await api.esperar(300);
        await api.fala('ass', fx(qi ? TX.proxima : TX.primeira)); api.Dialogo.esconder();
        for (const B of outros) B.poseFn = poseBloco;
        A.z0 = A.z; A.sentado = false; A.z -= 0.4; await api.esperar(350);   // de pé, um passo à frente da cadeira
        // (7.6.21) quem pergunta recebe o microfone da emissora e aponta para quem vai responder
        darMicrofone(A, rep.emi, q.id === '__tec' ? TEC_A : J); A.poseFn = poseMicFala;
        // quem pergunta, de pé: a câmera no alto, uma fileira e meia na frente (passa por cima das cabeças sentadas)
        const naFrente = A.z <= P.filas.z0 + 0.1;                              // na 2ª fileira: a câmera entra no corredor entre as fileiras
        const camR = naFrente ? { px: A.x + (A.x > 0 ? -0.45 : 0.45), py: 2.05, pz: A.z - 2.6, tx: A.x, ty: 1.48, tz: A.z }
          : { px: A.x + (A.x > 0 ? -0.4 : 0.4), py: 2.35, pz: A.z - 2.3, tx: A.x, ty: 1.5, tz: A.z };   // (7.6.21) mais alta: passa por cima das cabeças da 1ª fileira
        cam(camR);
        if (q.id === '__tec' && apr) {
          await api.fala('rep', fx(PRES.q, { 7: tc.nome }, rep));
          A.poseFn = poseMicEspera; cam(camT); await api.fala('tec', fx(PRES.r[Math.floor(Math.random() * PRES.r.length)]));
          out.respostas.push({ sit: '__pres', estilo: null });
        } else if (q.id === '__tec') {
          await api.fala('rep', fx(TEC.q, {}, rep));
          A.poseFn = poseMicEspera; cam(camT); const tt = c.temp || {}, cf = (tt.titulos || []).length || tt.subiu ? 100 : (c.conf == null ? 40 : c.conf);   // título/acesso: o técnico elogia
          await api.fala('tec', fx(cf >= 60 ? TEC.boa : cf >= 35 ? TEC.media : TEC.ruim));
          out.respostas.push({ sit: '__tec', estilo: null });
        } else {
          const sit = SIT_DE(q.id), pergunta = fx(sit.q, q.v, rep);
          await api.fala('rep', pergunta);
          A.poseFn = poseMicEspera; cam(camJ);
          const ordem = [0, 1, 2, 3].sort(() => Math.random() - 0.5), ops = ordem.map((i) => fx(sit.r[i], q.v, rep));
          const k = await api.Escolha.mostrar(pergunta, ops), est = ordem[k];
          api.Dialogo.esconder();
          await api.fala('jog', ops[k]);
          out.respostas.push({ sit: q.id, estilo: ESTILOS[est], i: est, txt: ops[k], v: q.v });
          if (est >= 2) { cam(camR); A.poseFn = poseMicFala; await api.fala('rep', fx(REAGE[rep.estilo][1], {}, rep)); }
        }
        api.Dialogo.esconder();
        tirarMicrofone(A); A.z = A.z0; A.sentado = true; A.poseFn = poseBloco; out.reps.push(rep.id);
      }
      if (apr) { cam(camT); await api.fala('tec', fx(PRES.fecha, {}, tc)); }
      cam(camSala); await api.fala('ass', fx(TX.fecha)); api.Dialogo.esconder();
      await api.esperar(500);
      await api.preto(true, 600);
    } finally { J.y = 0; J.sentado = false; await desmontar(api, X0); }
    return out;
  }
  async function cena(api, c) {
    const { cfg, pedido } = resolverCenario(c);
    if (!cfg) return null;
    const r = cfg.gatilho === 'coletiva' || cfg.gatilho === 'apresentacao' ? await coletiva(api, c, cfg) : await entrevista(api, c, cfg);
    if (r) r.pedido = pedido;
    return r;
  }

  // (8.0.25) as perguntas que moram em outro arquivo (a coletiva de apresentação: apresentacao.js) entram aqui uma vez
  // (8.0.45, defeito visto pelo Herick: 'Na última entrevista, você disse: ""') a pergunta da polêmica só existe quando a frase guardada ainda pode ser
  //   lida: a resposta de uma entrevista especial (o escândalo do cassino) mora noutro arquivo, que pode não ter sido carregado nesta sessão
  function polOk(p) { if (!p) return false; const z = SIT_DE(p.sit); return !!(z && z.r && z.r[p.i]); }
  function addSits(L) { for (const x of L || []) if (x && x.id && !SIT_DE(x.id)) SIT.push(x); }
  const MOD = { id: 'imprensa', nome: 'A imprensa', nucleoMinimo: '7.5.9', iniciar() {}, cena, addSits,
    CENARIOS, EMISSORAS, REPORTERES, PROGRAMAS, SIT, ESTILOS, TIPO_GOL, TEC, situacoes, escolherPerguntas, resolverCenario, iconeEmi, crachaEmi,
    _monta: MONTA, _textos: textos, _criarReporter: (api, rep) => criarReporter(api, rep), _criarCinegrafista: (api, rep, sem) => criarCinegrafista(api, rep, sem) };   // (8.0.11) o convite da TV (cenasMetro.js) usa os mesmos bonecos
  if (window.FutebolJS && window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(MOD);
})();
