/* =====================================================================
   FUTEBOL JS · vizinho.js · (7.6.23) O SEU ALCIMAR, o vizinho do apartamento 21 (arquivo SEPARADO, como valdemar.js / toninho.js)
   ---------------------------------------------------------------------
   (8.2.3) a cena do pênalti no bar e a revelação refeitas com o diretor (direcao.js): a TV de perto, o bar comemorando, a estante das taças.
   Quem é: o velho fumante da escada do prédio do jogador (fase2.js), ranzinza mas sábio. Mora sozinho no apartamento 21: nunca casou
     e não tem filhos ("o futebol era ciumento"). O jogador só descobre aos 60 corações, na primeira visita à casa dele: foi o GATO
     SECO, goleiro do Glorioso da Estrela (Brasileirão A), com dois Brasileiros e uma Copa do Brasil. Parou aos 33 com o ombro, e o
     empresário dele sumiu com o dinheiro. Por isso, aos 100 corações, vira o MELHOR AGENTE do jogo (serieb.js).
   O NOME: até a apresentação ele é só "Vizinho". A apresentação é a 1ª conversa depois do primeiro dia: ele LEMBRA do que o jogador fez
     na escada no 1º dia (fase2.js: a grosseria, o cigarro pedido, mandar fumar lá dentro, a pergunta da comida) e reage a isso.
   A ROTINA (agendaDoDia; 0 = segunda ... 6 = domingo; a hora do relógio da cidade, que é o mesmo do prédio):
     · todo dia, 6h30–7h09: o PRIMEIRO CIGARRO na escada, na frente da porta 21 (é o único horário fixo dele na escada; depois do 1º dia
       ele não fica mais o tempo todo lá, como antes). Segunda, terça e domingo também o ÚLTIMO, depois das 21h (domingo, 22h).
     · terça, quinta e sábado de manhã (sai às 8h e volta às 11h): o caderno de esporte num banco da praça.
     · quarta a sábado à noite (e domingo à tarde): a pé até o BAR DO JAIRO para ver o jogo na TV (bar.js cuida dele lá dentro: a mesa
       de frente para a TV, o chope, um cigarro na área de fumantes antes de ir embora). Segunda e terça: a TV de casa.
     · em casa (casas.js, o apartamento 21): o café, o jornal na poltrona, a flanela nos troféus, o almoço, o cochilo, a TV, o cigarro
       na janela, a janta e a cama de solteiro.
     · antes da 1ª ligação da história (futebol.ligou, o mesmo portão da Carla) ele não sai do prédio: só casa e escada.
     · a pé pela cidade: reto, em L ou pela grade da cidade (a rede de gente dava uma volta de 215 m até o bar); o banco da praça
       nunca é um dos dois dos casais que conversam (cidade.js) e, se o lugar dele estiver ocupado, senta no outro lado do banco.
   CONVERSAR (escada, rua, praça, bar e casa): a 1ª fala do dia em cada lugar é do lugar; depois, os PAPOS (antes da revelação: o prédio,
     o vício, o futebol da TV, sempre com uma pista; depois: as histórias de goleiro; como agente: a carreira do jogador). Dão +2, duas
     vezes por dia (a regra de todo mundo). Em toda escolha há uma grosseria (−5). Ele reage à ressaca, ao Problemático, ao namoro e à
     carreira do jogador. NÃO é relacionável: não tem "chamar para sair" nem "pedir em namoro".
   CORAÇÕES (Amizade 'vizinho') e as cenas (nenhuma com dia e hora marcados):
     · 30: O GOLEIRO DA TV (no bar, ao falar com ele: senta na mesa dele e ele lê o pênalti pelo pé de apoio do batedor).
     · 60: o CONVITE (na conversa seguinte, onde for) e a REVELAÇÃO na 1ª visita ao apartamento 21 (o interfone do portão do prédio,
       com ele em casa, acordado ou dormindo): os troféus, a camisa 1 emoldurada e os recortes de jornal.
     · 100 (depois da revelação): "Pedir para ser o meu agente". Sem clube, ele manda assinar com alguém primeiro (e avisa pelo celular
       quando o jogador assinar). Com clube: 10% das luvas de cada contrato, sem mensalidade e sem prazo; 4 propostas por janela, quase
       sempre de clube maior, salário +60%, contratos de 24 a 48 meses e a opinião dele em cada proposta (serieb.js). Com a amizade
       abaixo de 50 ele larga o jogador.
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · limpar(); o casas.js pergunta agoraCasa(h) / ondeTxt(h) / conversar('casa', A);
     o bar.js pergunta noBar() / faseBar() e chama conversar('bar', A); o fase2.js usa naEscada(dia, hora) e conversaEscada(io)
     (funções soltas: o prédio não tem a cidade carregada); o serieb.js pergunta agenteOk().
   Salva em historia.cidade (dados): alcimar = { oi, dia1, cena30, dica, convite60, cena60, agente, pediuAgente, avisouAgente, papo, oiDia, ... }.
   - (8.4.22) o vizinho também comenta o namoro com a Violeta, o Índigo e o Breno (8.6.0: e com os cinco jovens do bairro).
   ===================================================================== */
