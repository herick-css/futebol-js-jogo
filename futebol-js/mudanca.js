/* =====================================================================================================================
   FUTEBOL JS · mudanca.js · (8.0.29) A MUDANÇA DE CIDADE E DE PAÍS (pedido do Herick)
   - (8.0.54, pedido do Herick: "NPCs genéricos que nem estão com qualidade") A CABINE com gente de verdade: os passageiros de blocos
     saíram e cada poltrona ocupada ganha um NPC da cidade sentado (C.figurante; na delegação, os companheiros de agasalho nas cores
     do clube); depois de uns quadros na pose, cada um vira uma malha só (o congelar do cidade.js). A câmera sobe e mostra o corredor.
   - Registrado com FutebolJS.registrarFase({ id: 'mudanca' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.mud): ao trocar de clube para OUTRA CIDADE (no Brasil ou fora), o ativar() chama mudar(o).
   - O QUE ACONTECE (mudar):
       1. O cartão da mudança: o clube novo, a cidade e o país (com a bandeira) e A CASA: o clube oferece uma casa igual à de hoje
          (mesma qualidade, mesmo preço). Ninguém precisa comprar casa de novo (metro.casa não muda).
       2. Quem mora junto fala da mudança: uma fala da viagem (país ou cidade, com o nome dentro da frase), uma curiosidade do
          lugar (do país; no Brasil, do estado; "lá neva" quando neva) e a da casa. Cerca de 60 falas no total: de fora para fora
          (F_FORA) não fala do Brasil, a curiosidade do país só sai quando muda de país e "nunca vi neve" só se a cidade de antes
          não nevava (F_NEVE2). Sem preposição antes do nome da cidade ("em Rio") nem artigo antes do clube.
       3. O NEGÓCIO de quem mora junto (metro.imoveis[].par): ela/ele sugere "contratar um gerente (fica aqui e rende)" ou "vender
          e abrir um igual lá". Com gerente: im.cidade = a cidade de onde saímos e im.gerente = true; ela/ele não sai mais para
          trabalhar (vive do lucro: casaPar.js). Vendeu e abriu lá: o imóvel vem junto (im.cidade = null) e o trabalho continua.
          Os outros imóveis ficam na cidade antiga e continuam rendendo (a regra de antes).
       4. A CENA DO AVIÃO: o aeroporto (o jogador, e quem mora junto, na frente do terminal), a decolagem na pista, a janela do
          avião (sentados, as nuvens passando) e o avião lá no alto em cima de uma cidadezinha qualquer. As falas na legenda.
       5. VOLTAR para uma cidade onde ficou um negócio com gerente: "vou voltar a gerenciar" e im.gerente = false (volta a trabalhar).
   - C (o que vem do metropole.js): { api, M, T, t, dd, mt, OFF, emPe, sentarEm, criarPar, legenda, card, avisoCard, fundoCena,
     desmontarSet, desmontarHud, esconderJog, bandeiraURL, nomeNeg, nomePais, cidadeK }.
   - QUEM SOME: o cidade.js refaz o visible de quem está em S.meus a cada quadro, então ninguém é "escondido": da decolagem em
     diante os dois ficam sentados na cabine (620, 620), além do far dos outros planos.
   - (8.0.31) MAIS DENSO (pedido do Herick): o aeroporto com a marquise, o letreiro, os viajantes com mala (gente de blocos, pessoa()),
     os aviões parados nas pontes de embarque (aviaoNaMalha), os veículos do pátio, as luzes da pista, o hangar e os morros até o
     horizonte; a cabine com 9 fileiras dos dois lados (com passageiros), bagageiros, telinhas, luz de teto, a comissária de verdade
     e o carrinho; o voo com a colcha de plantações, o rio, a estrada com carros, as matas, outra cidade e os morros.
   - DESEMPENHO: cada plano é UMA malha (Geo fundido; só a do plano da vez fica visible) + o avião (uma malha que anda) + as nuvens (uma malha que anda); tudo fica no
     M.set e o desmontarSet() descarta geometrias e materiais. Nada é criado por quadro.
   ===================================================================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pk = (L) => L[Math.floor(Math.random() * L.length)];

  // ---- AS FALAS ({0} = o país, {1} = a cidade). Ninguém fala de si com gênero: dá certo para todos.
  const F_PAIS = [
    X('{0}! A gente vai morar fora do Brasil. Ainda não acredito.', '{0}! We’re going to live abroad. I still can’t believe it.', '¡{0}! Nos vamos a vivir fuera de Brasil. Todavía no lo creo.', '{0}! Andiamo a vivere fuori dal Brasile. Ancora non ci credo.', '{0} ! On va vivre hors du Brésil. Je n’y crois toujours pas.'),
    X('Vamos para {1}! Já comecei a fazer a lista do que levar.', 'We’re off to {1}! I’ve already started the packing list.', '¡Nos vamos a {1}! Ya empecé la lista de lo que hay que llevar.', 'Si va a {1}! Ho già iniziato la lista delle cose da portare.', 'Direction {1} ! J’ai déjà commencé la liste de ce qu’on emporte.'),
    X('Morar em {1}... Vou ter que aprender a pedir um café na língua de lá.', 'Living in {1}... I’ll have to learn how to order a coffee in their language.', 'Vivir en {1}... Voy a tener que aprender a pedir un café en su idioma.', 'Vivere a {1}... Dovrò imparare a ordinare un caffè nella loro lingua.', 'Vivre à {1}... Il va falloir apprendre à commander un café dans leur langue.'),
    X('Vou sentir falta do Brasil, mas com você eu vou até o fim do mundo.', 'I’ll miss Brazil, but with you I’d go to the end of the world.', 'Voy a extrañar Brasil, pero contigo voy hasta el fin del mundo.', 'Mi mancherà il Brasile, ma con te andrei fino alla fine del mondo.', 'Le Brésil va me manquer, mais avec toi j’irais au bout du monde.'),
    X('Já pesquisei tudo sobre {1}. Tem tanta coisa pra conhecer!', 'I’ve already looked up everything about {1}. There’s so much to see!', 'Ya investigué todo sobre {1}. ¡Hay tanto por conocer!', 'Ho già cercato tutto su {1}. C’è così tanto da vedere!', 'J’ai déjà tout cherché sur {1}. Il y a tant de choses à voir !'),
    X('Um clube de fora te chamou! Eu sempre soube que você ia longe.|Um clube de fora te chamou! Eu sempre soube que você ia longe.', 'A club abroad called you! I always knew you’d go far.|A club abroad called you! I always knew you’d go far.', '¡Te llamó un club de afuera! Siempre supe que llegarías lejos.|¡Te llamó un club de afuera! Siempre supe que llegarías lejos.', 'Ti ha chiamato un club straniero! Ho sempre saputo che saresti andato lontano.|Ti ha chiamato un club straniero! Ho sempre saputo che saresti andata lontano.', 'Un club étranger t’a appelé ! J’ai toujours su que tu irais loin.|Un club étranger t’a appelée ! J’ai toujours su que tu irais loin.'),
    X('Casa nova, cidade nova, país novo. Que aventura!', 'New house, new city, new country. What an adventure!', 'Casa nueva, ciudad nueva, país nuevo. ¡Qué aventura!', 'Casa nuova, città nuova, paese nuovo. Che avventura!', 'Nouvelle maison, nouvelle ville, nouveau pays. Quelle aventure !'),
    X('Prometo que vou tentar aprender o idioma. Pelo menos o "bom dia".', 'I promise I’ll try to learn the language. At least "good morning".', 'Prometo que voy a intentar aprender el idioma. Por lo menos el "buenos días".', 'Prometto che proverò a imparare la lingua. Almeno il "buongiorno".', 'Je promets d’essayer d’apprendre la langue. Au moins le "bonjour".'),
    X('Será que lá tem feijão? Vou levar um pacote na mala, só por garantia.', 'Do they even have beans there? I’ll pack a bag of them, just in case.', '¿Habrá frijoles allá? Voy a llevar un paquete en la maleta, por si acaso.', 'Chissà se lì ci sono i fagioli? Ne metto un pacco in valigia, per sicurezza.', 'Est-ce qu’il y a des haricots là-bas ? J’en mets un paquet dans la valise, au cas où.'),
    X('{1}! Vou mandar foto de tudo pra quem ficou.', '{1}! I’ll send pictures of everything to the folks back home.', '¡{1}! Voy a mandar fotos de todo a los que se quedan.', '{1}! Manderò foto di tutto a chi resta a casa.', '{1} ! Je vais envoyer des photos de tout à ceux qui restent.'),
  ];
  const F_VOLTA_BR = [
    X('De volta ao Brasil! Que saudade do nosso jeito.', 'Back to Brazil! I missed our way of life so much.', '¡De vuelta a Brasil! Qué nostalgia de nuestra forma de ser.', 'Di nuovo in Brasile! Che nostalgia del nostro modo di vivere.', 'De retour au Brésil ! Notre façon de vivre m’a tellement manqué.'),
    X('Voltar pra casa tem outro gosto. {1}, aí vamos nós!', 'Coming home just feels different. {1}, here we come!', 'Volver a casa tiene otro sabor. ¡{1}, allá vamos!', 'Tornare a casa ha un altro sapore. {1}, arriviamo!', 'Rentrer à la maison, ça a un autre goût. {1}, nous voilà !'),
  ];
  // as curiosidades de cada país (uma por mudança; a da neve entra quando a cidade nova tem neve)
  const F_FATO = {
    ES: [X('Na Espanha o jantar é tarde, lá pelas dez da noite. Vou ter que me acostumar!', 'In Spain dinner is late, around ten at night. I’ll have to get used to it!', 'En España se cena tarde, a eso de las diez. ¡Me voy a tener que acostumbrar!', 'In Spagna si cena tardi, verso le dieci di sera. Dovrò abituarmi!', 'En Espagne on dîne tard, vers dix heures du soir. Il va falloir s’y faire !'),
      X('Paella, tapas, churros... Vou voltar rolando de lá.', 'Paella, tapas, churros... I’ll come back rolling.', 'Paella, tapas, churros... Voy a volver rodando.', 'Paella, tapas, churros... Tornerò rotolando.', 'Paella, tapas, churros... Je vais revenir en roulant.')],
    EN: [X('Na Inglaterra chove quase todo dia. Já vou comprar um guarda-chuva bom.', 'In England it rains almost every day. I’m buying a good umbrella right now.', 'En Inglaterra llueve casi todos los días. Ya me compro un buen paraguas.', 'In Inghilterra piove quasi ogni giorno. Compro subito un bell’ombrello.', 'En Angleterre il pleut presque tous les jours. Je m’achète tout de suite un bon parapluie.'),
      X('Chá das cinco todo dia? Acho que vou gostar.', 'Five o’clock tea every day? I think I’ll like it.', '¿Té de las cinco todos los días? Creo que me va a gustar.', 'Il tè delle cinque ogni giorno? Credo che mi piacerà.', 'Le thé de cinq heures tous les jours ? Je crois que ça va me plaire.')],
    FR: [X('Croissant de manhã, todo dia. A França vai me estragar.', 'Croissants every morning. France is going to spoil me.', 'Cruasán todas las mañanas. Francia me va a malcriar.', 'Croissant ogni mattina. La Francia mi vizierà.', 'Un croissant tous les matins. La France va me gâter.'),
      X('Dizem que na França tem mais de mil tipos de queijo. Vou provar todos.', 'They say France has over a thousand kinds of cheese. I’ll try them all.', 'Dicen que en Francia hay más de mil quesos. Los voy a probar todos.', 'Dicono che in Francia ci siano più di mille formaggi. Li assaggerò tutti.', 'On dit qu’il y a plus de mille fromages en France. Je vais tous les goûter.')],
    DE: [X('Na Alemanha o inverno é frio de verdade. Vou comprar casaco, luva e cachecol.', 'In Germany winter is truly cold. I’m buying a coat, gloves and a scarf.', 'En Alemania el invierno es frío de verdad. Me compro abrigo, guantes y bufanda.', 'In Germania l’inverno è freddo davvero. Compro cappotto, guanti e sciarpa.', 'En Allemagne l’hiver est vraiment froid. J’achète un manteau, des gants et une écharpe.'),
      X('Pretzel, salsicha e tudo no horário certinho. A Alemanha é organizada demais!', 'Pretzels, sausages and everything right on time. Germany is so organized!', 'Pretzels, salchichas y todo a la hora exacta. ¡Alemania es organizadísima!', 'Bretzel, salsicce e tutto puntualissimo. La Germania è organizzatissima!', 'Bretzels, saucisses et tout pile à l’heure. L’Allemagne est super organisée !')],
    IT: [X('Itália! Massa, pizza de verdade e sorvete todo dia.', 'Italy! Pasta, real pizza and gelato every day.', '¡Italia! Pasta, pizza de verdad y helado todos los días.', 'Italia! Pasta, pizza vera e gelato tutti i giorni.', 'L’Italie ! Des pâtes, de la vraie pizza et des glaces tous les jours.'),
      X('Os italianos falam com as mãos. Acho que eu vou me sair bem.', 'Italians talk with their hands. I think I’ll do just fine.', 'Los italianos hablan con las manos. Creo que me va a ir bien.', 'Gli italiani parlano con le mani. Credo che me la caverò bene.', 'Les Italiens parlent avec les mains. Je crois que je vais bien m’en sortir.')],
    AR: [X('Na Argentina o churrasco é sagrado: o tal do asado. E doce de leite em tudo!', 'In Argentina barbecue is sacred: the famous asado. And dulce de leche on everything!', 'En Argentina el asado es sagrado. ¡Y dulce de leche en todo!', 'In Argentina la grigliata è sacra: il famoso asado. E dulce de leche dappertutto!', 'En Argentine le barbecue est sacré : le fameux asado. Et de la confiture de lait partout !'),
      X('Vou aprender a tomar mate. Dizem que lá todo mundo anda com a cuia.', 'I’ll learn to drink mate. They say everyone there carries the gourd around.', 'Voy a aprender a tomar mate. Dicen que allá todos andan con el mate.', 'Imparerò a bere il mate. Dicono che lì tutti girino con la zucca.', 'Je vais apprendre à boire du maté. On dit que tout le monde se promène avec sa calebasse.')],
    CO: [X('A Colômbia tem um dos cafés mais famosos do mundo. Vou me apaixonar.', 'Colombia has one of the most famous coffees in the world. I’m going to fall in love.', 'Colombia tiene uno de los cafés más famosos del mundo. Me voy a enamorar.', 'La Colombia ha uno dei caffè più famosi del mondo. Me ne innamorerò.', 'La Colombie a l’un des cafés les plus célèbres du monde. Je vais adorer.'),
      X('Arepa no café da manhã e salsa à noite. A Colômbia é animada!', 'Arepas for breakfast and salsa at night. Colombia is lively!', 'Arepa en el desayuno y salsa en la noche. ¡Colombia es alegre!', 'Arepa a colazione e salsa la sera. La Colombia è vivace!', 'Des arepas au petit-déjeuner et de la salsa le soir. La Colombie, c’est la fête !')],
    CL: [X('No Chile dá pra ver a Cordilheira dos Andes de dentro da cidade. Deve ser lindo.', 'In Chile you can see the Andes from inside the city. It must be beautiful.', 'En Chile se ve la Cordillera de los Andes desde la ciudad. Debe ser precioso.', 'In Cile si vedono le Ande dalla città. Dev’essere bellissimo.', 'Au Chili on voit la cordillère des Andes depuis la ville. Ça doit être magnifique.'),
      X('Empanada chilena e as montanhas lá no fundo. Que vista!', 'Chilean empanadas and the mountains in the background. What a view!', 'Empanada chilena y la cordillera al fondo. ¡Qué vista!', 'Empanada cilena e le montagne sullo sfondo. Che vista!', 'Des empanadas chiliennes et les montagnes au fond. Quelle vue !')],
    BO: [X('Na Bolívia algumas cidades ficam muito no alto. Dizem que falta até o fôlego!', 'In Bolivia some cities are really high up. They say it even takes your breath away!', 'En Bolivia algunas ciudades están muy altas. ¡Dicen que hasta falta el aire!', 'In Bolivia alcune città sono altissime. Dicono che manchi perfino il fiato!', 'En Bolivie certaines villes sont très en altitude. On dit qu’on en perd le souffle !'),
      X('Quero conhecer o Salar de Uyuni, aquele deserto de sal que parece um espelho.', 'I want to see the Uyuni salt flat, that salt desert that looks like a mirror.', 'Quiero conocer el Salar de Uyuni, ese desierto de sal que parece un espejo.', 'Voglio vedere il Salar de Uyuni, quel deserto di sale che sembra uno specchio.', 'Je veux voir le salar d’Uyuni, ce désert de sel qui ressemble à un miroir.')],
  };
  const F_NEVE = X('E em {1} neva no inverno! Eu nunca vi neve de perto.', 'And it snows in {1} in winter! I’ve never seen snow up close.', '¡Y en {1} nieva en invierno! Nunca vi la nieve de cerca.', 'E a {1} d’inverno nevica! Non ho mai visto la neve da vicino.', 'Et il neige à {1} en hiver ! Je n’ai jamais vu la neige de près.');
  const F_NEVE2 = X('Lá também neva no inverno. Pelo menos os casacos já estão na mala.', 'It snows there in winter too. At least the coats are already packed.', 'Allá también nieva en invierno. Por lo menos los abrigos ya están en la maleta.', 'Anche lì d’inverno nevica. Almeno i cappotti sono già in valigia.', 'Là-bas aussi il neige en hiver. Au moins, les manteaux sont déjà dans la valise.');   // (8.0.29) a cidade de antes também nevava
  // (8.0.29) de um país de fora para OUTRO país de fora (sem falar do Brasil)
  const F_FORA = [
    X('{0} agora! Mal aprendi um idioma e já vem outro.', '{0} now! I barely learned one language and here comes another.', '¡Ahora {0}! Apenas aprendí un idioma y ya viene otro.', 'Ora {0}! Ho appena imparato una lingua e ne arriva un’altra.', '{0} maintenant ! J’ai à peine appris une langue qu’en voilà une autre.'),
    X('Mais um país no nosso mapa. {1}, aí vamos nós!', 'One more country on our map. {1}, here we come!', 'Un país más en nuestro mapa. ¡{1}, allá vamos!', 'Un altro paese sulla nostra mappa. {1}, arriviamo!', 'Un pays de plus sur notre carte. {1}, nous voilà !'),
    X('A gente já sabe fazer mala de olhos fechados. {0}, lá vamos nós.', 'We can pack with our eyes closed by now. {0}, here we go.', 'Ya sabemos hacer la maleta con los ojos cerrados. {0}, allá vamos.', 'Ormai facciamo le valigie a occhi chiusi. {0}, eccoci.', 'On sait faire les valises les yeux fermés maintenant. {0}, c’est parti.'),
    X('Vou sentir falta daqui, mas {1} parece incrível.', 'I’ll miss this place, but {1} looks amazing.', 'Voy a extrañar esto, pero {1} parece increíble.', 'Mi mancherà questo posto, ma {1} sembra incredibile.', 'Cet endroit va me manquer, mais {1} a l’air incroyable.'),
  ];
  // mudar de CIDADE no mesmo país
  const F_CIDADE = [
    X('{1}! Mudar de cidade dá um friozinho na barriga.', '{1}! Moving cities gives me butterflies.', '¡{1}! Cambiar de ciudad me da cosquillas en la panza.', '{1}! Cambiare città mi fa venire le farfalle nello stomaco.', '{1} ! Changer de ville, ça me donne des papillons dans le ventre.'),
    X('Nova cidade, novo clube. Eu tô com você, sempre.', 'New city, new club. I’m with you, always.', 'Ciudad nueva, club nuevo. Estoy contigo, siempre.', 'Città nuova, club nuovo. Sono con te, sempre.', 'Nouvelle ville, nouveau club. Je suis avec toi, toujours.'),
    X('Já vi umas fotos da cidade nova. Parece que a gente vai gostar.', 'I’ve seen some pictures of the new city. Looks like we’ll like it.', 'Ya vi unas fotos de la ciudad nueva. Parece que nos va a gustar.', 'Ho visto qualche foto della città nuova. Sembra che ci piacerà.', 'J’ai vu des photos de la nouvelle ville. On dirait qu’on va aimer.'),
    X('Vou sentir falta daqui, mas {1} vai ser o nosso novo lar.', 'I’ll miss this place, but {1} will be our new home.', 'Voy a extrañar esto, pero {1} va a ser nuestro nuevo hogar.', 'Mi mancherà questo posto, ma {1} sarà la nostra nuova casa.', 'Cet endroit va me manquer, mais {1} sera notre nouveau chez-nous.'),
    X('O bom de mudar é conhecer tudo de novo. Restaurante, praça, tudo!', 'The best part of moving is discovering everything again. Restaurants, squares, everything!', 'Lo bueno de mudarse es conocer todo de nuevo. ¡Restaurantes, plazas, todo!', 'Il bello del trasloco è scoprire tutto di nuovo. Ristoranti, piazze, tutto!', 'Le bon côté du déménagement, c’est de tout redécouvrir. Restos, places, tout !'),
    X('Avisei todo mundo da mudança. {1} já tem visita marcada!', 'I told everyone about the move. {1} already has visitors lined up!', 'Le avisé a todos de la mudanza. ¡{1} ya tiene visitas apuntadas!', 'Ho avvisato tutti del trasloco. {1} ha già le visite in programma!', 'J’ai prévenu tout le monde du déménagement. {1} a déjà des visites prévues !'),
  ];
  // as curiosidades de cada estado (por grupo)
  const F_UF = {
    RJ: X('O Rio tem praia, samba e o Cristo lá em cima. Que lugar!', 'Rio has beaches, samba and Christ the Redeemer up there. What a place!', 'Río tiene playa, samba y el Cristo allá arriba. ¡Qué lugar!', 'Rio ha spiagge, samba e il Cristo lassù. Che posto!', 'Rio a des plages, de la samba et le Christ là-haut. Quel endroit !'),
    SP: X('São Paulo tem comida de todo canto do mundo. Vou provar tudo.', 'São Paulo has food from every corner of the world. I’ll try it all.', 'São Paulo tiene comida de todos los rincones del mundo. Voy a probar todo.', 'San Paolo ha cibo da ogni angolo del mondo. Assaggerò tutto.', 'São Paulo a de la cuisine du monde entier. Je vais tout goûter.'),
    MG: X('Minas! Pão de queijo quentinho toda manhã.', 'Minas! Warm cheese bread every morning.', '¡Minas! Pan de queso calentito todas las mañanas.', 'Minas! Pane al formaggio caldo ogni mattina.', 'Minas ! Du pain au fromage tout chaud chaque matin.'),
    FRIO: X('No Sul o inverno é frio de verdade. Vou separar os casacos.', 'In the South winter is really cold. I’ll get the coats out.', 'En el Sur el invierno es frío de verdad. Voy a sacar los abrigos.', 'Al Sud l’inverno è freddo davvero. Tiro fuori i cappotti.', 'Dans le Sud l’hiver est vraiment froid. Je vais sortir les manteaux.'),
    BA: X('A Bahia tem acarajé, praia e a alegria do povo.', 'Bahia has acarajé, beaches and the joy of its people.', 'Bahía tiene acarajé, playa y la alegría de su gente.', 'Bahia ha l’acarajé, le spiagge e l’allegria della gente.', 'Bahia, c’est l’acarajé, les plages et la joie des gens.'),
    NE: X('O Nordeste tem as praias mais lindas e um calor gostoso o ano todo.', 'The Northeast has the most beautiful beaches and lovely warm weather all year.', 'El Nordeste tiene las playas más lindas y un calorcito rico todo el año.', 'Il Nordest ha le spiagge più belle e un bel caldo tutto l’anno.', 'Le Nordeste a les plus belles plages et une douce chaleur toute l’année.'),
    CO: X('No Centro-Oeste o calor é forte. E tem pamonha!', 'In the Midwest the heat is strong. And there’s pamonha!', 'En el Centro-Oeste el calor es fuerte. ¡Y hay pamonha!', 'Nel Centro-Ovest il caldo è forte. E c’è la pamonha!', 'Dans le Centre-Ouest il fait très chaud. Et il y a de la pamonha !'),
    N: X('No Norte tem açaí de verdade, daquele grosso. Vou me acabar!', 'Up North there’s real açaí, the thick kind. I’m going to binge!', 'En el Norte hay açaí de verdad, del espeso. ¡Me voy a dar un festín!', 'Al Nord c’è l’açaí vero, quello denso. Me ne farò una scorpacciata!', 'Dans le Nord il y a du vrai açaí, bien épais. Je vais me régaler !'),
  };
  const GRUPO_UF = { RJ: 'RJ', SP: 'SP', MG: 'MG', RS: 'FRIO', SC: 'FRIO', PR: 'FRIO', BA: 'BA', PE: 'NE', AL: 'NE', CE: 'NE', RN: 'NE', PB: 'NE', SE: 'NE', PI: 'NE', MA: 'NE', GO: 'CO', MT: 'CO', MS: 'CO', DF: 'CO', PA: 'N', AM: 'N', AP: 'N', RR: 'N', RO: 'N', AC: 'N', TO: 'N' };
  const F_CASA = [
    X('O clube já deixou uma casa pra gente lá, igualzinha a essa. Nem vou estranhar!', 'The club already has a house for us there, just like this one. It’ll feel like home!', 'El club ya nos dejó una casa allá, igualita a esta. ¡Me voy a sentir como en casa!', 'Il club ci ha già lasciato una casa lì, identica a questa. Mi sentirò a casa!', 'Le club nous a déjà réservé une maison là-bas, pareille à celle-ci. On s’y sentira comme chez nous !'),
    X('E o clube já tem casa esperando a gente. É só levar as malas.', 'And the club already has a house waiting for us. We just need to bring our bags.', 'Y el club ya tiene una casa esperándonos. Solo hay que llevar las maletas.', 'E il club ha già una casa che ci aspetta. Basta portare le valigie.', 'Et le club a déjà une maison qui nous attend. Il n’y a plus qu’à prendre les valises.'),
  ];
  // o NEGÓCIO de quem mora junto
  const F_NEG = {
    pergunta: X('E o meu negócio? Posso contratar alguém para gerenciar por aqui, ou a gente vende e abre um igual na cidade nova ({1}). O que você acha?', 'And my business? I can hire someone to run it here, or we sell it and open the same thing in the new city ({1}). What do you think?', '¿Y mi negocio? Puedo contratar a alguien para administrarlo aquí, o lo vendemos y abrimos uno igual en la ciudad nueva ({1}). ¿Qué te parece?', 'E la mia attività? Posso assumere qualcuno che la gestisca qui, oppure la vendiamo e ne apriamo una uguale nella città nuova ({1}). Che ne pensi?', 'Et mon affaire ? Je peux engager quelqu’un pour la gérer ici, ou on la vend et on en ouvre une pareille dans la nouvelle ville ({1}). Qu’en penses-tu ?'),
    gerente: X('Combinado! Vou contratar alguém de confiança e viver do lucro. Mais tempo pra gente.', 'Deal! I’ll hire someone I trust and live off the profit. More time for us.', '¡Trato hecho! Contrato a alguien de confianza y vivo de las ganancias. Más tiempo para nosotros.', 'Affare fatto! Assumo una persona di fiducia e vivo dei guadagni. Più tempo per noi.', 'Marché conclu ! J’embauche quelqu’un de confiance et je vis des bénéfices. Plus de temps pour nous.'),
    vende: X('Então vendo aqui e abro um igualzinho lá. Vou trabalhar na cidade nova!', 'Then I’ll sell it here and open the same thing there. I’ll work in the new city!', 'Entonces lo vendo aquí y abro uno igualito allá. ¡Voy a trabajar en la ciudad nueva!', 'Allora lo vendo qui e ne apro uno identico lì. Lavorerò nella città nuova!', 'Alors je la vends ici et j’en ouvre une pareille là-bas. Je vais travailler dans la nouvelle ville !'),
    volta: X('{1} de novo! Já dispensei o gerente: vou voltar a gerenciar o meu negócio.', '{1} again! I’ve let the manager go: I’m going back to running my business.', '¡{1} otra vez! Ya despedí al gerente: vuelvo a administrar mi negocio.', 'Di nuovo {1}! Ho già congedato il gestore: torno a gestire la mia attività.', '{1}, nous revoilà ! J’ai déjà remercié le gérant : je reprends la gestion de mon affaire.'),
  };
  const F_VOO = [
    X('Olha lá embaixo, tudo pequenininho!', 'Look down there, everything’s so tiny!', '¡Mira allá abajo, todo chiquitito!', 'Guarda laggiù, è tutto piccolissimo!', 'Regarde en bas, tout est minuscule !'),
    X('Segura a minha mão na decolagem?', 'Will you hold my hand during takeoff?', '¿Me das la mano en el despegue?', 'Mi tieni la mano durante il decollo?', 'Tu me tiens la main au décollage ?'),
    X('As nuvens parecem algodão.', 'The clouds look like cotton.', 'Las nubes parecen algodón.', 'Le nuvole sembrano cotone.', 'Les nuages ressemblent à du coton.'),
    X('Vou tentar dormir um pouco. Me acorda quando chegar?', 'I’ll try to get some sleep. Wake me up when we land?', 'Voy a intentar dormir un poco. ¿Me despiertas cuando lleguemos?', 'Provo a dormire un po’. Mi svegli quando arriviamo?', 'Je vais essayer de dormir un peu. Tu me réveilles à l’arrivée ?'),
  ];
  const TX = {
    tit: X('A MUDANÇA', 'THE MOVE', 'LA MUDANZA', 'IL TRASLOCO', 'LE DÉMÉNAGEMENT'),
    destino: X('{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}', '{0} · {1}'),
    casa: X('{0} oferece uma casa na cidade nova, {1}, igual à que você tem hoje: mesma qualidade e mesmo preço. Não precisa comprar outra.', '{0} is offering you a house in the new city, {1}, just like the one you have now: same quality, same price. No need to buy another one.', '{0} te ofrece una casa en la ciudad nueva, {1}, igual a la que tienes hoy: misma calidad y mismo precio. No hace falta comprar otra.', '{0} ti offre una casa nella città nuova, {1}, uguale a quella che hai oggi: stessa qualità e stesso prezzo. Non serve comprarne un’altra.', '{0} t’offre une maison dans la nouvelle ville, {1}, identique à celle que tu as aujourd’hui : même qualité, même prix. Inutile d’en acheter une autre.'),   // (8.0.29) sem artigo antes do clube nem preposição antes da cidade
    imoveis: X('Os seus imóveis na cidade de antes ({0}) continuam seus e seguem rendendo.', 'Your properties in your previous city ({0}) are still yours and keep earning.', 'Tus inmuebles en la ciudad anterior ({0}) siguen siendo tuyos y siguen rindiendo.', 'I tuoi immobili nella città di prima ({0}) restano tuoi e continuano a rendere.', 'Tes biens dans ton ancienne ville ({0}) restent à toi et continuent de rapporter.'),
    gerenteOp: X('Contratar um gerente', 'Hire a manager', 'Contratar a un gerente', 'Assumere un gestore', 'Embaucher un gérant'),
    gerenteSub: X('O negócio fica aqui ({0}) e rende; {1} vive do lucro', 'The business stays here ({0}) and earns; {1} lives off the profit', 'El negocio se queda aquí ({0}) y rinde; {1} vive de las ganancias', 'L’attività resta qui ({0}) e rende; {1} vive dei guadagni', 'L’affaire reste ici ({0}) et rapporte ; {1} vit des bénéfices'),
    vendeOp: X('Vender e abrir um igual lá', 'Sell it and open the same one there', 'Vender y abrir uno igual allá', 'Vendere e aprirne uno uguale lì', 'Vendre et en ouvrir un pareil là-bas'),
    vendeSub: X('{0} continua trabalhando, agora na cidade nova ({1})', '{0} keeps working, now in the new city ({1})', '{0} sigue trabajando, ahora en la ciudad nueva ({1})', '{0} continua a lavorare, ora nella città nuova ({1})', '{0} continue de travailler, désormais dans la nouvelle ville ({1})'),
    aero: X('Aeroporto · destino: {0}', 'Airport · destination: {0}', 'Aeropuerto · destino: {0}', 'Aeroporto · destinazione: {0}', 'Aéroport · destination : {0}'),
    placa: X('AEROPORTO', 'AIRPORT', 'AEROPUERTO', 'AEROPORTO', 'AÉROPORT'),
    decola: X('Decolando...', 'Taking off...', 'Despegando...', 'Decollo...', 'Décollage...'),
    rumo: X('Destino: {0} · {1}', 'Destination: {0} · {1}', 'Destino: {0} · {1}', 'Destinazione: {0} · {1}', 'Destination : {0} · {1}'),
    sozinho: X('Uma vida nova começa.', 'A new life begins.', 'Empieza una vida nueva.', 'Comincia una nuova vita.', 'Une nouvelle vie commence.'),
    chegou: X('Pronto: {0} agora é a sua casa. Bem-vindo!|Pronto: {0} agora é a sua casa. Bem-vinda!', 'That’s it: {0} is your home now. Welcome!|That’s it: {0} is your home now. Welcome!', 'Listo: {0} ahora es tu casa. ¡Bienvenido!|Listo: {0} ahora es tu casa. ¡Bienvenida!', 'Ecco: {0} ora è casa tua. Benvenuto!|Ecco: {0} ora è casa tua. Benvenuta!', 'Voilà : {0}, c’est chez toi maintenant. Bienvenue !|Voilà : {0}, c’est chez toi maintenant. Bienvenue !'),
  };

  // (8.0.31) GENTE DE BLOCOS para encher o aeroporto e a cabine (as proporções do boneco do jogo, fundida na malha do plano: 1
  //   chamada de desenho para todos). dir: 0 = olha para +x, 1 = -x, 2 = +z, 3 = -z. pose: 'pe', 'banco' (sentado, assento em h),
  //   'braco' (um braço para cima). mala = a cor da mala de rodinha do lado.
  const PELES = ['#f1c9a5', '#e0ac80', '#c68a5e', '#9a6440', '#6e4428', '#4a2e1c'], CABS = ['#1c1410', '#3a2416', '#6a4424', '#b08850', '#d8c080', '#8a8a8a', '#2a2a30'];
  const ROUPAS = ['#e8402f', '#2a64b8', '#f2c230', '#3fa36a', '#f4f4f0', '#e86a9a', '#7a4ab8', '#1c1c2e', '#e8742a', '#4ac0d8', '#c8a878'], CALCAS = ['#2a3a5a', '#1c1c22', '#5a4a3a', '#c8b898', '#3a5a3a', '#6a6a72'];
  function pessoa(b, x, y, z, dir, s, pose, mala) {
    let sd = (s | 0) * 7919 + 17; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const pele = PELES[Math.floor(r() * PELES.length)], cab = CABS[Math.floor(r() * CABS.length)], cam = ROUPAS[Math.floor(r() * ROUPAS.length)], cal = CALCAS[Math.floor(r() * CALCAS.length)], k = 0.9 + r() * 0.1, longo = r() < 0.45;
    const P = (w, h, d, c, lx, ly, lz) => { w *= k; h *= k; d *= k; lx *= k; lz *= k; ly *= k;
      if (dir === 0) b(w, h, d, c, x + lx, y + ly, z + lz); else if (dir === 1) b(w, h, d, c, x - lx, y + ly, z - lz); else if (dir === 2) b(d, h, w, c, x - lz, y + ly, z + lx); else b(d, h, w, c, x + lz, y + ly, z - lx); };
    if (pose === 'banco') {
      P(0.5, 0.2, 0.46, cal, 0.25, 0.45, 0); P(0.24, 0.45, 0.22, cal, 0.5, 0, -0.13); P(0.24, 0.45, 0.22, cal, 0.5, 0, 0.13);
      P(0.3, 0.58, 0.6, cam, -0.02, 0.55, 0); P(0.5, 0.56, 0.54, pele, 0, 1.13, 0); P(0.52, 0.14, 0.56, cab, -0.02, 1.63, 0); if (longo) P(0.1, 0.5, 0.54, cab, -0.26, 1.2, 0);
      P(0.16, 0.5, 0.16, cam, 0.05, 0.65, -0.39); P(0.16, 0.5, 0.16, cam, 0.05, 0.65, 0.39);
      P(0.02, 0.07, 0.07, '#1c1c22', 0.26, 1.33, -0.11); P(0.02, 0.07, 0.07, '#1c1c22', 0.26, 1.33, 0.11); P(0.02, 0.03, 0.14, '#7a3a2a', 0.26, 1.2, 0); return;   // (8.0.31) o rosto (a câmera da cabine vê de frente)
    }
    P(0.2, 0.78, 0.22, cal, 0, 0, -0.13); P(0.2, 0.78, 0.22, cal, 0, 0, 0.13); P(0.3, 0.6, 0.62, cam, 0, 0.76, 0);
    P(0.5, 0.56, 0.54, pele, 0.02, 1.36, 0); P(0.52, 0.14, 0.56, cab, 0, 1.86, 0); P(0.12, longo ? 0.6 : 0.3, 0.56, cab, -0.24, longo ? 1.3 : 1.6, 0);
    P(0.16, 0.56, 0.16, cam, 0, 0.76, -0.39); if (pose === 'braco') P(0.16, 0.6, 0.16, pele, 0.08, 1.34, 0.39); else P(0.16, 0.56, 0.16, cam, 0, 0.76, 0.39);
    P(0.02, 0.07, 0.07, '#1c1c22', 0.28, 1.56, -0.11); P(0.02, 0.07, 0.07, '#1c1c22', 0.28, 1.56, 0.11);
    if (mala) { P(0.42, 0.55, 0.24, mala, 0.05, 0, 0.64); P(0.04, 0.4, 0.04, '#2a2a2e', 0.05, 0.55, 0.64); }
  }
  // um avião parado no pátio (as mesmas peças do avião que voa, direto na malha do plano; frente em +x, ou -x com rev)
  function aviaoNaMalha(b, x0, y0, z0, cor, rev) {
    const s = rev ? -1 : 1, B = (w, h, d, c, x, y, z) => b(w, h, d, c, x0 + s * x, y0 + y, z0 + z);
    B(9, 1.3, 1.3, '#f4f4f0', 0, 0, 0); B(1.2, 1.0, 1.0, '#f4f4f0', 5.1, 0.15, 0); B(0.6, 0.6, 0.7, '#e8e8e4', 5.9, 0.3, 0); B(0.3, 0.25, 1.02, '#1c2a3a', 5.35, 0.72, 0);
    B(1.4, 1.0, 1.0, '#f4f4f0', -5.0, 0.3, 0); B(1.6, 2.3, 0.18, cor, -5.2, 1.1, 0); B(1.1, 0.12, 4.2, '#e8e8e4', -5.2, 0.85, 0);
    B(2.2, 0.16, 12, '#e0e2e6', -0.2, 0.25, 0); for (const z of [-2.8, 2.8]) { B(1.5, 0.6, 0.6, '#9aa0a8', 0.5, -0.35, z); B(0.12, 0.5, 0.5, '#2a2c30', 1.28 * 1, -0.3, z); }
    B(9.02, 0.18, 1.32, cor, 0, 0.42, 0); for (let x = -3.6; x <= 3.7; x += 0.6) B(0.22, 0.22, 1.34, '#2a3a4a', x, 0.72, 0);
    B(0.18, 0.85, 0.18, '#2a2a2e', 3.6, -0.85, 0); for (const z of [-1.1, 1.1]) B(0.2, 0.85, 0.2, '#2a2a2e', -0.4, -0.85, z);
  }
  function criar(C) {
    const { api, M, T, t } = C, S = () => api.S();
    const fmt = (k, L, neg) => t(k, L.paisNome, L.cidadeNome, neg || '');
    // ---- as falas da mudança (o que quem mora junto diz)
    function falasMudanca(de, para) {
      const out = [], mesmoPais = de && de.pais === para.pais;
      if (mesmoPais) out.push(fmt(pk(F_CIDADE), para));
      else if (para.pais === 'BR') out.push(fmt(pk(F_VOLTA_BR), para));
      else if (de && de.pais && de.pais !== 'BR') out.push(fmt(pk(F_FORA), para));   // (8.0.29) já morava fora: sem falar do Brasil
      else out.push(fmt(pk(F_PAIS), para));
      if (para.neve >= 0.04) out.push(fmt((de && de.neve >= 0.04) ? F_NEVE2 : F_NEVE, para));   // (8.0.29) "nunca vi neve" só se a cidade de antes não nevava
      else if (para.pais === 'BR') { if (!mesmoPais || de.uf !== para.uf) { const g = GRUPO_UF[para.uf]; if (g && F_UF[g]) out.push(fmt(F_UF[g], para)); } }
      else if (!mesmoPais && F_FATO[para.pais]) out.push(fmt(pk(F_FATO[para.pais]), para));   // (8.0.29) a curiosidade do país só quando muda de país
      out.push(t(pk(F_CASA)));
      return out;
    }
    // ---- A CENA DO AVIÃO (4 planos). Monta no M.set (sobre o mapa escondido) e desmonta no fim.
    function aviao(A, cor) {
      const g = new A.Geo(), b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, x, y, z);
      b(9, 1.3, 1.3, '#f4f4f0', 0, 0, 0); b(1.2, 1.0, 1.0, '#f4f4f0', 5.1, 0.15, 0); b(0.6, 0.6, 0.7, '#e8e8e4', 5.9, 0.3, 0); b(0.3, 0.25, 1.02, '#1c2a3a', 5.35, 0.72, 0);
      b(1.4, 1.0, 1.0, '#f4f4f0', -5.0, 0.3, 0); b(1.6, 2.3, 0.18, cor, -5.2, 1.1, 0); b(1.1, 0.12, 4.2, '#e8e8e4', -5.2, 0.85, 0);
      b(2.2, 0.16, 12, '#e0e2e6', -0.2, 0.25, 0); for (const z of [-2.8, 2.8]) { b(1.5, 0.6, 0.6, '#9aa0a8', 0.5, -0.35, z); b(0.12, 0.5, 0.5, '#2a2c30', 1.28, -0.3, z); }
      b(9.02, 0.18, 1.32, cor, 0, 0.42, 0); for (let x = -3.6; x <= 3.7; x += 0.6) b(0.22, 0.22, 1.34, '#2a3a4a', x, 0.72, 0);
      b(0.18, 0.5, 0.18, '#2a2a2e', 3.6, -0.5, 0); for (const z of [-1.1, 1.1]) b(0.2, 0.5, 0.2, '#2a2a2e', -0.4, -0.5, z);
      const grp = new THREE.Group(); grp.add(g.malha(A.MAT)); return grp;
    }
    function nuvens(A, n, area, y0, seed) {
      const g = new A.Geo(); let s = seed >>> 0 || 1; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area, z = (r() - 0.5) * area * 0.6, y = y0 + r() * 4, w = 4 + r() * 6; g.box(w, 1.2 + r(), 2 + r() * 2, '#f4f6fa', x, y, z); g.box(w * 0.6, 1.0, 1.6, '#ffffff', x + w * 0.15, y + 0.9, z); }
      const grp = new THREE.Group(); grp.add(g.malha(C.M.apiInt.MAT)); return grp;
    }
    async function cenaAviao(o) {
      const A = M.apiInt, OFF = C.OFF, J = S().jog, set = new THREE.Group(), cor = o.cor || '#c8202e';
      C.desmontarHud(); M.mapa.raiz.visible = false; M.mapa.grupoPai.add(set); M.set = set; M.anim = []; C.fundoCena('#9ccbee');
      try { if (window.TempoCidade) window.TempoCidade.cena({ k: 0, som: 0 }); } catch (e) { /* nada */ }   // (8.0.51) no voo não se ouve a chuva da cidade (o desmontarSet devolve o tempo normal)
      const gA = new A.Geo(), gC = new A.Geo(), gT = new A.Geo(); let g = gA; const b = (w, h, d, c, x, y, z) => g.box(w, h, d, c, OFF + x, y, z);   // (8.0.29) uma malha por plano (só a do plano da vez aparece)
      // o aeroporto: a grama, a pista (com as faixas), o pátio, o terminal envidraçado e a torre
      b(420, 0.1, 260, '#86ad6e', 60, -0.14, 0); b(240, 0.06, 10, '#3a3d44', 50, -0.08, 8); for (let x = -60; x < 170; x += 9) b(4.5, 0.01, 0.35, '#f2f2ee', x, -0.02, 8);
      b(240, 0.01, 0.2, '#f2c230', 50, -0.02, 3.2); b(240, 0.01, 0.2, '#f2c230', 50, -0.02, 12.8); b(70, 0.06, 18, '#55585f', -10, -0.08, -10);
      b(44, 7, 10, '#d8dce2', -10, 0, -24); b(42, 3, 0.12, '#6fa8d8', -10, 2.2, -18.9); b(46, 0.6, 12, '#9aa0a8', -10, 7, -24);
      for (let x = -30; x <= 10; x += 4) b(0.3, 7, 0.3, '#b8bcc4', x, 0, -18.8);
      b(2.4, 14, 2.4, '#c8ccd2', 22, 0, -26); b(5, 2.6, 5, '#6fa8d8', 22, 14, -26); b(5.6, 0.5, 5.6, '#4a4e56', 22, 16.6, -26);
      for (const x of [-26, -16, 4, 14]) { b(0.16, 4, 0.16, '#6a6e76', x, 0, -14);   /* (8.0.31: sem o poste da linha da câmera) */ b(0.8, 0.3, 0.3, '#f2f2ee', x, 4, -14); }   // os postes do pátio
      // (8.0.31) O AEROPORTO CHEIO. A fachada: a marquise, as portas de vidro, a faixa colorida com o letreiro (blocos, sem nome), o relógio;
      //   na frente, os viajantes com mala, os carrinhos de bagagem, os bancos e as lixeiras; no pátio, os aviões nas pontes de embarque,
      //   o trator com os carrinhos, o caminhão de combustível e a escada; a pista com as luzes; o hangar, a biruta, a cerca, as árvores e os
      //   morros até o horizonte
      b(44, 0.3, 4, '#c8ccd2', -10, 4.2, -17); for (const x of [-30, -20, -10, 0, 10]) b(0.25, 4.2, 0.25, '#9aa0a8', x, 0, -15.2);   // a marquise
      for (const x of [-22, -10, 2]) { b(2.6, 2.3, 0.08, '#2a4a6a', x, 0, -18.82); b(0.06, 2.3, 0.09, '#9aa0a8', x, 0, -18.8); b(2.8, 0.12, 0.1, '#9aa0a8', x, 2.3, -18.8); }   // as portas
      b(30, 1.1, 0.1, '#2a64b8', -10, 5.6, -18.86); for (let i = 0; i < 9; i++) b(0.7, 0.6, 0.05, i % 3 === 1 ? '#f2c230' : '#f4f4f0', -14 + i * 1.0, 5.85, -18.8); b(1.2, 1.2, 0.05, '#f4f4f0', 6, 5.55, -18.8); b(0.08, 0.5, 0.06, '#1c1c22', 6, 6.0, -18.77);   // a faixa, o letreiro e o relógio
      for (let i = 0; i < 6; i++) { const x = -30 + i * 6; b(1.6, 0.42, 0.5, '#3a3a40', x, 0, -17.6); b(1.6, 0.5, 0.1, '#3a3a40', x, 0.42, -17.85); }   // os bancos
      for (const x of [-27, -13, 5]) { b(0.4, 0.8, 0.4, '#3a6a3a', x, 0, -17.2); b(0.44, 0.06, 0.44, '#2a2a2e', x, 0.8, -17.2); }   // as lixeiras
      for (const [x, z] of [[-18, -16.6], [-3.6, -17.4], [8, -16.4]]) { b(1.2, 0.1, 0.6, '#9aa0a8', x, 0.3, z); for (const dx of [-0.5, 0.5]) b(0.1, 0.3, 0.1, '#2a2a2e', x + dx, 0, z); b(0.06, 0.8, 0.5, '#9aa0a8', x - 0.6, 0.4, z); b(0.6, 0.45, 0.4, ['#c8202e', '#2a64b8', '#3a3a40'][Math.abs(x) % 3], x + 0.1, 0.4, z); }   // os carrinhos com as malas
      let sp = 3; const rp = () => (sp = (sp * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) { const x = -32 + rp() * 44, z = -18.2 + rp() * 6.5; if (x > -12 && x < 0 && z > -17.5) continue; if (x > -11.5 && x < -5.5) continue; if ([-27, -13, 5].some((lx) => Math.abs(x - lx) < 0.8) && Math.abs(z + 17.2) < 0.8) continue; { const mb = ((x + 30) % 6 + 6) % 6; if (z < -17.0 && x > -31 && x < 1 && Math.min(mb, 6 - mb) < 1.1) continue; }   /* (8.0.54) ninguém dentro das lixeiras verdes nem dos bancos da fachada */ pessoa(b, x, 0, z, Math.floor(rp() * 4), 300 + i, rp() < 0.2 ? 'braco' : 'pe', rp() < 0.6 ? ROUPAS[Math.floor(rp() * ROUPAS.length)] : null); }   // os viajantes (fora dos dois e da linha da câmera)
      aviaoNaMalha(b, -34, 0.85, -6, '#2a64b8', false); aviaoNaMalha(b, 46, 0.85, -6, '#3fa36a', true);   // os aviões nas pontes de embarque
      b(1.6, 2.2, 7, '#c8ccd2', -30, 1.2, -14.6); b(1.6, 2.2, 1.6, '#c8ccd2', -30, 1.2, -10.4); b(0.4, 1.2, 0.4, '#6a6e76', -30, 0, -11);   // a ponte de embarque
      b(2.4, 1.0, 1.4, '#f2c230', -22, 0.2, -2.5); b(1.0, 0.8, 1.2, '#1c2a3a', -22.6, 1.2, -2.5); for (let i = 0; i < 3; i++) { b(2.0, 0.8, 1.2, '#c9ced4', -19 + i * 2.4, 0.3, -2.5); b(1.6, 0.4, 0.9, ['#c8202e', '#2a64b8', '#3a3a40'][i], -19 + i * 2.4, 1.1, -2.5); }   // o trator com os carrinhos de bagagem
      b(6, 2.2, 2.2, '#f4f4f0', -42, 0.4, -14); b(2, 1.8, 2.1, '#c8202e', -38.2, 0.4, -14); for (const dx of [-2, 1.6]) for (const dz of [-1, 1]) b(0.8, 0.8, 0.3, '#1c1c22', -42 + dx, 0, -14 + dz);   // o caminhão de combustível
      for (let i = 0; i < 6; i++) b(1.2, 0.25, 0.6, '#f4f4f0', -37.2 - i * 0.2, i * 0.32, -4.0); b(2.4, 0.6, 1.4, '#e8742a', -38, 0, -4.0);   // a escada
      for (const [x, z] of [[-24, -4.6], [-20, -4.6], [-40, -1]]) { b(0.3, 0.05, 0.3, '#f08a2a', x, 0, z); b(0.16, 0.45, 0.16, '#f08a2a', x, 0.05, z); }   // os cones
      for (let x = -60; x < 170; x += 8) for (const z of [2.8, 13.2]) b(0.2, 0.3, 0.2, '#f4f0c8', x, 0, z);   // as luzes da pista
      b(30, 12, 20, '#b8bcc4', 66, 0, -34); b(30.4, 1.4, 20.4, '#8a9098', 66, 12, -34); b(22, 10, 0.1, '#6a7078', 66, 0, -23.95);   // o hangar
      b(0.12, 5, 0.12, '#c9ced4', 36, 0, 18); for (let i = 0; i < 4; i++) b(0.5, 0.4, 0.4, i % 2 ? '#f4f4f0' : '#e8742a', 36.3 + i * 0.45, 4.6 - i * 0.05, 18);   // a biruta
      for (let x = -80; x < 180; x += 3) b(0.08, 2.2, 0.08, '#8a9098', x, 0, 24); b(260, 0.06, 0.06, '#8a9098', 50, 2.1, 24);   // a cerca
      for (let i = 0; i < 40; i++) { const x = -90 + rp() * 280, z = rp() < 0.5 ? 30 + rp() * 40 : -45 - rp() * 40; b(2.4, 3, 2.4, '#3f7a3a', x, 0, z); b(1.4, 1.2, 1.4, '#4f8a4a', x, 3, z); }   // as árvores em volta
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, R = 230 + rp() * 40, x = 60 + Math.cos(a) * R, z = Math.sin(a) * R, w = 50 + rp() * 40, h = 14 + rp() * 22; b(w, h, w * 0.7, i % 2 ? '#5a8a5a' : '#6a9a62', x, -1, z); b(w * 0.6, h * 0.4, w * 0.4, i % 2 ? '#6a9a62' : '#7aaa72', x, h - 1, z); }   // os morros do horizonte
      for (let i = 0; i < 14; i++) b(5 + rp() * 4, 10 + rp() * 30, 6, ['#a8b4c0', '#c8ccd2', '#8a9aac'][i % 3], -120 + i * 9, -0.2, -150);   // a cidade lá longe
      b(700, 0.1, 700, '#7aa262', 60, -0.3, 0);   // o chão até a névoa
      // a cabine (outro canto do set): o chão, as poltronas, a parede das janelas (com os vãos) e o teto
      // (a cabine fica no chão, mas LONGE de tudo (fora da grama do aeroporto e da cidadezinha): pela janela só o céu e as nuvens lá embaixo.
      //  Não dá para subir: a altura do jogador é refeita pelo chão a cada quadro)
      // (8.0.31) A CABINE CHEIA: 9 fileiras dos dois lados do corredor (com gente), os bagageiros, as telinhas no encosto, as luzes de leitura,
      //   o aviso de cinto aceso, o carpete do corredor e o carrinho do serviço de bordo; janelas dos dois lados (as nuvens passam lá fora)
      g = gC; const CX = 620, CZ = 620, HY = 0, X0 = -9, X1 = 4; const LC = X1 - X0, MC = (X0 + X1) / 2;
      b(LC, 0.1, 4.6, '#4a5060', CX + MC, HY - 0.1, CZ + 0.3); b(LC, 0.1, 4.6, '#e8e8ec', CX + MC, HY + 2.3, CZ + 0.3); b(LC, 0.012, 0.7, '#6a3a4a', CX + MC, HY, CZ + 0.78);   // o chão, o teto e o carpete
      b(LC, 0.95, 0.12, '#e8e8ec', CX + MC, HY, CZ - 1.3); b(LC, 0.75, 0.12, '#e8e8ec', CX + MC, HY + 1.55, CZ - 1.3); b(LC, 0.95, 0.12, '#e8e8ec', CX + MC, HY, CZ + 2.6); b(LC, 0.75, 0.12, '#e8e8ec', CX + MC, HY + 1.55, CZ + 2.6);
      for (let x = X0 + 0.6; x <= X1 - 0.6; x += 1.0) { b(0.62, 0.6, 0.12, '#e8e8ec', CX + x + 0.5, HY + 0.95, CZ - 1.3); b(0.62, 0.6, 0.12, '#e8e8ec', CX + x + 0.5, HY + 0.95, CZ + 2.6); }   // os montantes entre as janelas
      for (const sx of [X0, X1]) b(0.12, 2.4, 4.6, '#dcdce2', CX + sx, HY, CZ + 0.3);
      for (const [z0, z1] of [[-1.24, 0.32], [1.24, 2.54]]) { b(LC, 0.42, z1 - z0, '#c8ccd4', CX + MC, HY + 1.85, CZ + (z0 + z1) / 2); for (let x = X0 + 1; x < X1; x += 2) b(0.03, 0.4, z1 - z0 + 0.02, '#9aa0a8', CX + x, HY + 1.86, CZ + (z0 + z1) / 2); }   // os bagageiros
      for (let x = X0 + 0.6; x < X1; x += 1.0) { b(0.08, 0.02, 0.08, '#fff6c8', CX + x, HY + 1.83, CZ + 0.4); b(0.08, 0.02, 0.08, '#fff6c8', CX + x, HY + 1.83, CZ + 1.15); }   // as luzes de leitura
      let sk = 11; const rk = () => (sk = (sk * 16807) % 2147483647) / 2147483647; const lugares = [];   // (8.0.54) as poltronas que vão ter gente
      for (let dx = X1 - 1.4; dx > X0 + 0.4; dx -= 1.0) for (const dz of [-0.75, 0.05, 1.45, 2.15]) {
        if (dx > -1.9 && dx < 1.9) continue;   // (a fileira do meio sai: a câmera fica ali)
        const nosso = Math.abs(dx + 2.4) < 0.2 && dz < 0.5;
        b(0.6, 0.48, 0.6, '#2a4a8a', CX + dx, HY, CZ + dz); b(0.12, 0.8, 0.6, '#2a4a8a', CX + dx - 0.34, HY + 0.4, CZ + dz); b(0.14, 0.18, 0.62, '#f4f4f0', CX + dx - 0.34, HY + 1.12, CZ + dz);   // a poltrona e a capinha do encosto
        b(0.02, 0.2, 0.3, '#2a3a5a', CX + dx - 0.42, HY + 0.85, CZ + dz); b(0.01, 0.15, 0.24, '#4ac0d8', CX + dx - 0.425, HY + 0.87, CZ + dz);   // a telinha no encosto
        if (!nosso && rk() < 0.8 && dx < 0) lugares.push([dx, dz]);   // (8.0.54, pedido do Herick: "NPCs genéricos que nem estão com qualidade") os passageiros de blocos saem: cada poltrona ocupada ganha um NPC de verdade (sentado mais abaixo). A fileira de trás da câmera fica vazia: ninguém a vê
      }
      b(0.6, 1.0, 0.4, '#c9ced4', CX - 5.6, HY, CZ + 0.8); b(0.62, 0.06, 0.42, '#9aa0a8', CX - 5.6, HY + 1.0, CZ + 0.8); for (let i = 0; i < 4; i++) b(0.06, 0.2, 0.06, ['#c8202e', '#3fa36a', '#f2c230', '#2a64b8'][i], CX - 5.8 + i * 0.13, HY + 1.06, CZ + 0.75);   // o carrinho do serviço de bordo
      b(0.3, 0.14, 0.05, '#1c1c22', CX + 2.8, HY + 2.05, CZ + 0.4);
      // a cidadezinha lá embaixo (outro canto): quadras, ruas, casinhas, a igreja, o lago e as árvores
      g = gT; const TX0 = -420, TZ0 = 560; b(700, 0.1, 700, '#8fb070', TX0, -0.1, TZ0);   // (longe do aeroporto: lá de cima ele não aparece)
      { let s = 77; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, CAS = ['#e8d8b8', '#d8a080', '#c8c0d8', '#f0e0a0', '#b8c4cc', '#e0b090'];
        for (let i = -6; i <= 6; i++) { b(200, 0.02, 1.6, '#6a6a70', TX0, -0.04, TZ0 + i * 12); b(1.6, 0.02, 200, '#6a6a70', TX0 + i * 12, -0.04, TZ0); }
        for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) { if (r() < 0.12) { b(5, 1.6, 5, '#3f7a3a', TX0 + i * 12 + 6, 0, TZ0 + j * 12 + 6); continue; } for (let q = 0; q < 4; q++) { const hx = TX0 + i * 12 + 3 + (q % 2) * 5.5, hz = TZ0 + j * 12 + 3 + Math.floor(q / 2) * 5.5, hh = 2 + r() * 2.5; b(3.2, hh, 3.2, CAS[Math.floor(r() * CAS.length)], hx, 0, hz); b(3.4, 0.6, 3.4, '#a8452a', hx, hh, hz); }   /* (8.0.29) o telhado na altura de cada casa */ }
        b(4, 9, 4, '#f4f0e8', TX0 + 6, 0, TZ0 + 6); b(1.6, 5, 1.6, '#f4f0e8', TX0 + 6, 9, TZ0 + 6); b(26, 0.12, 18, '#3a7ac8', TX0 - 50, -0.05, TZ0 + 40);
        // (8.0.31) em volta: a colcha de plantações, o rio fazendo curva, a estrada com os carros, as matas, a outra cidade e os morros
        const CPL = ['#7aa84f', '#9ab85a', '#c9b858', '#6a9a42', '#b8c868', '#d8c070', '#8ab05c', '#a8784a'];
        for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { if (Math.abs(i) < 4 && Math.abs(j) < 4) continue; const x = OFF + TX0 + i * 26, z = TZ0 + j * 26; g.quad([x - 12.5, 0.012, z - 12.5], [x + 12.5, 0.012, z - 12.5], [x + 12.5, 0.012, z + 12.5], [x - 12.5, 0.012, z + 12.5], CPL[Math.floor(r() * CPL.length)], [0, 1, 0]); if (r() < 0.25) g.quad([x - 12.5, 0.02, z + 12], [x + 12.5, 0.02, z + 12], [x + 12.5, 0.02, z + 12.6], [x - 12.5, 0.02, z + 12.6], '#5a8a3a', [0, 1, 0]); }   // (só o topo: lá de cima o lado não aparece)
        for (let i = 0; i < 40; i++) { const t = i / 39, x = TX0 - 240 + t * 480, z = TZ0 - 70 + Math.sin(t * 7) * 40; b(14, 0.08, 7, '#3a7ac8', x, -0.03, z); }   // o rio
        b(480, 0.08, 4, '#55585f', TX0, -0.02, TZ0 + 90); for (let x = -230; x < 230; x += 10) b(4, 0.01, 0.3, '#f2f2ee', TX0 + x, 0.07, TZ0 + 90);   // a estrada
        for (let i = 0; i < 18; i++) b(2.2, 1.0, 1.2, CAS[i % CAS.length], TX0 - 220 + r() * 440, 0, TZ0 + 89 + (r() < 0.5 ? -1 : 1));   // os carros
        for (let i = 0; i < 30; i++) { const x = TX0 + (r() - 0.5) * 460, z = TZ0 + (r() - 0.5) * 460; if (Math.abs(x - TX0) < 100 && Math.abs(z - TZ0) < 100) continue; for (let k = 0; k < 4; k++) b(5 + r() * 3, 3 + r() * 2, 5 + r() * 3, k % 2 ? '#3f7a3a' : '#2f6a32', x + (r() - 0.5) * 14, 0, z + (r() - 0.5) * 14); }   // as matas
        for (let i = 0; i < 40; i++) { const hx = TX0 + 180 + (r() - 0.5) * 60, hz = TZ0 - 140 + (r() - 0.5) * 60, hh = 2 + r() * 6; b(4, hh, 4, CAS[i % CAS.length], hx, 0, hz); }   // a outra cidade
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, R = 230 + r() * 30, w = 60 + r() * 40, h = 12 + r() * 16; const mx = TX0 + Math.cos(a) * R, mz = TZ0 + Math.sin(a) * R; for (let k = 0; k < 4; k++) b(w * (1 - k * 0.22), h * 0.3, w * 0.7 * (1 - k * 0.22), ['#5a7a5a', '#6a8a62', '#7a9a6a', '#8aa878'][k], mx, -1 + k * h * 0.28, mz); }   // os morros (em degraus, como os outros morros do jogo)
        b(1400, 0.1, 1400, '#7a9a5a', TX0, -0.4, TZ0); }
      const mA = gA.malha(A.MAT), mC = gC.malha(A.MAT), mT = gT.malha(A.MAT); set.add(mA); set.add(mC); set.add(mT);
      { const gL = new A.Geo(); gL.box(X1 - X0, 0.02, 0.92, '#f2f0e6', OFF + CX + (X0 + X1) / 2, HY + 2.27, CZ + 0.78); gL.box(0.22, 0.08, 0.02, '#ffd860', OFF + CX + 2.8, HY + 2.08, CZ + 0.43); gL.box(0.22, 0.08, 0.02, '#ffd860', OFF + CX - 3.6, HY + 2.08, CZ + 0.43); const mL = new THREE.Mesh(gL.malha(null).geometry, new THREE.MeshBasicMaterial({ vertexColors: true })); set.add(mL); mC.add(mL); mL.position.set(0, 0, 0); }   // (8.0.31) o aviso de cinto aceso (acompanha o visible da cabine)
      const plano = (n) => { mA.visible = n <= 1; mC.visible = n === 2; mT.visible = n === 3; nv.visible = n === 3; nvJ.visible = n === 2; };   // (8.0.29) só o plano da vez é desenhado
      const av = aviao(A, cor), nv = nuvens(A, 46, 300, 26, 5), nvJ = nuvens(A, 14, 60, -6, 9); set.add(av); set.add(nv); set.add(nvJ);
      av.position.set(OFF + 26, 0.85, -9); av.rotation.y = Math.PI; nv.position.set(OFF + TX0, 0, TZ0); nvJ.position.set(OFF + CX, HY, CZ - 40);
      let fase = 0, x = 0, v = 0, alt = 0, ang = 0; plano(0);
      M.anim.push({ fn: (dt) => {
        if (fase === 1) { v = Math.min(36, v + dt * 9); x += v * dt; if (x > 70) { ang = Math.min(0.24, ang + dt * 0.25); alt += v * Math.sin(ang) * dt; } av.position.set(OFF - 40 + x, 0.85 + alt, 8); av.rotation.set(0, 0, ang); }
        else if (fase === 2) nvJ.position.x -= dt * 9;
        else if (fase === 3) { x += dt * 14; av.position.set(OFF + TX0 - 70 + x, 46, TZ0 - 10); av.rotation.set(0, 0, 0.03); nv.position.x = OFF + TX0 - x * 0.12; }
      } });
      // 1) o aeroporto: o jogador (e quem vai junto) na frente do terminal, o avião no pátio
      const par = o.par ? C.criarPar(o.par) : null; if (par) M.temp.push(par);
      C.esconderJog(false); C.emPe(J, OFF - 9, -15.8, -Math.PI / 2); if (par) C.emPe(par, OFF - 10.6, -15.4, -Math.PI / 2 + 0.3);   // (8.0.31: do outro lado: não tapa mais o jogador)
      api.camCena({ px: OFF - 4.6, py: 2.0, pz: -10.6, tx: OFF - 10.5, ty: 1.9, tz: -18.5 });   // (8.0.31: mais perto dos dois, com o movimento do terminal atrás)
      try { const fa = api.criarNPCFixo(api.apFixa(731, 'F'), true, 1, ['#2a3a6a', '#2a3a6a', '#f4f4f0', '#1c1c22']); M.temp.push(fa); C.emPe(fa, OFF + CX - 5.0, CZ + 0.8, Math.PI); } catch (e) { /* sem a comissária */ }   // (8.0.31) a comissária no corredor, atrás do carrinho
      // (8.0.54) OS PASSAGEIROS DE VERDADE: o mesmo boneco dos NPCs da cidade (C.figurante), sentados na poltrona (C.sentarEm, h 0,48 como o
      //   jogador), de frente para o corredor da frente (yaw 0). Na viagem da delegação (o.agasalho = as cores do clube) são os companheiros
      //   de agasalho, como no ônibus; na mudança, gente comum com roupa variada. Um mexe no celular, o resto com as mãos no colo.
      //   Desempenho: cerca de 20 bonecos, só no plano da janela (nos outros planos a cabine fica longe da câmera e fora do quadro)
      if (C.figurante) { const ag = o.agasalho, RP = [['#5f6f7a', '#2a3a4a', '#f2f2ee', '#3a3a40'], ['#a83a3a', '#2a2a2e', '#f2f2ee', '#3a3a40'], ['#3a6a9a', '#3a3a42', '#f4f4ec', '#2a2a2e'], ['#d8c8a8', '#4a4038', '#f2f2ee', '#3a3a40'], ['#4a7a4a', '#2a3a4a', '#f2f2ee', '#3a3a40'], ['#e8e2d6', '#5a4a3a', '#f4f4ec', '#2a2a2e'], ['#7a4a8a', '#2a2a32', '#f2f2ee', '#3a3a40']];
        const sent = []; let tc = 0;
        M.anim.push({ fn: (dt) => { if (tc > 0.4) return; tc += dt; if (tc > 0.4) for (const F of sent) { F.poseFn = null; F.tQuieto = 1; } } });   // (8.0.54) DESEMPENHO: a pose do colo/celular roda uns quadros e o boneco vira UMA malha nessa pose (o congelar do cidade.js: tQuieto já passou do tempo, então congela no quadro seguinte, antes de a pose padrão mexer nos braços). De ~280 chamadas de desenho para perto das 40
        lugares.forEach(([dx, dz], i) => { try { const fem = !ag && (i * 7 + 3) % 5 < 2, cor = ag ? (i % 2 ? [ag[1], '#2a2a2e', ag[0], '#3a3a40'] : [ag[0], '#2a2a2e', ag[1], '#3a3a40']) : RP[(i * 3) % RP.length];
          const F = C.figurante(ag ? 760 + i : 520 + i * 3, fem, cor); C.sentarEm(F, OFF + CX + dx - 0.05, CZ + dz, 0.48, 0); F.poseFn = i % 5 === 2 && C.poseCelular ? C.poseCelular : C.poseColo || F.poseFn; sent.push(F); } catch (e) { /* um a menos */ } }); }
      const sentarCabine = () => { C.esconderJog(false); C.sentarEm(J, OFF + CX - 2.4, CZ - 0.75, 0.48, 0); if (par) C.sentarEm(par, OFF + CX - 2.4, CZ + 0.05, 0.48, 0); };
      if (!o.curta) {                                                    // (8.0.46) a viagem da delegação (metropole.js) usa a versão curta: só a decolagem e a cabine
      C.legenda(t(TX.aero, o.para.cidadeNome) + (par && o.falaVoo ? '\n' + o.par.nome + ': ' + T(F_VOO[1]) : ''));
      await api.preto(false, 400); await api.esperar(3200); await api.preto(true, 300);
      }
      // 2) a decolagem na pista (a câmera acompanha de lado)
      sentarCabine(); plano(1);   // (8.0.29) já sentados na cabine, longe (o cidade.js refaz o visible de quem está em S.meus a cada quadro: esconder não adianta)
      av.rotation.y = 0; fase = 1; x = 0; v = 6; alt = 0; ang = 0;
      api.camCena(() => ({ px: av.position.x - 10, py: av.position.y + 3.5, pz: 30, tx: av.position.x + 2, ty: av.position.y + 0.8, tz: 8 }));
      C.legenda(T(TX.decola)); await api.preto(false, 300); await api.esperar(o.curta ? 3400 : 4400); await api.preto(true, 300);
      // 3) a janela: sentados, as nuvens passando lá fora
      fase = 2; av.visible = false; plano(2); sentarCabine();
      api.camCena({ px: OFF + CX + 1.4, py: HY + 1.86, pz: CZ + 0.8, tx: OFF + CX - 5.5, ty: HY + 0.95, tz: CZ + 0.4 }); C.fundoCena('#8ec2ee');   // (8.0.54) a câmera sobe para perto do teto e olha o corredor inteiro: as cabeças das fileiras aparecem por cima dos encostos, não só a primeira; (8.0.31: um passo para trás: a cabine cheia, o corredor e a comissária); (os dois sentados de frente, a janela atrás)   (8.1.4: este comando estava dentro do comentário)
      C.legenda(o.legVoo || (t(TX.rumo, o.para.cidadeNome, o.para.paisNome) + '\n' + (par ? o.par.nome + ': ' + T(pk([F_VOO[0], F_VOO[2], F_VOO[3]])) : T(TX.sozinho))));   // (8.0.46) legVoo: a legenda de quem chama
      await api.preto(false, 300); await api.esperar(o.curta ? 3400 : 4400); await api.preto(true, 300);
      if (o.curta) { api.camCena(null); C.legenda(''); C.desmontarSet(); return; }
      // 4) lá no alto, em cima de uma cidadezinha qualquer
      fase = 3; x = 0; av.visible = true; plano(3);   // (os dois continuam sentados na cabine, que não aparece neste plano)
      api.camCena(() => ({ px: av.position.x - 16, py: 54, pz: av.position.z + 22, tx: av.position.x + 4, ty: 40, tz: av.position.z }));
      C.fundoCena('#a8d4f4'); C.legenda(t(TX.rumo, o.para.cidadeNome, o.para.paisNome));
      await api.preto(false, 300); await api.esperar(4000); await api.preto(true, 350);
      api.camCena(null); C.legenda(''); C.desmontarSet();
    }
    // ---- O NEGÓCIO de quem mora junto: gerente (fica) ou vender e abrir um igual lá (vem junto)
    async function negocio(o, im) {
      const q = fmt(F_NEG.pergunta, o.para);
      const r = await C.card({ tit: o.par.nome, txt: q, ops: [{ t: T(TX.gerenteOp), sub: t(TX.gerenteSub, o.de.cidadeNome, o.par.nome), pri: true }, { t: T(TX.vendeOp), sub: t(TX.vendeSub, o.par.nome, o.para.cidadeNome) }] });
      if (r === 1) { im.cidade = null; im.gerente = false; await C.card({ tit: o.par.nome, txt: fmt(F_NEG.vende, o.para) }); }
      else { im.cidade = o.deK; im.gerente = true; await C.card({ tit: o.par.nome, txt: t(F_NEG.gerente) }); }
    }
    // ---- A MUDANÇA (o = { de, para: { pais, cidade, uf, neve }, deK, paraK, par, clube, cor, imoveis })
    async function mudar(o) {
      const m = C.mt(), L = (x) => Object.assign({}, x, { cidadeNome: x && x.cidade ? T(x.cidade) : '', paisNome: x ? C.nomePais(x.pais) : '' });
      o.de = L(o.de || { pais: 'BR', cidade: '' }); o.para = L(o.para);
      // a casa: o clube oferece uma igual (nada muda no metro.casa)
      await C.card({ tit: T(TX.tit), txt: t(TX.destino, o.clube, o.para.cidadeNome + ' · ' + o.para.paisNome) + '\n\n' + t(TX.casa, o.clube, o.para.cidadeNome), img: C.bandeiraURL(o.para.pais) });
      // quem mora junto fala
      if (o.par) for (const f of falasMudanca(o.de, o.para)) await C.card({ tit: o.par.nome, txt: f });
      // os imóveis: o negócio de quem mora junto (a pergunta); os outros ficam na cidade antiga, rendendo
      let ficaram = 0;
      for (const im of m.imoveis || []) {
        if (im.cidade && C.cidadeK(im.cidade) === o.deK) im.cidade = null;   // (8.0.29) save antigo: a chave do clube de uma cidade que é esta mesma
        if (im.cidade) continue;                                         // (já é de outra cidade)
        if (o.par && im.par === o.par.id) { await negocio(o, im); continue; }
        im.cidade = o.deK; if (im.par) im.gerente = true; ficaram++;
      }
      if (ficaram && o.de.cidadeNome) await C.avisoCard(t(TX.imoveis, o.de.cidadeNome), T(TX.tit));
      // a viagem
      try { await cenaAviao(Object.assign({ falaVoo: true }, o)); } catch (e) { console.warn('[Mudança] avião:', e); try { C.desmontarSet(); } catch (er) { /* nada */ } }
      // voltou para uma cidade onde ficou um negócio com gerente: ele volta a ser daqui (e quem mora junto volta a gerenciar)
      for (const im of m.imoveis || []) {
        if (!im.cidade || C.cidadeK(im.cidade) !== o.paraK) continue;
        im.cidade = null;
        if (im.gerente && o.par && im.par === o.par.id) { im.gerente = false; await C.card({ tit: o.par.nome, txt: fmt(F_NEG.volta, o.para) }); }
        else im.gerente = false;
      }
      await C.avisoCard(t(TX.chegou, o.para.cidadeNome), T(TX.tit));
    }
    return { mudar, falasMudanca, cenaAviao, _F: { F_PAIS, F_FORA, F_NEVE2, F_FATO, F_CIDADE, F_UF, F_CASA, F_NEG, F_VOO, F_VOLTA_BR, F_NEVE } };
  }
  window.FutebolJS.registrarFase({ id: 'mudanca', nome: 'Mudança', nucleoMinimo: '7.1', iniciar: async () => {}, criar });
})();
