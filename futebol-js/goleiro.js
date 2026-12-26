/* =====================================================================
   FUTEBOL JS · goleiro.js · (8.14.0, pedido do Herick) VOCÊ NO GOL
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'goleiro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: o
     jogo.js (gkVoce() = o SEU personagem está no gol e você não controla o time inteiro) pelos ganchos de window.Goleiro. Sem este arquivo
     (não baixou), o seu goleiro é jogado pela IA de sempre (gkThink): a partida nunca trava.
   - O PEDIDO: "um sistema de defesas, que a gente tenha que pular para cima, ou por baixo, para defender chutes que vêm ao gol. Acertar o
     tempo, a distância, o lado... Tudo conta. Assim como um sistema de defender as cobranças de pênaltis em caso de decisões."
   - A DEFESA (M, o "momento"): saiu um chute que vai no gol (ou raspando), o tempo desacelera e um anel fecha em volta do ponto por onde a
     bola vai passar. Você decide três coisas de uma vez:
       LADO e DISTÂNCIA ... o direcional: parado = no meio; de leve = mergulho curto; até o fim = o mais longe que ele alcança
       ALTURA ............ o botão ALTO ou BAIXO (no meio: pular para cima ou ajoelhar)
       TEMPO ............. quando você aperta: o certo é quando o anel fecha
     O resultado sai na hora em que você aperta (resolver) e a animação já nasce certa: se defendeu, as mãos chegam na bola; se não, ele
     mergulha para onde você mandou. A chance depende do acerto, da força e da distância do chute, da habilidade GOLEIRO e do nível.
     Defendeu: encaixa, espalma ou dá rebote (depende da qualidade). Não apertou nada: só pega o que vem fraco em cima dele.
   - ANTES DO CHUTE: ele fica onde você deixou (8.15.1, pedido do Herick: "não quero que o goleiro volte automaticamente para o gol"). Sem o direcional
     só vai buscar uma bola solta e mansa dentro da área. Cruzamento na área: AGARRAR ou SOCAR (tem que dar tempo de chegar; com gente em volta,
     socar é mais seguro). ORIENTAR (a zaga aperta mais por uns segundos) e PEDIR RECUO.
   - TOMAR A BOLA (8.15.1, pedido do Herick): com o adversário a até ~10 m, em qualquer lugar do campo. Você na área: TOMAR A BOLA (corre até ele e se joga
     com as mãos) ou ABAFAR (abre o corpo, cobre o meio). Fora dela: CARRINHO (corre e desliza) ou DESARMAR (em pé), as mesmas regras de quem joga na
     linha: por trás é falta, e carrinho por trás no último homem é vermelho. Puxar o direcional para trás desiste da corrida. E ir para cima dele, sem
     apertar nada, já tenta tomar quando os corpos se encontram (irParaCima): pela frente ou de lado, nunca por trás.
   - A VELOCIDADE (8.15.1, pedido do Herick): o botão 1X, 2X, 4X fica sempre ao lado do mapa (#gkVel). Quando o lance vem para o seu lado volta sozinho para 1X (você
     pode subir de novo) e, quando a bola se afasta, retoma o que você tinha escolhido. No chute, no pênalti e com a bola com você é sempre 1X.
   - COM A BOLA: o que já existia (7.4.17): 5 s na mão, PASSAR, BOLA LONGA, larga no pé fora da área.
   - PÊNALTI: na partida (penaltiAdv) e na disputa (penaltis.js chama penPrepara/penChutou). O batedor já sabe onde vai bater e às vezes entrega
     com o olhar (a dica é verdade em ~3 de cada 4). Pulou cedo demais: ele pode trocar o canto. Um botão de PROVOCAR tira a calma dele.
   - TREINO: treino(op) arma chutes em sequência para você defender (a aula do João, o CT, o seu Nonato). Quem chama passa o cenário.
   - O QUE FICA: G.stats (defesas, dificeis, penDefendidos, penContra, cruzGk, saidasGk, falhas, noGolGk). A nota sai do notaPorPosicao (jogo.js).
   - Tempo: tudo anda em passo(), chamado pelo stepGame, então a pausa segura o momento.
   - DESEMPENHO: 2 anéis e nenhuma luz; a trave e a rede translúcidas usam 2 materiais criados uma vez; a previsão da bola é uma conta por quadro só durante o chute; HUD só escreve quando muda.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (l) => l[Math.floor(Math.random() * l.length)], PI = Math.PI;
  const TX = {
    sairT: X('SAIR', 'EXIT', 'SALIR', 'ESCI', 'QUITTER'),
    alto: X('ALTO', 'HIGH', 'ALTO', 'ALTO', 'HAUT'), baixo: X('BAIXO', 'LOW', 'BAJO', 'BASSO', 'BAS'),
    sair: X('TOMAR A BOLA', 'WIN THE BALL', 'ROBAR LA PELOTA', 'PRENDI LA PALLA', 'PRENDRE LE BALLON'), abafar: X('ABAFAR', 'SPREAD', 'ACHICAR', 'COPRIRE', 'FAIRE ÉCRAN'),
    agarrar: X('AGARRAR', 'CATCH', 'ATRAPAR', 'PRESA', 'CAPTER'), socar: X('SOCAR', 'PUNCH', 'PUÑOS', 'PUGNI', 'POINGS'),
    orientar: X('ORIENTAR', 'ORGANIZE', 'ORDENAR', 'GUIDARE', 'REPLACER'), recuo: X('PEDIR RECUO', 'ASK BACK PASS', 'PEDIR ATRÁS', 'CHIEDI RETRO', 'EN RETRAIT'),
    provocar: X('PROVOCAR', 'TAUNT', 'PROVOCAR', 'PROVOCA', 'PROVOQUER'),
    tempo: X('TEMPO', 'TIMING', 'TIEMPO', 'TEMPO', 'TEMPS'), lado: X('LADO', 'SIDE', 'LADO', 'LATO', 'CÔTÉ'), altura: X('ALTURA', 'HEIGHT', 'ALTURA', 'ALTEZZA', 'HAUTEUR'), dist: X('DISTÂNCIA', 'REACH', 'DISTANCIA', 'DISTANZA', 'DISTANCE'),
    // o que aparece depois da defesa (ou do gol)
    rPerf: X('PERFEITO', 'PERFECT', 'PERFECTO', 'PERFETTO', 'PARFAIT'), rBom: X('BOM', 'GOOD', 'BIEN', 'BUONO', 'BIEN'), rCedo: X('CEDO', 'EARLY', 'ANTES', 'PRESTO', 'TÔT'), rTarde: X('TARDE', 'LATE', 'TARDE', 'TARDI', 'TARD'),
    dEnc: X('Encaixou!', 'Caught it!', '¡La atrapó!', 'Bloccata!', 'Captée !'), dEsp: X('Espalmou!', 'Parried!', '¡La desvió!', 'Respinta!', 'Repoussée !'), dReb: X('Defendeu, mas deu rebote!', 'Saved, but it’s loose!', '¡Atajó, pero dio rebote!', 'Parata, ma c’è ribattuta!', 'Arrêt, mais ballon relâché !'),
    dTapa: X('Tapa por cima do travessão!', 'Tipped over the bar!', '¡La sacó por encima!', 'Sopra la traversa!', 'Claquée au-dessus !'), dPe: X('Defesa com o corpo!', 'Body save!', '¡La sacó con el cuerpo!', 'Parata di corpo!', 'Arrêt du corps !'),
    dFora: X('Leu bem: ela ia para fora', 'Good read: it was going wide', 'Buena lectura: iba afuera', 'Buona lettura: andava fuori', 'Bien lu : elle filait dehors'),
    gRaspou: X('Tocou nela, mas não deu', 'Got a hand to it, not enough', 'La tocó, pero no alcanzó', 'L’ha toccata, ma non basta', 'Touchée, mais pas assez'), gLado: X('Foi para o outro lado', 'Went the wrong way', 'Fue al otro lado', 'Dalla parte sbagliata', 'Parti du mauvais côté'),
    gAlt: X('Errou a altura', 'Wrong height', 'Falló la altura', 'Altezza sbagliata', 'Mauvaise hauteur'), gCedo: X('Pulou cedo demais', 'Dived too early', 'Se tiró antes de tiempo', 'Tuffo troppo presto', 'Plongeon trop tôt'), gTarde: X('Pulou tarde', 'Dived too late', 'Se tiró tarde', 'Tuffo in ritardo', 'Plongeon trop tard'),
    gLonge: X('Não alcançou', 'Couldn’t reach it', 'No llegó', 'Non ci è arrivato|Non ci è arrivata', 'Hors de portée'), gParado: X('Ficou no meio do caminho', 'Never moved', 'Se quedó quieto|Se quedó quieta', 'È rimasto fermo|È rimasta ferma', 'Resté sur place|Restée sur place'), gForte: X('Chute indefensável', 'Unstoppable shot', 'Remate imposible', 'Tiro imparabile', 'Frappe imparable'),
    cAg: X('Subiu e agarrou!', 'Rose and caught it!', '¡Subió y la atrapó!', 'Salito e bloccata!|Salita e bloccata!', 'Montée et captée !'), cSoco: X('Tirou de soco!', 'Punched clear!', '¡Despejó de puños!', 'Respinta di pugno!', 'Dégagée des poings !'), cFalha: X('Saiu e não achou a bola!', 'Came out and missed it!', '¡Salió y no la encontró!', 'Uscita a vuoto!', 'Sortie dans le vide !'), cLonge: X('Longe demais para sair', 'Too far to come out', 'Demasiado lejos para salir', 'Troppo lontano per uscire', 'Trop loin pour sortir'),
    sOk: X('Você saiu nos pés e abafou!', 'You dived at his feet and smothered it!', '¡Saliste a los pies y la tapaste!', 'Uscita bassa e palla tua!', 'Plongeon dans les pieds, ballon étouffé !'), sLonge: X('Longe demais: chegue mais perto', 'Too far: get closer', 'Muy lejos: acércate', 'Troppo lontano: avvicinati', 'Trop loin : rapproche-toi'),
    oZaga: X('Zaga orientada: marcação apertada', 'Defense organized: tight marking', 'Zaga ordenada: marca apretada', 'Difesa guidata: marcatura stretta', 'Défense replacée : marquage serré'), oAtaque: X('Você empurrou o time para a frente', 'You pushed the team forward', 'Empujaste al equipo hacia adelante', 'Hai spinto avanti la squadra', 'Tu as poussé l’équipe vers l’avant'), pRecuo: X('Pedindo o recuo', 'Asking for the back pass', 'Pidiendo el pase atrás', 'Chiedi il retropassaggio', 'Tu demandes la passe en retrait'),
    ajuda1: X('Direcional para o lado da bola. ALTO ou BAIXO quando o anel fechar.', 'Stick toward the ball. HIGH or LOW when the ring closes.', 'Palanca hacia el lado de la pelota. ALTO o BAJO cuando se cierre el anillo.', 'Leva verso il lato della palla. ALTO o BASSO quando l’anello si chiude.', 'Stick du côté du ballon. HAUT ou BAS quand l’anneau se ferme.'),
    ajuda2: X('Bola longe do corpo: direcional até o fim. Perto: de leve.', 'Ball far from you: push the stick all the way. Close: just a little.', 'Pelota lejos del cuerpo: palanca hasta el fondo. Cerca: suave.', 'Palla lontana: leva fino in fondo. Vicina: appena.', 'Ballon loin de toi : stick à fond. Proche : à peine.'),
    ajuda3: X('Bola no meio: solte o direcional. ALTO pula, BAIXO ajoelha.', 'Ball down the middle: release the stick. HIGH jumps, LOW kneels.', 'Pelota al medio: suelta la palanca. ALTO salta, BAJO se arrodilla.', 'Palla al centro: lascia la leva. ALTO salta, BASSO in ginocchio.', 'Ballon au centre : lâche le stick. HAUT saute, BAS s’agenouille.'),
    ajudaP: X('Pênalti: escolha o lado e a altura e pule junto com o chute.', 'Penalty: pick side and height, and dive as the kick is taken.', 'Penal: elige lado y altura y lánzate junto con el remate.', 'Rigore: scegli lato e altezza e tuffati insieme al tiro.', 'Penalty : choisis le côté et la hauteur, plonge au moment du tir.'),
    ajudaT: X('Vá para cima de quem tem a bola. Na área: TOMAR A BOLA. Fora dela: CARRINHO ou DESARMAR.', 'Go at the ball carrier. In the box: WIN THE BALL. Outside it: SLIDE or TACKLE.', 'Ve hacia el que tiene la pelota. En el área: ROBAR LA PELOTA. Fuera: ENTRADA o QUITAR.', 'Vai addosso a chi ha palla. In area: PRENDI LA PALLA. Fuori: SCIVOLATA o CONTRASTA.', 'Va sur le porteur du ballon. Dans la surface : PRENDRE LE BALLON. En dehors : TACLE GLISSÉ ou TACLER.'),
    ajudaC: X('Cruzamento: AGARRAR segura, SOCAR tira o perigo. Não espere demais.', 'Cross: CATCH holds it, PUNCH clears the danger. Don’t wait too long.', 'Centro: ATRAPAR la retiene, PUÑOS despeja. No esperes demasiado.', 'Cross: PRESA la blocca, PUGNI allontana. Non aspettare troppo.', 'Centre : CAPTER le garde, POINGS dégage. N’attends pas trop.'),
    olhoE: X('Ele olhou para a sua esquerda', 'He glanced to your left', 'Miró a tu izquierda', 'Ha guardato alla tua sinistra', 'Il a regardé à ta gauche'), olhoD: X('Ele olhou para a sua direita', 'He glanced to your right', 'Miró a tu derecha', 'Ha guardato alla tua destra', 'Il a regardé à ta droite'), olhoM: X('Ele não tirou o olho do meio do gol', 'He never took his eyes off the middle', 'No quitó la vista del medio', 'Non ha tolto gli occhi dal centro', 'Il fixait le milieu du but'), olhoN: X('Ele não entregou nada', 'He gave nothing away', 'No dejó ver nada', 'Non ha fatto capire niente', 'Il n’a rien laissé voir'),
    trocou: X('Ele viu você pular e trocou o canto', 'He saw you dive and switched corners', 'Te vio saltar y cambió de palo', 'Ti ha visto tuffarti e ha cambiato angolo', 'Il t’a vu plonger et a changé de côté'), prov1: X('Ele perdeu a concentração', 'He lost his focus', 'Perdió la concentración', 'Ha perso la concentrazione', 'Il a perdu sa concentration'), prov2: X('Ele nem piscou', 'He didn’t even blink', 'Ni parpadeó', 'Non ha battuto ciglio', 'Il n’a pas cillé'),
    e5: X('MURALHA', 'BRICK WALL', 'MURALLA', 'MURAGLIA', 'MURAILLE'), e8: X('PAREDÃO', 'THE GREAT WALL', 'PAREDÓN', 'SARACINESCA', 'INFRANCHISSABLE'), e11: X('NADA PASSA', 'NOTHING GETS PAST', 'NO PASA NADIE', 'NON PASSA NIENTE', 'RIEN NE PASSE'), eSub: X('{0} defesas na partida', '{0} saves in the match', '{0} atajadas en el partido', '{0} parate nella partita', '{0} arrêts dans le match'),
    ePen: X('PEGOU O PÊNALTI!', 'PENALTY SAVED!', '¡ATAJÓ EL PENAL!', 'RIGORE PARATO!', 'PENALTY ARRÊTÉ !'), ePenS: X('Você no lugar certo, na hora certa', 'You, right place, right time', 'Tú, en el lugar y el momento justos', 'Tu, al posto giusto al momento giusto', 'Toi, au bon endroit au bon moment'), eMil: X('MILAGRE!', 'MIRACLE!', '¡MILAGRO!', 'MIRACOLO!', 'MIRACLE !'), eMilS: X('Essa ninguém pegava', 'Nobody saves that one', 'Esa no la sacaba nadie', 'Quella non la prendeva nessuno', 'Personne n’arrête celle-là'),
  };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };

  // ---------------------------------------------------------------- estado
  let M = null;                                    // o momento da defesa: { tipo: 'chute' | 'penalti' | 'cruz', D (duração em s reais), r (segundos reais desde o começo), ideal, t, y, z ... }
  let PN = null;                                   // a cobrança de pênalti contra você, da corrida até a bola morrer
  let camP = null, camT = 0, tvAuto = false, ordemCd = 0, chip = null, chipT = 0, dica = '', aviso = null, ultCruz = 0, saiAte = 0, saiJeito = '', abafaAte = 0, reaT = 0;
  const S0 = () => G.stats, eu = () => user;
  const k0 = () => clamp(GOAL_HALF / 3.66, 0.5, 1.05) * (PARTIDA && PARTIDA.criancas ? 0.92 : 1);     // o tamanho do gol muda o alcance (society, futsal, escola)
  const ESC_DIF = { muito_facil: 1.4, facil: 1.22, normal: 1, dificil: 0.9, muito_dificil: 0.8, especialista: 0.72 };
  const kDif = () => (PARTIDA ? ESC_DIF[PARTIDA.dificuldade] || 1 : 1) * (PARTIDA && PARTIDA.criancas ? 1.2 : 1) * (treinoAtivo && treinoAtivo.facil ? treinoAtivo.facil : 1);
  let resK = 1;                                     // a ressaca (o save da história) tira reflexo; vista uma vez por partida
  const hab_ = () => clamp(fh(eu(), 'goleiro') * resK, 0.4, 1.4);
  const alcanceMax = (pen) => (2.45 + 0.5 * hab_()) * k0() + (pen ? 0.35 * k0() : 0);
  let treinoAtivo = null;

  function limpar() { if (M && M.lento) soltar(); fica = null; M = null; PN = null; camP = null; chip = null; dica = ''; aviso = null; saiAte = abafaAte = 0; ultCruz = 0; ordemCd = 0; tvAuto = false; if (G) G.gkOrdem = null; aneis(false); hud(); if (btV) { btV.hidden = true; ultV = ''; } }
  function novaPartida() { limpar(); velEsc = velAgora = 1; longeAntes = true; alvoAntes = null; alvoT = -99; aperto = { p: null, t: -9, sim: false }; resK = 1; try { if (Historia.emPartida() && Espectros.condicao('ressaca')) resK = 0.82; } catch (e) { /* fora da história */ } montar(); }
  function soltar() { G.rampa = null; G.targetScale = 1; }
  // ativo: você está no gol e o jogo é seu (não é cena, nem pulando para o resultado)
  const ativo = () => gkVoce() && !G.pulando && !G.espectador && !eu().out && !eu().red;

  // ---------------------------------------------------------------- A PREVISÃO: onde e quando a bola passa pelo plano do goleiro e pela linha
  const _b = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ss: 0, sv: 0 };
  function prever(u) {
    const gx = -u.dir * HALF_L, plano = u.x + u.dir * 0.28; Object.assign(_b, { x: ball.x, y: ball.y, z: ball.z, vx: ball.vx, vy: ball.vy, vz: ball.vz, ss: ball.spinSide || 0, sv: ball.spinVert || 0 });
    let P = (_b.x - plano) * u.dir <= 0 ? { t: 0, y: _b.y, z: _b.z } : null; const h = 1 / 60;
    for (let tt = h; tt < 3.2; tt += h) {
      passoBola(_b, h);
      if (!P && (_b.x - plano) * u.dir <= 0) P = { t: tt, y: _b.y, z: _b.z };
      if ((_b.x - gx) * u.dir <= 0) return P ? { t: P.t, y: P.y, z: P.z, gy: _b.y, gz: _b.z, gt: tt } : null;
    }
    return null;
  }

  // ---------------------------------------------------------------- O MOMENTO
  function abrirChute(u) {
    const P = prever(u); if (!P || P.t > 2.4) return;
    const fora = Math.max(Math.abs(P.gz) - GOAL_HALF, P.gy - CONFIG.GOAL_H); if (fora > 0.7) return;         // vai longe do gol: nem abre
    const sp = Math.hypot(ball.vx, ball.vy, ball.vz), dif = kDif(), f = hab_();
    // a duração em segundos REAIS é quase sempre a mesma (dá para ler e escolher); chute forte e de perto dá um pouco menos
    const D = clamp((0.95 + 0.3 * clamp(P.t - 0.35, 0, 1) - clamp((sp - 20) / 14, 0, 1) * 0.16 + (f - 0.7) * 0.18) * (0.72 + 0.28 * dif), 0.78, 1.7);
    M = { tipo: 'chute', r: 0, D: Math.max(D, P.t), ideal: 0.62, P, sp, fora, acao: null, res: null, de: ball.lastKicker, tc: ball.tChute, err: (1.15 - f * 0.6) * rand(-1, 1) * 0.9, erry: (1.15 - f * 0.6) * rand(-1, 1) * 0.35, cav: !!ball.cavadinha, lento: true, f };
    G.targetScale = G.timeScale = clamp(P.t / M.D, 0.14, 1); G.rampa = null; velAgora = 1; ajudar('chute');
  }
  function acompanhar(u, rdt) {
    if (!M) return; M.r += rdt;
    if (M.tipo === 'chute') {
      if (!ball.isShot || G.possession || ball.lastKicker !== M.de || ball.tChute !== M.tc || G.state !== 'play') { if (!M.res || !M.feito) fechar(); return; }   // desviou na zaga, parou, saiu
      if (!M.acao) { const P = prever(u); if (P) { M.P = P; const falta = Math.max(0.02, M.D - M.r); G.targetScale = G.timeScale = clamp(P.t / falta, 0.12, 1); } else if (!M.passou) M.passou = true; }
      else if (M.pulaEm != null && M.r >= M.pulaEm) { M.pulaEm = null; u.jumpT = 0.5; }
      if (M.r > M.D + 1.6) fechar();
    } else if (M.tipo === 'cruz') {
      if (G.possession || G.state !== 'play' || ball.lastKicker !== M.de || M.r > M.D + 0.9) { fechar(); return; }
      if (!M.acao) { const falta = Math.max(0.02, M.D - M.r); M.tq = Math.max(0, M.tq - rdt * G.timeScale); G.targetScale = G.timeScale = clamp(M.tq / falta, 0.2, 1); if (M.r > M.D) { fechar(); return; } }
    }
  }
  function fechar() { if (!M) return; ultAcao = M.acao; if (M.camFinal && M.camFinal !== 'atras') cam.corteGk = true; if (M.lento) soltar(); M = null; aneis(false); }

  // para que lado o direcional aponta, na tela (a câmera fica atrás do gol): −1 esquerda, 1 direita, com a força (0 a 1)
  function mira() {
    let i = null; try { i = readMove(); } catch (e) { i = null; } if (!i || !(i.mag > 0.12)) return { s: 0, m: 0, up: 0 };
    const forte = clamp(i.mag, 0, 1), l = Math.hypot(i.up, i.right) || 1, r = i.right / l; if (Math.abs(r) < 0.34) return { s: 0, m: 0, up: i.up / l };
    return { s: Math.sign(r), m: forte * Math.min(1, Math.abs(r) * 1.15), up: i.up / l, tecla: !joy.id && joy.id !== 0 && !(typeof Pad !== 'undefined' && Pad.ativo && Pad.mag > 0) };
  }
  const zDe = (s, u) => s * u.dir;                 // direita da tela (câmera olhando para o campo) → lado z do mundo

  // ALTO ou BAIXO: o resultado sai agora
  function defender(alt) {
    const u = eu(); if (!ativo()) return;
    if (PN && PN.fase !== 'voo') { armarPenalti(alt); return; }
    if (!M || M.acao || M.tipo === 'cruz' || u.stun > 0 || u.diveT > 0) return;
    const m = M.fixo || mira(), P = M.P, k = k0(), gap = P.z - u.z, ag = Math.abs(gap), sG = Math.sign(gap) || 1, sz = zDe(m.s, u), Rm = alcanceMax(M.tipo === 'penalti');
    const w = kDif() * (0.86 + 0.24 * M.f), e = M.r - M.D * M.ideal, wP = clamp(0.095 * w, 0.07, 0.17), wB = 0.215 * w, wO = 0.36 * w;
    const E = M.tipo === 'penalti' ? { P: 0.15 * w, B: 0.3 * w, O: 0.44 * w } : { P: wP, B: wB, O: wO }, ae = Math.abs(e);
    const sT = ae <= E.P ? 1 : ae <= E.B ? 0.83 : ae <= E.O ? 0.5 : e < 0 ? 0.08 : 0.14, txT = ae <= E.P ? 'perf' : ae <= E.B ? 'bom' : e < 0 ? 'cedo' : 'tarde';
    // lado e distância
    const curto = m.s && m.m < 0.8 && !m.tecla, longo = m.s && !curto; let sL = 1, ladoOk = true, alcOk = true;
    if (!m.s) { const lim = (abafaAte > G.time ? 1.1 : 0.72) * k; ladoOk = ag <= lim; sL = ladoOk ? 1 : clamp(1 - (ag - lim) / (0.35 * k), 0, 0.6); }
    else if (sz !== sG && ag > 0.35 * k) { ladoOk = false; sL = 0; }
    else if (curto) { const max = 1.7 * k; alcOk = ag <= max; sL = alcOk ? 1 : clamp(1 - (ag - max) / (0.5 * k), 0, 0.7); }
    else { const min = m.tecla ? 0 : 0.95 * k; alcOk = ag <= Rm && ag >= min; sL = ag > Rm ? clamp(1 - (ag - Rm) / (0.45 * k), 0, 0.55) : ag < min ? 0.72 : 1; }
    // altura
    const hb = P.y, meia = hb > 0.85 && hb < 1.4, alvoA = hb >= 1.12 ? 'alto' : 'baixo', altOk = meia || alt === alvoA || (!m.s && hb < 1.85 && hb > 0.7), sH = altOk ? 1 : 0.2;
    const forca = clamp((M.sp - 17) / 15, 0, 1), longe = clamp(ag / Math.max(0.5, Rm), 0, 1), dif = forca * 0.2 + longe * 0.16 + (hb > CONFIG.GOAL_H - 0.45 ? 0.05 : 0), S = sT * sL * sH;
    let ch = S >= 0.985 ? 1 - Math.max(0, dif - 0.27) * 1.2 : S * (1.08 - dif * 0.9) + (M.f - 0.8) * 0.22 * (S > 0.3 ? 1 : 0); if (S < 0.12) ch = 0; if (M.cav && u.x * -u.dir < HALF_L - 4 && S < 0.98) ch *= 0.8;
    if (treinoAtivo && treinoAtivo.facil && S > 0.8) ch = Math.max(ch, 0.95);
    const salva = Math.random() < clamp(ch, 0, 0.985);
    M.acao = { alt, s: m.s, curto, sz, txT, ladoOk, alcOk, altOk, S, dif, e }; M.res = { salva, ag, gap, raspa: !salva && S > 0.32 };
    M.res.jeito = !salva ? null : comoDefendeu(S, dif, hb, ag, forca, m.s);
    pular(u, alt, m, sz, curto, P, gap, salva);
    // o resto do lance: o mergulho em câmera lenta, mais solto
    const falta = clamp(P.t / 0.62, 0.22, 0.6); G.rampa = null; G.targetScale = G.timeScale = falta; M.camFinal = !treinoAtivo && (S > 0.85 || dif > 0.24) && Math.random() < 0.75 ? pick(['trave', 'frente', 'atras']) : null; if (M.camFinal && M.camFinal !== 'atras') M.corte = true;
    M.aposR = M.r; Som.toque && Som.toque(0.3);
  }
  function comoDefendeu(S, dif, hb, ag, forca, s) {
    if (hb > CONFIG.GOAL_H - 0.38 && s === 0 && forca > 0.2) return 'tapa';
    let enc = S >= 0.985 ? 0.92 : S > 0.8 ? 0.66 : 0.3; enc -= forca * 0.5 + clamp(ag / (2.6 * k0()), 0, 1) * 0.36; if (hb > 1.9) enc -= 0.15; enc += (hab_() - 0.8) * 0.3;
    if (M.tipo === 'penalti') enc -= 0.2; const r = Math.random(); if (r < clamp(enc, 0.04, 0.96)) return 'encaixa';
    if (hb > CONFIG.GOAL_H - 0.5 && Math.random() < 0.5) return 'tapa';
    return S > 0.8 || Math.random() < 0.45 ? 'espalma' : 'rebote';
  }
  // a animação já nasce certa: defendeu = as mãos vão na bola; não defendeu = ele vai para onde você mandou
  function pular(u, alt, m, sz, curto, P, gap, salva) {
    const T0 = Math.max(0.06, P.t), k = k0(); u.stun = 0; u.fall = 0; u.levanta = null; u.defPose = null; u.vx = u.vz = 0; u.angle = u.dir > 0 ? 0 : PI;
    if (!m.s) {
      if ((alt === 'alto' && !(salva && P.y <= 1.85 && P.y >= 0.75)) || (salva && P.y > 1.85)) { if (T0 > 0.27) M.pulaEm = M.r + (T0 - 0.25) / clamp(P.t / 0.62, 0.22, 0.6); else u.jumpT = 0.5; u.defPose = { tipo: 'lado', lado: Math.sign(gap * Math.cos(u.angle)) || 1, lat: clamp(Math.abs(gap) / (0.9 * k), 0, 1), alt: Math.min(2.2, P.y), t: 0, dur: T0 + 0.6 }; }
      else if (P.y < 0.75 || !salva) u.defPose = { tipo: 'joelho', t: 0, dur: 0.8 + T0 };
      else u.defPose = { tipo: 'lado', lado: Math.sign(gap * Math.cos(u.angle)) || 1, lat: clamp(Math.abs(gap) / (0.8 * k), 0, 1), alt: P.y, t: 0, dur: T0 + 0.55 };
      return;
    }
    // o mergulho: o corpo deitado (R) mais o voo de lado
    const alvoZ = salva ? gap : sz * (curto ? 1.35 : alcanceMax(M && M.tipo === 'penalti') * 0.95) * (curto ? k : 1), alvoY = salva ? P.y : alt === 'alto' ? 2.05 : 0.35, ag = Math.abs(alvoZ), R = 0.85 * 1.84 * (u.escCorpo || 1), h = clamp(alvoY, 0.25, 2.75); let th, al;
    if (h <= 1.65) { al = 0.3; th = Math.acos(clamp((h - al) / R, Math.cos(1.45), Math.cos(0.4))); } else { th = clamp(Math.asin(Math.min(1, ag / R)), 0.35, 1.2); al = clamp(h - R * Math.cos(th), 0.3, 1.15); }
    const tm = salva ? T0 : Math.max(0.24, Math.min(T0, 0.4)); u.diveDe = { x: u.x, z: u.z }; u.diveDur = clamp(tm + 0.17, 0.34, 0.8); u.diveT = u.diveDur; u.diveKc = clamp(tm / u.diveDur, 0.3, 0.9); u.diveTomb = th; u.diveAlt = al;
    const pes = Math.max(0, ag - R * Math.sin(th)); u.diveVZ = (Math.sign(alvoZ) || 1) * Math.min(11, pes / Math.max(0.12, tm)); u.diveVX = 0; u.diveTipo = al > 0.5 ? 'alto' : 'baixo'; u.saidaPes = null;
    u.diveSide = Math.sign(alvoZ * Math.cos(u.angle)) || 1; u.jumpT = 0;
  }

  // chamado pelo checkBallContacts: 'feito' (resolveu), 'ignora' (a bola passa) ou null (vale a conta de sempre)
  function contato(gk, sp3) {
    if (!ativo()) return null; if (!M) { if (ball.isShot && gk.diveT > 0) return corpo(gk, sp3); return null; } if (M.tipo === 'cruz') return contatoCruz(gk);
    if (M.feito) return 'ignora';
    const plano = gk.x + gk.dir * 0.28, chegou = (ball.x - plano) * gk.dir <= 0.02, mao = gk.maosV && G.time - gk.maosV.t < 0.1 ? Math.hypot(ball.x - gk.maosV.x, ball.y - gk.maosV.y, ball.z - gk.maosV.z) : 9;
    if (M.acao) {
      if (M.res.salva) { if (chegou || mao < 0.3) { M.feito = true; concluir(gk); return 'feito'; } return 'ignora'; }
      if (!chegou) return 'ignora';
      const r = corpo(gk, sp3); if (r) { M.feito = true; S0().defesas++; S0().noGolGk++; contar(gk, 0.2); mostrarChip(t(TX.dPe), true); fechar(); return r; }
      if (M.res.raspa && !M.tocou && mao < 0.7) { M.tocou = true; ball.vx *= 0.9; ball.vz *= 0.94; ball.vy += 0.5; }
      return 'ignora';
    }
    // não apertou nada: só o que vem em cima
    if (!chegou) return 'ignora'; const g = Math.abs(ball.z - gk.z), k = k0(); if (g < 0.5 * k && ball.y < 2.0 && gk.diveT <= 0) {
      M.feito = true; if (sp3 < 15) { M.acao = { S: 0.6, dif: 0, txT: 'bom', ladoOk: true, altOk: true, alcOk: true }; M.res = { salva: true, jeito: 'encaixa', gap: ball.z - gk.z }; concluir(gk); return 'feito'; }
      if (Math.random() < 0.72) { M.acao = { S: 0.4, dif: 0.1, txT: 'bom', ladoOk: true, altOk: true, alcOk: true }; M.res = { salva: true, jeito: 'rebote', gap: ball.z - gk.z }; concluir(gk); return 'feito'; }
    }
    return 'ignora';
  }
  function corpo(gk, sp3) {                        // errou, mas a bola bateu no corpo dele
    const C = corpoGoleiro(gk), N = nucleoGoleiro(gk, C); let d = 9, q0 = null; for (let i = 0; i <= 4; i++) { const f = i / 4 / 60 * Math.max(0.05, G.timeScale), q = { x: ball.x - ball.vx * f, y: ball.y - ball.vy * f, z: ball.z - ball.vz * f }, dd = distSegmento3D(q, N.a, N.b); if (dd < d) { d = dd; q0 = q; } }
    if (d > N.raio + CONFIG.BALL_R || sp3 < 3) return null; rebaterNoCorpo(gk, N, q0); return 'feito';
  }
  const zerarBola = (gk) => { ball.spinSide = 0; ball.spinVert = 0; ball.lastKicker = gk; G.lastTouch = gk; ball.isShot = false; ball.saveRolled = true; ball.saveOk = false; G.passTarget = null; G.offside = null; };
  function concluir(gk) {
    const j = M.res.jeito, lado = Math.sign(M.res.gap || ball.z - gk.z) || (Math.random() < 0.5 ? -1 : 1), pen = M.tipo === 'penalti', dif = M.acao.dif, S = M.acao.S, foi = M; let txt = TX.dEnc;
    if (!G.pen) { S0().defesas++; if (!(M.fora > 0.05)) S0().noGolGk++; } if (pen) { S0().penDefendidos++; if (G.pen) S0().penDisputa = (S0().penDisputa | 0) + 1; }   // a disputa conta à parte: não é defesa do jogo (nota, dinheiro e prêmios)
    if (j === 'encaixa') { zerarBola(gk); if (gk.jumpT > 0 && gk.jumpT < 0.1) gk.jumpT = 0.1; if (G.pen) { ball.vx = ball.vy = ball.vz = 0; } givePossession(gk); }
    else if (j === 'tapa') {
      zerarBola(gk); txt = TX.dTapa; const dl = Math.abs(gk.x + gk.dir * HALF_L), vy = rand(5, 6.5), al = CONFIG.GOAL_H + 0.5 - Math.max(0.3, ball.y), tC = al > 0 ? (vy + Math.sqrt(Math.max(0, vy * vy - 2 * CONFIG.GRAVITY * al))) / CONFIG.GRAVITY : 0.9;
      if (dl > 2.6 || G.pen) { ball.vx = gk.dir * rand(1.5, 4); ball.vz = lado * rand(7, 10); ball.vy = rand(2, 4); } else { ball.vx = -gk.dir * Math.max(rand(1.6, 3.2), dl / Math.max(0.3, tC) * 1.35 + 0.6); ball.vz = lado * rand(0.8, 2.6); ball.vy = vy; } gk.controlCd = 0.9;
    } else if (j === 'espalma') { zerarBola(gk); txt = TX.dEsp; ball.vx = gk.dir * (S > 0.8 ? rand(0.8, 2.6) : rand(2, 5)); ball.vz = lado * rand(8, 11.5); ball.vy = rand(1.4, 3.6); if (Math.abs(ball.z) < GOAL_HALF + 0.3) ball.x = gk.x + gk.dir * 0.35; gk.controlCd = 0.8; }
    else { zerarBola(gk); txt = TX.dReb; ball.vx = gk.dir * rand(3.5, 7); ball.vz = lado * rand(1, 5); ball.vy = rand(0.8, 2.6); ball.x = gk.x + gk.dir * 0.45; gk.controlCd = 0.6; }
    if (typeof particulas !== 'undefined' && particulas.poeira) try { particulas.poeira(gk.x, gk.z); } catch (e) { /* sem poeira */ }
    Som.defesa(); Torcida.defesa(gk.team); contar(gk, dif + (S < 1 ? 0 : 0.05), pen); mostrarChip(t(txt), true, foi.acao); reaT = 0.55; if (M.camFinal && M.camFinal !== 'atras') { fica = { f: M.camFinal, gap: M.res.gap, pz: M.P.z, uz: gk.z, t: 0.55 }; M.camFinal = 'atras'; }
    if (foi.tipo === 'penalti') fimPenalti(); fechar(); G.targetScale = 1; if (!G.pen) G.rampa = { de: Math.max(0.2, G.timeScale), para: 1, t: 0, dur: 0.45 };
  }
  // conta a defesa e, nas marcas (5, 8, 11) e nos milagres, o aviso grande
  function contar(gk, dif, pen) {
    const s = S0(); if (dif >= 0.24) s.dificeis++; G.gkSeq = (G.gkSeq | 0) + 1; if (treinoAtivo) return; const n = s.defesas;
    if (pen && !G.pen) { Epico.mostrar(t(TX.ePen), t(TX.ePenS), 2); return; }
    if (G.pen) return; if (n === 5 || n === 8 || n === 11) { Epico.mostrar(t(n === 5 ? TX.e5 : n === 8 ? TX.e8 : TX.e11), t(TX.eSub, n), n === 5 ? 1 : n === 8 ? 2 : 3); return; }
    if (dif >= 0.36 && Math.random() < 0.5) Epico.mostrar(t(TX.eMil), t(TX.eMilS), 1);
  }
  // o gol entrou: o porquê, em uma linha (chamado pelo scoreGoal e pela disputa)
  function sofreu() {
    if (!gkVoce()) return; if (!G.pen) { S0().noGolGk++; } G.gkSeq = 0; if (!M || M.feito) return;
    const a = M.acao; let k = TX.gParado; if (a) k = a.txT === 'cedo' && a.S < 0.3 ? TX.gCedo : !a.ladoOk ? TX.gLado : a.txT === 'tarde' ? TX.gTarde : !a.altOk ? TX.gAlt : !a.alcOk ? TX.gLonge : M.res && M.res.raspa ? TX.gRaspou : TX.gForte;
    if (!a && M.tipo === 'chute' && M.P && Math.abs(M.P.z - eu().z) > alcanceMax()) k = TX.gForte; if (!G.pen && (!a || a.S < 0.3) && k !== TX.gForte) S0().falhas++;
    M.feito = true; mostrarChip(t(k), false, a, true); if (M.tipo === 'penalti') fimPenalti(); fechar();
  }

  // ---------------------------------------------------------------- CRUZAMENTO
  function abrirCruzamento(u) {
    if (G.time - ultCruz < 1.2 || ball.isShot || G.possession || !ball.lastKicker || ball.lastKicker === u || ball.y < 1.0 || G.sp) return; const ownGx = -u.dir * HALF_L; if (ball.lastKicker.team === u.team) return;
    Object.assign(_b, { x: ball.x, y: ball.y, z: ball.z, vx: ball.vx, vy: ball.vy, vz: ball.vz, ss: ball.spinSide || 0, sv: ball.spinVert || 0 }); let Q = null; const h = 1 / 40, alt = 2.25 * Math.min(1, u.escCorpo || 1);
    for (let tt = h; tt < 2.2; tt += h) { passoBola(_b, h); if (_b.vy < 0 && _b.y < alt + 0.35 && _b.y > alt - 0.7 && Math.abs(_b.x - ownGx) < BOX.depth * 0.85 && (_b.x - ownGx) * u.dir > 0.2 && Math.abs(_b.z) < BOX.half * 0.8) { Q = { t: tt, x: _b.x, y: _b.y, z: _b.z }; break; } if (_b.y < 0.5 && _b.vy <= 0) break; }
    if (!Q || Q.t < 0.32) return; const d = Math.hypot(Q.x - u.x, Q.z - u.z); if (d > 9.5 * Math.max(0.6, ESC) || d > 6.2 * Q.t + 2.2) return; ultCruz = G.time;
    const D = clamp(Math.max(Q.t, 1.05 * (0.8 + 0.2 * kDif())), 0.7, 1.8); M = { tipo: 'cruz', r: 0, D, ideal: 0.45, Q, tq: Q.t, d, de: ball.lastKicker, acao: null, lento: true, P: { z: Q.z, y: Q.y, t: Q.t }, f: hab_() }; G.rampa = null; G.targetScale = G.timeScale = clamp(Q.t / D, 0.2, 1); ajudar('cruz');
  }
  function sairNoAlto(jeito) {
    const u = eu(); if (!M || M.tipo !== 'cruz' || M.acao || u.stun > 0) return; const Q = M.Q, d = Math.hypot(Q.x - u.x, Q.z - u.z), v = 5.4 * Math.pow(M.f, 0.25), precisa = Math.max(0, d - 0.75) / v + 0.12, folga = M.tq - precisa;
    const perto = TEAMS[1 - u.team].filter((o) => !o.out && Math.hypot(o.x - Q.x, o.z - Q.z) < 2.1).length; let ch = folga < -0.12 ? 0 : folga < 0.02 ? 0.55 : folga < 0.75 ? 0.97 : 0.86; ch -= perto * (jeito === 'agarrar' ? 0.17 : 0.06) / Math.max(0.6, M.f); if (jeito === 'socar') ch += 0.04;
    M.acao = { jeito, x: Q.x - u.dir * 0.25, z: Q.z, t: Math.max(0.1, M.tq), txT: folga < 0.02 ? 'tarde' : folga > 0.75 ? 'cedo' : 'bom' }; M.salva = Math.random() < clamp(ch, 0, 0.985); M.tPulo = G.time + Math.max(0, M.tq - 0.26); M.fimT = G.time + M.tq; const f = clamp(M.tq / 0.6, 0.35, 0.85); G.targetScale = G.timeScale = f; S0().saidasGk++;
  }
  function contatoCruz(gk) {
    if (!M.acao || M.feito) return M.acao ? 'ignora' : null; const d = Math.hypot(ball.x - gk.x, ball.z - gk.z); if (!(G.time >= M.fimT - 0.05 && ball.y < 3.2 || (d < 0.7 && ball.y < 2.75))) return 'ignora'; M.feito = true;
    if (!M.salva || d > 1.6) { mostrarChip(t(TX.cFalha), false); S0().falhas++; gk.controlCd = 0.7; fechar(); return 'ignora'; }
    S0().cruzGk++; zerarBola(gk); if (M.acao.jeito === 'agarrar') { givePossession(gk); mostrarChip(t(TX.cAg), true); }
    else { const s = Math.sign(ball.z || rand(-1, 1)) || 1; ball.y = Math.max(ball.y, 2.1); ball.vx = gk.dir * rand(11, 15); ball.vz = s * rand(3, 8); ball.vy = rand(4, 6.5); gk.controlCd = 0.8; gk.defPose = { tipo: 'tapa', t: 0.15, dur: 0.6, lado: s }; mostrarChip(t(TX.cSoco), true); }
    Som.defesa(); Torcida.defesa(gk.team); fechar(); return 'feito';
  }

  // ---------------------------------------------------------------- CARA A CARA
  // quem dá para desarmar agora: um adversário com a bola no pé, perto de você, em qualquer lugar do campo
  function alvo() { const u = eu(), h = G.possession; if (G.state !== 'play' || G.sp || G.kickoffPending || !h || h.team === u.team || h.out || h.throwIn || h.setPiece || (h.role === 'GK' && !h.comPe)) return null; return dist2D(u, h) < 10 * Math.max(0.7, ESC) ? h : null; }
  const naArea = (o, f) => dentroDaArea(o.x, o.z, -eu().dir, f || 0), comMaos = () => naArea(eu(), -0.4) && naArea(ball, -0.3);   // as mãos só valem com você e a bola dentro da sua área
  const livre_ = (u) => !(u.stun > 0) && !(u.diveT > 0) && !(u.slideT > 0) && !u.levanta && !(u.jumpT > 0);
  // jeito: 'bola' (se jogar: com as mãos na área, deslizando fora dela) ou 'pe' (em pé). Longe demais: corre até ele e tenta ao chegar
  const ALC = { maos: 3.7, carrinho: 3.1, pe: 1.9 };
  function tomar(jeito) {
    const u = eu(), h = alvo(); if (!h || !livre_(u) || u.saidaCd > G.time || u.tackleCd > 0) return; const d = dist2D(u, h);
    if (d > (jeito === 'pe' ? ALC.pe : comMaos() ? ALC.maos : ALC.carrinho)) { saiAte = G.time + 1.6; saiJeito = jeito; return; } atacar(u, h, d, jeito);
  }
  function atacar(u, h, d, jeito) {
    saiAte = 0; if (jeito === 'pe') { tryUserTackle(); return; } if (comMaos()) { jogarNosPes(u, h, d); return; }
    if (!startSlide(u, { x: ball.x + h.vx * 0.22, z: ball.z + h.vz * 0.22 })) return; u.tackleCd = 1.6; S0().saidasGk++;   // o carrinho de todo mundo (updateSlides): limpo na bola, falta no corpo
    if (h.dash > 0 || h.dribleIA || porTras(u, h) || Math.random() > clamp(0.24 * kDif() * Math.max(0.7, fh(h, 'drible')), 0.12, 0.4)) return;   // às vezes ele lê o carrinho e puxa a bola de lado
    const dx = u.slideDX, dz = u.slideDZ, l = (h.x - u.x) * -dz + (h.z - u.z) * dx >= 0 ? 1 : -1, f = Math.hypot(h.vx, h.vz); h.dash = 0.34; h.dashVX = -dz * l * 6.2 + Math.cos(h.angle) * f * 0.45; h.dashVZ = dx * l * 6.2 + Math.sin(h.angle) * f * 0.45; h.chutePrep = 0; h.ajeita = null; h.think = Math.max(h.think, 0.5);
    showToast('Errou o bote', 'bad');
  }
  // a IA pergunta (gkAperta, no aiThink): você está indo para cima deste? Um sorteio por investida: em 70% ele segura o chute e tenta passar, em 30% chuta assim mesmo
  let alvoAntes = null, alvoT = -99, aperto = { p: null, t: -9, sim: false };
  function apertando(p) {
    if (!ativo() || alvo() !== p) return false; const u = eu(), d = dist2D(u, p); if (!(saiAte > G.time) && !(((p.x - u.x) * u.vx + (p.z - u.z) * u.vz) / Math.max(0.01, d) > 2.5)) return false;
    if (aperto.p !== p || G.time - aperto.t > 3) aperto = { p, t: G.time, sim: Math.random() < 0.7 }; return aperto.sim;
  }
  // foi para cima dele e os corpos se encontraram: tenta tomar, em pé. Por trás não (seria falta sem você pedir)
  function irParaCima() {
    const u = eu(), h = alvo(); if (!h || !livre_(u) || saiAte > G.time || abafaAte > G.time || u.tackleCd > 0) return; const d = dist2D(u, h), v = Math.hypot(u.vx, u.vz); if (d > 1.5 || v < 1.8) return; let i = null; try { i = readMove(); } catch (e) { i = null; } if (!i || !(i.mag > 0.3)) return;
    if (((h.x - u.x) * u.vx + (h.z - u.z) * u.vz) / (Math.max(0.01, d) * v) < 0.55 || porTras(u, h)) return; tryUserTackle(); if (G.possession !== u && u.stun > 0.35) u.stun = 0.35;   // errou sem ter apertado nada: perde menos tempo do que no botão
  }
  function jogarNosPes(u, h, d) {
    saiAte = 0; const lento = Math.hypot(h.vx, h.vz) < 4.4, solta = dist2D(h, ball) > 0.8; let ch = 0.5 + (3 - d) * 0.09 + (lento ? 0.15 : 0) + (solta ? 0.18 : 0) + (hab_() - 0.8) * 0.4 + (kDif() - 1) * 0.3 - (h.boost > 0 ? 0.15 : 0); ch = clamp(ch, 0.15, 0.93); iniciarSaidaNosPes(u, h, ch); u.saidaCd = G.time + 1.6; u.saidaSua = true; S0().saidasGk++;
  }
  function abafar() { const u = eu(); if (u.stun > 0 || u.diveT > 0 || abafaAte > G.time) return; abafaAte = G.time + 1.15; u.defPose = { tipo: 'abre', t: 0, dur: 1.15 }; const b = document.getElementById('gkAbafa'); if (b) b.classList.add('gkOff'); }

  // ---------------------------------------------------------------- ORIENTAR, RECUO, ACELERAR
  function orientar() {
    const u = eu(); if (ordemCd > G.time || G.state !== 'play') return; ordemCd = G.time + 14; const comNos = G.possession && G.possession.team === u.team; G.gkOrdem = { ate: G.time + 9, tipo: comNos ? 'ataque' : 'zaga' }; u.pedeT = 1.2; S0().ordensGk = (S0().ordensGk | 0) + 1;
    for (const p of TEAMS[u.team]) if (p !== u && !p.out) { p.stamina = Math.min(p.staminaMax || 1, p.stamina + 0.25); if (p.stamina > 0.3) p.exhausted = false; p.folego = Math.min(1, (p.folego == null ? 1 : p.folego) + 0.04); }
    showToast(t(comNos ? TX.oAtaque : TX.oZaga), 'good');
  }
  function recuo() { const h = G.possession, u = eu(); if (!h || h.team !== u.team || h === u) return; if (dist2D(h, u) > 42 * Math.max(0.6, ESC) || h.x * u.dir > HALF_L * 0.1) return; G.userRequest = 4; h.think = Math.min(h.think, rand(0.25, 0.5)); showToast(t(TX.pRecuo)); }
  // ---------------------------------------------------------------- A VELOCIDADE: 1X, 2X, 4X (o laço do jogo pergunta em vel())
  const VELS = [1, 2, 4]; let velEsc = 1, velAgora = 1, longeAntes = true, btV = null, ultV = '';   // velEsc: a que você escolheu; velAgora: a que está valendo
  // o lance está longe do seu gol? Com folga entre ir e voltar, para não ficar trocando na linha do meio
  function longe() { const u = eu(), bx = (ball.x + u.dir * HALF_L) * u.dir / HALF_L, f = longeAntes ? -0.03 : 0.03, deles = (G.possession || ball.lastKicker || u).team !== u.team; return bx > (deles ? 1.22 : 1.02) + f; }
  const podeVel = () => ativo() && !M && !PN && !G.kick && !G.pen && !G.desafio && !(saiAte > G.time) && !(eu().slideT > 0) && (G.state === 'play' || G.state === 'restart' || G.state === 'foul') && G.possession !== eu();
  function vel() { return podeVel() ? velAgora : 1; }
  function trocarVel() { velAgora = velEsc = VELS[(VELS.indexOf(velAgora) + 1) % VELS.length]; pintarVel(); }
  function cuidarVel() { const l = longe(); if (l !== longeAntes) { longeAntes = l; velAgora = l ? velEsc : 1; } }
  function pintarVel() {
    const ver = !!user && ativo() && !treinoAtivo && !G.desafio && !G.pen && ['play', 'restart', 'foul'].includes(G.state), chave = ver ? velAgora + (podeVel() ? '' : '-') : ''; if (chave === ultV) return; ultV = chave;
    if (!btV) { if (!ver) return; montar(); btV = document.createElement('button'); btV.id = 'gkVel'; btV.type = 'button'; btV.className = 'hudBtn'; btV.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); trocarVel(); }); (document.getElementById('hud') || document.body).appendChild(btV); }
    btV.hidden = !ver; btV.textContent = velAgora + 'X'; btV.classList.toggle('on', velAgora > 1); btV.classList.toggle('off', ver && !podeVel());
  }

  // ---------------------------------------------------------------- PÊNALTI
  // o plano do batedor sai antes da corrida: assim a dica (o olhar) tem relação com o que ele vai fazer
  function planoDoBatedor(c, calma) {
    const H = CONFIG.GOAL_H, r = Math.random(), ld = Math.random() < 0.5 ? -1 : 1, hb = clamp(fh(c, 'chute'), 0.6, 1.3); let P;
    if (r < 0.36) P = { l: ld, tz: ld * rand(GOAL_HALF - 1.25 * k0(), GOAL_HALF - 0.42), ty: rand(0.2, 0.5), sp: rand(20.5, 24.5) }; else if (r < 0.62) P = { l: ld, tz: ld * rand(GOAL_HALF - 1.35 * k0(), GOAL_HALF - 0.5), ty: rand(H * 0.62, H * 0.84), sp: rand(19.5, 23) };
    else if (r < 0.85) P = { l: ld, tz: ld * rand(GOAL_HALF - 1.5 * k0(), GOAL_HALF - 0.55), ty: rand(0.7, 1.3), sp: rand(20, 24.5) }; else if (r < 0.95) P = { l: 0, tz: rand(-0.45, 0.45), ty: rand(1.0, 1.9), sp: rand(23, 27) }; else P = { l: 0, tz: rand(-0.35, 0.35), ty: rand(1.1, 1.7), sp: 11, cav: true };
    const erro = clamp(0.05 + (1 - hb) * 0.12 + (calma || 0), 0.02, 0.4); P.ruim = Math.random() < erro; return P;
  }
  function dicaDe(P) { const v = Math.random(), certa = v < clamp(0.62 + 0.14 * hab_(), 0.55, 0.85), nada = v > 0.93; if (nada) return { txt: TX.olhoN, l: null }; const l = certa ? P.l : P.l === 0 ? pick([-1, 1]) : pick([0, -P.l, -P.l]); const tela = l * eu().dir; return { txt: l === 0 ? TX.olhoM : tela > 0 ? TX.olhoD : TX.olhoE, l }; }
  function penPrepara(c) { const P = planoDoBatedor(c, 0); PN = { c, P, dica: dicaDe(P), fase: 'corrida', r: 0, armado: null, disputa: !!G.pen }; dica = ''; aviso = null; aneis(false); S0().penContra++; ajudar('pen'); return PN; }
  function mostrarDica() { if (PN) dica = t(PN.dica.txt); }
  function armarPenalti(alt) {
    const u = eu(); if (!PN || PN.armado || !u || PN.fase === 'pausa') return; const m = mira(); PN.armado = { alt, s: m.s, m: m.m, tecla: m.tecla, r: PN.r }; PN.falta = PN.previsto ? PN.previsto - PN.r : 0;
  }
  // PROVOCAR: uma vez por cobrança. Pode tirar a calma dele (erra mais); o arriscado é que ele nem liga
  function provocar() { if (!PN || PN.prov || PN.fase === 'voo') return; PN.prov = true; const u = eu(); u.pedeT = 1.1; const ok = Math.random() < 0.55; if (ok && !PN.P.ruim && Math.random() < 0.3) PN.P.ruim = true; showToast(t(ok ? TX.prov1 : TX.prov2), ok ? 'good' : ''); if (ok) PN.P.sp *= 0.94; Som.torcida && crowd && crowd.cantar && crowd.cantar(u.team, 3); }
  // o chute: chamado quando o batedor chega na bola (partida e disputa)
  function penChuta(c) {
    const u = eu(), Q = PN, P = Q.P, A = Q.armado; if (A) { const antes = Q.r - A.r; if (antes > 0.42 && !P.cav && Math.random() < 0.42 + 0.2 * clamp(fh(c, 'chute') - 0.8, 0, 0.5)) { const sz = zDe(A.s, u); if (sz === P.l || (!sz && P.l === 0)) { P.l = sz ? -sz : pick([-1, 1]); P.tz = P.l * rand(GOAL_HALF - 1.4 * k0(), GOAL_HALF - 0.6); P.ty = rand(0.3, 1.5); P.trocou = true; } } }
    let tz = P.tz, ty = P.ty, sp = P.sp; if (P.ruim && !P.cav) { const q = Math.random(), l = P.l || pick([-1, 1]), H = CONFIG.GOAL_H; if (q < 0.4) ty = H + rand(0.25, 1.0); else if (q < 0.7) tz = l * (GOAL_HALF + rand(0.25, 0.9)); else { tz = l * GOAL_HALF * rand(0.1, 0.4); ty = rand(0.3, 1.0); sp *= 0.8; } }
    const gx = c.dir * HALF_L, dx = gx - ball.x, dz = tz - ball.z, D = Math.hypot(dx, dz) || 1, T0 = tempoNoAr(D, sp), vy = (ty - ball.y + 0.5 * CONFIG.GRAVITY * T0 * T0) / T0; c.angle = Math.atan2(dz, dx); kickBall(c, dx / D * sp, vy, dz / D * sp); ball.isShot = true; ball.cavadinha = !!P.cav; ball.distChute = 0; ball.penalti = true;
    Q.fase = 'voo'; dica = ''; const V = prever(u); if (!V) { PN = null; return; } const D0 = clamp((P.cav ? 1.25 : 0.98) * (0.75 + 0.25 * kDif()), 0.8, 1.4), fora = Math.max(Math.abs(V.gz) - GOAL_HALF, V.gy - CONFIG.GOAL_H);
    M = { tipo: 'penalti', r: 0, D: Math.max(D0, V.t), ideal: 0.17, P: V, sp, fora, acao: null, res: null, de: c, tc: ball.tChute, err: rand(-1, 1) * 0.9, erry: rand(-1, 1) * 0.3, cav: !!P.cav, lento: true, f: hab_() }; G.rampa = null; G.targetScale = G.timeScale = clamp(V.t / M.D, 0.14, 1);
    if (P.trocou) showToast(t(TX.trocou), 'bad');
    if (A) { M.r = -(Q.r - A.r); M.fixo = A; defender(A.alt); if (M) M.r = 0.01; }   // apertou antes do chute: vale o tempo em que apertou
  }
  function fimPenalti() { PN = null; dica = ''; }
  // na partida: chamado pelo aiSetPiece no lugar do chute seco. Devolve true enquanto cuida da cobrança
  function penaltiAdv(p, S, dt) {
    if (!ativo() || p.team === eu().team) return false; if (S.gkV) return true; S.gkV = true; penPrepara(p); PN.disputa = false; PN.fase = 'pausa'; PN.S = S; PN.spot = { x: ball.x, z: ball.z }; p.bolaFixa = { x: ball.x, z: ball.z }; const l = pick([-1, 1]); p.x = ball.x - p.dir * 3.1; p.z = l * 1.1; p.angle = Math.atan2(ball.z - p.z, ball.x - p.x); p.vx = p.vz = 0; PN.v = 0; void dt; return true;
  }
  function andarPenalti(dt, rdt) {
    const Q = PN; if (!Q || Q.disputa) { if (Q) Q.r += rdt; return; } const c = Q.c; if (Q.fase === 'voo') { if (!M) PN = null; return; } if (!G.sp || G.sp !== Q.S || c.out || G.state !== 'play') { if (c) c.bolaFixa = null; PN = null; dica = ''; return; } Q.t = (Q.t || 0) + dt;
    if (Q.fase === 'pausa') { if (Q.t > 0.7 && !dica) mostrarDica(); if (Q.t > 2.2) { Q.fase = 'corrida'; Q.t = 0; Q.r = 0; Q.previsto = 0.95; } return; }
    Q.r += rdt; const ax = Q.spot.x - c.dir * 0.5, az = Q.spot.z - 0.1, dx = ax - c.x, dz = az - c.z, d = Math.hypot(dx, dz); Q.v = Math.min(5.4, (Q.v || 1) + dt * 8); const st = Math.min(d, Q.v * dt); if (d > 0.001) { c.x += dx / d * st; c.z += dz / d * st; } c.anim += Q.v * 2.6 * dt; c.angle = turnToward(c.angle, d > 0.5 ? Math.atan2(dz, dx) : c.dir > 0 ? 0 : PI, 10 * dt); if (d > 0.3) { c.mvAnim = Q.v; }
    if (!Q.bal && (d - st) / Math.max(1, Q.v) < 0.19) { Q.bal = true; c.kickT = 0.35; } if (d - st < 0.05) { const kt = c.kickT; c.bolaFixa = null; ball.x = Q.spot.x; ball.z = Q.spot.z; penChuta(c); if (kt > 0) c.kickT = kt; }
  }

  // ---------------------------------------------------------------- O MOVIMENTO (o updatePlayers pergunta aqui; undefined = o direcional de sempre)
  function mover(u, dt) {
    if (!ativo()) return undefined; if (u.diveT > 0 || u.pulaTras) return gkThink(u, dt); const parado = { vx: 0, vz: 0 };
    if (G.possession === u) { if (u.caidoComBola > 0) { u.caidoComBola -= dt; return parado; } return undefined; }
    if (G.pen || (G.sp && G.sp.kind === 'penalti' && G.sp.team !== u.team && G.state === 'play')) { if (G.pen) return parado; const p0 = restartTarget(u); return dist2D(u, p0) > 0.5 && !(M && M.acao) ? seek(u, p0.x, p0.z, CONFIG.GK_SPEED) : parado; }
    if (treinoAtivo && !M) return moverNaLinha(u); if (G.state !== 'play') return undefined;
    if (M) {
      if (M.tipo === 'cruz') { if (!M.acao) return parado; if (u.jumpT <= 0 && G.time >= M.tPulo && !M.pulou) { M.pulou = true; u.jumpT = 0.5; } const dx = M.acao.x - u.x, dz = M.acao.z - u.z, d = Math.hypot(dx, dz), v = clamp(d / Math.max(0.05, M.fimT - G.time), 0, 8.5); return d > 0.08 ? { vx: dx / d * v, vz: dz / d * v } : parado; }
      if (M.acao) return parado; const m = mira(); return m.s ? { vx: 0, vz: zDe(m.s, u) * m.m * CONFIG.GK_SPEED * 0.62 } : parado;                              // antes de pular ele ainda se ajeita para o lado
    }
    if (saiAte > G.time) {                          // correndo para tomar a bola: tenta ao chegar; puxar o direcional para longe dele desiste
      const h = alvo(), i = readMove(), dx = ball.x - u.x, dz = ball.z - u.z; if (i.mag > 0.35) { const y = cam.yaw, mx = i.up * Math.cos(y) - i.right * Math.sin(y), mz = i.up * Math.sin(y) + i.right * Math.cos(y); if ((mx * dx + mz * dz) / ((Math.hypot(mx, mz) || 1) * (Math.hypot(dx, dz) || 1)) < -0.25) saiAte = 0; }
      if (h && saiAte) { const d = dist2D(u, h); if (d < (saiJeito === 'pe' ? 1.7 : comMaos() ? 2.9 : 2.7) && u.stun <= 0) { atacar(u, h, d, saiJeito); return u.diveT > 0 ? { vx: u.diveVX, vz: u.diveVZ } : parado; } return seek(u, ball.x + h.vx * 0.25, ball.z + h.vz * 0.25, CONFIG.GK_SPEED * 1.55); } saiAte = 0;
    }
    if (abafaAte > G.time) return parado;
    const i = readMove(); if (i.mag > 0.12) return undefined;                                                       // você manda
    // bola solta e mansa na área, sem ninguém deles chegando antes: ele vai buscar sozinho (os zagueiros deixam para o goleiro)
    if (!G.sp && !G.possession && !ball.isShot && ball.y < 1.2 && Math.hypot(ball.vx, ball.vz) < 7 && Math.abs(ball.x + u.dir * HALF_L) < BOX.depth && Math.abs(ball.z) < BOX.half) { const dU = dist2D(u, ball), dA = Math.min(...TEAMS[1 - u.team].map((o) => (o.out ? 99 : dist2D(o, ball)))); if (dU < dA * 1.1 || dA > 12) return seek(u, ball.x, ball.z, CONFIG.GK_SPEED * 1.15); }
    if (G.sp && G.sp.taker === u) return undefined;
    return parado;                                                                                                  // (8.15.1, pedido do Herick) soltou o direcional: fica onde está. Antes fechava o ângulo sozinho e voltava para a linha
  }
  function moverNaLinha(u) { const i = readMove(), gx = -u.dir * HALF_L; if (i.mag > 0.12) { const l = Math.hypot(i.up, i.right) || 1; return { vx: clamp(i.up / l * i.mag * 3 * u.dir, -3, 3) * ((u.x - gx) * u.dir > 4 && i.up > 0 ? 0 : 1), vz: zDe(1, u) * i.right / l * i.mag * CONFIG.GK_SPEED * (Math.abs(u.z) > GOAL_HALF && Math.sign(u.z) === Math.sign(zDe(i.right, u)) ? 0 : 1) }; } return { vx: 0, vz: 0 }; }
  // para onde ele olha: de frente para o campo, menos correndo para longe da bola ou com ela no pé
  function deFrente(u) { if (!ativo() || G.possession === u || u.celeb || u.slideT > 0 || u.slidePose > 0 || u.dash > 0) return null; if (G.state !== 'play' && !G.pen) return null; const sp = Math.hypot(u.vx, u.vz); if (sp > 5.2 && !M && !PN) { const r = Math.atan2(u.vz, u.vx); if (Math.abs(wrapAngle(r - anguloGoleiro(u))) > 1.3) return r; } return M || PN ? (u.dir > 0 ? 0 : PI) : anguloGoleiro(u); }

  // ---------------------------------------------------------------- O PASSO (stepGame)
  function passo(dt, rdt) {
    if (chipT > 0 && (chipT -= rdt) <= 0) { chip = null; } if (reaT > 0) reaT -= rdt; if (fica && (fica.t -= rdt) <= 0) { fica = null; cam.corteGk = true; }
    if (!ativo()) { if (M || PN) limpar(); return; } const u = eu();
    if (PN) andarPenalti(dt, rdt); if (!ativo()) return;
    if (M && M.tipo === 'penalti') { M.r += rdt; if (M.pulaEm != null && M.r >= M.pulaEm) { M.pulaEm = null; u.jumpT = 0.5; } if (!M.acao && !M.feito) { const P = prever(u); if (P) { M.P = P; G.targetScale = G.timeScale = clamp(P.t / Math.max(0.02, M.D - M.r), 0.12, 1); } } if (G.possession || M.r > M.D + 1.3 || (!G.pen && ball.lastKicker !== M.de && !M.feito) || ((ball.x + u.dir * HALF_L) * u.dir < -0.3)) { if (!M.feito && M.fora > 0.05) foiFora(); if (M) { fimPenalti(); fechar(); } } }
    else if (M) { acompanhar(u, rdt); if (M && M.tipo === 'chute' && !M.feito && (ball.x + u.dir * HALF_L) * u.dir < -(CONFIG.BALL_R + 0.12)) { if (M.fora > 0.05 || Math.abs(ball.z) > GOAL_HALF) foiFora(); fechar(); } }
    else if (G.state === 'play' && !G.possession && !G.sp && !G.apito && !G.golPend && u.stun <= 0 && !(u.diveT > 0) && !PN) {
      const LK = ball.lastKicker; if (ball.isShot && LK && (LK.team !== u.team || treinoAtivo) && ball.vx * -u.dir > 2.5 && ball.tChute !== G.gkVisto) { const dT = G.time - (ball.tChute || 0); if (dT < 1.6) { abrirChute(u); if (M) G.gkVisto = ball.tChute; } } else if (!ball.isShot && LK && LK.team !== u.team) abrirCruzamento(u);
    }
    if (u.saidaSua && G.possession === u) { u.saidaSua = false; S0().saidasOk = (S0().saidasOk | 0) + 1; mostrarChip(t(TX.sOk), true); } else if (u.saidaSua && !(u.diveT > 0) && !u.levanta) u.saidaSua = false;
    cuidarVel(); if (G.state === 'play' && !M && !PN && !treinoAtivo) { irParaCima(); const h = alvo(); if (h && h !== alvoAntes && G.time - alvoT > 10) { alvoT = G.time; ajudar('desarme'); } alvoAntes = h; }
    const ta = cam.mode === 'bola' && !M && !PN && !G.kick && !G.sp && !G.pen && !G.desafio && G.state === 'play' && G.possession !== u && (tvAuto ? !pertoDeMim(0.9) : !pertoDeMim(1.12)); if (ta !== tvAuto) { tvAuto = ta; camP = null; if (ta) cam.corteGk = true; else cam.corteGk = true; }
  }
  const pertoDeMim = (k) => (ball.x + eu().dir * HALF_L) * eu().dir < HALF_L * k;
  function foiFora() { if (M.acao || Math.abs(ball.z) < GOAL_HALF) return; mostrarChip(t(TX.dFora), true); M.feito = true; }

  // ---------------------------------------------------------------- A CÂMERA: atrás do gol, olhando o campo (o direcional para o lado = o lado do mergulho)
  let ultAcao = null;                              // o último pulo (a aula comenta o erro de verdade: tempo, altura ou distância)
  let fica = null;                                 // { f, gap, pz, uz, t }: a câmera da trave ou da frente continua 0,55 s depois do toque (antes cortava no quadro do toque e não se via a mão chegar)
  function camera_() {
    if (!ativo() || !['play', 'paused'].includes(G.state)) return null; const u = eu(), pen = !!PN || (G.sp && G.sp.kind === 'penalti' && G.sp.team !== u.team);
    if (fica && !G.cine && !G.kick) { const gx = -u.dir * HALF_L, kk = campoPequeno() ? 0.82 : 1, l = Math.sign(fica.gap) || 1; return fica.f === 'trave' ? { px: gx + u.dir * 3.1, py: 1.0, pz: fica.uz * 0.3 - l * (GOAL_HALF + 0.4), tx: gx + u.dir * 0.8, ty: 1.05, tz: fica.uz + l * 0.9 } : { px: gx + u.dir * 6.4 * kk, py: 1.15, pz: fica.uz * 0.5 + 1.1, tx: gx + u.dir * 0.4, ty: 1.15, tz: (fica.uz + fica.pz) / 2 }; }
    if (G.kick || (G.possession === u && !u.caidoComBola && !treinoAtivo) || G.calcCine || G.acroCine || G.cine) return null; if (!M && !pen && !treinoAtivo && reaT <= 0 && (cam.mode !== 'bola' || tvAuto)) return tvAuto ? cameraTV() : null;
    const gx = -u.dir * HALF_L, kk = campoPequeno() ? 0.82 : 1;
    if (M && M.acao && M.camFinal === 'trave') { const s = -(Math.sign(M.res.gap) || 1); return { px: gx + u.dir * 3.1, py: 1.0, pz: u.z * 0.3 + s * (GOAL_HALF + 0.4), tx: gx + u.dir * 0.8, ty: 1.05, tz: u.z + (Math.sign(M.res.gap) || 1) * 0.9 }; }
    if (M && M.acao && M.camFinal === 'frente') return { px: gx + u.dir * 6.4 * kk, py: 1.15, pz: u.z * 0.5 + 1.1, tx: gx + u.dir * 0.4, ty: 1.15, tz: (u.z + M.P.z) / 2 };
    const F = G.possession || ball, atras = (pen || M || treinoAtivo ? 6.6 : 5.9) * kk * (AJ.camDist || 1), alt = (pen || M || treinoAtivo ? 3.6 : 3.9) * kk * (AJ.camAlt || 1), px = u.x - u.dir * atras, sobe = 0, passou = Math.abs(px) - (BOARD_X - 0.5);   // na quadra a câmera fica do lado de fora da grade: o corte dela começa depois da grade (perto)
    corteLonge = passou > 0 ? passou + 0.75 : 0;
    const foco = clamp(F.z - u.z, -14, 14), dl = M || pen || treinoAtivo ? zDe(0.85 + (M && M.P && !M.acao ? 1.05 * clamp((M.P.z * u.dir - 0.9) / 1.6, 0, 1) : 0), u) : 0;   // dl: o gol fica um pouco para a esquerda da tela, livre dos botões
    return { px, py: alt + sobe, pz: u.z * 0.8 - foco * 0.06 + dl, tx: u.x + u.dir * (M || pen || treinoAtivo ? 6.2 : 9), ty: M || pen || treinoAtivo ? 0.8 : 0.35, tz: u.z * 0.75 + foco * (M ? 0.12 : 0.28) + dl };
  }
  function yaw() { if (!ativo()) return null; if (tvAuto) return -PI / 2; if (G.kick || (G.possession === eu() && !treinoAtivo)) return null; if (cam.mode !== 'bola' && !M && !PN && !treinoAtivo) return null; return eu().dir > 0 ? 0 : PI; }
  // (pedido do Herick) o seu gol fica entre a câmera e você: a trave e a rede continuam na tela, mas com 20% de opacidade enquanto atrapalham. Nas outras câmeras voltam ao normal
  const OPACO = 0.2; let some = [], ladoOff = 0; const claros = new Map();
  const claro = (m) => { let c = claros.get(m); if (!c) { c = m.clone(); c.transparent = true; c.opacity = OPACO; c.depthWrite = false; claros.set(m, c); } return c; };
  function rede() {
    // com a bola rolando vale a câmera do gol; em qualquer outro momento, só se ela estiver mesmo atrás da linha do gol (entre as cobranças da disputa, com a bola na mão)
    const cp = camera.position, atras = ativo() && cp.x * -eu().dir > HALF_L - 0.3 && Math.abs(cp.z) < GOAL_HALF + 7, calmo = ['play', 'paused', 'restart', 'foul'].includes(G.state);
    const quer = ativo() && ((!!camP && calmo) || atras) && !fica && !(M && M.acao && M.camFinal && M.camFinal !== 'atras') && G.state !== 'replay' && !G.replay, l = quer ? -eu().dir : 0; if (l === ladoOff && (!l || (some[0] && ESTADIO.children.includes(some[0].o)))) return;
    for (const q of some) { q.o.material = q.m; q.o.renderOrder = q.ro; } some = []; ladoOff = l; if (!l) return;
    for (const o of ESTADIO.children) if ((o.name === 'rede' || o.name === 'trave') && o.userData.lado === l && !Array.isArray(o.material)) { some.push({ o, m: o.material, ro: o.renderOrder }); o.material = claro(o.material); o.renderOrder = 30; }
  }
  let corteLonge = 0;
  const perto = () => (ativo() && camP && corteLonge > 0 && !fica && !(M && M.acao && M.camFinal && M.camFinal !== 'atras') ? corteLonge : 0);
  function corte() { if (M && M.corte) { M.corte = false; return true; } if (cam.corteGk) { cam.corteGk = false; return true; } return false; }
  function cameraDoGol() { camP = camera_(); if (camP && tvAuto) { const c = camP; camP = null; return c; } return camP; }

  // ---------------------------------------------------------------- OS ANÉIS
  let anA = null, anB = null;
  function aneis(on) {
    if (!on) { if (anA) anA.visible = anB.visible = false; return; }
    if (!anA) { const mk = (r0, r1, cor) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 28), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 60; m.frustumCulled = false; m.visible = false; return m; }; anA = mk(0.86, 1, 0xffffff); anB = mk(0.72, 1, 0xf7941d); }
    if (anA.parent !== scene) { scene.add(anA); scene.add(anB); }
    anA.visible = anB.visible = true;
  }
  function desenhar() {                            // por quadro (depois das poses)
    pintarVel(); const u = eu(); if (!M || !ativo() || M.acao || !M.P || M.passou || G.state !== 'play') { aneis(false); hud(); return; } aneis(true); const k = Math.max(0.62, k0()), P = M.P, u0 = clamp(M.r / Math.max(0.05, M.D * M.ideal), 0, 2), q = M.tipo === 'cruz' ? 0 : clamp(1 - M.r / (M.D * 0.42), 0, 1), x = M.tipo === 'cruz' ? M.Q.x : u.x + u.dir * 0.35;
    const y = clamp(P.y + (M.erry || 0) * q, 0.2, 3.2), z = P.z + (M.err || 0) * q, sob = Math.max(1, 1 + 1.9 * (1 - u0)), certo = Math.abs(M.r - M.D * M.ideal) < 0.1 * kDif(), pas = u0 > 1 ? Math.max(0.55, 1 - (u0 - 1) * 0.6) : 1;
    anB.position.set(x, y, z); anA.position.set(x, y, z); if (M.tipo === 'cruz') { anA.quaternion.copy(camera.quaternion); anB.quaternion.copy(camera.quaternion); } else { anA.rotation.set(0, PI / 2, 0); anB.rotation.set(0, PI / 2, 0); }
    anB.scale.setScalar(0.3 * k); anA.scale.setScalar(0.34 * k * (u0 > 1 ? pas : sob)); anB.material.color.setHex(certo ? 0x35d05a : u0 > 1 ? 0xe0402c : 0xf7941d); anA.material.opacity = u0 > 1 ? 0.5 : 0.95; hud();
  }

  // ---------------------------------------------------------------- A HUD
  let el = null, ult = '';
  function montar() {
    if (el) return; const raiz = document.getElementById('raizJogo') || document.body, st = document.createElement('style');
    st.textContent = 'body.gkFala #joy,body.gkFala #actions,body.gkFala #recvActs,body.gkFala #stamina,body.gkFala #hint{visibility:hidden}' +   // (8.14.1) quem ensina está falando (goleiroVida.js)
      '#gkHud{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:6;font-family:var(--font-display);color:#fff}' +
      '#gkHud .gkChip{position:absolute;left:50%;top:66px;transform:translateX(-50%);max-width:62%;box-sizing:border-box;padding:6px 12px;background:rgba(7,20,48,.88);border:2px solid #2f9e44;text-align:center;font-size:13px;line-height:1.25}#gkHud .gkChip.ruim{border-color:#d9483b}' +
      '#gkHud .gkPil{display:flex;gap:6px;justify-content:center;margin-top:4px;font-size:9px}#gkHud .gkPil i{font-style:normal;padding:2px 6px;background:#35b55a;color:#071430}#gkHud .gkPil i.n{background:#d9483b;color:#fff}#gkHud .gkPil i.m{background:#f2c230}' +
      '#gkHud .gkDica{position:absolute;left:50%;top:66px;transform:translateX(-50%);max-width:60%;box-sizing:border-box;padding:6px 12px;background:rgba(7,20,48,.88);border:2px solid #f7941d;font-size:12px;line-height:1.3;text-align:center}' +
      '#gkHud .gkAjuda{left:10px;top:62px;transform:none;max-width:196px;font-size:10.5px;text-align:left;border-color:#fff}#gkHud [hidden]{display:none}@media (max-height:480px) and (orientation:landscape){#hud #gkVel{right:68px}}#gkVel{right:88px;left:auto;width:48px;padding:0;font-size:14px;touch-action:none}#gkVel.on{background:#f7941d;color:#071430}#gkVel.off{opacity:.55}#gkVel::after{content:"";position:absolute;inset:-6px -8px -14px}.act.gkOff{opacity:.45}body.cine #gkHud .gkChip,body.cine #gkHud .gkDica{top:20%}#gkHud .gkChip.gkGol,body.cine #gkHud .gkChip.gkGol{top:auto;bottom:13%}';
    document.head.appendChild(st); el = document.createElement('div'); el.id = 'gkHud'; el.innerHTML = '<div class="gkChip" hidden></div><div class="gkDica" hidden></div><div class="gkDica gkAjuda" hidden></div>'; raiz.appendChild(el);
  }
  const esc_ = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function mostrarChip(txt, bom, a, gol) { chip = { txt, bom, gol, a: a && a.txT && a.e !== undefined ? a : null }; chipT = a ? 2.0 : 1.5; if (treinoAtivo) chipT = 1.4; hud(); }
  function hud() {
    if (!el) { if (!chip && !dica && !aviso) return; montar(); } const pausa = G.state === 'paused', idi = typeof Idioma !== 'undefined' ? Idioma.atual : ''; if (ult && ult[0] === chip && ult[1] === dica && ult[2] === aviso && ult[3] === idi && ult[4] === pausa) return; ult = [chip, dica, aviso, idi, pausa]; const [a, b, c] = el.children;
    a.hidden = !chip || pausa; if (chip) { a.className = 'gkChip' + (chip.bom ? '' : ' ruim') + (chip.gol ? ' gkGol' : ''); let s = '<div>' + esc_(chip.txt) + '</div>'; const q = chip.a; if (q) { const p = (k, ok, meio) => '<i class="' + (ok ? '' : meio ? 'm' : 'n') + '">' + esc_(t(k)) + '</i>'; s += '<div class="gkPil">' + p(q.txT === 'perf' ? TX.rPerf : q.txT === 'bom' ? TX.rBom : q.txT === 'cedo' ? TX.rCedo : TX.rTarde, q.txT === 'perf', q.txT === 'bom') + p(TX.lado, q.ladoOk) + p(TX.dist, q.alcOk && q.ladoOk) + p(TX.altura, q.altOk) + '</div>'; } a.innerHTML = s; }
    b.hidden = !dica || !!chip || pausa; if (dica) b.textContent = dica; c.hidden = !aviso || !!chip || pausa; if (aviso) c.textContent = t(aviso.k);
  }
  // as três primeiras vezes de cada coisa têm uma linha de explicação embaixo
  function ajudar(tipo) {
    if (treinoAtivo) return; let v = {}; try { v = JSON.parse(localStorage.getItem('futebolJs.gkAjuda.v1') || '{}') || {}; } catch (e) { v = {}; } const n = v[tipo] | 0, L = tipo === 'chute' ? [TX.ajuda1, TX.ajuda1, TX.ajuda2, TX.ajuda3] : tipo === 'pen' ? [TX.ajudaP, TX.ajudaP] : tipo === 'desarme' ? [TX.ajudaT, TX.ajudaT] : [TX.ajudaC, TX.ajudaC]; if (n >= L.length) return;
    v[tipo] = n + 1; try { localStorage.setItem('futebolJs.gkAjuda.v1', JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } const m = { k: L[n] }; aviso = m; hud(); setTimeout(() => { if (aviso === m) { aviso = null; hud(); } }, 4200);
  }

  // ---------------------------------------------------------------- OS BOTÕES
  function modo() {                                // o computeMode pergunta aqui (null = os de sempre)
    if (!ativo()) return null; const u = eu(); if (PN && PN.fase !== 'voo') return PN.armado ? 'none' : PN.fase === 'pausa' ? (PN.prov ? 'none' : 'gkPausa') : PN.prov ? 'gkDef' : 'gkPen'; if (G.state !== 'play') return null; if (M) return M.acao ? 'none' : M.tipo === 'cruz' ? 'gkCruz' : 'gkDef';
    if (G.pen) return G.possession === u || (G.sp && G.sp.taker === u) ? null : 'none'; if (treinoAtivo) return 'gkDef'; if (G.sp && G.sp.taker !== u) return G.sp.team !== u.team && G.sp.kind !== 'penalti' ? 'gkLivre' : 'none'; if (G.possession === u) return null; if (G.kickoffPending) return 'none'; if (u.diveT > 0 || u.levanta || u.stun > 0.05) return 'none';
    if (u.slideT > 0) return 'none'; if (alvo()) return naArea(u, -0.4) ? 'gkPerto' : 'gkFora'; return G.possession && G.possession.team === u.team ? (longe() ? 'gkLivre' : 'gkTime') : 'gkLivre';
  }
  const ROT = { gkDef: [[TX.alto, 's1', () => defender('alto')], [TX.baixo, 's2', () => defender('baixo')]], gkPen: [[TX.alto, 's1', () => defender('alto')], [TX.baixo, 's2', () => defender('baixo')], [TX.provocar, 's3', provocar]], gkPausa: [[TX.provocar, 's3', provocar]], gkCruz: [[TX.agarrar, 's1', () => sairNoAlto('agarrar')], [TX.socar, 's2', () => sairNoAlto('socar')]], gkPerto: [[TX.sair, 's1', () => tomar('bola')], [TX.abafar, 's2', abafar]], gkFora: [['CARRINHO', 's1', () => tomar('bola')], ['DESARMAR', 's2', () => tomar('pe')]], gkLivre: [[TX.orientar, 's1', orientar]], gkTime: [[TX.orientar, 's1', orientar], [TX.recuo, 's2', recuo]] };
  function botoes(mode, mk) { const L = ROT[mode]; if (!L) return false; for (const [k, s, fn] of L) { const nome = k, b = mk(nome, s, fn, s === 's1' ? 'primary' : ''), n = T(nome).length; if (n > 8) { b.style.whiteSpace = 'normal'; b.style.lineHeight = '1.1'; b.style.padding = '0 4px'; } if (n > 14) b.style.fontSize = '9px'; if (k === TX.orientar) b.id = 'gkOrdem'; if (k === TX.abafar) b.id = 'gkAbafa'; } return true; }
  function atualizarBotoes() { const b = document.getElementById('gkOrdem'); if (b) b.classList.toggle('gkOff', ordemCd > G.time); const a = document.getElementById('gkAbafa'); if (a) a.classList.toggle('gkOff', abafaAte > G.time); }
  // teclado e controle: a mesma lista, pela ação (chutar = o botão grande, passar = o de cima, driblar/carrinho = o terceiro)
  function acao(eh) {
    const m = modo(), L = m && ROT[m]; if (!L) return false; if (m === 'gkPausa') { if (eh('cruzar')) { provocar(); return true; } return false; } if ((M && !M.acao) || PN || treinoAtivo) { if (eh('chutar') || eh('driblar')) { L[0][2](); return true; } if (eh('passar') || eh('carrinho')) { L[1][2](); return true; } if (eh('cruzar') && L[2]) { L[2][2](); return true; } return false; }
    if (eh('cruzar')) { trocarVel(); return true; } if (m === 'gkFora') { if (eh('desarmar') || eh('passar') || eh('pedir')) { tomar('pe'); return true; } if (eh('carrinho') || eh('chutar')) { tomar('bola'); return true; } return false; }
    if (eh('pedir') || eh('chutar')) { L[0][2](); return true; } if ((eh('carrinho') || eh('passar')) && L[1]) { L[1][2](); return true; } if (eh('desarmar')) { L[0][2](); return true; } return false;   // (8.15.1) no controle, passar e desarmar são o mesmo botão: ABAFAR e PEDIR RECUO nunca saíam
  }

  // ---------------------------------------------------------------- O TREINO DE DEFESA: chutes em sequência, de quem estiver em campo
  // treino({ cfg, n, facil, quem(p) (quem bate), tipos: ['perto','longe','penalti','cruz'], aoChute(i, r), titulo }) → { defesas, total, seguidas, notas }
  async function treino(op) {
    const cfg = op.cfg; cfg.usuario = Object.assign({}, cfg.usuario, { posicao: 'GK' }); let batedor = null, sobra = null, fim = null, r = { defesas: 0, total: 0, seguidas: 0, melhor: 0, lances: [] };
    const res = await Historia.desafio({ cfg, ficar: (p) => { if (p.role === 'GK') { if (p.team === 1) sobra = p; return p === user || p.team === 1; } if (!batedor && (op.quem ? op.quem(p) : p.team === 1)) { batedor = p; return true; } return false; }, ganchos: { passo: () => {}, evento: (e) => { if (fim) fim(e); }, defesa: 1 }, rodar: async () => {
      const vivo = () => G.desafio && user; aplicarLado(-1); if (sobra) { sobra.out = true; sobra.x = sobra.z = 999; sobra.mesh.raiz.visible = false; if (sobra.mesh.etiqueta) sobra.mesh.etiqueta.visible = false; }   // (um do outro time, invisível: o motor nunca fica com um time vazio)
      treinoAtivo = { facil: op.facil || 1.25 }; montar(); cam.mode = 'bola'; const espera = (s, c) => new Promise((ok) => { const t0 = G.time, w0 = performance.now(), f = () => { if (!vivo() || (c && c()) || G.time - t0 > s || performance.now() - w0 > 40000) ok(); else setTimeout(f, 30); }; f(); });
      let sair = false; const bs = document.createElement('button'); bs.id = 'gkSair'; bs.type = 'button'; bs.textContent = t(TX.sairT); bs.style.cssText = 'position:absolute;left:12px;top:60px;z-index:9;min-width:64px;height:44px;background:rgba(7,20,48,.88);border:2px solid #fff;color:#fff;font:700 12px var(--font-display);pointer-events:auto'; bs.addEventListener('click', () => { sair = true; }); (document.getElementById('raizJogo') || document.body).appendChild(bs);
      try {
        { const gx = HALF_L; user.x = gx - 1.3; user.z = 0; user.angle = PI; Object.assign(ball, { x: gx - 7.4, z: 0.5, y: CONFIG.BALL_R, vx: 0, vy: 0, vz: 0, hidden: false }); G.possession = null; if (batedor) { batedor.x = gx - 6.6; batedor.z = 2.7; batedor.vx = batedor.vz = 0; batedor.angle = 0; batedor.scripted = true; } snapCamera(); }   // a conversa de antes: quem bate já está na sua frente, com a bola no pé
        if (op.aoComecar) await op.aoComecar();
        for (let i = 0; i < op.n && vivo() && !sair; i++) {
          const tp = pick(op.tipos || ['perto', 'longe']), gx = HALF_L, u = user, c = batedor, d0 = tp === 'longe' ? rand(15, 22) * Math.max(0.5, ESC) : tp === 'penalti' ? PEN_SPOT : rand(9, 13) * Math.max(0.55, ESC), z1 = rand(-1, 1) * d0 * 0.45, zt = 0.13 * d0, z0 = tp === 'penalti' ? 0 : Math.abs(z1 - zt) < 1.7 ? zt + (z1 > zt ? 1.7 : -1.7) : z1;   // zt: atrás da sua cabeça, na câmera do treino (o batedor sumia ali)
          Object.assign(G, { possession: null, sp: null, kick: null, treinoGol: 0, golPend: null, apito: null, state: 'play', targetScale: 1, timeScale: 1, rampa: null, kickoffPending: null }); for (const p of players) { p.vx = p.vz = 0; p.stun = 0; p.fall = 0; p.falling = false; p.levanta = null; p.diveT = 0; p.defPose = null; p.jumpT = 0; p.caidoComBola = 0; p.controlCd = 0; p.scripted = p !== u; }
          u.x = gx - (campoPequeno() ? 0.8 : 1.3); u.z = 0; u.angle = PI; Object.assign(ball, { x: gx - d0, z: z0, y: CONFIG.BALL_R, vx: 0, vy: 0, vz: 0, spinSide: 0, spinVert: 0, isShot: false, lastKicker: null, penalti: false, cavadinha: false, saiuPorFora: false, hidden: false }); G.lastTouch = null; c.dir = 1; c.x = ball.x - 3; c.z = z0 + (z0 >= 0.13 * (d0 + 3) ? 1 : -1) * rand(0.1, 1); c.angle = Math.atan2(ball.z - c.z, ball.x - c.x); if (i === 0) snapCamera(); if (op.antes) await op.antes(i, c); if (!vivo()) break;
          ultAcao = null; await espera(i === 0 ? 0.9 : 0.55); let desf = null; fim = (e) => { desf = e; }; let dado = false; const def0 = S0().defesas, cx = ball.x - 0.55, cz = ball.z, passo0 = G.desafio.passo;
          G.desafio.passo = (dt) => { if (dado || !c) return; const dx = cx - c.x, dz = cz - c.z, d = Math.hypot(dx, dz), v = 4.6, st = Math.min(d, v * dt); if (d > 0.01) { c.x += dx / d * st; c.z += dz / d * st; } c.vx = dx / (d || 1) * v; c.vz = dz / (d || 1) * v; c.anim += v * 2.6 * dt; if (d - st < 0.05) { dado = true; c.vx = c.vz = 0; chutar(c, op, i); } };
          await espera(9, () => dado); await espera(6, () => desf || G.possession === u || S0().defesas > def0 || (dado && Math.hypot(ball.vx, ball.vz) < 0.8)); await espera(0.5); const pegou = S0().defesas > def0, gol = desf === 'gol'; if (gol) sofreu(); r.total++; if (pegou) { r.defesas++; r.seguidas++; r.melhor = Math.max(r.melhor, r.seguidas); } else if (gol) r.seguidas = 0; r.lances.push(pegou ? 'defesa' : gol ? 'gol' : 'fora'); if (G.desafio) G.desafio.passo = passo0; fim = null; if (op.aoChute) await op.aoChute(i, pegou ? 'defesa' : gol ? 'gol' : 'fora', r); await espera(0.8); limparLance();
        }
        r.saiu = sair && r.total < op.n; if (op.aoFim && vivo()) await op.aoFim(r);
      } finally { bs.remove(); treinoAtivo = null; limpar(); aplicarLado(1); }
      return r;
    } }); if (!res) r.erro = true; return res || r;
  }
  function limparLance() { if (M) fechar(); chip = null; chipT = 0; hud(); G.gkVisto = null; }
  // o chute do treino: no alvo quase sempre, com a força crescendo
  function chutar(c, op, i) {
    const pr = clamp(i / Math.max(1, op.n - 1), 0, 1), alvo = op.alvo ? op.alvo(i) : null, H = CONFIG.GOAL_H, l = pick([-1, 1]), tz = alvo ? alvo.z * GOAL_HALF : pick([0, l, l, l]) * rand(0.45, 0.6 + 0.28 * pr) * GOAL_HALF, ty = alvo ? alvo.y * H : pick([rand(0.2, 0.5), rand(0.9, 1.3), rand(H * 0.68, H * 0.86)]), sp = (alvo && alvo.sp) || rand(15, 17) + 7 * pr * (op.forca == null ? 1 : op.forca);
    const dx = HALF_L - ball.x, dz = tz - ball.z, D = Math.hypot(dx, dz), T0 = tempoNoAr(D, sp), vy = (ty - ball.y + 0.5 * CONFIG.GRAVITY * T0 * T0) / T0; c.angle = Math.atan2(dz, dx); kickBall(c, dx / D * sp, vy, dz / D * sp); ball.isShot = true; ball.distChute = D; ball.tChute = G.time; c.kickT = 0.3;
  }

  window.Goleiro = { mover, passo, contato, modo, botoes, acao, camera: cameraDoGol, yaw, rede, corte, perto, desenhar, vel, sofreu, penaltiAdv, penPrepara, penChuta, mostrarDica, limpar, novaPartida, deFrente, atualizarBotoes, treino, defender, trocarVel, tomar, alvo, apertando, estado: () => ({ M, PN, tvAuto, vel: velAgora, velEsc, longe: longeAntes, saiAte, saiJeito, treino: treinoAtivo, ult: ultAcao }), emDefesa: () => !!M || !!PN, planoDoBatedor, TX };
  window.FutebolJS.registrarFase({ id: 'goleiro', nome: 'Você no gol', nucleoMinimo: '8.14.0', iniciar: async () => {} });
})();
