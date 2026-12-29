/* =====================================================================
   FUTEBOL JS · cenasMetro.js · (8.0.11) AS CENAS DE RUA DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'cenasMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa
     é o metropole.js (M.cenas), sempre a partir do mapa: ele fecha o mapa, a cena monta um lugar de fora (api.entrarLugarExtra, como a
     imprensa e o autógrafo), roda e sai (api.sairDoLugar), e o mapa volta.
   - A RUA (montarRua): a calçada, o meio-fio, a rua com a faixa, a calçada do outro lado com o muro e as árvores, o poste e a árvore
     da frente, e a FACHADA no norte (z = -3). Dois tipos: 'predio' (a portaria do prédio onde ele mora: vidro, marquise, número, as
     janelas) e 'loja' (a loja de um negócio: vitrines, toldo listrado nas cores do negócio, o letreiro, a fita na porta e o pano
     cobrindo o letreiro). Os vizinhos dos dois lados fecham o quadro. De noite: as luzes do poste e da vitrine.
   - O CONVITE DA TV (conviteTV): ele desce do prédio; o apresentador do programa (o mesmo boneco da imprensa.js) e o cinegrafista
     esperam na calçada, com a van da emissora estacionada. O apresentador conta o motivo (o hat-trick, o golaço que viralizou...),
     convida; aceitar abre a escolha do dia (os dias livres que o serieb.js manda) e ele combina a hora.
   - O PRESENTE (presente): a inauguração do negócio do par (a pizzaria da Carla, o mercado do Cadu, a cafeteria da Lúcia...). Os
     dois chegam andando, o par com as mãos nos olhos; "pode abrir": o pano do letreiro cai, confete, o par pula, corre e abraça; as
     falas de cada um. Coordenadas: x de oeste (-) a leste (+), z de norte (-) a sul (+); a câmera olha do sul.
   - (8.4.22) falas da Violeta, do Índigo e do Breno.
   - (9.3.0) frenteCasa: quem mora na casa com quintal ou na mini-mansão (C.nivelCasa() 2 ou 3) convida para morar junto e recebe a TV na frente da própria casa, numa rua de casas; os outros, na portaria do prédio.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (L) => L[Math.floor(Math.random() * L.length)];
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const agora = () => performance.now() / 1000;

  // ------------------------------------------------------------------ OS TEXTOS
  const TX = {
    inaug: X('INAUGURAÇÃO', 'GRAND OPENING', 'INAUGURACIÓN', 'INAUGURAZIONE', 'INAUGURATION'), hoje: X('HOJE!', 'TODAY!', '¡HOY!', 'OGGI!', 'AUJOURD’HUI !'),   // (8.0.13) o cavalete da inauguração
    // o convite da TV (o apresentador fala; {0} = o jogador, {1} = o nome do apresentador, {2} = o programa, {3} = a emissora)
    tv1: X('{0}! Que bom te encontrar. Eu sou {1}, do {2}, na {3}.', '{0}! Great to see you. I’m {1}, from {2} on {3}.', '¡{0}! Qué bueno encontrarte. Soy {1}, de {2}, en {3}.', '{0}! Che piacere trovarti. Sono {1}, di {2}, su {3}.', '{0} ! Ravi de te voir. Je suis {1}, de {2}, sur {3}.'),
    tvConv: X('A gente quer você no programa, ao vivo. Topa?', 'We want you on the show, live. Are you in?', 'Te queremos en el programa, en vivo. ¿Te animas?', 'Ti vogliamo nel programma, in diretta. Ci stai?', 'On te veut dans l’émission, en direct. Tu acceptes ?'),
    tvSim: X('Combinado! Dia {0}, às {1}. O carro da produção passa aqui para te buscar.', 'Deal! {0}, at {1}. The production car will pick you up here.', '¡Trato hecho! El {0}, a las {1}. El auto de la producción pasa a buscarte.', 'Affare fatto! Il {0}, alle {1}. L’auto della produzione passa a prenderti.', 'Marché conclu ! Le {0}, à {1}. La voiture de la production passe te chercher.'),
    tvNao: X('Que pena! Mas a porta do {0} fica aberta para você.', 'Too bad! But the door of {0} stays open for you.', '¡Qué pena! Pero la puerta de {0} queda abierta para ti.', 'Peccato! Ma la porta di {0} resta aperta per te.', 'Dommage ! Mais la porte de {0} reste ouverte pour toi.'),
    jSim: X('Topo, claro! Vai ser divertido.', 'Sure, I’m in! It’ll be fun.', '¡Claro que me animo! Va a ser divertido.', 'Certo che ci sto! Sarà divertente.', 'Bien sûr ! Ça va être amusant.'),
    jNao: X('Agora não dá. Fica para a próxima.', 'I can’t right now. Maybe next time.', 'Ahora no puedo. Queda para la próxima.', 'Adesso non posso. Sarà per la prossima.', 'Là, je ne peux pas. Une prochaine fois.'),
    qAceita: X('Ir ao {0}?', 'Go on {0}?', '¿Ir a {0}?', 'Andare a {0}?', 'Aller à {0} ?'),
    aceitar: X('Aceitar o convite', 'Accept the invitation', 'Aceptar la invitación', 'Accettare l’invito', 'Accepter l’invitation'),
    recusar: X('Agora não', 'Not now', 'Ahora no', 'Non adesso', 'Pas maintenant'),
    qDia: X('Qual dia fica bom?', 'Which day works?', '¿Qué día te queda bien?', 'Quale giorno va bene?', 'Quel jour te convient ?'),
    diaH: X('{0}, às {1}', '{0}, at {1}', '{0}, a las {1}', '{0}, alle {1}', '{0}, à {1}'),
    // o motivo do convite (o que o apresentador conta)
    mPoker: X('Quatro gols contra o {0}! Faz anos que ninguém faz isso por aqui.', 'Four goals against {0}! Nobody has done that around here in years.', '¡Cuatro goles contra {0}! Hace años que nadie hace eso por aquí.', 'Quattro gol contro il {0}! Da anni nessuno lo fa da queste parti.', 'Quatre buts contre {0} ! Personne n’a fait ça ici depuis des années.'),   // (8.1.1)
    mManita: X('Cinco gols contra o {0}! Uma noite que vai entrar para a história.', 'Five goals against {0}! A night that will go down in history.', '¡Cinco goles contra {0}! Una noche que va a entrar en la historia.', 'Cinque gol contro il {0}! Una serata che entrerà nella storia.', 'Cinq buts contre {0} ! Une soirée qui va entrer dans l’histoire.'),
    mHat: X('Aquele hat-trick contra o {0} parou o país. Só se fala nisso.', 'That hat-trick against {0} stopped the country. It’s all anyone talks about.', 'Ese hat-trick contra {0} paralizó el país. No se habla de otra cosa.', 'Quella tripletta contro il {0} ha fermato il paese. Non si parla d’altro.', 'Ce triplé contre {0} a arrêté le pays. On ne parle que de ça.'),
    mNota: X('Sua atuação contra o {0} foi a melhor da rodada. Os comentaristas não param de falar.', 'Your performance against {0} was the best of the round. The pundits won’t stop talking about it.', 'Tu actuación contra {0} fue la mejor de la fecha. Los comentaristas no paran de hablar.', 'La tua prestazione contro il {0} è stata la migliore della giornata. I commentatori non smettono di parlarne.', 'Ton match contre {0} était le meilleur de la journée. Les consultants ne parlent que de ça.'),
    mViral: X('Seu golaço contra o {0} viralizou. Tem gente imitando até na praia!', 'Your stunning goal against {0} went viral. People are copying it even on the beach!', 'Tu golazo contra {0} se volvió viral. ¡Hasta en la playa lo imitan!', 'Il tuo golazo contro il {0} è diventato virale. Lo imitano perfino in spiaggia!', 'Ton super but contre {0} est devenu viral. On l’imite même sur la plage !'),
    mGol1: X('Seu primeiro gol na Série A! Todo mundo quer ouvir essa história.', 'Your first goal in Série A! Everyone wants to hear that story.', '¡Tu primer gol en la Serie A! Todos quieren escuchar esa historia.', 'Il tuo primo gol in Serie A! Tutti vogliono sentire questa storia.', 'Ton premier but en Série A ! Tout le monde veut entendre cette histoire.'),
    // (8.1.4) jogando fora do Brasil: a liga pelo nome dela ({1})
    mGol1F: X('{1}: o seu primeiro gol! Todo mundo quer ouvir essa história.', '{1}: your first goal! Everyone wants to hear that story.', '{1}: ¡tu primer gol! Todos quieren escuchar esa historia.', '{1}: il tuo primo gol! Tutti vogliono sentire questa storia.', '{1} : ton premier but ! Tout le monde veut entendre cette histoire.'),
    mArtF: X('{1}: ninguém faz mais gol do que você. Ao vivo no nosso programa, seria um sonho!', '{1}: nobody scores more than you. Live on our show, it would be a dream!', '{1}: nadie hace más goles que tú. En vivo en nuestro programa, ¡sería un sueño!', '{1}: nessuno segna più di te. In diretta da noi, sarebbe un sogno!', '{1} : personne ne marque plus que toi. En direct chez nous, ce serait un rêve !'),
    mZebra: X('Ganhar do {0} com gol seu? O público quer saber como foi.', 'Beating {0} with your goal? The audience wants to know how it went.', '¿Ganarle a {0} con un gol tuyo? El público quiere saber cómo fue.', 'Battere il {0} con un tuo gol? Il pubblico vuole sapere com’è andata.', 'Battre {0} avec ton but ? Le public veut savoir comment ça s’est passé.'),
    mArt: X('O artilheiro do Brasileirão A, ao vivo no nosso programa. Seria um sonho!|A artilheira do Brasileirão A, ao vivo no nosso programa. Seria um sonho!', 'The top scorer of Brasileirão A, live on our show. It would be a dream!', '¡El goleador del Brasileirão A, en vivo en nuestro programa! Sería un sueño.|¡La goleadora del Brasileirão A, en vivo en nuestro programa! Sería un sueño.', 'Il capocannoniere del Brasileirão A, in diretta da noi. Sarebbe un sogno!|La capocannoniere del Brasileirão A, in diretta da noi. Sarebbe un sogno!', 'Le meilleur buteur du Brasileirão A, en direct chez nous. Ce serait un rêve !|La meilleure buteuse du Brasileirão A, en direct chez nous. Ce serait un rêve !'),
    mFama: X('Você é o nome do momento. O nosso público pediu, e a gente veio buscar.', 'You’re the name of the moment. Our audience asked, and we came to get you.', 'Eres el nombre del momento. Nuestro público lo pidió y vinimos a buscarte.', 'Sei il nome del momento. Il nostro pubblico l’ha chiesto e siamo venuti a prenderti.', 'Tu es le nom du moment. Notre public l’a demandé, et on est venus te chercher.'),
    // o presente (o jogador fala)
    pAnda: X('Só mais uns passos... sem espiar, hein!', 'Just a few more steps... no peeking!', 'Solo unos pasos más... ¡sin espiar, eh!', 'Ancora qualche passo... non sbirciare, eh!', 'Encore quelques pas... et on ne triche pas !'),
    pAbre: X('Pronto. Pode abrir os olhos.', 'Okay. You can open your eyes.', 'Listo. Ya puedes abrir los ojos.', 'Ecco. Puoi aprire gli occhi.', 'Voilà. Tu peux ouvrir les yeux.'),
    pEhSeu: X('É seu. Você sempre falou disso, e agora é de verdade.', 'It’s yours. You always talked about it, and now it’s real.', 'Es tuyo. Siempre hablaste de esto, y ahora es de verdad.', 'È tuo. Ne hai sempre parlato, e ora è vero.', 'C’est à toi. Tu en as toujours parlé, et maintenant c’est réel.'),
    pFim: X('Eu sei que você vai fazer dar certo.', 'I know you’ll make it work.', 'Sé que vas a hacer que funcione.', 'So che lo farai funzionare.', 'Je sais que tu vas en faire une réussite.'),
    pEspera: X('Espera...', 'Wait...', 'Espera...', 'Aspetta...', 'Attends...'),
    // (8.0.12) o convite para morar junto (na calçada do prédio novo)
    mPredio: X('Esse é o meu cantinho aqui na cidade grande.', 'This is my little place here in the big city.', 'Este es mi rinconcito aquí en la ciudad grande.', 'Questo è il mio angolino qui nella grande città.', 'Voici mon petit coin ici, dans la grande ville.'),   // (neutro: vale para a casa do clube e para as que ele comprou)
    mFalta: X('Só que lá dentro ainda tá faltando uma coisa...', 'But there’s still something missing in there...', 'Pero allá adentro todavía falta algo...', 'Però lì dentro manca ancora una cosa...', 'Mais là-dedans, il manque encore quelque chose...'),
    mOque: X('Faltando o quê?', 'Missing what?', '¿Qué falta?', 'Manca cosa?', 'Il manque quoi ?'),
    mChave: X('Você. Essa chave é sua. Vem morar comigo?', 'You. This key is yours. Will you move in with me?', 'Tú. Esta llave es tuya. ¿Vienes a vivir conmigo?', 'Tu. Questa chiave è tua. Vieni a vivere con me?', 'Toi. Cette clé est à toi. Tu viens vivre avec moi ?'),
    mFim: X('Então a casa é sua também.', 'Then this place is yours too.', 'Entonces la casa también es tuya.', 'Allora la casa è anche tua.', 'Alors la maison est à toi aussi.'),   // (neutro: quem recebe é o par)
  };
  // (8.0.12) a resposta de cada um ao convite para morar junto (o nome do jogador não entra; o "|" é do gênero do JOGADOR)
  const MORA = {
    lucia: [X('Morar com você?! Ai... sim! Mil vezes sim!', 'Live with you?! Oh... yes! A thousand times yes!', '¡¿Vivir contigo?! Ay... ¡sí! ¡Mil veces sí!', 'Vivere con te?! Oddio... sì! Mille volte sì!', 'Vivre avec toi ?! Oh... oui ! Mille fois oui !'),
      X('Só tem um detalhe: o Grão vem junto, tá? Ele já é de casa.', 'Just one detail: Grão comes too, okay? He’s already family.', 'Solo un detalle: Grão viene también, ¿sí? Ya es de la casa.', 'Solo un dettaglio: Grão viene con me, ok? È già di famiglia.', 'Juste un détail : Grão vient aussi, d’accord ? Il est déjà de la famille.')],
    carla: [X('Uma chave... pra mim? Faz tanto tempo que ninguém me espera em casa.', 'A key... for me? It’s been so long since anyone waited for me at home.', '¿Una llave... para mí? Hace tanto que nadie me espera en casa.', 'Una chiave... per me? È da tanto che nessuno mi aspetta a casa.', 'Une clé... pour moi ? Ça fait si longtemps que personne ne m’attend à la maison.'),
      X('Eu topo. E a cozinha é minha, combinado? Pizza de domingo nunca mais falta.', 'I’m in. And the kitchen is mine, deal? We’ll never go without Sunday pizza again.', 'Me apunto. Y la cocina es mía, ¿trato? La pizza del domingo no falta nunca más.', 'Ci sto. E la cucina è mia, d’accordo? La pizza della domenica non mancherà mai più.', 'Je suis partante. Et la cuisine est à moi, d’accord ? Plus jamais de dimanche sans pizza.')],
    cadu: [X('Sério?! Eu vou ter a minha própria cópia da chave?!', 'Seriously?! I get my own copy of the key?!', '¡¿En serio?! ¡¿Voy a tener mi propia copia de la llave?!', 'Davvero?! Avrò la mia copia della chiave?!', 'Sérieux ?! J’aurai mon propre double de la clé ?!'),
      X('Já vou separar uma gaveta pras minhas coisas. E a geladeira eu organizo!', 'I’m already picking a drawer for my stuff. And I’ll organize the fridge!', 'Ya voy a separar un cajón para mis cosas. ¡Y la heladera la ordeno yo!', 'Mi prendo subito un cassetto per le mie cose. E il frigo lo sistemo io!', 'Je réserve déjà un tiroir pour mes affaires. Et le frigo, c’est moi qui le range !')],
    violeta: [X('Morar com você? Eu vou responder com uma piada... não consigo. Eu quero. Quero muito.', 'Live with you? I’ll answer with a joke... I can’t. I want to. So much.', '¿Vivir contigo? Iba a responder con un chiste... no puedo. Quiero. Mucho.', 'Vivere con te? Volevo rispondere con una battuta... non ci riesco. Lo voglio. Tanto.', 'Vivre avec toi ? J’allais répondre par une blague... je n’y arrive pas. Je veux. Vraiment.'),
      X('O Osvaldo vai no banco da frente. Ele enjoa atrás.', 'Osvaldo rides up front. He gets carsick in the back.', 'Osvaldo va adelante. Atrás se marea.', 'Osvaldo sta davanti. Dietro gli viene la nausea.', 'Osvaldo monte devant. À l’arrière, il a mal au cœur.')],
    indigo: [X('Você está me oferecendo metade do armário? ...Desculpe. Fiquei sem palavras e fui para os cabides. Sim.', 'You’re offering me half the closet? ...Sorry. I ran out of words and went to hangers. Yes.', '¿Me ofreces la mitad del armario? ...Perdón. Me quedé sin palabras y pensé en perchas. Sí.', 'Mi offri metà armadio? ...Scusa. Senza parole, sono passato alle grucce. Sì.', 'Tu m’offres la moitié du dressing ? ...Pardon. À court de mots, je suis passé aux cintres. Oui.'),
      X('Levo os discos, o Anselmo e um ferro de passar decente. O resto a gente constrói.', 'I’ll bring the records, Anselmo and a decent iron. The rest we’ll build.', 'Llevo los discos, a Anselmo y una plancha decente. El resto lo construimos.', 'Porto i dischi, Anselmo e un ferro da stiro decente. Il resto lo costruiamo.', 'J’apporte les disques, Anselmo et un fer à repasser correct. Le reste, on le construit.')],
    breno: [X('Morar junto? ...Eu falava para todo mundo que cowboy dorme sozinho. Que frase idiota. Sim. Sim!', 'Move in together? ...I told everyone cowboys sleep alone. What a dumb line. Yes. Yes!', '¿Vivir juntos? ...Les decía a todos que el cowboy duerme solo. Qué frase idiota. Sí. ¡Sí!', 'Vivere insieme? ...Dicevo a tutti che il cowboy dorme da solo. Che frase idiota. Sì. Sì!', 'Vivre ensemble ? ...Je disais à tout le monde qu’un cow-boy dort seul. Quelle phrase idiote. Oui. Oui !'),
      X('Eu levo os halteres, o violão e a Morena. As três telas viram uma. Fechado?', 'I’ll bring the dumbbells, the guitar and Morena. Three screens become one. Deal?', 'Llevo las mancuernas, la guitarra y a Morena. Las tres pantallas pasan a ser una. ¿Trato?', 'Porto i manubri, la chitarra e Morena. I tre schermi diventano uno. Affare fatto?', 'J’apporte les haltères, la guitare et Morena. Trois écrans deviennent un. Marché conclu ?')],
    joao: [X('Atenção, torcida: a gente vai morar junto! E a resposta é SIM!', 'Attention, fans: we’re moving in together! And the answer is YES!', 'Atención, hinchada: ¡vamos a vivir juntos! ¡Y la respuesta es SÍ!', 'Attenzione, tifosi: andiamo a vivere insieme! E la risposta è SÌ!', 'Attention, supporters : on emménage ensemble ! Et la réponse est OUI !'),
      X('Eu levo o rádio e a coleção de camisas. O sofá é nosso.', 'I’ll bring the radio and the jersey collection. The couch is ours.', 'Yo llevo la radio y la colección de camisetas. El sofá es nuestro.', 'Io porto la radio e la collezione di maglie. Il divano è nostro.', 'J’apporte la radio et la collection de maillots. Le canapé est à nous.')],
    rosa: [X('Eu cuido de todo mundo... e agora alguém quer cuidar de mim também.', 'I take care of everyone... and now someone wants to take care of me too.', 'Yo cuido de todo el mundo... y ahora alguien quiere cuidarme a mí también.', 'Io mi prendo cura di tutti... e ora qualcuno vuole prendersi cura anche di me.', 'Je prends soin de tout le monde... et maintenant quelqu’un veut prendre soin de moi aussi.'),
      X('Sim, eu aceito. E a caixinha de primeiros socorros vem junto.', 'Yes, I accept. And the first-aid kit comes too.', 'Sí, acepto. Y el botiquín viene conmigo.', 'Sì, accetto. E la cassetta del pronto soccorso viene con me.', 'Oui, j’accepte. Et la trousse de secours vient avec moi.')],
    julia: [X('Morar junto? Na cidade grande? Bora!|Morar junto? Na cidade grande? Bora!', 'Move in together? In the big city? Let’s go!|Move in together? In the big city? Let’s go!', '¿Vivir juntos? ¿En la ciudad grande? ¡Vamos!|¿Vivir juntas? ¿En la ciudad grande? ¡Vamos!', 'Vivere insieme? Nella grande città? Andiamo!|Vivere insieme? Nella grande città? Andiamo!', 'Vivre ensemble ? Dans la grande ville ? C’est parti !|Vivre ensemble ? Dans la grande ville ? C’est parti !'),
      X('Eu levo a bola, você leva o resto. E a sala vira campinho no domingo!', 'I bring the ball, you bring the rest. And the living room becomes a pitch on Sundays!', 'Yo llevo la pelota, tú llevas el resto. ¡Y la sala es canchita el domingo!', 'Io porto il pallone, tu porti il resto. E la domenica il soggiorno diventa un campetto!', 'J’apporte le ballon, tu apportes le reste. Et le salon devient un terrain le dimanche !')],
  };
  // o letreiro de cada negócio do par (nome próprio: o idioma muda o jeito de dizer)
  const LETREIRO = {
    carla: X('PIZZARIA DA CARLA', 'CARLA’S PIZZERIA', 'PIZZERÍA DE CARLA', 'PIZZERIA DA CARLA', 'PIZZERIA DE CARLA'),
    cadu: X('MERCADO DO CADU', 'CADU’S MARKET', 'MERCADO DE CADU', 'MARKET DI CADU', 'MARCHÉ DE CADU'),
    violeta: X('ESTÚDIO DA VIOLETA', 'VIOLET’S TATTOO STUDIO', 'ESTUDIO DE VIOLETA', 'STUDIO DI VIOLA', 'STUDIO DE VIOLETTE'),
    indigo: X('ÍNDIGO ALTA MODA', 'INDIGO COUTURE', 'ÍNDIGO ALTA COSTURA', 'INDACO ALTA MODA', 'INDIGO COUTURE'),
    breno: X('CONTAS SEM MEDO', 'FEARLESS FINANCE', 'CUENTAS SIN MIEDO', 'CONTI SENZA PAURA', 'DES COMPTES SANS PEUR'),
    lucia: X('CAFÉ DA LÚCIA', 'LÚCIA’S CAFÉ', 'CAFÉ DE LÚCIA', 'CAFFÈ DI LÚCIA', 'CAFÉ DE LÚCIA'),
    joao: X('BAR DO JOÃO', 'JOÃO’S BAR', 'BAR DE JOÃO', 'BAR DI JOÃO', 'BAR DE JOÃO'),
    rosa: X('CUIDADOS DA ROSA', 'ROSA’S CARE', 'CUIDADOS DE ROSA', 'CURE DI ROSA', 'SOINS DE ROSA'),
    julia: X('ESCOLINHA DA JÚLIA', 'JÚLIA’S FOOTBALL SCHOOL', 'ESCUELITA DE JÚLIA', 'SCUOLA CALCIO DI JÚLIA', 'ÉCOLE DE FOOT DE JÚLIA'),
  };
  // a cara de cada negócio: as cores do toldo, a fachada, o letreiro e o desenho
  const VISUAL = {
    carla: { toldo: ['#c8202e', '#f4f4ec'], fachada: '#f0e2c8', base: '#7a3a22', placa: '#2f7a3a', letra: '#f4f4ec', icone: 'pizza', dentro: '#ffcf8a' },
    cadu: { toldo: ['#2f7a3a', '#f2c230'], fachada: '#e8e4d4', base: '#3a5a3a', placa: '#f2c230', letra: '#1f4a24', icone: 'cesta', dentro: '#fff2c8' },
    violeta: { toldo: ['#4a2a6a', '#1c1c1f'], fachada: '#d8d0e0', base: '#2a2230', placa: '#2a2230', letra: '#c79af2', icone: 'agulha', dentro: '#e0b8ff' },
    indigo: { toldo: ['#26306a', '#e8dcc0'], fachada: '#efe8dc', base: '#26304a', placa: '#26304a', letra: '#e6c87a', icone: 'cabide', dentro: '#ffe6b8' },
    breno: { toldo: ['#1f6a4a', '#f4f4f0'], fachada: '#e4e8e0', base: '#2a4a3a', placa: '#1f6a4a', letra: '#f4f4f0', icone: 'grafico', dentro: '#e8ffe8' },
    lucia: { toldo: ['#e8a0b0', '#f6eee2'], fachada: '#f6eee2', base: '#6a4428', placa: '#6a4428', letra: '#f6dccc', icone: 'xicara', dentro: '#ffd8a8' },
    joao: { toldo: ['#1f3a6a', '#f2c230'], fachada: '#d8dce4', base: '#1f2a3a', placa: '#1f3a6a', letra: '#f2c230', icone: 'bola', dentro: '#a8d0ff' },
    rosa: { toldo: ['#2a9a9a', '#f4f4f0'], fachada: '#f4f4f0', base: '#2a6a6a', placa: '#f4f4f0', letra: '#1f6a6a', icone: 'coracao', dentro: '#e8fff8' },
    julia: { toldo: ['#2f8a3a', '#f4f4f0'], fachada: '#e8f0e0', base: '#2a5a2a', placa: '#2f8a3a', letra: '#f2c230', icone: 'bola', dentro: '#f8ffd8' },
  };
  // as falas do par (cada um do seu jeito): ao ver, ao pular, depois do abraço. "|" = o gênero do JOGADOR
  const PAR = {
    carla: [X('Mentira... É uma pizzaria? Com o meu nome?!', 'No way... A pizzeria? With my name on it?!', '¿Mentira... Una pizzería? ¡¿Con mi nombre?!', 'Non ci credo... Una pizzeria? Con il mio nome?!', 'C’est pas vrai... Une pizzeria ? À mon nom ?!'),
      X('Eu vou ter o meu próprio forno! Você é maluco!|Eu vou ter o meu próprio forno! Você é maluca!', 'I’m getting my own oven! You’re crazy!', '¡Voy a tener mi propio horno! ¡Estás loco!|¡Voy a tener mi propio horno! ¡Estás loca!', 'Avrò il mio forno! Sei matto!|Avrò il mio forno! Sei matta!', 'Je vais avoir mon propre four ! Tu es fou !|Je vais avoir mon propre four ! Tu es folle !'),
      X('A primeira pizza sai hoje. E é sua, com borda recheada.', 'The first pizza comes out today. And it’s yours, with stuffed crust.', 'La primera pizza sale hoy. Y es tuya, con borde relleno.', 'La prima pizza esce oggi. Ed è tua, con il bordo ripieno.', 'La première pizza sort aujourd’hui. Et elle est pour toi, avec la croûte farcie.')],
    cadu: [X('Pera... Mercado do Cadu? Sou eu? Sou eu!', 'Wait... Cadu’s Market? That’s me? That’s me!', 'Espera... ¿Mercado de Cadu? ¿Soy yo? ¡Soy yo!', 'Aspetta... Market di Cadu? Sono io? Sono io!', 'Attends... Marché de Cadu ? C’est moi ? C’est moi !'),
      X('Eu sei de cor o preço de tudo. Vou organizar cada prateleira!', 'I know the price of everything by heart. I’m going to organize every shelf!', 'Me sé de memoria el precio de todo. ¡Voy a ordenar cada estante!', 'So a memoria il prezzo di tutto. Sistemerò ogni scaffale!', 'Je connais le prix de tout par cœur. Je vais ranger chaque rayon !'),
      X('Vai ter fruta fresquinha todo dia. E desconto de família, viu?', 'There’ll be fresh fruit every day. And a family discount, okay?', 'Va a haber fruta fresca todos los días. Y descuento familiar, ¿eh?', 'Ci sarà frutta fresca ogni giorno. E lo sconto di famiglia, eh?', 'Il y aura des fruits frais tous les jours. Et une remise famille, hein ?')],
    violeta: [X('Pera. Lê para mim. Eu preciso ouvir na voz de outra pessoa. Está escrito o meu nome?', 'Wait. Read it to me. I need to hear someone else say it. Is that my name?', 'Espera. Léemelo. Necesito oírlo en otra voz. ¿Dice mi nombre?', 'Aspetta. Leggimelo. Devo sentirlo da un’altra voce. C’è scritto il mio nome?', 'Attends. Lis-le-moi. J’ai besoin de l’entendre d’une autre voix. C’est mon nom ?'),
      X('Teto alto! Eu falei de teto alto UMA vez! Você guardou isso?!|Teto alto! Eu falei de teto alto UMA vez! Você guardou isso?!', 'High ceilings! I mentioned high ceilings ONCE! You remembered that?!|High ceilings! I mentioned high ceilings ONCE! You remembered that?!', '¡Techo alto! ¡Hablé del techo alto UNA vez! ¡¿Lo guardaste?!|¡Techo alto! ¡Hablé del techo alto UNA vez! ¡¿Lo guardaste?!', 'Soffitti alti! Li ho nominati UNA volta! Te lo sei ricordato?!|Soffitti alti! Li ho nominati UNA volta! Te lo sei ricordato?!', 'Des hauts plafonds ! J’en ai parlé UNE fois ! Tu t’en es souvenu ?!|Des hauts plafonds ! J’en ai parlé UNE fois ! Tu t’en es souvenue ?!'),
      X('O Osvaldo de dois metros vai ficar bem ali. E a primeira sessão é sua, para sempre.', 'The two-meter Osvaldo goes right there. And the first session is yours, forever.', 'El Osvaldo de dos metros va justo ahí. Y la primera sesión es tuya, para siempre.', 'L’Osvaldo di due metri va proprio lì. E la prima seduta è tua, per sempre.', 'L’Osvaldo de deux mètres ira juste là. Et la première séance est à toi, pour toujours.')],
    indigo: [X('A porta é pesada. ...É a porta que eu descrevi para você. Há anos.', 'The door is heavy. ...It’s the door I described to you. Years ago.', 'La puerta es pesada. ...Es la puerta que te describí. Hace años.', 'La porta è pesante. ...È la porta che ti avevo descritto. Anni fa.', 'La porte est lourde. ...C’est la porte que je t’avais décrite. Il y a des années.'),
      X('E o lustre. Você achou O lustre. Perdão, eu preciso sentar. Não, em pé. Não, sentar.', 'And the chandelier. You found THE chandelier. Sorry, I need to sit. No, stand. No, sit.', 'Y la araña. Encontraste LA araña. Perdón, debo sentarme. No, de pie. No, sentarme.', 'E il lampadario. Hai trovato IL lampadario. Scusa, devo sedermi. No, in piedi. No, seduto.', 'Et le lustre. Tu as trouvé LE lustre. Pardon, je dois m’asseoir. Non, debout. Non, assis.'),
      X('Um cabide por peça. E o primeiro cabide leva o seu nome.', 'One hanger per piece. And the first hanger carries your name.', 'Una percha por pieza. Y la primera percha lleva tu nombre.', 'Una gruccia per capo. E la prima gruccia porta il tuo nome.', 'Un cintre par pièce. Et le premier porte ton nom.')],
    breno: [X('"Contas sem Medo". Na cidade grande. Você pôs o nome da aula da praça. Do lado da igreja. Com oito pessoas.', '“Fearless Finance.” In the big city. You used the name of that class. By the church. With eight people.', '"Cuentas sin Miedo". En la ciudad grande. Le pusiste el nombre de aquella clase. Junto a la iglesia. Con ocho personas.', '“Conti senza Paura”. In città. Hai messo il nome di quella lezione. Accanto alla chiesa. Con otto persone.', '« Des Comptes sans Peur ». En grande ville. Tu as mis le nom du cours. Près de l’église. Avec huit personnes.'),
      X('Eu vendi "sucesso" a vida inteira e nunca tinha visto um de perto. Era isso aqui.', 'I sold “success” all my life and never saw one up close. This was it.', 'Vendí "éxito" toda la vida y nunca vi uno de cerca. Era esto.', 'Ho venduto “successo” per una vita e non ne avevo mai visto uno da vicino. Era questo.', 'J’ai vendu du « succès » toute ma vie sans jamais en voir de près. C’était ça.'),
      X('Primeira aula: de graça. Segunda também. Tá, eu preciso rever esse modelo. Vem cá, me abraça.', 'First class: free. The second too. Okay, I need to rethink this model. Come here, hug me.', 'Primera clase: gratis. La segunda también. Bueno, debo revisar el modelo. Ven, abrázame.', 'Prima lezione: gratis. Anche la seconda. Ok, devo rivedere il modello. Vieni, abbracciami.', 'Premier cours : gratuit. Le deuxième aussi. Bon, il faut revoir ce modèle. Viens, serre-moi.')],
    lucia: [X('Ai, meu Deus... uma cafeteria? Com confeitaria e tudo?', 'Oh my... a café? With a pastry shop and everything?', 'Ay, Dios mío... ¿una cafetería? ¿Con pastelería y todo?', 'Oddio... una caffetteria? Con la pasticceria e tutto?', 'Oh là là... un café ? Avec une pâtisserie et tout ?'),
      X('Eu sempre sonhei com o cheiro de café de manhã cedo, num lugar meu!', 'I always dreamed of the smell of coffee early in the morning, in a place of my own!', '¡Siempre soñé con el olor a café temprano, en un lugar mío!', 'Ho sempre sognato il profumo del caffè la mattina presto, in un posto mio!', 'J’ai toujours rêvé de l’odeur du café tôt le matin, dans un endroit à moi !'),
      X('O primeiro bolo de cenoura é seu. Com bastante cobertura.', 'The first carrot cake is yours. With lots of frosting.', 'La primera torta de zanahoria es tuya. Con mucha cobertura.', 'La prima torta di carote è tua. Con tanta glassa.', 'Le premier gâteau à la carotte est pour toi. Avec plein de nappage.')],
    joao: [X('Não acredito... Um bar esportivo? Com estúdio de rádio?!', 'I can’t believe it... A sports bar? With a radio studio?!', 'No lo puedo creer... ¿Un bar deportivo? ¡¿Con estudio de radio?!', 'Non ci credo... Un bar sportivo? Con lo studio radio?!', 'Je n’y crois pas... Un bar sportif ? Avec un studio radio ?!'),
      X('Eu vou narrar os seus jogos daqui, ao vivo! Que golaaaço!', 'I’m going to call your games from here, live! What a goooal!', '¡Voy a narrar tus partidos desde acá, en vivo! ¡Qué golaaazo!', 'Racconterò le tue partite da qui, in diretta! Che golaaazo!', 'Je vais commenter tes matchs d’ici, en direct ! Quel buuut !'),
      X('A primeira transmissão é a sua estreia. Já tenho até o bordão.', 'The first broadcast will be your next game. I even have the catchphrase.', 'La primera transmisión es tu próximo partido. Ya tengo hasta el lema.', 'La prima diretta sarà la tua prossima partita. Ho già pure il tormentone.', 'La première émission, ce sera ton prochain match. J’ai même déjà le slogan.')],
    rosa: [X('Um espaço de cuidados... com o meu nome na porta?', 'A care center... with my name on the door?', '¿Un espacio de cuidados... con mi nombre en la puerta?', 'Uno spazio di cura... con il mio nome sulla porta?', 'Un espace de soins... avec mon nom sur la porte ?'),
      X('Eu vou poder cuidar de tanta gente aqui. Você não imagina o que isso significa.', 'I’ll be able to care for so many people here. You can’t imagine what this means.', 'Voy a poder cuidar de tanta gente aquí. No te imaginas lo que significa.', 'Potrò prendermi cura di tante persone qui. Non immagini cosa significa.', 'Je vais pouvoir prendre soin de tant de gens ici. Tu n’imagines pas ce que ça représente.'),
      X('A primeira consulta é sua. Alongamento antes do jogo, combinado?', 'The first appointment is yours. Stretching before the game, deal?', 'La primera consulta es tuya. Estiramiento antes del partido, ¿trato?', 'La prima visita è tua. Stretching prima della partita, d’accordo?', 'Le premier rendez-vous est pour toi. Étirements avant le match, d’accord ?')],
    julia: [X('Uma escolinha de futebol?! Pra criançada do bairro?', 'A football school?! For the neighborhood kids?', '¡¿Una escuelita de fútbol?! ¿Para los chicos del barrio?', 'Una scuola calcio?! Per i bambini del quartiere?', 'Une école de foot ?! Pour les enfants du quartier ?'),
      X('Eu vou ensinar a molecada a chutar com as duas pernas!', 'I’m going to teach the kids to kick with both feet!', '¡Voy a enseñarles a los chicos a patear con las dos piernas!', 'Insegnerò ai bambini a calciare con tutti e due i piedi!', 'Je vais apprendre aux enfants à frapper des deux pieds !'),
      X('E você vai dar a primeira aula. Não aceito não como resposta!', 'And you’re giving the first lesson. I won’t take no for an answer!', 'Y tú vas a dar la primera clase. ¡No acepto un no como respuesta!', 'E la prima lezione la fai tu. Non accetto un no!', 'Et c’est toi qui donnes le premier cours. Je n’accepte pas de refus !')],
  };
  const PAR_ESPIA = X('Tô curioso demais... posso abrir?', 'I’m so curious... can I open them?', 'Me muero de curiosidad... ¿puedo abrir?', 'Sono troppo curioso... posso aprire?', 'Je suis trop curieux... je peux ouvrir ?');
  const PAR_ESPIA_F = X('Tô curiosa demais... posso abrir?', 'I’m so curious... can I open them?', 'Me muero de curiosidad... ¿puedo abrir?', 'Sono troppo curiosa... posso aprire?', 'Je suis trop curieuse... je peux ouvrir ?');

  function criar(C) {
    const api = C.api, t = C.t, T = (k) => C.t(k), S = () => api.S();   // (T com o t: o "masc|fem" do jogador é resolvido)
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, c); };
    const mat = (cor) => api.guardar(new THREE.MeshLambertMaterial({ color: cor }));
    const matLuz = (cor) => api.guardar(new THREE.MeshBasicMaterial({ color: cor }));
    function canvasTex(w, h, desenhar) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; desenhar(c.getContext('2d'), w, h);
      const tx = new THREE.CanvasTexture(c); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; return api.guardar(tx);
    }
    function placa(grupo, w, h, tex, x, y, z, ry, luz) {
      const m = new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(w, h)), api.guardar(luz ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshLambertMaterial({ map: tex })));
      m.position.set(x, y, z); if (ry) m.rotation.y = ry; grupo.add(m); return m;
    }
    // o texto do letreiro (pixel: escrito pequeno e ampliado sem suavizar)
    function texLetreiro(txt, fundo, letra, icone) {
      const W = 256, H = 40;
      return canvasTex(W, H, (g) => {
        g.fillStyle = fundo; g.fillRect(0, 0, W, H); g.fillStyle = letra; g.fillRect(0, 0, W, 2); g.fillRect(0, H - 2, W, 2);
        g.font = 'bold 15px monospace'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = letra; g.fillText(txt, W / 2 + (icone ? 10 : 0), H / 2 + 1, W - (icone ? 44 : 12));
        if (icone) desenharIcone(g, icone, 6, 6, letra);
      });
    }
    function desenharIcone(g, ic, x, y, cor) {
      const p = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
      if (ic === 'pizza') { p('#f2c230', 2, 2, 24, 24); p('#e8892a', 0, 0, 28, 3); p('#c8202e', 6, 7, 5, 5); p('#c8202e', 16, 12, 5, 5); p('#c8202e', 9, 18, 5, 5); }
      else if (ic === 'cesta') { p('#8a5a2b', 2, 12, 24, 14); p('#c9a043', 4, 14, 20, 2); p('#c8202e', 6, 6, 7, 7); p('#4f9a3f', 15, 5, 7, 8); }
      else if (ic === 'xicara') { p('#f6eee2', 4, 10, 16, 14); p('#6a4428', 6, 10, 12, 3); p('#f6eee2', 20, 13, 5, 6); p(cor, 7, 2, 2, 6); p(cor, 13, 2, 2, 6); }
      else if (ic === 'agulha') { p('#c79af2', 3, 3, 20, 20); p('#2a2230', 5, 5, 16, 16); p('#f4f4f0', 8, 8, 3, 9); p('#c9ced4', 11, 11, 8, 3); p('#c79af2', 8, 17, 3, 2); p('#e86a9a', 16, 15, 3, 3); }   // (8.4.22) a máquina de tatuar
      else if (ic === 'cabide') { p('#e6c87a', 12, 3, 4, 2); p('#e6c87a', 13, 5, 2, 5); p('#e6c87a', 9, 10, 10, 2); p('#e6c87a', 5, 12, 18, 2); p('#e6c87a', 2, 14, 24, 2); p('#f4f4f0', 8, 16, 12, 9); }
      else if (ic === 'grafico') { p('#f4f4f0', 2, 3, 24, 21); p('#1f6a4a', 5, 15, 4, 7); p('#1f6a4a', 11, 11, 4, 11); p('#f2c230', 17, 6, 4, 16); }
      else if (ic === 'coracao') { p('#e86a9a', 4, 6, 8, 8); p('#e86a9a', 14, 6, 8, 8); p('#e86a9a', 6, 12, 14, 8); p('#e86a9a', 10, 20, 6, 4); }
      else { p('#f4f4f0', 4, 4, 20, 20); p('#1c1c1f', 11, 4, 6, 4); p('#1c1c1f', 4, 11, 4, 6); p('#1c1c1f', 20, 11, 4, 6); p('#1c1c1f', 11, 20, 6, 4); p('#1c1c1f', 11, 11, 6, 6); }
    }

    // ================================================================ A RUA (o lugar de fora)
    //   o = { tipo: 'predio' | 'loja', noite, vis (VISUAL), letreiro (texto), van: { cor, cor2, txt } }
    function montarRua(o) {
      const G = new api.Geo(), grupo = new THREE.Group(), noite = !!o.noite, nt = (c, f) => (noite ? mistura(c, '#0a1020', f == null ? 0.42 : f) : c);
      const xs = 46, ext = {};   // (8.0.13) a rua vai muito além do quadro (antes 13 m para cada lado: nos planos abertos aparecia o fundo vazio)
      // o chão: a calçada (de -3 a 0,8), o meio-fio, a rua (até 7), a calçada de lá (7 a 9) e o muro
      G.box(xs * 2, 0.1, 4.5, nt('#b8b4ac'), 0, -0.1, -1.45); for (let x = -xs; x < xs; x += 0.8) G.box(0.02, 0.005, 4.5, nt('#a29e96'), x, 0, -1.45); for (let z = -3.4; z < 0.8; z += 0.8) G.box(xs * 2, 0.005, 0.02, nt('#a29e96'), 0, 0, z);   // (8.0.13) a calçada vai até o pé das fachadas mais recuadas (antes aparecia o céu por baixo delas)
      G.box(xs * 2, 0.16, 0.2, nt('#d8d4cc'), 0, -0.1, 0.8); G.box(xs * 2, 0.06, 6.2, nt('#3a3c40'), 0, -0.16, 4.0);
      for (let x = -xs + 0.6; x < xs; x += 2.4) G.box(1.2, 0.005, 0.14, nt('#f2f2e8'), x, -0.1, 4.0);
      G.box(xs * 2, 0.1, 2.2, nt('#b8b4ac'), 0, -0.1, 8.2); G.box(xs * 2, 1.2, 0.3, nt('#c8bca8'), 0, 0, 9.3); G.box(xs * 2, 0.08, 0.36, nt('#a09480'), 0, 1.2, 9.3);
      for (const x of [-21, -15, -9, -3, 3, 9, 15, 21]) arvore(G, x, 8.4, nt, 1.0);
      entorno(G, grupo, nt, noite, o);   // (8.0.13) os outros prédios da quadra, os do outro lado da rua e o horizonte atrás
      // a fachada principal e os vizinhos
      const casa = o.tipo === 'predio' && (o.casa | 0) >= 2;               // (9.3.0) a frente da casa dele
      if (casa) frenteCasa(G, grupo, nt, noite, ext, o.casa | 0); else if (o.tipo === 'predio') predio(G, grupo, nt, noite, ext); else loja(G, grupo, nt, noite, o, ext);
      if (!casa) vizinho(G, -8.4, 6.6, nt('#c9b8a0'), nt('#8a7a64'), nt, 'fechada', noite, grupo);
      if (!casa) vizinho(G, 8.4, 6.6, nt('#a8b8c4'), nt('#5a6a7a'), nt, 'banca', noite, grupo);
      // o poste (leste) e a árvore com o canteiro (oeste); o banco e a lixeira
      G.box(0.12, 3.6, 0.12, nt('#3a3e44'), 4.6, 0, 0.45); G.box(0.9, 0.08, 0.12, nt('#3a3e44'), 4.2, 3.55, 0.45); G.box(0.36, 0.14, 0.24, nt('#2a2e34'), 3.8, 3.42, 0.45);
      const lamp = new THREE.Mesh(api.guardar(new THREE.BoxGeometry(0.3, 0.04, 0.2)), matLuz(noite ? 0xfff0c0 : 0xd8d8c8)); lamp.position.set(3.8, 3.41, 0.45); grupo.add(lamp);
      G.box(1.2, 0.14, 1.2, nt('#8a7a64'), -4.8, -0.02, 0.0); G.box(1.0, 0.1, 1.0, nt('#5a4430'), -4.8, 0.02, 0.0); arvore(G, -4.8, 0.0, nt, 1.15);
      G.box(1.4, 0.06, 0.42, nt('#6a4428'), -7.0, 0.44, 0.3); G.box(1.4, 0.36, 0.06, nt('#6a4428'), -7.0, 0.5, 0.5); for (const dx of [-0.6, 0.6]) G.box(0.06, 0.44, 0.36, nt('#2a2e34'), -7.0 + dx, 0, 0.32);   // o banco (longe do caminho e das câmeras)
      G.box(0.34, 0.6, 0.34, nt('#3a7a5a'), -2.9, 0, 0.45); G.box(0.38, 0.05, 0.38, nt('#2a5a42'), -2.9, 0.6, 0.45);
      // a van da emissora (o convite da TV)
      if (o.van) van(G, grupo, o.van, 5.8, 2.2, nt);
      grupo.add(G.malha(api.MAT));
      if (noite) {
        const l1 = new THREE.PointLight(0xffe8b8, 1.1, 9, 1.4); l1.position.set(3.8, 3.2, 0.5); grupo.add(l1);
        const l2 = new THREE.PointLight(o.tipo === 'loja' ? 0xffd8a0 : 0xfff0d8, casa ? 1.7 : 1.2, casa ? 13 : 8, 1.4); l2.position.set(casa ? 1.6 : 0, casa ? 3.0 : 2.4, casa ? -3.0 : -1.2); grupo.add(l2);
        const l3 = new THREE.PointLight(0xdfe4ff, 0.9, 7, 1.4); l3.position.set(0.8, 2.2, 2.8); grupo.add(l3);   // luz do lado da rua: de noite o rosto de quem olha para a rua não fica no escuro
      }
      const luz = noite ? { ceu: '#3a4a6a', chao: '#1a1a22', hi: 0.5, sol: '#b8c4e0', si: 0.22, sp: [6, 20, 8] } : { ceu: '#d8ecff', chao: '#6a665c', hi: 0.88, sol: '#fff4dc', si: 0.78, sp: [6, 20, 9] };
      if (casa) { luz.hi = noite ? 0.8 : 0.7; luz.si = noite ? 0.34 : 0.6; }   // (a casa clara e a cerca branca estouravam ao sol e sumiam de noite)
      const col = [{ x0: -xs, x1: xs, z0: -9, z1: -2.95 }];
      return { grupo, luz, fundo: noite ? '#0c1220' : '#a8d0f0', col, ext };
    }
    // (8.0.13) O ENTORNO: a quadra continua dos dois lados (prédios com lojinhas embaixo), do outro lado da rua tem outra fileira de prédios
    //   (por trás do muro baixo) e, atrás da loja, os prédios altos do centro enchem o céu. Na loja, a decoração da inauguração: as
    //   bandeirolas, os arranjos de flores na calçada e o cavalete com o aviso. Tudo na mesma malha (uma chamada de desenho).
    function entorno(G, grupo, nt, noite, o) {
      const rn = (() => { let s = 1234567; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
      const PAL = ['#d8c0a8', '#b8c4cc', '#c9b38c', '#a8b89c', '#c8c0d8', '#e0d4b8', '#d8a080'], LOJAS = ['#c8352b', '#2a64b8', '#4f9a3f', '#e8742a', '#7a4fb0', '#3fb7b0'];
      const fachada = (x0, w, z, lado) => {   // lado = 1: a frente virada para +z (a nossa calçada) · -1: virada para -z (o outro lado da rua)
        const h = 6.5 + rn() * 7, cor = nt(PAL[Math.floor(rn() * PAL.length)]), cx = x0 + w / 2, zf = z + lado * 0.2;
        G.box(w - 0.15, h, 0.4, cor, cx, 0, z); G.box(w - 0.05, 0.25, 0.5, nt(mistura(PAL[0], '#000000', 0.35)), cx, h, z);
        const lj = LOJAS[Math.floor(rn() * LOJAS.length)];
        G.box(w * 0.7, 2.2, 0.05, nt('#2a3038'), cx, 0.15, zf); G.box(w * 0.66, 1.9, 0.03, noite ? '#ffd8a0' : nt('#7a9ab4', 0.25), cx, 0.3, zf + lado * 0.03);   // a vitrine da lojinha
        G.box(w * 0.75, 0.12, 0.9, nt(lj), cx, 2.5, zf + lado * 0.4); G.box(w * 0.75, 0.25, 0.05, nt(lj), cx, 2.3, zf + lado * 0.86);   // o toldo
        G.box(w * 0.5, 0.45, 0.06, nt('#f4f0e6'), cx, 2.9, zf + lado * 0.02); G.box(w * 0.4, 0.12, 0.07, nt(lj), cx, 3.05, zf + lado * 0.03);   // a placa (as letras, de longe, são só uma faixa)
        for (let y = 4.0; y < h - 1.2; y += 2.3) for (let k = 0.9; k < w - 0.8; k += 1.7) G.box(0.9, 1.1, 0.05, noite ? (rn() < 0.55 ? '#ffe2a0' : nt('#28303c')) : nt('#5a7a96', 0.3), x0 + k + 0.2, y, zf);
      };
      const casa = o.tipo === 'predio' && (o.casa | 0) >= 2;               // (9.3.0) na rua de casas não há parede de prédio nem vão para tapar, e o centro fica longe
      if (!casa) for (const s of [-1, 1]) { G.box(1.4, 9.5, 0.4, nt('#cfc4b0'), s * 4.45, 0, -3.5); G.box(1.4, 0.5, 0.44, nt('#8a7a64'), s * 4.45, 0, -3.48); }   // o vão entre a fachada do meio e os vizinhos (antes o céu aparecia por ali)
      if (!casa) for (const s of [-1, 1]) { for (let x = 11.7; x < 46; ) { const w = 4.5 + rn() * 2.5; fachada(s > 0 ? x : -x - w, w, -3.3, 1); x += w; } }   // a nossa quadra, depois dos vizinhos
      for (let x = -46; x < 46; ) { const w = 4.5 + rn() * 3; fachada(x, w, 10.6, -1); x += w; }   // o outro lado da rua (atrás do muro baixo)
      for (let x = -46; x < 46; ) { const w = 3 + rn() * 4, h = 12 + rn() * 14, c = nt(noite ? '#1e2634' : ['#9fb4c8', '#b4c4d4', '#8ea6bc', '#a8b4c0'][Math.floor(rn() * 4)]); G.box(w - 0.4, h, 3, c, x + w / 2, 0, (casa ? -30 : -12) - rn() * 6); x += w + rn() * 1.5; }   // o centro, ao fundo
      for (const s of [-1, 1]) { G.box(5, 13, 17, nt('#a8b4c0'), s * 48.5, 0, 3.2); for (let y = 1.5; y < 12; y += 2.3) for (let z = -4; z < 11; z += 1.8) G.box(0.05, 1.0, 0.9, noite ? (rn() < 0.5 ? '#ffe2a0' : nt('#28303c')) : nt('#5a7a96', 0.3), s * 45.97, y, z); }   // as pontas da rua fechadas (um prédio atravessado)
      if (o.tipo !== 'loja') return;
      const V = o.vis, cores = [V.toldo[0], '#f2c230', V.toldo[1] === '#f4f4ec' ? '#2a64b8' : V.toldo[1], '#4f9a3f'];
      for (const s of [-1, 1]) {   // as bandeirolas: do canto da loja até o vizinho, em dois varais
        for (let i = 0; i < 14; i++) { const x = s * (3.9 + i * 0.5), y = 4.55 - Math.sin(i / 13 * Math.PI) * 0.35; G.box(0.04, 0.04, 0.5, nt('#e8e4dc'), x, y + 0.2, -2.75); G.box(0.3, 0.32, 0.03, nt(cores[i % 4]), x, y - 0.12, -2.5); }
        const fx = s * 1.95, fz = -1.8;   // os arranjos de flores (o cavalete de três pés e a coroa colorida)
        for (const d of [-0.18, 0.18]) G.box(0.04, 1.1, 0.04, nt('#6a4428'), fx + d, 0, fz);
        G.box(0.75, 0.75, 0.1, nt('#3f8a3a'), fx, 1.0, fz); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; G.box(0.16, 0.16, 0.12, nt(cores[k % 4]), fx + Math.cos(a) * 0.3, 1.3 + Math.sin(a) * 0.3, fz + 0.03); }
        G.box(0.5, 0.12, 0.13, nt('#f4f0e6'), fx, 0.95, fz + 0.04);
      }
      const cx = -3.2, cz = -1.2;   // o cavalete com o aviso da inauguração
      G.box(0.05, 1.3, 0.05, nt('#6a4428'), cx - 0.35, 0, cz); G.box(0.05, 1.3, 0.05, nt('#6a4428'), cx + 0.35, 0, cz); G.box(0.05, 1.2, 0.05, nt('#6a4428'), cx, 0, cz - 0.35);
      placa(grupo, 0.86, 0.62, canvasTex(86, 62, (g) => { g.fillStyle = '#1c2a22'; g.fillRect(0, 0, 86, 62); g.fillStyle = '#c9a043'; g.fillRect(0, 0, 86, 3); g.fillRect(0, 59, 86, 3); g.fillStyle = '#f4f0e6'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T(TX.inaug), 43, 20, 82); g.fillStyle = '#f2c230'; g.fillText(T(TX.hoje), 43, 40, 80); }), cx, 1.0, cz + 0.04, 0, noite);
    }
    function mistura(a, b, f) { const x = parseInt(String(a).slice(1), 16), y = parseInt(String(b).slice(1), 16), c = (s) => Math.round(((x >> s) & 255) * (1 - f) + ((y >> s) & 255) * f); return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); }
    function arvore(G, x, z, nt, k) {
      G.gt = 1;                                                        // (8.1.11) árvore
      G.box(0.18 * k, 1.6 * k, 0.18 * k, nt('#6a4428'), x, 0, z);
      G.box(1.5 * k, 1.0 * k, 1.5 * k, nt('#3f8a3a'), x, 1.5 * k, z); G.box(1.1 * k, 0.7 * k, 1.1 * k, nt('#4f9a46'), x + 0.1, 2.4 * k, z - 0.1); G.box(0.9 * k, 0.5 * k, 0.9 * k, nt('#357a32'), x - 0.35 * k, 1.3 * k, z + 0.35 * k); G.gt = 0;
    }
    function janela(G, x, y, z, w, h, nt, acesa) { G.box(w + 0.12, h + 0.12, 0.06, nt('#e8e4dc'), x, y - 0.06, z); G.box(w, h, 0.04, acesa ? '#ffe2a0' : nt('#5a7a96', 0.3), x, y, z + 0.03); G.box(0.04, h, 0.05, nt('#e8e4dc'), x, y, z + 0.04); G.box(w + 0.2, 0.06, 0.16, nt('#d8d4cc'), x, y - 0.1, z + 0.06); }
    // o prédio dele: a portaria de vidro com a marquise, o número, as caixas de correio e as janelas dos andares
    function predio(G, grupo, nt, noite, ext) {
      const z = -3, W = 10;
      G.box(W, 13, 0.4, nt('#d8cfc0'), 0, 0, z - 0.2); G.box(W + 0.1, 1.0, 0.44, nt('#6a6a6e'), 0, 0, z - 0.2);   // a parede e o rodapé de granito
      G.box(3.0, 2.6, 0.06, nt('#2a3038'), 0, 0, z + 0.01);                                                       // o vão da portaria
      for (const dx of [-0.75, 0.75]) G.box(1.4, 2.4, 0.04, noite ? '#c8d8e8' : nt('#8ab0cc', 0.2), dx, 0.05, z + 0.05);   // as portas de vidro
      for (const dx of [-1.5, 0, 1.5]) G.box(0.08, 2.6, 0.08, nt('#c9ced4'), dx, 0, z + 0.06);
      G.box(4.0, 0.2, 1.4, nt('#3a3e44'), 0, 2.7, z + 0.7); G.box(4.0, 0.06, 1.4, nt('#c9a043'), 0, 2.9, z + 0.7);   // a marquise
      for (const dx of [-1.9, 1.9]) G.box(0.1, 2.7, 0.1, nt('#3a3e44'), dx, 0, z + 1.35);
      placa(grupo, 1.0, 0.36, canvasTex(64, 24, (g) => { g.fillStyle = '#c9a043'; g.fillRect(0, 0, 64, 24); g.fillStyle = '#1c1c1f'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1250', 32, 13); }), 2.4, 2.1, z + 0.02);
      for (let i = 0; i < 4; i++) G.box(0.3, 0.22, 0.12, nt('#8a8e94'), 2.6 + (i % 2) * 0.34, 1.0 + Math.floor(i / 2) * 0.26, z + 0.05);   // as caixas de correio
      for (const dx of [-2.4, 2.4]) { G.box(0.5, 0.5, 0.5, nt('#5a4a3a'), dx + (dx < 0 ? -0.2 : 0.6), 0, z + 0.45); G.box(0.6, 0.7, 0.6, nt('#3f8a3a'), dx + (dx < 0 ? -0.2 : 0.6), 0.5, z + 0.45); }
      for (let a = 0; a < 3; a++) for (const x of [-3.8, -1.3, 1.3, 3.8]) janela(G, x, 3.6 + a * 2.6, z + 0.01, 1.4, 1.5, nt, noite && (a + x) % 2 === 0);
      ext.porta = { x: 0, z: z + 0.3 };
    }
    // (9.3.0, pedido do Herick: "essa cena está muito básica") A FRENTE DA CASA DELE: quem mora na casa com quintal ou na mini-mansão recebe na calçada da própria casa, não na portaria de um prédio.
    //   nv 2: a mesma frente da rua nova do presidente.js (verde e creme, telha, varanda, cerca branca); nv 3: dois andares, colunas, garagem e palmeiras. O portão fica em x = 0, aberto.
    function frenteCasa(G, grupo, nt, noite, ext, nv) {
      const GL = new api.Geo(), b = (w, h, d, c, x, y, z) => G.box(w, h, d, nt(c), x, y, z), vid = (w, h, x, y, z, ac) => { b(w + 0.16, h + 0.16, 0.1, '#ffffff', x, y - 0.08, z); (noite && ac !== false ? GL : G).box(w, h, 0.06, noite && ac !== false ? '#ffe2a0' : nt('#a8d0e4', 0.3), x, y, z + 0.04); b(0.05, h, 0.06, '#ffffff', x, y, z + 0.06); b(w, 0.05, 0.06, '#ffffff', x, y + h / 2, z + 0.06); };
      b(92, 0.08, 24, '#58a84c', 0, -0.1, -15.4); for (let i = 0; i < 46; i++) b(0.5, 0.012, 0.3, i % 2 ? '#4c9a42' : '#68b85a', -13 + (i * 37) % 27, -0.02, -3.8 - (i * 23) % 30 * 0.11);
      const zc = -3.3, flor = ['#e04a5a', '#f2c230', '#e8a0d0', '#f4f4f0'];
      if (nv >= 3) {
        const H = -8.6; b(12.4, 3.4, 5.4, '#f4f2ec', -0.6, 0, H); b(8.6, 3.0, 4.8, '#e4ddd0', -2.2, 3.5, H - 0.2); b(13, 0.24, 6.2, '#5a5e66', -0.6, 3.38, H + 0.2); b(9.6, 0.26, 5.9, '#5a5e66', -2.2, 6.5, H - 0.1); b(12.5, 0.4, 5.5, '#8a8f98', -0.6, 0, H);
        for (const x of [-5.4, -2.9, 1.7]) b(0.34, 3.4, 0.34, '#ffffff', x, 0, H + 3.0); b(7.6, 0.06, 1.2, '#c8ccd2', -2.2, 3.62, H + 2.9); for (let i = 0; i < 12; i++) b(0.05, 0.8, 0.05, '#c9ced4', -5.7 + i * 0.64, 3.66, H + 3.4); b(7.4, 0.07, 0.07, '#c9ced4', -2.2, 4.44, H + 3.4);
        for (const x of [-5.0, -2.4, 0.4]) vid(1.7, 1.7, x, 4.1, H + 2.22, x < 0); for (const x of [-4.2, 2.3]) vid(1.9, 1.7, x, 0.9, H + 2.72); b(1.5, 2.6, 0.1, '#3a2a1e', 0, 0, H + 2.72); b(0.1, 0.7, 0.14, '#e8c040', 0.5, 1.0, H + 2.76);
        b(3.0, 2.4, 0.1, '#c8ccd2', 4.2, 0, H + 2.72); for (let i = 0; i < 6; i++) b(2.9, 0.03, 0.12, '#9aa0a8', 4.2, 0.35 + i * 0.36, H + 2.74); b(3.2, 0.06, 5.0, '#c4beb2', 4.2, -0.05, -5.6);
        for (const [x, z] of [[-7.6, -6.0], [6.9, -5.6]]) { for (let i = 0; i < 8; i++) b(0.24 - i * 0.012, 0.56, 0.24 - i * 0.012, i % 2 ? '#8a6a44' : '#9a7850', x + Math.sin(i * 0.3) * 0.14, i * 0.54, z); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; for (let j = 1; j < 5; j++) b(0.4, 0.07, 0.4, j % 2 ? '#3f9a3a' : '#357f32', x + 0.1 + Math.cos(a) * j * 0.36, 4.42 - j * j * 0.05, z + Math.sin(a) * j * 0.36); } }
        for (const [a, c] of [[-9.2, -1.0], [1.0, 2.5], [6.0, 9.2]]) { b(c - a, 1.1, 0.22, '#f0ece2', (a + c) / 2, 0, zc); b(c - a + 0.06, 0.1, 0.32, '#5a5e66', (a + c) / 2, 1.1, zc); for (let x = a + 0.35; x < c - 0.2; x += 0.62) b(0.5, 0.34 + (Math.round(x * 7) % 3) * 0.05, 0.3, '#3f8a3a', x, 1.16, zc - 0.22); } for (const x of [-1.05, 1.05]) { b(0.4, 1.9, 0.4, '#ffffff', x, 0, zc); GL.box(0.24, 0.26, 0.24, '#ffe8b0', x, 1.94, zc); }
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b(0.05, 1.5, 0.05, '#2a2e34', s * 0.82, 0.05, zc - 0.2 - i * 0.22); for (let i = 0; i < 8; i++) b(1.4, 0.05, 0.5, i % 2 ? '#d8d2c6' : '#c4beb2', 0, -0.03, zc - 0.4 - i * 0.6); ext.num = [-1.05, 1.35, zc + 0.23, '17'];
      } else {
        const H = -8.0, C0 = -1.5; b(8.2, 3.1, 5.2, '#f4f0e2', C0, 0, H); b(8.26, 1.05, 5.26, '#a8c4a0', C0, 0, H); b(8.3, 0.09, 5.3, '#4a6a4a', C0, 1.03, H); for (let i = 0; i < 9; i++) b(9.1 - i * 0.03, 0.17, 6.3 - i * 0.68, i % 2 ? '#b0563a' : '#9c4730', C0, 3.08 + i * 0.165, H); b(9.2, 0.12, 0.12, '#f0ece0', C0, 3.0, H + 3.14); b(0.8, 1.7, 0.8, '#98614a', C0 - 2.6, 3.75, H - 0.8); b(0.96, 0.14, 0.96, '#6a3a2a', C0 - 2.6, 5.43, H - 0.8);
        const zf = H + 2.6; b(5.4, 0.18, 1.7, '#c8b89a', -0.2, 0, zf + 0.85); b(5.6, 0.12, 1.9, '#b0563a', -0.2, 2.6, zf + 0.95); b(5.7, 0.08, 1.96, '#9c4730', -0.2, 2.72, zf + 0.95); for (const x of [-2.8, -1.0, 1.0, 2.4]) { b(0.17, 2.5, 0.17, '#ffffff', x, 0.13, zf + 1.64); b(0.26, 0.12, 0.26, '#f0ece0', x, 0.18, zf + 1.64); } for (const [a, c] of [[-2.8, -1.0], [1.0, 2.4]]) { b(c - a, 0.07, 0.07, '#ffffff', (a + c) / 2, 0.92, zf + 1.64); for (let x = a + 0.2; x < c; x += 0.2) b(0.05, 0.68, 0.05, '#ffffff', x, 0.26, zf + 1.64); }
        for (const x of [-1.9, 1.75, -4.6]) { vid(1.1, 1.04, x, 1.2, zf + 0.02, x > -4); for (const s of [-1, 1]) { b(0.34, 1.24, 0.07, '#4a6a4a', x + s * 0.83, 1.1, zf + 0.04); for (let i = 0; i < 6; i++) b(0.28, 0.05, 0.08, '#5a7c5a', x + s * 0.83, 1.21 + i * 0.19, zf + 0.05); } if (x !== -1.9) { b(1.4, 0.2, 0.26, '#8a5a3a', x, 0.88, zf + 0.18); for (let i = 0; i < 6; i++) b(0.17, 0.19, 0.17, flor[i % 3], x - 0.55 + i * 0.22, 1.06, zf + 0.2); } }
        b(1.16, 2.24, 0.1, '#ffffff', 0, 0.18, zf + 0.02); b(0.96, 2.06, 0.1, '#7a4426', 0, 0.18, zf + 0.05); b(0.7, 0.72, 0.12, '#8a5230', 0, 1.3, zf + 0.06); b(0.7, 0.66, 0.12, '#8a5230', 0, 0.4, zf + 0.06); b(0.09, 0.09, 0.16, '#e8c040', 0.36, 1.16, zf + 0.12); GL.box(0.16, 0.24, 0.16, '#ffe8b0', 0.8, 1.98, zf + 0.1);
        // o quintal aparece do lado: a churrasqueira, o guarda-sol, o varal e o golzinho
        b(6.2, 2.0, 0.16, '#ece6d8', 6.4, 0, -9.6); b(6.3, 0.12, 0.28, '#d8d0be', 6.4, 2.0, -9.6); b(1.1, 0.95, 0.8, '#b8553a', 8.2, 0, -8.9); b(1.12, 0.5, 0.8, '#a8482f', 8.2, 1.57, -8.9); for (const s of [-1, 1]) b(0.12, 0.62, 0.8, '#b8553a', 8.2 + s * 0.5, 0.95, -8.9); b(0.44, 1.0, 0.44, '#98412a', 8.2, 2.06, -8.9); const cl = (C.cores && C.cores()) || ['#2a64b8', '#f4f4f0']; b(0.06, 2.2, 0.06, '#8a5a2b', 5.6, 0, -7.4); b(1.0, 0.06, 1.0, '#e8e2d2', 5.6, 0.72, -7.4); for (let i = 0; i < 4; i++) b(2.0 - i * 0.44, 0.09, 2.0 - i * 0.44, cl[i % 2], 5.6, 2.18 + i * 0.09, -7.4);
        for (const x of [4.0, 7.0]) b(0.07, 1.9, 0.07, '#8a9098', x, 0, -5.6); b(3.0, 0.015, 0.015, '#f4f4ec', 5.5, 1.84, -5.6); for (let i = 0; i < 4; i++) { b(0.4, 0.5, 0.05, cl[i % 2], 4.5 + i * 0.66, 1.25, -5.6); b(0.62, 0.16, 0.05, cl[i % 2], 4.5 + i * 0.66, 1.62, -5.6); }
        for (const [a, c] of [[-9.2, -0.75], [0.75, 9.2]]) { for (let x = a; x < c; x += 0.27) { b(0.13, 0.8, 0.05, '#ffffff', x, 0.02, zc); b(0.07, 0.07, 0.05, '#ffffff', x, 0.82, zc); } for (const y of [0.24, 0.6]) b(c - a, 0.07, 0.05, '#f0ece0', (a + c) / 2, y, zc - 0.05); for (let x = a + 0.3; x < c; x += 0.8) b(0.17, 0.2, 0.17, flor[Math.abs(Math.round(x * 3)) % 4], x, 0.02, zc - 0.35); } for (const x of [-0.75, 0.75]) { b(0.26, 1.3, 0.26, '#f0ece0', x, 0, zc); b(0.34, 0.08, 0.34, '#d8d0be', x, 1.3, zc); GL.box(0.18, 0.2, 0.18, '#ffe8b0', x, 1.38, zc); }
        for (let i = 0; i < 5; i++) b(0.05, 0.9, 0.13, '#ffffff', -0.62, 0.05, zc - 0.2 - i * 0.24); b(0.05, 0.08, 1.14, '#f0ece0', -0.6, 0.66, zc - 0.7); for (let i = 0; i < 5; i++) b(1.0, 0.05, 0.36, i % 2 ? '#c8c0b0' : '#b8b0a0', 0, -0.03, zc - 0.3 - i * 0.42); b(0.08, 1.0, 0.08, '#8a5a3a', 1.35, 0, zc + 0.35); b(0.3, 0.26, 0.42, cl[0], 1.35, 0.97, zc + 0.35); ext.num = [-0.72, 1.6, zf + 0.12, '88'];
      }
      { const [x, y, z, n] = ext.num; placa(grupo, 0.5, 0.28, canvasTex(48, 26, (g) => { g.fillStyle = '#2f4a30'; g.fillRect(0, 0, 48, 26); g.fillStyle = '#f4f0e2'; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 24, 14); }), x, y, z); }
      for (const [x, w, cor, tl, h] of [[-14.6, 7.4, '#e0b890', '#7a5a4a', 3.0], [15.0, 7.6, '#a8bcd0', '#4a5a6a', 3.4], [-24.6, 7.6, '#d8a0a0', '#6a3a3a', 3.2], [25.2, 7.6, '#e4dcb4', '#8a5a3a', 3.0], [-35, 7.8, '#b8ccb0', '#5a4a3a', 3.3], [35.6, 7.6, '#e8d0b8', '#8a4a3a', 3.0]]) {   // as casas da rua, dos dois lados
        b(w, h, 5, cor, x, 0, -8); b(w + 0.06, 0.5, 5.06, mistura(cor, '#000000', 0.2), x, 0, -8); for (let i = 0; i < 7; i++) b(w + 0.8, 0.18, 6 - i * 0.82, i % 2 ? tl : mistura(tl, '#000000', 0.12), x, h + i * 0.18, -8); b(1.0, 2.1, 0.1, '#ffffff', x + 0.4, 0, -5.47); b(0.84, 1.96, 0.12, tl, x + 0.4, 0, -5.45); for (const q of [-2.2, 2.6]) vid(1.1, 0.9, x + q, 1.25, -5.46, (x | 0) % 2 === 0); for (let q = -w / 2; q <= w / 2; q += 0.42) b(0.16, 0.7, 0.06, mistura(cor, '#ffffff', 0.25), x + q, 0, zc); b(w, 0.07, 0.05, mistura(cor, '#000000', 0.1), x, 0.54, zc - 0.03);
      }
      for (const [x, z, k] of [[-10.4, -4.8, 1.25], [10.6, -5.2, 1.2], [-19.6, -5, 1.3], [20.2, -4.8, 1.25], [-29.8, -5, 1.2], [30.4, -5, 1.3]]) arvore(G, x, z, nt, k); for (let i = 0; i < 15; i++) arvore(G, -42 + i * 6, -14.5 - (i % 3) * 2, nt, 1.5 + (i % 2) * 0.25);
      grupo.add(GL.malha(matLuz(0xffe2a0))); ext.porta = { x: 0, z: zc }; ext.casa = true;   // (as janelas acesas e as lanternas: uma malha só, com luz própria)
    }
    // a loja: vitrines, porta, o toldo listrado, o letreiro (com o pano por cima), a fita da inauguração e o andar de cima
    function loja(G, grupo, nt, noite, o, ext) {
      const z = -3, W = 7.6, V = o.vis, H = 4.3;
      G.box(W, H, 0.4, nt(V.fachada), 0, 0, z - 0.2); G.box(W + 0.1, 0.5, 0.44, nt(V.base), 0, 0, z - 0.2); G.box(W + 0.2, 0.18, 0.5, nt(V.base), 0, H, z - 0.2);
      G.box(W, 3.6, 0.4, nt('#cfc4b0'), 0, H + 0.18, z - 0.4); for (const x of [-2.4, 0, 2.4]) janela(G, x, H + 1.0, z - 0.19, 1.3, 1.3, nt, noite);   // o andar de cima
      // as vitrines (o que tem dentro: as mesinhas ou as prateleiras, com luz quente) e a porta de vidro
      for (const sx of [-1, 1]) {
        const cx = sx * 2.15; G.box(2.5, 2.3, 0.06, nt('#2a2a2e'), cx, 0.5, z + 0.01);
        G.box(2.3, 2.1, 0.03, noite ? V.dentro : nt(mistura(V.dentro, '#8ab0cc', 0.55), 0.2), cx, 0.6, z + 0.05);
        G.box(2.5, 0.1, 0.2, nt(V.base), cx, 0.45, z + 0.1);
        for (const dx of [-0.6, 0.6]) { G.box(0.5, 0.5, 0.02, nt(mistura(V.base, '#000000', 0.2)), cx + dx, 0.6, z + 0.08); G.box(0.12, 0.3, 0.02, nt(V.toldo[0]), cx + dx, 1.1, z + 0.08); }
      }
      G.box(1.5, 2.5, 0.06, nt('#2a2a2e'), 0, 0, z + 0.01); G.box(1.3, 2.35, 0.03, noite ? V.dentro : nt('#8ab0cc', 0.2), 0, 0.05, z + 0.05); G.box(0.06, 0.4, 0.06, nt('#c9ced4'), 0.45, 1.0, z + 0.1);
      // o toldo listrado (inclinado para a rua)
      const tg = new THREE.Group(); const Gt = new api.Geo();
      for (let i = 0; i < 12; i++) Gt.box(W / 12, 0.04, 1.2, nt(V.toldo[i % 2]), -W / 2 + W / 24 + i * W / 12, 0, 0.6);
      for (let i = 0; i < 12; i++) Gt.box(W / 12, 0.22, 0.04, nt(V.toldo[i % 2]), -W / 2 + W / 24 + i * W / 12, -0.22, 1.2);
      const tm = Gt.malha(api.MAT); tg.add(tm); tg.position.set(0, 2.85, z); tg.rotation.x = 0.32; grupo.add(tg);
      // o letreiro (em cima do toldo) e o pano que cobre
      G.box(5.4, 0.9, 0.12, nt(V.base), 0, 3.25, z + 0.02);
      const tex = texLetreiro(o.letreiro || '', V.placa, V.letra, V.icone);
      ext.letreiro = placa(grupo, 5.2, 0.8, tex, 0, 3.7, z + 0.09, 0, noite);
      const Gp = new api.Geo(); Gp.box(5.6, 1.0, 0.04, '#b0182a', 0, 0, 0); for (let i = 0; i < 7; i++) Gp.box(0.06, 1.0, 0.05, '#8a1020', -2.6 + i * 0.86, 0, 0.005); Gp.box(5.6, 0.08, 0.06, '#f2c230', 0, 0.94, 0.01);
      const pano = Gp.malha(api.MAT); pano.position.set(0, 3.2, z + 0.16); grupo.add(pano); ext.pano = pano;
      // a fita da inauguração na porta (dois pedestais e o laço)
      const zf = z + 0.9; for (const dx of [-1.1, 1.1]) { G.box(0.06, 1.0, 0.06, '#c9a043', dx, 0, zf); G.box(0.26, 0.04, 0.26, '#c9a043', dx, 0, zf); }
      G.box(2.2, 0.08, 0.02, '#c8202e', 0, 0.9, zf); G.box(0.22, 0.16, 0.03, '#c8202e', -0.13, 0.86, zf + 0.01); G.box(0.22, 0.16, 0.03, '#c8202e', 0.13, 0.86, zf + 0.01); G.box(0.08, 0.1, 0.04, '#9a1020', 0, 0.88, zf + 0.02);   // a fita da inauguração
      // os balões dos dois lados da porta (na mesma malha)
      for (const dx of [-1.55, 1.55]) for (let i = 0; i < 3; i++) G.box(0.26, 0.32, 0.26, [V.toldo[0], '#f2c230', V.toldo[1] === '#f4f4ec' ? '#2a64b8' : V.toldo[1]][i], dx + (i - 1) * 0.18, 2.4 + (i % 2) * 0.22, z + 0.3);
      ext.porta = { x: 0, z: z + 0.3 };
    }
    function vizinho(G, x, w, cor, base, nt, tipo, noite, grupo) {
      const z = -3.3; G.box(w, 8.5, 0.4, cor, x, 0, z); G.box(w + 0.1, 0.5, 0.44, base, x, 0, z);
      for (let a = 0; a < 2; a++) for (const dx of [-1.6, 0, 1.6]) janela(G, x + dx, 3.8 + a * 2.4, z + 0.21, 1.1, 1.2, nt, noite && a === 1 && dx === 0);
      if (tipo === 'fechada') { G.box(3.4, 2.6, 0.06, nt('#8a8e94'), x, 0, z + 0.21); for (let i = 0; i < 12; i++) G.box(3.4, 0.03, 0.08, nt('#6a6e74'), x, 0.1 + i * 0.21, z + 0.24); }
      else { G.box(2.0, 1.2, 0.5, nt('#2a64b8'), x - 0.6, 0.6, z + 0.45); G.box(2.0, 0.3, 0.6, nt('#f2c230'), x - 0.6, 1.8, z + 0.45); for (let i = 0; i < 5; i++) G.box(0.3, 0.4, 0.02, nt(['#c8202e', '#f4f4f0', '#4f9a3f', '#e8892a', '#7a4fb0'][i]), x - 1.4 + i * 0.4, 0.9, z + 0.71); }
    }
    // a van da emissora: o corpo na cor dela, a faixa, o logo, as rodas e a antena parabólica
    function van(G, grupo, V, x, z, nt) {
      G.box(3.8, 1.7, 1.7, nt(V.cor), x, 0.35, z); G.box(1.0, 1.0, 1.66, nt(V.cor), x - 2.25, 0.35, z); G.box(0.08, 0.45, 1.5, nt('#5a7a96', 0.2), x - 2.78, 0.85, z);   // o para-brisa (na frente da cabine, mais baixo que o teto)
      G.box(3.82, 0.22, 1.72, nt(V.cor2 || '#f4f4f0'), x, 1.2, z); for (const [dx, dz] of [[-1.6, -0.86], [1.2, -0.86], [-1.6, 0.86], [1.2, 0.86]]) { G.box(0.6, 0.6, 0.2, '#1c1c1f', x + dx, -0.1, z + dz); G.box(0.3, 0.3, 0.22, '#c9ced4', x + dx, -0.05, z + dz); }   // (no asfalto, que fica em -0,10)
      G.box(0.1, 0.5, 0.1, nt('#c9ced4'), x + 0.8, 2.05, z); G.box(0.7, 0.08, 0.7, nt('#e8e8e8'), x + 0.8, 2.5, z);
      const tl = canvasTex(160, 40, (g) => { g.fillStyle = V.cor; g.fillRect(0, 0, 160, 40); g.fillStyle = '#ffffff'; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(V.txt, 80, 21, 152); });
      placa(grupo, 2.0, 0.5, tl, x + 0.3, 1.0, z - 0.86, Math.PI); placa(grupo, 2.0, 0.5, tl, x + 0.3, 1.0, z + 0.86, 0);   // o logo dos dois lados
    }
    // ---- entrar e sair do lugar de fora
    async function entrarRua(o) {
      const s = S(), J = s.jog, L = montarRua(o);
      const R = { nome: 'cenasMetro_' + o.tipo, grupo: L.grupo, col: L.col, pisos: [], entrada: { x: 0, z: -1, yaw: SUL }, cam: { dist: 6, pitch: 0.4, yaw: 0 },
        fundo: L.fundo, lim: { x0: -12, x1: 12, z0: -2.9, z1: 9 }, semRelogio: true, semSaida: true, alvos: () => {}, luz: L.luz };
      api.entrarLugarExtra(R);
      const antes = { modo: s.modo, vis: J.m.raiz.visible, meus: s.meus.has(J.m) };
      s.meus.add(J.m); J.m.raiz.visible = true; J.rota = null; J.sentado = false; J.gesto = null; J.poseFn = null; s.modo = 'cena';
      try { api.esconderHud(true); } catch (e) { /* nada */ }
      s.falantesExtra = s.falantesExtra || {};
      return { s, J, L, antes, atores: [], extras: [] };
    }
    async function sairRua(X0) {
      const { s, J, antes } = X0;
      try { if (X0.conf) X0.conf.soltar(); } catch (e) { /* nada */ }
      esconderFala();
      for (const k of ['tvH', 'tvC', 'cPar']) try { delete s.falantesExtra[k]; } catch (e) { /* nada */ }
      for (const A of X0.atores) { try { api.descartarPessoa(A); } catch (e) { /* já saiu */ } }
      J.poseFn = null; J.gesto = null; J.y = 0; s.camCena = null;
      await api.sairDoLugar(true);
      try { api.esconderHud(false); } catch (e) { /* nada */ }
      s.modo = antes.modo; if (!antes.meus) s.meus.delete(J.m); J.m.raiz.visible = antes.vis;
    }
    const soltaBracos = (A) => { try { for (const b of [A.m.bracoE, A.m.bracoD]) { b.rotation.set(0, 0, 0); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, 0); } } catch (e) { /* nada */ } };
    const cam = (o, suave) => { const s = S(); s.camCena = o; if (s.cam && !suave) s.cam.snap = true; };
    const esconderFala = () => { try { (api.Dialogo || (typeof Dialogo !== 'undefined' ? Dialogo : null)).esconder(); } catch (e) { /* nada */ } };

    // ================================================================ O CONVITE DA TV
    //   o = { motivo, adv, tipo, emi, rep (REPORTERES), programa, emissora, van: { cor, cor2, txt }, dias: [{ dia, txt }], h, noite }
    //   devolve { aceitou, dia } (o metropole.js grava pelo serieb.js)
    async function conviteTV(o) {
      const imp = await Fases.carregar('imprensa').catch(() => null); if (!imp) return null;
      const X0 = await entrarRua({ tipo: 'predio', noite: o.noite, van: o.van, casa: C.nivelCasa ? C.nivelCasa() : 0 }), { s, J } = X0;
      let out = { aceitou: false, dia: null };
      try {
        const H = imp._criarReporter(api, o.rep), Cg = imp._criarCinegrafista(api, o.rep, o.rep.sem + 7); X0.atores.push(H, Cg);
        H.x = 1.0; H.z = -0.5; H.yaw = H.yawAlvo = yawPara(-1, -0.6); Cg.x = 3.3; Cg.z = 0.2; Cg.yaw = Cg.yawAlvo = yawPara(-3.4, -0.8);   // o cinegrafista mais longe: filma de lado, sem tapar o quadro
        s.falantesExtra.tvH = { A: H, nome: o.rep.nome + ' · ' + o.emissora, voz: o.rep.voz };   // (a mesma etiqueta do programa)
        J.x = 0; J.z = -2.7; J.y = 0; J.yaw = J.yawAlvo = SUL;
        cam({ px: -4.6, py: 2.8, pz: 6.2, tx: 0.9, ty: 1.3, tz: -1.2 });   // a abertura: o prédio, a van da emissora, os dois esperando
        await api.preto(false, 500);
        await api.andar(J, [[0, -1.6], [-0.2, -0.75]], 1.2).catch(() => {});
        J.yawAlvo = yawPara(H.x - J.x, H.z - J.z); await api.esperar(250);
        const mx = (J.x + H.x) / 2, mz = (J.z + H.z) / 2;
        const camConv = { px: mx - 0.5, py: 1.65, pz: mz + 3.0, tx: mx + 0.15, ty: 1.35, tz: mz }; cam(camConv);   // os dois de perfil
        const fala = (k, v) => t(k, ...(v || []));
        await api.fala('tvH', fala(TX.tv1, [nomeJog(), o.rep.nome, o.programa, o.emissora]));
        const IL = C.SB && C.SB() && C.SB().info ? C.SB().info() : null, foraL = !!(IL && IL.fora && IL.liga);
        const MOT = { poker: TX.mPoker, manita: TX.mManita, hat: TX.mHat, nota: TX.mNota, viral: TX.mViral, gol1: foraL ? TX.mGol1F : TX.mGol1, zebra: TX.mZebra, art: foraL ? TX.mArtF : TX.mArt, fama: TX.mFama }[o.motivo] || (window.GoleiroVida && window.GoleiroVida.CONVITE_TV[o.motivo]) || TX.mFama;   // (8.14.0) e os motivos de quem joga no gol
        await api.fala('tvH', fala(MOT, [o.adv || '', foraL ? IL.liga : '', '', o.gols || 0]));
        await api.fala('tvH', T(TX.tvConv));
        esconderFala(); cam({ px: -4.6, py: 2.8, pz: 6.2, tx: 0.9, ty: 1.3, tz: -1.2 });   // os cartões com o plano aberto (ninguém tapa)
        const r = o.dias.length ? await C.card({ tit: t(TX.qAceita, o.programa), ops: [{ t: T(TX.aceitar), pri: true }, { t: T(TX.recusar) }] }) : 1;
        if (r === 0) {
          const r2 = await C.card({ tit: T(TX.qDia), ops: o.dias.map((d) => ({ t: t(TX.diaH, d.txt, o.hTxt || o.h) })) });
          const d = o.dias[r2 >= 0 && r2 < o.dias.length ? r2 : 0];
          cam(camConv); await api.fala('jog', T(TX.jSim)); await api.fala('tvH', t(TX.tvSim, d.txt, o.hTxt || o.h)); out = { aceitou: true, dia: d.dia };
        } else { cam(camConv); await api.fala('jog', T(TX.jNao)); await api.fala('tvH', t(TX.tvNao, o.programa)); }
        esconderFala();
        H.yawAlvo = yawPara(1, 0.4); await api.esperar(300);
        await api.preto(true, 450);
      } catch (e) { console.warn('[Cenas] convite da TV:', e); try { await api.preto(true, 200); } catch (e2) { /* nada */ } }
      await sairRua(X0);
      return out;
    }
    const nomeJog = () => { try { return PERSONAGEM.nome || ''; } catch (e) { return ''; } };

    // ================================================================ O PRESENTE: a inauguração do negócio do par
    //   o = { par: { id, nome }, noite }. Devolve true quando a cena rodou até o fim.
    async function presente(o) {
      const p = o.par, vis = VISUAL[p.id] || VISUAL.carla, fe = !NPC_HOMEM[p.id];
      const X0 = await entrarRua({ tipo: 'loja', noite: o.noite, vis, letreiro: T(LETREIRO[p.id] || LETREIRO.carla) }), { s, J, L } = X0;
      let ok = false;
      try {
        const P = C.criarPar(p); X0.atores.push(P); P.tipo = 'cena';
        s.falantesExtra.cPar = { A: P, nome: p.nome, voz: fe ? 0 : 3 };
        const cobre = (A, m) => { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.set(0, s * 1.0, 2.3); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, 1.25); } };   // (8.0.13) o braço girado para dentro (rotation.y) e o antebraço subindo: as duas mãos na frente dos olhos (antes ficavam nos cantos do rosto)   // as mãos nos olhos (o antebraço dobrado para cima, as mãos no rosto)
        // 1. os dois chegam pela calçada (do leste), o par com as mãos nos olhos
        J.x = 8.1; J.z = -0.9; J.y = 0; J.yaw = J.yawAlvo = OESTE; P.x = 7.0; P.z = -0.3; P.y = 0; P.yaw = P.yawAlvo = OESTE; P.poseFn = cobre;
        const segue = () => ({ px: (J.x + P.x) / 2 + 0.6, py: 3.2, pz: 5.4, tx: (J.x + P.x) / 2 - 0.6, ty: 1.0, tz: -0.8 });   // (8.0.13) mais alta: quem anda atrás não some atrás do par
        cam(segue()); await api.preto(false, 500);   // (8.0.13) ele vem um metro atrás dela: os dois aparecem na caminhada (antes ele sumia atrás do par)
        const a1 = api.andar(J, [[-0.55, -0.95]], 1.05), a2 = api.andar(P, [[0.45, -0.35]], 1.0);
        const t0 = agora(); let disse = false; cam(() => segue(), true);   // (8.0.13) a câmera segue a cada quadro do jogo (antes: por um temporizador de 40 ms)
        while (agora() - t0 < 9 && (Math.hypot(J.x + 0.55, J.z + 0.95) > 0.08 || Math.hypot(P.x - 0.45, P.z + 0.35) > 0.08)) { if (!disse && agora() - t0 > 1.6) { disse = true; api.fala('jog', T(TX.pAnda)).catch(() => {}); } await api.esperar(40); }
        await Promise.all([a1.catch(() => {}), a2.catch(() => {})]);
        esconderFala();
        J.yawAlvo = yawPara(P.x - J.x, P.z - J.z); P.yawAlvo = yawPara(1, 1.6); await api.esperar(300);   // o par meio virado para a rua (as mãos nos olhos aparecem)
        cam({ px: 2.2, py: 1.7, pz: 2.7, tx: -0.05, ty: 1.35, tz: -0.65 });   // de três quartos, do lado da rua: os dois no quadro
        await api.fala('cPar', T(fe ? PAR_ESPIA_F : PAR_ESPIA));
        await api.fala('jog', T(TX.pAbre));
        esconderFala();
        // 2. o pano cai, o confete, o letreiro aparece
        P.poseFn = null; soltaBracos(P); P.yawAlvo = NORTE; J.yawAlvo = NORTE;
        cam({ px: 0.3, py: 1.9, pz: 4.6, tx: 0, ty: 2.5, tz: -2.6 });
        await api.esperar(500);
        const conf = confete(L.grupo, vis); X0.conf = conf;
        await cairPano(L.ext.pano);
        await api.esperar(600);
        // 3. a reação: o grito, os pulos com os braços para cima
        // os dois se viram meio para a rua (o par de frente para ele e para a câmera): os rostos no quadro, o letreiro em cima
        P.yawAlvo = yawPara(-0.6, 1); J.yawAlvo = yawPara(P.x - J.x, P.z - J.z + 0.6);
        { const mx0 = (J.x + P.x) / 2, mz0 = (J.z + P.z) / 2; cam({ px: mx0 + 0.2, py: 1.7, pz: mz0 + 3.0, tx: mx0, ty: 1.55, tz: mz0 - 0.4 }); }
        const falas = PAR[p.id] || PAR.carla;
        await api.fala('cPar', T(falas[0]));
        const pula = (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; const k = Math.sin(A.tT * 6) * 0.2; braco(m.bracoE, 2.85 + k, 0.45, 0); braco(m.bracoD, 2.85 - k, -0.45, 0); A.y = Math.abs(Math.sin(A.tT * 6.5)) * 0.32; };
        P.poseFn = pula;
        await api.fala('cPar', T(falas[1]));
        P.poseFn = null; P.y = 0;
        esconderFala();
        // 4. o abraço: o par corre até ele, os dois de frente, os braços em volta
        const ang = yawPara(J.x - P.x, J.z - P.z), dist = Math.hypot(J.x - P.x, J.z - P.z), ux = (J.x - P.x) / dist, uz = (J.z - P.z) / dist;
        await api.andar(P, [[J.x - ux * 0.56 - uz * 0.12, J.z - uz * 0.56 + ux * 0.12]], 2.4).catch(() => {});   // (8.0.12) ABRACO_D 0,56 e um pouco de lado: as cabeças passam uma ao lado da outra
        P.yaw = P.yawAlvo = ang; J.yaw = J.yawAlvo = ang + Math.PI;
        const abraco = (z, axP) => (A, m) => { const ax = axP != null ? axP : z > 1.5 ? 0.55 : 0.4; m.bracoE.rotation.set(ax, 0, z); m.bracoD.rotation.set(-ax, 0, z); if (typeof usarCotovelo === 'function') { usarCotovelo(m.bracoE, -1.4, 0); usarCotovelo(m.bracoD, 1.4, 0); } };   // os braços em volta (o antebraço dobra para dentro)
        P.poseFn = abraco(1.48, 0.7); J.poseFn = abraco(1.05);   // o par por cima dos ombros, o jogador na cintura (os antebraços não se cruzam)
        const mx = (J.x + P.x) / 2, mz = (J.z + P.z) / 2;
        { let qx = -uz, qz = ux; if (qz < 0) { qx = -qx; qz = -qz; } cam({ px: mx + qx * 2.7 - ux * 0.5, py: 1.45, pz: mz + qz * 2.7 - uz * 0.5, tx: mx, ty: 0.95, tz: mz }); }   // (um pouco para o lado do par: o rosto do jogador aparece por cima do ombro)   // de lado (os dois de perfil), sempre do lado da rua
        await api.esperar(1400);
        await api.fala('jog', T(TX.pEhSeu));
        P.poseFn = null; J.poseFn = null; soltaBracos(P); soltaBracos(J);
        { const dx = P.x - J.x, dz = P.z - J.z, dd = Math.hypot(dx, dz) || 1; await api.andar(P, [[J.x + dx / dd * 0.95, J.z + dz / dd * 0.95]], 0.9).catch(() => {}); P.yawAlvo = yawPara(J.x - P.x, J.z - P.z); }   // (8.0.13) depois do abraço o par dá um passo para trás: colados, o gesto de falar enfiava o braço de um no outro
        await api.esperar(200);
        await api.fala('cPar', T(falas[2]));
        await api.fala('jog', T(TX.pFim));
        esconderFala();
        conf.parar();
        cam({ px: 0.4, py: 2.3, pz: 6.2, tx: 0, ty: 2.2, tz: -2.6 }); await api.esperar(1300);
        await api.preto(true, 500); ok = true;
      } catch (e) { console.warn('[Cenas] presente:', e); try { await api.preto(true, 200); } catch (e2) { /* nada */ } }
      await sairRua(X0);
      return ok;
    }
    // ================================================================ (8.0.12) O CONVITE PARA MORAR JUNTO (pedido do Herick)
    //   Na calçada do prédio novo: o par veio conhecer o lugar. O jogador mostra o prédio, tira a chave do bolso e estende: "Vem morar
    //   comigo?". O par leva as mãos à boca, pula, corre para o abraço e responde do seu jeito. o = { par: { id, nome }, noite }.
    const tapaBoca = (A, m) => { braco(m.bracoE, 1.95, -0.45, 0.85); braco(m.bracoD, 1.95, 0.45, 0.85); };   // as mãos na boca (a mesma conta das mãos nos olhos, um pouco mais baixa)
    const ofereceChave = (A, m) => { braco(m.bracoD, 1.25, 0.12, 0.35); };                                  // o braço direito estendido para o par, na altura do peito
    function chaveMesh() {
      const G = new api.Geo(); G.box(0.09, 0.09, 0.02, '#f2cf5a', 0, 0, 0); G.box(0.03, 0.03, 0.024, '#2a2a2e', 0, 0.03, 0); G.box(0.022, 0.15, 0.02, '#f2cf5a', 0, -0.15, 0); G.box(0.045, 0.02, 0.02, '#f2cf5a', 0.03, -0.13, 0); G.box(0.035, 0.02, 0.02, '#f2cf5a', 0.025, -0.2, 0);
      const g = new THREE.Group(), mm = G.malha(api.MAT); mm.position.set(0.01, -0.33, 0); g.add(mm); return g;   // a argola dentro do punho (a mão vai de 0,19 a 0,35 do cotovelo) e a haste saindo dele   // na ponta da mão (presa no antebraço)
    }
    async function moraJunto(o) {
      const p = o.par, fe = !NPC_HOMEM[p.id];
      const X0 = await entrarRua({ tipo: 'predio', noite: o.noite, casa: C.nivelCasa ? C.nivelCasa() : 0 }), { s, J } = X0;
      let ok = false, chave = null;
      try {
        const P = C.criarPar(p); X0.atores.push(P); P.tipo = 'cena';
        s.falantesExtra.cPar = { A: P, nome: p.nome, voz: fe ? 0 : 3 };
        // 1. os dois na calçada, olhando o prédio
        J.x = -0.45; J.z = -0.35; J.y = 0; J.yaw = J.yawAlvo = NORTE; P.x = 0.55; P.z = -0.3; P.y = 0; P.yaw = P.yawAlvo = NORTE;
        cam({ px: -3.6, py: 2.4, pz: 5.4, tx: 0.2, ty: 2.6, tz: -2.6 });   // de baixo: o prédio, a portaria, os dois na frente
        await api.preto(false, 500); await api.esperar(500);
        const mx = (J.x + P.x) / 2, mz = (J.z + P.z) / 2, camDois = { px: mx - 0.3, py: 1.7, pz: mz + 3.1, tx: mx + 0.1, ty: 1.4, tz: mz - 0.2 };
        J.yawAlvo = yawPara(P.x - J.x, P.z - J.z + 0.7); P.yawAlvo = yawPara(J.x - P.x, J.z - P.z + 0.7); await api.esperar(350);   // um de frente para o outro, abertos para a câmera
        cam(camDois);
        await api.fala('jog', T(TX.mPredio));
        await api.fala('jog', T(TX.mFalta));
        await api.fala('cPar', T(TX.mOque));
        esconderFala();
        // 2. a chave (close nas mãos e nos rostos)
        chave = chaveMesh(); const ant = J.m.bracoD.cotovelo || J.m.bracoD; ant.add(chave); J.poseFn = ofereceChave;
        J.yawAlvo = yawPara(P.x - J.x, P.z - J.z); P.yawAlvo = yawPara(J.x - P.x, J.z - P.z);   // de frente um para o outro: o braço com a chave aparece de perfil
        cam({ px: mx + 0.1, py: 1.4, pz: mz + 2.3, tx: mx, ty: 1.25, tz: mz });
        await api.esperar(500);
        await api.fala('jog', T(TX.mChave));
        esconderFala();
        // 3. a reação: as mãos na boca, depois os pulos
        J.poseFn = null; soltaBracos(J); if (chave.parent) chave.parent.remove(chave);   // ele recolhe o braço (a chave já foi entregue): não encosta nela
        P.poseFn = tapaBoca; cam(camDois); await api.esperar(900);
        const falas = MORA[p.id] || MORA.lucia;
        await api.fala('cPar', T(falas[0]));
        P.poseFn = (A, m, r, dt) => { A.tT = (A.tT || 0) + dt; const k = Math.sin(A.tT * 6) * 0.2; braco(m.bracoE, 2.85 + k, 0.45, 0); braco(m.bracoD, 2.85 - k, -0.45, 0); A.y = Math.abs(Math.sin(A.tT * 6.5)) * 0.32; };
        await api.esperar(1100); P.poseFn = null; P.y = 0; soltaBracos(P);
        // 4. o abraço (a mesma conta da inauguração: o par por cima dos ombros, o jogador na cintura)
        const ang = yawPara(J.x - P.x, J.z - P.z), dist = Math.hypot(J.x - P.x, J.z - P.z) || 1, ux = (J.x - P.x) / dist, uz = (J.z - P.z) / dist;
        await api.andar(P, [[J.x - ux * 0.56 - uz * 0.12, J.z - uz * 0.56 + ux * 0.12]], 2.2).catch(() => {});   // (ABRACO_D 0,56, um pouco de lado)
        P.yaw = P.yawAlvo = ang; J.yaw = J.yawAlvo = ang + Math.PI;
        const abraco = (z, axP) => (A, m) => { const ax = axP != null ? axP : z > 1.5 ? 0.55 : 0.4; m.bracoE.rotation.set(ax, 0, z); m.bracoD.rotation.set(-ax, 0, z); if (typeof usarCotovelo === 'function') { usarCotovelo(m.bracoE, -1.4, 0); usarCotovelo(m.bracoD, 1.4, 0); } };
        P.poseFn = abraco(1.48, 0.7); J.poseFn = abraco(1.05);
        const hx = (J.x + P.x) / 2, hz = (J.z + P.z) / 2; cam({ px: hx - 0.5, py: 1.45, pz: hz + 2.7, tx: hx, ty: 0.95, tz: hz });   // de lado, do lado da rua
        await api.esperar(1300);
        await api.fala('cPar', T(falas[1]));
        P.poseFn = null; J.poseFn = null; soltaBracos(P); soltaBracos(J);
        { const dx = P.x - J.x, dz = P.z - J.z, dd = Math.hypot(dx, dz) || 1; await api.andar(P, [[J.x + dx / dd * 0.95, J.z + dz / dd * 0.95]], 0.9).catch(() => {}); P.yawAlvo = yawPara(J.x - P.x, J.z - P.z); }   // (8.0.13) depois do abraço o par dá um passo para trás: colados, o gesto de falar enfiava o braço de um no outro
        await api.esperar(200);
        await api.fala('jog', T(TX.mFim));
        esconderFala();
        // 5. os dois entram juntos na portaria
        J.yawAlvo = P.yawAlvo = NORTE;
        cam({ px: -3.6, py: 2.4, pz: 5.4, tx: 0.2, ty: 2.2, tz: -2.6 });
        const e1 = api.andar(J, X0.L.ext.casa ? [[-0.1, -2.6], [-0.1, -5.0]] : [[-0.35, -2.2]], X0.L.ext.casa ? 1.5 : 1.1), e2 = api.andar(P, X0.L.ext.casa ? [[0.5, -1.9], [0.15, -3.6]] : [[0.35, -2.2]], X0.L.ext.casa ? 1.4 : 1.1);   // (9.3.0) na casa, pelo portão, um atrás do outro
        await Promise.race([Promise.all([e1.catch(() => {}), e2.catch(() => {})]), api.esperar(2600)]);
        await api.preto(true, 500); ok = true;
      } catch (e) { console.warn('[Cenas] morar junto:', e); try { await api.preto(true, 200); } catch (e2) { /* nada */ } }
      if (chave && chave.parent) chave.parent.remove(chave); if (chave) chave.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      await sairRua(X0);
      return ok;
    }
    // o pano do letreiro escorrega e some (0,9 s); o letreiro fica
    function cairPano(pano) {
      return new Promise((ok) => {
        if (!pano) return ok(); const t0 = agora(), y0 = pano.position.y;
        const f = () => { const k = Math.min(1, (agora() - t0) / 0.9); pano.position.y = y0 - k * k * 3.2; pano.rotation.x = k * 0.9; pano.scale.y = 1 - k * 0.5; if (k < 1) requestAnimationFrame(f); else { pano.visible = false; ok(); } };
        requestAnimationFrame(f);
      });
    }
    // o confete: 70 papeizinhos nas cores do negócio caindo girando na frente da loja (1 InstancedMesh: 1 chamada de desenho);
    //   para sozinho quando todos chegam ao chão, ou no parar() (o sairRua chama sempre)
    function confete(grupo, vis) {
      const cores = [vis.toldo[0], vis.toldo[1], '#f2c230', '#2a64b8', '#e86a9a'], N = 70;
      const im = new THREE.InstancedMesh(api.guardar(new THREE.BoxGeometry(0.07, 0.01, 0.05)), api.guardar(new THREE.MeshLambertMaterial({ color: 0xffffff })), N);
      const L = [], o = new THREE.Object3D(), c = new THREE.Color();
      for (let i = 0; i < N; i++) { L.push({ x: (Math.random() - 0.5) * 6, y: 3.2 + Math.random() * 2.6, z: -2.6 + Math.random() * 2.4, vy: -0.4 - Math.random() * 0.5, vx: (Math.random() - 0.5) * 0.4, r: Math.random() * 6, rx: 0, rz: 0 }); if (im.setColorAt) im.setColorAt(i, c.set(cores[i % cores.length])); }
      im.frustumCulled = false;                                          // (o teste de corte do three usa só a origem da malha, no chão: os papéis sumiriam no corte de câmera)
      let vivo = true, t0 = agora();
      const passo = (dt) => { let caindo = 0;
        for (let i = 0; i < N; i++) { const q = L[i]; if (q.y > 0.01) { caindo++; q.y = Math.max(0.006, q.y + q.vy * dt); q.x += Math.sin(q.r + q.y * 3) * 0.4 * dt + q.vx * dt; q.rx += dt * 5; q.rz += dt * 3; } o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx, 0, q.rz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; return caindo; };
      passo(0); grupo.add(im);                                           // (as matrizes prontas antes do primeiro quadro)
      const f = () => { if (!vivo) return; const dt = Math.min(0.05, agora() - t0); t0 = agora();
        if (passo(dt)) requestAnimationFrame(f); else vivo = false; };
      requestAnimationFrame(f);
      let solto = false;
      return { parar: () => { vivo = false; }, soltar: () => { vivo = false; if (solto) return; solto = true; try { if (im.parent) im.parent.remove(im); if (im.dispose) im.dispose(); im.geometry.dispose(); im.material.dispose(); } catch (e) { /* nada */ } } };   // (soltar, na saída da rua: dispose tira os buffers de instância da GPU)
    }

    return { conviteTV, presente, moraJunto, LETREIRO, VISUAL, _montarRua: montarRua };
  }

  window.FutebolJS.registrarFase({ id: 'cenasMetro', nome: 'As cenas de rua da cidade grande', nucleoMinimo: '8.0.11', iniciar: async () => {}, criar, _tx: TX });
})();
