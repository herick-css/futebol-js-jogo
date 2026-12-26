/* =====================================================================
   FUTEBOL JS · carla.js · (7.6.16) A CARLA, A PIZZAIOLA (arquivo SEPARADO, como joao.js / valdemar.js)
   ---------------------------------------------------------------------
   (8.2.3) as cenas de 20, 40, 80 e 100 refeitas com o diretor (direcao.js). Ela é adulta: a resposta de romance dos 100 só existe depois dos 18
     do jogador (api.relPode); antes, a cena é de amizade.
   A Carla faz as pizzas da Forno a Lenha (pizzaria.js). Aprendeu a abrir massa com o pai, o Seu Ângelo, que morreu quando ela tinha
   16 anos (doze anos atrás). A mãe trabalha numa fábrica fora da cidade, então ela mora praticamente sozinha na casa do lado do píer.
   Ela está esgotada e para baixo: dorme mal, fuma no píer, visita o túmulo do pai nas folgas e sempre fala que está cansada.
   TRABALHA de quarta a domingo na Forno a Lenha (16h45 à meia-noite). Segunda e terça um folguista (sem conversa) fica no lugar dela.
   A ROTINA muda com o ÂNIMO dela (sobe com as escolhas que ajudam nas cenas: 0 a 4) — ver agendaDoDia:
     · TRISTE (ânimo 0–1): depois do trabalho fuma no píer até quase 3h (insônia); acorda tarde; fuma de novo no começo da tarde.
       Na folga: o túmulo do pai (sem flor), o píer à tarde e o píer de novo de madrugada.
     · MELHORANDO (ânimo 2+): fuma menos tempo, senta num banco da praça com o caderno de receitas do pai; leva flor ao túmulo.
     · MELHOR (parou de fumar na cena dos 80): dorme bem, o deque do lago de manhã, a feira de domingo, o caderno na praça, o pôr do
       sol na ponta do píer (sem cigarro).
     · CARLA'S PIZZA (depois da cena dos 100): a casa vira uma mini pizzaria (placa, toldo, balcão, forninho, duas mesas e o varal de
       luzinhas). Abre de quarta a domingo, das 17h às 22h, e a pizza sai 30% mais barata. Na Forno a Lenha entra um funcionário novo.
   CORAÇÕES (Amizade 'carla'): conversar (+2, duas por dia), comprar pizza (+1 por dia), as escolhas das cenas e dos encontros.
     · 20: INSÔNIA NO CAIS (a mensagem chega num dia de trabalho; o píer depois da meia-noite).
     · 40: O TÚMULO DO PAI (segunda, 10h30, no cemitério).
     · 60: o CABELO AZUL (sem cena: no dia seguinte ela aparece de cabelo azul e a 1ª conversa é sobre isso).
     · 80: A RECEITA DO PAI (terça, 18h, na frente da casa dela). Com ânimo 3 ou mais ela amassa o maço e PARA DE FUMAR.
     · 100: CARLA'S PIZZA (ela pede as contas; domingo, 18h, a inauguração na casa dela).
     · 50: CHAMAR PARA SAIR (só jogador; jogadora: ela agradece e diz que gosta de homens, com todo o respeito). Segunda: 1º o pôr do
       sol na ponta do píer (18h) · 2º um banco da praça (19h) · 3º o deque do lago (19h) · do 4º em diante, cortes sem fala.
       Dar bolo: −20 (o 2º fecha a porta).
     · PEDIR EM NAMORO (só jogador, 100 e a cena dos 100 sem grosseria). Namorando a Lúcia ou a Júlia, ela recusa — e elas, ela.
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · limpar(). O pizzaria.js pergunta ap(), folga() e saiu(), e passa a conversa
   do balcão para conversar('pizzaria', A).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);

  const TX = {
    falar: X('Falar com a Carla', 'Talk to Carla', 'Hablar con Carla', 'Parla con Carla', 'Parler à Carla'),
    nome: X('Carla', 'Carla', 'Carla', 'Carla', 'Carla'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    sair: X('Chamar para sair', 'Ask her out', 'Invitarla a salir', 'Chiederle di uscire', 'L’inviter à sortir'),
    namoro: X('Pedir em namoro', 'Ask her to be your girlfriend', 'Pedirle que sea tu novia', 'Chiederle di stare insieme', 'Lui demander de sortir ensemble'),
    tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    oQue: X('Fala... tô ouvindo.', 'Go on... I’m listening.', 'Dime... te escucho.', 'Dimmi... ti ascolto.', 'Vas-y... je t’écoute.'),
    oQueB: X('Fala, {0}!', 'Go ahead, {0}!', '¡Dime, {0}!', 'Dimmi, {0}!', 'Vas-y, {0} !'),
    encontrar: X('Encontrar a Carla', 'Meet Carla', 'Encontrarte con Carla', 'Incontrare Carla', 'Retrouver Carla'),
    abracar: X('Abraçar', 'Hug', 'Abrazar', 'Abbracciare', 'Faire un câlin'),
    beijar: X('Beijar', 'Kiss', 'Besar', 'Baciare', 'Embrasser'),
    toca: X('Toca aqui', 'High five', 'Choca esos cinco', 'Batti il cinque', 'Tope là'),
    comoDespede: X('Como você se despede?', 'How do you say goodbye?', '¿Cómo te despides?', 'Come la saluti?', 'Comment tu dis au revoir ?'),
    comprar: X('Comprar uma pizza', 'Buy a pizza', 'Comprar una pizza', 'Comprare una pizza', 'Acheter une pizza'),
    fechada: X('Carla’s Pizza: abre de quarta a domingo, das 17h às 22h.', 'Carla’s Pizza: open Wednesday to Sunday, 5 PM to 10 PM.', 'Carla’s Pizza: abre de miércoles a domingo, de 17h a 22h.', 'Carla’s Pizza: aperto da mercoledì a domenica, dalle 17 alle 22.', 'Carla’s Pizza : ouvert du mercredi au dimanche, de 17 h à 22 h.'),
    cardapio: X('Cardápio da Carla’s Pizza (você tem {0} fakes)', 'Carla’s Pizza menu (you have {0} fakes)', 'Menú de Carla’s Pizza (tienes {0} fakes)', 'Menù di Carla’s Pizza (hai {0} fakes)', 'Carte de Carla’s Pizza (tu as {0} fakes)'),
    semDinheiro: X('Ih... não deu, né? Fica pra próxima. Sem pressa.', 'Oh... not enough, huh? Next time. No rush.', 'Uy... no alcanza, ¿no? Será la próxima. Sin prisa.', 'Uh... non bastano, eh? Sarà per la prossima. Senza fretta.', 'Oh... ça ne suffit pas, hein ? Ce sera pour la prochaine fois. Pas de souci.'),
    saindo: X('Saindo uma {0}, do jeito do meu pai!', 'One {0} coming up, my dad’s way!', '¡Sale una {0}, como la hacía mi papá!', 'Arriva una {0}, come la faceva mio padre!', 'Une {0} qui arrive, à la façon de mon père !'),
    abriu: X('Carla’s Pizza abriu! As pizzas da Carla saem mais baratas para você.', 'Carla’s Pizza is open! Carla’s pizzas are cheaper for you.', '¡Carla’s Pizza abrió! Las pizzas de Carla te salen más baratas.', 'Carla’s Pizza ha aperto! Le pizze di Carla per te costano meno.', 'Carla’s Pizza est ouvert ! Les pizzas de Carla sont moins chères pour toi.'),
    namorando: X('Agora você e a Carla estão namorando!', 'You and Carla are now dating!', '¡Ahora tú y Carla son novios!', 'Ora tu e Carla state insieme!', 'Maintenant, toi et Carla sortez ensemble !'),
  };

  // ------------------------------------------------------------------ a 1ª conversa: ela conta a rotina (e a casa entra no mapa)
  const PRIMEIRA = [
    X('Ah. Oi, {0}. Desculpa a cara. Eu não durmo direito faz tempo.', 'Oh. Hi, {0}. Sorry about the face. I haven’t slept properly in a long time.', 'Ah. Hola, {0}. Perdón por la cara. Hace mucho que no duermo bien.', 'Ah. Ciao, {0}. Scusa la faccia. È tanto che non dormo come si deve.', 'Ah. Salut, {0}. Désolée pour la tête. Ça fait longtemps que je ne dors pas bien.'),
    X('Se quiser me achar, é fácil: ou eu tô no forno da Forno a Lenha, de quarta a domingo, ou tô no píer fumando, ou tô em casa olhando pro teto.', 'If you want to find me, it’s easy: either I’m at the Wood Oven’s oven, Wednesday to Sunday, or I’m smoking on the pier, or I’m at home staring at the ceiling.', 'Si quieres encontrarme, es fácil: o estoy en el horno de Horno a Leña, de miércoles a domingo, o estoy fumando en el muelle, o estoy en casa mirando el techo.', 'Se vuoi trovarmi, è facile: o sono al forno del Forno a Legna, da mercoledì a domenica, o sto fumando sul pontile, o sono a casa a fissare il soffitto.', 'Si tu veux me trouver, c’est facile : soit je suis au four du Feu de Bois, du mercredi au dimanche, soit je fume sur le ponton, soit je suis chez moi à fixer le plafond.'),
    X('Moro na casa do lado do píer. Minha mãe trabalha fora da cidade, então a casa é só minha. E do silêncio. Segunda e terça eu folgo... e vou ver o meu pai, no cemitério.', 'I live in the house next to the pier. My mom works out of town, so the house is all mine. Mine and the silence’s. I’m off Monday and Tuesday... and I go see my dad, at the cemetery.', 'Vivo en la casa al lado del muelle. Mi mamá trabaja fuera de la ciudad, así que la casa es solo mía. Mía y del silencio. Lunes y martes libro... y voy a ver a mi papá, al cementerio.', 'Abito nella casa accanto al pontile. Mia madre lavora fuori città, quindi la casa è solo mia. Mia e del silenzio. Lunedì e martedì sono libera... e vado a trovare mio padre, al cimitero.', 'J’habite la maison à côté du ponton. Ma mère travaille hors de la ville, alors la maison est à moi. À moi et au silence. Je suis de repos le lundi et le mardi... et je vais voir mon père, au cimetière.'),
  ];
  // o "oi" de cada momento: t = triste/melhorando · b = melhor/Carla’s Pizza (um por momento por dia)
  const OI = {
    pier: {
      t: [X('Insônia de novo. O cigarro ajuda a passar o tempo. Não ajuda em mais nada, mas passa o tempo.', 'Insomnia again. The cigarette helps pass the time. It doesn’t help with anything else, but it passes the time.', 'Insomnio otra vez. El cigarrillo ayuda a pasar el tiempo. No ayuda en nada más, pero pasa el tiempo.', 'Insonnia di nuovo. La sigaretta aiuta a far passare il tempo. Non aiuta in nient’altro, ma il tempo passa.', 'Encore l’insomnie. La cigarette aide à passer le temps. Elle n’aide à rien d’autre, mais le temps passe.'),
        X('Tô esgotada, {0}. Fecho a pizzaria meia-noite e o corpo não desliga. Aí eu venho pra cá olhar a água.', 'I’m exhausted, {0}. I close the pizzeria at midnight and my body won’t switch off. So I come here to look at the water.', 'Estoy agotada, {0}. Cierro la pizzería a medianoche y el cuerpo no se apaga. Entonces vengo aquí a mirar el agua.', 'Sono esausta, {0}. Chiudo la pizzeria a mezzanotte e il corpo non si spegne. Allora vengo qui a guardare l’acqua.', 'Je suis épuisée, {0}. Je ferme la pizzeria à minuit et mon corps ne s’éteint pas. Alors je viens ici regarder l’eau.')],
      b: [X('Venho aqui pra ver a água. Antes era pra fugir. Agora é pra respirar.', 'I come here to see the water. It used to be to run away. Now it’s to breathe.', 'Vengo aquí a ver el agua. Antes era para huir. Ahora es para respirar.', 'Vengo qui a guardare l’acqua. Prima era per scappare. Adesso è per respirare.', 'Je viens ici voir l’eau. Avant, c’était pour fuir. Maintenant, c’est pour respirer.'),
        X('O píer era o lugar do meu pai. Ele pescava aqui de domingo. Hoje eu consigo sentar aqui e lembrar sorrindo.', 'The pier was my dad’s place. He used to fish here on Sundays. Now I can sit here and remember with a smile.', 'El muelle era el lugar de mi papá. Pescaba aquí los domingos. Hoy puedo sentarme aquí y recordar sonriendo.', 'Il pontile era il posto di mio padre. Pescava qui la domenica. Oggi riesco a sedermi qui e ricordare sorridendo.', 'Le ponton, c’était l’endroit de mon père. Il pêchait ici le dimanche. Aujourd’hui, j’arrive à m’asseoir ici et à me souvenir en souriant.')],
    },
    cemiterio: {
      t: [X('...Oi. Eu venho aqui nas folgas. Fico olhando o nome dele na pedra. Ângelo. Parece que ainda não é verdade.', '...Hi. I come here on my days off. I keep looking at his name on the stone. Ângelo. It still doesn’t feel real.', '...Hola. Vengo aquí en mis días libres. Me quedo mirando su nombre en la piedra. Ângelo. Todavía no parece verdad.', '...Ciao. Vengo qui nei giorni liberi. Resto a guardare il suo nome sulla pietra. Ângelo. Ancora non sembra vero.', '...Salut. Je viens ici les jours de repos. Je reste à regarder son nom sur la pierre. Ângelo. Ça ne semble toujours pas vrai.'),
        X('Desculpa, hoje eu não tô boa de conversa. Aqui eu nunca tô.', 'Sorry, I’m not much for talking today. Here I never am.', 'Perdón, hoy no estoy para charlar. Aquí nunca lo estoy.', 'Scusa, oggi non ho voglia di parlare. Qui non ne ho mai.', 'Désolée, je ne suis pas très bavarde aujourd’hui. Ici, je ne le suis jamais.')],
      b: [X('Trouxe flores pro meu pai. Ele ia reclamar: "pra que gastar, filha?". E ia guardar uma no bolso da camisa.', 'I brought my dad flowers. He’d complain: “why spend money, sweetheart?” And he’d tuck one in his shirt pocket.', 'Le traje flores a mi papá. Él se quejaría: “¿para qué gastar, hija?”. Y se guardaría una en el bolsillo de la camisa.', 'Ho portato dei fiori a mio padre. Si lamenterebbe: “perché spendere, figlia?”. E se ne metterebbe uno nel taschino della camicia.', 'J’ai apporté des fleurs à mon père. Il râlerait : « pourquoi dépenser, ma fille ? ». Et il en glisserait une dans la poche de sa chemise.'),
        X('Eu conto pra ele como foi a semana. Hoje eu tinha coisa boa pra contar.', 'I tell him how my week went. Today I had something good to tell.', 'Le cuento cómo fue la semana. Hoy tenía algo bueno para contar.', 'Gli racconto com’è andata la settimana. Oggi avevo qualcosa di bello da raccontare.', 'Je lui raconte ma semaine. Aujourd’hui, j’avais quelque chose de bien à raconter.')],
    },
    praca: {
      t: [X('Sentei aqui e esqueci de levantar. Acontece muito.', 'I sat down here and forgot to get up. It happens a lot.', 'Me senté aquí y me olvidé de levantarme. Me pasa mucho.', 'Mi sono seduta qui e ho dimenticato di alzarmi. Succede spesso.', 'Je me suis assise ici et j’ai oublié de me lever. Ça m’arrive souvent.'),
        X('Tô cansada, {0}. Não é sono. É um cansaço que dormir não resolve.', 'I’m tired, {0}. It’s not sleepiness. It’s a tiredness sleep doesn’t fix.', 'Estoy cansada, {0}. No es sueño. Es un cansancio que dormir no arregla.', 'Sono stanca, {0}. Non è sonno. È una stanchezza che il sonno non risolve.', 'Je suis fatiguée, {0}. Ce n’est pas le sommeil. C’est une fatigue que dormir ne règle pas.')],
      b: [X('Tô lendo o caderno de receitas do meu pai. A letra dele é horrível. Eu amo.', 'I’m reading my dad’s recipe notebook. His handwriting is awful. I love it.', 'Estoy leyendo el cuaderno de recetas de mi papá. Su letra es horrible. Me encanta.', 'Sto leggendo il quaderno di ricette di mio padre. La sua calligrafia è orribile. La adoro.', 'Je lis le carnet de recettes de mon père. Son écriture est horrible. J’adore.'),
        X('Achei uma receita aqui que ele escreveu "para a Carlinha". Eu tinha nove anos.', 'I found a recipe here he wrote “for little Carla.” I was nine.', 'Encontré una receta aquí que él escribió “para Carlita”. Yo tenía nueve años.', 'Ho trovato una ricetta qui su cui ha scritto “per la piccola Carla”. Avevo nove anni.', 'J’ai trouvé une recette ici où il a écrit « pour ma petite Carla ». J’avais neuf ans.')],
    },
    deque: {
      t: [X('O lago fica bonito de manhã. Eu tô tentando reparar nessas coisas.', 'The lake looks pretty in the morning. I’m trying to notice these things.', 'El lago queda lindo por la mañana. Estoy intentando fijarme en estas cosas.', 'Il lago è bello di mattina. Sto cercando di notare queste cose.', 'Le lac est joli le matin. J’essaie de remarquer ce genre de choses.')],
      b: [X('Acordei cedo sem despertador. Faz anos que isso não acontecia.', 'I woke up early without an alarm. That hadn’t happened in years.', 'Me desperté temprano sin despertador. Hacía años que no me pasaba.', 'Mi sono svegliata presto senza sveglia. Non succedeva da anni.', 'Je me suis réveillée tôt sans réveil. Ça ne m’était pas arrivé depuis des années.'),
        X('Respira esse ar, {0}. Sério. Eu tô aprendendo a fazer isso.', 'Breathe this air, {0}. Seriously. I’m learning how to do that.', 'Respira este aire, {0}. En serio. Estoy aprendiendo a hacerlo.', 'Respira quest’aria, {0}. Sul serio. Sto imparando a farlo.', 'Respire cet air, {0}. Sérieusement. J’apprends à le faire.')],
    },
    feira: {
      t: [X('Vim comprar tomate. Na verdade vim pra não ficar em casa.', 'I came to buy tomatoes. Actually I came so I wouldn’t stay at home.', 'Vine a comprar tomates. En realidad vine para no quedarme en casa.', 'Sono venuta a comprare pomodori. In realtà sono venuta per non restare a casa.', 'Je suis venue acheter des tomates. En vrai, je suis venue pour ne pas rester chez moi.')],
      b: [X('Tomate maduro e manjericão fresco. Meu pai dizia que o molho começa na feira de domingo.', 'Ripe tomatoes and fresh basil. My dad used to say the sauce starts at the Sunday market.', 'Tomate maduro y albahaca fresca. Mi papá decía que la salsa empieza en la feria del domingo.', 'Pomodori maturi e basilico fresco. Mio padre diceva che il sugo comincia al mercato della domenica.', 'Des tomates mûres et du basilic frais. Mon père disait que la sauce commence au marché du dimanche.')],
    },
    pizzaria: {
      t: [X('Oi, {0}. Tô esgotada. São oito horas de pé por noite e o forno não perdoa.', 'Hi, {0}. I’m exhausted. It’s eight hours on my feet every night and the oven doesn’t forgive.', 'Hola, {0}. Estoy agotada. Son ocho horas de pie cada noche y el horno no perdona.', 'Ciao, {0}. Sono esausta. Sono otto ore in piedi ogni sera e il forno non perdona.', 'Salut, {0}. Je suis épuisée. C’est huit heures debout chaque soir et le four ne pardonne pas.'),
        X('Tô no automático. Pedido, massa, forno, pedido. Desculpa se eu não sorrio.', 'I’m on autopilot. Order, dough, oven, order. Sorry if I don’t smile.', 'Estoy en piloto automático. Pedido, masa, horno, pedido. Perdón si no sonrío.', 'Vado col pilota automatico. Ordine, impasto, forno, ordine. Scusa se non sorrido.', 'Je suis en pilote automatique. Commande, pâte, four, commande. Désolée si je ne souris pas.'),
        X('O Mário é bom pra mim. Mas eu chego em casa e não sobra nada de mim.', 'Mário is good to me. But I get home and there’s nothing left of me.', 'Mário es bueno conmigo. Pero llego a casa y no queda nada de mí.', 'Mário è buono con me. Ma arrivo a casa e di me non resta niente.', 'Mário est gentil avec moi. Mais je rentre chez moi et il ne reste plus rien de moi.')],
      b: [X('Hoje tá corrido, mas tô aguentando. Dormi a noite inteira, acredita?', 'It’s busy today, but I’m holding up. I slept through the night, can you believe it?', 'Hoy está movido, pero aguanto. Dormí toda la noche, ¿lo puedes creer?', 'Oggi c’è da correre, ma reggo. Ho dormito tutta la notte, ci credi?', 'C’est la course aujourd’hui, mais je tiens le coup. J’ai dormi toute la nuit, tu y crois ?'),
        X('Ainda tô cansada, mas é um cansaço mais leve, sabe?', 'I’m still tired, but it’s a lighter kind of tired, you know?', 'Todavía estoy cansada, pero es un cansancio más liviano, ¿sabes?', 'Sono ancora stanca, ma è una stanchezza più leggera, sai?', 'Je suis encore fatiguée, mais c’est une fatigue plus légère, tu vois ?')],
    },
    loja: {
      b: [X('Bem-vindo à Carla’s Pizza! ...Ainda não acostumei a falar isso. Que coisa boa de falar.|Bem-vinda à Carla’s Pizza! ...Ainda não acostumei a falar isso. Que coisa boa de falar.', 'Welcome to Carla’s Pizza! ...I’m still not used to saying that. What a nice thing to say.', '¡Bienvenido a Carla’s Pizza! ...Todavía no me acostumbro a decirlo. Qué lindo es decirlo.|¡Bienvenida a Carla’s Pizza! ...Todavía no me acostumbro a decirlo. Qué lindo es decirlo.', 'Benvenuto da Carla’s Pizza! ...Non mi sono ancora abituata a dirlo. Che bello dirlo.|Benvenuta da Carla’s Pizza! ...Non mi sono ancora abituata a dirlo. Che bello dirlo.', 'Bienvenue chez Carla’s Pizza ! ...Je ne suis pas encore habituée à le dire. Que c’est bon de le dire.'),
        X('Os negócios tão indo bem, {0}! Já sonho com fila na porta. Na MINHA porta.', 'Business is going well, {0}! I’m already dreaming of a line at the door. At MY door.', '¡El negocio va bien, {0}! Ya sueño con fila en la puerta. En MI puerta.', 'Gli affari vanno bene, {0}! Sogno già la fila alla porta. Alla MIA porta.', 'Les affaires marchent bien, {0} ! Je rêve déjà d’une queue à la porte. À MA porte.'),
        X('Cansada? Tô. Mas agora o cansaço é meu. Faz toda a diferença.', 'Tired? I am. But now the tiredness is mine. That makes all the difference.', '¿Cansada? Sí. Pero ahora el cansancio es mío. Eso cambia todo.', 'Stanca? Sì. Ma adesso la stanchezza è mia. Fa tutta la differenza.', 'Fatiguée ? Oui. Mais maintenant la fatigue est à moi. Ça change tout.')],
    },
    anda: {
      t: [X('Oi. Tô indo ali. Não repara na cara de quem não dormiu.', 'Hi. I’m heading over there. Don’t mind the face of someone who didn’t sleep.', 'Hola. Voy para allá. No te fijes en la cara de alguien que no durmió.', 'Ciao. Sto andando di là. Non fare caso alla faccia di chi non ha dormito.', 'Salut. Je vais par là. Ne fais pas attention à la tête de quelqu’un qui n’a pas dormi.')],
      b: [X('Oi, {0}! Tô indo ali, mas fala, tenho um minutinho.', 'Hi, {0}! I’m heading over there, but go ahead, I have a minute.', '¡Hola, {0}! Voy para allá, pero dime, tengo un minutito.', 'Ciao, {0}! Sto andando di là, ma dimmi, ho un minuto.', 'Salut, {0} ! Je vais par là, mais vas-y, j’ai une petite minute.')],
    },
  };
  // os papos: { p, ops: [[você, ela], [você, ela]], c: [grosseria, ela] }
  const P = (p, ops, c) => ({ p, ops, c });
  const PAPOS = {
    t: [
      P(X('Você dorme bem, {0}? Eu fico olhando o teto até as três, quatro da manhã. Aí levanto mais cansada do que deitei.', 'Do you sleep well, {0}? I stare at the ceiling until three, four in the morning. Then I get up more tired than when I lay down.', '¿Duermes bien, {0}? Yo me quedo mirando el techo hasta las tres, cuatro de la mañana. Y me levanto más cansada de lo que me acosté.', 'Dormi bene, {0}? Io resto a fissare il soffitto fino alle tre, le quattro del mattino. Poi mi alzo più stanca di quando mi sono coricata.', 'Tu dors bien, {0} ? Moi, je fixe le plafond jusqu’à trois, quatre heures du matin. Et je me lève plus fatiguée qu’en me couchant.'),
        [[X('Já tentou deixar o celular longe e não fumar antes de deitar?', 'Have you tried keeping your phone away and not smoking before bed?', '¿Probaste dejar el celular lejos y no fumar antes de acostarte?', 'Hai provato a tenere il telefono lontano e a non fumare prima di dormire?', 'Tu as essayé de laisser ton téléphone loin et de ne pas fumer avant de dormir ?'), X('...O celular eu até deixo. O cigarro é mais difícil. Mas vou tentar. Obrigada por perguntar de verdade.', '...The phone I can leave. The cigarette is harder. But I’ll try. Thanks for really asking.', '...El celular lo puedo dejar. El cigarrillo es más difícil. Pero lo voy a intentar. Gracias por preguntar de verdad.', '...Il telefono posso anche lasciarlo. La sigaretta è più difficile. Ma ci proverò. Grazie per averlo chiesto davvero.', '...Le téléphone, je peux le laisser. La cigarette, c’est plus dur. Mais je vais essayer. Merci de demander pour de vrai.')],
          [X('Quando não conseguir dormir, me manda mensagem.', 'When you can’t sleep, text me.', 'Cuando no puedas dormir, mándame un mensaje.', 'Quando non riesci a dormire, mandami un messaggio.', 'Quand tu n’arrives pas à dormir, envoie-moi un message.'), X('Cuidado que eu mando, hein. ...Obrigada. Ninguém nunca me ofereceu isso.', 'Careful, I will, you know. ...Thanks. Nobody ever offered me that.', 'Cuidado que te mando, ¿eh? ...Gracias. Nadie me ofreció eso nunca.', 'Attento che te lo mando, eh. ...Grazie. Nessuno me l’aveva mai offerto.|Attenta che te lo mando, eh. ...Grazie. Nessuno me l’aveva mai offerto.', 'Attention, je vais le faire, hein. ...Merci. Personne ne m’avait jamais proposé ça.')]],
        [X('Toma um remédio e para de reclamar.', 'Take a pill and stop complaining.', 'Tómate una pastilla y deja de quejarte.', 'Prendi una pillola e smettila di lamentarti.', 'Prends un cachet et arrête de te plaindre.'), X('...Tá. Vou fingir que você não disse isso.', '...Right. I’ll pretend you didn’t say that.', '...Bueno. Voy a hacer como que no dijiste eso.', '...Va bene. Farò finta che tu non l’abbia detto.', '...D’accord. Je vais faire comme si tu n’avais rien dit.')]),
      P(X('Meu pai fazia pizza todo domingo. Eu ficava em cima de um banquinho jogando orégano em tudo. Faz doze anos que ele morreu.', 'My dad made pizza every Sunday. I’d stand on a little stool throwing oregano on everything. He died twelve years ago.', 'Mi papá hacía pizza todos los domingos. Yo me subía a un banquito y le tiraba orégano a todo. Hace doce años que murió.', 'Mio padre faceva la pizza ogni domenica. Io stavo su uno sgabellino a buttare origano dappertutto. È morto dodici anni fa.', 'Mon père faisait des pizzas tous les dimanches. Moi, je montais sur un petit tabouret et je mettais de l’origan partout. Il est mort il y a douze ans.'),
        [[X('Como ele era?', 'What was he like?', '¿Cómo era él?', 'Com’era?', 'Il était comment ?'), X('Barulhento. Cantava errado, ria alto, queimava a borda de propósito porque eu gostava. A casa era cheia. Agora é só eu.', 'Loud. He sang off-key, laughed loudly, burned the crust on purpose because I liked it. The house was full. Now it’s just me.', 'Ruidoso. Cantaba desafinado, se reía fuerte, quemaba el borde a propósito porque a mí me gustaba. La casa estaba llena. Ahora solo estoy yo.', 'Rumoroso. Cantava stonato, rideva forte, bruciava il bordo apposta perché a me piaceva. La casa era piena. Adesso ci sono solo io.', 'Bruyant. Il chantait faux, riait fort, brûlait la croûte exprès parce que j’aimais ça. La maison était pleine. Maintenant, il n’y a que moi.')],
          [X('Você faz a pizza do jeito dele?', 'Do you make pizza his way?', '¿Haces la pizza como él?', 'Fai la pizza come lui?', 'Tu fais la pizza à sa façon ?'), X('Faço. Toda noite. É o único jeito que eu sei de ficar perto dele.', 'I do. Every night. It’s the only way I know to stay close to him.', 'Sí. Todas las noches. Es la única manera que conozco de estar cerca de él.', 'Sì. Ogni sera. È l’unico modo che conosco per stargli vicino.', 'Oui. Tous les soirs. C’est la seule façon que je connaisse de rester près de lui.')]],
        [X('Doze anos? Já devia ter superado.', 'Twelve years? You should be over it by now.', '¿Doce años? Ya deberías haberlo superado.', 'Dodici anni? Dovresti averlo superato.', 'Douze ans ? Tu devrais avoir tourné la page.'), X('...Pois é. Devia. Obrigada pela dica.', '...Yeah. I should. Thanks for the tip.', '...Pues sí. Debería. Gracias por el consejo.', '...Già. Dovrei. Grazie del consiglio.', '...Ouais. Je devrais. Merci du conseil.')]),
      P(X('Minha mãe trabalha numa fábrica a três horas daqui. Ela liga domingo. A gente fala do tempo e desliga.', 'My mom works at a factory three hours from here. She calls on Sundays. We talk about the weather and hang up.', 'Mi mamá trabaja en una fábrica a tres horas de aquí. Llama los domingos. Hablamos del clima y cortamos.', 'Mia madre lavora in una fabbrica a tre ore da qui. Chiama la domenica. Parliamo del tempo e riattacchiamo.', 'Ma mère travaille dans une usine à trois heures d’ici. Elle appelle le dimanche. On parle de la météo et on raccroche.'),
        [[X('Você já disse pra ela como tá se sentindo?', 'Have you told her how you’re feeling?', '¿Ya le dijiste cómo te sientes?', 'Le hai mai detto come ti senti?', 'Tu lui as déjà dit comment tu te sens ?'), X('Não. Ela já carrega coisa demais. ...Mas talvez eu devesse. Talvez ela também sinta falta.', 'No. She already carries too much. ...But maybe I should. Maybe she misses it too.', 'No. Ella ya carga demasiado. ...Pero quizás debería. Quizás ella también lo extrañe.', 'No. Lei porta già troppe cose. ...Ma forse dovrei. Forse anche a lei manca.', 'Non. Elle porte déjà trop de choses. ...Mais peut-être que je devrais. Peut-être que ça lui manque aussi.')],
          [X('Deve ser difícil ficar sozinha naquela casa.', 'It must be hard being alone in that house.', 'Debe ser difícil estar sola en esa casa.', 'Dev’essere difficile stare da sola in quella casa.', 'Ça doit être dur d’être seule dans cette maison.'), X('É. A casa tem o barulho da geladeira e mais nada. Às vezes eu deixo a TV ligada só pra ter voz.', 'It is. The house has the fridge humming and nothing else. Sometimes I leave the TV on just to hear a voice.', 'Sí. La casa tiene el ruido de la heladera y nada más. A veces dejo la tele prendida solo para que haya una voz.', 'Sì. La casa ha il ronzio del frigo e nient’altro. A volte lascio la TV accesa solo per sentire una voce.', 'Oui. La maison n’a que le bruit du frigo. Parfois je laisse la télé allumée juste pour entendre une voix.')]],
        [X('Pelo menos você tem a casa só pra você.', 'At least you have the house to yourself.', 'Por lo menos tienes la casa para ti sola.', 'Almeno hai la casa tutta per te.', 'Au moins tu as la maison pour toi toute seule.'), X('É um jeito de ver. Não é o meu.', 'That’s one way to see it. Not mine.', 'Es una forma de verlo. No es la mía.', 'È un modo di vederla. Non il mio.', 'C’est une façon de voir. Pas la mienne.')]),
      P(X('O Mário diz que eu sou a melhor pizzaiola que ele já teve. Eu queria sentir alguma coisa quando ele fala isso.', 'Mário says I’m the best pizza maker he’s ever had. I wish I felt something when he says that.', 'Mário dice que soy la mejor pizzera que tuvo. Ojalá sintiera algo cuando lo dice.', 'Mário dice che sono la migliore pizzaiola che abbia mai avuto. Vorrei sentire qualcosa quando lo dice.', 'Mário dit que je suis la meilleure pizzaïola qu’il ait jamais eue. J’aimerais ressentir quelque chose quand il dit ça.'),
        [[X('Você é muito boa. Mesmo cansada, a sua pizza é a melhor da cidade.', 'You’re really good. Even tired, your pizza is the best in town.', 'Eres muy buena. Aun cansada, tu pizza es la mejor de la ciudad.', 'Sei bravissima. Anche stanca, la tua pizza è la migliore della città.', 'Tu es vraiment douée. Même fatiguée, ta pizza est la meilleure de la ville.'), X('...Obrigada. Hoje isso entrou. Um pouquinho.', '...Thanks. Today that got through. A little bit.', '...Gracias. Hoy eso me llegó. Un poquito.', '...Grazie. Oggi questo è arrivato. Un pochino.', '...Merci. Aujourd’hui, ça m’a touchée. Un tout petit peu.')],
          [X('Talvez você esteja só esgotada desse trabalho.', 'Maybe you’re just burned out from this job.', 'Quizás solo estás agotada de este trabajo.', 'Forse sei solo esaurita da questo lavoro.', 'Peut-être que tu es juste épuisée par ce boulot.'), X('Talvez. Cinco noites de forno, meia-noite toda noite. Eu nem lembro do que eu gostava antes.', 'Maybe. Five nights at the oven, midnight every night. I don’t even remember what I used to like.', 'Quizás. Cinco noches de horno, medianoche todas las noches. Ni me acuerdo de lo que me gustaba antes.', 'Forse. Cinque sere al forno, mezzanotte ogni sera. Non ricordo nemmeno cosa mi piaceva prima.', 'Peut-être. Cinq soirs au four, minuit tous les soirs. Je ne me souviens même plus de ce que j’aimais avant.')]],
        [X('Então para de reclamar e agradece o emprego.', 'Then stop complaining and be grateful for the job.', 'Entonces deja de quejarte y agradece el trabajo.', 'Allora smettila di lamentarti e ringrazia per il lavoro.', 'Alors arrête de te plaindre et sois reconnaissante pour ce boulot.'), X('Eu agradeço. Todo dia. Não foi isso que eu falei, mas tudo bem.', 'I am grateful. Every day. That’s not what I said, but fine.', 'Lo agradezco. Todos los días. No es lo que dije, pero bueno.', 'Ringrazio. Ogni giorno. Non è quello che ho detto, ma va bene.', 'Je suis reconnaissante. Tous les jours. Ce n’est pas ce que j’ai dit, mais bon.')]),
    ],
    b: [
      P(X('Ontem eu ri de verdade. Alto, sabe? Assustei até o gato da vizinha. Fazia tanto tempo que eu tinha esquecido o som.', 'Yesterday I really laughed. Out loud, you know? I even scared the neighbor’s cat. It had been so long I’d forgotten the sound.', 'Ayer me reí de verdad. Fuerte, ¿sabes? Asusté hasta al gato de la vecina. Hacía tanto que había olvidado el sonido.', 'Ieri ho riso davvero. Forte, sai? Ho spaventato perfino il gatto della vicina. Era passato così tanto che ne avevo dimenticato il suono.', 'Hier, j’ai vraiment ri. Fort, tu vois ? J’ai même fait peur au chat de la voisine. Ça faisait si longtemps que j’avais oublié le son.'),
        [[X('Que bom ouvir isso. Ri mais, que combina com você.', 'So good to hear. Laugh more, it suits you.', 'Qué bueno escuchar eso. Ríete más, que te queda bien.', 'Che bello sentirlo. Ridi di più, ti sta bene.', 'Ça fait plaisir à entendre. Ris plus, ça te va bien.'), X('Combina, né? Meu pai dizia que eu tinha a risada dele. Barulhenta.', 'It does, right? My dad used to say I had his laugh. Loud.', 'Me queda bien, ¿no? Mi papá decía que yo tenía su risa. Ruidosa.', 'Mi sta bene, vero? Mio padre diceva che avevo la sua risata. Rumorosa.', 'Ça me va, hein ? Mon père disait que j’avais son rire. Bruyant.')],
          [X('Do que você riu?', 'What did you laugh at?', '¿De qué te reíste?', 'Di cosa hai riso?', 'Tu as ri de quoi ?'), X('De um vídeo de cachorro caindo na piscina. Coisa boba. Mas ri até doer a barriga.', 'A video of a dog falling into a pool. Silly stuff. But I laughed until my belly hurt.', 'De un video de un perro cayéndose a la piscina. Una tontería. Pero me reí hasta que me dolió la panza.', 'Di un video di un cane che cade in piscina. Una sciocchezza. Ma ho riso fino al mal di pancia.', 'D’une vidéo de chien qui tombe dans une piscine. Un truc bête. Mais j’ai ri jusqu’à avoir mal au ventre.')]],
        [X('Cuidado pra não ficar boba demais.', 'Careful not to get too silly.', 'Cuidado de no volverte demasiado tonta.', 'Attenta a non diventare troppo sciocca.', 'Attention à ne pas devenir trop niaise.'), X('Hm. Prefiro boba do que do jeito que eu tava.', 'Hm. I’d rather be silly than the way I was.', 'Mm. Prefiero tonta que como estaba.', 'Mh. Meglio sciocca che com’ero prima.', 'Hm. Je préfère être niaise que comme j’étais.')]),
      P(X('Liguei pra minha mãe e contei como eu tava de verdade. Ela chorou. Eu chorei. Depois a gente riu. Ela vem me ver mês que vem.', 'I called my mom and told her how I really was. She cried. I cried. Then we laughed. She’s coming to see me next month.', 'Llamé a mi mamá y le conté cómo estaba de verdad. Ella lloró. Yo lloré. Después nos reímos. Viene a verme el mes que viene.', 'Ho chiamato mia madre e le ho detto come stavo davvero. Lei ha pianto. Io ho pianto. Poi abbiamo riso. Viene a trovarmi il mese prossimo.', 'J’ai appelé ma mère et je lui ai dit comment j’allais vraiment. Elle a pleuré. J’ai pleuré. Puis on a ri. Elle vient me voir le mois prochain.'),
        [[X('Que coisa boa, Carla. Ela deve estar orgulhosa.', 'That’s wonderful, Carla. She must be proud.', 'Qué lindo, Carla. Debe estar orgullosa.', 'Che bello, Carla. Dev’essere orgogliosa.', 'C’est génial, Carla. Elle doit être fière.'), X('Ela disse que tá. Eu contei que um amigo me ajudou. Ela quer te conhecer.|Ela disse que tá. Eu contei que uma amiga me ajudou. Ela quer te conhecer.', 'She said she is. I told her a friend helped me. She wants to meet you.', 'Dijo que sí. Le conté que un amigo me ayudó. Quiere conocerte.|Dijo que sí. Le conté que una amiga me ayudó. Quiere conocerte.', 'Ha detto di sì. Le ho raccontato che un amico mi ha aiutata. Vuole conoscerti.|Ha detto di sì. Le ho raccontato che un’amica mi ha aiutata. Vuole conoscerti.', 'Elle a dit que oui. Je lui ai raconté qu’un ami m’avait aidée. Elle veut te rencontrer.|Elle a dit que oui. Je lui ai raconté qu’une amie m’avait aidée. Elle veut te rencontrer.')],
          [X('Você foi corajosa.', 'That was brave of you.', 'Fuiste valiente.', 'Sei stata coraggiosa.', 'C’était courageux.'), X('Fui, né? Liguei tremendo. Mas liguei.', 'I was, right? I called shaking. But I called.', 'Sí, ¿no? Llamé temblando. Pero llamé.', 'Vero? Ho chiamato tremando. Ma ho chiamato.', 'Hein, oui ? J’ai appelé en tremblant. Mais j’ai appelé.')]],
        [X('Mãe que trabalha longe nem é tão mãe assim.', 'A mom who works far away isn’t much of a mom.', 'Una madre que trabaja lejos no es tan madre.', 'Una madre che lavora lontano non è poi tanto madre.', 'Une mère qui travaille loin, ce n’est pas vraiment une mère.'), X('Você não sabe nada da minha mãe. Ela foi trabalhar longe por mim.', 'You know nothing about my mom. She went to work far away for me.', 'No sabes nada de mi mamá. Se fue a trabajar lejos por mí.', 'Non sai niente di mia madre. È andata a lavorare lontano per me.', 'Tu ne sais rien de ma mère. Elle est partie travailler loin pour moi.')]),
    ],
    parou: P(X('Parei de fumar. Minhas mãos não sabem o que fazer. Fico segurando caneta, celular, qualquer coisa.', 'I quit smoking. My hands don’t know what to do. I keep holding a pen, my phone, anything.', 'Dejé de fumar. Mis manos no saben qué hacer. Agarro una lapicera, el celular, cualquier cosa.', 'Ho smesso di fumare. Le mie mani non sanno cosa fare. Tengo in mano una penna, il telefono, qualsiasi cosa.', 'J’ai arrêté de fumer. Mes mains ne savent plus quoi faire. Je tiens un stylo, mon téléphone, n’importe quoi.'),
      [[X('Tô orgulhoso de você.|Tô orgulhosa de você.', 'I’m proud of you.', 'Estoy orgulloso de ti.|Estoy orgullosa de ti.', 'Sono orgoglioso di te.|Sono orgogliosa di te.', 'Je suis fier de toi.|Je suis fière de toi.'), X('Para, que eu choro. ...Tá, pode falar de novo. Eu gostei.', 'Stop, or I’ll cry. ...Okay, you can say it again. I liked it.', 'Para, que lloro. ...Bueno, puedes decirlo de nuevo. Me gustó.', 'Smettila, che piango. ...Va bene, puoi ripeterlo. Mi è piaciuto.', 'Arrête, je vais pleurer. ...Bon, tu peux le redire. Ça m’a plu.')],
        [X('Masca um chiclete. Funciona.', 'Chew some gum. It works.', 'Masca un chicle. Funciona.', 'Mastica una gomma. Funziona.', 'Mâche un chewing-gum. Ça marche.'), X('Já tô no terceiro pacote de chiclete de hortelã. Tô com o hálito mais fresco da cidade.', 'I’m on my third pack of mint gum. I have the freshest breath in town.', 'Ya voy por el tercer paquete de chicle de menta. Tengo el aliento más fresco de la ciudad.', 'Sono già al terzo pacchetto di gomme alla menta. Ho l’alito più fresco della città.', 'J’en suis à mon troisième paquet de chewing-gum à la menthe. J’ai l’haleine la plus fraîche de la ville.')]],
      [X('Aposto que volta a fumar em uma semana.', 'I bet you’ll be smoking again in a week.', 'Apuesto a que vuelves a fumar en una semana.', 'Scommetto che riprendi a fumare entro una settimana.', 'Je parie que tu refumes dans une semaine.'), X('Aposta perdida. Mas valeu pela confiança, hein.', 'You’ll lose that bet. But thanks for the confidence, huh.', 'Apuesta perdida. Pero gracias por la confianza, ¿eh?', 'Scommessa persa. Ma grazie per la fiducia, eh.', 'Pari perdu. Mais merci pour la confiance, hein.')]),
    fuma: P(X('Ainda fumo um no píer de noite. Um só. Tô negociando comigo mesma.', 'I still smoke one on the pier at night. Just one. I’m negotiating with myself.', 'Todavía fumo uno en el muelle a la noche. Uno solo. Estoy negociando conmigo misma.', 'Ne fumo ancora una sul pontile la sera. Una sola. Sto trattando con me stessa.', 'J’en fume encore une sur le ponton le soir. Une seule. Je négocie avec moi-même.'),
      [[X('Um de cada vez. Você já mudou tanta coisa.', 'One at a time. You’ve already changed so much.', 'De a uno. Ya cambiaste tantas cosas.', 'Una cosa alla volta. Hai già cambiato tanto.', 'Une chose à la fois. Tu as déjà tellement changé.'), X('É. Antes era meio maço. Um de cada vez, né?', 'Yeah. It used to be half a pack. One at a time, right?', 'Sí. Antes era medio paquete. De a uno, ¿no?', 'Già. Prima era mezzo pacchetto. Una alla volta, no?', 'Ouais. Avant, c’était un demi-paquet. Une à la fois, hein ?')],
        [X('Quando quiser parar de vez, eu te ajudo.', 'When you want to quit for good, I’ll help you.', 'Cuando quieras dejar del todo, te ayudo.', 'Quando vorrai smettere del tutto, ti aiuto io.', 'Quand tu voudras arrêter pour de bon, je t’aiderai.'), X('Vou cobrar. Talvez mais cedo do que você pensa.', 'I’ll hold you to that. Maybe sooner than you think.', 'Te lo voy a cobrar. Quizás antes de lo que piensas.', 'Ti prendo in parola. Forse prima di quanto pensi.', 'Je vais te le rappeler. Peut-être plus tôt que tu ne le penses.')]],
      [X('Fumante é tudo igual, não para nunca.', 'Smokers are all the same, they never quit.', 'Los fumadores son todos iguales, no dejan nunca.', 'I fumatori sono tutti uguali, non smettono mai.', 'Les fumeurs sont tous pareils, ils n’arrêtent jamais.'), X('...Valeu pelo incentivo, {0}.', '...Thanks for the encouragement, {0}.', '...Gracias por el apoyo, {0}.', '...Grazie per l’incoraggiamento, {0}.', '...Merci pour l’encouragement, {0}.')]),
    loja: [
      P(X('Os negócios tão indo bem, {0}! A de calabresa acabou duas vezes essa semana. Nunca vi massa acabar com tanta alegria.', 'Business is going well, {0}! The pepperoni sold out twice this week. I’ve never seen dough run out so happily.', '¡El negocio va bien, {0}! La de calabresa se agotó dos veces esta semana. Nunca vi masa acabarse con tanta alegría.', 'Gli affari vanno bene, {0}! Quella alla calabrese è finita due volte questa settimana. Non ho mai visto l’impasto finire con tanta allegria.', 'Les affaires marchent bien, {0} ! La pepperoni a été en rupture deux fois cette semaine. Je n’ai jamais vu la pâte partir avec autant de joie.'),
        [[X('Merecido. A melhor pizza da cidade agora tem nome.', 'Deserved. The best pizza in town has a name now.', 'Merecido. La mejor pizza de la ciudad ahora tiene nombre.', 'Meritato. La pizza migliore della città adesso ha un nome.', 'Mérité. La meilleure pizza de la ville a un nom maintenant.'), X('Tem nome e tem endereço! Do lado do píer, com luzinha e tudo.', 'It has a name and an address! Next to the pier, with little lights and all.', '¡Tiene nombre y dirección! Al lado del muelle, con lucecitas y todo.', 'Ha un nome e un indirizzo! Accanto al pontile, con le lucine e tutto.', 'Elle a un nom et une adresse ! À côté du ponton, avec les petites lumières et tout.')],
          [X('E a Forno a Lenha, como ficou?', 'And how’s the Wood Oven doing?', '¿Y cómo quedó Horno a Leña?', 'E il Forno a Legna, com’è rimasto?', 'Et le Feu de Bois, ça va comment ?'), X('O Mário anda resmungando que o movimento caiu. Ele vem aqui de vez em quando, finge que é pra ver a concorrência e come três pedaços.', 'Mário keeps grumbling that business is down. He comes here now and then, pretends it’s to check out the competition and eats three slices.', 'Mário anda refunfuñando que bajó el movimiento. Viene de vez en cuando, finge que es para ver a la competencia y se come tres porciones.', 'Mário continua a brontolare che il lavoro è calato. Viene qui ogni tanto, fa finta che sia per vedere la concorrenza e mangia tre fette.', 'Mário ronchonne que l’affluence a baissé. Il vient de temps en temps, fait semblant de surveiller la concurrence et mange trois parts.')]],
        [X('Pizzaria de garagem não dura um ano.', 'A garage pizzeria won’t last a year.', 'Una pizzería de garaje no dura un año.', 'Una pizzeria in garage non dura un anno.', 'Une pizzeria de garage ne tiendra pas un an.'), X('Dura o quanto eu quiser. E não é garagem, é a minha casa.', 'It’ll last as long as I want. And it’s not a garage, it’s my home.', 'Dura lo que yo quiera. Y no es un garaje, es mi casa.', 'Dura quanto voglio io. E non è un garage, è casa mia.', 'Elle durera autant que je voudrai. Et ce n’est pas un garage, c’est ma maison.')]),
      P(X('Coloquei a massa de domingo do meu pai no cardápio. Escrevi "massa do Seu Ângelo". Ficou bonito, né?', 'I put my dad’s Sunday dough on the menu. I wrote “Mr. Ângelo’s dough.” It looks nice, right?', 'Puse la masa de domingo de mi papá en el menú. Escribí “masa de Don Ângelo”. Quedó lindo, ¿no?', 'Ho messo l’impasto della domenica di mio padre nel menù. Ho scritto “impasto del signor Ângelo”. È venuto bene, vero?', 'J’ai mis la pâte du dimanche de mon père sur la carte. J’ai écrit « pâte de monsieur Ângelo ». C’est joli, hein ?'),
        [[X('Ficou lindo. Ele ia amar ver o nome dele ali.', 'It’s beautiful. He’d love seeing his name there.', 'Quedó hermoso. Le encantaría ver su nombre ahí.', 'È bellissimo. Gli piacerebbe tanto vedere il suo nome lì.', 'C’est magnifique. Il adorerait voir son nom là.'), X('Ia contar pra cidade inteira. E ia querer cobrar direito autoral, conhecendo ele.', 'He’d tell the whole town. And knowing him, he’d want royalties.', 'Se lo contaría a toda la ciudad. Y conociéndolo, querría cobrar derechos de autor.', 'Lo racconterebbe a tutta la città. E, conoscendolo, vorrebbe i diritti d’autore.', 'Il le raconterait à toute la ville. Et, le connaissant, il voudrait des droits d’auteur.')],
          [X('Qual é a diferença da massa dele?', 'What’s different about his dough?', '¿Qué tiene de distinto su masa?', 'Cosa ha di diverso il suo impasto?', 'Qu’est-ce qu’elle a de différent, sa pâte ?'), X('Descansa a noite toda, com um fio de mel. Fica mais leve. Igual eu agora.', 'It rests all night, with a drizzle of honey. It turns out lighter. Like me now.', 'Descansa toda la noche, con un hilo de miel. Queda más liviana. Como yo ahora.', 'Riposa tutta la notte, con un filo di miele. Viene più leggero. Come me adesso.', 'Elle repose toute la nuit, avec un filet de miel. Elle est plus légère. Comme moi maintenant.')]],
        [X('Ninguém liga pra receita de pai.', 'Nobody cares about a dad’s recipe.', 'A nadie le importa la receta de un papá.', 'A nessuno importa la ricetta di un papà.', 'Personne ne se soucie de la recette d’un père.'), X('Eu ligo. E os clientes que voltam também.', 'I do. And so do the customers who come back.', 'A mí sí. Y a los clientes que vuelven también.', 'A me sì. E anche ai clienti che tornano.', 'Moi si. Et les clients qui reviennent aussi.')]),
      P(X('Tô cansada? Tô. Fecho às dez, lavo tudo, acordo cedo pra massa. Mas é diferente. É um cansaço que é meu.', 'Am I tired? Yes. I close at ten, wash everything, wake up early for the dough. But it’s different. It’s a tiredness that’s mine.', '¿Estoy cansada? Sí. Cierro a las diez, lavo todo, me levanto temprano para la masa. Pero es distinto. Es un cansancio que es mío.', 'Sono stanca? Sì. Chiudo alle dieci, lavo tutto, mi alzo presto per l’impasto. Ma è diverso. È una stanchezza che è mia.', 'Je suis fatiguée ? Oui. Je ferme à dix heures, je lave tout, je me lève tôt pour la pâte. Mais c’est différent. C’est une fatigue qui est à moi.'),
        [[X('É o cansaço de quem tá construindo alguma coisa.', 'It’s the tiredness of someone building something.', 'Es el cansancio de quien está construyendo algo.', 'È la stanchezza di chi sta costruendo qualcosa.', 'C’est la fatigue de quelqu’un qui construit quelque chose.'), X('Isso. Antes eu só gastava. Agora eu construo. Escreve isso num quadro pra mim?', 'Exactly. Before I was only spending myself. Now I build. Will you write that on a board for me?', 'Eso. Antes solo me gastaba. Ahora construyo. ¿Me lo escribes en un cuadro?', 'Esatto. Prima mi consumavo e basta. Adesso costruisco. Me lo scrivi su un quadro?', 'C’est ça. Avant, je ne faisais que m’user. Maintenant, je construis. Tu me l’écris sur un tableau ?')],
          [X('Não esquece de descansar também.', 'Don’t forget to rest too.', 'No te olvides de descansar también.', 'Non dimenticare di riposare anche.', 'N’oublie pas de te reposer aussi.'), X('Segunda e terça são sagradas. Cemitério, praça e píer. Já sou outra pessoa, mas não sou boba.', 'Mondays and Tuesdays are sacred. Cemetery, square and pier. I’m a different person now, but I’m not silly.', 'Lunes y martes son sagrados. Cementerio, plaza y muelle. Ya soy otra persona, pero no soy tonta.', 'Lunedì e martedì sono sacri. Cimitero, piazza e pontile. Sono un’altra persona, ma non sono sciocca.', 'Le lundi et le mardi sont sacrés. Cimetière, place et ponton. Je suis quelqu’un d’autre maintenant, mais je ne suis pas bête.')]],
        [X('Cansaço é desculpa de quem não aguenta.', 'Tiredness is an excuse for people who can’t handle it.', 'El cansancio es excusa de quien no aguanta.', 'La stanchezza è la scusa di chi non regge.', 'La fatigue, c’est l’excuse de ceux qui ne tiennent pas le coup.'), X('Fala isso pra massa às seis da manhã. Ela te responde.', 'Say that to the dough at six in the morning. It’ll answer you.', 'Díselo a la masa a las seis de la mañana. Ella te responde.', 'Dillo all’impasto alle sei del mattino. Ti risponderà.', 'Dis ça à la pâte à six heures du matin. Elle te répondra.')]),
    ],
  };
  // namorando: um oi carinhoso no lugar do "oi" do momento
  const OI_NAMORO = [X('Oi, meu bem. Cheguei a sorrir quando te vi. Repara só.', 'Hi, babe. I actually smiled when I saw you. Look.', 'Hola, mi amor. Hasta sonreí cuando te vi. Fíjate.', 'Ciao, amore. Ho perfino sorriso quando ti ho visto. Guarda.', 'Salut, mon cœur. J’ai même souri en te voyant. Regarde.'),
    X('Dormi pensando em você. Dormi, entendeu? A noite inteira.', 'I fell asleep thinking about you. I slept, get it? The whole night.', 'Me dormí pensando en ti. Dormí, ¿entiendes? Toda la noche.', 'Mi sono addormentata pensando a te. Ho dormito, capito? Tutta la notte.', 'Je me suis endormie en pensant à toi. Endormie, tu comprends ? Toute la nuit.')];
  // a reação ao cabelo azul (a 1ª conversa no dia em que ela aparece com ele)
  const AZUL = {
    q: X('Não fala nada. ...Tá, pode falar. Pintei. Azul. Ficou ridículo, né?', 'Don’t say anything. ...Okay, you can. I dyed it. Blue. It looks ridiculous, right?', 'No digas nada. ...Bueno, puedes hablar. Me lo teñí. Azul. Quedó ridículo, ¿no?', 'Non dire niente. ...Va bene, puoi parlare. Li ho tinti. Blu. È ridicolo, vero?', 'Ne dis rien. ...Bon, tu peux parler. Je les ai teints. En bleu. C’est ridicule, hein ?'),
    a: X('Ficou lindo. Combina com você.', 'It looks beautiful. It suits you.', 'Quedó hermoso. Te queda bien.', 'Stanno benissimo. Ti donano.', 'C’est très beau. Ça te va bien.'),
    a1: X('Meu pai dizia que com cabelo azul eu ia parecer uma princesa de desenho. Eu tinha dez anos e prometi que um dia pintava.', 'My dad used to say that with blue hair I’d look like a cartoon princess. I was ten and I promised I’d dye it one day.', 'Mi papá decía que con el pelo azul iba a parecer una princesa de dibujito. Yo tenía diez años y le prometí que algún día me lo teñiría.', 'Mio padre diceva che con i capelli blu sarei sembrata una principessa dei cartoni. Avevo dieci anni e gli ho promesso che un giorno li avrei tinti.', 'Mon père disait qu’avec les cheveux bleus, je ressemblerais à une princesse de dessin animé. J’avais dix ans et j’ai promis qu’un jour je les teindrais.'),
    a2: X('Ontem eu olhei no espelho e pensei: "tá esperando o quê, Carla?". Foi a primeira vez em anos que eu quis alguma coisa.', 'Yesterday I looked in the mirror and thought: “what are you waiting for, Carla?” It was the first time in years I wanted something.', 'Ayer me miré al espejo y pensé: “¿qué estás esperando, Carla?”. Fue la primera vez en años que quise algo.', 'Ieri mi sono guardata allo specchio e ho pensato: “cosa aspetti, Carla?”. È stata la prima volta da anni che ho voluto qualcosa.', 'Hier, je me suis regardée dans le miroir et je me suis dit : « qu’est-ce que tu attends, Carla ? ». C’était la première fois depuis des années que j’avais envie de quelque chose.'),
    b: X('Ficou diferente. Por que azul?', 'It’s different. Why blue?', 'Quedó distinto. ¿Por qué azul?', 'È diverso. Perché blu?', 'C’est différent. Pourquoi bleu ?'),
    b1: X('Promessa antiga pro meu pai. Ele achava que eu ia ficar linda. Eu ainda não sei se fiquei, mas cumpri.', 'An old promise to my dad. He thought I’d look beautiful. I still don’t know if I do, but I kept it.', 'Una promesa vieja a mi papá. Él creía que me iba a quedar lindo. Todavía no sé si es así, pero cumplí.', 'Una vecchia promessa a mio padre. Pensava che sarei stata bellissima. Ancora non so se è così, ma l’ho mantenuta.', 'Une vieille promesse à mon père. Il pensait que je serais belle. Je ne sais toujours pas si c’est le cas, mais je l’ai tenue.'),
    c: X('Ficou ridículo, sinceramente.', 'Honestly, it looks ridiculous.', 'Sinceramente, quedó ridículo.', 'Sinceramente, è ridicolo.', 'Franchement, c’est ridicule.'),
    c1: X('...Eu sabia. Esquece que você viu.', '...I knew it. Forget you saw it.', '...Lo sabía. Olvídate de que lo viste.', '...Lo sapevo. Dimentica di averlo visto.', '...Je le savais. Oublie que tu l’as vu.'),
  };

  // ------------------------------------------------------------------ roupas (fase2.js ROUPAS.F) e o resto
  const ROUPAS = {
    moletom: [4, ['#55565e', '#1c1c1f', '#f2f2ee', '#f2f2ee']],              // triste: o moletom cinza de capuz
    dia: [7, ['#6a7a9a', '#2a3f66', '#f2f2ee', '#f2f2ee']],                  // melhorando: blusa de manga longa
    alegre: [1, ['#f2c230', '#4a6fa5', '#2f6fd8', '#2f6fd8']],               // melhor: camiseta amarela e jeans
    trabalho: [1, ['#f4f4ec', '#2a2a2e', '#c8352b', '#c8352b']],             // indo / voltando da Forno a Lenha (o uniforme sem o avental)
    loja: [1, ['#f4f4ec', '#2a3f66', '#2f6fd8', '#2f6fd8']],                 // a Carla’s Pizza (com o avental azul)
    encontro: [2, ['#c8352b', '#f2f2ee', '#f2f2ee', '#f2f2ee']],             // o vestido vermelho
  };
  const VEL_C = 1.8;
  const TUMULO_PAI = 46;                                                      // a lápide da 1ª fileira do lado norte, na quadra do fundo (o cemiterio.js reserva)
  const CABELO_AZUL = '#2f6fd8';
  const PRECO_LOJA = 0.7;                                                     // a pizza da Carla’s Pizza: 30% mais barata
  // a aparência dela (a mesma da pizzaria.js): o cabelo fica azul depois dos 60 corações
  function apCarla(azul) {
    const ap = Object.assign(gerarAparencia(8812, 'F'), { pele: PELES_FITZ[3].cor, cabelo: CORES_CABELO[1].cor });
    if (azul) ap.cabelo = CABELO_AZUL;
    return ap;
  }

  function criar(api) {
    const S = api.S, fala = api.fala, esperar = api.esperar, andar = api.andar;
    const preto = async (v, ms) => { if (!v) await esperar(160); return api.preto(v, ms); };   // clareia só depois que a pose e os objetos da cena já foram aplicados
    const M = { A: null, roupa: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0, rotas: {}, ocultos: [], vis: {}, fumaca: [], eCache: null, lugarF: null, fachadaCena: false };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();                                     // 0 = segunda ... 5 = sábado, 6 = domingo
    const dsDe = (n) => api.diaSemanaDe(n);
    const CA = () => { const d = dd(); return d.carla || (d.carla = { oi: false, animo: 0, parou: false, azul: 0, saiu: 0, loja: null, florDia: 0, convite20: null, cena20: null, convite40: null, cena40: null, cena60: null, convite80: null, cena80: null, convite100: null, cena100: null, encontros: 0, encontro: null, bolos: 0, fechou: false, recusou: false, namorando: null }); };
    const nomeC = () => T(TX.nome);
    // o texto: a tradução, o lado do gênero ("masculino|feminino") e o nome do jogador no {0}
    const tt = (k) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s.split('{0}').join(api.nomeJog()); };
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.carla = { A, nome: nomeC(), voz: 0 }; }
    const cam = (c) => api.camCena(c), Dr = () => S().dir;             // (8.2.3) Dr(): o diretor das cenas (direcao.js)
    const somarC = (n) => api.Amizade.somar('carla', n);
    const gravar = () => api.gravar(dd().ponto || 'chegada');
    const colCidade = () => { const s = S(); return s.fora ? s.fora.col : s.col; };
    const grupoCidade = () => S().grupoCidade || S().grupo;
    const animoMais = () => { const c = CA(); c.animo = Math.min(4, (c.animo | 0) + 1); };

    // ================================================================ O HUMOR DELA (decide a rotina e as falas)
    const azulHoje = () => { const c = CA(); return !!c.azul && dia() >= c.azul; };
    function nivel() { const c = CA(); if (c.loja) return 'loja'; if (c.parou) return 'melhor'; if ((c.animo | 0) >= 2) return 'melhorando'; return 'triste'; }
    const grupoOi = () => { const n = nivel(); return n === 'triste' || n === 'melhorando' ? 't' : 'b'; };
    // trabalha na Forno a Lenha nesse dia? (quarta a domingo, até pedir as contas)
    const trabalhaNoDia = (n) => { const d = dsDe(n), c = CA(); return d >= 2 && d <= 6 && !(c.saiu && n >= c.saiu); };
    const lojaNoDia = (n) => { const d = dsDe(n), c = CA(); return !!c.loja && d >= 2 && d <= 6; };
    const lojaAberta = () => { const h = dd().hora; return lojaNoDia(dia()) && h >= 17 && h < 22; };

    // ================================================================ AS FUNÇÕES DE CENA (as mesmas do João)
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('carla'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); if (api.cenaNoLimpo) api.cenaNoLimpo(); }
    function terminar() { M.cena = false; M.zona = null; M.fica = null; devolverOcultos(); { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return;
      for (const A of s.npcs) { if (!A || A === M.A || A.tipo === 'cena' || A.oculto || (M.fica && M.fica.includes(A))) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
      M.bolasFora = M.bolasFora || [];
      const Pp = s.pesca && s.pesca._P, Cd = Pp && Pp.cadu, cp = Pp && Pp.cp;   // o Cadu pescando na ponta do píer: a vara e o balde saem junto
      if (Cd && cp && M.ocultos.includes(Cd)) for (const o of [cp.vara && cp.vara.raiz, cp.boia, cp.linha, Pp.balde, cp.mPeixe]) if (o && o.parent) { M.bolasFora.push({ o, pai: o.parent }); o.parent.remove(o); }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; for (const q of M.bolasFora || []) if (!q.o.parent) q.pai.add(q.o); M.bolasFora = []; }
    function prop(o, pai) { (pai || S().grupo).add(o); M.props.push(o); return o; }
    function luz(cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); S().grupo.add(l); M.luzes.push(l); return l; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; A.correndo = false; A.rota = null; }
    function levantarAtor(A, x, z) { A.sentado = false; A.chao = false; A.assento = 0.52; A.gesto = null; A.comendo = 0; if (x != null) { A.x = x; A.z = z; } chao(A); }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function soltar(o) { if (o && o.parent) o.parent.remove(o); }
    function sentarA(A, a) { api.sentarAtor(A, a); A.y = 0; }               // (a altura do assento já é a do mundo: no deque, o y do chão somava 0,3 a mais)
    const G = () => new api.Geo();
    // (como no joao.js) o que ela segura fica na PONTA dos dedos: a mão vai da ponta (y 0) até 16 cm para o cotovelo; o objeto fica
    //   para fora dela, entrando só um pouco. Montado 10 cm acima e descido (o Geo só faz a face de baixo de caixas acima de 5 cm).
    function naMao(Gg, h, entra) { const m = Gg.malha(api.MAT); m.position.y = -0.1 - h + entra; const g = new THREE.Group(); g.add(m); return g; }

    // ================================================================ OS OBJETOS dela
    // o cigarro: preso entre os dedos (3 cm acima da ponta da mão) e apontando para FORA dela; o grupo gira na pose para o cigarro
    //   ficar quase deitado no mundo (como o do bar.js). A brasa acende quando ela puxa.
    function cigMesh() {
      const g = new THREE.Group(), dentro = new THREE.Group(), Gc = G();
      Gc.box(0.068, 0.014, 0.014, '#f4f4ec', 0.112, 0.1, 0); Gc.box(0.024, 0.0145, 0.0145, '#d8883a', 0.066, 0.1, 0);
      const m = Gc.malha(api.MAT); m.position.y = -0.107; dentro.add(m);
      const br = new THREE.Mesh(api.guardar ? api.guardar(new THREE.BoxGeometry(0.008, 0.015, 0.015)) : new THREE.BoxGeometry(0.008, 0.015, 0.015), new THREE.MeshBasicMaterial({ color: 0xc8401a }));
      br.position.set(0.15, 0, 0); dentro.add(br); g.userData.brasa = br;
      dentro.position.y = 0.03; g.add(dentro); return g;
    }
    // o maço de cigarro (vermelho e branco) e a lixeira da porta (a cena dos 80)
    function macoMesh() { const g = G(); g.box(0.055, 0.085, 0.025, '#f4f4ec', 0, 0.1, 0); g.box(0.056, 0.03, 0.026, '#c8202a', 0, 0.155, 0); return naMao(g, 0.085, 0.008); }
    function lixeiraMesh() { const g = G(); g.box(0.36, 0.6, 0.36, '#3f6a3a', 0, 0, 0); g.box(0.4, 0.05, 0.4, '#2f5a2a', 0, 0.6, 0); return g.malha(api.MAT); }
    // o buquê (na mão, o cabo para dentro dela) e o buquê deitado no pé da lápide
    function buqueMesh() { const gr0 = buqueMesh0(); gr0.scale.setScalar(1.6); return gr0; }
    // o buquê na mão: o cabo entra só um pouco na mão e as flores ficam do lado de FORA dos dedos (montado de cabeça para baixo: as flores em y 0,1)
    function buqueMesh0() { const g = G(); for (const [dx, dz] of [[0, 0], [0.035, 0.02], [-0.03, 0.025]]) { g.box(0.012, 0.24, 0.012, '#3f8a3a', dx, 0.15, dz); g.box(0.055, 0.05, 0.055, '#f2c230', dx, 0.1, dz); } g.box(0.05, 0.03, 0.05, '#2f6fd8', 0, 0.3, 0); return naMao(g, 0.29, 0.05); }
    function buqueChao() { const g = G(); for (const [dx, dz] of [[0, 0], [0.04, 0.03], [-0.035, 0.035]]) { g.box(0.26, 0.012, 0.012, '#3f8a3a', 0.13 + dx, 0, dz); g.box(0.055, 0.05, 0.055, '#f2c230', 0.28 + dx, 0, dz); } g.box(0.03, 0.03, 0.05, '#2f6fd8', 0.1, 0, 0); return g.malha(api.MAT); }
    // o caderno de receitas do pai (aberto, no colo): a capa marrom e as duas páginas com as linhas da letra dele
    function cadernoMesh() {
      const g = G(); g.box(0.24, 0.012, 0.34, '#6a3a1a', 0, 0.1, 0); g.box(0.21, 0.01, 0.155, '#f4ecd8', 0, 0.112, -0.083); g.box(0.21, 0.01, 0.155, '#f4ecd8', 0, 0.112, 0.083);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.box(0.012, 0.004, 0.11, '#5a4a3a', -0.07 + i * 0.045, 0.122, s * 0.083);
      const m = g.malha(api.MAT); m.position.y = -0.1; const gr = new THREE.Group(); gr.add(m); return gr;
    }
    // a mesinha de abrir massa na frente da casa (a cena dos 80): a tábua, a bola de massa, o saco de farinha e o caderno
    function mesaMassa(x, z) {
      const gr = new THREE.Group(), g = G(), y = 0.78;
      g.box(1.1, 0.05, 0.7, '#a8784a', x, y - 0.05, z); for (const [dx, dz] of [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]]) g.box(0.05, y - 0.05, 0.05, '#7a5230', x + dx, 0, z + dz);
      g.box(0.5, 0.025, 0.36, '#d8b880', x - 0.12, y, z - 0.08);                     // a tábua
      g.box(0.2, 0.09, 0.18, '#f2e4c0', x - 0.12, y + 0.025, z - 0.08); g.box(0.14, 0.03, 0.12, '#f6ead0', x - 0.12, y + 0.115, z - 0.08);   // a massa
      g.box(0.16, 0.24, 0.1, '#ece6d6', x + 0.38, y, z - 0.2); g.box(0.16, 0.04, 0.1, '#c8a46a', x + 0.38, y + 0.24, z - 0.2);   // a farinha
      g.box(0.24, 0.012, 0.34, '#6a3a1a', x + 0.3, y, z + 0.14); g.box(0.21, 0.008, 0.155, '#f4ecd8', x + 0.3, y + 0.012, z + 0.06); g.box(0.21, 0.008, 0.155, '#f4ecd8', x + 0.3, y + 0.012, z + 0.22);   // o caderno aberto
      gr.add(g.malha(api.MAT)); return gr;
    }
    function aventalEm(A, cor) { const g = G(); g.box(0.05, 0.62, 0.46, cor || '#2f6fd8', 0.17, 0.5, 0); g.box(0.04, 0.05, 0.56, '#f4f4ec', 0.18, 0.95, 0); const m = g.malha(api.MAT); A.m.corpo.add(m); A.avental = m; }
    function placaMesh(txt, fundo, cor, w, h) { const tex = api.guardar(api.texLetreiro(txt, fundo, cor, w, h)); return new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(w, h)), api.guardar(new THREE.MeshLambertMaterial({ map: tex }))); }

    // ================================================================ OS LUGARES dela
    function portaC() {
      const C = api.casaCarla ? api.casaCarla() : null; if (!C) return null; const s = C.porta ? C.porta.s : 1;
      return { C, s, dentro: { x: C.x, z: C.z - s * 0.9 }, porta: { x: C.x, z: C.z + s * 0.3 }, rua: { x: C.sx, z: C.sz + s * 0.9 }, atras: { x: C.x + 0.6, z: C.z + s * 0.5 } };
    }
    // a Carla’s Pizza: tudo medido a partir da porta (C.x, C.z) da casa, a frente para +z
    const BQ = 0.98;                                                         // a distância do banquinho ao meio da mesinha (as pernas de quem senta não se cruzam embaixo dela)
    const LJ = { balcao: { x0: 1.0, x1: 3.6, z0: 0.72, z1: 1.2, h: 1.0 }, carla: { x: 2.3, z: 0.45 }, forno: { x0: 4.05, x1: 5.05, z0: 0.02, z1: 0.95 }, mesas: [{ x: -0.6, z: 3.5 }, { x: 3.3, z: 3.7 }], postes: [-2.1, 5.6], zVaral: 2.35 };
    function cem() { const C = S().cemiterio; return C && C.TUMULOS ? C : null; }
    function tumuloPai() { const C = cem(); return C ? C.TUMULOS[TUMULO_PAI] : null; }
    function bancoPraca() { const B = (S().bancos || []).slice().sort((a, b) => Math.hypot(a.x - 16.3, a.z + 14.6) - Math.hypot(b.x - 16.3, b.z + 14.6))[0]; return B && B.lugares ? B : null; }   // o banco do lado leste da praça (o mais sossegado)
    function bancoDeque() { const D = api.DEQUE_OESTE, bx = D.x1 - 0.42, cz = (D.z0 + D.z1) / 2; return (S().assentos || []).filter((a) => Math.abs(a.x - bx) < 0.4 && Math.abs(a.z - cz) < 0.6).sort((a, b) => a.z - b.z); }
    const frente = (a, d) => ({ x: a.x + Math.cos(a.yaw) * d, z: a.z - Math.sin(a.yaw) * d });
    function spotFeira() {                                                   // um lugar de freguês na barraca da Dona Neide (reservado)
      const fe = S().feira, ev = fe && fe._P && fe._P.ev;
      if (M.lugarF && M.lugarF.ev === ev) return M.lugarF.q;
      soltarFeira(); if (!ev || !ev.spots) return null;
      const q = ev.spots.filter((x) => x.V && x.V.B && x.V.B.id === 'frutas').sort((a, b) => b.k - a.k).find((x) => !x.dono); if (!q) return null;
      q.dono = { estado: 'carla', carla: true }; M.lugarF = { ev, q: { x: q.x, z: q.z, yaw: Math.PI / 2 }, spot: q };
      return M.lugarF.q;
    }
    function soltarFeira() { const L = M.lugarF; if (!L) return; if (L.spot && L.spot.dono && L.spot.dono.carla) L.spot.dono = null; M.lugarF = null; }
    const PIER_X = -46.5;                                                     // onde ela senta no píer: na beira sul, no meio das tábuas
    function lugar(id) {
      const Pc = portaC(), PI = api.PIER, zM = (PI.z0 + PI.z1) / 2;
      if (id === 'casa') return Pc ? { x: Pc.dentro.x, z: Pc.dentro.z, casa: true } : null;
      if (id === 'pizzaria') { const P = (api.PORTAS || []).find((p) => p.nome === 'pizzaria') || { x: 1.2, z: 8.6 }; return { x: P.x, z: P.z - 0.5, dentro: { x: P.x, z: P.z + 2.2 }, porta: 'pizzaria' }; }
      if (id === 'pier') return { x: PIER_X, z: PI.z1 - 0.2, yaw: -Math.PI / 2, meio: { x: PIER_X, z: zM }, h: 0.47 };
      if (id === 'encPier') return { x: PI.x0 + 1.2, z: zM, meio: { x: PI.x0 + 1.4, z: zM } };
      if (id === 'cemiterio') { const T0 = tumuloPai(); return T0 ? { x: T0.fica.x, z: T0.fica.z, yaw: T0.yaw, T: T0 } : null; }
      if (id === 'praca' || id === 'encPraca') { const B = bancoPraca(); if (!B) return null; const a = B.lugares[0], f = frente(a, 0.72); return { x: f.x, z: f.z, a, B }; }
      if (id === 'deque' || id === 'encDeque') { const b = bancoDeque(), a = b[0]; return a ? { x: a.x - 0.75, z: a.z, a } : null; }
      if (id === 'feira') return { x: 12.0, z: -25.6, yaw: Math.PI / 2 };
      if (!Pc) return null;
      const C = Pc.C;
      if (id === 'loja') return { x: C.x + LJ.carla.x, z: C.z + LJ.carla.z, yaw: yawPara(0, Pc.s) };
      if (id === 'portaCena') return { x: C.x + 1.7, z: C.z + 1.45, yaw: yawPara(0, Pc.s) };
      if (id === 'inaug') return { x: C.x - 0.6, z: C.z + 1.3, yaw: yawPara(0, Pc.s) };
      return null;
    }
    const LUGAR_ENC = { pier: 'encPier', praca: 'encPraca', deque: 'encDeque', role: 'encPier' };
    const HORA_ENC = { pier: 18, praca: 19, deque: 19, role: 18 };

    // ================================================================ A AGENDA (a posição sai da hora; as caminhadas levam o tempo de verdade)
    //   O começo do dia depende de como terminou o anterior: saindo da pizzaria à meia-noite ela vai fumar no píer (insônia).
    function inicioDoDia(n) {
      const c = CA(), nv = nivel(), ontem = n - 1;
      if (c.convite20 && c.convite20.dia === n && !c.cena20) return { L: [['pizzaria', 0.1], ['pier', 2.3]], posTrab: true };   // a noite da cena dos 20
      if (nv === 'loja' || ontem < 1) return { L: [] };
      if (trabalhaNoDia(ontem)) {
        if (nv === 'triste') return { L: [['pizzaria', 0.1], ['pier', 2.7]], posTrab: true };
        if (nv === 'melhorando') return { L: [['pizzaria', 0.1], ['pier', 1.2]], posTrab: true };
        return { L: [['pizzaria', 0.1]], posTrab: true };
      }
      if (nv === 'triste') return { L: [['pier', 1.6]] };                     // a madrugada da folga: o píer de novo
      return { L: [] };
    }
    //   As horas já contam as caminhadas (a 1,8 m/s): casa–píer 0,3 h · casa–pizzaria 0,9 h · casa–praça 1,2 h · casa–deque 1,1 h ·
    //   casa–feira 1,2 h · casa–cemitério 2,8 h (o cemitério fica do outro lado da cidade).
    const SAI_ENC = { encPier: 17.4, encPraca: 17.6, encDeque: 17.7 };
    // (8.0.15) a Carla mora com o jogador na cidade grande e ganhou a pizzaria dela lá: não trabalha mais aqui (a Forno a Lenha fica com o Davi, o folguista)
    const presenteada = () => !!(api.parPresenteado && api.parPresenteado('carla'));
    function agendaDoDia(n) { const R = agendaDoDia0(n); if (presenteada()) { R.L = R.L.map(([l, h]) => [l === 'pizzaria' || l === 'loja' ? 'casa' : l, h]); R.posTrab = false; } return R; }
    function agendaDoDia0(n) {
      n = n == null ? dia() : n;
      const c = CA(), nv = nivel(), d = dsDe(n), I = inicioDoDia(n), L = I.L.slice(), R = { ini: 0, L, posTrab: !!I.posTrab };
      const E = c.encontro && !c.encontro.feito && c.encontro.dia === n ? c.encontro : null, lE = E ? LUGAR_ENC[E.lugar] || 'encPier' : null;
      const c40 = c.convite40 && c.convite40.dia === n && !c.cena40, c80 = c.convite80 && c.convite80.dia === n && !c.cena80, c100 = c.convite100 && c.convite100.dia === n && !c.cena100;
      // o fim de tarde da folga: o encontro (segunda) ou a cena dos 80 (terça) no lugar do de sempre
      const noite = (padrao) => { if (E) L.push(['casa', SAI_ENC[lE] || 17.4], [lE, E.hora + 2]); else if (c80) L.push(['casa', 17.0], ['portaCena', 19.6]); else for (const q of padrao) L.push(q); L.push(['casa', 24]); };
      if (c100) { L.push(['casa', 17.3], ['inaug', 20.0], ['casa', 24]); return R; }   // o domingo da inauguração
      if (nv === 'loja') {
        const fuma = !c.parou;
        if (lojaNoDia(n)) {
          if (d === 6) L.push(['casa', 8.0], ['feira', 10.0]);
          else if (fuma) L.push(['casa', 10.0], ['pier', 11.0]);
          else L.push(['casa', 8.6], ['deque', 10.8]);
          L.push(['casa', 16.85], ['loja', 22.0]); if (fuma) L.push(['pier', 22.8]); L.push(['casa', 24]);
          return R;
        }
        L.push(['casa', 7.4], ['cemiterio', 11.2], ['praca', 14.0], ['casa', 16.6]); noite([['pier', 18.6]]); return R;
      }
      if (trabalhaNoDia(n)) {
        if (nv === 'triste') L.push(['casa', 12.4], ['pier', 14.2], ['casa', 15.8]);
        else if (nv === 'melhorando') L.push(['casa', 10.4], ['praca', 13.0], ['casa', 15.8]);
        else L.push(['casa', 8.3], d === 6 ? ['feira', 10.8] : ['deque', 10.8], ['casa', 12.0], ['praca', 14.4], ['casa', 15.8]);
        L.push(['pizzaria', 24]); return R;
      }
      // a folga (segunda e terça; e os dias entre pedir as contas e a inauguração)
      if (nv === 'triste') { L.push(['casa', c40 ? 7.4 : 8.4], ['cemiterio', 12.6], ['casa', 15.6]); noite([['pier', 17.8], ['casa', 22.6], ['pier', 24]]); if (!E && !c80) L.pop(); return R; }
      if (nv === 'melhorando') { L.push(['casa', c40 ? 7.4 : 8.0], ['cemiterio', 11.6], ['praca', 13.8], ['casa', 15.0]); noite([['pier', 17.8]]); return R; }
      L.push(['casa', 7.4], ['cemiterio', 11.2], ['praca', 14.0], ['casa', 16.6]); noite([['pier', 18.6]]); return R;
    }
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b), Pc = portaC(); if (!A0 || !B0 || !S().rede || !Pc) return null;   // (sem guardar: o cemitério / a rede podem chegar depois)
      const C = cem(); if ((a === 'cemiterio' || b === 'cemiterio') && !C) return null;
      const PI = api.PIER, basePier = { x: PI.x1 + 1.1, z: (PI.z0 + PI.z1) / 2 }, noPier = (id) => id === 'pier' || id === 'encPier';
      const emCasa = (id) => id === 'casa' || id === 'loja' || id === 'portaCena' || id === 'inaug';
      const fora = (id, L0) => emCasa(id) ? Pc.rua : id === 'cemiterio' ? C.RUA : noPier(id) ? basePier : { x: L0.x, z: L0.z };
      const de = fora(a, A0), para = fora(b, B0);
      let pts = [];
      if (a === 'casa') pts.push(Pc.dentro, Pc.porta);
      else if (a === 'loja') pts.push({ x: A0.x, z: A0.z }, Pc.atras, Pc.porta);
      else if (A0.dentro) pts.push(A0.dentro, { x: A0.x, z: A0.z });
      else if (a === 'cemiterio') { pts.push(...C.caminhoDentro(A0.T).map((p) => ({ x: p.x, z: p.z })).reverse(), C.FORA); }
      else if (noPier(a)) pts.push({ x: A0.x, z: A0.z }, A0.meio);
      else pts.push({ x: A0.x, z: A0.z });
      pts.push({ x: de.x, z: de.z });
      if (!(emCasa(a) && emCasa(b))) {
        const at = atalho(de, para);
        if (at) pts = pts.concat(at);
        else try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
        pts.push({ x: para.x, z: para.z });
      }
      if (b === 'casa') pts.push(Pc.porta, Pc.dentro);
      else if (b === 'loja') pts.push(Pc.porta, Pc.atras, { x: B0.x, z: B0.z });
      else if (B0.dentro) pts.push({ x: B0.x, z: B0.z }, B0.dentro);
      else if (b === 'cemiterio') { pts.push(C.FORA); pts.push(...C.caminhoDentro(B0.T).map((p) => ({ x: p.x, z: p.z }))); }
      else if (noPier(b)) pts.push(B0.meio, { x: B0.x, z: B0.z });
      else pts.push({ x: B0.x, z: B0.z });
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL_C));
    }
    // um trecho reto sem parede, cerca nem lago no meio (com folga) · o atalho: reto, em L ou pela grade da cidade (o mesmo do João)
    function segLivre(a, b) {
      const L = colCidade() || [], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5));
      for (let i = 0; i <= n; i++) {
        const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
        for (const c of L) if (x > c.x0 - 0.45 && x < c.x1 + 0.45 && z > c.z0 - 0.45 && z < c.z1 + 0.45) return false;
        if (api.dentroLago && api.dentroLago(x, z, 1.2)) return false;
      }
      return true;
    }
    function grade() {
      if (M.grade) return M.grade;
      const X0 = -120, Z0 = -76, W = 240, H = 152, b = new Uint8Array(W * H);
      for (const c of colCidade() || []) for (let i = Math.max(0, Math.floor(c.x0 - 0.6 - X0)); i <= Math.min(W - 1, Math.floor(c.x1 + 0.6 - X0)); i++) for (let k = Math.max(0, Math.floor(c.z0 - 0.6 - Z0)); k <= Math.min(H - 1, Math.floor(c.z1 + 0.6 - Z0)); k++) b[k * W + i] = 1;
      if (api.dentroLago) for (let i = 0; i < W; i++) for (let k = 0; k < H; k++) if (api.dentroLago(X0 + i + 0.5, Z0 + k + 0.5, 1.4)) b[k * W + i] = 1;
      return (M.grade = { X0, Z0, W, H, b });
    }
    function atalho(de, para) {
      if (segLivre(de, para)) return [];
      for (const m of [{ x: de.x, z: para.z }, { x: para.x, z: de.z }]) if (segLivre(de, m) && segLivre(m, para)) return [m];
      const Gd = grade(), cel = (p) => { const i = Math.floor(p.x - Gd.X0), k = Math.floor(p.z - Gd.Z0); return (i < 0 || k < 0 || i >= Gd.W || k >= Gd.H) ? -1 : k * Gd.W + i; };
      const livre = (c) => c >= 0 && !Gd.b[c];
      const perto = (c0) => { if (livre(c0)) return c0; const i0 = c0 % Gd.W, k0 = Math.floor(c0 / Gd.W); for (let r = 1; r < 4; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < Gd.W && k < Gd.H && livre(k * Gd.W + i)) return k * Gd.W + i; } return -1; };
      const a = perto(cel(de)), z = perto(cel(para)); if (a < 0 || z < 0) return null;
      const ant = new Int32Array(Gd.W * Gd.H).fill(-1), fila = new Int32Array(Gd.W * Gd.H); let ini = 0, fim = 0; fila[fim++] = a; ant[a] = a;
      while (ini < fim) {
        const c = fila[ini++]; if (c === z) break; const i = c % Gd.W, k = Math.floor(c / Gd.W);
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= Gd.W || nk >= Gd.H) continue; const n = nk * Gd.W + ni;
          if (ant[n] >= 0 || Gd.b[n]) continue; if (di && dk && (Gd.b[k * Gd.W + ni] || Gd.b[nk * Gd.W + i])) continue;
          ant[n] = c; fila[fim++] = n;
        }
      }
      if (ant[z] < 0) return null;
      const cm = []; for (let c = z; c !== a; c = ant[c]) cm.push({ x: Gd.X0 + (c % Gd.W) + 0.5, z: Gd.Z0 + Math.floor(c / Gd.W) + 0.5 }); cm.reverse();
      const out = []; let p0 = de, i = 0;
      while (i < cm.length) { let j = cm.length - 1; while (j > i && !segLivre(p0, cm[j])) j--; out.push(cm[j]); p0 = cm[j]; i = j + 1; }
      return out;
    }
    function zerarRotas() { M.rotas = {}; M.grade = null; M.eCache = null; }
    // o estado agora: { onde: 'fora' | 'casa' | 'pizzaria' | 'anda' | <lugar>, ... }
    function estado(h) {
      const n = dia(); h = h == null ? dd().hora : h;
      const Ag = agendaDoDia(n), pt = Ag.posTrab; let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i];
        if (i > 0) { const ant = Ag.L[i - 1][0]; if (ant !== id) { const R = rotaEntre(ant, id), dur = R ? R.dur : 0; if (h < t + dur) return { onde: 'anda', R, k: dur ? (h - t) / dur : 1, de: ant, para: id, pt }; t += dur; } }
        const fim = Math.max(ate, t + 0.25);
        if (h < fim) return { onde: id, desde: t, ate: fim, i, pt };
        t = fim;
      }
      return { onde: 'casa', pt };
    }
    function estadoAgora() { const k = dia() + ':' + dd().hora; if (!M.eCache || M.eCache.k !== k) M.eCache = { k, e: estado() }; return M.eCache.e; }
    function roupaDe(e) {
      const c = CA(), h = dd().hora, E = c.encontro;
      if (E && !E.feito && E.dia === dia() && h >= E.hora - 1.0 && h < E.hora + 2.2) return 'encontro';
      const o = e.onde === 'anda' ? (e.para === 'casa' ? e.de : e.para) : e.onde;
      if (o === 'pizzaria' || (e.pt && h < 3.5)) return 'trabalho';
      if (o === 'loja' || o === 'inaug') return 'loja';
      const nv = nivel(); return nv === 'triste' ? 'moletom' : nv === 'melhorando' ? 'dia' : 'alegre';
    }

    // ================================================================ o boneco dela
    function ator(roupa, cena) {
      const chave = roupa + (azulHoje() ? ':azul' : '');
      if (M.A && M.roupa === chave) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { largar(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const R = ROUPAS[roupa] || ROUPAS.moletom, A = api.criarNPCFixo(apCarla(azulHoje()), true, R[0], R[1]);
      if (roupa === 'loja') aventalEm(A);
      A.tipo = 'carlaFds'; A.rotina = true; A.vel = VEL_C; A.off = Math.random() * 6; M.A = A; M.roupa = chave; api.sumirV(A); A.ondeAtual = null;
      return A;
    }
    // larga tudo o que estava fazendo (props, assento, pose, a vaga da feira)
    function largar(A) {
      if (!A) return;
      for (const k of ['cig', 'buque', 'caderno', 'maco', 'sacola', 'mesaM']) { if (A[k]) soltar(A[k]); A[k] = null; }
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      soltarFeira();
      A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null; A.abaixaK = 0; A.puxa = 0; A.solta = false;
      if (A.m && A.m.corpo) { A.m.corpo.rotation.y = 0; A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; if (A.y0c != null) A.m.corpo.position.y = A.y0c; }
      if (A.m) { for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); } if (A.m.pernaE) { A.m.pernaE.rotation.z = A.m.pernaD.rotation.z = 0; usarJoelhos(A.m, 0, 0); } if (A.m.cabecaLigada) usarCabeca(A.m, 0); }
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } }

    // ---- as poses (por cima do poseAtor)
    // fumando (o do bar.js): o braço esquerdo cruzado, a mão direita vai à boca a cada 7 s; o cigarro gira para ficar quase deitado
    function bracosFuma(A, m) {
      const t = A.tF = (A.tF || 0) + 1 / 60, ciclo = (t + (A.off || 0)) % 7, puxa = ciclo < 1.3 ? Math.sin(ciclo / 1.3 * Math.PI) : 0;
      m.bracoE.rotation.z = 0.5; m.bracoE.rotation.x = -0.32; usarCotovelo(m.bracoE, 0, 1.55);
      const sz = 0.55 + puxa * 0.72, cz = 1.3 + puxa * 0.42;
      m.bracoD.rotation.z = sz; m.bracoD.rotation.x = 0.35 + puxa * 0.1; usarCotovelo(m.bracoD, 0, cz);
      if (A.cig) A.cig.rotation.z = -(sz + cz) + 0.35;
      A.puxa = puxa; A.solta = ciclo > 1.4 && ciclo < 2.6;
      if (m.cabecaLigada) usarCabeca(m, puxa > 0.5 ? 0.05 : -0.12);
    }
    // sentada na beira do píer: as pernas para fora (quase paradas)
    function pernasPier(A, m, bal) { const s = Math.sin((A.tP = (A.tP || 0) + 1 / 60) * 1.1 + (A.fase || 0)) * (bal || 0.06); m.pernaE.rotation.z = m.pernaD.rotation.z = 1.5; usarJoelhos(m, -0.95 + s, -0.95 - s); }
    function poseFumaPier(A, m) { pernasPier(A, m); bracosFuma(A, m); }
    function posePierOlha(A, m) { pernasPier(A, m, 0.16); for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = -0.32; b.rotation.x = s * 0.32; usarCotovelo(b, 0, 0.25); } if (m.cabecaLigada) usarCabeca(m, 0.06); }   // as mãos apoiadas nas tábuas, um pouco para trás
    // sentada no banco: os antebraços nos joelhos e a cabeça baixa (triste) · com o caderno do pai no colo (melhor)
    function poseSentaTriste(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.78; b.rotation.x = s * 0.1; usarCotovelo(b, 0, 0.55); } if (m.cabecaLigada) usarCabeca(m, -0.34); }
    function poseCaderno(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.5; b.rotation.x = s * 0.2; usarCotovelo(b, 0, 0.9); } if (m.cabecaLigada) usarCabeca(m, -0.3); }
    function poseDeque(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.42; b.rotation.x = s * 0.06; usarCotovelo(b, 0, 0.8); } if (m.cabecaLigada) usarCabeca(m, 0.1); }
    // as mãos no bolso do moletom, a cabeça baixa (o túmulo, triste)
    function poseBolso(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.1; b.rotation.x = s * 0.62; usarCotovelo(b, 0, 1.2); } if (m.cabecaLigada) usarCabeca(m, -0.3); }
    // agachada no pé do túmulo (a conta do cemiterio.js: a coxa a th rad para a frente, a canela para trás e o pé embaixo do quadril)
    function poseAgacha(A, m) {
      const k = A.abaixaK == null ? 1 : A.abaixaK, th = 1.3 * k, ph = Math.asin(Math.min(0.95, 0.28 * Math.sin(th) / 0.435)), desce = 0.715 - (0.28 * Math.cos(th) + 0.435 * Math.cos(ph));
      if (A.y0c == null) A.y0c = m.corpo.position.y;
      m.corpo.position.y = A.y0c - desce;
      m.pernaE.rotation.z = m.pernaD.rotation.z = th; usarJoelhos(m, -(th + ph), -(th + ph));
      m.bracoD.rotation.z = 0.25 + 0.75 * k; m.bracoD.rotation.x = 0.1 * k; usarCotovelo(m.bracoD, 0, 0.35 * k);
      m.bracoE.rotation.z = 0.35 * k; usarCotovelo(m.bracoE, 0, 0.6 * k);
      if (m.cabecaLigada) usarCabeca(m, -0.28 * k);
    }
    function soltarAgacha(A) { const m = A.m; if (!m) return; if (A.y0c != null) m.corpo.position.y = A.y0c; m.pernaE.rotation.z = m.pernaD.rotation.z = 0; usarJoelhos(m, 0, 0); usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); }
    // abrindo a massa (na mesinha / no balcão): as duas mãos na tábua, empurrando
    function poseMassa(A, m) { const t = A.tM = (A.tM || 0) + 1 / 60, s = Math.sin(t * 4.2); for (const [b, sg] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.82 + s * 0.08; b.rotation.x = sg * 0.2; usarCotovelo(b, 0, 0.62 - s * 0.12); } if (m.cabecaLigada) usarCabeca(m, -0.28); }
    function poseComeFatia(A, m) { const t = A.tC = (A.tC || 0) + 1 / 60, k = 0.75 + 0.25 * Math.sin(t * 3); m.bracoE.rotation.z = 1.05 * k + 0.25; m.bracoE.rotation.x = -0.25; usarCotovelo(m.bracoE, 0, 1.55 * k); m.bracoD.rotation.z = 0.45; m.bracoD.rotation.x = 0.1; usarCotovelo(m.bracoD, 0, 0.8); }   // a mão do lado da câmera leva a fatia à boca
    function poseColo(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.42; b.rotation.x = s * 0.06; usarCotovelo(b, 0, 0.8); } }   // as mãos no colo, os braços colados no corpo
    function poseBuque(A, m) { m.bracoD.rotation.z = 0.7; m.bracoD.rotation.x = 0.12; usarCotovelo(m.bracoD, 0, 0.95); }
    function poseSacola(A, m) { m.bracoE.rotation.z = 0.05; m.bracoE.rotation.x = 0.16; usarCotovelo(m.bracoE, 0, 0.12); }
    function sacolaMesh() { const g = G(); g.box(0.26, 0.28, 0.14, '#f4f4ec', 0, 0.1, 0); g.box(0.08, 0.06, 0.06, '#c8352b', -0.05, 0.38, 0.0); g.box(0.07, 0.06, 0.06, '#c8352b', 0.06, 0.38, 0.02); g.box(0.04, 0.08, 0.04, '#3f8a3a', 0.0, 0.38, -0.03); return naMao(g, 0.28, 0.03); }

    // ---- a FUMAÇA (sprites que sobem, crescem e somem) e a brasa
    let texFumo = null;
    function soltarFumaca(A, baforada) {
      const s = S(); if (!s || !A || !A.m) return;
      if (!texFumo) { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(220,220,225,0.9)'); gr.addColorStop(1, 'rgba(220,220,225,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); texFumo = new THREE.CanvasTexture(cv); }
      const v = new THREE.Vector3();
      if (baforada) { A.m.raiz.updateMatrixWorld(true); A.m.corpo.localToWorld(v.set(0.4, 1.62, 0)); }
      else if (A.cig) { const b = A.cig.userData.brasa; b.updateMatrixWorld(true); b.getWorldPosition(v); v.y += 0.03; } else return;
      s.grupo.worldToLocal(v);
      for (let k = 0; k < (baforada ? 4 : 1); k++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFumo, transparent: true, depthWrite: false, opacity: baforada ? 0.45 : 0.28 }));
        sp.position.copy(v); sp.position.x += rnd(-0.04, 0.04); sp.scale.setScalar(baforada ? 0.16 : 0.07); s.grupo.add(sp);
        const fx = baforada ? Math.cos(A.yaw) * 0.22 : 0, fz = baforada ? -Math.sin(A.yaw) * 0.22 : 0;
        M.fumaca.push({ sp, t: 0, dur: baforada ? rnd(2.0, 3.0) : rnd(1.5, 2.2), vx: fx + rnd(-0.05, 0.05), vz: fz + rnd(-0.05, 0.05), vy: rnd(0.16, 0.28), cresce: baforada ? 0.45 : 0.2, op: sp.material.opacity });
      }
    }
    function tickFumaca(dt) {
      for (const F of M.fumaca) { F.t += dt; const u = F.t / F.dur; F.sp.position.x += F.vx * dt; F.sp.position.z += F.vz * dt; F.sp.position.y += F.vy * dt; F.vx *= 0.97; F.vz *= 0.97; F.sp.scale.setScalar(F.sp.scale.x + F.cresce * dt); F.sp.material.opacity = F.op * (1 - u); }
      const fora = M.fumaca.filter((F) => F.t >= F.dur); for (const F of fora) { if (F.sp.parent) F.sp.parent.remove(F.sp); F.sp.material.dispose(); }
      if (fora.length) M.fumaca = M.fumaca.filter((F) => F.t < F.dur);
    }
    function tickCigarro(A, dt) {
      if (!A || !A.cig || A.oculto) return;
      const b = A.cig.userData.brasa; if (b) b.material.color.setRGB(0.78 + (A.puxa || 0) * 0.22, 0.25 + (A.puxa || 0) * 0.3, 0.1);
      const J = S().jog; if (Math.hypot(J.x - A.x, J.z - A.z) > 30) return;
      if (A.solta && !A.soltou) { A.soltou = true; soltarFumaca(A, true); } else if (!A.solta) A.soltou = false;
      A.tf = (A.tf || 0) - dt; if (A.tf <= 0) { A.tf = 0.75; soltarFumaca(A, false); }
    }
    function darCigarro(A) { if (!A.cig) A.cig = naPonta(A, 'D', cigMesh()); }

    // ================================================================ O QUE MUDA NA RUA: a Carla’s Pizza, as flores no túmulo
    function montarLoja() {
      const Pc = portaC(); if (!Pc) return null;
      const C = Pc.C, ox = C.x, oz = C.z, gr = new THREE.Group(), g = G(), B = LJ.balcao, F = LJ.forno;
      // o balcão de madeira (com o tampo claro) e o vidrinho das pizzas
      g.box(B.x1 - B.x0, B.h - 0.06, B.z1 - B.z0, '#8a5a32', ox + (B.x0 + B.x1) / 2, 0, oz + (B.z0 + B.z1) / 2);
      g.box(B.x1 - B.x0 + 0.1, 0.06, B.z1 - B.z0 + 0.12, '#e8d6b0', ox + (B.x0 + B.x1) / 2, B.h - 0.06, oz + (B.z0 + B.z1) / 2);
      for (let i = 0; i < 4; i++) g.box(0.04, B.h - 0.2, 0.02, '#6a4224', ox + B.x0 + 0.3 + i * 0.66, 0.08, oz + B.z1 + 0.005);
      g.box(0.7, 0.3, 0.36, '#cfe6ee', ox + B.x0 + 0.55, B.h, oz + (B.z0 + B.z1) / 2); g.box(0.6, 0.04, 0.3, '#e8a030', ox + B.x0 + 0.55, B.h + 0.03, oz + (B.z0 + B.z1) / 2);
      // o forninho de tijolo (a boca virada para a rua) e a lenha do lado
      const fx = ox + (F.x0 + F.x1) / 2, fz = oz + (F.z0 + F.z1) / 2;
      g.box(F.x1 - F.x0, 0.8, F.z1 - F.z0, '#b0562e', fx, 0, fz); g.box(F.x1 - F.x0 - 0.12, 0.3, F.z1 - F.z0 - 0.12, '#a84a26', fx, 0.8, fz); g.box(F.x1 - F.x0 - 0.36, 0.18, F.z1 - F.z0 - 0.36, '#9a4220', fx, 1.1, fz);
      g.box(0.12, 0.5, 0.12, '#5a5450', fx + 0.25, 1.1, fz - 0.15);
      g.box(0.42, 0.26, 0.02, '#1c1010', fx, 0.38, oz + F.z1 + 0.005); g.box(0.36, 0.06, 0.02, '#e8742a', fx, 0.4, oz + F.z1 + 0.01);
      for (let i = 0; i < 3; i++) g.box(0.5, 0.09, 0.09, '#7a5230', fx, i * 0.09, oz + F.z1 + 0.25 + (i % 2) * 0.04);
      // as duas mesinhas com os banquinhos e a toalha xadrez
      for (const T0 of LJ.mesas) {
        const tx = ox + T0.x, tz = oz + T0.z;
        g.box(0.08, 0.72, 0.08, '#5a3a22', tx, 0, tz); g.box(0.5, 0.04, 0.5, '#5a3a22', tx, 0, tz);
        g.box(0.74, 0.04, 0.74, '#f4f4ec', tx, 0.72, tz); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) g.box(0.24, 0.005, 0.24, '#2f6fd8', tx - 0.245 + i * 0.245, 0.76, tz - 0.245 + j * 0.245);
        for (const sx of [-1, 1]) { g.box(0.34, 0.46, 0.34, '#2f6fd8', tx + sx * BQ, 0, tz); g.box(0.36, 0.05, 0.36, '#245ab8', tx + sx * BQ, 0.46, tz); }
      }
      // o toldo listrado (azul e branco) em cima da porta e do balcão
      const tx0 = ox - 1.0, tx1 = ox + 5.1, ty = 2.55;
      for (let i = 0, x = tx0; x < tx1 - 0.01; i++, x += 0.5) { const ww = Math.min(0.5, tx1 - x), cor = i % 2 ? '#f4f4ec' : '#2f6fd8'; g.box(ww, 0.07, 1.4, cor, x + ww / 2, ty, oz + 0.72); g.box(ww, 0.22, 0.04, cor, x + ww / 2, ty - 0.2, oz + 1.42); }
      for (const xx of [tx0 + 0.05, tx1 - 0.05]) g.box(0.06, ty, 0.06, '#c9ced4', xx, 0, oz + 1.38);
      g.box(3.16, 0.66, 0.05, '#2a2a2e', ox + 2.0, 2.62, oz + 1.33); g.box(0.05, 0.12, 0.05, '#2a2a2e', ox + 0.6, 2.62, oz + 1.33);
      // o varal de luzinhas entre os dois postes (por cima das mesas)
      for (const px of LJ.postes) g.box(0.1, 2.6, 0.1, '#6a4a2a', ox + px, 0, oz + LJ.zVaral);
      const lx0 = ox + LJ.postes[0], lx1 = ox + LJ.postes[1];
      for (let x = lx0 + 0.2; x < lx1 - 0.1; x += 0.25) g.box(0.25, 0.012, 0.012, '#2a2a2a', x + 0.125, 2.45 - 0.18 * Math.sin((x - lx0) / (lx1 - lx0) * Math.PI), oz + LJ.zVaral);
      // o cavalete do cardápio e o vaso de manjericão
      g.box(0.05, 1.1, 0.05, '#7a4a2a', ox - 1.55, 0, oz + 1.6); g.box(0.05, 1.1, 0.05, '#7a4a2a', ox - 1.05, 0, oz + 1.6);
      g.box(0.36, 0.3, 0.36, '#b0562e', ox + 5.6, 0, oz + 0.5); g.box(0.42, 0.3, 0.42, '#3f8a3a', ox + 5.6, 0.3, oz + 0.5);
      gr.add(g.malha(api.MAT));
      // as lâmpadas do varal (acesas)
      const gl = G(); for (let x = lx0 + 0.32; x < lx1 - 0.1; x += 0.5) gl.box(0.07, 0.09, 0.07, '#fff0a0', x, 2.36 - 0.18 * Math.sin((x - lx0) / (lx1 - lx0) * Math.PI), oz + LJ.zVaral);
      const mb = gl.malha(new THREE.MeshBasicMaterial({ vertexColors: true })); gr.add(mb);
      // a placa, o cardápio do cavalete e a plaquinha do horário
      const pl = placaMesh('CARLA’S PIZZA', '#1c2a4a', '#f2c230', 3.0, 0.58); pl.position.set(ox + 2.0, 2.62 + 0.33, oz + 1.37); gr.add(pl);   // a placa em pé em cima da frente do toldo
      const cv = placaMesh(T(X('MASSA DO SEU ÂNGELO', 'MR. ÂNGELO’S DOUGH', 'MASA DE DON ÂNGELO', 'IMPASTO DEL SIGNOR ÂNGELO', 'PÂTE DE M. ÂNGELO')), '#2a2a2a', '#f4f4ec', 0.62, 0.72); cv.position.set(ox - 1.3, 0.78, oz + 1.64); gr.add(cv);
      const hr = placaMesh(T(X('QUA-DOM · 17H-22H', 'WED-SUN · 5-10 PM', 'MIÉ-DOM · 17-22H', 'MER-DOM · 17-22', 'MER-DIM · 17H-22H')), '#f4f4ec', '#1c2a4a', 0.9, 0.22); hr.position.set(ox + 2.3, B.h - 0.3, oz + B.z1 + 0.012); gr.add(hr);
      for (const o of [pl, cv, hr]) o.rotation.y = 0;
      grupoCidade().add(gr);
      const L = colCidade(), cols = [];
      cols.push(addCol(L, { x0: ox + B.x0, x1: ox + B.x1, z0: oz + B.z0, z1: oz + B.z1 }), addCol(L, { x0: ox + F.x0, x1: ox + F.x1, z0: oz + F.z0, z1: oz + F.z1 + 0.4 }));
      for (const T0 of LJ.mesas) cols.push(addCol(L, { x0: ox + T0.x - BQ - 0.2, x1: ox + T0.x + BQ + 0.2, z0: oz + T0.z - 0.4, z1: oz + T0.z + 0.4 }));
      for (const px of LJ.postes) cols.push(addCol(L, { x0: ox + px - 0.1, x1: ox + px + 0.1, z0: oz + LJ.zVaral - 0.1, z1: oz + LJ.zVaral + 0.1 }));
      cols.push(addCol(L, { x0: ox - 1.62, x1: ox - 0.98, z0: oz + 1.5, z1: oz + 1.7 }), addCol(L, { x0: ox + 5.35, x1: ox + 5.85, z0: oz + 0.25, z1: oz + 0.75 }));
      return { g: gr, cols };
    }
    function addCol(L, b) { L.push(b); return b; }
    function tirarCols(cols) { const L = colCidade(); for (const b of cols || []) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); } }
    function montarFlor() { const T0 = tumuloPai(); if (!T0) return null; const m = buqueChao(); m.position.set(T0.x - 0.05, 0.31, T0.z - T0.cab * 0.55); m.rotation.y = T0.cab > 0 ? Math.PI / 2 + 0.3 : -Math.PI / 2 + 0.3; grupoCidade().add(m); return m; }
    function visuais() {
      const c = CA(), V = M.vis;
      const quer = { loja: !!c.loja || M.fachadaCena, flor: !!c.florDia && dia() - c.florDia < 7 && !!cem() };
      if (quer.loja !== !!V.loja) { if (V.loja) { soltar(V.loja.g); tirarCols(V.loja.cols); V.loja = null; } else V.loja = montarLoja(); zerarRotas(); }
      if (quer.flor !== !!V.flor) { if (V.flor) { soltar(V.flor); V.flor = null; } else V.flor = montarFlor(); }
    }

    // ================================================================ todo quadro
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      try { visuais(); } catch (e) { if (!M.erroVis) { M.erroVis = true; console.warn('[Carla] visuais:', e); } }
      tickFumaca(dt); tickCigarro(M.A, dt);
      if (M.cena) { esconderZona(); return; }
      M.tAg -= dt; if (M.tAg <= 0) { M.tAg = 1; checarCompromissos(); checarAzul(); }
      if (s.dentro) { if (M.A) M.A.andando = false; return; }
      const e = api.fut().ligou ? estadoAgora() : { onde: 'fora' };
      if (e.onde === 'fora' || e.onde === 'casa' || e.onde === 'pizzaria') { some(); return; }
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? 'anda' : e.onde === 'encPier' ? 'pier' : e.onde === 'encPraca' ? 'praca' : e.onde === 'encDeque' ? 'deque' : e.onde;
      if (A.fala) { A.andando = false; return; }
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); chao(A); }
      const nv = nivel(), c = CA(), J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 3.2;
      if (e.onde === 'anda') {
        if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL_C, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa; A.vel = VEL_C;
        if (e.para === 'praca') { const Lp = lugar('praca'); if (Lp && Lp.a && !Lp.a.ocupado) Lp.a.ocupado = A; A.assentoUsado = Lp && Lp.a && Lp.a.ocupado === A ? Lp.a : A.assentoUsado; }   // o banco fica guardado para ela
        if (e.para === 'cemiterio' && nv !== 'triste' && c.florDia !== dia() && !A.buque) { A.buque = naPonta(A, 'D', buqueMesh()); A.poseFn = poseBuque; }
        if (e.de === 'feira' && !A.sacola) { A.sacola = naPonta(A, 'E', sacolaMesh()); A.poseFn = poseSacola; }
        const Pc = portaC(); if (Pc && Math.hypot(A.x - Pc.porta.x, A.z - Pc.porta.z) < 2.0) { try { api.portaCasa(Pc.C, 1.2); } catch (er) { /* sem porta */ } }
        const ini = lugar(e.de), fim = lugar(e.para);
        for (const L0 of [ini, fim]) if (L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 2.2) { try { api.abrirPorta(L0.porta, 1.0); } catch (er) { /* nada */ } }
        if ((Pc && Math.hypot(A.x - Pc.dentro.x, A.z - Pc.dentro.z) < 0.45) || (fim && fim.dentro && Math.hypot(A.x - fim.dentro.x, A.z - fim.dentro.z) < 0.45) || (ini && ini.dentro && e.k < 0.02 && Math.hypot(A.x - ini.dentro.x, A.z - ini.dentro.z) < 0.45)) some();
        return;
      }
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      const olhaJog = (yaw0) => (perto ? yawPara(J.x - A.x, J.z - A.z) : yaw0);
      if (e.onde === 'pier') {                                           // sentada na beira do píer (fumando, se ainda fuma)
        if (!A.sentado) { sentarEm(A, L0.x, L0.z, L0.yaw, L0.h); A.chao = true; }
        if (!c.parou) { darCigarro(A); A.poseFn = poseFumaPier; } else A.poseFn = posePierOlha;
        return;
      }
      if (e.onde === 'encPier') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(Math.PI); return; }
      if (e.onde === 'praca' || e.onde === 'encPraca' || e.onde === 'deque' || e.onde === 'encDeque') {
        let a = L0.a; if (a && a.ocupado && a.ocupado !== A && L0.B) a = L0.B.lugares.find((q) => !q.ocupado || q.ocupado === A) || a;   // o outro lugar do banco
        if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; return; } a.ocupado = null; sentarA(A, a); A.assentoUsado = a; }
        if (e.onde === 'praca') { if (nv === 'triste') A.poseFn = poseSentaTriste; else { if (!A.caderno) { A.caderno = cadernoMesh(); A.caderno.position.set(0.28, 0.8, 0); A.caderno.rotation.z = 0.15; A.m.corpo.add(A.caderno); } A.caderno.visible = !perto; A.poseFn = perto ? null : poseCaderno; } }
        else A.poseFn = e.onde === 'deque' ? poseDeque : null;
        return;
      }
      if (e.onde === 'cemiterio') {
        A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = L0.yaw;
        const t = dd().hora - (e.desde || 0), flor = nv !== 'triste';
        if (flor && c.florDia !== dia() && t < 0.14) { if (!A.buque) A.buque = naPonta(A, 'D', buqueMesh()); A.abaixaK = clamp((t - 0.03) / 0.03, 0, 1); A.poseFn = t > 0.03 ? poseAgacha : poseBuque; }
        else { if (flor && c.florDia !== dia()) { c.florDia = dia(); gravar(); } if (A.buque) { soltar(A.buque); A.buque = null; } if (A.poseFn === poseAgacha) soltarAgacha(A); A.poseFn = nv === 'triste' ? poseBolso : null; }
        return;
      }
      if (e.onde === 'feira') {
        const q = spotFeira() || L0; A.x = q.x; A.z = q.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(Math.PI / 2);
        if (!A.sacola && dd().hora - (e.desde || 0) > 0.3) { A.sacola = naPonta(A, 'E', sacolaMesh()); A.poseFn = poseSacola; }
        return;
      }
      if (e.onde === 'loja') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseMassa; return; }
      if (e.onde === 'portaCena') {
        A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = L0.yaw;
        if (!A.mesaM) { const Pc = portaC(); A.mesaM = mesaMassa(Pc.C.x + 1.7, Pc.C.z + 2.1); grupoCidade().add(A.mesaM); }
        A.poseFn = perto ? null : poseMassa; return;
      }
      if (e.onde === 'inaug') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = null; return; }
    }

    // ================================================================ CONVERSAR (e a Carla’s Pizza)
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return;
      alvosLoja(v);
      const A = M.A, c = CA(), hoje = dia(), h = dd().hora;
      if (!A || A.oculto || A.fala || A.ctx === 'loja') return;
      const E = c.encontro && !c.encontro.feito && c.encontro.dia === hoje ? c.encontro : null;
      const encAgora = E && h >= E.hora - 0.25 && h < E.hora + 1.5 && A.ondeAtual === (LUGAR_ENC[E.lugar] || 'encPier');
      const yA = A.sentado ? 2.0 : 2.7, conv = (k, ck) => c[k] && c[k].dia === hoje && !c[ck];
      if (encAgora) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: () => encontro(E), y: yA, pri: true });
      else if (A.ctx === 'pier' && conv('convite20', 'cena20') && h >= 0.2 && h < 2.3) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena20, y: yA, pri: true });
      else if (A.ctx === 'cemiterio' && conv('convite40', 'cena40') && h >= 10.2) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena40, y: yA, pri: true });
      else if (A.ctx === 'portaCena' && conv('convite80', 'cena80') && h >= 17.7) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena80, y: yA, pri: true });
      else if (A.ctx === 'inaug' && conv('convite100', 'cena100') && h >= 17.7) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena100, y: yA, pri: true });
      else v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar(A.ctx || 'anda', A), y: yA, pri: true });
    }
    function alvosLoja(v) {
      const c = CA(), Pc = portaC(); if (!c.loja || !Pc) return;
      const C = Pc.C, bx = C.x + (LJ.balcao.x0 + LJ.balcao.x1) / 2, bz = C.z + LJ.balcao.z1 + 0.55, A = M.A;
      if (A && !A.oculto && !A.fala && A.ctx === 'loja') {
        if (lojaAberta()) v.push({ x: bx, z: bz, r: 1.7, txt: T(TX.comprar), fn: comprarPizza, y: 2.3, pri: true });
        v.push({ x: A.x, z: A.z + 1.0, r: 2.3, txt: T(TX.falar), fn: () => conversar('loja', A), y: 2.7 });
      } else v.push({ x: bx, z: bz, r: 1.5, txt: T(TX.fechada), fn: async () => {}, y: 2.3 });
    }
    const namoraLucia = () => !!(api.namorandoLucia && api.namorandoLucia()), namoraJulia = () => !!(api.namorandoJulia && api.namorandoJulia()), namoraCadu = () => !!(api.namorandoCadu && api.namorandoCadu());   // (7.6.19) o Cadu
    async function conversar(ctx, A) {
      const s = S(), d = dd(), J = s.jog, c = CA();
      registrarFala(A); A.fala = true; A.andando = false;
      if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (A.poseFn === poseMassa || A.poseFn === poseCaderno) { A.poseFn = null; if (A.caderno) A.caderno.visible = false; }
      try {
        if (!c.oi) { c.oi = true; for (const l of PRIMEIRA) await fala('carla', tt(l)); api.revelarCasaNPC('carla'); }
        const ab = api.falaAmizade('carla');
        if (ab && ab.est === 'corte') { if (ab.l) await fala('carla', ab.l); return; }
        if (c.azul && azulHoje() && !c.cena60) { await reacaoAzul(); return; }   // (60) a 1ª conversa de cabelo azul
        const k = dia() + ':' + ctx, vistos = d.carlaOi || (d.carlaOi = {});
        for (const q of Object.keys(vistos)) if (!q.startsWith(dia() + ':')) delete vistos[q];
        const Lc = OI[ctx] ? (OI[ctx][grupoOi()] || OI[ctx].t || OI[ctx].b) : null;
        if (ab && ab.l && ab.est !== 'amigo') await fala('carla', ab.l);     // amizade negativa (ou o visual novo do jogador)
        else if (c.namorando) { if (!(await api.relOrigem('carla'))) await fala('carla', tt(pk(OI_NAMORO))); }
        else if (!vistos[k] && Lc) { vistos[k] = 1; await fala('carla', tt(Lc[dia() % Lc.length])); }
        else if (ab && ab.l) await fala('carla', ab.l);
        else if (Lc) await fala('carla', tt(pk(Lc)));
        const ops = [['papo', T(TX.conversar)]], val = api.Amizade.valor('carla');
        if (api.relPode('carla') && ctx !== 'pizzaria' && val >= 50 && !c.fechou && !c.recusou && !c.namorando && !(c.encontro && !c.encontro.feito)) ops.push(['sair', T(TX.sair)]);
        if (api.relPode('carla') && !fem() && ctx !== 'pizzaria' && val >= 100 && c.cena100 && c.cena100 !== 'grossa' && !c.namorando) ops.push(['namoro', T(TX.namoro)]);
        if (c.namorando && api.relTermina()) ops.push(['terminar', api.relTxt()]);   // (8.1.8) terminar por conta própria (relacoes.js)
        api.opcoesExtra('carla', ops);                                        // (8.11.0) chamar para o terreiro e, no Natal, dar o presente (passeio.js, festasVila.js)
        ops.push(['tchau', T(TX.tchau)]);
        const r = await Escolha.mostrar(tt(grupoOi() === 't' ? TX.oQue : TX.oQueB), ops.map((o) => o[1])); Dialogo.esconder();
        const op = (ops[r] || [])[0];
        if (op === 'terminar') { await api.relTerminar('carla'); return; }
        if (await api.opExtra(op, 'carla', A)) return;
        if (op === 'papo') await papo(ctx);
        else if (op === 'sair') await chamarSair();
        else if (op === 'namoro') { A.fala = false; A.poseFn = poseAntes; await pedirNamoro(A); return; }
      } finally {
        Dialogo.esconder(); A.fala = false; if (!M.cena && A.poseFn == null && (poseAntes === poseMassa || poseAntes === poseCaderno)) A.poseFn = poseAntes;
        api.gravar(d.ponto || 'chegada');
      }
    }
    async function papo(ctx) {
      const d = dd(), us = d.carlaPapo || (d.carlaPapo = {}), c = CA(), nv = nivel();
      if (await api.recusaPapo('carla')) return;
      const L = nv === 'loja' ? PAPOS.loja.concat([c.parou ? PAPOS.parou : PAPOS.fuma]) : nv === 'melhor' ? PAPOS.b.concat([PAPOS.parou]) : nv === 'melhorando' ? [PAPOS.t[1], PAPOS.t[2], PAPOS.t[3], PAPOS.b[0]] : PAPOS.t;
      const i = (us[nv] | 0) % L.length; us[nv] = (us[nv] | 0) + 1;
      const Q = L[i];
      await fala('carla', tt(Q.p));
      const r = await Escolha.mostrar(tt(Q.p), Q.ops.map((o) => tt(o[0])).concat([tt(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa('carla', 'carla', tt(Q.c[0]), tt(Q.c[1])); return; }
      const R = Q.ops[r] || Q.ops[0]; await fala('jog', tt(R[0])); await fala('carla', tt(R[1]));
      api.papoAmizade('carla', 2);
    }
    // (60) o cabelo azul: a conversa reativa (sem cena)
    async function reacaoAzul() {
      const c = CA(), q = tt(AZUL.q), ops = [tt(AZUL.a), tt(AZUL.b), tt(AZUL.c)];
      await fala('carla', q);
      const r = await Escolha.mostrar(q, ops);
      if (r === 2) { await api.falaGrossa('carla', 'carla', ops[2], tt(AZUL.c1)); c.cena60 = 'grossa'; }
      else if (r === 0) { await fala('jog', ops[0]); await fala('carla', tt(AZUL.a1)); await fala('carla', tt(AZUL.a2)); c.cena60 = 'lindo'; animoMais(); api.papoAmizade('carla', 2); api.mariposa('lembra', 'carla'); }   // (8.16.0) o ânimo dela muda a rotina e as falas
      else { await fala('jog', ops[1]); await fala('carla', tt(AZUL.b1)); c.cena60 = 'porque'; api.papoAmizade('carla', 2); }
      gravar();
    }
    function checarAzul() { const c = CA(); if (!c.azul && c.cena40 && api.Amizade.valor('carla') >= 60) { c.azul = dia() + 1; gravar(); } }

    // ================================================================ A CARLA’S PIZZA: comprar uma pizza (mais barata) e comer numa mesinha
    const precoLoja = (sb) => Math.max(10, Math.round(((sb && sb.preco) || 300) * PRECO_LOJA / 10) * 10);
    async function comprarPizza() {
      const s = S(), d = dd(), Pz = s.pizzaria; if (!Pz || !Pz._f || !Pz._f.cardapioUI || M.cena) return;
      let SAB = null; try { const mod = await Fases.carregar('pizzaria'); SAB = mod && mod.SABORES; } catch (e) { SAB = null; } if (!SAB) return;
      const A = M.A; if (A) { registrarFala(A); A.fala = true; A.yawAlvo = yawPara(s.jog.x - A.x, s.jog.z - A.z); }
      try {
        const i = await Pz._f.cardapioUI(d.fakes, { preco: precoLoja, titulo: T(TX.cardapio).split('{0}').join(d.fakes), cor: '#2f6fd8' });
        const sb = SAB[i]; if (!sb) return;
        const preco = precoLoja(sb);
        if (d.fakes < preco) { await fala('carla', tt(TX.semDinheiro)); Dialogo.esconder(); return; }
        d.fakes -= preco; api.somDinheiro(); api.mostrarDinheiro(false); api.gastoNaTela(preco); api.papoAmizade('carla', 1);
        await fala('carla', T(TX.saindo).split('{0}').join(T(sb.nome))); Dialogo.esconder();
        if (A) A.fala = false;
        await comerNaMesa(sb.id);
      } finally { if (A) A.fala = false; Dialogo.esconder(); }
    }
    async function comerNaMesa(id) {
      const s = S(), J = s.jog, Pz = s.pizzaria, Pc = portaC(); if (!Pc) return;
      const T0 = LJ.mesas[1], tx = Pc.C.x + T0.x, tz = Pc.C.z + T0.z;
      comecar(); let pz = null;
      try {
        await preto(true, 450);
        sentarEm(J, tx + BQ, tz, Math.PI, 0.5); J.chao = true; zona(tx, tz, 8); J.poseFn = poseComeFatia;
        pz = prop(Pz.meshPizza(id)); pz.position.set(tx, 0.775, tz); pz.scale.setScalar(0.85);
        cam({ px: tx + 2.4, py: 1.55, pz: tz + 2.6, tx: tx + 0.2, ty: 0.8, tz });
        await preto(false, 500);
        const est = [8, 6, 4, 1];
        for (let k = 0; k < est.length; k++) {
          if (Pz._f.texPizza) pz.material.map = Pz._f.texPizza(id, est[k]); pz.material.needsUpdate = true;
          J.comendo = 0.5; if (Pz._f.darFatia) Pz._f.darFatia(J, id);
          await esperar(1700);
        }
        J.comendo = 0; if (Pz._f.tirarFatia) Pz._f.tirarFatia(J);
        await preto(true, 450);
        J.poseFn = null; levantarAtor(J, tx + BQ, tz + 0.9); J.chao = false;
      } finally { J.sentado = false; J.chao = false; J.comendo = 0; if (Pz._f.tirarFatia) Pz._f.tirarFatia(J); terminar(); await preto(false, 400); }
      if (Pz._f.comeuPizza) await Pz._f.comeuPizza(id);
    }

    // ================================================================ CHAMAR PARA SAIR (50) — jogador: segunda · jogadora: a recusa
    const ORDEM_ENC = ['pier', 'praca', 'deque'];
    function proximaSegunda() { const d = ds(), h = dd().hora, k = (7 - d) % 7 || (h < 16.5 ? 0 : 7); return dia() + k; }
    async function chamarSair() {
      const c = CA();
      await fala('jog', tt(X('Carla... bora sair um dia desses? Só nós dois. Tipo um encontro.|Carla... bora sair um dia desses? Só nós duas. Tipo um encontro.', 'Carla... want to go out one of these days? Just the two of us. Like a date.', 'Carla... ¿salimos un día de estos? Solo nosotros dos. Como una cita.|Carla... ¿salimos un día de estos? Solo nosotras dos. Como una cita.', 'Carla... usciamo uno di questi giorni? Solo noi due. Tipo un appuntamento.', 'Carla... on sort un de ces jours ? Juste nous deux. Genre un rendez-vous.')));
      if (fem()) {                                                       // a jogadora: a Carla gosta de homens, e diz isso com todo o respeito
        await fala('carla', tt(X('{0}... que fofo. Fico feliz de verdade que você me chamou. Faz tempo que ninguém me chama pra nada.', '{0}... that’s sweet. I’m really glad you asked me. It’s been a long time since anyone asked me anywhere.', '{0}... qué lindo. Me alegra de verdad que me invites. Hace mucho que nadie me invita a nada.', '{0}... che carino. Sono davvero felice che tu me l’abbia chiesto. È tanto che nessuno mi invita da nessuna parte.', '{0}... c’est mignon. Je suis vraiment contente que tu me le proposes. Ça fait longtemps que personne ne m’a proposé quoi que ce soit.')));
        await fala('carla', tt(X('Mas eu gosto de homem. Não rola esse tipo de encontro comigo, tá?', 'But I like men. That kind of date isn’t going to happen with me, okay?', 'Pero me gustan los hombres. Ese tipo de cita conmigo no va, ¿sí?', 'Ma a me piacciono gli uomini. Quel tipo di appuntamento con me non succederà, ok?', 'Mais j’aime les hommes. Ce genre de rendez-vous, ce n’est pas possible avec moi, d’accord ?')));
        await fala('carla', c.cena20 ? tt(X('E isso não muda nada entre a gente. Você sentou comigo no píer quando eu não queria ver ninguém. Isso é pra sempre.', 'And that changes nothing between us. You sat with me on the pier when I didn’t want to see anyone. That’s forever.', 'Y eso no cambia nada entre nosotras. Te sentaste conmigo en el muelle cuando yo no quería ver a nadie. Eso es para siempre.', 'E questo non cambia niente tra noi. Ti sei seduta con me sul pontile quando non volevo vedere nessuno. È per sempre.', 'Et ça ne change rien entre nous. Tu t’es assise avec moi sur le ponton quand je ne voulais voir personne. C’est pour toujours.')) : tt(X('E isso não muda nada entre a gente. Você é das poucas pessoas que perguntam como eu tô e esperam a resposta.', 'And that changes nothing between us. You’re one of the few people who ask how I am and wait for the answer.', 'Y eso no cambia nada entre nosotras. Eres de las pocas personas que preguntan cómo estoy y esperan la respuesta.', 'E questo non cambia niente tra noi. Sei una delle poche persone che mi chiedono come sto e aspettano la risposta.', 'Et ça ne change rien entre nous. Tu es l’une des rares personnes qui me demandent comment je vais et qui attendent la réponse.')));
        const o1 = tt(X('Tá tudo bem. Amigas, então.', 'That’s okay. Friends, then.', 'Está bien. Amigas, entonces.', 'Va bene. Amiche, allora.', 'C’est d’accord. Amies, alors.')), o2 = tt(X('Obrigada por ser sincera.', 'Thanks for being honest.', 'Gracias por ser sincera.', 'Grazie per la sincerità.', 'Merci d’être honnête.'));
        const r = await Escolha.mostrar(tt(X('E aí?', 'So?', '¿Y?', 'Allora?', 'Alors ?')), [o1, o2]);
        await fala('jog', r === 0 ? o1 : o2);
        await fala('carla', tt(X('Amigas. E a primeira fatia é sempre sua.', 'Friends. And the first slice is always yours.', 'Amigas. Y la primera porción siempre es tuya.', 'Amiche. E la prima fetta è sempre tua.', 'Amies. Et la première part est toujours pour toi.')));
        c.recusou = true; gravar(); return;
      }
      const pr = await api.relPorta('carla'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8) já namora outra pessoa: ela pergunta
      if (pr === 'velha' && (namoraLucia() || namoraJulia() || namoraCadu())) {
        await fala('carla', tt(X('Você tá namorando, {0}. Eu já tenho bagunça demais na cabeça. Amigos, tá? Dos bons.', 'You’re in a relationship, {0}. I already have too much mess in my head. Friends, okay? Good ones.', 'Estás de novio, {0}. Ya tengo demasiado lío en la cabeza. Amigos, ¿sí? De los buenos.', 'Sei fidanzato, {0}. Ho già troppa confusione in testa. Amici, ok? Di quelli veri.', 'Tu es en couple, {0}. J’ai déjà trop de bazar dans la tête. Amis, d’accord ? De vrais amis.')));
        return;
      }
      const n = c.encontros | 0, lugarE = ORDEM_ENC[n] || 'role', h0E = HORA_ENC[lugarE] - 0.75, h1E = HORA_ENC[lugarE] + 2;   // (7.6.21) nem dia de jogo
      let diaE = semP(proximaSegunda(), h0E, h1E), outroE = false; const pulouJogo = M.pulou, diaJogo = M.pulouDia;
      for (let k = 0; k < 6 && api.outroEncontro && api.outroEncontro(diaE, h0E, h1E, 'carla'); k++) { outroE = true; diaE = semP(diaE + 7, h0E, h1E); }   // (8.0.12) nem em cima de outro encontro marcado
      M.pulou = pulouJogo; M.pulouDia = diaJogo; const hoje = diaE === dia();
      if (n === 0) await fala('carla', tt(X('Um encontro? Comigo? ...Faz tanto tempo que eu nem sei se ainda sei fazer isso. Mas... sim. Eu quero.', 'A date? With me? ...It’s been so long I don’t even know if I still know how. But... yes. I want to.', '¿Una cita? ¿Conmigo? ...Hace tanto que ni sé si todavía sé hacerlo. Pero... sí. Quiero.', 'Un appuntamento? Con me? ...È passato così tanto che non so nemmeno se so ancora come si fa. Ma... sì. Lo voglio.', 'Un rendez-vous ? Avec moi ? ...Ça fait si longtemps que je ne sais même plus si je sais faire. Mais... oui. J’ai envie.')));
      else await fala('carla', tt(X('De novo? Tá. Eu já tava torcendo pra você chamar.', 'Again? Okay. I was already hoping you’d ask.', '¿Otra vez? Bueno. Ya estaba esperando que me invitaras.', 'Di nuovo? Va bene. Speravo già che me lo chiedessi.', 'Encore ? D’accord. J’espérais déjà que tu me le demandes.')));
      const LUG = {
        pier: X('Segunda, 18h, na ponta do píer. O pôr do sol é por minha conta.', 'Monday, 6 PM, at the end of the pier. The sunset is on me.', 'Lunes, 18h, en la punta del muelle. La puesta de sol corre por mi cuenta.', 'Lunedì, alle 18, in fondo al pontile. Il tramonto lo offro io.', 'Lundi, 18 h, au bout du ponton. Le coucher de soleil, c’est moi qui l’offre.'),
        praca: X('Segunda, 19h, num banco da praça. A gente fica vendo a cidade passar.', 'Monday, 7 PM, on a bench in the square. We’ll watch the town go by.', 'Lunes, 19h, en un banco de la plaza. Nos quedamos mirando pasar la ciudad.', 'Lunedì, alle 19, su una panchina della piazza. Restiamo a guardare la città che passa.', 'Lundi, 19 h, sur un banc de la place. On regarde la ville passer.'),
        deque: X('Segunda, 19h, no deque do lago. Dizem que a lua nasce bonita ali.', 'Monday, 7 PM, on the lake dock. They say the moon rises beautifully there.', 'Lunes, 19h, en el muelle del lago. Dicen que la luna sale linda ahí.', 'Lunedì, alle 19, sul pontile del lago. Dicono che lì la luna sorge bellissima.', 'Lundi, 19 h, sur la terrasse du lac. On dit que la lune s’y lève joliment.'),
        role: X('Segunda, 18h, me encontra no píer. O resto a gente inventa.', 'Monday, 6 PM, meet me at the pier. We’ll make up the rest.', 'Lunes, 18h, encuéntrame en el muelle. Lo demás lo inventamos.', 'Lunedì, alle 18, trovami al pontile. Il resto lo inventiamo.', 'Lundi, 18 h, retrouve-moi au ponton. Le reste, on l’invente.'),
      };
      await fala('carla', tt(LUG[lugarE]));
      if (M.pulou) await fala('carla', api.avisoSemanaComJogo(M.pulouDia));        // (7.6.21) essa semana tem jogo: é na seguinte
      if (outroE && api.avisoOutroEncontro) await fala('carla', api.avisoOutroEncontro(diaE)); else if (outroE) await fala('carla', tt(X('Mas essa segunda você já tem compromisso nesse horário, né? Então fica para a outra.', 'But you already have plans that Monday at that time, right? So let’s make it the next one.', 'Pero ese lunes ya tienes un compromiso a esa hora, ¿no? Entonces queda para el siguiente.', 'Ma quel lunedì hai già un impegno a quell’ora, no? Allora facciamo quello dopo.', 'Mais ce lundi-là, tu as déjà quelque chose à cette heure, non ? Alors ce sera le suivant.')));   // (8.0.12)
      if (hoje) await fala('carla', tt(X('E segunda é hoje. Ainda dá tempo.', 'And Monday is today. There’s still time.', 'Y el lunes es hoy. Todavía hay tiempo.', 'E lunedì è oggi. C’è ancora tempo.', 'Et lundi, c’est aujourd’hui. Il est encore temps.')));
      c.encontro = { lugar: lugarE, dia: diaE, hora: HORA_ENC[lugarE], feito: false }; api.mariposa('encontro', 'carla'); gravar(); mostrarMissaoC();
    }
    function textoMissao(E) {
      const M2 = { pier: X('Missão: segunda às 18h, encontro com a Carla na ponta do píer.', 'Mission: Monday at 6 PM, date with Carla at the end of the pier.', 'Misión: lunes a las 18h, cita con Carla en la punta del muelle.', 'Missione: lunedì alle 18, appuntamento con Carla in fondo al pontile.', 'Mission : lundi à 18 h, rendez-vous avec Carla au bout du ponton.'),
        praca: X('Missão: segunda às 19h, encontro com a Carla num banco da praça.', 'Mission: Monday at 7 PM, date with Carla on a bench in the square.', 'Misión: lunes a las 19h, cita con Carla en un banco de la plaza.', 'Missione: lunedì alle 19, appuntamento con Carla su una panchina della piazza.', 'Mission : lundi à 19 h, rendez-vous avec Carla sur un banc de la place.'),
        deque: X('Missão: segunda às 19h, encontro com a Carla no deque do lago.', 'Mission: Monday at 7 PM, date with Carla on the lake dock.', 'Misión: lunes a las 19h, cita con Carla en el muelle del lago.', 'Missione: lunedì alle 19, appuntamento con Carla sul pontile del lago.', 'Mission : lundi à 19 h, rendez-vous avec Carla sur la terrasse du lac.') };
      return T(M2[E.lugar] || M2.pier) + (api.diaMissao ? api.diaMissao(E) : '');
    }
    function marcaDoEncontro(E) { const L0 = lugar(LUGAR_ENC[E.lugar] || 'encPier'); if (L0) api.definirMarca(L0.x, L0.z); }
    function mostrarMissaoC() {
      const s = S(), c = CA(), E = c.encontro; if (!E || E.feito) return;
      if (!s.missao || /Carla/.test(s.missao)) { s.missao = textoMissao(E); api.mostrarMissao(); }
      if (E.dia === dia()) marcaDoEncontro(E);
    }
    // (7.6.21) DIA DE JOGO (Série B, várzea, torneio): o convite/encontro vai para a mesma data da semana seguinte sem jogo naquele
    //   horário (o texto continua certo: é o mesmo dia da semana) e, se o jogo aparecer depois, o NPC remarca pelo celular.
    const semP = (n, h0, h1) => { const n2 = api.semPartida ? api.semPartida(n, h0, h1) : n; M.pulou = n2 !== n; M.pulouDia = n2; return n2; };
    const avisoP = () => (M.pulou && api.avisoSemanaComJogo ? ' ' + api.avisoSemanaComJogo(M.pulouDia) : '');
    function remarcarJogos(obj, lista, nome, depois) {                   // lista: [[chave, chaveCena, h0, h1], ...] · encontro: h0/h1 da hora dele
      if (!api.remarcarPorPartida || dd().hora < 8 || dd().hora >= 22) return false;
      for (const [k, ck, a, b] of lista) if (!(ck && obj[ck]) && obj[k] && api.remarcarPorPartida(obj[k], a, b, nome)) { M.ultMsg = performance.now(); if (depois) depois(); return true; }
      const E = obj.encontro; if (E && !E.feito && typeof E.hora === 'number' && api.remarcarPorPartida(E, E.hora - 0.75, E.hora + 2, nome)) { M.ultMsg = performance.now(); if (depois) depois(); return true; }
      return false;
    }
    // os compromissos: o encontro (o bolo) e as mensagens das quatro cenas
    function checarCompromissos() {
      const s = S(), c = CA(), d = dd(), hoje = dia(), h = d.hora;
      if (s.modo !== 'livre' || document.getElementById('nmChat') || !api.fut().ligou) return;
      const E = c.encontro;
      if (E && !E.feito && (E.dia < hoje || (E.dia === hoje && h >= E.hora + 1.5))) { c.encontro = null; return void boloCarla(); }
      if (E && !E.feito && E.dia === hoje && h > E.hora - 2 && !(s.missao && /Carla/.test(s.missao))) mostrarMissaoC();
      missoes();
      if (M.ultMsg > performance.now() - 15000) return;
      if (remarcarJogos(c, [['convite40', 'cena40', 9.8, 12.4], ['convite80', 'cena80', 17.3, 19.6], ['convite100', 'cena100', 17.3, 20.0]], nomeC(), gravar)) return;   // (7.6.21)
      const val = api.Amizade.valor('carla'), msgOk = h >= 9 && h < 21;
      const convite = (chave, cenaK, limiar, hFim, diaFn, txt1, txt2, deNovo) => {
        const C = c[chave];
        if (c[cenaK] || val < limiar || !msgOk) return false;
        if (C && !(C.dia < hoje || (C.dia === hoje && h >= hFim))) return false;
        if (C) somarC(-10);                                               // não apareceu: ela fica chateada (de leve) e marca de novo
        M.pulou = false; c[chave] = { dia: diaFn() }; M.ultMsg = performance.now(); gravar();
        const av = avisoP(); if (C) api.mensagemCelular(nomeC(), tt(deNovo) + av); else api.mensagemCelular(nomeC(), tt(txt1), tt(txt2) + av);
        return true;
      };
      const noiteDeTrabalho = () => { for (let n = hoje; n < hoje + 8; n++) if (trabalhaNoDia(n)) return n + 1; return hoje + 1; };   // a madrugada depois de um dia de trabalho
      const proxDs = (alvo, min, h0, h1, id) => { let k = (alvo - ds() + 7) % 7; if (k < (min || 1)) k += 7; if (h0 == null) return hoje + k; let n = semP(hoje + k, h0, h1); { let pj = M.pulou; for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(n, h0, h1, id || 'carla100'); q++) { n = semP(n + 7, h0, h1); pj = pj || M.pulou; } M.pulou = pj; M.pulouDia = n; } return n; };   // (8.0.26) cada convite com o próprio id (cidade.compromissosMarcados)   // (8.0.12) nem em cima de outro encontro marcado
      if (convite('convite20', 'cena20', 20, 2.3, noiteDeTrabalho,
        X('Não consigo dormir de novo. Saio da pizzaria meia-noite e vou pro píer. Se você também não dorme, aparece.', 'I can’t sleep again. I leave the pizzeria at midnight and go to the pier. If you can’t sleep either, come by.', 'No puedo dormir otra vez. Salgo de la pizzería a medianoche y voy al muelle. Si tú tampoco duermes, pásate.', 'Non riesco a dormire di nuovo. Esco dalla pizzeria a mezzanotte e vado al pontile. Se anche tu non dormi, passa.', 'Je n’arrive pas à dormir, encore. Je sors de la pizzeria à minuit et je vais au ponton. Si toi non plus tu ne dors pas, passe.'),
        X('Não precisa trazer nada. Só aparece.', 'You don’t need to bring anything. Just show up.', 'No hace falta que traigas nada. Solo ven.', 'Non serve portare niente. Vieni e basta.', 'Pas besoin d’apporter quoi que ce soit. Viens, c’est tout.'),
        X('Fiquei no píer até as duas. Você devia estar dormindo. Que inveja. Na próxima noite de trabalho eu tô lá de novo, depois da meia-noite.', 'I stayed on the pier until two. You must have been asleep. Lucky you. Next work night I’ll be there again, after midnight.', 'Me quedé en el muelle hasta las dos. Debías estar durmiendo. Qué envidia. La próxima noche de trabajo estoy ahí otra vez, después de medianoche.', 'Sono rimasta sul pontile fino alle due. Dovevi star dormendo. Che invidia. La prossima sera di lavoro ci sono di nuovo, dopo mezzanotte.', 'Je suis restée sur le ponton jusqu’à deux heures. Tu devais dormir. Quelle chance. La prochaine nuit de travail, j’y suis encore, après minuit.'))) return;
      if (c.cena20 && convite('convite40', 'cena40', 40, 12.4, () => proxDs(0, 1, 9.8, 12.4, 'carla40'),
        X('Segunda eu vou ver o meu pai, no cemitério. 10h30. Nunca levei ninguém. Você iria comigo?', 'On Monday I’m going to see my dad, at the cemetery. 10:30. I’ve never taken anyone. Would you come with me?', 'El lunes voy a ver a mi papá, al cementerio. 10:30. Nunca llevé a nadie. ¿Vendrías conmigo?', 'Lunedì vado a trovare mio padre, al cimitero. Alle 10:30. Non ci ho mai portato nessuno. Verresti con me?', 'Lundi, je vais voir mon père, au cimetière. 10 h 30. Je n’y ai jamais emmené personne. Tu viendrais avec moi ?'),
        X('Pode dizer não. Mas eu queria que você fosse.', 'You can say no. But I’d like you to come.', 'Puedes decir que no. Pero me gustaría que vinieras.', 'Puoi dire di no. Ma vorrei che venissi.', 'Tu peux dire non. Mais j’aimerais que tu viennes.'),
        X('Te esperei no cemitério. Tudo bem. Segunda que vem eu vou de novo, 10h30. Se quiser.', 'I waited for you at the cemetery. It’s okay. Next Monday I’m going again, 10:30. If you want.', 'Te esperé en el cementerio. Está bien. El lunes que viene voy otra vez, 10:30. Si quieres.', 'Ti ho aspettato al cimitero. Va bene. Lunedì prossimo ci torno, alle 10:30. Se vuoi.', 'Je t’ai attendu au cimetière. Ce n’est pas grave. Lundi prochain, j’y retourne, 10 h 30. Si tu veux.|Je t’ai attendue au cimetière. Ce n’est pas grave. Lundi prochain, j’y retourne, 10 h 30. Si tu veux.'))) return;
      if (c.cena60 && convite('convite80', 'cena80', 80, 19.6, () => proxDs(1, 1, 17.3, 19.6, 'carla80'),
        X('Terça, 18h, lá em casa. Achei o caderno de receitas do meu pai e vou fazer a massa de domingo dele.', 'Tuesday, 6 PM, at my place. I found my dad’s recipe notebook and I’m going to make his Sunday dough.', 'Martes, 18h, en mi casa. Encontré el cuaderno de recetas de mi papá y voy a hacer su masa de domingo.', 'Martedì, alle 18, a casa mia. Ho trovato il quaderno di ricette di mio padre e farò il suo impasto della domenica.', 'Mardi, 18 h, chez moi. J’ai retrouvé le carnet de recettes de mon père et je vais faire sa pâte du dimanche.'),
        X('Preciso de alguém pra provar. E pra me ouvir.', 'I need someone to taste it. And to listen to me.', 'Necesito a alguien que la pruebe. Y que me escuche.', 'Ho bisogno di qualcuno che lo assaggi. E che mi ascolti.', 'J’ai besoin de quelqu’un pour goûter. Et pour m’écouter.'),
        X('A massa descansou à toa. Terça que vem, 18h, eu faço de novo.', 'The dough rested for nothing. Next Tuesday, 6 PM, I’ll make it again.', 'La masa descansó para nada. El martes que viene, 18h, la hago de nuevo.', 'L’impasto ha riposato per niente. Martedì prossimo, alle 18, lo rifaccio.', 'La pâte a reposé pour rien. Mardi prochain, 18 h, je la refais.'))) return;
      if (c.cena80 && convite('convite100', 'cena100', 100, 20.0, () => proxDs(6, 2, 17.3, 20.0, 'carla100'),
        X('Pedi as contas na Forno a Lenha hoje. O Mário fez drama, mas me abraçou.', 'I quit the Wood Oven today. Mário made a scene, but he hugged me.', 'Hoy renuncié a Horno a Leña. Mário hizo un drama, pero me abrazó.', 'Oggi mi sono licenziata dal Forno a Legna. Mário ha fatto una scenata, ma mi ha abbracciata.', 'J’ai démissionné du Feu de Bois aujourd’hui. Mário a fait tout un drame, mais il m’a serrée dans ses bras.'),
        X('Domingo, 18h, lá em casa. Vem ver uma coisa. Não aceito não.', 'Sunday, 6 PM, at my place. Come see something. I won’t take no for an answer.', 'Domingo, 18h, en mi casa. Ven a ver algo. No acepto un no.', 'Domenica, alle 18, a casa mia. Vieni a vedere una cosa. Non accetto un no.', 'Dimanche, 18 h, chez moi. Viens voir quelque chose. Je n’accepte pas de non.'),
        X('Você não veio... tá tudo bem? A inauguração fica pra domingo que vem, 18h. Sem você não tem graça.', 'You didn’t come... is everything okay? The opening is moved to next Sunday, 6 PM. It’s no fun without you.', 'No viniste... ¿está todo bien? La inauguración queda para el domingo que viene, 18h. Sin ti no tiene gracia.', 'Non sei venuto... va tutto bene? L’inaugurazione è rimandata a domenica prossima, alle 18. Senza di te non è lo stesso.|Non sei venuta... va tutto bene? L’inaugurazione è rimandata a domenica prossima, alle 18. Senza di te non è lo stesso.', 'Tu n’es pas venu... tout va bien ? L’inauguration est reportée à dimanche prochain, 18 h. Sans toi, ce n’est pas pareil.|Tu n’es pas venue... tout va bien ? L’inauguration est reportée à dimanche prochain, 18 h. Sans toi, ce n’est pas pareil.'))) { if (!c.saiu) c.saiu = hoje + 1; gravar(); return; }
    }
    // a missão do dia de cada cena (a da madrugada aparece a partir das 21h da véspera)
    function missoes() {
      const s = S(), c = CA(), hoje = dia(), h = dd().hora; if (s.missao && /Carla/.test(s.missao)) return;
      const m = (chave, cenaK, ok, txt, lugarId) => { const C = c[chave]; if (!C || c[cenaK] || !ok(C)) return false; s.missao = T(txt); api.mostrarMissao(); const L0 = lugar(lugarId); if (L0) api.definirMarca(L0.x, L0.z); if (lugarId === 'portaCena' || lugarId === 'inaug') api.revelarCasaNPC('carla'); return true; };
      if (m('convite20', 'cena20', (C) => (C.dia === hoje && h < 2.3) || (C.dia === hoje + 1 && h >= 21), X('Missão: encontrar a Carla no píer, depois da meia-noite.', 'Mission: meet Carla on the pier, after midnight.', 'Misión: encontrarte con Carla en el muelle, después de medianoche.', 'Missione: incontrare Carla sul pontile, dopo mezzanotte.', 'Mission : retrouver Carla sur le ponton, après minuit.'), 'pier')) return;
      if (m('convite40', 'cena40', (C) => C.dia === hoje && h >= 7 && h < 12.4, X('Missão: encontrar a Carla no cemitério às 10h30.', 'Mission: meet Carla at the cemetery at 10:30 AM.', 'Misión: encontrarte con Carla en el cementerio a las 10:30.', 'Missione: incontrare Carla al cimitero alle 10:30.', 'Mission : retrouver Carla au cimetière à 10 h 30.'), 'cemiterio')) return;
      if (m('convite80', 'cena80', (C) => C.dia === hoje && h >= 12 && h < 19.6, X('Missão: ir à casa da Carla às 18h.', 'Mission: go to Carla’s house at 6 PM.', 'Misión: ir a la casa de Carla a las 18h.', 'Missione: andare a casa di Carla alle 18.', 'Mission : aller chez Carla à 18 h.'), 'portaCena')) return;
      m('convite100', 'cena100', (C) => C.dia === hoje && h >= 12 && h < 20.0, X('Missão: ir à casa da Carla às 18h.', 'Mission: go to Carla’s house at 6 PM.', 'Misión: ir a la casa de Carla a las 18h.', 'Missione: andare a casa di Carla alle 18.', 'Mission : aller chez Carla à 18 h.'), 'inaug');
    }
    function limparMissaoC() { const s = S(); if (s.missao && /Carla/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); } }
    function boloCarla() {
      const c = CA(); c.bolos = (c.bolos | 0) + 1; somarC(-20); api.mariposa('lembra', 'carla');   // (8.16.0) no segundo bolo, nunca mais
      if (c.bolos >= 2) c.fechou = true;
      limparMissaoC();
      try { if (typeof Espectros !== 'undefined') Espectros.mover('tranquilo', -15, 'deu bolo na Carla'); } catch (e) { /* ok */ }
      M.ultMsg = performance.now(); gravar();
      api.mensagemCelular(nomeC(), c.fechou ? tt(X('De novo. Tá. Eu entendi. Amigos, só. Sem encontro.', 'Again. Okay. I get it. Just friends. No dates.', 'Otra vez. Bueno. Entendí. Solo amigos. Sin citas.', 'Di nuovo. Va bene. Ho capito. Solo amici. Niente appuntamenti.', 'Encore. D’accord. J’ai compris. Juste amis. Plus de rendez-vous.'))
        : tt(X('Fiquei lá até escurecer. Tudo bem. Eu já tô acostumada a esperar.', 'I stayed there until it got dark. It’s fine. I’m used to waiting.', 'Me quedé ahí hasta que oscureció. Está bien. Ya estoy acostumbrada a esperar.', 'Sono rimasta lì finché non è diventato buio. Va bene. Sono abituata ad aspettare.', 'Je suis restée là jusqu’à la nuit. Ce n’est pas grave. J’ai l’habitude d’attendre.')));
    }

    // ================================================================ AS CENAS
    function carlaDaCena(roupa) { const A = ator(roupa, true); if (A.oculto) api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); registrarFala(A); largar(A); A.tipo = 'cena'; return A; }
    function zerarCabeca(A) { const m = A && A.m; if (m && m.cabeca) { m.cabeca.rotation.x = 0; m.cabeca.rotation.y = 0; m.cabeca.rotation.z = 0; if (m.cabecaLigada) usarCabeca(m, 0); } }
    function soltarCena(A) { if (!A) return; largar(A); zerarCabeca(A); A.tipo = 'carlaFds'; A.ondeAtual = null; }
    function soltarJog() { const J = S().jog; J.gesto = null; J.poseFn = null; zerarCabeca(J); J.sentado = false; J.chao = false; J.comendo = 0; if (J.m && J.m.pernaE) { J.m.pernaE.rotation.z = J.m.pernaD.rotation.z = 0; usarJoelhos(J.m, 0, 0); } for (const b of [J.m.bracoE, J.m.bracoD]) { b.rotation.x = 0; b.rotation.z = 0; usarCotovelo(b, 0, 0); } const Pz = S().pizzaria; if (Pz && Pz._f && Pz._f.tirarFatia) Pz._f.tirarFatia(J); }
    const escolher = (titulo, ops) => Escolha.mostrar(titulo, ops);
    function animar(ms, fn) { return new Promise((ok) => { const t0 = performance.now(); const p = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k < 1 && M.cena) requestAnimationFrame(p); else { fn(1); ok(); } }; requestAnimationFrame(p); }); }
    // a câmera de lado de um par (os dois de perfil), do lado sem parede entre ela e eles
    function ladoDoPar(a, b, d, h, ty) {
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ux = b.x - a.x, uz = b.z - a.z, n = Math.hypot(ux, uz) || 1, px = -uz / n, pz = ux / n;
      const livre = (x, z) => { const L = colCidade() || []; for (let k = 0; k <= 6; k++) { const qx = mx + (x - mx) * k / 6, qz = mz + (z - mz) * k / 6; for (const c of L) if (qx > c.x0 - 0.2 && qx < c.x1 + 0.2 && qz > c.z0 - 0.2 && qz < c.z1 + 0.2) return false; } return true; };
      const sg = livre(mx + px * d, mz + pz * d) ? 1 : -1;
      return { px: mx + px * d * sg, py: h, pz: mz + pz * d * sg, tx: mx, ty, tz: mz };
    }
    // três quartos: a câmera de lado, entre os dois e um pouco para o lado de quem ESCUTA, mirando o rosto de quem fala
    function sobreOmbro(ouve, falaP, sg, d, h) { const ux = falaP.x - ouve.x, uz = falaP.z - ouve.z, n = Math.hypot(ux, uz) || 1, px = -uz / n * (sg || 1), pz = ux / n * (sg || 1), k = d || 2.2; return { px: ouve.x - ux / n * 0.9 + px * k, py: h || 1.65, pz: ouve.z - uz / n * 0.9 + pz * k, tx: falaP.x, ty: 1.3, tz: falaP.z }; }
    function fim(cK) { const c = CA(); if (!c[cK]) c[cK] = 'feito'; gravar(); }

    // ---- 20: INSÔNIA NO CAIS (o píer, depois da meia-noite)
    async function cena20() {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog; limparMissaoC(); comecar();
      const A = carlaDaCena('trabalho');
      try {
        await preto(true, 600);
        const L0 = lugar('pier'), x = L0.x, z = L0.z, PI = api.PIER, zM = (PI.z0 + PI.z1) / 2;
        sentarEm(A, x, z, L0.yaw, L0.h); A.chao = true; darCigarro(A); A.poseFn = poseFumaPier; A.fase = 0.3;
        Dr().por(J, x + 11.5, zM, Math.PI);                                 // (8.2.3) ela sozinha na ponta; o jogador vem andando pelas tábuas
        zona(x, z, 16); luz(0xffd8a8, 1.0, 7, x + 0.5, 2.4, z + 1.4);
        const camF = { px: x + 2.2, py: 1.3, pz: z + 3.3, tx: x + 0.45, ty: 0.75, tz: z };   // de frente, por cima da água
        cam({ px: x + 3.0, py: 2.3, pz: zM - 1.9, tx: x + 0.2, ty: 0.45, tz: z + 2.2 });      // de costas e por cima: os dois na beira e o lago escuro
        cam({ px: x - 2.6, py: 1.0, pz: z + 3.4, tx: x + 0.5, ty: 0.8, tz: z, para: { px: x + 3.4, py: 2.2, pz: z + 3.6, tx: x + 1.6, ty: 0.8, tz: z }, ms: 5600 });   // da brasa do cigarro até o píer inteiro
        const vemJ = Dr().andarAte(J, [[x + 2.0, zM]], 1.9); await preto(false, 1200); await vemJ; J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); await esperar(300);
        await fala('carla', tt(X('Você veio mesmo. ...Senta. A tábua é dura, mas a vista compensa.', 'You actually came. ...Sit. The boards are hard, but the view makes up for it.', 'Viniste de verdad. ...Siéntate. La tabla es dura, pero la vista lo compensa.', 'Sei venuto davvero. ...Siediti. Le assi sono dure, ma la vista ripaga.|Sei venuta davvero. ...Siediti. Le assi sono dure, ma la vista ripaga.', 'Tu es vraiment venu. ...Assieds-toi. Les planches sont dures, mais la vue compense.|Tu es vraiment venue. ...Assieds-toi. Les planches sont dures, mais la vue compense.')));
        Dialogo.esconder(); await Dr().andarAte(J, [[x + 1.2, zM]], 1.2); J.yaw = J.yawAlvo = L0.yaw; sentarEm(J, x + 1.2, z, L0.yaw, L0.h); J.chao = true; J.fase = 1.9; J.poseFn = posePierOlha; await Dr().descer(J, 480); cam(camF); await esperar(500);
        await fala('carla', tt(X('Eu saio da pizzaria com o corpo moído e a cabeça ligada. Aí venho pra cá. Um cigarro, dois, três... até cansar de pensar.', 'I leave the pizzeria with my body wrecked and my head wide awake. So I come here. One cigarette, two, three... until I’m tired of thinking.', 'Salgo de la pizzería con el cuerpo molido y la cabeza prendida. Entonces vengo aquí. Un cigarrillo, dos, tres... hasta cansarme de pensar.', 'Esco dalla pizzeria col corpo a pezzi e la testa accesa. Allora vengo qui. Una sigaretta, due, tre... finché non mi stanco di pensare.', 'Je sors de la pizzeria le corps en miettes et la tête allumée. Alors je viens ici. Une cigarette, deux, trois... jusqu’à être fatiguée de penser.')));
        await fala('jog', tt(X('Desde quando você não dorme direito?', 'Since when haven’t you been sleeping properly?', '¿Desde cuándo no duermes bien?', 'Da quando non dormi bene?', 'Depuis quand tu ne dors plus bien ?')));
        await fala('carla', tt(X('Desde os dezesseis. Meu pai morreu num domingo de manhã. O coração já vinha fraco fazia tempo. Na noite antes ele ainda fez pizza pra gente.', 'Since I was sixteen. My dad died on a Sunday morning. His heart had been weak for a long time. The night before, he still made pizza for us.', 'Desde los dieciséis. Mi papá murió un domingo a la mañana. El corazón ya venía débil hacía tiempo. La noche anterior todavía nos hizo pizza.', 'Da quando avevo sedici anni. Mio padre è morto una domenica mattina. Il cuore era debole da tempo. La sera prima ci aveva ancora fatto la pizza.', 'Depuis mes seize ans. Mon père est mort un dimanche matin. Son cœur était fragile depuis longtemps. La veille, il nous avait encore fait une pizza.')));
        await fala('carla', tt(X('Foi com ele que eu aprendi a abrir massa. Hoje eu abro massa pros outros, toda noite. E toda noite eu venho pra cá.', 'He’s the one who taught me to stretch dough. Now I stretch dough for other people, every night. And every night I come here.', 'Con él aprendí a estirar la masa. Hoy estiro masa para otros, todas las noches. Y todas las noches vengo aquí.', 'È da lui che ho imparato a stendere l’impasto. Adesso lo stendo per gli altri, ogni sera. E ogni sera vengo qui.', 'C’est avec lui que j’ai appris à étaler la pâte. Aujourd’hui, j’étale la pâte pour les autres, tous les soirs. Et tous les soirs, je viens ici.')));
        const q = tt(X('Desculpa despejar isso em você. Você nem precisava ouvir.', 'Sorry for dumping this on you. You didn’t even need to hear it.', 'Perdón por descargarme contigo. Ni siquiera tenías que escucharlo.', 'Scusa se ti scarico tutto addosso. Non avevi neanche bisogno di sentirlo.', 'Désolée de te déballer tout ça. Tu n’avais même pas besoin de l’entendre.'));
        await fala('carla', q);
        const ops = [tt(X('Eu quero ouvir. Me fala do seu pai.', 'I want to hear it. Tell me about your dad.', 'Quiero escucharlo. Háblame de tu papá.', 'Voglio sentirlo. Parlami di tuo padre.', 'J’ai envie d’entendre. Parle-moi de ton père.')),
          tt(X('Você devia parar de fumar, sabia?', 'You should quit smoking, you know?', 'Deberías dejar de fumar, ¿sabías?', 'Dovresti smettere di fumare, sai?', 'Tu devrais arrêter de fumer, tu sais ?')),
          tt(X('Todo mundo perde alguém. Supera.', 'Everyone loses someone. Get over it.', 'Todo el mundo pierde a alguien. Supéralo.', 'Tutti perdono qualcuno. Fattene una ragione.', 'Tout le monde perd quelqu’un. Passe à autre chose.'))];
        const r = await escolher(q, ops);
        if (r === 2) { await api.falaGrossa('carla', 'carla', ops[2], tt(X('...É. Supera. Boa noite, {0}.', '...Yeah. Get over it. Good night, {0}.', '...Sí. Supéralo. Buenas noches, {0}.', '...Già. Fattene una ragione. Buonanotte, {0}.', '...Ouais. Passe à autre chose. Bonne nuit, {0}.'))); c.cena20 = 'grossa'; }
        else if (r === 0) {
          await fala('jog', ops[0]); A.olha = true;
          await fala('carla', tt(X('...Ele chamava o forno de "o dragão". Dizia que pizza boa é a que o dragão aprova.', '...He called the oven “the dragon.” He used to say a good pizza is one the dragon approves of.', '...Le decía al horno “el dragón”. Decía que una buena pizza es la que el dragón aprueba.', '...Chiamava il forno “il drago”. Diceva che una pizza buona è quella che il drago approva.', '...Il appelait le four « le dragon ». Il disait qu’une bonne pizza, c’est celle que le dragon approuve.')));
          await fala('carla', tt(X('Fazia doze anos que eu não falava isso em voz alta. Obrigada, {0}.', 'I hadn’t said that out loud in twelve years. Thank you, {0}.', 'Hacía doce años que no lo decía en voz alta. Gracias, {0}.', 'Erano dodici anni che non lo dicevo ad alta voce. Grazie, {0}.', 'Ça faisait douze ans que je ne l’avais pas dit à voix haute. Merci, {0}.')));
          c.cena20 = 'ouviu'; animoMais(); somarC(5); api.mariposa('lembra', 'carla');
        } else {
          await fala('jog', ops[1]);
          await fala('carla', tt(X('Eu sei. Todo mundo sabe. ...Mas obrigada por se importar, eu acho.', 'I know. Everyone knows. ...But thanks for caring, I guess.', 'Lo sé. Todos lo saben. ...Pero gracias por preocuparte, supongo.', 'Lo so. Lo sanno tutti. ...Ma grazie per preoccuparti, credo.', 'Je sais. Tout le monde le sait. ...Mais merci de t’en soucier, je crois.')));
          c.cena20 = 'conselho'; somarC(2);
        }
        if (c.cena20 !== 'grossa') await fala('carla', tt(X('Vai dormir, vai. Pelo menos um de nós.', 'Go get some sleep. At least one of us should.', 'Ve a dormir, anda. Por lo menos uno de los dos.', 'Vai a dormire, dai. Almeno uno di noi.', 'Va dormir, allez. Au moins l’un de nous deux.')));
        Dialogo.esconder();
        // (8.2.3) o jogador levanta e vai embora pelo píer; ela fica olhando a água, sozinha de novo
        { J.poseFn = null; await Dr().levantarChao(J); Dr().por(J, x + 1.4, zM, 0); andar(J, [[x + 12, zM]], 1.5); if (c.cena20 !== 'grossa') { A.gesto = 'acena'; await esperar(900); A.gesto = null; } cam({ px: x + 2.8, py: 1.3, pz: z + 4.2, tx: x + 0.8, ty: 0.9, tz: z, para: { px: x + 0.6, py: 3.6, pz: z + 9.5, tx: x + 1.2, ty: 1.6, tz: z }, ms: 5200 }); await esperar(3400); }
        await preto(true, 800);
      } finally { soltarCena(A); soltarJog(); const PI = api.PIER; J.x = PIER_X + 1.6; J.z = (PI.z0 + PI.z1) / 2; J.y = 0; fim('cena20'); dd().hora = Math.max(dd().hora, 1.0); terminar(); await preto(false, 500); }
    }

    // ---- 40: O TÚMULO DO PAI (segunda, 10h30, no cemitério)
    async function cena40() {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog; limparMissaoC(); comecar();
      const A = carlaDaCena(roupaDe({ onde: 'cemiterio' }));
      try {
        await preto(true, 600);
        const L0 = lugar('cemiterio'), T0 = L0.T, fx = T0.fica.x, fz = T0.fica.z;
        A.x = fx; A.z = fz; chao(A); A.yaw = A.yawAlvo = L0.yaw; A.abaixaK = 1; A.poseFn = poseAgacha;
        Dr().por(J, fx + 5.0, fz - 1.3, Math.PI);
        zona(fx, fz, 16);
        const camL = { px: fx - 2.5, py: 1.25, pz: fz - 1.6, tx: fx + 0.5, ty: 0.65, tz: fz + 0.35 };   // de três quartos, do corredor: ela agachada à esquerda, o jogador à direita, a lápide no fundo
        cam({ px: fx + 0.5, py: 2.6, pz: fz - 4.6, tx: fx + 0.1, ty: 0.6, tz: fz + 0.8 }); const vemJ = Dr().andarAte(J, [[fx + 1.7, fz - 1.2], [fx + 0.95, fz - 0.45]], 1.15); await preto(false, 900); await vemJ; J.yawAlvo = yawPara(T0.x - J.x, T0.z - J.z); Dr().atuar(J, 'chao'); await esperar(600);   // (8.2.3) o jogador chega devagar e para do lado dela, de cabeça baixa
        cam(camL);
        await fala('carla', tt(X('Você veio. ...Pai, esse é o {0}. Aquele que eu te falei.|Você veio. ...Pai, essa é a {0}. Aquela que eu te falei.', 'You came. ...Dad, this is {0}. The one I told you about.', 'Viniste. ...Papá, este es {0}. El que te conté.|Viniste. ...Papá, esta es {0}. La que te conté.', 'Sei venuto. ...Papà, lui è {0}. Quello di cui ti ho parlato.|Sei venuta. ...Papà, lei è {0}. Quella di cui ti ho parlato.', 'Tu es venu. ...Papa, voici {0}. Celui dont je t’ai parlé.|Tu es venue. ...Papa, voici {0}. Celle dont je t’ai parlé.')));
        await fala('carla', tt(X('Eu venho toda segunda. Sem flor. Flor parece despedida, e eu nunca me despedi dele.', 'I come every Monday. No flowers. Flowers feel like goodbye, and I never said goodbye to him.', 'Vengo todos los lunes. Sin flores. Las flores parecen una despedida, y yo nunca me despedí de él.', 'Vengo ogni lunedì. Senza fiori. I fiori sembrano un addio, e io non gli ho mai detto addio.', 'Je viens tous les lundis. Sans fleurs. Les fleurs, ça ressemble à un adieu, et je ne lui ai jamais dit adieu.')));
        await fala('carla', tt(X('Às vezes eu acho que eu parei aos dezesseis. O mundo andou e eu fiquei aqui, na frente dessa pedra.', 'Sometimes I think I stopped at sixteen. The world moved on and I stayed here, in front of this stone.', 'A veces creo que me quedé en los dieciséis. El mundo siguió y yo me quedé aquí, frente a esta piedra.', 'A volte penso di essermi fermata a sedici anni. Il mondo è andato avanti e io sono rimasta qui, davanti a questa pietra.', 'Parfois, je crois que je me suis arrêtée à seize ans. Le monde a continué et moi, je suis restée ici, devant cette pierre.')));
        const q = tt(X('Você acha que um dia isso passa?', 'Do you think this ever goes away?', '¿Crees que algún día esto pasa?', 'Pensi che un giorno passerà?', 'Tu crois qu’un jour ça passe ?'));
        await fala('carla', q);
        const ops = [tt(X('Não precisa passar. Mas você não precisa carregar isso sozinha.', 'It doesn’t have to go away. But you don’t have to carry it alone.', 'No hace falta que pase. Pero no tienes que cargarlo sola.', 'Non deve per forza passare. Ma non devi portarlo da sola.', 'Ça n’a pas besoin de passer. Mais tu n’as pas à porter ça toute seule.')),
          tt(X('Já faz tempo, Carla. Talvez seja hora de seguir em frente.', 'It’s been a long time, Carla. Maybe it’s time to move on.', 'Ya pasó mucho tiempo, Carla. Quizás sea hora de seguir adelante.', 'È passato tanto tempo, Carla. Forse è ora di andare avanti.', 'Ça fait longtemps, Carla. Il est peut-être temps d’avancer.')),
          tt(X('Cemitério de novo? Que coisa mórbida.', 'The cemetery again? How morbid.', '¿El cementerio otra vez? Qué morboso.', 'Di nuovo il cimitero? Che cosa macabra.', 'Encore le cimetière ? C’est morbide.'))];
        const r = await escolher(q, ops);
        if (r === 2) { await api.falaGrossa('carla', 'carla', ops[2], tt(X('Mórbido é não ter onde visitar quem você ama. Pode ir, {0}.', 'Morbid is having nowhere to visit the person you love. You can go, {0}.', 'Morboso es no tener dónde visitar a quien amas. Puedes irte, {0}.', 'Macabro è non avere un posto dove andare a trovare chi ami. Puoi andare, {0}.', 'Morbide, c’est de n’avoir nulle part où rendre visite à ceux qu’on aime. Tu peux y aller, {0}.'))); c.cena40 = 'grossa'; }
        else if (r === 0) {
          await fala('jog', ops[0]);
          await animar(700, (k) => { A.abaixaK = 1 - k; }); soltarAgacha(A); A.poseFn = null; A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
          cam(ladoDoPar(A, J, 3.0, 1.6, 1.25));
          await fala('carla', tt(X('...Sozinha. Faz doze anos que eu não sei fazer de outro jeito. Mas eu queria aprender.', '...Alone. For twelve years I haven’t known any other way. But I’d like to learn.', '...Sola. Hace doce años que no sé hacerlo de otra manera. Pero me gustaría aprender.', '...Da sola. Sono dodici anni che non so fare in un altro modo. Ma vorrei imparare.', '...Toute seule. Depuis douze ans, je ne sais pas faire autrement. Mais j’aimerais apprendre.')));
          await fala('carla', tt(X('Semana que vem eu trago flor. Uma só. Pra começar.', 'Next week I’ll bring flowers. Just one. To start.', 'La semana que viene traigo flores. Una sola. Para empezar.', 'La settimana prossima porto un fiore. Uno solo. Per cominciare.', 'La semaine prochaine, j’apporte une fleur. Une seule. Pour commencer.')));
          Dialogo.esconder(); await Dr().abraco(A, J, { ms: 2600, tapinha: false }); A.yawAlvo = J.yawAlvo = yawPara(T0.x - fx, T0.z - fz); Dr().atuar(A, 'peito', 2600); cam({ px: fx + 0.4, py: 1.7, pz: fz - 3.0, tx: fx + 0.3, ty: 0.9, tz: fz + 0.5, para: { px: fx + 0.4, py: 4.2, pz: fz - 6.2, tx: fx + 0.3, ty: 1.2, tz: fz + 1.5 }, ms: 4600 }); await esperar(2600);   // (8.2.3) os dois de frente para a lápide; a câmera sobe e vai embora
          c.cena40 = 'junto'; animoMais(); somarC(5); api.mariposa('lembra', 'carla');
        } else {
          await fala('jog', ops[1]);
          await fala('carla', tt(X('Seguir em frente pra onde? ...Eu sei que você falou com carinho. Só não sei como faz.', 'Move on to where? ...I know you meant it kindly. I just don’t know how.', '¿Seguir adelante hacia dónde? ...Sé que lo dijiste con cariño. Solo que no sé cómo se hace.', 'Andare avanti verso dove? ...So che l’hai detto con affetto. Solo che non so come si fa.', 'Avancer vers où ? ...Je sais que tu l’as dit avec gentillesse. Je ne sais juste pas comment on fait.')));
          c.cena40 = 'seguir'; somarC(2);
        }
        Dialogo.esconder(); await preto(true, 700);
      } finally { soltarCena(A); soltarJog(); fim('cena40'); dd().hora = Math.max(dd().hora, 11.0); terminar(); await preto(false, 500); }
    }

    // ---- 80: A RECEITA DO PAI (terça, 18h, na frente da casa dela)
    async function cena80() {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog, Pc = portaC(); if (!Pc) return; limparMissaoC(); comecar();
      const A = carlaDaCena(roupaDe({ onde: 'portaCena' }));
      try {
        await preto(true, 600);
        const C = Pc.C, tx = C.x + 1.7, tz = C.z + 2.1, sg = Pc.s;
        prop(mesaMassa(tx, tz)); const lix = prop(lixeiraMesh()); lix.position.set(C.x - 1.0, 0, C.z + 0.45);
        A.x = tx - 0.12; A.z = tz - 0.62 * sg; chao(A); A.yaw = A.yawAlvo = yawPara(0, sg); A.poseFn = poseMassa;
        Dr().por(J, tx + 3.8, tz + 4.4 * sg, Math.PI);
        zona(tx, tz, 14);
        const camL = { px: tx + 3.0, py: 1.7, pz: tz + 0.95, tx: tx - 0.15, ty: 1.0, tz: tz - 0.1 };
        cam({ px: tx - 1.5, py: 1.35, pz: tz + 1.9 * sg, tx: tx, ty: 0.95, tz: tz - 0.3 * sg, para: { px: tx - 2.7, py: 1.75, pz: tz + 1.5 * sg, tx: tx - 0.05, ty: 1.0, tz: tz }, ms: 4200 }); const vemJ = Dr().andarAte(J, [[tx + 0.1, tz + 0.78 * sg]], 1.6); await preto(false, 800); await vemJ; J.yawAlvo = yawPara(0, -sg); await esperar(500);   // (8.2.3) começa nas mãos dela na massa
        await fala('carla', tt(X('Chegou na hora. Tô fazendo a massa de domingo do meu pai. Tá tudo aqui, nesse caderno.', 'Right on time. I’m making my dad’s Sunday dough. It’s all here, in this notebook.', 'Llegaste justo. Estoy haciendo la masa de domingo de mi papá. Está todo aquí, en este cuaderno.', 'Arrivi giusto in tempo. Sto facendo l’impasto della domenica di mio padre. È tutto qui, in questo quaderno.', 'Pile à l’heure. Je fais la pâte du dimanche de mon père. Tout est là, dans ce carnet.')));
        Dr().detalhe({ x: tx, y: 0.9, z: tz }, { x: tx - 0.85, y: 1.75, z: tz + 0.3 * sg }, { ny: 0.36 }); await fala('carla', tt(X('Olha a letra dele: "Massa de domingo. Descansa a noite toda. Um fio de mel. Paciência." Paciência sublinhado três vezes.', 'Look at his handwriting: “Sunday dough. Rest all night. A drizzle of honey. Patience.” Patience underlined three times.', 'Mira su letra: “Masa de domingo. Descansa toda la noche. Un hilo de miel. Paciencia.” Paciencia subrayado tres veces.', 'Guarda la sua calligrafia: “Impasto della domenica. Riposa tutta la notte. Un filo di miele. Pazienza.” Pazienza sottolineato tre volte.', 'Regarde son écriture : « Pâte du dimanche. Repos toute la nuit. Un filet de miel. Patience. » Patience souligné trois fois.')));
        await fala('carla', tt(X('Na Forno a Lenha eu faço oitenta pizzas por noite e não sinto nada. Aqui, uma bola de massa e eu tô quase chorando.', 'At the Wood Oven I make eighty pizzas a night and feel nothing. Here, one ball of dough and I’m almost crying.', 'En Horno a Leña hago ochenta pizzas por noche y no siento nada. Aquí, una bola de masa y casi estoy llorando.', 'Al Forno a Legna faccio ottanta pizze a sera e non sento niente. Qui, una palla di impasto e sto quasi piangendo.', 'Au Feu de Bois, je fais quatre-vingts pizzas par soir et je ne ressens rien. Ici, une boule de pâte et je suis presque en larmes.')));
        await fala('carla', tt(X('Eu tô esgotada, {0}. Não é do forno. É de fazer o que eu amo do jeito dos outros.', 'I’m burned out, {0}. It’s not the oven. It’s doing what I love the way other people want.', 'Estoy agotada, {0}. No es el horno. Es hacer lo que amo a la manera de otros.', 'Sono esausta, {0}. Non è il forno. È fare quello che amo come vogliono gli altri.', 'Je suis épuisée, {0}. Ce n’est pas le four. C’est de faire ce que j’aime à la façon des autres.')));
        await fala('carla', tt(X('Sabe qual era o sonho do meu pai? Ter a pizzaria dele. Mas não uma pizzariazinha, não: uma GRANDE. Com o nome dele lá em cima e fila na porta.', 'You know what my dad’s dream was? To have his own pizzeria. And not a little one, no: a BIG one. With his name up top and a line at the door.', '¿Sabes cuál era el sueño de mi papá? Tener su propia pizzería. Y no una pizzería chiquita, no: una GRANDE. Con su nombre arriba y fila en la puerta.', 'Sai qual era il sogno di mio padre? Avere una pizzeria tutta sua. E non una pizzeriucola, no: una GRANDE. Col suo nome in alto e la fila alla porta.', 'Tu sais quel était le rêve de mon père ? Avoir sa propre pizzeria. Et pas une petite, hein : une GRANDE. Avec son nom en haut et la queue devant la porte.')));
        await fala('carla', tt(X('Só que nunca sobrava dinheiro. Ele passou a vida no forno dos outros, igual eu. Aí veio a doença... e o sonho foi ficando pra depois. O depois não chegou.', 'But there was never any money left over. He spent his life at other people’s ovens, just like me. Then the illness came... and the dream kept getting pushed back. Later never came.', 'Pero nunca sobraba plata. Se pasó la vida en el horno de otros, igual que yo. Después vino la enfermedad... y el sueño fue quedando para después. Y el después no llegó.', 'Solo che i soldi non bastavano mai. Ha passato la vita al forno degli altri, come me. Poi è arrivata la malattia... e il sogno è stato rimandato. Il dopo non è mai arrivato.', 'Sauf qu’il ne restait jamais d’argent. Il a passé sa vie au four des autres, comme moi. Puis la maladie est arrivée... et le rêve a été remis à plus tard. Le plus tard n’est jamais venu.')));
        A.poseFn = null; A.yawAlvo = A.yaw; const q = tt(X('O que você faria no meu lugar?', 'What would you do in my place?', '¿Qué harías en mi lugar?', 'Cosa faresti al mio posto?', 'Qu’est-ce que tu ferais à ma place ?'));
        await fala('carla', q);
        const ops = [tt(X('Começa. Do começo. Não precisa nascer grande, precisa ser sua.', 'Start. From the beginning. It doesn’t have to be big from day one, it has to be yours.', 'Empieza. Desde el principio. No tiene que nacer grande, tiene que ser tuya.', 'Comincia. Dall’inizio. Non deve nascere grande, deve essere tua.', 'Commence. Par le début. Pas besoin qu’elle soit grande tout de suite, il faut qu’elle soit à toi.')),
          tt(X('Emprego é emprego. Pelo menos é garantido.', 'A job is a job. At least it’s secure.', 'Un trabajo es un trabajo. Por lo menos es seguro.', 'Un lavoro è un lavoro. Almeno è sicuro.', 'Un boulot, c’est un boulot. Au moins, c’est sûr.')),
          tt(X('Pizzaria grande? Isso é coisa de sonhador.', 'A big pizzeria? That’s a dreamer’s thing.', '¿Una pizzería grande? Eso es cosa de soñadores.', 'Una pizzeria grande? Roba da sognatori.', 'Une grande pizzeria ? C’est un truc de rêveur.'))];
        const r = await escolher(q, ops); void sobreOmbro;
        if (r === 2) { await api.falaGrossa('carla', 'carla', ops[2], tt(X('Meu pai era sonhador. Eu tenho orgulho disso. Boa noite, {0}.', 'My dad was a dreamer. I’m proud of that. Good night, {0}.', 'Mi papá era soñador. Estoy orgullosa de eso. Buenas noches, {0}.', 'Mio padre era un sognatore. Ne sono orgogliosa. Buonanotte, {0}.', 'Mon père était un rêveur. J’en suis fière. Bonne nuit, {0}.'))); c.cena80 = 'grossa'; }
        else {
          await fala('jog', ops[r]);
          if (r === 0) { await fala('carla', tt(X('...Do começo. Engraçado, ele sempre falava do salão cheio. Nunca falou do primeiro dia.', '...From the beginning. Funny, he always talked about the packed dining room. He never talked about day one.', '...Desde el principio. Qué gracioso, él siempre hablaba del salón lleno. Nunca habló del primer día.', '...Dall’inizio. Buffo, lui parlava sempre della sala piena. Mai del primo giorno.', '...Par le début. C’est drôle, il parlait toujours de la salle pleine. Jamais du premier jour.'))); await fala('carla', tt(X('Eu tenho um dinheirinho guardado. A mãe ajudaria. E a casa tá aqui... dá pra começar daqui, né?', 'I have a little money saved. Mom would help. And the house is right here... I could start from here, right?', 'Tengo un poco de plata ahorrada. Mamá ayudaría. Y la casa está aquí... se puede empezar desde aquí, ¿no?', 'Ho qualche risparmio. La mamma mi aiuterebbe. E la casa è qui... si può cominciare da qui, no?', 'J’ai un peu d’argent de côté. Maman aiderait. Et la maison est là... je peux commencer d’ici, non ?'))); c.cena80 = 'abre'; animoMais(); somarC(5); api.mariposa('lembra', 'carla'); }
          else { await fala('carla', tt(X('É... garantido. Garantido o cansaço também. Mas eu entendo.', 'Yeah... secure. Secure exhaustion too. But I get it.', 'Sí... seguro. Seguro el cansancio también. Pero entiendo.', 'Già... sicuro. Sicura anche la stanchezza. Ma capisco.', 'Ouais... sûr. La fatigue aussi, c’est sûr. Mais je comprends.'))); c.cena80 = 'emprego'; somarC(2); }
          if ((c.animo | 0) >= 3) {                                        // ela amassa o maço e joga fora: PAROU DE FUMAR
            A.maco = naPonta(A, 'D', macoMesh()); A.maco.scale.setScalar(1.35);
            A.poseFn = (Ab, m) => { m.bracoD.rotation.z = 1.2; m.bracoD.rotation.x = 0.42; usarCotovelo(m.bracoD, 0, 1.05); if (m.cabecaLigada) usarCabeca(m, -0.2); };   // o maço na frente do peito, ela olhando para ele
            cam({ px: A.x + 2.3, py: 1.55, pz: A.z + 1.9, tx: A.x - 0.25, ty: 1.0, tz: A.z + 0.15, linhas: 2 });   // ela inteira com o maço, a mesa e a lixeira
            await fala('carla', tt(X('E isso aqui...', 'And this...', 'Y esto...', 'E questo...', 'Et ça...')));
            await animar(600, (k) => { if (A.maco) A.maco.scale.set(1.35, 1.35 * (1 - k * 0.55), 1.35 * (1 - k * 0.3)); });
            await fala('carla', tt(X('...o dragão não aprova.', '...the dragon doesn’t approve.', '...el dragón no lo aprueba.', '...il drago non lo approva.', '...le dragon n’approuve pas.')));
            cam({ px: C.x + 0.7, py: 1.9, pz: C.z + 5.2, tx: C.x + 0.4, ty: 0.7, tz: C.z + 0.9 });   // aberta: ela, a porta e a lixeira
            A.yawAlvo = yawPara(C.x - 1.0 - A.x, C.z + 0.45 - A.z); await esperar(500);
            const p0 = new THREE.Vector3(); A.maco.updateWorldMatrix(true, true); A.maco.getWorldPosition(p0); S().grupo.worldToLocal(p0);
            soltar(A.maco); A.maco = null; const vo = prop(macoMesh()); vo.scale.set(1.35, 0.6, 0.95); vo.position.copy(p0);
            A.poseFn = (Ab, m) => { m.bracoD.rotation.z = 1.55; m.bracoD.rotation.x = 0.1; usarCotovelo(m.bracoD, 0, 0.25); };
            const bx = C.x - 1.0, bz = C.z + 0.45; await animar(650, (k) => { vo.position.set(p0.x + (bx - p0.x) * k, p0.y + (0.66 - p0.y) * k + Math.sin(k * Math.PI) * 0.45, p0.z + (bz - p0.z) * k); });
            soltar(vo); A.poseFn = null; A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); cam(camL);
            await fala('carla', tt(X('Se eu vou fazer isso, eu quero estar aqui pra ver dar certo.', 'If I’m going to do this, I want to be around to see it work.', 'Si voy a hacer esto, quiero estar aquí para ver que funcione.', 'Se devo farlo, voglio esserci per vederlo funzionare.', 'Si je fais ça, je veux être là pour voir que ça marche.')));
            c.parou = dia(); api.mariposa('historia');
          } else await fala('carla', tt(X('Vou pensar. De verdade. Obrigada por ficar.', 'I’ll think about it. Really. Thanks for staying.', 'Lo voy a pensar. De verdad. Gracias por quedarte.', 'Ci penserò. Davvero. Grazie per essere rimasto.|Ci penserò. Davvero. Grazie per essere rimasta.', 'Je vais y réfléchir. Vraiment. Merci d’être resté.|Je vais y réfléchir. Vraiment. Merci d’être restée.')));
        }
        Dialogo.esconder(); await preto(true, 700);
      } finally { soltarCena(A); soltarJog(); fim('cena80'); dd().hora = Math.max(dd().hora, 18.9); terminar(); await preto(false, 500); }
    }

    // ---- 100: CARLA’S PIZZA (domingo, 18h, a inauguração na casa dela)
    async function cena100() {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog, Pc = portaC(), Pz = s.pizzaria; if (!Pc) return; limparMissaoC(); comecar();
      const A = carlaDaCena('loja');
      try {
        await preto(true, 600);
        M.fachadaCena = true; visuais();
        const C = Pc.C, T0 = LJ.mesas[1], tx = C.x + T0.x, tz = C.z + T0.z;
        A.x = C.x + 1.0; A.z = C.z + 1.85; chao(A); A.yaw = A.yawAlvo = yawPara(0.3, 1);
        Dr().por(J, C.x + 5.2, C.z + 8.6, yawPara(-1, -1)); const vis = [Dr().gente(7101, true, C.x + 4.7, C.z + 2.2, Math.PI), Dr().gente(7102, false, C.x + 4.9, C.z + 3.4, Math.PI * 0.8), Dr().gente(7104, true, C.x - 1.5, C.z + 3.3, -0.4)]; M.fica = vis;   // (8.2.3) os vizinhos já estão lá para a surpresa
        zona(C.x + 1.5, C.z + 2, 16); luz(0xffe0b0, 0.9, 9, C.x + 1.8, 2.3, C.z + 2.4);
        cam({ px: C.x + 3.4, py: 2.3, pz: C.z + 9.2, tx: C.x + 1.9, ty: 1.7, tz: C.z + 0.6 });
        const vemJ = Dr().andarAte(J, [[C.x + 2.7, C.z + 4.4]], 1.6); await preto(false, 900); await vemJ; J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); Dr().atuar(A, 'viva', 1500); for (const V of vis) Dr().atuar(V, 'palmas', 2600); Dr().confete(C.x + 1.8, 2.0, C.z + 2.6); await esperar(1300);
        await fala('carla', tt(X('Surpresa! ...Bem-vindo à Carla’s Pizza.|Surpresa! ...Bem-vinda à Carla’s Pizza.', 'Surprise! ...Welcome to Carla’s Pizza.', '¡Sorpresa! ...Bienvenido a Carla’s Pizza.|¡Sorpresa! ...Bienvenida a Carla’s Pizza.', 'Sorpresa! ...Benvenuto da Carla’s Pizza.|Sorpresa! ...Benvenuta da Carla’s Pizza.', 'Surprise ! ...Bienvenue chez Carla’s Pizza.')));
        Dialogo.esconder(); cam({ px: C.x + 0.2, py: 1.8, pz: C.z + 6.4, tx: C.x + 1.7, ty: 1.1, tz: C.z + 2.2, linhas: 0 }); await Dr().andarAte(J, [[C.x + 2.3, C.z + 2.75]], 1.2); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
        await fala('carla', tt(X('Não é a pizzaria grande que o meu pai sonhava. Ainda. Mas toda pizzaria grande começou pequena em algum lugar. A minha começa aqui.', 'It’s not the big pizzeria my dad dreamed of. Not yet. But every big pizzeria started small somewhere. Mine starts here.', 'No es la pizzería grande que soñaba mi papá. Todavía. Pero toda pizzería grande empezó chiquita en algún lugar. La mía empieza aquí.', 'Non è la pizzeria grande che sognava mio padre. Non ancora. Ma ogni pizzeria grande è cominciata piccola da qualche parte. La mia comincia qui.', 'Ce n’est pas la grande pizzeria dont rêvait mon père. Pas encore. Mais toutes les grandes pizzerias ont commencé petites quelque part. La mienne commence ici.')));
        Dialogo.esconder();
        // na mesinha: ela tira a primeira pizza do forninho, traz na pá e senta com ele (sem apagar a tela)
        for (const V of vis) { Dr().atuar(V, null); } andar(vis[0], [[C.x + 7.5, C.z + 3.0]], 1.1); andar(vis[1], [[C.x + 8.5, C.z + 4.4]], 1.1); andar(vis[2], [[C.x - 4.5, C.z + 5.0]], 1.1);
        const pz = Pz && Pz.meshPizza ? prop(Pz.meshPizza('calabresa')) : null; if (pz) { pz.visible = false; pz.scale.setScalar(0.85); }
        cam({ px: tx - 2.4, py: 1.9, pz: tz + 3.4, tx: tx - 0.2, ty: 0.95, tz: tz - 0.6, para: { px: tx - 0.6, py: 1.75, pz: tz + 3.8, tx: tx, ty: 0.9, tz: tz - 0.1 }, ms: 5200 });
        const sentaJ = Dr().sentarNo(J, { x: tx + BQ, z: tz, yaw: Math.PI, h: 0.5 }).then(() => { J.poseFn = poseColo; });
        await andar(A, [[C.x + 1.9, C.z + 1.75]], 1.3); A.yawAlvo = yawPara(0, -1); Dr().atuar(A, 'aponta', 800); await esperar(800); if (pz) { pz.visible = true; A.m.corpo.add(pz); pz.position.set(0.52, 1.0, 0); } const leva = (Q, m) => { for (const [b, g] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.85; b.rotation.x = g * -0.02; usarCotovelo(b, 0, 0.7); } }; A.poseFn = leva;
        await andar(A, [[tx - BQ - 0.35, tz - 0.75], [tx - BQ - 0.45, tz - 0.1]], 1.25); await sentaJ; A.yaw = A.yawAlvo = 0; if (pz) { const w = new THREE.Vector3(); pz.updateWorldMatrix(true, false); pz.getWorldPosition(w); S().grupo.worldToLocal(w); pz.parent.remove(pz); prop(pz); await Dr().tween(420, (k) => { pz.position.set(w.x + (tx - w.x) * k, w.y + (0.775 - w.y) * k, w.z + (tz - w.z) * k); }); } A.poseFn = null;
        await Dr().sentarNo(A, { x: tx - BQ, z: tz, yaw: 0, h: 0.5 }); A.poseFn = poseColo;
        const camM = { px: tx + 0.1, py: 1.65, pz: tz + 3.7, tx, ty: 1.0, tz };
        cam(camM); await esperar(400);
        await fala('carla', tt(X('A primeira pizza da casa é sua. Massa de domingo do Seu Ângelo. Descansou a noite toda.', 'The first pizza of the house is yours. Mr. Ângelo’s Sunday dough. It rested all night.', 'La primera pizza de la casa es tuya. Masa de domingo de Don Ângelo. Descansó toda la noche.', 'La prima pizza della casa è tua. Impasto della domenica del signor Ângelo. Ha riposato tutta la notte.', 'La première pizza de la maison est pour toi. La pâte du dimanche de M. Ângelo. Elle a reposé toute la nuit.')));
        await fala('carla', tt(X('Eu não sei se vai dar certo. Mas pela primeira vez em doze anos eu acordei querendo que o dia chegasse.', 'I don’t know if it’ll work. But for the first time in twelve years I woke up wanting the day to come.', 'No sé si va a funcionar. Pero por primera vez en doce años me desperté queriendo que llegara el día.', 'Non so se funzionerà. Ma per la prima volta in dodici anni mi sono svegliata con la voglia che arrivasse il giorno.', 'Je ne sais pas si ça va marcher. Mais pour la première fois en douze ans, je me suis réveillée en ayant envie que la journée arrive.')));
        await fala('carla', tt(X('Você apareceu no píer quando eu não queria ver ninguém. E ficou. Eu nunca vou esquecer isso.', 'You showed up at the pier when I didn’t want to see anyone. And you stayed. I’ll never forget that.', 'Apareciste en el muelle cuando yo no quería ver a nadie. Y te quedaste. Nunca lo voy a olvidar.', 'Sei arrivato al pontile quando non volevo vedere nessuno. E sei rimasto. Non lo dimenticherò mai.|Sei arrivata al pontile quando non volevo vedere nessuno. E sei rimasta. Non lo dimenticherò mai.', 'Tu es arrivé au ponton quand je ne voulais voir personne. Et tu es resté. Je ne l’oublierai jamais.|Tu es arrivée au ponton quand je ne voulais voir personne. Et tu es restée. Je ne l’oublierai jamais.')));
        const abraco = async () => {
          Dialogo.esconder(); A.poseFn = J.poseFn = null; const hz = tz + 1.25;   // levantam e se abraçam na frente da mesinha, com o varal de luzes atrás
          await Promise.all([Dr().levantarDo(A), Dr().levantarDo(J)]); await Promise.all([Dr().andarAte(A, [[tx - BQ, hz], [tx - 0.55, hz]], 1.3), Dr().andarAte(J, [[tx + BQ, hz], [tx + 0.55, hz]], 1.3)]); await Dr().abraco(A, J, { ms: 3000, coracao: api.relPode('carla') });
        };
        let q, ops; const rom = !fem() && api.relPode('carla');           // (8.2.3) ela já é adulta: a conversa de romance só existe depois dos 18 do jogador. Antes, a cena é de amizade
        if (rom) {
          q = tt(X('Posso te perguntar uma coisa? ...O que a gente é, {0}?', 'Can I ask you something? ...What are we, {0}?', '¿Puedo preguntarte algo? ...¿Qué somos, {0}?', 'Posso chiederti una cosa? ...Cosa siamo noi, {0}?', 'Je peux te demander quelque chose ? ...On est quoi, nous deux, {0} ?'));
          ops = [tt(X('Eu queria ser mais que seu amigo. Se você quiser.', 'I’d like to be more than your friend. If you want.', 'Me gustaría ser más que tu amigo. Si tú quieres.', 'Vorrei essere più di un amico. Se vuoi.', 'J’aimerais être plus que ton ami. Si tu veux.')),
            tt(X('Seu amigo. Pra tudo, sempre.', 'Your friend. For everything, always.', 'Tu amigo. Para todo, siempre.', 'Il tuo amico. Per tutto, sempre.', 'Ton ami. Pour tout, toujours.')),
            tt(X('Não sei ainda. Mas quero estar por perto.', 'I don’t know yet. But I want to be around.', 'Todavía no sé. Pero quiero estar cerca.', 'Non lo so ancora. Ma voglio starti vicino.', 'Je ne sais pas encore. Mais je veux être là.')),
            tt(X('Sei lá, Carla. Você que inventou esse clima.', 'I don’t know, Carla. You’re the one making this weird.', 'Qué sé yo, Carla. Tú armaste este clima.', 'Boh, Carla. Sei tu che hai creato quest’atmosfera.', 'J’en sais rien, Carla. C’est toi qui crées cette ambiance.'))];
        } else if (!fem()) {
          q = tt(X('Sabe o que você é pra mim, {0}? O amigo que eu não sabia que precisava.', 'You know what you are to me, {0}? The friend I didn’t know I needed.', '¿Sabes qué eres para mí, {0}? El amigo que no sabía que necesitaba.', 'Sai cosa sei per me, {0}? L’amico di cui non sapevo di avere bisogno.', 'Tu sais ce que tu es pour moi, {0} ? L’ami dont je ne savais pas que j’avais besoin.'));
          ops = [tt(X('E você é a minha amiga. Pra tudo, sempre.', 'And you’re my friend. For everything, always.', 'Y tú eres mi amiga. Para todo, siempre.', 'E tu sei la mia amica. Per tutto, sempre.', 'Et toi, tu es mon amie. Pour tout, toujours.')),
            tt(X('Eu tô muito orgulhoso de você, Carla.', 'I’m so proud of you, Carla. Really.', 'Estoy muy orgulloso de ti, Carla.', 'Sono tanto orgoglioso di te, Carla.', 'Je suis tellement fier de toi, Carla.')),
            tt(X('Tá, tá, menos drama. Cadê a pizza?', 'Okay, okay, less drama. Where’s the pizza?', 'Ya, ya, menos drama. ¿Dónde está la pizza?', 'Sì, sì, meno drammi. Dov’è la pizza?', 'Oui, oui, moins de drame. Elle est où, la pizza ?'))];
        } else {
          q = tt(X('Sabe o que você é pra mim, {0}? A amiga que eu não sabia que precisava.', 'You know what you are to me, {0}? The friend I didn’t know I needed.', '¿Sabes qué eres para mí, {0}? La amiga que no sabía que necesitaba.', 'Sai cosa sei per me, {0}? L’amica di cui non sapevo di avere bisogno.', 'Tu sais ce que tu es pour moi, {0} ? L’amie dont je ne savais pas avoir besoin.'));
          ops = [tt(X('E você é a minha. Pra tudo, sempre.', 'And you’re mine. For everything, always.', 'Y tú eres la mía. Para todo, siempre.', 'E tu sei la mia. Per tutto, sempre.', 'Et toi, tu es la mienne. Pour tout, toujours.')),
            tt(X('Eu tô muito orgulhosa de você, Carla.', 'I’m so proud of you, Carla.', 'Estoy muy orgullosa de ti, Carla.', 'Sono tanto orgogliosa di te, Carla.', 'Je suis tellement fière de toi, Carla.')),
            tt(X('Tá, tá, menos drama. Cadê a pizza?', 'Okay, okay, less drama. Where’s the pizza?', 'Ya, ya, menos drama. ¿Dónde está la pizza?', 'Sì, sì, meno drammi. Dov’è la pizza?', 'Oui, oui, moins de drame. Elle est où, la pizza ?'))];
        }
        await fala('carla', q);
        const r = await escolher(q, ops), rude = r === ops.length - 1;
        if (rude) { await api.falaGrossa('carla', 'carla', ops[r], tt(X('...Tá. Esquece. Come a pizza enquanto tá quente.', '...Fine. Forget it. Eat the pizza while it’s hot.', '...Bueno. Olvídalo. Come la pizza mientras está caliente.', '...Va bene. Lascia perdere. Mangia la pizza finché è calda.', '...D’accord. Laisse tomber. Mange la pizza tant qu’elle est chaude.'))); c.cena100 = 'grossa'; api.mariposa('lembra', 'carla'); }
        else {
          await fala('jog', ops[r]);
          if (rom && r === 0) { await fala('carla', tt(X('...Eu quero. Devagar, do jeito da massa de domingo. Mas eu quero.', '...I want that. Slowly, like Sunday dough. But I want it.', '...Yo quiero. Despacio, como la masa de domingo. Pero quiero.', '...Lo voglio. Piano, come l’impasto della domenica. Ma lo voglio.', '...J’en ai envie. Doucement, comme la pâte du dimanche. Mais j’en ai envie.'))); await abraco(); c.cena100 = 'romance'; somarC(6); }
          else if (rom && r === 2) { await fala('carla', tt(X('Por perto já tá ótimo. Sem pressa.', 'Around is already great. No rush.', 'Cerca ya está genial. Sin prisa.', 'Vicino va già benissimo. Senza fretta.', 'Être là, c’est déjà super. Sans se presser.'))); c.cena100 = 'talvez'; somarC(3); }
          else if (rom) { await fala('carla', tt(X('Amigo pra tudo. Isso vale mais que pizza de graça. Que você também vai ter, tá?', 'A friend for everything. That’s worth more than free pizza. Which you’ll also get, okay?', 'Amigo para todo. Eso vale más que pizza gratis. Que también vas a tener, ¿eh?', 'Un amico per tutto. Vale più della pizza gratis. Che avrai anche tu, eh?', 'Un ami pour tout. Ça vaut plus que de la pizza gratuite. Que tu auras aussi, hein ?'))); await abraco(); c.cena100 = 'amizade'; somarC(5); }
          else if (r === 0) { await fala('carla', tt(X('Pra tudo, sempre. Vem cá.', 'For everything, always. Come here.', 'Para todo, siempre. Ven acá.', 'Per tutto, sempre. Vieni qua.', 'Pour tout, toujours. Viens là.'))); await abraco(); c.cena100 = 'amizade'; somarC(5); }
          else { await fala('carla', tt(X('Fala de novo? Eu quero guardar essa.', 'Say it again? I want to keep that one.', '¿Lo dices de nuevo? Quiero guardarme esa.', 'Lo ripeti? Voglio tenermela.', 'Tu peux le redire ? Je veux garder celle-là.'))); await abraco(); c.cena100 = 'orgulho'; somarC(5); }
        }
        if (!A.sentado) cam({ px: A.x - 1.8, py: 1.6, pz: A.z + 3.0, tx: A.x + 0.2, ty: 1.2, tz: A.z + 0.5 });
        await fala('carla', tt(X('Quarta a domingo, das 17h às 22h. E pra você é mais barato. Não conta pro Mário.', 'Wednesday to Sunday, 5 to 10 PM. And it’s cheaper for you. Don’t tell Mário.', 'De miércoles a domingo, de 17h a 22h. Y para ti es más barato. No le cuentes a Mário.', 'Da mercoledì a domenica, dalle 17 alle 22. E per te costa meno. Non dirlo a Mário.', 'Du mercredi au dimanche, de 17 h à 22 h. Et pour toi, c’est moins cher. Ne le dis pas à Mário.')));
        Dialogo.esconder(); cam({ px: C.x + 1.4, py: 2.2, pz: C.z + 7.0, tx: C.x + 1.8, ty: 1.5, tz: C.z + 1.2, para: { px: C.x + 5.2, py: 5.0, pz: C.z + 11.5, tx: C.x + 1.8, ty: 1.6, tz: C.z + 1.0 }, ms: 5200 }); await esperar(2900); await preto(true, 700);   // (8.2.3) a lojinha acesa vai ficando pequena na noite
        c.loja = { dia: dia() }; if (!c.saiu) c.saiu = dia(); gravar();
      } finally {
        M.fachadaCena = false; soltarCena(A); soltarJog(); fim('cena100'); dd().hora = Math.max(dd().hora, 19.4); terminar(); await preto(false, 500);
        if (CA().loja) { api.aviso(T(TX.abriu)); setTimeout(() => { if (S() && S().modo === 'livre') api.aviso(''); }, 4200); }
      }
    }

    // ================================================================ OS ENCONTROS (só jogador; segunda à tarde)
    // ---- a despedida (no lugar do encontro): abraço · beijo (60 corações ou namorando) · toca aqui
    async function despedida(A, c0, u, mudo, saida) {
      const s = S(), J = s.jog, c = CA(), ux = u.x, uz = u.z, px = -uz, pz = ux;
      A.x = c0.x - ux * 0.5; A.z = c0.z - uz * 0.5; J.x = c0.x + ux * 0.5; J.z = c0.z + uz * 0.5; chao(A); chao(J); J.rota = null;
      A.yaw = A.yawAlvo = yawPara(ux * 0.6 + px, uz * 0.6 + pz); J.yaw = J.yawAlvo = yawPara(-ux * 0.6 + px, -uz * 0.6 + pz);
      cam({ px: c0.x + px * 4.2, py: 1.75, pz: c0.z + pz * 4.2, tx: c0.x, ty: 0.95, tz: c0.z }); zona(c0.x, c0.z, 14);
      await preto(false, 700); await esperar(300);
      const podeBeijo = !!c.namorando || api.relPode('carla') && api.Amizade.valor('carla') >= (api.BEIJO_MIN || 60);
      const r = await escolher(T(TX.comoDespede), [T(TX.abracar), T(TX.beijar), T(TX.toca)]);
      const de = (d) => { A.x = c0.x - ux * d / 2; A.z = c0.z - uz * d / 2; J.x = c0.x + ux * d / 2; J.z = c0.z + uz * d / 2; A.yaw = A.yawAlvo = yawPara(ux, uz); J.yaw = J.yawAlvo = yawPara(-ux, -uz); };
      let beijou = false;
      if (r === 0) { de(api.ABRACO_D); A.gesto = J.gesto = 'abraco'; await esperar(3200); }
      else if (r === 1 && podeBeijo) { de(api.BEIJO_D || 0.66); A.gesto = J.gesto = 'beijo'; api.coracoes(c0.x, 1.8, c0.z); api.mariposa('beijo', 'carla'); await esperar(2500); beijou = true; api.relBeijo('carla'); }
      else if (r === 1) {
        await fala('carla', tt(X('Calma... eu ainda tô aprendendo a respirar. Um passo de cada vez, tá?', 'Easy... I’m still learning how to breathe. One step at a time, okay?', 'Tranquilo... todavía estoy aprendiendo a respirar. Un paso a la vez, ¿sí?', 'Calma... sto ancora imparando a respirare. Un passo alla volta, ok?', 'Doucement... j’apprends encore à respirer. Un pas à la fois, d’accord ?')));
        de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300);
      } else { de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300); A.gesto = J.gesto = 'ri'; await esperar(800); }
      A.gesto = J.gesto = null; A.x = c0.x - ux * 0.5; A.z = c0.z - uz * 0.5; J.x = c0.x + ux * 0.5; J.z = c0.z + uz * 0.5;
      A.yawAlvo = yawPara(ux + px * 0.45, uz + pz * 0.45); J.yawAlvo = yawPara(-ux + px * 0.45, -uz + pz * 0.45);
      if (!mudo) {
        if (c.namorando) await fala('carla', tt(X('Até amanhã, meu bem. Hoje eu vou dormir. Prometo.', 'See you tomorrow, babe. Tonight I’m going to sleep. I promise.', 'Hasta mañana, mi amor. Hoy voy a dormir. Lo prometo.', 'A domani, amore. Stanotte dormirò. Promesso.', 'À demain, mon cœur. Cette nuit, je vais dormir. Promis.')));
        else if (beijou) await fala('carla', tt(X('...Hoje eu vou dormir sorrindo. Fazia tempo.', '...Tonight I’ll fall asleep smiling. It’s been a while.', '...Hoy me voy a dormir sonriendo. Hacía tiempo.', '...Stanotte mi addormenterò sorridendo. Era tanto che non succedeva.', '...Ce soir, je vais m’endormir en souriant. Ça faisait longtemps.')));
        else await fala('carla', tt(X('Obrigada pela noite, {0}. Foi leve. Fazia tempo que nada era leve.', 'Thanks for tonight, {0}. It was light. Nothing had felt light in a long time.', 'Gracias por la noche, {0}. Fue liviana. Hacía mucho que nada era liviano.', 'Grazie per la serata, {0}. È stata leggera. Era tanto che niente era leggero.', 'Merci pour la soirée, {0}. C’était léger. Ça faisait longtemps que rien n’était léger.')));
        Dialogo.esconder();
      }
      A.gesto = 'acena'; await esperar(1000); A.gesto = null;
      A.correndo = false; A.sentado = false;   // sai andando (não correndo)
      const vai = andar(A, saida || [[A.x - ux * 3.2 - px * 0.8, A.z - uz * 3.2 - pz * 0.8], [A.x - ux * 6 - px * 1.2, A.z - uz * 6 - pz * 1.2]], 1.4);
      await esperar(1500); await preto(true, 600); await vai; some();
    }
    async function encontro(E) {
      if (M.cena) return; const c = CA();
      E.feito = true; c.encontros = (c.encontros | 0) + 1; api.gravar('chegada'); limparMissaoC();
      try {
        if (E.lugar === 'pier') await encontroPier(true);
        else if (E.lugar === 'praca') await encontroPraca();
        else if (E.lugar === 'deque') await encontroDeque();
        else await encontroRole();
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } await preto(false, 200); }
      finally { soltarCena(M.A); some(); soltarJog(); gravar(); dd().hora = Math.max(dd().hora, (E.hora || 18) + 1.3); terminar(); await preto(false, 500); }
    }
    // 1º: o PÔR DO SOL na ponta do píer (sentados, as pernas para fora)
    async function encontroPier(falas) {
      comecar(); const s = S(), J = s.jog, A = carlaDaCena('encontro'), P = api.PIER, xP = P.x0, zM = (P.z0 + P.z1) / 2, c = CA();
      await preto(true, 500);
      const xs = xP + 0.25;
      sentarEm(A, xs, zM - 0.5, Math.PI, 0.47); sentarEm(J, xs, zM + 0.5, Math.PI, 0.47); A.chao = J.chao = true; A.fase = 0.4; J.fase = 2.1;
      A.poseFn = posePierOlha; J.poseFn = posePierOlha; zona(xP + 4, zM, 14);
      cam({ px: xP + 3.0, py: 2.4, pz: zM + 2.0, tx: xP - 4.5, ty: 0.35, tz: zM - 0.7 });
      await preto(false, 800); await esperar(1600);
      cam({ px: xP - 3.4, py: 1.95, pz: zM + 0.15, tx: xP + 0.15, ty: 0.55, tz: zM });
      if (falas) {
        await fala('carla', tt(X('Pôr do sol de segunda. É o melhor da semana, porque quase ninguém vê.', 'A Monday sunset. It’s the best of the week, because almost nobody sees it.', 'Atardecer de lunes. Es el mejor de la semana, porque casi nadie lo ve.', 'Il tramonto del lunedì. È il migliore della settimana, perché quasi nessuno lo vede.', 'Le coucher de soleil du lundi. C’est le meilleur de la semaine, parce que presque personne ne le voit.')));
        await fala('carla', c.parou ? tt(X('Antes eu vinha aqui pra fumar. Agora eu venho ver o céu mudar de cor.', 'I used to come here to smoke. Now I come to watch the sky change color.', 'Antes venía aquí a fumar. Ahora vengo a ver el cielo cambiar de color.', 'Prima venivo qui per fumare. Adesso vengo a vedere il cielo cambiare colore.', 'Avant, je venais ici pour fumer. Maintenant, je viens voir le ciel changer de couleur.'))
          : tt(X('Hoje eu não vou fumar. Quero sentir o cheiro do lago.', 'I’m not smoking today. I want to smell the lake.', 'Hoy no voy a fumar. Quiero sentir el olor del lago.', 'Oggi non fumo. Voglio sentire l’odore del lago.', 'Aujourd’hui, je ne fume pas. Je veux sentir l’odeur du lac.')));
        const q = tt(X('Me conta uma coisa que ninguém sabe de você.', 'Tell me something nobody knows about you.', 'Cuéntame algo que nadie sepa de ti.', 'Dimmi una cosa che nessuno sa di te.', 'Dis-moi quelque chose que personne ne sait sur toi.'));
        await fala('carla', q);
        const ops = [tt(X('Eu tenho medo de não ser bom o suficiente.', 'I’m afraid of not being good enough.', 'Tengo miedo de no ser lo suficientemente bueno.', 'Ho paura di non essere abbastanza bravo.', 'J’ai peur de ne pas être assez bon.')), tt(X('Eu choro em filme de cachorro. Todos.', 'I cry at dog movies. All of them.', 'Lloro con las películas de perros. Con todas.', 'Piango con i film sui cani. Tutti.', 'Je pleure devant les films de chiens. Tous.')), tt(X('Que eu tô gostando muito de estar aqui.', 'That I’m really enjoying being here.', 'Que me está gustando mucho estar aquí.', 'Che mi sta piacendo tanto stare qui.', 'Que j’aime beaucoup être ici.'))];
        const r = await escolher(q, ops); await fala('jog', ops[r]);
        await fala('carla', r === 0 ? tt(X('Bem-vindo ao clube. A gente faz camiseta.', 'Welcome to the club. We make T-shirts.', 'Bienvenido al club. Hacemos remeras.', 'Benvenuto nel club. Facciamo le magliette.', 'Bienvenue au club. On fait des t-shirts.'))
          : r === 1 ? tt(X('TODOS? ...Tá, a gente vai ver um juntos. Eu levo o lenço.', 'ALL of them? ...Okay, we’re watching one together. I’ll bring the tissues.', '¿TODAS? ...Bueno, vamos a ver una juntos. Yo llevo los pañuelos.', 'TUTTI? ...Va bene, ne guardiamo uno insieme. Porto io i fazzoletti.', 'TOUS ? ...Bon, on va en regarder un ensemble. J’apporte les mouchoirs.'))
            : tt(X('...Eu também. Bastante.', '...Me too. A lot.', '...Yo también. Mucho.', '...Anche a me. Tanto.', '...Moi aussi. Beaucoup.')));
        somarC(4); Dialogo.esconder();
      } else await esperar(2600);
      await preto(true, 700);
      for (const B of [A, J]) { B.poseFn = null; B.sentado = false; B.chao = false; B.y = 0; }
      const c0 = { x: P.x1 + 2.6, z: zM + 0.6 }; await despedida(A, c0, { x: 1, z: 0 }, !falas, [[c0.x - 0.5, c0.z - 1.8], [c0.x + 1.8, c0.z - 3.0], [c0.x + 3.2, c0.z - 5.6]]);   // ela vai pela beira, para longe da câmera
    }
    // 2º: a PRAÇA (um banco, uma fatia de pizza cada um)
    async function encontroPraca() {
      comecar(); const s = S(), J = s.jog, A = carlaDaCena('encontro'), L0 = lugar('praca'), Pz = s.pizzaria; if (!L0) throw new Error('sem banco');
      await preto(true, 500);
      const B = L0.B, [l0, l1] = B.lugares; zona(B.x, B.z, 12);
      sentarA(A, l0); sentarA(J, l1); A.assentoUsado = l0;
      A.poseFn = J.poseFn = poseColo;
      const fx = Math.cos(l0.yaw), fz = -Math.sin(l0.yaw);
      cam({ px: B.x + fx * 3.4, py: 1.5, pz: B.z + fz * 3.4, tx: B.x, ty: 0.85, tz: B.z });
      await preto(false, 700); await esperar(500);
      await fala('carla', tt(X('Eu ia trazer duas fatias. Aí fiquei com vergonha de aparecer num encontro com pizza na mão. Trouxe só eu mesma.', 'I was going to bring two slices. Then I got embarrassed about showing up to a date with pizza in my hand. I just brought myself.', 'Iba a traer dos porciones. Pero me dio vergüenza aparecer en una cita con pizza en la mano. Traje solo a mí misma.', 'Volevo portare due fette. Poi mi sono vergognata di presentarmi a un appuntamento con la pizza in mano. Ho portato solo me stessa.', 'J’allais apporter deux parts. Puis j’ai eu honte d’arriver à un rendez-vous avec une pizza à la main. Je n’ai apporté que moi.')));
      const q = tt(X('Se você pudesse voltar no tempo, pra quando voltaria?', 'If you could go back in time, when would you go?', 'Si pudieras volver en el tiempo, ¿a cuándo volverías?', 'Se potessi tornare indietro nel tempo, a quando torneresti?', 'Si tu pouvais remonter le temps, tu reviendrais à quand ?'));
      await fala('carla', q);
      const ops = [tt(X('Pra hoje, de novo.', 'To today, again.', 'A hoy, otra vez.', 'A oggi, di nuovo.', 'À aujourd’hui, encore.')), tt(X('Pra minha infância, jogando bola na rua.', 'To my childhood, playing ball in the street.', 'A mi infancia, jugando a la pelota en la calle.', 'Alla mia infanzia, a giocare a pallone per strada.', 'À mon enfance, à jouer au ballon dans la rue.')), tt(X('Pra nenhum lugar. Daqui pra frente.', 'Nowhere. From here on.', 'A ningún lado. De aquí en adelante.', 'Da nessuna parte. Da qui in avanti.', 'Nulle part. À partir de maintenant.'))];
      const r = await escolher(q, ops); await fala('jog', ops[r]);
      await fala('carla', r === 0 ? tt(X('...Resposta boa demais. Você ensaiou?', '...Way too good an answer. Did you rehearse?', '...Respuesta demasiado buena. ¿La ensayaste?', '...Risposta fin troppo bella. L’hai provata?', '...Réponse beaucoup trop bien. Tu l’as répétée ?'))
        : r === 1 ? tt(X('Eu te imagino pequeno, todo ralado. Fofo.', 'I can picture you little, all scraped up. Cute.', 'Te imagino chiquito, todo raspado. Tierno.', 'Ti immagino piccolo, tutto sbucciato. Carino.', 'Je t’imagine petit, tout écorché. Mignon.'))
          : tt(X('Daqui pra frente. Eu tô aprendendo a gostar dessa frase.', 'From here on. I’m learning to like that phrase.', 'De aquí en adelante. Estoy aprendiendo a querer esa frase.', 'Da qui in avanti. Sto imparando ad amare questa frase.', 'À partir de maintenant. J’apprends à aimer cette phrase.')));
      somarC(4); Dialogo.esconder(); await preto(true, 700);
      A.poseFn = J.poseFn = null;
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null; if (l1.ocupado === J) l1.ocupado = null;
      levantarAtor(A, l0.x + fx * 0.9, l0.z + fz * 0.9); J.sentado = false;
      await despedida(A, { x: B.x + fx * 1.6, z: B.z + fz * 1.6 }, { x: fz, z: -fx }, false);
    }
    // 3º: o DEQUE do lago (a lua nascendo)
    async function encontroDeque() {
      comecar(); const s = S(), J = s.jog, A = carlaDaCena('encontro'), b = bancoDeque(); if (b.length < 2) throw new Error('sem banco');
      await preto(true, 500);
      const [l0, l1] = b; zona(l0.x, l0.z, 12);
      for (const a of b) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null;
      sentarA(A, l0); sentarA(J, l1); A.assentoUsado = l0; A.poseFn = J.poseFn = poseDeque;
      const f = frente({ x: (l0.x + l1.x) / 2, z: (l0.z + l1.z) / 2, yaw: l0.yaw }, 4.3);
      luz(0xb8c8ff, 0.7, 9, f.x, 3.2, f.z);
      cam({ px: f.x, py: 1.95, pz: f.z, tx: (l0.x + l1.x) / 2, ty: 1.05, tz: (l0.z + l1.z) / 2 });
      await preto(false, 700); await esperar(600);
      await fala('carla', tt(X('A lua tá nascendo do outro lado do lago. Meu pai dizia que ela saía de dentro da água. Eu acreditei até os doze.', 'The moon is rising on the other side of the lake. My dad used to say it came out of the water. I believed it until I was twelve.', 'La luna está saliendo del otro lado del lago. Mi papá decía que salía del agua. Le creí hasta los doce.', 'La luna sta sorgendo dall’altra parte del lago. Mio padre diceva che usciva dall’acqua. Ci ho creduto fino a dodici anni.', 'La lune se lève de l’autre côté du lac. Mon père disait qu’elle sortait de l’eau. J’y ai cru jusqu’à douze ans.')));
      const q = tt(X('Você acha que as pessoas mudam de verdade?', 'Do you think people really change?', '¿Crees que las personas cambian de verdad?', 'Pensi che le persone cambino davvero?', 'Tu crois que les gens changent vraiment ?'));
      await fala('carla', q);
      const ops = [tt(X('Você mudou. Eu vi.', 'You changed. I saw it.', 'Tú cambiaste. Lo vi.', 'Tu sei cambiata. L’ho visto.', 'Toi, tu as changé. Je l’ai vu.')), tt(X('Mudam quando alguém acredita nelas.', 'They do when someone believes in them.', 'Cambian cuando alguien cree en ellas.', 'Cambiano quando qualcuno crede in loro.', 'Ils changent quand quelqu’un croit en eux.')), tt(X('Acho que a gente só aprende a carregar melhor.', 'I think we just learn to carry things better.', 'Creo que solo aprendemos a cargar mejor.', 'Credo che impariamo solo a portare meglio il peso.', 'Je crois qu’on apprend juste à mieux porter les choses.'))];
      const r = await escolher(q, ops); await fala('jog', ops[r]);
      await fala('carla', r === 0 ? tt(X('Você viu porque ficou perto. Isso ajudou mais do que você imagina.', 'You saw it because you stayed close. That helped more than you can imagine.', 'Lo viste porque te quedaste cerca. Eso ayudó más de lo que imaginas.', 'L’hai visto perché sei rimasto vicino. Questo ha aiutato più di quanto immagini.', 'Tu l’as vu parce que tu es resté près de moi. Ça a aidé plus que tu ne l’imagines.'))
        : r === 1 ? tt(X('Então obrigada por acreditar.', 'Then thanks for believing.', 'Entonces gracias por creer.', 'Allora grazie per averci creduto.', 'Alors merci d’y avoir cru.'))
          : tt(X('Hm. Também serve. Carregar melhor, e com companhia.', 'Hm. That works too. Carrying better, and with company.', 'Mm. También sirve. Cargar mejor, y con compañía.', 'Mh. Va bene anche così. Portare meglio, e in compagnia.', 'Hm. Ça marche aussi. Mieux porter, et à deux.')));
      somarC(4); Dialogo.esconder(); await preto(true, 700);
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null; if (l1.ocupado === J) l1.ocupado = null;
      A.poseFn = J.poseFn = null; const f2 = frente({ x: l0.x, z: l0.z, yaw: l0.yaw }, -1.3); levantarAtor(A, f2.x, f2.z); J.sentado = false;
      const ux = Math.cos(l0.yaw), uz = -Math.sin(l0.yaw);
      const cD = frente({ x: (l0.x + l1.x) / 2, z: (l0.z + l1.z) / 2, yaw: l0.yaw }, -1.9);   // atrás do banco, em cima das tábuas (na frente é a água)
      await despedida(A, cD, { x: -uz, z: ux }, false, [[cD.x - ux * 2.5 + uz * 1.2, cD.z - uz * 2.5 - ux * 1.2], [cD.x - ux * 5.5 + uz * 1.6, cD.z - uz * 5.5 - ux * 1.6]]);   // a câmera fica do lado da terra (o banco não tapa)
    }
    // do 4º em diante: um ROLÊ sem falas (o píer no fim da tarde)
    async function encontroRole() { await encontroPier(false); }

    // ---- PEDIR EM NAMORO (só jogador; 100 corações e a cena dos 100): no lugar onde ela está
    async function pedirNamoro(A) {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog;
      const pr = await api.relPorta('carla', 'namoro'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8) já namora outra pessoa: ela pergunta
      if (pr === 'velha' && (namoraLucia() || namoraJulia() || namoraCadu())) {
        await fala('jog', tt(X('Carla... você quer namorar comigo?', 'Carla... will you be my girlfriend?', 'Carla... ¿quieres ser mi novia?', 'Carla... vuoi stare con me?', 'Carla... tu veux sortir avec moi ?')));
        await fala('carla', namoraLucia() ? tt(X('Você namora a Lúcia, {0}. Eu não vou ser a vilã da novela de ninguém. Amigos, e dos bons.', 'You’re dating Lúcia, {0}. I’m not going to be anyone’s soap-opera villain. Friends, good ones.', 'Estás con Lúcia, {0}. No voy a ser la villana de la novela de nadie. Amigos, y de los buenos.', 'Stai con Lúcia, {0}. Non farò la cattiva della telenovela di nessuno. Amici, e di quelli veri.', 'Tu sors avec Lúcia, {0}. Je ne serai la méchante du feuilleton de personne. Amis, et des vrais.'))
          : namoraCadu() ? tt(X('Você namora o Cadu, {0}. Eu não vou ser a vilã da novela de ninguém. Amigos, e dos bons.', 'You’re dating Cadu, {0}. I’m not going to be anyone’s soap-opera villain. Friends, good ones.', 'Estás con Cadu, {0}. No voy a ser la villana de la novela de nadie. Amigos, y de los buenos.', 'Stai con Cadu, {0}. Non farò la cattiva della telenovela di nessuno. Amici, e di quelli veri.', 'Tu sors avec Cadu, {0}. Je ne serai la méchante du feuilleton de personne. Amis, et des vrais.'))
          : tt(X('Você namora a Júlia, {0}. Eu não vou ser a vilã da novela de ninguém. Amigos, e dos bons.', 'You’re dating Júlia, {0}. I’m not going to be anyone’s soap-opera villain. Friends, good ones.', 'Estás con Júlia, {0}. No voy a ser la villana de la novela de nadie. Amigos, y de los buenos.', 'Stai con Júlia, {0}. Non farò la cattiva della telenovela di nessuno. Amici, e di quelli veri.', 'Tu sors avec Júlia, {0}. Je ne serai la méchante du feuilleton de personne. Amis, et des vrais.')));
        Dialogo.esconder(); return;
      }
      comecar(); const Pc = portaC(), PI = api.PIER; let P0 = { x: A.x, z: A.z };
      if (A.ctx === 'loja' && Pc) P0 = { x: Pc.C.x + 1.6, z: Pc.C.z + 2.35 };
      else if (A.ctx === 'pier') P0 = { x: PI.x1 + 2.0, z: (PI.z0 + PI.z1) / 2 + 0.3 };
      else if (A.sentado && A.assentoUsado) P0 = frente(A.assentoUsado, 1.0);
      try {
        largar(A); A.tipo = 'cena';
        await preto(true, 500);
        let ang = Math.atan2(-(J.z - P0.z), J.x - P0.x); if (!isFinite(ang) || Math.hypot(J.x - P0.x, J.z - P0.z) < 0.3) ang = 0; const ux = Math.cos(ang), uz = -Math.sin(ang);
        A.x = P0.x; A.z = P0.z; chao(A); J.x = P0.x + ux * 1.15; J.z = P0.z + uz * 1.15; chao(J); J.sentado = false;
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        const mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2, camLado = ladoDoPar(A, J, 3.3, 1.55, 1.15);
        const sgL = Math.sign((camLado.px - mx) * -uz + (camLado.pz - mz) * ux) || 1;
        cam(sobreOmbro(J, A, -sgL)); zona(mx, mz, 14);
        await preto(false, 600); await esperar(300);
        await fala('jog', tt(X('Carla... posso te pedir uma coisa?', 'Carla... can I ask you something?', 'Carla... ¿puedo pedirte algo?', 'Carla... posso chiederti una cosa?', 'Carla... je peux te demander quelque chose ?')));
        await fala('carla', tt(X('...Pode. Tô até com medo.', '...Go ahead. I’m almost scared.', '...Sí. Hasta me da miedo.', '...Dimmi. Ho quasi paura.', '...Vas-y. J’ai presque peur.')));
        cam(sobreOmbro(A, J, sgL));
        await fala('jog', tt(X('Você quer namorar comigo?', 'Will you be my girlfriend?', '¿Quieres ser mi novia?', 'Vuoi stare con me?', 'Tu veux sortir avec moi ?')));
        cam(sobreOmbro(J, A, -sgL));
        await fala('carla', tt(X('...Eu achei que você nunca ia perguntar. E eu não ia ter coragem. Sim. Com cabelo azul, massa de domingo e tudo.', '...I thought you’d never ask. And I wouldn’t have had the courage. Yes. Blue hair, Sunday dough and all.', '...Pensé que nunca lo ibas a preguntar. Y yo no iba a tener el valor. Sí. Con pelo azul, masa de domingo y todo.', '...Pensavo che non me l’avresti mai chiesto. E io non avrei avuto il coraggio. Sì. Con i capelli blu, l’impasto della domenica e tutto.', '...Je croyais que tu ne demanderais jamais. Et je n’aurais pas eu le courage. Oui. Avec les cheveux bleus, la pâte du dimanche et tout.')));
        Dialogo.esconder(); cam(camLado);
        A.x = mx - ux * api.ABRACO_D / 2; A.z = mz - uz * api.ABRACO_D / 2; J.x = mx + ux * api.ABRACO_D / 2; J.z = mz + uz * api.ABRACO_D / 2;
        A.gesto = J.gesto = 'abraco'; api.coracoes(mx, 1.75, mz); await esperar(2200);
        A.gesto = J.gesto = null; const bd = api.BEIJO_D || 0.66; A.x = mx - ux * bd / 2; A.z = mz - uz * bd / 2; J.x = mx + ux * bd / 2; J.z = mz + uz * bd / 2;
        A.gesto = J.gesto = 'beijo'; api.coracoes(mx, 1.85, mz); await esperar(600); api.coracoes(mx, 1.95, mz); await esperar(1900);
        A.gesto = J.gesto = null; A.x = P0.x; A.z = P0.z; J.x = P0.x + ux * 1.1; J.z = P0.z + uz * 1.1;
        cam(sobreOmbro(J, A, -sgL));
        await fala('carla', tt(X('Minha mãe vai surtar. O Mário vai fingir que já sabia. E o píer agora é nosso.', 'My mom is going to freak out. Mário will pretend he already knew. And the pier is ours now.', 'Mi mamá va a enloquecer. Mário va a fingir que ya lo sabía. Y el muelle ahora es nuestro.', 'Mia madre impazzirà. Mário farà finta di saperlo già. E il pontile adesso è nostro.', 'Ma mère va halluciner. Mário va faire semblant de déjà le savoir. Et le ponton est à nous maintenant.')));
        Dialogo.esconder();
        c.namorando = api.relNamoro('carla'); api.mariposa('namoro', 'carla'); gravar();
        api.aviso(T(TX.namorando)); setTimeout(() => { if (S()) api.aviso(''); }, 3600);
      } finally { soltarCena(A); some(); A.gesto = null; terminar(); }
    }

    function limpar() {
      limparProps(); soltarFeira();
      for (const F of M.fumaca) { if (F.sp.parent) F.sp.parent.remove(F.sp); F.sp.material.dispose(); } M.fumaca = [];
      if (M.vis.loja) { soltar(M.vis.loja.g); tirarCols(M.vis.loja.cols); } if (M.vis.flor) soltar(M.vis.flor); M.vis = {};
      if (M.A) { try { largar(M.A); api.descartarPessoa(M.A); } catch (e) { /* nada */ } }
      M.A = null; M.roupa = null; M.cena = false; M.fachadaCena = false; zerarRotas();
    }
    return { tick, alvos, limpar, estado, agendaDoDia, lugar, rotaEntre, conversar, nivel, CA, _M: M, _api: api,
      ap: () => apCarla(azulHoje()),
      folga: () => !trabalhaNoDia(dia()) || presenteada(),                                   // a Forno a Lenha hoje é do folguista (segunda, terça e depois que ela saiu)
      saiu: () => { const c = CA(); return !!(c.saiu && dia() >= c.saiu); },
      cenas: { cena20, cena40, cena80, cena100, reacaoAzul, encontro, encontroPier, encontroPraca, encontroDeque, encontroRole, pedirNamoro, comprarPizza, despedida } };
  }

  window.FutebolJS.registrarFase({ id: 'carla', nome: 'Carla', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar });
})();
