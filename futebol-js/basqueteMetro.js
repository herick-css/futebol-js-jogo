// =====================================================================================================================
//  BASQUETE (8.0.21) · a quadra do complexo de Atividades e entretenimento da cidade grande
//  ---------------------------------------------------------------------------------------------------------------------
//  Quem chama é o lazerMetro.js (o cartão do complexo: Basquete). Este arquivo é só o JOGO: a quadra 3D, a bola, as regras,
//  a IA dos dois times, os controles, a HUD e as reações dos NPCs. Montar o time (amigos, contatos, sorteados), o Zap Zap e o
//  resultado (corações, espectros, o grupo depois do jogo) ficam no lazerMetro.js, como na pelada de futebol.
//
//  A CENA: um ginásio montado sobre o mapa (como a marina do pescamar.js: grupo próprio em mapa.grupoPai, o mapa escondido,
//  câmera de cena com função). Dois tamanhos:
//   · 3x3: MEIA QUADRA de 15 x 11 m (a do 3x3 da FIBA), uma cesta, piso de placas coloridas. Vai até 11 ou 21 pontos (ou o tempo).
//     Depois de cesta ou de qualquer troca de posse com a bola viva (rebote, roubo, passe desviado), quem fica com a bola tem que
//     LIMPAR (levar para fora do arco) antes de arremessar; a dica aparece na primeira vez.
//   · 5x5: QUADRA INTEIRA de 28 x 15 m, duas cestas, piso de madeira. Dois tempos (3 ou 5 min); bola ao alto no começo;
//     depois de cesta, reposição de fundo; 24 s de posse.
//  No 5x5 as cestas valem 2 e 3 pontos (de fora do arco de 6,75 m); no 3x3 vale a regra da FIBA: 1 por dentro e 2 de fora do arco
//  (lance livre vale 1 nos dois; a falta no arremesso dá tantos lances quanto valia a cesta).
//
//  O JOGADOR controla só o próprio boneco (como na história): joystick (ou WASD/setas, ou o controle) e os botões que mudam com
//  a situação:
//   · com a bola: ARREMESSAR (segura e solta na FORÇA certa, que cresce com a distância; embaixo do aro vira ENTERRADA),
//     PASSAR (abre a MIRA: o tempo quase para, a seta e o nome mostram quem recebe; o joystick troca, tocar no companheiro ou
//     PASSAR de novo passa), DRIBLE (pelo joystick: crossover / entre as pernas / pelas costas, step back, giro, hesitação; às
//     vezes "quebra o tornozelo" do marcador) e CORRER (segurar; arranque curto, gasta pouco fôlego);
//   · sem a bola, no ataque: PEDIR (o companheiro passa ou não: amigo passa mais, o fominha quase nunca) e REBOTE (pular);
//   · na defesa: ROUBAR (tentativa de roubo: pode dar falta, e errar deixa ele desequilibrado) e TOCO (pular: toco, contestar
//     o arremesso, rebote).
//  Teclado: J = ação 1, K = ação 2 (espaço também), L = drible, Shift = correr, Esc = pausa. Controle: X = ação 1, A = ação 2,
//  B = drible, RB/RT = correr, Start = pausa.
//
//  AS HABILIDADES do basquete saem das 15 do futebol (habDe): arremesso (finalização, efeito, domínio), passe, drible,
//  defesa (defesa, desarme), impulsão (cabeceio, força, goleiro), mãos (goleiro, domínio, desarme), velocidade e fôlego.
//  Os amigos têm o jeito deles por cima (BASQ_AMIGO): o seu Valdemar é lento e não pula; o Seu Alcimar tem as melhores mãos
//  (foi goleiro) e cansa muito rápido; a Júlia é a atleta; o João gosta de chutar de longe; o Toninho chega forte (faz mais
//  falta); a Carla tem a mão boa e pouco fôlego; a Rosa e a Lúcia jogam leve. Do jogador: os atributos dele + a PRÁTICA
//  (cada partida de basquete melhora um pouco o arremesso e o drible, até um limite: lazer.basq.xp).
//
//  A IA: ataque com posições (3x3: topo e alas; 5x5: armador, alas, pivôs), cortes para a cesta, espaçamento; quem tem a
//  bola decide (arremessar, infiltrar, passar) pela chance de cesta, pela marcação, pelo relógio de posse e pelo jeito
//  (fominha); defesa homem a homem com ajuda, roubo, contestação e toco; rebote pela impulsão e pela posição.
//  REGRAS: faltas (no arremesso = lances livres; "e mais um"), faltas coletivas (5ª no 5x5, 7ª no 3x3 = 2 lances), bola fora,
//  estouro da posse, limpar a bola (3x3), intervalo com troca de lado (5x5). Empate no fim: morte súbita (o relógio de jogo para
//  em 0:00, o da posse continua). A bola no ar quando o tempo acaba ainda vale (e a falta nela é cobrada).
//
//  AS REAÇÕES: balão em cima da cabeça (api.balao) com o jeito de cada um — os amigos falam do jeito deles (FALA_AMIGO), os
//  outros pelo estilo (animado, tranquilo, zoeiro); gestos (comemoração com o braço, três dedos na de 3, toca aqui, mãos na
//  cintura, reclamar da falta, cansado); a torcida da arquibancada pula nas jogadas grandes; os sons do jogo (Som).
//
//  O QUE DEVOLVE partida(cfg): { placar: [casa, fora], venceu, abandonou, est: [{ nome, eu, amigo, pts, reb, ast, rou, toc }],
//  mvp: índice, eu: { pts, reb, ast, rou, toc, a3 } }. Nada é salvo aqui: o lazerMetro.js grava.
//  Desempenho: o ginásio é UMA malha (Geo fundido) + o piso (1 textura) + as tabelas de vidro; até 10 bonecos; nada é criado
//  por quadro (vetores reaproveitados); a textura do placar só é redesenhada quando muda. (8.0.21, revisores) a torcida só com as
//  faces que a câmera vê; o piso sem anisotropia. Os controles: o controle (gamepad) é lido só aqui (o jogo.js para na quadra);
//  perder o foco solta as teclas e o app no fundo pausa.
//
//  (8.0.22, pedido do Herick) AS CENAS E OS EFEITOS: câmera lenta curta com câmera própria (cine/cineCam) na bola de 3 caindo
//  e na cesta da virada (voo), na enterrada (2 ângulos), no tornozelo, no toco (BLOQUEADO!) e na jogada diferente (fadeaway,
//  gancho, de costas; enterrada pelas costas, entre as pernas, moinho, 360). Mais exagerado que o futebol: tremor de câmera,
//  clarão, faíscas, o aro balançando e a faixa que pula. A torcida virou 2D (recortes pixelados com a camisa dos dois times,
//  uma malha e um atlas): só quem torce para o time da jogada comemora. O balão é da quadra: pequeno, embaixo, com a ponta
//  apontando para quem fala. A IA faz tudo o que o jogador faz (dribles, variações, roubo no jogador, toco de verdade).
//  A reposição: quem repõe anda até a linha antes de passar. O fôlego gasta bem menos (a quadra é pequena).
//  (8.4.22) falas da Violeta, do Índigo e do Breno.
// =====================================================================================================================
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a, b) => a + Math.random() * (b - a), pk = (L) => L[Math.floor(Math.random() * L.length)];
  const SUL = -Math.PI / 2;                                             // virado para a câmera (+z)
  const angDif = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

  // ------------------------------------------------------------------ as medidas (metros, as da FIBA)
  const R_B = 0.155, Y_ARO = 3.05, R_ARO = 0.255, D_TABUA = 0.375;     // bola, altura e raio do aro, do centro do aro até a tabela ((8.0.23, pedido do Herick) a bola cresceu ~30% para enxergar; o aro, junto)
  const R_3 = 6.75, G_BOLA = 9.6;                                        // o arco dos 3 pontos e a gravidade da bola
  const R_COR = 0.4;                                                     // o "corpo" de cada boneco no chão (ninguém atravessa ninguém; (8.0.23) era 0,32: na marcação um entrava no outro)
  const QUADRAS = {
    // (8.0.23, pedido do Herick) um pouco maior que a oficial (mais espaço, menos tumulto); as cestas ficam a 1,575 m da linha de fundo
    3: { modo: 3, x0: -6.2, x1: 6.2, z0: -8.3, z1: 8.3, aros: [{ x: 6.2 - 1.575, s: 1 }], meia: true, falt: 7 },
    5: { modo: 5, x0: -15.5, x1: 15.5, z0: -8.3, z1: 8.3, aros: [{ x: -13.925, s: -1 }, { x: 13.925, s: 1 }], meia: false, falt: 5 },
  };
  const ESQ = 6.6;                                                      // a reta do arco de 3 nos cantos (z = 6,6; (8.0.23) com a quadra maior fica a 1,7 m da lateral)

  // ------------------------------------------------------------------ os textos da partida
  const TX = {
    bArr: X('ARREMESSAR', 'SHOOT', 'TIRAR', 'TIRA', 'TIRER'), bPas: X('PASSAR', 'PASS', 'PASAR', 'PASSA', 'PASSER'),
    bDri: X('DRIBLE', 'DRIBBLE', 'REGATE', 'DRIBBLING', 'DRIBBLE'), bCor: X('CORRER', 'SPRINT', 'CORRER', 'SCATTO', 'SPRINT'),
    bRou: X('ROUBAR', 'STEAL', 'ROBAR', 'RUBA', 'INTERCEPTER'), bToco: X('TOCO', 'BLOCK', 'TAPÓN', 'STOPPATA', 'CONTRE'),
    bPul: X('REBOTE', 'REBOUND', 'REBOTE', 'RIMBALZO', 'REBOND'), bSalto: X('SALTAR', 'JUMP', 'SALTAR', 'SALTA', 'SAUTER'), bPed: X('PEDIR', 'CALL', 'PEDIR', 'CHIAMA', 'APPELER'),
    joyRot: X('Mover o jogador', 'Move the player', 'Mover al jugador', 'Muovi il giocatore', 'Déplacer le joueur'),   // (8.0.21) o rótulo do joystick (leitor de tela)
    folego: X('Fôlego', 'Stamina', 'Aliento', 'Fiato', 'Souffle'),
    pausaTit: X('Pausa', 'Pause', 'Pausa', 'Pausa', 'Pause'), continuar: X('Continuar', 'Resume', 'Continuar', 'Continua', 'Reprendre'),
    abandonar: X('Abandonar a partida', 'Quit the game', 'Abandonar el partido', 'Abbandona la partita', 'Abandonner le match'),
    abandonarS: X('Conta como derrota', 'Counts as a loss', 'Cuenta como derrota', 'Conta come sconfitta', 'Compte comme une défaite'),
    ctrl: X('Joystick ou WASD: andar · J: ação 1 · K: ação 2 · L: drible · Shift: correr', 'Joystick or WASD: move · J: action 1 · K: action 2 · L: crossover · Shift: sprint', 'Joystick o WASD: moverse · J: acción 1 · K: acción 2 · L: cruce · Shift: correr', 'Joystick o WASD: muoversi · J: azione 1 · K: azione 2 · L: finta · Shift: scatto', 'Joystick ou WASD : bouger · J : action 1 · K : action 2 · L : crossover · Maj : sprint'),
    ctrlToque: X('Joystick: andar · botões: a ação do momento · CORRER: segure', 'Joystick: move · buttons: the action of the moment · SPRINT: hold', 'Joystick: moverse · botones: la acción del momento · CORRER: mantén', 'Joystick: muoversi · pulsanti: l’azione del momento · SCATTO: tieni premuto', 'Joystick : bouger · boutons : l’action du moment · SPRINT : maintiens'),   // (8.0.21) no celular a dica não fala de teclado
    dicaArr: X('Segure ARREMESSAR e solte na força certa: de longe pede mais força, de perto pede menos. Embaixo do aro: enterrada.', 'Hold SHOOT and release at the right power: far needs more, close needs less. Under the rim: dunk.', 'Mantén TIRAR y suelta con la fuerza justa: de lejos pide más, de cerca menos. Bajo el aro: mate.', 'Tieni premuto TIRA e rilascia con la forza giusta: da lontano ne serve di più, da vicino di meno. Sotto il ferro: schiacciata.', 'Maintiens TIRER et relâche avec la bonne force : de loin il en faut plus, de près moins. Sous le cercle : dunk.'),
    dicaLimpar: X('Leve a bola para fora do arco antes de arremessar.', 'Take the ball beyond the arc before shooting.', 'Saca la pelota fuera del arco antes de tirar.', 'Porta la palla fuori dall’arco prima di tirare.', 'Sors le ballon derrière l’arc avant de tirer.'),
    dicaLance: X('Lance livre: segure e solte na força certa.', 'Free throw: hold and release at the right power.', 'Tiro libre: mantén y suelta con la fuerza justa.', 'Tiro libero: tieni premuto e rilascia con la forza giusta.', 'Lancer franc : maintiens et relâche avec la bonne force.'),
    dicaPulo: X('Aperte SALTAR quando a bola estiver no alto!', 'Press JUMP when the ball is at the top!', '¡Pulsa SALTAR cuando la pelota esté arriba!', 'Premi SALTA quando la palla è in alto!', 'Appuie sur SAUTER quand le ballon est tout en haut !'),
    // as faixas das jogadas
    eCesta: X('CESTA!', 'BUCKET!', '¡CANASTA!', 'CANESTRO!', 'PANIER !'), eTres: X('CESTA DE 3!', 'THREE!', '¡TRIPLE!', 'TRIPLA!', 'PANIER À 3 POINTS !'), eLonge: X('DE LONGE! 2 PONTOS!', 'FROM DOWNTOWN! 2 POINTS!', '¡DE LEJOS! ¡2 PUNTOS!', 'DA LONTANO! 2 PUNTI!', 'DE LOIN ! 2 POINTS !'),
    eEnterrada: X('ENTERRADA!', 'SLAM DUNK!', '¡MATE!', 'SCHIACCIATA!', 'DUNK !'), eToco: X('TOCO!', 'BLOCKED!', '¡TAPÓN!', 'STOPPATA!', 'CONTRE !'),
    eRoubo: X('ROUBADA!', 'STOLEN!', '¡ROBO!', 'RUBATA!', 'INTERCEPTÉ !'), eAirball: X('AIRBALL!', 'AIRBALL!', '¡AIRBALL!', 'AIRBALL!', 'AIRBALL !'),
    eFalta: X('FALTA!', 'FOUL!', '¡FALTA!', 'FALLO!', 'FAUTE !'), eSaiu: X('SAIU!', 'OUT OF BOUNDS!', '¡AFUERA!', 'FUORI!', 'SORTIE !'),
    eEstouro: X('ESTOUROU A POSSE!', 'SHOT CLOCK!', '¡POSESIÓN AGOTADA!', 'TEMPO DI TIRO!', 'FIN DES 24 SECONDES !'),
    eEstouro3: X('ESTOUROU A POSSE!', 'SHOT CLOCK!', '¡POSESIÓN AGOTADA!', 'TEMPO DI TIRO!', 'FIN DES 12 SECONDES !'),
    eLimpar: X('NÃO LIMPOU A BOLA!', 'DIDN’T CLEAR THE BALL!', '¡NO LIMPIÓ LA PELOTA!', 'PALLA NON PULITA!', 'BALLON PAS DÉGAGÉ !'),
    ePerfeito: X('PERFEITO!', 'PERFECT RELEASE!', '¡PERFECTO!', 'PERFETTO!', 'PARFAIT !'), eTornozelo: X('QUEBROU O TORNOZELO!', 'ANKLES BROKEN!', '¡LE ROMPIÓ LOS TOBILLOS!', 'CAVIGLIE ROTTE!', 'CHEVILLES CASSÉES !'),
    eMaisUm: X('E MAIS UM!', 'AND ONE!', '¡Y FALTA!', 'E UNO!', 'ET UN !'), eLance: X('LANCE LIVRE', 'FREE THROW', 'TIRO LIBRE', 'TIRO LIBERO', 'LANCER FRANC'),
    eBola: X('BOLA AO ALTO', 'TIP-OFF', 'SALTO INICIAL', 'PALLA A DUE', 'ENTRE-DEUX'), eIntervalo: X('FIM DO 1º TEMPO', 'HALFTIME', 'FIN DEL 1.er TIEMPO', 'FINE DEL 1° TEMPO', 'MI-TEMPS'),
    e2Tempo: X('2º TEMPO', '2ND HALF', '2.º TIEMPO', '2° TEMPO', '2E MI-TEMPS'), eUltimo: X('ÚLTIMO MINUTO!', 'LAST MINUTE!', '¡ÚLTIMO MINUTO!', 'ULTIMO MINUTO!', 'DERNIÈRE MINUTE !'),
    ePontoFinal: X('PONTO DA VITÓRIA!', 'GAME POINT!', '¡PUNTO DE PARTIDO!', 'PUNTO PARTITA!', 'BALLE DE MATCH !'), eFim: X('FIM DE JOGO', 'FINAL', 'FINAL DEL PARTIDO', 'FINE PARTITA', 'FIN DU MATCH'),
    eVirada: X('VIRADA!', 'COMEBACK!', '¡REMONTADA!', 'SORPASSO!', 'RETOURNEMENT !'), eCheck: X('CHECK!', 'CHECK!', '¡CHECK!', 'CHECK!', 'CHECK !'),
    eBonus: X('BÔNUS: 2 LANCES', 'BONUS: 2 SHOTS', 'BONUS: 2 TIROS', 'BONUS: 2 TIRI', 'BONUS : 2 LANCERS'),
    eMorte: X('PRÓXIMA CESTA VENCE!', 'NEXT BASKET WINS!', '¡LA PRÓXIMA CANASTA GANA!', 'IL PROSSIMO CANESTRO VINCE!', 'LE PROCHAIN PANIER GAGNE !'),
    eTempoFim: X('ACABOU O TEMPO', 'TIME’S UP', 'SE ACABÓ EL TIEMPO', 'TEMPO SCADUTO', 'TEMPS ÉCOULÉ'),
    ate: X('até {0}', 'to {0}', 'a {0}', 'a {0}', 'en {0}'), tempo1: X('1º', '1st', '1.º', '1°', '1re'), tempo2: X('2º', '2nd', '2.º', '2°', '2e'),
    placarTit: X('QUADRA POLIESPORTIVA', 'SPORTS HALL', 'POLIDEPORTIVO', 'PALAZZETTO', 'GYMNASE'),
    faixa1: X('ATIVIDADES E ENTRETENIMENTO', 'ACTIVITIES & ENTERTAINMENT', 'ACTIVIDADES Y ENTRETENIMIENTO', 'ATTIVITÀ E INTRATTENIMENTO', 'ACTIVITÉS ET DIVERTISSEMENT'),
    faixa2: X('BASQUETE DE QUINTA', 'THURSDAY HOOPS', 'BÁSQUET DE LOS JUEVES', 'BASKET DEL GIOVEDÌ', 'BASKET DU JEUDI'),
    faixa3: X('PROIBIDO PENDURAR NO ARO', 'NO HANGING ON THE RIM', 'PROHIBIDO COLGARSE DEL ARO', 'VIETATO APPENDERSI AL CANESTRO', 'INTERDIT DE SE SUSPENDRE AU CERCLE'),
    // (8.0.22) o bloqueio, as variações (enterrada, arremesso, drible), a força do arremesso e a mira do passe
    eBloq: X('BLOQUEADO!', 'REJECTED!', '¡BLOQUEADO!', 'RESPINTO!', 'REJETÉ !'),
    vCostasE: X('PELAS COSTAS!', 'BEHIND THE BACK!', '¡POR LA ESPALDA!', 'DIETRO LA SCHIENA!', 'DANS LE DOS !'), vPernasE: X('ENTRE AS PERNAS!', 'BETWEEN THE LEGS!', '¡ENTRE LAS PIERNAS!', 'TRA LE GAMBE!', 'ENTRE LES JAMBES !'),
    vMoinho: X('MOINHO DE VENTO!', 'WINDMILL!', '¡MOLINO!', 'MULINELLO!', 'MOULIN À VENT !'), vGiro: X('ENTERRADA 360!', '360 DUNK!', '¡MATE 360!', 'SCHIACCIATA 360!', 'DUNK À 360 !'),
    vFade: X('FADEAWAY!', 'FADEAWAY!', '¡FADEAWAY!', 'FADEAWAY!', 'FADEAWAY !'), vGancho: X('GANCHO!', 'HOOK SHOT!', '¡GANCHO!', 'GANCIO!', 'BRAS ROULÉ !'), vCostasA: X('DE COSTAS!', 'NO-LOOK BACKWARDS!', '¡DE ESPALDAS!', 'DI SPALLE!', 'DOS AU PANIER !'),
    dCross: X('CROSSOVER', 'CROSSOVER', 'CRUCE', 'CROSSOVER', 'CROSSOVER'), dPernas: X('ENTRE AS PERNAS', 'BETWEEN THE LEGS', 'ENTRE LAS PIERNAS', 'TRA LE GAMBE', 'ENTRE LES JAMBES'),
    dCostas: X('PELAS COSTAS', 'BEHIND THE BACK', 'POR LA ESPALDA', 'DIETRO LA SCHIENA', 'DANS LE DOS'), dGiro: X('GIRO', 'SPIN MOVE', 'GIRO', 'GIRO', 'SPIN'),
    dHesita: X('HESITAÇÃO', 'HESITATION', 'AMAGUE', 'ESITAZIONE', 'HÉSITATION'), dStep: X('STEP BACK', 'STEP BACK', 'STEP BACK', 'STEP BACK', 'STEP BACK'),
    combo: X('COMBO x{0}', 'COMBO x{0}', 'COMBO x{0}', 'COMBO x{0}', 'COMBO x{0}'),
    fForte: X('FORTE DEMAIS', 'TOO STRONG', 'DEMASIADO FUERTE', 'TROPPO FORTE', 'TROP FORT'), fFraco: X('FRACO DEMAIS', 'TOO WEAK', 'DEMASIADO SUAVE', 'TROPPO DEBOLE', 'TROP FAIBLE'),
    fCerto: X('BOA FORÇA', 'GOOD POWER', 'BUENA FUERZA', 'BUONA FORZA', 'BONNE FORCE'),
    dicaPasse: X('Escolha o companheiro com o joystick (ou toque nele) e aperte PASSAR de novo.', 'Pick the teammate with the joystick (or tap them) and press PASS again.', 'Elige al compañero con el joystick (o tócalo) y pulsa PASAR otra vez.', 'Scegli il compagno con il joystick (o toccalo) e premi di nuovo PASSA.', 'Choisis le coéquipier au joystick (ou touche-le) et appuie encore sur PASSER.'),
    dicaDri: X('DRIBLE muda com o joystick: para o lado, para trás (step back), para a cesta (giro) ou parado (hesitação).', 'DRIBBLE changes with the joystick: sideways, back (step back), to the hoop (spin) or still (hesitation).', 'REGATE cambia con el joystick: al costado, atrás (step back), al aro (giro) o quieto (amague).', 'DRIBBLING cambia con il joystick: di lato, indietro (step back), verso il canestro (giro) o fermo (esitazione).', 'DRIBBLE change avec le joystick : sur le côté, en arrière (step back), vers le panier (spin) ou immobile (hésitation).'),
  };

  // ------------------------------------------------------------------ AS REAÇÕES. {0} = o jogador (ou quem a fala cita).
  //   FALA[k] = [animado, tranquilo, zoeiro]: cada estilo tem 1 ou 2 falas (quem não é amigo fala pelo estilo da semente).
  const L3 = (a, t2, z) => [a, t2, z];
  const FALA = {
    inicio: L3([X('Bora, time! Hoje é nosso!', 'Let’s go, team! Today is ours!', '¡Vamos, equipo! ¡Hoy es nuestro!', 'Forza, squadra! Oggi è nostra!', 'Allez l’équipe ! Aujourd’hui c’est à nous !')],
      [X('Calma e tocando a bola, pessoal.', 'Stay calm and move the ball, folks.', 'Calma y moviendo la pelota, gente.', 'Calma e facciamo girare la palla, ragazzi.', 'Calmes, et on fait tourner le ballon.')],
      [X('Quem perder paga o açaí!', 'Losers buy the açaí!', '¡El que pierde paga el açaí!', 'Chi perde paga l’açaí!', 'Les perdants paient l’açaí !')]),
    cesta: L3([X('É CESTA!', 'BUCKET!', '¡ES CANASTA!', 'CANESTRO!', 'PANIER !'), X('Tá caindo tudo hoje!', 'Everything’s falling today!', '¡Hoy entra todo!', 'Oggi entra tutto!', 'Tout rentre aujourd’hui !')],
      [X('Boa.', 'Nice.', 'Bien.', 'Bene.', 'Bien.'), X('Mais uma.', 'Another one.', 'Otra más.', 'Un altro.', 'Encore un.')],
      [X('Pode marcar no caderninho!', 'Write that one down!', '¡Anótala en la libreta!', 'Segnatela sul quaderno!', 'Note-le dans le carnet !'), X('Fácil demais.', 'Too easy.', 'Demasiado fácil.', 'Troppo facile.', 'Trop facile.')]),
    tres: L3([X('DE TRÊS! Chuá!', 'FROM THREE! Swish!', '¡DE TRES! ¡Limpia!', 'DA TRE! Solo rete!', 'À TROIS POINTS ! Ficelle !')],
      [X('De longe também dá.', 'Works from far away too.', 'De lejos también se puede.', 'Anche da lontano.', 'De loin aussi, ça passe.')],
      [X('Do estacionamento!', 'From the parking lot!', '¡Desde el estacionamiento!', 'Dal parcheggio!', 'Depuis le parking !')]),
    enterrada: L3([X('ENTERREI! ENTERREI!', 'I DUNKED IT! I DUNKED IT!', '¡LA METÍ! ¡LA METÍ!', 'L’HO SCHIACCIATA! L’HO SCHIACCIATA!', 'J’AI DUNKÉ ! J’AI DUNKÉ !')],
      [X('Tinha que ser assim.', 'Had to be that way.', 'Tenía que ser así.', 'Doveva andare così.', 'Fallait que ce soit comme ça.')],
      [X('Tira foto do aro que ele não aguentou!', 'Take a picture of the rim, it couldn’t handle that!', '¡Sáquenle foto al aro, no aguantó!', 'Fotografate il canestro, non ha retto!', 'Prenez le cercle en photo, il n’a pas tenu !')]),
    cestaEu: L3([X('Boa, {0}!', 'Nice, {0}!', '¡Bien, {0}!', 'Grande, {0}!', 'Bien joué, {0} !'), X('Isso, {0}! Tá pegando fogo!', 'Yes, {0}! You’re on fire!', '¡Eso, {0}! ¡Estás que ardes!', 'Sì, {0}! Sei in fiamme!', 'Oui, {0} ! T’es en feu !')],
      [X('Bonito, {0}.', 'Pretty, {0}.', 'Lindo, {0}.', 'Bello, {0}.', 'Joli, {0}.')],
      [X('{0}, treinou escondido, né?|{0}, treinou escondido, né?', '{0}, you’ve been practicing in secret, huh?|{0}, you’ve been practicing in secret, huh?', '{0}, entrenaste a escondidas, ¿eh?|{0}, entrenaste a escondidas, ¿eh?', '{0}, ti sei allenato di nascosto, eh?|{0}, ti sei allenata di nascosto, eh?', '{0}, tu t’es entraîné en cachette, hein ?|{0}, tu t’es entraînée en cachette, hein ?')]),
    toco: L3([X('Aqui não!', 'Not in here!', '¡Aquí no!', 'Qui no!', 'Pas ici !')],
      [X('Tira isso daqui.', 'Get that out of here.', 'Saca eso de aquí.', 'Porta via quella roba.', 'Enlève-moi ça.')],
      [X('Volta outro dia!', 'Come back another day!', '¡Vuelve otro día!', 'Torna un altro giorno!', 'Reviens un autre jour !')]),
    tocado: L3([X('Ei, isso foi falta!', 'Hey, that was a foul!', '¡Ey, eso fue falta!', 'Ehi, quello era fallo!', 'Hé, c’était faute !')],
      [X('Bem pego.', 'Good block.', 'Buen tapón.', 'Bella stoppata.', 'Bien contré.')],
      [X('Era só um teste.', 'That was just a test.', 'Era solo una prueba.', 'Era solo una prova.', 'C’était juste un test.')]),
    roubo: L3([X('Tomei!', 'Got it!', '¡Te la robé!', 'Presa!', 'Piqué !')],
      [X('Essa é minha.', 'That one’s mine.', 'Esa es mía.', 'Questa è mia.', 'Celui-là est à moi.')],
      [X('Esqueceu a bola aqui!', 'You forgot the ball here!', '¡Te olvidaste la pelota!', 'Hai dimenticato la palla!', 'T’as oublié le ballon !')]),
    airball: L3([X('AIRBALL! AIRBALL!', 'AIRBALL! AIRBALL!', '¡AIRBALL! ¡AIRBALL!', 'AIRBALL! AIRBALL!', 'AIRBALL ! AIRBALL !')],
      [X('Passou longe...', 'Way off...', 'Pasó lejos...', 'Lontanissimo...', 'Loin du compte...')],
      [X('Nem relou no aro!', 'Didn’t even touch the rim!', '¡Ni rozó el aro!', 'Non ha nemmeno sfiorato il ferro!', 'Même pas touché le cercle !')]),
    erro: L3([X('Aaah, quase!', 'Aaah, so close!', '¡Aaah, casi!', 'Aaah, quasi!', 'Aaah, presque !')],
      [X('A próxima cai.', 'The next one will fall.', 'La próxima entra.', 'La prossima entra.', 'Le prochain rentrera.')],
      [X('O aro tá torto, certeza.', 'The rim is crooked, I’m sure.', 'El aro está torcido, seguro.', 'Il ferro è storto, sicuro.', 'Le cercle est tordu, c’est sûr.')]),
    tornozelo: L3([X('UUUH, SENTOU!', 'OOOH, DOWN THEY GO!', '¡UUUH, SE SENTÓ!', 'UUUH, A TERRA!', 'OUUUH, PAR TERRE !')],
      [X('Que drible...', 'What a move...', 'Qué cruce...', 'Che finta...', 'Quel crossover...')],
      [X('Chama a ambulância!', 'Call an ambulance!', '¡Llamen a la ambulancia!', 'Chiamate l’ambulanza!', 'Appelez une ambulance !')]),
    falta: L3([X('Falta! Falta!', 'Foul! Foul!', '¡Falta! ¡Falta!', 'Fallo! Fallo!', 'Faute ! Faute !')],
      [X('Opa, isso é falta.', 'Hey, that’s a foul.', 'Epa, eso es falta.', 'Ehi, questo è fallo.', 'Hé, ça, c’est faute.')],
      [X('Tá me abraçando por quê?', 'Why are you hugging me?', '¿Por qué me abrazas?', 'Perché mi abbracci?', 'Pourquoi tu me fais un câlin ?')]),
    faltaFez: L3([X('Foi na bola!', 'I got the ball!', '¡Fue a la pelota!', 'Ho preso la palla!', 'J’ai pris le ballon !')],
      [X('Foi mal.', 'My bad.', 'Perdón.', 'Colpa mia.', 'Désolé.')],
      [X('Nem encostei!', 'I didn’t even touch him!', '¡Ni lo toqué!', 'Non l’ho nemmeno toccato!', 'Je l’ai même pas touché !')]),
    passaEu: L3([X('Vai, {0}!', 'Go, {0}!', '¡Vamos, {0}!', 'Vai, {0}!', 'Vas-y, {0} !')],
      [X('Toma, {0}.', 'Here, {0}.', 'Toma, {0}.', 'Tieni, {0}.', 'Tiens, {0}.')],
      [X('Não erra, hein, {0}!', 'Don’t miss, {0}!', '¡No la falles, {0}!', 'Non sbagliare, {0}!', 'Rate pas, {0} !')]),
    negaPasse: L3([X('Tá marcado, espera!|Tá marcado, espera!', 'You’re covered, wait!|You’re covered, wait!', '¡Estás marcado, espera!|¡Estás marcada, espera!', 'Sei marcato, aspetta!|Sei marcata, aspetta!', 'T’es marqué, attends !|T’es marquée, attends !')],
      [X('Agora não dá.', 'Not right now.', 'Ahora no se puede.', 'Adesso no.', 'Pas maintenant.')],
      [X('Calma, deixa comigo!', 'Easy, leave it to me!', '¡Calma, déjamelo a mí!', 'Calma, lascia fare a me!', 'Du calme, laisse-moi faire !')]),
    fominha: [X('Deixa que eu resolvo!', 'Let me handle it!', '¡Déjame resolverlo!', 'Lascia, ci penso io!', 'Laisse, je m’en occupe !'), X('Hoje é meu dia, deixa comigo!', 'It’s my day, leave it to me!', '¡Hoy es mi día, déjamelo!', 'Oggi è il mio giorno, lascia fare a me!', 'C’est mon jour, laisse-moi faire !')],
    livre: L3([X('Tô livre, tô livre!', 'I’m open, I’m open!', '¡Estoy libre, estoy libre!', 'Nessuno mi marca, nessuno mi marca!', 'Personne sur moi, personne sur moi !')],
      [X('Aqui, {0}.', 'Over here, {0}.', 'Aquí, {0}.', 'Qui, {0}.', 'Ici, {0}.')],
      [X('Ô, {0}, tem gente sozinha aqui!', 'Hey, {0}, someone’s wide open here!', '¡Eh, {0}, aquí hay alguien solo!', 'Ehi, {0}, qui c’è qualcuno smarcato!', 'Hé, {0}, y a quelqu’un tout seul ici !')]),
    cansado: L3([X('Ufa... preciso de ar!', 'Phew... I need air!', '¡Uf... necesito aire!', 'Uff... mi serve aria!', 'Ouf... il me faut de l’air !')],
      [X('Tô cansando.', 'I’m getting tired.', 'Me estoy cansando.', 'Mi sto stancando.', 'Je fatigue.')],
      [X('Alguém traz um oxigênio?', 'Can someone bring oxygen?', '¿Alguien trae oxígeno?', 'Qualcuno porta l’ossigeno?', 'Quelqu’un a de l’oxygène ?')]),
    virada: L3([X('VIRAMOS!', 'WE’RE AHEAD!', '¡LA DIMOS VUELTA!', 'SIAMO AVANTI!', 'ON PASSE DEVANT !')],
      [X('Agora estamos na frente.', 'Now we’re ahead.', 'Ahora vamos adelante.', 'Ora siamo avanti.', 'Maintenant on mène.')],
      [X('Cadê vocês agora?', 'Where are you now?', '¿Y ahora dónde están?', 'E adesso dove siete?', 'Vous êtes où, là ?')]),
    pontoFinal: L3([X('Última! Vamos fechar!', 'Last one! Let’s close it out!', '¡La última! ¡A cerrarlo!', 'L’ultima! Chiudiamola!', 'La dernière ! On termine !')],
      [X('Uma cesta e acabou.', 'One bucket and it’s over.', 'Una canasta y se acabó.', 'Un canestro ed è finita.', 'Un panier et c’est fini.')],
      [X('Já pode ir esquentando o carro.', 'You can start warming up the car.', 'Ya puedes ir calentando el auto.', 'Potete già scaldare la macchina.', 'Vous pouvez déjà chauffer la voiture.')]),
    vitoria: L3([X('GANHAMOS! Que jogo!', 'WE WON! What a game!', '¡GANAMOS! ¡Qué partido!', 'ABBIAMO VINTO! Che partita!', 'ON A GAGNÉ ! Quel match !')],
      [X('Bom jogo, pessoal.', 'Good game, folks.', 'Buen partido, gente.', 'Bella partita, ragazzi.', 'Bon match, tout le monde.')],
      [X('Aceitamos pix de revanche.', 'We accept rematch payments.', 'Aceptamos pagos por la revancha.', 'Accettiamo pagamenti per la rivincita.', 'On accepte les virements pour la revanche.')]),
    derrota: L3([X('Ah, não! Revanche já!', 'Oh no! Rematch right now!', '¡Ah, no! ¡Revancha ya!', 'Oh no! Rivincita subito!', 'Oh non ! Revanche tout de suite !')],
      [X('Perdemos, mas jogamos bem.', 'We lost, but we played well.', 'Perdimos, pero jugamos bien.', 'Abbiamo perso, ma abbiamo giocato bene.', 'On a perdu, mais on a bien joué.')],
      [X('Juiz ladrão! ...Ah, não tem juiz.', 'Terrible ref! ...Oh, there’s no ref.', '¡Árbitro ladrón! ...Ah, no hay árbitro.', 'Arbitro venduto! ...Ah, non c’è l’arbitro.', 'Arbitre vendu ! ...Ah, y a pas d’arbitre.')]),
    firula: L3([X('Viu isso? VIU ISSO?', 'Did you see that? DID YOU SEE THAT?', '¿Viste eso? ¿VISTE ESO?', 'Hai visto? HAI VISTO?', 'T’as vu ça ? T’AS VU ÇA ?'), X('Joga o replay!', 'Run the replay!', '¡Pongan la repetición!', 'Mandate il replay!', 'Mettez le ralenti !')],
      [X('Saiu bonito.', 'That came out pretty.', 'Salió lindo.', 'È venuta bella.', 'C’était joli.')],
      [X('Ensaiei isso no espelho.', 'I practiced that in the mirror.', 'Ensayé eso frente al espejo.', 'L’ho provata allo specchio.', 'Je l’ai répété devant le miroir.'), X('Cobra ingresso, por favor.', 'Charge admission, please.', 'Cobren entrada, por favor.', 'Fate pagare il biglietto, per favore.', 'Faites payer l’entrée, s’il vous plaît.')]),
    tocaAqui: L3([X('Toca aqui!', 'High five!', '¡Choca esos cinco!', 'Batti il cinque!', 'Tape-m’en cinq !')],
      [X('Isso aí.', 'That’s it.', 'Eso es.', 'Così.', 'C’est ça.')],
      [X('Bate aqui, craque!', 'Up top, superstar!', '¡Choca, crack!', 'Dammi il cinque, campione!', 'Tape là, la star !')]),
  };
  // os amigos falam do jeito deles (a mesma chave do FALA; o que faltar sai do estilo)
  const FALA_AMIGO = {
    val: {
      inicio: X('Eita, faz trinta anos que eu não pego numa bola de basquete!', 'Wow, it’s been thirty years since I held a basketball!', '¡Epa, hace treinta años que no agarro una pelota de básquet!', 'Accidenti, sono trent’anni che non tocco un pallone da basket!', 'Ben ça, ça fait trente ans que je n’ai pas touché un ballon de basket !'),
      cesta: X('Eita! Caiu! Alguém filmou isso?', 'Whoa! It went in! Did anyone film that?', '¡Epa! ¡Entró! ¿Alguien grabó eso?', 'Accidenti! È entrata! Qualcuno l’ha ripresa?', 'Ben ça ! C’est rentré ! Quelqu’un a filmé ?'),
      cestaEu: X('Essa foi bonita, {0}! Merece um podrão por conta da casa.', 'That was pretty, {0}! You earned a burger on the house.', '¡Qué linda, {0}! Te ganaste una hamburguesa de regalo.', 'Bellissima, {0}! Ti meriti un panino offerto dalla casa.', 'Joli, {0} ! Ça mérite un sandwich offert par la maison.'),
      erro: X('Era pra ser um passe... quer dizer, um arremesso.', 'That was meant to be a pass... I mean, a shot.', 'Era un pase... digo, un tiro.', 'Doveva essere un passaggio... cioè, un tiro.', 'C’était censé être une passe... enfin, un tir.'),
      cansado: X('Ai, meu joelho... me dá um minutinho.', 'Ouch, my knee... give me a minute.', 'Ay, mi rodilla... denme un minutito.', 'Ahi, il mio ginocchio... datemi un minuto.', 'Aïe, mon genou... laissez-moi une minute.'),
      vitoria: X('Ganhamos! Hoje o lanche é por minha conta!', 'We won! Snacks are on me today!', '¡Ganamos! ¡Hoy la merienda la pago yo!', 'Abbiamo vinto! Oggi i panini li offro io!', 'On a gagné ! Aujourd’hui, les sandwichs sont pour moi !'),
      derrota: X('Perdemos, mas o lanche continua aberto.', 'We lost, but the snack bar is still open.', 'Perdimos, pero el puesto sigue abierto.', 'Abbiamo perso, ma la paninoteca resta aperta.', 'On a perdu, mais le snack reste ouvert.'),
      passaEu: X('Toma, {0}, que eu não aguento correr!', 'Here, {0}, I can’t keep running!', '¡Toma, {0}, que ya no puedo correr!', 'Tieni, {0}, che non ce la faccio a correre!', 'Tiens, {0}, je n’arrive plus à courir !'),
    },
    vizinho: {
      inicio: X('Bola na mão eu sei segurar. O resto a gente vê.', 'Holding the ball I can do. We’ll see about the rest.', 'Agarrar la pelota sé. Lo demás, ya veremos.', 'Tenere la palla lo so fare. Il resto si vedrà.', 'Tenir le ballon, je sais faire. Le reste, on verra.'),
      cesta: X('Viu? A mão ainda tá boa.', 'See? The hands still work.', '¿Viste? La mano todavía funciona.', 'Visto? Le mani funzionano ancora.', 'T’as vu ? Les mains sont encore bonnes.'),
      cestaEu: X('Isso, {0}! Bonito de ver.', 'Yes, {0}! A pleasure to watch.', '¡Eso, {0}! Da gusto verlo.', 'Così, {0}! Bello da vedere.', 'C’est ça, {0} ! Un plaisir à voir.'),
      erro: X('No meu tempo a cesta era maior.', 'Back in my day the basket was bigger.', 'En mis tiempos el aro era más grande.', 'Ai miei tempi il canestro era più grande.', 'De mon temps, le panier était plus grand.'),
      cansado: X('Ufa... o fôlego já não é o mesmo, {0}.', 'Phew... my lungs aren’t what they used to be, {0}.', 'Uf... el aliento ya no es el mismo, {0}.', 'Uff... il fiato non è più quello di una volta, {0}.', 'Ouf... le souffle n’est plus ce qu’il était, {0}.'),
      vitoria: X('Ganhamos! O velho ainda serve pra alguma coisa.', 'We won! The old man is still good for something.', '¡Ganamos! El viejo todavía sirve para algo.', 'Abbiamo vinto! Il vecchio serve ancora a qualcosa.', 'On a gagné ! Le vieux sert encore à quelque chose.'),
      derrota: X('Perder faz parte. Amanhã tem mais.', 'Losing is part of it. There’s always tomorrow.', 'Perder es parte. Mañana hay más.', 'Perdere fa parte del gioco. Domani si rigioca.', 'Perdre, ça fait partie du jeu. Demain, on remet ça.'),
      toco: X('Aqui não passa!', 'Nothing gets through here!', '¡Por aquí no pasa nada!', 'Di qui non si passa!', 'Rien ne passe ici !'),
      passaEu: X('Vai, {0}, que eu seguro aqui atrás.', 'Go, {0}, I’ll hold it down back here.', 'Ve, {0}, que yo aguanto aquí atrás.', 'Vai, {0}, che qui dietro ci penso io.', 'Vas-y, {0}, je tiens l’arrière.'),
    },
    joao: {
      inicio: X('E COMEÇA A PARTIDA! Emoção no complexo!', 'AND THE GAME IS ON! Excitement at the complex!', '¡Y EMPIEZA EL PARTIDO! ¡Emoción en el complejo!', 'E INIZIA LA PARTITA! Emozione al centro!', 'ET C’EST PARTI ! Quelle ambiance au complexe !'),
      cesta: X('E É CESTA DO PINHA! A torcida vai à loucura!', 'AND IT’S A BUCKET BY PINHA! The crowd goes wild!', '¡Y ES CANASTA DE PINHA! ¡La hinchada enloquece!', 'E CANESTRO DI PINHA! Il pubblico impazzisce!', 'ET PANIER DE PINHA ! Le public est en délire !'),
      cestaEu: X('CESTA DE {0}! Que jogada, senhoras e senhores!', 'BUCKET BY {0}! What a play, ladies and gentlemen!', '¡CANASTA DE {0}! ¡Qué jugada, damas y caballeros!', 'CANESTRO DI {0}! Che giocata, signore e signori!', 'PANIER DE {0} ! Quelle action, mesdames et messieurs !'),
      erro: X('E o Pinha... erra. A transmissão pede desculpas.', 'And Pinha... misses. Our apologies to the viewers.', 'Y Pinha... falla. La transmisión pide disculpas.', 'E Pinha... sbaglia. La regia si scusa.', 'Et Pinha... rate. La rédaction s’excuse.'),
      cansado: X('O narrador... pede... um intervalo.', 'The announcer... requests... a break.', 'El narrador... pide... un descanso.', 'Il telecronista... chiede... una pausa.', 'Le commentateur... demande... une pause.'),
      vitoria: X('FIM DE JOGO! VITÓRIA HISTÓRICA NO COMPLEXO!', 'FINAL! A HISTORIC WIN AT THE COMPLEX!', '¡FINAL! ¡VICTORIA HISTÓRICA EN EL COMPLEJO!', 'FINE! VITTORIA STORICA AL CENTRO!', 'FIN DU MATCH ! VICTOIRE HISTORIQUE AU COMPLEXE !'),
      derrota: X('Fim de jogo. O narrador está de luto.', 'Final. The announcer is in mourning.', 'Final. El narrador está de luto.', 'Fine. Il telecronista è in lutto.', 'Fin du match. Le commentateur est en deuil.'),
      passaEu: X('Lá vai {0}, recebe livre!|Lá vai {0}, recebe livre!', 'There goes {0}, wide open!|There goes {0}, wide open!', '¡Ahí va {0}, recibe solo!|¡Ahí va {0}, recibe solo!', 'Ecco {0}, riceve libero!|Ecco {0}, riceve libera!', 'Voilà {0}, reçoit seul !|Voilà {0}, reçoit seule !'),
    },
    lucia: {
      inicio: X('Vamos nos divertir, tá? Sem briga!', 'Let’s have fun, okay? No fighting!', 'Vamos a divertirnos, ¿sí? ¡Sin peleas!', 'Divertiamoci, va bene? Niente litigi!', 'On s’amuse, d’accord ? Pas de dispute !'),
      cesta: X('Ai, caiu! Eu acertei!', 'Oh, it went in! I made it!', '¡Ay, entró! ¡La metí!', 'Oh, è entrata! Ho segnato!', 'Oh, c’est rentré ! Je l’ai mis !'),
      cestaEu: X('Que lindo, {0}!', 'So pretty, {0}!', '¡Qué lindo, {0}!', 'Che bello, {0}!', 'Trop beau, {0} !'),
      erro: X('Ops! Essa escapou...', 'Oops! That one slipped...', '¡Ups! Esa se escapó...', 'Ops! Questa è scappata...', 'Oups ! Celui-là m’a échappé...'),
      cansado: X('Preciso de um café depois disso.', 'I need a coffee after this.', 'Necesito un café después de esto.', 'Mi serve un caffè dopo questa.', 'Il me faut un café après ça.'),
      vitoria: X('Ganhamos! Vamos comemorar com bolo!', 'We won! Let’s celebrate with cake!', '¡Ganamos! ¡A celebrar con torta!', 'Abbiamo vinto! Festeggiamo con una torta!', 'On a gagné ! On fête ça avec un gâteau !'),
      derrota: X('Ah, tudo bem. Foi divertido mesmo assim!', 'Oh, that’s okay. It was fun anyway!', 'Ah, está bien. ¡Igual fue divertido!', 'Ah, va bene. È stato divertente lo stesso!', 'Ah, c’est pas grave. C’était drôle quand même !'),
      passaEu: X('Toma, {0}!', 'Here, {0}!', '¡Toma, {0}!', 'Tieni, {0}!', 'Tiens, {0} !'),
    },
    julia: {
      inicio: X('Bora! Defesa forte e correr na volta!', 'Let’s go! Strong defense and sprint back!', '¡Vamos! ¡Defensa fuerte y a correr de vuelta!', 'Forza! Difesa forte e rientrare di corsa!', 'Allez ! Défense solide et on revient vite !'),
      cesta: X('É isso! Ninguém me segura!', 'That’s it! Nobody can stop me!', '¡Eso! ¡Nadie me para!', 'Così! Nessuno mi ferma!', 'C’est ça ! Personne ne m’arrête !'),
      cestaEu: X('Mandou bem, {0}! Agora volta pra defesa!', 'Nice one, {0}! Now get back on defense!', '¡Bien ahí, {0}! ¡Ahora vuelve a defender!', 'Grande, {0}! Ora torna in difesa!', 'Bien joué, {0} ! Maintenant, retour en défense !'),
      erro: X('Que raiva! A próxima eu não erro.', 'Ugh! I won’t miss the next one.', '¡Qué rabia! La próxima no la fallo.', 'Che rabbia! La prossima non la sbaglio.', 'Rah ! Le prochain, je le rate pas.'),
      cansado: X('Tô inteira! ...Quase.', 'I’m fine! ...Almost.', '¡Estoy entera! ...Casi.', 'Sto benissimo! ...Quasi.', 'Je suis en pleine forme ! ...Presque.'),
      vitoria: X('Vitória! Amanhã tem treino de arremesso, quem vem?', 'Victory! Shooting practice tomorrow, who’s in?', '¡Victoria! Mañana hay práctica de tiro, ¿quién viene?', 'Vittoria! Domani allenamento al tiro, chi viene?', 'Victoire ! Demain, entraînement au tir, qui vient ?'),
      derrota: X('Perder me irrita. Revanche semana que vem.', 'Losing makes me mad. Rematch next week.', 'Perder me irrita. Revancha la semana que viene.', 'Perdere mi fa arrabbiare. Rivincita la settimana prossima.', 'Perdre m’énerve. Revanche la semaine prochaine.'),
      passaEu: X('{0}, é sua! Arremessa!', '{0}, it’s yours! Shoot!', '¡{0}, es tuya! ¡Tira!', '{0}, è tua! Tira!', '{0}, c’est à toi ! Tire !'),
    },
    cadu: {
      inicio: X('E-eu nunca joguei basquete direito, mas vou tentar.', 'I-I’ve never really played basketball, but I’ll try.', 'Y-yo nunca jugué bien al básquet, pero voy a intentarlo.', 'I-io non ho mai giocato davvero a basket, ma ci provo.', 'J-je n’ai jamais vraiment joué au basket, mais je vais essayer.'),
      cesta: X('E-eu fiz! Eu fiz uma cesta!', 'I-I did it! I scored a basket!', '¡L-lo hice! ¡Hice una canasta!', 'C-ce l’ho fatta! Ho fatto canestro!', 'J-je l’ai fait ! J’ai marqué un panier !'),
      cestaEu: X('Boa, {0}! Q-que arremesso!|Boa, {0}! Q-que arremesso!', 'Nice, {0}! W-what a shot!|Nice, {0}! W-what a shot!', '¡Bien, {0}! ¡Q-qué tiro!|¡Bien, {0}! ¡Q-qué tiro!', 'Bravo, {0}! C-che tiro!|Brava, {0}! C-che tiro!', 'Bien, {0} ! Q-quel tir !|Bien, {0} ! Q-quel tir !'),
      erro: X('D-desculpa, pessoal...', 'S-sorry, everyone...', 'P-perdón, gente...', 'S-scusate, ragazzi...', 'D-désolé, tout le monde...'),
      cansado: X('Tô sem ar... mas tô bem.', 'I’m out of breath... but I’m okay.', 'Me quedé sin aire... pero estoy bien.', 'Sono senza fiato... ma sto bene.', 'Je suis à bout de souffle... mais ça va.'),
      vitoria: X('A gente ganhou? A gente ganhou!', 'Did we win? We won!', '¿Ganamos? ¡Ganamos!', 'Abbiamo vinto? Abbiamo vinto!', 'On a gagné ? On a gagné !'),
      derrota: X('Foi legal jogar com vocês, mesmo perdendo.', 'It was fun playing with you guys, even losing.', 'Fue lindo jugar con ustedes, aunque perdimos.', 'È stato bello giocare con voi, anche perdendo.', 'C’était sympa de jouer avec vous, même en perdant.'),
      passaEu: X('T-toma, {0}!', 'H-here, {0}!', '¡T-toma, {0}!', 'T-tieni, {0}!', 'T-tiens, {0} !'),
    },
    violeta: {
      inicio: X('Eu não sei jogar, mas sei fazer cara de quem sabe. Metade já foi.', 'I can’t play, but I can look like I can. That’s half of it.', 'No sé jugar, pero sé poner cara de que sí. Ya es la mitad.', 'Non so giocare, ma so fare la faccia di chi sa. Metà è fatta.', 'Je ne sais pas jouer, mais je sais faire semblant. C’est la moitié.'),
      cesta: X('Caiu! Gótica pontua! Cadê a minha música de entrada?', 'It’s in! Goth scores! Where’s my entrance song?', '¡Entró! ¡Punto gótico! ¿Y mi música de entrada?', 'Dentro! La gotica segna! Dov’è la mia musica?', 'C’est dedans ! Panier gothique ! Où est ma musique ?'),
      cestaEu: X('Boa, {0}! Esse eu tatuo se você pedir com jeitinho.', 'Nice, {0}! I’d tattoo that one if you ask nicely.', '¡Bien, {0}! Ese te lo tatúo si lo pides bonito.', 'Bravo, {0}! Questo te lo tatuo, se chiedi bene.', 'Joli, {0} ! Celui-là, je te le tatoue si tu demandes gentiment.'),
      erro: X('A tabela me odeia. É recíproco.', 'The backboard hates me. It’s mutual.', 'El tablero me odia. Es mutuo.', 'Il tabellone mi odia. È reciproco.', 'Le panneau me déteste. C’est réciproque.'),
      cansado: X('Estou morta. Finalmente combinei com a roupa.', 'I’m dead. I finally match the outfit.', 'Estoy muerta. Por fin combino con la ropa.', 'Sono morta. Finalmente mi intono ai vestiti.', 'Je suis morte. Enfin assortie à ma tenue.'),
      vitoria: X('Ganhamos! Eu fiz dois pontos e vou contar como se fossem vinte.', 'We won! I scored two points and I’ll tell it like it was twenty.', '¡Ganamos! Hice dos puntos y voy a contar veinte.', 'Abbiamo vinto! Ho fatto due punti e ne racconterò venti.', 'On a gagné ! J’ai mis deux points et je raconterai vingt.'),
      derrota: X('Perdemos com estilo. Preto disfarça derrota.', 'We lost with style. Black hides defeat.', 'Perdimos con estilo. El negro disimula la derrota.', 'Abbiamo perso con stile. Il nero nasconde le sconfitte.', 'On a perdu avec style. Le noir cache la défaite.'),
      passaEu: X('Vai, {0}, que eu só atrapalho com classe!', 'Go, {0}, I only get in the way with class!', '¡Dale, {0}, que yo solo estorbo con clase!', 'Vai, {0}, io intralcio con classe!', 'Vas-y, {0}, moi je gêne avec classe !'),
    },
    indigo: {
      inicio: X('Sou alto por acaso, não por vocação. Vamos ver.', 'I’m tall by accident, not by calling. Let’s see.', 'Soy alto por casualidad, no por vocación. Veamos.', 'Sono alto per caso, non per vocazione. Vediamo.', 'Je suis grand par hasard, pas par vocation. Voyons.'),
      cesta: X('Entrou sem encostar no aro. Um corte limpo.', 'In without touching the rim. A clean cut.', 'Entró sin tocar el aro. Un corte limpio.', 'Dentro senza toccare il ferro. Un taglio pulito.', 'Dedans sans toucher l’arceau. Une coupe nette.'),
      cestaEu: X('Belo arco, {0}. Parecia desenhado.', 'Lovely arc, {0}. It looked drawn.', 'Bello arco, {0}. Parecía dibujado.', 'Bella parabola, {0}. Sembrava disegnata.', 'Belle courbe, {0}. On aurait dit un dessin.'),
      erro: X('Errei a medida. Isso me ofende mais do que deveria.', 'I misjudged the measurement. That offends me more than it should.', 'Erré la medida. Me ofende más de lo que debería.', 'Ho sbagliato la misura. Mi offende più del dovuto.', 'J’ai raté la mesure. Ça me vexe plus que ça ne devrait.'),
      cansado: X('Um minuto. Estou respirando com postura.', 'One minute. I’m breathing with good posture.', 'Un minuto. Respiro con postura.', 'Un minuto. Sto respirando con portamento.', 'Une minute. Je respire avec tenue.'),
      vitoria: X('Vencemos. E ninguém amassou a camisa. Dia raro.', 'We won. And no one wrinkled a shirt. A rare day.', 'Ganamos. Y nadie arrugó la camiseta. Día raro.', 'Abbiamo vinto. E nessuno ha sgualcito la maglia. Giorno raro.', 'On a gagné. Et personne n’a froissé son maillot. Jour rare.'),
      derrota: X('Perdemos com bom acabamento.', 'We lost with a nice finish.', 'Perdimos con buena terminación.', 'Abbiamo perso con buone rifiniture.', 'On a perdu avec de belles finitions.'),
      passaEu: X('Para você, {0}. Com cuidado.', 'For you, {0}. With care.', 'Para ti, {0}. Con cuidado.', 'A te, {0}. Con cura.', 'Pour toi, {0}. Avec soin.'),
    },
    breno: {
      inicio: X('Basquete é agachamento com bola. Deixa comigo.', 'Basketball is squats with a ball. I’ve got this.', 'El básquet son sentadillas con pelota. Déjamelo a mí.', 'Il basket è squat con la palla. Ci penso io.', 'Le basket, c’est des squats avec un ballon. Je gère.'),
      cesta: X('Na cesta! Isso é perna, {0}! Tudo vem da perna!', 'In the hoop! That’s legs, {0}! It all comes from the legs!', '¡Adentro! ¡Eso es pierna, {0}! ¡Todo viene de la pierna!', 'Canestro! Sono le gambe, {0}! Viene tutto dalle gambe!', 'Panier ! C’est les jambes, {0} ! Tout vient des jambes !'),
      cestaEu: X('Que bola, {0}! Isso no gráfico é vela verde gigante!', 'What a shot, {0}! On a chart that’s a giant green candle!', '¡Qué tiro, {0}! ¡En el gráfico es una vela verde gigante!', 'Che tiro, {0}! Sul grafico è una candela verde gigante!', 'Quel tir, {0} ! Sur un graphique, c’est une bougie verte géante !'),
      erro: X('Muita força. O aro que lute.', 'Too much power. Poor rim.', 'Mucha fuerza. Pobre aro.', 'Troppa forza. Povero ferro.', 'Trop de force. Pauvre arceau.'),
      cansado: X('Tô só alongando. Alongando sentado. No chão.', 'I’m just stretching. Stretching sitting down. On the floor.', 'Solo estoy estirando. Sentado. En el piso.', 'Sto solo facendo stretching. Seduto. Per terra.', 'Je m’étire, c’est tout. Assis. Par terre.'),
      vitoria: X('GANHAMOS! Abraço coletivo! ...Pode ser aperto de mão. Não, abraço!', 'WE WON! Group hug! ...A handshake’s fine. No, hug!', '¡GANAMOS! ¡Abrazo grupal! ...Puede ser la mano. ¡No, abrazo!', 'ABBIAMO VINTO! Abbraccio di gruppo! ...Va bene una stretta di mano. No, abbraccio!', 'ON A GAGNÉ ! Câlin collectif ! ...Ou une poignée de main. Non, câlin !'),
      derrota: X('Perdemos. Antes eu culpava o piso. Hoje eu culpo o meu joelho.', 'We lost. I used to blame the floor. Now I blame my knee.', 'Perdimos. Antes culpaba al piso. Hoy culpo a mi rodilla.', 'Abbiamo perso. Prima davo la colpa al parquet. Oggi al ginocchio.', 'Perdu. Avant, j’accusais le parquet. Aujourd’hui, mon genou.'),
      passaEu: X('Toma, {0}! Confio mais em você que na bolsa!', 'Here, {0}! I trust you more than the stock market!', '¡Toma, {0}! ¡Confío más en ti que en la bolsa!', 'Tieni, {0}! Mi fido più di te che della borsa!', 'Tiens, {0} ! J’ai plus confiance en toi qu’en la bourse !'),
    },
    toninho: {
      inicio: X('Bora, chefe! Hoje é na raça!', 'Let’s go, boss! Today it’s all heart!', '¡Vamos, jefe! ¡Hoy es con garra!', 'Forza, capo! Oggi si gioca col cuore!', 'Allez, chef ! Aujourd’hui, c’est à l’arrache !'),
      cesta: X('Na régua, chefe! Igual meu degradê.', 'Clean, boss! Just like my fades.', '¡Perfecta, jefe! Como mis degradados.', 'Precisa, capo! Come le mie sfumature.', 'Nickel, chef ! Comme mes dégradés.'),
      cestaEu: X('Que isso, chefe! Corte perfeito!', 'Whoa, boss! Perfect cut!', '¡Qué es eso, jefe! ¡Corte perfecto!', 'Ma dai, capo! Taglio perfetto!', 'Waouh, chef ! Coupe parfaite !'),
      erro: X('Errei, chefe. A máquina falhou.', 'Missed it, boss. The clippers failed.', 'Fallé, jefe. La máquina falló.', 'Sbagliato, capo. La macchinetta ha fatto cilecca.', 'Raté, chef. La tondeuse a lâché.'),
      cansado: X('Chefe, segura aí que eu tô sem bateria.', 'Boss, hold on, my battery’s dead.', 'Jefe, aguanta que me quedé sin batería.', 'Capo, aspetta che ho la batteria scarica.', 'Chef, attends, j’ai plus de batterie.'),
      vitoria: X('Ganhamos, chefe! Punk também joga basquete!', 'We won, boss! Punks play basketball too!', '¡Ganamos, jefe! ¡Los punks también juegan al básquet!', 'Abbiamo vinto, capo! Anche i punk giocano a basket!', 'On a gagné, chef ! Les punks aussi jouent au basket !'),
      derrota: X('Perdemos, chefe. Mas saímos com estilo.', 'We lost, boss. But we went out in style.', 'Perdimos, jefe. Pero salimos con estilo.', 'Abbiamo perso, capo. Ma con stile.', 'On a perdu, chef. Mais avec style.'),
      faltaFez: X('Foi na bola, chefe, juro!', 'I got the ball, boss, I swear!', '¡Fue a la pelota, jefe, lo juro!', 'Ho preso la palla, capo, giuro!', 'J’ai pris le ballon, chef, je te jure !'),
      passaEu: X('Vai, chefe!', 'Go, boss!', '¡Vamos, jefe!', 'Vai, capo!', 'Vas-y, chef !'),
    },
    carla: {
      inicio: X('Bora! Depois a pizza é por minha conta.', 'Let’s go! Pizza’s on me afterwards.', '¡Vamos! Después la pizza la pago yo.', 'Forza! Dopo la pizza la offro io.', 'Allez ! Après, la pizza, c’est pour moi.'),
      cesta: X('Saiu do forno no ponto!', 'Out of the oven, just right!', '¡Salió del horno en su punto!', 'Uscita dal forno al punto giusto!', 'Sorti du four pile à point !'),
      cestaEu: X('Isso, {0}! Ficou no ponto!', 'Yes, {0}! Done just right!', '¡Eso, {0}! ¡Quedó en su punto!', 'Sì, {0}! Venuto al punto giusto!', 'Oui, {0} ! Pile à point !'),
      erro: X('Queimou essa...', 'Burned that one...', 'Se me quemó esa...', 'Questa si è bruciata...', 'Celui-là a brûlé...'),
      cansado: X('Tá mais quente que o forno aqui...', 'It’s hotter than the oven in here...', 'Aquí hace más calor que en el horno...', 'Qui fa più caldo che nel forno...', 'Il fait plus chaud qu’au four ici...'),
      vitoria: X('Ganhamos! Pizza pra todo mundo!', 'We won! Pizza for everyone!', '¡Ganamos! ¡Pizza para todos!', 'Abbiamo vinto! Pizza per tutti!', 'On a gagné ! Pizza pour tout le monde !'),
      derrota: X('Perdemos, mas a pizza ainda tá de pé.', 'We lost, but the pizza’s still on.', 'Perdimos, pero la pizza sigue en pie.', 'Abbiamo perso, ma la pizza resta.', 'On a perdu, mais la pizza tient toujours.'),
      passaEu: X('Toma, {0}, tá quentinha!', 'Here, {0}, fresh out of the oven!', '¡Toma, {0}, recién salida!', 'Tieni, {0}, è appena sfornata!', 'Tiens, {0}, tout chaud !'),
    },
    rosa: {
      inicio: X('Gente, alguém aqui sabe as regras direito? Porque eu não!', 'Does anyone here actually know the rules? Because I don’t!', 'Gente, ¿alguien sabe bien las reglas? ¡Porque yo no!', 'Ragazzi, qualcuno conosce bene le regole? Perché io no!', 'Quelqu’un connaît vraiment les règles ? Parce que moi, non !'),
      cesta: X('Ai, gente, caiu! Vocês viram? Caiu!', 'Oh my gosh, it went in! Did you see? It went in!', '¡Ay, gente, entró! ¿Vieron? ¡Entró!', 'Oddio, è entrata! Avete visto? È entrata!', 'Oh là là, c’est rentré ! Vous avez vu ? C’est rentré !'),
      cestaEu: X('{0}, que coisa linda! Vou contar pra todo mundo!', '{0}, how beautiful! I’m telling everyone!', '¡{0}, qué cosa más linda! ¡Se lo voy a contar a todos!', '{0}, che meraviglia! Lo racconto a tutti!', '{0}, c’est magnifique ! Je vais le raconter à tout le monde !'),
      erro: X('Ai, meus pés... não foi culpa minha.', 'Oh, my feet... it wasn’t my fault.', 'Ay, mis pies... no fue mi culpa.', 'Ahi, i miei piedi... non è colpa mia.', 'Aïe, mes pieds... c’est pas ma faute.'),
      cansado: X('Meus pés estão pedindo arrego.', 'My feet are begging for mercy.', 'Mis pies piden piedad.', 'I miei piedi chiedono pietà.', 'Mes pieds demandent grâce.'),
      vitoria: X('Ganhamos! Amanhã eu conto pra cidade inteira!', 'We won! Tomorrow I’m telling the whole city!', '¡Ganamos! ¡Mañana se lo cuento a toda la ciudad!', 'Abbiamo vinto! Domani lo racconto a tutta la città!', 'On a gagné ! Demain, je le raconte à toute la ville !'),
      derrota: X('Perdemos, mas que fofoca boa vai dar!', 'We lost, but what great gossip this will make!', '¡Perdimos, pero qué buen chisme va a salir!', 'Abbiamo perso, ma che bel pettegolezzo ne uscirà!', 'On a perdu, mais ça va faire de bons ragots !'),
      passaEu: X('Vai, {0}, vai, vai!', 'Go, {0}, go, go!', '¡Vamos, {0}, vamos, vamos!', 'Vai, {0}, vai, vai!', 'Vas-y, {0}, vas-y, vas-y !'),
    },
  };
  // o jeito de jogar dos amigos no basquete (somado às habilidades que saem do futebol); f = chance a mais de falta
  const BASQ_AMIGO = {
    val: { arr: -0.8, vel: -1.6, res: -1.2, sal: -2.2, dri: -1.0, pas: 0.6 }, vizinho: { mao: 2.6, sal: 0.8, def: 1.0, res: -3.2, vel: -1.8, arr: 0.4 },
    joao: { arr: 1.2, dri: 0.4 }, lucia: { pas: 1.2, def: -0.4 }, julia: { vel: 1.0, res: 1.2, sal: 1.2, def: 0.6 }, cadu: { arr: -1.2, dri: -1.0, mao: 1.0 }, violeta: { arr: 0.6, vel: -0.8, sal: -1.0, pas: 0.4 }, indigo: { arr: 0.8, pas: 0.8, vel: -0.6, res: -0.4 }, breno: { sal: 1.0, def: 0.8, arr: -0.6, dri: -0.8, f: 0.06 },
    toninho: { def: 1.0, sal: 0.6, f: 0.08 }, carla: { arr: 0.8, res: -1.0 }, rosa: { vel: -0.8, res: -0.6, pas: 0.4 },
  };

  // ------------------------------------------------------------------ as habilidades do basquete (1 a 10) a partir das 15 do futebol
  function habDe(h, extra) {
    const g = (k) => (h && typeof h[k] === 'number' ? h[k] : 5);
    const b = { arr: 0.45 * g('finalizacao') + 0.3 * g('efeito') + 0.25 * g('dominio'), pas: 0.7 * g('passe') + 0.3 * g('cruzamento'),
      dri: 0.6 * g('drible') + 0.4 * g('dominio'), def: 0.5 * g('defesa') + 0.5 * g('desarme'), sal: 0.45 * g('cabeceio') + 0.35 * g('forca') + 0.2 * g('goleiro'),
      mao: 0.5 * g('goleiro') + 0.3 * g('dominio') + 0.2 * g('desarme'), vel: g('velocidade'), res: 0.7 * g('resistencia') + 0.3 * g('recuperacao'), f: 0 };
    if (extra) for (const k in extra) b[k] = (b[k] || 0) + extra[k];
    for (const k of ['arr', 'pas', 'dri', 'def', 'sal', 'mao', 'vel', 'res']) b[k] = clamp(b[k], 1, 10);
    return b;
  }

  function criar(C) {
    // C = { api, M (o M do metropole), raiz, card, avisoCard, dd, fundoCena, nomeEu, fem }
    const api = C.api, S = () => api.S(), T = (k) => (typeof window.T === 'function' ? window.T(k) : k);
    const fem = () => !!(C.fem && C.fem());
    const fmt = (s, ...a) => { let o = String(s); if (o.indexOf('|') >= 0) { const q = o.split('|'); o = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { o = o.split('{' + i + '}').join(String(v)); }); return o; };
    const tt = (k, ...a) => fmt(T(k), ...a);
    const som = (f, ...a) => { try { if (typeof Som !== 'undefined' && Som[f]) Som[f](...a); } catch (e) { /* sem som */ } };
    const X0 = 1500;                                                     // o ginásio fica longe do mapa e da marina (mapa.grupoPai)
    const V = new THREE.Vector3(), V2 = new THREE.Vector3();             // vetores reaproveitados (nada de alocar por quadro)
    const P = { set: null, A: null, bola: null, sombra: null, aros: [], redes: [], aneis: {}, torcida: [], placar: null, hud: null, kd: null, ku: null, fill: null };
    let G = null;                                                        // o estado da partida (null fora dela)

    // ================================================================ O GINÁSIO
    // o piso numa textura só: a madeira (5x5) ou as placas coloridas do 3x3, as linhas, os garrafões, o arco de 3 e o centro
    function texPiso(Q, mg, ppm) {
      const fx0 = Q.x0 - mg, fz0 = Q.z0 - mg, W = Math.round((Q.x1 - Q.x0 + 2 * mg) * ppm), H = Math.round((Q.z1 - Q.z0 + 2 * mg) * ppm);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      const u = (x) => (x - fx0) * ppm, v = (z) => (z - fz0) * ppm, tres = Q.modo === 3;
      g.fillStyle = tres ? '#1f2a44' : '#8a5a32'; g.fillRect(0, 0, W, H);
      if (tres) {                                                       // 3x3: placas azuis por fora do arco, laranja por dentro, garrafão vermelho
        g.fillStyle = '#2f6db8'; g.fillRect(u(Q.x0), v(Q.z0), (Q.x1 - Q.x0) * ppm, (Q.z1 - Q.z0) * ppm);
        for (let x = Q.x0; x < Q.x1; x += 1) for (let z = Q.z0; z < Q.z1; z += 1) { g.fillStyle = ((x + z) & 1) ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'; g.fillRect(u(x), v(z), ppm, ppm); }
      } else {
        g.fillStyle = '#d9a86a'; g.fillRect(u(Q.x0), v(Q.z0), (Q.x1 - Q.x0) * ppm, (Q.z1 - Q.z0) * ppm);
        for (let z = Q.z0, i = 0; z < Q.z1; z += 0.25, i++) { g.fillStyle = i % 3 === 0 ? '#cf9c5e' : i % 3 === 1 ? '#dcae72' : '#d4a466'; g.fillRect(u(Q.x0), v(z), (Q.x1 - Q.x0) * ppm, 0.25 * ppm); for (let x = Q.x0 + ((i * 1.7) % 2.4); x < Q.x1; x += 2.4) { g.fillStyle = 'rgba(90,50,20,0.25)'; g.fillRect(u(x), v(z), 1, 0.25 * ppm); } }
      }
      const lw = Math.max(2, Math.round(0.05 * ppm)); g.strokeStyle = '#f4f4f0'; g.lineWidth = lw;
      for (const A of Q.aros) {
        const hx = A.x, s = A.s, xb = hx + s * 1.575, xl = xb - s * 5.8, phi = Math.asin(ESQ / R_3), xc = hx - s * R_3 * Math.cos(phi);
        // por dentro do arco (3x3: laranja), o garrafão e o semicírculo do lance livre
        if (tres) { g.fillStyle = '#e8892f'; g.beginPath(); g.moveTo(u(xb), v(-ESQ)); g.lineTo(u(xc), v(-ESQ)); g.arc(u(hx), v(0), R_3 * ppm, s > 0 ? Math.PI + phi : -phi, s > 0 ? Math.PI - phi : phi, s > 0); g.lineTo(u(xb), v(ESQ)); g.closePath(); g.fill(); }
        g.fillStyle = tres ? '#c8352b' : '#6a3fa0'; g.fillRect(Math.min(u(xb), u(xl)), v(-2.45), Math.abs(u(xl) - u(xb)), 4.9 * ppm);
        g.strokeRect(Math.min(u(xb), u(xl)), v(-2.45), Math.abs(u(xl) - u(xb)), 4.9 * ppm);
        g.beginPath(); g.arc(u(xl), v(0), 1.8 * ppm, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2, false); g.stroke();
        g.beginPath(); g.arc(u(hx), v(0), 1.25 * ppm, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2, false); g.stroke();
        // o arco de 3 com as retas dos cantos
        g.beginPath(); g.moveTo(u(xb), v(-ESQ)); g.lineTo(u(xc), v(-ESQ)); g.arc(u(hx), v(0), R_3 * ppm, s > 0 ? Math.PI + phi : -phi, s > 0 ? Math.PI - phi : phi, s > 0); g.lineTo(u(xb), v(ESQ)); g.stroke();
      }
      g.strokeRect(u(Q.x0), v(Q.z0), (Q.x1 - Q.x0) * ppm, (Q.z1 - Q.z0) * ppm);   // as linhas de fora
      if (!tres) {                                                      // o meio: a linha, o círculo e o nome do complexo
        g.beginPath(); g.moveTo(u(0), v(Q.z0)); g.lineTo(u(0), v(Q.z1)); g.stroke();
        g.fillStyle = '#6a3fa0'; g.beginPath(); g.arc(u(0), v(0), 1.8 * ppm, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#f2c230'; g.font = '700 ' + Math.round(0.42 * ppm) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A&E', u(0), v(0));
      } else { g.fillStyle = 'rgba(244,244,240,0.85)'; g.font = '700 ' + Math.round(0.5 * ppm) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3x3', u(Q.x0 + 1.6), v(0)); }
      const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; try { t.anisotropy = 1; /* (8.0.21, revisor de desempenho: com 4 o piso custava ~8 fps) */ } catch (e) { /* ok */ }
      return { t, w: W / ppm, h: H / ppm, cx: fx0 + W / ppm / 2, cz: fz0 + H / ppm / 2 };
    }
    // uma faixa de pano com texto (planinho com textura de canvas)
    function faixa(txt, w, h, fundo, cor) {
      let tx = null; try { tx = api.texLetreiro(txt, fundo, cor, w, h); } catch (e) { tx = null; }
      if (!tx) { const cv = document.createElement('canvas'); cv.width = 256; cv.height = Math.max(16, Math.round(256 * h / w)); const g = cv.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = cor; g.font = '700 ' + Math.round(cv.height * 0.55) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cv.width / 2, cv.height / 2); tx = new THREE.CanvasTexture(cv); }
      return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx }));
    }
    // o placar pendurado (5x5) ou na parede do fundo (3x3): a textura só é redesenhada quando muda o que mostra
    function criarPlacar(set, x, y, z, w, h) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(x, y, z); set.add(m);
      P.placar = { cv, g: cv.getContext('2d'), tx, chave: '' };
    }
    function pintarPlacar() {
      const Pl = P.placar; if (!Pl || !G) return; const t = Math.max(0, Math.ceil(G.tempo)), mm = Math.floor(t / 60), ss = t % 60;
      const ch = G.pts[0] + '|' + G.pts[1] + '|' + t + '|' + G.periodo; if (ch === Pl.chave) return; Pl.chave = ch;
      const g = Pl.g, W = 256, H = 96; g.fillStyle = '#0c0f14'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a2f3a'; g.fillRect(0, 0, W, 4); g.fillRect(0, H - 4, W, 4);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 14px monospace'; g.fillStyle = G.cores[0]; g.fillText(G.nomes[0].toUpperCase(), 52, 18); g.fillStyle = G.cores[1]; g.fillText(G.nomes[1].toUpperCase(), W - 52, 18);
      g.font = '700 44px monospace'; g.fillStyle = '#f2c230'; g.fillText(String(G.pts[0]), 52, 58); g.fillText(String(G.pts[1]), W - 52, 58);
      g.font = '700 26px monospace'; g.fillStyle = '#e84f3a'; g.fillText((mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss, W / 2, 40);
      g.font = '700 13px monospace'; g.fillStyle = '#c9ced4'; g.fillText(G.Q.modo === 3 ? fmt(T(TX.ate), G.alvo) : T(G.periodo > 1 ? TX.tempo2 : TX.tempo1), W / 2, 72);
      Pl.tx.needsUpdate = true;
    }
    // ---------------------------------------------------------------- (8.0.22, pedido do Herick) A TORCIDA 2D
    //   Cada torcedor é um recorte pixelado (um quadrado com textura, virado para a câmera) com a camisa de um dos dois times: a metade
    //   esquerda da arquibancada torce para a Casa, a direita para a Fora (com uns misturados). Todos numa malha só (4 vértices cada)
    //   e um atlas só (6 jeitos x 2 times x 3 quadros: sentado, comemorando com os braços para cima, mãos na cabeça). Só quem torce
    //   para o time que fez a jogada comemora (pula e levanta os braços); o outro lado às vezes põe a mão na cabeça; depois volta.
    const TOR = { W: 32, H: 40, NV: 6, w: 0.56, h: 0.7 };
    function atlasTorcida() {
      const cv = document.createElement('canvas'); cv.width = TOR.W * TOR.NV; cv.height = TOR.H * 6; const g = cv.getContext('2d');
      const PEL = ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#5a3a22', '#c68642'], CAB = ['#1c140f', '#5a3a22', '#1c140f', '#1c140f', '#2a1a10', '#d8b060'];
      for (let tm = 0; tm < 2; tm++) for (let fr = 0; fr < 3; fr++) for (let v = 0; v < TOR.NV; v++) {
        const ox = v * TOR.W, oy = (tm * 3 + fr) * TOR.H, U = UNIS[tm], pe = PEL[v], hc = CAB[v], r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); };
        r(8, 22, 16, 18, U.camisa); r(8, 31, 16, 2, U.listra); r(13, 22, 6, 2, U.gola); r(14, 20, 4, 2, pe);   // a camisa, a listra, a gola, o pescoço
        if (fr === 0) { r(5, 23, 3, 6, U.camisa); r(24, 23, 3, 6, U.camisa); r(5, 29, 3, 7, pe); r(24, 29, 3, 7, pe); r(7, 35, 4, 2, pe); r(21, 35, 4, 2, pe); }   // sentado: as mãos no colo
        else if (fr === 1) { r(4, 18, 4, 5, U.camisa); r(24, 18, 4, 5, U.camisa); r(4, 9, 4, 9, pe); r(24, 9, 4, 9, pe); r(3, 4, 6, 5, pe); r(23, 4, 6, 5, pe);   // comemorando: os braços lá em cima
          if (v === 5 || v === 1) { r(2, 1, 28, 4, U.camisa); for (let k = 0; k < 4; k++) r(4 + k * 7, 1, 3, 4, U.listra); } }   // (dois deles com a faixa do time)
        else { r(5, 20, 3, 4, U.camisa); r(24, 20, 3, 4, U.camisa); r(6, 9, 3, 11, pe); r(23, 9, 3, 11, pe); r(8, 6, 4, 4, pe); r(20, 6, 4, 4, pe); }   // mãos na cabeça
        r(10, 8, 12, 12, pe); r(13, 12, 2, 2, '#111'); r(18, 12, 2, 2, '#111');   // a cabeça e os olhos
        if (fr === 1) r(14, 16, 4, 3, '#3a0a0a'); else if (fr === 2) { r(14, 18, 4, 1, '#3a1a10'); r(13, 17, 1, 1, '#3a1a10'); r(18, 17, 1, 1, '#3a1a10'); } else r(14, 17, 4, 1, '#5a2a1a');
        if (v === 0) { r(10, 6, 12, 3, hc); r(10, 9, 2, 3, hc); r(20, 9, 2, 3, hc); }
        else if (v === 1) { r(9, 5, 14, 4, U.camisa); r(8, 9, 16, 2, U.listra); }   // o boné do time
        else if (v === 2) { r(9, 5, 14, 4, hc); r(8, 8, 3, 13, hc); r(21, 8, 3, 13, hc); }
        else if (v === 4) { r(8, 2, 16, 7, hc); r(7, 5, 2, 7, hc); r(23, 5, 2, 7, hc); }
        else if (v === 5) { r(10, 6, 12, 3, hc); r(10, 9, 12, 2, U.camisa); }   // a faixa na testa
      }
      const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
    }
    function torcida2D(set, gx0, gx1, fz0, nD, prof, rs) {
      const fas = [], meio = (gx0 + gx1) / 2;
      for (let i = 0; i < nD; i++) for (let x = gx0 + 1.0; x < gx1 - 0.9; x += 0.66) {
        if (rs() < 0.3) continue; const tm = (x < meio ? 0 : 1) ^ (rs() < 0.16 ? 1 : 0);
        fas.push({ x: x + (rs() - 0.5) * 0.12, y0: 0.42 * (i + 1) - 0.03, z: fz0 - 0.86 - i * prof, v: Math.floor(rs() * TOR.NV), tm, fr: 0, alvo: 0, t: 0, atraso: 0, ph: rs() * 6, pulo: 0, dur: 1 });
      }
      const n = fas.length, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), nor = new Float32Array(n * 12), idx = new Uint32Array(n * 6);
      const geo = new THREE.BufferGeometry(); const T = { geo, pos, uv, fas, vivos: [], tIdle: 0 }; P.tor = T;
      fas.forEach((f, k) => { f.k = k; for (let q = 0; q < 4; q++) nor[k * 12 + q * 3 + 2] = 1; idx.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6); quadroFa(f, 0); alturaFa(f, 0); });
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: atlasTorcida(), alphaTest: 0.5 })); set.add(m); T.m = m;
    }
    function quadroFa(f, fr) {                                            // troca o desenho (uv) de um torcedor
      const T = P.tor, k = f.k * 8, W = TOR.W * TOR.NV, Hh = TOR.H * 6, u0 = (f.v * TOR.W + 0.5) / W, u1 = ((f.v + 1) * TOR.W - 0.5) / W, row = f.tm * 3 + fr, v1 = 1 - (row * TOR.H + 0.5) / Hh, v0 = 1 - ((row + 1) * TOR.H - 0.5) / Hh;
      T.uv[k] = u0; T.uv[k + 1] = v0; T.uv[k + 2] = u1; T.uv[k + 3] = v0; T.uv[k + 4] = u1; T.uv[k + 5] = v1; T.uv[k + 6] = u0; T.uv[k + 7] = v1; f.fr = fr; T.sujoUv = true;
    }
    function alturaFa(f, dy) {                                            // o pulo (só o y dos 4 cantos)
      const T = P.tor, k = f.k * 12, x0 = f.x - TOR.w / 2, x1 = f.x + TOR.w / 2, y0 = f.y0 + dy, y1 = y0 + TOR.h;
      T.pos[k] = x0; T.pos[k + 1] = y0; T.pos[k + 2] = f.z; T.pos[k + 3] = x1; T.pos[k + 4] = y0; T.pos[k + 5] = f.z; T.pos[k + 6] = x1; T.pos[k + 7] = y1; T.pos[k + 8] = f.z; T.pos[k + 9] = x0; T.pos[k + 10] = y1; T.pos[k + 11] = f.z; T.sujoPos = true;
    }
    // a torcida de UM time comemora (forte: mais tempo e o outro lado lamenta mais); time < 0: os dois lados (o fim do jogo, o toco)
    function torcidaTime(time, forte) {
      const T = P.tor; if (!T) return; if (forte) som('palmas', 0.5, 1.6); else som('palmas', 0.25, 1.2);
      for (const f of T.fas) {
        if (time < 0 || f.tm === time) { f.alvo = 1; f.dur = (forte ? 2.6 : 1.5) + Math.random() * 0.4; }
        else if (Math.random() < (forte ? 0.55 : 0.2)) { f.alvo = 2; f.dur = 1.4 + Math.random() * 0.5; } else continue;
        f.t = f.dur; f.atraso = Math.random() * 0.28; if (T.vivos.indexOf(f) < 0) T.vivos.push(f);
      }
    }
    function tickTorcida(dt) {
      const T = P.tor; if (!T) return;
      if ((T.tIdle -= dt) <= 0) { T.tIdle = 0.35 + Math.random() * 0.4; const f = T.fas[Math.floor(Math.random() * T.fas.length)]; if (f && !f.t) { f.alvo = 0; f.t = f.dur = 0.45; f.atraso = 0; f.pulo = 1; T.vivos.push(f); } }   // um ou outro se mexe à toa
      for (let i = T.vivos.length - 1; i >= 0; i--) {
        const f = T.vivos[i]; if (f.atraso > 0) { f.atraso -= dt; continue; }
        if (f.fr !== f.alvo) quadroFa(f, f.alvo);
        f.t -= dt; const e = f.dur - f.t;
        const dy = f.alvo === 1 ? Math.abs(Math.sin(f.ph + e * 9.5)) * 0.17 * Math.min(1, f.t / 0.5) : f.pulo ? Math.sin(Math.min(1, e / f.dur) * Math.PI) * 0.05 : 0;
        alturaFa(f, f.t > 0 ? dy : 0);
        if (f.t <= 0) { f.t = 0; f.pulo = 0; if (f.fr !== 0) quadroFa(f, 0); f.alvo = 0; T.vivos.splice(i, 1); }
      }
      if (T.sujoUv) { T.geo.attributes.uv.needsUpdate = true; T.sujoUv = false; } if (T.sujoPos) { T.geo.attributes.position.needsUpdate = true; T.sujoPos = false; }
    }
    function montar(modo, noite) {
      desmontar();
      const Q = QUADRAS[modo], A = C.M.apiInt, g = new A.Geo(), set = new THREE.Group(), mg = 3, tres = modo === 3;
      set.position.set(X0, 0, 0); C.M.mapa.grupoPai.add(set); C.M.mapa.raiz.visible = false; P.set = set; P.A = A; P.Q = Q;
      try { C.fundoCena('#10141c'); } catch (e) { /* ok */ }
      const fx0 = Q.x0 - mg, fx1 = Q.x1 + mg, fz0 = Q.z0 - mg, fz1 = Q.z1 + mg, rs = (() => { let a = 91; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
      // o piso (1 textura)
      const tp = texPiso(Q, mg, 24), piso = new THREE.Mesh(new THREE.PlaneGeometry(tp.w, tp.h), new THREE.MeshLambertMaterial({ map: tp.t }));
      piso.rotation.x = -Math.PI / 2; piso.position.set(tp.cx, 0, tp.cz); set.add(piso); P.piso = piso;
      const gx0 = P.gx0 = tres ? Q.x0 - 7.5 : fx0, gx1 = P.gx1 = tres ? Q.x1 + 3.5 : fx1;   // (o ginásio do 3x3 é mais largo que a meia quadra: a câmera de lado vê as pontas)
      g.box(gx1 - gx0 + 0.6, 0.03, fz1 - fz0 + 12, tres ? '#1a2338' : '#7a4e2a', (gx0 + gx1) / 2, -0.04, (fz0 + fz1) / 2 - 3);   // o chão fora do piso pintado
      // as paredes: o fundo (atrás da arquibancada) e as duas pontas; do lado da câmera, só as placas de propaganda
      const zA = fz0 - 6.2, hP = 10.5, corP = '#d8d2c4', corB = '#3a4a6a';
      g.box(gx1 - gx0 + 0.4, hP, 0.3, corP, (gx0 + gx1) / 2, 0, zA - 0.15); g.box(gx1 - gx0 + 0.4, 1.2, 0.32, corB, (gx0 + gx1) / 2, 0, zA - 0.14);
      for (const sx of [gx0 - 0.15, gx1 + 0.15]) { g.box(0.3, hP, fz1 - zA + 0.6, corP, sx, 0, (zA + fz1) / 2); g.box(0.32, 1.2, fz1 - zA + 0.6, corB, sx, 0, (zA + fz1) / 2); }
      for (let x = gx0 + 2; x < gx1 - 1; x += 3.2) g.box(2.2, 1.4, 0.06, noite ? '#26324a' : '#9fd0ec', x, hP - 2.4, zA + 0.02);   // as janelas do alto
      // o teto: as treliças e as luminárias
      for (let x = gx0 + 2; x < gx1; x += 4) { g.box(0.18, 0.18, fz1 - zA, '#5a6270', x, hP - 0.2, (zA + fz1) / 2); for (let z = zA + 2; z < fz1; z += 5) g.box(0.9, 0.12, 0.5, '#fff8e0', x, hP - 0.55, z); }
      // a arquibancada (degraus com os assentos coloridos) e a torcida em 3 grupos (pulam nas jogadas grandes)
      const nD = 5, prof = 1.0;
      for (let i = 0; i < nD; i++) { const z = fz0 - 0.6 - i * prof; g.box(gx1 - gx0 - 1.0, 0.42 * (i + 1), prof, '#7a8290', (gx0 + gx1) / 2, 0, z, i % 2 ? '#2a64b8' : '#f2c230'); }
      P.torcida = []; torcida2D(set, gx0, gx1, fz0, nD, prof, rs);   // (8.0.22) a torcida em 2D, com a camisa dos dois times
      // os bancos dos times, as garrafas, as toalhas e a mesa do placar (entre a quadra e a arquibancada)
      for (const sx of tres ? [-1] : [-1, 1]) {
        const bx = tres ? Q.x0 + 2.5 : sx * 7, bz = Q.z0 - 1.5;
        g.box(4.2, 0.45, 0.5, '#3a3a40', bx, 0, bz); g.box(4.2, 0.6, 0.08, '#3a3a40', bx, 0.45, bz - 0.25);
        for (let i = 0; i < 4; i++) { g.box(0.09, 0.24, 0.09, i % 2 ? '#2a64b8' : '#f4f4f0', bx - 1.6 + i * 1.05, 0.45, bz + 0.1); g.box(0.4, 0.04, 0.3, i % 2 ? '#f4f4f0' : '#f2c230', bx - 1.3 + i * 1.05, 0.45, bz - 0.05); }
        g.box(0.6, 0.35, 0.4, '#1c1c1f', bx + 2.5, 0, bz + 0.3); g.box(0.5, 0.36, 0.42, '#c8352b', bx + 3.15, 0, bz + 0.25);
      }
      if (!tres) { g.box(3.0, 0.8, 0.7, '#1c2a3a', 0, 0, Q.z0 - 1.4); g.box(3.1, 0.06, 0.8, '#f2c230', 0, 0.8, Q.z0 - 1.4); g.box(0.4, 0.3, 0.3, '#2a2a2e', -0.8, 0.86, Q.z0 - 1.45); g.box(0.4, 0.3, 0.3, '#2a2a2e', 0.8, 0.86, Q.z0 - 1.45); }
      // as placas de propaganda do lado da câmera (baixinhas) e o protetor da parede atrás das cestas
      for (let x = gx0 + 1; x < gx1 - 1; x += 3.4) g.box(3.2, 0.8, 0.12, ['#1f3a6a', '#c8352b', '#1f8a4d', '#f2c230'][Math.floor(rs() * 4)], x + 1.6, 0, fz1 - 0.6);
      // as cestas: o pé acolchoado fora da quadra, o braço, a tabela (moldura e o quadradinho), o suporte do aro
      P.aros = []; P.redes = []; P.vidros = [];
      for (const Ar of Q.aros) {
        const s = Ar.s, hx = Ar.x, xb = hx + s * 1.575, xT = hx + s * D_TABUA, xp = xb + s * 1.3;
        g.box(1.1, 1.3, 1.2, '#1f3a6a', xp, 0, 0); g.box(1.12, 0.12, 1.22, '#f2c230', xp, 1.3, 0);
        g.box(0.22, 2.6, 0.22, '#3a3a40', xp, 1.3, 0); g.box(Math.abs(xp - xT) + 0.1, 0.2, 0.2, '#3a3a40', (xp + xT) / 2, 3.65, 0);
        const yb = 2.9, hb = 1.05, wb = 1.8, fr = 0.05;
        g.box(0.04, fr, wb, '#f4f4f0', xT, yb, 0); g.box(0.04, fr, wb, '#f4f4f0', xT, yb + hb - fr, 0);
        g.box(0.04, hb, fr, '#f4f4f0', xT, yb, -wb / 2 + fr / 2); g.box(0.04, hb, fr, '#f4f4f0', xT, yb, wb / 2 - fr / 2);
        const xq = xT - s * 0.025; g.box(0.02, 0.05, 0.59, '#f4f4f0', xq, 3.06, 0); g.box(0.02, 0.05, 0.59, '#f4f4f0', xq, 3.06 + 0.4, 0); g.box(0.02, 0.45, 0.05, '#f4f4f0', xq, 3.06, -0.27); g.box(0.02, 0.45, 0.05, '#f4f4f0', xq, 3.06, 0.27);
        g.box(Math.abs(xT - (hx + s * R_ARO)) + 0.02, 0.04, 0.12, '#e8742a', (xT + hx + s * R_ARO) / 2, Y_ARO - 0.04, 0);
        const vidro = new THREE.Mesh(new THREE.PlaneGeometry(wb, hb), new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
        vidro.rotation.y = Math.PI / 2; vidro.position.set(xT, yb + hb / 2, 0); set.add(vidro); P.vidros.push(vidro);
        const aro = new THREE.Mesh(new THREE.TorusGeometry(R_ARO + 0.012, 0.018, 6, 22), new THREE.MeshLambertMaterial({ color: 0xe8742a })); aro.rotation.x = Math.PI / 2; aro.position.set(hx, Y_ARO, 0); set.add(aro);
        const rede = new THREE.Mesh(new THREE.CylinderGeometry(R_ARO, 0.19, 0.42, 12, 3, true), new THREE.MeshBasicMaterial({ color: 0xf4f4f0, wireframe: true, transparent: true, opacity: 0.85 }));
        rede.position.set(hx, Y_ARO - 0.21, 0); set.add(rede); P.redes.push({ m: rede, t: 9 });
        P.aros.push({ x: hx, s, xT, m: aro });
        // a faixa do protetor atrás da cesta
        const fx = s > 0 ? fx1 - 0.02 : fx0 + 0.02, pr = faixa(T(TX.faixa3), 5.2, 0.5, '#c8352b', '#f4f4f0'); pr.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; pr.position.set(fx, 2.2, 0); set.add(pr);
      }
      // as faixas do fundo e o placar
      { const f1 = faixa(T(TX.faixa1), 9, 0.9, '#6a3fa0', '#f2c230'); f1.position.set((fx0 + fx1) / 2, hP - 4.2, zA + 0.05); set.add(f1);
        const f2 = faixa(T(TX.faixa2), 5, 0.7, '#1f3a6a', '#f4f4f0'); f2.position.set(fx0 + 4.2, 4.2, zA + 0.05); set.add(f2);
        const f4 = faixa(T(TX.placarTit), 5, 0.7, '#1c1c1f', '#f2c230'); f4.position.set(fx1 - 4.2, 4.2, zA + 0.05); set.add(f4); }
      if (tres) criarPlacar(set, Q.x0 - 1.5, 5.2, zA + 0.08, 3.4, 1.28); else { g.box(3.6, 1.6, 1.6, '#1c1c1f', 0, 7.4, Q.z0 + 3.4); g.box(0.06, 2.4, 0.06, '#3a3a40', 0, 9.0, Q.z0 + 3.4); criarPlacar(set, 0, 8.2, Q.z0 + 4.22, 3.4, 1.28); }
      set.add(g.malha(A.MAT));
      // a bola (laranja com os gomos), a sombra dela e os anéis no chão (o jogador e o alvo do passe)
      { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const gb = cv.getContext('2d'); gb.fillStyle = '#d8661f'; gb.fillRect(0, 0, 64, 32); gb.fillStyle = '#1c1c1f'; gb.fillRect(0, 15, 64, 2); gb.fillRect(15, 0, 2, 32); gb.fillRect(47, 0, 2, 32); gb.fillRect(31, 0, 2, 32);
        for (let i = 0; i < 64; i++) { gb.fillStyle = 'rgba(0,0,0,0.12)'; gb.fillRect(i, (i * 7) % 32, 1, 1); }
        const tb = new THREE.CanvasTexture(cv); tb.magFilter = THREE.NearestFilter; P.bola = new THREE.Mesh(new THREE.SphereGeometry(R_B, 16, 12), new THREE.MeshLambertMaterial({ map: tb, emissive: 0x3a1600 })); set.add(P.bola); }
      P.sombra = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false })); P.sombra.rotation.x = -Math.PI / 2; P.sombra.position.y = 0.012; set.add(P.sombra);
      const anel = (cor, op) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 22), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.015; m.visible = false; set.add(m); return m; };
      P.aneis = { eu: anel(0xf2c230, 0.9), alvo: anel(0xf4f4f0, 0.65), marca: anel(0xe84f3a, 0.5) };
      // (8.0.22) as faíscas (um Points só, com cor por ponto; os mortos ficam escondidos embaixo do piso) e a seta do passe
      { const N = 160, g2 = new THREE.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 3); for (let k = 0; k < N; k++) pos[k * 3 + 1] = -60;
        g2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g2.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const pm = new THREE.Points(g2, new THREE.PointsMaterial({ size: 0.11, vertexColors: true, sizeAttenuation: true })); pm.frustumCulled = false; set.add(pm);
        P.pt = { m: pm, pos, col, v: new Float32Array(N * 3), vida: new Float32Array(N), n: N, k: 0, vivos: 0 }; }
      { const sm = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.5, 4), new THREE.MeshBasicMaterial({ color: 0xf2c230 })); sm.rotation.x = Math.PI; sm.visible = false; set.add(sm); P.seta = sm; }
      // uma luz de ginásio (a do mapa é a de fora): luz de cima, branca
      P.luz = new THREE.HemisphereLight(0xfff8ea, 0x5a4a3a, 0.55); P.luz.position.set(0, 10, 0); set.add(P.luz);
    }
    function desmontar() {
      fecharHud(); tirarJogadores();
      const set = P.set; if (!set) return; P.set = null;
      const MAT = P.A && P.A.MAT;
      set.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const q of ms) { if (!q || q === MAT || !q.dispose) continue; if (q.map) q.map.dispose(); q.dispose(); } });
      if (set.parent) set.parent.remove(set);
      try { if (C.M.mapa) C.M.mapa.raiz.visible = true; } catch (e) { /* ok */ }
      try { C.fundoCena(null); } catch (e) { /* ok */ }
      try { api.camCena(null); } catch (e) { /* ok */ }
      P.bola = P.sombra = P.placar = P.luz = P.piso = null; P.tor = null; P.pt = null; P.seta = null; P.aros = []; P.redes = []; P.vidros = []; P.torcida = []; P.aneis = {};
    }

    // ================================================================ OS BONECOS
    const UNIS = [{ camisa: '#f2c230', listra: '#1c1c1f', gola: '#1c1c1f', calcao: '#f2c230', meia: '#f4f4f0', sola: '#1c1c1f' }, { camisa: '#2a64b8', listra: '#f4f4f0', gola: '#f4f4f0', calcao: '#2a64b8', meia: '#f4f4f0', sola: '#f4f4f0' }];
    function criarBoneco(j, time, num) {
      const U = UNIS[time], ap = j.ap || {}, esc = j.esc || 1.08;
      const opt = Object.assign({ camisa: U.camisa, listra: U.listra, gola: U.gola, calcao: U.calcao, meia: U.meia, sola: U.sola, numero: String(num), nome: ' ', fundoNome: 'rgba(0,0,0,0)', nomeCamisa: ' ',
        corTexto: typeof corTextoSobre === 'function' ? corTextoSobre(U.camisa) : '#111111', manga: 0, meiao: 1, labio: 3 }, ap, { escala: esc });
      delete opt.modelo; delete opt.chuteira; delete opt.luva;
      const m = makeAthlete(opt); if (m.etiqueta) m.etiqueta.visible = false;
      try { S().meus.add(m); } catch (e) { /* ok */ }                   // (a cidade só mostra os bonecos que estão em S.meus)
      P.set.add(m.raiz); usarCotovelo(m.bracoE, 0, 0.001); usarCotovelo(m.bracoD, 0, 0.001);   // (os cotovelos sempre ligados: a mão sai do antebraço)
      return m;
    }
    function tirarJogadores() {
      if (!G || !G.jog) return;
      for (const p of G.jog) {
        const m = p.m; if (!m) continue; p.m = null;
        try { if (typeof ATLETAS !== 'undefined') ATLETAS.delete(m); S().meus.delete(m); } catch (e) { /* ok */ }
        if (m.raiz.parent) m.raiz.parent.remove(m.raiz);
        m.raiz.traverse((o) => { if (o.geometry && (typeof SHADOW_GEO === 'undefined' || o.geometry !== SHADOW_GEO)) o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const q of ms) { if (!q || (typeof SHADOW_MAT !== 'undefined' && q === SHADOW_MAT)) continue; if (q.map) q.map.dispose(); if (q.dispose) q.dispose(); } });
      }
    }
    // onde fica a mão (no espaço do ginásio): o ponto 0,3 m abaixo do cotovelo
    function mao(m, dir, out) { const b = dir ? m.bracoD : m.bracoE; b.cotovelo.updateWorldMatrix(true, false); out.set(0, -0.3, 0); b.cotovelo.localToWorld(out); P.set.worldToLocal(out); return out; }

    // ================================================================ A PARTIDA
    // G.jog[i] = { i, time, nome, eu, amigo, est (0 animado, 1 tranquilo, 2 zoeiro), fom (fominha), b (habilidades), m (boneco), papel,
    //   x, z, vx, vz, yaw, y/vy (pulo), f (fôlego), acao, alvo, marca, ps (estatísticas), tFala, lento, caido, pensa, tBola, mDir }
    const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const aroDe = (time) => (G.Q.meia ? G.Q.aros[0] : G.Q.aros[(time + G.lado) % 2]);   // a cesta que o time ATACA
    const deAro = (p, H) => Math.hypot(p.x - H.x, p.z);
    const eTres = (x, z, H) => Math.hypot(x - H.x, z) > R_3 || Math.abs(z) > ESQ;
    const ptsDe = (x, z, H) => (G.Q.modo === 3 ? (eTres(x, z, H) ? 2 : 1) : (eTres(x, z, H) ? 3 : 2));   // 3x3 da FIBA: 1 por dentro, 2 de fora do arco
    const doTime = (t) => G.jog.filter((q) => q.time === t);
    const falaDe = (p, k) => { const A = p.amigo && FALA_AMIGO[p.amigo]; if (A && A[k]) return A[k]; const L = FALA[k]; if (!L) return null; if (!Array.isArray(L[0])) return pk(L); return pk(L[p.est] || L[0]); };
    // o ponto de cada posição no ataque (d = distância da cesta, a = ângulo; negativo = lado de cima da tela)
    const POS3 = [[7.4, 0], [7.0, 1.0], [7.0, -1.0]], POS5 = [[7.8, 0], [7.1, 1.12], [7.1, -1.12], [2.8, 1.25], [5.0, -0.75]];   // (8.0.23) mais abertas: menos gente no garrafão
    const SPOT = { x: 0, z: 0 }, PE = { x: 0, z: 0 };                  // (8.0.23, revisor de desempenho) objetos reaproveitados (o ponto do passe)
    function sortJit(p, a) { const j = p.jit || (p.jit = { x: 0, z: 0 }); j.x = (Math.random() - 0.5) * a; j.z = (Math.random() - 0.5) * a; }   // o desvio da posição, sem objeto novo
    function spot(time, papel, jit) {
      const H = aroDe(time), L = G.Q.modo === 3 ? POS3 : POS5, [d, a] = L[papel % L.length], Q = G.Q;
      const x = H.x - H.s * d * Math.cos(a) + (jit ? jit.x : 0), z = d * Math.sin(a) + (jit ? jit.z : 0);
      SPOT.x = clamp(x, Q.x0 + 0.5, Q.x1 - 0.5); SPOT.z = clamp(z, Q.z0 + 0.6, Q.z1 - 0.6); return SPOT;   // (8.0.21) o mesmo objeto (quem chama copia na hora)
    }
    function criarEstado(cfg) {
      const Q = QUADRAS[cfg.modo];
      G = { Q, cfg, modo: cfg.modo, jog: [], pts: [0, 0], faltas: [0, 0], nomes: cfg.nomes || ['Casa', 'Fora'], cores: ['#f2c230', '#4f9ae8'], lado: 1,
        periodo: 1, nPer: cfg.modo === 3 ? 1 : 2, tempo: cfg.tempo, alvo: cfg.alvo || 0, cron: 0, atk: 0, limpar: [false, false], vivo: false,
        estado: 'inicio', parada: null, t: 0, fim: null, ev: [], tBalao: 0, ultFala: null, liderou: -1, flechaPosse: 1, abandonou: false, tSem: 0, ultimoMin: false, pontoFinal: [false, false],
        bola: { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, estado: 'morta', dono: null, alvo: null, de: null, arr: null, fase: 0, ult: null, assist: null, bloq: -1, rolou: {} } };
      const pos5 = (L) => { const idx = L.map((j, i) => i); const ord = (f) => idx.slice().sort((a, b) => f(L[b]) - f(L[a])); const out = new Array(L.length).fill(-1), livre = new Set(idx);
        const por = (papel, f) => { for (const i of ord(f)) if (livre.has(i)) { out[i] = papel; livre.delete(i); return; } };
        if (cfg.modo === 5) { por(0, (j) => j.b.pas + j.b.dri); por(3, (j) => j.b.sal + j.b.mao); por(4, (j) => j.b.sal + j.b.def); por(1, (j) => j.b.arr); por(2, (j) => j.b.arr); }
        else { por(0, (j) => j.b.pas + j.b.dri); por(1, (j) => j.b.arr); por(2, (j) => j.b.arr); }
        return out; };
      [cfg.casa, cfg.fora].forEach((L, time) => {
        const bs = L.map((j) => ({ b: j.b })), pap = pos5(bs);
        L.forEach((j, k) => {
          const p = { i: G.jog.length, time, nome: j.nome, eu: !!j.eu && !cfg.auto, euReal: !!j.eu, amigo: j.amigo || null, est: j.est | 0, fom: !!j.fom, b: j.b, papel: pap[k], num: j.num || (k + 4) * (time + 1) % 40 + 4,
            x: 0, z: 0, vx: 0, vz: 0, yaw: 0, y: 0, vy: 0, f: 1, acao: null, alvo: { x: 0, z: 0 }, marca: null, tFala: 0, lento: 0, caido: 0, pensa: Math.random() * 0.3, tBola: 0, mDir: true, fase: Math.random() * 6, corte: 0, tCans: 0, ajuda: null,
            ps: { pts: 0, reb: 0, ast: 0, rou: 0, toc: 0, a3: 0, arr: 0, cest: 0 } };
          p.m = criarBoneco(j, time, p.num); G.jog.push(p);
        });
      });
      G.eu = G.jog.find((p) => p.euReal) || null;
      G.esc = 1; G.cine = null; G.mira = null; G.tCineFim = -9; G.dtR = 0.016;   // (8.0.22) a câmera lenta, a cena e a mira do passe
      for (const p of G.jog) { const s = spot(p.time, p.papel); p.x = s.x; p.z = s.z; }
    }
    // a marcação: cada um marca quem tem o mesmo papel no outro time (o jogador marca o dele, mas é ele que se mexe)
    function marcar() { for (const p of G.jog) { const o = G.jog.find((q) => q.time !== p.time && q.papel === p.papel); p.marca = o || null; p.ajuda = null; } }

    // ---------------------------------------------------------------- as falas (um balão por vez, com folga entre eles)
    function falar(p, k, forca, ...a) {
      if (!p || !P.set) return; const now = G.t; if (!forca && (now - G.tBalao < 2.4 || now - p.tFala < 6)) return;
      const L = falaDe(p, k); if (!L) return; G.tBalao = now; p.tFala = now;
      if (P.hud) balao(p, fmt(T(L), ...a)); else try { api.balao(p, p.nome, fmt(T(L), ...a), { seg: 2.4 }); } catch (e) { /* sem balão */ }   // (8.0.22) o balão da quadra: pequeno, com a ponta no jogador
    }
    function faixaEv(k, cor, big) { if (big && G.ev.length && !G.ev[0].big && G.ev[0].t > 0.2) G.ev.shift(); G.ev.push({ k, cor: cor || '#f2c230', t: 0, big: !!big }); }   // (8.0.22) big: a faixa grande, que pula na tela (a jogada de efeito passa na frente de uma faixa pequena que já apareceu)
    function torcidaPula(n) { torcidaTime(-1, n); }

    // ---------------------------------------------------------------- (8.0.22) OS EFEITOS: o tremor da câmera, o clarão, as faíscas e a faixa pequena
    //   O basquete é mais exagerado que o futebol: enterrada, bola de 3, tornozelo e toco tremem a câmera, piscam a tela e soltam faíscas.
    function tremer(a) { P.shake = Math.max(P.shake || 0, a); }
    function flash(cor, op) { const H = P.hud; if (!H) return; const f = H.flash; f.style.background = cor; f.style.animation = 'none'; void f.offsetWidth; f.style.setProperty('--op', String(op)); f.style.animation = 'bqFlash .45s ease-out forwards'; }
    const CORF = { ouro: [[1, 0.82, 0.2], [1, 0.55, 0.1], [1, 1, 0.9]], fogo: [[1, 0.35, 0.15], [1, 0.75, 0.2], [1, 1, 1]], azul: [[0.35, 0.65, 1], [1, 1, 1], [0.95, 0.85, 0.3]], verde: [[0.3, 0.85, 0.5], [1, 1, 1], [0.95, 0.85, 0.3]] };
    function faiscas(x, y, z, n, cores, v) {
      const T = P.pt; if (!T) return; const L = CORF[cores] || CORF.ouro;
      for (let i = 0; i < n; i++) { const k = T.k; T.k = (T.k + 1) % T.n; const a = Math.random() * 6.283, e = Math.random() * 2 - 0.3, s = v * (0.4 + Math.random() * 0.8), c = L[i % L.length];
        T.pos[k * 3] = x; T.pos[k * 3 + 1] = y; T.pos[k * 3 + 2] = z; T.v[k * 3] = Math.cos(a) * s; T.v[k * 3 + 1] = Math.max(0.3, e) * s * 1.1; T.v[k * 3 + 2] = Math.sin(a) * s; T.vida[k] = 0.7 + Math.random() * 0.6;
        T.col[k * 3] = c[0]; T.col[k * 3 + 1] = c[1]; T.col[k * 3 + 2] = c[2]; }
      T.vivos = T.n; T.m.geometry.attributes.color.needsUpdate = true;
    }
    function fxTick(dt, dtR) {
      if (P.shake) { P.shake *= Math.exp(-dtR * 7); if (P.shake < 0.003) P.shake = 0; }
      const T = P.pt; if (T && T.vivos) { let vivo = 0;
        for (let k = 0; k < T.n; k++) { if (T.vida[k] <= 0) continue; T.vida[k] -= dt; const j = k * 3; if (T.vida[k] <= 0) { T.pos[j + 1] = -60; continue; } vivo++;
          T.v[j + 1] -= 7 * dt; T.pos[j] += T.v[j] * dt; T.pos[j + 1] += T.v[j + 1] * dt; T.pos[j + 2] += T.v[j + 2] * dt; if (T.pos[j + 1] < 0.03) { T.pos[j + 1] = 0.03; T.v[j + 1] *= -0.4; T.v[j] *= 0.6; T.v[j + 2] *= 0.6; } }
        T.vivos = vivo; T.m.geometry.attributes.position.needsUpdate = true; }
      for (const Ar of P.aros) if (Ar.wob > 0) { Ar.wob = Math.max(0, Ar.wob - dt * 1.6); Ar.m.rotation.x = Math.PI / 2 + Math.sin(G.t * 46) * 0.16 * Ar.wob; Ar.m.position.y = Y_ARO - 0.035 * Ar.wob; }
    }
    function faixa2(k, cor, cru) { const H = P.hud; if (!H) return; H.fx2.textContent = cru ? k : T(k); H.fx2.style.color = cor || '#f4f4ec'; H.fx2.style.animation = 'none'; void H.fx2.offsetWidth; H.fx2.style.animation = 'bqPop2 1.1s ease-out forwards'; }

    // ---------------------------------------------------------------- (8.0.22, pedido do Herick) AS CENAS: câmera lenta + câmera própria, curtas
    //   voo (a bola de 3 caindo, e a cesta da virada), enterrada (2 ângulos), tornozelo (o drible que derrubou), bloq (o toco), var (a
    //   jogada diferente: fadeaway, gancho, de costas). G.cine = { tipo, t (tempo de jogo), tr (tempo real), dur, durR, esc, pri, ... }.
    //   O tempo do jogo anda devagar (G.esc) e o camCena usa cineCam; ninguém precisa fazer nada: a cena acaba sozinha.
    function cine(tipo, o) {
      if (!G || !P.set || G.estado === 'fim') return false;
      const pri = { enterrada: 3, bloq: 3, tornozelo: 2, voo: 2, var: 1 }[tipo] || 1;
      if (G.cine && G.cine.pri > pri) return false;
      if (!G.cine && pri < 2 && G.t - G.tCineFim < 2.5) return false;   // (a jogada diferente não emenda uma cena na outra)
      G.cine = Object.assign({ tipo, t: 0, tr: 0, pri, esc: 0.32, dur: 0.8, durR: 3.2, cx: null }, o || {}); if (P.hud) P.hud.h.classList.add('cine');
      return true;
    }
    function fimCine() { G.cine = null; G.tCineFim = G.t; if (P.hud) P.hud.h.classList.remove('cine'); for (const q of G.jog) if (q.m) q.m.raiz.visible = true; }
    function cineTick(dt, dtR) {
      const c = G.cine; c.t += dt; c.tr += dtR; const B = G.bola;
      if (c.tipo === 'voo' && !c.acaba) { const A = B.arr; if (!A || A.contou || B.estado !== 'ar' || B.y < 2.1 || (A.tocou && B.vy < -0.5)) { c.acaba = true; c.dur = c.t + (A && A.contou ? 0.4 : 0.28); } }
      if (c.t >= c.dur || c.tr >= c.durR || G.estado === 'fim') fimCine();
    }
    const CC = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 };
    function cineCam(c) {
      const B = G.bola, sz = 1;                                          // (as câmeras ficam do lado da câmera de TV, +z: nunca atrás da arquibancada)
      let px, py, pz, tx, ty, tz;
      if (c.tipo === 'voo') {                                             // na linha do arremesso, a uns 4 m da cesta, um pouco de lado, chegando perto: a bola cai na cesta na frente da câmera
        const H = c.H; if (c.x0 == null) { const A = B.arr, p = A && A.p; c.x0 = p ? p.x : B.x; c.z0 = p ? p.z : B.z; }
        const dx = c.x0 - H.x, dz = c.z0, l = Math.hypot(dx, dz) || 1, k = clamp(c.t / 1.2, 0, 1), dc = Math.min(l + 0.5, 4.4) - k * 0.9;
        px = H.x + dx / l * dc; pz = dz / l * dc + 1.4 * sz; py = 4.1 - k * 0.2; tx = lerp(B.x, H.x, 0.5); ty = lerp(B.y, Y_ARO, 0.55); tz = lerp(B.z, 0, 0.5); }
      else if (c.tipo === 'enterrada') { const p = c.p, H = c.H, f = c.t / c.dur;
        if (c.ux == null) { const dx = H.x - p.x, dz = -p.z, l = Math.hypot(dx, dz) || 1; c.ux = dx / l; c.uz = dz / l; const nz = c.ux, sg = nz >= 0 ? 1 : -1; c.nx = -c.uz * sg; c.nz = nz * sg; }   // (revisor 3D) a direção é a do começo: embaixo do aro ela virava e a câmera dava a volta
        if (f < 0.52) { px = p.x + c.nx * 2.9 - c.ux * 0.9; pz = Math.max(2.2, p.z + c.nz * 2.9 - c.uz * 0.9); px = H.s > 0 ? Math.min(px, H.x - 0.3) : Math.max(px, H.x + 0.3); py = 1.05; tx = p.x + c.ux * 0.4; ty = 1.55 + p.y * 0.8; tz = p.z + c.uz * 0.4; }
        else { px = H.x + H.s * 1.15; py = 1.15; pz = 3.3; tx = H.x - H.s * 0.3; ty = Y_ARO - 0.3; tz = 0; } }   // o 2º ângulo: de baixo, da linha de fundo, olhando o aro
      else if (c.tipo === 'tornozelo' || c.tipo === 'bloq') { const p = c.p, q = c.q || c.p, mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, k = clamp(c.t / c.dur, 0, 1), d = (c.tipo === 'bloq' ? 3.4 : 3.3) - k * 0.7;
        px = mx + (c.lado || 1) * 1.3; pz = mz + d; py = c.tipo === 'bloq' ? 1.7 : 1.15; tx = mx; ty = c.tipo === 'bloq' ? 2.2 : 0.85; tz = mz; }
      else { const p = c.p, k = clamp(c.t / c.dur, 0, 1); px = p.x + (c.lado || 1) * (1.6 - k * 0.3); pz = p.z + 3.0 - k * 0.4; py = 1.6; tx = p.x; ty = 1.4 + p.y * 0.6; tz = p.z; }
      if (c.cx == null) { c.cx = tx; c.cy = ty; c.cz = tz; } else { const a = 1 - Math.exp(-(G.dtR || 0.016) * 12); c.cx += (tx - c.cx) * a; c.cy += (ty - c.cy) * a; c.cz += (tz - c.cz) * a; }
      px = clamp(px, (P.gx0 || -20) + 0.6, (P.gx1 || 20) - 0.6);
      // (revisor 3D) quem está colado na câmera ou no caminho até o alvo some durante a cena (menos quem é a cena); o fimCine mostra de novo
      const lx = c.cx - px, lz = c.cz - pz, L2 = lx * lx + lz * lz || 1;
      for (const q of G.jog) { if (!q.m || q === c.p || q === c.q) continue; const u = clamp(((q.x - px) * lx + (q.z - pz) * lz) / L2, 0, 1), d = Math.hypot(px + lx * u - q.x, pz + lz * u - q.z), tapa = Math.hypot(q.x - px, q.z - pz) < 1.4 || (u > 0.02 && u < 0.7 && d < 0.45); if (q.m.raiz.visible === tapa) q.m.raiz.visible = !tapa; }
      CC.px = X0 + px; CC.py = py; CC.pz = pz; CC.tx = X0 + c.cx; CC.ty = c.cy; CC.tz = c.cz;
      return CC;
    }

    // ---------------------------------------------------------------- (8.0.22) a tela: onde um ponto do ginásio aparece (a câmera espelhada do camCena)
    function prepTela() {
      const H = P.hud; if (!H) return false;
      try { const cam = api.camera ? api.camera() : camera, c = P.ultCam, ox = typeof api.OX === 'number' ? api.OX : 6000, vc = P.vc || (P.vc = new THREE.PerspectiveCamera()); vc.fov = cam.fov; vc.aspect = cam.aspect; vc.near = cam.near; vc.far = cam.far; vc.updateProjectionMatrix(); if (c) { vc.position.set(ox + c.px, c.py, c.pz); vc.lookAt(ox + c.tx, c.ty, c.tz); } vc.updateMatrixWorld(); } catch (e) { return false; }
      if (!P.rc || G.t - (P.tRc || -9) > 1 || G.t < P.tRc) { P.tRc = G.t; const cv = document.getElementById('game'), a = cv ? cv.getBoundingClientRect() : null, b = H.h.getBoundingClientRect(); P.rc = a && a.width ? { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, H: b.height, W: b.width } : { x: 0, y: 0, w: window.innerWidth || 900, h: window.innerHeight || 500, H: window.innerHeight || 500, W: window.innerWidth || 900 }; }
      return true;
    }
    const V3 = new THREE.Vector3(), TL = { x: 0, y: 0 };
    function tela(x, y, z) { if (!P.vc || !P.rc) return null; V3.set(x, y, z); P.set.localToWorld(V3); V3.project(P.vc); if (V3.z > 1 || V3.z < -1) return null; const R = P.rc; TL.x = R.x + (V3.x + 1) / 2 * R.w; TL.y = R.y + (1 - V3.y) / 2 * R.h; return TL; }

    // ---------------------------------------------------------------- (8.0.22, pedido do Herick) O BALÃO da quadra: pequeno, embaixo (entre o joystick
    //   e os botões) e com a ponta apontando para quem fala, seguindo o jogador; se quem fala está lá embaixo na tela, o balão sobe para
    //   cima da cabeça dele (a ponta vira para baixo).
    function balao(p, txt) {
      const H = P.hud; if (!H) return; H.balN.textContent = p.nome; H.balT.textContent = txt; H.bal.style.display = 'block'; H.cau.style.display = 'none';
      P.bal = { p, t: 2.6, w: H.bal.offsetWidth, h: H.bal.offsetHeight, dv: H.dica.style.display !== 'none' ? H.dica.offsetHeight + 8 : 0 };   // (os tamanhos são lidos uma vez: ler a cada quadro força o layout)
    }
    function tickBalao(dtR) {
      const H = P.hud, b = P.bal; if (!H || !b) return;
      b.t -= dtR; if (b.t <= 0 || !b.p.m || !P.rc) { P.bal = null; H.bal.style.display = 'none'; H.cau.style.display = 'none'; return; }
      const p = b.p, esc = p.m.raiz.scale.y || 1, s0 = tela(p.x, p.y + 2.0 * esc, p.z); if (!s0) { H.cau.style.display = 'none'; return; }
      const sx = s0.x, sy = s0.y, R = P.rc, W = R.W || R.w, Hh = R.H || R.h, w = b.w, h = b.h, lmin = W < 620 ? 8 : 150, lmax = W - (W < 620 ? 8 : 176);
      let x, y, baixo = true;
      const yb = Hh - h - 16 - (G.cine ? 110 : H.dica.style.display !== 'none' ? b.dv : 0); if (sy < yb - 34 && lmax - lmin > w + 8) { x = clamp(sx - w / 2, lmin, lmax - w); y = yb; } else { baixo = false; x = clamp(sx - w / 2, 8, W - w - 8); y = clamp(sy - h - 44, 58, Hh - h - 8); }
      H.bal.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      const ax = clamp(sx, x + 10, x + w - 10), ay = baixo ? y + 2 : y + h - 2, dx = sx - ax, dy = (baixo ? sy + 10 : sy - 6) - ay, d = Math.hypot(dx, dy), L = clamp(d - 18, 0, 78);
      if (L < 8) { H.cau.style.display = 'none'; return; }
      H.cau.style.display = 'block'; H.cau.style.height = Math.round(L) + 'px'; H.cau.style.transform = 'translate(' + Math.round(ax - 6) + 'px,' + Math.round(ay) + 'px) rotate(' + (Math.atan2(dy, dx) - Math.PI / 2).toFixed(3) + 'rad)';
    }

    // ---------------------------------------------------------------- a bola: de quem é, a posse e os relógios
    function cronCheio() { return G.Q.modo === 3 ? 12 : 24; }
    function novaPosse(time, motivo) {
      const muda = G.atk !== time; G.atk = time; G.cron = cronCheio();
      if (muda) { marcar(); for (const p of G.jog) { p.corte = 0; p.tBola = 0; } }
      if (G.Q.modo === 3) G.limpar[time] = motivo !== 'lance';          // (8.0.21) FIBA 3x3: toda troca de posse com a bola viva (rebote, roubo, passe desviado, bola solta) obriga a limpar
    }
    function pegar(p, motivo) {
      const B = G.bola, era = B.estado, eraArr = B.arr; B.estado = 'mao'; B.dono = p; B.alvo = null; B.arr = null; B.bloq = -1; p.tBola = 0; p.acao = p.acao && p.acao.tipo === 'pulo' ? p.acao : null;
      if (eraArr && era !== 'mao' && !eraArr.cesta) { p.ps.reb++; if (p.time !== eraArr.p.time) motivo = 'rebote'; }
      if (motivo === 'passe' && B.de && B.de.time === p.time) B.assist = { de: B.de, t: G.t }; else if (motivo !== 'passe') B.assist = null;
      if (G.atk !== p.time) novaPosse(p.time, motivo || 'solta'); else if (eraArr && eraArr.tocou) G.cron = cronCheio();
      if (G.Q.modo === 3 && G.limpar[p.time] && deAro(p, aroDe(p.time)) > R_3 + 0.2) G.limpar[p.time] = false;
      B.ult = p;
    }
    function soltar(vx, vy, vz) { const B = G.bola; B.estado = 'solta'; B.dono = null; B.vx = vx; B.vy = vy; B.vz = vz; }

    // ---------------------------------------------------------------- a chance de cesta (0 a 1)
    function contestDe(p, H) {
      let c = 0; const dx = H.x - p.x, dz = -p.z, l = Math.hypot(dx, dz) || 1;
      for (const o of G.jog) { if (o.time === p.time || o.caido > 0) continue; const ox = o.x - p.x, oz = o.z - p.z, d = Math.hypot(ox, oz); if (d > 2.2) continue;
        const frente = (ox * dx + oz * dz) / (l * (d || 1)); if (frente < 0.1) continue; let k = clamp((1.8 - d) / 1.3, 0, 1) * (0.55 + o.b.def * 0.05); if (o.y > 0.15) k *= 1.25; c = Math.max(c, k); }
      return clamp(c, 0, 1);
    }
    function chanceArr(p, tipo, H) {
      const d = deAro(p, H); let b = d < 1.3 ? 0.78 : d < 2.6 ? 0.62 : d < 4.6 ? 0.52 : d < R_3 - 0.1 ? 0.46 : d < 8.2 ? 0.38 : Math.max(0.02, 0.38 - (d - 8.2) * 0.09);
      if (tipo === 'enterrada') b = 0.9; else if (tipo === 'bandeja') b = 0.66;
      const sk = tipo === 'bandeja' ? p.b.arr * 0.5 + p.b.dri * 0.5 : tipo === 'enterrada' ? p.b.sal : tipo === 'lance' ? p.b.arr : p.b.arr;
      b *= 0.5 + sk * 0.08; if (tipo !== 'lance') b *= 1 - 0.35 * contestDe(p, H) * (p.espaco > 0 ? 0.45 : 1); b *= 0.72 + 0.28 * p.f;
      if (tipo === 'lance') b = clamp(0.38 + p.b.arr * 0.05, 0.3, 0.92) * (0.85 + 0.15 * p.f);
      if (p.euReal) { try { b *= 1 + 0.04 * (Espectros.valor ? clamp(Espectros.valor('confiante') / 100, -1, 1) : 0); } catch (e) { /* ok */ } }
      if (Math.hypot(p.vx, p.vz) > 2.4 && tipo === 'pulo') b *= 0.85;
      return clamp(b, 0.02, tipo === 'enterrada' ? 0.97 : 0.95);
    }

    // ---------------------------------------------------------------- O ARREMESSO (a decisão sai na hora de soltar; a física faz o resto)
    //   tipo: 'pulo' (com medidor), 'bandeja', 'enterrada', 'lance'. q = a qualidade do tempo (−1 péssimo, 0 normal, 1 perfeito)
    // (8.0.22, pedido do Herick) a FORÇA certa do arremesso (de 0 a 1,12 na barra) cresce com a distância; a janela boa depende do arremesso
    function forcaIdeal(d) { return clamp(0.3 + d * 0.074, 0.34, 0.97); }
    // as variações: enterrada (pelas costas, entre as pernas, moinho, 360), arremesso (fadeaway, gancho, de costas). Vêm de vez em quando
    //   (jogador e IA); a enterrada com variação demora mais (a bola passa de mão antes do pulo), por isso os tempos ficam aqui
    function tempoEnterrada(A) { if (A.tipo !== 'enterrada') return { pulo: 0.14, solta: 0.36 }; const v = A.var; return v === 'costas' || v === 'pernas' ? { pulo: 0.32, solta: 0.64 } : v === 'moinho' ? { pulo: 0.16, solta: 0.58 } : v === 'giro' ? { pulo: 0.16, solta: 0.6 } : { pulo: 0.14, solta: 0.44 }; }
    const NOME_VAR = { enterrada: { costas: 'vCostasE', pernas: 'vPernasE', moinho: 'vMoinho', giro: 'vGiro' }, pulo: { fade: 'vFade', gancho: 'vGancho', costas: 'vCostasA' } };
    function comecarArremesso(p, tipo) {
      if (p.acao && p.acao.tipo !== 'drible') return; const H = aroDe(p.time), d = deAro(p, H);
      p.acao = { tipo, t: 0, solto: false, H, x0: p.x, z0: p.z, pts: tipo === 'lance' ? 1 : ptsDe(p.x, p.z, H), longe: tipo !== 'lance' && eTres(p.x, p.z, H), med: 0, q: 0, alvoMed: forcaIdeal(tipo === 'lance' ? 4.225 : d), janela: 0.026 + p.b.arr * 0.0055, tPulo: 0.28, var: 'normal', yOff: 0 };
      const A = p.acao, r = Math.random();
      if (tipo === 'enterrada') A.var = r < 0.52 ? 'normal' : r < 0.65 ? 'costas' : r < 0.78 ? 'pernas' : r < 0.9 ? 'moinho' : 'giro';
      else if (tipo === 'pulo') { const ct = contestDe(p, H); if (d > 1.2 && d < 4.2 && r < 0.1) { A.var = 'gancho'; A.yOff = (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2; } else if ((ct > 0.35 && r < 0.24) || r < 0.04) A.var = 'fade'; else if (d > 3 && d < 6.4 && r < 0.05) { A.var = 'costas'; A.yOff = Math.PI; } }
      if (p.eu && tipo === 'pulo') A.tPulo = clamp(A.alvoMed - 0.27, 0.12, 0.6);   // o pulo do jogador: o ponto mais alto chega junto com a força certa
      if (tipo === 'bandeja' || tipo === 'enterrada') { const ax = H.x - H.s * (tipo === 'enterrada' ? 0.45 : 0.9), dd = Math.hypot(ax - p.x, p.z); A.dx = (ax - p.x) / Math.max(0.6, dd); A.dz = -p.z / Math.max(0.6, dd); A.d = d; A.dd = dd; }
      if (!p.eu && tipo === 'pulo') { const r2 = Math.random(), perf = 0.08 + p.b.arr * 0.02, ok = perf + 0.5 + p.b.arr * 0.035; A.qIA = r2 < perf ? 1 : r2 < ok ? 0 : -0.3 - Math.random() * 0.3; A.tSolta = 0.5 + Math.random() * 0.1; }
      if (!p.eu && tipo === 'lance') { A.qIA = 0; A.tSolta = 0.62; }
      // as cenas: a enterrada (2 ângulos) e a jogada diferente (um foco rápido)
      if (tipo === 'enterrada') { if (p.eu || A.var !== 'normal' || Math.random() < 0.3) cine('enterrada', { p, H, esc: 0.4, dur: tempoEnterrada(A).solta + 0.55, durR: 3.4 }); if (A.var !== 'normal') faixa2(TX[NOME_VAR.enterrada[A.var]], '#f2c230'); }
      else if (tipo === 'pulo' && A.var !== 'normal') { faixa2(TX[NOME_VAR.pulo[A.var]], '#f2c230'); if (p.eu || Math.random() < 0.5) cine('var', { p, esc: 0.5, dur: 0.75, durR: 1.8, lado: Math.random() < 0.5 ? 1 : -1 }); }
      p.vx = p.vz = 0; G.ultArr = p;
      // a defesa reage: quem marca de perto pula para contestar (com um tempo de reação)
      for (const o of G.jog) { if (o.time === p.time || o.eu || o.caido > 0 || o.acao || tipo === 'lance') continue; const dd = dist(o, p); if (dd < 1.35 && Math.random() < 0.55 + o.b.def * 0.03) o.contest = { alto: tipo === 'bandeja' || tipo === 'enterrada', t: 0.12 + (10 - o.b.def) * 0.022 + Math.random() * 0.08, p }; }
    }
    function soltarArremesso(p) {
      const A = p.acao; if (!A || A.solto) return; A.solto = true; const H = A.H, B = G.bola;
      if (A.tS == null) A.tS = A.t;                                       // (8.0.21) o lance da IA e a soltura automática: sem isso o último lance nunca terminava (o cobrador ficava travado)
      let ch = chanceArr(p, A.tipo, H), q = A.qIA != null ? A.qIA : A.q;
      // (8.0.22) o jogador: a força. Na medida = perfeito; perto = normal; longe da força certa = erra para o lado da força (forte: passa do
      //   aro, bate na tabela ou por cima dela; fraco: cai antes do aro). A mira é sempre na direção da cesta, com a curva certa.
      if (p.eu && A.erroF != null && (A.tipo === 'pulo' || A.tipo === 'lance')) { const ae = Math.abs(A.erroF); q = ae <= A.janela ? 1 : ae <= A.janela * 2.4 ? 0 : -1; if (q < 0) A.forca = Math.sign(A.erroF) * clamp(0.3 + (ae - A.janela * 2.4) * 4.2, 0.3, 2.4);
        P.medRes = { t: 0.95, med: A.med, alvo: A.alvoMed, k: q >= 1 ? TX.ePerfeito : A.forca > 0 ? TX.fForte : A.forca < 0 ? TX.fFraco : TX.fCerto, cor: q >= 1 ? '#4fd08a' : q >= 0 ? '#f4f4f0' : '#e84f3a' }; if (P.hud) P.hud.cache.mRes = false; }
      if (A.var === 'fade') { const ct = contestDe(p, H); ch *= 0.9 * (1 - 0.12 * ct) / Math.max(0.3, 1 - 0.35 * ct); } else if (A.var === 'costas' && A.tipo === 'pulo') ch *= 0.62; else if (A.var === 'gancho') ch *= deAro(p, H) < 2.8 ? 1.02 : 0.92;
      if (A.tipo === 'pulo' || A.tipo === 'lance') ch *= q >= 1 ? 1.28 : q >= 0 ? 1 : clamp(0.62 + q * 0.42, 0.18, 0.62);
      if (q >= 1 && p.eu) faixaEv(TX.ePerfeito, '#4fd08a');
      ch = clamp(ch, 0.02, 0.97);
      // toco: um marcador no ar, perto e na frente, com a mão lá em cima
      let toco = null;
      if (A.tipo !== 'lance') for (const o of G.jog) { if (o.time === p.time || o.y < 0.18 || dist(o, p) > 1.1 || o.caido > 0) continue; const fr = ((o.x - p.x) * (H.x - p.x) + (o.z - p.z) * (0 - p.z)) > 0; if (!fr) continue; const k = clamp(0.05 + o.b.sal * 0.02 + (o.b.def - p.b.arr) * 0.015 - (A.tipo === 'enterrada' ? 0.06 : 0), 0.03, 0.3) * (o.eu ? 1 : 0.6); if (Math.random() < k) { toco = o; break; } }
      // falta no arremesso (quem contestou muito perto, ou o toco que pegou no braço)
      let falta = null;
      if (A.tipo !== 'lance') for (const o of G.jog) { if (o.time === p.time || dist(o, p) > 0.95) continue; const k = (o.y > 0.15 ? 0.1 : 0.04) + o.b.f + (10 - o.b.def) * 0.006; if (Math.random() < k) { falta = o; break; } }
      mao(p.m, true, V); mao(p.m, false, V2); const x0 = (V.x + V2.x) / 2, y0 = Math.max(V.y, V2.y) + 0.12, z0 = (V.z + V2.z) / 2;
      B.estado = 'ar'; B.dono = null; B.x = x0; B.y = y0; B.z = z0; B.ult = p; B.bloq = -1; B.rolou = {};
      B.arr = { p, pts: A.pts, longe: !!A.longe, tipo: A.tipo, cesta: false, contou: false, tocou: false, H, limpo: !(G.Q.modo === 3 && G.limpar[p.time]), falta, t: 0, airball: true, var: A.var, assist: B.assist && G.t - B.assist.t < 5 && B.assist.de !== p ? B.assist.de : null };
      p.ps.arr++; G.cron = Math.max(G.cron, 0.01);
      if (toco) {                                                         // a bola sai para o lado e para baixo
        const a = Math.atan2(-z0, H.x - x0) + (Math.random() - 0.5) * 2.2, v = 3 + Math.random() * 2; B.estado = 'solta'; B.vx = -Math.cos(a) * v * 0.6; B.vz = Math.sin(a) * v; B.vy = 1.2 + Math.random(); B.arr.airball = false;
        efeitoToco(toco, p);
        if (falta && falta === toco) marcarFalta(falta, p, A.pts, false);
        return;
      }
      const vai = !A.forca && Math.random() < ch; B.arr.cesta = vai;
      // para onde mirar: no meio (cesta limpa), um pouco para dentro (bate e cai) ou fora (bate e sai; longe demais = airball)
      let ex = 0, ez = 0;
      if (vai) { const r = Math.random() * 0.055, a = Math.random() * 6.283; ex = Math.cos(a) * r; ez = Math.sin(a) * r; }
      else { const ruim = q < -0.5 && Math.random() < 0.5, r = ruim ? 0.55 + Math.random() * 0.5 : R_ARO * (0.93 + Math.random() * 0.98), a = Math.random() * 6.283; ex = Math.cos(a) * r; ez = Math.sin(a) * r; }
      if (A.forca) { const dx = H.x - x0, dz = -z0, l = Math.hypot(dx, dz) || 1; ex = dx / l * A.forca + (Math.random() - 0.5) * 0.12; ez = dz / l * A.forca + (Math.random() - 0.5) * 0.12; }   // (8.0.22) forte ou fraco: na linha da cesta
      { const tt = p.time, vira = A.tipo !== 'lance' && G.pts[tt] <= G.pts[1 - tt] && G.pts[tt] + A.pts > G.pts[1 - tt]; if (A.tipo === 'pulo' && (A.longe || vira) && (vai || (p.eu && !A.forca && Math.random() < 0.15)) && (p.eu || vira || G.t - G.tCineFim > 5)) B.arr.voo = true; }   // (8.0.22) a cena da bola caindo: a de 3 e a da virada
      // a parábola pelo ponto mais alto (assim a bola sempre DESCE no aro, por cima do ferro da frente)
      const tx = H.x + ex, tz = ez, ty = Y_ARO + 0.02, dh = Math.hypot(tx - x0, tz - z0);
      const topo = Math.max(y0, ty) + clamp(0.85 + dh * 0.13, 0.9, 2.3), vy0 = Math.sqrt(2 * G_BOLA * Math.max(0.05, topo - y0)), Tv = vy0 / G_BOLA + Math.sqrt(2 * Math.max(0.01, topo - ty) / G_BOLA);
      B.vx = (tx - x0) / Tv; B.vz = (tz - z0) / Tv; B.vy = vy0;
      if (A.tipo === 'enterrada') { B.x = H.x - H.s * 0.08; B.z = 0; B.y = Y_ARO + 0.28; B.vx = 0; B.vz = 0; B.vy = vai ? -5 : 2.5; if (!vai) { B.vx = -H.s * 2.4; B.vy = 3; } }
      if (falta) B.arr.falta = falta;
      som('toque', 0.15);
    }
    function cesta() {
      const B = G.bola, A = B.arr; if (!A || A.contou) return; A.contou = true; A.cestaReal = true;
      const p = A.p, t = p.time; let pts = A.pts;
      if (!A.limpo) { faixaEv(TX.eLimpar, '#e84f3a'); som('apito', 0.3); falar(p, 'erro'); pts = 0; }
      if (pts > 0) {
        G.pts[t] += pts; p.ps.pts += pts; p.ps.cest++; if (A.longe) p.ps.a3++; if (A.assist && A.assist.time === t) A.assist.ps.ast++;
        const lidera = G.pts[0] > G.pts[1] ? 0 : G.pts[1] > G.pts[0] ? 1 : G.liderou; const virou = lidera !== G.liderou && G.liderou >= 0 && lidera === t; G.liderou = lidera;
        const fir = A.var && A.var !== 'normal' && Math.random() < 0.6;   // (8.0.22) os efeitos: a enterrada e a de 3 tremem, piscam e soltam faíscas; o aro balança
        if (A.tipo === 'lance') { torcidaTime(t, false); }
        else if (A.tipo === 'enterrada') { faixaEv(TX.eEnterrada, '#e84f3a', true); som('gol', 0.7); torcidaTime(t, true); falar(p, fir ? 'firula' : 'enterrada', true); tremer(0.2); flash('#ffffff', 0.5); faiscas(A.H.x, Y_ARO, 0, 46, 'fogo', 4); for (const Ar of P.aros) if (Math.abs(Ar.x - A.H.x) < 0.1) Ar.wob = 1; }
        else if (A.longe) { faixaEv(G.Q.modo === 3 ? TX.eLonge : TX.eTres, '#f2c230', true); som('ohh'); torcidaTime(t, true); falar(p, fir ? 'firula' : G.Q.modo === 3 ? 'cesta' : 'tres', true); tremer(0.09); flash('#f2c230', 0.26); faiscas(A.H.x, Y_ARO - 0.1, 0, 30, 'ouro', 3); for (const Ar of P.aros) if (Math.abs(Ar.x - A.H.x) < 0.1) Ar.wob = 0.35; }
        else { faixaEv(TX.eCesta, '#f2c230', fir); som('palmas', 0.35, 1.2); torcidaTime(t, false); faiscas(A.H.x, Y_ARO - 0.2, 0, 10, 'ouro', 1.6); if (!p.eu || fir) falar(p, fir ? 'firula' : 'cesta', true); }
        if (p.eu && A.tipo !== 'lance') { const tm = G.jog.filter((q) => q.time === t && !q.eu); if (tm.length) setTimeout(() => { if (G && G.estado !== 'fim') falar(pk(tm), 'cestaEu', true, G.eu.nome); }, 700); }
        if (virou) { faixaEv(TX.eVirada, '#4fd08a', true); tremer(0.07); const q = pk(doTime(t).filter((q) => !q.eu)); if (q) setTimeout(() => { if (G && G.estado !== 'fim') falar(q, 'virada', true); }, 1400); }
        if (A.falta && A.tipo !== 'lance') { faixaEv(TX.eMaisUm, '#f2c230'); }
        p.comemora = A.tipo === 'lance' ? 0 : 1.1; p.gesto = A.longe && G.Q.modo === 5 ? 'tres' : A.tipo === 'enterrada' ? 'bracos' : 'punho';
        if (A.tipo !== 'lance') {                                         // o "toca aqui": o companheiro mais perto bate na mão de quem fez a cesta
          const cp = doTime(t).filter((q) => q !== p && q.caido <= 0).sort((a, b) => dist(a, p) - dist(b, p))[0];
          if (cp && dist(cp, p) < 2.6) { cp.comemora = 1.0; cp.gesto = 'toca'; p.gesto = 'toca'; cp.yaw = Math.atan2(-(p.z - cp.z), p.x - cp.x); if (!cp.eu && Math.random() < 0.5) setTimeout(() => { if (G && cp.m && G.estado !== 'fim') falar(cp, 'tocaAqui'); }, 400); som('clique'); }
        }
      }
      for (const r of P.redes) if (Math.abs(r.m.position.x - A.H.x) < 0.1) r.t = 0;
      if (fimPorPontos()) return;
      if (A.tipo === 'lance') return;                                     // o lance livre: quem decide o que vem depois é o tickParada
      if (A.falta) return;                                               // "e mais um": o lance livre vem depois (o tick marca a falta)
      if (G.tempo <= 0 && !G.morteSubita && G.estado === 'jogo') { fimDoTempo(); return; }   // (8.0.21) a cesta no estouro do tempo: vale e o período acaba ali
      depoisDaCesta(1 - t, A.H);
    }
    function depoisDaCesta(time, H) {
      const B = G.bola; B.bloq = 1 - time;                                 // quem fez a cesta não pega a bola de novo
      if (G.Q.modo === 3) { G.limpar[time] = true; G.atk = time; G.cron = cronCheio(); marcar(); return; }   // 3x3: a bola é de quem tomou, que tem que limpar
      parar('repor', { time, H, fundo: true });
    }

    // ---------------------------------------------------------------- faltas e lances livres
    function marcarFalta(quem, vitima, nLances, naoArr) {
      G.faltas[quem.time]++; som('apito', 0.35); faixaEv(TX.eFalta, '#e84f3a'); quem.ps.fal = (quem.ps.fal | 0) + 1;
      falar(vitima, 'falta', true); setTimeout(() => { if (G && quem.m) falar(quem, 'faltaFez', true); }, 1100);
      quem.protesta = 1.4; vitima.protesta = 1.2;
      const bonus = naoArr && G.faltas[quem.time] >= G.Q.falt;
      if (bonus) { faixaEv(TX.eBonus, '#f2c230'); nLances = 2; }
      if (nLances > 0) { G.lances = { p: vitima, n: nLances, total: nLances }; parar('lance', { p: vitima }); return; }
      parar(G.Q.modo === 3 ? 'check' : 'repor', { time: vitima.time, x: vitima.x, z: vitima.z, lateral: true });
    }
    function proximoLance() {
      const L = G.lances; if (!L || L.n <= 0) { G.lances = null; return false; }
      const p = L.p, H = aroDe(p.time); L.n--; p.x = H.x - H.s * 4.225; p.z = 0; p.vx = p.vz = 0; p.yaw = Math.atan2(0, H.x - p.x); pegar(p, 'lance'); G.atk = p.time; comecarLanceMira(p);
      return true;
    }
    function comecarLanceMira(p) { p.acao = null; p.prontoLance = 0.6; }

    // ---------------------------------------------------------------- AS PARADAS (cesta no 5x5, bola fora, falta, lance, check, intervalo)
    function parar(tipo, o) {
      G.vivo = false; G.parada = Object.assign({ tipo, t: 0 }, o || {}); G.estado = 'parada'; if (G.mira) fecharMira();
      for (const q of G.jog) if (q.acao && !q.acao.solto && q.acao.H) q.acao = null;   // (8.0.21) quem armava um arremesso desarma
      const Pd = G.parada, H = o && o.H;
      if (tipo === 'repor') {                                              // quem repõe vai até a linha; os outros se ajeitam
        const time = o.time, Q = G.Q, tm = doTime(time); let x, z;
        if (o.fundo) { const Hd = aroDe(1 - time); x = Hd.x + Hd.s * 2.0; z = (Math.random() < 0.5 ? -1 : 1) * 1.4; }
        else if (o.meio) { x = 0; z = Q.z1 + 0.5; }
        else { x = clamp(o.x == null ? 0 : o.x, Q.x0 + 1, Q.x1 - 1); z = (o.z || 0) >= 0 ? Q.z1 + 0.5 : Q.z0 - 0.5; }
        const rp = tm.filter((q) => !q.eu).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] || tm[0];
        Pd.rep = rp; Pd.x = x; Pd.z = z; G.atk = time; G.cron = cronCheio(); marcar(); const B = G.bola; B.estado = 'mao'; B.dono = rp; B.arr = null; rp.acao = null;
      }
      if (tipo === 'check') {                                              // 3x3: a bola no topo, com o marcador na frente
        const time = o.time, H = aroDe(time), tm = doTime(time), hd = tm.find((q) => q.eu) && Math.random() < 0.45 ? tm.find((q) => q.eu) : tm.slice().sort((a, b) => (b.b.pas + b.b.dri) - (a.b.pas + a.b.dri))[0];
        Pd.rep = hd; Pd.x = H.x - H.s * (R_3 + 0.9); Pd.z = 0; G.atk = time; G.cron = cronCheio(); G.limpar[time] = false; marcar(); const B = G.bola; B.estado = 'mao'; B.dono = hd; B.arr = null; hd.acao = null;
      }
      if (tipo === 'lance') { for (const q of G.jog) { q.acao = null; q.vy = 0; q.y = 0; } G.bola.arr = null; G.bola.estado = 'morta'; G.bola.dono = null; }
      if (tipo === 'intervalo') { faixaEv(TX.eIntervalo, '#f2c230'); som('apito', 0.5); }
      void H;
    }
    function lugaresDoLance(p) {                                         // os outros na beira do garrafão (de cada lado), o resto atrás
      const H = aroDe(p.time), xb = H.x + H.s * 1.575, out = []; const L = [1.9, 3.0, 4.1];
      for (let k = 0; k < 6; k++) out.push({ x: xb - H.s * L[Math.floor(k / 2) % 3], z: (k % 2 ? 1 : -1) * 2.75 });
      out.push({ x: H.x - H.s * 7.6, z: 2.5 }, { x: H.x - H.s * 7.6, z: -2.5 }, { x: H.x - H.s * 9.5, z: 0 });
      return out;
    }
    function tickParada(dt) {
      const Pd = G.parada; Pd.t += dt; const B = G.bola;
      if (Pd.tipo === 'repor' || Pd.tipo === 'check') {
        const rp = Pd.rep; rp.alvo.x = Pd.x; rp.alvo.z = Pd.z; const dR = Math.hypot(rp.x - Pd.x, rp.z - Pd.z), chegou = dR < 0.35;
        // (8.0.22, pedido do Herick) quem repõe (da IA) vai andando até a linha (correndo se está longe), para de frente para a quadra e só
        //   então passa; o tempo de espera conta a caminhada (antes ninguém movia ele: ficava na pose de andar e a bola saía em 2,6 s)
        if (Pd.tMax == null) Pd.tMax = clamp(dR / Math.max(2.5, velDe(rp, dR > 3)) + 1.6, 2.6, 8);
        if (!rp.eu) { if (!chegou) andarPara(rp, Pd.x, Pd.z, dt, 1, dR > 3); else { mover(rp, 0, 0, dt, false); if (Pd.tCheg == null) Pd.tCheg = Pd.t; } }
        else if (chegou && Pd.tCheg == null) Pd.tCheg = Pd.t;
        for (const p of G.jog) if (p !== rp) posicionar(p, dt);
        if (Pd.tipo === 'check') { const df = rp.marca; if (df && !df.eu) { const H = aroDe(rp.time); df.alvo.x = Pd.x + H.s * 1.0; df.alvo.z = Pd.z; } }
        if ((chegou && Pd.t > (Pd.tipo === 'check' ? 1.0 : 0.7) && Pd.t - (Pd.tCheg || 0) > 0.45) || Pd.t > Pd.tMax) {
          if (!chegou) { rp.x = Pd.x; rp.z = Pd.z; }
          if (Pd.tipo === 'check') { faixaEv(TX.eCheck, '#f4f4f0'); G.parada = null; G.estado = 'jogo'; G.vivo = true; rp.tBola = 0; return; }
          // a reposição: passa para o companheiro mais livre (se é o jogador quem recebe, ótimo)
          const tm = doTime(rp.time).filter((q) => q !== rp); let alvo = null, mv = -1;
          for (const q of tm) { let lv = 9; for (const o of G.jog) if (o.time !== q.time) lv = Math.min(lv, dist(o, q)); const v = lv + (q.papel === 0 ? 1.2 : 0) + (q.eu ? 0.8 : 0) - dist(q, rp) * 0.15; if (v > mv) { mv = v; alvo = q; } }
          G.parada = null; G.estado = 'jogo'; G.vivo = true; if (alvo) passar(rp, alvo, true); return;
        }
        return;
      }
      if (Pd.tipo === 'lance') {
        const L = G.lances, p = L && L.p; if (!p) { G.parada = null; G.estado = 'jogo'; G.vivo = true; return; }
        if (!Pd.pos) { Pd.pos = lugaresDoLance(p); let k = 0; for (const q of G.jog) if (q !== p) { const s = Pd.pos[k++ % Pd.pos.length]; q.alvo.x = s.x; q.alvo.z = s.z; } }
        for (const q of G.jog) if (q !== p) { andarPara(q, q.alvo.x, q.alvo.z, dt, 0.8); q.yaw = Math.atan2(-(0 - q.z), aroDe(p.time).x - q.x); }
        if (Pd.t > 0.9 && !Pd.comecou) { Pd.comecou = true; if (p.eu) faixaEv(TX.dicaLance, '#f4f4f0'); else faixaEv(TX.eLance, '#f4f4f0'); proximoLance(); }
        if (Pd.comecou && B.estado === 'mao' && B.dono === p && !p.acao) { p.prontoLance -= dt; if (!p.eu && p.prontoLance <= 0) comecarArremesso(p, 'lance'); }
        // (8.0.21) o lance em si anda pelo avancarAcao do laço dos jogadores (aqui andava em dobro: a janela verde durava metade)
        if (Pd.comecou && B.estado !== 'mao') {                             // a bola no ar: espera o resultado
          const A = B.arr; if (!A) return; Pd.tAr = (Pd.tAr || 0) + dt;
          const acabou = A.contou || (A.tocou && B.y < 2.4) || B.y < 1.0 || Pd.tAr > 3.5;   // (3,5 s no ar: alguma coisa prendeu a bola; segue como erro)
          if (!acabou) return;
          if (G.lances && G.lances.n > 0) { if (Pd.esp == null) Pd.esp = 0.7; Pd.esp -= dt; if (Pd.esp <= 0) { Pd.esp = null; Pd.tAr = 0; if (!A.contou) B.estado = 'morta'; proximoLance(); } return; }
          // o último: cesta = bola do outro time; erro = rebote valendo
          const time = p.time; G.lances = null; G.parada = null; G.estado = 'jogo'; G.vivo = true;
          if (A.contou && !G.fim) depoisDaCesta(1 - time, A.H);
        }
        return;
      }
      if (Pd.tipo === 'intervalo') {
        if (Pd.t > 2.2) { G.periodo++; G.lado = 1 - G.lado; G.tempo = G.cfg.tempo; G.faltas = [0, 0]; faixaEv(TX.e2Tempo, '#f2c230'); for (const p of G.jog) p.f = Math.min(1, p.f + 0.45); parar('repor', { time: G.flechaPosse, meio: true }); }
        return;
      }
      if (Pd.tipo === 'inicio') return tickInicio(dt);
    }
    // a BOLA AO ALTO (5x5) ou o sorteio (3x3)
    function comecarJogo() {
      faixaEv(G.Q.modo === 3 ? TX.eCheck : TX.eBola, '#f2c230');
      const lst = G.jog.filter((p) => p.papel === 0 && !p.eu); const q = pk(lst.length ? lst : G.jog); setTimeout(() => { if (G && q.m) falar(q, 'inicio', true); }, 600);
      if (G.Q.modo === 3) { const t = Math.random() < 0.5 ? 0 : 1; G.flechaPosse = 1 - t; parar('check', { time: t }); return; }
      G.estado = 'parada'; G.parada = { tipo: 'inicio', t: 0 }; G.vivo = false;
      const pul = [0, 1].map((t) => { const tm = doTime(t), eu = tm.find((q) => q.eu); return eu && Math.random() < 0.5 ? eu : tm.slice().sort((a, b) => b.b.sal - a.b.sal)[0]; });
      G.parada.pul = pul; pul[0].x = -0.6; pul[0].z = 0; pul[1].x = 0.6; pul[1].z = 0;
      for (const p of G.jog) if (pul.indexOf(p) < 0) { const s = p.time === 0 ? -1 : 1; p.x = s * (2.2 + (p.papel % 3) * 1.3); p.z = ((p.papel % 2) ? 1 : -1) * (1.4 + p.papel * 0.5); }
      for (const p of G.jog) { p.yaw = p.time === 0 ? 0 : Math.PI; p.alvo.x = p.x; p.alvo.z = p.z; }
      const B = G.bola; B.estado = 'morta'; B.dono = null; B.x = 0; B.z = 0; B.y = 1.6; B.vx = B.vz = 0; B.vy = 0;
      if (pul.some((p) => p.eu)) faixaEv(TX.dicaPulo, '#f4f4f0');
    }
    function tickInicio(dt) {
      const Pd = G.parada, B = G.bola;
      if (Pd.t < 1.0) { B.x = 0; B.z = 0; B.y = 1.6; return; }
      if (!Pd.subiu) { Pd.subiu = true; B.vy = 5.2; B.y = 1.6; som('apito', 0.3); for (const p of Pd.pul) if (!p.eu) p.tPulo = 0.42 + Math.random() * 0.22 - p.b.sal * 0.012; }
      B.vy -= G_BOLA * dt; B.y += B.vy * dt;
      for (const p of Pd.pul) { if (!p.eu && p.tPulo != null) { p.tPulo -= dt; if (p.tPulo <= 0) { p.tPulo = null; pular(p, 0.55 + p.b.sal * 0.05); } } }
      // quem chega na bola primeiro (no alto, com a mão) dá o tapinha para o companheiro
      if (B.vy < 0.8 && B.y > 2.2) for (const p of Pd.pul) { const alc = 2.05 * (p.m.raiz.scale.y || 1) + p.y; if (p.y > 0.12 && alc > B.y - 0.15) { const vencedor = p, tm = doTime(vencedor.time).filter((q) => q !== vencedor); const alvo = tm.sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; G.parada = null; G.estado = 'jogo'; G.vivo = true; G.flechaPosse = 1 - vencedor.time; B.x = vencedor.x; B.y = B.y; B.z = 0; B.de = vencedor; B.estado = 'passe'; B.alvo = alvo; const T2 = 0.55; B.vx = (alvo.x - B.x) / T2; B.vz = (alvo.z - B.z) / T2; B.vy = (1.3 - B.y + 0.5 * G_BOLA * T2 * T2) / T2; B.rolou = {}; B.arr = null; G.atk = vencedor.time; G.cron = cronCheio(); marcar(); return; } }
      if (B.y < 1.0) { G.parada = null; G.estado = 'jogo'; G.vivo = true; soltar((Math.random() - 0.5) * 3, 0, (Math.random() - 0.5) * 3); }
    }

    // ---------------------------------------------------------------- ANDAR (velocidade pelas habilidades e pelo fôlego)
    const gastoDe = (p) => (1.45 - p.b.res * 0.075) * (p.amigo === 'vizinho' ? 1.35 : 1);   // o Seu Alcimar cansa mais rápido que todo mundo
    // (8.0.22, pedido do Herick) a quadra é pequena: o fôlego gasta bem menos; a DISPARADA tem um arranque curto (0,45 s, custa um gole de
    //   fôlego na saída) e depois é só um pouco mais rápida; com a bola, menos ainda; e correndo rápido o boneco vira devagar (sem zigue-zague)
    function velDe(p, corre) { return (3.2 + p.b.vel * 0.3) * (corre ? (G.bola.dono === p ? 1.17 : 1.27) + ((p.arr || 0) > 0 ? 0.1 : 0) : 1) * (0.62 + 0.38 * p.f) * (G.bola.dono === p ? 0.9 : 1) * (p.lento > 0 ? 0.45 : 1); }
    function mover(p, vx, vz, dt, corre) {
      if (p.caido > 0 || G.estado === 'fim') { vx = 0; vz = 0; }
      const sp0 = Math.hypot(p.vx, p.vz), a = 1 - Math.exp(-dt * (p.y > 0.02 ? 1.5 : corre && sp0 > 3.8 ? 4.2 : 10)); p.vx += (vx - p.vx) * a; p.vz += (vz - p.vz) * a;
      p.x += p.vx * dt; p.z += p.vz * dt; const ia = p.correndo; p.correndo = !!corre && Math.hypot(p.vx, p.vz) > 1;
      const sp = Math.hypot(p.vx, p.vz), g = gastoDe(p);
      if (p.correndo && !ia && G.t - (p.tArr || -9) > 1.2) { p.tArr = G.t; p.arr = 0.45; p.f = clamp(p.f - 0.012 * g, 0, 1); } if (p.arr > 0) p.arr -= dt;   // o arranque
      p.f = clamp(p.f + (p.correndo ? -0.022 * g : sp > 1.2 ? -0.0018 * g : 0.045 * (0.6 + p.b.res * 0.06)) * dt, 0, 1);
      const Q = G.Q, mg = p === (G.parada && G.parada.rep) ? 1.2 : 0.7;   // (quem repõe pode ficar fora da linha)
      p.x = clamp(p.x, Q.x0 - mg, Q.x1 + mg); p.z = clamp(p.z, Q.z0 - mg, Q.z1 + mg);
    }
    function andarPara(p, tx, tz, dt, k, corre) {
      const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); let vx = 0, vz = 0;
      if (d > 0.1) { const v = velDe(p, corre) * (k == null ? 1 : k) * Math.min(1, d / 0.7); vx = dx / d * v; vz = dz / d * v; }
      mover(p, vx, vz, dt, corre);
    }
    function pular(p, h) {
      if (p.y > 0.02 || p.caido > 0) return false; p.vy = Math.sqrt(2 * 9.8 * h); p.y = 0.001; p.f = clamp(p.f - 0.012 * gastoDe(p), 0, 1);
      if (!p.acao) p.acao = { tipo: 'pulo', t: 0 }; return true;
    }
    // ninguém atravessa ninguém (empurra os dois para fora; quem está no ar não empurra)
    function separar() {
      // (8.0.23) cada par perto demais é empurrado para fora (o que está fazendo uma ação/com a bola cede menos) e perde a velocidade de um contra
      //   o outro: assim a marcação encosta sem entrar no corpo. Só conta com o quadrado da distância (sem raiz) até achar um par perto.
      const L = G.jog, n = L.length, m2 = R_COR * 2, mm = m2 * m2;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz; if (d2 >= mm || a.caido > 0 || b.caido > 0) continue;
        const d = Math.sqrt(d2) || 1e-4, nx = d2 > 1e-8 ? dx / d : 1, nz = d2 > 1e-8 ? dz / d : 0, pa = a.acao || G.bola.dono === a || (G.parada && G.parada.rep === a) ? 0.3 : 1, pb = b.acao || G.bola.dono === b || (G.parada && G.parada.rep === b) ? 0.3 : 1, w = (m2 - d) / (pa + pb);
        a.x -= nx * w * pa; a.z -= nz * w * pa; b.x += nx * w * pb; b.z += nz * w * pb;
        const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (rv < 0) { const q = rv / (pa + pb); a.vx += nx * q * pa; a.vz += nz * q * pa; b.vx -= nx * q * pb; b.vz -= nz * q * pb; }
      }
    }

    // ---------------------------------------------------------------- PASSE, ROUBO, DRIBLE
    function passar(p, q, ja) {
      if (!q || G.bola.dono !== p) return; if (ja) { lancarPasse(p, q); return; }
      if (p.acao) return; p.acao = { tipo: 'passe', t: 0, q }; p.vx *= 0.4; p.vz *= 0.4;
    }
    function lancarPasse(p, q) {
      const B = G.bola; mao(p.m, true, V); mao(p.m, false, V2); const x0 = (V.x + V2.x) / 2, y0 = (V.y + V2.y) / 2, z0 = (V.z + V2.z) / 2;
      // (8.0.23, pedido do Herick) o passe era rápido demais e adiantava errado (pela velocidade do momento, até 1 s na frente: quem parava
      //   recebia a bola lá longe). Agora: mais lento; só adianta para quem está correndo de verdade (o jogador: com o joystick apertado),
      //   no ponto de encontro (até 5,5 m; bem menos se tem marcador ali; sempre dentro da quadra); parado, a bola vai no peito. Quem recebe vai ao encontro da bola (posicionar / controleEu).
      const Qd0 = G.Q, sp = 6.8 + p.b.pas * 0.24, d0 = Math.hypot(q.x - x0, q.z - z0), T0 = clamp(d0 / sp, 0.25, 1.1), vq = Math.hypot(q.vx, q.vz);
      const corre = vq > 2.2 && (!q.eu || Math.hypot(U.jx, U.jz) > 0.3); let ld = 0;
      if (corre) { let T = T0 + 0.05; for (let k = 0; k < 3; k++) T = clamp(Math.hypot(q.x + q.vx * T - x0, q.z + q.vz * T - z0) / sp, 0.25, 1.15) + 0.03; ld = Math.min(T, 5.5 / vq); }   // o encontro: onde ele vai estar quando a bola chegar (até 5,5 m)
      if (ld > 0) { PE.x = q.x + q.vx * ld; PE.z = q.z + q.vz * ld; let ruim = linhaSegura(p, PE, p.time) < 0.75; for (const o of G.jog) if (!ruim && o.time !== q.time && Math.hypot(o.x - (q.x + q.vx * ld), o.z - (q.z + q.vz * ld)) < 1.1) ruim = true; if (ruim) ld *= 0.3; }   // marcador no caminho ou no ponto: adianta só um pouco
      let tx = clamp(q.x + q.vx * ld, Qd0.x0 + 0.3, Qd0.x1 - 0.3), tz = clamp(q.z + q.vz * ld, Qd0.z0 + 0.3, Qd0.z1 - 0.3); const er = (10 - p.b.pas) * 0.025 * Math.random() * (p.eu ? 0.35 : 1), ea = Math.random() * 6.283; tx += Math.cos(ea) * er; tz += Math.sin(ea) * er;
      const d = Math.hypot(tx - x0, tz - z0), Tv = clamp(d / sp, 0.25, 1.15); B.px = tx; B.pz = tz;
      const Qd = G.Q; B.saiDe = (p.x < Qd.x0 || p.x > Qd.x1 || Math.abs(p.z) > Qd.z1) ? 0.6 : 0;   // (8.0.22) o passe da reposição sai de fora da linha
      B.estado = 'passe'; B.dono = null; B.de = p; B.alvo = q; B.x = x0; B.y = y0; B.z = z0; B.vx = (tx - x0) / Tv; B.vz = (tz - z0) / Tv; B.vy = (1.25 - y0 + 0.5 * G_BOLA * Tv * Tv) / Tv; B.rolou = {}; B.ult = p; B.arr = null;
      som('toque', 0.12);
    }
    function roubar(p) {
      if (p.acao || p.caido > 0 || p.lento > 0) return; p.acao = { tipo: 'roubo', t: 0, feito: false };
      const h = G.bola.dono; if (h) { const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz) || 1; p.vx = dx / d * 3.2; p.vz = dz / d * 3.2; p.yaw = Math.atan2(-dz, dx); }
    }
    function resolverRoubo(p) {
      const B = G.bola, h = B.dono; if (!h || h.time === p.time || B.estado !== 'mao') { p.lento = 0.35; return; }
      const d = dist(p, h); if (d > 1.3) { p.lento = 0.45; return; }
      const atras = (() => { const H = aroDe(h.time), hx = H.x - h.x, hz = -h.z; return (p.x - h.x) * hx + (p.z - h.z) * hz < 0; })();
      const ch = clamp(0.2 + (p.b.def - h.b.dri) * 0.035 + (p.b.mao - 5) * 0.015 - (atras ? 0.06 : 0) - (h.acao && h.acao.tipo === 'drible' && !(h.exposto > 0) ? 0.1 : 0) + (h.exposto > 0 ? 0.2 : 0), 0.04, 0.6);   // (8.0.22) o drible lido (exposto) entrega a bola
      const fal = clamp(0.08 + (10 - p.b.def) * 0.01 + p.b.f + (atras ? 0.07 : 0), 0.03, 0.35);
      const r = Math.random();
      if (r < fal) { marcarFalta(p, h, 0, true); return; }
      if (r < fal + ch) { pegar(p, 'roubo'); p.ps.rou++; faixaEv(TX.eRoubo, '#4fd08a', h.eu || p.eu); som('uuh', 0.5); falar(p, 'roubo', true); tremer(0.05); torcidaTime(p.time, false); return; }
      p.lento = 0.5;
    }
    // (8.0.22, pedido do Herick) OS DRIBLES (como no futebol: vários, cada um com o seu jeito). O botão DRIBLE escolhe pelo joystick:
    //   para o lado = crossover (às vezes entre as pernas ou pelas costas: a variação vem sozinha), para trás = step back (abre espaço
    //   para o arremesso), para a cesta com marcador na frente = giro, parado = hesitação (para, e arranca). Emendar dribles (COMBO, até
    //   1,3 s depois do outro) aumenta a chance de derrubar o marcador; o marcador bom às vezes LÊ o drible: aí a bola fica exposta e
    //   o roubo fica fácil. A IA usa os mesmos dribles (escolhe pela situação).
    const DRB = {
      cross: { dur: 0.42, ir: 0.28, v: 1.15, anc: 0.05, risco: 0.1, f: 0.012, k: 'dCross' },
      pernas: { dur: 0.48, ir: 0.3, v: 1.05, anc: 0.06, risco: 0.07, f: 0.013, k: 'dPernas' },
      costas: { dur: 0.5, ir: 0.32, v: 1.1, anc: 0.065, risco: 0.05, f: 0.013, k: 'dCostas' },
      giro: { dur: 0.56, ir: 0.46, v: 0.98, anc: 0.06, risco: 0.12, f: 0.016, k: 'dGiro' },
      hesita: { dur: 0.62, ir: 0.3, v: 1.32, anc: 0.045, risco: 0.08, f: 0.01, k: 'dHesita', pausa: 0.26 },
      step: { dur: 0.46, ir: 0.3, v: 1.0, anc: 0.04, risco: 0.04, f: 0.015, k: 'dStep' },
    };
    function escolherDrible(p, dx, dz) {
      const H = aroDe(p.time), fx = H.x - p.x, fz = -p.z, fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl, l = Math.hypot(dx, dz);
      const mk = maisPerto(p, 1 - p.time, 1.7), naFrente = mk && ((mk.x - p.x) * ux + (mk.z - p.z) * uz) > 0.2;
      const lateral = (lx, lz) => { const r = Math.random(), mv = p.ultDrb === 'cross' ? (r < 0.45 ? 'pernas' : r < 0.8 ? 'costas' : 'cross') : (r < 0.55 ? 'cross' : r < 0.78 ? 'pernas' : 'costas'); return { mv, dx: lx + ux * 0.55, dz: lz + uz * 0.55 }; };
      const lado = () => { const s2 = Math.random() < 0.5 ? 1 : -1; return [-uz * s2, ux * s2]; };
      if (p.eu) {
        if (l < 0.2) return { mv: 'hesita', dx: ux, dz: uz };
        const nx = dx / l, nz = dz / l, dot = nx * ux + nz * uz;
        if (dot < -0.45) return { mv: 'step', dx: nx, dz: nz };
        if (dot > 0.7) return naFrente ? { mv: 'giro', dx: ux * 0.7 + (-uz) * (Math.random() < 0.5 ? 0.7 : -0.7), dz: uz * 0.7 + ux * (Math.random() < 0.5 ? 0.7 : -0.7) } : { mv: 'hesita', dx: ux, dz: uz };
        return lateral(nx, nz);
      }
      // a IA: step back para chutar de longe, giro com o marcador colado, hesitação com espaço, senão o crossover (e variações)
      const d = deAro(p, H), dm = mk ? dist(mk, p) : 9, r = Math.random();
      if (d > R_3 - 0.6 && d < R_3 + 1.2 && dm < 1.2 && r < 0.3 + p.b.arr * 0.03) return { mv: 'step', dx: -ux, dz: -uz };
      if (naFrente && dm < 0.95 && r < 0.45) { const [lx, lz] = lado(); return { mv: 'giro', dx: ux * 0.7 + lx * 0.7, dz: uz * 0.7 + lz * 0.7 }; }
      if (dm > 1.1 && r < 0.35) return { mv: 'hesita', dx: ux, dz: uz };
      const [lx, lz] = lado(); return lateral(lx, lz);
    }
    function driblar(p, dx, dz) {
      if (p.acao || (p.tCross || 0) > 0 || G.bola.dono !== p || G.estado !== 'jogo') return;
      const e = escolherDrible(p, dx, dz), D = DRB[e.mv], l = Math.hypot(e.dx, e.dz) || 1;
      const combo = G.t - (p.tDrbFim || -9) < 1.3 ? Math.min(3, (p.combo || 0) + 1) : 0; p.combo = combo; p.ultDrb = e.mv;
      p.acao = { tipo: 'drible', mv: e.mv, t: 0, dx: e.dx / l, dz: e.dz / l, dur: D.dur, de: p.mDir, lado: Math.random() < 0.5 ? 1 : -1 };
      if (e.mv === 'cross' || e.mv === 'pernas' || e.mv === 'costas') p.mDir = !p.mDir;
      p.tCross = D.dur + 0.25; p.f = clamp(p.f - D.f * gastoDe(p), 0, 1); som('drible');
      if (e.mv === 'step') { p.vy = Math.sqrt(2 * 9.8 * 0.12); p.y = 0.001; }   // o pulinho para trás
      if (p.eu) { if (combo >= 1) faixa2(fmt(T(TX.combo), combo + 1) + ' · ' + T(TX[D.k]), '#f2c230', true); else faixa2(TX[D.k]); if (!G.dDri) { G.dDri = true; mostrarDica(TX.dicaDri); } }
      // o marcador da bola: cai ("quebrou o tornozelo"), fica para trás, ou lê o drible
      let df = null, dm = 1.6; for (const o of G.jog) if (o.time !== p.time && o.caido <= 0) { const d = dist(o, p); if (d < dm) { dm = d; df = o; } }
      if (!df) return;
      const ch = clamp(D.anc + (p.b.dri - df.b.def) * 0.04 + (df.lento > 0 ? 0.12 : 0) + combo * 0.05 + (df.y > 0.05 ? 0.1 : 0) + (df.acao && df.acao.tipo === 'roubo' ? 0.12 : 0), 0.02, 0.5);
      const le = D.risco * clamp(1 + (df.b.def - p.b.dri) * 0.12, 0.4, 2), r = Math.random();
      if (r < ch) tornozelo(p, df);
      else if (r > 1 - le) { p.exposto = 0.6; df.lento = 0; if (!df.eu && !df.acao && Math.random() < 0.55) roubar(df); }   // leu o drible
      else df.lento = Math.max(df.lento, 0.25 + D.anc * 2 + combo * 0.08);
    }
    const crossover = driblar;
    function tornozelo(p, df) {
      df.caido = 1.4; df.acao = null; df.vx *= 0.2; df.vz *= 0.2;
      { const dx = df.x - p.x, dz = df.z - p.z, l = Math.hypot(dx, dz) || 1; if (l < 1.5) { df.x = p.x + dx / l * 1.5; df.z = p.z + dz / l * 1.5; } df.yaw = Math.atan2(-dz, dx) + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2; }   // (revisor 3D) cai de lado, longe das pernas de quem driblou
      faixaEv(TX.eTornozelo, '#e84f3a', true); som('ole', 0.7); torcidaTime(p.time, true); tremer(0.13); flash('#e84f3a', 0.32);
      if (p.eu || df.eu || Math.random() < 0.5) cine('tornozelo', { p, q: df, esc: 0.28, dur: 0.72, durR: 2.6, lado: Math.random() < 0.5 ? 1 : -1 });
      const tm = G.jog.filter((q) => q !== p && q.time === p.time && !q.eu); const q = pk(tm.length ? tm : [p]); setTimeout(() => { if (G && q.m) falar(q, 'tornozelo', true); }, 300);
    }

    // ---------------------------------------------------------------- A IA
    function maisPerto(p, time, lim) { let m = null, dm = lim || 99; for (const o of G.jog) { if (o.time !== time || o === p) continue; const d = dist(o, p); if (d < dm) { dm = d; m = o; } } return m; }
    function livreDe(q) { let lv = 6; for (const o of G.jog) if (o.time !== q.time && o.caido <= 0) lv = Math.min(lv, dist(o, q)); return lv; }
    function linhaSegura(a, b, time) {                                   // ninguém do outro time no caminho do passe
      const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1;
      let pior = 9; for (const o of G.jog) { if (o.time === time) continue; const t2 = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / L2, 0, 1); const d = Math.hypot(a.x + dx * t2 - o.x, a.z + dz * t2 - o.z); if (t2 > 0.08 && t2 < 0.95) pior = Math.min(pior, d); }
      return pior;
    }
    function melhorPasse(p) {
      const H = aroDe(p.time); let best = null;
      const Qm = G.Q; for (const q of G.jog) { if (q.time !== p.time || q === p || q.caido > 0 || q.x < Qm.x0 || q.x > Qm.x1 || Math.abs(q.z) > Qm.z1) continue; const lv = livreDe(q), sg = linhaSegura(p, q, p.time), pts = ptsDe(q.x, q.z, H);   // (revisor) a IA não devolve para quem ainda está fora da linha
        let v = chanceArr(q, deAro(q, H) < 2.4 ? 'bandeja' : 'pulo', H) * pts * (0.55 + Math.min(lv, 4) * 0.13) * (sg < 0.7 ? 0.35 : 1);
        if (G.Q.modo === 3 && G.limpar[p.time] && deAro(q, H) < R_3) v *= 0.4;
        if (q.eu) v *= 1.08; if (!best || v > best.v) best = { q, v, sg }; }
      return best;
    }
    function caminhoLivre(p, H) { const alvo = { x: H.x - H.s * 1.0, z: 0 }; return linhaSegura(p, alvo, p.time) > 0.95; }
    function iaComBola(p, dt) {
      const H = aroDe(p.time), d = deAro(p, H); p.pensa -= dt;
      if (p.pensa <= 0 && !p.acao) {
        p.pensa = 0.22 + Math.random() * 0.18;
        const mk = maisPerto(p, 1 - p.time), dm = mk ? dist(mk, p) : 9;
        if (G.Q.modo === 3 && G.limpar[p.time]) {                          // 3x3: primeiro leva a bola para fora do arco
          const a = Math.atan2(p.z, -H.s * (p.x - H.x)), r2 = R_3 + 1.1; p.alvo.x = H.x - H.s * Math.cos(a) * r2; p.alvo.z = Math.sin(a) * r2; p.infiltra = 0;
          if (d > R_3 + 0.2) G.limpar[p.time] = false; else return;
        }
        if (G.pedido && G.eu && G.eu.time === p.time && G.eu !== p && G.pedido.t > 0) {   // o jogador pediu a bola
          G.pedido = null; const lv = livreDe(G.eu), sg = linhaSegura(p, G.eu, p.time);
          const ch = (p.amigo ? 0.92 : 0.72) * (p.fom ? 0.35 : 1) * (lv > 1.2 && sg > 0.7 ? 1 : 0.3);
          if (Math.random() < ch) { passar(p, G.eu); falar(p, 'passaEu', true, G.eu.nome); return; }
          falar(p, p.fom ? 'fominha' : 'negaPasse', true);
        }
        if (d < 2.4 && dm > 0.45) { comecarArremesso(p, p.b.sal >= 5.8 && p.f > 0.25 && Math.random() < 0.6 ? 'enterrada' : 'bandeja'); return; }
        const ch = chanceArr(p, 'pulo', H), pts = ptsDe(p.x, p.z, H), val = ch * pts * (G.Q.modo === 3 ? 1.5 : 1);
        const thr = (p.fom ? 0.5 : 0.6) - (G.cron < 7 ? 0.18 : 0) - (G.cron < 3 ? 0.7 : 0) - (p.tBola > 4 ? 0.15 : 0);
        if (val >= thr && (dm > 1.1 || G.cron < 2.5) && (G.Q.modo !== 3 || p.tBola > 0.9 || dm > 2.6 || G.cron < 4)) { comecarArremesso(p, 'pulo'); return; }   // (8.0.23) quase sempre gira a bola um instante antes (na quadra maior todo mundo ficava livre e ninguém passava)
        if (d < 8.5 && caminhoLivre(p, H) && Math.random() < 0.3 + p.b.dri * 0.04 + (p.fom ? 0.15 : 0)) p.infiltra = 1.5;
        const best = melhorPasse(p);
        const bv = best ? best.v * (G.Q.modo === 3 ? 1.5 : 1) : 0;    // (8.0.23) o valor do passe na mesma conta do arremesso (no 3x3 o arremesso ganhava x1,5 e o passe não: quase ninguém passava)
        if (best && best.sg > 0.55 && (bv > val * 1.15 + 0.12 || p.tBola > 3.2 + (p.fom ? 2.5 : 0) || (G.Q.modo === 3 && p.tBola < 0.9 && bv > val * 0.85 && Math.random() < 0.3)) && Math.random() < (p.fom ? 0.45 : 0.85)) { passar(p, best.q); return; }   // (8.0.23) e às vezes roda a bola para um companheiro tão bem colocado quanto
        if (mk && dm < 1.15 && Math.random() < 0.08 + p.b.dri * 0.02) { driblar(p, 0, 0); return; }   // (8.0.22) os mesmos dribles do jogador
        if (!(p.infiltra > 0)) { const s = spot(p.time, p.papel, p.jit); p.alvo.x = s.x; p.alvo.z = s.z; if (Math.random() < 0.3) sortJit(p, 2.4); }
      }
      if (p.infiltra > 0) { p.infiltra -= dt; p.alvo.x = H.x - H.s * 1.0; p.alvo.z = clamp(p.z * 0.5, -1, 1); }
      if (p.acao && p.acao.tipo === 'drible') mover(p, p.vx, p.vz, dt, true);   // (8.0.22) o drible da IA anda
      else if (!p.acao) { const Q = G.Q; andarPara(p, clamp(p.alvo.x, Q.x0 + 0.45, Q.x1 - 0.45), clamp(p.alvo.z, Q.z0 + 0.45, Q.z1 - 0.45), dt, p.infiltra > 0 ? 1 : 0.62, p.infiltra > 0); }   // (revisor) o alvo sempre dentro da quadra (limpar no 3x3 ia por fora da linha de fundo)
    }
    // sem a bola: ataque (posição, corte, rebote) e defesa (marcar entre o homem e a cesta, ajudar, contestar, roubar)
    function posicionar(p, dt) {
      if (p.eu || p.acao && (p.acao.tipo === 'roubo')) return;
      const B = G.bola, atk = G.atk === p.time; let tx, tz, k = 0.85, corre = false;
      if (B.estado === 'passe' && B.alvo === p && B.px != null) { const dd = Math.hypot(B.px - p.x, B.pz - p.z); andarPara(p, B.px, B.pz, dt, 1, dd > 2.5); return; }   // (8.0.23) quem vai receber vai ao encontro da bola
      if (atk) {
        p.pensa -= dt; if (p.pensa <= 0) { p.pensa = 0.4 + Math.random() * 0.4; if (!(p.corte > 0) && livreDe(p) < 1.0 && Math.random() < 0.22) p.corte = 1.6; if (Math.random() < 0.25) sortJit(p, 2);
          if (G.eu && G.eu.time === p.time && B.dono === G.eu && G.eu.tBola > 3.5 && livreDe(p) > 2.6) falar(p, 'livre', false, G.eu.nome); }
        const s = spot(p.time, p.papel, p.jit); tx = s.x; tz = s.z;
        if (p.corte > 0) { const H = aroDe(p.time); p.corte -= dt; tx = H.x - H.s * 1.5; tz = p.z > 0 ? 0.9 : -0.9; corre = true; }
        if (B.estado === 'ar' && B.arr && (p.papel >= 3 || p.b.sal > 6.5)) { const H = B.arr.H; tx = H.x - H.s * 1.7; tz = p.z > 0 ? 1.1 : -1.1; corre = true; }
      } else {
        const H = aroDe(G.atk), o = p.ajuda || p.marca;
        if (!o) { tx = H.x - H.s * 2; tz = 0; }
        else { const comB = B.dono === o, hx = H.x - o.x, hz = -o.z, hd = Math.hypot(hx, hz) || 1, bx = B.x, bz = B.z;
          const d = comB ? 0.98 : clamp(1.35 + Math.hypot(o.x - bx, o.z - bz) * 0.16, 1.35, 3.0);
          tx = o.x + hx / hd * Math.min(d, hd * 0.8); tz = o.z + hz / hd * Math.min(d, hd * 0.8);
          if (!comB && B.dono) { tx = lerp(tx, B.dono.x, 0.16); tz = lerp(tz, B.dono.z, 0.16); }
          corre = Math.hypot(tx - p.x, tz - p.z) > 2.8; k = comB ? 1 : 0.9; }
        // a ajuda: alguém entrou livre no garrafão
        const h = B.dono; p.ajuda = null;
        if (h && h.time !== p.time && h !== p.marca && deAro(h, H) < 3.2) { const md = h.marca, perto = md ? deAro(md, H) > deAro(h, H) + 0.6 : true; if (perto && !p.eu && p.marca && deAro(p.marca, H) > 3) { const ajudante = G.jog.filter((q) => q.time === p.time && !q.eu && q !== md).sort((a, b) => dist(a, h) - dist(b, h))[0]; if (ajudante === p) { p.ajuda = h; tx = h.x + (H.x - h.x) * 0.3; tz = h.z * 0.7; corre = true; } } }
        if (B.estado === 'ar' && B.arr) { tx = lerp(tx, H.x - H.s * 1.6, 0.55); tz = lerp(tz, 0, 0.4); }
        // roubar e contestar
        p.pensa -= dt; if (p.pensa <= 0) { p.pensa = 0.3 + Math.random() * 0.2; if (h && h.time !== p.time && dist(p, h) < 1.25 && B.estado === 'mao' && (!h.acao || h.acao.tipo === 'drible') && Math.random() < (0.018 + p.b.def * 0.005) * (h.eu ? 2.3 : 1) * (h.exposto > 0 ? 3 : 1)) roubar(p); }   // (8.0.22, pedido do Herick) a IA tenta tomar a bola do jogador
      }
      if (p.persegue && (B.estado === 'solta' || (B.estado === 'ar' && B.arr && (B.arr.tocou || B.vy < -1)))) { tx = B.x + B.vx * 0.2; tz = B.z + B.vz * 0.2; corre = true; k = 1; }
      if (p.contest) { p.contest.t -= dt; if (p.contest.t <= 0) { const sh = p.contest.p, cA = p.contest.alto; p.contest = null; if (sh.acao && !sh.acao.solto && dist(p, sh) < 1.6) { pular(p, cA ? 0.42 + p.b.sal * 0.05 : 0.3 + p.b.sal * 0.045); if (p.acao) p.acao.tipo = 'toco'; } } }
      andarPara(p, tx, tz, dt, k, corre);
    }
    function marcarPerseguidores() {                                     // os 2 mais perto da bola solta de cada time vão atrás dela
      const B = G.bola; for (const p of G.jog) p.persegue = false;
      if (!(B.estado === 'solta' || B.estado === 'ar')) return;
      for (let t = 0; t < 2; t++) { let a = null, da = 1e9, b = null, db = 1e9;   // (8.0.21) os 2 mais perto sem filter/sort por quadro
        for (const q of G.jog) { if (q.time !== t || q.eu || q.caido > 0) continue; const d = Math.hypot(q.x - B.x, q.z - B.z); if (d < da) { b = a; db = da; a = q; da = d; } else if (d < db) { b = q; db = d; } }
        if (a) a.persegue = true; if (b) b.persegue = true; }
    }

    // ---------------------------------------------------------------- AS AÇÕES (o tempo de cada uma)
    function avancarArremesso(p, dt) {
      const A = p.acao; A.t += dt;
      if (!A.solto && (G.bola.dono !== p || (A.tipo !== 'lance' && G.estado !== 'jogo'))) { p.acao = null; return; }   // (8.0.21) a bola já é de outro (estouro, roubo, falta) ou o jogo parou: o arremesso não sai
      if (A.tipo === 'pulo' || A.tipo === 'lance') {
        if (A.t >= A.tPulo && !A.pulou && A.tipo === 'pulo') { A.pulou = true; pular(p, (0.18 + p.b.sal * 0.022) * (A.var === 'fade' ? 1.15 : 1)); p.acao = A; }
        if (A.var === 'fade' && A.pulou && p.y > 0.01) { const fx = p.x - A.H.x, fz = p.z, fl = Math.hypot(fx, fz) || 1; p.x += fx / fl * 1.1 * dt; p.z += fz / fl * 1.1 * dt; }   // o fadeaway cai para trás
        A.med = A.t / 1.0;                                                // (8.0.22) a barra de força: 1 s para encher; passou de 1,12, sai sozinho (forte demais)
        if (!p.eu && !A.solto && A.t >= A.tSolta) soltarArremesso(p);
        if (p.eu && !A.solto && A.med > 1.12) { A.q = qualidade(A); soltarArremesso(p); }
        if (A.solto && (A.tipo === 'lance' ? A.t > A.tS + 0.45 : p.y <= 0.001 && A.t > 0.5)) p.acao = null;
        return;
      }
      // bandeja e enterrada: dois passos para a cesta, o pulo e a mão lá em cima
      const tm = tempoEnterrada(A), tPulo = tm.pulo, tSolta = tm.solta, sp = clamp((A.dd || 1.2) / tSolta, 1.0, A.tipo === 'enterrada' ? 4.2 : 3.4);   // (8.0.22) chega no ponto do pulo na hora certa (a enterrada com variação demora mais)
      if (!A.solto) { const k = A.t < tSolta ? 1 : 0; p.vx = A.dx * sp * k; p.vz = A.dz * sp * k; p.x += p.vx * dt; p.z += p.vz * dt; } else { p.vx = 0; p.vz = 0; }   // (revisor 3D) depois de soltar, parado no aro
      if (A.t >= tPulo && !A.pulou) { A.pulou = true; pular(p, A.tipo === 'enterrada' ? 0.62 + p.b.sal * 0.05 + (A.var !== 'normal' ? 0.12 : 0) : 0.42 + p.b.sal * 0.02); p.acao = A; }
      if (A.t >= tSolta && !A.solto) soltarArremesso(p);
      if (A.tipo === 'enterrada' && A.solto && A.t < tSolta + 0.32) { p.vy = 0; }   // pendurado no aro um instante
      if (A.solto && p.y <= 0.001 && A.t > tSolta + 0.1) p.acao = null;
    }
    function avancarAcao(p, dt) {
      const A = p.acao; if (!A) return;
      if (A.tipo === 'pulo' || A.tipo === 'lance' || A.tipo === 'bandeja' || A.tipo === 'enterrada') { if (A.tipo === 'pulo' && !A.H) { A.t += dt; if (p.y <= 0.001 && A.t > 0.1) p.acao = null; return; } return avancarArremesso(p, dt); }
      A.t += dt;
      if (A.tipo === 'toco') { if (p.y <= 0.001 && A.t > 0.1) p.acao = null; return; }
      if (A.tipo === 'passe') { if (A.t >= 0.14 && !A.feito) { A.feito = true; if (G.bola.dono === p) lancarPasse(p, A.q); } if (A.t > 0.3) p.acao = null; return; }
      if (A.tipo === 'roubo') { if (A.t >= 0.18 && !A.feito) { A.feito = true; resolverRoubo(p); } if (A.t > 0.4) p.acao = null; return; }
      if (A.tipo === 'drible') {                                         // (8.0.22) cada drible anda do seu jeito (a hesitação para antes de arrancar)
        const D = DRB[A.mv], ini = A.mv === 'hesita' ? D.pausa : 0, k = A.t >= ini && A.t < ini + D.ir;
        if (k) { const v = A.mv === 'step' ? 3.1 : velDe(p, true) * D.v; p.vx = A.dx * v; p.vz = A.dz * v; } else if (A.t < ini) { p.vx *= 0.82; p.vz *= 0.82; }
        if (A.t > A.dur) { p.acao = null; p.tDrbFim = G.t; if (A.mv === 'step') p.espaco = 1.3; }
        return;
      }
    }
    // o pulo de todo mundo (sobe e desce)
    function gravidade(p, dt) { if (p.y <= 0 && p.vy <= 0) { p.y = 0; p.vy = 0; return; } p.vy -= 9.8 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; } }

    // ---------------------------------------------------------------- A FÍSICA DA BOLA (passos de 1/240 s: aro, tabela, chão)
    function colAro(Ar) {
      const B = G.bola, dx = B.x - Ar.x, dz = B.z, rho = Math.hypot(dx, dz) || 1e-6, cx = Ar.x + dx / rho * R_ARO, cz = dz / rho * R_ARO;
      const ex = B.x - cx, ey = B.y - Y_ARO, ez = B.z - cz, d = Math.hypot(ex, ey, ez), lim = R_B + 0.018;
      if (d >= lim || d < 1e-6) return;
      const nx = ex / d, ny = ey / d, nz = ez / d; B.x = cx + nx * lim; B.y = Y_ARO + ny * lim; B.z = cz + nz * lim;
      const vn = B.vx * nx + B.vy * ny + B.vz * nz;
      if (vn < 0) { const e = 0.52; B.vx -= (1 + e) * vn * nx; B.vy -= (1 + e) * vn * ny; B.vz -= (1 + e) * vn * nz; B.vx *= 0.88; B.vz *= 0.88; B.vx += (Math.random() - 0.5) * 0.25; B.vz += (Math.random() - 0.5) * 0.25;
        if (B.arr) { if (!B.arr.tocou) som('trave', 6); B.arr.tocou = true; B.arr.airball = false; } }
    }
    function colTabua(Ar) {
      const B = G.bola, s = Ar.s; if (Math.abs(B.z) > 0.9 + R_B * 0.5 || B.y < 2.9 - R_B || B.y > 3.95 + R_B) return;
      const lado = (B.x - Ar.xT) * -s; if (lado < 0 || lado > R_B) return;
      if (B.vx * s > 0) { B.x = Ar.xT - s * R_B; B.vx = -B.vx * 0.6; if (B.arr) { B.arr.airball = false; B.arr.tocou = true; } som('toque', 0.25); }
    }
    function passoBola(h) {
      const B = G.bola; const yAnt = B.y;
      B.vy -= G_BOLA * h; B.x += B.vx * h; B.y += B.vy * h; B.z += B.vz * h;
      for (const Ar of P.aros) { colAro(Ar); colTabua(Ar); }
      // cesta: a bola desce pelo aro (de cima para baixo, por dentro)
      if (B.arr && !B.arr.contou && yAnt >= Y_ARO && B.y < Y_ARO && B.vy < 0) for (const Ar of P.aros) { if (Ar.x !== B.arr.H.x) continue; if (Math.hypot(B.x - Ar.x, B.z) < R_ARO - 0.025) { B.vx *= 0.3; B.vz *= 0.3; cesta(); break; } }
      if (B.y < R_B) { B.y = R_B; if (B.vy < 0) { if (B.vy < -1.2) som('toque', clamp(-B.vy * 0.03, 0.03, 0.2)); B.vy = -B.vy * 0.68; B.vx *= 0.86; B.vz *= 0.86; if (B.vy < 0.5) B.vy = 0; if (B.estado === 'passe') B.estado = 'solta'; if (B.estado === 'ar' && B.arr) { if (B.arr.airball && !B.arr.contou) { B.arr.airball = false; aoAirball(B.arr.p); } B.estado = 'solta'; } } }
      if (B.y <= R_B + 1e-3 && B.vy === 0) { const f = Math.max(0, 1 - 1.4 * h); B.vx *= f; B.vz *= f; }
      // presa em cima do aro (ou entre o aro e a tabela): depois de meio segundo quase parada, cai para dentro ou para fora
      if (B.y > 2.75 && Math.abs(B.vx) + Math.abs(B.vy) + Math.abs(B.vz) < 0.9) { B.preso = (B.preso || 0) + h; if (B.preso > 0.5) { B.preso = 0; const Ar = P.aros.reduce((a, q) => (Math.abs(q.x - B.x) < Math.abs(a.x - B.x) ? q : a), P.aros[0]);
        if (Math.random() < 0.45) { B.x = Ar.x; B.z = 0; B.y = Y_ARO + 0.16; B.vx = 0; B.vz = 0; B.vy = -0.8; } else { const dx = B.x - Ar.x || -Ar.s * 0.1, dz = B.z || 0.05, l = Math.hypot(dx, dz) || 1; B.vx = dx / l * 1.6 - Ar.s * 0.6; B.vz = dz / l * 1.6; B.vy = 1.2; } } } else B.preso = 0;
    }
    // (8.0.22) o TOCO: o efeito (a faixa grande, o tremor, a torcida de quem tocou, a cena) e o toco de verdade: quem pulou alcança a
    //   bola subindo (por isso o pulo do toco ficou um pouco mais alto). Descendo não vale (seria interferência).
    function efeitoToco(o, p) {
      const B = G.bola; o.ps.toc++; faixaEv(TX.eBloq, '#e84f3a', true); som('uuh', 0.8); torcidaTime(o.time, true); tremer(0.12); flash('#f4f4f0', 0.3); faiscas(B.x, B.y, B.z, 16, 'azul', 2.6);
      falar(o, 'toco', true); setTimeout(() => { if (G && p.m) falar(p, 'tocado'); }, 900); G.ultToque = o; B.ult = o;
      if (o.eu || p.eu || Math.random() < 0.5) cine('bloq', { p, q: o, esc: 0.28, dur: 0.6, durR: 2.2, lado: Math.random() < 0.5 ? 1 : -1 });
    }
    function bloquear(o) {
      const B = G.bola, A = B.arr, p = A.p, H = A.H, a = Math.atan2(B.z, B.x - H.x) + (Math.random() - 0.5) * 1.6, v = 3.4 + Math.random() * 2;
      B.estado = 'solta'; B.vx = Math.cos(a) * v; B.vz = Math.sin(a) * v; B.vy = 0.4 + Math.random() * 1.4; A.airball = false; A.tocou = true; A.bloq = true; A.voo = false; if (A.falta === o) A.falta = null;
      efeitoToco(o, p);
    }
    function aoAirball(p) { faixaEv(TX.eAirball, '#e84f3a'); som('vaia', 0.35, 1.2); const ops = doTime(1 - p.time).filter((q) => !q.eu); if (ops.length) falar(pk(ops), 'airball', true); }
    function fisicaBola(dt) {
      const B = G.bola; if (B.estado === 'mao' || B.estado === 'morta') return;
      const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n; for (let i = 0; i < n; i++) { passoBola(h); if (B.estado === 'mao' || B.estado === 'morta') return; }
      if (B.arr) B.arr.t += dt;
      if (B.estado === 'ar' && B.arr && !B.arr.tocou && B.arr.tipo !== 'lance' && B.arr.t < 0.55 && B.vy > -1.2) {   // (8.0.22) o toco de verdade
        const tn = B.arr.tent || (B.arr.tent = {});
        for (const o of G.jog) { if (o.time === B.arr.p.time || o.y < 0.1 || o.caido > 0 || tn[o.i]) continue; const esc = o.m.raiz.scale.y || 1, alc = 2.18 * esc + o.y, dh = Math.hypot(o.x - B.x, o.z - B.z);
          if (dh < 0.52 && B.y < alc + 0.08 && B.y > alc - 0.55) { tn[o.i] = true; if (o.vy > -1.6 && Math.random() < clamp(0.06 + o.b.sal * 0.022 + o.b.def * 0.012 - B.arr.p.b.arr * 0.02 + (o.eu ? 0.22 : 0), 0.04, 0.7)) { bloquear(o); return; } } }
      }
      // o passe: quem está no caminho pode cortar; quem é o alvo (ou um companheiro perto) segura
      if (B.estado === 'passe') {
        for (const o of G.jog) { if (o.time === B.de.time || B.rolou[o.i] || o.caido > 0) continue; if (Math.hypot(o.x - B.x, o.z - B.z) < 0.62 && Math.abs(B.y - (1.2 + o.y)) < 0.95) { B.rolou[o.i] = true;
          const k = clamp(0.04 + o.b.mao * 0.014 + o.b.def * 0.012 - B.de.b.pas * 0.018, 0.02, 0.28); if (Math.random() < k) { if (Math.random() < 0.5) { pegar(o, 'roubo'); o.ps.rou++; faixaEv(TX.eRoubo, '#4fd08a'); falar(o, 'roubo', true); } else { B.estado = 'solta'; B.vx *= -0.3; B.vz *= -0.3; B.vy = 1.5; B.ult = o; } return; } } }
        for (const q of G.jog) { if (q.time !== B.de.time || q === B.de || q.caido > 0) continue; if (Math.hypot(q.x - B.x, q.z - B.z) < (q === B.alvo ? (q.eu ? 0.95 : 0.8) : 0.5) && B.y < 2.3 + q.y) { pegar(q, 'passe'); return; } }
      }
      // bola solta (e o rebote): quem alcança, pega
      if (G.estado === 'jogo' && (B.estado === 'solta' || (B.estado === 'ar' && B.arr && ((B.arr.tocou && B.vy < 0) || (B.y < 1.9 && B.vy < 0))))) {   // (na parada ninguém pega: o lance livre)
        let cand = null, best = -1;
        for (const p of G.jog) { if (p.caido > 0 || p.time === B.bloq) continue; const esc = p.m.raiz.scale.y || 1, alc = p.y > 0.03 ? 1.95 * esc + p.y : 1.45 * esc;
          const dh = Math.hypot(p.x - B.x, p.z - B.z); if (dh > 0.62 || B.y > alc) continue; const v = (p.b.mao + p.b.sal) * 0.5 + Math.random() * 4 - dh * 3; if (v > best) { best = v; cand = p; } }
        if (cand) { const reb = !!(B.arr); if (B.arr && !B.arr.cestaReal && B.arr.falta && !B.arr.faltaFeita) { /* a falta já vai ser cobrada: ninguém pega */ } else { pegar(cand, reb ? 'rebote' : 'solta'); if (reb) G.ultReb = cand; } }
      }
      // bola fora
      if (B.saiDe > 0) B.saiDe -= dt;
      const Q = G.Q; if (!(B.saiDe > 0) && B.estado !== 'mao' && B.y < 1.1 && (B.x < Q.x0 - 0.05 || B.x > Q.x1 + 0.05 || Math.abs(B.z) > Q.z1 + 0.05)) bolaFora(B.ult);
      if (Math.abs(B.x) > 30 || Math.abs(B.z) > 25) bolaFora(B.ult);
    }
    function bolaFora(ult) {
      if (G.estado !== 'jogo' || G.fim) return; const B = G.bola; if (B.arr && B.arr.falta && !B.arr.faltaFeita) return;
      const time = ult ? 1 - ult.time : 1 - G.atk; faixaEv(TX.eSaiu, '#e84f3a'); som('apito', 0.25);
      parar(G.Q.modo === 3 ? 'check' : 'repor', { time, x: B.x, z: B.z, lateral: true });
    }
    function fimPorPontos() {
      if (G.fim) return true; if (G.morteSubita && G.pts[0] !== G.pts[1]) { acabar(); return true; }
      if (G.Q.modo === 3 && G.alvo && (G.pts[0] >= G.alvo || G.pts[1] >= G.alvo)) { acabar(); return true; }
      return false;
    }

    // ================================================================ AS POSES (zera e monta a cada quadro; os cotovelos ficam sempre ligados)
    const cot = (b, ax, az) => usarCotovelo(b, ax, az || 0.001);
    function pose(p, dt) {
      const m = p.m, r = m.raiz, B = G.bola, A = p.acao, sp = Math.hypot(p.vx, p.vz), comBola = B.dono === p && B.estado === 'mao';
      p.fase += dt * (2.2 + sp * 1.6);
      let cE = 0.15, cD = 0.15, xE = 0.06, xD = -0.06, zE = 0, zD = 0, joel = 0, coxa = 0, corpo = 0, yb = 0, cxE = 0, cxD = 0, cab = 0, giro = 0;
      const anda = sp > 0.35 && p.y <= 0.01 && p.caido <= 0;
      if (anda) { const k = clamp(sp / 5.2, 0.3, 1.05), s = Math.sin(p.fase); m.pernaE.rotation.z = s * k; m.pernaD.rotation.z = -s * k; zE = -s * k * 0.7; zD = s * k * 0.7; cE = cD = sp > 4.2 ? 1.25 : 0.55; yb = Math.abs(Math.cos(p.fase)) * 0.045 * k; }
      else { m.pernaE.rotation.z = lerp(m.pernaE.rotation.z, 0, 0.3); m.pernaD.rotation.z = lerp(m.pernaD.rotation.z, 0, 0.3); }
      const defende = G.atk !== p.time && G.estado === 'jogo' && !A && p.caido <= 0 && (p.marca && B.dono === p.marca || (B.dono && dist(p, B.dono) < 2.2));
      if (defende) { joel = -0.6; coxa = 0.3; corpo = -0.2; yb -= 0.05; xE = 0.95; xD = -0.95; zE = zD = 0.45; cE = cD = 0.55; }
      if (comBola && !A) {                                                // driblando: a mão de cima da bola empurra, a outra protege
        const push = Math.max(0, Math.cos(Math.PI * (B.fase % 1) * 2)) ;
        if (p.mDir) { zD = 0.45 + push * 0.22; xD = -0.3; cD = 0.55 + push * 0.45; zE = 0.6; xE = 0.5; cE = 0.9; } else { zE = 0.45 + push * 0.22; xE = 0.3; cE = 0.55 + push * 0.45; zD = 0.6; xD = -0.5; cD = 0.9; }
        coxa += 0.12; joel -= 0.25; corpo -= 0.08; yb -= 0.02;
        if (G.estado === 'parada') { zE = zD = 0.95; cE = cD = 1.6; xE = -0.25; xD = 0.25; }   // segurando (reposição, check, lance)
      }
      if (A) {
        if (A.tipo === 'pulo' && A.H || A.tipo === 'lance') {
          const tp = A.tipo === 'lance' ? 0.28 : A.tPulo || 0.28, k = clamp(A.t / tp, 0, 1);
          if (!A.pulou && A.tipo === 'pulo' || A.tipo === 'lance' && A.t < 0.28) { joel = -0.9 * k; coxa = 0.45 * k; corpo = -0.12 * k; yb = -0.085 * k; zE = zD = 0.75; cE = cD = 1.45; xE = -0.1; xD = 0.1; }   // a bola na frente do peito
          else { const u = clamp((A.t - tp) / 0.25, 0, 1); zE = zD = lerp(1.4, 2.8, u); cE = cD = A.solto ? 0.12 : lerp(1.2, 0.3, u); xE = 0.16; xD = -0.16; if (A.solto) { zE = 2.45; cE = 0.6; }   // (o braço sobe por fora do rosto: KB 07)
            if (A.var === 'fade') corpo = 0.32 * u;                       // (8.0.22) as variações: o fadeaway inclina para trás; o gancho sobe um braço só, de lado; de costas, os dois por cima da cabeça
            else if (A.var === 'gancho') { zD = 0.35; xD = A.solto ? -2.9 : lerp(-0.3, -2.7, u); cD = 0.25; zE = 0.7; xE = 0.9; cE = 0.6; }
            else if (A.var === 'costas') { zE = zD = lerp(1.5, 3.55, u); cE = cD = A.solto ? 0.15 : 0.35; corpo = -0.1; } }
        } else if (A.tipo === 'bandeja' || A.tipo === 'enterrada') {
          const tm = tempoEnterrada(A), ar = A.var === 'costas' || A.var === 'pernas';
          if (ar && A.t < tm.pulo) { zE = zD = 0.55; cE = cD = 0.9; xE = 0.2; xD = -0.2; joel = -0.55; coxa = 0.25; corpo = -0.15; yb -= 0.05; if (A.var === 'pernas') { m.pernaE.rotation.z = 0.6; m.pernaD.rotation.z = -0.45; } }   // (8.0.22) a bola passando de mão antes do pulo
          else {
            const u = clamp((A.t - (ar ? tm.pulo - 0.14 : 0)) / 0.3, 0, 1); zD = lerp(0.9, 2.95, u); cD = lerp(1.4, 0.15, u); zE = lerp(0.9, A.tipo === 'enterrada' ? 2.8 : 1.3, u); cE = lerp(1.4, 0.4, u); xD = 0.05; xE = -0.1;
            m.pernaE.rotation.z = 0.9 * u; m.pernaD.rotation.z = -0.25 * u; joel = -0.6 * u;
            if (A.solto && A.tipo === 'enterrada') { zE = zD = 2.95; cE = cD = 0.2; }
            const uu = clamp((A.t - tm.pulo) / Math.max(0.1, tm.solta - tm.pulo), 0, 1);
            if (A.var === 'moinho' && !A.solto) { zD = 1.5 - 4.83 * uu; cD = 0.15; zE = 1.2; }   // o braço dá a volta inteira
            if (A.var === 'giro') giro = Math.PI * 2 * uu * uu * (3 - 2 * uu);   // 360 no ar
          }
        } else if (A.tipo === 'passe') { const u = clamp(A.t / 0.14, 0, 1); zE = zD = lerp(1.0, 1.5, u); cE = cD = lerp(1.6, 0.25, u); xE = -0.3; xD = 0.3; }
        else if (A.tipo === 'roubo') { const u = clamp(A.t / 0.18, 0, 1) * (A.t > 0.3 ? 0.5 : 1); corpo = -0.35 * u; zD = 1.15 * u; cD = 0.2; xD = 0.1; zE = -0.4 * u; coxa = 0.35 * u; joel = -0.5 * u; yb -= 0.06 * u; }
        else if (A.tipo === 'toco' || A.tipo === 'pulo') { zE = zD = 2.9; cE = cD = 0.2; xE = 0.15; xD = -0.15; m.pernaE.rotation.z = 0.15; m.pernaD.rotation.z = -0.1; }
        else if (A.tipo === 'drible') {                                   // (8.0.22) cada drible tem a sua pose
          corpo = -0.15; coxa = 0.2; joel = -0.5; yb -= 0.06; zD = p.mDir ? 0.5 : 0.7; zE = p.mDir ? 0.7 : 0.5; cD = cE = 0.9; const u = clamp(A.t / A.dur, 0, 1);
          if (A.mv === 'pernas') { m.pernaE.rotation.z = 0.55; m.pernaD.rotation.z = -0.45; joel = -0.7; yb -= 0.04; }
          else if (A.mv === 'costas') { const sw = Math.sin(Math.PI * clamp(A.t / 0.36, 0, 1)); if (A.de) zD = 0.5 - 1.2 * sw; else zE = 0.5 - 1.2 * sw; corpo = -0.05; }
          else if (A.mv === 'giro') { giro = A.lado * Math.PI * 2 * u * u * (3 - 2 * u); corpo = -0.25; }
          else if (A.mv === 'hesita') { if (A.t < DRB.hesita.pausa) { corpo = 0.08; joel = -0.15; coxa = 0.05; yb += 0.05; } else { corpo = -0.38; joel = -0.75; coxa = 0.38; } }
          else if (A.mv === 'step') { zE = zD = 0.95; cE = cD = 1.6; xE = -0.25; xD = 0.25; corpo = 0.12; joel = -0.6; coxa = 0.3; }
        }
      }
      if (p.caido > 0) {                                                 // quebrou o tornozelo: sentado no chão, mãos atrás
        m.pernaE.rotation.z = m.pernaD.rotation.z = 1.55; joel = 0; coxa = 0; zE = zD = -0.7; xE = 0.3; xD = -0.3; cE = cD = 0.001; corpo = 0.12; yb = -0.6;
      } else if (p.comemora > 0 && !A) {
        const s = Math.sin(G.t * 9);
        if (p.gesto === 'tres') { zD = 2.85; cD = 0.1; xD = -0.15; zE = 0.3; } else if (p.gesto === 'bracos') { zE = zD = 2.75; xE = 0.5; xD = -0.5; cE = cD = 0.3; } else if (p.gesto === 'toca') { zD = 2.4; xD = -0.3; cD = 0.5; } else { zD = 2.5 + s * 0.12; cD = 1.3 + s * 0.2; xD = -0.2; zE = 0.2; }
      } else if (p.protesta > 0 && !A) { zE = zD = 1.1; xE = 0.55; xD = -0.55; cE = cD = 0.6; }
      else if (p.cintura || (G.estado !== 'jogo' && p.f < 0.25 && !comBola && !A)) {
        if (p.cintura) { xE = 1.12; xD = -1.12; zE = zD = 0.05; cxE = -2.0; cxD = 2.0; cE = cD = 0; cab = -0.25; }
        else { corpo = -0.5; zE = zD = 0.55; cE = cD = 0.25; joel = -0.35; coxa = 0.25; yb -= 0.04; }
      }
      m.pernaE.rotation.z += coxa; m.pernaD.rotation.z += coxa; usarJoelhos(m, joel, joel);
      m.corpo.rotation.z = corpo; m.bracoE.rotation.z = zE; m.bracoD.rotation.z = zD; m.bracoE.rotation.x = xE; m.bracoD.rotation.x = xD;
      if (cxE || cxD) { usarCotovelo(m.bracoE, cxE, 0); usarCotovelo(m.bracoD, cxD, 0); } else { cot(m.bracoE, 0, cE); cot(m.bracoD, 0, cD); }
      usarCabeca(m, cab);
      r.position.set(p.x, Math.max(-0.65, p.y + yb), p.z); r.rotation.y = p.yaw + giro;
    }
    // para onde cada um olha (gira devagar)
    function virar(p, dt) {
      if (p.caido > 0) return;                                            // (8.0.22) caído fica virado para onde caiu
      const B = G.bola, sp = Math.hypot(p.vx, p.vz); let alvo = null;
      if (p.comemora > 0 && p.gesto === 'toca') { const cp = G.jog.filter((q) => q !== p && q.time === p.time && q.comemora > 0 && q.gesto === 'toca').sort((a, b) => dist(a, p) - dist(b, p))[0]; alvo = cp ? Math.atan2(-(cp.z - p.z), cp.x - p.x) : SUL; }
      else if (p.comemora > 0 || G.estado === 'fim') alvo = SUL;
      else if (p.acao && p.acao.H) alvo = Math.atan2(p.acao.H.x === undefined ? 0 : -(0 - p.z), p.acao.H.x - p.x) + (p.acao.yOff || 0);   // (8.0.22) o gancho de lado, o arremesso de costas
      else if (G.atk !== p.time && p.marca && G.estado === 'jogo') { const o = B.dono || p.marca; alvo = Math.atan2(-(o.z - p.z), o.x - p.x); }
      else if (sp > 0.6) alvo = Math.atan2(-p.vz, p.vx);
      else if (B.dono === p) { const H = aroDe(p.time); alvo = Math.atan2(p.z, H.x - p.x); }
      else alvo = Math.atan2(-(B.z - p.z), B.x - p.x);
      p.yaw += angDif(p.yaw, alvo) * Math.min(1, dt * (p.acao ? 14 : 8));
    }
    // (8.0.22) a bola passando de uma mão (de) para a outra: cross = quica na frente; pernas = por baixo, no meio das pernas; costas = por trás da cintura
    function bolaEntre(p, mv, u, de) {
      const B = G.bola, m = p.m; mao(m, de, V); mao(m, !de, V2); const fx = Math.cos(p.yaw), fz = -Math.sin(p.yaw), s2 = Math.sin(Math.PI * u), hy = lerp(V.y, V2.y, u);
      let x = lerp(V.x, V2.x, u), z = lerp(V.z, V2.z, u), y;
      if (mv === 'cross') { x += fx * 0.2 * s2; z += fz * 0.2 * s2; y = R_B + (hy - 0.05 - R_B) * Math.abs(Math.cos(Math.PI * u)); }
      else if (mv === 'pernas') { x = lerp(x, p.x, s2 * 0.85); z = lerp(z, p.z, s2 * 0.85); y = R_B + (hy - R_B) * Math.abs(Math.cos(Math.PI * u)); }
      else { x -= fx * 0.34 * s2; z -= fz * 0.34 * s2; y = lerp(hy, 0.85, s2); }
      B.x = x; B.y = Math.max(R_B, y); B.z = z;
    }
    // a bola na mão (driblando ou segurando)
    function bolaNaMao(p, dt) {
      const B = G.bola, m = p.m, A = p.acao; m.raiz.updateMatrixWorld(true);
      const segura = (A && (A.tipo === 'pulo' && A.H || A.tipo === 'lance' || A.tipo === 'passe' || A.tipo === 'bandeja' || A.tipo === 'enterrada')) || G.estado === 'parada' || G.estado === 'fim';
      if (segura) {
        if (A && (A.tipo === 'bandeja' || A.tipo === 'enterrada')) { const tm = tempoEnterrada(A); if ((A.var === 'costas' || A.var === 'pernas') && A.t < tm.pulo) { bolaEntre(p, A.var, clamp(A.t / tm.pulo, 0, 1), false); return; } mao(m, true, V); B.x = V.x; B.y = V.y + 0.1; B.z = V.z; }
        else if (A && A.var === 'gancho' && A.pulou) { mao(m, true, V); B.x = V.x; B.y = V.y + 0.1; B.z = V.z; }   // (revisor 3D) o gancho: a bola na mão que sobe (no meio das duas ficava no rosto)
        else { mao(m, true, V); mao(m, false, V2); B.x = (V.x + V2.x) / 2; B.z = (V.z + V2.z) / 2; B.y = (V.y + V2.y) / 2 + (A && A.tipo !== 'passe' && A.t > 0.28 ? 0.13 : 0.02); }
        return;
      }
      if (A && A.tipo === 'drible') {                                     // (8.0.22) a bola dos dribles: de uma mão para a outra (pela frente, entre as pernas, pelas costas)
        if (A.mv === 'step') { mao(m, true, V); mao(m, false, V2); B.x = (V.x + V2.x) / 2; B.y = (V.y + V2.y) / 2 + 0.02; B.z = (V.z + V2.z) / 2; return; }
        const u = A.t / 0.36; if (u < 1 && (A.mv === 'cross' || A.mv === 'pernas' || A.mv === 'costas')) { bolaEntre(p, A.mv, u, A.de); B.fase = 0; return; }
      }
      const sp = Math.hypot(p.vx, p.vz), ant = B.fase % 1; B.fase += dt * (1.9 + sp * 0.18); const b = B.fase % 1;
      if (ant < 0.5 && b >= 0.5 && p.eu) som('toque', 0.04);
      mao(m, p.mDir, V); const fw = 0.08; const h = Math.abs(Math.cos(Math.PI * b)), yTop = Math.max(R_B + 0.2, V.y - 0.1);
      B.x = V.x + Math.cos(p.yaw) * fw; B.z = V.z - Math.sin(p.yaw) * fw; B.y = R_B + (yTop - R_B) * h;
    }

    // ================================================================ A CÂMERA (de TV, do lado da quadra; segue a bola)
    function camCena(dt) {
      if (!G || !P.set) return null; const B = G.bola, Q = G.Q, tres = Q.modo === 3, d = Math.min(0.05, dt || 0.016);
      const fx = tres ? clamp(B.x * 0.5, -1.9, 2.1) : clamp(B.x * 0.8, -9.2, 9.2), fz = clamp(B.z * 0.25, -1.6, 1.6);
      P.cx = P.cx == null ? fx : lerp(P.cx, fx, 1 - Math.exp(-d * 2.4)); P.cz = P.cz == null ? fz : lerp(P.cz, fz, 1 - Math.exp(-d * 2));
      let c = P.cC || (P.cC = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 });   // (8.0.21) o mesmo objeto a cada quadro
      c.px = X0 + P.cx; c.py = tres ? 8.2 : 9.6; c.pz = (tres ? 13.8 : 16.6) + P.cz; c.tx = X0 + P.cx + (tres ? 0.4 : 0); c.ty = tres ? 0.3 : 0.4; c.tz = -0.9 + P.cz * 0.5;
      const fx2 = c.tx - c.px, fz2 = c.tz - c.pz, fl = Math.hypot(fx2, fz2) || 1, F = P.camF || (P.camF = { x: 0, z: -1 }); F.x = fx2 / fl; F.z = fz2 / fl;   // (para o joystick andar para onde a tela mostra: sempre a da TV, também durante as cenas)
      if (G.cine) c = cineCam(G.cine);                                    // (8.0.22) a cena
      if (P.shake) { const k = P.shake, cs = P.cS || (P.cS = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 }); cs.px = c.px + (Math.random() - 0.5) * 2 * k; cs.py = c.py + (Math.random() - 0.5) * 2 * k; cs.pz = c.pz + (Math.random() - 0.5) * k; cs.tx = c.tx + (Math.random() - 0.5) * 2.4 * k; cs.ty = c.ty + (Math.random() - 0.5) * 2.4 * k; cs.tz = c.tz; c = cs; }   // (8.0.22) o tremor
      if (!(isFinite(c.px) && isFinite(c.py) && isFinite(c.pz) && isFinite(c.tx) && isFinite(c.ty) && isFinite(c.tz))) c = P.cC;   // (um NaN aqui quebra o uniform do recorte: KB do boliche)
      P.ultCam = c; return c;
    }

    // ================================================================ OS CONTROLES E A HUD
    const U = { jx: 0, jz: 0, corre: false, ev: [], tec: {}, pad: null, joyId: null };
    function css() {
      if (document.getElementById('bqCss')) return; const st = document.createElement('style'); st.id = 'bqCss';
      st.textContent = '#bqHud{position:fixed;inset:0;z-index:13;pointer-events:none;font:700 13px/1.2 var(--font-display,monospace);color:#f4f4ec;user-select:none;-webkit-user-select:none;touch-action:none}'
        + '#bqHud>*{position:absolute}#bqHud .pl{left:50%;top:calc(6px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;align-items:stretch;background:rgba(10,14,22,.9);border:2px solid #3c5a7c;white-space:nowrap}'
        + '#bqHud .pl b{display:flex;align-items:center;gap:6px;padding:4px 10px;font-size:13px}#bqHud .pl b i{font-style:normal;font-size:20px;color:#f2c230;min-width:26px;text-align:center}#bqHud .pl b u{width:8px;height:8px;border-radius:50%;background:transparent;display:inline-block}#bqHud .pl b u.on{background:#f4f4ec}'
        + '#bqHud .pl>span{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px 10px;border-left:2px solid #3c5a7c;border-right:2px solid #3c5a7c;min-width:64px}#bqHud .pl span em{font-style:normal;font-size:17px;color:#e84f3a}#bqHud .pl span small{font-size:10px;color:#c9ced4}'
        + '#bqHud .cr{margin-left:0;font-size:11px;color:#f2c230}#bqHud .pau{left:max(8px,env(safe-area-inset-left,0px));top:calc(6px + env(safe-area-inset-top,0px))}'
        + '#bqHud button{pointer-events:auto;font:700 12px/1.1 var(--font-display,monospace);min-height:44px;min-width:44px;padding:4px 8px;background:rgba(20,32,46,.9);color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer;touch-action:none}'
        + '#bqHud .bts{right:max(12px,env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));display:grid;grid-template-columns:repeat(2,auto);gap:8px;align-items:end;justify-items:end}'
        + '#bqHud .bts button{border-radius:50%;width:64px;height:64px;padding:0;font-size:10px;letter-spacing:.02em}#bqHud .bts .b1{width:80px;height:80px;background:rgba(200,53,43,.92);border-color:#f2c230;font-size:11px}#bqHud .bts .b2{background:rgba(31,90,160,.92)}#bqHud .bts .b3{background:rgba(106,63,160,.92)}#bqHud .bts .b4{background:rgba(40,60,40,.92)}#bqHud .bts .on{outline:3px solid #f4f4ec}'
        + '#bqHud .bts button[hidden]{display:block!important;visibility:hidden}#bqHud .bts button.lg{font-size:8.5px;letter-spacing:0}#bqHud .bts .b1.lg{font-size:9.5px}#bqHud .bts button.xl{font-size:7.5px;letter-spacing:-.02em}'   // (8.0.21) os rótulos longos (ARREMESSAR, INTERCEPTER) cabem no círculo
        + '#bqHud .joy{left:max(16px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));width:124px;height:124px;border-radius:50%;background:rgba(12,20,32,.5);border:2px solid rgba(244,244,236,.35);pointer-events:auto;touch-action:none}#bqHud .joy i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(244,244,236,.75)}'
        + '#bqHud .fol{left:max(16px,env(safe-area-inset-left,0px));bottom:calc(148px + env(safe-area-inset-bottom,0px));width:124px;height:9px;background:#0c1420;border:2px solid #f4f4ec}#bqHud .fol u{display:block;height:100%;background:#4fd08a}#bqHud .fol small{position:absolute;left:0;top:-15px;font-size:10px;color:#c9ced4}'
        + '#bqHud .med{width:16px;height:96px;background:#0c1420;border:2px solid #f4f4ec;display:none}#bqHud .med i{position:absolute;left:0;right:0;background:#4fd08a}#bqHud .med u{position:absolute;left:0;right:0;bottom:0;background:#f2c230}'
        + '#bqHud .fx{left:50%;top:calc(25% + env(safe-area-inset-top,0px));transform:translateX(-50%);font:700 30px/1.1 var(--font-display,monospace);color:#f2c230;text-shadow:0 3px 0 #000,0 -2px 0 #000,2px 0 0 #000,-2px 0 0 #000;white-space:nowrap;opacity:0;transition:opacity .15s}'
        + '#bqHud .dica{left:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:min(52vw,420px);text-align:center;font-size:11px;background:rgba(10,14,22,.78);padding:4px 8px;border:1px solid #3c5a7c}'
        + '@media (max-height:420px){#bqHud .bts button{width:56px;height:56px}#bqHud .bts .b1{width:70px;height:70px}#bqHud .joy{width:108px;height:108px}#bqHud .fol{bottom:calc(130px + env(safe-area-inset-bottom,0px));width:108px}#bqHud .fx{font-size:24px}#bqHud .dica{max-width:40vw;font-size:10px}}'
        + '@media (max-width:700px){#bqHud .pl b{padding:3px 6px;font-size:11px}#bqHud .pl b i{font-size:17px}#bqHud .dica{display:none}}';
      // (8.0.22) as tarjas da cena, o clarão, a faixa que pula, a faixa pequena, o balão com a ponta, a tela de toque da mira e a barra de força
      st.textContent += '#bqHud .lb{left:0;right:0;height:calc(7 * var(--avh,1vh));background:#000;display:none}#bqHud .lb.t{top:0}#bqHud .lb.b{bottom:0}#bqHud.cine .lb{display:block}'
        + '#bqHud .flash{left:0;top:0;right:0;bottom:0;opacity:0;pointer-events:none}@keyframes bqFlash{0%{opacity:var(--op,.5)}100%{opacity:0}}'
        + '#bqHud .fx.big{font-size:44px;letter-spacing:.02em;text-shadow:0 4px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 0 18px rgba(255,200,40,.55)}'
        + '@keyframes bqPop{0%{transform:translateX(-50%) scale(2.1) rotate(-8deg);opacity:0}22%{transform:translateX(-50%) scale(.9) rotate(3deg);opacity:1}40%{transform:translateX(-50%) scale(1.08) rotate(-2deg);opacity:1}60%,100%{transform:translateX(-50%) scale(1) rotate(-2deg);opacity:1}}'
        + '@keyframes bqPopP{0%{transform:translateX(-50%) scale(1.5);opacity:0}30%{transform:translateX(-50%) scale(.96);opacity:1}100%{transform:translateX(-50%) scale(1);opacity:1}}'
        + '#bqHud .fx2{left:50%;top:calc(25% + 66px + env(safe-area-inset-top,0px));transform:translateX(-50%);font:700 16px/1.1 var(--font-display,monospace);color:#f4f4ec;text-shadow:0 2px 0 #000,0 -2px 0 #000,2px 0 0 #000,-2px 0 0 #000;white-space:nowrap;opacity:0}'
        + '@keyframes bqPop2{0%{transform:translateX(-50%) translateY(10px);opacity:0}15%{transform:translateX(-50%) translateY(0);opacity:1}75%{transform:translateX(-50%);opacity:1}100%{transform:translateX(-50%) translateY(-6px);opacity:0}}'
        + '#bqHud .bal{left:0;top:0;max-width:min(190px,44vw);box-sizing:border-box;padding:3px 6px 4px;background:#fff;color:#111;font:700 10px/1.25 var(--font-display,monospace);box-shadow:0 -2px 0 #111,0 2px 0 #111,-2px 0 0 #111,2px 0 0 #111,0 4px 0 rgba(0,0,0,.28);display:none;will-change:transform}'
        + '#bqHud .bal b{display:block;font-size:8px;letter-spacing:.06em;text-transform:uppercase;color:#5a4a1a}#bqHud .bal span{display:block}'
        + '#bqHud .cau{left:0;top:0;width:12px;height:40px;display:none;transform-origin:50% 0;filter:drop-shadow(2px 0 0 #111) drop-shadow(-2px 0 0 #111);will-change:transform}#bqHud .cau i{position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;clip-path:polygon(0 0,100% 0,50% 100%)}'
        + '#bqHud .toque{left:0;top:0;right:0;bottom:0;pointer-events:auto;display:none;touch-action:none}#bqHud.mira .toque{display:block}'
        + '#bqHud .tag{left:0;top:0;display:none;padding:2px 6px;background:#f2c230;color:#111;font:700 11px/1.2 var(--font-display,monospace);box-shadow:0 0 0 2px #111;white-space:nowrap;will-change:transform}#bqHud.mira .tag{display:block}#bqHud .tag:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#f2c230;border-bottom:0}'
        + '#bqHud .med u{background:linear-gradient(0deg,#4fd08a,#f2c230 55%,#e84f3a);background-size:100% 96px;background-position:bottom}#bqHud .med i{display:none;height:3px;left:-5px;right:-5px;background:#f4f4ec;box-shadow:0 0 0 1px #000}'
        + '#bqHud .med s{position:absolute;left:22px;top:-2px;white-space:nowrap;text-decoration:none;font-size:11px;color:#f4f4ec;text-shadow:0 2px 0 #000,2px 0 0 #000,-2px 0 0 #000,0 -2px 0 #000}'
        + '#bqHud.cine .fx{top:auto;bottom:calc(calc(7 * var(--avh,1vh)) + 14px)}#bqHud.cine .fx2{top:auto;bottom:calc(calc(7 * var(--avh,1vh)) + 66px)}#bqHud.cine .joy,#bqHud.cine .bts,#bqHud.cine .dica,#bqHud.cine .fol{opacity:.25}'   // (revisor 3D) a faixa no meio tapava o rosto, a bola e o aro da cena
        + '@media (max-height:420px){#bqHud .fx.big{font-size:32px}#bqHud .fx2{font-size:13px;top:calc(25% + 50px)}}';
      st.textContent += '.bqJogo #cdCtl,.bqJogo #cdArrasto,.bqJogo #cdCelular,.bqJogo #cdMapa,.bqJogo #cdHud,.bqJogo #cdEsq,.bqJogo #cdSeta,.bqJogo #cdPausa,.bqJogo #cdAviso,.bqJogo #hud,.bqJogo #mtHud{display:none!important}';
      document.head.appendChild(st);
    }
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    function abrirHud() {
      css(); fecharHud();
      const h = el('div'); h.id = 'bqHud';
      const pl = el('div', 'pl'); pl.innerHTML = '<b><u></u><span class="n0"></span><i class="p0">0</i></b><span><em class="tm">0:00</em><small class="cr"></small></span><b><i class="p1">0</i><span class="n1"></span><u></u></b>';
      const pau = el('button', 'pau', 'II'), bts = el('div', 'bts'), joy = el('div', 'joy'), fol = el('div', 'fol'), med = el('div', 'med'), fx = el('div', 'fx'), dica = el('div', 'dica', T(ctrlTx()));
      const tag = el('div', 'tag'), toque = el('div', 'toque'), lbT = el('div', 'lb t'), lbB = el('div', 'lb b'), flashE = el('div', 'flash'), fx2 = el('div', 'fx2'), bal = el('div', 'bal'), cau = el('div', 'cau');   // (8.0.22)
      bal.innerHTML = '<b></b><span></span>'; cau.innerHTML = '<i></i>';
      pau.setAttribute('aria-label', T(TX.pausaTit)); joy.setAttribute('role', 'application'); joy.setAttribute('aria-label', T(TX.joyRot));   // (8.0.21) leitores de tela
      joy.innerHTML = '<i></i>'; fol.innerHTML = '<small></small><u></u>'; med.innerHTML = '<u></u><i></i><s></s>'; fol.querySelector('small').textContent = T(TX.folego);
      const b3 = el('button', 'b3'), b4 = el('button', 'b4', T(TX.bCor)), b2 = el('button', 'b2'), b1 = el('button', 'b1');
      for (const b of [b3, b4, b2, b1]) { b.type = 'button'; bts.appendChild(b); }
      const H = { h, pl, n0: pl.querySelector('.n0'), n1: pl.querySelector('.n1'), p0: pl.querySelector('.p0'), p1: pl.querySelector('.p1'), tm: pl.querySelector('.tm'), cr: pl.querySelector('.cr'), u0: pl.querySelectorAll('u')[0], u1: pl.querySelectorAll('u')[1], b1, b2, b3, b4, joy, knob: joy.firstChild, fol: fol.querySelector('u'), med, mU: med.querySelector('u'), mI: med.querySelector('i'), fx, dica, cache: {}, toque, flash: flashE, fx2, bal, balN: bal.querySelector('b'), balT: bal.querySelector('span'), cau, mS: med.querySelector('s'), tag };
      H.n0.textContent = G.nomes[0]; H.n1.textContent = G.nomes[1];
      const segura = (b, on, off) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } on(); b.classList.add('on'); }); const up = (e) => { e.preventDefault(); b.classList.remove('on'); if (off) off(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', (e) => e.preventDefault()); };
      segura(b1, () => U.ev.push('a1d'), () => U.ev.push('a1u')); segura(b2, () => U.ev.push('a2')); segura(b3, () => U.ev.push('dri')); segura(b4, () => { U.corre = true; U.correDedo = true; }, () => { U.corre = false; U.correDedo = false; });
      pau.addEventListener('click', () => U.ev.push('pausa'));
      const mover = (e) => { const r = joy.getBoundingClientRect(), R = r.width / 2; let dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } U.jx = dx; U.jz = dy; H.knob.style.transform = 'translate(' + (dx * R * 0.6) + 'px,' + (dy * R * 0.6) + 'px)'; };
      const solta = (e) => { if (e && e.pointerId !== U.joyId) return; U.jx = U.jz = 0; U.joyId = null; H.knob.style.transform = ''; };
      joy.addEventListener('pointerdown', (e) => { e.preventDefault(); U.joyId = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } mover(e); });
      joy.addEventListener('pointermove', (e) => { if (e.pointerId === U.joyId) mover(e); }); joy.addEventListener('pointerup', solta); joy.addEventListener('pointercancel', solta);
      toque.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = h.getBoundingClientRect(); U.toque = { x: e.clientX - r.left, y: e.clientY - r.top }; U.ev.push('toque'); });   // (8.0.22) tocar no companheiro na mira do passe
      for (const x of [toque, lbT, lbB, flashE, pl, pau, bts, joy, fol, med, fx, fx2, dica, tag, cau, bal]) h.appendChild(x);
      C.raiz().appendChild(h); P.hud = H;
      P.kd = (e) => { if (!e.isTrusted || document.getElementById('mtCard')) return;   /* (8.0.21) o Escape de mentira do controle (jogo.js) não pausa */ const k = (e.key || '').toLowerCase(); if (e.repeat) return;
        if (k === 'j') U.ev.push('a1d'); else if (k === 'k' || k === ' ') U.ev.push('a2'); else if (k === 'l') U.ev.push('dri'); else if (k === 'shift') U.corre = true; else if (k === 'escape') U.ev.push('pausa'); else U.tec[k] = true;
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) >= 0) e.preventDefault(); };
      P.ku = (e) => { if (!e.isTrusted) return; const k = (e.key || '').toLowerCase(); if (k === 'j') U.ev.push('a1u'); else if (k === 'shift') U.corre = false; else U.tec[k] = false; };
      window.addEventListener('keydown', P.kd); window.addEventListener('keyup', P.ku);
      P.blur = () => { U.tec = {}; if (!U.correDedo) U.corre = false; U.jx = U.jz = 0; U.joyId = null; if (P.hud) P.hud.knob.style.transform = ''; };   // (8.0.21) perdeu o foco: nada de tecla presa
      P.vis = () => { if (document.hidden) { P.blur(); if (!document.getElementById('mtCard')) U.ev.push('pausa'); } };   // (8.0.21) o app foi para o fundo: pausa
      window.addEventListener('blur', P.blur); document.addEventListener('visibilitychange', P.vis);
      clearTimeout(P.tDica); P.tDica = setTimeout(() => { if (P.hud === H) H.dica.style.display = 'none'; }, 9000);
    }
    // (8.0.21) a dica de controles: toque ou teclado; e as dicas da partida no mesmo lugar, por 5 s
    const ctrlTx = () => { try { return matchMedia('(pointer:coarse)').matches ? TX.ctrlToque : TX.ctrl; } catch (e) { return TX.ctrl; } };
    function mostrarDica(k) { const H = P.hud; if (!H) return; H.dica.textContent = T(k); H.dica.style.display = ''; clearTimeout(P.tDica); P.tDica = setTimeout(() => { if (P.hud === H) H.dica.style.display = 'none'; }, 5000); }
    function fecharHud() { clearTimeout(P.tDica); const H = P.hud; P.hud = null; P.bal = null; P.medRes = null; if (H) H.h.remove(); if (P.kd) { window.removeEventListener('keydown', P.kd); window.removeEventListener('keyup', P.ku); P.kd = P.ku = null; } if (P.blur) { window.removeEventListener('blur', P.blur); document.removeEventListener('visibilitychange', P.vis); P.blur = P.vis = null; } U.ev = []; U.tec = {}; U.jx = U.jz = 0; U.wx = U.wz = 0; U.corre = false; }
    // o controle (gamepad): X = ação 1, A = ação 2, B = drible, RB/RT = correr, Start = pausa
    function lerControle() {
      let gp = null; try { const L = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of L) if (g && g.connected) { gp = g; break; } } catch (e) { gp = null; } if (!gp) return;
      const bt = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), ant = U.pad || {}, nov = { x: bt(2), a: bt(0), b: bt(1), st: bt(9) };
      if (nov.x && !ant.x) U.ev.push('a1d'); if (!nov.x && ant.x) U.ev.push('a1u'); if (nov.a && !ant.a) U.ev.push('a2'); if (nov.b && !ant.b) U.ev.push('dri'); if (nov.st && !ant.st) U.ev.push('pausa');
      U.pad = nov; const ax = gp.axes[0] || 0, az = gp.axes[1] || 0; if (Math.hypot(ax, az) > 0.18) { U.padJ = true; U.jx = ax; U.jz = az; } else if (U.padJ) { U.padJ = false; U.jx = U.jz = 0; }
      U.cPad = bt(5) || bt(7);
    }
    // o que os botões fazem agora
    function contexto() {
      const e = G.eu, B = G.bola; if (!e) return 'nada';
      if (G.estado === 'parada' && G.parada && G.parada.tipo === 'lance' && G.lances && G.lances.p === e) return 'lance';
      if (G.estado === 'parada' && G.parada && G.parada.tipo === 'inicio') return 'inicio';
      if (B.dono === e) return 'bola'; if (G.atk === e.time) return 'ataque'; return 'defesa';
    }
    function pintarHud(dt) {
      const H = P.hud; if (!H || !G) return; prepTela(); const c = H.cache, t = Math.max(0, Math.ceil(G.tempo)), tm = Math.floor(t / 60) + ':' + ((t % 60) < 10 ? '0' : '') + (t % 60);
      if (c.p0 !== G.pts[0]) { c.p0 = G.pts[0]; H.p0.textContent = G.pts[0]; } if (c.p1 !== G.pts[1]) { c.p1 = G.pts[1]; H.p1.textContent = G.pts[1]; }
      if (c.tm !== tm) { c.tm = tm; H.tm.textContent = tm; }
      const cr = (G.Q.modo === 3 ? fmt(T(TX.ate), G.alvo) + ' · ' : T(G.periodo > 1 ? TX.tempo2 : TX.tempo1) + ' · ') + Math.max(0, Math.ceil(G.cron)); if (c.cr !== cr) { c.cr = cr; H.cr.textContent = cr; }
      if (c.atk !== G.atk) { c.atk = G.atk; H.u0.classList.toggle('on', G.atk === 0); H.u1.classList.toggle('on', G.atk === 1); }
      const ctx = contexto();
      if (c.ctx !== ctx) { c.ctx = ctx; const L = { bola: [TX.bArr, TX.bPas, TX.bDri], ataque: [TX.bPed, TX.bPul, null], defesa: [TX.bRou, TX.bToco, null], lance: [TX.bArr, null, null], inicio: [null, TX.bSalto, null], nada: [null, null, null] }[ctx];
        H.b1.textContent = L[0] ? T(L[0]) : ''; H.b1.hidden = !L[0]; H.b2.textContent = L[1] ? T(L[1]) : ''; H.b2.hidden = !L[1]; H.b3.textContent = L[2] ? T(L[2]) : ''; H.b3.hidden = !L[2]; for (const b of [H.b1, H.b2, H.b3]) { const n = b.textContent.length; b.classList.toggle('lg', n > 8 && n <= 10); b.classList.toggle('xl', n > 10); } }
      if (G.eu) { const f = Math.round(G.eu.f * 100); if (c.f !== f) { c.f = f; H.fol.style.width = f + '%'; H.fol.style.background = f < 25 ? '#e84f3a' : f < 55 ? '#f2c230' : '#4fd08a'; } }
      // (8.0.22) A BARRA DE FORÇA do arremesso, ao lado do jogador: enche enquanto segura; a força certa depende da distância (não aparece
      //   antes: depois de soltar, um risco branco mostra onde era e o texto diz se foi forte, fraco ou na medida)
      const A = G.eu && G.eu.acao, carrega = !!(A && (A.tipo === 'pulo' && A.H || A.tipo === 'lance') && !A.solto), MR = P.medRes;
      if (MR) MR.t -= dt;
      const mostra = carrega || !!(MR && MR.t > 0);
      if (c.med !== mostra) { c.med = mostra; H.med.style.display = mostra ? 'block' : 'none'; }
      if (mostra && G.eu) {
        H.mU.style.height = clamp((carrega ? A.med : MR.med) / 1.12, 0, 1) * 100 + '%';
        if (carrega) { if (c.mRes) { c.mRes = false; H.mI.style.display = 'none'; H.mS.textContent = ''; } }
        else if (!c.mRes) { c.mRes = true; H.mI.style.display = 'block'; H.mI.style.bottom = clamp(MR.alvo / 1.12, 0, 1) * 100 + '%'; H.mS.textContent = T(MR.k); H.mS.style.color = MR.cor; }
        const e = G.eu, cm = P.ultCam, fx = cm ? cm.tx - cm.px : 0, fz = cm ? cm.tz - cm.pz : -1, fl = Math.hypot(fx, fz) || 1, s0 = tela(e.x - fz / fl * 0.6, 1.0, e.z + fx / fl * 0.6); if (s0) { const R = P.rc; H.med.style.left = clamp(Math.round(s0.x - 8), 10, (R.W || R.w) - 40) + 'px'; H.med.style.top = clamp(Math.round(s0.y - 50), 58, (R.H || R.h) - 160) + 'px'; }   // (revisor 3D) ao lado do jogador, para a direita da câmera (de perto ficava na perna)
      }
      // a faixa da jogada
      const ev = G.ev[0]; if (ev) { if (ev.t === 0) { H.fx.textContent = T(ev.k); H.fx.style.color = ev.cor; H.fx.classList.toggle('big', ev.big); H.fx.style.animation = 'none'; void H.fx.offsetWidth; H.fx.style.opacity = '1'; H.fx.style.animation = (ev.big ? 'bqPop .7s' : 'bqPopP .35s') + ' ease-out forwards'; } ev.t += dt; if (ev.t > (ev.big ? 1.7 : 1.3)) { G.ev.shift(); H.fx.style.animation = 'none'; H.fx.style.opacity = '0'; } }   // (8.0.22) a faixa pula na tela; a grande, mais
      tickBalao(dt);
      if (G.mira && G.mira.q && G.mira.q.m) { const q = G.mira.q; if (c.tagQ !== q) { c.tagQ = q; H.tag.textContent = q.nome; c.tagW = H.tag.offsetWidth; } const s0 = tela(q.x, q.y + 2.95 * (q.m.raiz.scale.y || 1), q.z); if (s0) H.tag.style.transform = 'translate(' + Math.round(s0.x - (c.tagW || 40) / 2) + 'px,' + Math.round(s0.y - 26) + 'px)'; }   // (8.0.22) o nome de quem vai receber
    }
    async function pausa() {
      if (G.pausado || !C.card) return; G.pausado = true; let r = 0;
      try { r = await C.card({ tit: T(TX.pausaTit), txt: T(ctrlTx()), ops: [{ t: T(TX.continuar), pri: true }, { t: T(TX.abandonar), sub: T(TX.abandonarS) }] }); } catch (e) { r = 0; }
      if (!G) return; G.pausado = false; if (r === 1) { G.abandonou = true; acabar(true); }
    }
    // o jogador: o joystick move, os botões fazem o que o contexto manda
    function controleEu(p, dt) {
      const B = G.bola, ctx = contexto(); let jx = U.jx, jz = U.jz; const tc = U.tec;
      if (B.dono === p && G.estado === 'jogo') { if (G.Q.modo === 3 && G.limpar[p.time] && !G.dLimpar) { G.dLimpar = true; mostrarDica(TX.dicaLimpar); } else if (!G.dArr && !G.limpar[p.time]) { G.dArr = true; mostrarDica(TX.dicaArr); } }   // (8.0.21) as duas dicas, uma vez por partida
      if (tc.a || tc.arrowleft) jx = -1; if (tc.d || tc.arrowright) jx = 1; if (tc.w || tc.arrowup) jz = -1; if (tc.s || tc.arrowdown) jz = 1;
      const jl = Math.hypot(jx, jz); if (jl > 1) { jx /= jl; jz /= jl; }
      { const f = P.camF || { x: 0, z: -1 }, rx = -f.z, rz = f.x, wx = rx * jx - f.x * jz, wz = rz * jx - f.z * jz; jx = wx; jz = wz; U.wx = jx; U.wz = jz; }   // da tela para a quadra ((8.0.21) U.wx/U.wz: o anel do passe usa a mesma direção, com o teclado também)
      if (G.mira) { const Mi = G.mira; Mi.tr += G.dtR || 0.016;           // (8.0.22) a mira do passe: o joystick troca o alvo; demorou, passa
        if (B.dono !== p || G.estado !== 'jogo' || (p.acao && p.acao.tipo !== 'drible')) fecharMira();
        else { if (jl > 0.35) { const q = alvoPasse(p, jx, jz); if (q) Mi.q = q; } if (Mi.tr > 2.6) confirmarMira(p); } }
      if (U.ev.length) for (const e of U.ev.splice(0)) {   // (8.0.21) sem array novo nos quadros sem toque
        if (e === 'pausa') { pausa(); continue; }
        if (G.estado === 'fim' || p.caido > 0) continue;
        if (ctx === 'lance') { if (e === 'a1d' && B.dono === p && !p.acao && p.prontoLance <= 0) comecarArremesso(p, 'lance'); else if (e === 'a1u' && p.acao && p.acao.tipo === 'lance' && !p.acao.solto) { p.acao.q = qualidade(p.acao); p.acao.tS = p.acao.t; soltarArremesso(p); } continue; }
        if (ctx === 'inicio') { if (e === 'a2' || e === 'a1d') pular(p, 0.55 + p.b.sal * 0.05); continue; }
        if (G.estado !== 'jogo') continue;
        if (e === 'a1d') {
          if (ctx === 'bola') { if (G.mira) fecharMira(); const H = aroDe(p.time), d = deAro(p, H); if (d < 2.4) comecarArremesso(p, p.f > 0.12 ? 'enterrada' : 'bandeja'); else comecarArremesso(p, 'pulo'); }   // (8.0.22, pedido do Herick) embaixo do aro = enterrada
          else if (ctx === 'ataque') { G.pedido = { t: 1.6 }; som('clique'); }
          else if (ctx === 'defesa') roubar(p);
        } else if (e === 'a1u') { const A = p.acao; if (A && A.tipo === 'pulo' && A.H && !A.solto) { A.q = qualidade(A); soltarArremesso(p); } }
        else if (e === 'a2') { if (ctx === 'bola') { if (G.mira) confirmarMira(p); else abrirMira(p, jx, jz); } else { const df = G.atk !== p.time; if (pular(p, df ? 0.48 + p.b.sal * 0.056 : 0.4 + p.b.sal * 0.05) && p.acao) p.acao.tipo = df ? 'toco' : 'pulo'; } }   // (8.0.22) o pulo do toco um pouco mais alto
        else if (e === 'dri') { if (ctx === 'bola') { if (G.mira) fecharMira(); driblar(p, jx, jz); } }
        else if (e === 'toque' && G.mira && U.toque) { let mq = null, md = 110; for (const q of G.jog) { if (q.time !== p.time || q === p || q.caido > 0) continue; const s0 = tela(q.x, 1.0, q.z); if (!s0) continue; const d = Math.hypot(s0.x - U.toque.x, s0.y - U.toque.y); if (d < md) { md = d; mq = q; } } if (mq) { G.mira.q = mq; confirmarMira(p); } }
      }
      if (p.acao && (p.acao.tipo === 'bandeja' || p.acao.tipo === 'enterrada')) return;   // (revisor 3D) o avancarArremesso já anda com ele: o mover somava a velocidade de novo (passava para trás da tabela)
      if (p.acao && p.acao.tipo !== 'drible' && p.acao.tipo !== 'pulo' && p.acao.tipo !== 'toco') { mover(p, 0, 0, dt, false); return; }
      if (p.acao && (p.acao.tipo === 'drible')) { mover(p, p.vx, p.vz, dt, true); return; }
      if (G.estado !== 'jogo') { if (G.parada && G.parada.rep === p) andarPara(p, G.parada.x, G.parada.z, dt, 1, false); else if (G.parada && G.parada.tipo === 'lance') { if (G.lances && G.lances.p !== p) andarPara(p, p.alvo.x, p.alvo.z, dt, 0.8); } else mover(p, jx * velDe(p, false), jz * velDe(p, false), dt, false); return; }
      if (jl < 0.2 && B.estado === 'passe' && B.alvo === p && B.px != null && Math.hypot(B.px - p.x, B.pz - p.z) > 0.35) { andarPara(p, B.px, B.pz, dt, 0.8, false); return; }   // (8.0.23) parado esperando o passe: dá o passo até a bola
      const corre = U.corre || U.cPad, v = velDe(p, corre); mover(p, jx * v, jz * v, dt, corre && jl > 0.2);
      // pisou fora com a bola
      const Q = G.Q; if (B.dono === p && (p.x < Q.x0 - 0.05 || p.x > Q.x1 + 0.05 || Math.abs(p.z) > Q.z1 + 0.05)) bolaFora(p);
    }
    function qualidade(A) { A.erroF = A.med - A.alvoMed; const d = Math.abs(A.erroF); return d <= A.janela ? 1 : d <= A.janela * 2.4 ? 0 : -1; }   // (8.0.22) a força (o soltarArremesso usa o erroF)
    // (8.0.22, pedido do Herick) A MIRA DO PASSE: PASSAR deixa o tempo bem devagar e mostra a seta em cima de quem vai receber (e o anel
    //   embaixo); o joystick troca, tocar no companheiro passa para ele, PASSAR de novo confirma. Sem força: o passe é assistido.
    function abrirMira(p, jx, jz) { const q = alvoPasse(p, jx, jz); if (!q) return; G.mira = { tr: 0, q }; if (P.hud) P.hud.h.classList.add('mira'); som('clique'); if (!G.dPasse) { G.dPasse = true; mostrarDica(TX.dicaPasse); } }
    function fecharMira() { G.mira = null; if (P.hud) P.hud.h.classList.remove('mira'); }
    function confirmarMira(p) { const q = G.mira && G.mira.q; fecharMira(); if (q && G.bola.dono === p && !(p.acao && p.acao.tipo !== 'drible')) { if (p.acao) p.acao = null; passar(p, q); } }
    function alvoPasse(p, jx, jz) {
      const jl = Math.hypot(jx, jz); let best = null, bv = -9, um = null;   // (8.0.21) sem filter: o anel chama a cada quadro
      for (const q of G.jog) { if (q.time !== p.time || q === p || q.caido > 0) continue; if (!um) um = q; if (jl < 0.3) continue; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1, cs = (dx * jx + dz * jz) / (d * jl); const v = cs * 2 - d * 0.05; if (v > bv) { bv = v; best = q; } }
      if (!um) return null; if (jl < 0.3) { const b = melhorPasse(p); return b ? b.q : um; }
      return best;
    }

    // ================================================================ O QUADRO (chamado pelo metropole.js a cada quadro, via lazerMetro.tick)
    function tick(dt) {
      if (!G || !P.set) return; dt = Math.min(0.05, dt || 0.016);
      if (G.pausado || document.getElementById('mtCard')) { for (const p of G.jog) pose(p, 0); return; }
      // (8.0.22) a câmera lenta: a cena manda (G.cine.esc); a mira do passe deixa o jogo quase parado; volta ao normal suave
      const dtR = dt, eA = G.cine ? G.cine.esc : G.mira ? 0.2 : 1; G.esc += (eA - G.esc) * Math.min(1, dtR * (eA < G.esc ? 16 : 7)); if (Math.abs(G.esc - eA) < 0.01) G.esc = eA; dt = dtR * G.esc; G.dtR = dtR;
      if (G.cine) cineTick(dt, dtR);
      fxTick(dt, dtR);
      G.t += dt; lerControle();
      const B = G.bola;
      // os relógios (o de jogo e o da posse) só andam com a bola viva
      if (G.estado === 'jogo' && G.vivo && !G.fim) {
        if (!G.morteSubita) G.tempo = Math.max(0, G.tempo - dt); if (B.estado === 'mao' || B.estado === 'passe') G.cron -= dt;   // (8.0.21) na morte súbita o relógio de jogo fica parado e o da posse continua
        if (G.tempo <= 60 && !G.ultimoMin && (G.periodo === G.nPer)) { G.ultimoMin = true; faixaEv(TX.eUltimo, '#f2c230'); }
        if (G.tempo <= 0 && !G.morteSubita) { if (!(B.estado === 'ar' && B.arr)) fimDoTempo(); }   // (8.0.21) a bola no ar quando o tempo acaba ainda vale (e a falta nela é cobrada): só termina quando ela cai
        else if (G.cron <= 0 && (B.estado === 'mao' || B.estado === 'passe')) { faixaEv(G.Q.modo === 3 ? TX.eEstouro3 : TX.eEstouro, '#e84f3a'); som('apito', 0.3); parar(G.Q.modo === 3 ? 'check' : 'repor', { time: 1 - G.atk, x: B.x, z: B.z, lateral: true }); }
      }
      // a falta no arremesso: cobrada quando a bola termina (cesta = "e mais um"; erro = os lances do arremesso)
      if (B.arr && B.arr.falta && !B.arr.faltaFeita && G.estado === 'jogo') {
        const A = B.arr; if (A.contou) { A.faltaFeita = true; marcarFalta(A.falta, A.p, 1, false); }
        else if ((A.tocou && B.y < 2.4 && B.vy < 0) || B.estado === 'solta' || B.y < 1.0) { A.faltaFeita = true; marcarFalta(A.falta, A.p, A.pts, false); }
      }
      if (G.estado === 'parada' && G.parada) tickParada(dt);
      marcarPerseguidores();
      for (const p of G.jog) {
        p.lento = Math.max(0, p.lento - dt); p.caido = Math.max(0, p.caido - dt); p.comemora = Math.max(0, (p.comemora || 0) - dt); p.protesta = Math.max(0, (p.protesta || 0) - dt); p.tCross = Math.max(0, (p.tCross || 0) - dt); p.espaco = Math.max(0, (p.espaco || 0) - dt); p.exposto = Math.max(0, (p.exposto || 0) - dt);
        if (B.dono === p) p.tBola += dt;
        avancarAcao(p, dt);
        if (G.estado === 'jogo') { if (p.eu) controleEu(p, dt); else if (B.dono === p) iaComBola(p, dt); else posicionar(p, dt); }
        else if (G.estado === 'parada' && p.eu) controleEu(p, dt);
        else if (G.estado === 'fim') mover(p, 0, 0, dt, false);
        gravidade(p, dt);
        // rebote da IA: a bola descendo perto e no alto = pula
        if (!p.eu && !p.acao && p.y === 0 && (B.estado === 'solta' || B.estado === 'ar') && B.vy < 0 && B.y > 1.9 && B.y < 3.3 && Math.hypot(p.x - B.x, p.z - B.z) < 0.9 && Math.random() < 0.25) pular(p, 0.3 + p.b.sal * 0.04);
        if (p.f < 0.25 && G.t - (p.tCans || -99) > 25) { p.tCans = G.t; falar(p, 'cansado'); }
        virar(p, dt);
      }
      if (G.estado === 'jogo' || G.estado === 'parada') separar();   // (8.0.23, revisor) também na reposição, no check e no lance livre
      if (G.estado === 'jogo' && B.estado === 'mao' && B.dono && !B.dono.eu && !(B.saiDe > 0)) {   // (8.0.22, revisor) a IA com a bola fora da linha também perde a bola (antes só o jogador)
        const h = B.dono, Q = G.Q, fora = h.x < Q.x0 - 0.05 || h.x > Q.x1 + 0.05 || Math.abs(h.z) > Q.z1 + 0.05; h.tFora = fora ? (h.tFora || 0) + dt : 0; if (h.tFora > 0.25) { h.tFora = 0; bolaFora(h); }
      }
      fisicaBola(dt);
      if (B.estado === 'ar' && B.arr && B.arr.voo && !B.arr.vooIni && B.vy < 0.8) { B.arr.vooIni = true; cine('voo', { H: B.arr.H, esc: 0.3, dur: 3, durR: 3.4 }); }   // (8.0.22) a bola de 3 caindo, devagar
      if (G.Q.modo === 3 && G.estado === 'jogo' && B.estado === 'mao' && B.dono && G.limpar[B.dono.time] && deAro(B.dono, aroDe(B.dono.time)) > R_3 + 0.2) G.limpar[B.dono.time] = false;
      if (G.pedido) { G.pedido.t -= dt; if (G.pedido.t <= 0) G.pedido = null; }
      // os bonecos, a bola, a rede, a torcida e os anéis do chão
      for (const p of G.jog) pose(p, dt);
      if (B.estado === 'mao' && B.dono) bolaNaMao(B.dono, dt);
      if (P.bola) { P.bola.position.set(B.x, B.y, B.z); if (B.estado !== 'mao') { P.bola.rotation.x += B.vz * dt * 4; P.bola.rotation.z -= B.vx * dt * 4; } P.sombra.position.set(B.x, 0.012, B.z); const k = clamp(1 - B.y * 0.12, 0.4, 1); P.sombra.scale.set(k, k, k); }
      for (const r of P.redes) { if (r.t < 1) { r.t += dt; const s = 1 + Math.sin(r.t * 22) * 0.18 * (1 - r.t); r.m.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); } else r.m.scale.set(1, 1, 1); }
      tickTorcida(dt);
      const e = G.eu, An = P.aneis;
      if (An.eu) { An.eu.visible = !!e; if (e) An.eu.position.set(e.x, 0.015, e.z); }
      if (An.alvo) { const vis = !!(e && B.dono === e && G.estado === 'jogo'); An.alvo.visible = vis; if (vis) { const q = G.mira ? G.mira.q : alvoPasse(e, U.wx || 0, U.wz || 0); if (q) { An.alvo.position.set(q.x, 0.016, q.z); const k = G.mira ? 1.3 + Math.sin(G.tReal * 9) * 0.1 : 1; An.alvo.scale.set(k, k, k); } else An.alvo.visible = false; } }
      G.tReal = (G.tReal || 0) + dtR;
      if (P.seta) { const q = G.mira && G.mira.q; P.seta.visible = !!(q && q.m); if (q && q.m) { P.seta.position.set(q.x, 2.3 * (q.m.raiz.scale.y || 1) + q.y + 0.12 + Math.abs(Math.sin(G.tReal * 5)) * 0.14, q.z); P.seta.rotation.y += dtR * 3; } }   // (8.0.22) a seta da mira do passe
      if (An.marca) { const vis = !!(e && G.atk !== e.time && e.marca && G.estado === 'jogo'); An.marca.visible = vis; if (vis) An.marca.position.set(e.marca.x, 0.014, e.marca.z); }
      try { if (typeof ajustarSombras === 'function') ajustarSombras(); } catch (er) { /* ok */ }
      pintarHud(dtR); if ((G.tPl = (G.tPl || 0) + dt) > 0.25) { G.tPl = 0; pintarPlacar(); }
      // o ponto da vitória (3x3)
      if (G.Q.modo === 3 && G.alvo) for (let t = 0; t < 2; t++) if (!G.pontoFinal[t] && G.pts[t] >= G.alvo - 2) { G.pontoFinal[t] = true; faixaEv(TX.ePontoFinal, '#f2c230'); const q = pk(doTime(t).filter((x) => !x.eu)); if (q) falar(q, 'pontoFinal', true); }
      if (G.fim) { G.fim.t += dt; if (G.fim.t > 3.4 && !G.fim.ok) { G.fim.ok = true; G.fim.resolver(resultado()); } }
    }
    function fimDoTempo() {
      if (G.periodo < G.nPer) { parar('intervalo'); return; }
      if (G.pts[0] === G.pts[1]) { if (!G.morteSubita) { G.morteSubita = true; faixaEv(TX.eMorte, '#f2c230'); som('apito', 0.4); } G.tempo = 0; return; }   // (8.0.21) 0, não 0,001: o relógio mostrava 0:01 a morte súbita toda
      faixaEv(TX.eTempoFim, '#f2c230'); acabar();
    }
    function acabar(abandono) {
      if (G.fim) return; G.estado = 'fim'; G.vivo = false; G.fim = { t: abandono ? 3 : 0, resolver: G.resolver, ok: false };
      G.mira = null; if (G.cine) fimCine(); if (P.hud) P.hud.h.classList.remove('mira');
      if (!abandono) { som('apitoFinal'); faixaEv(TX.eFim, '#f2c230'); torcidaTime(G.pts[0] > G.pts[1] ? 0 : G.pts[1] > G.pts[0] ? 1 : -1, true); }
      const venc = G.pts[0] > G.pts[1] ? 0 : G.pts[1] > G.pts[0] ? 1 : -1;
      for (const p of G.jog) { p.acao = null; if (p.time === venc) { p.comemora = 3.4; p.gesto = Math.random() < 0.5 ? 'bracos' : 'punho'; } else p.cintura = true; }
      if (!abandono) { const w = doTime(venc >= 0 ? venc : 0).filter((q) => !q.eu), l = doTime(venc >= 0 ? 1 - venc : 1).filter((q) => !q.eu); const qa = w.find((q) => q.amigo) || pk(w), qb = l.find((q) => q.amigo) || pk(l);
        const meu = G.eu ? G.eu.time : 0; setTimeout(() => { if (G && qa && qa.m) falar(meu === venc ? qa : qb, meu === venc ? 'vitoria' : 'derrota', true); }, 900); }
      G.bola.estado = 'morta';
    }
    function resultado() {
      const venc = G.pts[0] > G.pts[1] ? 0 : 1, meu = G.eu ? G.eu.time : 0;
      const est = G.jog.map((p) => ({ nome: p.nome, eu: p.euReal, amigo: p.amigo, time: p.time, pts: p.ps.pts, reb: p.ps.reb, ast: p.ps.ast, rou: p.ps.rou, toc: p.ps.toc, a3: p.ps.a3 }));
      let mvp = 0, mv = -1; est.forEach((s, i) => { const v = s.pts + s.reb * 1.1 + s.ast * 1.5 + s.rou * 2 + s.toc * 2 + (s.time === venc ? 3 : 0); if (v > mv) { mv = v; mvp = i; } });
      const eu = est.find((s) => s.eu) || null;
      return { placar: [G.pts[meu], G.pts[1 - meu]], pts: G.pts.slice(), venceu: !G.abandonou && venc === meu && G.pts[0] !== G.pts[1], abandonou: G.abandonou, est, mvp, eu, modo: G.modo };
    }

    // a HUD da cidade (joystick, botões, minimapa, barra de cima) some durante o jogo e volta como estava
    function esconderCidade(sim) { css(); document.body.classList.toggle('bqJogo', !!sim); }   // (pela classe: a cidade mexe no hidden deles sozinha)
    // ================================================================ A PARTIDA (o lazerMetro.js chama)
    //   cfg = { modo: 3|5, tempo (s por tempo), alvo (3x3: 11 ou 21), nomes: ['Casa', 'Fora'], casa: [j], fora: [j], auto (teste: a IA joga por ele) }
    //   j = { nome, ap (aparência), b (habilidades do basquete: habDe), eu, amigo, est, fom, num, esc }
    async function partida(cfg) {
      if (G) limpar();
      const d = C.dd(), noite = d.hora >= 18.6 || d.hora < 5.6;
      montar(cfg.modo, noite);
      criarEstado(cfg); G.resolver = null;
      const prom = new Promise((ok) => { G.resolver = ok; });
      abrirHud(); P.cx = null; P.cz = null; esconderCidade(true);
      try { api.camCena((dt) => camCena(dt)); } catch (e) { /* ok */ }
      try { if (typeof Musica !== 'undefined' && Musica.tocando) { P.mus = Musica.estilo || null; Musica.parar(); } } catch (e) { /* ok */ }
      som('torcida', 0.4);
      comecarJogo(); for (const p of G.jog) pose(p, 0);
      if (cfg.aoPronto) try { cfg.aoPronto(); } catch (e) { /* ok */ }   // (8.0.24) quem chamou tira o "Carregando" do preto
      try { await api.preto(false, 400); } catch (e) { /* ok */ }
      const res = await prom;
      try { await api.preto(true, 400); } catch (e) { /* ok */ }
      limpar();
      try { if (P.mus && typeof Musica !== 'undefined') Musica.tocar(P.mus); } catch (e) { /* ok */ } P.mus = null;
      return res;
    }
    function limpar() {
      try { api.calarBalao(); } catch (e) { /* ok */ } esconderCidade(false);
      if (G && G.resolver && !(G.fim && G.fim.ok)) { const r = G.resolver; G.resolver = null; try { G.abandonou = true; r(resultado()); } catch (e) { /* ok */ } }
      desmontar(); G = null;
    }
    return { partida, tick, limpar, ativo: () => !!G, habDe, TX, BASQ_AMIGO, _G: () => G, _P: P, _U: U, _f: { comecarArremesso, soltarArremesso, pegar, chanceArr, aroDe, passoBola, fisicaBola, pose, bolaNaMao, marcar, driblar, tornozelo, cine, abrirMira, confirmarMira, parar, bloquear, efeitoToco, falar, torcidaTime, qualidade, forcaIdeal } };   // (_f: os testes)
  }

  window.FutebolJS.registrarFase({ id: 'basqueteMetro', nome: 'Basquete', nucleoMinimo: '8.0.3', iniciar: async () => {}, criar, habDe, BASQ_AMIGO, FALA_AMIGO });
})();
