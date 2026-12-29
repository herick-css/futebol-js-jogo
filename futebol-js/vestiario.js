/* =====================================================================
   FUTEBOL JS · vestiario.js · (8.1.4, pedido do Herick) O VESTIÁRIO E OS TÉCNICOS, COM GENTE QUE SE MEXE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'vestiario' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa:
       livre.js ......... entrada(v, op) (a cena do vestiário na abertura) e tecnicos(v, op) (os técnicos à beira do campo)
       intervalo.js ..... palco(op) (as conversas do intervalo acontecem nesta mesma sala)
   - O PEDIDO: "As cenas dos vestiários dos jogadores está muito morta, sem animações, jogadores sentados em posições estranhas, pouca
     variação" e "quando mostra os técnicos, eles também tem uma animaçãozinha de andar deslizando, toda bugada".
   - COMO FUNCIONA: cada pessoa é um ATOR com uma lista de atos (andar por um caminho ou fazer uma pose). Tudo é função do tempo: o passo
     é contado pela DISTÂNCIA andada (5,28 rad por metro, a conta do tamanho da perna), então o pé não desliza; de um ato para o outro a
     pose mistura em 0,35 s. As mãos são postas por conta (ik): a pose diz ONDE a mão fica (na chuteira, no joelho, no ombro do colega) e
     os ângulos do ombro e do cotovelo saem daí. A inclinação do corpo gira no QUADRIL (o quadril não sai do assento).
   - O BANCO tem o assento a 0,365 m: é a altura em que o pé de quem senta toca o chão neste boneco (a coxa é curta).
   - A SALA é uma só (14 x 9 m): os armários com as camisas e os nomes de quem joga, os bancos em L, o quadro tático, a maca, a
     geladeira, as pias, a estante de bolas e a porta do corredor para o campo.
   - AS CENAS DA ENTRADA (15): palestra no quadro, a roda, cada um no seu ritual, o capitão puxa o grito, o batuque, a saída para o
     campo, o técnico de um em um, a entrega da camisa, a rodinha de bola, a corrente de mãos dadas e, na 8.4.0, o goleiro com as bolinhas de
     tênis, a pia e o espelho, o alongamento no chão, o toque no escudo e o pedra, papel e tesoura. (O túnel com os dois times é do chegada.js.)
   - OS TÉCNICOS (8 jeitos, com 13 manias sorteadas): o cumprimento no meio, cada um com a sua mania, a conversa com o auxiliar, o aceno
     para a torcida e (8.4.0) o quarto árbitro, o banco um por um, a palavra no ouvido de um jogador e os dois com os mesmos gestos.
   - (8.15.0) PARA AS CENAS DO MESTRE DE CLUBE: os gestos da conversa e da mesa; adaptar (a mesma pose sentada ou em pé); a.mesa (as mãos por cima do tampo), a.limpo (o braço não entra
     na cabeça nem no tronco) e a.guia (quem está num jogo diz onde está a cada instante). A abertura da partida não liga nenhum dos três.
   - DESEMPENHO: a sala inteira são 7 malhas; até 14 bonecos, só enquanto a cena roda (a mesma conta de antes). Tudo é descartado no fim.
   - (9.5.0, pedido do Herick) O ator conhece os outros da cena (a.grupo) e ninguém fica dentro de ninguém: a.preso, a.colado, a.toca e a.levado (nos ombros) estão explicados em 'CADA UM NO SEU LUGAR'.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s.replace(/([^.])\.\.(?!\.)/g, '$1.'); };   // (nome abreviado no fim da frase: um ponto só)
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  const mix = (a, b, k) => a + (b - a) * k;
  const difAng = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
  const TX = {
    campo: X('CAMPO', 'PITCH', 'CAMPO', 'CAMPO', 'TERRAIN'),
    l0: X('No vestiário, {0} passa as últimas instruções', 'In the dressing room, {0} gives the last instructions', 'En el vestuario, {0} da las últimas instrucciones', 'Nello spogliatoio, {0} dà le ultime istruzioni', 'Dans le vestiaire, {0} donne les dernières consignes'),
    l1: X('A roda: o grito antes de entrar em campo', 'The huddle: one last shout before going out', 'La ronda: el grito antes de salir a la cancha', 'Il cerchio: l’urlo prima di entrare in campo', 'Le cercle : le cri avant d’entrer sur le terrain'),
    l2: X('Cada um com o seu ritual', 'Everyone has their own ritual', 'Cada uno con su ritual', 'Ognuno con il suo rituale', 'Chacun son rituel'),
    l3: X('{0} puxa o grito no vestiário', '{0} leads the shout in the dressing room', '{0} lidera el grito en el vestuario', '{0} guida l’urlo nello spogliatoio', '{0} lance le cri dans le vestiaire'),
    l4: X('Batuque no vestiário: a mão no banco e a voz de todo mundo', 'Drumming in the dressing room: hands on the bench, everyone singing', 'Percusión en el vestuario: manos en el banco y todos cantando', 'Percussioni nello spogliatoio: mani sulla panca e tutti a cantare', 'Percussions au vestiaire : les mains sur le banc et tout le monde chante'),
    l5: X('Hora de ir: um toque na mão de {0} e o corredor', 'Time to go: a slap on {0}’s hand and down the tunnel', 'Es la hora: un choque de manos con {0} y al túnel', 'È ora: un cinque a {0} e via nel corridoio', 'C’est l’heure : une tape dans la main de {0} et le couloir'),
    l6: X('{0} passa de um em um', '{0} goes to each player, one by one', '{0} pasa uno por uno', '{0} passa da uno a uno', '{0} passe voir chacun, un par un'),
    l7: X('A camisa {0} chega nas mãos de {1}', 'The number {0} shirt reaches {1}’s hands', 'La camiseta {0} llega a las manos de {1}', 'La maglia {0} arriva nelle mani di {1}', 'Le maillot {0} arrive dans les mains de {1}'),
    l8: X('A bola não cai: a rodinha antes do jogo', 'Keep it up: the ball circle before the game', 'Que no caiga: la ronda de toques antes del partido', 'Non deve cadere: il torello prima della partita', 'Ne pas la faire tomber : le cercle avant le match'),
    l9: X('De mãos dadas: a corrente antes do jogo', 'Hand in hand: the chain before the game', 'De la mano: la cadena antes del partido', 'Mano nella mano: la catena prima della partita', 'Main dans la main : la chaîne avant le match'),
    lema: X('ATÉ O ÚLTIMO MINUTO', 'TO THE LAST MINUTE', 'HASTA EL ÚLTIMO MINUTO', 'FINO ALL’ULTIMO MINUTO', 'JUSQU’À LA DERNIÈRE MINUTE'),
    l10: X('{0} acorda o reflexo com bolinhas de tênis', '{0} sharpens the reflexes with tennis balls', '{0} despierta los reflejos con pelotas de tenis', '{0} sveglia i riflessi con le palline da tennis', '{0} réveille ses réflexes avec des balles de tennis'),
    l11: X('Água no rosto e a última olhada no espelho', 'Water on the face and one last look in the mirror', 'Agua en la cara y la última mirada al espejo', 'Acqua in faccia e l’ultimo sguardo allo specchio', 'De l’eau sur le visage et un dernier regard dans le miroir'),
    l12: X('No chão do vestiário, o corpo vai esquentando', 'On the dressing room floor, the body warms up', 'En el suelo del vestuario, el cuerpo entra en calor', 'Sul pavimento dello spogliatoio, il corpo si scalda', 'Au sol du vestiaire, le corps se réchauffe'),
    l13: X('No escudo ninguém pisa: um toque nele e o campo', 'Nobody steps on the crest: one touch, then the pitch', 'Nadie pisa el escudo: un toque y a la cancha', 'Nessuno calpesta lo stemma: un tocco e poi il campo', 'Personne ne marche sur l’écusson : on le touche, puis le terrain'),
    l14: X('Pedra, papel e tesoura: quem bate a falta hoje?', 'Rock, paper, scissors: who takes the free kicks today?', 'Piedra, papel o tijera: ¿quién patea los tiros libres hoy?', 'Sasso, carta, forbice: chi batte le punizioni oggi?', 'Pierre, papier, ciseaux : qui tire les coups francs aujourd’hui ?'),
    t0: X('{0} e {1} se cumprimentam antes do jogo', '{0} and {1} shake hands before the game', '{0} y {1} se saludan antes del partido', '{0} e {1} si salutano prima della partita', '{0} et {1} se saluent avant le match'),
    t1: X('{0} e {1}: cada um com a sua mania', '{0} and {1}: each with their own habit', '{0} y {1}: cada uno con su manía', '{0} e {1}: ognuno con la sua mania', '{0} et {1} : chacun sa manie'),
    t2: X('{0} e {1} acertam os últimos detalhes', '{0} and {1} settle the last details', '{0} y {1} ajustan los últimos detalles', '{0} e {1} sistemano gli ultimi dettagli', '{0} et {1} règlent les derniers détails'),
    t4: X('{0} tira satisfação com o quarto árbitro', '{0} has a word with the fourth official', '{0} le reclama al cuarto árbitro', '{0} protesta con il quarto uomo', '{0} s’explique avec le quatrième arbitre'),
    t5: X('{0} cumprimenta o banco, um por um', '{0} greets the bench, one by one', '{0} saluda al banco, uno por uno', '{0} saluta la panchina, uno a uno', '{0} salue le banc, un par un'),
    t6: X('{0} e a última palavra no ouvido de {1}', '{0} has a last word in {1}’s ear', '{0} y la última palabra al oído de {1}', '{0} e l’ultima parola all’orecchio di {1}', '{0} glisse un dernier mot à l’oreille de {1}'),
    t7: X('{0} e {1}: rivais, mas com as mesmas manias', '{0} and {1}: rivals with the same habits', '{0} y {1}: rivales con las mismas manías', '{0} e {1}: rivali con le stesse manie', '{0} et {1} : rivaux, mais mêmes manies'),
    t3: X('{0} e {1} saúdam a torcida', '{0} and {1} greet the fans', '{0} y {1} saludan a la afición', '{0} e {1} salutano i tifosi', '{0} et {1} saluent les supporters'),
  };

  // ================================================================== AS MÃOS NO LUGAR CERTO (ombro 1,27 m; braço 0,30; antebraço até a mão 0,27)
  function ik(lado, c, polo) { return ikF(lado, c, polo).slice(); }        // c e polo no espaço do corpo; devolve os 4 ângulos do braço
  const ikF = Corpo.ik;                                                    // (9.5.0) a conta foi para o jogo.js (Corpo), para a cidade, as entrevistas e as academias usarem a mesma
  // ================================================================== AS POSES. Mãos (mE, mD): [frente, altura, lado] a partir do chão embaixo do quadril
  const BASE = { uma: 0, y: 0, lean: 0, roll: 0, lLz: 0, lRz: 0, lLx: 0.03, lRx: -0.03, jL: 0, jR: 0, cab: 0, vira: 0, mE: [0.06, 0.73, -0.44], mD: [0.06, 0.73, 0.44], pE: [-1, -0.1, -0.6], pD: [-1, -0.1, 0.6] };
  const ASSENTO = 0.365;                                                  // o topo do banco
  const sent = (o, h) => Object.assign({ y: (h || ASSENTO) - 0.635, lLz: 1.5, lRz: 1.5, lLx: 0.1, lRx: -0.1, jL: -1.5, jR: -1.5, mE: [0.27, 0.6, -0.2], mD: [0.27, 0.6, 0.2], pE: [-0.8, -0.6, -0.55], pD: [-0.8, -0.6, 0.55] }, o);
  const bebe = (c) => { const u = c % 4.6, k = u < 0.5 ? suave(u / 0.5) : u < 1.7 ? 1 : u < 2.2 ? 1 - suave((u - 1.7) / 0.5) : 0; return k; };
  // (8.12.0, pedido do Herick: "a animação deles falando mais parece que estão dançando") O GESTO DE QUEM FALA: uma mão sobe, fica no ar enquanto a frase
  //   anda (balança 2 cm) e volta; depois descansa. De 3 em 3 segundos sai outro gesto. As pernas e o quadril não mexem. n = qual gesto · k = quanto (0 a 1) · b = o balanço
  const GES = (c, a, T) => { const u = c / (T || 3.1) + a.r * 9, i = Math.floor(u), f = u - i, k = suave(f / 0.15) * (1 - suave((f - 0.7) / 0.24)), q = Math.abs(sin(i * 12.9898 + a.r * 78.233) * 43758.5453); return { n: Math.floor(q) % 5, k, b: sin(f * (T || 3.1) * 5.4) * 0.02 * k }; };
  const MAO_E = [0.09, 0.765, -0.43], MAO_D = [0.09, 0.765, 0.43], ate = (A, B, k) => [mix(A[0], B[0], k), mix(A[1], B[1], k), mix(A[2], B[2], k)], POL_E = [-0.5, -0.8, -0.7], POL_D = [-0.5, -0.8, 0.7];
  // (8.15.0) o balanço da mão que acompanha a frase (some e volta, fora de compasso com os vizinhos) e os polos de quem apoia os braços numa mesa (o cotovelo para fora, acima do tampo)
  const BT = (c, a) => sin(c * 4.3 + a.r * 6) * 0.028 * (0.55 + 0.45 * sin(c * 1.27 + a.r * 11)), PM_E = [-0.5, 0.05, -1], PM_D = [-0.5, 0.05, 1];
  const PO = {
    // ---- sentado no banco
    joelhos: (c, a) => sent({ lean: -0.12 + sin(c * 1.6) * 0.015, cab: sin(c * 1.1) * 0.05, jL: -1.5 - Math.max(0, sin(c * (9 + a.r * 4))) * 0.1 * (a.r > 0.5 ? 1 : 0), lLz: 1.5 + Math.max(0, sin(c * (9 + a.r * 4))) * 0.07 * (a.r > 0.5 ? 1 : 0) }),   // as mãos nos joelhos; metade balança a perna
    foco: (c) => sent({ lean: -0.52 + sin(c * 1.4) * 0.02, cab: -0.34 + sin(c * 0.7) * 0.05, mE: [0.42, 0.63, -0.05], mD: [0.42, 0.61, 0.05], pE: [-0.3, -0.9, -0.5], pD: [-0.3, -0.9, 0.5], lLx: 0.2, lRx: -0.2 }),   // os cotovelos nas coxas, as mãos juntas, a cabeça baixa
    chuteira: (c, a) => { const s = Math.floor((c + a.r * 3) / 3.4) % 2, q = sin(c * 8) * 0.045, f = { lean: -0.86, cab: -0.22, mE: [0.5, 0.25 + q, -0.08], mD: [0.5, 0.25 - q, 0.05], pE: [0, 0.2, -1], pD: [0, 0.2, 1] }; if (s) { f.jL = -0.85; f.mE[2] -= 0.1; f.mD[2] -= 0.1; } else { f.jR = -0.85; f.mE[2] += 0.1; f.mD[2] += 0.1; } return sent(f); },   // amarra uma chuteira e depois a outra
    meiao: (c) => { const q = (sin(c * 3) + 1) / 2; return sent({ lean: -0.8, cab: -0.2, jR: -1.0, mE: [0.45, 0.2 + q * 0.16, 0.03], mD: [0.45, 0.2 + q * 0.16, 0.24], pE: [0, 0.2, -1], pD: [0, 0.2, 1] }); },
    bebeS: (c, a) => { const k = bebe(c + a.r * 4); return sent({ lean: -0.06 + 0.1 * k, cab: 0.28 * k, mD: [mix(0.3, 0.38, k), mix(0.62, 1.12, k), mix(0.2, 0.06, k)], pD: [-0.2, -0.8, 0.8] }); },
    falaS: (c, a) => { const g = GES(c, a), d = g.n !== 2 && g.n !== 4, e = g.n === 1 || g.n === 4; return sent({ lean: -0.13 + sin(c * 1.4) * 0.006, cab: sin(c * 2.2) * 0.022 + g.b, mD: ate([0.27, 0.6, 0.2], [0.42, 0.9 + g.b, 0.24], d ? g.k : 0), mE: ate([0.27, 0.6, -0.2], [0.42, 0.88 - g.b, -0.24], e ? g.k : 0) }); },   // (8.12.0) sentado: a mão sai do joelho, acompanha a frase e volta
    musica: (c) => sent({ lean: -0.1 + sin(c * 8.4) * 0.02, cab: -0.1 + Math.abs(sin(c * 4.2)) * 0.16, jR: -1.5 - Math.max(0, sin(c * 8.4)) * 0.12, lRz: 1.5 + Math.max(0, sin(c * 8.4)) * 0.08, mE: [0.27, 0.6 + Math.max(0, sin(c * 8.4)) * 0.04, -0.2] }),   // de fone, no ritmo
    palmasS: (c, a) => { const q = Math.max(0, sin(c * (a.pal || 9))) * 0.11; return sent({ lean: -0.1, mE: [0.4, 0.83, -0.03 - q], mD: [0.4, 0.83, 0.03 + q], pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }); },
    batuque: (c, a) => { const q = Math.max(0, sin(c * 10.5)) * 0.13, w = Math.max(0, sin(c * 10.5 + PI)) * 0.13; return sent({ lean: -0.2 + sin(c * 5.25) * 0.04, cab: sin(c * 5.25) * 0.09, mE: [0.24, 0.6 + q, -0.17], mD: [0.24, 0.6 + w, 0.17] }); },   // as mãos batucam nas coxas
    maca: (c) => sent({ lean: 0.12, cab: -0.12, mE: [-0.14, 0.9, -0.4], mD: [-0.14, 0.9, 0.4], lLz: 1.55, lRz: 1.55, jL: -0.04, jR: -0.04 }, 0.8),   // (8.1.4) sentado na maca com as duas pernas esticadas em cima dela (a canela dobrada atravessava o colchão)
    exausto: (c) => { const r = sin(c * 3.1); return sent({ lean: 0.1 + r * 0.03, cab: 0.16 + r * 0.05, lLz: 1.35, jL: -1.2, lRz: 1.35, jR: -1.2, mE: [0.12, 0.42, -0.42], mD: [0.12, 0.42, 0.42] }); },   // largado no banco, respirando fundo
    maosRosto: (c) => sent({ lean: -0.5, cab: -0.3, mE: [0.47, 0.97, -0.09], mD: [0.47, 0.97, 0.09], pE: [0.1, -1, -0.5], pD: [0.1, -1, 0.5] }),
    // ---- de pé
    parado: (c, a) => ({ lean: sin(c * 1.5 + a.r * 6) * 0.012, roll: sin(c * 0.6 + a.r * 6) * 0.012, cab: sin(c * 0.9 + a.r * 6) * 0.04 }),
    cruzados: (c, a) => ({ lean: 0.02 + sin(c * 1.5 + a.r * 6) * 0.012, cab: sin(c * 0.9 + a.r * 5) * 0.05, mE: [0.29, 1.08, 0.12], mD: [0.35, 0.99, -0.12], pE: [0.3, -0.6, -1], pD: [0.3, -0.6, 1] }),
    cintura: (c, a) => ({ lean: -0.03 + sin(c * 1.7 + a.r * 6) * 0.015, cab: sin(c + a.r * 5) * 0.05, mE: [0.04, 0.9, -0.36], mD: [0.04, 0.9, 0.36], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }),
    cansado: (c) => { const r = sin(c * 3.4); return { lean: -0.62 + r * 0.05, cab: 0.1, lLz: 0.3, lRz: 0.3, jL: -0.45, jR: -0.45, y: -0.045, mE: [0.27, 0.52, -0.16], mD: [0.27, 0.52, 0.16], pE: [-0.3, 0, -1], pD: [-0.3, 0, 1] }; },   // as mãos nos joelhos, em pé
    queixo: (c) => ({ cab: -0.08, mE: [0.24, 1.02, 0.14], mD: [0.34, 1.33, 0.12], pE: [0.3, -0.6, -1], pD: [0.2, -1, 0.5] }),
    fala: (c, a) => { const g = GES(c, a), d = g.n !== 2 && g.n !== 4, e = g.n === 1 || g.n === 4; return { lean: -0.025 + sin(c * 1.4 + a.r * 6) * 0.006, cab: sin(c * 2.2) * 0.022 + g.b, mD: ate(MAO_D, g.n === 3 ? [0.3, 1.1 + g.b, 0.1] : [0.4, 1.03 + g.b, 0.27], d ? g.k : 0), mE: ate(MAO_E, [0.38, 1.0 - g.b, -0.27], e ? g.k : 0), pE: POL_E, pD: POL_D }; },   // (8.12.0) antes os dois braços giravam sem parar
    bravo: (c, a) => { const u = (c + a.r * 2) % 2.6, k = u < 1.35 ? Math.abs(sin(u / 1.35 * PI * 3)) : 0, h = u < 1.35 ? 1 : 1 - suave((u - 1.35) / 0.3) * (1 - suave((u - 2.2) / 0.4)); return { lean: -0.13 - k * 0.025, cab: 0.05 - k * 0.03, mD: [0.44, mix(1.0, 1.2, h) + k * 0.09, 0.22], mE: [0.09, 0.8, -0.43], pD: [-0.2, -0.7, 1], pE: POL_E }; },   // (8.12.0) o dedo em riste: três sacudidas curtas e uma pausa; o outro braço fica quieto
    aponta: (c) => ({ lean: -0.04, cab: sin(c * 1.6) * 0.015, mD: [0.5, 1.33 + sin(c * 1.3) * 0.01, 0.24], mE: [0.04, 0.9, -0.36], pD: [-0.2, -1, 0.4], pE: [-0.4, 0, -1] }),   // (8.12.0) o braço fica apontado (antes varria o ar)
    palmas: (c, a) => { const q = Math.max(0, sin(c * (a.pal || 11))) * 0.13; return { lean: -0.05, cab: sin(c * 2) * 0.04, mE: [0.4, 1.12, -0.03 - q], mD: [0.4, 1.12, 0.03 + q], pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }; },
    grito: (c, a) => { const k = Math.max(0, sin(c * 7 + a.r * 0.8)); return { y: k * 0.12, cab: 0.15, mD: [0.14, 1.8, 0.46], mE: [0.2, 1.25 - k * 0.1, -0.42], pD: [0, -0.2, 1], pE: [-0.4, -0.8, -1], lLz: k * 0.15, lRz: k * 0.15, jL: -k * 0.35, jR: -k * 0.35 }; },   // o punho para cima, pulando
    vibra: (c, a) => { const k = Math.max(0, sin(c * 6.2 + a.r * 1.5)); return { y: k * 0.16, cab: 0.2, mE: [0.1, 1.79, -0.57], mD: [0.1, 1.79, 0.57], pE: [-0.2, 0, -1], pD: [-0.2, 0, 1], jL: -k * 0.4, jR: -k * 0.4, lLz: k * 0.2, lRz: k * 0.2 }; },
    danca: (c, a) => { const f = c * 5.25 + (a.r > 0.5 ? PI : 0), s = sin(f); return { y: -0.05 + Math.abs(s) * 0.03, roll: s * 0.07, lean: -0.08, cab: sin(f * 2) * 0.05, lLz: 0.22 + Math.max(0, s) * 0.35, jL: -0.35 - Math.max(0, s) * 0.6, lRz: 0.22 + Math.max(0, -s) * 0.35, jR: -0.35 - Math.max(0, -s) * 0.6, mE: [0.36, 1.05 + s * 0.12, -0.34], mD: [0.36, 1.05 - s * 0.12, 0.34], pE: [-0.4, -0.5, -1], pD: [-0.4, -0.5, 1] }; },
    pandeiro: (c, a) => { const q = Math.max(0, sin(c * 10.5)) * 0.12; return { lean: -0.05, roll: sin(c * 5.25) * 0.04, cab: sin(c * 5.25) * 0.07, mE: [0.38, 1.14, -0.14], mD: [0.4, 1.16, 0.09 + q], pE: [-0.3, -0.8, -1], pD: [-0.2, -0.6, 1], lLz: 0.1, jL: -0.15 }; },
    coxa: (c, a) => ({ lean: -0.03, roll: 0.03, lRz: -0.32, jR: -2.2, mD: [-0.36, 0.72, 0.2], mE: [0.3, 1.14, -0.52], pD: [-0.6, 0.2, 1], pE: [-0.2, -1, -0.6], cab: 0.02 }),   // puxa o pé para trás
    alonga: (c, a) => { const s = sin(c * 0.95 + a.r * 6); return { roll: s * 0.2, mE: [0.06, 1.79, -0.24], mD: [0.06, 1.79, 0.24], pE: [0, 0, -1], pD: [0, 0, 1], cab: 0.03 }; },
    skipping: (c, a) => { const f = c * 8 + a.r * 6, A = Math.max(0, sin(f)), B = Math.max(0, -sin(f)); return { y: Math.abs(sin(f)) * 0.05, lean: -0.05, lLz: A * 1.35, jL: -A * 1.7, lRz: B * 1.35, jR: -B * 1.7, mE: [0.28 * (1 - 2 * A) + 0.1, 1.05, -0.36], mD: [0.28 * (1 - 2 * B) + 0.1, 1.05, 0.36] }; },
    solta: (c, a) => { const f = c * 6.5 + a.r * 6; return { y: Math.abs(sin(f)) * 0.07, lLz: 0.05, jL: -0.12, jR: -0.12, mE: [0.06, 0.74 + sin(f * 2) * 0.03, -0.5], mD: [0.06, 0.74 - sin(f * 2) * 0.03, 0.5], cab: sin(c * 1.7) * 0.08 }; },   // pulinhos no lugar soltando os braços
    toquinho: (c, a) => { const u = (c * 1.5 + a.r) % 2, s = u < 1 ? 1 : 0, k = Math.max(0, sin((u % 1) * PI)), q = { lean: -0.13, cab: -0.24, mE: [0.1, 0.85, -0.56], mD: [0.1, 0.85, 0.56] }; if (s) { q.lRz = k * 0.75; q.jR = -k * 0.35; } else { q.lLz = k * 0.75; q.jL = -k * 0.35; } return q; },   // embaixadinha (a bola: bolaNoPe)
    luvas: (c) => { const q = Math.max(0, sin(c * 7)) * 0.12; return { mE: [0.38, 1.05, -0.04 - q], mD: [0.38, 1.05, 0.04 + q], cab: -0.1, lean: -0.05, pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }; },
    armario: (c) => ({ lean: -0.03, cab: 0.1, mE: [0.42, 1.48 + sin(c * 2.6) * 0.09, -0.2], mD: [0.42, 1.4 + sin(c * 2.1 + 1) * 0.12, 0.2], pE: [-0.2, -1, -0.5], pD: [-0.2, -1, 0.5] }),   // mexendo na prateleira do armário
    ombro: (c, a) => ({ lean: -0.05, mD: [0.46, (a.hOmbro || 1.32), a.latOmbro == null ? 0.12 : a.latOmbro], mE: [0.05, 0.85, -0.44], pD: [-0.3, -0.7, 0.8], cab: -0.05 }),   // a mão no ombro de quem está na frente
    segura: (c) => ({ mE: [0.38, 1.06, -0.2], mD: [0.38, 1.06, 0.2], pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1], cab: -0.14 }),   // segura uma coisa com as duas mãos (a camisa, a prancheta)
    ergue: (c) => ({ mE: [0.16, 1.7, -0.22], mD: [0.16, 1.7, 0.22], pE: [0, 0, -1], pD: [0, 0, 1], cab: 0.16 }),
    toca: (c, a) => { const k = Math.max(0, sin(lim((c * 1.0) % 1.3, 0, 0.9) / 0.9 * PI)); return { lean: -0.03, mD: [mix(0.12, 0.46, k), mix(0.8, 1.36, k), mix(0.42, 0.24, k)], pD: [-0.3, -0.8, 0.8], mE: [0.06, 0.9, -0.36], pE: [-0.4, 0, -1] }; },   // a mão para o "toca aqui", de tempos em tempos
    aperto: (c, a) => { const s = sin(c * 7) * 0.035; return { lean: -0.07, mD: [0.45, 1.0 + s, 0.0], pD: [-0.2, -0.9, 0.8], cab: -0.02 }; },
    roda: (c, a) => { const p = a.pula ? Math.max(0, sin(c * 8.2)) : 0; return { y: p * 0.12, lean: mix(-0.32, -0.12, p), cab: mix(-0.28, 0, p) + sin(c * 2.4) * 0.03, mE: [-0.27, 1.24, -0.8], mD: [-0.27, 1.36, 0.8], pE: [-1, -0.2, -0.3], pD: [-1, 0.2, 0.3], jL: -p * 0.3, jR: -p * 0.3, lLz: p * 0.15, lRz: p * 0.15 }; },   // abraçado nos ombros dos dois do lado
    centro: (c, a) => ({ lean: -0.3, cab: -0.15, mD: [0.52, 1.02 + (a.sobe ? 0.62 : 0) + sin(c * 5) * 0.03, 0.05], mE: [0.05, 0.92, -0.36], pD: [-0.2, -1, 0.5], pE: [-0.4, 0, -1] }),   // a mão no meio da roda
    ajoelha: (c, a) => ({ y: -0.31, lean: -0.05, cab: -0.36, lLz: 0.12, lRz: 0.12, jL: -1.66, jR: -1.66, mE: [0.1, 0.42, -0.62], mD: [0.1, 0.42, 0.62] }),   // de joelhos, de mãos dadas com os dois do lado
    agacha: (c) => ({ y: -0.31, lean: -0.3, cab: 0.1, lLz: 1.55, lRz: 1.55, jL: -2.25, jR: -2.25, lLx: 0.22, lRx: -0.22, mE: [0.3, 0.6, -0.12], mD: [0.3, 0.6, 0.12], pE: [-0.2, -0.3, -1], pD: [-0.2, -0.3, 1] }),
    cuida: (c) => ({ lean: -0.55, cab: -0.1, lLz: 0.12, lRz: 0.12, mE: [0.52, 1.05 + sin(c * 4) * 0.025, -0.12 + sin(c * 4) * 0.05], mD: [0.52, 1.05 - sin(c * 4) * 0.025, 0.14 + sin(c * 4) * 0.05], pE: [-0.2, 0, -1], pD: [-0.2, 0, 1] }),   // o massagista na perna de quem está na maca
    cabeca: (c) => ({ lean: 0.03, cab: -0.24 + sin(c * 1.5) * 0.08, mE: [-0.03, 1.8, -0.3], mD: [-0.03, 1.8, 0.3], pE: [0.2, 0, -1], pD: [0.2, 0, 1] }),   // as mãos na cabeça
    baixa: (c) => ({ lean: -0.06, cab: -0.42 + sin(c * 1.2) * 0.03, mE: [0.04, 0.9, -0.36], mD: [0.04, 0.9, 0.36], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }),
    concha: (c) => ({ lean: -0.08 - Math.max(0, sin(c * 3)) * 0.06, cab: 0.1, mE: [0.36, 1.48, -0.17], mD: [0.36, 1.48, 0.17], pE: [0, -0.4, -1], pD: [0, -0.4, 1] }),   // grita com as mãos em concha
    relogio: (c) => ({ cab: -0.34, mE: [0.36, 1.2, 0.02], mD: [0.3, 1.13, 0.1], pE: [-0.1, -0.6, -1], pD: [-0.2, -0.8, 1] }),
    acena: (c) => ({ cab: 0.12, mD: [0.08, 1.77, 0.5 + sin(c * 6) * 0.12], mE: [0.05, 0.9, -0.36], pD: [0, -0.2, 1], pE: [-0.4, 0, -1] }),
    acenaDois: (c) => { const s = sin(c * 5) * 0.1; return { cab: 0.14, mE: [0.08, 1.78, -0.56 - s], mD: [0.08, 1.78, 0.56 + s], pE: [0, -0.2, -1], pD: [0, -0.2, 1] }; },
    peito: (c) => { const k = suave((c % 3) / 0.6) * (1 - suave(((c % 3) - 2) / 0.6)); return { cab: mix(-0.12, 0.12, k), mD: [mix(0.24, 0.42, k), mix(1.12, 1.42, k), mix(-0.04, 0.06, k)], mE: [0.05, 0.75, -0.44], pD: [0, -1, 0.6] }; },   // a mão no escudo e depois o beijo para o céu
    gola: (c) => ({ cab: 0.05, mE: [0.26, 1.27 + sin(c * 5) * 0.015, -0.1], mD: [0.26, 1.27 + sin(c * 5 + 1) * 0.015, 0.1], pE: [0, -1, -0.8], pD: [0, -1, 0.8] }),
    prancheta: (c) => ({ cab: -0.3, mE: [0.34, 1.06, -0.12], mD: [0.36, 1.12 + sin(c * 9) * 0.015, 0.08 + sin(c * 4) * 0.05], pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }),
    chama: (c) => ({ lean: -0.05, mD: [mix(0.5, 0.26, (sin(c * 7) + 1) / 2), 1.24, 0.24], pD: [0.1, -1, 0.6], mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }),
    // ---- (8.4.0) as poses das cenas novas (a chegada, a arquibancada, o aquecimento, o mundo celebrando e as festas)
    estende: (c, a) => { const k = sin(c * 5.5 + a.r * 6); return { lean: -0.16, cab: 0.06, y: Math.max(0, k) * 0.04, mE: [0.46, 1.2 + k * 0.05, -0.3], mD: [0.48, 1.24 - k * 0.06, 0.24], pE: [-0.2, -0.8, -0.8], pD: [-0.2, -0.8, 0.8] }; },   // as mãos por cima do gradil
    filma: (c, a) => ({ lean: 0.01, cab: 0.03 + sin(c * 0.9 + a.r * 5) * 0.03, roll: sin(c * 0.8 + a.r * 6) * 0.02, mD: [0.4, 1.53, 0.1], mE: [0.38, 1.46, -0.1], pD: [-0.1, -1, 0.7], pE: [-0.1, -1, -0.7] }),   // o celular na frente do rosto
    vaia: (c, a) => { const k = sin(c * 5 + a.r * 6); return { lean: -0.16, cab: 0.1, mD: [0.46, 1.3 + k * 0.16, 0.36], mE: [0.44, 1.3 - k * 0.16, -0.36], pD: [-0.2, -0.6, 1], pE: [-0.2, -0.6, -1] }; },
    cachecol: (c, a) => ({ roll: sin(c * 2.2 + (a.ritmo || 0)) * 0.06, cab: 0.04, mE: [0.33, 1.69, -0.5], mD: [0.33, 1.69, 0.5], pE: [-0.2, 0, -1], pD: [-0.2, 0, 1] }),
    cartaz: (c, a) => ({ y: Math.max(0, sin(c * 4 + a.r * 6)) * 0.03, cab: 0.04, mE: [0.24, 1.72 + sin(c * 2.6) * 0.02, -0.34], mD: [0.24, 1.72 + sin(c * 2.6) * 0.02, 0.34], pE: [-0.2, -0.3, -1], pD: [-0.2, -0.3, 1] }),   // o cartaz em cima da cabeça
    cartazP: (c) => ({ cab: 0.02 + sin(c * 1.4) * 0.03, mE: [0.36, 1.02, -0.3], mD: [0.36, 1.02, 0.3], pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1] }),   // o cartaz na frente do peito
    canta: (c, a) => { const k = sin(c * 5.2 + (a.ritmo || a.r * 6)); return { y: Math.max(0, k) * 0.07, roll: k * 0.03, cab: 0.14, mD: [0.3, 1.66 + k * 0.1, 0.4], mE: [0.05, 0.9, -0.36], pD: [-0.1, -0.4, 1], pE: [-0.4, 0, -1] }; },
    tambor: (c, a) => { const f = c * 10.5, q = Math.max(0, sin(f)) * 0.2, w = Math.max(0, sin(f + PI)) * 0.2; return { lean: -0.1, roll: sin(c * 5.25) * 0.05, cab: sin(c * 5.25) * 0.08, mE: [0.4, 1.0 + q, -0.16], mD: [0.4, 1.0 + w, 0.16], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }; },
    escreve: (c) => ({ lean: -0.12, cab: -0.26, mE: [0.36, 1.04, -0.1], mD: [0.4 + sin(c * 9) * 0.015, 1.12, 0.05 + sin(c * 5) * 0.06], pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }),
    reza: (c) => ({ lean: -0.06, cab: -0.36 + sin(c * 0.9) * 0.02, mE: [0.3, 1.16, -0.035], mD: [0.3, 1.16, 0.035], pE: [-0.2, -0.7, -1], pD: [-0.2, -0.7, 1] }),   // as mãos juntas
    ceu: (c) => ({ cab: 0.34, mE: [0.1, 1.78, -0.42], mD: [0.1, 1.78, 0.42], pE: [0, -0.2, -1], pD: [0, -0.2, 1] }),
    sinal: (c, a, l) => { const Q = [[0.27, 1.62, 0], [0.24, 1.06, 0.02], [0.22, 1.26, -0.2], [0.22, 1.26, 0.22], [0.3, 1.3, 0.02]], u = lim(l / 0.42, 0, 3.999), i = Math.floor(u), k = suave((u - i) / 0.7), w = [0, 1, 2].map((q) => mix(Q[i][q], Q[i + 1][q], k)); return { cab: -0.12, mD: w, mE: [0.05, 0.82, -0.42], pD: [0, -0.9, 0.7] }; },   // o sinal da cruz: a testa, o peito, um ombro e o outro
    joelhoUm: (c) => ({ y: -0.3, lean: -0.1, cab: -0.24, lLz: 1.5, jL: -1.55, lRz: -0.1, jR: -1.62, mE: [0.42, 0.62, -0.14], mD: [0.42, 0.66, 0.02], pE: [-0.3, -0.5, -1], pD: [-0.3, -0.5, 1] }),   // um joelho no chão, os braços na coxa
    tocaGrama: (c, a, l) => { const k = suave(l / 0.4) * (1 - suave((l - 1.0) / 0.4)); return { y: -0.34 * k, lean: -0.72 * k, cab: 0.1, lLz: 1.15 * k, jL: -1.45 * k, lRz: 0.35 * k, jR: -1.3 * k, mD: [mix(0.06, 0.5, k), mix(0.73, 0.1, k), 0.3], mE: [mix(0.06, 0.3, k), mix(0.73, 0.55, k), -0.25] }; },
    chao: (c, a) => { const s = (sin(c * 1.3 + a.r * 6) + 1) / 2; return { y: -0.58, lean: -0.42 - s * 0.36, cab: -0.05, lLz: 1.53, lRz: 1.53, lLx: 0.1, lRx: -0.1, mE: [0.5, 0.42 - s * 0.14, -0.14], mD: [0.5, 0.42 - s * 0.14, 0.14], pE: [0, 0.2, -1], pD: [0, 0.2, 1] }; },   // sentado na grama, as pernas esticadas, as mãos procurando o pé
    borboleta: (c, a) => ({ y: -0.58, lean: -0.2 + sin(c * 1.2) * 0.04, lLz: 2.05, lRz: 2.05, lLx: 0.42 + sin(c * 5 + a.r * 6) * 0.05, lRx: -0.42 - sin(c * 5 + a.r * 6) * 0.05, jL: -1.24, jR: -1.24, mE: [0.42, 0.46, -0.14], mD: [0.42, 0.46, 0.14], pE: [0, 0.1, -1], pD: [0, 0.1, 1] }),
    afundo: (c, a) => { const s = Math.floor((c + a.r * 3) / 2.6) % 2, k = 0.9 + sin(c * 2.4) * 0.06, f = { y: -0.25 * k, lean: 0.02, cab: 0.04, mE: [0.1, 0.62, -0.4], mD: [0.1, 0.62, 0.4], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }; if (s) { f.lLz = 1.25 * k; f.jL = -1.3 * k; f.lRz = -0.5 * k; f.jR = -1.02 * k; } else { f.lRz = 1.25 * k; f.jR = -1.3 * k; f.lLz = -0.5 * k; f.jL = -1.02 * k; } return f; },
    frente: (c, a) => { const s = (sin(c * 1.5 + a.r * 6) + 1) / 2; return { lean: -1.0 - s * 0.22, cab: -0.1, lLz: 0.04, lRz: 0.04, mE: [0.34, 0.34 - s * 0.14, -0.12], mD: [0.34, 0.34 - s * 0.14, 0.12], pE: [0.4, 0, -1], pD: [0.4, 0, 1] }; },   // em pé, as mãos no pé
    quadril: (c, a) => { const f = c * 2.6 + a.r * 6; return { lean: sin(f) * 0.11, roll: cos(f) * 0.11, mE: [0.04, 0.9, -0.36], mD: [0.04, 0.9, 0.36], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }; },
    polichinelo: (c, a) => { const k = (1 - cos(c * 7 + (a.fase2 || 0))) / 2; return { y: Math.abs(sin(c * 7 + (a.fase2 || 0))) * 0.09, lLx: 0.03 + k * 0.34, lRx: -0.03 - k * 0.34, mE: [0.04, mix(0.72, 1.76, k), -0.44 - sin(k * PI) * 0.36], mD: [0.04, mix(0.72, 1.76, k), 0.44 + sin(k * PI) * 0.36], pE: [-0.2, 0, -1], pD: [-0.2, 0, 1] }; },
    calcanhar: (c, a) => { const f = c * 9 + a.r * 6, A = Math.max(0, sin(f)), B = Math.max(0, -sin(f)); return { y: Math.abs(sin(f)) * 0.05, lean: -0.08, jL: -1.9 * A - 0.05, jR: -1.9 * B - 0.05, lLz: -0.12 * A, lRz: -0.12 * B, mE: [-0.04, 0.86, -0.34], mD: [-0.04, 0.86, 0.34], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }; },   // o calcanhar no bumbum
    empurra: (c) => ({ lean: -0.42, cab: 0.1, lLz: 0.35, jL: -0.5, lRz: -0.25, mE: [0.54, 1.2, -0.26], mD: [0.54, 1.2, 0.26], pE: [-0.2, -0.7, -1], pD: [-0.2, -0.7, 1], y: -0.05 }),
    abraca: (c, a) => ({ lean: -0.02, cab: -0.04, roll: sin(c * 2) * 0.02, mE: [0.56, 1.42, -0.37], mD: [0.52, 0.98, 0.38], pE: [-0.1, -0.4, -1], pD: [-0.1, -0.6, 1] }),   // (9.5.0) um braço por cima do ombro e o outro na cintura do outro (as mãos ficavam dentro do peito e as cabeças se cruzavam); a distância certa é uns 0,7 m
    testa: (c) => ({ lean: -0.2, cab: -0.12, mD: [0.42, 1.44, 0.16], mE: [0.4, 1.34, -0.2], pD: [-0.1, -0.7, 1], pE: [-0.1, -0.7, -1] }),   // a mão na nuca do companheiro, testa com testa
    mala: (c) => ({ mD: [-0.16, 0.72, 0.42], mE: [0.05, 0.75, -0.44] }),
    peitoral: (c, a, l) => { const k = sin(lim(l / 0.5, 0, 1) * PI); return { y: k * 0.36, lean: 0.12 * k, cab: 0.1, mE: [-0.2, 1.0 + k * 0.3, -0.62], mD: [-0.2, 1.0 + k * 0.3, 0.62], pE: [-1, 0, 0], pD: [-1, 0, 0], jL: -k * 0.8, jR: -k * 0.8, lLz: k * 0.3, lRz: k * 0.3 }; },   // o peito no peito, no ar
    pia: (c) => { const k = (sin(c * 3.6) + 1) / 2; return { lean: -0.62, cab: -0.1, mE: [mix(0.5, 0.42, k), mix(1.02, 1.3, k), -0.09], mD: [mix(0.5, 0.42, k), mix(1.02, 1.3, k), 0.09], pE: [0, -0.2, -1], pD: [0, -0.2, 1] }; },   // a água da torneira para o rosto
    bebeP: (c, a, l) => { const k = suave((l % 2.2) / 0.4) * (1 - suave(((l % 2.2) - 1.3) / 0.4)); return { cab: 0.26 * k, lean: 0.05 * k, mD: [mix(0.2, 0.36, k), mix(0.95, 1.5, k), mix(0.3, 0.04, k)], mE: [0.04, 0.9, -0.36], pD: [-0.2, -0.8, 0.9], pE: [-0.4, 0, -1] }; },
    assobia: (c) => ({ cab: 0.04, lean: -0.04, mD: [0.38, 1.44, 0.07], mE: [0.04, 0.9, -0.36], pD: [0, -0.7, 1], pE: [-0.4, 0, -1] }),
    abracoLado: (c) => ({ lean: -0.05, cab: 0.0, vira: 0.35, mD: [-0.27, 1.3, 0.8], mE: [0.38, 1.2 + sin(c * 5) * 0.05, 0.02], pD: [0.1, -1, 0.3], pE: [-0.1, -0.8, -1] }),   // o braço no ombro de quem está à direita
    apontaE: (c) => ({ lean: -0.03, mE: [0.52, 1.3 + sin(c * 3) * 0.04, -0.2], mD: [-0.27, 1.3, 0.8], pE: [-0.2, -1, -0.4], pD: [-1, 0, 0.3] }),
    tapinha: (c, a, l) => { const k = Math.max(0, sin(l * 8)) * (l < 1.2 ? 1 : 0); return { lean: -0.05, mD: [0.46 - k * 0.06, 1.2 + k * 0.05, 0.1], mE: [0.04, 0.9, -0.36], pD: [-0.2, -0.7, 1], pE: [-0.4, 0, -1] }; },
    encosta: (c) => ({ lean: -0.34, cab: -0.02 + sin(c * 1.1) * 0.03, mE: [0.5, 0.98, -0.34], mD: [0.5, 0.98, 0.34], pE: [-0.3, 0, -1], pD: [-0.3, 0, 1] }),   // as mãos na pia, olhando para si mesmo
    cabelo: (c) => ({ lean: -0.05, cab: 0.02 + sin(c * 2) * 0.05, mD: [0.14 + sin(c * 2.4) * 0.08, 1.8, 0.2], mE: [0.3, 1.1, -0.2], pD: [0, 0, 1], pE: [-0.2, -0.8, -1] }),
    tapaRosto: (c) => { const k = Math.max(0, sin(c * 7)); return { cab: 0.04, mE: [0.26, 1.56, -0.3 - k * 0.14], mD: [0.26, 1.56, 0.3 + k * 0.14], pE: [0, -0.6, -1], pD: [0, -0.6, 1] }; },
    tocaChao: (c, a, l) => { const k = suave(l / 0.3) * (1 - suave((l - 0.72) / 0.3)); return { y: -0.36 * k, lean: -0.78 * k, cab: 0.05, lLz: 1.2 * k, jL: -1.5 * k, lRz: 0.4 * k, jR: -1.4 * k, mD: [mix(0.06, 0.54, k), mix(0.73, 0.08, k), 0.2], mE: [mix(0.06, 0.34, k), mix(0.73, 0.55, k), -0.22] }; },
    jokempo: (c, a, l) => { const u = lim(c / 2.1, 0, 2.999), i = Math.floor(u), q = (u - i) * 2.1, k = q < 1.05 ? Math.abs(sin(q / 1.05 * PI * 3)) * 0.2 : 0; return { lean: -0.06, cab: -0.1, mD: [0.42, 1.0 + k, 0.1], mE: [0.3, 0.98, -0.16], pD: [-0.3, -0.7, 0.9], pE: [-0.2, -0.8, -1] }; },
    trave: (c, a, l) => { const k = Math.max(0, sin(l * 3.2)); return { y: k * 0.44, cab: 0.2, mE: [0.06, 1.83, -0.28], mD: [0.06, 1.83, 0.28], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1], jL: -k * 0.5, jR: -k * 0.5 }; },   // o goleiro pula e bate a mão no travessão
    base: (c, a) => ({ y: -0.13, lean: -0.32, cab: 0.1, lLz: 0.62, lRz: 0.62, jL: -0.92, jR: -0.92, lLx: 0.2, lRx: -0.2, mE: [0.36, 0.86, -0.4], mD: [0.36, 0.86, 0.4], roll: sin(c * 5 + a.r * 6) * 0.05, pE: [-0.3, 0, -1], pD: [-0.3, 0, 1] }),   // o goleiro na posição
    chora: (c) => ({ lean: -0.16 + sin(c * 7) * 0.012, cab: -0.42, mE: [0.27, 1.5, -0.07], mD: [0.27, 1.5, 0.07], pE: [0.2, -0.8, -1], pD: [0.2, -0.8, 1] }),
    unhas: (c, a) => ({ lean: -0.1, cab: -0.02 + sin(c * 11) * 0.012, mE: [0.29, 1.4, -0.05], mD: [0.29, 1.38 + sin(c * 9) * 0.01, 0.06], pE: [0, -1, -0.8], pD: [0, -1, 0.8], roll: sin(c * 1.6 + a.r * 6) * 0.04 }),
    radio: (c) => ({ cab: 0.0, roll: 0.05, mD: [0.1, 1.55, 0.3], mE: [0.3, 1.1, 0.02], pD: [-0.3, -0.6, 1], pE: [0.2, -0.6, -1] }),   // o radinho no ouvido
    rege: (c) => { const f = c * 5.25; return { y: Math.abs(sin(f)) * 0.05, roll: sin(f) * 0.07, cab: 0.12, mE: [0.28, 1.5 + sin(f * 2) * 0.22, -0.5], mD: [0.28, 1.5 - sin(f * 2) * 0.22, 0.5], pE: [0, -0.3, -1], pD: [0, -0.3, 1] }; },
    danca2: (c, a) => { const f = c * 4.6 + (a.ritmo || a.r * 6), s = sin(f); return { y: -0.04 + Math.abs(s) * 0.05, roll: s * 0.1, vira: s * 0.2, cab: 0.1, lLz: 0.15 + Math.max(0, s) * 0.3, jL: -0.3 - Math.max(0, s) * 0.5, lRz: 0.15 + Math.max(0, -s) * 0.3, jR: -0.3 - Math.max(0, -s) * 0.5, mE: [0.2, 1.62 + s * 0.12, -0.46], mD: [0.2, 1.62 - s * 0.12, 0.46], pE: [0, -0.3, -1], pD: [0, -0.3, 1] }; },
    ombros: (c, a) => ({ cab: 0.0, mE: [-0.2, 1.36, -0.62], mD: [-0.2, 1.36, 0.62], pE: [0.4, -0.8, -1], pD: [0.4, -0.8, 1], roll: 0 }),   // (9.5.0) com alguém nos ombros, segurando as pernas dele por fora (antes as mãos ficavam no rosto e quem subia entrava na cabeça)
    nosOmbros: (c, a) => ({ lean: 0.02, lLz: 1.56, lRz: 1.56, lLx: 0.98, lRx: -0.98, jL: -1.62, jR: -1.62, cab: 0.08, mE: [0.12, 1.76 + sin(c * 6) * 0.04, -0.5], mD: [0.12, 1.76 - sin(c * 6) * 0.04, 0.5], pE: [-0.1, 0, -1], pD: [-0.1, 0, 1] }),
    deitado: (c) => ({ y: -0.6, lean: 1.45, lLz: 0.35 + 1.45 * 0, lRz: 0.1, jL: -0.5, jR: -0.1, mE: [0.1, 0.72, -0.7], mD: [0.1, 0.72, 0.7] }),
    arremessa: (c, a, l) => { const k = suave(l / 0.35) * (1 - suave((l - 0.5) / 0.5)); return { lean: -0.3 * k, mD: [mix(0.1, 0.5, k), mix(0.8, 1.0, k), 0.4], pD: [-0.4, 0, 1], mE: [0.1, 0.95, -0.42] }; },
    // ---- (8.12.0) as poses das cenas do Mestre de Clube: o microfone, a imprensa, a mesa, a estrada e a academia
    micFala: (c, a) => { const g = GES(c, a, 3.4), e = g.n === 1 || g.n === 3; return { lean: -0.03 + sin(c * 1.4) * 0.005, cab: sin(c * 2.1) * 0.02 - 0.02, mD: [0.41, 1.18, 0.07], pD: [-0.25, -0.45, 1], mE: ate([0.12, 0.8, -0.42], [0.38, 1.0 + g.b, -0.26], e ? g.k : 0), pE: POL_E }; },   // pergunta: o microfone na própria boca, o cotovelo dobrado, o outro braço quase quieto
    micEst: (c, a) => ({ lean: -0.07 + sin(c * 1.3) * 0.004, cab: sin(c * 1.1 + a.r * 5) * 0.02, mD: [0.53, 1.21 + sin(c * 1.2) * 0.006, 0.27], pD: [-0.2, -0.8, 1], mE: [0.12, 0.8, -0.42], pE: POL_E }),   // ouve: o braço estendido para quem responde
    micEspera: (c, a) => ({ lean: 0.01 + sin(c * 1.4 + a.r * 6) * 0.006, cab: sin(c * 0.9 + a.r * 5) * 0.03, mD: [0.41, 1.02, 0.25], pD: [-0.5, -1, 0.6], mE: [0.1, 0.78, -0.43], pE: POL_E }),
    bloco: (c, a) => { const w = Math.floor(c / 2.4 + a.r * 5) % 3 === 2 ? 0 : 1; return { lean: -0.06, cab: w ? -0.24 : 0.02, mE: [0.34, 1.05, -0.07], mD: [0.36 + w * sin(c * 11) * 0.006, 1.115, 0.05 + w * (sin(c * 13) * 0.012 + ((c * 0.5) % 1) * 0.05)], pE: [-0.2, -0.9, -1], pD: [-0.2, -0.9, 1] }; },   // anota e, de vez em quando, olha para quem fala
    blocoS: (c, a) => { const w = Math.floor(c / 2.4 + a.r * 5) % 3 === 2 ? 0 : 1; return sent({ lean: -0.16, cab: w ? -0.26 : 0.04, mE: [0.36, 0.79, -0.08], mD: [0.38 + w * sin(c * 11) * 0.006, 0.855, 0.05 + w * (sin(c * 13) * 0.012 + ((c * 0.5) % 1) * 0.05)], pE: [-0.2, -0.9, -1], pD: [-0.2, -0.9, 1] }); },
    foto: (c, a) => ({ lean: -0.05, roll: sin(c * 0.5 + a.r * 6) * 0.015, cab: -0.02, mD: [0.41, 1.5, 0.12], mE: [0.45, 1.47, -0.08], pD: [-0.2, -1, 0.8], pE: [-0.2, -1, -0.8] }),   // a câmera no olho
    ombroCam: (c, a) => ({ lean: 0.02, roll: 0.01, vira: sin(c * 0.4 + a.r * 6) * 0.02, mD: [0.33, 1.53, 0.4], mE: [0.4, 1.36, 0.08], pD: [-0.1, -1, 0.6], pE: [0, -1, -0.5] }),   // o cinegrafista: a câmera no ombro direito
    telefone: (c, a) => { const g = GES(c, a, 3.6); return { roll: 0.02, cab: sin(c * 1.9) * 0.02, mD: [0.06, 1.6, 0.41], pD: [-0.2, -0.7, 1], mE: ate(MAO_E, [0.36, 1.0 + g.b, -0.26], g.n % 2 ? g.k : 0), pE: POL_E }; },
    falaP: (c, a) => { const g = GES(c, a), d = g.n !== 2; return { lean: -0.025 + sin(c * 1.4) * 0.006, cab: sin(c * 2.2) * 0.022 + g.b, mE: [0.34, 1.05, -0.1], mD: ate([0.36, 1.06, 0.12], g.n === 3 ? [0.44, 1.2 + g.b, 0.3] : [0.42, 1.09 + g.b, 0.3], d ? g.k : 0), pE: [-0.2, -0.9, -1], pD: [-0.2, -0.8, 1] }; },   // fala com a prancheta na mão esquerda; a direita acompanha
    digita2: (c, a) => { const w = (Math.floor(c / 1.7 + a.r * 4) % 4) ? 1 : 0; return { lean: -0.08, cab: -0.14, mE: [0.42, 1.12 + w * Math.max(0, sin(c * 15)) * 0.014, -0.11], mD: [0.42, 1.12 + w * Math.max(0, sin(c * 15 + 2)) * 0.014, 0.11], pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1] }; }, musicaP: (c, a) => ({ lean: -0.01, cab: -0.05 + Math.abs(sin(c * 3.6 + a.r * 4)) * 0.09, mE: [0.1, 0.84, -0.36], mD: [0.1, 0.84, 0.36], pE: [-0.7, -0.2, -1], pD: [-0.7, -0.2, 1] }),   // de pé no balcão · as mãos no bolso, no ritmo do fone
    dor: (c) => sent({ lean: -0.32 + sin(c * 2.2) * 0.015, cab: -0.12 + sin(c * 1.1) * 0.03, jR: -0.75, lRz: 1.4, mE: [0.42, 0.62, 0.02], mD: [0.42, 0.62, 0.26], pE: [-0.3, -0.6, -1], pD: [-0.3, -0.6, 1] }),   // sentado, as duas mãos no joelho machucado
    explica: (c, a) => { const g = GES(c, a, 2.8); return { lean: -0.05, cab: sin(c * 2) * 0.02, mE: [0.36, 1.06, -0.1], mD: ate([0.36, 1.04, 0.16], g.n % 2 ? [0.44, 1.12 + g.b, 0.2] : [0.38, 1.16 + g.b, 0.04], g.k), pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }; },   // uma mão conta nos dedos da outra
    pede: (c) => ({ lean: -0.1, cab: 0.02 + sin(c * 1.7) * 0.02, mE: [0.4, 1.08 + sin(c * 2.4) * 0.008, -0.17], mD: [0.4, 1.08 + sin(c * 2.4) * 0.008, 0.17], pE: [-0.3, -0.9, -0.8], pD: [-0.3, -0.9, 0.8] }),   // as palmas para cima
    apresenta: (c) => ({ lean: 0.01, cab: 0.03 + sin(c * 1.8) * 0.02, mD: [0.3, 1.36 + sin(c * 1.2) * 0.012, 0.7], pD: [-0.2, -1, 0.3], mE: [0.1, 0.78, -0.43], pE: POL_E }),   // mostra o que está do lado direito
    levantaMao: (c) => ({ cab: 0.06, mD: [0.05, 1.79, 0.56 + sin(c * 2) * 0.015], pD: [0, -0.1, 1], mE: [0.1, 0.78, -0.43], pE: POL_E }), levantaMaoS: (c) => sent({ lean: -0.03, cab: 0.08, mD: [0.1, 1.54, 0.45 + sin(c * 2) * 0.02], pD: [0, -0.1, 1] }),
    servir: (c) => ({ cab: 0.02 + sin(c) * 0.02, mE: [0.34, 1.13, -0.34], mD: [0.1, 0.78, 0.43], pE: [-0.2, -1, -0.6], pD: POL_D }), sacola: (c, a) => ({ lean: sin(c * 1.4 + a.r * 6) * 0.008, cab: sin(c * 0.9 + a.r * 5) * 0.04, mD: [0.02, 0.715, 0.46], mE: [0.06, 0.74, -0.44] }), malaR: (c, a) => ({ lean: -0.03, cab: sin(c * 0.9 + a.r * 5) * 0.04, mD: [-0.22, 0.75, 0.44], mE: [0.06, 0.74, -0.44], pD: [-1, -0.2, 0.3] }),
    varre: (c) => { const s = sin(c * 2.6) * 0.11; return { lean: -0.17, cab: -0.2, mE: [0.36, 1.13, 0.02 + s * 0.4], mD: [0.4, 0.88, 0.13 + s], pE: [-0.2, -0.5, -1], pD: [-0.2, -0.7, 1] }; },
    mesaS: (c, a) => sent({ lean: -0.1 + sin(c * 1.3 + a.r * 6) * 0.006, cab: sin(c * 0.8 + a.r * 5) * 0.035, mE: [0.43, 0.8, -0.1], mD: [0.43, 0.8, 0.1], pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1] }), falaM: (c, a) => { const g = GES(c, a), d = g.n !== 2 && g.n !== 4, e = g.n === 1 || g.n === 4; return sent({ lean: -0.13, cab: sin(c * 2.2) * 0.022 + g.b, mE: ate([0.43, 0.8, -0.12], [0.42, 0.99 - g.b, -0.25], e ? g.k : 0), mD: ate([0.43, 0.8, 0.12], [0.42, 1.01 + g.b, 0.25], d ? g.k : 0), pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1] }); },   // atrás de uma mesa: as mãos em cima dela
    digita: (c, a) => { const w = (Math.floor(c / 1.7 + a.r * 4) % 4) ? 1 : 0; return sent({ lean: -0.12, cab: -0.08, mE: [0.44, 0.81 + w * Math.max(0, sin(c * 15)) * 0.014, -0.11], mD: [0.44, 0.81 + w * Math.max(0, sin(c * 15 + 2)) * 0.014, 0.11], pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1] }); },
    le: (c) => sent({ lean: -0.04, cab: -0.26 + sin(c * 0.6) * 0.03, mE: [0.36, 0.9, -0.17], mD: [0.36, 0.9, 0.17], pE: [-0.3, -0.9, -0.8], pD: [-0.3, -0.9, 0.8] }), videogame: (c, a) => sent({ lean: -0.2 + sin(c * 1.1 + a.r * 4) * 0.02, cab: 0.06, roll: sin(c * 0.9 + a.r * 6) * 0.03, mE: [0.36, 0.74 + sin(c * 9) * 0.004, -0.09], mD: [0.36, 0.74 + sin(c * 11) * 0.004, 0.09], pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }),
    comeS: (c, a) => { const u = (c + a.r * 5) % 4.2, k = suave((u - 0.6) / 0.6) * (1 - suave((u - 1.7) / 0.6)); return sent({ lean: -0.15 - k * 0.04, cab: -0.12 + k * 0.1, mD: ate([0.43, 0.82, 0.12], [0.43, 1.17, 0.05], k), mE: [0.42, 0.8, -0.17], pE: [-0.4, -0.6, -1], pD: [-0.3, -0.7, 1] }); },   // do prato à boca, e volta
    autografa: (c, a) => { const u = (c + a.r * 3) % 3.4, w = u < 2.2 ? 1 : 0; return sent({ lean: -0.2, cab: w ? -0.24 : 0.04, mE: [0.42, 0.8, -0.16], mD: [0.43 + w * sin(c * 9) * 0.012, 0.815, 0.02 + w * u * 0.05], pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1] }); },
    volante: (c) => { const s = sin(c * 0.8) * 0.035; return sent({ lean: -0.04, cab: sin(c * 0.5) * 0.02, mE: [0.44, 0.94 - s, -0.17], mD: [0.44, 0.94 + s, 0.17], pE: [-0.3, -0.9, -0.8], pD: [-0.3, -0.9, 0.8] }); },
    dorme: (c, a) => sent({ lean: 0.05 + sin(c * 1.1 + a.r * 6) * 0.01, roll: 0.03, cab: -0.3 + sin(c * 1.1 + a.r * 6) * 0.02, mE: [0.22, 0.68, -0.04], mD: [0.24, 0.7, 0.05], pE: [-0.3, -0.5, -1], pD: [-0.3, -0.5, 1] }),
    cama: (c, a) => ({ y: -0.6, lean: 1.5, lLz: 1.54, lRz: 1.54, jL: -0.02, jR: -0.02, cab: 0.78, mE: [-0.2, 0.36 + sin(c * 1.3) * 0.006, -0.12], mD: [-0.2, 0.36 + sin(c * 1.3) * 0.006, 0.12], pE: [0, 0.2, -1], pD: [0, 0.2, 1] }),   // deitado de costas numa cama (a.y0 = o topo do colchão); a cabeça no travesseiro
    supino: (c, a) => { const k = (1 - cos(c * 2.1 + a.r * 6)) / 2; return { y: -0.16, lean: 1.5, lLz: 1.12, lRz: 1.12, lLx: 0.3, lRx: -0.3, jL: -1.3, jR: -1.3, cab: 0.72, mE: [-0.46, mix(0.84, 1.08, k), -0.44], mD: [-0.46, mix(0.84, 1.08, k), 0.44], pE: [0.2, -0.6, -1], pD: [0.2, -0.6, 1] }; },   // deitado no banco (o topo a 0,42 m), a barra sobe e desce
    rosca: (c, a) => { const k = (1 - cos(c * 2.3 + a.r * 6)) / 2; return { lean: 0.02, cab: -0.04, mE: [mix(0.2, 0.34, k), mix(0.76, 1.16, k), -0.32], mD: [mix(0.2, 0.34, k), mix(0.76, 1.16, k), 0.32], pE: [-0.8, -0.6, -0.3], pD: [-0.8, -0.6, 0.3] }; },
    corre: (c, a) => andando((c + a.r) * 9.4, 3.1),                      // na esteira: a mesma corrida, sem sair do lugar
    bike: (c, a) => { const f = c * 5.4 + a.r * 6, s = sin(f), q = cos(f); return { y: 0.12, lean: -0.42, cab: 0.18, lLz: 1.02 + s * 0.34, jL: -1.25 + q * 0.42, lRz: 1.02 - s * 0.34, jR: -1.25 - q * 0.42, mE: [0.53, 0.8, -0.24], mD: [0.53, 0.8, 0.24], pE: [-0.4, -0.5, -1], pD: [-0.4, -0.5, 1] }; },   // (8.15.0) as mãos no guidão (antes ficavam 40 cm acima dele)
    agachaP: (c, a) => { const k = (1 - cos(c * 1.9 + a.r * 6)) / 2; return { y: -0.24 * k, lean: -0.08 - 0.34 * k, cab: 0.1, lLz: 1.25 * k, lRz: 1.25 * k, jL: -1.75 * k - 0.02, jR: -1.75 * k - 0.02, lLx: 0.12, lRx: -0.12, mE: [0.06 + 0.17 * k, 1.36 - 0.27 * k, -0.56], mD: [0.06 + 0.17 * k, 1.36 - 0.27 * k, 0.56], pE: [-0.6, -0.8, -0.6], pD: [-0.6, -0.8, 0.6] }; },   // o agachamento, com a barra nos ombros
    // ---- (8.15.0, pedido do Herick: "as animações são bem repetidas") OS GESTOS DA CONVERSA. Escritos em pé; quem está sentado usa os mesmos (sentada) e, com uma
    //   mesa na frente, as mãos passam por cima do tampo (porMesa). Quem escolhe e alterna é o mestreCenas.js
    falaUma: (c, a) => { const b = BT(c, a); return { lean: -0.04, cab: sin(c * 2.1) * 0.03 + b, mD: [0.44, 1.12 + b, 0.28 + b * 0.6], pD: [-0.3, -1, 0.6], mE: MAO_E, pE: POL_E }; },   // uma mão aberta na frente
    falaDuas: (c, a) => { const b = BT(c, a); return { lean: -0.05, cab: sin(c * 1.9) * 0.025, mE: [0.42, 1.08 - b, -0.25 - b], mD: [0.42, 1.1 + b, 0.25 + b], pE: [-0.3, -1, -0.6], pD: [-0.3, -1, 0.6] }; },   // as duas medem o tamanho da ideia
    falaAberta: (c, a) => { const b = BT(c, a); return { lean: 0.02, cab: 0.05 + b, mE: [0.28, 1.12 + b, -0.7], mD: [0.28, 1.12 + b, 0.7], pE: [-0.3, -1, -0.3], pD: [-0.3, -1, 0.3] }; },   // os braços abertos
    falaPeito: (c, a) => { const b = BT(c, a); return { lean: -0.03, cab: 0.03 + sin(c * 1.6) * 0.03, mD: [0.275, 1.13 + b * 0.4, -0.02], pD: [0.2, -0.7, 1], mE: [0.3, 0.98 - b, -0.42], pE: [-0.4, -1, -0.5] }; },   // a mão no peito: dá a palavra
    dedo: (c, a) => { const b = Math.max(0, sin(c * 4.6)) * 0.06; return { lean: -0.06 - b * 0.3, cab: -0.02 - b * 0.5, mD: [0.4, 1.3 - b, 0.3], pD: [-0.1, -1, 0.7], mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }; },   // o dedo em riste
    falaCorta: (c, a) => { const q = (c * 0.9 + a.r) % 1, k = q < 0.18 ? q / 0.18 : 1 - suave((q - 0.45) / 0.4); return { lean: -0.05 - k * 0.03, cab: -0.04 * k, mD: [0.45, 1.26 - k * 0.2, 0.17], pD: [-0.3, -1, 0.7], mE: [0.36, 1.0, -0.14], pE: [-0.2, -0.8, -1] }; },   // a mão corta o ar no compasso da frase
    falaOmbros: (c, a) => { const k = suave((sin(c * 1.7 + a.r * 6) + 0.6) / 0.8); return { lean: 0.03, roll: 0.03 * k, cab: -0.04 * k, mE: [0.3, 0.94 + k * 0.1, -0.52], mD: [0.3, 0.94 + k * 0.1, 0.52], pE: [-0.4, -1, -0.1], pD: [-0.4, -1, 0.1] }; },   // dá de ombros, as palmas para cima
    maosJuntas: (c, a) => ({ lean: -0.04, cab: -0.14 + sin(c * 1.2 + a.r * 6) * 0.05, vira: sin(c * 0.7 + a.r * 6) * 0.12, mE: [0.3, 0.95 + sin(c * 5) * 0.006, -0.05], mD: [0.31, 0.97 + sin(c * 5 + 2) * 0.006, 0.06], pE: [-0.3, -0.6, -1], pD: [-0.3, -0.6, 1] }),   // os dedos se apertam: sem jeito
    nuca: (c, a) => ({ lean: -0.02, cab: -0.08, vira: -0.1, roll: -0.02, mD: [-0.36 + sin(c * 7) * 0.012, 1.42 + sin(c * 7) * 0.02, 0.22], pD: [0.3, 0.6, 1], mE: MAO_E, pE: POL_E }),   // coça a nuca
    falaRi: (c, a) => { const k = Math.abs(sin(c * 7.5)); return { lean: 0.07 + k * 0.02, cab: 0.16 + k * 0.05, y: 0, mD: [0.27, 1.0 + k * 0.012, 0.02], pD: [0.1, -0.6, 1], mE: [0.3, 1.04 + k * 0.02, -0.5], pE: [-0.4, -1, -0.4] }; },   // ri para trás, a mão na barriga
    punho: (c, a) => { const k = Math.max(0, sin(c * 3.8 + a.r * 6)); return { lean: -0.04, cab: 0.03 + k * 0.04, mD: [0.28, 1.38 + k * 0.07, 0.48], pD: [-0.2, -1, 0.5], mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }; },   // o punho fechado: a promessa
    joia: (c) => ({ lean: -0.03, cab: 0.06, mD: [0.48, 1.2 + sin(c * 2) * 0.008, 0.24], pD: [-0.2, -1, 0.5], mE: MAO_E, pE: POL_E }),
    concorda: (c, a) => ({ lean: -0.03, cab: -0.05 + sin(c * 5.4 + a.r * 6) * 0.09 * (sin(c * 0.9 + a.r * 6) > -0.4 ? 1 : 0.15), mE: MAO_E, mD: MAO_D, pE: POL_E, pD: POL_D }),   // balança a cabeça que sim
    nega: (c, a) => ({ lean: 0.01, cab: -0.08, vira: sin(c * 4.4) * 0.26 * (sin(c * 0.8 + a.r * 6) > -0.5 ? 1 : 0.1), mE: MAO_E, mD: MAO_D, pE: POL_E, pD: POL_D }),
    olhaLado: (c, a) => ({ lean: 0.01, cab: sin(c * 0.9) * 0.04, vira: (a.r > 0.5 ? 0.7 : -0.7) * suave((sin(c * 0.55 + a.r * 9) + 0.75) / 0.5), mE: MAO_E, mD: MAO_D, pE: POL_E, pD: POL_D }),
    cochicha: (c, a) => { const s = a.r > 0.5 ? 1 : -1, H = [0.43, 1.5, 0.1 * s], N = s > 0 ? MAO_E : MAO_D, P = { lean: -0.05, roll: 0.05 * s, cab: -0.05 + sin(c * 6) * 0.015, vira: 0.75 * s }; P[s > 0 ? 'mD' : 'mE'] = H; P[s > 0 ? 'pD' : 'pE'] = [-0.1, -1, s * 0.8]; P[s > 0 ? 'mE' : 'mD'] = N; P[s > 0 ? 'pE' : 'pD'] = s > 0 ? POL_E : POL_D; return P; },   // a mão ao lado da boca, para o vizinho
    assusta: (c, a, l) => { const k = 1 - suave((l - 0.15) / 0.5) * 0.45; return { y: Math.max(0, sin(lim(l / 0.32, 0, 1) * PI)) * 0.14, lean: 0.14 * k, cab: 0.1, mE: [0.36, 1.32, -0.36], mD: [0.36, 1.32, 0.36], pE: [-0.4, -0.6, -1], pD: [-0.4, -0.6, 1] }; },   // o susto: um pulinho, as mãos na frente
    bocejo: (c) => { const k = suave(((c * 0.32) % 1) / 0.3) * (1 - suave((((c * 0.32) % 1) - 0.62) / 0.25)); return { lean: 0.06 * k, cab: 0.2 * k - 0.04, mD: ate(MAO_D, [0.42, 1.5, 0.09], k), pD: [-0.1, -1, 0.8], mE: MAO_E, pE: POL_E }; },
    espreguica: (c) => { const k = 0.8 + sin(c * 1.4) * 0.2; return { lean: 0.09 * k, cab: 0.16, roll: sin(c * 0.9) * 0.06, mE: [0.0, 1.76, -0.5], mD: [0.0, 1.8, 0.46], pE: [0, 0, -1], pD: [0, 0, 1] }; },
    coracao: (c) => ({ cab: 0.08, mE: [0.4, 1.3 + sin(c * 3) * 0.012, -0.07], mD: [0.4, 1.3 + sin(c * 3) * 0.012, 0.07], pE: [-0.1, -0.5, -1], pD: [-0.1, -0.5, 1] }),   // as mãos fazem um coração
    reverencia: (c, a, l) => { const k = suave(l / 0.6) * (1 - suave((l - 1.5) / 0.6)); return { lean: -0.62 * k, cab: -0.12 * k, mD: ate(MAO_D, [0.28, 0.86, 0.04], k), pD: [0.1, -0.5, 1], mE: MAO_E, pE: POL_E }; },
    chutaChao: (c, a) => { const q = (c * 0.7 + a.r) % 1, k = q < 0.5 ? sin(q / 0.5 * PI) : 0; return { lean: -0.05, cab: -0.36, lRz: k * 0.5 - 0.1 * (q < 0.12 ? q / 0.12 : 0), jR: -0.25 * (1 - k), mE: [0.04, 0.9, -0.36], mD: [0.04, 0.9, 0.36], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }; },   // de cabeça baixa, chuta a poeira
    carrega: (c, a) => ({ lean: 0.07, cab: 0.02, mE: [0.42, 0.98, -0.23], mD: [0.42, 0.98, 0.23], pE: [-0.5, -0.8, -0.7], pD: [-0.5, -0.8, 0.7] }),   // leva uma caixa nos braços
    rega: (c) => ({ lean: -0.1, cab: -0.2, mD: [0.44, 0.98 + sin(c * 1.6) * 0.02, 0.14], pD: [-0.3, -0.9, 0.7], mE: MAO_E, pE: POL_E }), passaPano: (c) => { const s = sin(c * 3.2); return { lean: -0.26, cab: -0.16, mD: [0.48, 1.03, 0.1 + s * 0.17], pD: [-0.2, -0.7, 1], mE: [0.3, 0.98, -0.34], pE: [-0.4, -0.7, -1] }; }, churrasca: (c) => { const k = suave((sin(c * 1.5) + 0.2) / 0.6); return { lean: -0.1, cab: -0.2, mD: [0.46, 1.12 + k * 0.08, 0.1 + k * 0.08], pD: [-0.2, -0.9, 0.8], mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }; }, comeP: (c, a) => { const u = (c + a.r * 5) % 4.4, k = suave((u - 0.5) / 0.6) * (1 - suave((u - 1.6) / 0.6)); return { lean: -0.03, cab: -0.05 + k * 0.05, mD: ate([0.38, 1.1, 0.14], [0.43, 1.47, 0.05], k), pD: [-0.2, -1, 0.8], mE: [0.36, 1.03, -0.14], pE: [-0.3, -0.9, -0.8] }; },   // rega · passa o pano no balcão · vira a carne · come de pé, o prato na outra mão
    // ---- (8.15.0) o microfone de quem espera a vez: em pé, a mão fechada no cabo, o cotovelo dobrado ao lado do corpo; o outro braço muda
    micBaixo: (c, a) => ({ lean: 0.01, cab: -0.03 + sin(c * 0.8 + a.r * 5) * 0.04, vira: sin(c * 0.5 + a.r * 6) * 0.14, mD: [0.4, 0.99, 0.31], pD: [-0.6, -0.9, 0.5], mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }), micAnota: (c, a) => ({ lean: -0.03, cab: -0.05 + sin(c * 5.2 + a.r * 6) * 0.05, mD: [0.41, 1.05, 0.28], pD: [-0.5, -0.9, 0.6], mE: MAO_E, pE: POL_E }), micLevanta: (c, a) => ({ lean: -0.02, cab: 0.06, mD: [0.4, 1.0, 0.3], pD: [-0.6, -0.9, 0.5], mE: [0.05, 1.79, -0.56 - sin(c * 2.4) * 0.03], pE: [0, -0.1, -1] }),   // com a mão na cintura · concordando · pedindo a palavra com a mão livre
    // ---- (8.15.0) atrás de uma mesa (o tampo a 0,75): as mãos sempre por cima dela
    falaMaca: (c, a) => { const b = BT(c, a); return Object.assign(PO.maca(c, a), { lean: 0.04, cab: -0.04 + b, mD: [0.4, 1.32 + b, 0.26], pD: [-0.3, -1, 0.6] }); }, macaTriste: (c, a) => Object.assign(PO.maca(c, a), { lean: -0.12, cab: -0.4 + sin(c * 1.1) * 0.03, mE: [0.28, 1.08, -0.18], mD: [0.28, 1.08, 0.18], pE: [-0.6, -0.4, -1], pD: [-0.6, -0.4, 1] }), macaFeliz: (c, a) => Object.assign(PO.maca(c, a), { lean: 0.02, cab: 0.1, mD: [0.26, 1.58 + Math.max(0, sin(c * 4)) * 0.06, 0.5], pD: [-0.2, -1, 0.5] }),   // sentado na maca, com as pernas esticadas: fala, fica para baixo, comemora
    blocoOlha: (c, a) => Object.assign(PO.bloco(0, a), { lean: -0.05, cab: 0.02 + sin(c * 4.6 + a.r * 6) * 0.05, mE: [0.34, 1.05, -0.07], mD: [0.36, 1.12, 0.09] }), blocoMao: (c, a) => ({ lean: -0.02, cab: 0.07, mE: [0.34, 1.05, -0.07], pE: [-0.2, -0.9, -1], mD: [0.1, 1.8, 0.45 + sin(c * 2.2 + a.r * 6) * 0.02], pD: [0, -0.1, 1] }), blocoCoch: (c, a) => ({ lean: -0.05, cab: -0.04 + sin(c * 5) * 0.02, vira: 0.75, roll: 0.05, mE: [0.34, 1.05, -0.07], pE: [-0.2, -0.9, -1], mD: [0.43, 1.5, 0.1], pD: [-0.1, -1, 0.8] }),   // com o bloco na mão: olha para quem fala · levanta a caneta · comenta com o vizinho
    micFalaB: (c, a) => { const b = BT(c, a); return Object.assign(PO.micFala(0, a), { cab: sin(c * 2.1) * 0.02, mE: [0.44, 1.12 + b, -0.28], pE: [-0.3, -1, -0.6] }); }, micFalaC: (c, a) => Object.assign(PO.micFala(0, a), { cab: sin(c * 1.9) * 0.03, roll: 0.02, mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }), micFalaD: (c, a) => { const k = Math.max(0, sin(c * 3.6)); return Object.assign(PO.micFala(0, a), { lean: -0.06, cab: -0.02 - k * 0.03, mE: [0.4, 1.28 - k * 0.05, -0.34], pE: [-0.1, -1, -0.7] }); },   // pergunta com a mão livre aberta · na cintura · com o dedo em riste
    cruzaM: (c, a) => sent({ lean: -0.12, cab: sin(c * 0.9 + a.r * 5) * 0.04, mE: [0.44, 0.87, -0.055], mD: [0.45, 0.885, 0.06], pE: PM_E, pD: PM_D }), apoiaM: (c, a) => sent({ lean: -0.17 + sin(c * 1.2 + a.r * 6) * 0.006, cab: 0.04 + sin(c * 0.8 + a.r * 5) * 0.04, mE: [0.43, 0.86, 0.02], mD: [0.36, 0.875, -0.02], pE: PM_E, pD: PM_D }),   // os dedos cruzados · um antebraço na frente do outro
    microM: (c, a, l) => { const k = suave(l / 0.4) * (1 - suave((l - 1.7) / 0.45)); return sent({ lean: -0.12 - k * 0.1, cab: -0.08 * k, mD: ate([0.43, 0.86, 0.17], [0.53, 0.97 + sin(c * 6) * 0.012 * k, 0.1], k), mE: [0.43, 0.86, -0.17], pE: PM_E, pD: PM_D }); }, aguaM: (c, a, l) => { const k = suave((l - 0.5) / 0.5) * (1 - suave((l - 1.9) / 0.5)); return sent({ lean: -0.1 + k * 0.08, cab: 0.16 * k, mD: ate([0.44, 0.885, 0.24], [0.43, 1.17, 0.06], k), mE: [0.42, 0.86, -0.18], pE: PM_E, pD: [-0.2, -0.7, 1] }); },   // ajeita o microfone · bebe água
    bateM: (c, a, l) => { const q = l % 1.9, k = q < 0.28 ? suave(q / 0.28) : q < 0.4 ? 1 - (q - 0.28) / 0.12 : 0; return sent({ lean: -0.16, cab: 0.02 - (q > 0.4 && q < 0.6 ? 0.06 : 0), mD: [0.44, 0.86 + k * 0.24, 0.2], mE: [0.43, 0.86, -0.17], pE: PM_E, pD: PM_D }); }, bracosM: (c, a) => sent({ lean: 0.05, cab: -0.02 + sin(c * 0.8 + a.r * 5) * 0.05, mE: [0.27, 0.9, 0.12], mD: [0.31, 0.95, -0.12], pE: [0.1, -0.3, -1], pD: [0.1, -0.3, 1] }),   // bate na mesa · os braços cruzados, encostado na cadeira
  };
  // o passo: f é a distância andada x 5,28. A perna de apoio não sai do chão (o quadril desce o tanto que a perna aberta encurta).
  function andando(f, v) {
    if (v > 2) {                                                         // (8.4.0) correndo: o corpo para a frente, os cotovelos dobrados, o joelho sobe e o calcanhar vem atrás
      const s = sin(f), c = cos(f), k = lim((v - 2) / 3, 0, 1), A = 0.62 + k * 0.24;
      return { y: Math.abs(c) * (0.05 + k * 0.04) - 0.03, lean: -0.1 - k * 0.12, roll: s * 0.02, vira: 0, lLz: A * s + 0.12, lRz: -A * s + 0.12, jL: -0.3 - 1.1 * Math.max(0, c), jR: -0.3 - 1.1 * Math.max(0, -c),
        mE: [0.16 - s * 0.3, 1.02 - s * 0.1, -0.32], mD: [0.16 + s * 0.3, 1.02 + s * 0.1, 0.32], pE: [-0.8, -0.5, -0.4], pD: [-0.8, -0.5, 0.4], cab: 0.05 };
    }
    const A = lim(0.3 + v * 0.09, 0.3, 0.55), s = sin(f), c = cos(f), b = A * 0.62;
    return { y: -0.73 * (1 - cos(A * s)) * 0.8, lean: -0.02 - v * 0.02, roll: s * 0.012, lLz: A * s, lRz: -A * s, jL: -0.95 * Math.max(0, c) * (v > 0.3 ? 1 : 0.4) - 0.02, jR: -0.95 * Math.max(0, -c) * (v > 0.3 ? 1 : 0.4) - 0.02,
      mE: [0.06 - b * s * 0.52, 0.75 + Math.abs(s) * 0.02, -0.42], mD: [0.06 + b * s * 0.52, 0.75 + Math.abs(s) * 0.02, 0.42], pE: [-1, -0.1, -0.4], pD: [-1, -0.1, 0.4] };
  }
  const NUM = ['uma', 'y', 'lean', 'roll', 'lLz', 'lRz', 'lLx', 'lRx', 'jL', 'jR', 'cab', 'vira'], VET = ['mE', 'mD', 'pE', 'pD'];
  function misturar(A, B, k) { const o = {}; for (const n of NUM) o[n] = mix(A[n], B[n], k); for (const n of VET) o[n] = [0, 1, 2].map((i) => mix(A[n][i], B[n][i], k)); return o; }
  // (8.15.0) com uma mesa na frente, o cotovelo sobe de lado até o antebraço passar inteiro por cima da beirada (q = a mão no espaço do corpo; p = o polo da pose)
  const SOBE = [[-0.3, 0.3, 1], [-0.1, 0.9, 1], [-0.8, 0.9, 1], [0.1, 1.4, 0.8], [-0.5, 2, 0.4]];
  const POLO = [0, 0, 0];
  function desviaCotovelo(T, lado, q, p, c, s, H) {
    const vai = (o) => { POLO[0] = o[0] * c + o[1] * s; POLO[1] = -o[0] * s + o[1] * c; POLO[2] = o[2]; const r = ikF(lado, q, POLO), ex = 0.3 * cos(r[1]) * sin(r[0]), ey = 1.27 - 0.3 * cos(r[1]) * cos(r[0]) - 0.74, chao = (X, Yy) => [X * c - Yy * s, X * s + Yy * c + H], E = chao(ex, ey), M = chao(q[0], q[1] - 0.74), y0 = T.h + 0.102; if (M[1] < T.h - 0.05 && M[0] < T.b) return 1; if (E[0] >= T.b - 0.09) return E[1] - y0; if (M[0] <= T.b - 0.09) return 1; return E[1] + (M[1] - E[1]) * (T.b - 0.09 - E[0]) / (M[0] - E[0]) - y0; };
    if (vai(p) >= 0) return p; let melhor = p, v0 = -9; for (const L of SOBE) for (const k of [0.5, 1]) { const o = [mix(p[0], L[0], k), mix(p[1], L[1], k), mix(p[2], L[2] * lado, k)], v = vai(o); if (v >= 0) return o; if (v > v0) { v0 = v; melhor = o; } } return melhor;
  }
  // (8.15.0) O BRAÇO QUE NÃO ENTRA NO PRÓPRIO CORPO (a.limpo): 4 pontos do antebraço e da mão contra a caixa da cabeça (que gira com ela) e a do tronco; se algum entra, a mão sai o tanto que falta,
  //   pelo lado mais perto. Só contas, sem objeto da cena. As cenas do Mestre de Clube ligam; a abertura da partida continua como estava
  const foraDoCorpo = Corpo.fora;                                         // (9.5.0) idem
  // põe a pose no boneco (a = { m, x, z, ang, y0 })
  function vestirPose(a, P) {
    const m = a.m, L = P.lean, s = sin(L), c = cos(L), H = 0.74 + P.y;
    m.raiz.position.set(a.x, (a.y0 || 0) + P.y * (a.esc || 1), a.z); m.raiz.rotation.set(P.roll, -a.ang, 0);
    m.corpo.rotation.set(0, 0, L); m.corpo.position.set(0.74 * s, 0.74 * (1 - c), 0);
    m.pernaE.rotation.set(P.lLx, 0, P.lLz - L); m.pernaD.rotation.set(P.lRx, 0, P.lRz - L);
    usarJoelhos(m, P.jL || -0.001, P.jR || -0.001);
    const pulo = P.y * suave((P.y + 0.2) / 0.1), mao = (b, lado, w, p) => { const y = w[1] + pulo - H, g = () => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c, p[2]]; let q = [w[0] * c + y * s, 0.74 - w[0] * s + y * c, w[2]]; const li = () => { if (a.limpo) q = foraDoCorpo(lado, q, g(), (P.cab - L * 0.55) || 0.001, P.vira, m.cabeca.position.y, a.viz, { s, c, H }); if (a.limpo && a.viz) q = foraDoCorpo(lado, q, g(), (P.cab - L * 0.55) || 0.001, P.vira, m.cabeca.position.y); }; li(); if (a.mesa) { p = desviaCotovelo(a.mesa, lado, q, p, c, s, H); li(); for (let n = 0; n < 2; n++) { const r = ikF(lado, q, g()), E = -0.3 * cos(r[1]) * cos(r[0]) + 0.53, ex = 0.3 * cos(r[1]) * sin(r[0]), Ey = ex * s + E * c, Yq = q[1] - 0.74, My = q[0] * s + Yq * c, Mx = q[0] * c - Yq * s, falta = a.mesa.h + 0.092 + 0.1 * Math.max(0, (Ey - My) / 0.27) - (My + H); if (Mx < a.mesa.b - 0.1 || falta <= 0 || My + H < a.mesa.h - 0.16) break; q[0] += falta * s; q[1] += falta * c; } } const r = ikF(lado, q, g()); b.rotation.set(r[1], 0, r[0]); usarCotovelo(b, r[2] || 0.001, r[3] || 0.001); if (a.maos) { const M = a.maos[lado < 0 ? 0 : 1], Yq = q[1] - 0.74; M[0] = q[0] * c - Yq * s; M[1] = q[0] * s + Yq * c + 0.74; M[2] = q[2]; } };   // (9.5.0) a.maos: onde as mãos ficaram de verdade (no chão do boneco), para a taça ir junto
    mao(m.bracoE, -1, P.mE, P.pE); mao(m.bracoD, 1, P.mD, P.pD);
    usarCabeca(m, (P.cab - L * 0.55) || 0.001); m.cabeca.rotation.y = -P.vira;
  }
  // ================================================================== (8.15.0) A MESMA POSE, SENTADO OU EM PÉ. O tronco, a cabeça e as mãos vêm da pose; as pernas, do assento
  const CHAO_S = new Set(['chao', 'borboleta', 'deitado', 'cama', 'supino', 'agacha', 'ajoelha', 'joelhoUm', 'tocaGrama', 'tocaChao', 'cuida', 'pia', 'frente', 'afundo', 'agachaP', 'coxa', 'nosOmbros', 'bike', 'corre', 'base']);   // poses que só existem com o corpo todo: sentado, elas viram "joelhos"
  const colo = (m, lado) => (m[1] < 0.92 && m[0] < 0.2 ? [0.27, 0.6, lado * 0.2] : [m[0], m[1] - 0.27, m[2]]);
  // devolve o nome da pose adaptada: 'bravo' -> 'bravo~s'. Nasce uma vez só e fica guardada em PO
  function adaptar(nome, sentado) {
    const ch = nome + (sentado ? '~s' : '~p'); if (PO[ch]) return ch; if (!PO[nome] || sentado && CHAO_S.has(nome)) return sentado ? 'joelhos' : 'parado'; const f = PO[nome];
    PO[ch] = sentado ? (c, a, l) => { const P = Object.assign({}, BASE, f(c, a, l)); return sent({ lean: lim(P.lean, -0.4, 0.14) - 0.06, roll: P.roll, cab: P.cab, vira: P.vira, mE: colo(P.mE, -1), mD: colo(P.mD, 1), pE: P.pE, pD: P.pD }); }
      : (c, a, l) => { const P = Object.assign({}, BASE, f(c, a, l)), m = (w, lado) => (w[1] < 0.66 ? [0.07, 0.75, lado * 0.43] : [w[0], w[1] + 0.27, w[2]]); return { lean: P.lean * 0.5, roll: P.roll, cab: P.cab, vira: P.vira, mE: m(P.mE, -1), mD: m(P.mD, 1), pE: P.pE, pD: P.pD }; }; return ch;
  }
  // A MESA NA FRENTE (a.mesa = { b: a distância do quadril até a beirada, h: a altura do tampo }): a mão que cairia no colo ou dentro do tampo vai para cima dele, e o
  //   cotovelo abre para o lado até o antebraço inteiro passar por cima da beirada. Vale para qualquer pose e também no meio da passagem de uma pose para a outra
  const FOLGA = 0.122;
  function porMesa(T, P) {
    const y0 = T.h + FOLGA; P.lean = Math.max(P.lean, -0.17); for (const [m, s] of [['mE', -1], ['mD', 1]]) { let w = P[m]; if (w[0] < 0.3 && w[1] < T.h - 0.1 && T.b > 0.34) { P[m] = [Math.min(w[0], T.b - 0.22), w[1] - 0.02, w[2]]; continue; } if (w[1] < y0 + 0.02 || w[0] < 0.12 && w[1] < y0 + 0.12) { const x = Math.max(w[0], Math.min(0.46, T.b + 0.17)), f = suave((x - w[0]) / 0.2), z = Math.abs(w[2]) > 0.36 ? s * 0.28 : w[2]; w = [x, Math.max(w[1], y0 + 0.004), mix(w[2], z, f)]; } P[m] = w; }
    return P;
  }
  // tira a pose da cena (os técnicos voltam para o jogo de verdade)
  function soltar(m) { m.corpo.position.set(0, 0, 0); m.corpo.rotation.set(0, 0, 0); m.raiz.rotation.set(0, m.raiz.rotation.y, 0); m.raiz.position.y = 0; m.cabeca.rotation.y = 0; for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD]) p.rotation.set(0, 0, 0); usarJoelhos(m, 0, 0); usarCotovelos(m, 0, 0); usarCabeca(m, 0); }

  // ================================================================== (9.5.0, pedido do Herick: "tem muitas cenas de personagem se atravessando") CADA UM NO SEU LUGAR
  //   Os atores de uma cena se conhecem (a.grupo = a lista deles). A cada quadro, antes de vestir a pose, quem está perto demais é afastado: quem anda desvia de quem está parado, os
  //   dois cedem quando os dois andam (ou os dois estão parados), e quem está sentado não sai do assento. Tudo é conta do instante (nada fica guardado): pausar, pular e filmar dão o
  //   mesmo quadro. a.preso = este ninguém empurra (está no colo, no ar, no lugar marcado) · a.colado = [quem pode encostar nele] · a.levado = { a, de, ate }: nos ombros de alguém
  const CORPO_X = 0.3, CORPO_Z = 0.45, raioNo = (ang, ux, uz) => { const c = cos(ang), s = sin(ang), f = ux * c + uz * s, l = -ux * s + uz * c; return CORPO_X * CORPO_Z / Math.sqrt(CORPO_Z * CORPO_Z * f * f + CORPO_X * CORPO_X * l * l); };
  const sentada = (k, a) => { if (k._s == null) { let P = {}; try { P = (PO[k.pose] || PO.parado)(0, a, 9); } catch (e) { /* pose que precisa de mais coisas */ } k._s = !k.pts && ((P.lLz || 0) > 1.2 && (P.lRz || 0) > 1.2 || (P.y || 0) < -0.3) ? 1 : 0; } return k._s; };
  function lugares(G, tt) {
    const N = []; for (const b of G) { b._tR = tt; b._dx = b._dz = 0; if (b.some && b.some(tt)) continue; if (b.levado && tt >= b.levado.de && !(tt >= b.levado.ate)) continue; const L = b.lugarEm(tt), M = b.move ? b.move(tt) : null, e = b._e || (b._e = { b }); e.x = L.x + (M ? M[0] : 0); e.z = L.z + (M ? M[2] * (b.mz || 1) : 0); e.y = (b.y0 || 0) + (M ? M[1] : 0); e.ang = L.ang; e.v = L.v; e.es = b.esc || b.m.raiz.scale.x || 1; e.p = b.preso === true || typeof b.preso === 'function' && b.preso(tt) || !L.v && sentada(L.k, b) ? 0 : L.v > 0.1 ? 1 : 0.12; e.ox = e.x; e.oz = e.z; N.push(e); }
    for (let n = 0; n < 4; n++) { let mexeu = 0; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const A = N[i], B = N[j], w = A.p + B.p; if (!w || Math.abs(A.y - B.y) > 0.9) continue; let dx = B.x - A.x, dz = B.z - A.z, d = Math.sqrt(dx * dx + dz * dz); if (d > 1.05) continue; if (A.b.colado && A.b.colado.includes(B.b) || B.b.colado && B.b.colado.includes(A.b)) continue; if (d < 0.02) { dx = 0.02; dz = 0.01; d = 0.0224; } const ux = dx / d, uz = dz / d, falta = raioNo(A.ang, ux, uz) * A.es + raioNo(B.ang, ux, uz) * B.es - d; if (falta <= 0.004) continue; mexeu = 1; const k = falta / w; A.x -= ux * k * A.p; A.z -= uz * k * A.p; B.x += ux * k * B.p; B.z += uz * k * B.p; } if (!mexeu) break; }
    for (const e of N) { e.b._dx = e.x - e.ox; e.b._dz = e.z - e.oz; }
  }
  // os vizinhos de a, no espaço dele (para a mão não entrar neles). A inclinação é a do quadro anterior de cada um
  function vizinhos(a, tt) {
    const L = a._viz || (a._viz = []); L.length = 0; const c = cos(a.ang), s = sin(a.ang); let n = 0;
    for (const b of a.grupo) { if (b === a || n > 4 || !b.m.raiz.visible || b._tR !== tt || a.levado && a.levado.a === b || b.levado && b.levado.a === a) continue; const e = b._e; if (!e) continue; const dx = e.x - a.x, dz = e.z - a.z; if (dx * dx + dz * dz > 2.1 || Math.abs((b.y0 || 0) - (a.y0 || 0)) > 1.3) continue;
      const V = (a._vz || (a._vz = []))[n] || (a._vz[n] = new Float64Array(8)), f = b.ang - a.ang; V[0] = dx * c + dz * s; V[1] = -dx * s + dz * c; V[2] = cos(f); V[3] = sin(f); V[4] = e.y - (a.y0 || 0); V[5] = b._lean || 0; V[6] = b._Py || 0; V[7] = e.es; L.push(V); n++; }
    return n ? L : null;
  }
  // a mão de cada um fica do seu lado: ela para um pouco antes do meio do caminho até o vizinho (dois braços no alto, lado a lado, não se cruzam). Quem toca no outro de propósito
  //   (o abraço, o aperto de mão, a roda) não entra nesta conta, nem quem segura uma coisa com as mãos; a.toca = true também tira
  const TOCA = new Set(['abraca', 'testa', 'toca', 'aperto', 'ombro', 'centro', 'roda', 'ombro2', 'foto1', 'abracoLado', 'apontaE', 'tapinha', 'cuida', 'ombros', 'nosOmbros', 'empurra', 'joga', 'maoBaixa', 'ajoelha', 'sacode', 'segura', 'carregaBalde', 'balde', 'estende', 'peitoral', 'agacha', 'relogio', 'escreve', 'luvas', 'prancheta', 'reza', 'voa', 'peixinho', 'frente', 'chao', 'cachecol', 'cartaz', 'cartazP', 'pegaFaixa', 'micFala', 'micEst', 'tacaPeito', 'tacaBeijo', 'tacaBaixo', 'tacaAlto', 'tacaOmbros']);
  const ROSTO = new Set(['chora', 'chora2', 'maosRosto', 'unhas', 'cabeca', 'tapaRosto', 'foto', 'ombroCam', 'reverencia']);   // com as mãos no rosto a cabeça não vira para acompanhar ninguém
  function meuEspaco(a, P) {
    if (a.toca || a.segs || a.maos || TOCA.has(nomePose(a))) return;
    for (const V of a.viz) { const d = Math.sqrt(V[0] * V[0] + V[1] * V[1]) || 1, ux = V[0] / d, uz = V[1] / d, lim1 = d / 2 - 0.16; for (const w of [P.mE, P.mD]) { const k = w[0] * ux + w[2] * uz - Math.max(w[1] > 1.15 ? 0.43 : 0.3, lim1); if (k > 0) { w[0] -= ux * k; w[2] -= uz * k; } } }
  }
  // ================================================================== O ATOR
  let nAtor = 0;
  function ator(m, x, z, ang, op) {
    const a = Object.assign({ m, x, z, ang, y0: 0, r: ((++nAtor * 0.618034) % 1), atos: [], olho: null, limpo: true }, op || {});   // (9.5.0) limpo vale para todas as cenas (antes, só para as do Mestre de Clube)
    a.atos.push({ t0: -9, x, z, ang0: ang, ang, pose: 'parado' });
    const ultimo = (tt) => { let i = a.atos.length - 1; while (i > 0 && a.atos[i].t0 > tt) i--; return i; };
    function lugar(k, tt) {                                              // onde ele está no ato k (posição, direção, passo)
      const l = Math.max(0, tt - k.t0);
      if (!k.pts) return { x: k.x, z: k.z, ang: k.ang0 + difAng(k.ang0, k.ang) * suave(l / 0.4), f: 0, v: 0 };
      let d = k.v * Math.max(0, l - 0.05), x0 = k.x, z0 = k.z, at = k.ang0, ant = k.ang0, andou = 0;
      for (const [px, pz] of k.pts) {
        const dx = px - x0, dz = pz - z0, q = Math.hypot(dx, dz); ant = at; if (q > 0.01) at = Math.atan2(dz, dx);
        if (d <= q) { const vir = suave(Math.min(1, (d + 0.05) / 0.35)); return { x: x0 + dx * (q ? d / q : 0), z: z0 + dz * (q ? d / q : 0), ang: ant + difAng(ant, at) * vir, f: (andou + d) * (k.v > 2 ? 3.7 : 5.28), v: k.v }; }
        d -= q; andou += q; x0 = px; z0 = pz;
      }
      return { x: x0, z: z0, ang: at + difAng(at, k.ang == null ? at : k.ang) * suave(d / k.v / 0.4), f: andou * (k.v > 2 ? 3.7 : 5.28), v: 0, fim: d / k.v };
    }
    // (8.15.0) a.guia(tt): quem está num jogo de verdade (os esportes das cenas) diz onde está a cada instante: { x, z, ang, f (distância x 5,28 ou 3,7), v, P (a pose) ou pose (o nome), y0 }
    function guiado(tt) { const g = a.guia(tt), L = { x: g.x, z: g.z, ang: g.ang, f: g.f || 0, v: g.v || 0 }; let P = g.P ? Object.assign({}, BASE, g.P) : L.v > 0.2 ? Object.assign({}, BASE, andando(L.f, L.v)) : Object.assign({}, BASE, (PO[g.pose] || PO.parado)(tt, a, g.l == null ? 9 : g.l)); if (g.mis) P = misturar(Object.assign({}, BASE, g.mis[0]), P, g.mis[1]); if (g.y0 != null) a.y0 = g.y0; return { L, P }; }
    function poseDe(k, tt) {
      const L = lugar(k, tt); let P;
      if (k.pts && !L.fim) P = Object.assign({}, BASE, andando(L.f, L.v));
      else { P = Object.assign({}, BASE, (PO[k.pose] || PO.parado)(tt, a, tt - k.t0)); if (k.pts && L.fim < 0.3) P = misturar(Object.assign({}, BASE, andando(L.f, k.v > 2 ? k.v : 0.5)), P, suave(L.fim / 0.3)); }
      return [L, P];
    }
    a.em = (tt) => { if (a.guia) return guiado(tt); const i = ultimo(tt), k = a.atos[i]; let [L, P] = poseDe(k, tt); const l = tt - k.t0; if (i > 0 && l < 0.35) P = misturar(poseDe(a.atos[i - 1], tt)[1], P, suave(l / 0.35)); return { L, P }; };
    a.lugarEm = (tt) => { if (a.guia) { const g = a.guia(tt); return { x: g.x, z: g.z, ang: g.ang, v: g.v || 0, k: { pose: g.pose || 'parado', _s: 0 } }; } const k = a.atos[ultimo(tt)], L = lugar(k, tt); L.k = k; return L; };
    a.faz = (tt, pose, ang) => { const L = a.em(tt).L; a.atos.push({ t0: tt, x: L.x, z: L.z, ang0: L.ang, ang: ang == null ? L.ang : ang, pose }); return a; };
    a.anda = (tt, pts, v, ang, pose) => { const L = a.em(tt).L; let q = 0, x0 = L.x, z0 = L.z; for (const [px, pz] of pts) { q += Math.hypot(px - x0, pz - z0); x0 = px; z0 = pz; } a.atos.push({ t0: tt, x: L.x, z: L.z, ang0: L.ang, ang, pts, v: v || 1.35, pose: pose || 'parado' }); return tt + 0.05 + q / (v || 1.35); };   // devolve a hora em que chega
    a.para = (b) => Math.atan2(b.z - a.z, b.x - a.x);                     // a direção para olhar de frente para b
    a.quadro = (tt) => {
      const { L, P } = a.em(tt); a.x = L.x; a.z = L.z; a.ang = L.ang; const lv = a.levado && tt >= a.levado.de && !(tt >= a.levado.ate) ? a.levado : null;
      if (a.grupo) { if (a._tR !== tt) lugares(a.grupo, tt); if (!lv && a._dx != null) { a.x += a._dx; a.z += a._dz; } }
      if (lv) { const b = lv.a, eb = b.m.raiz.scale.x || 1, ea = a.m.raiz.scale.x || 1, d = 0.27 * eb + 0.175 * ea, Pb = b._Py || 0; a.ang = b.ang + (lv.gira || 0); a.x = b.x - cos(b.ang) * d; a.z = b.z - sin(b.ang) * d; a.y0 = (b.y0 || 0) + Pb * eb + 1.34 * eb + 0.1 * ea - 0.74 * ea + (ea < 0.9 ? 0.68 - 0.62 * ea : 0) * eb; if (lv.sobe && tt < lv.de + lv.sobe) { const p0 = lv.p0 || (lv.p0 = a.lugarEm(lv.de - 0.02)), k = (tt - lv.de) / lv.sobe, ky = suave(Math.min(1, k * 1.5)), kx = suave(Math.max(0, (k - 0.35) / 0.65)); a.x = mix(p0.x, a.x, kx); a.z = mix(p0.z, a.z, kx); a.y0 = mix((b.y0 || 0), a.y0, ky); } }   // (9.5.0) nos ombros: o quadril fica atrás da cabeça de quem carrega, na altura do ombro; lv.sobe = segundos para subir (primeiro para cima, depois para dentro). A criança pequena senta um pouco mais alto, para o rosto aparecer
      const o = typeof a.olho === 'function' ? a.olho(tt) : a.olho;
      const alvo = o && !L.v && !ROSTO.has(nomePose(a)) ? lim(difAng(a.ang, Math.atan2(o.z - a.z, o.x - a.x)), -1.05, 1.05) : 0; a._vira = a._vira == null || a._tt == null || tt < a._tt ? alvo : a._vira + (alvo - a._vira) * (1 - Math.exp(-7 * Math.min(0.2, tt - a._tt))); a._tt = tt;
      P.vira = lim((P.vira || 0) + a._vira, -1.25, 1.25); if (a.mesa) porMesa(a.mesa, P); if (a.sobre) a.sobre(P, tt, L); a._lean = P.lean; a._Py = P.y; if (a.grupo && (a.viz = vizinhos(a, tt))) meuEspaco(a, P); vestirPose(a, P); if (a.segs) levar(a); if (a.depois) a.depois(tt, P);
    };
    return a;
  }

  // ================================================================== OS OBJETOS DE MÃO (o eixo deles atravessa o punho, nunca em linha com o braço)
  const malha = (f, mat) => { const L = new Lote(); L.cx = []; f(L);   // (8.23.0) cx: as peças de cada objeto não disputam o mesmo plano (Lote.semDisputa)
    return L.malha(mat || MAT_CORES); };
  const naMao = (a, lado, o, x, y, z, rx, ry, rz) => { o.position.set(x || 0, -0.27 + (y || 0), z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); (lado < 0 ? a.m.bracoE : a.m.bracoD).cotovelo.add(o); return o; };
  // (8.12.0) O QUE A MÃO LEVA, na posição do CORPO: o objeto vai para o meio do punho fechado a cada quadro, mas aponta para onde a ação pede (o microfone para a boca,
  //   o bloco deitado, a bandeja reta), e não para onde o antebraço vai. lado 1 = direita. off = [frente, altura, lado]; rot = [x, y, z]; alvo = o ator para quem o eixo +y aponta
  const nomePose = (a) => { const u = a.atos[a.atos.length - 1]; return u.nome || u.pose; };   // (8.15.0) sem o sufixo da pose adaptada (~s, ~p)
  const _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _sU = new THREE.Vector3(0, 1, 0);
  function segura(a, lado, o, off, rot, op) { const s = Object.assign({ lado, o, off: off || [0, 0, 0] }, op || {}); if (rot) o.rotation.set(rot[0], rot[1], rot[2]); a.m.raiz.add(o); (a.segs = a.segs || []).push(s); return s; }
  function levar(a) {
    const R = a.m.raiz; R.updateMatrixWorld(true);
    const po = nomePose(a); for (const s of a.segs) {
      if (s.so) { s.o.visible = s.so.has(po); if (!s.o.visible) continue; } if (s.fixo) continue;
      const c = (s.lado < 0 ? a.m.bracoE : a.m.bracoD).cotovelo; _s1.set(0, -0.27, 0); R.worldToLocal(c.localToWorld(_s1));
      if (s.mira) { const q = s.mira(a); if (q && q.m) { const h = q.m.cabecaLigada ? q.m.cabeca : q.m.raiz; _s2.set(0.36, h === q.m.raiz ? 1.47 : 0.11, 0); R.worldToLocal(h.localToWorld(_s2)); _s2.sub(_s1); const p = Math.hypot(_s2.x, _s2.z); if (q !== a) { const w = Math.max(0.001, p); _s2.set(_s2.x / w * 0.36, 0.93, _s2.z / w * 0.36); } _s2.normalize(); } else _s2.set(0.3, 1, -0.12).normalize(); s.o.quaternion.setFromUnitVectors(_sU, _s2); s.o.position.copy(_s1).addScaledVector(_s2, -0.1); }
      else s.o.position.set(_s1.x + s.off[0], _s1.y + s.off[1], s.meio ? 0 : _s1.z + s.off[2]);
    }
  }
  // O MICROFONE: o cabo por dentro do punho, o cubo da emissora e a espuma do lado do polegar. a.mic.alvo = quem responde (na pose micEst); nas outras, a própria boca
  function microfone(a, cor, cor2) {
    const o = malha((L) => { L.caixa(0.04, 0.2, 0.04, 0x1c1c1f, 0, 0.1, 0); L.caixa(0.046, 0.02, 0.046, 0x5a5e66, 0, 0.012, 0); L.caixa(0.09, 0.08, 0.09, hexDe(cor || '#3a5a8a'), 0, 0.24, 0); L.caixa(0.093, 0.026, 0.093, hexDe(cor2 || '#f2f2ee'), 0, 0.24, 0); L.caixa(0.07, 0.07, 0.07, 0x34363c, 0, 0.315, 0); L.caixa(0.05, 0.014, 0.05, 0x50545c, 0, 0.356, 0); });
    const mic = { alvo: null }; a.mic = mic; mic.s = segura(a, 1, o, null, null, { mira: (q) => { const po = nomePose(q); return po === 'micEst' ? mic.alvo || null : po.startsWith('micFala') ? q : null; } }); return mic;
  }
  // (os outros objetos de mão das cenas do Mestre) o bloco e a caneta · a câmera de foto · a câmera de ombro · o celular · a bandeja · a sacola · a mala de rodinha
  const COISA = {
    bloco: (a) => { segura(a, -1, malha((L) => { L.caixa(0.2, 0.018, 0.15, 0xf4f0dc, 0.03, 0, 0); L.caixa(0.03, 0.026, 0.15, 0xc8202e, 0.12, 0, 0); }), [0.04, 0.055, 0.03], [0, 0, 0.35]); segura(a, 1, malha((L) => { L.caixa(0.016, 0.17, 0.016, 0x2a64b8, 0, 0, 0); L.caixa(0.01, 0.03, 0.01, 0x1c1c1f, 0, -0.095, 0); }), [0.03, 0.02, -0.03], [-0.35, 0, 0.35]); },
    prancha: (a) => { segura(a, -1, malha((L) => { L.caixa(0.32, 0.016, 0.23, 0x8a5a34, 0.05, 0, 0); L.caixa(0.28, 0.02, 0.2, 0xffffff, 0.04, 0.003, 0); L.caixa(0.035, 0.03, 0.1, 0xc9ced4, 0.2, 0.008, 0); for (let i = 0; i < 4; i++) L.caixa(0.012, 0.022, 0.13, 0x8a9098, 0.12 - i * 0.05, 0.003, 0); }), [0.05, 0.06, 0.05], [0, 0, 0.32]); segura(a, 1, malha((L) => { L.caixa(0.016, 0.16, 0.016, 0xc8202e, 0, 0, 0); }), [0.03, 0.02, -0.03], [-0.35, 0, 0.35]); },
    garrafa: (a) => segura(a, 1, malha((L) => { L.caixa(0.075, 0.2, 0.075, 0x2f8fd8, 0, 0.02, 0); L.caixa(0.05, 0.05, 0.05, 0xf2f2f2, 0, 0.145, 0); }), [0, 0.02, 0], [0, 0, 0.25]), cachecol: (a, c1, c2) => { const o = malha((L) => { for (let i = 0; i < 6; i++) L.caixa(0.02, 0.17, 0.17, hexDe(i % 2 ? c1 : c2), 0, 0, -0.425 + i * 0.17); }); o.position.set(0.38, 1.77, 0); a.m.raiz.add(o); return o; }, baquetas: (a) => { for (const l of [-1, 1]) segura(a, l, malha((L) => { L.caixa(0.3, 0.022, 0.022, 0xe8d8b0, 0.1, 0, 0); L.caixa(0.05, 0.05, 0.05, 0xf4f4f0, 0.26, 0, 0); }), [0, 0, 0], [0, l * -0.35, -0.3]); }, toalhas: (a, c1) => segura(a, 1, malha((L) => { for (let i = 0; i < 3; i++) L.caixa(0.3, 0.07, 0.42, i === 1 ? hexDe(c1) : 0xf4f4f0, 0, i * 0.075, 0); }), [0.06, 0.09, -0.2]), latas: (a) => segura(a, 1, malha((L) => { L.caixa(0.03, 0.03, 1.7, 0x8a9098, 0, 0, 0); for (const s of [-1, 1]) { L.caixa(0.26, 0.26, 0.3, 0xb8bcc0, 0, 0, s * 0.76); L.caixa(0.22, 0.22, 0.31, 0x8a8478, 0, 0, s * 0.76); } }), [0, 0, 0], null, { meio: true }),
    foto: (a) => { const o = malha((L) => { L.caixa(0.09, 0.11, 0.18, 0x1c1c1f, 0, 0, 0); L.caixa(0.12, 0.085, 0.085, 0x2a2a30, 0.1, 0, 0); L.caixa(0.012, 0.062, 0.062, 0x5a80b8, 0.165, 0, 0); L.caixa(0.05, 0.05, 0.08, 0x2a2a30, 0, 0.08, 0); L.caixa(0.012, 0.034, 0.06, 0xf4f4f0, 0.03, 0.082, 0); }); o.position.set(0.4, 1.555, 0); a.m.raiz.add(o); return o; },
    ombroCam: (a, cor) => { const o = malha((L) => { L.caixa(0.44, 0.2, 0.15, 0x2a2a30, 0, 0, 0); L.caixa(0.26, 0.03, 0.03, 0x18181c, 0, 0.14, 0); L.caixa(0.03, 0.05, 0.03, 0x18181c, 0.1, 0.115, 0); L.caixa(0.03, 0.05, 0.03, 0x18181c, -0.1, 0.115, 0); L.caixa(0.14, 0.13, 0.13, 0x111114, 0.28, 0, 0); L.caixa(0.012, 0.09, 0.09, 0x3a64b8, 0.355, 0, 0); L.caixa(0.15, 0.1, 0.156, hexDe(cor || '#c8202e'), -0.06, 0, 0); L.caixa(0.05, 0.03, 0.05, 0xff3030, 0.16, 0.115, 0); }); o.position.set(0.08, 1.62, 0.41); a.m.raiz.add(o); return o; },
    celular: (a) => segura(a, 1, malha((L) => { L.caixa(0.022, 0.17, 0.085, 0x16181c, 0, 0, 0); L.caixa(0.004, 0.14, 0.07, 0x7ab8ec, -0.012, 0, 0); }), [0.02, 0.05, -0.03], [0, 0, 0.12]),
    telefone: (a) => segura(a, 1, malha((L) => { L.caixa(0.09, 0.18, 0.022, 0x16181c, 0, 0, 0); }), [0, 0.04, -0.07], [0, 0, 0.5]),
    bandeja: (a) => segura(a, -1, malha((L) => { L.caixa(0.4, 0.02, 0.32, 0xc9ced4, 0, 0, 0); L.caixa(0.05, 0.13, 0.05, 0xa8d8f0, 0.08, 0.075, 0.06); L.caixa(0.05, 0.13, 0.05, 0xf2c230, -0.05, 0.075, -0.05); L.caixa(0.06, 0.2, 0.06, 0x3a8a4a, -0.1, 0.11, 0.09); }), [0.05, 0.08, 0.02]),
    sacola: (a, cor) => segura(a, 1, malha((L) => { L.caixa(0.3, 0.32, 0.13, hexDe(cor || '#e8e4d8'), 0, -0.29, 0); L.caixa(0.2, 0.05, 0.135, hexDe('#ffffff'), 0, -0.27, 0); for (const s of [-1, 1]) L.caixa(0.018, 0.15, 0.018, 0x5a5e66, s * 0.07, -0.06, 0); L.caixa(0.16, 0.018, 0.018, 0x5a5e66, 0, 0.012, 0); }), [0, 0, 0]),
    mala: (a, cor) => segura(a, 1, malha((L) => { L.caixa(0.24, 0.52, 0.36, hexDe(cor || '#3a4a6a'), -0.13, -0.41, 0); L.caixa(0.25, 0.03, 0.37, hexDe('#23262d'), -0.13, -0.4, 0); for (const s of [-1, 1]) { L.caixa(0.02, 0.17, 0.02, 0x9aa2aa, -0.06, -0.08, s * 0.08); L.caixa(0.07, 0.07, 0.04, 0x16181c, -0.13, -0.69, s * 0.14); } L.caixa(0.03, 0.026, 0.2, 0x23262d, -0.03, 0.0, 0); }), [0, 0, 0], [0, 0, -0.06]),
    vassoura: (a) => { const o = malha((L) => { L.caixa(0.03, 1.3, 0.03, 0xb88a5a, 0, 0.02, 0); L.caixa(0.08, 0.16, 0.34, 0xd8b04a, 0, -0.7, 0); }), s = segura(a, 1, o, [0.03, 0, 0], [0, 0, 0.13]); return s; },
    copo: (a) => segura(a, 1, malha((L) => { L.caixa(0.07, 0.12, 0.07, 0xa8d8f0, 0, 0.05, 0); }), [0.02, 0.02, -0.02]), caixa: (a, c1) => { const o = malha((L) => { L.caixa(0.34, 0.28, 0.42, 0xb8905a, 0, 0, 0); L.caixa(0.345, 0.285, 0.07, 0xd8c090, 0, 0, 0); L.caixa(0.35, 0.09, 0.2, hexDe(c1), 0, 0.02, 0); }); o.position.set(0.44, 1.2, 0); a.m.raiz.add(o); return o; }, pano: (a, c1) => segura(a, 1, malha((L) => { L.caixa(0.2, 0.03, 0.24, 0xf2c230, 0, 0, 0); }), [0.02, -0.075, 0]), espeto: (a) => segura(a, 1, malha((L) => { L.caixa(0.6, 0.016, 0.016, 0xc9ced4, 0.26, 0, 0); for (let i = 0; i < 3; i++) L.caixa(0.09, 0.07, 0.07, i % 2 ? 0x8a3a22 : 0xa84a2a, 0.28 + i * 0.11, 0, 0); L.caixa(0.1, 0.03, 0.03, 0x5a3a22, -0.02, 0, 0); }), [0, 0, 0], [0, 0.5, -0.12]), pratoM: (a) => segura(a, -1, malha((L) => { L.caixa(0.24, 0.016, 0.24, 0xf8f8f4, 0, 0, 0); L.caixa(0.1, 0.05, 0.1, 0xa8502e, -0.02, 0.03, 0.02); L.caixa(0.06, 0.03, 0.08, 0x4f9a46, 0.05, 0.02, -0.05); }), [0.05, 0.07, 0.04]), regador: (a, c1) => segura(a, 1, malha((L) => { L.caixa(0.2, 0.2, 0.16, hexDe(c1), 0, -0.2, 0); L.caixa(0.03, 0.03, 0.03, hexDe(c1), 0, 0, 0); L.caixa(0.2, 0.025, 0.03, hexDe(c1), 0, 0.005, 0); for (const s of [-1, 1]) L.caixa(0.025, 0.11, 0.03, hexDe(c1), s * 0.09, -0.05, 0); L.caixa(0.22, 0.03, 0.03, hexDe(c1), 0.19, -0.14, 0, null, [0, 0, 28]); }), [0, 0, 0]),   // (8.15.0)
    controle: (a) => { const o = malha((L) => { L.caixa(0.09, 0.03, 0.17, 0x23262d, 0, 0, 0); }); segura(a, 1, o, [0.03, 0.05, -0.09], [0, 0, 0.3]); },
    livro: (a, cor) => { const o = malha((L) => { for (const s of [-1, 1]) L.caixa(0.2, 0.02, 0.15, 0xf4f0dc, 0, 0.012, s * 0.078, null, [s * -9, 0, 0]); L.caixa(0.22, 0.012, 0.33, hexDe(cor || '#8a3a2a'), 0, -0.012, 0); }); segura(a, 1, o, [0.05, 0.06, -0.17], [0, 0, 0.7]); },
    garfo: (a) => segura(a, 1, malha((L) => { L.caixa(0.016, 0.016, 0.2, 0xc9ced4, 0, 0, -0.03); L.caixa(0.03, 0.016, 0.05, 0xc9ced4, 0, 0, -0.14); }), [0.01, 0.0, 0]),
    papel: (a) => segura(a, -1, malha((L) => { L.caixa(0.2, 0.01, 0.28, 0xffffff, 0, 0, 0); L.caixa(0.12, 0.012, 0.2, 0xd8d8d2, 0.01, 0, 0); }), [0.07, 0.05, 0.12], [0, 0, 0.6]),
    halteres: (a) => { for (const l of [-1, 1]) segura(a, l, malha((L) => { L.caixa(0.035, 0.035, 0.26, 0x9aa2aa, 0, 0, 0); for (const s of [-1, 1]) L.caixa(0.13, 0.13, 0.07, 0x23262d, 0, 0, s * 0.12); }), [0, 0, 0]); },
    // (9.3.0, pedido do Herick: o que a fala cita, a cena mostra) chuteira: o par pendurado pelo cadarço · arruda: o ramo · guardaChuva: fechado e torto · tijolo · curativos: nos dois braços · festa: o chapéu de papel · etiqueta: a camisa do avesso
    chuteira: (a, c1) => segura(a, 1, malha((L) => { for (const s of [-1, 1]) { L.caixa(0.012, 0.13, 0.012, 0xf4f4f0, 0, -0.07, s * 0.05); L.caixa(0.25, 0.085, 0.09, s > 0 ? 0xf2742a : 0xe8641a, 0.02, -0.2, s * 0.06); L.caixa(0.1, 0.06, 0.09, s > 0 ? 0xf2742a : 0xe8641a, -0.055, -0.13, s * 0.06); L.caixa(0.25, 0.02, 0.085, 0xf4f4f0, 0.02, -0.252, s * 0.06); for (const p of [-0.07, 0.08]) L.caixa(0.03, 0.025, 0.06, 0x16181c, p, -0.274, s * 0.06); } }), [0, 0, 0]),
    arruda: (a) => segura(a, -1, malha((L) => { L.caixa(0.02, 0.26, 0.02, 0x5a7a3a, 0, 0.06, 0); for (let i = 0; i < 7; i++) L.caixa(0.075, 0.06, 0.075, i % 2 ? 0x5a9a4a : 0x6cb05a, Math.sin(i * 2.4) * 0.06, 0.12 + i * 0.032, Math.cos(i * 2.4) * 0.06); }), [0.03, 0.02, 0.02], [0, 0, -0.2]),
    guardaChuva: (a) => segura(a, 1, malha((L) => { L.caixa(0.022, 0.86, 0.022, 0x5a4630, 0, -0.3, 0); L.caixa(0.07, 0.5, 0.07, 0x2a2a34, 0, -0.36, 0); L.caixa(0.1, 0.12, 0.05, 0x34343f, 0.02, -0.16, 0.02); L.caixa(0.1, 0.03, 0.03, 0x5a4630, 0.03, 0.13, 0); }), [0, 0, 0], [0.12, 0, 0.1]),
    tijolo: (a) => segura(a, -1, malha((L) => { L.caixa(0.15, 0.11, 0.27, 0xb8573a, 0, 0, 0); for (const z of [-0.075, 0, 0.075]) L.caixa(0.154, 0.045, 0.045, 0x7a3424, 0, 0, z); }), [0.09, 0.07, 0.02]),
    curativos: (a) => { for (const m of [a.m.bracoE, a.m.bracoD]) { const o = malha((L) => { for (const [y, d] of [[-0.06, 0.02], [-0.17, -0.02]]) { L.caixa(0.155, 0.045, 0.155, 0xf0cfa4, 0, y, 0); L.caixa(0.16, 0.026, 0.05, 0xfaf0dc, 0, y, d); } }); m.cotovelo.add(o); } },
    festa: (a, c1, c2) => { const o = malha((L) => { for (let i = 0; i < 5; i++) L.caixa(0.3 - i * 0.06, 0.075, 0.3 - i * 0.06, hexDe(i % 2 ? c2 : c1), 0, i * 0.072, 0); L.caixa(0.07, 0.07, 0.07, 0xf2c230, 0, 0.38, 0); }); o.position.set(-0.02, 0.63, 0); o.rotation.z = 0.12; a.m.cabeca.add(o); },
    colete: (a) => { const o = malha((L) => { for (const s of [-1, 1]) L.caixa(0.022, 0.52, 0.42, 0xf7e23a, s * 0.183, 1.02, 0); for (const s of [-1, 1]) { L.caixa(0.36, 0.022, 0.1, 0xf7e23a, 0, 1.322, s * 0.15); L.caixa(0.36, 0.05, 0.022, 0xe0c820, 0, 0.86, s * 0.23); } }); a.m.corpo.add(o); },
    etiqueta: (a) => { const o = malha((L) => { L.caixa(0.02, 0.09, 0.07, 0xf8f8f4, 0.178, 1.2, 0.02); L.caixa(0.022, 0.02, 0.05, 0xc8202e, 0.178, 1.215, 0.02); for (const s of [-1, 1]) L.caixa(0.012, 0.5, 0.012, 0xf4f4f0, 0.176, 1.02, s * 0.21); }); a.m.corpo.add(o); },
    barra: (a) => segura(a, 1, malha((L) => { L.caixa(0.035, 0.035, 1.9, 0xc9ced4, 0, 0, 0); for (const s of [-1, 1]) { L.caixa(0.36, 0.36, 0.06, 0x23262d, 0, 0, s * 0.78); L.caixa(0.26, 0.26, 0.05, 0xc8202e, 0, 0, s * 0.85); } }), [0, 0, 0], null, { meio: true }),
  };
  const garrafa = (a, cor) => naMao(a, 1, malha((L) => { L.caixa(0.24, 0.085, 0.085, cor || 0x2f8fd8, 0.03, 0, 0); L.caixa(0.04, 0.095, 0.095, 0xf2f2f2, -0.1, 0, 0); L.caixa(0.06, 0.05, 0.05, 0xf2f2f2, 0.17, 0, 0); }), 0, 0, 0, 0, 0, 0.35);
  const toalha = (a, cor) => { const o = malha((L) => { L.caixa(0.37, 0.05, 0.5, cor || 0xf4f4f0, 0, 1.335, 0); for (const s of [-1, 1]) L.caixa(0.035, 0.36, 0.13, cor || 0xf4f4f0, 0.178, 1.16, s * 0.18); }); a.m.corpo.add(o); return o; };
  function camisaNaMao(a, U, num, suja) {                                      // a camisa aberta, segura pelos ombros
    const c = document.createElement('canvas'); c.width = 48; c.height = 48; const g = c.getContext('2d'), hx = (v) => (typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : v);
    g.fillStyle = hx(U.camisa); g.fillRect(10, 2, 28, 46); g.fillRect(0, 4, 48, 15); g.clearRect(0, 19, 10, 29); g.clearRect(38, 19, 10, 29); g.fillStyle = hx(U.gola || U.listra); g.fillRect(18, 0, 12, 4); g.fillRect(0, 16, 10, 3); g.fillRect(38, 16, 10, 3);
    const cor = new THREE.Color(U.camisa); g.fillStyle = cor.r * 0.3 + cor.g * 0.59 + cor.b * 0.11 > 0.55 ? '#14181f' : '#ffffff'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText(String(num || ''), 24, 34); if (suja) for (let i = 0; i < 26; i++) { g.fillStyle = ['#5a3a1e', '#6e4a28', '#3f6a2a'][i % 3]; g.fillRect(11 + (i * 17) % 24, 6 + (i * 13) % 38, 2 + i % 4, 2 + i % 3); }   // (9.3.0) a que voltou do jogo
    const tx = new THREE.CanvasTexture(c); tx.magFilter = tx.minFilter = THREE.NearestFilter;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshLambertMaterial({ map: tx, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })); o.rotation.y = PI / 2; o.position.set(0.43, 0.86, 0); a.m.raiz.add(o); return o;
  }

  // ================================================================== A SALA (14 x 9; x de -7 a 7, z de -4,5 a 4,5; a porta do corredor em z = 4,5)
  const LUG = [];                                                         // os lugares dos bancos: [x, z, direção]
  for (let i = 0; i < 9; i++) LUG.push([-4.6 + i * 1.12, -3.42, PI / 2]); for (let i = 0; i < 4; i++) LUG.push([-6.2, -1.9 + i * 1.1, 0]);
  const hexDe = (v) => (typeof v === 'number' ? v : parseInt(String(v || '#888888').slice(1), 16));
  function sala(op) {
    const g = new THREE.Group(); g.position.set(0, op.Y, 0); const U = op.uni, c1 = hexDe(U.camisa), c2 = hexDe(U.listra), esc = new THREE.Color(c1).multiplyScalar(0.55).getHex(), css = (h) => '#' + h.toString(16).padStart(6, '0');
    const lote = new Lote(), B = (w, h, d, c, x, y, z, gi) => lote.caixa(w, h, d, c, x, y, z, null, gi || null), luz = new Lote(), claro = 0xe6e3d8;
    const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), c); const x = new THREE.CanvasTexture(c); x.magFilter = THREE.NearestFilter; return x; };
    const quadroP = (w, h, tx, x, y, z, ry, transp) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tx, transparent: !!transp, alphaTest: transp ? 0.3 : 0 })); m.position.set(x, y, z); m.rotation.y = ry || 0; g.add(m); return m; };
    // o chão numa textura só (as placas de borracha, a faixa do time e o corredor)
    const chao = tex(224, 144, (q) => { q.fillStyle = '#59626d'; q.fillRect(0, 0, 224, 144); for (let x = 0; x < 14; x++) for (let z = 0; z < 9; z++) { q.fillStyle = (x + z) % 2 ? '#525b66' : '#5f6873'; q.fillRect(x * 16, z * 16, 16, 16); q.fillStyle = 'rgba(255,255,255,.05)'; q.fillRect(x * 16 + ((x * 7 + z * 5) % 12), z * 16 + ((x * 3 + z * 11) % 12), 2, 2); } q.strokeStyle = css(c1); q.lineWidth = 3; q.strokeRect(34, 30, 156, 84); });
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshLambertMaterial({ map: chao })); m.rotation.x = -PI / 2; g.add(m); }
    if (op.escudo) { const tx = new THREE.TextureLoader().load(op.escudo); tx.magFilter = tx.minFilter = THREE.NearestFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshLambertMaterial({ map: tx, transparent: true })); m.rotation.x = -PI / 2; m.position.set(0, 0.012, 0); g.add(m); quadroP(1.0, 1.0, tx, 0, 2.86, -4.0, 0, true); quadroP(0.8, 0.8, tx, -2.1, 2.6, 4.37, PI, true); }
    // as paredes (a da frente tem o vão da porta de 1,8 m), a faixa do time, o rodapé e o teto
    B(14.4, 3.4, 0.2, claro, 0, 1.7, -4.6); B(0.2, 3.4, 9.4, claro, -7.1, 1.7, 0); B(0.2, 3.4, 9.4, claro, 7.1, 1.7, 0); B(6.3, 3.4, 0.2, claro, -4.05, 1.7, 4.6); B(6.3, 3.4, 0.2, claro, 4.05, 1.7, 4.6); B(1.8, 1.0, 0.2, claro, 0, 2.9, 4.6);
    for (const [w, d, x, z] of [[0.05, 9, -6.97, 0], [0.05, 9, 6.97, 0]]) { B(w, 1.05, d, c1, x, 0.53, z); B(w + 0.02, 0.07, d, c2, x, 1.08, z); B(w + 0.04, 0.12, d, 0x3a4048, x, 0.06, z); }
    for (const x of [-4.05, 4.05]) { B(6.3, 1.05, 0.05, c1, x, 0.53, 4.47); B(6.3, 0.07, 0.07, c2, x, 1.08, 4.47); B(6.3, 0.12, 0.09, 0x3a4048, x, 0.06, 4.47); }
    luz.caixa(14.4, 0.2, 9.4, 0x9a9fa5, 0, 3.5, 0); for (const x of [-4.4, 0, 4.4]) { B(1.9, 0.06, 0.5, 0x8d949c, x, 3.38, 0.2); luz.caixa(1.7, 0.03, 0.34, 0xffffff, x, 3.345, 0.2); }
    // a porta do corredor: o batente, o piso de fora, as paredes escuras e a luz do campo no fundo
    for (const s of [-1, 1]) { B(0.12, 2.4, 0.26, c2 === c1 ? 0xf4f4f0 : c2, s * 0.9, 1.2, 4.6); B(0.15, 2.6, 5, 0x565d66, s * 1.05, 1.3, 7.2); } B(1.92, 0.12, 0.26, c2 === c1 ? 0xf4f4f0 : c2, 0, 2.44, 4.6); B(2.2, 0.1, 5, 0x474d55, 0, -0.05, 7.1); B(2.2, 0.1, 5, 0x3a4048, 0, 2.6, 7.2); luz.caixa(1.96, 2.5, 0.05, 0xd9f2c4, 0, 1.25, 9.7); luz.caixa(0.3, 0.04, 2.4, 0xfff6d8, 0, 2.53, 6.6);
    quadroP(1.7, 0.34, tex(128, 26, (q) => { q.fillStyle = '#14202e'; q.fillRect(0, 0, 128, 26); q.fillStyle = '#f2c230'; q.textAlign = 'center'; const s = T(TX.campo); let f = 18; do { q.font = 'bold ' + f + 'px Arial'; f--; } while (q.measureText(s).width > 116 && f > 8); q.fillText(s, 64, 20); }), 0, 2.72, 4.48, PI);
    // os armários do fundo: os nichos com a camisa, o nome e as coisas de cada um (uma textura só) e as divisórias de verdade
    const N = 9, nomes = op.nomes || [];
    quadroP(10.08, 2.15, tex(N * 48, 102, (q) => { for (let i = 0; i < N; i++) { const x = i * 48, j = nomes[i] || {}; q.fillStyle = css(esc); q.fillRect(x, 0, 48, 102); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x, 0, 48, 14); q.fillStyle = '#f4f4f0'; q.fillRect(x + 4, 3, 40, 9); q.fillStyle = '#14181f'; q.textAlign = 'center'; const nm = String(j.nome || '').toUpperCase(); let f = 8; do { q.font = 'bold ' + f + 'px Arial'; f -= 0.5; } while (q.measureText(nm).width > 38 && f > 4); q.fillText(nm, x + 24, 10);
      q.strokeStyle = '#c9ccd0'; q.beginPath(); q.moveTo(x + 24, 16); q.lineTo(x + 24, 21); q.stroke(); const cam = j.gk ? css(hexDe(U.goleiro)) : css(c1); q.fillStyle = cam; q.fillRect(x + 13, 21, 22, 30); q.fillRect(x + 6, 23, 36, 11); q.fillStyle = css(c2); q.fillRect(x + 19, 20, 10, 3); q.fillRect(x + 6, 32, 7, 2); q.fillRect(x + 35, 32, 7, 2); const k = new THREE.Color(cam); q.fillStyle = k.r * 0.3 + k.g * 0.59 + k.b * 0.11 > 0.55 ? '#14181f' : '#ffffff'; q.font = 'bold 14px Arial'; q.fillText(String(j.num || ''), x + 24, 45);
      q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(x, 62, 48, 3); const o = (i * 5 + 2) % 4; q.fillStyle = ['#d8452e', '#f0c419', '#2a72d6', '#e8e8e2'][o]; q.fillRect(x + 7, 66, 12, 7); q.fillStyle = ['#2b2f36', '#7a4b2a', '#f2f2ee', '#3a7d44'][(i * 3) % 4]; q.fillRect(x + 25, 67, 15, 6); q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(x, 74, 48, 28); } }), -0.12, 1.42, -4.36, 0);
    for (let i = 0; i <= N; i++) B(0.07, 2.25, 0.62, esc, -5.16 + i * 1.12, 1.32, -4.2); B(10.2, 0.08, 0.66, esc, -0.12, 2.48, -4.18); B(10.2, 0.05, 0.6, esc, -0.12, 0.86, -4.2);
    // os bancos em L (0,365 m de altura), com os pés e a madeira em ripas
    const banco = (x, z, w, d) => { for (let i = 0; i < 3; i++) if (w > d) B(w, 0.06, 0.14, i % 2 ? 0xa87c4e : 0xb48a5a, x, 0.335, z - 0.16 + i * 0.16); else B(0.14, 0.06, d, i % 2 ? 0xa87c4e : 0xb48a5a, x - 0.16 + i * 0.16, 0.335, z); const n = Math.round(Math.max(w, d) / 2.2); for (let i = 0; i <= n; i++) { const q = -0.5 + i / n; if (w > d) B(0.08, 0.31, 0.4, 0x4a5058, x + q * (w - 0.4), 0.155, z); else B(0.4, 0.31, 0.08, 0x4a5058, x, 0.155, z + q * (d - 0.4)); } };
    banco(-0.12, -3.5, 10.1, 0.46); banco(-6.28, -0.25, 0.46, 4.6);
    for (let i = 0; i < 4; i++) { const z = -1.9 + i * 1.1; B(0.05, 0.06, 0.5, 0x8d949c, -6.95, 1.72, z); B(0.12, 0.62, 0.36, [0x2f3a4f, c1, 0xe8e8e2, esc][i], -6.88, 1.4, z + 0.04); }   // os ganchos com os agasalhos
    // o quadro tático com rodinhas, a prancheta de ímãs, a TV e a geladeira (parede da direita)
    const campoT = tex(160, 100, (q) => { q.fillStyle = '#f4f4f0'; q.fillRect(0, 0, 160, 100); q.fillStyle = '#2f7a3a'; q.fillRect(6, 6, 148, 88); q.strokeStyle = '#f4f4f0'; q.lineWidth = 2; q.strokeRect(10, 10, 140, 80); q.beginPath(); q.moveTo(80, 10); q.lineTo(80, 90); q.stroke(); q.beginPath(); q.arc(80, 50, 13, 0, 7); q.stroke(); q.strokeRect(10, 30, 18, 40); q.strokeRect(132, 30, 18, 40); (op.slots || []).forEach((s) => { q.fillStyle = css(c1); q.beginPath(); q.arc(80 + s.fx * 66 * 0.55 - 12, 50 + s.fz * 36, 4, 0, 7); q.fill(); q.strokeStyle = '#ffffff'; q.lineWidth = 1; q.stroke(); }); for (const [x, y] of [[104, 24], [100, 42], [100, 60], [104, 78], [122, 34], [122, 66]]) { q.fillStyle = '#14181f'; q.beginPath(); q.arc(x, y, 3.4, 0, 7); q.fill(); } q.strokeStyle = '#f2c230'; q.lineWidth = 2; q.beginPath(); q.moveTo(68, 34); q.lineTo(92, 22); q.lineTo(116, 40); q.stroke(); });
    quadroP(2.1, 1.3, campoT, 6.28, 1.5, -1.3, -PI / 2); B(0.06, 1.42, 2.22, 0x9aa1a9, 6.33, 1.5, -1.3); for (const z of [-2.3, -0.3]) { B(0.06, 0.85, 0.06, 0x6b727a, 6.35, 0.45, z); B(0.5, 0.05, 0.06, 0x6b727a, 6.35, 0.06, z); }
    B(0.62, 1.55, 0.66, 0xdfe3e6, 6.62, 0.78, -3.95); B(0.02, 1.3, 0.54, 0x9fd0ea, 6.3, 0.82, -3.95); for (let i = 0; i < 12; i++) B(0.03, 0.2, 0.08, [0x2f8fd8, 0xe06a2a, 0x57b04a][i % 3], 6.285, 0.4 + Math.floor(i / 4) * 0.42, -4.12 + (i % 4) * 0.12);
    // a maca do massagista, com o rolo de toalha e a maleta
    B(1.9, 0.1, 0.72, 0x2f5f8f, 4.7, 0.75, 1.9); B(0.4, 0.07, 0.6, 0xf4f4f0, 5.4, 0.835, 1.9); for (const [x, z] of [[3.9, 1.62], [5.5, 1.62], [3.9, 2.18], [5.5, 2.18]]) B(0.07, 0.7, 0.07, 0x8d949c, x, 0.35, z); B(0.42, 0.28, 0.24, 0xc8202e, 6.4, 0.14, 1.0); B(0.16, 0.05, 0.245, 0xffffff, 6.4, 0.16, 1.0); B(0.05, 0.16, 0.245, 0xffffff, 6.4, 0.16, 1.0);
    // a parede da frente: as pias com espelho (à esquerda) e a estante das bolas (à direita)
    B(2.6, 0.1, 0.5, 0xdfe3e6, -4.6, 0.86, 4.2); B(2.6, 0.75, 0.42, 0xb9bfc5, -4.6, 0.42, 4.24); for (const x of [-5.4, -4.6, -3.8]) { B(0.46, 0.03, 0.3, 0x8fa3b0, x, 0.915, 4.18); B(0.05, 0.2, 0.05, 0x9aa1a9, x, 1.02, 4.36); luz.caixa(0.7, 0.8, 0.02, 0xbcd6e2, x, 1.75, 4.48); }
    for (const y of [0.3, 0.95, 1.6]) B(2.3, 0.05, 0.5, 0x8d949c, 4.4, y, 4.18); for (const x of [3.27, 5.53]) B(0.06, 1.95, 0.5, 0x6b727a, x, 0.97, 4.18); for (let i = 0; i < 12; i++) { const x = 3.62 + (i % 4) * 0.52, y = 0.46 + Math.floor(i / 4) * 0.65; B(0.27, 0.27, 0.27, 0xf4f4f0, x, y, 4.15, [18 * i, 30 * i, 12]); B(0.12, 0.12, 0.285, 0x1b1d22, x, y, 4.15, [18 * i, 30 * i, 12]); }
    // no chão: o baú do roupeiro, a caixa de garrafas, os pares de chuteiras e as toalhas usadas
    B(1.3, 0.55, 0.7, 0x2b2f36, -5.7, 0.3, 3.0); B(1.34, 0.06, 0.74, c1, -5.7, 0.6, 3.0); for (const x of [-6.2, -5.2]) B(0.08, 0.57, 0.72, 0x9aa1a9, x, 0.3, 3.0);
    B(0.62, 0.22, 0.42, 0x2a72d6, -6.55, 0.12, 2.35); for (let i = 0; i < 6; i++) B(0.09, 0.24, 0.09, 0xf2f2f2, -6.74 + (i % 3) * 0.19, 0.26, 2.26 + Math.floor(i / 3) * 0.18);
    for (let i = 0; i < 7; i++) { const x = -4.05 + i * 1.12, c = [0xf0c419, 0xe0463c, 0x57d0a0, 0xf4f4f0, 0x2a72d6, 0x1b1d22, 0xe86ab0][i]; B(0.1, 0.09, 0.27, c, x - 0.07, 0.05, -3.62); B(0.1, 0.09, 0.27, c, x + 0.07, 0.05, -3.6); }
    B(0.5, 0.05, 0.34, 0xf4f4f0, 2.2, 0.03, -2.4, [0, 24, 0]); B(0.36, 0.09, 0.2, 0xf4f4f0, -3.2, 0.05, 1.9, [0, -35, 0]);
    // (8.4.0) a sala mais cheia: o lema na parede, o relógio, o quadro de fotos, a TV, os dutos, o bebedouro, a balança, a caixa de som, as frutas, os rolos e o cesto
    quadroP(4.3, 0.62, tex(344, 50, (q) => { q.fillStyle = css(esc); q.fillRect(0, 0, 344, 50); q.fillStyle = css(c2); q.fillRect(0, 0, 344, 4); q.fillRect(0, 46, 344, 4); q.fillStyle = '#ffffff'; q.textAlign = 'center'; const s = T(TX.lema); let f = 26; do { q.font = 'bold ' + f + 'px Arial'; f--; } while (q.measureText(s).width > 322 && f > 8); q.fillText(s, 172, 34); }), -6.98, 2.62, -0.4, PI / 2);
    B(0.5, 0.5, 0.06, 0x23272e, 2.1, 2.72, 4.44, [0, 0, 45]); B(0.5, 0.5, 0.065, 0x23272e, 2.1, 2.72, 4.44); luz.caixa(0.42, 0.42, 0.02, 0xf6f3ea, 2.1, 2.72, 4.4); B(0.03, 0.17, 0.02, 0x14181f, 2.1, 2.79, 4.385); B(0.13, 0.03, 0.02, 0xc8202e, 2.05, 2.72, 4.384);
    for (let i = 0; i < 6; i++) { const x = -2.74 + (i % 3) * 0.56, y = 1.9 - Math.floor(i / 3) * 0.44; B(0.46, 0.35, 0.03, 0x2b2f36, x, y, 4.47); B(0.38, 0.27, 0.035, [0x3f9a45, 0x6fb0d8, 0xb48a5a][i % 3], x, y, 4.465); B(0.12, 0.16, 0.04, c1, x - 0.06, y - 0.04, 4.46); B(0.1, 0.12, 0.04, 0xf4f4f0, x + 0.08, y - 0.05, 4.46); }
    B(0.08, 0.86, 1.5, 0x14181f, 6.95, 2.62, 1.1); luz.caixa(0.02, 0.74, 1.36, 0x2f7a3a, 6.9, 2.62, 1.1); luz.caixa(0.02, 0.72, 0.03, 0xf4f4f0, 6.888, 2.62, 1.1); for (const [y, z, k] of [[2.7, 0.8, c1], [2.5, 1.0, c1], [2.75, 1.4, 0xf4f4f0], [2.45, 1.55, 0xf4f4f0]]) luz.caixa(0.02, 0.08, 0.05, k, 6.886, y, z);
    B(12, 0.24, 0.36, 0xb4bac0, 0, 3.18, -3.6); for (let i = 0; i < 9; i++) B(0.06, 0.28, 0.4, 0x8d949c, -5.4 + i * 1.35, 3.18, -3.6); B(0.16, 0.16, 8.6, 0xb0392e, 6.3, 3.24, 0); for (const x of [-2.2, 2.2]) for (let i = 0; i < 5; i++) B(0.9, 0.03, 0.06, 0x7f868f, x, 3.38, 2.2 + i * 0.13);
    B(0.42, 1.0, 0.42, 0xdfe3e6, 2.45, 0.5, 4.2); B(0.34, 0.44, 0.34, 0x8ec5e8, 2.45, 1.22, 4.2); B(0.12, 0.06, 0.1, 0xc8202e, 2.37, 0.86, 3.98); B(0.12, 0.06, 0.1, 0x2a72d6, 2.53, 0.86, 3.98); B(0.5, 0.08, 0.5, 0x2b2f36, 1.7, 0.05, 4.1); B(0.08, 1.2, 0.08, 0x9aa1a9, 1.7, 0.65, 4.32); B(0.3, 0.2, 0.06, 0xf4f4f0, 1.7, 1.28, 4.26);
    B(0.9, 0.42, 0.36, 0x1b1d22, -5.9, 0.84, 2.95); for (const x of [-6.16, -5.64]) { B(0.26, 0.26, 0.03, 0x4a5058, x, 0.84, 2.755); B(0.12, 0.12, 0.035, c1 === 0x1b1d22 ? c2 : c1, x, 0.84, 2.75); } B(0.24, 0.05, 0.02, 0xf2c230, -5.9, 0.98, 2.76);
    B(0.5, 0.12, 0.34, 0xb48a5a, 6.62, 1.62, -3.95); for (let i = 0; i < 7; i++) B(0.13, 0.13, 0.13, [0xf2c230, 0xe0463c, 0xf2a53a][i % 3], 6.45 + (i % 4) * 0.11, 1.72 + (i > 3 ? 0.08 : 0), -4.04 + (i % 2) * 0.16);
    for (const [x, z, k] of [[6.55, 3.4, 0x2a72d6], [6.55, 3.7, c1], [6.2, 3.62, 0x2fb07a]]) { B(0.2, 0.62, 0.2, k, x, 0.31, z); B(0.21, 0.05, 0.21, 0x1b1d22, x, 0.6, z); } B(0.7, 0.74, 0.6, 0x8fa3b0, 6.5, 0.37, -0.0 + 2.85); for (let i = 0; i < 4; i++) B(0.34, 0.14, 0.3, i % 2 ? 0xf4f4f0 : c1, 6.38 + (i % 2) * 0.2, 0.78 + (i > 1 ? 0.07 : 0), 2.75 + (i % 2) * 0.16, [0, i * 25, 8]);
    g.add(lote.malha(MAT_CORES)); g.add(luz.malha(new THREE.MeshBasicMaterial({ vertexColors: true })));
    return g;
  }

  // ================================================================== O PALCO: a sala montada com quem está nela (time 0 = o do jogador)
  //   op = { Y, escudo }. jogs: os titulares em campo, com o jogador primeiro. Tudo o que entra pelo palco sai no fechar().
  function palco(op) {
    const P = PARTIDA, U = P.uniformes[0], obj = P.timesObj[0], bon = [], extras = [];
    const eu = TEAMS[0].find((p) => p.voce || p.isUser), L = (eu ? [eu] : []).concat(TEAMS[0].filter((p) => p !== eu && !p.red));
    const info = (p) => ({ p, nome: p.voce ? (P.usuario.nome || '') : p.name, num: p.numero, gk: p.role === 'GK', voce: !!p.voce, role: p.role });
    const jogs = L.map(info), g = sala({ Y: op.Y, uni: U, escudo: op.escudo, nomes: jogs, slots: TEAMS[0].map((p) => p.slotF).filter(Boolean) });
    const S = { g, jogs, atores: [], luz: 1, P, U, tecN: (P.tecnicos[0] && P.tecnicos[0].nome) || '', Y: op.Y };
    const entra = (m, x, z, ang, o) => { if (m.etiqueta) m.etiqueta.visible = false; ATLETAS.delete(m); if (m.raiz.parent) m.raiz.parent.remove(m.raiz); g.add(m.raiz); if (!m.fundido) try { fundirAtleta(m); m.sombra.layers.set(0); } catch (e) { /* desenha em partes */ } bon.push(m); const a = ator(m, x, z, ang, o);   /* (8.4.0) o boneco inteiro numa chamada só */ S.atores.push(a); a.grupo = S.atores; return a; };
    S.jogador = (i, x, z, ang, o) => {                                   // o boneco do jogador i (o de campo: a mesma cara, o mesmo número, a faixa de capitão)
      const J = jogs[i % jogs.length], d = J.voce ? Object.assign({ pele: '#946042', cabelo: '#1C140F' }, P.usuario.aparencia || {}, { capitao: !!P.usuario.capitao }) : J.p.dados, m = bonecoDoBanco(P, 0, d, J.role, J.num, J.voce, !!op.antes);   // (8.1.5) antes do jogo, com brinco, colar, óculos...; no intervalo eles já tiraram para jogar
      const a = entra(m, x, z, ang, o); a.J = J; a.nome = J.nome; a.i = i; return a;
    };
    S.sentado = (i, lug, o) => { const q = LUG[lug]; return S.jogador(i, q[0], q[1], q[2], o); };
    S.tecnico = (x, z, ang, o) => { const a = entra(bonecoTecnico(P.tecnicos[0], Object.assign({}, obj, { uniforme: U })), x, z, ang, o); a.nome = S.tecN; a.tec = true; return a; };
    S.equipe = (n, x, z, ang, o) => {                                    // a comissão: 0 o auxiliar, 1 o massagista, 2 o roupeiro (o mesmo sempre, por clube)
      const sem = typeof sementeDe === 'function' ? sementeDe('comissao|' + (obj.id || obj.nome) + '|' + n) : 7 + n, ap = gerarAparencia(sem, n === 1 && sem % 3 === 0 ? 'F' : 'M'), esc = new THREE.Color(U.camisa).multiplyScalar(0.42).getHexString();
      const m = makeAthlete({ camisa: n === 1 ? '#f2f2ee' : '#' + esc, listra: U.listra, gola: U.gola, numero: '', calcao: '#23262d', meia: '#23262d', calca: '#23262d', meiao: 2, manga: n === 2 ? 0 : 1, sola: '#f2f2ee', pele: ap.pele, cabelo: n === 2 ? '#b8b8b4' : ap.cabelo, estilo: ap.estilo, barba: ap.barba, rosto: ap.rosto, labio: ap.labio, corBarba: ap.corBarba, emblema: obj.emblema, nome: ' ', fundoNome: 'rgba(0,0,0,0)' });
      return entra(m, x, z, ang, o);
    };
    S.bola = () => { const m = malha((L2) => { L2.caixa(0.2, 0.2, 0.2, 0xf4f4f0, 0, 0, 0); L2.caixa(0.2, 0.2, 0.2, 0xf4f4f0, 0, 0, 0, null, [45, 45, 0]); L2.caixa(0.09, 0.09, 0.212, 0x1b1d22, 0, 0, 0); L2.caixa(0.212, 0.09, 0.09, 0x1b1d22, 0, 0, 0); L2.caixa(0.09, 0.212, 0.09, 0x1b1d22, 0, 0, 0); }); g.add(m); extras.push(m); return m; };
    S.coisa = (m) => { g.add(m); extras.push(m); return m; };                // (8.4.0) um objeto da cena (sai junto com ela)
    S.quadro = (tt) => { for (const a of S.atores) a.quadro(tt); };
    S.cam = (px, py, pz, tx, ty, tz) => { camera.position.set(px, op.Y + py, pz); camera.lookAt(tx, op.Y + ty, tz); };
    S.fechar = () => { if (g.parent) g.parent.remove(g); for (const m of bon) { try { descartarBoneco(m.raiz); if (m.raiz.parent) m.raiz.parent.remove(m.raiz); } catch (e) { /* já foi */ } } g.traverse((o) => { if (o.geometry && o.geometry !== SHADOW_GEO) o.geometry.dispose(); if (o.material && o.material !== MAT_CORES && o.material !== SHADOW_MAT) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); };
    return S;
  }
  // as coisas que cada um faz enquanto ninguém fala (sentado e de pé), sorteadas sem repetir na mesma cena
  const SENT = ['joelhos', 'chuteira', 'bebeS', 'foco', 'falaS', 'meiao', 'musica', 'joelhos'], PE = ['coxa', 'cruzados', 'alonga', 'solta', 'cintura', 'skipping'];
  const embaralha = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function rotina(a, k) { a.faz(-1, k); if (k === 'bebeS') garrafa(a); if (k === 'musica') vestirTecnico(a.m, { traje: { fone: ['#1b1d22', '#f2f2ee', '#c81e1e'][a.i % 3] } }); if (k === 'joelhos' && a.r > 0.6) toalha(a); return a; }
  const planos = (S, L) => (tt) => { let i = 0; while (i < L.length - 1 && tt >= L[i][0]) i++; const a0 = i ? L[i - 1][0] : 0, k = lim((tt - a0) / (L[i][0] - a0), 0, 1); S.cam(...L[i][1](k, tt)); };   // [até quando, (k) => a câmera]

  // ================================================================== AS CENAS DA ENTRADA
  const CENAS = [
    function palestra(S) {
      const q = embaralha(SENT), tec = S.tecnico(-1.6, -0.6, 0), L = [];
      for (let i = 0; i < 8; i++) { const a = S.sentado(i, [4, 1, 2, 3, 5, 6, 10, 11][i]); rotina(a, q[i]); a.olho = tec; L.push(a); }
      const d1 = S.jogador(8, 3.2, -2.35, 0.7).faz(-1, 'cruzados'), d2 = S.jogador(9, -4.9, 2.4, -0.6).faz(-1, 'coxa'), ax = S.equipe(0, 6.0, -2.9, PI - 0.3).faz(-1, 'prancheta'); d1.olho = d2.olho = tec;
      const t1 = tec.anda(0.2, [[1.4, -0.4], [4.9, -1.0]], 1.5, -0.3, 'aponta'); tec.faz(t1 + 2.0, 'fala', PI * 0.98); tec.faz(7.2, 'palmas', PI);
      L.forEach((a, i) => { a.faz(3.4 + i * 0.12, i % 3 ? 'joelhos' : 'foco'); a.faz(7.4 + a.r * 0.5, 'palmas'); }); d1.faz(7.5, 'palmas'); d2.faz(7.6, 'grito'); ax.faz(7.6, 'palmas');
      return { dur: 9.4, leg: t(TX.l0, S.tecN), cam: planos(S, [[3.3, (k) => [-3.6 + k * 1.0, 1.85, 1.7 - k * 0.3, 0.4 + k * 1.9, 1.0, -2.6]], [6.4, (k) => [-3.6 + k * 2.4, 1.18, -1.15, -2.3 + k * 2.5, 0.98, -3.5]], [9.4, (k) => [5.6 - k * 0.5, 2.05, 2.5 - k * 0.2, 0.2, 0.95, -2.3]]]) };
    },
    function aRoda(S) {
      const n = Math.min(11, S.jogs.length), R = 1.62, L = []; for (let i = 0; i < n; i++) { const an = (i / n) * PI * 2 + 0.2, a = S.jogador(i, cos(an) * (R + 1.1), 0.1 + sin(an) * (R + 1.1), an + PI); a.anda(0.1, [[cos(an) * R, 0.1 + sin(an) * R]], 1.4, an + PI, 'roda'); L.push(a); }
      const tec = S.tecnico(3.5, -1.7, PI - 0.4).faz(-1, 'cruzados'); tec.olho = { x: 0, z: 0.1 }; tec.faz(4.2, 'palmas');
      return { dur: 9, som: 0.2, leg: t(TX.l1), quadro: (tt) => { for (const a of L) a.pula = tt > 4 && tt < 7.4; if (tt > 7.4 && !S._v) { S._v = true; for (const a of L) a.faz(7.4, 'vibra'); } if (tt < 1) S._v = false; }, cam: planos(S, [[2.6, (k) => [4.4 - k * 0.5, 2.1, 3.4 - k * 0.3, 0, 1.0, 0]], [5.4, (k) => [cos(k * 1.2) * 0.35, 0.42, 0.1 + sin(k * 1.2) * 0.35, cos(k * 1.2 + 0.4) * -1.4, 1.62, 0.1 + sin(k * 1.2 + 0.4) * -1.4]], [9, (k) => [-3.4 + k * 0.6, 2.75 - k * 0.6, 3.5, 0, 1.1, 0]]]) };
    },
    function rituais(S) {
      const q = ['musica', 'chuteira', 'bebeS', 'foco', 'meiao'], L = q.map((k, i) => rotina(S.sentado(i, [3, 1, 5, 7, 11][i]), k));
      const c1 = S.jogador(5, 0.1, -1.0, 1.1).faz(-1, 'toquinho'), b = S.bola(), al = S.jogador(6, 2.9, -1.4, 2.4).faz(-1, 'coxa'), sk = S.jogador(7, -0.6, 1.9, 0.9).faz(-1, 'skipping');
      const gk = S.jogs.findIndex((j) => j.gk), G1 = S.jogador(gk >= 0 ? gk : 8, 1.1, 0.7, -2.0).faz(-1, 'luvas');
      const mc = S.jogador(9, 4.25, 1.9, PI).faz(-1, 'maca'), ms = S.equipe(1, 3.12, 1.9, 0).faz(-1, 'cuida'), rp = S.equipe(2, 0.4, -2.8, -PI / 2);
      rp.anda(0.4, [[1.0, -2.35], [2.1, -2.35]], 1.0, -PI / 2, 'armario'); L[0].olho = null; mc.olho = ms;
      return { dur: 10, leg: t(TX.l2), quadro: (tt) => { bolaNoPe(c1, b, tt); }, cam: planos(S, [[3.4, (k) => [-4.9 + k * 1.5, 1.3, 1.15 - k * 0.2, -3.4 + k * 1.6, 0.85, -3.0]], [6.7, (k) => [3.1 + k * 0.5, 1.6, -0.75 + k * 0.1, 3.85, 0.95, 1.9]], [10, (k) => [5.9 - k * 0.7, 2.3, 0.2 - k * 0.4, -1.6, 0.8, -1.7]]]) };
    },
    function capitao(S) {
      const cap = S.jogs[0].voce && S.P.usuario.capitao ? 0 : Math.min(1, S.jogs.length - 1), c = S.jogador(cap, -1.9, 0.2, 0); const rest = S.jogs.map((_, i) => i).filter((i) => i !== cap).slice(0, 9), L = [];
      c.anda(0.1, [[0.2, 0.9]], 1.4, -PI / 2, 'fala'); c.faz(3.2, 'bravo'); c.faz(6.3, 'grito');
      rest.forEach((i, k) => { if (k < 5) { const a = S.sentado(i, 2 + k); rotina(a, ['joelhos', 'foco', 'bebeS', 'joelhos', 'chuteira'][k]); a.faz(2.6 + k * 0.2, 'joelhos'); a.anda(4.5 + a.r * 0.6, [[a.x * 0.8, -1.6 + (k % 2) * 0.3]], 1.3, PI / 2, 'palmas'); a.faz(6.5, 'vibra'); a.olho = c; L.push(a); } else { const z = [-1.3, -0.5, 0.2, 0.6][k - 5], a = S.jogador(i, k % 2 ? -3.1 : 3.9, z, k % 2 ? 0.1 : PI - 0.1).faz(-1, ['cruzados', 'cintura', 'solta', 'cruzados'][k - 5]); a.faz(4.6, 'palmas'); a.faz(6.4, 'grito'); a.olho = c; L.push(a); } });
      const tec = S.tecnico(5.0, 0.9, PI).faz(-1, 'cruzados'); tec.olho = c; tec.faz(6.8, 'palmas');
      return { dur: 9, som: 0.18, leg: t(TX.l3, c.nome), cam: planos(S, [[3.1, (k) => [2.6 - k * 0.5, 1.7, 3.6 - k * 0.2, -0.3, 1.0, -1.4]], [6, (k) => [0.95 - k * 0.2, 1.05, -1.1, 0.2, 1.42, 0.95]], [9, (k) => [-3.6 + k * 0.5, 2.3 - k * 0.2, 3.5, 0.2, 1.05, -0.9]]]) };
    },
    function batuque(S) {
      const L = []; for (let i = 0; i < 5; i++) { const a = S.sentado(i + 2, 2 + i).faz(-1, i % 2 ? 'batuque' : 'palmasS'); a.pal = 10.5; L.push(a); }
      const p = S.jogador(1, 0.9, -1.7, PI / 2 + 0.4).faz(-1, 'pandeiro'), eu = S.jogador(0, -0.7, -0.7, PI / 2 - 0.3).faz(-1, 'danca'), d2 = S.jogador(7, -2.4, -1.3, PI / 2 - 0.5).faz(-1, 'danca'), pl = S.jogador(8, 2.7, -0.7, PI - 0.7).faz(-1, 'palmas'), v = S.jogador(9, -4.4, 0.8, -0.2).faz(-1, 'palmas'); pl.pal = v.pal = 10.5; pl.olho = v.olho = eu;
      naMao(p, -1, malha((L2) => { for (let i = 0; i < 8; i++) { const an = i * PI / 4; L2.caixa(0.05, 0.05, 0.12, 0x9b6a3c, 0.03, cos(an) * 0.15, sin(an) * 0.15, null, [an * 180 / PI, 0, 0]); } L2.caixa(0.02, 0.27, 0.27, 0xf4efe0, 0.045, 0, 0); L2.caixa(0.065, 0.04, 0.05, 0xe8c94a, 0.03, 0.15, 0); L2.caixa(0.065, 0.04, 0.05, 0xe8c94a, 0.03, -0.15, 0); }), 0.1, -0.02, 0, 0, 0, 0.4);
      const tec = S.tecnico(4.6, 1.2, PI + 0.4).faz(-1, 'cruzados'); tec.olho = eu; tec.faz(5.2, 'danca'); eu.faz(7.2, 'vibra');
      return { dur: 9, som: 0.16, leg: t(TX.l4), cam: planos(S, [[3, (k) => [0.9 + k * 1.1, 1.35, 2.3, 0.3, 0.92, -2.2]], [6, (k) => [-3.3 + k * 0.6, 1.5, 2.5, 0.1, 1.05, -1.2]], [9, (k) => [3.4, 2.5 - k * 0.3, 3.6 - k * 0.2, -0.7, 0.95, -1.5]]]) };
    },
    function saida(S) {
      const tec = S.tecnico(1.45, 3.5, PI).faz(-1, 'toca'), ax = S.equipe(0, 2.7, 2.5, PI - 0.3).faz(-1, 'palmas'), L = []; tec.olho = { x: 0, z: 2.6 };
      for (let i = 0; i < 9; i++) { const a = S.jogador(i, 0.35 + (i % 2 ? 0.08 : -0.08), 1.9 - i * 1.0, PI / 2); a.faz(-1, i % 3 === 0 ? 'solta' : i % 3 === 1 ? 'parado' : 'luvas'); const ini = 1.2 + i * 0.12; a.anda(ini, [[0.45, 3.4], [0.05, 4.6], [0, 9]], 1.25); L.push(a); }
      const u = S.jogador(10, -3.2, -2.6, 0.9); u.faz(-1, 'parado'); u.anda(1.4, [[-0.4, -2.9], [0.3, 0.5], [0.3, 6]], 1.6);
      return { dur: 8.6, som: 0.35, leg: t(TX.l5, S.tecN), quadro: () => { for (const a of L) { const d = Math.abs(a.z - 3.35); a.bate = d < 0.55 ? 1 - d / 0.55 : 0; } }, bate: L, cam: planos(S, [[3.2, (k) => [-2.7 + k * 0.4, 1.75, 0.9 + k * 0.2, 0.6, 1.1, 3.0]], [6, (k) => [-1.95 + k * 0.2, 1.7, 1.5, 0.8, 1.15, 3.5]], [8.6, (k) => [0.6, 1.75 + k * 0.1, -3.0 + k * 1.2, 0.15, 1.15, 4.6]]]) };
    },
    function umAUm(S) {
      const L = [], tec = S.tecnico(-4.1, -2.5, 0), ord = [1, 2, 0, 3, 4, 5]; ord.forEach((i, k) => { const a = S.sentado(i, 1 + k).faz(-1, ['joelhos', 'foco', 'joelhos', 'chuteira', 'bebeS', 'foco'][k]); if (k === 4) garrafa(a); a.olho = (tt) => (Math.abs(tec.x - a.x) < 1.3 ? tec : null); L.push(a); });
      tec.hOmbro = 1.03; tec.latOmbro = 0; let tt = 0.2; ord.slice(0, 3).forEach((_, k) => { const x = LUG[1 + k][0], c = tec.anda(tt, [[x, -2.2], [x, -2.66]], 1.25, -PI / 2, 'ombro'); L[k].faz(c - 0.7, 'joelhos'); tt = c + (k === 2 ? 2.6 : 1.1); });
      tec.faz(tt - 1.2, 'fala'); L[2].faz(tt - 0.6, 'palmasS');
      const a1 = S.jogador(6, 1.7, -0.6, 2.6).faz(-1, 'alonga'), a2 = S.jogador(7, 3.3, -1.0, 2.9).faz(-1, 'solta'), a3 = S.jogador(8, 2.4, 1.0, 3.0).faz(-1, 'cruzados'), rp = S.equipe(2, -5.0, 2.0, PI / 2).faz(-1, 'cuida'); a3.olho = a1;
      return { dur: 9.4, leg: t(TX.l6, S.tecN), cam: planos(S, [[2.9, (k) => [-1.6 - k * 0.3, 1.7, 0.4, -3.4 + k * 0.6, 0.95, -3.0]], [5.4, (k) => [-0.75 - k * 0.3, 1.5, -0.55, -2.2, 1.0, -3.05]], [9.4, (k) => [-4.7 + k * 0.4, 1.35 + k * 0.1, -1.2 + k * 0.3, -2.2, 1.0, -3.05]]]) };
    },
    function camisa(S) {
      const eu = S.jogador(0, 1.9, -0.6, PI - 0.1).faz(-1, 'solta'), rp = S.equipe(2, -4.9, 2.2, -0.5).faz(-1, 'segura'), cs = camisaNaMao(rp, S.jogs[0].gk ? Object.assign({}, S.U, { camisa: S.U.goleiro }) : S.U, S.jogs[0].num); const L = [];
      const cg = rp.anda(0.3, [[-1.2, 0.2], [0.95, -0.55]], 1.7, 0, 'segura'); eu.faz(cg - 0.6, 'parado', PI); eu.faz(cg + 0.3, 'segura', PI); let passou = false, cs2 = null; rp.faz(cg + 0.7, 'ombro'); rp.hOmbro = 1.32; rp.latOmbro = 0.36; eu.faz(cg + 2.6, 'segura', PI * 0.62);
      for (let i = 1; i < 6; i++) { const a = rotina(S.sentado(i, 2 + i), ['joelhos', 'meiao', 'bebeS', 'joelhos', 'foco'][i - 1]); a.olho = eu; a.faz(cg + 1.6 + i * 0.12, 'palmasS'); L.push(a); }
      const a1 = S.jogador(6, 3.6, 0.9, PI + 0.5).faz(-1, 'coxa'), a2 = S.jogador(7, -2.7, -1.6, 0.4).faz(-1, 'cruzados'); for (const a of [a1, a2]) { a.olho = eu; a.faz(cg + 1.8, 'palmas'); }
      const tec = S.tecnico(4.4, -0.9, PI).faz(-1, 'cintura'); tec.olho = eu; tec.faz(cg + 2, 'palmas');
      return { dur: 9.4, leg: t(TX.l7, S.jogs[0].num, eu.nome || S.jogs[0].nome), quadro: (tt) => { const d = tt > cg + 0.5; cs.visible = !d; if (d && !passou) { passou = true; cs2 = camisaNaMao(eu, S.jogs[0].gk ? Object.assign({}, S.U, { camisa: S.U.goleiro }) : S.U, S.jogs[0].num); } if (cs2) { cs2.visible = d; cs2.position.y = mix(0.86, 0.98, suave((tt - cg - 2.6) / 0.35)); cs2.position.x = mix(0.43, 0.5, suave((tt - cg - 2.6) / 0.35)); } }, cam: planos(S, [[cg - 0.2, (k) => [-1.2 + k * 0.7, 1.7, 3.4 - k * 0.3, -1.6 + k * 2.2, 1.0, 0]], [cg + 2.5, (k) => [1.35, 1.5, 1.85 - k * 0.2, 1.35, 1.08, -0.6]], [9.4, (k) => [-0.6 - k * 0.2, 1.5 + k * 0.15, 2.3 + k * 0.4, 1.8, 1.2, -0.9]]]) };
    },
    function rodinha(S) {
      const n = 5, L = [], R = 1.45, cz = 0.2; for (let i = 0; i < n; i++) { const an = i / n * PI * 2 + 0.3; const a = S.jogador(i, cos(an) * R, cz + sin(an) * R, an + PI).faz(-1, 'toque'); L.push(a); }
      const b = S.bola(), seq = [0, 2, 4, 1, 3], per = 0.95, alvo = (k) => L[seq[((k % n) + n) % n]];
      for (let i = 5; i < 9; i++) { const a = rotina(S.sentado(i, [2, 4, 6, 10][i - 5]), ['chuteira', 'joelhos', 'bebeS', 'musica'][i - 5]); if (i !== 8) a.olho = () => ({ x: b.position.x, z: b.position.z }); }
      const tec = S.tecnico(3.9, -1.2, 2.7).faz(-1, 'cruzados'); tec.olho = { x: 0, z: 0.2 }; tec.faz(6.6, 'palmas');
      return { dur: 9, leg: t(TX.l8), quadro: (tt) => { const q = tt / per, k = Math.floor(q), f = q - k, A = alvo(k), B = alvo(k + 1), pe = (a) => [a.x + cos(a.ang) * 0.42, a.z + sin(a.ang) * 0.42], p = pe(A), s = pe(B); b.position.set(mix(p[0], s[0], f), 0.38 + sin(f * PI) * 1.15, mix(p[1], s[1], f)); b.rotation.set(tt * 6, tt * 3, 0); for (const a of L) { a.chute = a === A ? Math.max(0, 1 - f * 3.2) : a === B ? Math.max(0, (f - 0.72) / 0.28) : 0; a.olho = b.position; } }, cam: planos(S, [[3.2, (k) => [3.0 - k * 0.5, 1.5, 3.6, 0, 0.95, 0]], [6.2, (k) => [-1.95 + k * 0.25, 0.9, 2.95 - k * 0.2, 0.1, 0.95, 0]], [9, (k) => [0.6, 3.05 - k * 0.3, 4.1, 0, 0.7, -0.5]]]) };
    },
    function corrente(S) {
      const n = Math.min(10, S.jogs.length), R = 1.95, L = []; for (let i = 0; i < n; i++) { const an = i / n * PI * 2 + 0.15; const a = S.jogador(i, cos(an) * R, sin(an) * R, an + PI).faz(-1, 'ajoelha'); a.faz(6.3 + a.r * 0.15, 'vibra'); L.push(a); }
      const tec = S.tecnico(-3.9, 1.7, -0.5).faz(-1, 'baixa'), ax = S.equipe(0, 4.0, -1.4, 2.8).faz(-1, 'baixa'); tec.faz(6.6, 'palmas'); ax.faz(6.7, 'palmas');
      return { dur: 9, som: 0.1, leg: t(TX.l9), cam: planos(S, [[3.4, (k) => [3.7 - k * 0.6, 1.5 - k * 0.2, 3.1, 0, 0.7, 0]], [6.2, (k) => [cos(k * 0.9 + 2) * 0.5, 0.95, sin(k * 0.9 + 2) * 0.5, cos(k * 0.9) * 1.9, 0.92, sin(k * 0.9) * 1.9]], [9, (k) => [-3.2 + k * 0.5, 2.7 - k * 0.3, 3.7, 0, 0.95, 0]]]) };
    },
    // (8.4.0) o goleiro e as bolinhas de tênis: o preparador joga, ele pega com uma mão e com a outra
    function reflexo(S) {
      const gk = Math.max(0, S.jogs.findIndex((j) => j.gk)), G = S.jogador(gk, 1.5, 0.3, PI).faz(-1, 'base'), T1 = S.equipe(0, -1.7, 0.3, 0).faz(-1, 'segura'), lan = [1.0, 1.9, 2.8, 3.9, 4.6, 5.3, 6.4, 7.0], alvo = [[1.45, 0.5], [1.2, -0.55], [1.86, 0.2], [0.9, 0.62], [1.55, -0.42], [1.3, 0.6], [1.82, -0.25], [1.1, 0.4]];
      lan.forEach((q) => { T1.faz(q - 0.16, 'arremessa'); T1.faz(q + 0.42, 'segura'); }); G.faz(7.9, 'vibra'); T1.faz(7.9, 'palmas'); const B = lan.map(() => S.coisa(malha((L) => { L.caixa(0.1, 0.1, 0.1, 0xd8f040, 0, 0, 0); L.caixa(0.1, 0.1, 0.1, 0xd8f040, 0, 0, 0, null, [45, 45, 0]); L.caixa(0.104, 0.02, 0.104, 0xf4f4f0, 0, 0, 0, null, [30, 0, 20]); })));
      const o = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => i !== gk), L = [[o[0], 3, 'joelhos'], [o[1], 4, 'chuteira'], [o[2], 5, 'bebeS'], [o[3], 6, 'joelhos'], [o[4], 10, 'musica']].map(([i, l, p]) => { const q = rotina(S.sentado(i, l), p); if (p !== 'chuteira' && p !== 'musica') q.olho = G; q.faz(8.0, 'palmasS'); return q; }); const e = S.jogador(o[5], 3.6, -1.3, PI - 0.5).faz(-1, 'cruzados'); e.olho = G; e.faz(8, 'palmas');
      const tec = S.tecnico(4.9, 1.7, PI + 0.3).faz(-1, 'queixo'); tec.olho = G;
      G.depois = (tt) => { let q = -1; for (let i = 0; i < lan.length; i++) if (tt >= lan[i] + 0.06) q = i; if (q < 0 || tt > lan[q] + 0.62 || tt > 7.7) return; const lado = alvo[q][1] > 0 ? 1 : -1, k = suave((tt - lan[q] - 0.06) / 0.2) * (1 - suave((tt - lan[q] - 0.42) / 0.2)), r = ik(lado, [mix(0.36, 0.42, k), mix(0.86, alvo[q][0], k), mix(lado * 0.4, alvo[q][1], k)], [-0.3, -0.7, lado]), b = lado > 0 ? G.m.bracoD : G.m.bracoE; b.rotation.set(r[1], 0, r[0]); usarCotovelo(b, r[2] || 0.001, r[3] || 0.001); };
      return { dur: 9.4, leg: t(TX.l10, G.nome || S.jogs[gk].nome), quadro: (tt) => { B.forEach((b, i) => { const k = (tt - lan[i]) / 0.3; b.visible = k > 0 && k < 1.7; const q = Math.min(1, k), x1 = G.x - 0.46, z1 = G.z - alvo[i][1]; b.position.set(mix(T1.x + 0.46, x1, q), mix(1.12, alvo[i][0], q) + sin(q * PI) * 0.16, mix(T1.z, z1, q)); b.rotation.set(tt * 12, 0, tt * 9); }); }, cam: planos(S, [[3.4, (k) => [-2.9 + k * 0.4, 1.7, 1.9 - k * 0.2, 1.2, 1.15, 0.1]], [6.1, (k) => [-0.35 + k * 0.2, 1.35, 1.75 - k * 0.2, 1.5, 1.24, 0.25]], [9.4, (k) => [3.6 - k * 0.4, 1.9, 2.9 - k * 0.3, -0.2, 1.1, -0.5]]]) };
    },
    // as pias e o espelho: a água no rosto, o cabelo, a fita no pulso
    function espelho(S) {
      const a = S.jogador(0, -4.6, 3.5, PI / 2).faz(-1, 'pia'), b = S.jogador(1, -5.5, 3.5, PI / 2).faz(-1, 'cabelo'), c = S.jogador(2, -3.7, 3.5, PI / 2).faz(-1, 'encosta'); a.faz(2.6, 'encosta'); a.faz(4.4, 'tapaRosto'); a.faz(6.4, 'gola', -PI / 2 - 0.35); toalha(a); b.faz(4.0, 'gola'); b.faz(6.6, 'solta', -PI / 2 + 0.3); c.faz(3.2, 'reza'); c.faz(6.8, 'parado', -PI / 2);
      const L = [[3, 2, 'chuteira'], [4, 3, 'joelhos'], [5, 5, 'meiao'], [6, 7, 'foco'], [7, 11, 'bebeS']].map(([i, l, p]) => rotina(S.sentado(i, l), p)), d = S.jogador(8, -5.9, 1.5, 0.3).faz(-1, 'luvas'), ms = S.equipe(1, -1.5, 3.7, PI).faz(-1, 'prancheta'); const tec = S.tecnico(3.2, 0.2, PI).faz(-1, 'relogio'); tec.faz(3, 'cintura');
      const ag = S.coisa(malha((K) => { for (let i = 0; i < 9; i++) K.caixa(0.035, 0.05, 0.035, 0xbfe6ff, (i % 3) * 0.09 - 0.09, (i * 0.37 % 1) * 0.3, Math.floor(i / 3) * 0.06); }));
      return { dur: 9.2, som: 0.12, leg: t(TX.l11), quadro: (tt) => { const k = (tt * 1.7) % 1; ag.visible = tt < 2.5; ag.position.set(-4.6, 1.36 - k * 0.42, 3.98); }, cam: planos(S, [[3.2, (k) => [-1.9 - k * 0.5, 1.75, 1.9 + k * 0.2, -4.8, 1.15, 3.7]], [6.2, (k) => [-4.1 - k * 0.1, 1.5, 4.36, -4.66, 1.45, 3.5]], [9.2, (k) => [-2.4 + k * 0.6, 1.7 + k * 0.15, -0.6 - k * 0.3, -4.4, 1.15, 2.9]]]) };
    },
    // no chão: as pernas esticadas, a borboleta, o afundo e o preparador passando
    function noChao(S) {
      const P = [[0, -2.0, -0.6, -0.3, 'chao'], [1, -0.4, -1.4, 0.4, 'borboleta'], [2, 1.5, -0.7, 0.2, 'chao'], [3, -3.4, 0.7, 0.0, 'borboleta'], [4, 2.7, -1.9, -0.4, 'afundo'], [5, 3.6, 0.2, -0.5, 'quadril']], L = P.map(([i, x, z, r, p]) => { const a = S.jogador(i, x, z, -PI / 2 + r + PI).faz(-1, p); return a; }); const U = S.U, c1 = hexDe(U.camisa);
      const tap = S.coisa(malha((K) => { P.slice(0, 4).forEach(([, x, z, r], i) => { K.caixa(0.86, 0.03, 1.72, i % 2 ? 0x2f5f8f : c1, x + cos(PI / 2 + r) * 0.4, 0.02, z + sin(PI / 2 + r) * 0.4, null, [0, -r * 180 / PI, 0]); K.caixa(0.88, 0.032, 0.08, 0xf4f4f0, x, 0.021, z + 1.0, null, [0, -r * 180 / PI, 0]); }); }));
      const pr = S.equipe(1, -4.4, -2.3, 0).faz(-1, 'palmas'); const c = pr.anda(0.8, [[-2.5, -2.3]], 1.1, PI / 2, 'aponta'); pr.anda(c + 1.4, [[1.0, -2.45]], 1.3, PI / 2 - 0.2, 'palmas'); const s1 = rotina(S.sentado(6, 4), 'joelhos'), s2 = rotina(S.sentado(7, 7), 'musica'), s3 = rotina(S.sentado(8, 10), 'foco'); const tec = S.tecnico(4.8, -1.6, PI).faz(-1, 'prancheta'); L.forEach((a, i) => a.faz(7.6 + i * 0.15, i > 3 ? 'solta' : 'chao')); s1.olho = L[1];
      return { dur: 9.4, som: 0.1, leg: t(TX.l12), cam: planos(S, [[3.4, (k) => [-4.4 + k * 1.6, 0.85, 2.9 - k * 0.2, -0.6, 0.62, -0.3]], [6.4, (k) => [0.4 - k * 0.6, 0.55, 2.7 - k * 0.3, -0.6, 0.55, -1.0]], [9.4, (k) => [3.9 - k * 0.5, 2.5 - k * 0.2, 3.3, -0.7, 0.5, -0.4]]]) };
    },
    // o escudo no chão: a fila contorna, cada um se abaixa, toca nele e sai pela porta
    function escudo(S) {
      const N = Math.min(7, S.jogs.length), L = [], vez = 1.3; for (let i = 0; i < N; i++) { const a = S.jogador(i, -3.6 - i * 0.25, -1.6 + (i % 2) * 0.5 - Math.floor(i / 2) * 0.2, 0.3); a.faz(-1, ['solta', 'parado', 'luvas'][i % 3]); const t0 = 0.2 + i * vez, c = a.anda(t0, [[-2.2, 0.15], [-1.62, 0.1]], 1.9, 0, 'parado'); a.faz(c, 'tocaChao'); a.anda(c + 1.0, [[-1.5, 1.6], [-0.2, 2.8], [0, 4.7], [0, 9]], 1.75); L.push(a); }
      const tec = S.tecnico(1.5, 3.2, PI + 0.3).faz(-1, 'palmas'), ax = S.equipe(0, -3.1, 2.7, -0.7).faz(-1, 'cruzados'); tec.olho = { x: -0.6, z: 1.4 }; for (let i = N; i < Math.min(N + 3, S.jogs.length); i++) S.jogador(i, 2.6 + (i - N) * 1.0, -1.9 + (i - N) * 0.3, PI - 0.3).faz(-1, ['alonga', 'solta', 'cintura'][i - N]);
      return { dur: 9.6, som: 0.24, leg: t(TX.l13), cam: planos(S, [[3.6, (k) => [0.9 - k * 0.3, 0.62 + k * 0.1, -1.9 + k * 0.2, -1.4, 0.72, 0.1]], [6.8, (k) => [1.9 - k * 0.4, 1.9, -2.3 + k * 0.3, -1.1, 0.85, 1.3]], [9.6, (k) => [2.7 - k * 0.5, 1.8, -0.9 + k * 0.5, -0.9, 0.95, 2.0]]]) };
    },
    // pedra, papel e tesoura: três rodadas, a turma em volta, um ganha
    function aposta(S) {
      const a = S.jogador(0, -0.62, 0.4, 0).faz(-1, 'jokempo'), b = S.jogador(1, 0.62, 0.4, PI).faz(-1, 'jokempo'); a.g = [0, 1, 1]; b.g = [2, 0, 0]; const R = [[-1.7, -0.9, 0.6], [-0.6, -1.35, 1.3], [0.6, -1.4, 1.9], [1.75, -0.8, 2.6], [-2.5, 0.4, 0.0]], L = R.map(([x, z, an], i) => { const q = S.jogador(i + 2, x, z, an).faz(-1, ['cruzados', 'cintura', 'palmas', 'queixo', 'cruzados'][i]); q.olho = i % 2 ? a : b; q.faz(6.7 + i * 0.08, ['vibra', 'cabeca', 'vibra', 'palmas', 'vibra'][i]); return q; });
      a.faz(6.6, 'cabeca'); b.faz(6.6, 'vibra'); a.faz(8.0, 'toca'); b.faz(8.2, 'toca'); [[7, 1, 'chuteira'], [8, 7, 'joelhos'], [9, 11, 'bebeS']].forEach(([i, l, p]) => rotina(S.sentado(i, l), p)); const tec = S.tecnico(4.4, -0.4, PI).faz(-1, 'cruzados'); tec.olho = a; tec.faz(7.0, 'palmas');
      return { dur: 9.6, som: 0.12, leg: t(TX.l14), cam: planos(S, [[2.6, (k) => [2.6 - k * 0.5, 1.8, 3.1 - k * 0.3, 0, 1.05, -0.1]], [6.5, (k) => [0.3 - k * 0.6, 1.35, 2.15 - k * 0.25, 0, 1.12, 0.3]], [9.6, (k) => [-1.6 + k * 0.4, 1.7 + k * 0.2, 2.9 + k * 0.3, 0.1, 1.2, 0]]]) };
    },
  ];
  // o toque da rodinha (a perna sobe quando a bola chega) e a bola da embaixadinha
  PO.toque = (c, a) => { const k = a.chute || 0; return { lean: -0.06, cab: -0.05, lRz: 0.8 * k, jR: -0.25 * k, y: 0, mE: [0.12, 0.88 + k * 0.1, -0.56], mD: [0.12 - k * 0.12, 0.88 + k * 0.1, 0.56] }; };
  function bolaNoPe(a, b, tt) { const u = (tt * 1.5 + a.r) % 2, s = u < 1 ? 1 : -1, k = u % 1, c = cos(a.ang), n = sin(a.ang), f = 0.42, l = s * 0.13; b.position.set(a.x + c * f - n * l, 0.36 + Math.abs(cos(k * PI)) * 0.55, a.z + n * f + c * l); b.rotation.set(0, 0, -tt * 7); }
  // a mão de quem passa bate na mão do técnico (a cena da saída)
  const comBatida = (a) => { const q = a.depois; a.depois = (tt, P) => { if (q) q(tt, P); if (a.bate > 0) { const r = ik(1, [mix(0.06, 0.1, a.bate), mix(0.75, 1.36, a.bate), mix(0.42, 0.62, a.bate)], [-0.3, -0.8, 0.8]); a.m.bracoE.rotation.z *= 1; a.m.bracoD.rotation.set(r[1], 0, r[0]); usarCotovelo(a.m.bracoD, r[2] || 0.001, r[3] || 0.001); } }; };

  // v: 0 a 9 (as cenas acima). Devolve { g, dur, leg, som, quadro(t) (os bonecos e a câmera no instante t), fechar }
  function entrada(v, op) {
    const S = palco(Object.assign({}, op, { antes: true })), C = CENAS[((v % CENAS.length) + CENAS.length) % CENAS.length](S);
    if (C.bate) C.bate.forEach(comBatida);
    return { g: S.g, S, dur: C.dur, leg: C.leg, som: C.som == null ? 0.09 : C.som, quadro: (tt) => { if (C.quadro) C.quadro(tt); S.quadro(tt); C.cam(tt); }, fechar: S.fechar };
  }

  // ================================================================== OS TÉCNICOS À BEIRA DO CAMPO (tecnicos[] do jogo.js; o campo fica em z+)
  //   As manias: cada uma é uma lista de atos a partir do instante t0, com o técnico em (x, z), de frente para o campo.
  const MANIAS = {                                                        // [de quanto ele parte para o lado, os atos]
    concha: [-1.5, (a, t0, x, z, s) => { const c = a.anda(t0, [[x, z]], 1.35, PI / 2, 'concha'); a.faz(c + 1.6, 'aponta'); }],
    anda: [-1.3, (a, t0, x, z, s) => { const c = a.anda(t0, [[x + s * 0.3, z]], 1.0, PI / 2, 'queixo'); a.anda(c + 0.7, [[x - s * 0.7, z]], 1.0, PI / 2, 'cintura'); }],
    prancheta: [0, (a, t0, x, z, s) => { a.faz(t0, 'prancheta'); a.pr = naMao(a, -1, malha((L) => { L.caixa(0.3, 0.02, 0.24, 0x8a5f33, 0.1, 0, 0.05); L.caixa(0.27, 0.022, 0.2, 0xf4f4f0, 0.1, 0.004, 0.05); L.caixa(0.04, 0.03, 0.1, 0x9aa1a9, 0.22, 0.01, 0.05); }), 0.04, -0.02, 0.02, 0, 0, 0.9); a.faz(t0 + 1.9, 'aponta'); }],
    relogio: [-0.9, (a, t0, x, z, s) => { const c = a.anda(t0, [[x, z]], 1.2, PI / 2, 'relogio'); a.faz(c + 1.2, 'palmas'); }],
    peito: [0, (a, t0) => { a.faz(t0, 'peito'); }],
    gola: [0, (a, t0) => { a.faz(t0, 'gola'); a.faz(t0 + 1.6, 'cruzados'); }],
    agacha: [0, (a, t0) => { a.faz(t0, 'cintura'); a.faz(t0 + 0.7, 'agacha'); }],
    chama: [0, (a, t0, x, z, s) => { a.faz(t0, 'chama', PI / 2 + s * 0.4); a.faz(t0 + 1.5, 'fala', PI / 2 + s * 0.4); }],
    // (8.4.0) mais quatro: a garrafinha, o assobio de dois dedos, o bloquinho e o número com a mão para o time
    agua: [0, (a, t0, x, z, s) => { a.faz(t0 - 0.4, 'cintura'); a.faz(t0 + 0.3, 'bebeP'); a.pr = garrafa(a); a.faz(t0 + 2.4, 'cintura', PI / 2 - s * 0.3); }],
    assobio: [-0.8, (a, t0, x, z, s) => { const c = a.anda(t0, [[x, z + 0.2]], 1.4, PI / 2, 'assobia'); a.faz(c + 1.2, 'aponta'); }],
    anota: [0, (a, t0) => { a.faz(t0, 'escreve'); a.pr = naMao(a, -1, malha((L) => { L.caixa(0.2, 0.02, 0.15, 0x1b1d22, 0.08, 0, 0.04); L.caixa(0.18, 0.024, 0.13, 0xf4f4f0, 0.08, 0.002, 0.04); }), 0.04, -0.02, 0.02, 0, 0, 0.9); a.faz(t0 + 2.2, 'queixo'); }],
    conta: [-0.9, (a, t0, x, z, s) => { const c = a.anda(t0, [[x, z + 0.4]], 1.4, PI / 2, 'ceu'); a.faz(c + 1.3, 'palmas'); }],
    bravo: [-1.1, (a, t0, x, z, s) => { const c = a.anda(t0, [[x, z + 0.3]], 1.6, PI / 2 - s * 0.3, 'bravo'); a.faz(c + 1.5, 'cintura'); }],
  };
  let ultMania = [];
  function tecnicosCena(v, op) {
    const TT = (typeof tecnicos !== 'undefined' ? tecnicos : []).slice(0, 2), n0 = TT[0].nome || '', n1 = TT[1].nome || '', z = TT[0].z + 0.35, extra = [], A = TT.map((q) => ator(q.mesh, q.x, z, PI / 2));
    let dur = 6.4, leg, cam, quadro = null; const CAM = (px, py, pz, tx, ty, tz) => { camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); };
    if (v === 0) {                                                       // o cumprimento: os dois andam até o meio, apertam a mão, trocam uma palavra e voltam
      const zc = z + 0.55; A[0] = ator(TT[0].mesh, -3.4, z, 0); A[1] = ator(TT[1].mesh, 3.4, z, PI);
      const c = A[0].anda(0.1, [[-0.47, zc]], 1.35, 0, 'aperto'); A[1].anda(0.1, [[0.47, zc]], 1.35, PI, 'aperto'); A[0].latOmbro = 0.36; A[0].hOmbro = 1.33;
      A[0].faz(c + 1.5, 'ombro', 0); A[1].faz(c + 1.5, 'fala', PI); A[0].anda(c + 3.1, [[-4, z]], 1.4); A[1].anda(c + 3.0, [[4, z]], 1.4); A[1].olho = (tt) => (tt > c && tt < c + 3 ? A[0] : null); A[0].olho = (tt) => (tt > c && tt < c + 3 ? A[1] : null);
      dur = 7.4; leg = t(TX.t0, n0, n1); cam = (tt) => { if (tt < c - 0.4) CAM(0.4 - tt * 0.15, 1.55, z + 5.4, 0, 1.15, z); else if (tt < c + 3) { const k = suave((tt - c + 0.4) / 3.4); CAM(-0.5 + k * 1.0, 1.55, zc + 2.35, 0, 1.28, zc); } else CAM(0, 1.9, z + 6.2, 0, 1.0, z); };
    } else if (v === 2 && op && op.auxiliar) {                           // a conversa com o auxiliar: um plano para cada banco
      [0, 1].forEach((i) => { const s = i ? -1 : 1, x = TT[i].x, ax = op.auxiliar(i); extra.push(ax); const b = ator(ax, x + s * 1.02, z + 0.1, PI / 2 + s * 1.15); A.push(b); A[i] = ator(TT[i].mesh, x, z, PI / 2 - s * 1.15); const q = i ? 3.3 : 0; A[i].faz(q - 0.5, i ? 'fala' : 'prancheta'); if (!i) MANIAS.prancheta[1](A[i], 0, x, z, s); else A[i].faz(q + 1.8, 'aponta', PI / 2); b.faz(q - 0.5, i ? 'queixo' : 'fala'); b.faz(q + 1.9, i ? 'fala' : 'aponta', i ? null : PI / 2); b.olho = A[i]; A[i].olho = i ? b : null; });
      dur = 6.6; leg = t(TX.t2, n0, n1); cam = (tt) => { const i = tt < 3.3 ? 0 : 1, k = (tt - i * 3.3) / 3.3, s = i ? -1 : 1, x = TT[i].x + s * 0.5; CAM(x - 0.6 + k * 0.5, 1.58, z + 2.9, x, 1.24, z); };
    } else if (v === 3) {                                                // o aceno para a torcida
      [0, 1].forEach((i) => { const s = i ? -1 : 1, q = i ? 3.2 : 0, x = TT[i].x; A[i] = ator(TT[i].mesh, x - s * 1.3, z, PI / 2); const c = A[i].anda(q + 0.05, [[x, z + 0.7]], 1.35, PI / 2, i ? 'acena' : 'acenaDois'); A[i].faz(c + 1.5, i ? 'peito' : 'palmas'); });
      dur = 6.6; leg = t(TX.t3, n0, n1); cam = (tt) => { const i = tt < 3.2 ? 0 : 1, k = (tt - i * 3.2) / 3.4, x = TT[i].x; CAM(x + (i ? -1 : 1) * (0.7 - k * 0.3), 1.15 + k * 0.25, z + 3.3 - k * 0.25, x, 1.36, z + 0.5); };
    } else if (v === 4) {                                                // (8.4.0) um deles tira satisfação com o quarto árbitro, que só aponta para o relógio
      const q = makeAthlete({ camisa: '#161616', listra: '#E8C547', gola: '#3a3a3a', numero: '', calcao: '#161616', meia: '#161616', meiao: 1, sola: '#E8C547', pele: '#946042', cabelo: '#1c140f', estilo: 5, nome: ' ', fundoNome: 'rgba(0,0,0,0)' }); extra.push(q); const qa = ator(q, 0.55, z + 0.1, PI), i = 0, x = TT[i].x; A[0] = ator(TT[0].mesh, x, z, 0); const c = A[0].anda(0.1, [[-0.5, z + 0.1]], 1.7, 0, 'bravo'); A[0].faz(c + 1.9, 'relogio', 0); A[0].faz(c + 3.2, 'cabeca', 0); A[0].faz(c + 4.2, 'cintura', PI / 2); qa.faz(-1, 'cruzados'); qa.faz(c + 1.0, 'relogio', PI); qa.faz(c + 2.3, 'fala', PI); qa.olho = (tt) => (tt < c + 4 ? A[0] : null); A[1] = ator(TT[1].mesh, TT[1].x, z, PI / 2); A[1].faz(-1, 'cruzados'); A[1].olho = A[0]; A.push(qa);
      dur = c + 5.2; leg = t(TX.t4, n0); cam = (tt) => { if (tt < c - 0.2) CAM(1.9 - tt * 0.1, 1.55, z + 3.9, -0.9 + tt * 0.35, 1.2, z); else { const k = suave((tt - c + 0.2) / 5); CAM(0.9 - k * 1.5, 1.55 + k * 0.1, z + 2.7 - k * 0.2, 0.05, 1.32, z + 0.1); } };
    } else if (v === 5 && op && op.reservas && op.reservas.length > 1) { // a fila do banco: a mão, o abraço e a palavra para cada reserva
      const R = op.reservas.slice(0, 4), x0 = TT[0].x - 1.6, D = R.map((m, i) => { const a = ator(m, x0 + i * 1.12, z - 0.25, PI / 2); a.faz(-1, 'parado'); a.devolve = true; A.push(a); return a; }); A[0] = ator(TT[0].mesh, x0 - 2.0, z + 0.62, 0); let tt0 = 0.1; D.forEach((d, i) => { const c = A[0].anda(tt0, [[d.x, z + (i % 2 ? 0.7 : 0.62)]], 1.35, -PI / 2, i % 2 ? 'abraca' : 'aperto'); d.faz(c - 0.1, i % 2 ? 'abraca' : 'aperto'); d.faz(c + 0.95, ['palmas', 'vibra', 'cintura', 'palmas'][i]); d.olho = A[0]; tt0 = c + 0.9; }); A[0].faz(tt0 + 0.1, 'palmas', -PI / 2);
      A.splice(1, 1); dur = tt0 + 1.5; leg = t(TX.t5, n0); cam = (tt) => { const k = tt / dur, x = mix(x0 - 0.6, x0 + 2.8, k); CAM(x + 1.3, 1.62, z + 3.0 - k * 0.3, x + 0.2, 1.22, z + 0.1); };
    } else if (v === 6 && op && op.jogador) {                            // a última palavra no ouvido de um jogador
      const x = TT[0].x, J = ator(op.jogador, x + 0.86, z + 0.7, PI / 2 + 0.1); J.devolve = true; A.push(J); A[0] = ator(TT[0].mesh, x - 0.8, z + 0.55, 0.1); const c = A[0].anda(0.1, [[x + 0.02, z + 0.7]], 1.2, PI / 2 - 0.32, 'abracoLado'); J.faz(-1, 'cintura'); J.faz(c + 0.4, 'parado', PI / 2 + 0.25); J.olho = (tt) => (tt > c + 0.3 && tt < c + 2.4 ? A[0] : null); A[0].faz(c + 2.4, 'apontaE', PI / 2 - 0.1); J.faz(c + 3.9, 'palmas', PI / 2); A[0].faz(c + 4.0, 'tapinha', 0.1);
      A.splice(1, 1); dur = c + 5.4; leg = t(TX.t6, n0, op.nomeJogador || ''); cam = (tt) => { const k = suave(tt / dur); CAM(x + 0.9 - k * 0.8, 1.6, z + 3.4 - k * 0.55, x + 0.42, 1.32, z + 0.65); };
    } else if (v === 7) {                                                // o espelho: os dois fazem o mesmo gesto, ao mesmo tempo, sem se ver
      const G2 = embaralha(['queixo', 'cruzados', 'relogio', 'cabeca', 'cintura', 'gola']).slice(0, 3), Q = 1.45; [0, 1].forEach((i) => { A[i] = ator(TT[i].mesh, TT[i].x, z + 0.2, PI / 2); G2.forEach((g, k) => A[i].faz(k * 2 * Q - 0.6, g)); A[i].faz(6 * Q, 'parado', PI / 2 + (i ? 1 : -1) * 0.75); A[i].r = 0.4; }); A[0].olho = (tt) => (tt > 6 * Q + 0.2 ? A[1] : null); A[1].olho = (tt) => (tt > 6 * Q + 0.2 ? A[0] : null);
      dur = 6 * Q + 2.2; leg = t(TX.t7, n0, n1); cam = (tt) => { if (tt < 6 * Q) { const i = Math.floor(tt / Q) % 2, k = (tt % Q) / Q, x = TT[i].x; CAM(x + (i ? 0.5 : -0.5) * (1 - k * 0.4), 1.5, z + 2.9 - k * 0.15, x, 1.3, z + 0.2); } else { const k = suave((tt - 6 * Q) / 2); CAM(0, 1.8 + k * 0.2, z + 7.6 + k * 0.5, 0, 1.15, z); } };
    } else {                                                             // cada um com a sua mania (duas das nove, sem repetir as últimas)
      const L = embaralha(Object.keys(MANIAS)).filter((k) => !ultMania.includes(k)), m = [L[0], L[1]]; ultMania = m.concat(ultMania).slice(0, 4); if (op && op.manias) { m[0] = op.manias[0]; m[1] = op.manias[1]; }
      [0, 1].forEach((i) => { const s = i ? -1 : 1, x = TT[i].x, q = i ? 3.2 : 0; A[i] = ator(TT[i].mesh, x + s * MANIAS[m[i]][0], z, PI / 2); A[i].faz(-5, 'cintura'); MANIAS[m[i]][1](A[i], q + 0.15, x, z, s); });
      dur = 6.5; leg = t(TX.t1, n0, n1); cam = (tt) => { const i = tt < 3.2 ? 0 : 1, k = (tt - i * 3.2) / 3.3, s = i ? -1 : 1, x = TT[i].x; if (i) CAM(x + s * (1.0 - k * 0.4), 1.6, z + 3.1, x, 1.2, z); else CAM(x - 1.1 + k * 0.7, 1.35, z + 3.2 - k * 0.3, x, 1.22, z); };
    }
    for (const e of extra) { if (e.etiqueta) e.etiqueta.visible = false; ATLETAS.delete(e); scene.add(e.raiz); }
    return { dur, leg, quadro: (tt) => { if (quadro) quadro(tt); for (const a of A) { a.quadro(tt); if (a.devolve) a.m.raiz.visible = true; } cam(tt); }, fechar: () => { for (const a of A) { if (a.pr && a.pr.parent) { a.pr.parent.remove(a.pr); a.pr.geometry.dispose(); } } for (const q of TT) { soltar(q.mesh); q.mesh.raiz.position.set(q.x, 0, q.z); } for (const a of A) if (a.devolve) soltar(a.m); for (const e of extra) descartarBoneco(e.raiz); } };
  }

  const _t = { PO, LUG, ik, sala, BASE, CENAS, MANIAS };
  window.FutebolJS.registrarFase({ id: 'vestiario', nome: 'O vestiário', nucleoMinimo: '9.5.0', iniciar: async () => {}, entrada, tecnicos: tecnicosCena, palco, ator, garrafa, toalha, camisaNaMao, naMao, segura, microfone, COISA, malha, rotina, planos, PO, adaptar, andando, misturar, BASE, nomePose, embaralha, suave, soltar, SENT, PE, LUG, N_ENTRADA: CENAS.length, N_TECNICOS: 8, _t, _tx: TX });
})();
