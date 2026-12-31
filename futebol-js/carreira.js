/* =====================================================================
   FUTEBOL JS · carreira.js · (8.0.59) O MODO CARREIRA (arquivo SEPARADO, como metropole.js)
   ---------------------------------------------------------------------
   Pedido do Herick: um modo novo, sem a história da escola e sem andar pela cidadezinha. O jogador começa com 17 anos (a altura e a
   barba de adulto), num time de várzea, e sobe até o profissional pelo mesmo caminho da história (torneio do sintético, futsal, várzea,
   peneira, Brasileirão B morando no apartamento e, na Série A, a casa da cidade grande).
   COMO FUNCIONA
     · O menu (jogo.js) tem "Modo carreira": o criador salva historia.cidade.modoCarreira = { etapa } e abre a fase da cidade com
       { carreira: 'inicio' }. A cidade (cidade.js) baixa este arquivo só nos saves do modo e chama criar(apiCarreira()).
     · A CIDADEZINHA RODA POR BAIXO (rotinas, lojas, relógio, corações, convites). Com o MAPA na tela ele fica parado (S.travaPasso) e a cidade não é desenhada. (9.6.0, pedido do
       Herick: "deixe eu poder andar para interagir com as coisas normalmente") O mapa é o jeito rápido de chegar: tocar em Ir leva até lá (30 minutos) e, fora do mapa, ele ANDA na rua como no
       modo história. O celular (Mapa) e a tecla M voltam para o mapa (9.6.6: o botão do canto saiu, pedido do Herick). O mapa abre sozinho ao carregar o save, ao sair do apartamento e depois de uma cena que o fechou.
     · O MAPA: uma FOTO da própria cidadezinha (renderizada de cima, em ângulo, numa câmera ortográfica, com o céu, a luz e a chuva da
       hora) com os pinos no estilo da cidade grande (o 1º toque mostra o nome e o horário, o 2º vai). A foto é refeita quando o
       mapa abre depois de mais de 1 hora de jogo ou de um pulo de tempo. Arrastar move, pinça e rodinha dão zoom.
     · OS LUGARES: as portas da cidade usam o próprio alvo da porta (aberta, ele já entra; fechada, fica na calçada); a casa é o prédio (o apartamento do fase2.js); os que não têm porta (o lago,
       a praça, os campos, a chácara, o terreiro, o mirante, o campinho) deixam ele na entrada, andando. Quem está na rua tem pino próprio: tocar vai até a pessoa e já faz a ação.
     · OS ENCONTROS: a MISSÃO da cidade (S.missao + S.marca, que os NPCs já marcam quando chamam para uma cena dos corações) vira um pino
       "Missão" no mapa; tocar leva até lá e a cena especial roda na rua de verdade.
     · O DIA: o relógio anda com o mapa aberto (é a cidade que anda); o botão do relógio espera até a hora escolhida (mapaIlha.js, esperar: não existe mais o "Esperar 30 min" na rua); "Avançar para o próximo dia" vai para casa e dorme (as mesmas
       contas da cama do fase2.js: o sono, a hora de acordar, a sujeira); no Brasileirão B, "Ir para o dia do jogo" usa o pulo do
       serieb.js (dados.puloB), com o anúncio opcional.
     · O COMEÇO (etapa): 'inicio' → o Seu Damião no campo de várzea (a posição) e o treino no motor (Historia.treino com o mestre: as
       mesmas aulas do João, nas palavras dele, no campinho 'varzeaTreino') → 'partida' → a partida-treino 7 x 7 sem torcida num estádio
       da Série B ('serieBTreino') → 'joao' → o João reencontra o jogador na saída da várzea (joao.js: conviteCarreira) e já inscreveu
       no torneio do sintético (torneios.js) → 'mapa'.
     · (8.14.1, pedido do Herick) O GUIA (guiaCarreira.js, S.carreira.guia): a sugestão do que fazer em seguida pisca no mapa e mora na faixa de baixo; cada lugar diz o que
       dá para fazer nele. Comer, tomar banho e arrumar emprego não são missão aqui, e o +1 dia não deixa ele desmaiar de fome (diaNovo também limpa a missão de ontem).
     · (8.1.2, pedido do Herick) As entregas da pizzaria soltam o direcional (é a rua de verdade, de bicicleta). TODA GENTE: as casas de quem ele já conhece e quem
       está na rua longe dos pinos fixos ganham pino próprio (tipos 'moradia' e 'gente'), que acompanha quem anda; tocar vai até lá e já
       faz a ação. A praça e o sintético listam o que dá para fazer. O treino do seu Nonato fica na várzea, dia sim, dia não.
     · Morando na cidade grande (Série A), quem manda é o metropole.js; no dia de visita à cidadezinha, o mapa daqui volta.
   O cidade.js chama: criar(api) · tick(dt) · abrirDeInicio(args) · limpar().
   Salva em historia.cidade.modoCarreira = { etapa, v, onde (a chave do último lugar), dica (o aviso do mapa já foi visto), guia (guiaCarreira.js) }.
   DESEMPENHO: com o mapa na tela, a cidade não é desenhada (grupoCidade invisível); a foto é uma renderização só (1280 x ~760) lida
   uma vez para um canvas; os pinos são botões; nada roda por quadro além de uma checagem leve (a HUD repinta 2 vezes por segundo).
   - (8.5.2) os cinco lugares do bairro têm porta, e a chácara, o terreiro, o mirante e o campinho são pontos fixos; a foto vai até a cerca, sem o horizonte.
   - (8.4.22) no mapa do modo carreira: o Estúdio da Violeta, a Botão e Linha e as casas dos irmãos e do Breno.
   - (8.6.0) as quatro casas dos moradores do bairro, e os dez moradores entre quem está na rua (o npcMotor.js cria o boneco deles com o mapa aberto).
   - (8.7.0, pedido do Herick) O MAPA É A ILHA FLUTUANTE (mapaIlha.js): a foto da cidade só volta se o arquivo não baixar. O primeiro toque mostra o lugar num cartão com o estado e o
     botão Ir; toda ida gasta 30 minutos (minutosAte) e ele anda pela ilha enquanto o relógio passa (andarNaIlha). Jogo, missão, encontro e evento aparecem no pino e na lista "Hoje".
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pk = (l) => l[Math.floor(Math.random() * l.length)];

  // ------------------------------------------------------------------ os textos (pt, en, es, it, fr; "masculino|feminino" quando muda)
  const TX = {
    time: X('Time', 'Team', 'Equipo', 'Squadra', 'Équipe'),
    mapa: X('Cidadezinha', 'Hometown', 'Pueblo', 'Paesino', 'Petite ville'),
    ir: X('Ir', 'Go', 'Ir', 'Vai', 'Y aller'), cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'), ok: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
    irQ: X('Ir para: {0}', 'Go to: {0}', 'Ir a: {0}', 'Vai a: {0}', 'Aller à : {0}'),
    aPe: X('A pé: {0} min.', 'On foot: {0} min.', 'A pie: {0} min.', 'A piedi: {0} min.', 'À pied : {0} min.'),
    aqui: X('Você está aqui', 'You are here', 'Estás aquí', 'Sei qui', 'Tu es ici'),
    aberto: X('Aberto', 'Open', 'Abierto', 'Aperto', 'Ouvert'),
    nada: X('Não tem nada acontecendo aqui agora.', 'Nothing is going on here right now.', 'No pasa nada aquí ahora.', 'Qui non succede niente adesso.', 'Il ne se passe rien ici pour l’instant.'),
    ninguem: X('Ainda não tem ninguém lá. Quer ir e esperar?', 'There’s nobody there yet. Go and wait?', 'Todavía no hay nadie allí. ¿Quieres ir y esperar?', 'Non c’è ancora nessuno. Vuoi andare ad aspettare?', 'Il n’y a encore personne. Tu veux y aller et attendre ?'),
    irEsperar: X('Ir e esperar', 'Go and wait', 'Ir y esperar', 'Vai e aspetta', 'Y aller et attendre'),
    missao: X('Missão', 'Mission', 'Misión', 'Missione', 'Mission'),
    semMissao: X('Nenhuma missão por enquanto.', 'No mission for now.', 'Ninguna misión por ahora.', 'Nessuna missione per ora.', 'Aucune mission pour l’instant.'),
    zMais: X('Aproximar', 'Zoom in', 'Acercar', 'Ingrandisci', 'Zoomer'), zMenos: X('Afastar', 'Zoom out', 'Alejar', 'Rimpicciolisci', 'Dézoomer'),
    pausa: X('Pausa', 'Pause', 'Pausa', 'Pausa', 'Pause'),
    dica: X('Este é o mapa da cidade. Toque num lugar e toque em Ir: chegando lá, você anda normalmente. Para voltar, abra o celular e toque em Mapa. O ponto que pisca é uma sugestão, mas você vai aonde quiser.', 'This is the town map. Tap a place and tap Go: once there, you walk around normally. To come back, open the phone and tap Map. The blinking spot is a suggestion, but you go wherever you like.', 'Este es el mapa del pueblo. Toca un lugar y toca Ir: al llegar, caminas normalmente. Para volver, abre el celular y toca Mapa. El punto que parpadea es una sugerencia, pero vas a donde quieras.', 'Questa è la mappa del paese. Tocca un posto e tocca Vai: una volta lì, cammini normalmente. Per tornare, apri il cellulare e tocca Mappa. Il punto che lampeggia è un suggerimento, ma vai dove vuoi.', 'Voici le plan de la ville. Touche un lieu puis Y aller : sur place, tu marches normalement. Pour revenir, ouvre le téléphone et touche Carte. Le point qui clignote est une suggestion, mais tu vas où tu veux.'),
    // os lugares
    casa: X('Minha casa', 'Home', 'Mi casa', 'Casa mia', 'Maison'),
    cafeteria: X('Cafeteria', 'Café', 'Cafetería', 'Caffetteria', 'Café'), supermercado: X('Supermercado', 'Supermarket', 'Supermercado', 'Supermercato', 'Supermarché'),
    pizzaria: X('Pizzaria', 'Pizzeria', 'Pizzería', 'Pizzeria', 'Pizzeria'), restaurante: X('Restaurante', 'Restaurant', 'Restaurante', 'Ristorante', 'Restaurant'),
    lanche: X('Lanche do seu Valdemar', 'Mr. Valdemar’s snack bar', 'Lonchería de don Valdemar', 'Paninoteca del signor Valdemar', 'Snack de M. Valdemar'),
    bar: X('Bar do Jairo', 'Jairo’s bar', 'Bar de Jairo', 'Bar di Jairo', 'Bar de Jairo'), academia: X('Academia', 'Gym', 'Gimnasio', 'Palestra', 'Salle de sport'),
    hospital: X('Hospital', 'Hospital', 'Hospital', 'Ospedale', 'Hôpital'), barbearia: X('Barbearia', 'Barbershop', 'Barbería', 'Barbiere', 'Barbier'),
    esportiva: X('Golaço Esportes', 'Golaço Sports', 'Golaço Deportes', 'Golaço Sport', 'Golaço Sports'), cinema: X('Cinema', 'Cinema', 'Cine', 'Cinema', 'Cinéma'),
    estudioVioleta: X('Estúdio da Violeta', 'Violet’s Studio', 'Estudio de Violeta', 'Studio di Viola', 'Studio de Violette'), lojaIndigo: X('Botão e Linha', 'Button & Thread', 'Botón e Hilo', 'Bottone e Filo', 'Bouton et Fil'),   // (8.4.22) a tatuadora e o costureiro
    lago: X('Lago (pesca)', 'Lake (fishing)', 'Lago (pesca)', 'Lago (pesca)', 'Lac (pêche)'),
    sintetico: X('Sintético Doutor Bryan', 'Doutor Bryan turf pitch', 'Sintético Doutor Bryan', 'Sintetico Doutor Bryan', 'Synthétique Doutor Bryan'),
    quadra: X('Quadra de futsal', 'Futsal court', 'Cancha de futsal', 'Campo di futsal', 'Terrain de futsal'),
    varzea: X('Campo de várzea', 'Amateur pitch', 'Cancha de barrio', 'Campo di quartiere', 'Terrain de quartier'),
    treino: X('Treino do seu Nonato', 'Mr. Nonato’s training', 'Entrenamiento de don Nonato', 'Allenamento del signor Nonato', 'Entraînement de M. Nonato'),
    praca: X('Praça', 'Square', 'Plaza', 'Piazza', 'Place'),
    // (8.5.2) os lugares do bairro
    escola: X('Escola', 'School', 'Escuela', 'Scuola', 'École'), veterinaria: X('Veterinária', 'Vet clinic', 'Veterinaria', 'Veterinario', 'Vétérinaire'), barracao: X('Barracão da festa', 'Party hall', 'Galpón de fiestas', 'Capannone delle feste', 'Salle des fêtes'),
    oficina: X('Oficina do Firmino', 'Firmino’s garage', 'Taller de Firmino', 'Officina di Firmino', 'Garage de Firmino'), cabana: X('Cabana do barqueiro', 'Boatman’s cabin', 'Cabaña del barquero', 'Capanna del barcaiolo', 'Cabane du batelier'),
    chacara: X('Chácara dos bichos', 'Animal farm', 'Granja de los animales', 'Fattoria degli animali', 'Ferme des animaux'), terreiro: X('Terreiro de festa', 'Party ground', 'Terreno de fiestas', 'Spiazzo delle feste', 'Terrain de fête'),
    mirante: X('Mirante', 'Lookout', 'Mirador', 'Belvedere', 'Belvédère'), campinho: X('Campinho esquecido', 'Forgotten pitch', 'Canchita olvidada', 'Campetto dimenticato', 'Petit terrain oublié'),
    // (8.1.2) quem está na rua, as casas de quem ele conhece, o emprego e o treino
    casas: { casaValdemar: X('Casa do seu Valdemar', 'Mr. Valdemar’s house', 'Casa de don Valdemar', 'Casa del signor Valdemar', 'Maison de M. Valdemar'), casaCarla: X('Casa da Carla', 'Carla’s house', 'Casa de Carla', 'Casa di Carla', 'Maison de Carla'), casaJoao: X('Casa do João', 'João’s house', 'Casa de João', 'Casa di João', 'Maison de João'),
      casaRosa: X('Casa da Rosa', 'Rosa’s house', 'Casa de Rosa', 'Casa di Rosa', 'Maison de Rosa'), casaVizinho: X('Apartamento do seu Alcimar', 'Mr. Alcimar’s apartment', 'Apartamento de don Alcimar', 'Appartamento del signor Alcimar', 'Appartement de M. Alcimar'), casaAvo: X('Casa da dona Nazaré', 'Dona Nazaré’s house', 'Casa de doña Nazaré', 'Casa di dona Nazaré', 'Maison de dona Nazaré'),
      casaIrmaos: X('Casa da Violeta e do Índigo', 'Violet and Indigo’s house', 'Casa de Violeta e Índigo', 'Casa di Viola e Indaco', 'Maison de Violette et Indigo'), casaBreno: X('Casa do Breno', 'Breno’s house', 'Casa de Breno', 'Casa di Breno', 'Maison de Breno'),
      casaOdete: X('Casa da Dona Odete e do Ravi', 'Dona Odete and Ravi’s house', 'Casa de Doña Odete y Ravi', 'Casa di Dona Odete e Ravi', 'Maison de Dona Odete et Ravi'), casaQuiteria: X('Casa da Quitéria e da Estela', 'Quitéria and Estela’s house', 'Casa de Quitéria y Estela', 'Casa di Quitéria ed Estela', 'Maison de Quitéria et Estela'),
      casaFirmino: X('Casa do Seu Firmino e do Helinho', 'Seu Firmino and Helinho’s house', 'Casa de Don Firmino y Helinho', 'Casa di Seu Firmino e Helinho', 'Maison de Seu Firmino et Helinho'), casaZiza: X('Casa da Ziza e da Maitê', 'Ziza and Maitê’s house', 'Casa de Ziza y Maitê', 'Casa di Ziza e Maitê', 'Maison de Ziza et Maitê') },   // (8.6.0) o bairro   // (8.4.22)
    visitar: X('Visitar', 'Visit', 'Visitar', 'Fare visita', 'Rendre visite'),
    oQue: X('O que você quer fazer aqui?', 'What do you want to do here?', '¿Qué quieres hacer aquí?', 'Cosa vuoi fare qui?', 'Que veux-tu faire ici ?'),
    foiEmbora: X('Quando você chegou, não tinha mais ninguém ali.', 'By the time you got there, nobody was around.', 'Cuando llegaste, ya no había nadie.', 'Quando sei arrivato non c’era più nessuno.|Quando sei arrivata non c’era più nessuno.', 'À ton arrivée, il n’y avait plus personne.'),
    treinoAte: X('Treino hoje até {0}', 'Training today until {0}', 'Entrenamiento hoy hasta {0}', 'Allenamento oggi fino alle {0}', 'Entraînement aujourd’hui jusqu’à {0}'), treinoDia: X('Dia sim, dia não. Próximo: {0}, {1}', 'Every other day. Next: {0}, {1}', 'Un día sí, un día no. Próximo: {0}, {1}', 'Un giorno sì e uno no. Prossimo: {0}, {1}', 'Un jour sur deux. Prochain : {0}, {1}'),
    treinoHj: X('hoje', 'today', 'hoy', 'oggi', 'aujourd’hui'), treinoAm: X('amanhã', 'tomorrow', 'mañana', 'domani', 'demain'),
    // o status dos pinos
    jogoHoje: X('Jogo hoje às {0}', 'Game today at {0}', 'Partido hoy a las {0}', 'Partita oggi alle {0}', 'Match aujourd’hui à {0}'),
    fechadoAgora: X('Fechado agora', 'Closed now', 'Cerrado ahora', 'Chiuso ora', 'Fermé'),
    // o dia
    avancar: X('Avançar para o próximo dia', 'Skip to the next day', 'Avanzar al día siguiente', 'Passa al giorno dopo', 'Passer au jour suivant'), curAv: X('+1 dia', '+1 day', '+1 día', '+1 giorno', '+1 jour'),
    avancarQ: X('Ir para casa e dormir até amanhã?', 'Go home and sleep until tomorrow?', '¿Ir a casa y dormir hasta mañana?', 'Andare a casa e dormire fino a domani?', 'Rentrer et dormir jusqu’à demain ?'),
    dormir: X('Dormir', 'Sleep', 'Dormir', 'Dormi', 'Dormir'),
    acordou: X('Bom dia! Hora de começar o dia.', 'Good morning! Time to start the day.', '¡Buen día! Hora de empezar el día.', 'Buongiorno! È ora di cominciare la giornata.', 'Bonjour ! C’est l’heure de commencer la journée.'),
    dormiuMal: X('Dormi pouco... acho que não vou render como deveria hoje.', 'I barely slept... I don’t think I’ll perform as I should today.', 'Dormí poco... creo que hoy no voy a rendir como debería.', 'Ho dormito poco... credo che oggi non renderò come dovrei.', 'J’ai peu dormi... je ne vais pas être au top aujourd’hui.'),
    dormiuSujo: X('Dormi fedendo, estou me sentindo meio mal.', 'I slept smelly, I feel kind of bad.', 'Dormí oliendo mal, me siento medio mal.', 'Ho dormito puzzando, mi sento un po’ male.', 'J’ai dormi sans me laver, je me sens un peu mal.'),
    irJogo: X('Ir para o dia do jogo', 'Go to match day', 'Ir al día del partido', 'Vai al giorno della partita', 'Aller au jour du match'), curPj: X('Ir ao jogo', 'To the game', 'Al partido', 'Alla partita', 'Au match'),
    irJogoTxt: X('Próximo jogo: {0}, contra o {1}. Dias pulados: {2}.', 'Next game: {0}, against {1}. Days skipped: {2}.', 'Próximo partido: {0}, contra {1}. Días saltados: {2}.', 'Prossima partita: {0}, contro {1}. Giorni saltati: {2}.', 'Prochain match : {0}, contre {1}. Jours sautés : {2}.'),
    irJogo30: X('Anúncio de 30 s: comeu e dormiu bem', '30 s ad: ate and slept well', 'Anuncio de 30 s: comió y durmió bien', 'Pubblicità di 30 s: ha mangiato e dormito bene', 'Pub de 30 s : bien mangé et dormi'),
    irJogo60: X('Anúncio de 1 min: também treinou', '1 min ad: also trained', 'Anuncio de 1 min: también entrenó', 'Pubblicità di 1 min: si è anche allenato', 'Pub de 1 min : s’est aussi entraîné'),
    irJogoAd: X('Assista até o fim para pular para o dia da partida.', 'Watch to the end to skip to match day.', 'Mira hasta el final para saltar al día del partido.', 'Guarda fino alla fine per saltare al giorno della partita.', 'Regarde jusqu’au bout pour passer au jour du match.'),
    irJogoFim: X('Pronto! Indo para o dia do jogo.', 'Done! Heading to match day.', '¡Listo! Vamos al día del partido.', 'Fatto! Si va al giorno della partita.', 'C’est bon ! En route pour le jour du match.'),
    irJogoSem: X('Nenhum anúncio disponível agora. Tente de novo daqui a pouco.', 'No ad available right now. Try again in a bit.', 'No hay anuncios disponibles ahora. Inténtalo en un rato.', 'Nessuna pubblicità disponibile ora. Riprova tra poco.', 'Aucune pub disponible pour l’instant. Réessaie dans un moment.'),
    irJogoOk: X('Bom dia! Hoje é dia de jogo contra o {0}. Dias pulados: {1}. Confiança do técnico: {2}.', 'Good morning! Today is match day against {0}. Days skipped: {1}. Coach’s confidence: {2}.', '¡Buen día! Hoy hay partido contra {0}. Días saltados: {1}. Confianza del técnico: {2}.', 'Buongiorno! Oggi si gioca contro {0}. Giorni saltati: {1}. Fiducia del mister: {2}.', 'Bonjour ! Aujourd’hui, match contre {0}. Jours sautés : {1}. Confiance du coach : {2}.'),
  };
  // (9.9.0) são 92 seleções: primeiro o continente, depois o país
  const CONTIN = [[['CONMEBOL'], X('América do Sul', 'South America', 'América del Sur', 'Sud America', 'Amérique du Sud')], [['UEFA'], X('Europa', 'Europe', 'Europa', 'Europa', 'Europe')], [['CONCACAF'], X('América do Norte e Central', 'North and Central America', 'América del Norte y Central', 'Nord e Centro America', 'Amérique du Nord et centrale')],
    [['CAF'], X('África', 'Africa', 'África', 'Africa', 'Afrique')], [['AFC', 'OFC'], X('Ásia e Oceania', 'Asia and Oceania', 'Asia y Oceanía', 'Asia e Oceania', 'Asie et Océanie')]];
  const OUTRO_CONT = X('Outro continente', 'Another continent', 'Otro continente', 'Un altro continente', 'Un autre continent');
  // (9.11.0, pedido do Herick) ONDE A CARREIRA COMEÇA: na várzea (como sempre foi), direto na peneira ou já contratado por um clube do Brasileirão B ou A
  const TI = {
    pos: X('Em que posição você joga?', 'What position do you play?', '¿En qué posición juegas?', 'In che ruolo giochi?', 'À quel poste joues-tu ?'),
    clube: X('Quem te contratou?|Quem te contratou?', 'Who signed you?|Who signed you?', '¿Quién te contrató?|¿Quién te contrató?', 'Chi ti ha ingaggiato?|Chi ti ha ingaggiata?', 'Qui t’a recruté ?|Qui t’a recrutée ?'), sal: X('{0} fakes por jogo', '{0} fakes per match', '{0} fakes por partido', '{0} fakes a partita', '{0} fakes par match'),
  };
  const TN = {   // (8.0.59, pedido do Herick) a nacionalidade
    q: X('Qual é a sua nacionalidade?', 'What is your nationality?', '¿Cuál es tu nacionalidad?', 'Qual è la tua nazionalità?', 'Quelle est ta nationalité ?'),
    sub: X('Ela decide a sua seleção. A carreira começa no Brasil.', 'It decides your national team. The career starts in Brazil.', 'Decide tu selección. La carrera empieza en Brasil.', 'Decide la tua nazionale. La carriera comincia in Brasile.', 'Elle décide ton équipe nationale. La carrière commence au Brésil.'),
    fora: X('E de onde você é? {0}? Veio de longe! Aqui a língua que vale é a da bola.', 'And where are you from? {0}? You came a long way! Here the language that counts is the ball’s.', '¿Y de dónde eres? ¿{0}? ¡Viniste de lejos! Aquí el idioma que vale es el de la pelota.', 'E di dove sei? {0}? Vieni da lontano! Qui la lingua che conta è quella del pallone.', 'Et tu viens d’où ? {0} ? Tu viens de loin ! Ici, la langue qui compte, c’est celle du ballon.'),
  };
  const DIAS = [X('segunda', 'Monday', 'lunes', 'lunedì', 'lundi'), X('terça', 'Tuesday', 'martes', 'martedì', 'mardi'), X('quarta', 'Wednesday', 'miércoles', 'mercoledì', 'mercredi'),
    X('quinta', 'Thursday', 'jueves', 'giovedì', 'jeudi'), X('sexta', 'Friday', 'viernes', 'venerdì', 'vendredi'), X('sábado', 'Saturday', 'sábado', 'sabato', 'samedi'), X('domingo', 'Sunday', 'domingo', 'domenica', 'dimanche')];
  // ------------------------------------------------------------------ o começo: o Seu Damião no campo de várzea
  const TC = {
    d1: X('Você que é o {0}? Chegou cedo, gostei. Eu sou o Damião, técnico do Peladão faz quinze anos.|Você que é a {0}? Chegou cedo, gostei. Eu sou o Damião, técnico do Peladão faz quinze anos.', 'So you’re {0}? You’re early, I like that. I’m Damião, Peladão’s coach for fifteen years.|So you’re {0}? You’re early, I like that. I’m Damião, Peladão’s coach for fifteen years.', '¿Tú eres {0}? Llegaste temprano, me gusta. Soy Damião, técnico del Peladão hace quince años.|¿Tú eres {0}? Llegaste temprano, me gusta. Soy Damião, técnico del Peladão hace quince años.', 'Sei tu {0}? Sei arrivato presto, mi piace. Io sono Damião, allenatore del Peladão da quindici anni.|Sei tu {0}? Sei arrivata presto, mi piace. Io sono Damião, allenatore del Peladão da quindici anni.', 'C’est toi, {0} ? Tu es en avance, j’aime ça. Moi, c’est Damião, l’entraîneur du Peladão depuis quinze ans.|C’est toi, {0} ? Tu es en avance, j’aime ça. Moi, c’est Damião, l’entraîneur du Peladão depuis quinze ans.'),
    d2: X('Aqui na várzea é assim: quem treina, joga. Dezessete anos é idade boa pra começar direito. Em que posição você joga?', 'Here in amateur football it works like this: whoever trains, plays. Seventeen is a good age to start properly. What position do you play?', 'Aquí en el barrio es así: quien entrena, juega. Diecisiete años es buena edad para empezar en serio. ¿En qué posición juegas?', 'Qui nel calcio di quartiere funziona così: chi si allena, gioca. Diciassette anni è una buona età per cominciare sul serio. In che ruolo giochi?', 'Ici, au foot de quartier, c’est simple : qui s’entraîne, joue. Dix-sept ans, c’est un bon âge pour bien commencer. Tu joues à quel poste ?'),
    pos0: X('Zagueiro: defender o gol|Zagueira: defender o gol', 'Defender: protect the goal|Defender: protect the goal', 'Defensa: cuidar el arco|Defensa: cuidar el arco', 'Difensore: proteggere la porta|Difensore: proteggere la porta', 'Défenseur : protéger le but|Défenseuse : protéger le but'),
    pos1: X('Meia: armar o jogo', 'Midfielder: run the game', 'Mediocampista: armar el juego', 'Centrocampista: costruire il gioco', 'Milieu : construire le jeu'),
    pos2: X('Atacante: fazer gols|Atacante: fazer gols', 'Forward: score goals|Forward: score goals', 'Delantero: hacer goles|Delantera: hacer goles', 'Attaccante: fare gol|Attaccante: fare gol', 'Attaquant : marquer des buts|Attaquante : marquer des buts'),
    r0: X('Zagueiro é quem segura o time quando aperta. Gostei.|Zagueira é quem segura o time quando aperta. Gostei.', 'The defender holds the team together when it gets tight. I like it.|The defender holds the team together when it gets tight. I like it.', 'La defensa es quien sostiene al equipo cuando aprieta. Me gusta.|La defensa es quien sostiene al equipo cuando aprieta. Me gusta.', 'Il difensore tiene in piedi la squadra quando si soffre. Mi piace.|Il difensore tiene in piedi la squadra quando si soffre. Mi piace.', 'Le défenseur, c’est lui qui tient l’équipe quand ça chauffe. J’aime ça.|La défenseuse, c’est elle qui tient l’équipe quand ça chauffe. J’aime ça.'),
    r1: X('Meia bom pensa antes de receber a bola. Vamos ver essa cabeça.', 'A good midfielder thinks before getting the ball. Let’s see that head.', 'Un buen mediocampista piensa antes de recibir la pelota. Veamos esa cabeza.', 'Un buon centrocampista pensa prima di ricevere palla. Vediamo questa testa.', 'Un bon milieu réfléchit avant de recevoir le ballon. Voyons cette tête.'),
    r2: X('Atacante, é? Então quero ver esse pé calibrado.|Atacante, é? Então quero ver esse pé calibrado.', 'A forward, huh? Then I want to see that foot on target.|A forward, huh? Then I want to see that foot on target.', 'Delantero, ¿eh? Entonces quiero ver ese pie calibrado.|Delantera, ¿eh? Entonces quiero ver ese pie calibrado.', 'Attaccante, eh? Allora voglio vedere quel piede preciso.|Attaccante, eh? Allora voglio vedere quel piede preciso.', 'Attaquant, hein ? Alors je veux voir ce pied bien réglé.|Attaquante, hein ? Alors je veux voir ce pied bien réglé.'),
    d3: X('Antes de tudo, o básico. Vem pro campinho dos fundos que eu te passo tudo, do jeito que eu passo pra todo mundo que chega aqui.', 'First things first, the basics. Come to the back pitch and I’ll teach you everything, the way I teach everyone who shows up here.', 'Antes que nada, lo básico. Ven a la canchita del fondo que te enseño todo, como le enseño a todo el que llega aquí.', 'Prima di tutto, le basi. Vieni al campetto sul retro che ti insegno tutto, come insegno a chiunque arrivi qui.', 'D’abord, les bases. Viens sur le petit terrain du fond, je t’apprends tout, comme à tous ceux qui arrivent ici.'),
    d4: X('Nada mal pra primeiro dia. Agora o teste de verdade.', 'Not bad for a first day. Now the real test.', 'Nada mal para el primer día. Ahora la prueba de verdad.', 'Niente male per il primo giorno. Ora la prova vera.', 'Pas mal pour un premier jour. Maintenant, le vrai test.'),
    d5: X('Consegui um jogo-treino num estádio da Série B, sem torcida: sete contra sete, contra o Galo Doido. Gramado de verdade, vestiário de verdade. Vamos ver se você aguenta o ritmo.', 'I got us a practice match in a Série B stadium, no crowd: seven-a-side, against Galo Doido. A real pitch, a real locker room. Let’s see if you can keep up.', 'Conseguí un partido de práctica en un estadio de la Serie B, sin público: siete contra siete, contra el Galo Doido. Cancha de verdad, vestuario de verdad. Veamos si aguantas el ritmo.', 'Ho rimediato un’amichevole in uno stadio della Série B, senza pubblico: sette contro sette, contro il Galo Doido. Campo vero, spogliatoio vero. Vediamo se tieni il ritmo.', 'J’ai obtenu un match d’entraînement dans un stade de Série B, sans public : à sept contre sept, contre le Galo Doido. Une vraie pelouse, un vrai vestiaire. On va voir si tu tiens le rythme.'),
    jogoNome: X('Jogo-treino', 'Practice match', 'Partido de práctica', 'Amichevole', 'Match d’entraînement'),
    treinoNome: X('Treino do Peladão', 'Peladão training', 'Entrenamiento del Peladão', 'Allenamento del Peladão', 'Entraînement du Peladão'),
    aviso: X('Jogo-treino no estádio da Série B: Peladão FC x Galo Doido.', 'Practice match at the Série B stadium: Peladão FC x Galo Doido.', 'Partido de práctica en el estadio de la Serie B: Peladão FC x Galo Doido.', 'Amichevole allo stadio della Série B: Peladão FC x Galo Doido.', 'Match d’entraînement au stade de Série B : Peladão FC x Galo Doido.'),
    v: X('Ganhamos de {0} a {1}! E num estádio de verdade. Gostei da sua entrega.', 'We won {0} to {1}! And in a real stadium. I liked your effort.', '¡Ganamos {0} a {1}! Y en un estadio de verdad. Me gustó tu entrega.', 'Abbiamo vinto {0} a {1}! E in uno stadio vero. Mi è piaciuto il tuo impegno.', 'On a gagné {0} à {1} ! Et dans un vrai stade. J’ai aimé ton engagement.'),
    e: X('{0} a {1}. Empate em jogo-treino não é ruim: deu pra ver o que falta.', '{0} to {1}. A draw in a practice match isn’t bad: we saw what’s missing.', '{0} a {1}. Empatar un partido de práctica no está mal: se vio lo que falta.', '{0} a {1}. Pareggiare un’amichevole non è male: abbiamo visto cosa manca.', '{0} à {1}. Un nul en match d’entraînement, ce n’est pas mal : on a vu ce qui manque.'),
    d: X('Perdemos de {1} a {0}. Faz parte: jogo-treino é pra errar aqui e não no campeonato.', 'We lost {1} to {0}. It happens: practice is for making mistakes here and not in the championship.', 'Perdimos {1} a {0}. Es parte: el partido de práctica es para equivocarse aquí y no en el campeonato.', 'Abbiamo perso {1} a {0}. Succede: l’amichevole serve a sbagliare qui e non nel campionato.', 'On a perdu {1} à {0}. Ça arrive : l’entraînement, c’est pour se tromper ici et pas en championnat.'),
    n0: X('A sua nota foi {0}. Tá no caminho.', 'Your rating was {0}. You’re on the right track.', 'Tu nota fue {0}. Vas por buen camino.', 'Il tuo voto è stato {0}. Sei sulla strada giusta.', 'Ta note : {0}. Tu es sur la bonne voie.'),
    n1: X('A sua nota foi {0}. Tem muito o que treinar, mas talento tem.', 'Your rating was {0}. Lots to train, but there’s talent.', 'Tu nota fue {0}. Hay mucho que entrenar, pero talento hay.', 'Il tuo voto è stato {0}. C’è tanto da allenare, ma il talento c’è.', 'Ta note : {0}. Beaucoup à travailler, mais il y a du talent.'),
    d6: X('O campeonato de várzea ainda vai demorar. Até lá: treina, come direito, dorme cedo e joga onde der. Bola rolando é bola aprendendo.', 'The amateur championship is still a while away. Until then: train, eat right, sleep early and play wherever you can. A rolling ball is a learning ball.', 'El campeonato de barrio todavía va a tardar. Hasta entonces: entrena, come bien, duerme temprano y juega donde puedas. Pelota rodando es pelota aprendiendo.', 'Il campionato di quartiere tarderà ancora. Fino ad allora: allenati, mangia bene, dormi presto e gioca dove puoi. Pallone che rotola è pallone che insegna.', 'Le championnat de quartier, c’est pas pour tout de suite. D’ici là : entraîne-toi, mange bien, dors tôt et joue où tu peux. Ballon qui roule, ballon qui apprend.'),
    jVamos: X('Pode deixar, professor!', 'You got it, coach!', '¡Cuente conmigo, profe!', 'Contaci, mister!', 'Compte sur moi, coach !'),
    jNervoso: X('Tô um pouco nervoso...|Tô um pouco nervosa...', 'I’m a bit nervous...|I’m a bit nervous...', 'Estoy un poco nervioso...|Estoy un poco nerviosa...', 'Sono un po’ nervoso...|Sono un po’ nervosa...', 'Je suis un peu nerveux...|Je suis un peu nerveuse...'),
    jGrosso: X('Eu já sei jogar, não preciso de aula.', 'I already know how to play, I don’t need lessons.', 'Ya sé jugar, no necesito clases.', 'So già giocare, non mi servono lezioni.', 'Je sais déjà jouer, pas besoin de cours.'),
    rVamos: X('É assim que se fala!', 'That’s the spirit!', '¡Así se habla!', 'Così si parla!', 'Voilà comment on parle !'),
    rNervoso: X('Nervoso é bom: mostra que você se importa. Respira e joga o simples.', 'Nerves are good: they show you care. Breathe and keep it simple.', 'Los nervios son buenos: muestran que te importa. Respira y juega simple.', 'Il nervoso è buono: vuol dire che ci tieni. Respira e gioca semplice.', 'Le trac, c’est bon : ça montre que ça compte pour toi. Respire et joue simple.'),
    rGrosso: X('Aula todo mundo precisa. No campo a gente vê quem sabe.', 'Everybody needs lessons. On the pitch we’ll see who knows.', 'Clases necesita todo el mundo. En la cancha vemos quién sabe.', 'Di lezioni ne hanno bisogno tutti. In campo vediamo chi sa.', 'Tout le monde a besoin de cours. Sur le terrain, on verra qui sait.'),
  };
  // As aulas do João (Historia.treino, jogo.js) nas palavras do Seu Damião: [a fala do João, a do Damião]. A troca é feita pelo texto já
  //   traduzido (o motor chama T antes de falar), então cada par vale nos cinco idiomas.
  const AULA = [
    ['Beleza! Vamos começar pelo básico: correr. Empurre o joystick até o fim para disparar. Mas cuidado com a barrinha verde: o seu fôlego ainda é curtinho, tá?',
      X('Primeiro, perna. Empurre o direcional até o fim para disparar. Fica de olho na barrinha verde: fôlego de quem tá começando acaba rápido.', 'First, legs. Push the joystick all the way to sprint. Keep an eye on the green bar: a beginner’s stamina runs out fast.', 'Primero, piernas. Empuja el joystick hasta el final para acelerar. Atento a la barrita verde: el aguante de quien empieza se acaba rápido.', 'Prima, gambe. Spingi il joystick fino in fondo per scattare. Occhio alla barra verde: il fiato di chi comincia finisce presto.', 'D’abord, les jambes. Pousse le joystick à fond pour sprinter. Surveille la barre verte : le souffle d’un débutant part vite.')],
    ['Isso! Viu como o fôlego acaba rápido? Com treino ele melhora, pode confiar.', X('Isso. Viu como cansa? Fôlego se ganha treinando, não tem atalho.', 'That’s it. See how tiring it is? Stamina comes from training, there are no shortcuts.', 'Eso. ¿Viste cómo cansa? El aguante se gana entrenando, no hay atajo.', 'Così. Visto come stanca? Il fiato si guadagna allenandosi, non ci sono scorciatoie.', 'Voilà. Tu vois comme ça fatigue ? Le souffle se gagne à l’entraînement, pas de raccourci.')],
    ['Agora o chute! Chegue perto do gol e toque em CHUTAR. Primeiro arraste o dedo para mirar, depois segure: a barra enche de baixo para cima e quanto mais tempo, mais forte o chute. Solte no VERDE para um chute bom. O amarelo de cima já é forte demais, e o vermelho do topo sai descontrolado. Por último, toque na bola para dar efeito, se quiser.',
      X('Agora o chute. Chega perto do gol e toca em CHUTAR. Arrasta o dedo pra mirar e segura: a barra sobe e quanto mais tempo, mais forte. Solta no VERDE. O amarelo de cima já é força demais e o vermelho vai parar no telhado do vizinho. No fim, toca na bola pra dar efeito, se quiser.', 'Now the shot. Get close to the goal and tap SHOOT. Drag your finger to aim and hold: the bar rises and the longer you hold, the harder it gets. Release on GREEN. The upper yellow is already too much and the red ends up on the neighbor’s roof. Finally, tap the ball to add spin, if you want.', 'Ahora el tiro. Acércate al arco y toca TIRAR. Arrastra el dedo para apuntar y mantén: la barra sube y cuanto más tiempo, más fuerte. Suelta en VERDE. El amarillo de arriba ya es demasiado y el rojo termina en el techo del vecino. Al final, toca la pelota para darle efecto, si quieres.', 'Ora il tiro. Avvicinati alla porta e tocca TIRA. Trascina il dito per mirare e tieni premuto: la barra sale e più tieni, più è forte. Rilascia sul VERDE. Il giallo in alto è già troppo e il rosso finisce sul tetto del vicino. Alla fine, tocca il pallone per dare effetto, se vuoi.', 'Maintenant le tir. Approche-toi du but et touche TIRER. Glisse le doigt pour viser et maintiens : la barre monte, et plus tu maintiens, plus c’est fort. Relâche sur le VERT. Le jaune du haut, c’est déjà trop, et le rouge finit sur le toit du voisin. Pour finir, touche le ballon pour donner de l’effet, si tu veux.')],
    ['Ah, um aviso: no começo a FORÇA e o EFEITO do seu chute são fraquinhos. Calma, com o treino eles melhoram!', X('E já te aviso: no começo a FORÇA e o EFEITO são fracos. Isso vem com treino, igual a tudo.', 'And I’m warning you now: at first your POWER and SPIN are weak. That comes with training, like everything.', 'Y ya te aviso: al principio la FUERZA y el EFECTO son flojos. Eso viene con el entrenamiento, como todo.', 'E ti avviso subito: all’inizio FORZA ed EFFETTO sono deboli. Arrivano con l’allenamento, come tutto.', 'Et je te préviens : au début, la PUISSANCE et l’EFFET sont faibles. Ça vient avec l’entraînement, comme tout.')],
    ['GOL! Que chute, hein? Nada mal pra quem nunca jogou!', X('GOL! Esse chute aí tem futuro.', 'GOAL! That shot has a future.', '¡GOL! Ese tiro tiene futuro.', 'GOL! Quel tiro ha un futuro.', 'BUT ! Ce tir-là a de l’avenir.')],
    ['Quase! Mire no gol e solte no VERDE: nem fraco, nem forte demais. Vamos tentar mais uma vez!', X('Passou perto. Mira no gol e solta no VERDE: nem fraco, nem forte demais. De novo!', 'Close. Aim at the goal and release on GREEN: not weak, not too strong. Again!', 'Pasó cerca. Apunta al arco y suelta en VERDE: ni flojo ni demasiado fuerte. ¡Otra vez!', 'Vicino. Mira alla porta e rilascia sul VERDE: né debole né troppo forte. Di nuovo!', 'Pas loin. Vise le but et relâche sur le VERT : ni trop faible, ni trop fort. Encore !')],
    ['Agora um toque especial: a faixa AZUL! Ela é um toque bem fraco, e bater embaixo da bola nela faz a bola subir devagar: é a cavadinha, para usar perto do goleiro quando ele sai da meta. Mire no gol, solte no AZUL e, na bola, toque na parte de BAIXO.',
      X('Agora um toque de várzea: a faixa AZUL. É um toque bem fraco e, batendo embaixo da bola, ela sobe devagar: a cavadinha, pra quando o goleiro sai do gol. Mira no gol, solta no AZUL e toca na parte de BAIXO da bola.', 'Now an amateur-pitch touch: the BLUE band. It’s a very soft touch and, hitting under the ball, it rises slowly: the chip, for when the keeper comes off his line. Aim at the goal, release on BLUE and tap the BOTTOM of the ball.', 'Ahora un toque de barrio: la franja AZUL. Es un toque muy suave y, golpeando debajo de la pelota, sube despacio: la vaselina, para cuando el portero sale del arco. Apunta al arco, suelta en AZUL y toca la parte de ABAJO de la pelota.', 'Ora un tocco da campetto: la fascia BLU. È un tocco molto leggero e, colpendo sotto il pallone, sale piano: il cucchiaio, per quando il portiere esce. Mira alla porta, rilascia sul BLU e tocca la parte in BASSO del pallone.', 'Maintenant un geste de quartier : la bande BLEUE. C’est une touche très douce et, en frappant sous le ballon, il monte lentement : la sautée, pour quand le gardien sort. Vise le but, relâche sur le BLEU et touche le BAS du ballon.')],
    ['Isso! A bola subiu e passou por cima. Contra o goleiro adiantado, é um golaço!', X('Isso! Subiu e passou por cima. Goleiro adiantado não tem defesa pra isso.', 'That’s it! It rose and went over. An advanced keeper can’t stop that.', '¡Eso! Subió y pasó por encima. El portero adelantado no tiene defensa para eso.', 'Così! È salito ed è passato sopra. Un portiere fuori dai pali non può farci niente.', 'Voilà ! Il est monté et passé par-dessus. Un gardien avancé ne peut rien faire.')],
    ['Isso, a cavadinha saiu certinha! Mas ela tem que entrar no gol: mira no meio dele e cobra de novo!', X('A cavadinha saiu certa, mas tem que entrar. Mira no meio do gol e repete.', 'The chip came out right, but it has to go in. Aim at the middle of the goal and repeat.', 'La vaselina salió bien, pero tiene que entrar. Apunta al medio del arco y repite.', 'Il cucchiaio è venuto bene, ma deve entrare. Mira al centro della porta e ripeti.', 'La sautée est bien partie, mais elle doit rentrer. Vise le milieu du but et recommence.')],
    ['Quase! Solte quando a barra estiver no AZUL e toque na parte de baixo da bola. Mais uma tentativa!', X('Quase. Solta no AZUL e toca embaixo da bola. Mais uma!', 'Almost. Release on BLUE and tap under the ball. One more!', 'Casi. Suelta en AZUL y toca debajo de la pelota. ¡Una más!', 'Quasi. Rilascia sul BLU e tocca sotto il pallone. Un’altra!', 'Presque. Relâche sur le BLEU et touche sous le ballon. Encore une !')],
    ['Agora, o passe! Toque em PASSAR e mire em mim. Segure e solte: quanto mais tempo, mais forte o passe. O AZUL é um toque curto e suave; o VERDE é o passe firme. Passe no espaço: eu corro até a bola!',
      X('Agora o passe, que é o que faz o time existir. Toca em PASSAR e mira em mim. Segura e solta: quanto mais tempo, mais forte. O AZUL é o toque curto; o VERDE, o passe firme. Pode botar no espaço que eu corro.', 'Now the pass, which is what makes a team exist. Tap PASS and aim at me. Hold and release: the longer, the harder. BLUE is the short touch; GREEN, the firm pass. Put it into space and I’ll run.', 'Ahora el pase, que es lo que hace existir al equipo. Toca PASAR y apunta hacia mí. Mantén y suelta: cuanto más tiempo, más fuerte. El AZUL es el toque corto; el VERDE, el pase firme. Puedes ponerla al espacio que yo corro.', 'Ora il passaggio, che è quello che fa esistere una squadra. Tocca PASSA e mira verso di me. Tieni e rilascia: più a lungo, più forte. Il BLU è il tocco corto; il VERDE, il passaggio deciso. Mettila pure nello spazio che corro io.', 'Maintenant la passe, c’est ce qui fait exister une équipe. Touche PASSER et vise-moi. Maintiens et relâche : plus c’est long, plus c’est fort. Le BLEU, c’est la touche courte ; le VERT, la passe appuyée. Mets-la dans l’espace, je cours.')],
    ['Boa! Passe é o que faz o time jogar junto.', X('Isso! Bola redonda no pé do companheiro.', 'That’s it! A clean ball to your teammate’s feet.', '¡Eso! Pelota redonda al pie del compañero.', 'Così! Pallone pulito sul piede del compagno.', 'Voilà ! Un ballon propre dans les pieds du coéquipier.')],
    ['A bola não chegou em mim! Mire em mim e ajuste a força. Mais uma tentativa!', X('Não chegou em mim. Mira em mim e ajusta a força. Mais uma!', 'It didn’t reach me. Aim at me and adjust the power. One more!', 'No me llegó. Apunta hacia mí y ajusta la fuerza. ¡Una más!', 'Non mi è arrivato. Mira verso di me e regola la forza. Un’altra!', 'Il ne m’est pas arrivé. Vise-moi et ajuste la force. Encore une !')],
    ['Driblar! Eu vou ficar parado aqui, de marcador. Corra com a bola para cima de mim: quando eu estiver perto, aparece o botão DRIBLAR. Aperte nele na hora certa e acerte os toques na tela!',
      X('Drible. Eu fico aqui de marcador, e não vou facilitar. Vem com a bola pra cima de mim: perto, aparece o botão DRIBLAR. Aperta na hora certa e acerta os toques na tela.', 'Dribbling. I’ll stand here as the defender, and I won’t make it easy. Come at me with the ball: up close, the DRIBBLE button shows up. Press it at the right time and hit the taps on screen.', 'Regate. Me quedo aquí de marcador y no te la voy a poner fácil. Ven con la pelota hacia mí: cerca, aparece el botón REGATEAR. Púlsalo en el momento justo y acierta los toques en la pantalla.', 'Dribbling. Resto qui da marcatore, e non te la renderò facile. Vieni verso di me col pallone: da vicino compare il pulsante DRIBBLA. Premilo al momento giusto e centra i tocchi sullo schermo.', 'Le dribble. Je reste ici en défenseur, et je ne vais pas te faciliter la tâche. Viens vers moi avec le ballon : de près, le bouton DRIBBLER apparaît. Appuie au bon moment et réussis les touches à l’écran.')],
    ['Olha só! Você passou direitinho por mim!', X('Passou por mim! Não é qualquer um que faz isso com o velho Damião.', 'You got past me! Not just anyone does that to old Damião.', '¡Me pasaste! No cualquiera le hace eso al viejo Damião.', 'Mi hai superato! Non tutti ci riescono col vecchio Damião.', 'Tu m’as passé ! Pas n’importe qui fait ça au vieux Damião.')],
    ['Agora um truque: a finta! Toque em CHUTAR, mire e escolha a força, como num chute de verdade. Aí, na hora de tocar na bola, toque em CANCELAR: marcadores e goleiros acham que o chute vem e se jogam! Eu fico aqui de marcador, e pode deixar que eu caio.',
      X('Agora a malandragem: a finta. Toca em CHUTAR, mira e escolhe a força, como num chute de verdade. Na hora de bater, toca em CANCELAR: o marcador acha que o chute vem e se joga. Eu fico de marcador e, só desta vez, eu caio.', 'Now the street smarts: the feint. Tap SHOOT, aim and choose the power, like a real shot. When it’s time to strike, tap CANCEL: the defender thinks the shot is coming and dives in. I’ll be the defender and, just this once, I’ll fall for it.', 'Ahora la picardía: la finta. Toca TIRAR, apunta y elige la fuerza, como en un tiro de verdad. A la hora de patear, toca CANCELAR: el marcador cree que viene el tiro y se tira. Yo hago de marcador y, solo esta vez, caigo.', 'Ora la furbizia: la finta. Tocca TIRA, mira e scegli la forza, come in un tiro vero. Al momento di calciare, tocca ANNULLA: il difensore pensa che arrivi il tiro e si butta. Faccio io il difensore e, solo per questa volta, ci casco.', 'Maintenant, la malice : la feinte. Touche TIRER, vise et choisis la force, comme pour un vrai tir. Au moment de frapper, touche ANNULER : le défenseur croit que le tir arrive et se jette. Je fais le défenseur et, juste cette fois, je me fais avoir.')],
    ['Eu caí direitinho! É assim que se engana o marcador.', X('Caí direitinho. É assim que se faz zagueiro passar vergonha.', 'Fell right for it. That’s how you make a defender look silly.', 'Caí redondito. Así se hace quedar mal a un defensor.', 'Ci sono cascato in pieno. È così che si fa fare brutta figura a un difensore.', 'Je suis tombé dans le panneau. C’est comme ça qu’on ridiculise un défenseur.')],
    ['Para a finta, primeiro escolha a força na barra e só depois, na hora de tocar na bola, toque em CANCELAR. Mais uma tentativa!', X('Primeiro a força na barra; só na hora de bater é que toca em CANCELAR. Mais uma!', 'First the power on the bar; only when it’s time to strike do you tap CANCEL. One more!', 'Primero la fuerza en la barra; solo a la hora de patear tocas CANCELAR. ¡Una más!', 'Prima la forza sulla barra; solo al momento di calciare tocchi ANNULLA. Un’altra!', 'D’abord la force sur la barre ; c’est seulement au moment de frapper que tu touches ANNULER. Encore une !')],
    ['Agora dominar a bola! Quando ela vier alta ou forte, aparece uma barra. Toque em DOMINAR quando o marcador estiver na faixa verde.', X('Agora o domínio. Bola alta ou forte faz aparecer uma barra: toca em DOMINAR quando o marcador estiver na faixa verde.', 'Now ball control. A high or hard ball brings up a bar: tap TRAP when the marker is on the green band.', 'Ahora el control. Una pelota alta o fuerte hace aparecer una barra: toca CONTROLAR cuando el marcador esté en la franja verde.', 'Ora lo stop. Un pallone alto o forte fa comparire una barra: tocca STOPPA quando il segnalino è sulla fascia verde.', 'Maintenant le contrôle. Un ballon haut ou fort fait apparaître une barre : touche CONTRÔLER quand le marqueur est sur la bande verte.')],
    ['Perfeito! A bola grudou no seu pé.', X('Perfeito. Grudou no pé.', 'Perfect. Glued to your foot.', 'Perfecto. Se pegó al pie.', 'Perfetto. Incollato al piede.', 'Parfait. Collé au pied.')],
    ['Essa escapou! Calma, eu passo de novo.', X('Escapou. Calma, vai de novo.', 'It got away. Easy, here it comes again.', 'Se escapó. Tranquilo, va de nuevo.', 'È scappato. Calma, arriva di nuovo.', 'Il t’a échappé. Du calme, il revient.')],
    ['Agora o difícil! Quando o passe vier muito forte, a faixa verde some e fica só um pontinho AZUL. Acerte nele para um domínio perfeito!', X('Agora o difícil: passe muito forte deixa só um pontinho AZUL. Acerta nele pra um domínio perfeito.', 'Now the hard part: a very hard pass leaves only a small BLUE dot. Hit it for a perfect control.', 'Ahora lo difícil: un pase muy fuerte deja solo un puntito AZUL. Acierta en él para un control perfecto.', 'Ora il difficile: un passaggio fortissimo lascia solo un puntino BLU. Colpiscilo per uno stop perfetto.', 'Maintenant le difficile : une passe très forte ne laisse qu’un petit point BLEU. Touche-le pour un contrôle parfait.')],
    ['Essa veio forte mesmo! Calma, eu passo de novo.', X('Essa veio pesada. Vai de novo.', 'That one came in heavy. Again.', 'Esa vino pesada. Otra vez.', 'Questa è arrivata pesante. Di nuovo.', 'Celle-là est arrivée lourde. Encore.')],
    ['É isso! Você já sabe o básico: correr, chutar, passar, driblar, fintar e dominar.', X('É isso. Correr, chutar, passar, driblar, fintar e dominar: o básico tá aí.', 'That’s it. Running, shooting, passing, dribbling, feinting and controlling: the basics are there.', 'Eso es. Correr, tirar, pasar, regatear, fintar y controlar: lo básico está.', 'Ecco. Correre, tirare, passare, dribblare, fintare e stoppare: le basi ci sono.', 'C’est ça. Courir, tirer, passer, dribbler, feinter et contrôler : les bases sont là.')],
    ['Agora vamos para as bolas paradas! Quando o jogo para, é você quem decide como a bola volta. Primeiro: a falta.', X('Agora bola parada, que em várzea decide jogo. Quando o jogo para, é você quem decide como a bola volta. Primeiro: a falta.', 'Now set pieces, which decide games on amateur pitches. When play stops, you decide how the ball comes back. First: the free kick.', 'Ahora pelota parada, que en el barrio decide partidos. Cuando el juego para, tú decides cómo vuelve la pelota. Primero: el tiro libre.', 'Ora le palle inattive, che nel calcio di quartiere decidono le partite. Quando il gioco si ferma, decidi tu come riparte il pallone. Prima: la punizione.', 'Maintenant les coups de pied arrêtés, qui décident des matchs de quartier. Quand le jeu s’arrête, c’est toi qui décides comment le ballon repart. D’abord : le coup franc.')],
    ['Quando alguém é derrubado, o juiz apita e a gente cobra do lugar da falta. Você mira no gol, segura a força e solta no VERDE, igual ao chute. Pode dar efeito na bola também!', X('Derrubou, o juiz apita e a gente cobra de onde foi a falta. Mira no gol, segura a força e solta no VERDE, igual ao chute. Efeito também vale.', 'Someone goes down, the ref blows and we take it from where the foul was. Aim at the goal, hold the power and release on GREEN, like a shot. Spin counts too.', 'Lo derriban, el árbitro pita y cobramos desde donde fue la falta. Apunta al arco, mantén la fuerza y suelta en VERDE, como en el tiro. El efecto también vale.', 'Lo atterrano, l’arbitro fischia e battiamo da dove c’è stato il fallo. Mira alla porta, tieni la forza e rilascia sul VERDE, come nel tiro. Anche l’effetto vale.', 'Quelqu’un tombe, l’arbitre siffle et on tire de l’endroit de la faute. Vise le but, maintiens la force et relâche sur le VERT, comme un tir. L’effet compte aussi.')],
    ['Que golaço de falta! Você leva jeito!', X('Golaço de falta! Isso aí ganha jogo em domingo de manhã.', 'A cracking free kick! That wins games on Sunday mornings.', '¡Golazo de tiro libre! Eso gana partidos un domingo por la mañana.', 'Gran gol su punizione! Così si vincono le partite la domenica mattina.', 'Superbe coup franc ! Ça, ça gagne des matchs le dimanche matin.')],
    ['Quase! Mire no gol e acerte a força. Mais uma tentativa!', X('Quase. Mira no gol e acerta a força. Mais uma!', 'Almost. Aim at the goal and get the power right. One more!', 'Casi. Apunta al arco y acierta la fuerza. ¡Una más!', 'Quasi. Mira alla porta e azzecca la forza. Un’altra!', 'Presque. Vise le but et dose la force. Encore une !')],
    ['Agora o lateral. Na quadra de futsal ele é cobrado com o pé: a bola fica no chão, na linha lateral.', X('Agora o lateral. Aqui no treino a gente cobra com o pé, pra caprichar no toque: a bola fica no chão, na linha lateral.', 'Now the throw-in. Here in practice we take it with the foot, to work on the touch: the ball sits on the ground, on the sideline.', 'Ahora el saque de banda. Aquí en el entrenamiento lo sacamos con el pie, para pulir el toque: la pelota queda en el suelo, en la línea lateral.', 'Ora la rimessa laterale. Qui in allenamento la battiamo col piede, per curare il tocco: il pallone sta a terra, sulla linea laterale.', 'Maintenant la touche. Ici à l’entraînement, on la joue au pied, pour soigner la frappe : le ballon est posé au sol, sur la ligne de touche.')],
    ['Quando a bola sai pela lateral, o jogo recomeça de lá. Arraste para os lados para girar a seta até mim, toque em COBRAR e escolha a força do toque. Vai!', X('Saiu pela lateral, recomeça de lá. Arrasta pros lados pra girar a seta até mim, toca em COBRAR e escolhe a força. Vai!', 'Out on the side, it restarts from there. Drag sideways to turn the arrow toward me, tap TAKE IT and choose the power. Go!', 'Salió por la banda, se reanuda desde ahí. Arrastra hacia los lados para girar la flecha hacia mí, toca SACAR y elige la fuerza. ¡Vamos!', 'Uscita in laterale, si riparte da lì. Trascina di lato per girare la freccia verso di me, tocca BATTI e scegli la forza. Vai!', 'Sortie en touche, ça reprend de là. Glisse sur les côtés pour tourner la flèche vers moi, touche TIRER et choisis la force. Vas-y !')],
    ['Boa! Um lateral bem cobrado mantém a bola com o seu time.', X('Isso. Lateral bem cobrado é bola que continua nossa.', 'That’s it. A well-taken throw-in is a ball that stays ours.', 'Eso. Un saque bien hecho es pelota que sigue siendo nuestra.', 'Così. Una rimessa ben battuta è un pallone che resta nostro.', 'Voilà. Une touche bien jouée, c’est un ballon qui reste à nous.')],
    ['Sem problema, tenta de novo!', X('Tranquilo, de novo.', 'No worries, again.', 'Tranquilo, de nuevo.', 'Tranquillo, di nuovo.', 'Pas grave, encore.')],
    ['E por fim o escanteio: quando a bola sai pela linha de fundo depois de tocar no time que defende, a gente cobra do cantinho. Hora de cruzar na área!', X('Por último, o escanteio: a bola saiu pela linha de fundo depois de tocar em quem defende, a gente cobra do cantinho. Hora de cruzar na área.', 'Finally, the corner: the ball went out over the byline after touching a defender, we take it from the corner. Time to cross into the box.', 'Por último, el córner: la pelota salió por la línea de fondo después de tocar a quien defiende, cobramos desde la esquina. Hora de centrar al área.', 'Infine, il calcio d’angolo: il pallone è uscito sul fondo dopo aver toccato chi difende, battiamo dalla bandierina. È ora di crossare in area.', 'Pour finir, le corner : le ballon est sorti derrière la ligne après avoir touché un défenseur, on le tire du coin. C’est l’heure de centrer dans la surface.')],
    ['Eu vou ficar na área esperando a bola. Você cobra o escanteio do cantinho: mire em mim, escolha a força e cruze!', X('Eu fico na área. Você cobra do cantinho: mira em mim, escolhe a força e cruza.', 'I’ll be in the box. You take it from the corner: aim at me, choose the power and cross.', 'Yo me quedo en el área. Tú cobras desde la esquina: apunta hacia mí, elige la fuerza y centra.', 'Io sto in area. Tu batti dalla bandierina: mira verso di me, scegli la forza e crossa.', 'Je reste dans la surface. Toi, tu tires du coin : vise-moi, choisis la force et centre.')],
    ['Passou longe de mim! Mire em mim, na área. Mais uma tentativa!', X('Passou longe. Mira em mim, na área. Mais uma!', 'Way off. Aim at me, in the box. One more!', 'Pasó lejos. Apunta hacia mí, en el área. ¡Una más!', 'Troppo lontano. Mira verso di me, in area. Un’altra!', 'Trop loin. Vise-moi, dans la surface. Encore une !')],
    ['Perfeito! Agora você conhece as bolas paradas: falta, lateral e escanteio.', X('Perfeito. Falta, lateral e escanteio: agora você conhece as bolas paradas.', 'Perfect. Free kick, throw-in and corner: now you know your set pieces.', 'Perfecto. Tiro libre, saque de banda y córner: ahora conoces las pelotas paradas.', 'Perfetto. Punizione, rimessa e angolo: ora conosci le palle inattive.', 'Parfait. Coup franc, touche et corner : maintenant, tu connais les coups de pied arrêtés.')],
    ['Faltou pontaria! Mire em mim e solte no VERDE, sem exagerar na força. Mais uma tentativa!', X('Faltou pontaria. Mira em mim e solta no VERDE, sem exagerar. Mais uma!', 'Off target. Aim at me and release on GREEN, don’t overdo it. One more!', 'Faltó puntería. Apunta hacia mí y suelta en VERDE, sin exagerar. ¡Una más!', 'Mira sbagliata. Mira verso di me e rilascia sul VERDE, senza esagerare. Un’altra!', 'Pas cadré. Vise-moi et relâche sur le VERT, sans forcer. Encore une !')],
    ['Tudo bem, a gente deixa isso pra depois.', X('Tudo bem, isso a gente treina outro dia.', 'Fine, we’ll train that another day.', 'Está bien, eso lo entrenamos otro día.', 'Va bene, questo lo alleniamo un altro giorno.', 'D’accord, on travaillera ça un autre jour.')],
    // os objetivos que citam o João
    ['DRIBLAR: corra com a bola até o João e toque em DRIBLAR', X('DRIBLAR: corra com a bola até o Seu Damião e toque em DRIBLAR', 'DRIBBLE: run with the ball at Mr. Damião and tap DRIBBLE', 'REGATEAR: corre con la pelota hacia don Damião y toca REGATEAR', 'DRIBBLA: corri col pallone verso il signor Damião e tocca DRIBBLA', 'DRIBBLER : cours avec le ballon vers M. Damião et touche DRIBBLER')],
    ['PASSAR: passe a bola para o João', X('PASSAR: passe a bola para o Seu Damião', 'PASS: pass the ball to Mr. Damião', 'PASAR: pasa la pelota a don Damião', 'PASSA: passa il pallone al signor Damião', 'PASSER : passe le ballon à M. Damião')],
    ['LATERAL: devolva a bola para o João', X('LATERAL: devolva a bola para o Seu Damião', 'THROW-IN: send the ball back to Mr. Damião', 'SAQUE DE BANDA: devuelve la pelota a don Damião', 'RIMESSA: ridai il pallone al signor Damião', 'TOUCHE : renvoie le ballon à M. Damião')],
    ['ESCANTEIO: cruze a bola para o João, na área', X('ESCANTEIO: cruze a bola para o Seu Damião, na área', 'CORNER: cross the ball to Mr. Damião, in the box', 'CÓRNER: centra la pelota a don Damião, en el área', 'ANGOLO: crossa il pallone al signor Damião, in area', 'CORNER : centre le ballon vers M. Damião, dans la surface')],
  ];
  let AULA_MAPA = null, AULA_LINGUA = '';
  // a fala do Damião no lugar da do João (pelo texto traduzido no idioma de agora; o mapa é refeito se o idioma mudar)
  function aulaTroca(txt) {
    const lg = typeof Idioma !== 'undefined' ? Idioma.atual : 'pt';
    if (!AULA_MAPA || AULA_LINGUA !== lg) { AULA_MAPA = new Map(); AULA_LINGUA = lg; for (const [a, b] of AULA) if (b) AULA_MAPA.set(T(a), T(b)); }
    const r = AULA_MAPA.get(txt); if (!r) return txt;
    if (r.indexOf('|') >= 0) { const q = r.split('|'); return fem() ? (q[1] || q[0]) : q[0]; }
    return r;
  }

  // ------------------------------------------------------------------ os pictogramas dos pinos (9 x 9, branco, como os da cidade grande)
  const ICONES = {
    casa: ['....#....', '...###...', '..#####..', '.#######.', '.##...##.', '.##.#.##.', '.##.#.##.', '.........'],
    cafeteria: ['..#.#....', '.#.#.....', '.........', '#######..', '#######.#', '#######.#', '.#####.#.', '..###....'],
    supermercado: ['#........', '.#.......', '.#######.', '.#######.', '..#####..', '..#####..', '.........', '..#...#..'],
    pizzaria: ['#########', '.##.#.##.', '..#####..', '..#.#.#..', '...###...', '...###...', '....#....'],
    restaurante: ['.#.#..##.', '.#.#..##.', '.###..##.', '..#...##.', '..#....#.', '..#....#.', '..#....#.'],
    lanche: ['..#####..', '.#######.', '#########', '.........', '#########', '.........', '.#######.'],
    bar: ['#######..', '#.....#..', '.#...#...', '..#.#....', '...#.....', '...#.....', '.#####...'],
    academia: ['.........', '#.......#', '##.....##', '#########', '##.....##', '#.......#', '.........'],
    hospital: ['...###...', '...###...', '#########', '#########', '#########', '...###...', '...###...'],
    barbearia: ['##....##.', '##...##..', '.##.##...', '..###....', '.##.##...', '#.#..##..', '###...##.'],
    esportiva: ['...###...', '..#.#.#..', '.#######.', '.#.###.#.', '.#######.', '..#.#.#..', '...###...'],
    cinema: ['#########', '#.#.#.#.#', '#########', '#.......#', '#.......#', '#########', '#.#.#.#.#'],
    estudioVioleta: ['......##.', '.....###.', '....###..', '.######..', '.#####...', '..###....', '.##......', '#........'],
    lojaIndigo: ['...##....', '.....#...', '....#....', '...###...', '..#...#..', '.#.....#.', '#########'],
    lago: ['.........', '...###..#', '.#######.', '##.######', '.#######.', '...###..#', '.........'],
    sintetico: ['#########', '#.......#', '#.#####.#', '#.#...#.#', '#.#...#.#', '#.#####.#', '#########'],
    quadra: ['#########', '#...#...#', '#..###..#', '#.##.##.#', '#..###..#', '#...#...#', '#########'],
    varzea: ['.........', '#########', '#.......#', '#.......#', '#.......#', '.........', '.........'],
    treino: ['....#....', '....#....', '...###...', '...###...', '..#####..', '..#####..', '.#######.'],
    praca: ['...###...', '..#####..', '.#######.', '..#####..', '....#....', '....#....', '..#####..'],
    gente: ['..#####..', '..#.#.#..', '..#####..', '...###...', '.#######.', '.#.###.#.', '...#.#...'],
    moradia: ['....#....', '...###...', '..#####..', '.#######.', '..#####..', '..#.#.#..', '..#.###..'],
    escola: ['...####..', '...###...', '...#.....', '..###....', '.#######.', '#########', '#.#.#.#.#', '#########', '####.####'],   // (8.5.2) o bairro
    veterinaria: ['..#...#..', '..#...#..', '#.......#', '#..###..#', '..#####..', '.#######.', '.###.###.'],
    barracao: ['....#....', '..#####..', '#########', '#.#.#.#.#', '#########', '##.....##', '##.....##'],
    oficina: ['.##...##.', '##.....##', '##.....##', '.#######.', '##.....##', '##.....##', '.##...##.'],
    cabana: ['....#....', '..#####..', '#########', '.#.....#.', '.#.###.#.', '.#.###.#.', '.#######.'],
    chacara: ['.##...##.', '.##...##.', '..#####..', '..#.#.#..', '..#####..', '...###...', '...#.#...'],
    terreiro: ['#.......#', '##.....##', '#.#####.#', '.#..#..#.', '....#....', '...###...', '..#####..'],
    mirante: ['#######..', '..#...#..', '..#####..', '...#.#...', '...#.#...', '..#...#..', '.#.....#.'],
    campinho: ['#########', '#.......#', '#.......#', '#...##..#', '#...##..#', '.........', '.........'],
    missao: ['...###...', '...###...', '...###...', '...###...', '...###...', '.........', '...###...'],
  };
  const ICO_URL = {};
  function iconeUrl(k) {
    if (ICO_URL[k]) return ICO_URL[k];
    const c = document.createElement('canvas'); c.width = c.height = 9; const g = c.getContext('2d'), L = ICONES[k] || ICONES.casa; g.fillStyle = '#fff0c8';
    L.forEach((l, y) => { for (let x = 0; x < 9; x++) if (l[x] === '#') g.fillRect(x, y + (9 - L.length) / 2 | 0, 1, 1); });
    return (ICO_URL[k] = c.toDataURL());
  }
  const LOJAS = ['cafeteria', 'supermercado', 'pizzaria', 'restaurante', 'bar', 'academia', 'hospital', 'barbearia', 'esportiva', 'cinema', 'estudioVioleta', 'lojaIndigo', 'escola', 'veterinaria', 'barracao', 'oficina', 'cabana'];   // (8.5.2) os cinco do bairro

  // ------------------------------------------------------------------ a tela (o mapa, a HUD de madeira, o cartão)
  function css() {
    if (document.getElementById('carreiraCss')) return;
    const st = document.createElement('style'); st.id = 'carreiraCss';
    st.textContent = ''
      // o mapa fica ABAIXO da HUD da cidade (o dinheiro, o relógio, a pausa e as missões continuam por cima, z 9) e acima do jogo
      + '#cvMapa{position:fixed;inset:0;z-index:8;overflow:hidden;touch-action:none;cursor:grab;background:#3b2412 repeating-linear-gradient(90deg,rgba(0,0,0,.16) 0 2px,transparent 2px 46px),repeating-linear-gradient(0deg,#4a2e16 0 23px,#3e2612 23px 25px);opacity:0;transition:opacity .25s ease}'
      + '#cvMapa.ilha{background:none;transition:none;cursor:default}#cvMapa.ilha .palco{display:none}#cvHud.ilha .zm{display:none}#cvMapa.ilha .iv.sem .esq{left:8px;top:74px;flex-direction:column;gap:6px}#cvMapa.ilha .iv.sem .lista{left:60px;top:74px;width:min(330px,calc(100% - 134px));max-height:calc(100% - 84px)}body.cvCol #cdEsq .esBt{display:none}body.cvIlha.cvCol #cdEsq .esBt{display:grid;position:absolute;left:0;top:166px}#cdEsq .cvTime{order:-1;padding:0}#cdEsq .cdCel{order:-2}#cdEsq .cvTime i{display:block;width:32px;height:32px;background:center/contain no-repeat;image-rendering:pixelated}body.cvIlha #cdEsq .cdNec{display:none!important}body.cvIlha #cdNotif{right:64px!important}#cvMapa.on{opacity:1}#cvMapa[hidden]{display:none}#cvMapa .palco{position:absolute;left:0;top:0;transform-origin:0 0}'
      + '#cvMapa canvas.foto{display:block;image-rendering:pixelated;box-shadow:0 0 0 4px #2a1206,0 0 0 7px #a8742e,0 6px 0 7px rgba(0,0,0,.45)}'
      + '#cvMapa .noite{position:absolute;inset:0;pointer-events:none;background:rgba(10,14,40,.22)}#cvMapa .noite[hidden]{display:none}'
      + '#cvMapa .chuva{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(105deg,rgba(200,220,255,.0) 0 14px,rgba(200,220,255,.28) 14px 15px);background-size:60px 60px;animation:cvChove .5s linear infinite}#cvMapa .chuva[hidden]{display:none}'
      + '@keyframes cvChove{from{background-position:0 0}to{background-position:-16px 60px}}'
      + '#cvMapa .pin{position:absolute;width:44px;height:44px;margin:0;padding:0;background:none;border:0;cursor:pointer;display:grid;place-items:center;transform-origin:50% 50%;font:700 12px/1.15 var(--font-display,monospace);color:#fff0c8;text-align:center}'
      + '#cvMapa .pin i{display:block;width:26px;height:26px;background:#2a1206 center/calc(100% - 6px) no-repeat;image-rendering:pixelated;border:3px solid #f0a020;box-sizing:border-box;box-shadow:0 3px 0 rgba(0,0,0,.55)}'
      + '#cvMapa .pin.off i{border-color:#8a6a3a;filter:saturate(.4) brightness(.8)}#cvMapa .pin.aqui i{background-color:#a8601a;border-color:#fff0c8}#cvMapa .pin.mis i{background-color:#c8352b;border-color:#ffcf5a;animation:cvPulsa 1s ease-in-out infinite}'
      + '#cvMapa .pin.jogo i{border-color:#8fe04a}@keyframes cvPulsa{50%{transform:scale(1.18)}}'
      + '#cvMapa .pin span,#cvMapa .pin small{display:none}#cvMapa .pin.ab{width:auto;height:auto;min-width:64px;min-height:44px;padding:4px 10px;z-index:3;display:block;background:rgba(42,18,6,.96);border:3px solid #f0a020;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.5);letter-spacing:.03em}'
      + '#cvMapa .pin.ab i{display:none}#cvMapa .pin.ab span{display:block}#cvMapa .pin.ab small{display:block;font:600 12px/1.2 var(--font-body,sans-serif);color:#e8d8b0;margin-top:2px;white-space:normal;max-width:220px}'
      + '#cvMapa .pin.ab.aqui{background:#f0a020;color:#2a1206}#cvMapa .pin.ab.aqui small{color:#2a1206}'
      + '#cvMapa .palco .eu{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#fff0c8;border:3px solid #c8352b;box-sizing:border-box;pointer-events:none;box-shadow:0 0 0 3px rgba(42,18,6,.7)}'
      // a HUD do mapa: o zoom e os botões do dia (madeira, como a HUD da cidadezinha)
      + '#cvHud{position:fixed;inset:0;z-index:9;pointer-events:none;font:700 12px/1.2 var(--font-display,monospace);color:#fff0c8}#cvHud[hidden]{display:none}'
      + '#cvHud .zm{position:absolute;right:max(10px,env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px}'
      + '#cvHud button{pointer-events:auto;cursor:pointer;min-height:44px;box-sizing:border-box;--p:var(--p2,2px);border:solid transparent;border-width:calc(var(--p) * 4);border-image:var(--sp-madeira) 4 fill / calc(var(--p) * 4) stretch;image-rendering:pixelated;background:#5a3618;color:#fff0c8;font:700 12px/1.1 var(--font-display,monospace);letter-spacing:.04em;text-shadow:0 2px 0 #2a1206;padding:2px 10px}'
      + '#cvHud .zm button{width:44px;height:44px;padding:0;font-size:20px}#cvHud button:active{transform:translateY(2px)}'
      + '#cvHud .base{position:absolute;right:max(54px,env(safe-area-inset-right,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;align-items:flex-end}'
      + '#cvHud .base button[hidden]{display:none}'
      // o cartão (perguntas e avisos): acima do preto da cidade, como o da cidade grande
      + '#cvCard{position:fixed;inset:0;z-index:22;display:flex;flex-direction:column;background:rgba(10,6,2,.62);padding:calc(10px + env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));box-sizing:border-box}'
      + '#cvCard .cx{margin:auto;background:#2a1206;border:4px solid #f0a020;color:#fff0c8;width:min(460px,100%);max-height:100%;min-height:0;flex:none;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;box-shadow:0 6px 0 rgba(0,0,0,.45)}'
      + '#cvCard h3{margin:0;font:700 15px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f0a020}#cvCard p{margin:0;font:600 13px/1.4 var(--font-body,sans-serif);white-space:pre-line;color:#f4e6c8}'
      + '#cvCard .ops{display:flex;flex-direction:column;gap:6px;flex:none}#cvCard button{min-height:44px;padding:6px 10px;font:700 13px/1.2 var(--font-display,monospace);background:#4a2a12;color:#fff0c8;border:2px solid #8a5a26;cursor:pointer;text-align:left;display:flex;justify-content:space-between;gap:10px;align-items:center}'
      + '#cvCard button small{font:600 12px/1.2 var(--font-body,sans-serif);color:#e8d8b0;text-align:right;flex:none;max-width:55%}#cvCard button.pri{background:#f0a020;color:#2a1206;border-color:#b8741a}#cvCard button.pri small{color:#2a1206}'
      + '#cvCard .ops.duas{display:grid;grid-template-columns:1fr 1fr;min-height:0;overflow-y:auto;flex:1 1 auto}#cvCard .cx.larga{width:min(640px,100%)}#cvCard button img{width:24px;height:24px;image-rendering:pixelated;flex:none}#cvCard button span{flex:1 1 auto}'
      + '@media (max-height:360px){#cvCard .cx{padding:8px 10px;gap:6px}#cvCard button{min-height:44px;padding:4px 10px}}';
    document.head.appendChild(st);
  }
  const raiz = () => document.getElementById('raizJogo') || document.body;
  // card({ tit, txt, ops: [{ t, sub, pri, off }] }) → o índice escolhido
  function card(o) {
    css();
    return new Promise((ok) => {
      const el = document.createElement('div'); el.id = 'cvCard'; const cx = document.createElement('div'); cx.className = 'cx'; el.appendChild(cx);
      if (o.tit) { const h = document.createElement('h3'); h.textContent = o.tit; cx.appendChild(h); }
      if (o.txt) { const p = document.createElement('p'); p.textContent = o.txt; cx.appendChild(p); }
      const ops = document.createElement('div'); ops.className = o.duas ? 'ops duas' : 'ops'; if (o.duas) cx.className = 'cx larga'; cx.appendChild(ops);
      const fim = (i) => { el.remove(); document.removeEventListener('keydown', tecla, true); ok(i); };
      const lista = o.ops || [{ t: T(TX.ok), pri: true }];
      lista.forEach((op, i) => {
        const b = document.createElement('button'); b.type = 'button'; if (op.pri) b.className = 'pri'; if (op.off) b.disabled = true;
        if (op.fixo) b.style.cssText = 'position:sticky;bottom:0;z-index:1;grid-column:1 / -1;box-shadow:0 6px 0 #2a1206';   // (9.9.0) numa lista comprida, a volta fica sempre à vista
        if (op.ico) { const im = document.createElement('img'); im.src = op.ico; im.alt = ''; b.appendChild(im); }
        const a = document.createElement('span'); a.textContent = op.t; b.appendChild(a); if (op.sub) { const sm = document.createElement('small'); sm.textContent = op.sub; b.appendChild(sm); }
        b.onclick = () => { try { if (typeof Som !== 'undefined' && Som.clique) Som.clique(); } catch (e) { /* sem som */ } fim(i); }; ops.appendChild(b);
      });
      const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fim(lista.length - 1); } };   // Esc = a última opção (cancelar / continuar)
      document.addEventListener('keydown', tecla, true);
      raiz().appendChild(el);
    });
  }

  // ==================================================================== O MÓDULO
  function criar(api) {
    const S = api.S, dd = () => S().dados;
    const M = { vis: false, foto: null, fotoH: -999, suja: true, querMapa: false, ocupado: false, aberto: null, zoom: 1, pan: { x: 0, y: 0 }, tHud: 0, tSt: 0, st: {}, dom: null, hud: null, fixoEl: null, inicio: false, sbMod: null, padEscondido: false, pins: [] };
    const car = () => { const d = dd(); return d.modoCarreira || (d.modoCarreira = { etapa: 'mapa', v: 1 }); };
    const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
    const hh = (h) => api.fmtHora(h);
    const longe = () => { const d = dd(), m = d.metro; return !!(m && m.ativa && m.vila !== d.dia); };   // morando na cidade grande: quem manda é o metropole.js
    const horaAbs = () => ((dd().dia || 1) - 1) * 24 + (dd().hora || 0);
    const gravar = () => { try { api.gravar(dd().ponto || 'chegada'); } catch (e) { /* nada */ } };
    const preto = (v, ms) => api.preto(v, ms);
    const pretoNaTela = () => { const U = api.UI(); return !!(U && U.preto && !U.preto.hidden && !U.preto.classList.contains('claro')); };
    Fases.carregar('serieb').then((m) => { M.sbMod = m; }, () => {});   // o pulo para o dia do jogo (dados.puloB)

    // ------------------------------------------------------------------ os pontos do mapa
    const portaDe = (nome) => (api.PORTAS || []).find((p) => p.nome === nome) || null;
    const fora = (P, d) => ({ x: P.x + Math.cos(P.sai) * d, z: P.z - Math.sin(P.sai) * d });   // o lado da rua (a saída da porta)
    function centroPredio(x, z) {                                       // o meio do prédio que contém o ponto (o pino fica em cima dele, não na porta)
      const L = (S().planta || []).filter((p) => !p.chao && x > p.r.x0 && x < p.r.x1 && z > p.r.z0 && z < p.r.z1).sort((a, b) => (a.r.x1 - a.r.x0) * (a.r.z1 - a.r.z0) - (b.r.x1 - b.r.x0) * (b.r.z1 - b.r.z0));
      return L[0] ? { x: (L[0].r.x0 + L[0].r.x1) / 2, z: (L[0].r.z0 + L[0].r.z1) / 2 } : { x, z };
    }
    const yawOlhando = (dx, dz) => Math.atan2(-dz, dx);
    // (8.1.2) a marca da missão some quando ele chega a 2,2 m dela (cidade.js). Quem chegou cedo, voltou ao mapa e queria ir de novo ficava sem o
    //   pino: enquanto a mesma missão continua valendo, o lugar dela fica guardado aqui
    function marcaAtual() { const s = S(), mq = s.marcaMis && s.marcaMis.txt === s.missao ? s.marcaMis : null, m = s.marca && s.marca.mao ? (s.missao ? mq : null) : s.marca;   /* (9.6.0) o destino que ele marcou à mão (no celular) não é o lugar da missão */ if (m && s.missao) M.ultMarca = { x: m.x, z: m.z, txt: s.missao }; return m || (M.ultMarca && s.missao && M.ultMarca.txt === s.missao ? M.ultMarca : null); }
    function pontos() {
      const L = [], sp = api.SPAWN;
      { const c = centroPredio(sp.x, sp.z - 4); L.push({ k: 'casa', tipo: 'casa', nome: TX.casa, ic: 'casa', pos: { x: sp.x, z: -3.3, yaw: Math.PI / 2 }, pin: { x: c.x, z: c.z, y: 8 } }); }
      for (const n of LOJAS) {
        const P = portaDe(n); if (!P) continue;
        const q = fora(P, 0.55), dentro = fora(P, -4), c = centroPredio(dentro.x, dentro.z);
        L.push({ k: n, tipo: 'porta', P, nome: TX[n], ic: n, pos: { x: q.x, z: q.z, yaw: P.sai + Math.PI }, pin: { x: c.x, z: c.z, y: 6 } });
      }
      { const P = portaDe('lanche');                                    // depois da reforma o seu Valdemar tem o salão (porta); antes, o balcão na rua (ponto fixo)
        const b = (S().assentos || []).filter((a) => a.lanche).sort((a, z) => a.x - z.x), mb = b[Math.floor(b.length / 2)];
        if (P) { const q = fora(P, 0.55), c = centroPredio(fora(P, -3).x, fora(P, -3).z); L.push({ k: 'lanche', tipo: 'porta', P, nome: TX.lanche, ic: 'lanche', pos: { x: q.x, z: q.z, yaw: P.sai + Math.PI }, pin: { x: c.x, z: c.z, y: 4 } }); }
        else if (mb) { const fx = mb.fx || 0, fz = mb.fz || 0, n = Math.hypot(fx, fz) || 1; L.push({ k: 'lanche', tipo: 'fixo', nome: TX.lanche, ic: 'lanche', raio: 4, pos: { x: mb.x - fx / n * 0.75, z: mb.z - fz / n * 0.75, yaw: yawOlhando(fx, fz) }, pin: { x: mb.x, z: mb.z, y: 3 } }); }
      }
      { const Lg = api.LAGO; L.push({ k: 'lago', tipo: 'lago', nome: TX.lago, ic: 'lago', pin: { x: Lg.cx, z: Lg.cz, y: 1 } }); }
      const socs = S().societys || [];
      if (socs[1]) { const F = socs[1]; L.push({ k: 'sintetico', tipo: 'fixo', nome: TX.sintetico, ic: 'sintetico', raio: 12, lista: true, pos: { x: F.gate.out.x, z: F.gate.out.z - 0.4, yaw: -Math.PI / 2 }, pin: { x: F.cx, z: F.cz, y: 1 } }); }
      { const Tr = S().treino, V = api.VZ, b0 = Tr && Tr.bat && Tr.bat[0]; if (Tr && V) { const x0 = Tr.spot ? Tr.spot.x : V.portao.x + 20, z0 = Tr.spot ? Tr.spot.z : V.cz, la = !!(b0 && !b0.oculto && Math.hypot(b0.x - x0, b0.z - z0) < 12), ax = la ? b0.x : x0, az = la ? b0.z : z0;   // (8.1.2, pedido do Herick) dia sim, dia não, a turma treina no gol leste da VÁRZEA (o pino apontava para o society, onde nunca tinha ninguém)
        L.push({ k: 'treino', tipo: 'fixo', nome: TX.treino, ic: 'treino', raio: 4, pos: { x: ax - 1.5, z: az + 1.0, yaw: yawOlhando(1.5, -1.0) }, pin: { x: x0, z: z0, y: 1 } }); } }
      { const r = api.FUTSAL; if (r) L.push({ k: 'quadra', tipo: 'fixo', nome: TX.quadra, ic: 'quadra', raio: 7, pos: { x: -39, z: r.z0 - 1.4, yaw: -Math.PI / 2 }, pin: { x: (r.x0 + r.x1) / 2, z: (r.z0 + r.z1) / 2, y: 1 } }); }
      { const V = api.VZ; if (V && V.portao) L.push({ k: 'varzea', tipo: 'fixo', nome: TX.varzea, ic: 'varzea', raio: 8, pos: { x: V.portao.x, z: V.portao.z - 0.3, yaw: Math.PI / 2 }, pin: { x: V.cx, z: V.cz, y: 1 } }); }
      if (api.PRACA_C) L.push({ k: 'praca', tipo: 'fixo', nome: TX.praca, ic: 'praca', raio: 24, lista: true, pos: { x: api.PRACA_C.x, z: api.PRACA_C.z + 6, yaw: Math.PI / 2 }, pin: { x: api.PRACA_C.x, z: api.PRACA_C.z, y: 1 } });
      if (S().bairro) {                                                  // (8.5.2) o lado de fora do bairro: os bichos, a festa do mês, o mirante e o campinho
        L.push({ k: 'chacara', tipo: 'fixo', nome: TX.chacara, ic: 'chacara', raio: 9, lista: true, pos: { x: -78.2, z: -82.4, yaw: Math.PI / 2 }, pin: { x: -101, z: -76, y: 2 } });
        L.push({ k: 'terreiro', tipo: 'fixo', nome: TX.terreiro, ic: 'terreiro', raio: 3, pos: { x: 3.2, z: 66.6, yaw: -Math.PI / 2 }, pin: { x: -1, z: 80, y: 3 } });
        L.push({ k: 'mirante', tipo: 'fixo', nome: TX.mirante, ic: 'mirante', raio: 3, pos: { x: -116.6, z: 85.6, yaw: Math.PI / 2 }, pin: { x: -117, z: 86, y: 4 } });
        L.push({ k: 'campinho', tipo: 'fixo', nome: TX.campinho, ic: 'campinho', raio: 3, pos: { x: -97.4, z: 81.0, yaw: 0 }, pin: { x: -97, z: 80.4, y: 1 } });
      }
      const mk = marcaAtual();
      // (8.1.2, pedido do Herick) AS CASAS de quem ele já conhece (casas.js) e TODA GENTE que dá para encontrar na rua agora: quem não está
      //   perto de um pino fixo ganha o próprio pino (a Carla no píer, a Júlia correndo, a Rosa indo para casa, o Alcimar, a casa da Lúcia...)
      { const CM = S().casasMod; if (CM && CM.DEF) for (const n in CM.DEF) { try { const D = CM.DEF[n], C = D.casa(); if (!C || !D.visto() || !TX.casas[n]) continue; const lado = C.z != null && C.z < C.sz ? 1 : -1; L.push({ k: n, tipo: 'moradia', nome: TX.casas[n], ic: 'moradia', pos: { x: C.sx, z: C.sz + lado * 0.5, yaw: lado > 0 ? Math.PI / 2 : -Math.PI / 2 }, pin: { x: C.x == null ? C.sx : C.x, z: C.z == null ? C.sz : C.z, y: 4 } }); } catch (e) { /* casa não montada */ } } }
      for (const g of genteNaRua(L, mk)) L.push(g);
      if (mk) L.push({ k: 'missao', tipo: 'missao', nome: TX.missao, ic: 'missao', raio: 7, pos: { x: mk.x, z: mk.z, yaw: 0 }, pin: { x: mk.x, z: mk.z, y: 2 } });
      return L;
    }
    // os alvos que nenhum pino alcança, juntos por lugar (até 4 m) e com no máximo 12 pinos
    function genteNaRua(L, mk) {
      const Pi = api.PIER, D = api.DEQUE_OESTE, C = api.CASA_PESCA, G = [];
      const lago = [{ x: Pi.x0 + 1.0, z: (Pi.z0 + Pi.z1) / 2 }, { x: D.x1 - 1.3, z: (D.z0 + D.z1) / 2 }, { x: (C.x0 + C.x1) / 2, z: C.z1 + 1.3 }];
      const fora_ = [T('Entrar no prédio'), T('Sentar'), T('Sentar no balcão'), T('Levantar')];
      for (const a of todosAlvos()) {
        if (!a || !a.fn || !Number.isFinite(a.x) || !a.txt || fora_.includes(a.txt)) continue;
        if (lago.some((q) => Math.hypot(q.x - a.x, q.z - a.z) <= (a.r || 1) + 0.6)) continue;
        if (L.some((p) => (p.tipo === 'porta' ? Math.hypot(p.P.x - a.x, p.P.z - a.z) < 1.2 : p.tipo === 'fixo' && Math.hypot(p.pos.x - a.x, p.pos.z - a.z) <= p.raio + (a.r || 1)))) continue;
        if (mk && Math.hypot(mk.x - a.x, mk.z - a.z) < 6) continue;
        if (guia() && guia().esperaHerick() && a.txt === T('Falar com o Herick')) continue;   // (8.14.1) ele é a sugestão: o pino dele é o do cinema
        if (a.casa) continue;                                             // a porta de casa tem o pino da casa (quem está na calçada dela, não)
        const g = G.find((q) => Math.hypot(q.x - a.x, q.z - a.z) < 4); if (g) { if (!g.L.some((q) => q.txt === a.txt)) g.L.push(a); } else if (G.length < 12) G.push({ x: a.x, z: a.z, L: [a] });
      }
      return G.map((g) => ({ k: 'g:' + g.L[0].txt, tipo: 'gente', nome: g.L[0].txt, ic: /casa|house|maison/i.test(g.L[0].txt) ? 'moradia' : 'gente', alvos: g.L, pos: { x: g.x, z: g.z, yaw: 0 }, pin: { x: g.x, z: g.z, y: 1.5 } }));
    }
    // o ponto ao lado de um alvo (dentro do alcance do Interagir, virado para ele)
    function aoLado(a, de) { const dx = (de.x - a.x) || 1, dz = (de.z - a.z) || 0, n = Math.hypot(dx, dz) || 1, r = Math.min(1.0, (a.r || 1.4) * 0.55); return { x: a.x + dx / n * r, z: a.z + dz / n * r, yaw: yawOlhando(-dx, -dz) }; }
    const acharAlvo = (txt, x, z) => { M.alvosT = 0; return todosAlvos().filter((a) => a && a.fn && a.txt === txt && Math.hypot(a.x - x, a.z - z) < 60).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] || null; };
    // ------------------------------------------------------------------ os alvos da rua perto de um ponto (o que dá para fazer lá agora)
    function todosAlvos() {                                               // a lista da cidade inteira, guardada por 0,4 s (os pinos perguntam juntos)
      const t0 = performance.now(); if (M.alvosT && t0 - M.alvosT < 400) return M.alvosL;
      let v = []; try { v = api.alvos() || []; } catch (e) { v = []; } M.alvosT = t0; M.alvosL = v; return v;
    }
    function alvosPerto(x, z, raio) {
      const v = todosAlvos();
      const T0 = T('Entrar no prédio');
      return v.filter((a) => a && a.fn && Number.isFinite(a.x) && Math.hypot(a.x - x, a.z - z) <= raio + (a.r || 1) && a.txt !== T0)
        .sort((a, b) => ((b.pri ? 1 : 0) - (a.pri ? 1 : 0)) || (Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)));
    }
    function alvoDaPorta(P) { const v = todosAlvos(); return v.find((a) => a && Math.abs(a.x - P.x) < 0.05 && Math.abs(a.z - P.z) < 0.05) || null; }
    const abertoTxt = (a) => !!a && String(a.txt || '').indexOf(T('Entrar')) === 0;
    // (8.14.1, pedido do Herick) O GUIA (guiaCarreira.js): a sugestão do momento e o que dá para fazer em cada lugar. Arrumar emprego, comer e tomar banho não são mais missão
    const semNota = () => { const m = window.FutebolJS._guiaCarreira; if (m) m.semNota(); };
    function guia() {
      if (M.guia) return M.guia; const m = window.FutebolJS._guiaCarreira; if (!m || !S() || !S().dados) return null;
      return (M.guia = m.criar({ S, car, t, gravar, card, api, statusDe: (k) => { const p = pontos().find((q) => q.k === k); return p ? statusDe(p) : { off: true }; }, ondeFica: (k) => { const p = pontos().find((q) => q.k === k); return p ? p.pin : null; }, nomeDe: (k) => TX[k] || k, focar, ocupado: () => M.ocupado || S().modo !== 'livre', repintar: () => { M.st = {}; pintarHud(); if (ilhaOn()) pintarIlha(); } }));
    }
    // mostra um lugar no mapa e abre o cartão dele (a faixa da sugestão e a lista do celular)
    function focar(k) { const H = ilhaOn() && I_().hud; if (!H) { M.aberto = k; pintarPins(); return; } const p = H._M.pins.find((q) => q.l.id === k); if (!p) return; const I = I_().ilha; I.irPara(p.l.x, p.l.z, Math.max(1.5, I.zoomAtual)); H.escolher(p.l); }
    // o status do pino (o que aparece no rótulo): aberto/fechado, jogo hoje, a missão
    function statusDe(p) {
      try {
        if (p.tipo === 'porta') { const a = alvoDaPorta(p.P); return a ? { off: !abertoTxt(a), txt: abertoTxt(a) ? T(TX.aberto) : a.txt } : { off: true, txt: T(TX.fechadoAgora) }; }
        if (p.tipo === 'missao') { const m = String(S().missao || '').split('\n')[0]; return { txt: m || T(TX.missao), mis: true }; }
        if (p.tipo === 'casa') return { txt: '' };
        if (p.tipo === 'moradia') return { txt: T(TX.visitar) };
        if (p.tipo === 'gente') return { txt: p.alvos.slice(1, 3).map((a) => a.txt).join(' · ') };
        if (p.k === 'treino') { const ag = api.turmaAgora ? api.turmaAgora() : null; if (ag && alvosPerto(p.pos.x, p.pos.z, p.raio).length) return { txt: t(TX.treinoAte, hh(ag.fim % 24)) };   // (8.1.2) dia sim, dia não
          const px = api.proximaTurma ? api.proximaTurma() : null; if (px) { const k = px.dia - (dd().dia || 1); return { off: true, txt: t(TX.treinoDia, k <= 0 ? T(TX.treinoHj) : k === 1 ? T(TX.treinoAm) : T(DIAS[(((px.dia - 1) % 7) + 7) % 7]), hh(px.ini % 24)) }; } }
        if (p.k === 'sintetico' || p.k === 'quadra') { const tn = S().torneios, id = p.k === 'sintetico' ? 'sin' : 'fut', F = tn && tn._fns; const g = F ? F.jogoDeHoje(id) : null; if (g) { const C = F.camp(id), h = F.horaDa(C, g.r, F.DEF[id]); return { txt: t(TX.jogoHoje, hh(h)), jogo: true }; } }
        if (p.k === 'varzea') { const vz = S().varzea, F = vz && vz._fns, g = F ? F.jogoDeHoje() : null; if (g) return { txt: t(TX.jogoHoje, hh(g.r % 2 ? 10 : 14)), jogo: true }; }
        if (p.k === 'sintetico') { const f = api.fut ? api.fut() : null, A = f && f.agenda; if (A && !A.feito && A.dia === dd().dia) return { txt: t(TX.jogoHoje, hh(A.hora)), jogo: true }; }
        if (p.raio) { let v = alvosPerto(p.pos.x, p.pos.z, p.raio); if (p.lista) { const L = listar(v); v = L.length ? L : v.filter((a) => !naPorta(a)); } return { txt: v.length ? v[0].txt : '' }; }   // (9.6.0) sem ninguém também dá para ir: ele anda por lá
      } catch (e) { /* sem status */ }
      return { txt: '' };
    }

    // ------------------------------------------------------------------ a FOTO da cidadezinha (uma renderização só, numa câmera ortográfica)
    // (8.7.0, pedido do Herick) A ILHA no lugar da foto (mapaIlha.js): os mesmos pontos, estados e cartões; muda o que está embaixo deles.
    //   Sem o arquivo (não baixou), o mapa continua sendo a foto.
    const ilhaOn = () => !!(S() && S().mapaIlha && window.FutebolJS._ilhaBase), I_ = () => S().mapaIlha._M, DA_ILHA = { sintetico: 'society2', treino: '' };
    const naIlha = (p) => { const id = DA_ILHA[p.k] != null ? DA_ILHA[p.k] : p.k; return (id && window.FutebolJS._ilhaVila.LUGARES.find((l) => l.id === id)) || null; };
    function lugaresIlha() {
      const aqui = car().onde || 'casa', A = S().mapaIlha.agenda(), L = [], usados = new Set(), PR = { missao: 4, jogo: 3, encontro: 2, evento: 1 };
      for (const p of pontos()) {
        const st = M.st[p.k] || (M.st[p.k] = statusDe(p)), l = naIlha(p), id = l ? l.id : p.k, mine = A.filter((q) => q.id === id).sort((a, b) => PR[b.selo] - PR[a.selo]), a0 = mine[0]; mine.forEach((q) => usados.add(q)); 
        const q = { id: p.k, p, nome: T(p.nome), ico: l ? l.ico : p.ic, x: l ? l.x : p.pin.x, z: l ? l.z : p.pin.z, y: l ? l.y : (p.pin.y || 1) + 4, pri: l ? l.pri : p.tipo === 'gente' ? 52 : 60, casa: p.tipo === 'moradia', detalhe: p.tipo === 'gente', faz: guia() ? guia().faz(p.k) : '', estado: p.tipo === 'missao' ? '' : st.txt || '', fechado: !!st.off, aqui: aqui === p.k };
        if (a0) { q.horas = mine.map((m) => m.hora).filter(Boolean); q.selo = a0.selo; q.seloHora = a0.hora; q.seloTx = mine.map((m, i) => (i && m.hora ? m.hora + ' ' : '') + m.tx).join(' · '); } else if (st.jogo) { q.selo = 'jogo'; q.seloTx = st.txt; q.estado = ''; } else if (st.mis) { q.selo = 'missao'; q.seloTx = st.txt; }
        const sg = guia() ? guia().noPino(p.k) : ''; if (sg) { q.destaque = true; q.fechado = false; if (!q.selo || q.selo === 'evento') { q.selo = 'missao'; q.seloHora = ''; q.seloTx = sg; } } L.push(q);   // (8.14.1) a sugestão pisca
      }
      A.forEach((q, i) => { if (!usados.has(q) && q.id !== 'missao' && !(q.selo === 'missao' && L.some((l) => l.id === 'missao'))) L.push({ id: 'aviso' + i, semPino: true, nome: '', selo: q.selo, seloHora: q.hora, seloTx: q.tx }); });
      return L;
    }
    function pintarIlha() { const H = I_().hud; if (!H) return; const L = lugaresIlha(), k = L.map((l) => [l.id, l.x | 0, l.z | 0, l.fechado ? 1 : 0, l.aqui ? 1 : 0, l.estado, l.selo, l.seloTx, l.destaque ? 1 : 0].join()).join('|'); if (k !== M.kIlha) { M.kIlha = k; H.lugares(L); } }
    function mostrarIlha() {
      M.cartao = M.listaOn = false; semNota(); if (guia()) guia().bloquear(false);
      const D = montarDom(); D.el.classList.add('ilha'); D.hud.classList.add('ilha'); M.kIlha = ''; { const b = D.hud.querySelector('.base'); if (b) b.style.visibility = ''; document.body.classList.remove('ivEsp'); }   /* o painel do Esperar até pode ter sido fechado por uma cena */  S().mapaIlha.mostrar(D.el, { lugares: [], tempoIr: (l) => (l.p ? minutosDe(l.p) : null), rotuloIr: (l) => T(l.p && l.p.tipo === 'missao' ? TX.irEsperar : TX.ir), aoPainel: (sim) => { const b = D.hud.querySelector('.base'); if (b) b.style.visibility = sim ? 'hidden' : ''; document.body.classList.toggle('ivEsp', !!sim); if (guia()) guia().bloquear(sim); }, ateQuando: () => S().mapaIlha.ateQuando(), aoEsperar: async (h) => { if (M.ocupado || S().modo !== 'livre') return; M.ocupado = true; try { await S().mapaIlha.esperar(h); } finally { M.ocupado = false; M.suja = true; M.st = {}; M.tHud = 0; } }, aoIr: (l) => { if (l.p && !M.ocupado && S().modo === 'livre') tocar(l.p); }, aoEscolher: (l) => { const b = D.hud.querySelector('.base'); if (b) b.style.visibility = l ? 'hidden' : ''; M.cartao = !!l; if (guia()) guia().bloquear(M.cartao || M.listaOn); }, aoLista: (ab) => { M.listaOn = ab; if (guia()) guia().bloquear(M.cartao || ab); }, tema: 'sem', medidas: [40, 64, 40, 40] }); pintarIlha();
    }
    const minutosDe = (p) => { if (p.tipo === 'lago') return 30; const pos = p.pos || (p.alvos && p.alvos[0]); return pos ? minutosAte(pos) || null : null; };
    function fotografar() {
      if (ilhaOn()) { M.suja = false; M.fotoH = horaAbs(); return; }
      const R = api.renderer(), sc = api.cena3d(), G = api.grupoCidade(), s = S(), J = s.jog, OX = api.OX || 6000;
      const zB = s.bairro ? 94 : 80, W = 1280, H = s.bairro ? 850 : 760;   // (8.5.2) com o bairro, a cidade vai até a cerca
      const Eq = s.entorno && s.entorno._M, pano = Eq ? [Eq.pan, Eq.luz, Eq.nuv].filter((o) => o && o.visible) : [];   // (8.5.2) a serra e as nuvens do horizonte passavam por cima do mapa
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000), alvo = new THREE.Vector3(OX, 0, 4), pitch = 0.98, dist = 600;
      cam.position.set(alvo.x, Math.sin(pitch) * dist, alvo.z + Math.cos(pitch) * dist); cam.lookAt(alvo); cam.updateMatrixWorld();
      // enquadra a cidade (x de -128 a 128, z de -80 a 80, até 14 m de altura) na proporção da foto
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const v = new THREE.Vector3(), inv = cam.matrixWorldInverse;
      for (const x of [-128, 128]) for (const y of [0, 14]) for (const z of [-zB, zB]) { v.set(OX + x, y, z).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      let w = x1 - x0, h = y1 - y0; const cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2; if (w / h > W / H) h = w * H / W; else w = h * W / H;
      cam.left = cxm - w / 2; cam.right = cxm + w / 2; cam.top = cym + h / 2; cam.bottom = cym - h / 2; cam.updateProjectionMatrix();
      const antes = { g: G.visible, fog: sc.fog, j: J.m.raiz.visible, a: J.anel ? J.anel.visible : false, sa: s.setaAlvo ? s.setaAlvo.visible : false, mk: s.marca3d && s.marca3d.g ? s.marca3d.g.visible : false };
      const rt = new THREE.WebGLRenderTarget(W, H); try { rt.texture.encoding = R.outputEncoding; } catch (e) { /* r128 */ }
      const px = new Uint8Array(W * H * 4);
      try {
        if (s.bairro) s.bairro.tudo(true); for (const o of pano) o.visible = false; G.visible = true; sc.fog = null; J.m.raiz.visible = false; if (J.anel) J.anel.visible = false; if (s.setaAlvo) s.setaAlvo.visible = false; if (s.marca3d && s.marca3d.g) s.marca3d.g.visible = false;
        R.setRenderTarget(rt); R.clear(); R.render(sc, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, px);
      } finally {
        R.setRenderTarget(null); rt.dispose(); if (s.bairro) s.bairro.tudo(false); for (const o of pano) o.visible = true;
        G.visible = antes.g; sc.fog = antes.fog; J.m.raiz.visible = antes.j; if (J.anel) J.anel.visible = antes.a; if (s.setaAlvo) s.setaAlvo.visible = antes.sa; if (s.marca3d && s.marca3d.g) s.marca3d.g.visible = antes.mk;
      }
      const cv = M.dom && M.dom.cv ? M.dom.cv : document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'foto';
      const g = cv.getContext('2d'), img = g.createImageData(W, H);
      for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
      g.putImageData(img, 0, 0);
      const proj = (x, y, z) => { v.set(OX + x, y, z).project(cam); return { u: (v.x + 1) / 2 * W, v: (1 - v.y) / 2 * H }; };
      M.foto = { cv, W, H, proj }; M.fotoH = horaAbs(); M.suja = false;
    }

    // ------------------------------------------------------------------ o mapa na tela
    function montarDom() {
      css();
      if (M.dom) return M.dom;
      const el = document.createElement('div'); el.id = 'cvMapa'; el.hidden = true;
      const palco = document.createElement('div'); palco.className = 'palco'; el.appendChild(palco);
      const noite = document.createElement('div'); noite.className = 'noite'; noite.hidden = true;
      const chuva = document.createElement('div'); chuva.className = 'chuva'; chuva.hidden = true;
      const eu = document.createElement('div'); eu.className = 'eu';
      const hud = document.createElement('div'); hud.id = 'cvHud'; hud.hidden = true;
      hud.innerHTML = '<div class="zm"><button type="button" class="zi">+</button><button type="button" class="zo">\u2212</button></div><div class="base"><button type="button" class="pj" hidden></button><button type="button" class="av"></button></div>';
      raiz().append(el, hud);
      M.dom = { el, palco, noite, chuva, eu, cv: null, hud };
      hud.querySelector('.zi').onclick = () => zoomar(M.zoom * 1.35); hud.querySelector('.zo').onclick = () => zoomar(M.zoom / 1.35);
      hud.querySelector('.av').onclick = () => { if (!M.ocupado) avancarDia(); };
      hud.querySelector('.pj').onclick = () => { if (!M.ocupado) irParaJogo(); };
      // (9.6.5, pedido do Herick) o time ao lado do celular, com o escudo: era o botão "Time", embaixo. A coluna da esquerda (cvCol) só vale no modo carreira
      const tm = document.createElement('button'); tm.type = 'button'; tm.className = 'cdQuad cvTime'; tm.hidden = true; tm.innerHTML = '<i></i>'; tm.onclick = () => { if (M.ocupado || !M.vis || S().modo !== 'livre') return; try { if (typeof Som !== 'undefined' && Som.clique) Som.clique(); } catch (e) { /* sem som */ } gerenciarTime(); };
      api.UI().cel2.after(tm); M.dom.tm = tm; document.body.classList.add('cvCol');
      // arrastar move o mapa; pinça e rodinha dão zoom; um toque no vazio fecha o rótulo aberto
      const dedos = new Map(); let d0 = 0, z0 = 1, andou = 0;
      el.onpointerdown = (e) => { if (ilhaOn() || e.target.closest('.pin')) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } andou = 0; if (dedos.size === 2) { const [a, c] = [...dedos.values()]; d0 = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1; z0 = M.zoom; } };
      el.onpointermove = (e) => { const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); andou += Math.abs(dx) + Math.abs(dy);
        if (dedos.size === 2) { const [q, c] = [...dedos.values()]; zoomar(z0 * Math.hypot(q[0] - c[0], q[1] - c[1]) / d0, (q[0] + c[0]) / 2, (q[1] + c[1]) / 2); } else if (dedos.size === 1) { M.pan.x += dx; M.pan.y += dy; aplicarPalco(); } };
      el.onpointerup = el.onpointercancel = (e) => { dedos.delete(e.pointerId); if (andou < 8 && M.aberto && !e.target.closest('.pin')) { M.aberto = null; pintarPins(); } };
      el.onwheel = (e) => { if (ilhaOn()) return; e.preventDefault(); zoomar(M.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); };
      return M.dom;
    }
    const zMin = () => { const F = M.foto; if (!F) return 0.3; return Math.min(AREA.w / F.W, AREA.h / F.H) * 0.92; };
    function zoomar(z, cx, cy) {
      const F = M.foto; if (!F) return; const z1 = clamp(z, zMin(), 3.2), ax = cx == null ? AREA.w / 2 : cx, ay = cy == null ? AREA.h / 2 : cy;
      const wx = (ax - M.pan.x) / M.zoom, wy = (ay - M.pan.y) / M.zoom; M.zoom = z1; M.pan.x = ax - wx * z1; M.pan.y = ay - wy * z1; aplicarPalco();
    }
    function aplicarPalco() {
      const F = M.foto, D = M.dom; if (!F || !D) return;
      const w = F.W * M.zoom, h = F.H * M.zoom, mx = AREA.w * 0.35, my = AREA.h * 0.35;   // a foto nunca sai inteira da tela
      M.pan.x = w <= AREA.w ? (AREA.w - w) / 2 : clamp(M.pan.x, AREA.w - w - mx, mx);
      M.pan.y = h <= AREA.h ? (AREA.h - h) / 2 : clamp(M.pan.y, AREA.h - h - my, my);
      D.palco.style.transform = 'translate(' + M.pan.x.toFixed(1) + 'px,' + M.pan.y.toFixed(1) + 'px) scale(' + M.zoom.toFixed(4) + ')';
      const k = (1 / M.zoom).toFixed(4); for (const P of M.pins) P.b.style.transform = 'translate(-50%,-50%) scale(' + k + ')'; D.eu.style.transform = 'scale(' + k + ')';
      espalharPins();
    }
    // os pinos não se sobrepõem: quem encosta em outro desce um pouco (na escala da tela)
    function espalharPins() {
      const L = M.pins.filter((P) => !P.b.hidden), z = M.zoom, lim = 46 / z;
      for (const P of L) { P.dy = 0; }
      for (let it = 0; it < 6; it++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], b = L[j], dx = Math.abs(a.u - b.u), dy = (b.v + b.dy) - (a.v + a.dy);
        if (dx < lim && Math.abs(dy) < lim) { const m = (lim - Math.abs(dy)) / 2 + 0.5 / z, s = dy >= 0 ? 1 : -1; a.dy -= m * s; b.dy += m * s; }
      }
      for (const P of L) P.b.style.top = (P.v + P.dy).toFixed(1) + 'px';
    }
    function montarPins() {
      if (ilhaOn()) { M.st = {}; pintarIlha(); return; }
      const D = M.dom, F = M.foto; if (!D || !F) return;
      D.palco.replaceChildren(F.cv, D.noite, D.chuva, D.eu); M.pins = [];
      for (const p of pontos()) {
        const q = F.proj(p.pin.x, p.pin.y || 0, p.pin.z);
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pin'; b.innerHTML = '<i></i><span></span><small></small>';
        b.firstChild.style.backgroundImage = 'url(' + iconeUrl(p.ic) + ')'; b.setAttribute('aria-label', T(p.nome));
        b.style.left = q.u.toFixed(1) + 'px'; b.style.top = q.v.toFixed(1) + 'px';
        b.onclick = (e) => { e.stopPropagation(); if (M.ocupado || S().modo !== 'livre') return; try { if (typeof Som !== 'undefined' && Som.clique) Som.clique(); } catch (er) { /* sem som */ }
          if (M.aberto === p.k) { tocar(p); return; } M.aberto = p.k; pintarPins(); };
        D.palco.appendChild(b); M.pins.push({ p, b, u: q.u, v: q.v, dy: 0 });
      }
      M.pinsK = pontos().map((p) => p.k).join();
      pintarPins(); aplicarPalco();
    }
    // quem anda na rua muda de lugar: o pino acompanha
    function atualizarGente() {
      const F = M.foto; if (!F || !M.pins.some((P) => P.p.tipo === 'gente')) return; const L = pontos();
      for (const P of M.pins) { if (P.p.tipo !== 'gente') continue; const q = L.find((x) => x.k === P.p.k); if (!q) continue; P.p = q; const o = F.proj(q.pin.x, q.pin.y, q.pin.z); P.u = o.u; P.v = o.v; P.b.style.left = o.u.toFixed(1) + 'px'; }
    }
    function pintarPins() {
      if (ilhaOn()) { pintarIlha(); return; }
      const aqui = car().onde || 'casa';
      for (const P of M.pins) {
        const p = P.p, st = M.st[p.k] || (M.st[p.k] = statusDe(p)), ab = M.aberto === p.k, b = P.b;
        b.classList.toggle('ab', ab); b.classList.toggle('off', !!st.off); b.classList.toggle('aqui', aqui === p.k); b.classList.toggle('mis', !!st.mis); b.classList.toggle('jogo', !!st.jogo);
        b.hidden = !!(p.so && st.off && !ab);                        // a praça só aparece quando tem coisa acontecendo (a feira, o pagode)
        b.querySelector('span').textContent = T(p.nome) + (aqui === p.k ? ' · ' + T(TX.aqui) : '');
        b.querySelector('small').textContent = st.txt || '';
        b.style.zIndex = ab ? 3 : st.mis ? 2 : 1;
      }
      // você: o lugar onde ele está agora
      const s = S(), J = s.jog, F = M.foto; if (F && J) { const q = F.proj(J.x, 0.5, J.z); M.dom.eu.style.left = q.u.toFixed(1) + 'px'; M.dom.eu.style.top = q.v.toFixed(1) + 'px'; }
      espalharPins();
    }
    function pintarHud() {
      const D = M.dom; if (!D) return;
      const av = D.hud.querySelector('.av'), pj = D.hud.querySelector('.pj'), tm = D.tm, PA = posicaoApi(), k = PA && M.vis ? dd().pro.clube : ''; tm.hidden = !k; if (k && M.escK !== k) { M.escK = k; let u = ''; try { u = S().serieb.metro.escudo(k).toDataURL(); } catch (e) { u = ''; } tm.firstChild.style.backgroundImage = u ? 'url(' + u + ')' : ''; tm.setAttribute('aria-label', T(TX.time)); tm.title = T(TX.time); }
      av.textContent = T(TX.curAv); av.setAttribute('aria-label', T(TX.avancar));
      const I = puloInfo(); pj.hidden = !I; if (I) { pj.textContent = T(TX.curPj); pj.setAttribute('aria-label', T(TX.irJogo)); }
      D.hud.querySelector('.zi').setAttribute('aria-label', T(TX.zMais)); D.hud.querySelector('.zo').setAttribute('aria-label', T(TX.zMenos));
      if (guia()) guia().pintar(D.hud, M.vis && !M.ocupado && !M.abrindo && !!car().dica && S().modo === 'livre');
      const h = dd().hora; D.noite.hidden = !(h >= 19 || h < 5.5);
      let ch = false; try { ch = !!(window.TempoCidade && window.TempoCidade.chovendo && window.TempoCidade.chovendo()); } catch (e) { ch = false; } D.chuva.hidden = !ch;
      if ((M.tSt -= 0.5) <= 0) { M.tSt = 2; M.st = {}; if (ilhaOn()) pintarIlha(); else if (M.pinsK !== pontos().map((p) => p.k).join()) montarPins(); else { atualizarGente(); pintarPins(); } }
    }
    // (8.14.1, defeito do Herick: "a informação sobre a cidadezinha aparece antes da tela de carregamento acabar") só depois de o preto e a imagem saírem
    async function telaAberta() { for (let i = 0; i < 80 && S(); i++) { const a = document.getElementById('espArte'); if (!pretoNaTela() && (!a || a.hidden)) return; await api.esperar(100); } }
    async function dicaDoMapa() { if (car().dica) return; car().dica = true; gravar(); await telaAberta(); await api.esperar(350); await card({ tit: T(TX.mapa), txt: T(TX.dica) }); }
    async function abrirMapa() {
      if (M.ocupado) return; M.ocupado = true;
      try {
        const s = S(); s.travaPasso = true; if (s.jog.sentado) try { api.levantar(); } catch (e) { /* nada */ }
        if (!M.foto || M.suja || Math.abs(horaAbs() - M.fotoH) > 1) fotografar();
        const D = montarDom(); M.st = {}; M.tSt = 2; montarPins();
        if (ilhaOn()) { mostrarMapa(true); pintarHud(); if (!M.abrindo) await dicaDoMapa(); return; }
        if (!M.zoomOk) { M.zoomOk = true; M.zoom = Math.max(zMin(), AREA.w / M.foto.W); const q = M.foto.proj(s.jog.x, 0, s.jog.z); M.pan.x = AREA.w / 2 - q.u * M.zoom; M.pan.y = AREA.h / 2 - q.v * M.zoom; }
        aplicarPalco(); mostrarMapa(true); pintarHud();
        if (!M.abrindo) await dicaDoMapa();
      } catch (e) { console.warn('[Carreira] mapa:', e); }
      finally { M.ocupado = false; }
    }
    function mostrarMapa(sim) {
      const D = M.dom, G = api.grupoCidade(); if (!D) return;
      M.vis = !!sim; D.el.hidden = !sim; D.hud.hidden = !sim;
      if (ilhaOn()) { if (sim) mostrarIlha(); else S().mapaIlha.esconder(); document.body.classList.toggle('cvIlha', !!sim); }
      if (sim) { requestAnimationFrame(() => D.el.classList.add('on')); if (G) G.visible = false; }
      else { D.tm.hidden = true; M.abreCtl = true; D.el.classList.remove('on'); if (G && !S().dentro) G.visible = true; }
    }

    // ------------------------------------------------------------------ ir a um lugar
    function minutosAte(pos) { const J = S().jog, d = Math.hypot(pos.x - J.x, pos.z - J.z); return d < 6 ? 0 : 30; }   // (8.7.0, pedido do Herick) toda ida gasta o tempo padrão: 30 minutos (antes, de 2 a 6 conforme a distância)
    async function viajar(p, pos, min) {
      min = await andarNaIlha(pos, min);                                  // (8.7.0) com a ilha na tela, ele anda até lá enquanto o tempo passa
      if (M.vis) mostrarMapa(false);
      await preto(true, 260);
      const s = S(), J = s.jog; if (J.sentado) try { api.levantar(); } catch (e) { /* nada */ }
      if (s.mapaIlha && s.mapaIlha.arruma) pos = Object.assign({}, pos, s.mapaIlha.arruma(pos));   // (9.6.0) ele anda na chegada: nunca encostado numa cerca nem dentro de um banco
      J.rota = null; J.andando = false; J.correndo = false; J.x = pos.x; J.z = pos.z; J.yaw = J.yawAlvo = pos.yaw || 0; J.y = api.altura(J.x, J.z);
      if (min) api.tickHorario(min / 60 / api.H_POR_S);
      if (p) car().onde = p.k;
      s.cam.yaw = Math.atan2(-Math.cos(J.yaw), Math.sin(J.yaw)); s.cam.snap = true;   // a câmera atrás dele, olhando para onde ele olha
      M.suja = true; M.alvosT = 0;
    }
    // (8.7.0) a viagem na ilha: o boneco pelo caminho das ruas e o relógio correndo junto (um toque adianta). Devolve os minutos que ainda faltam gastar
    const CANCELOU = { cancelou: true };
    async function andarNaIlha(pos, min) {
      const I = ilhaOn() && M.vis && I_().ilha; if (!I || !min) return min; const J = S().jog; let gasto = 0, pts = [[J.x, J.z]]; try { pts = pts.concat(api.caminhoRede(J.x, J.z, pos.x, pos.z).map((q) => [q.x, q.z])); } catch (e) { /* em linha reta */ }
      pts.push([pos.x, pos.z]); pts = pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 0.5); let T0 = 0; for (let i = 1; i < pts.length; i++) T0 += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const seg = Math.max(1.2, Math.min(3, T0 / 55)), id = setInterval(() => { const q = S(); if (!q || !q.ativo || q.modo !== 'livre' || gasto >= 10) return; gasto++; api.tickHorario(min / 600 / api.H_POR_S); }, seg * 100);
      if (I_().hud) I_().hud.escolher(null); let fim = false, parou = false;
      // (9.6.0) uma cena, uma ligação ou a madrugada começou no meio da viagem: ela manda. A viagem é cancelada (antes o modo ficava preso esperando o boneco do mapa chegar) e o mapa volta depois
      const vigia = (async () => { while (!fim) { const q = S(); if (!q || !q.ativo || q.modo !== 'livre' || !M.vis) { parou = true; return; } await api.esperar(120); } })();
      try { await Promise.race([I.viajar(pts, seg), vigia]); } catch (e) { /* segue direto */ } finally { fim = true; clearInterval(id); } if (parou) { try { I.pularViagem(); } catch (e) { /* nada */ } M.querMapa = true; throw CANCELOU; } return min * (10 - gasto) / 10;
    }
    async function rodarAlvo(a) {                                         // o mesmo que o Interagir da cidade faz
      const s = S(); s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ } api.aviso('');
      try { await a.fn(a); } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } }
      const s2 = S(); if (s2 && s2.ativo && s2.modo === 'cena') { const U = api.UI(); if (!U || !U.ficha || U.ficha.hidden) api.liberar(); }
    }
    async function tocar(p) {
      if (M.ocupado) return; M.ocupado = true; M.aberto = null;
      try {
        if (p.tipo === 'porta') await irPorta(p);
        else if (p.tipo === 'casa') await irCasa(p);
        else if (p.tipo === 'lago') await irLago(p);
        else if (p.tipo === 'missao') await irMissao(p);
        else if (p.tipo === 'moradia') await irMoradia(p);
        else if (p.tipo === 'gente') await irGente(p);
        else await irFixo(p);
      } catch (e) { if (e === CANCELOU) return; console.warn('[Carreira] ponto:', e); try { await preto(false, 200); } catch (e2) { /* nada */ } }
      finally { M.ocupado = false; if (M.vis) pintarPins(); }
    }
    async function confirmar(p, pos, extra) {
      const min = minutosAte(pos); if (ilhaOn() && M.vis) return { min };   // (8.7.0) o cartão da ilha já mostrou o lugar, o tempo e o que tem lá: o botão Ir é a confirmação
      const r = await card({ tit: t(TX.irQ, T(p.nome)), txt: [min ? t(TX.aPe, min) : '', extra || ''].filter(Boolean).join('\n'), ops: [{ t: T(TX.ir), pri: true }, { t: T(TX.cancelar) }] });
      return r === 0 ? { min } : null;
    }
    async function irPorta(p) {
      if (p.k === 'cinema' && guia() && guia().esperaHerick()) { M.alvosT = 0; const h = todosAlvos().find((x) => x && x.fn && x.txt === T('Falar com o Herick')); if (h) { await irAlvo(p, h); return; } }   // (8.14.1) ele espera do lado de fora
      const c = await confirmar(p, p.pos); if (!c) return;
      await viajar(p, p.pos, c.min);
      const a2 = alvoDaPorta(p.P);
      if (!a2 || !abertoTxt(a2)) { await preto(false, 300); api.aviso(a2 ? a2.txt : T(TX.fechadoAgora)); setTimeout(() => { if (S() && S().modo === 'livre') api.aviso(''); }, 2600); return; }   // (9.6.0) fechado: ele fica na porta e anda por ali
      if (guia()) guia().chegou(p.k);
      await rodarAlvo(a2);                                                // a porta abre o lugar (entrarEm: a própria cidade clareia a tela)
      if (!S().dentro) await preto(false, 300);
    }
    async function irCasa(p) {
      const c = await confirmar(p, p.pos); if (!c) return;
      await viajar(p, p.pos, c.min);
      const v = alvosPerto(p.pos.x, p.pos.z, 2.5).filter((a) => a.pri);    // a Lúcia esperando no portão (o encontro no prédio): fica ali para escolher
      if (v.length) { await preto(false, 300); return; }
      if (guia()) guia().chegou('casa');
      try { await api.entrarNoPredio(); } catch (e) { console.warn('[Carreira] prédio:', e); await preto(false, 300); }
    }
    // (9.6.0, pedido do Herick) chegou, ele ANDA: o lago, a praça, os campos e o resto da rua não perguntam mais onde ficar nem com quem falar. O lugar abre com ele na entrada
    async function irLago(p) { const Pi = api.PIER, pos = { x: Pi.x1 + 1.4, z: (Pi.z0 + Pi.z1) / 2, yaw: Math.PI }; await viajar(p, pos, minutosAte(pos)); chegou(p.k); await preto(false, 350); }
    async function irFixo(p) { const c = await confirmar(p, p.pos); if (!c) return; await viajar(p, p.pos, c.min); chegou(p.k); await preto(false, 350); }
    const naPorta = (a) => (api.PORTAS || []).some((P) => Math.hypot(P.x - a.x, P.z - a.z) < 1.2);   // as lojas têm o próprio pino
    const listar = (v) => { const L = []; for (const a of v) if (![T('Sentar'), T('Sentar no balcão')].includes(a.txt) && !naPorta(a) && !L.some((q) => q.txt === a.txt)) L.push(a); return L.slice(0, 10); };
    // (8.1.2) vai até um alvo da rua e já faz a ação dele. Quem anda pode ter saído do lugar: procura de novo na chegada
    async function irAlvo(p, a) {
      let pos = aoLado(a, S().jog); const min = minutosAte(pos);
      await viajar(p.tipo === 'gente' ? null : p, pos, min);
      const b = acharAlvo(a.txt, a.x, a.z);
      if (!b) { chegou(p.k); await preto(false, 300); await card({ txt: t(TX.foiEmbora) }); return; }
      pos = aoLado(b, S().jog); const J = S().jog; J.x = pos.x; J.z = pos.z; J.y = api.altura(J.x, J.z); J.yaw = J.yawAlvo = pos.yaw; S().cam.yaw = Math.atan2(-Math.cos(J.yaw), Math.sin(J.yaw)); S().cam.snap = true;
      chegou(p.k); await preto(false, 350);
      const cam = S().cam, d0 = cam.dist; cam.dist = Math.min(d0, 5.2);     // de perto: quem fala aparece mesmo no meio da feira
      try { await rodarAlvo(b); } finally { if (S() && S().cam) S().cam.dist = d0; }
    }
    async function irGente(p) {
      let a = p.alvos[0];
      if (p.alvos.length > 1) { const r = await card({ tit: p.nome, txt: T(TX.oQue), ops: p.alvos.map((q) => ({ t: q.txt })).concat([{ t: T(TX.cancelar) }]) }); a = p.alvos[r]; if (!a) return; }
      else { const min = minutosAte(aoLado(a, S().jog)), r = await card({ tit: a.txt, txt: min ? t(TX.aPe, min) : '', ops: [{ t: T(TX.ir), pri: true }, { t: T(TX.cancelar) }] }); if (r !== 0) return; }
      await irAlvo(p, a);
    }
    async function irMoradia(p) {
      const c = await confirmar(p, p.pos); if (!c) return;
      await viajar(p, p.pos, c.min); chegou(p.k); await preto(false, 300);
      const s = S(); s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      try { await s.casasMod.entrar(p.k); } catch (e) { console.warn('[Carreira] casa:', e); }   // (a casa decide: o convite, o interfone, "ainda não")
      const q = S(); if (q && q.ativo && q.modo === 'cena') api.liberar();
    }
    async function irMissao(p) {
      const mk = marcaAtual(); if (!mk) return;
      const v = alvosPerto(mk.x, mk.z, p.raio || 7), txtM = String(S().missao || '').trim();
      let pos = { x: mk.x, z: mk.z, yaw: 0 };
      if (v.length) {                                                     // fica do lado de quem ele vai encontrar (dentro do alcance do Interagir)
        const a = v[0], J = S().jog, dx = (mk.x - a.x) || (J.x - a.x), dz = (mk.z - a.z) || (J.z - a.z), n = Math.hypot(dx, dz) || 1, r = Math.min(1.0, (a.r || 1.4) * 0.55);
        pos = { x: a.x + dx / n * r, z: a.z + dz / n * r, yaw: yawOlhando(-dx, -dz) };
        const c = await confirmar(p, pos, txtM); if (!c) return;
        await viajar(p, pos, c.min);
      } else {
        const r = await card({ tit: T(TX.missao), txt: (txtM ? txtM + '\n\n' : '') + T(TX.ninguem), ops: [{ t: T(TX.irEsperar), pri: true }, { t: T(TX.cancelar) }] });
        if (r !== 0) return;
        await viajar(p, pos, minutosAte(pos));
      }
      chegou(p.k); await preto(false, 350);
    }
    // ------------------------------------------------------------------ o PONTO FIXO: parado num lugar da rua, sem andar, com o Interagir
    function chegou(k) { if (guia() && !(k === 'cinema')) guia().chegou(k); const G = api.grupoCidade(); if (G) G.visible = true; }
    function verMapa() { if (M.vis) return true; if (M.ocupado || !S() || S().modo !== 'livre' || S().dentro) return false; M.querMapa = true; return true; }   // (9.6.0) a tecla M e o celular. O tick abre
    // (9.6.0, pedido do Herick: "deixe eu poder andar para interagir com as coisas normalmente") NA RUA: o direcional, a câmera, a seta e o Interagir são os da cidade; o mapa volta pelo celular (9.6.6: na rua só fica o celular; o seu jeito, só no mapa)
    function naRua() { const s = S(), U = api.UI(), D = montarDom(); s.travaPasso = false; if (M.abreCtl) { M.abreCtl = false; U.ctl.hidden = U.arrasto.hidden = false; } D.tm.hidden = true; if (U.btnMapa) U.btnMapa.hidden = false; U.hud.hidden = false; U.esq.hidden = false; }

    // ------------------------------------------------------------------ o dia: dormir em casa (as contas da cama do fase2.js) e o pulo para o jogo
    // (8.14.1) a missão de ontem ("futebol hoje às 18:00") ficava na lista: no modo história a cidade é aberta de novo depois de dormir, aqui não. O virarDia chama a agenda do dia novo.
    //   E pular dias não faz mais ele desmaiar de fome (pedido do Herick: comer não é tarefa na carreira). Comer bem continua valendo para o rendimento
    function diaNovo() { const s = S(); if (s.missao) { s.missao = ''; try { api.recolherMissao(); } catch (e) { /* nada */ } } try { api.definirMarca(null); } catch (e) { /* nada */ } M.ultMarca = null; }
    function dormir() {
      const s = S(), d = dd(), h0 = d.hora, ac = api.H_ACORDAR || 6, tarde = h0 >= 22 || h0 < 5;
      let horas;
      if (h0 < ac) { horas = ac - h0; d.hora = ac; }                        // de madrugada: acorda hoje mesmo
      else { horas = 24 - h0 + ac; d.hora = ac; diaNovo(); api.virarDia(); d.diasSemComer = 0; }          // de dia ou de noite: acorda amanhã (o dia vira sem a rua andar hora a hora)
      s.hRel = d.hora; s.madrugada = false; d.avisouDormir = false; d.acordouHora = d.hora;
      d.sono = { horas: Math.round(horas * 10) / 10, ok: !tarde, dia: d.dia };   // o "dormir cedo" do clube
      try { if (typeof Sono !== 'undefined') Sono.registrar(tarde ? 1 : 0, tarde ? 'dormiu tarde' : 'dormiu bem'); } catch (e) { /* sem sono */ }
      const sujo = !!d.precisaBanho; if (tarde || sujo) try { api.mariposa('corpo'); } catch (e) { /* nada */ }
      const J = s.jog; J.x = api.SPAWN.x; J.z = -3.3; J.yaw = J.yawAlvo = Math.PI / 2; car().onde = 'casa';
      try { api.reorganizarRua(); } catch (e) { /* nada */ }
      gravar(); M.suja = true;
      return [T(TX.acordou), tarde ? T(TX.dormiuMal) : '', sujo ? T(TX.dormiuSujo) : ''].filter(Boolean).join('\n');
    }
    async function avancarDia() {
      M.ocupado = true;
      try {
        const r = await card({ tit: T(TX.avancar), txt: T(TX.avancarQ), ops: [{ t: T(TX.dormir), pri: true }, { t: T(TX.cancelar) }] }); if (r !== 0) return;
        await preto(true, 500); const txt = dormir(); fotografar(); montarPins(); await api.esperar(300); await preto(false, 500);
        await card({ txt });
      } finally { M.ocupado = false; }
    }
    function puloInfo() { try { const PB = M.sbMod && M.sbMod.dados && M.sbMod.dados.puloB; return PB ? PB.info(dd()) : null; } catch (e) { return null; } }
    // (8.1.4, pedido do Herick) GERENCIAR TIME na Série B: a formação do clube e o pedido de mudar de vaga (posicaoTime.js)
    function posicaoApi() { const P = dd().pro, SB = S().serieb; return P && P.clube && P.etapa !== 'semClube' && SB && SB.metro && SB.metro.posicao ? SB.metro.posicao : null; }
    async function gerenciarTime() {
      const PA = posicaoApi(); if (!PA) return; M.ocupado = true;
      try { const PT = await PA.preparar(), E = PA.estado(); if (E) await PT.janela(E, PA.cores(), (i) => PA.pedir(i)); }
      catch (e) { console.warn('[Carreira] time:', e); const w = document.getElementById('ptJan'); if (w) w.remove(); }
      finally { M.ocupado = false; }
    }
    async function irParaJogo() {
      const I = puloInfo(); if (!I) return; M.ocupado = true;
      try {
        const quando = typeof Calendario !== 'undefined' ? Calendario.comAno(dd(), I.dia) : String(I.dia);
        const r = await card({ tit: T(TX.irJogo), txt: t(TX.irJogoTxt, quando, I.adv, I.n), ops: [{ t: T(TX.irJogo30) }, { t: T(TX.irJogo60), pri: true }, { t: T(TX.cancelar) }] });
        if (r !== 0 && r !== 1) return; const curto = r === 0;
        let ok = false; try { ok = await Anuncios.filme(curto ? 30 : 60, { nome: 'pular-para-o-jogo-b-' + (curto ? 30 : 60), tit: T(TX.irJogo), txt: T(TX.irJogoAd), fim: T(TX.irJogoFim) }); } catch (e) { console.warn('[Carreira] anúncio:', e); }
        if (!ok || !S()) { await card({ tit: T(TX.irJogo), txt: T(TX.irJogoSem) }); return; }
        await preto(true, 600);
        diaNovo(); let R = null; try { R = M.sbMod.dados.puloB.fazer(dd(), !curto); } catch (e) { console.warn('[Carreira] pulo para o jogo:', e); }
        if (R) {
          const s = S(); s.hRel = dd().hora; s.madrugada = false; try { api.prepararDia(dd()); } catch (e) { /* nada */ }
          try { if (typeof Sono !== 'undefined') Sono.registrar(0, 'dormiu bem'); } catch (e) { /* nada */ }
          const J = s.jog; J.x = api.SPAWN.x; J.z = -3.3; car().onde = 'casa'; try { api.reorganizarRua(); } catch (e) { /* nada */ }
          gravar(); fotografar(); montarPins();
        }
        await preto(false, 600);
        if (R) await card({ tit: T(TX.irJogo), txt: t(TX.irJogoOk, R.adv, R.pulados, R.conf) });
      } finally { M.ocupado = false; }
    }

    // ------------------------------------------------------------------ o quadro: quem aparece (o mapa, o ponto fixo, a cidade numa cena)
    function tick(dt) {
      const s = S(); if (!s || !s.dados || !s.dados.modoCarreira) return;
      if (s.turnoPizza && !s.dentro) { s.travaPasso = false; if (M.vis) mostrarMapa(false); M.suja = true; return; }   // (8.1.2) as entregas da pizzaria são de bicicleta na rua de verdade: aqui ele pedala
      if (longe()) { s.travaPasso = false; if (M.vis) mostrarMapa(false); return; }
      if (s.marca) marcaAtual(); if (M.inicio) { s.travaPasso = true; return; }                                               // o começo (o Damião, o treino, a partida, o João) cuida da tela
      const U = api.UI(), D = M.dom;
      if (M.semHud && (s.dentro || s.modo === 'livre')) { M.semHud = false; U.hud.hidden = U.esq.hidden = false; }
      if (s.dentro) { if (M.vis) mostrarMapa(false); M.querMapa = false; return; }   // nos interiores a cidade cuida de tudo
      if (s.modo !== 'livre') {                                           // uma cena: o mapa sai quando ela precisa da rua (câmera de cena ou tela preta)
        const bp = document.getElementById('cenaPular'); if (bp && !bp.hidden && !M.semHud) { M.semHud = true; U.hud.hidden = U.esq.hidden = true; }   // (8.14.1) o relógio e a pausa ficavam por baixo do PULAR CENA
        if (M.vis && !M.ocupado && (s.camCena || pretoNaTela())) { mostrarMapa(false); M.querMapa = true; }   // (9.6.0) a cena começou com o mapa aberto: ele volta no fim
        return;
      }
      if (M.ocupado) return;
      if (!M.vis) { if (M.querMapa) { M.querMapa = false; abrirMapa(); } else naRua(); return; }
      s.travaPasso = true;
      U.ctl.hidden = true; U.arrasto.hidden = true; U.seta.hidden = true; if (U.btnMapa) U.btnMapa.hidden = true;
      U.hud.hidden = false; U.esq.hidden = false;                       // o dinheiro, o relógio, a fome, a pausa e as missões da cidade ficam por cima do mapa
      if ((M.tHud -= dt) <= 0) { M.tHud = 0.5; if (!document.getElementById('cvCard')) pintarHud(); }
    }

    // ==================================================================== O COMEÇO: o Seu Damião, o treino, a partida-treino e o João
    const COLETE = { camisa: '#e8742a', listra: '#1f2a44', gola: '#1f2a44', calcao: '#1f2a44', meia: '#e8742a', sola: '#1f2a44', goleiro: '#2a72d6' };
    const COLETE2 = { camisa: '#f2f0e6', listra: '#1f2a44', gola: '#1f2a44', calcao: '#1f2a44', meia: '#f2f0e6', sola: '#1f2a44', goleiro: '#1f9e5c' };
    const CORES_PELADAO = ['#e8742a', '#1f2a44', '#1f2a44', '#e8742a'];
    const eu = () => ({ nome: api.nomeJog(), posicao: (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.posicaoHist) || 'FWD', numero: PERSONAGEM.numero, aparencia: api.aparenciaNaPartida() });
    async function vzDados() { for (let i = 0; i < 100 && !(S().varzea && S().varzea.dados); i++) await api.esperar(50); const v = S().varzea; return v && v.dados ? v.dados : null; }   // (a instância que a cidade criou: os times, o Damião)
    function cfgTreino(V) {
      const tec = V.TIMES_VZ[V.NOSSO_I], E = V.elencoVz(tec).map((j) => Object.assign({}, j)), ap = V.apTecnico(tec);
      const dam = Object.assign({}, ap, { nome: 'Seu Damião', genero: 'M' });   // no 3º lugar do time, como o João no treino da escola (o 1º vira goleiro)
      const tecnico = { nome: 'Seu Damião', aparencia: { pele: ap.pele, cabelo: ap.cabelo, estilo: ap.estilo, roupa: '#1f2a44' } };
      const em = { forma: 'escudo', cor1: tec.uni[0], cor2: tec.uni[1], letras: tec.sigla.slice(0, 2), arte: V.arte ? V.arte(tec.k) : undefined };
      const time = (id, uni, uni2, elenco) => ({ id, nome: tec.nome, sigla: tec.sigla, forca: 50, popularidade: 0.1, formacao: '4-4-2', tatica: 'tikitaka', uniforme: uni, uniforme2: uni2, emblema: em, tecnico, elenco });
      return { campo: 'varzeaTreino', times: [time('cv_treino0', COLETE, COLETE2, [E[1], E[2], dam]), time('cv_treino1', COLETE2, COLETE, [E[3], E[4], E[5], E[6]])], mandante: 0,
        competicao: { tipo: 'amistoso', nome: T(TC.treinoNome), rodada: 0, fase: '', mataMata: false, jogo: 'unico', placarIda: null },
        dificuldade: 'normal', clima: 'seco', gramado: 'baixo', horario: 'dia', duracao: 600, usuario: eu(), atributos: api.atributosJogador(), taticas: [null, null], formacoes: [null, null] };
    }
    function cfgJogoTreino(V) {
      const adv = V.TIMES_VZ.find((x) => x.k === 'galo') || V.TIMES_VZ[0], h = dd().hora;
      return { campo: 'serieBTreino', times: [V.timeMotor(V.TIMES_VZ[V.NOSSO_I]), V.timeMotor(adv)], mandante: 0,
        competicao: { tipo: 'amistoso', nome: T(TC.jogoNome), rodada: 0, fase: '', mataMata: false, jogo: 'unico', placarIda: null },
        dificuldade: 'normal', clima: 'seco', gramado: 'baixo', horario: h >= 6 && h < 15.5 ? 'dia' : h < 18.4 ? 'tarde' : 'noite', duracao: 300, usuario: eu(), atributos: api.atributosJogador(), taticas: [null, null], formacoes: [null, null] };
    }
    // o campo de várzea da cidade: o jogador de colete, o Seu Damião e três do Peladão
    function montarCampo(V) {
      const s = S(), J = s.jog, tec = V.TIMES_VZ[V.NOSSO_I], E = V.elencoVz(tec), cx = api.VZ.cx, cz = api.VZ.cz, atores = [];
      const por = (A, x, z, yaw) => { A.x = x; A.z = z; A.y = api.altura(x, z); A.yaw = A.yawAlvo = yaw; A.tipo = 'cena'; atores.push(A); return A; };
      s.meus.delete(J.m); J.m.raiz.visible = false; if (J.anel) J.anel.visible = false; J.sentado = false; J.rota = null; J.x = cx - 1.2; J.z = cz + 1;
      const U = por(api.criarNPCFixo(api.aparenciaNaPartida(), fem(), 7, CORES_PELADAO), cx - 1.15, cz + 1, 0);
      const D = por(api.criarNPCFixo(V.apTecnico(tec), false, 0, ['#1f2a44', '#3a3a40', '#e8742a', '#1c1c1f']), cx + 0.95, cz + 1, Math.PI);
      [[E[1], cx + 3.6, cz - 2.6], [E[2], cx - 3.2, cz - 3.0], [E[4], cx + 0.6, cz - 4.2]].forEach(([j, x, z]) => { if (j) por(api.criarNPCFixo(j, j.genero === 'F', 7, CORES_PELADAO), x, z, -Math.PI / 2); });
      s.falantesExtra = s.falantesExtra || {};
      s.falantesExtra.damiao = { A: D, nome: 'Seu Damião', voz: 1 };
      s.falantesExtra.jog = { A: U, nome: api.nomeJog(), voz: typeof PERSONAGEM.voz === 'number' ? PERSONAGEM.voz : 2 };
      api.camCena({ px: cx - 0.1, py: 2.25, pz: cz + 7.4, tx: cx - 0.1, ty: 0.55, tz: cz + 0.9 });   // de lado, um pouco de cima: os dois ficam acima da caixa de fala
      return { atores, U, D };
    }
    function desmontarCampo(C) {
      const s = S(), J = s.jog;
      for (const A of (C && C.atores) || []) try { api.descartarPessoa(A); } catch (e) { /* nada */ }
      if (s.falantesExtra) { delete s.falantesExtra.damiao; delete s.falantesExtra.jog; }
      s.meus.add(J.m); J.m.raiz.visible = true; api.camCena(null);
    }
    const fala = (q, txt) => api.fala(q, txt);
    // (8.0.59, pedido do Herick) A NACIONALIDADE: as 48 seleções do selecoes.js (o Brasil primeiro, o resto em ordem alfabética no idioma).
    //   Fica em PERSONAGEM.nacionalidade (a chave da seleção, 'sel_bra'...) e a seleção do jogador (selecao.js) é a dela. A carreira
    //   começa no Brasil de qualquer jeito (a várzea, a peneira e o Brasileirão B daqui); as segundas divisões de fora vêm depois.
    const EMB_NAC = {};
    function bandeiraUrl(SL, t) {
      if (EMB_NAC[t.k]) return EMB_NAC[t.k];
      try { const E = SL.emblema(t.bandeira, t.sigla, t.titulos), c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), L = String(E.px).split('|'), ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
        L.forEach((ln, y) => { for (let x = 0; x < ln.length; x++) { const ch = ln[x]; if (ch !== '.') { g.fillStyle = E.pal[ABC.indexOf(ch)] || '#888'; g.fillRect(x, y, 1, 1); } } }); return (EMB_NAC[t.k] = c.toDataURL()); } catch (e) { return ''; }
    }
    async function escolherNacionalidade() {
      let SL = null; try { SL = await Fases.carregar('selecoes'); } catch (e) { SL = null; }
      if (!SL || !SL.LISTA) { PERSONAGEM.nacionalidade = 'sel_bra'; return null; }
      const L = SL.LISTA.slice().sort((a, b) => (a.k === 'sel_bra' ? -1 : b.k === 'sel_bra' ? 1 : T(a.nome).localeCompare(T(b.nome))));
      let esc = null;
      while (!esc) {                                                           // (9.9.0) o Brasil e os continentes; dentro do continente, os países e a volta
        const r0 = await card({ tit: T(TN.q), txt: T(TN.sub), duas: true, ops: [{ t: T(L[0].nome), ico: bandeiraUrl(SL, L[0]), pri: true }].concat(CONTIN.map((c) => ({ t: T(c[1]) }))) });
        const c = CONTIN[r0 - 1]; if (!c) { esc = L[0]; break; }
        const P = L.filter((x) => c[0].includes(x.conf)), r = await card({ tit: T(c[1]), txt: '', duas: true, ops: P.map((x) => ({ t: T(x.nome), ico: bandeiraUrl(SL, x) })).concat([{ t: T(OUTRO_CONT), fixo: true }]) });
        esc = P[r] || null;
      } PERSONAGEM.nacionalidade = esc.k; car().pais = esc.k; gravar();
      return esc;
    }
    async function cenaTreino(V) {
      let C = null;
      try {
        C = montarCampo(V); await preto(false, 900); await api.esperar(400);
        await fala('damiao', t(TC.d1, api.nomeJog()));
        if (M.nac && M.nac.k !== 'sel_bra') await fala('damiao', t(TN.fora, T(M.nac.nome)));   // (8.0.59) quem veio de fora
        const q = t(TC.d2); await fala('damiao', q);
        let GV = null; try { await Fases.carregar('goleiroVida'); GV = window.GoleiroVida || null; } catch (e) { console.warn('[Carreira] goleiro:', e); }   // (8.14.0) jogar no gol
        const r = await Escolha.mostrar(q, [t(TC.pos0), t(TC.pos1), t(TC.pos2)].concat(GV ? [GV.t(GV.TA.opC)] : []), GV ? { grade: true } : undefined);
        const pos = ['DEF', 'MID', 'FWD', 'GK'][r] || 'FWD';
        PERSONAGEM.posicaoHist = pos; vidaNoGol(); try { PERSONAGEM.atributos = Atributos.iniciante(pos); } catch (e) { /* o motor monta o iniciante */ }   // tudo 30 e as habilidades da posição entre 40 e 50 (como na escola)
        try { api.mariposa('historia'); } catch (e) { /* sem o aviso */ }   // (8.16.0) a posição vale para a carreira toda
        await fala('jog', [t(TC.pos0), t(TC.pos1), t(TC.pos2)][r] || (r === 3 ? GV.t(GV.TA.opC) : t(TC.pos2)));
        await fala('damiao', [t(TC.r0), t(TC.r1), t(TC.r2)][r] || (r === 3 ? GV.t(GV.TA.dam) : t(TC.r2)));
        const q2 = t(TC.d3); await fala('damiao', q2);
        const r2 = await Escolha.mostrar(q2, [t(TC.jVamos), t(TC.jNervoso), t(TC.jGrosso)]);
        if (r2 === 2) await api.falaGrossa('damiao', 'damiao', t(TC.jGrosso), t(TC.rGrosso));
        else { await fala('jog', r2 ? t(TC.jNervoso) : t(TC.jVamos)); await fala('damiao', r2 ? t(TC.rNervoso) : t(TC.rVamos)); if (!r2 && api.papoAmizade) try { api.papoAmizade('damiao', 2); } catch (e) { /* nada */ } }
        Dialogo.esconder(); await preto(true, 800);
      } finally { desmontarCampo(C); }
      // o treino no motor: as aulas do João com o Seu Damião ensinando, no campinho de terra
      api.sairParaPartida();
      try { if (PERSONAGEM.posicaoHist === 'GK' && window.GoleiroVida) await window.GoleiroVida.aula({ cfg: cfgTreino(V), quem: (p) => p.team === 0 && p.name === 'Seu Damião', nome: 'Seu Damião', voz: 1, eu: api.nomeJog(), aoPronto: () => preto(false, 800) }); else await Historia.treino({ cfg: cfgTreino(V), mestre: { nome: 'Seu Damião', voz: 1, jogador: 'Seu Damião', troca: aulaTroca }, aoPronto: () => preto(false, 800) }); }
      catch (e) { console.error('[Carreira] treino:', e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
      await preto(true, 800); api.voltarDaPartida();
      api.tickHorario(1.2 / api.H_POR_S);
    }
    async function cenaPartida(V) {
      let C = null, r = null;
      try {
        C = montarCampo(V); await preto(false, 800); await api.esperar(300);
        await fala('damiao', t(TC.d4)); await fala('damiao', t(TC.d5)); Dialogo.esconder();
        await preto(true, 800);
      } finally { desmontarCampo(C); }
      api.sairParaPartida();
      try { r = await Historia.partida({ cfg: cfgJogoTreino(V), aviso: T(TC.aviso), aoPronto: () => preto(false, 800) }); }
      catch (e) { console.error('[Carreira] jogo-treino:', e); try { Historia.abortar(); } catch (e2) { /* nada */ } }
      await preto(true, 900); api.voltarDaPartida();
      try { Historia.confirmarResultado(); } catch (e) { /* nada */ }
      if (r) { try { if (api.evoluirPartida) api.evoluirPartida(r); } catch (e) { console.warn('[Carreira] evolução:', e); } dd().comeuDia = dd().fomeDia = dd().dia; dd().fome = 0; }   // (8.14.1) o banho é no vestiário do estádio e o lanche também: o primeiro dia começa sem necessidade nenhuma
      api.tickHorario(2 / api.H_POR_S);
      // de volta ao campo de várzea: o Seu Damião comenta o jogo
      try {
        C = montarCampo(V); await preto(false, 800); await api.esperar(300);
        if (r && r.placar) {
          const [a, b] = r.placar, nota = Math.round((+r.nota || 0) * 10) / 10;
          await fala('damiao', t(a > b ? TC.v : a === b ? TC.e : TC.d, a, b));
          if (r.posicao === 'GK' && window.GoleiroVida) await fala('damiao', window.GoleiroVida.damiaoDepois(r)); else await fala('damiao', t(nota >= 6.5 ? TC.n0 : TC.n1, nota.toFixed(1)));
        }
        await fala('damiao', t(TC.d6)); Dialogo.esconder();
        await preto(true, 800);
      } finally { desmontarCampo(C); }
    }
    async function cenaJoao() {
      const tn = S().torneios, F = tn && tn._fns;
      try { if (F && F.camp('sin').etapa !== 'ativo') F.iniciar('sin', 'pessoal'); } catch (e) { console.warn('[Carreira] torneio:', e); }   // o João já inscreveu o jogador no torneio do sintético
      let txt = ''; try { txt = F && F.textoProximo ? F.textoProximo('sin') : ''; } catch (e) { txt = ''; }
      const V = api.VZ, J = S().jog, s = S();
      J.x = V.portao.x; J.z = V.portao.z + 1.4; J.yaw = J.yawAlvo = Math.PI / 2; J.y = api.altura(J.x, J.z); car().onde = 'varzea';
      const jo = s.joaoMod;
      if (jo && jo.conviteCarreira) { try { await jo.conviteCarreira({ x: J.x, z: J.z, txt }); } catch (e) { console.warn('[Carreira] o João:', e); } }
      else if (txt) await api.mensagemCelular(T('João'), txt);
    }
    // (9.11.0) devolve true quando ele pulou a várzea. A posição e as habilidades saem aqui, com o nível de quem já passou por aquilo (a escala do Brasileirão é 5)
    async function comecoAdiantado() {
      const i = car().comeco | 0; if (!(i >= 1 && i <= 3)) return false;   // (a escolha é feita antes da apresentação: jogo.js, cenaAberturaCarreira)
      let SB = null; for (let i = 0; i < 60 && !(SB = S() && S().serieb && S().serieb.metro); i++) await api.esperar(100); if (!SB || !SB.comecarEm) return false;
      let GV = null; try { await Fases.carregar('goleiroVida'); GV = window.GoleiroVida || null; } catch (e) { /* sem o gol */ }
      if (car().filho && dd().pais) { try { (await Fases.carregar('aposentadoria')).fundo(); } catch (e) { /* sem o fundo */ } }
      const r = await card({ tit: T(TI.pos), duas: true, ops: [t(TC.pos0), t(TC.pos1), t(TC.pos2)].concat(GV ? [GV.t(GV.TA.opC)] : []).map((x) => ({ t: x })) }), pos = ['DEF', 'MID', 'FWD', 'GK'][r] || 'FWD', d = dd();
      PERSONAGEM.posicaoHist = pos; vidaNoGol(); try { const A = Atributos.iniciante(pos), mais = i === 1 ? 0.6 : 1.2, teto = i === 1 ? 4.8 : 5; for (const k of Object.keys(A)) if (k[0] !== '_' && typeof A[k] === 'number') A[k] = Math.round(Math.min(Math.max(A[k], teto), A[k] + mais) * 10) / 10; PERSONAGEM.atributos = A; d.atributos = Object.assign({}, A); } catch (e) { /* o motor monta o iniciante */ }
      d.varzea = Object.assign({}, d.varzea || { etapa: 'nada' });   // (sem a várzea, ele não conhece o Seu Damião: a apresentação dos dois continua para o dia em que se encontrarem)
      if (i === 1) { d.varzea.peneira = 'convidado'; gravar(); return true; }
      if (car().filho && d.pais) {                                          // (9.13.0, pedido do Herick) o filho de quem se aposentou: o clube sai no sorteio e a casa é nova (aposentadoria.js)
        const AP = await Fases.carregar('aposentadoria'), LA = SB.opcoesComeco('A', true), k = Math.floor(Math.random() * LA.length); await AP.sorteio(PERSONAGEM.apelido || PERSONAGEM.nome, LA, k, SB.escudo, () => api.preto(true, 10)); const ok = SB.comecarEm('A', Object.assign({ ano: d.anoInicio, idade: d.idadeInicio }, LA[k])); d.metro = d.metro || {}; d.metro.casa = 1; d.metro.casasTem = [0, 1]; gravar(); return ok;
      }
      const div = i === 2 ? 'B' : 'A', L = SB.opcoesComeco(div), c = await card({ tit: t(TI.clube), ops: L.map((o) => { let ico = ''; try { const e = SB.escudo(o.k); ico = e && e.toDataURL ? e.toDataURL() : ''; } catch (er) { ico = ''; } return { t: o.nome, sub: t(TI.sal, o.base), ico: ico || undefined }; }) });
      return SB.comecarEm(div, L[c] || L[0]);
    }
    async function comeco() {
      const C = car(); M.inicio = true;
      const trava = setInterval(() => { const q = S(); if (!q || !M.inicio) return; if (q.modo === 'livre') q.modo = 'cena'; try { const U = api.UI(); if (U.ctl && !U.ctl.hidden) U.ctl.hidden = true; U.hud.hidden = true; U.esq.hidden = true; U.seta.hidden = true; } catch (e) { /* nada */ } }, 120);   // nada de controle nem ligação no meio do começo
      try {
        S().modo = 'cena';
        const V = await vzDados(); if (!V) throw new Error('varzea.js não veio');
        if (C.etapa === 'inicio' && !PERSONAGEM.nacionalidade) M.nac = await escolherNacionalidade();
        if (C.etapa === 'inicio' && await comecoAdiantado()) { C.etapa = 'mapa'; gravar(); return; }   // (9.11.0)
        if (C.etapa === 'inicio') { dd().varzea = Object.assign(dd().varzea || { etapa: 'nada' }, { conheceDamiao: true }); await cenaTreino(V); C.etapa = 'partida'; gravar(); }   // (o vestiário do campeonato já trata o Damião como conhecido)
        if (C.etapa === 'partida') { await cenaPartida(V); C.etapa = 'joao'; gravar(); }
        if (C.etapa === 'joao') { await cenaJoao(); C.etapa = 'mapa'; gravar(); }
      } catch (e) { console.warn('[Carreira] começo:', e); if (C.etapa !== 'mapa') { C.etapa = 'mapa'; gravar(); } }
      finally {
        clearInterval(trava); M.inicio = false;
        const q = S(); if (q) { q.camCena = null; if (q.modo === 'cena') q.modo = 'livre'; try { Dialogo.esconder(); } catch (e) { /* nada */ } }
      }
    }
    // o cidade.js chama atrás do preto, no lugar de sair do prédio andando
    async function abrirDeInicio(args) {
      const s = S(); if (!s || longe()) return false;
      const C = car(); if (args && args.carreira === 'inicio' && !C.etapa) C.etapa = 'inicio';
      try { api.mostrarDinheiro(false); } catch (e) { /* nada */ }
      const doComeco = !!(C.etapa && C.etapa !== 'mapa');
      if (doComeco) await comeco();                                       // termina na porta da várzea, com o João
      else {
        try { api.agendarHoje(); } catch (e) { /* nada */ }
        const J = s.jog; J.x = api.SPAWN.x; J.z = -3.3; J.yaw = J.yawAlvo = Math.PI / 2; J.y = api.altura(J.x, J.z); car().onde = 'casa';   // abrindo o save ou saindo do apartamento: na porta do prédio
      }
      s.modo = 'livre'; s.intro = false;
      if (doComeco && (C.comeco | 0) === 3 && S().serieb && S().serieb.metro && S().metro) { for (let i = 0; i < 80 && !longe(); i++) await api.esperar(150); if (longe()) { C.dica = true; return true; } }   // (9.11.0) começou no Brasileirão A: a mudança para a cidade grande (metropole.js) entra direto, ainda no preto, sem o mapa da cidadezinha no meio
      M.abrindo = true; try { await Fases.carregar('guiaCarreira'); } catch (e) { console.warn('[Carreira] sem o guia:', e); }
      const SBr = S().serieb, vemCena = () => { try { return doComeco && (((C.comeco | 0) === 1 && (dd().pro || {}).etapa !== 'contratado') || ((C.comeco | 0) === 2 && !!SBr.metro.apresentacaoPendente())); } catch (e) { return false; } };
      const cenaJa = !!(SBr && SBr._M && vemCena());   // (9.11.0) a peneira ou a apresentação no clube começa ainda no preto: nem o mapa nem a dica dele aparecem antes (a dica fica para a próxima vez que ele sair de casa)
      try { await abrirMapa(); if (cenaJa) for (let i = 0; i < 80 && S() && !SBr._M.cena; i++) await api.esperar(100); if (!cenaJa || (S() && !SBr._M.cena)) await preto(false, 500); } finally { M.abrindo = false; }
      if (cenaJa) return true;
      if (!car().dica) { M.ocupado = true; try { await dicaDoMapa(); } finally { M.ocupado = false; } }
      return true;
    }
    function limpar() {
      document.body.classList.remove('cvIlha', 'cvCol'); if (M.dom && M.dom.tm) M.dom.tm.remove();
      M.guia = null; for (const k of ['cvMapa', 'cvHud', 'cvCard']) { const e = document.getElementById(k); if (e) e.remove(); }
      M.dom = null; M.foto = null; M.vis = false; M.querMapa = false; M.pins = [];
    }
    return { tick, abrirDeInicio, limpar, _M: M, get guia() { return guia(); }, focar, verMapa, _fns: { abrirMapa, mostrarMapa, fotografar, pontos, tocar, statusDe, alvosPerto, dormir, comeco, aulaTroca, escolherNacionalidade, cfgTreino, cfgJogoTreino } };
  }

  window.FutebolJS.registrarFase({ id: 'carreira', nome: 'Modo carreira', nucleoMinimo: '8.0.59', iniciar: async () => {}, criar, _tx: TX });
})();
