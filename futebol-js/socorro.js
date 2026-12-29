/* =====================================================================
   FUTEBOL JS · socorro.js · (9.6.0, pedido do Herick) A SAÍDA DO EXPULSO, O JOGADOR CAÍDO, O ATENDIMENTO E O FAIR PLAY
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'socorro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem carrega é o
     jogo.js, ao abrir. Sem este arquivo (ou sem o vestiario.js, de onde vêm os corpos e as poses) o jogo faz como antes: o expulso anda até a
     lateral e some fora da tela, e a lesão pede a substituição de sempre.
   - O PEDIDO: "cenas de saída especiais": o CARTÃO VERMELHO ("atualmente o personagem atravessa o estádio e some no limbo"), com reclamação,
     choro, a camisa jogada no chão fora do campo; as LESÕES ("pessoas ajudando a sair, levando de maca, de ambulância"); a chance de o jogador
     NÃO LEVANTAR e pedir atendimento; a FALTA PESADA (atendido do lado de fora, volta depois); a LESÃO FORA DO LANCE (0,1%, que sobe com os maus
     hábitos até uns 33%); o FAIR PLAY. "As cenas devem ser aquelas IN GAME, igual cachorro, VAR."
   - AS CENAS são do estado 'evento' (o mesmo do cachorro): câmera, botão de pular, Esc, "ir para o resultado" e Mestre de Clube já sabem lidar. O
     EventoRaro (jogo.js) passa a vez para cá quando Socorro.ativo(). Os atores são os próprios jogadores e o árbitro (VS.ator, vestiario.js);
     médico, massagista, auxiliar e maqueiros são poucos bonecos guardados para a partida inteira (entram e saem sempre num corte de câmera).
   - ONDE ENTRA: Socorro.antes(depois) no começo da cobrança de falta, da reposição e da saída de bola. Tem cena esperando? Ela roda e, no
     fim, chama "depois". Pular a cena aplica o resultado na hora.
   - EXPULSO: 6 reações x 5 cenas na beira do campo x 3 jeitos de entrar no túnel. Túnel nos estádios, portão na várzea e no sintético, pela lateral na quadra.
   - CAÍDO (S.vivos, tipo 'caido'): sai da lista do time (joga com um a menos), fica no gramado mudando de posição e pedindo atendimento. O jogo só
     para quando a bola sai, o time que tinha a bola a perde ou o ataque acaba (ou em 16 s).
   - ATENDIMENTO: os socorristas chegam correndo (5 tratamentos) e vem o desfecho: volta, sai para ser atendido do lado de fora e volta depois (tipo
     'fora'), sai mancando, apoiado em dois, no colo, de maca ou de ambulância (só nos estádios).
   - FAIR PLAY: com alguém caído, a IA com a bola tem 50% de chance de jogar para fora. Você (ou o seu time): chutar para fora ou ficar 3 s parado com
     ela. Depois do atendimento, o outro time cobra e devolve a bola, sem marcar por uns segundos.
   - NADA É SALVO aqui. A lesão continua em G.lesoes (a carreira e a história leem o resultado como antes).
   - DESEMPENHO: sem ninguém caído nem cena, são poucas comparações por passo. Na cena, no máximo 6 bonecos a mais, a maca (1 malha) e a ambulância (2).
   - TESTE: Socorro.forcar('expulso'|'caido'|'pesada'|'dor', jogador, { reac, beira, saida, cuida, fim, grau }).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    vermelho: X('CARTÃO VERMELHO', 'RED CARD', 'TARJETA ROJA', 'CARTELLINO ROSSO', 'CARTON ROUGE'),
    atende: X('ATENDIMENTO', 'MEDICAL TREATMENT', 'ATENCIÓN MÉDICA', 'SOCCORSI IN CAMPO', 'SOINS'),
    caiu: X('{0} ficou no chão e pede atendimento', '{0} stays down and asks for treatment', '{0} se queda en el suelo y pide atención', '{0} resta a terra e chiede i soccorsi', '{0} reste au sol et demande les soigneurs'),
    dor: X('{0} sentiu uma dor longe do lance', '{0} has felt a pain, away from the ball', '{0} sintió un dolor lejos de la jugada', '{0} ha sentito un dolore lontano dall’azione', '{0} a ressenti une douleur loin de l’action'),
    voceCaiu: X('Você está no chão: o jogo segue até a bola sair', 'You are down: play goes on until the ball goes out', 'Estás en el suelo: el juego sigue hasta que salga el balón', 'Sei a terra: si gioca finché la palla non esce', 'Tu es au sol : le jeu continue jusqu’à la sortie du ballon'),
    pesada: X('Falta pesada em {0}: atendimento', 'Heavy foul on {0}: treatment needed', 'Falta dura a {0}: necesita atención', 'Fallo duro su {0}: servono i soccorsi', 'Faute violente sur {0} : les soigneurs entrent'),
    fora: X('{0} recebe atendimento do lado de fora', '{0} is getting treatment off the pitch', '{0} recibe atención fuera del campo', '{0} riceve le cure a bordo campo', '{0} reçoit des soins au bord du terrain'),
    volta: X('O árbitro autoriza: {0} volta ao campo', 'The referee waves {0} back on', 'El árbitro autoriza: {0} vuelve al campo', 'L’arbitro dà il via libera: {0} rientra in campo', 'L’arbitre donne son accord : {0} revient sur le terrain'),
    sai: X('Sai {0} (lesão), entra {1}', '{0} off (injury), {1} on', 'Sale {0} (lesión), entra {1}', 'Esce {0} (infortunio), entra {1}', '{0} sort (blessure), {1} entre'),
    menos: X('{0} não tem condições de jogo e não há mais troca: o time fica com um a menos', '{0} cannot go on and there are no substitutions left: the team is a player short', '{0} no puede seguir y no quedan cambios: el equipo juega con uno menos', '{0} non può continuare e i cambi sono finiti: la squadra resta in inferiorità numerica', '{0} ne peut pas continuer et il n’y a plus de changement : l’équipe finit à un de moins'),
    fp: X('FAIR PLAY', 'FAIR PLAY', 'JUEGO LIMPIO', 'FAIR PLAY', 'FAIR-PLAY'),
    fpFez: X('{0} joga a bola para fora', '{0} plays the ball out', '{0} tira el balón fuera', '{0} butta la palla fuori', '{0} met le ballon en touche'),
    fpDevolve: X('A bola é devolvida para {0}', 'The ball is given back to {0}', 'El balón se devuelve a {0}', 'La palla viene restituita a {0}', 'Le ballon est rendu à {0}'),
    fpQuebrou: X('Você ficou com a bola do fair play: vaias', 'You kept the fair play ball: the crowd boos', 'Te quedaste con el balón del juego limpio: abucheos', 'Ti sei tenuto la palla del fair play: fischi', 'Tu as gardé le ballon du fair-play : sifflets'),
    seu: X('Seu jogador', 'Your player', 'Tu jugador', 'Il tuo giocatore', 'Ton joueur'),
    aviso: X('Jogador caído: chute para fora ou fique parado', 'Player down: kick it out or stand still', 'Jugador caído: tíralo fuera o quédate quieto', 'Giocatore a terra: calcia fuori o resta fermo', 'Joueur au sol : dégage en touche ou reste immobile'),
  };
  const t = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
  const sorte = (L) => L[Math.floor(Math.random() * L.length)], tenta = (f) => { try { return f(); } catch (e) { return undefined; } };
  const nome = (p) => { const n = p.voce && PARTIDA.usuario && PARTIDA.usuario.nome; return n && n !== 'Você' ? n : p.voce ? T(TX.seu) : p.name; };
  let VS = null, S = null, FORCA = null;
  const REGRA = { FP_IA: 0.5, PARADO: 3, LEVE_CHAO: 0.5, MEDIA_CHAO: 0.9, MAX: 16, DOR: 0.001, DOR_MAX: 0.33, FORA: [13, 21], FORA_VOCE: [6, 9], PESADAS: 3 };

  // ================================================================== AS POSES (as mesmas contas do vestiario.js; mãos = [frente, altura, lado] a partir do chão embaixo do quadril)
  const PE = [-0.3, -0.5, -1], PD = [-0.3, -0.5, 1];
  // rolar: quanto o corpo deitado vira de lado (em volta do próprio comprimento). Pose que não está aqui não vira
  const ROLA = { cRola: (c) => 1.12 + sin(c * 1.6) * 0.22, cEncolhe: (c) => -1.2 + sin(c * 1.1) * 0.08 };
  const NO_CHAO = new Set(['cJoelho', 'cRola', 'cEncolhe', 'cBraco', 'cRosto', 'cBruco', 'cTorno', 'cCoxa', 'cPerna', 'cSentaChora', 'cCalma', 'xAjoelha']);
  function poses() {
    const PO = VS.PO; if (PO.cJoelho) return;
    Object.assign(PO, {
      // ---- no chão
      cJoelho: (c) => { const q = sin(c * 2.7); return { y: -0.6, lean: 1.08 + q * 0.07, cab: 0.42 + q * 0.05, lRz: 2.62 + q * 0.04, jR: -2.0, lLz: 1.95 + sin(c * 1.3) * 0.08, jL: -1.15, mE: [0.1, 0.43, 0.0], mD: [0.1, 0.41, 0.21], pE: PE, pD: PD }; },   // de costas, puxando o joelho para o peito
      cRola: (c) => { const q = sin(c * 2.4); return { y: -0.6, lean: 0.95 + q * 0.06, cab: 0.2, lRz: 2.3 + q * 0.05, jR: -1.9, lLz: 2.1 - q * 0.08, jL: -1.7, mE: [0.22, 0.46, 0.0], mD: [0.22, 0.44, 0.2], pE: PE, pD: PD }; },   // rolando de lado, agarrado na perna
      cEncolhe: (c) => ({ y: -0.6, lean: 1.0, cab: 0.1 + sin(c * 1.4) * 0.04, lRz: 2.25, jR: -1.95, lLz: 2.3, jL: -1.85, mE: [0.1, 0.44, -0.12], mD: [0.16, 0.42, 0.14], pE: PE, pD: PD }),   // encolhido de lado
      cBraco: (c) => { const q = sin(c * 3.6); return { y: -0.6, lean: 1.44, cab: 0.86, lLz: 1.54, jL: -0.04, lRz: 2.0 + sin(c * 1.2) * 0.05, jR: -1.0, mD: [-0.42, 0.79, 0.26 + q * 0.12], mE: [-0.04, 0.34, -0.12], pD: [0, 0, 1], pE: [0, 0.3, -1] }; },   // deitado, um braço no alto chamando
      cRosto: (c) => { const q = Math.max(0, sin(c * 3.1)); return { y: -0.6, lean: 1.48, cab: 0.8, lLz: 1.95 + q * 0.12, jL: -1.0 + q * 0.4, lRz: 1.56, jR: -0.03, mE: [-0.68, 0.47, -0.1], mD: [-0.68, 0.47, 0.1], pE: [0.3, 0.6, -1], pD: [0.3, 0.6, 1] }; },   // as mãos no rosto, uma perna batendo o calcanhar
      cBruco: (c) => { const q = c % 2.4 < 1.5 ? Math.abs(sin(c * 7)) : 0; return { y: -0.6, lean: -1.46, cab: -0.62, vira: 0.5, lLz: -1.5, lRz: -1.5, jL: -0.05, jR: -0.25 - Math.max(0, sin(c * 2.2)) * 0.7, mD: [0.8, 0.1 + q * 0.2, 0.36], mE: [0.86, 0.1, -0.3], pD: [0, 1, 1], pE: [0, 1, -1] }; },   // de bruços, batendo a mão no gramado
      cTorno: (c) => { const q = sin(c * 2.2); return { y: -0.58, lean: -0.42 + q * 0.05, cab: -0.05 + (c % 5 > 3.4 ? 0.5 : 0) * suave((c % 5 - 3.4) / 0.4), lLz: 1.53, jL: -0.03, lRz: 2.05, jR: -1.72, mE: [0.42, 0.17, 0.02], mD: [0.42, 0.17, 0.2], pE: PE, pD: PD }; },   // sentado, as mãos no tornozelo; de vez em quando olha para o céu
      cCoxa: (c) => { const q = sin(c * 1.9); return { y: -0.58, lean: -0.16 + q * 0.06, cab: -0.02 + Math.max(0, sin(c * 0.8)) * 0.4, lLz: 2.0, jL: -1.5, lRz: 1.54, jR: -0.04, mE: [0.24, 0.27, 0.02], mD: [0.22, 0.25, 0.2], pE: PE, pD: PD }; },   // sentado, a mão na coxa esticada
      cPerna: (c) => ({ y: -0.6, lean: 1.46, cab: 0.8, lLz: 1.55, jL: -0.03, lRz: 2.72 + sin(c * 1.5) * 0.06, jR: -0.06, mE: [-0.7, 0.36, -0.16], mD: [-0.7, 0.4, 0.08], pE: [0.3, 0.6, -1], pD: [0.3, 0.6, 1] }),   // deitado, a perna no alto (alguém estica)
      cCalma: (c) => ({ y: -0.6, lean: 0.62, cab: 0.1 + sin(c * 1.2) * 0.04, lLz: 1.95, jL: -1.3, lRz: 1.54, jR: -0.03, mE: [-0.42, 0.1, -0.3], mD: [-0.42, 0.1, 0.3], pE: [-1, 0, -0.3], pD: [-1, 0, 0.3] }),   // apoiado nos cotovelos, olhando o tratamento
      cSentaChora: (c) => ({ y: -0.58, lean: -0.42 + sin(c * 6) * 0.012, cab: -0.3, lLz: 2.2, jL: -1.75, lRz: 2.2, jR: -1.75, mE: [0.36, 0.86, -0.07], mD: [0.36, 0.86, 0.07], pE: [0.1, -1, -0.6], pD: [0.1, -1, 0.6] }),   // sentado, o rosto nas mãos
      xAjoelha: (c) => ({ y: -0.31, lean: -0.42 + sin(c * 6) * 0.012, cab: -0.3, lLz: 0.12, lRz: 0.12, jL: -1.66, jR: -1.66, mE: [0.36, 1.13, -0.07], mD: [0.36, 1.13, 0.07], pE: [0.1, -1, -0.6], pD: [0.1, -1, 0.6] }),   // de joelhos, o rosto nas mãos
      // ---- em pé, com dor
      pCoxa: (c) => ({ lean: -0.16, roll: 0.03, cab: -0.24 + sin(c * 2) * 0.05, lRz: 0.2, jR: -0.45 - Math.max(0, sin(c * 3)) * 0.1, mD: [-0.06, 0.62, 0.22], mE: [0.05, 0.9, -0.36], pD: [-1, 0, 0.6], pE: [-0.4, 0, -1] }),   // a mão atrás da coxa
      pJoelho: (c) => ({ lean: -0.78 + sin(c * 2.2) * 0.02, cab: 0.02 + sin(c * 1.1) * 0.08, lLz: 0.04, lRz: 0.3, jR: -0.45, mE: [0.24, 0.56, -0.02], mD: [0.24, 0.55, 0.2], pE: [0, 0, -1], pD: [0, 0, 1] }),   // curvado, as mãos no joelho
      pMancaJoia: (c) => ({ lean: -0.04, cab: 0.05, lRz: 0.16, jR: -0.35, mD: [0.46, 1.24 + sin(c * 2) * 0.01, 0.24], pD: [-0.2, -1, 0.5], mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }),
      pBate: (c) => { const k = Math.max(0, sin(c * 5)); return { y: k * 0.05, lean: -0.03, lLz: 0.02, lRz: 0.25 * k, jR: -0.6 * k, cab: 0.02, mE: [0.16, 0.98, -0.34], mD: [0.16, 0.98, 0.34], pE: [-0.8, -0.4, -0.5], pD: [-0.8, -0.4, 0.5] }; },   // testa a perna no lugar, antes de voltar
      // ---- quem ajuda
      sExamina: (c, a) => { const s = a.ladoM || 1, q = sin(c * 3.6) * 0.04; return { y: -0.3, lean: -0.5, cab: -0.16, lLz: 1.5, jL: -1.55, lRz: -0.1, jR: -1.62, mE: [0.52, 0.33 + q * 0.5, -0.13 * s + q], mD: [0.54, 0.34 - q * 0.5, 0.13 * s + q], pE: [-0.2, 0.2, -1], pD: [-0.2, 0.2, 1] }; },   // um joelho no chão, as mãos na perna dele
      sSpray: (c) => ({ y: -0.3, lean: -0.4, cab: -0.14, lLz: 1.5, jL: -1.55, lRz: -0.1, jR: -1.62, mD: [0.46 + sin(c * 9) * 0.03, 0.56 + sin(c * 13) * 0.015, 0.1], mE: [0.42, 0.6, -0.16], pE: [-0.3, -0.5, -1], pD: [-0.2, -0.4, 1] }),
      sGelo: (c) => ({ y: -0.3, lean: -0.5, cab: -0.14, lLz: 1.5, jL: -1.55, lRz: -0.1, jR: -1.62, mD: [0.54, 0.36 + sin(c * 1.4) * 0.006, 0.06], mE: [0.5, 0.35, -0.12], pE: [-0.2, 0.2, -1], pD: [-0.2, 0.2, 1] }),
      sAgua: (c) => ({ y: -0.3, lean: -0.34, cab: -0.1, lLz: 1.5, jL: -1.55, lRz: -0.1, jR: -1.62, mD: [0.5, 0.74 + sin(c * 1.4) * 0.01, 0.02], mE: [0.3, 0.55, -0.2], pE: [-0.4, -0.4, -1], pD: [-0.2, -0.4, 1] }),
      sFala: (c, a) => { const q = Math.max(0, sin(c * 2.6 + a.r * 6)); return { y: -0.3, lean: -0.24, cab: -0.12 + q * 0.03, lLz: 1.5, jL: -1.55, lRz: -0.1, jR: -1.62, mD: [0.46, 0.66 + q * 0.06, 0.08], mE: [0.34, 0.6, -0.12], pE: [-0.3, -0.5, -1], pD: [-0.3, -0.5, 1] }; },
      sEstica: (c) => ({ lean: -0.3 + sin(c * 1.5) * 0.03, cab: -0.2, lLz: 0.42, jL: -0.5, lRz: -0.22, y: -0.05, mE: [0.42, 0.83, -0.08], mD: [0.42, 0.87, 0.1], pE: [-0.5, -0.6, -0.8], pD: [-0.5, -0.6, 0.8] }),   // de pé, empurrando o pé de quem está com cãibra
      sChama: (c) => { const q = sin(c * 5); return { lean: -0.02, cab: 0.06, mE: [0.16, 1.72, -0.34 + q * 0.16], mD: [0.16, 1.72, 0.34 - q * 0.16], pE: [0, 0, -1], pD: [0, 0, 1] }; },   // os braços no alto: a maca!
      sAgacha: () => ({ y: -0.36, lean: -0.62, cab: 0.2, lLz: 1.35, jL: -2.05, lRz: 1.35, jR: -2.05, lLx: 0.12, lRx: -0.12, mE: [0.34, 0.16, -0.28], mD: [0.34, 0.16, 0.28], pE: [0, 0, -1], pD: [0, 0, 1] }),   // agachado, as mãos no cabo da maca
      sPuxa: (c, a, l) => { const k = suave(l / 0.8); return { lean: mix(-0.5, 0.02, k), cab: -0.05, lLz: 0.3, jL: -0.3, lRz: -0.15, mD: [mix(0.5, 0.42, k), mix(0.72, 1.05, k), 0.06], mE: [0.08, 0.9, -0.36], pD: [-0.3, -0.7, 1], pE: [-0.4, 0, -1] }; },   // puxa pela mão
      // ---- o expulso
      tiraCam: (c, a, l) => { const k = suave(l / 0.75), d = suave((l - 0.95) / 0.4); return { lean: -0.05 + k * 0.06, cab: -0.2 + k * 0.1 - d * 0.1, mE: [mix(mix(0.2, 0.08, k), 0.09, d), mix(mix(0.92, 1.76, k), 0.8, d), mix(mix(0.1, -0.2, k), -0.42, d)], mD: [mix(mix(0.2, 0.08, k), 0.36, d), mix(mix(0.92, 1.76, k), 1.05, d), mix(mix(-0.1, 0.2, k), 0.3, d)], pE: [0.2, -0.2, -1], pD: [0.2, -0.2, 1] }; },   // puxa a camisa por cima da cabeça
      jogaCam: (c, a, l) => { const k = suave(l / 0.22), d = suave((l - 0.22) / 0.2); return { lean: mix(0.08, -0.22, d) * (1 - suave((l - 0.7) / 0.4)), cab: -0.12, vira: 0, mD: [mix(0.36, mix(-0.1, 0.5, d), k), mix(1.05, mix(1.6, 0.75, d), k), 0.36], mE: [0.09, 0.78, -0.42], pD: [-0.4, -0.3, 1], pE: [-0.5, -0.8, -0.7] }; },   // joga no chão
      chutaR: (c, a, l) => { const k = l < 0.28 ? suave(l / 0.28) : 1 - suave((l - 0.28) / 0.16), d = suave((l - 0.28) / 0.14) * (1 - suave((l - 0.6) / 0.4)); return { lean: -0.05 + d * 0.12, cab: -0.2, lRz: -0.7 * k + 1.15 * d, jR: -0.9 * k - 0.1, mE: [0.2 * d, 0.85, -0.5], mD: [-0.1 * d, 0.85, 0.5], pE: [-0.4, 0, -1], pD: [-0.4, 0, 1] }; },
      desculpa: (c) => ({ lean: -0.05, cab: -0.22, mD: [0.2, 1.52, 0.42], pD: [-0.1, -0.7, 1], mE: [0.12, 1.1, -0.16], pE: [-0.4, -0.6, -1] }),   // a mão no alto, a outra no peito: "foi mal"
      empurraLado: (c, a) => { const s = a.ladoE || 1, k = sin(c * 3) * 0.02, A = [0.16 + k, 1.2, s * 0.5], B = [0.42 + k, 1.22, s * 0.34]; return s > 0 ? { lean: -0.08, cab: -0.04, vira: 0.45, mD: A, mE: B, pD: [-0.4, -0.8, 1], pE: [0.2, -0.9, -0.3] } : { lean: -0.08, cab: -0.04, vira: -0.45, mE: A, mD: B, pE: [-0.4, -0.8, -1], pD: [0.2, -0.9, 0.3] }; },   // o companheiro do lado segura ele pelo peito e leva embora
      consola: (c) => ({ lean: -0.34, cab: -0.14, mD: [0.5, 0.99 + sin(c * 2.4) * 0.012, 0.1], mE: [0.05, 0.86, -0.36], pD: [-0.2, -0.5, 1], pE: [-0.4, 0, -1] }),   // a mão no ombro de quem está no chão
      socaParede: (c, a, l) => { const k = l < 0.9 ? Math.max(0, sin(l * 9)) * 0.12 : 0; return { lean: -0.16, cab: -0.5, mD: [0.5 - k, 1.26, 0.16], mE: [0.46, 1.2, -0.18], pD: [-0.2, -0.8, 1], pE: [-0.2, -0.8, -1] }; },
      fora: (c) => ({ lean: -0.05, cab: 0.02, mD: [0.3, 1.36, 0.52], pD: [-0.2, -1, 0.3], mE: [0.05, 0.9, -0.36], pE: [-0.4, 0, -1] }),   // o árbitro aponta a saída
    });
  }

  // ================================================================== O CAMPO: por onde se sai
  const est = () => (PARTIDA.campo.estadio || 'arena'), arena = () => /^arena/.test(est()), quadra = () => PARTIDA.campo.visual === 'futsal';
  const saida = () => (TUNEL.grupo ? 'tunel' : TUNEL.placa && est() !== 'society' ? 'portao' : 'lado');
  const bocaZ = () => (TUNEL.grupo ? -(HALF_W + TUNEL_BOCA) : -BOARD_ZN), fimZ = () => (TUNEL.grupo ? TUNEL.fundoZ + 0.5 : -BOARD_ZN - 0.5);   // no portão, o corte vem quando ele passa por ele
  const treino = () => typeof Historia !== 'undefined' && !!Historia.emTreino && Historia.emTreino();
  const vale = () => !!(S && VS && PARTIDA && S.campo === PARTIDA && !G.desafio && !G.pen && !PARTIDA.criancas && user && !treino());
  const naHistoria = () => typeof Historia !== 'undefined' && !!Historia.emPartida && !!Historia.emPartida();
  const ehVoce = (p) => !!p && (p.voce || (p.isUser && !controleDoTime()));
  const sem = (chave, L) => { const u = S.ult[chave] || (S.ult[chave] = []); let P = L.filter((x) => !u.includes(x)); if (!P.length) { P = L; u.length = 0; } const x = sorte(P); u.push(x); if (u.length > Math.max(1, L.length - 2)) u.shift(); MEMO[chave] = u.slice(); return x; };   // sorteio sem repetir as últimas (vale de uma partida para a outra)
  const MEMO = {};
  function novaPartida() {
    limparTudo(); S = { campo: PARTIDA, vivos: [], quedas: [], fila: [], cena: null, dores: null, chuta: null, fp: null, devolve: null, tregua: null, parado: 0, pesadas: 0, saindo: [], ult: Object.assign({}, MEMO), restos: [] };
    if (!VS) Fases.carregar('vestiario').then((m) => { VS = m; poses(); }, (e) => console.warn('[Socorro] sem as poses (fica o jeito antigo):', e));
  }
  function limparTudo() {
    const s = S; if (!s) return; S = null; avisoFP(false);
    if (s.cena && s.cena.tunel) tenta(() => mostrarTunel(false));
    for (const r of s.restos) { scene.remove(r); tenta(() => r.geometry.dispose()); }
    for (const k in GENTE) { descartarBoneco(GENTE[k].raiz); delete GENTE[k]; } for (const k in COISAS) { const o = COISAS[k]; if (o.parent) o.parent.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); delete COISAS[k]; }
  }

  // ================================================================== QUEM VEM DE FORA (guardados: nascem uma vez por partida, sempre num corte de câmera)
  const GENTE = {}, COISAS = {};
  const PELES = ['#BF8159', '#62402A', '#DDA67E', '#8D5524'];
  function gente(k) {
    if (GENTE[k]) { GENTE[k].raiz.visible = true; return GENTE[k]; }
    const n = Object.keys(GENTE).length, tm = /1$/.test(k) ? 1 : 0, U = PARTIDA.uniformes[tm] || {}, pele = PELES[(n * 3 + 1) % 4], F = n % 2 === 1;
    const R = k.indexOf('medico') === 0 ? { camisa: '#f2f2ee', listra: '#c8202e', gola: '#c8202e', calcao: 0x24304a, meia: 0x24304a, sola: 0xf2f2f2 } : k.indexOf('maq') === 0 ? { camisa: '#e8742a', listra: '#f4e04a', gola: '#1c1c1f', calcao: 0x23262e, meia: 0x23262e, sola: 0x1a1a1a }
      : { camisa: U.gola && U.gola !== U.camisa ? '#2a3346' : '#33405a', listra: U.camisa || '#c8202e', gola: U.camisa || '#c8202e', calcao: 0x2a3346, meia: 0x2a3346, sola: 0xf2f2f2 };   // médico de branco, maqueiro de colete, comissão de agasalho
    const m = marcarFusao(makeAthlete(Object.assign({ numero: '', estilo: F ? 3 : n % 3, nome: ' ', fundoNome: 'rgba(0,0,0,0)', pele, cabelo: ['#1C140F', '#4a2f1c', '#2a2a2a', '#6b4a2b'][n % 4] }, R)));
    scene.add(m.raiz); tenta(() => { m.etiqueta.visible = false; }); GENTE[k] = m; return m;
  }
  const malha = (k, f) => { let o = COISAS[k]; if (!o) { o = COISAS[k] = VS.malha(f); scene.add(o); } o.visible = true; return o; };
  const maca = () => malha('maca', (L) => { L.caixa(1.86, 0.05, 0.5, 0xe8742a, 0, 0, 0); L.caixa(0.3, 0.07, 0.34, 0xf2f2ee, -0.76, 0.055, 0); for (const s of [-1, 1]) { L.caixa(2.94, 0.045, 0.045, 0xc9ced4, 0, -0.012, s * 0.29); for (const q of [-1, 1]) L.caixa(0.16, 0.055, 0.055, 0x1c1c1f, q * 1.42, -0.012, s * 0.29); } });
  const maleta = () => malha('maleta', (L) => { L.caixa(0.3, 0.24, 0.46, 0xc8202e, 0, 0.13, 0); L.caixa(0.305, 0.06, 0.16, 0xf2f2ee, 0, 0.13, 0); L.caixa(0.305, 0.16, 0.06, 0xf2f2ee, 0.002, 0.13, 0); L.caixa(0.04, 0.05, 0.2, 0x1c1c1f, 0, 0.275, 0); });
  // a ambulância: caixa por fora e o vão de trás aberto (o piso, as paredes e a luz de dentro); as portas ficam abertas para os lados. +x = a frente
  function ambulancia() {
    if (COISAS.amb) { COISAS.amb.visible = true; return COISAS.amb; }
    const g = new THREE.Group(), b = 0xf2f2ee, v = 0xc8202e, e = 0x2a2d34, corpo = VS.malha((L) => {
      L.caixa(1.35, 0.9, 2.0, b, 1.75, 0.95, 0); L.caixa(1.0, 0.72, 1.84, 0x24303c, 1.56, 1.72, 0); L.caixa(1.06, 0.07, 1.9, b, 1.53, 2.11, 0);   // a cabine e os vidros
      L.caixa(0.06, 0.5, 1.6, 0x24303c, 2.075, 1.66, 0); L.caixa(0.08, 0.22, 1.98, e, 2.45, 0.5, 0); for (const s of [-1, 1]) { L.caixa(0.05, 0.16, 0.3, 0xfff2c0, 2.44, 0.92, s * 0.76); }
      L.caixa(3.1, 0.12, 2.02, e, -0.48, 0.5, 0); L.caixa(3.1, 0.08, 2.06, b, -0.48, 2.36, 0); for (const s of [-1, 1]) { L.caixa(3.1, 1.76, 0.07, b, -0.48, 1.44, s * 0.98); L.caixa(3.11, 0.2, 0.076, v, -0.48, 1.18, s * 0.985); L.caixa(0.5, 0.14, 0.09, v, -0.5, 1.78, s * 0.985); L.caixa(0.14, 0.5, 0.092, v, -0.5, 1.78, s * 0.985); }
      L.caixa(0.06, 1.74, 1.9, 0xd8dce0, 1.02, 1.43, 0); L.caixa(2.0, 0.34, 0.4, 0x9fb4c8, -0.3, 0.76, -0.72); L.caixa(1.6, 0.05, 0.2, 0xfff6d8, -0.5, 2.28, 0);   // por dentro: a parede da cabine, o banco e a luz
      for (const s of [-1, 1]) { L.caixa(0.9, 1.7, 0.06, b, -2.48, 1.44, s * 1.03); L.caixa(0.91, 0.18, 0.066, v, -2.48, 1.18, s * 1.034); L.caixa(0.5, 0.5, 0.068, 0x24303c, -2.5, 1.86, s * 1.034); }   // as duas portas abertas
      for (const x of [1.6, -1.35]) for (const s of [-1, 1]) { L.caixa(0.7, 0.7, 0.24, 0x18181b, x, 0.35, s * 0.86); L.caixa(0.34, 0.34, 0.25, 0xb0b6be, x, 0.35, s * 0.862); }
    });
    const G1 = new THREE.BoxGeometry(0.3, 0.14, 0.5), lz = [0xff2a20, 0x2a5aff].map((cor, i) => { const m = new THREE.Mesh(G1, new THREE.MeshBasicMaterial({ color: cor })); m.position.set(1.35, 2.22, i ? 0.42 : -0.42); g.add(m); return m; });
    g.add(corpo); g.pisca = (tt) => { lz.forEach((m, i) => { const on = Math.floor(tt * 5 + i) % 2 === 0; m.material.color.setHex(on ? (i ? 0x7aa0ff : 0xff6a58) : (i ? 0x14265c : 0x5c1410)); }); };
    scene.add(g); COISAS.amb = g; return g;
  }

  // ================================================================== O ATOR FORA E DENTRO DAS CENAS
  const EIXO_Y = new THREE.Vector3(0, 1, 0), EIXO_X = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion(), _v = new THREE.Vector3();
  function ator(m, x, z, ang) { const a = VS.ator(m, x, z, ang); a.esc = m.raiz.scale.y || 1; a.depois = (tt, P) => assentar(a, tt, P); m.raiz.visible = true; return a; }
  const rolaDe = (k, c) => (k && ROLA[k.pose] && !k.pts ? ROLA[k.pose](c) : 0);
  // o corpo deitado encosta no chão (nem enterrado nem flutuando) e, nas poses de lado, gira em volta do próprio comprimento
  function assentar(a, tt) {
    if (a.guia || a.y0 > 0) return; let i = a.atos.length - 1; while (i > 0 && a.atos[i].t0 > tt) i--; const k = a.atos[i], b = i > 0 ? suave((tt - k.t0) / 0.35) : 1, r = mix(rolaDe(a.atos[i - 1], tt), rolaDe(k, tt), b), R = a.m.raiz;
    if (Math.abs(r) > 0.005) { const h = 0.74 * a.esc, hx = R.position.x, hy = R.position.y + h, hz = R.position.z; R.quaternion.setFromAxisAngle(EIXO_Y, -a.ang).multiply(_q.setFromAxisAngle(EIXO_X, r)); _v.set(0, h, 0).applyQuaternion(R.quaternion); R.position.set(hx - _v.x, hy - _v.y, hz - _v.z); }
    const ch = NO_CHAO.has(k.pose), ca = i > 0 && NO_CHAO.has(a.atos[i - 1].pose);
    if (ch || (ca && b < 1)) { R.updateMatrixWorld(true); const y = pisoDoBoneco(R, Infinity); if (isFinite(y) && (y < 0 || (ch && b >= 1))) { R.position.y -= y; R.updateMatrixWorld(true); } } else if (a.m) naoEntrarNoChao(a.m);
  }
  // a passagem da pose do jogo para a pose daqui (e a volta): 0,45 s, junta por junta
  const guardarPose = (m) => pecasDe(m).map((o) => [o.position.clone(), o.quaternion.clone()]);
  function misturaPose(m, snap, k) { pecasDe(m).forEach((o, i) => { const s = snap[i]; if (i) o.position.lerpVectors(s[0], o.position.clone(), k); else o.position.y = mix(s[0].y, o.position.y, k); _q.copy(o.quaternion); o.quaternion.copy(s[1]).slerp(_q, k); }); if (k < 1) naoEntrarNoChao(m); }

  // ================================================================== TIRAR DO TIME E DEVOLVER
  function tirarDoTime(p) {
    const L = TEAMS[p.team], i = L.indexOf(p); if (i >= 0) { p._socI = i; L.splice(i, 1); }
    if (G.possession === p) G.possession = null; if (G.passTarget && G.passTarget.p === p) G.passTarget = null; if (G.ultDono === p) G.ultDono = null;
    for (const k of [0, 1]) { if (G.chasers[k] === p) G.chasers[k] = null; if (G.pressers[k] === p) G.pressers[k] = null; if (G.covers[k] === p) G.covers[k] = null; }
    if (p.isUser) { if (G.kick) { G.kick = null; if (KICK_STATES.includes(G.state)) G.state = 'play'; } hideKickUI(); esconderRecepcao(); G.recv = null; G.recvFx = null; if (controleDoTime()) trocarControle(proximoControlavel(p), true); }
    p.out = true; p.socorro = true; p.vx = p.vz = 0; p.running = false;
  }
  function voltarAoTime(p) {
    if (!p.socorro) return; p.socorro = false; p.out = false; if (!TEAMS[p.team].includes(p)) TEAMS[p.team].splice(Math.min(p._socI == null ? 99 : p._socI, TEAMS[p.team].length), 0, p);
    clearFlags(p); p.fall = 0; p.falling = false; p.vx = p.vz = 0; p.controlCd = 0.6;
  }
  // sai de vez: entra o reserva (sem a cena da placa, que já teve a cena dele) ou o time fica com um a menos
  function sairDeVez(p, ambulancia) {
    const eu = p.isUser && !controleDoTime(); G.subsFila = G.subsFila.filter((s) => s.sai !== p); S.vivos = S.vivos.filter((v) => v.p !== p); voltarAoTime(p); let entra = null;
    if (podeTrocar(p.team) && players.includes(p)) {
      const x = p.x, z = p.z; entra = trocarNasListas({ team: p.team, sai: p, motivo: 'lesão' }); descartarBoneco(p.mesh.raiz); if (!ambulancia && !quadra()) tenta(() => sentarNoBanco(p, p.team, true));
      const f = formationTarget(entra, false); entra.x = lim(f && isFinite(f.x) ? f.x : x, -HALF_L + 2, HALF_L - 2); entra.z = lim(f && isFinite(f.z) ? f.z : z, -HALF_W + 2, HALF_W - 2); entra.angle = atkDe(p.team) > 0 ? 0 : PI;
      showToast(t(TX.sai, nome(p), entra.name), '');
    } else { tirarDoTime(p); p.socorro = false; p.mesh.raiz.visible = false; showToast(t(TX.menos, nome(p)), p.team === 0 ? 'bad' : ''); if (eu) virarEspectador(); }
    p.x = p.z = 999; p.saida = null; CORPOS = players.concat(officials); if (eu) S.saiuVoce = true; return entra;
  }

  // ================================================================== CAÍDO NO GRAMADO (o jogo segue)
  const CHAO = { joelho: ['cJoelho', 'cRola', 'cTorno'], coxa: ['cCoxa', 'cBruco', 'cEncolhe'], tudo: ['cJoelho', 'cRola', 'cEncolhe', 'cBraco', 'cRosto', 'cBruco', 'cTorno', 'cCoxa'] };
  function derrubar(p, op) {
    op = op || {}; const h = G.possession || G.lastTouch, a = ator(p.mesh, p.x, p.z, p.angle), v = { p, a, tipo: 'caido', t: 0, motivo: op.motivo || 'falta', L: p.lesao || null, dono: h ? h.team : p.team, fp: {}, snap: guardarPose(p.mesh), outroT: 0 };
    const P1 = op.pose || sem('chao', CHAO.tudo); v.pose = P1; let q = 0;
    if (op.emPe) { q = 1.7 + Math.random() * 0.9; a.faz(0.001, op.emPe); if (P1 !== op.emPe) { a.faz(q, 'joelhoUm'); a.faz(q + 0.55, P1); q += 0.55; } } else a.faz(0.001, P1);
    if (P1 !== op.emPe) { let tt = q + 3.4 + Math.random() * 2; const O = ['cBraco', P1, 'cRosto', 'cBraco', P1, 'cEncolhe', 'cBraco', P1]; for (const o of O) { a.faz(tt, o); tt += 2.6 + Math.random() * 2; } }   // muda de posição e volta a chamar
    const eu = p.isUser && !controleDoTime(); tirarDoTime(p); p.fall = 0; p.falling = false; p.stun = 0; p.perda = null; S.vivos.push(v);
    showToast(eu && !op.pesada ? T(TX.voceCaiu) : t(op.pesada ? TX.pesada : op.motivo === 'dor' ? TX.dor : TX.caiu, nome(p)), p.team === 0 ? 'bad' : ''); return v;
  }
  // o núcleo avisa: este jogador acabou de se machucar. true = o socorro cuida dele (a substituição sai depois da cena)
  function lesionou(p, L) {
    if (!vale() || G.pulando || p.role === 'GK' || p.out || quedaDe(p) || p.socorro) return S && S.sentindo === p;
    if (S.sentindo === p) return true;
    const k = FORCA && FORCA.chao != null ? FORCA.chao : L.tipo === 'leve' ? REGRA.LEVE_CHAO : L.tipo === 'média' ? REGRA.MEDIA_CHAO : 1; if (Math.random() >= k) return false;
    S.quedas.push({ p, t: 0, motivo: 'lesao' }); return true;
  }
  const quedaDe = (p) => S.quedas.find((q) => q.p === p), vivoDe = (p) => S.vivos.find((v) => v.p === p);
  // FALTA PESADA: por trás ou de frente com velocidade, ou lance de cartão. Quem levou é atendido do lado de fora e volta depois
  function falta(off, vic, card, info) {
    if (!vale() || G.pulando || vic.role === 'GK' || vic.out || S.pesadas >= REGRA.PESADAS || vivoDe(vic) || S.vivos.length > 1) return;
    const car = info && info.tipo === 'carrinho', rel = off.slideRel || (porTras(off, vic) ? 'tras' : 'lado'), v = Math.hypot(vic.vx, vic.vz);
    const k = card === 'vermelho' ? 0.9 : car && rel !== 'lado' ? 0.6 : car && v > 4.5 ? 0.35 : info && info.porTras && v > 5.5 ? 0.14 : 0; if (Math.random() >= (FORCA && FORCA.pesada ? 1 : k)) return;
    S.pesadas++; const q = quedaDe(vic); if (q) q.pesada = true; else S.quedas.push({ p: vic, t: 0, motivo: 'pesada', pesada: true });
  }

  // ================================================================== A LESÃO FORA DO LANCE. 0,1% por jogador e por partida. Para VOCÊ, na história e na carreira, cada mau hábito soma a sua parte
  function chanceDor() {
    let k = REGRA.DOR; if (!naHistoria()) return k; const ruim = (e) => lim(-(tenta(() => Espectros.valor(e)) || 0) / 100, 0, 1), cond = tenta(() => Espectros._ler().cond) || {}, d = tenta(() => HistoriaSave.olhar('cidade')) || tenta(() => HistoriaSave.ler('cidade')) || {};
    k += Math.pow(ruim('saudavel'), 1.2) * 0.1 + Math.pow(ruim('ativo'), 1.2) * 0.08 + (tenta(() => Sono.nivel()) || 0) * 0.014;                // não saudável, sedentário, noites mal dormidas
    if (cond.ressaca) k += 0.03; if (cond.desnutrido) k += 0.03; if (cond.refeicaoPesada) k += 0.01; k += (1 - lim(PARTIDA.usuario.autocuidado == null ? 0.7 : PARTIDA.usuario.autocuidado, 0, 0.7) / 0.7) * 0.03;
    const m = d.metro, H = m && m.lesoesHist, u = H && H[H.length - 1]; if (u && d.dia - u.fim >= 0 && d.dia - u.fim < 21 && !((m.treinoDia || -9) >= u.fim || (d.academia && (d.academia.treinoDia || -9) >= u.fim))) k += 0.06;   // lesão recente e nenhum treino depois dela
    return Math.min(REGRA.DOR_MAX, k);
  }
  function sortearDores() { S.dores = []; for (const p of players) { if (p.role === 'GK' || p.out) continue; if (Math.random() < (ehVoce(p) ? chanceDor() : REGRA.DOR)) S.dores.push({ p, frac: 0.1 + Math.random() * 0.8 }); } }
  function sentir(p, op) {
    op = op || {}; const r = Math.random(), grau = op.grau || (r < 0.3 ? 'nada' : r < 0.66 ? 'leve' : r < 0.91 ? 'média' : 'grave');
    if (grau !== 'nada') { S.sentindo = p; const L = { tipo: grau, jogos: grau === 'leve' ? 0 : grau === 'média' ? 1 + Math.floor(Math.random() * 2) : 4 + Math.floor(Math.random() * 5) }; lesionar(p, L); S.sentindo = null; }
    const emPe = op.emPe || sem('emPe', ['pCoxa', 'pJoelho']), f = op.pose || (grau === 'nada' || grau === 'leve' ? sem('dorF', [emPe, 'cCoxa', 'cJoelho', 'cBraco']) : sem('dorG', ['cCoxa', 'cJoelho', 'cBraco', 'cEncolhe', 'cRosto']));   // em pé com a mão na coxa ou no joelho, sentado, deitado
    return derrubar(p, { motivo: 'dor', emPe, pose: f });
  }

  // ================================================================== O PASSO DO JOGO (chamado pelo EventoRaro.checar, em todo passo)
  function passo(dt) {
    if (!S || S.campo !== PARTIDA) return; if (G.pulando) { resolver(); return; } if (!vale()) return;
    if (!S.dores) { if (G.state !== 'play') return; sortearDores(); }
    for (let i = S.quedas.length - 1; i >= 0; i--) { const q = S.quedas[i], p = q.p; q.t += dt; if (p.out) { S.quedas.splice(i, 1); continue; } if (p.fall >= 0.97 || (q.t > 1.3 && p.fall < 0.02)) { S.quedas.splice(i, 1); const v = derrubar(p, { motivo: q.motivo, pesada: q.pesada }); v.pesada = q.pesada; } }
    const play = G.state === 'play' && !G.sp && !G.kickoffPending;
    for (let i = S.vivos.length - 1; i >= 0; i--) { const v = S.vivos[i]; v.t += dt; abrirEspaco(v); if (v.tipo === 'fora' && play) { v.jogo = (v.jogo || 0) + dt; if (v.jogo > v.dur) retornar(v); } }
    for (let i = S.saindo.length - 1; i >= 0; i--) { const s = S.saindo[i]; s.t += dt; if (s.t > 4 && !naTela(s.a) || s.t > 30) { s.a.m.raiz.visible = false; S.saindo.splice(i, 1); } }
    if (S.dores.length && play && !S.vivos.length && !S.quedas.length) { const f = decorridoPartida(); for (let i = 0; i < S.dores.length; i++) { const D = S.dores[i], p = D.p; if (f < D.frac) continue; if (p.out || p.lesao || !players.includes(p) || f > 0.96) { S.dores.splice(i, 1); break; } if (G.possession === p || !G.possession || dist2D(p, ball) < 7 || p.fall > 0 || p.stun > 0 || p.scripted || G.vantagem || G.apito || G.kick || Math.abs(p.x) > HALF_L - 3) continue; S.dores.splice(i, 1); sentir(p); break; } }
    if (S.tregua) treguar(dt);
    if (play) { const c = S.vivos.find((v) => v.tipo === 'caido' && v.t > 1.1); if (c) comCaido(c, dt); else { S.parado = 0; if (S.chuta) S.chuta = null; avisoFP(false); } } else avisoFP(false);
  }
  const _f = new THREE.Frustum(), _m4 = new THREE.Matrix4();
  function naTela(a) { _m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _f.setFromProjectionMatrix(_m4); return _f.containsPoint(_v.set(a.x, 1, a.z)); }
  // ninguém pisa em quem está no chão
  function abrirEspaco(v) { const r = v.tipo === 'fora' ? 0.8 : 1.0; for (const q of players) if (q !== v.p && !q.out) { const dx = q.x - v.a.x, dz = q.z - v.a.z, d = Math.hypot(dx, dz); if (d < r) { const n = d || 1; q.x = v.a.x + (d ? dx / n : 1) * r; q.z = v.a.z + dz / n * r; } } for (const o of officials) { const dx = o.x - v.a.x, dz = o.z - v.a.z, d = Math.hypot(dx, dz); if (d < r && d > 0) { o.x = v.a.x + dx / d * r; o.z = v.a.z + dz / d * r; } } }

  // com alguém no chão: o fair play de quem tem a bola e a hora de o árbitro parar
  function comCaido(c, dt) {
    const h = G.possession, meu = h && h === user && !G.espectador && !h.out, dir = atkDe(c.dono);
    if (S.fp || G.apito || G.golPend) { avisoFP(false); return; }
    if (S.chuta) { const q = S.chuta; q.t += dt; if (h !== q.p) S.chuta = null; else { q.p.vx = q.p.vz = 0; q.p.angle = turnToward(q.p.angle, q.ang, 8 * dt); if (q.t > 0.5) tirarBola(q); } avisoFP(false); return; }
    if (h && !meu && h.role !== 'GK' && !h.dribleIA) { if (c.quem === h) c.comEle += dt; else { c.quem = h; c.comEle = 0; } if (c.fp[h.team] == null && c.comEle > 0.45) c.fp[h.team] = Math.random() < (FORCA && FORCA.fp != null ? FORCA.fp : REGRA.FP_IA); if (c.fp[h.team] === true) mirarFora(h, c); }
    S.parado = meu && !h.throwIn && Math.hypot(h.vx, h.vz) < 0.6 ? S.parado + dt : 0; if (S.parado >= REGRA.PARADO) { S.parado = 0; mirarFora(h, c); }
    avisoFP(!!meu, S.parado / REGRA.PARADO);
    if (S.chuta || ball.isShot || G.vantagem || G.kick || G.cine || G.recv || G.recvFx) return;
    // a bola mudou de dono, o ataque acabou ou passou muito tempo: o árbitro para o jogo
    const at = ball.x * dir; if (at > HALF_L * 0.18) c.atacou = true; c.outro = h && h.team !== c.dono ? (c.outro || 0) + dt : 0;
    if (c.outro > (meu ? 5 : 0.7) || (c.atacou && at < -1) || (!c.atacou && c.t > (meu ? 10 : 5)) || c.t > REGRA.MAX + (meu ? 4 : 0)) parar(c);
  }
  function parar(c) {
    const h = G.possession, team = h ? h.team : c.dono, dir = atkDe(team), x = Math.min(ball.x * dir, Math.max(HALF_L - 34, HALF_L * 0.3)) * dir, spot = { x: lim(x, -HALF_L + 8, HALF_L - 8), z: lim(ball.z, -HALF_W + 2, HALF_W - 2) };   // bola ao chão, longe do gol: não vira chute direto
    referee.refPose = 'apito'; referee.refPoseT = 1.2; tenta(() => Som.apito(0.5)); G.possession = null; ball.vx = ball.vy = ball.vz = 0;
    antes(() => { Object.assign(ball, { x: spot.x, z: spot.z, y: CONFIG.BALL_R, vx: 0, vy: 0, vz: 0 }); startRestart('falta', team, spot, 'evento'); });
  }

  // ================================================================== O FAIR PLAY
  function mirarFora(p, c) {                          // para que lado da lateral a bola sai com o caminho mais livre
    let m = null, ms = -1e9; for (const s of [-1, 1]) for (const dx of [-7, -3, 0, 3, 7]) { const x = lim(p.x + dx, -HALF_L + 3, HALF_L - 3), z = s * (HALF_W + 2), vx = x - p.x, vz = z - p.z, d = Math.hypot(vx, vz); let folga = 5; for (const q of players) { if (q === p || q.x > 900) continue; const u = lim(((q.x - p.x) * vx + (q.z - p.z) * vz) / (d * d), 0, 1); if (u > 0.02) folga = Math.min(folga, Math.hypot(q.x - p.x - vx * u, q.z - p.z - vz * u)); } const n = Math.min(folga, 2) * 14 - d; if (n > ms) { ms = n; m = { vx: vx / d, vz: vz / d, d }; } }
    S.chuta = { p, c, t: 0, ang: Math.atan2(m.vz, m.vx), m };
  }
  function tirarBola(q) {
    const p = q.p, v = lim(q.m.d * 0.75 + 9, 12, 27); S.chuta = null; p.angle = q.ang; if (G.desarmeLimpo) G.desarmeLimpo = null;
    kickBall(p, q.m.vx * v, lim(q.m.d * 0.12 + 2, 2.4, 5.5), q.m.vz * v); ball.isShot = false; ball.userShot = false; ball.userPass = false; G.passTarget = null; for (const o of players) if (o !== p) o.ignBolaT = Math.max(o.ignBolaT || 0, 2.4);
    S.fp = { team: p.team, p, t: G.time }; showToast(t(TX.fpFez, nome(p)), 'good');
  }
  // a bola saiu: foi fair play? (a IA avisou antes; você ou o time que você controla: qualquer bola posta para fora com alguém no chão)
  function bolaFora(kind, team) {
    const de = 1 - team, c = S.vivos.find((v) => v.tipo === 'caido'), L = G.lastTouch; if (kind !== 'lateral' && kind !== 'tiro de meta') { S.fp = null; return; }
    if (!S.fp && c && c.t > 0.5 && L && L.team === de && ball.lastKicker === L && (L === user && !G.espectador) && (kind === 'lateral' || !ball.userShot)) S.fp = { team: de, p: L, t: G.time };
    const F = S.fp; S.fp = null; if (!F || F.team !== de || G.time - F.t > 12) return;
    S.devolve = { de: team, para: de }; showBanner(TX.fp, de, 2.2, true); tenta(() => Som.palmas(PARTIDA.campo.semTorcida ? 0.25 : 0.8, 3.2)); if (F.p === user && !G.espectador) { G.stats.fairPlay = (G.stats.fairPlay || 0) + 1; if (naHistoria() && !S.premio) { S.premio = true; tenta(() => Espectros.mover('tranquilo', 2, 'fair play')); } }
  }
  const devolvendo = (team) => !!(S && S.devolve && S.devolve.de === team);
  // a cobrança que devolve a bola: para o jogador do outro time mais seguro (perto do gol dele e sem ninguém no caminho)
  function devolver(p, sp) {
    const D = S && S.devolve; if (!D || D.de !== sp.team || !vale()) return false; S.devolve = null; if (sp.kind !== 'lateral' && sp.kind !== 'tiro de meta') return false;
    const dir = atkDe(D.para), longe = sp.kind === 'tiro de meta', B = sp.ballSpot || sp.stand; let m = null, ms = -1e9; for (const q of TEAMS[D.para]) { if (q.out || (q.role === 'GK' && !longe)) continue; const d = dist2D(q, B), n = -Math.abs(d - (longe ? HALF_L : 11)) - q.x * dir * 0.25 - (q === user ? 4 : 0); if (n > ms) { ms = n; m = q; } } if (!m) return false;
    S.tregua = { para: D.para, t: 0, com: 0 }; for (const q of TEAMS[D.de]) if (q !== p) q.ignBolaT = 3; showToast(t(TX.fpDevolve, nomeDoTime(D.para)), 'good'); tenta(() => Som.palmas(PARTIDA.campo.semTorcida ? 0.2 : 0.6, 2.6));
    passTo(p, m, false, longe ? 'long' : sp.pe ? 'pe' : 'throw'); G.passTarget = { p: m, x: G.passTarget ? G.passTarget.x : m.x, z: G.passTarget ? G.passTarget.z : m.z, t: 5 }; return true;
  }
  function treguar(dt) {
    const R = S.tregua, h = G.possession; R.t += dt; if (h && h.team === R.para) R.com += dt;
    if (h && h.team !== R.para) { if (h === user && !G.espectador) { showToast(T(TX.fpQuebrou), 'bad'); tenta(() => Som.vaia(0.8, 3)); if (naHistoria()) tenta(() => Espectros.mover('tranquilo', -2, 'ficou com a bola do fair play')); } S.tregua = null; return; }
    if (R.t > 8 || R.com > 2.2 || (G.state !== 'play' && !KICK_STATES.includes(G.state))) S.tregua = null;
  }
  const intocavel = (h) => !!(S && h && ((S.tregua && h.team === S.tregua.para) || (S.chuta && S.chuta.p === h) || (S.parado > 0.3 && h === user)));   // ninguém dá o bote nele agora
  // a IA obedece: quem vai jogar para fora para e se vira; quem está devolvendo recua para a posição
  function ia(p) {
    if (!S || (!S.chuta && !S.tregua)) return null; if (S.chuta && S.chuta.p === p) return { vx: 0, vz: 0 };
    if (S.tregua && p.team !== S.tregua.para && p.role !== 'GK' && G.possession !== p) { const f = formationTarget(p, false); return seek(p, f.x, f.z, CONFIG.AI_WALK); } return null;
  }
  // o aviso com a barrinha dos 3 segundos
  let AV = null;
  function avisoFP(on, k) {
    if (!on) { if (AV && AV.on) { AV.el.style.display = 'none'; AV.on = false; } return; }
    if (!AV) { const el = document.createElement('div'); el.id = 'avisoFairPlay'; el.style.cssText = 'position:absolute;left:50%;top:21%;transform:translateX(-50%);z-index:12;pointer-events:none;background:rgba(12,14,20,.82);border:2px solid #f4f4ee;color:#f4f4ee;font-family:Silkscreen,monospace;font-size:11px;line-height:1.35;padding:5px 10px 8px;text-align:center;max-width:58%;box-sizing:border-box'; const tx = document.createElement('div'), b = document.createElement('div'), f = document.createElement('div'); b.style.cssText = 'height:4px;margin-top:4px;background:rgba(255,255,255,.22)'; f.style.cssText = 'height:100%;width:0;background:#ffd24a'; b.appendChild(f); el.append(tx, b); (document.getElementById('raizJogo') || document.body).appendChild(el); AV = { el, tx, f, on: false }; }
    if (!AV.on) { AV.tx.textContent = T(TX.aviso); AV.el.style.display = 'block'; AV.on = true; } AV.f.style.width = Math.round(lim(k || 0, 0, 1) * 100) + '%';
  }

  // ================================================================== LÁ FORA, E A VOLTA
  function lugarFora(p) {                             // a lateral sem bancos, na metade em que o bandeirinha não corre
    const ar = PARTIDA.regras.impedimento ? officials.find((o) => o.role === 'AR' && o.lineZ > 0) : null, s = ar ? -Math.sign(atkDe(ar.cobre)) : Math.sign(p.x) || 1;
    let x = lim(Math.abs(p.x) * (Math.sign(p.x) === s ? 1 : 0.3), 6, HALF_L - 9); for (let n = 0; n < 4; n++) if (S.vivos.some((v) => v.tipo === 'fora' && Math.abs(v.a.x - s * x) < 3)) x = x > HALF_L - 14 ? x - 9 : x + 3.2;   // um ao lado do outro
    return { x: s * x, z: HALF_W + Math.min(2.2, (BOARD_Z - HALF_W) * 0.55) };
  }
  // o massagista que está livre (o outro pode estar lá fora com alguém)
  const massagista = (t1) => gente(['mas', 'masb', 'masc'].map((k) => k + t1).find((k) => !GENTE[k] || !(S.vivos.some((v) => v.m && v.m.m === GENTE[k]) || S.saindo.some((s) => s.a.m === GENTE[k]))) || 'masd' + t1);
  function ficarFora(p, L, mas) {
    const v = { p, tipo: 'fora', t: 0, a: ator(p.mesh, L.x, L.z, -PI / 2), dur: 0, L: p.lesao, pose: 'cTorno' }, R = ehVoce(p) ? REGRA.FORA_VOCE : REGRA.FORA; v.dur = R[0] + Math.random() * (R[1] - R[0]);
    v.a.atos.length = 0; v.a.atos.push({ t0: -9, x: L.x, z: L.z, ang0: 0, ang: 0, pose: sorte(['cCoxa', 'cCalma']) }); v.a.faz(v.dur * 0.62, 'joelhoUm'); v.a.faz(v.dur * 0.62 + 0.6, 'pBate', -PI / 2);
    const b = ator(mas || massagista(p.team), L.x + 1.15, L.z + 0.12, PI); b.atos.length = 0; b.atos.push({ t0: -9, x: b.x, z: b.z, ang0: PI, ang: PI, pose: sorte(['sSpray', 'sExamina', 'sGelo']) }); b.faz(v.dur * 0.62 + 0.3, 'palmas'); v.m = b; p.x = L.x; p.z = L.z; S.vivos.push(v); return v;
  }
  function retornar(v, calado) {
    const p = v.p, i = S.vivos.indexOf(v); if (i >= 0) S.vivos.splice(i, 1); VS.soltar(p.mesh); p.x = v.a.x; p.z = v.a.z - (v.tipo === 'fora' ? 0.4 : 0); p.angle = v.tipo === 'fora' ? -PI / 2 : p.angle; voltarAoTime(p);
    if (v.m) { if (calado) v.m.m.raiz.visible = false; else { const s = Math.sign(v.m.x) || 1; v.m.anda(v.t, [[v.m.x + s * 26, v.m.z]], 1.6); S.saindo.push({ a: v.m, t: 0, t0: v.t }); } }
    if (!calado) { referee.refPose = 'segue'; referee.refPoseT = 1.2; showToast(t(TX.volta, nome(p)), p.team === 0 ? 'good' : ''); }
    p.x = lim(p.x, -BOARD_X + 0.6, BOARD_X - 0.6);
  }
  // resolve tudo já, sem cena (fim do tempo, pulo para o resultado): quem não pode seguir é trocado, o resto volta
  function resolver(soFim) {
    if (!S) return; if (S.cena) terminar(); avisoFP(false); S.chuta = S.fp = S.devolve = S.tregua = null;
    let acaba = null; for (const it of S.fila.splice(0)) { if (it.tipo === 'expulso') sumir(it.p); if (it.fim) acaba = it.fim; }
    for (const q of S.quedas.splice(0)) if (q.p.lesao && q.p.lesao.tipo !== 'leve' && !soFim) sairDeVez(q.p, true);
    for (const v of S.vivos.slice()) { const g = v.L && v.L.tipo !== 'leve' && v.tipo === 'caido'; retornar(v, true); v.p.x = lim(v.p.x, -HALF_L + 1, HALF_L - 1); v.p.z = lim(v.p.z, -HALF_W + 1, HALF_W - 1); if (g && !soFim) sairDeVez(v.p, true); }
    for (const s of S.saindo.splice(0)) s.a.m.raiz.visible = false; if (S.saiuVoce) { S.saiuVoce = false; if (!G.pulando) mostrarAvisoEspectador(); } if (acaba && !soFim) { G.state = 'play'; acaba(); }
  }

  // ================================================================== A ESPERA E AS CENAS
  // chamado antes de a bola voltar: há cena para mostrar? Ela roda agora e, no fim, chama depois(). kind/team: a reposição que ia sair
  function antes(depois, kind, team) {
    if (!S || S.cena) return false; if (G.pulando || !vale()) { if (S.fila.length || S.vivos.length || S.quedas.length) resolver(); return false; }
    if (kind) bolaFora(kind, team);
    for (const q of S.quedas.splice(0)) if (!q.p.out) { const v = derrubar(q.p, { motivo: q.motivo, pesada: q.pesada }); v.pesada = q.pesada; v.t = 0.01; }
    const L = S.fila.splice(0); for (const v of S.vivos) if (v.tipo === 'caido') L.push({ tipo: 'atende', v }); if (!L.length) return false;
    S.chuta = S.fp = null; avisoFP(false); const foul = G.foul; G.foul = null; const prox = () => { const it = L.shift(); if (!it) { G.state = 'play'; const eu = S && S.saiuVoce; if (S) S.saiuVoce = false; depois(); if (eu && G.state !== 'end') mostrarAvisoEspectador(); return; } if (it.fim) { G.state = 'play'; it.fim(); return; } try { it.tipo === 'expulso' ? cenaExpulso(it.p, prox) : cenaAtende(it.v, prox); } catch (e) { console.error('[Socorro]', e); abortar(it, prox); } };
    if (L.some((x) => x.fim)) L.sort((a, b) => (a.fim ? 1 : 0) - (b.fim ? 1 : 0)); prox(); if (G.state !== 'evento' && foul && G.state === 'foul') G.foul = foul; return true;
  }
  function abortar(it, prox) { const c = S.cena; S.cena = null; if (c) fecharCena(c); if (it.tipo === 'expulso') sumir(it.p); else { const g = it.v.L && it.v.L.tipo !== 'leve'; retornar(it.v, true); if (g) sairDeVez(it.v.p, true); } prox(); }
  // o núcleo avisa: cartão vermelho. A cena sai antes de a bola voltar; você expulso, a partida acaba no fim dela
  function expulso(p) {
    if (!vale() || G.pulando || S.fila.some((x) => x.p === p)) return false; const v = vivoDe(p); if (v) retornar(v, true); S.quedas = S.quedas.filter((q) => q.p !== p);
    const eu = p.isUser && !controleDoTime(); S.fila.push({ tipo: 'expulso', p }); if (eu) S.fila.push({ tipo: 'fim', p, fim: () => endMatch('expulso') }); return true;
  }
  function sumir(p) { VS && VS.soltar(p.mesh); p.mesh.raiz.visible = false; p.saida = null; p.x = p.z = 999; }

  function abrir(tipo, prox, rotulo) {
    const c = { tipo, t: 0, dur: 99, A: [], P: [], E: [], O: [], prox, pi: -1, semNomes: G.semNomes, fecha: [] }; S.cena = c;
    hideKickUI(); esconderRecepcao(); $('timingLayer').hidden = true; G.kick = null; G.possession = null; ball.vx = ball.vy = ball.vz = 0; ball.y = CONFIG.BALL_R;
    for (const p of players) { p.vx = p.vz = 0; p.kickT = 0; if (!p.out) { p.stun = 0; p.fall = 0; p.falling = false; p.perda = null; p.slideT = 0; p.tackle = 0; p.empurrao = 0; p.slidePose = 0; } } for (const o of officials) { o.vx = o.vz = 0; }
    G.state = 'evento'; G.targetScale = G.timeScale = 1; G.semNomes = true; setLetterbox(true); $('skipBtn').hidden = false; $('cineLabel').textContent = rotulo; return c;
  }
  const entra = (c, p, x, z, ang, pose) => { const a = ator(p.mesh || p, x, z, ang); a.p = p.mesh ? p : null; a.grupo = a.grupoC = c.A; if (pose) a.atos[0].pose = pose; c.A.push(a); return a; };
  // num corte: o ator reaparece em outro lugar, já na pose
  const poe = (a, tt, x, z, ang, pose) => { a.guia = null; a.y0 = 0; a.preso = false; a.toca = false; a.grupo = a.grupoC || null; a.sobre = a._sobre || null; a.atos.length = 0; a.atos.push({ t0: tt - 9, x, z, ang0: ang, ang, pose: pose || 'parado' }); a._vira = null; return a; };
  const plano = (c, t0, cam, faz) => { c.P.push({ t0, cam, faz }); return t0; };
  const quando = (c, t0, f) => c.E.push({ t0, f });
  const corpos = (c) => players.filter((p) => !p.out && p.x < 900).concat(officials.filter((o) => o.mesh && o.mesh.raiz.visible)).filter((p) => !c.A.some((a) => a.p === p));
  // num corte: tira do caminho quem não é da cena (o lugar da ação, o trajeto e a linha da câmera)
  function abrirCaminho(c, pts, r) { for (const p of corpos(c)) for (let n = 0; n < 6; n++) { let mexeu = false; for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[Math.min(i + 1, pts.length - 1)], vx = B.x - A.x, vz = B.z - A.z, l2 = vx * vx + vz * vz, u = l2 ? lim(((p.x - A.x) * vx + (p.z - A.z) * vz) / l2, 0, 1) : 0, qx = A.x + vx * u, qz = A.z + vz * u; let dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d < 0.05) { dx = -vz || 1; dz = vx; d = Math.hypot(dx, dz); } p.x = lim(qx + dx / d * (r + 0.1), -HALF_L - 1, HALF_L + 1); p.z = lim(qz + dz / d * (r + 0.1), -HALF_W - 1, HALF_W + 1); mexeu = true; } if (!mexeu) break; } }
  // de que lado a câmera olha: dentro das placas, com menos gente na frente, perto do ângulo pedido
  function lado(c, x, z, pref, D) { let m = pref, ms = 1e9; for (let i = 0; i < 12; i++) { const g = pref + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.32, cx = x + cos(g) * D, cz = z + sin(g) * D; let n = Math.ceil(i / 2) * 0.5; if (Math.abs(cx) > BOARD_X - 1 || cz > BOARD_Z - 1 || cz < -HALF_W - 1.5) n += 20; if (Math.abs(cx) > HALF_L - 0.5 && Math.abs(cz) < GOAL_HALF + 1.5) n += 20; for (const p of corpos(c)) if (Math.hypot(p.x - cx, p.z - cz) < 1.4) n += 2; if (n < ms) { ms = n; m = g; } } return m; }
  const alvo = (x, z, g, D, alt, ty, anda) => (k) => ({ px: x + cos(g + (anda || 0) * k) * D, py: alt, pz: z + sin(g + (anda || 0) * k) * D, tx: x, ty, tz: z });

  function atualizar(dt) {
    const c = S && S.cena; if (!c) return; c.t += dt;
    let i = c.P.length - 1; while (i > 0 && c.P[i].t0 > c.t) i--; if (i !== c.pi) { c.pi = i; for (const p of c.oculta || []) p.mesh.raiz.visible = true; c.oculta = null; const P = c.P[i]; P.fim = c.P[i + 1] ? c.P[i + 1].t0 : c.dur; if (P.faz) P.faz(P.t0); c.corte = true; }
    for (const e of c.E) if (!e.ok && c.t >= e.t0) { e.ok = true; e.f(e.t0); }
    if (c.t >= c.dur) terminar();
  }
  function camera_() { const c = S.cena, P = c.P[c.pi < 0 ? 0 : c.pi], g = P.cam(suave((c.t - P.t0) / Math.max(0.1, (P.fim || c.dur) - P.t0)), c.t); g.px = lim(g.px, -BOARD_X + 0.7, BOARD_X - 0.7); g.pz = lim(g.pz, -BOARD_ZN + 0.7, BOARD_Z - 0.7); return g; }
  // a cada quadro desenhado, depois das poses do jogo
  function desenhar() {
    if (!S || !VS) return; const c = S.cena;
    for (const v of S.vivos) { if (c && c.v === v) continue; if (!v.p.mesh.raiz.visible && G.state !== 'replay') v.p.mesh.raiz.visible = true; v.a.quadro(v.t); if (v.snap && v.t < 0.45) misturaPose(v.p.mesh, v.snap, suave(v.t / 0.45)); v.p.x = v.a.x; v.p.z = v.a.z; tenta(() => { v.p.mesh.etiqueta.visible = v.p.isUser && !G.semNomes; }); if (v.m) v.m.quadro(v.t); }
    for (const s of S.saindo) s.a.quadro(s.t0 + s.t);
    if (!c || G.state !== 'evento') return;
    for (const a of c.A) { const some = a.some && a.some(c.t); a.m.raiz.visible = !some; if (some) continue; a.quadro(c.t); if (a.snap && c.t < 0.45) misturaPose(a.m, a.snap, suave(c.t / 0.45)); if (a.p) { a.p.x = a.x; a.p.z = a.z; a.p.angle = a.ang; tenta(() => { a.p.mesh.etiqueta.visible = false; }); } }
    for (const f of c.O) f(c.t);
    // corte de câmera; quem está colado nela não aparece
    if (c.corte) { c.corte = false; snapCamera(); updateCameraJa(); const g = camera_(), L = []; for (const p of corpos(c)) { const vx = g.tx - g.px, vz = g.tz - g.pz, l2 = vx * vx + vz * vz || 1, u = ((p.x - g.px) * vx + (p.z - g.pz) * vz) / l2; const w = Math.hypot(p.x - g.px, p.z - g.pz); if ((u > -0.05 && u < 0.72 && Math.hypot(p.x - g.px - vx * u, p.z - g.pz - vz * u) < 0.75 + u * 0.35) || (w < 2.5 && u > -0.1)) { p.mesh.raiz.visible = false; L.push(p); } } c.oculta = L; }
  }
  const updateCameraJa = () => { camera.position.set(cam.px, cam.py, cam.pz); camera.lookAt(cam.tx, cam.ty, cam.tz); };
  function fecharCena(c) {
    for (const p of c.oculta || []) p.mesh.raiz.visible = true; for (const f of c.fecha) tenta(f);
    for (const a of c.A) { VS.soltar(a.m); if (!a.p) a.m.raiz.visible = false; else { a.m.raiz.visible = true; a.p.x = a.x; a.p.z = a.z; a.p.vx = a.p.vz = 0; a.p.angle = a.ang; } }
    for (const k in COISAS) COISAS[k].visible = false; if (c.tunel) { mostrarTunel(false); c.tunel = false; } if (referee.cartao) referee.cartao.visible = false; G.semNomes = c.semNomes; $('cineLabel').textContent = ''; setLetterbox(false); $('skipBtn').hidden = true;
    for (const p of players) if (!p.out && p.x < 900) { p.z = lim(p.z, -HALF_W + 0.5, HALF_W - 0.5); p.x = lim(p.x, -HALF_L + 0.5, HALF_L - 0.5); }
  }
  function terminar() { const c = S && S.cena; if (!c || c.acabou) return; c.acabou = true; S.cena = null; fecharCena(c); if (c.resultado) c.resultado(); c.prox(); if (G.state !== 'evento' && G.state !== 'end') snapCamera(); }
  function limpar() { const c = S && S.cena; if (!c) return; S.cena = null; c.acabou = true; fecharCena(c); }   // a partida acabou no meio da cena

  // ================================================================== A SAÍDA DO EXPULSO
  const REAC = ['discute', 'chora', 'incredulo', 'ironico', 'calado', 'implora'], BEIRA = ['camisa', 'garrafa', 'abraco', 'bronca', 'senta'], TUN = ['direto', 'olha', 'parede'];
  function cenaExpulso(p, prox) {
    const F = FORCA || {}, reac = F.reac || sem('reac', REAC), beira = F.beira || sem('beira', BEIRA), tun = F.saida || sem('tun', TUN), c = abrir('expulso', prox, T(TX.vermelho) + ' · ' + nome(p).toUpperCase()), R0 = referee, sx = p.team === 0 ? -1 : 1, triste = reac === 'chora' || reac === 'calado' || reac === 'implora';
    c.v = null; const px = lim(p.x, -HALF_L + 3, HALF_L - 3), pz = lim(p.z, -HALF_W + 3, HALF_W - 3); let u = Math.atan2(R0.z - pz, R0.x - px); const dr = Math.hypot(R0.z - pz, R0.x - px); if (dr > 6 || dr < 0.6) u = Math.atan2(-pz, -px || 1);
    const ux = cos(u), uz = sin(u), e = entra(c, p, px, pz, u), R = entra(c, R0, px + ux * 1.7, pz + uz * 1.7, u + PI), M0 = TEAMS[p.team].filter((q) => q.role !== 'GK' && !q.out).sort((a, b) => dist2D(a, p) - dist2D(b, p)).slice(0, 2), T1 = 5.0;
    const g = lado(c, px + ux * 0.8, pz + uz * 0.8, u + (Math.sin(u) > 0 ? -1 : 1) * 1.35, 4.2), la = Math.sign(sin(g - u)) || 1, sax = -uz * -la, saz = ux * -la;   // sax/saz: o lado contrário ao da câmera (por onde vem o companheiro)
    abrirCaminho(c, [{ x: px - ux * 2, z: pz - uz * 2 }, { x: px + ux * 2.4, z: pz + uz * 2.4 }], 2.1); abrirCaminho(c, [{ x: px, z: pz }, { x: px + cos(g) * 5, z: pz + sin(g) * 5 }], 1.2);
    plano(c, 0, (k) => ({ px: px + ux * 0.7 + cos(g + k * 0.18) * (4.2 - k * 0.6), py: 1.7, pz: pz + uz * 0.7 + sin(g + k * 0.18) * (4.2 - k * 0.6), tx: px + ux * 0.55, ty: reac === 'chora' ? 0.95 : 1.12, tz: pz + uz * 0.55 }));
    // o árbitro: o cartão no alto, um passo de firmeza e o dedo para fora
    R.sobre = R._sobre = (P, tt) => { const k = 1 - suave((tt - 1.3) / 0.3); if (k > 0) { P.mD = [mix(P.mD[0], 0.14, k), mix(P.mD[1], 1.83, k), mix(P.mD[2], 0.4, k)]; P.pD = [0, 0, 1]; } }; c.O.push((tt) => { if (R0.cartao) { R0.cartao.visible = tt < 1.55; R0.cartao.material.color.setHex(0xe02020); } });
    R.faz(1.6, reac === 'calado' ? 'parado' : 'nega'); R.faz(3.1, 'fora');
    const mate = (i, dx, dz) => { const q = M0[i]; return q ? entra(c, q, px + dx, pz + dz, Math.atan2(-dz, -dx)) : null; }, embora = (tt, a, v) => a.anda(tt, [[a.em(tt).L.x - ux * 3.4 + sax * 0.5, a.em(tt).L.z - uz * 3.4 + saz * 0.5]], v || 1.3);
    let m1 = null;
    if (reac === 'discute') { e.faz(0.4, 'bravo', u); m1 = mate(0, sax * 2.6 - ux * 1.2, saz * 2.6 - uz * 1.2); if (m1) { m1.colado = [e]; e.colado = [m1]; m1.ladoE = la < 0 ? -1 : 1; const ch = m1.anda(1.3, [[px + sax * 0.66 - ux * 0.16, pz + saz * 0.66 - uz * 0.16]], 1.9, u, 'parado'); m1.faz(ch, 'empurraLado'); } e.faz(2.6, 'dedo', u); embora(3.7, e, 1.35); if (m1) embora(3.7, m1, 1.35); }
    else if (reac === 'chora') { e.faz(0.35, 'cabeca'); e.faz(1.2, 'xAjoelha'); m1 = mate(0, sax * 2.4 - ux * 1, saz * 2.4 - uz * 1); if (m1) { m1.colado = [e]; const ch = m1.anda(1.7, [[px + sax * 0.95, pz + saz * 0.95]], 1.6, Math.atan2(-saz, -sax), 'parado'); m1.faz(ch, 'consola'); } }
    else if (reac === 'incredulo') { e.faz(0.3, 'cabeca'); e.faz(1.7, 'cabeca', u + 1.9 * la); e.faz(2.7, 'nega', u + PI - 0.3); embora(3.6, e, 1.2); m1 = mate(0, -ux * 2.5 + sax * 1.2, -uz * 2.5 + saz * 1.2); if (m1) m1.atos[0].pose = 'cabeca'; }
    else if (reac === 'ironico') { e.pal = 6.5; e.faz(0.5, 'palmas', u); e.faz(2.5, 'joia', u); embora(3.4, e, 1.5); m1 = mate(0, -ux * 2.3 + sax * 1.4, -uz * 2.3 + saz * 1.4); if (m1) m1.atos[0].pose = 'cintura'; }
    else if (reac === 'calado') { e.faz(0.4, 'baixa', u); e.faz(1.6, 'desculpa', u); embora(3.2, e, 1.15); m1 = mate(0, -ux * 2.4 + sax * 1.1, -uz * 2.4 + saz * 1.1); if (m1) m1.atos[0].pose = 'baixa'; }
    else { e.faz(0.3, 'maosJuntas', u); e.faz(1.9, 'cabeca', u); e.faz(2.9, 'baixa', u); embora(3.7, e, 1.1); m1 = mate(0, sax * 1.9, saz * 1.9); if (m1) m1.atos[0].pose = 'aponta'; }
    const m2 = mate(1, -ux * 2.2 - sax * 0.6, -uz * 2.2 - saz * 0.6); if (m2) m2.atos[0].pose = sorte(['cintura', 'baixa', 'cabeca']);
    if (!PARTIDA.campo.semTorcida) tenta(() => Som.vaia(0.7, 3.4)); tenta(() => Som.apito(0.3));

    // ---- a beira do campo
    const tipoS = saida(), sf = tipoS === 'lado' ? -sx : sx, bx = sx * (tipoS === 'lado' ? 5 : 2.1),   // sf: para que lado ele se vira (na quadra, para longe do banco)
      bz = -(HALF_W + 1.05), T2 = T1 + 5.3, aux = beira === 'garrafa' || beira === 'camisa' ? null : entra(c, gente('aux' + p.team), 990, 990, 0); if (aux) aux.some = (tt) => tt < T1;
    const sad = (P) => { P.cab -= 0.3; }; if (triste || beira === 'senta') e._sobre = sad;
    plano(c, T1, (k) => ({ px: bx + sf * ((/camisa|senta/.test(beira) ? 3.1 : 1.9) - k * 0.5), py: 1.7, pz: bz + (/camisa|senta/.test(beira) ? 4.3 : 4.6) - k * 0.6, tx: bx + (beira === 'garrafa' ? sf * 0.4 : /abraco|bronca/.test(beira) ? -sf * 0.4 : -sf * 0.1), ty: beira === 'senta' ? 0.8 : 1.05, tz: bz - 0.1 }), (tt) => {
      ficaParado(tt, [m1, m2, R]); abrirCaminho(c, [{ x: bx + sf * 3.4, z: bz + 4.6 }, { x: bx, z: bz }, { x: 0, z: -HALF_W }], 1.7);
      if (TUNEL.grupo) { mostrarTunel(true); c.tunel = true; } poe(e, tt, bx - sf * 0.7, bz + 2.6, -PI / 2); const ch = e.anda(tt, [[bx, bz]], 1.75, -PI / 2, 'parado'), af = sf > 0 ? 0 : PI, ai = PI - af;   // af: de lado para a câmera, para fora; ai: para o lado do túnel
      if (beira === 'camisa') { e.faz(ch + 0.1, 'tiraCam', PI / 2 - sf * 0.5); e.faz(ch + 1.55, 'jogaCam', PI / 2 - sf * 0.5 + (sf > 0 ? 0.9 : -0.9)); e.faz(ch + 2.8, 'cintura'); quando(c, ch + 0.85, () => tirarCamisa(c, p)); quando(c, ch + 1.86, (q) => jogarCamisa(c, e, q)); }
      else if (beira === 'garrafa') { const G3 = garrafas(c, bx + sf * 0.86, bz - 0.06, sf); e.faz(ch + 0.15, 'chutaR', af); quando(c, ch + 0.47, (q) => { G3.t0 = q; tenta(() => Som.toque(0.7)); }); e.faz(ch + 1.3, 'cabeca'); e.faz(ch + 2.4, 'cintura'); }
      else { const ab = beira === 'abraco'; poe(aux, tt, bx - sf * (ab ? 1.5 : 1.12), bz, af, beira === 'bronca' ? 'bravo' : 'parado');
        if (ab) { aux.colado = [e]; e.colado = [aux]; const c2 = aux.anda(ch - 0.3, [[bx - sf * 0.81, bz]], 1.2, af, 'abraca'); aux.faz(c2, 'abraca'); e.faz(ch + 0.2, 'abraca', ai); }
        else if (beira === 'bronca') { e.faz(ch, 'baixa', ai); aux.faz(ch + 1.3, 'dedo'); aux.faz(ch + 2.4, 'nega'); e.faz(ch + 2.2, 'cabeca', ai); }
        else { poe(aux, tt, bx - sf * 1.6, bz - 0.3, 0, 'parado'); e.faz(ch, 'joelhoUm', PI / 2); e.faz(ch + 0.5, 'cSentaChora', PI / 2); aux.colado = [e]; const c2 = aux.anda(ch + 0.7, [[bx - sf * 0.72, bz - 0.12]], 1.2, sf > 0 ? 0.25 : PI - 0.25, 'consola'); aux.faz(c2, 'consola'); } }
    });

    // ---- para dentro (o túnel, o portão ou a lateral da quadra)
    const z0 = tipoS === 'lado' ? bz : -(HALF_W + 0.5), v3 = triste ? 1.55 : 1.85; c.dur = T2 + (tipoS === 'lado' ? 3.4 : Math.min(6.2, (z0 - fimZ()) / v3 + (tun === 'direto' ? 0.02 : 1.1)));
    plano(c, T2, tipoS === 'lado' ? (k) => ({ px: bx - sf * (2.6 - k), py: 1.6, pz: bz + 3.4, tx: bx + sf * (1 + k * 3), ty: 1.0, tz: bz }) : (k) => ({ px: 2.3 * sx - sx * k * 0.6, py: 1.8, pz: z0 + 4.4 - k * 1.1, tx: 0, ty: 1.15, tz: mix(z0 - 0.6, bocaZ(), 0.35 + k * 0.5) }), (tt) => {
      if (aux) aux.some = () => true; abrirCaminho(c, [{ x: 2.6 * sx, z: z0 + 5 }, { x: 0, z: z0 }], 1.8); if (!TUNEL.grupo && TUNEL.placa && tipoS === 'portao') { mostrarTunel(true); c.tunel = true; }
      if (tipoS === 'lado') { poe(e, tt, bx, bz, sf > 0 ? 0 : PI); e.anda(tt, [[bx + sf * 8, bz]], v3); return; }
      poe(e, tt, 0.1, z0, -PI / 2); const bo = bocaZ(); if (tun === 'direto') e.anda(tt, [[0, fimZ() - 0.6]], v3);
      else if (tun === 'olha') { const ch = e.anda(tt, [[0, bo + 0.35]], v3, PI / 2 - 0.4 * sx, triste ? 'baixa' : 'nega'); e.anda(ch + 1.15, [[0, fimZ() - 0.6]], v3); }
      else { const ch = e.anda(tt, [[0.35, bo + 0.2], [TUNEL.grupo ? 0.95 : 0.6, bo - 0.35]], v3, TUNEL.grupo ? -0.25 : -PI / 2, 'baixa'); e.faz(ch, TUNEL.grupo ? 'socaParede' : 'cabeca', TUNEL.grupo ? 0 : -PI / 2); e.anda(ch + 1.1, [[0.2, bo - 1.2], [0, fimZ() - 0.6]], v3); }
      e.some = (q) => q > tt + 0.3 && e.z < fimZ();
    });
    c.resultado = () => sumir(p);
  }
  function tirarCamisa(c, p) { tenta(() => { trocarCamisa(p, true); c.naMao = p; c.O.push(() => { if (c.naMao) moverCamisaNaMao(p, p.mesh, 9); }); }); }
  // a camisa voa da mão e fica no chão, do lado de fora, até o fim da partida
  function jogarCamisa(c, e, t0) {
    const m = e.m._camisaMao; c.naMao = null; if (!m) return; m.visible = false; const o = new THREE.Mesh(m.geometry.clone(), m.material.clone()); o.material.polygonOffset = true; o.material.polygonOffsetFactor = -2; o.material.polygonOffsetUnits = -2; o.position.copy(m.position); o.quaternion.copy(m.quaternion); scene.add(o); S.restos.push(o);
    const p0 = m.position.clone(), q0 = m.quaternion.clone(), g = e.ang, fx = e.x + cos(g) * 1.45, fz = Math.min(e.z + sin(g) * 1.2, -(HALF_W + 0.6)), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0.7)); c.fecha.push(() => { o.position.set(fx, 0.022, fz); o.quaternion.copy(q1); });
    c.O.push((tt) => { const k = lim((tt - t0) / 0.5, 0, 1); o.position.set(mix(p0.x, fx, k), mix(p0.y, 0.022, k * k) + sin(k * PI) * 0.12, mix(p0.z, fz, k)); o.quaternion.copy(q0).slerp(q1, suave(k)); });
  }
  function garrafas(c, x, z, s) {
    const o = [], q = { t0: null }; for (let i = 0; i < 5; i++) { const m = malha('gar' + i, (L) => { L.caixa(0.08, 0.2, 0.08, i % 2 ? 0x2f8fd8 : 0x58b8e8, 0, 0.1, 0); L.caixa(0.05, 0.05, 0.05, 0xf2f2f2, 0, 0.224, 0); }), a = (i - 2) * 0.16; m.position.set(x + (i % 2) * 0.13 * s, 0, z + a); m.rotation.set(0, i, 0); o.push({ m, x: m.position.x, z: m.position.z, vz: (i - 2) * 0.7 - 0.5, vx: s * (1.7 + (i % 3) * 0.5), vy: 2.6 + (i * 7 % 5) * 0.35, g: 6 + i }); }
    c.O.push((tt) => { for (const b of o) { if (q.t0 == null) { b.m.visible = true; continue; } const l = tt - q.t0, T_ = 2 * b.vy / 9.8, k = Math.min(l, T_), d = l > T_ ? (1 - Math.exp(-(l - T_) * 4)) * 0.18 : 0; b.m.position.set(b.x + b.vx * (k + d), Math.max(0.04, b.vy * k - 4.9 * k * k + 0.04), b.z + b.vz * (k + d)); b.m.rotation.set(PI / 2 * Math.min(1, l * 4), b.g * (k + d), b.g * k * 0.5); } }); return q;
  }

  // ================================================================== O ATENDIMENTO
  const CUIDA = ['spray', 'gelo', 'agua', 'estica', 'exame'];
  // o que acontece com ele: volta · fora (atendido lá fora e volta depois) · mancando · apoiado · colo · maca · ambulancia
  function desfecho(v) {
    const p = v.p, L = v.L, F = FORCA || {}; if (F.fim) return F.fim; const ar = arena() && !PARTIDA.campo.semTorcida;
    if (!L || L.tipo === 'leve') return v.pesada ? (Math.random() < 0.88 ? 'fora' : 'volta') : v.pose && v.pose[0] === 'p' ? sem('dl', ['volta', 'fora', 'volta']) : sem('dl', ['fora', 'volta', 'fora']);
    if (!podeTrocar(p.team) && L.tipo === 'média') return 'volta';                                            // sem troca: volta no sacrifício, mancando
    return L.tipo === 'grave' ? (ar ? sem('dg', ['ambulancia', 'maca', 'ambulancia']) : sem('dg', ['maca', 'colo'])) : ar ? sem('dm', ['apoiado', 'maca', 'mancando', 'apoiado']) : sem('dm', ['apoiado', 'colo', 'mancando', 'maca']);
  }
  function cenaAtende(v, prox) {
    const p = v.p, F = FORCA || {}, fim = desfecho(v), c = abrir('atende', prox, T(TX.atende) + ' · ' + nome(p).toUpperCase()); c.v = v; c.fimTipo = fim; const cuida = F.cuida || sem('cuida', v.motivo === 'dor' ? ['estica', 'gelo', 'spray', 'agua'] : CUIDA);
    const x = lim(v.a.x, -HALF_L + 3.4, HALF_L - 3.4), z = lim(v.a.z, -HALF_W + 2.6, HALF_W - 2.6), emPe = v.pose[0] === 'p', gp = Math.atan2(-z, -x || 1), g = lado(c, x, z, gp, 4.4), ang = g + PI / 2 * (Math.sin(g) < 0 ? 1 : -1);   // o corpo fica de lado para a câmera
    const fx = cos(ang), fz = sin(ang), lx = -fz, lz = fx, sg = Math.sign(lx * cos(g) + lz * sin(g)) || 1;                    // f = os pés; l = o lado direito dele; sg: a câmera está desse lado
    const e = entra(c, p, x, z, ang, emPe ? v.pose : v.pose === 'cBruco' ? 'cEncolhe' : v.pose || 'cJoelho'), de = -sg;        // os socorristas ficam do lado de lá (e um na cabeça), para a câmera ver o rosto dele
    const med = entra(c, gente('medico'), 0, 0, 0), mas = entra(c, massagista(p.team), 0, 0, 0), T1 = 2.5, T2 = T1 + 4.4, bx = x + lx * de * 9 + fx * 1.5, bz = z + lz * de * 9 + fz * 1.5;
    const PM = [x + fx * 0.36 + lx * de * 0.86, z + fz * 0.36 + lz * de * 0.86], PB = cuida === 'estica' ? [x + fx * 1.12, z + fz * 1.12] : [x - fx * 0.42 + lx * de * 0.92, z - fz * 0.42 + lz * de * 0.92], aM = Math.atan2(-lz * de, -lx * de), aB = cuida === 'estica' ? ang + PI : Math.atan2(-lz * de + fz * 0.3, -lx * de + fx * 0.3);
    if (dist2D(ball, { x, z }) < 1.8) { ball.x = x + cos(g + 2.6) * 2.4; ball.z = z + sin(g + 2.6) * 2.4; }
    abrirCaminho(c, [{ x: bx, z: bz }, { x, z }, { x: x + cos(g) * 4.6, z: z + sin(g) * 4.6 }], 2.3); abrirCaminho(c, [{ x, z }], 4.2);
    // quem está em volta: o árbitro, dois companheiros preocupados e um adversário
    const R = entra(c, referee, x - fx * 2.5 + lx * de * 0.9, z - fz * 2.5 + lz * de * 0.9, 0, 'cintura'), V = TEAMS[p.team].filter((q) => q.role !== 'GK' && !q.out).sort((a, b) => dist2D(a, p) - dist2D(b, p)).slice(0, 2), O = TEAMS[1 - p.team].filter((q) => q.role !== 'GK' && !q.out).sort((a, b) => dist2D(a, p) - dist2D(b, p)).slice(0, 1), roda = [[-3.3, 2.7], [-1.6, 2.2], [3.7, 3.6]];
    const PR = V.concat(O).map((q, i) => { const w = roda[i], a = entra(c, q, x + fx * w[0] + lx * de * w[1], z + fz * w[0] + lz * de * w[1], 0, i === 2 ? sorte(['cintura', 'maosJuntas', 'baixa']) : sorte(['cabeca', 'cintura', 'baixa', 'aponta'])); return a; }); for (const a of [R].concat(PR)) { a.ang = Math.atan2(z - a.z, x - a.x); a.atos[0].ang = a.atos[0].ang0 = a.ang; a.olho = e; }
    // 1) ele no chão, em primeiro plano, e os socorristas chegando correndo
    plano(c, 0, (k) => ({ px: x + cos(g) * (3.5 - k * 0.3) - fx * 0.5, py: 0.95 + k * 0.2, pz: z + sin(g) * (3.5 - k * 0.3) - fz * 0.5, tx: x + lx * de * 0.6, ty: 0.62, tz: z + lz * de * 0.6 }), () => {
      poe(med, 0, bx, bz, 0); poe(mas, 0, bx + fx * 1.5, bz + fz * 1.5, 0); const d = Math.hypot(PM[0] - bx, PM[1] - bz) / 2.1; med.anda(0, [PM], d, aM, 'sExamina'); mas.anda(0.15, [PB], d * 0.95, aB, cuida === 'estica' ? 'parado' : 'sFala'); if (!emPe) e.faz(1.4, 'cBraco'); else { e.faz(0.7, 'joelhoUm'); e.faz(1.25, 'cCalma'); }
    });
    // 2) o tratamento, de perto
    const lata = cuida === 'spray' ? malha('spray', (L) => { L.caixa(0.065, 0.2, 0.065, 0xe8e8ea, 0, 0, 0); L.caixa(0.068, 0.07, 0.068, 0x2a64b8, 0, -0.01, 0); L.caixa(0.03, 0.035, 0.03, 0x1c1c1f, 0, 0.115, 0); }) : cuida === 'gelo' ? malha('gelo', (L) => { L.caixa(0.2, 0.09, 0.17, 0xbfe4f6, 0, 0, 0); L.caixa(0.09, 0.05, 0.08, 0x2a64b8, 0, 0.065, 0); }) : cuida === 'agua' ? malha('squeeze', (L) => { L.caixa(0.08, 0.2, 0.08, 0x2f8fd8, 0, 0, 0); L.caixa(0.05, 0.06, 0.05, 0xf2f2f2, 0, 0.125, 0); }) : null; if (lata) lata.visible = false;
    const B = maleta(); B.visible = false; let nuv = null;
    plano(c, T1, alvo(x + fx * 0.15, z + fz * 0.15, cuida === 'estica' ? g : g + Math.sign(sin(ang - g)) * 0.42, 3.3, 1.3, 0.5, Math.sign(sin(ang - g)) * 0.14), () => {   // a câmera vem um pouco pelos pés: aparecem o rosto dele e o do médico
     
      poe(med, T1, PM[0], PM[1], aM, cuida === 'spray' ? 'sSpray' : cuida === 'gelo' ? 'sGelo' : cuida === 'agua' ? 'sFala' : 'sExamina'); med.ladoM = de; poe(mas, T1, PB[0], PB[1], aB, cuida === 'estica' ? 'sEstica' : cuida === 'agua' ? 'sAgua' : 'sFala'); med.colado = [e, mas]; mas.colado = [e, med]; e.preso = true; e.colado = [med, mas]; med.preso = mas.preso = true;
      e.atos.length = 0; e.atos.push({ t0: T1 - 9, x, z, ang0: ang, ang, pose: cuida === 'estica' ? 'cPerna' : cuida === 'agua' ? 'cCoxa' : cuida === 'exame' ? 'cBraco' : 'cCalma' }); if (cuida === 'exame') e.faz(T1 + 1.6, 'cRosto'); e.olho = null; B.visible = true; B.position.set(PM[0] + fx * 0.85, 0, PM[1] + fz * 0.85); B.rotation.y = -ang;
      if (/maca|ambulancia/.test(fim)) med.faz(T2 - 1.5, 'sChama', gp); else if (fim === 'volta') med.faz(T2 - 1.3, 'joia');
      if (lata) { const quem = cuida === 'agua' ? mas : med; c.O.push((tt) => { if (tt < T1 || tt > T2) { lata.visible = false; return; } const pn = VS.nomePose(quem), ok = pn === 'sSpray' || pn === 'sGelo' || pn === 'sAgua'; lata.visible = ok && !(tt > T2 - 1.5 && quem.atos.length > 1 && tt >= quem.atos[quem.atos.length - 1].t0); if (!lata.visible) return; quem.m.raiz.updateMatrixWorld(true); _v.set(0, -0.3, 0); quem.m.bracoD.cotovelo.localToWorld(_v); lata.position.copy(_v); lata.rotation.set(0, -quem.ang, cuida === 'spray' ? -0.7 : cuida === 'agua' ? -1.2 : 0); if (cuida === 'gelo') lata.position.y -= 0.05; }); }
      if (cuida === 'spray') { nuv = nevoa(c, () => { if (!lata.visible) return null; return { x: lata.position.x + cos(med.ang) * 0.1, y: lata.position.y - 0.02, z: lata.position.z + sin(med.ang) * 0.1, a: med.ang }; }); }
    });
    FIM[fim](c, { v, p, e, med, mas, R, PR, x, z, g, g2: g - Math.sign(sin(ang - g)) * (cuida === 'estica' ? 0.55 : 0.12), ang, fx, fz, lx, lz, de, sg, T2, B, bx, bz });   // g2: o ângulo do plano seguinte, longe do anterior (corte de verdade)
  }
  function nevoa(c, f) {
    if (!COISAS.nev) { const gE = new THREE.BoxGeometry(0.05, 0.05, 0.05), mt = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }), grp = new THREE.Group(); for (let i = 0; i < 9; i++) grp.add(new THREE.Mesh(gE, mt)); scene.add(grp); COISAS.nev = grp; }
    const N = COISAS.nev; N.visible = true; c.O.push((tt) => { const q = f(), on = !!q && (tt % 1.5) < 1.05; N.visible = on; if (!on) return; N.children.forEach((m, i) => { const k = (tt * 3 + i / 9) % 1; m.position.set(q.x + cos(q.a) * k * 0.16 + sin(i * 5) * 0.03 * k, q.y - k * 0.24, q.z + sin(q.a) * k * 0.16 + cos(i * 7) * 0.05 * k); m.scale.setScalar(0.35 + k * 0.9); }); }); return N;
  }

  // ---- andar em formação (o apoiado, a maca): um trajeto reto e o lugar de cada um nele. membros: [ator, frente, lado, pose(P, f, v, tt)]
  function forma(t0, A, B, v, L) {
    const d = Math.hypot(B.x - A.x, B.z - A.z) || 1, ang = Math.atan2(B.z - A.z, B.x - A.x), ux = cos(ang), uz = sin(ang), em = (tt) => { const s = lim((tt - t0) * v, 0, d); return { x: A.x + ux * s, z: A.z + uz * s, s, v: s > 0 && s < d ? v : 0 }; };
    for (const [a, df, dl, f, y0] of L) { a.preso = true; a.toca = true; a.grupo = null; a.sobre = null; a.guia = (tt) => { const q = em(tt), fa = q.s * 5.28 + (a.r * 6.28), P = Object.assign({}, VS.BASE, q.v > 0.2 ? VS.andando(fa, q.v) : VS.PO.parado(tt, a, 9)); f(P, fa, q.v, tt); return { x: q.x + ux * df - uz * dl, z: q.z + uz * df + ux * dl, ang, f: fa, v: 0, P, y0: typeof y0 === 'function' ? y0(tt) : y0 || 0 }; }; }
    em.fim = t0 + d / v; em.ang = ang; return em;
  }
  // as três poses do trajeto: quem vai apoiado (a perna machucada no ar), quem ampara de um lado e de outro
  const apoiado = (dois, triste, dir) => (P, f, v) => { const k = Math.max(0, sin(f * 0.75)), a = v > 0.2 ? 1 : 0; P.y = -0.03 + k * 0.05 * a; P.lean = -0.16; P.roll = 0; P.cab = triste ? -0.42 : -0.14; P.lLz = sin(f * 0.75) * 0.3 * a; P.jL = -0.12 - 0.35 * Math.max(0, cos(f * 0.75)) * a; P.lRz = 0.46 + sin(f * 0.75) * 0.08; P.jR = -1.05; P.mE = [-0.27, 1.2, -0.62]; P.pE = [-1, 0.1, -0.6]; if (dois) { P.mD = [-0.27, 1.2, 0.62]; P.pD = [-1, 0.1, 0.6]; } else if (dir) { P.mD = [-0.27, 1.2, 0.62]; P.pD = [-1, 0.1, 0.6]; P.mE = [0.24, 0.74, -0.2]; P.pE = [-0.6, -0.2, -1]; } else { P.mD = [0.24, 0.74, 0.2]; P.pD = [-0.6, -0.2, 1]; } };   // dir: quem ampara está à direita
  const ampara = (l) => (P) => { P.lean -= 0.05; P.cab = -0.05; const c1 = l < 0 ? 'mD' : 'mE', c2 = l < 0 ? 'mE' : 'mD', s = l < 0 ? 1 : -1; P[c1] = [-0.24, 0.96, s * 0.42]; P[l < 0 ? 'pD' : 'pE'] = [-1, -0.2, s * 0.6]; P[c2] = [0.24, 1.3, -s * 0.2]; P[l < 0 ? 'pE' : 'pD'] = [-0.2, -1, -s * 0.7]; };
  const segMaca = (atras) => (P) => { P.mE = [atras ? 0.14 : -0.12, 0.76, -0.3]; P.mD = [atras ? 0.14 : -0.12, 0.76, 0.3]; P.pE = [-0.6, 0.1, -1]; P.pD = [-0.6, 0.1, 1]; P.lean = -0.03; };
  const naMaca = (jeito) => (P, f, v, tt) => { Object.assign(P, { y: -0.6, lean: 1.5, roll: 0, lLz: 1.54, lRz: 1.54, lLx: 0.05, lRx: -0.05, jL: -0.02, jR: -0.02, cab: 0.8, vira: 0, pE: [0, 0.3, -1], pD: [0, 0.3, 1], mE: [-0.2, 0.36, -0.12], mD: [-0.2, 0.36, 0.12] }); if (jeito === 'joia') { P.mD = [-0.4, 0.78 + sin(tt * 2.5) * 0.02, 0.22]; P.pD = [0, 0, 1]; } else if (jeito === 'rosto') { P.mE = [-0.7, 0.46, -0.1]; P.mD = [-0.7, 0.47, 0.1]; P.pE = [0.3, 0.6, -1]; P.pD = [0.3, 0.6, 1]; } else if (jeito === 'perna') { P.lRz = 2.05; P.jR = -1.05; P.mE = [-0.7, 0.42, -0.06]; P.pE = [0.3, 0.6, -1]; } };
  const palmasT = () => { if (!PARTIDA.campo.semTorcida) tenta(() => Som.palmas(0.8, 4)); };
  // a boca do túnel (ou o portão): o último plano de quem sai de campo. L = os membros da formação
  function planoSaida(c, tt0, L, v, esc, extra) {
    const tp = saida(), z0 = -(HALF_W - 1.2), zF = tp === 'lado' ? -(HALF_W + 0.95) : fimZ() - 2.2, A = tp === 'lado' ? { x: -3.4, z: -(HALF_W + 1.0) } : { x: 0, z: z0 }, B = tp === 'lado' ? { x: 4.6, z: -(HALF_W + 1.0) } : { x: 0, z: zF }, ponta = Math.max(...L.map((m) => m[1])), d = (tp === 'lado' ? B.x - A.x : z0 - fimZ() - ponta - 0.1) / v; let em = null;
    plano(c, tt0, tp === 'lado' ? (k) => ({ px: -3.6 + k * 4.6, py: 1.7, pz: A.z + 4.6, tx: -2.4 + k * 5.4, ty: 0.95, tz: A.z }) : (k) => ({ px: 3.4 - k * 0.9, py: 1.9, pz: z0 + 5 - k * 1.6, tx: 0, ty: 1.0, tz: mix(z0 - 0.5, bocaZ(), 0.25 + k * 0.6) }), (q) => {
      if (tp !== 'lado') { mostrarTunel(true); c.tunel = true; } ficaParado(q, c.A.filter((a) => a.p && !L.some((m) => m[0] === a))); abrirCaminho(c, tp === 'lado' ? [{ x: 1, z: A.z + 4.6 }, A, B] : [{ x: 3.6, z: z0 + 5 }, { x: 0, z: z0 }, { x: 0, z: -HALF_W - 4 }], 1.9); for (const a of c.A) if (!L.some((m) => m[0] === a) && !a.p) a.some = () => true;
      em = forma(q, A, B, v, L); if (extra) extra(q, em); if (tp !== 'lado') for (const [a] of L) a.some = (w) => w > q + 0.3 && a.z < fimZ(); palmasT();
    });
    c.dur = tt0 + Math.min(d, esc || 5.4); return () => em;
  }
  // quem ficou para trás deixa de ser ator: volta para o jogo, parado, e pode ser tirado do caminho no corte
  const ficaParado = (tt, L) => { const c = S.cena; for (const a of L) if (a) { const i = c.A.indexOf(a); if (i >= 0) c.A.splice(i, 1); VS.soltar(a.m); if (a.p) { a.p.x = a.x; a.p.z = a.z; a.p.angle = a.ang; a.p.vx = a.p.vz = 0; } else a.m.raiz.visible = false; } };
  const FIM = {
    // levanta com a ajuda de um companheiro, testa a perna e segue no jogo
    volta(c, S1) {
      const { p, e, med, mas, PR, x, z, ang, fx, fz, lx, lz, de, T2, g, B, v } = S1, q = PR[0];
      plano(c, T2, alvo(x + fx * 0.4, z + fz * 0.4, S1.g2, 4.4, 1.7, 0.95, -0.12), (tt) => {
        B.visible = false; e.preso = false; const sac = v.L && v.L.tipo !== 'leve'; e.atos.length = 0; e.atos.push({ t0: tt - 9, x, z, ang0: ang, ang, pose: 'cCalma' }); e.faz(tt + 0.35, 'joelhoUm'); e.faz(tt + 1.05, 'parado'); e.faz(tt + 1.7, sac ? 'pJoelho' : 'pBate'); e.faz(tt + 3.1, sac ? 'pMancaJoia' : sorte(['palmas', 'joia']));
        if (q) { poe(q, tt, x + fx * 0.98, z + fz * 0.98, ang + PI, 'sPuxa'); q.atos[0].t0 = tt + 0.2; q.colado = [e]; e.colado = [q]; q.anda(tt + 1.6, [[x + fx * 1.6 + lx * de * 0.5, z + fz * 1.6 + lz * de * 0.5]], 1.1, ang + PI, 'palmas'); }
        poe(med, tt, x + lx * de * 1.5 - fx * 0.3, z + lz * de * 1.5 - fz * 0.3, Math.atan2(-lz * de, -lx * de), 'parado'); med.preso = mas.preso = false; poe(mas, tt, x + lx * de * 1.9 + fx * 0.8, z + lz * de * 1.9 + fz * 0.8, Math.atan2(-lz * de, -lx * de), 'palmas'); for (const [a, d0, f0] of [[med, 1.5, -0.3], [mas, 1.9, 0.8]]) a.anda(tt + 2.3, [[x + lx * de * (d0 + 6) + fx * f0, z + lz * de * (d0 + 6) + fz * f0]], 1.7); palmasT();
      });
      c.dur = T2 + 4.3; c.resultado = () => { const v0 = v; retornar(v0, true); if (p.lesao && p.lesao.tipo !== 'leve') p.mancando = true; };
    },
    // sai amparado pela lateral, é atendido do lado de fora com o jogo rolando e volta quando o árbitro deixa
    fora(c, S1) {
      const { p, e, med, mas, R, PR, T2, B, v } = S1, L = lugarFora(p), s = -Math.sign(L.x), A = { x: L.x + s * 3.4, z: HALF_W - 1.6 }, D = { x: L.x + s * 0.3, z: L.z }, sozinho = true;   // um só ampara, do lado de fora: dois tapavam ele
      plano(c, T2, (k) => ({ px: L.x - s * (3.9 - k * 0.5), py: 1.65, pz: HALF_W - 1.3 - k * 0.7, tx: mix(A.x, L.x + s * 0.4, 0.25 + k * 0.65), ty: 0.95, tz: mix(HALF_W - 1, L.z, k) }), (tt) => {
        B.visible = false; ficaParado(tt, [R].concat(PR)); abrirCaminho(c, [{ x: L.x - s * 3.9, z: HALF_W - 1.7 }, A, D], 2); if (sozinho) med.some = () => true; const lm = -s, M = [[e, 0, 0, apoiado(!sozinho, false, lm > 0)], [mas, 0.02, 0.56 * lm, ampara(lm)]]; if (!sozinho) M.push([med, 0.02, -0.56 * lm, ampara(-lm)]); forma(tt, A, D, 1.15, M); palmasT();   // lm: o massagista fica do lado de fora do campo (não tapa ele)
      });
      c.dur = T2 + Math.hypot(D.x - A.x, D.z - A.z) / 1.15 + 0.2; c.resultado = () => { const i = S.vivos.indexOf(v); if (i >= 0) S.vivos.splice(i, 1); ficarFora(p, L, mas.m); mas.m.raiz.visible = true; showToast(t(TX.fora, nome(p)), p.team === 0 ? 'bad' : ''); };
    },
    // sai andando sozinho, mancando, com o rosto na camisa; o massagista vai ao lado
    mancando(c, S1) {
      const { p, e, mas } = S1, f = (P, fa, v) => { P.cab = -0.4; P.roll = sin(fa) * 0.05; P.lRz *= 0.45; P.jR = -0.15; P.y -= Math.max(0, -sin(fa)) * 0.03 * (v ? 1 : 0); P.lean = -0.14; P.mE = [0.27, 1.46, -0.07]; P.mD = [0.27, 1.46, 0.07]; P.pE = [0.2, -0.8, -1]; P.pD = [0.2, -0.8, 1]; };
      planoSaida(c, S1.T2, [[e, 0, 0, f], [mas, -0.1, 0.78, (P) => { P.mE = [0.1, 1.2, -0.46]; P.pE = [-0.4, -0.8, -0.6]; }]], 1.15, 5.6); levanta(c, S1); c.resultado = () => sairDeVez(p);
    },
    apoiado(c, S1) {
      const { p, e, med, mas } = S1; planoSaida(c, S1.T2, [[e, 0, 0, apoiado(true, Math.random() < 0.6)], [mas, 0.02, -0.56, ampara(-1)], [med, 0.02, 0.56, ampara(1)]], 1.15, 5.8); levanta(c, S1); c.resultado = () => sairDeVez(p);
    },
    // sem maca por perto: um companheiro leva no colo
    colo(c, S1) {
      const { p, e, mas, PR } = S1, q = PR[0] || mas, L = [[q, 0, 0, (P) => { P.lean = 0.1; P.cab = 0.0; P.mE = [0.4, 0.98, -0.3]; P.mD = [0.4, 0.98, 0.32]; P.pE = [-0.5, -0.8, -0.7]; P.pD = [-0.5, -0.8, 0.7]; }], [e, 0.5, 0.02, (P, f, v, tt) => { Object.assign(P, { y: -0.36, lean: 1.02, roll: 0, lLz: 2.0, lRz: 1.96, jL: -1.35, jR: -1.2, cab: 0.55, vira: 0, mE: [0.06, 0.66, -0.1], mD: [0.06, 0.66, 0.12], pE: [0, 0, -1], pD: [0, 0, 1] }); }, 0.6]];
      if (q !== mas) L.push([mas, -0.15, -0.95, (P) => { P.cab = -0.08; }]); const g = planoSaida(c, S1.T2, L, 1.1, 5.6, () => { const f0 = e.guia; e.guia = (tt) => { const o = f0(tt), k = o.ang; o.ang = k + PI / 2; return o; }; }); levanta(c, S1); c.resultado = () => sairDeVez(p); return g;
    },
    // a maca: os maqueiros levantam com ele em cima e vão para o túnel
    maca(c, S1) { const jeito = sem('jeitoM', ['joia', 'rosto', 'perna', 'quieto']), T3 = erguer(c, S1, jeito), M = maqueiros(c, S1, jeito); planoSaida(c, T3, M.L, 1.5, 5.6, (tt, em) => M.leva(em)); c.resultado = () => sairDeVez(S1.p, S1.v.L && S1.v.L.tipo === 'grave'); },
    // a ambulância entra pela beira do gramado, recebe a maca pela porta de trás e vai embora com as luzes ligadas
    ambulancia(c, S1) {
      const { p, e, T2 } = S1, jeito = sem('jeitoM', ['joia', 'rosto', 'perna', 'quieto']), T3 = erguer(c, S1, jeito), M = maqueiros(c, S1, jeito), am = ambulancia(), s = Math.sign(S1.x) || 1, ax = s * lim(Math.abs(S1.x), 9, HALF_L - 24), az = HALF_W - 3.1, T4 = T3 + 2.7, T5 = T4 + 4.4; am.visible = false;
      const roda = (xx) => { am.position.set(xx, 0, az); am.rotation.y = s > 0 ? 0 : PI; };
      plano(c, T3, (k) => ({ px: ax + s * 1.5, py: 1.5, pz: az - 7.4, tx: ax - s * (0.5 - k), ty: 1.15, tz: az }), (tt) => { am.visible = true; ficaParado(tt, c.A.filter((a) => a.p && a !== S1.e)); for (const a of c.A) a.some = () => true; abrirCaminho(c, [{ x: ax - s * 14, z: az }, { x: ax + s * 26, z: az }], 2.2); abrirCaminho(c, [{ x: ax + s * 1.5, z: az - 7.4 }, { x: ax, z: az }], 1.6); c.O.push((w) => { am.pisca(w); if (w < T4) roda(ax - s * 13 * Math.pow(1 - lim((w - tt) / 2.2, 0, 1), 1.7)); }); tenta(sirene); });
      plano(c, T4, (k) => ({ px: ax - s * 7.8, py: 1.75, pz: az - 4.6 + k * 0.5, tx: ax - s * 3.1, ty: 1.0, tz: az - 0.2 }), (tt) => {
        roda(ax); const A = { x: ax - s * 7.0, z: az }, Bz = { x: ax - s * 4.25, z: az }; for (const m of M.L) m[0].some = null; for (const a of [S1.med]) a.some = () => true; const em = forma(tt, A, Bz, 1.35, M.L); M.leva(em, am);
        const t6 = em.fim + 0.15; M.entra = { t0: t6, d: 2.75, ux: cos(em.ang), y: 0.78 }; for (const m of M.L.slice(0, 1)) { const a = m[0]; a.some = (w) => w > t6 && false; }
        M.abre(t6); palmasT();
      });
      plano(c, T5, (k) => ({ px: ax + s * 2.5, py: 1.6, pz: az - 8.5, tx: ax + s * (1 + k * 13), ty: 1.1, tz: az }), (tt) => { for (const a of c.A) a.some = () => true; M.obj.visible = false; c.O.push((w) => { const l = Math.max(0, w - tt - 0.25); roda(ax + s * Math.min(40, l * l * 2.1)); }); tenta(sirene); });
      c.dur = T5 + 3.4; c.resultado = () => sairDeVez(p, true);
    },
  };
  // ele se levanta com ajuda (o corte para o túnel vem depois): um plano curto, para ninguém pular do chão para a saída
  function levanta() { /* o corte já mostra o grupo andando; o plano do tratamento termina com ele no chão e o médico de pé */ }
  const sirene = () => { const A = Som.audio && Som.audio(), x = A && A.ctx, m = A && (A.master || A.mestre || A.saida); if (!x || !m) return; const o = x.createOscillator(), g = x.createGain(), t0 = x.currentTime + 0.02; o.type = 'triangle'; for (let i = 0; i < 5; i++) { o.frequency.setValueAtTime(640, t0 + i * 0.5); o.frequency.linearRampToValueAtTime(880, t0 + i * 0.5 + 0.25); o.frequency.linearRampToValueAtTime(640, t0 + i * 0.5 + 0.5); } g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.035, t0 + 0.2); g.gain.linearRampToValueAtTime(0.0001, t0 + 2.4); o.connect(g); g.connect(m); o.start(t0); o.stop(t0 + 2.5); };
  // os maqueiros com a maca, em formação. leva(em): a maca acompanha o trajeto; abre(t): os maqueiros param e a maca entra na ambulância
  function maqueiros(c, S1, jeito) {
    const f = c.maq || (c.maq = [entra(c, gente('maqA'), 990, 990, 0), entra(c, gente('maqB'), 990, 990, 0)]), o = c.macaO || (c.macaO = maca()), H = 0.735, M = { obj: o, entra: null, em: null }; for (const a of f) if (!a.some) a.some = () => true; o.visible = false;
    M.L = [[S1.e, 0.1, 0, naMaca(jeito), H + 0.03], [f[0], 1.56, 0, segMaca(false)], [f[1], -1.56, 0, segMaca(true)]]; if (S1.mas && jeito !== 'quieto') M.L.push([S1.mas, 0.1, 0.95, (P) => { P.mE = [0.12, 0.98, -0.42]; P.pE = [-0.6, -0.6, -0.8]; P.cab = -0.12; }]);
    M.leva = (em) => { M.em = em; for (const a of f) a.some = a.some && a.some() === true ? null : a.some; o.visible = true; };
    c.O.push((tt) => { const em = M.em; if (!em || !o.visible) return; const q = em(tt), b = Math.abs(sin(q.s * 5.28)) * 0.012 * (q.v ? 1 : 0); let k = 0; if (M.entra) k = suave((tt - M.entra.t0) / 1.2); o.position.set(q.x + cos(em.ang) * k * (M.entra ? M.entra.d : 0), H + b, q.z + sin(em.ang) * k * (M.entra ? M.entra.d : 0)); o.rotation.y = -em.ang; if (saida() === 'tunel' && !M.entra && q.z < fimZ() - 0.4) o.visible = false; });
    M.abre = (t0) => { const fe = S1.e.guia; S1.e.guia = (tt) => { const r = fe(tt), k = suave((tt - t0) / 1.2); r.x += cos(r.ang) * k * M.entra.d; r.z += sin(r.ang) * k * M.entra.d; return r; }; const fr = f[0], g0 = fr.guia; fr.guia = (tt) => { const r = g0(tt), k = suave((tt - t0 + 0.35) / 0.5), l = -sin(r.ang), m = cos(r.ang); r.x += l * k * 0.95 - cos(r.ang) * k * 0.4; r.z += m * k * 0.95 - sin(r.ang) * k * 0.4; if (k > 0.5) r.P.mE = [0.1, 0.9, -0.4]; return r; }; };   // o da frente sai para o lado e abre passagem
    return M;
  }
  // a maca no chão ao lado, ele em cima e os maqueiros levantando. Devolve a hora do próximo plano
  function erguer(c, S1, jeito) {
    const { e, med, mas, R, PR, x, z, g, ang, lx, lz, de, T2, B, fx, fz } = S1, f = c.maq || (c.maq = [entra(c, gente('maqA'), 990, 990, 0), entra(c, gente('maqB'), 990, 990, 0)]), o = c.macaO || (c.macaO = maca()), Dm = 3.0; f.forEach((a) => { a.some = (tt) => tt < T2; }); o.visible = false;
    const alt = (tt) => mix(0.05, 0.735, suave((tt - T2 - 0.9) / 1.0));
    plano(c, T2, alvo(x, z, S1.g2, 4.3, 1.75, 0.7, 0.14), (tt) => {
      B.visible = false; o.visible = true; med.preso = mas.preso = false; poe(med, tt, x + lx * de * 1.2 + fx * 0.3, z + lz * de * 1.2 + fz * 0.3, Math.atan2(-lz * de, -lx * de), 'parado'); med.olho = e; poe(mas, tt, x + lx * de * 1.35 - fx * 0.75, z + lz * de * 1.35 - fz * 0.75, Math.atan2(-lz * de, -lx * de), 'cintura'); mas.olho = e;
      const par = { x, z }, lon = { x: x + fx, z: z + fz }; e.preso = true; forma(tt + 99, par, lon, 1, [[e, 0.1, 0, naMaca(jeito), (w) => alt(w) + 0.03]]);
      f.forEach((a, i) => { const s = i ? -1 : 1; a.some = null; a.preso = true; a.toca = true; a.grupo = null; a.guia = (w) => { const k = suave((w - tt - 0.9) / 1.0), A = VS.PO.sAgacha(w, a, 9), D = Object.assign({}, VS.BASE, { lean: -0.03 }); segMaca(i === 1)(D); const P = VS.misturar(Object.assign({}, VS.BASE, A, { mE: [i ? 0.2 : -0.12, 0.1, -0.3], mD: [i ? 0.2 : -0.12, 0.1, 0.3] }), D, k); return { x: x + fx * 1.56 * s, z: z + fz * 1.56 * s, ang, f: 0, v: 0, P, y0: 0 }; }; });
    });
    c.O.push((tt) => { if (tt < T2 || tt >= T2 + Dm) return; o.position.set(x, alt(tt), z); o.rotation.y = -ang; }); return T2 + Dm;
  }

  // ================================================================== PARA TESTAR
  function forcar(tipo, p, op) {
    if (tipo === 'opcoes') { FORCA = p || null; return; } FORCA = op || null; p = p || TEAMS[1].find((q) => q.role === 'MID' && !q.out); if (!S.dores) S.dores = [];
    if (tipo === 'expulso') { expulsar(p); p.red = true; antes(() => startRestart('falta', 1 - p.team, { x: lim(p.x > 900 ? 0 : p.x, -20, 20), z: 0 }, 'evento')); } else if (tipo === 'caido') return derrubar(p, op); else if (tipo === 'dor') return sentir(p, op);
    else if (tipo === 'pesada' || tipo === 'atende') { if (op && op.grau) { S.sentindo = p; lesionar(p, { tipo: op.grau, jogos: 2 }); S.sentindo = null; } const v = derrubar(p, op); v.pesada = tipo === 'pesada'; antes(() => startRestart('falta', p.team, { x: lim(p.x > 900 ? 0 : p.x, -20, 20), z: 0 }, 'evento')); return v; }
  }
  window.Socorro = {
    novaPartida, passo, atualizar, desenhar, camera: camera_, terminar, limpar, resolver, antes, expulso, lesionou, falta, ia, intocavel, devolver, devolvendo, forcar, chanceDor,
    ativo: () => !!(S && S.cena), naBoca: () => !!(S && S.cena && S.cena.tunel), semCamera: () => !!(S && user && user.socorro), get estado() { return S; }, REGRA, _tx: TX, _coisas: COISAS, _tudo: () => { maca(); maleta(); ambulancia(); },
  };
  window.FutebolJS.registrarFase({ id: 'socorro', nome: 'O socorro, a saída do expulso e o fair play', nucleoMinimo: '9.6.0', iniciar: async () => {} });
})();
