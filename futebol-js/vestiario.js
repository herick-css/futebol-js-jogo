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
   - AS CENAS DA ENTRADA (10): palestra no quadro, a roda, cada um no seu ritual, o capitão puxa o grito, o batuque, a saída para o
     campo, o técnico de um em um, a entrega da camisa, a rodinha de bola e a corrente de mãos dadas.
   - OS TÉCNICOS (4 jeitos, com 9 manias sorteadas): o cumprimento no meio, cada um com a sua mania, a conversa com o auxiliar e o aceno
     para a torcida.
   - DESEMPENHO: a sala inteira são 7 malhas; até 14 bonecos, só enquanto a cena roda (a mesma conta de antes). Tudo é descartado no fim.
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
    t0: X('{0} e {1} se cumprimentam antes do jogo', '{0} and {1} shake hands before the game', '{0} y {1} se saludan antes del partido', '{0} e {1} si salutano prima della partita', '{0} et {1} se saluent avant le match'),
    t1: X('{0} e {1}: cada um com a sua mania', '{0} and {1}: each with their own habit', '{0} y {1}: cada uno con su manía', '{0} e {1}: ognuno con la sua mania', '{0} et {1} : chacun sa manie'),
    t2: X('{0} e {1} acertam os últimos detalhes', '{0} and {1} settle the last details', '{0} y {1} ajustan los últimos detalles', '{0} e {1} sistemano gli ultimi dettagli', '{0} et {1} règlent les derniers détails'),
    t3: X('{0} e {1} saúdam a torcida', '{0} and {1} greet the fans', '{0} y {1} saludan a la afición', '{0} e {1} salutano i tifosi', '{0} et {1} saluent les supporters'),
  };

  // ================================================================== AS MÃOS NO LUGAR CERTO (ombro 1,27 m; braço 0,30; antebraço até a mão 0,27)
  function ik(lado, c, polo) {                                            // c e polo no espaço do corpo; devolve os 4 ângulos do braço
    const S = [0, 1.27, lado * 0.39], v = [c[0] - S[0], c[1] - S[1], c[2] - S[2]], d0 = Math.hypot(v[0], v[1], v[2]) || 0.001, d = lim(d0, 0.1, 0.562);
    const u = v.map((q) => q / d0), a = (0.09 - 0.0729 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, 0.09 - a * a));
    const pu = polo[0] * u[0] + polo[1] * u[1] + polo[2] * u[2]; let p = [polo[0] - pu * u[0], polo[1] - pu * u[1], polo[2] - pu * u[2]]; const pl = Math.hypot(p[0], p[1], p[2]) || 1; p = p.map((q) => q / pl);
    const e = [u[0] * a + p[0] * h, u[1] * a + p[1] * h, u[2] * a + p[2] * h], d1 = e.map((q) => q / 0.3);
    const x = -Math.asin(lim(d1[2], -1, 1)), z = Math.atan2(d1[0], -d1[1]);
    const w = [(u[0] * d - e[0]) / 0.27, (u[1] * d - e[1]) / 0.27, (u[2] * d - e[2]) / 0.27];
    const lx = w[0] * cos(z) + w[1] * sin(z), ly0 = -w[0] * sin(z) + w[1] * cos(z), ly = ly0 * cos(x) + w[2] * sin(x), lz = -ly0 * sin(x) + w[2] * cos(x);
    return [z, x, -Math.asin(lim(lz, -1, 1)), Math.atan2(lx, -ly)];
  }
  // ================================================================== AS POSES. Mãos (mE, mD): [frente, altura, lado] a partir do chão embaixo do quadril
  const BASE = { y: 0, lean: 0, roll: 0, lLz: 0, lRz: 0, lLx: 0.03, lRx: -0.03, jL: 0, jR: 0, cab: 0, vira: 0, mE: [0.06, 0.73, -0.44], mD: [0.06, 0.73, 0.44], pE: [-1, -0.1, -0.6], pD: [-1, -0.1, 0.6] };
  const ASSENTO = 0.365;                                                  // o topo do banco
  const sent = (o, h) => Object.assign({ y: (h || ASSENTO) - 0.635, lLz: 1.5, lRz: 1.5, lLx: 0.1, lRx: -0.1, jL: -1.5, jR: -1.5, mE: [0.27, 0.6, -0.2], mD: [0.27, 0.6, 0.2], pE: [-0.8, -0.6, -0.55], pD: [-0.8, -0.6, 0.55] }, o);
  const bebe = (c) => { const u = c % 4.6, k = u < 0.5 ? suave(u / 0.5) : u < 1.7 ? 1 : u < 2.2 ? 1 - suave((u - 1.7) / 0.5) : 0; return k; };
  const PO = {
    // ---- sentado no banco
    joelhos: (c, a) => sent({ lean: -0.12 + sin(c * 1.6) * 0.015, cab: sin(c * 1.1) * 0.05, jL: -1.5 - Math.max(0, sin(c * (9 + a.r * 4))) * 0.1 * (a.r > 0.5 ? 1 : 0), lLz: 1.5 + Math.max(0, sin(c * (9 + a.r * 4))) * 0.07 * (a.r > 0.5 ? 1 : 0) }),   // as mãos nos joelhos; metade balança a perna
    foco: (c) => sent({ lean: -0.52 + sin(c * 1.4) * 0.02, cab: -0.34 + sin(c * 0.7) * 0.05, mE: [0.42, 0.63, -0.05], mD: [0.42, 0.61, 0.05], pE: [-0.3, -0.9, -0.5], pD: [-0.3, -0.9, 0.5], lLx: 0.2, lRx: -0.2 }),   // os cotovelos nas coxas, as mãos juntas, a cabeça baixa
    chuteira: (c, a) => { const s = Math.floor((c + a.r * 3) / 3.4) % 2, q = sin(c * 8) * 0.045, f = { lean: -0.86, cab: -0.22, mE: [0.5, 0.25 + q, -0.08], mD: [0.5, 0.25 - q, 0.05], pE: [0, 0.2, -1], pD: [0, 0.2, 1] }; if (s) { f.jL = -0.85; f.mE[2] -= 0.1; f.mD[2] -= 0.1; } else { f.jR = -0.85; f.mE[2] += 0.1; f.mD[2] += 0.1; } return sent(f); },   // amarra uma chuteira e depois a outra
    meiao: (c) => { const q = (sin(c * 3) + 1) / 2; return sent({ lean: -0.8, cab: -0.2, jR: -1.0, mE: [0.45, 0.2 + q * 0.16, 0.03], mD: [0.45, 0.2 + q * 0.16, 0.24], pE: [0, 0.2, -1], pD: [0, 0.2, 1] }); },
    bebeS: (c, a) => { const k = bebe(c + a.r * 4); return sent({ lean: -0.06 + 0.1 * k, cab: 0.28 * k, mD: [mix(0.3, 0.38, k), mix(0.62, 1.12, k), mix(0.2, 0.06, k)], pD: [-0.2, -0.8, 0.8] }); },
    falaS: (c, a) => { const f = Math.floor((c + a.r * 5) / 2.2) % 3 !== 2; return sent({ lean: -0.16, cab: sin(c * 2.6) * 0.07, mD: f ? [0.42 + sin(c * 5) * 0.05, 0.86 + sin(c * 6.3) * 0.07, 0.24] : [0.27, 0.6, 0.2] }); },
    musica: (c) => sent({ lean: -0.1 + sin(c * 8.4) * 0.02, cab: -0.1 + Math.abs(sin(c * 4.2)) * 0.16, jR: -1.5 - Math.max(0, sin(c * 8.4)) * 0.12, lRz: 1.5 + Math.max(0, sin(c * 8.4)) * 0.08, mE: [0.27, 0.6 + Math.max(0, sin(c * 8.4)) * 0.04, -0.2] }),   // de fone, no ritmo
    palmasS: (c, a) => { const q = Math.max(0, sin(c * (a.pal || 9))) * 0.11; return sent({ lean: -0.1, mE: [0.4, 0.83, -0.03 - q], mD: [0.4, 0.83, 0.03 + q], pE: [-0.2, -0.8, -1], pD: [-0.2, -0.8, 1] }); },
    batuque: (c, a) => { const q = Math.max(0, sin(c * 10.5)) * 0.13, w = Math.max(0, sin(c * 10.5 + PI)) * 0.13; return sent({ lean: -0.2 + sin(c * 5.25) * 0.04, cab: sin(c * 5.25) * 0.09, mE: [0.24, 0.6 + q, -0.17], mD: [0.24, 0.6 + w, 0.17] }); },   // as mãos batucam nas coxas
    maca: (c) => sent({ lean: 0.12, cab: -0.12, mE: [-0.14, 0.9, -0.4], mD: [-0.14, 0.9, 0.4], lLz: 1.55, lRz: 1.55, jL: -0.04, jR: -0.04 }, 0.8),   // (8.1.4) sentado na maca com as duas pernas esticadas em cima dela (a canela dobrada atravessava o colchão)
    exausto: (c) => { const r = sin(c * 3.1); return sent({ lean: 0.1 + r * 0.03, cab: 0.16 + r * 0.05, lLz: 1.35, jL: -1.2, lRz: 1.35, jR: -1.2, mE: [0.12, 0.42, -0.42], mD: [0.12, 0.42, 0.42] }); },   // largado no banco, respirando fundo
    maosRosto: (c) => sent({ lean: -0.5, cab: -0.3, mE: [0.47, 0.97, -0.09], mD: [0.47, 0.97, 0.09], pE: [0.1, -1, -0.5], pD: [0.1, -1, 0.5] }),
    // ---- de pé
    parado: (c, a) => ({ lean: sin(c * 1.5 + a.r * 6) * 0.012, roll: sin(c * 0.6 + a.r * 6) * 0.012, cab: sin(c * 0.9 + a.r * 6) * 0.04 }),
    cruzados: (c, a) => ({ lean: 0.02 + sin(c * 1.5 + a.r * 6) * 0.012, cab: sin(c * 0.9 + a.r * 5) * 0.05, mE: [0.25, 1.07, 0.13], mD: [0.29, 1.0, -0.13], pE: [0.3, -0.6, -1], pD: [0.3, -0.6, 1] }),
    cintura: (c, a) => ({ lean: -0.03 + sin(c * 1.7 + a.r * 6) * 0.015, cab: sin(c + a.r * 5) * 0.05, mE: [0.04, 0.9, -0.36], mD: [0.04, 0.9, 0.36], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }),
    cansado: (c) => { const r = sin(c * 3.4); return { lean: -0.62 + r * 0.05, cab: 0.1, lLz: 0.3, lRz: 0.3, jL: -0.45, jR: -0.45, y: -0.045, mE: [0.27, 0.52, -0.16], mD: [0.27, 0.52, 0.16], pE: [-0.3, 0, -1], pD: [-0.3, 0, 1] }; },   // as mãos nos joelhos, em pé
    queixo: (c) => ({ cab: -0.08, mE: [0.24, 1.02, 0.14], mD: [0.34, 1.33, 0.12], pE: [0.3, -0.6, -1], pD: [0.2, -1, 0.5] }),
    fala: (c, a) => { const g = Math.floor((c + a.r * 3) / 1.7) % 3; return { lean: -0.05 + sin(c * 2.1) * 0.02, cab: sin(c * 3) * 0.05, mD: g === 0 ? [0.44, 1.08 + sin(c * 7) * 0.08, 0.2] : g === 1 ? [0.36, 1.22 + sin(c * 9) * 0.06, 0.3] : [0.42, 1.02 + sin(c * 5) * 0.05, 0.34], mE: g === 1 ? [0.06, 0.9, -0.36] : [0.4, 1.02 + sin(c * 6 + 1) * 0.08, -0.28], pE: g === 1 ? [-0.4, 0, -1] : [-0.3, -0.8, -0.8], pD: [-0.3, -0.8, 0.8] }; },
    bravo: (c) => { const k = Math.abs(sin(c * 4.4)); return { lean: -0.17 - k * 0.05, cab: 0.08, mD: [0.46, 1.12 + k * 0.24, 0.22], mE: [0.3, 1.02 + sin(c * 6) * 0.14, -0.4], pD: [-0.2, -0.6, 1], pE: [-0.4, -0.5, -1] }; },   // o dedo em riste, o corpo para a frente
    aponta: (c) => ({ lean: -0.04, mD: [0.5, 1.33 + sin(c * 3) * 0.05, 0.24 + sin(c * 1.9) * 0.08], mE: [0.04, 0.9, -0.36], pD: [-0.2, -1, 0.4], pE: [-0.4, 0, -1] }),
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
    roda: (c, a) => { const p = a.pula ? Math.max(0, sin(c * 8.2)) : 0; return { y: p * 0.12, lean: mix(-0.32, -0.12, p), cab: mix(-0.28, 0, p) + sin(c * 2.4) * 0.03, mE: [0.1, 1.42, -0.86], mD: [0.1, 1.42, 0.86], pE: [-0.4, -1, 0], pD: [-0.4, -1, 0], jL: -p * 0.3, jR: -p * 0.3, lLz: p * 0.15, lRz: p * 0.15 }; },   // abraçado nos ombros dos dois do lado
    centro: (c, a) => ({ lean: -0.3, cab: -0.15, mD: [0.52, 1.02 + (a.sobe ? 0.62 : 0) + sin(c * 5) * 0.03, 0.05], mE: [0.05, 0.92, -0.36], pD: [-0.2, -1, 0.5], pE: [-0.4, 0, -1] }),   // a mão no meio da roda
    ajoelha: (c, a) => ({ y: -0.42, lean: -0.05, cab: -0.36, lLz: 0.12, lRz: 0.12, jL: -1.66, jR: -1.66, mE: [0.1, 0.42, -0.62], mD: [0.1, 0.42, 0.62] }),   // de joelhos, de mãos dadas com os dois do lado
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
    arremessa: (c, a, l) => { const k = suave(l / 0.35) * (1 - suave((l - 0.5) / 0.5)); return { lean: -0.3 * k, mD: [mix(0.1, 0.5, k), mix(0.8, 1.0, k), 0.4], pD: [-0.4, 0, 1], mE: [0.1, 0.95, -0.42] }; },
  };
  // o passo: f é a distância andada x 5,28. A perna de apoio não sai do chão (o quadril desce o tanto que a perna aberta encurta).
  function andando(f, v) {
    const A = lim(0.3 + v * 0.09, 0.3, 0.55), s = sin(f), c = cos(f), b = A * 0.62;
    return { y: -0.73 * (1 - cos(A * s)) * 0.8, lean: -0.02 - v * 0.02, roll: s * 0.012, lLz: A * s, lRz: -A * s, jL: -0.95 * Math.max(0, c) * (v > 0.3 ? 1 : 0.4) - 0.02, jR: -0.95 * Math.max(0, -c) * (v > 0.3 ? 1 : 0.4) - 0.02,
      mE: [0.06 - b * s * 0.52, 0.75 + Math.abs(s) * 0.02, -0.42], mD: [0.06 + b * s * 0.52, 0.75 + Math.abs(s) * 0.02, 0.42], pE: [-1, -0.1, -0.4], pD: [-1, -0.1, 0.4] };
  }
  const NUM = ['y', 'lean', 'roll', 'lLz', 'lRz', 'lLx', 'lRx', 'jL', 'jR', 'cab', 'vira'], VET = ['mE', 'mD', 'pE', 'pD'];
  function misturar(A, B, k) { const o = {}; for (const n of NUM) o[n] = mix(A[n], B[n], k); for (const n of VET) o[n] = [0, 1, 2].map((i) => mix(A[n][i], B[n][i], k)); return o; }
  // põe a pose no boneco (a = { m, x, z, ang, y0 })
  function vestirPose(a, P) {
    const m = a.m, L = P.lean, s = sin(L), c = cos(L), H = 0.74 + P.y;
    m.raiz.position.set(a.x, (a.y0 || 0) + P.y, a.z); m.raiz.rotation.set(P.roll, -a.ang, 0);
    m.corpo.rotation.set(0, 0, L); m.corpo.position.set(0.74 * s, 0.74 * (1 - c), 0);
    m.pernaE.rotation.set(P.lLx, 0, P.lLz - L); m.pernaD.rotation.set(P.lRx, 0, P.lRz - L);
    usarJoelhos(m, P.jL || -0.001, P.jR || -0.001);
    const pulo = P.y * suave((P.y + 0.2) / 0.1), mao = (b, lado, w, p) => { const y = w[1] + pulo - H, r = ik(lado, [w[0] * c + y * s, 0.74 - w[0] * s + y * c, w[2]], [p[0] * c + p[1] * s, -p[0] * s + p[1] * c, p[2]]); b.rotation.set(r[1], 0, r[0]); usarCotovelo(b, r[2] || 0.001, r[3] || 0.001); };
    mao(m.bracoE, -1, P.mE, P.pE); mao(m.bracoD, 1, P.mD, P.pD);
    usarCabeca(m, (P.cab - L * 0.55) || 0.001); m.cabeca.rotation.y = -P.vira;
  }
  // tira a pose da cena (os técnicos voltam para o jogo de verdade)
  function soltar(m) { m.corpo.position.set(0, 0, 0); m.corpo.rotation.set(0, 0, 0); m.raiz.rotation.set(0, m.raiz.rotation.y, 0); m.raiz.position.y = 0; m.cabeca.rotation.y = 0; for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD]) p.rotation.set(0, 0, 0); usarJoelhos(m, 0, 0); usarCotovelos(m, 0, 0); usarCabeca(m, 0); }

  // ================================================================== O ATOR
  let nAtor = 0;
  function ator(m, x, z, ang, op) {
    const a = Object.assign({ m, x, z, ang, y0: 0, r: ((++nAtor * 0.618034) % 1), atos: [], olho: null }, op || {});
    a.atos.push({ t0: -9, x, z, ang0: ang, ang, pose: 'parado' });
    const ultimo = (tt) => { let i = a.atos.length - 1; while (i > 0 && a.atos[i].t0 > tt) i--; return i; };
    function lugar(k, tt) {                                              // onde ele está no ato k (posição, direção, passo)
      const l = Math.max(0, tt - k.t0);
      if (!k.pts) return { x: k.x, z: k.z, ang: k.ang0 + difAng(k.ang0, k.ang) * suave(l / 0.4), f: 0, v: 0 };
      let d = k.v * Math.max(0, l - 0.05), x0 = k.x, z0 = k.z, at = k.ang0, ant = k.ang0, andou = 0;
      for (const [px, pz] of k.pts) {
        const dx = px - x0, dz = pz - z0, q = Math.hypot(dx, dz); ant = at; if (q > 0.01) at = Math.atan2(dz, dx);
        if (d <= q) { const vir = suave(Math.min(1, (d + 0.05) / 0.35)); return { x: x0 + dx * (q ? d / q : 0), z: z0 + dz * (q ? d / q : 0), ang: ant + difAng(ant, at) * vir, f: (andou + d) * 5.28, v: k.v }; }
        d -= q; andou += q; x0 = px; z0 = pz;
      }
      return { x: x0, z: z0, ang: at + difAng(at, k.ang == null ? at : k.ang) * suave(d / k.v / 0.4), f: andou * 5.28, v: 0, fim: d / k.v };
    }
    function poseDe(k, tt) {
      const L = lugar(k, tt); let P;
      if (k.pts && !L.fim) P = Object.assign({}, BASE, andando(L.f, L.v));
      else { P = Object.assign({}, BASE, (PO[k.pose] || PO.parado)(tt, a, tt - k.t0)); if (k.pts && L.fim < 0.3) P = misturar(Object.assign({}, BASE, andando(L.f, 0.5)), P, suave(L.fim / 0.3)); }
      return [L, P];
    }
    a.em = (tt) => { const i = ultimo(tt), k = a.atos[i]; let [L, P] = poseDe(k, tt); const l = tt - k.t0; if (i > 0 && l < 0.35) P = misturar(poseDe(a.atos[i - 1], tt)[1], P, suave(l / 0.35)); return { L, P }; };
    a.faz = (tt, pose, ang) => { const L = a.em(tt).L; a.atos.push({ t0: tt, x: L.x, z: L.z, ang0: L.ang, ang: ang == null ? L.ang : ang, pose }); return a; };
    a.anda = (tt, pts, v, ang, pose) => { const L = a.em(tt).L; let q = 0, x0 = L.x, z0 = L.z; for (const [px, pz] of pts) { q += Math.hypot(px - x0, pz - z0); x0 = px; z0 = pz; } a.atos.push({ t0: tt, x: L.x, z: L.z, ang0: L.ang, ang, pts, v: v || 1.35, pose: pose || 'parado' }); return tt + 0.05 + q / (v || 1.35); };   // devolve a hora em que chega
    a.para = (b) => Math.atan2(b.z - a.z, b.x - a.x);                     // a direção para olhar de frente para b
    a.quadro = (tt) => {
      const { L, P } = a.em(tt); a.x = L.x; a.z = L.z; a.ang = L.ang;
      const o = typeof a.olho === 'function' ? a.olho(tt) : a.olho;
      const alvo = o && !L.v ? lim(difAng(a.ang, Math.atan2(o.z - a.z, o.x - a.x)), -1.05, 1.05) : 0; a._vira = a._vira == null || a._tt == null || tt < a._tt ? alvo : a._vira + (alvo - a._vira) * (1 - Math.exp(-7 * Math.min(0.2, tt - a._tt))); a._tt = tt;
      P.vira += a._vira; vestirPose(a, P); if (a.depois) a.depois(tt, P);
    };
    return a;
  }

  // ================================================================== OS OBJETOS DE MÃO (o eixo deles atravessa o punho, nunca em linha com o braço)
  const malha = (f, mat) => { const L = new Lote(); f(L); return L.malha(mat || MAT_CORES); };
  const naMao = (a, lado, o, x, y, z, rx, ry, rz) => { o.position.set(x || 0, -0.27 + (y || 0), z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); (lado < 0 ? a.m.bracoE : a.m.bracoD).cotovelo.add(o); return o; };
  const garrafa = (a, cor) => naMao(a, 1, malha((L) => { L.caixa(0.24, 0.085, 0.085, cor || 0x2f8fd8, 0.03, 0, 0); L.caixa(0.04, 0.095, 0.095, 0xf2f2f2, -0.1, 0, 0); L.caixa(0.06, 0.05, 0.05, 0xf2f2f2, 0.17, 0, 0); }), 0, 0, 0, 0, 0, 0.35);
  const toalha = (a, cor) => { const o = malha((L) => { L.caixa(0.37, 0.05, 0.5, cor || 0xf4f4f0, 0, 1.335, 0); for (const s of [-1, 1]) L.caixa(0.035, 0.36, 0.13, cor || 0xf4f4f0, 0.178, 1.16, s * 0.18); }); a.m.corpo.add(o); return o; };
  function camisaNaMao(a, U, num) {                                      // a camisa aberta, segura pelos ombros
    const c = document.createElement('canvas'); c.width = 48; c.height = 48; const g = c.getContext('2d'), hx = (v) => (typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : v);
    g.fillStyle = hx(U.camisa); g.fillRect(10, 2, 28, 46); g.fillRect(0, 4, 48, 15); g.clearRect(0, 19, 10, 29); g.clearRect(38, 19, 10, 29); g.fillStyle = hx(U.gola || U.listra); g.fillRect(18, 0, 12, 4); g.fillRect(0, 16, 10, 3); g.fillRect(38, 16, 10, 3);
    const cor = new THREE.Color(U.camisa); g.fillStyle = cor.r * 0.3 + cor.g * 0.59 + cor.b * 0.11 > 0.55 ? '#14181f' : '#ffffff'; g.font = 'bold 20px Arial'; g.textAlign = 'center'; g.fillText(String(num || ''), 24, 34);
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
    const entra = (m, x, z, ang, o) => { if (m.etiqueta) m.etiqueta.visible = false; ATLETAS.delete(m); if (m.raiz.parent) m.raiz.parent.remove(m.raiz); g.add(m.raiz); bon.push(m); const a = ator(m, x, z, ang, o); S.atores.push(a); return a; };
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
      return { dur: 9.4, leg: t(TX.l0, S.tecN), cam: planos(S, [[3.3, (k) => [-3.4 + k * 0.7, 1.95, 3.1 - k * 0.3, 1.6 + k * 1.2, 0.95, -2.0]], [6.4, (k) => [-3.6 + k * 2.4, 1.18, -1.15, -2.3 + k * 2.5, 0.98, -3.5]], [9.4, (k) => [5.6 - k * 0.5, 2.05, 2.5 - k * 0.2, 0.2, 0.95, -2.3]]]) };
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
      tec.hOmbro = 1.03; tec.latOmbro = 0; let tt = 0.2; ord.slice(0, 3).forEach((_, k) => { const x = LUG[1 + k][0], c = tec.anda(tt, [[x, -2.72]], 1.25, -PI / 2, 'ombro'); L[k].faz(c - 0.1, 'joelhos'); tt = c + (k === 2 ? 2.6 : 1.1); });
      tec.faz(tt - 1.2, 'fala'); L[2].faz(tt - 0.6, 'palmasS');
      const a1 = S.jogador(6, 1.7, -0.6, 2.6).faz(-1, 'alonga'), a2 = S.jogador(7, 3.3, -1.0, 2.9).faz(-1, 'solta'), a3 = S.jogador(8, 2.4, 1.0, 3.0).faz(-1, 'cruzados'), rp = S.equipe(2, -5.0, 2.0, PI / 2).faz(-1, 'cuida'); a3.olho = a1;
      return { dur: 9.4, leg: t(TX.l6, S.tecN), cam: planos(S, [[2.9, (k) => [-1.6 - k * 0.3, 1.7, 0.4, -3.4 + k * 0.6, 0.95, -3.0]], [5.4, (k) => [-0.75 - k * 0.3, 1.5, -0.55, -2.2, 1.0, -3.05]], [9.4, (k) => [-4.7 + k * 0.4, 1.35 + k * 0.1, -1.2 + k * 0.3, -2.2, 1.0, -3.05]]]) };
    },
    function camisa(S) {
      const eu = S.jogador(0, 1.9, -0.6, PI - 0.1).faz(-1, 'solta'), rp = S.equipe(2, -4.9, 2.2, -0.5).faz(-1, 'segura'), cs = camisaNaMao(rp, S.jogs[0].gk ? Object.assign({}, S.U, { camisa: S.U.goleiro }) : S.U, S.jogs[0].num); const L = [];
      const cg = rp.anda(0.3, [[-1.2, 0.2], [0.95, -0.55]], 1.7, 0, 'segura'); eu.faz(cg - 0.6, 'parado', PI); eu.faz(cg + 0.3, 'segura', PI); let passou = false, cs2 = null; rp.faz(cg + 0.7, 'ombro'); rp.hOmbro = 1.32; rp.latOmbro = 0.36; eu.faz(cg + 2.6, 'ergue', PI * 0.62);
      for (let i = 1; i < 6; i++) { const a = rotina(S.sentado(i, 2 + i), ['joelhos', 'meiao', 'bebeS', 'joelhos', 'foco'][i - 1]); a.olho = eu; a.faz(cg + 1.6 + i * 0.12, 'palmasS'); L.push(a); }
      const a1 = S.jogador(6, 3.6, 0.9, PI + 0.5).faz(-1, 'coxa'), a2 = S.jogador(7, -2.7, -1.6, 0.4).faz(-1, 'cruzados'); for (const a of [a1, a2]) { a.olho = eu; a.faz(cg + 1.8, 'palmas'); }
      const tec = S.tecnico(4.4, -0.9, PI).faz(-1, 'cintura'); tec.olho = eu; tec.faz(cg + 2, 'palmas');
      return { dur: 9.4, leg: t(TX.l7, S.jogs[0].num, eu.nome || S.jogs[0].nome), quadro: (tt) => { const d = tt > cg + 0.5; cs.visible = !d; if (d && !passou) { passou = true; cs2 = camisaNaMao(eu, S.jogs[0].gk ? Object.assign({}, S.U, { camisa: S.U.goleiro }) : S.U, S.jogs[0].num); } if (cs2) { cs2.visible = d; cs2.position.y = mix(0.86, 1.5, suave((tt - cg - 2.6) / 0.35)); cs2.position.x = mix(0.43, 0.22, suave((tt - cg - 2.6) / 0.35)); } }, cam: planos(S, [[cg - 0.2, (k) => [-1.2 + k * 0.7, 1.7, 3.4 - k * 0.3, -1.6 + k * 2.2, 1.0, 0]], [cg + 2.5, (k) => [1.35, 1.5, 1.85 - k * 0.2, 1.35, 1.08, -0.6]], [9.4, (k) => [-0.6 - k * 0.2, 1.5 + k * 0.15, 2.3 + k * 0.4, 1.8, 1.2, -0.9]]]) };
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
    } else {                                                             // cada um com a sua mania (duas das nove, sem repetir as últimas)
      const L = embaralha(Object.keys(MANIAS)).filter((k) => !ultMania.includes(k)), m = [L[0], L[1]]; ultMania = m.concat(ultMania).slice(0, 4); if (op && op.manias) { m[0] = op.manias[0]; m[1] = op.manias[1]; }
      [0, 1].forEach((i) => { const s = i ? -1 : 1, x = TT[i].x, q = i ? 3.2 : 0; A[i] = ator(TT[i].mesh, x + s * MANIAS[m[i]][0], z, PI / 2); A[i].faz(-5, 'cintura'); MANIAS[m[i]][1](A[i], q + 0.15, x, z, s); });
      dur = 6.5; leg = t(TX.t1, n0, n1); cam = (tt) => { const i = tt < 3.2 ? 0 : 1, k = (tt - i * 3.2) / 3.3, s = i ? -1 : 1, x = TT[i].x; if (i) CAM(x + s * (1.0 - k * 0.4), 1.6, z + 3.1, x, 1.2, z); else CAM(x - 1.1 + k * 0.7, 1.35, z + 3.2 - k * 0.3, x, 1.22, z); };
    }
    for (const e of extra) { if (e.etiqueta) e.etiqueta.visible = false; ATLETAS.delete(e); scene.add(e.raiz); }
    return { dur, leg, quadro: (tt) => { if (quadro) quadro(tt); for (const a of A) a.quadro(tt); cam(tt); }, fechar: () => { for (const a of A) { if (a.pr && a.pr.parent) { a.pr.parent.remove(a.pr); a.pr.geometry.dispose(); } } for (const q of TT) { soltar(q.mesh); q.mesh.raiz.position.set(q.x, 0, q.z); } for (const e of extra) descartarBoneco(e.raiz); } };
  }

  const _t = { PO, LUG, ik, sala, BASE, CENAS, MANIAS };
  window.FutebolJS.registrarFase({ id: 'vestiario', nome: 'O vestiário', nucleoMinimo: '8.1.4', iniciar: async () => {}, entrada, tecnicos: tecnicosCena, palco, ator, garrafa, toalha, naMao, malha, rotina, planos, embaralha, suave, soltar, SENT, PE, LUG, N_ENTRADA: CENAS.length, N_TECNICOS: 4, _t, _tx: TX });
})();
