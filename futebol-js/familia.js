/* =====================================================================
   FUTEBOL JS · familia.js · (8.0.58, pedido do Herick) A FAMÍLIA: OS 200 CORAÇÕES, O PEDIDO, O CASAMENTO, A GRAVIDEZ, A ADOÇÃO E O BEBÊ
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'familia' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.fam = criar(C)). Tudo acontece na cidade grande, com quem mora junto (mt().parceiro).
   - OS CORAÇÕES: com quem mora junto o teto sobe de 100 para 200 (cidade.js: Amizade.teto). A conta aparece no "+2" da tela (152/200).
   - O ANEL: a joalheria (Acessórios, Brilho Raro) vende três anéis de noivado (3.500, 8.000 e 18.000 fakes) para quem mora junto.
   - O PEDIDO (200 corações e o anel): o "Falar" de casa oferece o pedido; a cena na sala (ele se ajoelha, a caixinha, o sim de cada um).
     Noivos: o CASAMENTO fica para as próximas férias (junho ou dezembro: o serieb.js feriasApi.periodo). A festa simples (4.000) ou a
     completa (15.000, com a banda, as luzes e a mesa de doces). Os convidados: a lista do Zap Zap (lazerMetro.selecionar), até 20; o
     que sobrar vira gente da família e do clube (genéricos): a cena tem sempre 20 convidados.
   - A CERIMÔNIA: o motor das cenas das férias (feriasMetro.rodarCena) com o JARDIM DAS HORTÊNSIAS montado aqui (o arco de flores, o
     corredor de pétalas, as 20 cadeiras, a pista e as mesas da festa). 6 planos com a legenda embaixo (como a convocação): a chegada,
     o altar, a entrada, os votos (a escolha do jogador), o beijo e a festa. Depois: corações com os amigos que foram, a imprensa no
     dia seguinte e as mensagens no Zap Zap. Sem estar livre no começo das férias, a cerimônia espera (nunca some).
   - A GRAVIDEZ: noivos ou casados, o "Namorar" na cama tem 1% de chance (casaVida.js chama namorou). Gêneros diferentes:
       · ELA É QUEM MORA JUNTO (jogador homem): uns 24 a 34 dias depois ela conta em casa (o teste na mão; a resposta dele muda os
         corações). Ela PARA DE TRABALHAR (casaPar.js: semTrabalho), não vai junto para atividade física (academia, boliche,
         quadra, campinho) e pede DESEJOS (um a cada 2 a 4 dias, pelo celular): a coisa e o lugar; comprada lá, entregue em casa
         (+3 corações); passou do prazo, ela fica chateada (-3). A barriga cresce com os meses (o boneco dela). O parto: no dia,
         "a bolsa estourou", a cena na maternidade do hospital.
       · A JOGADORA (com o Cadu ou o João): a partir do dia 20, enjoo de manhã; no hospital, a Dra. Helena faz o ultrassom e conta.
         O clube dá a LICENÇA (mt().licenca: o serieb.js trata como a lesão: o salário segue, nada de jogo nem de hábito). No mapa, os
         botões viram "Pular 1 semana" e "Pular 1 mês" (cada mês, uma cena curta em casa com a legenda: o enxoval, o ultrassom do
         sexo, o berço, o chá de bebê...). No dia do parto, a maternidade. Depois: 2 ou 4 meses de licença e a volta ao clube.
       · MESMO GÊNERO: no lugar da gravidez, quem mora junto pede para ADOTAR (a cena em casa). Sim: a fila da adoção (30 dias) e o
         dia em que a assistente social traz o bebê.
   - O BEBÊ: o nome (6 sugestões ou um digitado), o berço de balanço em casa (no quarto, num ponto livre perto da cama) e duas ações:
     pegar no colo (o boneco embala) e balançar o berço. Cada uma, uma vez por dia, dá corações com a mãe/o pai.
   - Salva em mt().familia = { anel, noivo, casamento, casado, gravidez, adocao, bebe, desejo, imp, eventos } e mt().licenca (a licença
     da jogadora; o histórico em mt().licencasHist).
   DESEMPENHO: o berço é UMA malha (Geo) montada com a casa; o bebê no colo, a barriga, o teste e o anel são caixinhas presas no boneco.
   Na cerimônia, os convidados sentados viram uma malha cada (o congelar do cidade.js) e só os da frente descongelam para aplaudir.
   - (8.4.22) pedido, casamento, gravidez, adoção e filhos com a Violeta, o Índigo e o Breno. A Violeta casa de preto; o irmão fica na primeira fila. Os
     dois lugares da cena do pedido nunca têm parede ou móvel no meio (doisPontos).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const pk = (L) => L[Math.floor(Math.random() * L.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);

  // ------------------------------------------------------------------ AS CONTAS
  const TETO = 200, CHANCE = 0.01, GESTACAO = 270, DESCOBRE = [24, 34], SINTOMA = 20, ESPERA_ADOCAO = 30;
  const ANEIS = [{ preco: 3500, cor: '#d8dde4', pedra: '#e8f4ff' }, { preco: 8000, cor: '#e8c040', pedra: '#f4f8ff' }, { preco: 18000, cor: '#f0d060', pedra: '#bfe8ff' }];
  const PACOTES = [{ preco: 4000 }, { preco: 15000 }];
  const LIC_POS = [60, 120];
  const FISICO = { academia: 1, lazer: 1, quadra: 1, campo: 1 };          // aonde a grávida não vai (e a jogadora de licença não vai)
  const FEM_PAR = (id) => !NPC_HOMEM[id];

  // ------------------------------------------------------------------ OS TEXTOS
  const TX = {
    // a joalheria
    anelTit: X('Anéis de noivado', 'Engagement rings', 'Anillos de compromiso', 'Anelli di fidanzamento', 'Bagues de fiançailles'),
    anelTxt: X('A consultora abre a vitrine dos anéis de noivado. Com 200 corações, {0} vai querer ouvir o pedido.', 'The consultant opens the engagement ring case. With 200 hearts, {0} will want to hear the question.', 'La asesora abre la vitrina de los anillos de compromiso. Con 200 corazones, {0} va a querer escuchar la pregunta.', 'La consulente apre la vetrina degli anelli di fidanzamento. Con 200 cuori, {0} vorrà sentire la domanda.', 'La conseillère ouvre la vitrine des bagues de fiançailles. Avec 200 cœurs, {0} voudra entendre la demande.'),
    anel0: X('Solitário de prata', 'Silver solitaire', 'Solitario de plata', 'Solitario d’argento', 'Solitaire en argent'),
    anel1: X('Solitário de ouro', 'Gold solitaire', 'Solitario de oro', 'Solitario d’oro', 'Solitaire en or'),
    anel2: X('Diamante Brilho Raro', 'Brilho Raro diamond', 'Diamante Brilho Raro', 'Diamante Brilho Raro', 'Diamant Brilho Raro'),
    preco: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'),
    anelVer: X('Ver os acessórios', 'See the accessories', 'Ver los accesorios', 'Vedere gli accessori', 'Voir les accessoires'),
    anelOk: X('Anel na caixinha. Agora é esperar o momento certo.', 'The ring is in its box. Now wait for the right moment.', 'Anillo en su cajita. Ahora hay que esperar el momento justo.', 'Anello nella scatolina. Ora bisogna aspettare il momento giusto.', 'La bague est dans son écrin. Il ne reste qu’à attendre le bon moment.'),
    semDin: X('Faltam fakes para esse anel.', 'Not enough fakes for that ring.', 'Faltan fakes para ese anillo.', 'Mancano fakes per quell’anello.', 'Il manque des fakes pour cette bague.'),
    // o pedido
    pedTit: X('O pedido', 'The proposal', 'La propuesta', 'La proposta', 'La demande'),
    pedQ: X('O anel está no bolso. Fazer o pedido de casamento para {0} agora?', 'The ring is in your pocket. Propose to {0} now?', 'El anillo está en el bolsillo. ¿Pedirle matrimonio a {0} ahora?', 'L’anello è in tasca. Chiedere a {0} di sposarti adesso?', 'La bague est dans la poche. Demander {0} en mariage maintenant ?'),
    pedSim: X('Pedir agora', 'Propose now', 'Pedirlo ahora', 'Chiederlo adesso', 'Faire la demande'),
    pedNao: X('Hoje não, só conversar', 'Not today, just talk', 'Hoy no, solo charlar', 'Oggi no, solo parlare', 'Pas aujourd’hui, juste discuter'),
    pedFalta: X('Vocês já estão em 200 corações. Falta o anel: a Brilho Raro (Acessórios) tem os de noivado.', 'You’re at 200 hearts. All that’s missing is the ring: Brilho Raro (Accessories) has engagement rings.', 'Ya están en 200 corazones. Falta el anillo: Brilho Raro (Accesorios) tiene los de compromiso.', 'Siete a 200 cuori. Manca l’anello: la Brilho Raro (Accessori) ha quelli di fidanzamento.', 'Vous êtes à 200 cœurs. Il manque la bague : Brilho Raro (Accessoires) a celles de fiançailles.'),
    lp1: X('{0} respira fundo. Hoje é o dia.', '{0} takes a deep breath. Today is the day.', '{0} respira hondo. Hoy es el día.', '{0} fa un respiro profondo. Oggi è il giorno.', '{0} prend une grande inspiration. C’est aujourd’hui.'),
    lp2: X('Um joelho no chão. A caixinha abre.', 'One knee on the floor. The little box opens.', 'Una rodilla en el suelo. La cajita se abre.', 'Un ginocchio a terra. La scatolina si apre.', 'Un genou à terre. L’écrin s’ouvre.'),
    lp3: X('Noivos!', 'Engaged!', '¡Comprometidos!', 'Fidanzati!', 'Fiancés !'),
    eu1: X('Eu ensaiei isso umas cem vezes... {0}, casa comigo?', 'I rehearsed this about a hundred times... {0}, will you marry me?', 'Ensayé esto como cien veces... {0}, ¿te casas conmigo?', 'L’ho provato tipo cento volte... {0}, mi sposi?', 'J’ai répété ça une centaine de fois... {0}, tu veux m’épouser ?'),
    // o planejamento
    cTit: X('O casamento', 'The wedding', 'La boda', 'Il matrimonio', 'Le mariage'),
    cQuando: X('O casamento fica para as férias de {0} (a partir de {1}): o clube para e dá para fazer a festa com calma. Que festa vai ser?', 'The wedding will be in the {0} holidays (from {1}): the club stops and there’s time for the party. What kind of party?', 'La boda queda para las vacaciones de {0} (desde {1}): el club para y hay tiempo para la fiesta. ¿Qué fiesta va a ser?', 'Il matrimonio sarà nelle vacanze di {0} (dal {1}): il club si ferma e c’è tempo per la festa. Che festa sarà?', 'Le mariage aura lieu pendant les vacances de {0} (à partir du {1}) : le club s’arrête et on a le temps pour la fête. Quelle fête ?'),
    junho: X('junho', 'June', 'junio', 'giugno', 'juin'), dezembro: X('dezembro', 'December', 'diciembre', 'dicembre', 'décembre'),
    pac0: X('Cerimônia simples no jardim', 'Simple garden ceremony', 'Ceremonia sencilla en el jardín', 'Cerimonia semplice in giardino', 'Cérémonie simple au jardin'),
    pac1: X('Festa completa', 'Full party', 'Fiesta completa', 'Festa completa', 'Grande fête'),
    pacDif: X('A completa tem banda ao vivo no palco, varal de luzes e balões.', 'The full one has a live band on stage, string lights and balloons.', 'La completa tiene banda en vivo, guirnaldas de luces y globos.', 'Quella completa ha la band dal vivo, le luci appese e i palloncini.', 'La grande a un groupe live sur scène, une guirlande lumineuse et des ballons.'),
    convNome: X('Casamento', 'Wedding', 'Boda', 'Matrimonio', 'Mariage'),
    depois: X('Decidir depois', 'Decide later', 'Decidir después', 'Decidere dopo', 'Décider plus tard'),
    cSemDin: X('Faltam fakes para essa festa. Dá para escolher depois, conversando em casa.', 'Not enough fakes for that party. You can choose later, talking at home.', 'Faltan fakes para esa fiesta. Se puede elegir después, charlando en casa.', 'Mancano fakes per quella festa. Si può scegliere dopo, parlando a casa.', 'Il manque des fakes pour cette fête. Vous pourrez choisir plus tard, en discutant à la maison.'),
    cPlanejar: X('Planejar o casamento', 'Plan the wedding', 'Planear la boda', 'Organizzare il matrimonio', 'Préparer le mariage'),
    convTit: X('Convidados do casamento (até 20)', 'Wedding guests (up to 20)', 'Invitados de la boda (hasta 20)', 'Invitati al matrimonio (fino a 20)', 'Invités du mariage (jusqu’à 20)'),
    convResto: X('Os lugares que sobrarem ficam com a família e o pessoal do clube.', 'Empty seats go to family and people from the club.', 'Los lugares que sobren quedan para la familia y la gente del club.', 'I posti liberi vanno alla famiglia e alla gente del club.', 'Les places restantes iront à la famille et aux gens du club.'),
    convGrupo: X('Casamento de {0} e {1}', '{0} and {1}’s wedding', 'Boda de {0} y {1}', 'Matrimonio di {0} e {1}', 'Mariage de {0} et {1}'),
    convMinha: X('Vamos casar!! Vai ser nas férias de {0}, no Jardim das Hortênsias. Vocês são nossos convidados!', 'We’re getting married!! It’ll be in the {0} holidays, at the Hortensia Garden. You’re our guests!', '¡¡Nos casamos!! Va a ser en las vacaciones de {0}, en el Jardín de las Hortensias. ¡Ustedes son nuestros invitados!', 'Ci sposiamo!! Sarà nelle vacanze di {0}, al Giardino delle Ortensie. Siete nostri ospiti!', 'On se marie !! Ce sera pendant les vacances de {0}, au Jardin des Hortensias. Vous êtes nos invités !'),
    convR: [X('EU VOU!!', 'I’M COMING!!', '¡¡VOY!!', 'IO CI SONO!!', 'JE VIENS !!'), X('Não perco por nada!', 'Wouldn’t miss it for anything!', '¡No me lo pierdo por nada!', 'Non me lo perdo per niente!', 'Je ne raterais ça pour rien au monde !'), X('Já tô escolhendo a roupa', 'Already picking my outfit', 'Ya estoy eligiendo la ropa', 'Sto già scegliendo il vestito', 'Je choisis déjà ma tenue'), X('Que notícia boa! Parabéns, gente!', 'What great news! Congrats, you two!', '¡Qué buena noticia! ¡Felicidades!', 'Che bella notizia! Congratulazioni!', 'Quelle bonne nouvelle ! Félicitations !')],
    cMarcado: X('Casamento marcado para as férias de {0}. {1} convidados confirmados, o resto da festa fica com a família e o clube.', 'Wedding set for the {0} holidays. {1} guests confirmed, the rest of the seats go to family and the club.', 'Boda fijada para las vacaciones de {0}. {1} invitados confirmados, el resto queda para la familia y el club.', 'Matrimonio fissato per le vacanze di {0}. {1} invitati confermati, il resto dei posti va alla famiglia e al club.', 'Mariage prévu pour les vacances de {0}. {1} invités confirmés, le reste des places va à la famille et au club.'),
    cHoje: X('As férias começaram: hoje é o dia do casamento!', 'The holidays have started: today is the wedding day!', 'Empezaron las vacaciones: ¡hoy es el día de la boda!', 'Sono iniziate le vacanze: oggi è il giorno del matrimonio!', 'Les vacances ont commencé : c’est aujourd’hui le mariage !'),
    cIr: X('Ir para o jardim', 'Go to the garden', 'Ir al jardín', 'Andare al giardino', 'Aller au jardin'),
    // a cerimônia: as legendas dos 6 planos
    w1: [X('O Jardim das Hortênsias está pronto. Os vinte lugares estão ocupados.', 'The Hortensia Garden is ready. All twenty seats are taken.', 'El Jardín de las Hortensias está listo. Los veinte lugares están ocupados.', 'Il Giardino delle Ortensie è pronto. I venti posti sono occupati.', 'Le Jardin des Hortensias est prêt. Les vingt places sont prises.'),
      X('Céu aberto, cadeiras brancas e o arco de flores. Ninguém quer perder esse dia.', 'Clear skies, white chairs and the flower arch. Nobody wants to miss this day.', 'Cielo despejado, sillas blancas y el arco de flores. Nadie quiere perderse este día.', 'Cielo sereno, sedie bianche e l’arco di fiori. Nessuno vuole perdersi questo giorno.', 'Ciel dégagé, chaises blanches et arche de fleurs. Personne ne veut manquer ce jour.')],
    w1f: X('Na primeira fila: {0}.', 'In the front row: {0}.', 'En la primera fila: {0}.', 'In prima fila: {0}.', 'Au premier rang : {0}.'),
    w2: [X('{0} espera no altar. As mãos não param quietas.', '{0} waits at the altar. The hands won’t stay still.', '{0} espera en el altar. Las manos no se quedan quietas.', '{0} aspetta all’altare. Le mani non stanno ferme.', '{0} attend à l’autel. Les mains ne tiennent pas en place.'),
      X('{0} no altar, ajeitando a roupa pela décima vez.', '{0} at the altar, fixing the outfit for the tenth time.', '{0} en el altar, acomodándose la ropa por décima vez.', '{0} all’altare, sistemando il vestito per la decima volta.', '{0} à l’autel, ajuste sa tenue pour la dixième fois.')],
    w3: [X('A música muda. {0} entra pelo corredor de pétalas.', 'The music changes. {0} walks down the petal aisle.', 'La música cambia. {0} entra por el pasillo de pétalos.', 'La musica cambia. {0} entra nel corridoio di petali.', 'La musique change. {0} remonte l’allée de pétales.'),
      X('Todo mundo prende a respiração: {0} vem pelo corredor.', 'Everyone holds their breath: {0} comes down the aisle.', 'Todos contienen la respiración: {0} viene por el pasillo.', 'Tutti trattengono il respiro: {0} arriva lungo il corridoio.', 'Tout le monde retient son souffle : {0} remonte l’allée.')],
    w4: X('Os votos.', 'The vows.', 'Los votos.', 'Le promesse.', 'Les vœux.'),
    votoTit: X('Os seus votos', 'Your vows', 'Tus votos', 'Le tue promesse', 'Tes vœux'),
    voto: [X('Prometo estar do seu lado em cada vitória e em cada derrota. Você é a minha casa.', 'I promise to be by your side in every win and every loss. You are my home.', 'Prometo estar a tu lado en cada victoria y cada derrota. Tú eres mi casa.', 'Prometto di starti accanto in ogni vittoria e in ogni sconfitta. Sei la mia casa.', 'Je promets d’être à tes côtés à chaque victoire et à chaque défaite. Tu es ma maison.'),
      X('Prometo dividir a última fatia de pizza. Quase sempre.', 'I promise to share the last slice of pizza. Almost always.', 'Prometo compartir la última porción de pizza. Casi siempre.', 'Prometto di dividere l’ultima fetta di pizza. Quasi sempre.', 'Je promets de partager la dernière part de pizza. Presque toujours.'),
      X('Eu te amo. É isso.', 'I love you. That’s it.', 'Te amo. Eso es todo.', 'Ti amo. Tutto qui.', 'Je t’aime. C’est tout.')],
    votoR: [X('{0} não segura as lágrimas.', '{0} can’t hold back the tears.', '{0} no aguanta las lágrimas.', '{0} non trattiene le lacrime.', '{0} ne retient pas ses larmes.'),
      X('O jardim inteiro ri. {0} também.', 'The whole garden laughs. So does {0}.', 'Todo el jardín se ríe. {0} también.', 'Tutto il giardino ride. Anche {0}.', 'Tout le jardin rit. {0} aussi.'),
      X('Curto e direto. {0} sorri como se fosse o discurso mais bonito do mundo.', 'Short and direct. {0} smiles as if it were the most beautiful speech in the world.', 'Corto y directo. {0} sonríe como si fuera el discurso más lindo del mundo.', 'Breve e diretto. {0} sorride come se fosse il discorso più bello del mondo.', 'Court et direct. {0} sourit comme si c’était le plus beau discours du monde.')],
    w4b: X('As alianças. "Eu vos declaro casados."', 'The rings. "I now pronounce you married."', 'Los anillos. "Los declaro casados."', 'Le fedi. "Vi dichiaro sposati."', 'Les alliances. « Je vous déclare mariés. »'),
    w4bF: X('As alianças. "Eu vos declaro casadas."', 'The rings. "I now pronounce you married."', 'Los anillos. "Las declaro casadas."', 'Le fedi. "Vi dichiaro sposate."', 'Les alliances. « Je vous déclare mariées. »'),
    w5: [X('O beijo. As pétalas caem e o jardim inteiro aplaude.', 'The kiss. Petals fall and the whole garden applauds.', 'El beso. Caen los pétalos y todo el jardín aplaude.', 'Il bacio. Cadono i petali e tutto il giardino applaude.', 'Le baiser. Les pétales tombent et tout le jardin applaudit.'),
      X('O beijo! Chuva de pétalas, assobio na última fila e aplauso de todo mundo.', 'The kiss! A shower of petals, whistles from the back row and applause from everyone.', '¡El beso! Lluvia de pétalos, silbidos en la última fila y aplausos de todos.', 'Il bacio! Pioggia di petali, fischi dall’ultima fila e applausi di tutti.', 'Le baiser ! Pluie de pétales, sifflets au dernier rang et applaudissements.')],
    w6: [X('A festa vai até tarde. A primeira dança é de vocês dois.', 'The party goes on until late. The first dance belongs to you two.', 'La fiesta sigue hasta tarde. El primer baile es de ustedes dos.', 'La festa va avanti fino a tardi. Il primo ballo è vostro.', 'La fête dure tard. La première danse est pour vous deux.'),
      X('Luzes acesas, a pista cheia e a primeira dança de casados.', 'Lights on, a full dance floor and the first dance as a married couple.', 'Luces encendidas, la pista llena y el primer baile de casados.', 'Luci accese, la pista piena e il primo ballo da sposi.', 'Lumières allumées, piste pleine et première danse de mariés.')],
    w6f: X('{0} puxa o coro de "beija, beija".', '{0} starts the "kiss, kiss" chant.', '{0} arranca el coro de "beso, beso".', '{0} fa partire il coro "bacio, bacio".', '{0} lance le chant « un bisou, un bisou ».'),
    cFim: X('Casados! Os convidados levaram a festa para casa e a imprensa vai querer saber de tudo amanhã.', 'Married! The guests took the party home with them and the press will want to hear everything tomorrow.', '¡Casados! Los invitados se llevaron la fiesta a casa y la prensa va a querer saber todo mañana.', 'Sposati! Gli invitati si sono portati la festa a casa e domani la stampa vorrà sapere tutto.', 'Mariés ! Les invités ont emporté la fête avec eux et la presse voudra tout savoir demain.'),
    cFimF: X('Casadas! Os convidados levaram a festa para casa e a imprensa vai querer saber de tudo amanhã.', 'Married! The guests took the party home with them and the press will want to hear everything tomorrow.', '¡Casadas! Los invitados se llevaron la fiesta a casa y la prensa va a querer saber todo mañana.', 'Sposate! Gli invitati si sono portati la festa a casa e domani la stampa vorrà sapere tutto.', 'Mariées ! Les invités ont emporté la fête avec eux et la presse voudra tout savoir demain.'),
    // a gravidez de quem mora junto
    gTit: X('Uma notícia', 'Some news', 'Una noticia', 'Una notizia', 'Une nouvelle'),
    gResp: X('Responder', 'Answer', 'Responder', 'Rispondere', 'Répondre'),
    gOp: [X('Sério?! A gente vai ter um bebê! Vem cá!', 'Really?! We’re having a baby! Come here!', '¿En serio?! ¡Vamos a tener un bebé! ¡Ven aquí!', 'Davvero?! Avremo un bambino! Vieni qui!', 'C’est vrai ?! On va avoir un bébé ! Viens là !'),
      X('(Abraçar sem conseguir dizer nada)', '(Hug without being able to say a word)', '(Abrazar sin poder decir nada)', '(Abbracciare senza riuscire a dire niente)', '(Serrer dans ses bras sans pouvoir rien dire)'),
      X('Agora? Bem agora, no meio da temporada?', 'Now? Right now, in the middle of the season?', '¿Ahora? ¿Justo ahora, en mitad de la temporada?', 'Adesso? Proprio adesso, a metà stagione?', 'Maintenant ? En plein milieu de la saison ?')],
    lg1: X('{0} está esperando na sala, com alguma coisa escondida na mão.', '{0} is waiting in the living room, hiding something in one hand.', '{0} está esperando en la sala, con algo escondido en la mano.', '{0} ti aspetta in salotto, con qualcosa nascosto in mano.', '{0} attend dans le salon, quelque chose caché dans la main.'),
    lg2: X('Um teste. Dois risquinhos.', 'A test. Two little lines.', 'Un test. Dos rayitas.', 'Un test. Due lineette.', 'Un test. Deux petits traits.'),
    // os desejos
    dTit: X('Desejo de {0}', '{0}’s craving', 'Antojo de {0}', 'Voglia di {0}', 'Envie de {0}'),
    dMsg: [X('Amor, me deu uma vontade ENORME de {0}. Traz pra mim? Hoje ou amanhã, por favor.', 'Love, I’m having a HUGE craving for {0}. Bring it to me? Today or tomorrow, please.', 'Amor, me dio unas ganas ENORMES de {0}. ¿Me lo traes? Hoy o mañana, por favor.', 'Amore, ho una voglia ENORME di {0}. Me lo porti? Oggi o domani, per favore.', 'Mon amour, j’ai une ENVIE folle de {0}. Tu me l’apportes ? Aujourd’hui ou demain, s’il te plaît.'),
      X('Não ri, tá? Eu preciso de {0}. PRECISO. Traz até amanhã?', 'Don’t laugh, okay? I need {0}. I NEED it. Bring it by tomorrow?', 'No te rías, ¿sí? Necesito {0}. LO NECESITO. ¿Me lo traes hasta mañana?', 'Non ridere, ok? Ho bisogno di {0}. NE HO BISOGNO. Me lo porti entro domani?', 'Ne ris pas, d’accord ? J’ai besoin de {0}. BESOIN. Tu me l’apportes d’ici demain ?'),
      X('O bebê pediu {0}. Eu só tô passando o recado. Até amanhã, tá?', 'The baby asked for {0}. I’m just passing on the message. By tomorrow, okay?', 'El bebé pidió {0}. Yo solo paso el recado. Hasta mañana, ¿sí?', 'Il bambino ha chiesto {0}. Io riferisco soltanto. Entro domani, ok?', 'Le bébé a demandé {0}. Je ne fais que transmettre. D’ici demain, d’accord ?'),
      X('Sonhei com {0} a noite inteira. Passa lá e traz pra mim?', 'I dreamed about {0} all night. Stop by and bring it to me?', 'Soñé con {0} toda la noche. ¿Pasas y me lo traes?', 'Ho sognato {0} tutta la notte. Passi a prenderlo per me?', 'J’ai rêvé de {0} toute la nuit. Tu passes en chercher pour moi ?')],
    dOnde: X('Onde: {0}.', 'Where: {0}.', 'Dónde: {0}.', 'Dove: {0}.', 'Où : {0}.'),
    dComprar: X('Levar {0} para {1}?', 'Take {0} home to {1}?', '¿Llevarle {0} a {1}?', 'Portare {0} a {1}?', 'Rapporter {0} à {1} ?'),
    dSim: X('Comprar e levar', 'Buy and take it', 'Comprar y llevar', 'Comprare e portare', 'Acheter et rapporter'),
    dNao: X('Agora não', 'Not now', 'Ahora no', 'Adesso no', 'Pas maintenant'),
    dLevando: X('Está na sacola. É só chegar em casa.', 'It’s in the bag. Just get home.', 'Está en la bolsa. Solo hay que llegar a casa.', 'È nella busta. Basta arrivare a casa.', 'C’est dans le sac. Il n’y a plus qu’à rentrer.'),
    dSemDin: X('Faltam fakes para o desejo.', 'Not enough fakes for the craving.', 'Faltan fakes para el antojo.', 'Mancano fakes per la voglia.', 'Il manque des fakes pour l’envie.'),
    dObrigado: [X('Você trouxe!! Vem cá, deixa eu te dar um beijo. O bebê agradece também.', 'You brought it!! Come here, let me give you a kiss. The baby says thanks too.', '¡¡Lo trajiste!! Ven, déjame darte un beso. El bebé también te agradece.', 'L’hai portato!! Vieni qui, fatti dare un bacio. Anche il bambino ringrazia.', 'Tu l’as rapporté !! Viens là, que je t’embrasse. Le bébé dit merci aussi.'),
      X('Ai, que cheiro... Você é o melhor. Não conta pra ninguém que eu comi tudo.', 'Oh, that smell... You’re the best. Don’t tell anyone I ate it all.', 'Ay, qué olor... Eres el mejor. No le cuentes a nadie que me comí todo.', 'Ah, che profumo... Sei il migliore. Non dire a nessuno che ho mangiato tutto.', 'Oh, cette odeur... Tu es le meilleur. Ne dis à personne que j’ai tout mangé.'),
      X('Lembrou! Eu achei que você ia esquecer. Obrigada, de verdade.', 'You remembered! I thought you’d forget. Thank you, really.', '¡Te acordaste! Pensé que te ibas a olvidar. Gracias, de verdad.', 'Te ne sei ricordato! Pensavo che te ne saresti scordato. Grazie, davvero.', 'Tu t’en es souvenu ! Je pensais que tu oublierais. Merci, vraiment.'),
      X('Isso aqui é exatamente o que eu queria. Senta aqui comigo enquanto eu como?', 'This is exactly what I wanted. Sit with me while I eat?', 'Esto es exactamente lo que quería. ¿Te sientas conmigo mientras como?', 'È esattamente quello che volevo. Ti siedi con me mentre mangio?', 'C’est exactement ce que je voulais. Tu t’assois avec moi pendant que je mange ?')],
    dPerdeu: [X('Eu esperei {0} o dia inteiro, viu? Tudo bem. Tudo bem mesmo.', 'I waited for {0} all day, you know? It’s fine. Totally fine.', 'Esperé {0} todo el día, ¿sabes? Está bien. De verdad.', 'Ho aspettato {0} tutto il giorno, sai? Va bene. Va benissimo.', 'J’ai attendu {0} toute la journée, tu sais ? C’est pas grave. Vraiment.'),
      X('Você esqueceu de {0}. O bebê ficou chateado. Eu também, um pouquinho.', 'You forgot the {0}. The baby got upset. So did I, a little.', 'Te olvidaste de {0}. El bebé se enojó. Yo también, un poquito.', 'Ti sei dimenticato di {0}. Il bambino si è offeso. Anch’io, un pochino.', 'Tu as oublié {0}. Le bébé est vexé. Moi aussi, un peu.')],
    // a jogadora grávida
    sTit: X('Enjoo de novo', 'Nausea again', 'Náuseas otra vez', 'Nausea di nuovo', 'Encore des nausées'),
    sTxt: [X('Mais uma manhã enjoada, e o cheiro do café ficou insuportável. Melhor passar no hospital.', 'Another queasy morning, and the smell of coffee is unbearable. Better stop by the hospital.', 'Otra mañana con náuseas, y el olor del café se volvió insoportable. Mejor pasar por el hospital.', 'Un’altra mattina con la nausea, e l’odore del caffè è diventato insopportabile. Meglio passare in ospedale.', 'Encore un matin nauséeux, et l’odeur du café est devenue insupportable. Mieux vaut passer à l’hôpital.'),
      X('O corpo está pesando o dobro e o enjoo não passa. Vale uma consulta.', 'Your body feels twice as heavy and the nausea won’t go away. Worth a check-up.', 'El cuerpo pesa el doble y las náuseas no pasan. Vale una consulta.', 'Il corpo pesa il doppio e la nausea non passa. Meglio una visita.', 'Le corps pèse deux fois plus et la nausée ne passe pas. Une consultation s’impose.')],
    sIr: X('Ir ao hospital agora', 'Go to the hospital now', 'Ir al hospital ahora', 'Andare in ospedale ora', 'Aller à l’hôpital maintenant'),
    sDepois: X('Depois', 'Later', 'Después', 'Dopo', 'Plus tard'),
    hm1: X('Os enjoos têm uma explicação. Deita ali que eu quero te mostrar uma coisa.', 'The nausea has an explanation. Lie down there, I want to show you something.', 'Las náuseas tienen una explicación. Acuéstate ahí que te quiero mostrar algo.', 'La nausea ha una spiegazione. Sdraiati lì, voglio mostrarti una cosa.', 'Les nausées ont une explication. Allonge-toi là, je veux te montrer quelque chose.'),
    hm2: X('Tá vendo esse pontinho piscando na tela? É um coração. Você está grávida, de umas {0} semanas.', 'See that little blinking dot on the screen? It’s a heartbeat. You’re pregnant, about {0} weeks along.', '¿Ves ese puntito que titila en la pantalla? Es un corazón. Estás embarazada, de unas {0} semanas.', 'Vedi quel puntino che lampeggia sullo schermo? È un cuore. Sei incinta, di circa {0} settimane.', 'Tu vois ce petit point qui clignote à l’écran ? C’est un cœur. Tu es enceinte, d’environ {0} semaines.'),
    hOp: [X('Eu vou ser mãe?!', 'I’m going to be a mom?!', '¿Voy a ser mamá?!', 'Diventerò mamma?!', 'Je vais être maman ?!'), X('E o time? E a temporada?', 'What about the team? The season?', '¿Y el equipo? ¿Y la temporada?', 'E la squadra? E la stagione?', 'Et l’équipe ? Et la saison ?'), X('(Ficar em silêncio, olhando a tela)', '(Stay silent, staring at the screen)', '(Quedarse en silencio, mirando la pantalla)', '(Restare in silenzio, guardando lo schermo)', '(Rester silencieuse, les yeux sur l’écran)')],
    hR: [X('Vai, sim. E pelo que eu vejo, vai ser das boas. Parabéns!', 'You are. And from what I see, a great one. Congratulations!', 'Sí. Y por lo que veo, vas a ser de las buenas. ¡Felicidades!', 'Sì. E da quello che vedo, sarai bravissima. Congratulazioni!', 'Oui. Et d’après ce que je vois, tu seras une super maman. Félicitations !'),
      X('O clube conhece a regra: licença, salário e a vaga esperando. Agora o seu único jogo é esse aqui.', 'The club knows the rules: leave, salary and your place kept. Now your only match is this one.', 'El club conoce la regla: licencia, salario y el puesto esperando. Ahora tu único partido es este.', 'Il club conosce la regola: congedo, stipendio e il posto che ti aspetta. Ora l’unica partita è questa.', 'Le club connaît la règle : congé, salaire et ta place qui t’attend. Maintenant, ton seul match, c’est celui-là.'),
      X('Pode olhar o quanto quiser. Eu imprimo uma foto pra você levar.', 'Look as long as you like. I’ll print a picture for you to take home.', 'Mira todo lo que quieras. Te imprimo una foto para que te la lleves.', 'Guarda quanto vuoi. Ti stampo una foto da portare a casa.', 'Regarde autant que tu veux. Je t’imprime une photo à emporter.')],
    licTit: X('Licença-maternidade', 'Maternity leave', 'Licencia por maternidad', 'Congedo di maternità', 'Congé maternité'),
    licClube: X('O clube já sabe. A partir de hoje você está de licença: o salário continua, a vaga fica guardada e ninguém te cobra treino. Cuida de você e do bebê. A gente te espera.', 'The club knows. From today you’re on leave: your salary continues, your place is kept and nobody asks you to train. Take care of yourself and the baby. We’ll wait for you.', 'El club ya sabe. Desde hoy estás de licencia: el salario sigue, el puesto queda guardado y nadie te exige entrenar. Cuídate tú y al bebé. Te esperamos.', 'Il club lo sa già. Da oggi sei in congedo: lo stipendio continua, il posto resta tuo e nessuno ti chiede di allenarti. Prenditi cura di te e del bambino. Ti aspettiamo.', 'Le club est au courant. À partir d’aujourd’hui tu es en congé : le salaire continue, ta place est gardée et personne ne te demande de t’entraîner. Prends soin de toi et du bébé. On t’attend.'),
    licSem: X('Pular 1 semana', 'Skip 1 week', 'Saltar 1 semana', 'Saltare 1 settimana', 'Passer 1 semaine'), licSemC: X('1 sem.', '1 wk', '1 sem.', '1 sett.', '1 sem.'),
    licMes: X('Pular 1 mês', 'Skip 1 month', 'Saltar 1 mes', 'Saltare 1 mese', 'Passer 1 mois'), licMesC: X('1 mês', '1 mo', '1 mes', '1 mese', '1 mois'),
    licLinhaG: X('Licença · o bebê chega por volta de {0}', 'Leave · the baby is due around {0}', 'Licencia · el bebé llega cerca de {0}', 'Congedo · il bambino arriva verso il {0}', 'Congé · le bébé arrive vers le {0}'),
    licLinhaP: X('Licença · volta ao clube em {0}', 'Leave · back at the club on {0}', 'Licencia · vuelve al club el {0}', 'Congedo · rientro al club il {0}', 'Congé · retour au club le {0}'),
    licMesN: X('{0}º mês de gravidez', 'Month {0} of pregnancy', '{0}º mes de embarazo', '{0}º mese di gravidanza', '{0}e mois de grossesse'),
    licComBebe: X('Em casa com {0}', 'At home with {0}', 'En casa con {0}', 'A casa con {0}', 'À la maison avec {0}'),
    relTit: X('De {0} a {1}', 'From {0} to {1}', 'Del {0} al {1}', 'Dal {0} al {1}', 'Du {0} au {1}'),
    relJogo: X('Último jogo, {0}: {1} {2} x {3} {4}.', 'Last match, {0}: {1} {2} x {3} {4}.', 'Último partido, {0}: {1} {2} x {3} {4}.', 'Ultima partita, {0}: {1} {2} x {3} {4}.', 'Dernier match, {0} : {1} {2} x {3} {4}.'),
    relResumo: X('O clube jogou {0} vez(es) sem você: {1} vitória(s), {2} empate(s) e {3} derrota(s). Salário dos jogos: +{4} fakes.', 'The club played {0} time(s) without you: {1} win(s), {2} draw(s) and {3} loss(es). Match pay: +{4} fakes.', 'El club jugó {0} vez(ces) sin ti: {1} victoria(s), {2} empate(s) y {3} derrota(s). Salario de los partidos: +{4} fakes.', 'Il club ha giocato {0} volta/e senza di te: {1} vittoria/e, {2} pareggio/i e {3} sconfitta/e. Stipendio delle partite: +{4} fakes.', 'Le club a joué {0} fois sans toi : {1} victoire(s), {2} nul(s) et {3} défaite(s). Salaire des matchs : +{4} fakes.'),
    relSem: X('O clube não jogou nesses dias.', 'The club didn’t play in these days.', 'El club no jugó en estos días.', 'Il club non ha giocato in questi giorni.', 'Le club n’a pas joué ces jours-ci.'),
    licFimQ: X('Quanto tempo de licença depois do parto?', 'How much leave after the birth?', '¿Cuánto tiempo de licencia después del parto?', 'Quanto congedo dopo il parto?', 'Combien de congé après la naissance ?'),
    licFim0: X('2 meses e volto ao time', '2 months, then back to the team', '2 meses y vuelvo al equipo', '2 mesi e torno in squadra', '2 mois et je reviens dans l’équipe'),
    licFim1: X('Os 4 meses inteiros', 'The full 4 months', 'Los 4 meses enteros', 'Tutti e 4 i mesi', 'Les 4 mois complets'),
    licVolta: X('A licença acabou. O clube te espera no CT: os treinos e os jogos voltam a contar.', 'The leave is over. The club expects you at the training ground: training and matches count again.', 'La licencia terminó. El club te espera en el centro de entrenamiento: los entrenamientos y los partidos vuelven a contar.', 'Il congedo è finito. Il club ti aspetta al centro sportivo: allenamenti e partite tornano a contare.', 'Le congé est fini. Le club t’attend au centre d’entraînement : les entraînements et les matchs comptent à nouveau.'),
    // os meses (a cena curta em casa)
    mes: {
      2: X('Mês 2. O enjoo manda na casa e {0} aprendeu a fazer chá de gengibre.', 'Month 2. The nausea rules the house and {0} learned to make ginger tea.', 'Mes 2. Las náuseas mandan en la casa y {0} aprendió a hacer té de jengibre.', 'Mese 2. La nausea comanda in casa e {0} ha imparato a fare il tè allo zenzero.', 'Mois 2. Les nausées font la loi et {0} a appris à faire du thé au gingembre.'),
      3: X('Mês 3. A primeira roupinha chegou. É menor que a mão.', 'Month 3. The first little outfit arrived. It’s smaller than a hand.', 'Mes 3. Llegó la primera ropita. Es más chica que una mano.', 'Mese 3. È arrivato il primo vestitino. È più piccolo di una mano.', 'Mois 3. Le premier petit vêtement est arrivé. Il est plus petit qu’une main.'),
      4: X('Mês 4. A barriga já aparece. {0} conversa com ela todo dia.', 'Month 4. The bump shows now. {0} talks to it every day.', 'Mes 4. Ya se nota la panza. {0} le habla todos los días.', 'Mese 4. La pancia si vede già. {0} le parla ogni giorno.', 'Mois 4. Le ventre se voit déjà. {0} lui parle tous les jours.'),
      5: X('Mês 5. O ultrassom contou: {0}!', 'Month 5. The ultrasound told: {0}!', 'Mes 5. La ecografía lo dijo: ¡{0}!', 'Mese 5. L’ecografia l’ha detto: {0}!', 'Mois 5. L’échographie l’a dit : {0} !'),
      6: X('Mês 6. {0} montou o berço sozinho. Sobraram três parafusos.', 'Month 6. {0} built the crib alone. Three screws were left over.', 'Mes 6. {0} armó la cuna solo. Sobraron tres tornillos.', 'Mese 6. {0} ha montato la culla da solo. Sono avanzate tre viti.', 'Mois 6. {0} a monté le berceau tout seul. Il reste trois vis.'),
      7: X('Mês 7. O chá de bebê lotou a sala de presentes.', 'Month 7. The baby shower filled the room with gifts.', 'Mes 7. El baby shower llenó la sala de regalos.', 'Mese 7. Il baby shower ha riempito il salotto di regali.', 'Mois 7. La baby shower a rempli le salon de cadeaux.'),
      8: X('Mês 8. Pés inchados no sofá e o bebê chutando mais que o time inteiro.', 'Month 8. Swollen feet on the couch and the baby kicking more than the whole team.', 'Mes 8. Pies hinchados en el sofá y el bebé pateando más que todo el equipo.', 'Mese 8. Piedi gonfi sul divano e il bambino che calcia più di tutta la squadra.', 'Mois 8. Pieds gonflés sur le canapé et le bébé qui tape plus que toute l’équipe.'),
      9: X('Mês 9. A mala da maternidade está pronta na porta.', 'Month 9. The hospital bag is ready by the door.', 'Mes 9. El bolso de maternidad está listo en la puerta.', 'Mese 9. La borsa per l’ospedale è pronta vicino alla porta.', 'Mois 9. Le sac de la maternité est prêt près de la porte.'),
    },
    menino: X('é um menino', 'it’s a boy', 'es un varón', 'è un maschietto', 'c’est un garçon'), menina: X('é uma menina', 'it’s a girl', 'es una nena', 'è una femminuccia', 'c’est une fille'),
    menino2: X('É um menino', 'It’s a boy', 'Es un varón', 'È un maschietto', 'C’est un garçon'), menina2: X('É uma menina', 'It’s a girl', 'Es una nena', 'È una femminuccia', 'C’est une fille'),
    // contar para ele (a jogadora: o Cadu ou o João)
    tl1: X('{0} chega em casa com um envelope do hospital escondido nas costas.', '{0} gets home with an envelope from the hospital hidden behind her back.', '{0} llega a casa con un sobre del hospital escondido en la espalda.', '{0} torna a casa con una busta dell’ospedale nascosta dietro la schiena.', '{0} rentre avec une enveloppe de l’hôpital cachée dans le dos.'),
    tlEu: X('Tenho uma coisa pra te mostrar. Senta. Não, melhor: fica em pé.', 'I have something to show you. Sit down. No, better: stay standing.', 'Tengo algo para mostrarte. Siéntate. No, mejor: quédate de pie.', 'Ho una cosa da mostrarti. Siediti. No, meglio: resta in piedi.', 'J’ai quelque chose à te montrer. Assieds-toi. Non, mieux : reste debout.'),
    // o parto
    pTit: X('A bolsa estourou!', 'Her water broke!', '¡Rompió la bolsa!', 'Si sono rotte le acque!', 'La poche des eaux s’est rompue !'),
    pTitEu: X('Chegou a hora!', 'It’s time!', '¡Llegó la hora!', 'È arrivato il momento!', 'C’est l’heure !'),
    pTxt: X('{0} ligou: "É agora!" A maternidade do hospital já está avisada.', '{0} called: "It’s happening!" The hospital maternity ward is ready.', '{0} llamó: "¡Es ahora!" La maternidad del hospital ya está avisada.', '{0} ha chiamato: "Ci siamo!" Il reparto maternità dell’ospedale è avvisato.', '{0} a appelé : « C’est maintenant ! » La maternité de l’hôpital est prévenue.'),
    pTxtSo: X('As contrações começaram. A mala da maternidade já está na porta.', 'The contractions have started. The hospital bag is by the door.', 'Empezaron las contracciones. El bolso de maternidad ya está en la puerta.', 'Sono iniziate le contrazioni. La borsa per l’ospedale è già alla porta.', 'Les contractions ont commencé. Le sac de la maternité est déjà devant la porte.'),
    pTxtEu: X('As contrações começaram. {0} já pegou a mala da maternidade.', 'The contractions have started. {0} already grabbed the hospital bag.', 'Empezaron las contracciones. {0} ya agarró el bolso de maternidad.', 'Sono iniziate le contrazioni. {0} ha già preso la borsa per l’ospedale.', 'Les contractions ont commencé. {0} a déjà pris le sac de la maternité.'),
    pIr: X('Correr para o hospital', 'Rush to the hospital', 'Correr al hospital', 'Correre in ospedale', 'Foncer à l’hôpital'),
    pl1: X('Maternidade. Algumas horas que pareceram dias.', 'Maternity ward. A few hours that felt like days.', 'Maternidad. Unas horas que parecieron días.', 'Reparto maternità. Qualche ora che è sembrata giorni.', 'Maternité. Quelques heures qui ont semblé des jours.'),
    pl2: X('E então, um choro forte. {0}!', 'And then, a loud cry. {0}!', 'Y entonces, un llanto fuerte. ¡{0}!', 'E poi, un pianto forte. {0}!', 'Et puis, un grand cri. {0} !'),
    pl3: X('{0} nasceu em {1}, às {2}. A família agora tem mais uma pessoa.', '{0} was born on {1}, at {2}. The family has one more person now.', '{0} nació el {1}, a las {2}. La familia ahora tiene una persona más.', '{0} è nato il {1}, alle {2}. La famiglia ora ha una persona in più.', '{0} est né le {1}, à {2}. La famille compte une personne de plus.'),
    pl3F: X('{0} chegou ao mundo em {1}, às {2}. A casa agora tem mais uma pessoa.', '{0} came into the world on {1}, at {2}. The house has one more person now.', '{0} llegó al mundo el {1}, a las {2}. La casa ahora tiene una persona más.', '{0} è venuta al mondo il {1}, alle {2}. La casa ora ha una persona in più.', '{0} est venue au monde le {1}, à {2}. La maison compte une personne de plus.'),
    enf: X('Tudo certo com os dois. Pode pegar no colo, com jeitinho.', 'Everything’s fine with both. You can hold the baby, gently.', 'Todo bien con los dos. Puedes alzarlo, con cuidado.', 'Va tutto bene con entrambi. Puoi prenderlo in braccio, con delicatezza.', 'Tout va bien pour les deux. Tu peux le prendre dans tes bras, doucement.'),
    nomeTit: X('O nome', 'The name', 'El nombre', 'Il nome', 'Le prénom'),
    nomeQ: X('Qual vai ser o nome?', 'What will the name be?', '¿Cuál va a ser el nombre?', 'Quale sarà il nome?', 'Quel sera le prénom ?'),
    nomeOutro: X('Outro nome', 'Another name', 'Otro nombre', 'Un altro nome', 'Un autre prénom'),
    nomeOk: X('Esse', 'This one', 'Este', 'Questo', 'Celui-ci'),
    nomeVoltar: X('Voltar às sugestões', 'Back to suggestions', 'Volver a las sugerencias', 'Torna ai suggerimenti', 'Revenir aux suggestions'),
    // a adoção
    aTit: X('Uma conversa séria', 'A serious talk', 'Una charla seria', 'Un discorso serio', 'Une conversation sérieuse'),
    aOp: [X('Sim. Vamos adotar.', 'Yes. Let’s adopt.', 'Sí. Vamos a adoptar.', 'Sì. Adottiamo.', 'Oui. Adoptons.'), X('Eu quero, mas ainda não é a hora.', 'I want to, but it’s not the time yet.', 'Quiero, pero todavía no es el momento.', 'Lo voglio, ma non è ancora il momento.', 'Je le veux, mais ce n’est pas encore le moment.'), X('Filho? Nem pensar.', 'A child? No way.', '¿Un hijo? Ni loco.', 'Un figlio? Neanche per sogno.', 'Un enfant ? Hors de question.')],
    aSimR: X('Então a gente começa amanhã. A fila é de um mês, mais ou menos.', 'Then we start tomorrow. The waiting list is about a month.', 'Entonces empezamos mañana. La fila es de un mes, más o menos.', 'Allora cominciamo domani. L’attesa è di circa un mese.', 'Alors on commence demain. La liste d’attente, c’est un mois environ.'),
    aDepR: X('Tudo bem. Eu espero. Mas eu vou perguntar de novo, viu?', 'Okay. I’ll wait. But I’ll ask again, okay?', 'Está bien. Espero. Pero te voy a preguntar de nuevo, ¿eh?', 'Va bene. Aspetto. Ma te lo richiederò, eh?', 'D’accord. J’attends. Mais je redemanderai, hein ?'),
    aNaoR: X('Eu... não esperava ouvir isso assim. Esquece que eu falei.', 'I... didn’t expect to hear it like that. Forget I said anything.', 'Yo... no esperaba escucharlo así. Olvida lo que dije.', 'Io... non mi aspettavo di sentirlo così. Dimentica quello che ho detto.', 'Je... ne m’attendais pas à l’entendre comme ça. Oublie ce que j’ai dit.'),
    aMsg: X('A assistente social ligou: o bebê vem para casa amanhã de manhã!', 'The social worker called: the baby comes home tomorrow morning!', 'Llamó la asistente social: ¡el bebé viene a casa mañana a la mañana!', 'Ha chiamato l’assistente sociale: il bambino arriva a casa domani mattina!', 'L’assistante sociale a appelé : le bébé arrive à la maison demain matin !'),
    aChega: X('A assistente social chegou com {0} no colo.', 'The social worker arrived with {0} in her arms.', 'La asistente social llegó con {0} en brazos.', 'L’assistente sociale è arrivata con {0} in braccio.', 'L’assistante sociale est arrivée avec {0} dans les bras.'),
    aChegaB: X('o bebê', 'the baby', 'el bebé', 'il bambino', 'le bébé'),
    aFim: X('A casa ficou pequena e barulhenta. Do melhor jeito.', 'The house got small and noisy. In the best way.', 'La casa quedó chica y ruidosa. De la mejor manera.', 'La casa è diventata piccola e rumorosa. Nel modo migliore.', 'La maison est devenue petite et bruyante. De la meilleure façon.'),
    aAssist: X('Assistente social', 'Social worker', 'Asistente social', 'Assistente sociale', 'Assistante sociale'),
    aAssistFala: X('Os documentos estão aqui. E essa pessoinha aqui é toda de vocês.', 'The papers are here. And this little person is all yours.', 'Los papeles están aquí. Y esta personita es toda de ustedes.', 'I documenti sono qui. E questa piccola persona è tutta vostra.', 'Les papiers sont là. Et ce petit bout est tout à vous.'),
    // o bebê em casa
    bBerco: X('O berço', 'The crib', 'La cuna', 'La culla', 'Le berceau'),
    bColo: X('Pegar no colo', 'Hold the baby', 'Alzar en brazos', 'Prendere in braccio', 'Prendre dans ses bras'),
    bBalanca: X('Balançar o berço', 'Rock the crib', 'Mecer la cuna', 'Dondolare la culla', 'Bercer le berceau'),
    bDeixa: X('Deixar dormir', 'Let them sleep', 'Dejar dormir', 'Lasciare dormire', 'Laisser dormir'),
    bTxt: X('{0} está no berço, de olhos abertos.', '{0} is in the crib, eyes open.', '{0} está en la cuna, con los ojos abiertos.', '{0} è nella culla, con gli occhi aperti.', '{0} est dans le berceau, les yeux ouverts.'),
    bGuarda: X('Esta semana {0} está com {1}. A sua semana começa em {2} dia(s).', 'This week {0} is with {1}. Your week starts in {2} day(s).', 'Esta semana {0} está con {1}. Tu semana empieza en {2} día(s).', 'Questa settimana {0} è con {1}. La tua settimana comincia tra {2} giorno/i.', 'Cette semaine, {0} est avec {1}. Ta semaine commence dans {2} jour(s).'),
    bTxtV: X('O berço espera a pessoinha que vai chegar.', 'The crib is waiting for the little one on the way.', 'La cuna espera a la personita que va a llegar.', 'La culla aspetta la piccola persona in arrivo.', 'Le berceau attend le petit bout qui va arriver.'),
    bColoL: [X('{0} dorme no colo em menos de um minuto.', '{0} falls asleep in your arms in under a minute.', '{0} se duerme en brazos en menos de un minuto.', '{0} si addormenta in braccio in meno di un minuto.', '{0} s’endort dans tes bras en moins d’une minute.'),
      X('{0} agarra o seu dedo e não solta mais.', '{0} grabs your finger and won’t let go.', '{0} te agarra el dedo y no lo suelta más.', '{0} ti afferra il dito e non lo lascia più.', '{0} attrape ton doigt et ne le lâche plus.'),
      X('Uma careta, um bocejo e um sorriso de canto. {0} está feliz.', 'A face, a yawn and a little smile. {0} is happy.', 'Una mueca, un bostezo y una sonrisita. {0} está feliz.', 'Una smorfia, uno sbadiglio e un sorrisetto. {0} è felice.', 'Une grimace, un bâillement et un petit sourire. {0} est heureux.')],
    bBalL: X('O berço vai e vem devagar. {0} fecha os olhos.', 'The crib rocks slowly. {0} closes their eyes.', 'La cuna va y viene despacio. {0} cierra los ojos.', 'La culla va e viene piano. {0} chiude gli occhi.', 'Le berceau va et vient doucement. {0} ferme les yeux.'),
    bJa: X('{0} está dormindo pesado. Melhor deixar.', '{0} is fast asleep. Better let them be.', '{0} duerme profundo. Mejor dejarlo.', '{0} dorme profondamente. Meglio lasciarlo.', '{0} dort profondément. Mieux vaut le laisser.'),
    // a imprensa
    iTit: X('A imprensa na porta', 'The press at the door', 'La prensa en la puerta', 'La stampa alla porta', 'La presse à la porte'),
    iTxtC: X('Tem repórter na porta querendo saber do casamento.', 'There are reporters at the door asking about the wedding.', 'Hay periodistas en la puerta queriendo saber de la boda.', 'Ci sono giornalisti alla porta che vogliono sapere del matrimonio.', 'Il y a des journalistes à la porte qui veulent parler du mariage.'),
    iTxtB: X('Tem repórter na porta querendo saber do bebê.', 'There are reporters at the door asking about the baby.', 'Hay periodistas en la puerta queriendo saber del bebé.', 'Ci sono giornalisti alla porta che vogliono sapere del bambino.', 'Il y a des journalistes à la porte qui veulent parler du bébé.'),
    iAtender: X('Atender', 'Talk to them', 'Atender', 'Rispondere', 'Leur parler'),
    iFugir: X('Sair pelos fundos', 'Slip out the back', 'Salir por atrás', 'Uscire dal retro', 'Sortir par derrière'),
    iFugiu: X('A foto saiu do mesmo jeito: de costas, correndo para o carro.', 'The photo came out anyway: from behind, running to the car.', 'La foto salió igual: de espaldas, corriendo al auto.', 'La foto è uscita lo stesso: di spalle, mentre correvi alla macchina.', 'La photo est sortie quand même : de dos, en courant vers la voiture.'),
    // na tela de lugar proibido
    naoVai: X('{0} está grávida: nada de atividade física. Ela fica em casa dessa vez.', '{0} is pregnant: no physical activity. She stays home this time.', '{0} está embarazada: nada de actividad física. Esta vez se queda en casa.', '{0} è incinta: niente attività fisica. Stavolta resta a casa.', '{0} est enceinte : pas d’activité physique. Elle reste à la maison cette fois.'),
    licNao: X('De licença: nada de treino nem esporte até a volta ao clube.', 'On leave: no training or sports until you’re back at the club.', 'De licencia: nada de entrenamiento ni deporte hasta volver al club.', 'In congedo: niente allenamenti né sport fino al rientro al club.', 'En congé : pas d’entraînement ni de sport avant le retour au club.'),
  };

  // os nomes sugeridos (6 de cada)
  const NOMES = { F: ['Alice', 'Helena', 'Laura', 'Cecília', 'Valentina', 'Maria Clara'], M: ['Miguel', 'Arthur', 'Davi', 'Théo', 'Heitor', 'Gael'] };

  // OS DESEJOS: o que é, onde compra (o ponto do mapa e, no restaurante, qual deles) e o preço
  const DESEJOS = [
    { k: 'sushi', p: 'rest', v: 'jap', preco: 140, nome: X('o combinado de salmão do Sakura Sushi', 'the salmon platter from Sakura Sushi', 'el combinado de salmón del Sakura Sushi', 'il misto di salmone del Sakura Sushi', 'le plateau de saumon du Sakura Sushi') },
    { k: 'temaki', p: 'rest', v: 'jap', preco: 90, nome: X('um temaki de pepino com doce de leite', 'a cucumber temaki with dulce de leche', 'un temaki de pepino con dulce de leche', 'un temaki di cetriolo con dulce de leche', 'un temaki concombre et confiture de lait') },
    { k: 'lasanha', p: 'rest', v: 'ita', preco: 260, nome: X('a lasanha da Stella d’Oro', 'the lasagna from Stella d’Oro', 'la lasaña de Stella d’Oro', 'le lasagne della Stella d’Oro', 'les lasagnes de la Stella d’Oro') },
    { k: 'tiramisu', p: 'rest', v: 'ita', preco: 180, nome: X('o tiramisù da Stella d’Oro', 'the tiramisu from Stella d’Oro', 'el tiramisú de Stella d’Oro', 'il tiramisù della Stella d’Oro', 'le tiramisu de la Stella d’Oro') },
    { k: 'xtudo', p: 'rest', v: 'bra', preco: 60, nome: X('o X-tudo do Chapa 10', 'the everything burger from Chapa 10', 'la hamburguesa completa del Chapa 10', 'il panino con tutto del Chapa 10', 'le burger complet du Chapa 10') },
    { k: 'shake', p: 'rest', v: 'bra', preco: 55, nome: X('um milk-shake de morango com batata frita DENTRO', 'a strawberry milkshake with fries INSIDE', 'un batido de frutilla con papas fritas ADENTRO', 'un frappè alla fragola con le patatine DENTRO', 'un milk-shake à la fraise avec des frites DEDANS') },
    { k: 'batata', p: 'rest', v: 'bra', preco: 48, nome: X('a batata com cheddar do Chapa 10', 'the cheddar fries from Chapa 10', 'las papas con cheddar del Chapa 10', 'le patatine al cheddar del Chapa 10', 'les frites au cheddar du Chapa 10') },
    { k: 'camarao', p: 'pesca', preco: 150, nome: X('camarão fresco da marina', 'fresh shrimp from the marina', 'camarones frescos de la marina', 'gamberi freschi della marina', 'des crevettes fraîches de la marina') },
    { k: 'sapatinho', p: 'loja', preco: 180, nome: X('um par de sapatinhos de bebê', 'a pair of baby booties', 'un par de zapatitos de bebé', 'un paio di scarpine da neonato', 'une paire de chaussons de bébé') },
    { k: 'macacao', p: 'loja', preco: 220, nome: X('um macacãozinho de bebê', 'a little baby onesie', 'un enterito de bebé', 'una tutina da neonato', 'une petite grenouillère') },
    { k: 'bola', p: 'esporte', preco: 120, nome: X('a primeira bola do bebê', 'the baby’s first ball', 'la primera pelota del bebé', 'il primo pallone del bambino', 'le premier ballon du bébé') },
    { k: 'pulseira', p: 'joia', preco: 600, nome: X('uma pulseirinha de prata para o bebê', 'a little silver bracelet for the baby', 'una pulserita de plata para el bebé', 'un braccialetto d’argento per il bambino', 'un petit bracelet en argent pour le bébé') },
  ];
  const LUGAR_DE = { rest: 'mtRest', pesca: 'mtPesca', loja: 'mtLoja', esporte: 'mtEsporte', joia: 'mtJoia' };   // o ponto do mapa e o lugar (M.lugar) onde o desejo se compra
  const NOME_REST = { bra: 'Chapa 10', jap: 'Sakura Sushi', ita: 'Stella d’Oro' };

  // ------------------------------------------------------------------ O JEITO DE CADA UM (quem mora junto)
  const PES = {
    lucia: {
      sim: [X('Sim! Sim, sim, SIM! Ai, a vó vai ter um troço quando souber!', 'Yes! Yes, yes, YES! Oh, Grandma is going to faint when she hears!', '¡Sí! ¡Sí, sí, SÍ! ¡Ay, a la abuela le va a dar algo cuando se entere!', 'Sì! Sì, sì, SÌ! Oddio, alla nonna verrà un colpo quando lo saprà!', 'Oui ! Oui, oui, OUI ! Oh, mamie va faire un malaise quand elle saura !'), X('Eu sonho com esse dia desde a escola, sabia?', 'I’ve dreamed of this day since school, you know?', 'Sueño con este día desde la escuela, ¿sabías?', 'Sogno questo giorno dai tempi della scuola, lo sai?', 'Je rêve de ce jour depuis l’école, tu sais ?')],
      voto: X('Prometo bolo de chocolate todo domingo e a mão segura em cada jogo difícil.', 'I promise chocolate cake every Sunday and a steady hand at every tough match.', 'Prometo torta de chocolate cada domingo y la mano firme en cada partido difícil.', 'Prometto torta al cioccolato ogni domenica e una mano ferma in ogni partita difficile.', 'Je promets un gâteau au chocolat chaque dimanche et une main tendue à chaque match difficile.'),
      anuncio: [X('Senta, amor. Lembra do bolo que a vó faz quando tem novidade na família? Eu fiz um hoje.', 'Sit down, love. Remember the cake Grandma makes when there’s family news? I made one today.', 'Siéntate, amor. ¿Te acuerdas de la torta que hace la abuela cuando hay novedades en la familia? Hoy hice una.', 'Siediti, amore. Ricordi la torta che fa la nonna quando c’è una novità in famiglia? Oggi l’ho fatta io.', 'Assieds-toi, mon amour. Tu te souviens du gâteau que mamie fait quand il y a une nouvelle dans la famille ? J’en ai fait un aujourd’hui.'), X('A gente vai ter um bebê.', 'We’re having a baby.', 'Vamos a tener un bebé.', 'Avremo un bambino.', 'On va avoir un bébé.')],
      reac: [X('Eu sabia que você ia ficar assim. Vem, o bolo é seu também.', 'I knew you’d react like that. Come, the cake is yours too.', 'Sabía que ibas a reaccionar así. Ven, la torta también es tuya.', 'Sapevo che avresti reagito così. Vieni, la torta è anche tua.', 'Je savais que tu réagirais comme ça. Viens, le gâteau est aussi pour toi.'), X('Ei... tá tudo bem. Eu também chorei. Duas vezes.', 'Hey... it’s okay. I cried too. Twice.', 'Ey... está todo bien. Yo también lloré. Dos veces.', 'Ehi... va tutto bene. Ho pianto anch’io. Due volte.', 'Hé... ça va. Moi aussi j’ai pleuré. Deux fois.'), X('Eu... achei que você ia ficar feliz. Tudo bem. Vou ficar no quarto um pouco.', 'I... thought you’d be happy. It’s fine. I’ll stay in the bedroom for a while.', 'Yo... pensé que te ibas a poner feliz. Está bien. Me quedo un rato en el cuarto.', 'Io... pensavo che saresti stato felice. Va bene. Sto un po’ in camera.', 'Je... pensais que tu serais content. C’est pas grave. Je vais rester un peu dans la chambre.')],
      adota: [X('Eu fico pensando na casa da vó, cheia de gente, de bolo, de bagunça...', 'I keep thinking about Grandma’s house, full of people, cake and mess...', 'Pienso en la casa de la abuela, llena de gente, de torta, de lío...', 'Penso alla casa della nonna, piena di gente, di torte, di confusione...', 'Je repense à la maison de mamie, pleine de monde, de gâteaux, de bazar...'), X('E se a gente adotasse um bebê? Tem tanta criança esperando uma casa assim.', 'What if we adopted a baby? So many kids are waiting for a home like that.', '¿Y si adoptamos un bebé? Hay tantos chicos esperando una casa así.', 'E se adottassimo un bambino? Ci sono tanti bambini che aspettano una casa così.', 'Et si on adoptait un bébé ? Tant d’enfants attendent une maison comme ça.')],
    },
    carla: {
      sim: [X('Levanta daí antes que eu chore na frente de todo mundo. É sim, seu bobo.', 'Get up before I cry in front of everyone. It’s a yes, you dummy.', 'Levántate antes de que llore delante de todos. Es que sí, tonto.', 'Alzati prima che mi metta a piangere davanti a tutti. È un sì, scemo.', 'Relève-toi avant que je pleure devant tout le monde. C’est oui, idiot.'), X('Meu pai ia gostar de você. Ia te dar uma bronca, mas ia gostar.', 'My dad would’ve liked you. He’d have scolded you, but he’d have liked you.', 'A mi papá le habrías caído bien. Te habría retado, pero le habrías caído bien.', 'Mio padre ti avrebbe voluto bene. Ti avrebbe sgridato, ma ti avrebbe voluto bene.', 'Mon père t’aurait apprécié. Il t’aurait engueulé, mais il t’aurait apprécié.')],
      voto: X('Prometo a melhor pizza do mundo e a verdade, mesmo quando ela for chata.', 'I promise the best pizza in the world and the truth, even when it’s annoying.', 'Prometo la mejor pizza del mundo y la verdad, aunque sea molesta.', 'Prometto la pizza più buona del mondo e la verità, anche quando è fastidiosa.', 'Je promets la meilleure pizza du monde et la vérité, même quand elle est pénible.'),
      anuncio: [X('Não tem jeito bonito de dizer isso, então lá vai.', 'There’s no pretty way to say this, so here goes.', 'No hay forma bonita de decirlo, así que ahí va.', 'Non c’è un modo carino per dirlo, quindi ecco.', 'Il n’y a pas de jolie façon de le dire, alors voilà.'), X('Eu tô grávida. A gente vai ter um bebê.', 'I’m pregnant. We’re having a baby.', 'Estoy embarazada. Vamos a tener un bebé.', 'Sono incinta. Avremo un bambino.', 'Je suis enceinte. On va avoir un bébé.')],
      reac: [X('Tá bom, tá bom, me solta que eu tô enjoada. Mas não solta muito.', 'Okay, okay, let go, I’m nauseous. But don’t let go too much.', 'Bueno, bueno, suéltame que estoy mareada. Pero no me sueltes mucho.', 'Va bene, va bene, lasciami che ho la nausea. Ma non lasciarmi troppo.', 'D’accord, d’accord, lâche-moi, j’ai la nausée. Mais pas trop.'), X('Olha só, o durão sem palavras. Gostei.', 'Look at that, the tough guy speechless. I like it.', 'Mira vos, el duro sin palabras. Me gustó.', 'Guarda un po’, il duro senza parole. Mi piace.', 'Regardez-moi ça, le dur à cuire sans voix. J’aime bien.'), X('Ah, desculpa atrapalhar a sua temporada. Valeu pela delicadeza.', 'Oh, sorry to get in the way of your season. Thanks for the tact.', 'Ah, perdón por arruinarte la temporada. Gracias por la delicadeza.', 'Ah, scusa se ti rovino la stagione. Grazie per la delicatezza.', 'Ah, pardon de gêner ta saison. Merci pour la délicatesse.')],
      adota: [X('Eu cresci praticamente sozinha. Sei o que é uma casa vazia.', 'I grew up practically alone. I know what an empty house feels like.', 'Crecí prácticamente sola. Sé lo que es una casa vacía.', 'Sono cresciuta praticamente da sola. So cos’è una casa vuota.', 'J’ai grandi presque seule. Je sais ce qu’est une maison vide.'), X('E se a gente adotasse? Uma criança, uma casa cheia. A gente dá conta.', 'What if we adopted? A child, a full house. We can handle it.', '¿Y si adoptamos? Un chico, una casa llena. Podemos.', 'E se adottassimo? Un bambino, una casa piena. Ce la facciamo.', 'Et si on adoptait ? Un enfant, une maison pleine. On peut y arriver.')],
    },
    julia: {
      sim: [X('Você me pegou desprevenida. E olha que eu sou rápida. É SIM!', 'You caught me off guard. And I’m fast, you know. It’s a YES!', 'Me agarraste desprevenida. Y eso que soy rápida. ¡Es que SÍ!', 'Mi hai colta alla sprovvista. E sì che sono veloce. È un SÌ!', 'Tu m’as prise au dépourvu. Et pourtant je suis rapide. C’est OUI !'), X('Pode levantar. Mas da próxima vez avisa, que eu me alongo antes.', 'You can get up. But next time warn me, so I can stretch first.', 'Puedes levantarte. Pero la próxima avisá, que me estiro antes.', 'Puoi alzarti. Ma la prossima volta avvisami, così mi allungo prima.', 'Tu peux te relever. Mais la prochaine fois préviens, que je m’étire avant.')],
      voto: X('Prometo correr do seu lado, mesmo quando você ficar para trás. Principalmente aí.', 'I promise to run by your side, even when you fall behind. Especially then.', 'Prometo correr a tu lado, aunque te quedes atrás. Sobre todo ahí.', 'Prometto di correre al tuo fianco, anche quando resti indietro. Soprattutto allora.', 'Je promets de courir à tes côtés, même quand tu seras à la traîne. Surtout à ce moment-là.'),
      anuncio: [X('Sabe esse meu cansaço nos treinos? Não era falta de preparo.', 'You know how tired I’ve been in training? It wasn’t lack of fitness.', '¿Sabes este cansancio mío en los entrenamientos? No era falta de estado.', 'Sai questa mia stanchezza agli allenamenti? Non era mancanza di forma.', 'Tu sais, ma fatigue aux entraînements ? Ce n’était pas un manque de forme.'), X('A gente vai ter um bebê. Já tô pensando no primeiro tênis de corrida.', 'We’re having a baby. I’m already thinking about the first running shoes.', 'Vamos a tener un bebé. Ya estoy pensando en las primeras zapatillas.', 'Avremo un bambino. Sto già pensando alle prime scarpette da corsa.', 'On va avoir un bébé. Je pense déjà aux premières chaussures de course.')],
      reac: [X('Calma, calma, que agora eu tô carregando dois!', 'Easy, easy, I’m carrying two now!', '¡Calma, calma, que ahora estoy cargando dos!', 'Piano, piano, che adesso ne porto due!', 'Doucement, doucement, j’en porte deux maintenant !'), X('Eu sabia que você ia ficar assim. É o melhor gol da sua vida.', 'I knew you’d be like this. It’s the best goal of your life.', 'Sabía que te ibas a poner así. Es el mejor gol de tu vida.', 'Sapevo che avresti reagito così. È il gol più bello della tua vita.', 'Je savais que tu serais comme ça. C’est le plus beau but de ta vie.'), X('No meio da temporada... Nossa. Achei que você ia comemorar.', 'In the middle of the season... Wow. I thought you’d celebrate.', 'En mitad de la temporada... Vaya. Pensé que ibas a festejar.', 'A metà stagione... Wow. Pensavo che avresti festeggiato.', 'En pleine saison... Ouah. Je pensais que tu fêterais ça.')],
      adota: [X('Hoje uma menina da escolinha não queria ir embora. Ficou abraçada na minha perna.', 'Today a girl at the football school didn’t want to leave. She held on to my leg.', 'Hoy una nena de la escuelita no se quería ir. Se quedó abrazada a mi pierna.', 'Oggi una bambina della scuola calcio non voleva andarsene. Mi stava abbracciata alla gamba.', 'Aujourd’hui une petite de l’école de foot ne voulait pas partir. Elle s’accrochait à ma jambe.'), X('Eu quero ser mãe. Com você. A gente podia adotar?', 'I want to be a mom. With you. Could we adopt?', 'Quiero ser mamá. Contigo. ¿Podríamos adoptar?', 'Voglio diventare mamma. Con te. Potremmo adottare?', 'Je veux être maman. Avec toi. On pourrait adopter ?')],
    },
    rosa: {
      sim: [X('Eu sabia! Eu SABIA! Eu vi o recibo da joalheria... quer dizer, SIM!', 'I knew it! I KNEW it! I saw the jewelry receipt... I mean, YES!', '¡Lo sabía! ¡Lo SABÍA! Vi el recibo de la joyería... digo, ¡SÍ!', 'Lo sapevo! Lo SAPEVO! Ho visto lo scontrino della gioielleria... cioè, SÌ!', 'Je le savais ! Je le SAVAIS ! J’ai vu le reçu de la bijouterie... enfin, OUI !'), X('Vou chorar igual na novela das nove. É sim, amor.', 'I’m going to cry like in the evening soap. It’s a yes, love.', 'Voy a llorar como en la novela de la noche. Es que sí, amor.', 'Piangerò come nella telenovela della sera. È un sì, amore.', 'Je vais pleurer comme dans le feuilleton du soir. C’est oui, mon amour.')],
      voto: X('Prometo cuidar de você como cuido dos meus pacientes. Melhor, até. E chorar em todo aniversário de casamento.', 'I promise to look after you the way I look after my patients. Even better. And to cry on every anniversary.', 'Prometo cuidarte como cuido a mis pacientes. Mejor, incluso. Y llorar en cada aniversario.', 'Prometto di prendermi cura di te come dei miei pazienti. Anzi, meglio. E di piangere a ogni anniversario.', 'Je promets de prendre soin de toi comme de mes patients. Même mieux. Et de pleurer à chaque anniversaire.'),
      anuncio: [X('Senta. Eu ensaiei no espelho, então não me interrompe.', 'Sit down. I rehearsed in the mirror, so don’t interrupt me.', 'Siéntate. Lo ensayé en el espejo, así que no me interrumpas.', 'Siediti. Ho provato allo specchio, quindi non interrompermi.', 'Assieds-toi. J’ai répété devant le miroir, alors ne m’interromps pas.'), X('A gente vai ter um bebê.', 'We’re having a baby.', 'Vamos a tener un bebé.', 'Avremo un bambino.', 'On va avoir un bébé.')],
      reac: [X('Ai, que eu vou chorar! Já tô chorando.', 'Oh, I’m going to cry! I’m already crying.', '¡Ay, que voy a llorar! Ya estoy llorando.', 'Oddio, piango! Sto già piangendo.', 'Oh, je vais pleurer ! Je pleure déjà.'), X('Esse abraço vale mais que qualquer palavra.', 'That hug is worth more than any words.', 'Ese abrazo vale más que cualquier palabra.', 'Questo abbraccio vale più di qualsiasi parola.', 'Ce câlin vaut plus que tous les mots.'), X('É assim que você recebe a notícia? Tá. Anotado.', 'That’s how you take the news? Fine. Noted.', '¿Así recibís la noticia? Bueno. Anotado.', 'È così che prendi la notizia? Ok. Annotato.', 'C’est comme ça que tu prends la nouvelle ? D’accord. Noté.')],
      adota: [X('Lá no hospital tem recém-nascido esperando família. Eu passo pelo berçário todo dia.', 'At the hospital there are newborns waiting for a family. I walk past the nursery every day.', 'En el hospital hay recién nacidos esperando familia. Paso por la nursery todos los días.', 'In ospedale ci sono neonati che aspettano una famiglia. Passo dalla nursery ogni giorno.', 'À l’hôpital, il y a des nouveau-nés qui attendent une famille. Je passe devant la nursery tous les jours.'), X('E se a gente desse uma casa pra um deles? Eu já sei até a papelada!', 'What if we gave one of them a home? I already know all the paperwork!', '¿Y si le damos una casa a uno de ellos? ¡Ya sé hasta los papeles!', 'E se dessimo una casa a uno di loro? Conosco già tutte le pratiche!', 'Et si on donnait une maison à l’un d’eux ? Je connais déjà toute la paperasse !')],
    },
    joao: {
      sim: [X('E SE AJOELHA... É O PEDIDO DO SÉCULO! O NARRADOR DIZ SIM, SIM, SIM!', 'AND DOWN ON ONE KNEE... THE PROPOSAL OF THE CENTURY! THE COMMENTATOR SAYS YES, YES, YES!', 'Y SE ARRODILLA... ¡LA PROPUESTA DEL SIGLO! ¡EL RELATOR DICE SÍ, SÍ, SÍ!', 'E SI INGINOCCHIA... LA PROPOSTA DEL SECOLO! IL TELECRONISTA DICE SÌ, SÌ, SÌ!', 'ET UN GENOU À TERRE... LA DEMANDE DU SIÈCLE ! LE COMMENTATEUR DIT OUI, OUI, OUI !'), X('Desculpa, saiu narrado. É sim. Claro que é sim.', 'Sorry, it came out as commentary. It’s a yes. Of course it’s a yes.', 'Perdón, salió relatado. Es que sí. Claro que sí.', 'Scusa, mi è uscito in telecronaca. È un sì. Certo che è un sì.', 'Pardon, c’est sorti commenté. C’est oui. Bien sûr que c’est oui.')],
      voto: X('Prometo narrar cada dia da nossa vida como se fosse final de campeonato.', 'I promise to commentate every day of our life like a cup final.', 'Prometo relatar cada día de nuestra vida como si fuera una final.', 'Prometto di raccontare ogni giorno della nostra vita come una finale.', 'Je promets de commenter chaque jour de notre vie comme une finale.'),
      conta: [X('E É A NOTÍCIA DO ANO! A NOTÍCIA DA DÉCADA! O LOCUTOR VAI SER PAI!', 'AND IT’S THE NEWS OF THE YEAR! THE NEWS OF THE DECADE! THE COMMENTATOR IS GOING TO BE A DAD!', '¡Y ES LA NOTICIA DEL AÑO! ¡LA NOTICIA DE LA DÉCADA! ¡EL RELATOR VA A SER PAPÁ!', 'ED È LA NOTIZIA DELL’ANNO! LA NOTIZIA DEL DECENNIO! IL TELECRONISTA DIVENTA PAPÀ!', 'ET C’EST LA NOUVELLE DE L’ANNÉE ! DE LA DÉCENNIE ! LE COMMENTATEUR VA ÊTRE PAPA !'), X('Desculpa, eu precisava. Vem cá. Eu te amo. Muito.', 'Sorry, I had to. Come here. I love you. So much.', 'Perdón, lo necesitaba. Ven. Te amo. Mucho.', 'Scusa, ne avevo bisogno. Vieni qui. Ti amo. Tanto.', 'Pardon, il fallait que ça sorte. Viens là. Je t’aime. Tellement.')],
      adota: [X('Atenção, torcida: o locutor tem um anúncio... não, sério agora.', 'Attention, fans: the commentator has an announcement... no, seriously now.', 'Atención, hinchada: el relator tiene un anuncio... no, en serio.', 'Attenzione, tifosi: il telecronista ha un annuncio... no, sul serio.', 'Attention, supporters : le commentateur a une annonce... non, sérieusement.'), X('Eu quero adotar uma criança. Com você.', 'I want to adopt a child. With you.', 'Quiero adoptar un chico. Contigo.', 'Voglio adottare un bambino. Con te.', 'Je veux adopter un enfant. Avec toi.')],
    },
    cadu: {
      sim: [X('Eu... eu anotei esse dia no caderno de planos faz tempo. Sim.', 'I... I wrote this day in my plans notebook a long time ago. Yes.', 'Yo... anoté este día en el cuaderno de planes hace tiempo. Sí.', 'Io... ho segnato questo giorno nel quaderno dei piani tanto tempo fa. Sì.', 'Je... j’ai noté ce jour dans mon carnet de projets il y a longtemps. Oui.'), X('Desculpa, eu tô tremendo. É sim. É muito sim.', 'Sorry, I’m shaking. It’s a yes. A very big yes.', 'Perdón, estoy temblando. Es que sí. Muy sí.', 'Scusa, sto tremando. È un sì. Un sì enorme.', 'Pardon, je tremble. C’est oui. Un grand oui.')],
      voto: X('Prometo anotar cada coisa boa que a gente viver. O caderno já tem três páginas.', 'I promise to write down every good thing we live. The notebook already has three pages.', 'Prometo anotar cada cosa buena que vivamos. El cuaderno ya tiene tres páginas.', 'Prometto di annotare ogni cosa bella che vivremo. Il quaderno ha già tre pagine.', 'Je promets de noter chaque bonne chose que nous vivrons. Le carnet a déjà trois pages.'),
      conta: [X('Espera, deixa eu anotar... não, eu não consigo escrever, minha mão tá tremendo.', 'Wait, let me write it down... no, I can’t write, my hand is shaking.', 'Espera, déjame anotarlo... no, no puedo escribir, me tiembla la mano.', 'Aspetta, lo annoto... no, non riesco a scrivere, mi trema la mano.', 'Attends, je le note... non, je n’arrive pas à écrire, ma main tremble.'), X('Um bebê. A gente. Eu vou ser pai. Vou fazer a lista de nomes hoje mesmo.', 'A baby. Us. I’m going to be a dad. I’ll make the list of names today.', 'Un bebé. Nosotros. Voy a ser papá. Hago la lista de nombres hoy mismo.', 'Un bambino. Noi. Diventerò papà. Faccio la lista dei nomi oggi stesso.', 'Un bébé. Nous. Je vais être papa. Je fais la liste des prénoms aujourd’hui.')],
      adota: [X('Eu fiz uma lista. Prós e contras. Os prós ganharam de lavada.', 'I made a list. Pros and cons. The pros won by a mile.', 'Hice una lista. Pros y contras. Los pros ganaron por goleada.', 'Ho fatto una lista. Pro e contro. I pro hanno stravinto.', 'J’ai fait une liste. Pour et contre. Le pour a gagné haut la main.'), X('Você quer adotar um bebê comigo?', 'Do you want to adopt a baby with me?', '¿Quieres adoptar un bebé conmigo?', 'Vuoi adottare un bambino con me?', 'Tu veux adopter un bébé avec moi ?')],
    },
    violeta: {
      sim: [X('Sim! SIM! Espera, isso não era uma piada, era? Então SIM!', 'Yes! YES! Wait, that wasn’t a joke, was it? Then YES!', '¡Sí! ¡SÍ! Espera, no era un chiste, ¿verdad? ¡Entonces SÍ!', 'Sì! SÌ! Aspetta, non era una battuta, vero? Allora SÌ!', 'Oui ! OUI ! Attends, ce n’était pas une blague ? Alors OUI !'), X('Eu vou casar de preto. Meu irmão vai fazer o vestido e chorar em cada botão.', 'I’m getting married in black. My brother will make the dress and cry on every button.', 'Me voy a casar de negro. Mi hermano hará el vestido y llorará en cada botón.', 'Mi sposo in nero. Mio fratello farà il vestito e piangerà su ogni bottone.', 'Je vais me marier en noir. Mon frère fera la robe et pleurera sur chaque bouton.')],
      voto: X('Prometo rir com você, de você quando merecer, e segurar firme quando não tiver graça nenhuma.|Prometo rir com você, de você quando merecer, e segurar firme quando não tiver graça nenhuma.', 'I promise to laugh with you, at you when you deserve it, and to hold on tight when nothing’s funny.|I promise to laugh with you, at you when you deserve it, and to hold on tight when nothing’s funny.', 'Prometo reír contigo, de ti cuando lo merezcas, y agarrarte fuerte cuando nada tenga gracia.|Prometo reír contigo, de ti cuando lo merezcas, y agarrarte fuerte cuando nada tenga gracia.', 'Prometto di ridere con te, di te quando lo meriti, e di tenerti stretto quando non c’è niente da ridere.|Prometto di ridere con te, di te quando lo meriti, e di tenerti stretta quando non c’è niente da ridere.', 'Je promets de rire avec toi, de toi quand tu le mérites, et de tenir bon quand rien n’est drôle.|Je promets de rire avec toi, de toi quand tu le mérites, et de tenir bon quand rien n’est drôle.'),
      anuncio: [X('Tenho uma piada nova. O que é, o que é: hoje somos dois e daqui a uns meses somos três?', 'New joke. What’s this: we’re two today and three in a few months?', 'Tengo un chiste nuevo. Adivina: ¿hoy somos dos y en unos meses somos tres?', 'Ho una battuta nuova. Indovina: oggi siamo in due e tra qualche mese in tre?', 'J’ai une nouvelle blague. Devine : aujourd’hui on est deux, et dans quelques mois, trois ?'), X('Não é piada. A gente vai ter um bebê. Eu já desenhei o quarto. Tem morceguinho.', 'It’s not a joke. We’re having a baby. I’ve already drawn the nursery. It has little bats.', 'No es chiste. Vamos a tener un bebé. Ya dibujé el cuarto. Tiene murcielaguitos.', 'Non è una battuta. Avremo un bambino. Ho già disegnato la cameretta. Ci sono i pipistrellini.', 'Ce n’est pas une blague. On va avoir un bébé. J’ai déjà dessiné la chambre. Il y a des petites chauves-souris.')],
      reac: [X('Olha a sua cara! Eu precisava de um caderno agora. Vem cá, me abraça. Nos abraça.', 'Look at your face! I need a sketchbook right now. Come here, hug me. Hug us.', '¡Mira tu cara! Necesito un cuaderno ya. Ven, abrázame. Abrázanos.', 'Guarda che faccia! Mi serve un quaderno subito. Vieni, abbracciami. Abbracciaci.', 'Ta tête ! Il me faut un carnet tout de suite. Viens, serre-moi. Serre-nous.'), X('Ei. Eu também estou com medo. Do bom. Senta aqui que eu seguro a sua mão.', 'Hey. I’m scared too. The good kind. Sit here, I’ll hold your hand.', 'Ey. Yo también tengo miedo. Del bueno. Siéntate, que te doy la mano.', 'Ehi. Ho paura anch’io. Di quella buona. Siediti, ti tengo la mano.', 'Hé. Moi aussi j’ai peur. De la bonne peur. Assieds-toi, je te tiens la main.'), X('Ah. ...Eu tinha preparado um final feliz para essa. Vou ficar um pouco com o Osvaldo.', 'Oh. ...I’d prepared a happy ending for this one. I’ll go sit with Osvaldo for a while.', 'Ah. ...Tenía preparado un final feliz para este. Me voy un rato con Osvaldo.', 'Ah. ...Avevo preparato un lieto fine. Vado un po’ da Osvaldo.', 'Ah. ...J’avais prévu une fin heureuse pour celle-là. Je vais rester un peu avec Osvaldo.')],
      adota: [X('Sabe os meus pais, com cartaz na apresentação da escola? Eu queria ser isso para alguém.', 'You know my parents, holding signs at my school shows? I’d like to be that for someone.', '¿Sabes mis papás, con carteles en los actos de la escuela? Quisiera ser eso para alguien.', 'Hai presente i miei, con i cartelloni alle recite? Vorrei essere così per qualcuno.', 'Tu sais, mes parents avec leurs pancartes à l’école ? J’aimerais être ça pour quelqu’un.'), X('Vamos adotar um bebê? Eu já tenho o cartaz. É sério, está atrás do sofá.', 'Shall we adopt a baby? I already made the sign. Seriously, it’s behind the couch.', '¿Adoptamos un bebé? Ya tengo el cartel. En serio, está detrás del sofá.', 'Adottiamo un bambino? Ho già il cartellone. Sul serio, è dietro il divano.', 'On adopte un bébé ? J’ai déjà la pancarte. Sérieux, elle est derrière le canapé.')],
    },
    indigo: {
      sim: [X('Sim. ...Desculpe, eu tinha um discurso para o dia em que alguém perguntasse. Era longo. Sim.', 'Yes. ...Sorry, I had a speech for the day someone asked. It was long. Yes.', 'Sí. ...Perdón, tenía un discurso para el día en que me lo pidieran. Era largo. Sí.', 'Sì. ...Scusa, avevo un discorso per il giorno in cui me l’avessero chiesto. Era lungo. Sì.', 'Oui. ...Pardon, j’avais un discours pour ce jour-là. Il était long. Oui.'), X('Eu faço as roupas. As duas. E prometo terminar a tempo. Você sabe o que essa promessa vale.', 'I’ll make the clothes. Both outfits. And I promise to finish on time. You know what that promise is worth.', 'Yo hago la ropa. Las dos. Y prometo terminar a tiempo. Sabes lo que vale esa promesa.', 'Faccio io i vestiti. Tutti e due. E prometto di finire in tempo. Sai quanto vale questa promessa.', 'Je ferai les tenues. Les deux. Et je promets de finir à temps. Tu sais ce que vaut cette promesse.')],
      voto: X('Passei anos dizendo que nada estava pronto. Hoje eu digo: isto está. Prometo cuidar do avesso e do direito.', 'I spent years saying nothing was ready. Today I say: this is. I promise to care for the inside and the outside.', 'Pasé años diciendo que nada estaba listo. Hoy digo: esto sí. Prometo cuidar el revés y el derecho.', 'Per anni ho detto che niente era pronto. Oggi dico: questo sì. Prometto di curare il rovescio e il dritto.', 'J’ai passé des années à dire que rien n’était prêt. Aujourd’hui, ça l’est. Je promets de soigner l’envers et l’endroit.'),
      conta: [X('Um bebê. ...Espere. Deixe eu ouvir de novo. Um bebê.', 'A baby. ...Wait. Let me hear it again. A baby.', 'Un bebé. ...Espera. Déjame oírlo otra vez. Un bebé.', 'Un bambino. ...Aspetta. Fammelo risentire. Un bambino.', 'Un bébé. ...Attends. Laisse-moi l’entendre encore. Un bébé.'), X('Eu sei fazer a roupa mais bonita do mundo e nunca pensei no tamanho dela. Cabe na minha mão, {0}.', 'I can make the most beautiful clothes in the world and never thought about this size. It fits in my hand, {0}.', 'Sé hacer la ropa más linda del mundo y nunca pensé en este talle. Cabe en mi mano, {0}.', 'So fare i vestiti più belli del mondo e non avevo mai pensato a questa taglia. Sta nella mia mano, {0}.', 'Je sais faire les plus beaux vêtements du monde et je n’avais jamais pensé à cette taille. Ça tient dans ma main, {0}.')],
      adota: [X('Hoje fiz um casaquinho sem encomenda. Tamanho de bebê. Eu queria entender por que a minha mão quis.', 'Today I made a tiny coat no one ordered. Baby size. I wanted to understand why my hands wanted to.', 'Hoy hice un abriguito sin encargo. Talle de bebé. Quise entender por qué mi mano quería.', 'Oggi ho fatto un cappottino che nessuno ha ordinato. Taglia neonato. Volevo capire perché le mie mani lo volessero.', 'J’ai cousu un petit manteau sans commande. Taille bébé. Je voulais comprendre pourquoi mes mains en avaient envie.'), X('Acho que entendi. Você adotaria um bebê comigo?', 'I think I understand now. Would you adopt a baby with me?', 'Creo que lo entendí. ¿Adoptarías un bebé conmigo?', 'Credo di aver capito. Adotteresti un bambino con me?', 'Je crois avoir compris. Tu adopterais un bébé avec moi ?')],
    },
    breno: {
      sim: [X('Você... está pedindo para MIM? ...Pera. Deixa eu ficar em pé. Não, sentar. SIM.', 'You’re... asking ME? ...Wait. Let me stand up. No, sit down. YES.', '¿Me lo... pides a MÍ? ...Espera. Me paro. No, me siento. SÍ.', 'Lo stai... chiedendo a ME? ...Aspetta. Mi alzo. No, mi siedo. SÌ.', 'Tu me... le demandes à MOI ? ...Attends. Je me lève. Non, je m’assieds. OUI.'), X('Eu falava que não me apegava a nada. Que mentiroso. Eu quero me apegar a vida inteira.', 'I used to say I never get attached. What a liar. I want to be attached for life.', 'Decía que no me apegaba a nada. Qué mentiroso. Quiero apegarme toda la vida.', 'Dicevo che non mi affezionavo a niente. Che bugiardo. Voglio affezionarmi per tutta la vita.', 'Je disais que je ne m’attachais à rien. Quel menteur. Je veux m’attacher pour la vie.')],
      voto: X('Eu não vou prometer sucesso, que isso eu já vendi demais. Prometo perguntar como você está. Todo dia. E escutar.', 'I won’t promise success, I’ve sold too much of that. I promise to ask how you are. Every day. And listen.', 'No prometo éxito, ya vendí demasiado de eso. Prometo preguntarte cómo estás. Cada día. Y escuchar.', 'Non prometto successo, ne ho già venduto troppo. Prometto di chiederti come stai. Ogni giorno. E di ascoltare.', 'Je ne promets pas le succès, j’en ai trop vendu. Je promets de te demander comment tu vas. Chaque jour. Et d’écouter.'),
      conta: [X('Pera. PERA. Fala de novo. Devagar. Eu... eu vou ser PAI?', 'Wait. WAIT. Say it again. Slowly. I’m... I’m going to be a DAD?', 'Espera. ESPERA. Dilo otra vez. Despacio. ¿Yo... voy a ser PAPÁ?', 'Aspetta. ASPETTA. Ridillo. Piano. Io... sarò PAPÀ?', 'Attends. ATTENDS. Répète. Doucement. Je... je vais être PAPA ?'), X('Eu levanto cento e quarenta quilos e estou tremendo. Precisa de cadeirinha na Morena. Precisa de... vem cá.', 'I lift three hundred pounds and I’m shaking. Morena needs a car seat. She needs... come here.', 'Levanto ciento cuarenta kilos y estoy temblando. Morena necesita sillita. Necesita... ven.', 'Sollevo centoquaranta chili e sto tremando. Serve il seggiolino su Morena. Serve... vieni qui.', 'Je soulève cent quarante kilos et je tremble. Il faut un siège bébé dans Morena. Il faut... viens là.')],
      adota: [X('Hoje na aula uma menina de cinco anos dormiu no meu ombro. A mãe estava aprendendo juros. Eu não me mexi uma hora.', 'Today in class a five-year-old fell asleep on my shoulder. Her mom was learning interest. I didn’t move for an hour.', 'Hoy en clase una nena de cinco años se durmió en mi hombro. La mamá aprendía intereses. No me moví en una hora.', 'Oggi a lezione una bimba di cinque anni si è addormentata sulla mia spalla. La mamma studiava gli interessi. Non mi sono mosso per un’ora.', 'En cours, une petite de cinq ans s’est endormie sur mon épaule. Sa mère apprenait les intérêts. Je n’ai pas bougé d’une heure.'), X('Eu queria isso. Com você. Vamos adotar um bebê? Sem planilha. Com coração.', 'I want that. With you. Shall we adopt a baby? No spreadsheet. Just heart.', 'Quiero eso. Contigo. ¿Adoptamos un bebé? Sin planilla. Con el corazón.', 'Voglio questo. Con te. Adottiamo un bambino? Senza fogli di calcolo. Col cuore.', 'Je veux ça. Avec toi. On adopte un bébé ? Sans tableau. Avec le cœur.')],
    },
  };
  const pesDe = (id) => PES[id] || PES.lucia;

  // as falas soltas da grávida (o balão em casa; quem fala é quem mora junto, para o jogador)
  const FALA_GRAVIDA = [
    X('O bebê chutou! Vem sentir, rápido!', 'The baby kicked! Come feel it, quick!', '¡El bebé pateó! ¡Ven a sentirlo, rápido!', 'Il bambino ha scalciato! Vieni a sentire, presto!', 'Le bébé a donné un coup ! Viens sentir, vite !'),
    X('Acordei com vontade de azeitona com sorvete. De novo.', 'Woke up craving olives with ice cream. Again.', 'Me desperté con ganas de aceitunas con helado. Otra vez.', 'Mi sono svegliata con voglia di olive col gelato. Di nuovo.', 'Je me suis réveillée avec une envie d’olives avec de la glace. Encore.'),
    X('Já pensou se puxar o seu jeito de comemorar gol?', 'Imagine if they take after your goal celebrations?', '¿Te imaginas si sale con tu forma de festejar goles?', 'Pensa se prende il tuo modo di esultare ai gol?', 'Tu imagines s’il tient de ta façon de fêter les buts ?'),
    X('Hoje eu cochilei três vezes. Três.', 'I napped three times today. Three.', 'Hoy dormí la siesta tres veces. Tres.', 'Oggi ho fatto tre pisolini. Tre.', 'J’ai fait trois siestes aujourd’hui. Trois.'),
    X('A barriga não deixa eu ver os meus pés. Eles ainda existem?', 'The bump won’t let me see my feet. Do they still exist?', 'La panza no me deja ver los pies. ¿Siguen existiendo?', 'La pancia non mi fa vedere i piedi. Esistono ancora?', 'Le ventre m’empêche de voir mes pieds. Ils existent encore ?'),
    X('Li que o bebê já escuta a gente. Fala alguma coisa bonita.', 'I read the baby can hear us now. Say something nice.', 'Leí que el bebé ya nos escucha. Di algo lindo.', 'Ho letto che il bambino ci sente già. Di’ qualcosa di bello.', 'J’ai lu que le bébé nous entend déjà. Dis quelque chose de joli.'),
    X('Nome de jogador não vale. Nem de técnico.', 'No naming after footballers. Or coaches.', 'Nombres de jugadores no valen. Ni de técnicos.', 'Niente nomi di calciatori. Né di allenatori.', 'Pas de prénom de joueur. Ni d’entraîneur.'),
    X('O berço é com você, tá? Eu só vou supervisionar.', 'The crib is on you, okay? I’ll just supervise.', 'La cuna es cosa tuya, ¿sí? Yo solo superviso.', 'La culla tocca a te, ok? Io supervisiono.', 'Le berceau, c’est pour toi, d’accord ? Moi je supervise.'),
    X('Eu choro com propaganda de fralda agora. É normal?', 'I cry at diaper commercials now. Is that normal?', 'Ahora lloro con publicidades de pañales. ¿Es normal?', 'Adesso piango con le pubblicità dei pannolini. È normale?', 'Je pleure devant les pubs de couches maintenant. C’est normal ?'),
    X('Dormi a tarde toda e ainda tô cansada.', 'I slept all afternoon and I’m still tired.', 'Dormí toda la tarde y sigo cansada.', 'Ho dormito tutto il pomeriggio e sono ancora stanca.', 'J’ai dormi tout l’après-midi et je suis encore fatiguée.'),
    X('Você vai ser um pai incrível. Eu tenho certeza.', 'You’re going to be an amazing dad. I’m sure of it.', 'Vas a ser un papá increíble. Estoy segura.', 'Sarai un papà fantastico. Ne sono sicura.', 'Tu vas être un papa incroyable. J’en suis sûre.'),
    X('Promete que vai estar lá quando chegar a hora?', 'Promise you’ll be there when the time comes?', '¿Prometes que vas a estar cuando llegue la hora?', 'Prometti che ci sarai quando arriverà il momento?', 'Tu promets d’être là quand ce sera l’heure ?'),
    X('Hoje eu montei a gaveta das meias dele. São minúsculas.', 'Today I set up the baby’s sock drawer. They’re tiny.', 'Hoy armé el cajón de medias del bebé. Son diminutas.', 'Oggi ho sistemato il cassetto dei calzini del bambino. Sono minuscoli.', 'Aujourd’hui j’ai rangé le tiroir à chaussettes du bébé. Elles sont minuscules.'),
    X('Senta aqui e põe a mão. Sentiu? É o seu jogador mais novo.', 'Sit here and put your hand here. Feel that? Your newest player.', 'Siéntate y pon la mano. ¿Lo sentiste? Es tu jugador más nuevo.', 'Siediti e metti la mano. Sentito? È il tuo giocatore più giovane.', 'Assieds-toi et pose ta main. Tu sens ? C’est ton plus jeune joueur.'),
  ];
  // as falas soltas com o bebê em casa ({0} = o nome do bebê)
  const FALA_BEBE = [
    X('{0} dormiu agora. Fala baixinho.', '{0} just fell asleep. Keep your voice down.', '{0} se acaba de dormir. Habla bajito.', '{0} si è appena addormentato. Parla piano.', '{0} vient de s’endormir. Parle doucement.'),
    X('{0} sorriu pra mim hoje. Juro.', '{0} smiled at me today. I swear.', '{0} me sonrió hoy. Lo juro.', '{0} mi ha sorriso oggi. Lo giuro.', '{0} m’a souri aujourd’hui. Je te jure.'),
    X('Troquei três fraldas antes do café. Recorde.', 'Changed three diapers before breakfast. A record.', 'Cambié tres pañales antes del desayuno. Récord.', 'Ho cambiato tre pannolini prima di colazione. Record.', 'J’ai changé trois couches avant le petit-déj. Record.'),
    X('{0} tem o seu nariz. Sinto muito.', '{0} has your nose. Sorry.', '{0} tiene tu nariz. Lo siento.', '{0} ha il tuo naso. Mi dispiace.', '{0} a ton nez. Désolé.'),
    X('Será que {0} vai gostar de futebol?', 'Do you think {0} will like football?', '¿Le gustará el fútbol a {0}?', 'Chissà se a {0} piacerà il calcio?', 'Tu crois que {0} aimera le foot ?'),
    X('Eu fico olhando {0} dormir e esqueço do resto.', 'I watch {0} sleep and forget everything else.', 'Me quedo mirando a {0} dormir y me olvido de todo.', 'Guardo {0} dormire e dimentico tutto il resto.', 'Je regarde {0} dormir et j’oublie tout le reste.'),
    X('Hoje é a sua vez de acordar de madrugada. Só avisando.', 'It’s your turn to get up at night today. Just saying.', 'Hoy te toca levantarte de madrugada. Solo aviso.', 'Stanotte tocca a te alzarti. Te lo dico solo.', 'C’est ton tour de te lever cette nuit. Je préviens.'),
    X('{0} faz uma careta igualzinha à sua quando perde um jogo.', '{0} makes the exact face you make when you lose a match.', '{0} pone la misma cara que tú cuando pierdes un partido.', '{0} fa la stessa smorfia che fai tu quando perdi una partita.', '{0} fait exactement ta tête quand tu perds un match.'),
    X('A casa nunca teve tanto barulho. Eu adoro.', 'The house has never been this noisy. I love it.', 'La casa nunca tuvo tanto ruido. Me encanta.', 'La casa non è mai stata così rumorosa. Lo adoro.', 'La maison n’a jamais été aussi bruyante. J’adore.'),
    X('Vou tirar mais uma foto de {0}. A centésima de hoje.', 'I’m taking another photo of {0}. The hundredth today.', 'Voy a sacarle otra foto a {0}. La número cien de hoy.', 'Faccio un’altra foto a {0}. La centesima di oggi.', 'Je prends encore une photo de {0}. La centième aujourd’hui.'),
  ];
  // os amigos comentam no Zap Zap (o noivado, o casamento, o bebê)
  const ZAP = {
    noivo: { lucia: X('Vocês vão casar?! Eu chorei aqui no balcão da cafeteria. Parabéns!!', 'You’re getting married?! I cried at the café counter. Congrats!!', '¿Se van a casar?! Lloré en el mostrador de la cafetería. ¡¡Felicidades!!', 'Vi sposate?! Ho pianto al bancone del caffè. Congratulazioni!!', 'Vous allez vous marier ?! J’ai pleuré au comptoir du café. Félicitations !!'),
      joao: X('E É NOIVADO! O narrador aqui exige lugar na primeira fila!', 'AND IT’S AN ENGAGEMENT! This commentator demands a front row seat!', '¡Y ES COMPROMISO! ¡El relator exige lugar en primera fila!', 'ED È FIDANZAMENTO! Il telecronista pretende un posto in prima fila!', 'ET CE SONT DES FIANÇAILLES ! Le commentateur exige le premier rang !'),
      carla: X('Noivado, é? Quero ver quem vai fazer a pizza da festa. (Eu, né.)', 'Engaged, huh? Let’s see who makes the party pizza. (Me, obviously.)', 'Compromiso, ¿eh? A ver quién hace la pizza de la fiesta. (Yo, obvio.)', 'Fidanzamento, eh? Vediamo chi fa la pizza della festa. (Io, ovvio.)', 'Fiançailles, hein ? On verra qui fait la pizza de la fête. (Moi, évidemment.)'),
      rosa: X('EU SABIA! Eu senti! Me conta tudo, como foi o pedido?', 'I KNEW IT! I felt it! Tell me everything, how was the proposal?', '¡LO SABÍA! ¡Lo sentí! Contame todo, ¿cómo fue la propuesta?', 'LO SAPEVO! Me lo sentivo! Raccontami tutto, com’è stata la proposta?', 'JE LE SAVAIS ! Je l’ai senti ! Raconte-moi tout, comment s’est passée la demande ?'),
      julia: X('Noivos! Se precisar de alguém pra organizar o aquecimento da festa, tô aqui.', 'Engaged! If you need someone to run the party warm-up, I’m here.', '¡Comprometidos! Si necesitan a alguien para organizar la entrada en calor de la fiesta, acá estoy.', 'Fidanzati! Se serve qualcuno per il riscaldamento della festa, ci sono io.', 'Fiancés ! S’il faut quelqu’un pour l’échauffement de la fête, je suis là.'),
      cadu: X('Parabéns pelo noivado. Já separei uma página no caderno pra data.', 'Congrats on the engagement. I already saved a page in my notebook for the date.', 'Felicidades por el compromiso. Ya reservé una página del cuaderno para la fecha.', 'Congratulazioni per il fidanzamento. Ho già riservato una pagina del quaderno per la data.', 'Félicitations pour les fiançailles. J’ai déjà réservé une page du carnet pour la date.'),
      violeta: X('VOCÊS VÃO CASAR?! Eu gritei tão alto que tremi o traço. A cliente agora tem um dragão gago.', 'YOU’RE GETTING MARRIED?! I screamed so loud my hand slipped. My client now has a stuttering dragon.', '¡¿SE CASAN?! Grité tan fuerte que me tembló el trazo. La clienta tiene un dragón tartamudo.', 'VI SPOSATE?! Ho urlato tanto che mi è tremata la mano. La cliente ora ha un drago balbuziente.', 'VOUS VOUS MARIEZ ?! J’ai crié si fort que ma main a tremblé. Ma cliente a un dragon bègue.'),
      indigo: X('Um noivado. Parabéns. Não comprem nada pronto, eu imploro.', 'An engagement. Congratulations. Don’t buy anything off the rack, I beg you.', 'Un compromiso. Felicidades. No compren nada de confección, se los ruego.', 'Un fidanzamento. Congratulazioni. Niente abiti già pronti, vi imploro.', 'Des fiançailles. Félicitations. N’achetez rien de tout fait, je vous en supplie.'),
      breno: X('Casamento! O churrasco é por minha conta. Não discute. Eu faço carne para sessenta sem querer.', 'A wedding! The barbecue’s on me. Don’t argue. I grill for sixty by accident.', '¡Boda! El asado corre por mi cuenta. No discutas. Hago carne para sesenta sin querer.', 'Matrimonio! La grigliata la offro io. Non si discute. Faccio carne per sessanta senza volerlo.', 'Un mariage ! Le barbecue est pour moi. Pas de discussion. Je grille pour soixante sans le vouloir.'),
      val: X('Casar, é? Juízo. E me guarda um pedaço do bolo.', 'Getting married, huh? Behave. And save me a piece of cake.', '¿Casarse, eh? Juicio. Y guárdame un pedazo de torta.', 'Sposarsi, eh? Giudizio. E tienimi una fetta di torta.', 'Se marier, hein ? Sois sage. Et garde-moi une part de gâteau.'),
      toninho: X('Casar?! Chefe, o corte do casamento é por conta da casa.', 'Getting married?! Boss, the wedding haircut is on the house.', '¿Casarse?! Jefe, el corte de la boda va por cuenta de la casa.', 'Sposarsi?! Capo, il taglio del matrimonio lo offre la casa.', 'Se marier ?! Chef, la coupe du mariage est offerte par la maison.') },
    casado: { lucia: X('Que festa linda! Eu dancei até o sapato apertar.', 'What a beautiful party! I danced until my shoes hurt.', '¡Qué fiesta linda! Bailé hasta que me apretaron los zapatos.', 'Che festa bellissima! Ho ballato finché le scarpe non mi stringevano.', 'Quelle belle fête ! J’ai dansé jusqu’à avoir mal aux pieds.'),
      joao: X('Melhor casamento que eu já narrei. E eu narrei todos na cabeça.', 'Best wedding I’ve ever commentated. And I commentate them all in my head.', 'La mejor boda que relaté. Y las relato todas en mi cabeza.', 'Il miglior matrimonio che abbia mai raccontato. E li racconto tutti nella mia testa.', 'Le plus beau mariage que j’aie commenté. Et je les commente tous dans ma tête.'),
      carla: X('Tá, eu confesso: chorei no beijo. Não espalha.', 'Okay, I confess: I cried at the kiss. Don’t tell anyone.', 'Bueno, lo confieso: lloré en el beso. No lo cuentes.', 'Ok, lo confesso: ho pianto al bacio. Non dirlo in giro.', 'Bon, j’avoue : j’ai pleuré au baiser. Ne le répète pas.'),
      rosa: X('Vi as fotos! Que flores, que roupa, que tudo!', 'I saw the photos! The flowers, the outfits, everything!', '¡Vi las fotos! ¡Qué flores, qué ropa, qué todo!', 'Ho visto le foto! Che fiori, che vestiti, che tutto!', 'J’ai vu les photos ! Les fleurs, les tenues, tout !'),
      julia: X('A pista de dança ficou pequena! Vocês dois arrasaram.', 'The dance floor got too small! You two nailed it.', '¡La pista quedó chica! Ustedes dos la rompieron.', 'La pista era troppo piccola! Voi due siete stati fantastici.', 'La piste était trop petite ! Vous avez tout déchiré.'),
      cadu: X('Foi um dia muito bonito. Anotei tudo.', 'It was a beautiful day. I wrote it all down.', 'Fue un día muy lindo. Anoté todo.', 'È stata una giornata bellissima. Ho annotato tutto.', 'C’était une très belle journée. J’ai tout noté.'),
      violeta: X('Que festa! Eu fui de preto e mesmo assim peguei o buquê. O destino tem humor.', 'What a party! I wore black and still caught the bouquet. Fate’s got a sense of humor.', '¡Qué fiesta! Fui de negro y aun así atrapé el ramo. El destino tiene humor.', 'Che festa! Ero in nero e ho preso lo stesso il bouquet. Il destino ha senso dell’umorismo.', 'Quelle fête ! J’étais en noir et j’ai quand même attrapé le bouquet. Le destin a de l’humour.'),
      indigo: X('Cerimônia impecável. Chorei com discrição e um lenço de seda.', 'An impeccable ceremony. I wept discreetly into a silk handkerchief.', 'Ceremonia impecable. Lloré con discreción y un pañuelo de seda.', 'Cerimonia impeccabile. Ho pianto con discrezione, in un fazzoletto di seta.', 'Cérémonie impeccable. J’ai pleuré discrètement dans un mouchoir en soie.'),
      breno: X('Que casamento! Eu dancei. Tem vídeo? Apaga. ...Não, manda.', 'What a wedding! I danced. Is there video? Delete it. ...No, send it.', '¡Qué boda! Bailé. ¿Hay video? Bórralo. ...No, mándalo.', 'Che matrimonio! Ho ballato. C’è un video? Cancellalo. ...No, mandamelo.', 'Quel mariage ! J’ai dansé. Il y a une vidéo ? Efface. ...Non, envoie.'),
      val: X('Belo casamento. A Cida ia gostar.', 'Nice wedding. Cida would have liked it.', 'Linda boda. A Cida le habría gustado.', 'Bel matrimonio. Alla Cida sarebbe piaciuto.', 'Beau mariage. Cida aurait aimé.'),
      toninho: X('Chefe, que festa! Valeu o convite.', 'Boss, what a party! Thanks for the invite.', '¡Jefe, qué fiesta! Gracias por la invitación.', 'Capo, che festa! Grazie dell’invito.', 'Chef, quelle fête ! Merci pour l’invitation.') },
    bebe: { lucia: X('Um bebê!! Vou levar um bolo da vó pra vocês essa semana!', 'A baby!! I’ll bring you one of Grandma’s cakes this week!', '¡¡Un bebé!! ¡Esta semana les llevo una torta de la abuela!', 'Un bambino!! Questa settimana vi porto una torta della nonna!', 'Un bébé !! Je vous apporte un gâteau de mamie cette semaine !'),
      joao: X('NASCEU! O NOVO CRAQUE DA FAMÍLIA! Parabéns, de coração!', 'IT’S HERE! THE FAMILY’S NEW STAR! Congrats, from the heart!', '¡NACIÓ! ¡EL NUEVO CRACK DE LA FAMILIA! ¡Felicidades, de corazón!', 'È NATO! IL NUOVO CAMPIONE DELLA FAMIGLIA! Auguri, di cuore!', 'IL EST NÉ ! LA NOUVELLE STAR DE LA FAMILLE ! Félicitations, de tout cœur !'),
      carla: X('Parabéns, de verdade. Quando der, eu levo uma pizza pra vocês não terem que cozinhar.', 'Congrats, really. When I can, I’ll bring you a pizza so you don’t have to cook.', 'Felicidades, de verdad. Cuando pueda les llevo una pizza para que no cocinen.', 'Auguri, davvero. Appena posso vi porto una pizza così non dovete cucinare.', 'Félicitations, vraiment. Dès que je peux, je vous apporte une pizza pour vous éviter de cuisiner.'),
      rosa: X('Que coisa mais linda! Qualquer dúvida de cólica ou febre, me liga!', 'So beautiful! Any question about colic or fever, call me!', '¡Qué cosa más linda! Cualquier duda de cólicos o fiebre, ¡llámame!', 'Che cosa bellissima! Per qualsiasi dubbio su coliche o febbre, chiamami!', 'Trop mignon ! Au moindre doute pour des coliques ou de la fièvre, appelle-moi !'),
      julia: X('Já comprei uma chuteira número zero. Não ri.', 'I already bought a size-zero pair of boots. Don’t laugh.', 'Ya compré unos botines número cero. No te rías.', 'Ho già comprato delle scarpette numero zero. Non ridere.', 'J’ai déjà acheté des crampons taille zéro. Ne ris pas.'),
      cadu: X('Parabéns. Fiz uma lista de coisas úteis pra recém-nascido. Te mando.', 'Congrats. I made a list of useful things for a newborn. I’ll send it to you.', 'Felicidades. Hice una lista de cosas útiles para un recién nacido. Te la mando.', 'Congratulazioni. Ho fatto una lista di cose utili per un neonato. Te la mando.', 'Félicitations. J’ai fait une liste de choses utiles pour un nouveau-né. Je te l’envoie.'),
      violeta: X('Um bebê! Já desenhei um morcego de chupeta para o quarto. Não aceito devolução.', 'A baby! I’ve already drawn a bat with a pacifier for the nursery. No returns.', '¡Un bebé! Ya dibujé un murciélago con chupete para el cuarto. No acepto devoluciones.', 'Un bebè! Ho già disegnato un pipistrello col ciuccio per la cameretta. Niente resi.', 'Un bébé ! J’ai déjà dessiné une chauve-souris avec une tétine pour la chambre. Ni repris ni échangé.'),
      indigo: X('Um bebê. Já cortei uma manta. Algodão, sem etiqueta: etiqueta coça.', 'A baby. I’ve already cut a blanket. Cotton, no label: labels itch.', 'Un bebé. Ya corté una manta. Algodón, sin etiqueta: las etiquetas pican.', 'Un bambino. Ho già tagliato una copertina. Cotone, senza etichetta: le etichette prudono.', 'Un bébé. J’ai déjà coupé une couverture. Coton, sans étiquette : ça gratte.'),
      breno: X('Um bebê! Dica de quem ensina finanças: esquece as finanças um pouco e aproveita. Parabéns!', 'A baby! Tip from a finance teacher: forget finance for a while and enjoy it. Congrats!', '¡Un bebé! Consejo de quien enseña finanzas: olvida las finanzas un rato y disfruta. ¡Felicidades!', 'Un bebè! Consiglio di chi insegna finanza: dimentica la finanza per un po’ e goditelo. Auguri!', 'Un bébé ! Conseil d’un prof de finances : oublie les finances un moment et profite. Félicitations !'),
      val: X('Parabéns. Agora você vai saber o que é dormir pouco.', 'Congrats. Now you’ll know what little sleep really means.', 'Felicidades. Ahora vas a saber lo que es dormir poco.', 'Auguri. Adesso saprai cosa vuol dire dormire poco.', 'Félicitations. Maintenant tu vas savoir ce que c’est, dormir peu.'),
      toninho: X('Chefe, parabéns! O primeiro corte do bebê é comigo, de graça.', 'Boss, congrats! The baby’s first haircut is on me, free.', '¡Jefe, felicidades! El primer corte del bebé es conmigo, gratis.', 'Capo, auguri! Il primo taglio del bambino lo faccio io, gratis.', 'Chef, félicitations ! La première coupe du bébé, c’est moi, gratuit.') },
  };
  const NOMES_AMIGOS = { lucia: 'Lúcia', joao: 'João', carla: 'Carla', rosa: 'Rosa', julia: 'Júlia', cadu: 'Cadu', violeta: 'Violeta', indigo: 'Índigo', breno: 'Breno', val: 'Seu Valdemar', toninho: 'Toninho' };

  // as perguntas da imprensa (o formato do imprensa.js: 4 respostas, humilde, tranquilo, problemático e boçal, e a reação a cada uma)
  const SITS = [
    { id: 'fam_casa1', quando: 'fam_casa', direto: true, q: X('Você se casou nas férias. Como foi o grande dia?', 'You got married during the holidays. How was the big day?', 'Te casaste en las vacaciones. ¿Cómo fue el gran día?', 'Ti sei sposato durante le vacanze. Com’è stato il grande giorno?', 'Tu t’es marié pendant les vacances. Comment s’est passé le grand jour ?'),
      r: [X('Foi o dia mais bonito da minha vida. Obrigado a quem esteve lá.|Foi o dia mais bonito da minha vida. Obrigada a quem esteve lá.', 'It was the most beautiful day of my life. Thanks to everyone who was there.|It was the most beautiful day of my life. Thanks to everyone who was there.', 'Fue el día más lindo de mi vida. Gracias a quienes estuvieron.|Fue el día más lindo de mi vida. Gracias a quienes estuvieron.', 'È stato il giorno più bello della mia vita. Grazie a chi c’era.|È stato il giorno più bello della mia vita. Grazie a chi c’era.', 'C’était le plus beau jour de ma vie. Merci à ceux qui étaient là.|C’était le plus beau jour de ma vie. Merci à ceux qui étaient là.'),
        X('Foi simples, do jeito que a gente queria. Agora é voltar a trabalhar.', 'It was simple, just how we wanted. Now it’s back to work.', 'Fue sencillo, como queríamos. Ahora a volver a trabajar.', 'È stato semplice, come volevamo. Ora si torna a lavorare.', 'C’était simple, comme on voulait. Maintenant, retour au travail.'),
        X('Minha vida pessoal é minha. Pergunta de futebol, por favor.', 'My personal life is mine. Football questions, please.', 'Mi vida personal es mía. Preguntas de fútbol, por favor.', 'La mia vita privata è mia. Domande di calcio, per favore.', 'Ma vie privée m’appartient. Des questions de foot, s’il vous plaît.'),
        X('Foi a festa do ano. Quem não foi, perdeu.', 'It was the party of the year. If you weren’t there, you missed out.', 'Fue la fiesta del año. El que no fue, se la perdió.', 'È stata la festa dell’anno. Chi non c’era se l’è persa.', 'C’était la fête de l’année. Ceux qui n’y étaient pas ont tout raté.')],
      rea: [X('Bonito de ouvir. A torcida manda parabéns.', 'Lovely to hear. The fans send their congratulations.', 'Lindo de escuchar. La hinchada manda felicitaciones.', 'Bello da sentire. I tifosi fanno i complimenti.', 'Ça fait plaisir. Les supporters vous félicitent.'),
        X('Pé no chão. O técnico vai gostar de ouvir isso.', 'Feet on the ground. The coach will like hearing that.', 'Los pies en la tierra. Al técnico le va a gustar.', 'Piedi per terra. All’allenatore piacerà sentirlo.', 'Les pieds sur terre. L’entraîneur va apprécier.'),
        X('Resposta curta para um dia feliz. Anotado.', 'A short answer for a happy day. Noted.', 'Respuesta corta para un día feliz. Anotado.', 'Una risposta breve per un giorno felice. Annotato.', 'Une réponse courte pour un jour heureux. Noté.'),
        X('Modéstia não faltou, hein.', 'No shortage of modesty, huh.', 'Modestia no faltó, eh.', 'Modestia non ne è mancata, eh.', 'La modestie ne manquait pas, hein.')] },
    { id: 'fam_casa2', quando: 'fam_casa', direto: true, q: X('O casamento muda alguma coisa dentro de campo?', 'Does marriage change anything on the pitch?', '¿El casamiento cambia algo dentro de la cancha?', 'Il matrimonio cambia qualcosa in campo?', 'Le mariage change-t-il quelque chose sur le terrain ?'),
      r: [X('Muda a tranquilidade. Tenho alguém me esperando em casa, e isso pesa a favor.', 'It changes my peace of mind. I have someone waiting for me at home, and that helps.', 'Cambia la tranquilidad. Tengo a alguien esperándome en casa, y eso suma.', 'Cambia la serenità. Ho qualcuno che mi aspetta a casa, e questo aiuta.', 'Ça change la sérénité. J’ai quelqu’un qui m’attend à la maison, et ça aide.'),
        X('Dentro de campo, nada. É treino, jogo e foco.', 'On the pitch, nothing. It’s training, matches and focus.', 'Dentro de la cancha, nada. Es entrenamiento, partido y foco.', 'In campo, niente. Allenamento, partite e concentrazione.', 'Sur le terrain, rien. Entraînement, matchs et concentration.'),
        X('Se eu jogar mal, a culpa vai ser do casamento? Não começa.', 'If I play badly, will you blame the marriage? Don’t start.', 'Si juego mal, ¿la culpa va a ser del casamiento? No empiecen.', 'Se gioco male, sarà colpa del matrimonio? Non cominciamo.', 'Si je joue mal, ce sera la faute du mariage ? Ne commencez pas.'),
        X('Muda que agora eu tenho torcida particular. Os adversários que se cuidem.', 'It changes that now I have my own personal fan club. Opponents, watch out.', 'Cambia que ahora tengo hinchada propia. Que se cuiden los rivales.', 'Cambia che ora ho un tifo personale. Gli avversari stiano attenti.', 'Ça change que maintenant j’ai mon propre supporter. Que les adversaires se méfient.')],
      rea: [X('Uma resposta de quem está em paz.', 'The answer of someone at peace.', 'Una respuesta de alguien en paz.', 'La risposta di chi è sereno.', 'La réponse de quelqu’un d’apaisé.'),
        X('Profissional, como sempre.', 'Professional, as always.', 'Profesional, como siempre.', 'Professionale, come sempre.', 'Professionnel, comme toujours.'),
        X('Ninguém culpou ninguém ainda. Mas anotado.', 'Nobody blamed anyone yet. But noted.', 'Nadie culpó a nadie todavía. Pero anotado.', 'Nessuno ha ancora incolpato nessuno. Ma annotato.', 'Personne n’a encore accusé personne. Mais noté.'),
        X('Torcida particular, hein. Vamos ver em campo.', 'A personal fan club, huh. We’ll see on the pitch.', 'Hinchada propia, eh. Veremos en la cancha.', 'Tifo personale, eh. Vedremo in campo.', 'Un supporter perso, hein. On verra sur le terrain.')] },
    { id: 'fam_bebe1', quando: 'fam_bebe', direto: true, q: X('Parabéns pelo bebê! Como está a vida com o recém-nascido?', 'Congratulations on the baby! How is life with the newborn?', '¡Felicidades por el bebé! ¿Cómo es la vida con el recién nacido?', 'Congratulazioni per il bambino! Com’è la vita con il neonato?', 'Félicitations pour le bébé ! Comment se passe la vie avec le nouveau-né ?'),
      r: [X('É o melhor cansaço que eu já senti. Obrigado pelo carinho de todo mundo.|É o melhor cansaço que eu já senti. Obrigada pelo carinho de todo mundo.', 'It’s the best tiredness I’ve ever felt. Thanks for everyone’s kindness.|It’s the best tiredness I’ve ever felt. Thanks for everyone’s kindness.', 'Es el mejor cansancio que sentí. Gracias por el cariño de todos.|Es el mejor cansancio que sentí. Gracias por el cariño de todos.', 'È la stanchezza più bella che abbia mai provato. Grazie per l’affetto di tutti.|È la stanchezza più bella che abbia mai provato. Grazie per l’affetto di tutti.', 'C’est la meilleure fatigue que j’aie jamais ressentie. Merci pour toute l’affection.|C’est la meilleure fatigue que j’aie jamais ressentie. Merci pour toute l’affection.'),
        X('Corrida, mas boa. A rotina se ajeita.', 'Busy, but good. The routine sorts itself out.', 'Movida, pero buena. La rutina se acomoda.', 'Frenetica, ma bella. La routine si sistema.', 'Mouvementée, mais belle. La routine s’installe.'),
        X('Não vou expor a minha família. Próxima pergunta.', 'I won’t expose my family. Next question.', 'No voy a exponer a mi familia. Siguiente pregunta.', 'Non espongo la mia famiglia. Prossima domanda.', 'Je n’exposerai pas ma famille. Question suivante.'),
        X('O bebê dorme melhor que a defesa adversária. Ainda bem.', 'The baby sleeps better than the opposing defence. Thankfully.', 'El bebé duerme mejor que la defensa rival. Por suerte.', 'Il bambino dorme meglio della difesa avversaria. Per fortuna.', 'Le bébé dort mieux que la défense adverse. Heureusement.')],
      rea: [X('Que a família cresça com saúde.', 'May the family grow healthy.', 'Que la familia crezca con salud.', 'Che la famiglia cresca in salute.', 'Que la famille grandisse en bonne santé.'),
        X('A rotina de pai e mãe de atleta. Boa sorte.', 'The routine of an athlete parent. Good luck.', 'La rutina de padres atletas. Suerte.', 'La routine dei genitori atleti. In bocca al lupo.', 'La routine des parents sportifs. Bonne chance.'),
        X('Respeitado. Ninguém quer invadir.', 'Respected. Nobody wants to intrude.', 'Respetado. Nadie quiere invadir.', 'Rispettato. Nessuno vuole invadere.', 'Respecté. Personne ne veut s’immiscer.'),
        X('A defesa adversária não vai gostar de ler isso.', 'The opposing defence won’t like reading that.', 'A la defensa rival no le va a gustar leer esto.', 'Alla difesa avversaria non piacerà leggerlo.', 'La défense adverse ne va pas aimer lire ça.')] },
    { id: 'fam_bebe2', quando: 'fam_bebe', direto: true, q: X('A torcida já chama o bebê de futuro craque. Vai jogar futebol?', 'The fans already call the baby a future star. Will they play football?', 'La hinchada ya llama al bebé futuro crack. ¿Va a jugar al fútbol?', 'I tifosi chiamano già il bambino futuro campione. Giocherà a calcio?', 'Les supporters appellent déjà le bébé future star. Il jouera au foot ?'),
      r: [X('Vai ser o que quiser ser. Se for jogador, eu vou estar na arquibancada.', 'They’ll be whatever they want to be. If it’s football, I’ll be in the stands.', 'Va a ser lo que quiera. Si es jugador, voy a estar en la tribuna.', 'Sarà quello che vorrà. Se sarà calciatore, io sarò in tribuna.', 'Il sera ce qu’il voudra. S’il joue au foot, je serai dans les tribunes.'),
        X('Ainda é cedo. Por enquanto, a única bola é de pelúcia.', 'It’s too early. For now the only ball is a plush one.', 'Todavía es temprano. Por ahora la única pelota es de peluche.', 'È ancora presto. Per ora l’unico pallone è di peluche.', 'C’est encore tôt. Pour l’instant, le seul ballon est en peluche.'),
        X('Deixa a criança em paz. Ninguém vai carregar pressão por mim.', 'Leave the kid alone. Nobody is going to carry pressure because of me.', 'Dejen al chico en paz. Nadie va a cargar presión por mí.', 'Lasciate in pace il bambino. Nessuno porterà pressione per colpa mia.', 'Laissez l’enfant tranquille. Personne ne portera de pression à cause de moi.'),
        X('Vai ser melhor que eu. E eu já sou muito bom.|Vai ser melhor que eu. E eu já sou muito boa.', 'They’ll be better than me. And I’m already very good.|They’ll be better than me. And I’m already very good.', 'Va a ser mejor que yo. Y yo ya soy muy bueno.|Va a ser mejor que yo. Y yo ya soy muy buena.', 'Sarà più forte di me. E io sono già fortissimo.|Sarà più forte di me. E io sono già fortissima.', 'Il sera meilleur que moi. Et je suis déjà très bon.|Il sera meilleur que moi. Et je suis déjà très bonne.')],
      rea: [X('Resposta de quem já é fã.', 'The answer of someone who’s already a fan.', 'Respuesta de alguien que ya es fan.', 'La risposta di chi è già tifoso.', 'La réponse de quelqu’un qui est déjà fan.'),
        X('Uma bola de pelúcia por enquanto. Justo.', 'A plush ball for now. Fair.', 'Una pelota de peluche por ahora. Justo.', 'Un pallone di peluche per ora. Giusto.', 'Un ballon en peluche pour l’instant. Logique.'),
        X('Entendido. A criança fica fora disso.', 'Understood. The child stays out of it.', 'Entendido. El chico queda fuera de esto.', 'Capito. Il bambino resta fuori da questo.', 'Compris. L’enfant reste en dehors de ça.'),
        X('A modéstia continua em casa, pelo visto.', 'The modesty stays at home, it seems.', 'La modestia sigue en casa, parece.', 'La modestia è rimasta a casa, a quanto pare.', 'La modestie est restée à la maison, apparemment.')] },
  ];

  // ------------------------------------------------------------------ AS POSES (rodam depois da pose normal da cidade, a cada quadro)
  //   braço: rotation.z leva para a frente; rotation.x: no direito, positivo fecha (para dentro), no esquerdo é o contrário
  const braco = (b, z, x, c) => { if (!b) return; b.rotation.set(x || 0, 0, z || 0); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, c == null ? 0.001 : c); };
  const joelhos = (m, e, d) => { if (typeof usarJoelhos === 'function') usarJoelhos(m, e, d); };
  const escA = (A) => (A && A.opt && A.opt.escala) || 1;
  const agora = () => performance.now() / 1000;
  const POSE = {
    // ajoelhado num joelho (o pedido): o quadril desce, a perna esquerda na frente, o joelho direito no chão; a caixinha na mão direita
    ajoelha: (A, m, r) => {
      const es = escA(A); r.position.y = (A.y || 0) - 0.31 * es;
      m.pernaE.rotation.set(0.04, 0, 1.5); m.pernaD.rotation.set(-0.04, 0, -0.06); joelhos(m, -1.5, -1.55);
      braco(m.bracoD, 1.3, -0.05, 0.35); braco(m.bracoE, 0.75, 0.1, 0.95); if (m.corpo) m.corpo.rotation.z = -0.04;
    },
    // as mãos na frente da boca (a surpresa)
    surpresa: (A, m) => { braco(m.bracoE, 0.6, -0.22, 2.1); braco(m.bracoD, 0.6, 0.22, 2.1); },
    // o teste na mão direita, mostrando para a frente
    mostra: (A, m) => { braco(m.bracoD, 1.25, 0.05, 0.55); braco(m.bracoE, 0.15, 0.06, 0.25); },
    // o abraço: os antebraços dobrados para dentro, um balanço leve
    abraco: (A, m) => { const ax = 0.4 + Math.sin(agora() * 1.4 + (A._fs || 0)) * 0.03; m.bracoE.rotation.set(ax, 0, 1.3); m.bracoD.rotation.set(-ax, 0, 1.3); if (typeof usarCotovelo === 'function') { usarCotovelo(m.bracoE, -1.4, 0); usarCotovelo(m.bracoD, 1.4, 0); } },
    // as mãos juntas na frente da barriga (o nervoso do altar, o colo vazio)
    maos: (A, m) => { const k = Math.sin(agora() * 2.2 + (A._fs || 0)) * 0.05; braco(m.bracoE, 0.42 + k, -0.18, 1.35); braco(m.bracoD, 0.42 - k, 0.18, 1.35); },
    // aplaudindo (sentado ou de pé)
    palma: (A, m) => { const k = Math.sin(agora() * 9 + (A._fs || 0)) * 0.13; braco(m.bracoE, 1.1, -0.55 - k, 1.25); braco(m.bracoD, 1.1, 0.55 + k, 1.25); },
    // dançando na pista (os braços para cima, o corpo balançando)
    danca: (A, m) => { const k = agora() * 4 + (A._fs || 0); braco(m.bracoE, 2.1 + Math.sin(k) * 0.6, 0.25, 0.6); braco(m.bracoD, 2.1 + Math.sin(k + Math.PI) * 0.6, -0.25, 0.6); if (m.corpo) m.corpo.rotation.z = Math.sin(k * 0.5) * 0.06; },
    // o bebê no colo: os dois antebraços na frente do peito, embalando devagar
    colo: (A, m) => { const k = Math.sin(agora() * 1.8) * 0.06; braco(m.bracoE, 0.95 + k, -0.42, 1.55); braco(m.bracoD, 0.95 - k, 0.42, 1.55); },
    // a mão na beira do berço, balançando
    balanca: (A, m) => { const k = Math.sin(agora() * 2.4) * 0.18; braco(m.bracoD, 0.95 + k, 0.04, 0.45); braco(m.bracoE, 0.12, 0.06, 0.2); },
    // o colo das mãos (sentado, parado)
    nada: (A, m) => { braco(m.bracoE, 0.32, -0.06, 1.15); braco(m.bracoD, 0.32, 0.06, 1.15); },
    // o celebrante: o livro aberto nas duas mãos
    livro: (A, m) => { braco(m.bracoE, 1.05, -0.3, 1.25); braco(m.bracoD, 1.05, 0.3, 1.25); },
    // segurando a mão de quem está deitado (o lado: 1 = a pessoa está à direita)
    segura: (A, m) => { braco(m.bracoD, 0.55, -0.2, 0.25); braco(m.bracoE, 0.12, 0.06, 0.2); },
  };

  function criar(C) {
    const api = C.api, M = C.M, T = C.T, dd = C.dd, mt = C.mt, S = api.S;
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const fmt = (s, ...a) => { let o = String(s); if (o.indexOf('|') >= 0) { const q = o.split('|'); o = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { o = o.split('{' + i + '}').join(String(v)); }); return o; };
    const t = (k, ...a) => fmt(T(k), ...a);
    const hoje = () => dd().dia | 0;
    const F = () => { const m = mt(); return m.familia || (m.familia = {}); };
    const gravar = () => { try { C.gravar(); } catch (e) { /* nada */ } };
    const par = () => { try { return C.parCasa(); } catch (e) { return null; } };
    const amz = (id) => { try { return api.Amizade.valor(id); } catch (e) { return 0; } };
    const somar = (id, n) => { try { api.Amizade.somar(id, n); } catch (e) { /* nada */ } };
    const esp = (k, n, motivo) => { try { Espectros.mover(k, n, motivo); } catch (e) { /* nada */ } };
    const mari = (k, id) => { try { api.mariposa(k, id); } catch (e) { /* sem o aviso */ } };   // (8.16.0) a mariposa: o noivado, a adoção e a briga mudam os próximos dias
    const nomeJog = () => { let n = ''; try { n = api.nomeJog ? api.nomeJog() : ''; } catch (e) { n = ''; } return n || (typeof PERSONAGEM !== 'undefined' && (PERSONAGEM.apelido || PERSONAGEM.nome)) || ''; };
    const data = (dia) => (typeof Calendario !== 'undefined' ? Calendario.longo(dd(), dia) : String(dia));
    const mesDe = (dia) => (typeof Calendario !== 'undefined' ? Calendario.data(dd(), dia).mes : 0);
    const mil = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
    const SB = () => { try { return C.SB(); } catch (e) { return null; } };
    const calar = () => { try { Dialogo.esconder(); } catch (e) { /* nada */ } };
    const leg = (s) => { try { C.legenda(s || ''); } catch (e) { /* nada */ } };
    const esperar = (ms) => api.esperar(ms);
    const falar = async (quem, txt) => { if (!txt) return; try { await api.fala(quem, txt); } catch (e) { /* sem fala */ } };
    const K = () => (M.casaV && M.casaV._k) || null;                    // o kit das cenas em casa (casaVida.js: a cena, a câmera, quem mora junto)
    const casa = () => M.lugar === 'mtCasa';
    const rnd = (a, b) => a + Math.random() * (b - a);

    // ---------------------------------------------------------------- O ESTADO
    //   mt().familia = { anel: { i, dia }, noivo: { dia, par }, casamento: { dia, pac, conv: [...], par, feito }, casado: { dia, par },
    //     gravidez: { quem: 'par'|'eu', par, conc, anuncio, conhecida, sexo, contou, parto }, adocao: { pedir, chega, sexo, par, msg },
    //     bebe: { nome, sexo, nasc, adotado, pele }, desejo: { i, dia, ate, comprado, msg }, desejoProx, imp: { k, dia }, rolou, dicaAnel }
    const gravidaPar = () => { const g = F().gravidez; return g && g.quem === 'par' && g.conhecida != null ? g : null; };   // quem mora junto está grávida (e já contou)
    const gravidaEu = () => { const g = F().gravidez; return g && g.quem === 'eu' ? g : null; };
    const temBebe = () => !!F().bebe;
    // (8.1.8) a GUARDA depois do término: uma semana com cada um (a primeira, com quem foi embora). Em casa só quando é a semana dele
    const bebeAqui = () => { const b = F().bebe; if (!b) return null; if (b.guarda == null || mt().parceiro === b.par) return b; return Math.floor((hoje() - (b.guarda | 0)) / 7) % 2 === 1 ? b : null; };
    const comQuem = (b) => { const n = { lucia: 'Lúcia', julia: 'Júlia', carla: 'Carla', rosa: 'Rosa', joao: 'João', cadu: 'Cadu' , violeta: 'Violeta', indigo: 'Índigo', breno: 'Breno' }[b.par] || ''; return n ? T(n) : ''; };
    const diasDe = (g) => hoje() - (g.conc | 0);
    const mesGest = (g) => clamp(Math.floor(diasDe(g) / 30) + 1, 1, 9);
    const L0 = () => mt().licenca || null;
    const licAtiva = () => { const L = L0(); return !!(L && hoje() < (L.fim | 0)); };
    const parOk = (p) => !!(p && mt().parceiro === p.id);
    const parDe = (id) => ({ id, nome: (NOMES_AMIGOS[id] || id) });
    const femPar = (id) => FEM_PAR(id);
    const mesmoGenero = (id) => fem() === femPar(id);
    // quem mora junto não trabalha: grávida (depois de contar) e nos 4 meses depois do parto
    function semTrab(id) {
      const f = F(), g = f.gravidez; if (g && g.quem === 'par' && g.par === id && g.conhecida != null) return true;
      const b = f.bebe; return !!(b && !b.adotado && b.mae === 'par' && b.par === id && hoje() < (b.nasc | 0) + 120);
    }
    // aonde quem mora junto grávida não vai (atividade física)
    const naoVai = (k) => !!(FISICO[k] && gravidaPar());
    const naoVaiTxt = () => { const g = gravidaPar(); return g ? t(TX.naoVai, parDe(g.par).nome) : ''; };

    // ---------------------------------------------------------------- A BARRIGA (uma caixa presa no tronco, na cor da camisa; cresce com os meses)
    function corCamisa(A) {
      try {
        let cor = null; const v = new THREE.Vector3();
        A.m.corpo.traverse((o) => { if (cor || !o.isMesh || !o.geometry || !o.geometry.attributes.color) return; const P = o.geometry.attributes.position, Cc = o.geometry.attributes.color;
          for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (Math.abs(Math.abs(v.z) - 0.29) < 0.004 && v.y > 0.9 && v.y < 1.25) { cor = '#' + new THREE.Color(Cc.getX(i), Cc.getY(i), Cc.getZ(i)).getHexString(); return; } } });
        return cor || '#e86a9a';
      } catch (e) { return '#e86a9a'; }
    }
    function tamanhoBarriga(quem, id) {
      const g = F().gravidez; if (!g) return 0;
      if (quem === 'par' && !(g.quem === 'par' && g.par === id)) return 0;
      if (quem === 'eu' && g.quem !== 'eu') return 0;
      return clamp((diasDe(g) - 70) / 190, 0, 1);
    }
    function barriga(A, id) {
      if (!A || !A.m || !A.m.corpo) return;
      const quem = id ? 'par' : 'eu', k = tamanhoBarriga(quem, id), chave = k > 0 ? Math.round(k * 8) : 0;
      if ((A.m.corpo._barK | 0) === chave && (chave === 0 || A.m.corpo._barM)) return;
      if (A.m.corpo._barM) { A.m.corpo.remove(A.m.corpo._barM); try { A.m.corpo._barM.geometry.dispose(); } catch (e) { /* nada */ } A.m.corpo._barM = null; }
      A.m.corpo._barK = chave; if (!chave) return;
      const q = chave / 8, cor = corCamisa(A), d = 0.05 + q * 0.15, h = 0.24 + q * 0.12, w = 0.4 + q * 0.06, g = new api.Geo();
      g.box(d, h, w, cor, 0.16 + d / 2 - 0.01, 0.8 + (0.3 - h) / 2, 0); g.box(d * 0.6, h * 0.7, w * 0.8, cor, 0.16 + d + d * 0.3 - 0.02, 0.8 + (0.3 - h * 0.7) / 2 + 0.01, 0);   // (8.0.58) a barriga: duas caixas (a de fora menor arredonda a frente)
      const mm = g.malha(api.MAT); A.m.corpo.add(mm); A.m.corpo._barM = mm;
    }

    // ---------------------------------------------------------------- O BEBÊ DE BLOCOS (o embrulho: a manta, a cabeça e a touca)
    const COR_MANTA = { F: '#f4a6c8', M: '#8ec8f0' };
    function peleBebe() {
      const f = F(); if (f.bebe && f.bebe.pele) return f.bebe.pele;
      let a = '#c68a5e', b = '#c68a5e'; try { a = (api.aparenciaNaPartida() || {}).pele || a; } catch (e) { /* nada */ } try { const p = par(); if (p && C.apPar) b = C.apPar(p.id).pele || b; } catch (e) { /* nada */ }
      const ca = new THREE.Color(a), cb = new THREE.Color(b); return '#' + ca.lerp(cb, 0.5).getHexString();
    }
    function geoBebe(g, x, y, z, sexo, pele, yaw) {   // deitado ao longo do eixo x local (a cabeça em +x); yaw gira (0 = cabeça para +x)
      const c = Math.cos(yaw || 0), s = Math.sin(yaw || 0), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
      const cx = (w, h, d, cor, lx, ly, lz) => { const [px, pz] = P(lx, lz); if (Math.abs(s) > 0.7) g.box(d, h, w, cor, px, y + ly, pz); else g.box(w, h, d, cor, px, y + ly, pz); };
      const manta = COR_MANTA[sexo] || '#f2e6a0';
      cx(0.36, 0.14, 0.2, manta, -0.04, 0, 0); cx(0.1, 0.12, 0.16, '#f6f4ee', -0.2, 0.01, 0);   // a manta e a dobra dos pés
      cx(0.15, 0.13, 0.15, pele, 0.2, 0.02, 0); cx(0.09, 0.07, 0.16, manta, 0.25, 0.1, 0);       // a cabeça e a touca
      cx(0.02, 0.02, 0.02, '#2a1a12', 0.25, 0.1, -0.04); cx(0.02, 0.02, 0.02, '#2a1a12', 0.25, 0.1, 0.04);   // (os olhinhos fechados)
      return g;
    }
    function meshBebe(sexo, pele) { const g = new api.Geo(); geoBebe(g, 0, 0, 0, sexo, pele, 0); return g.malha(api.MAT); }
    // o bebê no colo: preso no tronco, na frente do peito, atravessado (a cabeça para o lado do braço esquerdo)
    function noColo(A, sexo, pele) {
      if (!A || !A.m || !A.m.corpo) return null; tirarColo(A);
      const mm = meshBebe(sexo, pele); mm.rotation.y = Math.PI / 2; mm.position.set(0.3, 0.98, 0.02); A.m.corpo.add(mm); A.m.corpo._colo = mm; return mm;
    }
    function tirarColo(A) { const c = A && A.m && A.m.corpo; if (c && c._colo) { c.remove(c._colo); try { c._colo.geometry.dispose(); } catch (e) { /* nada */ } c._colo = null; } }

    // ---------------------------------------------------------------- OS DESENHOS DOS CARTÕES (48 x 32, pixel art)
    function tela(fn) { const cv = document.createElement('canvas'); cv.width = 48; cv.height = 32; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const px = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); }; try { fn(px, g); } catch (e) { /* nada */ } return cv; }
    const DES = {
      anel: (i) => tela((px) => { px('#2a1e1a', 0, 0, 48, 32); px('#5a1a2a', 14, 14, 20, 12); px('#7a2a3a', 14, 10, 20, 5); px('#c9a043', 14, 14, 20, 1); const a = ANEIS[i] || ANEIS[0]; px(a.cor, 20, 13, 8, 2); px(a.cor, 19, 15, 2, 4); px(a.cor, 27, 15, 2, 4); px(a.cor, 20, 19, 8, 1); px(a.pedra, 22, 9, 4, 4); px('#ffffff', 23, 9, 1, 1); for (const [x, y] of [[10, 6], [38, 8], [34, 3], [8, 24]]) px('#fff2b0', x, y, 1, 1); }),
      teste: () => tela((px) => { px('#f4ede2', 0, 0, 48, 32); px('#e8e2d6', 0, 24, 48, 8); px('#ffffff', 10, 13, 28, 6); px('#9aa4b0', 10, 13, 28, 1); px('#5a9ad8', 10, 13, 6, 6); px('#d8e8f0', 22, 14, 8, 4); px('#e04a6a', 24, 14, 1, 4); px('#e04a6a', 27, 14, 1, 4); }),
      ultra: () => tela((px) => { px('#0c1016', 0, 0, 48, 32); for (let r = 0; r < 14; r++) { const w = 6 + r * 2; px(r % 3 ? '#2a3440' : '#3a4654', 24 - w / 2, 4 + r, w, 1); } px('#5a6a7a', 20, 10, 9, 6); px('#7a8a9a', 21, 11, 6, 4); px('#e04a6a', 23, 12, 2, 2); px('#9dffb0', 34, 27, 10, 1); }),
      mes: (n, sexo) => tela((px) => { px('#1c2a3a', 0, 0, 48, 32); px('#f4f4ec', 3, 3, 14, 12); px('#c8352b', 3, 3, 14, 3); for (let i = 0; i < n && i < 9; i++) px('#2a3448', 5 + (i % 3) * 4, 8 + Math.floor(i / 3) * 2, 2, 1);
        const k = n / 9, cx = 32; px('#7a4a2a', cx - 3, 5, 7, 7); px('#3a2416', cx - 4, 4, 9, 3); px('#e86a9a', cx - 4, 12, 9, 10); px('#e86a9a', cx + 5, 14, Math.round(1 + k * 6), Math.round(3 + k * 5)); px('#2a3448', cx - 4, 22, 3, 8); px('#2a3448', cx + 2, 22, 3, 8);
        if (n >= 5 && sexo) px(COR_MANTA[sexo], 4, 20, 10, 8); if (n >= 6) { px('#c8a070', 2, 18, 14, 1); px('#c8a070', 2, 28, 14, 1); } }),
      bebe: (sexo) => tela((px) => { px('#1c2a3a', 0, 0, 48, 32); px('#c8a070', 8, 18, 32, 3); px('#c8a070', 10, 26, 28, 2); for (let i = 0; i < 8; i++) px('#d8b888', 11 + i * 4, 10, 1, 9); px('#c8a070', 8, 9, 32, 2); px(COR_MANTA[sexo] || '#f2e6a0', 14, 13, 14, 5); px('#f1c9a5', 28, 12, 5, 5); px(COR_MANTA[sexo] || '#f2e6a0', 29, 11, 4, 2); for (const [x, y] of [[6, 4], [40, 6], [22, 3]]) px('#ff6fa8', x, y, 2, 2); }),
      casamento: () => tela((px) => { px('#8fd0f4', 0, 0, 48, 32); px('#5fa64a', 0, 22, 48, 10); px('#f6f4ee', 16, 6, 2, 18); px('#f6f4ee', 30, 6, 2, 18); px('#f6f4ee', 16, 5, 16, 2); for (const [x, y, c] of [[15, 7, '#f4a6c8'], [32, 9, '#ffffff'], [17, 4, '#e86a9a'], [29, 4, '#f4a6c8'], [23, 3, '#ffffff'], [15, 14, '#e86a9a']]) px(c, x, y, 3, 2); px('#1c1c24', 20, 13, 3, 9); px('#f1c9a5', 20, 10, 3, 3); px('#f6f4ee', 25, 13, 4, 9); px('#c68a5e', 25, 10, 3, 3); px('#f6f4ee', 4, 24, 40, 2); }),
    };

    // ================================================================= O ANEL (a joalheria Brilho Raro)
    //   Com quem mora junto, sem noivado: a vitrine dos anéis antes dos acessórios. Devolve true se cuidou do atendimento.
    async function joalheria() {
      const p = par(), f = F(); if (!p || !parOk(p) || f.noivo || f.casado || f.anel) return false;
      const ops = ANEIS.map((a, i) => ({ t: T([TX.anel0, TX.anel1, TX.anel2][i]), sub: t(TX.preco, mil(a.preco)), pri: i === 1 })).concat([{ t: T(TX.anelVer) }]);
      const r = await C.card({ tit: T(TX.anelTit), txt: t(TX.anelTxt, p.nome), ops });   // (sem o desenho: as 4 opções cabem na tela deitada sem rolar)
      if (!(r >= 0 && r < ANEIS.length)) return false;                 // ver os acessórios: o atendimento de sempre (estiloMetro.js)
      if (!C.pagar(ANEIS[r].preco)) { await C.avisoCard(T(TX.semDin), T(TX.anelTit)); return true; }
      f.anel = { i: r, dia: hoje() }; gravar();
      await C.card({ tit: T([TX.anel0, TX.anel1, TX.anel2][r]), tela: DES.anel(r), txt: T(TX.anelOk) });
      return true;
    }

    // ================================================================= O PEDIDO (em casa, pelo "Falar" com quem mora junto)
    //   aoConversar(p): devolve true quando a conversa virou o pedido ou o planejamento do casamento
    async function aoConversar(p) {
      const f = F(); if (!p || !parOk(p)) return false;
      if (!f.noivo && !f.casado && amz(p.id) >= TETO) {
        if (f.anel) { const r = await C.card({ tit: T(TX.pedTit), tela: DES.anel(f.anel.i | 0), txt: t(TX.pedQ, p.nome), ops: [{ t: T(TX.pedSim), pri: true }, { t: T(TX.pedNao) }] }); if (r === 0) { await cenaPedido(p); return true; } return false; }
        if (f.dicaAnel !== hoje()) { f.dicaAnel = hoje(); gravar(); await C.avisoCard(T(TX.pedFalta), T(TX.pedTit)); }
        return false;
      }
      if (f.noivo && !f.casado && !f.casamento) { const r = await C.card({ tit: T(TX.cTit), tela: DES.casamento(), txt: t(TX.cQuando, nomeMes(proximasFerias()), data(proximasFerias())), ops: [{ t: T(TX.cPlanejar), pri: true }, { t: T(TX.pedNao) }] }); if (r === 0) { await planejar(p); return true; } }
      return false;
    }
    // a câmera de lado para duas pessoas frente a frente: procura em volta (de 3 m para menos) o ponto livre da casa com a linha de visão
    //   livre (sem parede nem móvel no meio), de preferência de lado para os dois (os rostos aparecem, ninguém tapa ninguém)
    function achaCam(k, a, b) {
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ax = b.x - a.x, az = b.z - a.z, n = Math.hypot(ax, az) || 1, nv = k.nav(), L = k.lim();
      const livre = (x, z) => x > L.x0 + 0.25 && x < L.x1 - 0.25 && z > L.z0 + 0.25 && z < L.z1 - 0.25 && (!nv || !nv.livre || nv.livre(x, z));
      let best = null;
      for (const d of [3.2, 2.8, 2.4, 2.1, 1.8]) for (let i = 0; i < 24; i++) {
        const an = i / 24 * Math.PI * 2, dx = Math.cos(an), dz = Math.sin(an), x = mx + dx * d, z = mz + dz * d; if (!livre(x, z)) continue;
        let vis = true; for (let q = 0.45; q < d - 0.5; q += 0.3) if (!livre(mx + dx * q, mz + dz * q) && Math.hypot(dx * q, dz * q) > 0.7) { vis = false; break; }
        if (!vis) continue;
        const lado = Math.abs((dx * ax + dz * az) / n), sc = d * 1.6 - lado * 2.2; if (!best || sc > best.sc) best = { x, z, d, sc };
      }
      return best;
    }
    function camDupla(k, a, b, alt, ty) {
      const c = achaCam(k, a, b), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      if (c) { k.cam(c.x, (alt || 1.3) + c.d * 0.14, c.z, mx, ty || 1.0, mz); return; }
      k.camVer(mx, mz, ty || 1.0, 2.2, alt || 1.7, 0);
    }
    // dois pontos livres frente a frente (o lugar da casa que deixa a câmera mais longe e de lado)
    function doisPontos(k, dist) {
      const Rr = k.R(), cv = (Rr && Rr.mtCasaV) || {}, L = k.lim(), sc = cv.sala || { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2 };
      const centros = [sc, { x: (L.x0 + L.x1) / 2, z: (L.z0 + L.z1) / 2 }, { x: sc.x - 1.2, z: sc.z }, { x: sc.x + 1.2, z: sc.z }, { x: sc.x, z: sc.z - 1.2 }, { x: sc.x, z: sc.z + 1.2 }];
      let best = null;
      for (const c0 of centros) {
        const p0 = k.livre(c0.x, c0.z);
        for (const a of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
          const q = k.livre(p0.x + Math.cos(a) * dist, p0.z + Math.sin(a) * dist), d2 = Math.hypot(q.x - p0.x, q.z - p0.z); if (d2 < dist * 0.8 || d2 > dist * 1.3) continue;
          const nv = k.nav(); if (nv && nv.livre) { let ok = true; for (let u = 1; u < 6; u++) if (!nv.livre(p0.x + (q.x - p0.x) * u / 6, p0.z + (q.z - p0.z) * u / 6)) ok = false; if (!ok) continue; }   // (8.4.22) sem parede nem móvel entre os dois (o par caía do outro lado da parede)
          const c = achaCam(k, p0, q), sc2 = c ? c.sc : -9; if (!best || sc2 > best.sc) best = { p: [p0, q], sc: sc2 };
        }
      }
      return best ? best.p : [k.livre(sc.x, sc.z), k.livre(sc.x + dist, sc.z)];
    }
    const yawDe = (a, b) => yawPara(b.x - a.x, b.z - a.z);
    // as peças de cena presas no boneco (a caixinha do anel, o teste, o envelope): saem no fim
    const PRESOS = [];
    function prender(A, onde, fn, pos, rot) {
      const g = new api.Geo(); fn(g); const mm = g.malha(api.MAT), m = A.m;
      const pai = onde === 'maoD' ? m.bracoD.cotovelo : onde === 'maoE' ? m.bracoE.cotovelo : onde === 'cabeca' ? m.cabeca || m.corpo : m.corpo;
      if (pos) mm.position.set(pos[0], pos[1], pos[2]); if (rot) mm.rotation.set(rot[0], rot[1], rot[2]); pai.add(mm); PRESOS.push(mm); return mm;
    }
    function soltarPresos() { for (const mm of PRESOS) { if (mm.parent) mm.parent.remove(mm); try { mm.geometry.dispose(); } catch (e) { /* nada */ } } PRESOS.length = 0; }
    const caixinha = (g) => { g.box(0.1, 0.06, 0.1, '#5a1a2a', -0.05, 0, -0.05); g.box(0.012, 0.08, 0.1, '#7a2a3a', -0.06, 0.06, -0.05); const a = ANEIS[(F().anel && F().anel.i) | 0] || ANEIS[0]; g.box(0.05, 0.03, 0.012, a.cor, -0.025, 0.06, -0.006); g.box(0.025, 0.025, 0.025, a.pedra, -0.0125, 0.09, -0.0125); };
    const testeG = (g) => { g.box(0.03, 0.15, 0.012, '#f6f6f2', -0.015, -0.075, -0.006); g.box(0.032, 0.04, 0.014, '#5a9ad8', -0.016, -0.08, -0.007); g.box(0.034, 0.008, 0.016, '#e04a6a', -0.017, 0.0, -0.008); g.box(0.034, 0.008, 0.016, '#e04a6a', -0.017, 0.025, -0.008); };
    const envelopeG = (g) => { g.box(0.03, 0.18, 0.13, '#f4f0e6', -0.015, -0.09, -0.065); g.box(0.032, 0.05, 0.1, '#5a9ad8', -0.016, 0.0, -0.05); };

    async function cenaPedido(p) {
      const k = K(); if (!k) return false;
      const A = k.parAqui && k.parAqui() ? k.PA() : null, j = k.J(), f = F(); if (!A || !j) return false;   // (quem mora junto em casa: nem no trabalho, nem saindo)
      const antes = { x: j.x, z: j.z, yaw: j.yaw }; let ok = false;
      await k.cena(async () => {
        await api.preto(true, 300);
        const cp = k.CP(); if (cp && cp.prender) cp.prender(true);
        const [p0, p1] = doisPontos(k, 1.1);
        k.dePe(j, p0.x, p0.z, yawDe(p0, p1)); k.dePe(A, p1.x, p1.z, yawDe(p1, p0), POSE.nada);
        camDupla(k, p0, p1, 1.4, 0.85); await esperar(120); await api.preto(false, 400);
        leg(t(TX.lp1, nomeJog())); await esperar(2200);
        // o joelho no chão e a caixinha aberta
        j.poseFn = POSE.ajoelha; prender(j, 'maoD', caixinha, [0.07, -0.33, 0.05]);
        leg(T(TX.lp2)); await esperar(1600);
        A.poseFn = POSE.surpresa; await esperar(900); leg('');
        await falar('jog', t(TX.eu1, p.nome)); calar();
        const P = pesDe(p.id); await falar('mtPar', t(P.sim[0])); calar();
        soltarPresos(); k.dePe(j, p0.x, p0.z, yawDe(p0, p1));
        // o abraço (os dois mais perto) e os corações
        const mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, dx = (p1.x - p0.x) / 2.6, dz = (p1.z - p0.z) / 2.6;
        k.dePe(j, mx - dx, mz - dz, yawDe(p0, p1), POSE.abraco); k.dePe(A, mx + dx, mz + dz, yawDe(p1, p0), POSE.abraco);
        leg(T(TX.lp3)); for (let i = 0; i < 10; i++) k.emitir('coracao', mx + rnd(-0.4, 0.4), 1.6 + rnd(0, 0.4), mz + rnd(-0.4, 0.4), { s: rnd(0.12, 0.2), vy: rnd(0.3, 0.5), v: 2.2 });
        await esperar(2400); leg('');
        await falar('mtPar', t(P.sim[1])); calar();
        ok = true;
      });
      soltarPresos();
      try { await api.preto(true, 260); const cp = k.CP(); if (cp && cp.prender) cp.prender(false); k.dePe(j, antes.x, antes.z, antes.yaw); await api.preto(false, 260); } catch (e) { /* nada */ }
      if (!ok) return false;
      f.noivo = { dia: hoje(), par: p.id }; esp('confiante', 2, 'pediu em casamento'); esp('tranquilo', 2, 'noivado'); mari('historia'); gravar();
      await zapAmigos('noivo', p.id, 3);
      await planejar(p);
      return true;
    }
    // os amigos comentam pelo celular (até n, os que têm coração com ele)
    async function zapAmigos(k, semId, n) {
      const L = Object.keys(ZAP[k]).filter((id) => id !== semId && amz(id) >= 20).sort(() => Math.random() - 0.5).slice(0, n || 3);
      for (const id of L) { try { await api.mensagemCelular(NOMES_AMIGOS[id], T(ZAP[k][id])); } catch (e) { /* sem celular */ } await esperar(500); }
    }

    // ================================================================= O CASAMENTO: a data, a festa e os convidados
    function proximasFerias() {   // o primeiro dia do próximo junho ou dezembro, com pelo menos 10 dias para preparar
      for (let d = hoje() + 10; d < hoje() + 400; d++) { const m = mesDe(d); if ((m === 6 || m === 12) && mesDe(d - 1) !== m) return d; }
      return hoje() + 30;
    }
    const nomeMes = (dia) => T(mesDe(dia) === 6 ? TX.junho : TX.dezembro);
    async function planejar(p) {
      const f = F(); if (!p || f.casamento) return;
      const dia = proximasFerias(), ops = PACOTES.map((q, i) => ({ t: T(i ? TX.pac1 : TX.pac0), sub: t(TX.preco, mil(q.preco)), pri: i === 0 })).concat([{ t: T(TX.depois) }]);
      const r = await C.card({ tit: T(TX.cTit), txt: t(TX.cQuando, nomeMes(dia), data(dia)) + '\n' + T(TX.pacDif), ops });   // (sem desenho: cabe sem rolar)
      if (!(r >= 0 && r < PACOTES.length)) return;
      if (!C.pagar(PACOTES[r].preco)) { await C.avisoCard(T(TX.cSemDin), T(TX.cTit)); return; }
      let esc = null; const lz = M.lazer && M.lazer._fns;
      if (lz && lz.selecionar) {
        try { if (M.lazer.TX) M.lazer.TX.casamento = TX.convNome; } catch (e) { /* nada */ }
        try { esc = await lz.selecionar('casamento', 17, { max: 20, tit: T(TX.convTit), sem: [p.id], resto: T(TX.convResto) }); } catch (e) { esc = null; }
        if (esc && esc.length && lz.zapConvite) { try { await lz.zapConvite('casamento', 17, esc, { minha: t(TX.convMinha, nomeMes(dia)), fala: () => T(pk(TX.convR)) }); } catch (e) { console.warn('[Família] convite:', e); } }
      }
      f.casamento = { dia, pac: r, par: p.id, feito: false, conv: (esc || []).map((c) => ({ tipo: c.tipo, id: c.id, nome: c.nome, sem: c.c && c.c.sem != null ? c.c.sem : null, f: c.c ? !!c.c.f : null })) };
      for (const c of f.casamento.conv) if (c.tipo === 'amigo') somar(c.id, 2);
      gravar(); await C.avisoCard(t(TX.cMarcado, nomeMes(dia), f.casamento.conv.length), T(TX.cTit));
    }
    // é hoje: as férias começaram e o dia chegou (sem jogo marcado para hoje)
    function casamentoAgora() {
      const f = F(), c = f.casamento; if (!c || c.feito) return false;
      if (mt().parceiro !== c.par) return false;
      if (hoje() < (c.dia | 0)) return false;
      let P = null; try { const b = SB(); P = b && b.feriasApi ? b.feriasApi.periodo() : null; } catch (e) { P = null; }
      return !!P;
    }

    // ================================================================= A CERIMÔNIA (o motor das cenas das férias: feriasMetro.rodarCena com um cenário pronto)
    //   O JARDIM DAS HORTÊNSIAS: o corredor de pétalas vai do oeste (x = -3) ao arco de flores (x = 7); as 20 cadeiras em 5 fileiras de
    //   4 (2 de cada lado do corredor), viradas para o arco. A festa fica ao norte (z = -6 a -14): a pista, as mesas, o bolo e (na festa
    //   completa) o palco da banda e o varal de luzes.
    const RP = () => { try { const f2 = S().f2; return f2 && f2._roupas ? f2._roupas.ROUPAS : null; } catch (e) { return null; } };
    const idxRoupa = (sx, nome) => { const L = RP(); if (!L || !L[sx]) return -1; return L[sx].findIndex((r) => r && r.n === nome); };
    const listaRoupa = (sx, fn) => { const L = RP(); if (!L || !L[sx]) return []; const out = []; L[sx].forEach((r, i) => { if (r && !r.time && fn(r)) out.push(i); }); return out; };
    const BRANCO = ['#f6f4ee', '#f6f4ee', '#f6f4ee', '#f6f4ee'], MARFIM = ['#f2ead8', '#f2ead8', '#f2ead8', '#f2ead8'];
    // a roupa do casamento de cada um: o noivo de terno, a noiva de vestido branco (as duas noivas: branco e marfim; os dois noivos: preto e azul)
    const PRETO = ['#1c1c1f', '#1c1c1f', '#7a4fb0', '#1c1c1f'];   // (8.4.22) a Violeta avisou que ia casar de preto: o vestido, o véu e as flores roxas
    function roupaNoivo(fe, segundo, id) {
      if (id === 'violeta') { const i = idxRoupa('F', 'Vestido de manga longa'); if (i >= 0) return { roupaId: i, coresId: PRETO }; }
      if (fe) { const i = idxRoupa('F', segundo ? 'Vestido longo listrado' : 'Vestido de manga longa'); return i >= 0 ? { roupaId: i, coresId: segundo ? MARFIM : BRANCO } : null; }
      const i = idxRoupa('M', segundo ? 'Terno azul-marinho' : 'Terno preto clássico'); return i >= 0 ? { roupaId: i } : null;
    }
    function vestirNoivo(A, fe, id) {
      const saia = id === 'violeta' ? '#1c1c1f' : '#f6f4ee', veu = id === 'violeta' ? '#4a2f6a' : '#fbfaf6';   // o véu e o buquê (a noiva) ou a flor na lapela (o noivo)
      if (fe) {
        prender(A, 'corpo', (g) => { const fe2 = (x, y, z, r0, r1, h, c) => { for (let i = 0; i < 8; i++) { const a0 = i / 8 * Math.PI * 2, a1 = (i + 1) / 8 * Math.PI * 2, P = (r, a, yy) => [x + Math.cos(a) * r, yy, z + Math.sin(a) * r], am = (a0 + a1) / 2; g.quad(P(r0, a0, y), P(r0, a1, y), P(r1, a1, y + h), P(r1, a0, y + h), c, [Math.cos(am), 0.3, Math.sin(am)]); } }; fe2(0, 0.08, 0, 0.44, 0.25, 0.78, saia); });   // a saia longa do vestido de noiva
        prender(A, 'corpo', (g) => { g.box(0.04, 0.72, 0.5, veu, -0.3, 1.05, 0); g.box(0.16, 0.05, 0.52, veu, -0.22, 1.86, 0); });   // o véu (atrás da cabeça, até a cintura)
      } else prender(A, 'corpo', (g) => { g.box(0.03, 0.06, 0.06, '#f6f4ee', 0.165, 1.16, -0.16); g.box(0.035, 0.04, 0.04, '#e86a9a', 0.17, 1.17, -0.16); });   // a flor na lapela
    }
    const buque = (g) => { g.box(0.05, 0.12, 0.05, '#4f9a3f', -0.025, -0.2, -0.025); for (const [x, y, z, c] of [[0, 0, 0, '#ffffff'], [0.04, -0.02, 0.03, '#f4a6c8'], [-0.04, -0.01, 0.03, '#e86a9a'], [0.02, 0.02, -0.04, '#ffffff'], [-0.03, 0.01, -0.03, '#f4a6c8']]) g.box(0.07, 0.07, 0.07, c, x - 0.035, y - 0.08, z - 0.035); };
    const CADEIRAS = [];   // [x, z] de cada lugar (0 a 19: da frente para trás, os amigos primeiro)
    for (let r = 0; r < 5; r++) for (const z of [-1.0, 1.0, -1.82, 1.82]) CADEIRAS.push([4.6 - r * 1.05, z]);
    const MESAS = [[-2.8, -8.2], [-2.8, -11.6], [4.8, -11.6]];
    function defCasamento(o) {
      const p = o.par, pac = o.pac, fe = fem(), feP = femPar(p.id), entraPar = !(fe && !feP);   // quem entra pelo corredor: a noiva (com gêneros diferentes); com o mesmo gênero, quem mora junto
      const nomeEntra = entraPar ? p.nome : nomeJog(), nomeEspera = entraPar ? nomeJog() : p.nome;
      const mano = { violeta: 'indigo', indigo: 'violeta' }[p.id];   // (8.4.22) o irmão (a irmã) senta na primeira fila, convidado ou não
      const convidados = (mano ? [{ tipo: 'amigo', id: mano, nome: T(NOMES_AMIGOS[mano]) }] : []).concat(o.conv.filter((c) => c.id !== p.id && c.id !== mano)).slice(0, 20);
      const DIA = { ceu: '#f2f6fc', chao: '#7a9a5a', hi: 0.72, sol: '#fff4e0', si: 0.78, sp: [-10, 20, 8] }, TARDE = { ceu: '#ffd8b8', chao: '#5a6a4a', hi: 0.6, sol: '#ffb070', si: 0.62, sp: [-24, 7, 6] };
      const G = { gente: [], eu: null, par: null, cel: null, luzes: null };
      const ALT = { eu: [6.3, -0.55], par: [6.3, 0.55] };   // no altar: quem espera em z < 0, quem entra em z > 0
      return {
        nome: 'casamento', fundo: '#a8d8f4', luz: DIA, nevoa: { cor: '#d4ecf8', near: 60, far: 220 }, roupa: null,
        montar(E) {
          const g = E.G();
          // o chão, o jardim e o horizonte
          E.horizonte(g, { chao: '#6aa44a', r: 160, cores: ['#5a8a4a', '#6a9a5a', '#4a7a3a'], h: 16 });
          g.box(40, 0.04, 30, '#74b050', 2, 0, -4);
          for (let i = 0; i < 70; i++) { const x = -16 + ((i * 37) % 36), z = -18 + ((i * 53) % 30); if (x > -4 && x < 9 && z > -15 && z < 3.5) continue; E.arvore(g, x, z, 0.8 + (i % 3) * 0.25, i % 4 ? 'redonda' : 'cipreste'); }
          for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, x = 2 + Math.cos(a) * 11, z = -4 + Math.sin(a) * 9; if (z > 2.5 && x < 9) continue; g.box(0.9, 0.5, 0.9, i % 2 ? '#4f8a3a' : '#5a9a44', x, 0, z); for (let j = 0; j < 3; j++) g.box(0.24, 0.24, 0.24, ['#7a9ae8', '#e8a0d8', '#a8c0f8'][(i + j) % 3], x - 0.3 + j * 0.3, 0.42, z + ((j % 2) - 0.5) * 0.3); }   // as hortênsias em volta
          // o corredor de pétalas e o arco de flores
          g.box(9.4, 0.02, 0.9, '#fbfaf6', 1.6, 0.02, 0); for (let i = 0; i < 46; i++) g.box(0.07, 0.012, 0.05, i % 3 ? '#f4a6c8' : '#e86a9a', -2.8 + ((i * 41) % 94) / 10, 0.04, -0.38 + ((i * 17) % 76) / 100);
          for (const zz of [-1.6, 1.6]) { g.box(0.16, 2.6, 0.16, '#f6f4ee', 7.1, 0, zz); for (let j = 0; j < 9; j++) g.box(0.22, 0.2, 0.22, ['#ffffff', '#f4a6c8', '#e86a9a', '#c8e0a8'][j % 4], 7.1 + ((j % 2) - 0.5) * 0.08, 0.3 + j * 0.26, zz + ((j % 3) - 1) * 0.06); }
          for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, zz = -Math.cos(a) * 1.6, yy = 2.6 + Math.sin(a) * 0.6; g.box(0.18, 0.18, 0.26, '#f6f4ee', 7.1, yy - 0.09, zz); g.box(0.24, 0.2, 0.2, ['#ffffff', '#f4a6c8', '#e86a9a', '#ffffff', '#c8e0a8'][i % 5], 7.1, yy + 0.06, zz + 0.04); }
          g.box(0.5, 0.9, 0.9, '#f6f4ee', 8.25, 0, 0); g.box(0.6, 0.05, 1.0, '#c9a043', 8.25, 0.9, 0); g.box(0.2, 0.18, 0.2, '#e86a9a', 8.2, 0.95, -0.25); g.box(0.12, 0.3, 0.12, '#c9a043', 8.3, 0.95, 0.25);   // a mesinha do celebrante (as flores e a vela)
          for (let x = -2.4; x <= 3.1; x += 1.8) for (const zz of [-0.62, 0.62]) { g.box(0.14, 0.85, 0.14, '#f6f4ee', x, 0, zz); g.box(0.3, 0.26, 0.3, zz < 0 ? '#f4a6c8' : '#ffffff', x, 0.85, zz); }   // os pedestais de flores na beira do corredor
          // as cadeiras brancas com o laço (a pessoa senta em (x, z): o assento um pouco à frente, o encosto atrás)
          for (const [x, z] of CADEIRAS) { g.box(0.44, 0.06, 0.44, '#f6f4ee', x + 0.08, 0.42, z); g.box(0.06, 0.5, 0.42, '#f6f4ee', x - 0.14, 0.48, z); g.box(0.04, 0.12, 0.2, '#f4a6c8', x - 0.18, 0.66, z); for (const [dx, dz] of [[-0.12, -0.18], [0.28, -0.18], [-0.12, 0.18], [0.28, 0.18]]) g.box(0.04, 0.42, 0.04, '#e8e4dc', x + dx, 0, z + dz); }
          // A FESTA: a pista (xadrez), as mesas redondas com toalha, o bolo, o varal de luzes; a completa ganha o palco da banda e o arco de balões
          for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.box(0.8, 0.03, 0.8, (i + j) % 2 ? '#f6f4ee' : '#2a2a34', -0.6 + i * 0.8, 0.01, -10.6 + j * 0.8);
          for (const [mx, mz] of MESAS) { E.tronco(g, mx, 0, mz, 0.08, 0.08, 0.72, '#c9c4b8', 6); E.tronco(g, mx, 0.72, mz, 0.72, 0.72, 0.05, '#fbfaf6', 12); E.tronco(g, mx, 0.42, mz, 0.76, 0.72, 0.3, '#fbfaf6', 12, 0, { topo: true }); g.box(0.16, 0.22, 0.16, '#e86a9a', mx, 0.77, mz); g.box(0.06, 0.14, 0.06, '#c9a043', mx + 0.25, 0.77, mz + 0.2);
            for (let s2 = 0; s2 < 4; s2++) { const a = s2 / 4 * Math.PI * 2 + Math.PI / 4, cx = mx + Math.cos(a) * 1.15, cz = mz + Math.sin(a) * 1.15; g.box(0.4, 0.06, 0.4, '#f6f4ee', cx, 0.42, cz); g.box(0.4, 0.42, 0.4, '#e8e4dc', cx, 0, cz); } }
          { const bx = 4.8, bz = -8.0; g.box(1.4, 0.75, 0.8, '#fbfaf6', bx, 0, bz); g.box(1.5, 0.04, 0.9, '#f4a6c8', bx, 0.75, bz); for (let i = 0; i < 3; i++) g.box(0.6 - i * 0.16, 0.24, 0.6 - i * 0.16, i % 2 ? '#f4ede2' : '#fbfaf6', bx, 0.79 + i * 0.24, bz); g.box(0.08, 0.14, 0.08, '#1c1c24', bx - 0.03, 1.51, bz); g.box(0.08, 0.14, 0.08, '#f6f4ee', bx + 0.06, 1.51, bz);   // o bolo de três andares com os noivinhos
            for (let i = 0; i < 8; i++) g.box(0.14, 0.1, 0.14, ['#e86a9a', '#f2c230', '#8a4a2a', '#ffffff'][i % 4], bx - 0.55 + (i % 4) * 0.36, 0.79, bz + (i < 4 ? -0.3 : 0.3)); }   // os docinhos
          if (pac === 1) {
            g.box(4.4, 0.3, 1.8, '#3a2a22', 1.0, 0, -13.1); g.box(4.4, 2.6, 0.1, '#2a2a34', 1.0, 0.3, -13.95); for (const sx of [-1.9, 1.9]) g.box(0.5, 1.0, 0.5, '#1c1c22', 1.0 + sx, 0.3, -13.4);   // o palco, o fundo e as caixas de som
            g.box(0.9, 0.7, 0.5, '#1c1c22', 0.0, 0.3, -12.8); g.box(0.9, 0.06, 0.5, '#f6f4ee', 0.0, 1.0, -12.8); g.box(0.06, 1.3, 0.06, '#8a9098', 1.6, 0.3, -12.6); g.box(0.12, 0.12, 0.12, '#2a2a2e', 1.6, 1.6, -12.6);   // o teclado e o microfone
            for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, x = -3.6 + i * 0.95; g.box(0.4, 0.44, 0.4, ['#f4a6c8', '#ffffff', '#c9a043'][i % 3], x, 2.6 + Math.sin(a) * 0.4, -14.3); }   // os balões em cima do palco
          } else { g.box(0.6, 1.1, 0.5, '#1c1c22', 1.0, 0, -13.2); g.box(0.4, 0.4, 0.06, '#3a3a40', 1.0, 0.5, -12.94); g.box(1.2, 0.8, 0.6, '#5a4030', -0.4, 0, -13.2); g.box(0.4, 0.1, 0.3, '#2a2a2e', -0.4, 0.8, -13.2); }   // a festa simples: a caixa de som e a mesa do DJ
          for (const [x, z] of [[-4.2, -6.4], [6.2, -6.4], [-4.2, -14.2], [6.2, -14.2]]) g.box(0.12, 3.2, 0.12, '#5a4030', x, 0, z);   // os postes do varal de luzes
          E.malha(g);
          // as lampadinhas do varal (sem luz nova: só a cor acesa)
          const gl = E.G(); for (const [a, b] of [[[-4.2, 3.1, -6.4], [6.2, 3.1, -6.4]], [[-4.2, 3.1, -14.2], [6.2, 3.1, -14.2]], [[-4.2, 3.1, -6.4], [-4.2, 3.1, -14.2]], [[6.2, 3.1, -6.4], [6.2, 3.1, -14.2]], [[-4.2, 3.1, -6.4], [6.2, 3.1, -14.2]], [[6.2, 3.1, -6.4], [-4.2, 3.1, -14.2]]]) { const n = 12; for (let i = 0; i <= n; i++) { const k = i / n, y = a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * 0.45; gl.box(0.1, 0.1, 0.1, pac === 1 ? ['#fff2b0', '#ffd0e4', '#fff2b0'][i % 3] : '#fff2b0', a[0] + (b[0] - a[0]) * k, y, a[2] + (b[2] - a[2]) * k); } }
          G.luzes = E.malhaLuz(gl);
          // os noivos: o mesmo boneco de quem joga e de quem mora junto, com a roupa do casamento (o par mantém a barriga, se estiver grávida)
          let apJ = {}; try { apJ = api.aparenciaNaPartida() || {}; } catch (e) { apJ = {}; } if (!apJ.pele) apJ = Object.assign(api.apFixa(77, fe ? 'F' : 'M'), apJ);
          const novo = (ap, f2, ex, cores) => { const A = api.criarNPCFixo(ap, f2, 1, cores || ['#1c1c24', '#1c1c24', '#f6f4ee', '#1c1c1f'], ex || undefined); A.tipo = 'cena'; E.extras.push(A); return A; };
          G.eu = novo(apJ, fe, roupaNoivo(fe, false)); G.par = novo(C.apPar ? C.apPar(p.id) : api.apFixa(5, feP ? 'F' : 'M'), feP, roupaNoivo(feP, fe === feP, p.id));
          vestirNoivo(G.eu, fe); vestirNoivo(G.par, feP, p.id); { const md = S()[p.id + 'Mod']; if (p.id === 'violeta' && md && md.PER && md.PER.vestir) try { md.PER.vestir(G.par, 'casa', md.H); } catch (e) { /* sem a mecha */ } } barriga(G.par, p.id); barriga(G.eu, null);
          if (fe) prender(G.eu, 'maoE', buque, [0.06, -0.3, 0.02]); if (feP) prender(G.par, 'maoE', buque, [0.06, -0.3, 0.02]);
          E.sumir(E.eu); if (E.par) E.sumir(E.par);
          try { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.famPar = { A: G.par, nome: p.nome, voz: feP ? 0 : 3 }; s.falantesExtra.famCel = null; } catch (e) { /* nada */ }
          // o celebrante (de terno, o livro na mão)
          { const i = idxRoupa('M', 'Blazer e gola alta'); G.cel = novo(api.apFixa(915, 'M'), false, i >= 0 ? { roupaId: i } : null); C.emPe(G.cel, 7.55, 0, OESTE); G.cel.poseFn = POSE.livro; prender(G.cel, 'maoD', (g2) => { g2.box(0.05, 0.03, 0.2, '#5a1a2a', -0.025, -0.02, -0.12); g2.box(0.05, 0.035, 0.18, '#f6f4ee', -0.025, 0.005, -0.11); }, [0.05, -0.3, 0.12]); }
          // os 20 convidados: os amigos convidados (a aparência deles) e, nos lugares que sobraram, a família e o pessoal do clube
          const lz = M.lazer && M.lazer._fns, ternos = listaRoupa('M', (r) => r.e && r.e.p === 'terno'), vestidos = listaRoupa('F', (r) => r.t === 'vestido');
          for (let i = 0; i < 20; i++) {
            const c = convidados[i]; let ap = null, f2 = false;
            if (c && c.tipo === 'amigo' && lz && lz.apAmigo) { try { ap = lz.apAmigo(c.id); f2 = !!(lz.NIVEL_AMIGO && lz.NIVEL_AMIGO[c.id] && lz.NIVEL_AMIGO[c.id].f); } catch (e) { ap = null; } }
            if (!ap && c && c.tipo === 'jog' && c.sem != null) { f2 = !!c.f; ap = aparenciaDoJogador(c.sem, f2 ? 'F' : 'M'); }   // (8.1.5) o colega de time com a cara dele
            if (!ap) { f2 = c ? (c.f == null ? (i * 7) % 5 < 2 : !!c.f) : (i * 7 + 3) % 5 < 2; ap = api.apFixa(c && c.sem != null ? c.sem : (C.semDe ? C.semDe('casamento|' + (c ? c.nome : i)) : 900 + i), f2 ? 'F' : 'M'); }
            const L = f2 ? vestidos : ternos, ex = L.length ? { roupaId: L[(i * 5 + 1) % L.length] } : null;
            const A = novo(ap, f2, ex, f2 ? ['#7a4fb0', '#7a4fb0', '#f6f4ee', '#1c1c1f'] : ['#2a2d33', '#2a2d33', '#f6f4ee', '#1c1c1f']); A._fs = Math.random() * 6; A._nome = c ? c.nome : ''; G.gente.push(A);
          }
        },
        planos: [
          { ini(E) { sentarTodos(E); C.emPe(G.eu, 9, 6, SUL); C.emPe(G.par, 9.6, 6, SUL); E.sumir(G.eu); E.sumir(G.par); E.cam({ px: 9.6, py: 2.7, pz: 4.8, tx: 2.4, ty: 0.7, tz: -0.4 }); },
            leg: () => { const L = G.gente.slice(0, 4).map((A) => A._nome).filter(Boolean); return T(pk(TX.w1)) + (L.length ? ' ' + t(TX.w1f, L.length > 1 ? L.slice(0, -1).join(', ') + ' & ' + L[L.length - 1] : L[0]) : ''); }, dur: 7.5 },
          { ini(E) { const A = entraPar ? G.eu : G.par, B = entraPar ? G.par : G.eu; mostrar(A); C.emPe(A, ALT.eu[0], ALT.eu[1], OESTE + 0.4); A.poseFn = POSE.maos; E.sumir(B); E.cam({ px: 9.0, py: 1.7, pz: -2.4, tx: 6.3, ty: 1.2, tz: -0.3 }); },
            leg: () => t(pk(TX.w2), nomeEspera), dur: 6.5 },
          { ini(E) { const A = entraPar ? G.par : G.eu, B = entraPar ? G.eu : G.par; mostrar(A); C.emPe(A, -3.0, 0, LESTE); A.poseFn = null; A.tipo = 'cena'; B.poseFn = POSE.maos; C.emPe(B, ALT.eu[0], ALT.eu[1], OESTE); virarPara(5.5, 0); E.cam({ px: 8.6, py: 3.2, pz: 0.1, tx: -1.5, ty: 0.55, tz: 0 }); },
            leg: () => t(pk(TX.w3), nomeEntra), async rodar(E) { const A = entraPar ? G.par : G.eu; await E.esperar(600); try { await api.andar(A, [[4.75, 0]], 0.72); } catch (e) { /* chegou */ } A.poseFn = null; await E.esperar(900); } },
          { ini(E) { posAltar(); sentarTodos(E, true); E.cam({ px: 9.0, py: 1.7, pz: -2.4, tx: 6.3, ty: 1.25, tz: 0.05 }); }, leg: () => T(TX.w4),
            async rodar(E) {
              await E.esperar(1800); E.leg('');
              const P = pesDe(p.id); let r = 0; try { r = await Escolha.mostrar(T(TX.votoTit), TX.voto.map((k2) => fmt(T(k2)))); } catch (e) { r = 0; } if (!(r >= 0 && r <= 2)) r = 0; o.voto = r;
              try { Dialogo.esconder(); } catch (e) { /* nada */ }
              await falar('jog', fmt(T(TX.voto[r]))); calar(); E.leg(t(TX.votoR[r], p.nome)); await E.esperar(2200); E.leg('');
              await falar('famPar', fmt(T(P.voto))); calar();
              E.leg(T(fe && feP ? TX.w4bF : TX.w4b)); await E.esperar(2600);
            } },
          { ini(E) { posAltar(true); aplaudir(true); E.particulas({ n: 110, s: 0.06, cor: '#ffb0c8', x0: 3.0, x1: 8.4, y0: 0.05, y1: 4.2, z0: -2.6, z1: 2.6, vy: -0.55, vx: 0.05, balanca: 0.6 }); E.cam({ px: 9.0, py: 1.75, pz: 2.4, tx: 6.3, ty: 1.3, tz: 0.1 }); },
            leg: () => T(pk(TX.w5)), dur: 7.5 },
          { ini(E) { aplaudir(false); E.luz(Object.assign({}, TARDE), '#f0b89a'); E.nevoa('#f0c8b0', 50, 200); festa(E); E.cam({ px: 1.2, py: 3.1, pz: -3.6, tx: 1.0, ty: 0.7, tz: -10.2 }); },
            leg: () => { const L = G.gente.map((A) => A._nome).filter(Boolean); return T(pk(TX.w6)) + (L.length ? ' ' + t(TX.w6f, pk(L)) : ''); }, dur: 8.5 },
        ],
      };
      function mostrar(A) { if (A && A.m) { A.m.raiz.visible = true; if (A.blob) A.blob.visible = true; } }
      function virarPara(x, z) { for (const A of G.gente) if (!A.congelado) A.yaw = A.yawAlvo = yawPara(x - A.x, z - A.z) * 0.25; }
      function sentarTodos(E, manter) {   // (os convidados sentados viram UMA malha cada: a pose do colo roda uns quadros e o congelar do cidade.js faz o resto)
        G.gente.forEach((A, i) => { const [x, z] = CADEIRAS[i]; if (!manter || !A.sentado) { C.sentarEm(A, x, z, 0.46, LESTE); A.poseFn = POSE.nada; } });
        setTimeout(() => { for (const A of G.gente) if (A.poseFn === POSE.nada) { A.poseFn = null; A.tQuieto = 1; } }, 450);
      }
      function aplaudir(on) { G.gente.forEach((A, i) => { if (i < 8) { A.poseFn = on ? POSE.palma : null; if (!on) A.tQuieto = 1; } }); }
      function posAltar(beijo) {
        mostrar(G.eu); mostrar(G.par);
        const zE = beijo ? -0.24 : -0.48, zP = beijo ? 0.24 : 0.48;
        if (entraPar) { C.emPe(G.eu, 6.3, zE, SUL); C.emPe(G.par, 6.3, zP, NORTE); } else { C.emPe(G.par, 6.3, zE, SUL); C.emPe(G.eu, 6.3, zP, NORTE); }
        G.eu.poseFn = beijo ? POSE.abraco : POSE.maos; G.par.poseFn = beijo ? POSE.abraco : POSE.maos;
      }
      function festa(E) {
        // os noivos dançando no meio da pista; 8 convidados dançando em volta; o resto sentado nas mesas
        const cx = 1.0, cz = -9.0; mostrar(G.eu); mostrar(G.par); let a0 = 0;
        const roda = (dt) => { a0 += dt * 0.45; const dx = Math.cos(a0) * 0.22, dz = Math.sin(a0) * 0.22; for (const [A, s] of [[G.eu, 1], [G.par, -1]]) { A.x = cx + dx * s; A.z = cz + dz * s; A.yaw = A.yawAlvo = yawPara(-dx * s, -dz * s); } };
        for (const A of [G.eu, G.par]) { A.poseFn = POSE.abraco; A.sentado = false; A.y = 0; } roda(0); E.anim(roda);
        G.gente.forEach((A, i) => {
          if (i < 9) { const a = -Math.PI * (0.06 + 0.88 * i / 8), rr = i % 2 ? 1.7 : 2.3, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;   // (só no lado de trás da pista: os noivos ficam à vista da câmera)
            C.emPe(A, x, z, yawPara(cx - x, cz - z)); A.tipo = 'cena'; A.poseFn = POSE.danca; }
          else { const k = i - 9, [mx, mz] = MESAS[Math.floor(k / 4) % 3], s2 = k % 4, a = s2 / 4 * Math.PI * 2 + Math.PI / 4, x = mx + Math.cos(a) * 1.15, z = mz + Math.sin(a) * 1.15; C.sentarEm(A, x - Math.cos(a) * 0.08, z - Math.sin(a) * 0.08, 0.46, yawPara(mx - x, mz - z)); A.poseFn = POSE.nada; }
        });
        setTimeout(() => { for (const A of G.gente) if (A.poseFn === POSE.nada) { A.poseFn = null; A.tQuieto = 1; } }, 450);
        if (pac === 1) for (let i = 0; i < 3; i++) { const A = E.extra(940 + i, i === 2, [['#1c1c24', '#1c1c24', '#f6f4ee', '#1c1c1f'], ['#c8352b', '#1c1c24', '#f6f4ee', '#1c1c1f'], ['#f2c230', '#1c1c24', '#f6f4ee', '#1c1c1f']][i], [-0.0, 1.6, 2.4][i] + 0.0, [-13.2, -12.9, -13.3][i], NORTE + Math.PI); if (A) { A.y = 0.3; A.poseFn = i === 0 ? POSE.maos : i === 1 ? (A2, m) => { braco(m.bracoD, 1.6, 0.35, 1.9); braco(m.bracoE, 0.3, -0.1, 0.4); } : POSE.danca; } }   // a banda: o tecladista, a cantora no microfone, o percussionista
      }
    }
    async function rodarCasamento() {
      const f = F(), c = f.casamento, p = par(); if (!c || !p) return false;
      if (!M.fer || !M.fer.rodarCena) return false;
      const o = { par: p, pac: c.pac | 0, conv: c.conv || [], voto: 0 }; let ok = false;
      try { ok = await M.fer.rodarCena(defCasamento(o), null); } catch (e) { console.warn('[Família] cerimônia:', e); ok = false; }
      soltarPresos(); try { const s = S(); if (s.falantesExtra) { delete s.falantesExtra.famPar; delete s.falantesExtra.famCel; } } catch (e) { /* nada */ }
      c.feito = true; f.casado = { dia: hoje(), par: p.id, pac: c.pac | 0 }; f.noivo = null;
      somar(p.id, 10); for (const x of c.conv || []) if (x.tipo === 'amigo' && x.id !== p.id) { try { api.Amizade.somar(x.id, 5, false); } catch (e) { /* nada */ } }   // (os convidados: sem o aviso na tela, que empilhava em cima do cartão)
      esp('tranquilo', 4, 'casamento'); esp('confiante', 2, 'casamento'); try { const b = SB(); if (b && b.famaEvento) b.famaEvento(c.pac ? 3 : 2, 'casamento'); } catch (e) { /* nada */ }
      try { const h = dd().hora; if (h < 23) C.passar(Math.min(6, 23 - h)); } catch (e) { /* nada */ }   // (a festa vai até umas 23h)
      f.imp = { k: 'casa', dia: hoje() + 1 }; gravar();
      M.ocupado = false; try { await C.abrirMapa(); } catch (e) { /* nada */ } M.ocupado = true;
      await C.card({ tit: T(TX.cTit), tela: DES.casamento(), txt: T(fem() && femPar(p.id) ? TX.cFimF : TX.cFim) });
      await zapAmigosLista('casado', p.id, (c.conv || []).filter((x) => x.tipo === 'amigo').map((x) => x.id));
      return ok;
    }
    async function zapAmigosLista(k, semId, ids) {
      const L = (ids.length ? ids : Object.keys(ZAP[k])).filter((id) => id !== semId && ZAP[k][id] && amz(id) >= 10).sort(() => Math.random() - 0.5).slice(0, 3);
      for (const id of L) { try { await api.mensagemCelular(NOMES_AMIGOS[id], T(ZAP[k][id])); } catch (e) { /* sem celular */ } await esperar(500); }
    }

    // ================================================================= O 1% (casaVida.js chama depois do "Namorar" na cama)
    function namorou(p) {
      const f = F(); if (!p || !parOk(p) || !(f.noivo || f.casado)) return false;
      if (f.gravidez || f.bebe || (f.adocao && (f.adocao.chega || f.adocao.pedir)) || (f.filhos || []).length >= 2) return false;   // (9.12.0, pedido do Herick) no máximo dois filhos, o segundo só depois do primeiro ano do primeiro (ele deixa de ser f.bebe: filhos.js)
      if (f.rolou === hoje()) return false; f.rolou = hoje();
      const ch = f.chanceDev != null ? f.chanceDev : CHANCE; if (Math.random() >= ch) { gravar(); return false; }
      if (mesmoGenero(p.id)) f.adocao = { pedir: hoje() + 1 + Math.floor(Math.random() * 3), par: p.id };
      else { const conc = hoje(); f.gravidez = { quem: fem() ? 'eu' : 'par', par: p.id, conc, anuncio: conc + DESCOBRE[0] + Math.floor(Math.random() * (DESCOBRE[1] - DESCOBRE[0] + 1)), conhecida: null, sexo: Math.random() < 0.5 ? 'F' : 'M', parto: conc + GESTACAO }; }
      gravar(); return true;
    }

    // ================================================================= AS CENAS EM CASA (o anúncio, contar para ele, o pedido de adoção, a assistente social)
    async function cenaAnuncio(p) {   // quem mora junto conta que está grávida (o teste na mão)
      const k = K(), g = F().gravidez; if (!k || !g) return false;
      const A = k.PA(), j = k.J(); if (!A || !j) return false; const antes = { x: j.x, z: j.z, yaw: j.yaw }; let r = 0, ok = false;
      await k.cena(async () => {
        await api.preto(true, 300); const cp = k.CP(); if (cp && cp.prender) cp.prender(true);
        const [p0, p1] = doisPontos(k, 1.05); k.dePe(j, p0.x, p0.z, yawDe(p0, p1)); k.dePe(A, p1.x, p1.z, yawDe(p1, p0), POSE.maos);
        camDupla(k, p0, p1, 1.45, 0.95); await esperar(100); await api.preto(false, 400);
        leg(t(TX.lg1, p.nome)); await esperar(2300); leg('');
        const P = pesDe(p.id); await falar('mtPar', t(P.anuncio[0])); calar();
        A.poseFn = POSE.mostra; prender(A, 'maoD', testeG, [0.06, -0.31, 0.04]); leg(T(TX.lg2)); await esperar(1900); leg('');
        await falar('mtPar', t(P.anuncio[1])); calar();
        try { r = await C.card({ tit: T(TX.gTit), tela: DES.teste(), txt: p.nome + ': ' + t(P.anuncio[1]), ops: TX.gOp.map((x, i) => ({ t: t(x), pri: i === 0 })) }); } catch (e) { r = 0; } if (!(r >= 0 && r <= 2)) r = 0;
        await falar('jog', t(TX.gOp[r])); calar(); soltarPresos();
        if (r < 2) { const mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, dx = (p1.x - p0.x) / 2.6, dz = (p1.z - p0.z) / 2.6; k.dePe(j, mx - dx, mz - dz, yawDe(p0, p1), POSE.abraco); k.dePe(A, mx + dx, mz + dz, yawDe(p1, p0), POSE.abraco); for (let i = 0; i < 8; i++) k.emitir('coracao', mx + rnd(-0.4, 0.4), 1.6, mz + rnd(-0.4, 0.4), { s: rnd(0.12, 0.2), vy: rnd(0.3, 0.5), v: 2 }); }
        else A.poseFn = POSE.maos;
        await falar('mtPar', t(P.reac[r])); calar(); await esperar(600); ok = true;
      });
      soltarPresos(); try { await api.preto(true, 260); const cp = k.CP(); if (cp && cp.prender) cp.prender(false); k.dePe(j, antes.x, antes.z, antes.yaw); await api.preto(false, 260); } catch (e) { /* nada */ }
      if (!ok) return false;
      g.conhecida = hoje(); g.reac = r; F().desejoProx = hoje() + 2 + Math.floor(Math.random() * 2);
      if (r < 2) { somar(p.id, 6); esp('tranquilo', 2, 'vai ser pai'); } else { somar(p.id, -8); mt().parBriga = hoje(); esp('humilde', -2, 'grosso com o anúncio do bebê'); mari('lembra', p.id); try { api.S().rel.grosseria(p.id); } catch (e) { /* sem as relações */ } }
      try { const A2 = k.PA(); if (A2) barriga(A2, p.id); } catch (e) { /* nada */ }
      gravar(); return true;
    }
    async function cenaContar(p) {   // a jogadora conta para ele (o Cadu ou o João), com o envelope do hospital
      const k = K(), g = F().gravidez; if (!k || !g) return false;
      const A = k.PA(), j = k.J(); if (!A || !j) return false; const antes = { x: j.x, z: j.z, yaw: j.yaw }; let ok = false;
      await k.cena(async () => {
        await api.preto(true, 300); const cp = k.CP(); if (cp && cp.prender) cp.prender(true);
        const [p0, p1] = doisPontos(k, 1.05); k.dePe(j, p0.x, p0.z, yawDe(p0, p1), POSE.mostra); k.dePe(A, p1.x, p1.z, yawDe(p1, p0), POSE.nada);
        prender(j, 'maoD', envelopeG, [0.06, -0.3, 0.04]); camDupla(k, p0, p1, 1.45, 0.95); await esperar(100); await api.preto(false, 400);
        leg(t(TX.tl1, nomeJog())); await esperar(2200); leg('');
        await falar('jog', t(TX.tlEu)); calar(); A.poseFn = POSE.surpresa; await esperar(700);
        const P = pesDe(p.id), L = P.conta || P.anuncio; await falar('mtPar', t(L[0])); calar(); soltarPresos();
        const mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, dx = (p1.x - p0.x) / 2.6, dz = (p1.z - p0.z) / 2.6; k.dePe(j, mx - dx, mz - dz, yawDe(p0, p1), POSE.abraco); k.dePe(A, mx + dx, mz + dz, yawDe(p1, p0), POSE.abraco);
        for (let i = 0; i < 8; i++) k.emitir('coracao', mx + rnd(-0.4, 0.4), 1.6, mz + rnd(-0.4, 0.4), { s: rnd(0.12, 0.2), vy: rnd(0.3, 0.5), v: 2 });
        await falar('mtPar', t(L[1])); calar(); await esperar(600); ok = true;
      });
      soltarPresos(); try { await api.preto(true, 260); const cp = k.CP(); if (cp && cp.prender) cp.prender(false); k.dePe(j, antes.x, antes.z, antes.yaw); await api.preto(false, 260); } catch (e) { /* nada */ }
      if (!ok) return false; g.contou = hoje(); somar(p.id, 6); gravar(); return true;
    }
    async function cenaPedeAdocao(p) {
      const k = K(), f = F(), ad = f.adocao; if (!k || !ad) return false;
      const A = k.PA(), j = k.J(); if (!A || !j) return false; const antes = { x: j.x, z: j.z, yaw: j.yaw }; let r = 1, ok = false;
      await k.cena(async () => {
        await api.preto(true, 300); const cp = k.CP(); if (cp && cp.prender) cp.prender(true);
        const [p0, p1] = doisPontos(k, 1.05); k.dePe(j, p0.x, p0.z, yawDe(p0, p1)); k.dePe(A, p1.x, p1.z, yawDe(p1, p0), POSE.maos);
        camDupla(k, p0, p1, 1.45, 0.95); await esperar(100); await api.preto(false, 400);
        const P = pesDe(p.id); await falar('mtPar', t(P.adota[0])); calar(); await falar('mtPar', t(P.adota[1])); calar();
        try { r = await C.card({ tit: T(TX.aTit), tela: DES.bebe(null), txt: p.nome + ': ' + t(P.adota[1]), ops: TX.aOp.map((x, i) => ({ t: t(x), pri: i === 0 })) }); } catch (e) { r = 1; } if (!(r >= 0 && r <= 2)) r = 1;
        await falar('jog', t(TX.aOp[r])); calar();
        if (r === 0) { const mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, dx = (p1.x - p0.x) / 2.6, dz = (p1.z - p0.z) / 2.6; k.dePe(j, mx - dx, mz - dz, yawDe(p0, p1), POSE.abraco); k.dePe(A, mx + dx, mz + dz, yawDe(p1, p0), POSE.abraco); for (let i = 0; i < 8; i++) k.emitir('coracao', mx + rnd(-0.4, 0.4), 1.6, mz + rnd(-0.4, 0.4), { s: rnd(0.12, 0.2), vy: rnd(0.3, 0.5), v: 2 }); }
        await falar('mtPar', t([TX.aSimR, TX.aDepR, TX.aNaoR][r])); calar(); await esperar(500); ok = true;
      });
      try { await api.preto(true, 260); const cp = k.CP(); if (cp && cp.prender) cp.prender(false); k.dePe(j, antes.x, antes.z, antes.yaw); await api.preto(false, 260); } catch (e) { /* nada */ }
      if (!ok) return false;
      if (r === 0) { f.adocao = { par: p.id, chega: hoje() + ESPERA_ADOCAO, sexo: Math.random() < 0.5 ? 'F' : 'M' }; somar(p.id, 6); mari('historia'); }
      else if (r === 1) { f.adocao = { par: p.id, pedir: hoje() + 30 }; somar(p.id, -1); mari('lembra', p.id); }
      else { f.adocao = null; somar(p.id, -8); mt().parBriga = hoje(); esp('humilde', -1, 'recusou a adoção com grosseria'); mari('lembra', p.id); try { api.S().rel.grosseria(p.id); } catch (e) { /* sem as relações */ } }
      gravar(); return true;
    }
    async function cenaChegaAdocao(p) {   // a assistente social traz o bebê
      const k = K(), f = F(), ad = f.adocao; if (!k || !ad) return false;
      const A = k.PA(), j = k.J(), Rr = k.R(); if (!A || !j || !Rr) return false; const antes = { x: j.x, z: j.z, yaw: j.yaw }; let ok = false, nome = '';
      const sexo = ad.sexo || 'F', pele = PELES_BEBE[Math.floor(Math.random() * PELES_BEBE.length)];
      let as = null;
      await k.cena(async () => {
        await api.preto(true, 300); const cp = k.CP(); if (cp && cp.prender) cp.prender(true);
        const [p0, p1] = doisPontos(k, 1.1); k.dePe(j, p0.x, p0.z, yawDe(p0, p1), POSE.maos); k.dePe(A, p1.x, p1.z, yawDe(p1, p0), POSE.maos);
        const e0 = Rr.entrada || Rr.saida || { x: p0.x + 2, z: p0.z + 2 }, pe = k.livre(e0.x, e0.z);
        as = api.criarNPCFixo(api.apFixa(733, 'F'), true, 1, ['#4a6fa5', '#2a2a32', '#f4f4ec', '#1c1c1f']); as.tipo = 'cena'; M.temp.push(as); C.emPe(as, pe.x, pe.z, yawDe(pe, p0)); as.poseFn = POSE.colo; noColo(as, sexo, pele);
        try { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.famAss = { A: as, nome: T(TX.aAssist), voz: 0 }; } catch (e) { /* nada */ }
        const mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, alvo = k.livre(mx + (p0.z - p1.z) * 0.85, mz + (p1.x - p0.x) * 0.85);
        camDupla(k, p0, p1, 1.4, 1.0); await esperar(100); await api.preto(false, 400);
        leg(t(TX.aChega, T(TX.aChegaB))); const n = k.nav(); let rota = n && n.caminho ? n.caminho(as.x, as.z, alvo.x, alvo.z) : null; if (!rota || !rota.length) rota = [{ x: alvo.x, z: alvo.z }];
        try { await api.andar(as, rota.map((q) => [q.x, q.z]), 0.9); } catch (e) { /* chegou */ } as.yaw = as.yawAlvo = yawDe(as, A); leg(''); camDupla(k, as, A, 1.4, 1.05);
        await falar('famAss', T(TX.aAssistFala)); calar();
        tirarColo(as); as.poseFn = POSE.nada; A.poseFn = POSE.colo; noColo(A, sexo, pele);
        for (let i = 0; i < 8; i++) k.emitir('coracao', A.x + rnd(-0.3, 0.3), 1.7, A.z + rnd(-0.3, 0.3), { s: rnd(0.12, 0.2), vy: rnd(0.3, 0.5), v: 2 });
        await esperar(1500);
        nome = await escolherNome(sexo);
        leg(T(TX.aFim)); await esperar(2400); leg(''); ok = true;
      });
      try { await api.preto(true, 260); const cp = k.CP(); if (cp && cp.prender) cp.prender(false); tirarColo(A); A.poseFn = null; if (as) { tirarColo(as); try { api.descartarPessoa(as); } catch (e) { /* já saiu */ } } k.dePe(j, antes.x, antes.z, antes.yaw); await api.preto(false, 260); } catch (e) { /* nada */ }
      try { const s = S(); if (s.falantesExtra) delete s.falantesExtra.famAss; } catch (e) { /* nada */ }
      if (!ok && !nome) nome = pk(nomesDe(sexo));
      f.bebe = { nome: nome || pk(nomesDe(sexo)), sexo, nasc: hoje(), adotado: true, pele, par: p.id }; f.adocao = null; somar(p.id, 8); esp('tranquilo', 3, 'adotou um bebê');
      f.imp = { k: 'bebe', dia: hoje() + 1 }; gravar();
      try { const R2 = k.R(); if (R2 && R2.famBerco) mostrarBercoBebe(R2.famBerco); } catch (e) { /* nada */ }
      await zapAmigosLista('bebe', p.id, []); return true;
    }
    const PELES_BEBE = ['#f1c9a5', '#e0ac80', '#c68a5e', '#9a6440', '#6e4428'];

    // ================================================================= O NOME (as 6 sugestões ou um digitado)
    const nomesDe = (sexo) => (NOMES[sexo] || NOMES.F).filter((n) => !(F().filhos || []).some((c) => c.nome === n));   // (9.12.0) o irmão não repete o nome
    async function escolherNome(sexo) {
      const L = nomesDe(sexo);
      for (let volta = 0; volta < 4; volta++) {
        const r = await C.card({ tit: T(TX.nomeTit), txt: T(TX.nomeQ), ops: L.map((n, i) => ({ t: n, pri: i === 0 })).concat([{ t: T(TX.nomeOutro) }]) });
        if (r >= 0 && r < L.length) return L[r];
        const dig = await digitarNome(); if (dig) return dig;
      }
      return L[0];
    }
    function digitarNome() {   // o mesmo cartão (#mtCard), com uma caixa de texto; Esc ou "Voltar" volta às sugestões
      return new Promise((ok) => {
        const el = document.createElement('div'); el.id = 'mtCard'; el.innerHTML = '<div class="cx"><h3></h3><input type="text" maxlength="18" autocomplete="off" style="min-height:44px;font:700 16px/1.2 var(--font-body,sans-serif);padding:6px 10px;background:#0c1420;color:#f4f4ec;border:2px solid #3c5a7c;box-sizing:border-box;width:100%"><div class="ops"><button type="button" class="pri"><span></span></button><button type="button"><span></span></button></div></div>';
        const q = (s) => el.querySelector(s), inp = q('input'), bs = el.querySelectorAll('button');
        q('h3').textContent = T(TX.nomeTit); bs[0].firstChild.textContent = T(TX.nomeOk); bs[1].firstChild.textContent = T(TX.nomeVoltar);
        const fim = (v) => { el.remove(); document.removeEventListener('keydown', tec, true); ok(v); };
        const valido = () => { const v = (inp.value || '').replace(/[^\p{L}\p{M} '\-]/gu, '').replace(/\s+/g, ' ').trim(); bs[0].disabled = v.length < 2; return v; };
        const tec = (e) => { if (e.key === 'Escape') { e.preventDefault(); fim(''); } else if (e.key === 'Enter') { e.preventDefault(); const v = valido(); if (v.length >= 2) fim(v.charAt(0).toUpperCase() + v.slice(1)); } else e.stopPropagation(); };
        inp.oninput = valido; bs[0].onclick = () => { const v = valido(); if (v.length >= 2) fim(v.charAt(0).toUpperCase() + v.slice(1)); }; bs[1].onclick = () => fim('');
        document.addEventListener('keydown', tec, true); valido();
        (C.raiz ? C.raiz() : document.body).appendChild(el); setTimeout(() => { try { inp.focus(); } catch (e) { /* nada */ } }, 60);
      });
    }

    // ================================================================= O HOSPITAL (a descoberta da jogadora e o parto)
    const LEITO_P = { x: -9.62, z: -2.6 }, MACA = { x: 10.4, z: -3.0 };
    // deitado de costas: o quadril em (x, y, z), os pés para o lado do yaw (o mesmo deitar das cenas das férias)
    function poseDeitado(x, y, z, yaw, colo) {
      return (A, m) => {
        const r = m.raiz, es = escA(A), th = Math.PI / 2; r.rotation.set(0, yaw, th);
        const ox = -0.74 * es * Math.sin(th), oy = 0.74 * es * Math.cos(th), cy = Math.cos(yaw), sy = Math.sin(yaw);
        const rx = x - ox * cy, rz = z + ox * sy; r.position.set(rx, y - oy, rz); if (m.corpo) m.corpo.rotation.set(0, 0, 0);   // (8.0.58) a raiz fica nos pés: a cidade copia A.x/A.z para ela, então o A também vai para lá
        const fi = 0.02 + Math.PI / 2 - th; m.pernaE.rotation.set(0.05, 0, fi); m.pernaD.rotation.set(-0.05, 0, fi); joelhos(m, -0.001, -0.001);
        if (colo) { braco(m.bracoE, 1.45, -0.55, 1.5); braco(m.bracoD, 1.45, 0.55, 1.5); } else { braco(m.bracoE, 0.1, 0.12); braco(m.bracoD, 0.1, -0.12); }
        A.x = rx; A.z = rz; A.yaw = A.yawAlvo = yaw; if (A.blob) A.blob.visible = false;
      };
    }
    const OBJ = [];   // as peças da cena no hospital (o aparelho de ultrassom, o bebê no peito): saem no fim
    function objeto(fn, x, y, z, ry) { const s = S(), R = s.dentro; if (!R || !R.grupo) return null; const g = new api.Geo(); fn(g); const mm = g.malha(api.MAT); mm.position.set(x, y, z); mm.rotation.y = ry || 0; R.grupo.add(mm); OBJ.push(mm); return mm; }
    function tirarObjetos() { for (const mm of OBJ) { if (mm.parent) mm.parent.remove(mm); try { mm.geometry.dispose(); } catch (e) { /* nada */ } if (mm.userData.tex) { try { mm.userData.tex.dispose(); mm.material.dispose(); } catch (e) { /* nada */ } } } OBJ.length = 0; }
    function telaUltra(x, y, z, ry) {   // a tela do ultrassom: um canvas com o leque cinza e o pontinho piscando
      const R = S().dentro; if (!R || !R.grupo) return null; const cv = document.createElement('canvas'); cv.width = 64; cv.height = 48; const g = cv.getContext('2d');
      const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter; const mat = new THREE.MeshBasicMaterial({ map: tex }); const mm = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.33), mat); mm.position.set(x, y, z); mm.rotation.y = ry || 0; mm.userData.tex = tex; R.grupo.add(mm); OBJ.push(mm);
      let tt = 0; const pintar = (dt) => { tt += dt; g.fillStyle = '#05080c'; g.fillRect(0, 0, 64, 48); for (let r = 0; r < 30; r++) { const w = 8 + r * 1.6; g.fillStyle = (r + Math.floor(tt * 8)) % 5 ? '#2a3440' : '#3a4654'; g.fillRect(32 - w / 2, 6 + r, w, 1); } g.fillStyle = '#6a7a8a'; g.fillRect(26, 18, 12, 8); g.fillStyle = '#8a9aa8'; g.fillRect(28, 19, 8, 6); if (Math.floor(tt * 3) % 2 === 0) { g.fillStyle = '#ff4a6a'; g.fillRect(31, 21, 3, 3); } g.fillStyle = '#9dffb0'; g.fillRect(4, 42, 14, 1); g.fillRect(46, 42, 14, 1); tex.needsUpdate = true; };
      pintar(0); FX.anim.push(pintar); return mm;
    }
    async function noHospital(fn) {   // entra no hospital (com a tela preta), roda a cena e devolve o mapa (com erro ou sem)
      const s = S(); let ok = false;
      try {
        try { await api.preto(true, 400); } catch (e) { /* nada */ }
        if (s.dentro) await C.fechar(); else { try { C.desmontarHud(); } catch (e) { /* nada */ } }
        s.manterPreto = true; await api.entrarEm({ nome: 'mtHosp', x: s.jog.x - 0.4, z: s.jog.z, sai: 0 }); s.manterPreto = false;
        if (s.dentro && s.dentro.nome === 'mtHosp') { s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } try { api.esconderHud(true); } catch (e) { /* nada */ }
          if (typeof Cena !== 'undefined' && Cena.rodar) await Cena.rodar(fn); else await fn(); ok = true; }
      } catch (e) { console.warn('[Família] hospital:', e); }
      finally {
        s.manterPreto = false; leg(''); calar(); FX.anim.length = 0; tirarObjetos(); soltarPresos();
        try { await api.preto(true, 400); } catch (e) { /* nada */ }
        try { api.camCena(null); } catch (e) { /* nada */ } try { api.esconderHud(false); } catch (e) { /* nada */ }
        for (const A of FX.temp) { try { tirarColo(A); api.descartarPessoa(A); } catch (e) { /* já saiu */ } } FX.temp.length = 0;
        try { const J = s.jog; J.poseFn = null; J.sentado = false; tirarColo(J); if (J.m) { J.m.raiz.rotation.set(0, J.yaw || 0, 0); J.m.raiz.visible = true; } if (J.blob) J.blob.visible = true; } catch (e) { /* nada */ }
        try { if (s.falantesExtra) { delete s.falantesExtra.famPar; } } catch (e) { /* nada */ }
        try { if (s.dentro && s.dentro.nome === 'mtHosp') await C.fechar(); } catch (e) { /* nada */ }
        mt().onde = 'casa'; M.ocupado = false; try { await C.abrirMapa(); } catch (e) { /* nada */ } M.ocupado = true;
      }
      return ok;
    }
    const cam = (px, py, pz, tx, ty, tz) => { try { api.camCena({ px, py, pz, tx, ty, tz }); } catch (e) { /* nada */ } };
    async function cenaDescoberta() {   // a jogadora no ultrassom: a Dra. Helena conta
      const g = F().gravidez; if (!g) return false; let r = 0;
      const ok = await noHospital(async () => {
        const s = S(), J = s.jog, med = s.falantesExtra && s.falantesExtra.mtMed ? s.falantesExtra.mtMed.A : null;
        J.sentado = false; J.andando = false; J.rota = null; J.poseFn = poseDeitado(MACA.x, 0.83, -3.0, SUL);
        if (med) { med.x = 9.7; med.z = -3.85; med.yaw = med.yawAlvo = LESTE - 0.4; med.poseFn = (A, m) => { braco(m.bracoD, 0.9, 0.05, 0.6); braco(m.bracoE, 0.15, 0.06, 0.2); }; }
        objeto((g2) => { g2.box(0.5, 0.8, 0.45, '#e8eef4', 0, 0, 0); g2.box(0.54, 0.04, 0.5, '#8c9199', 0, 0.8, 0); g2.box(0.06, 0.5, 0.06, '#8c9199', 0, 0.84, 0); g2.box(0.5, 0.4, 0.06, '#1c1c22', 0, 1.24, -0.03); for (let i = 0; i < 4; i++) g2.box(0.06, 0.03, 0.06, ['#3a8ac8', '#f2c230', '#5af27a', '#c8352b'][i], -0.15 + i * 0.1, 0.82, 0.15); }, 9.35, 0, -4.15, 0.5);
        telaUltra(9.35 + Math.sin(0.5) * 0.04, 1.44, -4.15 + Math.cos(0.5) * 0.04, 0.5);
        cam(7.9, 2.15, -1.55, 10.0, 1.0, -3.3); s.cam && (s.cam.snap = true); await esperar(150); await api.preto(false, 600);
        await falar('mtMed', t(TX.hm1)); calar();
        cam(7.7, 1.8, -2.35, 9.45, 1.3, -4.1); await esperar(1600);
        await falar('mtMed', t(TX.hm2, Math.max(4, Math.floor(diasDe(g) / 7) + 2))); calar();
        try { r = await C.card({ tit: T(TX.gTit), tela: DES.ultra(), txt: t(TX.hm2, Math.max(4, Math.floor(diasDe(g) / 7) + 2)), ops: TX.hOp.map((x, i) => ({ t: t(x), pri: i === 0 })) }); } catch (e) { r = 0; } if (!(r >= 0 && r <= 2)) r = 0;
        await falar('jog', t(TX.hOp[r])); calar(); cam(7.9, 2.15, -1.55, 10.0, 1.0, -3.3);
        await falar('mtMed', t(TX.hR[r])); calar(); await esperar(500);
        if (med) { med.poseFn = null; med.x = 6.3; med.z = -6.95; med.yaw = med.yawAlvo = SUL; }
      });
      g.conhecida = hoje(); g.reac = r; esp('tranquilo', r === 1 ? -1 : 2, 'descobriu a gravidez');
      abrirLicenca(); gravar();
      await C.card({ tit: T(TX.licTit), tela: DES.mes(1, null), txt: T(TX.licClube) });
      return ok;
    }
    function abrirLicenca() {
      const g = F().gravidez, m = mt(); if (!g) return;
      m.licenca = { licenca: true, ini: hoje() + 1, fim: (g.parto | 0) + LIC_POS[1], parto: g.parto | 0, fase: 'gest', jogosLog: [], mesVisto: mesGest(g), nomeTxt: T(TX.licTit) };
      try { const b = SB(); if (b && b.lesaoApi) b.lesaoApi.limparMotor(); } catch (e) { /* nada */ }
    }
    async function cenaParto() {
      const f = F(), g = f.gravidez; if (!g) return false; const ex = !!(g.par && dd().rel && dd().rel.ex && dd().rel.ex[g.par]), p = ex ? null : g.par ? parDe(g.par) : par();   // (8.1.8) quem terminou não aparece no parto: ela vai sozinha e o bebê fica uma semana com cada um
      // (o pai ou a mãe é quem estava junto na gravidez)
      const eu = g.quem === 'eu', sexo = g.sexo || 'F', pele = peleBebe(); let nome = '';
      await C.card({ tit: T(eu ? TX.pTitEu : TX.pTit), txt: ex && eu ? T(TX.pTxtSo) : t(eu ? TX.pTxtEu : TX.pTxt, p ? p.nome : ''), ops: [{ t: T(TX.pIr), pri: true }] });
      const ok = await noHospital(async () => {
        const s = S(), J = s.jog; let mae = J, acomp = null;
        const P = p ? C.criarPar(p) : null; if (P) { P.tipo = 'cena'; FX.temp.push(P); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.famPar = { A: P, nome: p.nome, voz: femPar(p.id) ? 0 : 3 }; }
        if (eu) { acomp = P; } else { mae = P; acomp = J; }
        if (mae) { mae.sentado = false; mae.andando = false; mae.rota = null; mae.poseFn = poseDeitado(LEITO_P.x, 0.82, LEITO_P.z, LESTE); }
        if (acomp) { C.emPe(acomp, -9.15, -1.78, NORTE + 0.6); acomp.poseFn = POSE.segura; acomp.sentado = false; }
        cam(-7.2, 2.0, -3.5, -9.8, 0.8, -2.45); s.cam && (s.cam.snap = true); await esperar(150); await api.preto(false, 700);
        leg(T(TX.pl1)); await esperar(3200); await api.preto(true, 500); leg('');
        // o bebê no peito de quem deu à luz
        f.gravidez = null; if (mae) { barriga(mae, eu ? null : p.id); mae.poseFn = poseDeitado(LEITO_P.x, 0.82, LEITO_P.z, LESTE, true); }
        const bb = objeto((g2) => geoBebe(g2, 0, 0, 0, sexo, pele, 0), LEITO_P.x - 0.34, 1.0, LEITO_P.z, Math.PI);
        cam(-7.3, 1.75, -3.1, -9.9, 0.85, -2.45); await esperar(200); await api.preto(false, 500);
        leg(t(TX.pl2, T(sexo === 'F' ? TX.menina2 : TX.menino2))); await esperar(2800); leg('');
        await falar('mtEnf', T(TX.enf)); calar();
        nome = await escolherNome(sexo);
        // quem acompanha pega no colo
        if (acomp) { if (bb) bb.visible = false; acomp.poseFn = POSE.colo; noColo(acomp, sexo, pele); acomp.yaw = acomp.yawAlvo = yawPara(-7.4 - acomp.x, -0.9 - acomp.z); }
        cam(-7.4, 1.6, -0.9, -9.3, 1.05, -2.1);
        const hr = Math.floor(dd().hora), mi = Math.floor((dd().hora % 1) * 60);
        leg(t(sexo === 'F' ? TX.pl3F : TX.pl3, nome, data(hoje()), (C.hh ? C.hh(dd().hora) : hr + ':' + String(mi).padStart(2, '0')))); await esperar(3600); leg('');
      });
      if (!nome) nome = pk(nomesDe(sexo));
      f.gravidez = null; f.bebe = { nome, sexo, nasc: hoje(), adotado: false, mae: eu ? 'eu' : 'par', par: p ? p.id : ex ? g.par : null, pele }; if (ex) f.bebe.guarda = hoje();
      if (p) somar(p.id, 10); esp('tranquilo', 4, 'o bebê nasceu'); try { const b = SB(); if (b && b.famaEvento) b.famaEvento(2, 'o bebê nasceu'); } catch (e) { /* nada */ }
      try { C.passar(8); } catch (e) { /* nada */ }
      f.imp = { k: 'bebe', dia: hoje() + 2 };
      if (eu) {
        const L = L0(); const r = await C.card({ tit: T(TX.licTit), tela: DES.bebe(sexo), txt: T(TX.licFimQ), ops: [{ t: T(TX.licFim0), pri: true }, { t: T(TX.licFim1) }] });
        if (L) { L.fase = 'pos'; L.fim = hoje() + LIC_POS[r === 1 ? 1 : 0]; L.parto = hoje(); }
      }
      gravar(); await zapAmigosLista('bebe', p ? p.id : '', []);
      return ok;
    }
    // a consulta da Dra. Helena (hospitalMetro.js): com os sintomas, a consulta vira o ultrassom
    async function consultaHosp() { const g = gravidaEu(); if (!g || g.conhecida != null || diasDe(g) < SINTOMA) return false; await cenaDescoberta(); return true; }   // (o atendimento já segura o M.ocupado: a ação do metropole.js)

    // ================================================================= A LICENÇA DA JOGADORA (os botões do mapa: o mesmo lugar da lesão)
    function etapaAgora() { try { const I = SB() && SB().info ? SB().info() : null; return I ? (I.etapa === 'fimTemporada' ? 'fim' : 'ok') : 'ok'; } catch (e) { return 'ok'; } }
    function andarAte(alvo) { const e0 = etapaAgora(); let n = 0; while (hoje() < alvo && n++ < 400) { C.diaCerto(true); const e = etapaAgora(); if (e !== e0 && e !== 'ok') break; } }
    function alvoLic() { const L = L0(); if (!L) return hoje(); return L.fase === 'gest' ? Math.min(L.fim | 0, L.parto | 0) : L.fim | 0; }
    function linhasJogos(L, linhas) {
      try { const b = SB(); if (b && b.lesaoApi) b.lesaoApi.fecharVagas(); } catch (e) { /* nada */ }
      const J = L.jogosLog || []; L.jogosLog = []; let nos = ''; try { nos = SB().lesaoApi.clube(); } catch (e) { nos = ''; }
      if (!J.length) { linhas.push(T(TX.relSem)); return; }
      let v = 0, e = 0, dd2 = 0, tot = 0; for (const j of J) { if (j.nos > j.eles) v++; else if (j.nos === j.eles) e++; else dd2++; tot += j.pago | 0; }   // (o resumo: a lista inteira não cabia no cartão)
      linhas.push(t(TX.relResumo, J.length, v, e, dd2, mil(tot))); const u = J[J.length - 1]; linhas.push(t(TX.relJogo, u.comp, nos, u.nos, u.eles, u.adv));
    }
    async function relatorioLic(d0) {
      const L = L0(); if (!L) return; const linhas = []; linhasJogos(L, linhas); gravar(); M.infoCache = null; try { C.pintarHud(); } catch (e) { /* nada */ }
      const g = gravidaEu(); let tl = null;
      if (g && L.fase === 'gest') { const n = mesGest(g); if (n > (L.mesVisto | 0)) { L.mesVisto = n; const pp = par(); tl = DES.mes(n, g.sexo); const mt5 = n === 5 ? T(g.sexo === 'F' ? TX.menina : TX.menino) : pp ? pp.nome : ''; if (TX.mes[n]) linhas.unshift(t(TX.mes[n], mt5)); } }
      await C.card({ tit: t(TX.relTit, data(d0), data(hoje())), tela: tl || undefined, txt: linhas.join('\n') });
      if (L.fase === 'pos' && hoje() >= (L.fim | 0)) await fimLicenca();
    }
    async function fimLicenca() {
      const m = mt(), L = m.licenca; if (!L) return;
      (m.licencasHist = m.licencasHist || []).push({ ini: L.ini, fim: L.fim, licenca: true, nomeTxt: L.nomeTxt }); if (m.licencasHist.length > 10) m.licencasHist.shift();
      m.licenca = null; { const d = dd(); d.ultFisico = d.ultTecnico = d.ativoDia = d.dia; } gravar(); M.infoCache = null; try { C.pintarHud(true); } catch (e) { /* nada */ }
      await C.card({ tit: T(TX.licTit), tela: temBebe() ? DES.bebe(F().bebe.sexo) : undefined, txt: T(TX.licVolta) });
    }
    async function pular(n) {
      const L = L0(); if (!L || !licAtiva()) return; const d0 = hoje(), alvo = Math.min(d0 + n, alvoLic());
      if (alvo <= d0) return;
      await api.preto(true, 350); andarAte(alvo); await api.preto(false, 350);
      await relatorioLic(d0);
    }
    const lic = {
      ativa: () => licAtiva(),
      pendente: () => { const L = L0(); return !!(L && hoje() >= (L.fim | 0)); },
      fecharVolta: async () => { if (L0() && hoje() >= (L0().fim | 0)) await fimLicenca(); },
      pularSemana: () => pular(7), anuncioMes: () => pular(30),
      hud() {
        const L = L0(); if (!L || !licAtiva()) return null; const g = gravidaEu(), b = F().bebe;
        const linha = L.fase === 'gest' ? t(TX.licLinhaG, data(L.parto)) : t(TX.licLinhaP, data(L.fim));
        const fis = L.fase === 'gest' && g ? t(TX.licMesN, mesGest(g)) : b ? t(TX.licComBebe, b.nome) : '';
        return { linha, fisio: fis, fez: true, curto: T(TX.licTit), semana: T(TX.licSem), semanaC: T(TX.licSemC), mes: T(TX.licMes), mesC: T(TX.licMesC) };
      },
    };
    const LIC_FORA = { ct: 1, estadio: 1, academia: 1, lazer: 1, quadra: 1, campo: 1, fisio: 1 };
    const licFora = (k) => !!(licAtiva() && LIC_FORA[k]);

    // ================================================================= OS DESEJOS (quem mora junto grávida pede pelo celular)
    // (8.1.2) fora do Brasil, o desejo é um prato do cardápio de lá (comidasMetro.js), no restaurante com o nome de lá (paisMetro.js)
    const PRATO_FORA = { lasanha: 'tagliatelle', tiramisu: 'tiramisu', xtudo: 'duplo', shake: 'shake', batata: 'batata' };
    const nomeRest = (v) => (M.pais ? M.pais.nomes(NOME_REST[v]) : NOME_REST[v]);
    const nomeDes = (D) => { const P = M.pais && M.pais.atual(), n = P && P.fora && PRATO_FORA[D.k] && M.comidas ? M.comidas.nomeDe(P.pais, D.v, PRATO_FORA[D.k]) : null; return n ? n + ' (' + nomeRest(D.v) + ')' : T(D.nome); };
    const nomeLugar = (D) => (D.p === 'rest' ? nomeRest(D.v) : C.nomePonto ? C.nomePonto(D.p) : D.p);
    function novoDesejo() {
      const f = F(), g = gravidaPar(); if (!g) return; const p = parDe(g.par);
      const ult = f.desejo ? f.desejo.i : -1; let i = Math.floor(Math.random() * DESEJOS.length); if (i === ult) i = (i + 1) % DESEJOS.length;
      const D = DESEJOS[i]; f.desejo = { i, dia: hoje(), ate: hoje() + 1, comprado: false };
      try { api.mensagemCelular(p.nome, t(pk(TX.dMsg), nomeDes(D)), t(TX.dOnde, nomeLugar(D))); } catch (e) { /* sem celular */ }
      gravar();
    }
    function lugarDoDesejo() { const f = F(), De = f.desejo; if (!De || De.comprado) return null; const D = DESEJOS[De.i]; if (!D) return null; const nome = LUGAR_DE[D.p]; if (M.lugar !== nome) return null; if (D.p === 'rest' && M.restVar && M.restVar !== D.v) return null; return D; }
    async function ofertaDesejo(D) {
      const f = F(), g = gravidaPar(); if (!g) return; const p = parDe(g.par);
      const r = await C.card({ tit: t(TX.dTit, p.nome), txt: t(TX.dComprar, nomeDes(D), p.nome, mil(D.preco)), ops: [{ t: T(TX.dSim), sub: t(TX.preco, mil(D.preco)), pri: true }, { t: T(TX.dNao) }] });
      if (r !== 0) return;
      if (!C.pagar(D.preco)) { await C.avisoCard(T(TX.dSemDin), t(TX.dTit, p.nome)); return; }
      f.desejo.comprado = true; gravar(); await C.avisoCard(T(TX.dLevando), t(TX.dTit, p.nome));
    }
    async function entregarDesejo(p) {   // em casa: ela agradece (o balão e os corações)
      const k = K(), f = F(); if (!k || !f.desejo) return; const A = k.PA();
      somar(p.id, 3); f.desejo = null; f.desejoProx = hoje() + 2 + Math.floor(Math.random() * 3); gravar();
      const j = k.J(); if (A && j && !A.deitado) { try { const q = k.livre(j.x + Math.cos(-j.yaw) * 0.9, j.z + Math.sin(-j.yaw) * 0.9); await k.trazerPar(q.x, q.z, 1.5); A.yaw = A.yawAlvo = yawPara(j.x - A.x, j.z - A.z); j.yaw = j.yawAlvo = yawPara(A.x - j.x, A.z - j.z); } catch (e) { /* fica onde está */ } }   // (ela vem buscar)
      if (A) for (let i = 0; i < 6; i++) k.emitir('coracao', A.x + rnd(-0.3, 0.3), 1.7, A.z + rnd(-0.3, 0.3), { s: rnd(0.12, 0.2), vy: rnd(0.3, 0.5), v: 2 });
      await falar('mtPar', t(pk(TX.dObrigado))); calar();
      try { const cp = k.CP(); if (cp && cp.prender) cp.prender(false); } catch (e) { /* nada */ }
    }
    async function desejoPerdido(p) {
      const f = F(), De = f.desejo; if (!De) return; const D = DESEJOS[De.i];
      somar(p.id, -3); f.desejo = null; f.desejoProx = hoje() + 2 + Math.floor(Math.random() * 2); gravar();
      await falar('mtPar', t(pk(TX.dPerdeu), D ? nomeDes(D) : '')); calar();
    }

    // ================================================================= O BERÇO (montado com a casa: metropole construirCasa chama montarCasa)
    function bercoVisivel() { const f = F(), g = f.gravidez; return !!(f.bebe || (f.adocao && f.adocao.chega) || (g && g.conhecida != null && diasDe(g) >= 150)); }
    function lugarBerco(B) {   // um ponto livre perto da cama (com folga para chegar dos dois lados), longe da porta e das ações
      const R = B.R, cb = R.mtCamaJog, L = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1 }, col = R.col || [], ac = R.mtAcoes || [], sai = R.saida || R.entrada || { x: 0, z: 99 };
      const W = 0.6, D = 1.02, folga = 0.5;
      const livre = (x, z, w, d) => x - w / 2 > L.x0 + 0.08 && x + w / 2 < L.x1 - 0.08 && z - d / 2 > L.z0 + 0.08 && z + d / 2 < L.z1 - 0.08 && !col.some((c) => x + w / 2 > c.x0 && x - w / 2 < c.x1 && z + d / 2 > c.z0 && z - d / 2 < c.z1);
      const cx = cb ? (cb.xc != null ? cb.xc : cb.x) : (L.x0 + L.x1) / 2, cz = cb ? cb.z - 0.9 : (L.z0 + L.z1) / 2; let best = null, bs = 1e9;
      for (let dx = -3.4; dx <= 3.4; dx += 0.2) for (let dz = -2.6; dz <= 3.2; dz += 0.2) for (const rot of [0, 1]) {
        const x = cx + dx, z = cz + dz, w = rot ? D : W, d = rot ? W : D;
        if (!livre(x, z, w + folga * 2, d) || !livre(x, z, w, d + folga * 2)) continue;   // (a folga em volta, sem móvel e sem parede)
        if (Math.hypot(x - sai.x, z - sai.z) < 1.8) continue; if (R.mtGatoXZ && Math.hypot(x - R.mtGatoXZ[0], z - R.mtGatoXZ[1]) < 1.3) continue; if (ac.some((a) => Math.hypot(a.x - x, a.z - z) < (a.r || 1) * 0.8)) continue;   // (8.0.58) longe do canto do gato e do bicho adotado (eventosRua.js)
        const sc = Math.hypot(dx, dz) + (rot ? 0.05 : 0); if (sc < bs) { bs = sc; best = { x, z, rot }; }
      }
      return best;
    }
    function montarCasa(B, CV) {
      if (!B || !B.R || !bercoVisivel()) return;
      const q = lugarBerco(B); if (!q) return;
      const f = F(), b = f.bebe, sexo = b ? b.sexo : (f.gravidez && f.gravidez.sexo) || (f.adocao && f.adocao.sexo) || null;
      const g = new api.Geo(), MAD = '#e8dcc8', MAD2 = '#c8b090', yaw = q.rot ? Math.PI / 2 : 0;
      // o berço de balanço (ao longo do z local): os dois arcos no chão, os pés, a caixa de grades, o colchão e o mobile
      for (const sx of [-0.27, 0.27]) { g.box(0.06, 0.06, 1.02, MAD2, sx, 0.0, 0); g.box(0.06, 0.06, 0.8, MAD2, sx, 0.05, 0); g.box(0.06, 0.38, 0.06, MAD, sx, 0.08, -0.42); g.box(0.06, 0.38, 0.06, MAD, sx, 0.08, 0.42); }
      const cesto = new api.Geo();
      cesto.box(0.56, 0.05, 0.9, MAD, 0, 0.0, 0); for (const sx of [-0.27, 0.27]) for (let i = 0; i < 9; i++) cesto.box(0.03, 0.42, 0.03, '#f6f2e8', sx, 0.04, -0.4 + i * 0.1);
      for (const sz of [-0.44, 0.44]) { cesto.box(0.58, 0.5, 0.04, MAD, 0, 0.0, sz); cesto.box(0.6, 0.04, 0.06, MAD2, 0, 0.5, sz); } for (const sx of [-0.27, 0.27]) cesto.box(0.05, 0.04, 0.92, MAD2, sx, 0.44, 0);
      cesto.box(0.5, 0.07, 0.84, '#f6f4ee', 0, 0.05, 0); cesto.box(0.46, 0.02, 0.5, COR_MANTA[sexo] || '#f2e6a0', 0, 0.12, 0.12);
      cesto.box(0.03, 0.7, 0.03, MAD2, 0, 0.5, -0.44); cesto.box(0.03, 0.03, 0.4, MAD2, 0, 1.18, -0.26); for (let i = 0; i < 4; i++) cesto.box(0.07, 0.07, 0.07, ['#f2c230', '#e86a9a', '#8ec8f0', '#5af27a'][i], -0.12 + (i % 2) * 0.24, 0.98, -0.06 - Math.floor(i / 2) * 0.22);   // o mobile
      const base = g.malha(api.MAT), mc = cesto.malha(api.MAT), raiz = new THREE.Group();
      mc.position.y = 0.32; raiz.add(base); raiz.add(mc); raiz.position.set(q.x, 0, q.z); raiz.rotation.y = yaw; B.grupo.add(raiz);
      B.bloq(q.x, q.z, q.rot ? 1.04 : 0.62, q.rot ? 0.62 : 1.04);
      const Bc = { x: q.x, z: q.z, rot: q.rot, raiz, cesto: mc, bebe: null, t: 0, bal: 0 };
      B.R.famBerco = Bc; mostrarBercoBebe(Bc);
      // o ponto de ação: do lado comprido mais aberto
      const lado = q.rot ? [[0, 0.85], [0, -0.85]] : [[0.75, 0], [-0.75, 0]], col = B.R.col || [], L = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1 };
      const ok = (x, z) => x > L.x0 + 0.3 && x < L.x1 - 0.3 && z > L.z0 + 0.3 && z < L.z1 - 0.3 && !col.some((c) => x > c.x0 - 0.2 && x < c.x1 + 0.2 && z > c.z0 - 0.2 && z < c.z1 + 0.2);
      const pa = lado.map(([dx, dz]) => ({ x: q.x + dx, z: q.z + dz })).find((p2) => ok(p2.x, p2.z)) || { x: q.x + lado[0][0], z: q.z + lado[0][1] };
      Bc.ax = pa.x; Bc.az = pa.z;
      B.ac(pa.x, pa.z, 0.95, () => (F().bebe ? T(TX.bBerco) + ': ' + F().bebe.nome : T(TX.bBerco)), acaoBerco);
    }
    function mostrarBercoBebe(Bc) {
      const b = bebeAqui(); if (!Bc || !Bc.cesto) return;
      if (Bc.bebe) { Bc.cesto.remove(Bc.bebe); try { Bc.bebe.geometry.dispose(); } catch (e) { /* nada */ } Bc.bebe = null; }
      if (!b) return; const mm = meshBebe(b.sexo, b.pele || peleBebe()); mm.rotation.y = -Math.PI / 2; mm.position.set(0, 0.13, -0.08); Bc.cesto.add(mm); Bc.bebe = mm;
    }
    const bercoAqui = () => { const R = S().dentro; return R && R.famBerco ? R.famBerco : null; };
    async function acaoBerco() {
      const f = F(), b = bebeAqui(); if (!b && f.bebe) { await C.avisoCard(t(TX.bGuarda, f.bebe.nome, comQuem(f.bebe), 7 - ((hoje() - (f.bebe.guarda | 0)) % 7)), f.bebe.nome); return; }   // (8.1.8)
      if (!b) { await C.avisoCard(T(TX.bTxtV), T(TX.bBerco)); return; }
      const r = await C.card({ tit: b.nome, tela: DES.bebe(b.sexo), txt: t(TX.bTxt, b.nome), ops: [{ t: T(TX.bColo), pri: true }, { t: T(TX.bBalanca) }, { t: T(TX.bDeixa) }] });
      if (r === 0) await cenaColo(); else if (r === 1) await cenaBalanca();
    }
    const umaVez = (k2) => { const f = F(); f.vez = f.vez || {}; if (f.vez[k2] === hoje()) return false; f.vez[k2] = hoje(); return true; };
    async function cenaColo() {
      const k = K(), Bc = bercoAqui(), b = bebeAqui(), j = S().jog; if (!k || !Bc || !b || !j) return;
      const antes = { x: j.x, z: j.z, yaw: j.yaw }, p = par();
      await k.cena(async () => {
        await api.preto(true, 260); k.dePe(j, Bc.ax, Bc.az, yawPara(Bc.x - Bc.ax, Bc.z - Bc.az), POSE.colo);
        if (Bc.bebe) Bc.bebe.visible = false; noColo(j, b.sexo, b.pele || peleBebe());
        const dx = Bc.ax - Bc.x, dz = Bc.az - Bc.z, n = Math.hypot(dx, dz) || 1; k.cam(Bc.x - dx / n * 0.9 - dz / n * 0.7, 1.7, Bc.z - dz / n * 0.9 + dx / n * 0.7, Bc.ax, 1.1, Bc.az);   // (do outro lado do berço: o rosto e o bebê no colo)
        await esperar(80); await api.preto(false, 300);
        leg(t(pk(TX.bColoL), b.nome)); for (let i = 0; i < 5; i++) k.emitir('coracao', j.x + rnd(-0.25, 0.25), 1.6, j.z + rnd(-0.25, 0.25), { s: rnd(0.1, 0.16), vy: 0.35, v: 2 });
        await esperar(3400); leg('');
        const A = p && k.parAqui && k.parAqui() ? k.PA() : null; if (A && Math.random() < 0.6) { const ln = t(pk(FALA_BEBE), b.nome); try { api.balao(A, p.nome, ln, { gesto: true }); } catch (e) { /* nada */ } await esperar(1800); }
      });
      try { await api.preto(true, 220); tirarColo(j); if (Bc.bebe) Bc.bebe.visible = true; k.dePe(j, antes.x, antes.z, antes.yaw); await api.preto(false, 220); } catch (e) { /* nada */ }
      if (p && umaVez('colo')) somar(p.id, 2); gravar();
    }
    async function cenaBalanca() {
      const k = K(), Bc = bercoAqui(), b = bebeAqui(), j = S().jog; if (!k || !Bc || !b || !j) return;
      const antes = { x: j.x, z: j.z, yaw: j.yaw }, p = par();
      await k.cena(async () => {
        await api.preto(true, 260); k.dePe(j, Bc.ax, Bc.az, yawPara(Bc.x - Bc.ax, Bc.z - Bc.az), POSE.balanca);
        const dx = Bc.ax - Bc.x, dz = Bc.az - Bc.z, n = Math.hypot(dx, dz) || 1; k.cam(Bc.x - dz / n * 1.9 + dx / n * 0.7, 1.6, Bc.z + dx / n * 1.9 + dz / n * 0.7, Bc.x, 0.6, Bc.z);
        await esperar(80); await api.preto(false, 300);
        Bc.bal = 4.2; leg(t(TX.bBalL, b.nome)); await esperar(4200); leg('');
      });
      Bc.bal = 0; if (Bc.raiz) Bc.raiz.rotation.x = Bc.raiz.rotation.z = 0;
      try { await api.preto(true, 220); k.dePe(j, antes.x, antes.z, antes.yaw); await api.preto(false, 220); } catch (e) { /* nada */ }
      if (p && umaVez('balanca')) somar(p.id, 1); gravar();
    }

    // ================================================================= O QUE ACONTECE SOZINHO (em casa, no mapa e a cada quadro)
    const V = { casaT: 0, entrada: 0, desejoVez: '', rodando: false };
    const FX = { anim: [], temp: [] };
    async function rodar(fn) {   // uma cena que começa sozinha (como as ações do metropole: segura o M.ocupado e devolve o direcional)
      if (V.rodando || M.ocupado) return; V.rodando = true;
      try { if (C.acao) await C.acao(fn)(); else { M.ocupado = true; try { await fn(); } finally { M.ocupado = false; } } } catch (e) { console.warn('[Família]', e); } finally { V.rodando = false; }
    }
    // em casa, com quem mora junto em casa: o anúncio, contar para ele, o pedido de adoção, o bebê que chega, o desejo
    function eventoCasa() {
      const f = F(), p = par(), k = K(); if (!p || !parOk(p) || !k || !k.parAqui || !k.parAqui()) return null;
      const g = f.gravidez;
      if (g && g.quem === 'par' && g.par === p.id && g.conhecida == null && hoje() >= (g.anuncio | 0)) return () => cenaAnuncio(p);
      if (g && g.quem === 'eu' && g.conhecida != null && !g.contou && (f.casado || f.noivo)) return () => cenaContar(p);
      if (f.adocao && f.adocao.pedir && hoje() >= f.adocao.pedir && !f.adocao.chega) return () => cenaPedeAdocao(p);
      if (f.adocao && f.adocao.chega && hoje() >= f.adocao.chega) return () => cenaChegaAdocao(p);
      if (f.desejo && f.desejo.comprado) return () => entregarDesejo(p);
      if (f.desejo && !f.desejo.comprado && hoje() > (f.desejo.ate | 0)) return () => desejoPerdido(p);
      return null;
    }
    function tick(dt) {
      for (const fn of FX.anim) { try { fn(dt); } catch (e) { /* nada */ } }
      const s = S(); if (!s || !s.dados) return;
      // a barriga de quem joga (a jogadora grávida) e o berço balançando
      try { if (s.jog && s.jog.m) { const gE = gravidaEu(); if (gE || s.jog.m.corpo._barM) barriga(s.jog, null); } } catch (e) { /* nada */ }
      const Bc = bercoAqui(); if (Bc && Bc.raiz) { if (Bc.bal > 0) { Bc.bal -= dt; Bc.t += dt; const a = Math.sin(Bc.t * 3.2) * 0.09 * Math.min(1, Bc.bal); if (Bc.rot) Bc.raiz.rotation.x = a; else Bc.raiz.rotation.z = a; } }
      if (M.ocupado || V.rodando || s.modo !== 'livre' || document.getElementById('mtCard')) return;
      // o desejo: a mensagem do celular (entre 9h e 21h, em qualquer lugar)
      const f = F(), gp = gravidaPar();
      if (gp && !f.desejo && hoje() >= (f.desejoProx | 0) && dd().hora >= 9 && dd().hora < 21 && hoje() < (gp.parto | 0) - 4) { novoDesejo(); return; }
      if (!gp && f.desejo) { f.desejo = null; gravar(); }
      // no lugar do desejo: a compra (uma oferta por entrada)
      const D = lugarDoDesejo(); if (D && V.desejoVez !== M.lugar + '|' + V.entrada) { V.desejoVez = M.lugar + '|' + V.entrada; rodar(() => ofertaDesejo(D)); return; }
      // em casa: espera 2,5 s depois de entrar (a casa assenta e quem mora junto já está lá)
      if (casa()) { V.casaT += dt; if (V.casaT > 2.5 && !M.selCena) { const ev = eventoCasa(); if (ev) { V.casaT = -4; rodar(ev); } } }
    }
    function entrou(nome) { V.entrada++; V.casaT = 0; }
    function saiu() { FX.anim.length = 0; }
    // no mapa (eventosDoMapa do metropole.js, com o M.ocupado): o parto, o casamento, os sintomas, a imprensa, a volta da licença
    async function eventoMapa(I) {
      const f = F(), d = dd(), m = mt();
      // quem deixou de morar junto: o noivado e o casamento marcado acabam (o filho continua)
      if ((f.noivo || (f.casamento && !f.casamento.feito)) && m.parceiro !== ((f.noivo && f.noivo.par) || (f.casamento && f.casamento.par))) { f.noivo = null; f.casamento = null; f.anel = null; gravar(); }
      if (f.adocao && m.parceiro !== f.adocao.par) { f.adocao = null; gravar(); }
      const jogoHoje = !!(I && I.jogo && I.jogo.dia === d.dia && !I.jogo.fora && d.hora < I.jogo.h + 2.5);
      const g = f.gravidez;
      if (g && hoje() >= (g.parto | 0) && !jogoHoje) { await cenaParto(); return true; }
      if (casamentoAgora() && !jogoHoje) { const r = await C.card({ tit: T(TX.cTit), tela: DES.casamento(), txt: T(TX.cHoje), ops: [{ t: T(TX.cIr), pri: true }] }); if (r === 0) { await rodarCasamento(); return true; } }
      if (f.casamento && !f.casamento.feito && hoje() > (f.casamento.dia | 0) + 40) { f.casamento.dia = proximasFerias(); gravar(); }   // (as férias passaram sem dar: fica para as próximas)
      if (g && g.quem === 'eu' && g.conhecida == null && diasDe(g) >= SINTOMA && f.sintoma !== hoje() && d.hora >= 7) {
        f.sintoma = hoje(); gravar();
        const r = await C.card({ tit: T(TX.sTit), txt: T(pk(TX.sTxt)), ops: [{ t: T(TX.sIr), pri: true }, { t: T(TX.sDepois) }] });
        if (r === 0) { await cenaDescoberta(); return true; }
        return true;
      }
      if (lic.pendente()) { await lic.fecharVolta(); return true; }
      if (f.imp && hoje() >= (f.imp.dia | 0) && d.hora >= 8) { const e = f.imp; f.imp = null; gravar(); await imprensa(e.k); return true; }
      if (f.adocao && f.adocao.chega && hoje() === f.adocao.chega - 1 && !f.adocao.msg) { f.adocao.msg = true; gravar(); try { const p = par(); await api.mensagemCelular(p ? p.nome : '', T(TX.aMsg)); } catch (e) { /* nada */ } return true; }
      return false;
    }
    async function imprensa(k) {
      const r = await C.card({ tit: T(TX.iTit), txt: T(k === 'casa' ? TX.iTxtC : TX.iTxtB), ops: [{ t: T(TX.iAtender), pri: true }, { t: T(TX.iFugir) }] });
      if (r !== 0) { esp('tranquilo', -2, 'fugiu da imprensa'); gravar(); await C.avisoCard(T(TX.iFugiu), T(TX.iTit)); return; }
      const sb = SB(); if (!sb || !sb.entrevistaExtra) return;
      const ids = k === 'casa' ? ['fam_casa1', 'fam_casa2'] : ['fam_bebe1', 'fam_bebe2'];
      try { await api.preto(true, 400); await C.fechar(); await sb.entrevistaExtra(SITS, ids, 'zonaMista'); } catch (e) { console.warn('[Família] entrevista:', e); }
      try { C.passar(0.5); } catch (e) { /* nada */ } gravar(); M.ocupado = false; try { await C.abrirMapa(); } catch (e) { /* nada */ } M.ocupado = true;
    }
    // as falas soltas de quem mora junto (o balão em casa: casaPar.js pergunta antes das falas de sempre)
    function falaPar(id) {
      const f = F(), g = f.gravidez;
      if (g && g.quem === 'par' && g.par === id && g.conhecida != null && Math.random() < 0.45) return fmt(T(pk(FALA_GRAVIDA)));
      if (bebeAqui() && Math.random() < 0.4) return t(pk(FALA_BEBE), f.bebe.nome);
      return '';
    }
    // o painel do desenvolvedor e os testes
    const dev = {
      noivar: () => { const p = par(); if (!p) return false; F().anel = F().anel || { i: 1, dia: hoje() }; F().noivo = { dia: hoje(), par: p.id }; gravar(); return true; },
      casarHoje: (pac) => { const p = par(); if (!p) return false; const f = F(); f.noivo = f.noivo || { dia: hoje(), par: p.id }; f.casamento = { dia: hoje(), pac: pac | 0, par: p.id, feito: false, conv: [] }; gravar(); return true; },
      engravidar: (diasAtras) => { const p = par(); if (!p) return false; const conc = hoje() - (diasAtras | 0); F().gravidez = { quem: fem() ? 'eu' : 'par', par: p.id, conc, anuncio: conc + 25, conhecida: null, sexo: Math.random() < 0.5 ? 'F' : 'M', parto: conc + GESTACAO }; gravar(); return true; },
      adocao: () => { const p = par(); if (!p) return false; F().adocao = { pedir: hoje(), par: p.id }; gravar(); return true; },
    };
    return { joalheria, aoConversar, namorou, semTrab, naoVai, naoVaiTxt, barriga, montarCasa, tick, entrou, saiu, eventoMapa, consultaHosp, falaPar, licFora, lic, licAtiva, casamentoAgora, gravidaPar, gravidaEu,
      _POSE: POSE, _cena: { doisPontos, achaCam, camDupla },   // (8.1.8) a câmera e os lugares da conversa em casa (relacoes.js)
      _fns: { cenaPedido, planejar, rodarCasamento, defCasamento, cenaAnuncio, cenaContar, cenaPedeAdocao, cenaChegaAdocao, cenaDescoberta, cenaParto, escolherNome, cenaColo, cenaBalanca, novoDesejo, ofertaDesejo, proximasFerias, F, dev, POSE, noColo }, TX };
  }

  window.FutebolJS.registrarFase({ id: 'familia', nome: 'A família: casamento, gravidez, adoção e o bebê', nucleoMinimo: '8.0.58', iniciar: async () => {}, criar, _tx: TX });
})();
