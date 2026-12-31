/* =====================================================================
   FUTEBOL JS · lesaoMetro.js · (8.0.28, pedido do Herick) A LESÃO DA CARREIRA NA CIDADE GRANDE E A FISIOTERAPIA
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'lesaoMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.les). C (o que vem do metropole.js): { api, M, T, t, dd, mt, card, avisoCard, gravar, hh, SB, sala,
     pronto, pxl, PISO, K, fechar, sentarEm, emPe, esconderJog, legenda, abrirMapa, desmontarHud, diaCerto, pintarHud, semDe, Fases }.
   - DE ONDE VEM: o motor (jogo.js) já machuca quem sofre falta (e quem corre sem fôlego); a lesão MÉDIA ou GRAVE do jogador tira ele
     do campo (a substituição) e volta no resultado da partida (r.lesao, registrarJogo devolve res.lesao). Aqui ela vira um dos 20
     DIAGNÓSTICOS (DIAG), com o tempo sorteado entre o mínimo e o máximo de cada um (o maior: 1 ano, a temporada inteira). A lesão do
     motor (o histórico de partidas, contado em jogos) é apagada: na carreira a conta é em dias.
   - (8.4.2) deFora(id): a lesão que não veio do campo (o assalto do eventosRua2.js: 'facada' e 'tiro', que nunca saem no sorteio do jogo).
   - A CENA DO MÉDICO (mtMed, o departamento médico do clube): o jogador de uniforme sentado na maca, o médico examina, mostra o
     raio-x no negatoscópio, dá o diagnóstico e o tempo; o jogador reage (4 jeitos: preocupado, focado, frustrado e o boçal, que
     comemora ficar sem jogar ganhando; o médico responde e a confiança do técnico mexe) e o médico explica a exigência do clube.
   - O MODO LESIONADO (dados().metro.lesao = { id, ini, fim, total, fs: { semana: 'ok'| 'falhou'| 'faltou'| 'anuncio' }, meses,
     jogosLog, nomeTxt }): no mapa só o ponto da FISIOTERAPIA aparece; os botões viram "Pular para a próxima semana" e "Anúncio de 30 s:
     pular 1 mês" (ou até a volta, se faltar menos). Nada de fome, banho, treino, sono nem missão: os dias pulados contam como comidos e
     dormidos e os hábitos do clube não contam (serieb.js lesaoNoDia). Os jogos do clube seguem sem ele, com o salário do jogo pago.
       · A EXIGÊNCIA DO CLUBE: fisioterapia uma vez por semana (semana = 7 dias desde o dia da lesão). Pular a semana sem ter ido:
         -3 de confiança do técnico. Pelo anúncio do mês não há fisioterapia nem desconto de confiança, e o tempo da lesão não encurta
         (o cartão avisa antes).
       · A FISIOTERAPIA (fisioMetro.js) na SALA DA CLÍNICA (mtFisio): o boneco do jogador faz cada exercício na estação dele (espaldar e
         cones, prancha, disco, maca, colchonete), com a câmera do aparelho e a fisioterapeuta do lado; a pose sai do estado do minijogo
         (tick, chamado pelo metropole.js depois do poseAtor) e o painel fica à direita. 3 exercícios sorteados dos 8; completar os três tira 7 dias da recuperação; errar um termina
         a sessão sem desconto (a presença conta para o clube).
       · A CADA MÊS PARADO (30 dias desde a lesão): -0,3 numa habilidade sorteada (nunca abaixo de 1).
       · Cada pulo mostra o RELATÓRIO: a fisioterapia, os jogos do clube (placar e salário), a habilidade perdida e quanto falta.
     Ao chegar o dia da volta: o cartão da liberação, a lesão vai para metro.lesoesHist ({ ini, fim }) e tudo volta ao normal.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const SUL = -Math.PI / 2, OESTE = Math.PI, NORTE = Math.PI / 2, LESTE = 0;
  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const pk = (L) => L[Math.floor(Math.random() * L.length)];

  // ------------------------------------------------------------------ OS 20 DIAGNÓSTICOS (g: 'm' = vem da lesão média, 'g' = da grave; reg: onde o raio-x mostra)
  const DIAG = [
    { id: 'coxaCont', g: 'm', min: 7, max: 14, p: 3, reg: 'perna', nome: X('Contusão na coxa', 'Thigh contusion', 'Contusión en el muslo', 'Contusione alla coscia', 'Contusion à la cuisse'),
      ex: X('A pancada fez um hematoma no músculo. Gelo e descanso, e ele some.', 'The knock caused a bruise in the muscle. Ice and rest, and it goes away.', 'El golpe hizo un hematoma en el músculo. Hielo y descanso, y desaparece.', 'Il colpo ha fatto un ematoma nel muscolo. Ghiaccio e riposo, e passa.', 'Le choc a fait un hématome dans le muscle. De la glace et du repos, et ça passe.') },
    { id: 'entorseLeve', g: 'm', min: 10, max: 21, p: 3, reg: 'pe', nome: X('Entorse leve no tornozelo', 'Mild ankle sprain', 'Esguince leve de tobillo', 'Distorsione lieve alla caviglia', 'Entorse légère de la cheville'),
      ex: X('O pé virou e esticou os ligamentos, mas nada rompeu.', 'Your foot rolled and stretched the ligaments, but nothing tore.', 'El pie se dobló y estiró los ligamentos, pero nada se rompió.', 'Il piede si è girato e ha stirato i legamenti, ma non si è rotto niente.', 'Le pied s’est tordu et a étiré les ligaments, mais rien n’a rompu.') },
    { id: 'panturrilha', g: 'm', min: 14, max: 28, p: 3, reg: 'perna', nome: X('Estiramento na panturrilha', 'Calf strain', 'Distensión en el gemelo', 'Stiramento al polpaccio', 'Élongation au mollet'),
      ex: X('O músculo da batata da perna esticou demais na arrancada.', 'The calf muscle stretched too far on the sprint.', 'El músculo de la pantorrilla se estiró demasiado en el arranque.', 'Il muscolo del polpaccio si è allungato troppo nello scatto.', 'Le muscle du mollet s’est trop étiré au démarrage.') },
    { id: 'posterior1', g: 'm', min: 14, max: 24, p: 3, reg: 'perna', nome: X('Lesão muscular grau 1 na coxa posterior', 'Grade 1 hamstring strain', 'Lesión muscular grado 1 en el isquiotibial', 'Lesione muscolare di primo grado al bicipite femorale', 'Lésion musculaire de grade 1 aux ischio-jambiers'),
      ex: X('Algumas fibras do músculo de trás da coxa se romperam. É a lesão mais comum do futebol.', 'A few fibres in the back of the thigh tore. It is the most common injury in football.', 'Algunas fibras del músculo de atrás del muslo se rompieron. Es la lesión más común del fútbol.', 'Alcune fibre del muscolo posteriore della coscia si sono rotte. È l’infortunio più comune nel calcio.', 'Quelques fibres du muscle arrière de la cuisse ont lâché. C’est la blessure la plus courante au football.') },
    { id: 'joelhoCont', g: 'm', min: 7, max: 18, p: 2, reg: 'joelho', nome: X('Contusão no joelho', 'Knee contusion', 'Contusión en la rodilla', 'Contusione al ginocchio', 'Contusion au genou'),
      ex: X('Você bateu forte o joelho e ele inchou. A articulação está bem, só precisa desinchar.', 'You took a hard knock on the knee and it swelled. The joint is fine, it just needs to settle.', 'Te golpeaste fuerte la rodilla y se hinchó. La articulación está bien, solo tiene que deshincharse.', 'Hai preso un colpo forte al ginocchio e si è gonfiato. L’articolazione sta bene, deve solo sgonfiarsi.', 'Tu as pris un gros coup au genou et il a gonflé. L’articulation va bien, il faut juste que ça dégonfle.') },
    { id: 'adutor', g: 'm', min: 14, max: 28, p: 2, reg: 'perna', nome: X('Distensão na virilha', 'Groin strain', 'Distensión en la ingle', 'Stiramento all’inguine', 'Élongation à l’aine'),
      ex: X('O músculo da parte de dentro da coxa foi forçado na dividida.', 'The muscle on the inside of the thigh was overloaded in the challenge.', 'El músculo de la parte interna del muslo se forzó en la disputa.', 'Il muscolo della parte interna della coscia è stato forzato nel contrasto.', 'Le muscle de l’intérieur de la cuisse a été forcé dans le duel.') },
    { id: 'tendinite', g: 'm', min: 21, max: 35, p: 2, reg: 'joelho', nome: X('Tendinite patelar', 'Patellar tendinitis', 'Tendinitis rotuliana', 'Tendinite rotulea', 'Tendinite rotulienne'),
      ex: X('O tendão abaixo do joelho inflamou de tanto impacto.', 'The tendon below the knee is inflamed from so much impact.', 'El tendón debajo de la rodilla se inflamó de tanto impacto.', 'Il tendine sotto il ginocchio si è infiammato per i troppi impatti.', 'Le tendon sous le genou s’est enflammé à force d’impacts.') },
    { id: 'costela', g: 'm', min: 21, max: 42, p: 2, reg: 'tronco', nome: X('Fissura na costela', 'Cracked rib', 'Fisura en la costilla', 'Incrinatura alla costola', 'Fissure à la côte'),
      ex: X('Uma rachadura pequena na costela. Dói para respirar fundo, mas cola sozinha.', 'A small crack in a rib. It hurts to breathe deeply, but it heals on its own.', 'Una pequeña fisura en la costilla. Duele al respirar hondo, pero suelda sola.', 'Una piccola crepa nella costola. Fa male respirare a fondo, ma si salda da sola.', 'Une petite fissure à la côte. Ça fait mal de respirer fort, mais ça se ressoude tout seul.') },
    { id: 'quadriceps2', g: 'mg', min: 28, max: 45, p: 2, reg: 'perna', nome: X('Lesão muscular grau 2 no quadríceps', 'Grade 2 quadriceps strain', 'Lesión muscular grado 2 en el cuádriceps', 'Lesione muscolare di secondo grado al quadricipite', 'Lésion musculaire de grade 2 au quadriceps'),
      ex: X('Rompeu uma parte maior do músculo da frente da coxa.', 'A bigger part of the muscle at the front of the thigh tore.', 'Se rompió una parte mayor del músculo de delante del muslo.', 'Si è rotta una parte più grande del muscolo anteriore della coscia.', 'Une plus grande partie du muscle avant de la cuisse a lâché.') },
    { id: 'pubalgia', g: 'g', min: 30, max: 60, p: 2, reg: 'tronco', nome: X('Pubalgia', 'Pubalgia', 'Pubalgia', 'Pubalgia', 'Pubalgie'),
      ex: X('Uma inflamação na região do púbis, de tanto esforço na virilha e no abdômen.', 'An inflammation around the pubic bone, from so much strain on the groin and abdomen.', 'Una inflamación en la zona del pubis, de tanto esfuerzo en la ingle y el abdomen.', 'Un’infiammazione nella zona del pube, per il troppo sforzo su inguine e addome.', 'Une inflammation au niveau du pubis, à force d’efforts sur l’aine et les abdos.') },
    { id: 'metatarso', g: 'g', min: 35, max: 56, p: 3, reg: 'pe', nome: X('Fissura no metatarso', 'Metatarsal stress fracture', 'Fisura en el metatarso', 'Frattura da stress al metatarso', 'Fracture de fatigue du métatarse'),
      ex: X('Uma rachadura num dos ossos do pé, de tanto impacto.', 'A crack in one of the bones of the foot, from so much impact.', 'Una fisura en uno de los huesos del pie, de tanto impacto.', 'Una crepa in una delle ossa del piede, per i troppi impatti.', 'Une fissure dans un des os du pied, à force d’impacts.') },
    { id: 'entorseGrave', g: 'g', min: 35, max: 63, p: 3, reg: 'pe', nome: X('Entorse grave no tornozelo', 'Severe ankle sprain', 'Esguince grave de tobillo', 'Distorsione grave alla caviglia', 'Entorse grave de la cheville'),
      ex: X('Os ligamentos de fora do tornozelo se romperam em parte.', 'The ligaments on the outside of the ankle partly tore.', 'Los ligamentos de fuera del tobillo se rompieron en parte.', 'I legamenti esterni della caviglia si sono rotti in parte.', 'Les ligaments extérieurs de la cheville se sont en partie rompus.') },
    { id: 'colateral', g: 'g', min: 42, max: 70, p: 3, reg: 'joelho', nome: X('Lesão no ligamento colateral do joelho', 'Knee collateral ligament injury', 'Lesión del ligamento colateral de la rodilla', 'Lesione del legamento collaterale del ginocchio', 'Lésion du ligament collatéral du genou'),
      ex: X('O ligamento do lado de dentro do joelho foi esticado demais na dividida.', 'The ligament on the inside of the knee was overstretched in the challenge.', 'El ligamento del lado interno de la rodilla se estiró demasiado en la disputa.', 'Il legamento interno del ginocchio si è allungato troppo nel contrasto.', 'Le ligament intérieur du genou a été trop étiré dans le duel.') },
    { id: 'clavicula', g: 'g', min: 42, max: 75, p: 2, reg: 'ombro', nome: X('Fratura na clavícula', 'Broken collarbone', 'Fractura de clavícula', 'Frattura della clavicola', 'Fracture de la clavicule'),
      ex: X('Você caiu de mau jeito em cima do ombro e a clavícula quebrou.', 'You landed badly on your shoulder and broke your collarbone.', 'Caíste mal sobre el hombro y se rompió la clavícula.', 'Sei caduto male sulla spalla e la clavicola si è rotta.', 'Tu es mal tombé sur l’épaule et la clavicule a cassé.') },
    { id: 'posterior3', g: 'g', min: 56, max: 90, p: 2, reg: 'perna', nome: X('Lesão grau 3 na coxa posterior', 'Grade 3 hamstring tear', 'Lesión grado 3 en el isquiotibial', 'Lesione di terzo grado al bicipite femorale', 'Déchirure de grade 3 aux ischio-jambiers'),
      ex: X('O músculo de trás da coxa rompeu quase todo.', 'The muscle at the back of the thigh almost completely tore.', 'El músculo de atrás del muslo se rompió casi entero.', 'Il muscolo posteriore della coscia si è rotto quasi del tutto.', 'Le muscle arrière de la cuisse a presque entièrement lâché.') },
    { id: 'menisco', g: 'g', min: 56, max: 100, p: 2, reg: 'joelho', nome: X('Lesão no menisco', 'Meniscus tear', 'Rotura de menisco', 'Lesione al menisco', 'Lésion du ménisque'),
      ex: X('A cartilagem do joelho rasgou. Vai precisar de uma cirurgia por vídeo.', 'The knee cartilage tore. You will need keyhole surgery.', 'El cartílago de la rodilla se rasgó. Vas a necesitar una cirugía por artroscopia.', 'La cartilagine del ginocchio si è strappata. Servirà un intervento in artroscopia.', 'Le cartilage du genou s’est déchiré. Il faudra une opération sous arthroscopie.') },
    { id: 'quintoMeta', g: 'g', min: 70, max: 100, p: 2, reg: 'pe', nome: X('Fratura no quinto metatarso', 'Fifth metatarsal fracture', 'Fractura del quinto metatarsiano', 'Frattura del quinto metatarso', 'Fracture du cinquième métatarse'),
      ex: X('O osso da lateral do pé quebrou. Vai de bota imobilizadora.', 'The bone on the outside of the foot broke. You will wear a walking boot.', 'Se rompió el hueso del lateral del pie. Vas con bota inmovilizadora.', 'Si è rotto l’osso laterale del piede. Avrai uno stivaletto ortopedico.', 'L’os sur le côté du pied a cassé. Tu vas porter une botte de marche.') },
    { id: 'fibula', g: 'g', min: 80, max: 120, p: 2, reg: 'perna', nome: X('Fratura na fíbula', 'Broken fibula', 'Fractura de peroné', 'Frattura del perone', 'Fracture du péroné'),
      ex: X('O osso fino da perna quebrou com a pancada.', 'The thin bone of the lower leg broke from the knock.', 'El hueso fino de la pierna se rompió con el golpe.', 'L’osso sottile della gamba si è rotto con il colpo.', 'L’os fin de la jambe a cassé sous le choc.') },
    { id: 'aquiles', g: 'g', min: 180, max: 270, p: 0.6, reg: 'pe', nome: X('Ruptura do tendão de Aquiles', 'Ruptured Achilles tendon', 'Rotura del tendón de Aquiles', 'Rottura del tendine d’Achille', 'Rupture du tendon d’Achille'),
      ex: X('O tendão do calcanhar rompeu. É cirurgia e muito tempo de recuperação.', 'The heel tendon ruptured. That means surgery and a long recovery.', 'El tendón del talón se rompió. Es cirugía y mucho tiempo de recuperación.', 'Il tendine del tallone si è rotto. Ci vogliono un intervento e un lungo recupero.', 'Le tendon du talon a rompu. C’est une opération et une longue convalescence.') },
    { id: 'lca', g: 'g', min: 240, max: 365, p: 0.5, reg: 'joelho', nome: X('Ruptura do ligamento cruzado anterior', 'Torn anterior cruciate ligament', 'Rotura del ligamento cruzado anterior', 'Rottura del legamento crociato anteriore', 'Rupture du ligament croisé antérieur'),
      ex: X('O ligamento principal de dentro do joelho rompeu. É cirurgia e uma temporada praticamente inteira fora.', 'The main ligament inside the knee tore. That means surgery and practically a whole season out.', 'El ligamento principal de dentro de la rodilla se rompió. Es cirugía y prácticamente una temporada entera fuera.', 'Il legamento principale dentro il ginocchio si è rotto. Ci vogliono un intervento e praticamente una stagione intera fuori.', 'Le ligament principal à l’intérieur du genou a rompu. C’est une opération et pratiquement une saison entière à l’arrêt.') },
    // (8.4.2, pedido do Herick) os ferimentos do assalto (eventosRua2.js): g 'x' = nunca saem no sorteio do jogo, só pelo deFora
    { id: 'facada', g: 'x', min: 28, max: 45, p: 0, reg: 'perna', nome: X('Corte profundo na coxa', 'Deep cut in the thigh', 'Corte profundo en el muslo', 'Taglio profondo alla coscia', 'Coupure profonde à la cuisse'),
      ex: X('A lâmina cortou parte do músculo da coxa. Com os pontos fechados e fisioterapia, ele volta a ter a mesma força.', 'The blade cut part of the thigh muscle. Once the stitches close, physio brings back the same strength.', 'La hoja cortó parte del músculo del muslo. Con los puntos cerrados y fisioterapia, recupera la misma fuerza.', 'La lama ha tagliato una parte del muscolo della coscia. Chiusi i punti, con la fisioterapia torna la stessa forza.', 'La lame a coupé une partie du muscle de la cuisse. Une fois les points refermés, la kiné lui rend sa force.') },
    { id: 'tiro', g: 'x', min: 60, max: 95, p: 0, reg: 'perna', nome: X('Ferimento de bala na panturrilha', 'Gunshot wound in the calf', 'Herida de bala en la pantorrilla', 'Ferita da proiettile al polpaccio', 'Blessure par balle au mollet'),
      ex: X('A bala atravessou o músculo da panturrilha sem pegar o osso. O músculo precisa cicatrizar e reaprender a fazer força.', 'The bullet went through the calf muscle without touching the bone. The muscle has to heal and learn to push again.', 'La bala atravesó el músculo de la pantorrilla sin tocar el hueso. El músculo tiene que cicatrizar y volver a hacer fuerza.', 'Il proiettile ha attraversato il muscolo del polpaccio senza toccare l’osso. Il muscolo deve guarire e reimparare a spingere.', 'La balle a traversé le muscle du mollet sans toucher l’os. Le muscle doit cicatriser et réapprendre à pousser.') },
  ];
  const DIAG_DE = Object.fromEntries(DIAG.map((x) => [x.id, x]));

  // ------------------------------------------------------------------ os textos ("masc|fem" = o gênero do jogador)
  const TX = {
    sala: X('Departamento médico do clube', 'Club medical department', 'Departamento médico del club', 'Staff medico del club', 'Service médical du club'),
    medicoM: X('Dr. Augusto', 'Dr. Augusto', 'Dr. Augusto', 'Dott. Augusto', 'Dr Augusto'), medicoF: X('Dra. Helena', 'Dr. Helena', 'Dra. Helena', 'Dott.ssa Helena', 'Dre Helena'),
    m1: X('Senta aí na maca. Deixa eu dar uma olhada nisso.', 'Sit on the table. Let me take a look at that.', 'Siéntate en la camilla. Déjame echar un vistazo.', 'Siediti sul lettino. Fammi dare un’occhiata.', 'Assieds-toi sur la table. Laisse-moi regarder ça.'),
    m2: X('Dói aqui? E aqui? Tá, já entendi.', 'Does it hurt here? And here? Right, I see.', '¿Te duele aquí? ¿Y aquí? Vale, ya entendí.', 'Fa male qui? E qui? Va bene, ho capito.', 'Ça fait mal ici ? Et là ? D’accord, je vois.'),
    m3: X('Os exames de imagem já chegaram. Olha aqui comigo.', 'The scans are already back. Look at this with me.', 'Las imágenes ya llegaron. Mira esto conmigo.', 'Le immagini sono già arrivate. Guarda qui con me.', 'Les images sont déjà arrivées. Regarde avec moi.'),
    diag: X('O diagnóstico é: {0}.', 'The diagnosis is: {0}.', 'El diagnóstico es: {0}.', 'La diagnosi è: {0}.', 'Le diagnostic : {0}.'),
    tempo: X('Você vai ficar parado {0}. A previsão de volta é {1}.|Você vai ficar parada {0}. A previsão de volta é {1}.', 'You will be out for {0}. The expected return is {1}.|You will be out for {0}. The expected return is {1}.', 'Vas a estar parado {0}. La vuelta prevista es el {1}.|Vas a estar parada {0}. La vuelta prevista es el {1}.', 'Starai fermo {0}. Il rientro previsto è il {1}.|Starai ferma {0}. Il rientro previsto è il {1}.', 'Tu seras arrêté {0}. Le retour est prévu le {1}.|Tu seras arrêtée {0}. Le retour est prévu le {1}.'),
    reacQ: X('O que você responde?', 'What do you answer?', '¿Qué respondes?', 'Cosa rispondi?', 'Que réponds-tu ?'),
    r0: X('Isso é sério? Eu vou voltar bem?', 'Is this serious? Will I come back okay?', '¿Es grave? ¿Voy a volver bien?', 'È grave? Tornerò come prima?', 'C’est grave ? Je vais revenir comme avant ?'),
    r1: X('Vou fazer tudo certinho pra voltar antes do prazo.', 'I will do everything right to come back ahead of schedule.', 'Voy a hacer todo bien para volver antes de tiempo.', 'Farò tutto per bene per tornare prima del previsto.', 'Je vais tout faire comme il faut pour revenir plus tôt.'),
    r2: X('Que droga... logo agora que eu tava jogando bem.', 'Damn... right when I was playing well.', 'Qué rabia... justo ahora que estaba jugando bien.', 'Che sfortuna... proprio ora che giocavo bene.', 'Mince... juste quand je jouais bien.'),
    r3: X('Boa! Vou ficar sem jogar e o dinheiro caindo na conta.', 'Nice! I get to skip games and the money keeps landing in my account.', '¡Bien! Me quedo sin jugar y el dinero sigue cayendo en la cuenta.', 'Bene! Niente partite e i soldi continuano ad arrivare sul conto.', 'Génial ! Pas de match et l’argent continue de tomber sur le compte.'),
    m_r0: X('Vai, sim. Com a fisioterapia em dia, você volta inteiro.|Vai, sim. Com a fisioterapia em dia, você volta inteira.', 'You will. With your physio up to date, you will come back in one piece.|You will. With your physio up to date, you will come back in one piece.', 'Sí, vas a volver. Con la fisioterapia al día, vuelves entero.|Sí, vas a volver. Con la fisioterapia al día, vuelves entera.', 'Sì. Con la fisioterapia in regola, tornerai come nuovo.|Sì. Con la fisioterapia in regola, tornerai come nuova.', 'Oui. Avec la kiné à jour, tu reviendras en pleine forme.|Oui. Avec la kiné à jour, tu reviendras en pleine forme.'),
    m_r1: X('É isso que eu quero ouvir. Cada semana de fisioterapia completa tira uma semana do prazo.', 'That is what I want to hear. Every full week of physio takes a week off the timeline.', 'Eso es lo que quiero oír. Cada semana de fisioterapia completa quita una semana del plazo.', 'È quello che voglio sentire. Ogni settimana di fisioterapia completa toglie una settimana ai tempi.', 'C’est ce que je veux entendre. Chaque semaine de kiné réussie enlève une semaine au délai.'),
    m_r2: X('Eu sei que dói mais na cabeça do que no corpo. Mas lesão faz parte. Um dia de cada vez.', 'I know it hurts more in your head than in your body. But injuries are part of it. One day at a time.', 'Sé que duele más en la cabeza que en el cuerpo. Pero las lesiones son parte del juego. Un día a la vez.', 'Lo so che fa più male alla testa che al corpo. Ma gli infortuni fanno parte del gioco. Un giorno alla volta.', 'Je sais que ça fait plus mal dans la tête que dans le corps. Mais les blessures font partie du jeu. Un jour à la fois.'),
    m_r3: X('...O salário cai, sim. Mas o técnico vai ficar sabendo dessa sua animação.', '...Yes, the salary keeps coming. But the coach is going to hear about how excited you are.', '...El sueldo cae, sí. Pero el técnico se va a enterar de tu entusiasmo.', '...Lo stipendio arriva, sì. Ma l’allenatore verrà a sapere del tuo entusiasmo.', '...Le salaire tombe, oui. Mais le coach va entendre parler de ton enthousiasme.'),
    e1: X('Agora presta atenção: o clube exige fisioterapia uma vez por semana, na clínica do clube.', 'Now listen: the club requires physio once a week, at the club clinic.', 'Ahora presta atención: el club exige fisioterapia una vez por semana, en la clínica del club.', 'Adesso ascolta: il club richiede fisioterapia una volta a settimana, nella clinica del club.', 'Maintenant écoute : le club exige de la kiné une fois par semaine, à la clinique du club.'),
    e2: X('São três exercícios difíceis. Completou os três, a recuperação encurta uma semana. Faltou, a confiança do técnico cai.', 'There are three tough exercises. Complete all three and your recovery is a week shorter. Miss it and the coach’s confidence drops.', 'Son tres ejercicios difíciles. Si completas los tres, la recuperación se acorta una semana. Si faltas, la confianza del técnico baja.', 'Sono tre esercizi difficili. Completali tutti e tre e il recupero si accorcia di una settimana. Se salti, la fiducia dell’allenatore cala.', 'Ce sont trois exercices difficiles. Réussis les trois et ta convalescence raccourcit d’une semaine. Si tu manques, la confiance du coach baisse.'),
    e3: X('Até lá, nada de treino e nada de jogo. É descansar e se cuidar.', 'Until then, no training and no matches. Rest and look after yourself.', 'Hasta entonces, nada de entrenar ni de jugar. A descansar y cuidarse.', 'Fino ad allora, niente allenamenti e niente partite. Riposati e prenditi cura di te.', 'D’ici là, pas d’entraînement ni de match. Repose-toi et prends soin de toi.'),
    resTit: X('Lesão: {0}', 'Injury: {0}', 'Lesión: {0}', 'Infortunio: {0}', 'Blessure : {0}'),
    resTxt: X('Tempo de recuperação: {0} (volta prevista: {1}).\n\nToda semana: fisioterapia na clínica do clube (o ponto Fisioterapia no mapa). Completar os 3 exercícios tira 1 semana da recuperação; faltar derruba a confiança do técnico.\n\nEnquanto isso, o mapa só pula semanas: nada de fome, treino ou sono. A cada mês parado, uma habilidade cai 0,3.',
      'Recovery time: {0} (expected return: {1}).\n\nEvery week: physio at the club clinic (the Physio spot on the map). Completing the 3 exercises takes 1 week off the recovery; missing it lowers the coach’s confidence.\n\nMeanwhile, the map only skips weeks: no hunger, training or sleep. For every month out, one skill drops 0.3.',
      'Tiempo de recuperación: {0} (vuelta prevista: {1}).\n\nCada semana: fisioterapia en la clínica del club (el punto Fisioterapia en el mapa). Completar los 3 ejercicios quita 1 semana de recuperación; faltar baja la confianza del técnico.\n\nMientras tanto, el mapa solo salta semanas: nada de hambre, entrenamiento ni sueño. Por cada mes parado, una habilidad baja 0,3.',
      'Tempo di recupero: {0} (rientro previsto: {1}).\n\nOgni settimana: fisioterapia nella clinica del club (il punto Fisioterapia sulla mappa). Completare i 3 esercizi toglie 1 settimana al recupero; saltarla fa calare la fiducia dell’allenatore.\n\nNel frattempo, la mappa salta solo settimane: niente fame, allenamenti o sonno. Per ogni mese fermo, un’abilità cala di 0,3.',
      'Durée de convalescence : {0} (retour prévu : {1}).\n\nChaque semaine : kiné à la clinique du club (le point Kiné sur la carte). Réussir les 3 exercices enlève 1 semaine de convalescence ; manquer fait baisser la confiance du coach.\n\nEn attendant, la carte ne fait que sauter des semaines : ni faim, ni entraînement, ni sommeil. Pour chaque mois à l’arrêt, une compétence baisse de 0,3.'),
    dias: X('{0} dias', '{0} days', '{0} días', '{0} giorni', '{0} jours'), semanas: X('{0} semanas', '{0} weeks', '{0} semanas', '{0} settimane', '{0} semaines'),
    meses: X('{0} meses', '{0} months', '{0} meses', '{0} mesi', '{0} mois'), umAno: X('1 ano (a temporada inteira)', '1 year (the whole season)', '1 año (la temporada entera)', '1 anno (l’intera stagione)', '1 an (toute la saison)'),
    // o mapa
    hudLes: X('Lesionado: {0}. Faltam {1} (volta em {2}).|Lesionada: {0}. Faltam {1} (volta em {2}).', 'Injured: {0}. {1} to go (back on {2}).|Injured: {0}. {1} to go (back on {2}).', 'Lesionado: {0}. Faltan {1} (vuelta el {2}).|Lesionada: {0}. Faltan {1} (vuelta el {2}).', 'Infortunato: {0}. Mancano {1} (rientro il {2}).|Infortunata: {0}. Mancano {1} (rientro il {2}).', 'Blessé : {0}. Encore {1} (retour le {2}).|Blessée : {0}. Encore {1} (retour le {2}).'),
    hudFisioOk: X('Fisioterapia desta semana: feita.', 'This week’s physio: done.', 'Fisioterapia de esta semana: hecha.', 'Fisioterapia di questa settimana: fatta.', 'Kiné de la semaine : faite.'),
    hudFisioNao: X('Fisioterapia desta semana: pendente (exigência do clube).', 'This week’s physio: pending (club requirement).', 'Fisioterapia de esta semana: pendiente (exigencia del club).', 'Fisioterapia di questa settimana: da fare (richiesta del club).', 'Kiné de la semaine : à faire (exigence du club).'),
    curLes: X('Lesão: {0}', 'Injury: {0}', 'Lesión: {0}', 'Infortunio: {0}', 'Blessure : {0}'),
    btSemana: X('Pular para a próxima semana', 'Skip to next week', 'Saltar a la próxima semana', 'Passa alla settimana dopo', 'Passer à la semaine suivante'), btSemanaC: X('+1 semana', '+1 week', '+1 semana', '+1 settimana', '+1 semaine'),
    btMes: X('Anúncio de 30 s: pular 1 mês', '30 s ad: skip 1 month', 'Anuncio de 30 s: saltar 1 mes', 'Pubblicità di 30 s: salta 1 mese', 'Pub de 30 s : sauter 1 mois'), btMesC: X('+1 mês', '+1 month', '+1 mes', '+1 mese', '+1 mois'),
    btVolta: X('Anúncio de 30 s: pular até a volta', '30 s ad: skip to your return', 'Anuncio de 30 s: saltar hasta la vuelta', 'Pubblicità di 30 s: salta fino al rientro', 'Pub de 30 s : sauter jusqu’au retour'),
    mesTit: X('Pular com o anúncio', 'Skip with the ad', 'Saltar con el anuncio', 'Salta con la pubblicità', 'Sauter avec la pub'),
    mesTxt: X('Você vê 30 s de anúncio e o tempo anda {0} de uma vez.\n\nAtenção: nesse tempo você NÃO faz fisioterapia. A lesão continua com o mesmo tempo de duração: o anúncio só adianta o calendário para você voltar a jogar mais rápido. O clube não desconta a confiança por essas semanas, mas a habilidade cai 0,3 a cada mês parado do mesmo jeito.',
      'You watch a 30 s ad and time moves {0} at once.\n\nHeads up: during that time you do NOT do physio. The injury keeps the same duration: the ad only moves the calendar forward so you get back to playing sooner. The club does not cut confidence for those weeks, but your skill still drops 0.3 for every month out.',
      'Ves 30 s de anuncio y el tiempo avanza {0} de una vez.\n\nAtención: en ese tiempo NO haces fisioterapia. La lesión sigue con la misma duración: el anuncio solo adelanta el calendario para que vuelvas a jugar antes. El club no te quita confianza por esas semanas, pero la habilidad baja 0,3 por cada mes parado igual.',
      'Guardi 30 s di pubblicità e il tempo avanza di {0} in un colpo.\n\nAttenzione: in quel periodo NON fai fisioterapia. L’infortunio dura lo stesso tempo: la pubblicità fa solo avanzare il calendario per farti tornare a giocare prima. Il club non toglie fiducia per quelle settimane, ma l’abilità cala comunque di 0,3 per ogni mese fermo.',
      'Tu regardes 30 s de pub et le temps avance de {0} d’un coup.\n\nAttention : pendant ce temps tu NE fais PAS de kiné. La blessure garde la même durée : la pub ne fait qu’avancer le calendrier pour que tu rejoues plus vite. Le club ne baisse pas la confiance pour ces semaines, mais la compétence baisse quand même de 0,3 par mois d’arrêt.'),
    mesVer: X('Ver o anúncio (30 s)', 'Watch the ad (30 s)', 'Ver el anuncio (30 s)', 'Guarda la pubblicità (30 s)', 'Regarder la pub (30 s)'), cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    mesAd: X('Assista até o fim para adiantar o calendário.', 'Watch to the end to move the calendar forward.', 'Mira hasta el final para adelantar el calendario.', 'Guarda fino alla fine per far avanzare il calendario.', 'Regarde jusqu’au bout pour avancer le calendrier.'),
    mesFim: X('Pronto! O calendário andou.', 'Done! The calendar moved forward.', '¡Listo! El calendario avanzó.', 'Fatto! Il calendario è andato avanti.', 'C’est bon ! Le calendrier a avancé.'),
    semAd: X('Nenhum anúncio disponível agora. Tente de novo daqui a pouco.', 'No ad available right now. Try again in a bit.', 'No hay anuncios disponibles ahora. Inténtalo en un rato.', 'Nessuna pubblicità disponibile ora. Riprova tra poco.', 'Aucune pub disponible pour l’instant. Réessaie dans un moment.'),
    // o relatório
    relTit: X('Recuperação: {0} a {1}', 'Recovery: {0} to {1}', 'Recuperación: del {0} al {1}', 'Recupero: dal {0} al {1}', 'Convalescence : du {0} au {1}'),
    fsOk: X('Fisioterapia: completou os 3 exercícios (1 semana a menos).', 'Physio: completed all 3 exercises (1 week less).', 'Fisioterapia: completaste los 3 ejercicios (1 semana menos).', 'Fisioterapia: completati tutti e 3 gli esercizi (1 settimana in meno).', 'Kiné : les 3 exercices réussis (1 semaine de moins).'),
    fsFalhou: X('Fisioterapia: foi, mas não completou os exercícios (o tempo continua o mesmo).', 'Physio: you went, but did not complete the exercises (the time stays the same).', 'Fisioterapia: fuiste, pero no completaste los ejercicios (el tiempo sigue igual).', 'Fisioterapia: ci sei andato, ma non hai completato gli esercizi (il tempo resta uguale).', 'Kiné : tu y es allé, mais sans réussir les exercices (le délai ne change pas).'),
    fsFaltou: X('Fisioterapia: não foi. Confiança do técnico: de {0} para {1}.', 'Physio: you skipped it. Coach’s confidence: from {0} to {1}.', 'Fisioterapia: no fuiste. Confianza del técnico: de {0} a {1}.', 'Fisioterapia: non ci sei andato. Fiducia dell’allenatore: da {0} a {1}.', 'Kiné : pas faite. Confiance du coach : de {0} à {1}.'),
    fsAnuncio: X('Fisioterapia: sem sessões (calendário adiantado pelo anúncio).', 'Physio: no sessions (calendar moved forward by the ad).', 'Fisioterapia: sin sesiones (calendario adelantado por el anuncio).', 'Fisioterapia: nessuna seduta (calendario avanzato con la pubblicità).', 'Kiné : aucune séance (calendrier avancé par la pub).'),
    jogo: X('{0}: {1} {2} x {3} {4}. Você não jogou; salário do jogo: +{5} fakes.', '{0}: {1} {2} x {3} {4}. You did not play; match salary: +{5} fakes.', '{0}: {1} {2} x {3} {4}. No jugaste; sueldo del partido: +{5} fakes.', '{0}: {1} {2} x {3} {4}. Non hai giocato; stipendio della partita: +{5} fakes.', '{0} : {1} {2} x {3} {4}. Tu n’as pas joué ; salaire du match : +{5} fakes.'),
    semJogos: X('O clube não jogou nesse período.', 'The club did not play in this period.', 'El club no jugó en este período.', 'Il club non ha giocato in questo periodo.', 'Le club n’a pas joué pendant cette période.'),
    perda: X('Mais um mês parado: {0} caiu 0,3 ({1} para {2}).|Mais um mês parada: {0} caiu 0,3 ({1} para {2}).', 'Another month out: {0} dropped 0.3 ({1} to {2}).|Another month out: {0} dropped 0.3 ({1} to {2}).', 'Otro mes parado: {0} bajó 0,3 ({1} a {2}).|Otro mes parada: {0} bajó 0,3 ({1} a {2}).', 'Un altro mese fermo: {0} è calata di 0,3 ({1} a {2}).|Un altro mese ferma: {0} è calata di 0,3 ({1} a {2}).', 'Encore un mois d’arrêt : {0} a baissé de 0,3 ({1} à {2}).|Encore un mois d’arrêt : {0} a baissé de 0,3 ({1} à {2}).'),
    falta: X('Faltam {0} para a volta (previsão: {1}).', '{0} to go until your return (expected: {1}).', 'Faltan {0} para la vuelta (previsión: {1}).', 'Mancano {0} al rientro (previsto: {1}).', 'Encore {0} avant le retour (prévu : {1}).'),
    voltou: X('Liberado pelo departamento médico! A {0} ficou para trás e você volta a treinar e jogar.|Liberada pelo departamento médico! A {0} ficou para trás e você volta a treinar e jogar.', 'Cleared by the medical department! The {0} is behind you and you are back to training and playing.|Cleared by the medical department! The {0} is behind you and you are back to training and playing.', '¡Alta del departamento médico! La {0} quedó atrás y vuelves a entrenar y jugar.|¡Alta del departamento médico! La {0} quedó atrás y vuelves a entrenar y jugar.', 'Via libera dallo staff medico! {0}: è tutto alle spalle e torni ad allenarti e giocare.|Via libera dallo staff medico! {0}: è tutto alle spalle e torni ad allenarti e giocare.', 'Feu vert du service médical ! {0} : c’est derrière toi, tu reprends l’entraînement et les matchs.|Feu vert du service médical ! {0} : c’est derrière toi, tu reprends l’entraînement et les matchs.'),
    voltouTit: X('De volta!', 'Back!', '¡De vuelta!', 'Di nuovo in campo!', 'De retour !'),
    // a fisioterapia
    fisioJa: X('Você já fez a fisioterapia desta semana. Volte na semana que vem.', 'You already did this week’s physio. Come back next week.', 'Ya hiciste la fisioterapia de esta semana. Vuelve la semana que viene.', 'Hai già fatto la fisioterapia di questa settimana. Torna la prossima.', 'Tu as déjà fait la kiné de cette semaine. Reviens la semaine prochaine.'),
    fisioTit: X('Fisioterapia', 'Physio', 'Fisioterapia', 'Fisioterapia', 'Kiné'),
    fisioOk: X('Você completou os 3 exercícios! A recuperação ficou 1 semana mais curta: volta prevista para {0}.', 'You completed all 3 exercises! Recovery is 1 week shorter: expected return on {0}.', '¡Completaste los 3 ejercicios! La recuperación se acortó 1 semana: vuelta prevista el {0}.', 'Hai completato tutti e 3 gli esercizi! Il recupero è più corto di 1 settimana: rientro previsto il {0}.', 'Tu as réussi les 3 exercices ! La convalescence raccourcit d’1 semaine : retour prévu le {0}.'),
    fisioFalhou: X('Olha, você não conseguiu completar os exercícios desta vez. O tempo de recuperação continua o mesmo, mas a presença conta para o clube.', 'Look, you could not complete the exercises this time. The recovery time stays the same, but showing up counts for the club.', 'Mira, esta vez no lograste completar los ejercicios. El tiempo de recuperación sigue igual, pero la asistencia cuenta para el club.', 'Guarda, questa volta non sei riuscito a completare gli esercizi. Il tempo di recupero resta uguale, ma la presenza conta per il club.', 'Écoute, tu n’as pas réussi les exercices cette fois. Le délai ne change pas, mais ta présence compte pour le club.'),
    fisioSem: X('A clínica não abriu agora (o arquivo da fisioterapia não carregou). Tente de novo.', 'The clinic could not open right now (the physio file did not load). Try again.', 'La clínica no abrió ahora (el archivo de la fisioterapia no cargó). Inténtalo de nuevo.', 'La clinica non ha aperto adesso (il file della fisioterapia non si è caricato). Riprova.', 'La clinique n’a pas pu ouvrir (le fichier de kiné ne s’est pas chargé). Réessaie.'),
    ftNome: X('Fisioterapeuta', 'Physio', 'Fisioterapeuta', 'Fisioterapista', 'Kiné'), ftSala: X('Clínica de fisioterapia do clube', 'Club physio clinic', 'Clínica de fisioterapia del club', 'Clinica di fisioterapia del club', 'Clinique de kiné du club'),
    confQ: X('reação no médico', 'reaction at the doctor', 'reacción con el médico', 'reazione dal medico', 'réaction chez le médecin'),
  };
  // as habilidades (o nome que aparece no relatório)
  const HAB = {
    chute: X('Chute', 'Shooting', 'Tiro', 'Tiro', 'Tir'), passe: X('Passe', 'Passing', 'Pase', 'Passaggio', 'Passe'), efeito: X('Efeito', 'Curl', 'Efecto', 'Effetto', 'Effet'),
    velocidade: X('Velocidade', 'Speed', 'Velocidad', 'Velocità', 'Vitesse'), resistencia: X('Resistência', 'Stamina', 'Resistencia', 'Resistenza', 'Endurance'), drible: X('Drible', 'Dribbling', 'Regate', 'Dribbling', 'Dribble'),
    dominio: X('Domínio', 'First touch', 'Control', 'Controllo', 'Contrôle'), forca: X('Força', 'Strength', 'Fuerza', 'Forza', 'Force'), recuperacao: X('Recuperação', 'Recovery', 'Recuperación', 'Recupero', 'Récupération'),
    cruzamento: X('Cruzamento', 'Crossing', 'Centro', 'Cross', 'Centre'), finalizacao: X('Finalização', 'Finishing', 'Definición', 'Finalizzazione', 'Finition'), cabeceio: X('Cabeceio', 'Heading', 'Cabezazo', 'Colpo di testa', 'Jeu de tête'),
    defesa: X('Defesa', 'Defending', 'Defensa', 'Difesa', 'Défense'), desarme: X('Desarme', 'Tackling', 'Entrada', 'Contrasto', 'Tacle'), goleiro: X('Goleiro', 'Goalkeeping', 'Portero', 'Portiere', 'Gardien'),
  };

  function criar(C) {
    const api = C.api, M = C.M, T = C.T, dd = C.dd, S = api.S;
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const fmt = (s, ...a) => { let o = String(s); if (o.indexOf('|') >= 0) { const q = o.split('|'); o = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { o = o.split('{' + i + '}').join(String(v)); }); return o; };
    const tt = (k, ...a) => fmt(T(k), ...a);
    const metro = () => { const d = dd(); return d.metro || (d.metro = {}); };
    const L0 = () => metro().lesao || null;
    const ativa = () => { const L = L0(); return L && (dd().dia | 0) < (L.fim | 0) ? L : null; };
    const lesApi = () => { try { const sb = C.SB(); return sb && sb.lesaoApi ? sb.lesaoApi : null; } catch (e) { return null; } };
    const data = (dia) => (typeof Calendario !== 'undefined' ? Calendario.longo(dd(), dia) : String(dia));
    function duracaoTxt(n) {
      if (n >= 330) return T(TX.umAno);
      if (n < 14) return tt(TX.dias, n);
      if (n < 70) return tt(TX.semanas, Math.round(n / 7));
      return tt(TX.meses, Math.max(2, Math.floor(n / 30 + 0.25)));
    }
    const semanaDe = (L, dia) => Math.max(0, Math.floor(((dia | 0) - (L.ini | 0)) / 7));   // (o dia da lesão conta como a semana 0: a fisioterapia feita nele vale para a primeira semana)
    const Lx = { med: null, atores: null };

    // ---------------------------------------------------------------- o sorteio do diagnóstico
    function sortear(tipo) {
      const grave = tipo === 'grave', pool = DIAG.filter((x) => (grave ? x.g.indexOf('g') >= 0 : x.g.indexOf('m') >= 0));
      let tot = 0; for (const x of pool) tot += x.p; let r = Math.random() * tot, D = pool[0];
      for (const x of pool) { r -= x.p; if (r <= 0) { D = x; break; } }
      const I = SB() && SB().info ? SB().info() : null, kI = 1 + Math.max(0, Math.min(10, ((I && I.idade) | 0) - 30)) * 0.05;   // (9.13.0, pedido do Herick) depois dos 30 a lesão demora mais: 5% por ano, até 50%
      return { D, dias: Math.min(365, Math.round((D.min + Math.floor(Math.random() * (D.max - D.min + 1))) * kI)) };
    }
    function criarLesao(tipo, forcarId, forcarDias) {
      const d = dd(), s = sortear(tipo), D = (forcarId && DIAG_DE[forcarId]) || s.D, dias0 = forcarDias || (forcarId ? Math.min(365, D.min + Math.floor(Math.random() * (D.max - D.min + 1))) : s.dias), dias = Espectros.virou('saudavelP') && !forcarDias ? Math.max(1, Math.round(dias0 * 0.75)) : dias0;   // (8.16.0) Muito saudável: volta um quarto antes
      const ini = (d.dia | 0) + 1;                                       // (o dia do jogo ainda é o dia do jogo: a recuperação conta a partir do seguinte)
      const L = { id: D.id, ini, fim: ini + dias, total: dias, fs: {}, meses: 0, jogosLog: [], nomeTxt: T(D.nome), reac: null };
      metro().lesao = L;
      const la = lesApi(); if (la) la.limparMotor();
      C.gravar(); return L;
    }

    // (8.4.2, pedido do Herick) a lesão que não veio do campo (o assalto do eventosRua2.js): entra na carreira sem a cena do médico do clube
    //   (o hospital já é a cena de lá) e o resto é igual: o mapa no modo lesionado, a fisioterapia semanal e a volta
    function deFora(id) { if (!DIAG_DE[id]) return null; const L = criarLesao('media', id); try { const la = lesApi(); if (la) la.fecharVagas(); } catch (e) { /* sem clube */ } return L; }
    const resumo = (L) => T(DIAG_DE[L.id].nome) + '\n\n' + tt(TX.resTxt, duracaoTxt(L.total), data(L.fim));

    // ---------------------------------------------------------------- A SALA DO DEPARTAMENTO MÉDICO (mtMed)
    const tem = (nome) => nome === 'mtMed' || nome === 'mtFisio';
    function construir(nome, A) {
      const k = C.K(); if (!k) return null;
      if (nome === 'mtFisio') return construirFisio(A, k);
      if (nome !== 'mtMed') return null;
      const pxl = C.pxl, U = corClube(), c1 = U.camisa, D = Lx.med && DIAG_DE[Lx.med.L.id];
      const B = C.sala(A, { W: 7, D: 6, H: 3.2, fundo: 0x0c1016, dist: 6.0, baixo: '#dfe8ee', alto: '#f4f8fa', friso: c1, porta: '#8a98a4', capacho: c1, piso: C.PISO.lajota('#e8eef2', '#c9d2da') }), { x0, x1, z0 } = B;
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, c, x, y, z);
      // a maca (oeste do meio): o jogador senta nela de frente para o sul
      bx(1.9, 0.08, 0.72, '#3a8ac8', -1.2, 0.66, -1.1); bx(1.9, 0.04, 0.72, '#f4f8fa', -1.2, 0.74, -1.1); bx(0.5, 0.06, 0.6, '#f4f8fa', -2.0, 0.78, -1.1);
      for (const [dx, dz] of [[-0.85, -0.3], [0.85, -0.3], [-0.85, 0.3], [0.85, 0.3]]) bx(0.06, 0.66, 0.06, '#c9ced4', -1.2 + dx, 0, -1.1 + dz);
      B.bloq(-1.2, -1.1, 1.95, 0.76);
      bx(0.26, 0.08, 0.2, '#7ab8e8', -0.55, 0.78, -1.0);                  // a bolsa de gelo
      // o negatoscópio (parede norte) com o raio-x da lesão
      bx(1.5, 1.0, 0.08, '#c9ced4', 0.9, 1.25, z0 + 0.06);
      B.decal({ x: 0.9, y: 1.3, z: z0 + 0.105, w: 1.36, h: 0.88, ry: 0, ppm: 60, d: (g, w, h) => raioX(g, w, h, D ? D.reg : 'perna') });
      B.bloq(0.9, z0 + 0.1, 1.5, 0.2);
      // a mesa do médico (leste) com o computador e a cadeira; o armário de remédios; o escudo
      bx(1.3, 0.06, 0.7, '#f4f0e6', x1 - 1.0, 0.74, -0.4); for (const [dx, dz] of [[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]]) bx(0.05, 0.74, 0.05, '#8a9098', x1 - 1.0 + dx, 0, -0.4 + dz);
      bx(0.5, 0.34, 0.06, '#1c1c1f', x1 - 1.0, 0.8, -0.65); bx(0.44, 0.28, 0.02, '#3f7ad0', x1 - 1.0, 0.83, -0.61); B.bloq(x1 - 1.0, -0.4, 1.32, 0.72);
      bx(0.8, 1.8, 0.4, '#f4f8fa', x0 + 0.5, 0, z0 + 0.25); for (let i = 0; i < 3; i++) bx(0.7, 0.02, 0.36, '#c9ced4', x0 + 0.5, 0.5 + i * 0.5, z0 + 0.26); bx(0.06, 0.2, 0.02, '#3fa34a', x0 + 0.5, 1.5, z0 + 0.46); bx(0.2, 0.06, 0.02, '#3fa34a', x0 + 0.5, 1.57, z0 + 0.46); B.bloq(x0 + 0.5, z0 + 0.25, 0.82, 0.42);
      k.quadro(B, 'L', -1.8, 1.7, 0.9, 0.9, (g, w, h) => { pxl(g, '#f4f8fa', 0, 0, w, h); g.fillStyle = c1; g.beginPath(); g.moveTo(w * 0.2, h * 0.15); g.lineTo(w * 0.8, h * 0.15); g.lineTo(w * 0.8, h * 0.55); g.lineTo(w * 0.5, h * 0.88); g.lineTo(w * 0.2, h * 0.55); g.closePath(); g.fill(); }, { ppm: 30 });
      k.luz(B, 0xf4f8ff, 0.55, 9, 0, 2.8, -0.6); k.luz(B, 0xfff0dc, 0.25, 5, -0.4, 2.0, 1.2);
      return C.pronto(B);
    }
    // o raio-x em pixel: o osso branco no fundo azul-escuro; a parte machucada com um risco vermelho
    function raioX(g, w, h, reg) {
      const p = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
      p('#0c1a2a', 0, 0, w, h); p('#1a3048', 2, 2, w - 4, h - 4);
      const O = '#e8f0f8', O2 = '#a8c0d8', V = '#e8402f';
      if (reg === 'tronco' || reg === 'ombro') {
        p(O, w / 2 - 2, 6, 4, h - 12);                                   // a coluna
        for (let i = 0; i < 6; i++) { const y = 10 + i * (h - 22) / 6; p(O2, w / 2 - 22 + i, y, 18 - i, 2); p(O2, w / 2 + 4, y, 18 - i, 2); }
        if (reg === 'ombro') { p(O, w / 2 - 30, 8, 26, 3); p(O, w / 2 + 4, 8, 26, 3); p(V, w / 2 - 18, 6, 2, 7); }
        else p(V, w / 2 + 12, 10 + 3 * (h - 22) / 6 - 2, 2, 6);
        return;
      }
      if (reg === 'pe') { p(O, 16, h * 0.3, 8, h * 0.4); p(O, 16, h * 0.62, w - 34, 7); for (let i = 0; i < 4; i++) p(O2, w - 30 + i * 4, h * 0.62 - 6 + i, 3, 14); p(V, w - 26, h * 0.62 - 2, 2, 11); return; }
      // perna e joelho: o fêmur em cima, a tíbia e a fíbula embaixo, a patela no meio
      p(O, w / 2 - 5, 4, 10, h / 2 - 6); p(O2, w / 2 - 8, h / 2 - 4, 16, 6); p(O, w / 2 - 4, h / 2 + 3, 8, h / 2 - 7); p(O2, w / 2 + 7, h / 2 + 5, 3, h / 2 - 10); p(O, w / 2 + 6, h / 2 - 8, 6, 6);
      if (reg === 'joelho') p(V, w / 2 - 9, h / 2 - 1, 18, 2); else p(V, w / 2 + 6, h * 0.72, 6, 2);
    }
    function corClube() { const f = M.lazer && M.lazer._fns; if (f && f.corClube) try { return f.corClube(); } catch (e) { /* nada */ } return { camisa: '#c8202e', listra: '#f4f4f0', calcao: '#f4f4f0' }; }
    // ---------------------------------------------------------------- (8.0.28, pedido do Herick) A SALA DA FISIOTERAPIA (mtFisio): cada exercício com o boneco fazendo
    //   as estações (x, z do lugar onde o jogador fica): A = de pé (espaldar, elástico e os cones no chão), B = a prancha, D = o disco, C = a maca, E = o colchonete
    const EST = { A: { x: -2.3, z: -1.1 }, B: { x: -0.2, z: -1.2 }, D: { x: 1.2, z: -1.2 }, C: { x: 2.9, z: -1.35 }, E: { x: 0.9, z: 1.3 } };
    const EST_DE = { agacha: 'A', pantu: 'A', mobil: 'A', cones: 'A', prancha: 'B', disco: 'D', iso: 'C', ponte: 'E' };
    const CONES = ['#d83a3a', '#3a6ad8', '#e8c22a', '#3aa85a', '#f08a2a', '#8a4ad0'];
    const coneXZ = (i) => { const a = -1.15 + i * 0.46; return [EST.A.x + Math.sin(a) * 0.95, EST.A.z + 0.25 + Math.cos(a) * 0.95]; };
    function construirFisio(A, k) {
      const pxl = C.pxl, U = corClube(), c1 = U.camisa;
      const B = C.sala(A, { W: 8, D: 6, H: 3.2, fundo: 0x0c1016, dist: 6.2, baixo: '#cfe4d8', alto: '#f2f8f4', friso: '#3fa36a', porta: '#8a98a4', capacho: c1, piso: C.PISO.borracha('#9ab8a6', '#86a492') }), { x0, x1, z0 } = B;
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, c, x, y, z);
      // A: o espaldar na parede norte, o elástico preso nele e os cones coloridos no chão
      for (let i = 0; i < 6; i++) bx(0.06, 2.2, 0.06, '#c9a46a', EST.A.x - 0.75 + i * 0.3, 0, z0 + 0.12); for (let j = 0; j < 8; j++) bx(1.6, 0.04, 0.04, '#d8b47a', EST.A.x, 0.25 + j * 0.26, z0 + 0.12);
      B.bloq(EST.A.x, z0 + 0.12, 1.7, 0.2); bx(0.05, 0.7, 0.05, '#e8402f', EST.A.x - 0.3, 0.6, z0 + 0.18); bx(0.05, 0.7, 0.05, '#e8402f', EST.A.x + 0.3, 0.6, z0 + 0.18);   // os elásticos pendurados no espaldar
      CONES.forEach((cor, i) => { const [cx, cz] = coneXZ(i); bx(0.16, 0.04, 0.16, cor, cx, 0, cz); bx(0.1, 0.12, 0.1, cor, cx, 0.04, cz); bx(0.05, 0.08, 0.05, '#f4f4f0', cx, 0.16, cz); });
      // B e D: as bases da prancha e do disco (a parte que balança é peça solta: o entrou monta)
      bx(1.1, 0.03, 0.8, '#3a4a5a', EST.B.x, 0, EST.B.z); bx(1.0, 0.03, 1.0, '#3a4a5a', EST.D.x, 0, EST.D.z);
      // C: a maca (o jogador senta na borda sul)
      bx(1.9, 0.08, 0.7, '#3fa36a', EST.C.x, 0.66, EST.C.z - 0.3); bx(1.9, 0.04, 0.7, '#f4f8fa', EST.C.x, 0.74, EST.C.z - 0.3);
      for (const [dx, dz] of [[-0.85, -0.28], [0.85, -0.28], [-0.85, 0.28], [0.85, 0.28]]) bx(0.06, 0.66, 0.06, '#c9ced4', EST.C.x + dx, 0, EST.C.z - 0.3 + dz); B.bloq(EST.C.x, EST.C.z - 0.3, 1.95, 0.74);
      // E: o colchonete
      B.decal({ x: EST.E.x, y: 0.014, z: EST.E.z, w: 2.0, h: 0.8, ry: 0, plano: 'h', ppm: 16, d: (g, w, h) => { pxl(g, '#2a7a8a', 0, 0, w, h); pxl(g, '#1f5a66', 0, 0, w, 1); pxl(g, '#1f5a66', 0, h - 1, w, 1); } });
      // o quadro do corpo humano, a bola suíça, a mesa da fisioterapeuta
      k.quadro(B, 'N', 1.6, 1.7, 1.0, 1.2, (g, w, h) => { pxl(g, '#f4f8fa', 0, 0, w, h); pxl(g, '#e8c49a', w / 2 - 3, 4, 6, 6); pxl(g, '#3f7ad0', w / 2 - 5, 11, 10, 12); pxl(g, '#3f7ad0', w / 2 - 9, 12, 3, 10); pxl(g, '#3f7ad0', w / 2 + 6, 12, 3, 10); pxl(g, '#1c2a36', w / 2 - 5, 24, 4, 14); pxl(g, '#1c2a36', w / 2 + 1, 24, 4, 14); pxl(g, '#e8402f', w / 2 + 1, 30, 4, 2); }, { moldura: '#c9ced4', ppm: 30 });
      bx(0.6, 0.6, 0.6, '#e8742a', x1 - 0.6, 0, 1.9); B.bloq(x1 - 0.6, 1.9, 0.62, 0.62);
      bx(1.2, 0.06, 0.6, '#f4f0e6', x0 + 0.9, 0.74, 1.6); for (const [dx, dz] of [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]]) bx(0.05, 0.74, 0.05, '#8a9098', x0 + 0.9 + dx, 0, 1.6 + dz); B.bloq(x0 + 0.9, 1.6, 1.22, 0.62);
      k.luz(B, 0xf4fff8, 0.55, 10, 0, 2.8, -0.4); k.luz(B, 0xfff0dc, 0.25, 6, 0.4, 2.0, 1.4);
      const R = C.pronto(B);
      // as peças que balançam (montadas aqui para o entrou achar): a prancha e o disco
      const mk = (fn) => { const G = new A.Geo(); fn(G); const m = G.malha(A.MAT); R.grupo.add(m); return m; };
      R.lsPrancha = mk((G) => { G.box(1.0, 0.05, 0.42, '#b88a4a', 0, 0.1, 0); G.box(0.12, 0.1, 0.12, '#5a3a22', 0, 0.02, 0); }); R.lsPrancha.position.set(EST.B.x, 0, EST.B.z);
      R.lsDisco = mk((G) => { G.box(0.62, 0.1, 0.62, '#3a6ad8', 0, 0.06, 0); G.box(0.5, 0.02, 0.5, '#5a8af0', 0, 0.16, 0); }); R.lsDisco.position.set(EST.D.x, 0, EST.D.z);
      return R;
    }
    // ---- as poses (o mesmo jeito da academia: o quadril é a origem; yaw = para onde vão os pés; th = o tronco; coxa/canela = o ângulo com o chão)
    const lerp = (a, b, k) => a + (b - a) * k, sv = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    const escA = (A) => (A.opt && A.opt.escala) || 1;
    function deitar(A, o) {
      const m = A.m, r = m.raiz, es = escA(A), th = o.th;
      r.rotation.set(0, o.yaw, th);
      const ox = -0.74 * es * Math.sin(th), oy = 0.74 * es * Math.cos(th), cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
      r.position.set(o.x - ox * cy, o.y - oy, o.z + ox * sy); m.corpo.rotation.set(0, o.gira || 0, 0); m.corpo.position.y = 0;
      const fi = o.coxa + Math.PI / 2 - th, ka = o.canela - o.coxa, ab = o.abre || 0;
      m.pernaE.rotation.set(ab, 0, fi + (o.difE || 0)); m.pernaD.rotation.set(-ab - (o.ladoD || 0), 0, fi + (o.difD || 0));
      usarJoelhos(m, Math.min(-0.001, ka + (o.joeE || 0)), Math.min(-0.001, ka + (o.joeD || 0)));
      if (A.blob) A.blob.position.set(o.x, 0.02, o.z);
    }
    function bracosA(A, abre, frente, cot) { const m = A.m; m.bracoE.rotation.set(abre, 0, frente); m.bracoD.rotation.set(-abre, 0, frente); usarCotovelo(m.bracoE, 0, cot || 0.001); usarCotovelo(m.bracoD, 0, cot || 0.001); }
    // de pé, com inclinação de lado (rx) e para a frente (rz) e a altura (y): a perna direita pode sair do lugar
    function dePe(A, x, z, yaw, o) {
      const m = A.m, r = m.raiz; o = o || {};
      r.position.set(x, o.y || 0, z); r.rotation.set(o.rx || 0, yaw, o.rz || 0); m.corpo.rotation.set(0, o.gira || 0, 0); m.corpo.position.y = 0;
      m.pernaE.rotation.set(o.abE || 0, 0, o.fE || 0); m.pernaD.rotation.set(-(o.abD || 0), 0, o.fD || 0);
      usarJoelhos(m, Math.min(-0.001, o.jE || -0.001), Math.min(-0.001, o.jD || -0.001));
      if (A.blob) A.blob.position.set(x, 0.02 + (o.y || 0) * 0.2, z);
    }
    // o boneco do jogador e a fisioterapeuta (o entrou do metropole chama com a tela preta)
    function entrouFisio(R) {
      const s = S(), U = corClube(), f = M.lazer && M.lazer._fns;
      let apJ = {}; try { apJ = api.aparenciaNaPartida() || {}; } catch (e) { apJ = {}; }
      if (!apJ.pele || !apJ.cabelo) apJ = Object.assign(api.apFixa(77, fem() ? 'F' : 'M'), apJ);
      Lx.atores = [];
      const eu = api.criarNPCFixo(apJ, fem(), 1, [U.camisa, U.calcao || '#1c1c1f', U.listra || '#f4f4f0', '#f4f4f0']); eu.tipo = 'lsFis'; Lx.atores.push(eu);
      if (f && f.vestir) try { f.vestir(eu, apJ, U, f.numClube ? f.numClube() : 10, '', false, fem()); } catch (e) { /* fica com a roupa do NPC */ }
      const ft = api.criarNPCFixo(api.apFixa(944, 'F'), true, 1, ['#f4f8fa', '#3fa36a', '#f4f8fa', '#f4f8fa']); ft.tipo = 'cena'; Lx.atores.push(ft);
      s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.lsFt = { A: ft, nome: T(TX.ftNome), voz: 0 };
      Object.assign(Lx.fis, { eu, ft, R, ex: null, st: null, fim: 0, ok: false, t: 0, sm: {} });
      C.emPe(eu, EST.A.x, EST.A.z, SUL); C.emPe(ft, EST.A.x + 1.2, EST.A.z + 0.5, OESTE); C.esconderJog(true);
    }
    // a pose de cada exercício a partir do estado do minijogo (o tick do metropole chama: roda DEPOIS do poseAtor da cidade)
    function tick(dt) {
      const F = Lx.fis; if (!F || !F.eu || !F.ex) return; const A = F.eu, ex = F.ex, st = F.st || {}, E = EST[EST_DE[ex]], sm = F.sm; F.t += dt;
      const ir = (k, alvo, vel) => { sm[k] = sm[k] == null ? alvo : sm[k] + (alvo - sm[k]) * Math.min(1, dt * (vel || 8)); return sm[k]; };
      A.x = E.x; A.z = E.z; A.andando = false; A.sentado = false;
      if (F.fim > 0) F.fim -= dt;
      const festa = F.fim > 0 && F.ok, triste = F.fim > 0 && !F.ok;
      if (ex === 'agacha') {
        const k = ir('k', festa ? 0 : st.hit > 0 ? 1 : 0.15 + 0.55 * (st.k || 0), 10), es = escA(A), Lc = 0.37 * es, coxa = lerp(-Math.PI / 2 + 0.02, -0.12, k), canela = lerp(-Math.PI / 2 - 0.02, -2.2, k), th = lerp(0, -0.35, k);
        const fx = Lc * Math.cos(coxa) + Lc * Math.cos(canela), hy = -(Lc * Math.sin(coxa) + Lc * Math.sin(canela)) + 0.035;
        deitar(A, { x: E.x, y: hy, z: E.z - fx, yaw: SUL, th, coxa, canela, abre: 0.16 + 0.1 * k });
        if (festa) bracosA(A, 0.3, 2.9, 0.2); else bracosA(A, 0.12, 1.45 - 0.2 * k, 0.15);   // segurando o elástico na frente
      } else if (ex === 'pantu') {
        const k = ir('k', festa ? 0 : st.hit > 0 ? 1 : 0.1 + 0.2 * (st.k || 0), 12);
        dePe(A, E.x, E.z, SUL, { y: 0.1 * k, fE: -0.05 * k, fD: -0.05 * k });
        if (festa) bracosA(A, 0.3, 2.9, 0.2); else { A.m.bracoE.rotation.set(0.55, 0, 0.35); A.m.bracoD.rotation.set(-0.55, 0, 0.35); usarCotovelo(A.m.bracoE, 0, 1.6); usarCotovelo(A.m.bracoD, 0, 1.6); }   // as mãos na cintura
      } else if (ex === 'prancha') {
        const x = ir('x', triste ? (sm.x > 0 ? 1.2 : -1.2) : (st.x || 0), 12);
        dePe(A, E.x, E.z, SUL, { y: 0.15, rx: x * 0.32, abE: 0.18, abD: 0.18 }); bracosA(A, 1.35 + x * 0.2, 0, 0.1);
        if (F.R.lsPrancha) F.R.lsPrancha.rotation.set(-x * 0.28, 0, 0);
      } else if (ex === 'disco') {
        const x = ir('x', st.x || 0, 12), y = ir('y', st.y || 0, 12);
        dePe(A, E.x, E.z, SUL, { y: 0.17, rx: x * 0.3, rz: y * 0.3, fD: -0.55, jD: -1.5, abE: 0.06 }); bracosA(A, 1.3, 0.1, 0.1);
        if (F.R.lsDisco) F.R.lsDisco.rotation.set(-x * 0.25, 0, y * 0.25);
      } else if (ex === 'mobil') {
        const p = st.pad == null ? -1 : st.pad, j = ir('j', p === 0 ? 1 : 0), q = ir('q', p === 1 ? 1 : 0), t = ir('t', p === 2 ? 1 : 0), c = ir('c', p === 3 ? 1 : 0);
        dePe(A, E.x, E.z, SUL, { fD: 1.45 * j + 0.55 * t, jD: -1.7 * j - 0.05 * t, abD: 0.75 * q, gira: 0.7 * c, rx: -0.12 * q });
        bracosA(A, 0.25 + 0.9 * q, 0.15 + 1.2 * c, 0.1 + 0.6 * j);
      } else if (ex === 'cones') {
        const p = st.pad == null ? -1 : st.pad, alvo = p >= 0 ? -(-1.15 + p * 0.46) : 0, g = ir('g', alvo), on = ir('on', p >= 0 ? 1 : 0, 10);
        dePe(A, E.x, E.z, SUL, { gira: g, rz: -0.25 * on, fD: 0.5 * on, jD: -0.6 * on });
        A.m.bracoE.rotation.set(0.2, 0, 0.1); A.m.bracoD.rotation.set(-0.15 - 0.35 * on, 0, 0.2 + 0.75 * on); usarCotovelo(A.m.bracoE, 0, 0.2); usarCotovelo(A.m.bracoD, 0, 0.05);   // aponta para o cone
      } else if (ex === 'iso') {
        const y = ir('y', festa ? 1 : st.y || 0, 14);
        deitar(A, { x: E.x, y: 0.8, z: E.z - 0.05, yaw: SUL, th: -0.08, coxa: 0.02, canela: lerp(-Math.PI / 2 + 0.15, -0.05, y), abre: 0.12 });
        A.m.pernaE.rotation.z = Math.PI / 2 + 0.1; usarJoelhos(A.m, -1.45, Math.min(-0.001, lerp(-Math.PI / 2 + 0.17, -0.07, y)));   // só a perna direita estica
        bracosA(A, 0.35, -0.35, 0.05);
      } else if (ex === 'ponte') {
        const y = ir('y', festa ? 0 : st.y || 0, 14), es = escA(A);
        deitar(A, { x: E.x, y: lerp(0.15 * es, 0.42, y), z: E.z, yaw: LESTE, th: lerp(Math.PI / 2, Math.PI / 2 + 0.42, y), coxa: lerp(0.72, 0.12, y), canela: lerp(-0.95, -1.42, y), abre: 0.16 });
        bracosA(A, 0.12, -0.05, 0.02);
      }
      if (triste && ex !== 'prancha') { try { usarCabeca(A.m, 0.45); } catch (e) { /* nada */ } }
      // a fisioterapeuta: bate palma quando dá certo
      const ft = F.ft; if (ft && festa) { const m = ft.m, kk = (Math.sin(F.t * 14) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.25 * kk, 0, 1.15); m.bracoD.rotation.set(0.15 + 0.25 * kk, 0, 1.15); usarCotovelo(m.bracoE, -0.6, 0.6); usarCotovelo(m.bracoD, 0.6, 0.6); }
    }
    // a câmera de cada estação: o boneco à esquerda (o painel fica à direita da tela)
    function camEst(est, ex) {
      const E = EST[est];
      if (est === 'E') return { px: E.x + 1.3, py: 1.7, pz: E.z + 1.45, tx: E.x + 0.75, ty: 0.25, tz: E.z - 0.1 };   // (dentro da sala: a parede sul fica em z = 3)
      if (est === 'C') return { px: E.x + 0.4, py: 1.6, pz: E.z + 2.6, tx: E.x + 0.85, ty: 0.75, tz: E.z - 0.1 };
      if (ex === 'cones') return { px: E.x + 1.3, py: 2.0, pz: E.z + 3.0, tx: E.x + 0.9, ty: 0.55, tz: E.z + 0.3 };
      return { px: E.x + 1.2, py: 1.55, pz: E.z + 2.7, tx: E.x + 0.85, ty: 0.85, tz: E.z };
    }
    const CENA = {
      async ex(id) {
        const F = Lx.fis; if (!F || !F.eu) return; const est = EST_DE[id], E = EST[est];
        await api.preto(true, 220);
        F.ex = id; F.st = null; F.fim = 0; F.sm = {}; const A = F.eu;
        if (A.m) { A.m.raiz.rotation.set(0, SUL, 0); A.m.corpo.rotation.set(0, 0, 0); }
        C.emPe(F.ft, E.x + (est === 'C' ? 1.45 : est === 'E' ? -1.4 : -1.45), E.z + (est === 'C' ? 0.25 : est === 'E' ? 0.5 : -0.95), est === 'C' ? OESTE : est === 'E' ? LESTE : LESTE - 0.4);   // (à esquerda e atrás: fora da linha da câmera e longe dos braços abertos)   // (atrás e do lado: fora da frente da câmera)
        api.camCena(camEst(est, id)); tick(0.016);
        await api.preto(false, 220);
      },
      q(id, st) { const F = Lx.fis; if (F) F.st = st; },
      fim(id, ok) { const F = Lx.fis; if (F) { F.fim = 1.6; F.ok = !!ok; } },
    };
    // os bonecos da cena (o entrou do metropole chama aqui com a tela preta)
    function entrou(nome, R) {
      if (nome === 'mtFisio') { if (Lx.fis) entrouFisio(R); return; }
      if (nome !== 'mtMed' || !Lx.med) return;
      const s = S(), U = corClube(), f = M.lazer && M.lazer._fns;
      let apJ = {}; try { apJ = api.aparenciaNaPartida() || {}; } catch (e) { apJ = {}; }
      if (!apJ.pele || !apJ.cabelo) apJ = Object.assign(api.apFixa(77, fem() ? 'F' : 'M'), apJ);
      Lx.atores = [];
      const eu = api.criarNPCFixo(apJ, fem(), 1, [U.camisa, U.calcao || '#f4f4f0', U.listra || '#f4f4f0', '#1c1c1f']); eu.tipo = 'lsMed'; Lx.atores.push(eu);
      if (f && f.vestir) try { f.vestir(eu, apJ, U, f.numClube ? f.numClube() : 10, '', false, fem()); } catch (e) { /* fica com a roupa do NPC */ }
      C.sentarEm(eu, -1.2, -0.86, 0.78, SUL);                          // (a beira da maca: o quadril na borda e os joelhos para fora, z = -0.74)
      const semC = (C.semDe ? C.semDe(String(Lx.med.clube || 'clube')) : 7), medF = semC % 2 === 1;
      const med = api.criarNPCFixo(api.apFixa(900 + (semC % 50), medF ? 'F' : 'M'), medF, 1, ['#f4f8fa', '#3a4a5a', '#f4f8fa', '#f4f8fa']); med.tipo = 'cena'; Lx.atores.push(med);   // (o jaleco branco)
      C.emPe(med, 1.6, 0.6, OESTE);
      s.falantesExtra = s.falantesExtra || {};
      s.falantesExtra.lsEu = { A: eu, nome: (f && f.nomeJog ? f.nomeJog() : ''), voz: typeof PERSONAGEM !== 'undefined' && typeof PERSONAGEM.voz === 'number' ? PERSONAGEM.voz : 2 };
      s.falantesExtra.lsMed = { A: med, nome: T(medF ? TX.medicoF : TX.medicoM), voz: medF ? 0 : 3 };
      Lx.med.eu = eu; Lx.med.med = med; C.esconderJog(true);
    }
    function saiu(nome) {
      if (nome !== 'mtMed' && nome !== 'mtFisio') return; const s = S();
      if (s && s.falantesExtra) { delete s.falantesExtra.lsEu; delete s.falantesExtra.lsMed; delete s.falantesExtra.lsFt; }
      for (const A of Lx.atores || []) { try { api.descartarPessoa(A); } catch (e) { /* já saiu */ } } Lx.atores = null; C.esconderJog(false);
    }

    // ---------------------------------------------------------------- A CENA DO MÉDICO (o metropole.js chama com a tela preta, depois do jogo)
    async function lesionou(lesMotor, forcar) {
      const L = criarLesao(lesMotor && lesMotor.tipo === 'grave' ? 'grave' : 'media', forcar && forcar.id, forcar && forcar.dias);
      const la = lesApi(); Lx.med = { L, clube: la ? la.clube() : '' };
      const s = S();
      try {
        try { await api.preto(true, 300); } catch (e) { /* nada */ }
        if (s.dentro) await C.fechar(); else { try { C.desmontarHud(); } catch (e) { /* nada */ } }   // (o mapa ou o lugar em que ele estava sai antes: a sala do médico entra sozinha)
        s.manterPreto = true;
        await api.entrarEm({ nome: 'mtMed', x: s.jog.x - 0.4, z: s.jog.z, sai: 0 });
        s.manterPreto = false;
        if (s.dentro && s.dentro.nome === 'mtMed' && Lx.med.eu) await cenaMedico(L);
      } catch (e) { console.warn('[Lesão] cena do médico:', e); }
      finally {
        s.manterPreto = false; C.legenda('');
        try { Dialogo.esconder(); } catch (e) { /* nada */ }
        try { await api.preto(true, 400); } catch (e) { /* nada */ }
        try { api.camCena(null); } catch (e) { /* nada */ }
        try { api.esconderHud(false); } catch (e) { /* nada */ }
        try { if (s.dentro && s.dentro.nome === 'mtMed') await C.fechar(); } catch (e) { /* nada */ }
        Lx.med = null;
      }
      M.ocupado = false; await C.abrirMapa(); M.ocupado = true;
      try { await C.card({ tit: tt(TX.resTit, T(DIAG_DE[L.id].nome)), txt: tt(TX.resTxt, duracaoTxt(L.total), data(L.fim)) }); } catch (e) { /* nada */ }
      M.ocupado = false;
      return L;
    }
    async function cenaMedico(L) {
      const s = S(), V = Lx.med, eu = V.eu, med = V.med, D = DIAG_DE[L.id];
      s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      try { api.esconderHud(true); } catch (e) { /* nada */ }
      C.esconderJog(true);                                               // (o entrarEm põe o jogador de volta na porta: some de novo)
      const olhar = (A, B2) => { A.yawAlvo = Math.atan2(-(B2.z - A.z), B2.x - A.x); };
      const LARGA = { px: 1.6, py: 2.2, pz: 2.4, tx: -0.6, ty: 0.9, tz: -1.0 }, PERTO = { px: -0.3, py: 1.5, pz: 0.85, tx: -0.95, ty: 1.1, tz: -1.1 }, RX = { px: 1.6, py: 1.5, pz: 0.4, tx: 0.55, ty: 1.3, tz: -2.9 };
      api.camCena(LARGA); C.legenda(T(TX.sala)); await api.preto(false, 500);
      await api.andar(med, [[0.35, -0.6]], 1.0); C.legenda(''); olhar(med, eu); eu.yawAlvo = SUL + Math.max(-0.45, Math.min(0.45, Math.atan2(-(med.z - eu.z), med.x - eu.x) - SUL));   // (sentado na beira da maca: só vira um pouco para a médica; de frente para ela as pernas entravam na maca)
      const fala = (q, txt) => api.fala(q, fmt(txt));
      await fala('lsMed', T(TX.m1));
      api.camCena(PERTO); await fala('lsMed', T(TX.m2));
      // o raio-x
      await api.andar(med, [[-0.15, -2.2]], 1.0); med.yawAlvo = LESTE + 0.6; api.camCena(RX);
      await fala('lsMed', T(TX.m3));
      await fala('lsMed', tt(TX.diag, T(D.nome)));
      await fala('lsMed', T(D.ex));
      await api.andar(med, [[0.35, -0.6]], 1.0); olhar(med, eu); api.camCena(LARGA);
      await fala('lsMed', tt(TX.tempo, duracaoTxt(L.total), data(L.fim)));
      // a reação
      api.camCena(PERTO);
      const OPS = [TX.r0, TX.r1, TX.r2, TX.r3];
      let r = 0; try { r = await Escolha.mostrar(T(TX.reacQ), OPS.map((k) => fmt(T(k)))); } catch (e) { r = 0; }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      if (!(r >= 0 && r <= 3)) r = 0; L.reac = r;
      await fala('lsEu', T(OPS[r]));
      const la = lesApi();
      if (r === 1) { if (la) la.conf(1, 'reação no médico (focado)'); try { Espectros.mover('disciplinado', 1, 'lesão: foco na recuperação'); } catch (e) { /* ok */ } }
      if (r === 2) { try { Espectros.mover('confiante', -1, 'lesão: frustração'); } catch (e) { /* ok */ } }
      if (r === 3) { if (la) la.conf(-3, 'reação no médico (comemorou ficar sem jogar)'); try { Espectros.mover('humilde', -2, 'lesão: comemorou ficar sem jogar'); } catch (e) { /* ok */ } }
      await fala('lsMed', T([TX.m_r0, TX.m_r1, TX.m_r2, TX.m_r3][r]));
      api.camCena(LARGA);
      await fala('lsMed', T(TX.e1)); await fala('lsMed', T(TX.e2)); await fala('lsMed', T(TX.e3));
      C.gravar();
    }

    // ---------------------------------------------------------------- O MODO LESIONADO: os pulos e o relatório
    function perderHabilidade(L, linhas) {
      const d = dd(), meses = Math.floor(((d.dia | 0) - (L.ini | 0)) / 30);
      while ((L.meses | 0) < meses) {
        L.meses = (L.meses | 0) + 1;
        let at = null; try { at = api.atributosJogador(); } catch (e) { at = null; } if (!at) continue;
        const gk = (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.posicaoHist === 'GK'), nomes = Object.keys(HAB).filter((n) => typeof at[n] === 'number' && at[n] > 1 && (gk || n !== 'goleiro'));
        if (!nomes.length) continue;
        const n = pk(nomes), antes = +at[n], depois = Math.max(1, Math.round((antes - 0.3) * 100) / 100);
        at[n] = depois; try { PERSONAGEM.atributos = Object.assign({}, at); } catch (e) { /* nada */ }
        linhas.push(tt(TX.perda, T(HAB[n]), antes.toFixed(1).replace('.', ','), depois.toFixed(1).replace('.', ',')));
      }
    }
    function linhasJogos(L, linhas) {
      const la = lesApi(); if (la) la.fecharVagas();
      const J = L.jogosLog || []; L.jogosLog = [];
      if (!J.length) { linhas.push(T(TX.semJogos)); return; }
      const nos = la ? la.clube() : '';
      for (const j of J) linhas.push(tt(TX.jogo, j.comp, nos, j.nos, j.eles, j.adv, j.pago));
    }
    // anda os dias de verdade (o metropole.diaCerto: come, dorme, fecha os hábitos e vira o dia; com a lesão, os hábitos não contam)
    function etapaAgora() { try { const I = C.SB() && C.SB().info ? C.SB().info() : null; return I ? (I.etapa === 'fimTemporada' ? 'fim' : I.ferias ? 'ferias' : 'ok') : 'ok'; } catch (e) { return 'ok'; } }
    function andarAte(alvo) {                                           // (revisor) para na virada da temporada (ou no começo das férias): a serieb faz a festa e a temporada nova antes de seguir
      const e0 = etapaAgora(); let n = 0;
      while ((dd().dia | 0) < alvo && n++ < 400) { C.diaCerto(true); const e = etapaAgora(); if (e !== e0 && e !== 'ok') break; }
    }
    async function relatorio(L, d0, linhasFs) {
      const d = dd(), linhas = linhasFs.slice();
      linhasJogos(L, linhas); perderHabilidade(L, linhas);
      const acabou = (d.dia | 0) >= (L.fim | 0);
      if (!acabou) linhas.push(tt(TX.falta, duracaoTxt((L.fim | 0) - (d.dia | 0)), data(L.fim)));
      C.gravar(); M.infoCache = null; try { C.pintarHud(); } catch (e) { /* nada */ }
      await C.card({ tit: tt(TX.relTit, data(d0), data(d.dia)), txt: linhas.join('\n') });
      if (acabou) await recuperou(L);
    }
    async function recuperou(L) {
      const m = metro(); (m.lesoesHist = m.lesoesHist || []).push({ id: L.id, ini: L.ini, fim: L.fim, total: L.total }); if (m.lesoesHist.length > 20) m.lesoesHist.shift();
      m.lesao = null; { const d = dd(); d.ultFisico = d.ultTecnico = d.ativoDia = d.dia; } C.gravar(); M.infoCache = null; try { C.pintarHud(true); } catch (e) { /* nada */ }
      await C.card({ tit: T(TX.voltouTit), txt: tt(TX.voltou, T(DIAG_DE[L.id] ? DIAG_DE[L.id].nome : TX.voltouTit)) });
    }
    // PULAR SEMANA: a exigência da semana que termina (foi ou não à fisioterapia) e 7 dias (ou até a volta)
    async function pularSemana() {
      const L = ativa(); if (!L) return; const d = dd(), d0 = d.dia | 0, sem = semanaDe(L, d0), fsL = [];
      if (d0 >= (L.ini | 0)) {                                           // (revisor) cobra todas as semanas que fecharam desde a última cobrança (o dia pode ter virado sem o botão)
        for (let w = Math.max(0, (L.cobrado == null ? -1 : L.cobrado) + 1); w <= sem; w++) {
          const st = L.fs[w];
          if (st === 'ok') fsL.push(T(TX.fsOk)); else if (st === 'falhou') fsL.push(T(TX.fsFalhou)); else if (st === 'anuncio') fsL.push(T(TX.fsAnuncio));
          else { L.fs[w] = 'faltou'; const la = lesApi(), c = la ? la.conf(-3, 'faltou à fisioterapia') : null; fsL.push(c ? tt(TX.fsFaltou, c[0], c[1]) : tt(TX.fsFaltou, '-', '-')); }
        }
        L.cobrado = Math.max(L.cobrado == null ? -1 : L.cobrado, sem);
      }
      await api.preto(true, 350);
      andarAte(Math.min(d0 + 7, L.fim | 0));
      await api.preto(false, 350);
      await relatorio(L, d0, fsL);
    }
    // O ANÚNCIO DO MÊS: 30 s, até 30 dias (ou até a volta); sem fisioterapia e sem desconto, e o tempo da lesão não muda
    async function anuncioMes() {
      const L = ativa(); if (!L) return; const d = dd(), d0 = d.dia | 0, falta = (L.fim | 0) - d0, dias = Math.min(30, falta);
      const r = await C.card({ tit: T(TX.mesTit), txt: tt(TX.mesTxt, duracaoTxt(dias)), ops: [{ t: T(TX.mesVer), pri: true }, { t: T(TX.cancelar) }] });
      if (r !== 0) return;
      let ok = false; try { ok = await Anuncios.filme(30, { nome: 'lesao-pular-mes', tit: T(TX.mesTit), txt: T(TX.mesAd), fim: T(TX.mesFim) }); } catch (e) { console.warn('[Lesão] anúncio:', e); }
      if (!ok || !S() || !S().dados) { await C.avisoCard(T(TX.semAd), T(TX.mesTit)); return; }
      for (let w = semanaDe(L, d0); w < semanaDe(L, d0 + dias); w++) if (!L.fs[w]) L.fs[w] = 'anuncio';
      L.cobrado = Math.max(L.cobrado == null ? -1 : L.cobrado, semanaDe(L, d0 + dias) - 1);   // (as semanas que o anúncio atravessou; a semana em que ele chega fica aberta para a fisioterapia)
      await api.preto(true, 350);
      andarAte(d0 + dias);
      await api.preto(false, 350);
      await relatorio(L, d0, [T(TX.fsAnuncio)]);
    }
    // A FISIOTERAPIA (o ponto do mapa): uma vez por semana, os 3 exercícios
    async function fisio() {
      const L = ativa(); if (!L) return; const d = dd(), sem = semanaDe(L, d.dia | 0);
      if (L.fs[sem]) { await C.avisoCard(T(TX.fisioJa), T(TX.fisioTit)); return; }
      let mod = null; try { mod = await C.Fases.carregar('fisioMetro'); } catch (e) { mod = null; }
      if (!mod || !mod.sessao) { await C.avisoCard(T(TX.fisioSem), T(TX.fisioTit)); return; }
      // (8.0.28) a sala da clínica: o boneco faz cada exercício (a câmera do aparelho) e o painel do minijogo fica do lado
      const s = S(); let out = null; Lx.fis = {};
      try {
        await api.preto(true, 300); if (s.dentro) await C.fechar(); else { try { C.desmontarHud(); } catch (e) { /* nada */ } }
        s.manterPreto = true; await api.entrarEm({ nome: 'mtFisio', x: s.jog.x - 0.4, z: s.jog.z, sai: 0 }); s.manterPreto = false;
        s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } try { api.esconderHud(true); } catch (e) { /* nada */ } C.esconderJog(true);
        const temSala = !!(s.dentro && s.dentro.nome === 'mtFisio' && Lx.fis.eu);
        if (temSala) { try { await CENA.ex('agacha'); } catch (e) { /* nada */ } C.legenda(T(TX.ftSala)); await esperar(900); C.legenda(''); }
        out = await mod.sessao({ fem: fem(), lesao: T(DIAG_DE[L.id].nome), som: () => { try { api.som(); } catch (e) { /* nada */ } }, cena: temSala ? CENA : null });
      } catch (e) { console.warn('[Lesão] fisioterapia:', e); out = null; }
      finally {
        s.manterPreto = false; C.legenda('');
        try { await api.preto(true, 350); } catch (e) { /* nada */ }
        try { api.camCena(null); } catch (e) { /* nada */ } try { api.esconderHud(false); } catch (e) { /* nada */ }
        try { if (s.dentro && s.dentro.nome === 'mtFisio') await C.fechar(); } catch (e) { /* nada */ }
        Lx.fis = null; M.ocupado = false; try { await C.abrirMapa(); } catch (e) { /* nada */ } M.ocupado = true;
      }
      if (!out || out.cancelou) return;                                 // (desistiu antes de começar: a semana fica em aberto)
      if (out.ok) { L.fs[sem] = 'ok'; L.fim = Math.max((d.dia | 0) + 1, (L.fim | 0) - 7); C.gravar(); M.infoCache = null; try { C.pintarHud(); } catch (e) { /* nada */ } await C.card({ tit: T(TX.fisioTit), txt: tt(TX.fisioOk, data(L.fim)) }); }
      else { L.fs[sem] = 'falhou'; C.gravar(); try { C.pintarHud(); } catch (e) { /* nada */ } await C.card({ tit: T(TX.fisioTit), txt: T(TX.fisioFalhou) }); }
    }
    // (revisor) a volta que chegou sem os botões (o dia virou por outro caminho): o relatório final e a liberação
    const pendente = () => { const L = L0(); return !!(L && (dd().dia | 0) >= (L.fim | 0)); };
    async function fecharVolta() { const L = L0(); if (!L || (dd().dia | 0) < (L.fim | 0)) return; await relatorio(L, Math.max(L.ini | 0, (dd().dia | 0) - 7), []); }
    // o que a barra do mapa mostra
    function hud() {
      const L = ativa(); if (!L) return null; const d = dd(), falta = (L.fim | 0) - (d.dia | 0), fez = !!L.fs[semanaDe(L, d.dia | 0)];
      return { linha: tt(TX.hudLes, T(DIAG_DE[L.id].nome), duracaoTxt(falta), data(L.fim)), fisio: T(fez ? TX.hudFisioOk : TX.hudFisioNao), fez, curto: tt(TX.curLes, duracaoTxt(falta)),
        semana: T(TX.btSemana), semanaC: T(TX.btSemanaC), mes: T(falta <= 30 ? TX.btVolta : TX.btMes), mesC: T(TX.btMesC) };
    }
    return { tem, construir, entrou, saiu, tick, ativa, pendente, fecharVolta, lesionou, pularSemana, anuncioMes, fisio, hud, criarLesao, deFora, resumo, TX, DIAG, _fns: { recuperou, relatorio, perderHabilidade, duracaoTxt, semanaDe, raioX } };
  }

  window.FutebolJS.registrarFase({ id: 'lesaoMetro', nome: 'Lesão e fisioterapia', nucleoMinimo: '8.0.28', iniciar: async () => {}, criar, _tx: TX, DIAG });
})();
