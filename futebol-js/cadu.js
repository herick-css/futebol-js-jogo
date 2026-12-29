/* =====================================================================
   FUTEBOL JS · cadu.js · (7.6.19) O CADU, O MENINO DO ARMÁRIO (arquivo SEPARADO, como rosa.js / carla.js)
   ---------------------------------------------------------------------
   (8.2.3) as cenas de 30, 60 e 100 refeitas com o diretor (direcao.js): o caderno visto de perto, ele escreve o nome escolhido, a conversa com
     o pai e a inauguração com a cidade inteira.
   (8.0.18) exporta habCadu: na pelada do complexo da cidade grande (lazerMetro.js) ele joga com o mesmo nível do racha.
   O Cadu é o menino que o jogador tirou do armário na Fase 1: tímido, gentil, organizado, observador e leal. Trabalha no
   Mercadinho Bom Preço do pai (o seu Raimundo), adora pescar (a calma, a paciência) e tem um SONHO: um comércio que seja DELE,
   não o do pai. Por isso vive com um caderno de planos: conta quem passa na avenida, compara preços, faz curso de gestão no notebook.
   No futebol é péssimo: na escola ele só ficava no gol (e tomava gol de canela).
   O que já existia continua onde estava: o caixa e a limpeza lá dentro do mercado (mercado.js), a pesca sentado na ponta do píer
   (pesca.js: a vara, a boia, emprestar a vara de bambu). Este arquivo decide ONDE ele está (a rua é toda daqui) e o mercado.js e o
   pesca.js perguntam: noMercado() (está lá dentro agora?) e pescando() (está sentado no píer agora?).
   A ROTINA (uma agenda por dia; a fase decide qual — ver agendaDoDia). Segunda a sexta: mercado das 7h45 às 15h (de tarde o caixa
   é do jogador, se trabalha lá, ou do seu Raimundo). Depois:
     · SEGUNDA: casa (o curso de gestão no notebook) · o banco da praça das 16h45 às 18h30, contando quem passa na avenida · casa.
     · TERÇA: casa · pesca no píer das 17h às 19h · casa.        · QUARTA: casa · a vitrine do restaurante (16h–17h) · a praça · casa.
     · QUINTA: casa · o degrau da porta de casa (17h–19h, montando iscas) · casa.  · SEXTA: casa · pesca no píer (16h30–18h30) · casa.
     · SÁBADO: pesca no píer (6h–10h) · casa · o banco da praça com o livro de gestão (14h–16h) · casa · o degrau (18h–19h30) · casa.
     · DOMINGO: pesca no píer (7h–9h30) · casa · a praça olhando a feira (16h–18h) · casa.
     Quem trabalha no mercado: ele volta às 21h50 para fechar com o jogador (como antes). Pescava das 6h às 20h no fim de semana (28h);
     agora são umas 11h na semana inteira (o resto do tempo livre vai para o sonho). Terça ele chega ao píer 16h30 (sai do mercado direto).
     · DEPOIS DOS 60 (a obra): no sábado e no domingo à tarde ele visita a obra do quiosque na beira do lago (no lugar da praça).
     · DEPOIS DOS 100 (o QUIOSQUE): terça a sexta das 16h30 às 19h30 e sábado e domingo das 8h30 às 17h ele está no quiosque (pesca
       só das 6h às 8h no fim de semana). Segunda continua igual.
     · Dia de JOGO (convidado para o racha ou o futsal): vai até o portão e espera; joga no gol do nosso time.
   CORAÇÕES (Amizade 'cadu'): conversar (+2, duas por dia), as escolhas das cenas, dos encontros e o racha.
     · 30: O CADERNO DE PLANOS (sábado, 15h, no banco da praça): ele conta o sonho e o jogador escolhe o nome do negócio.
     · 60: A CONVERSA COM O PAI (quinta, 22h, na porta do mercado): ele conta para o seu Raimundo que quer um negócio dele. No dia
       seguinte começa a OBRA na beira do lago (o tapume "EM OBRA").
     · 100: A INAUGURAÇÃO (domingo, 17h, na beira do lago): o QUIOSQUE dele abre (a mudança grande na cidade): dá para comprar.
     · 50: CHAMAR PARA SAIR (jogador ou jogadora: o Cadu aceita qualquer pessoa). 1º pesca ao pôr do sol na ponta do píer
       (sábado, 17h) · 2º jantar na casa dele (domingo, 19h) · 3º vaga-lumes no deque do lago (sexta, 20h) · do 4º em diante,
       o píer sem falas. Dar bolo: −20 (o 2º fecha a porta).
     · PEDIR EM NAMORO (qualquer pessoa, 100 e a cena dos 100 sem grosseria). Namorando outra pessoa, ele recusa.
     · A CASA DELE: dá para entrar com 60 corações ou namorando, se ele estiver em casa (acordado ou dormindo). Lá dentro ele faz a
       rotina de casa do dia (notebook, quadro de planos, bancada de iscas, aquário, cozinha, sofá) e dorme no quarto (7.6.22: o quarto
       agora aparece, a oeste da sala: a cama, o pôster do tucunaré, o mural do quiosque). Dormindo, "Falar" só avisa que não pode.
   O RACHA: pelo "Conversar" dá para chamar para jogar. Ele diz que é péssimo e que só ficava no gol; dá para insistir. Joga NO GOL
   do nosso time (no lugar do Tiago no sintético e do Duda no futsal), muito mal no começo, melhorando a cada jogo (habCadu). Depois
   do jogo: sem tomar gol, ele fica muito feliz; tomou e ganhamos, pede desculpa e comemora; perdemos, "eu disse que era péssimo".
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · alvosDentro(v) · entrou(nome, R) · saiu(nome) · construirCasa(apiInt) ·
   noTime(tipo) · depoisDoJogo(...) · limpar().
   Salva em historia.cidade (dados): cadu = { oi, convite30, cena30, nome, convite60, cena60, obra, convite100, cena100, quiosque,
   encontros, encontro, bolos, fechou, namorando, jogo, jogos, semGol, convidouJogo }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const pk = (l) => l[Math.floor(Math.random() * l.length)];

  const TX = {
    falar: X('Falar com o Cadu', 'Talk to Cadu', 'Hablar con Cadu', 'Parla con Cadu', 'Parler à Cadu'),
    nome: X('Cadu', 'Cadu', 'Cadu', 'Cadu', 'Cadu'),
    pai: X('Seu Raimundo', 'Mr. Raimundo', 'Don Raimundo', 'Signor Raimundo', 'M. Raimundo'),
    bene: X('Seu Bené', 'Mr. Bené', 'Don Bené', 'Signor Bené', 'M. Bené'),
    rosa: X('Rosa', 'Rosa', 'Rosa', 'Rosa', 'Rosa'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    jogar: X('Chamar para jogar bola', 'Invite him to play football', 'Invitarlo a jugar al fútbol', 'Invitarlo a giocare a calcio', 'L’inviter à jouer au foot'),
    sair: X('Chamar para sair', 'Ask him out', 'Invitarlo a salir', 'Chiedergli di uscire', 'L’inviter à sortir'),
    namoro: X('Pedir em namoro', 'Ask him to be your boyfriend', 'Pedirle que sea tu novio', 'Chiedergli di stare insieme', 'Lui demander de sortir ensemble'),
    tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    oQue: X('E aí, {0}? Pode falar.', 'Hey, {0}. What’s up?', '¿Qué tal, {0}? Dime.', 'Ehi, {0}. Dimmi pure.', 'Salut, {0}. Je t’écoute.'),
    encontrar: X('Encontrar o Cadu', 'Meet Cadu', 'Encontrarte con Cadu', 'Incontrare Cadu', 'Retrouver Cadu'),
    bater: X('Bater na porta', 'Knock on the door', 'Tocar la puerta', 'Bussare alla porta', 'Frapper à la porte'),
    entrarCasa: X('Entrar na casa do Cadu', 'Go into Cadu’s house', 'Entrar en la casa de Cadu', 'Entrare in casa di Cadu', 'Entrer chez Cadu'),
    casaNome: X('Casa do Cadu', 'Cadu’s house', 'Casa de Cadu', 'Casa di Cadu', 'Maison de Cadu'),
    abracar: X('Abraçar', 'Hug', 'Abrazar', 'Abbracciare', 'Faire un câlin'),
    beijar: X('Beijar', 'Kiss', 'Besar', 'Baciare', 'Embrasser'),
    toca: X('Toca aqui', 'High five', 'Choca esos cinco', 'Batti il cinque', 'Tope là'),
    comoDespede: X('Como você se despede?', 'How do you say goodbye?', '¿Cómo te despides?', 'Come lo saluti?', 'Comment tu dis au revoir ?'),
    namorando: X('Agora você e o Cadu estão namorando!', 'You and Cadu are now dating!', '¡Ahora tú y Cadu son novios!', 'Ora tu e Cadu state insieme!', 'Maintenant, toi et Cadu sortez ensemble !'),
    quiosqueAberto: X('O Cadu agora tem o próprio quiosque na beira do lago: de terça a sexta das 16h30 às 19h30, sábado e domingo das 8h30 às 17h.', 'Cadu now has his own kiosk by the lake: Tuesday to Friday, 4:30 PM to 7:30 PM, and weekends from 8:30 AM to 5 PM.', 'Cadu ahora tiene su propio quiosco a orillas del lago: de martes a viernes de 16:30 a 19:30, sábado y domingo de 8:30 a 17h.', 'Cadu ora ha il suo chiosco in riva al lago: dal martedì al venerdì dalle 16:30 alle 19:30, sabato e domenica dalle 8:30 alle 17.', 'Cadu a maintenant son propre kiosque au bord du lac : du mardi au vendredi de 16 h 30 à 19 h 30, et le week-end de 8 h 30 à 17 h.'),
    comprar: X('Comprar no quiosque', 'Buy at the kiosk', 'Comprar en el quiosco', 'Comprare al chiosco', 'Acheter au kiosque'),
    fechado: X('Quiosque fechado agora. Terça a sexta, 16h30–19h30; sábado e domingo, 8h30–17h.', 'Kiosk closed right now. Tuesday to Friday, 4:30–7:30 PM; Saturday and Sunday, 8:30 AM–5 PM.', 'Quiosco cerrado ahora. De martes a viernes, 16:30–19:30; sábado y domingo, 8:30–17h.', 'Chiosco chiuso adesso. Dal martedì al venerdì, 16:30–19:30; sabato e domenica, 8:30–17.', 'Kiosque fermé pour l’instant. Du mardi au vendredi, 16 h 30–19 h 30 ; samedi et dimanche, 8 h 30–17 h.'),
    obra: X('EM OBRA · EM BREVE', 'UNDER CONSTRUCTION · COMING SOON', 'EN OBRA · PRÓXIMAMENTE', 'LAVORI IN CORSO · PROSSIMAMENTE', 'EN TRAVAUX · BIENTÔT'),
    golsSofridos: X('Gols sofridos', 'Goals conceded', 'Goles recibidos', 'Gol subiti', 'Buts encaissés'),
  };
  const DIAS = [X('segunda', 'Monday', 'el lunes', 'lunedì', 'lundi'), X('terça', 'Tuesday', 'el martes', 'martedì', 'mardi'), X('quarta', 'Wednesday', 'el miércoles', 'mercoledì', 'mercredi'),
    X('quinta', 'Thursday', 'el jueves', 'giovedì', 'jeudi'), X('sexta', 'Friday', 'el viernes', 'venerdì', 'vendredi'), X('sábado', 'Saturday', 'el sábado', 'sabato', 'samedi'), X('domingo', 'Sunday', 'el domingo', 'domenica', 'dimanche')];
  // os nomes possíveis do negócio (a cena dos 30): o letreiro do quiosque
  const NOMES = {
    cadu: { op: X('Cadu & Cia.', 'Cadu & Co.', 'Cadu & Cía.', 'Cadu & C.', 'Cadu & Cie'), placa: 'CADU & CIA.' },
    sapo: { op: X('Sapo Cururu, igual o lago.', 'Sapo Cururu, like the lake.', 'Sapo Cururu, como el lago.', 'Sapo Cururu, come il lago.', 'Sapo Cururu, comme le lac.'), placa: 'SAPO CURURU' },
    ponto: { op: X('Ponto do Cadu.', 'Cadu’s Spot.', 'El Rincón de Cadu.', 'Il Posto di Cadu.', 'Le Coin de Cadu.'), placa: 'PONTO DO CADU' },
  };
  // o cardápio do quiosque (o Bené fornece o peixe)
  const CARDAPIO = [
    { id: 'coco', nome: X('Água de coco', 'Coconut water', 'Agua de coco', 'Acqua di cocco', 'Eau de coco'), preco: 8, enche: 0, saude: 2 },
    { id: 'picole', nome: X('Picolé de cupuaçu', 'Cupuaçu popsicle', 'Paleta de cupuazú', 'Ghiacciolo al cupuaçu', 'Glace à l’eau au cupuaçu'), preco: 6, enche: 0, saude: -1 },
    { id: 'acai', nome: X('Açaí com tapioca', 'Açaí with tapioca', 'Açaí con tapioca', 'Açaí con tapioca', 'Açaí au tapioca'), preco: 15, enche: 1, saude: 1 },
    { id: 'espeto', nome: X('Espetinho de tucunaré', 'Peacock bass skewer', 'Brocheta de tucunaré', 'Spiedino di tucunaré', 'Brochette de tucunaré'), preco: 18, enche: 1, saude: 2 },
  ];

  // a 1ª conversa na RUA (quem ainda não conheceu ele no mercado nem no lago)
  const PRIMEIRA = [
    X('Opa... você é novo por aqui, né? Eu sou o Cadu. Meu pai tem o mercadinho da avenida.|Opa... você é nova por aqui, né? Eu sou o Cadu. Meu pai tem o mercadinho da avenida.', 'Hey... you’re new around here, right? I’m Cadu. My dad owns the little market on the avenue.', 'Hola... eres nuevo por aquí, ¿no? Soy Cadu. Mi papá tiene el almacén de la avenida.|Hola... eres nueva por aquí, ¿no? Soy Cadu. Mi papá tiene el almacén de la avenida.', 'Ehi... sei nuovo da queste parti, vero? Io sono Cadu. Mio padre ha il minimarket sul viale.|Ehi... sei nuova da queste parti, vero? Io sono Cadu. Mio padre ha il minimarket sul viale.', 'Salut... tu es nouveau ici, non ? Moi, c’est Cadu. Mon père tient la petite supérette de l’avenue.|Salut... tu es nouvelle ici, non ? Moi, c’est Cadu. Mon père tient la petite supérette de l’avenue.'),
    X('Até as três da tarde eu tô lá, ajudando. No resto do tempo... pescando, ou anotando coisa num caderno. É uma longa história, haha.', 'Until three in the afternoon I’m there, helping out. The rest of the time... fishing, or writing things down in a notebook. Long story, haha.', 'Hasta las tres de la tarde estoy ahí, ayudando. El resto del tiempo... pescando, o anotando cosas en un cuaderno. Es una larga historia, jaja.', 'Fino alle tre del pomeriggio sono lì ad aiutare. Il resto del tempo... a pescare, o ad annotare cose su un quaderno. È una lunga storia, haha.', 'Jusqu’à trois heures de l’après-midi, j’y suis pour aider. Le reste du temps... je pêche, ou je note des choses dans un carnet. C’est une longue histoire, haha.'),
  ];
  // o "oi" de cada lugar (uma vez por dia em cada um; depois sorteia)
  const OI = {
    anda: [
      X('Opa! Tô indo ali rapidinho. Quer andar junto um pedaço?', 'Hey! I’m just heading over there. Want to walk with me a bit?', '¡Hola! Voy ahí un momentito. ¿Caminamos juntos un poco?', 'Ehi! Vado lì un attimo. Facciamo un pezzo di strada insieme?', 'Salut ! Je vais juste là-bas. On fait un bout de chemin ensemble ?'),
      X('E aí! Sabia que quinta é o dia que mais passa gente nessa rua? Eu contei. Duas vezes.', 'Hey! Did you know Thursday is when the most people walk down this street? I counted. Twice.', '¡Hola! ¿Sabías que el jueves es el día que más gente pasa por esta calle? Lo conté. Dos veces.', 'Ehi! Lo sai che il giovedì è il giorno in cui passa più gente per questa via? Le ho contate. Due volte.', 'Salut ! Tu savais que le jeudi, c’est le jour où il passe le plus de monde dans cette rue ? J’ai compté. Deux fois.'),
    ],
    praca: [
      X('Shh, só um segundo... cento e doze. Pronto. Eu tô contando quem passa na avenida. Pesquisa de campo, haha.', 'Shh, just a second... a hundred and twelve. Done. I’m counting the people walking down the avenue. Field research, haha.', 'Shh, un segundo... ciento doce. Listo. Estoy contando quién pasa por la avenida. Investigación de campo, jaja.', 'Shh, un secondo... centododici. Fatto. Sto contando chi passa sul viale. Ricerca sul campo, haha.', 'Chut, une seconde... cent douze. Voilà. Je compte les gens qui passent sur l’avenue. Étude de terrain, haha.'),
      X('Esse livro é de administração. "Capital de giro". Parece nome de golpe de capoeira, mas é sobre dinheiro.', 'This book is about management. “Working capital.” Sounds like a capoeira move, but it’s about money.', 'Este libro es de administración. "Capital de trabajo". Parece un golpe de capoeira, pero es sobre dinero.', 'Questo libro è di gestione aziendale. "Capitale circolante". Sembra una mossa di capoeira, ma parla di soldi.', 'Ce livre parle de gestion. « Fonds de roulement ». On dirait une figure de capoeira, mais ça parle d’argent.'),
      X('Sabe a feira de domingo? É a melhor aula que existe. Ninguém reclama de esperar na fila do pastel quando o pastel é bom. Anotei isso.', 'You know the Sunday street market? It’s the best class there is. Nobody minds waiting in the pastel line when the pastel is good. I wrote that down.', '¿Conoces la feria del domingo? Es la mejor clase que existe. Nadie se queja de esperar en la fila del pastel cuando el pastel es bueno. Lo anoté.', 'Hai presente il mercato della domenica? È la lezione migliore che esista. Nessuno si lamenta di fare la fila per il pastel quando il pastel è buono. L’ho annotato.', 'Tu connais le marché du dimanche ? C’est le meilleur cours qui existe. Personne ne se plaint d’attendre dans la file du pastel quand le pastel est bon. Je l’ai noté.'),
    ],
    vitrine: [
      X('Tô olhando a vitrine do restaurante. Viu como eles põem o prato do dia bem na altura do olho? Isso vende.', 'I’m looking at the restaurant window. See how they put the dish of the day right at eye level? That sells.', 'Estoy mirando la vidriera del restaurante. ¿Viste cómo ponen el plato del día justo a la altura de los ojos? Eso vende.', 'Sto guardando la vetrina del ristorante. Hai visto come mettono il piatto del giorno proprio all’altezza degli occhi? Quello vende.', 'Je regarde la vitrine du restaurant. Tu as vu comme ils mettent le plat du jour pile à hauteur des yeux ? Ça fait vendre.'),
      X('Não é espionagem, é pesquisa. ...Tá, é um pouquinho de espionagem.', 'It’s not spying, it’s research. ...Okay, it’s a little bit of spying.', 'No es espionaje, es investigación. ...Bueno, es un poquito de espionaje.', 'Non è spionaggio, è ricerca. ...Va bene, è un pochino di spionaggio.', 'C’est pas de l’espionnage, c’est de la recherche. ...Bon, c’est un tout petit peu d’espionnage.'),
    ],
    varanda: [
      X('Montando isca de pena. Cada uma leva uns vinte minutos. É o meu jeito de pensar sem ninguém me interromper.', 'Tying feather lures. Each one takes about twenty minutes. It’s my way of thinking without anyone interrupting me.', 'Armando señuelos de pluma. Cada uno lleva unos veinte minutos. Es mi forma de pensar sin que nadie me interrumpa.', 'Preparo esche con le piume. Ognuna ci vuole una ventina di minuti. È il mio modo di pensare senza che nessuno mi interrompa.', 'Je monte des leurres à plumes. Chacun prend une vingtaine de minutes. C’est ma façon de réfléchir sans que personne ne m’interrompe.'),
      X('Senta aí no degrau, cabe dois. Meu pai fala que esse degrau é o escritório oficial da família.', 'Sit on the step, there’s room for two. My dad says this step is the family’s official office.', 'Siéntate en el escalón, caben dos. Mi papá dice que este escalón es la oficina oficial de la familia.', 'Siediti sul gradino, c’è posto per due. Mio padre dice che questo gradino è l’ufficio ufficiale della famiglia.', 'Assieds-toi sur la marche, il y a de la place pour deux. Mon père dit que cette marche, c’est le bureau officiel de la famille.'),
    ],
    obra: [
      X('Olha só: a obra! Já tô imaginando o balcão. Eu passo aqui três vezes por dia. Só pra olhar.', 'Look: the construction! I can already picture the counter. I come by three times a day. Just to look.', '¡Mira: la obra! Ya me imagino el mostrador. Paso por aquí tres veces al día. Solo para mirar.', 'Guarda: il cantiere! Mi immagino già il bancone. Passo di qui tre volte al giorno. Solo per guardare.', 'Regarde : le chantier ! J’imagine déjà le comptoir. Je passe ici trois fois par jour. Juste pour regarder.'),
      X('Fiz uma planilha só com o custo da obra. Tá em verde. Verde é bom. ...Tá quase tudo em verde.', 'I made a spreadsheet just for the construction costs. It’s in green. Green is good. ...Almost everything is in green.', 'Hice una planilla solo con el costo de la obra. Está en verde. Verde es bueno. ...Casi todo está en verde.', 'Ho fatto un foglio di calcolo solo per i costi dei lavori. È in verde. Il verde è buono. ...Quasi tutto è in verde.', 'J’ai fait un tableur rien que pour le coût des travaux. Il est en vert. Le vert, c’est bien. ...Presque tout est en vert.'),
    ],
    quiosque: [
      X('Bem-vindo ao quiosque! ...Desculpa, eu ainda falo isso pra todo mundo. Até pro meu pai.|Bem-vinda ao quiosque! ...Desculpa, eu ainda falo isso pra todo mundo. Até pro meu pai.', 'Welcome to the kiosk! ...Sorry, I still say that to everyone. Even to my dad.', '¡Bienvenido al quiosco! ...Perdón, todavía se lo digo a todo el mundo. Hasta a mi papá.|¡Bienvenida al quiosco! ...Perdón, todavía se lo digo a todo el mundo. Hasta a mi papá.', 'Benvenuto al chiosco! ...Scusa, lo dico ancora a tutti. Perfino a mio padre.|Benvenuta al chiosco! ...Scusa, lo dico ancora a tutti. Perfino a mio padre.', 'Bienvenue au kiosque ! ...Pardon, je le dis encore à tout le monde. Même à mon père.'),
      X('Em dia bom eu vendo quarenta espetinhos. Anoto cada um. Já falei pro Bené caprichar no tucunaré.', 'On a good day I sell forty skewers. I write down every one. I’ve told Bené to keep the peacock bass coming.', 'En un buen día vendo cuarenta brochetas. Anoto cada una. Ya le dije a Bené que no afloje con el tucunaré.', 'In una buona giornata vendo quaranta spiedini. Li annoto tutti. Ho già detto a Bené di non farmi mancare il tucunaré.', 'Les bons jours, je vends quarante brochettes. Je les note toutes. J’ai déjà dit à Bené de ne pas me laisser manquer de tucunaré.'),
      X('Entre um cliente e outro eu jogo a linha ali do lado. Dono de quiosque também pesca, tá?', 'Between customers I cast my line right over there. Kiosk owners fish too, you know?', 'Entre un cliente y otro tiro la línea ahí al lado. El dueño del quiosco también pesca, ¿eh?', 'Tra un cliente e l’altro butto la lenza lì accanto. Anche il padrone del chiosco pesca, eh?', 'Entre deux clients, je lance ma ligne juste à côté. Les patrons de kiosque pêchent aussi, hein ?'),
    ],
    jogo: [
      X('Eu vim mesmo... Ainda dá tempo de desistir? Não, né. Tá. Eu vou no gol.', 'I really came... Is it too late to back out? Yeah, it is. Okay. I’ll be in goal.', 'Vine de verdad... ¿Todavía estoy a tiempo de echarme atrás? No, ¿verdad? Bueno. Voy al arco.', 'Sono venuto davvero... Faccio ancora in tempo a tirarmi indietro? No, eh. Va bene. Vado in porta.', 'Je suis vraiment venu... Il est encore temps de me défiler ? Non, hein. D’accord. Je vais dans les buts.'),
      X('Tô alongando. Goleiro alonga, né? Eu vi num vídeo.', 'I’m stretching. Goalkeepers stretch, right? I saw it in a video.', 'Estoy estirando. El arquero estira, ¿no? Lo vi en un video.', 'Sto facendo stretching. I portieri fanno stretching, no? L’ho visto in un video.', 'Je m’étire. Les gardiens s’étirent, non ? Je l’ai vu dans une vidéo.'),
    ],
  };
  const P = (p, ops, c) => ({ p, ops, c });
  // os papos (conversar): cada um com duas respostas boas e uma grosseira
  const PAPOS = {
    antes: [
      P(X('Sabe o que eu queria um dia? Um comércio que fosse meu. Não o mercado do meu pai... um meu, que eu começasse do zero.', 'You know what I want someday? A business of my own. Not my dad’s market... mine, one I start from scratch.', '¿Sabes qué querría algún día? Un negocio que fuera mío. No el almacén de mi papá... uno mío, que empezara de cero.', 'Sai cosa vorrei un giorno? Un’attività tutta mia. Non il negozio di mio padre... una mia, partita da zero.', 'Tu sais ce que je voudrais un jour ? Un commerce à moi. Pas la supérette de mon père... le mien, que je monterais de zéro.'),
        [[X('Você ia ser um ótimo dono.', 'You’d be a great owner.', 'Serías un dueño excelente.', 'Saresti un ottimo titolare.', 'Tu serais un super patron.'), X('Você acha? Eu fico vermelho só de ouvir. Mas eu vou guardar essa.', 'You think so? I turn red just hearing it. But I’m keeping that one.', '¿Te parece? Me pongo colorado solo de oírlo. Pero me lo guardo.', 'Dici? Divento rosso solo a sentirlo. Ma questa me la tengo.', 'Tu crois ? Je rougis rien qu’à l’entendre. Mais je la garde, celle-là.')],
          [X('E o que você venderia?', 'And what would you sell?', '¿Y qué venderías?', 'E cosa venderesti?', 'Et tu vendrais quoi ?'), X('Ainda não sei. Mas eu sei como: preço justo, tudo arrumado e o cliente saindo feliz.', 'I don’t know yet. But I know how: fair prices, everything tidy and customers leaving happy.', 'Todavía no sé. Pero sé cómo: precio justo, todo ordenado y el cliente saliendo feliz.', 'Non lo so ancora. Ma so come: prezzi giusti, tutto in ordine e il cliente che esce contento.', 'Je ne sais pas encore. Mais je sais comment : des prix justes, tout bien rangé et des clients qui repartent contents.')]],
        [X('Você mal consegue cobrar alguém no caixa.', 'You can barely ring someone up at the register.', 'Apenas puedes cobrarle a alguien en la caja.', 'Riesci a malapena a fare il conto a qualcuno alla cassa.', 'Tu arrives à peine à encaisser quelqu’un à la caisse.'), X('...É. Eu sei que sou tímido. Não precisava lembrar.', '...Yeah. I know I’m shy. You didn’t have to remind me.', '...Sí. Sé que soy tímido. No hacía falta recordármelo.', '...Già. Lo so che sono timido. Non c’era bisogno di ricordarmelo.', '...Ouais. Je sais que je suis timide. Pas besoin de me le rappeler.')]),
      P(X('Eu tô fazendo um curso de gestão pela internet. Teve uma aula sobre estoque. Eu arrumei a despensa de casa inteira depois.', 'I’m taking an online management course. There was a class about inventory. I reorganized our whole pantry afterward.', 'Estoy haciendo un curso de gestión por internet. Hubo una clase sobre inventario. Después ordené toda la despensa de casa.', 'Sto facendo un corso online di gestione. C’è stata una lezione sul magazzino. Dopo ho riordinato tutta la dispensa di casa.', 'Je suis une formation en gestion sur internet. Il y a eu un cours sur les stocks. Après, j’ai rangé tout le garde-manger de la maison.'),
        [[X('Por ordem alfabética?', 'In alphabetical order?', '¿Por orden alfabético?', 'In ordine alfabetico?', 'Par ordre alphabétique ?'), X('Por validade! O que vence primeiro fica na frente. Meu pai achou que alguém tinha invadido a casa.', 'By expiration date! What expires first goes in front. My dad thought someone had broken into the house.', '¡Por fecha de vencimiento! Lo que vence primero va adelante. Mi papá pensó que alguien se había metido en la casa.', 'Per scadenza! Quello che scade prima va davanti. Mio padre pensava che fossero entrati i ladri.', 'Par date de péremption ! Ce qui périme en premier va devant. Mon père a cru qu’on avait cambriolé la maison.')],
          [X('Você leva isso a sério, hein.', 'You take this seriously, huh.', 'Te lo tomas en serio, ¿eh?', 'La prendi sul serio, eh.', 'Tu prends ça au sérieux, hein.'), X('Levo. Na escola eu era o menino do armário. Aqui eu quero ser o menino do plano.', 'I do. At school I was the kid in the locker. Here I want to be the kid with the plan.', 'Sí. En la escuela yo era el chico del casillero. Aquí quiero ser el chico del plan.', 'Sì. A scuola ero il ragazzo dell’armadietto. Qui voglio essere il ragazzo con il piano.', 'Oui. À l’école, j’étais le gamin du casier. Ici, je veux être le gamin qui a un plan.')]],
        [X('Que coisa mais chata, curso de estoque.', 'How boring, an inventory course.', 'Qué cosa más aburrida, un curso de inventario.', 'Che noia, un corso sul magazzino.', 'Quel truc ennuyeux, une formation sur les stocks.'), X('Chato pra você. Pra mim é um mapa do tesouro. Mas tudo bem.', 'Boring for you. For me it’s a treasure map. But that’s fine.', 'Aburrido para ti. Para mí es un mapa del tesoro. Pero está bien.', 'Noioso per te. Per me è una mappa del tesoro. Ma va bene.', 'Ennuyeux pour toi. Pour moi, c’est une carte au trésor. Mais bon.')]),
      P(X('Outro dia eu peguei um tucunaré de dois quilos e soltei. Peixe grande desses é o pai de todos os outros do lago.', 'The other day I caught a two-kilo peacock bass and let it go. A big fish like that is the father of all the others in the lake.', 'El otro día pesqué un tucunaré de dos kilos y lo solté. Un pez grande así es el padre de todos los otros del lago.', 'L’altro giorno ho preso un tucunaré di due chili e l’ho liberato. Un pesce così grande è il padre di tutti gli altri del lago.', 'L’autre jour, j’ai attrapé un tucunaré de deux kilos et je l’ai relâché. Un gros poisson comme ça, c’est le père de tous les autres du lac.'),
        [[X('Que bonito isso, Cadu.', 'That’s really nice, Cadu.', 'Qué lindo eso, Cadu.', 'Che bello, Cadu.', 'C’est beau, ça, Cadu.'), X('Meu avô fazia assim. Ele dizia: "quem pesca com pressa volta com fome".', 'My grandpa did that. He used to say: “whoever fishes in a hurry goes home hungry.”', 'Mi abuelo hacía así. Decía: "quien pesca con apuro vuelve con hambre".', 'Mio nonno faceva così. Diceva: "chi pesca di fretta torna a casa con la fame".', 'Mon grand-père faisait pareil. Il disait : « qui pêche pressé rentre affamé ».')],
          [X('Me ensina a pescar um desses?', 'Will you teach me to catch one of those?', '¿Me enseñas a pescar uno de esos?', 'Mi insegni a prenderne uno così?', 'Tu m’apprends à en attraper un comme ça ?'), X('Claro! Primeira lição: paciência. Segunda lição: mais paciência.', 'Of course! First lesson: patience. Second lesson: more patience.', '¡Claro! Primera lección: paciencia. Segunda lección: más paciencia.', 'Certo! Prima lezione: pazienza. Seconda lezione: ancora pazienza.', 'Bien sûr ! Première leçon : la patience. Deuxième leçon : encore de la patience.')]],
        [X('Soltou? Que desperdício de janta.', 'You let it go? What a waste of dinner.', '¿Lo soltaste? Qué desperdicio de cena.', 'L’hai liberato? Che spreco di cena.', 'Tu l’as relâché ? Quel gâchis de dîner.'), X('Pra mim não foi desperdício. Mas cada um pesca do seu jeito.', 'It wasn’t a waste to me. But everyone fishes their own way.', 'Para mí no fue un desperdicio. Pero cada uno pesca a su manera.', 'Per me non è stato uno spreco. Ma ognuno pesca a modo suo.', 'Pour moi, ce n’était pas du gâchis. Mais chacun pêche à sa façon.')]),
      P(X('Às vezes eu ainda sonho com aquele armário da escola. Aí eu acordo e lembro que alguém abriu a porta.', 'Sometimes I still dream about that school locker. Then I wake up and remember someone opened the door.', 'A veces todavía sueño con ese casillero de la escuela. Después me despierto y me acuerdo de que alguien abrió la puerta.', 'A volte sogno ancora quell’armadietto della scuola. Poi mi sveglio e mi ricordo che qualcuno ha aperto la porta.', 'Parfois, je rêve encore de ce casier de l’école. Puis je me réveille et je me rappelle que quelqu’un a ouvert la porte.'),
        [[X('Ninguém mais vai te trancar em lugar nenhum.', 'Nobody’s ever locking you in anywhere again.', 'Nadie te va a volver a encerrar en ningún lado.', 'Nessuno ti chiuderà più da nessuna parte.', 'Plus personne ne t’enfermera nulle part.'), X('...Eu sei. Hoje eu sei. Valeu por dizer em voz alta.', '...I know. Today I know. Thanks for saying it out loud.', '...Lo sé. Hoy lo sé. Gracias por decirlo en voz alta.', '...Lo so. Oggi lo so. Grazie per averlo detto ad alta voce.', '...Je sais. Aujourd’hui, je le sais. Merci de l’avoir dit à voix haute.')],
          [X('E aquele valentão, você sabe que fim levou?', 'And that bully, do you know what happened to him?', '¿Y ese abusón, sabes qué fue de él?', 'E quel bullo, sai che fine ha fatto?', 'Et cette brute, tu sais ce qu’il est devenu ?'), X('Nem quero saber. Eu gasto meu tempo com gente que abre porta, não com quem fecha.', 'I don’t even want to know. I spend my time on people who open doors, not on people who shut them.', 'Ni quiero saber. Gasto mi tiempo en gente que abre puertas, no en la que las cierra.', 'Non voglio nemmeno saperlo. Spendo il mio tempo con chi apre le porte, non con chi le chiude.', 'Je ne veux même pas le savoir. Je passe mon temps avec ceux qui ouvrent les portes, pas avec ceux qui les ferment.')]],
        [X('Supera, Cadu. Já faz tempo.', 'Get over it, Cadu. It was a long time ago.', 'Supéralo, Cadu. Ya pasó mucho tiempo.', 'Fattene una ragione, Cadu. È passato tanto tempo.', 'Passe à autre chose, Cadu. Ça fait longtemps.'), X('Eu tô tentando. Seria mais fácil se você não falasse assim.', 'I’m trying. It would be easier if you didn’t talk like that.', 'Lo estoy intentando. Sería más fácil si no hablaras así.', 'Ci sto provando. Sarebbe più facile se non parlassi così.', 'J’essaie. Ce serait plus facile si tu ne parlais pas comme ça.')]),
      P(X('Meu pai fala "freguês" pra todo cliente, até pra criança. Eu acho isso a coisa mais bonita do mercado.', 'My dad says “dear customer” to every client, even kids. I think that’s the nicest thing about the market.', 'Mi papá le dice "cliente querido" a todo el mundo, hasta a los niños. Me parece lo más lindo del almacén.', 'Mio padre dice "caro cliente" a tutti, anche ai bambini. Secondo me è la cosa più bella del negozio.', 'Mon père dit « cher client » à tout le monde, même aux enfants. Je trouve que c’est ce qu’il y a de plus beau à la supérette.'),
        [[X('Vocês dois são parecidos.', 'You two are alike.', 'Ustedes dos se parecen.', 'Voi due vi somigliate.', 'Vous vous ressemblez, tous les deux.'), X('Na gentileza, espero que sim. Na teimosia também, ele diria.', 'In kindness, I hope so. In stubbornness too, he’d say.', 'En la amabilidad, ojalá. En la terquedad también, diría él.', 'Nella gentilezza, spero di sì. Anche nella testardaggine, direbbe lui.', 'Pour la gentillesse, j’espère. Pour l’entêtement aussi, dirait-il.')],
          [X('E no seu negócio, vai falar igual?', 'And at your own business, will you say it too?', 'Y en tu negocio, ¿vas a decir lo mismo?', 'E nella tua attività, lo dirai anche tu?', 'Et dans ton commerce, tu le diras aussi ?'), X('Vou. Vai ser a única coisa que eu vou copiar dele. O resto vai ser meu.', 'I will. It’ll be the only thing I copy from him. The rest will be mine.', 'Sí. Va a ser lo único que le voy a copiar. Lo demás va a ser mío.', 'Sì. Sarà l’unica cosa che copierò da lui. Il resto sarà mio.', 'Oui. Ce sera la seule chose que je copierai de lui. Le reste sera à moi.')]],
        [X('Coisa de mercadinho do interior.', 'Such a small-town market thing.', 'Cosa de almacén de pueblo.', 'Roba da negozietto di paese.', 'Un truc de petite supérette de campagne.'), X('É do interior mesmo. E tem orgulho disso. Eu também.', 'It is small-town. And proud of it. So am I.', 'Es de pueblo, sí. Y con orgullo. Yo también.', 'È di paese, sì. E ne va fiero. Anch’io.', 'C’est la campagne, oui. Et on en est fiers. Moi aussi.')]),
    ],
    obra: [
      P(X('O meu pai passa na obra todo dia "só pra ver se o pedreiro tá trabalhando". Ele tá mais animado que eu.', 'My dad stops by the construction every day “just to make sure the builder is working.” He’s more excited than I am.', 'Mi papá pasa por la obra todos los días "solo para ver si el albañil está trabajando". Está más entusiasmado que yo.', 'Mio padre passa dal cantiere ogni giorno "solo per controllare che il muratore lavori". È più emozionato di me.', 'Mon père passe au chantier tous les jours « juste pour voir si le maçon travaille ». Il est plus excité que moi.'),
        [[X('Ele tá orgulhoso de você.', 'He’s proud of you.', 'Está orgulloso de ti.', 'È orgoglioso di te.', 'Il est fier de toi.'), X('Ele disse isso pro Bené, pra Rosa e pro moço do gás. Pra mim ainda não. Mas eu ouvi.', 'He said it to Bené, to Rosa and to the gas delivery guy. Not to me yet. But I heard.', 'Se lo dijo a Bené, a Rosa y al del gas. A mí todavía no. Pero lo escuché.', 'L’ha detto a Bené, a Rosa e al tizio del gas. A me non ancora. Ma l’ho sentito.', 'Il l’a dit à Bené, à Rosa et au livreur de gaz. Pas encore à moi. Mais je l’ai entendu.')],
          [X('E você, tá com medo?', 'And you, are you scared?', '¿Y tú, tienes miedo?', 'E tu, hai paura?', 'Et toi, tu as peur ?'), X('Muito. Mas é um medo bom. Tipo quando a boia afunda.', 'A lot. But it’s a good kind of scared. Like when the bobber goes under.', 'Mucho. Pero es un miedo bueno. Como cuando se hunde la boya.', 'Tantissima. Ma è una paura bella. Come quando il galleggiante affonda.', 'Beaucoup. Mais c’est une bonne peur. Comme quand le bouchon s’enfonce.')]],
        [X('Vai falir em um mês.', 'It’ll go bust in a month.', 'Va a quebrar en un mes.', 'Fallirà in un mese.', 'Ça va faire faillite en un mois.'), X('Pode ser. Mas aí eu vou ter tentado. E você?', 'Maybe. But then I’ll have tried. What about you?', 'Puede ser. Pero entonces lo habré intentado. ¿Y tú?', 'Può darsi. Ma almeno ci avrò provato. E tu?', 'Peut-être. Mais au moins j’aurai essayé. Et toi ?')]),
      P(X('O seu Bené vai me vender o peixe. A gente fechou negócio com um aperto de mão e um café. Meu primeiro fornecedor!', 'Mr. Bené is going to sell me the fish. We closed the deal with a handshake and a coffee. My first supplier!', 'Don Bené me va a vender el pescado. Cerramos el trato con un apretón de manos y un café. ¡Mi primer proveedor!', 'Il signor Bené mi venderà il pesce. Abbiamo chiuso l’affare con una stretta di mano e un caffè. Il mio primo fornitore!', 'M. Bené va me vendre le poisson. On a conclu l’affaire avec une poignée de main et un café. Mon premier fournisseur !'),
        [[X('Primeiro de muitos.', 'The first of many.', 'El primero de muchos.', 'Il primo di tanti.', 'Le premier d’une longue série.'), X('Primeiro de muitos. Vou escrever isso na primeira página do caderno.', 'The first of many. I’m writing that on the first page of my notebook.', 'El primero de muchos. Voy a escribir eso en la primera página del cuaderno.', 'Il primo di tanti. Lo scrivo sulla prima pagina del quaderno.', 'Le premier d’une longue série. Je vais l’écrire sur la première page du carnet.')],
          [X('Pediu nota fiscal?', 'Did you ask for a receipt?', '¿Le pediste factura?', 'Hai chiesto la ricevuta?', 'Tu as demandé une facture ?'), X('Pedi! Ele riu por cinco minutos. Mas deu.', 'I did! He laughed for five minutes. But he gave me one.', '¡Sí! Se rió cinco minutos. Pero me la dio.', 'Sì! Ha riso per cinque minuti. Ma me l’ha data.', 'Oui ! Il a ri pendant cinq minutes. Mais il me l’a donnée.')]],
        [X('Peixe do Bené? Aquele lago é sujo.', 'Bené’s fish? That lake is dirty.', '¿Pescado de Bené? Ese lago está sucio.', 'Il pesce di Bené? Quel lago è sporco.', 'Le poisson de Bené ? Ce lac est sale.'), X('O lago é limpo. E o peixe é bom. Você nunca provou, né?', 'The lake is clean. And the fish is good. You’ve never tried it, have you?', 'El lago está limpio. Y el pescado es bueno. Nunca lo probaste, ¿no?', 'Il lago è pulito. E il pesce è buono. Non l’hai mai assaggiato, vero?', 'Le lac est propre. Et le poisson est bon. Tu n’y as jamais goûté, hein ?')]),
    ],
    quiosque: [
      P(X('Tô fechando no azul! Pouquinho, mas azul. Eu imprimi a planilha e colei na geladeira.', 'I’m staying in the black! Just a little, but in the black. I printed the spreadsheet and stuck it on the fridge.', '¡Estoy cerrando en positivo! Poquito, pero en positivo. Imprimí la planilla y la pegué en la heladera.', 'Sto chiudendo in attivo! Pochino, ma in attivo. Ho stampato il foglio di calcolo e l’ho attaccato al frigo.', 'Je boucle mes comptes dans le vert ! Un tout petit peu, mais dans le vert. J’ai imprimé le tableur et je l’ai collé sur le frigo.'),
        [[X('Parabéns, chefe!', 'Congratulations, boss!', '¡Felicitaciones, jefe!', 'Complimenti, capo!', 'Félicitations, patron !'), X('Chefe... ninguém nunca me chamou assim. Chama de novo? Brincadeira. ...Chama.', 'Boss... nobody’s ever called me that. Say it again? Just kidding. ...Say it.', 'Jefe... nadie me dijo así nunca. ¿Me lo dices otra vez? Es broma. ...Dímelo.', 'Capo... nessuno mi ha mai chiamato così. Lo ripeti? Scherzo. ...Ripetilo.', 'Patron... personne ne m’a jamais appelé comme ça. Tu le redis ? Je rigole. ...Redis-le.')],
          [X('E o que vem agora?', 'And what’s next?', '¿Y ahora qué sigue?', 'E adesso cosa viene?', 'Et maintenant, c’est quoi la suite ?'), X('Um toldo maior. E um banquinho pro meu pai sentar quando vem "fiscalizar".', 'A bigger awning. And a little stool for my dad to sit on when he comes to “inspect.”', 'Un toldo más grande. Y un banquito para que mi papá se siente cuando viene a "fiscalizar".', 'Una tenda più grande. E uno sgabello per mio padre quando viene a "ispezionare".', 'Un plus grand auvent. Et un petit tabouret pour mon père quand il vient « inspecter ».')]],
        [X('Azul pouquinho não é lucro.', 'A little in the black isn’t profit.', 'Poquito en positivo no es ganancia.', 'Un pochino in attivo non è guadagno.', 'Un tout petit peu dans le vert, ce n’est pas du bénéfice.'), X('É sim. Pergunta pra qualquer um que já começou do zero.', 'Yes, it is. Ask anyone who’s ever started from scratch.', 'Sí que lo es. Pregúntale a cualquiera que empezó de cero.', 'Sì che lo è. Chiedilo a chiunque sia partito da zero.', 'Si, c’en est. Demande à n’importe qui qui est parti de zéro.')]),
      P(X('Uma senhora pediu um espetinho e disse que era o melhor peixe que ela comeu desde que o marido morreu. Eu não sabia o que fazer, só dei outro.', 'A lady ordered a skewer and said it was the best fish she’d had since her husband died. I didn’t know what to do, so I just gave her another one.', 'Una señora pidió una brocheta y dijo que era el mejor pescado que había comido desde que murió su marido. No supe qué hacer, solo le di otra.', 'Una signora ha ordinato uno spiedino e ha detto che era il pesce più buono che avesse mangiato da quando è morto il marito. Non sapevo cosa fare, gliene ho dato un altro.', 'Une dame a commandé une brochette et a dit que c’était le meilleur poisson qu’elle avait mangé depuis la mort de son mari. Je ne savais pas quoi faire, je lui en ai juste donné une autre.'),
        [[X('Você fez exatamente o certo.', 'You did exactly the right thing.', 'Hiciste exactamente lo correcto.', 'Hai fatto esattamente la cosa giusta.', 'Tu as fait exactement ce qu’il fallait.'), X('É isso que eu quero que o quiosque seja. Um lugar onde a pessoa sai melhor do que chegou.', 'That’s what I want the kiosk to be. A place where people leave better than they came.', 'Eso es lo que quiero que sea el quiosco. Un lugar donde la gente se va mejor de lo que llegó.', 'È questo che voglio che sia il chiosco. Un posto da cui si esce meglio di come si è arrivati.', 'C’est ce que je veux que le kiosque soit. Un endroit d’où l’on repart mieux qu’on est arrivé.')],
          [X('Anotou isso na planilha?', 'Did you write that down in the spreadsheet?', '¿Lo anotaste en la planilla?', 'L’hai segnato nel foglio di calcolo?', 'Tu l’as noté dans le tableur ?'), X('Anotei numa coluna nova: "clientes que voltam". Ela voltou ontem.', 'I put it in a new column: “customers who come back.” She came back yesterday.', 'Lo anoté en una columna nueva: "clientes que vuelven". Volvió ayer.', 'L’ho messo in una colonna nuova: "clienti che tornano". È tornata ieri.', 'Je l’ai mis dans une nouvelle colonne : « clients qui reviennent ». Elle est revenue hier.')]],
        [X('Dando espetinho de graça? Assim você quebra.', 'Giving skewers away for free? You’ll go broke like that.', '¿Regalando brochetas? Así vas a quebrar.', 'Regali gli spiedini? Così fallisci.', 'Tu donnes des brochettes gratuites ? Tu vas couler comme ça.'), X('Um espetinho não quebra ninguém. Gente sem coração, talvez quebre.', 'One skewer won’t break anyone. Heartless people might.', 'Una brocheta no quiebra a nadie. La gente sin corazón, quizás sí.', 'Uno spiedino non manda in rovina nessuno. La gente senza cuore, forse sì.', 'Une brochette, ça ne ruine personne. Les gens sans cœur, peut-être.')]),
      P(X('Meu pai faz questão de pagar toda água de coco que toma no quiosque. Diz que é "pra dar exemplo pros outros fregueses".', 'My dad insists on paying for every coconut water he drinks at the kiosk. He says it’s “to set an example for the other customers.”', 'Mi papá se empeña en pagar cada agua de coco que toma en el quiosco. Dice que es “para dar el ejemplo a los otros clientes”.', 'Mio padre ci tiene a pagare ogni acqua di cocco che beve al chiosco. Dice che è “per dare l’esempio agli altri clienti”.', 'Mon père tient à payer chaque eau de coco qu’il boit au kiosque. Il dit que c’est « pour donner l’exemple aux autres clients ».'),
        [[X('Ele é o seu fã número um.', 'He’s your number one fan.', 'Es tu fan número uno.', 'È il tuo fan numero uno.', 'C’est ton fan numéro un.'), X('Número dois. O número um tá aqui na minha frente, eu acho.', 'Number two. Number one is right here in front of me, I think.', 'Número dos. El número uno está aquí enfrente, creo.', 'Numero due. Il numero uno ce l’ho qui davanti, credo.', 'Numéro deux. Le numéro un est juste devant moi, je crois.')],
          [X('E o mercado, sem você de tarde?', 'And the market, without you in the afternoons?', '¿Y el almacén, sin ti por la tarde?', 'E il negozio, senza di te il pomeriggio?', 'Et la supérette, sans toi l’après-midi ?'), X('De manhã eu continuo lá. Eu não ia deixar ele sozinho. Só não é mais o meu sonho, é o dele.', 'I’m still there in the mornings. I wasn’t going to leave him alone. It’s just not my dream anymore, it’s his.', 'Por la mañana sigo ahí. No lo iba a dejar solo. Solo que ya no es mi sueño, es el suyo.', 'La mattina ci sono ancora. Non lo avrei lasciato da solo. Solo che non è più il mio sogno, è il suo.', 'Le matin, j’y suis toujours. Je n’allais pas le laisser seul. C’est juste que ce n’est plus mon rêve, c’est le sien.')]],
        [X('Pai pagando o filho? Que vergonha.', 'A dad paying his own son? How embarrassing.', '¿Un padre pagándole al hijo? Qué vergüenza.', 'Un padre che paga il figlio? Che vergogna.', 'Un père qui paie son fils ? Quelle honte.'), X('Vergonha nenhuma. Ele tá orgulhoso. Você que não entendeu.', 'No shame at all. He’s proud. You’re the one who didn’t get it.', 'Ninguna vergüenza. Está orgulloso. Eres tú el que no entendió.|Ninguna vergüenza. Está orgulloso. Eres tú la que no entendió.', 'Nessuna vergogna. È orgoglioso. Sei tu che non hai capito.', 'Aucune honte. Il est fier. C’est toi qui n’as pas compris.')]),
    ],
  };
  const OI_NAMORO = [
    X('Oi... Ainda fico nervoso quando você chega. Bom nervoso.', 'Hi... I still get nervous when you show up. Good nervous.', 'Hola... Todavía me pongo nervioso cuando llegas. Nervioso bueno.', 'Ciao... Mi emoziono ancora quando arrivi. Un’emozione bella.', 'Salut... Je suis encore nerveux quand tu arrives. Nerveux dans le bon sens.'),
    X('Separei o melhor pedaço do dia pra você. Na planilha tem até uma coluna com o seu nome.', 'I saved the best part of my day for you. There’s even a column with your name on the spreadsheet.', 'Te guardé la mejor parte del día. En la planilla hay hasta una columna con tu nombre.', 'Ti ho tenuto la parte migliore della giornata. Nel foglio di calcolo c’è perfino una colonna col tuo nome.', 'Je t’ai gardé le meilleur moment de la journée. Dans le tableur, il y a même une colonne à ton nom.'),
    X('Meu pai perguntou de você três vezes hoje. Eu disse que você tava bem. Tá, né?', 'My dad asked about you three times today. I said you were fine. You are, right?', 'Mi papá preguntó por ti tres veces hoy. Le dije que estabas bien. Lo estás, ¿no?', 'Mio padre oggi ha chiesto di te tre volte. Gli ho detto che stavi bene. È così, vero?', 'Mon père a demandé de tes nouvelles trois fois aujourd’hui. J’ai dit que tu allais bien. C’est vrai, hein ?'),
  ];
  // as falas REATIVAS: o que está acontecendo na cidade (uma de cada vez, uma vez cada)
  const REAGE = {
    rosaEnf: X('A Rosa virou enfermeira! O caixa ficou quietinho. Eu fiz um cartaz de "parabéns" e ela chorou. Ela chora com tudo, mas dessa vez valeu.', 'Rosa became a nurse! The register got so quiet. I made a “congratulations” sign and she cried. She cries at everything, but this time it was worth it.', '¡Rosa se volvió enfermera! La caja quedó silenciosa. Hice un cartel de "felicitaciones" y lloró. Llora por todo, pero esta vez valió la pena.', 'Rosa è diventata infermiera! La cassa è diventata silenziosissima. Ho fatto un cartello di "congratulazioni" e ha pianto. Piange per tutto, ma stavolta ne valeva la pena.', 'Rosa est devenue infirmière ! La caisse est devenue toute silencieuse. J’ai fait une pancarte « félicitations » et elle a pleuré. Elle pleure pour tout, mais cette fois, ça valait le coup.'),
    valdemar: X('Você viu a reforma do lanche do seu Valdemar? Eu fui lá só pra ver como ele organizou o balcão novo. Ele me expulsou. Com carinho.', 'Did you see Mr. Valdemar’s snack bar renovation? I went just to see how he set up the new counter. He kicked me out. Affectionately.', '¿Viste la reforma de la lonchería de don Valdemar? Fui solo para ver cómo organizó el mostrador nuevo. Me echó. Con cariño.', 'Hai visto la ristrutturazione del chiosco del signor Valdemar? Sono andato solo per vedere come ha sistemato il bancone nuovo. Mi ha cacciato. Con affetto.', 'Tu as vu la rénovation du snack de M. Valdemar ? J’y suis allé juste pour voir comment il avait organisé le nouveau comptoir. Il m’a mis dehors. Affectueusement.'),
    carla: X('A Carla abriu a pizzaria dela! Começou do zero, igual eu quero. Eu fui lá e fiquei olhando o cardápio meia hora. Ela achou que eu era fiscal.', 'Carla opened her own pizzeria! She started from scratch, just like I want to. I went there and stared at the menu for half an hour. She thought I was an inspector.', '¡Carla abrió su propia pizzería! Empezó de cero, como yo quiero. Fui y me quedé mirando el menú media hora. Pensó que yo era inspector.', 'Carla ha aperto la sua pizzeria! È partita da zero, come voglio io. Sono andato e ho guardato il menù per mezz’ora. Ha pensato che fossi un ispettore.', 'Carla a ouvert sa propre pizzeria ! Elle est partie de zéro, comme je veux le faire. J’y suis allé et j’ai regardé la carte pendant une demi-heure. Elle a cru que j’étais inspecteur.'),
    trabalha: X('Como tá o caixa? Se alguém te der nota de cem pra pagar um chiclete, é o seu Jairo. Ele faz isso de propósito.', 'How’s the register going? If someone hands you a 100-real bill to pay for gum, it’s Mr. Jairo. He does it on purpose.', '¿Cómo va la caja? Si alguien te da un billete de cien para pagar un chicle, es don Jairo. Lo hace a propósito.', 'Come va alla cassa? Se qualcuno ti dà una banconota da cento per pagare una gomma, è il signor Jairo. Lo fa apposta.', 'Ça va, la caisse ? Si quelqu’un te tend un billet de cent pour payer un chewing-gum, c’est M. Jairo. Il le fait exprès.'),
    chuva: X('Dia de chuva é dia de peixe mordendo. E de ninguém na rua. Bom pra pescar, ruim pra vender. Tá anotado.', 'Rainy days are biting days. And nobody’s out on the street. Good for fishing, bad for selling. Noted.', 'Día de lluvia es día de pique. Y de nadie en la calle. Bueno para pescar, malo para vender. Anotado.', 'Giorno di pioggia, giorno di abboccate. E nessuno per strada. Buono per pescare, pessimo per vendere. Annotato.', 'Jour de pluie, jour de touches. Et personne dans la rue. Bon pour pêcher, mauvais pour vendre. C’est noté.'),
    namoraOutro: X('Fiquei sabendo que você tá namorando. Fico feliz por você, de verdade. A cidade inteira sabe, você sabe como é.', 'I heard you’re seeing someone. I’m happy for you, really. The whole town knows, you know how it is.', 'Me enteré de que estás de novio. Me alegro por ti, de verdad. Toda la ciudad lo sabe, ya sabes cómo es.|Me enteré de que estás de novia. Me alegro por ti, de verdad. Toda la ciudad lo sabe, ya sabes cómo es.', 'Ho saputo che stai con qualcuno. Sono contento per te, davvero. Lo sa tutta la città, sai com’è.', 'J’ai appris que tu sortais avec quelqu’un. Je suis content pour toi, vraiment. Toute la ville le sait, tu sais comment c’est.'),
    racha: X('Fiquei sabendo do seu último jogo. Eu não entendo muito de futebol, mas entendo de gente feliz. Você tava.', 'I heard about your last game. I don’t understand much about football, but I understand happy people. You were.', 'Me enteré de tu último partido. No entiendo mucho de fútbol, pero entiendo de gente feliz. Tú lo estabas.', 'Ho saputo della tua ultima partita. Non capisco molto di calcio, ma capisco le persone felici. Tu lo eri.', 'J’ai entendu parler de ton dernier match. Je ne m’y connais pas trop en foot, mais je m’y connais en gens heureux. Tu l’étais.'),
    presente: X('Dois anos depois e você é jogador de verdade! Eu guardei o recorte do jornal. Tá no caderno, do lado da planilha.|Dois anos depois e você é jogadora de verdade! Eu guardei o recorte do jornal. Tá no caderno, do lado da planilha.', 'Two years later and you’re a real player! I kept the newspaper clipping. It’s in my notebook, next to the spreadsheet.', '¡Dos años después y eres jugador de verdad! Guardé el recorte del diario. Está en el cuaderno, al lado de la planilla.|¡Dos años después y eres jugadora de verdad! Guardé el recorte del diario. Está en el cuaderno, al lado de la planilla.', 'Due anni dopo e sei un giocatore vero! Ho conservato il ritaglio di giornale. È nel quaderno, accanto al foglio di calcolo.|Due anni dopo e sei una giocatrice vera! Ho conservato il ritaglio di giornale. È nel quaderno, accanto al foglio di calcolo.', 'Deux ans plus tard, et tu es un vrai joueur ! J’ai gardé la coupure de journal. Elle est dans le carnet, à côté du tableur.|Deux ans plus tard, et tu es une vraie joueuse ! J’ai gardé la coupure de journal. Elle est dans le carnet, à côté du tableur.'),
  };
  // as roupas: [modelo, cores] (o modelo do fase2.js)
  const ROUPAS = {
    mercado: [0, ['#c8352b', '#2a3f66', '#f2f2ee', '#f2f2ee']],            // a camiseta vermelha e a calça azul (com o avental verde do mercado)
    casual: [0, ['#3a7ab8', '#2a2a30', '#f2f2ee', '#f2f2ee']],             // a camiseta azul e a calça escura
    pesca: [0, ['#3a8a6a', '#d8c39a', '#f2f2ee', '#f2f2ee']],              // a do lago (a mesma do pesca.js), com o boné
    quiosque: [0, ['#f2c230', '#2a3f66', '#f2f2ee', '#f2f2ee']],           // a camiseta amarela do quiosque, com o avental laranja
    encontro: [6, ['#dfeaf2', '#2a3f66', '#f2f2ee', '#f2f2ee']],           // a camisa social azul-clarinha
    colete: [0, ['#f2c230', '#1c1c1f', '#1c1c1f', '#f2f2ee']],             // o colete do racha (depois do jogo)
  };
  const VEL_C = 1.7;
  const H_MERC = 7.75, H_MERC_SAI = 15, H_LIBERA = 21 + 50 / 60, H_MERC_FIM = 23;   // os mesmos do mercado.js
  const K = { x: -44, z: 74.5 };                                               // o QUIOSQUE (a obra e a inauguração) na beira sul do lago, de frente para a água
  const BANCO_C = [12.8, -10.1];                                               // o banco dele na praça (o da beira da avenida: dá para contar quem passa)
  const LUGAR_PESCA = { x: -53.55, z: 55.35 };                                  // em pé no píer, do lado do lugar do pesca.js (onde ele senta para pescar)
  // a aparência dele (a mesma do mercado.js e do pesca.js)
  function apCadu() {
    const acha = (lista, n) => Math.max(0, (lista || []).findIndex((x) => x.nome === n));
    return { pele: (typeof PELES_FITZ !== 'undefined' && PELES_FITZ[3]) ? PELES_FITZ[3].cor : '#946042', cabelo: (typeof CORES_CABELO !== 'undefined' && CORES_CABELO[1]) ? CORES_CABELO[1].cor : '#2a1a10',
      estilo: acha(typeof ESTILOS_CABELO !== 'undefined' ? ESTILOS_CABELO : [], 'Franja'), rosto: acha(typeof ROSTOS !== 'undefined' ? ROSTOS : [], 'Padrão'), labio: 2, barba: 0 };
  }
  // o seu Raimundo (o mesmo do mercado.js): grisalho, cavanhaque com bigode e os mesmos óculos do filho
  function apPai() {
    const acha = (lista, n) => Math.max(0, (lista || []).findIndex((x) => x.nome === n));
    const g = (typeof CORES_CABELO !== 'undefined' && CORES_CABELO[6]) ? CORES_CABELO[6].cor : '#9a9a9a';
    return { pele: (typeof PELES_FITZ !== 'undefined' && PELES_FITZ[3]) ? PELES_FITZ[3].cor : '#946042', cabelo: g, estilo: acha(typeof ESTILOS_CABELO !== 'undefined' ? ESTILOS_CABELO : [], 'Ralo'),
      rosto: acha(typeof ROSTOS !== 'undefined' ? ROSTOS : [], 'Sério'), labio: 2, barba: acha(typeof ESTILOS_BARBA !== 'undefined' ? ESTILOS_BARBA : [], 'Cavanhaque com bigode'), corBarba: g };
  }
  // as habilidades dele no gol: péssimo no começo (2,2), melhora 0,55 por jogo até 7,2; o resto é fraco e quase não muda
  function habCadu(jogos) {
    const gk = Math.min(7.2, 2.2 + 0.55 * (jogos | 0)), m = Math.min(1.5, (jogos | 0) * 0.15);
    return { goleiro: Math.round(gk * 10) / 10, defesa: 3 + m, desarme: 2, forca: 3, resistencia: 3 + m, recuperacao: 3, velocidade: 3, chute: 2, efeito: 2, passe: 3 + m, cruzamento: 2, drible: 1, dominio: 2 + m, cabeceio: 2, finalizacao: 1 };
  }

  function criar(api) {
    const S = api.S, fala = api.fala, esperar = api.esperar, andar = api.andar;
    const preto = async (v, ms) => { if (!v) await esperar(160); return api.preto(v, ms); };
    const M = { A: null, roupa: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0, rotas: {}, ocultos: [], eCache: null, vis: {}, casa: null, depois: null };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();                                     // 0 = segunda ... 5 = sábado, 6 = domingo
    const dsDe = (n) => api.diaSemanaDe(n);
    const CA = () => { const d = dd(); return d.cadu || (d.cadu = { oi: false, convite30: null, cena30: null, nome: null, convite60: null, cena60: null, obra: 0, convite100: null, cena100: null, quiosque: 0, encontros: 0, encontro: null, bolos: 0, fechou: false, namorando: null, jogo: null, jogos: 0, semGol: 0, convidouJogo: false, reage: {} }); };
    const nomeC = () => T(TX.nome);
    const tt = (k) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s.split('{0}').join(api.nomeJog()); };
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.cadu = { A, nome: nomeC(), voz: 2 }; }
    function registrarExtra(chave, A, nome, voz) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[chave] = { A, nome, voz }; }
    const cam = (c) => api.camCena(c), Dr = () => S().dir;             // (8.2.3) Dr(): o diretor das cenas (direcao.js)
    const somarC = (n) => api.Amizade.somar('cadu', n);
    const gravar = () => api.gravar(dd().ponto || 'chegada');
    const colCidade = () => { const s = S(); return s.fora ? s.fora.col : s.col; };
    const grupoCidade = () => S().grupoCidade || S().grupo;
    const conheceu = () => { const m = dd().mercado; return !!(m && (m.conheceu || m.apresentou || m.reconheceu)); };
    const h1 = () => { try { return api.historia().ler('fase1') || {}; } catch (e) { return {}; } };
    const salvou = () => { const c = h1().cadu; return !!(c && c.salvou); };

    // ================================================================ A FASE: antes · obra (depois dos 60) · quiosque (depois dos 100)
    function fase(n) { n = n == null ? dia() : n; const c = CA(); if (c.quiosque && n >= c.quiosque) return 'quiosque'; if (c.obra && n >= c.obra) return 'obra'; return 'antes'; }
    const temQuiosque = () => !!CA().cena100 || !!M.quiosqueCena;
    const nomeNegocio = () => (NOMES[CA().nome] || NOMES.cadu).placa;
    // o jogador trabalha no mercado nesse dia (o Cadu volta às 21h50 para fechar com ele)
    const trabalhaMerc = (n) => api.empregoEscolhido() === 'mercado' && dsDe(n) <= 4 && n >= 2;

    // ================================================================ AS FUNÇÕES DE CENA (as mesmas da Rosa)
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('cadu'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); if (api.cenaNoLimpo) api.cenaNoLimpo(); }
    function terminar() { M.ultMsg = Math.max(M.ultMsg, performance.now() + 25000); M.cena = false;   /* (a próxima mensagem dele espera ~40 s depois de uma cena) */ M.zona = null; M.fica = null; devolverOcultos(); { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return;
      for (const A of s.npcs) { if (!A || A === M.A || A.tipo === 'cena' || A.oculto || (M.fica && M.fica.includes(A))) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; }
    function prop(o, pai) { (pai || S().grupo).add(o); M.props.push(o); return o; }
    function luz(cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); S().grupo.add(l); M.luzes.push(l); return l; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; A.correndo = false; A.rota = null; }
    function levantarAtor(A, x, z) { A.sentado = false; A.chao = false; A.assento = 0.52; A.gesto = null; A.comendo = 0; if (x != null) { A.x = x; A.z = z; } chao(A); }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function soltar(o) { if (o && o.parent) o.parent.remove(o); }
    function sentarA(A, a) { api.sentarAtor(A, a); A.y = 0; }
    const G = () => new api.Geo();
    const malha = (g) => g.malha(api.MAT);
    function grupoDe(g, y) { const m = malha(g); if (y) m.position.y = y; const gr = new THREE.Group(); gr.add(m); return gr; }
    function placaMesh(txt, fundo, cor, w, h) { const tex = api.guardar(api.texLetreiro(txt, fundo, cor, w, h)); return new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(w, h)), api.guardar(new THREE.MeshLambertMaterial({ map: tex }))); }

    // ================================================================ OS OBJETOS dele
    // o caderno de planos (capa verde, as páginas quadriculadas com riscos de tabela)
    function cadernoMesh(aberto) {
      const g = G();
      if (aberto) { g.box(0.3, 0.02, 0.22, '#2f7a4a', 0, 0.1, 0); g.box(0.14, 0.006, 0.2, '#f4f4ec', -0.075, 0.12, 0); g.box(0.14, 0.006, 0.2, '#f4f4ec', 0.075, 0.12, 0); for (let i = 0; i < 4; i++) { g.box(0.1, 0.004, 0.006, '#7aa0c8', -0.075, 0.125, -0.07 + i * 0.045); g.box(0.1, 0.004, 0.006, '#c8352b', 0.075, 0.125, -0.07 + i * 0.045); } }
      else { g.box(0.16, 0.03, 0.22, '#2f7a4a', 0, 0.1, 0); g.box(0.15, 0.032, 0.012, '#f4f4ec', 0.004, 0.1, 0.104); }
      return grupoDe(g, -0.1);
    }
    function livroMesh() { const g = G(); g.box(0.2, 0.03, 0.28, '#2a3f66', 0, 0.1, 0); g.box(0.19, 0.032, 0.27, '#f4f4ec', 0.004, 0.1, 0); g.box(0.12, 0.004, 0.05, '#f2c230', 0, 0.118, -0.08); return grupoDe(g, -0.1); }
    // o contador de pessoas (o "tec-tec" de mão)
    function contadorMesh() { const g = G(); g.box(0.07, 0.07, 0.05, '#c9ced4', 0, -0.04, 0); g.box(0.03, 0.02, 0.03, '#c8352b', 0, 0.0, 0); g.box(0.04, 0.02, 0.012, '#1c1c1f', 0, -0.04, 0.03); return grupoDe(g); }
    // a caixa de pesca aberta (no degrau) com as iscas coloridas
    function caixaPescaMesh() { const g = G(); g.box(0.36, 0.12, 0.22, '#3a6a8a', 0, 0, 0); g.box(0.34, 0.01, 0.2, '#2a2a30', 0, 0.12, 0); for (let i = 0; i < 6; i++) g.box(0.04, 0.03, 0.05, ['#f2c230', '#c8352b', '#3fb7b0', '#e86a9a', '#6cae3e', '#f4f4ec'][i], -0.13 + i * 0.052, 0.12, (i % 2 ? 0.04 : -0.04)); return grupoDe(g); }
    // uma vara de pesca (a dos encontros e da cena 30)
    function varaMesh() { const g = G(); g.box(0.03, 0.03, 1.7, '#5a3a22', 0, 0, -0.85); g.box(0.07, 0.07, 0.08, '#2a2a30', 0, 0, -0.3); g.box(0.012, 0.012, 0.9, '#c9ced4', 0, 0, -1.6); return grupoDe(g); }
    function oculosEm(A) {
      if (!A || !A.m || A.oculosM) return;
      const kc = (A.opt && A.opt.cabecao) || 1, Lg = new Lote(), c = 0x111118;
      const xf = 0.258 * kc, yo = 1.36 + 0.245 * kc + 0.035, zo = 0.0975 * kc, gw = 0.17 * kc, gh = 0.15 * kc, e = 0.03 * kc, d = 0.04 * kc;
      for (const sz of [-1, 1]) {
        const zc = sz * zo;
        Lg.caixa(d, e, gw, c, xf, yo + gh / 2 - e / 2, zc); Lg.caixa(d, e, gw, c, xf, yo - gh / 2 + e / 2, zc);
        Lg.caixa(d, gh, e, c, xf, yo, zc - gw / 2 + e / 2); Lg.caixa(d, gh, e, c, xf, yo, zc + gw / 2 - e / 2);
        Lg.caixa(0.03 * kc, e, 0.09 * kc, c, 0.25 * kc, yo + 0.04 * kc, sz * 0.215 * kc);
        Lg.caixa(0.24 * kc, e, e, c, 0.13 * kc, yo + 0.04 * kc, sz * 0.256 * kc);
      }
      Lg.caixa(d, e, 0.06 * kc, c, xf, yo + 0.03 * kc, 0);
      const m = Lg.malha(MAT_CORES); A.m.corpo.add(m); A.oculosM = m;
    }
    function aventalEm(A, cor, faixa) { const g = G(); g.box(0.05, 0.62, 0.46, cor || '#1f7a4d', 0.17, 0.55, 0); g.box(0.04, 0.05, 0.5, faixa || '#f2c230', 0.18, 0.86, 0); g.box(0.02, 0.08, 0.14, '#f2f2ee', 0.2, 1.1, -0.1); const m = malha(g); A.m.corpo.add(m); return m; }
    function boneEm(A) { const g = G(); g.box(0.54, 0.13, 0.55, '#2a6a8a', -0.02, 1.9, 0); g.box(0.24, 0.035, 0.42, '#2a6a8a', 0.34, 1.9, 0); g.box(0.1, 0.06, 0.12, '#f2f2ee', 0.25, 1.95, 0); const m = malha(g); A.m.corpo.add(m); return m; }
    function criarCadu(roupa) {
      const R = ROUPAS[roupa] || ROUPAS.casual, A = api.criarNPCFixo(apCadu(), false, R[0], R[1]);
      oculosEm(A);
      if (roupa === 'mercado') aventalEm(A); else if (roupa === 'quiosque') aventalEm(A, '#e8742a', '#f4f4ec'); else if (roupa === 'pesca') boneEm(A);
      return A;
    }
    function criarPaiAtor(cores) {
      const A = api.criarNPCFixo(apPai(), false, 6, cores || ['#e8e2d0', '#3a3a3e', '#f2f2ee', '#f2f2ee']); oculosEm(A); aventalEm(A);
      A.tipo = 'cena'; registrarExtra('pai', A, T(TX.pai), 3); return A;
    }

    // ================================================================ OS LUGARES dele
    function portaC() {
      const C = api.casaCadu ? api.casaCadu() : null; if (!C) return null; const s = C.porta ? C.porta.s : 1;
      return { C, s, dentro: { x: C.x, z: C.z - s * 0.9 }, porta: { x: C.x, z: C.z + s * 0.3 }, rua: { x: C.sx, z: C.sz + s * 0.9 } };
    }
    const PORTA = (nome) => (api.PORTAS || []).find((p) => p.nome === nome) || null;
    const frente = (a, d) => ({ x: a.x + Math.cos(a.yaw) * d, z: a.z - Math.sin(a.yaw) * d });
    function bancoPraca() { const L = S().bancos || []; return L.find((B) => Math.hypot(B.x - BANCO_C[0], B.z - BANCO_C[1]) < 0.8 && B.lugares && B.lugares.length) || null; }
    function bancoDeque() { const D = api.DEQUE_OESTE, bx = D.x1 - 0.42, cz = (D.z0 + D.z1) / 2; return (S().assentos || []).filter((a) => Math.abs(a.x - bx) < 0.4 && Math.abs(a.z - cz) < 0.6).sort((a, b) => a.z - b.z); }
    function lugar(id) {
      const Pc = portaC(), PI = api.PIER, zM = (PI.z0 + PI.z1) / 2;
      if (id === 'casa') return Pc ? { x: Pc.dentro.x, z: Pc.dentro.z, casa: true } : null;
      if (id === 'varanda') return Pc ? { x: Pc.C.x + 0.55, z: Pc.C.z + Pc.s * 0.85, yaw: yawPara(0, Pc.s) } : null;   // sentado no degrau, olhando a rua
      if (id === 'mercado') { const P = PORTA('supermercado'); return P ? { x: P.x, z: P.z + 0.15, porta: P.nome } : null; }
      if (id === 'mercFora') { const P = PORTA('supermercado'); return P ? { x: P.x + 2.3, z: P.z - 1.2, yaw: yawPara(-1, 0.6) } : null; }
      if (id === 'praca') { const B = bancoPraca(); if (!B) return null; const a = B.lugares[0]; return { x: a.x, z: a.z, a, B, yaw: a.yaw }; }
      if (id === 'vitrine') { const P = PORTA('restaurante'); return P ? { x: P.x + 2.4, z: P.z - 1.05, yaw: yawPara(0, 1) } : null; }   // na calçada, de frente para a vitrine do restaurante
      if (id === 'pier' || id === 'encPier') return { x: LUGAR_PESCA.x, z: LUGAR_PESCA.z, meio: { x: PI.x0 + 3.2, z: zM }, pier: true };
      if (id === 'encDeque') { const b = bancoDeque(), a = b[0]; return a ? { x: a.x - 0.75, z: a.z, a } : null; }
      if (id === 'obra') return { x: K.x + 2.6, z: K.z - 2.5, yaw: yawPara(-0.7, 1) };
      if (id === 'cenaQ') return { x: K.x - 1.2, z: K.z - 2.4, yaw: yawPara(0, 1) };
      if (id === 'quiosque') return { x: K.x - 0.4, z: K.z + 0.2, yaw: yawPara(0, -1), via: [{ x: K.x + 2.8, z: K.z + 2.3 }, { x: K.x + 1.55, z: K.z + 0.95 }] };   // atrás do balcão (entra pelo fundo)
      if (id === 'jogoS') { const P = api.sintetico ? api.sintetico() : null; return P ? { x: P.x - 2.2, z: P.z - 0.85, yaw: Math.PI / 2 } : null; }   // do lado de fora do portão, perto de onde o João espera
      if (id === 'jogoF') { const B = api.BIEL; return B ? { x: B.x + 1.85, z: B.z - 0.75, yaw: Math.PI / 2 } : null; }
      return null;
    }
    const LUGAR_ENC = { pier: 'encPier', casa: 'casa', deque: 'encDeque', role: 'encPier' };
    const HORA_ENC = { pier: 17, casa: 19, deque: 20, role: 17 };
    const DS_ENC = { pier: 5, casa: 6, deque: 4, role: 5 };

    // ================================================================ OS CAMINHOS (os mesmos da Rosa: reto, em L ou pela grade da cidade)
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b), Pc = portaC(); if (!A0 || !B0 || !S().rede || !Pc) return null;   // (sem guardar: a rede pode chegar depois)
      const PI = api.PIER, basePier = { x: PI.x1 + 1.1, z: (PI.z0 + PI.z1) / 2 };
      const emCasa = (id) => id === 'casa' || id === 'varanda';
      const fora = (id, L0) => emCasa(id) ? Pc.rua : L0.pier ? basePier : L0.via ? L0.via[0] : { x: L0.x, z: L0.z };
      const de = fora(a, A0), para = fora(b, B0);
      let pts = [];
      if (a === 'casa') pts.push(Pc.dentro, Pc.porta);
      else if (A0.pier) pts.push({ x: A0.x, z: A0.z }, A0.meio);
      else if (A0.via) pts.push({ x: A0.x, z: A0.z }, ...A0.via.slice().reverse());
      else pts.push({ x: A0.x, z: A0.z });
      pts.push({ x: de.x, z: de.z });
      if (!(emCasa(a) && emCasa(b))) {
        const at = atalho(de, para);
        if (at) pts = pts.concat(at);
        else try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
        pts.push({ x: para.x, z: para.z });
      } else pts = [pts[0], Pc.porta];
      if (b === 'casa') pts.push(Pc.porta, Pc.dentro);
      else if (B0.pier) pts.push(B0.meio, { x: B0.x, z: B0.z });
      else if (B0.via) pts.push(...B0.via, { x: B0.x, z: B0.z });
      else pts.push({ x: B0.x, z: B0.z });
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL_C));
    }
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
      const X0 = -120, Z0 = -76, W = 240, H = 160, b = new Uint8Array(W * H);
      for (const c of colCidade() || []) for (let i = Math.max(0, Math.floor(c.x0 - 0.6 - X0)); i <= Math.min(W - 1, Math.floor(c.x1 + 0.6 - X0)); i++) for (let k = Math.max(0, Math.floor(c.z0 - 0.6 - Z0)); k <= Math.min(H - 1, Math.floor(c.z1 + 0.6 - Z0)); k++) b[k * W + i] = 1;
      if (api.dentroLago) for (let i = 0; i < W; i++) for (let k = 0; k < H; k++) if (api.dentroLago(X0 + i + 0.5, Z0 + k + 0.5, 1.4)) b[k * W + i] = 1;
      return (M.grade = { X0, Z0, W, H, b });
    }
    function atalho(de, para) {
      if (segLivre(de, para)) return [];
      for (const m of [{ x: de.x, z: para.z }, { x: para.x, z: de.z }]) if (segLivre(de, m) && segLivre(m, para)) return [m];
      const Gd = grade(), cel = (p) => { const i = Math.floor(p.x - Gd.X0), k = Math.floor(p.z - Gd.Z0); return (i < 0 || k < 0 || i >= Gd.W || k >= Gd.H) ? -1 : k * Gd.W + i; };
      const livre = (c) => c >= 0 && !Gd.b[c];
      const perto = (c0) => { if (c0 < 0) return -1; if (livre(c0)) return c0; const i0 = c0 % Gd.W, k0 = Math.floor(c0 / Gd.W); for (let r = 1; r < 4; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < Gd.W && k < Gd.H && !Gd.b[k * Gd.W + i]) return k * Gd.W + i; } return -1; };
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
    function zerarRotas() { M.rotas = {}; M.grade = null; M.eCache = null; M.agCache = null; }

    // ================================================================ A AGENDA (a posição sai da hora; as caminhadas levam o tempo de verdade)
    //   L = [[lugar, até que horas fica, hora em que chega]]. vai(id, chega, fica) adianta a saída do lugar anterior para ele CHEGAR na
    //   hora; se ele chegaria em casa só para sair de novo logo depois, pula a casa e vai direto (assim ninguém chega atrasado no
    //   encontro porque "passou em casa"). Uma agenda por dia: a fase, o jogo, os convites e o encontro escolhem qual.
    function dur(a, b) { if (a === b) return 0; const R = rotaEntre(a, b); return R ? R.dur : 0; }
    const conviteDoDia = (C, cena, n) => !!(C && C.dia === n && !cena);
    function encontroDoDia(n) { const c = CA(), E = c.encontro; return E && !E.feito && E.dia === n ? E : null; }
    function jogoDoDia(n) { const c = CA(), J = c.jogo; if (!J || J.dia !== n) return null; const h = J.hora != null ? J.hora : api.horaDoFutebol(); return { tipo: J.tipo, h, fim: J.canc != null ? Math.max(h - 0.4, J.canc + 0.05) : h + 1.5, feito: !!J.feito }; }   // (9.6.2) hora e canc: o futsal que a chuva adiou (quadraChuva.js)
    function agendaDoDia(n) {
      n = n == null ? dia() : n;
      const c = CA(), kc = chaveAg(n, c);
      if (M.agCache && M.agCache.k === kc) return M.agCache.R;
      const f = fase(n), d = dsDe(n), L = [['casa', 0, 0]], R = { ini: 0, L, kc };
      const ult = () => L[L.length - 1];
      const fimDe = (e) => Math.max(e[1], e[2] + 0.25);
      function vai(id, chega, fica) {
        let a = ult(), pulou = false;
        if (a[0] === 'casa' && L.length > 1) { const p = L[L.length - 2], tSaiP = fimDe(p), tCasa = tSaiP + dur(p[0], 'casa'); if (chega - dur('casa', id) < tCasa + 0.4) { L.pop(); a = ult(); pulou = true; } }
        if (!pulou) a[1] = Math.max(a[1], chega - dur(a[0], id));
        else a[1] = Math.max(a[2] + 0.25, Math.min(a[1], chega - dur(a[0], id)));   // ...mas, se não der tempo de chegar, sai mais cedo             // sem tempo de passar em casa: sai na hora de sempre e chega um pouco antes (não fica enrolando no mercado)
        L.push([id, fica, fimDe(a) + dur(a[0], id)]);
      }
      const segue = (id, fica) => { const a = ult(); L.push([id, fica, fimDe(a) + dur(a[0], id)]); };
      const E = encontroDoDia(n), lE = E ? LUGAR_ENC[E.lugar] : null, J = jogoDoDia(n);
      const c30 = conviteDoDia(c.convite30, c.cena30, n), c60 = conviteDoDia(c.convite60, c.cena60, n), c100 = conviteDoDia(c.convite100, c.cena100, n);
      const encNoite = () => { if (E && lE !== 'casa') { vai(lE, E.hora, E.hora + 1.6); segue('casa', 24); } };
      const libera = () => { if (trabalhaMerc(n) && !c60) { vai('mercado', H_LIBERA, H_MERC_FIM); segue('casa', 24); } };
      if (d <= 4) {
        const lj = J ? (J.tipo === 'futsal' ? 'jogoF' : 'jogoS') : null;
        if (J && J.h < H_MERC_SAI) {                                            // o jogo é de manhã (quem trabalha no mercado): sai do mercado para jogar
          vai('mercado', H_MERC, J.h - 0.5 - dur('mercado', lj)); segue(lj, J.fim);
          if (ult()[1] + dur(lj, 'mercado') < H_MERC_SAI - 0.5) segue('mercado', H_MERC_SAI);
          segue('casa', 0); encNoite(); libera(); if (ult()[0] !== 'casa') segue('casa', 24); ult()[1] = Math.max(ult()[1], 24); return cache(n, R);
        }
        vai('mercado', H_MERC, H_MERC_SAI); segue('casa', 0);
        if (J) { vai(lj, J.h - 0.5, J.fim); segue('casa', 0); }
        else if (f === 'quiosque' && d >= 1) { vai('quiosque', 16.5, 19.5); segue('casa', 0); }   // terça a sexta: sai do mercado às 15h direto para o quiosque
        else if (d === 0) { vai('praca', 16.75, 18.5); segue('casa', 0); }
        else if (d === 1) { vai('pier', 17, 19); segue('casa', 0); }
        else if (d === 2) { vai('vitrine', 16, 17); segue('praca', 18.5); segue('casa', 0); }
        else if (d === 3) { vai('varanda', 17, 19); segue('casa', 0); }
        else { vai('pier', 16.5, 18.5); segue('casa', 0); }
        if (c60) { vai('mercFora', 21.75, 22.95); segue('casa', 0); }       // a conversa com o pai (a porta do mercado, 22h)
        encNoite(); libera();
        ult()[1] = Math.max(ult()[1], 24); return cache(n, R);
      }
      if (f === 'quiosque') {                                                   // sábado e domingo com o quiosque: pesca cedinho e o quiosque
        vai('pier', 6, 8);
        if (E && lE === 'encPier') { vai('quiosque', 8.5, E.hora - 0.05 - dur('quiosque', 'encPier')); segue('encPier', E.hora + 1.6); segue('casa', 24); return cache(n, R); }
        vai('quiosque', 8.5, 17); segue('casa', 24); return cache(n, R);
      }
      if (d === 5) {                                                            // SÁBADO
        vai('pier', 6, 10); segue('casa', 0);
        vai(f === 'obra' ? 'obra' : 'praca', 14, 16); segue('casa', 0);
        if (E && lE === 'encPier') { vai('encPier', E.hora, E.hora + 1.6); segue('casa', 24); return cache(n, R); }
        vai('varanda', 18, 19.5); segue('casa', 24); return cache(n, R);
      }
      vai('pier', 7, 9.5); segue('casa', 0);                                    // DOMINGO
      if (c100) { vai('cenaQ', 16.5, 19.6); segue('casa', 24); return cache(n, R); }   // a inauguração (no lugar da praça)
      if (f === 'obra') { vai('obra', 15, 16.5); segue('casa', 24); return cache(n, R); }
      vai('praca', 16, 18); segue('casa', 24); return cache(n, R);
    }
    // a agenda do dia muda quando muda um convite, o encontro, o jogo, a fase ou o emprego (e não se guarda antes da rede da cidade existir)
    function chaveAg(n, c) { const E = c.encontro, J = c.jogo, v = (C) => (C ? C.dia : 0); return [n, M.agVer, c.cena30 ? 1 : 0, c.cena60 ? 1 : 0, c.cena100 ? 1 : 0, c.obra, c.quiosque, E ? E.dia + E.lugar + (E.feito ? 1 : 0) : '', J ? J.dia + J.tipo + (J.hora || '') + (J.canc || '') : '', v(c.convite30), v(c.convite60), v(c.convite100), api.empregoEscolhido()].join('|'); }
    function cache(n, R) { if (S().rede && portaC()) M.agCache = { k: R.kc, R }; return R; }
    M.agVer = 0;
    const mudouAgenda = () => { M.agVer++; M.eCache = null; };
    // o estado agora: { onde: 'casa' | 'mercado' | 'pier' | 'anda' | <lugar>, ... }
    // (8.0.15) o Cadu mora com o jogador na cidade grande e ganhou o mercado dele lá: não trabalha mais no mercadinho daqui (o Wesley fica no lugar dele)
    const presenteado = () => !!(api.parPresenteado && api.parPresenteado('cadu'));
    function estado(h) { const e = estado0(h); return presenteado() && (e.onde === 'mercado' || e.onde === 'mercFora' || (e.onde === 'anda' && (e.de === 'mercado' || e.para === 'mercado'))) ? { onde: 'casa', desde: 0, ate: 24 } : e; }
    function estado0(h) {
      const n = dia(); h = h == null ? dd().hora : h;
      const Ag = agendaDoDia(n); let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i];
        if (i > 0) { const ant = Ag.L[i - 1][0]; if (ant !== id) { const R = rotaEntre(ant, id), du = R ? R.dur : 0; if (h < t + du) return { onde: 'anda', R, k: du ? (h - t) / du : 1, de: ant, para: id }; t += du; } }
        const fim = Math.max(ate, t + 0.25);
        if (h < fim) return { onde: id, desde: t, ate: fim, i };
        t = fim;
      }
      return { onde: 'casa' };
    }
    function estadoAgora() { const k = dia() + ':' + dd().hora + ':' + M.agVer; if (!M.eCache || M.eCache.k !== k) M.eCache = { k, e: estado() }; return M.eCache.e; }
    // o que o mercado.js e o pesca.js perguntam
    const noMercado = () => { try { return estadoAgora().onde === 'mercado'; } catch (e) { return true; } };
    const pescando = () => { try { const s = S(); return !s.dentro && !M.cena && estadoAgora().onde === 'pier'; } catch (e) { return false; } };
    const noQuiosque = () => { try { return estadoAgora().onde === 'quiosque'; } catch (e) { return false; } };
    function roupaDe(e) {
      const c = CA(), h = dd().hora, E = c.encontro;
      if (E && !E.feito && E.dia === dia() && h >= E.hora - 1.2 && h < E.hora + 2.2) return 'encontro';
      const o = e.onde === 'anda' ? (e.para === 'casa' ? e.de : e.para) : e.onde;
      if (o === 'mercado' || o === 'mercFora') return 'mercado';
      if (o === 'pier') return 'pesca';
      if (o === 'quiosque') return 'quiosque';
      return 'casual';
    }

    // ================================================================ o boneco dele
    function ator(roupa, cena) {
      if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { largar(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const A = criarCadu(roupa);
      A.tipo = 'caduRua'; A.rotina = true; A.vel = VEL_C; M.A = A; M.roupa = roupa; api.sumirV(A); A.ondeAtual = null;
      return A;
    }
    function largar(A) {
      if (!A) return;
      for (const k of ['caderno', 'livro', 'contador', 'caixaP', 'vara', 'lanterna']) { if (A[k]) soltar(A[k]); A[k] = null; }
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null;
      if (A.m && A.m.corpo) { A.m.corpo.rotation.y = 0; A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; }
      if (A.m) { for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); } if (A.m.pernaE) { A.m.pernaE.rotation.z = A.m.pernaD.rotation.z = 0; } }
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } }

    // ---- as poses (por cima do poseAtor)
    function poseColo(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.42; b.rotation.x = s * 0.06; usarCotovelo(b, 0, 0.8); } }
    function poseJoelhos(A, m) { for (const b of [m.bracoE, m.bracoD]) { b.rotation.z = 0.62; b.rotation.x = 0; usarCotovelo(b, 0, 0.55); } if (m.cabecaLigada) usarCabeca(m, -0.28); }
    function poseBracosCruzados(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.5; b.rotation.x = s * 0.32; usarCotovelo(b, 0, 1.55); } }
    // contando quem passa: o caderno no colo e a mão direita com o contador, que aperta de vez em quando
    function poseConta(A, m) {
      poseJoelhos(A, m); const t = (A.tC = (A.tC || 0) + 1 / 60), clic = (t % 2.6) < 0.18;
      m.bracoD.rotation.z = 0.95; m.bracoD.rotation.x = 0.15; usarCotovelo(m.bracoD, 0, clic ? 1.2 : 1.05);
      if (m.cabecaLigada) usarCabeca(m, Math.sin(t * 0.6) * 0.05 - 0.05);
    }
    // montando isca: as duas mãos juntas na frente da barriga, mexendo miudinho
    function poseIsca(A, m) { const w = Math.sin((A.tC = (A.tC || 0) + 1 / 60) * 7) * 0.08; for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.78 + s * w; b.rotation.x = s * 0.2; usarCotovelo(b, 0, 1.15); } if (m.cabecaLigada) usarCabeca(m, -0.3); }
    // olhando a vitrine: o caderno fechado na mão esquerda, a direita no queixo
    function poseVitrine(A, m) { m.bracoE.rotation.z = 0.3; usarCotovelo(m.bracoE, 0, 1.2); m.bracoD.rotation.z = 0.55; m.bracoD.rotation.x = 0.25; usarCotovelo(m.bracoD, 0, 1.9); }
    // no balcão do quiosque: as mãos apoiadas na bancada
    function poseBalcao(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.7; b.rotation.x = s * 0.15; usarCotovelo(b, 0, 0.7); } }
    // alongando (esperando o jogo): um braço por cima da cabeça de cada vez
    function poseAlonga(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60), lado = Math.floor(t / 2.2) % 2; const [b, o] = lado ? [m.bracoD, m.bracoE] : [m.bracoE, m.bracoD]; b.rotation.z = 2.7; usarCotovelo(b, 0, 0.9); o.rotation.z = 0.2; usarCotovelo(o, 0, 0.1); }

    // ================================================================ O QUIOSQUE E A OBRA (na beira sul do lago)
    function addCol(b) { const L = colCidade(); if (L) L.push(b); return b; }
    function tirarCols(cols) { const L = colCidade(); for (const b of cols || []) { const i = L ? L.indexOf(b) : -1; if (i >= 0) L.splice(i, 1); } }
    function montarTapume() {
      const g = new THREE.Group(), Gt = G(), x0 = K.x - 2.35, x1 = K.x + 2.35, z0 = K.z - 1.45, z1 = K.z + 1.95;
      const tabua = (w, x, z, rot) => Gt.box(rot ? 0.06 : w, 2.0, rot ? w : 0.06, (Math.round((x + z) * 3) % 2) ? '#c8a46a' : '#bf9a60', x, 0, z);
      for (let x = x0; x < x1 - 0.01; x += 1.18) { const w = Math.min(1.16, x1 - x); tabua(w, x + w / 2, z0); tabua(w, x + w / 2, z1); }
      for (let z = z0; z < z1 - 0.01; z += 1.18) { const w = Math.min(1.16, z1 - z); tabua(w, x0, z + w / 2, true); tabua(w, x1, z + w / 2, true); }
      for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) Gt.box(0.12, 2.15, 0.12, '#8a6a3a', x, 0, z);
      // os tijolos e o saco de cimento do lado de fora (a obra está andando)
      for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) Gt.box(0.22, 0.09, 0.11, '#b5582a', x1 + 0.55 + k * 0.24, i * 0.09, z0 + 0.6);
      Gt.box(0.5, 0.2, 0.32, '#d8d0c0', x1 + 0.7, 0, z0 + 1.2);
      g.add(malha(Gt));
      const p = placaMesh(T(TX.obra), '#f2c230', '#1c1c1f', 3.2, 0.5); p.position.set(K.x, 1.25, z0 - 0.04); p.rotation.y = Math.PI; g.add(p);
      grupoCidade().add(g);
      return { g, cols: [addCol({ x0: x0 - 0.06, x1: x1 + 0.06, z0: z0 - 0.06, z1: z1 + 0.06 })] };
    }
    function montarQuiosque() {
      const g = new THREE.Group(), Gq = G(), x0 = K.x - 2.0, x1 = K.x + 2.0, zF = K.z - 0.9, zB = K.z + 1.55;
      Gq.box(4.3, 0.12, 3.1, '#9a6a3a', K.x, 0, K.z + 0.3, '#a87a4a');                                   // o deque de madeira
      Gq.box(4.0, 1.15, 0.1, '#e8d0a0', K.x, 0.12, zB);                                                    // a parede do fundo
      Gq.box(0.1, 1.05, 2.45, '#e8d0a0', x0, 0.12, (zF + zB) / 2);                                       // o lado esquerdo
      Gq.box(0.1, 1.05, 1.2, '#e8d0a0', x1, 0.12, zF + 0.6);                                              // o lado direito (o fundo fica aberto: a entrada dele)
      Gq.box(4.0, 0.95, 0.5, '#e8742a', K.x, 0.12, zF + 0.05); Gq.box(4.15, 0.07, 0.62, '#6a4422', K.x, 1.07, zF + 0.05);   // o balcão laranja com o tampo de madeira
      for (let i = 0; i < 7; i++) Gq.box(0.5, 0.9, 0.02, i % 2 ? '#f2c230' : '#e8742a', x0 + 0.3 + i * 0.57, 0.14, zF - 0.21);   // as listras na frente do balcão
      for (const [x, z] of [[x0, zF - 0.2], [x1, zF - 0.2], [x0, zB], [x1, zB]]) Gq.box(0.14, 2.6, 0.14, '#7a4a2a', x, 0, z);   // os postes
      // o telhado de palha (camadas) e a beirada
      const Gt = G();   // (o telhado é uma malha à parte: some quando o jogador chega perto, para a câmera ver o balcão)
      Gt.box(4.9, 0.14, 3.7, '#c9a040', K.x, 2.6, K.z + 0.3); Gt.box(3.9, 0.18, 2.9, '#d8b052', K.x, 2.74, K.z + 0.3);
      Gt.box(2.7, 0.2, 1.9, '#c9a040', K.x, 2.92, K.z + 0.3); Gt.box(1.3, 0.28, 0.9, '#d8b052', K.x, 3.12, K.z + 0.3); const teto = malha(Gt); g.add(teto);
      for (let x = x0 - 0.35; x <= x1 + 0.36; x += 0.3) Gq.box(0.12, 0.18, 0.05, '#b89030', x, 2.47, K.z - 1.53);
      // em cima do balcão: os cocos, a máquina de açaí e o porta-guardanapo
      for (const [dx, dz] of [[-1.55, 0], [-1.35, 0.05], [-1.45, -0.12]]) Gq.box(0.2, 0.2, 0.2, '#5a9a3a', K.x + dx, 1.12, zF + dz);
      Gq.box(0.32, 0.4, 0.3, '#6a2a7a', K.x + 1.3, 1.12, zF + 0.12); Gq.box(0.26, 0.08, 0.24, '#c9ced4', K.x + 1.3, 1.52, zF + 0.12);
      Gq.box(0.1, 0.12, 0.06, '#f4f4ec', K.x + 0.35, 1.12, zF);
      // atrás: a churrasqueira (as brasas), o isopor e a prateleira
      Gq.box(0.9, 0.85, 0.5, '#3a3a3e', K.x + 1.15, 0.12, zB - 0.45); Gq.box(0.8, 0.04, 0.4, '#e8742a', K.x + 1.15, 0.97, zB - 0.45); for (let i = 0; i < 5; i++) Gq.box(0.06, 0.03, 0.36, '#c9ced4', K.x + 0.83 + i * 0.16, 1.0, zB - 0.45);
      Gq.box(0.6, 0.45, 0.4, '#f4f4ec', K.x - 1.3, 0.12, zB - 0.4); Gq.box(0.62, 0.06, 0.42, '#3a8ab0', K.x - 1.3, 0.57, zB - 0.4);
      Gq.box(1.6, 0.04, 0.24, '#7a4a2a', K.x - 0.3, 1.5, zB - 0.14); for (let i = 0; i < 6; i++) Gq.box(0.1, 0.22, 0.1, ['#f2c230', '#c8352b', '#3fb7b0', '#6cae3e', '#f4f4ec', '#e86a9a'][i], K.x - 0.95 + i * 0.26, 1.54, zB - 0.14);
      // as banquetas na frente e a lixeira
      for (const dx of [-1.1, 0, 1.1]) { Gq.box(0.08, 0.6, 0.08, '#7a4a2a', K.x + dx, 0, zF - 0.75); Gq.box(0.36, 0.06, 0.36, '#e8742a', K.x + dx, 0.6, zF - 0.75); }
      Gq.box(0.36, 0.6, 0.36, '#3a8a3a', x1 + 0.6, 0, zF - 0.4); Gq.box(0.38, 0.05, 0.38, '#2a6a2a', x1 + 0.6, 0.6, zF - 0.4);
      g.add(malha(Gq));
      const nome = placaMesh(nomeNegocio(), '#2a5a3a', '#f2c230', 3.4, 0.46); nome.position.set(K.x, 2.36, K.z - 1.58); nome.rotation.y = Math.PI; g.add(nome);
      const card = placaMesh('COCO 8 · PICOLÉ 6 · AÇAÍ 15 · ESPETO 18', '#1c1c1f', '#f4f4ec', 3.0, 0.34); card.position.set(K.x, 1.78, zB - 0.07); card.rotation.y = Math.PI; g.add(card);
      // as lampadinhas na beirada do telhado
      const Gl = G(); for (let x = x0 - 0.2; x <= x1 + 0.2; x += 0.55) Gl.box(0.07, 0.09, 0.07, '#fff0a0', x, 2.35, K.z - 1.5); g.add(malha(Gl));
      grupoCidade().add(g);
      const cols = [addCol({ x0: x0 - 0.1, x1: x1 + 0.1, z0: zF - 0.38, z1: zB + 0.1 })];
      for (const dx of [-1.1, 0, 1.1]) cols.push(addCol({ x0: K.x + dx - 0.2, x1: K.x + dx + 0.2, z0: zF - 0.95, z1: zF - 0.55 }));
      cols.push(addCol({ x0: x1 + 0.4, x1: x1 + 0.8, z0: zF - 0.6, z1: zF - 0.2 }));
      return { g, cols, teto };
    }
    function visuais() {
      const V = M.vis, c = CA(), n = dia();
      const quer = { tapume: !!c.obra && n >= c.obra && !temQuiosque() && !M.tapumeCaiu, quiosque: temQuiosque() };
      if (quer.tapume !== !!V.tapume) { if (V.tapume) { soltar(V.tapume.g); tirarCols(V.tapume.cols); V.tapume = null; } else V.tapume = montarTapume(); zerarRotas(); }
      if (quer.quiosque !== !!V.quiosque) { if (V.quiosque) { soltar(V.quiosque.g); tirarCols(V.quiosque.cols); V.quiosque = null; } else V.quiosque = montarQuiosque(); zerarRotas(); }
    }

    // ================================================================ todo quadro
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      { const V = M.vis.quiosque; if (V && V.teto) { const J = s.jog, perto = !M.cena && !s.dentro && J && Math.hypot(J.x - K.x, J.z - K.z) < 5.5; V.teto.visible = !perto; } }   // o telhado some com o jogador perto (a câmera vê o balcão)
      if (M.cena) { esconderZona(); return; }
      M.tAg -= dt;
      if (M.tAg <= 0) { M.tAg = 1; try { if (!s.dentro) visuais(); checarCompromissos(); } catch (e) { if (!M.erroC) { M.erroC = true; console.warn('[Cadu] compromissos:', e); } } }
      if (s.dentro) { if (M.A && !M.A.oculto) some(); try { tickDentro(dt); } catch (e) { if (!M.erroD) { M.erroD = true; console.warn('[Cadu] casa:', e); } } return; }
      const e = estadoAgora();
      const J0 = jogoDoDia(dia());
      if (e.onde === 'casa' || e.onde === 'mercado' || e.onde === 'pier' || ((e.onde === 'jogoS' || e.onde === 'jogoF') && J0 && J0.feito)) { some(); return; }
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? 'anda' : e.onde;
      if (A.fala) { A.andando = false; return; }
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); chao(A); }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 3.2;
      if (e.onde === 'anda') {
        if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL_C, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa; A.vel = VEL_C;
        const Pc = portaC(); if (Pc && Math.hypot(A.x - Pc.porta.x, A.z - Pc.porta.z) < 2.0) { try { api.portaCasa(Pc.C, 1.2); } catch (er) { /* sem porta */ } }
        for (const L0 of [lugar(e.de), lugar(e.para)]) if (L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 2.2) { try { api.abrirPorta(L0.porta, 1.0); } catch (er) { /* nada */ } }
        const chegaPorta = (id) => { const L0 = lugar(id); return L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 0.35; };
        if ((Pc && Math.hypot(A.x - Pc.dentro.x, A.z - Pc.dentro.z) < 0.45) || (e.k > 0.98 && (chegaPorta(e.para) || e.para === 'pier')) || (e.k < 0.02 && chegaPorta(e.de))) some();
        return;
      }
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      const olhaJog = (yaw0) => (perto ? yawPara(J.x - A.x, J.z - A.z) : yaw0);
      if (e.onde === 'praca') {
        const a = L0.a;
        if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; return; } sentarA(A, a); A.assentoUsado = a; a.ocupado = A; }
        if (!A.caderno) A.caderno = noJoelho(A, dsDe(dia()) === 5 ? livroMesh() : cadernoMesh(true), 1.4);
        if (!A.contador && dsDe(dia()) !== 5) A.contador = naPonta(A, 'D', contadorMesh());
        A.caderno.visible = !perto; if (A.contador) A.contador.visible = !perto;
        A.poseFn = perto ? null : (dsDe(dia()) === 5 ? poseJoelhos : poseConta);
        return;
      }
      if (e.onde === 'varanda') {
        if (!A.sentado) { sentarEm(A, L0.x, L0.z, L0.yaw, 0.24); A.chao = true; }
        if (!A.caixaP) { A.caixaP = caixaPescaMesh(); A.caixaP.position.set(L0.x + 0.55, 0.02, L0.z); grupoCidade().add(A.caixaP); }
        A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseIsca; return;
      }
      if (e.onde === 'encDeque') {
        const a = L0.a; if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { a.ocupado = null; } sentarA(A, a); A.assentoUsado = a; a.ocupado = A; }
        A.poseFn = poseColo; return;
      }
      A.x = L0.x; A.z = L0.z; chao(A); A.andando = false;
      if (e.onde === 'vitrine') { if (!A.caderno) A.caderno = naPonta(A, 'E', cadernoMesh(false)); A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseVitrine; return; }
      if (e.onde === 'quiosque') { A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseBalcao; return; }
      if (e.onde === 'jogoS' || e.onde === 'jogoF') { A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseAlonga; return; }
      if (e.onde === 'encPier') { A.yawAlvo = olhaJog(-Math.PI / 2); A.poseFn = null; return; }
      A.yawAlvo = olhaJog(L0.yaw != null ? L0.yaw : A.yaw); A.poseFn = perto ? null : poseBracosCruzados;
    }
    function noJoelho(A, obj, esc) { obj.scale.setScalar(esc || 1.5); obj.position.set(0.5, 0.86, 0); obj.rotation.z = -0.32; A.m.corpo.add(obj); return obj; }

    // ================================================================ CONVERSAR
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return;
      const c = CA(), hoje = dia(), h = dd().hora, Pc = portaC();
      // a porta da casa dele: o 2º encontro (o jantar) ou entrar (60 corações ou namorando)
      if (Pc) {
        const E = encontroDoDia(hoje);
        if (E && E.lugar === 'casa' && h >= E.hora - 0.25 && h < E.hora + 1.5) v.push({ x: Pc.C.sx, z: Pc.C.sz, r: 1.8, txt: T(TX.bater), fn: () => encontro(E), y: 2.8, pri: true });
        else if (c.oi || conheceu()) v.push({ x: Pc.C.sx, z: Pc.C.sz, r: 1.3, txt: T(TX.entrarCasa), fn: entrarCasa, y: 2.8 });
      }
      if (temQuiosque()) {
        const A = M.A, aberto = noQuiosque() && A && !A.oculto && A.ctx === 'quiosque';
        v.push({ x: K.x + 0.5, z: K.z - 1.75, r: 1.5, txt: aberto ? T(TX.comprar) : T(TX.fechado), fn: aberto ? comprar : async () => {}, y: 2.2 });
      }
      const A = M.A; if (!A || A.oculto || A.fala) return;
      const E = encontroDoDia(hoje);
      const encAgora = E && E.lugar !== 'casa' && h >= E.hora - 0.25 && h < E.hora + 1.5 && A.ondeAtual === LUGAR_ENC[E.lugar];
      const yA = A.sentado ? 2.0 : 2.7, conv = (k, ck) => c[k] && c[k].dia === hoje && !c[ck];
      if (encAgora) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: () => encontro(E), y: yA, pri: true });
      else if (A.ctx === 'praca' && conv('convite30', 'cena30') && h >= 14.9) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena30, y: yA, pri: true });
      else if (A.ctx === 'mercFora' && conv('convite60', 'cena60') && h >= 21.85) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena60, y: yA, pri: true });
      else if (A.ctx === 'cenaQ' && conv('convite100', 'cena100') && h >= 16.75) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena100, y: yA, pri: true });
      else v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar(A.ctx || 'anda', A), y: yA, pri: true });
    }
    const namoraLucia = () => !!(api.namorandoLucia && api.namorandoLucia()), namoraJulia = () => !!(api.namorandoJulia && api.namorandoJulia()), namoraJoao = () => !!(api.namorandoJoao && api.namorandoJoao());
    const namoraCarla = () => !!(api.namorandoCarla && api.namorandoCarla()), namoraRosa = () => !!(api.namorandoRosa && api.namorandoRosa());
    const namoraOutra = () => namoraLucia() || namoraJulia() || namoraJoao() || namoraCarla() || namoraRosa();
    const quemNamora = () => namoraLucia() ? 'Lúcia' : namoraJulia() ? 'Júlia' : namoraJoao() ? 'João' : namoraCarla() ? 'Carla' : namoraRosa() ? 'Rosa' : '';
    // o "oi" do lugar agora (o pesca.js e o mercado.js já cumprimentam do jeito deles)
    function oiAgora(ctx) { if (ctx === 'praca') return tt(OI.praca[ds() === 5 ? 1 : ds() === 6 ? 2 : 0]);   // a praça: segunda/quarta contando, sábado o livro, domingo a feira
      const L = OI[ctx === 'encPier' ? 'anda' : ctx === 'mercFora' || ctx === 'cenaQ' ? 'anda' : ctx === 'jogoS' || ctx === 'jogoF' ? 'jogo' : ctx] || OI.anda; return L ? tt(pk(L)) : null; }
    // a fala REATIVA: o que está acontecendo na cidade (cada uma uma vez só)
    function reacao() {
      const c = CA(), d = dd(), R = c.reage || (c.reage = {}), n = dia();
      const ok = (k, cond) => cond && !R[k];
      const fds = (q) => { try { return q(); } catch (e) { return false; } };
      const L = [
        ['trabalha', api.empregoEscolhido() === 'mercado' && n >= 3],
        ['rosaEnf', fds(() => d.rosa && d.rosa.saiu && n >= d.rosa.saiu)],
        ['valdemar', fds(() => d.seuVal && d.seuVal.reforma && d.seuVal.reforma.feita)],
        ['carla', fds(() => d.carla && d.carla.loja)],
        ['namoraOutro', namoraOutra() && !c.namorando && !api.relSabe('cadu')],
        ['presente', fds(() => d.pro && d.pro.presente)],
        ['racha', fds(() => { const p = (d.partidas || [])[d.partidas.length - 1]; return p && p.venceu && n - p.dia <= 1 && !(c.jogo && c.jogo.dia === p.dia); })],
      ];
      for (const [k, cond] of L) if (ok(k, cond)) { R[k] = n; return tt(REAGE[k]); }
      if (S().clima && S().clima.estado === 'chuva' && R.chuva !== n) { R.chuva = n; return tt(REAGE.chuva); }
      return null;
    }
    // ctx: 'anda' | 'praca' | 'varanda' | 'vitrine' | 'obra' | 'quiosque' | 'jogoS' | 'jogoF' | 'pier' (o pesca.js) | 'mercado' (o mercado.js) | 'casa' (lá dentro)
    //   o: { papo } = a conversa que o arquivo de lá já tinha (o "Conversar" usa ela)
    async function conversar(ctx, A, o) {
      const s = S(), d = dd(), J = s.jog, c = CA();
      registrarFala(A); A.fala = true; A.andando = false;
      if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (A.poseFn) { A.poseFn = null; for (const k of ['caderno', 'livro', 'contador']) if (A[k]) A[k].visible = false; }
      try {
        if (ctx !== 'mercado' && ctx !== 'pier' && ctx !== 'casa') {
          if (!conheceu() && !c.oi) {
            const m = d.mercado || (d.mercado = {}); m.conheceu = true; m.reconheceu = true;
            if (salvou()) {
              await fala('cadu', tt(X('Espera aí... {0}?! É você mesmo? Você me tirou daquele armário na escola!', 'Wait... {0}?! Is that really you? You got me out of that locker at school!', 'Espera... ¿{0}?! ¿Eres tú de verdad? ¡Tú me sacaste de ese casillero en la escuela!', 'Aspetta... {0}?! Sei proprio tu? Mi hai tirato fuori da quell’armadietto a scuola!', 'Attends... {0} ?! C’est vraiment toi ? Tu m’as sorti de ce casier, à l’école !')));
              await fala('cadu', tt(PRIMEIRA[1]));
            } else for (const l of PRIMEIRA) await fala('cadu', tt(l));
            c.oi = true; api.papoAmizade('cadu', 2); api.revelarCasaNPC('cadu'); gravar(); return;
          }
          if (!c.oi) { c.oi = true; api.revelarCasaNPC('cadu'); }
          const ab = api.falaAmizade('cadu');
          if (ab && ab.est === 'corte') { if (ab.l) await fala('cadu', ab.l); return; }
          const k = dia() + ':' + ctx, vistos = d.caduOi || (d.caduOi = {});
          for (const q of Object.keys(vistos)) if (!q.startsWith(dia() + ':')) delete vistos[q];
          const re = ab && ab.est === 'neg' ? null : reacao();
          if (ab && ab.l && ab.est !== 'amigo') await fala('cadu', ab.l);
          else if (re) await fala('cadu', re);
          else if (c.namorando) { if (!(await api.relOrigem('cadu'))) await fala('cadu', tt(pk(OI_NAMORO))); }
          else if (!vistos[k]) { vistos[k] = 1; const l = oiAgora(ctx); if (l) await fala('cadu', l); }
          else if (ab && ab.l) await fala('cadu', ab.l);
          else { const l = oiAgora(ctx); if (l) await fala('cadu', l); }
        }
        const ops = [['papo', T(TX.conversar)]], val = api.Amizade.valor('cadu'), Jp = c.jogo && !c.jogo.feito && c.jogo.dia >= dia();
        if (api.jogosMistos && api.jogosMistos().length && !Jp && ctx !== 'jogoS' && ctx !== 'jogoF') ops.push(['jogar', T(TX.jogar)]);
        if (api.relPode('cadu') && val >= 50 && !c.fechou && !c.recusouSair && !c.namorando && !(c.encontro && !c.encontro.feito)) ops.push(['sair', T(TX.sair)]);
        if (api.relPode('cadu') && ctx !== 'mercado' && ctx !== 'pier' && ctx !== 'quiosque' && ctx !== 'casa' && val >= 100 && c.cena100 && c.cena100 !== 'grossa' && !c.namorando) ops.push(['namoro', T(TX.namoro)]);
        if (c.namorando && api.relTermina()) ops.push(['terminar', api.relTxt()]);   // (8.1.8) terminar por conta própria (relacoes.js)
        api.opcoesExtra('cadu', ops);                                        // (8.11.0) chamar para o terreiro e, no Natal, dar o presente (passeio.js, festasVila.js)
        ops.push(['tchau', T(TX.tchau)]);
        const r = await Escolha.mostrar(tt(TX.oQue), ops.map((q) => q[1])); Dialogo.esconder();
        const op = (ops[r] || [])[0];
        if (op === 'terminar') { await api.relTerminar('cadu'); return; }
        if (await api.opExtra(op, 'cadu', A)) return;
        if (op === 'papo') { if (o && o.papo) await o.papo(); else await papo(); }
        else if (op === 'jogar') await convidarJogar();
        else if (op === 'sair') await chamarSair();
        else if (op === 'namoro') { A.fala = false; A.poseFn = poseAntes; await pedirNamoro(A, ctx); return; }
      } finally {
        Dialogo.esconder(); A.fala = false; if (!M.cena && A.poseFn == null && poseAntes) A.poseFn = poseAntes;
        mudouAgenda(); api.gravar(d.ponto || 'chegada');
      }
    }
    async function papo() {
      const d = dd(), us = d.caduPapo || (d.caduPapo = {}), f = fase();
      if (await api.recusaPapo('cadu')) return;
      const L = f === 'antes' ? PAPOS.antes : f === 'obra' ? PAPOS.obra.concat(PAPOS.antes.slice(1)) : PAPOS.quiosque.concat(PAPOS.antes.slice(2));
      const i = (us[f] | 0) % L.length; us[f] = (us[f] | 0) + 1;
      const Q = L[i];
      await fala('cadu', tt(Q.p));
      const r = await Escolha.mostrar(tt(Q.p), Q.ops.map((q) => tt(q[0])).concat([tt(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa('cadu', 'cadu', tt(Q.c[0]), tt(Q.c[1])); return; }
      const Rr = Q.ops[r] || Q.ops[0]; await fala('jog', tt(Rr[0])); await fala('cadu', tt(Rr[1]));
      api.papoAmizade('cadu', 2);
    }

    // ================================================================ O RACHA: chamar para jogar (ele vai no GOL do nosso time)
    function proximoDiaDeJogo(dias) {
      const hoje = dia(), h = dd().hora, hj = api.horaDoFutebol();
      for (let k = 0; k < 8; k++) { const n = hoje + k, d = dsDe(n); if (dias.includes(d) && (k > 0 || h < hj - 1.2)) return n; }
      return hoje + 7;
    }
    const jogaHoje = (tipo) => { const J = CA().jogo; return !!J && J.dia === dia() && !J.feito && (!tipo || J.tipo === tipo); };
    async function convidarJogar() {
      const c = CA(), js = api.jogosMistos(); if (!js.length) return;
      let Jm = js[0];
      if (js.length > 1) { const r = await Escolha.mostrar(T(X('Qual jogo?', 'Which game?', '¿Qué partido?', 'Quale partita?', 'Quel match ?')), js.map((j) => j.opc)); Jm = js[r] || js[0]; }
      await fala('jog', tt(X('Cadu, bora jogar bola com a gente?', 'Cadu, want to play football with us?', 'Cadu, ¿vienes a jugar al fútbol con nosotros?', 'Cadu, vieni a giocare a calcio con noi?', 'Cadu, tu viens jouer au foot avec nous ?')));
      if (!c.convidouJogo) {
        await fala('cadu', tt(X('Eu? Jogar bola? Eu sou péssimo, {0}. Péssimo mesmo. Na escola eu só ficava no gol, e ainda tomava gol de canela.', 'Me? Play football? I’m terrible, {0}. Really terrible. At school I always just stayed in goal, and I still let in goals off people’s shins.', '¿Yo? ¿Jugar al fútbol? Soy pésimo, {0}. Pésimo de verdad. En la escuela solo me ponían de arquero, y encima me hacían goles de canilla.', 'Io? Giocare a calcio? Sono un disastro, {0}. Un disastro vero. A scuola stavo sempre in porta, e prendevo pure gol di stinco.', 'Moi ? Jouer au foot ? Je suis nul, {0}. Vraiment nul. À l’école, je restais toujours dans les buts, et je prenais même des buts marqués du tibia.')));
        const q = tt(X('Melhor não, né?', 'Better not, right?', 'Mejor no, ¿no?', 'Meglio di no, eh?', 'Vaut mieux pas, hein ?'));
        const ops = [tt(X('A gente precisa de goleiro! Vamos, vai ser divertido.', 'We need a goalkeeper! Come on, it’ll be fun.', '¡Necesitamos arquero! Dale, va a ser divertido.', 'Ci serve un portiere! Dai, sarà divertente.', 'On a besoin d’un gardien ! Allez, ça va être drôle.')),
          tt(X('Tudo bem, fica pra próxima.', 'Okay, maybe next time.', 'Está bien, queda para la próxima.', 'Va bene, sarà per la prossima volta.', 'D’accord, ce sera pour la prochaine fois.')),
          tt(X('É verdade, você ia mais atrapalhar.', 'True, you’d just get in the way.', 'Es verdad, más que ayudar ibas a molestar.', 'È vero, daresti solo fastidio.', 'C’est vrai, tu gênerais plus qu’autre chose.'))];
        await fala('cadu', q);
        const r = await Escolha.mostrar(q, ops);
        if (r === 2) { await api.falaGrossa('cadu', 'cadu', ops[2], tt(X('...É. Foi o que todo mundo sempre disse. Obrigado por confirmar.', '...Yeah. That’s what everyone always said. Thanks for confirming.', '...Sí. Es lo que todos dijeron siempre. Gracias por confirmarlo.', '...Già. È quello che hanno sempre detto tutti. Grazie per la conferma.', '...Ouais. C’est ce que tout le monde a toujours dit. Merci de confirmer.'))); return; }
        if (r === 1) { await fala('jog', ops[1]); await fala('cadu', tt(X('Ufa. Quer dizer... beleza. Valeu por lembrar de mim.', 'Phew. I mean... okay. Thanks for thinking of me.', 'Uf. O sea... bueno. Gracias por acordarte de mí.', 'Uff. Cioè... va bene. Grazie per aver pensato a me.', 'Ouf. Enfin... d’accord. Merci d’avoir pensé à moi.'))); return; }
        await fala('jog', ops[0]);
        await fala('cadu', tt(X('...Tá bom. Mas não fala que eu não avisei! Eu vou no gol. E se a bola vier forte, eu desvio.', '...Okay. But don’t say I didn’t warn you! I’ll be in goal. And if the ball comes hard, I’m dodging.', '...Está bien. ¡Pero no digas que no te avisé! Voy al arco. Y si la pelota viene fuerte, la esquivo.', '...Va bene. Ma non dire che non ti ho avvisato! Vado in porta. E se la palla arriva forte, mi scanso.', '...D’accord. Mais ne dis pas que je ne t’ai pas prévenu ! Je vais dans les buts. Et si le ballon arrive fort, je l’esquive.')));
        c.convidouJogo = true; api.mariposa('jogo', 'cadu');
      } else if ((c.jogos | 0) >= 3) await fala('cadu', tt(X('Bora! Eu tô até treinando no quintal: meu pai chuta e eu defendo. Ele chuta muito mal, mas é treino.', 'Let’s go! I’ve even been training in the backyard: my dad shoots and I save. He shoots really badly, but it’s practice.', '¡Vamos! Hasta estoy entrenando en el patio: mi papá patea y yo atajo. Patea muy mal, pero es entrenamiento.', 'Andiamo! Mi sto pure allenando in cortile: mio padre tira e io paro. Tira malissimo, ma è allenamento.', 'Allez ! Je m’entraîne même dans le jardin : mon père tire et j’arrête. Il tire super mal, mais c’est de l’entraînement.')));
      else await fala('cadu', tt(X('De novo? ...Tá. Eu vou. Mas eu continuo indo no gol, hein.', 'Again? ...Okay. I’ll come. But I’m still going in goal, huh.', '¿Otra vez? ...Bueno. Voy. Pero sigo yendo al arco, ¿eh?', 'Di nuovo? ...Va bene. Vengo. Ma io resto in porta, eh.', 'Encore ? ...D’accord. Je viens. Mais je reste dans les buts, hein.')));
      const n = proximoDiaDeJogo(Jm.dias);
      c.jogo = { tipo: Jm.id, dia: n, feito: false };
      if (api.horaDoFutebol() < H_MERC_SAI) await fala('cadu', tt(X('O jogo é de manhã, né? Vou pedir pro meu pai segurar o mercado um pouquinho.', 'The game is in the morning, right? I’ll ask my dad to hold down the market for a bit.', 'El partido es a la mañana, ¿no? Le voy a pedir a mi papá que se quede con el almacén un ratito.', 'La partita è di mattina, vero? Chiedo a mio padre di badare al negozio un pochino.', 'Le match est le matin, c’est ça ? Je vais demander à mon père de garder la supérette un petit moment.')));
      await fala('cadu', tt(X('Combinado: {1}, no portão. Eu chego antes pra alongar.', 'Deal: {1}, at the gate. I’ll get there early to stretch.', 'Trato hecho: {1}, en el portón. Llego antes para estirar.', 'D’accordo: {1}, al cancello. Arrivo prima per allungarmi.', 'Marché conclu : {1}, au portail. J’arrive avant pour m’étirer.')).split('{1}').join(n === dia() ? T(X('hoje', 'today', 'hoy', 'oggi', 'aujourd’hui')) : T(DIAS[dsDe(n)])));
      mudouAgenda(); gravar();
    }
    // (9.6.2) a chuva adiou o jogo de hoje: ele muda para N = { dia, hora }. Se já saiu de casa ou do mercado, chega na quadra e volta (canc). true = mudou
    function mudarJogo(tipo, N) {
      if (!jogaHoje(tipo)) return false; const J = CA().jogo, hoje = dia(), h = dd().hora, hj = J.hora != null ? J.hora : api.horaDoFutebol(), q = (n) => (((n - 1) % 7) + 7) % 7;
      const R = q(N.dia) < 5 ? { dia: N.dia, hora: N.hora } : { dia: hoje + [1, 2, 3, 4, 5, 6, 7].find((k) => [1, 3].includes(q(hoje + k))) };   // no fim de semana ele tem a rotina dele: fica para a próxima terça ou quinta
      if (h >= hj - 0.8 - Math.max(dur('mercado', 'jogoF'), dur('casa', 'jogoF'))) { J.canc = h; J.rem = R; } else CA().jogo = Object.assign({ tipo, feito: false }, R); mudouAgenda(); gravar(); return R.dia === N.dia;
    }
    // no elenco do jogo: o 1º do time vai no gol (o cidade.js põe no lugar do Tiago / do Duda)
    function noTime(tipo) { if (!jogaHoje(tipo)) return null; const c = CA(); return Object.assign({ nome: 'Cadu', pos: 'GK' }, apCadu(), { hab: habCadu(c.jogos) }); }

    // ================================================================ CHAMAR PARA SAIR (50): jogador ou jogadora (ele aceita qualquer pessoa)
    const ORDEM_ENC = ['pier', 'casa', 'deque'];
    function proximoDia(dsAlvo, horaE) {
      const d = ds(), h = dd().hora; let k = (dsAlvo - d + 7) % 7; if (k === 0 && h >= horaE - 1.5) k = 7;
      let n = dia() + k; const c = CA();
      for (const C of [c.convite30, c.convite60, c.convite100]) if (C && C.dia === n) n += 7;   // o dia de uma cena fica livre
      return semP(n, horaE - 0.75, horaE + 2);                        // (7.6.21) nem dia de jogo
    }
    async function chamarSair() {
      const c = CA();
      await fala('jog', tt(X('Cadu... bora sair um dia desses? Só nós dois. Tipo um encontro.|Cadu... bora sair um dia desses? Só nós dois. Tipo um encontro.', 'Cadu... want to go out one of these days? Just the two of us. Like a date.', 'Cadu... ¿salimos un día de estos? Solo nosotros dos. Como una cita.', 'Cadu... usciamo uno di questi giorni? Solo noi due. Tipo un appuntamento.', 'Cadu... on sort un de ces jours ? Juste nous deux. Comme un rendez-vous.')));
      const pr = await api.relPorta('cadu'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8) já namora outra pessoa: ele pergunta
      if (pr === 'velha' && namoraOutra()) {
        await fala('cadu', tt(X('Você tá namorando, {0}... Eu não quero atrapalhar ninguém. Mas fico feliz que você pensou em mim. De verdade.', 'You’re seeing someone, {0}... I don’t want to get in anyone’s way. But I’m glad you thought of me. Really.', 'Estás de novio, {0}... No quiero molestar a nadie. Pero me alegra que pensaras en mí. De verdad.|Estás de novia, {0}... No quiero molestar a nadie. Pero me alegra que pensaras en mí. De verdad.', 'Stai con qualcuno, {0}... Non voglio mettermi in mezzo. Ma sono contento che tu abbia pensato a me. Davvero.', 'Tu sors avec quelqu’un, {0}... Je ne veux gêner personne. Mais je suis content que tu aies pensé à moi. Vraiment.')));
        return;
      }
      const n = c.encontros | 0, lugarE = ORDEM_ENC[n] || 'role'; let diaE = proximoDia(DS_ENC[lugarE], HORA_ENC[lugarE]);
      let outroE = false; const pulouJogo = M.pulou, diaJogo = M.pulouDia;
      for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(diaE, HORA_ENC[lugarE] - 0.75, HORA_ENC[lugarE] + 2, 'cadu'); q++) { outroE = true; let n2 = diaE + 7; for (const C of [c.convite30, c.convite60, c.convite100]) if (C && C.dia === n2) n2 += 7; diaE = semP(n2, HORA_ENC[lugarE] - 0.75, HORA_ENC[lugarE] + 2); }
      M.pulou = pulouJogo; M.pulouDia = diaJogo;   // (8.0.12) nem em cima de outro encontro marcado
      const hoje = diaE === dia();
      if (n === 0) {
        await fala('cadu', tt(X('Um encontro? Comigo? ...Ninguém nunca me chamou pra sair. Desculpa, eu tô vermelho, né? Sim. Sim! Eu quero.', 'A date? With me? ...Nobody’s ever asked me out to anything. Sorry, I’m turning red, aren’t I? Yes. Yes! I want to.', '¿Una cita? ¿Conmigo? ...Nadie me invitó nunca a nada. Perdón, me puse colorado, ¿no? Sí. ¡Sí! Quiero.', 'Un appuntamento? Con me? ...Nessuno mi ha mai invitato a niente. Scusa, sono diventato rosso, vero? Sì. Sì! Lo voglio.', 'Un rendez-vous ? Avec moi ? ...Personne ne m’a jamais invité nulle part. Pardon, je rougis, hein ? Oui. Oui ! Je veux bien.')));
      } else await fala('cadu', tt(X('De novo? Eu já tinha até planejado. Tá no caderno. Página do meio.', 'Again? I’d already planned it. It’s in my notebook. Middle page.', '¿Otra vez? Ya lo tenía planeado. Está en el cuaderno. Página del medio.', 'Di nuovo? L’avevo già programmato. È sul quaderno. Pagina centrale.', 'Encore ? Je l’avais déjà prévu. C’est dans le carnet. Page du milieu.')));
      const LUG = {
        pier: X('Sábado, 17h, na ponta do píer. Eu levo duas varas e a gente vê o pôr do sol pescando.', 'Saturday, 5 PM, at the end of the pier. I’ll bring two rods and we’ll watch the sunset while we fish.', 'Sábado, 17h, en la punta del muelle. Llevo dos cañas y vemos el atardecer pescando.', 'Sabato, alle 17, in fondo al pontile. Porto due canne e guardiamo il tramonto pescando.', 'Samedi, 17 h, au bout du ponton. J’apporte deux cannes et on regarde le coucher de soleil en pêchant.'),
        casa: X('Domingo, 19h, lá em casa. Eu cozinho o peixe. Você só bate na porta.', 'Sunday, 7 PM, at my place. I’ll cook the fish. You just knock on the door.', 'Domingo, 19h, en mi casa. Yo cocino el pescado. Tú solo tocas la puerta.', 'Domenica, alle 19, a casa mia. Cucino io il pesce. Tu bussa e basta.', 'Dimanche, 19 h, chez moi. Je cuisine le poisson. Toi, tu frappes juste à la porte.'),
        deque: X('Sexta, 20h, no deque do lago. Tem uma coisa lá de noite que eu quero te mostrar.', 'Friday, 8 PM, on the lake dock. There’s something there at night I want to show you.', 'Viernes, 20h, en el terraza del lago. Hay algo ahí de noche que te quiero mostrar.', 'Venerdì, alle 20, sulla piattaforma del lago. Di sera lì c’è una cosa che ti voglio mostrare.', 'Vendredi, 20 h, sur le terrasse du lac. Il y a un truc là-bas, la nuit, que je veux te montrer.'),
        role: X('Sábado, 17h, no píer. O resto a gente inventa.', 'Saturday, 5 PM, at the pier. We’ll make up the rest.', 'Sábado, 17h, en el muelle. Lo demás lo inventamos.', 'Sabato, alle 17, al pontile. Il resto lo inventiamo.', 'Samedi, 17 h, au ponton. Le reste, on l’invente.'),
      };
      await fala('cadu', tt(LUG[lugarE]));
      if (M.pulou) await fala('cadu', api.avisoSemanaComJogo(M.pulouDia));          // (7.6.21) essa semana tem jogo: é na seguinte
      if (outroE && api.avisoOutroEncontro) await fala('cadu', api.avisoOutroEncontro(diaE));   // (8.0.12) pulou por causa de outro encontro: diz o dia
      if (hoje) await fala('cadu', tt(X('...E é hoje! Ainda dá tempo.', '...And it’s today! There’s still time.', '...¡Y es hoy! Todavía hay tiempo.', '...Ed è oggi! C’è ancora tempo.', '...Et c’est aujourd’hui ! On a encore le temps.')));
      c.encontro = { lugar: lugarE, dia: diaE, hora: HORA_ENC[lugarE], feito: false }; api.mariposa('encontro', 'cadu'); mudouAgenda(); gravar(); mostrarMissaoC();
    }
    function textoMissao(E) {
      const M2 = { pier: X('Missão: sábado às 17h, encontro com o Cadu na ponta do píer.', 'Mission: Saturday at 5 PM, date with Cadu at the end of the pier.', 'Misión: sábado a las 17h, cita con Cadu en la punta del muelle.', 'Missione: sabato alle 17, appuntamento con Cadu in fondo al pontile.', 'Mission : samedi à 17 h, rendez-vous avec Cadu au bout du ponton.'),
        casa: X('Missão: domingo às 19h, jantar na casa do Cadu.', 'Mission: Sunday at 7 PM, dinner at Cadu’s house.', 'Misión: domingo a las 19h, cena en la casa de Cadu.', 'Missione: domenica alle 19, cena a casa di Cadu.', 'Mission : dimanche à 19 h, dîner chez Cadu.'),
        deque: X('Missão: sexta às 20h, encontro com o Cadu no deque do lago.', 'Mission: Friday at 8 PM, date with Cadu on the lake dock.', 'Misión: viernes a las 20h, cita con Cadu en el terraza del lago.', 'Missione: venerdì alle 20, appuntamento con Cadu sulla piattaforma del lago.', 'Mission : vendredi à 20 h, rendez-vous avec Cadu sur le terrasse du lac.') };
      return T(M2[E.lugar] || M2.pier) + (api.diaMissao ? api.diaMissao(E) : '');
    }
    const ehMissaoC = (t) => !!t && /Cadu/.test(t);
    function marcaDoEncontro(E) { if (E.lugar === 'casa') { const Pc = portaC(); if (Pc) api.definirMarca(Pc.C.sx, Pc.C.sz); return; } const L0 = lugar(LUGAR_ENC[E.lugar] || 'encPier'); if (L0) api.definirMarca(L0.x, L0.z); }
    function mostrarMissaoC() {
      const s = S(), c = CA(), E = c.encontro; if (!E || E.feito) return;
      if (!s.missao || ehMissaoC(s.missao)) { s.missao = textoMissao(E); api.mostrarMissao(); }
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
    // os compromissos: o encontro (o bolo), as mensagens das três cenas e o recado do começo da obra
    function checarCompromissos() {
      const s = S(), c = CA(), d = dd(), hoje = dia(), h = d.hora;
      if (s.modo !== 'livre' || document.getElementById('nmChat') || !api.fut().ligou) return;
      if (c.jogo && c.jogo.dia < hoje) { c.jogo = c.jogo.rem && c.jogo.rem.dia >= hoje ? Object.assign({ tipo: c.jogo.tipo, feito: false }, c.jogo.rem) : null; mudouAgenda(); }        // o jogo combinado passou (jogando ou não)
      const E = c.encontro;
      if (E && !E.feito && (E.dia < hoje || (E.dia === hoje && h >= E.hora + 1.5))) { c.encontro = null; mudouAgenda(); return void boloCadu(); }
      if (E && !E.feito && E.dia === hoje && h > E.hora - 2 && !ehMissaoC(s.missao)) mostrarMissaoC();
      missoes();
      if (M.ultMsg > performance.now() - 15000 || M.depois) return;   // nem logo depois de uma cena, nem com ele do lado depois do jogo
      if (remarcarJogos(c, [['convite30', 'cena30', 14.3, 16], ['convite60', 'cena60', 21.4, 22.95], ['convite100', 'cena100', 16.4, 19.6]], nomeC(), () => { mudouAgenda(); gravar(); })) return;   // (7.6.21)
      const msgOk = h >= 9 && h < 21;
      if (c.obra && hoje >= c.obra && !c.msgObra && msgOk && !c.cena100) {
        c.msgObra = true; M.ultMsg = performance.now(); gravar();
        api.mensagemCelular(nomeC(), tt(X('COMEÇOU A OBRA!!! Na beira sul do lago. Tem tapume e tudo. Passa lá pra ver!', 'CONSTRUCTION HAS STARTED!!! On the south shore of the lake. There’s a fence and everything. Come take a look!', '¡¡¡EMPEZÓ LA OBRA!!! En la orilla sur del lago. Hay vallado y todo. ¡Pásate a ver!', 'SONO INIZIATI I LAVORI!!! Sulla riva sud del lago. C’è la recinzione e tutto. Passa a vedere!', 'LES TRAVAUX ONT COMMENCÉ !!! Sur la rive sud du lac. Il y a une palissade et tout. Passe voir !')));
        return;
      }
      const val = api.Amizade.valor('cadu');
      const convite = (chave, cenaK, limiar, hFim, diaFn, txt1, txt2, deNovo) => {
        const C = c[chave];
        if (c[cenaK] || val < limiar || !msgOk) return false;
        if (C && !(C.dia < hoje || (C.dia === hoje && h >= hFim))) return false;
        if (C) somarC(-10);                                               // não apareceu: ele fica chateado (de leve) e marca de novo
        M.pulou = false; c[chave] = { dia: diaFn() }; M.ultMsg = performance.now(); mudouAgenda(); gravar();
        const av = avisoP(); if (C) api.mensagemCelular(nomeC(), tt(deNovo) + av); else api.mensagemCelular(nomeC(), tt(txt1), tt(txt2) + av);
        return true;
      };
      const proxDs = (alvo, min, h0, h1, id) => { let k = (alvo - ds() + 7) % 7; if (k < (min || 1)) k += 7; let n = hoje + k; if (c.encontro && !c.encontro.feito && c.encontro.dia === n) n += 7; if (h0 == null) return n; n = semP(n, h0, h1); { let pj = M.pulou; for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(n, h0, h1, id || 'cadu100'); q++) { n = semP(n + 7, h0, h1); pj = pj || M.pulou; } M.pulou = pj; M.pulouDia = n; } return n; };   // (8.0.26) cada convite com o próprio id   // (8.0.12) nem em cima de outro encontro marcado
      if (convite('convite30', 'cena30', 30, 16, () => proxDs(5, 1, 14.3, 16, 'cadu30'),
        X('Oi, {0}. É o Cadu. Tem uma coisa que eu nunca mostrei pra ninguém e queria mostrar pra você.', 'Hi, {0}. It’s Cadu. There’s something I’ve never shown anyone and I’d like to show you.', 'Hola, {0}. Soy Cadu. Hay algo que nunca le mostré a nadie y quería mostrártelo.', 'Ciao, {0}. Sono Cadu. C’è una cosa che non ho mai mostrato a nessuno e vorrei mostrarla a te.', 'Salut, {0}. C’est Cadu. Il y a un truc que je n’ai jamais montré à personne et je voudrais te le montrer.'),
        X('Sábado, 15h, no meu banco da praça? O da beira da avenida.', 'Saturday, 3 PM, on my bench in the square? The one by the avenue.', '¿Sábado, 15h, en mi banco de la plaza? El que está junto a la avenida.', 'Sabato, alle 15, sulla mia panchina in piazza? Quella sul bordo del viale.', 'Samedi, 15 h, sur mon banc de la place ? Celui au bord de l’avenue.'),
        X('Te esperei na praça... tudo bem, eu contei gente sozinho. Sábado que vem, 15h? Eu ainda quero te mostrar.', 'I waited for you in the square... it’s okay, I counted people on my own. Next Saturday, 3 PM? I still want to show you.', 'Te esperé en la plaza... está bien, conté gente solo. ¿El sábado que viene, 15h? Todavía te lo quiero mostrar.', 'Ti ho aspettato in piazza... va bene, ho contato la gente da solo. Sabato prossimo, alle 15? Voglio ancora mostrartelo.', 'Je t’ai attendu sur la place... c’est pas grave, j’ai compté les gens tout seul. Samedi prochain, 15 h ? Je veux toujours te le montrer.|Je t’ai attendue sur la place... c’est pas grave, j’ai compté les gens tout seul. Samedi prochain, 15 h ? Je veux toujours te le montrer.'))) return;
      if (c.cena30 && convite('convite60', 'cena60', 60, 22.95, () => proxDs(3, 1, 21.4, 22.95, 'cadu60'),
        X('Eu vou contar pro meu pai. Do negócio. Quinta, quando ele fechar o mercado, às 22h.', 'I’m going to tell my dad. About the business. Thursday, when he closes the market, at 10 PM.', 'Le voy a contar a mi papá. Lo del negocio. El jueves, cuando cierre el almacén, a las 22h.', 'Lo dico a mio padre. Dell’attività. Giovedì, quando chiude il negozio, alle 22.', 'Je vais le dire à mon père. Pour le commerce. Jeudi, quand il fermera la supérette, à 22 h.'),
        X('Fica do meu lado? Na porta do mercado. Sozinho eu travo.', 'Will you stand by me? At the market door. On my own I freeze.', '¿Te quedas a mi lado? En la puerta del almacén. Solo me trabo.', 'Mi stai accanto? Alla porta del negozio. Da solo mi blocco.', 'Tu restes à côté de moi ? À la porte de la supérette. Tout seul, je bloque.'),
        X('Eu travei. Não falei nada pra ele. Quinta que vem, 22h, na porta do mercado... eu tento de novo. Com você lá, fica mais fácil.', 'I froze. I didn’t tell him anything. Next Thursday, 10 PM, at the market door... I’ll try again. It’s easier with you there.', 'Me trabé. No le dije nada. El jueves que viene, 22h, en la puerta del almacén... lo intento de nuevo. Contigo ahí es más fácil.', 'Mi sono bloccato. Non gli ho detto niente. Giovedì prossimo, alle 22, alla porta del negozio... ci riprovo. Con te lì è più facile.', 'J’ai bloqué. Je ne lui ai rien dit. Jeudi prochain, 22 h, à la porte de la supérette... je réessaie. Avec toi là-bas, c’est plus facile.'))) return;
      if (c.cena60 && convite('convite100', 'cena100', 100, 19.6, () => proxDs(6, 2, 16.4, 19.6, 'cadu100'),
        X('TÁ PRONTO. Eu não acredito que eu tô escrevendo isso. TÁ PRONTO.', 'IT’S READY. I can’t believe I’m typing this. IT’S READY.', 'ESTÁ LISTO. No puedo creer que estoy escribiendo esto. ESTÁ LISTO.', 'È PRONTO. Non ci credo che sto scrivendo questo. È PRONTO.', 'C’EST PRÊT. Je n’arrive pas à croire que j’écris ça. C’EST PRÊT.'),
        X('Domingo, 17h, na beira do lago. A inauguração. Traz fome!', 'Sunday, 5 PM, by the lake. The grand opening. Come hungry!', 'Domingo, 17h, a orillas del lago. La inauguración. ¡Ven con hambre!', 'Domenica, alle 17, in riva al lago. L’inaugurazione. Vieni con la fame!', 'Dimanche, 17 h, au bord du lac. L’inauguration. Viens le ventre vide !'),
        X('Você não veio na inauguração... Eu esperei pra cortar a fita. Domingo que vem, 17h, eu corto de verdade. Vem?', 'You didn’t come to the opening... I waited to cut the ribbon. Next Sunday, 5 PM, I’ll cut it for real. Will you come?', 'No viniste a la inauguración... Esperé para cortar la cinta. El domingo que viene, 17h, la corto de verdad. ¿Vienes?', 'Non sei venuto all’inaugurazione... Ho aspettato per tagliare il nastro. Domenica prossima, alle 17, lo taglio davvero. Vieni?|Non sei venuta all’inaugurazione... Ho aspettato per tagliare il nastro. Domenica prossima, alle 17, lo taglio davvero. Vieni?', 'Tu n’es pas venu à l’inauguration... J’ai attendu pour couper le ruban. Dimanche prochain, 17 h, je le coupe pour de vrai. Tu viens ?|Tu n’es pas venue à l’inauguration... J’ai attendu pour couper le ruban. Dimanche prochain, 17 h, je le coupe pour de vrai. Tu viens ?'))) return;
    }
    function missoes() {
      const s = S(), c = CA(), hoje = dia(), h = dd().hora; if (ehMissaoC(s.missao)) return;
      const m = (chave, cenaK, ok, txt, lugarId) => { const C = c[chave]; if (!C || c[cenaK] || !ok(C)) return false; s.missao = T(txt); api.mostrarMissao(); const L0 = lugar(lugarId); if (L0) api.definirMarca(L0.x, L0.z); return true; };
      if (m('convite30', 'cena30', (C) => C.dia === hoje && h >= 9 && h < 16, X('Missão: encontrar o Cadu no banco da praça às 15h.', 'Mission: meet Cadu on the square bench at 3 PM.', 'Misión: encontrarte con Cadu en el banco de la plaza a las 15h.', 'Missione: incontrare Cadu sulla panchina della piazza alle 15.', 'Mission : retrouver Cadu sur le banc de la place à 15 h.'), 'praca')) return;
      if (m('convite60', 'cena60', (C) => C.dia === hoje && h >= 12 && h < 22.95, X('Missão: ficar do lado do Cadu na porta do mercado às 22h.', 'Mission: stand by Cadu at the market door at 10 PM.', 'Misión: acompañar a Cadu en la puerta del almacén a las 22h.', 'Missione: stare accanto a Cadu alla porta del negozio alle 22.', 'Mission : soutenir Cadu à la porte de la supérette à 22 h.'), 'mercFora')) return;
      m('convite100', 'cena100', (C) => C.dia === hoje && h >= 9 && h < 19.6, X('Missão: ir à inauguração do Cadu na beira do lago às 17h.', 'Mission: go to Cadu’s grand opening by the lake at 5 PM.', 'Misión: ir a la inauguración de Cadu a orillas del lago a las 17h.', 'Missione: andare all’inaugurazione di Cadu in riva al lago alle 17.', 'Mission : aller à l’inauguration de Cadu au bord du lac à 17 h.'), 'cenaQ');
    }
    function limparMissaoC() { const s = S(); if (ehMissaoC(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); } }
    function boloCadu() {
      const c = CA(); c.bolos = (c.bolos | 0) + 1; somarC(-20); api.mariposa('lembra', 'cadu');   // (8.16.0) no segundo bolo, nunca mais
      if (c.bolos >= 2) c.fechou = true;
      limparMissaoC();
      try { if (typeof Espectros !== 'undefined') Espectros.mover('tranquilo', -15, 'deu bolo no Cadu'); } catch (e) { /* ok */ }
      M.ultMsg = performance.now(); gravar();
      api.mensagemCelular(nomeC(), c.fechou ? tt(X('De novo, {0}? Tudo bem. Eu entendi. Amigos, só. Sem encontro.', 'Again, {0}? It’s okay. I get it. Just friends. No dates.', '¿Otra vez, {0}? Está bien. Entendí. Solo amigos. Sin citas.', 'Di nuovo, {0}? Va bene. Ho capito. Solo amici. Niente appuntamenti.', 'Encore, {0} ? C’est pas grave. J’ai compris. Amis, c’est tout. Plus de rendez-vous.'))
        : tt(X('Fiquei esperando... Tudo bem, acontece. Eu já tô acostumado a esperar. Mas dessa vez doeu um pouquinho.', 'I kept waiting... It’s okay, it happens. I’m used to waiting. But this time it hurt a little.', 'Me quedé esperando... Está bien, pasa. Ya estoy acostumbrado a esperar. Pero esta vez dolió un poquito.', 'Sono rimasto ad aspettare... Va bene, succede. Sono abituato ad aspettare. Ma stavolta ha fatto un po’ male.', 'J’ai attendu... C’est pas grave, ça arrive. J’ai l’habitude d’attendre. Mais cette fois, ça m’a fait un peu mal.')));
    }

    // ================================================================ AS CENAS
    function caduDaCena(roupa) { const A = ator(roupa, true); if (A.oculto) api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); registrarFala(A); largar(A); A.tipo = 'cena'; return A; }
    function zerarCabeca(A) { const m = A && A.m; if (m && m.cabeca) { m.cabeca.rotation.x = 0; m.cabeca.rotation.y = 0; m.cabeca.rotation.z = 0; if (m.cabecaLigada) usarCabeca(m, 0); } }
    function soltarCena(A) { if (!A) return; largar(A); zerarCabeca(A); A.tipo = 'caduRua'; A.ondeAtual = null; }
    function soltarJog() { const J = S().jog; for (const k of ['vara', 'caderno']) { if (J[k]) soltar(J[k]); J[k] = null; } J.gesto = null; J.poseFn = null; zerarCabeca(J); J.sentado = false; J.chao = false; J.comendo = 0; if (J.lancheSp) try { api.tirarLanche(J); } catch (e) { /* nada */ } }
    const escolher = (titulo, ops) => Escolha.mostrar(titulo, ops);
    const extras = [];
    function extra(ap, femE, roupa, cores, x, z, yaw, chave, nome, voz) {
      const V = api.criarNPCFixo(ap, femE, roupa, cores); V.tipo = 'cena'; V.x = x; V.z = z; chao(V); V.yaw = V.yawAlvo = yaw;
      if (chave) registrarExtra(chave, V, nome, voz); extras.push(V); return V;
    }
    function tirarExtras() { const s = S(); for (const V of extras.splice(0)) { try { largar(V); api.descartarPessoa(V); } catch (e) { /* nada */ } } if (s && s.falantesExtra) for (const k of ['pai', 'bene', 'rosaC']) delete s.falantesExtra[k]; }
    function ladoDoPar(a, b, d, h, ty) {
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ux = b.x - a.x, uz = b.z - a.z, n = Math.hypot(ux, uz) || 1, px = -uz / n, pz = ux / n;
      const livre = (x, z) => { const L = colCidade() || []; for (let k = 0; k <= 6; k++) { const qx = mx + (x - mx) * k / 6, qz = mz + (z - mz) * k / 6; for (const c of L) if (qx > c.x0 - 0.2 && qx < c.x1 + 0.2 && qz > c.z0 - 0.2 && qz < c.z1 + 0.2) return false; } return true; };
      const sg = livre(mx + px * d, mz + pz * d) ? 1 : -1;
      return { px: mx + px * d * sg, py: h, pz: mz + pz * d * sg, tx: mx, ty, tz: mz };
    }

    function canetaMesh() { const g = G(); g.box(0.022, 0.2, 0.022, '#2a5fa8', 0, -0.12, 0); g.box(0.014, 0.03, 0.014, '#1c1c1f', 0, -0.15, 0); g.box(0.026, 0.04, 0.026, '#c9ced4', 0, 0.08, 0); return grupoDe(g); }
    function poteMesh() { const g = G(); g.box(0.2, 0.24, 0.2, '#bfe0ea', 0, 0, 0); g.box(0.17, 0.17, 0.17, '#d8a83a', 0, 0.01, 0); g.box(0.21, 0.05, 0.21, '#c8352b', 0, 0.24, 0); g.box(0.14, 0.07, 0.205, '#f4f4ec', 0, 0.09, 0); g.box(0.08, 0.02, 0.21, '#e86aa0', 0, 0.115, 0); return grupoDe(g); }   // o pote de moedas da minhoca
    // ---- 30: O CADERNO DE PLANOS (sábado, 15h, no banco da praça): o sonho e o nome do negócio
    async function cena30() {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog; limparMissaoC(); comecar();
      const A = caduDaCena('casual'), L0 = lugar('praca');
      try {
        if (!L0) throw new Error('sem banco');
        await preto(true, 600);
        const B = L0.B, [l0, l1] = B.lugares; zona(B.x, B.z, 12);
        for (const a of [l0, l1]) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null;
        sentarA(A, l0); A.assentoUsado = l0; l0.ocupado = A; l1.ocupado = J;
        A.caderno = noJoelho(A, cadernoMesh(false), 1.4); A.contador = naPonta(A, 'D', contadorMesh()); A.poseFn = poseConta;
        const fx = Math.cos(l0.yaw), fz = -Math.sin(l0.yaw), mx = (l0.x + l1.x) / 2, mz = (l0.z + l1.z) / 2, lx = l1.x - l0.x, lz = l1.z - l0.z, ln = Math.hypot(lx, lz) || 1;
        // (8.2.3) ele está no banco contando quem passa na calçada; o jogador chega andando e senta do lado
        Dr().por(J, mx + fx * 4.6, mz + fz * 4.6 + 1.6, yawPara(-fx, -fz)); const passa = [[4401, true, 4, 1.25], [4402, false, 9, 1.35], [4407, true, 15, 1.2]].map(([sd, f, dx, v]) => { const V = Dr().gente(sd, f, mx + dx, -3.9, Math.PI); V.vaiC = andar(V, [[mx - 26, -3.9]], v); return V; }); M.fica = passa;
        cam({ px: mx + fx * 5.2, py: 2.3, pz: mz + fz * 5.2 - 3.6, tx: mx, ty: 0.75, tz: mz + 1.4, para: { px: mx + fx * 3.7, py: 1.75, pz: mz + fz * 3.7 - 2.6, tx: mx, ty: 0.75, tz: mz + 0.3 }, ms: 4200 });
        const chegaJ = Dr().andarAte(J, [[l1.x + fx * 1.25, l1.z + fz * 1.25 + 0.3]], 1.5); await preto(false, 800); await chegaJ; J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); await esperar(300);
        await fala('cadu', tt(X('Você veio! Bem na hora. Shh... espera. ...Quarenta e sete.', 'You came! Right on time. Shh... wait. ...Forty-seven.', '¡Viniste! Justo a tiempo. Shh... espera. ...Cuarenta y siete.', 'Sei venuto! Giusto in tempo. Shh... aspetta. ...Quarantasette.|Sei venuta! Giusto in tempo. Shh... aspetta. ...Quarantasette.', 'Tu es venu ! Pile à l’heure. Chut... attends. ...Quarante-sept.|Tu es venue ! Pile à l’heure. Chut... attends. ...Quarante-sept.')));
        Dialogo.esconder(); await Dr().sentarNo(J, l1); l1.ocupado = J; J.poseFn = poseColo;
        await fala('jog', tt(X('Quarenta e sete o quê?', 'Forty-seven what?', '¿Cuarenta y siete qué?', 'Quarantasette cosa?', 'Quarante-sept quoi ?')));
        await fala('cadu', tt(X('Pessoas que passaram pela avenida desde as duas. Eu conto toda semana. Tá tudo anotado aqui.', 'People who’ve walked down the avenue since two o’clock. I count them every week. It’s all written down here.', 'Personas que pasaron por la avenida desde las dos. Las cuento todas las semanas. Está todo anotado aquí.', 'Le persone passate sul viale dalle due. Le conto ogni settimana. È tutto annotato qui.', 'Les gens qui sont passés sur l’avenue depuis deux heures. Je les compte chaque semaine. Tout est noté ici.')));
        // abre o caderno no colo (a capa gira, sem apagar a tela) e a câmera vê a página por cima do ombro
        Dialogo.esconder(); A.contador.visible = false; A.poseFn = poseJoelhos; { const c0 = A.caderno; await Dr().tween(380, (k) => { c0.scale.set(1.4 * (1 - 0.85 * k), 1.4, 1.4); }); soltar(c0); A.caderno = noJoelho(A, cadernoMesh(true), 1.5); const c1 = A.caderno; await Dr().tween(320, (k) => { c1.scale.set(1.5 * (0.2 + 0.8 * k), 1.5, 1.5); }); }
        const pag = { x: l0.x + fx * 0.5, y: 0.72, z: l0.z + fz * 0.5 }; Dr().detalhe(pag, { x: l0.x + fx * 0.32 - lx / ln * 0.95, y: 1.6, z: l0.z + fz * 0.32 - lz / ln * 0.95 }, { ny: 0.42, fixo: true });
        await fala('cadu', tt(X('Eu nunca mostrei isso pra ninguém. Nem pro meu pai. Olha: horário que mais passa gente, o que as pessoas carregam, quanto tempo elas param...', 'I’ve never shown this to anyone. Not even my dad. Look: the busiest hours, what people carry, how long they stop...', 'Nunca le mostré esto a nadie. Ni a mi papá. Mira: el horario en que más gente pasa, qué lleva la gente, cuánto tiempo se queda...', 'Non l’ho mai mostrato a nessuno. Nemmeno a mio padre. Guarda: l’orario in cui passa più gente, cosa portano, quanto si fermano...', 'Je n’ai jamais montré ça à personne. Même pas à mon père. Regarde : les heures où il passe le plus de monde, ce que les gens portent, combien de temps ils s’arrêtent...')));
        Dr().plano('dois', A, J); await fala('cadu', tt(X('Eu quero ter um comércio meu, {0}. Não o mercado do meu pai... um meu. Que eu comece do zero.', 'I want a business of my own, {0}. Not my dad’s market... mine. One I start from scratch.', 'Quiero tener un negocio mío, {0}. No el almacén de mi papá... uno mío. Que yo empiece de cero.', 'Voglio un’attività mia, {0}. Non il negozio di mio padre... una mia. Che io parta da zero.', 'Je veux avoir mon propre commerce, {0}. Pas la supérette de mon père... le mien. Que je monte de zéro.')));
        const q = tt(X('Você acha que é besteira?', 'Do you think it’s silly?', '¿Te parece una tontería?', 'Pensi che sia una sciocchezza?', 'Tu trouves que c’est bête ?'));
        await fala('cadu', q);
        const ops = [tt(X('Besteira nada. Você conta gente na praça num sábado. Isso é coisa de dono.', 'Not silly at all. You count people in the square on a Saturday. That’s what owners do.', 'Para nada. Cuentas gente en la plaza un sábado. Eso es cosa de dueño.', 'Per niente. Conti la gente in piazza di sabato. Questo è da titolare.', 'Pas du tout. Tu comptes les gens sur la place un samedi. Ça, c’est un truc de patron.')),
          tt(X('E o mercado do seu pai? Ele não ia ficar chateado?', 'And your dad’s market? Wouldn’t he be upset?', '¿Y el almacén de tu papá? ¿No se pondría triste?', 'E il negozio di tuo padre? Non ci rimarrebbe male?', 'Et la supérette de ton père ? Il ne serait pas vexé ?')),
          tt(X('Você? Dono de alguma coisa? Mal consegue olhar cliente no olho.', 'You? Owner of something? You can barely look a customer in the eye.', '¿Tú? ¿Dueño de algo? Apenas puedes mirar a un cliente a los ojos.', 'Tu? Titolare di qualcosa? Riesci a malapena a guardare un cliente negli occhi.', 'Toi ? Patron de quelque chose ? Tu arrives à peine à regarder un client dans les yeux.'))];
        const r = await escolher(q, ops);
        if (r === 2) {
          await api.falaGrossa('cadu', 'cadu', ops[2], tt(X('...É. Talvez. Pode ir, {0}. Eu termino de contar sozinho.', '...Yeah. Maybe. You can go, {0}. I’ll finish counting on my own.', '...Sí. Tal vez. Puedes irte, {0}. Termino de contar solo.', '...Già. Forse. Puoi andare, {0}. Finisco di contare da solo.', '...Ouais. Peut-être. Tu peux y aller, {0}. Je finis de compter tout seul.')));
          c.cena30 = 'grossa';
        } else {
          await fala('jog', ops[r]);
          if (r === 0) { await fala('cadu', tt(X('...Ninguém nunca falou desse jeito comigo. Coisa de dono. Vou escrever isso aqui em cima.', '...Nobody’s ever talked to me like that. What owners do. I’m writing that up here at the top.', '...Nadie me habló nunca así. Cosa de dueño. Voy a escribir eso aquí arriba.', '...Nessuno mi ha mai parlato così. Da titolare. Lo scrivo qui in cima.', '...Personne ne m’a jamais parlé comme ça. Un truc de patron. Je vais l’écrire ici, en haut.'))); somarC(5); c.cena30 = 'apoio'; }
          else { await fala('cadu', tt(X('Eu amo aquele mercado. Mas ele é o sonho do meu pai. Eu quero descobrir qual é o meu.', 'I love that market. But it’s my dad’s dream. I want to find out what mine is.', 'Amo ese almacén. Pero es el sueño de mi papá. Quiero descubrir cuál es el mío.', 'Amo quel negozio. Ma è il sogno di mio padre. Voglio scoprire qual è il mio.', 'J’adore cette supérette. Mais c’est le rêve de mon père. Je veux découvrir quel est le mien.'))); somarC(3); c.cena30 = 'duvida'; }
          const q2 = tt(X('Se um dia sair... que nome você daria?', 'If it ever happens... what name would you give it?', 'Si algún día sale... ¿qué nombre le pondrías?', 'Se un giorno succede... che nome gli daresti?', 'Si ça se fait un jour... tu lui donnerais quel nom ?'));
          await fala('cadu', q2);
          const ks = ['cadu', 'sapo', 'ponto'], o2 = ks.map((k) => tt(NOMES[k].op));
          const r2 = await escolher(q2, o2); await fala('jog', o2[r2]); c.nome = ks[r2] || 'cadu'; api.mariposa('lembra', 'cadu');   // (8.16.0) o nome fica na placa do quiosque
          // escreve o nome no alto da página: a caneta anda e a palavra aparece
          Dialogo.esconder(); { const nm = placaMesh(nomeNegocio(), '#f4f4ec', '#2a3f66', 0.26, 0.055); nm.rotation.x = -Math.PI / 2; nm.position.set(0, 0.031, -0.078); nm.scale.x = 0.02; A.caderno.add(nm); const cn = Dr().naMao(A, 'D', canetaMesh(), { rx: 0, rz: 0.5 }); let kE = 0; A.poseFn = (Q, m) => { poseJoelhos(Q, m); m.bracoD.rotation.z = 0.78; m.bracoD.rotation.x = 0.36 - kE * 0.22 + Math.sin(kE * 60) * 0.03; usarCotovelo(m.bracoD, 0, 0.72 + Math.sin(kE * 74) * 0.05); };
            Dr().detalhe(pag, { x: l0.x + fx * 0.8 + lx / ln * 0.6, y: 1.65, z: l0.z + fz * 0.8 + lz / ln * 0.6 }, { fixo: true }); await Dr().tween(1700, (k) => { kE = k; nm.scale.x = Math.max(0.02, k); nm.position.x = -0.13 * (1 - k); }, true); await esperar(700); soltar(cn); A.poseFn = poseJoelhos; Dr().plano('dois', A, J, { linhas: 1 }); }
          await fala('cadu', c.nome === 'sapo' ? tt(X('Sapo Cururu! Todo mundo aqui conhece o lago. Já nasce famoso. Anotado: página um, o nome.', 'Sapo Cururu! Everyone here knows the lake. It’s born famous. Written down: page one, the name.', '¡Sapo Cururu! Aquí todos conocen el lago. Ya nace famoso. Anotado: página uno, el nombre.', 'Sapo Cururu! Qui tutti conoscono il lago. Nasce già famoso. Annotato: pagina uno, il nome.', 'Sapo Cururu ! Tout le monde ici connaît le lac. Il naît déjà célèbre. C’est noté : page un, le nom.'))
            : tt(X('Com o meu nome? ...Dá até medo. Mas eu gostei. Anotado: página um, o nome.', 'With my name? ...That’s kind of scary. But I like it. Written down: page one, the name.', '¿Con mi nombre? ...Hasta da miedo. Pero me gustó. Anotado: página uno, el nombre.', 'Con il mio nome? ...Fa quasi paura. Ma mi piace. Annotato: pagina uno, il nome.', 'Avec mon nom ? ...Ça fait presque peur. Mais j’aime bien. C’est noté : page un, le nom.')));
          // o fim: os dois olhando a avenida; ele volta a contar
          Dialogo.esconder(); soltar(A.caderno); A.caderno = noJoelho(A, cadernoMesh(false), 1.4); A.contador.visible = true; A.poseFn = poseConta; const V = Dr().gente(4411, false, mx - 9, -3.9, 0); M.fica = passa.concat([V]); andar(V, [[mx + 14, -3.9]], 1.3); Dr().olhar(A, V); Dr().olhar(J, V);
          cam({ px: mx - fx * 2.6, py: 2.0, pz: mz - 3.2, tx: mx + fx * 1.2, ty: 0.9, tz: mz + 2.2, para: { px: mx - fx * 3.4, py: 2.6, pz: mz - 4.4, tx: mx + fx * 1.2, ty: 0.9, tz: mz + 2.2 }, ms: 7000 }); await esperar(1500);
          await fala('cadu', tt(X('...Quarenta e oito. Conta comigo? O próximo é seu.', '...Forty-eight. Count with me? The next one’s yours.', '...Cuarenta y ocho. ¿Cuentas conmigo? El próximo es tuyo.', '...Quarantotto. Conti con me? Il prossimo è tuo.', '...Quarante-huit. Tu comptes avec moi ? Le prochain est pour toi.'))); await esperar(500);
        }
        Dialogo.esconder(); await preto(true, 700);
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally {
        if (!c.cena30) c.cena30 = 'feito';
        soltarCena(A); some(); soltarJog(); const L1 = lugar('praca'); if (L1 && L1.B) for (const a of L1.B.lugares) if (a.ocupado === J || a.ocupado === A) a.ocupado = null;
        dd().hora = Math.max(dd().hora, 15.8); mudouAgenda(); gravar(); terminar(); await preto(false, 500);
      }
    }

    // ---- 60: A CONVERSA COM O PAI (quinta, 22h, na porta do mercado): o pai fecha a porta de aço
    function portaAcoMesh(w, h) { const g = G(); g.box(w, h, 0.06, '#9aa0a6', 0, 0, 0); for (let y = 0.1; y < h; y += 0.14) g.box(w + 0.01, 0.025, 0.07, '#7a8088', 0, y, 0); g.box(w + 0.1, 0.12, 0.12, '#5a6068', 0, h, 0); return grupoDe(g); }
    function caixoteMesh() { const g = G(); g.box(0.5, 0.3, 0.36, '#b88a4a', 0, 0, 0); g.box(0.44, 0.05, 0.3, '#5a3a1e', 0, 0.27, 0); for (let i = 0; i < 6; i++) g.box(0.12, 0.12, 0.12, ['#d8302a', '#6cae3e', '#f2c230'][i % 3], -0.15 + (i % 3) * 0.15, 0.27, i < 3 ? -0.07 : 0.08); return grupoDe(g); }
    // o pai estende o pote de moedas com as duas mãos e o Cadu pega
    async function darPote(Pa, A) {
      Dialogo.esconder(); const p = poteMesh(), mao = (z, c) => (Q, m) => { for (const [b, sg] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = z; b.rotation.x = sg * -0.02; usarCotovelo(b, 0, c); } };
      await Dr().chegarPerto(Pa, A, 1.12, 0.9); Pa.m.corpo.add(p); p.position.set(0.44, 0.98, 0); Pa.poseFn = mao(0.8, 0.75); Dr().plano('dois', A, Pa, { linhas: 1 }); await esperar(700); Pa.poseFn = mao(1.15, 0.3); await Dr().tween(450, (k) => { p.position.x = 0.44 + 0.2 * k; }); A.poseFn = mao(1.15, 0.3); await esperar(450);
      soltar(p); A.m.corpo.add(p); p.position.set(0.6, 0.98, 0); Pa.poseFn = null; A.poseFn = mao(0.8, 0.75); await Dr().tween(450, (k) => { p.position.x = 0.6 - 0.16 * k; }); A.cabTrava = true; await esperar(900); A.cabTrava = false; soltar(p); A.poseFn = null;
    }
    async function cena60() {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog, P = PORTA('supermercado'); limparMissaoC(); comecar();
      const A = caduDaCena('mercado'); let Pa = null, porta = null;
      try {
        if (!P) throw new Error('sem mercado');
        await preto(true, 600);
        zona(P.x, P.z + 2, 12);
        A.x = P.x + 0.75; A.z = P.z + 2.05; chao(A); J.x = P.x - 0.75; J.z = P.z + 2.05; chao(J); J.sentado = false;   // um triângulo: o pai na porta, os dois na calçada
        Pa = criarPaiAtor(); Pa.x = P.x; Pa.z = P.z - 0.75; Pa.y = 0; Pa.yaw = Pa.yawAlvo = yawPara(0, 1); extras.push(Pa);   // (8.2.3) ainda lá dentro: sai pela porta com o caixote na mão
        const cx = caixoteMesh(); Pa.m.corpo.add(cx); cx.position.set(0.42, 0.92, 0); const segura = (Q, m) => { for (const [b, sg] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.75; b.rotation.x = sg * 0.05; usarCotovelo(b, 0, 0.75); } }; Pa.poseFn = segura;
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        porta = portaAcoMesh(2.4, 2.4); porta.position.set(P.x, 2.2, P.z - 0.3); prop(porta, grupoCidade());
        luz(0xffe2a8, 0.9, 8, P.x, 2.6, P.z + 1.2); luz(0xfff0d8, 0.85, 7, P.x, 2.0, P.z + 3.3);   // a luz da porta e a do poste (de frente: os rostos aparecem)
        const CAM_L = { px: P.x + 0.1, py: 2.75, pz: P.z + 4.1, tx: P.x, ty: 0.95, tz: P.z + 1.2 }, CAM_3 = { px: P.x + 0.2, py: 2.35, pz: P.z + 3.8, tx: P.x + 0.1, ty: 1.15, tz: P.z + 1.3 };   // na calçada (fora da rua: os carros passam atrás da câmera)
        // os dois na calçada, com a porta acesa no fundo; ele esfrega as mãos sem parar
        const nervoso = (Q, m) => { const t = Q.t || 0; for (const [b, sg] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.7 + Math.sin(t * 6 + sg) * 0.05; b.rotation.x = sg * 0.34; usarCotovelo(b, 0, 1.15 + Math.sin(t * 7 + sg) * 0.12); } m.corpo.rotation.z = Math.sin(t * 23) * 0.006; }; A.poseFn = nervoso;
        cam({ px: P.x + 2.9, py: 1.9, pz: P.z + 5.0, tx: P.x, ty: 1.0, tz: P.z + 1.7, para: { px: P.x + 2.0, py: 1.7, pz: P.z + 4.3, tx: P.x, ty: 1.0, tz: P.z + 1.7 }, ms: 5000 });
        await preto(false, 800); await esperar(400);
        await fala('cadu', tt(X('Você veio... Valeu. Eu tô tremendo. Ele tá fechando o mercado. É agora ou nunca.', 'You came... Thanks. I’m shaking. He’s closing the market. It’s now or never.', 'Viniste... Gracias. Estoy temblando. Está cerrando el almacén. Es ahora o nunca.', 'Sei venuto... Grazie. Sto tremando. Sta chiudendo il negozio. È ora o mai più.|Sei venuta... Grazie. Sto tremando. Sta chiudendo il negozio. È ora o mai più.', 'Tu es venu... Merci. Je tremble. Il est en train de fermer la supérette. C’est maintenant ou jamais.|Tu es venue... Merci. Je tremble. Il est en train de fermer la supérette. C’est maintenant ou jamais.')));
        Dialogo.esconder(); cam({ px: P.x + 0.05, py: 2.0, pz: P.z + 5.1, tx: P.x, ty: 1.0, tz: P.z + 0.8, linhas: 1 }); A.yawAlvo = J.yawAlvo = yawPara(0, -1); A.poseFn = null; await api.andar(Pa, [[P.x, P.z + 0.75]], 1.1); chao(Pa);   // o pai sai com o caixote da calçada
        Pa.yawAlvo = yawPara(A.x - Pa.x, A.z - Pa.z); await esperar(350); { const y0 = cx.position.y; await Dr().tween(420, (k) => { cx.position.y = y0 - 0.62 * k; cx.position.x = 0.42 + 0.1 * k; }); const w = Pa; w.poseFn = null; soltar(cx); cx.position.set(P.x - 1.05, 0.14, P.z + 0.55); cx.rotation.y = 0.2; prop(cx, grupoCidade()); }
        await fala('pai', tt(X('Ué, vocês dois aqui a essa hora? Aconteceu alguma coisa, filho?', 'Huh, you two here at this hour? Did something happen, son?', '¿Y ustedes dos aquí a esta hora? ¿Pasó algo, hijo?', 'Oh, voi due qui a quest’ora? È successo qualcosa, figliolo?', 'Tiens, vous deux ici à cette heure-ci ? Il s’est passé quelque chose, fiston ?')));
        A.yawAlvo = yawPara(Pa.x - A.x, Pa.z - A.z);
        await fala('cadu', tt(X('Pai... eu preciso te falar uma coisa.', 'Dad... I need to tell you something.', 'Papá... tengo que decirte algo.', 'Papà... devo dirti una cosa.', 'Papa... il faut que je te dise quelque chose.')));
        Dialogo.esconder(); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); A.poseFn = nervoso; Dr().plano('dois', A, J, { linhas: 1 }); await esperar(1100); A.poseFn = null;
        const q = tt(X('(O Cadu olha pra você. Ele travou.)', '(Cadu looks at you. He’s frozen.)', '(Cadu te mira. Se trabó.)', '(Cadu ti guarda. Si è bloccato.)', '(Cadu te regarde. Il est bloqué.)'));
        const ops = [tt(X('Fala do seu jeito, Cadu. Eu tô aqui.', 'Say it your way, Cadu. I’m right here.', 'Dilo a tu manera, Cadu. Estoy aquí.', 'Dillo a modo tuo, Cadu. Io sono qui.', 'Dis-le à ta façon, Cadu. Je suis là.')),
          tt(X('Seu Raimundo, o Cadu quer abrir um negócio dele. E ele vai ser ótimo nisso.', 'Mr. Raimundo, Cadu wants to open his own business. And he’ll be great at it.', 'Don Raimundo, Cadu quiere abrir un negocio propio. Y va a ser excelente en eso.', 'Signor Raimundo, Cadu vuole aprire un’attività sua. E sarà bravissimo.', 'M. Raimundo, Cadu veut ouvrir son propre commerce. Et il va être super doué.')),
          tt(X('Fala logo, Cadu. Eu não tenho a noite toda.', 'Spit it out, Cadu. I don’t have all night.', 'Habla ya, Cadu. No tengo toda la noche.', 'Sbrigati, Cadu. Non ho tutta la notte.', 'Accouche, Cadu. Je n’ai pas toute la nuit.'))];
        const r = await escolher(q, ops);
        if (r === 2) {
          await api.falaGrossa('cadu', 'cadu', ops[2], tt(X('...Esquece, pai. Não era nada.', '...Never mind, Dad. It was nothing.', '...Olvídalo, papá. No era nada.', '...Lascia stare, papà. Non era niente.', '...Laisse tomber, papa. Ce n’était rien.')));
          await fala('pai', tt(X('Hm. Então vão dormir, que amanhã tem mercado. Boa noite.', 'Hm. Then go to bed, there’s the market tomorrow. Good night.', 'Hm. Entonces a dormir, que mañana hay almacén. Buenas noches.', 'Mh. Allora a letto, che domani c’è il negozio. Buonanotte.', 'Hm. Alors au lit, demain il y a la supérette. Bonne nuit.')));
          c.cena60 = 'grossa';
        } else if (r === 0) {
          await fala('jog', ops[0]);
          A.yawAlvo = yawPara(Pa.x - A.x, Pa.z - A.z);
          await fala('cadu', tt(X('Pai, eu não quero herdar o mercado. Eu quero abrir uma coisa minha. Um quiosque, na beira do lago. Eu já fiz as contas. Todas.', 'Dad, I don’t want to inherit the market. I want to open something of my own. A kiosk, by the lake. I’ve already done the math. All of it.', 'Papá, no quiero heredar el almacén. Quiero abrir algo mío. Un quiosco, a orillas del lago. Ya hice las cuentas. Todas.', 'Papà, non voglio ereditare il negozio. Voglio aprire una cosa mia. Un chiosco, in riva al lago. Ho già fatto i conti. Tutti.', 'Papa, je ne veux pas hériter de la supérette. Je veux ouvrir quelque chose à moi. Un kiosque, au bord du lac. J’ai déjà fait les calculs. Tous.')));
          await esperar(900);
          await fala('pai', tt(X('...Quarenta anos aqui dentro. E você achou que eu ia ficar bravo?', '...Forty years in here. And you thought I’d be angry?', '...Cuarenta años aquí adentro. ¿Y pensaste que me iba a enojar?', '...Quarant’anni qui dentro. E pensavi che mi sarei arrabbiato?', '...Quarante ans là-dedans. Et tu as cru que j’allais me fâcher ?')));
          await fala('pai', tt(X('Eu comecei do zero também, filho. Com uma banquinha de verdura na feira. Lembra do pote de moedas da minhoca, de quando você era pequeno? Eu nunca gastei. Tá tudo guardado. É seu.', 'I started from scratch too, son. With a little vegetable stall at the market. Remember the jar of worm money from when you were little? I never spent it. It’s all saved. It’s yours.', 'Yo también empecé de cero, hijo. Con un puestito de verduras en la feria. ¿Te acuerdas del frasco de monedas de las lombrices, de cuando eras chico? Nunca lo gasté. Está todo guardado. Es tuyo.', 'Anch’io sono partito da zero, figliolo. Con una bancarella di verdura al mercato. Ti ricordi il barattolo delle monete dei vermi, di quando eri piccolo? Non l’ho mai speso. È tutto lì. È tuo.', 'Moi aussi, je suis parti de zéro, fiston. Avec un petit étal de légumes au marché. Tu te souviens du pot de pièces des vers de terre, quand tu étais petit ? Je ne l’ai jamais dépensé. Tout est gardé. C’est à toi.')));
          // o pote sai do bolso do avental direto para as mãos do Cadu; depois, o abraço
          await darPote(Pa, A); await Dr().abraco(Pa, A, { ms: 3000 }); await Promise.all([andar(A, [[P.x + 0.75, P.z + 2.05]], 1.1), andar(Pa, [[P.x, P.z + 0.8]], 1.1)]); chao(A); chao(Pa);
          somarC(5); c.cena60 = 'coragem';
        } else {
          await fala('jog', ops[1]);
          await fala('pai', tt(X('É verdade, filho?', 'Is that true, son?', '¿Es verdad, hijo?', 'È vero, figliolo?', 'C’est vrai, fiston ?')));
          await fala('cadu', tt(X('...É. Eu quero. Um quiosque, na beira do lago.', '...Yeah. I want to. A kiosk, by the lake.', '...Sí. Quiero. Un quiosco, a orillas del lago.', '...Sì. Lo voglio. Un chiosco, in riva al lago.', '...Oui. Je le veux. Un kiosque, au bord du lac.')));
          await fala('pai', tt(X('E por que foi o seu amigo que falou, e não você? Da próxima vez, fala você. ...Mas eu fico feliz. Tem um pote de moedas da minhoca guardado. É seu.|E por que foi a sua amiga que falou, e não você? Da próxima vez, fala você. ...Mas eu fico feliz. Tem um pote de moedas da minhoca guardado. É seu.', 'And why did your friend say it, and not you? Next time, you say it. ...But I’m happy. There’s a jar of worm money saved up. It’s yours.', '¿Y por qué lo dijo tu amigo y no tú? La próxima vez, lo dices tú. ...Pero me alegro. Hay un frasco de monedas de las lombrices guardado. Es tuyo.|¿Y por qué lo dijo tu amiga y no tú? La próxima vez, lo dices tú. ...Pero me alegro. Hay un frasco de monedas de las lombrices guardado. Es tuyo.', 'E perché l’ha detto il tuo amico e non tu? La prossima volta parli tu. ...Ma sono contento. C’è un barattolo di monete dei vermi messo da parte. È tuo.|E perché l’ha detto la tua amica e non tu? La prossima volta parli tu. ...Ma sono contento. C’è un barattolo di monete dei vermi messo da parte. È tuo.', 'Et pourquoi c’est ton ami qui l’a dit, et pas toi ? La prochaine fois, c’est toi qui parles. ...Mais je suis content. Il y a un pot de pièces des vers de terre de côté. C’est à toi.|Et pourquoi c’est ton amie qui l’a dit, et pas toi ? La prochaine fois, c’est toi qui parles. ...Mais je suis content. Il y a un pot de pièces des vers de terre de côté. C’est à toi.')));
          await darPote(Pa, A); somarC(4); c.cena60 = 'amigo';
        }
        Dialogo.esconder(); void CAM_3;
        cam({ px: P.x - 2.6, py: 1.9, pz: P.z + 4.6, tx: P.x + 0.2, ty: 1.0, tz: P.z + 1.1, linhas: 1 });
        Pa.yawAlvo = yawPara(0, -1); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); Pa.puxa = true; await Dr().tween(1500, (k) => { porta.position.y = 2.2 * (1 - k); }); Pa.puxa = false; if (api.som) try { api.som(); } catch (e) { /* sem som */ }   // ele puxa a porta de aço até o chão
        await esperar(250); Pa.yawAlvo = yawPara(1, 0.3); andar(Pa, [[P.x + 3.2, P.z + 1.2], [P.x + 9, P.z + 1.2]], 1.15); await esperar(900);   // e vai andando para casa, dando espaço para os dois
        if (c.cena60 !== 'grossa') await fala('cadu', tt(X('...Eu falei. Eu falei mesmo. Obrigado por ficar, {0}.', '...I said it. I really said it. Thanks for staying, {0}.', '...Lo dije. Lo dije de verdad. Gracias por quedarte, {0}.', '...L’ho detto. L’ho detto davvero. Grazie per essere rimasto, {0}.|...L’ho detto. L’ho detto davvero. Grazie per essere rimasta, {0}.', '...Je l’ai dit. Je l’ai vraiment dit. Merci d’être resté, {0}.|...Je l’ai dit. Je l’ai vraiment dit. Merci d’être restée, {0}.')));
        Dialogo.esconder(); await preto(true, 700);
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally {
        if (!c.cena60) c.cena60 = 'feito';
        c.obra = dia() + 1;                                                 // a obra começa amanhã (mesmo depois da grosseria: ele conta pro pai sozinho, depois)
        tirarExtras(); soltarCena(A); some(); soltarJog();
        dd().hora = Math.max(dd().hora, 22.6); mudouAgenda(); gravar(); terminar(); await preto(false, 500);
      }
    }

    // ---- 100: A INAUGURAÇÃO (domingo, 17h, na beira do lago): o tapume cai, o quiosque abre, o primeiro cliente
    // a fita: dois postes e duas metades (cada uma presa no seu poste; no corte, as duas caem)
    function fitaMesh(w) {
      const g = new THREE.Group(), Gp = G(); for (const s of [-1, 1]) Gp.box(0.08, 1.05, 0.08, '#c9a43a', s * w / 2, 0, 0); g.add(malha(Gp)); g.metades = [];
      for (const s of [-1, 1]) { const h = new THREE.Group(), Gh = G(); Gh.box(w / 2, 0.1, 0.02, '#c8202a', -s * w / 4, 0, 0); Gh.box(0.1, 0.14, 0.05, '#e8302a', -s * (w / 2 - 0.05), -0.06, 0); h.add(malha(Gh)); h.position.set(s * w / 2, 0.95, 0); g.add(h); g.metades.push([h, s]); }
      return g;
    }
    function tesouraMesh() { const g = G(); g.box(0.03, 0.2, 0.03, '#c9ced4', -0.02, -0.1, 0); g.box(0.03, 0.2, 0.03, '#c9ced4', 0.02, -0.1, 0); g.box(0.1, 0.06, 0.04, '#e8302a', 0, 0.03, 0); return malha(g); }
    async function cena100() {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog; limparMissaoC(); comecar();
      const A = caduDaCena('quiosque'); let fita = null;
      try {
        await preto(true, 700);
        zona(K.x, K.z - 2, 16);
        const zP = K.z - 3.5;                                                  // onde o povo fica (de frente para o quiosque)
        A.x = K.x; A.z = K.z - 2.15; chao(A); A.yaw = A.yawAlvo = yawPara(0, -1);
        J.x = K.x - 1.0; J.z = K.z - 3.8; chao(J); J.sentado = false; J.yaw = J.yawAlvo = yawPara(1.0 - 0, 1.65);   // o povo em arco (ninguém entre a câmera e o Cadu)
        const Pa = criarPaiAtor(['#f4f4ec', '#3a3a3e', '#f2f2ee', '#f2f2ee']); Pa.x = K.x + 2.0; Pa.z = K.z - 3.4; chao(Pa); Pa.yaw = Pa.yawAlvo = yawPara(-2.0, 1.25); extras.push(Pa);
        const apB = { pele: PELES_FITZ[4].cor, cabelo: CORES_CABELO[7].cor, estilo: Math.max(0, ESTILOS_CABELO.findIndex((x) => x.nome === 'Ralo')), rosto: Math.max(0, ROSTOS.findIndex((x) => x.nome === 'Sorridente')), labio: 3, barba: Math.max(0, ESTILOS_BARBA.findIndex((x) => x.nome === 'Média')), corBarba: CORES_CABELO[7].cor };
        const Be = extra(apB, false, 15, ['#f2f2ee', '#3a5a7a', '#c8352b', '#2a2a2a'], K.x + 2.7, K.z - 2.6, yawPara(-2.7, 0.45), 'bene', T(TX.bene), 4);
        const temRosa = !!(s.rosaMod && s.rosaMod.ap);
        const Ro = temRosa ? extra(s.rosaMod.ap(), true, 1, ['#e86a9a', '#3a5a8c', '#f2c230', '#f2c230'], K.x - 2.4, K.z - 3.1, yawPara(2.4, 0.95), 'rosaC', T(TX.rosa), 0) : null;
        const por = (V, x, z) => { if (!V) return; V.x = K.x + x; V.z = K.z + z; chao(V); V.yaw = V.yawAlvo = yawPara(-x - 0.4, -z - 0.6); };
        fita = fitaMesh(3.6); fita.position.set(K.x, 0, K.z - 2.55); prop(fita, grupoCidade());
        M.fica = extras.slice();
        for (const [sd, f, x, z] of [[4501, true, 3.9, -3.5], [4502, false, -3.7, -3.6], [4503, true, 4.6, -2.5], [4505, false, -4.6, -2.5]]) Dr().gente(sd, f, K.x + x, K.z + z, yawPara(-x, -z - 1.4)); M.fica = M.fica.concat(s.npcs.filter((V) => V.tipo === 'cena'));   // (8.2.3) mais gente da cidade veio
        const camPovo = { px: K.x + 3.4, py: 2.0, pz: K.z - 8.6, tx: K.x - 0.2, ty: 1.15, tz: K.z - 2.6 };
        cam({ px: K.x - 7.5, py: 3.4, pz: K.z - 9.5, tx: K.x - 0.5, ty: 0.9, tz: K.z - 2.4, para: { px: K.x + 0.6, py: 2.3, pz: K.z - 7.6, tx: K.x, ty: 1.1, tz: K.z - 2.4 }, ms: 4200 });   // a câmera passa por cima da água até a festa
        await preto(false, 900); await esperar(2600);
        A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
        await fala('cadu', tt(X('Você veio! Todo mundo veio... ai, meu Deus. Todo mundo veio mesmo.', 'You came! Everyone came... oh my God. Everyone really came.', '¡Viniste! Vinieron todos... ay, Dios mío. Vinieron todos de verdad.', 'Sei venuto! Sono venuti tutti... oddio. Sono venuti proprio tutti.|Sei venuta! Sono venuti tutti... oddio. Sono venuti proprio tutti.', 'Tu es venu ! Tout le monde est venu... oh mon Dieu. Tout le monde est vraiment venu.|Tu es venue ! Tout le monde est venu... oh mon Dieu. Tout le monde est vraiment venu.')));
        if (temRosa) await fala('rosaC', tt(X('Eu avisei a cidade inteira! Inclusive quem não perguntou.', 'I told the whole town! Including people who didn’t ask.', '¡Le avisé a toda la ciudad! Incluso a los que no preguntaron.', 'L’ho detto a tutta la città! Anche a chi non me l’ha chiesto.', 'J’ai prévenu toute la ville ! Même ceux qui n’avaient rien demandé.')));
        await fala('bene', tt(X('O menino vai vender o peixe do meu lago. Eu pesco, ele assa. Sociedade boa, essa!', 'The boy is going to sell fish from my lake. I catch, he grills. A good partnership, that!', 'El chico va a vender el pescado de mi lago. Yo pesco, él asa. ¡Buena sociedad!', 'Il ragazzo venderà il pesce del mio lago. Io pesco, lui arrostisce. Bella società, questa!', 'Le petit va vendre le poisson de mon lac. Moi je pêche, lui il grille. Une belle association, ça !')));
        await fala('pai', tt(X('Fala alguma coisa, filho. Discurso!', 'Say something, son. Speech!', 'Di algo, hijo. ¡Discurso!', 'Di’ qualcosa, figliolo. Discorso!', 'Dis quelque chose, fiston. Un discours !')));
        A.yawAlvo = yawPara(0, -1);
        Dr().atuar(A, 'nuca', 1400); cam({ px: K.x + 0.9, py: 1.75, pz: K.z - 5.0, tx: K.x, ty: 1.0, tz: K.z - 2.15 });   // de trás do povo, mais perto que a abertura: o discurso para todo mundo
        await fala('cadu', tt(X('Discurso... tá. É... Quando eu era pequeno, me trancaram num armário da escola.', 'A speech... okay. Um... When I was little, they locked me in a school locker.', 'Discurso... bueno. Eh... Cuando era chico, me encerraron en un casillero de la escuela.', 'Discorso... va bene. Ehm... Quando ero piccolo, mi hanno chiuso in un armadietto della scuola.', 'Un discours... d’accord. Euh... Quand j’étais petit, on m’a enfermé dans un casier de l’école.')));
        if (salvou()) await fala('cadu', tt(X('Quem abriu a porta foi {0}. Tá ali, olha. E desde aquele dia eu aprendi que uma porta aberta muda tudo.', 'The one who opened the door was {0}. Right there, look. And since that day I’ve learned that an open door changes everything.', 'Quien abrió la puerta fue {0}. Está ahí, miren. Y desde ese día aprendí que una puerta abierta lo cambia todo.', 'A aprire la porta è stato {0}. È lì, guardate. E da quel giorno ho imparato che una porta aperta cambia tutto.|A aprire la porta è stata {0}. È lì, guardate. E da quel giorno ho imparato che una porta aperta cambia tutto.', 'Celui qui a ouvert la porte, c’est {0}. Là, regardez. Et depuis ce jour-là, j’ai appris qu’une porte ouverte, ça change tout.|Celle qui a ouvert la porte, c’est {0}. Là, regardez. Et depuis ce jour-là, j’ai appris qu’une porte ouverte, ça change tout.')));
        else await fala('cadu', tt(X('E eu cresci achando que nunca ia ser nada. Aí eu conheci gente que acreditou em mim antes de mim. Uma dessas pessoas tá bem aqui do meu lado.', 'And I grew up thinking I’d never amount to anything. Then I met people who believed in me before I did. One of them is standing right next to me.', 'Y crecí pensando que nunca iba a ser nada. Después conocí gente que creyó en mí antes que yo. Una de esas personas está aquí, a mi lado.', 'E sono cresciuto pensando che non sarei mai stato niente. Poi ho conosciuto gente che ha creduto in me prima di me. Una di queste persone è proprio qui accanto a me.', 'Et j’ai grandi en pensant que je ne serais jamais rien. Puis j’ai rencontré des gens qui ont cru en moi avant moi. L’une d’elles est juste là, à côté de moi.')));
        await fala('cadu', tt(X('Então... hoje eu abro uma porta que é minha. Bem-vindos ao {1}!', 'So... today I’m opening a door that’s mine. Welcome to {1}!', 'Entonces... hoy abro una puerta que es mía. ¡Bienvenidos a {1}!', 'Quindi... oggi apro una porta che è mia. Benvenuti al {1}!', 'Alors... aujourd’hui, j’ouvre une porte qui est la mienne. Bienvenue chez {1} !')).split('{1}').join(nomeNegocio()));
        Dialogo.esconder();
        // (8.2.3) o TAPUME CAI de verdade: treme, tomba para trás e o quiosque aparece atrás dele (sem apagar a tela)
        const povo = s.npcs.filter((V) => V.tipo === 'cena' && V !== A), tp = M.vis.tapume; cam({ px: K.x + 1.6, py: 2.2, pz: K.z - 8.4, tx: K.x, ty: 1.35, tz: K.z - 1.0 }); await esperar(500);
        if (tp) { const gt = tp.g, y0 = gt.position.y; tirarCols(tp.cols); M.vis.tapume = null; await Dr().tween(500, (k) => { gt.position.x = Math.sin(k * 40) * 0.05; }); M.tapumeCaiu = true; M.quiosqueCena = true; visuais(); await Dr().tween(900, (k) => { gt.position.y = y0 - 2.9 * k * k; }, true); soltar(gt); } else { M.tapumeCaiu = true; M.quiosqueCena = true; visuais(); }
        for (const V of povo) Dr().atuar(V, 'palmas'); Dr().atuar(J, 'viva', 1800); await esperar(1500);
        A.yaw = A.yawAlvo = yawPara(0, -1); const tes = naPonta(A, 'D', tesouraMesh());   // de frente para a fita, com a tesoura
        Dr().detalhe({ x: K.x, y: 1.05, z: K.z - 2.5 }, { x: K.x + 0.55, y: 1.6, z: K.z - 4.7 }); await esperar(350);
        A.poseFn = (A2, m) => { m.bracoD.rotation.z = 1.05; m.bracoD.rotation.x = 0.12; usarCotovelo(m.bracoD, 0, 0.35 + Math.max(0, Math.sin((A2.t || 0) * 9)) * 0.12); if (m.cabecaLigada) usarCabeca(m, -0.2); }; await esperar(700);
        for (let i = 1; i <= 12; i++) { for (const [h, s] of fita.metades) h.rotation.z = s * 1.35 * i / 12; await esperar(40); }   // cortou: as metades caem
        Dr().confete(K.x - 1.6, 1.6, K.z - 2.6); Dr().confete(K.x + 1.6, 1.6, K.z - 2.6); await esperar(300); soltar(tes); A.poseFn = null; Dr().atuar(A, 'viva', 1900); for (const V of povo) Dr().atuar(V, 'viva', 1900);
        cam({ px: K.x - 2.8, py: 1.7, pz: K.z - 7.0, tx: K.x, ty: 1.35, tz: K.z - 2.0, para: { px: K.x - 1.6, py: 1.7, pz: K.z - 6.0, tx: K.x, ty: 1.35, tz: K.z - 2.0 }, ms: 3000 }); await esperar(2300); soltar(fita); for (const V of povo) Dr().atuar(V, null);
        // ele dá a volta e entra atrás do balcão; o jogador chega perto; o povo abre a roda
        const vaiA = Dr().andarAte(A, [[K.x + 1.9, K.z - 2.3], [K.x + 2.8, K.z + 0.2], [K.x + 2.6, K.z + 2.1], [K.x + 1.55, K.z + 0.95], [K.x - 0.4, K.z - 0.05]], 2.3); cam({ px: K.x - 3.4, py: 2.3, pz: K.z - 5.6, tx: K.x + 0.7, ty: 0.95, tz: K.z - 0.6, para: { px: K.x - 2.4, py: 1.9, pz: K.z - 5.0, tx: K.x + 0.1, ty: 1.0, tz: K.z - 0.9 }, ms: 5200 }); const vaiJ = Dr().andarAte(J, [[K.x - 1.05, K.z - 1.9]], 1.2);
        await vaiA; await vaiJ; A.x = K.x - 0.4; A.z = K.z - 0.4; chao(A); A.yawAlvo = yawPara(0, -1); A.poseFn = poseBalcao; J.yawAlvo = yawPara(0.65, 1);
        por(Pa, -2.3, -3.0); por(Be, -3.0, -2.3); por(Ro, -1.6, -3.9);                 // o povo vai para o lado (a câmera fica livre)
        cam({ px: K.x + 1.9, py: 1.65, pz: K.z - 3.9, tx: K.x - 0.4, ty: 1.05, tz: K.z - 1.0 });
        await esperar(300);
        const q = tt(X('Primeiro cliente oficial! O que vai ser?|Primeira cliente oficial! O que vai ser?', 'First official customer! What’ll it be?', '¡Primer cliente oficial! ¿Qué va a ser?|¡Primera clienta oficial! ¿Qué va a ser?', 'Primo cliente ufficiale! Cosa prendi?|Prima cliente ufficiale! Cosa prendi?', 'Premier client officiel ! Qu’est-ce que ce sera ?|Première cliente officielle ! Qu’est-ce que ce sera ?'));
        await fala('cadu', q);
        const ops = [tt(X('O espetinho de tucunaré!', 'The peacock bass skewer!', '¡La brocheta de tucunaré!', 'Lo spiedino di tucunaré!', 'La brochette de tucunaré !')), tt(X('Um açaí, por favor.', 'An açaí, please.', 'Un açaí, por favor.', 'Un açaí, per favore.', 'Un açaí, s’il te plaît.')),
          tt(X('Quiosque em cidade pequena? Dou três meses.', 'A kiosk in a small town? I give it three months.', '¿Un quiosco en un pueblo? Le doy tres meses.', 'Un chiosco in un paesino? Gli do tre mesi.', 'Un kiosque dans une petite ville ? Je lui donne trois mois.'))];
        const r = await escolher(q, ops);
        if (r === 2) {
          await api.falaGrossa('cadu', 'cadu', ops[2], tt(X('...Três meses, então. Vou fazer valer cada um.', '...Three months, then. I’ll make every one count.', '...Tres meses, entonces. Voy a hacer que valga cada uno.', '...Tre mesi, allora. Farò valere ognuno di essi.', '...Trois mois, alors. Je vais faire compter chacun d’eux.')));
          c.cena100 = 'grossa'; api.mariposa('lembra', 'cadu');
        } else {
          await fala('jog', ops[r]);
          await fala('cadu', r === 0 ? tt(X('Tucunaré do lago, pescado pelo seu Bené e assado pelo dono. Saindo!', 'Peacock bass from the lake, caught by Mr. Bené and grilled by the owner. Coming right up!', 'Tucunaré del lago, pescado por don Bené y asado por el dueño. ¡Ya sale!', 'Tucunaré del lago, pescato dal signor Bené e arrostito dal titolare. In arrivo!', 'Du tucunaré du lac, pêché par M. Bené et grillé par le patron. Ça arrive !'))
            : tt(X('Açaí da casa, com tapioca por cima. Igualzinho o da minha mãe. Saindo!', 'House açaí, with tapioca on top. Just like my mom’s. Coming right up!', 'Açaí de la casa, con tapioca arriba. Igualito al de mi mamá. ¡Ya sale!', 'Açaí della casa, con la tapioca sopra. Uguale a quello di mia madre. In arrivo!', 'Açaí maison, avec du tapioca dessus. Pareil que celui de ma mère. Ça arrive !')));
          Dialogo.esconder(); A.gesto = 'aperto'; await esperar(900); A.gesto = null;
          api.darLanche(J, iconeItem(r === 0 ? 'espeto' : 'acai')); J.comendo = 3.2; Dr().plano('dois', J, A, { linhas: 1 }); await esperar(3300); try { api.tirarLanche(J); } catch (e) { /* nada */ } J.comendo = 0;
          // sai de trás do balcão e vem até o jogador (a câmera vai com ele): o abraço
          { const vem = Dr().andarAte(A, [[K.x + 1.55, K.z + 0.95], [K.x + 2.6, K.z + 1.9], [K.x + 2.7, K.z - 1.6], [K.x + 0.9, K.z - 2.6]], 2.5); cam({ px: K.x + 1.4, py: 2.0, pz: K.z - 6.6, tx: K.x + 0.7, ty: 0.95, tz: K.z - 1.6 }); await esperar(600); andar(J, [[K.x - 0.3, K.z - 2.6]], 1.1); await vem; }
          await Dr().abraco(A, J, { ms: 2800, coracao: true });
          await fala('cadu', tt(X('Obrigado por acreditar quando nem eu acreditava, {0}.', 'Thank you for believing in me when even I didn’t, {0}.', 'Gracias por creer cuando ni yo creía, {0}.', 'Grazie per averci creduto quando nemmeno io ci credevo, {0}.', 'Merci d’y avoir cru quand même moi je n’y croyais pas, {0}.')));
          somarC(5); c.cena100 = r === 0 ? 'espeto' : 'acai';
        }
        Dialogo.esconder(); await preto(true, 700);
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      finally {
        if (!c.cena100) c.cena100 = 'feito';
        c.quiosque = dia(); M.quiosqueCena = false; M.tapumeCaiu = false; soltar(fita);
        tirarExtras(); soltarCena(A); some(); soltarJog(); visuais();
        dd().hora = Math.max(dd().hora, 18.2); mudouAgenda(); gravar(); terminar(); await preto(false, 600);
        api.aviso(T(TX.quiosqueAberto)); setTimeout(() => { if (S()) api.aviso(''); }, 5200);
      }
    }

    // ================================================================ OS ENCONTROS
    function pernasPier(A, m, bal) { const s = Math.sin((A.tP = (A.tP || 0) + 1 / 60) * 1.1 + (A.fase || 0)) * (bal || 0.06); m.pernaE.rotation.z = m.pernaD.rotation.z = 1.5; usarJoelhos(m, -0.95 + s, -0.95 - s); }
    function posePierVara(A, m) { pernasPier(A, m, 0.1); for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.95; b.rotation.x = s * 0.12; usarCotovelo(b, 0, 0.5); } }
    // a vara apoiada nas mãos de quem está sentado na beira do píer, com a linha descendo até a água (e a boia)
    function varaPier(A) {
      const g = new THREE.Group(), Gv = G(), L = 2.0, ang = 0.42;
      Gv.box(L, 0.035, 0.035, '#5a3a22', -L / 2, 0, 0); Gv.box(0.1, 0.08, 0.08, '#2a2a30', -0.25, -0.02, 0);
      const vara = grupoDe(Gv); vara.rotation.z = -ang; g.add(vara);
      const tx = -L * Math.cos(ang), ty = L * Math.sin(ang), Gl = G(); Gl.box(0.012, ty + 0.85, 0.012, '#e8e8e0', tx, -0.85, 0); Gl.box(0.07, 0.09, 0.07, '#e8302a', tx, -0.88, 0);
      const lin = malha(Gl); g.add(lin); g.linha = lin; g.position.set(A.x - 0.55, 0.78, A.z); prop(g, grupoCidade()); return g;   // a base na altura das mãos (não do peito)
    }
    async function encontro(E) {
      if (M.cena) return; const c = CA();
      E.feito = true; c.encontros = (c.encontros | 0) + 1; api.gravar('chegada'); limparMissaoC();
      try {
        if (E.lugar === 'pier') await encontroPier(true);
        else if (E.lugar === 'casa') await encontroCasa();
        else if (E.lugar === 'deque') await encontroDeque();
        else await encontroPier(false);
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } await preto(false, 200); }
      finally { soltarCena(M.A); some(); soltarJog(); tirarVagalumes(); mudouAgenda(); gravar(); dd().hora = Math.max(dd().hora, (E.hora || 18) + 1.3); terminar(); await preto(false, 500); }
    }
    // 1º: a PONTA DO PÍER, pescando ao pôr do sol · do 4º em diante, o mesmo píer sem falas
    async function encontroPier(falas) {
      comecar(); const s = S(), J = s.jog, A = caduDaCena('encontro'), P = api.PIER, xP = P.x0, zM = (P.z0 + P.z1) / 2;
      await preto(true, 500);
      const xs = xP + 0.3;
      sentarEm(A, xs, zM - 0.5, Math.PI, 0.47); sentarEm(J, xs, zM + 0.5, Math.PI, 0.47); A.chao = J.chao = true; A.fase = 0.4; J.fase = 2.1;
      A.poseFn = posePierVara; J.poseFn = posePierVara; zona(xP + 4, zM, 14);
      M.varaA = varaPier(A); varaPier(J);
      cam({ px: xP + 3.0, py: 2.4, pz: zM + 2.2, tx: xP - 4.5, ty: 0.35, tz: zM - 0.6 });
      await preto(false, 800); await esperar(1500);
      cam({ px: xP - 3.1, py: 1.9, pz: zM + 0.2, tx: xP + 0.2, ty: 0.6, tz: zM });
      if (falas) {
        await fala('cadu', tt(X('Eu trouxe duas varas. E minhoca. E sanduíche. E protetor solar. ...Eu trouxe coisa demais, né?', 'I brought two rods. And worms. And sandwiches. And sunscreen. ...I brought too much stuff, didn’t I?', 'Traje dos cañas. Y lombrices. Y sándwiches. Y protector solar. ...Traje demasiadas cosas, ¿no?', 'Ho portato due canne. E i vermi. E i panini. E la crema solare. ...Ho portato troppa roba, vero?', 'J’ai apporté deux cannes. Et des vers. Et des sandwichs. Et de la crème solaire. ...J’ai apporté trop de trucs, hein ?')));
        const q = tt(X('Sabe por que eu gosto tanto de pescar?', 'Do you know why I like fishing so much?', '¿Sabes por qué me gusta tanto pescar?', 'Sai perché mi piace tanto pescare?', 'Tu sais pourquoi j’aime autant pêcher ?'));
        await fala('cadu', q);
        const ops = [tt(X('Porque é calmo?', 'Because it’s calm?', '¿Porque es tranquilo?', 'Perché è tranquillo?', 'Parce que c’est calme ?')), tt(X('Porque você é bom nisso.', 'Because you’re good at it.', 'Porque eres bueno en eso.', 'Perché sei bravo.', 'Parce que tu es doué.')), tt(X('Porque não precisa falar com ninguém?', 'Because you don’t have to talk to anyone?', '¿Porque no hace falta hablar con nadie?', 'Perché non devi parlare con nessuno?', 'Parce qu’on n’est obligé de parler à personne ?'))];
        const r = await escolher(q, ops); await fala('jog', ops[r]);
        await fala('cadu', r === 0 ? tt(X('Porque ninguém tem pressa. Nem o peixe. Nem eu... quando tô com você.', 'Because nobody’s in a hurry. Not the fish. Not me either... when I’m with you.', 'Porque nadie tiene apuro. Ni el pez. Ni yo... cuando estoy contigo.', 'Perché nessuno ha fretta. Né il pesce. Né io... quando sto con te.', 'Parce que personne n’est pressé. Ni le poisson. Ni moi... quand je suis avec toi.'))
          : r === 1 ? tt(X('Eu sou bom em esperar. Na escola eu esperava o recreio acabar escondido. Aqui eu espero e vem coisa boa.', 'I’m good at waiting. At school I waited for recess to end, hiding. Here I wait and good things come.', 'Soy bueno esperando. En la escuela esperaba escondido a que terminara el recreo. Aquí espero y llegan cosas buenas.', 'Sono bravo ad aspettare. A scuola aspettavo nascosto che finisse la ricreazione. Qui aspetto e arrivano cose belle.', 'Je suis doué pour attendre. À l’école, j’attendais caché que la récré se termine. Ici, j’attends et il arrive de bonnes choses.'))
            : tt(X('...Também. Mas hoje eu queria falar. Com você.', '...That too. But today I wanted to talk. To you.', '...También. Pero hoy quería hablar. Contigo.', '...Anche. Ma oggi volevo parlare. Con te.', '...Aussi. Mais aujourd’hui, je voulais parler. Avec toi.')));
        { const vA = M.varaA; if (vA && vA.linha) (async () => { for (let i = 0; i < 14; i++) { vA.linha.position.y = -Math.abs(Math.sin(i * 0.9)) * 0.12; await esperar(70); } vA.linha.position.y = 0; })(); }   // a boia afunda e volta
        await fala('cadu', tt(X('Olha a boia! Beliscou! ...Escapou. Tudo bem. Ele volta. Eles sempre voltam.', 'Look at the bobber! A nibble! ...It got away. That’s okay. It’ll come back. They always come back.', '¡Mira la boya! ¡Picó! ...Se escapó. Está bien. Va a volver. Siempre vuelven.', 'Guarda il galleggiante! Ha abboccato! ...È scappato. Va bene. Tornerà. Tornano sempre.', 'Regarde le bouchon ! Ça mord ! ...Il s’est échappé. C’est pas grave. Il reviendra. Ils reviennent toujours.')));
        somarC(4); Dialogo.esconder();
      } else await esperar(2600);
      await preto(true, 700); limparProps();
      for (const B of [A, J]) { B.poseFn = null; B.sentado = false; B.chao = false; B.y = 0; }
      const c0 = { x: P.x1 + 2.6, z: zM + 0.6 }; await despedida(A, c0, { x: 1, z: 0 }, !falas, [[c0.x - 0.5, c0.z - 1.8], [c0.x + 1.8, c0.z - 3.0], [c0.x + 3.2, c0.z - 5.6]]);
    }
    // 3º: o DEQUE do lago de noite: os VAGA-LUMES
    function poseVagalumes() {
      const L = M.vagalumes; if (!L) return; const t = performance.now() / 1000;
      for (const v of L.lista) { v.s.position.set(v.x + Math.sin(t * v.f + v.p) * 0.6, v.y + Math.sin(t * v.f * 1.3 + v.p) * 0.25, v.z + Math.cos(t * v.f * 0.8 + v.p) * 0.6); v.s.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2 + v.p)); }
      L.raf = requestAnimationFrame(poseVagalumes);
    }
    function vagalumes(cx, cz, n) {
      tirarVagalumes(); const lista = [];
      for (let i = 0; i < n; i++) { const mat = new THREE.SpriteMaterial({ color: 0xd8ff6a, transparent: true, opacity: 0.8, depthWrite: false }), s = new THREE.Sprite(mat); s.scale.set(0.09, 0.09, 1); grupoCidade().add(s); lista.push({ s, x: cx + (Math.random() - 0.5) * 6, y: 0.6 + Math.random() * 1.6, z: cz + (Math.random() - 0.5) * 6, f: 0.4 + Math.random() * 0.6, p: Math.random() * 6.3 }); }
      M.vagalumes = { lista, raf: requestAnimationFrame(poseVagalumes) };
    }
    function tirarVagalumes() { const L = M.vagalumes; if (!L) return; cancelAnimationFrame(L.raf); for (const v of L.lista) { if (v.s.parent) v.s.parent.remove(v.s); v.s.material.dispose(); } M.vagalumes = null; }
    async function encontroDeque() {
      comecar(); const s = S(), J = s.jog, A = caduDaCena('encontro'), b = bancoDeque(); if (b.length < 2) throw new Error('sem banco');
      await preto(true, 500);
      const [l0, l1] = b; zona(l0.x, l0.z, 12);
      for (const a of b) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null;
      sentarA(A, l0); sentarA(J, l1); A.assentoUsado = l0; A.poseFn = J.poseFn = poseColo;
      const f = frente({ x: (l0.x + l1.x) / 2, z: (l0.z + l1.z) / 2, yaw: l0.yaw }, 4.3);
      luz(0xb8c8ff, 0.55, 9, f.x, 3.2, f.z);
      cam({ px: f.x, py: 1.9, pz: f.z, tx: (l0.x + l1.x) / 2, ty: 1.05, tz: (l0.z + l1.z) / 2 });
      await preto(false, 700); await esperar(500);
      await fala('cadu', tt(X('Espera... desliga a luz do celular. Agora olha pra água.', 'Wait... turn off your phone light. Now look at the water.', 'Espera... apaga la luz del celular. Ahora mira el agua.', 'Aspetta... spegni la luce del telefono. Adesso guarda l’acqua.', 'Attends... éteins la lumière de ton téléphone. Maintenant, regarde l’eau.')));
      Dialogo.esconder(); const fv = frente({ x: (l0.x + l1.x) / 2, z: (l0.z + l1.z) / 2, yaw: l0.yaw }, 2.6); vagalumes(fv.x, fv.z, 22); await esperar(2200);
      await fala('cadu', tt(X('Vaga-lume. Eles só aparecem aqui, perto da água, quando a noite tá quentinha. Eu descobri sozinho, com doze anos. Nunca mostrei pra ninguém.', 'Fireflies. They only show up here, by the water, when the night is warm. I found out on my own when I was twelve. I’ve never shown anyone.', 'Luciérnagas. Solo aparecen aquí, cerca del agua, cuando la noche está tibia. Lo descubrí solo, a los doce años. Nunca se lo mostré a nadie.', 'Lucciole. Compaiono solo qui, vicino all’acqua, quando la notte è calda. L’ho scoperto da solo, a dodici anni. Non l’ho mai mostrato a nessuno.', 'Des lucioles. Elles n’apparaissent qu’ici, près de l’eau, quand la nuit est douce. Je l’ai découvert tout seul, à douze ans. Je ne l’ai jamais montré à personne.')));
      const q = tt(X('Na escola eu achava que ninguém nunca ia gostar de mim. Você acha que... eu tava errado?', 'At school I thought nobody would ever like me. Do you think... I was wrong?', 'En la escuela pensaba que nadie me iba a querer nunca. ¿Crees que... estaba equivocado?', 'A scuola pensavo che non sarei mai piaciuto a nessuno. Pensi che... mi sbagliassi?', 'À l’école, je pensais que personne ne m’aimerait jamais. Tu crois que... je me trompais ?'));
      await fala('cadu', q);
      const ops = [tt(X('Tava muito errado.', 'You were very wrong.', 'Estabas muy equivocado.', 'Ti sbagliavi di grosso.', 'Tu te trompais complètement.')), tt(X('Eu gosto de você, Cadu.', 'I like you, Cadu.', 'Me gustas, Cadu.', 'Mi piaci, Cadu.', 'Je t’aime bien, Cadu.')), tt(X('A gente vai descobrindo junto.', 'We’ll figure it out together.', 'Lo vamos descubriendo juntos.', 'Lo scopriremo insieme.', 'On va le découvrir ensemble.'))];
      const r = await escolher(q, ops); await fala('jog', ops[r]);
      await fala('cadu', r === 0 ? tt(X('Então... eu posso parar de achar isso? ...Tô parando agora. Pronto. Parei.', 'So... I can stop thinking that? ...I’m stopping now. There. I stopped.', 'Entonces... ¿puedo dejar de pensarlo? ...Estoy dejando ahora. Listo. Dejé.', 'Allora... posso smettere di pensarlo? ...Sto smettendo adesso. Ecco. Ho smesso.', 'Alors... je peux arrêter de le penser ? ...J’arrête maintenant. Voilà. J’ai arrêté.'))
        : r === 1 ? tt(X('Fala de novo? ...Não, não fala. Eu ia desmaiar aqui no deque e cair na água.', 'Say it again? ...No, don’t. I’d faint right here on the dock and fall in the water.', '¿Lo dices otra vez? ...No, no lo digas. Me desmayaría aquí en la terraza y me caería al agua.', 'Lo ripeti? ...No, non dirlo. Sverrei qui sulla piattaforma e cadrei in acqua.', 'Tu le redis ? ...Non, ne le dis pas. Je tomberais dans les pommes ici sur la terrasse et je finirais dans l’eau.'))
          : tt(X('Junto. Gostei dessa palavra. Vou anotar.', 'Together. I like that word. I’m writing it down.', 'Juntos. Me gustó esa palabra. La voy a anotar.', 'Insieme. Mi piace questa parola. Me la segno.', 'Ensemble. J’aime bien ce mot. Je le note.')));
      somarC(4); Dialogo.esconder(); await preto(true, 700); tirarVagalumes();
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null; if (l1.ocupado === J) l1.ocupado = null;
      A.poseFn = J.poseFn = null; const f2 = frente({ x: l0.x, z: l0.z, yaw: l0.yaw }, -1.3); levantarAtor(A, f2.x, f2.z); J.sentado = false;
      const ux = Math.cos(l0.yaw), uz = -Math.sin(l0.yaw);
      const cD = frente({ x: (l0.x + l1.x) / 2, z: (l0.z + l1.z) / 2, yaw: l0.yaw }, -1.9);
      await despedida(A, cD, { x: -uz, z: ux }, false, [[cD.x + uz * 2.2 - ux * 0.6, cD.z - ux * 2.2 - uz * 0.6], [cD.x + uz * 4.8 - ux * 1.2, cD.z - ux * 4.8 - uz * 1.2]]   /* sai de lado (antes ele vinha para a câmera) */);
    }
    async function despedida(A, c0, u, mudo, saida, dentro) {
      const s = S(), J = s.jog, c = CA(), ux = u.x, uz = u.z, px = -uz, pz = ux;
      A.x = c0.x - ux * 0.5; A.z = c0.z - uz * 0.5; J.x = c0.x + ux * 0.5; J.z = c0.z + uz * 0.5; if (!dentro) { chao(A); chao(J); } else { A.y = J.y = 0; } J.rota = null;
      A.yaw = A.yawAlvo = yawPara(ux * 0.6 + px, uz * 0.6 + pz); J.yaw = J.yawAlvo = yawPara(-ux * 0.6 + px, -uz * 0.6 + pz);
      cam(dentro ? { px: c0.x + px * 2.6, py: 1.6, pz: c0.z + pz * 2.6, tx: c0.x, ty: 1.0, tz: c0.z } : { px: c0.x + px * 4.2, py: 1.75, pz: c0.z + pz * 4.2, tx: c0.x, ty: 0.95, tz: c0.z }); if (!dentro) zona(c0.x, c0.z, 14);
      await preto(false, 700); await esperar(300);
      const podeBeijo = !!c.namorando || api.relPode('cadu') && api.Amizade.valor('cadu') >= (api.BEIJO_MIN || 60);
      const r = await escolher(T(TX.comoDespede), [T(TX.abracar), T(TX.beijar), T(TX.toca)]);
      const de = (d) => { A.x = c0.x - ux * d / 2; A.z = c0.z - uz * d / 2; J.x = c0.x + ux * d / 2; J.z = c0.z + uz * d / 2; A.yaw = A.yawAlvo = yawPara(ux, uz); J.yaw = J.yawAlvo = yawPara(-ux, -uz); };
      let beijou = false;
      if (r === 0) { de(api.ABRACO_D); A.gesto = J.gesto = 'abraco'; await esperar(3200); }
      else if (r === 1 && podeBeijo) { de(api.BEIJO_D || 0.66); A.gesto = J.gesto = 'beijo'; api.coracoes(c0.x, 1.8, c0.z); api.mariposa('beijo', 'cadu'); await esperar(2500); beijou = true; api.relBeijo('cadu'); }
      else if (r === 1) {
        await fala('cadu', tt(X('Calma... eu sou devagar nisso. Um passo de cada vez, tá? ...Mas eu gostei que você quis.', 'Easy... I’m slow with this. One step at a time, okay? ...But I liked that you wanted to.', 'Tranquilo... soy lento en esto. Un paso a la vez, ¿sí? ...Pero me gustó que quisieras.|Tranquila... soy lento en esto. Un paso a la vez, ¿sí? ...Pero me gustó que quisieras.', 'Calma... sono lento in queste cose. Un passo alla volta, va bene? ...Ma mi è piaciuto che tu volessi.', 'Doucement... je suis lent pour ça. Un pas à la fois, d’accord ? ...Mais j’ai aimé que tu en aies envie.')));
        de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300);
      } else { de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300); A.gesto = J.gesto = 'ri'; await esperar(800); }
      A.gesto = J.gesto = null; A.x = c0.x - ux * 0.5; A.z = c0.z - uz * 0.5; J.x = c0.x + ux * 0.5; J.z = c0.z + uz * 0.5;
      A.yawAlvo = yawPara(ux + px * 0.45, uz + pz * 0.45); J.yawAlvo = yawPara(-ux + px * 0.45, -uz + pz * 0.45);
      if (!mudo) {
        if (c.namorando) await fala('cadu', tt(X('Até amanhã, meu amor. Vou contar pro Peixoto que foi o melhor dia da semana.', 'See you tomorrow, my love. I’ll tell Peixoto it was the best day of the week.', 'Hasta mañana, mi amor. Le voy a contar a Peixoto que fue el mejor día de la semana.', 'A domani, amore mio. Dirò a Peixoto che è stato il giorno più bello della settimana.', 'À demain, mon amour. Je vais dire à Peixoto que c’était le meilleur jour de la semaine.')));
        else if (beijou && (c.encontros | 0) > 1) await fala('cadu', tt(X('...Eu ainda esqueço de respirar. Toda vez.', '...I still forget to breathe. Every time.', '...Todavía me olvido de respirar. Cada vez.', '...Mi dimentico ancora di respirare. Ogni volta.', '...J’oublie encore de respirer. À chaque fois.')));
        else if (beijou) await fala('cadu', tt(X('...Eu vou lembrar disso pra sempre. E não vou anotar em lugar nenhum. Esse fica só comigo.', '...I’ll remember this forever. And I won’t write it down anywhere. This one stays just with me.', '...Me voy a acordar de esto para siempre. Y no lo voy a anotar en ningún lado. Este queda solo conmigo.', '...Me lo ricorderò per sempre. E non lo scriverò da nessuna parte. Questo resta solo mio.', '...Je m’en souviendrai toute ma vie. Et je ne l’écrirai nulle part. Celui-là, je le garde pour moi.')));
        else if ((c.encontros | 0) === 2) await fala('cadu', tt(X('Obrigado por ter vindo jantar, {0}. A casa ficou diferente com você aqui. Mais... casa.', 'Thanks for coming to dinner, {0}. The house felt different with you here. More... like home.', 'Gracias por venir a cenar, {0}. La casa se sintió distinta contigo aquí. Más... hogar.', 'Grazie per essere venuto a cena, {0}. La casa sembrava diversa con te qui. Più... casa.|Grazie per essere venuta a cena, {0}. La casa sembrava diversa con te qui. Più... casa.', 'Merci d’être venu dîner, {0}. La maison était différente avec toi ici. Plus... chez soi.|Merci d’être venue dîner, {0}. La maison était différente avec toi ici. Plus... chez soi.')));
        else if ((c.encontros | 0) >= 3) await fala('cadu', tt(X('Obrigado por hoje, {0}. Eu falei demais, né? Com você eu falo. Com os outros eu só conto gente na praça.', 'Thanks for today, {0}. I talked too much, didn’t I? With you I talk. With everyone else I just count people in the square.', 'Gracias por hoy, {0}. Hablé demasiado, ¿no? Contigo hablo. Con los demás solo cuento gente en la plaza.', 'Grazie per oggi, {0}. Ho parlato troppo, vero? Con te parlo. Con gli altri conto solo la gente in piazza.', 'Merci pour aujourd’hui, {0}. J’ai trop parlé, hein ? Avec toi, je parle. Avec les autres, je compte juste les gens sur la place.')));
        else await fala('cadu', tt(X('Obrigado por hoje, {0}. Eu falei pouco, né? É que eu tava feliz demais pra falar.', 'Thanks for today, {0}. I didn’t say much, did I? I was just too happy to talk.', 'Gracias por hoy, {0}. Hablé poco, ¿no? Es que estaba demasiado feliz para hablar.', 'Grazie per oggi, {0}. Ho parlato poco, vero? È che ero troppo felice per parlare.', 'Merci pour aujourd’hui, {0}. Je n’ai pas beaucoup parlé, hein ? J’étais trop content pour parler.')));
        Dialogo.esconder();
      }
      A.gesto = 'acena'; await esperar(1000); A.gesto = null;
      if (dentro) { await preto(true, 600); return; }
      A.correndo = false; A.sentado = false;
      const vai = andar(A, saida || [[A.x - ux * 3.2 - px * 0.8, A.z - uz * 3.2 - pz * 0.8], [A.x - ux * 6 - px * 1.2, A.z - uz * 6 - pz * 1.2]], 1.4);
      await esperar(1500); await preto(true, 600); await vai; some();
    }

    // ---- PEDIR EM NAMORO (qualquer pessoa; 100 corações e a cena dos 100 sem grosseria): onde ele está na rua
    async function pedirNamoro(A, ctx) {
      if (M.cena) return; const c = CA(), s = S(), J = s.jog;
      const pr = await api.relPorta('cadu', 'namoro'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8) já namora outra pessoa: ele pergunta
      if (pr === 'velha' && namoraOutra()) {
        await fala('jog', tt(X('Cadu... você quer namorar comigo?', 'Cadu... will you be my boyfriend?', 'Cadu... ¿quieres ser mi novio?', 'Cadu... vuoi stare con me?', 'Cadu... tu veux sortir avec moi ?')));
        await fala('cadu', tt(X('Você namora a {1}, {0}. Eu não vou atrapalhar isso. Amigos, e dos bons, tá?', 'You’re dating {1}, {0}. I’m not going to get in the way of that. Friends, good ones, okay?', 'Estás de novio con {1}, {0}. No voy a meterme en eso. Amigos, y de los buenos, ¿sí?|Estás de novia con {1}, {0}. No voy a meterme en eso. Amigos, y de los buenos, ¿sí?', 'Stai con {1}, {0}. Non mi metterò in mezzo. Amici, e di quelli buoni, va bene?', 'Tu sors avec {1}, {0}. Je ne vais pas m’en mêler. Amis, et des bons, d’accord ?')).split('{1}').join(quemNamora()));
        Dialogo.esconder(); return;
      }
      comecar(); let P0 = { x: A.x, z: A.z }, angF = null;
      if (A.sentado && A.assentoUsado) { P0 = frente(A.assentoUsado, 1.0); angF = A.assentoUsado.yaw; }
      else if (A.ctx === 'varanda') { const L0 = lugar('varanda'); P0 = frente({ x: L0.x, z: L0.z, yaw: L0.yaw }, 1.3); angF = L0.yaw; }
      try {
        largar(A); A.tipo = 'cena';
        await preto(true, 500);
        let ang = angF != null ? angF : Math.atan2(-(J.z - P0.z), J.x - P0.x); if (!isFinite(ang) || (angF == null && Math.hypot(J.x - P0.x, J.z - P0.z) < 0.3)) ang = 0; const ux = Math.cos(ang), uz = -Math.sin(ang);
        A.x = P0.x; A.z = P0.z; chao(A); J.x = P0.x + ux * 1.15; J.z = P0.z + uz * 1.15; chao(J); J.sentado = false;
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        const mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2, camLado = ladoDoPar(A, J, 3.3, 1.55, 1.15);
        cam(camLado); zona(mx, mz, 14);
        await preto(false, 600); await esperar(300);
        await fala('jog', tt(X('Cadu... posso te pedir uma coisa?', 'Cadu... can I ask you something?', 'Cadu... ¿puedo pedirte algo?', 'Cadu... posso chiederti una cosa?', 'Cadu... je peux te demander quelque chose ?')));
        await fala('cadu', tt(X('Pode. ...Pode? Eu tô suando. Pode.', 'Sure. ...Sure? I’m sweating. Sure.', 'Sí. ...¿Sí? Estoy sudando. Sí.', 'Certo. ...Certo? Sto sudando. Certo.', 'Vas-y. ...Vas-y ? Je transpire. Vas-y.')));
        await fala('jog', tt(X('Você quer namorar comigo?', 'Will you be my boyfriend?', '¿Quieres ser mi novio?', 'Vuoi stare con me?', 'Tu veux sortir avec moi ?')));
        await fala('cadu', tt(X('...Eu fiz uma lista de tudo que podia dar errado hoje. Isso não tava na lista. SIM. Sim!', '...I made a list of everything that could go wrong today. This wasn’t on the list. YES. Yes!', '...Hice una lista de todo lo que podía salir mal hoy. Esto no estaba en la lista. SÍ. ¡Sí!', '...Ho fatto una lista di tutto quello che poteva andare storto oggi. Questo non c’era. SÌ. Sì!', '...J’ai fait une liste de tout ce qui pouvait mal tourner aujourd’hui. Ça, ce n’était pas dedans. OUI. Oui !')));
        Dialogo.esconder(); cam(camLado);
        A.x = mx - ux * api.ABRACO_D / 2; A.z = mz - uz * api.ABRACO_D / 2; J.x = mx + ux * api.ABRACO_D / 2; J.z = mz + uz * api.ABRACO_D / 2;
        A.gesto = J.gesto = 'abraco'; api.coracoes(mx, 1.75, mz); await esperar(2200);
        A.gesto = J.gesto = null; const bd = api.BEIJO_D || 0.66; A.x = mx - ux * bd / 2; A.z = mz - uz * bd / 2; J.x = mx + ux * bd / 2; J.z = mz + uz * bd / 2;
        A.gesto = J.gesto = 'beijo'; api.coracoes(mx, 1.85, mz); await esperar(600); api.coracoes(mx, 1.95, mz); await esperar(1900);
        A.gesto = J.gesto = null; A.x = P0.x; A.z = P0.z; J.x = P0.x + ux * 1.1; J.z = P0.z + uz * 1.1;
        await fala('cadu', tt(X('Meu pai vai fazer churrasco. Ele faz churrasco pra tudo. Prepara, que agora você é da família.', 'My dad is going to throw a barbecue. He throws a barbecue for everything. Get ready, you’re family now.', 'Mi papá va a hacer un asado. Hace asado por todo. Prepárate, que ahora eres de la familia.', 'Mio padre farà una grigliata. Fa una grigliata per qualsiasi cosa. Preparati, adesso sei di famiglia.', 'Mon père va faire un barbecue. Il fait un barbecue pour tout. Prépare-toi, maintenant tu fais partie de la famille.')));
        Dialogo.esconder();
        c.namorando = api.relNamoro('cadu'); api.mariposa('namoro', 'cadu'); gravar();
        api.aviso(T(TX.namorando)); setTimeout(() => { if (S()) api.aviso(''); }, 3600);
      } finally { soltarCena(A); some(); A.gesto = null; mudouAgenda(); terminar(); }
    }

    // ================================================================ O QUIOSQUE: COMPRAR
    function iconeItem(id) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'), px = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
      if (id === 'coco') { px('#3a7a2a', 3, 4, 10, 10); px('#5a9a3a', 4, 5, 8, 8); px('#f4f4ec', 6, 3, 4, 2); px('#e8302a', 9, 0, 1, 5); }
      else if (id === 'picole') { px('#f2e0b0', 5, 1, 6, 10); px('#e8d098', 5, 9, 6, 2); px('#c89a5a', 7, 11, 2, 4); }
      else if (id === 'acai') { px('#f4f4ec', 3, 7, 10, 7); px('#4a1a4a', 3, 5, 10, 3); px('#f2e0b0', 5, 4, 2, 2); px('#f2e0b0', 9, 4, 2, 2); px('#6a2a6a', 4, 6, 8, 1); }
      else { px('#c9ced4', 1, 7, 14, 1); px('#c8883a', 3, 5, 3, 5); px('#e0a050', 7, 5, 3, 5); px('#c8883a', 11, 5, 3, 5); px('#8a4a1a', 4, 6, 1, 1); px('#8a4a1a', 8, 7, 1, 1); }
      return cv;
    }
    async function comprar() {
      const s = S(), d = dd(), J = s.jog, A = M.A; if (!A || A.fala) return;
      registrarFala(A); A.fala = true; A.poseFn = null; A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      try {
        if (api.recusaAmizade && api.recusaAmizade('cadu')) { await api.checarAtendimento('cadu', 'cadu'); return; }
        const preco = (it) => (api.precoAmizade ? api.precoAmizade('cadu', it.preco) : it.preco);
        const RL = s.rel, frio = !!(RL && RL.fria('cadu', 'pronto')); if (!frio) await fala('cadu', tt(pk(OI.quiosque)));   // (8.1.8) o ex atende, sem conversa
        const q = tt(X('O que vai ser?', 'What’ll it be?', '¿Qué va a ser?', 'Cosa prendi?', 'Qu’est-ce que ce sera ?'));
        const ops = CARDAPIO.map((it) => T(it.nome) + ' · ' + preco(it) + ' ' + T('fakes')).concat([tt(X('Nada, valeu.', 'Nothing, thanks.', 'Nada, gracias.', 'Niente, grazie.', 'Rien, merci.'))]);
        const r = await Escolha.mostrar(q, ops); Dialogo.esconder();
        const it = CARDAPIO[r]; if (!it) { if (!frio) await fala('cadu', tt(X('Tranquilo! O quiosque não sai daqui.', 'No problem! The kiosk isn’t going anywhere.', '¡Tranquilo! El quiosco no se va de aquí.|¡Tranquila! El quiosco no se va de aquí.', 'Tranquillo! Il chiosco non si muove.|Tranquilla! Il chiosco non si muove.', 'Pas de souci ! Le kiosque ne bouge pas d’ici.'))); return; }
        const p = preco(it);
        if (d.fakes < p) { await fala('cadu', frio ? RL.fria('cadu', 'falta') : tt(X('Ih... tá faltando um pouquinho aí. Fica pra próxima, sem problema.', 'Oh... you’re a little short. Next time, no problem.', 'Uy... te falta un poquito. Queda para la próxima, sin problema.', 'Oh... ti manca un pochino. Sarà per la prossima, nessun problema.', 'Oh... il te manque un petit peu. Ce sera pour la prochaine fois, pas de souci.'))); return; }
        const cheio = it.enche > 0 && (d.fome || 0) <= 0;
        d.fakes -= p; api.somDinheiro(); api.mostrarDinheiro(false); if (api.gastoNaTela) api.gastoNaTela(p);
        await fala('cadu', frio ? RL.fria('cadu', 'pronto') : tt(X('Saindo!', 'Coming right up!', '¡Ya sale!', 'In arrivo!', 'Ça arrive !'))); Dialogo.esconder();
        if (d.quiosqueDia !== dia()) { d.quiosqueDia = dia(); api.papoAmizade('cadu', 1); }
        await esperar(900);
        api.darLanche(J, iconeItem(it.id)); J.comendo = 3.4; await esperar(3500);
        for (let w = 0; w < 50 && S() && S().ativo && J.comendo > 0; w++) await esperar(100);
        api.tirarLanche(J);
        if (it.enche) { d.fome = Math.max(0, (d.fome || 0) - it.enche); d.comidas = (d.comidas || 0) + 1; d.comeuDia = d.dia; }
        try { if (typeof Espectros !== 'undefined') Espectros.mover('saudavel', cheio ? it.saude - 2 : it.saude, 'comprou ' + it.id + ' no quiosque do Cadu'); } catch (e) { /* ok */ }
        await fala('jog', it.id === 'coco' ? tt(X('Geladinha! Matou a sede.', 'Ice cold! That hit the spot.', '¡Bien fría! Me sacó la sed.', 'Freschissima! Mi ha tolto la sete.', 'Bien fraîche ! Ça désaltère.')) : it.id === 'picole' ? tt(X('Cupuaçu! Azedinho e doce ao mesmo tempo.', 'Cupuaçu! Tangy and sweet at the same time.', '¡Cupuazú! Ácido y dulce a la vez.', 'Cupuaçu! Aspro e dolce allo stesso tempo.', 'Du cupuaçu ! Acidulé et sucré en même temps.'))
          : cheio ? tt(X('Eu já tava satisfeito... mas não dava pra recusar.|Eu já tava satisfeita... mas não dava pra recusar.', 'I was already full... but I couldn’t say no.', 'Ya estaba satisfecho... pero no podía decir que no.|Ya estaba satisfecha... pero no podía decir que no.', 'Ero già sazio... ma non potevo dire di no.|Ero già sazia... ma non potevo dire di no.', 'J’étais déjà rassasié... mais je ne pouvais pas refuser.|J’étais déjà rassasiée... mais je ne pouvais pas refuser.')) : tt(X('Que delícia, Cadu! Isso vai dar certo.', 'Delicious, Cadu! This is going to work.', '¡Qué rico, Cadu! Esto va a funcionar.', 'Buonissimo, Cadu! Funzionerà.', 'Délicieux, Cadu ! Ça va marcher.')));
        Dialogo.esconder(); gravar();
      } finally { A.fala = false; Dialogo.esconder(); }
    }

    // ================================================================ DEPOIS DO JOGO (o cidade.js chama na cena da saída do campo / da quadra)
    function depoisDoJogo(x, z, J, cores) {
      const A = api.criarNPCFixo(apCadu(), false, 0, cores || ROUPAS.colete[1]); oculosEm(A);
      A.tipo = 'cena'; A.x = x; A.z = z; chao(A); A.yaw = A.yawAlvo = yawPara(J.x - x, J.z - z);
      registrarFala(A); M.depois = A; return A;
    }
    async function falaDepois(r) {
      const c = CA(), A = M.depois; if (!A) return;
      c.jogos = (c.jogos | 0) + 1; if (c.jogo) c.jogo.feito = true;
      const pl = (r && r.placar) || [0, 0], sofreu = pl[1] | 0, venceu = !!(r && r.venceu), empate = !venceu && pl[0] === pl[1];
      const noGol = (typeof PERSONAGEM === 'undefined' || PERSONAGEM.posicaoHist !== 'GK');
      if (!r) { await fala('cadu', tt(X('Acabou? Acabou. Eu sobrevivi. Isso já é uma vitória.', 'Is it over? It’s over. I survived. That’s a win already.', '¿Terminó? Terminó. Sobreviví. Eso ya es una victoria.', 'È finita? È finita. Sono sopravvissuto. È già una vittoria.', 'C’est fini ? C’est fini. J’ai survécu. C’est déjà une victoire.'))); return; }
      if (!noGol) {
        await fala('cadu', tt(X('Hoje você ficou no gol e eu fui de linha. Eu toquei na bola duas vezes. Uma foi sem querer.', 'Today you were in goal and I played outfield. I touched the ball twice. Once was by accident.', 'Hoy tú fuiste al arco y yo jugué de campo. Toqué la pelota dos veces. Una fue sin querer.|Hoy tú fuiste al arco y yo jugué de campo. Toqué la pelota dos veces. Una fue sin querer.', 'Oggi tu eri in porta e io in campo. Ho toccato la palla due volte. Una per sbaglio.', 'Aujourd’hui, tu étais dans les buts et moi sur le terrain. J’ai touché le ballon deux fois. Une fois sans faire exprès.')));
        await fala('cadu', venceu ? tt(X('Mas a gente ganhou! Eu ajudei não atrapalhando. Conta, né?', 'But we won! I helped by not getting in the way. That counts, right?', '¡Pero ganamos! Ayudé no molestando. Cuenta, ¿no?', 'Però abbiamo vinto! Ho aiutato non dando fastidio. Conta, no?', 'Mais on a gagné ! J’ai aidé en ne gênant pas. Ça compte, non ?')) : tt(X('Da próxima, eu volto pro gol. Lá pelo menos eu sei onde ficar.', 'Next time, I’m going back in goal. At least there I know where to stand.', 'La próxima, vuelvo al arco. Ahí al menos sé dónde pararme.', 'La prossima volta torno in porta. Almeno lì so dove stare.', 'La prochaine fois, je retourne dans les buts. Là-bas, au moins, je sais où me mettre.')));
      } else if (sofreu === 0) {
        c.semGol = (c.semGol | 0) + 1; A.gesto = 'ri';
        if (c.semGol === 1) {
          await fala('cadu', tt(X('EU NÃO TOMEI GOL! Nenhum! Zero! Você viu isso, {0}?! Eu vou contar pro meu pai, pro Bené, pros peixes do lago...', 'I DIDN’T LET ONE IN! Not one! Zero! Did you see that, {0}?! I’m telling my dad, Bené, the fish in the lake...', '¡NO ME HICIERON GOL! ¡Ninguno! ¡Cero! ¿Viste eso, {0}?! Le voy a contar a mi papá, a Bené, a los peces del lago...', 'NON HO PRESO GOL! Nemmeno uno! Zero! Hai visto, {0}?! Lo dico a mio padre, a Bené, ai pesci del lago...', 'JE N’AI PAS ENCAISSÉ DE BUT ! Pas un seul ! Zéro ! Tu as vu ça, {0} ?! Je vais le dire à mon père, à Bené, aux poissons du lac...')));
          api.mariposa('lembra', 'cadu'); somarC(3);   // (8.16.0) ele passa a contar os jogos sem tomar gol
        } else await fala('cadu', tt(X('Zero de novo! {1} jogos sem tomar gol! Eu tô ficando bom? Eu tô ficando bom!', 'Zero again! {1} clean sheets! Am I getting good? I’m getting good!', '¡Cero otra vez! ¡{1} partidos sin que me hagan gol! ¿Me estoy volviendo bueno? ¡Me estoy volviendo bueno!', 'Di nuovo zero! {1} partite senza prendere gol! Sto diventando bravo? Sto diventando bravo!', 'Encore zéro ! {1} matchs sans encaisser de but ! Je deviens bon ? Je deviens bon !')).split('{1}').join(String(c.semGol)));
        if (venceu) await fala('cadu', tt(X('E ainda ganhamos! Hoje é o melhor dia da minha vida esportiva. Que, tá, é curta.', 'And we won too! Today is the best day of my sports career. Which, okay, is short.', '¡Y encima ganamos! Hoy es el mejor día de mi vida deportiva. Que, bueno, es corta.', 'E abbiamo pure vinto! Oggi è il giorno più bello della mia carriera sportiva. Che, va bene, è breve.', 'Et en plus on a gagné ! Aujourd’hui, c’est le plus beau jour de ma carrière sportive. Qui, d’accord, est courte.')));
        A.gesto = null;
      } else if (venceu) {
        await fala('cadu', sofreu === 1 ? tt(X('Desculpa pelo gol... Eu sei, eu sei. Eu fechei o olho.', 'Sorry about the goal... I know, I know. I closed my eyes.', 'Perdón por el gol... Lo sé, lo sé. Cerré los ojos.', 'Scusa per il gol... Lo so, lo so. Ho chiuso gli occhi.', 'Désolé pour le but... Je sais, je sais. J’ai fermé les yeux.'))
          : tt(X('Desculpa pelos {n} gols... Eu sei, eu sei. Eu fechei o olho.', 'Sorry about the {n} goals... I know, I know. I closed my eyes.', 'Perdón por los {n} goles... Lo sé, lo sé. Cerré los ojos.', 'Scusa per i {n} gol... Lo so, lo so. Ho chiuso gli occhi.', 'Désolé pour les {n} buts... Je sais, je sais. J’ai fermé les yeux.')).split('{n}').join(String(sofreu)));
        await fala('cadu', tt(X('Mas a gente ganhou! Fico muito feliz. De verdade.', 'But we won! I’m really happy. Really.', '¡Pero ganamos! Me alegro mucho. De verdad.', 'Però abbiamo vinto! Sono felicissimo. Davvero.', 'Mais on a gagné ! Je suis vraiment content. Vraiment.')));
      } else if (empate) {
        await fala('cadu', tt(X('Empatou... e foi culpa {1}. Desculpa. Mas foi divertido, não foi?', 'A draw... and it was because {1}. Sorry. But it was fun, wasn’t it?', 'Empate... y fue por {1}. Perdón. Pero fue divertido, ¿no?', 'Pareggio... ed è colpa {1}. Scusa. Però è stato divertente, no?', 'Match nul... et c’est à cause {1}. Désolé. Mais c’était drôle, non ?')).split('{1}').join(sofreu === 1 ? tt(X('daquele gol', 'of that goal', 'ese gol', 'di quel gol', 'de ce but')) : tt(X('daqueles gols', 'of those goals', 'esos goles', 'di quei gol', 'de ces buts'))));
      } else {
        await fala('cadu', sofreu === 1 ? tt(X('Eu disse que eu era péssimo... Desculpa pelo gol. Eu devia ter pego.', 'I told you I was terrible... Sorry about the goal. I should have stopped it.', 'Te dije que era pésimo... Perdón por el gol. Tendría que haberlo atajado.', 'Te l’avevo detto che ero un disastro... Scusa per il gol. Dovevo pararlo.', 'Je t’avais dit que j’étais nul... Désolé pour le but. J’aurais dû l’arrêter.'))
          : tt(X('Eu disse que eu era péssimo... Desculpa pelos {n} gols. Eu devia ter pego pelo menos um.', 'I told you I was terrible... Sorry about the {n} goals. I should have stopped at least one.', 'Te dije que era pésimo... Perdón por los {n} goles. Tendría que haber atajado al menos uno.', 'Te l’avevo detto che ero un disastro... Scusa per i {n} gol. Dovevo pararne almeno uno.', 'Je t’avais dit que j’étais nul... Désolé pour les {n} buts. J’aurais dû en arrêter au moins un.')).split('{n}').join(String(sofreu)));
      }
      if (noGol && (c.jogos | 0) === 3 && sofreu > 0) await fala('cadu', tt(X('...Mas eu tô melhorando, né? Eu sinto que tô melhorando. Um pouquinho.', '...But I’m getting better, right? I feel like I’m getting better. A little.', '...Pero estoy mejorando, ¿no? Siento que estoy mejorando. Un poquito.', '...Però sto migliorando, vero? Mi sento migliorare. Un pochino.', '...Mais je m’améliore, non ? J’ai l’impression de m’améliorer. Un petit peu.')));
      somarC(2); mudouAgenda(); gravar();
    }
    function soltarDepois() {
      M.ultMsg = Math.max(M.ultMsg, performance.now() + 25000);
      const A = M.depois; M.depois = null; if (!A) return;
      const Pc = portaC(), alvo = Pc ? Pc.rua : { x: A.x + 6, z: A.z };
      const dx = alvo.x - A.x, dz = alvo.z - A.z, n = Math.hypot(dx, dz) || 1;
      andar(A, [[A.x + dx / n * 4, A.z + dz / n * 4], [A.x + dx / n * 9, A.z + dz / n * 9]], 1.6).then(() => { try { api.descartarPessoa(A); } catch (e) { /* nada */ } const s = S(); if (s && s.falantesExtra && s.falantesExtra.cadu && s.falantesExtra.cadu.A === A) delete s.falantesExtra.cadu; });
    }

    // ================================================================ A CASA DELE (por dentro): 8 x 7, sala, cozinha e o cantinho dos planos
    //   Norte: a cozinha (balcão, fogão, pia e geladeira), o QUADRO DE PLANOS e o AQUÁRIO do Peixoto. Oeste: a estante, a escrivaninha com o
    //   notebook e a passagem para o QUARTO (7.6.22: o anexo a oeste, com a cama, o criado-mudo, o chapéu de pesca, o caniço na parede, o
    //   pôster do tucunaré e o mural com os papéis do quiosque). Leste: a bancada de iscas com as varas na parede, a poltrona do pai e a foto do Cadu pequeno com o
    //   primeiro peixe. No meio: o sofá (de frente para a câmera), a mesinha e o tapete. Sul: a porta, a mesa redonda de jantar.
    const CASA = {
      W: 8, D: 7, H: 2.8,
      cozinha: { x: -3.0, z: -2.45, yaw: Math.PI / 2, ap: { x: -2.2, z: -1.7 } },
      quadro: { x: 0.4, z: -2.7, yaw: Math.PI / 2, ap: { x: 0.4, z: -1.0 } },
      aquario: { x: 2.7, z: -2.45, yaw: Math.PI / 2, ap: { x: 2.4, z: -1.2 } },
      bancada: { x: 2.95, z: 0.05, yaw: 0, h: 0.62, ap: { x: 2.4, z: 0.9 } },
      notebook: { x: -3.0, z: 0.2, yaw: Math.PI, h: 0.5, ap: { x: -2.2, z: 0.9 } },
      sofa: { x: 0.15, z: 0.25, yaw: -Math.PI / 2, h: 0.46, ap: { x: 0.15, z: 1.75 } },
      janta: { x: -2.85, z: 2.0, yaw: 0, h: 0.5, ap: { x: -2.85, z: 1.2 } },
      dorme: { x: -5.5, z: 0.2, cama: true, ap: { x: -4.42, z: 1.6 }, beira: { x: -5.05, z: 1.35, yaw: 0, h: 0.48 }, via: [{ x: -0.9, z: 2.8 }, { x: -4.25, z: 2.75 }] },   // (7.6.22) a cama, no quarto (o anexo a oeste)
      hall: { x: 0, z: 1.75 },
    };
    // a rotina de casa de cada dia: [até que horas, atividade] (só vale nas horas em que a agenda diz que ele está em casa)
    const ROTINA_CASA = [
      [[6.4, 'dorme'], [7.3, 'cozinha'], [16.5, 'notebook'], [19.5, 'cozinha'], [20.2, 'janta'], [22.5, 'sofa'], [24, 'dorme']],                                 // segunda: o curso de gestão
      [[6.4, 'dorme'], [7.3, 'cozinha'], [16.2, 'quadro'], [16.8, 'bancada'], [19.6, 'cozinha'], [20.3, 'janta'], [22.5, 'notebook'], [24, 'dorme']],              // terça: a planilha e a vara do fim de tarde
      [[6.4, 'dorme'], [7.3, 'cozinha'], [15.9, 'aquario'], [19.1, 'notebook'], [19.8, 'cozinha'], [20.5, 'janta'], [22.5, 'quadro'], [24, 'dorme']],             // quarta
      [[6.4, 'dorme'], [7.3, 'cozinha'], [16.8, 'notebook'], [19.6, 'cozinha'], [20.3, 'janta'], [22.6, 'bancada'], [24, 'dorme']],                               // quinta: a bancada de iscas até tarde
      [[6.4, 'dorme'], [7.3, 'cozinha'], [16.3, 'aquario'], [19.3, 'cozinha'], [20.0, 'janta'], [23.0, 'sofa'], [24, 'dorme']],                                   // sexta
      [[5.6, 'dorme'], [10.6, 'aquario'], [12.0, 'bancada'], [13.0, 'cozinha'], [13.5, 'janta'], [14.0, 'sofa'], [17.8, 'notebook'], [19.8, 'cozinha'], [20.5, 'janta'], [23.5, 'sofa'], [24, 'dorme']],   // sábado
      [[6.6, 'dorme'], [10.5, 'cozinha'], [12.0, 'quadro'], [12.8, 'cozinha'], [13.4, 'janta'], [15.5, 'sofa'], [18.5, 'notebook'], [19.2, 'cozinha'], [20.0, 'janta'], [22.5, 'sofa'], [24, 'dorme']],    // domingo
    ];
    function atividadeCasa(h) {
      h = h == null ? dd().hora : h;
      const e = estadoAgora(); if (e.onde !== 'casa') return null;
      const L = ROTINA_CASA[ds()] || ROTINA_CASA[0];
      for (const [ate, at] of L) if (h < ate) return at;
      return 'dorme';
    }
    const OI_CASA = {
      notebook: [X('Tô na aula de gestão. Hoje é "fluxo de caixa". É tipo a maré do dinheiro: entra, sai, e você torce pra sobrar.', 'I’m in my management class. Today is “cash flow.” It’s like the tide of money: in, out, and you hope some is left.', 'Estoy en la clase de gestión. Hoy toca "flujo de caja". Es como la marea del dinero: entra, sale, y rezas para que sobre.', 'Sono alla lezione di gestione. Oggi c’è "flusso di cassa". È come la marea dei soldi: entra, esce, e speri che ne avanzi un po’.', 'Je suis en cours de gestion. Aujourd’hui, c’est « flux de trésorerie ». C’est comme la marée de l’argent : ça rentre, ça sort, et on espère qu’il en reste.')],
      quadro: [X('Esse é o quadro dos planos. Verde é o que já deu certo, amarelo é o que falta, vermelho é o que me dá medo. Tá mais verde que no mês passado!', 'This is the plan board. Green is what’s worked, yellow is what’s left, red is what scares me. It’s greener than last month!', 'Este es el pizarrón de los planes. Verde es lo que ya salió bien, amarillo lo que falta, rojo lo que me da miedo. ¡Está más verde que el mes pasado!', 'Questa è la lavagna dei piani. Il verde è quello che ha funzionato, il giallo quello che manca, il rosso quello che mi fa paura. È più verde del mese scorso!', 'Ça, c’est le tableau des projets. Vert, c’est ce qui a marché, jaune ce qui reste, rouge ce qui me fait peur. Il est plus vert que le mois dernier !')],
      aquario: [X('Esse é o Peixoto. O único peixe que eu não solto. Ele não ia sobreviver no lago, ele é muito mimado.', 'This is Peixoto. The only fish I don’t let go. He wouldn’t survive in the lake, he’s too spoiled.', 'Este es Peixoto. El único pez que no suelto. No sobreviviría en el lago, está demasiado mimado.', 'Questo è Peixoto. L’unico pesce che non libero. Non sopravviverebbe nel lago, è troppo viziato.', 'Voici Peixoto. Le seul poisson que je ne relâche pas. Il ne survivrait pas dans le lac, il est trop gâté.')],
      bancada: [X('Tô trocando a linha do molinete. Linha velha é igual promessa velha: na hora que você mais precisa, arrebenta.', 'I’m changing my reel line. Old line is like an old promise: it snaps right when you need it most.', 'Estoy cambiando la línea del carrete. La línea vieja es como una promesa vieja: se rompe justo cuando más la necesitas.', 'Sto cambiando il filo del mulinello. Il filo vecchio è come una promessa vecchia: si spezza proprio quando ti serve di più.', 'Je change la ligne du moulinet. Une vieille ligne, c’est comme une vieille promesse : elle casse pile quand on en a le plus besoin.')],
      cozinha: [X('Hoje é arroz, feijão e o peixe que eu pesquei. Meu pai diz que eu cozinho igual minha avó. Eu acho que é elogio.', 'Today it’s rice, beans and the fish I caught. My dad says I cook like my grandma. I think it’s a compliment.', 'Hoy hay arroz, porotos y el pescado que pesqué. Mi papá dice que cocino como mi abuela. Creo que es un elogio.', 'Oggi riso, fagioli e il pesce che ho preso. Mio padre dice che cucino come mia nonna. Credo sia un complimento.', 'Aujourd’hui, c’est riz, haricots et le poisson que j’ai pêché. Mon père dit que je cuisine comme ma grand-mère. Je crois que c’est un compliment.')],
      cafe: [X('Bom dia! Café passado agora e pão na chapa. Senta, que às quinze pras oito eu tenho que abrir o mercado.', 'Good morning! Fresh coffee and toasted bread. Sit down, I have to open the market at a quarter to eight.', '¡Buen día! Café recién hecho y pan a la plancha. Siéntate, que a las ocho menos cuarto tengo que abrir el almacén.', 'Buongiorno! Caffè appena fatto e pane tostato. Siediti, che alle otto meno un quarto devo aprire il negozio.', 'Bonjour ! Café tout juste passé et pain grillé. Assieds-toi, je dois ouvrir la supérette à huit heures moins le quart.'),
        X('Bom dia! Hoje não tem mercado pra mim. Hoje é dia de lago. Quer café?', 'Good morning! No market for me today. Today is a lake day. Want some coffee?', '¡Buen día! Hoy no tengo almacén. Hoy es día de lago. ¿Quieres café?', 'Buongiorno! Oggi niente negozio per me. Oggi è giornata di lago. Vuoi un caffè?', 'Bonjour ! Pas de supérette pour moi aujourd’hui. Aujourd’hui, c’est jour de lac. Tu veux du café ?')],
      sofa: [X('Livro novo: "Como abrir o seu negócio sem enlouquecer". Tô no capítulo três. Ainda não enlouqueci. Acho.', 'New book: “How to start your business without going crazy.” I’m on chapter three. I haven’t gone crazy yet. I think.', 'Libro nuevo: "Cómo abrir tu negocio sin volverte loco". Voy por el capítulo tres. Todavía no me volví loco. Creo.', 'Libro nuovo: "Come aprire la tua attività senza impazzire". Sono al capitolo tre. Non sono ancora impazzito. Credo.', 'Nouveau livre : « Comment ouvrir son commerce sans devenir fou ». J’en suis au chapitre trois. Je ne suis pas encore devenu fou. Je crois.')],
      janta: [X('Sempre sobra um prato aqui. Meu pai chega tarde e eu cozinho pra dois por costume.', 'There’s always a spare plate here. My dad gets home late and I cook for two out of habit.', 'Aquí siempre sobra un plato. Mi papá llega tarde y cocino para dos por costumbre.', 'Qui c’è sempre un piatto in più. Mio padre torna tardi e cucino per due per abitudine.', 'Ici, il y a toujours une assiette en trop. Mon père rentre tard et je cuisine pour deux par habitude.')],
    };
    function construirCasa(A) {
      const { Geo, MAT, guardar, texCanvas, texLetreiro } = A;
      const grupo = new THREE.Group(), Gc = new Geo(), W = CASA.W, D = CASA.D, H = CASA.H, x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
      const R = { grupo, col: [], colJog: [], pisos: [], assentos: [], pessoas: [], extras: [], ocl: [], fundo: 0x14100c, cam: { dist: 6.4, pitch: 0.82 } };
      R.lim = { x0: x0 + 0.35, x1: x1 - 0.35, z0: z0 + 0.35, z1: z1 - 0.35 };
      const bloq = (x, z, w, d) => R.col.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
      const sentar = (x, z, fx, fz, h, tipo) => R.assentos.push({ x, z, fx, fz, h, tipo: tipo || 'cadeira' }) - 1;
      const quadroP = (tex, w, h, x, y, z, ry) => { const m = new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), guardar(new THREE.MeshLambertMaterial({ map: tex }))); m.position.set(x, y, z); m.rotation.y = ry || 0; grupo.add(m); return m; };
      // o piso de tábuas e as paredes (verde-acinzentado claro), o rodapé
      const tex = guardar(texCanvas(32, 32, (g, w, h) => { g.fillStyle = '#a07850'; g.fillRect(0, 0, w, h); g.fillStyle = '#946c46'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 8, w, 1); g.fillStyle = '#ab845a'; g.fillRect(0, 2, 12, 4); g.fillRect(16, 10, 14, 4); g.fillRect(6, 18, 10, 4); g.fillRect(20, 26, 10, 4); }));
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const geo = guardar(new THREE.PlaneGeometry(W, D)), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 2.4, uv.getY(i) * D / 2.4);
      const chao = new THREE.Mesh(geo, guardar(new THREE.MeshLambertMaterial({ map: tex, userData: { gfxMat: 16 } }))); chao.rotation.x = -Math.PI / 2; grupo.add(chao);   // (8.1.15) gfxMat 16: tábua (graficos.js)
      const PAR = '#dce6d8';
      Gc.quad([x0, 0, z0], [x1, 0, z0], [x1, H, z0], [x0, H, z0], PAR, [0, 0, 1]); Gc.quad([x1, 0, z1], [x0, 0, z1], [x0, H, z1], [x1, H, z1], PAR, [0, 0, -1]);
      Gc.quad([x1, 0, z0], [x1, 0, z1], [x1, H, z1], [x1, H, z0], PAR, [-1, 0, 0]);
      Gc.box(W - 0.1, 0.14, 0.05, '#5a4030', 0, 0, z0 + 0.03); Gc.box(0.05, 0.14, D - 0.1, '#5a4030', x1 - 0.03, 0, 0);
      // (7.6.22) o QUARTO: um anexo a oeste (de XA a x0, de ZQ ao sul) e a parede oeste da sala vira a divisória, com a passagem em z 2,3–3,2
      const XA = -6.6, ZQ = 0.2, QW = x0 - XA, QD = z1 - ZQ, PQ = '#e4ecf4';
      Gc.quad([x0, 0, ZQ], [x0, 0, z0], [x0, H, z0], [x0, H, ZQ], PAR, [1, 0, 0]); Gc.box(0.05, 0.14, ZQ - z0 - 0.05, '#5a4030', x0 + 0.03, 0, (z0 + ZQ) / 2);
      for (const [a, b] of [[ZQ, 2.3], [3.2, z1]]) { Gc.box(0.1, H, b - a, PAR, x0, 0, (a + b) / 2); Gc.box(0.14, 0.14, b - a, '#5a4030', x0, 0, (a + b) / 2); R.col.push({ x0: x0 - 0.06, x1: x0 + 0.06, z0: a, z1: b }); }
      Gc.box(0.1, H - 2.15, 0.9, PAR, x0, 2.15, 2.75); Gc.box(0.16, 0.06, 1.02, '#5b3a22', x0, 2.1, 2.75); for (const zz of [2.3, 3.2]) Gc.box(0.16, 2.12, 0.06, '#5b3a22', x0, 0, zz);   // o batente da passagem
      { const g2 = guardar(new THREE.PlaneGeometry(QW, QD)), u2 = g2.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setXY(i, u2.getX(i) * QW / 2.4, u2.getY(i) * QD / 2.4); const ch2 = new THREE.Mesh(g2, chao.material); ch2.rotation.x = -Math.PI / 2; ch2.position.set(XA + QW / 2, 0, ZQ + QD / 2); grupo.add(ch2); }
      Gc.quad([XA, 0, ZQ], [x0, 0, ZQ], [x0, H, ZQ], [XA, H, ZQ], PQ, [0, 0, 1]); Gc.quad([XA, 0, z1], [XA, 0, ZQ], [XA, H, ZQ], [XA, H, z1], PQ, [1, 0, 0]); Gc.quad([x0, 0, z1], [XA, 0, z1], [XA, H, z1], [x0, H, z1], PQ, [0, 0, -1]);
      Gc.box(QW - 0.1, 0.14, 0.05, '#3a5a7a', XA + QW / 2, 0, ZQ + 0.03); Gc.box(0.05, 0.14, QD - 0.1, '#3a5a7a', XA + 0.03, 0, ZQ + QD / 2);
      R.lim.x0 = XA + 0.3; R.col.push({ x0: XA - 1, x1: x0 - 0.06, z0: z0 - 1, z1: ZQ + 0.02 });   // o que não é quarto, a oeste
      // a cama (cabeceira no norte), o criado-mudo, o chapéu de pesca, o caniço na parede, o pôster do tucunaré, o mural do quiosque, o tapete
      const BX = CASA.dorme.x, BZ = ZQ + 1.0, BW = 0.95, BL = 2.0;
      Gc.box(BW + 0.04, 0.22, BL, '#5b3a22', BX, 0.08, BZ); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Gc.box(0.06, 0.08, 0.06, '#5b3a22', BX + dx * (BW / 2 - 0.02), 0, BZ + dz * (BL / 2 - 0.04));
      Gc.box(BW - 0.04, 0.18, BL - 0.06, '#f2f2ee', BX, 0.3, BZ + 0.01); Gc.box(BW + 0.09, 0.205, BL * 0.66, '#3a6a8a', BX, 0.3, BZ + BL / 2 - BL * 0.33 + 0.006); Gc.box(BW + 0.03, 0.03, 0.12, '#f2f2ee', BX, 0.48, BZ + BL / 2 - BL * 0.66 + 0.04);
      Gc.box(BW + 0.08, 0.95, 0.08, '#5b3a22', BX, 0, ZQ + 0.04); Gc.box(0.56, 0.11, 0.32, '#f2f2ee', BX, 0.48, ZQ + 0.27); R.col.push({ x0: BX - BW / 2 - 0.05, x1: BX + BW / 2 + 0.05, z0: ZQ, z1: ZQ + BL + 0.02 });
      for (let i = 0; i < 4; i++) Gc.box(BW + 0.095, 0.012, 0.06, '#f2c230', BX, 0.506, BZ - 0.1 + i * 0.25);
      Gc.box(0.46, 0.52, 0.4, '#6a4a2e', XA + 0.32, 0, ZQ + 0.3); Gc.box(0.48, 0.03, 0.42, '#5a3a22', XA + 0.32, 0.52, ZQ + 0.3); R.col.push({ x0: XA, x1: XA + 0.56, z0: ZQ, z1: ZQ + 0.52 });
      Gc.box(0.12, 0.08, 0.06, '#2a2a2e', XA + 0.26, 0.55, ZQ + 0.24); Gc.box(0.07, 0.04, 0.01, '#3fb7b0', XA + 0.26, 0.57, ZQ + 0.275); Gc.box(0.2, 0.02, 0.26, '#3a8a6a', XA + 0.38, 0.55, ZQ + 0.34);   // o despertador (6h40) e a revista de pesca
      // a mesinha de estudo (o caderno de gestão, a calculadora, o desenho do quiosque), a cadeira, o chapéu de pesca no gancho, o caniço no canto
      Gc.box(0.55, 0.04, 0.9, '#8a5a2b', XA + 0.3, 0.72, 2.85); for (const [dx, dz] of [[-0.22, -0.4], [0.22, -0.4], [-0.22, 0.4], [0.22, 0.4]]) Gc.box(0.04, 0.72, 0.04, '#6a4428', XA + 0.3 + dx, 0, 2.85 + dz); R.col.push({ x0: XA, x1: XA + 0.6, z0: 2.38, z1: 3.32 });
      Gc.box(0.22, 0.012, 0.3, '#2a64b8', XA + 0.26, 0.76, 2.62); Gc.box(0.2, 0.004, 0.28, '#f4f4ec', XA + 0.26, 0.772, 2.62); Gc.box(0.1, 0.02, 0.14, '#3a3a40', XA + 0.36, 0.76, 2.95); Gc.box(0.08, 0.004, 0.04, '#9fdc6a', XA + 0.36, 0.78, 2.91);
      Gc.box(0.26, 0.006, 0.34, '#f8f6ee', XA + 0.24, 0.762, 3.12); Gc.box(0.12, 0.008, 0.02, '#c8352b', XA + 0.24, 0.768, 3.06); Gc.box(0.02, 0.008, 0.1, '#c8352b', XA + 0.19, 0.768, 3.12); Gc.box(0.02, 0.008, 0.1, '#c8352b', XA + 0.29, 0.768, 3.12);   // o desenho do quiosque
      Gc.box(0.42, 0.05, 0.42, '#3a3a40', XA + 0.85, 0.44, 2.85); Gc.box(0.05, 0.5, 0.42, '#3a3a40', XA + 1.06, 0.49, 2.85); for (const [dx, dz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) Gc.box(0.04, 0.44, 0.04, '#2a2a2e', XA + 0.85 + dx, 0, 2.85 + dz); R.col.push({ x0: XA + 0.63, x1: XA + 1.07, z0: 2.63, z1: 3.07 });
      Gc.box(0.08, 0.03, 0.03, '#9aa0a6', XA + 0.04, 1.62, 2.4); Gc.box(0.44, 0.025, 0.44, '#6a7a3a', XA + 0.24, 1.46, 2.4); Gc.box(0.24, 0.16, 0.24, '#7a8a44', XA + 0.24, 1.48, 2.4); Gc.box(0.25, 0.035, 0.25, '#4a5228', XA + 0.24, 1.5, 2.4); Gc.box(0.05, 0.05, 0.01, '#e8742a', XA + 0.3, 1.56, 2.525);   // o chapéu de pesca (aba larga, verde-oliva, a isca presa na faixa) no gancho
      for (const zz of [0.75, 2.05]) Gc.box(0.07, 0.05, 0.04, '#5a4030', XA + 0.035, 2.06, zz); Gc.box(0.035, 0.035, 1.75, '#3a2a1a', XA + 0.06, 2.1, 1.4); Gc.box(0.06, 0.08, 0.07, '#9aa0a6', XA + 0.07, 2.04, 1.9); Gc.box(0.004, 0.004, 1.5, '#e8e8e8', XA + 0.075, 2.085, 1.3);   // o caniço deitado em dois suportes na parede oeste, acima do mural
      quadroP(guardar(texCanvas(40, 20, (g) => { g.fillStyle = '#9ad0ec'; g.fillRect(0, 0, 40, 20); g.fillStyle = '#5aa0c8'; g.fillRect(0, 15, 40, 5); g.fillStyle = '#4f9a3f'; g.fillRect(8, 6, 20, 8); g.fillRect(6, 7, 2, 6); g.fillStyle = '#4f9a3f'; g.fillRect(28, 5, 2, 10); g.fillRect(30, 3, 3, 14); g.fillStyle = '#e8b830'; g.fillRect(9, 11, 18, 3); g.fillStyle = '#1c3a1c'; for (const x of [12, 17, 22]) g.fillRect(x, 6, 2, 6); g.fillStyle = '#e8742a'; g.fillRect(7, 8, 3, 3); g.fillStyle = '#111118'; g.fillRect(8, 9, 1, 1); g.fillStyle = '#c8352b'; g.fillRect(14, 3, 8, 3); g.fillStyle = '#f4f4ec'; g.fillRect(2, 1, 9, 2); })), 0.8, 0.4, BX, 1.62, ZQ + 0.02, 0);   // o pôster do tucunaré (o peixe deitado, com o rabo, o olho e as listras)
      quadroP(guardar(texCanvas(32, 24, (g) => { g.fillStyle = '#b8864a'; g.fillRect(0, 0, 32, 24); g.fillStyle = '#6a4a2e'; g.fillRect(0, 0, 32, 1); g.fillRect(0, 23, 32, 1); for (const [x, y, c] of [[1, 2, '#f4f4ec'], [23, 2, '#9fdc6a'], [1, 14, '#f2e890'], [23, 14, '#f08080']]) { g.fillStyle = c; g.fillRect(x, y, 8, 7); g.fillStyle = '#5a6a8a'; g.fillRect(x + 1, y + 2, 6, 1); g.fillRect(x + 1, y + 4, 4, 1); g.fillStyle = '#c8352b'; g.fillRect(x + 3, y, 2, 1); } g.fillStyle = '#f8f6ee'; g.fillRect(10, 4, 12, 16); g.fillStyle = '#c8352b'; g.fillRect(11, 7, 10, 2); g.fillRect(12, 6, 8, 1); g.fillStyle = '#8a5a2b'; g.fillRect(12, 9, 1, 7); g.fillRect(19, 9, 1, 7); g.fillRect(11, 13, 10, 2); g.fillStyle = '#3a8a6a'; g.fillRect(13, 17, 6, 1); })), 0.8, 0.6, XA + 0.035, 1.5, 1.55, Math.PI / 2);   // o mural do quiosque (os papéis do plano)
      { const tp = guardar(texCanvas(16, 16, (g) => { g.fillStyle = '#3a6a8a'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#4a7a9a'; g.fillRect(1, 1, 14, 14); g.fillStyle = '#3a6a8a'; for (let i = 2; i < 14; i += 3) g.fillRect(1, i, 14, 1); })); const tq = new THREE.Mesh(guardar(new THREE.PlaneGeometry(0.6, 1.0)), guardar(new THREE.MeshLambertMaterial({ map: tp }))); tq.rotation.x = -Math.PI / 2; tq.position.set(BX + 0.82, 0.006, 1.45); grupo.add(tq); }
      { const g = new Geo(), cc = BL - 0.6; g.box(BW + 0.16, 0.3, cc * 0.55, '#2f5a7a', 0, 0, cc * 0.275); g.box(BW + 0.12, 0.34, cc * 0.45, '#2f5a7a', 0, 0, cc * 0.775); g.box(BW + 0.06, 0.5, 0.4, '#2f5a7a', 0, 0, cc - 0.2); g.box(BW + 0.16, 0.3, 0.04, '#2f5a7a', 0, -0.24, cc + 0.02); g.box(BW + 0.18, 0.32, 0.12, '#f2f2ee', 0, 0, 0.0); g.box(BW + 0.22, 0.06, 0.16, '#5a8aaa', 0, 0.3, 0.06); const cb = g.malha(MAT); cb.position.set(BX, 0.47, ZQ + 0.66); cb.visible = false; grupo.add(cb); R.casaCaduCob = cb; }
      // a porta de saída (sul) e o capacho
      const pz = z1 - 0.03;
      Gc.quad([0.62, 0, pz], [-0.62, 0, pz], [-0.62, 2.25, pz], [0.62, 2.25, pz], '#6a4428', [0, 0, -1]); Gc.box(1.4, 0.02, 0.8, '#3a6a8a', 0, 0, z1 - 0.55);
      R.entrada = { x: 0, z: z1 - 1.3, yaw: Math.PI / 2 }; R.saida = { x: 0, z: z1 - 0.8 };
      // ---- a COZINHA (noroeste): balcão com fogão e pia, armários em cima e a geladeira
      Gc.box(2.6, 0.9, 0.6, '#e8e2d2', -2.6, 0, z0 + 0.33); Gc.box(2.7, 0.05, 0.64, '#4a4a50', -2.6, 0.9, z0 + 0.35); bloq(-2.6, z0 + 0.33, 2.6, 0.66);
      Gc.box(0.62, 0.02, 0.5, '#1c1c1f', -3.2, 0.95, z0 + 0.35); for (const [dx, dz] of [[-0.15, -0.1], [0.15, -0.1], [-0.15, 0.12], [0.15, 0.12]]) Gc.box(0.16, 0.012, 0.16, '#5a5a60', -3.2 + dx, 0.97, z0 + 0.35 + dz);   // o fogão
      Gc.box(0.18, 0.16, 0.18, '#9aa0a6', -3.32, 0.98, z0 + 0.23); Gc.box(0.22, 0.03, 0.22, '#7a8088', -3.32, 1.14, z0 + 0.23);     // a panela
      Gc.box(0.5, 0.04, 0.4, '#c9ced4', -2.2, 0.93, z0 + 0.35); Gc.box(0.04, 0.22, 0.04, '#c9ced4', -2.2, 0.95, z0 + 0.12);        // a pia e a torneira
      Gc.box(2.4, 0.6, 0.35, '#c8b898', -2.6, 1.6, z0 + 0.19); for (let i = 0; i < 4; i++) Gc.box(0.04, 0.12, 0.02, '#5a4030', -3.6 + i * 0.66, 1.75, z0 + 0.37);
      Gc.box(0.72, 1.78, 0.62, '#f4f4ec', -0.92, 0, z0 + 0.34); Gc.box(0.03, 0.35, 0.03, '#9aa0a6', -0.62, 0.9, z0 + 0.66); Gc.box(0.03, 0.25, 0.03, '#9aa0a6', -0.62, 1.4, z0 + 0.66); bloq(-0.92, z0 + 0.34, 0.74, 0.64);
      Gc.box(0.12, 0.1, 0.01, '#f2c230', -1.05, 1.3, z0 + 0.655); Gc.box(0.1, 0.12, 0.01, '#e86a9a', -0.8, 1.1, z0 + 0.655);       // os ímãs (e a planilha impressa colada)
      // ---- o QUADRO DE PLANOS (norte, no meio)
      { const tq = guardar(texCanvas(48, 28, (g) => {
          g.fillStyle = '#f4f4ec'; g.fillRect(0, 0, 48, 28); g.fillStyle = '#2a5a3a'; g.fillRect(2, 2, 30, 3);
          for (const [x, y, c] of [[3, 8, '#9fdc6a'], [11, 8, '#9fdc6a'], [19, 8, '#f2d860'], [27, 8, '#f2d860'], [3, 16, '#9fdc6a'], [11, 16, '#f2d860'], [19, 16, '#f08080'], [35, 4, '#9fdc6a']]) { g.fillStyle = c; g.fillRect(x, y, 6, 5); }
          g.fillStyle = '#3a64b8'; for (let i = 0; i < 5; i++) g.fillRect(35 + i * 2, 24 - (i + 1) * 3, 1, (i + 1) * 3); g.fillStyle = '#c8352b'; g.fillRect(3, 24, 26, 1); }));
        Gc.box(2.0, 1.2, 0.04, '#9aa0a6', 0.4, 0.95, z0 + 0.03); quadroP(tq, 1.9, 1.1, 0.4, 1.55, z0 + 0.06, 0); Gc.box(1.9, 0.04, 0.08, '#9aa0a6', 0.4, 0.95, z0 + 0.08);
        quadroP(guardar(texLetreiro('MEU NEGÓCIO', '#2a5a3a', '#f4f4ec', 1.0, 0.16)), 1.0, 0.16, 0.4, 2.24, z0 + 0.065, 0); }
      // ---- o AQUÁRIO do Peixoto (nordeste)
      Gc.box(1.3, 0.8, 0.5, '#6a4a2e', 2.7, 0, z0 + 0.28); bloq(2.7, z0 + 0.28, 1.32, 0.54);
      Gc.box(1.2, 0.04, 0.44, '#1c1c1f', 2.7, 0.8, z0 + 0.28); Gc.box(1.16, 0.06, 0.4, '#d8c898', 2.7, 0.84, z0 + 0.28); Gc.box(0.08, 0.3, 0.08, '#3a8a3a', 2.35, 0.9, z0 + 0.15); Gc.box(0.06, 0.22, 0.06, '#4fae4a', 2.5, 0.9, z0 + 0.13);   // (9.1.0) as plantas no fundo: os peixes passavam por dentro delas e piscavam
      { const agua = new THREE.Mesh(guardar(new THREE.BoxGeometry(1.18, 0.58, 0.42)), guardar(new THREE.MeshLambertMaterial({ color: 0x6ab8e8, transparent: true, opacity: 0.38 }))); agua.position.set(2.7, 1.13, z0 + 0.28); grupo.add(agua); }
      Gc.box(1.24, 0.06, 0.46, '#1c1c1f', 2.7, 1.42, z0 + 0.28);
      const peixes = []; for (const [cor, y] of [['#e8742a', 1.08], ['#f2c230', 1.22]]) { const gp = new Geo(); gp.box(0.12, 0.06, 0.03, cor, 0, 0, 0); gp.box(0.04, 0.07, 0.025, cor, -0.08, -0.005, 0); const mp = gp.malha(MAT); mp.position.set(2.7, y, z0 + 0.3); grupo.add(mp); peixes.push(mp); }
      // ---- a ESTANTE (oeste): livros de gestão, o troféu do torneio de pesca infantil e a foto
      Gc.box(0.36, 1.9, 1.1, '#6a4a2e', x0 + 0.2, 0, -1.6); bloq(x0 + 0.2, -1.6, 0.4, 1.12);
      for (const y of [0.45, 0.95, 1.45]) { Gc.box(0.34, 0.03, 1.04, '#5a3a22', x0 + 0.21, y, -1.6); for (let i = 0; i < 6; i++) Gc.box(0.22, 0.32 + (i % 3) * 0.04, 0.1, ['#2a3f66', '#c8352b', '#2a5a3a', '#f2c230', '#7a4fb0', '#e8742a'][(i + y * 10) % 6 | 0], x0 + 0.24, y + 0.03, -2.0 + i * 0.12); }
      Gc.box(0.12, 0.05, 0.12, '#c9a43a', x0 + 0.24, 1.48, -1.0); Gc.box(0.06, 0.14, 0.06, '#c9a43a', x0 + 0.24, 1.53, -1.0); Gc.box(0.14, 0.08, 0.1, '#f2d050', x0 + 0.24, 1.67, -1.0);
      // a ESCRIVANINHA com o notebook (oeste) e a cadeira
      Gc.box(0.62, 0.05, 1.2, '#8a5a2b', x0 + 0.34, 0.74, 0.2); for (const dz of [-0.55, 0.55]) Gc.box(0.05, 0.74, 0.05, '#3a2616', x0 + 0.62, 0, 0.2 + dz); bloq(x0 + 0.34, 0.2, 0.66, 1.22);
      Gc.box(0.32, 0.02, 0.42, '#3a3a40', x0 + 0.38, 0.79, 0.2); Gc.box(0.02, 0.26, 0.42, '#2a2a30', x0 + 0.22, 0.81, 0.2); Gc.box(0.012, 0.22, 0.38, '#7ab8e8', x0 + 0.235, 0.83, 0.2);   // o notebook aberto
      Gc.box(0.16, 0.02, 0.22, '#2f7a4a', x0 + 0.42, 0.79, 0.72); Gc.box(0.06, 0.1, 0.06, '#e8742a', x0 + 0.3, 0.79, -0.25);   // o caderno de planos e a caneca de canetas
      Gc.box(0.44, 0.05, 0.44, '#3a3a40', -3.0, 0.45, 0.2); Gc.box(0.05, 0.55, 0.44, '#3a3a40', -2.78, 0.5, 0.2); Gc.box(0.06, 0.45, 0.06, '#2a2a30', -3.0, 0, 0.2);   // a cadeira
      // a porta do QUARTO (oeste, embaixo)
      quadroP(guardar(texLetreiro('CADU', '#2a3f66', '#f4f4ec', 0.4, 0.12)), 0.4, 0.12, x0 + 0.065, 2.36, 2.75, Math.PI / 2);   // (7.6.22) a placa em cima da passagem do quarto
      // ---- a BANCADA DE ISCAS (leste) com as varas penduradas e o banquinho
      Gc.box(0.6, 0.85, 1.6, '#7a5a3a', x1 - 0.32, 0, 0.05); Gc.box(0.64, 0.05, 1.66, '#5a3a22', x1 - 0.32, 0.85, 0.05); bloq(x1 - 0.32, 0.05, 0.66, 1.66);
      Gc.box(0.36, 0.1, 0.24, '#3a6a8a', x1 - 0.35, 0.9, -0.3); for (let i = 0; i < 5; i++) Gc.box(0.04, 0.03, 0.05, ['#f2c230', '#c8352b', '#3fb7b0', '#e86a9a', '#6cae3e'][i], x1 - 0.45 + i * 0.05, 1.0, -0.3);
      Gc.box(0.12, 0.08, 0.1, '#2a2a30', x1 - 0.3, 0.9, 0.35); Gc.box(0.04, 0.04, 0.3, '#c9ced4', x1 - 0.3, 0.92, 0.55);   // o molinete aberto
      for (let i = 0; i < 3; i++) { Gc.box(0.03, 2.0, 0.03, ['#5a3a22', '#2a2a30', '#8a5a2a'][i], x1 - 0.06, 0.7, -0.55 + i * 0.32); Gc.box(0.06, 0.06, 0.06, '#1c1c1f', x1 - 0.06, 1.0, -0.55 + i * 0.32); }
      Gc.box(0.3, 0.6, 0.3, '#5a3a22', 2.95, 0, 0.05); Gc.box(0.36, 0.04, 0.36, '#3a6a8a', 2.95, 0.6, 0.05); bloq(2.95, 0.05, 0.32, 0.32);   // o banquinho
      // a POLTRONA do pai (leste, embaixo) com o jornal, e a foto do Cadu pequeno com o primeiro peixe
      Gc.box(0.85, 0.42, 0.8, '#7a2a2a', 2.6, 0, 2.15); Gc.box(0.85, 0.7, 0.2, '#6a2222', 2.6, 0.42, 2.48); for (const dx of [-0.38, 0.38]) Gc.box(0.12, 0.6, 0.8, '#6a2222', 2.6 + dx, 0.1, 2.15); bloq(2.6, 2.15, 0.88, 0.84);
      Gc.box(0.34, 0.02, 0.26, '#e8e2d0', 2.6, 0.43, 2.05);
      { const tf = guardar(texCanvas(16, 16, (g) => { g.fillStyle = '#8ac8e8'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#4f9a4a'; g.fillRect(0, 11, 16, 5); g.fillStyle = '#946042'; g.fillRect(4, 5, 3, 3); g.fillRect(9, 3, 3, 3); g.fillStyle = '#c8352b'; g.fillRect(4, 8, 3, 4); g.fillStyle = '#e8e2d0'; g.fillRect(9, 6, 3, 6); g.fillStyle = '#c8883a'; g.fillRect(5, 9, 6, 2); g.fillStyle = '#111118'; g.fillRect(4, 6, 3, 1); g.fillRect(9, 4, 3, 1); }));
        Gc.box(0.05, 0.6, 0.6, '#c9a43a', x1 - 0.04, 1.3, 2.15); quadroP(tf, 0.5, 0.5, x1 - 0.075, 1.6, 2.15, -Math.PI / 2); }
      // ---- a SALA: o sofá azul de frente para a câmera, a mesinha e o tapete; o abajur
      const SX = 0.6;
      Gc.box(2.3, 0.3, 0.62, '#2a3f66', SX, 0.06, 0.29); Gc.box(0.98, 0.1, 0.5, '#3a5a8c', SX - 0.47, 0.36, 0.31); Gc.box(0.98, 0.1, 0.5, '#3a5a8c', SX + 0.47, 0.36, 0.31);
      Gc.box(2.3, 0.62, 0.22, '#3a5a8c', SX, 0.34, -0.04); for (const x of [SX - 1.08, SX + 1.08]) Gc.box(0.16, 0.6, 0.78, '#3a5a8c', x, 0.06, 0.25); bloq(SX, 0.2, 2.4, 0.86);
      Gc.box(0.34, 0.3, 0.12, '#f2c230', SX + 0.7, 0.46, 0.12);
      Gc.box(2.6, 0.01, 1.8, '#c8a46a', SX, 0.003, 1.1); Gc.box(2.4, 0.012, 1.6, '#3a6a8a', SX, 0.006, 1.1);
      Gc.box(1.1, 0.04, 0.5, '#7a4a2a', SX, 0.38, 1.2); for (const [dx, dz] of [[-0.5, -0.2], [0.5, -0.2], [-0.5, 0.2], [0.5, 0.2]]) Gc.box(0.05, 0.38, 0.05, '#5b3a22', SX + dx, 0, 1.2 + dz); bloq(SX, 1.2, 1.12, 0.52);
      Gc.box(0.18, 0.02, 0.24, '#2a3f66', SX - 0.3, 0.42, 1.2); Gc.box(0.1, 0.04, 0.1, '#f4f4ec', SX + 0.3, 0.42, 1.25);   // o livro de gestão e a xícara
      Gc.box(0.24, 0.03, 0.24, '#2a2a2e', 2.05, 0, -0.05); Gc.box(0.03, 1.4, 0.03, '#2a2a2e', 2.05, 0.03, -0.05); Gc.box(0.32, 0.24, 0.32, '#f4e2b8', 2.05, 1.38, -0.05); bloq(2.05, -0.05, 0.28, 0.28);   // o abajur, ao lado do sofá
      { const l = new THREE.PointLight(0xffd9a0, 0.6, 6); l.position.set(2.05, 1.45, -0.05); grupo.add(l); const l2 = new THREE.PointLight(0xfff0d0, 0.4, 8); l2.position.set(-1.5, 2.3, -1.2); grupo.add(l2); }
      // a MESA REDONDA de jantar (sudoeste) e as duas cadeiras
      const MX = -2.1, MZ = 2.0;
      const cil = (r, h, c, x, y, z) => { const m = new THREE.Mesh(guardar(new THREE.CylinderGeometry(r, r, h, 14)), guardar(new THREE.MeshLambertMaterial({ color: c }))); m.position.set(x, y + h / 2, z); grupo.add(m); return m; };
      cil(0.06, 0.7, '#3a2616', MX, 0, MZ); cil(0.24, 0.03, '#3a2616', MX, 0, MZ); cil(0.46, 0.04, '#8a5a2b', MX, 0.7, MZ); bloq(MX, MZ, 0.95, 0.95);
      for (const [dx, yaw] of [[-0.75, 0], [0.75, Math.PI]]) { const cx = MX + dx, fx = Math.cos(yaw); Gc.box(0.42, 0.05, 0.42, '#8a5a2b', cx, 0.46, MZ); Gc.box(0.05, 0.5, 0.42, '#8a5a2b', cx - fx * 0.2, 0.5, MZ); for (const [a, b] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) Gc.box(0.04, 0.46, 0.04, '#5b3a22', cx + a, 0, MZ + b); bloq(cx, MZ, 0.42, 0.42); }
      const iJan = sentar(MX + 0.75, MZ, -1, 0, 0.5);                                  // a cadeira de quem visita (o Cadu fica na do outro lado)
      sentar(SX + 0.47, 0.31, 0, 1, 0.46, 'sofa');                                        // o lado do sofá de quem visita
      // plantas e a janela (noite) entre a cozinha e o quadro
      for (const [x, z] of [[x0 + 0.4, -0.72], [x1 - 0.45, z1 - 0.45], [x0 + 0.45, 1.2]]) { Gc.box(0.3, 0.32, 0.3, '#c8682a', x, 0, z); Gc.box(0.46, 0.5, 0.46, '#4f8a3a', x, 0.32, z); bloq(x, z, 0.4, 0.4); }
      grupo.add(Gc.malha(MAT));
      R.casaCadu = { peixes, iJan, cob: R.casaCaduCob };
      return R;
    }
    // ---- o Cadu lá dentro: a rotina de casa (anda entre os cantos pelo meio da sala)
    function caduDentro(at) { const A = criarCadu(roupaCasa()); A.tipo = 'caduCasa'; A.vel = 1.2; A.y = 0; registrarFala(A); return A; }   // (7.6.22) tipo próprio: com 'cena' o cidade.js zerava o andando a cada quadro e ele deslizava sem mexer as pernas
    const roupaCasa = () => { const E = CA().encontro; return E && !E.feito && E.lugar === 'casa' && E.dia === dia() ? 'encontro' : 'casual'; };
    // (7.6.22) o caminho entre dois cantos passa pelo hall; o quarto tem o caminho próprio até a passagem (via)
    function rotaCasa(P0, P1, fim) { const L = [P0.ap || P0].concat((P0.via || []).slice().reverse(), [CASA.hall], P1 ? (P1.via || []).concat([P1.ap || P1]) : [], P1 && !P1.cama && P1.ap ? [P1] : [], fim ? [fim] : []); return L.map((p) => ({ x: p.x, z: p.z })); }
    function irPara(A, at) {
      const P0 = CASA[A.at] || CASA.hall, P1 = CASA[at] || CASA.hall;
      A.rotaD = rotaCasa(P0, P1); A.indo = at;
      largarDentro(A);
    }
    function largarDentro(A) {
      for (const k of ['livro', 'prato']) { if (A[k]) soltar(A[k]); A[k] = null; } A.sentado = false; A.poseFn = null; A.comendo = 0; A.y = 0; if (A.m) for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); }
      if (A.blob) A.blob.visible = true; const C = M.casa; if (C && C.R && C.R.casaCadu && C.R.casaCadu.cob) C.R.casaCadu.cob.visible = false;
    }
    // (7.6.22) deitado de costas na cama, debaixo do cobertor (a raiz do boneco fica no pé; o colchão em 0,48)
    function poseDeitado(A, m, r) { const es = A.opt.escala || 1; r.rotation.z = Math.PI / 2; r.position.y = 0.48 + 0.09 * es; m.pernaE.rotation.z = m.pernaD.rotation.z = 0; usarJoelhos(m, 0, 0); m.corpo.rotation.z = 0; for (const b of [m.bracoE, m.bracoD]) { b.rotation.z = 0.06; b.rotation.x = 0; usarCotovelo(b, 0, 0); } if (m.cabecaLigada) usarCabeca(m, 0); }
    function deitar(A) { const P = CASA.dorme; A.at = 'dorme'; A.indo = null; A.sentado = true; A.assento = 0.5; A.x = P.x; A.z = P.z + 0.2 + 1.8; A.yaw = A.yawAlvo = -Math.PI / 2; A.poseFn = poseDeitado; if (A.blob) A.blob.visible = false; const C = M.casa; if (C && C.R.casaCadu.cob) C.R.casaCadu.cob.visible = true; }
    function chegouEm(A, at) {
      const P = CASA[at]; A.at = at; A.indo = null; if (!P) return;
      if (at === 'dorme') { deitar(A); return; }
      if (at === 'sai') return;
      A.x = P.x; A.z = P.z; A.yaw = A.yawAlvo = P.yaw;
      if (P.h) { A.sentado = true; A.assento = P.h; A.y = 0; }
      if (at === 'sofa') { A.livro = noJoelho(A, livroMesh(), 1.3); A.poseFn = poseJoelhos; }
      else if (at === 'notebook') A.poseFn = poseDigita;
      else if (at === 'quadro') A.poseFn = poseEscreve;
      else if (at === 'bancada') A.poseFn = poseIsca;
      else if (at === 'aquario') A.poseFn = poseAlimenta;
      else if (at === 'cozinha') A.poseFn = poseMexe;
      else if (at === 'janta') { const g = G(); g.box(0.26, 0.02, 0.26, '#f4f4ec', 0, 0, 0); g.box(0.16, 0.04, 0.1, '#c8883a', 0, 0.02, 0); g.box(0.1, 0.03, 0.08, '#f4f0e0', 0.05, 0.02, 0.06); const m = malha(g); m.position.set(P.x + 0.34, 0.75, P.z); S().grupo.add(m); A.prato = m; A.comendo = 99; }
    }
    function poseDigita(A, m) { const w = Math.sin((A.tC = (A.tC || 0) + 1 / 60) * 11) * 0.05; for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 1.05 + s * w; b.rotation.x = s * 0.18; usarCotovelo(b, 0, 0.75); } if (m.cabecaLigada) usarCabeca(m, -0.12); }
    function poseEscreve(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 1.9 + Math.sin(t * 2.4) * 0.12; m.bracoD.rotation.x = 0.1 + Math.sin(t * 1.7) * 0.12; usarCotovelo(m.bracoD, 0, 0.6); m.bracoE.rotation.z = 0.25; usarCotovelo(m.bracoE, 0, 1.3); }
    function poseAlimenta(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 1.35; usarCotovelo(m.bracoD, 0, 0.5 + Math.max(0, Math.sin(t * 3)) * 0.25); m.bracoE.rotation.z = 0.2; usarCotovelo(m.bracoE, 0, 0.3); }
    function poseMexe(A, m) { const t = (A.tC = (A.tC || 0) + 1 / 60); m.bracoD.rotation.z = 1.0 + Math.sin(t * 3.2) * 0.12; m.bracoD.rotation.x = Math.cos(t * 3.2) * 0.18; usarCotovelo(m.bracoD, 0, 1.0); m.bracoE.rotation.z = 0.55; usarCotovelo(m.bracoE, 0, 1.4); }
    function passoDentro(A, alvo, dt) {
      const dx = alvo.x - A.x, dz = alvo.z - A.z, d = Math.hypot(dx, dz); if (d < 0.06) { A.andando = false; return true; }
      const v = Math.min(d, A.vel * dt), J = S().jog, nx = A.x + dx / d * v, nz = A.z + dz / d * v;
      if (Math.hypot(J.x - nx, J.z - nz) < 0.55 && Math.hypot(J.x - nx, J.z - nz) < Math.hypot(J.x - A.x, J.z - A.z)) {
        A.andando = false; A.espera = (A.espera || 0) + dt; A.yawAlvo = yawPara(dx, dz); if (A.espera < 1.0) return false; A.espera = 0;
        // (7.6.22) o jogador parado no caminho: dá a volta por um lado livre (antes ficava preso no hall com o jogador na entrada)
        const C = M.casa, col = C && C.R ? C.R.col : [], livre = (x, z) => !col.some((q) => x > q.x0 - 0.25 && x < q.x1 + 0.25 && z > q.z0 - 0.25 && z < q.z1 + 0.25) && Math.hypot(J.x - x, J.z - z) > 0.7;
        const ux = dx / d, uz = dz / d; for (const lado of [1, -1]) { const ox = A.x - uz * lado * 0.75 + ux * 0.35, oz = A.z + ux * lado * 0.75 + uz * 0.35; if (livre(ox, oz)) { A.rotaD.unshift({ x: ox, z: oz }); break; } }
        return false;
      }
      A.x = nx; A.z = nz; A.yawAlvo = yawPara(dx, dz); A.andando = true; return false;
    }
    function entrou(nome, R) {
      if (nome !== 'casaCadu' || !R || !R.casaCadu) return;
      M.casa = { R, A: null };
      const at = atividadeCasa();
      if (!M.encCasa && at) { const A = M.casa.A = caduDentro(at); chegouEm(A, at); }   // (7.6.22) dormindo também: deitado na cama
    }
    function saiu(nome) {
      if (nome && nome !== 'casaCadu') return;
      const C = M.casa; M.casa = null; if (!C) return;
      if (C.A) { try { largarDentro(C.A); api.descartarPessoa(C.A); } catch (e) { /* nada */ } }
      const s = S(); if (s && s.falantesExtra && s.falantesExtra.cadu && C.A && s.falantesExtra.cadu.A === C.A) delete s.falantesExtra.cadu;
    }
    function tickDentro(dt) {
      const s = S(), C = M.casa; if (!C || !s.dentro || s.dentro.nome !== 'casaCadu') return;
      const t = performance.now() / 1000; for (const [i, p] of (C.R.casaCadu.peixes || []).entries()) { p.position.x = 2.7 + Math.sin(t * (0.5 + i * 0.2) + i) * 0.42; p.rotation.y = Math.cos(t * (0.5 + i * 0.2) + i) > 0 ? 0 : Math.PI; }
      if (M.cena) return;
      const A = C.A; if (!A) { const at = atividadeCasa(); if (at) { C.A = caduDentro(at); C.A.x = 0; C.A.z = CASA.hall.z + 1.2; C.A.at = 'hall'; irPara(C.A, at); } return; }   // chegou em casa com o jogador lá dentro (e vai direto para a cama, se for a hora)
      if (A.fala) { A.andando = false; return; }
      const quer = atividadeCasa() || 'sai';
      if (A.indo) {
        const alvo = A.rotaD && A.rotaD[0];
        if (!alvo) { chegouEm(A, A.indo); return; }
        if (passoDentro(A, alvo, dt)) { A.rotaD.shift(); if (!A.rotaD.length) { const fim = A.indo; chegouEm(A, fim); if (fim === 'sai') { try { api.descartarPessoa(A); } catch (e) { /* nada */ } C.A = null; } } }
        return;
      }
      if (quer !== A.at) {
        if (A.at === 'dorme') { const P = CASA.dorme; largarDentro(A); A.x = P.beira.x; A.z = P.beira.z; A.yaw = A.yawAlvo = P.beira.yaw; }   // (7.6.22) acorda: senta na beira da cama e levanta
        if (quer === 'sai') { const e = C.R.saida || { x: 0, z: 2.7 }; A.rotaD = rotaCasa(CASA[A.at] || CASA.hall, null, { x: e.x, z: e.z + 0.3 }); A.indo = 'sai'; largarDentro(A); return; }
        irPara(A, quer); return;
      }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 2.0;
      if (!A.sentado) A.yawAlvo = perto ? yawPara(J.x - A.x, J.z - A.z) : (CASA[A.at] || {}).yaw || A.yaw;
    }
    function alvosDentro(v) {
      const s = S(), C = M.casa; if (!C || !s.dentro || s.dentro.nome !== 'casaCadu' || M.cena) return;
      const A = C.A; if (!A || A.fala || A.indo) return;
      if (A.at === 'dorme') { const P = CASA.dorme; v.push({ x: P.ap.x, z: P.ap.z - 0.2, r: 1.7, txt: T(TX.falar), fn: async () => recado(tt(X('Não pode agora, o Cadu está dormindo.', 'Not now, Cadu is asleep.', 'Ahora no, Cadu está durmiendo.', 'Non adesso, Cadu sta dormendo.', 'Pas maintenant, Cadu dort.'))), y: 1.4, pri: true }); return; }   // (7.6.22)
      v.push({ x: A.x + 0.6, z: A.z + 0.3, r: 1.8, txt: T(TX.falar), fn: () => conversarCasa(A), y: A.sentado ? 2.0 : 2.6, pri: true });
    }
    async function conversarCasa(A) {
      const d = dd(), k = dia() + ':casa:' + A.at, vistos = d.caduOi || (d.caduOi = {});
      const poseAntes = A.poseFn; A.fala = true; A.poseFn = null; if (A.livro) A.livro.visible = false; if (A.comendo) A.comendo = 0;
      try {
        const manha = A.at === 'cozinha' && dd().hora < 11, L0 = manha ? OI_CASA.cafe[ds() >= 5 ? 1 : 0] : OI_CASA[A.at] && OI_CASA[A.at][0];   // de manhã, a cozinha é o café
        if (!vistos[k] && L0) { vistos[k] = 1; registrarFala(A); const J = S().jog; if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); await fala('cadu', tt(L0)); }
        A.fala = false; await conversar('casa', A);
      } finally { A.fala = false; if (A.at && CASA[A.at] && !A.indo) { A.poseFn = poseAntes; if (A.livro) A.livro.visible = true; if (A.at === 'janta') A.comendo = 99; } }
    }
    // entrar na casa (fora dos encontros): namorando ou com 60 corações, com ele em casa (acordado ou dormindo: 7.6.22)
    const portaCasa = () => { const C = api.casaCadu ? api.casaCadu() : null; return C ? { nome: 'casaCadu', x: C.sx, z: C.sz, sai: Math.atan2(-(C.sz - C.z), 0) } : null; };
    function recado(txt) { if (api.recado) api.recado(txt); else { api.aviso(txt); setTimeout(() => { if (S()) api.aviso(''); }, 2800); } }
    async function entrarCasa() {
      const c = CA();
      if (!c.namorando && api.Amizade.valor('cadu') < 60) { recado(tt(X('Você ainda não é tão próximo do Cadu para entrar na casa dele.|Você ainda não é tão próxima do Cadu para entrar na casa dele.', 'You’re not close enough to Cadu yet to go into his house.', 'Todavía no eres tan cercano a Cadu para entrar en su casa.|Todavía no eres tan cercana a Cadu para entrar en su casa.', 'Non sei ancora abbastanza vicino a Cadu per entrare in casa sua.|Non sei ancora abbastanza vicina a Cadu per entrare in casa sua.', 'Tu n’es pas encore assez proche de Cadu pour entrer chez lui.|Tu n’es pas encore assez proche de Cadu pour entrer chez lui.'))); return; }
      const e = estadoAgora(), at = atividadeCasa();
      if (!at) {
        const o = e.onde === 'anda' ? e.para : e.onde;
        recado(o === 'mercado' ? tt(X('O Cadu está no mercado agora.', 'Cadu is at the market right now.', 'Cadu está en el almacén ahora.', 'Cadu è al negozio adesso.', 'Cadu est à la supérette en ce moment.'))
          : o === 'pier' ? tt(X('O Cadu está pescando no píer.', 'Cadu is fishing on the pier.', 'Cadu está pescando en el muelle.', 'Cadu sta pescando sul pontile.', 'Cadu pêche sur le ponton.'))
            : o === 'quiosque' ? tt(X('O Cadu está no quiosque, na beira do lago.', 'Cadu is at the kiosk, by the lake.', 'Cadu está en el quiosco, a orillas del lago.', 'Cadu è al chiosco, in riva al lago.', 'Cadu est au kiosque, au bord du lac.'))
              : tt(X('O Cadu não está em casa agora.', 'Cadu isn’t home right now.', 'Cadu no está en casa ahora.', 'Cadu non è in casa adesso.', 'Cadu n’est pas chez lui en ce moment.')));
        return;
      }
      const P = portaCasa(); if (P) await api.entrarEm(P);
    }
    // 2º encontro: o JANTAR na casa dele (domingo, 19h)
    async function encontroCasa() {
      const s = S(), J = s.jog, P = portaCasa(); if (!P) throw new Error('sem casa');
      comecar(); await preto(true, 600);
      M.encCasa = true; s.manterPreto = true;
      try { await api.entrarEm(P); } finally { s.manterPreto = false; M.encCasa = false; }
      const C = M.casa; if (!C || !s.dentro || s.dentro.nome !== 'casaCadu') throw new Error('a casa do Cadu não montou');
      const A = C.A = caduDentro('janta'); largarDentro(A); A.x = 0.75; A.z = 2.15; A.yaw = A.yawAlvo = yawPara(-1.1, 0.25); A.at = 'hall';   // perto da porta (fora da mesinha)
      J.x = -0.35; J.z = 2.4; J.yaw = J.yawAlvo = yawPara(1.1, -0.25);
      cam({ px: 0.2, py: 1.8, pz: -0.3, tx: 0.2, ty: 1.1, tz: 2.3 });   // de frente para os dois, de dentro da sala (por cima do sofá)
      await preto(false, 700); await esperar(300);
      await fala('cadu', tt(X('Entra! Cuidado com o tapete, ele escorrega. Eu escorreguei três vezes hoje. De nervoso.', 'Come in! Careful with the rug, it slips. I slipped three times today. From nerves.', '¡Pasa! Cuidado con la alfombra, resbala. Me resbalé tres veces hoy. De los nervios.', 'Entra! Attento al tappeto, scivola. Sono scivolato tre volte oggi. Per il nervoso.|Entra! Attenta al tappeto, scivola. Sono scivolato tre volte oggi. Per il nervoso.', 'Entre ! Attention au tapis, il glisse. J’ai glissé trois fois aujourd’hui. Le trac.')));
      Dialogo.esconder(); await preto(true, 450);
      const P2 = CASA.janta; A.x = P2.x; A.z = P2.z; A.sentado = true; A.assento = P2.h; A.yaw = A.yawAlvo = 0; A.at = 'janta';
      J.x = P2.x + 1.5; J.z = P2.z; J.sentado = true; J.assento = 0.5; J.y = 0; J.yaw = J.yawAlvo = Math.PI;
      const g = G(); for (const dx of [0.34, 1.16]) { g.box(0.26, 0.02, 0.26, '#f4f4ec', P2.x + dx, 0.75, P2.z); g.box(0.18, 0.05, 0.1, '#c8883a', P2.x + dx, 0.77, P2.z); g.box(0.1, 0.03, 0.09, '#e8d098', P2.x + dx + 0.04, 0.77, P2.z + 0.07); }
      g.box(0.08, 0.2, 0.08, '#3a8a3a', P2.x + 0.75, 0.75, P2.z - 0.2); const pr = malha(g); s.grupo.add(pr); M.props.push(pr);
      A.comendo = 99; J.comendo = 99;
      cam({ px: P2.x + 0.75, py: 1.55, pz: P2.z + 2.4, tx: P2.x + 0.75, ty: 0.9, tz: P2.z });
      await preto(false, 500); await esperar(500);
      await fala('cadu', tt(X('Tucunaré assado com farofa. Fui eu que pesquei. E fui eu que quase queimei.', 'Grilled peacock bass with farofa. I caught it myself. And I nearly burned it myself.', 'Tucunaré asado con farofa. Lo pesqué yo. Y casi lo quemé yo.', 'Tucunaré arrosto con farofa. L’ho pescato io. E l’ho quasi bruciato io.', 'Du tucunaré grillé avec de la farofa. C’est moi qui l’ai pêché. Et c’est moi qui ai failli le brûler.')));
      const q = tt(X('Tá bom? Pode falar a verdade. ...Mas não fala muito a verdade.', 'Is it good? You can tell me the truth. ...But not too much truth.', '¿Está rico? Puedes decirme la verdad. ...Pero no demasiada verdad.', 'È buono? Puoi dirmi la verità. ...Ma non troppa verità.', 'C’est bon ? Tu peux me dire la vérité. ...Mais pas trop de vérité.'));
      await fala('cadu', q);
      const ops = [tt(X('Tá maravilhoso.', 'It’s wonderful.', 'Está maravilloso.', 'È meraviglioso.', 'C’est merveilleux.')), tt(X('Melhor que o do restaurante.', 'Better than the restaurant’s.', 'Mejor que el del restaurante.', 'Meglio di quello del ristorante.', 'Meilleur que celui du restaurant.')), tt(X('Tá meio salgado, mas eu amei.', 'It’s a bit salty, but I loved it.', 'Está un poco salado, pero me encantó.', 'È un po’ salato, ma l’ho adorato.', 'C’est un peu salé, mais j’ai adoré.'))];
      const r = await escolher(q, ops); await fala('jog', ops[r]);
      await fala('cadu', r === 0 ? tt(X('Sério? Vou anotar no caderno: "jantar: aprovado". Com estrelinha.', 'Really? I’m writing it in my notebook: “dinner: approved.” With a little star.', '¿En serio? Lo anoto en el cuaderno: "cena: aprobada". Con estrellita.', 'Davvero? Lo scrivo sul quaderno: "cena: approvata". Con la stellina.', 'Vrai ? Je le note dans le carnet : « dîner : validé ». Avec une petite étoile.'))
        : r === 1 ? tt(X('Não fala isso alto, a Dona Cida tem ouvido em todo lugar.', 'Don’t say that out loud, Dona Cida has ears everywhere.', 'No lo digas en voz alta, doña Cida tiene oídos en todas partes.', 'Non dirlo ad alta voce, la signora Cida ha orecchie dappertutto.', 'Ne dis pas ça trop fort, Mme Cida a des oreilles partout.'))
          : tt(X('Salgado! Eu sabia. ...Mas você amou. Fica o "amou".', 'Salty! I knew it. ...But you loved it. I’m keeping the “loved it.”', '¡Salado! Lo sabía. ...Pero te encantó. Me quedo con el "encantó".', 'Salato! Lo sapevo. ...Però l’hai adorato. Mi tengo l’"adorato".', 'Salé ! Je le savais. ...Mais tu as adoré. Je garde le « adoré ».')));
      Dialogo.esconder(); await preto(true, 450);
      A.comendo = 0; J.comendo = 0; A.sentado = false; J.sentado = false; J.assento = 0.52;
      A.x = 2.0; A.z = -1.8; A.yaw = A.yawAlvo = yawPara(0.5, -1); J.x = 3.4; J.z = -1.8; J.yaw = J.yawAlvo = yawPara(-0.5, -1); A.at = 'aquario';   // um de cada lado: o aquário aparece entre os dois
      cam({ px: 2.7, py: 1.65, pz: 0.5, tx: 2.7, ty: 1.05, tz: -2.45 });
      await preto(false, 450); await esperar(300);
      await fala('cadu', tt(OI_CASA.aquario[0]));
      A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); await esperar(350);
      await fala('cadu', tt(X('Ele gostou de você. Olha, ele veio pro vidro. Ele não faz isso nem comigo.', 'He likes you. Look, he came up to the glass. He doesn’t even do that for me.', 'Le caíste bien. Mira, se acercó al vidrio. Ni conmigo hace eso.', 'Gli piaci. Guarda, è venuto al vetro. Non lo fa nemmeno con me.', 'Il t’aime bien. Regarde, il est venu contre la vitre. Il ne fait même pas ça avec moi.')));
      somarC(4); Dialogo.esconder(); await preto(true, 600);
      await despedida(A, { x: 0, z: 2.2 }, { x: 1, z: 0 }, false, null, true);
      try { largarDentro(A); api.descartarPessoa(A); } catch (e) { /* nada */ } C.A = null;
      await api.sairDoLugar();
    }

    function limpar() {
      limparProps(); tirarVagalumes(); tirarExtras(); saiu();
      const V = M.vis; for (const k of ['tapume', 'quiosque']) if (V[k]) { soltar(V[k].g); tirarCols(V[k].cols); V[k] = null; }
      if (M.A) { try { largar(M.A); api.descartarPessoa(M.A); } catch (e) { /* nada */ } }
      if (M.depois) { try { api.descartarPessoa(M.depois); } catch (e) { /* nada */ } M.depois = null; }
      M.A = null; M.roupa = null; M.cena = false; zerarRotas();
    }
    return { tick, alvos, alvosDentro, entrou, saiu, limpar, estado, agendaDoDia, lugar, rotaEntre, conversar, fase, CA, _M: M, _api: api,
      ap: apCadu, habCadu, noMercado, pescando, noQuiosque, noTime, mudarJogo, depoisDoJogo, falaDepois, soltarDepois, construirCasa, atividadeCasa, temQuiosque, K,
      cenas: { cena30, cena60, cena100, encontro, encontroPier, encontroCasa, encontroDeque, pedirNamoro, despedida, comprar, entrarCasa } };
  }

  window.FutebolJS.registrarFase({ id: 'cadu', nome: 'Cadu', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar });
})();
