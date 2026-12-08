/* =====================================================================
   FUTEBOL JS · imprensa.js · (7.6.20) A IMPRENSA (arquivo SEPARADO, baixado pelo serieb.js só quando tem entrevista)
   ---------------------------------------------------------------------
   UM SISTEMA DE CENÁRIOS (CENARIOS): cada cenário diz em que série acontece, o gatilho, o lugar que é montado, quantos repórteres,
   quais emissoras podem aparecer, as câmeras, o figurino, o peso e se está "pronto". O motor (cena) é um só: lê o cenário, monta o
   lugar (entrarLugarExtra do cidade.js), escolhe o repórter e as perguntas (as situações de verdade: tabela, sequência, clássico,
   gols, nota...), mostra as 4 respostas (Humilde, Tranquilo, Problemático, Boçal) e devolve o que foi respondido. Os EFEITOS
   (Espectros, confiança do técnico, popularidade) ficam no serieb.js, que conhece a tabela e o resultado.
   - Série B (prontos): CHEGADA (o ônibus chega ao estádio; antes do jogo), ZONA MISTA (depois do jogo) e COLETIVA (a sala de imprensa
     do clube: fim da temporada e títulos).
   - Série A (configurados, "pronto: false": enquanto isso o motor usa o equivalente da B): entrada de estádio rica, zona mista de
     luxo, estúdio de TV, programa de auditório, aeroporto (jogos fora do país) e a coletiva de clube grande. Cada um já tem um
     construtor de lugar simples; o acabamento visual fica para a rodada da Série A.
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
    { id: 'esferico', nome: 'Esférico', txt: 'ESFERICO', cor: '#1f5fbf', cor2: '#f2f2ee', parodia: 'Globo' },
    { id: 'bandaid', nome: 'Band-Aid', txt: 'BAND-AID', cor: '#e8a33a', cor2: '#7a3e12', parodia: 'Band' },
    { id: 'gravacao', nome: 'GravaçãoTV', txt: 'GRAVACAO', cor: '#c8202e', cor2: '#f2f2ee', parodia: 'Record' },
    { id: 'redepeixe', nome: 'Rede de Peixe TV', txt: 'REDE PEIXE', cor: '#1d8a9c', cor2: '#f2f2ee', parodia: 'RedeTV' },
    { id: 'sobate', nome: 'SóBateTV', txt: 'SOBATE', cor: '#7a3fb0', cor2: '#f2c230', parodia: 'SBT' },
    { id: 'espneu', nome: 'ESPNeu', txt: 'ESPNEU', cor: '#d11f26', cor2: '#1c1c1f', parodia: 'ESPN' },
    { id: 'esportreva', nome: 'EsporTreva', txt: 'ESPORTREVA', cor: '#1f2a44', cor2: '#7ad04a', parodia: 'SporTV' },
    { id: 'agricultura', nome: 'TV Agricultura', txt: 'AGRICULTURA', cor: '#3f8a2a', cor2: '#f2d860', parodia: 'TV Cultura' },
    { id: 'cnnada', nome: 'CNNada', txt: 'CNNADA', cor: '#cc1414', cor2: '#f4f4f0', parodia: 'CNN' },
    { id: 'velhapanela', nome: 'Velha Panela', txt: 'VELHA PANELA', cor: '#f07a1a', cor2: '#2a2a30', parodia: 'Jovem Pan' },
  ];
  const EMI = (id) => EMISSORAS.find((e) => e.id === id) || EMISSORAS[0];
  const M_ = () => window.Marcas;
  function grade() { const Mc = M_(); return Mc && Mc._Grade ? new Mc._Grade(32, 32) : null; }
  // os desenhos (G = Grade 32 x 32)
  const DESENHO = {
    esferico(G) {                                                     // a esfera azul com o brilho e as faixas (o "globo" redondo)
      G.disco(16, 16, 14, '#1f5fbf', (x, y, u, v) => (u * u + v * v < 0.35 ? '#5fa8f0' : u + v < -0.6 ? '#8cc6ff' : '#1f5fbf'));
      G.disco(16, 16, 7.5, '#f4f4f0'); G.disco(16, 16, 5, '#1f5fbf', (x, y, u, v) => (u + v < -0.5 ? '#3c84dc' : '#1f5fbf'));
      G.arco(16, 16, 10, 11.2, -2.6, -0.9, '#f4f4f0'); G.contorno('#0b2552', true);
    },
    bandaid(G) {                                                      // o curativo inclinado, com os furinhos e a gaze no meio
      G.poli([[3, 21], [21, 3], [29, 11], [11, 29]], '#e8a33a'); G.poli([[11, 13], [13, 11], [21, 19], [19, 21]], '#f6e2c0');
      for (const [x, y] of [[7, 20], [9, 22], [10, 17], [12, 19], [20, 10], [22, 12], [17, 10], [19, 12]]) G.px(x, y, '#b5742a');
      G.contorno('#7a3e12', true);
    },
    gravacao(G) {                                                     // a bolinha vermelha do REC e os três quadradinhos coloridos
      G.disco(11, 11, 8, '#c8202e', (x, y, u, v) => (u + v < -0.7 ? '#f0606a' : '#c8202e'));
      G.ret(20, 4, 8, 8, '#2a72d6'); G.ret(20, 14, 8, 8, '#2bb673'); G.ret(4, 22, 24, 6, '#1c1c1f');
      G.contorno('#5a0a10', true);
    },
    redepeixe(G) {                                                    // a rede (grade) e o peixe preso nela
      for (let i = 3; i <= 29; i += 4) { G.lin(i, 3, i, 29, '#1d8a9c'); G.lin(3, i, 29, i, '#1d8a9c'); }
      G.elip(16, 17, 8, 4.5, '#f2c230', (x, y, u) => (u > 0.4 ? '#e8742a' : '#f2c230')); G.poli([[6, 13], [9, 17], [6, 21]], '#e8742a'); G.px(20, 16, '#1c1c1f');
      G.contorno('#0c3c44', false);
    },
    sobate(G) {                                                       // o disco de fatias coloridas e o balão de fofoca
      const C = ['#e0312b', '#f2c230', '#2bb673', '#2a72d6', '#7a3fb0', '#f07a1a'];
      G.disco(14, 15, 11, '#fff', (x, y, u, v) => C[Math.floor(((Math.atan2(v, u) + Math.PI) / (2 * Math.PI)) * 6) % 6]);
      G.disco(14, 15, 4, '#f4f4f0'); G.poli([[20, 22], [29, 23], [24, 29]], '#f4f4f0'); G.contorno('#2a1a3a', true);
    },
    espneu(G) {                                                       // o pneu (preto, com os sulcos) e o aro vermelho
      G.disco(16, 16, 14, '#1c1c1f'); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; G.lin(16 + Math.cos(a) * 11, 16 + Math.sin(a) * 11, 16 + Math.cos(a) * 14, 16 + Math.sin(a) * 14, '#3a3a40'); }
      G.disco(16, 16, 8, '#d11f26'); G.disco(16, 16, 3.5, '#9aa0a6'); G.contorno('#000000', false);
    },
    esportreva(G) {                                                   // a noite (a treva) com a lua e o risco verde de esporte
      G.disco(16, 16, 14, '#1f2a44'); G.disco(20, 11, 5, '#f4f0d0'); G.disco(22, 9, 4.5, '#1f2a44');
      G.lin(5, 24, 27, 18, '#7ad04a'); G.lin(5, 25, 27, 19, '#7ad04a'); G.lin(6, 26, 26, 21, '#4fae2a');
      for (const [x, y] of [[8, 8], [12, 5], [9, 14]]) G.px(x, y, '#f4f4f0'); G.contorno('#0a0f1c', true);
    },
    agricultura(G) {                                                  // o broto saindo da terra e o milho
      G.ret(3, 24, 26, 5, '#7a4a2a'); G.lin(16, 24, 16, 9, '#3f8a2a'); G.lin(15, 24, 15, 10, '#3f8a2a');
      G.elip(10, 13, 5, 2.5, '#5fb83a'); G.elip(22, 11, 5, 2.5, '#5fb83a'); G.elip(24, 19, 2.6, 5, '#f2d860', (x, y, u, v) => ((x + y) % 2 ? '#e8c040' : '#f2d860'));
      G.contorno('#1f4a14', true);
    },
    cnnada(G) {                                                       // o quadrado vermelho e o "nada" (o círculo vazio)
      G.ret(3, 3, 26, 26, '#cc1414'); G.arco(16, 16, 6, 9, -Math.PI, Math.PI, '#f4f4f0'); G.lin(9, 23, 23, 9, '#f4f4f0');
      G.contorno('#5a0000', false);
    },
    velhapanela(G) {                                                  // a panela com o vapor e o cabo
      G.ret(6, 15, 20, 11, '#9aa0a6'); G.ret(5, 13, 22, 3, '#c9ced4'); G.ret(26, 17, 5, 3, '#2a2a30'); G.ret(1, 17, 5, 3, '#2a2a30');
      G.ret(6, 22, 20, 2, '#f07a1a');
      for (const x of [11, 16, 21]) { G.px(x, 10, '#dcdcd6'); G.px(x + 1, 8, '#dcdcd6'); G.px(x, 6, '#dcdcd6'); G.px(x + 1, 4, '#dcdcd6'); }
      G.contorno('#3a3a40', true);
    },
  };
  const _cacheLogo = {};
  // o ícone (canvas 32·esc) e o crachá (ícone + nome na fonte de pixels), cada um no cache
  function iconeEmi(id, esc) {
    esc = esc || 4; const k = id + '|i|' + esc; if (_cacheLogo[k]) return _cacheLogo[k];
    const c = document.createElement('canvas'); c.width = c.height = 32 * esc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const G = grade(); if (G) { DESENHO[id](G); G.desenhar(g, 0, 0, esc); } else { g.fillStyle = EMI(id).cor; g.fillRect(0, 0, c.width, c.height); }
    if (id === 'gravacao' && M_() && M_()._texto) M_()._texto(g, 5 * esc, 23 * esc, [{ t: 'REC', c: '#f4f4f0' }], { esc });
    return (_cacheLogo[k] = c);
  }
  function crachaEmi(id, esc) {                                       // 128 x 40 (·esc): o ícone à esquerda e o nome (pixel) à direita
    esc = esc || 2; const k = id + '|c|' + esc; if (_cacheLogo[k]) return _cacheLogo[k];
    const E = EMI(id), w = 128, h = 40, c = document.createElement('canvas'); c.width = w * esc; c.height = h * esc; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = E.cor2 === '#f2f2ee' || E.cor2 === '#f4f4f0' ? '#16181c' : E.cor2; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = E.cor; g.fillRect(0, (h - 3) * esc, c.width, 3 * esc);
    g.drawImage(iconeEmi(id, esc), 4 * esc, 4 * esc);
    const Mc = M_(); if (Mc && Mc._texto && Mc._largura) {
      const palavras = E.txt.split(' '), linhas = palavras.length > 1 && Mc._largura(E.txt) > 84 ? palavras : [E.txt];
      linhas.forEach((t, i) => { const lw = Mc._largura(t), ex = Math.max(1, Math.min(2, Math.floor(86 / Math.max(1, lw)))); Mc._texto(g, (40 + (86 - lw * ex) / 2) * esc, ((linhas.length > 1 ? 7 + i * 13 : 14)) * esc, [{ t, c: '#f4f4f0' }], { esc: esc * ex / 1, sombra: '#000' }); });
    }
    return (_cacheLogo[k] = c);
  }

  // ------------------------------------------------------------------ OS 10 REPÓRTERES (um por emissora; aparências fixas)
  //   estilo: séria · sensacionalista · estatistico · piadista · fofoqueira (só elas perguntam da vida pessoal)
  const REPORTERES = [
    { id: 'renata', nome: 'Renata Valente', fem: true, emi: 'esferico', estilo: 'seria', voz: 0, sem: 51017, cabelo: '#3a2a1c', estiloCab: 12 },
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
    primeira: X('Sim, você aí.', 'Yes, you there.', 'Sí, usted.', 'Sì, prego.', 'Oui, vous, là.'),
    apresenta: X('E hoje no programa: {0}! Seja bem-vindo.|E hoje no programa: {0}! Seja bem-vinda.', 'And today on the show: {0}! Welcome.', 'Y hoy en el programa: ¡{0}! Bienvenido.|Y hoy en el programa: ¡{0}! Bienvenida.', 'E oggi in studio: {0}! Benvenuto.|E oggi in studio: {0}! Benvenuta.', 'Et aujourd’hui sur le plateau : {0} ! Bienvenue.'),
    proxima: X('Próxima pergunta. Sim, você aí.', 'Next question. Yes, you there.', 'Siguiente pregunta. Sí, usted.', 'Prossima domanda. Sì, lei.', 'Question suivante. Oui, vous, là.'),
    assessora: X('Assessora do clube', 'Club press officer', 'Jefa de prensa del club', 'Addetta stampa del club', 'Attachée de presse du club'),
    abre: X('Pessoal, vamos começar. Uma pergunta por veículo, por favor.', 'Okay, everyone, let’s begin. One question per outlet, please.', 'Bueno, empezamos. Una pregunta por medio, por favor.', 'Bene, cominciamo. Una domanda per testata, per favore.', 'Bien, on commence. Une question par média, s’il vous plaît.'),
    fecha: X('Obrigada a todos. A coletiva está encerrada.', 'Thank you all. The press conference is over.', 'Gracias a todos. La conferencia terminó.', 'Grazie a tutti. La conferenza è conclusa.', 'Merci à tous. La conférence est terminée.'),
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
  ];
  const SIT_DE = (id) => SIT.find((s) => s.id === id);
  const TIPO_GOL = {
    bicicleta: X('De bicicleta', 'A bicycle kick', 'De chilena', 'In rovesciata', 'Un retourné acrobatique'),
    voleio: X('De voleio', 'A volley', 'De volea', 'Al volo', 'Une reprise de volée'),
    longe: X('De longe', 'From distance', 'De larga distancia', 'Da lontano', 'De loin'),
    cavadinha: X('De cavadinha', 'A chip', 'De vaselina', 'Con un pallonetto', 'Une pichenette'),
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
    { id: 'chegadaRica', nome: 'Entrada de estádio da Série A', serie: ['A'], gatilho: 'antes', reps: 3, emissoras: null, peso: 1, pronto: false, equivalente: 'chegada',
      lugar: 'tapete, backdrop iluminado com os logos das emissoras, cordão de isolamento, vários repórteres e flashes', cams: ['tapete', 'repórter', 'jogador'],
      figurino: { jogador: 'agasalho de viagem do clube', reporter: 'terno/tailleur com o crachá' }, monta: 'chegadaRica' },
    { id: 'zonaLuxo', nome: 'Zona mista de luxo', serie: ['A'], gatilho: 'depois', reps: 3, emissoras: null, peso: 1, pronto: false, equivalente: 'zonaMista',
      lugar: 'painel grande de LED, piso de borracha, 2 a 3 repórteres disputando a vez', cams: ['aberta', 'repórter', 'jogador'],
      figurino: { jogador: 'agasalho do clube', reporter: 'camisa da emissora' }, monta: 'zonaLuxo' },
    { id: 'estudio', nome: 'Estúdio de TV (mesa-redonda de domingo)', serie: ['A'], gatilho: 'convite', reps: 3, emissoras: ['esferico', 'esportreva', 'espneu'], peso: 1, pronto: false, equivalente: 'zonaMista',
      lugar: 'bancada, telões, apresentador e comentaristas', cams: ['estúdio', 'apresentador', 'jogador'], figurino: { jogador: 'social', reporter: 'terno' }, monta: 'estudio' },
    { id: 'auditorio', nome: 'Programa de auditório / talk show', serie: ['A'], gatilho: 'convite', reps: 1, emissoras: ['sobate', 'redepeixe', 'gravacao'], peso: 1, pronto: false, equivalente: 'zonaMista',
      lugar: 'sofá, plateia, banda; o apresentador puxa brincadeira', cams: ['palco', 'sofá', 'plateia'], figurino: { jogador: 'social', reporter: 'figurino de palco' }, monta: 'auditorio' },
    { id: 'aeroporto', nome: 'Aeroporto (jogo fora do país)', serie: ['A'], gatilho: 'exterior', reps: 2, emissoras: null, peso: 1, pronto: false, equivalente: 'chegada',
      lugar: 'saguão de desembarque, esteira de malas, torcedores com faixa, repórteres esperando no portão', cams: ['portão', 'repórter', 'jogador'],
      figurino: { jogador: 'agasalho de viagem do clube', reporter: 'casaco' }, monta: 'aeroporto' },
    { id: 'coletivaGrande', nome: 'Coletiva de clube grande', serie: ['A'], gatilho: 'coletiva', reps: 5, emissoras: null, peso: 1, pronto: false, equivalente: 'coletiva',
      lugar: 'auditório de imprensa com palco, telão, duas fileiras de câmeras', cams: ['a sala', 'quem pergunta', 'o jogador'], figurino: { jogador: 'agasalho do clube', reporter: 'crachá' }, monta: 'coletivaGrande' },
  ];
  const CEN = (id) => CENARIOS.find((c) => c.id === id) || null;
  // o cenário de um momento (série + gatilho); se não estiver pronto, o equivalente (ex.: a Série A usa os da B por enquanto)
  function resolverCenario(ctx) {
    if (ctx.forcarCenario && CEN(ctx.forcarCenario)) return { cfg: CEN(ctx.forcarCenario), pedido: ctx.forcarCenario };
    const L = CENARIOS.filter((c) => c.serie.includes(ctx.serie || 'B') && c.gatilho === ctx.quando);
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
    if (ctx.polemica && ctx.quando !== 'coletiva') add('polemica', { 6: { pol: ctx.polemica } });
    if (ctx.quando === 'antes') {
      if (ctx.final) add('final');
      if (ctx.decisao) add('decisao');
      if (ctx.classico) add('classico');
      if (ctx.zona) add('zona');
      if (ctx.lider) add('lider'); else if (ctx.g4) add('g4');
      if (ctx.seqV >= 3) add('seqBoa', { 3: ctx.seqV });
      if (ctx.semVencer >= 4 || ctx.seqD >= 3) add('maFase', { 3: Math.max(ctx.semVencer | 0, ctx.seqD | 0) });
      if (ctx.voltaExpulsao) add('voltaExpulsao');
      if (ctx.estreia) add('estreia');
      if (ctx.jogosSemGol >= 3) add('seca', { 3: ctx.jogosSemGol });
      if (ctx.banco >= 2) add('reserva', { 3: ctx.banco });
      if (ctx.forca === 'forte') add('advForte'); else if (ctx.forca === 'fraco') add('advFraco');
      add('normalAntes');
    } else if (ctx.quando === 'depois') {
      if (ctx.decisao && !r.venceu && !r.empate) add('derrota');            // eliminado (ou perdeu a decisão): é disso que se fala primeiro
      if (r.expulso) add('expulsao');
      if ((r.gols | 0) >= 3) add('hattrick');
      const bonito = (r.golTipos || []).find((g) => TIPO_GOL[g] && g !== 'cabeca' && g !== 'falta') || (r.golTipos || []).find((g) => TIPO_GOL[g]);
      if (bonito && (r.gols | 0) < 3) add('golBonito', { 3: { k: TIPO_GOL[bonito] } });
      if (!r.venceu && !r.empate && ctx.zona) add('derrotaZona');
      if (ctx.classico && r.venceu) add('vitoriaClassico'); else if (ctx.classico && !r.empate) add('derrotaClassico');
      if (!(r.gols > 0) && (r.chutes | 0) >= 3) add('golsPerdidos', { 3: r.chutes | 0 });
      if (r.nota >= 8) add('notaOtima'); else if (r.nota < 6) add('notaRuim');
      add(r.venceu ? 'vitoria' : r.empate ? 'empate' : 'derrota');
    } else if (ctx.quando === 'coletiva') {
      const t = ctx.temp || {};
      for (const tit of t.titulos || []) add('colTitulo', { 4: tit });
      if (t.subiu) add('colAcesso');
      if (t.caiu) add('colRebaixamento');
      if ((t.g | 0) >= 5 || (t.notaMedia || 0) >= 7) add('colBoa', { 3: t.g | 0 }); else if ((t.j | 0) >= 5) add('colRuim');
      if ((t.popGanho || 0) >= 5) add('colTorcida');
      if (t.pos) add('colPosicao', { 3: t.pos });
      if (ctx.polemica) add('polemica', { 6: { pol: ctx.polemica } });
    }
    return L;
  }
  // as perguntas de uma entrevista: a 1ª da lista, às vezes uma 2ª; a fofoqueira pode trocar a 2ª pela pessoal
  function escolherPerguntas(ctx, rep) {
    const L = situacoes(ctx); if (ctx.forcarSit) { const f = ctx.forcarSit.map((id) => L.find((x) => x.id === id) || { id, v: id === 'namoro' && ctx.parceiro ? { 5: ctx.parceiro.nome } : {} }); return f.slice(0, 2); }
    const out = L.slice(0, 1);
    const resto = L.slice(1).filter((x) => x.id !== 'normalAntes' || out[0].id === 'polemica');
    if (resto.length && Math.random() < 0.5) out.push(resto[0]);
    if (rep.estilo === 'fofoqueira' && Math.random() < 0.4) { const p = ctx.parceiro ? { id: 'namoro', v: { 5: ctx.parceiro.nome } } : { id: 'cidade', v: {} }; if (out.length > 1) out[1] = p; else out.push(p); }
    return out;
  }

  // ------------------------------------------------------------------ OS BONECOS (repórter, cinegrafista, público)
  const mat = (cor) => new THREE.MeshLambertMaterial({ color: cor });
  const texDe = (cv) => { if (cv && cv.isTexture) return cv; const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; };
  const matLogo = (id) => new THREE.MeshLambertMaterial({ map: texDe(iconeEmi(id, 4)) });
  function pessoa(api, sem, fem, cores, roupa, ap0) {
    const ap = ap0 || api.gerarAparencia(sem, fem ? 'F' : 'M');
    const A = api.criarNPCFixo(ap, fem, roupa == null ? 4 : roupa, cores);
    A.ph = (sem % 97) * 0.37; A.y = 0; return A;
  }
  // o logo no peito (um quadradinho na frente do tronco)
  function logoNoPeito(A, id, tam) {
    const m = A.m; if (!m) return;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(tam || 0.2, tam || 0.2), matLogo(id));
    p.rotation.y = Math.PI / 2; p.position.set(0.168, 1.2, 0.0);   // (a frente do tronco fica em x = 0,16)
    (m.raiz).add(p); A.logo = p;
  }
  // o microfone: o cabo preto, o cubo com o logo nos 4 lados e a espuma; preso no antebraço direito (vai junto com a mão)
  function microfone(id) {
    const g = new THREE.Group();
    const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.2, 0.034), mat(0x1c1c1f)); cabo.position.y = -0.05; g.add(cabo);
    const mats = [matLogo(id), matLogo(id), mat(new THREE.Color(EMI(id).cor)), mat(new THREE.Color(EMI(id).cor)), matLogo(id), matLogo(id)];
    const cubo = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.085), mats); cubo.position.y = -0.17; g.add(cubo);
    const esp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.06), mat(0x3a3a40)); esp.position.y = -0.245; g.add(esp);
    return g;
  }
  function darMicrofone(A, id) {
    const b = A.m && A.m.bracoD; if (!b) return;
    const mic = microfone(id); mic.position.set(0.02, -0.36, 0); (b.cotovelo || b).add(mic); A.mic = mic;
  }
  // a câmera de ombro (com o logo dos dois lados e a lente na frente)
  function cameraOmbro(A, id) {
    const m = A.m; if (!m) return;
    const g = new THREE.Group(), z = (m.bracoD && m.bracoD.position.z) || 0.2;
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.15), mat(0x2a2a30)); g.add(corpo);
    const lente = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), mat(0x111114)); lente.position.x = 0.26; g.add(lente);
    const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.08, 0.08), mat(0x3a64b8)); vidro.position.x = 0.325; g.add(vidro);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), matLogo(id)); p.position.set(-0.02, 0.01, s * 0.077); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
    const luz = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.05), new THREE.MeshBasicMaterial({ color: 0xff3030 })); luz.position.set(0.12, 0.12, 0); g.add(luz);
    g.position.set(0.12, 1.58, z * 0.95); m.raiz.add(g); A.cam = g;
  }
  // as poses (poseFn: depois da pose base do cidade.js)
  function poseMic(A, m) {                                             // o braço direito estendido com o microfone na altura do rosto do outro
    m.bracoD.rotation.set(0.1, 0, 1.15 + Math.sin(agora() * 1.3 + A.ph) * 0.03); cot(m.bracoD, 0.1, 0.95);
    m.bracoE.rotation.set(0, 0, 0.12); cot(m.bracoE, 0, 0.25);
  }
  function poseMicFala(A, m) {                                          // falando para a câmera: o microfone perto da própria boca
    m.bracoD.rotation.set(0.25, 0, 0.55); cot(m.bracoD, 0.15, 2.1);
    m.bracoE.rotation.set(0, 0, 0.1); cot(m.bracoE, 0, 0.2);
  }
  function poseCinegrafista(A, m) {                                     // a mão direita segura a câmera no ombro, a esquerda no foco
    m.bracoD.rotation.set(0.15, 0, 2.15); cot(m.bracoD, 0.2, 1.6);
    m.bracoE.rotation.set(-0.35, 0, 1.45); cot(m.bracoE, -0.3, 0.9);
  }
  function poseMaoLevantada(A, m) { m.bracoD.rotation.set(0.3, 0, 3.05); cot(m.bracoD, 0, 0.1); m.bracoE.rotation.set(-0.2, 0, 0.5); cot(m.bracoE, -0.3, 1.2); }
  function poseBloco(A, m) { m.bracoD.rotation.set(0.2, 0, 0.85); cot(m.bracoD, 0.4, 1.4); m.bracoE.rotation.set(-0.2, 0, 0.85); cot(m.bracoE, -0.4, 1.4); }   // anotando no bloquinho (sentado)
  function poseBracos(A, m) { m.bracoE.rotation.set(-0.32, 0, 0.62); m.bracoD.rotation.set(0.32, 0, 0.62); cot(m.bracoE, -1.05, 1.5); cot(m.bracoD, 1.05, 1.5); }
  function poseMesa(A, m) { m.bracoE.rotation.set(-0.15, 0, 1.05); m.bracoD.rotation.set(0.15, 0, 1.05); cot(m.bracoE, -0.2, 0.75); cot(m.bracoD, 0.2, 0.75); }   // os antebraços na mesa
  function criarReporter(api, rep, cores) {
    const E = EMI(rep.emi), ap = api.gerarAparencia(rep.sem, rep.fem ? 'F' : 'M');
    if (rep.cabelo) { ap.cabelo = rep.cabelo; ap.corBarba = rep.cabelo; }
    if (rep.fem && rep.estiloCab != null) ap.estilo = rep.estiloCab;
    if (rep.fem) ap.barba = 0;
    const A = pessoa(api, rep.sem, rep.fem, cores || [E.cor, '#2a2c32', E.cor2 === '#f2f2ee' || E.cor2 === '#f4f4f0' ? '#f2f2ee' : E.cor2, '#2a2c32'], 0, ap);
    logoNoPeito(A, rep.emi); A.rep = rep;
    return A;
  }
  function criarCinegrafista(api, rep, sem) {
    const E = EMI(rep.emi), A = pessoa(api, sem, false, ['#2a2c32', '#23262d', E.cor, '#2a2c32'], 1);
    cameraOmbro(A, rep.emi); A.poseFn = poseCinegrafista; return A;
  }

  // ------------------------------------------------------------------ OS LUGARES
  const placa = (grupo, w, h, cv, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: texDe(cv), transparent: true, alphaTest: 0.1 })); p.position.set(x, y, z); if (ry) p.rotation.y = ry; grupo.add(p); return p; };
  function cvTexto(api, s, w, h, fundo, cor, px) {
    return api.texCanvas(w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.font = 'bold ' + (px || Math.round(h * 0.56)) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 2, w - 8); });
  }
  // o painel de patrocinadores: a grade com o escudo do clube e as Marcas (e os logos das emissoras, se pedir)
  function cvBackdrop(c, colunas, linhas, comEmissoras) {
    const cw = 256, ch = 112, W = cw * colunas, H = ch * linhas, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, W, H);
    const Mc = M_(), marcas = Mc && Mc.ids ? Mc.ids() : [], emis = EMISSORAS.map((e) => e.id);
    let k = 0;
    for (let j = 0; j < linhas; j++) for (let i = 0; i < colunas; i++, k++) {
      const x = i * cw, y = j * ch;
      if ((i + j) % 3 === 0) { try { if (typeof desenharEmblema === 'function') desenharEmblema(g, x + cw / 2 - 44, y + 8, 88, 96, c.clube.emb); else throw 0; } catch (e) { g.fillStyle = (c.clube.uni || {}).camisa || '#c8352b'; g.fillRect(x + cw / 2 - 40, y + 12, 80, 88); } }
      else if (comEmissoras && (i + j) % 3 === 2) g.drawImage(crachaEmi(emis[k % emis.length], 1), x + (cw - 128 * 1.6) / 2, y + (ch - 40 * 1.6) / 2, 128 * 1.6, 40 * 1.6);
      else if (marcas.length) { try { const ic = Mc.icone(marcas[k % marcas.length], 3); g.drawImage(ic, x + cw / 2 - 48, y + 8, 96, 96); } catch (e) { /* nada */ } }
    }
    return cv;
  }
  const LUZ_DIA = { ceu: '#ffffff', chao: '#55604a', hi: 0.76, sol: '#fff4e0', si: 0.78, sp: [18, 60, 28] };
  const LUZ_NOITE = { ceu: '#5a6a9a', chao: '#22252c', hi: 0.62, sol: '#ffe6bc', si: 0.62, sp: [6, 30, 26] };
  const LUZ_DENTRO = { ceu: '#fff8ec', chao: '#4a4a52', hi: 0.86, sol: '#fff4e0', si: 0.55, sp: [4, 20, 10] };
  const MONTA = {
    // ---- a entrada das delegações (antes do jogo): o corredor do ônibus até o portão, o gradil com a torcida atrás
    chegada(api, c, noite) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
      G.box(80, 0.1, 40, '#3c3f45', 0, -0.1, 2); G.box(80, 0.02, 0.14, '#e8c547', 0, 0.001, 5.4);
      G.box(26, 0.03, 2.0, c1, -2, 0.002, 0.6); G.box(26, 0.035, 0.1, c2, -2, 0.002, -0.42); G.box(26, 0.035, 0.1, c2, -2, 0.002, 1.62);
      G.box(80, 0.02, 7, '#8d8a83', 0, 0, -5.2);
      const fz = -8.2;
      G.box(60, 9, 0.6, '#9c9890', 0, 0, fz - 0.3); G.box(60, 0.8, 0.06, c1, 0, 4.0, fz + 0.02); G.box(60, 0.12, 0.06, c2, 0, 4.85, fz + 0.02);
      for (let x = -27; x <= 27; x += 6) if (Math.abs(x - 10) > 3) G.box(0.8, 9, 0.5, '#8a867f', x, 0, fz + 0.2);
      G.box(3.4, 3.2, 0.08, '#08090b', 10, 0, fz + 0.04);
      const ferro = '#c3c8cf', zg = -2.2;
      G.box(22, 0.06, 0.06, ferro, -2, 1.02, zg); G.box(22, 0.05, 0.05, ferro, -2, 0.25, zg);
      for (let x = -13; x <= 9; x += 0.22) G.box(0.035, 1.0, 0.035, ferro, x, 0.04, zg);
      for (const x of [-12, -2, 8]) { G.box(0.16, 6.2, 0.16, '#5c6066', x, 0, 4.8); G.box(1.1, 0.12, 0.3, '#5c6066', x - 0.45, 6.1, 4.8); }
      grupo.add(G.malha(api.MAT));
      if (noite) { const pl = new THREE.PointLight(0xfff0d8, 0.9, 14, 1.6); pl.position.set(0, 4, 1.5); grupo.add(pl); }
      placa(grupo, 3.6, 0.45, cvTexto(api, api.T(TX.delegacao), 512, 64, '#16181c', '#f2f2ee', 30), 10, 3.75, fz + 0.06);
      const emb = api.texCanvas(128, 128, (g) => { try { desenharEmblema(g, 8, 4, 112, 120, c.clube.emb); } catch (e) { g.fillStyle = c1; g.fillRect(16, 8, 96, 112); } }, true);
      placa(grupo, 3.2, 3.2, emb, -3, 6.6, fz + 0.06);
      let bus = null; try { bus = c.onibus && c.onibus(); if (bus) { bus.position.set(-15.5, 0, 2.4); grupo.add(bus); } } catch (e) { /* sem ônibus */ }
      return { grupo, bus, fundo: noite ? '#0b1322' : '#8ec5ea', luz: noite ? LUZ_NOITE : LUZ_DIA, P: { jIni: [-12.5, 2.6], jPara: [-0.7, 0.6], rep: [0.02, -0.12], cin: [1.9, -1.05], porta: [10, -7.6], publico: { z: [-2.75, -3.6], x: [-12, 8] } } };
    },
    // ---- a zona mista (depois do jogo): o corredor coberto, o painel atrás do jogador, o cordão da imprensa
    zonaMista(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {};
      G.box(22, 0.06, 12, '#2a2c30', 0, -0.06, 0); G.box(22, 0.012, 2.2, '#3a3c42', 0, 0, -2.2);
      G.box(22, 4, 0.3, '#d8d4cc', 0, 0, -3.6); G.box(0.3, 4, 12, '#cfcac0', -11, 0, 0); G.box(0.3, 4, 12, '#cfcac0', 11, 0, 0);
      G.box(22, 0.2, 12, '#e8e4dc', 0, 4, 0);
      for (const x of [-6, -2, 2, 6]) G.box(1.6, 0.06, 0.4, '#f4f0e0', x, 3.92, -0.5);
      for (let x = -5; x <= 5; x += 2.5) { G.box(0.07, 1.0, 0.07, '#c9a227', x, 0, -0.85); G.box(0.3, 0.04, 0.3, '#2a2c30', x, 0, -0.85); }
      G.box(10.2, 0.05, 0.03, u.camisa || '#c8352b', 0, 0.92, -0.85);
      G.box(1.6, 2.6, 0.08, '#1c1c1f', -9.4, 0, -3.42); G.box(1.4, 0.3, 0.04, '#2bb673', -9.4, 2.7, -3.38);
      grupo.add(G.malha(api.MAT));
      const L1 = new THREE.PointLight(0xfff4e0, 0.7, 12, 1.4); L1.position.set(0, 3.4, 0.5); grupo.add(L1);
      placa(grupo, 9.6, 2.8, cvBackdrop(c, 7, 2, false), 0, 1.85, -3.43);
      placa(grupo, 1.4, 0.3, cvTexto(api, api.T(TX.zonaMista), 256, 48, '#1c1c1f', '#f2f2ee', 26), -9.4, 2.85, -3.36);
      return { grupo, fundo: '#16181c', luz: LUZ_DENTRO, P: { jIni: [-8.6, -2.1], jPara: [-0.35, -1.55], rep: [0.05, -0.5], cin: [1.6, 0.55], sai: [8.5, -2.1], passa: { z: -2.75, x: [-10, 10] } } };
    },
    // ---- a sala de imprensa do clube (a coletiva)
    coletiva(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b';
      G.box(14, 0.06, 13, '#5a4632', 0, -0.06, 0); G.box(14, 3.8, 0.3, '#e4e0d6', 0, 0, -5.2); G.box(0.3, 3.8, 13, '#dcd8ce', -7, 0, 0); G.box(0.3, 3.8, 13, '#dcd8ce', 7, 0, 0);
      G.box(14, 0.2, 13, '#efece4', 0, 3.8, 0);
      G.box(5.4, 0.25, 1.6, '#3a3a40', 0, 0, -3.6);                                       // o tablado
      G.box(4.6, 0.05, 0.95, c1, 0, 0.98, -3.15); G.box(4.6, 0.72, 0.04, c1, 0, 0.26, -2.68); G.box(4.62, 0.02, 0.97, '#f4f4f0', 0, 1.03, -3.15);   // a mesa com a toalha
      for (const x of [-0.8, 0.8]) { G.box(0.5, 0.06, 0.5, '#2a2a30', x, 0.73, -3.75); G.box(0.5, 0.6, 0.06, '#2a2a30', x, 0.79, -4.0); }   // as cadeiras da mesa
      for (let r = 0; r < 3; r++) for (const x of [-2.6, -0.9, 0.9, 2.6]) { const z = 0.2 + r * 1.35; G.box(0.48, 0.05, 0.48, '#3a5a8c', x, 0.45, z); G.box(0.48, 0.5, 0.05, '#3a5a8c', x, 0.5, z + 0.24); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) G.box(0.04, 0.45, 0.04, '#2a2a30', x + a, 0, z + b); }
      for (const x of [-2.2, 2.2]) { for (const a of [-0.25, 0, 0.25]) G.box(0.03, 1.3, 0.03, '#2a2a30', x + a, 0, 4.9 + (a === 0 ? 0.25 : -0.1)); }   // os tripés
      grupo.add(G.malha(api.MAT));
      const L1 = new THREE.PointLight(0xfff4e0, 0.8, 12, 1.3); L1.position.set(0, 3.3, -2); grupo.add(L1);
      placa(grupo, 7.2, 2.6, cvBackdrop(c, 6, 2, true), 0, 2.05, -5.03);
      placa(grupo, 2.2, 0.32, cvTexto(api, api.T(TX.salaImprensa), 384, 56, '#1c1c1f', '#f2f2ee', 28), 0, 3.55, -5.02);
      // os microfones das emissoras na mesa, cada um com o seu cubo
      const mics = [];
      EMISSORAS.slice(0, 6).forEach((e, i) => { const m = microfone(e.id); m.rotation.z = Math.PI; m.position.set(-1.6 + i * 0.64 + (i > 2 ? 0.2 : 0), 1.26, -2.85); m.rotation.x = -0.35; grupo.add(m); mics.push(m); });
      return { grupo, fundo: '#16181c', luz: LUZ_DENTRO, P: { jog: [-0.8, -3.75], tec: [0.8, -3.75], assessora: [3.1, -3.4], filas: { z0: 0.2, dz: 1.35, x: [-2.6, -0.9, 0.9, 2.6] }, cin: [[-2.2, 4.9], [2.2, 4.9]] } };
    },
    // ---- a Série A (esboços simples; pronto: false)
    chegadaRica(api, c, noite) {
      const R = MONTA.chegada(api, c, noite), G = new api.Geo();
      G.box(26.2, 0.04, 2.3, '#8a1020', -2, 0.03, 0.6); for (let x = -8; x <= 4; x += 2) { G.box(0.07, 1.0, 0.07, '#d8b84a', x, 0, -0.4); G.box(0.07, 1.0, 0.07, '#d8b84a', x, 0, 1.6); }
      for (const z of [-0.4, 1.6]) G.box(12, 0.05, 0.05, '#8a1020', -2, 0.88, z);   // as cordas de veludo
      R.grupo.add(G.malha(api.MAT)); placa(R.grupo, 6, 2.4, cvBackdrop(c, 5, 2, true), -2, 1.5, -1.6); return R;
    },
    zonaLuxo(api, c) { const R = MONTA.zonaMista(api, c), G = new api.Geo(); G.box(9.8, 2.9, 0.06, '#0a0c10', 0, 0.4, -3.46);
      G.box(21.6, 0.015, 11.6, '#3a2418', 0, 0.001, 0); G.box(21.6, 0.08, 0.08, '#d8b84a', 0, 3.6, -3.4); for (const x of [-10.7, 10.7]) G.box(0.06, 4, 11.6, '#4a3020', x, 0, 0);   /* carpete, frisos dourados, madeira */ R.grupo.add(G.malha(api.MAT)); placa(R.grupo, 9.4, 2.7, cvBackdrop(c, 7, 2, true), 0, 1.85, -3.42); return R; },
    estudio(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group();
      G.box(16, 0.06, 12, '#1c2a44', 0, -0.06, 0); G.box(16, 4, 0.3, '#16203a', 0, 0, -4); G.box(5, 0.9, 1.2, '#2a72d6', 0, 0, -1.5); G.box(5.2, 0.06, 1.4, '#e8e4dc', 0, 0.9, -1.5);
      for (const x of [-4.5, 4.5]) G.box(3, 2, 0.1, '#0a0c10', x, 1.2, -3.8);
      grupo.add(G.malha(api.MAT)); placa(grupo, 2.8, 1.8, crachaEmi('esferico', 3), -4.5, 2.2, -3.74); placa(grupo, 2.8, 1.8, crachaEmi('esportreva', 3), 4.5, 2.2, -3.74); placa(grupo, 2.4, 0.75, crachaEmi(c.repEmi || 'espneu', 3), 0, 2.9, -3.8);
      return { grupo, fundo: '#0a0c14', luz: LUZ_DENTRO, P: { jIni: [-3, -0.6], jPara: [-0.8, -0.6], rep: [0.8, -0.6], cin: [0, 3] } };
    },
    auditorio(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group();
      G.box(18, 0.06, 14, '#3a1c4a', 0, -0.06, 0); G.box(10, 0.4, 4, '#5a2a7a', 0, 0, -3); G.box(2.4, 0.45, 0.8, '#e8742a', -1, 0.4, -3.4); G.box(2.4, 0.6, 0.2, '#e8742a', -1, 0.6, -3.8);
      const PELE = ['#f1c9a5', '#d9a57a', '#a8714a', '#6b4128'], ROUPA = ['#e84a5f', '#2a9df4', '#f2c230', '#3bb273', '#f2f2ee', '#9b59b6'];
      for (const lado of [-1, 1]) for (let r = 0; r < 3; r++) for (let z = -0.6; z <= 2.2; z += 0.7) { const x = lado * (4.4 + r * 0.9), k = Math.round((z + 0.6) / 0.7) + r * 5 + (lado > 0 ? 17 : 0), y = r * 0.3; G.box(0.5, 0.45 + y, 0.5, '#7a2a3a', x, 0, z); G.box(0.3, 0.5, 0.42, ROUPA[k % 6], x, y + 0.45, z); G.box(0.3, 0.3, 0.3, PELE[(k * 7) % 4], x, y + 0.95, z); }   // a plateia nos dois lados do palco
      grupo.add(G.malha(api.MAT)); placa(grupo, 4, 1.2, crachaEmi(c.repEmi || 'sobate', 3), 0, 3, -4.9);
      return { grupo, fundo: '#12081a', luz: LUZ_DENTRO, P: { jIni: [-5, -3], jPara: [-1.4, -3.2], rep: [0.8, -3.2], cin: [0, 4] } };
    },
    aeroporto(api, c) {
      const G = new api.Geo(), grupo = new THREE.Group();
      G.box(30, 0.06, 16, '#9ba4ae', 0, -0.06, 0); G.box(30, 6, 0.3, '#7d8894', 0, 0, -6); G.box(18, 2.2, 0.05, '#8ec5ea', -4, 1.6, -5.82); for (let x = -13; x <= 5; x += 3) G.box(0.12, 2.2, 0.1, '#5a6470', x, 1.6, -5.8);   // a janela da pista
      for (const [x, z, cor] of [[-2.5, -2.2, '#1c1c1f'], [-2.0, -2.4, '#c8352b'], [3.6, -2.8, '#2a72d6'], [-7, -1.8, '#3a3f45']]) { G.box(0.45, 0.6, 0.28, cor, x, 0, z); G.box(0.05, 0.4, 0.05, '#2a2a2a', x, 0.6, z); }   // malas G.box(6, 0.8, 1.2, '#3a3f45', -6, 0, -3.5); G.box(4, 2.8, 0.2, '#1c1c1f', 6, 0, -5.8);
      for (let x = -10; x <= 10; x += 2.5) { G.box(0.07, 1.0, 0.07, '#9aa0a6', x, 0, -1); }
      grupo.add(G.malha(api.MAT)); placa(grupo, 4, 0.5, cvTexto(api, 'DESEMBARQUE · ARRIVALS', 512, 64, '#f2c230', '#1c1c1f', 28), 6, 3.2, -5.65);
      return { grupo, fundo: '#a8c8e8', luz: LUZ_DIA, P: { jIni: [6, -4.5], jPara: [0.5, 0.2], rep: [1.6, 0.6], cin: [2.8, 1.4] } };
    },
    coletivaGrande(api, c) {                                            // (esboço) a sala do clube grande: o praticável das câmeras no fundo e os painéis de LED nas laterais
      const R = MONTA.coletiva(api, c), G = new api.Geo(), c1 = (c.clube.uni || {}).camisa || '#c8352b';
      G.box(12, 0.4, 1.4, '#2a2a30', 0, 0, 5.6);
      for (const x of [-6.8, 6.8]) { G.box(0.08, 1.6, 9, '#0a0c10', x, 1.2, 0); G.box(0.1, 0.12, 9, c1, x, 2.85, 0); }
      R.grupo.add(G.malha(api.MAT));
      for (const x of [-6.74, 6.74]) placa(R.grupo, 3.2, 1.4, crachaEmi(x < 0 ? 'esferico' : 'espneu', 3), x, 1.95, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2);
      return R;
    },
  };

  // ------------------------------------------------------------------ O MOTOR DA CENA
  function textos(api, c) {
    const T = api.T;
    // § separa a forma do repórter (masc§fem); | separa a do jogador (masc|fem)
    const fx = (k, v, rep) => {
      let s = T(k);
      if (s.indexOf('§') >= 0) { const q = s.split('§'); s = rep && rep.fem ? (q[1] || q[0]) : q[0]; }
      if (s.indexOf('|') >= 0) { const q = s.split('|'); s = c.fem ? (q[1] || q[0]) : q[0]; }
      const V = Object.assign({ 0: c.nome, 1: c.clube ? c.clube.nome : '', 2: c.adv ? c.adv.nome : '', 4: c.compNome || '', 7: c.tecnico ? c.tecnico.nome : '' }, v || {});
      return s.replace(/\{(\d)\}/g, (m, i) => { const x = V[i]; if (x == null) return m; if (typeof x === 'object' && x.k) return fx(x.k, {}, rep);
        if (typeof x === 'object' && x.pol) { const z = SIT_DE(x.pol.sit); return z && z.r[x.pol.i] ? fx(z.r[x.pol.i], x.pol.v || {}, rep).replace(/[.!…]+$/, '') : ''; } return String(x); });   // (a frase polêmica de antes, no idioma de agora)
    };
    return fx;
  }
  async function preparar(api, c, M) {
    const S = api.S(), J = S.jog, noite = c.h >= 18 || c.h < 6;
    const L = MONTA[M](api, c, noite);
    const R = { nome: 'imprensa_' + M, grupo: L.grupo, col: [], pisos: [], entrada: { x: 0, z: 2, yaw: 0 }, cam: { dist: 6, pitch: 0.4, yaw: 0 },
      fundo: L.fundo, lim: { x0: -40, x1: 40, z0: -20, z1: 20 }, semRelogio: true, semSaida: true, alvos: () => {}, luz: L.luz };
    api.entrarLugarExtra(R);
    const antes = { meus: S.meus.has(J.m), vis: J.m.raiz.visible, modo: S.modo, ctl: null };
    S.meus.add(J.m); J.m.raiz.visible = true; J.rota = null; J.sentado = false; J.gesto = null; J.poseFn = null;
    S.modo = 'cena'; try { api.aviso(''); } catch (e) { /* nada */ }
    try { const U = api.UI && api.UI(); if (U && U.ctl) { antes.ctl = U.ctl.hidden; U.ctl.hidden = true; } } catch (e) { /* nada */ }
    try { if (api.esconderHud) { api.esconderHud(true); antes.hud = true; } } catch (e) { /* nada */ }
    S.falantesExtra = S.falantesExtra || {};
    return { S, J, L, antes, atores: [], noite };
  }
  async function desmontar(api, X0) {
    const { S, J, antes } = X0;
    try { api.Dialogo.esconder(); } catch (e) { /* nada */ }
    for (const k of ['rep', 'tec', 'ass', 'rep2', 'rep3', 'rep4', 'rep5']) try { delete S.falantesExtra[k]; } catch (e) { /* nada */ }
    J.poseFn = null; J.gesto = null; J.sentado = false;
    try { if (X0.L.bus && X0.L.bus.userData && X0.L.bus.userData.descartar) X0.L.bus.userData.descartar(); } catch (e) { /* nada */ }
    S.camCena = null;
    await api.sairDoLugar(true);
    try { const U = api.UI && api.UI(); if (U && U.ctl && antes.ctl != null) U.ctl.hidden = antes.ctl; } catch (e) { /* nada */ }
    try { if (antes.hud && api.esconderHud) api.esconderHud(false); } catch (e) { /* nada */ }
    S.modo = antes.modo; if (!antes.meus) S.meus.delete(J.m); J.m.raiz.visible = antes.vis;
  }
  const camDe = (S) => (o) => { S.camCena = o; if (S.cam) S.cam.snap = true; };
  // o público atrás do gradil / os que passam na zona mista
  function publico(api, X0, c) {
    const P = X0.L.P, u = c.clube.uni || {}, cores = [u.camisa || '#c8352b', '#2a3f66', u.listra || '#f2f2ee', u.listra || '#f2f2ee'];
    if (P.publico) {
      let n = 0;
      for (const z of P.publico.z) for (let x = P.publico.x[0]; x <= P.publico.x[1]; x += 1.15) {
        if (n++ % 2 && z < -3) continue;
        const A = pessoa(api, 6100 + n * 17, n % 3 === 1, n % 4 === 3 ? ['#f2f2ee', '#23262d', cores[0], cores[0]] : cores, n % 5 === 4 ? 0 : 4);
        A.x = x + Math.sin(n * 5.1) * 0.15; A.z = z; A.yaw = A.yawAlvo = yawPara(0.1, 1); const k = n % 3;
        A.poseFn = k === 0 ? ((B, m) => { const f = agora() * 7 + B.ph; m.bracoD.rotation.set(-0.3 + Math.sin(f) * 0.3, 0, 2.7); cot(m.bracoD, 0, 0.3); })
          : k === 1 ? ((B, m) => { const f = agora() * 8 + B.ph, q = (Math.sin(f) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * q, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * q, 0, 1.2); cot(m.bracoE, -0.6, 0.6); cot(m.bracoD, 0.6, 0.6); })
            : ((B, m) => { m.bracoD.rotation.set(0.1, 0, 2.2); cot(m.bracoD, 0.35, 0.9); });
        X0.atores.push(A);
      }
    }
  }
  // ---- UMA ENTREVISTA (chegada, zona mista e os esboços da Série A): o jogador vem andando, o repórter chama, 1 ou 2 perguntas
  async function entrevista(api, c, cfg) {
    const [rep] = escolherReps(c, cfg, 1); c.repEmi = rep.emi;
    const fx = textos(api, c), M = cfg.monta, X0 = await preparar(api, c, M), { S, J, L } = X0, P = L.P, cam = camDe(S);
    const perguntas = escolherPerguntas(c, rep), out = { cenario: cfg.id, rep: rep.id, emi: rep.emi, respostas: [] };
    let vivo = true;
    try {
      publico(api, X0, c);
      const A = criarReporter(api, rep); A.x = P.rep[0]; A.z = P.rep[1]; A.yaw = A.yawAlvo = yawPara(P.jPara[0] - P.rep[0], P.jPara[1] - P.rep[1]); darMicrofone(A, rep.emi); A.poseFn = poseMicFala; X0.atores.push(A);
      const C = criarCinegrafista(api, rep, rep.sem + 7);
      { const ex = P.jPara[0] - P.rep[0], ez = P.jPara[1] - P.rep[1], en = Math.hypot(ex, ez) || 1, qx = -ez / en, qz = ex / en, sg = qz >= 0 ? 1 : -1;
        C.x = P.rep[0] - qx * sg * 1.1 - ex / en * 0.45; C.z = P.rep[1] - qz * sg * 1.1 - ez / en * 0.45; }   // ao lado do repórter, do lado oposto ao da câmera da cena C.yaw = C.yawAlvo = yawPara(P.jPara[0] - C.x, P.jPara[1] - C.z); X0.atores.push(C);
      S.falantesExtra.rep = { A, nome: rep.nome + ' · ' + EMI(rep.emi).nome, voz: rep.voz };
      if (X0.noite) { const lz = new THREE.PointLight(0xfff6e8, 1.1, 7, 1.4); lz.position.set(C.x, 2.0, C.z); L.grupo.add(lz); }   // a luz da câmera (de noite)
      // os companheiros passando ao fundo (zona mista)
      if (P.passa) {
        const u = c.clube.uni || {};
        for (let i = 0; i < 2; i++) { const B = pessoa(api, 6600 + i * 31, false, [u.camisa || '#c8352b', '#23262d', u.listra || '#f2f2ee', u.camisa || '#c8352b'], 1); B.x = P.passa.x[0] - i * 3; B.z = P.passa.z; B.vel = 1.1; B.tipo = 'cena'; X0.atores.push(B); api.andar(B, [[P.passa.x[1], P.passa.z]], 1.1).catch(() => {}); }
      }
      // 1. o jogador chega andando
      J.x = P.jIni[0]; J.z = P.jIni[1]; J.y = 0; J.yaw = J.yawAlvo = yawPara(P.jPara[0] - P.jIni[0], P.jPara[1] - P.jIni[1]);
      const dx = P.jPara[0] - P.rep[0], dz = P.jPara[1] - P.rep[1], mx = (P.jPara[0] + P.rep[0]) / 2, mz = (P.jPara[1] + P.rep[1]) / 2, nn = Math.hypot(dx, dz) || 1;
      const ux = dx / nn, uz = dz / nn, px = -uz, pz = ux;                      // u: do repórter para o jogador · p: o lado da câmera
      const lado = pz >= 0 ? 1 : -1;                                             // a câmera fica do lado aberto (+z: os gradis e as paredes ficam sempre em −z)
      const camL = { px: mx + px * lado * 5.4, py: 2.2, pz: mz + pz * lado * 5.4, tx: mx, ty: 1.0, tz: mz };
      cam({ px: P.jIni[0] + px * lado * 6 + 2, py: 2.4, pz: P.jIni[1] + pz * lado * 6, tx: P.jIni[0] + 3, ty: 1.2, tz: P.jIni[1] });
      await api.preto(false, 650);
      const anda = api.andar(J, [P.jPara], 1.35);
      const t0 = agora(); while (agora() - t0 < 6 && Math.hypot(J.x - P.jPara[0], J.z - P.jPara[1]) > 0.08) { cam({ px: J.x + px * lado * 5 + 1.2, py: 2.2, pz: J.z + pz * lado * 5, tx: J.x + 0.6, ty: 1.1, tz: J.z }); await api.esperar(40); }
      await anda.catch(() => {});
      cam(camL);
      await api.fala('rep', fx(M === 'estudio' || M === 'auditorio' ? TX.apresenta : TX.chama, {}, rep));
      J.yawAlvo = yawPara(-dx, -dz); A.poseFn = poseMic;
      // os planos: o repórter por cima do ombro do jogador; o jogador por cima do ombro do repórter (rosto no terço de cima)
      // os planos: dois-planos a 2,5 m, do lado aberto (a cabeça de quem está de costas não tapa o quadro)
      const camRep = { px: mx + ux * 0.95 + px * lado * 2.4, py: 1.6, pz: mz + uz * 0.95 + pz * lado * 2.4, tx: mx - ux * 0.22, ty: 1.4, tz: mz - uz * 0.22 };   // os dois no quadro, a favor de quem pergunta
      const camJ = { px: mx - ux * 0.95 + px * lado * 2.4, py: 1.6, pz: mz - uz * 0.95 + pz * lado * 2.4, tx: mx + ux * 0.22, ty: 1.4, tz: mz + uz * 0.22 };       // a favor de quem responde
      await api.esperar(350);
      cam(camRep); A.poseFn = poseMicFala;
      await api.fala('rep', fx(ABRE[rep.estilo][Math.floor(Math.random() * 2)], {}, rep));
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
        if (pol || ultima) {                                                    // no meio: só reage à polêmica (sem se despedir); no fim: a reação do estilo, que fecha
          cam(camRep); A.poseFn = poseMicFala;
          await api.fala('rep', ultima ? fx(REAGE[rep.estilo][pol ? 1 : 0], {}, rep) : fx(MEIO[rep.estilo], {}, rep));
        }
      }
      api.Dialogo.esconder();
      // 3. o jogador segue (para o portão ou para o vestiário); a câmera aberta
      A.poseFn = poseMicFala; cam(camL);
      const fim = P.porta || P.sai; if (fim) { const rota = P.porta ? [[P.jPara[0] + px * lado * 1.4 + 0.6, P.jPara[1] + pz * lado * 1.4], fim] : [fim]; api.andar(J, rota, 1.4).catch(() => {}); await api.esperar(1600); }   // na chegada, contorna pelo lado aberto
      await api.preto(true, 600);
    } finally { vivo = false; await desmontar(api, X0); }
    return out;
  }
  // ---- A COLETIVA: 3 a 5 perguntas de emissoras diferentes; o técnico responde uma
  let _flash = null;
  const texFlash = () => _flash || (_flash = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,250,230,0.85)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })());
  async function coletiva(api, c, cfg) {
    const fx = textos(api, c), X0 = await preparar(api, c, cfg.monta), { S, J, L } = X0, P = L.P, cam = camDe(S), out = { cenario: cfg.id, reps: [], respostas: [] };
    const sits = situacoes(c).slice(0, 4), n = Math.max(3, Math.min(5, sits.length + 1)), reps = escolherReps(c, cfg, n);
    let vivo = true; const flashes = [];
    try {
      // a mesa: o jogador e o técnico sentados; a assessora em pé ao lado
      J.x = P.jog[0]; J.z = P.jog[1]; J.y = 0; J.yaw = J.yawAlvo = yawPara(0, 1); J.sentado = true; J.assento = 0.75; J.poseFn = poseMesa;   // (o cidade.js zera J.y sentado: o tablado vai no assento)
      const tc = c.tecnico || { nome: 'Técnico', fem: false }, u = c.clube.uni || {};
      const TEC_A = pessoa(api, 7311, !!tc.fem, [u.camisa || '#c8352b', '#23262d', u.listra || '#f2f2ee', u.camisa || '#c8352b'], 1, tc.ap);
      TEC_A.x = P.tec[0]; TEC_A.z = P.tec[1]; TEC_A.y = 0.25; TEC_A.yaw = TEC_A.yawAlvo = yawPara(0, 1); TEC_A.sentado = true; TEC_A.assento = 0.5; TEC_A.poseFn = poseMesa; X0.atores.push(TEC_A);
      const AS = pessoa(api, 7377, true, ['#1c1c1f', '#23262d', '#f2f2ee', '#1c1c1f'], 0); AS.x = P.assessora[0]; AS.z = P.assessora[1]; AS.y = 0.25; AS.yaw = AS.yawAlvo = yawPara(-1, 0.4); X0.atores.push(AS);
      S.falantesExtra.tec = { A: TEC_A, nome: tc.nome + ' · ' + api.T(TX.tecnico), voz: tc.fem ? 0 : 3 };
      S.falantesExtra.ass = { A: AS, nome: api.T(TX.assessora), voz: 0 };
      // os repórteres sentados nas fileiras (os que perguntam + figurantes de outras emissoras)
      const lugares = []; for (let r = 0; r < 3; r++) for (const x of P.filas.x) lugares.push([x, P.filas.z0 + r * P.filas.dz]);
      const quem = reps.concat(REPORTERES.filter((r) => !reps.includes(r))).slice(0, 8);
      const RA = {};
      const ORDEM = [0, 1, 2, 3, 5, 6, 9, 10, 4, 7, 8, 11];                         // quem pergunta senta na 1ª fileira (a 5ª pergunta, na 2ª)
      quem.forEach((rep, i) => { const [x, z] = lugares[ORDEM[i % ORDEM.length]]; const A = criarReporter(api, rep); A.x = x; A.z = z; A.yaw = A.yawAlvo = yawPara(0, -1); A.sentado = true; A.assento = 0.5; A.poseFn = poseBloco; X0.atores.push(A); RA[rep.id] = A; });
      for (const [k, [x, z]] of P.cin.entries()) { const r = REPORTERES[(k * 3 + 2) % REPORTERES.length], C = criarCinegrafista(api, r, 7400 + k); C.x = x; C.z = z; C.yaw = C.yawAlvo = yawPara(0, -1); X0.atores.push(C); }
      // os flashes (sprites que piscam na frente dos fotógrafos)
      for (const [x, z] of [[-3.3, 3.6], [3.3, 3.6], [-3.4, 1.8]]) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFlash(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); f.scale.set(0.7, 0.7, 1); f.position.set(x, 1.7, z); f.visible = false; L.grupo.add(f); flashes.push({ f, prox: 1 + Math.random() }); }
      const t0 = agora(); const quadro = () => { if (!vivo) return; const t = agora() - t0; for (const F of flashes) { F.f.visible = t > F.prox && t < F.prox + 0.14; if (t > F.prox + 0.14) F.prox = t + 0.35 + Math.random() * 1.1; } requestAnimationFrame(quadro); }; requestAnimationFrame(quadro);
      const camSala = { px: 0.3, py: 3.3, pz: 6.3, tx: 0, ty: 1.0, tz: -2.6 };   // do fundo, por cima dos cinegrafistas
      const camPlateia = { px: 0, py: 3.2, pz: -3.1, tx: 0, ty: 1.05, tz: 2.2 };
      const camJ = { px: P.jog[0] + 0.15, py: 1.45, pz: P.jog[1] + 2.3, tx: P.jog[0], ty: 1.32, tz: P.jog[1] };
      const camT = { px: P.tec[0] - 0.15, py: 1.45, pz: P.tec[1] + 2.3, tx: P.tec[0], ty: 1.32, tz: P.tec[1] };
      cam(camSala); await api.preto(false, 650); await api.esperar(500);
      cam({ px: P.assessora[0] - 1.6, py: 1.75, pz: P.assessora[1] + 2.4, tx: P.assessora[0], ty: 1.55, tz: P.assessora[1] });
      await api.fala('ass', fx(TX.abre));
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
        A.z0 = A.z; A.sentado = false; A.poseFn = null; A.z -= 0.4; await api.esperar(350);   // de pé, um passo à frente da cadeira
        // quem pergunta, de pé: a câmera no alto, uma fileira e meia na frente (passa por cima das cabeças sentadas)
        const naFrente = A.z <= P.filas.z0 + 0.1;                              // na 2ª fileira: a câmera entra no corredor entre as fileiras
        const camR = naFrente ? { px: A.x + (A.x > 0 ? -1.0 : 1.0), py: 2.05, pz: A.z - 2.7, tx: A.x, ty: 1.45, tz: A.z }
          : { px: A.x + (A.x > 0 ? -1.15 : 1.15), py: 1.8, pz: A.z - 1.2, tx: A.x, ty: 1.45, tz: A.z };
        cam(camR);
        if (q.id === '__tec') {
          await api.fala('rep', fx(TEC.q, {}, rep));
          cam(camT); const tt = c.temp || {}, cf = (tt.titulos || []).length || tt.subiu ? 100 : (c.conf == null ? 40 : c.conf);   // título/acesso: o técnico elogia
          await api.fala('tec', fx(cf >= 60 ? TEC.boa : cf >= 35 ? TEC.media : TEC.ruim));
          out.respostas.push({ sit: '__tec', estilo: null });
        } else {
          const sit = SIT_DE(q.id), pergunta = fx(sit.q, q.v, rep);
          await api.fala('rep', pergunta);
          cam(camJ);
          const ordem = [0, 1, 2, 3].sort(() => Math.random() - 0.5), ops = ordem.map((i) => fx(sit.r[i], q.v, rep));
          const k = await api.Escolha.mostrar(pergunta, ops), est = ordem[k];
          api.Dialogo.esconder();
          await api.fala('jog', ops[k]);
          out.respostas.push({ sit: q.id, estilo: ESTILOS[est], i: est, txt: ops[k], v: q.v });
          if (est >= 2) { cam(camR); await api.fala('rep', fx(REAGE[rep.estilo][1], {}, rep)); }
        }
        api.Dialogo.esconder();
        A.z = A.z0; A.sentado = true; A.poseFn = poseBloco; out.reps.push(rep.id);
      }
      cam(camSala); await api.fala('ass', fx(TX.fecha)); api.Dialogo.esconder();
      await api.esperar(500);
      await api.preto(true, 600);
    } finally { vivo = false; J.y = 0; J.sentado = false; await desmontar(api, X0); }
    return out;
  }
  async function cena(api, c) {
    const { cfg, pedido } = resolverCenario(c);
    if (!cfg) return null;
    const r = cfg.gatilho === 'coletiva' ? await coletiva(api, c, cfg) : await entrevista(api, c, cfg);
    if (r) r.pedido = pedido;
    return r;
  }

  const MOD = { id: 'imprensa', nome: 'A imprensa', nucleoMinimo: '7.5.9', iniciar() {}, cena,
    CENARIOS, EMISSORAS, REPORTERES, SIT, ESTILOS, TIPO_GOL, TEC, situacoes, escolherPerguntas, resolverCenario, iconeEmi, crachaEmi,
    _monta: MONTA, _textos: textos };
  if (window.FutebolJS && window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(MOD);
})();
