/* =====================================================================
   FUTEBOL JS · selecao.js · (8.0.33, pedido do Herick) A SELEÇÃO NO MODO HISTÓRIA (a lógica; as cenas ficam no selecaoMetro.js)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'selecao' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem cria é o serieb.js (criar: SEL = criar({ ...as peças de lá })), depois do selecoes.js (as 48 seleções, o motor das copas e o
     calendário). O metropole.js chega aqui pelo serieb (metro.selecao()) e o selecaoMetro.js mostra os cartões e a cena.
   - O MODO HISTÓRIA É A SELEÇÃO BRASILEIRA (PAIS). O modo carreira (depois) vai escolher qualquer uma: tudo aqui recebe a chave.
   - O CALENDÁRIO (selecoes.js: janelas): as datas FIFA (março, setembro, outubro e novembro; junho nos anos sem torneio), 2 jogos em
     cada (num dia sem jogo do clube: segunda, quarta, sexta ou domingo), a Copa América (junho dos anos como 2028), as eliminatórias
     (18 rodadas, as 10 da América do Sul) e a Copa do Mundo de 4 em 4 anos (junho dos anos como 2030), num país sorteado entre os
     que têm campeonato no jogo (sedes[ano], sorteada quando o ciclo começa e mostrada nos avisos).
   - CADA JANELA (jan[id]): o AVISO (uns 5 dias antes: "vai ter convocação no dia X"), a CONVOCAÇÃO (no dia: a cena na sala, pela TV,
     com quem mora junto ou sozinho) e os JOGOS (no dia de cada um: jogar de verdade ou simular). Para a Copa do Mundo e a Copa América
     a convocação é a LISTA FINAL (20 de maio) e pesa quem foi bem nos amistosos e nas eliminatórias (notas na seleção).
   - A CHANCE (avaliar): as habilidades da posição dele (de 1 a 10), a forma (a média das notas dos últimos 8 jogos), o clube (as estrelas,
     a liga), a popularidade e a média na seleção. Lesionado não é convocado. Com a nota média 7+ nos jogos da seleção, a lista final é
     quase certa; sem nenhuma convocação antes, ela é bem mais difícil.
   - A LISTA (26: 3 goleiros, 9 defensores, 7 meio-campistas, 7 atacantes): o grupo fixo de 40 nomes da seleção (o elenco do motor e mais
     22, gerados uma vez e salvos em pool), os melhores de cada posição com um sorteio de forma; convocado: ele entra no lugar do último
     da posição dele.
   - OS JOGOS: amistosos e eliminatórias contam para a média; nos torneios o motor das copas roda a tabela inteira (os outros jogos
     simulados) e ele joga os da seleção. O jogo que passou sem ele estar no mapa é simulado com ele em campo. Quem não foi convocado
     não joga, mas a tabela anda (as eliminatórias, a Copa e o campeão).
   - AS ENTREVISTAS (SITS, no imprensa.js por addSits): convocado vai à TV (o estúdio, o evento grande); cortado fala na zona mista.
     As 4 respostas de sempre (humilde, tranquilo, problemático, boçal) mexem nos espectros, na confiança e na popularidade
     (aplicarImprensa do serieb.js).
   - (8.0.39) Na Copa do Mundo o jogo de verdade tem a abertura e a festa próprias (jogar passa mundial: true para a partida do serieb.js).
   - O QUE SALVA (historia.cidade.pro.selecao): { v, pais, desde, jan: { id: { conv, cena, aviso, lista, jogos, reacao, entrevista } },
     sedes: { ano: chave }, elim: { anoCopa: as eliminatórias }, tor: { ano: { formato, sede, S, fim } }, pool, conv, jogos, gols,
     somaNota, hist (os últimos 40 jogos), titulos, num }.
   - (9.7.0, pedido do Herick) QUEM NÃO PODE JOGAR, NÃO JOGA: lesionado, preso ou de licença-maternidade (C.foraEm, o lesaoNoDia do serieb.js) e suspenso
     (s.susp e s.ama, no save: o vermelho e os amarelos na seleção valem só na seleção). Se ele não pode em nenhum dos jogos da janela (ou nos 3
     primeiros do torneio), é CORTADO (x.cortado) antes de se apresentar; se é um jogo só, a seleção joga sem ele (o cartão 'jogoFora'). A lesão no jogo da
     seleção vai para o departamento médico do clube, como a do clube (res.lesao, tratada no selecaoMetro.js).
   - (9.9.0, pedido do Herick) CADA CONTINENTE TEM AS SUAS ELIMINATÓRIAS (selecoesMais.js), a EUROCOPA e a COPA OURO. O calendário vem de SM.janelas(ano, confederação dele). O estado fica em
     s.el: 'c2030' (as eliminatórias da Copa: { UEFA, CAF... }), 'e2028' (as da Eurocopa), 'r2030' (quem passou direto e a repescagem) e 'q2030' (as 48 da Copa). As sul-americanas continuam no
     s.elim. As dos outros continentes são simuladas de uma vez, em janeiro do ano da Copa. Quem não se classifica não joga a Copa (a janela vira amistoso) e quem cai na repescagem joga em março.
     Quem chega num save no meio do ciclo encontra as rodadas que já passaram simuladas. A Copa de 2026 tem as 48 de sempre: quem escolhe uma seleção fora delas só vai à de 2030.
   - (9.7.0) As FÉRIAS de junho esperam a data FIFA (ocupado). Seleção de fora da América do Sul não disputa as eliminatórias de lá nem a Copa América.
   DESEMPENHO: nada roda por quadro; atualizar() só conta quando o metropole pinta o HUD do mapa (e para cedo quando não há o que fazer).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const S_ = (id, quando, q, r) => ({ id, quando, q, r });
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = (v) => Math.round(v * 10) / 10;
  const PAIS = 'sel_bra';

  // ------------------------------------------------------------------ AS PERGUNTAS (humilde, tranquilo, problemático, boçal)
  const SITS = [
    S_('sel_c1', 'sel_conv', X('Convocado para a seleção! Como foi ouvir o seu nome na TV?', 'Called up to the national team! How did it feel to hear your name on TV?', '¡Convocado a la selección! ¿Qué sentiste al oír tu nombre en la tele?', 'Convocato in nazionale! Com’è stato sentire il tuo nome in TV?', 'Appelé en sélection ! Ça fait quoi d’entendre son nom à la télé ?'), [
      X('Eu chorei, confesso. É o sonho de qualquer menino que jogou na rua.|Eu chorei, confesso. É o sonho de qualquer menina que jogou na rua.', 'I cried, I admit it. It’s the dream of every kid who played in the street.|I cried, I admit it. It’s the dream of every kid who played in the street.', 'Lloré, lo confieso. Es el sueño de cualquier chico que jugó en la calle.|Lloré, lo confieso. Es el sueño de cualquier chica que jugó en la calle.', 'Ho pianto, lo confesso. È il sogno di ogni ragazzino che ha giocato in strada.|Ho pianto, lo confesso. È il sogno di ogni ragazzina che ha giocato in strada.', 'J’ai pleuré, je l’avoue. C’est le rêve de tout gamin qui a joué dans la rue.|J’ai pleuré, je l’avoue. C’est le rêve de toute gamine qui a joué dans la rue.'),
      X('Uma alegria enorme. Agora é trabalhar para merecer a camisa.', 'Huge joy. Now it’s about working to deserve the shirt.', 'Una alegría enorme. Ahora a trabajar para merecer la camiseta.', 'Una gioia enorme. Ora bisogna lavorare per meritare la maglia.', 'Une joie immense. Maintenant, il faut travailler pour mériter le maillot.'),
      X('Demorou. Tinha gente na lista que não joga metade do que eu jogo.', 'It took long enough. Some people on the list don’t play half as well as I do.', 'Tardaron. Había gente en la lista que no juega ni la mitad que yo.', 'Ci hanno messo un po’. Nella lista c’era gente che non gioca la metà di me.', 'Ça a pris du temps. Il y avait des gens sur la liste qui ne jouent pas la moitié de ce que je joue.'),
      X('Normal. Eu já sabia. Só liguei a TV para ver a cara dos outros.', 'Normal. I already knew. I only turned on the TV to see the others’ faces.', 'Normal. Ya lo sabía. Prendí la tele solo para ver la cara de los demás.', 'Normale. Lo sapevo già. Ho acceso la TV solo per vedere la faccia degli altri.', 'Normal. Je le savais déjà. J’ai allumé la télé juste pour voir la tête des autres.')]),
    S_('sel_c2', 'sel_conv', X('Você chega numa seleção cheia de nomes grandes. Qual é o seu lugar nela?', 'You join a national team full of big names. Where do you fit in?', 'Llegas a una selección llena de nombres grandes. ¿Cuál es tu lugar?', 'Arrivi in una nazionale piena di grandi nomi. Qual è il tuo posto?', 'Tu arrives dans une sélection pleine de grands noms. Quelle est ta place ?'), [
      X('Aprender com eles. Se eu tiver um minuto, vou dar tudo nesse minuto.', 'Learning from them. If I get one minute, I’ll give everything in that minute.', 'Aprender de ellos. Si tengo un minuto, voy a dar todo en ese minuto.', 'Imparare da loro. Se avrò un minuto, darò tutto in quel minuto.', 'Apprendre d’eux. Si j’ai une minute, je donnerai tout dans cette minute.'),
      X('O técnico decide. Eu chego para somar e treinar bem todo dia.', 'The coach decides. I’m here to add and train well every day.', 'El técnico decide. Llego para sumar y entrenar bien todos los días.', 'Decide il mister. Io arrivo per dare una mano e allenarmi bene ogni giorno.', 'C’est l’entraîneur qui décide. Je viens apporter et bien m’entraîner chaque jour.'),
      X('Nome grande não ganha jogo. Eu vim para ser titular, não para fazer número.|Nome grande não ganha jogo. Eu vim para ser titular, não para fazer número.', 'Big names don’t win games. I came to start, not to fill a spot.|Big names don’t win games. I came to start, not to fill a spot.', 'Los nombres no ganan partidos. Vine a ser titular, no a hacer número.|Los nombres no ganan partidos. Vine a ser titular, no a hacer número.', 'I nomi non vincono le partite. Sono venuto per giocare titolare, non per fare numero.|I nomi non vincono le partite. Sono venuta per giocare titolare, non per fare numero.', 'Les grands noms ne gagnent pas les matchs. Je suis venu pour être titulaire, pas pour faire le nombre.|Les grands noms ne gagnent pas les matchs. Je suis venue pour être titulaire, pas pour faire le nombre.'),
      X('O meu lugar? Na capa do álbum de figurinhas, claro.', 'My place? On the cover of the sticker album, of course.', '¿Mi lugar? En la tapa del álbum de figuritas, claro.', 'Il mio posto? In copertina dell’album delle figurine, ovvio.', 'Ma place ? Sur la couverture de l’album Panini, évidemment.')]),
    S_('sel_c3', 'sel_conv', X('O que você vai dizer para quem duvidou de você?', 'What do you have to say to those who doubted you?', '¿Qué les dices a los que dudaron de ti?', 'Cosa dici a chi ha dubitato di te?', 'Que dis-tu à ceux qui ont douté de toi ?'), [
      X('Nada. Agradeço a quem acreditou: a família, o clube e a torcida.', 'Nothing. I thank those who believed: my family, the club and the fans.', 'Nada. Agradezco a los que creyeron: la familia, el club y la hinchada.', 'Niente. Ringrazio chi ci ha creduto: la famiglia, il club e i tifosi.', 'Rien. Je remercie ceux qui ont cru en moi : la famille, le club et les supporters.'),
      X('Cada um tem a sua opinião. Eu respondo jogando.', 'Everyone’s entitled to an opinion. I answer by playing.', 'Cada uno tiene su opinión. Yo respondo jugando.', 'Ognuno ha la sua opinione. Io rispondo giocando.', 'Chacun son avis. Moi, je réponds sur le terrain.'),
      X('Que eles engulam. Eu guardei o nome de todo mundo.|Que eles engulam. Eu guardei o nome de todo mundo.', 'They can swallow it. I kept everyone’s name.|They can swallow it. I kept everyone’s name.', 'Que se lo traguen. Guardé el nombre de todos.|Que se lo traguen. Guardé el nombre de todos.', 'Che se lo ingoino. Mi sono segnato il nome di tutti.|Che se lo ingoino. Mi sono segnata il nome di tutti.', 'Qu’ils avalent ça. J’ai gardé le nom de tout le monde.|Qu’ils avalent ça. J’ai gardé le nom de tout le monde.'),
      X('Mando um autógrafo para cada um. Com dedicatória.', 'I’ll send each of them an autograph. With a dedication.', 'Les mando un autógrafo a cada uno. Con dedicatoria.', 'Mando un autografo a ognuno. Con dedica.', 'J’envoie un autographe à chacun. Avec dédicace.')]),
    S_('sel_c4', 'sel_conv', X('Qual é o recado para o técnico da seleção depois dessa chance?', 'What’s your message for the national team coach after this chance?', '¿Qué mensaje le dejas al técnico de la selección tras esta oportunidad?', 'Che messaggio mandi al ct dopo questa occasione?', 'Quel message pour le sélectionneur après cette chance ?'), [
      X('Obrigado pela confiança. Vou fazer de tudo para não decepcionar.|Obrigada pela confiança. Vou fazer de tudo para não decepcionar.', 'Thank you for the trust. I’ll do everything not to let you down.|Thank you for the trust. I’ll do everything not to let you down.', 'Gracias por la confianza. Haré todo para no decepcionar.|Gracias por la confianza. Haré todo para no decepcionar.', 'Grazie per la fiducia. Farò di tutto per non deludere.|Grazie per la fiducia. Farò di tutto per non deludere.', 'Merci pour la confiance. Je vais tout faire pour ne pas décevoir.|Merci pour la confiance. Je vais tout faire pour ne pas décevoir.'),
      X('Pode contar comigo na posição que ele precisar.', 'He can count on me in whatever position he needs.', 'Puede contar conmigo en la posición que necesite.', 'Può contare su di me nel ruolo che gli serve.', 'Il peut compter sur moi au poste dont il a besoin.'),
      X('Que me coloque para jogar. Banco eu já tenho no clube.', 'Put me on the pitch. I already have a bench at my club.', 'Que me ponga a jugar. Banco ya tengo en el club.', 'Che mi faccia giocare. La panchina ce l’ho già al club.', 'Qu’il me fasse jouer. Le banc, je l’ai déjà au club.'),
      X('Professor, pode já reservar a minha cadeira no avião. Na janela.', 'Coach, you can book my plane seat already. Window seat.', 'Profe, ya puede reservarme el asiento en el avión. Ventanilla.', 'Mister, può già prenotarmi il posto in aereo. Finestrino.', 'Coach, tu peux déjà réserver mon siège dans l’avion. Côté hublot.')]),
    S_('sel_n1', 'sel_nao', X('Seu nome ficou fora da lista. O que você achou?', 'Your name wasn’t on the list. What did you think?', 'Tu nombre quedó fuera de la lista. ¿Qué te pareció?', 'Il tuo nome è rimasto fuori. Cosa ne pensi?', 'Ton nom n’était pas sur la liste. Qu’en as-tu pensé ?'), [
      X('Está no tempo certo. Eu ainda tenho muito a melhorar.', 'It’s all in good time. I still have a lot to improve.', 'Todo a su tiempo. Todavía tengo mucho que mejorar.', 'Ogni cosa a suo tempo. Devo ancora migliorare tanto.', 'Chaque chose en son temps. J’ai encore beaucoup à améliorer.'),
      X('É a escolha do técnico e eu respeito. A minha parte é jogar bem no clube.', 'It’s the coach’s choice and I respect it. My part is to play well for my club.', 'Es la elección del técnico y la respeto. Lo mío es jugar bien en el club.', 'È la scelta del ct e la rispetto. Il mio compito è giocare bene nel club.', 'C’est le choix du sélectionneur et je le respecte. Mon rôle, c’est de bien jouer au club.'),
      X('Eles que saem perdendo. Os números estão aí para quem quiser ver.', 'They’re the ones losing out. The numbers are there for anyone to see.', 'Ellos se lo pierden. Los números están ahí para quien quiera verlos.', 'Ci perdono loro. I numeri sono lì per chi vuole vederli.', 'C’est eux qui y perdent. Les chiffres sont là pour qui veut les voir.'),
      X('Melhor assim: nas datas FIFA eu tiro férias na praia.', 'Better this way: during the international breaks I’ll go to the beach.', 'Mejor así: en las fechas FIFA me voy de vacaciones a la playa.', 'Meglio così: nelle pause per le nazionali vado al mare.', 'C’est mieux comme ça : pendant la trêve internationale, je pars à la plage.')]),
    S_('sel_n2', 'sel_nao', X('Faltou o quê para você ser chamado?|Faltou o quê para você ser chamada?', 'What was missing for you to get the call?|What was missing for you to get the call?', '¿Qué te faltó para ser convocado?|¿Qué te faltó para ser convocada?', 'Cosa ti è mancato per essere convocato?|Cosa ti è mancato per essere convocata?', 'Qu’est-ce qui t’a manqué pour être appelé ?|Qu’est-ce qui t’a manqué pour être appelée ?'), [
      X('Regularidade. Preciso jogar bem toda semana, não só de vez em quando.', 'Consistency. I need to play well every week, not just now and then.', 'Regularidad. Necesito jugar bien todas las semanas, no de vez en cuando.', 'Continuità. Devo giocare bene ogni settimana, non ogni tanto.', 'De la régularité. Je dois bien jouer chaque semaine, pas de temps en temps.'),
      X('Talvez a hora não tenha chegado. Vou treinar mais forte e esperar a próxima.', 'Maybe it’s not my time yet. I’ll train harder and wait for the next one.', 'Quizá no llegó la hora. Voy a entrenar más fuerte y esperar la próxima.', 'Forse non è ancora il momento. Mi allenerò più forte e aspetterò la prossima.', 'Peut-être que l’heure n’est pas venue. Je vais m’entraîner plus dur et attendre la prochaine.'),
      X('Faltou o técnico assistir aos meus jogos. Só isso.', 'The coach just needed to watch my games. That’s all.', 'Faltó que el técnico viera mis partidos. Nada más.', 'Bastava che il ct guardasse le mie partite. Tutto qui.', 'Il manquait juste que le sélectionneur regarde mes matchs. C’est tout.'),
      X('Faltou eu ser sobrinho do técnico.|Faltou eu ser sobrinha do técnico.', 'I’d need to be the coach’s nephew.|I’d need to be the coach’s niece.', 'Me faltó ser sobrino del técnico.|Me faltó ser sobrina del técnico.', 'Mi mancava essere il nipote del ct.|Mi mancava essere la nipote del ct.', 'Il m’aurait fallu être le neveu du sélectionneur.|Il m’aurait fallu être la nièce du sélectionneur.')]),
    S_('sel_n3', 'sel_nao', X('A torcida pediu o seu nome nas redes. Isso conforta?', 'The fans asked for you on social media. Does that comfort you?', 'La hinchada pidió tu nombre en las redes. ¿Eso consuela?', 'I tifosi hanno chiesto il tuo nome sui social. Ti consola?', 'Les supporters ont réclamé ton nom sur les réseaux. Ça te console ?'), [
      X('Muito. Esse carinho me dá força para continuar trabalhando.', 'A lot. That affection gives me strength to keep working.', 'Mucho. Ese cariño me da fuerza para seguir trabajando.', 'Molto. Quell’affetto mi dà forza per continuare a lavorare.', 'Beaucoup. Cette affection me donne la force de continuer à travailler.'),
      X('Fico feliz, mas quem escala é o técnico. Bola para a frente.', 'I’m glad, but the coach picks the team. Moving on.', 'Me alegra, pero el que elige es el técnico. A seguir.', 'Mi fa piacere, ma la formazione la fa il ct. Si va avanti.', 'Ça me fait plaisir, mais c’est le sélectionneur qui choisit. On avance.'),
      X('A torcida enxerga o que o técnico não quer enxergar.', 'The fans see what the coach refuses to see.', 'La hinchada ve lo que el técnico no quiere ver.', 'I tifosi vedono quello che il ct non vuole vedere.', 'Les supporters voient ce que le sélectionneur refuse de voir.'),
      X('Já pedi para eles fazerem um abaixo-assinado. Com firma reconhecida.', 'I already asked them to start a petition. Notarised.', 'Ya les pedí que hagan una petición firmada. Ante escribano.', 'Ho già chiesto di fare una petizione. Autenticata dal notaio.', 'Je leur ai déjà demandé de lancer une pétition. Certifiée chez le notaire.')]),
    S_('sel_f1', 'sel_final', X('Você está na lista final do torneio. Dá para acreditar?', 'You’re on the final list for the tournament. Can you believe it?', 'Estás en la lista final del torneo. ¿Lo puedes creer?', 'Sei nella lista finale del torneo. Ci credi?', 'Tu es dans la liste finale du tournoi. Tu y crois ?'), [
      X('Ainda não caiu a ficha. Vou representar milhões de pessoas.', 'It still hasn’t sunk in. I’ll be representing millions of people.', 'Todavía no caigo. Voy a representar a millones de personas.', 'Non ci ho ancora realizzato. Rappresenterò milioni di persone.', 'Je n’ai pas encore réalisé. Je vais représenter des millions de personnes.'),
      X('Foi fruto de muito trabalho nos amistosos. Agora é foco total.', 'It came from a lot of work in the friendlies. Now it’s full focus.', 'Fue fruto de mucho trabajo en los amistosos. Ahora, foco total.', 'È frutto di tanto lavoro nelle amichevoli. Ora concentrazione totale.', 'C’est le fruit de beaucoup de travail en amical. Maintenant, concentration totale.'),
      X('Acredito, sim. Difícil seria acreditar que eu ficaria fora.', 'I do. What would be hard to believe is me being left out.', 'Sí, lo creo. Lo difícil sería creer que me quedaba afuera.', 'Ci credo, sì. Difficile sarebbe stato credere di restare fuori.', 'J’y crois, oui. Le plus dur aurait été de croire que je resterais dehors.'),
      X('Já estou treinando a dancinha do gol da final.', 'I’m already practising the goal dance for the final.', 'Ya estoy ensayando el bailecito del gol de la final.', 'Sto già provando il balletto per il gol in finale.', 'Je répète déjà la petite danse du but en finale.')]),
    S_('sel_f2', 'sel_final', X('O país inteiro vai parar para ver os jogos. O que você espera da torcida?', 'The whole country will stop to watch the games. What do you expect from the fans?', 'Todo el país va a parar para ver los partidos. ¿Qué esperas de la hinchada?', 'Tutto il paese si fermerà per guardare le partite. Cosa ti aspetti dai tifosi?', 'Tout le pays va s’arrêter pour regarder les matchs. Qu’attends-tu des supporters ?'), [
      X('Que eles sintam que a gente está jogando por cada um deles.', 'I want them to feel we’re playing for every one of them.', 'Que sientan que jugamos por cada uno de ellos.', 'Che sentano che giochiamo per ognuno di loro.', 'Qu’ils sentent qu’on joue pour chacun d’eux.'),
      X('Torcida a gente conquista em campo. Primeiro o nosso trabalho.', 'You win the fans over on the pitch. Our job comes first.', 'A la hinchada se la gana en la cancha. Primero nuestro trabajo.', 'I tifosi si conquistano in campo. Prima il nostro lavoro.', 'Les supporters, ça se gagne sur le terrain. D’abord notre travail.'),
      X('Torcida contra é até melhor. Eu jogo mais quando vaiam.', 'Hostile fans are even better. I play better when they boo.', 'Hinchada en contra es mejor. Juego más cuando me silban.', 'Il tifo contro è anche meglio. Gioco di più quando fischiano.', 'Un public hostile, c’est encore mieux. Je joue mieux quand on me siffle.'),
      X('Espero que levem bandeira com a minha cara. Bem grande.', 'I hope they bring flags with my face on them. Really big.', 'Espero que lleven banderas con mi cara. Bien grandes.', 'Spero che portino bandiere con la mia faccia. Belle grandi.', 'J’espère qu’ils viendront avec des drapeaux à mon effigie. Bien grands.')]),
    S_('sel_x1', 'sel_corte', X('Você estava nos amistosos, mas ficou fora da lista final. Como recebeu?|Você estava nos amistosos, mas ficou fora da lista final. Como recebeu?', 'You played in the friendlies but missed the final list. How did you take it?|You played in the friendlies but missed the final list. How did you take it?', 'Estuviste en los amistosos, pero quedaste fuera de la lista final. ¿Cómo lo tomaste?|Estuviste en los amistosos, pero quedaste fuera de la lista final. ¿Cómo lo tomaste?', 'Eri nelle amichevoli, ma sei rimasto fuori dalla lista finale. Come l’hai presa?|Eri nelle amichevoli, ma sei rimasta fuori dalla lista finale. Come l’hai presa?', 'Tu étais en amical, mais tu manques la liste finale. Comment l’as-tu pris ?|Tu étais en amical, mais tu manques la liste finale. Comment l’as-tu prise ?'), [
      X('Dói, mas eu entendo. Vou torcer daqui como qualquer torcedor.|Dói, mas eu entendo. Vou torcer daqui como qualquer torcedora.', 'It hurts, but I understand. I’ll cheer from here like any fan.|It hurts, but I understand. I’ll cheer from here like any fan.', 'Duele, pero lo entiendo. Voy a alentar desde acá como cualquier hincha.|Duele, pero lo entiendo. Voy a alentar desde acá como cualquier hincha.', 'Fa male, ma capisco. Tiferò da qui come qualsiasi tifoso.|Fa male, ma capisco. Tiferò da qui come qualsiasi tifosa.', 'Ça fait mal, mais je comprends. Je supporterai d’ici comme n’importe quel supporter.|Ça fait mal, mais je comprends. Je supporterai d’ici comme n’importe quelle supportrice.'),
      X('Faz parte. Na próxima eu chego mais preparado.|Faz parte. Na próxima eu chego mais preparada.', 'It’s part of the game. Next time I’ll be better prepared.|It’s part of the game. Next time I’ll be better prepared.', 'Es parte del juego. La próxima llego mejor preparado.|Es parte del juego. La próxima llego mejor preparada.', 'Fa parte del gioco. La prossima volta arriverò più preparato.|Fa parte del gioco. La prossima volta arriverò più preparata.', 'Ça fait partie du jeu. La prochaine fois, j’arriverai mieux préparé.|Ça fait partie du jeu. La prochaine fois, j’arriverai mieux préparée.'),
      X('Fui usado nos amistosos e descartado na hora que importa.|Fui usada nos amistosos e descartada na hora que importa.', 'I was used in the friendlies and dropped when it mattered.|I was used in the friendlies and dropped when it mattered.', 'Me usaron en los amistosos y me descartaron cuando importaba.|Me usaron en los amistosos y me descartaron cuando importaba.', 'Mi hanno usato nelle amichevoli e scartato quando contava.|Mi hanno usata nelle amichevoli e scartata quando contava.', 'On m’a utilisé en amical et écarté au moment qui compte.|On m’a utilisée en amical et écartée au moment qui compte.'),
      X('Tudo bem. Já comprei o ingresso para assistir da arquibancada.', 'That’s fine. I already bought a ticket to watch from the stands.', 'Está bien. Ya compré la entrada para ver desde la tribuna.', 'Va bene. Ho già comprato il biglietto per guardarla dagli spalti.', 'Pas de souci. J’ai déjà acheté un billet pour regarder depuis la tribune.')]),
    // (9.7.0) cortado da seleção: a pergunta da próxima entrevista do clube (P.evSit)
    S_('ev_selles1', 'ev_selles', X('Você estava convocado e se machucou antes de se apresentar. Como está a cabeça?|Você estava convocada e se machucou antes de se apresentar. Como está a cabeça?', 'You’d been called up and got injured before joining the squad. How are you coping?|You’d been called up and got injured before joining the squad. How are you coping?', 'Estabas convocado y te lesionaste antes de presentarte. ¿Cómo está la cabeza?|Estabas convocada y te lesionaste antes de presentarte. ¿Cómo está la cabeza?', 'Eri convocato e ti sei infortunato prima di presentarti. Come stai di testa?|Eri convocata e ti sei infortunata prima di presentarti. Come stai di testa?', 'Tu étais appelé et tu t’es blessé avant de rejoindre le groupe. Comment va la tête ?|Tu étais appelée et tu t’es blessée avant de rejoindre le groupe. Comment va la tête ?'), [
      X('Doeu mais do que a lesão. Mas quem entrou no meu lugar mereceu.', 'It hurt more than the injury. But whoever took my place deserved it.', 'Dolió más que la lesión. Pero quien entró en mi lugar se lo merecía.', 'Ha fatto più male dell’infortunio. Ma chi ha preso il mio posto se lo meritava.', 'Ça a fait plus mal que la blessure. Mais celui qui a pris ma place le méritait.'),
      X('Faz parte da profissão. Agora é recuperar e jogar bem no clube.', 'It’s part of the job. Now it’s about recovering and playing well for the club.', 'Es parte de la profesión. Ahora toca recuperarse y jugar bien en el club.', 'Fa parte del mestiere. Ora devo recuperare e giocare bene nel club.', 'Ça fait partie du métier. Maintenant, je récupère et je joue bien en club.'),
      X('Se os zagueiros batessem menos, eu estaria lá.', 'If defenders kicked less, I’d be there.', 'Si los defensores pegaran menos, yo estaría ahí.', 'Se i difensori picchiassero di meno, io sarei lì.', 'Si les défenseurs tapaient moins, j’y serais.'),
      X('A seleção sentiu mais do que eu. Pode perguntar para eles.', 'The national team felt it more than I did. Go ask them.', 'La selección lo sintió más que yo. Pregúntales.', 'La nazionale l’ha sentito più di me. Chiedete a loro.', 'La sélection l’a senti plus que moi. Demandez-leur.')]),
  ];
  const GRUPO = { conv: 'sel_conv', nao: 'sel_nao', final: 'sel_final', corte: 'sel_corte' };

  // as habilidades que contam em cada posição (como o Atributos do jogo.js)
  const HAB_POS = { FWD: ['chute', 'finalizacao', 'velocidade', 'drible', 'dominio'], MID: ['passe', 'cruzamento', 'resistencia', 'dominio', 'drible'], DEF: ['defesa', 'desarme', 'cabeceio', 'forca', 'passe'], GK: ['goleiro', 'dominio', 'passe', 'forca'] };
  const VAGAS = { GK: 3, DEF: 9, MID: 7, FWD: 7 };
  const DIAS_TORNEIO = { mundial32: [3, 7, 11, 16, 21, 26, 30], mundial: [3, 7, 11, 14, 18, 22, 26, 30], america: [8, 12, 16, 21, 25, 29], ouro: [8, 12, 16, 21, 25, 29], euro: [5, 9, 13, 17, 21, 25, 29] };   // (9.9.0) ouro e euro   // os dias de junho de cada rodada (grupos e mata-mata)

  function criar(C) {
    const { api, pro, dados, gravar, TIME_DE, timeMotor, elencoB, simularPlacar, penaltis, popularidade, nomeJ, posJ, numJ, contratado, temp, SM, nomeNovo, rndDe, semDe } = C;
    const hoje = () => dados().dia | 0;
    const dataDe = (dia) => Calendario.data(dados(), dia);
    const jan1Ano = (ano) => { const d = dados(); Calendario.garantir(d); return d.calJan + (ano - d.calAno) * 360; };
    const diaDe = (ano, mes, dm) => jan1Ano(ano) + (mes - 1) * 30 + (dm - 1);
    const semana = (dia) => ((dia - 1) % 7 + 7) % 7;                                      // 0 = segunda ... 6 = domingo
    const clubeJoga = (dia) => { try { const T0 = temp(); return !!(T0 && T0.vagas && T0.vagas.some((v) => (v.dia | 0) === dia)) || noMundialC(T0, dia); } catch (e) { return false; } };
    const noMundialC = (T0, dia) => ['ic', 'mc'].some((c) => { const C = T0 && T0.copas && T0.copas[c]; if (!C || !C.times || !C.times.includes(pro().clube)) return false; const V = T0.vagas.filter((v) => v.comp === c); return V.length && dia >= V[0].dia - 2 && dia <= V[V.length - 1].dia + 1; });   // (9.4.0) o clube está num Mundial de clubes: a data FIFA espera
    const livre = (dia) => { const w = semana(dia); return w !== 1 && w !== 3 && w !== 5 && !clubeJoga(dia); };   // o clube joga terça, quinta e sábado
    const nomeT = (k) => (TIME_DE[k] ? T(TIME_DE[k].nome) : k);
    // (9.7.0) QUEM NÃO PODE JOGAR no dia: { k: 'lesao' | 'licenca' | 'pena' | 'susp' } ou null
    const deMolho = (dia) => { try { return C.foraEm ? C.foraEm(dia | 0) : null; } catch (e) { return null; } };
    const motivoFora = (dia) => { const L = deMolho(dia); if (L) return L; const n = E().susp | 0; return n > 0 ? { k: 'susp', n } : null; };
    // (9.9.0) o placar simulado entre seleções: a diferença de força pesa mais do que entre clubes (os setores delas são parecidos, e sem isto Omã ia à Copa no lugar do Japão)
    const simSel = (a, b, neutro) => { const f = (k) => (TIME_DE[k] ? TIME_DE[k].ov : 0.3), d = (f(a) - f(b)) * 0.3; return simularPlacar(a, b, 1 + d, (neutro ? 0.97 : 1) - d); };
    const EL = SM.EL, nossa = () => E().pais || PAIS, conf = () => SM.CONF(nossa()), sulAm = () => conf() === 'CONMEBOL' || !EL, forca = (k) => (TIME_DE[k] ? TIME_DE[k].ov : 0.3);
    const ehTorneio = (W) => W.tipo === 'mundial' || W.tipo === 'america' || W.tipo === 'euro' || W.tipo === 'ouro';
    // o tipo da janela para a seleção DELE: sem se classificar, sem ser convidada ou fora da repescagem, a janela vira amistoso
    function tipoDele(J, ano) {
      const k = nossa(), tr = E().tor[ano];
      if (J.mes === 6 && tr && tr.S) return tr.S.grupos.some((G) => G.includes(k)) ? tr.formato : 'amistoso';   // (já sorteado: vale o que está no save)
      if (J.tipo === 'america') return SM.timesAmerica().includes(k) ? 'america' : 'amistoso';
      if (J.tipo === 'mundial') return vaiAoMundial(ano) ? 'mundial' : 'amistoso';
      if (J.tipo === 'euro') return hoje() < diaDe(ano, 1, 1) || classifEuro(ano).includes(k) ? 'euro' : 'amistoso';
      if (J.tipo === 'repesca') { if (!EL || hoje() < diaDe(ano, 1, 1) || copaFixa(ano)) return 'amistoso'; const P = repescagem(ano).P; return P && P.b.concat(...P.s.map((g) => [g[0], g[1]])).includes(k) ? 'repesca' : 'amistoso'; }
      return J.tipo;
    }
    // ---------------------------------------------------------------- (9.9.0) QUEM SE CLASSIFICA. copaFixa: a Copa que já nasce com as seleções definidas (2026 e a feminina de 2027)
    const fem = () => { try { return MundoGenero.fem(); } catch (e) { return false; } }, copaFixa = (ano) => !EL || ano <= (fem() ? 2027 : 2026) || !!(E().tor[ano] && E().tor[ano].S);
    function vaiAoMundial(ano) {
      const k = nossa(), tr0 = E().tor[ano]; if (tr0 && tr0.S && tr0.S.grupos && tr0.S.formato === 'mundial') return tr0.S.grupos.flat().includes(k); if (copaFixa(ano)) return SM.timesMundial(ano, fem() ? k : null).includes(k); if (hoje() < diaDe(ano, 1, 1)) return true;   // (as eliminatórias ainda estão rolando: a janela só é usada em maio)
      const R = repescagem(ano); if (R.dir.includes(k)) return true; if (R.P && hoje() >= diaDe(ano, 4, 5) && EL.jogoRep(R.P, k)) { EL.simularRep(R.P, 's', simEl, penaltis); EL.simularRep(R.P, 'f', simEl, penaltis); }   // (a janela de março passou sem o jogo: o save veio de uma versão sem a repescagem)
      const pw = R.P ? EL.passouRep(R.P) : null; return pw ? pw.includes(k) : !!R.P && !!EL.jogoRep(R.P, k);
    }
    const timesConf = (c) => SM.LISTA.filter((t) => t.conf === c).map((t) => t.k), simEl = (a, b) => simSel(a, b), el = () => { const s = E(); return s.el || (s.el = {}); };
    // as eliminatórias em grupos de uma confederação (ch: 'c' + o ano da Copa ou 'e' + o da Eurocopa). As rodadas das janelas que já passaram nascem simuladas
    function grupos(ch, c, tipoJ) {
      const o = el(), G = (o[ch] = o[ch] || {}); if (G[c]) return G[c]; const alvo = +ch.slice(1), s = E(), RG = EL.REGRA[c];
      const E0 = (G[c] = EL.nova(c, timesConf(RG.conf || c), forca, rndDe(semDe('el|' + ch + '|' + c + '|' + (s.desde | 0))))), minha = (RG.conf || c) === conf();
      if (minha) for (let ano = alvo - 3; ano < alvo; ano++) for (const J of SM.janelas(ano, conf())) if (J.tipo === tipoJ) { const W = montarJanela(ano, J, J.tipo), x = s.jan[W.id]; if (W.fim < hoje() || W.dConv < (s.desde | 0) - 1 || (x && x.jogos && x.jogos.some((q) => q.comp === 'amistoso'))) EL.simular(E0, W.rod[1], simEl); }
      return E0;
    }
    const elimDele = (W) => (W.tipo === 'elimEuro' ? grupos('e' + (W.ano + 1), 'EURO', 'elimEuro') : grupos('c' + SM.anoCopa(W.ano), conf(), 'elim'));
    function classifEuro(ano) {
      const o = el(), q = 'qe' + ano; if (o[q]) return o[q]; if (conf() !== 'UEFA') return []; const E0 = grupos('e' + ano, 'EURO', 'elimEuro'); EL.simular(E0, 99, simEl);
      return (o[q] = EL.classificados(E0, { sede: SM.sedeDoTorneio('euro', ano, semDe('euro|' + ano)), total: 24 }).dir);
    }
    // janeiro do ano da Copa: { dir: as 46 que passaram direto, P: a repescagem }. Os outros continentes são simulados agora
    function repescagem(ano) {
      const o = el(), r = 'r' + ano; if (o[r]) return o[r];
      const S0 = elim(ano); for (const rod of S0.rod) for (const g of rod) if (g.gc < 0) { const p = simEl(g.c, g.f); g.gc = p[0]; g.gf = p[1]; } const tS = SM.elim.tabela(S0).map((x) => x.k), dir = tS.slice(0, 6), rep = [tS[6]];
      for (const c of ['UEFA', 'CAF', 'AFC', 'CONCACAF', 'OFC']) { const E0 = grupos('c' + ano, c, 'elim'); EL.simular(E0, 99, simEl); const Q = EL.classificados(E0); dir.push(...Q.dir); rep.push(...Q.rep); }
      const sd = sedeDe(ano); if (!dir.includes(sd)) { const pior = dir.filter((k) => SM.CONF(k) === SM.CONF(sd)).pop(); let i = rep.indexOf(sd); if (i < 0) i = rep.map((k) => SM.CONF(k) === SM.CONF(sd)).lastIndexOf(true); dir[dir.indexOf(pior)] = sd; if (i >= 0) rep[i] = pior; }   // a sede vai sempre: tira a última vaga do continente dela
      o[r] = { dir, P: EL.novaRep(rep, forca) }; if (!o[r].P.b.concat(...o[r].P.s.map((g) => [g[0], g[1]])).includes(nossa())) { EL.simularRep(o[r].P, 's', simEl, penaltis); EL.simularRep(o[r].P, 'f', simEl, penaltis); }
      for (const c in o['c' + ano]) if (c !== conf()) delete o['c' + ano][c];   // (as tabelas dos outros já serviram: não ficam no save)
      gravar(); return o[r];
    }
    function timesDaCopa(ano) {
      if (copaFixa(ano)) return SM.timesMundial(ano, fem() ? nossa() : null); const R = repescagem(ano); if (R.P) { EL.simularRep(R.P, 's', simEl, penaltis); EL.simularRep(R.P, 'f', simEl, penaltis); }
      return SM.timesMundial(ano, null, R.dir.concat(R.P ? EL.passouRep(R.P) : []));
    }
    function E() {
      const P = pro();
      if (!P.selecao) P.selecao = { v: 1, pais: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nacionalidade && /^sel_/.test(PERSONAGEM.nacionalidade)) ? PERSONAGEM.nacionalidade : PAIS, desde: hoje(), jan: {}, sedes: {}, elim: {}, tor: {}, pool: null, conv: 0, jogos: 0, gols: 0, somaNota: 0, hist: [], titulos: [] };   // (8.0.59) o modo carreira: a seleção é a da nacionalidade escolhida
      const s = P.selecao; if (!s.jan) s.jan = {}; if (!s.sedes) s.sedes = {}; if (!s.elim) s.elim = {}; if (!s.tor) s.tor = {}; if (!s.hist) s.hist = [];
      return s;
    }
    // ---------------------------------------------------------------- AS SEDES (uma por Copa do Mundo, sorteada sem repetir a anterior)
    function sedeDe(anoC) {
      const s = E(); if (!s.sedes[anoC]) { const ant = s.sedes[anoC - 4] ? [s.sedes[anoC - 4]] : []; s.sedes[anoC] = SM.sedeFixa(anoC) || SM.sortearSede(rndDe(semDe('sede|' + anoC + '|' + (s.desde | 0))), ant); }
      return s.sedes[anoC];
    }
    // ---------------------------------------------------------------- AS JANELAS (concretas: os dias do save)
    const janela = (ano, J) => montarJanela(ano, J, tipoDele(J, ano));     // (9.7.0)
    function montarJanela(ano, J, tp) {
      const W = { id: ano + '-' + J.mes, ano, mes: J.mes, tipo: tp, rod: tp === 'elim' || tp === 'elimEuro' ? J.rod || null : null }; J = Object.assign({}, J, { tipo: tp });
      if (ehTorneio(W)) { W.dConv = diaDe(ano, 5, 20); W.dAviso = W.dConv - 6; W.ini = diaDe(ano, 6, 1); W.dias = DIAS_TORNEIO[J.tipo === 'mundial' && SM.timesMundial(ano).length === 32 ? 'mundial32' : J.tipo].map((x) => diaDe(ano, 6, x));   // (8.23.0) a feminina de 2027 tem 32 seleções: uma fase a menos
        W.fim = diaDe(ano, 6, 30); return W; }
      let d1 = diaDe(ano, J.mes, 12); while (!livre(d1)) d1++;
      let d2 = d1 + 4; while (!livre(d2)) d2++;
      W.dias = [d1, d2]; W.dConv = d1 - 9; W.dAviso = W.dConv - 5; W.ini = d1; W.fim = d2;
      return W;
    }
    function janelasPerto() {
      const s = E(), a = dataDe(hoje()).ano, L = [];
      for (const ano of [a - 1, a, a + 1]) for (const J of SM.janelas(ano, EL ? conf() : null)) { const W = janela(ano, J); if (W.dConv >= (s.desde | 0) - 1) L.push(W); }
      if (s.dev) L.push(s.dev);
      return L.sort((x, y) => x.dConv - y.dConv);
    }
    const st = (W) => { const s = E(); return (s.jan[W.id] = s.jan[W.id] || { conv: null, cena: false, aviso: false, lista: null, jogos: null }); };
    // ---------------------------------------------------------------- O GRUPO DA SELEÇÃO (40 nomes fixos) e A LISTA DE CADA CONVOCAÇÃO
    function pool() {
      const s = E(); if (s.pool && s.pool.length) return s.pool;
      const t = TIME_DE[s.pais || PAIS], L = (elencoB(t) || []).map((j) => ({ n: j.nome, pos: j.pos, r: j.media || 8 }));
      const rnd = rndDe(semDe('selpool|' + (s.pais || PAIS))), extra = ['GK', 'GK', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'DEF', 'MID', 'MID', 'MID', 'MID', 'MID', 'MID', 'FWD', 'FWD', 'FWD', 'FWD', 'FWD', 'FWD', 'DEF', 'MID'];
      const usados = new Set(L.map((j) => j.n)); try { usados.add(nomeJ()); } catch (e) { /* nada */ }
      for (const pos of extra) { let n = nomeNovo(rnd, t.pais); for (let k = 0; k < 12 && usados.has(n); k++) n = nomeNovo(rnd, t.pais); usados.add(n); L.push({ n, pos, r: r1((t.setores[pos === 'GK' ? 'gk' : pos === 'DEF' ? 'def' : pos === 'MID' ? 'mid' : 'fwd'] || 8.5) * 10 - 4 - rnd() * 6) / 10 }); }   // (8.0.33) sem nome repetido na lista (nem o do jogador)
      s.pool = L; return L;
    }
    function montarLista(W, chamado) {
      const rnd = rndDe(semDe('lista|' + W.id)), P0 = pool().map((j) => Object.assign({}, j, { f: j.r + (rnd() - 0.5) * 0.8 })), out = {}, pos = posJ(), vistos = new Set();
      for (const p of Object.keys(VAGAS)) {
        let L = P0.filter((j) => j.pos === p && !vistos.has(j.n) && vistos.add(j.n)).sort((a, b) => b.f - a.f).slice(0, VAGAS[p]).map((j) => j.n);
        if (chamado && p === pos) { L = L.slice(0, VAGAS[p] - 1); L.splice(Math.floor(rnd() * (L.length + 1)), 0, '__voce'); }
        out[p] = L;
      }
      return out;
    }
    // ---------------------------------------------------------------- A CHANCE DE SER CONVOCADO
    function avaliar(W) {
      const P = pro(), s = E(), d = dados(), pos = posJ();
      const at = (api.atributosJogador && api.atributosJogador()) || {}, hs = HAB_POS[pos] || HAB_POS.FWD;
      const hab = hs.reduce((a, k) => a + (+at[k] || 4), 0) / hs.length;
      const H = (P.hist || []).slice(-8), forma = H.length ? H.reduce((a, h) => a + (+h.nota || 6), 0) / H.length : 6;
      const t = TIME_DE[P.clube] || {}, liga = t.div0 === 'B' ? 0.55 : 1, clubeF = clampN(((t.estrelas || 2) * liga - 1) / 4, 0, 1);
      let pop = 0.3; try { pop = popularidade.valor(P.clube) / 100; } catch (e) { /* nada */ }
      if (!contratado() || (W && indisponivel(W))) return { p: 0, score: 0, hab, forma, ns: 0 };   // (9.7.0) a habilidade sai sempre: sem ela a nota do jogo simulado virava NaN
      const ns = (s.jogos | 0) >= 2 ? s.somaNota / s.jogos : 0;
      let score = 0.42 * clampN((hab - 5) / 4, 0, 1) + 0.25 * clampN((forma - 6) / 2, 0, 1) + 0.13 * clampN(clubeF, 0, 1) + 0.12 * clampN(pop, 0, 1) + 0.08 * (ns ? clampN((ns - 6) / 2, 0, 1) : 0.4);
      if (W && ehTorneio(W)) score += (s.conv | 0) === 0 ? -0.08 : ns >= 7 ? 0.08 : ns && ns < 6.3 ? -0.06 : 0;   // a lista final pesa a seleção
      const corte = (TIME_DE[s.pais || PAIS] || { ov: 0.9 }).ov * 0.62 + 0.05, p = 1 / (1 + Math.exp(-(score - corte) / 0.05));
      return { p, score, hab, forma, ns };
    }
    // (9.7.0) fora de TODOS os jogos da janela (no torneio, dos 3 primeiros): não dá para levar
    const indisponivel = (W) => { const D = ehTorneio(W) ? W.dias.slice(0, 3) : W.dias; let L = null; for (const d of D) { L = deMolho(d); if (!L) return null; } return L; };
    // o corte: estava na lista e, antes de se apresentar, ficou sem condição. Outro entra no lugar
    function conferirCorte(W) {
      const x = st(W); if (!x.conv || x.cortado || hoje() > (ehTorneio(W) ? W.dias[0] - 1 : W.ini) || (x.feitos && x.feitos.length)) return false;
      const L = indisponivel(W); if (!L) return false;
      x.conv = false; x.cortado = L.k; x.lista = montarLista(W, false); x.entrevista = true;
      if (L.k === 'lesao' && C.evSit) { try { C.evSit('ev_selles1', ''); const f = C.voltaEm ? C.voltaEm(hoje()) : 0, P = pro(); if (f && P.evSit) P.evSit.dia = Math.max(P.evSit.dia | 0, f); } catch (e) { /* nada */ } }
      try { Espectros.mover('confiante', -2, 'cortado da seleção'); } catch (e) { /* nada */ }
      gravar(); return true;
    }
    function decidir(W) {
      const x = st(W); if (x.conv != null) return x.conv;
      const a = avaliar(W), s = E();
      x.conv = W.forcar != null ? !!W.forcar : Math.random() < a.p;
      x.chance = r1(a.p * 100);
      x.lista = montarLista(W, x.conv);
      x.estava = (s.hist || []).some((h) => h.ano === W.ano);             // (esteve nos amistosos do ano: ser cortado da final dói mais)
      if (x.conv) {
        s.conv = (s.conv | 0) + 1; if (!s.num) { const usados = [1, 12, 23]; let n = numJ(); if (usados.includes(n)) n = 20; s.num = n; }
        try { popularidade.somar(pro().clube, Math.round(3 * popularidade.escala(pro().clube) * 100) / 100, 'convocado para a seleção'); } catch (e) { /* nada */ }
        try { Espectros.mover('confiante', 2, 'convocado para a seleção'); } catch (e) { /* nada */ }
      }
      jogosDa(W);
      gravar(); return x.conv;
    }
    // ---------------------------------------------------------------- AS ELIMINATÓRIAS (uma por ciclo) e OS TORNEIOS (um por junho)
    function elim(anoC) {
      const s = E(); if (s.elim[anoC]) return s.elim[anoC];
      const E0 = (s.elim[anoC] = SM.elim.nova(rndDe(semDe('elim|' + anoC + '|' + (s.desde | 0)))));
      for (let ano = anoC - 3; ano < anoC; ano++) for (const J of SM.janelas(ano)) if (J.tipo === 'elim') { const W = montarJanela(ano, J, 'elim'); if (W.dConv < (s.desde | 0) - 1) for (const r of W.rod) for (const g of E0.rod[r]) if (g.gc < 0) { const p = simSel(g.c, g.f); g.gc = p[0]; g.gf = p[1]; } }   // (as rodadas de antes de ele virar profissional)
      return E0;
    }
    function torneio(W) {
      const s = E(); let tr = s.tor[W.ano];
      if (!tr) {
        const sede = W.tipo === 'mundial' ? sedeDe(W.ano) : W.tipo !== 'america' ? SM.sedeDoTorneio(W.tipo, W.ano, semDe(W.tipo + '|' + W.ano)) : SM.SEDES.filter((x) => SM.CONF(x[0]) === 'CONMEBOL')[semDe('am|' + W.ano) % 5][0];
        const times = W.tipo === 'mundial' ? timesDaCopa(W.ano) : W.tipo === 'euro' ? SM.timesEuro(null, classifEuro(W.ano)) : W.tipo === 'ouro' ? SM.timesOuro() : SM.timesAmerica();
        const rnd = rndDe(semDe('tor|' + W.ano));
        tr = s.tor[W.ano] = { formato: W.tipo, sede, S: SM.copa.novaCopa({ formato: W.tipo, times, sede, rnd }), fim: false, ri: 0, anunciado: false };
      }
      return tr;
    }
    const simOps = () => ({ sim: (a, b, neutro) => simSel(a, b, neutro), pen: (a, b) => penaltis(a, b), rnd: Math.random });
    function jogosDa(W) {
      const x = st(W); if (x.jogos && (x.jogos.length || ehTorneio(W))) return x.jogos;   // (9.7.0) vazio numa janela que era torneio no save antigo: monta de novo
      const s = E(), nosso = s.pais || PAIS;
      if (W.tipo === 'amistoso') {
        const rnd = rndDe(semDe('ami|' + W.id)), L = SM.LISTA.filter((t) => t.k !== nosso && t.ov >= 0.45), a = L[Math.floor(rnd() * L.length)];
        let b = a; for (let i = 0; i < 20 && (b === a || b.conf === a.conf && i < 10); i++) b = L[Math.floor(rnd() * L.length)];
        x.jogos = [{ dia: W.dias[0], h: 21.5, adv: a.k, casa: true, comp: 'amistoso' }, { dia: W.dias[1], h: 16, adv: b.k, casa: false, comp: 'amistoso' }];
      } else if (W.tipo === 'elim' && sulAm()) {
        const E0 = elim(SM.anoCopa(W.ano));
        x.jogos = W.rod.map((r, i) => { const g = E0.rod[r].find((q) => q.c === nosso || q.f === nosso); return { dia: W.dias[i], h: i ? 21.75 : 20.5, adv: g.c === nosso ? g.f : g.c, casa: g.c === nosso, comp: 'elim', r }; });
      } else if (W.tipo === 'elim' || W.tipo === 'elimEuro') {            // (9.9.0) os grupos dos outros continentes
        const E0 = elimDele(W); x.jogos = W.rod.map((r, i) => { const g = EL.jogoDe(E0, nosso, r); return { dia: W.dias[i], h: i ? 21.75 : 20.5, adv: g.c === nosso ? g.f : g.c, casa: g.c === nosso, comp: W.tipo, r, gi: g.gi, i: g.i }; });
      } else if (W.tipo === 'repesca') {                                  // (9.9.0) a repescagem: a semifinal e, ganhando, a decisão (as duas mais fortes entram direto nela)
        const P = repescagem(W.ano).P, q = EL.jogoRep(P, nosso); if (q && q.fase === 's') EL.simularRep(P, 's', simEl, penaltis, nosso); else if (!q) EL.simularRep(P, 's', simEl, penaltis);
        const g = EL.jogoRep(P, nosso); x.jogos = g ? [jogoDaRep(W, g)] : [];
      } else x.jogos = [];                                                // torneio: os jogos vêm do motor, rodada a rodada
      return x.jogos;
    }
    const jogoDaRep = (W, q) => ({ dia: W.dias[q.fase === 's' ? 0 : 1], h: 20.5, adv: q.g[0] === nossa() ? q.g[1] : q.g[0], casa: q.g[0] === nossa(), neutro: true, mata: true, final: false, fase: q.fase === 's' ? 'sf' : 'f', comp: 'repesca' });
    // ---------------------------------------------------------------- O QUE JÁ PASSOU (simula o que ninguém jogou)
    function fecharRodadaElim(W, r) {
      const E0 = elim(SM.anoCopa(W.ano));
      for (const g of E0.rod[r]) if (g.gc < 0) { const p = simSel(g.c, g.f); g.gc = p[0]; g.gf = p[1]; }
    }
    function registrarJogo(W, J, res) {
      const s = E(), x = st(W);
      Object.assign(J, { gc: res.nos, gf: res.eles, pen: res.pen || null, nota: res.nota, g: res.gols | 0, a: res.ass | 0, jogou: !!res.jogou, feito: true });
      if (res.fora === 'susp') s.susp = Math.max(0, (s.susp | 0) - 1);   // (9.7.0) cumpriu a suspensão
      if (res.comPlayer !== false && x.conv) {
        s.jogos = (s.jogos | 0) + 1; s.gols = (s.gols | 0) + (res.gols | 0); s.somaNota = r1((s.somaNota || 0) + (+res.nota || 6));
        s.hist.push({ ano: W.ano, comp: J.comp, adv: J.adv, nos: res.nos, eles: res.eles, nota: res.nota, g: res.gols | 0 }); if (s.hist.length > 40) s.hist.shift();
        const bom = (+res.nota || 6) >= 7; try { popularidade.somar(pro().clube, Math.round((bom ? 2 : 0.5) * popularidade.escala(pro().clube) * 100) / 100, 'jogo pela seleção'); } catch (e) { /* nada */ }
        try { Espectros.mover('confiante', bom ? 1.5 : -0.5, 'jogo pela seleção'); } catch (e) { /* nada */ }
      }
      if (J.i != null && (J.comp === 'elim' || J.comp === 'elimEuro')) { const E0 = elimDele(W); EL.marcar(E0, J.i, J.casa ? res.nos : res.eles, J.casa ? res.eles : res.nos); EL.simular(E0, J.r, simEl); }   // (9.9.0)
      else if (J.comp === 'repesca') {                                    // (9.9.0) ganhou a semifinal: a decisão entra na mesma janela
        const P = repescagem(W.ano).P, q = EL.jogoRep(P, nossa()); if (q) { const g = q.g; g[2] = J.casa ? res.nos : res.eles; g[3] = J.casa ? res.eles : res.nos; if (g[2] === g[3]) { const pn = (J.pen = res.pen = res.pen || penaltis(nossa(), J.adv)); g[4] = J.casa ? pn : [pn[1], pn[0]]; } EL.simularRep(P, q.fase, simEl, penaltis); const n = q.fase === 's' ? EL.jogoRep(P, nossa()) : null; if (n) x.jogos.push(jogoDaRep(W, n)); else EL.simularRep(P, 'f', simEl, penaltis); }
      } else if (J.comp === 'elim') { const E0 = elim(SM.anoCopa(W.ano)), g = E0.rod[J.r].find((q) => q.c === (s.pais || PAIS) || q.f === (s.pais || PAIS)); if (g) { g.gc = J.casa ? res.nos : res.eles; g.gf = J.casa ? res.eles : res.nos; } fecharRodadaElim(W, J.r); }
      gravar();
    }
    const temPr = (J) => !!J.mata && !!window.Prorroga && window.Prorroga.tem(J.comp === 'repesca' ? 'rep' : J.comp, { fase: J.fase === 'f' || J.final ? 'f' : '' });   // (9.10.0) este jogo tem prorrogação?
    // o resultado simulado de um jogo dele (a nota pelo nível dele e pelo placar)
    function simularNosso(J, comPlayer) {
      const s = E(), nosso = s.pais || PAIS, kc = J.casa ? nosso : J.adv, kf = J.casa ? J.adv : nosso, p = simSel(kc, kf, J.neutro);
      const pr = p[0] === p[1] && temPr(J); if (pr) { const e = window.Prorroga.gols(); p[0] += e[0]; p[1] += e[1]; }   // (9.10.0)
      const nos = J.casa ? p[0] : p[1], eles = J.casa ? p[1] : p[0], a = avaliar(null);
      const gols = Math.min(nos, comPlayer ? (Math.random() < (posJ() === 'FWD' ? 0.32 : posJ() === 'MID' ? 0.16 : 0.05) * Math.max(1, nos) ? 1 : 0) : 0);
      const df = posJ() === 'GK' ? Math.max(0, Math.round(1.5 + Math.random() * 4 + (a.hab - 5) * 0.4)) : 0;
      const nota = r1(clampN(6.2 + (df ? (df - 3) * 0.12 + (eles ? -0.15 * (eles - 1) : 0.5) : 0) + (a.hab - 5) * 0.4 + (nos - eles) * 0.3 + gols * 0.9 + (Math.random() - 0.5) * 1.2, 4, 9.8));   // (8.0.33) o gol entra na nota
      return { nos, eles, nota: comPlayer ? nota : null, gols, df, comPlayer, jogou: false, pr };
    }
    // (9.7.0) o jogo de hoje simulado: com ele, se pode; sem ele, se está fora (e por quê)
    function simularDia(J, conv) { const m = conv ? motivoFora(J.dia) : null, r = simularNosso(J, !!conv && !m); if (m) r.fora = m.k; return r; }
    // o jogo do torneio de hoje (a rodada ri do motor) para a seleção dele, ou null
    function jogoTorneio(W) {
      const tr = torneio(W), S = tr.S, s = E(), nosso = s.pais || PAIS; if (tr.fim) return null;
      const g = SM.copa.jogoDe(S, nosso); if (!g) return null;
      const ko = S.fase === 'ko', casa = ko ? g.a === nosso : g.c === nosso;
      return { dia: W.dias[Math.min(tr.ri, W.dias.length - 1)], h: [16, 20, 21][tr.ri % 3], adv: ko ? (g.a === nosso ? g.b : g.a) : (g.c === nosso ? g.f : g.c), casa, neutro: nosso !== tr.sede, comp: W.tipo,
        fase: ko ? g._fase : 'grupos', grupo: ko ? null : SM.copa.LETRAS[g.g], rodada: ko ? 0 : S.r + 1, g, mata: ko, final: ko && g._fase === 'f' };
    }
    function registrarTorneio(W, J, res) {
      const tr = torneio(W), S = tr.S, g = J.g;
      if (g) { if (J.mata) { g.gc = J.casa ? res.nos : res.eles; g.gf = J.casa ? res.eles : res.nos; if (g.gc === g.gf) g.pen = res.pen ? (J.casa ? res.pen : [res.pen[1], res.pen[0]]) : penaltis(g.a, g.b); }
        else { g.gc = J.casa ? res.nos : res.eles; g.gf = J.casa ? res.eles : res.nos; } }
      if (g && J.mata && g.pen && !res.pen) res.pen = J.casa ? g.pen : [g.pen[1], g.pen[0]];   // (9.9.0) o jogo simulado que empatou: o cartão conta os pênaltis
      const x = st(W); (x.feitos = x.feitos || []).push({ adv: J.adv, comp: J.comp, fase: J.fase, nos: res.nos, eles: res.eles, pen: g && g.pen ? (J.casa ? g.pen : [g.pen[1], g.pen[0]]) : null, nota: res.nota, g: res.gols | 0, df: res.df, fora: res.fora || undefined });
      registrarJogo(W, Object.assign({}, J), Object.assign({}, res));
      SM.copa.fecharRodada(S, simOps()); tr.ri++;
      if (S.fase === 'fim') fecharTorneio(W);
      gravar();
    }
    function fecharTorneio(W) {
      const tr = torneio(W), s = E(), nosso = s.pais || PAIS; if (tr.fim) return;
      tr.fim = true; if (tr.S.campeao === nosso && st(W).conv) s.titulos.push({ ano: W.ano, comp: W.tipo });
      try { tr.gol = melhorGoleiro(W, tr); } catch (e) { console.warn('[Seleção] melhor goleiro:', e); }
    }
    // (8.14.0, pedido do Herick) A LUVA DE OURO do torneio: o goleiro de cada seleção em cima dos placares de verdade (quem foi longe pesa mais). Os seus jogos entram com a sua nota e as suas defesas
    function melhorGoleiro(W, tr) {
      const S = tr.S, nosso = E().pais || PAIS, x = st(W), souEu = posJ() === 'GK' && x.conv && !!(x.feitos || []).length, R = {}, fila = (x.feitos || []).slice();
      const jogos = S.jogos.map((g) => [g.c, g.f, g.gc, g.gf]).concat(...S.ko.map((r) => r.jogos.map((g) => [g.a, g.b, g.gc, g.gf])));
      for (const [a, b, ga, gb] of jogos) for (const [k, sofr, fez] of [[a, gb, ga], [b, ga, gb]]) {
        if (ga < 0 || !TIME_DE[k]) continue; if (souEu && k === nosso && fila[0] && fila[0].fora) { fila.shift(); continue; } const e = (R[k] = R[k] || { k, n: '', j: 0, s: 0, sg: 0, gs: 0, df: 0 }), eu = souEu && k === nosso;
        const f = eu ? fila.shift() : null, gk = eu ? null : elencoB(TIME_DE[k])[0]; e.n = eu ? '__voce' : (gk && gk.nome) || TIME_DE[k].nome; const df = f ? (f.df != null ? f.df : 3) : Math.round(1.5 + Math.random() * 3.5 + ((gk && gk.media) || 6.5) * 0.15 + Math.min(2, sofr) * 0.4);
        e.j++; e.gs += sofr; if (!sofr) e.sg++; e.df += df; e.s += f && f.nota ? +f.nota : clampN(6 + Math.sign(fez - sofr) * 0.45 + (sofr ? -0.18 * (sofr - 1) : 0.7) + (df - 3) * 0.1 + (Math.random() - 0.5) * 0.6, 3, 10);
      }
      const v = (e) => e.s / e.j + 1.6 * e.sg / e.j + Math.min(0.7, e.df / e.j * 0.08) - 0.12 * e.gs / e.j + Math.min(7, e.j) * 0.28 + (S.campeao === e.k ? 0.35 : 0), g = Object.values(R).filter((e) => e.j >= 4).sort((a, b) => v(b) - v(a))[0]; if (!g) return null;
      const eu = g.n === '__voce'; if (eu && C.guardarLuva && C.guardarLuva(W.tipo, T(SM.NOME_COPA[W.tipo]) + ' ' + W.ano, W.ano, '', W.ano)) { const d = dados(); d.fakes = (d.fakes | 0) + 2500; }
      return { k: g.k, n: g.n, sg: g.sg, df: g.df, j: g.j, eu, v: 2500 };
    }
    // anda o que já passou: as eliminatórias e amistosos (com ou sem ele), as rodadas dos torneios
    // (9.7.0) O SAVE NÃO ENGORDA PARA SEMPRE: uma vez por ano, as listas, os jogos e as tabelas de antes do ano passado saem (o que fica para sempre: s.hist, s.titulos e os totais)
    function podar() {
      const s = E(); let y = 0; try { y = Calendario.data(dados()).ano | 0; } catch (e) { return false; } if (!y || s.podou === y) return false; s.podou = y;
      for (const id of Object.keys(s.jan)) if (/^\d{4}-/.test(id) && +id.slice(0, 4) < y - 1) delete s.jan[id];
      for (const O of [s.elim, s.tor]) for (const a of Object.keys(O)) if (+a < y - 1) delete O[a];
      for (const a of Object.keys(s.el || {})) if (+a.replace(/\D/g, '') < y - 1) delete s.el[a];
      return true;
    }
    function atualizar() {
      if (!contratado()) return;
      const h = hoje(); let mudou = podar();                             // (9.7.0) só grava se alguma coisa andou (o mapa pergunta a toda hora)
      for (const W of janelasPerto()) {
        if (h < W.dConv) continue;
        const x = st(W);
        if (x.conv == null && h > W.dConv) decidir(W);                  // (passou o dia da convocação sem a cena: decide quieto)
        if (x.conv == null) continue;
        conferirCorte(W);                                               // (9.7.0)
        if (ehTorneio(W)) {
          const tr = torneio(W);
          for (let guarda = 0; guarda < 12 && !tr.fim; guarda++) {
            const dR = W.dias[Math.min(tr.ri, W.dias.length - 1)]; if (dR > h || (dR === h && x.conv && jogoTorneio(W))) break;   // (hoje, com jogo dele: espera o cartão)
            const J = x.conv ? jogoTorneio(W) : null;
            if (J) registrarTorneio(W, J, simularDia(J, true));
            else { mudou = true; SM.copa.fecharRodada(tr.S, simOps()); tr.ri++; if (tr.S.fase === 'fim') fecharTorneio(W); }
          }
          continue;
        }
        for (const J of jogosDa(W)) if (!J.feito && (J.dia < h || (J.dia === h && !x.conv))) registrarJogo(W, J, simularDia(J, !!x.conv));
      }
      try { if (EL) mudou = torneioSemEle() || mudou; } catch (e) { console.warn('[Seleção] torneio sem ele:', e); }
      if (mudou) gravar();
    }
    // (9.9.0) O TORNEIO ACONTECE MESMO SEM A SELEÇÃO DELE: em julho, a Copa (ou a Eurocopa) em que ela não estava é simulada inteira, para ter campeão, notícia e prêmio de melhor do mundo
    function torneioSemEle() {
      const s = E(), a = dataDe(hoje()).ano; let fez = false;
      for (const ano of [a - 1, a]) { const J = SM.janelas(ano, conf()).find((q) => ehTorneio({ tipo: q.tipo })); if (!J || s.tor[ano] || hoje() <= diaDe(ano, 6, 30) || diaDe(ano, 5, 20) < (s.desde | 0) || tipoDele(J, ano) === J.tipo) continue;
        const W = montarJanela(ano, J, J.tipo), tr = torneio(W); for (let g = 0; g < 14 && !tr.fim; g++) { SM.copa.fecharRodada(tr.S, simOps()); tr.ri++; if (tr.S.fase === 'fim') { tr.fim = true; try { tr.gol = melhorGoleiro(Object.assign({}, W, { id: 'fora' + ano }), tr); } catch (e) { /* sem a luva */ } delete s.jan['fora' + ano]; } } tr.foraDele = J.tipo; fez = true; }
      return fez;
    }
    // (9.9.0) A NOTÍCIA DA CLASSIFICAÇÃO: em janeiro do ano da Copa (ou da Eurocopa), se a seleção dele passou, se vai à repescagem ou se ficou fora. E, depois do torneio que ela não jogou, quem foi campeão
    function novidade() {
      if (!EL) return null; const s = E(), a = dataDe(hoje()).ano, h = hoje(), k = nossa(), v = s.cls || (s.cls = {}); if (diaDe(a, 1, 1) < (s.desde | 0)) return null;
      const tr = s.tor[a]; if (tr && tr.fim && tr.foraDele && !tr.anunciado) return { tipo: 'campFora', ano: a, comp: tr.foraDele, camp: tr.S.campeao };
      const J = SM.janelas(a, conf()).find((q) => q.tipo === 'mundial' || q.tipo === 'euro'); if (!J || v[a] || h < diaDe(a, 1, 2) || h >= diaDe(a, 5, 10)) return null;
      if (J.tipo === 'mundial') { if (copaFixa(a)) return null; const R = repescagem(a); return { tipo: 'classif', ano: a, comp: 'mundial', q: R.dir.includes(k) ? 'sim' : R.P && EL.jogoRep(R.P, k) || R.P && R.P.b.includes(k) && !R.P.f ? 'rep' : 'nao' }; }
      return { tipo: 'classif', ano: a, comp: 'euro', q: classifEuro(a).includes(k) ? 'sim' : 'nao' };
    }
    const viuNovidade = (N) => { const s = E(); if (N.tipo === 'classif') s.cls = { [N.ano]: N.q }; else if (s.tor[N.ano]) s.tor[N.ano].anunciado = true; gravar(); };
    // ---------------------------------------------------------------- O QUE O MAPA PRECISA MOSTRAR AGORA (um de cada vez)
    function pendente() {
      if (!contratado()) return null;
      try { atualizar(); } catch (e) { console.warn('[Seleção] atualizar:', e); }
      const h = hoje(), N = novidade(); if (N) return N;                  // (9.9.0)
      for (const W of janelasPerto()) {
        const x = st(W);
        if (ehTorneio(W) && h >= W.dAviso && x.conv == null && W.dias.some((q) => noMundialC(temp(), q))) { x.conv = false; x.aviso = x.cena = x.clube = true; gravar(); return { tipo: 'clubeMundial', ano: W.ano, comp: W.tipo }; }   // (9.9.0) a Copa Ouro e o Mundial de Clubes nos mesmos dias: o clube não libera
        if (h >= W.dAviso && h < W.dConv && !x.aviso) return { tipo: 'aviso', W };
        if (h === W.dConv && !x.cena) return { tipo: 'conv', W };
        if (h > W.dConv && h <= W.fim && !x.cena && x.conv != null) return { tipo: 'conv', W, atrasada: true };   // (saiu com ele longe do mapa: o cartão conta)
        if (x.cortado && !x.corteVisto && h <= W.fim + 5) return { tipo: 'corte', W, motivo: x.cortado };   // (9.7.0)
        if (x.conv && h >= W.ini && h <= W.fim) {
          const jogoHoje = (J) => { const m = motivoFora(h); return m ? { tipo: 'jogoFora', W, J, motivo: m.k } : { tipo: 'jogo', W, J }; };   // (9.7.0) convocado, mas sem condição hoje
          if (ehTorneio(W)) { const J = jogoTorneio(W); if (J && J.dia === h) return jogoHoje(J); }
          else { const J = jogosDa(W).find((q) => !q.feito && q.dia === h); if (J) return jogoHoje(J); }
        }
        if (ehTorneio(W) && h > W.fim) { const tr = E().tor[W.ano]; if (tr && tr.fim && !tr.anunciado) return { tipo: 'fimTorneio', W, tr }; }
      }
      return null;
    }
    const marcar = (W, campo, v) => { st(W)[campo] = v == null ? true : v; gravar(); };
    // ---------------------------------------------------------------- O QUE OS CARTÕES E A CENA MOSTRAM
    function resumoJanela(W) {
      const x = st(W), anoC = SM.anoCopa(W.ano), adv = ehTorneio(W) ? [] : jogosDa(W).map((J) => J.adv);
      return { tipo: W.tipo, nome: SM.NOME_COPA[W.tipo], ano: W.ano, anoCopa: anoC, sede: W.tipo === 'mundial' ? sedeDe(W.ano) : ehTorneio(W) ? (E().tor[W.ano] ? E().tor[W.ano].sede : W.tipo === 'america' ? torneio(W).sede : SM.sedeDoTorneio(W.tipo, W.ano, semDe(W.tipo + '|' + W.ano))) : sedeDe(anoC), dConv: W.dConv, dias: W.dias, adv, conv: x.conv, lista: x.lista, estava: x.estava, chance: x.chance };
    }
    // os efeitos da reação escolhida na cena (k: 'sonho' | 'trabalho' | 'demorou' | 'tempo' | 'perdem' | 'respeito')
    const REACOES = { sonho: [['humilde', 2], ['confiante', 2]], trabalho: [['disciplinado', 3]], demorou: [['confiante', 4], ['humilde', -3]], tempo: [['humilde', 3], ['disciplinado', 2]], perdem: [['confiante', 3], ['humilde', -3]], respeito: [['tranquilo', 3]] };
    function reagir(W, k) { const x = st(W); if (x.reacao) return; x.reacao = k; for (const [e, v] of REACOES[k] || []) try { Espectros.mover(e, v, 'reação à convocação'); } catch (e2) { /* nada */ } gravar(); }
    // a entrevista depois da convocação: convocado vai à TV (o estúdio); fora da lista, a zona mista
    async function entrevista(W) {
      const x = st(W); if (x.entrevista) return null; x.entrevista = true; gravar();
      const tor = ehTorneio(W), g = x.conv ? (tor ? GRUPO.final : GRUPO.conv) : (tor && x.estava ? GRUPO.corte : GRUPO.nao);
      try { const mod = await Fases.carregar('imprensa'); if (mod && mod.addSits) mod.addSits(SITS); } catch (e) { console.warn('[Seleção] imprensa:', e); return null; }
      const L = SITS.filter((q) => q.quando === g).sort(() => Math.random() - 0.5).slice(0, 2).map((q) => q.id);
      const P = pro(), ctx = Object.assign(C.ctxImprensa({ v: { h: 11, comp: 'liga', r: 0 } }, { c: P.clube, f: P.clube }, 'convite', null), { forcarCenario: x.conv ? 'estudio' : 'zonaMista', forcarSit: L });
      let r = null; try { r = await C.cenaImprensa(ctx); } catch (e) { console.warn('[Seleção] entrevista:', e); }
      if (r) C.aplicarImprensa(r, ctx, x.conv ? 'v' : 'e', false);
      return r;
    }
    // ---------------------------------------------------------------- O JOGO DA SELEÇÃO (jogar de verdade ou simular)
    async function jogar(W, J, deVerdade) {
      const s = E(), nosso = s.pais || PAIS, tor = ehTorneio(W);
      let res = null;
      if (deVerdade && C.partida) {
        const tr = tor ? torneio(W) : null, sede = tr ? tr.sede : null;
        const modelo = tor ? estadioTorneio(tr, J) : SM.estadioDe(J.casa ? nosso : J.adv);
        const compNome = T(SM.NOME_COPA[J.comp]) + (tor ? ' ' + W.ano : '');
        const fase = J.mata ? T(SM.copa.FASES[J.fase]) : J.grupo ? Tf('Grupo {0}', J.grupo) : J.comp === 'elim' || J.comp === 'elimEuro' ? Tf('Rodada {0}', (J.r | 0) + 1) : '';
        if (C.fichaSel) { try { C.fichaSel.antes(nosso, s.ama | 0); } catch (e) { /* nada */ } }   // (9.7.0)
        let r = null; try { r = await C.partida({ nosso, adv: J.adv, casa: J.casa, neutro: !!J.neutro, modelo, h: J.h, comp: compNome, fase, prorroga: temPr(J), mata: !!J.mata, final: !!J.final, fogos: !!(J.final || J.fase === 'sf'), num: s.num, sede, mundial: W.tipo === 'mundial', trofeu: { euro: 'eurosel', america: 'america', ouro: 'ouro' }[W.tipo] || '' }); } catch (e) { console.warn('[Seleção] partida:', e); }   // (8.0.39) mundial: a abertura e a festa próprias da Copa do Mundo (serieb.js)
        if (r && r.placar) res = { nos: r.placar[0], eles: r.placar[1], pen: r.penaltis || null, nota: +r.nota || 6, gols: r.gols | 0, ass: (r.estatisticas && r.estatisticas.assist) | 0, df: (r.estatisticas && r.estatisticas.defesas) | 0, pd: (r.estatisticas && r.estatisticas.penDefendidos) | 0, comPlayer: true, jogou: true, lesao: r.lesao || null, expulso: !!r.expulso, pr: !!r.prorrogacao };   // (9.7.0) a lesão e o vermelho valem
        if (C.fichaSel) { try { const z = C.fichaSel.depois(nosso); if (r) { s.susp = (s.susp | 0) + z.susp; s.ama = z.ama; } } catch (e) { /* nada */ } }   // os cartões passam para o save dele, e a ficha do motor (que é do aparelho) fica limpa. A lesão vira a da carreira, em dias
      }
      if (!res) res = simularDia(J, true);
      if (tor) registrarTorneio(W, J, res); else registrarJogo(W, J, res);
      return res;
    }
    const INTERIOR_BR = ['caipira', 'taboao', 'oeste'];
    function estadioTorneio(tr, J) {
      const liga = SM.ligaDaSede(tr.sede), pf = !liga && SM.PAIS_FORA ? SM.PAIS_FORA[tr.sede] : '', E0 = window.EstadiosA, L = [];   // (9.9.0) pf: Estados Unidos, México e Canadá (os clubes de lá são os convidados)
      try { const Lt = Object.values(TIME_DE).filter((t) => (pf ? t.pais === pf : liga === 'BR' ? t.div0 === 'A' : t.div0 === liga)); for (const t of Lt) { const m = E0.modeloDoClube(t.k); if (m && !L.includes(m) && (liga === 'BR' || !INTERIOR_BR.includes(m))) L.push(m); } } catch (e) { /* nada */ }   // (8.0.33) clube de fora sem casa própria cai nos estádios do interior do Brasil: na Copa de outro país, não
      if (!L.length) L.push(...SM.estadiosNac(tr.sede, 3));                // (9.9.0) sede sem clube no jogo (o Canadá)
      if (!L.length) return SM.estadioDe(tr.sede);
      if (J.final) return L[0];
      return L[semDe(J.adv + '|' + J.fase + '|' + J.rodada) % L.length];
    }
    // o resumo para o cartão do fim do torneio
    function resumoTorneio(W) {
      const tr = torneio(W), S = tr.S, s = E(), nosso = s.pais || PAIS, x = st(W);
      let ondeCaiu = '';
      if (S.campeao === nosso) ondeCaiu = 'campeao'; else if (S.vice === nosso) ondeCaiu = 'vice'; else if (S.terceiro === nosso) ondeCaiu = 'terceiro';
      else { const R = S.ko.slice().reverse().find((q) => q.jogos.some((J) => J.a === nosso || J.b === nosso)); ondeCaiu = R ? R.id : 'grupos'; }
      return { nome: SM.NOME_COPA[W.tipo], ano: W.ano, campeao: S.campeao, vice: S.vice, sede: tr.sede, nosso, ondeCaiu, conv: x.conv, feitos: x.feitos || [], gol: tr.gol || null };
    }
    // ---------------------------------------------------------------- O PAINEL DO DESENVOLVEDOR: uma janela que começa hoje
    function dev(o) {
      o = o || {}; const s = E(), h = hoje(), tipo = o.tipo || 'amistoso', ano = dataDe(h).ano;
      const W = { id: 'dev-' + h + '-' + tipo, ano, mes: dataDe(h).mes, tipo, rod: tipo === 'elim' || tipo === 'elimEuro' ? [0, 1] : null, dConv: h, dAviso: h - 1, forcar: o.conv };
      if (ehTorneio(W)) { W.ini = h + 1; W.dias = DIAS_TORNEIO[tipo].map((x, i) => h + 1 + i * 2); W.fim = W.dias[W.dias.length - 1]; }
      else { W.dias = [h + 1, h + 3]; W.ini = h + 1; W.fim = h + 3; }
      s.dev = W; delete s.jan[W.id]; if (ehTorneio(W)) delete s.tor[ano];
      st(W).aviso = true; gravar(); return W;
    }
    const estadioJogo = (W, J) => { const nosso = E().pais || PAIS; return ehTorneio(W) ? estadioTorneio(torneio(W), J) : SM.estadioDe(J.casa ? nosso : J.adv); };
    // convocado para o torneio de junho que ainda não acabou (as férias esperam)
    // (8.0.53, bug do Herick: "o amistoso parecia acontecer junto com a entrevista na TV") os dias dos jogos da seleção dele (convocado,
    //   ainda por jogar): o serieb.js não marca o programa de TV nesses dias nem na véspera
    function diasDeJogo() {
      const out = []; try { for (const W of janelasPerto()) { if (!st(W).conv) continue; if (ehTorneio(W)) { for (const d of W.dias || []) out.push(d); } else for (const J of jogosDa(W)) if (!J.feito) out.push(J.dia); } } catch (e) { /* sem seleção */ }
      return out;
    }
    function ocupado() { const h = hoje(); try { atualizar(); } catch (e) { /* nada */ }
      for (const W of janelasPerto()) if (!ehTorneio(W) && W.mes === 6 && h >= W.dConv - 8 && h <= W.fim && (st(W).conv || (st(W).conv == null && h <= W.dConv))) return true;   // (9.7.0) a data FIFA de junho: as férias só começam depois da lista (quem ficou fora) ou dos jogos
      for (const W of janelasPerto()) if (ehTorneio(W) && h >= W.dConv && h <= W.fim + 1 && st(W).conv && !(E().tor[W.ano] && E().tor[W.ano].fim)) return true; return false; }
    // (9.7.0) o próximo jogo da seleção em que ele pode jogar, até o dia dado (o pulo de dias para nele)
    function proximoJogo(ate, hojeVale) {
      let m = null; const h = hoje(); let sp = E().susp | 0;   // sp: os jogos de suspensão que ainda faltam cumprir
      for (const W of janelasPerto()) { if (!st(W).conv) continue; const J = ehTorneio(W) ? (h >= W.dConv && W.ini <= ate && !sp ? jogoTorneio(W) : null) : jogosDa(W).find((q) => { if (q.feito || deMolho(q.dia)) return false; if (sp > 0) { sp--; return false; } return true; }); if (J && (J.dia > h || (hojeVale && J.dia === h)) && J.dia <= ate && !deMolho(J.dia) && (!m || J.dia < m.dia)) m = { dia: J.dia, h: J.h, adv: nomeT(J.adv), W }; } return m;
    }
    try { const P0 = pro(); if (P0 && P0.evSit && /^ev_sel/.test(P0.evSit.id || '')) Fases.carregar('imprensa').then((m) => { if (m && m.addSits) m.addSits(SITS); }).catch(() => {}); } catch (e) { /* nada */ }   // (9.7.0) a pergunta do corte ficou para depois de recarregar
    function jogoDeHoje() { try { atualizar(); } catch (e) { /* nada */ } const h = hoje(), m = proximoJogo(h, true); return m && m.dia === h ? m : null; }   // (9.7.0) para o pulo de dias: chegou um dia de jogo da seleção (até de uma convocação que saiu no meio do pulo)
    // (9.9.0) a tabela das eliminatórias dele (o grupo, ou a tabela única da América do Sul): { nome, L: [{ k, p, j, sg, zona }], grupo, rep }
    function tabelaDele(W) {
      if (W.tipo !== 'elim' && W.tipo !== 'elimEuro') return null; const k = nossa();
      if (W.tipo === 'elim' && sulAm()) return { nome: T(SM.NOME_COPA.elim), L: SM.elim.tabela(elim(SM.anoCopa(W.ano))).map((x, i) => ({ k: x.k, p: x.p, j: x.j, sg: x.gp - x.gc, zona: i < 6 ? 1 : i === 6 ? 2 : 0 })) };
      const E0 = elimDele(W), gi = E0.g.findIndex((G) => G.includes(k)); return { nome: T(SM.NOME_COPA[W.tipo]), grupo: 'ABCDEFGHI'[gi], mais: !!EL.REGRA[E0.c].mais, L: EL.tabela(E0, gi).map((x, i) => ({ k: x.k, p: x.p, j: x.j, sg: x.gp - x.gc, zona: EL.zona(E0, gi, i) })) };
    }
    return { viuNovidade, /* (9.9.0) */ tabelaDele, repescagem, timesDaCopa, classifEuro, vaiAoMundial, proximoJogo, jogoDeHoje, motivoFora, simularDia, pendente, atualizar, marcar, decidir, avaliar, resumoJanela, reagir, entrevista, jogar, simularNosso, resumoTorneio, janelasPerto, dev, E, st, torneio, elim, sedeDe, ocupado, estadioJogo, diasDeJogo, nome: nomeT, FASES: SM.copa.FASES, SM, posJ, nomeJ, PAIS, VAGAS, SITS };
  }

  window.FutebolJS.registrarFase({ id: 'selecao', nome: 'A seleção (modo história)', nucleoMinimo: '8.0.33', iniciar: async () => {}, criar, SITS });
})();
