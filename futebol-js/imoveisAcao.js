/* =====================================================================
   FUTEBOL JS · imoveisAcao.js · (8.0.46) AS CENAS E OS MINIJOGOS DOS IMÓVEIS DE RENDA
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'imoveisAcao' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o imoveisMetro.js (M.imoveis): o problema resolvido na imobiliária, a manutenção, a reforma, a propaganda, a equipe
     nova e o treinamento.
   - Pedido do Herick: "ele é bem raso e focado totalmente nos textos". Agora cada decisão vira uma cena curta do ponto (um diorama
     em pixel art, de lado: a parede, o balcão, a porta, a vitrine e a gente) e diz no fim se DEU CERTO, MAIS OU MENOS ou DEU ERRADO.
       CENAS: conserto (o cano, a goteira, a luz, a manutenção), faxina, obra (a reforma pinta a parede), contrata (gente nova chega,
       aperta a mão e vai para o balcão; deu errado: derruba a bandeja), propaganda (o promotor na calçada e a fila que vem),
       movimento (casa cheia; o flash da influenciadora, o troféu do prêmio, o confete da festa), vazio (o movimento caiu), fiscal,
       venda (a placa de VENDIDO) e gerador.
       MINIJOGOS ("ir lá e resolver"): conserto (apertar quando o ponteiro está no verde, 3 vezes), faxina (tocar nas manchas antes
       do tempo), aperto (entregar a cada cliente o que está no balão: 3 botões) e panfletagem (entregar o panfleto a quem tem o "?").
       O resultado (0 a 1) volta para quem chamou, que decide as consequências.
   - O tema do diorama vem do negócio (n1 lanchonete, n2 roupas, n3 academia, n4 estacionamento, n5 mercadinho e os seis do par).
   - Controles: toque e mouse em tudo; teclado (Espaço/Enter; 1, 2, 3 ou J, K, L; setas na faxina) e controle (A, X, B, direcional).
   (8.0.48, bug do Herick) O PAINEL CABE EM QUALQUER TELA: o canvas ocupa o espaço que sobra entre o título e a barra dos botões (antes
     o tamanho vinha de 100vh e, no celular, a barra do CONTINUAR ficava para fora: não dava para sair). Todo minijogo tem SAIR (Esc).
   (8.0.55, pedido do Herick: "aumentar a quantidade e tempo, além de melhorar os minigames e pixel art", "margem para erro e perder
     eles também") OS MINIJOGOS FORAM PARA O imoveisMinijogos.js: 14 minijogos, um por lugar e por situação, de 45 a 60 s, com 3 erros
     de margem. jogar() baixa esse arquivo na 1ª vez e passa o kit de desenho daqui (boneco, cenário, painel, laço, fechamento);
     sem ele, valem os 4 simples de antes (jogarSimples). A PIXEL ART melhorou para cenas e minijogos: o boneco tem sombra no chão,
     sapato, sombra nas costas da roupa, cinto e cabelo comprido em parte da gente; o cenário ganhou lambri, prédios e reflexo na
     vitrine, porta de vidro com tapete, cone de luz das luminárias, vaso de planta e as tábuas do balcão.
   DESEMPENHO: um canvas 2D de 240 x 135 ampliado com image-rendering: pixelated; o laço de desenho só existe com o painel aberto e
   para sozinho quando ele fecha. Nenhuma malha 3D nova.
   - (8.4.22) temas tattoo, grife e contas: a decoração e o trabalho dos negócios da Violeta, do Índigo e do Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const W = 240, H = 135, CHAO = 100, BT = 85;   // BT: o tampo do balcão (quem está atrás aparece da cintura para cima)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)];

  const TX = {
    pular: X('PULAR', 'SKIP', 'SALTAR', 'SALTA', 'PASSER'), sair: X('SAIR', 'LEAVE', 'SALIR', 'ESCI', 'QUITTER'), continuar: X('CONTINUAR', 'CONTINUE', 'CONTINUAR', 'CONTINUA', 'CONTINUER'),
    certo: X('DEU CERTO!', 'IT WORKED!', '¡SALIÓ BIEN!', 'È ANDATA BENE!', 'ÇA A MARCHÉ !'), meio: X('MAIS OU MENOS', 'SO-SO', 'MÁS O MENOS', 'COSÌ COSÌ', 'BOF, MOYEN'),
    errado: X('DEU ERRADO', 'IT WENT WRONG', 'SALIÓ MAL', 'È ANDATA MALE', 'ÇA A RATÉ'),
    apertar: X('APERTAR', 'TIGHTEN', 'APRETAR', 'STRINGI', 'SERRER'), entregar: X('ENTREGAR', 'HAND OUT', 'ENTREGAR', 'CONSEGNA', 'DONNER'),
    tempo: X('Tempo: {0} s', 'Time: {0} s', 'Tiempo: {0} s', 'Tempo: {0} s', 'Temps : {0} s'), acertos: X('Acertos: {0}', 'Hits: {0}', 'Aciertos: {0}', 'Centri: {0}', 'Réussis : {0}'),
    apertos: X('Apertos firmes: {0} de 3 · tentativas: {1}', 'Firm turns: {0} of 3 · tries: {1}', 'Aprietes firmes: {0} de 3 · intentos: {1}', 'Strette salde: {0} su 3 · tentativi: {1}', 'Serrages réussis : {0} sur 3 · essais : {1}'),
    prepara: X('Prepare-se...', 'Get ready...', 'Prepárate...', 'Preparati...', 'Prépare-toi...'),
    // os minijogos: o título e a instrução
    mgConserto: X('Conserto na mão', 'Hands-on repair', 'Arreglo a mano', 'Riparazione a mano', 'Réparation à la main'),
    inConserto: X('Aperte quando o ponteiro passar pelo verde. São 3 apertos firmes, com 5 tentativas.', 'Press when the needle crosses the green. You need 3 firm turns, with 5 tries.', 'Aprieta cuando la aguja pase por el verde. Son 3 aprietes firmes, con 5 intentos.', 'Premi quando la lancetta passa sul verde. Servono 3 strette salde, con 5 tentativi.', 'Appuie quand l’aiguille passe dans le vert. Il faut 3 serrages réussis, en 5 essais.'),
    mgFaxina: X('Faxina', 'Cleanup', 'Limpieza', 'Pulizie', 'Grand ménage'),
    inFaxina: X('Toque nas manchas para limpar antes que o tempo acabe.', 'Tap the stains to clean them before time runs out.', 'Toca las manchas para limpiarlas antes de que se acabe el tiempo.', 'Tocca le macchie per pulirle prima che finisca il tempo.', 'Touche les taches pour les nettoyer avant la fin du temps.'),
    kFaxina: X('Teclado: setas e Espaço.', 'Keyboard: arrows and Space.', 'Teclado: flechas y Espacio.', 'Tastiera: frecce e Spazio.', 'Clavier : flèches et Espace.'),
    mgAperto: X('Hora do aperto', 'Rush hour', 'Hora pico', 'L’ora di punta', 'Le coup de feu'),
    inAperto: X('Entregue a cada cliente o que aparece no balão. Errar faz perder tempo.', 'Give each customer what shows in their bubble. Mistakes cost time.', 'Dale a cada cliente lo que aparece en su globo. Equivocarse hace perder tiempo.', 'Dai a ogni cliente quello che compare nel fumetto. Sbagliare fa perdere tempo.', 'Donne à chaque client ce qui apparaît dans sa bulle. Se tromper fait perdre du temps.'),
    kAperto: X('Teclas 1, 2 e 3.', 'Keys 1, 2 and 3.', 'Teclas 1, 2 y 3.', 'Tasti 1, 2 e 3.', 'Touches 1, 2 et 3.'),
    mgPanfleto: X('Panfletagem', 'Handing out flyers', 'Volanteo', 'Volantinaggio', 'Distribution de tracts'),
    inPanfleto: X('Toque em quem tem o ponto de interrogação para entregar o panfleto.', 'Tap whoever has the question mark to hand them a flyer.', 'Toca a quien tenga el signo de pregunta para darle el volante.', 'Tocca chi ha il punto interrogativo per dargli il volantino.', 'Touche les gens qui ont un point d’interrogation pour leur donner un tract.'),
    kPanfleto: X('Teclado: Espaço quando a pessoa passar no meio.', 'Keyboard: Space as they pass the middle.', 'Teclado: Espacio cuando pase por el medio.', 'Tastiera: Spazio quando passa nel mezzo.', 'Clavier : Espace quand la personne passe au milieu.'),
    // a frase curta de cada cena (embaixo do título, enquanto ela acontece)
    cConserto: X('A equipe chegou para o conserto.', 'The crew arrived for the repair.', 'El equipo llegó para el arreglo.', 'La squadra è arrivata per la riparazione.', 'L’équipe est arrivée pour la réparation.'),
    cFaxina: X('Hora da faxina.', 'Cleanup time.', 'Hora de la limpieza.', 'È l’ora delle pulizie.', 'C’est l’heure du ménage.'),
    cObra: X('Obra em andamento.', 'Renovation in progress.', 'Obra en marcha.', 'Lavori in corso.', 'Travaux en cours.'),
    cContrata: X('Gente nova chegando na equipe.', 'New people joining the staff.', 'Gente nueva llegando al equipo.', 'Gente nuova in arrivo nel personale.', 'Des nouveaux arrivent dans l’équipe.'),
    cPropaganda: X('A propaganda está na rua.', 'The ad is out on the street.', 'La publicidad está en la calle.', 'La pubblicità è in strada.', 'La pub est dans la rue.'),
    cMovimento: X('Movimento no ponto.', 'Business at the place.', 'Movimiento en el local.', 'Movimento nel locale.', 'De l’activité au local.'),
    cVazio: X('O movimento caiu.', 'Business has dropped.', 'El movimiento bajó.', 'Il movimento è calato.', 'L’activité a baissé.'),
    cFiscal: X('O fiscal veio conferir.', 'The inspector came to check.', 'El inspector vino a revisar.', 'L’ispettore è venuto a controllare.', 'L’inspecteur est venu vérifier.'),
    cVenda: X('Papel assinado.', 'Papers signed.', 'Papeles firmados.', 'Carte firmate.', 'Papiers signés.'),
    cGerador: X('O gerador chegou.', 'The generator arrived.', 'Llegó el generador.', 'È arrivato il generatore.', 'Le groupe électrogène est arrivé.'),
    // os itens do minijogo do aperto (o nome vai no botão, para quem usa leitor de tela)
    iCafe: X('Café', 'Coffee', 'Café', 'Caffè', 'Café'), iBolo: X('Bolo', 'Cake', 'Pastel', 'Torta', 'Gâteau'), iPao: X('Pão', 'Bread', 'Pan', 'Pane', 'Pain'),
    iLanche: X('Sanduíche', 'Sandwich', 'Sándwich', 'Panino', 'Sandwich'), iSuco: X('Suco', 'Juice', 'Jugo', 'Succo', 'Jus'), iBatata: X('Batata frita', 'Fries', 'Papas fritas', 'Patatine', 'Frites'),
    iCamisa: X('Camisa', 'Shirt', 'Camisa', 'Camicia', 'Chemise'), iTenis: X('Tênis', 'Sneakers', 'Zapatillas', 'Scarpe da ginnastica', 'Baskets'), iBolsa: X('Bolsa', 'Bag', 'Bolso', 'Borsa', 'Sac'),
    iHalter: X('Halter', 'Dumbbell', 'Mancuerna', 'Manubrio', 'Haltère'), iAgua: X('Água', 'Water', 'Agua', 'Acqua', 'Eau'), iToalha: X('Toalha', 'Towel', 'Toalla', 'Asciugamano', 'Serviette'),
    iTicket: X('Tíquete', 'Ticket', 'Boleto', 'Biglietto', 'Ticket'), iChave: X('Chave', 'Key', 'Llave', 'Chiave', 'Clé'), iMoeda: X('Troco', 'Change', 'Cambio', 'Resto', 'Monnaie'),
    iFruta: X('Fruta', 'Fruit', 'Fruta', 'Frutta', 'Fruit'), iCaixa: X('Caixa de leite', 'Milk carton', 'Caja de leche', 'Cartone di latte', 'Brique de lait'),
    iPizza: X('Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza'), iRefri: X('Refrigerante', 'Soda', 'Refresco', 'Bibita', 'Soda'), iCopo: X('Chope', 'Draft beer', 'Caña', 'Birra alla spina', 'Demi'),
    iRemedio: X('Remédio', 'Medicine', 'Remedio', 'Medicina', 'Médicament'), iCha: X('Chá', 'Tea', 'Té', 'Tè', 'Thé'), iFlash: X('Desenho', 'Design', 'Diseño', 'Disegno', 'Dessin'), iTinta: X('Tinta', 'Ink', 'Tinta', 'Inchiostro', 'Encre'), iPomada: X('Pomada', 'Ointment', 'Pomada', 'Pomata', 'Pommade'), iTerno: X('Terno', 'Suit', 'Traje', 'Completo', 'Costume'), iVestido: X('Vestido', 'Dress', 'Vestido', 'Vestito', 'Robe'), iCaixaFita: X('Caixa de presente', 'Gift box', 'Caja de regalo', 'Scatola regalo', 'Boîte cadeau'), iCaderno: X('Caderno', 'Notebook', 'Cuaderno', 'Quaderno', 'Cahier'),   // (8.4.22)
    iBola: X('Bola', 'Ball', 'Pelota', 'Pallone', 'Ballon'), iCone: X('Cone', 'Cone', 'Cono', 'Cono', 'Plot'),
  };

  // ---- OS TEMAS: as cores do lugar e o que tem no balcão. ext = ao ar livre (o estacionamento, a escolinha)
  const TEMAS = {
    cafe: { parede: '#ead6b4', faixa: '#b07850', piso: ['#8a5a3a', '#7a4e32'], balcao: '#6a3f24', tampo: '#dcc4a2', acento: '#c8552b', itens: ['iCafe', 'iBolo', 'iPao'] },
    lanche: { parede: '#f2e2a0', faixa: '#d8462a', piso: ['#d8d8d0', '#bcbcb4'], balcao: '#c8402a', tampo: '#ececE4', acento: '#f2c230', itens: ['iLanche', 'iSuco', 'iBatata'] },
    roupa: { parede: '#f0e6ee', faixa: '#b05a8a', piso: ['#d8c8b8', '#c8b8a8'], balcao: '#3a3a40', tampo: '#f4f4f0', acento: '#e86a9a', itens: ['iCamisa', 'iTenis', 'iBolsa'] },
    academia: { parede: '#3a4250', faixa: '#e8742a', piso: ['#2a2a2e', '#323236'], balcao: '#1c1c1f', tampo: '#e8742a', acento: '#8fe04a', itens: ['iHalter', 'iAgua', 'iToalha'] },
    estac: { ext: true, ceu: ['#9ad0ec', '#c4e4f4'], chao: ['#3a3e44', '#34383e'], acento: '#f2c230', balcao: '#2a64b8', tampo: '#f4f4f0', itens: ['iTicket', 'iChave', 'iMoeda'] },
    mercado: { parede: '#e8f0e0', faixa: '#4f9a3f', piso: ['#e0e0d8', '#cfcfc6'], balcao: '#4f9a3f', tampo: '#f4f4ec', acento: '#f2c230', itens: ['iFruta', 'iCaixa', 'iPao'] },
    pizza: { parede: '#f0dcc0', faixa: '#2a7a3a', piso: ['#a0522d', '#8e4826'], balcao: '#6a2a1a', tampo: '#e8d8b8', acento: '#c8202e', itens: ['iPizza', 'iRefri', 'iSuco'] },
    bar: { parede: '#2a3440', faixa: '#f2c230', piso: ['#5a3a24', '#4e321f'], balcao: '#3a2414', tampo: '#8a5a3a', acento: '#2a64b8', itens: ['iCopo', 'iRefri', 'iBatata'] },
    clinica: { parede: '#e6f2f0', faixa: '#3aa89a', piso: ['#f0f0ec', '#e0e0da'], balcao: '#f4f4f0', tampo: '#3aa89a', acento: '#5ab0e8', itens: ['iRemedio', 'iCha', 'iToalha'] },
    // (8.4.22) o estúdio da Violeta (escuro, com néon), a casa de alta moda do Índigo (lustre e um cabide por peça) e a escola do Breno (lousa e carteiras)
    tattoo: { parede: '#3a3046', faixa: '#7a4fb0', piso: ['#5a5460', '#4c4652'], balcao: '#1c1c1f', tampo: '#7a4fb0', acento: '#c79af2', itens: ['iFlash', 'iTinta', 'iPomada'] },
    grife: { parede: '#efe8dc', faixa: '#26306a', piso: ['#e6dcc8', '#d8ccb4'], balcao: '#26304a', tampo: '#e6c87a', acento: '#26306a', itens: ['iTerno', 'iVestido', 'iCaixaFita'] },
    contas: { parede: '#e4ece0', faixa: '#1f6a4a', piso: ['#b8936a', '#a8845c'], balcao: '#8a5a2a', tampo: '#d8b888', acento: '#1f6a4a', itens: ['iCaderno', 'iMoeda', 'iCafe'] },
    escola: { ext: true, ceu: ['#9ad0ec', '#c4e4f4'], chao: ['#4f9a3f', '#468a38'], acento: '#f2c230', balcao: '#2a64b8', tampo: '#f4f4f0', itens: ['iBola', 'iCone', 'iAgua'] },
  };
  const TEMA_NEG = { n1: 'lanche', n2: 'roupa', n3: 'academia', n4: 'estac', n5: 'mercado', npLucia: 'cafe', npCarla: 'pizza', npCadu: 'mercado', npJoao: 'bar', npRosa: 'clinica', npJulia: 'escola', npVioleta: 'tattoo', npIndigo: 'grife', npBreno: 'contas' };

  // ---- OS ÍCONES 8 x 8 dos itens (uma letra por pixel: a paleta de cada um). Ponto = vazio
  const ICONE = {
    iCafe: ['........', '.wwwww..', '.cbbbcw.', '.cbbbc.w', '.cbbbcw.', '.ccccc..', 'ssssssss', '........'], iBolo: ['...r....', '...w....', '.pppppp.', '.wwwwww.', '.mmmmmm.', '.wwwwww.', '.mmmmmm.', '........'],
    iPao: ['........', '..yyyy..', '.yooooy.', 'yoyoyoyy', 'yooooooy', '.yyyyyy.', '........', '........'], iLanche: ['..yyyy..', '.yyyyyy.', '.gggggg.', '.rrrrrr.', '.mmmmmm.', '.yyyyyy.', '........', '........'],
    iSuco: ['....g...', '...g....', '.wwwww..', '.ooooo..', '.ooooo..', '.ooooo..', '.wwwww..', '........'], iBatata: ['.y.y.y..', '.yyyyy..', 'ryyyyyr.', 'rrrrrrr.', 'rrwrrrr.', '.rrrrr..', '........', '........'],
    iCamisa: ['.bb..bb.', 'bbbbbbbb', 'bbbbbbbb', '.bbbbbb.', '.bbbbbb.', '.bbbbbb.', '.bbbbbb.', '........'], iTenis: ['........', '........', '.rr.....', '.rrr....', '.rrrrrr.', 'wwwwwwww', '........', '........'],
    iBolsa: ['..mmmm..', '.m....m.', 'pppppppp', 'pppppppp', 'ppwppppp', 'pppppppp', '.pppppp.', '........'], iHalter: ['........', 's......s', 'ss....ss', 'sscccsss', 'ss....ss', 's......s', '........', '........'],
    iAgua: ['...ww...', '..bbbb..', '.bccccb.', '.bccccb.', '.bccccb.', '.bccccb.', '..bbbb..', '........'], iToalha: ['........', 'oooooooo', 'owwwwwwo', 'oooooooo', 'owwwwwwo', 'oooooooo', '........', '........'],
    iTicket: ['........', 'yyyyyyyy', 'y.yyyy.y', 'yyyyyyyy', 'y.yyyy.y', 'yyyyyyyy', '........', '........'], iChave: ['........', '.yyy....', 'y...yyyy', 'y...y.y.', '.yyy....', '........', '........', '........'],
    iMoeda: ['..yyyy..', '.yooooy.', 'yoyyyyoy', 'yoyooyoy', 'yoyyyyoy', '.yooooy.', '..yyyy..', '........'], iFruta: ['...g....', '..gg....', '.rrrrr..', 'rrwrrrr.', 'rrrrrrr.', 'rrrrrrr.', '.rrrrr..', '........'],
    iCaixa: ['..bb....', '.wwww...', 'wwwwww..', 'wbbbbw..', 'wbwwbw..', 'wbbbbw..', 'wwwwww..', '........'], iPizza: ['yyyyyyyy', '.oroooo.', '.ooroo..', '..oooo..', '..oro...', '...oo...', '...o....', '........'],
    iRefri: ['..ss....', '.rrrr...', '.rwwr...', '.rrrr...', '.rrrr...', '.rrrr...', '.rrrr...', '........'], iCopo: ['.wwwww..', '.yyyyyw.', '.yyyyy.w', '.yyyyy.w', '.yyyyyw.', '.yyyyy..', '........', '........'],
    iRemedio: ['........', '.wwwwww.', '.wwgwww.', '.wgggww.', '.wwgwww.', '.wwwwww.', '........', '........'], iCha: ['....g...', '...g....', 'wwwwww..', 'woooowww', 'woooow.w', '.wwww...', 'ssssss..', '........'],
    iFlash: ['wwwwwwww', 'w.vvv.ww', 'wvwvwvww', 'wvvvvvww', 'w.vkv.ww', 'w.vvv.ww', 'wwwwwwww', '........'], iTinta: ['...kk...', '..kkkk..', '..vvvv..', '.vvvvvv.', '.vwwwwv.', '.vvvvvv.', '.vvvvvv.', '........'],
    iPomada: ['........', '.gggggg.', '.wwwwww.', 'wwwgwwww', 'wwgggwww', 'wwwgwwww', '.wwwwww.', '........'], iTerno: ['.nn..nn.', 'nnnwwnnn', 'nnnwrnnn', '.nnrwnn.', '.nnnnnn.', '.nnynnn.', '.nnnnnn.', '........'],
    iVestido: ['..v..v..', '..vvvv..', '...vv...', '..vvvv..', '.vvvvvv.', '.vvvvvv.', 'vvvvvvvv', '........'], iCaixaFita: ['..y..y..', '...yy...', 'nnnyynnn', 'nnnyynnn', 'yyyyyyyy', 'nnnyynnn', 'nnnyynnn', '........'],
    iCaderno: ['.gggggg.', 'sgwwwwg.', '.gwwwwg.', 'sgggggg.', '.gggggg.', 'sgggggg.', '.gggggg.', '........'],
    iBola: ['..ssss..', '.swwkws.', 'swkkwwws', 'swwwwkws', 'swkwwwws', '.swwkws.', '..ssss..', '........'], iCone: ['...o....', '...o....', '..owo...', '..ooo...', '.owwwo..', '.ooooo..', 'ssssssss', '........'],
  };
  const PAL = { w: '#f4f4f0', c: '#6a3f24', b: '#2a64b8', s: '#5a6470', r: '#c8202e', p: '#e86a9a', m: '#8a4a2a', y: '#f2c230', o: '#e8742a', g: '#4f9a3f', k: '#1c1c1f', v: '#7a4fb0', n: '#26304a' };

  function criar(C) {
    // C = { api, T, t }
    const api = C.api, T = (k) => (C.T ? C.T(k) : k), t = (k, ...a) => { let s = T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
    const R = (g, x, y, w, h, c) => { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    function icone(g, k, x, y, esc) { const L = ICONE[k]; if (!L) return; const e = esc || 1; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const ch = L[j][i]; if (ch !== '.') R(g, x + i * e, y + j * e, e, e, PAL[ch] || '#fff'); } }
    // o som curtinho (o mesmo áudio do jogo, no barramento dos efeitos)
    function bip(f0, f1, dur, vol, tipo) {
      try { const A = typeof Som !== 'undefined' && Som.audio; if (!A || (Som.mudoDe && Som.mudoDe('efeitos'))) return; const c = A.ctx, t0 = c.currentTime + 0.01, o = c.createOscillator(), gn = c.createGain(); o.type = tipo || 'square'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur); gn.gain.setValueAtTime(vol || 0.05, t0); gn.gain.exponentialRampToValueAtTime(0.0008, t0 + dur); o.connect(gn); gn.connect(A.efeitos || A.mestre); o.start(t0); o.stop(t0 + dur + 0.02); } catch (e) { /* sem som */ }
    }
    const somOk = () => { bip(660, 990, 0.12, 0.05); setTimeout(() => bip(990, 1320, 0.14, 0.05), 110); }, somErro = () => bip(220, 110, 0.25, 0.06, 'sawtooth'), somToc = () => bip(320, 180, 0.07, 0.05);

    // ================================================================ O BONECO EM PIXEL (de lado, uns 23 px de altura)
    const PELES = ['#f2c8a0', '#d8a07a', '#a8704a', '#7a4a2a', '#5a3420'], CABELOS = ['#1c1c1f', '#4a2a1a', '#8a5a2a', '#d8b060', '#7a7a7a'], CAMISAS = ['#c8202e', '#2a64b8', '#4f9a3f', '#f2c230', '#7a4fb0', '#e8742a', '#e86a9a', '#3aa89a', '#5a6470'];
    const coresGente = (o) => ({ pele: pick(PELES), cab: pick(CABELOS), cam: (o && o.cam) || pick(CAMISAS), cal: (o && o.cal) || pick(['#2a3a5a', '#3a3a40', '#5a4a3a', '#1c2a4a']), longo: Math.random() < 0.4, sap: pick(['#1c1c1f', '#3a2a1a', '#f4f4f0', '#8a2a2a']) });
    // (8.0.55) o tom mais escuro de uma cor (a sombra da roupa e da parede); guardado para não criar texto a cada quadro
    const TONS = new Map();
    function tomEsc(hex, f) { const k = hex + f; let v = TONS.get(k); if (v) return v; if (typeof hex !== 'string' || hex[0] !== '#' || hex.length !== 7) return hex; const n = parseInt(hex.slice(1), 16), ch = (s) => Math.max(0, Math.round(((n >> s) & 255) * (1 - f))); v = 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')'; TONS.set(k, v); return v; }
    function boneco(g, a) {
      const e = a.esc || 1, x = Math.round(a.x), y = Math.round(a.y), d = a.dir || 1, c = a.cor;
      const L = Math.max(4, Math.round(7 * e)), B = Math.max(5, Math.round(8 * e)), Hh = Math.max(4, Math.round(6 * e)), Wc = Math.max(6, Math.round(8 * e)) & ~1;
      if (a.deitado) {                                                  // no chão (escorregou): o corpo deitado, a cabeça para o lado d
        R(g, x - d * 12, y - 3, d * 7, 3, c.cal); R(g, x - d * 5, y - 5, d * 8, 5, c.cam); R(g, x + d * 3, y - 6, d * 6, 6, c.pele); R(g, x + d * 3, y - 7, d * 6, 2, c.cab); R(g, x + d * 7, y - 4, 1, 1, '#1c1c1f');
        return;
      }
      const sw = a.anda ? Math.round(Math.sin(a.fase || 0) * 2) : 0, pul = a.pula ? Math.round(Math.abs(Math.sin(a.fase || 0)) * 3) : 0, yy = y - pul;
      if (!a.semSombra) R(g, x - Math.round(5 * e), y - 1, Math.round(11 * e), 2, 'rgba(0,0,0,.18)');   // (8.0.55) a sombra no chão
      const sap = c.sap || '#1c1c1f'; R(g, x - 3 + sw, yy - L, 2, L, c.cal); R(g, x + 1 - sw, yy - L, 2, L, tomEsc(c.cal, 0.18)); R(g, x - 3 + sw, yy - 1, 3, 1, sap); R(g, x + 1 - sw, yy - 1, 3, 1, sap);
      const yb = yy - L - B, xl = x - Wc / 2; R(g, xl, yb, Wc, B, c.cam); R(g, d > 0 ? xl : xl + Wc - 1, yb + 1, 1, B - 1, tomEsc(c.cam, 0.25)); R(g, xl, yb + B - 1, Wc, 1, tomEsc(c.cal, 0.3)); R(g, x - 1, yb, 2, 1, tomEsc(c.cam, 0.35));   // (8.0.55) a sombra das costas, o cinto e a gola
      if (a.avental) R(g, x - 2, yb + 2, 5, B - 1, a.avental);
      // os braços: baixo, cima (comemorando), frente (segurando algo), trab (o braço da frente sobe e desce)
      const atras = d > 0 ? xl - 2 : xl + Wc, frente = d > 0 ? xl + Wc : xl - 2, br = a.braco || 'baixo';
      if (br === 'cima') { R(g, atras, yb - 6, 2, 7, c.cam); R(g, frente, yb - 6, 2, 7, c.cam); R(g, atras, yb - 7, 2, 2, c.pele); R(g, frente, yb - 7, 2, 2, c.pele); }
      else {
        R(g, atras, yb + 1, 2, B - 2, c.cam); R(g, atras, yb + B - 1, 2, 2, c.pele);
        let hx, hy;
        if (br === 'frente' || br === 'trab') { const s = br === 'trab' ? Math.round(Math.sin((a.fase || 0) * 1.6) * 3) : 0; R(g, frente, yb + 2 + s, d * 5, 2, c.cam); hx = frente + d * 5; hy = yb + 2 + s; R(g, hx - (d < 0 ? 2 : 0), hy, 2, 2, c.pele); }
        else { R(g, frente, yb + 1, 2, B - 2, c.cam); R(g, frente, yb + B - 1, 2, 2, c.pele); hx = frente + 1; hy = yb + B; }
        if (a.ferr) ferramenta(g, a.ferr, hx, hy, d, a);
      }
      const yh = yb - Hh; R(g, x - 3, yh, 6, Hh, c.pele); R(g, x - 3, yh - 1, 6, 2, c.cab); R(g, d > 0 ? x - 3 : x + 2, yh, 1, 3, c.cab);
      if (c.longo && !a.bone) R(g, d > 0 ? x - 4 : x + 3, yh, 1, Hh + 3, c.cab);   // (8.0.55) o cabelo comprido cai nas costas
      R(g, x + (d > 0 ? -1 : 0), yh + 2, 1, 2, tomEsc(c.pele, 0.12));
      if (a.bone) { R(g, x - 3, yh - 2, 6, 2, a.bone); R(g, x + (d > 0 ? 3 : -5), yh - 1, 2, 1, a.bone); }
      R(g, x + (d > 0 ? 1 : -2), yh + 2, 1, 1, '#1c1c1f');
      if (a.humor === 'feliz') R(g, x + (d > 0 ? 0 : -2), yh + 4, 2, 1, '#8a2a2a'); else if (a.humor === 'triste') { R(g, x + (d > 0 ? 0 : -2), yh + 4, 2, 1, '#5a2a2a'); R(g, x + (d > 0 ? 2 : -3), yh + 1, 1, 1, '#5ab0e8'); }
    }
    // o que vai na mão (hx, hy = a mão)
    function ferramenta(g, f, hx, hy, d, a) {
      if (f === 'chave') { R(g, hx, hy - 4, d * 2, 6, '#9aa6b4'); R(g, hx - d, hy - 6, d * 4, 2, '#9aa6b4'); }
      else if (f === 'rodo') { R(g, hx, hy - 10, 1, 18, '#8a5a2a'); R(g, hx - 3, hy + 8, 7, 2, '#5a6470'); }
      else if (f === 'rolo') { R(g, hx, hy - 6, 1, 7, '#8a5a2a'); R(g, hx - 2, hy - 9, 5, 3, a.tinta || '#f2c230'); }
      else if (f === 'prancheta') { R(g, hx - (d < 0 ? 4 : 0), hy - 5, 5, 7, '#8a5a2a'); R(g, hx - (d < 0 ? 3 : -1), hy - 4, 3, 5, '#f4f4f0'); }
      else if (f === 'panfleto') R(g, hx - (d < 0 ? 3 : 0), hy - 4, 4, 5, '#f4f4f0');
      else if (f === 'placa') { R(g, hx, hy - 16, 1, 18, '#8a5a2a'); R(g, hx - 7, hy - 22, 15, 8, a.placa || '#f2c230'); R(g, hx - 5, hy - 19, 11, 2, '#c8202e'); }
      else if (f === 'bandeja') { R(g, hx - 4, hy - 1, 9, 1, '#9aa6b4'); R(g, hx - 2, hy - 4, 3, 3, '#f4f4f0'); }
      else if (f === 'caixa') R(g, hx - (d < 0 ? 6 : 0), hy - 6, 7, 6, '#c9a043');
      else if (f === 'celular') { R(g, hx - (d < 0 ? 2 : 0), hy - 6, 3, 5, '#1c1c1f'); }
      else if (f === 'trofeu') { R(g, hx - 2, hy - 8, 5, 4, '#f2c230'); R(g, hx - 1, hy - 4, 3, 2, '#c9a043'); R(g, hx - 2, hy - 2, 5, 1, '#8a5a2a'); }
    }

    // ================================================================ O CENÁRIO (de lado: a parede, a vitrine, o balcão, a porta, o chão)
    function cenario(g, tema, E) {
      const Tm = TEMAS[tema] || TEMAS.lanche;
      if (Tm.ext) return externo(g, tema, Tm, E);
      R(g, 0, 0, W, CHAO, E.cor || Tm.parede); if (E.corNova != null) R(g, 0, 0, Math.round(W * E.corNova), CHAO, E.corPinta);   // (a reforma: a cor nova avança pela parede)
      if (E.corNova == null) { R(g, 0, 64, W, CHAO - 68, tomEsc(E.cor || Tm.parede, 0.1)); for (let x = 6; x < W; x += 18) R(g, x, 66, 1, CHAO - 70, tomEsc(E.cor || Tm.parede, 0.18)); }   // (8.0.55) o lambri embaixo da faixa
      R(g, 0, 60, W, 4, Tm.faixa); R(g, 0, 60, W, 1, 'rgba(255,255,255,.25)'); R(g, 0, CHAO - 4, W, 4, '#2a2a2e');
      for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) { R(g, i * 12, CHAO + j * 12, 12, 12, Tm.piso[(i + j) & 1]); R(g, i * 12, CHAO + j * 12, 12, 1, 'rgba(255,255,255,.12)'); }   // o piso em xadrez (com o brilho da borda)
      R(g, 0, CHAO, W, 2, 'rgba(0,0,0,.25)');
      // a vitrine (a rua lá fora, com quem passa): o céu, os prédios do outro lado, a calçada
      R(g, 12, 18, 60, 44, '#f4f4f0'); R(g, 14, 20, 56, 12, '#9ad0ec'); R(g, 14, 32, 56, 12, '#b8def0');
      for (const [bx, bw, bh] of [[14, 12, 16], [27, 16, 22], [44, 10, 13], [55, 15, 19]]) { R(g, bx, 44 - bh, bw, bh, '#a8b4c4'); for (let wy = 44 - bh + 3; wy < 42; wy += 5) for (let wx = bx + 2; wx < bx + bw - 2; wx += 4) R(g, wx, wy, 2, 2, '#d8e4ee'); }
      R(g, 14, 44, 56, 10, '#c9ced4'); R(g, 14, 54, 56, 6, '#5a6470'); R(g, 41, 20, 2, 40, '#f4f4f0');
      g.save(); g.beginPath(); g.rect(14, 20, 56, 40); g.clip();
      if (!E.rua) { if (!E.amb) E.amb = [0, 1].map((i) => ({ x: 0, y: 55 + i * 3, dir: i ? -1 : 1, cor: coresGente(), esc: 0.6, fase: 0, anda: true, o: rnd(0, 90), v: rnd(10, 16) })); for (const p of E.amb) { const k = ((E.tt || 0) * p.v + p.o) % 90; p.x = p.dir > 0 ? 4 + k : 80 - k; p.fase = (E.tt || 0) * 9 + p.o; boneco(g, p); } }   // quem passa na calçada, lá fora
      for (const p of E.rua || []) boneco(g, p);
      g.restore();
      for (let k = 0; k < 3; k++) R(g, 18 + k * 4, 22 + k * 7, 8, 1, 'rgba(255,255,255,.45)');   // (8.0.55) o reflexo no vidro
      if (E.placa) { R(g, 22, 28, 40, 16, '#f4f4f0'); R(g, 23, 29, 38, 14, '#c8202e'); R(g, 26, 33, 32, 2, '#f4f4f0'); R(g, 26, 37, 22, 2, '#f4f4f0'); }   // a placa de VENDIDO na vitrine
      // a porta
      R(g, 212, 38, 24, CHAO - 38, '#2a2a2e'); R(g, 214, 40, 20, CHAO - 40, E.porta ? '#5a6470' : Tm.acento); R(g, 217, 44, 14, 20, E.porta ? '#3a4450' : '#9ad0ec'); R(g, 218, 45, 4, 1, 'rgba(255,255,255,.6)'); R(g, 230, 70, 2, 3, '#f2c230');
      R(g, 210, CHAO + 1, 28, 3, tomEsc(Tm.acento || '#c8202e', 0.35));   // (8.0.55) o vidro da porta e o tapete da entrada
      // as luminárias (com o cone de luz quando acesas)
      for (const lx of [60, 158]) { R(g, lx, 0, 1, 10, '#2a2a2e'); R(g, lx - 5, 10, 11, 4, Tm.faixa); R(g, lx - 5, 10, 11, 1, 'rgba(255,255,255,.3)'); if (E.luz !== 0) { R(g, lx - 3, 14, 7, 1, '#fff2b0'); g.fillStyle = 'rgba(255,242,176,.08)'; g.beginPath(); g.moveTo(lx - 3, 15); g.lineTo(lx + 4, 15); g.lineTo(lx + 16, CHAO); g.lineTo(lx - 15, CHAO); g.closePath(); g.fill(); } }
      R(g, 2, 86, 9, 14, '#8a5a2a'); R(g, 2, 86, 9, 2, '#6a4020'); for (const [fx, fy] of [[3, 78], [6, 74], [8, 79], [4, 82], [9, 84]]) R(g, fx, fy, 3, 5, '#4f9a3f');   // o vaso de planta no canto
      decorar(g, tema, Tm, E);
      if (E.atras) E.atras();   // quem está atrás do balcão (os pés escondidos por ele)
      // o balcão
      R(g, 118, BT, 80, 3, Tm.tampo); R(g, 118, BT, 80, 1, 'rgba(255,255,255,.35)'); R(g, 120, BT + 3, 76, CHAO - BT - 3, Tm.balcao); R(g, 124, BT + 6, 68, 1, 'rgba(255,255,255,.18)');
      for (let x = 138; x < 196; x += 19) R(g, x, BT + 4, 1, CHAO - BT - 5, tomEsc(Tm.balcao, 0.2)); R(g, 120, CHAO - 2, 76, 2, tomEsc(Tm.balcao, 0.35));   // (8.0.55) as tábuas da frente do balcão e o rodapé
      if (E.quadro) { R(g, 92, 20, 18, 14, '#c9a043'); R(g, 94, 22, 14, 10, '#f2c230'); R(g, 99, 25, 4, 4, '#c8202e'); }   // o troféu/diploma na parede (o prêmio)
      cano(g, E); manchas(g, E); objetos(g, E);
    }
    function externo(g, tema, Tm, E) {
      R(g, 0, 0, W, 56, Tm.ceu[0]); R(g, 0, 40, W, 16, Tm.ceu[1]);
      for (const [x, w, h, c] of [[0, 34, 30, '#8a96a4'], [36, 28, 22, '#9aa6b4'], [70, 40, 34, '#7a8694'], [150, 30, 26, '#8a96a4'], [186, 54, 32, '#9aa6b4']]) { R(g, x, 56 - h, w, h, c); for (let j = 56 - h + 4; j < 52; j += 7) for (let i = x + 3; i < x + w - 3; i += 6) R(g, i, j, 3, 3, '#c4e4f4'); }
      R(g, 0, 56, W, H - 56, Tm.chao[0]);
      if (tema === 'estac') {
        for (let i = 6; i < 200; i += 38) R(g, i, 70, 2, 30, '#f4f4f0');
        carro(g, 30, 96, '#c8202e'); carro(g, 106, 96, '#2a64b8');
        R(g, 176, 58, 34, 42, '#f4f4f0'); R(g, 178, 60, 30, 18, '#9ad0ec'); R(g, 176, 56, 34, 3, Tm.balcao); R(g, 210, 84, 26, 3, '#f2c230'); R(g, 214, 84, 4, 3, '#c8202e'); R(g, 224, 84, 4, 3, '#c8202e'); R(g, 208, 82, 3, 18, '#5a6470');
      } else {
        R(g, 0, 100, W, 1, '#f4f4f0'); R(g, 120, 56, 1, 79, '#f4f4f0'); R(g, 0, 70, 2, 30, '#f4f4f0');
        R(g, 6, 74, 2, 26, '#f4f4f0'); R(g, 6, 74, 22, 2, '#f4f4f0'); R(g, 26, 74, 2, 26, '#f4f4f0'); for (let i = 8; i < 26; i += 3) R(g, i, 76, 1, 24, 'rgba(255,255,255,.35)');
        for (const cx of [60, 84, 150]) { R(g, cx, 94, 5, 6, '#e8742a'); R(g, cx + 1, 92, 3, 2, '#e8742a'); R(g, cx, 97, 5, 1, '#f4f4f0'); }
        R(g, 176, 62, 40, 38, '#f4f4f0'); R(g, 176, 58, 40, 4, Tm.balcao); R(g, 182, 70, 12, 30, '#2a64b8'); R(g, 200, 68, 12, 10, '#9ad0ec');   // o vestiário
      }
      if (E.placa) { R(g, 150, 70, 2, 30, '#8a5a2a'); R(g, 138, 60, 26, 14, '#c8202e'); R(g, 141, 64, 20, 2, '#f4f4f0'); R(g, 141, 68, 14, 2, '#f4f4f0'); }
      if (E.quadro) { R(g, 200, 50, 10, 8, '#f2c230'); R(g, 203, 58, 4, 4, '#c9a043'); }
      cano(g, E); manchas(g, E); objetos(g, E); if (E.atras) E.atras();
    }
    function carro(g, x, y, c) { R(g, x, y - 12, 40, 8, c); R(g, x + 8, y - 19, 22, 8, c); R(g, x + 11, y - 17, 7, 5, '#9ad0ec'); R(g, x + 20, y - 17, 7, 5, '#9ad0ec'); R(g, x + 5, y - 5, 8, 5, '#1c1c1f'); R(g, x + 27, y - 5, 8, 5, '#1c1c1f'); }
    // o que cada negócio tem (na parede e no balcão)
    function decorar(g, tema, Tm, E) {
      if (tema === 'cafe') { R(g, 84, 22, 22, 16, '#1c1c1f'); R(g, 86, 25, 14, 1, '#f4f4f0'); R(g, 86, 29, 10, 1, '#f4f4f0'); R(g, 86, 33, 12, 1, '#f4f4f0'); R(g, 126, 73, 16, 12, '#5a6470'); R(g, 129, 76, 10, 4, '#1c1c1f'); R(g, 146, 75, 30, 10, 'rgba(200,230,250,.7)'); for (const [x, c] of [[149, '#8a4a2a'], [157, '#e86a9a'], [165, '#f2e2c0']]) R(g, x, 79, 6, 5, c); }
      else if (tema === 'lanche') { R(g, 82, 20, 26, 18, '#1c1c1f'); icone(g, 'iLanche', 84, 22, 1); icone(g, 'iBatata', 96, 26, 1); R(g, 128, 77, 26, 8, '#5a6470'); R(g, 130, 75, 22, 2, '#2a2a2e'); for (const sx of [96, 108]) { R(g, sx, 86, 8, 2, Tm.acento); R(g, sx + 3, 88, 2, 12, '#9aa6b4'); } }
      else if (tema === 'roupa') { for (const rx of [80, 166]) { R(g, rx, 40, 1, 30, '#9aa6b4'); R(g, rx + 30, 40, 1, 30, '#9aa6b4'); R(g, rx, 40, 31, 1, '#9aa6b4'); [Tm.acento, '#2a64b8', '#f2c230', '#1c1c1f', '#4f9a3f'].forEach((c, i) => R(g, rx + 2 + i * 6, 42, 5, 14, c)); } R(g, 120, 30, 16, 30, '#c4e4f4'); R(g, 121, 31, 14, 28, '#e8f4fa'); }
      else if (tema === 'academia') { R(g, 82, 78, 30, 20, '#1c1c1f'); R(g, 82, 76, 30, 3, '#5a6470'); R(g, 108, 58, 3, 20, '#5a6470'); R(g, 104, 56, 10, 3, '#5a6470'); for (let i = 0; i < 4; i++) { R(g, 156 + i * 8, 48, 6, 3, '#2a2a2e'); R(g, 155 + i * 8, 47, 2, 5, '#9aa6b4'); R(g, 161 + i * 8, 47, 2, 5, '#9aa6b4'); } R(g, 80, 20, 30, 26, '#c4e4f4'); }
      else if (tema === 'mercado') { for (const sx of [78, 160]) { R(g, sx, 30, 34, 40, '#c9ced4'); for (let j = 0; j < 4; j++) { R(g, sx, 38 + j * 10, 34, 1, '#9aa6b4'); for (let i = 0; i < 5; i++) R(g, sx + 2 + i * 6, 32 + j * 10, 5, 6, ['#c8202e', '#f2c230', '#2a64b8', '#4f9a3f', '#e8742a'][(i + j * 2) % 5]); } } R(g, 120, 77, 12, 8, '#2a2a2e'); }
      else if (tema === 'pizza') { R(g, 82, 36, 30, 26, '#a0522d'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) R(g, 82 + i * 8 + (j & 1) * 4, 36 + j * 6, 7, 5, '#8e4826'); R(g, 88, 50, 18, 10, '#1c1c1f'); R(g, 90, 54, 14, 6, E.luz === 0 ? '#3a1a10' : '#e8742a'); R(g, 136, 82, 20, 3, '#f2c230'); R(g, 138, 81, 16, 2, '#c8202e'); }
      else if (tema === 'bar') { R(g, 84, 18, 30, 20, '#1c1c1f'); R(g, 86, 20, 26, 16, E.luz === 0 ? '#101418' : '#4f9a3f'); R(g, 98, 20, 1, 16, '#f4f4f0'); for (let i = 0; i < 6; i++) R(g, 126 + i * 10, 52, 4, 10, ['#4f9a3f', '#8a4a2a', '#c9a043'][i % 3]); R(g, 120, 62, 72, 2, '#5a3a24'); R(g, 160, 77, 2, 8, '#9aa6b4'); R(g, 158, 75, 6, 3, '#1c1c1f'); for (const sx of [96, 108]) { R(g, sx, 86, 8, 2, Tm.acento); R(g, sx + 3, 88, 2, 12, '#9aa6b4'); } }
      else if (tema === 'tattoo') {                                     // (8.4.22) o painel de desenhos, o néon da lua, a maca e o Osvaldo no canto
        R(g, 78, 18, 32, 38, '#1c1c1f'); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { R(g, 81 + i * 9, 21 + j * 11, 7, 9, '#f4f0e0'); R(g, 83 + i * 9, 23 + j * 11, 3, 4, ['#7a4fb0', '#c8202e', '#1c1c1f', '#2a64b8'][(i + j * 2) % 4]); }
        const on = E.luz !== 0; R(g, 128, 22, 14, 3, on ? '#e0b8ff' : '#5a4a6a'); R(g, 125, 25, 4, 14, on ? '#c79af2' : '#5a4a6a'); R(g, 128, 39, 14, 3, on ? '#e0b8ff' : '#5a4a6a'); R(g, 133, 26, 3, 3, on ? '#fff2b0' : '#5a4a6a');
        R(g, 80, 84, 32, 4, '#1c1c1f'); R(g, 80, 78, 8, 6, '#2a2a2e'); R(g, 84, 88, 3, 12, '#9aa6b4'); R(g, 106, 88, 3, 12, '#9aa6b4');
        R(g, 201, 66, 7, 7, '#f4f4ec'); R(g, 202, 68, 2, 2, '#1c1c1f'); R(g, 205, 68, 2, 2, '#1c1c1f'); R(g, 204, 73, 1, 14, '#e0e0d4'); for (let j = 0; j < 4; j++) R(g, 201, 75 + j * 3, 7, 1, '#f4f4ec'); R(g, 202, 87, 1, 12, '#e0e0d4'); R(g, 206, 87, 1, 12, '#e0e0d4'); }
      else if (tema === 'grife') {                                      // o lustre, o arco com as peças (uma por cabide), o manequim e o espelho dourado
        const on = E.luz !== 0; R(g, 108, 0, 1, 8, '#c9a043'); R(g, 98, 8, 21, 2, '#e6c87a'); for (let i = 0; i < 6; i++) { R(g, 99 + i * 4, 10, 1, 3, '#e6c87a'); R(g, 98 + i * 4, 13, 2, 3, on ? '#fff2b0' : '#c9ced4'); }
        R(g, 78, 34, 34, 1, '#c9a043'); R(g, 78, 34, 1, 40, '#c9a043'); R(g, 111, 34, 1, 40, '#c9a043'); [['#26306a', 20], ['#8a2a3a', 26], ['#1c1c1f', 20]].forEach(([c, h], i) => { R(g, 84 + i * 10, 35, 1, 3, '#9aa6b4'); R(g, 81 + i * 10, 38, 7, h, c); R(g, 84 + i * 10, 39, 1, 8, '#f4f4f0'); });
        R(g, 128, 20, 18, 34, '#c9a043'); R(g, 130, 22, 14, 30, '#d8eaf4'); R(g, 131, 23, 3, 12, 'rgba(255,255,255,.7)');
        R(g, 200, 72, 9, 4, '#e8dcc0'); R(g, 199, 76, 11, 14, '#26306a'); R(g, 204, 77, 1, 12, '#e6c87a'); R(g, 204, 90, 1, 8, '#8a5a2a'); R(g, 200, 98, 9, 2, '#8a5a2a'); }
      else if (tema === 'contas') {                                     // a lousa com o gráfico, as carteiras e o violão encostado
        R(g, 78, 18, 40, 30, '#8a5a2a'); R(g, 80, 20, 36, 26, '#1f4a3a'); [[82, 38, 6], [88, 34, 10], [94, 36, 8], [100, 28, 16], [106, 24, 20]].forEach(([x, y, h], i) => R(g, x, y, 4, h, i === 2 ? '#e86a5a' : '#8fe04a')); R(g, 82, 44, 30, 1, '#f4f4f0');
        R(g, 128, 22, 22, 16, '#f4f4f0'); R(g, 130, 25, 14, 1, '#5a6470'); R(g, 130, 29, 18, 1, '#5a6470'); R(g, 130, 33, 10, 1, '#5a6470');
        for (const x of [78, 97]) { R(g, x, 82, 15, 2, '#d8b888'); R(g, x + 1, 84, 1, 16, '#9aa6b4'); R(g, x + 13, 84, 1, 16, '#9aa6b4'); R(g, x + 4, 80, 6, 2, '#f4f4f0'); }
        R(g, 203, 62, 2, 18, '#5a3a24'); R(g, 200, 80, 8, 7, '#c98a4a'); R(g, 199, 86, 10, 9, '#c98a4a'); R(g, 203, 84, 2, 2, '#1c1c1f'); }
      else if (tema === 'clinica') { R(g, 92, 22, 14, 14, '#f4f4f0'); R(g, 97, 24, 4, 10, Tm.faixa); R(g, 94, 27, 10, 4, Tm.faixa); R(g, 78, 84, 30, 4, '#f4f4f0'); R(g, 80, 88, 2, 12, '#9aa6b4'); R(g, 104, 88, 2, 12, '#9aa6b4'); R(g, 200, 82, 8, 14, '#c9a043'); R(g, 198, 70, 12, 12, '#4f9a3f'); }
    }
    // o cano da parede (o vazamento: E.agua de 0 a 1 = o jato; E.poca = a poça no chão)
    function cano(g, E) {
      if (E.agua == null && !E.poca) return;
      const x = E.canoX || 100; R(g, x, 0, 4, 66, '#9aa6b4'); R(g, x - 1, 64, 6, 3, '#7a8694'); R(g, x + 1, 0, 1, 66, '#c9ced4');
      if (E.agua > 0) { const n = Math.round(2 + E.agua * 8); for (let i = 0; i < n; i++) { const k = ((E.tt || 0) * (1.6 + E.agua) + i / n) % 1; R(g, x + 1 + Math.sin(i * 7) * E.agua * 4, 67 + k * (CHAO - 67), 2, 3, '#5ab0e8'); } if (E.agua > 0.6) R(g, x - 4, 66, 12, 2, 'rgba(90,176,232,.8)'); }
      if (E.poca > 0) { const w = Math.round(10 + E.poca * 60); R(g, x + 2 - w / 2, CHAO + 4, w, 3, 'rgba(90,176,232,.75)'); R(g, x + 6 - w / 3, CHAO + 4, w / 4, 1, 'rgba(220,240,255,.8)'); }
    }
    // o gerador (amarelo, sobre rodinhas) e os cacos da bandeja que caiu
    function objetos(g, E) {
      if (E.gerador) { const x = Math.round(E.gerador.x), y = 104; R(g, x - 9, y - 12, 18, 11, '#f2c230'); R(g, x - 7, y - 10, 7, 5, '#2a2a2e'); R(g, x + 2, y - 10, 5, 2, '#c8202e'); R(g, x - 8, y - 1, 3, 3, '#1c1c1f'); R(g, x + 5, y - 1, 3, 3, '#1c1c1f'); if (E.gerador.liga) { R(g, x + 9, y - 6, 18, 1, '#1c1c1f'); if (((E.tt * 4) | 0) % 2) R(g, x - 4, y - 16, 2, 2, 'rgba(200,200,200,.7)'); } }
      for (const c of E.cacos || []) R(g, c.x, c.y, c.w, 1, '#f4f4f0');
    }
    function manchas(g, E) { for (const m of E.manchas || []) { if (m.v <= 0) continue; const a = m.v; g.globalAlpha = 0.35 + a * 0.6; R(g, m.x - m.r, m.y - 2, m.r * 2, 4, m.c); R(g, m.x - m.r + 2, m.y - 3, m.r * 2 - 4, 6, m.c); g.globalAlpha = 1; if (m.sel) { R(g, m.x - m.r - 3, m.y - 6, m.r * 2 + 6, 1, '#f2c230'); R(g, m.x - m.r - 3, m.y + 5, m.r * 2 + 6, 1, '#f2c230'); } } }
    const escuro = (g, E) => { if (E.luz === 0) { g.fillStyle = 'rgba(8,12,30,.6)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(154,208,236,.18)'; g.fillRect(14, 20, 56, 40); } };
    // as partículas: { x, y, vx, vy, c, v (vida), s (tamanho), gr (gravidade) }
    function particulas(g, P, dt) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.v -= dt; if (p.v <= 0) { P.splice(i, 1); continue; } p.vy += (p.gr || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; R(g, p.x, p.y, p.s || 1, p.s || 1, p.c); } }
    const faisca = (P, x, y, c, n, f) => { for (let i = 0; i < (n || 6); i++) P.push({ x, y, vx: rnd(-1, 1) * (f || 40), vy: rnd(-1.2, 0.2) * (f || 40), c: c || '#f2c230', v: rnd(0.25, 0.6), s: 1, gr: 90 }); };
    const confete = (P, n) => { for (let i = 0; i < n; i++) P.push({ x: rnd(0, W), y: rnd(-20, 0), vx: rnd(-10, 10), vy: rnd(20, 45), c: pick(CAMISAS), v: rnd(2, 4), s: 2 }); };
    // o pedido do cliente no minijogo do aperto: balão grande (o ícone em dobro), contorno escuro, em cima da cabeça
    function pedido(g, x, y, k, triste) { R(g, x - 11, y - 22, 22, 20, '#14202e'); R(g, x - 10, y - 21, 20, 18, triste ? '#ffd0c4' : '#f4f4f0'); R(g, x - 2, y - 2, 4, 2, '#14202e'); R(g, x - 1, y - 3, 2, 2, triste ? '#ffd0c4' : '#f4f4f0'); icone(g, k, x - 8, y - 20, 2); }
    function coracao(g, x, y) { R(g, x, y, 2, 2, '#e8572a'); R(g, x + 3, y, 2, 2, '#e8572a'); R(g, x, y + 1, 5, 2, '#e8572a'); R(g, x + 1, y + 3, 3, 1, '#e8572a'); R(g, x + 2, y + 4, 1, 1, '#e8572a'); }
    function balao(g, x, y, k, cor) { R(g, x - 7, y - 12, 14, 12, cor || '#f4f4f0'); R(g, x - 1, y, 2, 2, cor || '#f4f4f0'); if (k === '?') { R(g, x - 2, y - 10, 4, 2, '#1c1c1f'); R(g, x + 1, y - 9, 2, 3, '#1c1c1f'); R(g, x - 1, y - 6, 2, 2, '#1c1c1f'); R(g, x - 1, y - 3, 2, 2, '#1c1c1f'); } else if (k === '!') { R(g, x - 1, y - 10, 2, 5, '#c8202e'); R(g, x - 1, y - 4, 2, 2, '#c8202e'); } else if (k === 'x') { for (let i = 0; i < 6; i++) { R(g, x - 3 + i, y - 9 + i, 1, 1, '#c8202e'); R(g, x + 2 - i, y - 9 + i, 1, 1, '#c8202e'); } } else if (k === 'ok') { for (let i = 0; i < 3; i++) R(g, x - 3 + i, y - 6 + i, 1, 1, '#4f9a3f'); for (let i = 0; i < 5; i++) R(g, x + i, y - 5 - i, 1, 1, '#4f9a3f'); } else if (ICONE[k]) icone(g, k, x - 4, y - 10, 1); }

    // ================================================================ O PAINEL (#imCena): o título, a frase, o canvas, o selo e os botões
    function css() {
      if (document.getElementById('imAcCss')) return; const st = document.createElement('style'); st.id = 'imAcCss';
      st.textContent = '#imCena{position:fixed;inset:0;z-index:160;display:flex;align-items:center;justify-content:center;background:rgba(8,12,20,.88);padding:calc(6px + env(safe-area-inset-top,0px)) max(6px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(6px,env(safe-area-inset-left,0px));box-sizing:border-box}'
        + '#imCena .icx{display:flex;flex-direction:column;width:min(100%,600px);height:100%;max-height:460px;min-height:0;box-sizing:border-box;background:#14202e;border:2px solid #f2c230;box-shadow:0 4px 0 rgba(0,0,0,.5);color:#f4f4ec;font:600 12px/1.3 var(--font-body,sans-serif)}'
        + '#imCena .itp{display:flex;flex-direction:column;gap:2px;padding:6px 10px;border-bottom:2px solid #2c4460;flex:none}#imCena h3{margin:0;font:700 13px/1.15 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230;overflow-wrap:anywhere}#imCena .isub{color:#d8dee6;min-height:15px;overflow-wrap:anywhere}'
        + '#imCena .itela{position:relative;flex:1 1 0;min-height:0;width:100%;line-height:0;background:#0c1420}#imCena .itela>canvas{display:block;image-rendering:pixelated;image-rendering:crisp-edges;width:100%;height:100%;object-fit:contain;touch-action:none;cursor:pointer}'   // (8.0.48, bug do Herick: "não estão dentro da tela totalmente, então eu nunca consigo sair") o tamanho do canvas vinha de 100vh, que no celular é maior que a área do jogo: a barra do CONTINUAR caía para fora. Agora o canvas ocupa só o que sobra entre o título e os botões (object-fit: contain), em qualquer tela
        + '#imCena .iselo{position:absolute;left:50%;top:13%;transform:translate(-50%,-50%) rotate(-5deg);padding:4px 12px;font:700 clamp(15px,3.4vw,26px)/1.1 var(--font-display,monospace);letter-spacing:.06em;white-space:nowrap;border:3px solid currentColor;background:rgba(20,32,46,.9);box-shadow:0 4px 0 rgba(0,0,0,.45);pointer-events:none;line-height:1.1}'
        + '#imCena .iselo.ok{color:#8fe04a}#imCena .iselo.meio{color:#f2c230}#imCena .iselo.err{color:#ff7a5a}'
        + '#imCena .ibx{display:flex;align-items:center;gap:8px;padding:6px 10px;border-top:2px solid #2c4460;min-height:44px;flex:none}#imCena .ires{flex:1;min-width:0;white-space:pre-line;overflow-wrap:anywhere;max-height:64px;overflow-y:auto}#imCena .ires:empty{display:none}'
        + '#imCena .ibts{display:flex;gap:6px;margin-left:auto;flex-wrap:wrap;justify-content:flex-end}#imCena button{min-height:44px;min-width:64px;padding:4px 12px;font:700 12px/1.1 var(--font-display,monospace);letter-spacing:.04em;background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer}#imCena button.pri{background:#f2c230;color:#14202e;border-color:#b88a10}#imCena button:active{transform:translateY(2px)}'
        + '#imCena button.ico{min-width:60px;padding:4px 8px}#imCena button.ico canvas{width:32px;height:32px;aspect-ratio:auto;cursor:inherit;pointer-events:none}'
        + '@media (max-height:420px){#imCena .itp{padding:4px 8px}#imCena h3{font-size:12px}#imCena .isub{font-size:11px}#imCena .ibx{padding:4px 8px}#imCena .ires{font-size:11px}}'
        + '@media (prefers-reduced-motion:reduce){#imCena .iselo{transform:translate(-50%,-50%)}}';
      document.head.appendChild(st);
    }
    // abre o painel: devolve { el, cv, g, sub, res, bts, selo(k), fechar }
    function painel(tit, sub) {
      css(); const el = document.createElement('div'); el.id = 'imCena'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', tit || '');
      el.innerHTML = '<div class="icx"><div class="itp"><h3></h3><div class="isub" aria-live="polite"></div></div><div class="itela"><canvas width="' + W + '" height="' + H + '"></canvas></div><div class="ibx"><div class="ires" aria-live="polite"></div><div class="ibts"></div></div></div>';
      el.querySelector('h3').textContent = tit || ''; el.querySelector('.isub').textContent = sub || '';
      (document.getElementById('raizJogo') || document.body).appendChild(el);
      const cv = el.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const P = { el, cv, g, sub: el.querySelector('.isub'), res: el.querySelector('.ires'), bts: el.querySelector('.ibts'), aberto: true };
      P.selo = (k) => { const s = document.createElement('div'); s.className = 'iselo ' + (k === 2 ? 'ok' : k === 1 ? 'meio' : 'err'); s.textContent = T(k === 2 ? TX.certo : k === 1 ? TX.meio : TX.errado); el.querySelector('.itela').appendChild(s); };
      P.botao = (txt, fn, pri) => { const b = document.createElement('button'); b.type = 'button'; if (pri) b.className = 'pri'; b.textContent = txt; b.onclick = (e) => { e.stopPropagation(); try { api.som(); } catch (er) { /* nada */ } fn(); }; P.bts.appendChild(b); return b; };
      P.fechar = () => { P.aberto = false; el.remove(); };
      // o ponto lógico (0..240, 0..135) de um toque no canvas
      P.ponto = (ev) => { const r = cv.getBoundingClientRect(), e = Math.min(r.width / W, r.height / H) || 1, ox = r.left + (r.width - W * e) / 2, oy = r.top + (r.height - H * e) / 2; return { x: (ev.clientX - ox) / e, y: (ev.clientY - oy) / e }; };   // (8.0.48) o desenho fica centrado dentro do canvas (object-fit: contain)
      return P;
    }
    // o laço: chama passo(dt, tt) até ele devolver true ou o painel fechar
    function laco(P, passo) {
      return new Promise((ok) => {
        let t0 = performance.now(), tt = 0;
        const q = (agora) => { if (!P.aberto) { ok(); return; } const dt = Math.min(0.05, (agora - t0) / 1000); t0 = agora; tt += dt; let fim = false; try { fim = passo(dt, tt); } catch (e) { console.warn('[Imóveis] cena:', e); fim = true; } if (fim) { ok(); return; } requestAnimationFrame(q); };
        requestAnimationFrame(q);
      });
    }
    // o fim de qualquer cena ou minijogo: o selo, o texto e CONTINUAR (Enter/Espaço/A também)
    function fechamento(P, ok, txt, desenhar) {
      P.bts.innerHTML = ''; P.selo(ok); P.res.textContent = txt || ''; if (ok === 2) somOk(); else if (ok === 0) somErro(); else bip(440, 440, 0.15, 0.04);
      return new Promise((fim) => {
        let foi = false; const sai = () => { if (foi) return; foi = true; document.removeEventListener('keydown', tecla); P.fechar(); fim(); };
        const tecla = (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); sai(); } };
        setTimeout(() => document.addEventListener('keydown', tecla), 250);
        const b = P.botao(T(TX.continuar), sai, true); try { b.focus({ preventScroll: true }); } catch (e) { /* nada */ }
        if (desenhar) laco(P, (dt, tt) => { desenhar(dt, tt); return foi; });
        let pad = 0; const gp = () => { if (foi) return; const G = navigator.getGamepads ? [...navigator.getGamepads()].find((x) => x) : null; if (G && G.buttons[0] && G.buttons[0].pressed) { if (pad > 0.3) { sai(); return; } } else pad = Math.max(pad, 0.31); requestAnimationFrame(gp); }; setTimeout(gp, 300);
      });
    }

    // ================================================================ AS CENAS
    // cena({ tipo, tema, ok (0, 1, 2), tit, txt, prob ('agua' | 'luz' | 'geral'), flash, trofeu, festa })
    const LEGENDA = { conserto: TX.cConserto, faxina: TX.cFaxina, obra: TX.cObra, contrata: TX.cContrata, propaganda: TX.cPropaganda, movimento: TX.cMovimento, vazio: TX.cVazio, fiscal: TX.cFiscal, venda: TX.cVenda, gerador: TX.cGerador };
    async function cena(o) {
      const P = painel(o.tit, T(LEGENDA[o.tipo] || TX.cMovimento)), tema = TEMAS[o.tema] ? o.tema : 'lanche', Tm = TEMAS[tema], ok = o.ok == null ? 2 : o.ok, g = P.g;
      const E = { tt: 0, luz: 1 }, PT = [], gente = [], dur = 5.6;
      const ext = !!Tm.ext, porta = ext ? { x: 250, y: 104 } : { x: 224, y: 104 }, balc = ext ? { x: 190, y: 104 } : { x: 158, y: 95 };
      const novo = (x, y, extra) => { const a = Object.assign({ x, y, dir: -1, cor: coresGente(), fase: rnd(0, 6), vel: 30 }, extra || {}); gente.push(a); return a; };
      const ir = (a, x, y, vel) => { a.ax = x; a.ay = y == null ? a.y : y; if (vel) a.vel = vel; };
      const atendente = novo(balc.x, balc.y - (ext ? 0 : 0), { dir: -1, cor: coresGente({ cam: Tm.acento || '#f2c230' }), avental: ext ? null : '#f4f4f0' });
      if (ext) { atendente.x = 196; atendente.y = 104; }
      // o roteiro: cada tipo arma o começo e devolve passo(tt) (o que muda com o tempo)
      let passo = () => {}; const fila = [];
      const clientes = (n, x0) => { for (let i = 0; i < n; i++) { const c = novo((x0 || 40) + i * 16 + rnd(-3, 3), 112 + (i % 2) * 8, { dir: 1, humor: 'feliz', esc: tema === 'escola' ? 0.72 : 1 }); fila.push(c); } };   // (na escolinha, os alunos)
      if (o.tipo === 'conserto' || o.tipo === 'gerador') {
        const pb = o.tipo === 'gerador' ? 'luz' : o.prob || 'geral'; if (pb === 'agua') { E.agua = 0.8; E.poca = 0.6; E.canoX = ext ? 186 : 100; } if (pb === 'luz') E.luz = 0;
        if (pb === 'geral') E.manchas = [{ x: 70, y: 112, r: 6, c: '#6a5a3a', v: 0.8 }, { x: 150, y: 120, r: 5, c: '#6a5a3a', v: 0.7 }];
        const alvoX = pb === 'agua' ? (E.canoX + 10) : pb === 'luz' ? (ext ? 160 : 110) : 90;
        const w1 = novo(porta.x, 110, { cor: coresGente({ cam: '#2a64b8', cal: '#2a3a5a' }), bone: '#f2c230', ferr: o.tipo === 'gerador' ? 'caixa' : 'chave', braco: 'frente' }), w2 = novo(porta.x + 16, 116, { cor: coresGente({ cam: '#2a64b8', cal: '#2a3a5a' }), bone: '#f2c230', ferr: pb === 'luz' ? 'caixa' : 'chave', braco: 'frente' });
        ir(w1, alvoX, 110); ir(w2, alvoX + 18, 116);
        if (o.tipo === 'gerador') { E.gerador = { x: porta.x + 30 }; w1.ferr = null; }
        passo = (tt) => {
          if (E.gerador && !E.gerador.liga) { E.gerador.x = Math.max(alvoX - 16, w1.x - 14); if (tt > 2.6 && ok >= 1) { E.gerador.liga = true; bip(90, 140, 0.4, 0.05, 'sawtooth'); } }
          const chegou = tt > 1.8; if (chegou && tt < 3.6) { for (const w of [w1, w2]) { w.braco = 'trab'; w.dir = -1; } if (Math.random() < 0.25) faisca(PT, alvoX - 6, pb === 'agua' ? 70 : pb === 'luz' ? 20 : 104, pb === 'agua' ? '#c4e4f4' : '#f2c230', 3); if (Math.random() < 0.05) somToc(); }
          if (tt > 3.6) {
            for (const w of [w1, w2]) w.braco = ok ? (tt > 4 ? 'cima' : 'frente') : 'baixo';
            if (ok === 2) { E.agua = E.agua != null ? Math.max(0, E.agua - 0.03) : E.agua; E.poca = Math.max(0, (E.poca || 0) - 0.01); E.luz = 1; for (const m of E.manchas || []) m.v = Math.max(0, m.v - 0.03); if (!E.cli && tt > 4) { E.cli = 1; clientes(2, 30); for (const c of fila) ir(c, c.x + 60, c.y); } }
            else if (ok === 1) { if (E.agua != null) E.agua = Math.max(0.15, E.agua - 0.03); E.poca = Math.max(0.25, (E.poca || 0) - 0.005); if (pb === 'luz') E.luz = Math.floor(tt * 4) % 3 ? 1 : 0; }
            else { if (E.agua != null) E.agua = Math.min(1.3, E.agua + 0.02); E.poca = Math.min(1.2, (E.poca || 0) + 0.01); if (pb === 'luz' && Math.random() < 0.12) faisca(PT, alvoX - 6, 20, '#f2c230', 8, 60); if (!w1.deitado && tt > 4) { w1.deitado = true; w1.ferr = null; somErro(); } w2.humor = 'triste'; }
          }
        };
      } else if (o.tipo === 'faxina') {
        E.manchas = []; for (let i = 0; i < 6; i++) E.manchas.push({ x: rnd(30, 200), y: rnd(106, 128), r: rnd(4, 7) | 0, c: pick(['#6a5a3a', '#4a3a2a', '#8a7a5a']), v: 1 });
        const f1 = novo(porta.x, 112, { cor: coresGente({ cam: '#3aa89a' }), ferr: 'rodo' }), f2 = novo(porta.x + 14, 122, { cor: coresGente({ cam: '#3aa89a' }), ferr: 'rodo' });
        passo = (tt) => {
          for (const [f, k] of [[f1, 0], [f2, 1]]) { const alvo = E.manchas.filter((m, i) => i % 2 === k && m.v > 0)[0]; if (alvo) { if (Math.hypot(f.x - alvo.x - 6, f.y - alvo.y) > 3) ir(f, alvo.x + 6, alvo.y); else { alvo.v -= (ok === 0 ? 0.004 : 0.03); f.braco = 'trab'; if (Math.random() < 0.1) faisca(PT, alvo.x, alvo.y - 2, '#e8f4fa', 2, 20); } } else { f.braco = ok ? 'cima' : 'baixo'; } }
          if (ok === 0 && tt > 3.4 && !E.balde) { E.balde = 1; E.poca = 0.2; E.canoX = f2.x - 2; f2.humor = 'triste'; somErro(); }
          if (E.balde) E.poca = Math.min(1, E.poca + 0.01);
          if (ok === 2 && tt > 4.4 && !E.cli) { E.cli = 1; clientes(2, 30); for (const c of fila) ir(c, c.x + 60, c.y); }
        };
      } else if (o.tipo === 'obra') {
        E.corPinta = pick(['#bfe0d0', '#f4dcb0', '#cfe0f4', '#f0d0d8', '#e0e8c0']); E.corNova = 0;
        const p1 = novo(porta.x, 112, { cor: coresGente({ cam: '#f4f4f0', cal: '#c9ced4' }), bone: '#f4f4f0', ferr: 'rolo', tinta: E.corPinta, braco: 'frente' }), p2 = novo(porta.x + 14, 122, { cor: coresGente({ cam: '#f4f4f0', cal: '#c9ced4' }), ferr: 'caixa', braco: 'frente' });
        ir(p1, 20, 112); ir(p2, 60, 122);
        passo = (tt) => { if (tt > 1.4 && tt < 4.4) { p1.braco = 'trab'; E.corNova = Math.min(1, (tt - 1.4) / 3); ir(p1, 20 + E.corNova * 190, 112, 70); if (Math.random() < 0.2) PT.push({ x: rnd(0, W * E.corNova), y: rnd(20, 90), vx: 0, vy: 8, c: 'rgba(255,255,255,.6)', v: 0.6, s: 1 }); } if (tt > 4.4) { p1.braco = 'cima'; p2.braco = 'cima'; if (!E.cli) { E.cli = 1; clientes(3, 20); for (const c of fila) ir(c, c.x + 70, c.y); } } };
      } else if (o.tipo === 'contrata') {
        const n1 = novo(porta.x, 112, { cor: coresGente({ cam: Tm.acento || '#2a64b8' }), avental: ext ? null : '#f4f4f0' }), n2 = novo(porta.x + 16, 120, { cor: coresGente({ cam: Tm.acento || '#2a64b8' }), avental: ext ? null : '#f4f4f0' });
        ir(n1, balc.x - 30, 112); ir(n2, balc.x - 14, 120); atendente.dir = 1; ir(atendente, balc.x - 44, 112);
        passo = (tt) => {
          if (tt > 1.8 && tt < 2.6) { atendente.braco = 'frente'; n1.braco = 'frente'; n1.dir = -1; atendente.dir = 1; }
          if (tt > 2.6 && !E.pos) { E.pos = 1; atendente.braco = 'baixo'; n1.braco = 'baixo'; ir(n1, balc.x - 6, balc.y); ir(n2, balc.x + 14, balc.y); ir(atendente, balc.x + 30, balc.y); clientes(3, 20); for (const c of fila) ir(c, c.x + 50, c.y); }
          if (tt > 3.8) {
            if (ok >= 1) { n1.ferr = 'bandeja'; n1.braco = 'frente'; if (ok === 2 && Math.random() < 0.06) PT.push({ x: rnd(80, 140), y: 90, vx: 0, vy: -12, c: '#e8572a', v: 1, s: 2, cor: 1 }); for (const c of fila) c.humor = ok === 2 ? 'feliz' : null; }
            else if (!E.caiu) { E.caiu = 1; n1.ferr = null; faisca(PT, n1.x - 6, n1.y - 12, '#f4f4f0', 10, 50); somErro(); n1.humor = 'triste'; for (const c of fila) c.humor = 'triste'; E.cacos = [0, 1, 2, 3, 4].map(() => ({ x: Math.round(n1.x - 14 + rnd(0, 22)), y: Math.round(CHAO + 2 + rnd(0, 6)), w: 1 + (Math.random() * 3 | 0) })); }
          }
        };
      } else if (o.tipo === 'propaganda') {
        E.rua = []; const prom = { x: 30, y: 54, dir: 1, cor: coresGente({ cam: Tm.acento || '#f2c230' }), ferr: 'placa', placa: Tm.acento || '#f2c230', esc: 0.7, braco: 'frente' }; E.rua.push(prom);
        const quantos = ok === 2 ? 5 : ok === 1 ? 2 : 1;
        passo = (tt) => { prom.fase = tt * 3; prom.x = 30 + Math.sin(tt * 1.4) * 8; prom.dir = Math.cos(tt * 1.4) > 0 ? 1 : -1; if (tt > 1.2 && fila.length < quantos && Math.random() < 0.06) { const c = novo(porta.x + 6, 108 + (fila.length % 3) * 7, { dir: -1, humor: ok === 2 ? 'feliz' : null }); fila.push(c); ir(c, 60 + fila.length * 14, c.y); } if (ok === 0 && tt > 3 && !E.chuva) { E.chuva = 1; } if (E.chuva) for (let i = 0; i < 3; i++) PT.push({ x: rnd(14, 70), y: 20, vx: -4, vy: 80, c: 'rgba(196,228,244,.8)', v: 0.45, s: 1 }); };
      } else if (o.tipo === 'movimento') {
        clientes(ok === 0 ? 2 : 6, 16); fila.forEach((c, i) => ir(c, 30 + i * 18, c.y));
        passo = (tt) => {
          if (o.flash && tt > 1.6 && tt < 3.6) { if (!E.infl) { E.infl = novo(porta.x, 108, { cor: coresGente({ cam: '#e86a9a' }), ferr: 'celular', braco: 'frente' }); ir(E.infl, 120, 108); } if (Math.random() < 0.08) { E.flash = 0.12; bip(1800, 2400, 0.05, 0.03); } }
          if (o.trofeu && tt > 1.4) { E.quadro = true; atendente.ferr = tt < 3.2 ? 'trofeu' : null; atendente.braco = tt < 3.2 ? 'cima' : 'baixo'; if (!E.conf) { E.conf = 1; confete(PT, 40); } }
          if (o.festa && !E.conf) { E.conf = 1; confete(PT, 50); }
          if (ok >= 1) for (const c of fila) c.pula = Math.random() < 0.02 ? !c.pula : c.pula; else for (const c of fila) { c.humor = 'triste'; if (tt > 2.4) { c.dir = 1; ir(c, porta.x + 20, c.y); } }
          if (ok === 2 && Math.random() < 0.03) PT.push({ x: rnd(30, 140), y: 96, vx: 0, vy: -14, c: '#e8572a', v: 1, s: 2, cor: 1 });
        };
      } else if (o.tipo === 'vazio') {
        clientes(3, 50); E.porta = 0;
        passo = (tt) => { for (const c of fila) { c.humor = 'triste'; if (tt > 1) { c.dir = 1; ir(c, porta.x + 30, c.y, 26); } } atendente.humor = tt > 2.6 ? 'triste' : null; if (tt > 3 && Math.random() < 0.02) PT.push({ x: -4, y: 118, vx: 40, vy: 0, c: '#c9a043', v: 6, s: 3 }); if (o.luz === 0 && tt > 2) E.luz = 0; };
      } else if (o.tipo === 'fiscal') {
        const fi = novo(porta.x, 112, { cor: coresGente({ cam: '#5a6470', cal: '#2a2a2e' }), ferr: 'prancheta', braco: 'frente' }); ir(fi, 60, 112, 24);
        passo = (tt) => { if (tt > 2.4 && tt < 3.6) { fi.dir = 1; ir(fi, 110, 112, 30); } if (tt > 3.6) { fi.dir = -1; E.bal = ok ? 'ok' : 'x'; } };
        const d0 = passo; passo = (tt) => { d0(tt); if (E.bal) balao(g, fi.x, fi.y - 26, E.bal); };
      } else if (o.tipo === 'venda') {
        const emp = novo(porta.x, 112, { cor: coresGente({ cam: '#1c1c1f', cal: '#1c1c1f' }), ferr: 'prancheta', braco: 'frente' }); ir(emp, 120, 112); atendente.dir = 1; ir(atendente, 104, 112);
        passo = (tt) => { if (tt > 2) { emp.braco = 'frente'; atendente.braco = 'frente'; emp.ferr = null; } if (tt > 3) { E.placa = true; if (!E.som) { E.som = 1; try { api.somDinheiro(); } catch (e) { /* nada */ } } } };
      }
      const desenhar = (dt, tt) => {
        E.tt = tt; g.clearRect(0, 0, W, H); E.atras = ext ? null : () => { for (const a of gente.filter((q) => q.y < CHAO).sort((p, q) => p.y - q.y)) boneco(g, a); }; cenario(g, tema, E);
        for (const a of gente) { if (a.ax != null) { const dx = a.ax - a.x, dy = a.ay - a.y, d = Math.hypot(dx, dy); if (d > 1) { const st = Math.min(d, (a.vel || 30) * dt); a.x += dx / d * st; a.y += dy / d * st; a.anda = true; a.fase += dt * 12; if (Math.abs(dx) > 0.5) a.dir = dx > 0 ? 1 : -1; } else a.anda = false; } else a.anda = false; if (a.pula) a.fase += dt * 10; }
        const ord = gente.slice().sort((a, b) => a.y - b.y); for (const a of ord) if (a.y >= CHAO || ext) boneco(g, a);
        particulas(g, PT, dt); for (const p of PT) if (p.cor) coracao(g, p.x, p.y);
        escuro(g, E); if (E.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + clamp(E.flash * 6, 0, 0.8) + ')'; g.fillRect(0, 0, W, H); E.flash -= dt; }
        passo(tt);
      };
      let pulou = false; P.botao(T(TX.pular), () => { pulou = true; });
      const tPad = setInterval(() => { const G = navigator.getGamepads ? [...navigator.getGamepads()].find((x) => x) : null; if (G && G.buttons[1] && G.buttons[1].pressed) pulou = true; }, 120);
      const tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pulou = true; } }; document.addEventListener('keydown', tecla);
      await laco(P, (dt, tt) => { desenhar(dt, tt); return pulou || tt >= dur; });
      document.removeEventListener('keydown', tecla); clearInterval(tPad);
      if (pulou) for (let k = 0; k < 60; k++) desenhar(0.1, dur * 0.6 + k * 0.05);   // pulou: avança o roteiro até o fim (o quadro final mostra o resultado)
      let tf = dur; await fechamento(P, ok, o.txt, (dt) => { tf += dt; desenhar(dt, tf); });
    }

    // ================================================================ OS MINIJOGOS: jogar({ tipo, tema, tit, resultado(q) => { ok, txt } }) devolve q (0 a 1)
    function controlePad() { const G = navigator.getGamepads ? [...navigator.getGamepads()].find((x) => x) : null; return G ? G.buttons.map((b) => !!(b && b.pressed)) : []; }
    async function jogarSimples(o) {   // (8.0.55) os 4 minijogos simples de antes: só valem se o imoveisMinijogos.js não carregar
      const tipo = o.tipo, tema = TEMAS[o.tema] ? o.tema : 'lanche', Tm = TEMAS[tema];
      const TIT = { conserto: TX.mgConserto, faxina: TX.mgFaxina, aperto: TX.mgAperto, panfleto: TX.mgPanfleto }, INS0 = { conserto: TX.inConserto, faxina: TX.inFaxina, aperto: TX.inAperto, panfleto: TX.inPanfleto }, KB = { faxina: TX.kFaxina, aperto: TX.kAperto, panfleto: TX.kPanfleto };
      const fino = (() => { try { return matchMedia('(pointer:fine)').matches; } catch (e) { return false; } })(), insTxt = (k) => T(INS0[k] || TX.inConserto) + (fino && KB[k] ? ' ' + T(KB[k]) : ''), INS = {};   // (revisor de HUD) a dica de teclado só aparece para quem tem mouse
      const P = painel((o.tit ? o.tit + ' · ' : '') + T(o.titMg || TIT[tipo] || TX.mgConserto), insTxt(tipo)), g = P.g, E = { tt: 0, luz: 1 }, PT = [];
      const info = document.createElement('span'); info.style.cssText = 'font-weight:700;color:#f2c230;white-space:nowrap'; P.res.textContent = ''; P.res.appendChild(info);
      let q = 0, acabou = false, desistiu = false, padAntes = [];
      const eu = { x: 120, y: 114, dir: -1, cor: o.cor || coresGente({ cam: '#2a64b8' }), fase: 0 };
      const contagem = 1.6;   // "Prepare-se..." antes de valer
      let acao = null;        // o que o toque/tecla faz em cada minijogo
      let desenha = () => {};
      if (tipo === 'conserto') {
        E.agua = 0.9; E.poca = 0.5; E.canoX = Tm.ext ? 186 : 100; eu.x = E.canoX + 12; eu.y = 112; eu.ferr = 'chave'; eu.braco = 'frente';
        let pos = 0, vel = 1.1, sentido = 1, hits = 0, tent = 0, zona = { a: 0.42, b: 0.6 }, travar = 0;
        const novaZona = () => { const w = Math.max(0.1, 0.2 - hits * 0.04); const a = rnd(0.12, 0.88 - w); zona = { a, b: a + w }; };
        novaZona();
        acao = () => { if (acabou || E.tt < contagem || travar > 0) return; tent++; travar = 0.35; if (pos >= zona.a && pos <= zona.b) { hits++; somOk(); faisca(PT, E.canoX + 2, 66, '#c4e4f4', 8, 40); E.agua = Math.max(0, 0.9 - hits * 0.3); vel += 0.35; novaZona(); } else { somErro(); faisca(PT, E.canoX + 2, 70, '#5ab0e8', 10, 60); E.poca = Math.min(1.2, E.poca + 0.15); } if (hits >= 3 || tent >= 5) { acabou = true; q = hits >= 3 ? clamp(1 - (tent - 3) * 0.12, 0.76, 1) : hits / 3 * 0.7; } };
        desenha = (dt) => {
          if (E.tt >= contagem && !acabou) { pos += sentido * vel * dt; if (pos > 1) { pos = 1; sentido = -1; } if (pos < 0) { pos = 0; sentido = 1; } }
          travar -= dt; eu.braco = travar > 0 ? 'trab' : 'frente'; eu.fase = E.tt * 8;
          const bx = 40, by = 8, bw = 160; R(g, bx - 2, by - 2, bw + 4, 12, '#14202e'); R(g, bx, by, bw, 8, '#5a6470'); R(g, bx + zona.a * bw, by, (zona.b - zona.a) * bw, 8, '#8fe04a'); R(g, bx + pos * bw - 1, by - 3, 3, 14, '#f4f4f0');
          for (let i = 0; i < 3; i++) R(g, 206 + i * 10, 9, 7, 7, i < hits ? '#8fe04a' : '#2a3442');
          info.textContent = t(TX.apertos, hits, tent);
        };
      } else if (tipo === 'faxina') {
        E.manchas = []; for (let i = 0; i < 9; i++) E.manchas.push({ x: rnd(20, 210) | 0, y: rnd(104, 130) | 0, r: rnd(4, 8) | 0, c: pick(['#6a5a3a', '#4a3a2a', '#8a7a5a', '#5a6a3a']), v: 1, d: 2 });
        let lim = 13, sel = 0; eu.ferr = 'rodo'; eu.x = 120; eu.y = 116;
        const limpar = (m) => { if (!m || m.v <= 0) return; m.d--; m.v = m.d / 2; eu.ax = m.x + 7; eu.ay = m.y; eu.dir = -1; somToc(); faisca(PT, m.x, m.y - 2, '#e8f4fa', 5, 30); if (m.d <= 0) { m.v = 0; bip(880, 1320, 0.08, 0.04); } };
        const vivas = () => E.manchas.filter((m) => m.v > 0);
        acao = (p) => { if (acabou || E.tt < contagem) return; if (p) { const m = vivas().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (m && Math.hypot(m.x - p.x, m.y - p.y) < m.r + 10) limpar(m); } else limpar(vivas()[sel % Math.max(1, vivas().length)]); };
        P.mover = (k) => { const L = vivas(); if (!L.length) return; sel = (sel + k + L.length) % L.length; };
        desenha = (dt) => {
          if (E.tt >= contagem && !acabou) lim -= dt; const L = vivas(); E.manchas.forEach((m) => { m.sel = false; }); if (L.length) L[sel % L.length].sel = true;
          if (eu.ax != null) { const dx = eu.ax - eu.x, dy = eu.ay - eu.y, d = Math.hypot(dx, dy); if (d > 1) { const st = Math.min(d, 90 * dt); eu.x += dx / d * st; eu.y += dy / d * st; eu.anda = true; eu.fase += dt * 14; } else { eu.anda = false; eu.braco = 'trab'; eu.fase += dt * 8; } }
          if (!L.length || lim <= 0) { acabou = true; const tot = E.manchas.length, ok = tot - L.length; q = clamp(ok / tot, 0, 1); }
          info.textContent = t(TX.tempo, Math.max(0, Math.ceil(lim))) + ' · ' + t(TX.acertos, E.manchas.length - L.length);
        };
      } else if (tipo === 'aperto') {
        const itens = Tm.itens, fila = []; let lim = 16, certos = 0, erros = 0, travar = 0; eu.x = Tm.ext ? 196 : 158; eu.y = Tm.ext ? 104 : 95; eu.dir = -1; eu.avental = Tm.ext ? null : '#f4f4f0';
        const chegar = () => { const c = { x: -10, y: 112, dir: 1, cor: coresGente(), fase: 0, quer: Math.floor(Math.random() * 3), alvo: 0 }; fila.push(c); };
        for (let i = 0; i < 3; i++) chegar();
        acao = (k) => { if (acabou || E.tt < contagem || travar > 0 || k == null) return; const c = fila[0]; if (!c || c.x < (Tm.ext ? 150 : 110)) return; if (k === c.quer) { certos++; somOk(); c.humor = 'feliz'; c.sai = true; fila.shift(); saindo.push(c); eu.ferr = 'bandeja'; eu.braco = 'frente'; setTimeout(() => { eu.ferr = null; eu.braco = 'baixo'; }, 260); chegar(); PT.push({ x: c.x - 2, y: c.y - 30, vx: 0, vy: -12, c: '#e8572a', v: 0.8, s: 2, cor: 1 }); } else { erros++; somErro(); c.humor = 'triste'; travar = 0.7; } };
        const saindo = [];
        // os 3 botões com o ícone de cada item
        itens.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ico'; b.setAttribute('aria-label', (i + 1) + ': ' + T(TX[k])); const cv = document.createElement('canvas'); cv.width = 8; cv.height = 8; icone(cv.getContext('2d'), k, 0, 0, 1); b.appendChild(cv); const n = document.createElement('small'); n.textContent = ' ' + (i + 1); n.style.cssText = 'font:700 11px var(--font-display,monospace);vertical-align:top'; b.appendChild(n); b.onclick = (e) => { e.stopPropagation(); acao(i); }; P.bts.appendChild(b); });
        desenha = (dt) => {
          if (E.tt >= contagem && !acabou) lim -= dt; travar -= dt;
          const balX = Tm.ext ? 168 : 128; fila.forEach((c, i) => { const ax = balX - i * 18; if (c.x < ax - 1) { c.x = Math.min(ax, c.x + 60 * dt); c.anda = true; c.fase += dt * 14; } else c.anda = false; });
          for (let i = saindo.length - 1; i >= 0; i--) { const c = saindo[i]; c.dir = -1; c.x -= 70 * dt; c.anda = true; c.fase += dt * 14; if (c.x < -12) saindo.splice(i, 1); }
          const c0 = fila[0]; if (c0 && c0.x >= balX - 1 && E.tt >= contagem && !acabou) pedido(g, c0.x, c0.y - 26, itens[c0.quer], c0.humor === 'triste');
          if (lim <= 0) { acabou = true; q = clamp((certos - erros * 0.5) / 10, 0, 1); }
          info.textContent = t(TX.tempo, Math.max(0, Math.ceil(lim))) + ' · ' + t(TX.acertos, certos);
        };
        P.extra = () => fila.concat(saindo);
      } else if (tipo === 'panfleto') {
        // a calçada vista de frente: dois sentidos de gente passando; quem tem "?" quer saber; o promotor (você) fica no meio
        let lim = 15, certos = 0, erros = 0, tNovo = 0; const pass = []; eu.x = 120; eu.y = 96; eu.ferr = 'panfleto'; eu.braco = 'frente'; eu.dir = 1;
        const novoP = () => { const ida = Math.random() < 0.5, c = { x: ida ? -10 : W + 10, y: ida ? 112 : 126, dir: ida ? 1 : -1, cor: coresGente(), fase: rnd(0, 6), vel: rnd(26, 42), quer: Math.random() < 0.45, deu: false }; pass.push(c); };
        const dar = (c) => { if (!c || c.deu) return; c.deu = true; if (c.quer) { certos++; somOk(); c.humor = 'feliz'; c.ferr = 'panfleto'; c.braco = 'frente'; } else { erros++; somErro(); c.humor = 'triste'; } eu.braco = 'trab'; setTimeout(() => { eu.braco = 'frente'; }, 200); };
        acao = (p) => { if (acabou || E.tt < contagem) return; if (p) { const c = pass.filter((x) => !x.deu && Math.abs(x.x - p.x) < 14 && p.y > x.y - 30 && p.y < x.y + 6).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (c) { dar(c); return; } } const c = pass.filter((x) => !x.deu && Math.abs(x.x - 120) < 14).sort((a, b) => Math.abs(a.x - 120) - Math.abs(b.x - 120))[0]; if (c) dar(c); };
        desenha = (dt) => {
          if (E.tt >= contagem && !acabou) { lim -= dt; tNovo -= dt; if (tNovo <= 0) { novoP(); tNovo = rnd(0.45, 0.9); } }
          for (let i = pass.length - 1; i >= 0; i--) { const c = pass[i]; c.x += c.dir * c.vel * dt; c.anda = true; c.fase += dt * 12; if (c.x < -16 || c.x > W + 16) pass.splice(i, 1); }
          if (lim <= 0) { acabou = true; q = clamp((certos - erros * 0.6) / 7, 0, 1); }
          info.textContent = t(TX.tempo, Math.max(0, Math.ceil(lim))) + ' · ' + t(TX.acertos, certos);
        };
        P.extra = () => pass;
        P.rua = true;
      }
      P.botao(T(TX.sair), () => { if (!acabou) { acabou = true; desistiu = true; } });   // (8.0.48, pedido do Herick) todo minijogo tem saída: SAIR (ou Esc) encerra na hora, valendo o que foi feito até ali
      // o botão grande (conserto: APERTAR; panfleto: ENTREGAR) e os toques no canvas
      if (tipo === 'conserto' || tipo === 'panfleto') { const b = P.botao(T(tipo === 'conserto' ? TX.apertar : TX.entregar), () => acao(null), true); b.style.minWidth = '120px'; }
      P.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (tipo === 'aperto') return; acao(tipo === 'conserto' ? null : P.ponto(e)); });
      const tecla = (e) => {
        const k = e.key;
        if (k === 'Escape') { e.preventDefault(); if (!acabou) { acabou = true; desistiu = true; } return; }
        if (tipo === 'aperto') { const i = { 1: 0, 2: 1, 3: 2, j: 0, k: 1, l: 2, J: 0, K: 1, L: 2 }[k]; if (i != null) { e.preventDefault(); acao(i); } return; }
        if (tipo === 'faxina' && (k === 'ArrowLeft' || k === 'ArrowUp')) { e.preventDefault(); P.mover(-1); return; } if (tipo === 'faxina' && (k === 'ArrowRight' || k === 'ArrowDown')) { e.preventDefault(); P.mover(1); return; }
        if (k === ' ' || k === 'Enter') { e.preventDefault(); acao(null); }
      };
      document.addEventListener('keydown', tecla);
      const desenhar = (dt, tt) => {
        E.tt = tt; g.clearRect(0, 0, W, H);
        if (P.rua) { R(g, 0, 0, W, 70, '#9aa6b4'); for (let i = 0; i < W; i += 40) { R(g, i + 4, 10, 30, 40, '#7a8694'); R(g, i + 8, 14, 22, 14, '#c4e4f4'); } R(g, 0, 70, W, 30, '#c9ced4'); R(g, 0, 100, W, 35, '#b8bec6'); for (let i = 0; i < W; i += 16) R(g, i, 100, 1, 35, '#a8aeb6'); R(g, 104, 50, 32, 20, Tm.acento || '#f2c230'); R(g, 106, 52, 28, 16, '#14202e'); R(g, 108, 56, 24, 2, Tm.acento || '#f2c230'); R(g, 108, 62, 16, 2, Tm.acento || '#f2c230'); R(g, 106, 100, 28, 35, 'rgba(242,194,48,.18)'); }
        const L = (P.extra ? P.extra() : []).concat([eu]).sort((a, b) => a.y - b.y), dentro = !P.rua && !Tm.ext;
        if (!P.rua) { E.atras = dentro ? () => { for (const a of L) if (a.y < CHAO) boneco(g, a); } : null; cenario(g, tema, E); }
        for (const a of L) if (!dentro || a.y >= CHAO) boneco(g, a);
        if (P.rua) for (const c of P.extra()) if (c.quer && !c.deu) balao(g, c.x, c.y - 27, '?', '#f2c230');
        particulas(g, PT, dt); for (const p of PT) if (p.cor) coracao(g, p.x, p.y);
        desenha(dt);
        if (tt < contagem) { g.fillStyle = 'rgba(8,12,20,.5)'; g.fillRect(0, 0, W, H); P.sub.textContent = T(TX.prepara) + ' ' + insTxt(tipo); } else if (!P.ins) { P.ins = true; P.sub.textContent = insTxt(tipo); }
        // o controle: A (e X/B no aperto) e o direcional na faxina
        const pad = controlePad(); const novo = (i) => pad[i] && !padAntes[i];
        if (tipo === 'aperto') { if (novo(2)) acao(0); if (novo(0)) acao(1); if (novo(1)) acao(2); } else { if (novo(0)) acao(null); if (tipo === 'faxina') { if (novo(14) || novo(12)) P.mover(-1); if (novo(15) || novo(13)) P.mover(1); } }
        padAntes = pad;
      };
      await laco(P, (dt, tt) => { desenhar(dt, tt); return acabou; });
      document.removeEventListener('keydown', tecla);
      if (desistiu) q = Math.min(q, 0.39);                               // saiu no meio: nunca conta como "deu certo"
      const R2 = o.resultado ? o.resultado(q) : { ok: q >= 0.75 ? 2 : q >= 0.4 ? 1 : 0, txt: '' };
      let tf = 0; await fechamento(P, R2.ok, R2.txt, (dt) => { tf += dt; desenhar(dt, 99 + tf); });
      return q;
    }

    // (8.0.55, pedido do Herick: mais minijogos, mais longos, de acordo com o lugar e a situação, e dando para perder) os minijogos
    //   ficam no imoveisMinijogos.js, baixado na 1ª vez que alguém joga; ele usa este kit de desenho (o boneco, o cenário, o painel)
    let MJ;
    async function carregarMJ() {
      if (MJ !== undefined) return MJ;
      try { const m = typeof Fases !== 'undefined' ? await Fases.carregar('imoveisMinijogos') : null; MJ = m && m.criar ? m.criar({ T, t, R, boneco, cenario, icone, coresGente, bip, somOk, somErro, somToc, faisca, confete, particulas, coracao, balao, painel, laco, fechamento, controlePad, TEMAS, carro, CAMISAS, api, TXA: TX }) : null; }
      catch (e) { console.warn('[Imóveis] imoveisMinijogos.js não veio:', e); MJ = null; }
      return MJ;
    }
    async function jogar(o) {
      const m = await carregarMJ();
      if (m) { try { return await m.jogar(o); } catch (e) { console.warn('[Imóveis] minijogo:', e); const el = document.getElementById('imCena'); if (el) el.remove(); } }
      return jogarSimples(o);
    }
    const temaDe = (neg) => TEMA_NEG[neg] || 'lanche';
    return { cena, jogar, temaDe, _TEMAS: TEMAS };
  }

  window.FutebolJS.registrarFase({ id: 'imoveisAcao', nome: 'As cenas e os minijogos dos imóveis', nucleoMinimo: '8.0.46', iniciar: async () => {}, criar, _tx: TX });
})();