(function () {
  'use strict';
  // X(pt, en, es, it, fr): registra a tradução e devolve a chave. Na chave e nas traduções, "masculino|feminino" escolhe pelo gênero.
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const pk = (l) => l[Math.floor(Math.random() * l.length)];

  // ================================================================ OS TEXTOS
  const TX = {
    nome: X('Seu Alcimar', 'Mr. Alcimar', 'Don Alcimar', 'Signor Alcimar', 'M. Alcimar'),
    vizinho: X('Vizinho', 'Neighbor', 'Vecino', 'Vicino', 'Voisin'),
    falar: X('Falar com o Seu Alcimar', 'Talk to Mr. Alcimar', 'Hablar con don Alcimar', 'Parlare con il signor Alcimar', 'Parler à M. Alcimar'),
    falarViz: X('Falar com o vizinho', 'Talk to the neighbor', 'Hablar con el vecino', 'Parlare con il vicino', 'Parler au voisin'),
    oQue: X('Falar sobre o quê?', 'Talk about what?', '¿Hablar de qué?', 'Parlare di cosa?', 'Parler de quoi ?'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    tchau: X('Tchau', 'Bye', 'Chau', 'Ciao', 'Salut'),
    agente: X('Pedir para ser o meu agente', 'Ask him to be my agent', 'Pedirle que sea mi agente', 'Chiedergli di fare il mio agente', 'Lui demander d’être mon agent'),
    interfone: X('Interfone: apartamento 21', 'Intercom: apartment 21', 'Portero: departamento 21', 'Citofono: appartamento 21', 'Interphone : appartement 21'),
    ninguem: X('Ninguém atende no 21.', 'Nobody answers at 21.', 'Nadie contesta en el 21.', 'Nessuno risponde al 21.', 'Personne ne répond au 21.'),
    quemE: X('"Quem é?" ...Ele ouve, resmunga e desliga. Ele ainda não te chamou para subir.|"Quem é?" ...Ele ouve, resmunga e desliga. Ele ainda não te chamou para subir.', '“Who is it?” ...He listens, grumbles and hangs up. He hasn’t invited you up yet.|“Who is it?” ...He listens, grumbles and hangs up. He hasn’t invited you up yet.', '"¿Quién es?" ...Escucha, refunfuña y cuelga. Todavía no te invitó a subir.|"¿Quién es?" ...Escucha, refunfuña y cuelga. Todavía no te invitó a subir.', '«Chi è?» ...Ascolta, borbotta e riattacca. Non ti ha ancora invitato a salire.|«Chi è?» ...Ascolta, borbotta e riattacca. Non ti ha ancora invitato a salire.', '« Qui est-ce ? » ...Il écoute, ronchonne et raccroche. Il ne t’a pas encore invité à monter.|« Qui est-ce ? » ...Il écoute, ronchonne et raccroche. Il ne t’a pas encore invitée à monter.'),
    sobe: X('"Sobe. A porta tá encostada."', '“Come up. The door’s ajar.”', '"Sube. La puerta está entornada."', '«Sali. La porta è socchiusa.»', '« Monte. La porte est entrouverte. »'),
    missao60: X('Missão: visitar o Seu Alcimar (o interfone do apartamento 21, no portão do seu prédio).', 'Mission: visit Mr. Alcimar (the intercom for apartment 21, at the gate of your building).', 'Misión: visitar a don Alcimar (el portero del departamento 21, en la puerta de tu edificio).', 'Missione: andare a trovare il signor Alcimar (il citofono dell’appartamento 21, al cancello del tuo palazzo).', 'Mission : rendre visite à M. Alcimar (l’interphone de l’appartement 21, au portail de ton immeuble).'),
    art: X('o Seu Alcimar', 'Mr. Alcimar', 'don Alcimar', 'il signor Alcimar', 'M. Alcimar'),
    naEscada: X('{0} está na escada do prédio, fumando.', '{0} is on the building stairs, smoking.', '{0} está en la escalera del edificio, fumando.', '{0} è sulle scale del palazzo a fumare.', '{0} est dans l’escalier de l’immeuble, en train de fumer.'),
    naPraca: X('{0} está na praça agora.', '{0} is at the square right now.', '{0} está en la plaza ahora.', '{0} è in piazza adesso.', '{0} est sur la place en ce moment.'),
    noBar: X('{0} está no bar do Jairo agora.', '{0} is at Jairo’s bar right now.', '{0} está en el bar de Jairo ahora.', '{0} è al bar di Jairo adesso.', '{0} est au bar de Jairo en ce moment.'),
    naRua: X('{0} não está em casa agora.', '{0} isn’t home right now.', '{0} no está en casa ahora.', '{0} non è in casa adesso.', '{0} n’est pas chez lui en ce moment.'),
  };
  // A APRESENTAÇÃO (a 1ª conversa depois do primeiro dia): ele lembra do que o jogador fez na escada
  const AP = {
    grosso: X('Ah, é você. O moleque abusado da escada.|Ah, é você. A menina abusada da escada.', 'Oh, it’s you. The mouthy kid from the stairs.|Oh, it’s you. The mouthy kid from the stairs.', 'Ah, eres tú. El chico insolente de la escalera.|Ah, eres tú. La chica insolente de la escalera.', 'Ah, sei tu. Il ragazzino sfacciato delle scale.|Ah, sei tu. La ragazzina sfacciata delle scale.', 'Ah, c’est toi. Le gamin insolent de l’escalier.|Ah, c’est toi. La gamine insolente de l’escalier.'),
    oDesc: X('Desculpa pelo outro dia. Eu fui grosso.|Desculpa pelo outro dia. Eu fui grossa.', 'Sorry about the other day. I was rude.|Sorry about the other day. I was rude.', 'Perdón por el otro día. Fui grosero.|Perdón por el otro día. Fui grosera.', 'Scusa per l’altro giorno. Sono stato sgarbato.|Scusa per l’altro giorno. Sono stata sgarbata.', 'Désolé pour l’autre jour. J’ai été grossier.|Désolée pour l’autre jour. J’ai été grossière.'),
    rDesc: X('Hm. Pedir desculpa é coisa rara hoje em dia. Aceito. Mas a fumaça continua, viu?', 'Hm. Apologizing is rare these days. Accepted. But the smoke stays, okay?', 'Mm. Pedir perdón es raro hoy en día. Acepto. Pero el humo sigue, ¿eh?', 'Mh. Chiedere scusa è raro di questi tempi. Accetto. Ma il fumo resta, eh?', 'Hm. S’excuser, c’est rare de nos jours. J’accepte. Mais la fumée reste, hein ?'),
    oIgn: X('Oi pro senhor também.', 'Hi to you too, sir.', 'Hola a usted también.', 'Salve anche a lei.', 'Salut à vous aussi, monsieur.'),
    rIgn: X('Hm. Pelo menos agora tem educação.', 'Hm. At least you have manners now.', 'Mm. Por lo menos ahora tienes modales.', 'Mh. Almeno adesso hai un po’ di educazione.', 'Hm. Au moins maintenant tu as des manières.'),
    oGrossa: X('E o senhor continua fedendo a cigarro.', 'And you still stink of cigarettes, sir.', 'Y usted sigue apestando a cigarrillo.', 'E lei puzza ancora di sigaretta.', 'Et vous puez toujours la cigarette.'),
    rGrossa: X('E você continua sem educação. Pelo menos a gente é coerente.|E você continua sem educação. Pelo menos a gente é coerente.', 'And you still have no manners. At least we’re both consistent.|And you still have no manners. At least we’re both consistent.', 'Y tú sigues sin modales. Al menos somos coherentes.|Y tú sigues sin modales. Al menos somos coherentes.', 'E tu sei ancora maleducato. Almeno siamo coerenti.|E tu sei ancora maleducata. Almeno siamo coerenti.', 'Et toi, toujours aussi mal élevé. Au moins, on est cohérents.|Et toi, toujours aussi mal élevée. Au moins, on est cohérents.'),
    fora: X('Tô fumando aqui rapidinho, viu? Não precisa me mandar pra dentro de novo.', 'I’m just having a quick one here, okay? No need to send me inside again.', 'Estoy fumando aquí un ratito, ¿eh? No hace falta mandarme adentro otra vez.', 'Fumo qui un attimo, eh? Non serve rimandarmi dentro un’altra volta.', 'Je fume juste une petite cigarette ici, hein ? Pas besoin de me renvoyer à l’intérieur.'),
    cigarro: X('E aí, ainda querendo cigarro? Não dou. Nem hoje, nem nunca.', 'So, still after a cigarette? Not giving you one. Not today, not ever.', '¿Y? ¿Todavía quieres un cigarrillo? No te doy. Ni hoy ni nunca.', 'Allora, vuoi ancora una sigaretta? Non te la do. Né oggi né mai.', 'Alors, toujours envie d’une cigarette ? Je n’en donne pas. Ni aujourd’hui, ni jamais.'),
    comeu: X('E o podrão do Valdemar? Eu disse que era divino.', 'And Valdemar’s podrão? I told you it was divine.', '¿Y el podrão de Valdemar? Te dije que era divino.', 'E il podrão di Valdemar? Te l’avevo detto che era divino.', 'Et le podrão de Valdemar ? Je t’avais dit qu’il était divin.'),
    naoComeu: X('Não foi no Valdemar ainda? Vai. O podrão de lá cura até tristeza.|Não foi no Valdemar ainda? Vai. O podrão de lá cura até tristeza.', 'Haven’t been to Valdemar’s yet? Go. His podrão cures even sadness.|Haven’t been to Valdemar’s yet? Go. His podrão cures even sadness.', '¿Todavía no fuiste a lo de Valdemar? Ve. El podrão de allí cura hasta la tristeza.|¿Todavía no fuiste a lo de Valdemar? Ve. El podrão de allí cura hasta la tristeza.', 'Non sei ancora andato da Valdemar? Vai. Il suo podrão guarisce pure la tristezza.|Non sei ancora andata da Valdemar? Vai. Il suo podrão guarisce pure la tristezza.', 'Tu n’es pas encore allé chez Valdemar ? Vas-y. Son podrão guérit même la tristesse.|Tu n’es pas encore allée chez Valdemar ? Vas-y. Son podrão guérit même la tristesse.'),
    normal: X('A escada é estreita. A gente vai se esbarrar sempre, então é melhor se conhecer.', 'The stairs are narrow. We’ll keep bumping into each other, so we might as well meet.', 'La escalera es angosta. Nos vamos a cruzar siempre, así que mejor conocernos.', 'Le scale sono strette. Ci incroceremo sempre, tanto vale conoscerci.', 'L’escalier est étroit. On va se croiser tout le temps, autant faire connaissance.'),
    nome: X('A gente nunca se apresentou. Alcimar. Mas pode me chamar de Seu Alcimar, que eu já passei da idade do "você".', 'We never introduced ourselves. Alcimar. But call me Mr. Alcimar, I’m past the age of first names.', 'Nunca nos presentamos. Alcimar. Pero llámame don Alcimar, ya pasé la edad del tuteo.', 'Non ci siamo mai presentati. Alcimar. Ma chiamami signor Alcimar, ho passato l’età del tu.', 'On ne s’est jamais présentés. Alcimar. Mais appelle-moi M. Alcimar, j’ai passé l’âge du tutoiement.'),
    jog: X('Prazer, Seu Alcimar. Eu sou {0}.|Prazer, Seu Alcimar. Eu sou {0}.', 'Nice to meet you, Mr. Alcimar. I’m {0}.|Nice to meet you, Mr. Alcimar. I’m {0}.', 'Mucho gusto, don Alcimar. Soy {0}.|Mucho gusto, don Alcimar. Soy {0}.', 'Piacere, signor Alcimar. Sono {0}.|Piacere, signor Alcimar. Sono {0}.', 'Enchanté, M. Alcimar. Moi, c’est {0}.|Enchantée, M. Alcimar. Moi, c’est {0}.'),
    nome2: X('{0}. Vou lembrar. Memória boa é a única coisa que o cigarro não levou.', '{0}. I’ll remember. A good memory is the only thing cigarettes didn’t take.', '{0}. Me voy a acordar. La buena memoria es lo único que el cigarrillo no se llevó.', '{0}. Me lo ricorderò. La buona memoria è l’unica cosa che le sigarette non si sono prese.', '{0}. Je m’en souviendrai. La bonne mémoire, c’est la seule chose que la cigarette ne m’a pas prise.'),
  };
  // a 1ª fala do dia em cada lugar (antes / depois da revelação)
  const OI = {
    escada: [X('Primeiro cigarro do dia. Eu sei, eu sei. Um dia eu paro.', 'First cigarette of the day. I know, I know. One day I’ll quit.', 'Primer cigarrillo del día. Ya sé, ya sé. Algún día lo dejo.', 'Prima sigaretta del giorno. Lo so, lo so. Un giorno smetto.', 'Première cigarette de la journée. Je sais, je sais. Un jour j’arrête.'),
      X('Bom dia. Desce devagar, que o terceiro degrau tá solto faz dez anos.', 'Morning. Go down slowly, the third step has been loose for ten years.', 'Buen día. Baja despacio, que el tercer escalón está flojo hace diez años.', 'Buongiorno. Scendi piano, il terzo gradino traballa da dieci anni.', 'Bonjour. Descends doucement, la troisième marche est branlante depuis dix ans.')],
    escadaNoite: [X('Último cigarro. Depois eu durmo. O prédio inteiro já tá roncando.', 'Last cigarette. Then I sleep. The whole building is already snoring.', 'Último cigarrillo. Después duermo. Todo el edificio ya está roncando.', 'Ultima sigaretta. Poi dormo. Tutto il palazzo sta già russando.', 'Dernière cigarette. Après, je dors. Tout l’immeuble ronfle déjà.')],
    escadaD: [X('Bom dia, craque. Goleiro sabe quem dormiu mal só de olhar no olho.|Bom dia, craque. Goleiro sabe quem dormiu mal só de olhar no olho.', 'Morning, champ. A goalkeeper can tell who slept badly just by looking them in the eye.|Morning, champ. A goalkeeper can tell who slept badly just by looking them in the eye.', 'Buen día, crack. Un arquero sabe quién durmió mal con solo mirarle a los ojos.|Buen día, crack. Un arquero sabe quién durmió mal con solo mirarle a los ojos.', 'Buongiorno, campione. Un portiere capisce chi ha dormito male solo guardandolo negli occhi.|Buongiorno, campione. Un portiere capisce chi ha dormito male solo guardandolo negli occhi.', 'Bonjour, champion. Un gardien voit qui a mal dormi rien qu’en le regardant dans les yeux.|Bonjour, championne. Un gardien voit qui a mal dormi rien qu’en la regardant dans les yeux.'),
      X('O primeiro cigarro do dia é o pior. Igual o primeiro gol sofrido: o resto do jogo você passa pensando nele.', 'The first cigarette of the day is the worst. Like the first goal conceded: you spend the rest of the game thinking about it.', 'El primer cigarrillo del día es el peor. Como el primer gol recibido: el resto del partido pensás en él.', 'La prima sigaretta del giorno è la peggiore. Come il primo gol subito: il resto della partita ci pensi.', 'La première cigarette de la journée est la pire. Comme le premier but encaissé : tu passes le reste du match à y penser.')],
    ruaIda: [X('Vou ver o jogo no Jairo. A TV de lá é maior que a minha e a cerveja é mais gelada.', 'Going to watch the game at Jairo’s. His TV is bigger than mine and the beer is colder.', 'Voy a ver el partido en lo de Jairo. La tele de allá es más grande que la mía y la cerveza está más fría.', 'Vado a vedere la partita da Jairo. La sua TV è più grande della mia e la birra è più fredda.', 'Je vais voir le match chez Jairo. Sa télé est plus grande que la mienne et la bière plus fraîche.')],
    ruaVolta: [X('Voltando. Perdeu o time, ganhou o cigarro. Sempre assim.', 'Heading back. The team lost, the cigarette won. Always the same.', 'Volviendo. Perdió el equipo, ganó el cigarrillo. Siempre igual.', 'Torno a casa. Ha perso la squadra, ha vinto la sigaretta. Sempre così.', 'Je rentre. L’équipe a perdu, la cigarette a gagné. Toujours pareil.')],
    praca: [X('Caderno de esporte. O resto do jornal é só desgraça. Aqui pelo menos a desgraça tem placar.', 'Sports section. The rest of the paper is just misery. At least here the misery has a score.', 'Sección de deportes. El resto del diario es pura desgracia. Aquí al menos la desgracia tiene marcador.', 'Pagina sportiva. Il resto del giornale sono solo disgrazie. Almeno qui le disgrazie hanno un punteggio.', 'Les pages sport. Le reste du journal, c’est que du malheur. Ici au moins, le malheur a un score.'),
      X('Escalaram um goleiro de um metro e setenta e cinco. Um metro e setenta e cinco! No meu tempo isso era ponta-esquerda.', 'They picked a goalkeeper who’s five foot nine. Five foot nine! In my day that was a left winger.', 'Pusieron un arquero de un metro setenta y cinco. ¡Un metro setenta y cinco! En mi época eso era un puntero izquierdo.', 'Hanno schierato un portiere di un metro e settantacinque. Un metro e settantacinque! Ai miei tempi quella era un’ala sinistra.', 'Ils ont aligné un gardien d’un mètre soixante-quinze. Un mètre soixante-quinze ! De mon temps, c’était un ailier gauche.')],
    bar: [X('Senta aí, se quiser. Mas não fala durante o lance.', 'Sit down if you want. But don’t talk during the play.', 'Siéntate si quieres. Pero no hables durante la jugada.', 'Siediti, se vuoi. Ma non parlare durante l’azione.', 'Assieds-toi si tu veux. Mais tu ne parles pas pendant l’action.'),
      X('Esse goleiro aí sai mal do gol. Repara. Sai mal desde o aquecimento.', 'That goalkeeper comes off his line badly. Watch. Badly since the warm-up.', 'Ese arquero sale mal del arco. Fíjate. Sale mal desde el calentamiento.', 'Quel portiere esce male dai pali. Guarda. Esce male dal riscaldamento.', 'Ce gardien sort mal de sa cage. Regarde. Il sort mal depuis l’échauffement.')],
    barD: [X('Senta. Hoje eu explico o jogo inteiro pra você. Até as partes chatas.', 'Sit. Tonight I’ll explain the whole game to you. Even the boring parts.', 'Siéntate. Hoy te explico el partido entero. Hasta las partes aburridas.', 'Siediti. Stasera ti spiego tutta la partita. Anche le parti noiose.', 'Assieds-toi. Ce soir je t’explique tout le match. Même les parties ennuyeuses.')],
  };
  // os PAPOS: { p: a fala dele, ops: [[resposta do jogador, o que ele diz]], c: [a grosseria, a resposta] }
  const P = (p, ops, c) => ({ p, ops, c });
  const PAPOS = {
    antes: [
      P(X('Esse prédio tá caindo aos pedaços. Mas é o meu canto. Quase trinta anos no 21.', 'This building is falling apart. But it’s my spot. Almost thirty years in number 21.', 'Este edificio se cae a pedazos. Pero es mi rincón. Casi treinta años en el 21.', 'Questo palazzo cade a pezzi. Ma è il mio angolo. Quasi trent’anni al 21.', 'Cet immeuble tombe en ruine. Mais c’est mon coin. Presque trente ans au 21.'),
        [[X('O senhor mora sozinho?', 'Do you live alone, sir?', '¿Usted vive solo?', 'Lei vive da solo?', 'Vous vivez seul ?'), X('Sozinho. Nunca casei, não tive filho. A família que eu tive foi um vestiário.', 'Alone. Never married, never had kids. The only family I had was a locker room.', 'Solo. Nunca me casé, no tuve hijos. La familia que tuve fue un vestuario.', 'Da solo. Mai sposato, niente figli. L’unica famiglia che ho avuto è stata uno spogliatoio.', 'Seul. Jamais marié, pas d’enfants. La seule famille que j’ai eue, c’était un vestiaire.')],
         [X('Eu gosto daqui também.', 'I like it here too.', 'A mí también me gusta este lugar.', 'Anche a me piace qui.', 'Moi aussi, j’aime bien ici.'), X('Gosta porque é novo aqui. Espera o cano estourar no meio da noite.|Gosta porque é nova aqui. Espera o cano estourar no meio da noite.', 'You like it because you’re new. Wait until a pipe bursts in the middle of the night.|You like it because you’re new. Wait until a pipe bursts in the middle of the night.', 'Te gusta porque eres nuevo. Espera a que reviente un caño en plena noche.|Te gusta porque eres nueva. Espera a que reviente un caño en plena noche.', 'Ti piace perché sei nuovo. Aspetta che scoppi un tubo nel cuore della notte.|Ti piace perché sei nuova. Aspetta che scoppi un tubo nel cuore della notte.', 'Tu aimes parce que tu es nouveau. Attends qu’un tuyau éclate en pleine nuit.|Tu aimes parce que tu es nouvelle. Attends qu’un tuyau éclate en pleine nuit.')]],
        [X('Tá caindo igual o senhor.', 'It’s falling apart just like you.', 'Se cae a pedazos igual que usted.', 'Cade a pezzi proprio come lei.', 'Il tombe en ruine, comme vous.'), X('Pelo menos eu caio devagar. E de pé.', 'At least I fall slowly. And standing up.', 'Al menos yo me caigo despacio. Y de pie.', 'Almeno io cado piano. E in piedi.', 'Au moins, moi, je tombe lentement. Et debout.')]),
      P(X('Você joga bola, né? Vejo você descendo de chuteira.', 'You play ball, right? I see you going down the stairs in cleats.', 'Juegas a la pelota, ¿no? Te veo bajar con botines.', 'Giochi a pallone, vero? Ti vedo scendere con gli scarpini.', 'Tu joues au foot, hein ? Je te vois descendre en crampons.'),
        [[X('Jogo! Quero ser profissional.', 'I do! I want to go pro.', '¡Sí! Quiero ser profesional.', 'Sì! Voglio diventare professionista.', 'Oui ! Je veux devenir pro.'), X('Profissional... Então treina o pé fraco. Todo mundo esquece o pé fraco, até o dia em que precisa dele.', 'Pro... Then train your weak foot. Everyone forgets the weak foot, until the day they need it.', 'Profesional... Entonces entrena la pierna mala. Todos se olvidan de ella, hasta el día que la necesitan.', 'Professionista... Allora allena il piede debole. Tutti se lo scordano, finché non serve.', 'Pro... Alors travaille ton mauvais pied. Tout le monde l’oublie, jusqu’au jour où on en a besoin.')],
         [X('Só pra me divertir.', 'Just for fun.', 'Solo para divertirme.', 'Solo per divertirmi.', 'Juste pour m’amuser.'), X('Divertir é o melhor jeito. Depois vira trabalho, e aí a bola pesa.', 'Fun is the best way. Later it turns into work, and then the ball gets heavy.', 'Divertirse es lo mejor. Después se vuelve trabajo, y ahí la pelota pesa.', 'Divertirsi è il modo migliore. Poi diventa lavoro, e allora il pallone pesa.', 'S’amuser, c’est le mieux. Après, ça devient un métier, et là le ballon pèse.')]],
        [X('E o senhor com isso?', 'What’s it to you?', '¿Y a usted qué le importa?', 'E a lei che importa?', 'Et ça vous regarde ?'), X('Nada. Só vi um chute torto daqui de cima e fiquei com dó da bola.', 'Nothing. I just saw a crooked kick from up here and felt sorry for the ball.', 'Nada. Solo vi un tiro torcido desde acá arriba y me dio pena la pelota.', 'Niente. Ho solo visto un tiro storto da quassù e mi ha fatto pena il pallone.', 'Rien. J’ai juste vu un tir de travers d’ici en haut et j’ai eu pitié du ballon.')]),
      P(X('Quer um conselho de graça? Não comece a fumar. Eu comecei pra parecer homem. Hoje pareço chaminé.', 'Want some free advice? Don’t start smoking. I started to look like a man. Now I look like a chimney.', '¿Quieres un consejo gratis? No empieces a fumar. Yo empecé para parecer hombre. Hoy parezco chimenea.', 'Vuoi un consiglio gratis? Non cominciare a fumare. Ho cominciato per sembrare un uomo. Oggi sembro un camino.', 'Un conseil gratuit ? Ne commence pas à fumer. J’ai commencé pour faire homme. Aujourd’hui, je fais cheminée.'),
        [[X('O senhor já tentou parar?', 'Have you ever tried to quit?', '¿Usted intentó dejarlo?', 'Lei ha mai provato a smettere?', 'Vous avez déjà essayé d’arrêter ?'), X('Sete vezes. A oitava vai ser a boa. Sempre é a próxima.', 'Seven times. The eighth will be the one. It’s always the next one.', 'Siete veces. La octava va a ser la buena. Siempre es la próxima.', 'Sette volte. L’ottava sarà quella buona. È sempre la prossima.', 'Sept fois. La huitième sera la bonne. C’est toujours la prochaine.')],
         [X('Eu nunca vou fumar.', 'I’m never going to smoke.', 'Yo nunca voy a fumar.', 'Io non fumerò mai.', 'Je ne fumerai jamais.'), X('Isso. Guarda o fôlego pro segundo tempo. É lá que se ganha jogo.', 'Good. Save your breath for the second half. That’s where games are won.', 'Eso. Guarda el aire para el segundo tiempo. Ahí se ganan los partidos.', 'Bravo. Tieni il fiato per il secondo tempo. È lì che si vincono le partite.', 'Voilà. Garde ton souffle pour la deuxième mi-temps. C’est là qu’on gagne les matchs.')]],
        [X('Então para de reclamar e para de fumar.', 'Then stop complaining and stop smoking.', 'Entonces deje de quejarse y deje de fumar.', 'Allora smetta di lamentarsi e smetta di fumare.', 'Alors arrêtez de vous plaindre et arrêtez de fumer.'), X('Parar é fácil, menino. Já parei umas sete vezes.|Parar é fácil, menina. Já parei umas sete vezes.', 'Quitting is easy, kid. I’ve quit about seven times.|Quitting is easy, kid. I’ve quit about seven times.', 'Dejar es fácil, chico. Ya lo dejé unas siete veces.|Dejar es fácil, chica. Ya lo dejé unas siete veces.', 'Smettere è facile, ragazzo. Ho smesso già sette volte.|Smettere è facile, ragazza. Ho smesso già sette volte.', 'Arrêter, c’est facile, petit. J’ai déjà arrêté sept fois.|Arrêter, c’est facile, petite. J’ai déjà arrêté sept fois.')]),
      P(X('Vi o jogo ontem. Juiz ladrão, tudo bem. Mas aquele gol foi do goleiro. Pé de apoio errado.', 'I watched the game yesterday. Crooked ref, fine. But that goal was on the keeper. Wrong planted foot.', 'Vi el partido ayer. Árbitro ladrón, está bien. Pero ese gol fue del arquero. Pie de apoyo equivocado.', 'Ho visto la partita ieri. Arbitro ladro, va bene. Ma quel gol è colpa del portiere. Piede d’appoggio sbagliato.', 'J’ai vu le match hier. Arbitre voleur, d’accord. Mais ce but, c’est la faute du gardien. Mauvais pied d’appui.'),
        [[X('O senhor entende de goleiro, hein?', 'You know a lot about goalkeepers, huh?', 'Usted sabe de arqueros, ¿eh?', 'Lei se ne intende di portieri, eh?', 'Vous vous y connaissez en gardiens, hein ?'), X('Entendo de muita coisa. De goleiro... um pouquinho.', 'I know about a lot of things. Goalkeepers... a little.', 'Sé de muchas cosas. De arqueros... un poquito.', 'Mi intendo di tante cose. Di portieri... un pochino.', 'Je m’y connais en beaucoup de choses. En gardiens... un petit peu.')],
         [X('Goleiro sempre leva a culpa.', 'The goalkeeper always takes the blame.', 'El arquero siempre tiene la culpa.', 'Il portiere ha sempre la colpa.', 'Le gardien prend toujours.'), X('Sempre. O atacante erra dez e vira herói no décimo primeiro. O goleiro acerta dez e vira vilão no décimo primeiro.', 'Always. A striker misses ten and becomes a hero on the eleventh. A keeper saves ten and becomes the villain on the eleventh.', 'Siempre. El delantero erra diez y es héroe en el undécimo. El arquero ataja diez y es villano en el undécimo.', 'Sempre. L’attaccante ne sbaglia dieci e diventa eroe all’undicesimo. Il portiere ne para dieci e diventa il cattivo all’undicesimo.', 'Toujours. L’attaquant en rate dix et devient un héros au onzième. Le gardien en arrête dix et devient le méchant au onzième.')]],
        [X('O senhor só sabe reclamar.', 'All you do is complain.', 'Usted solo sabe quejarse.', 'Lei sa solo lamentarsi.', 'Vous ne savez que râler.'), X('Reclamar também é esporte. E nesse eu sou campeão.', 'Complaining is a sport too. And I’m the champion.', 'Quejarse también es deporte. Y en eso soy campeón.', 'Anche lamentarsi è uno sport. E lì sono campione.', 'Râler aussi, c’est un sport. Et là-dedans, je suis champion.')]),
      P(X('O Valdemar me ganhou na sinuca de novo. Ele acha que é talento. É que eu deixo.', 'Valdemar beat me at pool again. He thinks it’s talent. I let him win.', 'Valdemar me ganó al billar otra vez. Él cree que es talento. Es que yo lo dejo.', 'Valdemar mi ha battuto di nuovo a biliardo. Crede che sia talento. È che lo lascio vincere.', 'Valdemar m’a encore battu au billard. Il croit que c’est du talent. C’est moi qui le laisse gagner.'),
        [[X('O senhor deixa mesmo?', 'Do you really let him?', '¿De verdad lo deja?', 'Lo lascia vincere davvero?', 'Vous le laissez vraiment ?'), X('Deixo. Viúvo precisa ganhar alguma coisa na vida. E eu nunca fui bom com o taco, só com as mãos.', 'I do. A widower needs to win something in life. And I was never good with the cue, only with my hands.', 'Lo dejo. Un viudo necesita ganar algo en la vida. Y yo nunca fui bueno con el taco, solo con las manos.', 'Sì. Un vedovo deve pur vincere qualcosa nella vita. E io non sono mai stato bravo con la stecca, solo con le mani.', 'Oui. Un veuf a besoin de gagner quelque chose dans la vie. Et je n’ai jamais été doué avec la queue, seulement avec les mains.')],
         [X('Um dia eu jogo com vocês.', 'Someday I’ll play with you two.', 'Algún día juego con ustedes.', 'Un giorno gioco con voi.', 'Un jour, je jouerai avec vous.'), X('Joga. Mas aposta só refrigerante. O Valdemar rouba no giz.', 'Do. But only bet soda. Valdemar cheats with the chalk.', 'Juega. Pero apuesta solo gaseosa. Valdemar hace trampa con la tiza.', 'Gioca. Ma scommetti solo bibite. Valdemar bara col gesso.', 'Joue. Mais parie seulement des sodas. Valdemar triche avec la craie.')]],
        [X('Desculpa de quem perde.', 'Sounds like a loser’s excuse.', 'Excusa de perdedor.', 'Scusa da perdente.', 'Excuse de perdant.'), X('Quem perde bem sabe ganhar. Você ainda não sabe nenhum dos dois.', 'Those who lose well know how to win. You don’t know either yet.', 'Quien sabe perder sabe ganar. Tú todavía no sabes ninguna de las dos.', 'Chi sa perdere sa vincere. Tu non sai ancora fare né l’una né l’altra cosa.', 'Qui sait perdre sait gagner. Toi, tu ne sais encore faire ni l’un ni l’autre.')]),
    ],
    depois: [
      P(X('Quer ouvir da final? Pênalti no último minuto. Eu sabia o canto antes de ele correr.', 'Want to hear about the final? Penalty in the last minute. I knew the corner before he even ran up.', '¿Quieres escuchar lo de la final? Penal en el último minuto. Yo sabía la esquina antes de que corriera.', 'Vuoi sentire della finale? Rigore all’ultimo minuto. Sapevo l’angolo prima che prendesse la rincorsa.', 'Tu veux entendre la finale ? Penalty à la dernière minute. Je savais le côté avant même qu’il prenne son élan.'),
        [[X('Como o senhor sabia?', 'How did you know?', '¿Cómo lo sabía?', 'Come faceva a saperlo?', 'Comment vous saviez ?'), X('O pé de apoio. Sempre aponta pra onde a bola vai. E o quadril, que não mente. Agora você sabe também.', 'The planted foot. It always points where the ball is going. And the hips, they don’t lie. Now you know too.', 'El pie de apoyo. Siempre apunta adonde va la pelota. Y la cadera, que no miente. Ahora tú también lo sabes.', 'Il piede d’appoggio. Punta sempre dove va il pallone. E il bacino, che non mente. Adesso lo sai anche tu.', 'Le pied d’appui. Il pointe toujours là où va le ballon. Et les hanches, qui ne mentent pas. Maintenant, tu le sais aussi.')],
         [X('Conta de novo!', 'Tell it again!', '¡Cuéntela otra vez!', 'La racconti di nuovo!', 'Racontez-la encore !'), X('Velho conta a mesma história duas vezes. Ainda bem que você gosta de ouvir.', 'Old men tell the same story twice. Good thing you like listening.', 'Los viejos cuentan la misma historia dos veces. Menos mal que te gusta escuchar.', 'I vecchi raccontano la stessa storia due volte. Meno male che ti piace ascoltare.', 'Les vieux racontent la même histoire deux fois. Heureusement que tu aimes écouter.')]],
        [X('De novo essa história?', 'This story again?', '¿Otra vez esa historia?', 'Ancora questa storia?', 'Encore cette histoire ?'), X('De novo. E vai ouvir no meu velório, de presente.', 'Again. And you’ll hear it at my funeral too, as a gift.', 'Otra vez. Y la vas a escuchar en mi velorio, de regalo.', 'Di nuovo. E la sentirai anche al mio funerale, in regalo.', 'Encore. Et tu l’entendras à mon enterrement, en cadeau.')]),
      P(X('Goleiro é a única posição que pode errar uma vez só. Por isso eu era o chato do treino.', 'Goalkeeper is the only position that only gets to make one mistake. That’s why I was the pain at training.', 'El arquero es el único puesto que puede equivocarse una sola vez. Por eso yo era el pesado del entrenamiento.', 'Il portiere è l’unico ruolo che può sbagliare una volta sola. Per questo ero il rompiscatole degli allenamenti.', 'Gardien, c’est le seul poste qui n’a droit qu’à une erreur. C’est pour ça que j’étais le pénible de l’entraînement.'),
        [[X('O que o senhor treinava mais?', 'What did you train the most?', '¿Qué entrenaba más?', 'Cosa allenava di più?', 'Qu’est-ce que vous travailliez le plus ?'), X('Queda. Cair direito. Quem cai errado não levanta a tempo do rebote.', 'Falling. Falling right. Whoever falls wrong doesn’t get up in time for the rebound.', 'Las caídas. Caer bien. El que cae mal no se levanta a tiempo para el rebote.', 'Le cadute. Cadere bene. Chi cade male non si rialza in tempo per la ribattuta.', 'Les chutes. Bien tomber. Celui qui tombe mal ne se relève pas à temps pour le rebond.')],
         [X('O senhor sente falta?', 'Do you miss it?', '¿Lo extraña?', 'Le manca?', 'Ça vous manque ?'), X('Todo domingo às quatro da tarde. O corpo ainda acha que tem jogo.', 'Every Sunday at four in the afternoon. My body still thinks there’s a game.', 'Todos los domingos a las cuatro de la tarde. El cuerpo todavía cree que hay partido.', 'Ogni domenica alle quattro del pomeriggio. Il corpo crede ancora che ci sia la partita.', 'Tous les dimanches à seize heures. Mon corps croit encore qu’il y a match.')]],
        [X('Chato o senhor continua.', 'You’re still a pain.', 'Pesado sigue siendo.', 'Rompiscatole lo è ancora.', 'Pénible, vous l’êtes toujours.'), X('Chato e campeão. Escolhe um.', 'A pain and a champion. Pick one.', 'Pesado y campeón. Elige uno.', 'Rompiscatole e campione. Scegline uno.', 'Pénible et champion. Choisis.')]),
      P(X('Sabe o que é contrato? É igual goleiro: ninguém lê até dar errado.', 'Know what a contract is? It’s like a goalkeeper: nobody pays attention until something goes wrong.', '¿Sabes qué es un contrato? Es como el arquero: nadie lo mira hasta que algo sale mal.', 'Sai cos’è un contratto? È come il portiere: nessuno ci bada finché qualcosa va storto.', 'Tu sais ce qu’est un contrat ? C’est comme un gardien : personne n’y fait attention jusqu’à ce que ça tourne mal.'),
        [[X('Foi assim com o senhor?', 'Is that what happened to you?', '¿Así le pasó a usted?', 'È successo così a lei?', 'C’est ce qui vous est arrivé ?'), X('Foi. Assinei o que me deram. O ombro foi embora e o empresário também, com a minha poupança no bolso.', 'It was. I signed what they gave me. My shoulder went, and so did my agent, with my savings in his pocket.', 'Sí. Firmé lo que me dieron. El hombro se fue y el representante también, con mis ahorros en el bolsillo.', 'Sì. Ho firmato quello che mi davano. La spalla se n’è andata, e il procuratore pure, con i miei risparmi in tasca.', 'Oui. J’ai signé ce qu’on me donnait. Mon épaule est partie, et mon agent aussi, avec mes économies en poche.')],
         [X('Vou ler tudo, prometo.', 'I’ll read everything, I promise.', 'Voy a leer todo, lo prometo.', 'Leggerò tutto, promesso.', 'Je lirai tout, promis.'), X('Lê. E o que não entender, traz pra mim. Eu entendo de letra miúda.', 'Do. And whatever you don’t understand, bring it to me. I know fine print.', 'Léelo. Y lo que no entiendas, tráemelo. Yo sé de letra chica.', 'Leggi. E quello che non capisci, portalo a me. Io me ne intendo di clausole.', 'Lis. Et ce que tu ne comprends pas, apporte-le-moi. Les petites lignes, je connais.')]],
        [X('Contrato é coisa de advogado, não de velho.', 'Contracts are for lawyers, not old men.', 'Los contratos son cosa de abogados, no de viejos.', 'I contratti sono roba da avvocati, non da vecchi.', 'Les contrats, c’est pour les avocats, pas pour les vieux.'), X('Foi o que eu pensei aos vinte. Olha onde eu moro.', 'That’s what I thought at twenty. Look where I live.', 'Eso pensé yo a los veinte. Mira dónde vivo.', 'È quello che pensavo a vent’anni. Guarda dove abito.', 'C’est ce que je pensais à vingt ans. Regarde où j’habite.')]),
    ],
    agente: [
      P(X('Recebi uma ligação hoje. Clube perguntando de você. Calma, ainda não é nada.|Recebi uma ligação hoje. Clube perguntando de você. Calma, ainda não é nada.', 'Got a call today. A club asking about you. Easy, it’s nothing yet.|Got a call today. A club asking about you. Easy, it’s nothing yet.', 'Hoy recibí una llamada. Un club preguntando por ti. Tranquilo, todavía no es nada.|Hoy recibí una llamada. Un club preguntando por ti. Tranquila, todavía no es nada.', 'Oggi ho ricevuto una chiamata. Un club che chiedeva di te. Calma, non è ancora niente.|Oggi ho ricevuto una chiamata. Un club che chiedeva di te. Calma, non è ancora niente.', 'J’ai reçu un appel aujourd’hui. Un club qui demandait après toi. Du calme, ce n’est encore rien.|J’ai reçu un appel aujourd’hui. Un club qui demandait après toi. Du calme, ce n’est encore rien.'),
        [[X('Sério?! Qual clube?', 'Really?! Which club?', '¿En serio?! ¿Qué club?', 'Davvero?! Quale club?', 'Sérieux ?! Quel club ?'), X('Empresário não fala antes da hora. Você treina, eu cuido do resto.', 'An agent doesn’t talk before it’s time. You train, I handle the rest.', 'Un representante no habla antes de tiempo. Tú entrenas, yo me ocupo del resto.', 'Un procuratore non parla prima del tempo. Tu ti alleni, io penso al resto.', 'Un agent ne parle pas avant l’heure. Toi, tu t’entraînes, moi je m’occupe du reste.')],
         [X('Confio no senhor.', 'I trust you.', 'Confío en usted.', 'Mi fido di lei.', 'Je vous fais confiance.'), X('Confia em você primeiro. Eu só leio as letras miúdas.|Confia em você primeiro. Eu só leio as letras miúdas.', 'Trust yourself first. I just read the fine print.|Trust yourself first. I just read the fine print.', 'Confía en ti primero. Yo solo leo la letra chica.|Confía en ti primero. Yo solo leo la letra chica.', 'Fidati prima di te stesso. Io leggo solo le clausole.|Fidati prima di te stessa. Io leggo solo le clausole.', 'Fais-toi confiance d’abord. Moi, je lis juste les petites lignes.|Fais-toi confiance d’abord. Moi, je lis juste les petites lignes.')]],
        [X('Então para de enrolar.', 'Then stop stalling.', 'Entonces deje de dar vueltas.', 'Allora la smetta di girarci intorno.', 'Alors arrêtez de tourner autour du pot.'), X('Quem enrola é empresário ruim. Eu espero a hora certa. É diferente.', 'Bad agents stall. I wait for the right moment. It’s different.', 'El que da vueltas es un mal representante. Yo espero el momento justo. Es distinto.', 'Chi tergiversa è un cattivo procuratore. Io aspetto il momento giusto. È diverso.', 'Celui qui traîne, c’est un mauvais agent. Moi, j’attends le bon moment. C’est différent.')]),
      P(X('Teu técnico me ligou. Disse que você treina direito. Fiquei feliz, mas não fala pra ninguém.', 'Your coach called me. Said you train properly. I was happy, but don’t tell anyone.', 'Tu técnico me llamó. Dijo que entrenas bien. Me puse contento, pero no le digas a nadie.', 'Il tuo allenatore mi ha chiamato. Ha detto che ti alleni come si deve. Mi ha fatto piacere, ma non dirlo a nessuno.', 'Ton entraîneur m’a appelé. Il a dit que tu t’entraînes sérieusement. Ça m’a fait plaisir, mais ne le dis à personne.'),
        [[X('O senhor ficou feliz?', 'You were happy?', '¿Usted se puso contento?', 'Lei era contento?', 'Vous étiez content ?'), X('Fiquei. Velho também fica feliz. Só não sai sorrindo pela escada.', 'I was. Old men get happy too. We just don’t go smiling down the stairs.', 'Sí. Los viejos también se ponen contentos. Solo que no andamos sonriendo por la escalera.', 'Sì. Anche i vecchi sono contenti. Solo che non scendono le scale sorridendo.', 'Oui. Les vieux aussi sont contents. On ne descend juste pas l’escalier en souriant.')],
         [X('Vou continuar assim.', 'I’ll keep it up.', 'Voy a seguir así.', 'Continuerò così.', 'Je vais continuer comme ça.'), X('Continua. Contrato bom é consequência. Nunca é o começo.', 'Keep at it. A good contract is a consequence. Never the starting point.', 'Sigue. Un buen contrato es una consecuencia. Nunca el comienzo.', 'Continua. Un buon contratto è una conseguenza. Mai il punto di partenza.', 'Continue. Un bon contrat, c’est une conséquence. Jamais le point de départ.')]],
        [X('Técnico fala demais.', 'Coaches talk too much.', 'Los técnicos hablan demasiado.', 'Gli allenatori parlano troppo.', 'Les entraîneurs parlent trop.'), X('E jogador ouve de menos. Dá empate.', 'And players listen too little. It’s a draw.', 'Y los jugadores escuchan de menos. Empate.', 'E i giocatori ascoltano troppo poco. Pareggio.', 'Et les joueurs n’écoutent pas assez. Match nul.')]),
    ],
  };
  // o que ele repara no jogador (uma vez por dia, antes das opções)
  const REACAO = {
    ressaca: X('Tá com cara de quem bebeu ontem. Goleiro sente cheiro de ressaca de longe.', 'You look like someone who drank last night. A goalkeeper can smell a hangover from far away.', 'Tienes cara de haber tomado anoche. Un arquero huele la resaca de lejos.', 'Hai la faccia di chi ha bevuto ieri sera. Un portiere sente l’odore dei postumi da lontano.', 'Tu as une tête de lendemain de cuite. Un gardien sent la gueule de bois de loin.'),
    pro: X('Vi teu nome no jornal. Página quatro, pequenininho. Um dia vai ser na capa.', 'I saw your name in the paper. Page four, tiny. Someday it’ll be on the front.', 'Vi tu nombre en el diario. Página cuatro, chiquito. Algún día va a estar en la tapa.', 'Ho visto il tuo nome sul giornale. Pagina quattro, piccolino. Un giorno sarà in prima pagina.', 'J’ai vu ton nom dans le journal. Page quatre, tout petit. Un jour, ce sera en une.'),
    problema: X('Andam falando de você por aí. Cuida do nome. Nome é a única coisa que ninguém te devolve.', 'People are talking about you. Take care of your name. A name is the one thing nobody gives back.', 'Andan hablando de ti por ahí. Cuida tu nombre. El nombre es lo único que nadie te devuelve.', 'La gente parla di te in giro. Cura il tuo nome. Il nome è l’unica cosa che nessuno ti restituisce.', 'On parle de toi par ici. Fais attention à ton nom. Un nom, c’est la seule chose qu’on ne te rend jamais.'),
    namoro: X('Namorando, é? Cuida bem. Eu nunca soube cuidar de nada além de uma bola.|Namorando, é? Cuida bem. Eu nunca soube cuidar de nada além de uma bola.', 'Dating, huh? Take good care. I never knew how to take care of anything but a ball.|Dating, huh? Take good care. I never knew how to take care of anything but a ball.', 'De novio, ¿eh? Cuida bien a esa persona. Yo nunca supe cuidar nada más que una pelota.|De novia, ¿eh? Cuida bien a esa persona. Yo nunca supe cuidar nada más que una pelota.', 'Fidanzato, eh? Abbine cura. Io non ho mai saputo curare niente se non un pallone.|Fidanzata, eh? Abbine cura. Io non ho mai saputo curare niente se non un pallone.', 'Amoureux, hein ? Prends-en soin. Moi, je n’ai jamais su prendre soin que d’un ballon.|Amoureuse, hein ? Prends-en soin. Moi, je n’ai jamais su prendre soin que d’un ballon.'),
  };
  // ---- a CENA DOS 30: O GOLEIRO DA TV (no bar, na mesa dele, de frente para a TV)
  const C30 = {
    a1: X('Senta aqui. Olha isso: pênalti. Olha o pé de apoio do batedor.', 'Sit here. Look at this: penalty. Look at the kicker’s planted foot.', 'Siéntate acá. Mira esto: penal. Mira el pie de apoyo del pateador.', 'Siediti qui. Guarda: rigore. Guarda il piede d’appoggio di chi tira.', 'Assieds-toi là. Regarde : penalty. Regarde le pied d’appui du tireur.'),
    j1: X('O que tem o pé de apoio?', 'What about the planted foot?', '¿Qué tiene el pie de apoyo?', 'Che cos’ha il piede d’appoggio?', 'Qu’est-ce qu’il a, le pied d’appui ?'),
    a2: X('Aponta pro canto. Sempre. Ele vai bater na esquerda do goleiro... e o goleiro vai pular pra direita.', 'It points to the corner. Always. He’ll shoot to the keeper’s left... and the keeper will dive right.', 'Apunta a la esquina. Siempre. Va a patear a la izquierda del arquero... y el arquero se va a tirar a la derecha.', 'Punta all’angolo. Sempre. Tirerà alla sinistra del portiere... e il portiere si butterà a destra.', 'Il pointe vers le côté. Toujours. Il va tirer à gauche du gardien... et le gardien va plonger à droite.'),
    a3: X('Viu? Gol. Dez anos de profissão e o rapaz não aprende a olhar o pé.', 'See? Goal. Ten years in the job and the guy still doesn’t look at the foot.', '¿Viste? Gol. Diez años de profesión y el muchacho no aprende a mirar el pie.', 'Visto? Gol. Dieci anni di mestiere e quello non impara a guardare il piede.', 'Tu vois ? But. Dix ans de métier et le gars n’apprend pas à regarder le pied.'),
    q: X('(Ele fala de goleiro como quem já esteve debaixo das traves.)', '(He talks about goalkeepers like someone who’s been between the posts.)', '(Habla de arqueros como quien ya estuvo bajo los tres palos.)', '(Parla dei portieri come chi è già stato tra i pali.)', '(Il parle des gardiens comme quelqu’un qui a déjà été entre les poteaux.)'),
    o1: X('O senhor fala igual técnico.', 'You talk like a coach.', 'Usted habla como un técnico.', 'Lei parla come un allenatore.', 'Vous parlez comme un entraîneur.'),
    r1: X('Técnico? Deus me livre. Técnico fala. Eu só olho.', 'A coach? God forbid. Coaches talk. I just watch.', '¿Técnico? Dios me libre. El técnico habla. Yo solo miro.', 'Allenatore? Dio me ne scampi. L’allenatore parla. Io guardo e basta.', 'Entraîneur ? Dieu m’en garde. L’entraîneur parle. Moi, je regarde.'),
    o2: X('Me ensina a ler o pé do batedor?', 'Will you teach me to read the kicker’s foot?', '¿Me enseña a leer el pie del pateador?', 'Mi insegna a leggere il piede di chi tira?', 'Vous m’apprenez à lire le pied du tireur ?'),
    r2: X('Ensino nada. Repara. Quem repara aprende sozinho. ...E olha o quadril também. O quadril não mente.', 'I’m not teaching anything. Watch. Whoever watches learns alone. ...And look at the hips too. Hips don’t lie.', 'No enseño nada. Fíjate. El que se fija aprende solo. ...Y mira la cadera también. La cadera no miente.', 'Non insegno niente. Osserva. Chi osserva impara da solo. ...E guarda anche il bacino. Il bacino non mente.', 'Je n’apprends rien. Observe. Celui qui observe apprend tout seul. ...Et regarde les hanches aussi. Les hanches ne mentent pas.'),
    o3: X('Fala muito pra quem só assiste.', 'You talk a lot for someone who only watches.', 'Habla mucho para alguien que solo mira.', 'Parla tanto per uno che guarda e basta.', 'Vous parlez beaucoup pour quelqu’un qui ne fait que regarder.'),
    r3: X('Assistir também cansa. Ainda mais do lado de gente como você.', 'Watching is tiring too. Especially next to people like you.', 'Mirar también cansa. Más al lado de gente como tú.', 'Anche guardare stanca. Soprattutto accanto a gente come te.', 'Regarder aussi, ça fatigue. Surtout à côté de gens comme toi.'),
    fim: X('Agora deixa eu ver o segundo tempo em paz.', 'Now let me watch the second half in peace.', 'Ahora déjame ver el segundo tiempo en paz.', 'Adesso lasciami vedere il secondo tempo in pace.', 'Maintenant, laisse-moi regarder la deuxième mi-temps en paix.'),
    depois: X('Aquele pênalti da TV ainda tá na minha cabeça. Treinou olhar o pé?|Aquele pênalti da TV ainda tá na minha cabeça. Treinou olhar o pé?', 'That penalty on TV is still on my mind. Have you practiced watching the foot?|That penalty on TV is still on my mind. Have you practiced watching the foot?', 'Ese penal de la tele todavía me da vueltas. ¿Practicaste mirar el pie?|Ese penal de la tele todavía me da vueltas. ¿Practicaste mirar el pie?', 'Quel rigore in TV mi gira ancora in testa. Ti sei allenato a guardare il piede?|Quel rigore in TV mi gira ancora in testa. Ti sei allenata a guardare il piede?', 'Ce penalty à la télé me trotte encore dans la tête. Tu t’es entraîné à regarder le pied ?|Ce penalty à la télé me trotte encore dans la tête. Tu t’es entraînée à regarder le pied ?'),
  };
  // ---- o CONVITE dos 60 (na conversa seguinte, onde for)
  const C60 = {
    a1: X('Escuta. Tenho um café que presta e uma TV maior que a do Jairo. Passa lá em casa. Apartamento 21.', 'Listen. I’ve got decent coffee and a TV bigger than Jairo’s. Come by my place. Apartment 21.', 'Escucha. Tengo un café que vale la pena y una tele más grande que la de Jairo. Pasa por casa. Departamento 21.', 'Senti. Ho un caffè come si deve e una TV più grande di quella di Jairo. Passa da me. Appartamento 21.', 'Écoute. J’ai un café qui vaut le coup et une télé plus grande que celle de Jairo. Passe chez moi. Appartement 21.'),
    a2: X('Toca o interfone lá embaixo, no portão. Se eu não atender, tô no bar ou dormindo.', 'Ring the intercom downstairs, at the gate. If I don’t answer, I’m at the bar or asleep.', 'Toca el portero abajo, en la puerta. Si no atiendo, estoy en el bar o durmiendo.', 'Suona il citofono giù, al cancello. Se non rispondo, sono al bar o dormo.', 'Sonne à l’interphone en bas, au portail. Si je ne réponds pas, je suis au bar ou je dors.'),
    o1: X('Vou sim, Seu Alcimar!', 'I’ll be there, Mr. Alcimar!', '¡Voy seguro, don Alcimar!', 'Verrò di sicuro, signor Alcimar!', 'Je viendrai, M. Alcimar !'),
    r1: X('Não repara a bagunça. E não mexe na estante.', 'Don’t mind the mess. And don’t touch the shelf.', 'No mires el desorden. Y no toques la estantería.', 'Non badare al disordine. E non toccare lo scaffale.', 'Ne fais pas attention au désordre. Et ne touche pas à l’étagère.'),
    o2: X('O senhor me convidando? Milagre!', 'You, inviting me? It’s a miracle!', '¿Usted invitándome? ¡Un milagro!', 'Lei che mi invita? Un miracolo!', 'Vous, m’inviter ? Un miracle !'),
    r2: X('Milagre é eu ainda estar vivo fumando desse jeito. Aparece.', 'The miracle is me still being alive, smoking like this. Come by.', 'El milagro es que siga vivo fumando así. Aparécete.', 'Il miracolo è che sono ancora vivo fumando così. Fatti vedere.', 'Le miracle, c’est que je sois encore en vie en fumant comme ça. Passe.'),
    o3: X('Café de velho? Passo.', 'Old man coffee? I’ll pass.', '¿Café de viejo? Paso.', 'Caffè da vecchi? Passo.', 'Du café de vieux ? Je passe.'),
    r3: X('Passa mesmo. Passa longe. ...Mas o convite continua, que eu não sou de voltar atrás.', 'Pass, then. Pass far away. ...But the invite stands, I don’t take things back.', 'Pasa nomás. Pasa lejos. ...Pero la invitación sigue, que yo no me echo atrás.', 'Passa pure. Passa lontano. ...Ma l’invito resta, io non mi rimangio le cose.', 'Passe, alors. Passe loin. ...Mais l’invitation tient, je ne reviens pas sur ma parole.'),
    lembra: X('E aí, vai subir lá em casa ou não? É só tocar o 21.', 'So, are you coming up to my place or not? Just ring 21.', '¿Y? ¿Vas a subir a casa o no? Solo toca el 21.', 'Allora, sali da me o no? Basta suonare il 21.', 'Alors, tu montes chez moi ou pas ? Sonne juste au 21.'),
  };
  // ---- a REVELAÇÃO (a 1ª visita ao apartamento 21): os troféus
  const REV = {
    j1: X('Seu Alcimar... isso aqui é troféu do Brasileirão?!', 'Mr. Alcimar... is that a national league trophy?!', 'Don Alcimar... ¿esto es un trofeo del Brasileirão?!', 'Signor Alcimar... questo è un trofeo del campionato brasiliano?!', 'M. Alcimar... c’est un trophée du championnat brésilien, ça ?!'),
    a1: X('Era. Hoje é peso de papel.', 'It was. Today it’s a paperweight.', 'Era. Hoy es pisapapeles.', 'Lo era. Oggi è un fermacarte.', 'C’en était un. Aujourd’hui, c’est un presse-papiers.'),
    j2: X('"Gato Seco fecha o gol"... Esse Gato Seco é o senhor?!', '“Gato Seco shuts the door”... Is that Gato Seco you?!', '"Gato Seco cierra el arco"... ¿Ese Gato Seco es usted?!', '«Gato Seco chiude la porta»... Quel Gato Seco è lei?!', '« Gato Seco ferme la cage »... Ce Gato Seco, c’est vous ?!'),
    a2: X('Gato Seco. Magro desse jeito, e voava. Os repórteres achavam engraçado.', 'Gato Seco. Skinny as I was, and I could fly. The reporters thought it was funny.', 'Gato Seco. Flaco así, y volaba. A los periodistas les parecía gracioso.', 'Gato Seco. Magro così, e volavo. I giornalisti lo trovavano divertente.', 'Gato Seco. Maigre comme ça, et je volais. Les journalistes trouvaient ça drôle.'),
    a3: X('Doze anos no Glorioso da Estrela. Dois Brasileiros, uma Copa do Brasil. Camisa 1.', 'Twelve years at Glorioso da Estrela. Two national titles, one Brazil Cup. Number 1 shirt.', 'Doce años en el Glorioso da Estrela. Dos Brasileiros, una Copa de Brasil. Camiseta 1.', 'Dodici anni al Glorioso da Estrela. Due campionati, una Coppa del Brasile. Maglia numero 1.', 'Douze ans au Glorioso da Estrela. Deux championnats, une Coupe du Brésil. Maillot numéro 1.'),
    q: X('(Ele olha para a camisa emoldurada como quem olha para um parente.)', '(He looks at the framed shirt the way you’d look at a relative.)', '(Mira la camiseta enmarcada como quien mira a un pariente.)', '(Guarda la maglia incorniciata come si guarda un parente.)', '(Il regarde le maillot encadré comme on regarde un parent.)'),
    o1: X('Por que o senhor nunca contou?', 'Why did you never tell me?', '¿Por qué nunca lo contó?', 'Perché non l’ha mai detto?', 'Pourquoi vous ne l’avez jamais dit ?'),
    r1: X('Contar o quê? Que eu fui alguém? Todo velho desse prédio foi alguém.', 'Tell what? That I used to be somebody? Every old man in this building used to be somebody.', '¿Contar qué? ¿Que fui alguien? Todos los viejos de este edificio fueron alguien.', 'Dire cosa? Che ero qualcuno? Tutti i vecchi di questo palazzo erano qualcuno.', 'Dire quoi ? Que j’étais quelqu’un ? Tous les vieux de cet immeuble ont été quelqu’un.'),
    o2: X('O senhor assina uma luva pra mim?', 'Will you sign a glove for me?', '¿Me firma un guante?', 'Mi firma un guanto?', 'Vous me signez un gant ?'),
    r2: X('Assino. Mas luva assinada não defende nada. Quem defende é quem treina.', 'I will. But a signed glove doesn’t save anything. Whoever trains is the one who saves.', 'Firmo. Pero un guante firmado no ataja nada. Ataja el que entrena.', 'La firmo. Ma un guanto firmato non para niente. Para chi si allena.', 'Je signe. Mais un gant signé n’arrête rien. Celui qui arrête, c’est celui qui s’entraîne.'),
    o3: X('Tá, mas hoje o senhor é só um velho fumando na escada.', 'Sure, but today you’re just an old man smoking on the stairs.', 'Ya, pero hoy usted es solo un viejo fumando en la escalera.', 'Va bene, ma oggi lei è solo un vecchio che fuma sulle scale.', 'D’accord, mais aujourd’hui vous n’êtes qu’un vieux qui fume dans l’escalier.'),
    r3: X('Sou. E você ainda não é nem isso.', 'I am. And you’re not even that yet.', 'Lo soy. Y tú todavía no eres ni eso.', 'Lo sono. E tu non sei ancora nemmeno questo.', 'Je le suis. Et toi, tu n’es même pas encore ça.'),
    a4: X('O ombro foi embora aos trinta e três. O dinheiro foi junto, com o meu empresário. Nunca mais vi nenhum dos dois.', 'My shoulder gave out at thirty-three. The money went with it, along with my agent. Never saw either again.', 'El hombro se fue a los treinta y tres. La plata se fue con él, junto con mi representante. Nunca más vi a ninguno de los dos.', 'La spalla se n’è andata a trentatré anni. I soldi pure, insieme al mio procuratore. Non ho più rivisto nessuno dei due.', 'Mon épaule m’a lâché à trente-trois ans. L’argent est parti avec, et mon agent aussi. Je n’ai jamais revu ni l’un ni l’autre.'),
    a5: X('Não casei, não tive filho. O futebol era ciumento. Quando ele foi embora, sobrou esse apartamento.', 'Never married, never had kids. Football was jealous. When it left, this apartment was what remained.', 'No me casé, no tuve hijos. El fútbol era celoso. Cuando se fue, quedó este departamento.', 'Non mi sono sposato, niente figli. Il calcio era geloso. Quando se n’è andato, è rimasto questo appartamento.', 'Je ne me suis pas marié, pas d’enfants. Le football était jaloux. Quand il est parti, il est resté cet appartement.'),
    a6: X('Mas chega de velharia. Senta. O café tá passado.', 'But enough old stuff. Sit down. The coffee’s ready.', 'Pero basta de antigüedades. Siéntate. El café está listo.', 'Ma basta con le anticaglie. Siediti. Il caffè è pronto.', 'Mais assez de vieilleries. Assieds-toi. Le café est prêt.'),
    depois: X('Não conta pro prédio inteiro, viu? Aqui eu sou só o vizinho do 21. Gosto assim.', 'Don’t tell the whole building, okay? Here I’m just the neighbor from 21. I like it that way.', 'No se lo cuentes a todo el edificio, ¿eh? Acá soy solo el vecino del 21. Me gusta así.', 'Non dirlo a tutto il palazzo, eh? Qui sono solo il vicino del 21. Mi piace così.', 'Ne le dis pas à tout l’immeuble, hein ? Ici, je suis juste le voisin du 21. J’aime bien ça.'),
  };
  // ---- os 100: o AGENTE
  const AG = {
    dica1: X('Você tá jogando bem. E quem joga bem atrai urubu: empresário, contrato com letra miúda...', 'You’re playing well. And playing well attracts vultures: agents, contracts with fine print...', 'Estás jugando bien. Y el que juega bien atrae buitres: representantes, contratos con letra chica...', 'Stai giocando bene. E chi gioca bene attira avvoltoi: procuratori, contratti con le clausole...', 'Tu joues bien. Et quand on joue bien, on attire les vautours : agents, contrats pleins de petites lignes...'),
    dica2: X('Se um dia precisar de alguém pra ler contrato por você, sabe onde eu moro.', 'If you ever need someone to read a contract for you, you know where I live.', 'Si algún día necesitas a alguien que lea un contrato por ti, sabes dónde vivo.', 'Se un giorno ti serve qualcuno che legga un contratto per te, sai dove abito.', 'Si un jour tu as besoin de quelqu’un pour lire un contrat à ta place, tu sais où j’habite.'),
    semClube: X('Agente de quem? Você nem tem clube ainda. Assina com alguém e me chama.', 'Agent for whom? You don’t even have a club yet. Sign with someone and call me.', '¿Agente de quién? Ni siquiera tienes club todavía. Firma con alguien y me llamas.', 'Agente di chi? Non hai ancora nemmeno una squadra. Firma con qualcuno e chiamami.', 'Agent de qui ? Tu n’as même pas encore de club. Signe quelque part et appelle-moi.'),
    a1: X('Eu jurei que nunca mais ia mexer com isso. Mas eu também jurei parar de fumar.', 'I swore I’d never touch this again. But I also swore I’d quit smoking.', 'Juré que nunca más me iba a meter en esto. Pero también juré dejar de fumar.', 'Avevo giurato che non ci avrei più messo le mani. Ma avevo anche giurato di smettere di fumare.', 'J’avais juré de ne plus jamais toucher à ça. Mais j’avais aussi juré d’arrêter de fumer.'),
    outro: X('E esse {0} que você contratou? Pode deixar comigo. Eu ligo pra ele.', 'And this {0} you hired? Leave it to me. I’ll call him.', '¿Y ese {0} que contrataste? Déjalo en mis manos. Yo lo llamo.', 'E questo {0} che hai ingaggiato? Lascia fare a me. Lo chiamo io.', 'Et ce {0} que tu as engagé ? Laisse-moi faire. Je l’appelle.'),
    a2: X('Dez por cento das luvas de cada contrato. Nem um centavo de mensalidade. E eu leio tudo, até o rodapé.', 'Ten percent of the signing bonus on every contract. Not a cent in monthly fees. And I read everything, down to the footnotes.', 'Diez por ciento de la prima de cada contrato. Ni un centavo de mensualidad. Y leo todo, hasta el pie de página.', 'Il dieci per cento del premio alla firma di ogni contratto. Nemmeno un centesimo al mese. E leggo tutto, fino alle note a piè di pagina.', 'Dix pour cent de la prime à la signature de chaque contrat. Pas un centime par mois. Et je lis tout, jusqu’aux notes de bas de page.'),
    a3: X('Em troca: você treina, dorme cedo e não assina nada sem me mostrar.', 'In return: you train, go to bed early and don’t sign anything without showing me.', 'A cambio: entrenas, te acuestas temprano y no firmas nada sin mostrármelo.', 'In cambio: ti alleni, vai a letto presto e non firmi niente senza farmelo vedere.', 'En échange : tu t’entraînes, tu te couches tôt et tu ne signes rien sans me le montrer.'),
    o1: X('Fechado, Seu Alcimar!', 'Deal, Mr. Alcimar!', '¡Trato hecho, don Alcimar!', 'Affare fatto, signor Alcimar!', 'Marché conclu, M. Alcimar !'),
    r1: X('Então tá. A partir de hoje, quem quiser falar com você fala comigo primeiro.', 'Alright then. From today on, anyone who wants to talk to you talks to me first.', 'Entonces está. Desde hoy, el que quiera hablar contigo habla conmigo primero.', 'Va bene. Da oggi, chi vuole parlare con te parla prima con me.', 'Bon. À partir d’aujourd’hui, celui qui veut te parler me parle d’abord.'),
    o2: X('Vou pensar.', 'I’ll think about it.', 'Lo voy a pensar.', 'Ci penso.', 'Je vais réfléchir.'),
    r2: X('Pensa. Mas pensa rápido: a janela de transferências não espera ninguém.', 'Think. But think fast: the transfer window waits for no one.', 'Piénsalo. Pero rápido: el mercado de pases no espera a nadie.', 'Pensaci. Ma in fretta: la finestra di mercato non aspetta nessuno.', 'Réfléchis. Mais vite : le mercato n’attend personne.'),
    o3: X('Dez por cento? Tá caro.', 'Ten percent? That’s expensive.', '¿Diez por ciento? Es caro.', 'Il dieci per cento? È caro.', 'Dix pour cent ? C’est cher.'),
    r3: X('Caro é empresário que leva tudo e some. Disso eu entendo.', 'What’s expensive is an agent who takes everything and disappears. I know about that.', 'Caro es el representante que se lleva todo y desaparece. De eso sé.', 'Caro è il procuratore che si prende tutto e sparisce. Di questo me ne intendo.', 'Ce qui est cher, c’est l’agent qui prend tout et disparaît. Ça, je connais.'),
    msgAssinou: X('Vi que você assinou. Agora sim: quer que eu cuide dos seus contratos? Passa aqui e a gente conversa.', 'I saw you signed. Now we’re talking: want me to handle your contracts? Come by and we’ll talk.', 'Vi que firmaste. Ahora sí: ¿quieres que me ocupe de tus contratos? Pasa por acá y hablamos.', 'Ho visto che hai firmato. Adesso sì: vuoi che mi occupi dei tuoi contratti? Passa da me e ne parliamo.', 'J’ai vu que tu as signé. Là, oui : tu veux que je m’occupe de tes contrats ? Passe me voir et on en parle.'),
    larga: X('Não dá pra cuidar da carreira de quem não me respeita. Procura outro empresário.', 'I can’t look after the career of someone who doesn’t respect me. Find another agent.', 'No puedo cuidar la carrera de quien no me respeta. Búscate otro representante.', 'Non posso curare la carriera di chi non mi rispetta. Trovati un altro procuratore.', 'Je ne peux pas m’occuper de la carrière de quelqu’un qui ne me respecte pas. Trouve-toi un autre agent.'),
    janela: X('A janela abriu. Já liguei pra uns clubes. Em dois dias as propostas chegam. E não assina nada sem me mostrar.', 'The window is open. I’ve already called a few clubs. Offers arrive in two days. And don’t sign anything without showing me.', 'Abrió el mercado de pases. Ya llamé a unos clubes. En dos días llegan las ofertas. Y no firmes nada sin mostrármelo.', 'Il mercato è aperto. Ho già chiamato qualche club. Tra due giorni arrivano le offerte. E non firmare niente senza farmelo vedere.', 'Le mercato est ouvert. J’ai déjà appelé quelques clubs. Les offres arrivent dans deux jours. Et tu ne signes rien sans me montrer.'),
    comissao: X('Assinado. Meus dez por cento: {0} fakes. O resto é teu. Bom contrato.', 'Signed. My ten percent: {0} fakes. The rest is yours. Good contract.', 'Firmado. Mi diez por ciento: {0} fakes. El resto es tuyo. Buen contrato.', 'Firmato. Il mio dieci per cento: {0} fakes. Il resto è tuo. Buon contratto.', 'Signé. Mes dix pour cent : {0} fakes. Le reste est à toi. Bon contrat.'),
    // a opinião dele em cada proposta (serieb.js, na tela das propostas)
    opMelhor: X('Seu Alcimar: "Esse é o passo certo. Clube maior e salário melhor. Assina."', 'Mr. Alcimar: “This is the right step. Bigger club, better pay. Sign it.”', 'Don Alcimar: "Este es el paso correcto. Club más grande y mejor sueldo. Firma."', 'Signor Alcimar: «Questo è il passo giusto. Club più grande e stipendio migliore. Firma.»', 'M. Alcimar : « C’est le bon pas. Club plus grand, meilleur salaire. Signe. »'),
    opRenova: X('Seu Alcimar: "Renovar é bom se o técnico confia em você. Pensa no banco antes do dinheiro."', 'Mr. Alcimar: “Renewing is good if the coach trusts you. Think about the bench before the money.”', 'Don Alcimar: "Renovar está bien si el técnico confía en ti. Piensa en el banco antes que en la plata."', 'Signor Alcimar: «Rinnovare va bene se l’allenatore si fida di te. Pensa alla panchina prima dei soldi.»', 'M. Alcimar : « Prolonger, c’est bien si l’entraîneur te fait confiance. Pense au banc avant l’argent. »'),
    opMenor: X('Seu Alcimar: "Clube menor que o seu. Só vale se você quer jogar mais. O dinheiro não compensa."', 'Mr. Alcimar: “A smaller club than yours. Only worth it if you want more playing time. The money isn’t worth it.”', 'Don Alcimar: "Club más chico que el tuyo. Solo vale si quieres jugar más. La plata no compensa."', 'Signor Alcimar: «Club più piccolo del tuo. Vale solo se vuoi giocare di più. I soldi non bastano.»', 'M. Alcimar : « Un club plus petit que le tien. Ça ne vaut le coup que pour jouer plus. L’argent ne suit pas. »'),
    opIgual: X('Seu Alcimar: "Proposta honesta. Nem boa, nem ruim. Depende do que você quer."', 'Mr. Alcimar: “An honest offer. Neither good nor bad. Depends on what you want.”', 'Don Alcimar: "Oferta honesta. Ni buena ni mala. Depende de lo que quieras."', 'Signor Alcimar: «Offerta onesta. Né buona né cattiva. Dipende da cosa vuoi.»', 'M. Alcimar : « Offre honnête. Ni bonne ni mauvaise. Ça dépend de ce que tu veux. »'),
  };
  const CHEGA = X('Já falei demais por hoje. Amanhã tem mais.', 'I’ve talked too much for today. More tomorrow.', 'Ya hablé demasiado por hoy. Mañana hay más.', 'Ho già parlato troppo per oggi. Domani ce n’è ancora.', 'J’ai trop parlé pour aujourd’hui. La suite demain.');

  // ================================================================ A AGENDA (pura: a cidade, o prédio e o casas.js usam a mesma)
  //   [onde, até que horas]: 'casa' (no apartamento) | 'escada' (fumando na escada, na frente da porta 21) | 'praca' | 'bar'.
  //   As caminhadas (casa e praça, casa e bar) entram na cidade, com a duração de verdade da rota (estado(), lá embaixo).
  const dsDe = (dia) => ((((dia || 1) - 1) % 7) + 7) % 7;                // 0 = segunda ... 6 = domingo (o mesmo do cidade.js)
  const MANHA = [['casa', 6.5], ['escada', 7.15]];
  const AGENDA = [
    MANHA.concat([['casa', 21.0], ['escada', 21.35], ['casa', 24]]),                                          // segunda: a TV de casa
    MANHA.concat([['casa', 8.0], ['praca', 11.0], ['casa', 21.0], ['escada', 21.35], ['casa', 24]]),           // terça: o jornal na praça
    MANHA.concat([['casa', 19.7], ['bar', 23.2], ['casa', 24]]),                                               // quarta: o jogo no Jairo
    MANHA.concat([['casa', 8.0], ['praca', 11.0], ['casa', 19.7], ['bar', 23.2], ['casa', 24]]),               // quinta
    MANHA.concat([['casa', 19.7], ['bar', 23.6], ['casa', 24]]),                                               // sexta
    MANHA.concat([['casa', 8.0], ['praca', 11.0], ['casa', 19.2], ['bar', 23.9], ['casa', 24]]),               // sábado
    MANHA.concat([['casa', 16.2], ['bar', 20.4], ['casa', 22.0], ['escada', 22.3], ['casa', 24]]),             // domingo: o futebol da tarde
  ];
  const agendaDe = (dia) => AGENDA[dsDe(dia)];
  // sem as caminhadas: onde ele "está" pela agenda (o prédio usa isto; a escada não tem caminhada)
  function ondePela(dia, h) { const L = agendaDe(dia); for (const [o, ate] of L) if (h < ate) return o; return 'casa'; }
  const naEscada = (dia, h) => ondePela(dia, h) === 'escada';
  // a rotina dentro do apartamento (casas.js; só vale com ele em casa): [até, canto]
  const ROT_CASA = [[6.5, 'cama'], [7.9, 'cafe'], [9.6, 'jornal'], [10.8, 'estante'], [11.7, 'cozinha'], [12.5, 'mesa'], [14.2, 'cochilo'], [18.0, 'tv'], [18.8, 'janela'], [19.5, 'janta'], [22.9, 'tv'], [24, 'cama']];
  const cantoCasa = (h) => { for (const [ate, at] of ROT_CASA) if (h < ate) return at; return 'cama'; };

  // ================================================================ A CONVERSA (a mesma na cidade e no prédio: o "io" traz o que cada lado sabe fazer)
  //   io = { fala(quem, txt), escolha(q, ops), tt(k), T2(k, v), AL(), salvar(), amz(), somar(n), papo(), recusa(), grossa(linha, reacao),
  //          abertura(), dia(), hora(), fem(), dia1(), comeuValdemar(), jogador(), contratado(), empresarioAtual(), contratarAgente(),
  //          missao(txt), nomeado(), cena?(k), sentido? }
  const fase = (AL) => (AL.agente ? 'agente' : AL.cena60 ? 'depois' : 'antes');
  async function apresentacao(io) {
    const AL = io.AL(), d1 = io.dia1(); AL.dia1 = d1;
    if (d1.grosso) {
      await io.fala('alcimar', io.tt(AP.grosso));
      const ops = [io.tt(AP.oDesc), io.tt(AP.oIgn), io.tt(AP.oGrossa)];
      const r = await io.escolha(io.tt(AP.grosso), ops);
      if (r === 2) await io.grossa(ops[2], io.tt(AP.rGrossa));
      else { await io.fala('jog', ops[r]); await io.fala('alcimar', io.tt(r === 0 ? AP.rDesc : AP.rIgn)); if (r === 0) { AL.desculpa = io.dia(); io.somar(4); } }
    } else if (d1.fora) await io.fala('alcimar', io.tt(AP.fora));
    else if (d1.cigarro) await io.fala('alcimar', io.tt(AP.cigarro));
    else await io.fala('alcimar', io.tt(AP.normal));
    if (d1.comer) await io.fala('alcimar', io.tt(io.comeuValdemar() ? AP.comeu : AP.naoComeu));
    await io.fala('alcimar', io.tt(AP.nome));
    await io.fala('jog', io.tt(AP.jog));
    AL.oi = io.dia(); io.nomeado();
    await io.fala('alcimar', io.tt(AP.nome2));
    io.papo(); io.salvar();
  }
  async function convite(io) {
    const AL = io.AL();
    await io.fala('alcimar', io.tt(C60.a1));
    const ops = [io.tt(C60.o1), io.tt(C60.o2), io.tt(C60.o3)];
    const r = await io.escolha(io.tt(C60.a2), ops);
    if (r === 2) await io.grossa(ops[2], io.tt(C60.r3));
    else { await io.fala('jog', ops[r]); await io.fala('alcimar', io.tt(r === 0 ? C60.r1 : C60.r2)); io.somar(2); }
    AL.convite60 = io.dia(); io.missao(io.tt(TX.missao60)); io.salvar();
  }
  async function pedirAgente(io) {
    const AL = io.AL();
    if (!io.contratado()) { await io.fala('alcimar', io.tt(AG.semClube)); AL.pediuAgente = io.dia(); io.salvar(); return; }
    await io.fala('alcimar', io.tt(AG.a1));
    const outro = io.empresarioAtual(); if (outro) await io.fala('alcimar', io.T2(AG.outro, outro));
    await io.fala('alcimar', io.tt(AG.a2));
    const ops = [io.tt(AG.o1), io.tt(AG.o2), io.tt(AG.o3)];
    const r = await io.escolha(io.tt(AG.a3), ops);
    if (r === 2) { await io.grossa(ops[2], io.tt(AG.r3)); io.salvar(); return; }
    await io.fala('jog', ops[r]);
    if (r === 0) { AL.agente = io.dia(); io.contratarAgente(); try { Mariposa.mostrar('historia'); } catch (er) { /* sem o aviso */ } await io.fala('alcimar', io.tt(AG.r1)); io.somar(3); }
    else await io.fala('alcimar', io.tt(AG.r2));
    io.salvar();
  }
  // a fala do lugar (a 1ª do dia em cada um) e o que ele repara no jogador (uma vez por dia)
  function falaDoLugar(io, ctx) {
    const AL = io.AL(), h = io.hora(), rev = !!AL.cena60;
    if (ctx === 'escada') return h >= 19 ? OI.escadaNoite : rev ? OI.escadaD : OI.escada;
    if (ctx === 'rua') return io.sentido === 'volta' ? OI.ruaVolta : OI.ruaIda;
    if (ctx === 'praca') return OI.praca;
    if (ctx === 'bar') return rev ? OI.barD : OI.bar;
    return null;
  }
  function reacao(io) {
    const AL = io.AL(), hoje = io.dia(); if (AL.reacDia === hoje) return null;
    const J = io.jogador(); let k = null;
    if (J.ressaca) k = 'ressaca';
    else if (J.namoro && AL.viuNamoro !== J.namoro) { k = 'namoro'; AL.viuNamoro = J.namoro; }
    else if (J.problema && (AL.avisouProb | 0) + 7 <= hoje) { k = 'problema'; AL.avisouProb = hoje; }
    else if (J.pro && (AL.viuPro | 0) + 10 <= hoje) { k = 'pro'; AL.viuPro = hoje; }
    if (!k) return null;
    AL.reacDia = hoje; return REACAO[k];
  }
  async function papo(io) {
    const AL = io.AL(), f = fase(AL), us = AL.papo || (AL.papo = {});
    if (await io.recusa()) return;
    let L = f === 'agente' ? PAPOS.agente.concat(PAPOS.depois) : PAPOS[f]; const Gk = souGoleiro() && window.GoleiroVida ? window.GoleiroVida.ALCIMAR[f === 'antes' ? 'antes' : 'depois'] : null; if (Gk) L = L.flatMap((x, i) => (Gk[i] ? [Gk[i], x] : [x]));   // (8.14.0) com quem joga no gol, ele alterna os papos de goleiro com os de sempre
    const i = (us[f] | 0) % L.length; us[f] = (us[f] | 0) + 1;
    const Q = L[i];
    await io.fala('alcimar', io.tt(Q.p));
    const r = await io.escolha(io.tt(Q.p), Q.ops.map((q) => io.tt(q[0])).concat([io.tt(Q.c[0])]));
    if (r === Q.ops.length) { await io.grossa(io.tt(Q.c[0]), io.tt(Q.c[1])); return; }
    const R = Q.ops[r] || Q.ops[0]; await io.fala('jog', io.tt(R[0])); await io.fala('alcimar', io.tt(R[1]));
    io.papo();
  }
  // a conversa inteira. ctx: 'escada' | 'rua' | 'praca' | 'bar' | 'casa'
  async function conversa(io, ctx) {
    const AL = io.AL(), hoje = io.dia();
    const est = await io.abertura(); if (est === 'corte') return;
    if (!AL.oi) { await apresentacao(io); return; }
    const v = io.amz();
    // os eventos (um por conversa)
    if (ctx === 'bar' && !AL.cena30 && !AL.cena60 && v >= 30 && io.cena) { await io.cena('c30'); return; }
    if (!AL.convite60 && v >= 60) { await convite(io); return; }
    let falou = false;
    if (AL.cena30 && !AL.c30Dito && !AL.cena60) { AL.c30Dito = hoje; await io.fala('alcimar', io.tt(C30.depois)); falou = true; }
    else if (AL.cena60 && !AL.revDito && ctx !== 'casa') { AL.revDito = hoje; await io.fala('alcimar', io.tt(REV.depois)); falou = true; }
    else if (AL.convite60 && !AL.cena60 && AL.lembrou !== hoje) { AL.lembrou = hoje; await io.fala('alcimar', io.tt(C60.lembra)); falou = true; }
    else if (AL.cena60 && !AL.agente && v >= 100 && !AL.dicaAgente) { AL.dicaAgente = hoje; await io.fala('alcimar', io.tt(AG.dica1)); await io.fala('alcimar', io.tt(AG.dica2)); falou = true; }
    if (!falou && est !== 'neg') {
      const re = reacao(io);
      if (re) await io.fala('alcimar', io.tt(re));
      else {
        const L = falaDoLugar(io, ctx), vis = AL.oiDia || (AL.oiDia = {}), k = hoje + ':' + ctx;
        for (const q of Object.keys(vis)) if (!q.startsWith(hoje + ':')) delete vis[q];
        if (L && !vis[k]) { vis[k] = 1; await io.fala('alcimar', io.tt(pk(L))); }
      }
    }
    const ops = [['papo', T(TX.conversar)]];
    if (AL.cena60 && !AL.agente && v >= 100) ops.push(['agente', T(TX.agente)]);
    if (io.extra) io.extra(ops);                                         // (8.11.0) chamar para o terreiro e o presente de Natal (só na cidade)
    ops.push(['tchau', T(TX.tchau)]);
    const r = await io.escolha(io.tt(TX.oQue), ops.map((q) => q[1]));
    const o = (ops[r] || [])[0];
    if (o === 'papo') await papo(io);
    else if (o === 'agente') await pedirAgente(io); else if (io.extraFaz && o) await io.extraFaz(o);
    io.salvar();
  }
  // o que o dia 1 deixou (fase2.js: historia.fase2.vizinho; a grosseria só fica salva a partir da 7.6.23: antes, a amizade negativa conta)
  function dia1De(f2, amz) {
    const z = (f2 && f2.vizinho) || {};
    return { grosso: !!z.grosso || (z.grosso == null && amz < 0), cigarro: !!z.pediuCigarro, fora: !!z.mandouFumarFora, comer: !!z.perguntouComer };
  }

  // ================================================================ NA CIDADE
  const VEL = 1.7;                                                       // anda devagar (o joelho do goleiro)
  function criar(api) {
    const S = api.S, fala = api.fala;
    const M = { A: null, cena: false, rotas: {}, eCache: null, tAg: 0, tCasa: 0, erro: false, sentido: 'ida', jornal: null };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const hora = () => dd().hora;
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const fx = (s) => { if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s; };
    const tt = (k) => fx(T(k)).split('{0}').join(api.nomeJog());
    const AL = () => { const d = dd(); return d.alcimar || (d.alcimar = { oi: 0, papo: {} }); };
    const amz = () => api.Amizade.valor('vizinho');
    const nomeV = () => (AL().oi ? T(TX.nome) : T(TX.vizinho));
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.alcimar = { A, nome: nomeV(), voz: 4 }; }
    const gravar = () => api.gravar(dd().ponto || 'chegada');
    const cam = (c) => api.camCena(c);
    const H = () => { try { const h = api.historia; return typeof h === 'function' ? h() : h; } catch (e) { return null; } };
    // a aparência (a mesma da escada: fase2.js) e as roupas: [modelo, cores]
    const EC = () => (typeof ESTILOS_CABELO !== 'undefined' ? ESTILOS_CABELO : []), EB = () => (typeof ESTILOS_BARBA !== 'undefined' ? ESTILOS_BARBA : []);
    const acha = (L, n, d0) => { const i = L.findIndex((x) => x.nome === n); return i >= 0 ? i : d0; };
    function apAlcimar() { return { pele: '#c9926b', cabelo: '#9a9a9a', estilo: acha(EC(), 'Ralo', 2), rosto: 0, labio: 3, corBarba: '#9a9a9a', barba: acha(EB(), 'Por fazer', 1) }; }
    const ROUPAS = { rua: [6, ['#d9d4c4', '#4a5568', '#d9d4c4', '#d9d4c4']], casa: [0, ['#e8e2d0', '#5a5f66', '#e8e2d0', '#e8e2d0']], dorme: [9, ['#9aa8b8', '#6a7a8a', '#d8e0e8', '#d8e0e8']] };
    const EXTRA = { cabecao: 1.22 };

    // ---------------------------------------------------------------- os lugares e as rotas de verdade
    const SPAWN = api.SPAWN || { x: -78.8, z: -4.65 };
    const PORTA_BAR = () => api.PORTA_BAR_V || { x: -100.2, z: 8.6 };
    function bancoPraca() {                                               // um banco da praça (não o do seu Valdemar, nem o do domingo do Toninho)
      if (M.banco !== undefined) return M.banco;
      const C = api.PRACA_C || { x: 24, z: -14 }, BS = S().bancos || [], L = BS.filter((b, i) => i !== 1 && i !== 2 && b.lugares && b.lugares.length && !(Math.abs(b.x - 23.8) < 0.3 && Math.abs(b.z + 14.6) < 0.3));   // os bancos 1 e 2 são dos casais que conversam (cidade.js)
      L.sort((a, b) => Math.hypot(a.x - C.x, a.z - C.z) - Math.hypot(b.x - C.x, b.z - C.z));
      const B = L[0] || null; M.bancoB = B; M.banco = B ? B.lugares[0] : null; return M.banco;
    }
    function lugar(id) {
      if (id === 'casa') return { x: SPAWN.x, z: SPAWN.z + 1.0, dentro: { x: SPAWN.x, z: SPAWN.z - 1.0 } };
      if (id === 'bar') { const P = PORTA_BAR(); return { x: P.x, z: 8.1, dentro: { x: P.x, z: 10.8 }, porta: 'bar' }; }
      if (id === 'praca') { const a = bancoPraca(); if (!a) return null; const fx0 = Math.cos(a.yaw || 0), fz0 = -Math.sin(a.yaw || 0); return { x: a.x + fx0 * 0.7, z: a.z + fz0 * 0.7, a }; }
      return null;
    }
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k]) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b); if (!A0 || !B0 || !S().rede) return null;
      let pts = []; if (A0.dentro) pts.push(A0.dentro); pts.push({ x: A0.x, z: A0.z });
      const at = atalho({ x: A0.x, z: A0.z }, { x: B0.x, z: B0.z });          // reto, em L ou pela grade da cidade (a rede de gente dá uma volta enorme)
      if (at) pts = pts.concat(at);
      else try { pts = pts.concat(api.rotaGente(A0.x, A0.z, B0.x, B0.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
      pts.push({ x: B0.x, z: B0.z }); if (B0.dentro) pts.push(B0.dentro);
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL));
    }
    // um trecho reto sem parede, cerca nem lago no meio (com folga) · o atalho: reto, em L ou pela grade (o mesmo do valdemar.js)
    const colCidade = () => { const s = S(); return s.fora ? s.fora.col : s.col; };
    function segLivre(a, b) {
      const L = colCidade() || [], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5));
      for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; for (const c of L) if (x > c.x0 - 0.45 && x < c.x1 + 0.45 && z > c.z0 - 0.45 && z < c.z1 + 0.45) return false; if (api.dentroLago && api.dentroLago(x, z, 1.2)) return false; }
      return true;
    }
    function grade() {
      if (M.grade) return M.grade;
      const X0 = -120, Z0 = -76, W = 240, Hh = 152, b = new Uint8Array(W * Hh);
      for (const c of colCidade() || []) for (let i = Math.max(0, Math.floor(c.x0 - 0.6 - X0)); i <= Math.min(W - 1, Math.floor(c.x1 + 0.6 - X0)); i++) for (let k = Math.max(0, Math.floor(c.z0 - 0.6 - Z0)); k <= Math.min(Hh - 1, Math.floor(c.z1 + 0.6 - Z0)); k++) b[k * W + i] = 1;
      return (M.grade = { X0, Z0, W, H: Hh, b });
    }
    function atalho(de, para) {
      if (segLivre(de, para)) return [];
      for (const m of [{ x: de.x, z: para.z }, { x: para.x, z: de.z }]) if (segLivre(de, m) && segLivre(m, para)) return [m];
      const Gd = grade(), cel = (p) => { const i = Math.floor(p.x - Gd.X0), k = Math.floor(p.z - Gd.Z0); return (i < 0 || k < 0 || i >= Gd.W || k >= Gd.H) ? -1 : k * Gd.W + i; };
      const livre = (c) => c >= 0 && !Gd.b[c];
      const perto = (c0) => { if (livre(c0)) return c0; if (c0 < 0) return -1; const i0 = c0 % Gd.W, k0 = Math.floor(c0 / Gd.W); for (let r = 1; r < 4; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < Gd.W && k < Gd.H && !Gd.b[k * Gd.W + i]) return k * Gd.W + i; } return -1; };
      const a = perto(cel(de)), z = perto(cel(para)); if (a < 0 || z < 0) return null;
      const ant = new Int32Array(Gd.W * Gd.H).fill(-1), fila = new Int32Array(Gd.W * Gd.H); let ini = 0, fim = 0; fila[fim++] = a; ant[a] = a;
      while (ini < fim) { const c = fila[ini++]; if (c === z) break; const i = c % Gd.W, k = Math.floor(c / Gd.W);
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= Gd.W || nk >= Gd.H) continue; const n = nk * Gd.W + ni; if (ant[n] >= 0 || Gd.b[n]) continue; if (di && dk && (Gd.b[k * Gd.W + ni] || Gd.b[nk * Gd.W + i])) continue; ant[n] = c; fila[fim++] = n; } }
      if (ant[z] < 0) return null;
      const cm = []; for (let c = z; c !== a; c = ant[c]) cm.push({ x: Gd.X0 + (c % Gd.W) + 0.5, z: Gd.Z0 + Math.floor(c / Gd.W) + 0.5 }); cm.reverse();
      const out = []; let p0 = de, i = 0; while (i < cm.length) { let j = cm.length - 1; while (j > i && !segLivre(p0, cm[j])) j--; out.push(cm[j]); p0 = cm[j]; i = j + 1; }
      return out;
    }
    // o estado agora: { onde: 'casa' | 'escada' | 'praca' | 'bar' | 'anda', R, k, de, para, desde, ate }
    function estado(h) {
      const n = dia(); h = h == null ? hora() : h;
      let L = agendaDe(n); let t = 0;
      if (api.fut && api.fut() && !api.fut().ligou) {                    // antes da 1ª ligação (o mesmo portão da Carla): só o prédio (casa e escada), nada de bar nem praça
        const L2 = []; for (const [id, ate] of L) { const q = id === 'escada' ? 'escada' : 'casa'; if (L2.length && L2[L2.length - 1][0] === q) L2[L2.length - 1][1] = ate; else L2.push([q, ate]); } L = L2;
      }
      for (let i = 0; i < L.length; i++) {
        const [id, ate] = L[i];
        if (i > 0) {
          const a = L[i - 1][0] === 'escada' ? 'casa' : L[i - 1][0], b = id === 'escada' ? 'casa' : id;
          if (a !== b) { const R = rotaEntre(a, b), dur = R ? R.dur : 0; if (h < t + dur) return { onde: 'anda', R, k: dur ? (h - t) / dur : 1, de: a, para: b }; t += dur; }
        }
        const fim = Math.max(ate, t + 0.25); if (h < fim) return { onde: id, desde: t, ate: fim, i }; t = fim;
      }
      return { onde: 'casa' };
    }
    function estadoAgora() { const k = dia() + ':' + hora(); if (!M.eCache || M.eCache.k !== k) M.eCache = { k, e: estado() }; return M.eCache.e; }

    // ---------------------------------------------------------------- o que os outros arquivos perguntam
    const agoraCasa = (h) => { const e = h == null || h === hora() ? estadoAgora() : estado(h); return e.onde === 'casa' ? cantoCasa(h == null ? hora() : h) : null; };   // casas.js
    function ondeTxt(h) { const e = h == null ? estadoAgora() : estado(h); return e.onde === 'escada' ? TX.naEscada : e.onde === 'praca' ? TX.naPraca : e.onde === 'bar' ? TX.noBar : TX.naRua; }
    const noBar = () => estadoAgora().onde === 'bar';
    function faseBar() {                                                   // bar.js: 'mesa' (o jogo na TV) | 'fuma' (o último cigarro) | null
      const e = estadoAgora(); if (e.onde !== 'bar') return null;
      return hora() >= e.ate - 0.42 && hora() < e.ate ? 'fuma' : 'mesa';
    }
    const pro = () => dd().pro || null;
    const contratado = () => { const P = pro(); return !!(P && P.clube && P.contrato); };
    const agenteOk = () => !!AL().agente && amz() >= 50 && !api.Amizade.cortado('vizinho');

    // ---------------------------------------------------------------- na rua (indo e voltando do bar, a praça)
    function ator() {
      if (M.A) return M.A;
      const R = ROUPAS.rua, A = api.criarNPCFixo(apAlcimar(), false, R[0], R[1], EXTRA);
      A.tipo = 'alcimarRua'; A.rotina = true; A.vel = VEL; M.A = A; api.sumirV(A); A.ondeAtual = null; return A;
    }
    function largar(A) {
      if (!A) return; if (M.jornal) { if (M.jornal.parent) M.jornal.parent.remove(M.jornal); M.jornal = null; }
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      A.sentado = false; A.poseFn = null; A.gesto = null;
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } }
    function jornalMesh() { const g = new api.Geo(); g.box(0.015, 0.4, 0.5, '#ecebe2', 0, 0, 0); g.box(0.004, 0.06, 0.44, '#2a2a2a', 0.009, 0.31, 0); for (let i = 0; i < 6; i++) g.box(0.004, 0.018, 0.2, '#7a7a7a', 0.009, 0.24 - i * 0.04, -0.1); g.box(0.004, 0.1, 0.14, '#3a8a4a', 0.009, 0.12, 0.13); return g.malha(api.MAT); }
    function tickRua(dt) {
      const s = S(), e = estadoAgora();
      if (s.dentro || (e.onde !== 'anda' && e.onde !== 'praca') || (api.fut && api.fut() && !api.fut().ligou)) { some(); return; }
      const A = ator(); if (A.fala || A.conversa) { A.andando = false; return; }
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); A.y = api.altura(A.x, A.z); }
      if (e.onde === 'anda') {
        if (!e.R) { some(); return; }
        M.sentido = e.para === 'casa' ? 'volta' : 'ida';
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.vel = VEL;
        for (const L0 of [lugar(e.de), lugar(e.para)]) if (L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 2.2) { try { api.abrirPorta(L0.porta, 1.0); } catch (er) { /* nada */ } }
        const fim = lugar(e.para); if (fim && fim.dentro && Math.hypot(A.x - fim.dentro.x, A.z - fim.dentro.z) < 0.45) some();   // entrou (no prédio ou no bar)
        return;
      }
      const L0 = lugar('praca'); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, 0); registrarFala(A); }
      let a = A.assentoUsado || L0.a;
      if (!A.sentado && a.ocupado && a.ocupado !== A) { const o = ((M.bancoB && M.bancoB.lugares) || []).find((q) => !q.ocupado || q.ocupado === A); if (o) a = o; }   // o lugar dele ocupado: o outro lugar do banco
      if (!A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; A.andando = false; return; } api.sentarAtor(A, a); A.assentoUsado = a; }
      if (!M.jornal) { M.jornal = jornalMesh(); M.jornal.position.set(0.38, 0.98, 0); M.jornal.rotation.z = 0.12; A.m.corpo.add(M.jornal); }
      A.andando = false;
    }

    // ---------------------------------------------------------------- a conversa na cidade (o "io" da conversa)
    function io(A) {
      return {
        sentido: M.sentido,
        fala: async (q, t) => { if (q === 'alcimar') registrarFala(A); await fala(q, t); },
        escolha: (q, ops) => Escolha.mostrar(q, ops), tt, T2: (k, v) => fx(T(k)).split('{0}').join(v),
        AL, salvar: gravar, amz, somar: (n) => api.Amizade.somar('vizinho', n), papo: () => api.papoAmizade('vizinho', 2),
        recusa: () => api.recusaPapo('vizinho', 'alcimar'), grossa: (l, r) => api.falaGrossa('alcimar', 'vizinho', l, r),
        abertura: async () => { const ab = api.falaAmizade('vizinho'); if (!ab) return null; if (ab.l) await fala('alcimar', ab.l); return ab.est; },
        dia, hora, fem,
        dia1: () => { const h = H(); let f2 = null; try { f2 = h && h.ler ? h.ler('fase2') : null; } catch (e) { f2 = null; } return dia1De(f2, amz()); },
        comeuValdemar: () => !!(dd().seuVal && dd().seuVal.oi),
        jogador: () => {
          const d = dd(); let prob = false; try { prob = Espectros.valor('tranquilo') <= -25; } catch (e) { /* nada */ }
          const nam = (() => { const q = (f) => { try { return !!(api[f] && api[f]()); } catch (e) { return false; } }; return q('namorandoLucia') ? 'lucia' : q('namorandoJulia') ? 'julia' : q('namorandoJoao') ? 'joao' : q('namorandoCarla') ? 'carla' : q('namorandoRosa') ? 'rosa' : d.cadu && d.cadu.namorando ? 'cadu' : ['violeta', 'indigo', 'breno', 'ravi', 'estela', 'helinho', 'naia', 'maite'].find((k) => d[k] && d[k].namorando) || null; })();
          return { ressaca: d.ressacaDia === d.dia, problema: prob, pro: contratado(), namoro: nam };
        },
        contratado, empresarioAtual: () => { const P = pro(); const E = P && P.emp; if (!E || E.id === 6 || !S().serieb || !S().serieb.empresario) return null; const e = S().serieb.empresario(E.id); return e ? e.nome : null; },
        contratarAgente: () => { if (S().serieb && S().serieb.contratarAlcimar) S().serieb.contratarAlcimar(); else { const P = pro(); if (P) P.emp = { id: 6, desde: dia(), pagas: 0, prox: dia() }; } },
        missao: (txt) => { const s = S(); s.missao = txt; try { api.mostrarMissao(); } catch (e) { /* nada */ } },
        nomeado: () => registrarFala(A),
        cena: (k) => (k === 'c30' ? cena30(A) : null), extra: (ops) => api.opcoesExtra('vizinho', ops), extraFaz: (o) => api.opExtra(o, 'vizinho', A, 'alcimar'),
      };
    }
    async function conversar(ctx, A) {
      const s = S(), J = s.jog; if (!A || A.fala) return;
      registrarFala(A); A.fala = true; A.andando = false;
      if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (A.poseFn && !A.sentado) A.poseFn = null;
      try { await conversa(io(A), ctx); }
      finally { Dialogo.esconder(); A.fala = false; if (!A.poseFn && poseAntes) A.poseFn = poseAntes; gravar(); }
    }

    // ---------------------------------------------------------------- as cenas
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('vizinho'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; }
    function terminar() { M.cena = false; { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    // a CENA DOS 30, no bar: o jogador para do lado da mesa dele; a câmera por trás dos dois, na TV; depois os dois de frente
    const Dr = () => S().dir;                                            // (8.2.3) o diretor das cenas (direcao.js)
    async function cena30(A) {
      const s = S(), J = s.jog, al = AL(), bar = s.bar;
      comecar();
      try {
        const yv = A.yaw, fx0 = Math.cos(yv), fz0 = -Math.sin(yv), rx = fz0 * -1, rz = fx0;   // a frente dele (para a TV) e o lado
        const jx = A.x + rx * 0.85 - fx0 * 0.1, jz = A.z + rz * 0.85 - fz0 * 0.1;
        if (Math.hypot(J.x - jx, J.z - jz) > 0.3) await api.andar(J, [[jx, jz]], 1.8);
        J.yawAlvo = yv;
        const tv = (bar && bar.posTV && bar.posTV()) || { x: A.x + fx0 * 8, y: 2.2, z: A.z + fz0 * 8 };
        cam({ px: A.x - fx0 * 2.7 + rx * 0.45, py: 2.55, pz: A.z - fz0 * 2.7 + rz * 0.45, tx: tv.x, ty: tv.y - 0.75, tz: tv.z, linhas: 3 });   // por trás e de cima: as duas cabeças embaixo, a TV no meio
        await fala('alcimar', tt(C30.a1)); await fala('jog', tt(C30.j1));
        cam({ px: tv.x - fx0 * 2.3 + rx * 0.5, py: tv.y - 0.15, pz: tv.z - fz0 * 2.3 + rz * 0.5, tx: tv.x, ty: tv.y - 0.55, tz: tv.z, linhas: 1 });   // (8.2.3) a TV de perto: a cobrança do pênalti
        await fala('alcimar', tt(C30.a2)); Dialogo.esconder();
        cam({ px: A.x - fx0 * 2.7 + rx * 0.45, py: 2.45, pz: A.z - fz0 * 2.7 + rz * 0.45, tx: tv.x, ty: tv.y - 0.9, tz: tv.z, linhas: 0 });
        { const V = (s.npcs || []).filter((q) => q !== A && !q.oculto); for (const q of V) if (!(q.comendo > 0) && !(q.bebe > 0)) Dr().atuar(q, 'viva', 2200); Dr().atuar(J, 'viva', 1500); Dr().confete(tv.x - fx0 * 0.6, tv.y - 0.2, tv.z - fz0 * 0.6, { n: 30, r: 0.6, ms: 2200 }); Dr().atuar(A, 'cruzados', 2400); await api.esperar(1500); }   // (8.2.3) gol na TV: o bar inteiro levanta os braços, menos ele, que já sabia
        await fala('alcimar', tt(C30.a3));
        J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        cam({ px: A.x + fx0 * 2.0 + rx * 0.45, py: 1.65, pz: A.z + fz0 * 2.0 + rz * 0.45, tx: A.x + rx * 0.4, ty: 1.15, tz: A.z + rz * 0.4, linhas: 0 });
        const ops = [tt(C30.o1), tt(C30.o2), tt(C30.o3)];
        const r = await Escolha.mostrar(tt(C30.q), ops);
        if (r === 2) await api.falaGrossa('alcimar', 'vizinho', ops[2], tt(C30.r3));
        else { await fala('jog', ops[r]); await fala('alcimar', tt(r === 0 ? C30.r1 : C30.r2)); api.Amizade.somar('vizinho', 5); if (r === 1) { al.dica = dia(); try { Espectros.mover('confiante', 3, 'a dica do pênalti'); } catch (e) { /* nada */ } } }
        await fala('alcimar', tt(C30.fim));
        al.cena30 = dia(); al.c30Dito = 0; gravar();
      } finally { Dialogo.esconder(); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); terminar(); }
    }
    // a REVELAÇÃO, na 1ª visita ao apartamento 21 (o casas.js deixa a cena com ele: cenaMorador)
    async function revelacao() {
      const s = S(), J = s.jog, al = AL(), CM = s.casasMod; if (!CM || !CM.cenaMorador) return;
      const m = CM.cenaMorador('vizinho', true); if (!m || !m.A) { if (m) CM.cenaMorador('vizinho', false); return; }
      const A = m.A, K = (CM.K && CM.K()) || {}, E = K.estante || { x: 0.3, z: -2.6 }, Rc = K.recorte || { x: E.x + 1.25, y: 1.45, z: E.z };
      comecar(); registrarFala(A); const tipoAntes = A.tipo; A.tipo = 'cena'; A.vel = 1.0;   // (8.2.3) na cena quem anda com ele é o passo de cena (a rotina da casa fica parada)
      try {
        await api.preto(true, 350);
        J.x = E.x - 0.85; J.z = E.z + 1.05; J.yaw = J.yawAlvo = yawPara(E.x - J.x, E.z - 0.2 - J.z); J.sentado = false;   // (7.6.24) mais para a esquerda: na frente da câmera ele tapava as taças   (8.1.4: este comando estava dentro do comentário)
        A.x = E.x + 1.4; A.z = E.z + 1.05; A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); A.sentado = false; A.poseFn = null;
        // (8.2.3) o jogador entra devagar olhando a estante; o velho vem atrás com a flanela
        const xJ = J.x, zJ = J.z; J.x = E.x - 0.5; J.z = E.z + 3.2; J.yaw = J.yawAlvo = yawPara(0, -1); const xA = A.x, zA = A.z; A.x = E.x + 2.0; A.z = E.z + 2.4; A.yaw = A.yawAlvo = yawPara(-1, -0.4);
        cam({ px: E.x + 1.9, py: 1.9, pz: E.z + 3.7, tx: E.x - 0.2, ty: 1.2, tz: E.z + 0.4, para: { px: E.x + 0.25, py: 1.75, pz: E.z + 3.55, tx: E.x + 0.25, ty: 1.4, tz: E.z }, ms: 3000 });
        const vJ = api.andar(J, [[xJ, zJ]], 1.0); await api.preto(false, 450); await vJ; J.yawAlvo = yawPara(E.x - J.x, E.z - 0.2 - J.z); Dr().atuar(J, 'queixo'); await api.esperar(500); await api.andar(A, [[xA, zA]], 1.0); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
        await fala('jog', tt(REV.j1)); await fala('alcimar', tt(REV.a1));
        cam({ px: Rc.x - 0.12, py: Rc.y - 0.1, pz: Rc.z + 1.05, tx: Rc.x, ty: Rc.y - 0.12, tz: Rc.z, linhas: 2 });
        J.yawAlvo = yawPara(Rc.x - J.x, Rc.z - J.z);
        await fala('jog', tt(REV.j2)); await fala('alcimar', tt(REV.a2));
        J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); cam({ px: E.x + 0.25, py: 1.95, pz: E.z + 2.3, tx: E.x + 0.1, ty: 1.95, tz: E.z - 0.2, para: { px: E.x + 0.1, py: 2.2, pz: E.z + 1.5, tx: E.x + 0.05, ty: 2.2, tz: E.z - 0.2 }, ms: 3600 });   // a camisa 1 na parede enquanto ele conta
        await fala('alcimar', tt(REV.a3)); Dr().atuar(A, 'maosrosto', 0); Dr().atuar(A, null);
        A.yawAlvo = yawPara(E.x - A.x, E.z - 0.4 - A.z);
        const ops = [tt(REV.o1), tt(REV.o2), tt(REV.o3)];
        const r = await Escolha.mostrar(tt(REV.q), ops);
        A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
        if (r === 2) await api.falaGrossa('alcimar', 'vizinho', ops[2], tt(REV.r3));
        else { await fala('jog', ops[r]); await fala('alcimar', tt(r === 0 ? REV.r1 : REV.r2)); api.Amizade.somar('vizinho', 5); if (r === 1) al.luva = dia(); }
        await fala('alcimar', tt(REV.a4)); await fala('alcimar', tt(REV.a5)); Dialogo.esconder(); Dr().atuar(J, 'consola', 1500); Dr().plano('dois', A, J, { linhas: 1 }); await api.esperar(1300); await fala('alcimar', tt(REV.a6));   // (8.2.3) a mão no ombro dele
        al.cena60 = dia(); al.revDito = 0;
        try { const s2 = S(); if (s2.missao && s2.missao === tt(TX.missao60)) { s2.missao = ''; api.mostrarMissao(); } } catch (e) { /* nada */ }
        gravar();
      } finally { Dialogo.esconder(); A.tipo = tipoAntes; A.rota = null; A.rotaRes = null; A.andando = false; CM.cenaMorador('vizinho', false); terminar(); }
    }

    // ---------------------------------------------------------------- o agente (com o serieb.js)
    function checarAgente() {
      const al = AL(), d = dd();
      if (al.agente && !agenteOk()) {                                    // a amizade caiu: ele larga o jogador
        al.agente = null; al.largou = dia();
        if (S().serieb && S().serieb.demitirAlcimar) S().serieb.demitirAlcimar(); else { const P = pro(); if (P && P.emp && P.emp.id === 6) P.emp = null; }
        api.mensagemCelular(T(TX.nome), tt(AG.larga)); gravar(); return;
      }
      if (al.pediuAgente && !al.avisouAgente && !al.agente && contratado() && amz() >= 100) { al.avisouAgente = dia(); api.mensagemCelular(T(TX.nome), tt(AG.msgAssinou)); gravar(); }
      void d;
    }
    // a opinião dele numa proposta (serieb.js): o = a proposta, melhor = o clube é melhor que o atual
    function opiniao(o) { return tt(o.renova ? AG.opRenova : o.melhor ? AG.opMelhor : o.pior ? AG.opMenor : AG.opIgual); }
    const msgComissao = (v) => fx(T(AG.comissao)).split('{0}').join(String(v));
    const msgJanela = () => tt(AG.janela);

    // ---------------------------------------------------------------- o que o cidade.js chama
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if (M.cena) return;
      try {
        M.tAg -= dt; if (M.tAg <= 0) { M.tAg = 1; checarAgente(); const al = AL(); if (!M.missaoPosta && al.convite60 && !al.cena60 && !s.missao && s.modo === 'livre') { M.missaoPosta = true; s.missao = tt(TX.missao60); try { api.mostrarMissao(); } catch (e) { /* nada */ } } }   // (o convite que veio da escada vira missão também na cidade)
        if (s.dentro && s.dentro.nome === 'casaVizinho' && s.modo === 'livre') {
          const al = AL(); if (al.convite60 && !al.cena60) { M.tCasa += dt; if (M.tCasa > 0.9) { M.tCasa = 0; revelacao().catch((e) => { console.warn('[Vizinho] revelação:', e); terminar(); }); } }
        } else M.tCasa = 0;
        tickRua(dt);
      } catch (e) { if (!M.erro) { M.erro = true; console.warn('[Vizinho]', e); } }
    }
    function alvos(v) {
      const s = S(); if (!s || s.dentro || s.modo !== 'livre' || M.cena) return;
      const A = M.A; if (!A || A.oculto || A.fala) return;
      const e = estadoAgora(), ctx = e.onde === 'praca' ? 'praca' : 'rua';
      v.push({ x: A.x, z: A.z, r: 1.6, txt: AL().oi ? T(TX.falar) : T(TX.falarViz), fn: () => conversar(ctx, A), y: A.sentado ? 2.0 : 2.6 });
    }
    function limpar() { if (M.A) { largar(M.A); try { api.descartarPessoa(M.A); } catch (e) { /* nada */ } M.A = null; } M.rotas = {}; M.grade = null; M.eCache = null; M.banco = undefined; M.cena = false; }
    return { tick, alvos, limpar, estado, estadoAgora, agoraCasa, ondeTxt, noBar, faseBar, conversar, agenteOk, opiniao, msgComissao, msgJanela,
      ap: apAlcimar, roupas: ROUPAS, TX, extra: EXTRA, nome: nomeV, registrarFala, AL, _M: M, _revelacao: revelacao, _cena30: cena30 };
  }

  window.FutebolJS.registrarFase({ id: 'vizinho', nome: 'Vizinho', nucleoMinimo: '7.6.21', iniciar: async () => {}, criar,
    // o prédio (fase2.js) usa estas, sem a cidade
    naEscada, ondePela, conversaEscada: (io) => conversa(io, 'escada'), dia1De, TX, CHEGA });
})();
