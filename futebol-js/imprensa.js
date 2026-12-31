/* =====================================================================
   FUTEBOL JS · imprensa.js · (7.6.20/7.6.21) A IMPRENSA (arquivo SEPARADO, baixado pelo serieb.js só quando tem entrevista)
   (8.16.0, pedido do Herick) A resposta atravessada (a que volta na próxima entrevista) chama a mariposa: "A imprensa vai cobrar isso" (cobrada).
   (8.1.2, pedido do Herick) FORA DO BRASIL: duas emissoras por país (EMI_FORA, 18), cada uma com logo e 2 repórteres (REP_FORA, 36); ctx.pais escolhe:
   70% das entrevistas são de lá e 30% das brasileiras, que perguntam da vida fora (fora1 a fora4). No Brasil nada muda.
   ---------------------------------------------------------------------
   (8.0.54, defeito do Herick) No aeroporto, o segurança ficava dentro do vaso de planta da porta do desembarque: agora fica à frente dele.
   (8.0.51, pedidos do Herick) O TEMPO DO LUGAR (ctx.chuva, decidido pelo serieb.js junto com a partida): na chegada do ônibus chove em
   tudo e o céu fica cinza; no aeroporto a chuva cai na pista, atrás da janela, com o som abafado; nas salas fechadas, silêncio.
   AS MÃOS LEVANTADAS da coletiva e da torcida não passam mais por dentro da cabeça (o braço sobe para fora).
   (8.0.46, pedidos do Herick) REAÇÕES PELO CONTEXTO: REA_SIT traz, para 50 situações, uma reação do repórter para cada uma das 4
   respostas (situação com 'rea' não usa mais a frase genérica do jeito dele). AS 30 PERGUNTAS DO AEROPORTO (AERO: 6 temas x 5), com
   as respostas e as reações de cada tema; quem escolhe pelo momento é o serieb.js (aeroSits, em ctx.forcarSit).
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
   (8.0.57, pedido do Herick) MAIS PERGUNTAS, REAÇÕES E EFEITOS: SIT57 (24 situações: faltou ao jogo, as redes contra e a favor, o bicho novo,
     assistência, goleada feita e sofrida, 0 a 0 e os 16 dos eventos de rua) com a reação do repórter e o efeito (fx) de cada resposta; fxSit(id, i).
   (8.1.2, pedido do Herick) SÓ DA SÉRIE B: a Rádio da Cidade (Nando e Cotinha, EMI_LOCAIS / REP_LOCAIS) entrevista na CANTINA embaixo da
     arquibancada (antes do jogo) e na BEIRA DO ALAMBRADO (depois), com 13 assuntos que só ela pergunta (ctx.local): o emprego de antes, a
     viagem de ônibus, o gramado, a arquibancada, o primeiro gol, o G4, o público e os acontecimentos do vidaB.js (ev_b*).
   - (9.5.0, pedido do Herick) Os pés pisam na calçada (degrau), o microfone para na frente da boca e o público não acena na cabeça do vizinho.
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
  // (8.1.2, pedido do Herick) A IMPRENSA DA CIDADE, só na Série B: a rádio de doze ouvintes, com o Nando e a Cotinha (fora do sorteio das grandes)
  const EMI_LOCAIS = [
    { id: 'radiocid', nome: 'Rádio da Cidade', txt: 'RADIO DA CIDADE', cor: '#d8892a', cor2: '#2a3a4a', local: true },
  ];
  const EMI = (id) => TODAS_EMI.find((e) => e.id === id) || EMI_LOCAIS.find((e) => e.id === id) || EMISSORAS[0];   // (8.1.2) as brasileiras, as de cada país e a rádio da cidade
  const M_ = () => window.Marcas;
  function grade() { const Mc = M_(); return Mc && Mc._Grade ? new Mc._Grade(32, 32) : null; }
  // os desenhos (G = Grade 32 x 32). (7.6.21) Mais detalhe e mais contraste: cada logo tem um contorno escuro grosso, luz e sombra
  //   (o volume) e as cores fortes da emissora contra um miolo claro, para ser lido de longe no cubo do microfone e no peito.
  const DESENHO = {
    // (8.1.2) a rádio da cidade: o radinho de pilha com a antena
    radiocid(G) { G.ret(3, 10, 26, 18, '#2a1a0a'); G.ret(4, 11, 24, 16, '#d8892a'); G.ret(6, 13, 11, 12, '#3a2412'); for (let y = 14; y < 25; y += 2) G.ret(7, y, 9, 1, '#8a5a2a'); G.ret(19, 13, 7, 4, '#f4e8c0'); G.ret(22, 13, 1, 4, '#c8352b'); G.ret(20, 20, 5, 5, '#f4efe2'); G.ret(22, 20, 1, 3, '#2a1a0a'); G.ret(23, 3, 1, 8, '#c9ced4'); G.ret(22, 2, 3, 2, '#c8352b'); },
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
  // ------------------------------------------------------------------ (8.1.2, pedido do Herick) AS EMISSORAS DE CADA PAÍS
  //   "duas extras para cada país e ser comum": a 1ª de cada par é o canal de esportes (a mesa-redonda) e a 2ª a TV aberta (o auditório), com
  //   logo próprio, programa e dois repórteres cada. Fora do Brasil, 70% das entrevistas são delas e 30% continuam sendo das brasileiras
  //   (escolherReps), que perguntam da vida longe de casa (as situações fora*). Todas são paródia de canais de verdade.
  const EMI_FORA = {
    AR: [{ id: 'ar1', nome: 'Té y Se Deportes', txt: 'TÉ Y SE', cor: '#1f4fa0', cor2: '#f2c230', parodia: 'TyC Sports' }, { id: 'ar2', nome: 'Telefideo', txt: 'TELEFIDEO', cor: '#d8402a', cor2: '#f2e0a0', parodia: 'Telefe' }],
    CO: [{ id: 'co1', nome: 'Caracolito Gol', txt: 'CARACOLITO', cor: '#1a5aa8', cor2: '#f0b41e', parodia: 'Caracol' }, { id: 'co2', nome: 'RCNada Televisión', txt: 'RCNADA', cor: '#c8202a', cor2: '#f4f4f0', parodia: 'RCN' }],
    CL: [{ id: 'cl1', nome: 'TNTé Deportes', txt: 'TNTÉ', cor: '#1c1c24', cor2: '#e8c050', parodia: 'TNT Sports' }, { id: 'cl2', nome: 'Canal Trece y Medio', txt: 'TRECE Y MEDIO', cor: '#e87a1a', cor2: '#f4f4f0', parodia: 'Canal 13' }],
    BO: [{ id: 'bo1', nome: 'Unitelita Deportes', txt: 'UNITELITA', cor: '#1f8a4d', cor2: '#f2c21e', parodia: 'Unitel' }, { id: 'bo2', nome: 'Red Uno y Medio', txt: 'UNO Y MEDIO', cor: '#c8242e', cor2: '#f2c21e', parodia: 'Red Uno' }],
    ES: [{ id: 'es1', nome: 'Marcador TV', txt: 'MARCADOR', cor: '#c81a24', cor2: '#f4f4f0', parodia: 'Marca' }, { id: 'es2', nome: 'Antena Torcida', txt: 'ANTENA TORCIDA', cor: '#f08a1a', cor2: '#2a4aa0', parodia: 'Antena 3' }],
    EN: [{ id: 'en1', nome: 'Sly Sports', txt: 'SLY SPORTS', cor: '#1a2f8a', cor2: '#e8303a', parodia: 'Sky Sports' }, { id: 'en2', nome: 'BB Tea', txt: 'BB TEA', cor: '#8a1420', cor2: '#f4eee0', parodia: 'BBC' }],
    FR: [{ id: 'fr1', nome: 'L’Équipage', txt: 'L’ÉQUIPAGE', cor: '#d8202c', cor2: '#f4f4f0', parodia: 'L’Équipe' }, { id: 'fr2', nome: 'Canal Moins', txt: 'CANAL MOINS', cor: '#1c1c22', cor2: '#f4f4f0', parodia: 'Canal+' }],
    DE: [{ id: 'de1', nome: 'Kicher Sport', txt: 'KICHER', cor: '#c8141c', cor2: '#f4f4f0', parodia: 'Kicker' }, { id: 'de2', nome: 'Das Ernste', txt: 'DAS ERNSTE', cor: '#1a3f7a', cor2: '#8ac0f0', parodia: 'Das Erste' }],
    IT: [{ id: 'it1', nome: 'Gazzosa Sport', txt: 'GAZZOSA', cor: '#e87a9a', cor2: '#2a2a30', parodia: 'La Gazzetta dello Sport' }, { id: 'it2', nome: 'Raggio Uno', txt: 'RAGGIO UNO', cor: '#1a5ab8', cor2: '#f2d23a', parodia: 'Rai 1' }],
  };
  for (const p of Object.keys(EMI_FORA)) for (const e of EMI_FORA[p]) e.pais = p;
  const TODAS_EMI = EMISSORAS.concat(...Object.values(EMI_FORA));
  Object.assign(DESENHO, {
    ar1(G) {                                                          // a xícara de chá com a bola saindo da fumaça
      G.disco(16, 16, 14.5, '#1f4fa0', (x, y, u, v) => (u + v < -0.7 ? '#3f7ad8' : u + v > 0.9 ? '#143a7a' : '#1f4fa0')); G.elip(15, 21, 8, 5.5, '#ffffff', (x, y, u, v) => (u > 0.4 ? '#d8e0ea' : '#ffffff')); G.ret(7, 16, 16, 4, '#ffffff'); G.arco(23.5, 19, 2, 3.6, -1.5, 1.5, '#ffffff');
      G.ret(8, 16, 14, 2, '#c8782a'); G.disco(15, 9, 4.2, '#f2c230'); G.px(15, 9, '#1c1c1f'); G.px(13, 7, '#1c1c1f'); G.px(17, 7, '#1c1c1f'); G.px(13, 11, '#1c1c1f'); G.px(17, 11, '#1c1c1f'); G.ret(9, 27, 13, 1, '#c9d4e4'); G.contorno('#081a40', true); },
    ar2(G) {                                                          // o prato de macarrão com o garfo
      G.disco(16, 17, 14, '#d8402a', (x, y, u, v) => (u + v < -0.7 ? '#f0705a' : '#d8402a')); G.elip(16, 19, 10, 7, '#f8f4e8'); for (let i = 0; i < 6; i++) G.arco(16, 19, 1.5 + i * 1.1, 2.1 + i * 1.1, i * 0.9, i * 0.9 + 4.2, i % 2 ? '#e8b83a' : '#f6d870'); G.disco(18, 17, 2, '#a8281a'); G.ret(23, 3, 2, 17, '#c9ced4'); for (const x of [21, 24, 27]) G.ret(x, 2, 1, 6, '#e8ecf0'); G.ret(21, 7, 7, 2, '#c9ced4'); G.contorno('#3a0a06', true); },
    co1(G) {                                                          // o caracol com a concha de bola
      G.disco(18, 14, 10.5, '#f0b41e', (x, y, u, v) => (u + v < -0.6 ? '#ffd860' : u + v > 0.8 ? '#c88a0e' : '#f0b41e')); G.arco(18, 14, 6.4, 7.6, 0, 5.4, '#1a5aa8'); G.arco(18, 14, 2.6, 3.8, 1, 6.6, '#1a5aa8'); G.elip(14, 25, 12, 3.4, '#8ad0e8'); G.elip(5, 20, 3.4, 5.4, '#8ad0e8'); G.lin(4, 15, 2, 9, '#8ad0e8'); G.lin(7, 15, 8, 9, '#8ad0e8'); G.px(2, 8, '#1c1c1f'); G.px(8, 8, '#1c1c1f'); G.px(4, 20, '#1c1c1f'); G.contorno('#0a2448', true); },
    co2(G) {                                                          // a tela com o ponto de interrogação (nada no ar)
      G.ret(3, 6, 26, 19, '#c8202a'); G.ret(5, 8, 22, 15, '#f4f4f0'); G.ret(5, 8, 22, 2, '#ffffff'); G.arco(16, 13, 2.4, 4.2, -3.1, 1.4, '#c8202a'); G.ret(15, 16, 2, 2, '#c8202a'); G.ret(15, 20, 2, 2, '#c8202a'); G.ret(11, 25, 10, 2, '#7a0f16'); G.ret(8, 27, 16, 2, '#a8161e'); G.lin(11, 5, 7, 1, '#f4f4f0'); G.lin(21, 5, 25, 1, '#f4f4f0'); G.contorno('#2a0408', true); },
    cl1(G) {                                                          // a dinamite com saquinho de chá
      G.ret(9, 11, 14, 18, '#e8c050', (x) => (x < 13 ? '#f8dc80' : x > 19 ? '#b88a20' : '#e8c050')); G.ret(8, 15, 16, 3, '#1c1c24'); G.ret(8, 23, 16, 3, '#1c1c24'); G.lin(16, 11, 16, 6, '#d8d2c2'); G.lin(16, 6, 21, 4, '#d8d2c2'); G.disco(23, 5, 3.2, '#ff7a1a'); G.disco(23, 5, 1.6, '#ffe080'); G.ret(3, 5, 6, 7, '#f4f4f0'); G.lin(9, 8, 15, 7, '#f4f4f0'); G.contorno('#0a0a10', true); },
    cl2(G) {                                                          // o relógio parado no treze e meio
      G.disco(16, 16, 14.5, '#e87a1a', (x, y, u, v) => (u + v < -0.7 ? '#ffb05a' : u + v > 0.9 ? '#b8560a' : '#e87a1a')); G.disco(16, 16, 10.5, '#fffaf0'); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; G.px(16 + Math.cos(a) * 9, 16 + Math.sin(a) * 9, '#7a3a0a'); } G.lin(16, 16, 20, 11, '#1c1c1f'); G.lin(17, 16, 21, 11, '#1c1c1f'); G.lin(16, 16, 16, 24, '#c8202e'); G.disco(16, 16, 1.6, '#1c1c1f'); G.contorno('#3a1804', true); },
    bo1(G) {                                                          // a lhama de fone, de perfil
      G.disco(16, 16, 14.5, '#1f8a4d', (x, y, u, v) => (u + v < -0.7 ? '#4ac07a' : u + v > 0.9 ? '#126a38' : '#1f8a4d')); G.ret(11, 12, 7, 17, '#fff6e0'); G.elip(17, 11, 7, 4.4, '#fff6e0'); G.ret(11, 3, 2, 6, '#f0e0c0'); G.ret(15, 3, 2, 6, '#f0e0c0'); G.px(18, 10, '#1c1c1f'); G.px(18, 11, '#1c1c1f'); G.ret(22, 12, 2, 1, '#8a6a4a'); G.arco(14, 9, 5.4, 7, -2.8, -0.5, '#f2c21e'); G.ret(8, 9, 3, 5, '#c8242e'); G.ret(11, 20, 7, 2, '#c8242e'); G.ret(11, 23, 7, 2, '#f2c21e'); G.contorno('#06301a', true); },
    bo2(G) {                                                          // o um cortado ao meio
      G.disco(16, 16, 14.5, '#c8242e', (x, y, u, v) => (u + v < -0.7 ? '#f0606a' : u + v > 0.9 ? '#8a121a' : '#c8242e')); G.ret(8, 7, 5, 18, '#f2c21e'); G.poli([[4, 12], [8, 7], [8, 13]], '#f2c21e'); G.ret(5, 24, 11, 3, '#f2c21e'); G.lin(18, 25, 25, 9, '#ffffff'); G.lin(19, 25, 26, 9, '#ffffff'); G.ret(18, 8, 2, 6, '#ffffff'); G.ret(23, 18, 5, 2, '#ffffff'); G.ret(26, 20, 2, 3, '#ffffff'); G.ret(23, 23, 5, 2, '#ffffff'); G.contorno('#30060a', true); },
    es1(G) {                                                          // o placar de lâmpadas com 1 a 0
      G.ret(2, 6, 28, 20, '#c81a24'); G.ret(2, 6, 28, 2, '#f0505a'); G.ret(4, 10, 24, 13, '#16181c'); G.ret(8, 12, 2, 9, '#ffd23a'); G.px(7, 13, '#ffd23a'); G.ret(20, 12, 6, 9, '#ffd23a'); G.ret(22, 14, 2, 5, '#16181c'); G.ret(14, 14, 2, 2, '#ffffff'); G.ret(14, 18, 2, 2, '#ffffff'); G.ret(7, 26, 2, 4, '#8a9098'); G.ret(23, 26, 2, 4, '#8a9098'); G.contorno('#300408', true); },
    es2(G) {                                                          // a antena torta com as ondas
      G.disco(16, 16, 14.5, '#f08a1a', (x, y, u, v) => (u + v < -0.7 ? '#ffc06a' : u + v > 0.9 ? '#c0600a' : '#f08a1a')); G.ret(10, 25, 12, 2, '#2a4aa0'); G.lin(16, 25, 15, 19, '#2a4aa0'); G.lin(15, 19, 19, 14, '#2a4aa0'); G.lin(19, 14, 16, 8, '#2a4aa0'); G.lin(17, 25, 16, 19, '#2a4aa0'); G.lin(16, 19, 20, 14, '#2a4aa0'); G.lin(20, 14, 17, 8, '#2a4aa0'); G.disco(16, 7, 2.2, '#ffffff'); G.arco(16, 7, 4.4, 5.6, -0.7, 0.7, '#ffffff'); G.arco(16, 7, 4.4, 5.6, 2.45, 3.85, '#ffffff'); G.arco(16, 7, 7.6, 8.8, -0.6, 0.6, '#ffffff'); G.arco(16, 7, 7.6, 8.8, 2.55, 3.75, '#ffffff'); G.contorno('#3a1a04', true); },
    en1(G) {                                                          // a raposa esperta com o microfone
      G.disco(16, 16, 14.5, '#1a2f8a', (x, y, u, v) => (u + v < -0.7 ? '#4a6ae0' : u + v > 0.9 ? '#101f60' : '#1a2f8a')); G.poli([[5, 4], [12, 10], [6, 15]], '#f0782a'); G.poli([[27, 4], [20, 10], [26, 15]], '#f0782a'); G.poli([[6, 11], [26, 11], [16, 27]], '#f0782a'); G.poli([[6, 15], [13, 19], [16, 27]], '#fff4e8'); G.poli([[26, 15], [19, 19], [16, 27]], '#fff4e8'); G.ret(15, 25, 3, 2, '#1c1c1f'); G.ret(10, 15, 3, 1, '#1c1c1f'); G.ret(19, 15, 3, 2, '#1c1c1f'); G.contorno('#060e30', true); },
    en2(G) {                                                          // três blocos com B, B e a xícara
      for (const x of [1, 12]) { G.ret(x, 10, 10, 12, '#8a1420'); G.ret(x, 10, 10, 1, '#c03a48'); G.ret(x + 3, 12, 2, 8, '#ffffff'); G.ret(x + 4, 12, 3, 1, '#ffffff'); G.ret(x + 4, 15, 3, 1, '#ffffff'); G.ret(x + 4, 19, 3, 1, '#ffffff'); G.ret(x + 7, 13, 1, 2, '#ffffff'); G.ret(x + 7, 16, 1, 3, '#ffffff'); } G.ret(23, 10, 8, 12, '#8a1420'); G.ret(23, 10, 8, 1, '#c03a48'); G.ret(24, 14, 5, 5, '#ffffff'); G.ret(29, 15, 1, 3, '#ffffff'); G.ret(25, 14, 3, 1, '#c8782a'); G.px(25, 12, '#ffffff'); G.px(27, 11, '#ffffff'); G.contorno('#2a0408', true); },
    fr1(G) {                                                          // o barco com os remos e a bandeirola
      G.disco(16, 16, 14.5, '#4ab0e0', (x, y, u, v) => (v > 0.25 ? '#1a5a9a' : u + v < -0.7 ? '#a8e0f8' : '#6ac0ea')); G.poli([[4, 18], [28, 18], [23, 25], [9, 25]], '#d8202c', (x, y) => (y < 20 ? '#f0505a' : '#d8202c')); G.ret(15, 4, 2, 14, '#7a4a24'); G.poli([[17, 5], [26, 9], [17, 12]], '#ffffff'); for (const x of [9, 14, 19]) { G.disco(x, 16, 1.7, '#f0c090'); G.lin(x, 21, x - 4, 29, '#f2d8a0'); } G.contorno('#06203a', true); },
    fr2(G) {                                                          // o sinal de menos num quadro preto
      G.ret(2, 4, 28, 24, '#1c1c22'); G.ret(2, 4, 28, 1, '#5a5a66'); G.ret(2, 4, 1, 24, '#44444e'); G.ret(8, 14, 16, 4, '#ffffff'); G.ret(8, 17, 16, 1, '#c9ced4'); G.ret(5, 24, 5, 2, '#2a4a9c'); G.ret(10, 24, 5, 2, '#ffffff'); G.ret(15, 24, 5, 2, '#d8202c'); G.contorno('#000000', true); },
    de1(G) {                                                          // a carinha segurando a risada
      G.disco(16, 16, 14.5, '#ffd23a', (x, y, u, v) => (u + v < -0.7 ? '#fff08a' : u + v > 0.9 ? '#d8a01a' : '#ffd23a')); G.arco(10, 13, 2, 3.4, -3.14, 0, '#1c1c1f'); G.arco(22, 13, 2, 3.4, -3.14, 0, '#1c1c1f'); G.elip(16, 21, 6, 3.4, '#c8141c'); G.ret(11, 19, 10, 2, '#ffffff'); G.elip(24, 23, 5, 4, '#f4f4f0'); G.lin(21, 21, 27, 21, '#c8c8c0'); G.lin(21, 23, 27, 23, '#c8c8c0'); G.ret(5, 17, 3, 2, '#f08a6a'); G.contorno('#3a2a04', true); },
    de2(G) {                                                          // o número um de gravata, sério
      G.disco(16, 16, 14.5, '#1a3f7a', (x, y, u, v) => (u + v < -0.7 ? '#4a80c8' : u + v > 0.9 ? '#0e2850' : '#1a3f7a')); G.ret(13, 5, 6, 22, '#ffffff', (x) => (x > 17 ? '#c8d8ea' : '#ffffff')); G.poli([[8, 11], [13, 5], [13, 11]], '#ffffff'); G.ret(9, 25, 14, 3, '#ffffff'); G.poli([[16, 12], [18, 14], [17, 22], [15, 22], [14, 14]], '#1c1c1f'); G.ret(14, 9, 1, 1, '#1c1c1f'); G.ret(17, 9, 1, 1, '#1c1c1f'); G.contorno('#061430', true); },
    it1(G) {                                                          // a garrafa de refrigerante estourando
      G.ret(11, 13, 10, 17, '#e87a9a', (x) => (x < 14 ? '#ffb0c6' : x > 18 ? '#b84a6a' : '#e87a9a')); G.poli([[11, 13], [14, 8], [18, 8], [21, 13]], '#e87a9a'); G.ret(14, 6, 4, 3, '#c9ced4'); G.ret(11, 18, 10, 6, '#ffffff'); G.disco(16, 21, 2.2, '#1c1c1f'); G.px(16, 20, '#ffffff'); for (const [x, y] of [[8, 4], [12, 2], [16, 3], [21, 2], [25, 5], [6, 9], [26, 10]]) G.disco(x, y, 1.6, '#fff0f6'); G.contorno('#3a0a1a', true); },
    it2(G) {                                                          // o sol com um raio só
      G.disco(16, 16, 14.5, '#1a5ab8', (x, y, u, v) => (u + v < -0.7 ? '#5a9af0' : u + v > 0.9 ? '#103a80' : '#1a5ab8')); G.disco(13, 19, 7, '#f2d23a', (x, y, u, v) => (u + v < -0.5 ? '#fff29a' : u + v > 0.8 ? '#d8a01a' : '#f2d23a')); G.poli([[17, 13], [27, 4], [20, 16]], '#f2d23a'); G.poli([[18, 13], [27, 4], [19, 14]], '#fff29a'); G.px(11, 18, '#7a4a0a'); G.px(15, 18, '#7a4a0a'); G.lin(11, 21, 15, 21, '#7a4a0a'); G.contorno('#061a3a', true); },
  });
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
  const REP_LOCAIS = [
    { id: 'nando', nome: 'Nando', fem: false, emi: 'radiocid', estilo: 'piadista', voz: 3, sem: 5101, cabelo: '#2a1c12' },
    { id: 'cotinha', nome: 'Cotinha', fem: true, emi: 'radiocid', estilo: 'seria', voz: 0, sem: 51219, cabelo: '#8a8a8a', estiloCab: 12 },
  ];
  // (8.1.2) os repórteres de fora (dois por emissora)
  const REP_FORA = [
    ['AR', 0, 'Mariano Gambeta', 0, 'piadista', 3, '#2a1c12'], ['AR', 0, 'Celeste Ferreyra', 1, 'estatistico', 0, '#5a3420', 14], ['AR', 1, 'Rocío Vidriera', 1, 'fofoqueira', 0, '#c8902a', 31], ['AR', 1, 'Horacio Micrófono', 0, 'seria', 1, '#8a8a88'],
    ['CO', 0, 'Yamid Cancha', 0, 'sensacionalista', 1, '#1c1c1f'], ['CO', 0, 'Luisa Tabla', 1, 'estatistico', 0, '#1c140f', 12], ['CO', 1, 'Paola Chisme', 1, 'fofoqueira', 0, '#3a2418', 37], ['CO', 1, 'Édgar Titular', 0, 'seria', 3, '#4a4a48'],
    ['CL', 0, 'Cristián Palomita', 0, 'piadista', 4, '#3a2a1c'], ['CL', 0, 'Javiera Planilla', 1, 'estatistico', 0, '#6a4428', 12], ['CL', 1, 'Tita Copucha', 1, 'fofoqueira', 0, '#a83a24', 31], ['CL', 1, 'Sergio Al Tiro', 0, 'sensacionalista', 1, '#1c1c1f'],
    ['BO', 0, 'Wálter Puna', 0, 'seria', 1, '#1c1c1f'], ['BO', 0, 'Nayra Pizarra', 1, 'estatistico', 0, '#1c140f', 14], ['BO', 1, 'Gladys Primicia', 1, 'sensacionalista', 0, '#1c140f', 37], ['BO', 1, 'Freddy Matraca', 0, 'piadista', 4, '#2a1c12'],
    ['ES', 0, 'Paco Primera Plana', 0, 'sensacionalista', 1, '#1c1c1f'], ['ES', 0, 'Nuria Rondo', 1, 'estatistico', 0, '#3a2418', 12], ['ES', 1, 'Lola Portada', 1, 'fofoqueira', 0, '#7a2a1c', 31], ['ES', 1, 'Gonzalo Tertulia', 0, 'piadista', 3, '#5a4a3a'],
    ['EN', 0, 'Archie Fulltime', 0, 'estatistico', 1, '#a8642a'], ['EN', 0, 'Poppy Deadline', 1, 'sensacionalista', 0, '#d8b060', 14], ['EN', 1, 'Nigel Teaspoon', 0, 'seria', 3, '#c9c9c4'], ['EN', 1, 'Imogen Tabloid', 1, 'fofoqueira', 0, '#8a3a1c', 37],
    ['FR', 0, 'Bastien Tribune', 0, 'seria', 1, '#3a2a1c'], ['FR', 0, 'Manon Statistique', 1, 'estatistico', 0, '#5a3420', 12], ['FR', 1, 'Apolline Scoop', 1, 'fofoqueira', 0, '#c89a48', 31], ['FR', 1, 'Gérard Bon Mot', 0, 'piadista', 4, '#8a8a88'],
    ['DE', 0, 'Jonas Abseits', 0, 'estatistico', 1, '#c8a050'], ['DE', 0, 'Lena Anstoß', 1, 'piadista', 0, '#d8b868', 14], ['DE', 1, 'Dr. Heinrich Ernst', 0, 'seria', 3, '#c9c9c4'], ['DE', 1, 'Svenja Schlagzeile', 1, 'sensacionalista', 0, '#7a4a28', 12],
    ['IT', 0, 'Matteo Moviola', 0, 'estatistico', 1, '#1c1c1f'], ['IT', 0, 'Ginevra Fischio', 1, 'sensacionalista', 0, '#2a1c12', 14], ['IT', 1, 'Donatella Gossip', 1, 'fofoqueira', 0, '#c8902a', 31], ['IT', 1, 'Umberto Dopocena', 0, 'piadista', 4, '#6a6a68'],
  ].map(([p, e, nome, f, estilo, voz, cabelo, estiloCab], i) => { const r = { id: p.toLowerCase() + '_r' + (i % 4), nome, fem: !!f, emi: EMI_FORA[p][e].id, estilo, voz, sem: 52001 + i * 37, cabelo, pais: p }; if (estiloCab) r.estiloCab = estiloCab; return r; });
  const TODOS_REP = REPORTERES.concat(REP_FORA);
  // o país da entrevista de agora (escolherReps): fora do Brasil, as de lá vêm primeiro nos painéis, microfones e figurantes
  let PAIS = 'BR';
  const emisAgora = () => (EMI_FORA[PAIS] ? EMI_FORA[PAIS].concat(EMISSORAS) : EMISSORAS);
  const repsAgora = () => { const l = REP_FORA.filter((r) => r.pais === PAIS); return l.length ? l.concat(REPORTERES) : REPORTERES; };
  const OLA_REP = { AR: '¡Hola! ', CO: '¡Hola! ', CL: '¡Hola! ', BO: '¡Hola! ', ES: '¡Hola! ', EN: 'Hello! ', FR: 'Bonjour ! ', DE: 'Hallo! ', IT: 'Ciao! ' };
  const REP = (id) => TODOS_REP.find((r) => r.id === id) || REP_LOCAIS.find((r) => r.id === id) || REPORTERES[0];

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
    // (8.1.1, pedido do Herick) QUATRO e CINCO gols num jogo: perguntas e respostas próprias (antes caía no hat-trick)
    S_('poker', 'depois', X('Quatro gols num jogo só! Isso é raro até no videogame. O que passou pela sua cabeça no quarto?', 'Four goals in one game! That’s rare even in video games. What went through your head on the fourth?', '¡Cuatro goles en un solo partido! Eso es raro hasta en la consola. ¿Qué se te pasó por la cabeza en el cuarto?', 'Quattro gol in una partita sola! È raro perfino ai videogiochi. Cosa ti è passato per la testa al quarto?', 'Quatre buts dans un seul match ! C’est rare même à la console. À quoi tu as pensé sur le quatrième ?'), [
      X('No nome de cada companheiro que me deu a bola. Quatro gols, onze culpados.', 'The name of every teammate who gave me the ball. Four goals, eleven to blame.', 'En el nombre de cada compañero que me dio la pelota. Cuatro goles, once culpables.', 'Al nome di ogni compagno che mi ha dato la palla. Quattro gol, undici colpevoli.', 'Au nom de chaque coéquipier qui m’a donné le ballon. Quatre buts, onze coupables.'),
      X('Em nada. Eu só continuei fazendo o que estava dando certo.', 'Nothing. I just kept doing what was working.', 'En nada. Solo seguí haciendo lo que estaba funcionando.', 'A niente. Ho solo continuato a fare quello che funzionava.', 'À rien. J’ai juste continué à faire ce qui marchait.'),
      X('Que dava para fazer cinco. Ficou faltando um.', 'That five was possible. One short.', 'Que se podían hacer cinco. Faltó uno.', 'Che se ne potevano fare cinque. Ne è mancato uno.', 'Qu’on pouvait en faire cinq. Il en manque un.'),
      X('Que o goleiro deles devia pensar em trocar de profissão.', 'That their keeper should think about a career change.', 'Que su arquero debería pensar en cambiar de profesión.', 'Che il loro portiere dovrebbe pensare di cambiare mestiere.', 'Que leur gardien devrait penser à changer de métier.')]),
    S_('manita', 'depois', X('CINCO GOLS! Uma manita! Você sabe quantos jogadores já fizeram isso com essa camisa?', 'FIVE GOALS! You know how many players have done that in this shirt?', '¡CINCO GOLES! ¡Una manita! ¿Sabes cuántos jugadores lo hicieron con esta camiseta?', 'CINQUE GOL! Una manita! Sai quanti giocatori l’hanno fatto con questa maglia?', 'CINQ BUTS ! Une manita ! Tu sais combien de joueurs l’ont fait avec ce maillot ?'), [
      X('Não sei, mas sei que nenhum fez sozinho. Essa noite é do time inteiro.', 'I don’t know, but none of them did it alone. Tonight belongs to the whole team.', 'No sé, pero sé que ninguno lo hizo solo. Esta noche es de todo el equipo.', 'Non lo so, ma nessuno l’ha fatto da solo. Questa notte è di tutta la squadra.', 'Je ne sais pas, mais aucun ne l’a fait seul. Cette soirée est à toute l’équipe.'),
      X('Vou descobrir amanhã. Hoje eu só quero lembrar de cada um deles.', 'I’ll find out tomorrow. Tonight I just want to remember each one.', 'Lo voy a averiguar mañana. Hoy solo quiero acordarme de cada uno.', 'Lo scoprirò domani. Stasera voglio solo ricordarli uno per uno.', 'Je verrai demain. Ce soir je veux juste me souvenir de chacun.'),
      X('Agora sabem de pelo menos um. Podem colocar o meu nome no muro do estádio.', 'Now they know of at least one. Put my name on the stadium wall.', 'Ahora conocen al menos a uno. Pueden poner mi nombre en el muro del estadio.', 'Adesso ne conoscono almeno uno. Mettete il mio nome sul muro dello stadio.', 'Maintenant ils en connaissent au moins un. Mettez mon nom sur le mur du stade.'),
      X('Cinco, e o goleiro deles ainda vai dizer que estava num dia ruim.', 'Five, and their keeper will still say he had a bad day.', 'Cinco, y su arquero todavía va a decir que tuvo un mal día.', 'Cinque, e il loro portiere dirà ancora che era una giornata storta.', 'Cinq, et leur gardien va encore dire qu’il était dans un mauvais jour.')]),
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
    S_('aG6', 'antes', X('O {1} está entre os seis primeiros, na briga por vaga na {cont}. Já dá para sonhar com o continente?', '{1} are in the top six, chasing a {cont} spot. Can you dream of the continent yet?', '{1} está entre los seis primeros, peleando por un lugar en la {cont}. ¿Ya se puede soñar con el continente?', '{1} è tra le prime sei, in corsa per la {cont}. Si può già sognare il continente?', '{1} est dans le top 6, à la lutte pour une place en {cont}. On peut déjà rêver du continent ?'), [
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
    S_('colLibertadores', 'coletiva', X('O {1} garantiu vaga na {cont}! Como encarar o continente no ano que vem?', '{1} have secured a {cont} spot! How do you approach the continent next year?', '¡El {1} aseguró su lugar en la {cont}! ¿Cómo encarar el continente el año que viene?', 'Il {1} si è qualificato per la {cont}! Come affrontare il continente l’anno prossimo?', '{1} a décroché une place en {cont} ! Comment aborder le continent l’an prochain ?'), [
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
  // ================================================================ (8.0.46, pedido do Herick) A REAÇÃO DO REPÓRTER PELO CONTEXTO
  //   "Melhore as reações de entrevistas dependendo do contexto do que está sendo dito." Cada situação abaixo (50) tem UMA REAÇÃO PARA
  //   CADA RESPOSTA, na ordem delas (humilde, tranquilo, problemático, boçal): o repórter comenta o que o jogador acabou de dizer, e
  //   não solta mais a frase genérica do jeito dele. {0} = o jogador, {1} = o clube, {2} = o adversário, {5} = quem namora com ele.
  //   As situações de fora (addSits: cassino, apresentação, aeroporto) trazem a 'rea' delas no próprio arquivo.
  const REA_SIT = {
    final: [
      X('Dormir pouco antes de final é sinal de quem leva a sério. Boa sorte ao grupo.', 'Sleeping little before a final shows you take it seriously. Good luck to the group.', 'Dormir poco antes de una final es señal de tomársela en serio. Suerte al grupo.', 'Dormire poco prima di una finale è segno di chi la prende sul serio. In bocca al lupo al gruppo.', 'Peu dormir avant une finale, c’est la prendre au sérieux. Bonne chance au groupe.'),
      X('Cabeça fria numa final vale meio gol. Vamos ver em campo.', 'A cool head in a final is worth half a goal. We will see on the pitch.', 'Cabeza fría en una final vale medio gol. Lo veremos en la cancha.', 'Testa fredda in una finale vale mezzo gol. Vedremo in campo.', 'La tête froide en finale, ça vaut un demi-but. On verra sur le terrain.'),
      X('Treinou, então a cobrança vai ser do mesmo tamanho. A final não perdoa.', 'You trained, so the scrutiny will match. A final forgives nothing.', 'Entrenaste, entonces la exigencia será igual de grande. La final no perdona.', 'Ti sei allenato, quindi le attese saranno uguali. La finale non perdona.', 'Tu t’es entraîné, donc l’exigence sera à la hauteur. Une finale ne pardonne pas.'),
      X('O {2} vai ouvir essa frase no vestiário antes de entrar. Coragem.', '{2} will hear that line in the dressing room before kick-off. Brave.', '{2} va a escuchar esa frase en el vestuario antes de salir. Valiente.', 'Il {2} sentirà questa frase nello spogliatoio prima di entrare. Coraggio.', '{2} entendra cette phrase au vestiaire avant d’entrer. Courageux.'),
    ],
    decisao: [
      X('Grupo unido em jogo decisivo já é meio caminho. Obrigado.', 'A united group in a decisive game is half the job. Thank you.', 'Un grupo unido en un partido decisivo ya es medio camino. Gracias.', 'Un gruppo unito in una partita decisiva è già metà dell’opera. Grazie.', 'Un groupe uni dans un match décisif, c’est déjà la moitié du chemin. Merci.'),
      X('Semana inteira de preparo. Hoje a gente vê se bastou.', 'A full week of preparation. Today we see whether it was enough.', 'Una semana entera de preparación. Hoy vemos si alcanzó.', 'Una settimana intera di preparazione. Oggi vediamo se è bastata.', 'Une semaine entière de préparation. On verra aujourd’hui si elle a suffi.'),
      X('Mandar companheiro para o banco antes da decisão vai dar conversa lá dentro.', 'Sending teammates to the bench before a decider will cause talk in there.', 'Mandar compañeros al banco antes de la decisión va a traer charla ahí adentro.', 'Mandare i compagni in panchina prima della partita decisiva farà discutere là dentro.', 'Envoyer des coéquipiers sur le banc avant le match décisif, ça va faire parler dans le vestiaire.'),
      X('Placar anunciado antes do apito. Se não acontecer, essa frase volta, {0}.', 'Score announced before kick-off. If it does not happen, this line comes back, {0}.', 'Marcador anunciado antes del pitazo. Si no pasa, esa frase vuelve, {0}.', 'Risultato annunciato prima del fischio. Se non succede, questa frase torna, {0}.', 'Score annoncé avant le coup d’envoi. Si ça n’arrive pas, cette phrase reviendra, {0}.'),
    ],
    viagem: [
      X('Respeito ao adversário logo no desembarque. Bom descanso.', 'Respect for the opponent right at arrivals. Rest well.', 'Respeto al rival apenas desembarcan. Buen descanso.', 'Rispetto per l’avversario già agli arrivi. Buon riposo.', 'Du respect pour l’adversaire dès l’arrivée. Bon repos.'),
      X('Dormiu no avião, então não tem desculpa. Bom jogo.', 'Slept on the plane, so no excuses. Have a good game.', 'Dormiste en el avión, entonces no hay excusa. Buen partido.', 'Hai dormito in aereo, quindi niente scuse. Buona partita.', 'Dormi dans l’avion, donc pas d’excuse. Bon match.'),
      X('Recado dado para quem reclamou da viagem. Vai ter gente de cara fechada no hotel.', 'Message sent to whoever complained about the trip. Some faces will be sour at the hotel.', 'Mensaje dado a quien se quejó del viaje. Va a haber caras largas en el hotel.', 'Messaggio recapitato a chi si è lamentato del viaggio. In hotel ci saranno musi lunghi.', 'Message passé à ceux qui se sont plaints du voyage. Il y aura des mines fermées à l’hôtel.'),
      X('A torcida do {2} já está sabendo dessa frase. O estádio vai estar quente.', 'The {2} fans already know that line. The stadium will be hot.', 'La hinchada de {2} ya se enteró de esa frase. El estadio va a estar caliente.', 'I tifosi del {2} sanno già di questa frase. Lo stadio sarà caldo.', 'Les supporters de {2} connaissent déjà cette phrase. Le stade sera chaud.'),
    ],
    classico: [
      X('Jogar pela torcida e respeitar o rival: é assim que se fala de clássico.', 'Playing for the fans and respecting the rival: that is how you talk about a derby.', 'Jugar por la hinchada y respetar al rival: así se habla de un clásico.', 'Giocare per i tifosi e rispettare il rivale: così si parla di un derby.', 'Jouer pour les supporters et respecter le rival : c’est ainsi qu’on parle d’un derby.'),
      X('Três pontos com mais barulho. A cidade discorda, mas a calma ajuda.', 'Three points with more noise. The city disagrees, but calm helps.', 'Tres puntos con más ruido. La ciudad no está de acuerdo, pero la calma ayuda.', 'Tre punti con più rumore. La città non è d’accordo, ma la calma aiuta.', 'Trois points avec plus de bruit. La ville n’est pas d’accord, mais le calme aide.'),
      X('Prometer choro do outro lado esquenta o clássico antes da bola rolar.', 'Promising tears on the other side heats up the derby before kick-off.', 'Prometer llanto del otro lado calienta el clásico antes de que ruede la pelota.', 'Promettere lacrime dall’altra parte scalda il derby prima del calcio d’inizio.', 'Promettre des larmes en face, ça chauffe le derby avant le coup d’envoi.'),
      X('Essa da camisa de lembrança vai parar no mural do vestiário do {2}.', 'That line about the souvenir shirt is going straight onto the {2} dressing-room wall.', 'Eso de la camiseta de recuerdo va a terminar en la pared del vestuario de {2}.', 'Quella della maglia ricordo finirà sul muro dello spogliatoio del {2}.', 'Cette histoire de maillot souvenir va finir sur le mur du vestiaire de {2}.'),
    ],
    zona: [
      X('Responsabilidade em vez de medo. A torcida precisava ouvir isso.', 'Responsibility instead of fear. The fans needed to hear that.', 'Responsabilidad en lugar de miedo. La hinchada necesitaba escuchar eso.', 'Responsabilità invece di paura. I tifosi avevano bisogno di sentirlo.', 'De la responsabilité plutôt que de la peur. Les supporters avaient besoin de l’entendre.'),
      X('Treino e calma. Na zona, calma é artigo raro. Boa sorte.', 'Training and calm. Down there, calm is rare. Good luck.', 'Entrenamiento y calma. En la zona, la calma es escasa. Suerte.', 'Allenamento e calma. In zona retrocessione la calma è merce rara. In bocca al lupo.', 'Entraînement et calme. Dans la zone rouge, le calme est rare. Bonne chance.'),
      X('Cobrar os companheiros em público, na zona, é jogar gasolina no vestiário.', 'Calling out teammates in public, in the drop zone, is pouring petrol on the dressing room.', 'Reclamar a los compañeros en público, en la zona, es echar nafta al vestuario.', 'Richiamare i compagni in pubblico, in zona retrocessione, è buttare benzina nello spogliatoio.', 'Recadrer ses coéquipiers en public, dans la zone rouge, c’est jeter de l’essence dans le vestiaire.'),
      X('A tabela não achou graça, {0}. O {1} está onde está com você em campo.', 'The table is not laughing, {0}. {1} are where they are with you on the pitch.', 'A la tabla no le hizo gracia, {0}. {1} está donde está contigo en la cancha.', 'La classifica non ride, {0}. Il {1} è dov’è con te in campo.', 'Le classement ne rit pas, {0}. {1} est là où il est avec toi sur le terrain.'),
    ],
    g4: [
      X('Pé no chão dentro do G4. É o discurso de quem costuma subir.', 'Feet on the ground inside the top four. That is the talk of teams that go up.', 'Los pies en la tierra dentro del G4. Es el discurso de los que suelen subir.', 'Piedi per terra tra le prime quattro. È il discorso di chi di solito sale.', 'Les pieds sur terre dans le top 4. C’est le discours de ceux qui montent.'),
      X('Um jogo de cada vez. Frase antiga, mas costuma dar certo.', 'One game at a time. An old line, but it usually works.', 'Un partido a la vez. Frase vieja, pero suele funcionar.', 'Una partita alla volta. Frase vecchia, ma di solito funziona.', 'Un match à la fois. Vieille formule, mais elle marche souvent.'),
      X('Malas prontas com o campeonato aberto. Os rivais do G4 agradecem o aviso.', 'Bags packed with the league still open. The top-four rivals thank you for the warning.', 'Valijas listas con el campeonato abierto. Los rivales del G4 agradecen el aviso.', 'Valigie pronte a campionato aperto. Le rivali di testa ringraziano per l’avviso.', 'Valises prêtes alors que le championnat est ouvert. Les rivaux du top 4 remercient pour l’avertissement.'),
      X('Convite da Série A não chega pelo correio, {0}. Chega com ponto na tabela.', 'A top-flight invitation does not come by post, {0}. It comes with points on the table.', 'La invitación de la Serie A no llega por correo, {0}. Llega con puntos en la tabla.', 'L’invito della Serie A non arriva per posta, {0}. Arriva con i punti in classifica.', 'L’invitation de la Série A n’arrive pas par la poste, {0}. Elle arrive avec des points au classement.'),
    ],
    lider: [
      X('Líder que não comemora antes da hora. Anotado.', 'A leader who does not celebrate early. Noted.', 'Un líder que no festeja antes de tiempo. Anotado.', 'Una capolista che non festeggia prima del tempo. Preso nota.', 'Un leader qui ne fête pas trop tôt. C’est noté.'),
      X('Fazer o simples: parece fácil e é o que mais derruba líder.', 'Keeping it simple: sounds easy and it is what trips most leaders.', 'Hacer lo simple: parece fácil y es lo que más tumba a los líderes.', 'Fare le cose semplici: sembra facile ed è ciò che fa cadere più capolista.', 'Faire simple : ça paraît facile et c’est ce qui fait tomber le plus de leaders.'),
      X('Os perseguidores vão colar essa frase na parede. Ficou mais difícil.', 'The chasers will pin that line to the wall. It just got harder.', 'Los perseguidores van a pegar esa frase en la pared. Se hizo más difícil.', 'Le inseguitrici appenderanno questa frase al muro. Si è fatta più dura.', 'Les poursuivants vont afficher cette phrase au mur. Ça vient de se compliquer.'),
      X('Festa marcada antes da taça. Se escorregar, vão lembrar você dessa data.', 'Party booked before the trophy. Slip up and they will remind you of that date.', 'Fiesta marcada antes de la copa. Si resbalan, te van a recordar esa fecha.', 'Festa fissata prima della coppa. Se scivolate, ti ricorderanno quella data.', 'Fête réservée avant le trophée. Au moindre faux pas, on te rappellera cette date.'),
    ],
    seqBoa: [
      X('Dividir o mérito com o grupo no meio da sequência. O vestiário gosta disso.', 'Sharing the credit with the group mid-streak. The dressing room likes that.', 'Repartir el mérito con el grupo en plena racha. Al vestuario le gusta eso.', 'Dividere il merito col gruppo in piena striscia. Allo spogliatoio piace.', 'Partager le mérite avec le groupe en pleine série. Le vestiaire apprécie.'),
      X('Trabalho e concentração. Sem segredo, a sequência dura mais.', 'Work and focus. Without secrets, a streak lasts longer.', 'Trabajo y concentración. Sin secretos, la racha dura más.', 'Lavoro e concentrazione. Senza segreti, la striscia dura di più.', 'Travail et concentration. Sans secret, une série dure plus longtemps.'),
      X('Então antes o time não ouvia? O técnico vai querer explicar essa parte.', 'So the team was not listening before? The coach will want to explain that part.', '¿Entonces antes el equipo no escuchaba? El técnico va a querer explicar esa parte.', 'Quindi prima la squadra non ascoltava? Il mister vorrà spiegare questa parte.', 'Donc avant, l’équipe n’écoutait pas ? Le coach voudra expliquer ce passage.'),
      X('Nome e sobrenome na sequência. Quando ela acabar, vão procurar o mesmo nome.', 'First name and surname on the streak. When it ends, they will look for the same name.', 'Nombre y apellido en la racha. Cuando termine, van a buscar el mismo nombre.', 'Nome e cognome sulla striscia. Quando finirà, cercheranno lo stesso nome.', 'Nom et prénom sur la série. Quand elle s’arrêtera, on cherchera le même nom.'),
    ],
    maFase: [
      X('Assumir a culpa junto com o grupo é o primeiro passo para sair da fase.', 'Owning the blame with the group is the first step out of the slump.', 'Asumir la culpa junto al grupo es el primer paso para salir de la mala racha.', 'Prendersi la colpa col gruppo è il primo passo per uscire dal momento no.', 'Assumer la faute avec le groupe, c’est le premier pas pour sortir du trou.'),
      X('Uma vitória para destravar. Pode ser a de hoje.', 'One win to unlock it. It could be today.', 'Una victoria para destrabar. Puede ser la de hoy.', 'Una vittoria per sbloccarsi. Può essere quella di oggi.', 'Une victoire pour débloquer la situation. Peut-être celle d’aujourd’hui.'),
      X('Sem citar nomes, mas todo mundo no elenco vai tentar adivinhar.', 'No names, but everyone in the squad will try to guess.', 'Sin dar nombres, pero todo el plantel va a tratar de adivinar.', 'Senza fare nomi, ma tutta la rosa proverà a indovinare.', 'Sans citer de noms, mais tout l’effectif va essayer de deviner.'),
      X('Jogar a fase ruim no colo dos companheiros não costuma ajudar a sair dela.', 'Dumping the slump on teammates rarely helps to end it.', 'Tirarles la mala racha a los compañeros no suele ayudar a salir de ella.', 'Scaricare il momento no sui compagni di solito non aiuta a uscirne.', 'Rejeter la mauvaise passe sur ses coéquipiers aide rarement à en sortir.'),
    ],
    seca: [
      X('Time primeiro, gol depois. Atacante que pensa assim volta a marcar.', 'Team first, goals later. Forwards who think like that score again.', 'Primero el equipo, después el gol. Quien piensa así vuelve a marcar.', 'Prima la squadra, poi il gol. Chi la pensa così torna a segnare.', 'L’équipe d’abord, le but ensuite. Ceux qui pensent ainsi remarquent.'),
      X('Gol é consequência. A torcida só quer que a consequência chegue logo.', 'Goals are a consequence. The fans just want the consequence soon.', 'El gol es consecuencia. La hinchada solo quiere que la consecuencia llegue pronto.', 'Il gol è una conseguenza. I tifosi vogliono solo che arrivi presto.', 'Le but est une conséquence. Les supporters veulent juste qu’elle arrive vite.'),
      X('A culpa foi para quem dá o passe. Os meias vão gostar de saber.', 'The blame went to whoever passes the ball. The midfielders will love hearing that.', 'La culpa fue para quien da el pase. A los volantes les va a encantar saberlo.', 'La colpa è finita a chi fa il passaggio. I centrocampisti saranno felici di saperlo.', 'La faute est allée à ceux qui font la passe. Les milieux vont adorer.'),
      X('Economizando gol? A tabela conta todos os jogos, {0}. Inclusive o de hoje.', 'Saving goals? The table counts every game, {0}. Including today’s.', '¿Ahorrando goles? La tabla cuenta todos los partidos, {0}. Incluso el de hoy.', 'Risparmi i gol? La classifica conta tutte le partite, {0}. Anche quella di oggi.', 'Tu économises des buts ? Le classement compte tous les matchs, {0}. Celui d’aujourd’hui aussi.'),
    ],
    advForte: [
      X('Correr o dobro contra quem é melhor no papel. É assim que zebra acontece.', 'Running twice as much against the better side on paper. That is how upsets happen.', 'Correr el doble contra el mejor en el papel. Así se dan las sorpresas.', 'Correre il doppio contro chi è più forte sulla carta. È così che nascono le sorprese.', 'Courir deux fois plus face au favori sur le papier. C’est ainsi que naissent les surprises.'),
      X('Papel não entra em campo. Vamos ver o que entra.', 'Paper does not take the pitch. Let us see what does.', 'El papel no entra a la cancha. Veamos qué entra.', 'La carta non scende in campo. Vediamo cosa scende.', 'Le papier n’entre pas sur le terrain. Voyons ce qui entre.'),
      X('O {2} não vai gostar da piada com o papel. Clima quente para hoje.', '{2} will not enjoy the paper joke. Heated atmosphere today.', 'A {2} no le va a gustar el chiste del papel. Clima caliente para hoy.', 'Al {2} la battuta sulla carta non piacerà. Clima caldo per oggi.', '{2} n’appréciera pas la blague sur le papier. Ambiance chaude aujourd’hui.'),
      X('O favorito preocupado com você. Em noventa minutos a gente confere.', 'The favorite worried about you. In ninety minutes we will check.', 'El favorito preocupado por ti. En noventa minutos lo comprobamos.', 'La favorita preoccupata di te. Tra novanta minuti controlliamo.', 'Le favori inquiet à cause de toi. Dans quatre-vingt-dix minutes, on vérifie.'),
    ],
    advFraco: [
      X('Não tem jogo fácil. Quem pensa assim não escorrega contra time em crise.', 'No easy games. Those who think so do not slip against a struggling side.', 'No hay partido fácil. Quien piensa así no resbala contra un equipo en crisis.', 'Non ci sono partite facili. Chi la pensa così non scivola contro una squadra in crisi.', 'Pas de match facile. Ceux qui pensent ainsi ne glissent pas face à une équipe en crise.'),
      X('Obrigação de jogar bem. O resultado costuma vir atrás.', 'An obligation to play well. The result usually follows.', 'Obligación de jugar bien. El resultado suele venir detrás.', 'L’obbligo di giocare bene. Il risultato di solito arriva.', 'L’obligation de bien jouer. Le résultat suit en général.'),
      X('Obrigação declarada. Se tropeçar, você mesmo marcou quem tem que explicar.', 'Obligation declared. If you stumble, you already named who has to explain.', 'Obligación declarada. Si tropiezan, tú mismo marcaste quién debe explicar.', 'Obbligo dichiarato. Se inciampate, hai già indicato chi deve spiegare.', 'Obligation déclarée. En cas de faux pas, tu as déjà désigné qui devra s’expliquer.'),
      X('Goleada prometida. O {2} acabou de ganhar um motivo para correr.', 'A thrashing promised. {2} just got a reason to run.', 'Goleada prometida. {2} acaba de ganar un motivo para correr.', 'Goleada promessa. Il {2} ha appena trovato un motivo per correre.', 'Une raclée promise. {2} vient de trouver une raison de courir.'),
    ],
    estreia: [
      X('Chegar para somar e aprender. Boa estreia, {0}.', 'Coming to contribute and learn. Have a good debut, {0}.', 'Llegar para sumar y aprender. Buen debut, {0}.', 'Arrivare per dare una mano e imparare. Buon esordio, {0}.', 'Arriver pour apporter et apprendre. Bons débuts, {0}.'),
      X('Trabalho primeiro, o resto com o tempo. A torcida costuma ter paciência com isso.', 'Work first, the rest in time. Fans tend to be patient with that.', 'Trabajo primero, el resto con el tiempo. La hinchada suele tener paciencia con eso.', 'Prima il lavoro, il resto col tempo. I tifosi di solito hanno pazienza.', 'Le travail d’abord, le reste avec le temps. Les supporters sont souvent patients avec ça.'),
      X('Gol prometido e recado para quem não gostar. Estreia com pressão própria.', 'A goal promised and a message for the doubters. A debut with self-made pressure.', 'Gol prometido y mensaje para quien no guste. Debut con presión propia.', 'Gol promesso e messaggio a chi non gradisce. Un esordio con la pressione fatta in casa.', 'Un but promis et un message aux mécontents. Des débuts sous une pression choisie.'),
      X('O maior nome da história do clube, antes do primeiro toque. Os ídolos antigos vão assistir.', 'The biggest name in club history, before the first touch. The old idols will be watching.', 'El mayor nombre de la historia del club, antes del primer toque. Los ídolos de antes van a mirar.', 'Il nome più grande della storia del club, prima del primo tocco. Le vecchie bandiere guarderanno.', 'Le plus grand nom de l’histoire du club, avant le premier ballon. Les anciennes idoles regarderont.'),
    ],
    voltaExpulsao: [
      X('Pedir desculpas ao grupo fecha o assunto. Bom retorno.', 'Apologizing to the group closes the matter. Welcome back.', 'Pedir disculpas al grupo cierra el tema. Buen regreso.', 'Chiedere scusa al gruppo chiude la questione. Buon rientro.', 'Présenter ses excuses au groupe clôt le sujet. Bon retour.'),
      X('Cabeça fria daqui para a frente. O árbitro de hoje agradece.', 'A cool head from now on. Today’s referee thanks you.', 'Cabeza fría de aquí en adelante. El árbitro de hoy lo agradece.', 'Testa fredda d’ora in poi. L’arbitro di oggi ringrazia.', 'La tête froide désormais. L’arbitre du jour dit merci.'),
      X('Voltar de suspensão cutucando a arbitragem. O apito de hoje ouviu.', 'Back from suspension poking the referees. Today’s whistle heard it.', 'Volver de la suspensión pinchando al arbitraje. El silbato de hoy escuchó.', 'Tornare dalla squalifica punzecchiando gli arbitri. Il fischietto di oggi ha sentito.', 'Revenir de suspension en piquant les arbitres. Le sifflet du jour a entendu.'),
      X('Faria de novo e mais forte. O tribunal esportivo também assiste televisão, {0}.', 'You would do it again, harder. The disciplinary panel watches television too, {0}.', 'Lo harías de nuevo y más fuerte. El tribunal deportivo también mira televisión, {0}.', 'Lo rifaresti e più forte. Anche il giudice sportivo guarda la televisione, {0}.', 'Tu le referais, en plus fort. La commission de discipline regarde aussi la télévision, {0}.'),
    ],
    reserva: [
      X('Confiar no técnico mesmo no banco. É assim que a vaga volta.', 'Trusting the coach even from the bench. That is how the place comes back.', 'Confiar en el técnico incluso desde el banco. Así vuelve el puesto.', 'Fidarsi del mister anche dalla panchina. È così che il posto torna.', 'Faire confiance au coach même depuis le banc. C’est ainsi qu’on retrouve sa place.'),
      X('Treinar e esperar a chance. Ela costuma aparecer para quem espera assim.', 'Train and wait for the chance. It tends to come to those who wait like that.', 'Entrenar y esperar la oportunidad. Suele aparecer para quien espera así.', 'Allenarsi e aspettare l’occasione. Di solito arriva a chi aspetta così.', 'S’entraîner et attendre sa chance. Elle vient souvent à ceux qui attendent ainsi.'),
      X('Recado direto para o titular da posição. O vestiário vai ficar apertado.', 'A direct message to the starter in your position. The dressing room will feel tight.', 'Mensaje directo al titular del puesto. El vestuario va a quedar chico.', 'Messaggio diretto al titolare del ruolo. Lo spogliatoio diventerà stretto.', 'Message direct au titulaire du poste. Le vestiaire va devenir étroit.'),
      X('Falar em mudar de clube do banco de reservas. A diretoria acabou de ouvir.', 'Talking about changing clubs from the bench. The board just heard it.', 'Hablar de cambiar de club desde el banco. La directiva acaba de escuchar.', 'Parlare di cambiare club dalla panchina. La dirigenza ha appena sentito.', 'Parler de changer de club depuis le banc. La direction vient d’entendre.'),
    ],
    normalAntes: [
      X('Semana bem trabalhada. Bom jogo para vocês.', 'A well-worked week. Have a good game.', 'Semana bien trabajada. Buen partido para ustedes.', 'Una settimana lavorata bene. Buona partita a voi.', 'Une semaine bien travaillée. Bon match à vous.'),
      X('Mais um passo. Sem alarde, que é como o {1} gosta.', 'One more step. No fuss, the way {1} like it.', 'Un paso más. Sin alboroto, como le gusta a {1}.', 'Un passo in più. Senza clamore, come piace al {1}.', 'Un pas de plus. Sans bruit, comme {1} aime.'),
      X('A arbitragem nem apitou e já levou a primeira. Anotado.', 'The referees have not blown yet and already took the first shot. Noted.', 'El arbitraje ni pitó y ya recibió la primera. Anotado.', 'L’arbitro non ha ancora fischiato e si è già preso la prima. Preso nota.', 'L’arbitre n’a pas encore sifflé et il a déjà pris la première. C’est noté.'),
      X('Preparação de nascença. Então hoje não pode ter desculpa nenhuma, {0}.', 'Ready since birth. Then there can be no excuse today, {0}.', 'Preparación de nacimiento. Entonces hoy no puede haber ninguna excusa, {0}.', 'Preparazione dalla nascita. Allora oggi non può esserci nessuna scusa, {0}.', 'Une préparation de naissance. Alors aujourd’hui, aucune excuse possible, {0}.'),
    ],
    hattrick: [
      X('Três gols e a bola vai para o grupo. Os companheiros vão guardar essa.', 'Three goals and the ball goes to the group. Your teammates will remember that.', 'Tres goles y la pelota va para el grupo. Los compañeros van a guardar esa.', 'Tre gol e il pallone va al gruppo. I compagni se lo ricorderanno.', 'Trois buts et le ballon va au groupe. Les coéquipiers s’en souviendront.'),
      X('Para a família. Hoje a casa vai ter festa.', 'For the family. There will be a party at home tonight.', 'Para la familia. Hoy en casa hay fiesta.', 'Per la famiglia. Stasera a casa si fa festa.', 'Pour la famille. Ce soir, c’est la fête à la maison.'),
      X('Hat-trick dedicado a quem duvidou. Eles estão assistindo, pode ter certeza.', 'A hat-trick dedicated to the doubters. They are watching, be sure of it.', 'Hat-trick dedicado a quien dudó. Están mirando, tenlo por seguro.', 'Tripletta dedicata a chi dubitava. Stanno guardando, puoi starne certo.', 'Un triplé dédié à ceux qui doutaient. Ils regardent, sois-en sûr.'),
      X('A bola fica com você e o passe ficou sem dono. Os meias ouviram.', 'The ball stays with you and the assists go uncredited. The midfielders heard.', 'La pelota queda contigo y el pase quedó sin dueño. Los volantes escucharon.', 'Il pallone resta a te e l’assist resta senza padrone. I centrocampisti hanno sentito.', 'Le ballon reste avec toi et la passe reste sans auteur. Les milieux ont entendu.'),
    ],
    poker: [   // (8.1.1)
      X('Quatro gols divididos com o grupo. O vestiário inteiro sai daqui querendo jogar com você.', 'Four goals shared with the squad. The whole dressing room leaves wanting to play with you.', 'Cuatro goles compartidos con el grupo. Todo el vestuario sale de acá queriendo jugar contigo.', 'Quattro gol condivisi con il gruppo. Tutto lo spogliatoio esce di qui volendo giocare con te.', 'Quatre buts partagés avec le groupe. Tout le vestiaire repart avec l’envie de jouer avec toi.'),
      X('Fala de quem não se deslumbra. A diretoria gosta de ouvir isso depois de uma noite assim.', 'The words of someone who doesn’t get carried away. The board likes hearing that after a night like this.', 'Palabras de quien no se marea. A la directiva le gusta oír eso después de una noche así.', 'Parole di chi non si monta la testa. La dirigenza ama sentirlo dopo una serata così.', 'Les mots de quelqu’un qui ne s’emballe pas. La direction aime entendre ça après une soirée pareille.'),
      X('Quatro e ainda reclamou do quinto. A torcida adorou, os zagueiros da liga anotaram.', 'Four and still complaining about the fifth. The fans loved it, the league’s defenders took note.', 'Cuatro y todavía se quejó del quinto. A la hinchada le encantó, los defensores de la liga tomaron nota.', 'Quattro e si lamenta ancora del quinto. I tifosi hanno adorato, i difensori del campionato hanno preso nota.', 'Quatre et encore à se plaindre du cinquième. Les supporters ont adoré, les défenseurs du championnat ont noté.'),
      X('A piada com o goleiro vai rodar mais que os gols. Ele vai lembrar disso no returno.', 'The joke about the keeper will spread more than the goals. He’ll remember it in the return game.', 'El chiste del arquero va a circular más que los goles. Se va a acordar en la vuelta.', 'La battuta sul portiere girerà più dei gol. Se ne ricorderà al ritorno.', 'La blague sur le gardien va tourner plus que les buts. Il s’en souviendra au match retour.'),
    ],
    manita: [   // (8.1.1)
      X('Cinco gols e o mérito com o time. Essa noite vai ser contada no clube por anos.', 'Five goals and the credit to the team. This night will be told at the club for years.', 'Cinco goles y el mérito para el equipo. Esta noche se va a contar en el club por años.', 'Cinque gol e il merito alla squadra. Questa serata si racconterà al club per anni.', 'Cinq buts et le mérite pour l’équipe. On racontera cette soirée au club pendant des années.'),
      X('Calma depois de uma noite histórica. A torcida gosta ainda mais de quem fica com os pés no chão.', 'Calm after a historic night. The fans like it even more when you keep your feet on the ground.', 'Calma después de una noche histórica. A la hinchada le gusta aún más quien mantiene los pies en la tierra.', 'Calma dopo una serata storica. I tifosi amano ancora di più chi resta con i piedi per terra.', 'Du calme après une soirée historique. Les supporters aiment encore plus ceux qui gardent les pieds sur terre.'),
      X('O nome no muro virou meme e camiseta em uma hora. Os rivais também viram.', 'The name on the wall became a meme and a T-shirt within an hour. The rivals saw it too.', 'El nombre en el muro se volvió meme y camiseta en una hora. Los rivales también lo vieron.', 'Il nome sul muro è diventato meme e maglietta in un’ora. L’hanno visto anche i rivali.', 'Le nom sur le mur est devenu un mème et un t-shirt en une heure. Les rivaux l’ont vu aussi.'),
      X('Cinco gols e uma provocação. O goleiro respondeu nas redes antes de você chegar em casa.', 'Five goals and a jab. The keeper replied online before you got home.', 'Cinco goles y una provocación. El arquero respondió en las redes antes de que llegaras a casa.', 'Cinque gol e una provocazione. Il portiere ha risposto sui social prima che arrivassi a casa.', 'Cinq buts et une provocation. Le gardien a répondu sur les réseaux avant que tu rentres.'),
    ],
    golBonito: [
      X('Treino e um pouco de sorte. A torcida vai rever esse lance a semana inteira.', 'Training and a bit of luck. The fans will replay it all week.', 'Entrenamiento y algo de suerte. La hinchada va a rever esa jugada toda la semana.', 'Allenamento e un po’ di fortuna. I tifosi rivedranno l’azione tutta la settimana.', 'De l’entraînement et un peu de chance. Les supporters reverront l’action toute la semaine.'),
      X('Saiu como treinado. Lance de quem repete até dar certo.', 'It came out as trained. The move of someone who repeats until it works.', 'Salió como entrenado. Jugada de quien repite hasta que sale.', 'È uscito come in allenamento. La giocata di chi ripete finché riesce.', 'C’est sorti comme à l’entraînement. Le geste de celui qui répète jusqu’à réussir.'),
      X('O gol foi bonito. A alfinetada no goleiro vai aparecer mais que ele.', 'The goal was lovely. The dig at the keeper will get more airtime.', 'El gol fue lindo. El pinchazo al arquero va a aparecer más que el gol.', 'Il gol era bello. La frecciata al portiere finirà più in vista del gol.', 'Le but était beau. La pique au gardien fera plus de bruit que lui.'),
      X('Talento sem treino. O técnico vai querer conversar sobre essa frase.', 'Talent without training. The coach will want a word about that line.', 'Talento sin entrenamiento. El técnico va a querer hablar de esa frase.', 'Talento senza allenamento. Il mister vorrà parlare di questa frase.', 'Du talent sans entraînement. Le coach voudra discuter de cette phrase.'),
    ],
    golsPerdidos: [
      X('Assumir e prometer treino dobrado. A torcida perdoa mais fácil assim.', 'Owning it and promising double training. Fans forgive more easily that way.', 'Asumirlo y prometer doble entrenamiento. La hinchada perdona más fácil así.', 'Ammetterlo e promettere doppio allenamento. I tifosi perdonano più facilmente.', 'Assumer et promettre double entraînement. Les supporters pardonnent plus facilement.'),
      X('Faltou calma. No próximo, a bola entra.', 'Calm was missing. Next time the ball goes in.', 'Faltó calma. En el próximo, la pelota entra.', 'È mancata la calma. Alla prossima il pallone entra.', 'Il a manqué du calme. La prochaine fois, le ballon rentre.'),
      X('O gramado era o mesmo para os dois times. Essa desculpa não vai colar.', 'The pitch was the same for both teams. That excuse will not stick.', 'El césped era el mismo para los dos equipos. Esa excusa no va a pegar.', 'Il campo era lo stesso per tutte e due le squadre. Questa scusa non regge.', 'La pelouse était la même pour les deux équipes. Cette excuse ne tiendra pas.'),
      X('Então o goleiro deles foi o melhor em campo. É o que a sua frase diz.', 'So their keeper was the best on the pitch. That is what your line says.', 'Entonces el arquero de ellos fue el mejor de la cancha. Eso dice tu frase.', 'Quindi il loro portiere è stato il migliore in campo. È quello che dice la tua frase.', 'Donc leur gardien a été le meilleur sur le terrain. C’est ce que dit ta phrase.'),
    ],
    notaRuim: [
      X('Reconhecer no microfone não é fácil. O próximo jogo é a resposta.', 'Admitting it on the microphone is not easy. The next game is the answer.', 'Reconocerlo ante el micrófono no es fácil. El próximo partido es la respuesta.', 'Ammetterlo al microfono non è facile. La prossima partita è la risposta.', 'Le reconnaître au micro n’est pas facile. Le prochain match sera la réponse.'),
      X('Jogo ruim acontece. Cabeça no próximo.', 'Bad games happen. Head on the next one.', 'Partido malo pasa. Cabeza en el próximo.', 'Le partite storte capitano. Testa alla prossima.', 'Un mauvais match, ça arrive. La tête au prochain.'),
      X('A nota quem deu foi o campo, {0}. Brigar com a imprensa não muda o jogo.', 'The pitch gave the rating, {0}. Fighting the press does not change the game.', 'La nota la puso la cancha, {0}. Pelear con la prensa no cambia el partido.', 'Il voto l’ha dato il campo, {0}. Litigare con la stampa non cambia la partita.', 'C’est le terrain qui a mis la note, {0}. Se fâcher avec la presse ne change pas le match.'),
      X('O pior jogo comparado com o melhor dos outros. Os outros estão no seu vestiário.', 'Your worst compared with others’ best. The others are in your dressing room.', 'Tu peor partido comparado con el mejor de otros. Los otros están en tu vestuario.', 'La tua peggiore partita contro la migliore degli altri. Gli altri sono nel tuo spogliatoio.', 'Ton pire match comparé au meilleur des autres. Les autres sont dans ton vestiaire.'),
    ],
    notaOtima: [
      X('Melhor em campo e o mérito vai para o time. Parabéns pela atuação.', 'Best on the pitch and the credit goes to the team. Congratulations on the performance.', 'El mejor de la cancha y el mérito va para el equipo. Felicitaciones por la actuación.', 'Il migliore in campo e il merito va alla squadra. Complimenti per la prestazione.', 'Meilleur sur le terrain et le mérite va à l’équipe. Bravo pour la performance.'),
      X('Um dos melhores. Que venham outros iguais.', 'One of the best. May more like it come.', 'Uno de los mejores. Que vengan otros iguales.', 'Una delle migliori. Che ne arrivino altre così.', 'L’un des meilleurs. Qu’il y en ait d’autres pareils.'),
      X('Jogou muito, e mesmo assim sobrou para a imprensa. Anotado.', 'A great game, and the press still caught some. Noted.', 'Jugaste mucho, y aun así la prensa se llevó lo suyo. Anotado.', 'Hai giocato benissimo, e ce n’è stata lo stesso per la stampa. Preso nota.', 'Un grand match, et la presse en a pris quand même. C’est noté.'),
      X('Só aquecendo. Então a torcida vai cobrar o jogo completo na próxima.', 'Just warming up. Then the fans will expect the full game next time.', 'Solo calentando. Entonces la hinchada va a exigir el partido completo en el próximo.', 'Solo riscaldamento. Allora i tifosi pretenderanno la partita intera alla prossima.', 'Simple échauffement. Alors les supporters exigeront le match complet la prochaine fois.'),
    ],
    expulsao: [
      X('Pedido de desculpas feito. Resta cumprir a suspensão e voltar melhor.', 'Apology made. What is left is serving the ban and coming back better.', 'Disculpa hecha. Queda cumplir la suspensión y volver mejor.', 'Scuse fatte. Resta da scontare la squalifica e tornare meglio.', 'Excuses présentées. Reste à purger la suspension et revenir meilleur.'),
      X('Rever o lance e aprender. É o que o grupo espera.', 'Review the play and learn. That is what the group expects.', 'Rever la jugada y aprender. Es lo que el grupo espera.', 'Rivedere l’azione e imparare. È ciò che il gruppo si aspetta.', 'Revoir l’action et apprendre. C’est ce que le groupe attend.'),
      X('Culpar o árbitro depois do vermelho costuma aumentar a suspensão.', 'Blaming the referee after a red card tends to lengthen the ban.', 'Culpar al árbitro después de la roja suele alargar la suspensión.', 'Dare la colpa all’arbitro dopo il rosso di solito allunga la squalifica.', 'Accuser l’arbitre après un rouge allonge souvent la suspension.'),
      X('O time jogou com um a menos e a piada foi sobre o juiz. O grupo ouviu.', 'The team played a man down and the joke was about the referee. The group heard.', 'El equipo jugó con uno menos y el chiste fue sobre el árbitro. El grupo escuchó.', 'La squadra ha giocato in dieci e la battuta era sull’arbitro. Il gruppo ha sentito.', 'L’équipe a joué à dix et la blague portait sur l’arbitre. Le groupe a entendu.'),
    ],
    vitoria: [
      X('Vitória do grupo. É a frase que o técnico queria ouvir.', 'A win for the group. The line the coach wanted to hear.', 'Victoria del grupo. Es la frase que el técnico quería escuchar.', 'Vittoria del gruppo. È la frase che il mister voleva sentire.', 'Victoire du groupe. La phrase que le coach voulait entendre.'),
      X('Paciência premiada. Bom resultado para o {1}.', 'Patience rewarded. A good result for {1}.', 'Paciencia premiada. Buen resultado para {1}.', 'Pazienza premiata. Buon risultato per il {1}.', 'La patience récompensée. Bon résultat pour {1}.'),
      X('Simples assim. O {2} vai lembrar dessa frase no returno.', 'Simple as that. {2} will remember that line in the return fixture.', 'Así de simple. {2} va a recordar esa frase en la revancha.', 'Semplice così. Il {2} si ricorderà di questa frase al ritorno.', 'Aussi simple que ça. {2} se souviendra de cette phrase au retour.'),
      X('O jogo decidido por uma pessoa só, pelo que ouvi. Os outros dez também correram.', 'The game decided by one person alone, from what I hear. The other ten ran too.', 'El partido decidido por una sola persona, por lo que oí. Los otros diez también corrieron.', 'La partita decisa da una persona sola, a quanto sento. Anche gli altri dieci hanno corso.', 'Le match décidé par une seule personne, à ce que j’entends. Les dix autres ont couru aussi.'),
    ],
    empate: [
      X('Ponto somado e respeito ao adversário. Segue o campeonato.', 'A point earned and respect for the opponent. The league goes on.', 'Punto sumado y respeto al rival. Sigue el campeonato.', 'Un punto preso e rispetto per l’avversario. Il campionato continua.', 'Un point pris et du respect pour l’adversaire. Le championnat continue.'),
      X('Dava para mais, e reconhecer isso já ajuda no próximo.', 'There was more in it, and admitting that already helps next time.', 'Daba para más, y reconocerlo ya ayuda en el próximo.', 'Si poteva fare di più, e ammetterlo aiuta già alla prossima.', 'Il y avait mieux à faire, et le reconnaître aide déjà pour le prochain.'),
      X('Cobrança pública depois de um empate. Amanhã o treino começa tenso.', 'Public criticism after a draw. Tomorrow’s training starts tense.', 'Reclamo público después de un empate. Mañana el entrenamiento empieza tenso.', 'Critica pubblica dopo un pareggio. Domani l’allenamento parte teso.', 'Reproche public après un nul. L’entraînement de demain commencera tendu.'),
      X('Vexame, e a culpa é dos outros. O {2} e o seu vestiário ouviram juntos.', 'A disgrace, and it is the others’ fault. {2} and your dressing room heard together.', 'Papelón, y la culpa es de los otros. {2} y tu vestuario escucharon juntos.', 'Una figuraccia, e la colpa è degli altri. Il {2} e il tuo spogliatoio hanno sentito insieme.', 'Une honte, et c’est la faute des autres. {2} et ton vestiaire ont entendu ensemble.'),
    ],
    derrota: [
      X('Erro dividido e promessa de correção. A torcida aceita melhor a derrota assim.', 'Shared blame and a promise to fix it. Fans take defeat better that way.', 'Error compartido y promesa de corrección. La hinchada acepta mejor la derrota así.', 'Errore condiviso e promessa di correggere. I tifosi accettano meglio la sconfitta così.', 'Erreur partagée et promesse de corriger. Les supporters acceptent mieux la défaite ainsi.'),
      X('Não encaixou. Cabeça erguida e treino amanhã.', 'It did not click. Head up and training tomorrow.', 'No encajó. Cabeza en alto y entrenamiento mañana.', 'Non ha funzionato. Testa alta e allenamento domani.', 'Ça n’a pas pris. Tête haute et entraînement demain.'),
      X('O que você falou lá dentro acabou de sair daqui para fora. O técnico vai perguntar.', 'What you said in there just came out here. The coach will ask.', 'Lo que dijiste adentro acaba de salir para afuera. El técnico va a preguntar.', 'Quello che hai detto là dentro è appena uscito qui fuori. Il mister chiederà.', 'Ce que tu as dit à l’intérieur vient de sortir ici. Le coach posera la question.'),
      X('Perdeu o time, menos um jogador. Essa conta não fecha no vestiário.', 'The team lost, except one player. That sum does not add up in the dressing room.', 'Perdió el equipo, menos un jugador. Esa cuenta no cierra en el vestuario.', 'Ha perso la squadra, tranne un giocatore. Questo conto nello spogliatoio non torna.', 'L’équipe a perdu, sauf un joueur. Ce calcul ne tient pas dans le vestiaire.'),
    ],
    derrotaZona: [
      X('União e luta. É o que a torcida ainda tem para se agarrar.', 'Unity and fight. It is what the fans still have to hold on to.', 'Unión y lucha. Es lo que le queda a la hinchada para agarrarse.', 'Unità e lotta. È ciò a cui i tifosi possono ancora aggrapparsi.', 'Unité et combat. C’est ce à quoi les supporters peuvent encore s’accrocher.'),
      X('Ainda tem jogo. Enquanto a conta fechar, dá para acreditar.', 'There are games left. While the maths works, belief is allowed.', 'Todavía hay partidos. Mientras den las cuentas, se puede creer.', 'Ci sono ancora partite. Finché i conti tornano, si può crederci.', 'Il reste des matchs. Tant que le calcul tient, on peut y croire.'),
      X('Na zona, dizer que a responsabilidade não é sua pesa mais que a derrota.', 'In the drop zone, saying the responsibility is not yours weighs more than the defeat.', 'En la zona, decir que la responsabilidad no es tuya pesa más que la derrota.', 'In zona retrocessione, dire che la responsabilità non è tua pesa più della sconfitta.', 'Dans la zone rouge, dire que la responsabilité n’est pas la tienne pèse plus que la défaite.'),
      X('Mandar companheiro pedir para sair, com o time afundando. O clima piorou agora.', 'Telling teammates to ask out, with the team sinking. The mood just got worse.', 'Mandar a los compañeros a pedir salir, con el equipo hundiéndose. El clima empeoró ahora.', 'Dire ai compagni di chiedere la cessione, con la squadra che affonda. Il clima è appena peggiorato.', 'Dire aux coéquipiers de demander à partir, alors que l’équipe coule. L’ambiance vient d’empirer.'),
    ],
    vitoriaClassico: [
      X('Dedicado à torcida. Hoje a cidade tem dono.', 'Dedicated to the fans. Today the city has an owner.', 'Dedicado a la hinchada. Hoy la ciudad tiene dueño.', 'Dedicata ai tifosi. Oggi la città ha un padrone.', 'Dédiée aux supporters. Aujourd’hui la ville a un maître.'),
      X('Festa na cidade. Aproveitem, que clássico vencido dura a semana toda.', 'A party in town. Enjoy it, a derby win lasts all week.', 'Fiesta en la ciudad. Disfruten, que un clásico ganado dura toda la semana.', 'Festa in città. Godetevela, un derby vinto dura tutta la settimana.', 'La fête en ville. Profitez, un derby gagné dure toute la semaine.'),
      X('O {2} saiu calado, mas guarda frase. O próximo clássico já começou.', '{2} left quietly, but they keep quotes. The next derby has already begun.', '{2} se fue callado, pero guarda frases. El próximo clásico ya empezó.', 'Il {2} è uscito in silenzio, ma le frasi se le segna. Il prossimo derby è già cominciato.', '{2} est parti en silence, mais il garde les phrases. Le prochain derby a déjà commencé.'),
      X('Rotina contra o maior rival. Essa vai estar no telão deles na próxima.', 'Routine against the biggest rival. That will be on their big screen next time.', 'Rutina contra el mayor rival. Eso va a estar en la pantalla de ellos la próxima.', 'Routine contro il rivale di sempre. Questa finirà sul loro maxischermo la prossima volta.', 'La routine face au grand rival. Ça passera sur leur écran géant la prochaine fois.'),
    ],
    derrotaClassico: [
      X('Pedir desculpas à torcida depois de clássico perdido. Ela vai cobrar a volta.', 'Apologizing to the fans after a lost derby. They will demand the return.', 'Pedir disculpas a la hinchada tras un clásico perdido. Va a exigir la revancha.', 'Chiedere scusa ai tifosi dopo un derby perso. Pretenderanno la rivincita.', 'S’excuser auprès des supporters après un derby perdu. Ils exigeront la revanche.'),
      X('Clássico tem volta. A data já está marcada na cabeça de todo mundo.', 'Derbies have a return leg. The date is already marked in everyone’s head.', 'El clásico tiene revancha. La fecha ya está marcada en la cabeza de todos.', 'Il derby ha un ritorno. La data è già segnata nella testa di tutti.', 'Un derby a son match retour. La date est déjà cochée dans toutes les têtes.'),
      X('Dizer quem suou e quem não suou, depois de perder o clássico. O grupo vai reagir.', 'Saying who sweated and who did not, after losing the derby. The group will react.', 'Decir quién sudó y quién no, después de perder el clásico. El grupo va a reaccionar.', 'Dire chi ha sudato e chi no, dopo aver perso il derby. Il gruppo reagirà.', 'Dire qui a mouillé le maillot et qui ne l’a pas fait, après un derby perdu. Le groupe réagira.'),
      X('Não dói nada. A torcida, que sentiu, não vai gostar de ouvir isso.', 'It does not hurt at all. The fans, who did feel it, will not like hearing that.', 'No duele nada. A la hinchada, que sí lo sintió, no le va a gustar escuchar eso.', 'Non fa male per niente. Ai tifosi, che l’hanno sentita, non piacerà sentirlo.', 'Ça ne fait pas mal du tout. Les supporters, eux, l’ont senti et n’aimeront pas l’entendre.'),
    ],
    namoro: [
      X('Confirmado, e com educação. A gente respeita a vida em casa.', 'Confirmed, and politely. We respect life at home.', 'Confirmado, y con educación. Respetamos la vida en casa.', 'Confermato, e con garbo. Rispettiamo la vita di casa.', 'Confirmé, et avec élégance. On respecte la vie à la maison.'),
      X('Estão bem, então. Voltemos ao futebol, como pediu.', 'All good, then. Back to football, as you asked.', 'Están bien, entonces. Volvamos al fútbol, como pediste.', 'State bene, allora. Torniamo al calcio, come hai chiesto.', 'Tout va bien, alors. Revenons au football, comme demandé.'),
      X('Opa. A cidade pergunta, eu só repasso. Não precisa morder.', 'Whoa. The city asks, I only pass it on. No need to bite.', 'Epa. La ciudad pregunta, yo solo transmito. No hace falta morder.', 'Ehi. La città chiede, io riferisco soltanto. Non serve mordere.', 'Holà. La ville demande, je ne fais que transmettre. Pas besoin de mordre.'),
      X('Confirmou e ainda provocou a cidade inteira. {5} vai ter o que explicar na padaria.', 'Confirmed it and teased the whole town too. {5} will have explaining to do at the bakery.', 'Lo confirmaste y encima provocaste a toda la ciudad. {5} va a tener que dar explicaciones en la panadería.', 'Hai confermato e pure provocato tutta la città. {5} dovrà dare spiegazioni dal panettiere.', 'Confirmé, et toute la ville provoquée au passage. {5} aura des explications à donner à la boulangerie.'),
    ],
    cidade: [
      X('Não esquecer de onde veio. A cidadezinha vai gostar de ouvir.', 'Not forgetting where you came from. The little town will love hearing that.', 'No olvidar de dónde vienes. Al pueblito le va a gustar escucharlo.', 'Non dimenticare da dove vieni. Al paesino farà piacere sentirlo.', 'Ne pas oublier d’où l’on vient. La petite ville aimera l’entendre.'),
      X('Ônibus na hora e nenhuma reclamação. Pouca gente no futebol diz isso.', 'A bus on time and no complaints. Few people in football say that.', 'Colectivo puntual y ninguna queja. Poca gente en el fútbol dice eso.', 'Autobus puntuale e nessuna lamentela. Pochi nel calcio lo dicono.', 'Un bus à l’heure et aucune plainte. Peu de gens dans le football disent ça.'),
      X('Calma, a matéria é sobre você. O ponto de ônibus só entrou de carona.', 'Easy, the story is about you. The bus stop is only along for the ride.', 'Tranquilo, la nota es sobre ti. La parada solo vino de acompañante.', 'Calma, il pezzo è su di te. La fermata è venuta solo a rimorchio.', 'Du calme, le sujet, c’est toi. L’arrêt de bus n’est là qu’en passager.'),
      X('Carro importado prometido. Os vizinhos do ponto de ônibus vão cobrar a carona.', 'An imported car promised. The neighbors at the bus stop will ask for a lift.', 'Auto importado prometido. Los vecinos de la parada van a pedir que los lleves.', 'Auto d’importazione promessa. I vicini della fermata chiederanno un passaggio.', 'Voiture importée promise. Les voisins de l’arrêt de bus demanderont à être déposés.'),
    ],
    polemica: [
      X('Voltar atrás e pedir desculpas em público. O assunto morre aqui.', 'Taking it back and apologizing in public. The matter ends here.', 'Dar marcha atrás y pedir disculpas en público. El tema muere aquí.', 'Fare marcia indietro e scusarsi in pubblico. La questione finisce qui.', 'Revenir en arrière et s’excuser en public. Le sujet s’arrête ici.'),
      X('Exagero reconhecido e conversa feita. Página virada.', 'Exaggeration admitted and the talk had. Page turned.', 'Exageración reconocida y charla hecha. Página dada vuelta.', 'Esagerazione ammessa e chiarimento fatto. Pagina voltata.', 'Exagération reconnue et discussion faite. Page tournée.'),
      X('Cada palavra mantida. Então a história ganha mais uma semana.', 'Every word stands. Then the story gets another week.', 'Cada palabra se mantiene. Entonces la historia gana otra semana.', 'Ogni parola confermata. Allora la storia si guadagna un’altra settimana.', 'Chaque mot maintenu. L’histoire gagne donc une semaine de plus.'),
      X('Mantém e pioraria. O clube vai querer falar com você antes da próxima entrevista.', 'Stands by it and would go further. The club will want a word before the next interview.', 'Lo mantienes y lo empeorarías. El club va a querer hablar contigo antes de la próxima entrevista.', 'Confermi e rincareresti. Il club vorrà parlarti prima della prossima intervista.', 'Tu maintiens et tu irais plus loin. Le club voudra te parler avant la prochaine interview.'),
    ],
    colTitulo: [
      X('Do roupeiro ao presidente. O clube inteiro vai guardar essa resposta.', 'From the kit man to the president. The whole club will keep that answer.', 'Del utilero al presidente. Todo el club va a guardar esa respuesta.', 'Dal magazziniere al presidente. Tutto il club si terrà questa risposta.', 'De l’intendant au président. Tout le club gardera cette réponse.'),
      X('Um ano de trabalho e a taça no fim. Boas férias, campeões.', 'A year of work and the trophy at the end. Enjoy the break, champions.', 'Un año de trabajo y la copa al final. Buenas vacaciones, campeones.', 'Un anno di lavoro e la coppa alla fine. Buone vacanze, campioni.', 'Une année de travail et le trophée au bout. Bonnes vacances, champions.'),
      X('Título no armário e recado para quem discordava. A festa tem endereço.', 'A title in the cabinet and a message for those who disagreed. The party has an address.', 'Título en la vitrina y mensaje para quien no estaba de acuerdo. La fiesta tiene dirección.', 'Titolo in bacheca e messaggio a chi non era d’accordo. La festa ha un indirizzo.', 'Un titre dans la vitrine et un message à ceux qui doutaient. La fête a une adresse.'),
      X('O primeiro de muitos, e todos por sua causa. O elenco campeão está logo ali ouvindo.', 'The first of many, all because of you. The title-winning squad is right there listening.', 'El primero de muchos, y todos por ti. El plantel campeón está ahí al lado escuchando.', 'Il primo di tanti, e tutti per merito tuo. La rosa campione è lì che ascolta.', 'Le premier d’une longue série, et tous grâce à toi. L’effectif champion est juste là, il écoute.'),
    ],
    colAcesso: [
      X('Subir e chegar aprendendo. A elite costuma respeitar quem pensa assim.', 'Going up and arriving ready to learn. The top flight tends to respect that.', 'Subir y llegar aprendiendo. La élite suele respetar a quien piensa así.', 'Salire e arrivare per imparare. La massima serie di solito rispetta chi la pensa così.', 'Monter et arriver pour apprendre. L’élite respecte en général ceux qui pensent ainsi.'),
      X('Trabalho e campo. A resposta de verdade vem na primeira rodada.', 'Work and the pitch. The real answer comes on matchday one.', 'Trabajo y cancha. La respuesta de verdad llega en la primera fecha.', 'Lavoro e campo. La risposta vera arriva alla prima giornata.', 'Du travail et du terrain. La vraie réponse viendra à la première journée.'),
      X('A Série A foi avisada. Os zagueiros de lá também leem jornal.', 'The top flight has been warned. Its defenders read the papers too.', 'La Serie A quedó avisada. Los defensores de allá también leen el diario.', 'La Serie A è avvisata. Anche i difensori di lassù leggono i giornali.', 'La Série A est prévenue. Ses défenseurs lisent aussi les journaux.'),
      X('O maior reforço do ano se apresentou sozinho. A elite vai conferir.', 'The signing of the year introduced itself. The top flight will check.', 'El mayor refuerzo del año se presentó solo. La élite lo va a comprobar.', 'Il rinforzo dell’anno si è presentato da solo. La massima serie controllerà.', 'La recrue de l’année s’est présentée toute seule. L’élite vérifiera.'),
    ],
    colRebaixamento: [
      X('Assumir a culpa e ficar para ajudar a voltar. A torcida precisava disso hoje.', 'Owning the blame and staying to help come back. The fans needed that today.', 'Asumir la culpa y quedarse para ayudar a volver. La hinchada necesitaba eso hoy.', 'Prendersi la colpa e restare per aiutare a tornare su. I tifosi oggi ne avevano bisogno.', 'Assumer la faute et rester pour aider à remonter. Les supporters en avaient besoin aujourd’hui.'),
      X('Analisar com calma. A torcida vai querer mais do que calma, mas é um começo.', 'Analysing calmly. The fans will want more than calm, but it is a start.', 'Analizar con calma. La hinchada va a querer más que calma, pero es un comienzo.', 'Analizzare con calma. I tifosi vorranno più della calma, ma è un inizio.', 'Analyser calmement. Les supporters voudront plus que du calme, mais c’est un début.'),
      X('O time caiu e a sua parte estava feita. Os outros vão responder, pode esperar.', 'The team went down and your part was done. The others will answer, count on it.', 'El equipo descendió y tu parte estaba hecha. Los otros van a responder, espéralo.', 'La squadra è retrocessa e la tua parte era fatta. Gli altri risponderanno, puoi contarci.', 'L’équipe est descendue et ta part était faite. Les autres répondront, compte là-dessus.'),
      X('Zero de culpa num rebaixamento. Essa frase vai seguir você por muito tempo, {0}.', 'Zero blame in a relegation. That line will follow you for a long time, {0}.', 'Cero culpa en un descenso. Esa frase te va a seguir mucho tiempo, {0}.', 'Zero colpe in una retrocessione. Questa frase ti seguirà a lungo, {0}.', 'Zéro faute dans une relégation. Cette phrase te suivra longtemps, {0}.'),
    ],
    colBoa: [
      X('Ajudar mais o time depois de uma temporada dessas. Meta difícil de criticar.', 'Helping the team more after a season like that. A hard goal to criticise.', 'Ayudar más al equipo después de una temporada así. Una meta difícil de criticar.', 'Aiutare di più la squadra dopo una stagione così. Un obiettivo difficile da criticare.', 'Aider davantage l’équipe après une telle saison. Un objectif difficile à critiquer.'),
      X('Repetir e superar. O número deste ano fica de régua.', 'Repeat and surpass. This year’s number is the yardstick.', 'Repetir y superar. El número de este año queda como vara.', 'Ripetere e superare. Il numero di quest’anno resta come metro.', 'Répéter et dépasser. Le chiffre de cette année sert de mètre étalon.'),
      X('O dobro, e com menos gente atrapalhando. Os companheiros acabaram de se ouvir nessa frase.', 'Double, with fewer people in the way. Your teammates just heard themselves in that line.', 'El doble, y con menos gente estorbando. Los compañeros acaban de escucharse en esa frase.', 'Il doppio, e con meno gente tra i piedi. I compagni si sono appena riconosciuti in questa frase.', 'Le double, avec moins de gens dans les pattes. Les coéquipiers viennent de se reconnaître dans cette phrase.'),
      X('Recorde do clube e do país. Vou guardar a gravação para dezembro que vem.', 'Club record and national record. I will keep the recording for next December.', 'Récord del club y del país. Voy a guardar la grabación para el próximo diciembre.', 'Record del club e del paese. Mi tengo la registrazione per il prossimo dicembre.', 'Record du club et du pays. Je garde l’enregistrement pour décembre prochain.'),
    ],
    colRuim: [
      X('Começar por você mesmo. É a resposta que encerra a cobrança.', 'Starting with yourself. That is the answer that ends the criticism.', 'Empezar por ti. Es la respuesta que cierra el reclamo.', 'Cominciare da te. È la risposta che chiude le critiche.', 'Commencer par toi-même. C’est la réponse qui met fin aux critiques.'),
      X('Férias para recarregar. Na volta, a temporada cobra.', 'A break to recharge. On your return, the season will ask.', 'Vacaciones para recargar. A la vuelta, la temporada exige.', 'Vacanze per ricaricare. Al ritorno, la stagione presenterà il conto.', 'Des vacances pour recharger. Au retour, la saison demandera des comptes.'),
      X('A culpa foi para o esquema. O técnico está sentado bem aí do seu lado.', 'The blame went to the system. The coach is sitting right next to you.', 'La culpa fue para el esquema. El técnico está sentado ahí a tu lado.', 'La colpa è andata al modulo. Il mister è seduto proprio accanto a te.', 'La faute est allée au système. Le coach est assis juste à côté de toi.'),
      X('Mudar de clube, dito na sala de imprensa do clube. A diretoria está no fundo da sala.', 'Changing clubs, said in the club’s press room. The board is at the back of the room.', 'Cambiar de club, dicho en la sala de prensa del club. La directiva está al fondo de la sala.', 'Cambiare club, detto nella sala stampa del club. La dirigenza è in fondo alla sala.', 'Changer de club, dit dans la salle de presse du club. La direction est au fond de la salle.'),
    ],
    colTorcida: [
      X('Agradecimento simples e direto. A arquibancada vai devolver.', 'A simple, direct thank-you. The stands will give it back.', 'Agradecimiento simple y directo. La tribuna lo va a devolver.', 'Un grazie semplice e diretto. Gli spalti lo restituiranno.', 'Un merci simple et direct. Les tribunes le rendront.'),
      X('Um convite e uma promessa de retribuir em campo. Fica registrado.', 'An invitation and a promise to repay on the pitch. On the record.', 'Una invitación y una promesa de retribuir en la cancha. Queda registrado.', 'Un invito e una promessa di ricambiare in campo. Resta agli atti.', 'Une invitation et la promesse de rendre sur le terrain. C’est enregistré.'),
      X('A torcida encheu o estádio e ouviu que foi por sua causa. Nem todos vão concordar.', 'The fans filled the ground and heard it was because of you. Not all will agree.', 'La hinchada llenó el estadio y escuchó que fue por ti. No todos van a estar de acuerdo.', 'I tifosi hanno riempito lo stadio e si sono sentiti dire che era per te. Non tutti saranno d’accordo.', 'Les supporters ont rempli le stade et ont entendu que c’était grâce à toi. Tous ne seront pas d’accord.'),
      X('Show prometido. Ano que vem o ingresso vai vir com essa frase impressa.', 'A show promised. Next year’s ticket will come with that line printed on it.', 'Show prometido. El año que viene la entrada va a venir con esa frase impresa.', 'Spettacolo promesso. L’anno prossimo il biglietto avrà questa frase stampata.', 'Du spectacle promis. L’an prochain, le billet portera cette phrase imprimée.'),
    ],
    colPosicao: [
      X('Nota dividida com o grupo e espaço para crescer. Resposta de quem fica.', 'A grade shared with the group and room to grow. The answer of someone who stays.', 'Nota compartida con el grupo y espacio para crecer. Respuesta de quien se queda.', 'Voto diviso col gruppo e margine per crescere. La risposta di chi resta.', 'Une note partagée avec le groupe et de la marge pour progresser. La réponse de quelqu’un qui reste.'),
      X('Altos e baixos, nota justa. A tabela concorda.', 'Ups and downs, a fair grade. The table agrees.', 'Altibajos, nota justa. La tabla está de acuerdo.', 'Alti e bassi, voto giusto. La classifica è d’accordo.', 'Des hauts et des bas, une note juste. Le classement est d’accord.'),
      X('Dez para você e silêncio sobre os outros. O silêncio também é uma nota.', 'Ten for you and silence about the others. Silence is a grade too.', 'Diez para ti y silencio sobre los demás. El silencio también es una nota.', 'Dieci a te e silenzio sugli altri. Anche il silenzio è un voto.', 'Dix pour toi et silence sur les autres. Le silence est aussi une note.'),
      X('A régua falou. A classificação final, que mede todo mundo, ficou onde ficou.', 'The yardstick has spoken. The final table, which measures everyone, ended where it ended.', 'Habló la vara. La tabla final, que mide a todos, quedó donde quedó.', 'Il metro ha parlato. La classifica finale, che misura tutti, è rimasta dov’è.', 'Le mètre étalon a parlé. Le classement final, qui mesure tout le monde, est resté où il est.'),
    ],
    aEstreia: [
      X('Jogar por quem ajudou a chegar. Boa estreia na elite, {0}.', 'Playing for those who helped you get here. Have a good top-flight debut, {0}.', 'Jugar por quienes ayudaron a llegar. Buen debut en la élite, {0}.', 'Giocare per chi ti ha aiutato ad arrivare. Buon esordio nella massima serie, {0}.', 'Jouer pour ceux qui t’ont aidé à arriver. Bons débuts dans l’élite, {0}.'),
      X('A bola é a mesma e o estádio é maior. Boa sorte lá dentro.', 'Same ball, bigger stadium. Good luck in there.', 'La pelota es la misma y el estadio es más grande. Suerte ahí adentro.', 'Il pallone è lo stesso e lo stadio è più grande. In bocca al lupo là dentro.', 'Le ballon est le même et le stade est plus grand. Bonne chance là-dedans.'),
      X('Estreia com recado para quem duvidou. Eles vão estar de olho em cada toque.', 'A debut with a message for the doubters. They will watch every touch.', 'Debut con mensaje para quien dudó. Van a estar atentos a cada toque.', 'Esordio con messaggio a chi dubitava. Guarderanno ogni tocco.', 'Des débuts avec un message aux sceptiques. Ils surveilleront chaque ballon.'),
      X('A Série A estreando com você. Os veteranos da liga vão querer conferir de perto.', 'The top flight making its debut with you. The league veterans will want a close look.', 'La Serie A debutando contigo. Los veteranos de la liga van a querer verlo de cerca.', 'La Serie A che esordisce con te. I veterani del campionato vorranno vedere da vicino.', 'La Série A qui débute avec toi. Les vétérans du championnat voudront voir ça de près.'),
    ],
    aG6: [
      X('Sonhar com trabalho a cada rodada. É assim que a vaga chega.', 'Dreaming with work each round. That is how the berth arrives.', 'Soñar con trabajo en cada fecha. Así llega el cupo.', 'Sognare lavorando a ogni giornata. È così che arriva il posto.', 'Rêver en travaillant à chaque journée. C’est ainsi que la place arrive.'),
      X('Um jogo de cada vez. O G6 é apertado e a calma ajuda.', 'One game at a time. The top six is tight and calm helps.', 'Un partido a la vez. El G6 está apretado y la calma ayuda.', 'Una partita alla volta. Le prime sei sono vicine e la calma aiuta.', 'Un match à la fois. Le top 6 est serré et le calme aide.'),
      X('Vaga e ponto. Os outros cinco do G6 também querem, e agora sabem do recado.', 'The berth, full stop. The other five in the top six want it too, and now they know.', 'El cupo y punto. Los otros cinco del G6 también lo quieren, y ahora saben del mensaje.', 'Il posto e basta. Lo vogliono anche le altre cinque, e ora sanno del messaggio.', 'La place, point. Les cinq autres du top 6 la veulent aussi, et maintenant ils sont au courant.'),
      X('Comemoração marcada na América antes da vaga. O continente costuma cobrar caro.', 'A continental celebration planned before the berth. The continent tends to charge dearly.', 'Festejo marcado en América antes del cupo. El continente suele cobrar caro.', 'Festa fissata in Sudamerica prima del posto. Il continente di solito presenta un conto salato.', 'Une fête prévue sur le continent avant la qualification. Le continent fait souvent payer cher.'),
    ],
    aArtilharia: [
      X('Os gols são do time. Artilheiro que fala assim recebe mais bola.', 'The goals belong to the team. A scorer who talks like that gets more service.', 'Los goles son del equipo. Goleador que habla así recibe más pelotas.', 'I gol sono della squadra. Un bomber che parla così riceve più palloni.', 'Les buts sont à l’équipe. Un buteur qui parle ainsi reçoit plus de ballons.'),
      X('O clube em primeiro lugar. A artilharia vem de brinde.', 'The club first. The golden boot comes as a bonus.', 'El club primero. El goleo viene de regalo.', 'Prima il club. La classifica marcatori arriva in omaggio.', 'Le club d’abord. Le titre de meilleur buteur vient en prime.'),
      X('Obrigação de ser artilheiro. Os outros goleadores acabaram de ganhar um alvo.', 'An obligation to be top scorer. The other strikers just gained a target.', 'Obligación de ser goleador. Los otros goleadores acaban de ganar un blanco.', 'L’obbligo di essere capocannoniere. Gli altri bomber hanno appena trovato un bersaglio.', 'L’obligation d’être meilleur buteur. Les autres buteurs viennent de trouver une cible.'),
      X('Nome no troféu antes do fim. Os zagueiros da liga vão marcar você mais de perto.', 'A name on the trophy before the end. The league’s defenders will mark you tighter.', 'Nombre en el trofeo antes del final. Los defensores de la liga te van a marcar más de cerca.', 'Nome sul trofeo prima della fine. I difensori del campionato ti marcheranno più stretto.', 'Un nom sur le trophée avant la fin. Les défenseurs du championnat te marqueront de plus près.'),
    ],
    aSelecao: [
      X('Sonho de criança e pé no clube. O técnico da seleção gosta de ouvir isso.', 'A childhood dream with feet at the club. The national coach likes hearing that.', 'Sueño de niño y los pies en el club. Al técnico de la selección le gusta escuchar eso.', 'Sogno da bambini e piedi nel club. Al ct piace sentirlo.', 'Un rêve d’enfant et les pieds au club. Le sélectionneur aime entendre ça.'),
      X('Cabeça no jogo de hoje. É o melhor recado para quem convoca.', 'Head on today’s game. The best message for whoever picks the squad.', 'Cabeza en el partido de hoy. Es el mejor mensaje para quien convoca.', 'Testa alla partita di oggi. È il miglior messaggio per chi convoca.', 'La tête au match du jour. C’est le meilleur message pour celui qui sélectionne.'),
      X('O problema é dele. Técnico de seleção costuma ter boa memória para frase assim.', 'His problem. National coaches tend to remember lines like that.', 'El problema es de él. Los técnicos de selección suelen tener buena memoria para frases así.', 'Il problema è suo. I ct di solito hanno buona memoria per frasi così.', 'C’est son problème. Les sélectionneurs ont souvent bonne mémoire pour ce genre de phrase.'),
      X('Agenda cheia para a seleção. Vamos ver se a lista concorda.', 'A full diary for the national team. Let us see whether the list agrees.', 'Agenda llena para la selección. Veamos si la lista está de acuerdo.', 'Agenda piena per la nazionale. Vediamo se la lista è d’accordo.', 'Agenda rempli pour la sélection. Voyons si la liste est d’accord.'),
    ],
    aExterior: [
      X('Tudo passa pelo clube. A diretoria agradece e a torcida respira.', 'Everything goes through the club. The board is grateful and the fans breathe.', 'Todo pasa por el club. La directiva agradece y la hinchada respira.', 'Tutto passa dal club. La dirigenza ringrazia e i tifosi respirano.', 'Tout passe par le club. La direction remercie et les supporters respirent.'),
      X('Empresário cuida, você joga. Resposta de quem não quer barulho.', 'The agent handles it, you play. The answer of someone who wants no noise.', 'El representante se ocupa, tú juegas. Respuesta de quien no quiere ruido.', 'Il procuratore se ne occupa, tu giochi. La risposta di chi non vuole rumore.', 'L’agent s’en occupe, toi tu joues. La réponse de quelqu’un qui ne veut pas de bruit.'),
      X('Uma porta aberta e um recado sobre valorização. A diretoria anotou as duas coisas.', 'An open door and a message about being valued. The board noted both.', 'Una puerta abierta y un mensaje sobre valoración. La directiva anotó las dos cosas.', 'Una porta aperta e un messaggio sul riconoscimento. La dirigenza ha annotato entrambe le cose.', 'Une porte ouverte et un message sur la reconnaissance. La direction a noté les deux.'),
      X('A Europa atrasada e você de malas prontas. A torcida do {1} não vai gostar de ler isso.', 'Europe running late and your bags packed. The {1} fans will not enjoy reading that.', 'Europa atrasada y tú con las valijas listas. A la hinchada de {1} no le va a gustar leer eso.', 'L’Europa in ritardo e tu con le valigie pronte. Ai tifosi del {1} non piacerà leggerlo.', 'L’Europe en retard et tes valises prêtes. Les supporters de {1} n’aimeront pas lire ça.'),
    ],
    aGigante: [
      X('Frio na barriga e respeito pela história. Bom jogo diante de um gigante.', 'Butterflies and respect for the history. Have a good game against a giant.', 'Cosquilleo y respeto por la historia. Buen partido ante un gigante.', 'Farfalle nello stomaco e rispetto per la storia. Buona partita contro una grande.', 'Le trac et le respect de l’histoire. Bon match face à un géant.'),
      X('Passa no primeiro toque. Então capricha nele.', 'It goes away with the first touch. So make it a good one.', 'Se pasa con el primer toque. Entonces hazlo bien.', 'Passa al primo tocco. Allora fallo bene.', 'Ça passe au premier ballon. Alors soigne-le.'),
      X('Onze contra onze, sem peso de camisa. O {2} vai querer mostrar o contrário.', 'Eleven against eleven, no weight in the shirt. {2} will want to prove otherwise.', 'Once contra once, sin peso de camiseta. {2} va a querer mostrar lo contrario.', 'Undici contro undici, senza il peso della maglia. Il {2} vorrà dimostrare il contrario.', 'Onze contre onze, sans le poids du maillot. {2} voudra prouver le contraire.'),
      X('Um gigante novo anunciado na casa do gigante antigo. O estádio vai responder.', 'A new giant announced in the old giant’s home. The stadium will answer.', 'Un gigante nuevo anunciado en la casa del gigante de siempre. El estadio va a responder.', 'Un nuovo gigante annunciato in casa di quello vecchio. Lo stadio risponderà.', 'Un nouveau géant annoncé chez l’ancien. Le stade répondra.'),
    ],
    aGol1: [
      X('Para a família e para quem deu a primeira bola. Que venham os próximos.', 'For the family and whoever gave you the first ball. May more follow.', 'Para la familia y para quien dio la primera pelota. Que vengan los próximos.', 'Per la famiglia e per chi ti ha dato il primo pallone. Che ne arrivino altri.', 'Pour la famille et pour celui qui t’a donné ton premier ballon. Que d’autres suivent.'),
      X('Dedicado à torcida. O primeiro a gente nunca esquece.', 'Dedicated to the fans. You never forget the first one.', 'Dedicado a la hinchada. El primero nunca se olvida.', 'Dedicato ai tifosi. Il primo non si scorda mai.', 'Dédié aux supporters. Le premier, on ne l’oublie jamais.'),
      X('Primeiro gol com endereço certo. Quem duvidou recebeu o recado.', 'A first goal with a clear address. The doubters got the message.', 'Primer gol con dirección exacta. Quien dudó recibió el mensaje.', 'Primo gol con destinatario preciso. Chi dubitava ha ricevuto il messaggio.', 'Un premier but avec une adresse précise. Les sceptiques ont reçu le message.'),
      X('O primeiro gol na elite ficou só com você. O autor do passe está esperando o abraço.', 'The first top-flight goal stayed with you alone. Whoever made the pass is waiting for the hug.', 'El primer gol en la élite quedó solo contigo. El autor del pase está esperando el abrazo.', 'Il primo gol nella massima serie è rimasto solo a te. Chi ha fatto l’assist aspetta l’abbraccio.', 'Le premier but dans l’élite est resté pour toi seul. Le passeur attend son accolade.'),
    ],
    aViral: [
      X('O país inteiro vendo o gol e o mérito vai para o passe. Bonito também.', 'The whole country watching the goal and the credit goes to the pass. Lovely too.', 'Todo el país viendo el gol y el mérito va para el pase. Lindo también.', 'Tutto il paese guarda il gol e il merito va all’assist. Bello anche questo.', 'Tout le pays regarde le but et le mérite va à la passe. Beau geste aussi.'),
      X('Vai ver no ônibus. Aproveita, que gol assim não sai todo dia.', 'You will watch it on the bus. Enjoy it, goals like that do not come every day.', 'Lo vas a ver en el colectivo. Disfrútalo, que un gol así no sale todos los días.', 'Lo vedrai sul pullman. Goditelo, un gol così non capita tutti i giorni.', 'Tu le verras dans le bus. Profites-en, un but pareil n’arrive pas tous les jours.'),
      X('O gol viralizou e o recado foi junto. Os críticos estão marcados no vídeo.', 'The goal went viral and the message went with it. The critics are tagged in the video.', 'El gol se hizo viral y el mensaje fue con él. Los críticos están etiquetados en el video.', 'Il gol è diventato virale e il messaggio con lui. I critici sono taggati nel video.', 'Le but est devenu viral et le message avec. Les critiques sont identifiés dans la vidéo.'),
      X('Promessa de mais. As redes cobram rápido quando o próximo demora.', 'A promise of more. Social media is quick to ask when the next one is slow.', 'Promesa de más. Las redes reclaman rápido cuando el próximo se demora.', 'Promessa di altri. I social fanno presto a chiedere quando il prossimo tarda.', 'La promesse d’en voir d’autres. Les réseaux réclament vite quand le suivant tarde.'),
    ],
    aZebra: [
      X('Vencer o favorito e ainda chamar ele de favorito. Humildade de quem vai longe.', 'Beating the favorite and still calling them favorite. The humility of those who go far.', 'Ganarle al favorito y seguir llamándolo favorito. Humildad de quien llega lejos.', 'Battere la favorita e chiamarla ancora favorita. L’umiltà di chi va lontano.', 'Battre le favori et l’appeler encore favori. L’humilité de ceux qui vont loin.'),
      X('Jogar com qualquer um e manter. A segunda parte é a mais difícil.', 'Play anyone and keep it up. The second part is the hardest.', 'Jugarle a cualquiera y mantenerlo. La segunda parte es la más difícil.', 'Giocarsela con chiunque e continuare. La seconda parte è la più difficile.', 'Jouer contre n’importe qui et tenir. La deuxième partie est la plus difficile.'),
      X('Favorito só no papel. O {2} vai guardar essa para o returno.', 'Favorite only on paper. {2} will keep that one for the return fixture.', 'Favorito solo en el papel. {2} va a guardar esa para la revancha.', 'Favorita solo sulla carta. Il {2} se la terrà per il ritorno.', 'Favori seulement sur le papier. {2} gardera celle-là pour le retour.'),
      X('O favoritismo mudou de dono em uma frase. Agora todo jogo vai ser contra você.', 'The favorite tag changed hands in one line. Now every game will be against you.', 'El favoritismo cambió de dueño en una frase. Ahora cada partido va a ser contra ti.', 'Il ruolo di favorita ha cambiato padrone in una frase. Ora ogni partita sarà contro di te.', 'Le statut de favori a changé de main en une phrase. Désormais, chaque match sera contre toi.'),
    ],
    aProtesto: [
      X('Dar razão à torcida no meio do protesto. É o primeiro passo para ela voltar.', 'Agreeing with the fans mid-protest. It is the first step to win them back.', 'Darle la razón a la hinchada en pleno reclamo. Es el primer paso para que vuelva.', 'Dare ragione ai tifosi nel pieno della contestazione. È il primo passo per riaverli.', 'Donner raison aux supporters en pleine contestation. C’est le premier pas pour les retrouver.'),
      X('Cobrança de clube grande, resposta de quem entendeu onde está.', 'Big-club pressure, and the answer of someone who knows where he is.', 'Exigencia de club grande, respuesta de quien entendió dónde está.', 'Pressione da grande club, risposta di chi ha capito dove si trova.', 'L’exigence d’un grand club, la réponse de quelqu’un qui a compris où il se trouve.'),
      X('Devolver a cobrança para a arquibancada. O próximo jogo em casa vai ser barulhento.', 'Sending the criticism back to the stands. The next home game will be loud.', 'Devolverle el reclamo a la tribuna. El próximo partido de local va a ser ruidoso.', 'Rimandare la critica agli spalti. La prossima in casa sarà rumorosa.', 'Renvoyer la critique aux tribunes. Le prochain match à domicile sera bruyant.'),
      X('Mandar a organizada jogar. Eles ouviram, {0}, e sabem onde é o treino.', 'Telling the supporters’ group to play themselves. They heard, {0}, and they know where training is.', 'Mandar a la barra a jugar. Escucharon, {0}, y saben dónde es el entrenamiento.', 'Dire agli ultras di giocare loro. Hanno sentito, {0}, e sanno dov’è l’allenamento.', 'Dire aux ultras de jouer eux-mêmes. Ils ont entendu, {0}, et ils savent où est l’entraînement.'),
    ],
    colPrimeiraA: [
      X('Aprender com os mais experientes no primeiro ano. Eles vão lembrar disso.', 'Learning from the experienced ones in year one. They will remember that.', 'Aprender de los más experimentados en el primer año. Lo van a recordar.', 'Imparare dai più esperti al primo anno. Se lo ricorderanno.', 'Apprendre des plus expérimentés la première année. Ils s’en souviendront.'),
      X('O ritmo é outro e a adaptação já veio. Ano que vem a cobrança sobe.', 'A different pace and the adaptation is done. Next year the bar rises.', 'El ritmo es otro y la adaptación ya llegó. El año que viene la exigencia sube.', 'Il ritmo è un altro e l’adattamento è arrivato. L’anno prossimo l’asticella sale.', 'Un autre rythme et l’adaptation est faite. L’an prochain, l’exigence monte.'),
      X('Jogador famoso que não é tudo isso. Faltou dizer nomes, e eles vão procurar o seu.', 'Famous players who are not all that. No names given, and they will look for yours.', 'Jugadores famosos que no son para tanto. Faltó dar nombres, y van a buscar el tuyo.', 'Giocatori famosi che non sono granché. Mancano i nomi, e loro cercheranno il tuo.', 'Des joueurs célèbres qui ne sont pas si forts. Pas de noms, et ils chercheront le tien.'),
      X('A elite aprendeu com você em um ano. Os campeões da liga vão querer a aula.', 'The top flight learned from you in a year. The league champions will want the lesson.', 'La élite aprendió de ti en un año. Los campeones de la liga van a querer la clase.', 'La massima serie ha imparato da te in un anno. I campioni vorranno la lezione.', 'L’élite a appris de toi en un an. Les champions voudront suivre le cours.'),
    ],
    colLibertadores: [
      X('Humildade para encarar o continente. Cada viagem ensina mesmo.', 'Humility to face the continent. Every trip really does teach.', 'Humildad para encarar el continente. Cada viaje enseña de verdad.', 'Umiltà per affrontare il continente. Ogni trasferta insegna davvero.', 'De l’humilité pour affronter le continent. Chaque déplacement apprend vraiment quelque chose.'),
      X('Calma e planejamento. Outra competição, outro ritmo, mesma camisa.', 'Calm and planning. Another competition, another pace, same shirt.', 'Calma y planificación. Otra competencia, otro ritmo, la misma camiseta.', 'Calma e programmazione. Un’altra competizione, un altro ritmo, la stessa maglia.', 'Du calme et de la planification. Une autre compétition, un autre rythme, le même maillot.'),
      X('Pedir reforço na coletiva da classificação. O elenco atual ouviu da primeira fila.', 'Asking for signings at the qualification press conference. The current squad heard from the front row.', 'Pedir refuerzos en la conferencia de la clasificación. El plantel actual escuchó desde la primera fila.', 'Chiedere rinforzi nella conferenza della qualificazione. La rosa attuale ha sentito dalla prima fila.', 'Réclamer des renforts à la conférence de la qualification. L’effectif actuel a entendu depuis le premier rang.'),
      X('Voo da final reservado antes do sorteio. O continente adora derrubar quem reserva cedo.', 'A flight to the final booked before the draw. The continent loves toppling early bookers.', 'Vuelo de la final reservado antes del sorteo. Al continente le encanta tumbar a quien reserva temprano.', 'Volo per la finale prenotato prima del sorteggio. Il continente adora far cadere chi prenota presto.', 'Le vol pour la finale réservé avant le tirage. Le continent adore faire tomber ceux qui réservent tôt.'),
    ],
  };
  // ---- (8.0.46, pedido do Herick) AS PERGUNTAS DO AEROPORTO: "dá para encaixar na chegada do aeroporto as entrevistas de aeroporto,
  //   com mais falas para situações diferentes, cerca de 30". Seis temas com 5 perguntas cada: c = o cansaço da viagem, t = a torcida
  //   de lá, b = o time vem bem, r = o time vem mal, m = o mercado (pediu para sair, empréstimo, contrato no fim, janela) e f = a
  //   fama. As 4 respostas (humilde, tranquilo, problemático, boçal) e as 4 reações são do tema. Só o tema c fala de voo: na viagem
  //   só de ônibus (jogo no mesmo estado: a entrevista é na descida do ônibus, o cenário 'chegada') ele não entra. Quem escolhe a pergunta pelo que está
  //   acontecendo é o serieb.js (aeroSits), que manda os ids em ctx.forcarSit: 'aero_' + tema + número. {1} = o clube, {2} = o
  //   adversário, {8} = a cidade do jogo.
  const AERO = {
    c: {
      q: [
        X('Voo longo até {8}. O corpo sente na hora do jogo?', 'A long flight to {8}. Does the body feel it at kick-off?', 'Vuelo largo hasta {8}. ¿El cuerpo lo siente a la hora del partido?', 'Volo lungo fino a {8}. Il corpo lo sente al momento della partita?', 'Un long vol jusqu’à {8}. Le corps le sent-il au moment du match ?'),
        X('Vocês chegaram a {8} no dia do jogo. Dá tempo de descansar?', 'You arrived in {8} on matchday. Is there time to rest?', 'Llegaron a {8} el día del partido. ¿Da tiempo de descansar?', 'Siete arrivati a {8} il giorno della partita. C’è tempo per riposare?', 'Vous êtes arrivés à {8} le jour du match. Y a-t-il le temps de se reposer ?'),
        X('É a segunda viagem seguida do {1}. O desgaste preocupa?', 'It is the second trip in a row for {1}. Is the wear a concern?', 'Es el segundo viaje seguido de {1}. ¿Preocupa el desgaste?', 'È la seconda trasferta di fila per il {1}. Il logorio preoccupa?', 'C’est le deuxième déplacement d’affilée pour {1}. L’usure inquiète-t-elle ?'),
        X('Aeroporto cheio, fila, ônibus. Essa correria atrapalha a concentração?', 'A packed airport, queues, buses. Does the rush hurt your focus?', 'Aeropuerto lleno, filas, micros. ¿Ese trajín afecta la concentración?', 'Aeroporto pieno, code, pullman. Questa corsa disturba la concentrazione?', 'Aéroport bondé, files d’attente, bus. Cette course nuit-elle à la concentration ?'),
        X('Dizem que jogar fora cansa mais a cabeça do que as pernas. Concorda?', 'They say playing away tires the head more than the legs. Do you agree?', 'Dicen que jugar de visitante cansa más la cabeza que las piernas. ¿Estás de acuerdo?', 'Dicono che giocare in trasferta stanchi più la testa che le gambe. Sei d’accordo?', 'On dit que jouer à l’extérieur fatigue plus la tête que les jambes. D’accord ?'),
      ],
      r: [
        X('O clube organizou tudo. Agora é descansar e fazer a nossa parte.', 'The club organised everything. Now we rest and do our part.', 'El club organizó todo. Ahora toca descansar y hacer nuestra parte.', 'Il club ha organizzato tutto. Ora si riposa e si fa la nostra parte.', 'Le club a tout organisé. Maintenant on se repose et on fait notre part.'),
        X('Faz parte da profissão. Durmo em qualquer lugar e chego bem.', 'It is part of the job. I sleep anywhere and arrive fine.', 'Es parte de la profesión. Duermo en cualquier lado y llego bien.', 'Fa parte del mestiere. Dormo ovunque e arrivo bene.', 'Ça fait partie du métier. Je dors n’importe où et j’arrive en forme.'),
        X('Cansa, sim. E quem montou esse calendário devia viajar com a gente.', 'It is tiring, yes. And whoever built this calendar should travel with us.', 'Cansa, sí. Y quien armó este calendario debería viajar con nosotros.', 'Stanca, sì. E chi ha fatto questo calendario dovrebbe viaggiare con noi.', 'Ça fatigue, oui. Et celui qui a fait ce calendrier devrait voyager avec nous.'),
        X('Cansaço é para os outros. Eu desço do avião e já quero a bola.', 'Tiredness is for the others. I step off the plane and already want the ball.', 'El cansancio es para los otros. Yo bajo del avión y ya quiero la pelota.', 'La stanchezza è per gli altri. Io scendo dall’aereo e voglio già il pallone.', 'La fatigue, c’est pour les autres. Je descends de l’avion et je veux déjà le ballon.'),
      ],
      rea: [
        X('Sem reclamar da logística. Bom descanso e bom jogo.', 'No complaints about the logistics. Rest well and have a good game.', 'Sin quejas de la logística. Buen descanso y buen partido.', 'Nessuna lamentela sulla logistica. Buon riposo e buona partita.', 'Aucune plainte sur la logistique. Bon repos et bon match.'),
        X('Dorme em qualquer lugar. O hotel agradece.', 'Sleeps anywhere. The hotel is grateful.', 'Duerme en cualquier lado. El hotel lo agradece.', 'Dorme ovunque. L’hotel ringrazia.', 'Dort n’importe où. L’hôtel remercie.'),
        X('O calendário levou a culpa. A federação vai adorar essa frase.', 'The calendar took the blame. The federation will love that line.', 'El calendario se llevó la culpa. A la federación le va a encantar esa frase.', 'Il calendario si è preso la colpa. Alla federazione questa frase piacerà molto.', 'Le calendrier a pris la faute. La fédération va adorer cette phrase.'),
        X('Descendo do avião e pedindo a bola. O {2} está avisado.', 'Off the plane and asking for the ball. {2} have been warned.', 'Bajando del avión y pidiendo la pelota. {2} está avisado.', 'Sceso dall’aereo e già a chiedere il pallone. Il {2} è avvisato.', 'À peine descendu de l’avion, déjà à réclamer le ballon. {2} est prévenu.'),
      ],
    },
    t: {
      q: [
        X('O estádio do {2} vai estar lotado contra vocês. A pressão da torcida muda alguma coisa?', 'The {2} stadium will be packed against you. Does the crowd pressure change anything?', 'El estadio de {2} va a estar lleno contra ustedes. ¿La presión de la hinchada cambia algo?', 'Lo stadio del {2} sarà pieno contro di voi. La pressione dei tifosi cambia qualcosa?', 'Le stade de {2} sera plein contre vous. La pression du public change-t-elle quelque chose ?'),
        X('A torcida do {2} promete recepção quente em {8}. Isso entra na sua cabeça?', 'The {2} fans promise a hot reception in {8}. Does that get into your head?', 'La hinchada de {2} promete un recibimiento caliente en {8}. ¿Eso entra en tu cabeza?', 'I tifosi del {2} promettono un’accoglienza calda a {8}. Ti entra in testa?', 'Les supporters de {2} promettent un accueil chaud à {8}. Est-ce que ça te trotte dans la tête ?'),
        X('O {2} costuma ser forte dentro de casa. Como silenciar o estádio?', '{2} are usually strong at home. How do you silence the stadium?', '{2} suele ser fuerte en casa. ¿Cómo se silencia el estadio?', 'Il {2} di solito è forte in casa. Come si zittisce lo stadio?', '{2} est souvent fort à domicile. Comment faire taire le stade ?'),
        X('A torcida do {2} canta o jogo inteiro. Dá para se concentrar?', 'The {2} fans sing all game long. Can you concentrate?', 'La hinchada de {2} canta todo el partido. ¿Se puede concentrar uno?', 'I tifosi del {2} cantano tutta la partita. Si riesce a concentrarsi?', 'Les supporters de {2} chantent tout le match. Peut-on se concentrer ?'),
        X('Jogar em {8} nunca é fácil para visitante. O que muda no seu jogo?', 'Playing in {8} is never easy for visitors. What changes in your game?', 'Jugar en {8} nunca es fácil para el visitante. ¿Qué cambia en tu juego?', 'Giocare a {8} non è mai facile per chi viene da fuori. Cosa cambia nel tuo gioco?', 'Jouer à {8} n’est jamais facile pour un visiteur. Qu’est-ce qui change dans ton jeu ?'),
      ],
      r: [
        X('Respeito a casa deles e a torcida deles. A resposta a gente dá jogando.', 'I respect their home and their fans. We answer by playing.', 'Respeto su casa y a su hinchada. La respuesta la damos jugando.', 'Rispetto la loro casa e i loro tifosi. La risposta la diamo giocando.', 'Je respecte leur maison et leurs supporters. On répond en jouant.'),
        X('Barulho de fora não entra em campo. Eu faço o meu jogo.', 'Noise from outside does not take the pitch. I play my game.', 'El ruido de afuera no entra a la cancha. Yo hago mi juego.', 'Il rumore da fuori non scende in campo. Io faccio il mio gioco.', 'Le bruit du dehors n’entre pas sur le terrain. Je joue mon jeu.'),
        X('Quanto mais gritarem, melhor. Eu gosto de estragar festa.', 'The louder they shout, the better. I like spoiling parties.', 'Cuanto más griten, mejor. Me gusta arruinar fiestas.', 'Più gridano, meglio è. Mi piace rovinare le feste.', 'Plus ils crient, mieux c’est. J’aime gâcher les fêtes.'),
        X('Estádio cheio é plateia. Vieram todos me ver jogar.', 'A full stadium is an audience. They all came to watch me play.', 'Estadio lleno es público. Vinieron todos a verme jugar.', 'Uno stadio pieno è un pubblico. Sono venuti tutti a vedermi giocare.', 'Un stade plein, c’est un public. Ils sont tous venus me voir jouer.'),
      ],
      rea: [
        X('Respeito na chegada. A torcida daqui costuma devolver na mesma moeda.', 'Respect on arrival. The fans here tend to return it in kind.', 'Respeto al llegar. La hinchada de acá suele devolver con la misma moneda.', 'Rispetto all’arrivo. I tifosi di qui di solito ricambiano con la stessa moneta.', 'Du respect à l’arrivée. Les supporters d’ici rendent souvent la pareille.'),
        X('Barulho fica do lado de fora. Vamos ver com a bola rolando.', 'The noise stays outside. We will see once the ball rolls.', 'El ruido queda afuera. Veremos con la pelota rodando.', 'Il rumore resta fuori. Vedremo a palla in movimento.', 'Le bruit reste dehors. On verra quand le ballon roulera.'),
        X('Estragar a festa, dito logo na chegada. O recado já está no estádio.', 'Spoiling the party, said right on arrival. The message is already at the stadium.', 'Arruinar la fiesta, dicho apenas al llegar. El mensaje ya está en el estadio.', 'Rovinare la festa, detto appena arrivati. Il messaggio è già allo stadio.', 'Gâcher la fête, dit dès l’arrivée. Le message est déjà au stade.'),
        X('A torcida do {2} vai fazer questão de lembrar você dessa frase.', 'The {2} fans will make a point of reminding you of that line.', 'La hinchada de {2} se va a encargar de recordarte esa frase.', 'I tifosi del {2} ci terranno a ricordarti questa frase.', 'Les supporters de {2} se feront un plaisir de te rappeler cette phrase.'),
      ],
    },
    b: {
      q: [
        X('O {1} chega embalado. Dá para repetir fora de casa o que vem fazendo?', '{1} arrive on a roll. Can you repeat away what you have been doing?', '{1} llega en racha. ¿Se puede repetir de visitante lo que vienen haciendo?', 'Il {1} arriva lanciato. Si può ripetere in trasferta quello che state facendo?', '{1} arrive lancé. Peut-on répéter à l’extérieur ce que vous faites ?'),
        X('Você vem de boa atuação. Viaja com mais confiança?', 'You come from a good performance. Do you travel with more confidence?', 'Vienes de una buena actuación. ¿Viajas con más confianza?', 'Vieni da una buona prestazione. Viaggi con più fiducia?', 'Tu sors d’une bonne performance. Voyages-tu avec plus de confiance ?'),
        X('O time vem de vitória. A viagem pode quebrar esse ritmo?', 'The team comes from a win. Can the trip break that rhythm?', 'El equipo viene de ganar. ¿El viaje puede cortar ese ritmo?', 'La squadra viene da una vittoria. La trasferta può spezzare questo ritmo?', 'L’équipe sort d’une victoire. Le déplacement peut-il casser ce rythme ?'),
        X('A fase é boa. O que não pode acontecer hoje para ela continuar?', 'The form is good. What must not happen today for it to continue?', 'El momento es bueno. ¿Qué no puede pasar hoy para que siga?', 'Il momento è buono. Cosa non deve succedere oggi perché continui?', 'La forme est bonne. Que ne doit-il pas arriver aujourd’hui pour qu’elle dure ?'),
        X('Pelo momento, o {1} desembarca como favorito. Aceita o rótulo?', 'On current form, {1} land as favorites. Do you accept the label?', 'Por el momento, {1} desembarca como favorito. ¿Aceptas la etiqueta?', 'Per il momento, il {1} sbarca da favorito. Accetti l’etichetta?', 'Sur la forme du moment, {1} débarque en favori. Acceptes-tu l’étiquette ?'),
      ],
      r: [
        X('A fase é boa porque todo mundo corre. Se alguém relaxar, ela acaba.', 'The form is good because everyone runs. If anyone relaxes, it ends.', 'El momento es bueno porque todos corren. Si alguien se relaja, se termina.', 'Il momento è buono perché tutti corrono. Se qualcuno si rilassa, finisce.', 'La forme est bonne parce que tout le monde court. Si quelqu’un se relâche, elle s’arrête.'),
        X('Confiança ajuda, mas cada jogo começa do zero. Vamos trabalhar.', 'Confidence helps, but every game starts from zero. We will work.', 'La confianza ayuda, pero cada partido empieza de cero. Vamos a trabajar.', 'La fiducia aiuta, ma ogni partita parte da zero. Lavoriamo.', 'La confiance aide, mais chaque match repart de zéro. On va travailler.'),
        X('A fase é boa e vai continuar. Quem tem que se preocupar é o {2}.', 'The form is good and it will continue. {2} are the ones who should worry.', 'El momento es bueno y va a seguir. El que tiene que preocuparse es {2}.', 'Il momento è buono e continuerà. Chi deve preoccuparsi è il {2}.', 'La forme est bonne et elle va durer. C’est à {2} de s’inquiéter.'),
        X('Fase boa tem nome. Enquanto eu estiver em campo, ela não acaba.', 'Good form has a name. While I am on the pitch, it does not end.', 'El buen momento tiene nombre. Mientras yo esté en la cancha, no se termina.', 'Il buon momento ha un nome. Finché sono in campo io, non finisce.', 'La bonne forme a un nom. Tant que je suis sur le terrain, elle ne s’arrête pas.'),
      ],
      rea: [
        X('Fase boa e pé no chão. É a combinação que costuma durar.', 'Good form and feet on the ground. The combination that tends to last.', 'Buen momento y los pies en la tierra. Es la combinación que suele durar.', 'Buon momento e piedi per terra. È la combinazione che di solito dura.', 'Bonne forme et pieds sur terre. La combinaison qui dure en général.'),
        X('Do zero a cada jogo. O técnico assina embaixo.', 'From zero every game. The coach would sign that.', 'De cero en cada partido. El técnico lo firma.', 'Da zero a ogni partita. Il mister ci mette la firma.', 'De zéro à chaque match. Le coach signe des deux mains.'),
        X('Preocupação transferida para o {2}. Eles agradecem o aviso.', 'The worry handed over to {2}. They thank you for the warning.', 'Preocupación transferida a {2}. Agradecen el aviso.', 'Preoccupazione girata al {2}. Ringraziano per l’avviso.', 'L’inquiétude transférée à {2}. Ils remercient pour l’avertissement.'),
        X('A fase com dono. Se ela acabar hoje, o dono é o mesmo.', 'Form with an owner. If it ends today, the owner is the same.', 'El buen momento con dueño. Si se termina hoy, el dueño es el mismo.', 'Il buon momento ha un padrone. Se finisce oggi, il padrone è lo stesso.', 'La forme a un propriétaire. Si elle s’arrête aujourd’hui, c’est le même.'),
      ],
    },
    r: {
      q: [
        X('O {1} viaja pressionado pelo último resultado. Como está o ambiente?', '{1} travel under pressure from the last result. How is the mood?', '{1} viaja presionado por el último resultado. ¿Cómo está el ambiente?', 'Il {1} viaggia sotto pressione per l’ultimo risultato. Com’è l’ambiente?', '{1} voyage sous pression après le dernier résultat. Comment est l’ambiance ?'),
        X('Depois da última derrota, a viagem foi em silêncio?', 'After the last defeat, was the trip a quiet one?', 'Después de la última derrota, ¿el viaje fue en silencio?', 'Dopo l’ultima sconfitta, il viaggio è stato in silenzio?', 'Après la dernière défaite, le voyage s’est-il fait en silence ?'),
        X('Longe de casa é mais fácil ou mais difícil sair da fase ruim?', 'Away from home, is it easier or harder to get out of a bad run?', 'Lejos de casa, ¿es más fácil o más difícil salir del mal momento?', 'Lontano da casa è più facile o più difficile uscire dal momento no?', 'Loin de chez soi, est-ce plus facile ou plus difficile de sortir d’une mauvaise passe ?'),
        X('Viajar depois de derrota pesa mais na mala?', 'Does travelling after a defeat weigh more in the suitcase?', '¿Viajar después de una derrota pesa más en la valija?', 'Viaggiare dopo una sconfitta pesa di più in valigia?', 'Voyager après une défaite, est-ce que ça pèse plus lourd dans la valise ?'),
        X('O que o grupo conversou na viagem depois do último jogo?', 'What did the group talk about on the trip after the last game?', '¿De qué habló el grupo en el viaje después del último partido?', 'Di cosa ha parlato il gruppo in viaggio dopo l’ultima partita?', 'De quoi le groupe a-t-il parlé pendant le voyage après le dernier match ?'),
      ],
      r: [
        X('O ambiente é de quem sabe que deve. A gente conversou e vai responder em campo.', 'The mood is that of a group that knows it owes. We talked and we will answer on the pitch.', 'El ambiente es de quien sabe que debe. Hablamos y vamos a responder en la cancha.', 'L’ambiente è quello di chi sa di essere in debito. Abbiamo parlato e risponderemo in campo.', 'L’ambiance est celle d’un groupe qui se sait redevable. On a parlé et on répondra sur le terrain.'),
        X('Tranquilo. Resultado ruim se resolve com trabalho, não com discurso.', 'Calm. A bad result is fixed with work, not speeches.', 'Tranquilo. Un mal resultado se resuelve con trabajo, no con discursos.', 'Tranquillo. Un brutto risultato si risolve col lavoro, non con i discorsi.', 'Serein. Un mauvais résultat se règle par le travail, pas par les discours.'),
        X('O ambiente é o que os resultados permitem. Tem gente que precisa se olhar no espelho.', 'The mood is what the results allow. Some people need to look in the mirror.', 'El ambiente es el que permiten los resultados. Hay gente que necesita mirarse al espejo.', 'L’ambiente è quello che i risultati permettono. C’è gente che deve guardarsi allo specchio.', 'L’ambiance est celle que les résultats permettent. Certains doivent se regarder dans la glace.'),
        X('Comigo está tudo ótimo. O problema do time não veste a minha camisa.', 'With me everything is great. The team’s problem does not wear my shirt.', 'Conmigo está todo genial. El problema del equipo no viste mi camiseta.', 'Con me va tutto benissimo. Il problema della squadra non porta la mia maglia.', 'Pour moi, tout va très bien. Le problème de l’équipe ne porte pas mon maillot.'),
      ],
      rea: [
        X('Reconhecer a dívida logo na chegada. A resposta fica para o campo.', 'Admitting the debt right on arrival. The answer is left for the pitch.', 'Reconocer la deuda apenas al llegar. La respuesta queda para la cancha.', 'Riconoscere il debito appena arrivati. La risposta resta al campo.', 'Reconnaître la dette dès l’arrivée. La réponse est pour le terrain.'),
        X('Trabalho em vez de discurso. Hoje tem noventa minutos para mostrar.', 'Work instead of speeches. Today there are ninety minutes to show it.', 'Trabajo en lugar de discursos. Hoy hay noventa minutos para mostrarlo.', 'Lavoro invece di discorsi. Oggi ci sono novanta minuti per dimostrarlo.', 'Du travail plutôt que des discours. Aujourd’hui, il y a quatre-vingt-dix minutes pour le montrer.'),
        X('O espelho foi citado. Os companheiros de viagem vão se perguntar quem é.', 'The mirror got a mention. Your travel companions will wonder who it is.', 'Se mencionó el espejo. Los compañeros de viaje se van a preguntar quién es.', 'Lo specchio è stato citato. I compagni di viaggio si chiederanno chi sia.', 'Le miroir a été cité. Les compagnons de voyage se demanderont de qui il s’agit.'),
        X('O problema não veste a sua camisa. O vestiário visitante vai ficar apertado.', 'The problem does not wear your shirt. The away dressing room will feel tight.', 'El problema no viste tu camiseta. El vestuario visitante va a quedar chico.', 'Il problema non porta la tua maglia. Lo spogliatoio ospiti diventerà stretto.', 'Le problème ne porte pas ton maillot. Le vestiaire visiteur va devenir étroit.'),
      ],
    },
    m: {
      q: [
        X('Você pediu para sair do {1}. Com que cabeça entra em campo hoje?', 'You asked to leave {1}. In what frame of mind do you take the pitch today?', 'Pediste irte de {1}. ¿Con qué cabeza entras hoy a la cancha?', 'Hai chiesto di lasciare il {1}. Con che testa scendi in campo oggi?', 'Tu as demandé à quitter {1}. Dans quel état d’esprit entres-tu sur le terrain aujourd’hui ?'),
        X('Você chegou ao {1} por empréstimo. Joga pensando no próximo clube?', 'You came to {1} on loan. Do you play thinking about the next club?', 'Llegaste a {1} a préstamo. ¿Juegas pensando en el próximo club?', 'Sei arrivato al {1} in prestito. Giochi pensando al prossimo club?|Sei arrivata al {1} in prestito. Giochi pensando al prossimo club?', 'Tu es arrivé à {1} en prêt. Joues-tu en pensant au prochain club ?|Tu es arrivée à {1} en prêt. Joues-tu en pensant au prochain club ?'),
        X('O seu contrato com o {1} está acabando. Já decidiu o futuro?', 'Your contract with {1} is running out. Have you decided your future?', 'Tu contrato con {1} se está terminando. ¿Ya decidiste tu futuro?', 'Il tuo contratto col {1} sta per scadere. Hai già deciso il futuro?', 'Ton contrat avec {1} arrive à son terme. As-tu déjà décidé de ton avenir ?'),
        X('A janela de transferências abre em breve. A cabeça está aqui ou no mercado?', 'The transfer window opens soon. Is your head here or in the market?', 'El mercado de pases abre pronto. ¿La cabeza está aquí o en el mercado?', 'La finestra di mercato apre a breve. La testa è qui o al mercato?', 'Le mercato ouvre bientôt. La tête est-elle ici ou sur le marché ?'),
        X('Depois do seu pedido de saída, como o grupo recebeu você nesta viagem?', 'After your request to leave, how did the group receive you on this trip?', 'Después de tu pedido de salida, ¿cómo te recibió el grupo en este viaje?', 'Dopo la tua richiesta di cessione, come ti ha accolto il gruppo in questa trasferta?', 'Après ta demande de départ, comment le groupe t’a-t-il accueilli pendant ce déplacement ?'),
      ],
      r: [
        X('Enquanto eu vestir esta camisa, é por ela que eu corro. O resto fica para depois.', 'While I wear this shirt, I run for it. The rest is for later.', 'Mientras vista esta camiseta, corro por ella. Lo demás queda para después.', 'Finché indosso questa maglia, corro per lei. Il resto viene dopo.', 'Tant que je porte ce maillot, c’est pour lui que je cours. Le reste, ce sera pour plus tard.'),
        X('O meu futuro se resolve na hora certa. Hoje tem jogo.', 'My future gets settled at the right time. Today there is a game.', 'Mi futuro se resuelve a su debido tiempo. Hoy hay partido.', 'Il mio futuro si decide al momento giusto. Oggi c’è la partita.', 'Mon avenir se réglera en temps voulu. Aujourd’hui, il y a match.'),
        X('O meu futuro é assunto meu. Quem não gostou que se acostume.', 'My future is my business. Whoever dislikes it can get used to it.', 'Mi futuro es asunto mío. A quien no le gustó, que se acostumbre.', 'Il mio futuro è affar mio. A chi non piace, si abitui.', 'Mon avenir me regarde. Ceux à qui ça déplaît n’ont qu’à s’y faire.'),
        X('O meu futuro é grande demais para caber nesta pergunta.', 'My future is too big to fit in this question.', 'Mi futuro es demasiado grande para caber en esta pregunta.', 'Il mio futuro è troppo grande per stare in questa domanda.', 'Mon avenir est trop grand pour tenir dans cette question.'),
      ],
      rea: [
        X('A camisa de hoje em primeiro lugar. A torcida do {1} precisava ouvir isso.', 'Today’s shirt first. The {1} fans needed to hear that.', 'La camiseta de hoy primero. La hinchada de {1} necesitaba escuchar eso.', 'Prima la maglia di oggi. I tifosi del {1} avevano bisogno di sentirlo.', 'Le maillot du jour d’abord. Les supporters de {1} avaient besoin de l’entendre.'),
        X('Na hora certa. Até lá, o campo responde.', 'At the right time. Until then, the pitch answers.', 'A su debido tiempo. Hasta entonces, responde la cancha.', 'Al momento giusto. Fino ad allora, risponde il campo.', 'En temps voulu. D’ici là, c’est le terrain qui répond.'),
        X('Assunto seu, mas o clube e a torcida também estão nele.', 'Your business, but the club and the fans are in it too.', 'Asunto tuyo, pero el club y la hinchada también están en él.', 'Affar tuo, ma ci sono dentro anche il club e i tifosi.', 'Ton affaire, mais le club et les supporters en font partie aussi.'),
        X('Um futuro maior que a pergunta. A janela vai dizer o tamanho dele.', 'A future bigger than the question. The window will say how big.', 'Un futuro más grande que la pregunta. El mercado va a decir su tamaño.', 'Un futuro più grande della domanda. La finestra dirà quanto.', 'Un avenir plus grand que la question. Le mercato dira sa taille.'),
      ],
    },
    f: {
      q: [
        X('Tem torcedor do {1} que viajou só para ver você. O que diz para eles?', 'Some {1} fans travelled just to see you. What do you say to them?', 'Hay hinchas de {1} que viajaron solo para verte. ¿Qué les dices?', 'Ci sono tifosi del {1} che hanno viaggiato solo per vederti. Cosa dici loro?', 'Des supporters de {1} ont fait le voyage rien que pour te voir. Que leur dis-tu ?'),
        X('Até em {8} tem gente pedindo foto com você. Isso ainda surpreende?', 'Even in {8} people ask for photos with you. Does it still surprise you?', 'Hasta en {8} hay gente pidiéndote fotos. ¿Eso todavía sorprende?', 'Perfino a {8} c’è gente che ti chiede una foto. Ti sorprende ancora?', 'Même à {8}, des gens te demandent des photos. Est-ce que ça surprend encore ?'),
        X('Os seus seguidores não param de crescer. A fama atrapalha o futebol?', 'Your followers keep growing. Does fame get in the way of the football?', 'Tus seguidores no paran de crecer. ¿La fama estorba al fútbol?', 'I tuoi follower continuano a crescere. La fama disturba il calcio?', 'Tes abonnés ne cessent d’augmenter. La célébrité gêne-t-elle le football ?'),
        X('Você virou o rosto do {1}. Pesa carregar isso fora de casa?', 'You have become the face of {1}. Is it heavy to carry that away from home?', 'Te volviste la cara de {1}. ¿Pesa cargar con eso de visitante?', 'Sei diventato il volto del {1}. Pesa portarlo in trasferta?|Sei diventata il volto del {1}. Pesa portarlo in trasferta?', 'Tu es devenu le visage de {1}. Est-ce lourd à porter à l’extérieur ?|Tu es devenue le visage de {1}. Est-ce lourd à porter à l’extérieur ?'),
        X('Aqui em {8} já conhecem o seu nome. Como é ter torcida tão longe de casa?', 'Here in {8} they already know your name. What is it like to have fans this far from home?', 'Aquí en {8} ya conocen tu nombre. ¿Cómo es tener hinchada tan lejos de casa?', 'Qui a {8} conoscono già il tuo nome. Com’è avere tifosi così lontano da casa?', 'Ici à {8}, on connaît déjà ton nom. Qu’est-ce que ça fait d’avoir des supporters si loin de chez soi ?'),
      ],
      r: [
        X('Fico feliz com o carinho. Mas quem me trouxe até aqui foi o trabalho do grupo.', 'I am happy with the affection. But what brought me here was the group’s work.', 'Me alegra el cariño. Pero lo que me trajo hasta aquí fue el trabajo del grupo.', 'Sono felice dell’affetto. Ma a portarmi fin qui è stato il lavoro del gruppo.', 'Cette affection me touche. Mais ce qui m’a mené ici, c’est le travail du groupe.'),
        X('É bom receber esse carinho, e ele passa rápido se a bola não entrar. Sigo trabalhando.', 'It is nice to get that affection, and it fades fast if the ball does not go in. I keep working.', 'Es lindo recibir ese cariño, y se pasa rápido si la pelota no entra. Sigo trabajando.', 'È bello ricevere questo affetto, e passa in fretta se il pallone non entra. Continuo a lavorare.', 'C’est bon de recevoir cette affection, et elle passe vite si le ballon ne rentre pas. Je continue à travailler.'),
        X('Fama dá trabalho. Hoje eu vim jogar, não tirar foto.', 'Fame is hard work. Today I came to play, not to take photos.', 'La fama da trabajo. Hoy vine a jugar, no a sacarme fotos.', 'La fama è una fatica. Oggi sono qui per giocare, non per fare foto.', 'La célébrité, c’est du travail. Aujourd’hui je suis là pour jouer, pas pour les photos.'),
        X('É só o começo. Daqui a pouco vai faltar espaço para tanta gente me esperando.', 'It is only the beginning. Soon there will not be room for everyone waiting for me.', 'Es solo el comienzo. Dentro de poco va a faltar lugar para tanta gente esperándome.', 'È solo l’inizio. Tra poco mancherà lo spazio per tutta la gente che mi aspetta.', 'Ce n’est que le début. Bientôt, il n’y aura plus assez de place pour tous ceux qui m’attendent.'),
      ],
      rea: [
        X('Carinho recebido e mérito dividido. É assim que a fama dura.', 'Affection received and credit shared. That is how fame lasts.', 'Cariño recibido y mérito compartido. Así es como dura la fama.', 'Affetto ricevuto e merito condiviso. È così che la fama dura.', 'Affection reçue et mérite partagé. C’est ainsi que la célébrité dure.'),
        X('Passa rápido se a bola não entrar. Boa régua para medir a fama.', 'It fades fast if the ball does not go in. A good ruler for fame.', 'Se pasa rápido si la pelota no entra. Buena vara para medir la fama.', 'Passa in fretta se il pallone non entra. Un buon metro per misurare la fama.', 'Elle passe vite si le ballon ne rentre pas. Un bon mètre pour mesurer la célébrité.'),
        X('Sem foto hoje. Quem ficou esperando na chegada vai lembrar.', 'No photos today. Those who waited for the arrival will remember.', 'Sin fotos hoy. Quien se quedó esperando la llegada lo va a recordar.', 'Niente foto oggi. Chi ha aspettato l’arrivo se lo ricorderà.', 'Pas de photo aujourd’hui. Ceux qui ont attendu l’arrivée s’en souviendront.'),
        X('Vai faltar espaço, então. A torcida daqui aceitou o desafio.', 'Not enough room, then. The fans here have accepted the challenge.', 'Va a faltar lugar, entonces. La hinchada de acá aceptó el desafío.', 'Mancherà lo spazio, allora. I tifosi di qui hanno accettato la sfida.', 'Il manquera de la place, alors. Les supporters d’ici ont relevé le défi.'),
      ],
    },
  };
  // ================================================================ (8.0.57, pedido do Herick) MAIS PERGUNTAS, REAÇÕES E EFEITOS
  //   "Foque em criar mais falas em entrevistas, novas reações e efeitos para o que falarmos." 24 situações novas, cada uma com as
  //   4 respostas (humilde, tranquilo, problemático, boçal), a reação do repórter para CADA resposta e o EFEITO dela (fx: [popularidade,
  //   espectro, quanto]) que o serieb.js soma ao do estilo (aplicarImprensa). Quem escolhe é o situacoes(): o que o jogador fez na
  //   semana (faltou ao jogo, as redes contra ou a favor, o bicho novo, os eventos de rua) e o tipo de jogo (goleada, 0 a 0, assistência).
  //   {3}: o número, o placar ou o nome (do bicho, do fã) · os eventos de rua: ev_* (eventosRua.js marca pelo SB().evSit).
  const S57 = (id, quando, q, r, rea, fx) => Object.assign(S_(id, quando, q, r), { rea, fx });
  const FX_BOM = [[0.8, 'humilde', 2], [0.5, null, 0], [-0.3, null, 0], [-1, 'humilde', -3]];     // o assunto é uma boa ação: a resposta pode estragar
  const FX_MAU = [[0.7, 'humilde', 3], [0, null, 0], [-0.6, 'humilde', -2], [-1.5, 'humilde', -4]]; // o assunto é um vacilo: a resposta pode consertar ou piorar
  const FX_NEU = [[0.4, 'humilde', 1], [0.3, 'tranquilo', 1], [-0.3, null, 0], [-0.8, 'humilde', -2]];
  const SIT57 = [
    // (8.1.2, pedido do Herick) os repórteres BRASILEIROS que vão entrevistá-lo no exterior perguntam da vida longe de casa
    S57('fora1', 'antes', X('Matando a saudade: o Brasil inteiro quer saber como está a vida aí fora. Já se adaptou?', 'All of Brazil wants to know how life is over there. Have you settled in?', 'Todo Brasil quiere saber cómo va la vida allá afuera. ¿Ya te adaptaste?', 'Tutto il Brasile vuole sapere come va la vita laggiù. Ti sei già ambientato?|Tutto il Brasile vuole sapere come va la vita laggiù. Ti sei già ambientata?', 'Tout le Brésil veut savoir comment se passe la vie là-bas. Tu t’es déjà adapté ?|Tout le Brésil veut savoir comment se passe la vie là-bas. Tu t’es déjà adaptée ?'), [
      X('Com saudade de casa, mas aprendendo todo dia. Me receberam muito bem.', 'I miss home, but I learn something every day. They’ve welcomed me really well.', 'Extraño mi casa, pero aprendo todos los días. Me recibieron muy bien.', 'Mi manca casa, ma imparo ogni giorno. Mi hanno accolto benissimo.', 'La maison me manque, mais j’apprends chaque jour. On m’a très bien accueilli.|La maison me manque, mais j’apprends chaque jour. On m’a très bien accueillie.'),
      X('Já tenho a minha rotina: treino, casa e um restaurante que me conhece pelo nome.', 'I have my routine now: training, home and a restaurant that knows me by name.', 'Ya tengo mi rutina: entrenamiento, casa y un restaurante que me conoce por el nombre.', 'Ho già la mia routine: allenamento, casa e un ristorante che mi conosce per nome.', 'J’ai déjà ma routine : entraînement, maison et un restaurant qui me connaît par mon prénom.'),
      X('Quem tem que se adaptar é a defesa deles. Eu cheguei pronto.|Quem tem que se adaptar é a defesa deles. Eu cheguei pronta.', 'It’s their defence that has to adapt. I arrived ready.', 'La que tiene que adaptarse es la defensa de ellos. Yo llegué listo.|La que tiene que adaptarse es la defensa de ellos. Yo llegué lista.', 'È la loro difesa che deve ambientarsi. Io sono arrivato pronto.|È la loro difesa che deve ambientarsi. Io sono arrivata pronta.', 'C’est leur défense qui doit s’adapter. Moi, je suis arrivé prêt.|C’est leur défense qui doit s’adapter. Moi, je suis arrivée prête.'),
      X('O frio incomoda, a comida é estranha e o povo fala rápido demais. Pergunta outra.', 'The cold is annoying, the food is weird and people talk too fast. Next question.', 'El frío molesta, la comida es rara y la gente habla demasiado rápido. Otra pregunta.', 'Il freddo dà fastidio, il cibo è strano e la gente parla troppo in fretta. Altra domanda.', 'Le froid m’agace, la cuisine est bizarre et les gens parlent trop vite. Question suivante.')], [
      X('A torcida daqui vai gostar de ouvir isso. A de lá também.', 'The fans back home will like hearing that. The ones there too.', 'A la hinchada de aquí le va a gustar oír eso. A la de allá también.', 'Ai tifosi di casa farà piacere sentirlo. A quelli di laggiù pure.', 'Les supporters d’ici vont aimer entendre ça. Ceux de là-bas aussi.'),
      X('Pelo nome! Então já é de casa.', 'By name! So you’re a local already.', '¡Por el nombre! Entonces ya eres de la casa.', 'Per nome! Allora sei già di casa.', 'Par ton prénom ! Tu es déjà chez toi, alors.'),
      X('Essa frase vai abrir o jornal aqui no Brasil.', 'That line will open the news back in Brazil.', 'Esa frase va a abrir el noticiero en Brasil.', 'Questa frase aprirà il telegiornale in Brasile.', 'Cette phrase va ouvrir le journal au Brésil.'),
      X('Anotado. Torço para que ninguém do clube esteja traduzindo.', 'Noted. I hope nobody at the club is translating.', 'Anotado. Espero que nadie del club esté traduciendo.', 'Annotato. Spero che nessuno del club stia traducendo.', 'C’est noté. J’espère que personne au club ne traduit.')], FX_NEU),
    S57('fora2', 'antes', X('O que mais faz falta do Brasil quando o treino acaba?', 'What do you miss most about Brazil when training is over?', '¿Qué es lo que más extrañas de Brasil cuando termina el entrenamiento?', 'Cosa ti manca di più del Brasile quando finisce l’allenamento?', 'Qu’est-ce qui te manque le plus du Brésil quand l’entraînement est fini ?'), [
      X('A minha gente. Eu ligo para casa toda noite, sem falhar.', 'My people. I call home every night, without fail.', 'Mi gente. Llamo a casa todas las noches, sin falta.', 'La mia gente. Chiamo casa ogni sera, senza saltarne una.', 'Les miens. J’appelle la maison tous les soirs, sans exception.'),
      X('Arroz, feijão e o barulho da rua. O resto a gente ajeita.', 'Rice, beans and the noise of the street. The rest you sort out.', 'Arroz, frijoles y el ruido de la calle. Lo demás se arregla.', 'Riso, fagioli e il rumore della strada. Il resto si sistema.', 'Du riz, des haricots et le bruit de la rue. Le reste, ça s’arrange.'),
      X('Nada. Eu saí para vencer, não para sentir saudade.', 'Nothing. I left to win, not to be homesick.', 'Nada. Me fui para ganar, no para extrañar.', 'Niente. Sono partito per vincere, non per avere nostalgia.|Niente. Sono partita per vincere, non per avere nostalgia.', 'Rien. Je suis parti pour gagner, pas pour avoir le mal du pays.|Rien. Je suis partie pour gagner, pas pour avoir le mal du pays.'),
      X('De jornalista ligando é que eu não sinto falta nenhuma.', 'Reporters calling is the one thing I don’t miss at all.', 'Que me llamen los periodistas es lo que no extraño para nada.', 'Dei giornalisti che chiamano non sento proprio la mancanza.', 'Les journalistes qui appellent, ça, ça ne me manque pas du tout.')], [
      X('Alguém em casa acabou de ficar com os olhos cheios.', 'Someone back home just got teary-eyed.', 'A alguien en casa se le acaban de llenar los ojos.', 'Qualcuno a casa ha appena gli occhi lucidi.', 'Quelqu’un à la maison vient d’avoir les larmes aux yeux.'),
      X('Arroz e feijão: a seleção que nunca perde.', 'Rice and beans: the team that never loses.', 'Arroz y frijoles: la selección que nunca pierde.', 'Riso e fagioli: la nazionale che non perde mai.', 'Riz et haricots : l’équipe qui ne perd jamais.'),
      X('Direto. Vou respeitar.', 'Straight to the point. I’ll respect that.', 'Directo. Lo voy a respetar.', 'Diretto. Lo rispetto.|Diretta. Lo rispetto.', 'Direct. Je respecte.|Directe. Je respecte.'),
      X('Recado recebido. A redação também te ama.', 'Message received. The newsroom loves you too.', 'Mensaje recibido. La redacción también te quiere.', 'Messaggio ricevuto. Anche la redazione ti vuole bene.', 'Message reçu. La rédaction t’aime aussi.')], FX_NEU),
    S57('fora3', 'depois', X('O futebol daqui é muito diferente do nosso? O que mudou no seu jogo?', 'Is the football here very different from ours? What has changed in your game?', '¿El fútbol de aquí es muy distinto al nuestro? ¿Qué cambió en tu juego?', 'Il calcio di qui è molto diverso dal nostro? Cos’è cambiato nel tuo gioco?', 'Le football d’ici est très différent du nôtre ? Qu’est-ce qui a changé dans ton jeu ?'), [
      X('Muito. Eu ouço os mais velhos do elenco e tento aprender rápido.', 'Very. I listen to the older players and try to learn fast.', 'Mucho. Escucho a los mayores del plantel y trato de aprender rápido.', 'Molto. Ascolto i più esperti della rosa e cerco di imparare in fretta.', 'Très. J’écoute les anciens de l’effectif et j’essaie d’apprendre vite.'),
      X('A bola chega mais rápido, então eu penso antes. É só isso.', 'The ball arrives faster, so I think earlier. That’s all.', 'La pelota llega más rápido, entonces pienso antes. Es solo eso.', 'La palla arriva più veloce, quindi penso prima. Tutto qui.', 'Le ballon arrive plus vite, alors je pense plus tôt. C’est tout.'),
      X('Eles é que estão aprendendo comigo. Drible não se ensina aqui.', 'They’re the ones learning from me. Nobody teaches dribbling here.', 'Son ellos los que aprenden de mí. Aquí no se enseña la gambeta.', 'Sono loro che imparano da me. Qui il dribbling non lo insegna nessuno.', 'Ce sont eux qui apprennent de moi. Ici, personne n’enseigne le dribble.'),
      X('É mais fácil do que eu pensava. Achei que ia ter marcação.', 'It’s easier than I thought. I expected some marking.', 'Es más fácil de lo que pensaba. Creí que iba a haber marca.', 'È più facile di quanto pensassi. Credevo che ci fosse una marcatura.', 'C’est plus facile que je ne pensais. Je croyais qu’il y aurait du marquage.')], [
      X('Quem ouve cresce mais rápido.', 'Those who listen grow faster.', 'Quien escucha crece más rápido.', 'Chi ascolta cresce più in fretta.', 'Qui écoute progresse plus vite.'),
      X('Parece simples quando você explica.', 'It sounds simple when you explain it.', 'Parece simple cuando lo explicas.', 'Sembra semplice quando lo spieghi tu.', 'Ça a l’air simple quand tu l’expliques.'),
      X('Já vi que o orgulho veio na mala.', 'I see the pride came along in the suitcase.', 'Ya veo que el orgullo vino en la maleta.', 'Vedo che l’orgoglio era in valigia.', 'Je vois que la fierté était dans la valise.'),
      X('Os zagueiros daqui vão adorar saber disso.', 'The defenders here will love to hear that.', 'A los defensores de aquí les va a encantar saberlo.', 'I difensori di qui saranno felici di saperlo.', 'Les défenseurs d’ici vont adorer l’apprendre.')], FX_NEU),
    S57('fora4', 'depois', X('No Brasil já se fala em seleção. Pensa nisso daí, tão longe?', 'Back in Brazil people are already talking about the national team. Do you think about it from so far away?', 'En Brasil ya se habla de la selección. ¿Piensas en eso desde tan lejos?', 'In Brasile si parla già di nazionale. Ci pensi da così lontano?', 'Au Brésil, on parle déjà de la sélection. Tu y penses, de si loin ?'), [
      X('Todo dia. Mas primeiro eu preciso merecer aqui.', 'Every day. But first I have to earn it here.', 'Todos los días. Pero primero tengo que merecerlo aquí.', 'Ogni giorno. Ma prima devo meritarmelo qui.', 'Tous les jours. Mais je dois d’abord le mériter ici.'),
      X('Se chamarem, eu vou. Se não, eu treino mais.', 'If they call me, I’ll go. If not, I’ll train more.', 'Si me llaman, voy. Si no, entreno más.', 'Se mi chiamano, vado. Se no, mi alleno di più.', 'S’ils m’appellent, j’y vais. Sinon, je m’entraîne plus.'),
      X('A seleção precisa de quem joga em alto nível. Eu jogo.', 'The national team needs top-level players. I am one.', 'La selección necesita a quien juega en alto nivel. Yo juego.', 'La nazionale ha bisogno di chi gioca ad alto livello. Io ci gioco.', 'La sélection a besoin de joueurs de haut niveau. J’en fais partie.'),
      X('Se não me chamarem, o problema é de quem não vê jogo.', 'If they don’t call me, that’s a problem for whoever doesn’t watch games.', 'Si no me llaman, el problema es de quien no ve partidos.', 'Se non mi chiamano, il problema è di chi non guarda le partite.', 'S’ils ne m’appellent pas, c’est le problème de ceux qui ne regardent pas les matchs.')], [
      X('Pé no chão até a oito mil quilômetros. Bonito.', 'Feet on the ground even thousands of miles away. Nice.', 'Los pies en la tierra hasta a miles de kilómetros. Lindo.', 'Piedi per terra anche a migliaia di chilometri. Bello.', 'Les pieds sur terre, même à des milliers de kilomètres. Beau.'),
      X('Resposta de quem dorme tranquilo.', 'The answer of someone who sleeps well.', 'Respuesta de quien duerme tranquilo.', 'La risposta di chi dorme sereno.', 'La réponse de quelqu’un qui dort bien.'),
      X('O recado chegou inteiro do lado de cá.', 'The message came through loud and clear on this side.', 'El mensaje llegó entero de este lado.', 'Il messaggio è arrivato intero da questa parte.', 'Le message est bien arrivé de ce côté-ci.'),
      X('O técnico da seleção assiste a este canal, viu?', 'The national team coach watches this channel, you know?', 'El técnico de la selección ve este canal, ¿eh?', 'Il ct guarda questo canale, sai?', 'Le sélectionneur regarde cette chaîne, tu sais ?')], FX_NEU),
    S57('faltouJogo', 'antes', X('Você não apareceu no último jogo do {1}. O que aconteceu?', 'You didn’t show up for {1}’s last game. What happened?', 'No apareciste en el último partido de {1}. ¿Qué pasó?', 'Hai saltato l’ultima partita del {1}. Cos’è successo?', 'Tu as manqué le dernier match de {1}. Que s’est-il passé ?'), [
      X('Errei, e já pedi desculpa ao grupo. Não vai se repetir.', 'I messed up, and I’ve already apologized to the squad. It won’t happen again.', 'Me equivoqué, y ya le pedí disculpas al grupo. No se va a repetir.', 'Ho sbagliato e ho già chiesto scusa al gruppo. Non si ripeterà.', 'J’ai fait une erreur et j’ai déjà présenté mes excuses au groupe. Ça ne se reproduira pas.'),
      X('Foi um problema pessoal. Resolvi com o técnico, está tudo certo.', 'It was a personal matter. I sorted it out with the coach, all good.', 'Fue un tema personal. Lo hablé con el técnico, está todo bien.', 'Era una questione personale. Ho chiarito con il mister, tutto a posto.', 'C’était une affaire personnelle. J’ai réglé ça avec le coach, tout va bien.'),
      X('Isso é assunto interno. Próxima pergunta.', 'That’s an internal matter. Next question.', 'Eso es un tema interno. Siguiente pregunta.', 'È una questione interna. Prossima domanda.', 'C’est une affaire interne. Question suivante.'),
      X('O time jogou sem mim e viu a falta que eu faço. De nada.', 'The team played without me and saw how much they miss me. You’re welcome.', 'El equipo jugó sin mí y vio cuánto me necesita. De nada.', 'La squadra ha giocato senza di me e ha visto quanto le manco. Prego.', 'L’équipe a joué sans moi et a vu à quel point je lui manque. De rien.')], [
      X('Reconhecer o erro já é um começo. A torcida vai cobrar em campo.', 'Owning the mistake is a start. The fans will want it on the pitch.', 'Reconocer el error ya es un comienzo. La hinchada va a exigir en la cancha.', 'Ammettere l’errore è già un inizio. I tifosi vorranno vederlo in campo.', 'Reconnaître l’erreur, c’est un début. Les supporters attendront la suite sur le terrain.'),
      X('Assunto resolvido, então. Vamos ver a resposta hoje.', 'Settled, then. Let’s see the response today.', 'Tema resuelto, entonces. Veremos la respuesta hoy.', 'Questione chiusa, allora. Vediamo la risposta oggi.', 'Affaire réglée, alors. On verra la réponse aujourd’hui.'),
      X('Sem explicação, a desconfiança só cresce. Anotado.', 'Without an explanation, the doubts only grow. Noted.', 'Sin explicación, la desconfianza solo crece. Anotado.', 'Senza spiegazioni, i dubbi crescono. Preso nota.', 'Sans explication, la méfiance grandit. C’est noté.'),
      X('Os seus companheiros vão adorar ouvir isso. Boa sorte no vestiário.', 'Your teammates will love hearing that. Good luck in the dressing room.', 'A tus compañeros les va a encantar escuchar eso. Suerte en el vestuario.', 'I tuoi compagni adoreranno sentirlo. Buona fortuna nello spogliatoio.', 'Tes coéquipiers vont adorer entendre ça. Bonne chance au vestiaire.')],
      [[0.6, 'disciplinado', 2], [0, null, 0], [-0.4, null, 0], [-1.2, 'humilde', -3]]),
    S57('redesCritica', 'antes', X('Nas redes, a torcida pegou pesado com você esta semana. Você lê os comentários?', 'Fans have been hard on you online this week. Do you read the comments?', 'En las redes la hinchada te dio duro esta semana. ¿Lees los comentarios?', 'Sui social i tifosi ti hanno attaccato questa settimana. Leggi i commenti?', 'Sur les réseaux, les supporters ont été durs avec toi cette semaine. Tu lis les commentaires ?'), [
      X('Leio, sim. Quando a crítica é justa, eu uso para melhorar.', 'I do. When the criticism is fair, I use it to get better.', 'Sí, los leo. Cuando la crítica es justa, la uso para mejorar.', 'Sì, li leggo. Quando la critica è giusta, la uso per migliorare.', 'Oui, je les lis. Quand la critique est juste, je m’en sers pour progresser.'),
      X('Dou uma olhada, mas não deixo mexer comigo. A resposta é no campo.', 'I glance at them, but I don’t let them get to me. The answer is on the pitch.', 'Les echo un vistazo, pero no dejo que me afecten. La respuesta está en la cancha.', 'Ci do un’occhiata, ma non mi lascio condizionare. La risposta è in campo.', 'J’y jette un œil, mais je ne me laisse pas atteindre. La réponse, c’est sur le terrain.'),
      X('Torcedor de sofá fala muito. Queria ver eles aqui dentro.', 'Couch fans talk a lot. I’d like to see them out here.', 'El hincha de sillón habla mucho. Quisiera verlos acá adentro.', 'I tifosi da divano parlano tanto. Vorrei vederli qui dentro.', 'Les supporters de canapé parlent beaucoup. J’aimerais les voir ici.'),
      X('Bloqueei todo mundo. Quem fala mal de mim não merece me ver jogar.', 'I blocked everyone. Whoever trash-talks me doesn’t deserve to watch me play.', 'Bloqueé a todos. Quien habla mal de mí no merece verme jugar.', 'Ho bloccato tutti. Chi parla male di me non merita di vedermi giocare.', 'J’ai bloqué tout le monde. Ceux qui me critiquent ne méritent pas de me voir jouer.')], [
      X('Ouvir a crítica sem se esconder: a torcida costuma respeitar isso.', 'Taking criticism without hiding: fans tend to respect that.', 'Escuchar la crítica sin esconderse: la hinchada suele respetar eso.', 'Ascoltare le critiche senza nascondersi: i tifosi di solito lo rispettano.', 'Écouter la critique sans se cacher : les supporters respectent ça, en général.'),
      X('Cabeça boa. Hoje tem a chance de virar o assunto.', 'Good head. Today’s a chance to change the conversation.', 'Buena cabeza. Hoy tiene la oportunidad de cambiar el tema.', 'Testa giusta. Oggi c’è l’occasione di cambiare discorso.', 'Bonne mentalité. Aujourd’hui, c’est l’occasion de changer de sujet.'),
      X('Chamar a torcida de "sofá" vai render mais uma semana de comentário.', 'Calling the fans "couch fans" will buy another week of comments.', 'Llamar "de sillón" a la hinchada va a dar otra semana de comentarios.', 'Chiamare i tifosi "da divano" porterà un’altra settimana di commenti.', 'Traiter les supporters "de canapé" va relancer les commentaires pour une semaine.'),
      X('Bloquear a torcida inteira... é uma estratégia. Corajosa, eu diria.', 'Blocking the entire fan base... that’s a strategy. A bold one, I’d say.', 'Bloquear a toda la hinchada... es una estrategia. Valiente, diría yo.', 'Bloccare tutta la tifoseria... è una strategia. Coraggiosa, direi.', 'Bloquer tous les supporters... c’est une stratégie. Courageuse, je dirais.')],
      [[0.7, 'confiante', 2], [0.4, 'tranquilo', 2], [-0.6, null, 0], [-1.4, 'tranquilo', -3]]),
    S57('redesViral', 'antes', X('Você viralizou esta semana. Como lida com tanta gente falando de você?', 'You went viral this week. How do you handle so many people talking about you?', 'Te hiciste viral esta semana. ¿Cómo manejas que tanta gente hable de ti?', 'Questa settimana sei ovunque sui social. Come gestisci tanta gente che parla di te?', 'Tu as fait le buzz cette semaine. Comment tu gères autant de gens qui parlent de toi ?'), [
      X('Fico feliz, mas tento não me deslumbrar. Amanhã é outro dia.', 'I’m happy, but I try not to get dazzled. Tomorrow is another day.', 'Me alegra, pero trato de no marearme. Mañana es otro día.', 'Mi fa piacere, ma cerco di non montarmi la testa. Domani è un altro giorno.', 'Ça me fait plaisir, mais j’essaie de ne pas m’emballer. Demain est un autre jour.'),
      X('Deixo o celular de lado e foco no treino. Funciona.', 'I put the phone down and focus on training. It works.', 'Dejo el celular a un lado y me enfoco en entrenar. Funciona.', 'Metto da parte il telefono e penso all’allenamento. Funziona.', 'Je pose le téléphone et je me concentre sur l’entraînement. Ça marche.'),
      X('Viralizou porque eu tenho algo diferente. Não é sorte.', 'It went viral because I’ve got something different. It’s not luck.', 'Se hizo viral porque tengo algo distinto. No es suerte.', 'È diventato virale perché ho qualcosa di diverso. Non è fortuna.', 'Ça a fait le buzz parce que j’ai quelque chose de différent. Ce n’est pas de la chance.'),
      X('Ainda é pouco. Quero ver quando eu fizer tudo o que eu sei.', 'That’s nothing yet. Wait till I show everything I can do.', 'Todavía es poco. Esperá a que muestre todo lo que sé.', 'È ancora poco. Aspetta che mostri tutto quello che so fare.', 'C’est encore rien. Attends que je montre tout ce que je sais faire.')], [
      X('Pé no chão com o celular apitando: raro de ver.', 'Feet on the ground with the phone buzzing: rare to see.', 'Los pies en la tierra con el celular sonando: raro de ver.', 'Piedi per terra col telefono che squilla: raro da vedere.', 'Les pieds sur terre avec le téléphone qui vibre : c’est rare.'),
      X('Desligar o celular: conselho que vale para muita gente.', 'Switching off the phone: advice a lot of people could use.', 'Apagar el celular: un consejo que le sirve a mucha gente.', 'Spegnere il telefono: un consiglio utile a tanti.', 'Éteindre le téléphone : un conseil qui servirait à beaucoup.'),
      X('Algo diferente, mas a régua subiu. Vamos cobrar.', 'Something different, but the bar is high now. We’ll hold you to it.', 'Algo distinto, pero con la vara bien alta. Lo vamos a exigir.', 'Qualcosa di diverso, ma con l’asticella alta. Lo pretenderemo.', 'Quelque chose de différent, mais la barre est haute maintenant. On attendra la suite.'),
      X('Promessa grande na frente das câmeras. A internet não esquece.', 'A big promise in front of the cameras. The internet never forgets.', 'Una promesa grande frente a las cámaras. Internet no olvida.', 'Una grande promessa davanti alle telecamere. Internet non dimentica.', 'Une grosse promesse devant les caméras. Internet n’oublie rien.')],
      [[0.6, 'humilde', 2], [0.4, 'disciplinado', 2], [0, 'confiante', 2], [-0.8, 'humilde', -3]]),
    S57('pet', 'pessoal', X('Soube que tem bicho novo na sua casa, o tal de {3}! Como está a rotina?', 'I hear there’s a new pet at your place, little {3}! How’s the routine?', '¡Me enteré de que hay una mascota nueva en tu casa, {3}! ¿Cómo va la rutina?', 'Ho saputo che c’è un nuovo animale a casa tua, {3}! Com’è la routine?', 'Il paraît qu’il y a un nouvel animal chez toi, {3} ! Comment ça se passe ?'), [
      X('Mudou a minha vida. Depois do treino, tem alguém feliz me esperando em casa.', 'It changed my life. After training, someone’s waiting at home, happy to see me.', 'Me cambió la vida. Después del entrenamiento, hay alguien feliz esperándome en casa.', 'Mi ha cambiato la vita. Dopo l’allenamento c’è qualcuno felice che mi aspetta a casa.', 'Ça a changé ma vie. Après l’entraînement, quelqu’un m’attend tout content à la maison.'),
      X('Tranquila. Comida na hora, passeio, carinho. Igual atleta.', 'Easy. Meals on time, walks, cuddles. Just like an athlete.', 'Tranquila. Comida a horario, paseo, mimos. Como un atleta.', 'Tranquilla. Pappa puntuale, passeggiata, coccole. Come un atleta.', 'Tranquille. Repas à l’heure, balade, câlins. Comme un athlète.'),
      X('Já virou estrela. Vai ter mais seguidor que muito jogador por aí.', 'Already a star. Will have more followers than a lot of players out there.', 'Ya es una estrella. Va a tener más seguidores que muchos jugadores.', 'È già una star. Avrà più follower di tanti giocatori.', 'C’est déjà une star. Plus d’abonnés que beaucoup de joueurs, bientôt.'),
      X('Só aceito foto com patrocínio. Bicho de craque também cobra cachê.', 'Photos only with a sponsor. A star’s pet charges a fee too.', 'Fotos solo con patrocinio. La mascota de un crack también cobra.', 'Foto solo con sponsor. Anche l’animale di un campione si fa pagare.', 'Photos seulement avec un sponsor. L’animal d’un crack, ça se paie aussi.')], [
      X('Que coisa boa. Bicho em casa faz bem para cabeça de atleta.', 'That’s lovely. A pet at home is good for an athlete’s head.', 'Qué lindo. Una mascota en casa le hace bien a la cabeza de un atleta.', 'Che bello. Un animale in casa fa bene alla testa di un atleta.', 'C’est beau. Un animal à la maison, ça fait du bien au mental d’un athlète.'),
      X('Rotina de atleta até para {3}! Quero foto, hein.', 'An athlete’s routine even for {3}! I want a photo, okay?', '¡Rutina de atleta hasta para {3}! Quiero foto, eh.', 'Routine da atleta anche per {3}! Voglio una foto, eh.', 'Une routine d’athlète même pour {3} ! Je veux une photo, hein.'),
      X('Disputa de seguidores dentro de casa. Essa eu vou acompanhar.', 'A follower battle at home. I’ll be keeping an eye on that.', 'Una pelea de seguidores dentro de casa. Esa la voy a seguir.', 'Una sfida di follower in casa. Questa la seguo.', 'Une bataille d’abonnés à la maison. Je vais suivre ça.'),
      X('Cachê para foto do bicho... nem a minha emissora paga isso.', 'A fee for pet photos... not even my network pays that much.', 'Cobrar por fotos de la mascota... ni mi canal paga eso.', 'Un cachet per le foto dell’animale... nemmeno la mia rete paga tanto.', 'Un cachet pour les photos de l’animal... même ma chaîne ne paie pas ça.')],
      [[0.5, 'tranquilo', 2], [0.4, 'disciplinado', 1], [0.1, null, 0], [-0.5, 'humilde', -2]]),
    S57('assistencia', 'depois', X('Hoje você não fez gol, mas serviu os companheiros. Prefere dar o passe ou marcar?', 'You didn’t score today, but you set your teammates up. Do you prefer assisting or scoring?', 'Hoy no hiciste goles, pero asististe a tus compañeros. ¿Prefieres dar el pase o marcar?', 'Oggi niente gol, ma hai servito i compagni. Preferisci l’assist o il gol?', 'Pas de but aujourd’hui, mais tu as servi tes coéquipiers. Tu préfères la passe ou le but ?'), [
      X('O passe. Ver o companheiro comemorar é tão bom quanto marcar.', 'The pass. Seeing a teammate celebrate is as good as scoring.', 'El pase. Ver a un compañero festejar es tan lindo como marcar.', 'L’assist. Vedere un compagno esultare è bello quanto segnare.', 'La passe. Voir un coéquipier célébrer, c’est aussi bon que marquer.'),
      X('O que o jogo pedir. Hoje pediu o passe.', 'Whatever the game asks for. Today it asked for the pass.', 'Lo que pida el partido. Hoy pidió el pase.', 'Quello che chiede la partita. Oggi chiedeva l’assist.', 'Ce que le match demande. Aujourd’hui, il demandait la passe.'),
      X('Dei o passe porque ninguém mais pensa nesse time.', 'I passed because nobody else on this team thinks.', 'Di el pase porque nadie más piensa en este equipo.', 'Ho fatto l’assist perché in questa squadra nessun altro pensa.', 'J’ai fait la passe parce que personne d’autre ne réfléchit dans cette équipe.'),
      X('Os gols deles são meus também. Podem colocar na minha conta.', 'Their goals are mine too. Put them on my tab.', 'Sus goles también son míos. Pónganlos en mi cuenta.', 'I loro gol sono anche miei. Metteteli sul mio conto.', 'Leurs buts sont aussi les miens. Mettez-les sur mon compte.')], [
      X('Generosidade em campo. O vestiário agradece.', 'Generosity on the pitch. The dressing room will thank you.', 'Generosidad en la cancha. El vestuario lo agradece.', 'Generosità in campo. Lo spogliatoio ringrazia.', 'La générosité sur le terrain. Le vestiaire te remercie.'),
      X('Leitura de jogo. É isso que separa os bons.', 'Reading the game. That’s what sets the good ones apart.', 'Lectura de juego. Eso es lo que distingue a los buenos.', 'Lettura del gioco. È questo che distingue i bravi.', 'La lecture du jeu. C’est ce qui fait la différence.'),
      X('Os seus companheiros talvez não gostem de ouvir que "não pensam".', 'Your teammates may not enjoy hearing they "don’t think".', 'A tus compañeros quizá no les guste oír que "no piensan".', 'Ai tuoi compagni forse non piacerà sentire che "non pensano".', 'Tes coéquipiers n’aimeront peut-être pas entendre qu’ils "ne réfléchissent pas".'),
      X('Gol na conta de quem deu o passe... a estatística discorda.', 'Goals on the passer’s tab... the stats beg to differ.', 'Goles a cuenta de quien dio el pase... la estadística no opina igual.', 'Gol sul conto di chi ha fatto l’assist... le statistiche non sono d’accordo.', 'Des buts sur le compte du passeur... les statistiques ne sont pas d’accord.')],
      [[0.6, 'humilde', 2], [0.3, null, 0], [-0.7, 'humilde', -2], [-0.9, 'humilde', -3]]),
    // (9.10.0) o jogo que foi para a prorrogação: só quando ela aconteceu (r.pr), com ou sem pênaltis depois
    S57('prorrogaV', 'depois', X('Noventa minutos não bastaram contra o {2}. De onde o time tirou perna para a prorrogação?', 'Ninety minutes weren’t enough against {2}. Where did the team find the legs for extra time?', 'Noventa minutos no alcanzaron contra {2}. ¿De dónde sacó piernas el equipo para la prórroga?', 'Novanta minuti non sono bastati contro il {2}. Dove ha trovato le gambe la squadra per i supplementari?', 'Quatre-vingt-dix minutes n’ont pas suffi contre {2}. Où l’équipe a-t-elle trouvé les jambes pour la prolongation ?'), [
      X('Do banco, da torcida e de quem corria do meu lado. Uma pessoa só não aguenta.', 'From the bench, the fans and the teammate next to you. Nobody lasts that long alone.', 'Del banco, de la hinchada y de quien corría a mi lado. Una persona sola no aguanta.', 'Dalla panchina, dai tifosi e da chi correva accanto a me. Una persona sola non regge.', 'Du banc, des supporters et de ceux qui couraient à côté de moi. Une personne seule ne tient pas.'),
      X('Do treino. A gente corre a semana inteira para um dia desses.', 'From training. We run all week for a day like this.', 'Del entrenamiento. Corremos toda la semana para un día así.', 'Dall’allenamento. Corriamo tutta la settimana per una giornata così.', 'De l’entraînement. On court toute la semaine pour un jour comme celui-là.'),
      X('Se tivessem jogado direito nos noventa, eu já estava em casa.', 'If they’d played properly for ninety minutes, I’d be home by now.', 'Si hubieran jugado bien los noventa, yo ya estaría en casa.', 'Se avessero giocato bene nei novanta, sarei già a casa.', 'S’ils avaient bien joué pendant quatre-vingt-dix minutes, je serais déjà chez moi.'),
      X('Eu jogava mais trinta. Quem pediu água foram eles.', 'I could have played thirty more. They were the ones begging for water.', 'Yo jugaba treinta más. Los que pidieron agua fueron ellos.', 'Io ne giocavo altri trenta. A chiedere l’acqua sono stati loro.', 'J’en jouais trente de plus. Ce sont eux qui réclamaient de l’eau.')], [
      X('Vitória de grupo, no cansaço. A torcida vai lembrar dessa.', 'A team win, on tired legs. The fans will remember this one.', 'Victoria de grupo, con el cansancio encima. La hinchada la va a recordar.', 'Vittoria di gruppo, a gambe stanche. I tifosi la ricorderanno.', 'Une victoire de groupe, dans la fatigue. Les supporters s’en souviendront.'),
      X('Preparo físico ganha jogo grande. Está anotado.', 'Fitness wins big games. Noted.', 'El físico gana partidos grandes. Anotado.', 'La preparazione fisica vince le partite importanti. Annotato.', 'La condition physique gagne les grands matchs. C’est noté.'),
      X('Ganhou e ainda saiu cobrando o próprio time? Isso dá conversa no vestiário.', 'You won and still had a go at your teammates? That’ll be talked about in the dressing room.', '¿Ganaron y encima le reclamas a tu propio equipo? Eso trae charla en el vestuario.', 'Avete vinto e te la prendi pure con la tua squadra? Nello spogliatoio se ne parlerà.', 'Vous gagnez et tu t’en prends quand même à ta propre équipe ? Ça va discuter au vestiaire.'),
      X('O {2} ouviu essa. No próximo encontro eles cobram.', '{2} heard that. They’ll want payback next time.', '{2} escuchó eso. En el próximo cruce se la cobran.', 'Il {2} l’ha sentita. Al prossimo incontro presenteranno il conto.', '{2} a entendu ça. La prochaine fois, ils voudront leur revanche.')],
      [[0.7, 'humilde', 2], [0.4, 'tranquilo', 1], [-0.7, 'humilde', -2], [-0.8, 'humilde', -2]]),
    S57('prorrogaD', 'depois', X('Foram cento e vinte minutos, e no fim deu {2}. O que pesou mais?', 'It took a hundred and twenty minutes, and in the end it was {2}. What made the difference?', 'Fueron ciento veinte minutos y al final ganó {2}. ¿Qué pesó más?', 'Sono stati centoventi minuti e alla fine ha vinto il {2}. Che cosa ha pesato di più?', 'Cent vingt minutes, et à la fin c’est {2} qui l’emporte. Qu’est-ce qui a fait la différence ?'), [
      X('O mérito é deles. A gente deixou tudo em campo e não deu.', 'Credit to them. We left everything out there and it wasn’t enough.', 'El mérito es de ellos. Dejamos todo en la cancha y no alcanzó.', 'Il merito è loro. Abbiamo dato tutto in campo e non è bastato.', 'Tout le mérite leur revient. On a tout donné et ça n’a pas suffi.'),
      X('Detalhe. Num jogo desses, quem erra por último perde.', 'Fine details. In a game like that, whoever makes the last mistake loses.', 'Un detalle. En un partido así pierde el que se equivoca último.', 'Un dettaglio. In una partita così perde chi sbaglia per ultimo.', 'Un détail. Dans un match pareil, le dernier qui se trompe a perdu.'),
      X('Pesou ter gente que parou de correr. Quem viu o jogo sabe quem.', 'What hurt us was people who stopped running. Anyone who watched knows who.', 'Pesó que algunos dejaron de correr. Quien vio el partido sabe quiénes.', 'Ha pesato che qualcuno ha smesso di correre. Chi ha visto la partita sa chi.', 'Certains ont arrêté de courir. Ceux qui ont vu le match savent qui.'),
      X('Nada pesou. Se jogar de novo amanhã, a gente ganha.', 'Nothing did. Play it again tomorrow and we win.', 'No pesó nada. Si se juega de nuevo mañana, ganamos.', 'Niente. Se si rigioca domani, vinciamo noi.', 'Rien. On rejoue demain et on gagne.')], [
      X('Cabeça erguida depois de uma dessas não é fácil. Valeu por parar aqui.', 'Keeping your head up after that isn’t easy. Thanks for stopping.', 'Salir con la cabeza en alto después de algo así no es fácil. Gracias por parar.', 'Uscire a testa alta dopo una partita così non è facile. Grazie per il tuo tempo.', 'Garder la tête haute après ça n’est pas facile. Merci pour ces quelques mots.'),
      X('Frio e direto. É assim mesmo no mata-mata.', 'Cool and direct. That’s knockout football.', 'Frío y directo. Así es la eliminación directa.', 'Freddo e diretto. L’eliminazione diretta è così.', 'Froid et direct. C’est ça, l’élimination directe.'),
      X('Você acabou de apontar o dedo para o próprio time. Amanhã isso é manchete.', 'You’ve just pointed the finger at your own team. That’s tomorrow’s headline.', 'Acabas de señalar a tu propio equipo. Mañana eso es titular.', 'Hai appena puntato il dito contro la tua squadra. Domani è un titolo di giornale.', 'Tu viens de montrer du doigt ta propre équipe. Demain, ça fait la une.'),
      X('Só que não tem jogo amanhã. O placar é esse.', 'Except there’s no game tomorrow. The result stands.', 'Pero mañana no hay partido. El resultado es ese.', 'Peccato che domani non si giochi. Il risultato è questo.', 'Sauf qu’il n’y a pas de match demain. Le score est là.')],
      [[0.8, 'humilde', 2], [0.4, 'tranquilo', 1], [-1, 'humilde', -3], [-0.5, null, 0]]),
    S57('goleada', 'depois', X('Goleada de {3} no {2}. Deu até pena?', 'A {3} thrashing of {2}. Did you feel sorry for them?', 'Goleada {3} a {2}. ¿Hasta dio pena?', 'Goleada per {3} al {2}. Ti hanno fatto pena?', 'Une raclée {3} contre {2}. Ils t’ont fait de la peine ?'), [
      X('Pena não, respeito. Num outro dia pode ser o contrário.', 'Not pity, respect. On another day it could be the other way round.', 'Pena no, respeto. Otro día puede ser al revés.', 'Pena no, rispetto. Un altro giorno può andare al contrario.', 'Pas de la pitié, du respect. Un autre jour, ça peut être l’inverse.'),
      X('Foi o nosso dia. Agora é esquecer e pensar no próximo.', 'It was our day. Now we forget it and think about the next one.', 'Fue nuestro día. Ahora a olvidarlo y pensar en el próximo.', 'È stata la nostra giornata. Ora si dimentica e si pensa alla prossima.', 'C’était notre jour. Maintenant on oublie et on pense au prochain.'),
      X('Pena? Ninguém teve pena da gente quando a gente perdeu.', 'Sorry? Nobody felt sorry for us when we lost.', '¿Pena? Nadie tuvo pena de nosotros cuando perdimos.', 'Pena? Nessuno ha avuto pena di noi quando abbiamo perso.', 'De la peine ? Personne n’en a eu pour nous quand on a perdu.'),
      X('Se a gente quisesse, eram dez. Tiramos o pé.', 'If we’d wanted, it would’ve been ten. We eased off.', 'Si queríamos, eran diez. Levantamos el pie.', 'Se volevamo, erano dieci. Abbiamo tirato il freno.', 'Si on avait voulu, c’était dix. On a levé le pied.')], [
      X('Respeito ao adversário depois de uma goleada. Bonito de ver.', 'Respect for the opponent after a thrashing. Nice to see.', 'Respeto al rival después de una goleada. Lindo de ver.', 'Rispetto per l’avversario dopo una goleada. Bello da vedere.', 'Du respect pour l’adversaire après une raclée. Beau à voir.'),
      X('Virar a página rápido. Postura de quem quer mais.', 'Turning the page fast. The attitude of someone who wants more.', 'Dar vuelta la página rápido. Actitud de quien quiere más.', 'Voltare pagina in fretta. L’atteggiamento di chi vuole di più.', 'Tourner la page vite. L’attitude de quelqu’un qui en veut plus.'),
      X('Resposta com mágoa guardada. O {2} vai lembrar no returno.', 'An answer with a grudge in it. {2} will remember for the return game.', 'Una respuesta con rencor guardado. {2} lo va a recordar en la vuelta.', 'Una risposta piena di rancore. Il {2} se lo ricorderà al ritorno.', 'Une réponse rancunière. {2} s’en souviendra au match retour.'),
      X('"Eram dez". Essa frase vai parar no mural do vestiário do {2}.', '"It would’ve been ten." That line is going on {2}’s dressing-room wall.', '"Eran diez". Esa frase va a terminar en la pared del vestuario de {2}.', '"Erano dieci". Questa frase finirà sulla bacheca dello spogliatoio del {2}.', '"C’était dix." Cette phrase va finir au mur du vestiaire de {2}.')],
      [[0.6, 'humilde', 2], [0.4, 'tranquilo', 1], [-0.4, null, 0], [-1.2, 'humilde', -3]]),
    S57('goleadaSofrida', 'depois', X('Foi {3} contra o {2}. Uma derrota dessas machuca. O que dizer para o torcedor?', 'It finished {3} against {2}. A defeat like that hurts. What do you say to the fans?', 'Terminó {3} contra {2}. Una derrota así duele. ¿Qué le dices al hincha?', 'È finita {3} contro il {2}. Una sconfitta così fa male. Cosa dici ai tifosi?', 'C’est fini {3} contre {2}. Une défaite comme ça fait mal. Que dire aux supporters ?'), [
      X('Desculpa. Eles não merecem isso, e a gente vai responder.', 'Sorry. They don’t deserve this, and we’ll respond.', 'Perdón. No se merecen esto, y vamos a responder.', 'Scusate. Non lo meritano, e risponderemo.', 'Pardon. Ils ne méritent pas ça, et on va répondre.'),
      X('Que confiem. Dia ruim acontece, e a gente vai analisar com calma.', 'Keep the faith. Bad days happen, and we’ll go through it calmly.', 'Que confíen. Los días malos pasan, y lo vamos a analizar con calma.', 'Che abbiano fiducia. Le giornate storte capitano, e analizzeremo con calma.', 'Qu’ils gardent confiance. Les mauvais jours arrivent, on va analyser ça calmement.'),
      X('Tem gente aqui que precisa se olhar no espelho. Não vou citar nome.', 'Some people here need to take a long look in the mirror. I won’t name names.', 'Hay gente acá que tiene que mirarse al espejo. No voy a dar nombres.', 'Qui c’è gente che deve guardarsi allo specchio. Non faccio nomi.', 'Il y a des gens ici qui doivent se regarder dans la glace. Je ne citerai personne.'),
      X('Eu fiz a minha parte. Perguntem para os outros.', 'I did my part. Ask the others.', 'Yo hice mi parte. Pregúntenle a los demás.', 'Io ho fatto la mia parte. Chiedete agli altri.', 'J’ai fait ma part. Demandez aux autres.')], [
      X('Pedir desculpa depois de uma derrota dessas mostra caráter.', 'Apologizing after a loss like that shows character.', 'Pedir perdón después de una derrota así muestra carácter.', 'Chiedere scusa dopo una sconfitta così mostra carattere.', 'S’excuser après une défaite pareille, ça montre du caractère.'),
      X('Calma depois do tombo. O torcedor vai querer ver isso em campo.', 'Calm after the fall. The fans will want to see it on the pitch.', 'Calma después del golpe. El hincha va a querer verlo en la cancha.', 'Calma dopo la caduta. I tifosi vorranno vederla in campo.', 'Le calme après la chute. Les supporters voudront voir ça sur le terrain.'),
      X('Recado indireto para o vestiário. Isso vai dar o que falar.', 'An indirect message to the dressing room. That’ll get people talking.', 'Un mensaje indirecto al vestuario. Eso va a dar que hablar.', 'Un messaggio indiretto allo spogliatoio. Farà discutere.', 'Un message indirect au vestiaire. Ça va faire parler.'),
      X('Jogar a culpa nos companheiros depois de {3}... vai ser uma semana longa.', 'Blaming teammates after a {3}... it’s going to be a long week.', 'Echarle la culpa a los compañeros después de un {3}... va a ser una semana larga.', 'Dare la colpa ai compagni dopo un {3}... sarà una settimana lunga.', 'Accuser les coéquipiers après un {3}... la semaine va être longue.')],
      [[0.8, 'humilde', 2], [0.3, 'tranquilo', 2], [-0.8, 'tranquilo', -2], [-1.6, 'humilde', -4]]),
    S57('zeroZero', 'depois', X('Zero a zero com o {2}. Faltou o quê para sair o gol?', 'Nil-nil with {2}. What was missing to get a goal?', 'Cero a cero con {2}. ¿Qué faltó para el gol?', 'Zero a zero col {2}. Cosa è mancato per il gol?', 'Zéro à zéro contre {2}. Qu’est-ce qui a manqué pour marquer ?'), [
      X('Faltou eu caprichar mais no último passe. Assumo.', 'I needed to be sharper with the final pass. That’s on me.', 'Me faltó afinar el último pase. Me hago cargo.', 'Mi è mancata precisione nell’ultimo passaggio. Me ne prendo la responsabilità.', 'Il m’a manqué de la précision dans la dernière passe. J’assume.'),
      X('Faltou um detalhe. O goleiro deles também fez a parte dele.', 'Just a detail. Their keeper did his job too.', 'Faltó un detalle. Su arquero también hizo lo suyo.', 'È mancato un dettaglio. Anche il loro portiere ha fatto il suo.', 'Il a manqué un détail. Leur gardien a aussi fait son travail.'),
      X('Faltou a bola chegar. Lá na frente eu fiquei sem ninguém por perto.', 'The ball never reached me. Up front I had nobody around.', 'Faltó que llegara la pelota. Arriba no tenía a nadie cerca.', 'È mancato che arrivasse il pallone. Davanti non avevo nessuno vicino.', 'Il a manqué que le ballon arrive. Devant, je n’avais personne autour.'),
      X('Faltou o juiz deixar o jogo correr. Ele estragou a noite.', 'The ref needed to let the game flow. He ruined the night.', 'Faltó que el árbitro dejara jugar. Arruinó la noche.', 'È mancato che l’arbitro lasciasse giocare. Ha rovinato la serata.', 'Il a manqué que l’arbitre laisse jouer. Il a gâché la soirée.')], [
      X('Chamar a responsabilidade num 0 a 0. Gostei.', 'Taking responsibility in a 0-0. I like that.', 'Hacerse cargo en un 0 a 0. Me gustó.', 'Prendersi la responsabilità in uno 0 a 0. Mi piace.', 'Prendre ses responsabilités sur un 0-0. J’aime bien.'),
      X('Mérito também do adversário. Análise justa.', 'Credit to the opponent too. A fair read.', 'Mérito también del rival. Análisis justo.', 'Merito anche dell’avversario. Analisi giusta.', 'Du mérite pour l’adversaire aussi. Analyse juste.'),
      X('Reclamação de quem ficou isolado. O meio-campo vai ler isso.', 'A complaint from someone left isolated. The midfield will read that.', 'La queja de quien quedó aislado. El mediocampo lo va a leer.', 'La lamentela di chi è rimasto isolato. Il centrocampo leggerà.', 'La plainte de quelqu’un d’isolé. Le milieu va lire ça.'),
      X('Culpar o juiz num jogo sem lance polêmico... corajoso.', 'Blaming the ref in a game with no controversial calls... brave.', 'Culpar al árbitro en un partido sin jugadas polémicas... valiente.', 'Dare la colpa all’arbitro in una partita senza episodi... coraggioso.', 'Accuser l’arbitre dans un match sans action litigieuse... courageux.')],
      [[0.5, 'humilde', 2], [0.2, null, 0], [-0.5, null, 0], [-0.9, 'tranquilo', -2]]),
    // ---------------- OS EVENTOS DE RUA (eventosRua.js): o que ele fez vira pergunta. {3} = o nome do fã (o hospital)
    S57('ev_adocao', 'pessoal', X('Dizem que você adotou um bichinho que estava na rua. Verdade?', 'Word is you adopted a pet off the street. True?', 'Dicen que adoptaste un animalito que estaba en la calle. ¿Es verdad?', 'Si dice che hai adottato un animale randagio. È vero?', 'On dit que tu as adopté un animal qui vivait dans la rue. C’est vrai ?'), [
      X('Verdade. Na real, foi ele que me escolheu. Adotem, gente.', 'True. It chose me, honestly. Adopt, people.', 'Es verdad. En realidad me eligió. Adopten, gente.', 'Vero. In realtà mi ha scelto lui. Adottate, gente.', 'Vrai. En vrai, c’est lui qui a fait le choix. Adoptez, les gens.'),
      X('Verdade. Agora tem mais um na rotina lá de casa.', 'True. One more member of the household routine now.', 'Es verdad. Ahora hay uno más en la rutina de casa.', 'Vero. Ora c’è uno in più nella routine di casa.', 'Vrai. Il y a un membre de plus dans la routine à la maison.'),
      X('Foi. E quem achar que é marketing, que vá adotar também.', 'Yes. And whoever thinks it’s marketing can go adopt one too.', 'Sí. Y el que piense que es marketing, que vaya a adoptar también.', 'Sì. E chi pensa che sia marketing, vada ad adottarne uno anche lui.', 'Oui. Et ceux qui pensent que c’est du marketing n’ont qu’à adopter aussi.'),
      X('Adotei. Agora é o bicho mais famoso da cidade, cortesia minha.', 'I did. Now it’s the most famous pet in town, courtesy of me.', 'Sí. Ahora es la mascota más famosa de la ciudad, cortesía mía.', 'Sì. Ora è l’animale più famoso della città, per gentile concessione mia.', 'Oui. C’est maintenant l’animal le plus célèbre de la ville, grâce à moi.')], [
      X('Adotem: recado dado. Muita gente vai seguir o exemplo.', 'Adopt: message delivered. Lots of people will follow your lead.', 'Adopten: mensaje dado. Mucha gente va a seguir el ejemplo.', 'Adottate: messaggio arrivato. In tanti seguiranno l’esempio.', 'Adoptez : message passé. Beaucoup vont suivre l’exemple.'),
      X('Mais um na família. Que bom.', 'One more in the family. How nice.', 'Uno más en la familia. Qué bueno.', 'Uno in più in famiglia. Che bello.', 'Un de plus dans la famille. Super.'),
      X('Ninguém falou em marketing, mas agora alguém vai falar.', 'Nobody mentioned marketing, but now someone will.', 'Nadie habló de marketing, pero ahora alguien lo va a hacer.', 'Nessuno parlava di marketing, ma ora qualcuno lo farà.', 'Personne n’avait parlé de marketing, mais maintenant quelqu’un le fera.'),
      X('Até a adoção virou palco. Típico.', 'Even the adoption became a stage. Typical.', 'Hasta la adopción se volvió un escenario. Típico.', 'Anche l’adozione è diventata un palcoscenico. Tipico.', 'Même l’adoption est devenue une scène. Typique.')], FX_BOM),
    // (8.4.2) os eventos de rua novos (eventosRua2.js)
    S57('ev_assalto', 'pessoal', X('Você foi vítima de um assalto nesta semana. Como você está?', 'You were robbed this week. How are you doing?', 'Sufriste un asalto esta semana. ¿Cómo estás?', 'Questa settimana hai subito una rapina. Come stai?', 'Tu as été victime d’un braquage cette semaine. Comment vas-tu ?'), [
      X('Estou bem, e isso é o que importa. Objeto a gente compra de novo.', 'I’m fine, and that’s what matters. Things can be replaced.', 'Estoy bien, y eso es lo que importa. Las cosas se compran de nuevo.', 'Sto bene, ed è quello che conta. Gli oggetti si ricomprano.', 'Je vais bien, et c’est ce qui compte. Les objets, ça se rachète.'),
      X('Assustou. Mas acontece com muita gente todo dia, e ninguém entrevista essas pessoas.', 'It was scary. But it happens to lots of people every day, and nobody interviews them.', 'Asusta. Pero le pasa a mucha gente todos los días, y a ellos nadie los entrevista.', 'È stato uno spavento. Ma succede a tanta gente ogni giorno, e nessuno li intervista.', 'Ça fait peur. Mais ça arrive à plein de gens chaque jour, et personne ne les interviewe.'),
      X('Prefiro não falar disso. Quero pensar no jogo.', 'I’d rather not talk about it. I want to focus on the game.', 'Prefiero no hablar de eso. Quiero pensar en el partido.', 'Preferisco non parlarne. Voglio pensare alla partita.', 'Je préfère ne pas en parler. Je veux penser au match.'),
      X('Ele deu sorte que era eu. Outro dia eu resolvo diferente.', 'He got lucky it was me. Next time I’ll handle it differently.', 'Tuvo suerte de que fuera yo. Otro día lo resuelvo distinto.', 'Gli è andata bene che c’ero io. La prossima volta la risolvo diversamente.', 'Il a eu de la chance que ce soit moi. La prochaine fois, je réglerai ça autrement.')], [
      X('É a frase que a polícia pede para todo mundo repetir.', 'That’s the line the police want everyone to repeat.', 'Es la frase que la policía pide que todos repitan.', 'È la frase che la polizia chiede a tutti di ripetere.', 'C’est la phrase que la police demande à tout le monde de répéter.'),
      X('Fala forte, e é verdade. Vai abrir o nosso programa.', 'Strong words, and true ones. They’ll open our show.', 'Palabras fuertes, y ciertas. Van a abrir nuestro programa.', 'Parole forti, e vere. Apriranno il nostro programma.', 'Des mots forts, et vrais. Ils ouvriront notre émission.'),
      X('Respeitado. Vamos ao jogo, então.', 'Fair enough. On to the game, then.', 'Respetado. Vamos al partido, entonces.', 'Rispettiamo. Passiamo alla partita, allora.', 'C’est respecté. Parlons du match, alors.'),
      X('Perigoso dizer isso com tanta criança assistindo.', 'That’s a dangerous thing to say with so many kids watching.', 'Es peligroso decir eso con tantos chicos mirando.', 'Pericoloso dirlo con tanti bambini davanti alla TV.', 'C’est dangereux de dire ça avec autant d’enfants devant l’écran.')], FX_NEU),
    S57('ev_assaltoFer', 'pessoal', X('Você reagiu a um assalto, foi parar no hospital e o time vai ficar sem você. Valeu a pena?', 'You fought back in a robbery, ended up in the hospital and the team will be without you. Was it worth it?', 'Te resististe a un asalto, terminaste en el hospital y el equipo se queda sin vos. ¿Valió la pena?', 'Hai reagito a una rapina, sei finito in ospedale e la squadra resterà senza di te. Ne valeva la pena?|Hai reagito a una rapina, sei finita in ospedale e la squadra resterà senza di te. Ne valeva la pena?', 'Tu as résisté à un braquage, tu as fini à l’hôpital et l’équipe sera privée de toi. Ça valait le coup ?'), [
      X('Não valeu. Quem estiver me vendo: entrega e vai para casa.', 'It wasn’t. To anyone watching: hand it over and go home.', 'No valió. A quien me esté viendo: entreguen todo y vuelvan a casa.', 'No. A chi mi guarda dico: consegnate tutto e tornate a casa.', 'Non. À ceux qui me regardent : donnez tout et rentrez chez vous.'),
      X('Foi no susto, eu nem pensei. Agora é fisioterapia e paciência.', 'It was pure reflex, I didn’t even think. Now it’s physio and patience.', 'Fue por el susto, ni lo pensé. Ahora toca fisioterapia y paciencia.', 'È stato d’istinto, non ho pensato. Ora fisioterapia e pazienza.', 'C’était un réflexe, je n’ai pas réfléchi. Maintenant, kiné et patience.'),
      X('Eu volto antes do que vocês pensam.', 'I’ll be back sooner than you think.', 'Vuelvo antes de lo que creen.', 'Tornerò prima di quanto pensiate.', 'Je reviendrai plus tôt que vous ne le pensez.'),
      X('Faria tudo de novo. Ninguém me tira nada.', 'I’d do it all again. Nobody takes anything from me.', 'Lo haría de nuevo. Nadie me saca nada.', 'Lo rifarei. Nessuno mi porta via niente.', 'Je le referais. Personne ne me prend rien.')], [
      X('Coragem é dizer isso em público. Boa recuperação.', 'Saying that in public takes courage. Get well soon.', 'Coraje es decir eso en público. Buena recuperación.', 'Il coraggio è dirlo in pubblico. Buona guarigione.', 'Le courage, c’est de le dire en public. Bon rétablissement.'),
      X('A torcida espera o tempo que for.', 'The fans will wait as long as it takes.', 'La hinchada espera lo que haga falta.', 'I tifosi aspetteranno il tempo che serve.', 'Les supporters attendront le temps qu’il faudra.'),
      X('Confiança não falta. O departamento médico que se prepare.', 'No lack of confidence. The medical staff better get ready.', 'Confianza no falta. Que se prepare el cuerpo médico.', 'La fiducia non manca. Lo staff medico si prepari.', 'La confiance ne manque pas. Le staff médical n’a qu’à se préparer.'),
      X('O técnico ouviu isso agora e fechou a cara.', 'The coach just heard that, and he’s not smiling.', 'El técnico acaba de escucharlo y puso mala cara.', 'Il mister l’ha appena sentito e si è rabbuiato.', 'L’entraîneur vient d’entendre ça, et il ne sourit plus.')], FX_MAU),
    S57('ev_carteiraSim', 'pessoal', X('Um senhor contou que você achou a carteira dele e devolveu com tudo dentro. Por que fazer questão de achar o dono?', 'A man says you found his wallet and returned it with everything inside. Why go out of your way to find the owner?', 'Un señor contó que encontraste su billetera y se la devolviste con todo adentro. ¿Por qué te empeñaste en buscar al dueño?', 'Un signore racconta che hai trovato il suo portafoglio e gliel’hai restituito con tutto dentro. Perché cercare a tutti i costi il proprietario?', 'Un monsieur raconte que tu as trouvé son portefeuille et que tu l’as rendu avec tout dedans. Pourquoi avoir tenu à retrouver le propriétaire ?'), [
      X('Tinha foto de criança dentro. Eu pensei na minha mãe fazendo conta no fim do mês.', 'There was a photo of kids in it. I thought of my mom doing the math at the end of the month.', 'Tenía una foto de chicos adentro. Pensé en mi mamá haciendo cuentas a fin de mes.', 'C’era una foto di bambini. Ho pensato a mia madre che faceva i conti a fine mese.', 'Il y avait une photo d’enfants dedans. J’ai pensé à ma mère qui faisait ses comptes en fin de mois.'),
      X('Porque não era minha. Só isso.', 'Because it wasn’t mine. That’s all.', 'Porque no era mía. Nada más.', 'Perché non era mio. Tutto qui.', 'Parce qu’il n’était pas à moi. C’est tout.'),
      X('Devolver o que é dos outros virou notícia? Que fase.', 'Giving back what isn’t yours is news now? What a time.', '¿Devolver lo ajeno es noticia? Qué momento.', 'Restituire le cose altrui fa notizia? Che tempi.', 'Rendre ce qui n’est pas à soi, c’est une info ? Quelle époque.'),
      X('Pelo salário que eu ganho, aquilo ali era troco.', 'With what I make, that was pocket change.', 'Con lo que gano, eso era un vuelto.', 'Con quello che guadagno, erano spiccioli.', 'Avec ce que je gagne, c’était de la petite monnaie.')], [
      X('Tem gente chorando aqui na cabine.', 'We’ve got people crying in the booth.', 'Hay gente llorando acá en la cabina.', 'In cabina c’è chi piange.', 'Ça pleure en cabine.'),
      X('Simples assim. Devia ser sempre.', 'Simple as that. It should always be.', 'Así de simple. Debería ser siempre así.', 'Semplice così. Dovrebbe essere sempre così.', 'C’est aussi simple que ça. Ça devrait toujours l’être.'),
      X('Ponto para você. Mas ainda é uma boa notícia.', 'Point taken. It’s still good news, though.', 'Punto para vos. Pero igual es una buena noticia.', 'Punto per te. Ma resta una bella notizia.', 'Un point pour toi. Mais ça reste une bonne nouvelle.'),
      X('O gesto era bonito até a última frase.', 'The gesture was lovely until that last sentence.', 'El gesto era lindo hasta la última frase.', 'Il gesto era bello, fino all’ultima frase.', 'Le geste était beau, jusqu’à la dernière phrase.')], FX_BOM),
    S57('ev_carteiraNao', 'pessoal', X('Um vídeo mostra você pegando uma carteira na calçada, e o dono nunca recebeu. O que aconteceu?', 'A video shows you picking up a wallet on the sidewalk, and the owner never got it back. What happened?', 'Un video te muestra levantando una billetera de la vereda, y el dueño nunca la recibió. ¿Qué pasó?', 'Un video ti mostra mentre raccogli un portafoglio sul marciapiede, e il proprietario non l’ha mai riavuto. Cos’è successo?', 'Une vidéo te montre ramassant un portefeuille sur le trottoir, et son propriétaire ne l’a jamais récupéré. Que s’est-il passé ?'), [
      X('Errei feio. Já pedi para acharem o homem e vou devolver em dobro.', 'I messed up badly. I’ve asked people to find the man, and I’ll give back double.', 'Me equivoqué feo. Ya pedí que encuentren al hombre y le voy a devolver el doble.', 'Ho sbagliato di brutto. Ho chiesto di trovare quell’uomo e gli restituirò il doppio.', 'J’ai fait une grosse erreur. J’ai demandé qu’on retrouve cet homme et je lui rendrai le double.'),
      X('O vídeo corta antes. Vocês não sabem a história inteira.', 'The video cuts off early. You don’t know the whole story.', 'El video corta antes. No saben toda la historia.', 'Il video si interrompe prima. Non sapete tutta la storia.', 'La vidéo coupe avant. Vous ne connaissez pas toute l’histoire.'),
      X('Tem câmera para isso e não tem para buraco na rua?', 'There’s a camera for that but not for potholes?', '¿Hay cámara para eso y no para los baches?', 'C’è una telecamera per questo e non per le buche in strada?', 'Il y a une caméra pour ça et pas pour les nids-de-poule ?'),
      X('Achado não é roubado.', 'Finders keepers.', 'Lo que se encuentra no es robado.', 'Chi trova tiene.', 'Trouvé, c’est à moi.')], [
      X('Dá para consertar. Vamos cobrar.', 'It can be fixed. We’ll be checking.', 'Se puede arreglar. Lo vamos a seguir.', 'Si può rimediare. Controlleremo.', 'Ça peut se réparer. On vérifiera.'),
      X('Então conta o resto. A gente espera.', 'Then tell us the rest. We’ll wait.', 'Entonces contá el resto. Esperamos.', 'Allora raccontaci il resto. Aspettiamo.', 'Alors raconte la suite. On attend.'),
      X('Mudou de assunto com categoria. A pergunta continua.', 'Nicely dodged. The question stands.', 'Cambió de tema con categoría. La pregunta sigue.', 'Bel cambio di discorso. La domanda resta.', 'Joli changement de sujet. La question demeure.'),
      X('Essa frase vai doer no seu Osvaldo.', 'That line is going to hurt Mr. Osvaldo.', 'Esa frase le va a doler a don Osvaldo.', 'Questa frase farà male al signor Osvaldo.', 'Cette phrase va faire mal à monsieur Osvaldo.')], FX_MAU),
    S57('ev_perdidaSim', 'pessoal', X('Uma mãe agradeceu você em público por ter ficado com a filha dela, que tinha se perdido. O que você disse para a menina?', 'A mother publicly thanked you for staying with her lost daughter. What did you say to the girl?', 'Una mamá te agradeció en público por haberte quedado con su hija perdida. ¿Qué le dijiste a la nena?', 'Una mamma ti ha ringraziato pubblicamente per essere rimasto con la figlia che si era persa. Cos’hai detto alla bambina?|Una mamma ti ha ringraziata pubblicamente per essere rimasta con la figlia che si era persa. Cos’hai detto alla bambina?', 'Une maman t’a remercié publiquement d’être resté avec sa fille perdue. Qu’as-tu dit à la petite ?|Une maman t’a remerciée publiquement d’être restée avec sa fille perdue. Qu’as-tu dit à la petite ?'), [
      X('Que a gente ia achar a mãe dela juntos. E achou.', 'That we’d find her mom together. And we did.', 'Que íbamos a encontrar a su mamá juntos. Y la encontramos.', 'Che avremmo trovato la mamma insieme. E l’abbiamo trovata.', 'Qu’on allait retrouver sa maman ensemble. Et on l’a retrouvée.'),
      X('Ela que falou mais. Sabe a escalação do time de cor.', 'She did most of the talking. She knows our lineup by heart.', 'Habló más ella. Se sabe la formación de memoria.', 'Ha parlato più lei. Sa la formazione a memoria.', 'C’est surtout elle qui a parlé. Elle connaît l’équipe par cœur.'),
      X('Prefiro deixar isso entre a família e eu.', 'I’d rather keep that between the family and me.', 'Prefiero que eso quede entre la familia y yo.', 'Preferisco che resti tra me e la famiglia.', 'Je préfère que ça reste entre la famille et moi.'),
      X('Que ela teve sorte de encontrar logo a mim.', 'That she was lucky it was me she ran into.', 'Que tuvo suerte de encontrarse justo conmigo.', 'Che è stata fortunata a incontrare proprio me.', 'Qu’elle avait de la chance de tomber sur moi.')], [
      X('A melhor assistência da semana.', 'Assist of the week.', 'La mejor asistencia de la semana.', 'L’assist della settimana.', 'La passe décisive de la semaine.'),
      X('Já pode ser auxiliar técnica!', 'Sign her up as assistant coach!', '¡Ya puede ser ayudante de campo!', 'Può già fare la vice allenatrice!', 'Elle peut déjà être entraîneuse adjointe !'),
      X('Bonito também. Fica com eles.', 'That’s nice too. It stays with them.', 'También es lindo. Queda entre ustedes.', 'Bello anche così. Resta tra voi.', 'C’est beau aussi. Ça reste entre vous.'),
      X('Modéstia não foi convidada para esta entrevista.', 'Modesty wasn’t invited to this interview.', 'La modestia no fue invitada a esta entrevista.', 'La modestia non è stata invitata a questa intervista.', 'La modestie n’était pas invitée à cette interview.')], FX_BOM),
    S57('ev_perdidaNao', 'pessoal', X('Tem gente dizendo que você passou por uma criança perdida e seguiu andando. Confere?', 'People are saying you walked past a lost child and kept going. Is that right?', 'Dicen que pasaste al lado de una nena perdida y seguiste caminando. ¿Es así?', 'C’è chi dice che sei passato accanto a una bambina che si era persa e hai tirato dritto. È così?|C’è chi dice che sei passata accanto a una bambina che si era persa e hai tirato dritto. È così?', 'On dit que tu es passé devant une enfant perdue et que tu as continué. C’est exact ?|On dit que tu es passée devant une enfant perdue et que tu as continué. C’est exact ?'), [
      X('Confere, e eu não dormi direito desde então. Devia ter parado.', 'It is, and I haven’t slept well since. I should’ve stopped.', 'Es así, y desde entonces no duermo bien. Tendría que haber parado.', 'È così, e da allora non dormo bene. Dovevo fermarmi.', 'C’est exact, et je dors mal depuis. J’aurais dû m’arrêter.'),
      X('Eu não percebi que ela estava sozinha.', 'I didn’t realize she was alone.', 'No me di cuenta de que estaba sola.', 'Non mi sono accorto che era sola.|Non mi sono accorta che era sola.', 'Je n’avais pas compris qu’elle était seule.'),
      X('Tinha cinquenta pessoas ali. Só eu virei notícia.', 'There were fifty people there. Only I made the news.', 'Había cincuenta personas. Solo yo soy noticia.', 'C’erano cinquanta persone. Solo io faccio notizia.', 'Il y avait cinquante personnes. Il n’y a que moi dans les journaux.'),
      X('Eu jogo bola. Quem cuida de criança é a mãe.', 'I play football. Looking after kids is a mother’s job.', 'Yo juego al fútbol. A los chicos los cuida la madre.', 'Io gioco a calcio. Dei bambini si occupa la madre.', 'Moi, je joue au foot. Les enfants, c’est la mère qui s’en occupe.')], [
      X('Admitir já é alguma coisa.', 'Admitting it is a start.', 'Admitirlo ya es algo.', 'Ammetterlo è già qualcosa.', 'L’admettre, c’est déjà ça.'),
      X('Fica registrada a sua versão.', 'Your version is on the record.', 'Queda registrada tu versión.', 'La tua versione è agli atti.', 'Ta version est notée.'),
      X('É o preço da camisa: de você esperam mais.', 'That’s the price of the shirt: people expect more from you.', 'Es el precio de la camiseta: de vos esperan más.', 'È il prezzo della maglia: da te ci si aspetta di più.', 'C’est le prix du maillot : on attend plus de toi.'),
      X('Essa resposta não vai passar em branco.', 'That answer won’t go unnoticed.', 'Esa respuesta no va a pasar inadvertida.', 'Questa risposta non passerà inosservata.', 'Cette réponse ne passera pas inaperçue.')], FX_MAU),
    S57('ev_aliciador', 'pessoal', X('Você gravou e denunciou um esquema de manipulação de resultados. Teve medo?', 'You recorded and reported a match-fixing ring. Were you afraid?', 'Grabaste y denunciaste una red de amaño de partidos. ¿Tuviste miedo?', 'Hai registrato e denunciato un giro di partite truccate. Hai avuto paura?', 'Tu as enregistré et dénoncé un réseau de matchs truqués. Tu as eu peur ?'), [
      X('Tive. Mas mais medo eu teria de olhar para a arquibancada sabendo que o jogo era mentira.', 'I did. But I’d be more afraid to look at the stands knowing the game was a lie.', 'Sí. Pero más miedo me daría mirar la tribuna sabiendo que el partido era mentira.', 'Sì. Ma avrei più paura a guardare la curva sapendo che la partita era una bugia.', 'Oui. Mais j’aurais encore plus peur de regarder les tribunes en sachant que le match était un mensonge.'),
      X('Fiz o que qualquer jogador sério faria.', 'I did what any serious player would do.', 'Hice lo que haría cualquier jugador serio.', 'Ho fatto quello che farebbe qualsiasi giocatore serio.', 'J’ai fait ce que ferait n’importe quel joueur sérieux.'),
      X('Isso agora é com a polícia. Eu não comento.', 'That’s a police matter now. No comment.', 'Eso ahora es cosa de la policía. No comento.', 'Ora è compito della polizia. Non commento.', 'C’est à la police maintenant. Je ne commente pas.'),
      X('Medo? Eles é que tinham que ter medo de mim.', 'Afraid? They should be afraid of me.', '¿Miedo? Ellos tendrían que tenerme miedo a mí.', 'Paura? Sono loro che devono averne di me.', 'Peur ? C’est eux qui devraient avoir peur de moi.')], [
      X('Essa resposta merece ficar na parede do vestiário.', 'That answer belongs on the dressing-room wall.', 'Esa respuesta merece estar en la pared del vestuario.', 'Questa risposta merita il muro dello spogliatoio.', 'Cette réponse mérite le mur du vestiaire.'),
      X('Tomara que sirva de exemplo.', 'Let’s hope others follow the example.', 'Ojalá sirva de ejemplo.', 'Speriamo che sia d’esempio.', 'Espérons que ça serve d’exemple.'),
      X('Prudente. O caso ainda corre.', 'Wise. The case is still open.', 'Prudente. El caso sigue abierto.', 'Prudente. Il caso è ancora aperto.', 'Prudent. L’affaire est encore en cours.'),
      X('Confiança é bom. Segurança na porta de casa também.', 'Confidence is good. So is security at your door.', 'La confianza está bien. La seguridad en la puerta de casa, también.', 'La sicurezza in sé va bene. Anche quella sotto casa.', 'La confiance, c’est bien. La sécurité devant chez soi aussi.')], FX_BOM),
    S57('ev_aliciadorFoto', 'pessoal', X('Circula uma foto sua com um homem investigado por comprar resultados. Quem é ele para você?', 'There’s a photo going around of you with a man under investigation for match-fixing. Who is he to you?', 'Circula una foto tuya con un hombre investigado por comprar resultados. ¿Quién es para vos?', 'Gira una foto di te con un uomo indagato per partite truccate. Chi è per te?', 'Une photo circule où tu es avec un homme visé par une enquête sur des matchs truqués. Qui est-il pour toi ?'), [
      X('Ninguém. Ele ofereceu dinheiro, eu fui embora, e devia ter denunciado na hora. Vou fazer isso hoje.', 'Nobody. He offered money, I walked away, and I should’ve reported it right then. I’ll do it today.', 'Nadie. Me ofreció plata, me fui, y tendría que haberlo denunciado en el momento. Lo hago hoy.', 'Nessuno. Mi ha offerto dei soldi, me ne sono andato, e avrei dovuto denunciarlo subito. Lo faccio oggi.|Nessuno. Mi ha offerto dei soldi, me ne sono andata, e avrei dovuto denunciarlo subito. Lo faccio oggi.', 'Personne. Il m’a proposé de l’argent, je suis parti, et j’aurais dû le dénoncer aussitôt. Je le fais aujourd’hui.|Personne. Il m’a proposé de l’argent, je suis partie, et j’aurais dû le dénoncer aussitôt. Je le fais aujourd’hui.'),
      X('Um estranho que me parou na rua. Eu não aceitei nada.', 'A stranger who stopped me on the street. I didn’t accept anything.', 'Un desconocido que me paró en la calle. No acepté nada.', 'Uno sconosciuto che mi ha fermato per strada. Non ho accettato niente.', 'Un inconnu qui m’a arrêté dans la rue. Je n’ai rien accepté.'),
      X('Foto com torcedor eu tiro cem por dia.', 'I take a hundred photos with fans a day.', 'Me saco cien fotos por día con hinchas.', 'Faccio cento foto al giorno con i tifosi.', 'Je fais cent photos par jour avec des supporters.'),
      X('Você está insinuando o quê?', 'What are you implying?', '¿Qué estás insinuando?', 'Che cosa stai insinuando?', 'Tu insinues quoi, là ?')], [
      X('Resposta completa. Era isso que faltava.', 'A full answer. That’s what was missing.', 'Respuesta completa. Eso faltaba.', 'Risposta completa. Era quello che mancava.', 'Réponse complète. C’est ce qui manquait.'),
      X('Certo. Vamos acompanhar a investigação.', 'All right. We’ll follow the investigation.', 'Bien. Vamos a seguir la investigación.', 'Va bene. Seguiremo l’indagine.', 'D’accord. On suivra l’enquête.'),
      X('Com torcedor de terno e pasta? Tudo bem.', 'With fans in suits with briefcases? All right.', '¿Con hinchas de traje y maletín? Bueno.', 'Con tifosi in giacca e valigetta? Va bene.', 'Des supporters en costume avec une mallette ? Bon.'),
      X('Nada. Só perguntei. O nervosismo foi seu.', 'Nothing. I just asked. The nerves were yours.', 'Nada. Solo pregunté. Los nervios los pusiste vos.', 'Niente. Ho solo chiesto. Il nervosismo è tuo.', 'Rien. J’ai juste demandé. La nervosité vient de toi.')], FX_MAU),
    S57('ev_paparazzo', 'pessoal', X('Você tapou a câmera de um fotógrafo na rua. O que aconteceu ali?', 'You covered a photographer’s camera on the street. What happened there?', 'Le tapaste la cámara a un fotógrafo en la calle. ¿Qué pasó ahí?', 'Hai coperto la macchina di un fotografo per strada. Cos’è successo?', 'Tu as couvert l’appareil d’un photographe dans la rue. Que s’est-il passé ?'), [
      X('Perdi a paciência e não devia. Peço desculpas a ele, que estava trabalhando.', 'I lost my patience and I shouldn’t have. I apologize to him; he was doing his job.', 'Perdí la paciencia y no debía. Le pido disculpas, estaba trabajando.', 'Ho perso la pazienza e non dovevo. Gli chiedo scusa, stava lavorando.', 'J’ai perdu patience et je n’aurais pas dû. Je lui présente mes excuses, il travaillait.'),
      X('Era a minha folga. Eu só queria andar na rua.', 'It was my day off. I just wanted to walk down the street.', 'Era mi día libre. Solo quería caminar por la calle.', 'Era il mio giorno libero. Volevo solo camminare per strada.', 'C’était mon jour de repos. Je voulais juste marcher dans la rue.'),
      X('Perguntem para ele quantas vezes eu pedi para parar.', 'Ask him how many times I asked him to stop.', 'Pregúntenle cuántas veces le pedí que parara.', 'Chiedetegli quante volte gli ho chiesto di smettere.', 'Demandez-lui combien de fois je lui ai dit d’arrêter.'),
      X('Da próxima vez a câmera vai para o chão.', 'Next time the camera hits the ground.', 'La próxima, la cámara termina en el piso.', 'La prossima volta la macchina finisce a terra.', 'La prochaine fois, l’appareil finit par terre.')], [
      X('Assunto encerrado, do jeito certo.', 'Case closed, the right way.', 'Tema cerrado, como corresponde.', 'Caso chiuso, nel modo giusto.', 'Affaire close, comme il faut.'),
      X('Dá para entender os dois lados.', 'You can see both sides.', 'Se entienden los dos lados.', 'Si capiscono entrambe le parti.', 'On comprend les deux côtés.'),
      X('Vamos perguntar, sim.', 'We will ask him.', 'Le vamos a preguntar, sí.', 'Glielo chiederemo, sì.', 'On lui demandera, oui.'),
      X('Os colegas dele estão todos aqui, anotando.', 'His colleagues are all right here, taking notes.', 'Sus colegas están todos acá, tomando nota.', 'I suoi colleghi sono tutti qui a prendere appunti.', 'Ses collègues sont tous là, et ils prennent des notes.')], FX_MAU),
    S57('ev_gato', 'pessoal', X('Precisamos falar do gato. Você subiu mesmo numa árvore?', 'We need to talk about the cat. Did you really climb a tree?', 'Tenemos que hablar del gato. ¿De verdad subiste a un árbol?', 'Dobbiamo parlare del gatto. Sei davvero salito su un albero?|Dobbiamo parlare del gatto. Sei davvero salita su un albero?', 'Il faut parler du chat. Tu as vraiment grimpé à un arbre ?'), [
      X('Subi. E o Pipoca é o herói da história, ele passou o dia inteiro lá em cima.', 'I did. And Popcorn’s the hero here; he spent the whole day up there.', 'Subí. Y el héroe es Pochoclo, que pasó todo el día allá arriba.', 'Sì. E l’eroe è Popcorn, che è rimasto lassù tutto il giorno.', 'Oui. Et le héros, c’est Pop-corn, il a passé la journée là-haut.'),
      X('O menino pediu. Não dá para dizer não para um menino e um gato ao mesmo tempo.', 'The kid asked. You can’t say no to a kid and a cat at the same time.', 'Me lo pidió el nene. No se le puede decir que no a un nene y a un gato a la vez.', 'Me l’ha chiesto il bambino. Non si può dire di no a un bambino e a un gatto insieme.', 'C’est le petit qui a demandé. On ne dit pas non à un enfant et à un chat en même temps.'),
      X('Sem comentários. O gato também não vai falar.', 'No comment. The cat won’t be talking either.', 'Sin comentarios. El gato tampoco va a hablar.', 'No comment. Nemmeno il gatto parlerà.', 'Sans commentaire. Le chat ne parlera pas non plus.'),
      X('Tem jogo no fim de semana e você quer falar de gato?', 'There’s a game this weekend and you want to talk about a cat?', '¿Hay partido el fin de semana y querés hablar de un gato?', 'C’è una partita nel weekend e vuoi parlare di un gatto?', 'Il y a match ce week-end et tu veux parler d’un chat ?')], [
      X('Pipoca, se estiver vendo: a gente quer entrevista.', 'Popcorn, if you’re watching: we want an interview.', 'Pochoclo, si estás mirando: queremos una entrevista.', 'Popcorn, se ci guardi: vogliamo un’intervista.', 'Pop-corn, si tu nous regardes : on veut une interview.'),
      X('Justo. Ninguém diria.', 'Fair. Nobody could.', 'Justo. Nadie podría.', 'Giusto. Nessuno ci riuscirebbe.', 'C’est juste. Personne ne pourrait.'),
      X('A assessoria do gato é das boas.', 'That cat has a good press officer.', 'El gato tiene buena prensa.', 'Quel gatto ha un ottimo ufficio stampa.', 'Ce chat a un excellent attaché de presse.'),
      X('A audiência quer. A gente obedece.', 'The audience wants it. We obey.', 'La audiencia lo pide. Nosotros obedecemos.', 'Il pubblico lo vuole. Noi obbediamo.', 'Le public le demande. Nous, on obéit.')], FX_BOM),
    S57('ev_esmolaSim', 'pessoal', X('Um vídeo seu ajudando uma pessoa na rua circulou. Por que você parou?', 'A video of you helping someone on the street went around. Why did you stop?', 'Circuló un video tuyo ayudando a una persona en la calle. ¿Por qué paraste?', 'È girato un video in cui aiuti una persona per strada. Perché hai deciso di farlo?', 'Une vidéo de toi aidant quelqu’un dans la rue a circulé. Pourquoi avoir fait ce geste ?'), [
      X('Porque um dia podia ser eu ali. Não fiz para aparecer.', 'Because one day that could’ve been me. I didn’t do it to be seen.', 'Porque un día podría haber sido yo. No lo hice para aparecer.', 'Perché un giorno potevo esserci io lì. Non l’ho fatto per farmi vedere.', 'Parce qu’un jour, ça aurait pu être moi. Je ne l’ai pas fait pour qu’on me voie.'),
      X('Vi que precisava e parei. Simples assim.', 'I saw someone in need and stopped. Simple as that.', 'Vi que lo necesitaba y paré. Así de simple.', 'Ho visto che c’era bisogno. Tutto qui.', 'J’ai vu qu’il y avait besoin. C’est tout.'),
      X('Não sei quem filmou, mas não gostei. Isso era particular.', 'I don’t know who filmed it, but I didn’t like it. That was private.', 'No sé quién filmó, pero no me gustó. Era algo privado.', 'Non so chi ha filmato, ma non mi è piaciuto. Era una cosa privata.', 'Je ne sais pas qui a filmé, mais ça ne m’a pas plu. C’était privé.'),
      X('Pode filmar mais. Quero que vejam quem manda nesta cidade.', 'Film away. I want them to see who runs this city.', 'Que filmen más. Quiero que vean quién manda en esta ciudad.', 'Filmate pure. Voglio che vedano chi comanda in questa città.', 'Filmez autant que vous voulez. Je veux qu’on voie qui commande dans cette ville.')], [
      X('Fazer o bem sem holofote. A cidade viu do mesmo jeito.', 'Doing good without the spotlight. The city saw it anyway.', 'Hacer el bien sin reflectores. La ciudad lo vio igual.', 'Fare del bene senza riflettori. La città l’ha visto lo stesso.', 'Faire le bien sans les projecteurs. La ville l’a vu quand même.'),
      X('Simples e certo. Bom exemplo.', 'Simple and right. A good example.', 'Simple y correcto. Buen ejemplo.', 'Semplice e giusto. Un buon esempio.', 'Simple et juste. Un bel exemple.'),
      X('Privacidade é um direito, mas o gesto agradou muita gente.', 'Privacy is a right, but the gesture pleased a lot of people.', 'La privacidad es un derecho, pero el gesto le gustó a mucha gente.', 'La privacy è un diritto, ma il gesto è piaciuto a tanti.', 'La vie privée est un droit, mais le geste a plu à beaucoup.'),
      X('Uma boa ação e uma frase ruim no mesmo dia. Equilíbrio.', 'A good deed and a bad quote on the same day. Balance.', 'Una buena acción y una mala frase el mismo día. Equilibrio.', 'Una buona azione e una brutta frase nello stesso giorno. Equilibrio.', 'Une bonne action et une mauvaise phrase le même jour. L’équilibre.')], FX_BOM),
    S57('ev_esmolaNao', 'pessoal', X('Um torcedor disse que viu você passar direto por alguém pedindo ajuda. Quer comentar?', 'A fan says they saw you walk past someone asking for help. Any comment?', 'Un hincha dice que te vio pasar de largo ante alguien que pedía ayuda. ¿Quieres comentar?', 'Un tifoso dice di averti visto tirare dritto davanti a qualcuno che chiedeva aiuto. Vuoi commentare?', 'Un supporter dit t’avoir vu passer devant quelqu’un qui demandait de l’aide. Un commentaire ?'), [
      X('Não estava num dia bom, e errei. Vou procurar essa pessoa.', 'I wasn’t having a good day, and I got it wrong. I’ll look for that person.', 'No estaba en un buen día y me equivoqué. Voy a buscar a esa persona.', 'Non era una buona giornata e ho sbagliato. Cercherò quella persona.', 'Ce n’était pas un bon jour et j’ai eu tort. Je vais chercher cette personne.'),
      X('Eu ajudo do meu jeito, nem sempre na frente dos outros.', 'I help in my own way, not always in front of others.', 'Ayudo a mi manera, no siempre delante de los demás.', 'Aiuto a modo mio, non sempre davanti agli altri.', 'J’aide à ma façon, pas toujours devant les autres.'),
      X('Agora jogador tem que dar dinheiro para quem pedir na rua?', 'So now players have to give money to anyone who asks on the street?', '¿Ahora el jugador tiene que darle plata a todo el que pida en la calle?', 'Adesso un giocatore deve dare soldi a chiunque chieda per strada?', 'Maintenant un joueur doit donner de l’argent à tous ceux qui demandent dans la rue ?'),
      X('O meu dinheiro, a minha regra. Próxima.', 'My money, my rules. Next.', 'Mi plata, mi regla. Siguiente.', 'I miei soldi, le mie regole. Avanti.', 'Mon argent, mes règles. Suivant.')], [
      X('Voltar atrás e procurar a pessoa. Isso conta muito.', 'Going back to find the person. That counts for a lot.', 'Volver a buscar a la persona. Eso cuenta mucho.', 'Tornare a cercare quella persona. Conta molto.', 'Retourner chercher la personne. Ça compte beaucoup.'),
      X('Ajuda silenciosa. Fica a sua palavra.', 'Silent help. We’ll take your word for it.', 'Ayuda silenciosa. Queda tu palabra.', 'Aiuto silenzioso. Resta la tua parola.', 'Une aide discrète. On retient ta parole.'),
      X('Não é obrigação, mas a pergunta da torcida era outra.', 'It’s not an obligation, but the fans were asking something else.', 'No es obligación, pero la hinchada preguntaba otra cosa.', 'Non è un obbligo, ma i tifosi chiedevano altro.', 'Ce n’est pas une obligation, mais les supporters demandaient autre chose.'),
      X('"O meu dinheiro, a minha regra". Vai virar estampa de camiseta, e não das boas.', '"My money, my rules." It’ll end up on T-shirts, and not the good kind.', '"Mi plata, mi regla". Va a terminar en remeras, y no de las buenas.', '"I miei soldi, le mie regole". Finirà sulle magliette, e non in senso buono.', '"Mon argent, mes règles." Ça va finir sur des t-shirts, et pas en bien.')], FX_MAU),
    S57('ev_caronaSim', 'pessoal', X('Um motorista contou que você deu carona para ele quando o carro quebrou. Como foi?', 'A driver says you gave him a ride when his car broke down. How did it go?', 'Un conductor contó que lo llevaste cuando se le rompió el auto. ¿Cómo fue?', 'Un automobilista racconta che gli hai dato un passaggio quando l’auto si è rotta. Com’è andata?', 'Un automobiliste raconte que tu l’as dépanné quand sa voiture est tombée en panne. Comment ça s’est passé ?'), [
      X('Foi o mínimo. Ele estava sem saída e eu tinha lugar no carro.', 'It was the least I could do. He was stuck and I had room in the car.', 'Fue lo mínimo. Estaba sin salida y yo tenía lugar en el auto.', 'Era il minimo. Era bloccato e io avevo posto in macchina.', 'C’était la moindre des choses. Il était coincé et j’avais de la place.'),
      X('Tranquilo. Conversamos o caminho todo, gente boa.', 'Easy. We chatted the whole way, nice guy.', 'Tranquilo. Charlamos todo el camino, buena gente.', 'Tranquillo. Abbiamo chiacchierato tutto il tragitto, brava persona.', 'Tranquille. On a discuté tout le trajet, un gars sympa.'),
      X('Foi legal, mas espero que não vire fila de gente pedindo carona.', 'It was nice, but I hope it doesn’t turn into a line of people asking for rides.', 'Estuvo bien, pero espero que no se arme una fila de gente pidiendo que la lleve.', 'È stato bello, ma spero che non diventi una fila di gente che chiede passaggi.', 'C’était sympa, mais j’espère que ça ne va pas devenir une file de gens qui demandent à être emmenés.'),
      X('Ele vai contar essa história para o resto da vida. Presente meu.', 'He’ll be telling that story for the rest of his life. My gift to him.', 'Va a contar esa historia toda la vida. Regalo mío.', 'Racconterà questa storia per tutta la vita. Un regalo mio.', 'Il racontera cette histoire toute sa vie. Cadeau de ma part.')], [
      X('O mínimo que muita gente não faz. Bonito.', 'The least that a lot of people don’t do. Lovely.', 'Lo mínimo que mucha gente no hace. Lindo.', 'Il minimo che tanti non fanno. Bello.', 'La moindre des choses que beaucoup ne font pas. Joli.'),
      X('Carona e papo bom. A cidade gostou da história.', 'A ride and good conversation. The city liked the story.', 'Viaje y buena charla. A la ciudad le gustó la historia.', 'Passaggio e buona compagnia. Alla città è piaciuta la storia.', 'Un trajet et une bonne discussion. La ville a aimé l’histoire.'),
      X('Fila de carona... acho que você acabou de criar uma.', 'A line for rides... I think you just started one.', 'Fila para que los lleves... creo que acabás de crear una.', 'Una fila di passaggi... credo che tu l’abbia appena creata.', 'Une file pour être emmené... je crois que tu viens d’en créer une.'),
      X('Presente seu... humildade não veio no porta-malas.', 'Your gift... humility wasn’t in the trunk.', 'Regalo tuyo... la humildad no vino en el baúl.', 'Un regalo tuo... l’umiltà non era nel bagagliaio.', 'Ton cadeau... l’humilité n’était pas dans le coffre.')], FX_BOM),
    S57('ev_caronaNao', 'pessoal', X('Dizem que você passou direto por um motorista com o carro quebrado. Tinha compromisso?', 'They say you drove past a driver whose car had broken down. Did you have somewhere to be?', 'Dicen que pasaste de largo ante un conductor con el auto roto. ¿Tenías un compromiso?', 'Si dice che hai tirato dritto davanti a un automobilista in panne. Avevi un impegno?', 'On dit que tu n’as pas aidé un automobiliste en panne. Tu avais un rendez-vous ?'), [
      X('Tinha, mas não justifica. Da próxima eu paro.', 'I did, but that’s no excuse. Next time I’ll stop.', 'Sí, pero no lo justifica. La próxima paro.', 'Sì, ma non è una giustificazione. La prossima volta mi fermo.', 'Oui, mais ça n’excuse rien. La prochaine fois, je m’arrête.'),
      X('Tinha. Mas sei que alguém parou para ajudar.', 'I did. But I know someone stopped to help.', 'Sí. Pero sé que alguien paró a ayudar.', 'Sì. Ma so che qualcuno si è fermato ad aiutare.', 'Oui. Mais je sais que quelqu’un s’est arrêté pour aider.'),
      X('Não entendo de mecânica. Tem serviço para isso.', 'I don’t know anything about cars. There are services for that.', 'No sé nada de mecánica. Hay servicios para eso.', 'Non me ne intendo di motori. Ci sono servizi apposta.', 'Je n’y connais rien en mécanique. Il y a des services pour ça.'),
      X('Se eu parar para todo mundo, quem joga por mim?', 'If I stop for everyone, who plays for me?', 'Si paro por todos, ¿quién juega por mí?', 'Se mi fermo per tutti, chi gioca al posto mio?', 'Si je m’arrête pour tout le monde, qui joue à ma place ?')], [
      X('Admitir e prometer parar. Fica registrado.', 'Admitting it and promising to stop. On the record.', 'Admitirlo y prometer parar. Queda registrado.', 'Ammetterlo e promettere di fermarsi. Agli atti.', 'L’admettre et promettre de s’arrêter. C’est noté.'),
      X('Ainda bem que alguém parou. Fica a lição.', 'Good thing someone stopped. Lesson learned.', 'Menos mal que alguien paró. Queda la lección.', 'Per fortuna qualcuno si è fermato. Lezione imparata.', 'Heureusement que quelqu’un s’est arrêté. Leçon retenue.'),
      X('Ninguém pediu para consertar o carro, só uma carona.', 'Nobody asked you to fix the car, just for a ride.', 'Nadie te pidió que arreglaras el auto, solo que lo llevaras.', 'Nessuno ti ha chiesto di riparare l’auto, solo un passaggio.', 'Personne ne t’a demandé de réparer la voiture, juste de l’emmener.'),
      X('Quem joga por você... o motorista, pelo jeito, não.', 'Who plays for you... not the driver, apparently.', 'Quién juega por vos... el conductor, parece que no.', 'Chi gioca al posto tuo... non l’automobilista, a quanto pare.', 'Qui joue à ta place... pas l’automobiliste, apparemment.')], FX_MAU),
    S57('ev_hospitalSim', 'pessoal', X('A visita ao {3} no hospital emocionou o país. O que ficou daquele encontro?', 'Your hospital visit to {3} moved the whole country. What stayed with you?', 'La visita a {3} en el hospital emocionó al país. ¿Qué te quedó de ese encuentro?', 'La visita a {3} in ospedale ha commosso il paese. Cosa ti è rimasto di quell’incontro?', 'Ta visite à {3} à l’hôpital a ému tout le pays. Qu’est-ce qui t’est resté de cette rencontre ?'), [
      X('Ele é que me deu força. Aquela visita mudou a minha vida.', 'He’s the one who gave me strength. That visit changed my life.', 'Él fue quien me dio fuerza. Esa visita me cambió la vida.', 'È lui che ha dato forza a me. Quella visita mi ha cambiato la vita.', 'C’est lui qui m’a donné de la force. Cette visite m’a changé la vie.'),
      X('Prometi um gol para ele. Vou cumprir.', 'I promised him a goal. I’ll deliver.', 'Le prometí un gol. Voy a cumplir.', 'Gli ho promesso un gol. Lo manterrò.', 'Je lui ai promis un but. Je vais tenir parole.'),
      X('Prefiro não transformar isso em assunto de entrevista.', 'I’d rather not turn that into interview material.', 'Prefiero no convertir eso en tema de entrevista.', 'Preferisco non farne un argomento da intervista.', 'Je préfère ne pas en faire un sujet d’interview.'),
      X('Fiz a alegria dele. Não é qualquer um que recebe a minha visita.', 'I made his day. Not everyone gets a visit from me.', 'Le alegré el día. No cualquiera recibe mi visita.', 'Gli ho regalato una gioia. Non tutti ricevono una mia visita.', 'Je lui ai fait plaisir. Ce n’est pas tout le monde qui reçoit ma visite.')], [
      X('Ninguém sai igual de um encontro desses. Obrigado por dividir.', 'Nobody comes out of a meeting like that unchanged. Thanks for sharing.', 'Nadie sale igual de un encuentro así. Gracias por compartirlo.', 'Nessuno esce uguale da un incontro così. Grazie per averlo condiviso.', 'Personne ne sort indemne d’une rencontre pareille. Merci de le partager.'),
      X('Promessa feita em quarto de hospital tem outro peso. Torcemos juntos.', 'A promise made in a hospital room weighs more. We’re all rooting for it.', 'Una promesa hecha en un cuarto de hospital pesa distinto. Todos alentamos.', 'Una promessa fatta in una stanza d’ospedale pesa di più. Facciamo il tifo.', 'Une promesse faite dans une chambre d’hôpital pèse plus lourd. On y croit tous.'),
      X('Respeito. Tem momentos que são só de quem viveu.', 'Respect. Some moments belong only to those who lived them.', 'Respeto. Hay momentos que son solo de quien los vivió.', 'Rispetto. Ci sono momenti che appartengono solo a chi li ha vissuti.', 'Respect. Certains moments n’appartiennent qu’à ceux qui les ont vécus.'),
      X('Visitar um fã doente e falar de si mesmo. Difícil de defender.', 'Visiting a sick fan and making it about yourself. Hard to defend.', 'Visitar a un hincha enfermo y hablar de uno mismo. Difícil de defender.', 'Visitare un tifoso malato e parlare di sé. Difficile da difendere.', 'Rendre visite à un fan malade et parler de soi. Difficile à défendre.')],
      [[1.0, 'humilde', 3], [0.8, 'confiante', 2], [0.2, null, 0], [-1.5, 'humilde', -4]]),
    S57('ev_hospitalNao', 'pessoal', X('O {3}, um fã internado, pediu uma visita sua e não teve resposta. O que aconteceu?', '{3}, a fan in hospital, asked for a visit and never heard back. What happened?', '{3}, un hincha internado, pidió tu visita y no tuvo respuesta. ¿Qué pasó?', '{3}, un tifoso ricoverato, ha chiesto una tua visita e non ha avuto risposta. Cos’è successo?', '{3}, un fan hospitalisé, a demandé ta visite et n’a eu aucune réponse. Que s’est-il passé ?'), [
      X('Eu errei feio. Vou atrás da família dele ainda hoje.', 'I got it badly wrong. I’ll reach out to his family today.', 'Me equivoqué feo. Hoy mismo busco a su familia.', 'Ho sbagliato di brutto. Contatterò la sua famiglia oggi stesso.', 'J’ai vraiment eu tort. Je contacte sa famille aujourd’hui même.'),
      X('A mensagem se perdeu no meio de tantas. Vou responder.', 'The message got lost among so many. I’ll reply.', 'El mensaje se perdió entre tantos. Voy a responder.', 'Il messaggio si è perso tra tanti. Risponderò.', 'Le message s’est perdu parmi tant d’autres. Je vais répondre.'),
      X('Recebo pedido assim toda semana. Não dá para atender todos.', 'I get requests like that every week. I can’t answer them all.', 'Recibo pedidos así todas las semanas. No puedo atender a todos.', 'Ricevo richieste così ogni settimana. Non posso rispondere a tutte.', 'Je reçois des demandes comme ça chaque semaine. Impossible de répondre à toutes.'),
      X('Hospital me deixa mal. Ninguém pode me obrigar a ir.', 'Hospitals make me feel bad. Nobody can make me go.', 'Los hospitales me hacen mal. Nadie me puede obligar a ir.', 'Gli ospedali mi fanno stare male. Nessuno può obbligarmi ad andare.', 'Les hôpitaux me mettent mal. Personne ne peut m’obliger à y aller.')], [
      X('Ainda dá tempo. Que bom ouvir isso.', 'There’s still time. Good to hear that.', 'Todavía hay tiempo. Qué bueno escuchar eso.', 'C’è ancora tempo. Bello sentirlo.', 'Il est encore temps. Ça fait du bien d’entendre ça.'),
      X('Que a resposta chegue logo. Ele está esperando.', 'Hope the reply arrives soon. He’s waiting.', 'Que la respuesta llegue pronto. Él está esperando.', 'Speriamo che la risposta arrivi presto. Lui aspetta.', 'Pourvu que la réponse arrive vite. Il attend.'),
      X('Entendo a agenda cheia, mas esse pedido era diferente.', 'I get the busy schedule, but that request was different.', 'Entiendo la agenda llena, pero ese pedido era distinto.', 'Capisco l’agenda piena, ma quella richiesta era diversa.', 'Je comprends l’agenda chargé, mais cette demande était différente.'),
      X('Essa resposta não vai ajudar ninguém. Muito menos você.', 'That answer won’t help anyone. Least of all you.', 'Esa respuesta no ayuda a nadie. Mucho menos a vos.', 'Questa risposta non aiuta nessuno. Tantomeno te.', 'Cette réponse n’aide personne. Et surtout pas toi.')],
      [[0.8, 'humilde', 3], [0.1, null, 0], [-0.8, 'humilde', -2], [-2, 'humilde', -5]]),
    S57('ev_criancas', 'pessoal', X('Viralizou um vídeo seu batendo bola com a molecada na rua. Saudade do futebol de rua?', 'A video of you kicking a ball with kids on the street went viral. Missing street football?', 'Se hizo viral un video tuyo jugando con los pibes en la calle. ¿Extrañas el potrero?', 'È virale un video in cui giochi coi ragazzini per strada. Nostalgia del calcio di strada?', 'Une vidéo de toi en train de jouer avec des gamins dans la rue a fait le buzz. Le foot de rue te manque ?'), [
      X('Muita. Foi na rua que tudo começou para mim.', 'A lot. That’s where it all started for me.', 'Mucho. Ahí empezó todo para mí.', 'Tanta. È lì che è cominciato tutto per me.', 'Énormément. C’est là que tout a commencé pour moi.'),
      X('Foi divertido. A molecada joga muito, viu?', 'It was fun. Those kids can really play, you know?', 'Fue divertido. Los pibes juegan muy bien, ¿eh?', 'È stato divertente. I ragazzini giocano benissimo, sai?', 'C’était marrant. Les gamins jouent super bien, tu sais ?'),
      X('Pena que filmaram. Era só uma brincadeira.', 'Shame they filmed it. It was just a kickabout.', 'Lástima que filmaron. Era solo un juego.', 'Peccato che abbiano filmato. Era solo un gioco.', 'Dommage qu’ils aient filmé. C’était juste pour s’amuser.'),
      X('Dei uma aula de graça. Os pais deviam me pagar.', 'I gave them a free lesson. Their parents should pay me.', 'Les di una clase gratis. Los padres me deberían pagar.', 'Ho dato una lezione gratis. I genitori dovrebbero pagarmi.', 'Je leur ai donné un cours gratuit. Les parents devraient me payer.')], [
      X('Voltar às origens no meio da rua. Lindo.', 'Back to your roots, right there on the street. Beautiful.', 'Volver a los orígenes en plena calle. Hermoso.', 'Tornare alle origini in mezzo alla strada. Bellissimo.', 'Revenir à ses racines en pleine rue. Magnifique.'),
      X('Talvez tenha saído dali um futuro craque. Quem sabe?', 'Maybe a future star was in that group. Who knows?', 'Quizá ahí había un futuro crack. ¿Quién sabe?', 'Magari lì c’era un futuro campione. Chissà?', 'Peut-être qu’il y avait un futur crack parmi eux. Qui sait ?'),
      X('Brincadeira filmada vira notícia. Faz parte da fama.', 'A filmed kickabout becomes news. Part of being famous.', 'Un juego filmado se vuelve noticia. Es parte de la fama.', 'Un gioco filmato diventa notizia. Fa parte della fama.', 'Un jeu filmé devient une info. Ça fait partie de la célébrité.'),
      X('Cobrar dos pais pela pelada... o vídeo era bem mais simpático que essa resposta.', 'Charging parents for a kickabout... the video was a lot nicer than that answer.', 'Cobrarle a los padres por el picadito... el video era mucho más simpático que esa respuesta.', 'Far pagare i genitori per una partitella... il video era molto più simpatico di questa risposta.', 'Faire payer les parents pour une partie... la vidéo était bien plus sympa que cette réponse.')], FX_BOM),
    S57('ev_rivalClasse', 'pessoal', X('Um torcedor do {2} provocou você na rua e saiu com um autógrafo. Como foi?', 'A {2} fan taunted you on the street and walked away with an autograph. How did that happen?', 'Un hincha de {2} te provocó en la calle y se fue con un autógrafo. ¿Cómo fue?', 'Un tifoso del {2} ti ha provocato per strada ed è andato via con un autografo. Com’è andata?', 'Un supporter de {2} a lancé des provocations dans la rue et il est reparti avec ton autographe. Comment ça s’est passé ?'), [
      X('Rivalidade é dentro de campo. Fora dele, é tudo torcedor.', 'Rivalry is on the pitch. Off it, everyone’s just a fan.', 'La rivalidad es en la cancha. Afuera, todos son hinchas.', 'La rivalità è in campo. Fuori, sono tutti tifosi.', 'La rivalité, c’est sur le terrain. En dehors, tout le monde est supporter.'),
      X('Ele provocou, eu ri e assinei. Acabou ali.', 'He taunted, I laughed and signed. That was it.', 'Él provocó, yo me reí y firmé. Terminó ahí.', 'Lui ha provocato, io ho riso e ho firmato. Finita lì.', 'Il a provoqué, j’ai ri et j’ai signé. Ça s’est arrêté là.'),
      X('Assinei, mas aposto que ele vai torcer contra do mesmo jeito.', 'I signed, but I bet he’ll still root against us.', 'Firmé, pero apuesto a que va a hinchar en contra igual.', 'Ho firmato, ma scommetto che tiferà contro lo stesso.', 'J’ai signé, mais je parie qu’il va quand même supporter l’adversaire.'),
      X('Ele quis o meu autógrafo porque no time dele ninguém vale a pena.', 'He wanted my autograph because his team has nobody worth it.', 'Quiso mi autógrafo porque en su equipo nadie vale la pena.', 'Voleva il mio autografo perché nella sua squadra non c’è nessuno che valga.', 'Il voulait mon autographe parce que dans son équipe, personne n’en vaut la peine.')], [
      X('Frase de quem entende o futebol. Aplausos.', 'Spoken like someone who understands football. Applause.', 'Frase de alguien que entiende el fútbol. Aplausos.', 'Parole di chi capisce il calcio. Applausi.', 'Une phrase de quelqu’un qui comprend le foot. Bravo.'),
      X('Rir da provocação é a melhor resposta. Boa.', 'Laughing off the taunt is the best answer. Nice.', 'Reírse de la provocación es la mejor respuesta. Bien.', 'Ridere della provocazione è la risposta migliore. Bravo.', 'Rire de la provocation, c’est la meilleure réponse. Bien joué.'),
      X('Pelo menos o autógrafo ele leva para casa.', 'At least he takes the autograph home.', 'Por lo menos el autógrafo se lo lleva a casa.', 'Almeno l’autografo se lo porta a casa.', 'Au moins, il rentre avec l’autographe.'),
      X('E o autógrafo virou provocação de volta. A torcida do {2} vai lembrar.', 'And the autograph turned into a taunt right back. {2}’s fans will remember.', 'Y el autógrafo se volvió provocación de vuelta. La hinchada de {2} lo va a recordar.', 'E l’autografo è diventato una provocazione di ritorno. I tifosi del {2} se lo ricorderanno.', 'Et l’autographe est devenu une provocation en retour. Les supporters de {2} s’en souviendront.')], FX_BOM),
    S57('ev_rivalBriga', 'pessoal', X('Circula um vídeo seu discutindo com um torcedor do {2}. Passou do limite?', 'There’s a video of you arguing with a {2} fan going around. Did you cross the line?', 'Circula un video tuyo discutiendo con un hincha de {2}. ¿Te pasaste de la raya?', 'Gira un video in cui litighi con un tifoso del {2}. Hai superato il limite?', 'Une vidéo de toi en train de te disputer avec un supporter de {2} circule. Tu as dépassé les bornes ?'), [
      X('Passei. Peço desculpa a ele e à torcida do {2}.', 'I did. I apologize to him and to {2}’s fans.', 'Me pasé. Le pido perdón a él y a la hinchada de {2}.', 'Sì. Chiedo scusa a lui e ai tifosi del {2}.', 'Oui. Je m’excuse auprès de lui et des supporters de {2}.'),
      X('Esquentou, mas ninguém se machucou. Já passou.', 'It got heated, but nobody got hurt. It’s over.', 'Se calentó, pero nadie salió lastimado. Ya pasó.', 'Si è scaldata, ma nessuno si è fatto male. È passata.', 'Ça a chauffé, mais personne n’a été blessé. C’est fini.'),
      X('Ele começou. O vídeo não mostra o começo.', 'He started it. The video doesn’t show the beginning.', 'Él empezó. El video no muestra el principio.', 'Ha cominciato lui. Il video non mostra l’inizio.', 'C’est lui qui a commencé. La vidéo ne montre pas le début.'),
      X('Falei pouco. Da próxima ele ouve mais.', 'I held back. Next time he’ll hear more.', 'Dije poco. La próxima escucha más.', 'Ho detto poco. La prossima volta sentirà di più.', 'J’en ai dit peu. La prochaine fois, il en entendra plus.')], [
      X('Pedido de desculpas também para a torcida rival. Raro e bonito.', 'An apology to the rival fans too. Rare and admirable.', 'Disculpas también para la hinchada rival. Raro y lindo.', 'Scuse anche ai tifosi rivali. Raro e bello.', 'Des excuses aussi aux supporters adverses. Rare et beau.'),
      X('Que fique só no vídeo. A rivalidade de verdade é em campo.', 'Let it stay on video. The real rivalry is on the pitch.', 'Que quede en el video. La verdadera rivalidad es en la cancha.', 'Che resti nel video. La vera rivalità è in campo.', 'Que ça reste sur la vidéo. La vraie rivalité, c’est sur le terrain.'),
      X('"Ele começou" não costuma convencer o tribunal da internet.', '"He started it" rarely convinces the court of the internet.', '"Empezó él" no suele convencer al tribunal de internet.', '"Ha cominciato lui" raramente convince il tribunale di internet.', '"C’est lui qui a commencé" convainc rarement le tribunal d’internet.'),
      X('Promessa de mais briga na frente da câmera. O clube não vai gostar.', 'Promising more fights in front of the camera. The club won’t like it.', 'Prometer más peleas frente a la cámara. Al club no le va a gustar.', 'Promettere altre liti davanti alla telecamera. Al club non piacerà.', 'Promettre d’autres disputes devant la caméra. Le club ne va pas aimer.')],
      [[0.8, 'tranquilo', 3], [0, null, 0], [-0.8, 'tranquilo', -2], [-1.8, 'tranquilo', -5]]),
    S57('ev_idosa', 'pessoal', X('Uma senhora contou que você carregou as compras dela até em casa. É verdade?', 'An elderly lady says you carried her shopping all the way home. True?', 'Una señora contó que le llevaste las compras hasta la casa. ¿Es verdad?', 'Una signora racconta che le hai portato la spesa fino a casa. È vero?', 'Une dame raconte que tu as porté ses courses jusque chez elle. C’est vrai ?'), [
      X('É. Ela me lembrou a minha avó. Não tinha como não ajudar.', 'Yes. She reminded me of my grandmother. I couldn’t not help.', 'Sí. Me recordó a mi abuela. No podía no ayudar.', 'Sì. Mi ha ricordato mia nonna. Non potevo non aiutare.', 'Oui. Elle m’a rappelé ma grand-mère. Impossible de ne pas aider.'),
      X('Verdade. E ainda ganhei um café. Saí no lucro.', 'True. And I even got a coffee out of it. I came out ahead.', 'Es verdad. Y encima me gané un café. Salí ganando.', 'Vero. E ci ho guadagnato pure un caffè.', 'Vrai. Et en plus j’ai eu droit à un café. J’y ai gagné.'),
      X('Verdade, mas não precisava virar notícia.', 'True, but it didn’t need to become news.', 'Es verdad, pero no hacía falta que fuera noticia.', 'Vero, ma non serviva che diventasse una notizia.', 'Vrai, mais ce n’était pas la peine d’en faire une info.'),
      X('Os braços que carregam o {1} carregam qualquer sacola.', 'The arms that carry {1} can carry any shopping bag.', 'Los brazos que cargan a {1} cargan cualquier bolsa.', 'Le braccia che portano il {1} portano qualsiasi borsa.', 'Les bras qui portent {1} peuvent porter n’importe quel sac.')], [
      X('A avó deve estar orgulhosa. Que história.', 'Your grandmother must be proud. What a story.', 'Tu abuela debe estar orgullosa. Qué historia.', 'Tua nonna sarà orgogliosa. Che storia.', 'Ta grand-mère doit être fière. Quelle histoire.'),
      X('E o café da senhora, dizem, é ótimo.', 'And the lady’s coffee is great, they say.', 'Y dicen que el café de la señora es buenísimo.', 'E il caffè della signora, dicono, è ottimo.', 'Et le café de la dame est excellent, paraît-il.'),
      X('Boa ação vira notícia, é assim mesmo. Ainda bem.', 'Good deeds make the news, that’s how it goes. Thankfully.', 'Las buenas acciones son noticia, así es. Por suerte.', 'Le buone azioni fanno notizia, è così. Per fortuna.', 'Les bonnes actions font l’info, c’est comme ça. Heureusement.'),
      X('Carregar o time inteiro nas costas... na sacola até cabe.', 'Carrying the whole team on your back... at least it fits in a shopping bag.', 'Cargar con todo el equipo... en la bolsa por lo menos entra.', 'Portare tutta la squadra sulle spalle... nella borsa almeno ci sta.', 'Porter toute l’équipe sur le dos... dans le sac, au moins, ça rentre.')], FX_BOM),
    S57('ev_musico', 'pessoal', X('Você cantou com um músico de rua e o vídeo bombou. Já pensou em largar o futebol pela música?', 'You sang with a street musician and the video blew up. Ever thought of swapping football for music?', 'Cantaste con un músico callejero y el video explotó. ¿Pensaste en dejar el fútbol por la música?', 'Hai cantato con un musicista di strada e il video è esploso. Hai mai pensato di lasciare il calcio per la musica?', 'Tu as chanté avec un musicien de rue et la vidéo a cartonné. Tu as déjà pensé à lâcher le foot pour la musique ?'), [
      X('Nunca! O talento ali era todo dele. Procurem o trabalho dele.', 'Never! The talent there was all his. Go find his music.', '¡Nunca! El talento era todo de él. Busquen su música.', 'Mai! Il talento era tutto suo. Cercate la sua musica.', 'Jamais ! Le talent, c’était lui. Allez écouter sa musique.'),
      X('Foi só uma brincadeira. A minha música é a torcida cantando.', 'Just for fun. My music is the fans singing.', 'Fue solo un juego. Mi música es la hinchada cantando.', 'Era solo un gioco. La mia musica sono i tifosi che cantano.', 'C’était juste pour rire. Ma musique, c’est les supporters qui chantent.'),
      X('Se o futebol não der certo, já tenho plano B.', 'If football doesn’t work out, I’ve got a plan B.', 'Si el fútbol no sale bien, ya tengo plan B.', 'Se il calcio non va, ho già un piano B.', 'Si le foot ne marche pas, j’ai un plan B.'),
      X('Canto melhor que muito cantor famoso. Fato.', 'I sing better than lots of famous singers. Fact.', 'Canto mejor que muchos cantantes famosos. Es un hecho.', 'Canto meglio di tanti cantanti famosi. È un fatto.', 'Je chante mieux que plein de chanteurs célèbres. C’est un fait.')], [
      X('Divulgou o artista. Atitude bonita.', 'You promoted the artist. A lovely gesture.', 'Le diste difusión al artista. Lindo gesto.', 'Hai dato visibilità all’artista. Bel gesto.', 'Tu as mis l’artiste en avant. Joli geste.'),
      X('A melhor música, de fato. Bela resposta.', 'The best music indeed. Nice answer.', 'La mejor música, sin duda. Linda respuesta.', 'La musica migliore, davvero. Bella risposta.', 'La meilleure musique, c’est vrai. Belle réponse.'),
      X('Plano B anunciado em entrevista. A torcida vai perguntar do plano A.', 'A plan B announced in an interview. The fans will ask about plan A.', 'Un plan B anunciado en una entrevista. La hinchada va a preguntar por el plan A.', 'Un piano B annunciato in un’intervista. I tifosi chiederanno del piano A.', 'Un plan B annoncé en interview. Les supporters vont demander des nouvelles du plan A.'),
      X('O vídeo, sinceramente, diz outra coisa sobre a afinação.', 'The video, honestly, says otherwise about the singing.', 'El video, sinceramente, dice otra cosa sobre la afinación.', 'Il video, sinceramente, dice altro sull’intonazione.', 'La vidéo, honnêtement, dit autre chose de la justesse.')], FX_NEU),
    S57('ev_youtuberTopou', 'pessoal', X('Você caiu na pegadinha de um youtuber e levou na esportiva. Ficou com raiva em algum momento?', 'You fell for a youtuber’s prank and took it well. Were you ever angry?', 'Caíste en la broma de un youtuber y te lo tomaste bien. ¿Te enojaste en algún momento?', 'Lo scherzo di uno youtuber ti ha colto di sorpresa e l’hai presa bene. Hai provato rabbia in qualche momento?', 'Tu as été la cible de la blague d’un youtubeur et tu l’as bien pris. Tu as eu un moment de colère ?'), [
      X('Nenhum. Rir de si mesmo faz bem.', 'Not once. Laughing at yourself is healthy.', 'Ninguno. Reírse de uno mismo hace bien.', 'Mai. Ridere di sé stessi fa bene.', 'Jamais. Rire de soi, ça fait du bien.'),
      X('No primeiro segundo, um pouco. Depois, só risada.', 'For the first second, a bit. Then just laughs.', 'En el primer segundo, un poco. Después, solo risas.', 'Nel primo secondo, un po’. Poi solo risate.', 'La première seconde, un peu. Après, que des rires.'),
      X('Topei, mas da próxima vez avisem antes. Eu podia ter compromisso.', 'I went along, but next time warn me first. I could’ve had somewhere to be.', 'Me prendí, pero la próxima avisen antes. Podría haber tenido un compromiso.', 'Ho accettato, ma la prossima volta avvisate prima. Potevo avere un impegno.', 'J’ai joué le jeu, mais la prochaine fois prévenez-moi. J’aurais pu avoir un rendez-vous.'),
      X('O vídeo só bombou porque eu estou nele.', 'The video only blew up because I’m in it.', 'El video explotó solo porque salgo yo.', 'Il video è esploso solo perché ci sono io.', 'La vidéo n’a cartonné que parce que je suis dedans.')], [
      X('Leveza fora de campo. Cai bem.', 'Lightness off the pitch. Suits you.', 'Liviandad fuera de la cancha. Queda bien.', 'Leggerezza fuori dal campo. Ti sta bene.', 'De la légèreté en dehors du terrain. Ça te va bien.'),
      X('Um segundo de susto e uma semana de risadas na internet.', 'One second of shock and a week of laughs online.', 'Un segundo de susto y una semana de risas en internet.', 'Un secondo di spavento e una settimana di risate online.', 'Une seconde de frayeur et une semaine de rires sur internet.'),
      X('Pegadinha com aviso prévio... talvez não funcione tão bem.', 'A prank with advance notice... might not work so well.', 'Una broma con aviso previo... quizá no funcione tan bien.', 'Uno scherzo con preavviso... forse non funziona così bene.', 'Une blague avec préavis... ça risque de moins bien marcher.'),
      X('O youtuber talvez discorde de quem fez o vídeo bombar.', 'The youtuber might disagree about who made the video blow up.', 'El youtuber quizá no esté de acuerdo sobre quién hizo explotar el video.', 'Lo youtuber forse non è d’accordo su chi ha fatto esplodere il video.', 'Le youtubeur n’est peut-être pas d’accord sur qui a fait cartonner la vidéo.')], FX_NEU),
    S57('ev_youtuberBriga', 'pessoal', X('O vídeo em que você toma o celular de um youtuber viralizou. Você se arrepende?', 'The video of you grabbing a youtuber’s phone went viral. Any regrets?', 'Se viralizó el video en el que le quitas el celular a un youtuber. ¿Te arrepientes?', 'È virale il video in cui strappi il telefono a uno youtuber. Ti penti?', 'La vidéo où tu arraches le téléphone d’un youtubeur a fait le buzz. Tu regrettes ?'), [
      X('Me arrependo. Perdi a cabeça e já pedi desculpa a ele.', 'I do. I lost my head and I’ve already apologized to him.', 'Me arrepiento. Perdí la cabeza y ya le pedí disculpas.', 'Sì. Ho perso la testa e gli ho già chiesto scusa.', 'Oui. J’ai perdu la tête et je lui ai déjà présenté mes excuses.'),
      X('Foi um momento ruim. Já conversamos e ficou tudo bem.', 'It was a bad moment. We’ve talked and it’s all fine.', 'Fue un mal momento. Ya hablamos y está todo bien.', 'È stato un brutto momento. Abbiamo parlato ed è tutto a posto.', 'C’était un mauvais moment. On a parlé et tout va bien.'),
      X('Ninguém gosta de ser filmado sem permissão. Eu reagi.', 'Nobody likes being filmed without permission. I reacted.', 'A nadie le gusta que lo filmen sin permiso. Reaccioné.', 'A nessuno piace essere filmato senza permesso. Ho reagito.', 'Personne n’aime être filmé sans permission. J’ai réagi.'),
      X('Devolvi o celular. Devia ter ficado com ele de lembrança.', 'I gave the phone back. Should’ve kept it as a souvenir.', 'Le devolví el celular. Me lo tendría que haber quedado de recuerdo.', 'Gli ho ridato il telefono. Avrei dovuto tenerlo come ricordo.', 'Je lui ai rendu le téléphone. J’aurais dû le garder en souvenir.')], [
      X('Reconhecer na frente das câmeras ajuda a virar a página.', 'Owning it on camera helps turn the page.', 'Reconocerlo frente a las cámaras ayuda a dar vuelta la página.', 'Ammetterlo davanti alle telecamere aiuta a voltare pagina.', 'Le reconnaître devant les caméras aide à tourner la page.'),
      X('Paz selada. A internet, nem tanto.', 'Peace made. The internet, not so much.', 'Paz sellada. Internet, no tanto.', 'Pace fatta. Internet, non proprio.', 'La paix est faite. Internet, pas vraiment.'),
      X('A reação virou um vídeo maior que a pegadinha.', 'The reaction became a bigger video than the prank.', 'La reacción se volvió un video más grande que la broma.', 'La reazione è diventata un video più grande dello scherzo.', 'La réaction est devenue une vidéo plus grosse que la blague.'),
      X('Uma piada sobre roubar o celular... o clube vai pedir para editar isso.', 'A joke about stealing the phone... the club will ask us to cut that.', 'Un chiste sobre robar el celular... el club va a pedir que lo editemos.', 'Una battuta sul rubare il telefono... il club chiederà di tagliarla.', 'Une blague sur le vol du téléphone... le club va demander de couper ça.')],
      [[0.8, 'tranquilo', 3], [0.2, null, 0], [-0.6, 'tranquilo', -2], [-1.6, 'tranquilo', -4]]),
    S57('ev_motoboySim', 'pessoal', X('Você parou para socorrer um motoboy que caiu na avenida. O que passou pela sua cabeça?', 'You stopped to help a delivery rider who fell on the avenue. What went through your mind?', 'Paraste a ayudar a un repartidor que se cayó en la avenida. ¿Qué se te pasó por la cabeza?', 'Hai aiutato un rider caduto sul viale. Cosa ti è passato per la testa?', 'Tu as aidé un livreur tombé sur l’avenue. Qu’est-ce qui t’est passé par la tête ?'), [
      X('Só que ele precisava de ajuda. Qualquer um faria.', 'Just that he needed help. Anyone would’ve done it.', 'Solo que necesitaba ayuda. Cualquiera lo haría.', 'Solo che aveva bisogno di aiuto. Chiunque l’avrebbe fatto.', 'Juste qu’il avait besoin d’aide. N’importe qui l’aurait fait.'),
      X('Fiquei com ele até a ambulância chegar. Ele está bem, ainda bem.', 'I stayed with him until the ambulance came. He’s fine, thankfully.', 'Me quedé con él hasta que llegó la ambulancia. Está bien, por suerte.', 'Gli ho fatto compagnia finché è arrivata l’ambulanza. Sta bene, per fortuna.', 'J’ai attendu l’ambulance avec lui. Il va bien, heureusement.'),
      X('Pensei que esse trânsito é uma loucura. Alguém tem que fazer alguma coisa.', 'I thought this traffic is insane. Someone has to do something.', 'Pensé que este tránsito es una locura. Alguien tiene que hacer algo.', 'Ho pensato che questo traffico è una follia. Qualcuno deve fare qualcosa.', 'Je me suis dit que cette circulation, c’est de la folie. Quelqu’un doit agir.'),
      X('Pensei que ele teve sorte de cair perto de mim.', 'I thought he was lucky to fall near me.', 'Pensé que tuvo suerte de caerse cerca de mí.', 'Ho pensato che è stato fortunato a cadere vicino a me.', 'Je me suis dit qu’il avait de la chance d’être tombé près de moi.')], [
      X('Qualquer um faria, mas foi você que fez. Belo gesto.', 'Anyone would, but you’re the one who did. Fine gesture.', 'Cualquiera lo haría, pero lo hiciste vos. Lindo gesto.', 'Chiunque l’avrebbe fatto, ma l’hai fatto tu. Bel gesto.', 'N’importe qui l’aurait fait, mais c’est toi qui l’as fait. Beau geste.'),
      X('Ficar até o socorro chegar. Isso é cuidado de verdade.', 'Staying until help arrived. That’s real care.', 'Quedarse hasta que llegó la ayuda. Eso es cuidado de verdad.', 'Restare finché sono arrivati i soccorsi. Questa è vera cura.', 'Rester jusqu’à l’arrivée des secours. Ça, c’est de l’attention.'),
      X('Um alerta sobre o trânsito. Fica o recado para a prefeitura.', 'A warning about traffic. A message for city hall.', 'Una alerta sobre el tránsito. Queda el mensaje para el municipio.', 'Un allarme sul traffico. Messaggio al comune.', 'Une alerte sur la circulation. Message transmis à la mairie.'),
      X('Sorte de cair perto de você... o gesto foi bonito, a frase nem tanto.', 'Lucky to fall near you... the gesture was nice, the quote not so much.', 'Suerte de caerse cerca tuyo... el gesto fue lindo, la frase no tanto.', 'Fortunato a cadere vicino a te... il gesto era bello, la frase meno.', 'De la chance de tomber près de toi... le geste était beau, la phrase moins.')], FX_BOM),
    S57('ev_motoboyNao', 'pessoal', X('Testemunhas dizem que você viu um motoboy caído e seguiu em frente. É verdade?', 'Witnesses say you saw a fallen rider and kept going. Is that true?', 'Testigos dicen que viste a un repartidor caído y seguiste. ¿Es verdad?', 'Alcuni testimoni dicono che hai visto un rider a terra e hai tirato dritto. È vero?', 'Des témoins disent que tu as vu un livreur à terre et que tu as continué. C’est vrai ?'), [
      X('É, e não me orgulho. Já procurei saber dele e vou ajudar no que precisar.', 'It is, and I’m not proud of it. I’ve already checked on him and I’ll help however I can.', 'Sí, y no me enorgullece. Ya pregunté por él y voy a ayudar en lo que necesite.', 'Sì, e non mi fa onore. Ho già chiesto di lui e aiuterò come posso.', 'Oui, et ça ne me fait pas honneur. J’ai déjà pris de ses nouvelles et j’aiderai comme je peux.'),
      X('Já tinha gente ajudando. Achei que ia atrapalhar.', 'People were already helping. I thought I’d be in the way.', 'Ya había gente ayudando. Pensé que iba a molestar.', 'C’era già gente che aiutava. Pensavo di intralciare.', 'Il y avait déjà des gens qui aidaient. Je pensais gêner.'),
      X('Não entendo de primeiros socorros. Fiz o certo: não me meti.', 'I don’t know first aid. I did the right thing: I stayed out of it.', 'No sé de primeros auxilios. Hice lo correcto: no me metí.', 'Non so niente di primo soccorso. Ho fatto la cosa giusta: non ho interferito.', 'Je ne connais rien aux premiers secours. J’ai bien fait : je n’ai pas interféré.'),
      X('Eu tinha compromisso. A minha agenda vale muito.', 'I had somewhere to be. My schedule is worth a lot.', 'Tenía un compromiso. Mi agenda vale mucho.', 'Avevo un impegno. La mia agenda vale molto.', 'J’avais un engagement. Mon agenda vaut cher.')], [
      X('Reconhecer e correr atrás. Ainda dá tempo de fazer o certo.', 'Owning it and making amends. There’s still time to do the right thing.', 'Reconocerlo y hacerse cargo. Todavía hay tiempo de hacer lo correcto.', 'Ammetterlo e rimediare. C’è ancora tempo per fare la cosa giusta.', 'Le reconnaître et réparer. Il est encore temps de bien faire.'),
      X('Explicação aceita por uns, não por todos.', 'An explanation some will accept, not all.', 'Una explicación que algunos aceptan y otros no.', 'Una spiegazione che alcuni accettano, altri no.', 'Une explication que certains acceptent, pas tous.'),
      X('Ligar para a emergência não precisa de diploma.', 'Calling an ambulance doesn’t need a degree.', 'Llamar a emergencias no requiere un título.', 'Chiamare un’ambulanza non richiede una laurea.', 'Appeler les secours, ça ne demande pas de diplôme.'),
      X('A agenda vale muito... a imagem, depois dessa, vale menos.', 'The schedule is worth a lot... your image, after that, a bit less.', 'La agenda vale mucho... la imagen, después de esto, vale menos.', 'L’agenda vale molto... l’immagine, dopo questa, vale meno.', 'L’agenda vaut cher... l’image, après ça, un peu moins.')], FX_MAU),
    // ---------------- (8.1.2, pedido do Herick) SÓ DA SÉRIE B: o futebol pequeno (o emprego de antes, o ônibus, o gramado, a arquibancada em que se
    //   ouve tudo, o primeiro gol, o G4) e os acontecimentos da cidadezinha (vidaB.js: ev_b*)
    S57('bEmprego', 'antes', X('Até outro dia você trabalhava {3}. Hoje entra em campo pelo {1}. Já caiu a ficha?', 'Not long ago you were working {3}. Today you take the pitch for {1}. Has it sunk in?', 'Hasta hace poco trabajabas {3}. Hoy sales a la cancha con {1}. ¿Ya te cayó la ficha?', 'Fino a poco fa lavoravi {3}. Oggi scendi in campo con il {1}. Te ne rendi conto?', 'Il n’y a pas si longtemps, tu travaillais {3}. Aujourd’hui tu joues pour {1}. Tu réalises ?'), [
      X('Eu devo muito a quem me deu aquele trabalho. Jogo por eles também.', 'I owe a lot to the people who gave me that job. I play for them too.', 'Le debo mucho a quien me dio ese trabajo. También juego por ellos.', 'Devo molto a chi mi ha dato quel lavoro. Gioco anche per loro.', 'Je dois beaucoup à ceux qui m’ont donné ce travail. Je joue aussi pour eux.'),
      X('Acordo no mesmo horário. Só mudou o uniforme.', 'I wake up at the same time. Only the uniform changed.', 'Me despierto a la misma hora. Solo cambió el uniforme.', 'Mi sveglio alla stessa ora. È cambiata solo la divisa.', 'Je me lève à la même heure. Il n’y a que l’uniforme qui a changé.'),
      X('Prefiro não lembrar. Aquilo não era vida.', 'I’d rather not remember. That was no life.', 'Prefiero no acordarme. Eso no era vida.', 'Preferisco non ricordare. Quella non era vita.', 'Je préfère ne pas y repenser. Ce n’était pas une vie.'),
      X('Eles é que vão contar para os netos que trabalharam comigo.', 'They’re the ones who’ll tell their grandkids they worked with me.', 'Son ellos los que les van a contar a sus nietos que trabajaron conmigo.', 'Saranno loro a raccontare ai nipoti di aver lavorato con me.', 'C’est eux qui raconteront à leurs petits-enfants qu’ils ont travaillé avec moi.')], [
      X('Quem não esquece de onde veio costuma ir longe.', 'People who don’t forget where they came from tend to go far.', 'Quien no olvida de dónde viene suele llegar lejos.', 'Chi non dimentica da dove viene di solito va lontano.', 'Ceux qui n’oublient pas d’où ils viennent vont souvent loin.'),
      X('Pontualidade de quem já bateu ponto. Gostei.', 'The punctuality of someone who’s clocked in before. I like it.', 'La puntualidad de quien ya fichó. Me gustó.', 'La puntualità di chi ha già timbrato il cartellino. Mi piace.', 'La ponctualité de quelqu’un qui a déjà pointé. J’aime bien.'),
      X('O pessoal de lá está ouvindo esta entrevista, viu?', 'The folks over there are listening to this interview, you know.', 'La gente de allá está escuchando esta entrevista, ¿eh?', 'Quelli di là stanno ascoltando questa intervista, eh.', 'Les gens de là-bas écoutent cette interview, tu sais.'),
      X('Tá. Vou perguntar para eles se é assim mesmo.', 'Okay. I’ll ask them if that’s how it is.', 'Bueno. Les voy a preguntar si es así.', 'Va bene. Chiederò a loro se è proprio così.', 'D’accord. Je leur demanderai si c’est bien ça.')], [[0.7, 'humilde', 2], [0.2, null, 0], [-0.7, 'humilde', -2], [-0.8, 'humilde', -3]]),
    S57('bViagem', 'antes', X('Viagem de ônibus até {8}, marmita no colo. É assim a vida na Série B?', 'A bus ride to {8}, lunchbox on your lap. Is that life in the Série B?', 'Viaje en autobús hasta {8}, con la vianda en las rodillas. ¿Así es la vida en la Serie B?', 'Viaggio in autobus fino a {8}, pranzo al sacco sulle ginocchia. È questa la vita in Série B?', 'Trajet en bus jusqu’à {8}, la gamelle sur les genoux. C’est ça, la vie en Série B ?'), [
      X('É, e eu não reclamo. O motorista dirige mais do que eu corro.', 'It is, and I’m not complaining. The driver works harder than I run.', 'Así es, y no me quejo. El chofer maneja más de lo que yo corro.', 'Sì, e non mi lamento. L’autista guida più di quanto io corra.', 'Oui, et je ne me plains pas. Le chauffeur roule plus que je ne cours.'),
      X('Dá para dormir, ouvir música e pensar no jogo. É tranquilo.', 'You can sleep, listen to music and think about the game. It’s fine.', 'Se puede dormir, escuchar música y pensar en el partido. Es tranquilo.', 'Si dorme, si ascolta musica e si pensa alla partita. È tranquillo.', 'On peut dormir, écouter de la musique et penser au match. C’est tranquille.'),
      X('O banco quebrou a minha coluna. O clube podia pensar nisso.', 'The seat wrecked my back. The club could think about that.', 'El asiento me rompió la espalda. El club podría pensar en eso.', 'Il sedile mi ha spezzato la schiena. Il club potrebbe pensarci.', 'Le siège m’a cassé le dos. Le club pourrait y penser.'),
      X('Eu fui feito para avião. Isto aqui é passagem rápida.|Eu fui feita para avião. Isto aqui é passagem rápida.', 'I was made for planes. This is just a quick stopover.', 'Yo nací para el avión. Esto es algo de paso.', 'Io sono fatto per l’aereo. Qui sono solo di passaggio.|Io sono fatta per l’aereo. Qui sono solo di passaggio.', 'Moi, je suis fait pour l’avion. Ici, je ne fais que passer.|Moi, je suis faite pour l’avion. Ici, je ne fais que passer.')], [
      X('Um abraço para o motorista, então. Merecido.', 'A hug to the driver, then. Well deserved.', 'Un abrazo para el chofer, entonces. Merecido.', 'Un abbraccio all’autista, allora. Meritato.', 'Une pensée pour le chauffeur, alors. C’est mérité.'),
      X('Cabeça boa até na estrada. Bom jogo.', 'A clear head even on the road. Have a good game.', 'Buena cabeza hasta en la ruta. Buen partido.', 'Testa a posto anche in viaggio. Buona partita.', 'La tête froide même sur la route. Bon match.'),
      X('Recado para a diretoria, ao vivo.', 'A message for the board, live on air.', 'Mensaje para la directiva, en vivo.', 'Un messaggio per la dirigenza, in diretta.', 'Un message pour la direction, en direct.'),
      X('O ônibus volta hoje à noite. Com você dentro, imagino.', 'The bus goes back tonight. With you in it, I imagine.', 'El autobús vuelve esta noche. Contigo adentro, me imagino.', 'L’autobus riparte stasera. Con te sopra, immagino.', 'Le bus repart ce soir. Avec toi dedans, j’imagine.')], [[0.5, 'humilde', 2], [0.2, 'tranquilo', 1], [-0.4, null, 0], [-0.9, 'humilde', -3]]),
    S57('bGramado', 'antes', X('Choveu e o gramado aqui já não era grande coisa. Dá para jogar futebol nisso?', 'It rained, and the pitch wasn’t great to begin with. Can you play football on that?', 'Llovió y el césped ya no era gran cosa. ¿Se puede jugar al fútbol en eso?', 'Ha piovuto e il campo già non era un granché. Si può giocare a calcio così?', 'Il a plu et la pelouse n’était déjà pas terrible. On peut jouer au foot là-dessus ?'), [
      X('Aprendi a jogar em campo pior. Os dois times pisam na mesma lama.', 'I learned to play on worse. Both teams step in the same mud.', 'Aprendí a jugar en canchas peores. Los dos equipos pisan el mismo barro.', 'Ho imparato a giocare su campi peggiori. Le due squadre calpestano lo stesso fango.', 'J’ai appris à jouer sur pire. Les deux équipes marchent dans la même boue.'),
      X('Muda o jogo: bola longa, chute de fora, menos firula.', 'It changes the game: long balls, shots from range, fewer tricks.', 'Cambia el juego: pelota larga, tiros de afuera, menos lujos.', 'Cambia il gioco: palla lunga, tiri da fuori, meno fronzoli.', 'Ça change le jeu : longs ballons, frappes de loin, moins de fioritures.'),
      X('Isso aí é um pasto. Alguém vai se machucar.', 'That’s a cow field. Someone’s going to get hurt.', 'Eso es un potrero. Alguien se va a lesionar.', 'Quello è un pascolo. Qualcuno si farà male.', 'C’est un champ. Quelqu’un va se blesser.'),
      X('Para mim tanto faz. Eu jogo bem até em areia movediça.', 'It’s all the same to me. I’d play well in quicksand.', 'Me da igual. Yo juego bien hasta en arena movediza.', 'Per me è uguale. Gioco bene anche nelle sabbie mobili.', 'Ça m’est égal. Je joue bien même dans des sables mouvants.')], [
      X('Resposta de quem tem barro na chuteira. Bom jogo.', 'The answer of someone with mud on their boots. Good game.', 'Respuesta de quien tiene barro en los botines. Buen partido.', 'La risposta di chi ha il fango sugli scarpini. Buona partita.', 'La réponse de quelqu’un qui a de la boue sur les crampons. Bon match.'),
      X('Aula de tática grátis para o ouvinte.', 'A free tactics lesson for our listeners.', 'Clase de táctica gratis para el oyente.', 'Lezione di tattica gratis per gli ascoltatori.', 'Cours de tactique gratuit pour l’auditeur.'),
      X('O zelador do estádio não vai gostar, mas está registrado.', 'The groundskeeper won’t like it, but it’s on record.', 'Al encargado del estadio no le va a gustar, pero queda registrado.', 'Al custode dello stadio non piacerà, ma è agli atti.', 'Le gardien du stade ne va pas aimer, mais c’est noté.'),
      X('Areia movediça a gente não tem. Mas a lama está caprichada.', 'We don’t have quicksand. But the mud is first class.', 'Arena movediza no tenemos. Pero el barro es de primera.', 'Sabbie mobili non ne abbiamo. Ma il fango è di prima qualità.', 'On n’a pas de sables mouvants. Mais la boue est de première qualité.')], [[0.5, 'humilde', 1.5], [0.2, 'disciplinado', 1], [-0.4, 'tranquilo', -1.5], [-0.5, 'confiante', 1.5]]),
    S57('bTorcida', 'antes', X('Neste estádio dá para ouvir cada grito da arquibancada. Isso ajuda ou atrapalha?', 'In this stadium you can hear every shout from the stands. Does that help or hurt?', 'En este estadio se oye cada grito de la tribuna. ¿Eso ayuda o molesta?', 'In questo stadio si sente ogni urlo dagli spalti. Aiuta o disturba?', 'Dans ce stade, on entend chaque cri des tribunes. Ça aide ou ça gêne ?'), [
      X('Ajuda. Eu conheço metade dessas vozes pelo nome.', 'It helps. I know half of those voices by name.', 'Ayuda. Conozco la mitad de esas voces por el nombre.', 'Aiuta. Conosco metà di quelle voci per nome.', 'Ça aide. Je connais la moitié de ces voix par leur prénom.'),
      X('Depois que a bola rola, vira barulho de fundo.', 'Once the ball’s rolling, it becomes background noise.', 'Cuando rueda la pelota, es ruido de fondo.', 'Quando la palla rotola, diventa un rumore di fondo.', 'Une fois le ballon lancé, ça devient un bruit de fond.'),
      X('Atrapalha. Tem gente que paga ingresso só para xingar.', 'It hurts. Some people buy a ticket just to swear at us.', 'Molesta. Hay gente que paga la entrada solo para insultar.', 'Disturba. C’è chi paga il biglietto solo per insultare.', 'Ça gêne. Certains paient leur billet juste pour insulter.'),
      X('Grita quem quiser. No fim, todos gritam o meu nome.', 'Let them shout. In the end, they all shout my name.', 'Que grite quien quiera. Al final, todos gritan mi nombre.', 'Gridi chi vuole. Alla fine, gridano tutti il mio nome.', 'Crie qui veut. À la fin, ils crient tous mon nom.')], [
      X('E eles conhecem você. Isso só existe aqui.', 'And they know you. That only exists here.', 'Y ellos te conocen. Eso solo existe aquí.', 'E loro conoscono te. Questo esiste solo qui.', 'Et eux te connaissent. Ça n’existe qu’ici.'),
      X('Concentração de profissional. Bom jogo.', 'A pro’s focus. Have a good game.', 'Concentración de profesional. Buen partido.', 'Concentrazione da professionista. Buona partita.', 'Une concentration de pro. Bon match.'),
      X('Eles vão responder daqui a pouco, da arquibancada mesmo.', 'They’ll answer shortly, right from the stands.', 'Te van a responder en un rato, desde la misma tribuna.', 'Ti risponderanno tra poco, direttamente dagli spalti.', 'Ils te répondront bientôt, directement depuis les tribunes.'),
      X('Vou ficar aqui embaixo ouvindo para conferir.', 'I’ll stay down here and listen, just to check.', 'Me quedo aquí abajo escuchando para comprobarlo.', 'Resto qua sotto ad ascoltare, per controllare.', 'Je reste ici en bas à écouter, pour vérifier.')], [[0.6, 'humilde', 1.5], [0.1, 'tranquilo', 1], [-0.7, 'tranquilo', -2], [-0.6, 'humilde', -2]]),
    S57('bGol1', 'depois', X('O seu primeiro gol como profissional! Para quem vai essa bola?', 'Your first goal as a professional! Who does this one go to?', '¡Tu primer gol como profesional! ¿Para quién va esta pelota?', 'Il tuo primo gol da professionista! A chi lo dedichi?', 'Ton premier but en professionnel ! À qui tu le dédies ?'), [
      X('Para a minha cidade, que torce por mim desde sempre.', 'To my town, which has always cheered for me.', 'Para mi pueblo, que me alienta desde siempre.', 'Al mio paese, che tifa per me da sempre.', 'À ma ville, qui me soutient depuis toujours.'),
      X('Para o grupo. A jogada foi de todo mundo, eu só terminei.', 'To the squad. Everyone built the move, I just finished it.', 'Para el grupo. La jugada fue de todos, yo solo la terminé.', 'Al gruppo. L’azione è stata di tutti, io l’ho solo conclusa.', 'Au groupe. L’action était collective, je l’ai juste terminée.'),
      X('Para quem disse que eu não ia chegar a profissional.', 'To those who said I’d never turn pro.', 'Para los que dijeron que no iba a llegar a profesional.', 'A chi diceva che non sarei arrivato tra i professionisti.|A chi diceva che non sarei arrivata tra le professioniste.', 'À ceux qui disaient que je ne passerais jamais pro.'),
      X('Para mim. Guardem a data, porque vai ter museu.', 'To me. Save the date, there’ll be a museum.', 'Para mí. Guarden la fecha, porque va a haber museo.', 'A me. Segnatevi la data, perché ci sarà un museo.', 'À moi. Notez la date, il y aura un musée.')], [
      X('A cidade inteira ouviu isso agora. Tem gente chorando no portão.', 'The whole town just heard that. There are people crying at their gates.', 'Todo el pueblo acaba de escucharlo. Hay gente llorando en la puerta.', 'L’ha appena sentito tutto il paese. C’è gente che piange al cancello.', 'Toute la ville vient de l’entendre. Il y a des gens qui pleurent à leur portail.'),
      X('Gol dividido vale igual. Parabéns.', 'A shared goal counts the same. Congratulations.', 'Un gol compartido vale igual. Felicidades.', 'Un gol condiviso vale uguale. Complimenti.', 'Un but partagé compte autant. Bravo.'),
      X('Eles sabem quem são. E agora o ouvinte também quer saber.', 'They know who they are. And now the listeners want to know too.', 'Ellos saben quiénes son. Y ahora el oyente también quiere saberlo.', 'Loro sanno chi sono. E ora vuole saperlo anche chi ascolta.', 'Ils se reconnaîtront. Et maintenant l’auditeur veut savoir aussi.'),
      X('O museu fica para depois. Primeiro me dá a bola para eu fotografar.', 'The museum can wait. First let me photograph the ball.', 'El museo queda para después. Primero dame la pelota para la foto.', 'Il museo può aspettare. Prima fammi fotografare il pallone.', 'Le musée attendra. D’abord, laisse-moi photographier le ballon.')], [[1.0, 'humilde', 2], [0.5, 'humilde', 1.5], [-0.2, 'confiante', 1.5], [-0.5, 'humilde', -2.5]]),
    S57('bAcesso', 'depois', X('O {1} está entre os quatro primeiros. Já dá para sonhar com a Série A?', '{1} are in the top four. Can you start dreaming of the Série A?', '{1} está entre los cuatro primeros. ¿Ya se puede soñar con la Serie A?', 'Il {1} è tra le prime quattro. Si può già sognare la Série A?', '{1} est dans le top 4. On peut déjà rêver de la Série A ?'), [
      X('Sonhar pode. Mas acesso se ganha é no campo ruim, na terça à noite.', 'Dreaming’s allowed. But promotion is won on bad pitches, on a Tuesday night.', 'Soñar se puede. Pero el ascenso se gana en cancha mala, un martes a la noche.', 'Sognare si può. Ma la promozione si vince sui campi brutti, il martedì sera.', 'On peut rêver. Mais la montée se gagne sur de mauvais terrains, un mardi soir.'),
      X('Falta muito. A gente olha para o próximo jogo e só.', 'There’s a long way to go. We only look at the next game.', 'Falta mucho. Miramos el próximo partido y nada más.', 'Manca tanto. Guardiamo alla prossima partita e basta.', 'Il reste beaucoup. On regarde le prochain match, c’est tout.'),
      X('Dá, se pararem de roubar a gente na arbitragem.', 'Yes, if the refs stop robbing us.', 'Sí, si los árbitros dejan de robarnos.', 'Sì, se gli arbitri smettono di derubarci.', 'Oui, si les arbitres arrêtent de nous voler.'),
      X('Eu já estou na Série A. O resto do time é que precisa subir.', 'I’m already Série A level. It’s the rest of the team that has to go up.', 'Yo ya estoy en la Serie A. El que tiene que subir es el resto del equipo.', 'Io sono già in Série A. È il resto della squadra che deve salire.', 'Moi, je suis déjà en Série A. C’est le reste de l’équipe qui doit monter.')], [
      X('Terça à noite, frio e gramado ruim: anotado.', 'Tuesday night and a bad pitch: noted.', 'Martes a la noche y cancha mala: anotado.', 'Martedì sera e campo brutto: segnato.', 'Mardi soir et mauvais terrain : c’est noté.'),
      X('Jogo a jogo. O ouvinte já está fazendo conta, mas tudo bem.', 'Game by game. The listeners are already doing the math, but fine.', 'Partido a partido. El oyente ya está haciendo cuentas, pero bueno.', 'Partita dopo partita. Chi ascolta sta già facendo i conti, ma va bene.', 'Match après match. L’auditeur fait déjà les calculs, mais bon.'),
      X('Acusação séria. O juiz de hoje ainda está no vestiário, hein.', 'A serious accusation. Today’s ref is still in the dressing room, mind you.', 'Acusación seria. El árbitro de hoy todavía está en el vestuario, ¿eh?', 'Accusa seria. L’arbitro di oggi è ancora nello spogliatoio, eh.', 'Accusation sérieuse. L’arbitre du jour est encore au vestiaire, hein.'),
      X('O resto do time está saindo agora por aquela porta. Boa sorte.', 'The rest of the team is coming out of that door right now. Good luck.', 'El resto del equipo está saliendo ahora por esa puerta. Suerte.', 'Il resto della squadra sta uscendo adesso da quella porta. Buona fortuna.', 'Le reste de l’équipe sort justement par cette porte. Bonne chance.')], [[0.5, 'disciplinado', 1.5], [0.2, 'tranquilo', 1], [-0.7, 'tranquilo', -2], [-1.2, 'humilde', -3]]),
    S57('bLocal', 'depois', X('Terminou o jogo, o público já está no portão esperando ônibus. O que você diz para quem veio hoje?', 'The game’s over and the crowd is at the gate waiting for the bus. What do you say to those who came today?', 'Terminó el partido y la gente está en la puerta esperando el autobús. ¿Qué le dices a los que vinieron hoy?', 'La partita è finita e il pubblico è al cancello ad aspettare l’autobus. Cosa dici a chi è venuto oggi?', 'Le match est fini, le public attend le bus au portail. Que dis-tu à ceux qui sont venus aujourd’hui ?'), [
      X('Obrigado de verdade. Eu sei quanto pesa um ingresso no fim do mês.|Obrigada de verdade. Eu sei quanto pesa um ingresso no fim do mês.', 'Truly, thank you. I know what a ticket costs at the end of the month.', 'Gracias de verdad. Sé lo que pesa una entrada a fin de mes.', 'Grazie davvero. So quanto pesa un biglietto a fine mese.', 'Merci, vraiment. Je sais ce que pèse un billet en fin de mois.'),
      X('Que voltem no próximo. A gente joga melhor com eles.', 'Come back for the next one. We play better with them.', 'Que vuelvan al próximo. Jugamos mejor con ellos.', 'Che tornino alla prossima. Con loro giochiamo meglio.', 'Qu’ils reviennent au prochain. On joue mieux avec eux.'),
      X('Que na próxima cheguem antes do segundo tempo.', 'Next time, try arriving before the second half.', 'Que la próxima lleguen antes del segundo tiempo.', 'Che la prossima volta arrivino prima del secondo tempo.', 'Que la prochaine fois ils arrivent avant la deuxième mi-temps.'),
      X('De nada. Um dia vai ser caro me ver jogar.', 'You’re welcome. One day it’ll be expensive to watch me play.', 'De nada. Un día será caro verme jugar.', 'Prego. Un giorno costerà caro vedermi giocare.', 'De rien. Un jour, ça coûtera cher de me voir jouer.')], [
      X('Tem uma senhora aplaudindo você ali no ponto.', 'There’s a lady clapping for you over at the bus stop.', 'Hay una señora aplaudiéndote allá en la parada.', 'C’è una signora che ti applaude laggiù alla fermata.', 'Il y a une dame qui t’applaudit là-bas à l’arrêt.'),
      X('Recado dado. O portão abre uma hora antes.', 'Message delivered. Gates open an hour before.', 'Mensaje dado. La puerta abre una hora antes.', 'Messaggio arrivato. I cancelli aprono un’ora prima.', 'Message passé. Le portail ouvre une heure avant.'),
      X('O ônibus deles atrasou, viu? Igual ao de todo mundo.', 'Their bus was late, you know. Like everyone’s.', 'El autobús se les atrasó, ¿eh? Como a todos.', 'Il loro autobus era in ritardo, eh. Come quello di tutti.', 'Leur bus était en retard, tu sais. Comme celui de tout le monde.'),
      X('Por enquanto custa vinte e ganha uma pipoca.', 'For now it’s twenty, popcorn included.', 'Por ahora cuesta veinte e incluye palomitas.', 'Per ora costa venti, popcorn compresi.', 'Pour l’instant c’est vingt, pop-corn compris.')], [[0.7, 'humilde', 2], [0.4, null, 0], [-0.7, 'tranquilo', -1.5], [-0.6, 'humilde', -2]]),
    S57('ev_bRifa', 'pessoal', X('A rifa da igrejinha vendeu tudo por causa da sua camisa. Você imaginava?', 'The little church’s raffle sold out because of your shirt. Did you expect that?', 'La rifa de la iglesita se vendió toda por tu camiseta. ¿Te lo imaginabas?', 'La lotteria della chiesetta ha venduto tutto grazie alla tua maglia. Te lo aspettavi?', 'La tombola de la petite église a tout vendu grâce à ton maillot. Tu t’y attendais ?'), [
      X('Quem fez foi a dona Zefinha. Eu só dei um pano com número.', 'Dona Zefinha did it all. I just gave a cloth with a number.', 'Lo hizo doña Zefinha. Yo solo di una tela con un número.', 'Ha fatto tutto dona Zefinha. Io ho dato solo un pezzo di stoffa con un numero.', 'C’est dona Zefinha qui a tout fait. Moi, j’ai juste donné un tissu avec un numéro.'),
      X('Fico feliz. Tomara que não chova até o telhado ficar pronto.', 'I’m glad. Hopefully it won’t rain until the roof is done.', 'Me alegro. Ojalá no llueva hasta que esté listo el techo.', 'Sono contento. Speriamo non piova finché il tetto non è pronto.|Sono contenta. Speriamo non piova finché il tetto non è pronto.', 'Tant mieux. Espérons qu’il ne pleuve pas avant que le toit soit prêt.'),
      X('A prefeitura é que devia consertar, não eu.', 'The city hall should fix it, not me.', 'Quien debería arreglarlo es la alcaldía, no yo.', 'Dovrebbe ripararlo il comune, non io.', 'C’est la mairie qui devrait le réparer, pas moi.'),
      X('Claro que eu imaginava. É a minha camisa.', 'Of course I did. It’s my shirt.', 'Claro que sí. Es mi camiseta.', 'Certo che sì. È la mia maglia.', 'Bien sûr. C’est mon maillot.')], [
      X('Ela vai recortar essa frase do jornal, pode apostar.', 'She’ll cut that line out of the paper, you can bet.', 'Ella va a recortar esa frase del periódico, seguro.', 'Lei ritaglierà questa frase dal giornale, scommetto.', 'Elle va découper cette phrase dans le journal, c’est sûr.'),
      X('A previsão é de sol. Dessa vez deu certo.', 'The forecast says sun. It worked out this time.', 'El pronóstico es de sol. Esta vez salió bien.', 'Le previsioni danno sole. Stavolta è andata bene.', 'La météo annonce du soleil. Cette fois, ça a marché.'),
      X('O prefeito torce para o {1}. Vai ouvir essa.', 'The mayor supports {1}. He’ll hear about this.', 'El alcalde es hincha de {1}. Va a escuchar esto.', 'Il sindaco tifa {1}. Lo sentirà.', 'Le maire supporte {1}. Il va entendre ça.'),
      X('A camisa agradece. A modéstia, nem tanto.', 'The shirt says thanks. Modesty, not so much.', 'La camiseta agradece. La modestia, no tanto.', 'La maglia ringrazia. La modestia, un po’ meno.', 'Le maillot remercie. La modestie, un peu moins.')], FX_BOM),
    S57('ev_bPelada', 'pessoal', X('Circula um vídeo de alguém muito parecido com você jogando pelada no campinho. Era você?', 'There’s a video of someone who looks a lot like you in a kickabout at the little pitch. Was it you?', 'Circula un video de alguien muy parecido a ti jugando en la canchita. ¿Eras tú?', 'Gira un video di qualcuno che ti somiglia molto in una partitella al campetto. Eri tu?', 'Une vidéo circule : quelqu’un qui te ressemble beaucoup joue sur le petit terrain. C’était toi ?'), [
      X('Era. Errei com o clube e já me desculpei com o técnico.', 'It was. I let the club down and I’ve apologized to the coach.', 'Era yo. Le fallé al club y ya me disculpé con el técnico.', 'Sì, ero io. Ho sbagliato con il club e mi sono già scusato con il mister.|Sì, ero io. Ho sbagliato con il club e mi sono già scusata con il mister.', 'C’était moi. J’ai eu tort envers le club et je me suis déjà excusé auprès du coach.|C’était moi. J’ai eu tort envers le club et je me suis déjà excusée auprès du coach.'),
      X('Era o meu primo. A família toda tem esse passe.|Era a minha prima. A família toda tem esse passe.', 'That was my cousin. The whole family has that pass.', 'Era mi primo. Toda la familia tiene ese pase.|Era mi prima. Toda la familia tiene ese pase.', 'Era mio cugino. Tutta la famiglia ha quel passaggio.|Era mia cugina. Tutta la famiglia ha quel passaggio.', 'C’était mon cousin. Toute la famille fait cette passe.|C’était ma cousine. Toute la famille fait cette passe.'),
      X('Quem filma os outros escondido devia arrumar o que fazer.', 'People who secretly film others should find something to do.', 'Quien filma a escondidas debería buscarse algo que hacer.', 'Chi filma gli altri di nascosto dovrebbe trovarsi qualcosa da fare.', 'Ceux qui filment en cachette devraient se trouver une occupation.'),
      X('Era, e fui o melhor em campo. O clube devia agradecer.|Era, e fui a melhor em campo. O clube devia agradecer.', 'It was, and I was the best out there. The club should thank me.', 'Era yo, y fui lo mejor de la cancha. El club debería agradecer.', 'Ero io, e sono stato il migliore in campo. Il club dovrebbe ringraziare.|Ero io, e sono stata la migliore in campo. Il club dovrebbe ringraziare.', 'C’était moi, et j’étais au-dessus du lot. Le club devrait me remercier.')], [
      X('Assumir é meio caminho. A outra metade é não repetir.', 'Owning up is half the way. The other half is not doing it again.', 'Asumirlo es la mitad del camino. La otra mitad es no repetirlo.', 'Ammetterlo è metà strada. L’altra metà è non ripeterlo.', 'L’admettre, c’est la moitié du chemin. L’autre moitié, c’est de ne pas recommencer.'),
      X('Com a sua chuteira e o seu corte de cabelo. Família unida.', 'With your boots and your haircut. A close family.', 'Con tus botines y tu corte de pelo. Familia unida.', 'Con i tuoi scarpini e il tuo taglio di capelli. Famiglia unita.', 'Avec tes crampons et ta coupe de cheveux. Une famille soudée.'),
      X('Isso foi um sim, então.', 'So that was a yes.', 'Entonces eso fue un sí.', 'Quindi era un sì.', 'Donc c’était un oui.'),
      X('O departamento médico do clube acabou de desligar o rádio.', 'The club’s medical staff just switched off the radio.', 'El cuerpo médico del club acaba de apagar la radio.', 'Lo staff medico del club ha appena spento la radio.', 'Le staff médical du club vient d’éteindre la radio.')], [[0.4, 'disciplinado', 1.5], [0, null, 0], [-0.6, 'tranquilo', -2], [-1.0, 'disciplinado', -3]]),
    S57('ev_bSalario', 'pessoal', X('Dizem que você cobrou do presidente o salário atrasado dos meninos da base. Procede?', 'Word is you pressed the president about the youth players’ late pay. Is it true?', 'Dicen que le reclamaste al presidente los sueldos atrasados de los juveniles. ¿Es cierto?', 'Si dice che hai chiesto conto al presidente degli stipendi arretrati dei ragazzi. È vero?', 'On dit que tu as réclamé au président les salaires en retard des jeunes. C’est vrai ?'), [
      X('Falei, sim, com respeito. Eles têm aluguel para pagar.', 'I did, respectfully. They have rent to pay.', 'Sí, hablé, con respeto. Ellos tienen un alquiler que pagar.', 'Sì, ne ho parlato, con rispetto. Hanno un affitto da pagare.', 'Oui, j’en ai parlé, avec respect. Ils ont un loyer à payer.'),
      X('Foi uma conversa interna. O que importa é que resolva.', 'It was an internal talk. What matters is that it gets solved.', 'Fue una charla interna. Lo importante es que se resuelva.', 'È stata una conversazione interna. L’importante è che si risolva.', 'C’était une discussion interne. L’important, c’est que ça se règle.'),
      X('Procede. E se não pagar, eu falo de novo, com microfone.', 'It is. And if he doesn’t pay, I’ll say it again, on a microphone.', 'Es cierto. Y si no paga, lo digo otra vez, con micrófono.', 'È vero. E se non paga, lo ripeto, al microfono.', 'C’est vrai. Et s’il ne paie pas, je le redirai, au micro.'),
      X('Alguém tinha que mandar naquele clube.', 'Somebody had to run that club.', 'Alguien tenía que mandar en ese club.', 'Qualcuno doveva pur comandare in quel club.', 'Il fallait bien que quelqu’un dirige ce club.')], [
      X('Os meninos estão ouvindo isso no alojamento agora.', 'The kids are listening to this in their dorm right now.', 'Los chicos están escuchando esto ahora en la pensión.', 'I ragazzi lo stanno ascoltando adesso nel convitto.', 'Les jeunes écoutent ça en ce moment au centre.'),
      X('Que resolva logo. A gente vai acompanhar.', 'Hopefully soon. We’ll follow up.', 'Que se resuelva pronto. Vamos a seguirlo.', 'Che si risolva presto. Seguiremo la vicenda.', 'Espérons que ce soit rapide. On suivra ça.'),
      X('Presidente, o recado foi dado. A linha está aberta.', 'President, message delivered. Our line is open.', 'Presidente, el mensaje está dado. La línea está abierta.', 'Presidente, il messaggio è arrivato. La linea è aperta.', 'Président, le message est passé. La ligne est ouverte.'),
      X('O presidente deve ter engasgado com o café.', 'The president must have choked on his coffee.', 'El presidente se debe haber atragantado con el café.', 'Al presidente sarà andato di traverso il caffè.', 'Le président a dû s’étouffer avec son café.')], [[0.9, 'humilde', 2], [0.3, 'tranquilo', 1], [0.5, 'confiante', 2], [-0.8, 'humilde', -3]]),
    S57('ev_bColchao', 'pessoal', X('A sua foto está na traseira do ônibus da cidade, com um travesseiro. Já se acostumou?', 'Your photo is on the back of the town bus, with a pillow. Used to it yet?', 'Tu foto está en la parte trasera del autobús, con una almohada. ¿Ya te acostumbraste?', 'La tua foto è sul retro dell’autobus del paese, con un cuscino. Ti sei abituato?|La tua foto è sul retro dell’autobus del paese, con un cuscino. Ti sei abituata?', 'Ta photo est à l’arrière du bus de la ville, avec un oreiller. Tu t’y es habitué ?|Ta photo est à l’arrière du bus de la ville, avec un oreiller. Tu t’y es habituée ?'), [
      X('O seu Osvaldo apoia o esporte daqui. Fiz com gosto.', 'Mr. Osvaldo supports local sports. I was glad to do it.', 'Don Osvaldo apoya el deporte de aquí. Lo hice con gusto.', 'Il signor Osvaldo sostiene lo sport locale. L’ho fatto volentieri.', 'Monsieur Osvaldo soutient le sport local. Je l’ai fait avec plaisir.'),
      X('Ainda não. Ontem eu parei no sinal atrás de mim.', 'Not yet. Yesterday I stopped at a light behind myself.', 'Todavía no. Ayer me paré en el semáforo detrás de mí.', 'Non ancora. Ieri mi sono fermato al semaforo dietro a me stesso.|Non ancora. Ieri mi sono fermata al semaforo dietro a me stessa.', 'Pas encore. Hier, je me suis retrouvé derrière moi au feu rouge.|Pas encore. Hier, je me suis retrouvée derrière moi au feu rouge.'),
      X('Escolheram a pior foto. Eu ia reclamar, mas cansei.', 'They picked the worst photo. I was going to complain, but I gave up.', 'Eligieron la peor foto. Iba a quejarme, pero me cansé.', 'Hanno scelto la foto peggiore. Volevo protestare, ma ho lasciato perdere.', 'Ils ont choisi la pire photo. J’allais râler, mais j’ai laissé tomber.'),
      X('O ônibus é que ficou bonito. Deviam cobrar mais caro a passagem.', 'It’s the bus that looks better. They should raise the fare.', 'El que quedó lindo fue el autobús. Deberían cobrar más caro el boleto.', 'È l’autobus che ci ha guadagnato. Dovrebbero aumentare il biglietto.', 'C’est le bus qui y a gagné. Ils devraient augmenter le ticket.')], [
      X('Propaganda dentro da propaganda. Seu Osvaldo sorriu.', 'An ad within the ad. Mr. Osvaldo is smiling.', 'Publicidad dentro de la publicidad. Don Osvaldo sonrió.', 'Pubblicità nella pubblicità. Il signor Osvaldo sorride.', 'De la pub dans la pub. Monsieur Osvaldo sourit.'),
      X('Essa imagem não vai sair da minha cabeça.', 'I won’t get that image out of my head.', 'Esa imagen no se me va a ir de la cabeza.', 'Questa immagine non mi uscirà più dalla testa.', 'Cette image ne me sortira plus de la tête.'),
      X('O fotógrafo é meu cunhado. Eu aviso.', 'The photographer’s my brother-in-law. I’ll let him know.', 'El fotógrafo es mi cuñado. Yo le aviso.', 'Il fotografo è mio cognato. Glielo riferisco.', 'Le photographe est mon beau-frère. Je lui dirai.'),
      X('Os passageiros não concordam com essa parte.', 'The passengers disagree with that part.', 'Los pasajeros no están de acuerdo con esa parte.', 'I passeggeri non sono d’accordo su questo.', 'Les passagers ne sont pas d’accord sur ce point.')], [[0.6, 'humilde', 1.5], [0.6, 'tranquilo', 1.5], [-0.3, null, 0], [-0.6, 'humilde', -2.5]]),
    S57('ev_bCobranca', 'pessoal', X('Um torcedor cobrou você na rua depois da derrota e saiu com um ingresso. O que ele te ensinou?', 'A fan confronted you after the loss and left with a ticket. What did he teach you?', 'Un hincha te reclamó en la calle tras la derrota y se fue con una entrada. ¿Qué te enseñó?', 'Un tifoso ti ha contestato per strada dopo la sconfitta ed è andato via con un biglietto. Cosa ti ha insegnato?', 'Un supporter t’a interpellé après la défaite et est reparti avec un billet. Que t’a-t-il appris ?'), [
      X('Que cinco horas de ônibus merecem noventa minutos de entrega.', 'That five hours on a bus deserve ninety minutes of effort.', 'Que cinco horas de autobús merecen noventa minutos de entrega.', 'Che cinque ore di autobus meritano novanta minuti di impegno.', 'Que cinq heures de bus méritent quatre-vingt-dix minutes d’efforts.'),
      X('Que torcedor bravo ainda é torcedor. Pior é o silêncio.', 'That an angry fan is still a fan. Silence is worse.', 'Que un hincha enojado sigue siendo hincha. Peor es el silencio.', 'Che un tifoso arrabbiato è pur sempre un tifoso. Peggio è il silenzio.', 'Qu’un supporter en colère reste un supporter. Le silence, c’est pire.'),
      X('Que não dá nem para comprar pão sem ouvir desaforo.', 'That you can’t even buy bread without getting an earful.', 'Que no se puede ni comprar pan sin que te insulten.', 'Che non si può nemmeno comprare il pane senza sentirsele dire.', 'Qu’on ne peut même pas acheter du pain sans se faire engueuler.'),
      X('Nada. Mas ele ganhou um ingresso para me ver melhorar o time.', 'Nothing. But he got a ticket to watch me fix this team.', 'Nada. Pero ganó una entrada para verme mejorar al equipo.', 'Niente. Ma ha vinto un biglietto per vedermi migliorare la squadra.', 'Rien. Mais il a gagné un billet pour me voir relever l’équipe.')], [
      X('Essa frase devia estar pintada no vestiário.', 'That line should be painted in the dressing room.', 'Esa frase debería estar pintada en el vestuario.', 'Questa frase andrebbe scritta nello spogliatoio.', 'Cette phrase devrait être peinte dans le vestiaire.'),
      X('Boa leitura. O estádio vazio é que assusta.', 'Good point. It’s an empty stadium that’s scary.', 'Buena lectura. Lo que asusta es el estadio vacío.', 'Giusto. È lo stadio vuoto che fa paura.', 'Bien vu. C’est le stade vide qui fait peur.'),
      X('Cidade pequena é assim: o torcedor também está na fila do pão.', 'That’s a small town: the fan is in the bread line too.', 'Así es un pueblo chico: el hincha también está en la fila del pan.', 'Il paese piccolo è così: anche il tifoso è in fila per il pane.', 'C’est ça, une petite ville : le supporter fait aussi la queue à la boulangerie.'),
      X('Ele prometeu gritar com você do mesmo jeito.', 'He promised he’d yell at you anyway.', 'Él prometió gritarte igual.', 'Ha promesso di urlarti dietro lo stesso.', 'Il a promis de te crier dessus quand même.')], FX_BOM),
    S57('ev_bCobrancaMal', 'pessoal', X('Um torcedor gravou você mandando ele calçar a chuteira. Quer explicar?', 'A fan recorded you telling him to put the boots on himself. Care to explain?', 'Un hincha te grabó diciéndole que se pusiera los botines. ¿Quieres explicarlo?', 'Un tifoso ti ha registrato mentre gli dicevi di mettersi gli scarpini. Vuoi spiegare?', 'Un supporter t’a enregistré en train de lui dire de mettre les crampons. Tu veux t’expliquer ?'), [
      X('Perdi a cabeça e ele não merecia. Quero pedir desculpa a ele.', 'I lost my temper and he didn’t deserve it. I want to apologize to him.', 'Perdí la cabeza y él no lo merecía. Quiero pedirle disculpas.', 'Ho perso la testa e non se lo meritava. Voglio chiedergli scusa.', 'J’ai perdu mon calme et il ne le méritait pas. Je veux lui présenter mes excuses.'),
      X('Foi no calor da derrota. Não me orgulho.', 'It was in the heat of the loss. I’m not proud of it.', 'Fue en el calor de la derrota. No me enorgullece.', 'È stato a caldo, dopo la sconfitta. Non ne vado fiero.|È stato a caldo, dopo la sconfitta. Non ne vado fiera.', 'C’était à chaud, après la défaite. Je n’en suis pas fier.|C’était à chaud, après la défaite. Je n’en suis pas fière.'),
      X('Ele gravou só o final. Ninguém gravou o que ele me disse.', 'He only recorded the end. Nobody recorded what he told me.', 'Grabó solo el final. Nadie grabó lo que él me dijo.', 'Ha registrato solo la fine. Nessuno ha registrato cosa mi ha detto lui.', 'Il n’a enregistré que la fin. Personne n’a enregistré ce qu’il m’a dit.'),
      X('A oferta continua de pé. Eu empresto a chuteira.', 'The offer still stands. I’ll lend him the boots.', 'La oferta sigue en pie. Le presto los botines.', 'L’offerta è ancora valida. Gli presto io gli scarpini.', 'L’offre tient toujours. Je lui prête les crampons.')], [
      X('Ele deve estar ouvindo. Foi bonito.', 'He’s probably listening. That was decent of you.', 'Seguro está escuchando. Fue un lindo gesto.', 'Probabilmente sta ascoltando. Bel gesto.', 'Il doit être en train d’écouter. C’est un beau geste.'),
      X('Derrota esquenta mesmo. Fica o aprendizado.', 'Losing does get heated. Lesson learned.', 'La derrota calienta, sí. Queda el aprendizaje.', 'La sconfitta scalda gli animi. Resta la lezione.', 'Une défaite, ça échauffe. On retient la leçon.'),
      X('Então a gente quer ouvir ele também. A linha está aberta.', 'Then we want to hear from him too. Our line is open.', 'Entonces queremos escucharlo a él también. La línea está abierta.', 'Allora vogliamo sentire anche lui. La linea è aperta.', 'Alors on veut l’entendre aussi. La ligne est ouverte.'),
      X('Lenha na fogueira, ao vivo. Boa sorte na padaria.', 'Fuel on the fire, live. Good luck at the bakery.', 'Más leña al fuego, en vivo. Suerte en la panadería.', 'Benzina sul fuoco, in diretta. Buona fortuna dal panettiere.', 'De l’huile sur le feu, en direct. Bonne chance à la boulangerie.')], [[0.9, 'humilde', 2.5], [0.4, 'tranquilo', 1], [-0.6, 'tranquilo', -1.5], [-1.4, 'humilde', -3]])
  ];
  for (const z of SIT57) SIT.push(z);
  for (const k of Object.keys(AERO)) AERO[k].q.forEach((q, i) => { const z = S_('aero_' + k + i, 'antes', q, AERO[k].r); z.rea = AERO[k].rea; z.direto = true; SIT.push(z); });   // (direto: o repórter não abre com a frase do jeito dele; a pergunta já é o assunto)
  for (const z of SIT) if (REA_SIT[z.id] && !z.rea) z.rea = REA_SIT[z.id];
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

  // (9.13.0) na coletiva de despedida, a pergunta para o técnico é outra (ctx.adeus: aposentadoria.js)
  const TEC_ADEUS = {
    q: X('Professor, o que o {0} deixa para o elenco?|Professor, o que a {0} deixa para o elenco?', 'Coach, what does {0} leave behind for the squad?', 'Profe, ¿qué le deja {0} al plantel?', 'Mister, cosa lascia {0} alla squadra?', 'Coach, qu’est-ce que {0} laisse au groupe ?'),
    r: X('Um armário vazio no vestiário. Ninguém ali quer ser o primeiro a usar.|Um armário vazio no vestiário. Ninguém ali quer ser a primeira a usar.', 'An empty locker in the dressing room. Nobody in there wants to be the first to use it.', 'Un casillero vacío en el vestuario. Nadie quiere ser el primero en usarlo.|Un casillero vacío en el vestuario. Nadie quiere ser la primera en usarlo.', 'Un armadietto vuoto nello spogliatoio. Nessuno vuole essere il primo a usarlo.|Un armadietto vuoto nello spogliatoio. Nessuna vuole essere la prima a usarlo.', 'Un casier vide dans le vestiaire. Personne ne veut être le premier à s’en servir.|Un casier vide dans le vestiaire. Personne ne veut être la première à s’en servir.'),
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
    // (8.1.2, pedido do Herick) dois lugares que só a Série B tem, com a imprensa da cidade
    { id: 'cantina', nome: 'A cantina do estádio', serie: ['B'], gatilho: 'antes', reps: 1, emissoras: ['radiocid'], peso: 1.2, pronto: true,
      lugar: 'embaixo da arquibancada: o balcão da cantina com o pastel e o café, a lousa dos preços, as mesas de plástico, a porta do vestiário', cams: ['aberta', 'repórter', 'jogador'], figurino: { jogador: 'a roupa do dia', reporter: 'camisa da rádio' }, monta: 'cantina' },
    { id: 'alambrado', nome: 'A beira do alambrado', serie: ['B'], gatilho: 'depois', reps: 1, emissoras: ['radiocid'], peso: 1.2, pronto: true,
      lugar: 'o campo pequeno depois do jogo: o alambrado, a arquibancada de madeira com meia dúzia de torcedores, a mesa da rádio com o guarda-sol, o placar de tabuleta', cams: ['aberta', 'repórter', 'jogador'], figurino: { jogador: 'a roupa do dia', reporter: 'camisa da rádio' }, monta: 'alambrado' },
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
    const L = CENARIOS.filter((c) => c.serie.includes(ctx.serie || 'B') && c.gatilho === ctx.quando && (!c.requer || ctx[c.requer]) && !(EMI_FORA[ctx.pais] && c.emissoras && c.emissoras.includes('radiocid')));   // (8.1.3) a Rádio da Cidade só existe no Brasil: na 2ª divisão de fora quem pergunta é a imprensa de lá; (7.6.21) requer: o aeroporto só quando é viagem
    const daqui = L.filter((c) => c.emissoras && c.emissoras.includes('radiocid'));   // (8.1.2) o assunto é da cidadezinha (vidaB.js), o emprego de antes ou o primeiro gol: quem pergunta é a rádio da cidade
    let c = daqui.length && ((ctx.evSit && /^ev_b[A-Z]/.test(ctx.evSit.id)) || ctx.bGol1 || (ctx.bEx && Math.random() < 0.5)) ? pesoDe(daqui) : L.length ? pesoDe(L) : CENARIOS.find((x) => x.gatilho === ctx.quando && x.pronto);
    const pedido = c ? c.id : null;
    while (c && !c.pronto && c.equivalente) c = CEN(c.equivalente);
    return { cfg: c, pedido };
  }
  function pesoDe(L) { const tot = L.reduce((s, x) => s + (x.peso || 1), 0); let v = Math.random() * tot; for (const x of L) { v -= x.peso || 1; if (v <= 0) return x; } return L[L.length - 1]; }

  // ------------------------------------------------------------------ QUEM PERGUNTA E O QUÊ
  //   o repórter: quem não apareceu nas últimas 9 entrevistas (o que já apareceu espera os outros); n > 1 na coletiva
  function escolherReps(ctx, cfg, n) {
    PAIS = EMI_FORA[ctx.pais] ? ctx.pais : 'BR';
    if (PAIS !== 'BR' && !(ctx.forcarRep && REP(ctx.forcarRep))) {       // (8.1.2, pedido do Herick) fora do Brasil: 70% das emissoras de lá, 30% das brasileiras
      const tv = cfg.id === 'estudio' ? 0 : cfg.id === 'auditorio' ? 1 : -1, v2 = (ctx.vistosRep || []).slice(-9), mist = (l) => l.slice().sort(() => Math.random() - 0.5);
      const la = REP_FORA.filter((r) => r.pais === PAIS && (tv < 0 || r.emi === EMI_FORA[PAIS][tv].id)), br = REPORTERES.filter((r) => !cfg.emissoras || cfg.emissoras.includes(r.emi)), out = [];
      const fila = (l, k) => mist(l).sort((a, b) => (v2.slice(-k).includes(a.id) ? 1 : 0) - (v2.slice(-k).includes(b.id) ? 1 : 0)), A = fila(la, 3), B = fila(br, 9);
      while (out.length < n && (A.length || B.length)) out.push((B.length === 0 || (A.length && Math.random() < 0.7) ? A : B).shift()); return out;
    }
    const vistos = (ctx.vistosRep || []).slice(-9), pode = cfg.emissoras ? REPORTERES.concat(REP_LOCAIS).filter((r) => cfg.emissoras.includes(r.emi)) : REPORTERES;
    const novos = pode.filter((r) => !vistos.includes(r.id)), base = (novos.length >= n ? novos : pode).slice().sort(() => Math.random() - 0.5);
    if (ctx.forcarRep && REP(ctx.forcarRep)) { const f = REP(ctx.forcarRep); return [f].concat(base.filter((r) => r !== f)).slice(0, n); }
    return base.slice(0, n);
  }
  // as situações de agora, em ordem de prioridade (cada uma com as variáveis da frase)
  function situacoes(ctx) {
    const L = []; let add = (id, v) => { if (SIT_DE(id) && !L.some((x) => x.id === id)) L.push({ id, v: v || {} }); };
    const r = ctx.res || {}, GV = ctx.gk && window.GoleiroVida ? window.GoleiroVida : null; if (GV) addSits(GV.IMPRENSA);   // (8.14.0) as perguntas de quem joga no gol
    const add0 = add; if (GV) add = (id, v) => { if (!GV.IMPRENSA_SEM.includes(id)) add0(id, v); };
    if (polOk(ctx.polemica) && ctx.quando !== 'coletiva') add('polemica', { 6: { pol: ctx.polemica } });   // (8.0.45) só com a frase em mãos (polOk)
    const MCa = ctx.mund ? window.MundialCarreira : null; if (MCa) { addSits(MCa.SITS); MCa.perguntas(ctx, add); }   // (9.4.0) os Mundiais de clubes (mundialCarreira.js)
    if (ctx.quando === 'antes') {
      if (ctx.final) add('final');
      if (ctx.decisao) add('decisao');
      if (ctx.evSit && (ctx.local || !/^ev_b[A-Z]/.test(ctx.evSit.id))) add(ctx.evSit.id, { 3: ctx.evSit.x || '' });   // (8.0.57) o que ele fez na rua (eventosRua.js) vira a pergunta da semana
      if (ctx.faltouUlt) add('faltouJogo');                                // (8.0.57) faltou ao último jogo
      if (ctx.redesTom < 0) add('redesCritica'); else if (ctx.redesTom > 0) add('redesViral');   // (8.0.57) o tom das redes na semana
      if (GV) GV.perguntas(ctx, add);
      if (ctx.aEstreia) add('aEstreia');                                   // (8.0.10) a Série A
      if (ctx.noAeroporto && ctx.viagem) add('viagem', { 8: ctx.viagem.cidade });
      if (ctx.classico) add('classico');
      if (ctx.zona) add('zona');
      if (ctx.lider) add('lider'); else if (ctx.g4) add('g4'); else if (ctx.aG6) add('aG6');
      if (ctx.aArt) add('aArtilharia', { 3: ctx.aGols });
      if (ctx.seqV >= 3) add('seqBoa', { 3: ctx.seqV });
      if (ctx.semVencer >= 4 || ctx.seqD >= 3) add('maFase', { 3: Math.max(ctx.semVencer | 0, ctx.seqD | 0) });
      if (ctx.voltaExpulsao) add('voltaExpulsao');
      if (ctx.local) { if (ctx.bEx && Math.random() < 0.6) add('bEmprego', { 3: ctx.bEx }); if (ctx.chuva && Math.random() < 0.6) add('bGramado'); if (ctx.viagem && Math.random() < 0.5) add('bViagem', { 8: ctx.viagem.cidade }); if (Math.random() < 0.4) add('bTorcida'); }   // (8.1.2) o que só a Série B tem
      if (ctx.estreia) add('estreia');
      if (ctx.jogosSemGol >= 3) add('seca', { 3: ctx.jogosSemGol });
      if (ctx.banco >= 2) add('reserva', { 3: ctx.banco });
      if (ctx.forca === 'forte') add(ctx.aLiga ? 'aGigante' : 'advForte'); else if (ctx.forca === 'fraco') add('advFraco');
      if (ctx.aSelecao) add('aSelecao');
      if (ctx.aExterior) add('aExterior');
      if (ctx.mdo && Math.random() < 0.28) add('mdo_alvo');               // (8.5.2) o melhor do mundo antes de um jogo comum (melhorMundo.js)
      add('normalAntes');
    } else if (ctx.quando === 'depois') {
      if (ctx.decisao && !r.venceu && !r.empate && r.passou !== true) add('derrota');            // eliminado (ou perdeu a decisão): é disso que se fala primeiro
      if (r.expulso) add('expulsao');
      if ((r.gols | 0) >= 5) add('manita'); else if ((r.gols | 0) >= 4) add('poker'); else if ((r.gols | 0) >= 3) add('hattrick');   // (8.1.1) 4 e 5 gols têm as perguntas deles
      if (GV) GV.perguntas(ctx, add);
      const dif = (r.nos | 0) - (r.eles | 0), plc = (r.nos | 0) + ' x ' + (r.eles | 0);   // (8.0.57) o placar do nosso lado
      { const pas = r.passou == null ? (r.empate ? null : !!r.venceu) : r.passou; if (r.pr && pas != null) add(pas ? 'prorrogaV' : 'prorrogaD'); }   // (9.10.0) teve prorrogação: quem PASSOU (no jogo de volta conta o agregado), não quem ganhou o jogo de hoje
      if (dif >= 3) add('goleada', { 3: plc }); else if (dif <= -3) add('goleadaSofrida', { 3: plc });
      if (ctx.evSit && (ctx.local || !/^ev_b[A-Z]/.test(ctx.evSit.id))) add(ctx.evSit.id, { 3: ctx.evSit.x || '' });   // (8.0.57) o evento de rua, depois do que o jogo teve de maior
      if (ctx.local && ctx.bGol1 && (r.gols | 0) > 0) add('bGol1');                    // (8.1.2) o primeiro gol como profissional
      if (ctx.local && r.venceu && ctx.g4 && Math.random() < 0.6) add('bAcesso');
      if (ctx.aGol1 && (r.gols | 0) > 0) add('aGol1');                    // (8.0.10) o primeiro gol na Série A
      const bonito = (r.golTipos || []).find((g) => TIPO_GOL[g] && g !== 'cabeca' && g !== 'falta') || (r.golTipos || []).find((g) => TIPO_GOL[g]);
      if (bonito && (r.gols | 0) < 3) { if (ctx.aLiga && Math.random() < 0.5) add('aViral'); else add('golBonito', { 3: { k: TIPO_GOL[bonito] } }); }   // (8.0.10) na A, o gol bonito viraliza
      if (ctx.aLiga && r.venceu && ctx.forca === 'forte' && ctx.aAdvTopo) add('aZebra');   // (o adversário forte E entre os 6 primeiros)
      if (ctx.aLiga && !r.venceu && !r.empate && (ctx.semVencer | 0) >= 4) add('aProtesto');
      if (!r.venceu && !r.empate && ctx.zona) add('derrotaZona');
      if (ctx.classico && r.venceu) add('vitoriaClassico'); else if (ctx.classico && !r.empate) add('derrotaClassico');
      if (!(r.gols > 0) && (r.chutes | 0) >= 3) add('golsPerdidos', { 3: r.chutes | 0 });
      if (r.nota >= 8) add('notaOtima'); else if (r.nota < 6) add('notaRuim');
      if (!(r.gols > 0) && (r.ass | 0) > 0) add('assistencia');           // (8.0.57)
      if (r.nos === 0 && r.eles === 0 && r.nos != null) add('zeroZero');    // (8.0.57)
      if (ctx.local && Math.random() < 0.4) add('bLocal');         // (8.1.2)
      if (r.passou == null || r.empate || r.passou === !!r.venceu) add(r.venceu ? 'vitoria' : r.empate ? 'empate' : 'derrota');   // (9.10.0) perdeu hoje e passou no agregado (ou o contrário): a pergunta comum contradiria a de cima
    } else if (ctx.quando === 'apresentacao') {                        // (8.0.25) a primeira do grupo mais importante, mais uma de outro grupo e as gerais
      const A = ctx.apres || {}, vistos = new Set(A.vistos || []), gr = (A.grupos || []).slice();
      const doGrupo = (g) => { const L0 = SIT.filter((x) => x.quando === 'ap_' + g), nv = L0.filter((x) => !vistos.has(x.id)), P = nv.length ? nv : L0; return P.length ? P[Math.floor(Math.random() * P.length)] : null; };
      const pegos = gr.length ? [gr[0]].concat(gr.slice(1).sort(() => Math.random() - 0.5).slice(0, 1)) : [];
      if (A.cadeia && SIT_DE('ev_penVolta')) add('ev_penVolta', A.v);   // (8.1.11) saiu da prisão (pensaoMetro.js): é a primeira pergunta
      for (const g of pegos) { const x = doGrupo(g); if (x) add(x.id, A.v); }
      const ger = SIT.filter((x) => x.quando === 'ap_geral' && !vistos.has(x.id) && !(GV && GV.IMPRENSA_SEM.includes(x.id))), base = (ger.length >= 4 ? ger : SIT.filter((x) => x.quando === 'ap_geral')).slice().sort(() => Math.random() - 0.5);
      for (const x of base) { if (L.length >= 4) break; add(x.id, A.v); }
    } else if (ctx.quando === 'coletiva') {
      const t = ctx.temp || {};
      if (t.mund && window.MundialCarreira) { addSits(window.MundialCarreira.SITS); add('mcTit', { 4: t.titulos[0] }); }   // (9.4.0)
      else for (const tit of t.titulos || []) add('colTitulo', { 4: tit });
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
  // (8.1.2) o repórter brasileiro que foi entrevistá-lo no exterior
  const brFora = (c, rep) => !!(EMI_FORA[c.pais] && rep && !rep.pais);
  const sitFora = (c) => { const l = c.quando === 'depois' ? ['fora3', 'fora4', 'fora2'] : ['fora1', 'fora2', 'fora4']; return { id: l[Math.floor(Math.random() * l.length)], v: {} }; };
  function escolherPerguntas(ctx, rep) { const l = escolherPerguntas0(ctx, rep); if (!ctx.naTV && !ctx.forcarSit && brFora(ctx, rep) && Math.random() < 0.7 && !(l[0] && (l[0].id === 'polemica' || (SIT_DE(l[0].id) || {}).direto))) { const f = sitFora(ctx); if (l.length > 1) l[1] = f; else l.push(f); } return l; }
  function escolherPerguntas0(ctx, rep) {
    if (ctx.naTV && !ctx.forcarSit) {                                  // (7.6.21) no programa: 2 de bate-papo (o desafio só no auditório) e, às vezes, uma do jogo
      const tv = ['tvSonho', 'tvIdolo', 'tvRecado', 'tvBastidor', 'tvRotina'].concat(ctx.naTV === 'auditorio' ? ['tvDesafio', 'tvDesafio'] : []).sort(() => Math.random() - 0.5);
      // (8.0.11) o motivo do convite abre o programa (o adversário e os gols daquele jogo)
      if (ctx.gk && window.GoleiroVida) addSits(window.GoleiroVida.IMPRENSA);   // (8.14.0)
      if (ctx.motivoTV && SIT_DE('tvM_' + ctx.motivoTV)) return [{ id: 'tvM_' + ctx.motivoTV, v: { 2: ctx.tvAdv || '', 3: ctx.tvGols || 0 } }, { id: tv[0], v: {} }];
      const out = [{ id: tv[0], v: {} }]; const seg = tv.find((x) => x !== tv[0]); out.push(Math.random() < 0.35 ? (situacoes(ctx)[0] || { id: seg, v: {} }) : { id: seg, v: {} }); return out;
    }
    const L = situacoes(ctx); if (ctx.forcarSit) { const f = ctx.forcarSit.map((id) => L.find((x) => x.id === id) || { id, v: id === 'namoro' && ctx.parceiro ? { 5: ctx.parceiro.nome } : (ctx.forcarVars && ctx.forcarVars[id]) || ctx.forcarVars || {} }); return f.slice(0, 2); }
    const out = L.slice(0, 1);
    const resto = L.slice(1).filter((x) => x.id !== 'normalAntes' || out[0].id === 'polemica');
    if (resto.length && Math.random() < 0.5) out.push(resto[0]);
    if (rep.estilo === 'fofoqueira' && Math.random() < 0.4) { const p = ctx.pet && Math.random() < 0.5 ? { id: 'pet', v: { 3: ctx.pet.nome } } : ctx.parceiro ? { id: 'namoro', v: { 5: ctx.parceiro.nome } } : brFora(ctx, rep) ? sitFora(ctx) : ctx.metro ? null : { id: 'cidade', v: {} }; if (p) { if (out.length > 1) out[1] = p; else out.push(p); } }   // (8.0.57) o bicho novo de casa também é assunto da fofoqueira   // (8.1.2) quem já mora na cidade grande (ou fora do país) não ouve mais a pergunta de quem mora na cidadezinha
    else if (ctx.pet && ctx.pet.novo && !out.some((x) => x.id === 'pet') && Math.random() < 0.25) { const p = { id: 'pet', v: { 3: ctx.pet.nome } }; if (out.length > 1) out[1] = p; else out.push(p); }   // (8.0.57) nas primeiras semanas, qualquer um pode perguntar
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
  function bocaDe(B, out) { if (!B || !B.m) return null; B.m.raiz.getWorldPosition(out); const e = B.m.raiz.scale.y || 1, a = B.m.raiz.rotation.y; out.y += 1.5 * e; out.x += Math.cos(a) * 0.36 * e; out.z -= Math.sin(a) * 0.36 * e; return out; }   // (9.5.0) a boca fica na frente do rosto (era o meio da cabeça: a espuma do microfone entrava nele)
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
  function poseMaoLevantada(A, m) { m.bracoD.rotation.set(-0.35, 0, 2.9); cot(m.bracoD, 0, 0.15);   /* (8.0.51, defeito que o Herick mostrou na coletiva) o braço subia inclinado PARA DENTRO (x positivo no braço direito) e a mão ficava dentro da cabeça: agora sobe para fora, a mão a uns 30 cm da orelha (conferido em 3D) */ m.bracoE.rotation.set(-0.2, 0, 0.5); cot(m.bracoE, -0.3, 1.2); }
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
  // (8.1.2) a cantina do estádio da Série B: o letreiro e a lousa dos preços (nos cinco idiomas)
  const TXB = { cantina: X('CANTINA', 'SNACK BAR', 'CANTINA', 'BAR', 'BUVETTE'), pastel: X('PASTEL', 'PASTRY', 'EMPANADA', 'PANZEROTTO', 'BEIGNET'), cafe: X('CAFÉ', 'COFFEE', 'CAFÉ', 'CAFFÈ', 'CAFÉ'), agua: X('ÁGUA', 'WATER', 'AGUA', 'ACQUA', 'EAU'), fiado: X('FIADO: NÃO', 'NO CREDIT', 'NO SE FÍA', 'NIENTE CREDITO', 'PAS DE CRÉDIT') };
  function cvLousa(api) {
    const c = document.createElement('canvas'); c.width = 240; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = '#6a4a28'; g.fillRect(0, 0, 240, 160); g.fillStyle = '#1f2a22'; g.fillRect(8, 8, 224, 144); g.textBaseline = 'middle'; g.fillStyle = '#f4efe2';
    [[TXB.pastel, 4], [TXB.cafe, 2], [TXB.agua, 1]].forEach(([k, v], i) => { let px = 24; const s = api.T(k); do { g.font = 'bold ' + px + 'px monospace'; px--; } while (g.measureText(s).width > 160 && px > 10); g.textAlign = 'left'; g.fillText(s, 18, 32 + i * 30); g.textAlign = 'right'; g.font = 'bold 24px monospace'; g.fillText(String(v), 222, 32 + i * 30); });
    g.fillStyle = '#f2c230'; g.textAlign = 'center'; let px = 22; const f = api.T(TXB.fiado); do { g.font = 'bold ' + px + 'px monospace'; px--; } while (g.measureText(f).width > 206 && px > 10); g.fillText(f, 120, 130);
    return c;
  }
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
      const Mc = M_(), marcas = Mc && Mc.ids ? Mc.ids() : [], emis = emisAgora().map((e) => e.id);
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
  // (8.1.2) os programas das emissoras de fora: as cores saem da cor de cada uma
  { const mx = (a, b, f) => { const p = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), q = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * f).toString(16).padStart(2, '0')).join(''); }, num = (c) => parseInt(c.slice(1), 16);
    const NOMES_PG = { ar1: 'Mate y Pelota', ar2: 'La Noche del Fideo', co1: 'Tarde de Cancha', co2: 'El Show de Nada', cl1: 'Mesa Explosiva', cl2: 'Sábado y Medio', bo1: 'Altura y Fútbol', bo2: 'Noche a Medias', es1: 'La Última Jugada', es2: 'El Sofá Torcido', en1: 'Sunday Slide', en2: 'Tea Time Tonight', fr1: 'Tous à Bord', fr2: 'Le Petit Moins', de1: 'Doppelkicher', de2: 'Ernst am Abend', it1: 'Bollicine e Pallone', it2: 'Sotto il Raggio' };
    for (const p of Object.keys(EMI_FORA)) EMI_FORA[p].forEach((e, i) => { const c = e.cor === '#1c1c24' || e.cor === '#1c1c22' ? '#4a4a58' : e.cor, claro = num(mx(c, '#ffffff', 0.6));
      PROGRAMAS[e.id] = i === 0 ? { formato: 'estudio', nome: NOMES_PG[e.id], fundo: mx(c, '#000000', 0.88), piso: mx(c, '#101014', 0.76), parede: mx(c, '#000000', 0.8), bancada: c, tampo: mx(c, '#000000', 0.62), tapete: mx(c, '#101014', 0.58), luz: claro }
        : { formato: 'auditorio', nome: NOMES_PG[e.id], fundo: mx(c, '#000000', 0.88), piso: mx(c, '#101014', 0.72), palco: mx(c, '#000000', 0.4), sofa: e.cor2, sofa2: mx(e.cor2, '#000000', 0.25), cortina: [mx(c, '#000000', 0.5), mx(c, '#000000', 0.25)], cadeira: mx(c, '#101014', 0.6), luz: claro, luzes: [num(c), 0xffffff, num(e.cor2), 0xffd23a] }; }); }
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
    // ---- (8.1.2) A CANTINA embaixo da arquibancada (Série B, antes do jogo): os degraus de concreto por cima, o balcão com a estufa e a
    //   cafeteira, a lousa, as mesas de plástico com quem veio cedo e a porta do vestiário no fim do corredor
    cantina(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
      G.box(24, 0.06, 13, '#8a857a', 0, -0.06, 0.5); for (let x = -11; x <= 11; x += 2.2) G.box(0.03, 0.012, 13, '#78736a', x, 0, 0.5);
      G.box(24, 2.9, 0.3, '#d8cfb8', 0, 0, -3.8); G.box(24, 1.0, 0.04, c1, 0, 0, -3.63); G.box(24, 0.1, 0.05, c2, 0, 1.0, -3.62);
      G.box(0.3, 4.4, 13, '#cfc6b0', -12, 0, 0.5); G.box(0.3, 4.4, 13, '#cfc6b0', 12, 0, 0.5);
      for (let k = 0; k < 5; k++) { G.box(24, 0.35, 1.05, '#9a958a', 0, 2.9 + k * 0.34, -3.3 + k * 1.0); G.box(24, 0.05, 0.05, '#7a756a', 0, 2.88 + k * 0.34, -2.8 + k * 1.0); }   // a arquibancada por cima, em degraus
      for (const x of [-9, -3.2, 3.2, 9]) { G.box(0.4, 3.1, 0.4, '#a8a296', x, 0, -3.35); }
      // o balcão com a estufa de pastel, a cafeteira, os potes e o refrigerante
      G.box(4.6, 1.02, 0.7, '#8a5a2b', 5.6, 0, -2.55, '#6a4420'); G.box(4.8, 0.06, 0.84, '#e8e4da', 5.6, 1.02, -2.55);
      G.box(1.1, 0.05, 0.5, '#c9ced4', 4.4, 1.08, -2.55); G.box(1.1, 0.05, 0.5, '#c9ced4', 4.4, 1.5, -2.55); for (const x of [3.87, 4.93]) G.box(0.04, 0.42, 0.5, '#c9ced4', x, 1.08, -2.55); for (let i = 0; i < 8; i++) G.box(0.18, 0.07, 0.13, '#d8a040', 4.05 + (i % 4) * 0.24, 1.13, -2.66 + (i > 3 ? 0.22 : 0));
      G.box(0.4, 0.5, 0.36, '#3a3a40', 6.2, 1.08, -2.6); G.box(0.3, 0.08, 0.05, '#c8352b', 6.2, 1.42, -2.4); G.box(0.14, 0.14, 0.14, '#4a2a14', 6.2, 1.1, -2.36);
      for (let i = 0; i < 4; i++) G.box(0.11, 0.26, 0.11, ['#c8352b', '#2f8a4a', '#e8742a', '#3a64b8'][i], 6.8 + i * 0.2, 1.08, -2.6);
      G.box(1.1, 1.9, 0.6, '#c8352b', 9.9, 0, -3.25); G.box(0.94, 1.3, 0.03, '#dfeaf2', 9.9, 0.45, -2.94); for (let i = 0; i < 12; i++) G.box(0.12, 0.24, 0.02, ['#e8742a', '#2f8a4a', '#3a2016'][i % 3], 9.58 + (i % 4) * 0.21, 0.52 + Math.floor(i / 4) * 0.42, -2.92);   // a geladeira
      // as mesas e as cadeiras de plástico, a lixeira, os engradados, as bandeirinhas
      for (const [x, z] of [[6.4, 2.0], [9.3, 0.2]]) { G.box(0.95, 0.05, 0.95, '#f4d040', x, 0.72, z); for (const a of [-0.4, 0.4]) for (const b of [-0.4, 0.4]) G.box(0.05, 0.72, 0.05, '#e0bc30', x + a, 0, z + b); for (const s of [-1, 1]) { G.box(0.46, 0.05, 0.46, '#f4f4f0', x + s * 0.95, 0.45, z); G.box(0.05, 0.5, 0.46, '#f4f4f0', x + s * 1.17, 0.48, z); for (const a of [-0.19, 0.19]) for (const b of [-0.19, 0.19]) G.box(0.04, 0.45, 0.04, '#dcdcd6', x + s * 0.95 + a, 0, z + b); } G.box(0.1, 0.2, 0.1, '#c8352b', x + 0.15, 0.77, z + 0.1); }
      D.lixeira(G, 2.6, -3.2, '#2f8a4a'); D.caixas(G, -11.0, -3.0); D.caixas(G, -11.0, -2.4, ['#e8742a', '#2a72d6']); D.extintor(G, -1.4, 0.95, -3.62);
      for (let x = -11; x < 11.4; x += 0.6) G.box(0.26, 0.24, 0.02, [c1, c2, '#f2c230'][Math.round(x * 2) % 3 < 0 ? 0 : Math.abs(Math.round(x * 2)) % 3], x, 2.62 - Math.abs(Math.sin(x * 0.8)) * 0.12, -1.4);
      G.box(1.7, 2.3, 0.08, '#1c1c1f', -8.2, 0, -3.62); G.box(0.06, 0.3, 0.06, '#c9c9c9', -7.55, 1.05, -3.56);
      grupo.add(G.malha(api.MAT));
      placa(grupo, 3.4, null, cvTexto(api, api.T(TXB.cantina), 320, 56, c1, '#f4f4f0', 34), 5.6, 2.45, -3.6);
      placa(grupo, 1.5, null, cvTexto(api, api.T(TX.vestiario), 256, 48, '#1c1c1f', '#f4f4f0', 26), -8.2, 2.5, -3.58);
      placa(grupo, 1.5, 1.0, cvLousa(api), 2.0, 1.72, -3.6);
      for (const x of [-7, -1, 5]) luzTeto(grupo, x, 2.86, -1.9, 1.2, 0.3);
      const L1 = new THREE.PointLight(0xfff0d0, 0.55, 12, 1.4); L1.position.set(0.5, 2.6, 0.4); grupo.add(L1);
      return { grupo, fundo: '#4a4438', luz: LUZ_DENTRO, P: { jIni: [-10.6, -1.7], jRota: [[-4.5, -1.6]], jPara: [-0.25, -1.45], rep: [0.45, -0.55], sai: [[-1.0, -1.9], [-8.2, -1.9], [-8.2, -3.1]],
        sentados: [[7.35, 2.0, Math.PI], [8.35, 0.2, 0]], atende: [5.6, -3.2], camX0: -11.2 } };
    },
    // ---- (8.1.2) A BEIRA DO ALAMBRADO (Série B, depois do jogo): o gramado pequeno, a tela, a arquibancada de madeira, a mesa da rádio
    alambrado(api, c, noite) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee', LV = '#4f8a3a', LV2 = '#5a9642', MD = '#8a6238';
      G.box(46, 0.06, 6.4, '#a88a5a', 0, -0.06, -0.6);                                  // a faixa de terra entre o campo e a arquibancada
      G.box(46, 0.06, 4.6, '#6f8f4a', 0, -0.06, -6.05);
      G.box(46, 0.06, 18, LV, 0, -0.06, 11.6); for (let x = -21; x < 23; x += 5) G.box(2.5, 0.012, 18, LV2, x, 0.001, 11.6); G.box(46, 0.014, 0.1, '#f0f0e8', 0, 0.004, 3.4);
      for (let i = 0; i < 26; i++) G.box(0.5 + (i % 3) * 0.3, 0.014, 0.35, '#8f7446', -20 + i * 1.65, 0.001, -2.6 + (i * 1.7) % 4.6);
      // o alambrado (postes, três fios e a tela rala), com a passagem por onde ele veio
      for (let x = -22; x <= 22; x += 2.2) if (Math.abs(x + 6.6) > 1) { G.box(0.07, 1.3, 0.07, '#b8bcc2', x, 0, 2.35); }
      for (const y of [0.35, 0.8, 1.26]) { G.box(14.6, 0.035, 0.03, '#b8bcc2', -14.7, y, 2.35); G.box(27.4, 0.035, 0.03, '#b8bcc2', 8.3, y, 2.35); }
      for (const [w, x] of [[2.6, 4.5], [2.6, 8.9], [2.6, -11]]) G.box(w, 0.7, 0.05, x === 4.5 ? c1 : x > 0 ? '#2a64b8' : '#f2c230', x, 0.28, 2.42);
      // a arquibancada de madeira (4 degraus), a grade e o barranco atrás com as árvores
      for (let k = 0; k < 4; k++) { G.box(20, 0.1, 0.62, MD, 0, 0.42 + k * 0.42, -4.2 - k * 0.72, '#7a5630'); for (const x of [-9.6, -4.8, 0, 4.8, 9.6]) G.box(0.14, 0.42 + k * 0.42, 0.14, '#6a4a28', x, 0, -4.2 - k * 0.72); }
      G.box(46, 1.6, 3, '#6a8a4a', 0, 0, -9.2); G.box(46, 1.4, 3, '#5f7f42', 0, 1.2, -11.4);
      for (const x of [-15, -8.5, 7.5, 14]) { G.box(0.4, 2.4, 0.4, '#6a4a2a', x, 1.6, -10.6); G.box(2.8, 2.0, 2.4, '#3f7a34', x, 3.6, -10.8); G.box(1.8, 1.2, 1.6, '#4a8a3c', x + 0.3, 5.2, -10.8); }
      // os refletores, a tabuleta do placar, a mesa da rádio com o guarda-sol, a caixa de som, o isopor
      for (const x of [-13, 13]) { G.box(0.22, 7, 0.22, '#9aa1ab', x, 0, -7.3); G.box(1.6, 0.7, 0.2, '#c9ced4', x, 6.6, -7.2); }
      G.box(3.2, 1.7, 0.14, '#1f2a22', -13.6, 1.7, -3.6); for (const x of [-15, -12.2]) G.box(0.14, 1.7, 0.14, '#6a4a28', x, 0, -3.6);
      G.box(1.7, 0.06, 0.7, '#e8e4da', 5.2, 0.74, -2.0); for (const a of [-0.75, 0.75]) for (const b of [-0.27, 0.27]) G.box(0.05, 0.74, 0.05, '#9aa1ab', 5.2 + a, 0, -2.0 + b); G.box(1.72, 0.45, 0.02, '#d8892a', 5.2, 0.3, -1.64);
      G.box(0.46, 0.14, 0.32, '#2a2a30', 5.0, 0.8, -2.0); for (let i = 0; i < 4; i++) G.box(0.05, 0.04, 0.05, i % 2 ? '#f2c230' : '#c8352b', 4.85 + i * 0.1, 0.94, -1.95); G.box(0.03, 0.26, 0.03, '#1c1c1f', 5.55, 0.8, -1.95); G.box(0.07, 0.1, 0.07, '#5a5a60', 5.55, 1.04, -1.95);
      G.box(0.06, 2.5, 0.06, '#c9ced4', 6.25, 0, -2.3); for (let k = 0; k < 4; k++) G.box(2.3 - k * 0.55, 0.12, 2.3 - k * 0.55, k % 2 ? '#f4f4ec' : '#d8892a', 6.25, 2.3 + k * 0.12, -2.3);
      G.box(0.5, 0.9, 0.45, '#1c1c1f', 3.9, 0, -2.7); G.box(0.34, 0.34, 0.02, '#4a4a50', 3.9, 0.45, -2.46); G.box(0.6, 0.42, 0.4, '#f4f4f0', 7.6, 0, -2.3); G.box(0.62, 0.05, 0.42, '#c8352b', 7.6, 0.42, -2.3);
      grupo.add(G.malha(api.MAT));
      const rs = c.res || {}, nos = rs.nos == null ? '-' : rs.nos, el = rs.eles == null ? '-' : rs.eles;
      placa(grupo, 3.0, null, cvTexto(api, (c.clube.sigla || '') + ' ' + nos + ' x ' + el + ' ' + ((c.adv && c.adv.sigla) || ''), 320, 80, '#1f2a22', '#f4f4f0', 36), -13.6, 2.55, -3.52);
      placa(grupo, 1.6, null, cvTexto(api, 'RÁDIO DA CIDADE', 320, 64, '#d8892a', '#1c1c1f', 30), 5.2, 0.53, -1.62);
      return { grupo, fundo: noite ? '#141c30' : '#8fc4e8', luz: noite ? LUZ_NOITE : LUZ_DIA, P: { jIni: [-6.6, 4.6], jRota: [[-6.6, 1.0], [-3.4, -0.6]], jPara: [-0.25, -0.75], rep: [0.45, 0.15], sai: [[-1.2, -1.2], [-9.5, -1.4]],
        torcida: [[-6.2, 0], [-4.9, 1], [-2.1, 0], [-0.8, 1], [1.9, 0], [3.4, 2], [6.1, 1], [-7.7, 2]] } };
    },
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
        P: { jIni: [-11.8, 4.0], jRota: [[-11.8, 4.6], [-9.0, 4.5], [-9.0, 0.6]], jPara: [-0.7, 0.6],   /* (8.0.7) desce pela porta (x -11,8; +z), sai do lado do ônibus, contorna a frente dele (até x -9,86) e só então vai para o tapete: antes nascia dentro do ônibus e atravessava a frente */ rep: [0.02, -0.12], porta: [[-0.7, 1.15], [10.6, 1.15], [10.6, -3.2], [10, -7.6]], publico: { z: [-2.75, -3.6], x: [-12, 8] }, degrau: (x, z) => (z < -1.74 ? 0.14 : z < -1.45 ? 0.16 * (-1.45 - z) / 0.29 : 0),   // (9.5.0) a calçada tem 14 cm: quem está nela fica em cima, não com o pé enterrado
        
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
        passa: { ini: [-8.4, -2.75], rota: [[-7.6, -2.98], [8.0, -2.98], [8.9, -2.6]], atraso: 0, vel: 1.45 }, extras: [[2.6, -0.25], [3.85, 0.1]], foto: [[4.4, -0.3]], seg: [[-10.4, 3.4, yawPara(1, -0.6)]],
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
      [-0.8, 0.8].forEach((xs, si) => emisAgora().slice(si * 3, si * 3 + 3).forEach((e, i) => {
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
      D.planta(G, -6.8, -5.4, 1.2); D.planta(G, -14.6, -5.2, 1.2);   // (8.0.54, defeito do Herick: "um NPC dentro do vaso de planta") o segurança ficava em (-6,6, -5,5), em cima deste vaso: agora fica 1 m à frente dele, entre o fim dos pedestais e a fila do público
      D.planta(G, 14.6, 2.2, 1.2); D.lixeira(G, -4.5, 3.3, '#5c6066'); D.lixeira(G, 12.5, 0.2, '#5c6066');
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
          publico: { linhas: [[[-12.2, -5.0], [-12.2, -2.6]], [[-5.8, -5.0], [-5.8, -2.6]]], olha: [-9, -4] }, seg: [[-6.7, -4.35, yawPara(-0.5, 1)]], foto: [[-4.6, -3.2]],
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
      R.P.foto = R.P.foto.map(([x, z]) => [x, Math.max(z, -1.2)]).concat([[-6.5, -1.2], [4.6, -1.2]]); R.P.extras = [[1.35, -1.32], [2.36, -0.84]];   // (9.5.0) mais longe um do outro: o microfone de quem vinha atrás entrava no cabelo da frente
      R.P.jPara = [-0.5, -0.02]; R.P.rep = [0.25, -0.82]; R.P.cinPos = [-1.7, -1.15];                // (a imprensa fica atrás da corda; o jogador para do lado de dentro, perto dela)
      return R;
    },
    zonaLuxo(api, c) {
      const R = MONTA.zonaMista(api, c), G = new api.Geo(); G.box(9.8, 2.9, 0.04, '#0a0c10', 0, 0.45, -3.42);
      G.box(21.6, 0.015, 11.6, '#3a2418', 0, 0.001, 0); G.box(9.9, 0.08, 0.08, '#d8b84a', 0, 3.33, -3.4); for (const x of [-4.92, 4.92]) G.box(0.08, 2.9, 0.08, '#d8b84a', x, 0.45, -3.4); G.box(0.06, 4, 11.6, '#4a3020', 10.7, 0, 0); G.box(0.06, 4, 5.2, '#4a3020', -10.8, 0, 3.2); G.box(0.06, 4, 0.4, '#4a3020', -10.8, 0, -3.2); G.box(0.06, 1.0, 3.6, '#4a3020', -10.8, 3.0, -1.2);   /* carpete, frisos dourados, madeira (sem tapar a boca do túnel) */
      R.grupo.add(G.malha(api.MAT)); if (R.backdrop) R.backdrop.visible = false; placa(R.grupo, 9.4, 2.7, cvBackdrop(c, 9.4, 2.7, true), 0, 1.92, -3.39, 0, true);
      const L2 = new api.Geo(); for (const x of [-5.6, 5.6]) L2.box(0.4, 0.04, 0.4, '#d8b84a', x, 0, -3.0); D.vaso(L2, -5.6, -3.0); D.vaso(L2, 5.6, -3.0);
      L2.box(2.4, 0.45, 0.9, '#5a2a1c', 8.0, 0, 2.4); L2.box(2.4, 0.5, 0.2, '#5a2a1c', 8.0, 0.45, 2.85); L2.box(1.0, 0.42, 0.6, '#d8b84a', 8.0, 0, 1.3); R.grupo.add(L2.malha(api.MAT));
      { const q = new THREE.PointLight(0xffd8a0, 0.6, 10, 1.4); q.position.set(-3, 3.2, -1.5); R.grupo.add(q); }
      const led = canvas(512, 32, (g) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, 512, 32); for (let i = 0; i < 8; i++) g.drawImage(iconeEmi(emisAgora()[i].id, 1), 8 + i * 64, 0, 32, 32); });
      placaLuz(R.grupo, 9.6, null, led, 0, 3.55, -3.4);
      R.P.extras = [[2.6, -0.3], [3.5, -0.5], [5.4, -0.4]];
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
        P: { jIni: [-10.2, -0.3], jRota: [[-7.2, -0.4]], jPara: [-0.8, -0.28], rep: [0.4, -0.28], cinPos: [2.3, 0.9], camIni: { p: [-2.2, 2.1, 2.0], ate: -6.4 }, seg: [[6.4, 2.6, yawPara(-0.6, -1)]], bancada: [[-1.5, -2.46], [1.5, -2.46]] } };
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
  // (8.1.2) fora do Brasil a frase não fala da Série A, da B nem do Brasileirão: vira a primeira e a segunda divisão; na Europa, 'a América que se prepare'
  //   vira a Europa; e o repórter de lá não abre com 'Atenção, Brasil!'. Cada lista: [o que procura, o que entra], na ordem
  const FORA_BR = {
    pt: [[/do Brasileirão A/g, 'da primeira divisão'], [/para a A\b/g, 'para a primeira divisão'], [/Série A/g, 'primeira divisão'], [/Série B/g, 'segunda divisão']],
    en: [[/first Série A goal/g, 'first top-flight goal'], [/Brasileirão A|Série A/g, 'the top flight'], [/Série B/g, 'the second tier'], [/\b(a|the) the /g, '$1 '], [/^the /, 'The '], [/([.!?] )the /g, '$1The ']],
    es: [[/del Brasileirão A/g, 'de la primera división'], [/para la A\b/g, 'para la primera división'], [/S[ée]rie A/g, 'primera división'], [/S[ée]rie B/g, 'segunda división']],
    it: [[/del Brasileirão A/g, 'della massima serie'], [/in S[ée]rie ([AB])/g, 'nella Serie $1'], [/all’altezza della A\b/g, 'all’altezza della massima serie'], [/\bda S[ée]rie A/g, 'da massima serie'], [/S[ée]rie A/g, 'massima serie'], [/S[ée]rie B/g, 'seconda serie']],
    fr: [[/du Brasileirão A/g, 'de la première division'], [/pour la A\b/g, 'pour la première division'], [/Série A/g, 'première division'], [/Série B/g, 'deuxième division']],
  };
  const EUROPA = { pt: [[/\bAmérica\b/g, 'Europa']], en: [[/South America\b/g, 'Europe']], es: [[/\bAmérica\b/g, 'Europa']], it: [[/Il Sudamerica/g, 'L’Europa'], [/Sudamerica/g, 'Europa']], fr: [] };
  const SEM_BRASIL = [[/^Atenção, Brasil!/, 'Atenção, torcida!'], [/^Attention, Brazil!/, 'Attention, fans!'], [/^¡Atención, Brasil!/, '¡Atención, hinchada!'], [/^Attenzione, Brasile!/, 'Attenzione, tifosi!'], [/^Attention, Brésil !/, 'Attention, supporters !']];
  function foraBR(s, c, rep) {
    if (!c || !EMI_FORA[c.pais] || !s) return s; const id = (typeof Idioma !== 'undefined' && Idioma.atual) || 'pt';
    let l = FORA_BR[id] || []; if (/^(ES|EN|FR|DE|IT)$/.test(c.pais)) l = l.concat(EUROPA[id] || []); if (rep && rep.pais) l = l.concat(SEM_BRASIL);
    for (const [r, t] of l) s = s.replace(r, t); return s;
  }
  function textos(api, c) {
    const T = api.T;
    // § separa a forma do repórter (masc§fem); | separa a do jogador (masc|fem)
    const fx = (k, v, rep) => foraBR(fx0(k, v, rep), c, rep);
    const fx0 = (k, v, rep) => {
      let s = T(k);
      if (s.indexOf('§') >= 0) { const q = s.split('§'); s = rep && rep.fem ? (q[1] || q[0]) : q[0]; }
      if (s.indexOf('|') >= 0) { const q = s.split('|'); s = c.fem ? (q[1] || q[0]) : q[0]; }
      const V = Object.assign({ 0: c.nome, 1: c.clube ? c.clube.nome : '', 2: c.adv ? c.adv.nome : '', 4: c.compNome || '', 7: c.tecnico ? c.tecnico.nome : '', 8: c.viagem ? c.viagem.cidade : '', 9: c.programa || '' }, v || {});
      return s.replace(/\{(\d)\}/g, (m, i) => { const x = V[i]; if (x == null) return m; if (typeof x === 'object' && x.k) return fx(x.k, {}, rep);
        if (typeof x === 'object' && x.pol) { const z = SIT_DE(x.pol.sit); return z && z.r[x.pol.i] ? fx(z.r[x.pol.i], x.pol.v || {}, rep).replace(/[.!…]+$/, '') : ''; } return String(x); }).replace(/\{cont\}/g, c.cont || 'Libertadores');   // (a frase polêmica de antes, no idioma de agora)   // (8.1.1) {cont}: a continental do país da temporada
    };
    return fx;
  }
  async function preparar(api, c, M) {
    const S = api.S(), J = S.jog, noite = c.h >= 18 || c.h < 6;
    const L = MONTA[M](api, c, noite);
    const R = { nome: 'imprensa_' + M, grupo: L.grupo, col: [], pisos: L.pisos || [], entrada: { x: 0, z: 2, yaw: 0 }, cam: { dist: 6, pitch: 0.4, yaw: 0 },
      fundo: c.chuva && (M === 'chegada' || M === 'chegadaRica' || M === 'aeroporto' || M === 'alambrado') ? (noite ? '#10151e' : '#8e98a6') : L.fundo /* (8.0.51) com chuva, o céu do lugar fica cinza */, lim: { x0: -40, x1: 40, z0: -30, z1: 30 }, semRelogio: true, semSaida: true, alvos: () => {}, luz: L.luz };
    api.entrarLugarExtra(R);
    // (8.0.51, pedido do Herick) O TEMPO DO LUGAR: c.chuva = está chovendo ONDE a cena acontece (em casa, o tempo da cidade; fora, o da
    //   cidade de lá: o serieb.js decide uma vez por jogo e a partida usa o mesmo). Na chegada do ônibus (ao ar livre) a chuva cai em
    //   tudo; no aeroporto ela aparece lá fora, na pista, atrás da janela, com o som abafado; nas salas fechadas, nem chuva nem som.
    try { const TC = window.TempoCidade; if (TC) {
      if (M === 'chegada' || M === 'chegadaRica' || M === 'alambrado') TC.cena({ k: c.chuva ? 0.9 : 0 });
      else if (M === 'aeroporto') { TC.cena({ k: 0, som: c.chuva ? 0.35 : 0 }); if (c.chuva) L.grupo.add(TC.criarChuva({ x0: -7, x1: 22, y0: -0.3, y1: 9, z0: -30, z1: -6.6, n: 520 })); }
      else TC.cena({ k: 0, som: 0 });
    } } catch (e) { /* sem o tempo: a cena de antes */ }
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
    if (P.publico.linhas) for (const [[x0, z0], [x1, z1]] of P.publico.linhas) { const n = Math.max(2, Math.floor(Math.hypot(x1 - x0, z1 - z0) / 0.94)); for (let i = 0; i <= n; i++) lugares.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, P.publico.olha]); }
    else for (const z of P.publico.z) for (let x = P.publico.x[0]; x <= P.publico.x[1]; x += 1.15) lugares.push([x, z, null]);
    let n = 0;
    for (const [x, z, olha] of lugares) {
      n++;
      if (!olha && n % 2 && z < -3) continue;
      const crianca = !olha && z > -3 && n % 7 === 3, fem = n % 3 === 1;
      const A = pessoa(api, 6100 + n * 17, fem, n % 4 === 3 ? ['#f2f2ee', '#23262d', c1, c1] : cores, n % 5 === 4 ? 0 : 4, null, crianca ? { cabecao: 1.5, escala: 0.68 } : null);
      A.x = x + (olha ? 0 : Math.sin(n * 5.1) * 0.15); A.z = z; A.yaw = A.yawAlvo = olha ? yawPara(olha[0] - x, olha[1] - z) : yawPara(0.1, 1);
      const k = n % 5;
      A.poseFn = k === 0 ? ((B, m) => { const f = agora() * 7 + B.ph; m.bracoD.rotation.set(-0.15 + Math.sin(f) * 0.1, 0, 2.7); cot(m.bracoD, 0, 0.3); })
        : k === 1 ? ((B, m) => { const f = agora() * 8 + B.ph, q = (Math.sin(f) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * q, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * q, 0, 1.2); cot(m.bracoE, -0.6, 0.6); cot(m.bracoD, 0.6, 0.6); })
          : k === 2 ? ((B, m) => { m.bracoD.rotation.set(0.1, 0, 2.2); cot(m.bracoD, 0.35, 0.9); })
            : k === 3 && !crianca ? ((B, m) => { const f = agora() * 3 + B.ph; m.bracoD.rotation.set(-0.15 + Math.sin(f) * 0.1, 0, 2.85); cot(m.bracoD, 0, 0.12); })   /* (8.0.51) o aceno não passa mais por dentro da cabeça; (9.5.0) nem da cabeça do vizinho */
              : ((B, m) => { const f = agora() * 5 + B.ph; m.bracoE.rotation.set(0.13, 0, 2.6 + Math.sin(f) * 0.15); m.bracoD.rotation.set(-0.13, 0, 2.6 - Math.sin(f) * 0.15); cot(m.bracoE, 0, 0.2); cot(m.bracoD, 0, 0.2); });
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
      const outros = repsAgora().filter((r) => r !== rep && r.emi !== rep.emi).sort(() => Math.random() - 0.5);
      P.extras.slice(0, cfg.reps > 1 ? P.extras.length : 1).forEach(([x, z], i) => {
        const r = outros[i]; if (!r) return; const A = criarReporter(api, r); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(P.jPara[0] - x, P.jPara[1] - z);
        darMicrofone(A, r.emi, J); A.poseFn = poseMicEspera; X0.atores.push(A);
      });
    }
    if (P.time) P.time.forEach(([x, z], i) => { const A = pessoa(api, 7900 + i * 41, false, [u.camisa || '#c8352b', u.camisa || '#c8352b', u.listra || '#f2f2ee', '#23262d'], 1); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0.2, -1); A.poseFn = i === 1 ? poseCelular : null; X0.atores.push(A); });
    if (P.sentados) P.sentados.forEach(([x, z, yaw], i) => { const A = pessoa(api, 8000 + i * 23, i % 2 === 0, null, 4); A.x = x; A.z = z; A.yaw = A.yawAlvo = yaw == null ? yawPara(0, 1) : yaw; A.sentado = true; A.assento = 0.47; A.poseFn = i === 0 ? poseCelular : null; X0.atores.push(A); });
    const ke = Math.max(0, EMISSORAS.findIndex((e) => e.id === c.repEmi));
    if (P.bancada) P.bancada.forEach(([x, z], i) => { const lr = repsAgora().filter((q) => q.emi !== c.repEmi), r = lr[(ke * 2 + i * 4) % lr.length], A = criarReporter(api, r); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0, 1); A.sentado = true; A.assento = 0.5; A.poseFn = poseMesa; X0.atores.push(A); });   // os comentaristas na bancada
    if (P.plateia) { let k = 0; for (const x of P.plateia.x) for (const z of P.plateia.z) { const A = pessoa(api, 8100 + ke * 211 + (k++) * 19, k % 2 === 0, null, 4); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(-x, (-3 - z) * 0.45); A.sentado = true; A.assento = 0.45; A.poseFn = k % 3 ? null : ((B, m) => { const f = agora() * 8 + B.ph, q = (Math.sin(f) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * q, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * q, 0, 1.2); cot(m.bracoE, -0.6, 0.6); cot(m.bracoD, 0.6, 0.6); }); X0.atores.push(A); } }   // (8.1.4) o corpo mais virado para o corredor: na diagonal, o joelho entrava no banco do vizinho
  }
  // os que passam andando (o companheiro indo para o vestiário, o passageiro): saem depois de um tempo, somem no fim se pedir
  // (8.1.2) quem está na cantina e na arquibancada de madeira da Série B: a moça do balcão, quem veio cedo, a torcida que ficou até o fim
  function genteB(api, X0, c) {
    const P = X0.L.P, u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
    if (P.atende) { const A = pessoa(api, 8511, true, ['#f4f4f0', '#3a3a5a', '#c8352b', '#f2f2ee'], 1); A.x = P.atende[0]; A.z = P.atende[1]; A.yaw = A.yawAlvo = yawPara(0, 1); X0.atores.push(A); }
    (P.torcida || []).forEach(([x, k], i) => {
      const A = pessoa(api, 8600 + i * 37, i % 3 === 1, i % 4 === 3 ? ['#f2f2ee', '#23262d', c1, c1] : [c1, '#2a3f66', c2, c2], i % 5 === 4 ? 0 : 4);
      A.x = x; A.z = -4.12 - k * 0.72; A.y = 0; A.yaw = A.yawAlvo = yawPara(0, 1); A.sentado = true; A.assento = 0.52 + k * 0.42; A.fase = i;
      A.poseFn = i % 3 === 0 ? ((B, m) => { const q = (Math.sin(agora() * 8 + i) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * q, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * q, 0, 1.2); cot(m.bracoE, -0.6, 0.6); cot(m.bracoD, 0.6, 0.6); }) : null; X0.atores.push(A);
    });
  }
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
        setTimeout(() => { if (!X0.vivo) return; ver(true); api.andar(B, i ? Q.rota.slice(0, -1).concat([[Q.rota[Q.rota.length - 1][0] - 1.1, Q.rota[Q.rota.length - 1][1]]]) : Q.rota, Q.vel || 1.1).then(() => { if (Q.some && X0.vivo) ver(false); }).catch(() => {}); }, ((Q.atraso || 0) + i * 1.6) * 1000);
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
  // (9.5.0) o degrau da calçada: cada um pisa na altura de onde está, parado ou andando (o jogador também, ao entrar pelo portão)
  function pisar(X0, J, alt) { for (const A of X0.atores.concat([J])) { const f = A.poseFn, eu = A === J; A.poseFn = (B, m, r, dt) => { if (f && !eu) f(B, m, r, dt); const y = alt(B.x, B.z); B.y = y; if (r) r.position.y = Math.max(r.position.y, y); }; } }
  // ---- UMA ENTREVISTA (chegada, zona mista, aeroporto e os da Série A): o jogador vem andando, o repórter chama, 1 ou 2 perguntas
  async function entrevista(api, c, cfg) {
    const [rep] = escolherReps(c, cfg, 1); c.repEmi = rep.emi; c.local = !!EMI(rep.emi).local;   // (8.1.2) local: as perguntas da Série B são da rádio da cidade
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
      passantes(api, X0, c); genteB(api, X0, c); if (P.degrau) pisar(X0, J, P.degrau);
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
      await api.fala('rep', (OLA_REP[rep.pais] || '') + fx(c.naTV ? [TX.abreTV1, TX.abreTV2, TX.abreTV3, TX.abreTV4][Math.floor(Math.random() * 4)] : M === 'aeroporto' ? TX.chamaAero : TX.chama, {}, rep));
      J.yawAlvo = yawPara(-dx, -dz); A.poseFn = poseMic;
      // os planos: dois-planos a 2,5 m, do lado aberto (a cabeça de quem está de costas não tapa o quadro)
      const camRep = { px: mx + ux * 0.7 + px * lado * 2.6, py: 1.62 + yb, pz: mz + uz * 0.7 + pz * lado * 2.6, tx: mx - ux * 0.4, ty: 1.42 + yb, tz: mz - uz * 0.4 };   // os dois no quadro, a favor de quem pergunta
      const camJ = { px: mx - ux * 0.7 + px * lado * 2.6, py: 1.62 + yb, pz: mz - uz * 0.7 + pz * lado * 2.6, tx: mx + ux * 0.4, ty: 1.42 + yb, tz: mz + uz * 0.4 };       // a favor de quem responde (o repórter fica de lado)
      await api.esperar(350);
      cam(camRep); A.poseFn = poseMicFala;
      const sit0 = perguntas[0] && SIT_DE(perguntas[0].id);
      if (!c.naTV && !(sit0 && sit0.direto)) await api.fala('rep', fx(ABRE[rep.estilo][Math.floor(Math.random() * 2)], {}, rep));   // (8.0.45) pergunta de escândalo (sit.direto) vai direto ao assunto: a abertura do jeito do repórter ("os números não mentem") não combina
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
        const ultima = q === perguntas[perguntas.length - 1], pol = est >= 2; if (pol) cobrada(q.id, out);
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
  // (8.16.0, pedido do Herick) a resposta atravessada volta na próxima entrevista ("Na última entrevista, você disse..."): a mariposa avisa, uma vez por entrevista
  function cobrada(id, out) { if (id === 'polemica' || id === '__tec' || out.avisou) return; out.avisou = true; try { Mariposa.mostrar('imprensa'); } catch (er) { /* sem o aviso */ } }
  // ---- A COLETIVA: 3 a 5 perguntas de emissoras diferentes; o técnico responde uma
  let _flash = null;
  const texFlash = () => _flash || (_flash = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,250,230,0.85)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })());
  async function coletiva(api, c, cfg) {
    const fx = textos(api, c), X0 = await preparar(api, c, cfg.monta), { S, J, L } = X0, P = L.P, cam = camDe(S), out = { cenario: cfg.id, reps: [], respostas: [] };
    const sits = c.forcarSit && c.forcarSit.some((id) => SIT_DE(id)) ? c.forcarSit.filter((id) => SIT_DE(id)).slice(0, 4).map((id) => ({ id, v: (c.forcarVars && c.forcarVars[id]) || c.forcarVars || {} })) : (c.antesSit && SIT_DE(c.antesSit.id) ? [c.antesSit] : []).concat(situacoes(c)).slice(0, 4), n = Math.max(3, Math.min(5, sits.length + 1)), reps = escolherReps(c, cfg, n);   // (8.5.2) forcarSit: a coletiva com perguntas de outro módulo (o melhor do mundo)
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
      const quem = reps.concat(repsAgora().filter((r) => !reps.includes(r))).slice(0, 8);
      const RA = {};
      const ORDEM = [0, 1, 2, 3, 5, 6, 9, 10, 4, 7, 8, 11];                         // quem pergunta senta na 1ª fileira (a 5ª pergunta, na 2ª)
      quem.forEach((rep, i) => { const [x, z] = lugares[ORDEM[i % ORDEM.length]]; const A = criarReporter(api, rep); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0, -1); A.sentado = true; A.assento = 0.5; A.poseFn = poseBloco; X0.atores.push(A); RA[rep.id] = A; });
      for (const [k, [x, z]] of P.cin.entries()) { const lc = repsAgora(), r = lc[(k * 3 + 2) % lc.length], C = criarCinegrafista(api, r, 7400 + k); C.x = x; C.z = z; C.y = P.cinY || 0; C.yaw = C.yawAlvo = yawPara(-x * 0.15, -1); X0.atores.push(C); }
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
      let usouFora = false; const fila = sits.slice(0, n - 1); fila.splice(Math.min(iTec, fila.length), 0, { id: '__tec' });
      for (let qi = 0; qi < fila.length && qi < reps.length; qi++) {
        const rep = reps[qi], A = RA[rep.id]; let q = fila[qi]; if (!A) continue; if (q.id !== '__tec' && !apr && !c.adeus && !usouFora && brFora(c, rep) && Math.random() < 0.65) { q = sitFora(c); usouFora = true; }   // (8.1.2) o brasileiro da sala pergunta da vida fora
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
          await api.fala('rep', fx(c.adeus ? TEC_ADEUS.q : TEC.q, {}, rep));
          A.poseFn = poseMicEspera; cam(camT); const tt = c.temp || {}, cf = (tt.titulos || []).length || tt.subiu ? 100 : (c.conf == null ? 40 : c.conf);   // título/acesso: o técnico elogia
          await api.fala('tec', fx(c.adeus ? TEC_ADEUS.r : cf >= 60 ? TEC.boa : cf >= 35 ? TEC.media : TEC.ruim));
          out.respostas.push({ sit: '__tec', estilo: null });
        } else {
          const sit = SIT_DE(q.id), pergunta = fx(sit.q, q.v, rep);
          await api.fala('rep', pergunta);
          A.poseFn = poseMicEspera; cam(camJ);
          const ordem = [0, 1, 2, 3].sort(() => Math.random() - 0.5), ops = ordem.map((i) => fx(sit.r[i], q.v, rep));
          const k = await api.Escolha.mostrar(pergunta, ops), est = ordem[k];
          api.Dialogo.esconder();
          await api.fala('jog', ops[k]);
          out.respostas.push({ sit: q.id, estilo: ESTILOS[est], i: est, txt: ops[k], v: q.v }); if (est >= 2) cobrada(q.id, out);
          if (sit.rea && sit.rea[est] && (est >= 2 || Math.random() < 0.5)) { cam(camR); A.poseFn = poseMicFala; await api.fala('rep', fx(sit.rea[est], q.v, rep)); }   // (8.0.46) a reação da situação (sempre nas respostas polêmicas; nas outras, metade das vezes, para a coletiva não ficar longa)
          else if (est >= 2) { cam(camR); A.poseFn = poseMicFala; await api.fala('rep', fx(REAGE[rep.estilo][1], {}, rep)); }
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
  function fxSit(id, i) { const z = SIT_DE(id); return z && z.fx ? z.fx[i] || null : null; }   // (8.0.57) o efeito extra da resposta (serieb.js: aplicarImprensa)
  const MOD = { id: 'imprensa', nome: 'A imprensa', nucleoMinimo: '7.5.9', iniciar() {}, cena, addSits,
    CENARIOS, EMISSORAS: TODAS_EMI, REPORTERES: TODOS_REP, EMI_FORA, PROGRAMAS, SIT, ESTILOS, fxSit, TIPO_GOL, TEC, situacoes, escolherPerguntas, resolverCenario, iconeEmi, crachaEmi,
    _monta: MONTA, _textos: textos, _criarReporter: (api, rep) => criarReporter(api, rep), _criarCinegrafista: (api, rep, sem) => criarCinegrafista(api, rep, sem) };   // (8.0.11) o convite da TV (cenasMetro.js) usa os mesmos bonecos
  if (window.FutebolJS && window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(MOD);
})();
