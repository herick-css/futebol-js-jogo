/* =====================================================================
   FUTEBOL JS · valdemar.js · (7.6.15) O SEU VALDEMAR fora do balcão (arquivo SEPARADO, como joao.js / julia.js)
   ---------------------------------------------------------------------
   (8.2.3) o conselho (50), a inauguração (70) e o campeonato (100) refeitos com o diretor (direcao.js): o tapume cai na frente de todo mundo, o
     jogador corta a fita.
   O seu Valdemar é o dono do lanche: ranzinza, piadista, rei da sinuca do bar do Jairo. De terça a sexta continua como sempre
   (cidade.js: abre às 8h, fecha às 20h e vai a pé para o bar; o bar.js cuida dele lá dentro até 1h20). Aqui fica o resto:
     · SEGUNDA: sai de casa cedo com as margaridas que comprou na feira e vai ao CEMITÉRIO DA SAUDADE (7h30–8h40): troca as flores
       do túmulo da esposa, a Cida, e fica um tempo rezando. Abre o lanche mais tarde (9h30–20h) e vai para o bar.
     · SÁBADO: COMPRAS no Mercadinho Bom Preço para o lanche (8h–8h50; dá para ver ele lá dentro, na gôndola, com a cesta) ·
       atravessa a avenida com as sacolas · abre o lanche (9h15–14h) · FECHA para o almoço e vai reclamar do juiz na arquibancada
       da várzea (perto do João, que narra) · REABRE das 17h às 20h · o bar.
     · DOMINGO: a FEIRA da praça (os tomates da Neide e as margaridas da Zefa) · o jornal num banco da praça · almoço e cochilo em
       casa · o lanche só à tarde (15h–20h) · o bar.
   CONVERSAR: fora do lanche (e no balcão, pelo "Conversar") as falas reagem ao que ele está fazendo; as conversas dão +2 (duas
     por dia, a regra de todo mundo). Ele NÃO namora ninguém (não tem "chamar para sair" nem "pedir em namoro").
   Corações (Amizade 'val'):
     · 50: ele manda mensagem pedindo um CONSELHO (sábado, 14h, no balcão fechado): juntou dinheiro e quer investir no lanche.
       O jogador escolhe: SANDUÍCHES MAIS SAUDÁVEIS ou HAMBÚRGUER ARTESANAL (fica salvo em seuVal.cena50).
     · 70 (depois do conselho): a REFORMA. De segunda a sexta o lanche fica fechado, com tapume e andaime (ele vigia a obra);
       no sábado, às 10h, a INAUGURAÇÃO: cai o tapume, o lanche fica MAIOR (um andar a mais, o salão nos fundos, toldo, a porta
       de entrada) e DÁ PARA ENTRAR (o salão novo, com o balcão de dentro, mesas e o cardápio da linha escolhida).
     · 100 (depois da reforma): o CAMPEONATO DE PODRÃO (sábado, 15h, no salão). Ganhou: uma comida dele DE GRAÇA por dia.
       Perdeu: tem revanche no sábado seguinte.
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · limpar(), e pergunta: modo() (quem manda nele agora), lancheAberto(h),
     depoisDeFechar(), textoFechado(), cardapioExtra(), gratisHoje()/usarGratis(), construirSalao(), entrou/saiu (salão e mercado).
   Salva em historia.cidade (dados): seuVal = { oi, cemOi, convite50, cena50, reforma, convite100, camp, gratisDia, ... }.
   ===================================================================== */
