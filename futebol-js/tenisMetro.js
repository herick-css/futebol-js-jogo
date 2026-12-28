// =====================================================================================================================
//  TÊNIS (8.0.42) · a quadra de tênis do complexo de Atividades e entretenimento da cidade grande
//  ---------------------------------------------------------------------------------------------------------------------
//  Quem chama é o lazerMetro.js (o ponto QUADRA do mapa: Futsal, Basquete e Tênis). Este arquivo tem tudo do tênis: a escolha
//  antes da viagem (escolher: simples ou duplas, com quem, o piso e o tamanho da partida, o aluguel e o Zap Zap) e, depois da
//  viagem, rodar(plano): a quadra 3D montada sobre o mapa (como o ginásio do basquete), a partida e o resultado.
//
//  COM QUEM (pedido do Herick: dá para chamar até 3 pessoas, porque dá para jogar de dupla):
//   · SIMPLES (1 contra 1): "quem estiver por aqui" (um adversário sorteado agora) ou chamar 1 amigo/contato pelo Zap Zap.
//   · DUPLAS (2 contra 2): sorteados agora, ou chamar 1 a 3 pelo Zap Zap; com 2 ou 3 chamados, o jogador escolhe quem é o parceiro
//     (ou a parceira). O que faltar vem sorteado. Com convite, a partida é 2 h depois (como a pelada e o boliche).
//   · O LUGAR (8.21.0): Quadra do Complexo (piso duro), Clube do Saibro (lento, quica alto, a marca fica no chão), Grama Real (quica
//     baixo e escorrega) e Arena Coberta (o piso mais certinho; é a que abre com chuva). Cada um tem cenário, torcida e quique (LOCAIS).
//   · A DIFICULDADE (8.21.0): Tranquila, Equilibrada, Difícil e Lenda (abre com uma vitória na Difícil). Mexe no nível de quem joga do
//     outro lado, na janela do toque perfeito e na ajuda. Tudo é escolhido numa tela só (Quadras.painel).
//   · O TAMANHO: rápida (1 set curto até 4 games, tie-break no 4-4), normal (1 set de 6 games, tie-break no 6-6) ou longa (melhor de
//     3 sets; o 3º vira match tie-break até 10, como nos torneios amadores).
//   · O aluguel da quadra (com raquete e bolinhas) custa PRECO fakes. Chuva: só a Arena Coberta abre.
//
//  A REGRA DE VERDADE: 0, 15, 30, 40, iguais e vantagem; game; set com 2 de diferença e tie-break (até 7 com 2 de diferença, o saque
//  troca a cada 2 pontos e os lados a cada 6); o saque cruzado na área certa (direita nos pontos pares), 2 saques (falta e dupla falta),
//  "let" (a bola de saque bate na fita e cai na área: repete); a bola tem que quicar no saque antes da devolução; dois quiques = ponto;
//  bola na rede, fora, no corpo; troca de lado nos games ímpares e no fim do set ímpar. Em duplas: a ordem de saque dos quatro, a
//  devolução fixa por lado no set e as linhas de duplas (o corredor) depois do saque.
//
//  A FÍSICA (pura, testada em node: _fis): gravidade com o efeito (topspin pesa a bola e faz quicar alto e rápido; slice flutua, quica
//  baixo e freia), quique pelo piso, a rede com a fita (bate na fita e passa ou volta), passo fixo de 1/120 s. Cada golpe é RESOLVIDO
//  para o alvo (o ponto onde deve quicar): resolverTiro acha a velocidade que passa a rede com a folga do tipo de golpe e cai no alvo;
//  o erro (do nível, do cansaço, da bola que vem forte, de chegar esticado e do tempo do toque) mexe no alvo, e aí a bola pode sair.
//  A previsão (prever) roda a mesma física para frente: a IA e a ajuda do jogador sabem onde e quando a bola vai estar.
//
//  O JOGADOR controla o próprio boneco: joystick anda (sem mexer, a AJUDA leva ao ponto da bola; mexeu, quem manda é ele) e mira na
//  hora do toque (para os lados; para cima = fundo; para baixo = curto e com ângulo). Três golpes:
//   · BATER (top spin: rápido e seguro), CORTE (slice: baixo e lento; puxando o joystick para trás vira CURTINHA) e BALÃO (a bola alta
//     por cima de quem está na rede). Aperta ANTES de a bola chegar: o ANEL no chão em volta do jogador fecha até o toque e fica VERDE
//     na hora certa (0,22 a 0,55 s antes). Na hora certa = PERFEITO (mais forte e mais preciso); cedo = normal; atrasado = fraco e torto.
//   · O SAQUE: SACAR joga a bola para cima e o segundo toque bate (no alto = perfeito); SAQUE COM EFEITO é mais lento e mais seguro.
//     O joystick escolhe aberto, no corpo ou no meio (o "T"). A velocidade aparece em km/h.
//   · Perto da rede a bola alta vira SMASH e a bola sem quique vira VOLEIO (sozinho, pelo lugar e pela altura).
//   · DESAFIAR: a bola perto da linha (até 6 cm) com a marcação contra o seu time: 3 desafios por set (+1 no tie-break). No piso duro é
//     o OLHO DE ÁGUIA; no saibro o juiz olha a MARCA da bola no chão. O juiz de linha erra às vezes, como gente (a IA também desafia).
//   · FÔLEGO: correr e rali longo cansam (o fôlego do futebol conta); cansado corre menos e erra mais. Volta um pouco entre os pontos
//     e mais na troca de lado.
//  Teclado: WASD/setas andam, J = BATER/SACAR, K = CORTE/SAQUE COM EFEITO, L = BALÃO, C = DESAFIAR, Esc = pausa. Controle: A = bater,
//  B = corte, Y = balão, RB = desafiar, Start = pausa.
//
//  AS HABILIDADES do tênis saem das 15 do futebol (habTenis): golpes de fundo (passe, finalização, efeito), saque (finalização, força,
//  efeito), rede (domínio, cabeceio, goleiro), velocidade e fôlego, e a cabeça (decide melhor). Os amigos têm o jeito deles
//  (TEN_AMIGO, o mesmo jeito do basquete e do boliche: o seu Valdemar não corre mas corta tudo; o Seu Alcimar tem mão de goleiro na
//  rede e cansa; a Júlia é a atleta; o João só quer sacar forte; o Cadu e a Rosa são canhotos...). O jogador ganha PRÁTICA com as
//  partidas (lazer.ten.xp melhora os golpes e o saque, até um limite).
//
//  A IA: vê a bola vindo (prever), escolhe quem rebate (em duplas, a bola do seu lado é sua), corre até o ponto (com o tempo de reação
//  do nível), deixa passar a bola que vai sair (quanto melhor, mais acerta), escolhe o golpe pela situação (bola alta na rede = smash;
//  adversário na rede = passada ou balão; esticada = slice ou balão; bola curta = ataca e às vezes sobe à rede; de vez em quando a
//  curtinha) e mira longe de quem está do outro lado, com a margem das linhas do nível. Erra como gente.
//
//  AS REAÇÕES: placar falado pelo juiz (faixa: "15-0", "iguais", "vantagem", "break point", "set point", "match point"); a torcida (a
//  mesma dos estádios, que vira para a quadra: crowd.avulsa) aplaude depois do ponto, levanta no ponto bonito e faz "uuh" no quase; o juiz pede silêncio se a torcida
//  ainda estiver em pé no saque; as cenas em câmera lenta (ACE, a bola na linha, o SMASH, o match point) com tremor e clarão; o
//  vencedor do ponto vibra, quem perde põe a mão na cabeça; o "foi mal" com a mão levantada na bola que passa raspando na fita; os
//  balões com o jeito de cada um (FALA, FALA_AMIGO); o parceiro de dupla conversa com o jogador; no fim, o aperto de mão na rede.
//
//  (8.21.0, pedido do Herick) A BOLA E A LINHA: uma conta só (folgaLinha) vale para o juiz, a IA, o desafio e o desenho. A bola deixa uma
//  marca oval no rumo dela, as linhas são pintadas com a beirada na medida da regra, e a bola aparece no ponto exato do quique. O desafio
//  guarda a FICHA da marcação (onde, quem, o placar de antes) e devolve tudo certo: ponto, falta, segundo saque ou repetição.
//  AS CENAS (Quadras.diretor): entrada com o sorteio na rede, match point, replay de verdade (gravado: o mesmo caminho e o mesmo quique) e
//  o fim com o aperto de mão. O TUTORIAL (6 passos jogados) aparece só na primeira vez (lazer.ten.tut) e pode ser pulado.
//
//  O QUE DEVOLVE partida(cfg): { venceu, abandonou, sets: [[a, b]...], ganhos: [a, b], est: [{ nome, eu, amigo, aces, df, win, err,
//  pts }], eu, pontos, raliMax, min (a duração de verdade, em minutos) }. rodar() grava em metro.lazer.ten = { jogos, v, d, aces,
//  raliMax, xp, ult: { dia, sets, v }, amigos: { id: dia }, tut, loc, modo, fmt, dif, vd (vitórias por dificuldade), seq }, os corações, os espectros e PASSA O RELÓGIO pelo tamanho da partida
//  (aquecimento + pontos jogados + trocas de lado: uma rápida dá uns 45 min a 1 h, uma longa 2 h ou mais).
//  Desempenho: a quadra é UMA malha (Geo fundida) + o piso (1 textura) + a rede (1 textura) + o alambrado (1 textura) + a torcida
//  (1 malha, 1 atlas); 3 a 5 bonecos fundidos (1 desenho cada); 18 a 24 desenhos por quadro (eram 52); as raquetes dividem geometria e material; a física e a previsão não criam objeto por quadro.
//  (8.4.22) falas da Violeta, do Índigo e do Breno.
// =====================================================================================================================
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a, b) => a + Math.random() * (b - a), pk = (L) => L[Math.floor(Math.random() * L.length)];
  const angDif = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  const gauss = () => { let u = 0, v = 0; while (u === 0) u = Math.random(); while (v === 0) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  // ================================================================== AS MEDIDAS (metros, as da ITF)
  const L_BASE = 11.885, W_S = 4.115, W_D = 5.485, L_SAQ = 6.40, X_POSTE = W_D + 0.914, H_REDE = 0.914, H_POSTE = 1.07;
  const MG_X = 3.66, MG_Z = 6.4;                                        // a área em volta (do lado e atrás da linha de base)
  const R_B = 0.04, G0 = 9.81, DT = 1 / 120;                            // a bola (um pouco maior que a de verdade, para enxergar no celular), a gravidade e o passo
  const PISOS = {
    duro: { e: 0.74, hf: 0.82, nome: 'duro' },                         // a quadra rápida: quica baixo e a bola corre
    saibro: { e: 0.82, hf: 0.68, nome: 'saibro' },                     // o saibro: quica mais alto e a bola freia (o rali fica mais longo)
    grama: { e: 0.66, hf: 0.88, nome: 'grama' },                       // (8.21.0) a grama: quica baixinho e escorrega (quem saca bem e sobe à rede leva vantagem)
    arena: { e: 0.77, hf: 0.78, nome: 'arena' },                       // (8.21.0) o piso coberto da arena: o quique mais certinho, nem rápido nem lento
  };
  const FORMATOS = {
    rapida: { sets: 1, games: 4, stb: false },                          // 1 set curto até 4 games (tie-break no 4-4)
    normal: { sets: 1, games: 6, stb: false },                          // 1 set de 6 games (tie-break no 6-6)
    longa: { sets: 3, games: 6, stb: true },                            // melhor de 3 sets; o 3º é o match tie-break (até 10)
  };
  const PRECO = 40;                                                     // o aluguel da quadra, com raquete e bolinhas

  // ================================================================== A FÍSICA (pura)
  //   b = { x, y, z, vx, vy, vz, s (efeito: + topspin, - slice), q (quiques desde o último toque), rede, fita, ultZ }
  //   ev (saída, reaproveitada) = { tipo: '' | 'quique' | 'rede' | 'fita', x, z }
  function alturaRede(x) { const a = Math.abs(x) / X_POSTE; return H_REDE + (H_POSTE - H_REDE) * a * a; }   // a rede cai do poste até o meio (a cinta)
  function acelY(s) { return -G0 - (s > 0 ? s * 3.4 : s * 2.3); }      // o topspin pesa a bola; o slice "segura" ela no ar
  function passoBola(b, dt, piso, ev) {
    ev.tipo = '';
    const z0 = b.z, y0 = b.y, x0 = b.x;
    b.vy += acelY(b.s) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    // a rede: a bola cruzou z = 0 neste passo
    if (z0 !== 0 && (z0 > 0) !== (b.z > 0) && !b.rede) {
      const f = z0 / (z0 - b.z), yN = y0 + (b.y - y0) * f, xN = x0 + (b.x - x0) * f;
      if (Math.abs(xN) < X_POSTE) {
        const h = alturaRede(xN);
        if (yN - R_B < h) {                                             // bateu na rede: volta para o lado de quem bateu e morre
          b.rede = true; b.z = z0 > 0 ? 0.06 : -0.06; b.vz *= -0.12; b.vx *= 0.3; b.vy = Math.min(0, b.vy) * 0.3; b.s = 0;
          ev.tipo = 'rede'; ev.x = xN; ev.z = 0; return ev;
        }
        if (yN - R_B < h + 0.035) {                                    // raspou na fita: passa mais devagar e sobe um pouco
          b.fita = true; b.vz *= 0.42; b.vx *= 0.6; b.vy = Math.abs(b.vy) * 0.25 + 1.1; b.s *= 0.3;
          ev.tipo = 'fita'; ev.x = xN; ev.z = 0; return ev;
        }
      }
    }
    if (b.y < R_B && b.vy < 0) {                                        // o quique
      b.y = R_B; const s = b.s, P = piso || PISOS.duro;
      b.vy = -b.vy * P.e * (1 + 0.14 * s); const hf = P.hf + 0.1 * s; b.vx *= hf; b.vz *= hf; b.s *= 0.35; b.q++;
      if (Math.abs(b.vy) < 0.4) b.vy = 0;
      ev.tipo = 'quique'; ev.x = b.x; ev.z = b.z; return ev;
    }
    return ev;
  }
  // a velocidade que leva a bola do ponto C até quicar em T (x, z), com a velocidade horizontal vh, o efeito s e a folga na rede.
  //   Sem folga, o tempo de voo cresce (a bola sobe mais e vai mais devagar) até passar. out = { vx, vy, vz, t }
  function resolverTiro(C, T, vh, s, folga, out) {
    out = out || {}; const g = -acelY(s), dx = T.x - C.x, dz = T.z - C.z, D = Math.hypot(dx, dz) || 0.01;
    let t = D / Math.max(2, vh);
    for (let i = 0; i < 30; i++) {
      const vy = (R_B - C.y + 0.5 * g * t * t) / t;
      let ok = true;
      if ((C.z > 0) !== (T.z > 0) && Math.abs(dz) > 0.01) {
        const tn = Math.abs(C.z) / Math.abs(dz / t), yN = C.y + vy * tn - 0.5 * g * tn * tn, xN = C.x + dx / t * tn;
        if (yN < alturaRede(xN) + R_B + folga) ok = false;
      }
      if (ok) { out.vx = dx / t; out.vy = vy; out.vz = dz / t; out.t = t; return out; }
      t *= 1.06;
    }
    const vy = (R_B - C.y + 0.5 * g * t * t) / t; out.vx = dx / t; out.vy = vy; out.vz = dz / t; out.t = t; return out;
  }
  // a previsão: a mesma física para a frente, até o 2º quique (ou maxT). A = Float32Array(n * 6): t, x, y, z, q (quiques), rede
  const N_PREV = 720;
  function prever(b, piso, A, maxT) {
    const c = prever.c || (prever.c = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, q: 0, rede: false, fita: false }), ev = prever.ev || (prever.ev = { tipo: '' });
    c.x = b.x; c.y = b.y; c.z = b.z; c.vx = b.vx; c.vy = b.vy; c.vz = b.vz; c.s = b.s; c.q = b.q; c.rede = b.rede; c.fita = b.fita;
    const n = Math.min(N_PREV, Math.ceil((maxT || 5) / DT)); let k = 0, q1x = NaN, q1z = NaN; prever.vx = 0; prever.vz = 1;
    for (; k < n; k++) {
      passoBola(c, DT, piso, ev);
      if (ev.tipo === 'quique' && c.q === b.q + 1) { q1x = ev.x; q1z = ev.z; prever.vx = c.vx; prever.vz = c.vz; }
      const o = k * 6; A[o] = (k + 1) * DT; A[o + 1] = c.x; A[o + 2] = c.y; A[o + 3] = c.z; A[o + 4] = c.q - b.q; A[o + 5] = c.rede ? 1 : 0;
      if (c.q - b.q >= 2 || (c.rede && c.q > b.q)) { k++; break; }
    }
    prever.n = k; prever.q1x = q1x; prever.q1z = q1z; return k;
  }
  // (8.21.0, pedido do Herick: "a bola pegar visualmente fora da quadra, eu pedir desafio e mostrar que foi dentro") UMA CONTA SÓ PARA TUDO.
  //   A bola amassa no chão e deixa uma MARCA oval (MARCA.a de meia largura, MARCA.b de meio comprimento no rumo dela). As linhas são desenhadas com a beirada
  //   de fora na medida exata da regra. Dentro = a marca encosta na linha, nem que seja um milímetro. O juiz, a IA, o desafio e o desenho usam esta conta.
  const MARCA = { a: 0.042, b: 0.074 }, LARG = { lado: 0.1, base: 0.15, saque: 0.1 };   // (as linhas um pouco mais largas que as de verdade, para DENTRO da quadra: no celular a de 5 cm sumia)
  // a bola quicou dentro? (lado = o sinal de z do lado onde ela devia cair; dup = linhas de duplas; area = a área de saque: sinal de x)
  function dentro(x, z, lado, dup, area, vx, vz) { return z * lado >= -R_B && folgaLinha(x, z, dup, area, vx, vz) >= 0; }
  // quanto a marca da bola entra na quadra (metros): + = dentro; 0 = encostou na beirada; - = passou da linha. Serve para a marcação, o desafio e a IA
  function folgaLinha(x, z, dup, area, vx, vz) {
    const W = area ? W_S : dup ? W_D : W_S, L = area ? L_SAQ : L_BASE; let c = 0, s = 1; if (vx != null) { const d = Math.hypot(vx, vz) || 1; c = vx / d; s = vz / d; }
    const ex = Math.hypot(MARCA.b * c, MARCA.a * s), ez = Math.hypot(MARCA.b * s, MARCA.a * c);
    let d = Math.min(W + ex - Math.abs(x), L + ez - Math.abs(z));
    if (area) d = Math.min(d, x * area + LARG.saque / 2 + ex);           // (a linha do meio vale para as duas áreas)
    return d;
  }

  // ================================================================== O PLACAR (puro)
  //   P = { f (formato), sets: [[a, b]], ganhos: [a, b], pts: [a, b], tb, stb, fim (-1 ou o time que venceu), tot }
  function novoPlacar(f) { return { f, sets: [[0, 0]], ganhos: [0, 0], pts: [0, 0], tb: false, stb: false, fim: -1, tot: 0, tbs: [] }; }
  // o time t ganhou o ponto: devolve 'ponto' | 'game' | 'set' | 'partida'
  function marcarPonto(P, t) {
    P.tot++;
    const S = P.sets[P.sets.length - 1];
    if (P.tb) {
      P.pts[t]++; const alvo = P.stb ? 10 : 7;
      if (P.pts[t] >= alvo && P.pts[t] - P.pts[1 - t] >= 2) { P.tbs[P.sets.length - 1] = P.pts.slice(); if (P.stb) { S[0] = P.pts[0]; S[1] = P.pts[1]; } else S[t]++; return fimDoSet(P, t); }
      return 'ponto';
    }
    P.pts[t]++;
    const a = P.pts[t], b = P.pts[1 - t];
    if (a >= 4 && a - b >= 2) {
      P.pts = [0, 0]; S[t]++;
      if (S[t] >= P.f.games && S[t] - S[1 - t] >= 2) return fimDoSet(P, t);
      if (S[0] === P.f.games && S[1] === P.f.games) P.tb = true;
      return 'game';
    }
    if (P.pts[0] >= 3 && P.pts[1] >= 3 && P.pts[0] === P.pts[1]) P.pts = [3, 3];   // iguais (o "deuce")
    return 'ponto';
  }
  function fimDoSet(P, t) {
    P.ganhos[t]++; P.pts = [0, 0]; P.tb = false;
    if (P.ganhos[t] > P.f.sets / 2) { P.fim = t; P.stb = false; return 'partida'; }
    P.sets.push([0, 0]); P.stb = false;
    if (P.f.stb && P.ganhos[0] === P.ganhos[1] && P.sets.length === P.f.sets) { P.tb = true; P.stb = true; }   // o 3º set é o match tie-break
    return 'set';
  }
  // o ponto (no game) do time t que ganharia o game/set/partida se fizer o próximo? 'game' | 'set' | 'partida' | ''
  function quaseFim(P, t) {
    if (P.fim >= 0) return '';
    const S = P.sets[P.sets.length - 1], a = P.pts[t], b = P.pts[1 - t];
    let ganhaGame;
    if (P.tb) { const alvo = P.stb ? 10 : 7; ganhaGame = a + 1 >= alvo && a + 1 - b >= 2; }
    else ganhaGame = a >= 3 && a - b >= 1;
    if (!ganhaGame) return '';
    const g = S[t] + 1, gSet = P.tb || (g >= P.f.games && g - S[1 - t] >= 2);
    if (!gSet) return 'game';
    return P.ganhos[t] + 1 > P.f.sets / 2 ? 'partida' : 'set';
  }
  const NOMES_PT = ['0', '15', '30', '40'];
  // o texto do placar do game: '15-0', 'iguais', 'vantagem' (quem saca primeiro, como o juiz fala)
  function textoGame(P, saca) {
    if (P.tb) return P.pts[saca] + '-' + P.pts[1 - saca];
    const a = P.pts[saca], b = P.pts[1 - saca];
    if (a >= 3 && b >= 3) return a === b ? 'iguais' : a > b ? 'vant' + saca : 'vant' + (1 - saca);
    return NOMES_PT[Math.min(3, a)] + '-' + NOMES_PT[Math.min(3, b)];
  }

  // ================================================================== OS TEXTOS
  const TX = {
    nome: X('Tênis', 'Tennis', 'Tenis', 'Tennis', 'Tennis'),
    simples: X('Simples', 'Singles', 'Individual', 'Singolare', 'Simple'), 
    duplas: X('Duplas', 'Doubles', 'Dobles', 'Doppio', 'Double'), 
    amigos: X('Chamar no Zap Zap', 'Invite on Zap Zap', 'Llamar por Zap Zap', 'Invita su Zap Zap', 'Inviter sur Zap Zap'),
    amigosS: X('Partida às {0}', 'Match at {0}', 'Partido a las {0}', 'Partita alle {0}', 'Match à {0}'),
    selTit1: X('Quem você vai desafiar?', 'Who will you challenge?', '¿A quién vas a desafiar?', 'Chi sfiderai?', 'Qui vas-tu défier ?'),
    selTit3: X('Chame até 3 para a dupla', 'Invite up to 3 for doubles', 'Llama hasta 3 para los dobles', 'Invita fino a 3 per il doppio', 'Invite jusqu’à 3 pour le double'),
    selResto: X('Quem faltar vem sorteado.', 'Whoever is missing comes at random.', 'El que falte viene sorteado.', 'Chi manca arriva a caso.', 'Qui manque vient au hasard.'),
    parceiroQ: X('Quem joga com você?', 'Who plays with you?', '¿Quién juega contigo?', 'Chi gioca con te?', 'Qui joue avec toi ?'),
    duro: X('Quadra rápida', 'Hard court', 'Cancha rápida', 'Campo veloce', 'Court rapide'), 
    saibro: X('Saibro', 'Clay', 'Polvo de ladrillo', 'Terra rossa', 'Terre battue'), 
    rapida: X('Rápida', 'Quick', 'Rápida', 'Veloce', 'Rapide'), rapidaS: X('1 set curto até 4 games · cerca de 1 h', '1 short set to 4 games · about 1 h', '1 set corto a 4 juegos · cerca de 1 h', '1 set corto a 4 giochi · circa 1 h', '1 set court en 4 jeux · environ 1 h'),
    normal: X('Normal', 'Normal', 'Normal', 'Normale', 'Normale'), normalS: X('1 set de 6 games · cerca de 1h30', '1 set of 6 games · about 1.5 h', '1 set de 6 juegos · cerca de 1 h 30', '1 set da 6 giochi · circa 1 h 30', '1 set de 6 jeux · environ 1 h 30'),
    longa: X('Longa', 'Long', 'Larga', 'Lunga', 'Longue'), longaS: X('Melhor de 3 sets (3º no match tie-break) · 2 h ou mais', 'Best of 3 sets (3rd as a match tie-break) · 2 h or more', 'Al mejor de 3 sets (el 3.º es super tie-break) · 2 h o más', 'Al meglio dei 3 set (il 3° è un super tie-break) · 2 h o più', 'En 2 sets gagnants (3e en super tie-break) · 2 h ou plus'),
    comVoce: X('Joga com você', 'Plays with you', 'Juega contigo', 'Gioca con te', 'Joue avec toi'), contraVoce: X('Joga contra você', 'Plays against you', 'Juega contra ti', 'Gioca contro di te', 'Joue contre toi'),
    cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    jogoHoje: X('Hoje tem jogo do clube. O tênis fica para um dia sem jogo.', 'There’s a club match today. Tennis is for a day without a match.', 'Hoy hay partido del club. El tenis queda para un día sin partido.', 'Oggi gioca il club. Il tennis è per un giorno senza partita.', 'Il y a un match du club aujourd’hui. Le tennis, ce sera un jour sans match.'),
    fechado: X('Já é tarde para começar uma partida. O complexo fecha às 22h30.', 'It’s too late to start a match. The complex closes at 10:30 pm.', 'Ya es tarde para empezar un partido. El complejo cierra a las 22:30.', 'È tardi per iniziare una partita. Il complesso chiude alle 22:30.', 'Il est trop tard pour commencer un match. Le complexe ferme à 22 h 30.'),
    chuva: X('Está chovendo e a quadra de tênis é descoberta. Melhor esperar a chuva passar.', 'It’s raining and the tennis court is outdoors. Better wait for the rain to stop.', 'Está lloviendo y la cancha de tenis es descubierta. Mejor esperar a que pare.', 'Piove e il campo da tennis è all’aperto. Meglio aspettare che smetta.', 'Il pleut et le court est en plein air. Mieux vaut attendre la fin de la pluie.'),
    marcado: X('Partida marcada às {0}', 'Match set for {0}', 'Partido a las {0}', 'Partita fissata alle {0}', 'Match prévu à {0}'),
    irEsperar: X('Ir para a quadra e esperar até as {0}', 'Go to the court and wait until {0}', 'Ir a la cancha y esperar hasta las {0}', 'Vai al campo e aspetta fino alle {0}', 'Aller au court et attendre jusqu’à {0}'),
    grupo: X('Tênis às {0}', 'Tennis at {0}', 'Tenis a las {0}', 'Tennis alle {0}', 'Tennis à {0}'),
    convite: [X('Bora jogar tênis às {0}? Já aluguei a quadra!', 'Tennis at {0}? I already booked the court!', '¿Jugamos al tenis a las {0}? ¡Ya alquilé la cancha!', 'Tennis alle {0}? Ho già prenotato il campo!', 'Tennis à {0} ? J’ai déjà réservé le court !'),
      X('Quadra de tênis às {0}. Quem topa?', 'Tennis court at {0}. Who’s in?', 'Cancha de tenis a las {0}. ¿Quién se apunta?', 'Campo da tennis alle {0}. Chi ci sta?', 'Court de tennis à {0}. Qui est partant ?')],
    // a partida
    bBater: X('BATER', 'HIT', 'GOLPEAR', 'COLPISCI', 'FRAPPER'), bCorte: X('CORTE', 'SLICE', 'CORTADO', 'TAGLIO', 'SLICE'), bBalao: X('BALÃO', 'LOB', 'GLOBO', 'PALLONETTO', 'LOB'),
    bSacar: X('SACAR', 'SERVE', 'SACAR', 'SERVI', 'SERVIR'), 
    bEfeito: X('COM EFEITO', 'SPIN', 'EFECTO', 'EFFETTO', 'EFFET'), bDesafio: X('DESAFIAR', 'CHALLENGE', 'DESAFIAR', 'CHALLENGE', 'CHALLENGE'), joyRot: X('Mover o jogador', 'Move the player', 'Mover al jugador', 'Muovi il giocatore', 'Déplacer le joueur'),
    pausaTit: X('Pausa', 'Pause', 'Pausa', 'Pausa', 'Pause'), continuar: X('Continuar', 'Resume', 'Continuar', 'Continua', 'Reprendre'),
    abandonar: X('Abandonar a partida', 'Quit the match', 'Abandonar el partido', 'Abbandona la partita', 'Abandonner le match'),
    sairTut: X('Sair do treino', 'Leave the practice', 'Salir del entrenamiento', 'Esci dall’allenamento', 'Quitter l’entraînement'),
    abandonarS: X('Conta como derrota', 'Counts as a loss', 'Cuenta como derrota', 'Conta come sconfitta', 'Compte comme une défaite'),
    ctrl: X('WASD: andar e mirar · J: bater · K: corte · L: balão · C: desafiar · aperte quando o anel ficar verde', 'WASD: move and aim · J: hit · K: slice · L: lob · C: challenge · press when the ring turns green', 'WASD: moverse y apuntar · J: golpear · K: cortado · L: globo · C: desafiar · pulsa cuando el anillo se ponga verde', 'WASD: muoversi e mirare · J: colpisci · K: taglio · L: pallonetto · C: challenge · premi quando l’anello diventa verde', 'ZQSD : bouger et viser · J : frapper · K : slice · L : lob · C : challenge · appuie quand l’anneau devient vert'),
    ctrlToque: X('Joystick: andar e mirar · aperte o golpe quando o anel no chão ficar verde', 'Joystick: move and aim · press the shot when the ring on the ground turns green', 'Joystick: moverse y apuntar · pulsa el golpe cuando el anillo del suelo se ponga verde', 'Joystick: muoversi e mirare · premi il colpo quando l’anello a terra diventa verde', 'Joystick : bouger et viser · appuie sur le coup quand l’anneau au sol devient vert'),
    // as faixas
    eFora: X('FORA!', 'OUT!', '¡FUERA!', 'FUORI!', 'FAUTE !'), eRede: X('NA REDE!', 'NET!', '¡A LA RED!', 'RETE!', 'FILET !'), eFalta: X('FALTA!', 'FAULT!', '¡FALTA!', 'FALLO!', 'FAUTE !'),
    eDupla: X('DUPLA FALTA', 'DOUBLE FAULT', 'DOBLE FALTA', 'DOPPIO FALLO', 'DOUBLE FAUTE'), eLet: X('LET! REPETE O SAQUE', 'LET! REPLAY THE SERVE', '¡LET! SE REPITE EL SAQUE', 'LET! SI RIPETE IL SERVIZIO', 'LET ! SERVICE À REJOUER'),
    eAce: X('ACE!', 'ACE!', '¡ACE!', 'ACE!', 'ACE !'), eWinner: X('WINNER!', 'WINNER!', '¡WINNER!', 'VINCENTE!', 'COUP GAGNANT !'), eSmash: X('SMASH!', 'SMASH!', '¡SMASH!', 'SMASH!', 'SMASH !'),
    eLinha: X('NA LINHA!', 'ON THE LINE!', '¡EN LA LÍNEA!', 'SULLA RIGA!', 'SUR LA LIGNE !'), eCorpo: X('NO CORPO!', 'HIT THE BODY!', '¡AL CUERPO!', 'ADDOSSO!', 'DANS LE CORPS !'),
    ePassada: X('PASSADA!', 'PASSING SHOT!', '¡PASSING!', 'PASSANTE!', 'PASSING !'), eCurta: X('CURTINHA!', 'DROP SHOT!', '¡DEJADA!', 'SMORZATA!', 'AMORTIE !'), eBalaoW: X('BALÃO PERFEITO!', 'PERFECT LOB!', '¡GLOBO PERFECTO!', 'PALLONETTO PERFETTO!', 'LOB PARFAIT !'),
    ePerfeito: X('PERFEITO!', 'PERFECT!', '¡PERFECTO!', 'PERFETTO!', 'PARFAIT !'), eAtrasado: X('ATRASOU', 'LATE', 'TARDE', 'IN RITARDO', 'EN RETARD'),
    eIguais: X('IGUAIS', 'DEUCE', 'IGUALES', 'PARITÀ', 'ÉGALITÉ'), eVant: X('VANTAGEM {0}', 'ADVANTAGE {0}', 'VENTAJA {0}', 'VANTAGGIO {0}', 'AVANTAGE {0}'),
    eGame: X('GAME {0}', 'GAME {0}', 'JUEGO {0}', 'GIOCO {0}', 'JEU {0}'), eSet: X('SET {0}', 'SET {0}', 'SET {0}', 'SET {0}', 'SET {0}'),
    eBreak: X('BREAK POINT', 'BREAK POINT', 'PUNTO DE QUIEBRE', 'PALLA BREAK', 'BALLE DE BREAK'), eSetP: X('SET POINT', 'SET POINT', 'PUNTO DE SET', 'SET POINT', 'BALLE DE SET'),
    eMatchP: X('MATCH POINT', 'MATCH POINT', 'PUNTO DE PARTIDO', 'MATCH POINT', 'BALLE DE MATCH'), eTB: X('TIE-BREAK', 'TIE-BREAK', 'TIE-BREAK', 'TIE-BREAK', 'TIE-BREAK'),
    eSTB: X('MATCH TIE-BREAK (ATÉ 10)', 'MATCH TIE-BREAK (TO 10)', 'SUPER TIE-BREAK (A 10)', 'SUPER TIE-BREAK (A 10)', 'SUPER TIE-BREAK (EN 10)'), eTroca: X('TROCA DE LADO', 'CHANGE OF ENDS', 'CAMBIO DE LADO', 'CAMBIO DI CAMPO', 'CHANGEMENT DE CÔTÉ'),
    eBreakF: X('QUEBROU O SAQUE!', 'BROKE SERVE!', '¡ROMPIÓ EL SAQUE!', 'BREAK!', 'BREAK !'), eSilencio: X('SILÊNCIO, POR FAVOR', 'QUIET, PLEASE', 'SILENCIO, POR FAVOR', 'SILENZIO, PER FAVORE', 'SILENCE, S’IL VOUS PLAÎT'),
    eRali: X('RALI DE {0} BOLAS!', '{0}-SHOT RALLY!', '¡PELOTEO DE {0} GOLPES!', 'SCAMBIO DA {0} COLPI!', 'ÉCHANGE DE {0} COUPS !'),
    eDentro: X('DENTRO!', 'IN!', '¡DENTRO!', 'DENTRO!', 'BONNE !'), eForaD: X('FORA!', 'OUT!', '¡FUERA!', 'FUORI!', 'FAUTE !'),
    eRepete: X('REPETE O PONTO', 'REPLAY THE POINT', 'SE REPITE EL PUNTO', 'SI RIGIOCA IL PUNTO', 'POINT À REJOUER'), eDesafioOk: X('DESAFIO ACEITO', 'CHALLENGE SUCCESSFUL', 'DESAFÍO ACERTADO', 'CHALLENGE VINTO', 'CHALLENGE GAGNÉ'),
    eDesafioNao: X('A MARCAÇÃO FICA', 'CALL STANDS', 'SE MANTIENE LA DECISIÓN', 'LA CHIAMATA RESTA', 'LA DÉCISION EST MAINTENUE'), eDesafiou: X('{0} DESAFIA!', '{0} CHALLENGES!', '¡{0} DESAFÍA!', '{0} CHIEDE IL CHALLENGE!', '{0} DEMANDE LE CHALLENGE !'),
    eFimDesafios: X('Sem desafios neste set', 'No challenges left this set', 'Sin desafíos en este set', 'Niente challenge in questo set', 'Plus de challenge dans ce set'),
    kmh: X('{0} km/h', '{0} km/h', '{0} km/h', '{0} km/h', '{0} km/h'), desafios: X('Desafios: {0}', 'Challenges: {0}', 'Desafíos: {0}', 'Challenge: {0}', 'Challenges : {0}'),
    voce: X('Você', 'You', 'Tú', 'Tu', 'Toi'), casa: X('do complexo', 'from the complex', 'del complejo', 'del complesso', 'du complexe'),
    faixa1: X('ATIVIDADES E ENTRETENIMENTO', 'ACTIVITIES & ENTERTAINMENT', 'ACTIVIDADES Y ENTRETENIMIENTO', 'ATTIVITÀ E INTRATTENIMENTO', 'ACTIVITÉS ET DIVERTISSEMENT'),
    faixa2: X('TÊNIS DO COMPLEXO', 'COMPLEX TENNIS', 'TENIS DEL COMPLEJO', 'TENNIS DEL COMPLESSO', 'TENNIS DU COMPLEXE'),
    faixa3: X('SILÊNCIO DURANTE O PONTO', 'QUIET DURING THE POINT', 'SILENCIO DURANTE EL PUNTO', 'SILENZIO DURANTE IL PUNTO', 'SILENCE PENDANT LE POINT'),
    carregando: X('Carregando…', 'Loading…', 'Cargando…', 'Caricamento…', 'Chargement…'), semTenis: X('A quadra de tênis não abriu agora. Tenta de novo daqui a pouco.', 'The tennis court didn’t open right now. Try again in a bit.', 'La cancha de tenis no abrió ahora. Inténtalo en un rato.', 'Il campo da tennis non si è aperto ora. Riprova tra poco.', 'Le court n’a pas ouvert. Réessaie dans un instant.'),
    // (8.21.0) os lugares
    complexo: X('Quadra do Complexo', 'Complex Court', 'Cancha del Complejo', 'Campo del Complesso', 'Court du Complexe'), complexoS: X('Piso duro ao ar livre: a bola corre e quica baixo', 'Outdoor hard court: the ball skids and stays low', 'Piso duro al aire libre: la pelota corre y bota bajo', 'Cemento all’aperto: la palla corre e rimbalza bassa', 'Dur en plein air : la balle file et rebondit bas'),
    clube: X('Clube do Saibro', 'Clay Club', 'Club de Tierra', 'Club della Terra Rossa', 'Club de Terre Battue'), clubeS: X('Saibro: a bola freia e quica alto, o rali é longo', 'Clay: the ball slows down and bounces high, long rallies', 'Tierra batida: la pelota frena y bota alto, peloteos largos', 'Terra rossa: la palla rallenta e rimbalza alta, scambi lunghi', 'Terre battue : balle lente et haute, longs échanges'),
    grama: X('Grama Real', 'Royal Lawn', 'Césped Real', 'Prato Reale', 'Gazon Royal'), gramaS: X('Grama: quique baixinho e rápido, bom para saque e rede', 'Grass: low, fast bounce, great for serve and net play', 'Césped: bote bajo y rápido, ideal para saque y red', 'Erba: rimbalzo basso e veloce, ideale per servizio e rete', 'Gazon : rebond bas et rapide, idéal pour service et filet'),
    arena: X('Arena Coberta', 'Indoor Arena', 'Arena Cubierta', 'Arena Coperta', 'Aréna Couverte'), arenaS: X('Piso coberto: quique certinho. Dá para jogar com chuva', 'Indoor court: true bounce. Playable when it rains', 'Pista cubierta: bote regular. Se puede jugar con lluvia', 'Campo coperto: rimbalzo regolare. Si gioca anche con la pioggia', 'Court couvert : rebond régulier. Jouable sous la pluie'),
    jogarAgora: X('Jogar agora', 'Play now', 'Jugar ahora', 'Gioca ora', 'Jouer maintenant'), jogarAgoraS: X('Com gente daqui', 'With people here', 'Con gente de aquí', 'Con gente di qui', 'Avec des gens d’ici'),
    sairT: X('Sair', 'Leave', 'Salir', 'Esci', 'Quitter'), nivelL: X('Nível {0}', 'Level {0}', 'Nivel {0}', 'Livello {0}', 'Niveau {0}'),
    sorteio: X('Sorteio', 'Coin toss', 'Sorteo', 'Sorteggio', 'Tirage au sort'), sacaPrim: X('{0} começa sacando', '{0} serves first', '{0} empieza sacando', 'Inizia a servire {0}', '{0} sert en premier'),
    porDentro: X('Dentro por {0} mm', 'In by {0} mm', 'Dentro por {0} mm', 'Dentro di {0} mm', 'Bonne de {0} mm'), porFora: X('Fora por {0} mm', 'Out by {0} mm', 'Fuera por {0} mm', 'Fuori di {0} mm', 'Faute de {0} mm'),
    campeao: X('Vitória!', 'Victory!', '¡Victoria!', 'Vittoria!', 'Victoire !'), naRede: X('Bom jogo!', 'Good game!', '¡Buen partido!', 'Bella partita!', 'Beau match !'),
    // (8.21.0) o tutorial (só na primeira vez)
    u1: X('Andar', 'Move', 'Moverse', 'Muoversi', 'Se déplacer'), u1d: X('Use o direcional e pise nos três círculos amarelos.', 'Use the joystick and step on the three yellow circles.', 'Usa el joystick y pisa los tres círculos amarillos.', 'Usa il joystick e passa sui tre cerchi gialli.', 'Utilise le joystick et marche sur les trois cercles jaunes.'),
    u2: X('Bater na bola', 'Hit the ball', 'Golpear la pelota', 'Colpire la palla', 'Frapper la balle'), u2d: X('O anel fecha em volta de você. Aperte BATER quando ele ficar VERDE.', 'The ring closes around you. Press HIT when it turns GREEN.', 'El anillo se cierra a tu alrededor. Pulsa GOLPEAR cuando esté VERDE.', 'L’anello si chiude intorno a te. Premi COLPISCI quando è VERDE.', 'L’anneau se referme sur toi. Appuie sur FRAPPER quand il est VERT.'),
    u3: X('Mirar', 'Aim', 'Apuntar', 'Mirare', 'Viser'), u3d: X('Segure o direcional para um lado na hora do golpe: a bola vai para lá.', 'Hold the joystick to one side as you hit: the ball goes there.', 'Mantén el joystick hacia un lado al golpear: la pelota va hacia allí.', 'Tieni il joystick da un lato mentre colpisci: la palla va lì.', 'Tiens le joystick d’un côté au moment de frapper : la balle y va.'),
    u4: X('Corte e balão', 'Slice and lob', 'Cortado y globo', 'Taglio e pallonetto', 'Slice et lob'), u4d: X('CORTE sai baixo e lento. BALÃO passa por cima de quem está na rede. Faça um de cada.', 'SLICE stays low and slow. LOB goes over a net player. Do one of each.', 'CORTADO sale bajo y lento. GLOBO pasa por encima del que está en la red. Haz uno de cada.', 'TAGLIO esce basso e lento. PALLONETTO scavalca chi è a rete. Fanne uno per tipo.', 'SLICE : basse et lente. LOB : au-dessus du joueur au filet. Fais-en un de chaque.'),
    u5: X('Sacar', 'Serve', 'Sacar', 'Servire', 'Servir'), u5d: X('Um toque joga a bola para cima. Toque de novo quando ela estiver no ALTO. O direcional escolhe o canto.', 'One tap tosses the ball. Tap again when it is at the TOP. The joystick picks the corner.', 'Un toque lanza la pelota. Toca otra vez cuando esté ARRIBA. El joystick elige la esquina.', 'Un tocco lancia la palla. Tocca di nuovo quando è in CIMA. Il joystick sceglie l’angolo.', 'Une touche lance la balle. Touche encore quand elle est en HAUT. Le joystick choisit le coin.'),
    u6: X('Desafio e fôlego', 'Challenge and stamina', 'Desafío y aliento', 'Challenge e fiato', 'Challenge et souffle'), u6d: X('Discordou da marcação? O botão do OLHO aparece e mostra a marca da bola. A barra sobre o direcional é o seu fôlego: cansado, você corre menos.', 'Disagree with the call? The EYE button shows up and reveals the ball mark. The bar above the joystick is your stamina: tired, you run less.', '¿No estás de acuerdo? Aparece el botón del OJO y muestra la marca. La barra sobre el joystick es tu aliento: cansado, corres menos.', 'Non sei d’accordo? Appare il pulsante OCCHIO e mostra il segno. La barra sopra il joystick è il fiato: stanco, corri meno.', 'Pas d’accord ? Le bouton ŒIL apparaît et montre la marque. La barre au-dessus du joystick est ton souffle : fatigué, tu cours moins.'),
    uEntrou: X('ENTROU!', 'IN!', '¡ENTRÓ!', 'DENTRO!', 'BONNE !'), uCedo: X('UM POUCO CEDO', 'A BIT EARLY', 'UN POCO PRONTO', 'UN PO’ PRESTO', 'UN PEU TÔT'), uPerdeu: X('APERTE ANTES DE ELA CHEGAR', 'PRESS BEFORE IT ARRIVES', 'PULSA ANTES DE QUE LLEGUE', 'PREMI PRIMA CHE ARRIVI', 'APPUIE AVANT QU’ELLE ARRIVE'), uValendo: X('AGORA É VALENDO!', 'NOW IT’S FOR REAL!', '¡AHORA VA EN SERIO!', 'ORA SI FA SUL SERIO!', 'MAINTENANT, C’EST POUR DE VRAI !'),
    // o resultado
    venceu: X('Você venceu!|Você venceu!', 'You won!|You won!', '¡Ganaste!|¡Ganaste!', 'Hai vinto!|Hai vinto!', 'Tu as gagné !|Tu as gagné !'),
    venceuD: X('Vocês venceram!', 'You won!', '¡Ganaron!', 'Avete vinto!', 'Vous avez gagné !'),
    perdeu: X('Vitória de {0}.', '{0} won.', 'Ganó {0}.', 'Ha vinto {0}.', 'Victoire de {0}.'),
    abandono: X('Você abandonou a partida (conta como derrota).|Você abandonou a partida (conta como derrota).', 'You quit the match (counts as a loss).|You quit the match (counts as a loss).', 'Abandonaste el partido (cuenta como derrota).|Abandonaste el partido (cuenta como derrota).', 'Hai abbandonato la partita (conta come sconfitta).|Hai abbandonato la partita (conta come sconfitta).', 'Tu as abandonné le match (compte comme une défaite).|Tu as abandonné le match (compte comme une défaite).'),
    placarL: X('Placar: {0}', 'Score: {0}', 'Marcador: {0}', 'Punteggio: {0}', 'Score : {0}'),
    seus: X('Seus números: aces {0} · winners {1} · duplas faltas {2} · erros {3}', 'Your numbers: aces {0} · winners {1} · double faults {2} · errors {3}', 'Tus números: aces {0} · winners {1} · dobles faltas {2} · errores {3}', 'I tuoi numeri: ace {0} · vincenti {1} · doppi falli {2} · errori {3}', 'Tes chiffres : aces {0} · coups gagnants {1} · doubles fautes {2} · fautes {3}'),
    raliL: X('O maior rali: {0} bolas.', 'Longest rally: {0} shots.', 'El peloteo más largo: {0} golpes.', 'Lo scambio più lungo: {0} colpi.', 'Le plus long échange : {0} coups.'),
    durL: X('A partida levou {0}.', 'The match took {0}.', 'El partido duró {0}.', 'La partita è durata {0}.', 'Le match a duré {0}.'),
    pratica: X('Você está pegando o jeito da raquete: golpes e saque um pouco melhores.', 'You’re getting the hang of the racket: shots and serve a bit better.', 'Le estás agarrando la mano a la raqueta: golpes y saque un poco mejores.', 'Stai prendendo la mano con la racchetta: colpi e servizio un po’ migliori.', 'Tu prends le coup de raquette : coups et service un peu meilleurs.'),
    amizade: X('+{0} corações com {1}.', '+{0} hearts with {1}.', '+{0} corazones con {1}.', '+{0} cuori con {1}.', '+{0} cœurs avec {1}.'), e: X(' e ', ' and ', ' y ', ' e ', ' et '),
    recRali: X('Novo recorde de rali!', 'New rally record!', '¡Nuevo récord de peloteo!', 'Nuovo record di scambio!', 'Nouveau record d’échange !'),
  };
  // as horas e minutos de duração ("1h20", "45 min")
  const durTxt = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? h + 'h' + (m ? (m < 10 ? '0' : '') + m : '') : m + ' min'; };

  // ================================================================== AS FALAS (balão em cima da quadra; {0} = o nome do jogador)
  //   FALA[k] = [animado, tranquilo, zoeiro] (cada um uma lista); FALA_AMIGO[id][k] para os amigos (o jeito deles)
  const FALA = {
    inicio: [[X('Bora! Hoje eu tô inspirado!|Bora! Hoje eu tô inspirada!', 'Let’s go! I’m feeling inspired today!|Let’s go! I’m feeling inspired today!', '¡Vamos! ¡Hoy estoy inspirado!|¡Vamos! ¡Hoy estoy inspirada!', 'Andiamo! Oggi sono ispirato!|Andiamo! Oggi sono ispirata!', 'Allez ! Aujourd’hui je suis inspiré !|Allez ! Aujourd’hui je suis inspirée !')],
      [X('Bom jogo pra todo mundo.', 'Good game, everyone.', 'Buen partido a todos.', 'Buona partita a tutti.', 'Bon match à tous.')],
      [X('Pode ir aquecendo, que eu não vou aliviar.', 'Warm up all you want, I won’t go easy.', 'Calienta todo lo que quieras, que no voy a aflojar.', 'Scaldati pure, non farò sconti.', 'Échauffe-toi bien, je ne vais pas te ménager.')]],
    ace: [[X('ACE! Nem viu a bola!', 'ACE! Didn’t even see it!', '¡ACE! ¡Ni la vio!', 'ACE! Non l’ha nemmeno vista!', 'ACE ! Même pas vue !')], [X('Saque bom esse.', 'That was a good serve.', 'Buen saque ese.', 'Bel servizio.', 'Bon service, celui-là.')], [X('Quer que eu saque mais devagar?', 'Want me to serve slower?', '¿Quieres que saque más despacio?', 'Vuoi che serva più piano?', 'Tu veux que je serve moins fort ?')]],
    aceSofre: [[X('Que pedrada! Nem deu tempo!', 'What a rocket! No time at all!', '¡Qué cañonazo! ¡Ni dio tiempo!', 'Che bordata! Non ho fatto in tempo!', 'Quel boulet ! Pas eu le temps !')], [X('Bom saque. Fazer o quê.', 'Good serve. What can you do.', 'Buen saque. Qué le vamos a hacer.', 'Bel servizio. Che ci vuoi fare.', 'Bon service. Que veux-tu.')], [X('Ei, avisa antes de sacar!', 'Hey, warn me before you serve!', '¡Oye, avisa antes de sacar!', 'Ehi, avvisa prima di servire!', 'Hé, préviens avant de servir !')]],
    ponto: [[X('Isso! Vamos!', 'Yes! Come on!', '¡Eso! ¡Vamos!', 'Sì! Andiamo!', 'Oui ! Allez !'), X('Que bola!', 'What a shot!', '¡Qué pelota!', 'Che colpo!', 'Quelle balle !')], [X('Boa.', 'Nice.', 'Bien.', 'Bene.', 'Bien.')], [X('Anota aí no placar!', 'Put that on the scoreboard!', '¡Anótalo en el marcador!', 'Segnalo sul tabellone!', 'Note ça au tableau !'), X('Essa doeu, hein?', 'That one hurt, huh?', 'Esa dolió, ¿eh?', 'Questa ha fatto male, eh?', 'Celle-là, elle a fait mal, hein ?')]],
    erro: [[X('Não! Era fácil!', 'No! That was easy!', '¡No! ¡Era fácil!', 'No! Era facile!', 'Non ! C’était facile !')], [X('Calma. Próxima.', 'Easy. Next one.', 'Calma. La próxima.', 'Calma. La prossima.', 'Du calme. La prochaine.')], [X('Foi de propósito. Pra dar chance.', 'I did that on purpose. To give you a chance.', 'Fue a propósito. Para darte una chance.', 'L’ho fatto apposta. Per darti una chance.', 'C’était exprès. Pour te laisser une chance.')]],
    dupla: [[X('Dupla falta?! Que raiva!', 'Double fault?! So annoying!', '¿¡Doble falta!? ¡Qué rabia!', 'Doppio fallo?! Che rabbia!', 'Double faute ?! Rageant !')], [X('Respira. Saca com calma.', 'Breathe. Serve calmly.', 'Respira. Saca con calma.', 'Respira. Servi con calma.', 'Respire. Sers calmement.')], [X('Esse saque tá de férias hoje.', 'This serve is on vacation today.', 'Este saque está de vacaciones hoy.', 'Questo servizio oggi è in ferie.', 'Ce service est en vacances aujourd’hui.')]],
    fita: [[X('Foi mal! Foi mal!|Foi mal! Foi mal!', 'Sorry! Sorry!|Sorry! Sorry!', '¡Perdón! ¡Perdón!|¡Perdón! ¡Perdón!', 'Scusa! Scusa!|Scusa! Scusa!', 'Désolé ! Désolé !|Désolée ! Désolée !')], [X('Desculpa, foi a fita.', 'Sorry, it was the net cord.', 'Perdón, fue la red.', 'Scusa, è stato il nastro.', 'Pardon, c’est la bande.')], [X('Foi mal... mas valeu, hein!', 'Sorry... but it counts, huh!', 'Perdón... ¡pero vale, eh!', 'Scusa... ma vale, eh!', 'Pardon... mais ça compte, hein !')]],
    rali: [[X('QUE RALI! Tô sem ar!', 'WHAT A RALLY! I’m out of breath!', '¡QUÉ PELOTEO! ¡Me quedé sin aire!', 'CHE SCAMBIO! Sono senza fiato!', 'QUEL ÉCHANGE ! Je n’ai plus de souffle !')], [X('Esse ponto foi bonito.', 'That was a beautiful point.', 'Ese punto fue lindo.', 'Quel punto è stato bello.', 'Ce point était beau.')], [X('Achei que ia durar até amanhã.', 'I thought it would go on till tomorrow.', 'Pensé que iba a durar hasta mañana.', 'Pensavo che durasse fino a domani.', 'J’ai cru que ça durerait jusqu’à demain.')]],
    smash: [[X('Toma! Lá de cima!', 'Take that! From up high!', '¡Toma! ¡Desde arriba!', 'Tieni! Da lassù!', 'Prends ça ! D’en haut !')], [X('Bola alta é minha.', 'High balls are mine.', 'La pelota alta es mía.', 'La palla alta è mia.', 'La balle haute est à moi.')], [X('Não me dá balão que eu esmago.', 'Don’t lob me, I’ll crush it.', 'No me tires globos que los aplasto.', 'Non farmi pallonetti, li schiaccio.', 'Ne me lobe pas, j’écrase.')]],
    perde: [[X('Ah, não!', 'Oh, no!', '¡Ah, no!', 'Ah, no!', 'Ah, non !')], [X('Tá bom, tá bom.', 'Okay, okay.', 'Está bien, está bien.', 'Va bene, va bene.', 'D’accord, d’accord.')], [X('Sorte. Pura sorte.', 'Luck. Pure luck.', 'Suerte. Pura suerte.', 'Fortuna. Pura fortuna.', 'De la chance. De la pure chance.')]],
    breakG: [[X('QUEBREI! Agora é comigo!', 'BROKEN! Now it’s my turn!', '¡LO ROMPÍ! ¡Ahora es mío!', 'BREAK! Ora tocca a me!', 'BREAK ! À moi maintenant !')], [X('Esse game era importante.', 'That game was important.', 'Ese juego era importante.', 'Quel gioco era importante.', 'Ce jeu était important.')], [X('Teu saque é meu agora.', 'Your serve is mine now.', 'Tu saque ahora es mío.', 'Il tuo servizio adesso è mio.', 'Ton service est à moi maintenant.')]],
    setG: [[X('SET! Ninguém me segura!', 'SET! Nobody can stop me!', '¡SET! ¡Nadie me para!', 'SET! Nessuno mi ferma!', 'SET ! Personne ne m’arrête !')], [X('Um set. Vamos manter.', 'One set. Let’s keep it up.', 'Un set. Hay que mantenerlo.', 'Un set. Continuiamo così.', 'Un set. On continue.')], [X('Quer desistir agora ou depois?', 'Want to give up now or later?', '¿Te rindes ahora o después?', 'Vuoi arrenderti ora o dopo?', 'Tu abandonnes maintenant ou plus tard ?')]],
    vitoria: [[X('GANHEI! Que partida!|GANHEI! Que partida!', 'I WON! What a match!|I WON! What a match!', '¡GANÉ! ¡Qué partido!|¡GANÉ! ¡Qué partido!', 'HO VINTO! Che partita!|HO VINTO! Che partita!', 'J’AI GAGNÉ ! Quel match !|J’AI GAGNÉ ! Quel match !')], [X('Boa partida. Obrigado pelo jogo, {0}.|Boa partida. Obrigada pelo jogo, {0}.', 'Good match. Thanks for the game, {0}.|Good match. Thanks for the game, {0}.', 'Buen partido. Gracias por el juego, {0}.|Buen partido. Gracias por el juego, {0}.', 'Bella partita. Grazie per il gioco, {0}.|Bella partita. Grazie per il gioco, {0}.', 'Beau match. Merci pour le jeu, {0}.|Beau match. Merci pour le jeu, {0}.')], [X('Revanche só semana que vem.', 'Rematch only next week.', 'Revancha solo la semana que viene.', 'Rivincita solo la settimana prossima.', 'Revanche seulement la semaine prochaine.')]],
    derrota: [[X('Perdi, mas foi jogo duro!', 'I lost, but it was a tough match!', '¡Perdí, pero fue duro!', 'Ho perso, ma è stata dura!', 'J’ai perdu, mais c’était serré !')], [X('Parabéns, {0}. Jogou muito.', 'Congrats, {0}. You played great.', 'Felicidades, {0}. Jugaste muy bien.', 'Complimenti, {0}. Hai giocato benissimo.', 'Bravo, {0}. Tu as très bien joué.')], [X('O sol tava no meu olho. A partida toda.', 'The sun was in my eyes. The whole match.', 'El sol me daba en los ojos. Todo el partido.', 'Avevo il sole negli occhi. Tutta la partita.', 'J’avais le soleil dans les yeux. Tout le match.')]],
    cansado: [[X('Ufa... minha perna tá pegando fogo!', 'Phew... my legs are on fire!', '¡Uf... me arden las piernas!', 'Uff... mi bruciano le gambe!', 'Ouf... mes jambes brûlent !')], [X('Preciso de um gole d’água.', 'I need a sip of water.', 'Necesito un trago de agua.', 'Mi serve un sorso d’acqua.', 'J’ai besoin d’une gorgée d’eau.')], [X('Para de me fazer correr!', 'Stop making me run!', '¡Deja de hacerme correr!', 'Smettila di farmi correre!', 'Arrête de me faire courir !')]],
    parcBom: [[X('Boa, parceiro! Que bola!|Boa, parceira! Que bola!', 'Nice, partner! What a shot!|Nice, partner! What a shot!', '¡Bien, compañero! ¡Qué pelota!|¡Bien, compañera! ¡Qué pelota!', 'Brav’, socio! Che colpo!|Brava, socia! Che colpo!', 'Bien joué, partenaire ! Quelle balle !|Bien joué, partenaire ! Quelle balle !')], [X('Isso, {0}. Continua assim.', 'That’s it, {0}. Keep it up.', 'Eso, {0}. Sigue así.', 'Così, {0}. Continua.', 'C’est ça, {0}. Continue.')], [X('Tá jogando por nós dois, hein?', 'You’re playing for both of us, huh?', 'Estás jugando por los dos, ¿eh?', 'Stai giocando per tutti e due, eh?', 'Tu joues pour nous deux, hein ?')]],
    parcErro: [[X('Tranquilo! A próxima é nossa!|Tranquila! A próxima é nossa!', 'No worries! The next one’s ours!|No worries! The next one’s ours!', '¡Tranquilo! ¡La próxima es nuestra!|¡Tranquila! ¡La próxima es nuestra!', 'Tranquillo! La prossima è nostra!|Tranquilla! La prossima è nostra!', 'Pas grave ! La prochaine est pour nous !|Pas grave ! La prochaine est pour nous !')], [X('Respira, {0}. Tá tudo bem.', 'Breathe, {0}. It’s fine.', 'Respira, {0}. Está todo bien.', 'Respira, {0}. Va tutto bene.', 'Respire, {0}. Tout va bien.')], [X('Eu fingi que não vi.', 'I pretended I didn’t see that.', 'Hice como que no lo vi.', 'Ho fatto finta di non vedere.', 'J’ai fait semblant de ne pas voir.')]],
    desafio: [[X('Essa foi dentro! Quero ver!', 'That was in! I want to see it!', '¡Esa fue dentro! ¡Quiero verla!', 'Era dentro! Voglio vederla!', 'Elle était bonne ! Je veux voir !')], [X('Acho que pegou na linha.', 'I think it caught the line.', 'Creo que tocó la línea.', 'Credo che abbia preso la riga.', 'Je crois qu’elle a touché la ligne.')], [X('Juiz, você tá dormindo?', 'Umpire, are you asleep?', 'Juez, ¿está dormido?', 'Arbitro, stai dormendo?', 'Arbitre, vous dormez ?')]],
  };
  const FALA_AMIGO = {
    val: {
      inicio: X('Tênis! Na minha época a raquete era de madeira, viu?', 'Tennis! Back in my day rackets were wooden, you know?', '¡Tenis! En mi época la raqueta era de madera, ¿sabías?', 'Tennis! Ai miei tempi la racchetta era di legno, sai?', 'Le tennis ! De mon temps, les raquettes étaient en bois, tu sais ?'),
      ponto: X('Eita! Com essa idade e ainda corto a bola!', 'Whoa! At my age and I still slice it!', '¡Epa! ¡Con esta edad y todavía la corto!', 'Accidenti! Alla mia età e la taglio ancora!', 'Ben ça ! À mon âge, je coupe encore la balle !'),
      erro: X('Ai, o joelho! Não foi eu, foi o joelho.', 'Ouch, my knee! It wasn’t me, it was the knee.', '¡Ay, la rodilla! No fui yo, fue la rodilla.', 'Ahi, il ginocchio! Non sono stato io, è stato il ginocchio.', 'Aïe, le genou ! Ce n’est pas moi, c’est le genou.'),
      cansado: X('Me dá um banquinho que eu jogo sentado.', 'Give me a stool and I’ll play sitting down.', 'Denme un banquito y juego sentado.', 'Datemi uno sgabello e gioco seduto.', 'Donnez-moi un tabouret, je joue assis.'),
      vitoria: X('Ganhamos! Hoje o lanche é por minha conta!', 'We won! Snacks are on me today!', '¡Ganamos! ¡Hoy la merienda la pago yo!', 'Abbiamo vinto! Oggi i panini li offro io!', 'On a gagné ! Aujourd’hui, le casse-croûte, c’est moi qui l’offre !'),
      derrota: X('Perdi, mas o lanche continua aberto.', 'I lost, but the snack bar is still open.', 'Perdí, pero el puesto sigue abierto.', 'Ho perso, ma la paninoteca resta aperta.', 'J’ai perdu, mais le snack reste ouvert.'),
    },
    vizinho: {
      inicio: X('Bola vindo na minha direção eu sei segurar. O resto a gente vê.', 'A ball coming at me I can stop. We’ll see about the rest.', 'Una pelota que viene hacia mí sé pararla. Lo demás, ya veremos.', 'Una palla che mi arriva addosso la so fermare. Il resto si vedrà.', 'Une balle qui vient vers moi, je sais l’arrêter. Pour le reste, on verra.'),
      ponto: X('Na rede ninguém passa. Igual ao gol.', 'Nobody gets past me at the net. Just like the goal.', 'En la red no pasa nadie. Igual que en el arco.', 'A rete non passa nessuno. Come in porta.', 'Au filet, personne ne passe. Comme au but.'),
      erro: X('Na minha época a bola era maior.', 'Back in my day the ball was bigger.', 'En mi época la pelota era más grande.', 'Ai miei tempi la palla era più grande.', 'De mon temps, la balle était plus grosse.'),
      cansado: X('Fôlego eu deixei no vestiário de 1990.', 'I left my stamina in the 1990 locker room.', 'El aliento lo dejé en el vestuario de 1990.', 'Il fiato l’ho lasciato nello spogliatoio del 1990.', 'Mon souffle, je l’ai laissé au vestiaire en 1990.'),
      vitoria: X('Ganhamos. Igual aos velhos tempos.', 'We won. Just like the old days.', 'Ganamos. Como en los viejos tiempos.', 'Abbiamo vinto. Come ai vecchi tempi.', 'On a gagné. Comme au bon vieux temps.'),
      derrota: X('Perdi. Mas segurei umas boas, hein?', 'I lost. But I stopped some good ones, huh?', 'Perdí. Pero atajé unas buenas, ¿eh?', 'Ho perso. Ma ne ho fermate di belle, eh?', 'J’ai perdu. Mais j’en ai arrêté de belles, hein ?'),
    },
    joao: {
      inicio: X('E ATENÇÃO: começa o duelo na quadra central!', 'AND ATTENTION: the duel begins on center court!', 'Y ATENCIÓN: ¡empieza el duelo en la cancha central!', 'E ATTENZIONE: inizia il duello sul campo centrale!', 'ET ATTENTION : le duel commence sur le court central !'),
      ponto: X('Que pancada! A torcida vai ao delírio!', 'What a smash! The crowd goes wild!', '¡Qué pelotazo! ¡La hinchada enloquece!', 'Che botta! Il pubblico impazzisce!', 'Quelle frappe ! La foule est en délire !'),
      erro: X('E o narrador... erra a bola. Corta essa parte.', 'And the commentator... misses the ball. Cut that part.', 'Y el narrador... falla la pelota. Corten esa parte.', 'E il telecronista... sbaglia la palla. Tagliate questa parte.', 'Et le commentateur... rate la balle. Coupez ce passage.'),
      ace: X('ACE! Duzentos por hora, no mínimo!', 'ACE! Two hundred an hour, at least!', '¡ACE! ¡Doscientos por hora, como mínimo!', 'ACE! Duecento all’ora, minimo!', 'ACE ! Deux cents à l’heure, au moins !'),
      vitoria: X('E É CAMPEÃO! Fim de transmissão!', 'AND THE CHAMPION IS CROWNED! End of broadcast!', '¡Y ES CAMPEÓN! ¡Fin de la transmisión!', 'E È CAMPIONE! Fine della trasmissione!', 'ET C’EST LE CHAMPION ! Fin de la retransmission !'),
      derrota: X('Perdeu o jogo, mas não perdeu o estilo.', 'Lost the match, but not the style.', 'Perdió el partido, pero no el estilo.', 'Ha perso la partita, ma non lo stile.', 'Il a perdu le match, mais pas le style.'),
    },
    lucia: {
      inicio: X('Eu só sei passar a bola por cima da rede. Serve?', 'I only know how to get the ball over the net. Is that okay?', 'Solo sé pasar la pelota por encima de la red. ¿Sirve?', 'So solo mandare la palla di là dalla rete. Va bene?', 'Je sais juste passer la balle au-dessus du filet. Ça ira ?'),
      ponto: X('Eu fiz um ponto! Alguém viu? Eu fiz um ponto!', 'I scored a point! Did anyone see? I scored a point!', '¡Hice un punto! ¿Alguien vio? ¡Hice un punto!', 'Ho fatto un punto! Qualcuno ha visto? Ho fatto un punto!', 'J’ai marqué un point ! Quelqu’un a vu ? J’ai marqué un point !'),
      erro: X('Era pra ir pra lá... ela foi pro outro lado.', 'It was supposed to go that way... it went the other.', 'Tenía que ir para allá... se fue para el otro lado.', 'Doveva andare di là... è andata dall’altra parte.', 'Elle devait aller par là... elle est partie de l’autre côté.'),
      vitoria: X('Ganhei? Eu ganhei! Vou contar pra todo mundo!', 'I won? I won! I’m telling everyone!', '¿Gané? ¡Gané! ¡Se lo voy a contar a todos!', 'Ho vinto? Ho vinto! Lo dico a tutti!', 'J’ai gagné ? J’ai gagné ! Je vais le dire à tout le monde !'),
      derrota: X('Perdi, mas me diverti demais!', 'I lost, but I had so much fun!', '¡Perdí, pero me divertí muchísimo!', 'Ho perso, ma mi sono divertita tantissimo!', 'J’ai perdu, mais je me suis trop amusée !'),
    },
    julia: {
      inicio: X('Sem moleza, {0}. Eu jogo pra ganhar.', 'No going easy, {0}. I play to win.', 'Sin regalos, {0}. Yo juego para ganar.', 'Niente sconti, {0}. Io gioco per vincere.', 'Pas de cadeau, {0}. Je joue pour gagner.'),
      ponto: X('ISSO! Corre atrás, se conseguir!', 'YES! Chase it, if you can!', '¡ESO! ¡Corre detrás, si puedes!', 'SÌ! Inseguila, se ci riesci!', 'OUI ! Cours après, si tu peux !'),
      erro: X('Não acredito que eu errei essa!', 'I can’t believe I missed that!', '¡No puedo creer que fallé esa!', 'Non ci credo che l’ho sbagliata!', 'Je n’arrive pas à croire que je l’ai ratée !'),
      vitoria: X('Ganhei. Treina mais e volta, {0}.', 'I won. Practice more and come back, {0}.', 'Gané. Entrena más y vuelve, {0}.', 'Ho vinto. Allenati di più e torna, {0}.', 'J’ai gagné. Entraîne-toi et reviens, {0}.'),
      derrota: X('Revanche. Amanhã. Mesma hora.', 'Rematch. Tomorrow. Same time.', 'Revancha. Mañana. Misma hora.', 'Rivincita. Domani. Stessa ora.', 'Revanche. Demain. Même heure.'),
    },
    cadu: {
      inicio: X('E-eu nunca segurei uma raquete... mas vou tentar.', 'I-I’ve never held a racket... but I’ll try.', 'N-nunca agarré una raqueta... pero voy a intentarlo.', 'N-non ho mai tenuto una racchetta... ma ci provo.', 'J-je n’ai jamais tenu une raquette... mais je vais essayer.'),
      ponto: X('Passou! Passou da rede!', 'It went over! Over the net!', '¡Pasó! ¡Pasó la red!', 'È passata! Ha passato la rete!', 'Elle est passée ! Au-dessus du filet !'),
      erro: X('D-desculpa...', 'S-sorry...', 'P-perdón...', 'S-scusa...', 'D-désolé...'),
      vitoria: X('Eu ganhei? Sério? Obrigado por me chamar, {0}!', 'I won? Seriously? Thanks for inviting me, {0}!', '¿Gané? ¿En serio? ¡Gracias por invitarme, {0}!', 'Ho vinto? Davvero? Grazie per avermi invitato, {0}!', 'J’ai gagné ? Sérieux ? Merci de m’avoir invité, {0} !'),
      derrota: X('Perdi, mas aprendi a sacar. Quase.', 'I lost, but I learned to serve. Almost.', 'Perdí, pero aprendí a sacar. Casi.', 'Ho perso, ma ho imparato a servire. Quasi.', 'J’ai perdu, mais j’ai appris à servir. Presque.'),
    },
    violeta: {
      inicio: X('Uma raquete parece uma teia. Eu vou me dar bem.', 'A racket looks like a web. I’ll do great.', 'La raqueta parece una telaraña. Me va a ir bien.', 'Una racchetta sembra una ragnatela. Me la caverò.', 'Une raquette, ça ressemble à une toile. Je vais assurer.'),
      ponto: X('Ponto! A aranha pegou a mosca!', 'Point! The spider got the fly!', '¡Punto! ¡La araña atrapó a la mosca!', 'Punto! Il ragno ha preso la mosca!', 'Point ! L’araignée a eu la mouche !'),
      erro: X('A bola saiu para tomar um ar.', 'The ball went out for some air.', 'La pelota salió a tomar aire.', 'La palla è uscita a prendere aria.', 'La balle est sortie prendre l’air.'),
      vitoria: X('Ganhei! Eu! Num esporte com roupa BRANCA!', 'I won! Me! At a sport played in WHITE!', '¡Gané! ¡Yo! ¡En un deporte de ropa BLANCA!', 'Ho vinto! Io! In uno sport in BIANCO!', 'J’ai gagné ! Moi ! À un sport en BLANC !'),
      derrota: X('Você ganhou, {0}. Vou te tatuar uma raquete torta.', 'You won, {0}. I’ll tattoo you a crooked racket.', 'Ganaste, {0}. Te voy a tatuar una raqueta torcida.', 'Hai vinto, {0}. Ti tatuo una racchetta storta.', 'Tu as gagné, {0}. Je te tatoue une raquette tordue.'),
    },
    indigo: {
      inicio: X('Roupa branca, linhas retas. Este esporte foi feito por alguém sensato.', 'White clothes, straight lines. A sensible person invented this sport.', 'Ropa blanca, líneas rectas. Este deporte lo hizo alguien sensato.', 'Abiti bianchi, linee dritte. Questo sport l’ha inventato una persona sensata.', 'Tenue blanche, lignes droites. Ce sport vient de quelqu’un de sensé.'),
      ponto: X('Na linha. Eu trabalho com linhas.', 'On the line. I work with lines.', 'En la línea. Trabajo con líneas.', 'Sulla riga. Io lavoro con le linee.', 'Sur la ligne. Les lignes, c’est mon métier.'),
      erro: X('Perdão. Cortei torto.', 'Pardon. I cut it crooked.', 'Perdón. Corté torcido.', 'Scusa. Ho tagliato storto.', 'Pardon. J’ai coupé de travers.'),
      vitoria: X('Venci? Que inesperado. Deixe eu ajeitar a gola para a foto.', 'I won? How unexpected. Let me fix my collar for the photo.', '¿Gané? Qué inesperado. Déjame arreglarme el cuello para la foto.', 'Ho vinto? Inaspettato. Mi sistemo il colletto per la foto.', 'J’ai gagné ? Inattendu. Laisse-moi arranger mon col pour la photo.'),
      derrota: X('Merecido, {0}. Você joga com caimento.', 'Well deserved, {0}. You play with drape.', 'Merecido, {0}. Juegas con caída.', 'Meritato, {0}. Giochi con stile.', 'Mérité, {0}. Tu joues avec un beau tombé.'),
    },
    breno: {
      inicio: X('Raquete leve essa. Vou ter que controlar a força. Fica atrás de mim.', 'Light racket. I’ll have to hold back. Stand behind me.', 'Raqueta liviana. Tendré que controlar la fuerza. Ponte detrás.', 'Racchetta leggera. Dovrò dosare la forza. Stammi dietro.', 'Raquette légère. Je vais devoir me retenir. Reste derrière moi.'),
      ponto: X('Ponto do cowboy!', 'Point for the cowboy!', '¡Punto del cowboy!', 'Punto del cowboy!', 'Point pour le cow-boy !'),
      erro: X('Essa foi para a rua. Alguém ganhou uma bolinha.', 'That one went to the street. Someone got a free ball.', 'Esa se fue a la calle. Alguien ganó una pelotita.', 'Quella è finita in strada. Qualcuno ha una pallina gratis.', 'Celle-là est partie dans la rue. Quelqu’un a gagné une balle.'),
      vitoria: X('Ganhei! Desculpa. Quer dizer, não desculpa. Ganhei!', 'I won! Sorry. I mean, not sorry. I won!', '¡Gané! Perdón. Digo, no perdón. ¡Gané!', 'Ho vinto! Scusa. Cioè, non scusa. Ho vinto!', 'J’ai gagné ! Pardon. Enfin, pas pardon. J’ai gagné !'),
      derrota: X('Perdi para {0} e estou feliz. Quem sou eu?', 'I lost to {0} and I’m happy. Who am I?', 'Perdí con {0} y estoy feliz. ¿Quién soy?', 'Ho perso contro {0} e sono felice. Chi sono?', 'J’ai perdu contre {0} et je suis content. Qui suis-je ?'),
    },
    toninho: {
      inicio: X('Tênis é igual barbearia: tem que ter capricho no corte!', 'Tennis is like a barbershop: the cut has to be neat!', '¡El tenis es como la barbería: el corte tiene que ser prolijo!', 'Il tennis è come la barberia: il taglio dev’essere curato!', 'Le tennis, c’est comme le barbier : la coupe doit être soignée !'),
      ponto: X('Corte perfeito! Pode me chamar de mestre!', 'Perfect cut! You can call me master!', '¡Corte perfecto! ¡Pueden llamarme maestro!', 'Taglio perfetto! Chiamatemi maestro!', 'Coupe parfaite ! Appelez-moi maître !'),
      erro: X('Essa foi a tesoura que escorregou.', 'That was the scissors slipping.', 'Esa fue la tijera que se resbaló.', 'Questa è stata la forbice che è scivolata.', 'Ça, c’est les ciseaux qui ont glissé.'),
      vitoria: X('Ganhamos! Amanhã o corte é com desconto!', 'We won! Tomorrow’s haircut is on discount!', '¡Ganamos! ¡Mañana el corte tiene descuento!', 'Abbiamo vinto! Domani il taglio è scontato!', 'On a gagné ! Demain, la coupe est en promo !'),
      derrota: X('Perdi, mas ninguém tem cabelo melhor que o meu.', 'I lost, but nobody has better hair than me.', 'Perdí, pero nadie tiene mejor pelo que yo.', 'Ho perso, ma nessuno ha i capelli meglio dei miei.', 'J’ai perdu, mais personne n’a de meilleurs cheveux que moi.'),
    },
    carla: {
      inicio: X('Bora! Eu bato forte que nem massa de pizza.', 'Let’s go! I hit hard like pizza dough.', '¡Vamos! Pego fuerte como masa de pizza.', 'Andiamo! Colpisco forte come l’impasto della pizza.', 'Allez ! Je frappe fort comme la pâte à pizza.'),
      ponto: X('Saiu do forno quentinha!', 'Fresh out of the oven!', '¡Salió del horno calentita!', 'Appena sfornata!', 'Tout droit sortie du four !'),
      erro: X('Força eu tenho. A mira ficou na pizzaria.', 'I’ve got the strength. The aim stayed at the pizzeria.', 'Fuerza tengo. La puntería se quedó en la pizzería.', 'La forza ce l’ho. La mira è rimasta in pizzeria.', 'La force, je l’ai. La visée est restée à la pizzeria.'),
      vitoria: X('Ganhei! Hoje a pizza é por minha conta!', 'I won! Pizza’s on me today!', '¡Gané! ¡Hoy la pizza la pago yo!', 'Ho vinto! Oggi la pizza la offro io!', 'J’ai gagné ! Aujourd’hui, la pizza, c’est pour moi !'),
      derrota: X('Perdi, mas a raquete ainda tá inteira.', 'I lost, but the racket is still in one piece.', 'Perdí, pero la raqueta sigue entera.', 'Ho perso, ma la racchetta è ancora intera.', 'J’ai perdu, mais la raquette est encore entière.'),
    },
    rosa: {
      inicio: X('Canhota tem vantagem no tênis, sabia?', 'Lefties have an edge in tennis, you know?', 'Las zurdas tienen ventaja en el tenis, ¿sabías?', 'Le mancine hanno un vantaggio nel tennis, sai?', 'Les gauchères ont un avantage au tennis, tu sais ?'),
      ponto: X('Com calma a bola vai onde a gente quer.', 'With patience the ball goes where you want.', 'Con calma la pelota va donde una quiere.', 'Con calma la palla va dove vogliamo.', 'Avec calme, la balle va là où on veut.'),
      erro: X('Tudo bem. Respira e segue.', 'It’s fine. Breathe and carry on.', 'Está bien. Respira y sigue.', 'Va bene. Respira e vai avanti.', 'Ça va. On respire et on continue.'),
      vitoria: X('Ganhei. Foi um prazer jogar com você, {0}.', 'I won. It was a pleasure playing with you, {0}.', 'Gané. Fue un placer jugar contigo, {0}.', 'Ho vinto. È stato un piacere giocare con te, {0}.', 'J’ai gagné. C’était un plaisir de jouer avec toi, {0}.'),
      derrota: X('Você jogou muito bem hoje, {0}.', 'You played really well today, {0}.', 'Jugaste muy bien hoy, {0}.', 'Hai giocato molto bene oggi, {0}.', 'Tu as très bien joué aujourd’hui, {0}.'),
    },
  };
  // (o jeito de cada amigo na quadra: o mesmo do basquete e do boliche)
  const TEN_AMIGO = {
    val: { vel: -2.2, res: -1.6, gol: 0.4, vol: -0.6, saq: -0.8, men: 1.6, estilo: 'cortador' }, vizinho: { vol: 2.4, men: 1.0, res: -3.0, vel: -1.6, estilo: 'rede' },
    joao: { saq: 1.8, gol: -0.2, men: -1.0, estilo: 'sacador' }, lucia: { gol: 0.6, saq: -1.0, men: 0.6, estilo: 'fundo' }, julia: { vel: 1.2, res: 1.4, gol: 1.0, saq: 0.6, estilo: 'fundo' },
    cadu: { gol: -1.4, saq: -1.6, vol: -1.0, men: -1.0, mao: -1, estilo: 'fundo' },
    violeta: { men: 1.2, vol: 0.4, vel: -1.0, res: -0.8, estilo: 'cortador' },
    indigo: { gol: 1.0, men: 1.0, vel: -0.6, saq: 0.2, estilo: 'fundo' },
    breno: { saq: 2.0, gol: -0.8, men: -0.8, res: 0.6, estilo: 'sacador' }, toninho: { vol: 1.2, men: -0.4, estilo: 'rede' }, carla: { saq: 1.0, gol: 0.6, men: -0.8, estilo: 'sacador' },
    rosa: { men: 1.6, gol: 0.4, mao: -1, estilo: 'cortador' },
  };
  const NOTA_TEN = {
    val: X('Não corre, mas corta todas as bolas', 'Doesn’t run, but slices every ball', 'No corre, pero corta todas las pelotas', 'Non corre, ma taglia ogni palla', 'Ne court pas, mais coupe toutes les balles'),
    vizinho: X('Mãos de goleiro: fica na rede e segura tudo; cansa rápido', 'Goalkeeper hands: stays at the net and stops everything; tires fast', 'Manos de portero: se queda en la red y para todo; se cansa rápido', 'Mani da portiere: sta a rete e ferma tutto; si stanca presto', 'Des mains de gardien : reste au filet et arrête tout ; se fatigue vite'),
    joao: X('Só quer saber de sacar forte (e narrar)', 'Only cares about big serves (and commentating)', 'Solo quiere sacar fuerte (y narrar)', 'Pensa solo a servire forte (e a fare la telecronaca)', 'Ne pense qu’à servir fort (et à commenter)'),
    lucia: X('Devolve tudo, sem força nenhuma', 'Gets everything back, with no power at all', 'Devuelve todo, sin nada de fuerza', 'Rimanda tutto, senza nessuna forza', 'Renvoie tout, sans aucune force'),
    julia: X('A atleta: corre a quadra inteira', 'The athlete: covers the whole court', 'La atleta: corre toda la cancha', 'L’atleta: copre tutto il campo', 'L’athlète : couvre tout le court'),
    cadu: X('Canhoto e iniciante: primeira vez com raquete', 'Left-handed beginner: first time with a racket', 'Zurdo y principiante: primera vez con raqueta', 'Mancino e principiante: prima volta con la racchetta', 'Gaucher et débutant : première fois avec une raquette'),
    violeta: X('Mão firme, pé perdido', 'Steady hand, lost feet', 'Mano firme, pies perdidos', 'Mano ferma, piedi persi', 'Main sûre, pieds perdus'),
    indigo: X('Toque fino, sem pressa', 'Fine touch, never rushed', 'Toque fino, sin prisa', 'Tocco fine, senza fretta', 'Toucher fin, sans hâte'),
    breno: X('Saque canhão, controle de foguete', 'Cannon serve, rocket control', 'Saque cañón, control de cohete', 'Servizio cannone, controllo da razzo', 'Service canon, contrôle de fusée'),
    toninho: X('Sobe à rede e fala o jogo inteiro', 'Rushes the net and talks the whole match', 'Sube a la red y habla todo el partido', 'Va a rete e parla tutta la partita', 'Monte au filet et parle tout le match'),
    carla: X('Saque e direita fortes, mira nem tanto', 'Strong serve and forehand, not so much aim', 'Saque y drive fuertes, puntería no tanto', 'Servizio e dritto forti, mira meno', 'Service et coup droit puissants, visée moins'),
    rosa: X('Canhota, calma e chata de vencer', 'Left-handed, calm and tough to beat', 'Zurda, tranquila y difícil de vencer', 'Mancina, calma e dura da battere', 'Gauchère, calme et dure à battre'),
  };
  const ESTILO_TX = { fundo: X('joga do fundo', 'baseliner', 'juega desde el fondo', 'gioca da fondo', 'joue du fond'), rede: X('sobe à rede', 'net rusher', 'sube a la red', 'va a rete', 'monte au filet'),
    sacador: X('saque forte', 'big server', 'saque fuerte', 'servizio forte', 'gros service'), cortador: X('corta a bola', 'slicer', 'corta la pelota', 'taglia la palla', 'coupe la balle') };
  // o Zap Zap do tênis (o convite e o depois)
  const ZAP = {
    val: [X('Tênis? Faz trinta anos que eu não pego numa raquete, {0}!', 'Tennis? It’s been thirty years since I held a racket, {0}!', '¿Tenis? ¡Hace treinta años que no agarro una raqueta, {0}!', 'Tennis? Sono trent’anni che non prendo una racchetta, {0}!', 'Du tennis ? Ça fait trente ans que je n’ai pas tenu de raquette, {0} !'), X('Às {1}? Vou com a meia até o joelho, que é o estilo.', 'At {1}? I’ll wear knee-high socks, that’s the style.', '¿A las {1}? Voy con medias hasta la rodilla, que es el estilo.', 'Alle {1}? Vengo coi calzettoni, è lo stile.', 'À {1} ? Je viens en chaussettes hautes, c’est le style.')],
    vizinho: [X('Raquete eu nunca usei. Mas pegar bola eu sei.', 'I’ve never used a racket. But catching balls I know.', 'Raqueta nunca usé. Pero atajar pelotas sé.', 'La racchetta non l’ho mai usata. Ma prendere palle lo so.', 'Une raquette, jamais. Mais attraper des balles, je sais.'), X('Às {1} eu tô lá. Sem pressa, hein?', 'I’ll be there at {1}. No rush, okay?', 'A las {1} estoy. Sin apuro, ¿eh?', 'Alle {1} ci sono. Senza fretta, eh?', 'J’y serai à {1}. Sans se presser, hein ?')],
    joao: [X('E ATENÇÃO: João Pinha confirmado na quadra das {1}!', 'AND ATTENTION: João Pinha confirmed on the {1} court!', 'Y ATENCIÓN: ¡João Pinha confirmado en la cancha de las {1}!', 'E ATTENZIONE: João Pinha confermato sul campo delle {1}!', 'ET ATTENTION : João Pinha confirmé sur le court de {1} !'), X('Tênis! Já tô treinando o saque de 200 por hora.', 'Tennis! I’m already practicing my 200 km/h serve.', '¡Tenis! Ya estoy practicando el saque de 200 por hora.', 'Tennis! Sto già allenando il servizio da 200 all’ora.', 'Tennis ! Je m’entraîne déjà au service à 200 à l’heure.')],
    lucia: [X('Eba, tênis! Eu vou de saia de tenista!', 'Yay, tennis! I’m wearing a tennis skirt!', '¡Bien, tenis! ¡Voy con falda de tenista!', 'Evviva, tennis! Metto la gonnellina da tennista!', 'Youpi, du tennis ! Je mets une jupette !'), X('Vou sim, {0}! Mas me ensina a contar os pontos.', 'I’m coming, {0}! But teach me how to keep score.', '¡Claro que voy, {0}! Pero enséñame a contar los puntos.', 'Vengo, {0}! Ma insegnami a contare i punti.', 'Je viens, {0} ! Mais apprends-moi à compter les points.')],
    julia: [X('Tênis às {1}? Prepara as pernas, {0}.', 'Tennis at {1}? Get your legs ready, {0}.', '¿Tenis a las {1}? Prepara las piernas, {0}.', 'Tennis alle {1}? Prepara le gambe, {0}.', 'Tennis à {1} ? Prépare tes jambes, {0}.'), X('Tô dentro. E quem perder paga o açaí.', 'I’m in. And the loser buys the açaí.', 'Me apunto. Y el que pierda paga el açaí.', 'Ci sto. E chi perde paga l’açaí.', 'J’en suis. Et le perdant paie l’açaí.')],
    cadu: [X('E-eu nunca joguei tênis, mas quero aprender. Vou!', 'I-I’ve never played tennis, but I want to learn. I’m in!', 'N-nunca jugué al tenis, pero quiero aprender. ¡Voy!', 'N-non ho mai giocato a tennis, ma voglio imparare. Vengo!', 'J-je n’ai jamais joué au tennis, mais je veux apprendre. J’arrive !'), X('Obrigado por chamar, {0}. Às {1} eu tô lá.', 'Thanks for inviting me, {0}. I’ll be there at {1}.', 'Gracias por invitarme, {0}. A las {1} estoy.', 'Grazie dell’invito, {0}. Alle {1} ci sono.', 'Merci de m’inviter, {0}. J’y serai à {1}.')],
    violeta: [X('Tênis? Eu topo, mas vou de preto e não negocio.', 'Tennis? I’m in, but I’m wearing black and that’s final.', '¿Tenis? Va, pero voy de negro y no negocio.', 'Tennis? Ci sto, ma vengo in nero e non si discute.', 'Du tennis ? D’accord, mais je viens en noir, point final.'), X('Combinado, {0}. Às {1}, na quadra, com drama.', 'Deal, {0}. At {1}, on the court, with drama.', 'Hecho, {0}. A las {1}, en la cancha, con drama.', 'D’accordo, {0}. Alle {1}, in campo, con dramma.', 'Entendu, {0}. À {1}, sur le court, avec du drame.')],
    indigo: [X('Tênis, sim. Finalmente um convite com código de vestimenta.', 'Tennis, yes. At last, an invitation with a dress code.', 'Tenis, sí. Por fin una invitación con código de vestimenta.', 'Tennis, sì. Finalmente un invito con un codice d’abbigliamento.', 'Du tennis, oui. Enfin une invitation avec un code vestimentaire.'), X('Combinado, {0}. Às {1}. Levo água e uma toalha dobrada.', 'Agreed, {0}. At {1}. I’ll bring water and a folded towel.', 'De acuerdo, {0}. A las {1}. Llevo agua y una toalla doblada.', 'D’accordo, {0}. Alle {1}. Porto acqua e un asciugamano piegato.', 'Entendu, {0}. À {1}. J’apporte de l’eau et une serviette pliée.')],
    breno: [X('Tênis? Eu tenho o short. Só o short. Vou!', 'Tennis? I have the shorts. Only the shorts. I’m in!', '¿Tenis? Tengo el short. Solo el short. ¡Voy!', 'Tennis? Ho i pantaloncini. Solo quelli. Vengo!', 'Du tennis ? J’ai le short. Juste le short. J’arrive !'), X('Marcado, {0}! Às {1}. Quem perder paga o açaí.', 'Booked, {0}! At {1}. Loser buys the açaí.', '¡Agendado, {0}! A las {1}. El que pierde paga el açaí.', 'Segnato, {0}! Alle {1}. Chi perde paga l’açaí.', 'C’est noté, {0} ! À {1}. Le perdant paie l’açaï.')],
    toninho: [X('Tênis! Fecho a cadeira e vou, que barba espera.', 'Tennis! I’ll close up the chair and come, beards can wait.', '¡Tenis! Cierro el sillón y voy, que las barbas esperan.', 'Tennis! Chiudo la poltrona e vengo, le barbe possono aspettare.', 'Du tennis ! Je ferme le fauteuil et j’arrive, les barbes attendront.'), X('Às {1}? Já separei a faixa de cabelo.', 'At {1}? I’ve already got my headband ready.', '¿A las {1}? Ya preparé la vincha.', 'Alle {1}? Ho già preparato la fascetta.', 'À {1} ? J’ai déjà sorti mon bandeau.')],
    carla: [X('Tênis? Saio da pizzaria e vou direto!', 'Tennis? I’ll leave the pizzeria and head straight there!', '¿Tenis? ¡Salgo de la pizzería y voy directo!', 'Tennis? Esco dalla pizzeria e vengo dritta!', 'Du tennis ? Je sors de la pizzeria et j’y vais direct !'), X('Fechou, {0}! Levo meu braço de forno.', 'Deal, {0}! I’m bringing my oven-strong arm.', '¡Hecho, {0}! Llevo mi brazo de horno.', 'Fatto, {0}! Porto il mio braccio da forno.', 'Ça marche, {0} ! J’apporte mon bras de four.')],
    rosa: [X('Tênis às {1}? Vou sim. Canhota tem vantagem, sabia?', 'Tennis at {1}? I’m in. Lefties have an edge, you know?', '¿Tenis a las {1}? Voy. Las zurdas tienen ventaja, ¿sabías?', 'Tennis alle {1}? Vengo. Le mancine hanno un vantaggio, sai?', 'Tennis à {1} ? Je viens. Les gauchères ont un avantage, tu sais ?'), X('Saio do plantão e passo aí. Me espera, {0}.', 'I’ll get off my shift and come by. Wait for me, {0}.', 'Salgo de la guardia y paso. Espérame, {0}.', 'Finisco il turno e passo. Aspettami, {0}.', 'Je sors de ma garde et je passe. Attends-moi, {0}.')],
  };
  const ZAP_TRAB = [
    X('Tô trabalhando ainda, mas às {1} eu escapo pra quadra!', 'Still at work, but I’ll sneak off to the court at {1}!', 'Todavía trabajando, ¡pero a las {1} me escapo a la cancha!', 'Sto ancora lavorando, ma alle {1} scappo al campo!', 'Encore au travail, mais à {1} je file au court !'),
    X('Termino aqui e vou direto. Guarda uma raquete pra mim!', 'I’ll finish up here and head straight over. Save me a racket!', 'Termino aquí y voy directo. ¡Guárdame una raqueta!', 'Finisco qui e vengo dritto. Tienimi una racchetta!', 'Je finis ici et j’arrive. Garde-moi une raquette !'),
  ];
  const ZAP_JOG = [
    X('Tênis? Bora! Tô dentro, {0}!', 'Tennis? Let’s go! I’m in, {0}!', '¿Tenis? ¡Vamos! ¡Me apunto, {0}!', 'Tennis? Andiamo! Ci sto, {0}!', 'Du tennis ? Allez ! J’en suis, {0} !'),
    X('Beleza, às {1} eu chego.', 'Sure, I’ll be there at {1}.', 'Bien, a las {1} llego.', 'Va bene, alle {1} arrivo.', 'Ok, j’arrive à {1}.'),
    X('Vou só pra ganhar de você fora do campo, {0}.', 'I’m only coming to beat you off the pitch, {0}.', 'Voy solo para ganarte fuera de la cancha, {0}.', 'Vengo solo per batterti fuori dal campo, {0}.', 'Je viens juste pour te battre hors du terrain, {0}.'),
  ];
  const ZAP_DEPOIS = {
    pv: [X('Que dupla! Bora jogar juntos de novo, {0}.', 'What a team! Let’s play together again, {0}.', '¡Qué dupla! Juguemos juntos otra vez, {0}.', 'Che coppia! Giochiamo ancora insieme, {0}.', 'Quel duo ! On rejoue ensemble, {0}.'),
      X('Ganhamos! Eu disse que a gente se entendia na quadra.', 'We won! I told you we click on the court.', '¡Ganamos! Te dije que nos entendíamos en la cancha.', 'Abbiamo vinto! Te l’avevo detto che ci capiamo in campo.', 'On a gagné ! Je t’avais dit qu’on s’entendait sur le court.')],
    pd: [X('Perdemos juntos, mas foi divertido demais.', 'We lost together, but it was so much fun.', 'Perdimos juntos, pero fue muy divertido.', 'Abbiamo perso insieme, ma è stato divertentissimo.', 'On a perdu ensemble, mais c’était trop drôle.'),
      X('Semana que vem a gente pega eles, {0}.', 'Next week we’ll get them, {0}.', 'La semana que viene les ganamos, {0}.', 'La settimana prossima li battiamo, {0}.', 'La semaine prochaine, on les aura, {0}.')],
    v: [X('Parabéns, {0}! Jogou demais no tênis.', 'Congrats, {0}! You played great at tennis.', '¡Felicidades, {0}! Jugaste muy bien al tenis.', 'Complimenti, {0}! Hai giocato benissimo a tennis.', 'Bravo, {0} ! Tu as super bien joué au tennis.'),
      X('Revanche na semana que vem, ouviu?', 'Rematch next week, okay?', 'Revancha la semana que viene, ¿oíste?', 'Rivincita la settimana prossima, capito?', 'Revanche la semaine prochaine, compris ?'),
      X('Meu braço tá doendo até agora.', 'My arm still hurts.', 'Todavía me duele el brazo.', 'Mi fa ancora male il braccio.', 'J’ai encore mal au bras.')],
    d: [X('Boa partida, galera! Quem ganhou paga o açaí.', 'Good match, everyone! The winner buys the açaí.', '¡Buen partido, gente! El que ganó paga el açaí.', 'Bella partita, gente! Chi ha vinto paga l’açaí.', 'Beau match, tout le monde ! Le gagnant paie l’açaí.'),
      X('Na próxima você ganha, {0}. Talvez.', 'You’ll win next time, {0}. Maybe.', 'La próxima ganas tú, {0}. Tal vez.', 'La prossima vinci tu, {0}. Forse.', 'La prochaine fois, tu gagnes, {0}. Peut-être.'),
      X('Que dia bom! Bora repetir.', 'What a great day! Let’s do it again.', '¡Qué buen día! Hay que repetir.', 'Che bella giornata! Rifacciamolo.', 'Super journée ! On remet ça.')],
  };

  // ------------------------------------------------------------------ as habilidades do tênis (1 a 10) a partir das 15 do futebol
  function habTenis(h, extra) {
    const g = (k) => (h && typeof h[k] === 'number' ? h[k] : 5);
    const b = { gol: 0.4 * g('passe') + 0.3 * g('finalizacao') + 0.3 * g('efeito'), saq: 0.4 * g('finalizacao') + 0.35 * g('forca') + 0.25 * g('efeito'),
      vol: 0.4 * g('dominio') + 0.3 * g('goleiro') + 0.3 * g('cabeceio'), vel: g('velocidade'), res: 0.7 * g('resistencia') + 0.3 * g('recuperacao'),
      men: (g('passe') + g('dominio') + g('defesa') + g('drible')) / 4, mao: 1, estilo: '' };
    if (extra) for (const k in extra) { if (k === 'estilo' || k === 'mao') b[k] = extra[k]; else b[k] = (b[k] || 0) + extra[k]; }
    for (const k of ['gol', 'saq', 'vol', 'vel', 'res', 'men']) b[k] = clamp(b[k], 1, 10);
    if (!b.estilo) b.estilo = b.vol > b.gol + 0.8 ? 'rede' : b.saq > b.gol + 0.8 ? 'sacador' : 'fundo';
    return b;
  }

  // ================================================================== O MÓDULO (o lazerMetro.js chama criar({ C, api, LZ }))
  function criar(o) {
    const C = o.C, api = o.api, LZ = o.LZ, S = api.S, dd = C.dd, T = C.T;
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const nomeJog = () => (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || T(TX.voce);
    const fmtG = (s, f, ...a) => { let x = String(s); if (x.indexOf('|') >= 0) { const q = x.split('|'); x = f ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { x = x.split('{' + i + '}').join(String(v)); }); return x; };
    const fmt = (s, ...a) => fmtG(s, fem(), ...a);
    const tt = (k, ...a) => fmt(T(k), ...a);
    const som = (f, ...a) => { try { if (typeof Som !== 'undefined' && Som[f]) Som[f](...a); } catch (e) { /* sem som */ } };
    const esperarMs = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const temJogoHoje = () => { const I = C.info(), J = I && I.jogo; return !!(J && J.dia === dd().dia); };
    const semDe = (s) => Math.abs(C.semDe(s) | 0);
    const tenD = () => { const z = LZ.lz(); return (z.ten = z.ten || { jogos: 0, v: 0, d: 0, aces: 0, raliMax: 0, xp: 0, ult: null, amigos: {} }); };
    const chovendo = () => { try { return api.horarioClimaPartida().clima === 'chuva'; } catch (e) { return false; } };
    const H_FECHA = 22.5, ULT = 21.0;                                    // o complexo fecha às 22h30; a última partida começa até as 21h
    const X0 = 1800;                                                     // a quadra fica longe do mapa, da marina e do ginásio (mapa.grupoPai)
    function rndDe(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }

    // ---------------------------------------------------------------- 1. ANTES DA VIAGEM: simples ou duplas, com quem, o piso e o tamanho
    function habAmigo(id) { let h = null; try { h = LZ.jogadorAmigo(id).hab; } catch (e) { h = null; } return habTenis(h, TEN_AMIGO[id]); }
    const nivelDe = (b) => Math.round((b.gol * 2 + b.saq + b.vol + b.vel + b.men) / 6 * 10) / 10;
    function habSorteada(r, nv) { const h = {}; for (const k of ['passe', 'finalizacao', 'efeito', 'forca', 'dominio', 'goleiro', 'cabeceio', 'velocidade', 'resistencia', 'recuperacao', 'defesa', 'drible']) h[k] = clamp(nv + (r() - 0.5) * 2.6, 1.5, 9.5); return h; }
    const NOMES_M = ['Rafael', 'Bruno', 'Diego', 'Marcos', 'Felipe', 'Gustavo', 'Renato', 'Igor', 'Caio', 'Vitor', 'Paulo', 'Hugo', 'Sérgio', 'André'];
    const NOMES_F = ['Camila', 'Bianca', 'Larissa', 'Patrícia', 'Fernanda', 'Tatiana', 'Renata', 'Aline', 'Bruna', 'Débora', 'Marina', 'Sofia'];
    // nvM: o nível médio de quem vem (8.21.0: perto do nível do jogador, mais ou menos o que a dificuldade pede)
    function genteDaCasa(n, usados, r, nvM) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const f = r() < 0.4, GT = C.M && C.M.pais && C.M.pais.atual() && C.M.pais.atual().fora ? C.M.pais.gente() : null, Ls = GT ? (f ? GT.f : GT.m) : f ? NOMES_F : NOMES_M; let nome = Ls[Math.floor(r() * Ls.length)];
        for (let k = 0; k < 10 && usados.has(nome); k++) nome = Ls[Math.floor(r() * Ls.length)]; if (usados.has(nome)) nome += ' ' + (2 + i); usados.add(nome);
        const nv = clamp((nvM || 5.4) + (r() - 0.5) * 1.3, 1.6, 9.8), b = habTenis(habSorteada(r, nv), r() < 0.11 ? { mao: -1 } : null);
        out.push({ tipo: 'casa', nome, f, sem: Math.floor(r() * 9e6) + 11, b, est: Math.floor(r() * 3) });
      }
      return out;
    }
    async function escolher() {
      const d = dd();
      if (temJogoHoje()) { await C.avisoCard(T(TX.jogoHoje), T(TX.nome)); return null; }
      if (d.hora > ULT || d.hora >= H_FECHA || d.hora < 6) { await C.avisoCard(T(TX.fechado), T(TX.nome)); return null; }
      const Z = tenD(), chove = chovendo(), hj = LZ.hJogoFormado(), daFormar = hj <= ULT;
      // (8.21.0) tudo numa tela só (o painel do quadras.js): o modo, o lugar, a dificuldade e o tamanho; antes eram cinco cartões seguidos
      const loc0 = LOCAIS[Z.loc] && !(chove && !LOCAIS[Z.loc].coberta) ? Z.loc : chove ? 'arena' : 'complexo';
      const r0 = await Quadras.painel({ raiz: C.raiz(), tit: T(TX.nome), preco: PRECO + ' fakes', txSair: T(TX.sairT), som: () => { try { api.som(); } catch (e) { /* sem som */ } },
        linhas: [{ k: 'modo', t: Quadras.TX.modo, val: Z.modo === 'duplas' ? 'duplas' : 'simples', ops: [{ id: 'simples', t: TX.simples, ico: 'pessoa' }, { id: 'duplas', t: TX.duplas, ico: 'grupo' }] },
          { k: 'loc', t: Quadras.TX.lugar, val: loc0, ops: Object.keys(LOCAIS).map((id) => ({ id, t: TX[id], sub: chove && !LOCAIS[id].coberta ? Quadras.TX.fechaChuva : TX[id + 'S'], off: chove && !LOCAIS[id].coberta, mini: (g, w, h) => miniLugar(id, g, w, h) })) },
          { k: 'dif', t: Quadras.TX.dificuldade, val: Quadras.difSugerida(Z), ops: Quadras.opsDif(Z) },
          { k: 'fmt', t: Quadras.TX.tamanho, val: FORMATOS[Z.fmt] ? Z.fmt : 'rapida', ops: ['rapida', 'normal', 'longa'].map((id) => ({ id, t: TX[id], sub: TX[id + 'S'] })) }],
        botoes: [{ id: 'zap', t: TX.amigos, sub: () => (daFormar ? tt(TX.amigosS, C.hh(hj)) : ''), off: () => (daFormar ? '' : tt(TX.amigosS, C.hh(hj))) }, { id: 'ja', t: TX.jogarAgora, sub: () => T(TX.jogarAgoraS), pri: true }] });
      if (!r0) return null;
      const V0 = r0.v, duplas = V0.modo === 'duplas', r = r0.b === 'zap' ? 1 : 0; Z.modo = V0.modo; Z.loc = V0.loc; Z.fmt = V0.fmt; if (Z.dif !== V0.dif) Z.seq = 0; Z.dif = V0.dif;
      let esc = [], parc = -1, contra1 = false;
      if (r === 1) {
        esc = await LZ.selecionar('tenis', hj, { max: duplas ? 3 : 1, tit: T(duplas ? TX.selTit3 : TX.selTit1), resto: T(TX.selResto),
          nivel: (a) => nivelDe(habAmigo(a.id)), nivelC: (c) => nivelDe(habTenis(c.hab)), nota: (a) => T(NOTA_TEN[a.id] || ESTILO_TX[habAmigo(a.id).estilo]) });
        if (!esc || !esc.length) return null;
        if (duplas && esc.length >= 2) {
          const rp = await C.card({ tit: T(TX.parceiroQ), ops: esc.map((c, i) => ({ t: c.nome, sub: c.tipo === 'amigo' ? T(NOTA_TEN[c.id] || '') : T(ESTILO_TX[habTenis(c.c && c.c.hab).estilo]), pri: i === 0 })).concat([{ t: T(TX.cancelar) }]) });
          if (!(rp >= 0 && rp < esc.length)) return null; parc = rp;
        } else if (duplas) {
          const rp = await C.card({ tit: esc[0].nome, ops: [{ t: T(TX.comVoce), pri: true }, { t: T(TX.contraVoce) }, { t: T(TX.cancelar) }] });
          if (rp === 0) parc = 0; else if (rp === 1) contra1 = true; else return null;
        }
      }
      if (!C.pagar(PRECO)) { await C.semGrana(); return null; }
      C.gravar();
      if (esc.length) {
        S().modo = 'cena';
        await LZ.zapConvite('tenis', hj, esc, { minha: tt(pk(TX.convite), C.hh(hj)), fala: (c, h, i) => falaZap(c, h, i) });
        await C.card({ tit: tt(TX.marcado, C.hh(hj)), ops: [{ t: tt(TX.irEsperar, C.hh(hj)), pri: true }] });
      }
      return { tipo: 'tenis', duplas, esc, parc, contra1, loc: V0.loc, dif: V0.dif, fmt: V0.fmt, hj: esc.length ? hj : 0 };
    }
    function falaZap(c, hj, i) {
      const nome = nomeJog(), hora = C.hh(hj);
      if (c.tipo === 'amigo') { const tb = LZ.trabalhando(c.id, hj), Lz = tb ? ZAP_TRAB : ZAP[c.id] || ZAP_JOG; return fmt(T(Lz[(semDe(c.id + dd().dia) + i) % Lz.length]), nome, hora); }
      return fmt(T(ZAP_JOG[(semDe(c.nome + dd().dia) + i) % ZAP_JOG.length]), nome, hora);
    }
    // o plano vira os jogadores da partida: j = { nome, f, ap, b (habilidades do tênis), eu, amigo, est, tipo }
    function jogadorDe(c, r) {
      if (c.tipo === 'amigo') { const N = LZ.NIVEL_AMIGO[c.id] || {}; let ap = null; try { ap = LZ.apAmigo(c.id); } catch (e) { ap = null; } return { nome: c.nome, f: !!N.f, ap, b: habAmigo(c.id), amigo: c.id, est: semDe(c.id) % 3, tipo: 'amigo' }; }
      if (c.tipo === 'jog') { let ap = null; const sem = (c.c && c.c.sem) || semDe(c.nome); try { const g = c.c && c.c.f ? 'F' : 'M'; ap = c.c && c.c.sem ? aparenciaDoJogador(sem, g) : api.gerarAparencia(sem, g); } catch (e) { ap = null; } return { nome: c.nome, f: !!(c.c && c.c.f), ap, b: habTenis(c.c && c.c.hab), est: (c.c && c.c.est != null ? c.c.est : semDe(c.nome)) % 3, tipo: 'jog' }; }
      return { nome: c.nome, f: c.f, ap: null, sem: c.sem, b: c.b, est: c.est, tipo: 'casa' };
    }
    function jogadorEu() {
      const Z = tenD(), xp = Z.xp | 0; let ap = {}; try { ap = api.aparenciaNaPartida() || {}; } catch (e) { ap = {}; }
      let h = null; try { h = api.atributosJogador(); } catch (e) { h = null; }
      return { nome: nomeJog(), f: fem(), ap, b: habTenis(h, { gol: Math.min(1.4, xp * 0.07), saq: Math.min(1.2, xp * 0.06) }), eu: true, est: 0, tipo: 'eu' };
    }
    function montarTimes(pl) {
      const rnd = rndDe((Date.now() ^ (dd().dia * 7919)) >>> 0), usados = new Set([nomeJog()].concat(pl.esc.map((c) => c.nome)));
      const conv = pl.esc.map((c) => jogadorDe(c, rnd)), nos = [jogadorEu()], eles = [], D = Quadras.dif(pl.dif, 'ten'), nvEu = nivelDe(nos[0].b);
      if (!pl.duplas) { eles.push(conv[0] || jogadorDe(genteDaCasa(1, usados, rnd, nvEu + D.nv)[0], rnd)); }
      else {
        if (pl.parc >= 0) nos.push(conv[pl.parc]);
        conv.forEach((j, i) => { if (i !== pl.parc) eles.push(j); });
        const falta = (n, nv) => genteDaCasa(n, usados, rnd, nv).map((c) => jogadorDe(c, rnd));
        if (nos.length < 2) nos.push(falta(1, nvEu)[0]);
        if (eles.length < 2) eles.push(...falta(2 - eles.length, nvEu + D.nv));
      }
      for (const j of eles) if (j.tipo !== 'casa') { const b = j.b = Object.assign({}, j.b); for (const k of ['gol', 'saq', 'vol', 'vel', 'men']) b[k] = clamp(b[k] + D.nv * 0.6, 1, 10); }   // (o amigo continua com o jeito dele; a dificuldade só o deixa num dia melhor ou pior)
      return [nos, eles];
    }

    // ---------------------------------------------------------------- 2. DEPOIS DA VIAGEM: a partida e a volta ao mapa
    async function rodar(pl) {
      const s = S(); let res = null;
      if (pl.hj) { await api.preto(true, 300); C.passar(Math.max(0, pl.hj - dd().hora)); await esperarMs(300); }
      try {
        const [nos, eles] = montarTimes(pl);
        await api.preto(true, 400); if (LZ.textoNoPreto) LZ.textoNoPreto(T(TX.carregando));
        try { await C.fechar(); } catch (e) { /* ok */ }
        s.manterPreto = true; try { await C.abrirMapa(); } finally { s.manterPreto = false; } try { C.desmontarHud(); } catch (e) { /* ok */ }
        if (C.M) C.M.ocupado = true;
        res = await partida({ duplas: pl.duplas, loc: LOCAIS[pl.loc] ? pl.loc : pl.piso === 'saibro' ? 'clube' : 'complexo', dif: pl.dif || 'normal', fmt: pl.fmt, times: [nos, eles], auto: !!pl.auto, tut: !tenD().tut && !pl.auto && !pl.semTut, aoTutorial: () => { tenD().tut = 1; try { C.gravar(); } catch (e) { /* ok */ } }, aoPronto: () => { if (LZ.textoNoPreto) LZ.textoNoPreto(''); } });
      } catch (e) { console.warn('[Tênis] partida:', e); try { limpar(); } catch (e2) { /* ok */ } if (LZ.textoNoPreto) LZ.textoNoPreto(''); }
      const treino = !!(res && res.semValer), contas = res && !treino ? anotar(res, pl) : null; if (treino) C.passar(0.25);   // (saiu no meio do tutorial: não conta como partida)
      try { if (api.calarBalao) api.calarBalao(); } catch (e) { /* ok */ }
      await LZ.voltarMapa();
      if (treino) { try { await api.preto(false, 300); } catch (e) { /* ok */ } } else if (res) { try { await resultado(res, pl, contas); } catch (e) { console.warn('[Tênis] resultado:', e); } }
      else { try { await api.preto(false, 300); } catch (e) { /* ok */ } await C.avisoCard(T(TX.semTenis), T(TX.nome)); }
    }
    // as contas da partida: o relógio (a duração de verdade), a estatística, a prática, os corações e os espectros
    function anotar(res, pl) {
      const Z = tenD(), d = dd(), jogou = !res.abandonou;
      C.passar(res.min / 60); d.precisaBanho = true;
      Z.jogos = (Z.jogos | 0) + 1; if (res.venceu) Z.v = (Z.v | 0) + 1; else Z.d = (Z.d | 0) + 1;
      const eu = res.eu || { aces: 0 }; Z.aces = (Z.aces | 0) + (eu.aces | 0);
      const recRali = jogou && res.raliMax > (Z.raliMax | 0) && (Z.jogos > 1); Z.raliMax = Math.max(Z.raliMax | 0, res.raliMax | 0);
      let pratica = false; if (jogou) { const x0 = Z.xp || 0; Z.xp = Math.round((x0 + Quadras.dif(pl.dif).xp) * 10) / 10; pratica = [3, 6, 10, 15, 20].some((n) => x0 < n && Z.xp >= n); }
      const lenda = Quadras.anotarDif(Z, pl.dif || 'normal', res.venceu, jogou);
      Z.ult = { dia: d.dia, sets: res.sets, v: res.venceu, duplas: pl.duplas };
      const ganhos = [];
      if (jogou) for (const c of pl.esc) if (c.tipo === 'amigo' && Z.amigos[c.id] !== d.dia) { Z.amigos[c.id] = d.dia; try { api.Amizade.somar(c.id, 3, false); ganhos.push(c.nome); } catch (e) { /* nada */ } }
      if (jogou) try { Espectros.mover('ativo', 2, 'tênis no complexo'); Espectros.mover('tranquilo', 1, 'tênis com os amigos'); if (res.venceu) Espectros.mover('confiante', 1, 'venceu no tênis'); } catch (e) { /* sem espectros */ }
      C.gravar();
      return { ganhos, pratica, recRali, lenda };
    }
    async function resultado(res, pl, contas) {
      S().modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      const placar = res.sets.map((s, i) => s[0] + '-' + s[1] + (res.tbs && res.tbs[i] && i !== res.stbI ? ' (' + Math.min(res.tbs[i][0], res.tbs[i][1]) + ')' : '')).join('  ');   // o tie-break entre parênteses (os pontos de quem perdeu), como na TV
      if (pl.esc.length && !res.abandonou) {
        const quem = pl.esc.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(3, pl.esc.length)), usadas = new Set(), parc = pl.parc >= 0 ? pl.esc[pl.parc] : null;
        const falas = quem.map((c) => { const Lz = c === parc ? (res.venceu ? ZAP_DEPOIS.pv : ZAP_DEPOIS.pd) : res.venceu ? ZAP_DEPOIS.v : ZAP_DEPOIS.d; let k = pk(Lz); for (let n = 0; n < 6 && usadas.has(k); n++) k = pk(Lz); usadas.add(k); return { nome: c.nome, txt: fmt(T(k), nomeJog()) }; });
        const Z = LZ.zapAbrir(tt(TX.grupo, C.hh(pl.hj || dd().hora)), LZ.membrosTxt(pl.esc.map((c) => c.nome)));
        try { LZ.zSys(Z, tt(TX.placarL, placar)); await LZ.zapRodar(Z, '', falas); } finally { LZ.zapFechar(); }
      }
      const eu = res.eu || { aces: 0, win: 0, df: 0, err: 0 }, linhas = [];
      linhas.push(res.abandonou ? fmt(T(TX.abandono)) : res.venceu ? (pl.duplas ? T(TX.venceuD) : fmt(T(TX.venceu))) : tt(TX.perdeu, res.nomeVenc));
      linhas.push(tt(TX.placarL, placar));
      linhas.push(tt(TX.seus, eu.aces | 0, eu.win | 0, eu.df | 0, eu.err | 0));
      if (res.raliMax >= 4) linhas.push(tt(TX.raliL, res.raliMax) + (contas && contas.recRali ? ' ' + T(TX.recRali) : ''));
      linhas.push(tt(TX.durL, durTxt(res.min)));
      if (contas && contas.lenda) linhas.push(T(Quadras.TX.lendaAbriu));
      if (contas && contas.pratica) linhas.push(T(TX.pratica));
      if (contas && contas.ganhos.length) { const g = contas.ganhos; linhas.push(tt(TX.amizade, 3, g.length === 1 ? g[0] : g.slice(0, -1).join(', ') + T(TX.e) + g[g.length - 1])); }
      await C.avisoCard(linhas.join('\n'), T(TX.nome) + ' · ' + T(pl.duplas ? TX.duplas : TX.simples));
    }

    // ================================================================ 3. A QUADRA (montada sobre o mapa, longe dele: X0)
    const V = new THREE.Vector3(), V2 = new THREE.Vector3();               // vetores reaproveitados
    const P = { set: null, A: null, bola: null, sombra: null, rastro: null, marcas: [], aneis: {}, hud: null, kd: null, ku: null, tor: null, fundos: [], raqGeo: null, raqMat: [] };
    let G = null;                                                          // o estado da partida (null fora dela)
    const AX = W_D + MG_X, AZ = L_BASE + MG_Z;                             // a área pintada (meia largura e meio comprimento)
    // (8.21.0, pedido do Herick: "não tem mapas diferentes") OS QUATRO LUGARES: o piso muda o jogo (PISOS) e cada um tem o cenário, a luz e a torcida dele
    const LOCAIS = {
      complexo: { piso: 'duro', fora: '#2f6f4c', dentro: '#2a5f9e', linha: 0xf4f4f0, ceu: ['#3f86c8', '#8cc4e8', '#dcecf2'], tor: ['#f4f4f0', '#f2c230', '#2a64b8', '#7fb4e8'] },
      clube: { piso: 'saibro', fora: '#a34a28', dentro: '#b8582f', linha: 0xf2eadc, ceu: ['#4a90cc', '#a9d2e6', '#f6e8c8'], tor: ['#f6efe0', '#d9b070', '#7a3b2a', '#e08a5a'] },
      grama: { piso: 'grama', fora: '#3f7d3a', dentro: '#5b9a45', linha: 0xf8f8f2, ceu: ['#6aa2cc', '#b4d2e2', '#e8eeee'], tor: ['#f8f8f4', '#e6ddc0', '#5a3a86', '#a98cc8'] },
      arena: { piso: 'arena', coberta: true, fora: '#14304f', dentro: '#157a86', linha: 0xffffff, ceu: ['#04060c', '#070b14', '#0b1220'], tor: ['#f4f4f0', '#f2c230', '#d8433a', '#f08a5a'] },
    };
    const CEU_NOITE = ['#050914', '#0c1528', '#26324c'];
    // a figurinha do lugar no painel (64 x 32): o céu, o fundo e a quadra em perspectiva
    function miniLugar(id, g, w, h) {
      const L = LOCAIS[id], R = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x, y, a, b); }; R(L.ceu[1], 0, 0, w, h);
      if (id === 'complexo') { for (let i = 0; i < 6; i++) R(i % 2 ? '#8c98a8' : '#a8b2be', i * 11, 2 + (i * 5) % 6, 9, 14); R('#2f6a3a', 0, 11, w, 3); }
      else if (id === 'clube') { R('#f0e2c4', 18, 3, 28, 10); R('#a8452a', 16, 1, 32, 3); for (let i = 0; i < 5; i++) R('#5a7a94', 20 + i * 5, 6, 3, 4); R('#3f7a3a', 0, 9, 14, 5); R('#3f7a3a', 50, 9, 14, 5); }
      else if (id === 'grama') { R('#1f4a32', 0, 6, w, 8); for (let i = 0; i < 16; i++) R(i % 2 ? '#a98cc8' : '#f4f4f0', i * 4 + 1, 9, 2, 2); R('#5a3a86', 24, 1, 16, 5); }
      else { for (let y = 0; y < 13; y += 3) for (let x = 0; x < w; x += 3) R(['#2a3a5a', '#d8433a', '#f4f4f0', '#3a4a6a'][(x * 7 + y * 3) % 4], x, y, 2, 2); R('#f2c230', 0, 13, w, 1); }
      R(L.fora, 0, 14, w, h - 14);
      for (let y = 16; y < 31; y++) { const k = (y - 16) / 15, m = 12 + k * 13; R(L.dentro, w / 2 - m, y, m * 2, 1); R('#fff', w / 2 - m, y, 1, 1); R('#fff', w / 2 + m - 1, y, 1, 1); if (y === 16 || y === 30) R('#fff', w / 2 - m, y, m * 2, 1); }
      R('#10151f', 12, 21, 40, 2); R('#fff', 12, 20, 40, 1);
    }
    // o piso numa textura só: a área de fora, a de dentro e o grão (as linhas são outra malha, com a medida exata: Quadras.cenario.linhas)
    function texPiso(L, ppm) {
      const W = Math.round(AX * 2 * ppm), H = Math.round(AZ * 2 * ppm), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      const u = (x) => (x + AX) * ppm, v = (z) => (z + AZ) * ppm, rs = rndDe(8219);
      g.fillStyle = L.fora; g.fillRect(0, 0, W, H);
      if (L.piso !== 'grama') { g.fillStyle = L.dentro; g.fillRect(u(-W_D), v(-L_BASE), W_D * 2 * ppm, L_BASE * 2 * ppm); }
      if (L.piso === 'duro' || L.piso === 'arena') { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(u(-W_S), v(-L_SAQ), W_S * 2 * ppm, L_SAQ * 2 * ppm); }
      if (L.piso === 'saibro') {                                           // as varridas (curvas compridas), a borda mais escura e o pisado no fundo
        for (let k = 0; k < 70; k++) { g.strokeStyle = k % 2 ? 'rgba(90,34,14,0.07)' : 'rgba(255,214,170,0.07)'; g.lineWidth = 2 + rs() * 5; const y = rs() * H; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(W / 2, y + (rs() - 0.5) * 60, W, y + (rs() - 0.5) * 30); g.stroke(); }
        for (const z of [-L_BASE - 0.5, L_BASE + 0.5]) for (let k = 0; k < 220; k++) { g.fillStyle = 'rgba(80,30,12,0.10)'; g.fillRect(u((rs() + rs() + rs() - 1.5) * 4.4), v(z + (rs() - 0.5) * 1.8), 2 + rs() * 7, 1 + rs() * 2); }
      } else if (L.piso === 'grama') {                                     // o corte em faixas (clara e escura), e a grama gasta na linha de base e no saque
        const n = 14; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#5b9a45' : '#4f8c3d'; g.fillRect(u(-W_D - 1.8), v(-L_BASE - 2.6) + i * (L_BASE * 2 + 5.2) * ppm / n, (W_D * 2 + 3.6) * ppm, (L_BASE * 2 + 5.2) * ppm / n + 1); }
        for (const z of [-L_BASE - 0.25, L_BASE + 0.25]) for (let k = 0; k < 500; k++) { const a = (rs() + rs() + rs() - 1.5) * 3.6; g.fillStyle = k % 3 ? 'rgba(178,156,96,0.20)' : 'rgba(140,118,70,0.18)'; g.fillRect(u(a), v(z + (rs() + rs() - 1) * 0.8), 2 + rs() * 6, 1 + rs() * 2); }
      } else for (const z of [-L_BASE - 0.4, L_BASE + 0.4]) for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(12,18,30,0.06)'; g.fillRect(u((rs() + rs() + rs() - 1.5) * 4), v(z + (rs() - 0.5) * 1.6), 4 + rs() * 12, 1); }   // as marcas de tênis
      for (let i = 0; i < 1400; i++) { g.fillStyle = rs() < 0.5 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.04)'; g.fillRect(rs() * W, rs() * H, 2, 1); }
      g.fillStyle = 'rgba(255,255,255,0.20)'; g.font = '700 ' + Math.round(0.95 * ppm) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (L.piso !== 'saibro') { g.save(); g.translate(u(0), v(L_BASE + 3.4)); g.fillText('A&E', 0, 0); g.restore(); g.save(); g.translate(u(0), v(-L_BASE - 3.4)); g.rotate(Math.PI); g.fillText('A&E', 0, 0); g.restore(); }
      const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t;
    }
    // as linhas com a beirada de FORA na medida da regra (é a mesma medida que decide se a bola foi dentro)
    function linhasDaQuadra() {
      const a = LARG.lado, b = LARG.base, m = LARG.saque / 2, L = [];
      for (const q of [-1, 1]) { L.push([-W_D, q > 0 ? L_BASE - b : -L_BASE, W_D, q > 0 ? L_BASE : -L_BASE + b]); for (const W of [W_D, W_S]) L.push([q > 0 ? W - a : -W, -L_BASE, q > 0 ? W : -W + a, L_BASE]);
        L.push([-W_S, q > 0 ? L_SAQ - a : -L_SAQ, W_S, q > 0 ? L_SAQ : -L_SAQ + a]); L.push([-m, q > 0 ? L_BASE - 0.32 : -L_BASE, m, q > 0 ? L_BASE : -L_BASE + 0.32]); }
      L.push([-m, -L_SAQ, m, L_SAQ]); return L;
    }
    // a rede: a malha (textura com os furinhos, transparente) caindo do poste até o meio
    function criarRede(set) {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32; const g = cv.getContext('2d');
      g.clearRect(0, 0, 128, 32); g.strokeStyle = 'rgba(16,20,26,0.95)'; g.lineWidth = 1;
      for (let x = 0.5; x < 128; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 32); g.stroke(); }
      for (let y = 0.5; y < 32; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
      const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(10, 1.2); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 2;
      const N = 24, pos = new Float32Array((N + 1) * 2 * 3), uv = new Float32Array((N + 1) * 2 * 2), idx = [];
      for (let i = 0; i <= N; i++) { const x = -X_POSTE + 2 * X_POSTE * i / N, h = alturaRede(x) - 0.03; pos.set([x, h, 0, x, 0.04, 0], i * 6); uv.set([i / N, 1, i / N, 0], i * 4); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide, depthWrite: false })); set.add(m); P.rede = m;
    }
    // o alambrado (a tela de arame: textura transparente numa faixa; os 4 lados)
    function telaArame() {
      const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; const g = cv.getContext('2d'); g.strokeStyle = 'rgba(150,160,165,0.85)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, 16); g.lineTo(16, 0); g.lineTo(32, 16); g.lineTo(16, 32); g.closePath(); g.stroke();
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
    }
    // ---------------------------------------------------------------- A TORCIDA (8.21.0): as figuras do estádio (crowd.avulsa, pelo Quadras.plateia): frente, lado e costas,
    //   todo mundo olhando para a quadra. Uma chamada de desenho; o movimento é da placa de vídeo. time = quem fez o ponto (-1 = os dois); uuh = o quase
    function torcidaPonto(time, forte, uuh) {
      const Tt = P.tor; if (!Tt || (G && G.tut)) return;
      if (uuh) { som('uuh', 0.5); Tt.vibrar(-1, 0.12, 0.5); return; }
      som('palmas', forte ? 0.6 : 0.32, forte ? 2.2 : 1.4); Tt.vibrar(time, forte ? 0.8 : 0.3, forte ? 2.4 : 1.2, forte);
      if (forte && time >= 0) Tt.vibrar(1 - time, 0.2, 1.2);
      if (G) G.torcidaEmPe = G.t + (forte ? 2.6 : 1.3);
    }
    const arquib = (g, gente, o, rs) => Quadras.cenario.arquib(g, gente, o, rs);
    // OS CENÁRIOS. Cada um devolve a gente (para a plateia) e monta tudo na geometria g (uma malha só)
    const CEN = {
      complexo(g, set, gente, rs, noite) {
        const K = Quadras.cenario, cor = '#1f4a32', aco = '#2a3a30', XF = AX + 0.15, ZF = AZ + 0.15, HF = 3.2;
        g.box(150, 0.04, 150, noite ? '#2c3c30' : '#5a8648', 0, -0.12, 0); g.box(AX * 2 + 12, 0.04, AZ * 2 + 9, '#7c7f80', 0, -0.07, 0);
        for (let z = -ZF; z <= ZF + 0.01; z += 3.6) for (const sx of [-1, 1]) g.box(0.09, 1.25, 0.09, aco, sx * XF, 0, z);
        for (let x = -XF; x <= XF + 0.01; x += 3.05) for (const sz of [-1, 1]) g.box(0.09, HF, 0.09, aco, x, 0, sz * ZF);
        for (const sx of [-1, 1]) g.box(0.12, 0.95, ZF * 2, cor, sx * XF, 0, 0); for (const sz of [-1, 1]) { g.box(XF * 2, 1.7, 0.12, cor, 0, 0, sz * ZF); g.box(XF * 2, 0.07, 0.1, aco, 0, HF - 0.07, sz * ZF); }
        P.fundos = []; for (const sz of [-1, 1]) { const t = telaArame(), alt = HF - 1.7; t.repeat.set(XF * 2 / 0.35, alt / 0.35); const m = new THREE.Mesh(new THREE.PlaneGeometry(XF * 2, alt), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, depthWrite: false })); m.position.set(0, 1.7 + alt / 2, sz * ZF); set.add(m); P.fundos.push(m); }
        for (const sz of [-1, 1]) { K.placa(set, T(TX.faixa1), 9, 0.8, '#6a3fa0', '#f2c230', 0, 0.85, sz * (ZF - 0.08), sz > 0 ? Math.PI : 0); for (const [x, t, f, c] of [[-6.6, 'ZAP ZAP', '#0f6b3c', '#ffffff'], [6.6, 'A&E TV', '#c8352b', '#ffffff']]) K.placa(set, t, 3, 0.7, f, c, x, 0.85, sz * (ZF - 0.08), sz > 0 ? Math.PI : 0); }
        for (const sx of [-1, 1]) { K.placa(set, T(sx > 0 ? TX.faixa2 : TX.faixa3), 6, 0.5, '#1c2a3a', '#f4f4f0', sx * (XF - 0.08), 0.5, 0, sx > 0 ? -Math.PI / 2 : Math.PI / 2); arquib(g, gente, { eixo: 'x', lado: sx, ini: AX + 1.6, n: 5, meio: 14.2, cor: '#6d7580', banco: '#f2c230', banco2: '#2a64b8', cheio: 0.68 }, rs); }
        for (const sz of [-1, 1]) arquib(g, gente, { eixo: 'z', lado: sz, ini: AZ + 1.4, n: 3, meio: 8.6, cor: '#6d7580', banco: '#2a64b8', cheio: 0.62 }, rs);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = sx * (AX + 7.4), z = sz * (AZ + 1); g.box(0.28, 11, 0.28, '#6a7078', x, 0, z); for (let k = 0; k < 3; k++) g.box(1.9, 0.42, 0.4, noite ? '#fff6d0' : '#c8ccd0', x - sx * 0.3, 10 + k * 0.5, z, noite ? '#fffbe8' : '#d8dce0'); }
        for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; K.arvore(g, Math.cos(a) * (21 + rs() * 5), Math.sin(a) * (28 + rs() * 4), rs); }
        for (let i = 0; i < 9; i++) for (const sz of [-1, 1]) { const w = 7 + rs() * 5; K.predio(g, -42 + i * 10.5, sz * (44 + rs() * 7), w, 9 + rs() * 20, 7, ['#8c96a4', '#b09a86', '#6f7f92', '#a8a49a', '#94705c'][i % 5], noite, rs, 0, -sz); }
        for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) K.predio(g, sx * (42 + rs() * 6), -26 + i * 10.5, 7, 9 + rs() * 16, 7 + rs() * 3, ['#9a8a7c', '#7d8a98', '#a89c8c'][i % 3], noite, rs, -sx, 0);
      },
      clube(g, set, gente, rs, noite) {
        const K = Quadras.cenario, XF = AX + 0.2, ZF = AZ + 0.2, sebe = '#2f6a36', sebe2 = '#3a7a40', mad = '#8a5a34', crem = '#f0e2c4';
        g.box(150, 0.04, 150, noite ? '#2c3c2c' : '#6a9350', 0, -0.12, 0); g.box(AX * 2 + 14, 0.04, AZ * 2 + 10, '#c9b48c', 0, -0.07, 0);
        // a cerca viva em volta (blocos de tamanhos diferentes) com as treliças e as faixas
        for (const sx of [-1, 1]) for (let z = -ZF; z < ZF; z += 1.5) g.box(0.7, 0.8 + rs() * 0.14, 1.52, rs() < 0.5 ? sebe : sebe2, sx * (XF + 0.3), 0, z + 0.75); for (const sz of [-1, 1]) for (let x = -XF; x < XF; x += 1.5) g.box(1.52, 2.0 + rs() * 0.2, 0.8, rs() < 0.5 ? sebe : sebe2, x + 0.75, 0, sz * (ZF + 0.4));
        for (const sz of [-1, 1]) { K.placa(set, T(TX.clube).toUpperCase(), 7, 0.75, '#1f4a32', '#f6efe0', 0, 1.0, sz * (ZF - 0.05), sz > 0 ? Math.PI : 0, '#d9b070'); for (const x of [-6, 6]) K.placa(set, x < 0 ? 'A&E' : 'ZAP ZAP', 2.8, 0.6, '#f0e2c4', '#7a3b2a', x, 1.0, sz * (ZF - 0.05), sz > 0 ? Math.PI : 0); }
        // de um lado, o terraço de madeira: guarda-sóis, mesas e gente almoçando; do outro, a arquibancadinha de madeira debaixo das árvores
        const xt = AX + 4.4; g.box(6.4, 0.42, 29, mad, xt, 0, 0, '#a8744a'); g.box(0.08, 0.08, 29, '#f4f4f0', xt - 3.15, 1.22, 0); for (let z = -14.4; z <= 14.5; z += 1.6) g.box(0.07, 0.86, 0.07, '#f4f4f0', xt - 3.15, 0.42, z);
        for (let k = 0; k < 8; k++) { const z = -12.4 + k * 3.55, x = xt - 1.2 + (k % 2) * 1.5, cg = k % 2 ? '#c8352b' : '#f4efe0'; g.box(0.09, 2.5, 0.09, '#d8d0c0', x, 0.42, z); g.box(2.5, 0.12, 2.5, cg, x, 2.78, z); g.box(1.6, 0.18, 1.6, k % 2 ? '#f4efe0' : '#c8352b', x, 2.9, z); g.box(0.95, 0.07, 0.95, '#f4f4f0', x, 1.14, z); g.box(0.1, 0.72, 0.1, '#8a8a8a', x + 0.12, 0.42, z); g.box(0.09, 0.2, 0.09, '#f2a030', x - 0.2, 1.21, z + 0.2); g.box(0.2, 0.05, 0.2, '#e8e0d0', x + 0.2, 1.21, z - 0.2);
          for (const [dx, dz] of [[-0.95, 0], [0.95, 0], [0, 0.95], [0, -0.95]]) { g.box(0.44, 0.42, 0.44, '#d8d0c0', x + dx, 0.42, z + dz); if (rs() < 0.8) gente.push({ x: x + dx, y: 0.86, z: z + dz, ax: rs() < 0.7 ? 0 : x, az: z * 0.6, tm: rs() < 0.5 ? 0 : 1 }); } }
        for (let z = -13; z <= 13; z += 1.3) if (rs() < 0.55) gente.push({ x: xt - 2.8, y: 0.42, z, ax: 0, az: z * 0.5, tm: rs() < 0.5 ? 0 : 1, pe: true });
        arquib(g, gente, { eixo: 'x', lado: -1, ini: AX + 1.9, n: 4, meio: 13.6, cor: '#7a5236', piso: '#946642', banco: '#b98a5a', cheio: 0.62 }, rs);
        // a sede do clube num fundo; a piscina e os coqueiros no outro
        { const z = -(AZ + 13); g.box(32, 5.2, 8, crem, 0, 0, z); g.box(33.4, 0.5, 9.4, '#a8452a', 0, 5.2, z); g.box(30, 1.3, 6.6, '#b8523a', 0, 5.7, z); g.box(8, 2.4, 5, crem, 0, 6.6, z); g.box(9, 0.9, 6, '#a8452a', 0, 9, z); for (let i = 0; i < 9; i++) { const x = -14 + i * 3.5; g.box(1.7, 2.3, 0.1, noite ? '#ffe2a0' : '#5a7a94', x, 1.5, z + 4.02); g.box(1.95, 0.14, 0.24, '#ffffff', x, 1.36, z + 4.04); g.box(0.26, 5.0, 0.26, '#ffffff', x + 1.75, 0, z + 5.6); } g.box(33, 0.24, 2.2, '#e8d8b8', 0, 4.9, z + 5); K.placa(set, T(TX.clube).toUpperCase(), 9, 0.8, '#a8452a', '#f6efe0', 0, 4.95, z + 6.16, 0); g.box(1.4, 1.4, 0.1, '#ffffff', 0, 7.2, z + 2.52); g.box(0.08, 0.55, 0.06, '#1c1c1f', 0, 7.85, z + 2.6); g.box(0.4, 0.08, 0.06, '#1c1c1f', 0.18, 7.85, z + 2.6); }
        { const z = AZ + 13; g.box(24, 0.3, 11, '#e8dcc4', 0, 0, z); g.box(18, 0.06, 6.4, noite ? '#2a5a7a' : '#4fb0d0', 0, 0.3, z); for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; g.box(0.8, 0.3, 1.9, '#ffffff', x, 0.3, z - 4.6); g.box(0.8, 0.5, 0.1, '#ffffff', x, 0.6, z - 5.5); K.coqueiro(g, x * 1.35, z + 6.4, rs); } g.box(14, 3.4, 4, crem, 0, 0, z + 12); g.box(15, 0.5, 5, '#a8452a', 0, 3.4, z + 12); }
        for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, x = Math.cos(a) * (24 + rs() * 7), z = Math.sin(a) * (34 + rs() * 6); if (Math.abs(x) > 17 || Math.abs(z) > 41) K.arvore(g, x, z, rs, ['#4a8a45', '#3b7a3f', '#6a9a48']); }
        for (const [x, z] of [[-XF + 0.7, -9], [XF - 0.7, 9]]) { g.box(0.07, 1.6, 0.07, mad, x, 0, z); g.box(0.16, 0.12, 1.5, '#5a3a22', x, 0, z + 0.4); }   // o escovão que varre o saibro
      },
      grama(g, set, gente, rs, noite) {
        const K = Quadras.cenario, verde = '#1f4a32', verde2 = '#2a5c40', XF = AX + 0.15, ZF = AZ + 0.15, flor = ['#a98cc8', '#f4f4f0', '#7a58a8', '#e8c8dc'];
        g.box(150, 0.04, 150, noite ? '#263a28' : '#58904a', 0, -0.12, 0); g.box(AX * 2 + 16, 0.04, AZ * 2 + 14, '#8c8a80', 0, -0.07, 0);
        for (const sx of [-1, 1]) g.box(0.16, 1.0, ZF * 2, verde, sx * XF, 0, 0); for (const sz of [-1, 1]) g.box(XF * 2, 1.7, 0.16, verde, 0, 0, sz * ZF);
        for (const sz of [-1, 1]) { g.box(XF * 2, 0.3, 0.5, '#3a2a1c', 0, 1.7, sz * (ZF + 0.3)); for (let x = -XF + 0.2; x < XF; x += 0.34) g.box(0.3, 0.2 + rs() * 0.14, 0.3, flor[Math.floor(rs() * 4)], x, 1.98, sz * (ZF + 0.3)); K.placa(set, T(TX.grama).toUpperCase(), 6.4, 0.7, verde, '#f4f4f0', 0, 0.9, sz * (ZF - 0.1), sz > 0 ? Math.PI : 0); }
        for (const sx of [-1, 1]) { for (let z = -ZF + 0.3; z < ZF; z += 0.42) g.box(0.3, 0.18 + rs() * 0.12, 0.34, flor[Math.floor(rs() * 4)], sx * (XF + 0.3), 0.98, z); g.box(0.5, 0.98, ZF * 2, '#3a2a1c', sx * (XF + 0.32), 0, 0); arquib(g, gente, { eixo: 'x', lado: sx, ini: AX + 1.8, n: 7, meio: 16, cor: verde2, piso: '#35694a', banco: '#1c3f2c', cheio: 0.86 }, rs); }
        for (const sz of [-1, 1]) arquib(g, gente, { eixo: 'z', lado: sz, ini: AZ + 1.6, n: 6, meio: 11, cor: verde2, piso: '#35694a', banco: '#1c3f2c', cheio: 0.84, vao: 2.8 }, rs);
        // o camarote real nos dois fundos: o toldo roxo com a franja dourada, as poltronas e a coroa
        for (const sz of [-1, 1]) { const z = sz * (AZ + 4), g = new A3.Geo(); g.box(5.4, 2.0, 4.4, '#e8e0cc', 0, 0, z, '#5a3a86'); for (const x of [-2.6, 2.6]) for (const d of [-1.9, 1.9]) g.box(0.16, 2.7, 0.16, '#f2c230', x, 2.0, z + d); g.box(5.8, 0.24, 4.6, '#5a3a86', 0, 4.7, z); g.box(5.9, 0.12, 4.7, '#f2c230', 0, 4.58, z); g.box(1.0, 0.3, 0.3, '#f2c230', 0, 4.94, z - sz * 1.4); for (const x of [-0.4, 0, 0.4]) g.box(0.16, 0.3, 0.16, '#f2c230', x, 5.24, z - sz * 1.4);
          for (let r0 = 0; r0 < 2; r0++) for (let k = 0; k < 5; k++) { const x = -1.9 + k * 0.95, zz = z + sz * (-1.1 + r0 * 1.4); g.box(0.62, 0.42, 0.55, '#7a2a3a', x, 2.0, zz); g.box(0.62, 0.7, 0.12, '#7a2a3a', x, 2.0, zz + sz * 0.32); gente.push({ x, y: 2.44, z: zz, ax: 0, az: 0, tm: k % 2 }); }
          const m = g.malha(P.A.MAT); set.add(m); P.fundos.push(m); }   // (o camarote do lado da câmera some, como o arame)
        for (const sx of [-1, 1]) { const x = sx * (AX + 9.6); g.box(3.4, 0.28, 34, verde, x, 6.0, 0); for (let z = -15; z <= 15; z += 6) g.box(0.24, 6, 0.24, verde, x + sx * 1.2, 0, z); }   // a cobertura das arquibancadas
        for (const [sx, sz] of [[-1, -1], [1, 1]]) { const x = sx * (AX - 0.2), z = sz * (AZ + 3.8); g.box(3.6, 4.2, 0.4, '#16301f', x, 1.2, z); K.placa(set, 'A&E', 2.6, 1.2, '#16301f', '#f2c230', x, 4.2, z - sz * 0.22, sz > 0 ? Math.PI : 0); }
        for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; K.arvore(g, Math.cos(a) * (27 + rs() * 7), Math.sin(a) * (35 + rs() * 7), rs, ['#2f6a3a', '#3b7a3f', '#2a5c34']); }
        { const z = -52, es = (c) => (noite ? K.escuro(c, 0.45) : c), tj = es('#5a5450'); g.box(16, 9, 8, es('#a89a84'), 0, 0, z); g.box(17, 0.8, 9, es('#6a6460'), 0, 9, z); g.box(3.2, 17, 3.2, es('#b0a28c'), 0, 0, z + 3); g.box(3.8, 0.6, 3.8, es('#6a6460'), 0, 17, z + 3); g.box(2.4, 3.2, 2.4, tj, 0, 17.6, z + 3); g.box(2.4, 2.4, 0.08, noite ? '#ffeec0' : '#f4efe0', 0, 13.2, z + 4.62); g.box(0.16, 1.0, 0.06, '#1c1c1f', 0, 14.3, z + 4.68); g.box(0.8, 0.16, 0.06, '#1c1c1f', 0.32, 14.3, z + 4.68); for (let i = 0; i < 6; i++) for (const y of [2.2, 5.4]) if (i !== 2 && i !== 3) g.box(1.2, 1.7, 0.08, noite ? '#ffe2a0' : '#4a5a6a', -6.6 + i * 2.64, y, z + 4.02); for (const y of [4.5, 8.5]) g.box(0.9, 1.8, 0.08, noite ? '#ffe2a0' : '#4a5a6a', 0, y, z + 4.62); }   // a torre do relógio lá atrás
      },
      arena(g, set, gente, rs) {
        const K = Quadras.cenario, XF = AX + 0.15, ZF = AZ + 0.15; g.box(120, 0.04, 120, '#0c1422', 0, -0.12, 0);
        for (const sx of [-1, 1]) g.box(0.2, 1.0, ZF * 2, '#0c1828', sx * XF, 0, 0); for (const sz of [-1, 1]) g.box(XF * 2, 1.4, 0.2, '#0c1828', 0, 0, sz * ZF);
        // as placas de LED (brilham sozinhas) em volta da quadra
        for (const sz of [-1, 1]) { const q = [['A&E ARENA', '#f2c230', '#14202e'], ['ZAP ZAP', '#16a34a', '#ffffff'], [T(TX.nome).toUpperCase(), '#d8433a', '#ffffff']]; q.forEach((e, i) => K.placa(set, e[0], 5.4, 0.9, e[1], e[2], (i - 1) * 5.8, 0.75, sz * (ZF - 0.12), sz > 0 ? Math.PI : 0)); }
        for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) K.placa(set, ['A&E ARENA', 'ZAP ZAP', T(TX.nome).toUpperCase()][i % 3], 5.6, 0.6, ['#f2c230', '#16a34a', '#d8433a'][i % 3], i % 3 ? '#ffffff' : '#14202e', sx * (XF - 0.12), 0.6, -12.4 + i * 6.2, sx > 0 ? -Math.PI / 2 : Math.PI / 2);
        for (const sx of [-1, 1]) arquib(g, gente, { eixo: 'x', lado: sx, ini: AX + 1.5, n: 10, meio: 17, cor: '#1a2740', piso: '#22324f', banco: '#31456a', cheio: 0.9 }, rs);
        for (const sz of [-1, 1]) arquib(g, gente, { eixo: 'z', lado: sz, ini: AZ + 1.5, n: 9, meio: 9.4, cor: '#1a2740', piso: '#22324f', banco: '#31456a', cheio: 0.9 }, rs);
        for (const sx of [-1, 1]) g.box(1, 16, 60, '#0a101c', sx * 26, 0, 0); for (const sz of [-1, 1]) g.box(54, 16, 1, '#0a101c', 0, 0, sz * 34);
        // o telão de quatro lados e a treliça das luzes
        g.box(5.4, 3.2, 5.4, '#0a101c', 0, 12.4, 0); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; K.placa(set, 'A&E ARENA', 5, 2.6, '#16243a', '#f2c230', Math.sin(a) * 2.75, 14, Math.cos(a) * 2.75, a); }
        const br = new A3.Geo(); for (const sx of [-1, 1]) { g.box(0.35, 0.35, 48, '#26324a', sx * 9, 15.2, 0); for (let z = -20; z <= 20; z += 4) { g.box(0.8, 0.5, 0.8, '#26324a', sx * 9, 14.6, z); br.box(0.62, 0.06, 0.62, '#fffbe8', sx * 9, 14.54, z); } for (const sz of [-1, 1]) br.box(0.14, 0.14, 1, '#4fd0e0', sx * XF, 1.02, sz * 8); br.box(0.1, 0.1, 40, '#4fd0e0', sx * 25.4, 9, 0); } for (const sz of [-1, 1]) br.box(44, 0.1, 0.1, '#4fd0e0', 0, 9, sz * 33.4);
        set.add(br.malha(new THREE.MeshBasicMaterial({ vertexColors: true })));
      },
    };
    let A3 = null;
    function montar(loc, noite) {
      desmontar();
      const L = LOCAIS[loc] || LOCAIS.complexo, A = C.M.apiInt, g = new A.Geo(), set = new THREE.Group(), K = Quadras.cenario, rs = rndDe(semDe('ten-' + loc) + 77), gente = [], nt = noite && !L.coberta;
      A3 = A; K.noite = nt; set.position.set(X0, 0, 0); C.M.mapa.grupoPai.add(set); C.M.mapa.raiz.visible = false; P.set = set; P.A = A; P.L = L; P.fundos = [];
      const ceu = L.coberta ? L.ceu : nt ? CEU_NOITE : L.ceu; try { C.fundoCena(ceu[2]); } catch (e) { /* ok */ } P.ceu = K.ceu(set, ceu, 130); P.tiraNevoa = K.nevoa(ceu[2], L.coberta ? 60 : 70, L.coberta ? 190 : 210);
      // o piso (1 textura) e as linhas (1 malha, com a medida exata)
      const piso3 = new THREE.Mesh(new THREE.PlaneGeometry(AX * 2, AZ * 2), new THREE.MeshLambertMaterial({ map: texPiso(L, 22) })); piso3.rotation.x = -Math.PI / 2; piso3.position.y = 0.001; set.add(piso3); P.piso = piso3;
      K.linhas(set, linhasDaQuadra(), L.linha, 0.004);
      CEN[loc in CEN ? loc : 'complexo'](g, set, gente, rs, nt);
      // a rede: os postes, a cinta do meio e a fita branca em cima
      const poste = L.coberta ? '#0c1828' : '#1f4a32';
      for (const sx of [-1, 1]) g.box(0.08, H_POSTE + 0.03, 0.08, poste, sx * X_POSTE, 0, 0);
      g.box(0.05, H_REDE, 0.02, '#f4f4f0', 0, 0, 0);
      for (let i = 0; i < 24; i++) { const x0 = -X_POSTE + 2 * X_POSTE * i / 24, x1 = x0 + 2 * X_POSTE / 24, y0 = alturaRede(x0), y1 = alturaRede(x1); g.quad([x0, y0 - 0.07, 0.014], [x1, y1 - 0.07, 0.014], [x1, y1, 0.014], [x0, y0, 0.014], '#f4f4f0', [0, 0, 1]); g.quad([x1, y1 - 0.07, -0.014], [x0, y0 - 0.07, -0.014], [x0, y0, -0.014], [x1, y1, -0.014], '#f4f4f0', [0, 0, -1]); g.quad([x0, y0, -0.014], [x1, y1, -0.014], [x1, y1, 0.014], [x0, y0, 0.014], '#f4f4f0', [0, 1, 0]); }
      criarRede(set);
      // a cadeira do juiz (do lado de lá da rede: x negativo) e os bancos dos jogadores (do outro lado), com toalha, garrafa e raqueteira
      const xj = -(X_POSTE + 1.15); P.xJuiz = xj;
      for (const [dx, dz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) g.box(0.07, 1.75, 0.07, '#e8e8e0', xj + dx, 0, dz);
      g.box(0.58, 0.08, 0.85, poste, xj - 0.135, 1.75, 0); g.box(0.12, 0.7, 0.7, poste, xj - 0.38, 1.83, 0); g.box(0.46, 0.06, 0.55, '#1c2a3a', xj - 0.08, 1.83, 0);   // (8.1.4) o assento acaba no joelho do juiz (a canela atravessava o tablado)
      for (let k = 0; k < 5; k++) g.box(0.05, 0.05, 0.6, '#e8e8e0', xj + 0.45, 0.3 + k * 0.32, 0);
      g.box(0.4, 0.05, 0.3, '#2a2a2e', xj + 0.25, 2.05, 0.3);               // a prancheta do placar
      const xb = X_POSTE + 1.2; P.xBanco = xb;
      for (const sz of [-1, 1]) {
        const zb = sz * 2.1; g.box(0.5, 0.45, 2.2, '#3a3a40', xb, 0, zb); g.box(0.08, 0.5, 2.2, '#3a3a40', xb + 0.22, 0.45, zb);
        g.box(0.36, 0.03, 0.5, sz > 0 ? '#f4f4f0' : '#f2c230', xb - 0.02, 0.45, zb - 0.45); g.box(0.09, 0.26, 0.09, '#2a64b8', xb - 0.1, 0.45, zb + 0.4); g.box(0.09, 0.26, 0.09, '#f4f4f0', xb + 0.05, 0.45, zb + 0.55);
        g.box(0.3, 0.22, 0.8, '#c8352b', xb - 0.4, 0, zb + 0.2);            // a raqueteira no chão
      }
      g.box(0.6, 0.5, 0.45, '#1c6ab0', xb, 0, 0); g.box(0.62, 0.06, 0.47, '#f4f4f0', xb, 0.5, 0);   // a geladeira de isopor com as bolinhas
      set.add(g.malha(A.MAT)); P.tor = Quadras.plateia(set, gente, L.tor);
      // os boleiros nos fundos (gente de verdade seria cara: são figuras da plateia, em pé, uniformizadas)
      // a bola (amarela-limão com a costura), a sombra, o rastro e as marcas no chão
      { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 16; const gb = cv.getContext('2d'); gb.fillStyle = '#d6ee2a'; gb.fillRect(0, 0, 32, 16); gb.fillStyle = '#f4f4e8'; for (let i = 0; i < 32; i++) gb.fillRect(i, 8 + Math.round(Math.sin(i / 32 * Math.PI * 2) * 4), 1, 1);
        const tb = new THREE.CanvasTexture(cv); tb.magFilter = THREE.NearestFilter; P.bola = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshLambertMaterial({ map: tb, emissive: 0x3a4a00 })); set.add(P.bola); }
      P.sombra = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); P.sombra.rotation.x = -Math.PI / 2; P.sombra.position.y = 0.012; P.sombra.renderOrder = 3; set.add(P.sombra);
      { const N = 9, gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const ln = new THREE.Line(gr, new THREE.LineBasicMaterial({ color: 0xf0ff70, transparent: true, opacity: 0.55 })); ln.frustumCulled = false; set.add(ln); P.rastro = { ln, n: N, pts: new Float32Array(N * 3), cheio: 0 }; }
      // (8.21.0) a marca é a mesma oval da conta (MARCA): no saibro e na grama fica; no piso duro ela some em 2,5 s, para dar tempo de ver onde a bola pegou
      { const gm = new THREE.CircleGeometry(1, 14); P.matMarca = new THREE.MeshBasicMaterial({ color: L.piso === 'saibro' ? 0x6e2a10 : L.piso === 'grama' ? 0x3a4a1c : 0xe8f0a0, transparent: true, opacity: L.piso === 'saibro' ? 0.8 : L.piso === 'grama' ? 0.45 : 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
        P.marcas = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(gm, P.matMarca); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.006, 0); m.scale.set(MARCA.a, MARCA.b, 1); m.renderOrder = 2; m.visible = false; m.userData.t = 0; set.add(m); P.marcas.push(m); } P.iMarca = 0;
        const mo = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: 0x4fd08a, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); mo.rotation.x = -Math.PI / 2; mo.position.y = 0.008; mo.scale.set(MARCA.a, MARCA.b, 1); mo.renderOrder = 4; mo.visible = false; set.add(mo); P.olho = mo; }
      const anel = (r0, r1, cor, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 26), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.016; m.renderOrder = 3; m.visible = false; set.add(m); return m; };
      P.aneis = { tempo: anel(0.48, 0.6, 0xf4f4f0, 0.95), alvo: anel(0.16, 0.24, 0xf2c230, 0.85), saque: anel(0.24, 0.36, 0xf2c230, 0.9), eu: anel(0.36, 0.42, 0xf2c230, 0.55) };
      { const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 14), new THREE.MeshLambertMaterial({ color: 0xf2c230, emissive: 0x5a4400 })); cm.visible = false; set.add(cm); P.moeda = cm; }
      // as raquetes: a mesma geometria para todas (o cabo, o aro oval e as cordas); a cor do aro é do time
      P.raqGeo = { cabo: new THREE.BoxGeometry(0.035, 0.24, 0.035), aro: new THREE.TorusGeometry(0.125, 0.015, 4, 16), cordas: new THREE.PlaneGeometry(0.22, 0.29) };
      P.raqMat = [new THREE.MeshLambertMaterial({ color: 0x1c1c1f }), new THREE.MeshLambertMaterial({ color: 0xc8352b }), new THREE.MeshLambertMaterial({ color: 0x1f8a4d }), new THREE.MeshBasicMaterial({ color: 0xf4f4f0, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })];
      P.luz = K.luz(set, L.coberta ? 0xeef4ff : nt ? 0xdfe9ff : 0xfff4dc, 0x4a4a3a, L.coberta ? 0.24 : nt ? 0.3 : 0.06);   // (a cidade já ilumina a cena; os 0,5 de antes somavam mais que 1 e o piso e as linhas estouravam em branco)
    }
    function desmontar() {
      fecharHud(); tirarJogadores();
      const set = P.set; if (!set) return; P.set = null; if (P.tiraNevoa) { P.tiraNevoa(); P.tiraNevoa = null; } Quadras.fusao(false); P.tor = null; P.ceu = null;
      const MAT = P.A && P.A.MAT;
      set.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const q of ms) { if (!q || q === MAT || !q.dispose) continue; if (q.map) q.map.dispose(); q.dispose(); } });
      if (P.raqGeo) { for (const k in P.raqGeo) P.raqGeo[k].dispose(); P.raqGeo = null; } for (const m of P.raqMat) m.dispose(); P.raqMat = [];
      if (set.parent) set.parent.remove(set);
      try { if (C.M.mapa) C.M.mapa.raiz.visible = true; } catch (e) { /* ok */ }
      try { C.fundoCena(null); } catch (e) { /* ok */ }
      try { api.camCena(null); } catch (e) { /* ok */ }
      P.bola = P.sombra = P.luz = P.piso = P.rede = P.rastro = P.olho = P.moeda = null; P.marcas = []; P.aneis = {}; P.fundos = []; P.rec = null;
    }

    // ================================================================ 4. OS BONECOS (os jogadores com a raquete e o juiz na cadeira)
    const ROUPA = [{ camisa: '#f4f4f0', listra: '#f2c230', gola: '#f2c230', calcao: '#1c2a3a', meia: '#f4f4f0', sola: '#1c1c1f' }, { camisa: '#2a64b8', listra: '#f4f4f0', gola: '#f4f4f0', calcao: '#f4f4f0', meia: '#f4f4f0', sola: '#f4f4f0' }];
    function criarBoneco(j, time) {
      const U = ROUPA[time]; let ap = j.ap; if (!ap || !ap.pele) { try { ap = Object.assign(api.apFixa(((j.sem || semDe(j.nome)) % 9000) + 11, j.f ? 'F' : 'M'), ap || {}); } catch (e) { ap = ap || {}; } }
      const opt = Object.assign({ camisa: U.camisa, listra: U.listra, gola: U.gola, calcao: U.calcao, meia: U.meia, sola: U.sola, numero: ' ', nome: ' ', fundoNome: 'rgba(0,0,0,0)', nomeCamisa: ' ',
        corTexto: '#111111', manga: 0, meiao: 0, labio: 3 }, ap, { camisa: U.camisa, calcao: U.calcao, meia: U.meia, escala: j.eu ? 1.06 : 1.04 + (semDe(j.nome) % 5) * 0.01 });
      delete opt.modelo; delete opt.chuteira; delete opt.luva; delete opt.capitao;
      const m = makeAthlete(opt); if (m.etiqueta) m.etiqueta.visible = false;
      try { S().meus.add(m); } catch (e) { /* ok */ }
      P.set.add(m.raiz); usarCotovelo(m.bracoE, 0, 0.001); usarCotovelo(m.bracoD, 0, 0.001);
      return typeof marcarFusao === 'function' ? marcarFusao(m) : m;       // (8.21.0) o corpo inteiro numa chamada de desenho só
    }
    // a raquete na mão (presa no antebraço: acompanha o cotovelo e o braço); a face olha para a frente do golpe
    function darRaquete(m, mao, time) {
      const b = mao > 0 ? m.bracoD : m.bracoE, R = new THREE.Group();
      const cabo = new THREE.Mesh(P.raqGeo.cabo, P.raqMat[0]); cabo.position.y = -0.05; R.add(cabo);
      const aro = new THREE.Mesh(P.raqGeo.aro, P.raqMat[1 + time]); aro.rotation.y = Math.PI / 2; aro.scale.set(1, 1.32, 1); aro.position.y = -0.33; R.add(aro);
      const cd = new THREE.Mesh(P.raqGeo.cordas, P.raqMat[3]); cd.rotation.y = Math.PI / 2; cd.position.y = -0.33; R.add(cd);
      R.position.set(0, -0.26, 0); R.rotation.z = 1.1; b.cotovelo.add(R); return R;   // (8.0.42, revisor 3D) o cabo passa por dentro do punho e a raquete sai para a frente da mão, não na reta do braço
    }
    function tirarJogadores() {
      if (!G) return;
      for (const p of (G.jog || []).concat(G.juiz ? [G.juiz] : [])) {
        const m = p.m; if (!m) continue; p.m = null;
        try { if (typeof ATLETAS !== 'undefined') ATLETAS.delete(m); S().meus.delete(m); } catch (e) { /* ok */ }
        if (m.raiz.parent) m.raiz.parent.remove(m.raiz);
        m.raiz.traverse((o) => { if (P.raqGeo && (o.geometry === P.raqGeo.cabo || o.geometry === P.raqGeo.aro || o.geometry === P.raqGeo.cordas)) return; if (o.geometry && (typeof SHADOW_GEO === 'undefined' || o.geometry !== SHADOW_GEO)) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const q of ms) { if (!q || (typeof SHADOW_MAT !== 'undefined' && q === SHADOW_MAT) || P.raqMat.indexOf(q) >= 0) continue; if (q.map) q.map.dispose(); q.dispose(); } });
      }
    }

    // ================================================================ 5. A PARTIDA
    //   G.jog[i] = { i, time, k, nome, f, eu, amigo, est, b (habilidades), mao (1 destro, -1 canhoto), m (boneco), raq, x, z, vx, vz, yaw,
    //     fol (fôlego 0..1), alvo, reage (tempo de reação), golpe (a animação do golpe), arm (o golpe que o jogador apertou), rede (joga na
    //     rede), meiaW (duplas: o lado da quadra que ele cobre, no sinal do x), comemora/gesto/triste (as reações), ps (estatística) }
    const T_SW = 0.17, ALC = 1.32, ALC_EST = 1.78;                       // o golpe começa 0,17 s antes do toque; o alcance (com a raquete) e o "esticado"
    const SOL = { vx: 0, vy: 0, vz: 0, t: 0 }, EV = { tipo: '', x: 0, z: 0 }, CC = { x: 0, y: 0, z: 0 }, TT = { x: 0, z: 0 };
    const vMax = (p) => (3.4 + p.b.vel * 0.27) * (p.fol < 0.3 ? 0.84 : 1);
    const PARAM = {
      top: { s: 0.75, folga: 0.5, sig: 0.75, vh: (b) => 14 + b.gol * 1.25 },
      corte: { s: -0.7, folga: 0.22, sig: 0.62, vh: (b) => 11.5 + b.gol * 0.8 },
      curta: { s: -0.9, folga: 0.14, sig: 0.5, vh: (b) => 6.4 + b.gol * 0.15 },
      balao: { s: 0.35, folga: 1.6, sig: 1.0, vh: (b) => 10 + b.gol * 0.25 },
      smash: { s: 0.1, folga: 0.12, sig: 0.8, vh: (b) => 24 + b.vol * 1.3 },
      voleio: { s: -0.3, folga: 0.14, sig: 0.6, vh: (b) => 12.5 + b.vol * 0.9 },
    };
    const fHab = (p, tipo) => clamp(1.6 - (tipo === 'smash' || tipo === 'voleio' ? p.b.vol : p.b.gol) * 0.11, 0.5, 1.45);
    const pressao = (vin, p) => 1 + Math.max(0, vin - 16) * 0.03 + (p.fol < 0.35 ? 0.3 : 0);
    const nomeTime = (t) => { const L = G.times[t]; return L.length === 1 ? (L[0].euReal ? T(TX.voce) : L[0].nome) : L.map((q) => (q.euReal ? nomeJog() : q.nome).split(' ')[0]).join('/'); };
    const nomeCurto = (t) => { const L = G.times[t]; return L.length === 1 ? (L[0].euReal ? nomeJog() : L[0].nome) : nomeTime(t); };
    function criarEstado(cfg) {
      const f = FORMATOS[cfg.fmt] || FORMATOS.rapida;
      const piso = (LOCAIS[cfg.loc] || LOCAIS.complexo).piso;
      G = { cfg, D: Quadras.dif(cfg.dif, 'ten'), duplas: !!cfg.duplas, piso: PISOS[piso], saibro: piso === 'saibro', P: novoPlacar(f), lado: [1, -1], jog: [], times: [[], []],
        estado: 'inicio', t: 0, tf: 0, acc: 0, esc: 1, dtR: 0.016, tR: 0, tEst: 0,
        bola: { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, s: 0, q: 0, rede: false, fita: false, viva: false, morta: false, ult: -1, uP: null, saque: false, nSaque: 1, tipo: '' },
        prev: new Float32Array(N_PREV * 6), nPrev: 0, tPrev: 0, plano: [null, null], desafios: [3, 3], chamada: null, janela: null, iaDes: null, tut: null, cena: null, quique: null, ultRep: -99, tGolpe: 0, tQuique: 0,
        rali: 0, raliMax: 0, pontos: 0, trocas: 0, iSaque: 0, iTB: 0, ordem: [], recv: [[], []], cine: null, tCineFim: -9, kmh: 0, pt: null, tr: null, fim: null,
        torcidaEmPe: -9, tBalao: -9, dicas: {}, abandonou: false, resolver: null, ultCine: -9 };
      cfg.times.forEach((L, time) => L.forEach((j, k) => {
        const p = { i: G.jog.length, time, k, nome: j.nome, f: !!j.f, eu: !!j.eu && !cfg.auto, euReal: !!j.eu, amigo: j.amigo || null, est: j.est | 0, b: j.b, mao: j.b.mao || 1,
          x: 0, z: 0, vx: 0, vz: 0, yaw: 0, fol: 1, alvo: { x: 0, z: 0 }, reage: 0, golpe: null, arm: null, rede: false, meiaW: 1, tFala: -9, comemora: 0, gesto: '', triste: 0, fase: Math.random() * 6, lanc: null, deixa: false,
          ps: { aces: 0, df: 0, win: 0, err: 0, pts: 0 } };
        p.m = criarBoneco(j, time); p.raq = darRaquete(p.m, p.mao, time); G.jog.push(p); G.times[time].push(p);
      }));
      G.eu = G.jog.find((p) => p.euReal) || null; P.rec = Quadras.replay(G.jog.map((p) => p.m), 7);
      // o juiz na cadeira (de camisa azul-marinho), sentado, de frente para a quadra
      try { const ap = api.apFixa(semDe('tn-juiz' + dd().dia) % 9000 + 5, 'M'); const m = makeAthlete(Object.assign({ numero: ' ', nome: ' ', fundoNome: 'rgba(0,0,0,0)', nomeCamisa: ' ', corTexto: '#111111', manga: 1, meiao: 0 }, ap, { camisa: '#1c2a4a', listra: '#1c2a4a', gola: '#f4f4f0', calcao: '#c8c2b0', meia: '#1c1c1f', sola: '#1c1c1f', escala: 1.03 }));
        delete m.opts; if (m.etiqueta) m.etiqueta.visible = false; try { S().meus.add(m); } catch (e) { /* ok */ } P.set.add(m.raiz); G.juiz = { m };
        m.pernaE.rotation.z = m.pernaD.rotation.z = 1.5; usarJoelhos(m, -1.5, -1.5); m.bracoE.rotation.z = m.bracoD.rotation.z = 0.5; usarCotovelo(m.bracoE, 0, 1.0); usarCotovelo(m.bracoD, 0, 1.0);
        m.raiz.position.set(P.xJuiz + 0.02, 1.89 - 0.78, 0); m.raiz.rotation.y = 0; if (typeof marcarFusao === 'function') marcarFusao(m); } catch (e) { console.warn('[Tênis] juiz:', e); G.juiz = null; }
      // a ordem do saque (o sorteio decide quem começa); em duplas: a dupla que saca, a outra, o parceiro, o parceiro do outro
      const ts = Math.random() < 0.5 ? 0 : 1, a = G.times[ts], b = G.times[1 - ts];
      const primeiro = (L) => { const e = L.find((q) => q.euReal); return e || L.slice().sort((x, y) => y.b.saq - x.b.saq)[0]; };
      const a0 = primeiro(a), b0 = primeiro(b);
      G.ordem = G.duplas ? [a0, b0, a.find((q) => q !== a0), b.find((q) => q !== b0)] : [a0, b0];
      for (const t of [0, 1]) { const L = G.times[t]; if (L.length < 2) { G.recv[t] = [L[0], L[0]]; continue; } const e = L.find((q) => q.euReal); const outro = L.find((q) => q !== e); G.recv[t] = e ? [e, outro] : L.slice().sort((x, y) => x.b.men - y.b.men); }   // (quem pensa melhor devolve do lado da vantagem)
      G.Lu = G.lado[G.eu ? G.eu.time : 0];
      G.sorteio = ts;
    }
    const ptsTB = () => G.P.pts[0] + G.P.pts[1];
    function servidor() { if (G.tut) return G.eu; const n = G.ordem.length; return G.P.tb ? G.ordem[(G.iTB + Math.floor((ptsTB() + 1) / 2)) % n] : G.ordem[G.iSaque % n]; }
    const ladoSaque = () => ((G.P.pts[0] + G.P.pts[1]) % 2 === 0 ? 'd' : 'v');   // d = iguais (a direita de quem saca); v = vantagem (a esquerda)
    function recebedor(s) { const rt = 1 - s.time, L = G.times[rt]; if (L.length === 1) return L[0]; return ladoSaque() === 'd' ? G.recv[rt][0] : G.recv[rt][1]; }
    function posicoesDoPonto() {
      const s = servidor(), r = recebedor(s), ls = G.lado[s.time], lr = -ls, d = ladoSaque() === 'd';
      const sx = d ? ls : -ls, box = -sx;                                   // a direita de quem olha para a rede é o sinal do lado; o saque vai cruzado
      s.alvo.x = sx * (G.duplas ? 1.9 : 0.7); s.alvo.z = ls * (L_BASE + 0.25); s.meiaW = sx;
      r.alvo.x = box * (G.duplas ? 2.9 : 2.5); r.alvo.z = lr * (L_BASE + 0.5 + (G.saibro ? 0.6 : 0)); r.meiaW = box;
      s.rede = !s.eu && !G.duplas && s.b.estilo === 'rede' && Math.random() < 0.45; r.rede = false;
      if (G.duplas) {
        const ps = G.times[s.time].find((q) => q !== s), pr = G.times[r.time].find((q) => q !== r);
        ps.alvo.x = -sx * 2.5; ps.alvo.z = ls * 3.3; ps.rede = true; ps.meiaW = -sx;
        pr.alvo.x = -box * 2.3; pr.alvo.z = lr * 6.7; pr.rede = false; pr.meiaW = -box;
      }
      G.box = box; G.sac = s; G.rec = r;
    }
    function prepararPonto() {
      const emTroca = G.estado === 'troca'; G.estado = 'prep'; G.tEst = 0; const B = G.bola; B.viva = false; B.morta = false; B.saque = false; B.ult = -1; B.q = 0; B.rede = B.fita = false; B.vx = B.vy = B.vz = 0;
      posicoesDoPonto(); G.plano = [null, null]; G.chamada = null; G.janela = null; G.iaDes = null; G.rali = 0; G.quique = null;
      for (const p of G.jog) { p.golpe = null; p.arm = null; p.reage = 0; p.deixa = false; p.lanc = null; }
      // a bola na mão de quem saca
      const s = G.sac; maoLivre(s, V); B.x = V.x; B.y = V.y; B.z = V.z;
      if (G.tut) return;
      // o placar falado antes do saque: break point, set point, match point
      const qs = quaseFim(G.P, s.time), qr = quaseFim(G.P, 1 - s.time);
      if (qs === 'partida' || qr === 'partida') { const tm = qs === 'partida' ? s.time : 1 - s.time; if (!G.viuMP && emTroca) G.tr.mp = tm; else if (!G.viuMP) { G.viuMP = true; cenaMatchPoint(tm); } else aviso(TX.eMatchP, '#ff8a6a'); }
      else if (qs === 'set' || qr === 'set') aviso(TX.eSetP, '#f2c230');
      else if (qr === 'game' && !G.P.tb) aviso(TX.eBreak, '#f2b050');
      else if (G.torcidaEmPe > G.t - 0.4 && Math.random() < 0.3) aviso(TX.eSilencio, '#c9ced4');   // o juiz pede silêncio
    }
    // a mão livre (a da bolinha no saque): o ponto da mão no espaço da quadra
    function maoLivre(p, out) { const b = p.mao > 0 ? p.m.bracoE : p.m.bracoD; p.m.raiz.updateMatrixWorld(true); out.set(0, -0.3, 0); b.cotovelo.localToWorld(out); P.set.worldToLocal(out); return out; }

    // ---------------------------------------------------------------- o saque
    function lancar(s, tipo) {
      const B = G.bola, ls = G.lado[s.time];
      s.lanc = { fase: 'sobe', t: 0, tipo, tIA: 0.58 + gauss() * 0.09 * (1.4 - s.b.saq * 0.08) };
      B.x = s.x + ls * s.mao * 0.18; B.z = s.z - ls * 0.38; B.y = 1.45; B.vx = B.vz = 0; B.vy = 5.0; B.s = 0;
      const tc = s.eu ? 0.6 : Math.max(0.42, s.lanc.tIA); s.golpe = { tipo: 'saque', t: 0, dur: tc + 0.45, tc, alvo: B };   // (alvo: a raquete procura a bola; ver encostar)
    }
    function bateSaque(s, q) {
      if (s.golpe) { s.golpe.t = s.golpe.tc; s.golpe.alvo = { x: G.bola.x, y: G.bola.y, z: G.bola.z }; }   // o braço chega na bola na mesma hora que ela sai
      const B = G.bola, ls = G.lado[s.time], box = G.box, chap = s.lanc.tipo !== 'efeito';
      let zona;
      if (s.eu) { const jx = joyX(), wx = G.Lu * jx; zona = Math.abs(jx) < 0.35 ? 'corpo' : Math.sign(wx) === box ? 'aberto' : 'T'; }
      else { const r = Math.random(); zona = s.b.estilo === 'sacador' ? (r < 0.45 ? 'T' : r < 0.85 ? 'aberto' : 'corpo') : (r < 0.35 ? 'T' : r < 0.7 ? 'aberto' : 'corpo'); }
      const tx = box * (zona === 'T' ? 0.5 : zona === 'corpo' ? 2.0 : 3.45), tz = -ls * (L_SAQ - 0.8 - (s.eu ? clamp(joyZ(), -1, 1) * 0.5 + 0.2 : rnd(0, 0.7))), kE = s.eu ? kErroEu() : s.time !== timeEu() ? G.D.erra : 1;
      let vh = chap ? 24 + s.b.saq * 1.75 : 18.5 + s.b.saq * 1.15;
      const qf = q === 'perfeito' ? 0.6 : q === 'bom' ? 1.0 : 1.7; if (q === 'perfeito') vh *= 1.07; else if (q === 'ruim') vh *= 0.86;
      const sig = (chap ? 0.95 - s.b.saq * 0.05 : 0.62 - s.b.saq * 0.03) * qf * kE * (s.fol < 0.35 ? 1.25 : 1);
      TT.x = tx + gauss() * sig; TT.z = tz + gauss() * sig * 0.8;
      const folga = chap ? 0.07 : 0.3;
      CC.x = B.x; CC.y = B.y; CC.z = B.z; const sp = chap ? 0.1 : 0.95;
      resolverTiro(CC, TT, vh, sp, folga, SOL);
      B.vx = SOL.vx; B.vy = SOL.vy + gauss() * sig * 0.9; B.vz = SOL.vz; B.s = sp; B.q = 0; B.rede = B.fita = false; B.viva = true; B.morta = false; B.saque = true; B.ult = s.time; B.uP = s; B.tipo = 'saque';
      G.kmh = Math.round(Math.hypot(SOL.vx, SOL.vy, SOL.vz) * 3.6); G.tKmh = G.tR;
      som('raquete', chap ? 0.9 : 0.6); s.lanc = null; G.tToque = G.tf; G.estado = 'rali'; G.tEst = 0; G.rali = 1; marcaGolpe(); if (P.hud) P.hud.calar();
      aviso((s.eu && q === 'perfeito' ? T(TX.ePerfeito) + ' · ' : '') + fmt(T(TX.kmh), G.kmh), s.eu ? (q === 'perfeito' ? '#4fd08a' : q === 'ruim' ? '#ff8a6a' : '#f4f4ec') : '#f4f4ec', true, 1.1);
      depoisDoToque();
    }
    function tickSaque(dt) {
      const s = G.sac, B = G.bola; if (!s.lanc) return;
      if (s.lanc.fase !== 'sobe') return;
      const L = s.lanc; L.t += dt; B.vy -= G0 * dt; B.y += B.vy * dt;
      if (!s.eu && L.t >= L.tIA) { const e = Math.abs(L.t - 0.58); bateSaque(s, e < 0.06 ? 'perfeito' : e < 0.14 ? 'bom' : 'ruim'); return; }
      if (B.y < 1.4 && B.vy < 0) { s.lanc = { fase: 'espera', t: 0, tIA: rnd(0.4, 0.8) }; s.golpe = null; maoLivre(s, V); B.x = V.x; B.y = V.y; B.z = V.z; B.vy = 0; }   // não bateu: pega a bolinha e joga de novo (sem falta)
    }

    // ---------------------------------------------------------------- a previsão e quem vai na bola
    const timeEu = () => (G.eu ? G.eu.time : 0), kErroEu = () => (G.D.id === 'facil' ? 0.82 : G.D.id === 'lenda' ? 1.08 : 1), kReage = (p) => (p.time !== timeEu() ? G.D.reage : 1);
    function depoisDoToque(fita) {
      const B = G.bola; G.nPrev = prever(B, G.piso, G.prev, 5); G.tPrev = G.tf;
      const rt = 1 - B.ult; G.plano[B.ult] = null;
      if (!fita) for (const p of G.times[rt]) { p.reage = p.eu ? 0 : rnd(0.07, 0.24) * (1.4 - p.b.men * 0.05) * kReage(p); p.arm = null; p.deixa = false; }   // (na fita a bola só muda de caminho: quem já apertou continua armado)
      G.plano[rt] = G.tut && rt !== timeEu() ? null : planejar(rt);          // (no tutorial ninguém devolve)
      for (const p of G.times[B.ult]) { if (p.golpe && p.golpe.tipo !== 'saque' && p !== B.uP) p.golpe = null; }
    }
    const PL = [{}, {}, {}, {}];                                             // os candidatos (reaproveitados)
    function melhorPonto(p, team, out) {
      const A = G.prev, n = G.nPrev, B = G.bola, l = G.lado[team], dt0 = G.tf - G.tPrev, reac = p.eu ? 0.05 : rnd(0.07, 0.24) * (1.4 - p.b.men * 0.05) * kReage(p), v = vMax(p);
      let pri = -1, conf = -1, pior = -1, piorD = -1e9, dPri = 0;
      const naRede = !G.tut && (Math.abs(p.z) < 7.6 || p.rede);
      for (let k = 0; k < n; k++) {
        const o = k * 6, t = A[o] - dt0; if (t < 0.03) continue;
        const x = A[o + 1], y = A[o + 2], z = A[o + 3], q = A[o + 4];
        if (A[o + 5]) break; if (q >= 2) break; if (z * l < 0.5) continue;
        if (B.saque && q < 1) continue;
        let smash = false;
        if (q === 0) { if (y > 1.95 && y < 3.0 && Math.abs(z) < 9.5) smash = true; else if (!naRede || y < 0.3 || y > 1.95) continue; }
        else { if (y < 0.24) continue; if (y > 1.95) { if (Math.abs(z) < 8.5 && y < 2.9) smash = true; else continue; } }
        const fh = l * p.mao, sxF = x - fh * 0.72, sxB = x + fh * 0.72, sz = z + l * 0.32;
        const dF = Math.hypot(sxF - p.x, sz - p.z), dB = Math.hypot(sxB - p.x, sz - p.z), fore = dF <= dB + 0.6, d = fore ? dF : dB;
        const folga = v * Math.max(0, t - reac) + 0.2 - d;
        if (folga >= 0) { if (pri < 0) { pri = k; dPri = fore ? 1 : 0; } const boa = q === 1 ? y > 0.45 && y < 1.5 : true; if (boa || smash) { conf = k; break; } }
        else if (folga > piorD) { piorD = folga; pior = k; }
      }
      const k = conf >= 0 ? conf : pri >= 0 ? pri : pior; if (k < 0) return null;
      const o = k * 6, x = A[o + 1], y = A[o + 2], z = A[o + 3], q = A[o + 4], fh = l * p.mao;
      const sxF = x - fh * 0.72, sxB = x + fh * 0.72, sz = z + l * 0.32, fore = Math.hypot(sxF - p.x, sz - p.z) <= Math.hypot(sxB - p.x, sz - p.z) + 0.6;
      out.p = p; out.t = G.tPrev + A[o]; out.x = x; out.y = y; out.z = z; out.q = q; out.fore = fore; out.sx = fore ? sxF : sxB; out.sz = sz;
      out.smash = (q === 0 && y > 1.95) || (q === 1 && y > 1.95); out.ok = conf >= 0 || pri >= 0; out.feito = false; out.deixa = false; out.reac = reac;
      return out;
    }
    function planejar(team) {
      const L = G.times[team]; let best = null;
      L.forEach((p, i) => {
        const pl = melhorPonto(p, team, PL[team * 2 + i]); if (!pl) return;
        if (!best) { best = pl; return; }
        if (best.ok !== pl.ok) { if (pl.ok) best = pl; return; }
        const u = best.p.euReal ? best : pl.p.euReal ? pl : null;
        if (u && u.ok) { const oDo = u === best ? pl : best; best = Math.sign(u.x || 1) === u.p.meiaW || !oDo.ok ? u : oDo; return; }   // (duplas: a bola do seu lado é sua)
        if (Math.abs(pl.t - best.t) < 0.2) { if (Math.sign(pl.x || 1) === pl.p.meiaW) best = pl; } else if (pl.t < best.t) best = pl;
      });
      if (!best) return null;
      const pl = Object.assign({}, best);
      // a IA deixa passar a bola que vai sair (quanto melhor a cabeça, mais acerta); o saque fora ela nem tenta
      if (!pl.p.eu && pl.q >= 1 && isFinite(prever.q1x)) {
        const B = G.bola, area = B.saque ? G.box : 0, l = G.lado[team];
        if (!dentro(prever.q1x, prever.q1z, l, G.duplas && !B.saque, area, prever.vx, prever.vz)) { const mg = -folgaLinha(prever.q1x, prever.q1z, G.duplas && !B.saque, area); if (B.saque || Math.random() < 0.45 + pl.p.b.men * 0.035 + mg * 0.5) pl.deixa = true; }
      } else if (!pl.p.eu && pl.q === 0 && isFinite(prever.q1x)) {
        const l = G.lado[team]; if (!dentro(prever.q1x, prever.q1z, l, G.duplas, 0, prever.vx, prever.vz) && -folgaLinha(prever.q1x, prever.q1z, G.duplas, 0) > 0.5 && Math.random() < 0.4 + pl.p.b.men * 0.04) pl.deixa = true;
      }
      return pl;
    }

    // ---------------------------------------------------------------- o golpe (o toque na bola)
    function tentarContato(pl) {
      pl.feito = true; const p = pl.p, B = G.bola;
      if (G.estado !== 'rali' || B.morta || pl.deixa) return;
      if (p.eu && !p.arm) return;                                         // o jogador não apertou: a bola passa
      const d = Math.hypot(B.x - p.x, B.z - p.z);
      if (d > ALC_EST - 0.25 || B.y > 3.2) { if (p.golpe) p.golpe.vazio = true; return; }
      golpear(p, pl, d > ALC || !!(p.golpe && p.golpe.est));
    }
    function golpear(p, pl, esticado) {
      const B = G.bola, team = p.time, so = -G.lado[team], vin = Math.hypot(B.vx, B.vy, B.vz);
      CC.x = B.x; CC.y = B.y; CC.z = B.z;
      const ch = p.eu ? golpeEu(p, pl, vin) : golpeIA(p, pl, vin);
      let sig = ch.sig * (p.eu ? kErroEu() : team !== timeEu() ? G.D.erra : 1); if (esticado) { sig *= 1.5; ch.vh *= 0.85; }
      if (!p.eu && Math.random() < 0.03 * (11 - p.b.men) / 6 * (team !== timeEu() ? G.D.erra : 1)) sig *= 2.3;   // o erro bobo (como gente)
      TT.x = ch.tx + gauss() * sig * 0.75; TT.z = so * Math.abs(ch.tz) + gauss() * sig * 0.55;
      if (TT.z * so < 0.3) TT.z = so * 0.3;
      const folga = ch.folga - Math.abs(gauss()) * sig * 0.18;
      resolverTiro(CC, TT, ch.vh, ch.s, folga, SOL);
      B.vx = SOL.vx; B.vy = SOL.vy + gauss() * sig * (ch.tipo === 'balao' ? 0.5 : 1.0); B.vz = SOL.vz; B.s = ch.s; B.q = 0; B.rede = B.fita = false; B.saque = false; B.ult = team; B.uP = p; B.tipo = ch.tipo; B.esticado = esticado;   // (o erro de altura: a bola baixa vai na rede, a alta sai no fundo)
      G.rali++; p.arm = null; G.tToque = G.tf; marcaGolpe();
      som('raquete', clamp(ch.vh / 30, 0.3, 1));
      if (ch.tipo === 'smash') { tremer(0.18); flash('#fff0c8', 0.28); }
      // quem sobe à rede e quem volta para o fundo
      if (p.eu) p.rede = Math.abs(p.z) < 7.2;
      else if (!G.duplas) { if (p.b.estilo === 'rede' && Math.abs(CC.z) < L_BASE - 1.6 && ch.tipo !== 'balao' && Math.random() < 0.6) p.rede = true; else if (ch.tipo === 'balao' || (ch.tipo === 'corte' && esticado)) p.rede = false; }
      depoisDoToque();
      if (G.tut && p.eu) G.tut.toque(ch.tipo, Math.abs(joyX()) > 0.3, p.ultTq);
    }
    // (8.21.0) a hora do golpe na gravação (o replay começa um pouco antes dela)
    function marcaGolpe() { if (P.rec) { G.tGolpeA = G.tGolpe; G.tGolpe = P.rec.agora; } }
    // a janela do acerto, em segundos antes do toque: o anel fica verde exatamente nela (a dificuldade aumenta ou aperta)
    const JP = [0.22, 0.55, 0.11]; function janelaPerf() { const h = 0.165 * G.D.jan; JP[0] = Math.max(0.15, 0.37 - h); JP[1] = 0.385 + h; JP[2] = JP[0] * 0.5; return JP; }
    // o golpe do jogador: o tipo do botão, o tempo do toque (o anel) e a mira do joystick
    function golpeEu(p, pl, vin) {
      const a = p.arm, t0 = a ? a.tipo : 'bater', lead = pl.t - (a ? a.t0 : pl.t), jx = joyX(), jz = joyZ();
      const J = janelaPerf(), tq = lead > 1.2 ? 'cedo' : lead >= J[0] && lead <= J[1] ? 'perfeito' : lead >= J[2] ? 'bom' : 'atrasado';
      let tipo = pl.smash ? 'smash' : pl.q === 0 && t0 !== 'balao' ? (t0 === 'corte' && jz > 0.5 ? 'curta' : 'voleio') : t0 === 'bater' ? 'top' : t0 === 'corte' ? (jz > 0.5 ? 'curta' : 'corte') : 'balao';
      const W = (G.duplas ? W_D : W_S) - 0.55, B = G.bola;
      let tx = Math.abs(jx) > 0.3 ? G.Lu * jx * W : clamp(-B.x * 0.75, -W + 0.4, W - 0.4);
      let d = jz < -0.35 ? L_BASE - 1.0 : jz > 0.35 ? 5.0 : L_BASE - 2.3;
      if (tipo === 'curta') d = rnd(1.5, 2.4); else if (tipo === 'balao') d = L_BASE - 1.4; else if (tipo === 'smash') d = jz > 0.35 ? 6 : L_BASE - 2.2;
      else if (tipo === 'voleio' && jz > 0.35) { d = 3.6; tx = Math.sign(tx || 1) * W; }
      if (jz > 0.35 && tipo === 'top') tx = Math.sign(tx || -B.x || 1) * W;   // curto e com ângulo
      const Pm = PARAM[tipo]; let vh = Pm.vh(p.b), sig = Pm.sig * fHab(p, tipo) * pressao(vin, p) * (tq === 'perfeito' ? 0.52 : tq === 'bom' ? 0.85 : tq === 'cedo' ? 1.0 : 1.85);
      if (tq === 'perfeito') vh *= 1.1; else if (tq === 'atrasado') { vh *= 0.85; tx += G.lado[p.time] * (pl.fore ? p.mao : -p.mao) * 1.1; }   // atrasado: a bola sai torta para o lado do golpe
      if (tq === 'perfeito') { aviso(TX.ePerfeito, '#4fd08a', false, 0.8); som('clique', 'perfeito'); } else if (tq === 'atrasado') aviso(TX.eAtrasado, '#ff8a6a', false, 0.8); else if (G.tut && lead > J[1]) aviso(TX.uCedo, '#f2c230', false, 1);
      p.ultTq = tq; p.ultArm = t0;
      return { tipo, tx, tz: d, vh, s: Pm.s, folga: Pm.folga, sig };
    }
    // o golpe da IA: o tipo pela situação e o alvo longe de quem está do outro lado, com a margem das linhas do nível
    function golpeIA(p, pl, vin) {
      const B = G.bola, team = p.time, so = -G.lado[team], opp = G.times[1 - team], b = p.b, C = CC;
      const oppRede = opp.some((o) => Math.abs(o.z) < 7), oppFundo = opp.every((o) => Math.abs(o.z) > 10.4), r = Math.random();
      const longe = !pl.ok || Math.hypot(B.x - p.x, B.z - p.z) > 1.15;
      let tipo;
      if (pl.smash) tipo = 'smash';
      else if (pl.q === 0) tipo = Math.random() < 0.12 && b.estilo === 'cortador' ? 'curta' : 'voleio';
      else if (oppRede && r < (b.estilo === 'cortador' ? 0.38 : 0.24)) tipo = 'balao';
      else if (longe || C.y < 0.35) tipo = Math.random() < 0.55 ? 'corte' : 'balao';
      else if (oppFundo && Math.abs(C.z) < 9 && r < (b.estilo === 'cortador' ? 0.16 : 0.06)) tipo = 'curta';
      else if (b.estilo === 'cortador' && r < 0.4) tipo = 'corte';
      else tipo = 'top';
      const W = G.duplas ? W_D : W_S, mg = clamp(1.3 - b.gol * 0.09 - b.men * 0.03, 0.35, 1.1);
      let d;
      if (tipo === 'curta') d = rnd(1.4, 2.5); else if (tipo === 'balao') d = L_BASE - mg - 0.5; else if (tipo === 'smash') d = rnd(5.5, L_BASE - mg - 0.5);
      else if (tipo === 'voleio') d = Math.random() < 0.5 ? L_BASE - mg - 1.2 : rnd(3.3, 5.2);
      else d = L_BASE - mg - rnd(0.3, 1.8);
      const atk = tipo === 'top' && Math.abs(C.z) < L_BASE - 2.4 && C.y > 0.55 && C.y < 1.5;   // bola curta e boa: ataca
      if (oppRede && tipo === 'top') d = rnd(5.5, 8.5);                    // a passada: baixa e funda o bastante
      const tz = so * d; let bx = 0, bs = -1e9;
      for (const x of [-(W - mg), -(W - mg) * 0.5, 0, (W - mg) * 0.5, W - mg]) {
        let dm = 1e9; for (const o of opp) dm = Math.min(dm, Math.hypot(o.x - x, o.z - tz));
        const cruz = Math.sign(x) === -Math.sign(C.x || 1) ? 0.9 : 0, sc = dm * (0.6 + b.men * 0.06) + cruz + Math.random() * 1.4 - (Math.abs(x) > W - mg - 0.1 ? 0.5 : 0);
        if (sc > bs) { bs = sc; bx = x; }
      }
      const Pm = PARAM[tipo]; let vh = Pm.vh(b); if (atk) vh += 3;
      const sig = Pm.sig * fHab(p, tipo) * pressao(vin, p) * (atk ? 1.12 : 1);
      return { tipo, tx: bx, tz: d, vh, s: Pm.s, folga: Pm.folga, sig };
    }

    // ---------------------------------------------------------------- o passo da física e as regras
    function passoFisico(dt) {
      G.tf += dt; const B = G.bola;
      if (G.estado === 'saque') { tickSaque(dt); return; }
      if (!B.viva) return;
      const ev = passoBola(B, dt, G.piso, EV);
      if (ev.tipo === 'quique') aoQuicar(ev);
      else if (ev.tipo === 'rede') { som('trave', 4); }
      else if (ev.tipo === 'fita') { som('trave', 3); if (!B.morta && G.estado === 'rali') { torcidaPonto(-1, false, true); depoisDoToque(true); } }
      if (B.morta || G.estado !== 'rali') { if (Math.abs(B.z) > 40 || B.y < -2) B.viva = false; return; }
      for (let t = 0; t < 2; t++) { const pl = G.plano[t]; if (pl && !pl.feito && G.tf >= pl.t - 1e-9) tentarContato(pl); }
      // a bola no corpo de quem está do outro lado (antes de quicar)
      if (B.q === 0 && !B.saque && B.ult >= 0 && B.z * G.lado[1 - B.ult] > 0.3 && B.y < 1.8) {
        for (const p of G.times[1 - B.ult]) { if (p.golpe && p.golpe.t < p.golpe.tc + 0.05) continue; if (Math.abs(B.x - p.x) < 0.24 && Math.abs(B.z - p.z) < 0.24) { ponto(B.ult, 'corpo', B.uP); return; } }
      }
      if (G.tf - (G.tToque || 0) > 7) ponto(1 - B.ult, 'fora', B.uP);        // (a trava: a bola sem ninguém tocar por muito tempo)
    }
    function aoQuicar(ev) {
      const B = G.bola; marcaNoChao(ev.x, ev.z, B.vx, B.vz); G.quique = { x: ev.x, z: ev.z }; if (B.q === 1 && P.rec) G.tQuique = P.rec.agora;   // (8.21.0) o desenho mostra a bola NO ponto do quique naquele quadro (antes ela pulava até meio metro)
      som('quique', clamp(Math.abs(B.vy) / 8, 0.15, 0.7));
      if (B.morta || G.estado !== 'rali') return;
      const side = ev.z > 0 ? 1 : -1, ult = B.ult, rt = 1 - ult;
      if (B.q === 1) {
        G.chamada = null;
        if (side === G.lado[ult]) { if (B.saque) return faltaSaque('rede'); return ponto(rt, 'rede', B.uP); }   // não passou da rede
        const area = B.saque ? G.box : 0, dup = G.duplas && !B.saque, mg = folgaLinha(ev.x, ev.z, dup, area, B.vx, B.vz), real = mg >= 0;
        if (G.tut) { G.tut.caiu(real, ult); return; }
        let dito = real; if (Math.abs(mg) < 0.035 && Math.random() < 0.3) dito = !real;   // o juiz de linha erra de vez em quando (só em bola de milímetros)
        // (8.21.0) c = a FICHA desta bola: a janela do desafio, a IA e o replay guardam a ficha, e não "a última bola rente" (que outra bola trocava no meio)
        const c = Math.abs(mg) < 0.1 ? (G.chamada = { x: ev.x, z: ev.z, real, dito, mg, ult, quem: B.uP, saque: B.saque, nSaque: B.nSaque, recOk: !!(G.plano[rt] && G.plano[rt].ok), vx: B.vx, vz: B.vz, tipo: B.tipo }) : null;
        if (B.saque && B.fita && dito) { aviso(TX.eLet, '#f2c230'); B.morta = true; G.estado = 'let'; G.tEst = 0; return; }
        if (!dito) { if (B.saque) return faltaSaque('fora', c); if (Math.abs(mg) < 0.25) torcidaPonto(-1, false, true); return ponto(rt, 'fora', B.uP, c); }
        if (c) abrirJanela(c, rt);                                        // a bola foi dada como boa, rente à linha: quem recebe pode desafiar
      } else if (B.q >= 2) {
        if (G.tut) { G.tut.passou(ult); return; }
        if (side !== G.lado[ult]) return ponto(ult, B.saque ? 'ace' : 'winner', B.uP, G.chamada);
        return ponto(rt, 'rede', B.uP);
      }
    }
    function faltaSaque(motivo, c) {
      const s = G.sac, B = G.bola; if (G.tut) { G.tut.caiu(false, B.ult); return; } B.morta = true;
      G.faltas = (G.faltas | 0) + 1;
      if (B.nSaque === 1) { aviso(motivo === 'rede' ? TX.eRede : TX.eFalta, '#ff8a6a'); B.nSaque = 2; G.estado = 'falta'; G.tEst = 0; if (c) abrirJanela(c, s.time); return; }
      ponto(1 - s.time, 'dupla', s, c);
    }
    // o ponto: estatística, o placar, as faixas, as reações e a torcida
    function ponto(t, motivo, quem, c) {
      if (G.tut) { G.tut.passou(1 - t); return; }
      if (G.estado === 'ponto' || G.estado === 'fim' || G.estado === 'troca') return;
      const B = G.bola; B.morta = true; G.estado = 'ponto'; G.tEst = 0;
      const tbAntes = G.P.tb, sacT = G.sac ? G.sac.time : 0, perdeu = 1 - t;
      if (G.janela && G.janela.time === t) G.janela = null; if (G.iaDes && G.iaDes.time === t) G.iaDes = null;   // (quem ganhou o ponto não tem o que desafiar)
      G.pAntes = { P: JSON.parse(JSON.stringify(G.P)), ps: G.jog.map((p) => Object.assign({}, p.ps)), pontos: G.pontos, raliMax: G.raliMax }; G.pAntes.P.f = G.P.f;   // (o desafio pode desfazer o ponto: o placar e os números de cada um)
      G.raliMax = Math.max(G.raliMax, G.rali); G.pontos++;
      if (motivo === 'ace' && quem) quem.ps.aces++;
      if (motivo === 'dupla' && quem) quem.ps.df++;
      if ((motivo === 'winner' || motivo === 'corpo') && quem) quem.ps.win++;
      if ((motivo === 'fora' || motivo === 'rede') && quem && quem.time === perdeu) quem.ps.err++;
      for (const p of G.times[t]) p.ps.pts++;
      const res = marcarPonto(G.P, t);
      G.pt = { t: 0, venc: t, motivo, res, tbAntes, dur: res === 'ponto' ? 2.0 : res === 'game' ? 2.8 : 3.4, falou: false, c: c || null, quem, rep: false };
      B.nSaque = 1;
      // a faixa grande é só das jogadas grandes; o resto vai na linha pequena embaixo do placar
      const rec = G.times[perdeu], naRede = rec.some((q) => Math.abs(q.z) < 6.5), big = motivo === 'ace' || motivo === 'winner' || motivo === 'corpo';
      if (motivo === 'ace') faixaEv(TX.eAce, '#f2c230', fmt(T(TX.kmh), G.kmh));
      else if (motivo === 'winner') { const k = B.tipo === 'smash' ? TX.eSmash : B.tipo === 'curta' ? TX.eCurta : B.tipo === 'balao' ? TX.eBalaoW : naRede ? TX.ePassada : c && c.real && c.mg < 0.12 ? TX.eLinha : TX.eWinner; if (G.rali >= 10) faixaEv(k, '#f2c230', fmt(T(TX.eRali), G.rali)); else if (B.tipo === 'smash' || G.rali >= 5 || c) faixaEv(k, '#f2c230'); else aviso(k, '#f2c230'); }
      else if (motivo === 'corpo') faixaEv(TX.eCorpo, '#f2b050');
      else aviso(motivo === 'dupla' ? TX.eDupla : motivo === 'fora' ? TX.eFora : TX.eRede, '#ff8a6a');
      // o placar falado pelo juiz (depois do aviso do lance)
      const nomeV = nomeCurto(t);
      G.pt.placar = res === 'game' ? fmt(T(TX.eGame), nomeV.toUpperCase()) : res === 'set' ? fmt(T(TX.eSet), nomeV.toUpperCase()) : res === 'partida' ? '' : textoPonto(sacT);
      if (res === 'game' && sacT !== t && !tbAntes) G.pt.quebra = true;
      // as reações (quem ganhou vibra, quem perdeu lamenta), a torcida e as falas
      const forte = big || G.rali >= 8 || res !== 'ponto';
      for (const p of G.times[t]) { p.comemora = forte ? 1.7 : 1.0; p.gesto = res === 'set' || res === 'partida' || (forte && Math.random() < 0.4) ? 'bracos' : 'punho'; p.triste = 0; }
      for (const p of G.times[perdeu]) { p.triste = forte ? 1.5 : 0.9; p.comemora = 0; p.gesto = Math.random() < 0.5 ? 'cabeca' : 'olha'; }
      if (B.fita && B.ult === t && motivo === 'winner' && B.uP) { B.uP.gesto = 'desculpa'; falar(B.uP, 'fita', true); }
      torcidaPonto(t, forte, false);
      if (forte) { tremer(0.06 + (res !== 'ponto' ? 0.06 : 0)); }
      reacaoFalada(t, motivo, quem, res);
      if (res === 'partida') { som('apitoFinal'); flash('#ffe68c', 0.4); torcidaPonto(-1, true, false); }
      else if (res === 'set') { som('palmas', 0.8, 3); flash('#ffe68c', 0.28); if (P.tor) P.tor.onda(); }
      if (c && !c.dito && c.ult === perdeu) abrirJanela(c, perdeu);          // a bola dada como fora, rente: quem bateu pode desafiar
      else if (c && c.dito && c.ult === t && !G.janela && !c.usada) abrirJanela(c, perdeu, 2.2);   // (e a boa que decidiu o ponto: quem levou ainda tem um instante)
      // o replay: só nas jogadas que valem a pena, e nunca em seguida
      const vale = big && (motivo === 'ace' || B.tipo === 'smash' || G.rali >= 6 || (c && c.mg < 0.12) || res !== 'ponto');
      G.pt.rep = !!(vale && P.rec && G.tQuique > G.tGolpe - 0.01 && (res === 'partida' || (G.tR - G.ultRep > 32 && Math.random() < 0.8)));
    }
    function textoPonto(sacT) {
      const tx = textoGame(G.P, sacT);
      if (tx === 'iguais') return T(TX.eIguais);
      if (tx.indexOf('vant') === 0) return fmt(T(TX.eVant), nomeCurto(+tx.slice(4)).toUpperCase());
      return tx;
    }
    function reacaoFalada(t, motivo, quem, res) {
      const perdeu = 1 - t, vencs = G.times[t].filter((q) => !q.euReal), perds = G.times[perdeu].filter((q) => !q.euReal), eu = G.eu;
      const parc = eu ? G.times[eu.time].find((q) => q !== eu) : null;
      if (res === 'set') { const q = vencs[0]; if (q) falar(q, 'setG', true, nomeJog()); return; }
      if (res === 'partida') return;
      if (G.pt.quebra && vencs.length && Math.random() < 0.7) { falar(pk(vencs), 'breakG', true, nomeJog()); return; }
      if (G.rali >= 10 && vencs.length) { falar(pk(vencs), 'rali', true, nomeJog()); return; }
      if (parc && eu) {                                                 // o parceiro conversa com o jogador
        if (t === eu.time && quem === eu && (motivo === 'winner' || motivo === 'ace' || motivo === 'corpo') && Math.random() < 0.55) { falar(parc, 'parcBom', true, nomeJog()); return; }
        if (t !== eu.time && quem === eu && (motivo === 'fora' || motivo === 'rede' || motivo === 'dupla') && Math.random() < 0.55) { falar(parc, 'parcErro', true, nomeJog()); return; }
      }
      if (motivo === 'ace' && quem && !quem.euReal) { falar(quem, 'ace', false, nomeJog()); return; }
      if (motivo === 'ace' && perds.length) { falar(pk(perds), 'aceSofre', false, nomeJog()); return; }
      if (motivo === 'dupla' && quem && !quem.euReal) { falar(quem, 'dupla', false, nomeJog()); return; }
      if (quem && !quem.euReal && quem.time === perdeu && (motivo === 'fora' || motivo === 'rede') && Math.random() < 0.45) { falar(quem, 'erro', false, nomeJog()); return; }
      if (quem && !quem.euReal && quem.time === t && Math.random() < 0.4) { falar(quem, B_SMASH() ? 'smash' : 'ponto', false, nomeJog()); return; }
      if (perds.length && Math.random() < 0.22) falar(pk(perds), 'perde', false, nomeJog());
      const q = perds.concat(vencs).find((x) => x.fol < 0.3 && G.t - (x.tCans || -99) > 30); if (q) { q.tCans = G.t; falar(q, 'cansado', false, nomeJog()); }
    }
    const B_SMASH = () => G.bola.tipo === 'smash';
    // o próximo ponto: o game, o set, a troca de lado
    function proximoPonto() {
      const pt = G.pt, res = pt.res, sets = G.P.sets;
      if (res === 'partida') return fimDaPartida();
      let troca = false;
      if (res === 'game') {
        G.iSaque++; const S0 = sets[sets.length - 1]; if ((S0[0] + S0[1]) % 2 === 1) troca = true;
        if (G.P.tb) { G.iTB = G.iSaque; faixaEv(TX.eTB, '#f2c230'); G.desafios[0]++; G.desafios[1]++; }
      } else if (res === 'set') {
        if (pt.tbAntes) G.iSaque = G.iTB + 1; else G.iSaque++;
        const Sf = sets[sets.length - 2]; if ((Sf[0] + Sf[1]) % 2 === 1 || pt.tbAntes) troca = true;
        G.desafios = [3, 3];
        if (G.P.tb) { G.iTB = G.iSaque; G.desafios = [4, 4]; faixaEv(TX.eSTB, '#f2c230'); }
      } else if (G.P.tb && ptsTB() > 0 && ptsTB() % 6 === 0) troca = true;
      for (const p of G.jog) p.fol = Math.min(1, p.fol + 0.012);
      if (troca) return trocarLados(res === 'set');
      prepararPonto();
    }
    function trocarLados(longo) {
      G.estado = 'troca'; G.tEst = 0; G.tr = { t: 0, dur: longo ? 1.7 : 1.15, virou: false }; G.trocas++;
      aviso(TX.eTroca, '#c9ced4');
      try { api.preto(true, 260); } catch (e) { /* ok */ }
      for (const p of G.jog) p.fol = Math.min(1, p.fol + (longo ? 0.2 : 0.1));
    }
    function tickTroca(dt) {
      const tr = G.tr; tr.t += dt;
      if (!tr.virou && tr.t > 0.32) {
        tr.virou = true; G.lado = [-G.lado[0], -G.lado[1]]; G.Lu = G.lado[G.eu ? G.eu.time : 0]; P.cx = null;
        prepararPonto(); G.estado = 'troca';
        for (const p of G.jog) { p.x = p.alvo.x; p.z = p.alvo.z; p.vx = p.vz = 0; p.yaw = G.lado[p.time] * Math.PI / 2; }
        const s = G.sac; maoLivre(s, V); G.bola.x = V.x; G.bola.y = V.y; G.bola.z = V.z;
        for (const m of P.marcas) m.visible = false;                      // (o saibro é varrido na troca)
      }
      if (tr.virou && tr.t > tr.dur) { try { api.preto(false, 320); } catch (e) { /* ok */ } G.estado = 'prep'; G.tEst = 1.9; if (tr.mp != null && !G.viuMP) { G.viuMP = true; cenaMatchPoint(tr.mp); } }   // (a cena só entra depois que a tela acende)
    }
    // ---------------------------------------------------------------- AS CENAS (8.21.0, pedido do Herick: "além de não terem cenas especiais")
    //   uma cena é uma lista de planos { dur, cam(k, t), tit, sub, entra(), quadro(k, t), replay }: tocar na tela passa ao próximo e PULAR corta tudo.
    //   A câmera só troca com a bola PARADA (ou no replay, que é a gravação do que aconteceu): ninguém perde a bola de vista no meio do ponto.
    function abrirCena(planos, fim) { fecharCena(); G.cena = { planos, i: -1, t: 0, fim }; planoCena(0); }
    function planoCena(i) {
      const c = G && G.cena; if (!c) return; const q = c.planos[i]; if (!q) return terminarCena(); c.i = i; c.t = 0; c.q = q; if (q.entra) q.entra(); legendaCena(q.tit, q.sub);
    }
    function legendaCena(tit, sub) { const c = G.cena; if (P.hud && c) P.hud.cena({ tit, sub, replay: !!c.q.replay, aoToque: () => planoCena(c.i + 1), aoPular: terminarCena }); }
    function fecharCena() { if (!G || !G.cena) return; G.cena = null; if (P.hud) P.hud.cena(null); P.cx = null; if (P.moeda) P.moeda.visible = false; }
    function terminarCena() { const c = G && G.cena; if (!c) return; fecharCena(); if (c.fim) c.fim(); }
    function tickCena(dtR) { const c = G.cena; c.t += dtR; const q = c.q; if (q.quadro) q.quadro(Math.min(1, c.t / q.dur), c.t); if (G && G.cena === c && c.q === q && c.t >= q.dur) planoCena(c.i + 1); }
    const CQ = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 }, suave = (k) => k * k * (3 - 2 * k);
    const cam6 = (px, py, pz, tx, ty, tz) => { CQ.px = X0 + px; CQ.py = py; CQ.pz = pz; CQ.tx = X0 + tx; CQ.ty = ty; CQ.tz = tz; return CQ; };
    const posto = (p, x, z, yaw) => { p.x = p.alvo.x = x; p.z = p.alvo.z = z; p.vx = p.vz = 0; if (yaw != null) p.yaw = yaw; };
    const nomeLugar = () => T(TX[G.cfg.loc] || TX.complexo);
    // 1. a entrada: o lugar visto do alto, os adversários e o sorteio na rede
    function cenaEntrada(fim) {
      const l = G.Lu, nos = G.times[timeEu()], eles = G.times[1 - timeEu()], naRede = () => { nos.forEach((p, i) => posto(p, (i ? 1.1 : -0.35) * l, l * 1.15, l * Math.PI / 2)); eles.forEach((p, i) => posto(p, (i ? -1.1 : 0.35) * l, -l * 1.15, -l * Math.PI / 2)); };
      G.estado = 'entrada'; naRede(); const nv = (p) => fmt(T(TX.nivelL), String(nivelDe(p.b)).replace('.', ',')) + ' · ' + T(ESTILO_TX[p.b.estilo] || ESTILO_TX.fundo);
      abrirCena([{ dur: 3.4, tit: nomeLugar(), sub: T(G.duplas ? TX.duplas : TX.simples) + ' · ' + T(Quadras.TX[G.D.id]) + ' · ' + T(TX[G.cfg.fmt] || TX.rapida), cam: (k) => { const e = suave(k), a = 0.9 - e * 0.65; return cam6(Math.sin(a) * (27 - e * 7), 15 - e * 6.5, l * Math.cos(a) * (31 - e * 9), 0, 1.4, -l * 3); } },
        { dur: 2.6, tit: eles.map((p) => p.nome).join(T(TX.e)), sub: eles.length === 1 ? nv(eles[0]) : eles.map((p) => fmt(T(TX.nivelL), String(nivelDe(p.b)).replace('.', ','))).join(' · '), entra: () => { eles.forEach((p, i) => { posto(p, (eles.length > 1 ? (i ? -0.75 : 0.75) : 0), -l * 6, -l * Math.PI / 2); }); const q = eles.find((x) => x.amigo) || eles[0]; falar(q, 'inicio', true, nomeJog()); }, cam: (k) => cam6(0.9 - k * 0.5, 1.6, -l * (6 - 3.1 - eles.length * 0.5), 0, 1.25, -l * 6) },
        { dur: 3.0, tit: T(TX.sorteio), sub: ' ', entra: () => { naRede(); G.moedaOk = false; if (P.hud) P.hud.calar(); som('clique', 'ok'); },
          quadro: (k, t) => { const M = P.moeda; if (!M) return; M.visible = true; const u = Math.min(1, t / 1.35); M.position.set(0, 1.25 + Math.sin(u * Math.PI) * 1.15 - (u >= 1 ? 0.0 : 0), 0); M.rotation.x = u < 1 ? t * 24 : Math.PI / 2; if (u >= 1 && !G.moedaOk) { G.moedaOk = true; legendaCena(T(TX.sorteio), fmt(T(TX.sacaPrim), nomeCurto(G.sorteio))); som('clique', 'ok'); } }, cam: (k) => cam6(4.2 - k * 0.5, 1.75, l * 0.5, 0, 1.4, 0) }],
      () => { naRede(); for (const p of G.jog) { p.x = p.k ? -1.8 : 1.4; p.z = G.lado[p.time] * (L_BASE - 2.2); } fim(); });
    }
    // 2. o match point (uma vez por partida): quem está a um ponto da vitória, de perto, e a torcida em pé
    function cenaMatchPoint(t) {
      const s = G.sac, r0 = G.rec, L = s.time === t ? [s, r0] : [r0, s]; if (P.tor) P.tor.vibrar(-1, 0.5, 2.5); som('torcida', 0.35);
      for (const p of G.jog) posto(p, p.alvo.x, p.alvo.z, G.lado[p.time] * Math.PI / 2);
      abrirCena(L.map((p, i) => ({ dur: i ? 1.6 : 2.0, tit: T(TX.eMatchP), sub: p.euReal ? nomeJog() : p.nome, cam: (k) => { const l = G.lado[p.time], q = i ? 1 : -1; return cam6(p.x + q * (1.3 - k * 0.3), 1.6, p.z - l * (3.2 - k * 0.35), p.x, 1.3, p.z); } })), null);
    }
    // 3. o replay: a gravação dos últimos segundos, de outro ângulo e em câmera lenta. Mostra a bola de verdade: o mesmo caminho, o mesmo quique
    function cenaReplay(fim) {
      const R = P.rec, B = G.bola, q = G.quique || { x: B.x, z: B.z }, aAce = G.pt && G.pt.motivo === 'ace', t0 = Math.max(R.desde(), G.tGolpe - (aAce ? 0.75 : 0.6)), t1 = Math.min(R.ate(), G.tQuique + 0.5), VEL = 0.42; if (t1 - t0 < 0.35) return fim();
      G.ultRep = G.tR; const vis = G.quiqueRep || q, sx = vis.x >= 0 ? 1 : -1, lz = vis.z >= 0 ? 1 : -1, smash = B.tipo === 'smash', quem = G.pt && G.pt.quem, F = { x: 0, y: 1, z: 0, ok: false };
      const segue = (a) => { const b = P.repB || F; if (!F.ok) { F.x = b.x; F.y = b.y; F.z = b.z; F.ok = true; } F.x += (b.x - F.x) * a; F.y += (b.y - F.y) * a; F.z += (b.z - F.z) * a; }, tc = clamp(G.tGolpe + 0.16, t0 + 0.2, t1 - 0.3);
      if (!quem) return fim(); R.por(G.tGolpe); const hx = quem.m.raiz.position.x, hz = quem.m.raiz.position.z,   // (onde ele estava NO GOLPE, e não onde está agora)
        hl = G.lado[quem.time], planos = [];
      // 1º o golpe, de perto e de lado (quem bateu inteiro no quadro); 2º o quique, com a linha na frente. O tempo é o mesmo nos dois: nada é repetido nem pulado
      planos.push({ dur: (tc - t0) / VEL, replay: true, tit: '', sub: '', entra: () => { P.repB = R.por(t0); F.ok = false; }, quadro: (k) => { P.repB = R.por(t0 + (tc - t0) * k); }, cam: (k) => { segue(0.3); const s0 = hx > 0 ? -1 : 1; return cam6(hx + s0 * (4.2 - k * 0.4), 1.5 + (smash || aAce ? 0.5 : 0), hz - hl * (2.4 - k * 0.5), hx + (F.x - hx) * 0.2, smash || aAce ? 1.6 : 1.1, hz - hl * 0.3); } });
      if (!smash) planos.push({ dur: (t1 - tc) / VEL, replay: true, tit: '', sub: '', entra: () => { P.repB = R.por(tc); F.ok = false; }, quadro: (k) => { P.repB = R.por(tc + (t1 - tc) * k); }, cam: (k) => { segue(0.35); return cam6(vis.x + sx * 2.7, 1.25, vis.z + lz * 2.3, lerp(F.x, vis.x, 0.45 + k * 0.4), Math.max(0.12, F.y * 0.7), lerp(F.z, vis.z, 0.45 + k * 0.4)); } });
      else planos.push({ dur: (t1 - tc) / VEL, replay: true, tit: '', sub: '', entra: () => { F.ok = false; }, quadro: (k) => { P.repB = R.por(tc + (t1 - tc) * k); }, cam: () => { segue(0.35); return cam6(hx + (hx > 0 ? -6 : 6), 2.2, hl * 2.6, F.x * 0.7 + vis.x * 0.3, Math.max(0.4, F.y), F.z * 0.7 + vis.z * 0.3); } });
      abrirCena(planos,
      () => { P.repB = null; fim(); });
    }
    // 4. o fim: o vencedor comemora de perto, depois o aperto de mão na rede com o placar
    function fimDaPartida() {
      G.estado = 'fim'; G.tEst = 0; const v = G.P.fim, W = G.times[v], Q = G.times[1 - v], h = W.find((p) => p.euReal) || W[0], l = G.lado[v], meu = v === timeEu();
      G.fim = { t: 0, venc: v, ok: false }; G.bola.viva = false; const pla = G.P.sets.map((x) => x[v] + '-' + x[1 - v]).join('  ');
      const w = W.filter((q) => !q.euReal), p2 = Q.filter((q) => !q.euReal);
      abrirCena([{ dur: 3.6, tit: meu ? T(TX.campeao) : fmt(T(TX.perdeu), nomeTime(v)), sub: pla, entra: () => { W.forEach((p) => { p.comemora = 9; p.gesto = p === h && p.euReal ? 'joelhos' : 'bracos'; p.triste = 0; }); Q.forEach((p) => { p.triste = 9; p.gesto = 'cabeca'; p.comemora = 0; }); W.forEach((p, i) => posto(p, h.x * 0.5 + i * 1.3, l * 7.5, -l * Math.PI / 2 + Math.PI)); if (P.tor) { P.tor.vibrar(-1, 1, 5, true); P.tor.onda(); } som('palmas', 0.9, 4); },
          cam: (k) => { const a = -0.5 + k * 1.0; return cam6(h.x * 0.5 + Math.sin(a) * (4.4 - k), 1.35 + k * 0.5, l * 7.5 - l * Math.cos(a) * (4.4 - k), h.x * 0.5, 1.15, l * 7.5); } },
        { dur: 3.6, tit: T(TX.naRede), sub: pla, entra: () => { for (const p of G.jog) { p.comemora = p.triste = 0; p.gesto = ''; } G.fim.mao = true; const f = (L0, ld) => L0.forEach((p, i) => posto(p, (G.duplas ? (i ? -0.8 : 0.8) : 0) + ld * p.mao * 0.3, ld * 0.72, ld * Math.PI / 2)); f(G.times[0], G.lado[0]); f(G.times[1], G.lado[1]); const q = w.find((x) => x.amigo) || w[0], r0 = p2.find((x) => x.amigo) || p2[0]; if (q && (!r0 || Math.random() < 0.5)) falar(q, 'vitoria', true, nomeJog()); else if (r0) falar(r0, 'derrota', true, nomeJog()); },
          cam: (k) => cam6(4.6 - k * 0.7, 1.75, G.Lu * (1.2 - k * 0.8), 0, 1.2, 0) }],
      () => { if (G && !G.fim.ok) { G.fim.ok = true; if (G.resolver) G.resolver(resultadoG()); } });
    }
    function tickFim(dt) { G.fim.t += dt; }

    // ---------------------------------------------------------------- O TUTORIAL (8.21.0, pedido do Herick: só na primeira vez). Nada conta ponto
    function iniciarTutorial(fim) {
      const e = G.eu, l = G.lado[e.time], opp = G.times[1 - e.time][0], An = P.aneis, U0 = { ndx: 0, bons: 0, mira: 0, corte: 0, balao: 0, saque: 0, tent: 0, dar: false, sacar: false, esp: 0.8 }; G.tut = U0; G.estado = 'livre'; G.P = novoPlacar(G.P.f);
      posto(e, 0, l * (L_BASE - 0.6), l * Math.PI / 2); posto(opp, 0, -l * (L_BASE - 1), -l * Math.PI / 2); G.jog.forEach((p) => { if (p !== e && p !== opp) posto(p, (AX - 1.2) * (p.time ? 1 : -1), G.lado[p.time] * 9, G.lado[p.time] * Math.PI / 2); });
      const ALVOS = [[3.2, L_BASE - 2.6], [-3.2, L_BASE - 1], [0, L_BASE - 4.5]], livre = (t) => { G.estado = 'livre'; G.tEst = 0; U0.esp = t; G.bola.morta = true; G.plano = [null, null]; e.arm = null; };
      U0.toque = (tipo, mira, tq) => { tipo = e.ultArm || tipo; if (tq !== 'atrasado') U0.bons++; if (mira) U0.mira++; if (tipo === 'corte') U0.corte++; if (tipo === 'balao') U0.balao++; };
      U0.caiu = (ok, ult) => { if (ult !== e.time) return; aviso(ok ? TX.uEntrou : TX.eFora, ok ? '#4fd08a' : '#ff8a6a'); if (U0.sacar) { U0.tent++; if (ok) U0.saque++; } livre(1.0); };
      U0.passou = (ult) => { if (ult !== e.time && U0.dar) aviso(TX.uPerdeu, '#f2c230', false, 2); if (U0.sacar) U0.tent++; livre(0.9); };
      U0.tick = (dt) => {                                                   // quem alimenta: o outro lado manda uma bola fácil por vez
        if (G.estado !== 'livre') return; U0.esp -= dt; if (U0.esp > 0) return;
        if (U0.sacar) { G.bola.nSaque = 1; prepararPonto(); posto(opp, opp.alvo.x, opp.alvo.z); posto(e, e.alvo.x, e.alvo.z); return; }
        if (!U0.dar) return; const B = G.bola; CC.x = opp.x; CC.y = 1.0; CC.z = opp.z + l * 0.5; TT.x = clamp(e.x + (Math.random() < 0.5 ? -1 : 1) * rnd(0.9, 1.7), -3.2, 3.2); TT.z = l * (L_BASE - 3.4); resolverTiro(CC, TT, 12.5, 0.2, 1.1, SOL);
        B.x = CC.x; B.y = CC.y; B.z = CC.z; B.vx = SOL.vx; B.vy = SOL.vy; B.vz = SOL.vz; B.s = 0.2; B.q = 0; B.rede = B.fita = false; B.viva = true; B.morta = false; B.saque = false; B.ult = opp.time; B.uP = opp; B.tipo = 'top'; G.rali = 1; G.estado = 'rali'; G.tEst = 0; G.tToque = G.tf; opp.golpe = { tipo: 'dir', t: T_SW, tc: T_SW, dur: 0.5 }; som('raquete', 0.4); depoisDoToque();
      };
      const b = (k) => () => P.hud && P.hud.bt[k];
      const passos = [
        { ico: 'andar', t: TX.u1, d: TX.u1d, alvo: () => P.hud.joy, entra: () => { U0.ndx = 0; }, feito: () => { const q = ALVOS[U0.ndx]; if (q) { An.saque.visible = true; An.saque.position.set(q[0], 0.02, l * q[1]); if (Math.hypot(e.x - q[0], e.z - l * q[1]) < 0.75) { U0.ndx++; som('clique', 'ok'); } } return U0.ndx / 3; }, sai: () => { if (An.saque) An.saque.visible = false; } },
        { ico: 'raquete', t: TX.u2, d: TX.u2d, alvo: b('b1'), entra: () => { U0.dar = true; U0.bons = 0; U0.esp = 0.9; }, feito: () => U0.bons / 3 },
        { ico: 'alvo', t: TX.u3, d: TX.u3d, alvo: () => P.hud.joy, entra: () => { U0.mira = 0; }, feito: () => U0.mira / 2 },
        { ico: 'corte', t: TX.u4, d: TX.u4d, alvo: () => P.hud.bt[U0.corte ? 'b3' : 'b2'], entra: () => { U0.corte = U0.balao = 0; }, feito: () => (Math.min(1, U0.corte) + Math.min(1, U0.balao)) / 2 },
        { ico: 'sacar', t: TX.u5, d: TX.u5d, alvo: b('b1'), entra: () => { U0.dar = false; U0.sacar = true; U0.saque = U0.tent = 0; if (G.estado !== 'rali') livre(0.4); }, feito: () => (U0.saque || U0.tent >= 5 ? 1 : 0) },
        { ico: 'olho', t: TX.u6, d: TX.u6d, entra: () => { U0.sacar = false; livre(99); } }];
      Quadras.tutorial(P.hud, passos, (pulou) => { if (!G) return; G.tut = null; G.estado = 'entrada'; G.rali = 0; G.pontos = 0; G.raliMax = 0; G.bola.viva = false; G.bola.nSaque = 1; e.fol = 1; e.arm = e.golpe = e.lanc = null; if (G.cfg.aoTutorial) try { G.cfg.aoTutorial(); } catch (er) { /* ok */ } if (!pulou) aviso(TX.uValendo, '#f2c230'); fim(); });
    }

    // ---------------------------------------------------------------- O DESAFIO (o olho de águia no piso duro; a marca no saibro)
    //   abrirJanela(c, time, dur): c é a FICHA da bola. O botão do olho aparece por alguns segundos para o jogador; a IA decide sozinha.
    function abrirJanela(c, time, dur) {
      if (!c || c.usada || G.desafios[time] <= 0) return;
      if (G.eu && G.eu.eu && G.eu.time === time) { G.janela = { c, time, t: dur || 3.4 }; return; }
      if (G.eu && G.eu.time === time) return;                              // (o parceiro não desafia por você)
      const ch = c.real !== c.dito ? 0.62 : Math.abs(c.mg) < 0.04 ? 0.14 : 0;   // a IA desafia mais quando o juiz errou de verdade (ela "viu")
      if (Math.random() < ch) G.iaDes = { c, time, t: 0.6 };
    }
    function desafiar(time, c) {
      if (!c || c.usada || G.desafios[time] <= 0 || G.estado === 'olho' || G.estado === 'troca' || G.estado === 'fim') return;
      c.usada = true; G.janela = null; G.iaDes = null; const quem = G.times[time].find((q) => !q.euReal) || G.times[time][0];
      aviso(fmt(T(TX.eDesafiou), nomeCurto(time).toUpperCase()), '#f2c230', true);
      if (quem && !quem.euReal) falar(quem, 'desafio', true, nomeJog());
      const antes = G.estado; G.bola.morta = true; G.bola.viva = false; G.estado = 'olho'; G.tEst = 0;
      G.olho = { t: 0, time, c, antes, certo: c.real !== c.dito, mostrou: false }; if (P.hud) P.hud.cine(true);
      const mk = P.olho; if (mk) { mk.visible = false; mk.position.set(c.x, 0.009, c.z); mk.rotation.z = Math.atan2(c.vx || 0, c.vz || 1); mk.material.color.setHex(c.real ? 0x4fd08a : 0xe84f3a); } for (const m of P.marcas) if (Math.hypot(m.position.x - c.x, m.position.z - c.z) < 0.3) m.visible = false;
      G.cine = c;
    }
    // a câmera do desafio: desce até a marca, de cima, com a linha no quadro. A bola "cai" de novo pelo mesmo rumo e deixa a oval do tamanho exato
    function camOlho() { const O = G.olho, c = O.c, k = suave(clamp(O.t / 1.0, 0, 1)), sz = c.z > 0 ? 1 : -1, W = c.saque ? W_S : G.duplas ? W_D : W_S, L = c.saque ? L_SAQ : L_BASE, naLat = Math.abs(W - Math.abs(c.x)) < Math.abs(L - Math.abs(c.z)); const lx = naLat ? Math.sign(c.x) * W : c.x, lz = naLat ? c.z : sz * L; return cam6(lerp(c.x * 0.7, c.x, k) + 0.02, lerp(7, 1.15, k), c.z + G.Lu * lerp(5, 0.42, k), lerp(c.x, (c.x + lx) / 2, k), 0, lerp(c.z, (c.z + lz) / 2, k)); }
    function fimOlho() { G.cine = null; if (P.olho) P.olho.visible = false; if (P.hud) P.hud.cine(false); P.cx = null; }
    function tickOlho(dt) {
      const O = G.olho, c = O.c; O.t += dt;
      { const v = Math.hypot(c.vx, c.vz) || 1, q = clamp((O.t - 0.95) / 0.35, 0, 1.25), a = (q - 1) * 0.9; O.bx = c.x + c.vx / v * a; O.bz = c.z + c.vz / v * a; O.by = 0.05 + Math.abs(a) * 0.55; O.bv = O.t > 0.95 && q < 1.25; if (q >= 1 && P.olho) P.olho.visible = true; }
      if (O.t > 1.7 && !O.mostrou) { O.mostrou = true; const mm = Math.max(1, Math.round(Math.abs(c.mg) * 1000)); faixaEv(c.real ? TX.eDentro : TX.eForaD, c.real ? '#4fd08a' : '#ff6a50', fmt(T(c.real ? TX.porDentro : TX.porFora), mm)); som(c.real ? 'clique' : 'uuh', c.real ? 'perfeito' : 0.6); }
      if (O.t <= 3.9) return;
      const time = O.time; fimOlho(); if (!O.certo) G.desafios[time]--;
      aviso(O.certo ? TX.eDesafioOk : TX.eDesafioNao, O.certo ? '#4fd08a' : '#c9ced4'); G.chamada = null;
      if (!O.certo) {                                                      // a marcação fica: o que ela dizia vale
        if (O.antes === 'rali') { G.estado = 'rali'; ponto(c.ult, c.saque ? 'ace' : 'winner', c.quem); return; }   // (o rali parou pelo desafio e a bola era boa mesmo: o ponto é de quem bateu)
        if (O.antes === 'falta') { G.estado = 'falta'; G.tEst = 0.8; return; }
        G.estado = 'ponto'; G.tEst = 0; return;
      }
      if (O.antes === 'ponto') desfazerPonto(); G.estado = 'rali'; G.bola.nSaque = c.saque ? c.nSaque : 1;
      if (!c.dito) {                                                        // estava DENTRO e deram fora
        if (!c.recOk) { ponto(c.ult, c.saque ? 'ace' : 'winner', c.quem); return; }
        aviso(TX.eRepete, '#f2c230'); prepararPonto(); return;              // (quem recebia chegava na bola: repete)
      }
      if (c.saque) { if (c.nSaque === 1) { G.bola.nSaque = 2; prepararPonto(); } else ponto(1 - c.ult, 'dupla', c.quem); return; }   // estava FORA e deram boa: no saque é falta, não ponto
      ponto(1 - c.ult, 'fora', c.quem);
    }
    // o desafio virou um ponto já marcado: volta o placar e os números como estavam antes dele
    function desfazerPonto() { const a = G.pAntes; if (a) { G.P = a.P; G.jog.forEach((p, i) => { p.ps = a.ps[i]; }); G.pontos = a.pontos; G.raliMax = a.raliMax; G.pAntes = null; } G.pt = null; if (P.hud) P.hud.cache.pl = -1; }   // (o placar da tela sempre redesenha: o ponto pode ter trocado de dono)

    // ================================================================ 6. AS FALAS, AS FAIXAS, OS EFEITOS E AS CENAS
    const falaDe = (p, k) => { const A = p.amigo && FALA_AMIGO[p.amigo]; if (A && A[k]) return A[k]; const L = FALA[k]; if (!L) return null; return pk(L[p.est % 3] || L[0]); };
    function falar(p, k, forca, ...a) {
      if (!p || !P.set || !G) return; if (G.estado === 'rali') return; if (!forca && (G.tR - G.tBalao < 2.6 || G.tR - p.tFala < 7)) return;   // (8.21.0) ninguém conversa com a bola em jogo
      const L = falaDe(p, k); if (!L) return; G.tBalao = G.tR; p.tFala = G.tR;
      const femF = k === 'parcBom' || k === 'parcErro' ? fem() : p.f;        // a forma (masculino/feminino): de quem fala, ou de quem ouve quando é com o jogador
      if (P.hud) P.hud.falar(p.euReal ? nomeJog() : p.nome, p.time === timeEu() ? '#f2c230' : '#8fc0ff', fmtG(T(L), femF, ...a), () => P.hud && P.hud.ponto(P.set, p.x, 2.12, p.z));
    }
    // (8.21.0) a faixa grande (só nas jogadas grandes), o aviso pequeno embaixo do placar, o clarão e a tremida
    function faixaEv(k, cor, sub) { if (P.hud) P.hud.faixa(T(k), cor, sub); }
    function aviso(k, cor, cru, seg) { if (P.hud) P.hud.aviso(cru ? k : T(k), cor, seg); }
    function tremer(a) { P.shake = Math.max(P.shake || 0, a); }
    function flash(cor, op) { if (P.hud) P.hud.flash(cor, op); }
    // a marca da bola no chão (o saibro guarda a marca; no piso duro ela não aparece)
    function marcaNoChao(x, z, vx, vz) {
      if (!G || !P.marcas.length || Math.abs(x) > AX || Math.abs(z) > AZ) return;
      const m = P.marcas[P.iMarca]; P.iMarca = (P.iMarca + 1) % P.marcas.length;
      m.visible = true; m.position.set(x, 0.006, z); m.rotation.z = Math.atan2(vx || 0, vz || 1); m.userData.t = P.L.piso === 'saibro' ? 1e9 : P.L.piso === 'grama' ? 9 : 2.5;
    }
    // ================================================================ 7. OS CORPOS (as poses de cada golpe) E A CÂMERA
    //   Os braços: rotation.z levanta para a frente; rotation.x abre para o lado (no braço direito, negativo abre). O braço da raquete é o
    //   da mão boa (o canhoto usa o esquerdo, tudo espelhado). O giro do tronco vira o corpo todo (a raiz).
    function pose(p, dt) {
      const m = p.m, r = m.raiz, l = G.lado[p.time], sp = Math.hypot(p.vx, p.vz), s = p.mao, gp = p.golpe;
      const bR = s > 0 ? m.bracoD : m.bracoE, bL = s > 0 ? m.bracoE : m.bracoD, fora = (v) => -s * v, foraL = (v) => s * v;
      p.fase += dt * (2.4 + sp * 1.9);
      let zR = 0.45, xR = fora(0.15), cR = 0.75, zL = 0.6, xL = foraL(-0.2), cL = 1.0, joel = -0.32, coxa = 0.18, corpo = -0.12, yb = -0.03, giro = 0, cab = 0;
      if (sp > 0.3) { const k = clamp(sp / 5.5, 0.3, 1.05), sn = Math.sin(p.fase); m.pernaE.rotation.z = sn * k; m.pernaD.rotation.z = -sn * k; yb = Math.abs(Math.cos(p.fase)) * 0.045 * k - 0.02; joel = -0.2; coxa = 0.06; }
      else { m.pernaE.rotation.z = lerp(m.pernaE.rotation.z, 0, 0.3); m.pernaD.rotation.z = lerp(m.pernaD.rotation.z, 0, 0.3); }
      if (G.estado === 'prep' || G.estado === 'troca' || (G.estado === 'saque' && p !== G.sac)) { joel = -0.25; coxa = 0.12; }
      if (gp) {
        const t = gp.t, tc = gp.tc, u = t / tc, v = clamp((t - tc) / Math.max(0.1, gp.dur - tc), 0, 1), lerp3 = (a, b2, c2) => (t < tc ? lerp(a, b2, clamp(u, 0, 1)) : lerp(b2, c2, v));
        if (gp.tipo === 'dir') {                                          // a direita: os ombros viram, o braço atrás, o toque na frente do quadril (fora do corpo) e o fim por cima do outro ombro
          zR = lerp3(-0.35, gp.zc || 0.8, 2.0); xR = fora(lerp3(1.3, 1.15, -0.4)); cR = lerp3(0.6, 0.1, 1.4); giro = lerp3(-0.9, -0.1, 0.6) * s; zL = lerp3(1.1, 0.7, 0.5); xL = foraL(lerp3(-0.5, 0.2, 0.5)); cL = 0.9; joel = -0.45; coxa = 0.25; corpo = -0.15;
        } else if (gp.tipo === 'esq') {                                   // a esquerda (com as duas mãos): o ombro da raquete vira para a rede, o toque na frente do outro pé
          zR = lerp3(0.2, gp.zc || 0.75, 2.1); xR = fora(lerp3(-0.6, -0.35, 0.35)); cR = lerp3(0.6, 0.25, 0.9); giro = lerp3(1.0, 0.25, -0.4) * s; zL = lerp3(0.3, 0.75, 2.0); xL = foraL(lerp3(0.55, -0.1, -0.45)); cL = lerp3(0.7, 0.5, 0.9); joel = -0.45; coxa = 0.25; corpo = -0.12;
        } else if (gp.tipo === 'voleioD' || gp.tipo === 'voleioE') {      // o voleio: um soco curto, joelhos dobrados
          const dirV = gp.tipo === 'voleioD'; zR = lerp3(0.95, 1.35, 1.2); xR = fora(dirV ? lerp3(1.0, 0.55, 0.5) : lerp3(-0.5, 0.2, 0.3)); cR = lerp3(0.7, 0.2, 0.3); giro = (dirV ? -0.35 : 0.35) * s * (1 - clamp(v, 0, 1)); joel = -0.6; coxa = 0.32; yb -= 0.06; zL = 0.9; xL = foraL(0.3); cL = 0.6;
        } else if (gp.tipo === 'saque' || gp.tipo === 'smash') {          // o saque (e o smash): a bolinha sobe, o "troféu", a batida lá em cima e o corpo vem junto
          const ss = gp.tipo === 'smash';
          if (!ss && t < 0.35) { const k = t / 0.35; zL = lerp(0.5, 2.95, k); cL = 0.001; xL = foraL(0.3); zR = lerp(0.3, -0.4, k); xR = fora(0.5); cR = 0.3; }   // a bolinha sobe: o braço do lançamento estica, longe da cabeça
          else if (t < tc) { const k = clamp((t - (ss ? 0 : 0.35)) / (tc - (ss ? 0 : 0.35)), 0, 1); zL = 2.95; cL = 0.001; xL = foraL(0.3); zR = lerp(ss ? 1.8 : -0.4, 2.2, k); cR = lerp(0.3, 1.5, k); xR = fora(lerp(0.5, 1.0, k)); corpo = 0.2 * k; joel = -0.55 * k; coxa = 0.28 * k; giro = -0.6 * s * k; }   // o "troféu": o cotovelo no alto, a raquete acima do ombro
          else { const k = v; zR = lerp(3.0, 0.3, k); cR = lerp(0.05, 0.4, k); xR = fora(lerp(0.25, -0.5, k)); zL = lerp(2.6, 0.4, k); xL = foraL(0.3); cL = 0.3; corpo = lerp(0.1, -0.4, k); yb += Math.sin(Math.min(1, k * 2) * Math.PI) * 0.07; giro = lerp(0, 0.5, k) * s; }
        }
        if (gp.est && t < tc + 0.25) { const k = clamp(t / tc, 0, 1) * (t > tc ? 1 - (t - tc) / 0.25 : 1); corpo -= 0.3 * k; m.pernaE.rotation.z += 0.55 * k; m.pernaD.rotation.z -= 0.5 * k; joel -= 0.25 * k; yb -= 0.1 * k; }   // (8.21.0) a estirada: passada larga, o corpo se joga
        if (gp.vazio && t > tc) { cab = -0.2; }
      } else if (p.comemora > 0 && G.estado !== 'rali') {
        const sn = Math.sin(G.tR * 9);
        if (p.gesto === 'bracos') { zR = zL = 2.75; xR = fora(0.5); xL = foraL(0.5); cR = cL = 0.25; yb += Math.abs(sn) * 0.08; }
        else if (p.gesto === 'joelhos' && G.estado === 'fim' && G.fim && G.fim.t < 2.4) { zR = zL = 2.6; xR = fora(0.45); xL = foraL(0.45); cR = cL = 0.3; m.pernaE.rotation.z = m.pernaD.rotation.z = 1.35; joel = -1.55; coxa = 0; yb = -0.42; corpo = -0.15; }
        else if (p.gesto === 'desculpa') { zL = 2.6; cL = 0.25; xL = foraL(0.25); cab = -0.15; }
        else { zL = 1.3 + sn * 0.12; cL = 2.3; xL = foraL(0.15); zR = 0.5; joel = -0.45; coxa = 0.22; }   // o punho cerrado: "vamos!"
      } else if (p.triste > 0 && G.estado !== 'rali') {
        if (p.gesto === 'cabeca') { zR = zL = 2.25; cR = cL = 2.25; xR = fora(0.95); xL = foraL(0.95); cab = -0.15; }
        else { zR = 1.1; cR = 0.6; xR = fora(-0.2); cab = -0.35; corpo = -0.1; }   // olha a raquete
      } else if (p.fol < 0.28 && (G.estado === 'prep' || G.estado === 'ponto')) { corpo = -0.5; zR = zL = 0.55; cR = cL = 0.25; joel = -0.4; coxa = 0.3; yb -= 0.05; }   // as mãos no joelho
      else if (G.estado === 'fim' && G.fim && G.fim.mao && Math.hypot(p.x - p.alvo.x, p.z - p.alvo.z) < 0.3) { zL = 1.38; xL = foraL(-0.04); cL = 0.12; zR = 0.15; xR = fora(0.12); cR = 0.25; corpo = -0.1; }   // o aperto de mão na rede: com a mão livre, a raquete baixa na outra
      if (G.estado === 'saque' && p === G.sac && !gp) { zL = 0.85; cL = 0.95; xL = foraL(-0.25); zR = 0.6; xR = fora(0.35); cR = 0.5; joel = -0.15; }   // segurando a bolinha antes de jogar para cima
      m.pernaE.rotation.z += coxa; m.pernaD.rotation.z += coxa; usarJoelhos(m, joel, joel);
      m.corpo.rotation.z = corpo; bR.rotation.z = zR; bL.rotation.z = zL; bR.rotation.x = xR; bL.rotation.x = xL;
      usarCotovelo(bR, 0, Math.max(0.001, cR)); usarCotovelo(bL, 0, Math.max(0.001, cL));
      usarCabeca(m, cab);
      r.position.set(p.x, yb, p.z); r.rotation.y = p.yaw + giro; if (p.raq && p.raq.rotation.z !== 1.1) p.raq.rotation.z = 1.1;
      if (gp && gp.alvo && !gp.vazio) { const q = gp.t < gp.tc ? 1 - (gp.tc - gp.t) / 0.15 : 1 - (gp.t - gp.tc) / 0.2; if (q > 0) encostar(p, bR, gp.alvo, q * q * (3 - 2 * q), gp.tipo === 'saque' || gp.tipo === 'smash'); }
    }
    // (8.21.0, revisor 3D: a raquete passava a 60 cm da bola) perto do toque, o ombro (2 eixos) e o punho procuram a bola até o meio das cordas encostar nela; o que faltar o corpo
    //   desliza (até 35 cm; no saque e no smash ele pula até 55 cm). w = 0 a 1 em volta do toque. Até cinco voltas de mínimos quadrados; nada é criado por quadro
    const IK = { v: new THREE.Vector3(), alvo: new THREE.Vector3(), d: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], b: new THREE.Vector3(), q: [0, 0, 0], q0: [0, 0, 0], lim: [1.35, 1.2, 0.9] };
    function encostar(p, br, B, w, alto) {
      const R = p.raq, r = p.m.raiz; if (!R) return; const q = IK.q, q0 = IK.q0; q0[0] = q[0] = br.rotation.z; q0[1] = q[1] = br.rotation.x; q0[2] = R.rotation.z; q[2] = alto ? 0.35 : 0.8; const meio = q[2];
      const poe = () => { br.rotation.z = q[0]; br.rotation.x = q[1]; R.rotation.z = q[2]; br.updateMatrixWorld(true); }, aro = (o) => R.localToWorld(o.set(0, -0.33, 0));
      r.updateMatrixWorld(true); P.set.localToWorld(IK.alvo.set(B.x, B.y, B.z));
      for (let n = 0; n < 5; n++) {
        poe(); aro(IK.b); IK.v.copy(IK.alvo).sub(IK.b); if (IK.v.lengthSq() < 0.0009) break;
        for (let i = 0; i < 3; i++) { const a = q[i]; q[i] = a + 0.04; poe(); aro(IK.d[i]).sub(IK.b).multiplyScalar(25); q[i] = a; }
        const [a, b, c] = IK.d, l = 0.02, A = a.dot(a) + l, D = b.dot(b) + l, F = c.dot(c) + l * 4, Bb = a.dot(b), C = a.dot(c), E = b.dot(c), x = a.dot(IK.v), y = b.dot(IK.v), z = c.dot(IK.v), det = A * (D * F - E * E) - Bb * (Bb * F - C * E) + C * (Bb * E - C * D); if (Math.abs(det) < 1e-9) break;
        q[0] = clamp(q[0] + (x * (D * F - E * E) - Bb * (y * F - E * z) + C * (y * E - D * z)) / det, q0[0] - IK.lim[0], q0[0] + IK.lim[0]);
        q[1] = clamp(q[1] + (A * (y * F - E * z) - x * (Bb * F - C * E) + C * (Bb * z - y * C)) / det, q0[1] - IK.lim[1], q0[1] + IK.lim[1]);
        q[2] = clamp(q[2] + (A * (D * z - E * y) - Bb * (Bb * z - y * C) + x * (Bb * E - C * D)) / det, Math.max(0, meio - IK.lim[2]), meio + IK.lim[2]);
      }
      poe(); aro(IK.b); IK.v.copy(IK.alvo).sub(IK.b); const h = Math.hypot(IK.v.x, IK.v.z), k = h > 0.35 ? 0.35 / h : 1;
      br.rotation.z = lerp(q0[0], q[0], w); br.rotation.x = lerp(q0[1], q[1], w); R.rotation.z = lerp(q0[2], q[2], w);
      r.position.x += IK.v.x * k * w; r.position.z += IK.v.z * k * w; if (alto) r.position.y += clamp(IK.v.y, 0, 0.55) * w;
    }
    // para onde cada um olha: para a rede na hora do golpe; seguindo a bola no rali; andando, para onde anda
    function virar(p, dt) {
      const l = G.lado[p.time], B = G.bola, sp = Math.hypot(p.vx, p.vz), rede = l * Math.PI / 2; let alvo = rede;
      if (G.estado === 'rali' && !p.golpe) { const a = Math.atan2(-(B.z - p.z), B.x - p.x); alvo = rede + clamp(angDif(rede, a), -1.1, 1.1); }
      else if ((G.estado === 'prep' || G.estado === 'livre') && sp > 0.8) alvo = Math.atan2(-p.vz, p.vx);
      else if (G.estado === 'saque' && p === G.sac) alvo = rede + (G.box * l > 0 ? -0.25 : 0.25);
      else if ((G.estado === 'ponto' || G.estado === 'fim') && p.comemora > 0 && p.time === (G.eu ? G.eu.time : 0) && G.estado !== 'fim') alvo = rede + Math.PI * 0.85;   // o nosso time vibra virado para a câmera
      p.yaw += angDif(p.yaw, alvo) * Math.min(1, dt * (p.golpe ? 16 : 7));
    }
    // a câmera de TV: atrás da linha de base de quem joga (troca de lado junto), alta, seguindo um pouco a bola
    function camCena(dt) {
      if (!G || !P.set) return null; const B = G.bola, l = G.Lu, d = Math.min(0.05, dt || 0.016);
      const fx = clamp(B.x * 0.35 + (G.eu ? G.eu.x * 0.2 : 0), -3.2, 3.2);
      P.cx = P.cx == null ? fx : lerp(P.cx, fx, 1 - Math.exp(-d * 2.2));
      let c = P.cC || (P.cC = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 });
      c.px = X0 + P.cx; c.py = 11.6; c.pz = l * (L_BASE + 15.5); c.tx = X0 + P.cx * 0.6; c.ty = 0; c.tz = l * 0.9;   // (com a lente fechada: a quadra inteira na tela, como na TV)
      if (G.cena && G.cena.q && G.cena.q.cam) c = G.cena.q.cam(Math.min(1, G.cena.t / G.cena.q.dur), G.cena.t); else if (G.cine && G.olho) c = camOlho();   // (8.21.0) a cena tem o plano dela; com a bola em jogo a câmera é sempre a da TV
      if (P.shake) { const k = P.shake, cs = P.cS || (P.cS = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 }); cs.px = c.px + (Math.random() - 0.5) * 2 * k; cs.py = c.py + (Math.random() - 0.5) * 2 * k; cs.pz = c.pz + (Math.random() - 0.5) * k; cs.tx = c.tx + (Math.random() - 0.5) * 2 * k; cs.ty = c.ty + (Math.random() - 0.5) * 2 * k; cs.tz = c.tz; c = cs; }
      if (!(isFinite(c.px) && isFinite(c.py) && isFinite(c.pz) && isFinite(c.tx) && isFinite(c.ty) && isFinite(c.tz))) c = P.cC;
      P.ultCam = c; return c;
    }

    // ================================================================ 8. OS CONTROLES E A HUD
    const U = { jx: 0, jz: 0, ev: [], tec: {}, pad: null, joyId: null };
    const joyX = () => { const t = U.tec; let x = U.jx; if (t.a || t.arrowleft) x = -1; if (t.d || t.arrowright) x = 1; return x; };
    const joyZ = () => { const t = U.tec; let z = U.jz; if (t.w || t.arrowup) z = -1; if (t.s || t.arrowdown) z = 1; return z; };
    function css() {
      Quadras.css(); if (document.getElementById('tmCss')) return; const st = document.createElement('style'); st.id = 'tmCss';   // (8.1.1) era 'tnCss', o mesmo id do torneios.js: um dos dois ficava sem estilo
      st.textContent = '#tnHud .qPl{display:grid;grid-template-columns:auto 1fr auto auto;font-size:12px;line-height:20px;min-width:120px}#tnHud .qPl .r{display:contents}#tnHud .qPl u{width:7px;height:7px;border-radius:50%;margin:7px 0 0 8px;background:transparent}#tnHud .qPl u.on{background:#d6ee2a;box-shadow:0 0 5px #d6ee2a}'
        + '#tnHud .qPl .nm{padding:0 8px 0 6px;white-space:nowrap}#tnHud .qPl .nm.lon{font-size:9.5px}#tnHud .qPl .ss{display:flex}#tnHud .qPl .ss i{font-style:normal;width:18px;text-align:center;color:#9fb0c4}#tnHud .qPl .ss i.at{color:#fff;background:rgba(255,255,255,.1)}#tnHud .qPl b{min-width:28px;padding:0 5px;text-align:center;background:var(--ac);color:#111}#tnHud .qPl .r1>*{box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}#tnHud .qPl .r1 u{box-shadow:none}#tnHud .qPl .r1 u.on{box-shadow:0 0 5px #d6ee2a}'
        + '#tnHud .qDes{height:20px;padding:0 7px;border-radius:7px;background:rgba(12,18,32,.72);display:flex;align-items:center;gap:4px;font-size:11px}#tnHud .qBts .b4{--bc:#f2c230;background:rgba(242,194,48,.94);color:#14202e}'
        + '.tnJogo #cdCtl,.tnJogo #cdArrasto,.tnJogo #cdCelular,.tnJogo #cdMapa,.tnJogo #cdHud,.tnJogo #cdEsq,.tnJogo #cdSeta,.tnJogo #cdPausa,.tnJogo #cdAviso,.tnJogo #hud,.tnJogo #mtHud{display:none!important}';
      document.head.appendChild(st);
    }
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const ctrlTx = () => { try { return matchMedia('(pointer:coarse)').matches ? TX.ctrlToque : TX.ctrl; } catch (e) { return TX.ctrl; } };
    // (8.21.0, pedido do Herick: "HUD antiga menos moderna", "caixas de textos ocupando espaços demais") a HUD nova é a do quadras.js, igual nos três jogos
    function abrirHud() {
      css(); fecharHud();
      const H = Quadras.hud({ id: 'tnHud', raiz: C.raiz(), cor: '#f2c230', botoes: ['b1', 'b2', 'b3', 'b4'], txPausa: T(TX.pausaTit), txJoy: T(TX.joyRot), aoPausa: () => U.ev.push('pausa'), aoBotao: (k, on) => { if (on) U.ev.push(k === 'b4' ? 'desafio' : k); }, aoJoy: (x, z) => { U.jx = x; U.jz = z; } });
      H.pl.innerHTML = '<div class="r r0"><u></u><span class="nm"></span><span class="ss"></span><b></b></div><div class="r r1"><u></u><span class="nm"></span><span class="ss"></span><b></b></div>';
      H.r = [0, 1].map((i) => { const e = H.pl.querySelector('.r' + i); return { u: e.children[0], nm: e.children[1], ss: e.children[2], b: e.children[3] }; });
      H.des = el('div', 'qDes qExtra'); H.des.innerHTML = Quadras.ico('olho', 13) + '<span></span>'; H.des.setAttribute('aria-label', T(TX.bDesafio)); H.top.appendChild(H.des); P.hud = H;
      P.kd = (e) => { if (!e.isTrusted || document.getElementById('mtCard')) return; const k = (e.key || '').toLowerCase(); if (e.repeat) return;
        if (G && G.cena) { if (k === ' ' || k === 'enter' || k === 'j') { e.preventDefault(); const o = H.oc; if (o) o.aoToque(); } else if (k === 'escape') { const o = H.oc; if (o) o.aoPular(); } return; }
        if (k === 'j') U.ev.push('b1'); else if (k === 'k' || k === ' ') U.ev.push('b2'); else if (k === 'l') U.ev.push('b3'); else if (k === 'c') U.ev.push('desafio'); else if (k === 'escape') U.ev.push('pausa'); else U.tec[k] = true;
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) >= 0) e.preventDefault(); };
      P.ku = (e) => { if (!e.isTrusted) return; const k = (e.key || '').toLowerCase(); U.tec[k] = false; };
      window.addEventListener('keydown', P.kd); window.addEventListener('keyup', P.ku);
      P.blur = () => { U.tec = {}; if (P.hud) P.hud.soltarJoy(); };
      P.vis = () => { if (document.hidden) { P.blur(); if (!document.getElementById('mtCard') && !(G && G.cena)) U.ev.push('pausa'); } };
      window.addEventListener('blur', P.blur); document.addEventListener('visibilitychange', P.vis);
    }
    function fecharHud() { const H = P.hud; P.hud = null; if (H) H.fechar(); if (P.kd) { window.removeEventListener('keydown', P.kd); window.removeEventListener('keyup', P.ku); P.kd = P.ku = null; } if (P.blur) { window.removeEventListener('blur', P.blur); document.removeEventListener('visibilitychange', P.vis); P.blur = P.vis = null; } U.ev.length = 0; U.tec = {}; U.jx = U.jz = 0; }
    // o controle: A = bater/sacar, B = corte/saque com efeito, Y = balão, RB = desafiar, Start = pausa
    function lerControle() {
      let gp = null; try { const L = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of L) if (g && g.connected) { gp = g; break; } } catch (e) { gp = null; } if (!gp) return;
      const bt = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), ant = U.pad || {}, nov = { a: bt(0), b: bt(1), y: bt(3), rb: bt(5), st: bt(9) };
      if (nov.a && !ant.a) U.ev.push('b1'); if (nov.b && !ant.b) U.ev.push('b2'); if (nov.y && !ant.y) U.ev.push('b3'); if (nov.rb && !ant.rb) U.ev.push('desafio'); if (nov.st && !ant.st) U.ev.push('pausa');
      if (G && G.cena) { U.pad = nov; U.ev.length = 0; const o = P.hud && P.hud.oc; if (o && nov.a && !ant.a) o.aoToque(); else if (o && nov.st && !ant.st) o.aoPular(); return; }
      U.pad = nov; const ax = gp.axes[0] || 0, az = gp.axes[1] || 0; if (Math.hypot(ax, az) > 0.18) { U.padJ = true; U.jx = ax; U.jz = az; } else if (U.padJ) { U.padJ = false; U.jx = U.jz = 0; }
    }
    const B4 = { ico: 'olho', t: TX.bDesafio, cor: '#f2c230' }, BT = { b1: { ico: 'raquete', t: TX.bBater, cor: '#f2c230' }, b2: { ico: 'corte', t: TX.bCorte, cor: '#6fb0f0' }, b3: { ico: 'balao', t: TX.bBalao, cor: '#c79cf0' }, s1: { ico: 'sacar', t: TX.bSacar, cor: '#f2c230' }, s2: { ico: 'curva', t: TX.bEfeito, cor: '#6fb0f0' } };
    function pintarHud(dtR) {
      const H = P.hud; if (!H || !G) return; const c = H.cache, Pl = G.P, sac = G.sac ? G.sac.time : -1;
      try { if (P.ultCam) H.preparar(api.camera ? api.camera() : camera, P.ultCam, typeof api.OX === 'number' ? api.OX : 6000); } catch (e) { /* ok */ }
      const k = Pl.tot * 8 + sac + 1 + (Pl.fim >= 0 ? 4 : 0);              // (um número: só redesenha quando muda; o placar desfeito pelo desafio também muda o total)
      if (c.pl !== k) { c.pl = k; for (let t = 0; t < 2; t++) { const q = H.r[t], pts = Pl.fim >= 0 ? '' : Pl.tb ? String(Pl.pts[t]) : (Pl.pts[0] >= 3 && Pl.pts[1] >= 3 ? (Pl.pts[t] > Pl.pts[1 - t] ? 'AD' : '40') : NOMES_PT[Math.min(3, Pl.pts[t])]), nm = nomeTime(t);
        q.u.classList.toggle('on', sac === t); q.nm.textContent = nm; q.nm.classList.toggle('lon', nm.length > 13); q.b.textContent = pts; q.ss.textContent = ''; Pl.sets.forEach((s, i) => q.ss.appendChild(el('i', i === Pl.sets.length - 1 && Pl.fim < 0 ? 'at' : '', String(s[t])))); } }
      const e = G.eu, meuSaque = !!(e && G.estado === 'saque' && G.sac === e), pl = e && G.estado === 'rali' ? G.plano[e.time] : null, golpe = !!(pl && pl.p === e && !pl.feito), arm = e && e.arm ? e.arm.tipo : '', sq = meuSaque || (e && G.estado === 'prep' && G.sac === e);
      const jan = !!(G.janela && e && G.desafios[e.time] > 0), kb = (sq ? 1 : 0) + (meuSaque ? 2 : 0) + (golpe ? 4 : 0) + (jan ? 8 : 0) + (arm === 'bater' ? 16 : arm === 'corte' ? 32 : arm === 'balao' ? 48 : 0);
      if (c.kb !== kb) { c.kb = kb; const on = sq ? meuSaque : golpe, b = (o, ar) => { o.off = !on; o.arm = ar; return o; };
        H.botao('b1', b(sq ? BT.s1 : BT.b1, arm === 'bater')); H.botao('b2', b(sq ? BT.s2 : BT.b2, arm === 'corte')); H.botao('b3', sq ? null : b(BT.b3, arm === 'balao')); H.botao('b4', jan ? B4 : null); }
      const dv = e ? G.desafios[e.time] : 0; if (c.dsf !== dv) { c.dsf = dv; H.des.lastChild.textContent = dv; H.des.style.opacity = dv ? '' : '.45'; }
      if (e) H.folego(e.fol); H.tick(dtR);
    }
    async function pausa() {
      if (G.pausado || G.cena || !C.card) return; G.pausado = true; let r = 0; const GG = G;
      try { r = await C.card({ tit: T(TX.pausaTit), txt: T(ctrlTx()), ops: [{ t: T(TX.continuar), pri: true }, G.tut ? { t: T(TX.sairTut) } : { t: T(TX.abandonar), sub: T(TX.abandonarS) }] }); } catch (e) { r = 0; }
      if (G !== GG || !G) return; G.pausado = false; if (r === 1) { if (G.tut) { G.semValer = true; if (G.cfg.aoTutorial) try { G.cfg.aoTutorial(); } catch (e) { /* ok */ } } G.abandonou = true; G.estado = 'fim'; G.fim = { t: 7, venc: 1 - timeEu(), ok: true }; if (G.resolver) G.resolver(resultadoG()); }
    }
    // os botões do jogador: no saque, jogar a bola e bater; no rali, escolher o golpe antes de a bola chegar
    function controleEu(dt) {
      const e = G.eu; if (!e) return;
      if (U.ev.length) for (const ev of U.ev.splice(0)) {
        if (ev === 'pausa') { pausa(); continue; }
        if (ev === 'desafio') { if (G.janela) desafiar(e.time, G.janela.c); else if (G.desafios[e.time] <= 0) aviso(TX.eFimDesafios, '#c9ced4'); continue; }
        if (G.estado === 'saque' && G.sac === e) {
          if (!e.lanc || e.lanc.fase === 'espera') { if (G.tEst > 0.3) lancar(e, ev === 'b2' ? 'efeito' : 'chapado'); }
          else if (e.lanc.fase === 'sobe' && e.lanc.t > 0.12) { const d = Math.abs(e.lanc.t - 0.55), j = G.D.jan; bateSaque(e, d < 0.075 * j ? 'perfeito' : d < 0.16 * j ? 'bom' : 'ruim'); }
          continue;
        }
        if (G.estado === 'rali') {
          const pl = G.plano[e.time]; if (!pl || pl.p !== e || pl.feito || e.arm) continue;
          e.arm = { tipo: ev === 'b1' ? 'bater' : ev === 'b2' ? 'corte' : 'balao', t0: G.tf };
          if (!e.golpe && pl.t - G.tf <= T_SW) iniciarGolpe(e, pl);
        }
      }
    }
    function iniciarGolpe(p, pl) { const ja = Math.max(0, T_SW - (pl.t - G.tf)); p.golpe = { tipo: pl.smash ? 'smash' : pl.q === 0 ? (pl.fore ? 'voleioD' : 'voleioE') : pl.fore ? 'dir' : 'esq', t: ja, tc: T_SW, dur: pl.smash ? 0.55 : 0.5, alvo: pl, est: Math.hypot(pl.x - p.x, pl.z - p.z) - vMax(p) * (T_SW - ja) * 0.75 > ALC, zc: clamp(Math.acos(clamp((1.42 - pl.y) / 0.78, -0.5, 1)) - 0.15, 0.3, 1.8) }; }   // (est: vai chegar esticado; zc: o braço na altura da bola)

    // ================================================================ 9. O TICK (a cada quadro)
    function moverPara(p, tx, tz, dt, k) {
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), v = vMax(p) * (k || 1);
      let wx = 0, wz = 0; if (d > 0.05) { const s = Math.min(v, d / Math.max(dt, 0.016) * 0.6 + 0.5); wx = dx / d * s; wz = dz / d * s; }
      aplicarVel(p, wx, wz, dt);
    }
    function aplicarVel(p, wx, wz, dt) {
      const a = 1 - Math.exp(-dt * 14); p.vx += (wx - p.vx) * a; p.vz += (wz - p.vz) * a;
      const ox = p.x, oz = p.z; p.x += p.vx * dt; p.z += p.vz * dt;
      const l = G.lado[p.time]; p.x = clamp(p.x, -AX + 0.35, AX - 0.35); if (p.z * l < 0.45) p.z = l * 0.45; if (Math.abs(p.z) > AZ - 0.35) p.z = Math.sign(p.z) * (AZ - 0.35);
      const andou = Math.hypot(p.x - ox, p.z - oz); if (G.estado === 'rali') p.fol = Math.max(0, p.fol - andou * 0.002 * (1.3 - p.b.res * 0.06));
    }
    function posRecuperar(p, out) {
      const l = G.lado[p.time], B = G.bola;
      if (G.duplas) { out.x = p.meiaW * 2.6 + clamp(B.x * 0.25, -1.3, 1.3); out.z = l * (p.rede ? 3.9 : L_BASE + 0.4); }
      else { out.x = clamp(B.x * 0.3, -2.0, 2.0); out.z = l * (p.rede ? 4.4 : L_BASE + 0.7 + (G.saibro ? 0.5 : 0)); }
      return out;
    }
    const RP = { x: 0, z: 0 };
    function moverTodos(dt) {
      const e = G.eu, jx = joyX(), jz = joyZ(), jl = Math.hypot(jx, jz);
      for (const p of G.jog) {
        if (p.golpe) { p.golpe.t += dt; if (p.golpe.t >= p.golpe.dur) p.golpe = null; }
        p.comemora = Math.max(0, p.comemora - dt); p.triste = Math.max(0, p.triste - dt);
        if (G.estado === 'livre' && p.eu) { const v = vMax(p) * Math.min(1, jl); aplicarVel(p, jl > 0.15 ? G.Lu * jx / Math.max(1, jl) * v : 0, jl > 0.15 ? G.Lu * jz / Math.max(1, jl) * v : 0, dt); if (jl <= 0.15 && G.tut && G.tut.dar) moverPara(p, clamp(p.x, -2, 2), G.lado[p.time] * (L_BASE + 0.2), dt, 0.9); continue; }   // (8.21.0) o tutorial: andar à vontade
        if (G.estado === 'prep' || G.estado === 'fim' || G.estado === 'troca' || G.estado === 'entrada' || G.estado === 'livre') { moverPara(p, p.alvo.x, p.alvo.z, dt, G.estado === 'fim' ? 1 : 0.8); continue; }
        if (G.estado === 'saque') {
          if (p === G.sac && p.eu && (!p.lanc || p.lanc.fase === 'espera') && Math.abs(jx) > 0.3) { const l = G.lado[p.time], sx = Math.sign(p.alvo.x) || 1; const nx = clamp(p.x + G.Lu * jx * dt * 1.6, sx > 0 ? 0.25 : -(G.duplas ? W_D : W_S) + 0.3, sx > 0 ? (G.duplas ? W_D : W_S) - 0.3 : -0.25); p.x = nx; void l; }   // quem saca anda um pouco pela linha
          aplicarVel(p, 0, 0, dt); continue;
        }
        if (G.estado !== 'rali') { aplicarVel(p, 0, 0, dt); continue; }
        const pl = G.plano[p.time], meu = pl && pl.p === p && !pl.feito;
        if (p.eu) {
          if (jl > 0.15) { const v = vMax(p) * Math.min(1, jl); aplicarVel(p, G.Lu * jx / Math.max(1, jl) * v, G.Lu * jz / Math.max(1, jl) * v, dt); }   // o joystick (da tela para a quadra)
          else if (meu && G.D.ajuda) moverPara(p, pl.sx, pl.sz, dt, G.D.ajuda);   // a ajuda: sem mexer, ele vai até o ponto da bola (na Lenda, não)
          else if (G.bola.ult === p.time && G.D.ajuda) { posRecuperar(p, RP); moverPara(p, RP.x, RP.z, dt, 0.7); }
          else aplicarVel(p, 0, 0, dt);
          if (meu && !p.golpe && p.arm && pl.t - G.tf <= T_SW) iniciarGolpe(p, pl);
          if (meu && p.golpe) estirar(p, pl, dt);
          continue;
        }
        if (meu) {
          if (p.reage > 0) { p.reage -= dt; aplicarVel(p, p.vx * 0.9, p.vz * 0.9, dt); }
          else if (pl.deixa) { const l = G.lado[p.time]; moverPara(p, pl.sx + (pl.x > p.x ? -0.9 : 0.9), pl.sz + l * 0.4, dt, 0.6); }
          else moverPara(p, pl.sx, pl.sz, dt);
          if (!p.golpe && !pl.deixa && pl.t - G.tf <= T_SW) iniciarGolpe(p, pl);
          if (p.golpe) estirar(p, pl, dt);
        } else { posRecuperar(p, RP); moverPara(p, RP.x, RP.z, dt, 0.75); }
      }
      if (G.duplas) for (const L of G.times) { const a = L[0], b = L[1]; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 0.8 && d > 1e-4) { const k = (0.8 - d) / 2 / d; if (!a.eu) { a.x -= dx * k; a.z -= dz * k; } if (!b.eu) { b.x += dx * k; b.z += dz * k; } } }
    }
    // (8.21.0) a bola saía da raquete a mais de um metro e meio do corpo: no fim do golpe o jogador se joga até a raquete alcançar a bola de verdade
    function estirar(p, pl, dt) { const rest = pl.t - G.tf; if (rest <= 0) return; const dx = pl.x - p.x, dz = pl.z - p.z, d = Math.hypot(dx, dz), falta = d - 1.0; if (falta <= 0) return; const k = Math.min(falta, 4.6 * dt, falta * dt / Math.max(dt, rest) * 1.2) / d; p.x += dx * k; p.z += dz * k; }
    function tick(dt) {
      if (!G || !P.set) return; dt = Math.min(0.05, dt || 0.016);
      if (G.pausado || document.getElementById('mtCard')) { for (const p of G.jog) pose(p, 0); return; }
      const dtR = dt; G.dtR = dtR; G.tR += dtR;
      if (P.shake) { P.shake *= Math.exp(-dtR * 6); if (P.shake < 0.003) P.shake = 0; }
      lerControle();
      if (G.cena) { tickCena(dtR); if (!G) return; if (G.fim && G.estado === 'fim') tickFim(dtR); if (!(G.cena && G.cena.q.replay)) { moverTodos(dt); for (const p of G.jog) { virar(p, dt); pose(p, dt); } } desenhar(dt); if (P.tor) P.tor.tick(dt); pintarHud(dtR); return; }
      G.t += dt; G.tEst += dt; controleEu(dt); if (!G) return; if (G.tut) G.tut.tick(dt);
      if (G.iaDes && (G.iaDes.t -= dtR) <= 0) { const q = G.iaDes; G.iaDes = null; desafiar(q.time, q.c); }
      if (G.janela) { G.janela.t -= dtR; if (G.janela.t <= 0) G.janela = null; }
      // os estados
      if (G.estado === 'prep') {
        const pronto = G.jog.every((p) => Math.hypot(p.x - p.alvo.x, p.z - p.alvo.z) < 0.2);
        if (pronto || G.tEst > 2.4) { for (const p of G.jog) { p.x = p.alvo.x; p.z = p.alvo.z; p.vx = p.vz = 0; } G.estado = 'saque'; G.tEst = 0; const s = G.sac; s.lanc = { fase: 'espera', t: 0, tIA: rnd(0.6, 1.3) }; maoLivre(s, V); G.bola.x = V.x; G.bola.y = V.y; G.bola.z = V.z; }
      } else if (G.estado === 'saque') {
        const s = G.sac; if (s.lanc && s.lanc.fase === 'espera') { s.lanc.t += dt; maoLivre(s, V); G.bola.x = V.x; G.bola.y = V.y; G.bola.z = V.z; if (!s.eu && s.lanc.t > s.lanc.tIA) lancar(s, G.bola.nSaque === 1 ? (s.b.estilo === 'sacador' || Math.random() < 0.6 ? 'chapado' : 'efeito') : (Math.random() < 0.85 ? 'efeito' : 'chapado')); }
      } else if (G.estado === 'falta' || G.estado === 'let') { if (G.tEst > (G.janela ? 3.0 : 1.2)) { prepararPonto(); G.tEst = 1.6; } }   // (o 2º saque: todo mundo já está no lugar)
      else if (G.estado === 'ponto') {
        const pt = G.pt; pt.t += dt;
        if (pt.rep && pt.t > 1.15 && !G.janela && !G.iaDes) { pt.rep = false; pt.t = Math.max(pt.t, pt.dur - 0.9); cenaReplay(() => {}); return; }
        if (!pt.falou && pt.t > 0.95) { pt.falou = true; if (pt.res === 'game' || pt.res === 'set') faixaEv(pt.placar, '#f2c230', pt.quebra ? T(TX.eBreakF) : ''); else if (pt.placar) aviso(pt.placar, '#f4f4ec', true); }
        if (pt.t > pt.dur && !G.janela && !G.iaDes) proximoPonto();
      } else if (G.estado === 'troca') tickTroca(dt);
      else if (G.estado === 'olho') tickOlho(dtR);
      // a física em passos fixos
      G.acc += dt; let n = 0; while (G.acc >= DT && n < 12) { G.acc -= DT; n++; passoFisico(DT); if (!G) return; }
      moverTodos(dt);
      for (const p of G.jog) { virar(p, dt); pose(p, dt); }
      desenhar(dt); gravarReplay(dt);
      if (P.tor) P.tor.tick(dt);
      try { if (typeof ajustarSombras === 'function') ajustarSombras(); } catch (er) { /* ok */ }
      pintarHud(dtR);
    }
    // o replay guarda o saque, o rali e o começo do ponto (os bonecos e a bola)
    const BR = { x: 0, y: 0, z: 0, visivel: true };
    function gravarReplay(dt) { const R = P.rec, B = G.bola; if (!R || G.tut || !(G.estado === 'rali' || G.estado === 'saque' || (G.estado === 'ponto' && G.pt && G.pt.t < 0.8))) return; BR.x = B.x; BR.y = B.y; BR.z = B.z; if (G.quiqueQ) { BR.x = G.quiqueQ.x; BR.y = R_B; BR.z = G.quiqueQ.z; } R.gravar(dt, BR, !!G.quiqueQ); }
    // a bola, a sombra, o rastro, as marcas, o anel do tempo e a mira do saque
    function desenhar(dt) {
      const B = G.bola, rep = G.cena && G.cena.q && G.cena.q.replay ? P.repB : null, O = G.estado === 'olho' ? G.olho : null;
      if (P.bola) {
        const naMao = !G.cena && (G.estado === 'prep' || (G.estado === 'saque' && G.sac && (!G.sac.lanc || G.sac.lanc.fase === 'espera')) || G.estado === 'troca');
        if (naMao && G.sac) { maoLivre(G.sac, V); B.x = V.x; B.y = V.y; B.z = V.z; }
        let bx = B.x, by = B.y, bz = B.z, vis = !(G.estado === 'fim' || G.estado === 'entrada' || G.estado === 'livre' || (G.estado === 'ponto' && G.pt && G.pt.t > 1.6) || (G.cena && !rep));
        G.quiqueQ = null; if (rep) { bx = rep.x; by = rep.y; bz = rep.z; } else if (O) { bx = O.bx; by = O.by; bz = O.bz; vis = O.bv; } else if (G.quique) { bx = G.quique.x; by = R_B; bz = G.quique.z; G.quiqueQ = G.quique; G.quiqueRep = B.q === 1 ? G.quique : G.quiqueRep; G.quique = null; }   // (no quadro do quique a bola aparece no ponto exato do quique)
        P.bola.visible = vis; P.bola.position.set(bx, Math.max(0.06, by + 0.018), bz); P.bola.rotation.x += B.vz * dt * 6; P.bola.rotation.z -= B.vx * dt * 6;
        P.sombra.visible = vis; P.sombra.position.set(bx, 0.012, bz); const k = clamp(1 - by * 0.15, 0.35, 1); P.sombra.scale.set(k, k, k);
        const R = P.rastro; if (R) { const rapido = vis && !rep && !O && B.viva && !B.morta && Math.hypot(B.vx, B.vz) > 12; R.ln.visible = rapido; if (rapido) { R.pts.copyWithin(3, 0, (R.n - 1) * 3); R.pts[0] = bx; R.pts[1] = by + 0.015; R.pts[2] = bz; if (R.cheio < R.n) { for (let i = R.cheio; i < R.n; i++) { R.pts[i * 3] = bx; R.pts[i * 3 + 1] = by; R.pts[i * 3 + 2] = bz; } R.cheio = R.n; } R.ln.geometry.attributes.position.array.set(R.pts); R.ln.geometry.attributes.position.needsUpdate = true; } else R.cheio = 0; }
      }
      for (const m of P.marcas) if (m.visible && !rep && (m.userData.t -= dt) <= 0) m.visible = false;
      const e = G.eu, An = P.aneis, pl = e && G.plano[e.time], cena = !!G.cena || !!O;
      if (An.tempo) {
        const vis = !cena && !!(e && G.estado === 'rali' && pl && pl.p === e && !pl.feito && pl.t - G.tf < 1.3);
        An.tempo.visible = vis; An.alvo.visible = vis && !e.arm;
        if (vis) { const rem = pl.t - G.tf, J = janelaPerf(), sc = 0.8 + clamp((rem - J[0]) / 1.0, -0.12, 1) * 1.7; An.tempo.scale.set(sc, sc, sc); An.tempo.position.set(e.x, 0.016, e.z);
          An.tempo.material.color.setHex(e.arm ? 0xf2c230 : rem >= J[0] && rem <= J[1] ? 0x4fd08a : rem < J[2] ? 0xe84f3a : 0xf4f4f0); An.alvo.position.set(pl.sx, 0.017, pl.sz); }
        An.eu.visible = !cena && !!e && G.estado !== 'fim'; if (e) An.eu.position.set(e.x, 0.015, e.z);
        const sv = !cena && !!(e && G.estado === 'saque' && G.sac === e); if (!G.tut || G.estado !== 'livre' || cena) An.saque.visible = sv;
        if (sv) { const jx = joyX(), box = G.box, wx = G.Lu * jx, zona = Math.abs(jx) < 0.35 ? 2.0 : Math.sign(wx) === box ? 3.45 : 0.5; An.saque.position.set(box * zona, 0.018, -G.lado[e.time] * (L_SAQ - 0.6 - clamp(joyZ(), -1, 1) * 0.5)); }
      }
      if (P.fundos.length === 2) { P.fundos[0].visible = !!G.cena || G.Lu > 0; P.fundos[1].visible = !!G.cena || G.Lu < 0; }   // o arame do fundo do lado da câmera some
    }
    function resultadoG() {
      const meu = G.eu ? G.eu.time : 0, v = G.P.fim >= 0 ? G.P.fim : 1 - meu, venceu = !G.abandonou && v === meu;
      const sets = G.P.sets.filter((s, i) => G.abandonou || i < G.P.sets.length - (G.P.fim >= 0 ? 0 : 1) || s[0] + s[1] > 0).map((s) => (meu === 0 ? s.slice() : [s[1], s[0]]));   // (abandonou: o placar como estava)
      const tbs = G.P.tbs.map((x) => (x ? (meu === 0 ? x.slice() : [x[1], x[0]]) : null));
      const est = G.jog.map((p) => ({ nome: p.nome, eu: p.euReal, amigo: p.amigo, time: p.time, aces: p.ps.aces, df: p.ps.df, win: p.ps.win, err: p.ps.err, pts: p.ps.pts }));
      const min = Math.max(G.abandonou ? 15 : 25, Math.round((12 + G.pontos * 0.85 + G.trocas * 1.5 + G.P.sets.length * 2) / 5) * 5);   // (aquecimento, os pontos e as trocas de lado: o tempo de verdade de uma partida amadora)
      const stbI = G.P.f.stb && G.P.sets.length === 3 ? 2 : -1;
      return { semValer: !!G.semValer, venceu, abandonou: G.abandonou, sets, tbs, stbI, ganhos: meu === 0 ? G.P.ganhos.slice() : [G.P.ganhos[1], G.P.ganhos[0]], est, eu: est.find((s) => s.eu) || null, pontos: G.pontos, raliMax: G.raliMax, min, nomeVenc: nomeTime(v) };
    }
    function esconderCidade(sim) { css(); document.body.classList.toggle('tnJogo', !!sim); document.body.classList.toggle('bqJogo', !!sim); }   // (bqJogo: o jogo.js não mexe no controle na quadra, como no basquete)
    // ================================================================ 10. A PARTIDA (rodar chama)
    //   cfg = { duplas, piso: 'duro'|'saibro', fmt: 'rapida'|'normal'|'longa', times: [[j], [j]], auto (teste: a IA joga pelo jogador), aoPronto }
    async function partida(cfg) {
      if (G) limpar();
      const d = dd(), noite = d.hora >= 18.4 || d.hora < 5.8;
      montar(cfg.loc, noite);
      criarEstado(cfg); G.resolver = null;
      const prom = new Promise((ok) => { G.resolver = ok; });
      abrirHud(); P.cx = null; esconderCidade(true);
      try { api.camCena((dt) => camCena(dt)); } catch (e) { /* ok */ }
      lente(true);
      try { if (typeof Musica !== 'undefined' && Musica.tocando) { P.mus = Musica.estilo || null; Musica.parar(); } } catch (e) { /* ok */ }
      som('torcida', 0.25);
      // a entrada: cada um no fundo do seu lado, o sorteio e a primeira fala
      G.lado = [1, -1]; G.Lu = G.lado[G.eu ? G.eu.time : 0];
      for (const p of G.jog) { const l = G.lado[p.time]; p.x = (p.k ? -1 : 1) * 1.6; p.z = l * (L_BASE - 3); p.yaw = l * Math.PI / 2; }
      posicoesDoPonto(); for (const p of G.jog) { p.alvo.x = p.alvo.x || 0; }
      G.estado = 'entrada'; G.tEst = 0;
      for (const p of G.jog) pose(p, 0);
      Quadras.aquecer(P.set); await esperarMs(60);                         // (8.21.0) tudo desenhado uma vez no preto: a seta, os anéis e a faísca não engasgam mais na primeira vez
      if (cfg.aoPronto) try { cfg.aoPronto(); } catch (e) { /* ok */ }
      const comecar = () => { if (G) prepararPonto(); };
      const entrada = () => { if (!G) return; if (cfg.semCena || cfg.auto) comecar(); else cenaEntrada(comecar); };
      if (cfg.tut) iniciarTutorial(entrada); else entrada();
      try { await api.preto(false, 400); } catch (e) { /* ok */ }
      const res = await prom;
      try { await api.preto(true, 400); } catch (e) { /* ok */ }
      limpar();
      try { if (P.mus && typeof Musica !== 'undefined') Musica.tocar(P.mus); } catch (e) { /* ok */ } P.mus = null;
      return res;
    }
    // a lente da TV: mais fechada (38 graus) durante a partida; volta como estava
    function lente(liga) { try { const cam = api.camera ? api.camera() : camera; if (liga) { if (P.fov0 == null) P.fov0 = cam.fov; cam.fov = 38; } else if (P.fov0 != null) { cam.fov = P.fov0; P.fov0 = null; } cam.updateProjectionMatrix(); } catch (e) { /* ok */ } }
    function limpar() {
      try { api.calarBalao(); } catch (e) { /* ok */ } esconderCidade(false); lente(false);
      if (G && G.resolver && !(G.fim && G.fim.ok)) { const r = G.resolver; G.resolver = null; try { G.abandonou = true; r(resultadoG()); } catch (e) { /* ok */ } }
      desmontar(); G = null;
    }
    return { escolher, rodar, tick, limpar, partida, ativo: () => !!G, TX, _G: () => G, _P: P, _U: U,
      _f: { prever, planejar, golpear, bateSaque, lancar, ponto, desafiar, cenaReplay, cenaEntrada, abrirCena, iniciarTutorial, pose, posicoesDoPonto, prepararPonto, servidor, recebedor, montarTimes, anotar, resultadoG, falar, torcidaPonto } };
  }

  window.FutebolJS.registrarFase({ id: 'tenisMetro', nome: 'Tênis', nucleoMinimo: '8.0.3', iniciar: async () => {}, criar,
    _fis: { passoBola, resolverTiro, prever, alturaRede, dentro, folgaLinha, novoPlacar, marcarPonto, quaseFim, textoGame, PISOS, FORMATOS, L_BASE, W_S, W_D, L_SAQ, R_B, DT, N_PREV }, habTenis, TEN_AMIGO, TX });
})();