(function () {
  'use strict';
  // X(pt, en, es, it, fr): registra a tradução e devolve a chave. Na chave e nas traduções, "masculino|feminino" escolhe pelo gênero.
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const pk = (l) => l[Math.floor(Math.random() * l.length)];

  // ================================================================ OS TEXTOS
  const TX = {
    nome: X('Seu Valdemar', 'Mr. Valdemar', 'Don Valdemar', 'Signor Valdemar', 'M. Valdemar'),
    falar: X('Falar com o seu Valdemar', 'Talk to Mr. Valdemar', 'Hablar con don Valdemar', 'Parla con il signor Valdemar', 'Parler à M. Valdemar'),
    encontrar: X('Encontrar o seu Valdemar', 'Meet Mr. Valdemar', 'Encontrarse con don Valdemar', 'Incontra il signor Valdemar', 'Retrouver M. Valdemar'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    oQue: X('O que você quer falar?', 'What do you want to talk about?', '¿De qué quieres hablar?', 'Di cosa vuoi parlare?', 'De quoi veux-tu parler ?'),
    pedir: X('Pedir um lanche', 'Order something', 'Pedir algo', 'Ordinare qualcosa', 'Commander quelque chose'),
    sair: X('Sair', 'Leave', 'Salir', 'Esci', 'Partir'),
    participar: X('Participar do campeonato', 'Join the contest', 'Participar en el campeonato', 'Partecipa alla gara', 'Participer au concours'),
    reforma: X('Lanche em reforma. Inauguração no sábado, às 10h.', 'Snack bar under renovation. Grand opening on Saturday at 10 AM.', 'Lonchería en reforma. Inauguración el sábado a las 10h.', 'Chiosco in ristrutturazione. Inaugurazione sabato alle 10.', 'Snack en travaux. Inauguration samedi à 10 h.'),
    fechadoAs: X('Lanche fechado. Abre às {0}.', 'Snack bar closed. Opens at {0}.', 'Lonchería cerrada. Abre a las {0}.', 'Chiosco chiuso. Apre alle {0}.', 'Snack fermé. Ouvre à {0}.'),
    fechadoHoje: X('Lanche fechado. Abre amanhã.', 'Snack bar closed. Opens tomorrow.', 'Lonchería cerrada. Abre mañana.', 'Chiosco chiuso. Apre domani.', 'Snack fermé. Ouvre demain.'),
    entrarSalao: X('Lanche do seu Valdemar', 'Mr. Valdemar’s snack bar', 'Lonchería de don Valdemar', 'Chiosco del signor Valdemar', 'Snack de M. Valdemar'),
    gratisCamp: X('Grátis hoje (campeão)|Grátis hoje (campeã)', 'Free today (champion)', 'Gratis hoy (campeón)|Gratis hoy (campeona)', 'Gratis oggi (campione)|Gratis oggi (campionessa)', 'Gratuit aujourd’hui (champion)|Gratuit aujourd’hui (championne)'),
  };

  // a 1ª conversa fora do balcão: ele conta a rotina do fim de semana
  const PRIMEIRA = [
    X('Ué! Me achou fora do balcão? Pois é, fim de semana o lanche fecha mais cedo. Velho também precisa respirar.', 'Huh! You found me away from the counter? Yep, on weekends the snack bar closes earlier. Old men need to breathe too.', '¡Anda! ¿Me encontraste fuera del mostrador? Pues sí, el fin de semana la lonchería cierra más temprano. Los viejos también necesitan respirar.', 'Ehi! Mi hai trovato fuori dal bancone? Eh sì, nel fine settimana il chiosco chiude prima. Anche i vecchi devono respirare.', 'Tiens ! Tu me trouves loin du comptoir ? Eh oui, le week-end le snack ferme plus tôt. Les vieux aussi ont besoin de respirer.'),
    X('Sábado eu faço as compras no mercado do Raimundo, abro até as duas, almoço vendo a várzea e abro de novo das cinco às oito.', 'On Saturday I do the shopping at Raimundo’s market, open until two, have lunch watching the amateur game and open again from five to eight.', 'El sábado hago las compras en el mercado de Raimundo, abro hasta las dos, almuerzo viendo el fútbol de barrio y abro otra vez de cinco a ocho.', 'Il sabato faccio la spesa al market del Raimundo, apro fino alle due, pranzo guardando la partita del campetto e riapro dalle cinque alle otto.', 'Le samedi je fais les courses au marché de Raimundo, j’ouvre jusqu’à deux heures, je déjeune devant le foot du quartier et je rouvre de cinq à huit.'),
    X('Domingo é feira de manhã, jornal na praça e cochilo. O lanche só abre de tarde. E segunda... segunda eu abro mais tarde. Tenho um compromisso.', 'Sunday is the market in the morning, the newspaper in the square and a nap. The snack bar only opens in the afternoon. And Monday... on Monday I open later. I have an appointment.', 'El domingo es feria por la mañana, periódico en la plaza y siesta. La lonchería solo abre por la tarde. Y el lunes... el lunes abro más tarde. Tengo un compromiso.', 'La domenica c’è il mercato la mattina, il giornale in piazza e il pisolino. Il chiosco apre solo nel pomeriggio. E il lunedì... il lunedì apro più tardi. Ho un impegno.', 'Le dimanche, c’est le marché le matin, le journal sur la place et la sieste. Le snack n’ouvre que l’après-midi. Et le lundi... le lundi j’ouvre plus tard. J’ai un rendez-vous.'),
  ];

  // o "oi" de cada lugar (o primeiro do dia em cada um; depois vai direto ao menu)
  const OI = {
    mercado: [X('Olha quem veio fazer compra! O Raimundo tá me roubando no preço do tomate de novo. Trinta anos de amizade e nenhum desconto.', 'Look who came shopping! Raimundo is robbing me on tomato prices again. Thirty years of friendship and not one discount.', '¡Mira quién vino de compras! Raimundo me está robando con el precio del tomate otra vez. Treinta años de amistad y ni un descuento.', 'Guarda chi è venuto a fare la spesa! Il Raimundo mi sta derubando sul prezzo dei pomodori di nuovo. Trent’anni di amicizia e nessuno sconto.', 'Regarde qui vient faire les courses ! Raimundo me vole encore sur le prix des tomates. Trente ans d’amitié et pas une seule remise.'),
      X('Pão, carne, queijo, ovo... e a salsicha. Sem salsicha não tem podrão, e sem podrão não tem Valdemar.', 'Bread, meat, cheese, eggs... and sausage. No sausage, no loaded sandwich, and no loaded sandwich, no Valdemar.', 'Pan, carne, queso, huevo... y la salchicha. Sin salchicha no hay podrão, y sin podrão no hay Valdemar.', 'Pane, carne, formaggio, uova... e la salsiccia. Senza salsiccia niente podrão, e senza podrão niente Valdemar.', 'Pain, viande, fromage, œufs... et la saucisse. Sans saucisse pas de podrão, et sans podrão pas de Valdemar.')],
    sacolas: [X('Ô, segura a porta pra mim? Brincadeira. Essas sacolas eu carrego há vinte anos, já são de família.', 'Hey, hold the door for me? Kidding. I’ve been carrying these bags for twenty years, they’re family by now.', '¿Eh, me sostienes la puerta? Es broma. Estas bolsas las cargo hace veinte años, ya son de la familia.', 'Ehi, mi tieni la porta? Scherzo. Queste buste le porto da vent’anni, ormai sono di famiglia.', 'Hé, tu me tiens la porte ? Je rigole. Ces sacs, je les porte depuis vingt ans, ils font partie de la famille.')],
    varzea: [X('Esse juiz é cego! Ô JUIZ! Cadê o cartão?! ...Senta aí. Reclamar sozinho não tem graça.', 'This referee is blind! HEY, REF! Where’s the card?! ...Have a seat. Complaining alone is no fun.', '¡Este árbitro está ciego! ¡EH, ÁRBITRO! ¡¿Dónde está la tarjeta?! ...Siéntate. Quejarse solo no tiene gracia.', 'Quest’arbitro è cieco! EHI, ARBITRO! Dov’è il cartellino?! ...Siediti. Lamentarsi da soli non è divertente.', 'Cet arbitre est aveugle ! HÉ, L’ARBITRE ! Il est où, le carton ?! ...Assieds-toi. Râler tout seul, ça n’a aucun intérêt.'),
      X('O João narra melhor que muito rádio por aí. Mas não conta pra ele, senão ele cobra cachê.', 'João commentates better than a lot of radio guys. But don’t tell him, or he’ll start charging a fee.', 'João narra mejor que mucha radio por ahí. Pero no se lo digas, que después cobra.', 'Il João fa la telecronaca meglio di tante radio. Ma non dirglielo, sennò chiede il cachet.', 'João commente mieux que plein de radios. Mais ne lui dis pas, sinon il va demander un cachet.')],
    feira: [X('Tomate bom é tomate da Neide. Pro vinagrete do podrão só serve esse. O do mercado é bonito, mas não tem alma.', 'A good tomato is a tomato from Neide. For the loaded sandwich’s vinaigrette, only hers will do. The market ones look nice, but they have no soul.', 'Tomate bueno es tomate de Neide. Para el vinagrete del podrão solo sirve ese. El del mercado es bonito, pero no tiene alma.', 'Il pomodoro buono è quello della Neide. Per la salsa del podrão va bene solo quello. Quello del market è bello, ma non ha anima.', 'Une bonne tomate, c’est une tomate de Neide. Pour la vinaigrette du podrão, il n’y a que celle-là. Celles du marché sont jolies, mais elles n’ont pas d’âme.')],
    flores: [X('Margarida. É pra uma pessoa especial. ...Não pergunta, não.', 'Daisies. They’re for someone special. ...Don’t ask.', 'Margaritas. Son para una persona especial. ...No preguntes.', 'Margherite. Sono per una persona speciale. ...Non chiedere.', 'Des marguerites. C’est pour quelqu’un de spécial. ...Ne pose pas de questions.')],
    praca: [X('Jornal de domingo é sagrado. Olha isso: a carne subiu de novo. Daqui a pouco o podrão vai custar um rim.', 'The Sunday paper is sacred. Look at this: meat went up again. Soon the loaded sandwich will cost a kidney.', 'El periódico del domingo es sagrado. Mira esto: la carne subió otra vez. Dentro de poco el podrão va a costar un riñón.', 'Il giornale della domenica è sacro. Guarda qui: la carne è aumentata di nuovo. Tra poco il podrão costerà un rene.', 'Le journal du dimanche, c’est sacré. Regarde ça : la viande a encore augmenté. Bientôt le podrão va coûter un rein.')],
    anda: [X('Tô com pressa, que velho anda devagar e ainda tem a chapa pra cuidar! Passa no lanche quando estiver aberto.', 'I’m in a hurry, old men walk slow and I’ve still got a griddle to look after! Come by the snack bar when it’s open.', '¡Tengo prisa, que los viejos caminamos despacio y encima hay que cuidar la plancha! Pásate por la lonchería cuando esté abierta.', 'Ho fretta, i vecchi camminano piano e ho pure la piastra da curare! Passa al chiosco quando è aperto.', 'Je suis pressé, les vieux marchent lentement et j’ai encore la plaque à surveiller ! Passe au snack quand c’est ouvert.')],
    obra: [X('Esse pedreiro tá me enrolando! ...Tô brincando. Tá ficando bonito. Mas não conta pra ele, senão ele cobra mais.', 'This builder is stalling me! ...I’m kidding. It’s looking nice. But don’t tell him, or he’ll charge more.', '¡Este albañil me está enrollando! ...Es broma. Está quedando bonito. Pero no se lo digas, que cobra más.', 'Questo muratore mi sta prendendo in giro! ...Scherzo. Sta venendo bello. Ma non dirglielo, sennò si fa pagare di più.', 'Ce maçon me fait tourner en bourrique ! ...Je plaisante. Ça devient joli. Mais ne lui dis pas, sinon il va facturer plus.'),
      X('Vinte anos naquele balcão apertado. Agora vai ter salão, mesa, cadeira... Vou até ter que pentear o cabelo.', 'Twenty years at that cramped counter. Now there’ll be a dining room, tables, chairs... I’ll even have to comb my hair.', 'Veinte años en ese mostrador apretado. Ahora va a haber salón, mesas, sillas... Voy a tener que peinarme y todo.', 'Vent’anni a quel bancone stretto. Adesso ci sarà la sala, i tavoli, le sedie... Mi toccherà pure pettinarmi.', 'Vingt ans derrière ce comptoir étroit. Maintenant il y aura une salle, des tables, des chaises... Je vais même devoir me coiffer.')],
    inaug: [X('Hoje é o dia! Fica por aí, que às dez a gente corta a fita. E você corta comigo, viu? Não aceito não como resposta.', 'Today’s the day! Stick around, we cut the ribbon at ten. And you cut it with me, okay? I won’t take no for an answer.', '¡Hoy es el día! Quédate por aquí, que a las diez cortamos la cinta. Y tú la cortas conmigo, ¿eh? No acepto un no.', 'Oggi è il giorno! Resta qui, che alle dieci tagliamo il nastro. E lo tagli con me, eh? Non accetto un no.', 'C’est le grand jour ! Reste dans le coin, on coupe le ruban à dix heures. Et tu le coupes avec moi, hein ? Je n’accepte pas de refus.')],
    dentro: [X('Bem-vindo ao lanche novo! Tem até quadro de cardápio novo. Luxo, né?|Bem-vinda ao lanche novo! Tem até quadro de cardápio novo. Luxo, né?', 'Welcome to the new snack bar! There’s even a new menu board. Fancy, huh?', '¡Bienvenido a la lonchería nueva! Hasta pizarra de menú nueva tiene. Lujo, ¿eh?|¡Bienvenida a la lonchería nueva! Hasta pizarra de menú nueva tiene. Lujo, ¿eh?', 'Benvenuto nel chiosco nuovo! C’è perfino la lavagna del menù nuova. Lusso, eh?|Benvenuta nel chiosco nuovo! C’è perfino la lavagna del menù nuova. Lusso, eh?', 'Bienvenue au nouveau snack ! Il y a même un tableau de menu neuf. La classe, hein ?'),
      X('Senta onde quiser. Menos no meu banquinho atrás do balcão. Esse aí é cativo.', 'Sit wherever you want. Except my little stool behind the counter. That one’s reserved.', 'Siéntate donde quieras. Menos en mi banquito detrás del mostrador. Ese es mío.', 'Siediti dove vuoi. Tranne sul mio sgabello dietro al bancone. Quello è riservato.', 'Assieds-toi où tu veux. Sauf sur mon tabouret derrière le comptoir. Celui-là est réservé.')],
  };

  // os papos: a pergunta dele, duas respostas boas (+2) e uma grosseria (−5, ele devolve na mesma moeda)
  const P = (p, ops, c) => ({ p, ops, c });
  const PAPOS = {
    balcao: [
      P(X('Vinte anos nessa chapa. Sabe qual é o segredo do podrão?', 'Twenty years on this griddle. Do you know the secret of the loaded sandwich?', 'Veinte años en esta plancha. ¿Sabes cuál es el secreto del podrão?', 'Vent’anni su questa piastra. Lo sai qual è il segreto del podrão?', 'Vingt ans sur cette plaque. Tu sais quel est le secret du podrão ?'),
        [[X('Muito queijo?', 'Lots of cheese?', '¿Mucho queso?', 'Tanto formaggio?', 'Beaucoup de fromage ?'), X('Queijo ajuda. Mas o segredo é a chapa velha. Chapa nova não tem memória.', 'Cheese helps. But the secret is the old griddle. A new griddle has no memory.', 'El queso ayuda. Pero el secreto es la plancha vieja. Una plancha nueva no tiene memoria.', 'Il formaggio aiuta. Ma il segreto è la piastra vecchia. Una piastra nuova non ha memoria.', 'Le fromage aide. Mais le secret, c’est la vieille plaque. Une plaque neuve n’a pas de mémoire.')],
         [X('O carinho do cozinheiro.', 'The cook’s love.', 'El cariño del cocinero.', 'L’affetto del cuoco.', 'L’amour du cuisinier.'), X('Carinho? Eu? ...Tá. Um pouquinho. Mas não espalha.', 'Love? Me? ...Fine. A little bit. But don’t spread it around.', '¿Cariño? ¿Yo? ...Bueno. Un poquito. Pero no lo cuentes.', 'Affetto? Io? ...Va bene. Un pochino. Ma non dirlo in giro.', 'De l’amour ? Moi ? ...Bon. Un petit peu. Mais ne le répète pas.')]],
        [X('Sei lá, gordura?', 'I don’t know, grease?', 'Qué sé yo, ¿grasa?', 'Boh, il grasso?', 'Je sais pas, la graisse ?'), X('Gordura é o que falta nesse seu cérebro. Próxima pergunta!', 'Grease is what that brain of yours is missing. Next question!', 'Grasa es lo que le falta a ese cerebro tuyo. ¡Siguiente pregunta!', 'Il grasso è quello che manca a quel tuo cervello. Prossima domanda!', 'La graisse, c’est ce qui manque à ton cerveau. Question suivante !')]),
      P(X('Você joga bola, né? Come direito ou vive de podrão que nem eu?', 'You play ball, right? Do you eat properly or live on loaded sandwiches like me?', 'Juegas al fútbol, ¿no? ¿Comes bien o vives de podrão como yo?', 'Giochi a calcio, vero? Mangi bene o vivi di podrão come me?', 'Tu joues au foot, non ? Tu manges bien ou tu vis de podrão comme moi ?'),
        [[X('Tento comer direito. Tento.', 'I try to eat right. I try.', 'Intento comer bien. Lo intento.', 'Provo a mangiare bene. Ci provo.', 'J’essaie de bien manger. J’essaie.'), X('Faz bem. Eu tento desde 1998. Ainda não deu certo.', 'Good for you. I’ve been trying since 1998. Hasn’t worked yet.', 'Haces bien. Yo lo intento desde 1998. Todavía no funcionó.', 'Fai bene. Io ci provo dal 1998. Non ha ancora funzionato.', 'Tu fais bien. Moi j’essaie depuis 1998. Ça n’a pas encore marché.')],
         [X('Um podrão por semana não mata ninguém.', 'One a week never killed anyone.', 'Un podrão por semana no mata a nadie.', 'Un podrão a settimana non ha mai ucciso nessuno.', 'Un podrão par semaine, ça n’a jamais tué personne.'), X('Isso! Equilíbrio. Um por semana. Ou por dia. Quem tá contando?', 'That’s it! Balance. One a week. Or a day. Who’s counting?', '¡Eso! Equilibrio. Uno por semana. O por día. ¿Quién cuenta?', 'Esatto! Equilibrio. Uno a settimana. O al giorno. Chi li conta?', 'Voilà ! L’équilibre. Un par semaine. Ou par jour. Qui compte ?')]],
        [X('Pelo menos eu não tenho essa barriga.', 'At least I don’t have that belly.', 'Por lo menos yo no tengo esa panza.', 'Almeno io non ho quella pancia.', 'Au moins, moi, je n’ai pas ce ventre.'), X('Essa barriga custou caro e foi construída com amor. A sua educação é que tá em falta.', 'This belly cost a lot and was built with love. It’s your manners that are missing.', 'Esta panza costó cara y fue construida con amor. Lo que falta es tu educación.', 'Questa pancia è costata cara ed è stata costruita con amore. È la tua educazione che manca.', 'Ce ventre m’a coûté cher et il a été construit avec amour. C’est ton éducation qui manque.')]),
      P(X('Sabe por que eu reclamo de tudo? Porque se eu elogiar, o povo acha que eu tô doente.', 'Know why I complain about everything? Because if I praise something, people think I’m sick.', '¿Sabes por qué me quejo de todo? Porque si elogio algo, la gente cree que estoy enfermo.', 'Sai perché mi lamento di tutto? Perché se faccio un complimento, la gente pensa che sto male.', 'Tu sais pourquoi je me plains de tout ? Parce que si je fais un compliment, les gens croient que je suis malade.'),
        [[X('Mas no fundo o senhor é um doce.', 'But deep down you’re a sweetheart.', 'Pero en el fondo usted es un dulce.', 'Ma in fondo lei è un tenerone.', 'Mais au fond vous êtes un amour.'), X('Doce é o pudim da Dona Cida do restaurante. Eu sou... um salgado bem recheado.', 'Sweet is the pudding at the restaurant. Me, I’m... a well-stuffed savory pastry.', 'Dulce es el flan del restaurante. Yo soy... una empanada bien rellena.', 'Dolce è il budino del ristorante. Io sono... un salatino ben farcito.', 'Le sucré, c’est le flan du restaurant. Moi, je suis... un chausson bien garni.')],
         [X('Então eu vou ficar de olho no seu humor.', 'Then I’ll keep an eye on your mood.', 'Entonces voy a vigilar tu humor.', 'Allora terrò d’occhio il suo umore.', 'Alors je vais surveiller votre humeur.'), X('Faz isso. Se um dia eu sorrir à toa, me leva no médico.', 'Do that. If I ever smile for no reason, take me to the doctor.', 'Hazlo. Si un día sonrío sin motivo, llévame al médico.', 'Fallo. Se un giorno sorrido senza motivo, portami dal medico.', 'Fais ça. Si un jour je souris sans raison, emmène-moi chez le médecin.')]],
        [X('O senhor é chato mesmo, né?', 'You’re just annoying, aren’t you?', 'Usted es pesado de verdad, ¿no?', 'Lei è proprio noioso, eh?', 'Vous êtes vraiment pénible, hein ?'), X('Chato e bem servido. Você é só chato.', 'Annoying and a good cook. You’re just annoying.', 'Pesado y buen cocinero. Tú eres solo pesado.|Pesado y buen cocinero. Tú eres solo pesada.', 'Noioso e bravo ai fornelli. Tu sei solo noioso.|Noioso e bravo ai fornelli. Tu sei solo noiosa.', 'Pénible et bon cuisinier. Toi, tu es juste pénible.')]),
    ],
    mercado: [
      P(X('Me ajuda: picanha ou alcatra pro hambúrguer? ...Brincadeira, eu compro acém e chamo de picanha.', 'Help me out: sirloin cap or rump for the burger? ...Kidding, I buy chuck and call it sirloin.', 'Ayúdame: ¿picaña o cuadril para la hamburguesa? ...Es broma, compro aguja y la llamo picaña.', 'Aiutami: picanha o scamone per l’hamburger? ...Scherzo, compro il collo e lo chiamo picanha.', 'Aide-moi : picanha ou rumsteck pour le burger ? ...Je rigole, j’achète du paleron et je l’appelle picanha.'),
        [[X('Segredo profissional. Tá guardado.', 'Trade secret. My lips are sealed.', 'Secreto profesional. Queda guardado.', 'Segreto professionale. Acqua in bocca.', 'Secret professionnel. Motus et bouche cousue.'), X('Gostei de você. Sabe guardar segredo de cozinha.', 'I like you. You know how to keep a kitchen secret.', 'Me caes bien. Sabes guardar un secreto de cocina.', 'Mi piaci. Sai mantenere un segreto di cucina.', 'Je t’aime bien. Tu sais garder un secret de cuisine.')],
         [X('Acém bem feito é melhor que picanha mal feita.', 'Well-made chuck beats badly made sirloin.', 'Aguja bien hecha es mejor que picaña mal hecha.', 'Un collo fatto bene batte una picanha fatta male.', 'Un paleron bien fait vaut mieux qu’une picanha ratée.'), X('Isso aí! Você entende de comida. Quer ser meu sócio? Não pago nada, mas você come de graça... às vezes.', 'That’s it! You understand food. Want to be my partner? I pay nothing, but you eat for free... sometimes.', '¡Eso! Entiendes de comida. ¿Quieres ser mi socio? No pago nada, pero comes gratis... a veces.|¡Eso! Entiendes de comida. ¿Quieres ser mi socia? No pago nada, pero comes gratis... a veces.', 'Esatto! Te ne intendi di cibo. Vuoi fare il socio? Non pago niente, ma mangi gratis... a volte.|Esatto! Te ne intendi di cibo. Vuoi fare la socia? Non pago niente, ma mangi gratis... a volte.', 'Voilà ! Tu t’y connais. Tu veux être mon associé ? Je ne paie rien, mais tu manges gratis... parfois.|Voilà ! Tu t’y connais. Tu veux être mon associée ? Je ne paie rien, mais tu manges gratis... parfois.')]],
        [X('Então o senhor engana os clientes?', 'So you trick your customers?', '¿Entonces usted engaña a los clientes?', 'Quindi lei imbroglia i clienti?', 'Alors vous arnaquez vos clients ?'), X('Engano não. Valorizo a carne. Diferente de você, que não valoriza nem piada.', 'Not trick. I give the meat value. Unlike you, who can’t even value a joke.', 'Engañar no. Valoro la carne. No como tú, que no valoras ni un chiste.', 'Imbrogliare no. Valorizzo la carne. Non come te, che non apprezzi nemmeno una battuta.', 'Arnaquer, non. Je valorise la viande. Pas comme toi, qui n’apprécies même pas une blague.')]),
      P(X('O Raimundo e eu brigamos por futebol toda semana. Trinta anos. Ele torce pro time errado.', 'Raimundo and I fight about football every week. Thirty years. He supports the wrong team.', 'Raimundo y yo peleamos por fútbol todas las semanas. Treinta años. Él es hincha del equipo equivocado.', 'Io e il Raimundo litighiamo per il calcio ogni settimana. Trent’anni. Lui tifa la squadra sbagliata.', 'Raimundo et moi, on se dispute pour le foot chaque semaine. Trente ans. Il supporte la mauvaise équipe.'),
        [[X('Qual é o time certo?', 'Which is the right team?', '¿Cuál es el equipo correcto?', 'Qual è la squadra giusta?', 'C’est laquelle, la bonne équipe ?'), X('O meu, ora! Qual mais seria? Ele que se converta.', 'Mine, of course! Which other one? He should convert.', '¡El mío, claro! ¿Cuál otro? Que se convierta él.', 'La mia, ovvio! Quale altrimenti? Che si converta lui.', 'La mienne, voyons ! Laquelle d’autre ? Qu’il se convertisse.')],
         [X('Briga de amigo é a melhor que tem.', 'Arguments between friends are the best kind.', 'La pelea entre amigos es la mejor que hay.', 'I litigi tra amici sono i migliori.', 'Les disputes entre amis, ce sont les meilleures.'), X('É sim. No dia que a gente parar de brigar, um dos dois morreu. Bate na madeira.', 'They are. The day we stop arguing, one of us has died. Knock on wood.', 'Así es. El día que dejemos de pelear, uno de los dos se murió. Toca madera.', 'È vero. Il giorno che smettiamo di litigare, uno dei due è morto. Tocca ferro.', 'C’est vrai. Le jour où on arrêtera de se disputer, c’est que l’un de nous sera mort. Je touche du bois.')]],
        [X('Duvido que algum dos dois entenda de futebol.', 'I doubt either of you understands football.', 'Dudo que alguno de los dos entienda de fútbol.', 'Dubito che uno dei due capisca di calcio.', 'Je doute que l’un de vous deux comprenne le foot.'), X('Entendo mais de futebol que você de educação. E olha que eu nem sei chutar.', 'I know more about football than you know about manners. And I can’t even kick.', 'Sé más de fútbol que tú de educación. Y eso que ni sé patear.', 'Ne so più io di calcio che tu di educazione. E non so nemmeno calciare.', 'Je m’y connais plus en foot que toi en politesse. Et je ne sais même pas tirer.')]),
    ],
    varzea: [
      P(X('Você viu aquilo? Foi pênalti! Ou não. Não vi direito. Mas eu reclamo mesmo assim.', 'Did you see that? Penalty! Or not. I didn’t see it well. But I complain anyway.', '¿Viste eso? ¡Fue penal! O no. No lo vi bien. Pero me quejo igual.', 'Hai visto? Era rigore! O forse no. Non ho visto bene. Ma mi lamento lo stesso.', 'Tu as vu ça ? Penalty ! Ou pas. Je n’ai pas bien vu. Mais je râle quand même.'),
        [[X('Foi pênalti, com certeza.', 'It was a penalty, for sure.', 'Fue penal, seguro.', 'Era rigore, sicuro.', 'C’était penalty, c’est sûr.'), X('VIU?! Até você viu! Ô JUIZ! Tem gente com olho aqui!', 'SEE?! Even you saw it! HEY, REF! Some of us have eyes here!', '¡¿VISTE?! ¡Hasta tú lo viste! ¡EH, ÁRBITRO! ¡Acá hay gente con ojos!', 'VISTO?! L’hai visto pure tu! EHI, ARBITRO! Qui qualcuno ci vede!', 'TU VOIS ?! Même toi tu l’as vu ! HÉ, L’ARBITRE ! Il y en a qui ont des yeux, ici !')],
         [X('Foi não, seu Valdemar. Ele se jogou.', 'It wasn’t, Mr. Valdemar. He dived.', 'No fue, don Valdemar. Se tiró.', 'Non lo era, signor Valdemar. Si è buttato.', 'Non, monsieur Valdemar. Il a plongé.'), X('Hm. Pode ser. Mas o juiz tem cara de quem erra, então eu reclamo por precaução.', 'Hm. Could be. But the ref looks like someone who gets things wrong, so I complain just in case.', 'Hm. Puede ser. Pero el árbitro tiene cara de equivocarse, así que me quejo por las dudas.', 'Hm. Può darsi. Ma l’arbitro ha la faccia di uno che sbaglia, quindi mi lamento per precauzione.', 'Hm. Possible. Mais l’arbitre a une tête à se tromper, alors je râle par précaution.')]],
        [X('O senhor reclama demais.', 'You complain way too much.', 'Usted se queja demasiado.', 'Lei si lamenta troppo.', 'Vous râlez beaucoup trop.'), X('Reclamo e tenho razão. Você só reclama.', 'I complain and I’m right. You just complain.', 'Me quejo y tengo razón. Tú solo te quejas.', 'Mi lamento e ho ragione. Tu ti lamenti e basta.', 'Je râle et j’ai raison. Toi, tu râles, c’est tout.')]),
      P(X('Na minha época eu jogava de zagueiro. Ninguém passava. Nem a bola, às vezes.', 'Back in my day I played center-back. Nobody got past me. Sometimes not even the ball.', 'En mi época jugaba de defensa. No pasaba nadie. Ni la pelota, a veces.', 'Ai miei tempi giocavo da difensore. Non passava nessuno. A volte nemmeno il pallone.', 'À mon époque, je jouais défenseur central. Personne ne passait. Parfois même pas le ballon.'),
        [[X('Aposto que o senhor era um paredão.', 'I bet you were a brick wall.', 'Apuesto que usted era una muralla.', 'Scommetto che era un muro.', 'Je parie que vous étiez un mur.'), X('Um paredão com bigode. O terror dos atacantes da região.', 'A brick wall with a mustache. The terror of every striker around here.', 'Una muralla con bigote. El terror de los delanteros de la zona.', 'Un muro coi baffi. Il terrore degli attaccanti della zona.', 'Un mur avec une moustache. La terreur des attaquants du coin.')],
         [X('Me ensina a marcar, então.', 'Teach me how to mark, then.', 'Enséñame a marcar, entonces.', 'Insegnami a marcare, allora.', 'Apprenez-moi à marquer, alors.'), X('Primeira lição: cara feia. Isso você já tem metade. Segunda: chega junto e não pede desculpa.', 'First lesson: a mean face. You’ve got half of that already. Second: get tight and don’t apologize.', 'Primera lección: cara de malo. Eso ya lo tienes a medias. Segunda: pega fuerte y no pidas perdón.', 'Prima lezione: faccia cattiva. Metà ce l’hai già. Seconda: stai addosso e non chiedere scusa.', 'Première leçon : une sale tête. Tu l’as déjà à moitié. Deuxième : colle-toi à lui et ne t’excuse pas.')]],
        [X('Com essa barriga? Duvido.', 'With that belly? I doubt it.', '¿Con esa panza? Lo dudo.', 'Con quella pancia? Ne dubito.', 'Avec ce ventre ? J’en doute.'), X('A barriga veio depois, criança. O talento eu tenho até hoje. Já a sua educação...', 'The belly came later, kid. The talent I still have. Your manners, on the other hand...', 'La panza vino después, criatura. El talento lo tengo hasta hoy. Tu educación, en cambio...', 'La pancia è venuta dopo, ragazzino. Il talento ce l’ho ancora. La tua educazione, invece...|La pancia è venuta dopo, ragazzina. Il talento ce l’ho ancora. La tua educazione, invece...', 'Le ventre est venu après, gamin. Le talent, je l’ai toujours. Ta politesse, par contre...|Le ventre est venu après, gamine. Le talent, je l’ai toujours. Ta politesse, par contre...')]),
    ],
    feira: [
      P(X('Feira de domingo é o melhor programa da cidade. Barulho, gente, cheiro de pastel... e ninguém me pedindo podrão.', 'The Sunday market is the best thing in town. Noise, people, the smell of pastel... and nobody asking me for a sandwich.', 'La feria del domingo es el mejor plan de la ciudad. Ruido, gente, olor a pastel... y nadie pidiéndome podrão.', 'Il mercato della domenica è la cosa migliore della città. Rumore, gente, profumo di pastel... e nessuno che mi chiede un podrão.', 'Le marché du dimanche, c’est la meilleure sortie de la ville. Du bruit, du monde, l’odeur des pastels... et personne qui me demande un podrão.'),
        [[X('O senhor merece uma folga.', 'You deserve a break.', 'Usted merece un descanso.', 'Se lo merita, un giorno libero.', 'Vous méritez une pause.'), X('Mereço. Mas não fala alto, senão o lanche escuta e fica com ciúme.', 'I do. But don’t say it too loud, or the snack bar will hear and get jealous.', 'Lo merezco. Pero no lo digas fuerte, que la lonchería escucha y se pone celosa.', 'Me lo merito. Ma non dirlo forte, sennò il chiosco sente e diventa geloso.', 'Je la mérite. Mais ne le dis pas trop fort, sinon le snack va entendre et être jaloux.')],
         [X('O senhor come pastel?', 'Do you eat pastel?', '¿Usted come pastel?', 'Lei lo mangia il pastel?', 'Vous mangez du pastel ?'), X('Como... de queijo, de preferência. E sem contar pra ninguém que eu como comida dos outros.', 'I do... cheese, preferably. And don’t tell anyone I eat other people’s food.', 'Como... de queso, de preferencia. Y sin contarle a nadie que como comida ajena.', 'Lo mangio... al formaggio, di preferenza. E non dire a nessuno che mangio il cibo degli altri.', 'J’en mange... au fromage, de préférence. Et ne dis à personne que je mange la cuisine des autres.')]],
        [X('Velho fazendo feira é a coisa mais lenta do mundo.', 'An old man doing groceries is the slowest thing in the world.', 'Un viejo haciendo la feria es lo más lento del mundo.', 'Un vecchio che fa la spesa è la cosa più lenta del mondo.', 'Un vieux qui fait son marché, c’est la chose la plus lente du monde.'), X('Lento e escolho o melhor tomate. Você é rápido e escolhe as piores palavras.|Lento e escolho o melhor tomate. Você é rápida e escolhe as piores palavras.', 'Slow, and I pick the best tomato. You’re fast and you pick the worst words.', 'Lento y elijo el mejor tomate. Tú eres rápido y eliges las peores palabras.|Lento y elijo el mejor tomate. Tú eres rápida y eliges las peores palabras.', 'Lento, e scelgo il pomodoro migliore. Tu sei veloce e scegli le parole peggiori.', 'Lent, et je choisis la meilleure tomate. Toi, tu es rapide et tu choisis les pires mots.|Lent, et je choisis la meilleure tomate. Toi, tu es rapide et tu choisis les pires mots.')]),
    ],
    praca: [
      P(X('Você lê jornal? A molecada de hoje só lê celular. Eu leio o jornal e reclamo dele. É o meu esporte.', 'Do you read the paper? Kids today only read their phones. I read the paper and complain about it. It’s my sport.', '¿Lees el periódico? Los chicos de hoy solo leen el celular. Yo leo el periódico y me quejo de él. Es mi deporte.', 'Leggi il giornale? I ragazzi di oggi leggono solo il telefono. Io leggo il giornale e mi lamento. È il mio sport.', 'Tu lis le journal ? Les jeunes d’aujourd’hui ne lisent que leur téléphone. Moi, je lis le journal et je râle. C’est mon sport.'),
        [[X('Leio a parte de esportes.', 'I read the sports section.', 'Leo la parte de deportes.', 'Leggo la parte sportiva.', 'Je lis la page des sports.'), X('Boa! A única parte que presta. O resto é preço subindo e político prometendo.', 'Good! The only part worth anything. The rest is prices going up and politicians promising.', '¡Bien! La única parte que sirve. Lo demás son precios que suben y políticos que prometen.', 'Bene! L’unica parte che vale qualcosa. Il resto sono prezzi che salgono e politici che promettono.', 'Bien ! La seule partie qui vaut le coup. Le reste, c’est des prix qui montent et des politiciens qui promettent.')],
         [X('E o senhor lê o caderno de esportes?', 'And do you read the sports section?', '¿Y usted lee la sección de deportes?', 'E lei la legge la parte sportiva?', 'Et vous, vous lisez la page des sports ?'), X('Leio. E depois dobro do jeito certo, que eu tenho TOC de jornal.', 'I do. And then I fold it the right way, I have newspaper OCD.', 'La leo. Y después la doblo como se debe, que tengo manía con el periódico.', 'La leggo. E poi la ripiego per bene, che ho la fissa del giornale.', 'Je la lis. Et après je la plie correctement, j’ai des tocs avec le journal.')]],
        [X('Jornal é coisa de velho.', 'Newspapers are for old people.', 'El periódico es cosa de viejos.', 'Il giornale è roba da vecchi.', 'Le journal, c’est un truc de vieux.'), X('E eu sou velho, com orgulho. Você é jovem e sem modos, sem orgulho nenhum.', 'And I am old, proudly. You’re young and rude, with no pride at all.', 'Y yo soy viejo, con orgullo. Tú eres joven y maleducado, sin ningún orgullo.|Y yo soy viejo, con orgullo. Tú eres joven y maleducada, sin ningún orgullo.', 'E io sono vecchio, con orgoglio. Tu sei giovane e maleducato, senza nessun orgoglio.|E io sono vecchio, con orgoglio. Tu sei giovane e maleducata, senza nessun orgoglio.', 'Et je suis vieux, avec fierté. Toi, tu es jeune et mal élevé, sans aucune fierté.|Et je suis vieux, avec fierté. Toi, tu es jeune et mal élevée, sans aucune fierté.')]),
    ],
    obra: [
      P(X('Ficou com medo de eu falir, foi? Eu juntei esse dinheiro em vinte anos de chapa. Agora é tudo ou nada.', 'Worried I’ll go broke? I saved this money over twenty years on the griddle. It’s all or nothing now.', '¿Te dio miedo que quiebre? Junté esta plata en veinte años de plancha. Ahora es todo o nada.', 'Hai paura che io fallisca? Ho messo da parte questi soldi in vent’anni di piastra. Adesso è tutto o niente.', 'Tu as peur que je fasse faillite ? J’ai économisé cet argent en vingt ans de plaque. Maintenant c’est tout ou rien.'),
        [[X('Vai dar certo, seu Valdemar.', 'It’s going to work out, Mr. Valdemar.', 'Va a salir bien, don Valdemar.', 'Andrà bene, signor Valdemar.', 'Ça va marcher, monsieur Valdemar.'), X('Vai. Tem que dar. E se não der, eu reclamo do pedreiro até o fim da vida.', 'It will. It has to. And if it doesn’t, I’ll complain about the builder for the rest of my life.', 'Va a salir. Tiene que salir. Y si no, me quejo del albañil hasta el fin de mi vida.', 'Andrà. Deve andare. E se no, mi lamenterò del muratore per il resto della vita.', 'Ça va marcher. Il le faut. Et sinon, je me plaindrai du maçon jusqu’à la fin de ma vie.')],
         [X('Eu vou ser o primeiro cliente.|Eu vou ser a primeira cliente.', 'I’ll be the first customer.', 'Voy a ser el primer cliente.|Voy a ser la primera clienta.', 'Sarò il primo cliente.|Sarò la prima cliente.', 'Je serai le premier client.|Je serai la première cliente.'), X('Vai mesmo. Já tá decidido. Sábado, dez horas, você corta a fita comigo.', 'You will. It’s decided. Saturday, ten o’clock, you cut the ribbon with me.', 'Seguro que sí. Ya está decidido. Sábado, a las diez, cortas la cinta conmigo.', 'Certo. È già deciso. Sabato, alle dieci, tagli il nastro con me.', 'C’est sûr. C’est décidé. Samedi, dix heures, tu coupes le ruban avec moi.')]],
        [X('Reformar pra quê? Ninguém liga.', 'Why renovate? Nobody cares.', '¿Reformar para qué? A nadie le importa.', 'Ristrutturare a che pro? Non interessa a nessuno.', 'Rénover pour quoi faire ? Tout le monde s’en fiche.'), X('Você não liga. A cidade liga. Se não gostou, o mercado do outro lado vende miojo.', 'You don’t care. The town cares. If you don’t like it, the market across the street sells instant noodles.', 'A ti no te importa. A la ciudad sí. Si no te gusta, el mercado de enfrente vende fideos instantáneos.', 'A te non interessa. Alla città sì. Se non ti piace, il market di fronte vende i noodles istantanei.', 'Toi, tu t’en fiches. La ville, non. Si ça ne te plaît pas, le marché d’en face vend des nouilles instantanées.')]),
    ],
    cemiterio: [
      P(X('Toda segunda eu conto pra ela como foi a semana. Ela gostava de saber tudo. Até o preço do tomate.', 'Every Monday I tell her how the week went. She liked to know everything. Even the price of tomatoes.', 'Cada lunes le cuento cómo fue la semana. A ella le gustaba saberlo todo. Hasta el precio del tomate.', 'Ogni lunedì le racconto com’è andata la settimana. Le piaceva sapere tutto. Perfino il prezzo dei pomodori.', 'Chaque lundi, je lui raconte comment s’est passée la semaine. Elle aimait tout savoir. Même le prix des tomates.'),
        [[X('Conta de mim também?', 'Do you tell her about me too?', '¿Le cuenta de mí también?', 'Le racconta anche di me?', 'Vous lui parlez de moi aussi ?'), X('Conto. Ela ia gostar de você. Ia te dar bronca por comer muito podrão, mas ia gostar.', 'I do. She would’ve liked you. She’d scold you for eating too many sandwiches, but she’d like you.', 'Sí. Le habrías caído bien. Te iba a regañar por comer mucho podrão, pero le habrías caído bien.', 'Sì. Le saresti piaciuto. Ti avrebbe sgridato per i troppi podrão, ma le saresti piaciuto.|Sì. Le saresti piaciuta. Ti avrebbe sgridata per i troppi podrão, ma le saresti piaciuta.', 'Oui. Elle t’aurait bien aimé. Elle t’aurait grondé pour tous ces podrões, mais elle t’aurait aimé.|Oui. Elle t’aurait bien aimée. Elle t’aurait grondée pour tous ces podrões, mais elle t’aurait aimée.')],
         [X('Posso ficar um pouco aqui com o senhor?', 'Can I stay here with you for a bit?', '¿Puedo quedarme un rato aquí con usted?', 'Posso restare un po’ qui con lei?', 'Je peux rester un peu ici avec vous ?'), X('Pode. ...Fica quietinho, que ela gostava de silêncio de manhã.|Pode. ...Fica quietinha, que ela gostava de silêncio de manhã.', 'You can. ...Keep quiet, she liked silence in the morning.', 'Puedes. ...Quédate calladito, que a ella le gustaba el silencio por la mañana.|Puedes. ...Quédate calladita, que a ella le gustaba el silencio por la mañana.', 'Puoi. ...Stai zitto zitto, che a lei piaceva il silenzio la mattina.|Puoi. ...Stai zitta zitta, che a lei piaceva il silenzio la mattina.', 'Tu peux. ...Reste tranquille, elle aimait le silence le matin.')]],
        [X('Credo, que papo de velório.', 'Ugh, what a funeral conversation.', 'Uf, qué charla de velorio.', 'Che mortorio, questi discorsi.', 'Beurk, quelle conversation d’enterrement.'), X('Você tá num cemitério, criatura. Se não sabe respeitar, a saída é por ali.', 'You’re in a cemetery, for heaven’s sake. If you can’t show respect, the exit is that way.', 'Estás en un cementerio, criatura. Si no sabes respetar, la salida es por allá.', 'Sei in un cimitero, creatura. Se non sai portare rispetto, l’uscita è di là.', 'Tu es dans un cimetière, voyons. Si tu ne sais pas respecter, la sortie est par là.')]),
      P(X('Margarida era a flor preferida dela. Dizia que era flor de gente simples. Igual a gente.', 'Daisies were her favorite flower. She said they were flowers for simple people. Like us.', 'La margarita era su flor favorita. Decía que era flor de gente sencilla. Como nosotros.', 'La margherita era il suo fiore preferito. Diceva che era il fiore della gente semplice. Come noi.', 'La marguerite était sa fleur préférée. Elle disait que c’était la fleur des gens simples. Comme nous.'),
        [[X('Ficaram lindas no túmulo.', 'They look beautiful on the grave.', 'Quedaron lindas en la tumba.', 'Stanno benissimo sulla tomba.', 'Elles sont très belles sur la tombe.'), X('Ficaram, né? A Zefa separa as melhores pra mim. Ela sabe pra quem é.', 'They do, right? Zefa saves the best ones for me. She knows who they’re for.', 'Sí, ¿no? Zefa me guarda las mejores. Sabe para quién son.', 'Vero? La Zefa mi tiene da parte le migliori. Sa per chi sono.', 'N’est-ce pas ? Zefa me garde les plus belles. Elle sait pour qui c’est.')],
         [X('Ela devia ter um sorriso bonito.', 'She must have had a beautiful smile.', 'Debía tener una sonrisa linda.', 'Doveva avere un bel sorriso.', 'Elle devait avoir un beau sourire.'), X('O mais bonito da cidade. E ela sorria pra mim, acredita? Pra mim. Até hoje eu não entendo.', 'The most beautiful in town. And she smiled at me, can you believe it? At me. I still don’t understand it.', 'La más linda de la ciudad. Y me sonreía a mí, ¿lo puedes creer? A mí. Hasta hoy no lo entiendo.', 'Il più bello della città. E sorrideva a me, ci credi? A me. Ancora oggi non lo capisco.', 'Le plus beau de la ville. Et elle me souriait, tu le crois ? À moi. Je ne comprends toujours pas.')]],
        [X('Já faz tempo, hora de superar.', 'It’s been a while, time to move on.', 'Ya pasó tiempo, hora de superarlo.', 'È passato tanto, è ora di andare avanti.', 'Ça fait longtemps, il est temps de passer à autre chose.'), X('Superar? Ninguém supera um amor desses. A gente aprende a carregar. Agora me deixa aqui com ela.', 'Move on? Nobody moves on from a love like that. You learn to carry it. Now leave me here with her.', '¿Superarlo? Nadie supera un amor así. Uno aprende a cargarlo. Ahora déjame aquí con ella.', 'Andare avanti? Nessuno va avanti da un amore così. Si impara a portarlo. Adesso lasciami qui con lei.', 'Passer à autre chose ? Personne ne passe à autre chose après un amour pareil. On apprend à le porter. Maintenant laisse-moi ici avec elle.')]),
    ],
  };
  PAPOS.dentro = PAPOS.balcao; PAPOS.anda = PAPOS.balcao; PAPOS.sacolas = PAPOS.mercado; PAPOS.flores = PAPOS.feira; PAPOS.inaug = PAPOS.obra;
  PAPOS.lanche = PAPOS.balcao;

  // a 1ª conversa no cemitério (segunda de manhã): a Cida
  const CIDA = [
    X('Ah... é você. Pode chegar. Fala baixinho, que aqui todo mundo tá descansando.', 'Ah... it’s you. Come closer. Speak softly, everyone here is resting.', 'Ah... eres tú. Acércate. Habla bajito, que aquí todos están descansando.', 'Ah... sei tu. Avvicinati. Parla piano, che qui stanno tutti riposando.', 'Ah... c’est toi. Approche. Parle doucement, ici tout le monde se repose.'),
    X('Essa aqui é a Cida. Aparecida. Minha esposa.', 'This is Cida. Aparecida. My wife.', 'Esta es Cida. Aparecida. Mi esposa.', 'Questa è la Cida. Aparecida. Mia moglie.', 'Voici Cida. Aparecida. Ma femme.'),
    X('Trinta e dois anos casados. O lanche quem abriu foi ela, sabia? O primeiro cachorro-quente daquela chapa foi ela que vendeu. Eu só ficava reclamando do lado.', 'Thirty-two years married. She’s the one who opened the snack bar, you know? The first hot dog off that griddle, she sold it. I just stood next to her complaining.', 'Treinta y dos años casados. La lonchería la abrió ella, ¿sabías? El primer pancho de esa plancha lo vendió ella. Yo solo me quejaba al lado.', 'Trentadue anni di matrimonio. Il chiosco l’ha aperto lei, lo sapevi? Il primo hot dog di quella piastra l’ha venduto lei. Io stavo lì accanto a lamentarmi.', 'Trente-deux ans de mariage. C’est elle qui a ouvert le snack, tu sais ? Le premier hot-dog de cette plaque, c’est elle qui l’a vendu. Moi, je râlais à côté.'),
    X('Ela tinha uma doença autoimune. O corpo dela brigava com ele mesmo, sabe? Foi apagando devagarinho... e eu do lado, segurando a mão dela até o fim.', 'She had an autoimmune disease. Her body fought against itself, you know? She faded away little by little... and I was by her side, holding her hand until the end.', 'Tenía una enfermedad autoinmune. Su cuerpo peleaba contra sí mismo, ¿sabes? Se fue apagando despacito... y yo al lado, tomándole la mano hasta el final.', 'Aveva una malattia autoimmune. Il suo corpo combatteva contro se stesso, capisci? Si è spenta piano piano... e io accanto, a tenerle la mano fino alla fine.', 'Elle avait une maladie auto-immune. Son corps se battait contre lui-même, tu comprends ? Elle s’est éteinte petit à petit... et moi à côté, à lui tenir la main jusqu’au bout.'),
    X('Depois dela eu nunca quis mais ninguém. O povo oferece, apresenta prima, viúva da rua de cima... Não tem jeito. Meu coração já tem dona.', 'After her I never wanted anyone else. People offer, introduce cousins, the widow from up the street... No way. My heart already belongs to someone.', 'Después de ella nunca quise a nadie más. La gente ofrece, presenta primas, la viuda de la calle de arriba... No hay caso. Mi corazón ya tiene dueña.', 'Dopo di lei non ho mai voluto nessun’altra. La gente offre, presenta cugine, la vedova della strada di sopra... Niente da fare. Il mio cuore ha già una padrona.', 'Après elle, je n’ai plus jamais voulu personne. Les gens proposent, présentent une cousine, la veuve de la rue d’en haut... Rien à faire. Mon cœur a déjà sa propriétaire.'),
    X('Agora eu só espero o dia da gente se reencontrar. Sem pressa, viu? Ela ia brigar comigo se eu chegasse antes da hora. Até lá, eu cuido do lanche dela.', 'Now I just wait for the day we meet again. No rush, okay? She’d scold me if I showed up early. Until then, I take care of her snack bar.', 'Ahora solo espero el día de reencontrarnos. Sin apuro, ¿eh? Me regañaría si llegara antes de tiempo. Hasta entonces, cuido su lonchería.', 'Adesso aspetto solo il giorno in cui ci rincontreremo. Senza fretta, eh? Mi sgriderebbe se arrivassi prima del tempo. Fino ad allora, mi prendo cura del suo chiosco.', 'Maintenant, j’attends juste le jour où on se retrouvera. Sans me presser, hein ? Elle me gronderait si j’arrivais en avance. D’ici là, je m’occupe de son snack.'),
  ];
  const CIDA_OPS = [
    [X('Ela deve ter sido incrível.', 'She must have been amazing.', 'Ella debió ser increíble.', 'Doveva essere straordinaria.', 'Elle devait être formidable.'), X('Foi. É. A gente não para de ser incrível só porque foi embora.', 'She was. She is. You don’t stop being amazing just because you’re gone.', 'Lo fue. Lo es. Uno no deja de ser increíble solo porque se fue.', 'Lo era. Lo è. Non si smette di essere straordinari solo perché si è andati via.', 'Elle l’était. Elle l’est. On ne cesse pas d’être formidable juste parce qu’on est parti.')],
    [X('Obrigado por me contar, seu Valdemar.|Obrigada por me contar, seu Valdemar.', 'Thank you for telling me, Mr. Valdemar.', 'Gracias por contármelo, don Valdemar.', 'Grazie di avermelo raccontato, signor Valdemar.', 'Merci de me l’avoir raconté, monsieur Valdemar.'), X('Eu que agradeço. Faz tempo que eu não falo dela em voz alta pra ninguém. Só pra ela.', 'I’m the one who should thank you. It’s been a long time since I talked about her out loud to anyone. Only to her.', 'Yo te agradezco. Hace tiempo que no hablo de ella en voz alta con nadie. Solo con ella.', 'Sono io che ringrazio. È da tanto che non parlo di lei ad alta voce con nessuno. Solo con lei.', 'C’est moi qui te remercie. Ça fait longtemps que je n’ai pas parlé d’elle à voix haute à quelqu’un. Seulement à elle.')],
  ];
  const CIDA_GROSSA = [X('Credo, que papo de velório.', 'Ugh, what a funeral conversation.', 'Uf, qué charla de velorio.', 'Che mortorio, questi discorsi.', 'Beurk, quelle conversation d’enterrement.'), X('...Pode ir embora. Aqui não é lugar pra isso.', '...You can leave. This isn’t the place for that.', '...Puedes irte. Este no es lugar para eso.', '...Puoi andartene. Questo non è il posto.', '...Tu peux t’en aller. Ce n’est pas l’endroit.')];
  // as segundas seguintes: uma fala curta antes do menu
  const CEM_OI = [
    X('Segunda-feira de novo. Vim trocar as flores e contar as novidades.', 'Monday again. I came to change the flowers and tell her the news.', 'Lunes otra vez. Vine a cambiar las flores y contarle las novedades.', 'Di nuovo lunedì. Sono venuto a cambiare i fiori e a raccontarle le novità.', 'Encore lundi. Je suis venu changer les fleurs et lui raconter les nouvelles.'),
    X('Contei pra ela da semana. Se pudesse, ela mandava todo mundo comer menos podrão.', 'I told her about the week. If she could, she’d tell everyone to eat fewer sandwiches.', 'Le conté de la semana. Si pudiera, mandaría a todo el mundo a comer menos podrão.', 'Le ho raccontato la settimana. Se potesse, direbbe a tutti di mangiare meno podrão.', 'Je lui ai raconté la semaine. Si elle pouvait, elle dirait à tout le monde de manger moins de podrões.'),
    X('Bom dia. Ela tá bem. Eu sei que tá.', 'Good morning. She’s doing well. I know she is.', 'Buen día. Ella está bien. Yo sé que sí.', 'Buongiorno. Lei sta bene. Lo so.', 'Bonjour. Elle va bien. Je le sais.'),
  ];

  // as roupas dele: [roupa do fase2.modeloPessoa, cores]
  const ROUPAS = {
    trabalho: [0, ['#f2f2ee', '#2a3f66', '#f2f2ee', '#f2f2ee']],          // camiseta branca e bermuda azul (a do balcão, sem o avental)
    domingo: [13, ['#f2f2ee', '#7a4a2a', '#c8a050', '#9bd1f0']],         // camisa social listrada e bermuda marrom (feira e praça)
    varzea: [3, ['#c8352b', '#f2f2ee', '#1c1c1f', '#1c1c1f']],           // a polo vermelha do time dele
    cemiterio: [6, ['#3a3f4a', '#26262c', '#f2f2ee', '#f2f2ee']],        // camisa social escura e calça preta
    obra: [6, ['#9bd1f0', '#2a3f66', '#f2f2ee', '#f2f2ee']],             // camisa azul-clara (e o capacete)
    festa: [6, ['#f4f4ec', '#1f2a44', '#f2f2ee', '#f2f2ee']],            // camisa branca e calça azul-marinho (e a gravata-borboleta)
  };
  const VEL_V = 2.0;

  // os PRATOS NOVOS (depois da reforma), de acordo com o conselho: saudável ou artesanal (os clássicos continuam)
  const PRATOS = {
    artesanal: [
      { id: 'vSmash', nome: X('Smash do Valdemar', 'Valdemar’s Smash', 'Smash de Valdemar', 'Smash del Valdemar', 'Smash de Valdemar'), preco: 24, enche: 1 },
      { id: 'vArtesanal', nome: X('Artesanal da Casa', 'House Craft Burger', 'Artesanal de la Casa', 'Artigianale della Casa', 'Artisanal Maison'), preco: 32, enche: 1.5 },
      { id: 'vBacon', nome: X('Bacon Monstro', 'Monster Bacon', 'Bacon Monstruo', 'Bacon Mostro', 'Bacon Monstre'), preco: 36, enche: 2 },
      { id: 'vBatata', nome: X('Batata rústica', 'Rustic fries', 'Papas rústicas', 'Patate rustiche', 'Frites rustiques'), preco: 14, enche: 0.5 },
    ],
    saudavel: [
      { id: 'vNatural', nome: X('Natural de frango', 'Chicken sandwich', 'Sándwich natural de pollo', 'Panino naturale al pollo', 'Sandwich nature au poulet'), preco: 16, enche: 1, saudavel: true },
      { id: 'vIntegral', nome: X('Integral de peito de peru', 'Whole-wheat turkey', 'Integral de pechuga de pavo', 'Integrale al tacchino', 'Complet à la dinde'), preco: 18, enche: 1, saudavel: true },
      { id: 'vWrap', nome: X('Wrap de atum', 'Tuna wrap', 'Wrap de atún', 'Wrap al tonno', 'Wrap au thon'), preco: 20, enche: 1, saudavel: true },
      { id: 'vSuco', nome: X('Suco verde', 'Green juice', 'Jugo verde', 'Succo verde', 'Jus vert'), preco: 10, enche: 0.3, saudavel: true },
    ],
  };
  // os ícones (16 x 16, o mesmo jeito dos do cidade.js: desenha, contorna de escuro e amplia sem borrar)
  function iconeV(id) {
    const N = 16, g = Array.from({ length: N }, () => Array(N).fill(null));
    const px = (x, y, c) => { if (x >= 0 && x < N && y >= 0 && y < N) g[y][x] = c; };
    const rc = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const PAO = '#e0a040', PAO2 = '#c88a2c', PAO3 = '#a8701c', BRI = '#c8782a', GER = '#fff0c8', MEAT = '#6b3a1e', QJ = '#f2c230', CHED = '#e8902a', ALF = '#5fae5a', TOM = '#d8402f', BAC = '#c8503a';
    const pilha = (x, w, cam, yFim, topo) => { let y = yFim; rc(x + 1, y - 1, w - 2, 1, PAO3); rc(x, y - 2, w, 1, PAO2); y -= 2;
      for (let k = cam.length - 1; k >= 0; k--) { const [c, h, onda] = cam[k]; y -= h; rc(x, y, w, h, c); if (onda) for (let i = 0; i < w; i += 2) px(x + i, y + h, c); }
      const t = topo || PAO; rc(x, y - 1, w, 1, t); rc(x + 1, y - 2, w - 2, 1, t); rc(x + 2, y - 3, w - 4, 1, t); px(x + 4, y - 2, GER); px(x + (w >> 1) + 1, y - 3, GER); px(x + w - 4, y - 2, GER); };
    if (id === 'vSmash') { pilha(1, 14, [[CHED, 1, true], [MEAT, 2], [CHED, 1, true], [MEAT, 2]], 15); }
    else if (id === 'vArtesanal') { pilha(1, 14, [[ALF, 1, true], [TOM, 1], ['#8a4a8a', 1], [CHED, 1, true], [MEAT, 3]], 15, BRI); rc(7, 0, 1, 3, '#c8a068'); }
    else if (id === 'vBacon') { pilha(1, 14, [[BAC, 1, true], [QJ, 1], [MEAT, 2], [BAC, 1, true], [MEAT, 2]], 15, BRI); for (const x of [0, 15]) { rc(x, 8, 1, 2, BAC); } }
    else if (id === 'vBatata') { rc(4, 8, 8, 7, '#c8352b'); rc(5, 9, 6, 1, '#f4f4ec'); for (const [x, h] of [[4, 5], [5, 7], [6, 4], [7, 6], [8, 7], [9, 5], [10, 6], [11, 4]]) rc(x, 8 - h + 2, 1, h - 1, x % 2 ? '#f2c230' : '#e8b030'); }
    else if (id === 'vNatural' || id === 'vIntegral') {                 // o sanduíche de pão de forma, de lado: pão, alface, recheio, tomate, pão
      const integ = id === 'vIntegral', P1 = integ ? '#b8864a' : '#f4ecd8', P2 = integ ? '#8a5e2a' : '#d8c8a8', REC = integ ? '#e89a9a' : '#f0d8a8';
      rc(1, 3, 14, 1, P2); rc(1, 4, 14, 3, P1); rc(1, 7, 14, 1, ALF); for (let x = 1; x < 15; x += 2) px(x, 8, ALF);
      rc(1, 9, 14, 2, REC); rc(1, 11, 14, 1, TOM); rc(1, 12, 14, 3, P1); rc(1, 15, 14, 1, P2);
      if (integ) for (const [x, y] of [[3, 5], [7, 4], [11, 6], [5, 13], [10, 12], [13, 14]]) px(x, y, '#5a3a1a');
    } else if (id === 'vWrap') {
      const MASSA = '#e8d0a0', MASSA2 = '#c8a870';
      for (let y = 4; y < 15; y++) { const x0 = Math.max(1, 9 - y), x1 = Math.min(14, 20 - y); rc(x0, y, x1 - x0 + 1, 1, y % 3 === 0 ? MASSA2 : MASSA); }
      for (const [x, y] of [[4, 6], [5, 5], [6, 4], [7, 3], [8, 2], [9, 2], [10, 3]]) { px(x, y, ALF); px(x + 1, y, '#e8b0a0'); }
      px(6, 5, TOM); px(9, 3, TOM);
    } else if (id === 'vSuco') {
      for (let y = 4; y < 15; y++) { const enc = y > 10 ? 1 : 0; rc(4 + enc, y, 8 - enc * 2, 1, y === 4 ? '#f4f4ec' : y < 6 ? '#a8e070' : '#6cbe3e'); }
      rc(9, 0, 1, 5, '#f4f4ec'); rc(10, 0, 2, 1, '#f4f4ec'); px(6, 7, '#c8f0a0'); px(7, 9, '#c8f0a0');
    } else if (id === 'trofeu') {
      rc(3, 2, 10, 2, '#f2c230'); rc(4, 4, 8, 3, '#f2c230'); rc(5, 7, 6, 1, '#e8b020'); rc(7, 8, 2, 3, '#e8b020'); rc(5, 11, 6, 1, '#c89a1a'); rc(4, 12, 8, 3, '#7a4a2a');
      px(1, 3, '#f2c230'); px(2, 4, '#f2c230'); px(2, 5, '#f2c230'); px(14, 3, '#f2c230'); px(13, 4, '#f2c230'); px(13, 5, '#f2c230'); px(6, 3, '#fff6c8'); px(5, 4, '#fff6c8');
    }
    const k = '#2a1206', out = g.map((r) => r.slice());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x]) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < N && xx >= 0 && xx < N && g[yy][xx]) { out[y][x] = k; break; } } }
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d');
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (out[y][x]) { cx.fillStyle = out[y][x]; cx.fillRect(x, y, 1, 1); }
    cv.style.cssText = 'width:64px;height:64px;image-rendering:pixelated;display:block;margin:0 auto;';
    return cv;
  }

  function criar(api) {
    const S = api.S, fala = api.fala, esperar = api.esperar, andar = api.andar;
    const preto = async (v, ms) => { if (!v) await esperar(160); return api.preto(v, ms); };   // clareia só depois que a pose e os objetos da cena já foram aplicados
    const M = { A: null, roupa: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0, rotas: {}, ocultos: [], lugarF: null, dentroA: null, mercA: null,
      vis: {}, tapume: null, novo: null, operario: null, florT: null, eCache: null };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();                                     // 0 = segunda ... 5 = sábado, 6 = domingo
    const dsDe = (n) => api.diaSemanaDe(n);
    const VA = () => { const d = dd(); return d.seuVal || (d.seuVal = { oi: false, cemOi: false, convite50: null, cena50: null, reforma: null, convite100: null, camp: null, gratisDia: 0, florDia: 0 }); };
    const nomeV = () => T(TX.nome);
    // o texto: a tradução, o lado do gênero ("masculino|feminino") e o nome do jogador no {0}
    const tt = (k) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s.split('{0}').join(api.nomeJog()); };
    function registrarFala(A, chave) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[chave || 'valFds'] = { A, nome: nomeV(), voz: 1 }; }
    const cam = (c) => api.camCena(c), Dr = () => S().dir;             // (8.2.3) Dr(): o diretor das cenas (direcao.js)
    const somarV = (n) => api.Amizade.somar('val', n);
    const gravar = () => api.gravar(dd().ponto || 'chegada');
    const colCidade = () => { const s = S(); return s.fora ? s.fora.col : s.col; };
    const grupoCidade = () => S().grupoCidade || S().grupo;
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('valdemar'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); if (api.cenaNoLimpo) api.cenaNoLimpo(); }
    function terminar() { M.cena = false; M.zona = null; M.fica = null; devolverOcultos(); { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    // ninguém de fora atravessa a cena: quem está perto some enquanto ela dura e volta depois
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return;
      for (const A of s.npcs) { if (!A || A === M.A || A === M.dentroA || A.tipo === 'cena' || A.oculto || (M.fica && M.fica.includes(A))) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
      // os carros da avenida também não passam na frente da câmera (somem perto da cena e voltam depois)
      for (const C of s.carros || []) if (C.m) { const longe = Math.hypot(C.x - Z.x, C.z - Z.z) > Z.r; if (!longe && C.m.visible) { C.m.visible = false; (M.carrosFora || (M.carrosFora = [])).push(C); } }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; for (const C of M.carrosFora || []) if (C.m && C.ativo) C.m.visible = true; M.carrosFora = []; }
    function prop(o, pai) { (pai || S().grupo).add(o); M.props.push(o); return o; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; A.correndo = false; A.rota = null; }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function soltar(o) { if (o && o.parent) o.parent.remove(o); }
    const G = () => new api.Geo();
    // o objeto na mão: a malha sai 10 cm para cima (o "Geo.box" é feito pela base); "entra" = quanto fica dentro da mão (a ponta dos dedos é y 0)
    function naMao(Gg, h, entra) { const m = Gg.malha(api.MAT); m.position.y = -0.1 - h + entra; const g = new THREE.Group(); g.add(m); return g; }

    // ================================================================ OS OBJETOS dele
    function sacolaMesh() { const g = G(); g.box(0.26, 0.3, 0.14, '#f4f4ec', 0, 0.1, 0); g.box(0.2, 0.06, 0.12, '#e8302a', 0, 0.22, 0); g.box(0.1, 0.08, 0.1, '#6cae3e', -0.06, 0.4, 0.01); g.box(0.08, 0.1, 0.08, '#e0a040', 0.06, 0.4, -0.01); g.box(0.02, 0.06, 0.02, '#f4f4ec', -0.08, 0.38, 0); g.box(0.02, 0.06, 0.02, '#f4f4ec', 0.08, 0.38, 0); return naMao(g, 0.36, 0.06); }
    function cestaMesh() { const g = G(); g.box(0.36, 0.2, 0.24, '#c8352b', 0, 0.1, 0); g.box(0.3, 0.02, 0.2, '#a8202a', 0, 0.3, 0); g.box(0.1, 0.08, 0.08, '#f2c230', -0.08, 0.26, 0.02); g.box(0.08, 0.1, 0.06, '#6cae3e', 0.08, 0.26, -0.02); g.box(0.02, 0.18, 0.02, '#8c9199', -0.15, 0.3, 0); g.box(0.02, 0.18, 0.02, '#8c9199', 0.15, 0.3, 0); g.box(0.32, 0.02, 0.02, '#8c9199', 0, 0.46, 0); return naMao(g, 0.36, 0.05); }
    function buqueMesh() {                                                   // o buquê de margaridas (o cabo para dentro da mão; as flores para a frente)
      const g = G(); g.box(0.035, 0.26, 0.035, '#4a8a3a', 0, 0.1, 0); g.box(0.09, 0.08, 0.09, '#f4f4ec', 0, 0.12, 0);
      for (const [dx, dz] of [[0, 0], [0.05, 0.03], [-0.05, 0.02], [0.02, -0.05], [-0.03, -0.04]]) { g.box(0.06, 0.02, 0.06, '#f8f8f0', dx, 0.36 + Math.abs(dx) * 0.5, dz); g.box(0.025, 0.025, 0.025, '#f2c230', dx, 0.375 + Math.abs(dx) * 0.5, dz); }
      const m = g.malha(api.MAT); m.rotation.z = -Math.PI / 2; m.position.set(0.05, -0.12, 0); const gr = new THREE.Group(); gr.add(m); return gr;   // deitado, as flores para a frente (+x)
    }
    function buqueChao() {                                                   // no túmulo: o buquê deitado no pé da lápide
      const g = G(); g.box(0.04, 0.03, 0.3, '#4a8a3a', 0, 0, 0); g.box(0.12, 0.05, 0.1, '#f4f4ec', 0, 0, -0.06);
      for (const [dx, dz] of [[0, 0.15], [0.06, 0.12], [-0.06, 0.13], [0.03, 0.2], [-0.03, 0.19], [0.07, 0.19]]) { g.box(0.065, 0.025, 0.065, '#f8f8f0', dx, 0.02, dz); g.box(0.03, 0.03, 0.03, '#f2c230', dx, 0.03, dz); }
      return g.malha(api.MAT);
    }
    // o jornal aberto (de pé, na frente do peito: preso no corpo, +x é a frente dele); a página virada para ele e a de trás para quem olha
    function jornalMesh() { const g = G(); g.box(0.015, 0.4, 0.5, '#ecebe2', 0, 0, 0); g.box(0.004, 0.06, 0.44, '#2a2a2a', 0.009, 0.31, 0); for (let i = 0; i < 6; i++) g.box(0.004, 0.018, 0.2, '#7a7a7a', 0.009, 0.06 + i * 0.04, -0.12); g.box(0.004, 0.14, 0.18, '#9a9a9a', 0.009, 0.1, 0.12); g.box(0.004, 0.36, 0.006, '#c8c4b8', 0.009, 0.02, 0); return g.malha(api.MAT); }
    function capaceteMesh() { const g = G(); g.box(0.6, 0.16, 0.6, '#f2c230', 0, 0, 0); g.box(0.5, 0.06, 0.5, '#f2c230', 0, 0.16, 0); g.box(0.72, 0.035, 0.66, '#e8b020', 0.04, 0, 0); g.box(0.08, 0.04, 0.5, '#e8b020', 0, 0.22, 0); return g.malha(api.MAT); }   // a cabeça do boneco tem 56 cm (do pescoço, y 0, ao topo)
    function gravataMesh() { const g = G(); g.box(0.04, 0.05, 0.03, '#c8202a', 0, 0, 0); g.box(0.06, 0.07, 0.025, '#c8202a', -0.05, -0.01, 0); g.box(0.06, 0.07, 0.025, '#c8202a', 0.05, -0.01, 0); return g.malha(api.MAT); }
    function caderninhoMesh(aberto) { const g = G(); if (aberto) { g.box(0.2, 0.012, 0.15, '#f4f0e0', -0.1, 0, 0); g.box(0.2, 0.012, 0.15, '#f4f0e0', 0.1, 0, 0); for (let i = 0; i < 4; i++) { g.box(0.14, 0.003, 0.012, '#5a6a8a', -0.1, 0.012, -0.05 + i * 0.03); g.box(0.12, 0.003, 0.012, '#5a6a8a', 0.09, 0.012, -0.05 + i * 0.03); } g.box(0.4, 0.008, 0.16, '#2a4a7a', 0, -0.006, 0); } else g.box(0.2, 0.03, 0.15, '#2a4a7a', 0, 0, 0); return g.malha(api.MAT); }
    function canetaMesh() { const g = G(); g.box(0.012, 0.14, 0.012, '#1f3a8a', 0, 0.1, 0); g.box(0.008, 0.02, 0.008, '#c9ced4', 0, 0.09, 0); return naMao(g, 0.14, 0.05); }
    function apitoMesh() { const g = G(); g.box(0.05, 0.03, 0.03, '#c9ced4', 0, 0.1, 0); g.box(0.02, 0.02, 0.02, '#c9ced4', 0.03, 0.12, 0); return naMao(g, 0.03, 0.01); }
    function tesouraMesh() { const g = G(); g.box(0.03, 0.3, 0.012, '#c9ced4', -0.012, 0.1, 0); g.box(0.03, 0.3, 0.012, '#d8dde2', 0.012, 0.1, 0.008); g.box(0.07, 0.07, 0.02, '#c8202a', -0.03, 0.06, 0); g.box(0.07, 0.07, 0.02, '#c8202a', 0.03, 0.06, 0.01); const m = g.malha(api.MAT); m.rotation.z = -Math.PI / 2; m.position.set(0.08, -0.1, 0); const gr = new THREE.Group(); gr.add(m); return gr; }

    // ================================================================ OS LUGARES (pontos no mundo da cidade)
    function casaV() { const C = api.casaValdemar(); return C ? { C, dentro: { x: C.x, z: C.z }, rua: { x: C.sx, z: C.sz - 0.6 }, porta: { x: C.sx, z: C.sz } } : null; }
    const portaMerc = () => (api.PORTAS || []).find((p) => p.nome === 'supermercado');
    const PORTA_BAR = () => api.PORTA_BAR_V || { x: -100.2, z: 8.6 };
    function cem() { const C = S().cemiterio; return C && C.TUMULOS ? C : null; }
    const TUMULO_CIDA = 7;                                                   // a lápide da 1ª fileira, na quadra do meio (o cemiterio.js reserva)
    function tumuloCida() { const C = cem(); return C ? C.TUMULOS[TUMULO_CIDA] : null; }
    function banquetas() { return ((S().fora ? S().fora.assentos : S().assentos) || []).filter((a) => a.lanche).sort((a, b) => a.x - b.x); }
    function bancoPraca() { const B = (S().bancos || []).find((b) => Math.abs(b.x - 23.8) < 0.2 && Math.abs(b.z + 14.6) < 0.2); return B && B.lugares ? B.lugares[1] || B.lugares[0] : null; }
    function spotFeira(id) {                                                  // um lugar de freguês na barraca (reservado: ninguém para em cima)
      const fe = S().feira, ev = fe && fe._P && fe._P.ev;
      if (M.lugarF && M.lugarF.id === id && M.lugarF.ev === ev) return M.lugarF.q;
      soltarFeira(); if (!ev || !ev.spots) return null;
      const q = ev.spots.filter((x) => x.V && x.V.B && x.V.B.id === id).sort((a, b) => a.k - b.k).find((x) => !x.dono); if (!q) return null;
      q.dono = { estado: 'valdemar', val: true }; M.lugarF = { id, ev, q: { x: q.x, z: q.z, yaw: Math.PI / 2 }, spot: q };
      return M.lugarF.q;
    }
    function soltarFeira() { const L = M.lugarF; if (!L) return; if (L.spot && L.spot.dono && L.spot.dono.val) L.spot.dono = null; M.lugarF = null; }
    const SPOT_FEIRA = { feiraFrutas: { x: 12.75, z: -25.6 }, feiraFlores: { x: 16.75, z: -25.6 } };
    function lugar(id) {
      const L = api.loja();
      if (id === 'casa') { const c = casaV(); return c ? { x: c.dentro.x, z: c.dentro.z, casa: true } : null; }
      if (id === 'lanche') return L ? { x: L.portaX, z: L.portaZ - 1.6, dentro: { x: L.portaX, z: L.portaZ + 0.3 }, porta: 'lanche' } : null;
      if (id === 'mercado') { const P = portaMerc(); return P ? { x: P.x, z: P.z + 0.7, dentro: { x: P.x, z: P.z - 1.5 }, porta: 'supermercado' } : null; }
      if (id === 'bar') { const P = PORTA_BAR(); return { x: P.x, z: 8.1, dentro: { x: P.x, z: 10.8 }, porta: 'bar' }; }
      if (id === 'varzea') { const V = api.VZ, xp = V.arq[0][0] - 0.7; return { x: xp, z: V.filas[1].z + 0.8, a: { x: 78.6, z: V.filas[0].z, h: V.filas[0].h, yaw: Math.PI / 2 }, via: [{ x: xp, z: V.frente }, { x: 78.6, z: V.frente }] }; }   // (8.0.45, pedido do Herick: margem de respiro) o ponto de chegada era dentro da arquibancada: agora ele dá a volta pela ponta do lance e anda pelo corredor da frente (via)
      if (id === 'feiraFrutas' || id === 'feiraFlores') { const p = SPOT_FEIRA[id]; return { x: p.x, z: p.z, yaw: Math.PI / 2 }; }
      if (id === 'praca') { const a = bancoPraca(); return a ? { x: a.x, z: a.z - 0.75, a } : { x: 24.25, z: -15.35 }; }
      if (id === 'cemiterio') { const T = tumuloCida(); return T ? { x: T.fica.x, z: T.fica.z, yaw: T.yaw, T } : null; }
      if (id === 'obra') return { x: 44.4, z: 7.5, yaw: -Math.PI / 2 };
      if (id === 'inaug') return { x: 41.9, z: 8.1, yaw: Math.PI / 2 };
      if (id === 'conversa50') { const b = banquetas()[2]; return b ? { x: b.x, z: b.z - 0.7, a: b } : { x: 47.9, z: 8.6 }; }
      return null;
    }

    // ================================================================ A REFORMA, A INAUGURAÇÃO E O CAMPEONATO (as datas)
    const ref = () => VA().reforma;
    const emReforma = (n) => { const R = ref(); n = n == null ? dia() : n; return !!R && !R.feita && n >= R.ini; };
    const reformado = () => { const R = ref(); return !!R && !!R.feita; };
    const inaugHoje = (n) => { const R = ref(); n = n == null ? dia() : n; return !!R && R.inaug === n && (!R.feita || R.feitaDia === n); };
    const campHoje = (n) => { const C = VA().camp; n = n == null ? dia() : n; return !!C && !C.venceu && C.dia === n && !C.feito; };
    const diaDeCamp = (n) => { const C = VA().camp; return !!C && (C.jogou === n || (!C.venceu && C.dia === n)); };   // o sábado do campeonato (o lanche fica aberto direto, mesmo depois da disputa)

    // ================================================================ A AGENDA (a posição sai da hora; as caminhadas levam o tempo de verdade)
    //   [lugar, até que horas fica lá, (no lanche) a hora em que abre]. Depois do lanche: 0,3 h fechando a persiana (o cidade.js faz).
    function agendaDoDia(n) {
      n = n == null ? dia() : n;
      const v = VA(), d = dsDe(n), obra = emReforma(n) && n < ref().inaug;
      if (d === 0) return obra ? { ini: 5.8, L: [['casa', 5.95], ['cemiterio', 8.35], ['obra', 17.0], ['casa', 18.35], ['bar', 26]] }
        : { ini: 5.8, L: [['casa', 5.95], ['cemiterio', 8.35], ['lanche', 20.0, 9.5], ['bar', 26]] };
      if (d >= 1 && d <= 4) return obra ? { ini: 6.3, L: [['casa', 7.3], ['obra', 17.0], ['casa', 18.35], ['bar', 26]] } : null;
      if (d === 5) {
        const L = [['casa', 7.45], ['mercado', 8.85]];
        if (inaugHoje(n)) { const R = ref(), hf = R.feita && R.horaFeita != null ? R.horaFeita : null;   // inaugurou com o jogador: o salão abre na hora
          if (hf != null) L.push(['lanche', 20.0, hf]); else L.push(['inaug', 10.8], ['lanche', 20.0, 11.0]); }
        else if (diaDeCamp(n)) L.push(['lanche', 20.0, 9.25]);
        else {
          const c50 = v.convite50 && v.convite50.dia === n && !v.cena50;
          L.push(['lanche', 14.0, 9.25]); if (c50) L.push(['conversa50', 15.3]);
          L.push(['varzea', 16.45], ['lanche', 20.0, 17.0]);
        }
        L.push(['bar', 26]); return { ini: 6.3, L };
      }
      if (d === 6) return { ini: 6.3, L: [['casa', 7.55], ['feiraFrutas', 8.85], ['feiraFlores', 9.3], ['praca', 11.0], ['casa', 14.3], ['lanche', 20.0, 15.0], ['bar', 26]] };
      return null;
    }
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b), c = casaV(); if (!A0 || !B0 || !S().rede || !c) return null;   // (sem guardar: o cemitério / a rede podem chegar depois)
      const C = cem(); if ((a === 'cemiterio' || b === 'cemiterio') && !C) return null;
      let pts = [];
      const fora = (id, L0) => id === 'casa' ? c.rua : id === 'cemiterio' && C ? C.RUA : { x: L0.x, z: L0.z };
      const de = fora(a, A0), para = fora(b, B0);
      if (a === 'casa') pts.push(c.dentro, c.porta);
      else if (A0.dentro) pts.push(A0.dentro);
      else if (a === 'cemiterio' && C) { const T = A0.T, cd = C.caminhoDentro(T).map((p) => ({ x: p.x, z: p.z })).reverse(); pts.push(...cd, C.FORA); }
      else if (A0.via) for (let i = A0.via.length - 1; i >= 0; i--) pts.push(A0.via[i]);   // (8.0.45) sai do lugar pelo corredor por onde chegou
      pts.push({ x: de.x, z: de.z });
      const at = atalho(de, para);
      if (at) pts = pts.concat(at);
      else try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
      pts.push({ x: para.x, z: para.z });
      if (b === 'casa') pts.push(c.porta, c.dentro);
      else if (B0.dentro) pts.push(B0.dentro);
      else if (B0.via) for (const p of B0.via) pts.push(p);   // (8.0.45) o trecho final até o lugar (o corredor da arquibancada)
      else if (b === 'cemiterio' && C) { pts.push(C.FORA); pts.push(...C.caminhoDentro(B0.T).map((p) => ({ x: p.x, z: p.z }))); }
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL_V));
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
    // o estado agora: { onde: 'fora' (o cidade.js manda) | 'casa' | 'anda' | 'lanche' | 'bar' | <lugar>, ... }
    function estado(h) {
      const n = dia(); h = h == null ? dd().hora : h;
      const Ag = agendaDoDia(n); if (!Ag || h < Ag.ini) return { onde: 'fora' };
      let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate, abre] = Ag.L[i];
        if (i > 0) {
          const ant = Ag.L[i - 1][0];
          if (ant === 'lanche') { t += 0.3; if (h < t) return { onde: 'lanche', fechando: true, i: i - 1 }; if (id === 'bar') return { onde: 'bar' }; }
          if (ant !== id) { const R = rotaEntre(ant, id), dur = R ? R.dur : 0; if (h < t + dur) return { onde: 'anda', R, k: dur ? (h - t) / dur : 1, de: ant, para: id }; t += dur; }
        }
        const fim = Math.max(ate, t + 0.25);
        if (h < fim) return { onde: id, desde: t, ate: fim, abre: abre != null ? Math.max(abre, t + 0.06) : null, i };
        t = fim;
      }
      return { onde: 'bar' };
    }
    function estadoAgora() { const k = dia() + ':' + dd().hora; if (!M.eCache || M.eCache.k !== k) M.eCache = { k, e: estado() }; return M.eCache.e; }

    // ================================================================ O QUE O cidade.js PERGUNTA
    // quem manda nele agora: null (o cidade.js, o de sempre) · 'lanche' (atrás do balcão: o cidade.js abre/fecha) · 'bar' · 'mod' (aqui)
    function modo() { if (!S() || !S().dados) return null; const e = estadoAgora(); if (e.onde === 'fora') return null; if (e.onde === 'lanche') return 'lanche'; if (e.onde === 'bar') return 'bar'; return 'mod'; }
    // o lanche aberto (só com ele lá): null = o horário de sempre (8h–20h), true/false = hoje quem diz é a agenda
    function lancheAberto(h) {
      if (!S() || !S().dados) return null;
      const n = dia(), Ag = agendaDoDia(n); if (!Ag) return null;
      h = h == null ? dd().hora : h; const e = h === dd().hora ? estadoAgora() : estado(h);
      return e.onde === 'lanche' && !e.fechando && e.abre != null && h >= e.abre && h < e.ate;
    }
    function depoisDeFechar() { const Ag = agendaDoDia(), e = estadoAgora(); if (!Ag) return 'bar'; const i = e.i != null ? e.i : Ag.L.findIndex((q) => q[0] === 'lanche'); const prox = Ag.L[i + 1]; return !prox || prox[0] === 'bar' ? 'bar' : 'mod'; }
    function proximaAbertura() {                                             // a próxima hora de abrir HOJE (ou null)
      const Ag = agendaDoDia(); if (!Ag) return dd().hora < 8 ? 8 : null;
      const h = dd().hora; let melhor = null;
      for (let k = 0; k < 24 * 4; k++) { const hh = Math.ceil(h * 4) / 4 + k / 4; if (hh >= 24) break; const e = estado(hh); if (e.onde === 'lanche' && !e.fechando && e.abre != null && hh >= e.abre) { melhor = e.abre; break; } }
      return melhor;
    }
    function textoFechado() {
      if (emReforma()) return T(TX.reforma);
      const p = proximaAbertura(); return p != null ? T(TX.fechadoAs).replace('{0}', api.fmtHora(p)) : T(TX.fechadoHoje);
    }

    // com o jogador sentado no balcão na hora de fechar: o aviso de acordo com o dia
    function falaFechar() {
      const Ag = agendaDoDia(); if (!Ag) return null;
      const h = dd().hora; let volta = null;
      for (let k = 1; k < 24 * 4; k++) { const hh = h + k / 4; if (hh >= 24) break; const e = estado(hh); if (e.onde === 'lanche' && !e.fechando && e.abre != null && hh >= e.abre) { volta = e.abre; break; } }
      return volta != null ? tt(X('Opa, hora de fechar pro almoço! Volto às {1}, viu?', 'Oops, closing for lunch! I’m back at {1}, okay?', '¡Epa, cierro para almorzar! Vuelvo a las {1}, ¿eh?', 'Ops, chiudo per pranzo! Torno alle {1}, eh?', 'Oups, je ferme pour déjeuner ! Je reviens à {1}, hein ?')).split('{1}').join(api.fmtHora(volta))
        : tt(X('Opa, hora de fechar! Amanhã tem mais, viu?', 'Oops, closing time! More tomorrow, okay?', '¡Epa, hora de cerrar! Mañana hay más, ¿eh?', 'Ops, è ora di chiudere! Domani ce n’è ancora, eh?', 'Oups, c’est l’heure de fermer ! Il y en aura encore demain, hein ?'));
    }

    // ================================================================ o boneco dele (fora do balcão)
    function ator(roupa, cena) {
      if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { largar(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const R = ROUPAS[roupa] || ROUPAS.trabalho, A = api.criarNPCFixo(api.apValdemar(), false, R[0], R[1]);
      A.tipo = 'valFds'; A.rotina = true; A.vel = VEL_V; M.A = A; M.roupa = roupa; api.sumirV(A); A.ondeAtual = null;
      return A;
    }
    function largar(A) {
      if (!A) return;
      for (const k of ['sacolaE', 'sacolaD', 'cesta', 'buque', 'jornal', 'capacete', 'gravata', 'caneta', 'apito', 'tesoura', 'lancheV']) { if (A[k]) soltar(A[k]); A[k] = null; }
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      soltarFeira();
      A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null; A.chuteT = -1;
      if (A.m && A.m.corpo) { A.m.corpo.rotation.y = 0; A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; A.m.corpo.position.y = 0; }
      if (A.m) { for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); } }
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } }
    function roupaDe(e) {
      const o = e.onde === 'anda' ? (e.para === 'casa' || e.para === 'lanche' || e.para === 'bar' ? (e.de === 'casa' ? e.para : e.de) : e.para) : e.onde;
      return o === 'varzea' ? 'varzea' : o === 'cemiterio' ? 'cemiterio' : o === 'obra' ? 'obra' : o === 'inaug' ? 'festa' : (o === 'feiraFrutas' || o === 'feiraFlores' || o === 'praca') ? 'domingo' : 'trabalho';
    }
    // o cidade.js já largou ele (o seu Valdemar do balcão está escondido, sem plano): aí o daqui pode aparecer
    const cidadeLivre = () => { const V = api.valdemarCidade(); return !V || (V.estado === 'mod' && !V.plano); };

    // ---- as poses (por cima do poseAtor)
    function poseReza(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.62; b.rotation.x = s * 0.5; usarCotovelo(b, 0, 1.5); } if (m.cabecaLigada) usarCabeca(m, -0.22); }
    function poseAbaixa(A, m) { const k = A.abaixaK == null ? 1 : A.abaixaK; m.corpo.rotation.z = -0.38 * k; usarJoelhos(m, -0.95 * k, -0.95 * k); m.pernaE.rotation.z = m.pernaD.rotation.z = 0.5 * k; m.raiz.position.y = (A.y || 0) - 0.16 * k; m.bracoD.rotation.z = 0.7 + 0.5 * k; usarCotovelo(m.bracoD, 0, 0.2); m.bracoE.rotation.z = 0.5 * k; usarCotovelo(m.bracoE, 0, 0.6); }
    function poseCintura(A, m) { for (const [b, s] of [[m.bracoE, 1], [m.bracoD, -1]]) { b.rotation.z = 0.12; b.rotation.x = s * 0.62; usarCotovelo(b, 0, 1.75); } }
    function poseCruza(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.55; b.rotation.x = s * 0.58; usarCotovelo(b, 0, 1.9); } }
    function poseCesta(A, m) {
      m.bracoD.rotation.z = 0.2; m.bracoD.rotation.x = -0.12; usarCotovelo(m.bracoD, 0, 1.15);   // a cesta pendurada no braço
      const t = A.tC = (A.tC || 0) + 1 / 60, pega = (t % 6) > 4.4 && !A.andando && !A.fala;
      if (pega) { m.bracoE.rotation.z = 1.35; m.bracoE.rotation.x = 0.05; usarCotovelo(m.bracoE, 0, 0.35); }
    }
    function poseSacolas(A, m) { for (const [b, s] of [[m.bracoE, 1], [m.bracoD, -1]]) { b.rotation.z = 0.04 + (A.andando ? Math.sin(A.fase || 0) * s * 0.06 : 0); b.rotation.x = s * 0.18; usarCotovelo(b, 0, 0.12); } }
    function poseBuque(A, m) { m.bracoD.rotation.z = 0.7; m.bracoD.rotation.x = 0.12; usarCotovelo(m.bracoD, 0, 0.95); }
    function poseJornal(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 1.05; b.rotation.x = s * 0.3; usarCotovelo(b, 0, 1.0); } if (m.cabecaLigada) usarCabeca(m, -0.12); posJornal(A); }
    function posJornal(A) { if (!A.jornal) return; A.jornal.visible = true; }
    function poseTorce(A, m) {
      const t = A.tT = (A.tT || 0) + 1 / 60, c = t % 9;
      if (c > 7.2 && !A.fala) { m.bracoD.rotation.z = 2.7; m.bracoD.rotation.x = 0.1; usarCotovelo(m.bracoD, 0, 0.5); m.bracoE.rotation.z = 0.9; usarCotovelo(m.bracoE, 0, 1.2); if (m.cabecaLigada) usarCabeca(m, 0.12); }
      else if (A.lancheV) { A.comendo = c < 4 ? 1 : 0; }
    }
    function poseAnota(A, m) { const t = A.tA = (A.tA || 0) + 1 / 60; m.bracoD.rotation.z = 1.05 + Math.sin(t * 6) * 0.04; m.bracoD.rotation.x = 0.25; usarCotovelo(m.bracoD, 0, 0.95); m.bracoE.rotation.z = 0.85; m.bracoE.rotation.x = -0.2; usarCotovelo(m.bracoE, 0, 1.0); if (m.cabecaLigada) usarCabeca(m, -0.2); }
    function poseApito(A, m) { m.bracoD.rotation.z = 1.25; m.bracoD.rotation.x = 0.3; usarCotovelo(m.bracoD, 0, 1.55); }
    function posePalmas(A, m) { const b = Math.abs(Math.sin((A.tP = (A.tP || 0) + 1 / 60) * 9)); for (const [br, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { br.rotation.z = 1.1; br.rotation.x = s * (0.38 - b * 0.2); usarCotovelo(br, 0, 0.9); } }
    function poseBalcao(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.75; b.rotation.x = s * 0.15; usarCotovelo(b, 0, 0.7); } }   // as mãos apoiadas no balcão
    function poseMartela(A, m) { const t = A.tM = (A.tM || 0) + 1 / 60, s = Math.sin(t * 7); m.bracoD.rotation.z = 1.7 + s * 0.6; usarCotovelo(m.bracoD, 0, 0.9 + s * 0.4); m.bracoE.rotation.z = 1.1; usarCotovelo(m.bracoE, 0, 0.5); }

    // ================================================================ todo quadro
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      try { visuais(); } catch (e) { if (!M.erroVis) { M.erroVis = true; console.warn('[Valdemar] visuais:', e); } }
      if (M.cena) { esconderZona(); return; }
      M.tAg -= dt; if (M.tAg <= 0) { M.tAg = 1; checarCompromissos(); }
      if (s.dentro) { if (M.A) M.A.andando = false; tickDentro(dt); return; }
      const e = estadoAgora();
      if (e.onde === 'fora' || e.onde === 'casa' || e.onde === 'lanche' || e.onde === 'bar' || e.onde === 'mercado' || !api.fut().ligou || !cidadeLivre()) { some(); portaLanche(false); return; }
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? (e.de === 'mercado' && e.para === 'lanche' ? 'sacolas' : 'anda') : e.onde === 'feiraFrutas' ? 'feira' : e.onde === 'feiraFlores' ? 'flores' : e.onde;
      if (A.fala || A.conversa) { A.andando = false; return; }   // conversando: a agenda espera (a fala solta o A.fala entre uma linha e outra)
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); chao(A); }
      if (e.onde === 'anda') {
        if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL_V, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa; A.vel = VEL_V;
        // o que ele leva na mão no caminho
        if (A.ctx === 'sacolas' && !A.sacolaE) { A.sacolaE = naPonta(A, 'E', sacolaMesh()); A.sacolaD = naPonta(A, 'D', sacolaMesh()); A.poseFn = poseSacolas; }
        if (e.para === 'cemiterio' && VA().florDia !== dia() && !A.buque) { A.buque = naPonta(A, 'D', buqueMesh()); A.poseFn = poseBuque; }
        if ((e.de === 'feiraFlores' || e.de === 'praca') && e.para === 'casa' && !A.buque) { A.buque = naPonta(A, 'D', buqueMesh()); A.poseFn = poseBuque; }
        if (e.de === 'feiraFrutas' && !A.sacolaE) { A.sacolaE = naPonta(A, 'E', sacolaMesh()); }
        // as portas: a da casa, a do lanche, a do mercado e a do bar abrem quando ele chega perto
        const c = casaV(); if (c && Math.hypot(A.x - c.porta.x, A.z - c.porta.z) < 2.0) { try { api.portaCasa(c.C, 1.2); } catch (er) { /* sem porta */ } }
        const ini = lugar(e.de), fim = lugar(e.para);
        for (const L0 of [ini, fim]) if (L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 2.2) { if (L0.porta === 'lanche') portaLanche(true); else try { api.abrirPorta(L0.porta, 1.0); } catch (er) { /* nada */ } }
        if (!(ini && ini.porta === 'lanche' && Math.hypot(A.x - ini.x, A.z - ini.z) < 2.4) && !(fim && fim.porta === 'lanche' && Math.hypot(A.x - fim.x, A.z - fim.z) < 2.4)) portaLanche(false);
        // chegou do lado de DENTRO (casa, lanche, mercado, bar): some
        if ((c && Math.hypot(A.x - c.dentro.x, A.z - c.dentro.z) < 0.45) || (fim && fim.dentro && Math.hypot(A.x - fim.dentro.x, A.z - fim.dentro.z) < 0.45) || (ini && ini.dentro && e.k < 0.02 && Math.hypot(A.x - ini.dentro.x, A.z - ini.dentro.z) < 0.45)) some();
        return;
      }
      portaLanche(false);
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 3.2;
      const olhaJog = (yaw0) => (perto ? yawPara(J.x - A.x, J.z - A.z) : yaw0);
      if (e.onde === 'varzea') { const a = L0.a; if (!A.sentado) sentarEm(A, a.x, a.z, a.yaw, a.h); if (!A.lancheV && (e.desde == null || dd().hora - e.desde < 0.8)) A.lancheV = naPonta(A, 'D', lancheMesh()); if (A.lancheV && dd().hora - e.desde >= 0.8) { soltar(A.lancheV); A.lancheV = null; A.comendo = 0; } A.poseFn = poseTorce; return; }
      if (e.onde === 'feiraFrutas' || e.onde === 'feiraFlores') {
        const q = spotFeira(e.onde === 'feiraFrutas' ? 'frutas' : 'flores') || L0; A.x = q.x; A.z = q.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(Math.PI / 2);
        if (!A.cesta && e.onde === 'feiraFrutas') { A.cesta = naPonta(A, 'D', cestaMesh()); }
        if (e.onde === 'feiraFlores') { if (!A.sacolaE) A.sacolaE = naPonta(A, 'E', sacolaMesh()); if (!A.buque && dd().hora - (e.desde || 0) > 0.15) { A.buque = naPonta(A, 'D', buqueMesh()); } A.poseFn = A.buque ? poseBuque : null; }
        else A.poseFn = poseCesta;
        return;
      }
      if (e.onde === 'praca') {
        const a = L0.a; if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; A.andando = false; return; } api.sentarAtor(A, a); A.assentoUsado = a; }
        if (!A.jornal) { A.jornal = jornalMesh(); A.jornal.position.set(0.38, 0.98, 0); A.jornal.rotation.z = 0.12; A.m.corpo.add(A.jornal); }
        A.poseFn = perto ? null : poseJornal; A.jornal.visible = !perto;              // com o jogador perto ele abaixa o jornal para conversar
        return;
      }
      if (e.onde === 'cemiterio') {
        A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = A.fala ? A.yawAlvo : L0.yaw;
        const t = dd().hora - (e.desde || 0);
        if (VA().florDia !== dia() && t < 0.12) { if (!A.buque) A.buque = naPonta(A, 'D', buqueMesh()); A.abaixaK = clamp((t - 0.03) / 0.03, 0, 1); A.poseFn = t > 0.03 ? poseAbaixa : poseBuque; }
        else { if (VA().florDia !== dia()) { VA().florDia = dia(); gravar(); } if (A.buque) { soltar(A.buque); A.buque = null; } A.poseFn = perto ? null : poseReza; }
        return;
      }
      if (e.onde === 'obra') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); if (!A.capacete) A.capacete = naCabeca(A, capaceteMesh(), 0); A.poseFn = perto ? null : poseCruza; return; }
      if (e.onde === 'inaug') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); if (!A.gravata) A.gravata = noPescoco(A, gravataMesh()); A.poseFn = null; return; }
      if (e.onde === 'conversa50') {
        const a = L0.a; if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; A.andando = false; return; } sentarEm(A, a.x, a.z, a.yaw, a.h); A.assentoUsado = a; a.ocupado = A; }
        if (!M.cad) { M.cad = prop(caderninhoMesh(false), grupoCidade()); }
        const b = L0.a; if (b) { M.cad.position.set(b.x - 0.2, 1.08, b.z + 0.55); M.cad.rotation.y = 0.3; }
        A.poseFn = perto ? null : poseBalcao; return;
      }
    }
    // a porta de serviço do lanche (a do cidade.js): abre quando ele passa por ela
    function portaLanche(abre) { const L = api.loja(), V = api.valdemarCidade(); if (!L || (V && V.plano)) return; if (abre) { L.alvo = 1; M.abriuLoja = true; } else if (M.abriuLoja) { L.alvo = 0; M.abriuLoja = false; } }
    // o capacete e a gravata (na cabeça e no pescoço do boneco)
    // (a cabeça "de verdade" faz parte do corpo: o grupo m.cabeca só aparece quando a cabeça é ligada à parte; o pescoço fica em y 1,36)
    function naCabeca(A, obj, y) { const lig = !!(A.m.cabeca && A.m.cabecaLigada), cab = lig ? A.m.cabeca : A.m.corpo; obj.position.set(0, (lig ? 0.5 : 1.86) + (y || 0), 0); cab.add(obj); return obj; }
    function noPescoco(A, obj) { obj.position.set(0.17, 1.33, 0); A.m.corpo.add(obj); return obj; }
    function lancheMesh() { const g = G(); g.box(0.13, 0.04, 0.1, '#e8b86a', 0, 0.1, 0); g.box(0.135, 0.025, 0.105, '#7a3a1a', 0, 0.13, 0); g.box(0.13, 0.04, 0.1, '#e8b86a', 0, 0.155, 0); return naMao(g, 0.095, 0.03); }

    // ================================================================ O QUE MUDA NA RUA: o tapume da obra, a fachada nova, a fita, o operário e as flores
    const LX0 = () => api.LANCHE.x0, LX1 = () => api.LANCHE.x1, LZ0 = () => api.LANCHE.z0, LZ1 = () => api.LANCHE.z1;
    function placaMesh(txt, fundo, cor, w, h) { const tex = api.guardar(api.texLetreiro(txt, fundo, cor, w, h)); return new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(w, h)), api.guardar(new THREE.MeshLambertMaterial({ map: tex }))); }
    function addCol(L, b) { L.push(b); return b; }
    function tirarCols(cols) { const L = colCidade(); for (const b of cols || []) { const i = L.indexOf(b); if (i >= 0) L.splice(i, 1); } }
    function montarTapume() {
      const g = new THREE.Group(), Gt = G(), x0 = LX0() + 0.5, x1 = LX1() - 0.5, z = LZ0() - 1.5;   // na calçada, na frente das banquetas
      for (let x = x0; x < x1 - 0.01; x += 1.2) { const w = Math.min(1.18, x1 - x); Gt.box(w, 2.2, 0.06, (Math.round(x * 3) % 2) ? '#c8a46a' : '#bf9a60', x + w / 2, 0, z); }
      for (let x = x0; x <= x1 + 0.01; x += 2.4) Gt.box(0.1, 2.3, 0.1, '#8a6a3a', x, 0, z - 0.05);
      // o andaime na fachada (canos e duas tábuas)
      for (let x = LX0() + 1.2; x < LX1() - 0.5; x += 3.1) { Gt.box(0.06, 4.6, 0.06, '#9aa0a6', x, 0, LZ0() - 0.25); Gt.box(0.06, 4.6, 0.06, '#9aa0a6', x, 0, LZ0() - 1.05); }
      for (const y of [2.3, 3.7]) { Gt.box(LX1() - LX0() - 1.4, 0.06, 0.06, '#9aa0a6', (LX0() + LX1()) / 2, y, LZ0() - 0.25); Gt.box(LX1() - LX0() - 1.4, 0.06, 0.06, '#9aa0a6', (LX0() + LX1()) / 2, y, LZ0() - 1.05); Gt.box(LX1() - LX0() - 1.4, 0.05, 0.7, '#a8804a', (LX0() + LX1()) / 2, y + 0.06, LZ0() - 0.65); }
      g.add(Gt.malha(api.MAT));
      const p = placaMesh(T(X('EM REFORMA · REABRE SÁBADO', 'UNDER RENOVATION · REOPENS SATURDAY', 'EN REFORMA · REABRE EL SÁBADO', 'IN RISTRUTTURAZIONE · RIAPRE SABATO', 'EN TRAVAUX · RÉOUVERTURE SAMEDI')), '#f2c230', '#1c1c1f', 6.4, 0.6);
      p.position.set((LX0() + LX1()) / 2, 1.35, z - 0.04); p.rotation.y = Math.PI; g.add(p);
      grupoCidade().add(g);
      const cols = [addCol(colCidade(), { x0: x0 - 0.05, x1: x1 + 0.05, z0: z - 0.1, z1: z + 0.08 })];
      return { g, cols };
    }
    function montarFita() {
      const g = new THREE.Group(), Gf = G(), L = api.loja(), x = L.portaX, z = LZ0() - 0.95;
      for (const s of [-1, 1]) { Gf.box(0.1, 1.15, 0.1, '#c9a43a', x + s * 0.85, 0, z); Gf.box(0.2, 0.06, 0.2, '#c9a43a', x + s * 0.85, 0, z); }
      const fe = G(), fd = G(); fe.box(0.85, 0.12, 0.02, '#c8202a', 0.425, -0.06, 0); fd.box(0.85, 0.12, 0.02, '#c8202a', -0.425, -0.06, 0);   // cada metade presa num poste (é ali que ela gira quando cai)
      const me = fe.malha(api.MAT), md = fd.malha(api.MAT), pe = new THREE.Group(), pd = new THREE.Group();
      pe.add(me); pd.add(md); pe.position.set(x - 0.85, 1.06, z); pd.position.set(x + 0.85, 1.06, z);
      const laco = G(); laco.box(0.16, 0.16, 0.05, '#e8302a', 0, -0.08, 0); const ml = laco.malha(api.MAT); ml.position.set(x, 1.0, z - 0.02);
      g.add(Gf.malha(api.MAT), pe, pd, ml); grupoCidade().add(g);
      return { g, pe, pd, laco: ml };
    }
    // a fachada nova: um andar a mais (com o letreiro grande e as janelas), o salão nos fundos, o toldo listrado, a entrada de vidro
    function montarFachada() {
      const g = new THREE.Group(), Gn = G(), x0 = LX0(), x1 = LX1(), z0 = LZ0(), z1 = LZ1(), cx = (x0 + x1) / 2, w = x1 - x0, d = z1 - z0;
      const art = VA().cena50 !== 'saudavel', COR = art ? '#e8a030' : '#9cc85a', ESC = art ? '#a8442a' : '#4f8a3a';
      Gn.box(w, 2.6, d, COR, cx, 3.4, (z0 + z1) / 2, '#8c7a62');                     // o andar de cima
      Gn.box(w + 0.1, 0.22, d + 0.1, ESC, cx, 3.4, (z0 + z1) / 2); Gn.box(w + 0.16, 0.3, d + 0.16, ESC, cx, 5.95, (z0 + z1) / 2, '#6a5a48');
      for (const xx of [x0 + 1.6, x0 + 3.6, x1 - 3.6, x1 - 1.6]) { Gn.box(1.3, 1.1, 0.06, '#f4f4ec', xx, 4.1, z0 - 0.02); Gn.box(1.14, 0.94, 0.07, '#2b3a48', xx, 4.18, z0 - 0.03); Gn.box(0.04, 0.94, 0.08, '#f4f4ec', xx, 4.18, z0 - 0.035); }
      Gn.box(w, 3.4, 6.0, COR, cx, 0, z1 + 3.0, '#8c7a62'); Gn.box(w + 0.1, 0.25, 6.1, ESC, cx, 3.25, z1 + 3.0);   // o salão nos fundos
      for (const zz of [z1 + 1.5, z1 + 4.5]) for (const xx of [x0 - 0.02, x1 + 0.02]) { Gn.box(0.06, 1.0, 1.4, '#f4f4ec', xx, 1.2, zz); Gn.box(0.07, 0.84, 1.24, '#2b3a48', xx, 1.28, zz); }
      for (const xx of [x0 - 0.02, x1 + 0.02]) for (const zz of [z0 + 2.4, z0 + 7.0]) { Gn.box(0.06, 1.0, 1.4, '#f4f4ec', xx, 4.1, zz); Gn.box(0.07, 0.84, 1.24, '#2b3a48', xx, 4.18, zz); }
      // o toldo listrado (cobre o balcão e a porta) e as lampadinhas na borda
      const tz0 = z0 - 1.25, ty = 2.62;
      for (let i = 0, x = x0 + 0.3; x < x1 - 0.3; i++, x += 0.6) { const ww = Math.min(0.6, x1 - 0.3 - x); Gn.box(ww, 0.08, 1.3, i % 2 ? '#f4f4ec' : (art ? '#c8202a' : '#3f8a3a'), x + ww / 2, ty, z0 - 0.62); Gn.box(ww, 0.24, 0.04, i % 2 ? '#f4f4ec' : (art ? '#c8202a' : '#3f8a3a'), x + ww / 2, ty - 0.2, tz0); }
      for (let x = x0 + 0.6; x < x1 - 0.4; x += 0.9) Gn.box(0.07, 0.09, 0.07, '#fff0a0', x, ty - 0.32, tz0 + 0.02);
      // a entrada (a antiga porta de serviço): o batente de vidro e a plaquinha
      const L = api.loja(), px = L ? L.portaX : x0 + 2.8;
      Gn.box(1.5, 0.12, 0.08, '#c9ced4', px, 2.25, z0 - 0.04); for (const s of [-1, 1]) Gn.box(0.12, 2.3, 0.08, '#c9ced4', px + s * 0.66, 0, z0 - 0.04);
      // os vasos de planta e o cavalete do cardápio
      for (const s of [-1, 1]) { Gn.box(0.5, 0.45, 0.5, '#8a5a3a', px + s * 1.15, 0, z0 - 0.35); Gn.box(0.6, 0.5, 0.6, art ? '#3f8a3a' : '#5fae5a', px + s * 1.15, 0.45, z0 - 0.35); Gn.box(0.35, 0.4, 0.35, art ? '#4f9a4a' : '#6cbe3e', px + s * 1.15, 0.95, z0 - 0.35); }
      Gn.box(0.06, 1.2, 0.06, '#7a4a2a', x1 + 0.9, 0, z0 - 1.6); Gn.box(0.06, 1.2, 0.06, '#7a4a2a', x1 + 1.6, 0, z0 - 1.6);
      g.add(Gn.malha(api.MAT));
      const letra = placaMesh(art ? 'SEU VALDEMAR · HAMBÚRGUER ARTESANAL' : 'SEU VALDEMAR · LANCHES NATURAIS', art ? '#1c1c1f' : '#f4f4ec', art ? '#f2c230' : '#2f6a2a', 11.5, 0.95);
      letra.position.set(cx, 5.3, z0 - 0.05); letra.rotation.y = Math.PI; g.add(letra);
      const ent = placaMesh(T(X('ENTRADA', 'ENTRANCE', 'ENTRADA', 'INGRESSO', 'ENTRÉE')), '#1c1c1f', '#f4f4ec', 1.1, 0.28); ent.position.set(px, 2.47, z0 - 0.09); ent.rotation.y = Math.PI; g.add(ent);
      const cav = placaMesh(art ? 'SMASH · ARTESANAL · BACON' : 'NATURAL · INTEGRAL · WRAP', '#2a2a2a', '#f4f4ec', 1.0, 0.9); cav.position.set(x1 + 1.25, 0.75, z0 - 1.64); cav.rotation.y = Math.PI; g.add(cav);
      grupoCidade().add(g);
      const C = colCidade(), cols = [addCol(C, { x0, x1, z0: z1 - 0.1, z1: z1 + 6.0 })];
      for (const s of [-1, 1]) cols.push(addCol(C, { x0: px + s * 1.15 - 0.32, x1: px + s * 1.15 + 0.32, z0: z0 - 0.67, z1: z0 - 0.03 }));
      cols.push(addCol(C, { x0: x1 + 0.8, x1: x1 + 1.7, z0: z0 - 1.7, z1: z0 - 1.5 }));
      // a folha da porta ganha o vidro
      if (L && L.porta && !L.porta.userData.vidro) { const Gv = G(); Gv.box(0.7, 1.2, 0.1, '#9ec7dd', 0.5, 0.7, 0); const mv = Gv.malha(api.MAT); L.porta.add(mv); L.porta.userData.vidro = mv; }
      // dá para entrar: a porta entra na lista das portas da cidade
      if (api.PORTAS && L && !api.PORTAS.find((p) => p.nome === 'lanche')) api.PORTAS.push({ nome: 'lanche', x: px, z: z0 - 1.4, sai: Math.PI / 2 });
      return { g, cols };
    }
    function montarFlorTumulo() { const T0 = tumuloCida(), C = cem(); if (!T0 || !C) return null; const m = buqueChao(); m.position.set(T0.x + 0.05, 0.31, T0.z + T0.cab * 0.45); m.rotation.y = 0.35; grupoCidade().add(m); return m; }
    function visuais() {
      const s = S(), h = dd().hora, V = M.vis;
      const quer = { tapume: emReforma() && !reformado() && !M.tapumeCaiu, novo: reformado() || !!M.fachadaCena, fita: (inaugHoje() && !reformado()) || !!M.fitaCena, flor: !!VA().florDia && dia() - VA().florDia < 7 && !!cem() };
      if (quer.tapume !== !!V.tapume) { if (V.tapume) { soltar(V.tapume.g); tirarCols(V.tapume.cols); V.tapume = null; } else V.tapume = montarTapume(); zerarRotas(); }
      if (quer.novo !== !!V.novo) { if (V.novo) { soltar(V.novo.g); tirarCols(V.novo.cols); V.novo = null; } else V.novo = montarFachada(); zerarRotas(); }
      if (quer.fita !== !!V.fita) { if (V.fita) { soltar(V.fita.g); V.fita = null; } else V.fita = montarFita(); }
      if (quer.flor !== !!V.flor) { if (V.flor) { soltar(V.flor); V.flor = null; } else V.flor = montarFlorTumulo(); }
      // o operário no andaime (de segunda a sexta da semana da obra, das 8h às 17h)
      const op = quer.tapume && dsDe(dia()) <= 4 && h >= 8 && h < 17 && !s.dentro && !M.cena;
      if (op && !M.operario) { const A = api.criarNPCFixo(api.apFixa ? api.apFixa(4711, 'M') : api.apValdemar(), false, 0, ['#e8742a', '#2a3f66', '#f2f2ee', '#f2f2ee']); A.tipo = 'cena'; A.x = LX0() + 4.4; A.z = LZ0() - 0.6; A.y = 2.36; A.yaw = A.yawAlvo = -Math.PI / 2; A.poseFn = poseMartela; A.capacete = naCabeca(A, capaceteMesh(), 0); M.operario = A; }
      else if (!op && M.operario) { const A = M.operario; M.operario = null; try { soltar(A.capacete); api.descartarPessoa(A); } catch (e) { /* nada */ } }
      if (M.operario) { M.operario.y = 2.36; M.operario.x = LX0() + 4.4 + Math.sin(h * 2) * 1.2; }
    }

    // ================================================================ O SALÃO NOVO (dá para entrar depois da reforma)
    //   Sala 14 x 11: a porta no sul; o BALCÃO de dentro no norte (o seu Valdemar atrás, a chapa, a estufa e o quadro do cardápio novo);
    //   4 banquetas no balcão (pedir), a MESA COMPRIDA no meio (o campeonato), mesinhas nos cantos, o retrato dele com a Cida,
    //   flâmulas, o letreiro "PODRÃO" e (depois do campeonato) o troféu e o mural de quem ganhou.
    const SAL = { W: 14, D: 11, H: 3.6, balcaoZ: -3.4, val: { x: 0.6, z: -4.55 }, mesa: { x0: -3.2, x1: 3.2, z0: 0.55, z1: 1.55 }, porta: { x: -4.6 } };
    const lugaresMesa = () => [-2.4, -0.8, 0.8, 2.4].map((x) => ({ x, z: SAL.mesa.z0 - 0.45 }));          // os 4 do campeonato (do lado norte, de frente para o sul)
    function construirSalao(A) {
      const { Geo, MAT, guardar, texCanvas, texLetreiro } = A;
      const grupo = new THREE.Group(), Gs = new Geo(), W = SAL.W, D = SAL.D, H = SAL.H, x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
      const art = VA().cena50 !== 'saudavel', PAR = art ? '#f2d9a0' : '#e6f0d0', BARRA = art ? '#a8442a' : '#4f8a3a';
      const R = { grupo, col: [], colJog: [], pisos: [], assentos: [], pessoas: [], extras: [], ocl: [], fundo: 0x1c120a, cam: { dist: 7.6, pitch: 0.8 } };
      R.lim = { x0: x0 + 0.35, x1: x1 - 0.35, z0: z0 + 0.35, z1: z1 - 0.35 };
      const bloq = (x, z, w, d) => R.col.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
      // o piso xadrez vermelho e branco (o de lanchonete)
      const tex = guardar(texCanvas(32, 32, (g, w, h) => { g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h); g.fillStyle = art ? '#b8302a' : '#3f8a3a'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); }));
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.NearestFilter;
      const geo = guardar(new THREE.PlaneGeometry(W, D)), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 1.2, uv.getY(i) * D / 1.2);
      const chao = new THREE.Mesh(geo, guardar(new THREE.MeshLambertMaterial({ map: tex, userData: { gfxMat: 20 } }))); chao.rotation.x = -Math.PI / 2; grupo.add(chao);   // (8.1.15) gfxMat 20: lajota (graficos.js)
      // as paredes (só o lado de dentro), o rodapé e a faixa
      Gs.quad([x0, 0, z0], [x1, 0, z0], [x1, H, z0], [x0, H, z0], PAR, [0, 0, 1]);
      Gs.quad([x1, 0, z1], [x0, 0, z1], [x0, H, z1], [x1, H, z1], PAR, [0, 0, -1]);
      Gs.quad([x0, 0, z1], [x0, 0, z0], [x0, H, z0], [x0, H, z1], PAR, [1, 0, 0]);
      Gs.quad([x1, 0, z0], [x1, 0, z1], [x1, H, z1], [x1, H, z0], PAR, [-1, 0, 0]);
      for (const [a, b, c, dd2, n] of [[[x0, 0, z0 + 0.01], [x1, 0, z0 + 0.01], 0, 0, [0, 0, 1]], [[x1, 0, z1 - 0.01], [x0, 0, z1 - 0.01], 0, 0, [0, 0, -1]], [[x0 + 0.01, 0, z1], [x0 + 0.01, 0, z0], 0, 0, [1, 0, 0]], [[x1 - 0.01, 0, z0], [x1 - 0.01, 0, z1], 0, 0, [-1, 0, 0]]]) {
        void c; void dd2; Gs.quad(a, b, [b[0], 0.9, b[2]], [a[0], 0.9, a[2]], BARRA, n);                       // a barra de baixo (azulejo)
      }
      // o BALCÃO de dentro (norte): corpo, tampo, a chapa, a estufa, a fritadeira, as prateleiras e o banquinho dele
      const bz = SAL.balcaoZ;
      Gs.box(8.0, 1.0, 0.75, art ? '#7a3a22' : '#5a7a3a', 0.4, 0, bz - 0.38); Gs.box(8.2, 0.08, 0.9, '#e8dcc0', 0.4, 1.0, bz - 0.4); bloq(0.4, bz - 0.38, 8.2, 0.9);
      Gs.box(8.0, 0.92, 0.6, '#6a4428', 0.4, 0, z0 + 0.32); bloq(0.4, z0 + 0.32, 8.0, 0.64);
      Gs.box(1.8, 0.1, 0.55, '#3a3a3e', -2.2, 0.92, z0 + 0.33); Gs.box(1.6, 0.04, 0.48, '#8c9199', -2.2, 1.02, z0 + 0.33);   // a chapa
      Gs.box(0.7, 0.5, 0.45, '#c9ced4', 0.2, 0.92, z0 + 0.3); Gs.box(0.6, 0.3, 0.4, '#3a3a3e', 0.2, 1.0, z0 + 0.3);      // a fritadeira
      Gs.box(0.9, 0.62, 0.45, '#e8e8e0', 2.2, 0.92, z0 + 0.3); Gs.box(0.8, 0.5, 0.42, '#f6e6b0', 2.2, 0.98, z0 + 0.32);    // a estufa (com os salgados)
      Gs.box(0.3, 0.42, 0.3, '#c8352b', 3.6, 0.92, z0 + 0.3);                                                              // o liquidificador
      Gs.box(7.6, 0.07, 0.4, '#6a4428', 0.4, 1.55, z0 + 0.2); for (let i = 0; i < 14; i++) Gs.box(0.14, 0.3, 0.14, ['#c8352b', '#2f8a4a', '#f2c230', '#3a64b8'][i % 4], -3.0 + i * 0.5, 1.62, z0 + 0.2);
      Gs.box(0.34, 0.6, 0.34, '#7a4a2a', SAL.val.x + 1.5, 0, SAL.val.z + 0.1);                                             // o banquinho dele
      // as 4 banquetas do balcão (onde se pede)
      for (const x of [-2.6, -1.1, 0.4, 1.9]) { Gs.box(0.12, 0.72, 0.12, '#6c6c70', x, 0, bz + 0.55); Gs.box(0.45, 0.08, 0.45, art ? '#c8352b' : '#3f8a3a', x, 0.72, bz + 0.55); R.assentos.push({ x, z: bz + 0.55, fx: 0, fz: -1, h: 0.8, tipo: 'banqueta', lanche: true, semFluxo: true }); }
      // a MESA COMPRIDA (o campeonato) com 8 cadeiras
      const Mz = (SAL.mesa.z0 + SAL.mesa.z1) / 2;
      Gs.box(6.6, 0.06, 1.0, '#8a5a2b', 0, 0.74, Mz); for (const [x, z] of [[-3.1, SAL.mesa.z0 + 0.1], [3.1, SAL.mesa.z0 + 0.1], [-3.1, SAL.mesa.z1 - 0.1], [3.1, SAL.mesa.z1 - 0.1]]) Gs.box(0.08, 0.74, 0.08, '#6a4428', x, 0, z);
      bloq(0, Mz, 6.6, 1.0);
      for (const x of [-2.4, -0.8, 0.8, 2.4]) for (const s of [-1, 1]) { const z = s < 0 ? SAL.mesa.z0 - 0.45 : SAL.mesa.z1 + 0.45; Gs.box(0.42, 0.46, 0.42, '#c8352b', x, 0, z); Gs.box(0.42, 0.5, 0.06, '#c8352b', x, 0.46, z + s * 0.2); R.assentos.push({ x, z, fx: 0, fz: -s, h: 0.46, tipo: 'cadeira', semFluxo: true }); }
      // as mesinhas dos cantos (os fregueses sentam nelas)
      const mesinha = (x, z) => { Gs.box(0.9, 0.06, 0.9, '#f4f4ec', x, 0.74, z); Gs.box(0.1, 0.74, 0.1, '#6c6c70', x, 0, z); bloq(x, z, 0.9, 0.9); for (const s of [-1, 1]) { const zz = z + s * 0.88; Gs.box(0.42, 0.46, 0.42, art ? '#e8a030' : '#9cc85a', x, 0, zz); R.assentos.push({ x, z: zz, fx: 0, fz: -s, h: 0.46, tipo: 'cadeira' }); } };
      mesinha(5.2, -0.6); mesinha(5.2, 3.0); mesinha(-5.6, -0.4); mesinha(2.2, 4.0);
      // o QUADRO DO CARDÁPIO (atrás do balcão) com a linha escolhida
      const linha = PRATOS[art ? 'artesanal' : 'saudavel'];
      const texQ = guardar(texCanvas(320, 96, (g, w, h) => {
        g.fillStyle = '#23281f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a2b'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
        g.fillStyle = '#f2c230'; g.font = "bold 13px Silkscreen, 'Courier New', monospace"; g.textAlign = 'center'; g.fillText(art ? 'HAMBÚRGUER ARTESANAL' : 'LINHA NATURAL', w / 2, 20);
        g.font = "bold 10px Silkscreen, 'Courier New', monospace"; g.textAlign = 'left'; g.fillStyle = '#f4f4ec';
        linha.forEach((p, i) => { const yy = 36 + i * 12; g.fillText(p.nome.toUpperCase(), 16, yy); g.textAlign = 'right'; g.fillText(String(p.preco), w - 16, yy); g.textAlign = 'left'; });
        g.fillStyle = '#e8a030'; g.font = "bold 8px Silkscreen, 'Courier New', monospace"; g.fillText('PODRÃO · X-QUASE-TUDO · CACHORRO-QUENTE', 16, 89);
      }));
      const quadro = new THREE.Mesh(guardar(new THREE.PlaneGeometry(4.6, 1.38)), guardar(new THREE.MeshLambertMaterial({ map: texQ }))); quadro.position.set(0.4, 2.55, z0 + 0.02); grupo.add(quadro);
      // o letreiro "PODRÃO" (parede leste) e as flâmulas (parede oeste)
      const neon = new THREE.Mesh(guardar(new THREE.PlaneGeometry(3.0, 0.7)), guardar(new THREE.MeshBasicMaterial({ map: guardar(texLetreiro('PODRÃO DO VALDEMAR', '#2a0a14', '#ff5a8a', 3.0, 0.7)) })));
      neon.position.set(x1 - 0.02, 2.4, 1.0); neon.rotation.y = -Math.PI / 2; grupo.add(neon);
      for (let i = 0; i < 5; i++) { const c = ['#c8352b', '#1c1c1f', '#3a64b8', '#f2c230', '#1f7a4d'][i]; Gs.box(0.02, 0.5, 0.36, c, x0 + 0.03, 2.3 - (i % 2) * 0.1, -3.6 + i * 0.75); Gs.box(0.02, 0.14, 0.2, c, x0 + 0.03, 2.15 - (i % 2) * 0.1, -3.6 + i * 0.75); }
      // o RETRATO dele com a Cida (parede oeste, perto do balcão): moldura, os dois rostinhos e o fundo azul
      const texR = guardar(texCanvas(40, 30, (g) => {
        g.fillStyle = '#9ec7e8'; g.fillRect(0, 0, 40, 30); g.fillStyle = '#e8d8a0'; g.fillRect(0, 22, 40, 8);
        g.fillStyle = '#c98e65'; g.fillRect(9, 8, 8, 9); g.fillStyle = '#5a4030'; g.fillRect(9, 6, 8, 3); g.fillStyle = '#3a2a1a'; g.fillRect(10, 14, 6, 1); g.fillStyle = '#f2f2ee'; g.fillRect(7, 17, 12, 8);
        g.fillStyle = '#d8a07a'; g.fillRect(23, 9, 8, 8); g.fillStyle = '#2a1a10'; g.fillRect(22, 6, 10, 4); g.fillRect(22, 9, 2, 6); g.fillRect(30, 9, 2, 6); g.fillStyle = '#e88aa0'; g.fillRect(21, 17, 12, 8);
        g.fillStyle = '#2a1a10'; g.fillRect(11, 11, 1, 1); g.fillRect(14, 11, 1, 1); g.fillRect(25, 12, 1, 1); g.fillRect(28, 12, 1, 1);
      }));
      Gs.box(0.05, 0.9, 1.15, '#6a4428', x0 + 0.03, 1.55, -1.4);
      const ret = new THREE.Mesh(guardar(new THREE.PlaneGeometry(0.96, 0.72)), guardar(new THREE.MeshLambertMaterial({ map: texR }))); ret.position.set(x0 + 0.06, 2.0, -1.4); ret.rotation.y = Math.PI / 2; grupo.add(ret);
      // a porta (sul) e o capacho
      Gs.box(1.3, 2.3, 0.06, '#5b3a22', SAL.porta.x, 0, z1 - 0.04); Gs.box(1.1, 2.1, 0.07, '#9ec7dd', SAL.porta.x, 0.1, z1 - 0.05); Gs.box(1.4, 0.02, 0.8, '#3a2a1a', SAL.porta.x, 0, z1 - 0.5);
      // depois do campeonato: o troféu no balcão e o mural de quem ganhou
      const C = VA().camp;
      if (C && C.venceu) {
        Gs.box(0.3, 0.06, 0.2, '#7a4a2a', 3.8, 1.08, bz - 0.45); Gs.box(0.08, 0.2, 0.08, '#e8b020', 3.8, 1.14, bz - 0.45); Gs.box(0.24, 0.22, 0.2, '#f2c230', 3.8, 1.34, bz - 0.45);
        const texM = guardar(texCanvas(160, 60, (g, w, h) => { g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c89a1a'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); g.fillStyle = '#a8202a'; g.font = "bold 10px Silkscreen, 'Courier New', monospace"; g.textAlign = 'center'; g.fillText(fem() ? 'CAMPEÃ DO PODRÃO' : 'CAMPEÃO DO PODRÃO', w / 2, 20); g.fillStyle = '#1c1c1f'; g.font = "bold 14px Silkscreen, 'Courier New', monospace"; g.fillText(String(api.nomeJog()).toUpperCase().slice(0, 14), w / 2, 42); }));
        const mural = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1.6, 0.6)), guardar(new THREE.MeshLambertMaterial({ map: texM }))); mural.position.set(x1 - 0.03, 1.8, -2.6); mural.rotation.y = -Math.PI / 2; grupo.add(mural);
      }
      grupo.add(Gs.malha(MAT));
      R.entrada = { x: SAL.porta.x, z: z1 - 0.9, yaw: Math.PI / 2 }; R.saida = { x: SAL.porta.x, z: z1 - 0.45 };
      R.salaoValdemar = true;
      return R;
    }

    // ================================================================ LÁ DENTRO: o salão novo e o mercado (sábado de manhã)
    function aventalEm(A) { const g = G(); g.box(0.05, 0.62, 0.46, '#e8e2d2', 0.17, 0.55, 0); g.box(0.04, 0.05, 0.6, '#c8352b', 0.18, 1.0, 0); A.m.corpo.add(g.malha(api.MAT)); }
    function valDentro() { const A = api.criarNPCFixo(api.apValdemar(), false, ROUPAS.trabalho[0], ROUPAS.trabalho[1]); aventalEm(A); A.tipo = 'cena'; A.vel = 1.1; return A; }
    function entrou(nome, R) {
      const s = S();
      if (nome === 'lanche' && R && R.salaoValdemar) {
        M.salao = R; const L = api.loja(); if (L) { L.alvo = 1; setTimeout(() => { if (L && !M.abriuLoja) L.alvo = 0; }, 900); }
        const A = M.dentroA = valDentro(); A.x = SAL.val.x; A.z = SAL.val.z; A.y = 0; A.yaw = A.yawAlvo = -Math.PI / 2; A.poseFn = poseBalcao;
        registrarFala(A, 'val'); M.oiDentro = false;
      }
      if (nome === 'supermercado' && R && R.mercado && estadoAgora().onde === 'mercado') {
        const A = M.mercA = api.criarNPCFixo(api.apValdemar(), false, ROUPAS.trabalho[0], ROUPAS.trabalho[1]); A.tipo = 'cena'; A.vel = 0.9;
        const k = clamp((dd().hora - (estadoAgora().desde || 8)) / 0.85, 0, 1); A.x = -1.5; A.z = -5.8 + k * 5.6; A.y = 0; A.yaw = A.yawAlvo = Math.PI; A.cesta = naPonta(A, 'D', cestaMesh()); A.poseFn = poseCesta;
        A.alvoZ = A.z; A.tPara = 2; registrarFala(A, 'valFds'); void s;
      }
    }
    function saiu(nome) {
      const s = S();
      if (M.dentroA) { try { api.descartarPessoa(M.dentroA); } catch (e) { /* nada */ } M.dentroA = null; }
      if (M.mercA) { try { soltar(M.mercA.cesta); api.descartarPessoa(M.mercA); } catch (e) { /* nada */ } M.mercA = null; }
      if (s && s.falantesExtra && s.falantesExtra.val) delete s.falantesExtra.val;
      M.salao = null; void nome;
    }
    function tickDentro(dt) {
      const s = S(), D = s.dentro; if (!D) return;
      const A = M.dentroA;
      if (A && D.salaoValdemar) {
        const J = s.jog; if (!A.fala) { const perto = Math.hypot(J.x - A.x, J.z - A.z) < 4; A.yawAlvo = perto ? yawPara(J.x - A.x, J.z - A.z) : -Math.PI / 2; }
        if (!M.cena && !lancheAberto() && !campHoje() && s.modo === 'livre' && !M.fechandoDentro) { M.fechandoDentro = true; fecharComJogadorDentro().finally(() => { M.fechandoDentro = false; }); }
      }
      const B = M.mercA;
      if (B && D.nome === 'supermercado') {
        if (B.fala || B.conversa) { B.andando = false; return; }
        const e = estadoAgora();
        if (e.onde !== 'mercado') {                                        // acabou a compra: vai para a saída e some
          const sd = D.saida || D.entrada || { x: 0, z: 9 }; const dx = sd.x - B.x, dz = sd.z - B.z, d = Math.hypot(dx, dz);
          if (d < 0.4) { saiu('mercado'); return; } const v = Math.min(d, 1.1 * dt); B.x += dx / d * v; B.z += dz / d * v; B.yawAlvo = yawPara(dx, dz); B.andando = true; return;
        }
        B.tPara -= dt;
        if (B.tPara > 0) { B.andando = false; B.yawAlvo = B.ladoG || 0; return; }
        const dz = B.alvoZ - B.z;
        if (Math.abs(dz) < 0.05) { B.alvoZ = -6.0 + Math.random() * 5.8; B.tPara = 3 + Math.random() * 3; B.ladoG = Math.random() < 0.5 ? 0 : Math.PI; return; }
        const v = Math.sign(dz) * Math.min(Math.abs(dz), 0.8 * dt), nz = B.z + v;
        const frente = s.npcs.concat([s.jog]).some((C) => C !== B && !C.oculto && Math.hypot(C.x - B.x, C.z - nz) < 0.62 && Math.hypot(C.x - B.x, C.z - nz) < Math.hypot(C.x - B.x, C.z - B.z));
        if (frente) { B.andando = false; B.tPara = 1.2; B.alvoZ = -6.0 + Math.random() * 5.8; return; }   // alguém no corredor: espera e muda de prateleira
        B.z = nz; B.x = -1.5; B.yawAlvo = yawPara(0, dz); B.andando = true;
      }
    }
    async function fecharComJogadorDentro() {
      const s = S(); s.modo = 'cena'; const U = api.UI(); if (U) U.ctl.hidden = true;
      try { await fala('val', tt(X('Opa, hora de fechar! Obrigado pela visita. Volta sempre, viu?', 'Oops, closing time! Thanks for coming. Come back anytime, okay?', '¡Epa, hora de cerrar! Gracias por la visita. Vuelve cuando quieras, ¿eh?', 'Ops, è ora di chiudere! Grazie della visita. Torna quando vuoi, eh?', 'Oups, c’est l’heure de fermer ! Merci de la visite. Reviens quand tu veux, hein ?'))); Dialogo.esconder(); } catch (e) { console.warn(e); }
      if (s.modo === 'cena') api.liberar();
      await api.sairDoLugar();
    }
    function alvosDentro(v) {
      const s = S(), D = s.dentro; if (!D || M.cena) return;
      const A = M.dentroA;
      if (A && D.salaoValdemar && !A.fala) {
        v.push({ x: A.x, z: A.z + 1.25, r: 1.6, txt: T(TX.falar), fn: () => conversar(M.oiDentro ? 'dentro' : 'dentro', A, 'val'), y: 2.6 });
        if (campHoje() && dd().hora >= 14.5 && dd().hora < 16.5) { const m = SAL.mesa; v.push({ x: 0, z: m.z1 + 0.6, r: 1.8, txt: T(TX.participar), fn: campeonato, y: 2.2, pri: true }); }
      }
      const B = M.mercA; if (B && D.nome === 'supermercado' && !B.fala) v.push({ x: B.x, z: B.z, r: 1.7, txt: T(TX.falar), fn: () => conversar('mercado', B, 'valFds'), y: 2.6, pri: true });
    }

    // ================================================================ CONVERSAR
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return;
      const A = M.A, j = VA(), hoje = dia(), h = dd().hora;
      // a fita da inauguração / o campeonato: mesmo sem ele por perto, a marca chama
      if (!A || A.oculto || A.fala) return;
      const yA = A.sentado ? 2.0 : 2.7;
      if (A.ctx === 'conversa50' && j.convite50 && j.convite50.dia === hoje && !j.cena50) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: cena50, y: yA, pri: true });
      else if (A.ctx === 'inaug' && inaugHoje() && !reformado() && h >= 9.6) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: inauguracao, y: yA, pri: true });
      else v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar(A.ctx || 'anda', A, 'valFds'), y: yA, pri: true });
    }
    async function conversar(ctx, A, chave) {
      const s = S(), d = dd(), J = s.jog, v = VA();
      if (!A) return;
      registrarFala(A, chave || 'valFds'); const quem = chave || 'valFds';
      A.fala = true; A.conversa = true; A.andando = false;
      if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (A.poseFn === poseJornal || A.poseFn === poseReza || A.poseFn === poseAbaixa || A.poseFn === poseCintura || A.poseFn === poseCruza) A.poseFn = null;
      try {
        if (!d.conheceValdemar && ctx !== 'cemiterio') { await fala(quem, T('Opa, freguês novo! Eu sou o Valdemar, prazer. Aqui é o melhor lanche da cidade!')); d.conheceValdemar = true; }
        const ab = api.falaAmizade('val');
        if (ab && ab.est === 'corte') { if (ab.l) await fala(quem, ab.l); return; }
        if (ctx === 'cemiterio' && !v.cemOi) { await conversaCida(quem); return; }
        if (!v.oi && ctx !== 'balcao' && ctx !== 'dentro' && ctx !== 'cemiterio') { v.oi = true; for (const l of PRIMEIRA) await fala(quem, tt(l)); }
        const k = dia() + ':' + ctx, vistos = d.valOi || (d.valOi = {});
        for (const q of Object.keys(vistos)) if (!q.startsWith(dia() + ':')) delete vistos[q];
        if (ctx === 'cemiterio') { if (!vistos[k]) { vistos[k] = 1; await fala(quem, tt(CEM_OI[dia() % CEM_OI.length])); } }
        else if (ab && ab.l) await fala(quem, ab.l);
        else if (!vistos[k] && OI[ctx]) { vistos[k] = 1; const L = OI[ctx]; await fala(quem, tt(L[dia() % L.length])); }
        const ops = [['papo', T(TX.conversar)]]; if (ctx !== 'cemiterio') api.opcoesExtra('val', ops); ops.push(['tchau', T(TX.tchau)]);   // (8.11.0) chamar para o terreiro e o presente de Natal
        const r = await Escolha.mostrar(T(TX.oQue), ops.map((o) => o[1])); Dialogo.esconder();
        if ((ops[r] || [])[0] === 'papo') await papo(ctx, quem); else await api.opExtra((ops[r] || [])[0], 'val', A, quem);
      } finally {
        Dialogo.esconder(); A.fala = false; A.conversa = false; if (!M.cena && A.poseFn == null && poseAntes) A.poseFn = poseAntes;
        gravar();
      }
    }
    async function papo(ctx, quem) {
      const d = dd(), us = d.valPapo || (d.valPapo = {});
      if (await api.recusaPapo('val', quem)) return;
      const L = PAPOS[ctx] || PAPOS.balcao, i = (us[ctx] | 0) % L.length; us[ctx] = (us[ctx] | 0) + 1;
      const Q = L[i];
      await fala(quem, tt(Q.p));
      const r = await Escolha.mostrar(tt(Q.p), Q.ops.map((o) => tt(o[0])).concat([tt(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa(quem, 'val', tt(Q.c[0]), tt(Q.c[1])); return; }
      const R = Q.ops[r] || Q.ops[0]; await fala('jog', tt(R[0])); await fala(quem, tt(R[1]));
      api.papoAmizade('val', 2);
    }
    // a primeira segunda-feira no cemitério: a Cida (conta como uma conversa do dia)
    async function conversaCida(quem) {
      const v = VA(); v.cemOi = true; gravar();
      for (const l of CIDA) await fala(quem, tt(l));
      const ops = CIDA_OPS.map((o) => tt(o[0])).concat([tt(CIDA_GROSSA[0])]);
      const r = await Escolha.mostrar(tt(X('O que você diz?', 'What do you say?', '¿Qué le dices?', 'Cosa gli dici?', 'Que lui dis-tu ?')), ops);
      if (r === 2) { await api.falaGrossa(quem, 'val', tt(CIDA_GROSSA[0]), tt(CIDA_GROSSA[1])); return; }
      const R = CIDA_OPS[r] || CIDA_OPS[0]; await fala('jog', tt(R[0])); await fala(quem, tt(R[1]));
      api.papoAmizade('val', 2);
      try { if (typeof Espectros !== 'undefined') Espectros.mover('humilde', 2, 'ouviu o seu Valdemar sobre a Cida'); } catch (e) { /* ok */ }
    }
    // no balcão (o cidade.js chama pelo menu "Conversar"): o seu Valdemar do balcão (ou o do salão)
    async function conversarBalcao() {
      const s = S(), dentro = !!(s.dentro && s.dentro.salaoValdemar && M.dentroA);
      const A = dentro ? M.dentroA : api.valdemarCidade(); if (!A) return;
      if (!dentro) { s.falantesExtra = s.falantesExtra || {}; if (s.falantesExtra.val) delete s.falantesExtra.val; }
      const yaw0 = A.yawAlvo;
      try { await conversar(dentro ? 'dentro' : 'balcao', A, 'val'); } finally { if (!dentro) A.yawAlvo = yaw0; }
    }

    // ================================================================ OS COMPROMISSOS: as mensagens, as missões e quem faltou
    const proximoSabado = () => { const k = (5 - ds() + 7) % 7; return dia() + (k || 7); };
    const proximaSegunda = () => { const k = (0 - ds() + 7) % 7; return dia() + (k || 7); };
    const MSG = {
      c50: [X('Ô {0}, aqui é o Valdemar. Preciso de uma opinião sua, coisa séria. Sábado, 14h, no lanche. Eu fecho e a gente conversa.', 'Hey {0}, it’s Valdemar. I need your opinion, serious business. Saturday, 2 PM, at the snack bar. I’ll close up and we’ll talk.', 'Oye {0}, soy Valdemar. Necesito tu opinión, algo serio. Sábado, 14h, en la lonchería. Cierro y hablamos.', 'Ehi {0}, sono il Valdemar. Mi serve un tuo parere, una cosa seria. Sabato, alle 14, al chiosco. Chiudo e parliamo.', 'Hé {0}, c’est Valdemar. J’ai besoin de ton avis, c’est sérieux. Samedi, 14 h, au snack. Je ferme et on parle.'),
        X('E não conta pro Raimundo. Ele vai querer dar palpite.', 'And don’t tell Raimundo. He’ll want to butt in.', 'Y no le cuentes a Raimundo. Va a querer opinar.', 'E non dirlo al Raimundo. Vorrà metterci becco.', 'Et ne dis rien à Raimundo. Il va vouloir donner son avis.')],
      falta50: X('Fechei o lanche e fiquei te esperando que nem um bobo. Tudo bem, sábado que vem, mesmo horário. Não me deixa na mão de novo, hein.', 'I closed the snack bar and waited for you like a fool. Fine, next Saturday, same time. Don’t let me down again, huh.', 'Cerré la lonchería y te esperé como un tonto. Está bien, el sábado que viene, misma hora. No me dejes plantado otra vez, ¿eh?', 'Ho chiuso il chiosco e ti ho aspettato come uno scemo. Va bene, sabato prossimo, stessa ora. Non darmi buca di nuovo, eh.', 'J’ai fermé le snack et je t’ai attendu comme un idiot. Bon, samedi prochain, même heure. Ne me lâche pas encore, hein.'),
      reforma: [X('Segui o seu conselho! Segunda começa a REFORMA do lanche. Vai ficar fechado a semana toda.', 'I took your advice! The snack bar RENOVATION starts Monday. It’ll be closed all week.', '¡Seguí tu consejo! El lunes empieza la REFORMA de la lonchería. Va a estar cerrada toda la semana.', 'Ho seguito il tuo consiglio! Lunedì cominciano i LAVORI al chiosco. Resterà chiuso tutta la settimana.', 'J’ai suivi ton conseil ! Lundi commencent les TRAVAUX du snack. Il sera fermé toute la semaine.'),
        X('Inauguração no sábado, às 10h. Você é convidado de honra. Não aceito desculpa.|Inauguração no sábado, às 10h. Você é convidada de honra. Não aceito desculpa.', 'Grand opening on Saturday, at 10 AM. You’re the guest of honor. No excuses accepted.', 'Inauguración el sábado, a las 10h. Eres el invitado de honor. No acepto excusas.|Inauguración el sábado, a las 10h. Eres la invitada de honor. No acepto excusas.', 'Inaugurazione sabato, alle 10. Sei l’ospite d’onore. Non accetto scuse.', 'Inauguration samedi, à 10 h. Tu es l’invité d’honneur. Je n’accepte aucune excuse.|Inauguration samedi, à 10 h. Tu es l’invitée d’honneur. Je n’accepte aucune excuse.')],
      faltaInaug: X('Cortei a fita sozinho, viu? Tudo bem... o lanche novo tá aberto. Passa lá pra ver como ficou.', 'I cut the ribbon by myself, you know? It’s fine... the new snack bar is open. Stop by and see how it turned out.', 'Corté la cinta solo, ¿sabes? Está bien... la lonchería nueva está abierta. Pasa a ver cómo quedó.', 'Ho tagliato il nastro da solo, sai? Va bene... il chiosco nuovo è aperto. Passa a vedere com’è venuto.', 'J’ai coupé le ruban tout seul, tu sais ? Ce n’est pas grave... le nouveau snack est ouvert. Passe voir ce que ça donne.'),
      camp: [X('URGENTE: sábado, 15h, 1º CAMPEONATO DE PODRÃO DO SEU VALDEMAR! Quem comer mais em 25 segundos ganha.', 'URGENT: Saturday, 3 PM, 1st MR. VALDEMAR LOADED SANDWICH EATING CONTEST! Whoever eats the most in 25 seconds wins.', 'URGENTE: sábado, 15h, ¡1er CAMPEONATO DE PODRÃO DE DON VALDEMAR! Quien coma más en 25 segundos gana.', 'URGENTE: sabato, alle 15, 1° CAMPIONATO DI PODRÃO DEL SIGNOR VALDEMAR! Chi ne mangia di più in 25 secondi vince.', 'URGENT : samedi, 15 h, 1er CONCOURS DE PODRÃO DE M. VALDEMAR ! Celui qui en mange le plus en 25 secondes gagne.'),
        X('Te inscrevi. O prêmio: uma comida minha de graça, todo dia. O Tonhão é o favorito. Treina essa mordida.', 'I signed you up. The prize: one free meal from me, every day. Tonhão is the favorite. Practice that bite.', 'Te inscribí. El premio: una comida mía gratis, todos los días. Tonhão es el favorito. Entrena esa mordida.', 'Ti ho iscritto. Il premio: un pasto gratis da me, ogni giorno. Il favorito è il Tonhão. Allena quel morso.|Ti ho iscritta. Il premio: un pasto gratis da me, ogni giorno. Il favorito è il Tonhão. Allena quel morso.', 'Je t’ai inscrit. Le prix : un repas gratuit chez moi, tous les jours. Tonhão est le favori. Entraîne ta mâchoire.|Je t’ai inscrite. Le prix : un repas gratuit chez moi, tous les jours. Tonhão est le favori. Entraîne ta mâchoire.')],
      faltaCamp: X('O Tonhão ganhou de novo, sem adversário à altura. Sábado que vem tem outro, 15h. Te espero, hein.', 'Tonhão won again, nobody up to the task. There’s another one next Saturday, 3 PM. I’ll be expecting you.', 'Tonhão ganó otra vez, sin rival a la altura. El sábado que viene hay otro, a las 15h. Te espero, ¿eh?', 'Il Tonhão ha vinto di nuovo, nessun avversario all’altezza. Sabato prossimo ce n’è un altro, alle 15. Ti aspetto, eh.', 'Tonhão a encore gagné, sans adversaire à sa hauteur. Il y en a un autre samedi prochain, 15 h. Je t’attends, hein.'),
    };
    const MISSAO = {
      c50: X('Missão: encontrar o seu Valdemar no lanche, sábado às 14h.', 'Mission: meet Mr. Valdemar at the snack bar, Saturday at 2 PM.', 'Misión: encontrar a don Valdemar en la lonchería, el sábado a las 14h.', 'Missione: incontrare il signor Valdemar al chiosco, sabato alle 14.', 'Mission : retrouver M. Valdemar au snack, samedi à 14 h.'),
      inaug: X('Missão: a inauguração do lanche do seu Valdemar, às 10h.', 'Mission: the grand opening of Mr. Valdemar’s snack bar, at 10 AM.', 'Misión: la inauguración de la lonchería de don Valdemar, a las 10h.', 'Missione: l’inaugurazione del chiosco del signor Valdemar, alle 10.', 'Mission : l’inauguration du snack de M. Valdemar, à 10 h.'),
      camp: X('Missão: o Campeonato de Podrão, às 15h, no salão do lanche do seu Valdemar.', 'Mission: the Loaded Sandwich Contest, at 3 PM, in Mr. Valdemar’s snack bar.', 'Misión: el Campeonato de Podrão, a las 15h, en el salón de la lonchería de don Valdemar.', 'Missione: il Campionato di Podrão, alle 15, nella sala del chiosco del signor Valdemar.', 'Mission : le Concours de Podrão, à 15 h, dans la salle du snack de M. Valdemar.'),
    };
    // (7.6.21) DIA DE JOGO (Série B, várzea, torneio): o convite/encontro vai para a mesma data da semana seguinte sem jogo naquele
    //   horário (o texto continua certo: é o mesmo dia da semana) e, se o jogo aparecer depois, o NPC remarca pelo celular.
    const semP = (n, h0, h1) => { const n2 = api.semPartida ? api.semPartida(n, h0, h1) : n; M.pulou = n2 !== n; M.pulouDia = n2; return n2; };
    const semV = (n, h0, h1, id) => { let n2 = semP(n, h0, h1); { let pj = M.pulou; for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(n2, h0, h1, id); q++) { n2 = semP(n2 + 7, h0, h1); pj = pj || M.pulou; } M.pulou = pj; M.pulouDia = n2; } return n2; };   // (8.0.26) nem em cima de outro compromisso marcado
    const avisoP = () => (M.pulou && api.avisoSemanaComJogo ? ' ' + api.avisoSemanaComJogo(M.pulouDia) : '');
    function remarcarJogos(obj, lista, nome, depois) {                   // lista: [[chave, chaveCena, h0, h1], ...] · encontro: h0/h1 da hora dele
      if (!api.remarcarPorPartida || dd().hora < 8 || dd().hora >= 22) return false;
      for (const [k, ck, a, b] of lista) if (!(ck && obj[ck]) && obj[k] && api.remarcarPorPartida(obj[k], a, b, nome)) { M.ultMsg = performance.now(); if (depois) depois(); return true; }
      const E = obj.encontro; if (E && !E.feito && typeof E.hora === 'number' && api.remarcarPorPartida(E, E.hora - 0.75, E.hora + 2, nome)) { M.ultMsg = performance.now(); if (depois) depois(); return true; }
      return false;
    }
    function limparMissaoV() { const s = S(); if (s.missao && /Valdemar/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); } }
    function checarCompromissos() {
      const s = S(), v = VA(), hoje = dia(), h = dd().hora;
      if (s.modo !== 'livre' || document.getElementById('nmChat') || !api.fut().ligou) return;
      const val = api.Amizade.valor('val'), dSem = ds();
      // quem faltou (some a missão, ele reclama e marca de novo)
      if (v.convite50 && !v.cena50 && (v.convite50.dia < hoje || (v.convite50.dia === hoje && h >= 15.3))) {
        M.pulou = false; somarV(-5); v.convite50 = { dia: semV(proximoSabado(), 13.3, 15.3, 'val50') }; limparMissaoV(); gravar(); M.ultMsg = performance.now();
        api.mensagemCelular(nomeV(), tt(MSG.falta50) + avisoP()); return;
      }
      const R = v.reforma;
      if (R && !R.feita && (hoje > R.inaug || (hoje === R.inaug && h >= 10.8))) {
        R.feita = true; R.feitaDia = hoje; R.convidado = false; somarV(-5); limparMissaoV(); gravar(); M.ultMsg = performance.now();
        api.mensagemCelular(nomeV(), tt(MSG.faltaInaug)); return;
      }
      const C = v.camp;
      if (C && !C.venceu && (C.dia < hoje || (C.dia === hoje && h >= 16.5))) {
        M.pulou = false; C.dia = semV(proximoSabado(), 14.3, 16.5, 'valCamp'); C.faltas = (C.faltas | 0) + 1; limparMissaoV(); gravar(); M.ultMsg = performance.now();
        api.mensagemCelular(nomeV(), tt(MSG.faltaCamp) + avisoP()); return;
      }
      // as missões do dia
      const missao = (txt, x, z) => { if (!(s.missao && /Valdemar/.test(s.missao))) { s.missao = T(txt); api.mostrarMissao(); api.definirMarca(x, z); } };
      const L = api.loja();
      if (v.convite50 && !v.cena50 && v.convite50.dia === hoje && h >= 9 && h < 15.3 && L) missao(MISSAO.c50, L.portaX + 7, L.portaZ - 1.5);
      if (R && !R.feita && R.inaug === hoje && h >= 6.5 && h < 10.8 && L) missao(MISSAO.inaug, L.portaX, L.portaZ - 2);
      if (C && !C.venceu && C.dia === hoje && h >= 11 && h < 16.5 && L) missao(MISSAO.camp, L.portaX, L.portaZ - 2);
      // as mensagens novas (de segunda a sexta, de dia)
      if (M.ultMsg > performance.now() - 15000) return;
      if (remarcarJogos(v, [['convite50', 'cena50', 13.3, 15.3]], nomeV(), gravar)) return;   // (7.6.21)
      if (C && !C.venceu && api.remarcarPorPartida && h >= 8 && h < 22) { const C2 = { dia: C.dia }; if (api.remarcarPorPartida(C2, 14.3, 16.5, nomeV())) { C.dia = C2.dia; M.ultMsg = performance.now(); gravar(); return; } }
      if (dSem > 4 || h < 9 || h >= 21) return;
      if (!v.cena50 && !v.convite50 && val >= 50) { M.pulou = false; v.convite50 = { dia: semV(proximoSabado(), 13.3, 15.3, 'val50') }; M.ultMsg = performance.now(); gravar(); api.mensagemCelular(nomeV(), tt(MSG.c50[0]), tt(MSG.c50[1]) + avisoP()); return; }
      if (v.cena50 && !R && val >= 70) { const ini = semV(proximaSegunda() + 5, 9.3, 10.8, 'valInaug') - 5; M.pulou = false; v.reforma = { msg: hoje, ini, inaug: ini + 5, feita: false }; M.ultMsg = performance.now(); gravar(); api.mariposa('cena', 'val'); api.mensagemCelular(nomeV(), tt(MSG.reforma[0]), tt(MSG.reforma[1])); return; }
      if (R && R.feita && !C && val >= 100) { M.pulou = false; v.camp = { dia: semV(proximoSabado(), 14.3, 16.5, 'valCamp'), tentativas: 0, venceu: false }; M.ultMsg = performance.now(); gravar(); api.mensagemCelular(nomeV(), tt(MSG.camp[0]), tt(MSG.camp[1]) + avisoP()); return; }
    }

    // ================================================================ AS CENAS
    function valDaCena(roupa) { const A = ator(roupa, true); if (A.oculto) api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); registrarFala(A); largar(A); A.tipo = 'cena'; A.ondeAtual = null; return A; }
    function soltarCena(A) { if (!A) return; largar(A); if (A.m && A.m.cabecaLigada) usarCabeca(A.m, 0); A.tipo = 'valFds'; A.ondeAtual = null; }
    function sobreOmbro(ouve, falaP, sg, d, h) { const ux = falaP.x - ouve.x, uz = falaP.z - ouve.z, n = Math.hypot(ux, uz) || 1, px = -uz / n * (sg || 1), pz = ux / n * (sg || 1), k = d || 2.2; return { px: ouve.x - ux / n * 0.9 + px * k, py: h || 1.65, pz: ouve.z - uz / n * 0.9 + pz * k, tx: falaP.x, ty: 1.3, tz: falaP.z }; }
    function animar(ms, fn) { return new Promise((ok) => { const t0 = performance.now(); const p = () => { const k = Math.min(1, (performance.now() - t0) / ms); try { fn(k); } catch (e) { /* nada */ } if (k < 1) requestAnimationFrame(p); else ok(); }; requestAnimationFrame(p); }); }
    function sentarJog(a, yaw) { const s = S(), J = s.jog; J.sentado = true; J.assento = a.h; J.x = a.x; J.z = a.z; J.y = 0; J.yaw = J.yawAlvo = yaw != null ? yaw : a.yaw; a.ocupado = J; s.sentadoEm = a; J.rota = null; J.andando = false; }
    function gente(seed, fem2, x, z, yaw, nome, voz) {
      const s = S(), r = api.semente ? api.semente(seed) : Math.random, A = api.criarPessoa(s.f2, r, !!fem2, false); s.npcs.push(A);
      A.tipo = 'cena'; A.x = x; A.z = z; A.y = api.altura(x, z); A.yaw = A.yawAlvo = yaw; A.andando = false; if (nome) { s.falantesExtra = s.falantesExtra || {}; s.falantesExtra['vg' + seed] = { A, nome, voz: voz || 2 }; }
      (M.gente || (M.gente = [])).push(A); return A;
    }
    function tirarGente() { const s = S(); for (const A of M.gente || []) { try { if (A.lancheSp) api.tirarLanche(A); api.descartarPessoa(A); } catch (e) { /* nada */ } } M.gente = []; if (s && s.falantesExtra) for (const k of Object.keys(s.falantesExtra)) if (k.startsWith('vg')) delete s.falantesExtra[k]; }

    // ---- CENA DOS 50: o conselho (sábado, 14h, o balcão fechado)
    async function cena50() {
      if (M.cena) return; const s = S(), J = s.jog, v = VA(), bs = banquetas(); if (bs.length < 3) return;
      comecar(); limparMissaoV(); await preto(true, 600);
      const bV = bs[2], bJ = bs[1], A = valDaCena('trabalho');
      if (bV.ocupado && bV.ocupado !== A) bV.ocupado = null; if (bJ.ocupado && bJ.ocupado !== J) bJ.ocupado = null;
      const pA = { x: bV.x + 1.3, z: bV.z - 0.75 }; Dr().por(A, pA.x, pA.z, Math.PI / 2 * -1); A.puxa = true; bV.ocupado = A; A.assentoUsado = bV;   // virados um para o outro e um pouco para a rua (a câmera vê os rostos)
      Dr().por(J, bJ.x - 7.5, bJ.z - 1.3, 0); bJ.ocupado = J;             // (8.2.3) ele está baixando a porta do balcão; o jogador chega pela calçada
      if (M.cad) { soltar(M.cad); M.cad = null; } const cad = prop(caderninhoMesh(true)); cad.position.set(bV.x - 0.15, 1.08, bV.z + 0.5); cad.rotation.y = 0.15;
      A.caneta = naPonta(A, 'D', canetaMesh());
      const mx = (bV.x + bJ.x) / 2, mz = bV.z;
      zona(mx, mz, 16);
      const larga = { px: mx + 0.4, py: 1.75, pz: mz - 3.6, tx: mx, ty: 1.05, tz: mz + 0.2 };
      const emV = { px: bJ.x - 0.6, py: 1.6, pz: mz - 1.9, tx: bV.x, ty: 1.3, tz: bV.z };
      const emJ = { px: bV.x + 0.6, py: 1.6, pz: mz - 1.9, tx: bJ.x, ty: 1.3, tz: bJ.z };
      cam({ px: mx - 1.6, py: 1.9, pz: mz - 5.2, tx: mx + 0.6, ty: 1.15, tz: mz, para: { px: mx + 0.2, py: 1.8, pz: mz - 4.2, tx: mx + 0.1, ty: 1.05, tz: mz + 0.1 }, ms: 4200 }); const vemJ = Dr().andarAte(J, [[bJ.x - 0.2, bJ.z - 0.95]], 1.9); await preto(false, 700); await esperar(1400); A.puxa = false; await vemJ; A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); Dr().atuar(A, 'explica', 700); await esperar(500);
      const fv = (k) => fala('valFds', tt(k));
      await fv(X('Senta aí. Fechei mais cedo pra gente conversar sem freguês enchendo o saco.', 'Have a seat. I closed early so we can talk without customers bugging us.', 'Siéntate. Cerré más temprano para que podamos hablar sin clientes molestando.', 'Siediti. Ho chiuso prima così parliamo senza clienti tra i piedi.', 'Assieds-toi. J’ai fermé plus tôt pour qu’on parle sans clients dans les pattes.'));
      Dialogo.esconder(); { const gA = { x: bV.x, z: bV.z, yaw: yawPara(-1, -0.45), h: bV.h }, gJ = { x: bJ.x, z: bJ.z, yaw: yawPara(1, -0.45), h: bJ.h };   // os dois sobem na banqueta
        const sb = async (P, g, a) => { await andar(P, [[g.x + Math.cos(g.yaw) * 0.1, g.z - 0.7]], 1.2); P.yaw = P.yawAlvo = g.yaw; const x0 = P.x, z0 = P.z; if (P === J) sentarJog(a, g.yaw); else sentarEm(P, g.x, g.z, g.yaw, g.h); await Dr().tween(360, (k) => { P.x = x0 + (g.x - x0) * k; P.z = z0 + (g.z - z0) * k; P.assento = 0.67 + (g.h - 0.67) * k; }); };
        await Promise.all([sb(A, gA, bV), sb(J, gJ, bJ)]); }
      A.poseFn = poseAnota; Dr().detalhe({ x: cad.position.x, y: 1.12, z: cad.position.z }, { x: cad.position.x - 0.75, y: 1.95, z: cad.position.z - 1.35 }, { ny: 0.34 }); void emV;
      await fv(X('Olha isso aqui. Vinte anos de chapa e eu consegui juntar um dinheirinho. Quero investir no lanche. Mas tô em dúvida.', 'Look at this. Twenty years on the griddle and I managed to save a little money. I want to invest it in the snack bar. But I’m torn.', 'Mira esto. Veinte años de plancha y logré juntar un dinerito. Quiero invertirlo en la lonchería. Pero estoy en duda.', 'Guarda qui. Vent’anni di piastra e sono riuscito a mettere da parte un gruzzoletto. Voglio investirlo nel chiosco. Ma sono indeciso.', 'Regarde ça. Vingt ans de plaque et j’ai réussi à mettre un peu d’argent de côté. Je veux l’investir dans le snack. Mais j’hésite.'));
      A.poseFn = null; A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      await fv(X('E eu quero a sua opinião. Você é cliente e amigo importante. Vem aqui todo dia, sabe do que o povo gosta.|E eu quero a sua opinião. Você é cliente e amiga importante. Vem aqui todo dia, sabe do que o povo gosta.', 'And I want your opinion. You’re an important customer and friend. You come here every day, you know what people like.', 'Y quiero tu opinión. Eres un cliente y amigo importante. Vienes todos los días, sabes lo que le gusta a la gente.|Y quiero tu opinión. Eres una clienta y amiga importante. Vienes todos los días, sabes lo que le gusta a la gente.', 'E voglio il tuo parere. Sei un cliente e un amico importante. Vieni qui ogni giorno, sai cosa piace alla gente.|E voglio il tuo parere. Sei una cliente e un’amica importante. Vieni qui ogni giorno, sai cosa piace alla gente.', 'Et je veux ton avis. Tu es un client et un ami important. Tu viens tous les jours, tu sais ce que les gens aiment.|Et je veux ton avis. Tu es une cliente et une amie importante. Tu viens tous les jours, tu sais ce que les gens aiment.'));
      await fv(X('Opção um: SANDUÍCHE MAIS SAUDÁVEL. Pão integral, frango grelhado, salada, suco. A molecada que joga bola ia gostar.', 'Option one: HEALTHIER SANDWICHES. Whole-wheat bread, grilled chicken, salad, juice. The kids who play ball would like it.', 'Opción uno: SÁNDWICHES MÁS SALUDABLES. Pan integral, pollo a la plancha, ensalada, jugo. A los chicos que juegan al fútbol les gustaría.', 'Opzione uno: PANINI PIÙ SANI. Pane integrale, pollo alla griglia, insalata, succo. Ai ragazzi che giocano a calcio piacerebbe.', 'Option un : des SANDWICHS PLUS SAINS. Pain complet, poulet grillé, salade, jus. Les jeunes qui jouent au foot aimeraient ça.'));
      await fv(X('Opção dois: HAMBÚRGUER ARTESANAL. Carne da casa, pão brioche, cheddar de verdade. Coisa de cidade grande.', 'Option two: CRAFT BURGERS. House-ground beef, brioche bun, real cheddar. Big-city stuff.', 'Opción dos: HAMBURGUESA ARTESANAL. Carne de la casa, pan brioche, cheddar de verdad. Cosa de ciudad grande.', 'Opzione due: HAMBURGER ARTIGIANALE. Carne della casa, pane brioche, cheddar vero. Roba da grande città.', 'Option deux : des BURGERS ARTISANAUX. Viande maison, pain brioché, vrai cheddar. Un truc de grande ville.'));
      void emJ; const r = await Escolha.mostrar(tt(X('No que o seu Valdemar deve investir?', 'What should Mr. Valdemar invest in?', '¿En qué debería invertir don Valdemar?', 'In cosa dovrebbe investire il signor Valdemar?', 'Dans quoi M. Valdemar devrait-il investir ?')),
        [tt(X('Sanduíches mais saudáveis', 'Healthier sandwiches', 'Sándwiches más saludables', 'Panini più sani', 'Des sandwichs plus sains')), tt(X('Hambúrguer artesanal', 'Craft burgers', 'Hamburguesa artesanal', 'Hamburger artigianale', 'Des burgers artisanaux'))]);
      if (r === 0) {
        await fala('jog', tt(X('Sanduíche saudável, seu Valdemar. O pessoal que joga bola ia vir todo dia.', 'Healthy sandwiches, Mr. Valdemar. The people who play ball would come every day.', 'Sándwich saludable, don Valdemar. La gente que juega al fútbol vendría todos los días.', 'Panini sani, signor Valdemar. Quelli che giocano a calcio verrebbero ogni giorno.', 'Des sandwichs sains, monsieur Valdemar. Ceux qui jouent au foot viendraient tous les jours.')));
        await fv(X('Folha... no meu lanche... (suspiro) Tá certo. Alguém muito especial vivia me dizendo pra comer melhor. Acho que ela ia concordar com você.', 'Leaves... in my snack bar... (sigh) Fine. Someone very special used to tell me to eat better. I think she’d agree with you.', 'Hojas... en mi lonchería... (suspiro) Está bien. Alguien muy especial siempre me decía que comiera mejor. Creo que estaría de acuerdo contigo.', 'Foglie... nel mio chiosco... (sospiro) Va bene. Una persona molto speciale mi diceva sempre di mangiare meglio. Credo che sarebbe d’accordo con te.', 'De la salade... dans mon snack... (soupir) D’accord. Quelqu’un de très spécial me disait toujours de mieux manger. Je crois qu’elle serait d’accord avec toi.'));
        await fv(X('Mas o podrão fica no cardápio. Saudável, sim. Maluco, não.', 'But the loaded sandwich stays on the menu. Healthy, yes. Crazy, no.', 'Pero el podrão se queda en el menú. Saludable, sí. Loco, no.', 'Ma il podrão resta nel menù. Sano, sì. Pazzo, no.', 'Mais le podrão reste au menu. Sain, oui. Fou, non.'));
      } else {
        await fala('jog', tt(X('Hambúrguer artesanal! Ninguém na cidade tem. Ia lotar.', 'Craft burgers! Nobody in town has them. It’d be packed.', '¡Hamburguesa artesanal! Nadie en la ciudad tiene. Se llenaría.', 'Hamburger artigianale! In città non ce l’ha nessuno. Sarebbe pieno.', 'Des burgers artisanaux ! Personne n’en a en ville. Ce serait plein.')));
        await fv(X('AGORA SIM! Eu sabia que você tinha bom gosto! Blend da casa, cebola caramelizada... Já tô com fome só de falar.', 'NOW WE’RE TALKING! I knew you had good taste! House blend, caramelized onion... I’m hungry just talking about it.', '¡AHORA SÍ! ¡Sabía que tenías buen gusto! Blend de la casa, cebolla caramelizada... Ya tengo hambre solo de hablar.', 'ADESSO SÌ! Lo sapevo che avevi buon gusto! Blend della casa, cipolla caramellata... Mi viene fame solo a parlarne.', 'LÀ, ON PARLE ! Je savais que tu avais bon goût ! Mélange maison, oignon caramélisé... J’ai faim rien que d’en parler.'));
      }
      v.cena50 = r === 0 ? 'saudavel' : 'artesanal'; somarV(5); api.mariposa('historia'); gravar();   // (8.16.0) a lanchonete muda de cardápio e de cara
      A.poseFn = poseAnota; Dr().plano('dois', A, J, { linhas: 1 }); void larga;
      await fv(X('Pronto, anotei: "a opinião de {0}". Vou fazer as contas. Quando eu decidir, você vai ser a primeira pessoa a saber.', 'There, I wrote it down: "{0}’s opinion". I’ll run the numbers. When I decide, you’ll be the first to know.', 'Listo, lo anoté: "la opinión de {0}". Voy a hacer las cuentas. Cuando decida, vas a ser la primera persona en saberlo.', 'Ecco, l’ho scritto: "il parere di {0}". Faccio i conti. Quando decido, sarai la prima persona a saperlo.', 'Voilà, je l’ai noté : « l’avis de {0} ». Je vais faire les comptes. Quand je déciderai, tu seras la première personne à le savoir.'));
      A.poseFn = null; soltar(A.caneta); A.caneta = null;
      await fv(X('Agora deixa eu ir, que o jogo da várzea não se assiste sozinho. Quer dizer, se assiste. Mas reclamar sozinho não tem graça.', 'Now let me go, the amateur game doesn’t watch itself. I mean, it does. But complaining alone is no fun.', 'Ahora déjame ir, que el partido de barrio no se mira solo. Bueno, sí se mira. Pero quejarse solo no tiene gracia.', 'Adesso lasciami andare, che la partita del campetto non si guarda da sola. Cioè, sì. Ma lamentarsi da soli non è divertente.', 'Maintenant laisse-moi y aller, le match du quartier ne se regarde pas tout seul. Enfin si. Mais râler tout seul, ce n’est pas drôle.'));
      Dialogo.esconder();
      bV.ocupado = null; A.assentoUsado = null; { const x0 = A.x, z0 = A.z, h0 = A.assento; await Dr().tween(360, (k) => { A.assento = h0 + (0.67 - h0) * k; A.x = x0 + (bV.x - 0.15 - x0) * k; A.z = z0 + (bV.z - 0.75 - z0) * k; }); } A.sentado = false; chao(A); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); Dr().atuar(A, 'consola', 900); await esperar(1000); cam({ px: mx - 0.6, py: 1.7, pz: mz - 4.0, tx: mx + 1.1, ty: 1.0, tz: mz - 0.5 });   // um tapinha no ombro e lá vai ele
      const vai = andar(A, [[A.x + 2.4, A.z - 0.5], [A.x + 6, A.z - 0.9]], 1.6); await esperar(1300); await preto(true, 600); await vai.catch(() => {});
      soltar(cad); soltarCena(A); some(); api.levantar(); J.yaw = J.yawAlvo = Math.PI / 2;
      terminar(); M.eCache = null; await preto(false, 500);
    }

    // ---- CENA DOS 70: a inauguração (sábado, 10h): o tapume cai, o jogador corta a fita e eles entram no salão novo
    async function inauguracao() {
      if (M.cena) return; const s = S(), J = s.jog, v = VA(), R0 = ref(), L = api.loja(); if (!R0 || !L) return;
      comecar(); limparMissaoV(); M.fitaCena = true; await preto(true, 600);
      const px = L.portaX, z0 = LZ0(), A = valDaCena('festa'); A.gravata = noPescoco(A, gravataMesh());
      A.x = px + 1.6; A.z = z0 - 2.0; chao(A); A.yaw = A.yawAlvo = Math.PI / 2;
      Dr().por(J, px - 5.5, z0 - 3.0, 0);
      // os convidados num arco na calçada, atrás do jogador (longe das câmeras da fala e da fita)
      const G1 = gente(9101, true, px + 3.3, z0 - 4.9, -Math.PI / 2 - 0.35), G2 = gente(9102, false, px + 2.0, z0 - 5.3, -Math.PI / 2 - 0.15), G3 = gente(9103, false, px + 4.5, z0 - 4.3, -Math.PI / 2 - 0.6), G4 = gente(9104, true, px + 0.7, z0 - 5.2, -Math.PI / 2 + 0.05);
      const conv = [G1, G2, G3, G4]; M.fica = conv.slice();
      zona(px + 3, z0 - 2, 18);
      const larga = { px: px + 1.6, py: 3.4, pz: z0 - 10.0, tx: px + 1.6, ty: 1.3, tz: z0 - 1.6 };   // de cima, por cima dos convidados
      const emV = { px: px + 4.3, py: 1.8, pz: z0 - 3.7, tx: px + 1.55, ty: 1.5, tz: z0 - 2.0 };     // três quartos, pela esquerda dele
      const G5 = gente(9106, true, px + 5.6, z0 - 3.4, -Math.PI / 2 - 0.9), G6 = gente(9107, false, px - 0.8, z0 - 4.7, -Math.PI / 2 + 0.3); conv.push(G5, G6); M.fica = conv.slice();
      cam({ px: px - 6.5, py: 4.6, pz: z0 - 12.5, tx: px + 1.4, ty: 1.6, tz: z0 - 1.0, para: larga, ms: 4200 }); const vemJ = Dr().andarAte(J, [[px + 0.3, z0 - 3.4]], 1.7); await preto(false, 700); await vemJ; J.yawAlvo = -Math.PI / 2 + 0.3;
      const fv = (k) => fala('valFds', tt(k));
      await fv(X('Gente! Bom dia! Obrigado por virem. Vinte anos atrás, eu e a minha esposa abrimos um balcãozinho aqui...', 'Everyone! Good morning! Thanks for coming. Twenty years ago, my wife and I opened a little counter here...', '¡Gente! ¡Buen día! Gracias por venir. Hace veinte años, mi esposa y yo abrimos un mostradorcito aquí...', 'Gente! Buongiorno! Grazie di essere venuti. Vent’anni fa, io e mia moglie abbiamo aperto un banconcino qui...', 'Tout le monde ! Bonjour ! Merci d’être venus. Il y a vingt ans, ma femme et moi avons ouvert un petit comptoir ici...'));
      cam(emV);
      await fv(X('E hoje ele cresceu. Mas essa reforma só saiu porque {0} me deu o conselho certo na hora certa.', 'And today it has grown. But this renovation only happened because {0} gave me the right advice at the right time.', 'Y hoy creció. Pero esta reforma solo salió porque {0} me dio el consejo justo en el momento justo.', 'E oggi è cresciuto. Ma questi lavori ci sono stati solo perché {0} mi ha dato il consiglio giusto al momento giusto.', 'Et aujourd’hui, il a grandi. Mais ces travaux n’ont eu lieu que parce que {0} m’a donné le bon conseil au bon moment.'));
      for (const g of conv) g.poseFn = posePalmas; await esperar(1400); for (const g of conv) g.poseFn = null;
      await fv(X('Então chega de conversa. PODE TIRAR O TAPUME!', 'Enough talk then. TAKE DOWN THE HOARDING!', 'Entonces basta de charla. ¡PUEDEN SACAR EL VALLADO!', 'Allora basta chiacchiere. TOGLIETE LA RECINZIONE!', 'Alors assez parlé. ENLEVEZ LA PALISSADE !'));
      Dialogo.esconder();
      // o tapume e o andaime descem na frente de todo mundo e a fachada nova aparece (ela já estava montada atrás)
      const fachada = { px: px + 3.6, py: 3.0, pz: z0 - 10.5, tx: px + 4.2, ty: 2.8, tz: z0 + 1.5 };
      M.fachadaCena = true; visuais();
      cam(fachada); await esperar(500);
      const Tp = M.vis.tapume; if (Tp) { await Dr().tween(450, (k) => { Tp.g.position.x = Math.sin(k * 42) * 0.05; }); await animar(1500, (k) => { Tp.g.position.y = -2.7 * k * k; }); } Dr().confete(px + 1.5, 2.2, z0 - 2.0, { n: 120, r: 2.2 }); Dr().confete(px + 5.0, 2.2, z0 - 2.0, { n: 90, r: 2.0 }); Dr().atuar(J, 'viva', 2200);
      M.fachadaCena = false; R0.feita = true; R0.feitaDia = dia(); R0.convidado = true; R0.horaFeita = dd().hora; gravar(); visuais(); zerarRotas();
      for (const g of conv) g.poseFn = posePalmas; A.gesto = 'acena';
      await esperar(1500); cam({ px: px + 0.4, py: 1.6, pz: z0 + 0.1, tx: px + 2.4, ty: 1.35, tz: z0 - 4.4 }); await esperar(1500); A.gesto = null; for (const g of conv) g.poseFn = null;   // (8.2.3) o rosto do povo vendo a fachada nova
      // a fita: os dois na frente da porta, o jogador com a tesoura
      const fz = z0 - 0.95;
      cam({ px: px - 2.6, py: 1.9, pz: fz - 3.6, tx: px + 0.5, ty: 1.05, tz: fz - 0.4 }); await Promise.all([andar(A, [[px + 1.45, fz - 0.75]], 1.4), andar(J, [[px, fz - 0.62]], 1.4)]); A.yaw = A.yawAlvo = yawPara(-1, 0.6); J.yaw = J.yawAlvo = -Math.PI / 2; chao(A); chao(J);
      const tes = naPonta(J, 'D', tesouraMesh()); M.tesouraJ = tes;
      cam({ px: px - 1.5, py: 1.55, pz: fz - 2.7, tx: px + 0.35, ty: 1.05, tz: fz - 0.1 });
      await fv(X('A honra é sua. Corta essa fita!', 'The honor is yours. Cut that ribbon!', 'El honor es tuyo. ¡Corta esa cinta!', 'L’onore è tuo. Taglia quel nastro!', 'L’honneur est pour toi. Coupe ce ruban !'));
      await Escolha.mostrar(tt(X('A fita da inauguração', 'The opening ribbon', 'La cinta de la inauguración', 'Il nastro dell’inaugurazione', 'Le ruban d’inauguration')), [tt(X('Cortar a fita!', 'Cut the ribbon!', '¡Cortar la cinta!', 'Taglia il nastro!', 'Couper le ruban !'))]);
      Dialogo.esconder();
      J.gesto = 'aperto'; await esperar(350); J.gesto = null;
      const F = M.vis.fita; if (F) { if (F.laco) F.laco.visible = false; await animar(700, (k) => { F.pe.rotation.z = -1.35 * k; F.pd.rotation.z = 1.35 * k; }); }
      Dr().confete(px, 1.6, fz - 0.3); for (const g of conv) g.poseFn = posePalmas; try { api.coracoes(px, 2.0, fz); } catch (e) { /* nada */ }
      await fv(X('ACABOU A ESPERA! Tá inaugurado! Entra, entra, que o primeiro é por conta da casa!', 'THE WAIT IS OVER! It’s open! Come in, come in, the first one’s on the house!', '¡SE ACABÓ LA ESPERA! ¡Está inaugurada! ¡Entra, entra, que el primero corre por cuenta de la casa!', 'L’ATTESA È FINITA! È inaugurato! Entra, entra, che il primo lo offre la casa!', 'FINIE L’ATTENTE ! C’est inauguré ! Entre, entre, le premier est offert par la maison !'));
      Dialogo.esconder(); soltar(tes); M.fitaCena = false; visuais(); cam({ px: px + 2.2, py: 1.9, pz: fz - 4.2, tx: px, ty: 1.1, tz: z0 }); if (api.abrirPorta) try { api.abrirPorta('lanche', 3); } catch (e) { /* sem porta */ } andar(J, [[px, z0 + 0.2]], 1.2); await esperar(1300);   // (8.2.3) o primeiro a entrar pela porta nova
      for (const g of conv) g.poseFn = null;
      soltar(tes); M.tesouraJ = null; M.fitaCena = false;
      // lá dentro: o balcão, o quadro do cardápio e o primeiro lanche da linha nova
      await preto(true, 600); tirarGente(); M.fica = null; soltarCena(A); some(); devolverOcultos(); M.zona = null;
      const P = (api.PORTAS || []).find((p) => p.nome === 'lanche'); if (!P) { terminar(); await preto(false, 400); return; }
      S().manterPreto = true; try { await api.entrarEm(P); } finally { S().manterPreto = false; }
      const sd = S(), Ad = M.dentroA; if (!Ad) { terminar(); await preto(false, 400); return; }
      const ban = (sd.assentos || []).filter((a) => a.lanche).sort((a, b) => Math.abs(a.x - 0.4) - Math.abs(b.x - 0.4))[0];
      if (ban) sentarJog(ban, Math.PI / 2);
      Ad.x = SAL.val.x - 0.3; Ad.z = SAL.val.z; Ad.yaw = Ad.yawAlvo = -Math.PI / 2;
      const quadroCam = { px: 3.1, py: 1.9, pz: 0.6, tx: 0.2, ty: 1.6, tz: -4.3 }, ladoCam = { px: 2.9, py: 1.7, pz: -2.0, tx: 0.2, ty: 1.2, tz: -3.75 };   // o quadro e, de lado, os dois no balcão
      cam(quadroCam);
      await preto(false, 700);
      const art = v.cena50 !== 'saudavel', prato = PRATOS[art ? 'artesanal' : 'saudavel'][art ? 1 : 0];
      await fala('val', tt(art ? X('Olha o quadro! Smash, Artesanal da Casa, Bacon Monstro... e a batata rústica. Tudo ideia sua, no fundo.', 'Look at the board! Smash, House Craft Burger, Monster Bacon... and rustic fries. All your idea, deep down.', '¡Mira la pizarra! Smash, Artesanal de la Casa, Bacon Monstruo... y las papas rústicas. Todo idea tuya, en el fondo.', 'Guarda la lavagna! Smash, Artigianale della Casa, Bacon Mostro... e le patate rustiche. In fondo, tutta un’idea tua.', 'Regarde le tableau ! Smash, Artisanal Maison, Bacon Monstre... et les frites rustiques. Tout ça, c’est ton idée, au fond.')
        : X('Olha o quadro! Natural de frango, integral, wrap de atum e suco verde. Eu provei tudo. Tô até mais leve. Acho.', 'Look at the board! Chicken sandwich, whole-wheat, tuna wrap and green juice. I tasted it all. I even feel lighter. I think.', '¡Mira la pizarra! Natural de pollo, integral, wrap de atún y jugo verde. Probé todo. Hasta me siento más liviano. Creo.', 'Guarda la lavagna! Naturale al pollo, integrale, wrap al tonno e succo verde. Ho assaggiato tutto. Mi sento perfino più leggero. Credo.', 'Regarde le tableau ! Sandwich au poulet, complet, wrap au thon et jus vert. J’ai tout goûté. Je me sens même plus léger. Je crois.')));
      await fala('val', tt(X('E o primeiro {1} é seu. Por conta da casa, como prometido.', 'And the first {1} is yours. On the house, as promised.', 'Y el primer {1} es tuyo. Invita la casa, como prometí.', 'E il primo {1} è tuo. Offre la casa, come promesso.', 'Et le premier {1} est pour toi. Offert par la maison, comme promis.')).split('{1}').join(T(prato.nome)));
      Dialogo.esconder(); cam(ladoCam);
      Ad.gesto = 'aperto'; await esperar(700); Ad.gesto = null;
      api.darLanche(J, iconeV(prato.id)); J.comendo = 3.4; await esperar(900); Dr().plano('perto', J, Ad, { linhas: 0 }); await esperar(2600); api.tirarLanche(J); J.comendo = 0;
      const d = dd(); d.fome = Math.max(0, (d.fome || 0) - prato.enche);
      try { if (typeof Espectros !== 'undefined') Espectros.mover('saudavel', prato.saudavel ? 2 : -2, 'comeu ' + prato.id); } catch (e) { /* ok */ }
      const r = await Escolha.mostrar(tt(X('E aí, o que achou?', 'So, what did you think?', '¿Y? ¿Qué te pareció?', 'Allora, com’era?', 'Alors, tu en as pensé quoi ?')),
        [tt(X('O melhor lanche da cidade!', 'The best snack in town!', '¡El mejor sándwich de la ciudad!', 'Il panino migliore della città!', 'Le meilleur sandwich de la ville !')), tt(X('Valeu cada centavo da reforma.', 'Worth every cent of the renovation.', 'Valió cada centavo de la reforma.', 'Valeva ogni centesimo dei lavori.', 'Ça valait chaque centime des travaux.'))]);
      await fala('jog', r === 0 ? tt('O melhor lanche da cidade!') : tt('Valeu cada centavo da reforma.'));
      await fala('val', tt(X('Eu sei. Mas é bom ouvir. Agora some daqui antes que eu chore na frente dos fregueses.', 'I know. But it’s nice to hear. Now get out of here before I cry in front of the customers.', 'Lo sé. Pero es lindo escucharlo. Ahora vete antes de que llore delante de los clientes.', 'Lo so. Ma fa piacere sentirlo. Adesso sparisci prima che mi metta a piangere davanti ai clienti.', 'Je sais. Mais ça fait du bien de l’entendre. Maintenant file avant que je pleure devant les clients.')));
      Dialogo.esconder(); somarV(5); gravar();
      terminar();
    }

    // ---- CENA DOS 100: o CAMPEONATO DE PODRÃO (sábado, 15h, no salão): 25 segundos, quem comer mais ganha
    const RIVAIS = [
      { nome: X('Tonhão', 'Tonhão', 'Tonhão', 'Tonhão', 'Tonhão'), seed: 9201, fem: false, ritmo: 1.95 },
      { nome: X('Dona Graça', 'Mrs. Graça', 'Doña Graça', 'Signora Graça', 'Mme Graça'), seed: 9202, fem: true, ritmo: 1.7 },
      { nome: X('Marcão', 'Marcão', 'Marcão', 'Marcão', 'Marcão'), seed: 9203, fem: false, ritmo: 1.55 },
    ];
    const MORDIDAS = 6, DURA = 25;
    // o jogo: cada toque é uma mordida (6 mordidas = 1 podrão); a GARGANTA enche a cada mordida e esvazia sozinha: encheu, ENGASGOU
    //   (1,8 s tomando água). O ritmo certo (umas 2 mordidas por segundo) ganha do Tonhão; quem só martela engasga.
    function jogoPodrao(atores, pratos) {
      return new Promise((fim) => {
        const raiz = document.getElementById('raizJogo') || document.body, el = document.createElement('div');
        el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 12px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;pointer-events:none;font-family:var(--font-display);';
        const placar = document.createElement('div'); placar.style.cssText = 'width:min(560px,100%);display:grid;grid-template-columns:repeat(4,1fr);gap:6px;';
        const linhas = [];
        const quem = [{ nome: api.nomeJog(), jog: true }].concat(RIVAIS.map((r) => ({ nome: T(r.nome), r })));
        for (const q of quem) {
          const c = document.createElement('div'); c.style.cssText = 'background:rgba(42,18,6,.88);border:3px solid ' + (q.jog ? '#f2c230' : '#8a5a2a') + ';color:#fff0c8;padding:4px 6px;font:700 11px/1.2 var(--font-display);text-align:center;';
          const n = document.createElement('div'); n.textContent = q.nome; n.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
          const v = document.createElement('div'); v.style.cssText = 'font-size:20px;color:#f2c230;'; v.textContent = '0';
          const b = document.createElement('div'); b.style.cssText = 'height:5px;background:#3a1c0a;margin-top:3px;'; const bi = document.createElement('i'); bi.style.cssText = 'display:block;height:100%;width:0;background:#e8902a;'; b.appendChild(bi);
          c.append(n, v, b); placar.appendChild(c); linhas.push({ v, bi });
        }
        const topo = document.createElement('div'); topo.style.cssText = 'font:700 26px/1 var(--font-display);color:#fff0c8;text-shadow:0 3px 0 #2a1206;'; topo.textContent = '3';
        const garg = document.createElement('div'); garg.style.cssText = 'width:min(360px,90%);height:16px;border:3px solid #2a1206;background:#f4ecd8;position:relative;';
        const gi = document.createElement('i'); gi.style.cssText = 'position:absolute;left:0;top:0;bottom:0;width:0;background:#6cbe3e;'; garg.appendChild(gi);
        const rot = document.createElement('div'); rot.style.cssText = 'font:700 11px/1 var(--font-display);color:#fff0c8;text-shadow:0 2px 0 #2a1206;letter-spacing:.06em;'; rot.textContent = T(X('GARGANTA', 'THROAT', 'GARGANTA', 'GOLA', 'GORGE'));
        const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pxBtn'; bt.textContent = T(X('MORDER!', 'BITE!', '¡MORDER!', 'MORDI!', 'CROQUER !'));
        bt.style.cssText = '--p:var(--p2,3px);pointer-events:auto;width:min(260px,70%);height:64px;font-size:20px;touch-action:pan-x pan-y;user-select:none;';
        const dica = document.createElement('div'); dica.style.cssText = 'font:700 12px/1.25 var(--font-display);color:#fff0c8;text-shadow:0 2px 0 #2a1206;text-align:center;max-width:min(520px,92%);';
        dica.textContent = T(X('Morda no ritmo! Se a garganta encher, você engasga e perde tempo.', 'Bite in rhythm! If your throat fills up, you choke and lose time.', '¡Muerde con ritmo! Si la garganta se llena, te atragantas y pierdes tiempo.', 'Mordi a ritmo! Se la gola si riempie, ti strozzi e perdi tempo.', 'Croque en rythme ! Si ta gorge se remplit, tu t’étouffes et tu perds du temps.'));
        el.append(topo, placar, rot, garg, bt, dica); raiz.appendChild(el);
        const st = { t: -3, mord: [0, 0, 0, 0], garg: 0, eng: 0, fim: false };
        const morder = () => {
          if (st.t < 0 || st.fim || st.eng > 0) return;
          st.mord[0]++; st.garg += 10; if (atores[0]) atores[0].mordeu = 0.35;
          if (st.garg >= 100) { st.eng = 1.8; st.garg = 45; dica.textContent = tt(X('ENGASGOU! Um gole de água...', 'YOU CHOKED! A sip of water...', '¡TE ATRAGANTASTE! Un trago de agua...', 'TI SEI STROZZATO! Un sorso d’acqua...|TI SEI STROZZATA! Un sorso d’acqua...', 'TU T’ÉTOUFFES ! Une gorgée d’eau...')); }
        };
        const tecla = (e) => { if (e.repeat) return; if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') { e.preventDefault(); morder(); } };
        bt.addEventListener('pointerdown', (e) => { e.preventDefault(); morder(); });
        window.addEventListener('keydown', tecla, true);
        let t0 = performance.now();
        const passo = () => {
          const agora = performance.now(), dt = Math.min(0.25, (agora - t0) / 1000); t0 = agora;
          st.t += dt;
          if (st.t < 0) { topo.textContent = String(Math.ceil(-st.t)); }
          else {
            const resta = Math.max(0, DURA - st.t); topo.textContent = resta.toFixed(1) + ' s';
            st.garg = Math.max(0, st.garg - 22 * dt); if (st.eng > 0) { st.eng -= dt; if (st.eng <= 0) dica.textContent = ''; }
            RIVAIS.forEach((r, i) => { const A = atores[i + 1]; if (A && A.engasga > 0) { A.engasga -= dt; return; } st.mord[i + 1] += r.ritmo * dt * (0.8 + Math.random() * 0.4); if (Math.random() < dt * 0.05 && A) A.engasga = 1.5; });
            if (st.t >= DURA) st.fim = true;
          }
          gi.style.width = Math.min(100, st.garg) + '%'; gi.style.background = st.eng > 0 ? '#c8352b' : st.garg > 75 ? '#e8902a' : '#6cbe3e';
          bt.disabled = st.eng > 0 || st.t < 0;
          st.mord.forEach((m, i) => { const ord = [1, 0, 2, 3][i], P = pratos && pratos[ord]; if (P) P.scale.y = Math.max(0.15, 1 - m / MORDIDAS / 12); linhas[i].v.textContent = String(Math.floor(m / MORDIDAS)); linhas[i].bi.style.width = ((m % MORDIDAS) / MORDIDAS * 100) + '%'; });
          for (let i = 0; i < atores.length; i++) { const A = atores[i]; if (!A) continue; if (i === 0) { A.comendo = st.t >= 0 && !st.fim && (A.mordeu > 0) ? 1 : st.t >= 0 && !st.fim ? 0.5 : 0; if (A.mordeu > 0) A.mordeu -= dt; } else A.comendo = st.t >= 0 && !st.fim && !(A.engasga > 0) ? 1 : 0; }
          if (!st.fim) requestAnimationFrame(passo);
          else { window.removeEventListener('keydown', tecla, true); setTimeout(() => el.remove(), 250); bt.disabled = true; fim(st.mord.map((m) => m / MORDIDAS)); }
        };
        requestAnimationFrame(passo);
      });
    }
    async function campeonato() {
      if (M.cena) return; const s = S(), J = s.jog, v = VA(), C = v.camp; if (!C || !s.dentro || !s.dentro.salaoValdemar) return;
      const Ad = M.dentroA; if (!Ad) return;
      comecar(); limparMissaoV(); await preto(true, 600);
      // a mesa comprida: o jogador e os 3 rivais do lado norte (de frente para o sul), o seu Valdemar na cabeceira com o apito, a torcida atrás
      const L4 = lugaresMesa(), cad = (s.assentos || []);
      const assentoEm = (x, z) => cad.slice().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
      for (const p of L4) { const a = assentoEm(p.x, p.z); if (a && a.ocupado && a.ocupado !== J) { const o = a.ocupado; if (o.cli) { o.sentado = false; o.x = 6.2; o.z = 4.6; } a.ocupado = null; } }
      const aJ = assentoEm(L4[1].x, L4[1].z); sentarJog(aJ, -Math.PI / 2);
      const rivais = [0, 2, 3].map((k, i) => { const p = L4[k], a = assentoEm(p.x, p.z), R = RIVAIS[i], A = gente(R.seed, R.fem, a.x, a.z, -Math.PI / 2, T(R.nome), R.fem ? 0 : 3); A.sentado = true; A.assento = a.h; A.yaw = A.yawAlvo = -Math.PI / 2; a.ocupado = A; return A; });
      C.jogou = dia();
      const torcida = [[-2.8, -1.6, 9301, false], [-1.6, -1.85, 9302, true], [-0.2, -1.6, 9303, false], [1.4, -1.8, 9304, true], [2.8, -1.6, 9305, false]].map(([x, z, sd, f]) => { const A = gente(sd, f, x, z, -Math.PI / 2); A.poseFn = posePalmas; return A; });
      Ad.x = -3.55; Ad.z = 1.05; Ad.yaw = Ad.yawAlvo = 0; Ad.poseFn = null; Ad.apito = naPonta(Ad, 'D', apitoMesh());
      M.fica = rivais.concat(torcida, [Ad]); zona(0, 0.5, 40);                // os fregueses das mesinhas saem de cena enquanto dura
      const pratos = []; for (const p of L4) { const g = G(); g.box(0.34, 0.03, 0.34, '#f4f4ec', 0, 0, 0); for (let k = 0; k < 4; k++) { g.box(0.16, 0.04, 0.16, '#e0a040', 0, 0.03 + k * 0.1, 0); g.box(0.165, 0.03, 0.165, '#6b3a1e', 0, 0.07 + k * 0.1, 0); g.box(0.16, 0.03, 0.16, '#e0a040', 0, 0.1 + k * 0.1, 0); } const m = g.malha(api.MAT); m.position.set(p.x, 0.8, SAL.mesa.z0 + 0.25); s.grupo.add(m); pratos.push(m); M.props.push(m); }
      const atores = [J].concat(rivais); for (const A of atores) api.darLanche(A, 'podrao');
      const frente = { px: 0, py: 2.15, pz: 5.2, tx: 0, ty: 0.95, tz: 0.2 };
      const emV = { px: -1.3, py: 1.75, pz: 3.1, tx: -3.55, ty: 1.45, tz: 1.05 };
      cam({ px: 3.6, py: 2.6, pz: 5.6, tx: -0.6, ty: 0.95, tz: 0.0, para: frente, ms: 3400 }); await preto(false, 700); for (const T1 of rivais) Dr().atuar(T1, 'punho', 1600); await esperar(900);
      await fala('val', tt(X('Senhoras e senhores! Bem-vindos ao 1º CAMPEONATO DE PODRÃO DO SEU VALDEMAR!', 'Ladies and gentlemen! Welcome to the 1st MR. VALDEMAR LOADED SANDWICH CONTEST!', '¡Damas y caballeros! ¡Bienvenidos al 1er CAMPEONATO DE PODRÃO DE DON VALDEMAR!', 'Signore e signori! Benvenuti al 1° CAMPIONATO DI PODRÃO DEL SIGNOR VALDEMAR!', 'Mesdames et messieurs ! Bienvenue au 1er CONCOURS DE PODRÃO DE M. VALDEMAR !')));
      cam(emV);
      await fala('val', tt(X('Regra simples: 25 segundos. Quem comer mais podrão, ganha. Engasgou, bebe água e perde tempo. Sem vomitar no meu piso novo!', 'Simple rule: 25 seconds. Whoever eats the most loaded sandwiches wins. Choke, and you drink water and lose time. No throwing up on my new floor!', 'Regla simple: 25 segundos. Quien coma más podrão, gana. Si te atragantas, tomas agua y pierdes tiempo. ¡Nada de vomitar en mi piso nuevo!', 'Regola semplice: 25 secondi. Chi mangia più podrão vince. Se ti strozzi, bevi acqua e perdi tempo. Niente vomito sul mio pavimento nuovo!', 'Règle simple : 25 secondes. Celui qui mange le plus de podrões gagne. Si tu t’étouffes, tu bois de l’eau et tu perds du temps. On ne vomit pas sur mon carrelage neuf !')));
      await fala('vg9201', tt(X('Tô invicto há três anos, ô {0}. Vai com calma que eu não quero te ver chorando.', 'I’ve been unbeaten for three years, {0}. Take it easy, I don’t want to see you cry.', 'Llevo tres años invicto, {0}. Tranquilo que no te quiero ver llorando.|Llevo tres años invicto, {0}. Tranquila que no te quiero ver llorando.', 'Sono imbattuto da tre anni, {0}. Vacci piano, non voglio vederti piangere.', 'Je suis invaincu depuis trois ans, {0}. Doucement, je ne veux pas te voir pleurer.')));
      Dialogo.esconder(); cam(frente);
      Ad.poseFn = poseApito; await esperar(500);
      const res = await jogoPodrao(atores, pratos);
      Ad.poseFn = null;
      for (const A of atores) { A.comendo = 0; api.tirarLanche(A); }
      const jog = res[0], melhorRival = Math.max(res[1], res[2], res[3]), venceu = jog > melhorRival, nJ = Math.floor(jog);
      C.tentativas = (C.tentativas | 0) + 1; C.feito = true;
      const d = dd(); d.fome = 0; try { if (typeof Espectros !== 'undefined') { Espectros.mover('saudavel', -Math.min(8, 2 + nJ), 'campeonato de podrão'); Espectros.condicao('refeicaoPesada', true); } } catch (e) { /* ok */ }
      cam(emV); if (venceu) { Dr().atuar(Ad, 'animado', 2600); } for (const T1 of rivais) Dr().atuar(T1, venceu ? 'maosrosto' : 'cruzados', 6000);
      if (venceu) {
        await fala('val', tt(X('E O CAMPEÃO É... {0}!!! Comeu mais que o Tonhão! Eu vi, ninguém me contou!|E A CAMPEÃ É... {0}!!! Comeu mais que o Tonhão! Eu vi, ninguém me contou!', 'AND THE CHAMPION IS... {0}!!! Ate more than Tonhão! I saw it with my own eyes!', '¡Y EL CAMPEÓN ES... {0}!!! ¡Comió más que Tonhão! ¡Lo vi, nadie me lo contó!|¡Y LA CAMPEONA ES... {0}!!! ¡Comió más que Tonhão! ¡Lo vi, nadie me lo contó!', 'E IL CAMPIONE È... {0}!!! Ha mangiato più del Tonhão! L’ho visto coi miei occhi!|E LA CAMPIONESSA È... {0}!!! Ha mangiato più del Tonhão! L’ho visto coi miei occhi!', 'ET LE CHAMPION EST... {0} !!! Plus que Tonhão ! Je l’ai vu de mes yeux !|ET LA CHAMPIONNE EST... {0} !!! Plus que Tonhão ! Je l’ai vu de mes yeux !')));
        for (const A of torcida) A.poseFn = posePalmas; try { api.coracoes(J.x, 2.0, J.z); } catch (e) { /* nada */ }
        { // (8.2.3) o seu Valdemar traz o troféu e o jogador levanta na frente da torcida
          Dialogo.esconder(); const tr = new THREE.Group(), Gt = G(); Gt.box(0.2, 0.05, 0.16, '#7a4a2a', 0, 0, 0); Gt.box(0.06, 0.14, 0.06, '#e8b020', 0, 0.05, 0); Gt.box(0.24, 0.2, 0.2, '#f2c230', 0, 0.19, 0); Gt.box(0.34, 0.04, 0.04, '#e8b020', 0, 0.28, 0); tr.add(Gt.malha(api.MAT)); prop(tr);
          const hx = J.x + Math.cos(J.yaw) * 0.42, hz = J.z - Math.sin(J.yaw) * 0.42; tr.position.set(hx, 1.02, hz); J.poseFn = (Q, m) => { const k = Q._tr || 0; for (const [b, sg] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.95 + 1.6 * k; b.rotation.x = sg * -0.02; usarCotovelo(b, 0, 0.8 * (1 - k)); } usarCabeca(m, 0.12 * k || 0.0001); }; J._tr = 0;
          Dr().camera((dt, t) => ({ px: J.x + Math.sin(t * 0.16 - 0.35) * 3.1, py: 1.55, pz: J.z + Math.cos(t * 0.16 - 0.35) * 3.1, tx: J.x, ty: 1.35, tz: J.z }), 0); await esperar(450);
          await Dr().tween(900, (k) => { J._tr = k; tr.position.set(hx + (J.x + Math.cos(J.yaw) * 0.12 - hx) * k, 1.02 + 1.12 * k, hz + (J.z - Math.sin(J.yaw) * 0.12 - hz) * k); }); Dr().confete(J.x, 2.1, J.z, { n: 110, r: 2.0 }); for (const A of torcida) { A.poseFn = null; Dr().atuar(A, 'viva', 3000); } await esperar(2400); await Dr().tween(500, (k) => { J._tr = 1 - k; tr.position.y = 2.14 - 1.12 * k; }); soltar(tr); J.poseFn = null; for (const A of torcida) A.poseFn = posePalmas; }
        await fala('vg9201', tt(X('Três anos... três anos! Tá bom, tá bom. Mereceu. Revanche ano que vem.', 'Three years... three years! Fine, fine. You earned it. Rematch next year.', 'Tres años... ¡tres años! Bueno, bueno. Te lo ganaste. Revancha el año que viene.', 'Tre anni... tre anni! Va bene, va bene. Te lo sei meritato. Rivincita l’anno prossimo.|Tre anni... tre anni! Va bene, va bene. Te lo sei meritata. Rivincita l’anno prossimo.', 'Trois ans... trois ans ! Bon, bon. Tu l’as mérité. Revanche l’an prochain.')));
        await fala('val', tt(X('E o prêmio, como prometido: a partir de hoje, uma comida minha por dia é por conta da casa. Qualquer uma do cardápio. Palavra de Valdemar!', 'And the prize, as promised: from today on, one meal a day from me is on the house. Anything on the menu. Valdemar’s word!', 'Y el premio, como prometí: desde hoy, una comida mía por día corre por cuenta de la casa. Cualquiera del menú. ¡Palabra de Valdemar!', 'E il premio, come promesso: da oggi, un pasto al giorno da me lo offre la casa. Qualsiasi cosa del menù. Parola di Valdemar!', 'Et le prix, comme promis : à partir d’aujourd’hui, un repas par jour chez moi est offert par la maison. N’importe quoi au menu. Parole de Valdemar !')));
        C.venceu = true; somarV(10); api.mariposa('historia');
        try { if (typeof Espectros !== 'undefined') Espectros.mover('confiante', 4, 'ganhou o campeonato de podrão'); } catch (e) { /* ok */ }
        // o troféu no balcão e o mural (já nesta visita)
        const g = G(); g.box(0.3, 0.06, 0.2, '#7a4a2a', 3.8, 1.08, SAL.balcaoZ - 0.45); g.box(0.08, 0.2, 0.08, '#e8b020', 3.8, 1.14, SAL.balcaoZ - 0.45); g.box(0.24, 0.22, 0.2, '#f2c230', 3.8, 1.34, SAL.balcaoZ - 0.45); s.grupo.add(g.malha(api.MAT));
      } else {
        const lugar2 = res.slice(1).filter((x) => x > jog).length + 1;
        await fala('val', tt(X('E O TONHÃO É CAMPEÃO DE NOVO! Mas {0} deu trabalho, hein? Ficou em {1}º lugar!', 'AND TONHÃO IS CHAMPION AGAIN! But {0} gave him a run for his money, huh? Came in at number {1}!', '¡Y TONHÃO ES CAMPEÓN OTRA VEZ! Pero {0} dio pelea, ¿eh? ¡Quedó en el {1}º lugar!', 'E IL TONHÃO È DI NUOVO CAMPIONE! Ma {0} gli ha dato filo da torcere, eh? Al {1}° posto!', 'ET TONHÃO EST ENCORE CHAMPION ! Mais {0} lui a donné du fil à retordre, hein ? {1}e place !')).split('{1}').join(String(lugar2)));
        await fala('val', tt(X('Sábado que vem tem revanche, mesmo horário. Treina essa mordida!', 'Rematch next Saturday, same time. Practice that bite!', 'El sábado que viene hay revancha, misma hora. ¡Entrena esa mordida!', 'Sabato prossimo c’è la rivincita, stessa ora. Allena quel morso!', 'Revanche samedi prochain, même heure. Entraîne ta mâchoire !')));
        C.dia = proximoSabado(); C.feito = false; somarV(3);
      }
      await fala('jog', tt(nJ >= 8 ? X('Acho que eu nunca mais como podrão na vida... até amanhã.', 'I don’t think I’ll ever eat a loaded sandwich again... until tomorrow.', 'Creo que nunca más como podrão en mi vida... hasta mañana.', 'Credo che non mangerò mai più un podrão... fino a domani.', 'Je crois que je ne mangerai plus jamais de podrão... jusqu’à demain.') : X('Ufa... minha barriga tá pedindo arrego.', 'Phew... my stomach is begging for mercy.', 'Uf... mi panza pide clemencia.', 'Uff... la mia pancia chiede pietà.', 'Ouf... mon ventre demande grâce.')));
      Dialogo.esconder(); gravar();
      if (nJ >= 9) s.vomitoT = 25;
      await preto(true, 600);
      for (const p of pratos) soltar(p); tirarGente(); if (Ad.apito) { soltar(Ad.apito); Ad.apito = null; }
      Ad.x = SAL.val.x; Ad.z = SAL.val.z; Ad.yaw = Ad.yawAlvo = -Math.PI / 2; Ad.poseFn = poseBalcao;
      api.levantar(); J.yaw = J.yawAlvo = Math.PI / 2;
      terminar(); await preto(false, 500);
    }

    // ================================================================ O CARDÁPIO NOVO E A COMIDA GRÁTIS (o cidade.js pergunta)
    function cardapioExtra() { if (!reformado()) return []; const L = PRATOS[VA().cena50 === 'saudavel' ? 'saudavel' : 'artesanal']; return L.map((p) => Object.assign({}, p, { nome: p.nome, icone: () => iconeV(p.id) })); }
    const gratisHoje = () => { const v = VA(); return !!(v.camp && v.camp.venceu) && v.gratisDia !== dia(); };
    function usarGratis() { VA().gratisDia = dia(); gravar(); }
    const atendeDentro = () => !!M.dentroA;

    function limpar() {
      limparProps(); soltarFeira(); tirarGente();
      for (const k of ['tapume', 'novo', 'fita']) { const V = M.vis[k]; if (V) { soltar(V.g); tirarCols(V.cols); } M.vis[k] = null; }
      if (M.vis.flor) soltar(M.vis.flor); M.vis.flor = null;
      if (M.operario) { try { api.descartarPessoa(M.operario); } catch (e) { /* nada */ } M.operario = null; }
      if (M.cad) { soltar(M.cad); M.cad = null; }
      if (M.A) { try { largar(M.A); api.descartarPessoa(M.A); } catch (e) { /* nada */ } }
      M.A = null; M.roupa = null; M.cena = false; zerarRotas(); M.dentroA = null; M.mercA = null;
    }
    return { tick, alvos, alvosDentro, limpar, estado, agendaDoDia, lugar, modo, lancheAberto, depoisDeFechar, textoFechado, proximaAbertura, falaFechar,
      cardapioExtra, gratisHoje, usarGratis, atendeDentro, construirSalao, entrou, saiu, conversarBalcao, emReforma, reformado, VA, rotaEntre, iconeV,
      _M: M, _api: api, checarCompromissos, cenas: { cena50, inauguracao, campeonato, conversar, conversaCida, jogoPodrao } };
  }

  window.FutebolJS.registrarFase({ id: 'valdemar', nome: 'Seu Valdemar', nucleoMinimo: '7.6', iniciar: async () => {}, criar, dados: { PRATOS } });
})();
