/* =====================================================================
   FUTEBOL JS · imoveisMinijogos.js · (8.0.55) OS MINIJOGOS DOS IMÓVEIS DE RENDA, UM PARA CADA LUGAR E SITUAÇÃO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'imoveisMinijogos' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem chama é o imoveisAcao.js (jogar), que é chamado pelo imoveisMetro.js (o problema na imobiliária, a manutenção, a
     panfletagem e o treinamento). O imoveisAcao.js passa o kit de desenho dele (o boneco, o cenário, o painel, o laço, o fim);
     sem este arquivo, ele volta para os 4 minijogos simples de antes.
   - Pedido do Herick: "aumentar a quantidade e tempo, além de melhorar os minigames e pixel art", "de acordo com o que está
     acontecendo e em qual lugar", "margem para erro e perder eles também". Agora são 15 minijogos:
       PROBLEMAS (qualquer ponto): cano (apertar as juntas no verde enquanto a água sobe; depois o teste de pressão segurando),
         quadro de luz (ligar cada fio no borne da mesma cor no escuro; depois religar os disjuntores no verde), faxina da chuva
         (goteiras, baldes que enchem, lama dos clientes; poça grande derruba cliente) e panfletagem (andar até quem tem "?";
         quem está ocupado não quer; o promotor do concorrente rouba quem você deixa).
       ATENDIMENTO (um por lugar): chapa da lanchonete (virar e tirar o hambúrguer no ponto), forno da pizzaria (a lenha e as
         três bocas do forno), balcão do café e chope do bar (segurar para encher até a linha, sem derramar), caixa do mercadinho
         (passar cada produto no leitor e dar o troco certo), provador da loja de roupas (peça, cor e tamanho; e as devoluções),
         academia (segurar a barra de quem vai falhar, levar água, baixar a esteira), estacionamento (vaga certa para carro e
         van, liberar a saída), triagem da clínica (chamar sempre o caso mais urgente) e treino da escolinha (passe para quem
         pede, com a linha livre). E o balcão de sempre (o pedido no balão, com paciência), que se alterna com o do lugar.
       (8.4.22) TRAÇO FIRME, no estúdio da Violeta: segurar para tatuar o decalque, soltar quando o cliente avisa que vai se mexer e antes de a
         tinta acabar. A casa de alta moda do Índigo usa o provador e a escola de finanças do Breno, o caixa (o troco certo).
     A SITUAÇÃO MUDA O JOGO: festa (muito mais gente), influenciadora e famoso (pedidos com estrela valem o dobro), reclamação
     (paciência curta), treinamento (começo mais calmo). O movimento do bairro (mov 1 a 5) e o tamanho da equipe dão a
     dificuldade (dif 0 a 1), que o imoveisMetro.js passa.
   - REGRAS COMUNS: 3 erros (margem para errar 2 vezes); no 3º o minijogo acaba e DEU ERRADO. Sem fazer nada, ou tocando a
     esmo, também dá errado (todo toque fora de hora conta erro). O tempo vai de 45 a 60 s. q = feitos / meta, menos 6% por
     erro; perdeu: no máximo 0,3. SAIR (ou Esc) a qualquer hora: vale como resultado ruim. O topo do canvas mostra o tempo,
     a meta e os erros; a barra de baixo repete em texto (leitor de tela).
   - JUSTIÇA (medida com os robôs de teste): toda janela de tempo dura ~0,14 s ou mais; no caixa, cada 2 produtos que passam direto
     valem 1 erro (apertar com o laser vazio é erro na hora); no café e no chope dá para completar a camada só uma vez (encher aos
     pinguinhos não vale); na academia são no máximo 2 pedidos ao mesmo tempo e 1 urgente; o marcador do treino avisa (os pontinhos
     no chão) meio segundo antes de trocar de faixa; a triagem atende mais rápido do que chega gente, também na festa.
   - Controles: toque e mouse em tudo; teclado (Espaço/Enter, 1 a 4, setas) e controle (A, X, B, Y, direcional). Quem segura
     (cano, café, chope) segura o botão, a tela, o Espaço ou o A.
   DESEMPENHO: o mesmo canvas 2D de 240 x 135 do imoveisAcao.js, pixelado; nada roda com o painel fechado. Nenhuma malha 3D.
   TESTE: window.__mjBot = 'bom' (joga certo, com tempo de reação), 'aleatorio' (toca a esmo) ou 'nada'; window.__MJ é o
     estado do minijogo aberto.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const W = 240, H = 135;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)];
  const ri = (a, b) => Math.floor(rnd(a, b + 1));

  // ---- A FONTE 3 x 5 do canvas (números do placar, tamanhos de roupa, o troco). 15 bits por letra, linha a linha
  const FONTE = {
    0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111',
    6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '+': '000010111010000', '-': '000000111000000',
    '/': '001001010100100', x: '000101010101000', '!': '010010010000010', '?': '111001011000010', P: '110101110100100', M: '101111111101101',
    G: '011100101101011', S: '011100010001110', L: '100100100100111', ':': '000010000010000', ' ': '000000000000000', '$': '011110010011110',
  };

  const TX = {
    sair: X('SAIR', 'LEAVE', 'SALIR', 'ESCI', 'QUITTER'), prepara: X('Prepare-se...', 'Get ready...', 'Prepárate...', 'Preparati...', 'Prépare-toi...'),
    hud: X('Tempo: {0} s · Meta: {1}/{2} · Erros: {3}/{4}', 'Time: {0} s · Goal: {1}/{2} · Mistakes: {3}/{4}', 'Tiempo: {0} s · Meta: {1}/{2} · Errores: {3}/{4}', 'Tempo: {0} s · Obiettivo: {1}/{2} · Errori: {3}/{4}', 'Temps : {0} s · Objectif : {1}/{2} · Erreurs : {3}/{4}'),
    rsFeitos: X('Feitos: {0} de {1}', 'Done: {0} of {1}', 'Hechos: {0} de {1}', 'Fatti: {0} su {1}', 'Faits : {0} sur {1}'),
    rsErros: X('Erros: {0} de {1}', 'Mistakes: {0} of {1}', 'Errores: {0} de {1}', 'Errori: {0} su {1}', 'Erreurs : {0} sur {1}'),
    mDesistiu: X('Você saiu no meio.', 'You left halfway.', 'Saliste a la mitad.', 'Sei uscito a metà.', 'Tu es parti en plein milieu.'),
    mLimite: X('(chegou ao limite de erros)', '(you hit the mistake limit)', '(llegaste al límite de errores)', '(hai raggiunto il limite di errori)', '(limite d’erreurs atteinte)'),
    // a situação (vai junto da instrução)
    sFesta: X('Festa no bairro: chega muito mais gente.', 'Neighborhood party: far more people show up.', 'Fiesta en el barrio: llega mucha más gente.', 'Festa di quartiere: arriva molta più gente.', 'Fête de quartier : beaucoup plus de monde arrive.'),
    sInflu: X('A influenciadora está aqui: pedido com estrela vale o dobro.', 'The influencer is here: orders with a star count double.', 'La influencer está aquí: el pedido con estrella vale el doble.', 'L’influencer è qui: l’ordine con la stella vale doppio.', 'L’influenceuse est là : une commande avec étoile compte double.'),
    sFamoso: X('Um famoso apareceu: pedido com estrela vale o dobro.', 'A celebrity showed up: orders with a star count double.', 'Apareció un famoso: el pedido con estrella vale el doble.', 'È arrivato un vip: l’ordine con la stella vale doppio.', 'Une célébrité est passée : une commande avec étoile compte double.'),
    sReclama: X('Depois da reclamação, a paciência está curta.', 'After the complaint, patience is short.', 'Después del reclamo, la paciencia está corta.', 'Dopo il reclamo, la pazienza è poca.', 'Après la plainte, la patience est courte.'),
    sTrein: X('É treinamento: a equipe está olhando.', 'It’s training: the staff is watching.', 'Es capacitación: el equipo está mirando.', 'È formazione: il personale sta guardando.', 'C’est la formation : l’équipe regarde.'),
    // os títulos
    mgCano: X('Vazamento', 'Leak', 'Fuga de agua', 'Perdita d’acqua', 'Fuite d’eau'), mgQuadro: X('Quadro de luz', 'Fuse box', 'Tablero eléctrico', 'Quadro elettrico', 'Tableau électrique'),
    mgFaxina: X('Faxina da chuva', 'Rainy-day cleanup', 'Limpieza de la lluvia', 'Pulizie della pioggia', 'Ménage après la pluie'), mgPanfleto: X('Panfletagem', 'Handing out flyers', 'Volanteo', 'Volantinaggio', 'Distribution de tracts'),
    mgBalcao: X('Balcão cheio', 'Busy counter', 'Mostrador lleno', 'Bancone pieno', 'Comptoir bondé'), mgChapa: X('Chapa quente', 'Hot griddle', 'Plancha caliente', 'Piastra rovente', 'Plancha brûlante'),
    mgForno: X('Forno a lenha', 'Wood-fired oven', 'Horno de leña', 'Forno a legna', 'Four à bois'), mgCafe: X('Balcão do café', 'Coffee bar', 'Barra del café', 'Banco del caffè', 'Comptoir du café'),
    mgChope: X('Chope no ponto', 'Perfect draft', 'Caña en su punto', 'Birra alla spina perfetta', 'Pression parfaite'), mgCaixa: X('Fila do caixa', 'Checkout line', 'Fila de la caja', 'Fila alla cassa', 'File à la caisse'),
    mgProvador: X('Provador', 'Fitting room', 'Probador', 'Camerino', 'Cabine d’essayage'), mgAcademia: X('Academia lotada', 'Packed gym', 'Gimnasio lleno', 'Palestra piena', 'Salle de sport bondée'),
    mgTraco: X('Traço firme', 'Steady line', 'Trazo firme', 'Tratto fermo', 'Trait sûr'),
    mgManobra: X('Manobrista', 'Parking attendant', 'Aparcacoches', 'Parcheggiatore', 'Voiturier'), mgTriagem: X('Triagem', 'Triage', 'Triaje', 'Triage', 'Tri des patients'),
    mgTreino: X('Treino de passe', 'Passing drill', 'Práctica de pases', 'Esercizio di passaggi', 'Exercice de passes'),
    // as instruções (embaixo do título)
    inCano: X('Aperte cada junta com o ponteiro no verde; depois segure para manter a pressão no verde. A água não pode chegar ao topo.', 'Tighten each joint with the needle on green; then hold to keep the pressure on green. The water must not reach the top.', 'Aprieta cada junta con la aguja en verde; después mantén pulsado para dejar la presión en verde. El agua no puede llegar arriba.', 'Stringi ogni giunto con la lancetta sul verde; poi tieni premuto per tenere la pressione sul verde. L’acqua non deve arrivare in cima.', 'Serre chaque joint quand l’aiguille est sur le vert ; puis maintiens pour garder la pression dans le vert. L’eau ne doit pas atteindre le haut.'),
    inQuadro: X('Toque num fio e depois no borne da mesma cor (os pontinhos ajudam quando a luz pisca). Depois religue os disjuntores no verde.', 'Tap a wire, then the terminal of the same color (the dots help when the light flickers). Then switch the breakers back on at green.', 'Toca un cable y luego el borne del mismo color (los puntitos ayudan cuando la luz parpadea). Después sube los disyuntores en el verde.', 'Tocca un filo e poi il morsetto dello stesso colore (i puntini aiutano quando la luce sfarfalla). Poi riattiva gli interruttori sul verde.', 'Touche un fil puis la borne de la même couleur (les points aident quand la lumière clignote). Ensuite, réarme les disjoncteurs sur le vert.'),
    inFaxina: X('Toque nas poças e na lama para limpar; BALDE põe um balde na goteira (esvazie quando encher). Poça grande derruba cliente.', 'Tap puddles and mud to clean; BUCKET puts a bucket under a leak (empty it when full). A big puddle makes customers fall.', 'Toca los charcos y el barro para limpiar; BALDE pone un balde en la gotera (vacíalo cuando se llene). Un charco grande tumba clientes.', 'Tocca pozzanghere e fango per pulire; SECCHIO mette un secchio sotto la perdita (svuotalo quando è pieno). Una pozza grande fa cadere i clienti.', 'Touche les flaques et la boue pour nettoyer ; SEAU place un seau sous la fuite (vide-le quand il est plein). Une grande flaque fait tomber les clients.'),
    inPanfleto: X('Toque em quem tem "?" para ir até a pessoa e entregar. Quem não tem "?" não quer. O promotor rival rouba quem você deixa.', 'Tap people with a "?" to walk over and hand them a flyer. People without a "?" don’t want one. The rival promoter steals the ones you leave.', 'Toca a quien tiene "?" para ir hasta la persona y entregarle. Quien no tiene "?" no quiere. El promotor rival se lleva a los que dejes.', 'Tocca chi ha il "?" per raggiungerlo e dargli il volantino. Chi non ha il "?" non lo vuole. Il promoter rivale ruba quelli che lasci.', 'Touche les gens avec un « ? » pour aller leur donner un tract. Ceux sans « ? » n’en veulent pas. Le promoteur rival prend ceux que tu laisses.'),
    inBalcao: X('Dê a cada cliente o que está no balão (às vezes são dois itens). Errar ou demorar irrita.', 'Give each customer what’s in their bubble (sometimes two items). Mistakes and delays annoy them.', 'Dale a cada cliente lo que está en su globo (a veces son dos cosas). Equivocarte o tardar lo molesta.', 'Dai a ogni cliente quello che c’è nel fumetto (a volte sono due cose). Sbagliare o tardare li irrita.', 'Donne à chaque client ce qui est dans sa bulle (parfois deux articles). Les erreurs et l’attente l’agacent.'),
    inChapa: X('Toque na chapa para pôr o hambúrguer, toque de novo para virar no verde e mais uma vez para tirar no verde. Queimou ou cru: erro.', 'Tap the griddle to add a patty, tap again to flip it on green and once more to take it off on green. Burnt or raw: mistake.', 'Toca la plancha para poner la hamburguesa, otra vez para darla vuelta en el verde y otra más para sacarla en el verde. Quemada o cruda: error.', 'Tocca la piastra per mettere l’hamburger, di nuovo per girarlo sul verde e ancora per toglierlo sul verde. Bruciato o crudo: errore.', 'Touche la plancha pour poser le steak, encore pour le retourner sur le vert et une dernière fois pour le retirer sur le vert. Brûlé ou cru : erreur.'),
    inForno: X('Toque numa boca para pôr a pizza e tire no verde. Perto do fogo assa mais rápido. Ponha LENHA para o fogo não apagar.', 'Tap a spot to put a pizza in and take it out on green. Closer to the fire bakes faster. Add WOOD so the fire doesn’t die.', 'Toca un lugar para meter la pizza y sácala en el verde. Cerca del fuego se hace más rápido. Echa LEÑA para que el fuego no se apague.', 'Tocca un posto per infornare la pizza e tirala fuori sul verde. Vicino al fuoco cuoce prima. Metti LEGNA perché il fuoco non si spenga.', 'Touche un emplacement pour enfourner la pizza et sors-la sur le vert. Près du feu, elle cuit plus vite. Ajoute du BOIS pour que le feu ne s’éteigne pas.'),
    inCafe: X('Segure para encher cada camada até a linha verde e solte (dá para completar uma vez). Ainda pinga um pouco depois de soltar. Passou da faixa: derramou.', 'Hold to fill each layer up to the green line, then let go (you can top up once). It still drips a bit after you release. Past the band: it spills.', 'Mantén pulsado para llenar cada capa hasta la línea verde y suelta (puedes completar una vez). Todavía cae un poco después de soltar. Pasarse de la franja: se derrama.', 'Tieni premuto per riempire ogni strato fino alla linea verde e lascia (puoi rabboccare una volta). Cola ancora un po’ dopo aver lasciato. Oltre la fascia: trabocca.', 'Maintiens pour remplir chaque couche jusqu’à la ligne verte, puis relâche (tu peux compléter une fois). Ça coule encore un peu après. Au-delà de la bande : ça déborde.'),
    inChope: X('Segure para tirar o chope até a linha e solte; depois vem o colarinho (dá para completar uma vez). Ainda cai um pouco depois de soltar. Passou da faixa: derramou.', 'Hold to pour the beer up to the line and let go; then comes the foam head (you can top up once). It still pours a bit after you release. Past the band: it spills.', 'Mantén pulsado para tirar la caña hasta la línea y suelta; después viene la espuma (puedes completar una vez). Todavía cae un poco después de soltar. Pasarse de la franja: se derrama.', 'Tieni premuto per spillare la birra fino alla linea e lascia; poi viene la schiuma (puoi rabboccare una volta). Scende ancora un po’ dopo aver lasciato. Oltre la fascia: trabocca.', 'Maintiens pour tirer la bière jusqu’à la ligne et relâche ; ensuite vient le faux col (tu peux compléter une fois). Ça coule encore un peu après. Au-delà de la bande : ça déborde.'),
    inTraco: X('Segure para tatuar por cima do decalque. Solte quando o cliente avisar com "!": ele vai se mexer. Solte também para molhar a agulha antes de a tinta acabar.', 'Hold to tattoo over the stencil. Let go when the client warns you with "!": they’re about to move. Let go to dip the needle before the ink runs out, too.', 'Mantén pulsado para tatuar sobre la plantilla. Suelta cuando el cliente avise con "!": se va a mover. Suelta también para mojar la aguja antes de que se acabe la tinta.', 'Tieni premuto per tatuare sullo stencil. Lascia quando il cliente avvisa con "!": sta per muoversi. Lascia anche per intingere l’ago prima che finisca l’inchiostro.', 'Maintiens pour tatouer sur le calque. Relâche quand le client prévient avec « ! » : il va bouger. Relâche aussi pour tremper l’aiguille avant la fin de l’encre.'),
    inCaixa: X('Aperte PASSAR NO LEITOR quando o código do produto estiver no laser vermelho. No fim, escolha o troco certo (o que foi pago menos o total).', 'Press SCAN when the product’s barcode is on the red laser. At the end, pick the right change (amount paid minus the total).', 'Pulsa PASAR cuando el código del producto esté en el láser rojo. Al final, elige el cambio correcto (lo pagado menos el total).', 'Premi PASSA quando il codice del prodotto è sul laser rosso. Alla fine scegli il resto giusto (quanto pagato meno il totale).', 'Appuie sur SCANNER quand le code du produit est sur le laser rouge. À la fin, choisis la bonne monnaie (le payé moins le total).'),
    inProvador: X('Toque na peça da cor pedida e depois no tamanho. Quem traz uma peça na mão quer devolver: toque no cabide dela.', 'Tap the piece in the requested color, then the size. Someone holding a piece wants to return it: tap its hanger.', 'Toca la prenda del color pedido y luego la talla. Quien trae una prenda en la mano quiere devolverla: toca su percha.', 'Tocca il capo del colore richiesto e poi la taglia. Chi ha un capo in mano vuole restituirlo: tocca la sua gruccia.', 'Touche le vêtement de la couleur demandée, puis la taille. Quelqu’un qui tient un vêtement veut le rendre : touche son cintre.'),
    inAcademia: X('Corra até quem precisa: "!" é urgente (barra pesada, esteira rápida); água e toalha podem esperar um pouco.', 'Run to whoever needs you: "!" is urgent (heavy bar, fast treadmill); water and towel can wait a little.', 'Corre hasta quien te necesita: "!" es urgente (barra pesada, cinta rápida); el agua y la toalla pueden esperar un poco.', 'Corri da chi ha bisogno: "!" è urgente (bilanciere pesante, tapis roulant veloce); acqua e asciugamano possono aspettare un po’.', 'Cours vers qui a besoin de toi : « ! » est urgent (barre lourde, tapis trop rapide) ; l’eau et la serviette peuvent attendre un peu.'),
    inManobra: X('Toque numa vaga livre para o carro da entrada (van só nas vagas G). Carro piscando quer sair: toque nele.', 'Tap a free spot for the car at the entrance (vans only in L spots). A blinking car wants to leave: tap it.', 'Toca un lugar libre para el coche de la entrada (la furgoneta solo en los lugares L). Coche parpadeando quiere salir: tócalo.', 'Tocca un posto libero per l’auto all’ingresso (il furgone solo nei posti L). Auto che lampeggia vuole uscire: toccala.', 'Touche une place libre pour la voiture à l’entrée (le fourgon seulement sur les places L). Une voiture qui clignote veut sortir : touche-la.'),
    inTriagem: X('Chame sempre o mais urgente: 1 antes de 2, 2 antes de 3; no empate, quem chegou primeiro. Só um por vez no consultório.', 'Always call the most urgent: 1 before 2, 2 before 3; if tied, whoever arrived first. Only one at a time in the office.', 'Llama siempre al más urgente: 1 antes que 2, 2 antes que 3; si empatan, quien llegó primero. Solo uno a la vez en el consultorio.', 'Chiama sempre il più urgente: 1 prima di 2, 2 prima di 3; a parità, chi è arrivato prima. Uno alla volta nell’ambulatorio.', 'Appelle toujours le plus urgent : 1 avant 2, 2 avant 3 ; à égalité, celui arrivé le premier. Un seul à la fois dans le cabinet.'),
    inTreino: X('Toque na faixa de quem levanta a mão para passar a bola. Se o marcador de laranja estiver na faixa, ele corta.', 'Tap the lane of whoever raises a hand to pass the ball. If the orange defender is in that lane, he cuts it off.', 'Toca el carril de quien levanta la mano para pasar la pelota. Si el marcador naranja está en el carril, la corta.', 'Tocca la corsia di chi alza la mano per passare la palla. Se il marcatore arancione è nella corsia, la intercetta.', 'Touche le couloir de celui qui lève la main pour faire la passe. Si le défenseur orange est dans le couloir, il coupe.'),
    // as dicas de teclado (só aparecem com mouse/teclado)
    kSegura: X('Teclado: Espaço (segure quando precisar).', 'Keyboard: Space (hold when needed).', 'Teclado: Espacio (mantén pulsado cuando haga falta).', 'Tastiera: Spazio (tieni premuto quando serve).', 'Clavier : Espace (maintiens quand il le faut).'),
    kQuadro: X('Teclado: setas e Espaço.', 'Keyboard: arrows and Space.', 'Teclado: flechas y Espacio.', 'Tastiera: frecce e Spazio.', 'Clavier : flèches et Espace.'),
    kFaxina: X('Teclado: setas, Espaço e B.', 'Keyboard: arrows, Space and B.', 'Teclado: flechas, Espacio y B.', 'Tastiera: frecce, Spazio e B.', 'Clavier : flèches, Espace et B.'),
    kPanfleto: X('Teclado: setas para andar, Espaço para entregar.', 'Keyboard: arrows to walk, Space to hand out.', 'Teclado: flechas para caminar, Espacio para entregar.', 'Tastiera: frecce per camminare, Spazio per consegnare.', 'Clavier : flèches pour marcher, Espace pour donner.'),
    kItens: X('Teclas 1, 2 e 3.', 'Keys 1, 2 and 3.', 'Teclas 1, 2 y 3.', 'Tasti 1, 2 e 3.', 'Touches 1, 2 et 3.'),
    kSlots: X('Teclado: 1 a 4, ou setas e Espaço.', 'Keyboard: 1 to 4, or arrows and Space.', 'Teclado: 1 a 4, o flechas y Espacio.', 'Tastiera: da 1 a 4, o frecce e Spazio.', 'Clavier : 1 à 4, ou flèches et Espace.'),
    kForno: X('Teclado: 1 a 3, Espaço e 4 para a lenha.', 'Keyboard: 1 to 3, Space, and 4 for wood.', 'Teclado: 1 a 3, Espacio y 4 para la leña.', 'Tastiera: da 1 a 3, Spazio e 4 per la legna.', 'Clavier : 1 à 3, Espace et 4 pour le bois.'),
    kCaixa: X('Teclado: Espaço; o troco com 1, 2 e 3.', 'Keyboard: Space; change with 1, 2 and 3.', 'Teclado: Espacio; el cambio con 1, 2 y 3.', 'Tastiera: Spazio; il resto con 1, 2 e 3.', 'Clavier : Espace ; la monnaie avec 1, 2 et 3.'),
    kProvador: X('Teclado: setas e Espaço; o tamanho com 1, 2 e 3.', 'Keyboard: arrows and Space; size with 1, 2 and 3.', 'Teclado: flechas y Espacio; la talla con 1, 2 y 3.', 'Tastiera: frecce e Spazio; la taglia con 1, 2 e 3.', 'Clavier : flèches et Espace ; la taille avec 1, 2 et 3.'),
    kManobra: X('Teclado: 1 a 7, ou setas e Espaço.', 'Keyboard: 1 to 7, or arrows and Space.', 'Teclado: 1 a 7, o flechas y Espacio.', 'Tastiera: da 1 a 7, o frecce e Spazio.', 'Clavier : 1 à 7, ou flèches et Espace.'),
    kTriagem: X('Teclado: setas e Espaço para chamar.', 'Keyboard: arrows, and Space to call.', 'Teclado: flechas y Espacio para llamar.', 'Tastiera: frecce e Spazio per chiamare.', 'Clavier : flèches et Espace pour appeler.'),
    kTreino: X('Teclado: 1, 2 e 3, ou setas e Espaço.', 'Keyboard: 1, 2 and 3, or arrows and Space.', 'Teclado: 1, 2 y 3, o flechas y Espacio.', 'Tastiera: 1, 2 e 3, o frecce e Spazio.', 'Clavier : 1, 2 et 3, ou flèches et Espace.'),
    // os botões
    bApertar: X('APERTAR', 'TIGHTEN', 'APRETAR', 'STRINGI', 'SERRER'), bSegurar: X('SEGURAR: PRESSÃO', 'HOLD: PRESSURE', 'MANTENER: PRESIÓN', 'TIENI: PRESSIONE', 'MAINTENIR : PRESSION'),
    bLigar: X('RELIGAR', 'SWITCH ON', 'SUBIR', 'RIATTIVA', 'RÉARMER'), bBalde: X('BALDE', 'BUCKET', 'BALDE', 'SECCHIO', 'SEAU'), bLenha: X('LENHA', 'WOOD', 'LEÑA', 'LEGNA', 'BOIS'),
    bServir: X('SEGURAR: ENCHER', 'HOLD: FILL', 'MANTENER: LLENAR', 'TIENI: RIEMPI', 'MAINTENIR : REMPLIR'), bTirar: X('SEGURAR: TIRAR', 'HOLD: POUR', 'MANTENER: TIRAR', 'TIENI: SPILLA', 'MAINTENIR : TIRER'),
    bTatuar: X('SEGURAR: TATUAR', 'HOLD: TATTOO', 'MANTENER: TATUAR', 'TIENI: TATUA', 'MAINTENIR : TATOUER'),
    bPassar: X('PASSAR NO LEITOR', 'SCAN', 'PASAR', 'PASSA', 'SCANNER'),
    tamP: X('Tamanho P', 'Size S', 'Talla S', 'Taglia S', 'Taille S'), tamM: X('Tamanho M', 'Size M', 'Talla M', 'Taglia M', 'Taille M'), tamG: X('Tamanho G', 'Size L', 'Talla L', 'Taglia L', 'Taille L'),
    // por que contou erro (e o porquê de ter perdido)
    mAtraso: X('Um pedido passou do prazo.', 'An order ran out of time.', 'Un pedido se pasó del plazo.', 'Un ordine è scaduto.', 'Une commande a dépassé le délai.'),
    mJunta: X('A chave escapou e o cano espirrou.', 'The wrench slipped and the pipe sprayed.', 'La llave se escapó y el caño salpicó.', 'La chiave è scivolata e il tubo ha spruzzato.', 'La clé a glissé et le tuyau a giclé.'),
    mPressao: X('A pressão passou do limite.', 'The pressure went over the limit.', 'La presión pasó del límite.', 'La pressione ha superato il limite.', 'La pression a dépassé la limite.'),
    mAlagou: X('A água tomou o chão.', 'The water flooded the floor.', 'El agua inundó el piso.', 'L’acqua ha allagato il pavimento.', 'L’eau a inondé le sol.'),
    mTempoCano: X('Não deu tempo de terminar o conserto.', 'There wasn’t time to finish the repair.', 'No alcanzó el tiempo para terminar el arreglo.', 'Non c’è stato tempo di finire la riparazione.', 'Pas eu le temps de finir la réparation.'),
    mTempoLuz: X('Não deu tempo de religar tudo.', 'There wasn’t time to switch everything back on.', 'No alcanzó el tiempo para volver a encender todo.', 'Non c’è stato tempo di riattivare tutto.', 'Pas eu le temps de tout rebrancher.'),
    mFio: X('Fio no borne errado: faísca.', 'Wire on the wrong terminal: sparks.', 'Cable en el borne equivocado: chispas.', 'Filo nel morsetto sbagliato: scintille.', 'Fil sur la mauvaise borne : étincelles.'),
    mDisjuntor: X('O disjuntor desarmou de novo.', 'The breaker tripped again.', 'El disyuntor saltó de nuevo.', 'L’interruttore è scattato di nuovo.', 'Le disjoncteur a sauté de nouveau.'),
    mTombo: X('Um cliente escorregou na poça.', 'A customer slipped in a puddle.', 'Un cliente resbaló en el charco.', 'Un cliente è scivolato nella pozzanghera.', 'Un client a glissé dans la flaque.'),
    mPanfleto: X('Panfleto para quem não queria.', 'A flyer to someone who didn’t want it.', 'Volante para quien no lo quería.', 'Volantino a chi non lo voleva.', 'Un tract à quelqu’un qui n’en voulait pas.'),
    mItem: X('Item errado.', 'Wrong item.', 'Cosa equivocada.', 'Articolo sbagliato.', 'Mauvais article.'),
    mPaciencia: X('Um cliente cansou de esperar e foi embora.', 'A customer got tired of waiting and left.', 'Un cliente se cansó de esperar y se fue.', 'Un cliente si è stancato di aspettare ed è andato via.', 'Un client en a eu assez d’attendre et est parti.'),
    mCru: X('Hambúrguer cru.', 'Raw burger.', 'Hamburguesa cruda.', 'Hamburger crudo.', 'Steak cru.'), mQueimou: X('Hambúrguer queimado.', 'Burnt burger.', 'Hamburguesa quemada.', 'Hamburger bruciato.', 'Steak brûlé.'),
    mCrua: X('Pizza crua.', 'Raw pizza.', 'Pizza cruda.', 'Pizza cruda.', 'Pizza pas cuite.'), mQueimouP: X('Pizza queimada.', 'Burnt pizza.', 'Pizza quemada.', 'Pizza bruciata.', 'Pizza brûlée.'),
    mBorrou: X('O cliente se mexeu com a agulha na pele.', 'The client moved with the needle on the skin.', 'El cliente se movió con la aguja en la piel.', 'Il cliente si è mosso con l’ago sulla pelle.', 'Le client a bougé, l’aiguille sur la peau.'), mSeco: X('A agulha secou no meio do traço.', 'The needle ran dry mid-line.', 'La aguja se secó en medio del trazo.', 'L’ago si è asciugato a metà del tratto.', 'L’aiguille a séché en plein trait.'), mPressa: X('A agulha encostou fora de hora.', 'The needle touched down at the wrong time.', 'La aguja tocó a destiempo.', 'L’ago ha toccato fuori tempo.', 'L’aiguille a touché au mauvais moment.'),
    mDerramou: X('Derramou.', 'It spilled.', 'Se derramó.', 'È traboccato.', 'Ça a débordé.'),
    mFaltou: X('Ficou faltando: a camada não chegou na linha.', 'Came up short: the layer didn’t reach the line.', 'Quedó corto: la capa no llegó a la línea.', 'È rimasto scarso: lo strato non è arrivato alla linea.', 'Pas assez : la couche n’a pas atteint la ligne.'),
    mLeitor: X('O leitor não pegou nada.', 'The scanner didn’t read anything.', 'El lector no leyó nada.', 'Il lettore non ha letto niente.', 'Le lecteur n’a rien lu.'),
    mPassou: X('Um produto passou sem registrar.', 'A product went by without being scanned.', 'Un producto pasó sin registrar.', 'Un prodotto è passato senza essere battuto.', 'Un produit est passé sans être scanné.'),
    mTroco: X('Troco errado.', 'Wrong change.', 'Cambio equivocado.', 'Resto sbagliato.', 'Mauvaise monnaie.'), mTrocoDemora: X('Demorou no troco.', 'The change took too long.', 'Tardaste con el cambio.', 'Il resto ha richiesto troppo tempo.', 'La monnaie a pris trop de temps.'),
    mDevolucao: X('Cabide errado para a devolução.', 'Wrong hanger for the return.', 'Percha equivocada para la devolución.', 'Gruccia sbagliata per il reso.', 'Mauvais cintre pour le retour.'),
    mPeca: X('Peça, cor ou tamanho errado.', 'Wrong piece, color or size.', 'Prenda, color o talla equivocada.', 'Capo, colore o taglia sbagliati.', 'Mauvais vêtement, couleur ou taille.'),
    mPeso: X('Um aluno não aguentou a barra.', 'A student couldn’t hold the bar.', 'Un alumno no aguantó la barra.', 'Un allievo non ha retto il bilanciere.', 'Un élève n’a pas tenu la barre.'),
    mEsteira: X('Um aluno se desequilibrou na esteira.', 'A student lost balance on the treadmill.', 'Un alumno perdió el equilibrio en la cinta.', 'Un allievo ha perso l’equilibrio sul tapis roulant.', 'Un élève a perdu l’équilibre sur le tapis.'),
    mSede: X('Um aluno ficou sem atendimento.', 'A student was left without help.', 'Un alumno se quedó sin atención.', 'Un allievo è rimasto senza assistenza.', 'Un élève est resté sans aide.'),
    mFila: X('A fila da entrada encheu e um carro desistiu.', 'The entrance line filled up and a car gave up.', 'La fila de la entrada se llenó y un coche desistió.', 'La fila all’ingresso si è riempita e un’auto ha rinunciato.', 'La file à l’entrée était pleine et une voiture a renoncé.'),
    mVagaOcupada: X('Essa vaga está ocupada.', 'That spot is taken.', 'Ese lugar está ocupado.', 'Quel posto è occupato.', 'Cette place est prise.'),
    mVan: X('A van não cabe nessa vaga.', 'The van doesn’t fit in that spot.', 'La furgoneta no cabe en ese lugar.', 'Il furgone non entra in quel posto.', 'Le fourgon ne rentre pas dans cette place.'),
    mSaida: X('Um cliente esperou demais para sair.', 'A customer waited too long to leave.', 'Un cliente esperó demasiado para salir.', 'Un cliente ha aspettato troppo per uscire.', 'Un client a trop attendu pour sortir.'),
    mLotado: X('A sala de espera lotou.', 'The waiting room filled up.', 'La sala de espera se llenó.', 'La sala d’attesa si è riempita.', 'La salle d’attente était pleine.'),
    mPrioridade: X('Chamou fora da ordem de urgência.', 'Called someone out of urgency order.', 'Llamaste fuera del orden de urgencia.', 'Hai chiamato fuori dall’ordine di urgenza.', 'Appel hors de l’ordre d’urgence.'),
    mGrave: X('Um caso urgente esperou demais.', 'An urgent case waited too long.', 'Un caso urgente esperó demasiado.', 'Un caso urgente ha aspettato troppo.', 'Un cas urgent a trop attendu.'),
    mEspera: X('Um paciente cansou de esperar.', 'A patient got tired of waiting.', 'Un paciente se cansó de esperar.', 'Un paziente si è stancato di aspettare.', 'Un patient en a eu assez d’attendre.'),
    mPasse: X('O marcador cortou o passe.', 'The defender cut off the pass.', 'El marcador cortó el pase.', 'Il marcatore ha intercettato il passaggio.', 'Le défenseur a coupé la passe.'),
    mNaoPediu: X('Passe para quem não pediu.', 'A pass to someone who didn’t ask.', 'Pase a quien no lo pidió.', 'Passaggio a chi non l’ha chiesto.', 'Passe à quelqu’un qui ne l’a pas demandée.'),
    // o veredito de cada lugar (troca a frase genérica do balcão)
    vChapa0: X('A chapa virou um caos: pedido atrasado e hambúrguer perdido.', 'The griddle turned into chaos: late orders and wasted burgers.', 'La plancha fue un caos: pedidos atrasados y hamburguesas perdidas.', 'La piastra è diventata un caos: ordini in ritardo e hamburger sprecati.', 'La plancha a viré au chaos : commandes en retard et steaks perdus.'),
    vChapa1: X('Os lanches saíram, mas com atraso e alguns fora do ponto.', 'The sandwiches went out, but late and some not cooked right.', 'Los sándwiches salieron, pero con demora y algunos fuera de punto.', 'I panini sono usciti, ma in ritardo e alcuni non a puntino.', 'Les sandwichs sont sortis, mais en retard et certains mal cuits.'),
    vChapa2: X('Chapa no ritmo: hambúrguer no ponto e pedido na hora.', 'The griddle kept pace: burgers just right and orders on time.', 'Plancha a buen ritmo: hamburguesas en su punto y pedidos a tiempo.', 'Piastra a ritmo: hamburger a puntino e ordini puntuali.', 'Plancha au rythme : steaks à point et commandes à l’heure.'),
    vForno0: X('O forno não deu conta: pizza queimada e cliente esperando.', 'The oven couldn’t keep up: burnt pizzas and customers waiting.', 'El horno no dio abasto: pizzas quemadas y clientes esperando.', 'Il forno non ce l’ha fatta: pizze bruciate e clienti in attesa.', 'Le four n’a pas suivi : pizzas brûlées et clients qui attendent.'),
    vForno1: X('As pizzas saíram, mas o fogo oscilou e teve atraso.', 'The pizzas went out, but the fire wavered and there were delays.', 'Las pizzas salieron, pero el fuego varió y hubo demoras.', 'Le pizze sono uscite, ma il fuoco è stato incostante e c’è stato ritardo.', 'Les pizzas sont sorties, mais le feu a faibli et il y a eu du retard.'),
    vForno2: X('Forno no ponto: pizza dourada saindo uma atrás da outra.', 'Oven just right: golden pizzas coming out one after another.', 'Horno en su punto: pizzas doradas saliendo una tras otra.', 'Forno perfetto: pizze dorate una dopo l’altra.', 'Four parfait : des pizzas dorées l’une après l’autre.'),
    vCafe0: X('O balcão do café travou: xícara derramada e fila parada.', 'The coffee bar jammed: spilled cups and a line that didn’t move.', 'La barra del café se trabó: tazas derramadas y la fila parada.', 'Il banco del caffè si è bloccato: tazzine rovesciate e fila ferma.', 'Le comptoir du café a calé : tasses renversées et file à l’arrêt.'),
    vCafe1: X('O café saiu, mas devagar e com umas xícaras refeitas.', 'The coffee went out, but slowly and with a few cups redone.', 'El café salió, pero lento y con algunas tazas rehechas.', 'Il caffè è uscito, ma lento e con qualche tazzina rifatta.', 'Le café est sorti, mais lentement et avec quelques tasses refaites.'),
    vCafe2: X('Café no capricho: as xícaras saíram na medida.', 'Coffee done with care: the cups came out just right.', 'Café con esmero: las tazas salieron en su medida.', 'Caffè fatto con cura: le tazzine sono uscite giuste.', 'Café soigné : les tasses sont sorties pile comme il faut.'),
    vChope0: X('O chope desandou: copo derramado e mesa esperando.', 'The draft went wrong: spilled glasses and tables waiting.', 'La caña salió mal: vasos derramados y mesas esperando.', 'La birra è andata male: bicchieri rovesciati e tavoli in attesa.', 'La pression a mal tourné : verres renversés et tables qui attendent.'),
    vChope1: X('O chope saiu, mas com espera e uns copos refeitos.', 'The beer went out, but with waiting and a few glasses redone.', 'La caña salió, pero con espera y algunos vasos rehechos.', 'La birra è uscita, ma con attesa e qualche bicchiere rifatto.', 'La bière est sortie, mais avec de l’attente et quelques verres refaits.'),
    vChope2: X('Chope no ponto, com colarinho: o balcão não parou.', 'Perfect draft with a nice head: the bar never stopped.', 'Caña perfecta, con espuma: la barra no paró.', 'Birra perfetta, con la sua schiuma: il bancone non si è fermato.', 'Pression parfaite, avec son faux col : le comptoir n’a pas arrêté.'),
    vTra0: X('Traço tremido e cliente pedindo para cobrir com um polvo.', 'Shaky lines and clients asking to cover it with an octopus.', 'Trazos temblados y clientes pidiendo taparlo con un pulpo.', 'Tratti tremolanti e clienti che chiedono di coprirli con un polpo.', 'Traits tremblés et clients qui veulent tout recouvrir d’un poulpe.'),
    vTra1: X('As tatuagens saíram, mas com uns retoques marcados.', 'The tattoos got done, but some need a touch-up.', 'Los tatuajes salieron, pero con algunos retoques pendientes.', 'I tatuaggi sono venuti, ma con qualche ritocco da fare.', 'Les tatouages sont faits, mais il faudra quelques retouches.'),
    vTra2: X('Traço limpo do começo ao fim: a agenda da semana encheu.', 'Clean lines from start to finish: the week is fully booked.', 'Trazo limpio de principio a fin: la agenda de la semana se llenó.', 'Tratto pulito dall’inizio alla fine: l’agenda della settimana è piena.', 'Trait net du début à la fin : l’agenda de la semaine est plein.'),
    vCaixa0: X('O caixa travou: produto sem registrar e troco errado.', 'Checkout jammed: unscanned products and wrong change.', 'La caja se trabó: productos sin registrar y cambio equivocado.', 'La cassa si è bloccata: prodotti non battuti e resti sbagliati.', 'La caisse a calé : produits non scannés et mauvaise monnaie.'),
    vCaixa1: X('A fila andou, mas com uns tropeços no caixa.', 'The line moved, with a few stumbles at the register.', 'La fila avanzó, pero con tropiezos en la caja.', 'La fila è andata avanti, ma con qualche intoppo alla cassa.', 'La file a avancé, avec quelques couacs à la caisse.'),
    vCaixa2: X('Caixa ligeiro e troco certo: a fila voou.', 'Quick checkout and the right change: the line flew by.', 'Caja rápida y cambio correcto: la fila voló.', 'Cassa veloce e resto giusto: la fila è volata.', 'Caisse rapide et bonne monnaie : la file a filé.'),
    vProv0: X('Peça trocada e gente indo embora sem comprar.', 'Wrong pieces and people leaving without buying.', 'Prendas equivocadas y gente yéndose sin comprar.', 'Capi sbagliati e gente andata via senza comprare.', 'Mauvais vêtements et des gens partis sans acheter.'),
    vProv1: X('Vendeu, mas teve troca de peça e cliente impaciente.', 'Sales happened, but with mix-ups and impatient customers.', 'Se vendió, pero con cambios de prenda y clientes impacientes.', 'Si è venduto, ma con scambi di capi e clienti impazienti.', 'Ça a vendu, mais avec des erreurs de vêtement et des clients impatients.'),
    vProv2: X('Os clientes saíram com a peça certa, na cor e no tamanho.', 'Customers left with the right piece, color and size.', 'Los clientes salieron con la prenda correcta, en color y talla.', 'I clienti sono usciti con il capo giusto, di colore e taglia.', 'Les clients sont repartis avec le bon vêtement, couleur et taille.'),
    vAcad0: X('Faltou gente de olho: aluno sem ajuda e treino interrompido.', 'Nobody was watching: students without help and workouts cut short.', 'Faltó alguien atento: alumnos sin ayuda y entrenos cortados.', 'Mancava qualcuno attento: allievi senza aiuto e allenamenti interrotti.', 'Personne ne surveillait : élèves sans aide et séances interrompues.'),
    vAcad1: X('Deu para ajudar a maioria, mas uns ficaram na mão.', 'Most got help, but a few were left on their own.', 'Se ayudó a la mayoría, pero algunos se quedaron solos.', 'La maggior parte è stata aiutata, ma qualcuno è rimasto solo.', 'La plupart ont eu de l’aide, mais quelques-uns sont restés seuls.'),
    vAcad2: X('Treino seguro: quem precisou teve ajuda na hora.', 'Safe workouts: whoever needed help got it in time.', 'Entreno seguro: quien necesitó ayuda la tuvo a tiempo.', 'Allenamento sicuro: chi aveva bisogno è stato aiutato in tempo.', 'Séances sûres : qui avait besoin d’aide l’a eue à temps.'),
    vMan0: X('O estacionamento travou: fila na entrada e cliente sem sair.', 'The lot jammed: a line at the entrance and customers stuck inside.', 'El estacionamiento se trabó: fila en la entrada y clientes sin salir.', 'Il parcheggio si è bloccato: fila all’ingresso e clienti bloccati.', 'Le parking a calé : file à l’entrée et clients coincés.'),
    vMan1: X('Os carros entraram e saíram, mas com espera.', 'Cars got in and out, but with waiting.', 'Los coches entraron y salieron, pero con espera.', 'Le auto sono entrate e uscite, ma con attesa.', 'Les voitures sont entrées et sorties, mais avec de l’attente.'),
    vMan2: X('Os carros acharam vaga e saíram sem espera.', 'Cars found a spot and left without waiting.', 'Los coches encontraron lugar y salieron sin espera.', 'Le auto hanno trovato posto e sono uscite senza attesa.', 'Les voitures ont trouvé une place et sont sorties sans attendre.'),
    vTri0: X('A espera virou confusão e caso urgente ficou para trás.', 'The waiting room turned into chaos and urgent cases were left behind.', 'La espera se volvió un lío y casos urgentes quedaron atrás.', 'L’attesa è diventata un caos e i casi urgenti sono rimasti indietro.', 'L’attente a tourné à la pagaille et des cas urgents sont passés après.'),
    vTri1: X('Os pacientes foram atendidos, mas a ordem falhou às vezes.', 'Patients were seen, but the order slipped at times.', 'Los pacientes fueron atendidos, pero el orden falló a veces.', 'I pazienti sono stati visitati, ma l’ordine a volte è saltato.', 'Les patients ont été vus, mais l’ordre a parfois flanché.'),
    vTri2: X('A fila andou na ordem certa: os urgentes primeiro.', 'The line moved in the right order: urgent cases first.', 'La fila avanzó en el orden correcto: los urgentes primero.', 'La fila è andata nell’ordine giusto: prima gli urgenti.', 'La file a avancé dans le bon ordre : les urgences d’abord.'),
    vTre0: X('O treino não engrenou: muito passe cortado.', 'The drill never got going: too many passes cut off.', 'El entreno no arrancó: muchos pases cortados.', 'L’allenamento non è decollato: troppi passaggi intercettati.', 'L’entraînement n’a pas pris : trop de passes coupées.'),
    vTre1: X('O treino rendeu, mas com uns passes cortados.', 'The drill went okay, with a few passes cut off.', 'El entreno rindió, pero con algunos pases cortados.', 'L’allenamento è andato, ma con qualche passaggio intercettato.', 'L’entraînement a donné quelque chose, avec quelques passes coupées.'),
    vTre2: X('Treino redondo: passe certo para quem pedia.', 'A smooth drill: the right pass to whoever asked.', 'Entreno redondo: pase justo a quien lo pedía.', 'Allenamento perfetto: il passaggio giusto a chi lo chiedeva.', 'Entraînement réussi : la bonne passe à celui qui la demandait.'),
    // o resumo do fim
    rsCano: X('Juntas: {0} de {1} · Água no chão: {2}%', 'Joints: {0} of {1} · Water on the floor: {2}%', 'Juntas: {0} de {1} · Agua en el piso: {2}%', 'Giunti: {0} su {1} · Acqua a terra: {2}%', 'Joints : {0} sur {1} · Eau au sol : {2} %'),
    rsQuadro: X('Fios: {0} de {1} · Disjuntores: {2} de 3', 'Wires: {0} of {1} · Breakers: {2} of 3', 'Cables: {0} de {1} · Disyuntores: {2} de 3', 'Fili: {0} su {1} · Interruttori: {2} su 3', 'Fils : {0} sur {1} · Disjoncteurs : {2} sur 3'),
    rsFaxina: X('Limpezas: {0} · Tombos: {1} · Sujeira no fim: {2}', 'Cleanups: {0} · Falls: {1} · Dirt left: {2}', 'Limpiezas: {0} · Caídas: {1} · Suciedad al final: {2}', 'Pulizie: {0} · Cadute: {1} · Sporco rimasto: {2}', 'Nettoyages : {0} · Chutes : {1} · Saleté restante : {2}'),
    rsPanfleto: X('Panfletos: {0} · O rival levou: {1} · Perdidos: {2}', 'Flyers: {0} · The rival took: {1} · Missed: {2}', 'Volantes: {0} · El rival se llevó: {1} · Perdidos: {2}', 'Volantini: {0} · Il rivale ne ha presi: {1} · Persi: {2}', 'Tracts : {0} · Le rival en a pris : {1} · Manqués : {2}'),
    rsBalcao: X('Atendidos: {0} · Foram embora: {1}', 'Served: {0} · Walked out: {1}', 'Atendidos: {0} · Se fueron: {1}', 'Serviti: {0} · Andati via: {1}', 'Servis : {0} · Partis : {1}'),
    rsChapa: X('Hambúrgueres: {0} · Queimados: {1} · Crus: {2}', 'Burgers: {0} · Burnt: {1} · Raw: {2}', 'Hamburguesas: {0} · Quemadas: {1} · Crudas: {2}', 'Hamburger: {0} · Bruciati: {1} · Crudi: {2}', 'Steaks : {0} · Brûlés : {1} · Crus : {2}'),
    rsForno: X('Pizzas: {0} · Queimadas: {1} · Cruas: {2}', 'Pizzas: {0} · Burnt: {1} · Raw: {2}', 'Pizzas: {0} · Quemadas: {1} · Crudas: {2}', 'Pizze: {0} · Bruciate: {1} · Crude: {2}', 'Pizzas : {0} · Brûlées : {1} · Pas cuites : {2}'),
    rsTraco: X('Tatuagens prontas: {0} · Traços borrados: {1}', 'Tattoos done: {0} · Smudged lines: {1}', 'Tatuajes listos: {0} · Trazos corridos: {1}', 'Tatuaggi finiti: {0} · Tratti sbavati: {1}', 'Tatouages finis : {0} · Traits ratés : {1}'),
    rsEncher: X('Servidos: {0} · Derramados: {1}', 'Served: {0} · Spilled: {1}', 'Servidos: {0} · Derramados: {1}', 'Serviti: {0} · Traboccati: {1}', 'Servis : {0} · Renversés : {1}'),
    rsCaixa: X('Produtos: {0} · Passaram direto: {1} · Trocos certos: {2}', 'Products: {0} · Went by unscanned: {1} · Right change: {2}', 'Productos: {0} · Pasaron sin registrar: {1} · Cambios correctos: {2}', 'Prodotti: {0} · Passati senza battere: {1} · Resti giusti: {2}', 'Produits : {0} · Passés sans scan : {1} · Bonne monnaie : {2}'),
    rsProvador: X('Vendas: {0} · Devoluções: {1} · Foram embora: {2}', 'Sales: {0} · Returns: {1} · Walked out: {2}', 'Ventas: {0} · Devoluciones: {1} · Se fueron: {2}', 'Vendite: {0} · Resi: {1} · Andati via: {2}', 'Ventes : {0} · Retours : {1} · Partis : {2}'),
    rsAcademia: X('Ajudas: {0} · Sem ajuda: {1}', 'Helped: {0} · Left without help: {1}', 'Ayudas: {0} · Sin ayuda: {1}', 'Aiuti: {0} · Senza aiuto: {1}', 'Aides : {0} · Sans aide : {1}'),
    rsManobra: X('Estacionados: {0} · Saídas: {1} · Desistências: {2}', 'Parked: {0} · Exits: {1} · Gave up: {2}', 'Estacionados: {0} · Salidas: {1} · Desistieron: {2}', 'Parcheggiate: {0} · Uscite: {1} · Rinunce: {2}', 'Garées : {0} · Sorties : {1} · Abandons : {2}'),
    rsTriagem: X('Na ordem certa: {0} · Fora da ordem: {1}', 'In the right order: {0} · Out of order: {1}', 'En el orden correcto: {0} · Fuera de orden: {1}', 'Nell’ordine giusto: {0} · Fuori ordine: {1}', 'Dans le bon ordre : {0} · Hors de l’ordre : {1}'),
    rsTreino: X('Passes certos: {0} · Cortados: {1}', 'Good passes: {0} · Cut off: {1}', 'Pases buenos: {0} · Cortados: {1}', 'Passaggi buoni: {0} · Intercettati: {1}', 'Bonnes passes : {0} · Coupées : {1}'),
  };

  function criar(K) {
    // K = o kit do imoveisAcao.js: { T, t, R, boneco, cenario, icone, coresGente, bip, somOk, somErro, somToc, faisca, confete,
    //     particulas, coracao, balao, painel, laco, fechamento, controlePad, TEMAS, carro, CAMISAS }
    const { T, t, R, boneco, cenario, icone, coresGente, bip, somOk, somErro, somToc, faisca, confete, particulas, balao, painel, laco, fechamento, controlePad, TEMAS } = K;
    const CAMISAS = K.CAMISAS || ['#c8202e', '#2a64b8', '#4f9a3f', '#f2c230', '#7a4fb0', '#e8742a'];

    // ---- desenho: a letra 3 x 5, o texto com sombra, a cor mais escura/clara (com cache: nada de criar string a cada quadro)
    function texto(g, s, x, y, cor, e, al, sombra) {
      e = e || 1; s = String(s); const w = s.length * 4 * e - e; let x0 = Math.round(al === 'c' ? x - w / 2 : al === 'd' ? x - w : x);
      for (const ch of s) {
        const F = FONTE[ch]; if (F) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (F.charCodeAt(j * 3 + i) === 49) { if (sombra) R(g, x0 + i * e + e, y + j * e + e, e, e, sombra); R(g, x0 + i * e, y + j * e, e, e, cor); }
        x0 += 4 * e;
      }
    }
    const CACHE = new Map();
    function tom(hex, f) {
      const k = hex + f; let v = CACHE.get(k); if (v) return v;
      const n = parseInt(hex.slice(1), 16), ch = (s) => clamp(Math.round(f < 0 ? ((n >> s) & 255) * (1 + f) : ((n >> s) & 255) + (255 - ((n >> s) & 255)) * f), 0, 255);
      v = 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')'; CACHE.set(k, v); return v;
    }
    // a barrinha de progresso com zonas: zonas = [[até, cor], ...] (de 0 a 1), v = onde está o marcador
    function barraZonas(g, x, y, w, h, zonas, v) {
      R(g, x - 1, y - 1, w + 2, h + 2, '#0c1420'); let a = 0;
      for (const [b, c] of zonas) { R(g, x + a * w, y, (Math.min(1, b) - a) * w, h, c); a = b; if (a >= 1) break; }
      if (v != null) { const mx = x + clamp(v, 0, 1) * w; R(g, mx - 1, y - 2, 3, h + 4, '#f4f4f0'); R(g, mx, y - 1, 1, h + 2, '#14202e'); }
    }
    function barra(g, x, y, w, h, v, cor, fundo) { R(g, x, y, w, h, fundo || '#0c1420'); R(g, x, y, Math.round(w * clamp(v, 0, 1)), h, cor); }
    const corPrazo = (f) => (f > 0.5 ? '#8fe04a' : f > 0.25 ? '#f2c230' : '#ff5a4a');   // f = o que sobra (1 cheio, 0 acabou)
    // a estrelinha do pedido VIP (influenciadora, famoso)
    function estrela(g, x, y, c) { R(g, x + 2, y, 1, 5, c || '#f2c230'); R(g, x, y + 2, 5, 1, c || '#f2c230'); R(g, x + 1, y + 1, 3, 3, c || '#f2c230'); }
    // o cursor de teclado/controle (só aparece depois que a pessoa usou tecla ou controle)
    function cursor(g, x, y, w, h, tt) { const c = Math.floor(tt * 4) % 2 ? '#f4f4f0' : '#f2c230'; R(g, x, y, w, 1, c); R(g, x, y + h - 1, w, 1, c); R(g, x, y, 1, h, c); R(g, x + w - 1, y, 1, h, c); }
    // o azulejo de fundo dos closes (a parede da cozinha, do balcão)
    function azulejo(g, y0, y1, c1, c2, tam) { const s = tam || 10; for (let y = y0, j = 0; y < y1; y += s, j++) for (let x = 0, i = 0; x < W; x += s, i++) { R(g, x, y, s, s, (i + j) & 1 ? c1 : c2); R(g, x, y, s, 1, 'rgba(255,255,255,.12)'); } }

    // ---- OS PEDIDOS que penduram no trilho (chapa, forno, café, chope): { n, feito, prazo, t, vip, tipo }
    //      quem entrega chama entregar(); o pedido que passa do prazo conta erro
    function pedidos(ctx, o) {
      const L = []; let prox = 0.8, tot = 0;
      const api = {
        L,
        pendente: () => L.reduce((s, p) => s + p.n - p.feito, 0),
        passo(dt) {
          prox -= dt * ctx.mod.fluxo;
          if (prox <= 0 && L.length < (o.max || 4) && (!o.total || tot < o.total)) {
            const n = ri(o.qtd[0], o.qtd[1] + (ctx.dif > 0.6 ? 1 : 0) - (ctx.t < 8 ? 1 : 0)), p = { n: Math.max(1, n), feito: 0, t: 0, prazo: rnd(o.prazo[0], o.prazo[1]) * ctx.mod.pac * (1 - ctx.dif * 0.12) + n * (o.porItem || 0), vip: ctx.mod.vip && Math.random() < 0.3, tipo: o.tipo ? o.tipo() : 0, novo: 0.4 };
            L.push(p); tot++; bip(1200, 1500, 0.06, 0.03); prox = rnd(o.intervalo[0], o.intervalo[1]) * (1 - ctx.dif * 0.2) * (ctx.t < 6 ? 0.6 : 1);
          }
          for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; p.novo = Math.max(0, p.novo - dt); if (p.t >= p.prazo) { L.splice(i, 1); ctx.erro(api.x0 + i * (api.wP + 4) + api.wP / 2, o.yErro || 30, o.motivo || 'mAtraso'); } }
        },
        // entrega um item ao primeiro pedido que aceita (tipo igual, se houver tipo); devolve o pedido ou null
        entregar(x, y, tipo) {
          const p = L.find((q) => tipo == null || q.tipo === tipo); if (!p) return null;
          p.feito++; ctx.ponto(p.vip ? 2 : 1, x, y); if (p.feito >= p.n) { L.splice(L.indexOf(p), 1); bip(990, 1480, 0.1, 0.04); } return p;
        },
        // o trilho: os papeizinhos com o desenho de cada item, o prazo embaixo e a estrela do VIP
        x0: 20, wP: 34,
        desenha(g, x0, y0, wP, mini) {
          api.x0 = x0; api.wP = wP;
          R(g, x0 - 4, y0 - 2, W - x0 * 2 + 8, 2, '#5a6470');
          L.forEach((p, i) => {
            const x = x0 + i * (wP + 4), y = y0 + (p.novo > 0 ? -Math.round(p.novo * 10) : 0), f = 1 - p.t / p.prazo, urg = f < 0.25 && Math.floor(ctx.tt * 6) % 2;
            R(g, x + 1, y + 1, wP, 19, 'rgba(0,0,0,.35)'); R(g, x, y, wP, 19, urg ? '#ffe0d8' : '#f4f0e0'); R(g, x, y, wP, 2, p.vip ? '#f2c230' : '#c9ced4'); R(g, x + wP / 2 - 1, y - 2, 3, 3, '#9aa6b4');
            for (let k = 0; k < p.n; k++) { const cx = x + 3 + (k % 3) * Math.floor((wP - 4) / 3), cy = y + 4 + Math.floor(k / 3) * 7; mini(g, cx, cy, p.tipo, k < p.feito); }
            if (p.vip) estrela(g, x + wP - 6, y + 3);
            barra(g, x + 2, y + 16, wP - 4, 2, f, corPrazo(f), '#c9ced4');
          });
        },
      };
      return api;
    }

    const ENG = {};

    // ================================================================ CANO: as juntas no verde (a água sobe) e o teste de pressão (segurar na faixa)
    ENG.cano = (ctx) => {
      const Tm = ctx.Tm, nJ = 5 + (ctx.dif > 0.5 ? 1 : 0), JX = [], fixa = [];
      for (let i = 0; i < nJ; i++) { JX.push(Math.round(40 + i * (160 / (nJ - 1)))); fixa.push(false); }
      let fase = 0, atual = 0, pos = 0, sentido = 1, vel = 0.8 + ctx.dif * 0.25, zona = { a: 0.4, b: 0.6 }, travar = 0, golpe = 0, agua = 0, p = 0.3, segura = false, dentro = 0, giro = 0, tBot = 0;
      const PRECISA = 4;   // segundos com a pressão dentro da faixa
      const novaZona = () => { const n = fixa.filter((f) => f).length, w = Math.max(0.16, 0.22 - n * 0.016 - ctx.dif * 0.03), a = rnd(0.08, 0.92 - w); zona = { a, b: a + w }; };   // (o verde nunca passa em menos de ~0,14 s)
      novaZona();
      const faixa = () => { const c = 0.56 + Math.sin(ctx.t * (0.8 + ctx.dif * 0.4)) * (0.14 + ctx.dif * 0.06); return { a: c - 0.09, b: c + 0.09 }; };
      const pingo = (x, y, f) => ctx.PT.push({ x, y, vx: rnd(-1, 1) * f, vy: rnd(-0.6, 0.6) * f, c: pick(['#5ab0e8', '#9ad0ec', '#c4e4f4']), v: rnd(0.4, 0.8), s: 1, gr: 160 });
      function apertar() {
        if (fase !== 0 || travar > 0) return; travar = 0.4; golpe = 0.25;
        if (pos >= zona.a && pos <= zona.b) { fixa[atual] = true; ctx.ponto(1, JX[atual], 40); faisca(ctx.PT, JX[atual], 54, '#f4f4f0', 6, 30); atual++; vel = Math.min(1.15, vel + 0.08); if (atual >= nJ) { fase = 1; ctx.botoes([{ txt: 'bSegurar', pri: true, segurar: true, larg: 140, fn: (b) => { segura = b; } }]); } else novaZona(); }
        else { agua = Math.min(100, agua + 9); for (let k = 0; k < 14; k++) pingo(JX[atual], 54, 70); ctx.erro(JX[atual], 40, 'mJunta'); }
      }
      const acao = (b) => { if (fase === 0) { if (b) apertar(); } else segura = b; };
      return {
        tit: 'mgCano', ins: 'inCano', kb: 'kSegura', tempo: 60, meta: nJ + 1, perdeNoTempo: 'mTempoCano',
        botoes: [{ txt: 'bApertar', pri: true, larg: 140, fn: () => apertar() }],
        toque() { acao(true); }, solta() { if (fase === 1) segura = false; },
        tecla(k, b) { if (k === ' ' || k === 'Enter') { acao(b); return true; } return false; },
        pad(nv, so) { if (nv(0)) acao(true); if (so(0)) acao(false); },
        passo(dt) {
          travar -= dt; golpe -= dt;
          if (fase === 0) {
            pos += sentido * vel * dt; if (pos > 1) { pos = 1; sentido = -1; } if (pos < 0) { pos = 0; sentido = 1; }
            agua += (0.6 + 1.6 * ((nJ - atual) / nJ) * (1 + ctx.dif * 0.4)) * dt;
            if (Math.random() < 0.6) pingo(JX[atual] + rnd(-2, 2), 58, 34);
          } else {
            agua = Math.max(0, agua - 0.8 * dt);
            p += (segura ? 0.5 : -0.38) * dt + rnd(-0.01, 0.01); p = clamp(p, 0, 1); if (segura) giro += dt * 8;
            const f = faixa(); if (p >= f.a && p <= f.b) dentro += dt;
            if (p >= 0.97) { p = 0.35; agua = Math.min(100, agua + 8); for (let k = 0; k < 18; k++) pingo(pick(JX), 54, 80); ctx.erro(120, 40, 'mPressao'); }
            if (dentro >= PRECISA) { ctx.ponto(1, 120, 40); confete(ctx.PT, 30); ctx.terminar(false); }
          }
          if (agua >= 100) ctx.terminar(true, 'mAlagou');
        },
        desenha(g) {
          // a parede (azulejo no lugar de dentro; muro de tijolo fora)
          if (Tm.ext) { R(g, 0, 10, W, 90, '#a8643e'); for (let y = 10, j = 0; y < 100; y += 6, j++) { R(g, 0, y, W, 1, '#8a4a2a'); for (let x = (j & 1) * 8; x < W; x += 16) R(g, x, y, 1, 6, '#8a4a2a'); } }
          else { azulejo(g, 10, 100, Tm.parede, tom(Tm.parede, -0.06), 12); R(g, 0, 70, W, 3, Tm.faixa); }
          R(g, 0, 100, W, 35, Tm.ext ? '#5a5e64' : Tm.piso[0]); for (let x = 0; x < W; x += 20) R(g, x, 100, 1, 35, 'rgba(0,0,0,.12)'); R(g, 0, 100, W, 2, 'rgba(0,0,0,.3)');
          // o cano: entra pelo teto à esquerda, corre a parede e desce até o registro à direita
          R(g, 14, 10, 8, 48, '#7a8694'); R(g, 15, 10, 2, 48, '#c9ced4');
          R(g, 14, 50, 214, 8, '#9aa6b4'); R(g, 14, 51, 214, 2, '#d8dee6'); R(g, 14, 56, 214, 2, '#5a6470');
          R(g, 220, 50, 8, 34, '#9aa6b4'); R(g, 221, 50, 2, 34, '#d8dee6');
          // o registro (a roda gira enquanto segura)
          const rx = 224, ry = 88; R(g, rx - 6, ry - 4, 12, 8, '#5a6470'); const gg = Math.floor(giro) % 2;
          R(g, rx - 9, ry - 9, 18, 2, '#c8202e'); R(g, rx - 9, ry + 7, 18, 2, '#c8202e'); R(g, rx - 9, ry - 9, 2, 18, '#c8202e'); R(g, rx + 7, ry - 9, 2, 18, '#c8202e');
          if (gg) { R(g, rx - 1, ry - 9, 2, 18, '#a01822'); } else { R(g, rx - 9, ry - 1, 18, 2, '#a01822'); }
          // as juntas: a que vaza espirra; as consertadas ganham a fita verde
          for (let i = 0; i < nJ; i++) {
            const x = JX[i]; R(g, x - 4, 46, 8, 16, '#5a6470'); R(g, x - 3, 47, 6, 14, '#7a8694'); R(g, x - 3, 48, 1, 1, '#c9ced4'); R(g, x + 2, 48, 1, 1, '#c9ced4'); R(g, x - 3, 59, 1, 1, '#c9ced4'); R(g, x + 2, 59, 1, 1, '#c9ced4');
            if (fixa[i]) { R(g, x - 4, 52, 8, 3, '#4f9a3f'); R(g, x - 4, 52, 8, 1, '#8fe04a'); }
            else if (i !== atual && Math.floor(ctx.tt * 2 + i) % 3 === 0) R(g, x, 62 + ((ctx.tt * 40 + i * 9) % 30), 1, 2, '#5ab0e8');
          }
          // a água no chão (sobe com o vazamento)
          const hA = Math.round(agua / 100 * 46);
          if (hA > 0) {
            const y = H - hA; g.fillStyle = 'rgba(70,150,215,.55)'; g.fillRect(0, y, W, hA);
            for (let x = 0; x < W; x += 6) R(g, x, y + Math.round(Math.sin(ctx.tt * 3 + x * 0.3)), 4, 1, 'rgba(220,240,255,.8)');
            if (agua > 70 && Math.floor(ctx.tt * 3) % 2) texto(g, '!', 8, y - 8, '#ff5a4a');
          }
          // a mão com a chave inglesa na junta da vez
          if (fase === 0 && atual < nJ) {
            const x = JX[atual], ang = golpe > 0; R(g, x + 6, 70, 8, 6, '#f2c8a0'); R(g, x + 12, 72, 10, 4, '#2a64b8');
            if (ang) { R(g, x + 2, 58, 3, 14, '#9aa6b4'); R(g, x - 1, 55, 9, 4, '#9aa6b4'); } else { R(g, x + 5, 60, 3, 13, '#9aa6b4'); R(g, x + 2, 56, 9, 4, '#9aa6b4'); }
            // a barra do aperto: o ponteiro vai e volta; só o verde vale
            barraZonas(g, 30, 16, 180, 8, [[zona.a, '#3a4a5c'], [zona.b, '#4f9a3f'], [1, '#3a4a5c']], pos);
            R(g, 30 + zona.a * 180, 16, (zona.b - zona.a) * 180, 1, '#8fe04a');
          } else if (fase === 1) {
            const f = faixa(); barraZonas(g, 30, 16, 180, 8, [[f.a, '#3a4a5c'], [f.b, '#4f9a3f'], [0.92, '#3a4a5c'], [1, '#c8202e']], p);
            barra(g, 30, 28, 180, 3, dentro / PRECISA, '#8fe04a', '#2a3442');
          }
          // o nível de água ao lado (o limite é o topo)
          R(g, 4, 62, 5, 36, '#0c1420'); const nv = Math.round(agua / 100 * 34); R(g, 5, 97 - nv, 3, nv, agua > 70 ? '#ff5a4a' : '#5ab0e8'); R(g, 4, 61, 5, 1, '#ff5a4a');
        },
        q() { const total = fixa.filter((f) => f).length + (dentro >= PRECISA ? 1 : 0); if (total < nJ + 1) return 0.5 * total / (nJ + 1); return 1 - Math.max(0, agua - 25) / 100 * 0.6 - ctx.erros * 0.07; },
        resumo() { return t(TX.rsCano, fixa.filter((f) => f).length, nJ, Math.round(agua)); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return;
          if (fase === 0) { const m = (zona.b - zona.a) * 0.2; if (pos > zona.a + m && pos < zona.b - m) { apertar(); tBot = 0.5; } }
          else { const f = faixa(), c = (f.a + f.b) / 2; if (p < c - 0.03) segura = true; else if (p > c + 0.02) segura = false; tBot = 0.08; }
        },
      };
    };

    // ================================================================ QUADRO DE LUZ: cada fio no borne da mesma cor (a luz pisca) e os disjuntores no verde
    ENG.quadro = (ctx) => {
      const CORES = [['#c8202e', 1], ['#2a64b8', 2], ['#f2c230', 3], ['#4f9a3f', 4], ['#f4f4f0', 5], ['#a0522d', 6]];
      const rodadas = [4 + (ctx.dif > 0.5 ? 1 : 0), 5 + (ctx.dif > 0.5 ? 1 : 0)];
      let rod = 0, fios = [], bornes = [], sel = -1, cur = 0, pisca = 0, proxPisca = 3, disj = 0, agulha = 0, travar = 0, tBot = 0, faiscas = 0;
      const ligados = () => fios.filter((f) => f.ok).length;
      function montar() {
        const n = rodadas[rod], cs = CORES.slice(0, n), ord = cs.slice().sort(() => Math.random() - 0.5), ordB = cs.slice().sort(() => Math.random() - 0.5);
        const passo = Math.min(14, 70 / n);
        fios = ord.map((c, i) => ({ c: c[0], d: c[1], y: Math.round(26 + i * passo + (6 - n) * 3), ok: false }));
        bornes = ordB.map((c, i) => ({ c: c[0], d: c[1], y: Math.round(26 + i * passo + (6 - n) * 3) }));
        sel = -1; cur = 0;
      }
      montar();
      const totalMeta = rodadas[0] + rodadas[1] + 3;
      const bandaV = () => { const c = 0.5 + Math.sin(ctx.t * 0.7) * 0.25; return { a: c - 0.09 + disj * 0.008, b: c + 0.09 - disj * 0.008 }; };
      function escolherFio(i) { if (fios[i] && !fios[i].ok) { sel = i; cur = 0; somToc(); } }
      function ligar(j) {
        if (sel < 0) return; const f = fios[sel], b = bornes[j]; if (!b) return;
        if (b.usado) return;
        if (b.c === f.c) { f.ok = true; f.para = j; b.usado = true; ctx.ponto(1, 172, b.y - 4); sel = -1; cur = 0;
          if (ligados() >= fios.length) { rod++; if (rod < rodadas.length) { montar(); bip(500, 900, 0.2, 0.05); } else { rod = 2; ctx.botoes([{ txt: 'bLigar', pri: true, larg: 120, fn: () => religar() }]); } } }
        else { faisca(ctx.PT, 166, b.y, '#f2c230', 14, 60); faiscas = 0.3; sel = -1; ctx.erro(166, b.y - 6, 'mFio'); }
      }
      function religar() {
        if (rod !== 2 || travar > 0 || disj >= 3) return; travar = 0.45; const f = bandaV();
        if (agulha >= f.a && agulha <= f.b) { disj++; ctx.ponto(1, 92 + disj * 20, 104); bip(300, 600, 0.15, 0.05); if (disj >= 3) { confete(ctx.PT, 25); ctx.terminar(false); } }
        else { faisca(ctx.PT, 112 + disj * 20, 112, '#f2c230', 16, 70); faiscas = 0.3; ctx.erro(112 + disj * 20, 100, 'mDisjuntor'); }
      }
      const colunaFio = () => sel < 0;
      function mover(d) {
        if (rod === 2) return;
        if (colunaFio()) { const L = fios.map((f, i) => i).filter((i) => !fios[i].ok); if (!L.length) return; const k = L.indexOf(cur); cur = L[(Math.max(0, k) + d + L.length) % L.length]; }
        else { const L = bornes.map((b, i) => i).filter((i) => !bornes[i].usado); if (!L.length) return; const k = L.indexOf(cur); cur = L[(Math.max(0, k) + d + L.length) % L.length]; }
      }
      function confirmar() { if (rod === 2) { religar(); return; } if (colunaFio()) { if (fios[cur] && !fios[cur].ok) escolherFio(cur); else mover(1); } else ligar(cur); }
      return {
        tit: 'mgQuadro', ins: 'inQuadro', kb: 'kQuadro', tempo: 55, meta: totalMeta, perdeNoTempo: 'mTempoLuz',
        toque(p) {
          if (rod === 2) { if (p.y > 90) religar(); return; }
          if (p.x < 110) { let m = -1, md = 9; fios.forEach((f, i) => { const d = Math.abs(f.y - p.y); if (!f.ok && d < md) { md = d; m = i; } }); if (m >= 0) escolherFio(m); }
          else if (p.x > 130 && sel >= 0) { const L = bornes.map((b, i) => ({ i, d: Math.abs(b.y + 1 - p.y), u: b.usado })).filter((q) => !q.u && q.d < 9).sort((a, b) => a.d - b.d); if (L[0] && !(L[1] && L[1].d - L[0].d < 2.5)) ligar(L[0].i); }   // (na divisa entre dois bornes, não liga)
        },
        tecla(k, b) { if (!b) return false; if (k === 'ArrowUp') { mover(-1); return true; } if (k === 'ArrowDown') { mover(1); return true; } if (k === 'ArrowLeft') { sel = -1; return true; } if (k === ' ' || k === 'Enter') { confirmar(); return true; } return false; },
        pad(nv) { if (nv(12)) mover(-1); if (nv(13)) mover(1); if (nv(1) || nv(14)) sel = -1; if (nv(0)) confirmar(); },
        passo(dt) {
          travar -= dt; faiscas -= dt;
          if (rod === 1) { proxPisca -= dt; if (proxPisca <= 0) { pisca = 0.7; proxPisca = rnd(2.4, 4) - ctx.dif; bip(80, 60, 0.3, 0.04, 'sawtooth'); } }
          pisca = Math.max(0, pisca - dt);
          if (rod === 2) agulha = 0.5 + Math.sin(ctx.t * (1.6 + disj * 0.35 + ctx.dif * 0.4)) * 0.45 * Math.cos(ctx.t * 0.9);   // (a agulha passa pelo verde em ~0,14 s ou mais)
        },
        desenha(g) {
          // a sala no escuro: a parede, o quadro de metal e os fios
          R(g, 0, 10, W, H - 10, tom(ctx.Tm.parede || '#9aa6b4', -0.55));
          R(g, 26, 14, 188, 88, '#5a6470'); R(g, 28, 16, 184, 84, '#7a8694'); R(g, 30, 18, 180, 80, '#262c34'); R(g, 28, 16, 184, 1, '#9aa6b4');
          for (const sx of [32, 206]) for (const sy of [20, 92]) R(g, sx, sy, 2, 2, '#9aa6b4');
          if (rod < 2) {
            // o conduíte de onde saem os fios
            R(g, 10, 30, 22, 50, '#3a3a40'); R(g, 10, 30, 22, 2, '#5a5a60');
            fios.forEach((f, i) => {
              const apag = pisca > 0;
              if (f.ok) { const b = bornes[f.para], mx = 96 + i * 5; R(g, 32, f.y, mx - 32, 2, f.c); R(g, mx, Math.min(f.y, b.y), 2, Math.abs(b.y - f.y) + 2, f.c); R(g, mx, b.y, 166 - mx, 2, f.c); }
              else { R(g, 32, f.y, 24, 3, apag ? '#4a4a50' : f.c); R(g, 56, f.y, 5, 3, '#d8903a'); for (let k = 0; k < f.d; k++) R(g, 36 + k * 3, f.y + 4, 2, 1, apag ? '#4a4a50' : '#c9ced4'); }
              if (sel === i) { const c = Math.floor(ctx.tt * 6) % 2 ? '#f4f4f0' : '#f2c230'; R(g, 30, f.y - 2, 34, 1, c); R(g, 30, f.y + 6, 34, 1, c); }
              if (ctx.teclado && colunaFio() && cur === i && !f.ok) cursor(g, 29, f.y - 3, 36, 11, ctx.tt);
            });
            bornes.forEach((b, j) => {
              const apag = pisca > 0; R(g, 166, b.y - 2, 22, 7, '#1a1e24'); R(g, 168, b.y - 1, 6, 5, '#9aa6b4'); R(g, 170, b.y + 1, 2, 1, '#3a3a40');
              R(g, 176, b.y - 1, 10, 5, apag ? '#3a3e44' : b.c); for (let k = 0; k < b.d; k++) R(g, 189 + (k % 3) * 3, b.y - 1 + Math.floor(k / 3) * 3, 2, 2, apag ? '#3a3e44' : '#c9ced4');
              if (ctx.teclado && !colunaFio() && cur === j && !b.usado) cursor(g, 164, b.y - 4, 40, 11, ctx.tt);
            });
          } else {
            // os disjuntores e o voltímetro
            const f = bandaV(); barraZonas(g, 50, 30, 140, 8, [[f.a, '#3a4a5c'], [f.b, '#4f9a3f'], [1, '#3a4a5c']], agulha);
            for (let k = 0; k < 3; k++) { const x = 102 + k * 20, on = k < disj; R(g, x, 56, 14, 26, '#1a1e24'); R(g, x + 2, 58, 10, 22, '#3a3e44'); R(g, x + 4, on ? 60 : 70, 6, 8, on ? '#4f9a3f' : '#c8202e'); R(g, x + 5, 50, 4, 3, on ? '#8fe04a' : '#4a1a1a'); }
          }
          // o escuro (a luz volta a cada disjuntor) e a lanterna
          const esc = rod < 2 ? (pisca > 0 ? 0.78 : 0.42) : 0.42 - disj * 0.14;
          if (esc > 0) { g.fillStyle = 'rgba(6,10,24,' + esc.toFixed(2) + ')'; g.fillRect(0, 10, W, H - 10); }
          if (faiscas > 0) { g.fillStyle = 'rgba(255,240,160,.25)'; g.fillRect(0, 10, W, H - 10); }
          // a lâmpada do teto acesa ou não
          R(g, 116, 10, 8, 3, '#3a3a40'); R(g, 117, 13, 6, 5, disj >= 3 ? '#fff2b0' : '#5a5a50');
        },
        q() { if (disj < 3) return 0.5 * ctx.pts / totalMeta; return 1 - ctx.erros * 0.08 - Math.max(0, ctx.t - 30) / 100; },
        resumo() { return t(TX.rsQuadro, Math.min(ctx.pts, rodadas[0] + rodadas[1]), rodadas[0] + rodadas[1], disj); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return;
          if (rod === 2) { const f = bandaV(); if (agulha > f.a + 0.02 && agulha < f.b - 0.02) { religar(); tBot = 0.5; } return; }
          if (pisca > 0) return;
          if (sel < 0) { const i = fios.findIndex((f) => !f.ok); if (i >= 0) escolherFio(i); tBot = rnd(0.4, 0.6); }
          else { const j = bornes.findIndex((b) => !b.usado && b.c === fios[sel].c); if (j >= 0) ligar(j); tBot = rnd(0.45, 0.7); }
        },
      };
    };

    // ================================================================ FAXINA DA CHUVA: goteiras, baldes que enchem, lama dos clientes; poça grande derruba
    ENG.faxina = (ctx) => {
      const Tm = ctx.Tm, ext = !!Tm.ext, E = { tt: 0, luz: 1, manchas: [] }, PISO0 = 104, PISO1 = 130;
      const GX = ext ? [40, 100, 160] : [36, 92, 206];
      const got = GX.map((x, i) => ({ x, ativa: i < 2, balde: null, fio: rnd(0, 1) }));
      const pocas = [];                 // { x, y, v, lama, got }
      GX.forEach((x, i) => pocas.push({ x, y: 112 + (i % 2) * 8, v: 0, lama: false, got: i }));
      const eu = { x: 120, y: 118, dir: -1, cor: ctx.cor || coresGente({ cam: '#3aa89a' }), fase: 0, ferr: 'rodo' };
      let alvo = null, faz = 0, baldes = 2, sel = 0, clientes = [], proxCli = 2.5, tombos = 0, limpas = 0, tBot = 0;
      const escorrega = (pc) => !pc.lama && pc.v > 0.5;
      function ir(a) { alvo = a; faz = 0; }
      function alvos() { const L = []; for (const pc of pocas) if (pc.v > 0.05) L.push({ k: 'poca', o: pc, x: pc.x }); for (const gt of got) if (gt.balde && gt.balde.v > 0.35) L.push({ k: 'balde', o: gt, x: gt.x }); return L.sort((a, b) => a.x - b.x); }
      function colocarBalde() {
        if (baldes <= 0) return; const L = got.filter((g2) => g2.ativa && !g2.balde && !(alvo && alvo.k === 'pbalde' && alvo.o === g2)).sort((a, b) => Math.abs(a.x - eu.x) - Math.abs(b.x - eu.x));
        if (L[0]) ir({ k: 'pbalde', o: L[0], x: L[0].x });
      }
      function toqueEm(p) {
        if (p.y < 22) { const gt = got.find((g2) => g2.ativa && Math.abs(g2.x - p.x) < 12 && !g2.balde); if (gt && baldes > 0) { ir({ k: 'pbalde', o: gt, x: gt.x }); return; } }
        const gt = got.find((g2) => g2.balde && Math.abs(g2.x - p.x) < 10 && p.y > 90); if (gt && gt.balde.v > 0.2) { ir({ k: 'balde', o: gt, x: gt.x }); return; }
        let m = null, md = 16; for (const pc of pocas) { if (pc.v <= 0.05) continue; const r = 6 + pc.v * 8, d = Math.hypot(pc.x - p.x, (pc.y - p.y) * 1.6); if (d < r + 8 && d < md) { md = d; m = pc; } }
        if (m) ir({ k: 'poca', o: m, x: m.x, y: m.y });
        else if (p.y > 96) ir({ k: 'andar', x: clamp(p.x, 10, 230), y: clamp(p.y, PISO0, PISO1) });
      }
      return {
        tit: 'mgFaxina', ins: 'inFaxina', kb: 'kFaxina', tempo: 50, meta: 21 + Math.round(ctx.dif * 4),
        botoes: [{ txt: 'bBalde', larg: 110, fn: () => colocarBalde() }],
        toque: toqueEm,
        tecla(k, b) {
          if (!b) return false; const L = alvos();
          if (k === 'ArrowLeft' || k === 'ArrowUp') { sel = (sel - 1 + Math.max(1, L.length)) % Math.max(1, L.length); return true; }
          if (k === 'ArrowRight' || k === 'ArrowDown') { sel = (sel + 1) % Math.max(1, L.length); return true; }
          if (k === ' ' || k === 'Enter') { const a = L[sel % Math.max(1, L.length)]; if (a) ir(a.k === 'poca' ? { k: 'poca', o: a.o, x: a.x, y: a.o.y } : { k: 'balde', o: a.o, x: a.x }); return true; }
          if (k === 'b' || k === 'B' || k === '2') { colocarBalde(); return true; } return false;
        },
        pad(nv) { const L = alvos(); if (nv(14) || nv(12)) sel = (sel - 1 + Math.max(1, L.length)) % Math.max(1, L.length); if (nv(15) || nv(13)) sel = (sel + 1) % Math.max(1, L.length); if (nv(0)) { const a = L[sel % Math.max(1, L.length)]; if (a) ir(a.k === 'poca' ? { k: 'poca', o: a.o, x: a.x, y: a.o.y } : { k: 'balde', o: a.o, x: a.x }); } if (nv(2)) colocarBalde(); },
        passo(dt) {
          if (ctx.t > 14 && !got[2].ativa) { got[2].ativa = true; bip(700, 500, 0.15, 0.04); }
          // as goteiras: sem balde, a poça embaixo cresce; com balde, o balde enche e, cheio, transborda
          for (const gt of got) {
            if (!gt.ativa) continue; gt.fio = (gt.fio + dt * 1.6) % 1; const pc = pocas[got.indexOf(gt)], taxa = 0.045 * (1 + ctx.dif * 0.5);
            if (gt.balde) { gt.balde.v = Math.min(1, gt.balde.v + 0.055 * (1 + ctx.dif * 0.3) * dt); if (gt.balde.v >= 1) pc.v = Math.min(1.4, pc.v + taxa * 1.6 * dt); }
            else pc.v = Math.min(1.4, pc.v + taxa * dt);
          }
          // os clientes: entram pela porta, vão até uma prateleira ou o balcão e saem; sujam de lama e escorregam na poça grande
          proxCli -= dt * ctx.mod.fluxo; if (proxCli <= 0 && clientes.length < 3) { proxCli = rnd(3.6, 5.6) * (1 - ctx.dif * 0.2); clientes.push({ x: ext ? 250 : 224, y: rnd(PISO0 + 2, PISO1 - 2), dir: -1, cor: coresGente(), fase: 0, alvoX: rnd(30, 170), est: 0, esp: rnd(1.4, 2.4), lama: 0 }); }
          for (let i = clientes.length - 1; i >= 0; i--) {
            const c = clientes[i]; c.fase += dt * 10;
            if (c.caido > 0) { c.caido -= dt; if (c.caido <= 0) { c.deitado = false; c.est = 2; c.humor = 'triste'; } continue; }
            const ax = c.est === 0 ? c.alvoX : c.est === 1 ? c.x : 260, d = ax - c.x;
            if (c.est === 1) { c.anda = false; c.esp -= dt; if (c.esp <= 0) c.est = 2; }
            else { const st = Math.sign(d) * Math.min(Math.abs(d), 24 * dt); c.x += st; c.dir = Math.sign(d) || c.dir; c.anda = true; if (Math.abs(d) < 1 && c.est === 0) c.est = 1; }
            if (c.est === 2 && c.x > 250) { clientes.splice(i, 1); continue; }
            c.lama += dt; if (c.anda && c.lama > 0.9) { c.lama = 0; if (Math.random() < 0.45 && pocas.length < 14) pocas.push({ x: c.x, y: c.y + 1, v: 0.35, lama: true }); }
            c.aviso = false;
            for (const pc of pocas) {
              if (!escorrega(pc)) continue; const r = 6 + pc.v * 8, dx = pc.x - c.x;
              if (Math.abs(dx) < r * 0.8 && Math.abs(pc.y - c.y) < 7) { c.deitado = true; c.caido = 1.4; tombos++; faisca(ctx.PT, c.x, c.y - 4, '#9ad0ec', 10, 40); ctx.erro(c.x, c.y - 24, 'mTombo'); break; }
              if (Math.sign(dx) === Math.sign(c.dir) && Math.abs(dx) < r + 34 && Math.abs(pc.y - c.y) < 8 && c.anda) c.aviso = true;
            }
          }
          // eu: ando até o alvo e faço o serviço
          if (alvo) {
            const ty = alvo.y != null ? alvo.y + 2 : (alvo.k === 'pbalde' || alvo.k === 'balde' ? 112 : eu.y), tx = alvo.x + (alvo.k === 'poca' ? 6 : 8), dx = tx - eu.x, dy = ty - eu.y, d = Math.hypot(dx, dy);
            if (d > 1.5) { const st = Math.min(d, 82 * dt); eu.x += dx / d * st; eu.y += dy / d * st; eu.anda = true; eu.fase += dt * 14; eu.dir = dx < -0.5 ? -1 : dx > 0.5 ? 1 : eu.dir; eu.braco = 'baixo'; }
            else {
              eu.anda = false; eu.dir = -1;
              if (alvo.k === 'poca') { const pc = alvo.o; if (faz === 0) pc.v0 = pc.v; faz += dt; eu.braco = 'trab'; eu.fase += dt * 10; pc.v -= 1.15 * dt; if (Math.random() < 0.3) faisca(ctx.PT, pc.x, pc.y - 2, '#e8f4fa', 2, 25); if (pc.v <= 0) { pc.v = 0; if (pc.v0 >= 0.25) { limpas++; ctx.ponto(1, pc.x, pc.y - 12); } if (pc.lama) pocas.splice(pocas.indexOf(pc), 1); alvo = null; } }
              else if (alvo.k === 'pbalde') { const gt = alvo.o; if (!gt.balde && baldes > 0) { gt.balde = { v: 0 }; baldes--; ctx.ponto(1, gt.x, 96); } alvo = null; }
              else if (alvo.k === 'balde') { faz += dt; eu.braco = 'frente'; if (faz > 0.8) { const gt = alvo.o; if (gt.balde && gt.balde.v > 0.2) { gt.balde.v = 0; ctx.ponto(1, gt.x, 96); } alvo = null; } }
              else alvo = null;
            }
          } else { eu.anda = false; eu.braco = 'baixo'; }
        },
        desenha(g, dt) {
          E.tt = ctx.tt; E.atras = null; cenario(g, ctx.tema, E);
          // a chuva lá fora (na vitrine) ou em tudo (lugar aberto)
          g.save(); g.beginPath(); if (ext) g.rect(0, 10, W, 90); else g.rect(14, 20, 56, 40); g.clip(); g.fillStyle = 'rgba(40,60,90,.25)'; g.fillRect(0, 10, W, 90);
          for (let i = 0; i < (ext ? 60 : 18); i++) { const x = (i * 37 + ctx.tt * 30) % W, y = 10 + ((i * 53 + ctx.tt * 140) % 90); R(g, x, y, 1, 4, 'rgba(200,225,250,.7)'); }
          g.restore();
          // as goteiras: a mancha no teto, a gota caindo e o balde
          for (const gt of got) {
            if (!gt.ativa) continue; R(g, gt.x - 6, 10, 12, 3, 'rgba(60,70,90,.55)'); R(g, gt.x - 3, 13, 6, 1, 'rgba(60,70,90,.4)');
            const yg = 14 + gt.fio * 92; R(g, gt.x, yg, 1, 3, '#9ad0ec'); R(g, gt.x, yg + 1, 1, 1, '#f4f4f0');
            if (gt.balde) { const b = gt.balde, x = gt.x - 5; R(g, x, 104, 10, 9, '#2a64b8'); R(g, x + 1, 105, 8, 1, '#5a8ad8'); R(g, x + 1, 112 - Math.round(b.v * 7), 8, Math.round(b.v * 7), '#5ab0e8'); R(g, x - 1, 103, 12, 1, '#1a4a88'); if (b.v >= 1 && Math.floor(ctx.tt * 4) % 2) { R(g, x - 2, 112, 2, 1, '#9ad0ec'); R(g, x + 10, 112, 2, 1, '#9ad0ec'); texto(g, '!', gt.x - 1, 94, '#ff5a4a'); } }
          }
          // as poças (azul) e a lama (marrom); a que derruba brilha
          for (const pc of pocas) {
            if (pc.v <= 0.02) continue; const r = Math.round(6 + pc.v * 8), y = Math.round(pc.y);
            if (pc.lama) { g.globalAlpha = 0.3 + pc.v * 0.9; R(g, pc.x - r * 0.6, y - 1, r * 1.2, 3, '#5a4a2a'); R(g, pc.x - r * 0.4, y - 2, r * 0.5, 1, '#4a3a1a'); g.globalAlpha = 1; continue; }
            g.fillStyle = escorrega(pc) ? 'rgba(70,150,215,.8)' : 'rgba(90,176,232,.6)'; g.fillRect(pc.x - r, y - 2, r * 2, 5); g.fillRect(pc.x - r + 2, y - 3, r * 2 - 4, 7);
            R(g, pc.x - r + 3, y - 2, Math.max(2, r - 3), 1, 'rgba(230,245,255,.85)');
            if (escorrega(pc) && Math.floor(ctx.tt * 5 + pc.x) % 4 === 0) R(g, pc.x + r - 4, y - 3, 1, 1, '#ffffff');
          }
          // a gente (de trás para a frente)
          const L = clientes.concat([eu]).sort((a, b) => a.y - b.y);
          for (const a of L) { boneco(g, a); if (a.aviso && Math.floor(ctx.tt * 6) % 2) texto(g, '!', a.x - 1, a.y - 32, '#ff5a4a', 1, null, '#14202e'); }
          if (alvo && alvo.k === 'balde') R(g, eu.x - 4, eu.y - 30, 8, 6, '#2a64b8');
          // o cursor do teclado
          if (ctx.teclado) { const A = alvos(), a = A[sel % Math.max(1, A.length)]; if (a) cursor(g, a.x - 12, (a.k === 'poca' ? a.o.y : 108) - 6, 24, 12, ctx.tt); }
          texto(g, baldes + '', 6, 14, '#f4f4f0', 1, null, '#14202e'); R(g, 11, 14, 5, 5, '#2a64b8');
        },
        fim() { ctx.sujo = pocas.filter((pc) => (pc.lama ? pc.v > 0.3 : pc.v > 0.5)).length; },
        q() { const base = clamp(ctx.pts / ctx.meta, 0, 1) * (1 - 0.06 * ctx.erros); return base - Math.min(0.15, (ctx.sujo || 0) * 0.03); },
        resumo() { return t(TX.rsFaxina, limpas, tombos, ctx.sujo || 0); },
        bot(dt) {
          tBot -= dt; if (tBot > 0 || alvo) return; tBot = rnd(0.25, 0.45);
          const perigo = pocas.filter((pc) => escorrega(pc) || (!pc.lama && pc.v > 0.38)).sort((a, b) => b.v - a.v)[0];
          if (perigo) { ir({ k: 'poca', o: perigo, x: perigo.x, y: perigo.y }); return; }
          const cheio = got.find((g2) => g2.balde && g2.balde.v > 0.75); if (cheio) { ir({ k: 'balde', o: cheio, x: cheio.x }); return; }
          if (baldes > 0 && got.some((g2) => g2.ativa && !g2.balde)) { colocarBalde(); return; }
          const m = pocas.filter((pc) => pc.v > 0.2).sort((a, b) => b.v - a.v)[0]; if (m) ir({ k: 'poca', o: m, x: m.x, y: m.y });
        },
      };
    };

    // ================================================================ PANFLETAGEM: andar até quem tem "?"; quem não tem não quer; o promotor do concorrente rouba
    ENG.panfleto = (ctx) => {
      const Tm = ctx.Tm, eu = { x: 120, y: 116, dir: 1, cor: ctx.cor || coresGente({ cam: Tm.acento || '#f2c230' }), fase: 0, ferr: 'panfleto', braco: 'frente', bone: Tm.acento || '#f2c230' };
      const riv = { x: -20, y: 116, dir: 1, cor: coresGente({ cam: '#7a4fb0', cal: '#2a2a2e' }), fase: 0, ferr: 'panfleto', braco: 'frente', ativo: false, alvo: null, bone: '#7a4fb0' };
      const pass = []; let prox = 0.4, vaiX = null, alvo = null, mov = 0, certos = 0, roubados = 0, perdidos = 0, tBot = 0, entrega = 0;
      const ALC = 13, VEL = 72;
      function novo() {
        const ida = Math.random() < 0.5, r = Math.random(), vip = ctx.mod.vip && r < 0.08, quer = vip || r < 0.42;
        pass.push({ x: ida ? -10 : W + 10, y: ida ? 104 : 128, dir: ida ? 1 : -1, cor: coresGente(), fase: rnd(0, 6), vel: rnd(22, 36) * (1 + ctx.dif * 0.25), quer, vip, deu: 0, cel: !quer && Math.random() < 0.5 });
      }
      function dar(c) {
        if (!c || c.deu) return; entrega = 0.3; eu.dir = c.x > eu.x ? 1 : -1;
        if (c.quer) { c.deu = 1; c.humor = 'feliz'; c.ferr = 'panfleto'; c.braco = 'frente'; certos += c.vip ? 2 : 1; ctx.ponto(c.vip ? 2 : 1, c.x, c.y - 30); }
        else { c.deu = 3; c.humor = 'triste'; ctx.erro(c.x, c.y - 30, 'mPanfleto'); }
        alvo = null;
      }
      const alcanca = (c) => Math.abs(c.x - eu.x) < ALC;
      function toqueEm(p) {
        const c = pass.filter((q) => !q.deu && Math.abs(q.x - p.x) < 12 && p.y > q.y - 30 && p.y < q.y + 6).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
        if (c) { if (alcanca(c)) dar(c); else { alvo = c; vaiX = null; } } else { alvo = null; vaiX = clamp(p.x, 8, W - 8); }
      }
      function darPerto() { const c = pass.filter((q) => !q.deu && alcanca(q)).sort((a, b) => Math.abs(a.x - eu.x) - Math.abs(b.x - eu.x))[0]; if (c) dar(c); }
      return {
        tit: 'mgPanfleto', ins: 'inPanfleto', kb: 'kPanfleto', tempo: 45, meta: 12 + Math.round(ctx.dif * 3),
        toque: toqueEm,
        tecla(k, b) { if (k === 'ArrowLeft') { mov = b ? -1 : mov === -1 ? 0 : mov; alvo = null; vaiX = null; return true; } if (k === 'ArrowRight') { mov = b ? 1 : mov === 1 ? 0 : mov; alvo = null; vaiX = null; return true; } if (b && (k === ' ' || k === 'Enter')) { darPerto(); return true; } return false; },
        pad(nv, so, pad) { mov = pad[14] ? -1 : pad[15] ? 1 : 0; if (mov) { alvo = null; vaiX = null; } if (nv(0)) darPerto(); },
        passo(dt) {
          prox -= dt * ctx.mod.fluxo; if (prox <= 0) { novo(); prox = rnd(0.7, 1.15) * (1 - ctx.dif * 0.15); }
          for (let i = pass.length - 1; i >= 0; i--) { const c = pass[i]; c.x += c.dir * c.vel * dt; c.anda = true; c.fase += dt * 12; if (c.x < -16 || c.x > W + 16) { if (c.quer && !c.deu) perdidos++; pass.splice(i, 1); } }
          // eu ando: para o alvo (antecipando o passo dele), para onde tocou ou pelas setas
          let ax = null; if (alvo) { if (alvo.deu || alvo.x < -10 || alvo.x > W + 10) alvo = null; else { ax = alvo.x + alvo.dir * alvo.vel * 0.25; if (alcanca(alvo)) { dar(alvo); ax = null; } } }
          if (ax == null && vaiX != null) { ax = vaiX; if (Math.abs(vaiX - eu.x) < 1) vaiX = null; }
          if (mov) ax = eu.x + mov * 40;
          if (ax != null) { const d = ax - eu.x, st = Math.sign(d) * Math.min(Math.abs(d), VEL * dt); eu.x = clamp(eu.x + st, 6, W - 6); eu.anda = Math.abs(st) > 0.05; if (Math.abs(d) > 0.5) eu.dir = Math.sign(d); eu.fase += dt * 14; } else eu.anda = false;
          entrega -= dt; eu.braco = entrega > 0 ? 'trab' : 'frente';
          // o promotor do concorrente entra aos 8 s e vai atrás de quem tem "?"
          if (ctx.t > 8 && !riv.ativo) { riv.ativo = true; riv.x = Math.random() < 0.5 ? -10 : W + 10; }
          if (riv.ativo) {
            if (!riv.alvo || riv.alvo.deu || riv.alvo.x < -10 || riv.alvo.x > W + 10) riv.alvo = pass.filter((q) => q.quer && !q.deu && q.x > 0 && q.x < W).sort((a, b) => Math.abs(a.x - riv.x) - Math.abs(b.x - riv.x))[0] || null;
            if (riv.alvo) { const d = riv.alvo.x - riv.x, st = Math.sign(d) * Math.min(Math.abs(d), (30 + ctx.dif * 12) * dt); riv.x += st; riv.dir = Math.sign(d) || riv.dir; riv.anda = true; riv.fase += dt * 12; if (Math.abs(d) < 8) { riv.alvo.deu = 2; riv.alvo.ferr = 'panfleto'; riv.alvo.braco = 'frente'; roubados++; ctx.flut('-', riv.alvo.x, riv.alvo.y - 30, '#c9a0e8'); bip(300, 200, 0.12, 0.04); riv.alvo = null; } }
            else riv.anda = false;
          }
        },
        desenha(g) {
          // a fachada do ponto: a parede, o toldo listrado, a vitrine com os produtos e a porta
          R(g, 0, 10, W, 76, Tm.ext ? '#9aa6b4' : Tm.parede || '#e8e0d0'); for (let y = 14; y < 86; y += 8) R(g, 0, y, W, 1, 'rgba(0,0,0,.06)');
          for (let x = 0; x < W; x += 12) { R(g, x, 18, 6, 10, Tm.acento || '#c8202e'); R(g, x + 6, 18, 6, 10, '#f4f4f0'); R(g, x, 28, 6, 2, tom(Tm.acento || '#c8202e', -0.3)); }
          R(g, 0, 16, W, 2, '#2a2a2e');
          for (const vx of [12, 132]) { R(g, vx, 36, 88, 40, '#2a2a2e'); R(g, vx + 2, 38, 84, 36, '#9ad0ec'); R(g, vx + 2, 64, 84, 10, '#c9ced4'); for (let i = 0; i < 6; i++) icone(g, (Tm.itens || ['iCafe'])[i % 3], vx + 6 + i * 13, 55, 1); R(g, vx + 2, 38, 30, 2, 'rgba(255,255,255,.5)'); }
          R(g, 104, 36, 24, 50, '#2a2a2e'); R(g, 106, 38, 20, 48, tom(Tm.acento || '#c8202e', -0.2)); R(g, 122, 60, 2, 3, '#f2c230');
          // a calçada
          R(g, 0, 86, W, 49, '#c9ced4'); for (let x = 0; x < W; x += 16) R(g, x, 86, 1, 49, '#b8bec6'); for (let y = 96; y < H; y += 12) R(g, 0, y, W, 1, '#b8bec6'); R(g, 0, 86, W, 2, '#9aa6b4');
          // a gente (de trás para a frente) e o "?" de quem quer saber
          const L = pass.concat([eu], riv.ativo ? [riv] : []).sort((a, b) => a.y - b.y);
          for (const a of L) {
            boneco(g, a);
            if (a.cel && !a.deu) R(g, a.x + (a.dir > 0 ? 3 : -5), a.y - 26, 2, 4, '#1c1c1f');
            if (a.quer && !a.deu) balao(g, a.x, a.y - 27, '?', a.vip ? '#f2c230' : '#f4f4f0');
            if (a.vip && !a.deu) estrela(g, a.x + 4, a.y - 41);
            if (a.deu === 2) R(g, a.x + (a.dir > 0 ? 4 : -7), a.y - 17, 4, 5, '#c9a0e8');
          }
          // o alcance (a faixa do chão onde dá para entregar)
          R(g, eu.x - ALC, eu.y + 2, ALC * 2, 1, 'rgba(242,194,48,.55)');
          if (alvo) { R(g, alvo.x - 1, alvo.y + 2, 3, 1, '#f2c230'); }
        },
        resumo() { return t(TX.rsPanfleto, certos, roubados, perdidos); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return; tBot = rnd(0.2, 0.35);
          if (alvo && !alvo.deu) return;
          const c = pass.filter((q) => q.quer && !q.deu && q.x > 4 && q.x < W - 4).sort((a, b) => Math.abs(a.x - eu.x) - Math.abs(b.x - eu.x))[0];
          if (c) { if (alcanca(c)) dar(c); else alvo = c; }
        },
      };
    };

    // ================================================================ BALCÃO (o de sempre): o pedido no balão, com paciência; troca de ideia na reclamação
    ENG.balcao = (ctx) => {
      const Tm = ctx.Tm, ext = !!Tm.ext, itens = Tm.itens, E = { tt: 0, luz: 1 }, balX = ext ? 168 : 128, yF = 112;
      const eu = { x: ext ? 196 : 158, y: ext ? 104 : 95, dir: -1, cor: ctx.cor || coresGente({ cam: Tm.acento || '#2a64b8' }), avental: ext ? null : '#f4f4f0', fase: 0 };
      const fila = [], saindo = []; let prox = 0.2, servidos = 0, foram = 0, tBot = 0, entrega = 0;
      function chegar() {
        if (fila.length >= 5) return; const dois = ctx.t > 8 && Math.random() < 0.35 + ctx.dif * 0.25, vip = ctx.mod.vip && Math.random() < 0.25;
        const quer = [ri(0, 2)]; if (dois) quer.push(ri(0, 2));
        fila.push({ x: -12, y: yF + (fila.length % 2) * 4, dir: 1, cor: coresGente(), fase: 0, quer, vip, pac: 1, pacT: rnd(8, 10) * ctx.mod.pac * (1 - ctx.dif * 0.2) + (dois ? 3 : 0), troca: (ctx.mod.pac < 1 || ctx.dif > 0.5) && Math.random() < 0.3, tFrente: 0 });
      }
      function servir(i) {
        const c = fila[0]; if (!c || c.x < balX - 2) return; entrega = 0.25; eu.braco = 'frente';
        const k = c.quer.indexOf(i);
        if (k >= 0) { c.quer.splice(k, 1); somToc(); if (!c.quer.length) { servidos++; c.humor = 'feliz'; ctx.ponto(c.vip ? 2 : 1, c.x, c.y - 40); fila.shift(); saindo.push(c); } }
        else { c.pac = Math.max(0, c.pac - 0.25); c.humor = 'triste'; ctx.erro(c.x, c.y - 40, 'mItem'); }
      }
      const BT = itens.map((k, i) => ({ ico: k, rot: k, larg: 64, fn: () => servir(i) }));
      return {
        tit: 'mgBalcao', ins: 'inBalcao', kb: 'kItens', tempo: 50, meta: 13 + Math.round(ctx.dif * 3),
        botoes: BT,
        tecla(k, b) { if (!b) return false; const i = { 1: 0, 2: 1, 3: 2, j: 0, k: 1, l: 2, J: 0, K: 1, L: 2 }[k]; if (i != null) { servir(i); return true; } return false; },
        pad(nv) { if (nv(2)) servir(0); if (nv(0)) servir(1); if (nv(1)) servir(2); },
        passo(dt) {
          prox -= dt * ctx.mod.fluxo; if (prox <= 0) { chegar(); prox = rnd(2.4, 3.6) * (1 - ctx.dif * 0.2); }
          fila.forEach((c, i) => {
            const ax = balX - i * 18; if (c.x < ax - 1) { c.x = Math.min(ax, c.x + 60 * dt); c.anda = true; c.fase += dt * 14; } else c.anda = false;
            if (c.x >= ax - 1) {
              c.pac -= dt / c.pacT * (i === 0 ? 1 : 0.35);
              if (i === 0) { c.tFrente += dt; if (c.troca && c.tFrente > 1.3 && c.quer.length) { c.troca = false; c.quer[0] = (c.quer[0] + 1 + ri(0, 1)) % 3; c.mudou = 0.8; bip(900, 600, 0.12, 0.04); } }
            }
            if (c.mudou > 0) c.mudou -= dt;
          });
          for (let i = fila.length - 1; i >= 0; i--) { const c = fila[i]; if (c.pac <= 0) { fila.splice(i, 1); c.humor = 'triste'; saindo.push(c); foram++; ctx.erro(c.x, c.y - 30, 'mPaciencia'); } }
          for (let i = saindo.length - 1; i >= 0; i--) { const c = saindo[i]; c.dir = -1; c.x -= 70 * dt; c.anda = true; c.fase += dt * 14; if (c.x < -14) saindo.splice(i, 1); }
          entrega -= dt; if (entrega <= 0) eu.braco = 'baixo';
        },
        desenha(g) {
          const L = fila.concat(saindo, [eu]).sort((a, b) => a.y - b.y);
          E.tt = ctx.tt; E.atras = ext ? null : () => { for (const a of L) if (a.y < 100) boneco(g, a); }; cenario(g, ctx.tema, E);
          for (const a of L) if (ext || a.y >= 100) boneco(g, a);
          // o balão do primeiro: os itens que faltam, a paciência embaixo, a estrela do VIP; os outros mostram a paciência quando acaba
          fila.forEach((c, i) => {
            if (c.x < balX - (i * 18) - 1) return;
            if (i === 0) {
              const n = c.quer.length, w = 6 + n * 18, x = Math.round(c.x - w / 2), y = c.y - 50;
              R(g, x - 1, y - 1, w + 2, 24, '#14202e'); R(g, x, y, w, 22, c.mudou > 0 && Math.floor(ctx.tt * 8) % 2 ? '#ffe9a8' : '#f4f4f0'); R(g, c.x - 2, y + 22, 4, 2, '#14202e');
              c.quer.forEach((k, j) => icone(g, itens[k], x + 4 + j * 18, y + 2, 2));
              barra(g, x + 2, y + 19, w - 4, 2, c.pac, corPrazo(c.pac), '#c9ced4');
              if (c.vip) estrela(g, x + w - 3, y - 4);
            } else if (c.pac < 0.4) barra(g, c.x - 5, c.y - 30, 10, 2, c.pac, corPrazo(c.pac));
          });
        },
        resumo() { return t(TX.rsBalcao, servidos, foram); },
        bot(dt) { tBot -= dt; if (tBot > 0) return; const c = fila[0]; if (c && c.x >= balX - 2 && c.quer.length && !(c.mudou > 0)) { servir(c.quer[0]); tBot = rnd(0.35, 0.55); } },
      };
    };

    // ================================================================ CHAPA (lanchonete): pôr, virar e tirar cada hambúrguer no ponto; os pedidos no trilho
    ENG.chapa = (ctx) => {
      const N = 4, SX = [], sl = [];
      for (let i = 0; i < N; i++) { SX.push(44 + i * 50); sl.push({ f: 0, c: 0, c1: 0, vira: 0 }); }
      const BOM0 = 3.2, BOM1 = 5.6, QUEIMA = 7.4, YS = 74, vel = 1 + ctx.dif * 0.2;
      const PED = pedidos(ctx, { intervalo: [4.6, 6.6], qtd: [1, 3], prazo: [20, 26], porItem: 3, max: 4, motivo: 'mAtraso' });
      let sel = 0, feitos = 0, queimados = 0, crus = 0, tBot = 0;
      function agir(i) {
        const s = sl[i]; if (!s) return;
        if (s.f === 0) { s.f = 1; s.c = 0; s.c1 = 0; somToc(); faisca(ctx.PT, SX[i], YS - 4, '#f4f4f0', 4, 20); }
        else if (s.f === 1) { s.c1 = s.c; s.c = 0; s.f = 2; s.vira = 0.3; somToc(); faisca(ctx.PT, SX[i], YS - 6, '#f2c230', 3, 24); }
        else { const c2 = s.c; s.f = 0;
          if (s.c1 < BOM0 || c2 < BOM0) { crus++; ctx.erro(SX[i], YS - 16, 'mCru'); }
          else { feitos++; if (!PED.entregar(SX[i], YS - 16)) ctx.flut('0', SX[i], YS - 16, '#c9ced4'); } }
      }
      function mini(g, x, y, tipo, ok) { R(g, x, y, 6, 2, ok ? '#8fe04a' : '#d8a040'); R(g, x, y + 2, 6, 1, ok ? '#4f9a3f' : '#6a3a1a'); R(g, x, y + 3, 6, 2, ok ? '#8fe04a' : '#d8a040'); }
      function corCarne(c) { return c < 1 ? '#d85a5a' : c < BOM0 ? '#b8604a' : c < BOM1 ? '#7a4224' : c < QUEIMA - 0.8 ? '#4a2a14' : '#1c120a'; }
      return {
        tit: 'mgChapa', ins: 'inChapa', kb: 'kSlots', tempo: 55, meta: 13 + Math.round(ctx.dif * 3),
        toque(p) { if (p.y < 50 || p.y > 104) return; for (let i = 0; i < N; i++) if (Math.abs(p.x - SX[i]) < 24) { sel = i; agir(i); return; } },
        tecla(k, b) { if (!b) return false; const n = { 1: 0, 2: 1, 3: 2, 4: 3 }[k]; if (n != null) { sel = n; agir(n); return true; } if (k === 'ArrowLeft') { sel = (sel + N - 1) % N; return true; } if (k === 'ArrowRight') { sel = (sel + 1) % N; return true; } if (k === ' ' || k === 'Enter') { agir(sel); return true; } return false; },
        pad(nv) { if (nv(14)) sel = (sel + N - 1) % N; if (nv(15)) sel = (sel + 1) % N; if (nv(0)) agir(sel); },
        passo(dt) {
          PED.passo(dt);
          sl.forEach((s, i) => { s.vira = Math.max(0, s.vira - dt); if (!s.f) return; s.c += dt * vel; if (s.c > BOM1 && Math.random() < 0.25) ctx.PT.push({ x: SX[i] + rnd(-6, 6), y: YS - 4, vx: rnd(-3, 3), vy: -18, c: s.c > QUEIMA - 0.8 ? '#3a3a3a' : 'rgba(220,220,220,.7)', v: 0.8, s: 2, gr: 0 }); if (s.c >= QUEIMA) { s.f = 0; queimados++; faisca(ctx.PT, SX[i], YS - 4, '#e8742a', 12, 50); ctx.erro(SX[i], YS - 16, 'mQueimou'); } });
        },
        desenha(g) {
          // a cozinha: azulejo, a coifa, o trilho dos pedidos
          azulejo(g, 10, 104, '#f4f0e8', '#e6e0d4', 10); R(g, 0, 10, W, 22, '#9aa6b4'); R(g, 0, 30, W, 3, '#5a6470'); for (let x = 6; x < W; x += 14) R(g, x, 13, 8, 2, '#7a8694');
          PED.desenha(g, 6, 34, 34, mini);
          // a chapa: o aço, as bocas, o brilho do calor
          R(g, 8, 56, 224, 44, '#2a2a2e'); R(g, 10, 58, 220, 38, '#4a4e54'); R(g, 10, 58, 220, 2, '#7a8694');
          for (let x = 14; x < 228; x += 9) R(g, x, 60 + ((x * 7 + Math.floor(ctx.tt * 6)) % 30), 3, 1, 'rgba(255,180,120,.18)');
          for (let i = 0; i < N; i++) {
            const x = SX[i], s = sl[i]; R(g, x - 20, 62, 40, 30, '#3a3e44'); R(g, x - 20, 62, 40, 1, '#5a6470');
            if (s.f) {
              const topo = s.f === 1 ? (s.c < 2 ? '#d85a5a' : '#c86a5a') : corCarne(s.c1), borda = corCarne(s.c), j = s.vira > 0 ? -Math.round(Math.sin(s.vira / 0.3 * Math.PI) * 8) : 0;
              R(g, x - 12, YS - 5 + j, 24, 10, borda); R(g, x - 10, YS - 4 + j, 20, 8, topo); R(g, x - 8, YS - 3 + j, 4, 1, 'rgba(255,255,255,.25)'); R(g, x + 2, YS + 1 + j, 5, 1, 'rgba(0,0,0,.2)');
              if (s.f === 2) R(g, x - 10, YS - 1 + j, 20, 1, 'rgba(40,20,10,.35)');
              barraZonas(g, x - 16, 88, 32, 3, [[BOM0 / QUEIMA, '#5a6470'], [BOM1 / QUEIMA, '#4f9a3f'], [1, '#e8742a']], s.c / QUEIMA);
              R(g, x - 18, 66, 4, 4, s.f === 1 ? '#f4f4f0' : '#f2c230'); texto(g, s.f === 1 ? '1' : '2', x - 17, 66, '#14202e');
            }
            if (ctx.teclado && sel === i) cursor(g, x - 22, 60, 44, 34, ctx.tt);
          }
          // o painel com os 4 botões de fogo (aceso) e o balcão com os pães
          R(g, 8, 100, 224, 8, '#1c1c1f'); for (let i = 0; i < N; i++) { R(g, SX[i] - 3, 102, 6, 4, '#5a6470'); R(g, SX[i] - 1, 103, 2, 2, '#e8742a'); texto(g, i + 1, SX[i] + 6, 101, '#9aa6b4'); }
          R(g, 0, 108, W, 27, '#c8402a'); R(g, 0, 108, W, 2, '#ececE4'); for (let i = 0; i < 6; i++) { R(g, 12 + i * 9, 116, 8, 4, '#d8a040'); R(g, 12 + i * 9, 116, 8, 1, '#f2c870'); }
          for (let i = 0; i < Math.min(feitos, 18); i++) mini(g, 80 + (i % 9) * 8, 114 + Math.floor(i / 9) * 7, 0, false);
        },
        resumo() { return t(TX.rsChapa, feitos, queimados, crus); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return;
          for (let i = 0; i < N; i++) { const s = sl[i]; if (s.f && s.c >= 3.8 + rnd(0, 0.6)) { agir(i); tBot = rnd(0.3, 0.45); return; } }
          const cozinhando = sl.filter((s) => s.f).length; if (cozinhando < PED.pendente()) { const i = sl.findIndex((s) => !s.f); if (i >= 0) { agir(i); tBot = rnd(0.3, 0.45); } }
        },
      };
    };

    // ================================================================ FORNO (pizzaria): as três bocas (perto do fogo assa mais rápido) e a lenha
    ENG.forno = (ctx) => {
      const PX = [94, 124, 154], PF = [1.35, 1, 0.75], pz = PX.map(() => ({ on: false, b: 0 }));
      const BOM0 = 5, BOM1 = 7.2, QUEIMA = 8.6;
      const PED = pedidos(ctx, { intervalo: [5, 7.5], qtd: [1, 2], prazo: [26, 32], porItem: 4, max: 4, motivo: 'mAtraso', yErro: 104 });
      let fogo = 0.6, lenhaT = 0, sel = 0, feitas = 0, queimadas = 0, cruas = 0, tBot = 0, lenhaAnim = 0;
      function lenha() { if (lenhaT > 0) return; lenhaT = 0.6; lenhaAnim = 0.5; fogo = Math.min(1.15, fogo + 0.22); bip(160, 90, 0.2, 0.05, 'triangle'); faisca(ctx.PT, 78, 70, '#f2c230', 8, 40); }
      function agir(i) {
        const p = pz[i]; if (!p) return;
        if (!p.on) { p.on = true; p.b = 0; somToc(); }
        else { p.on = false; if (p.b < BOM0) { cruas++; ctx.erro(PX[i], 40, 'mCrua'); } else { feitas++; if (!PED.entregar(PX[i], 40)) ctx.flut('0', PX[i], 40, '#c9ced4'); } }
      }
      const mult = () => (fogo < 0.2 ? 0.25 : 0.4 + fogo * 0.9);
      function mini(g, x, y, tipo, ok) { R(g, x, y, 6, 5, ok ? '#4f9a3f' : '#d8a040'); R(g, x + 1, y + 1, 4, 3, ok ? '#8fe04a' : '#c8202e'); }
      return {
        tit: 'mgForno', ins: 'inForno', kb: 'kForno', tempo: 55, meta: 11 + Math.round(ctx.dif * 2),
        botoes: [{ txt: 'bLenha', larg: 110, fn: () => lenha() }],
        toque(p) { if (p.y > 40 && p.y < 96) { for (let i = 0; i < 3; i++) if (Math.abs(p.x - PX[i]) < 14) { sel = i; agir(i); return; } if (p.x < 86) lenha(); } },
        tecla(k, b) { if (!b) return false; const n = { 1: 0, 2: 1, 3: 2 }[k]; if (n != null) { sel = n; agir(n); return true; } if (k === '4' || k === 'l' || k === 'L') { lenha(); return true; } if (k === 'ArrowLeft') { sel = (sel + 2) % 3; return true; } if (k === 'ArrowRight') { sel = (sel + 1) % 3; return true; } if (k === ' ' || k === 'Enter') { agir(sel); return true; } return false; },
        pad(nv) { if (nv(14)) sel = (sel + 2) % 3; if (nv(15)) sel = (sel + 1) % 3; if (nv(0)) agir(sel); if (nv(2)) lenha(); },
        passo(dt) {
          PED.passo(dt); lenhaT -= dt; lenhaAnim -= dt;
          fogo = Math.max(0, fogo - (0.05 + ctx.dif * 0.015) * dt);
          const m = mult() * (fogo > 0.95 ? 1.3 : 1);
          pz.forEach((p, i) => { if (!p.on) return; p.b += dt * m * PF[i]; if (p.b > BOM1 && Math.random() < 0.2) ctx.PT.push({ x: PX[i] + rnd(-6, 6), y: 64, vx: rnd(-2, 2), vy: -16, c: p.b > QUEIMA - 0.6 ? '#2a2a2a' : 'rgba(200,200,200,.6)', v: 0.9, s: 2, gr: 0 }); if (p.b >= QUEIMA) { p.on = false; queimadas++; ctx.erro(PX[i], 40, 'mQueimouP'); } });
        },
        desenha(g) {
          // a parede, o forno de tijolo (cúpula) e a boca escura com o fogo do lado esquerdo
          azulejo(g, 10, 100, '#f0dcc0', '#e6d0b0', 12); R(g, 0, 24, W, 3, '#2a7a3a');
          R(g, 30, 30, 180, 70, '#8e4826'); for (let y = 30, j = 0; y < 100; y += 6, j++) { R(g, 30, y, 180, 1, '#6a3418'); for (let x = 30 + (j & 1) * 6; x < 210; x += 12) R(g, x, y, 1, 6, '#6a3418'); }
          R(g, 40, 24, 160, 8, '#a0522d'); R(g, 54, 18, 132, 8, '#a0522d'); R(g, 74, 14, 92, 6, '#a0522d'); R(g, 112, 4, 16, 12, '#5a5a5a');
          R(g, 64, 48, 112, 46, '#1c0c06'); R(g, 70, 44, 100, 4, '#1c0c06'); R(g, 64, 48, 112, 2, '#3a1a0c');
          const fl = clamp(fogo, 0, 1.15);
          for (let k = 0; k < 6; k++) { const h = Math.round((6 + fl * 18) * (0.6 + 0.4 * Math.sin(ctx.tt * 9 + k * 1.7))), x = 68 + k * 3; R(g, x, 90 - h, 3, h, k % 2 ? '#e8742a' : '#f2c230'); R(g, x + 1, 90 - Math.round(h * 0.5), 1, Math.round(h * 0.5), '#fff2b0'); }
          for (let k = 0; k < 3; k++) R(g, 66 + k * 6, 88, 7, 3, '#5a3418');
          g.fillStyle = 'rgba(255,140,40,' + (0.05 + fl * 0.12).toFixed(2) + ')'; g.fillRect(64, 48, 112, 46);
          R(g, 60, 92, 120, 4, '#9a9690');
          // as pizzas: a borda muda de cor com o ponto; a barrinha mostra o verde
          pz.forEach((p, i) => {
            const x = PX[i];
            if (p.on) { const b = p.b, borda = b < 2 ? '#e8d8a8' : b < BOM0 ? '#e0b870' : b < BOM1 ? '#c8842a' : b < QUEIMA - 0.6 ? '#7a4a1a' : '#2a1a10'; R(g, x - 11, 84, 22, 7, borda); R(g, x - 9, 85, 18, 5, b < QUEIMA - 0.6 ? '#c8202e' : '#3a1a10'); R(g, x - 7, 86, 3, 2, '#f8e8a0'); R(g, x + 1, 85, 3, 2, '#f8e8a0'); R(g, x - 2, 88, 3, 1, '#f8e8a0'); R(g, x + 5, 87, 2, 2, '#4f9a3f');
              barraZonas(g, x - 12, 52, 24, 3, [[BOM0 / QUEIMA, '#5a6470'], [BOM1 / QUEIMA, '#4f9a3f'], [1, '#e8742a']], b / QUEIMA); }
            texto(g, i + 1, x - 1, 58, '#5a3418');
            if (ctx.teclado && sel === i) cursor(g, x - 14, 50, 28, 44, ctx.tt);
          });
          // a lenha entrando e o termômetro do fogo (o verde é o bom)
          if (lenhaAnim > 0) R(g, 40 + Math.round((0.5 - lenhaAnim) * 60), 80, 12, 4, '#8a5a2a');
          R(g, 8, 30, 8, 66, '#0c1420'); R(g, 9, 30 + 64 - Math.round(0.85 * 64), 6, Math.round(0.4 * 64), '#2a5a2a');
          const hf = Math.round(clamp(fogo, 0, 1) * 64); R(g, 10, 95 - hf, 4, hf, fogo > 0.95 ? '#ff5a4a' : fogo < 0.3 ? '#9aa6b4' : '#e8742a'); R(g, 8, 28, 8, 2, '#5a3418');
          // o balcão de baixo com os pedidos
          R(g, 0, 100, W, 35, '#6a2a1a'); R(g, 0, 100, W, 3, '#e8d8b8');
          PED.desenha(g, 30, 108, 34, mini);
          for (let i = 0; i < Math.min(feitas, 10); i++) mini(g, 200 + (i % 5) * 7, 108 + Math.floor(i / 5) * 7, 0, false);
        },
        resumo() { return t(TX.rsForno, feitas, queimadas, cruas); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return;
          if (fogo < 0.5 && lenhaT <= 0) { lenha(); tBot = 0.3; return; }
          for (let i = 0; i < 3; i++) if (pz[i].on && pz[i].b >= 5.4 + rnd(0, 0.5)) { agir(i); tBot = rnd(0.3, 0.45); return; }
          const no = pz.filter((p) => p.on).length; if (no < PED.pendente()) { const i = pz.findIndex((p) => !p.on); if (i >= 0) { agir(i); tBot = rnd(0.3, 0.45); } }
        },
      };
    };

    // ================================================================ ENCHER (café da Lúcia e chope do bar): segurar para encher cada camada até a linha
    ENG.encher = (ctx) => {
      const bar = ctx.tema === 'bar';
      const CORL = { cafe: '#5a3218', leite: '#e8dcc8', espuma: '#fbf6ec', chope: '#e8a82a', escuro: '#4a2410', colar: '#fbf6e8', refri: '#7a1a12' };
      const RECS = bar ? [[['chope', 0.74], ['colar', 0.94]], [['escuro', 0.72], ['colar', 0.93]], [['refri', 0.86]]] : [[['cafe', 0.42]], [['cafe', 0.42], ['leite', 0.8]], [['cafe', 0.32], ['leite', 0.66], ['espuma', 0.9]]];
      const PED = pedidos(ctx, { intervalo: [4.4, 6.8], qtd: [1, 2], prazo: [16, 21], porItem: 6, max: 4, motivo: 'mAtraso', yErro: 104, tipo: () => ri(0, RECS.length - 1) });
      const tol = 0.06 - ctx.dif * 0.012, velB = 0.27 + ctx.dif * 0.07, INERCIA = 0.14;
      let camadas = [], lvl = 0, cam = 0, segura = false, inercia = 0, feitos = 0, derrubou = 0, flash = 0, tBot = 0, dono = null, toques = 0;
      const rec = () => (PED.L[0] ? RECS[PED.L[0].tipo] : null);
      const velDe = (k) => (k === 'espuma' || k === 'colar' ? velB * 0.65 : velB);
      function novoCopo() { camadas = []; lvl = 0; cam = 0; toques = 0; }
      function pousar(b) { segura = b; if (!b && rec()) inercia = INERCIA; }
      function checar() {
        const r = rec(); if (!r || cam >= r.length) return; const alvo = r[cam][1];
        if (lvl > alvo + tol) { derrubou++; for (let k = 0; k < 12; k++) ctx.PT.push({ x: 120 + rnd(-10, 10), y: 54, vx: rnd(-40, 40), vy: rnd(-30, 0), c: CORL[r[cam][0]], v: rnd(0.4, 0.8), s: 1, gr: 150 }); segura = false; inercia = 0; novoCopo(); ctx.erro(120, 46, 'mDerramou'); }
      }
      function fechaCamada() {
        const r = rec(); if (!r || cam >= r.length) return; const alvo = r[cam][1];
        if (Math.abs(lvl - alvo) <= tol) { cam++; toques = 0; bip(880, 1100, 0.07, 0.04); flash = 0.25; if (cam >= r.length) { feitos++; PED.entregar(120, 40, PED.L[0].tipo); novoCopo(); dono = PED.L[0] || null; } }
        else if (lvl < alvo - tol && ++toques >= 2) { novoCopo(); ctx.erro(120, 46, 'mFaltou'); }   // (só dá para completar uma vez: encher aos pinguinhos não vale)
      }
      function mini(g, x, y, tipo, ok) { const r = RECS[tipo]; R(g, x, y, 6, 6, ok ? '#8fe04a' : '#c9ced4'); let b = 0; for (const [k, v] of r) { const h = Math.max(1, Math.round((v - b) * 5)); R(g, x + 1, y + 6 - Math.round(v * 5) - 0, 4, h, CORL[k]); b = v; } }
      return {
        tit: bar ? 'mgChope' : 'mgCafe', ins: bar ? 'inChope' : 'inCafe', kb: 'kSegura', tempo: 50, meta: 10 + Math.round(ctx.dif * 2),
        botoes: [{ txt: bar ? 'bTirar' : 'bServir', pri: true, segurar: true, larg: 150, fn: (b) => pousar(b) }],
        toque(p) { if (p.y > 30) pousar(true); }, solta() { if (segura) pousar(false); },
        tecla(k, b) { if (k === ' ' || k === 'Enter') { pousar(b); return true; } return false; },
        pad(nv, so) { if (nv(0)) pousar(true); if (so(0)) pousar(false); },
        passo(dt) {
          PED.passo(dt); flash -= dt;
          if (PED.L[0] !== dono) { dono = PED.L[0] || null; novoCopo(); }
          const r = rec(); if (!r) { if (lvl > 0 && !segura) novoCopo(); return; }
          if (cam < r.length && (segura || inercia > 0)) {
            const k = r[cam][0]; lvl += velDe(k) * dt; if (!segura) { inercia -= dt; if (inercia <= 0) { inercia = 0; fechaCamada(); } }
            const top = camadas[camadas.length - 1]; if (!top || top.k !== k) camadas.push({ k, a: lvl - velDe(k) * dt, b: lvl }); else top.b = lvl;
            checar();
          }
        },
        desenha(g) {
          // a parede do balcão, a máquina (café: o grupo e o vaporizador; bar: a torre da chopeira) e o copo grande
          if (bar) { R(g, 0, 10, W, 94, '#2a3440'); for (let i = 0; i < 9; i++) { R(g, 10 + i * 26, 18, 8, 22, ['#4f9a3f', '#c8202e', '#f2c230', '#2a64b8'][i % 4]); R(g, 12 + i * 26, 14, 4, 4, '#9aa6b4'); } R(g, 0, 42, W, 3, '#f2c230'); }
          else { azulejo(g, 10, 104, '#ead6b4', '#e0c8a0', 12); R(g, 0, 40, W, 3, '#b07850'); R(g, 8, 16, 40, 20, '#1c1c1f'); R(g, 11, 19, 26, 1, '#f4f4f0'); R(g, 11, 23, 18, 1, '#f4f4f0'); R(g, 11, 27, 22, 1, '#f4f4f0'); }
          const r = rec();
          if (bar) { R(g, 108, 14, 24, 32, '#9aa6b4'); R(g, 110, 16, 20, 28, '#c9ced4'); R(g, 112, 46, 16, 4, '#5a6470'); R(g, 118, 50, 4, 4, '#7a8694'); const hl = segura ? 4 : 0; R(g, 117, 2 + hl, 6, 14, '#1c1c1f'); R(g, 116, 2 + hl, 8, 4, '#c8202e'); }
          else { R(g, 82, 14, 76, 40, '#9aa6b4'); R(g, 84, 16, 72, 4, '#d8dee6'); R(g, 86, 22, 30, 16, '#3a3e44'); R(g, 90, 26, 8, 8, '#f4f4f0'); R(g, 93, 27, 2, 4, '#c8202e'); R(g, 112, 38, 16, 8, '#5a6470'); R(g, 116, 46, 8, 4, '#3a3e44'); R(g, 140, 30, 3, 16, '#7a8694'); for (let k = 0; k < 3; k++) if (Math.floor(ctx.tt * 3 + k) % 3 === 0) R(g, 144 + k * 3, 24 - k * 3, 2, 2, 'rgba(255,255,255,.6)'); }
          // o copo: a xícara (café) ou a tulipa (bar), com as camadas e a linha da vez
          const x0 = 104, y1 = 100, alt = 44, w = 32, yDe = (v) => Math.round(y1 - v * alt);
          R(g, 96, y1, 48, 3, '#5a6470');
          g.fillStyle = bar ? 'rgba(220,240,255,.25)' : '#f4f4f0'; g.fillRect(x0, y1 - alt, w, alt);
          if (!bar) { R(g, x0 + w, y1 - 32, 6, 3, '#f4f4f0'); R(g, x0 + w + 4, y1 - 32, 3, 16, '#f4f4f0'); R(g, x0 + w, y1 - 19, 6, 3, '#f4f4f0'); }
          for (const c of camadas) { const ya = yDe(c.b), yb = yDe(c.a); R(g, x0 + 2, ya, w - 4, Math.max(1, yb - ya), CORL[c.k]); }
          R(g, x0, y1 - alt, 2, alt, bar ? 'rgba(255,255,255,.6)' : '#c9ced4'); R(g, x0 + w - 2, y1 - alt, 2, alt, bar ? 'rgba(255,255,255,.4)' : '#c9ced4'); R(g, x0, y1 - 2, w, 2, bar ? 'rgba(255,255,255,.5)' : '#c9ced4');
          if (r && cam < r.length) {
            const alvo = r[cam][1], ya = yDe(alvo + tol), yb = yDe(alvo - tol);
            g.fillStyle = 'rgba(143,224,74,.28)'; g.fillRect(x0 - 6, ya, w + 12, Math.max(1, yb - ya));
            for (let x = x0 - 8; x < x0 + w + 8; x += 4) R(g, x, yDe(alvo), 2, 1, '#4f9a3f'); R(g, x0 - 12, yDe(alvo) - 2, 3, 5, CORL[r[cam][0]]);
            for (let k = cam + 1; k < r.length; k++) for (let x = x0 - 4; x < x0 + w + 4; x += 6) R(g, x, yDe(r[k][1]), 2, 1, 'rgba(255,255,255,.45)');
          }
          if ((segura || inercia > 0) && r && cam < r.length) R(g, 119, 54, 2, Math.max(0, yDe(lvl) - 54), CORL[r[cam][0]]);
          if (flash > 0) R(g, x0 - 2, yDe(lvl) - 1, w + 4, 1, '#8fe04a');
          // a receita da vez (as camadas) e os pedidos no balcão
          if (r) { R(g, 170, 54, 40, 44, '#f4f0e0'); R(g, 170, 54, 40, 3, '#c9ced4'); r.forEach(([k], i) => { R(g, 174, 60 + i * 12, 8, 8, CORL[k]); R(g, 174, 60 + i * 12, 8, 1, 'rgba(0,0,0,.2)'); if (i < cam) texto(g, '+', 188, 62 + i * 12, '#4f9a3f'); else if (i === cam) R(g, 186, 63 + i * 12, 18, 2, '#14202e'); }); }
          R(g, 0, 104, W, 31, bar ? '#3a2414' : '#6a3f24'); R(g, 0, 104, W, 2, bar ? '#8a5a3a' : '#dcc4a2');
          PED.desenha(g, 8, 110, 34, mini);
        },
        resumo() { return t(TX.rsEncher, feitos, derrubou); },
        bot(dt) {
          tBot -= dt; const r = rec(); if (!r || cam >= r.length) { if (segura) pousar(false); return; }
          const alvo = r[cam][1], v = velDe(r[cam][0]);
          if (!segura && inercia <= 0 && tBot <= 0 && lvl < alvo - tol) { pousar(true); }
          else if (segura && lvl >= alvo - v * INERCIA - tol * 0.3) { pousar(false); tBot = rnd(0.25, 0.4); }
        },
      };
    };

    // ================================================================ (8.4.22) TRAÇO (o estúdio da Violeta): segurar para tatuar por cima do decalque
    //   a agulha anda sozinha pela linha enquanto segura; o cliente avisa ("!", 0,55 s) e se mexe (0,8 s): agulha na pele nessa hora borra.
    //   A tinta dura uns 3,4 s de traço seguido e volta quando solta. Aperto curtinho (menos de 0,18 s) três vezes seguidas conta erro: não é carimbo.
    ENG.traco = (ctx) => {
      const DES = [   // os decalques: cada um é uma lista de linhas (pontos de 0 a 60 na horizontal e 0 a 44 na vertical)
        [[[30, 40], [10, 20], [8, 10], [15, 4], [24, 6], [30, 14], [36, 6], [45, 4], [52, 10], [50, 20], [30, 40]]],                                       // coração
        [[[34, 2], [16, 24], [28, 24], [20, 42], [44, 18], [31, 18], [40, 2], [34, 2]]],                                                                   // raio
        [[[40, 4], [24, 6], [14, 16], [14, 28], [24, 39], [40, 41], [30, 33], [26, 23], [30, 12], [40, 4]], [[46, 14], [48, 19], [53, 20], [48, 22], [46, 27], [44, 22], [40, 20], [44, 19], [46, 14]]],   // lua e estrela
        [[[4, 10], [20, 14], [30, 22], [44, 6], [40, 22], [56, 18], [42, 30], [30, 34], [18, 42], [22, 30], [4, 10]]],                                     // andorinha
        [[[30, 8], [30, 40]], [[20, 14], [40, 14]], [[10, 28], [14, 36], [30, 41], [46, 36], [50, 28]], [[30, 8], [26, 5], [30, 1], [34, 5], [30, 8]]],    // âncora
        [[[8, 8], [14, 16], [22, 14], [30, 18], [38, 14], [46, 16], [52, 8], [54, 22], [46, 26], [40, 34], [34, 28], [30, 34], [26, 28], [20, 34], [14, 26], [6, 22], [8, 8]]],   // morcego
      ];
      const X0 = 78, Y0 = 34, VEL = 34 + ctx.dif * 8, TINTA = 3.4, PELE = ['#f2c8a0', '#d8a07a', '#a8704a', '#7a4a2a'];
      let ult = -1, trechos = [], iT = 0, pos = 0, pontos = [], tatu = 0, borr = 0, segura = false, tinta = 1, mexe = 0, aviso = 0, prox = 3, tSeg = 0, curtos = 0, pele = pick(PELE), tBot = 0, tremeu = 0, novo = 0.6, borroes = [], feitosPt = 0, totPt = 1, partes = 0;
      function linha(P) { const L = []; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(d)); for (let k = 0; k < n; k++) L.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); } L.push(P[P.length - 1]); return L; }
      function novoCliente() { let i; do i = ri(0, DES.length - 1); while (i === ult); ult = i; trechos = DES[i].map(linha); iT = 0; pos = 0; pontos = []; borroes = []; pele = pick(PELE); feitosPt = 0; partes = 0; totPt = trechos.reduce((s, l) => s + l.length, 0); novo = 0.7; prox = rnd(1.6, 2.8); aviso = 0; mexe = 0; }
      novoCliente();
      function erro(m) { borr++; segura = false; tremeu = 0.3; const q = agulha(); borroes.push([q[0], q[1]]); ctx.erro(X0 + q[0], Y0 + q[1] - 8, m); }
      const agulha = () => { const L = trechos[iT] || trechos[trechos.length - 1]; return L[Math.min(L.length - 1, Math.floor(pos))]; };
      function pousar(b) {
        if (b) { if (segura) return; segura = true; tSeg = 0; if (mexe > 0 && !novo) { erro('mBorrou'); } }
        else { if (segura && tSeg < 0.18) { if (++curtos >= 3) { curtos = 0; erro('mPressa'); } } else if (segura) curtos = 0; segura = false; }
      }
      return {
        tit: 'mgTraco', ins: 'inTraco', kb: 'kSegura', tempo: 50, meta: 16 + Math.round(ctx.dif * 3),
        botoes: [{ txt: 'bTatuar', pri: true, segurar: true, larg: 160, fn: (b) => pousar(b) }],
        toque(p) { if (p.y > 12) pousar(true); }, solta() { if (segura) pousar(false); },
        tecla(k, b) { if (k === ' ' || k === 'Enter') { pousar(b); return true; } return false; },
        pad(nv, so) { if (nv(0)) pousar(true); if (so(0)) pousar(false); },
        passo(dt) {
          if (novo > 0) { novo = Math.max(0, novo - dt); return; }
          tremeu -= dt;
          if (mexe > 0) { mexe -= dt; if (segura && mexe > 0) erro('mBorrou'); }
          else if (aviso > 0) { aviso -= dt; if (aviso <= 0) { aviso = 0; mexe = 0.8; prox = rnd(2.4, 4.2) * ctx.mod.pac * (1 - ctx.dif * 0.2); } }
          else { prox -= dt; if (prox <= 0) { aviso = 0.55; bip(880, 1200, 0.08, 0.05); } }
          if (!segura) { tinta = Math.min(1, tinta + dt * 1.5); return; }
          tSeg += dt; tinta -= dt / TINTA; if (tinta <= 0) { tinta = 0.25; erro('mSeco'); return; }
          const L = trechos[iT], a0 = Math.floor(pos); pos += VEL * dt; for (let k = a0; k <= Math.min(L.length - 1, Math.floor(pos)); k++) if (k > a0 || !k) { pontos.push(L[k]); feitosPt++; }
          if (Math.random() < 0.3) { const q = agulha(); ctx.PT.push({ x: X0 + q[0], y: Y0 + q[1], vx: rnd(-14, 14), vy: rnd(-18, -4), c: '#5a3a8a', v: 0.25, s: 1, gr: 60 }); }
          while (partes < 3 && feitosPt >= totPt * (partes + 1) / 3 - 1) { partes++; const q = agulha(); ctx.ponto(ctx.mod.vip && ult % 3 === 0 ? 2 : 1, X0 + q[0], Y0 + q[1] - 6); }
          if (pos >= L.length - 1) { iT++; pos = 0; if (iT >= trechos.length) { while (partes < 3) { partes++; ctx.ponto(1, X0 + 30, Y0 + 10); } tatu++; segura = false; curtos = 0; bip(990, 1480, 0.14, 0.05); novoCliente(); } }
        },
        desenha(g) {
          // a parede roxa com os desenhos, o braço do cliente (que treme), o decalque, o traço pronto, a mão de luva com a máquina e a tinta
          R(g, 0, 9, W, H - 9, '#3a3046'); for (let i = 0; i < 7; i++) { R(g, 6 + i * 34, 13, 18, 13, '#f4f0e0'); R(g, 11 + i * 34, 16, 8, 7, ['#7a4fb0', '#c8202e', '#2a64b8', '#1c1c1f'][i % 4]); } R(g, 0, 98, W, 37, '#1c1c1f'); R(g, 0, 98, W, 2, '#7a4fb0');
          const sx = novo > 0 ? Math.round(novo * 60) : mexe > 0 ? Math.round(Math.sin(ctx.tt * 40) * 2) : 0;
          R(g, 0 + sx, 30, W, 56, pele); R(g, sx, 30, W, 3, 'rgba(255,255,255,.18)'); R(g, sx, 82, W, 4, 'rgba(0,0,0,.2)'); R(g, 206 + sx, 28, 40, 60, '#f4f4f0'); R(g, 206 + sx, 28, 3, 60, '#c9ced4');
          for (const L of trechos) for (let k = 0; k < L.length; k += 2) R(g, X0 + L[k][0] + sx, Y0 + L[k][1], 1, 1, '#8a5ad0');
          for (const q of pontos) R(g, X0 + q[0] + sx, Y0 + q[1], 2, 2, '#1c1420');
          for (const q of borroes) { R(g, X0 + q[0] - 2 + sx, Y0 + q[1] - 1, 6, 4, 'rgba(60,30,90,.55)'); }
          const q = agulha(), ax = X0 + q[0] + sx, ay = Y0 + q[1], up = segura ? 0 : 5, tr = segura ? (Math.floor(ctx.tt * 30) % 2) : 0;
          R(g, ax, ay - 5 - up + tr, 1, 5, '#e8eef4'); R(g, ax - 1, ay - 10 - up, 4, 5, '#9aa6b4'); R(g, ax, ay - 18 - up, 8, 9, '#c79af2'); R(g, ax + 1, ay - 17 - up, 6, 2, '#e8d8ff'); R(g, ax + 5, ay - 14 - up, 16, 12, '#1c1c1f'); R(g, ax + 3, ay - 12 - up, 4, 3, '#2a2a2e'); R(g, ax + 3, ay - 8 - up, 4, 3, '#2a2a2e'); R(g, ax + 20, ay - 13 - up, 60, 10, '#1c1c1f'); R(g, ax + 20, ay - 13 - up, 60, 1, '#3a3a40');
          if (!segura && !novo) cursor(g, Math.round(ax) - 4, Math.round(ay) - 4, 9, 9, ctx.tt);
          // o cliente: o rosto no canto, com o "!" antes de se mexer
          R(g, 8, 104, 26, 26, '#2a2230'); R(g, 13, 110, 16, 16, pele); R(g, 13, 107, 16, 5, '#2a1a14'); const ap = aviso > 0 || mexe > 0; R(g, 16, 116, 3, ap ? 1 : 3, '#1c1c1f'); R(g, 23, 116, 3, ap ? 1 : 3, '#1c1c1f'); R(g, 18, 122, 7, ap ? 3 : 1, ap ? '#8a2a2a' : '#7a3a2a');
          if (aviso > 0) { R(g, 38, 104, 13, 15, Math.floor(ctx.tt * 10) % 2 ? '#f2c230' : '#ff5a4a'); texto(g, '!', 43, 107, '#1c1c1f', 2); } else if (mexe > 0) { R(g, 38, 104, 13, 15, '#c8202e'); texto(g, 'x', 41, 107, '#f4f4f0', 2); }
          // a tinta (o potinho) e as tatuagens prontas
          R(g, 64, 108, 14, 18, '#5a6470'); R(g, 66, 110, 10, 14, '#14101a'); R(g, 66, 110 + Math.round(14 * (1 - tinta)), 10, Math.round(14 * tinta), tinta < 0.28 ? '#ff5a4a' : '#7a4fb0'); barra(g, 84, 114, 70, 6, tinta, tinta < 0.28 ? '#ff5a4a' : '#c79af2', '#2a2230');
          for (let i = 0; i < Math.min(tatu, 8); i++) { R(g, 164 + (i % 4) * 16, 105 + Math.floor(i / 4) * 13, 12, 10, '#f4f0e0'); R(g, 167 + (i % 4) * 16, 108 + Math.floor(i / 4) * 13, 6, 4, '#7a4fb0'); }
        },
        resumo() { return t(TX.rsTraco, tatu, borr); },
        bot(dt) {
          tBot -= dt; if (novo > 0 || tBot > 0) return;
          if (segura) { if (aviso > 0 && aviso < 0.33 || mexe > 0 || tinta < 0.16) { pousar(false); tBot = rnd(0.12, 0.2); } }
          else if (!aviso && mexe <= 0 && tinta > 0.8 && prox > 0.25) pousar(true);
        },
      };
    };

    // ================================================================ CAIXA (mercadinho): passar cada produto no leitor (no vermelho) e dar o troco certo
    ENG.caixa = (ctx) => {
      const PROD = ['iFruta', 'iCaixa', 'iPao', 'iAgua', 'iRefri', 'iSuco', 'iBolo'], LX = 66, JAN = 8;
      let itens = [], vel = 34 + ctx.dif * 10, fase = 'passar', total = 0, nota = 0, opcoes = [], tTroco = 0, cliente = null, nCli = 0, lidos = 0, perdidos = 0, trocos = 0, laser = 0, tBot = 0, espera = 0.6;
      function novoCliente() {
        nCli++; const n = 3 + ri(0, 2) + (ctx.dif > 0.5 ? 1 : 0); itens = []; let x = 118;
        for (let i = 0; i < n; i++) { itens.push({ k: pick(PROD), x, preco: ri(1, 9), lido: false, perdeu: false }); x += rnd(26, 42) - ctx.dif * 4; }
        total = 0; fase = 'passar'; cliente = { x: 196, y: 66, dir: -1, cor: coresGente(), fase: 0, semSombra: true }; vel = 31 + ctx.dif * 9 + Math.min(10, nCli * 1.5);
        ctx.botoes([{ txt: 'bPassar', pri: true, larg: 140, fn: () => ler() }]);
      }
      function ler() {
        if (fase !== 'passar') return; laser = 0.15;
        const it = itens.find((i) => !i.lido && !i.perdeu && Math.abs(i.x - LX) <= JAN);
        if (it) { it.lido = true; lidos++; total += it.preco; ctx.ponto(1, LX, 60); bip(1700, 1700, 0.06, 0.04, 'sine'); }
        else ctx.erro(LX, 60, 'mLeitor');
      }
      function abrirTroco() {
        fase = 'troco'; const notas = [10, 20, 50, 100]; nota = notas.find((v) => v > total) || 100; if (Math.random() < 0.35) nota = notas[Math.min(3, notas.indexOf(nota) + 1)];
        const certo = nota - total, S = new Set([certo]); while (S.size < 3) { const d = pick([1, 2, 3, 5, 10]) * (Math.random() < 0.5 ? -1 : 1); if (certo + d > 0) S.add(certo + d); }
        opcoes = [...S].sort(() => Math.random() - 0.5); tTroco = (7 - ctx.dif * 1.5) * ctx.mod.pac;
        ctx.botoes(opcoes.map((v, i) => ({ cru: String(v), larg: 70, fn: () => troco(i) })));
      }
      function troco(i) {
        if (fase !== 'troco') return; const certo = nota - total;
        if (opcoes[i] === certo) { trocos++; ctx.ponto(2, 30, 40); try { K.api && K.api.somDinheiro && K.api.somDinheiro(); } catch (e) { /* nada */ } } else ctx.erro(30, 40, 'mTroco');
        fase = 'saindo'; espera = 0.8; ctx.botoes([{ txt: 'bPassar', pri: true, larg: 140, fn: () => ler() }]);
      }
      return {
        tit: 'mgCaixa', ins: 'inCaixa', kb: 'kCaixa', tempo: 55, meta: 38 + Math.round(ctx.dif * 6),
        botoes: [{ txt: 'bPassar', pri: true, larg: 140, fn: () => ler() }],
        toque(p) { if (fase === 'passar' && p.y > 56 && p.y < 100 && p.x < 200) ler(); },
        tecla(k, b) { if (!b) return false; if (fase === 'troco') { const i = { 1: 0, 2: 1, 3: 2, j: 0, k: 1, l: 2, J: 0, K: 1, L: 2 }[k]; if (i != null) { troco(i); return true; } return false; } if (k === ' ' || k === 'Enter') { ler(); return true; } return false; },
        pad(nv) { if (fase === 'troco') { if (nv(2)) troco(0); if (nv(0)) troco(1); if (nv(1)) troco(2); } else if (nv(0)) ler(); },
        passo(dt) {
          laser -= dt;
          if (!cliente || fase === 'saindo') { espera -= dt; if (cliente) { cliente.x += 40 * dt; cliente.anda = true; cliente.fase += dt * 12; } if (espera <= 0) novoCliente(); return; }
          if (fase === 'passar') {
            for (const it of itens) { if (it.lido) { it.x = Math.max(14 + itens.indexOf(it) * 3, it.x - vel * 1.4 * dt); continue; } it.x -= vel * dt; if (!it.perdeu && it.x < LX - JAN - 2) { it.perdeu = true; perdidos++; if (perdidos % 2 === 0) ctx.erro(LX - 14, 60, 'mPassou'); else { ctx.flut('-', LX - 14, 60, '#ff8a7a'); bip(300, 200, 0.12, 0.04); } } }
            if (itens.every((it) => it.lido || it.x < 20)) { if (itens.some((it) => it.lido)) abrirTroco(); else { fase = 'saindo'; espera = 0.6; } }
          } else if (fase === 'troco') { tTroco -= dt; if (tTroco <= 0) { ctx.erro(30, 40, 'mTrocoDemora'); fase = 'saindo'; espera = 0.6; ctx.botoes([{ txt: 'bPassar', pri: true, larg: 140, fn: () => ler() }]); } }
        },
        desenha(g) {
          // as prateleiras ao fundo, o cliente atrás do balcão
          R(g, 0, 10, W, 56, '#e8f0e0'); R(g, 0, 10, W, 3, '#4f9a3f');
          for (const sx of [86, 150, 206]) { R(g, sx, 16, 30, 44, '#c9ced4'); for (let j = 0; j < 4; j++) { R(g, sx, 24 + j * 10, 30, 1, '#9aa6b4'); for (let i = 0; i < 5; i++) R(g, sx + 2 + i * 6, 18 + j * 10, 4, 6, ['#c8202e', '#f2c230', '#2a64b8', '#4f9a3f', '#e8742a'][(i + j + sx) % 5]); } }
          if (cliente) boneco(g, cliente);
          // o balcão e a esteira (as listras andam), o leitor com o laser vermelho e a sacola
          R(g, 0, 64, W, 71, '#4f9a3f'); R(g, 0, 64, W, 3, '#f4f4ec');
          R(g, 76, 70, 164, 22, '#1c1c1f'); const off = Math.floor((ctx.t * vel) % 8); for (let x = 76 - off + 8; x < 240; x += 8) R(g, x, 70, 1, 22, '#2e2e32');
          R(g, LX - 10, 66, 20, 30, '#5a6470'); R(g, LX - 8, 70, 16, 22, '#1a2a3a'); const aceso = itens.some((i) => !i.lido && !i.perdeu && Math.abs(i.x - LX) <= JAN);
          R(g, LX, 70, 1, 22, laser > 0 ? '#ffffff' : aceso ? '#ff6a5a' : '#a8202a'); if (aceso) { R(g, LX - 1, 70, 3, 22, 'rgba(255,90,74,.35)'); }
          R(g, 8, 70, 48, 22, '#3a3e44'); R(g, 10, 72, 44, 18, '#c9a043'); R(g, 10, 72, 44, 3, '#a08030');
          for (const it of itens) { if (it.perdeu && it.x < 0) continue; const x = Math.round(it.x - 8); if (x > 232) continue; icone(g, it.k, x, 73, 2); if (!it.lido) { R(g, x + 3, 86, 10, 3, '#f4f4f0'); for (let k = 0; k < 5; k++) R(g, x + 4 + k * 2, 86, 1, 3, '#1c1c1f'); } if (it.perdeu) texto(g, 'x', x + 6, 64, '#ff5a4a'); }
          // a frente do caixa: o visor com o total e o troco
          R(g, 0, 96, W, 39, '#3a7a2f'); R(g, 6, 100, 64, 30, '#1c1c1f'); R(g, 8, 102, 60, 26, '#0a2a14');
          texto(g, total, 64, 105, '#8fe04a', 2, 'd');
          if (fase === 'troco') { texto(g, nota, 64, 118, '#f2c230', 1, 'd'); R(g, 10, 118, 8, 5, '#4f9a3f'); R(g, 11, 119, 6, 3, '#8fe04a'); texto(g, '?', 36, 118, Math.floor(ctx.tt * 4) % 2 ? '#f4f4f0' : '#8fe04a'); barra(g, 80, 104, 70, 3, tTroco / 7, corPrazo(tTroco / 7)); }
          // o que falta passar deste cliente
          texto(g, itens.filter((i) => !i.lido && !i.perdeu).length, 226, 102, '#f4f4f0', 1, 'd'); R(g, 228, 102, 6, 5, '#c9a043');
        },
        resumo() { return t(TX.rsCaixa, lidos, perdidos, trocos); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return;
          if (fase === 'passar') { if (itens.some((i) => !i.lido && !i.perdeu && Math.abs(i.x - LX) <= 3)) { ler(); tBot = 0.2; } }
          else if (fase === 'troco' && tTroco < (7 - ctx.dif * 1.5) * ctx.mod.pac - 1.1) { troco(opcoes.indexOf(nota - total)); tBot = 0.5; }
        },
      };
    };

    // ================================================================ PROVADOR (loja de roupas): peça, cor e tamanho; e quem devolve uma peça
    ENG.provador = (ctx) => {
      const PECAS = ['camisa', 'calca', 'vestido'], CORES = ['#c8202e', '#2a64b8', '#f2c230'], TAM = ['tamP', 'tamM', 'tamG'];
      const cab = []; for (let p = 0; p < 3; p++) for (let c = 0; c < 3; c++) cab.push({ p, c, x: 10 + p * 78 + c * 24 });
      const fila = [], saindo = []; let prox = 0.3, sel = -1, cur = 0, vendidos = 0, devolvidos = 0, foram = 0, tBot = 0;
      const tamTxt = (i) => T(TX[TAM[i]]).slice(-1);
      function peca(g, p, c, x, y, esc) {
        const e = esc || 1, cor = CORES[c], esc2 = tom(cor, -0.3);
        if (p === 0) { R(g, x, y, 12 * e, 3 * e, cor); R(g, x + 2 * e, y + 3 * e, 8 * e, 9 * e, cor); R(g, x + 5 * e, y, 2 * e, 2 * e, esc2); R(g, x + 2 * e, y + 11 * e, 8 * e, 1 * e, esc2); }
        else if (p === 1) { R(g, x + 2 * e, y, 8 * e, 3 * e, cor); R(g, x + 2 * e, y + 3 * e, 3 * e, 10 * e, cor); R(g, x + 7 * e, y + 3 * e, 3 * e, 10 * e, cor); R(g, x + 2 * e, y, 8 * e, 1 * e, esc2); }
        else { R(g, x + 3 * e, y, 6 * e, 4 * e, cor); R(g, x + 2 * e, y + 4 * e, 8 * e, 4 * e, cor); R(g, x + 1 * e, y + 8 * e, 10 * e, 5 * e, cor); R(g, x + 3 * e, y + 4 * e, 6 * e, 1 * e, esc2); }
      }
      function chegar() {
        if (fila.length >= 4) return; const dev = ctx.t > 6 && Math.random() < 0.3;
        fila.push({ x: W + 10, y: 120, dir: -1, cor: coresGente(), fase: 0, p: ri(0, 2), c: ri(0, 2), tam: ri(0, 2), dev, pac: 1, pacT: rnd(10, 12) * ctx.mod.pac * (1 - ctx.dif * 0.2), vip: ctx.mod.vip && Math.random() < 0.25 });
      }
      const frente = () => (fila[0] && fila[0].x <= 201 ? fila[0] : null);
      function tocarCabide(i) {
        const c = frente(); if (!cab[i]) return; cur = i;
        if (c && c.dev) { if (cab[i].p === c.p && cab[i].c === c.c) { devolvidos++; c.humor = 'feliz'; ctx.ponto(c.vip ? 2 : 1, cab[i].x + 6, 30); fila.shift(); saindo.push(c); } else { c.pac = Math.max(0, c.pac - 0.25); ctx.erro(cab[i].x + 6, 30, 'mDevolucao'); } sel = -1; return; }
        sel = i; somToc();
      }
      function tamanho(k) {
        const c = frente(); if (!c || c.dev || sel < 0) return;
        const ok = cab[sel].p === c.p && cab[sel].c === c.c && k === c.tam; sel = -1;
        if (ok) { vendidos++; c.humor = 'feliz'; c.leva = { p: c.p, c: c.c }; ctx.ponto(c.vip ? 2 : 1, c.x, c.y - 44); fila.shift(); saindo.push(c); }
        else { c.pac = Math.max(0, c.pac - 0.25); c.humor = 'triste'; ctx.erro(c.x, c.y - 44, 'mPeca'); }
      }
      return {
        tit: 'mgProvador', ins: 'inProvador', kb: 'kProvador', tempo: 50, meta: 11 + Math.round(ctx.dif * 3),
        botoes: [0, 1, 2].map((k) => ({ cru: tamTxt(k), larg: 64, fn: () => tamanho(k) })),
        toque(p) { if (p.y > 14 && p.y < 60) { let m = -1, md = 12.5; cab.forEach((c, i) => { const d = Math.abs(c.x + 6 - p.x); if (d < md) { md = d; m = i; } }); if (m >= 0) tocarCabide(m); } },
        tecla(k, b) {
          if (!b) return false; const n = { 1: 0, 2: 1, 3: 2 }[k]; if (n != null) { tamanho(n); return true; }
          if (k === 'ArrowLeft') { cur = (cur + 8) % 9; return true; } if (k === 'ArrowRight') { cur = (cur + 1) % 9; return true; } if (k === 'ArrowUp') { cur = (cur + 6) % 9; return true; } if (k === 'ArrowDown') { cur = (cur + 3) % 9; return true; }
          if (k === ' ' || k === 'Enter') { tocarCabide(cur); return true; } return false;
        },
        pad(nv) { if (nv(14)) cur = (cur + 8) % 9; if (nv(15)) cur = (cur + 1) % 9; if (nv(12)) cur = (cur + 6) % 9; if (nv(13)) cur = (cur + 3) % 9; if (nv(0)) tocarCabide(cur); if (nv(2)) tamanho(0); if (nv(3)) tamanho(1); if (nv(1)) tamanho(2); },
        passo(dt) {
          prox -= dt * ctx.mod.fluxo; if (prox <= 0) { chegar(); prox = rnd(3, 4.4) * (1 - ctx.dif * 0.2); }
          fila.forEach((c, i) => { const ax = 200 + i * 14; if (c.x > ax + 1) { c.x = Math.max(ax, c.x - 50 * dt); c.anda = true; c.fase += dt * 12; } else { c.anda = false; c.pac -= dt / c.pacT * (i === 0 ? 1 : 0.35); } });
          for (let i = fila.length - 1; i >= 0; i--) { const c = fila[i]; if (c.pac <= 0) { fila.splice(i, 1); c.humor = 'triste'; saindo.push(c); foram++; if (i === 0) sel = -1; ctx.erro(c.x, c.y - 30, 'mPaciencia'); } }
          for (let i = saindo.length - 1; i >= 0; i--) { const c = saindo[i]; c.dir = 1; c.x += 60 * dt; c.anda = true; c.fase += dt * 12; if (c.x > W + 14) saindo.splice(i, 1); }
        },
        desenha(g) {
          // a parede, a arara com os 9 cabides e o espelho; o balcão do caixa à direita
          R(g, 0, 10, W, 90, '#f0e6ee'); for (let x = 0; x < W; x += 16) R(g, x, 10, 1, 90, 'rgba(176,90,138,.08)'); R(g, 0, 60, W, 3, '#b05a8a');
          R(g, 4, 18, 232, 2, '#9aa6b4'); R(g, 4, 18, 2, 64, '#9aa6b4'); R(g, 234, 18, 2, 64, '#9aa6b4');
          cab.forEach((c, i) => { R(g, c.x + 5, 14, 2, 5, '#5a6470'); R(g, c.x + 1, 19, 10, 1, '#5a6470'); peca(g, c.p, c.c, c.x, 21); if (sel === i) { const k = Math.floor(ctx.tt * 6) % 2 ? '#f4f4f0' : '#14202e'; R(g, c.x - 2, 19, 16, 1, k); R(g, c.x - 2, 36, 16, 1, k); } if (ctx.teclado && cur === i) cursor(g, c.x - 3, 12, 18, 28, ctx.tt); });
          for (let p = 1; p < 3; p++) R(g, p * 78 + 3, 22, 1, 14, '#c9b8c4');
          R(g, 0, 100, W, 35, '#d8c8b8'); for (let x = 0; x < W; x += 12) R(g, x, 100, 1, 35, '#c8b8a8'); R(g, 0, 100, W, 1, 'rgba(0,0,0,.2)');
          R(g, 128, 80, 46, 20, '#3a3a40'); R(g, 128, 80, 46, 3, '#f4f4f0'); R(g, 132, 72, 12, 8, '#1c1c1f'); R(g, 133, 73, 10, 5, '#5ab0e8');
          if (sel >= 0) { R(g, 150, 64, 18, 16, '#f4f4f0'); R(g, 150, 64, 18, 1, '#b05a8a'); peca(g, cab[sel].p, cab[sel].c, 153, 66); }
          // os clientes e o balão do primeiro: a peça na cor e o tamanho; quem devolve traz a peça na mão
          const L = fila.concat(saindo).sort((a, b) => a.y - b.y || b.x - a.x);
          for (const c of L) { boneco(g, c); if (c.dev && fila.includes(c)) peca(g, c.p, c.c, c.x - 12, c.y - 16); if (c.leva) R(g, c.x + 4, c.y - 14, 6, 6, '#e86a9a'); }
          const c = frente();
          if (c) {
            const x = c.x - 18, y = c.y - 58; R(g, x - 1, y - 1, 34, 26, '#14202e'); R(g, x, y, 32, 24, '#f4f4f0'); R(g, c.x - 2, y + 24, 4, 3, '#14202e');
            peca(g, c.p, c.c, x + 3, y + 3);
            if (c.dev) { R(g, x + 19, y + 4, 2, 4, '#5a6470'); R(g, x + 16, y + 8, 8, 1, '#5a6470'); R(g, x + 16, y + 8, 1, 4, '#5a6470'); R(g, x + 23, y + 8, 1, 4, '#5a6470'); }
            else texto(g, tamTxt(c.tam), x + 22, y + 5, '#14202e', 2, 'c');
            barra(g, x + 2, y + 20, 28, 2, c.pac, corPrazo(c.pac), '#c9ced4'); if (c.vip) estrela(g, x + 29, y - 4);
          }
          fila.slice(1).forEach((q) => { if (q.pac < 0.4) barra(g, q.x - 5, q.y - 30, 10, 2, q.pac, corPrazo(q.pac)); });
        },
        resumo() { return t(TX.rsProvador, vendidos, devolvidos, foram); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return; const c = frente(); if (!c) return; const i = cab.findIndex((q) => q.p === c.p && q.c === c.c);
          if (c.dev) { tocarCabide(i); tBot = rnd(0.5, 0.7); return; }
          if (sel !== i) { tocarCabide(i); tBot = rnd(0.4, 0.6); } else { tamanho(c.tam); tBot = rnd(0.5, 0.7); }
        },
      };
    };

    // ================================================================ ACADEMIA: segurar a barra de quem vai falhar, levar água e toalha, baixar a esteira
    ENG.academia = (ctx) => {
      const SXs = [30, 88, 146, 204], est = SXs.map((x, i) => ({ x, i, cor: coresGente({ cam: pick(['#2a64b8', '#c8202e', '#4f9a3f', '#7a4fb0', '#e86a9a']) }), nec: null, t: 0, tMax: 0, folga: 0, fase: rnd(0, 6) }));
      const eu = { x: 120, y: 122, dir: -1, cor: ctx.cor || coresGente({ cam: '#e8742a', cal: '#1c1c1f' }), fase: 0 };
      let alvo = -1, faz = 0, prox = 1.2, sel = 0, ajudas = 0, falhas = 0, tBot = 0;
      const URG = { peso: 1, rapida: 1 };
      function sortear() {
        const L = est.filter((s) => !s.nec && s.folga <= 0), ativos = est.filter((s) => s.nec); if (!L.length || ativos.length >= 2 + (ctx.dif > 0.5 ? 1 : 0)) return;   // (no máximo 2 pedidos ao mesmo tempo, 3 no bairro movimentado,
        const urgente = ativos.some((s) => URG[s.nec]), s = pick(L), r = Math.random();                                                          //  e só 1 urgente: sempre dá para salvar quem prioriza)
        let k; if (s.i <= 1) k = !urgente && r < 0.62 ? 'peso' : 'agua'; else if (s.i === 3) k = !urgente && r < 0.5 ? 'rapida' : r < 0.75 ? 'agua' : 'toalha'; else k = r < 0.5 ? 'agua' : 'toalha';
        s.nec = k; s.t = 0; s.tMax = (URG[k] ? 2.8 : 6) * ctx.mod.pac * (1 - ctx.dif * 0.15); bip(URG[k] ? 1100 : 800, URG[k] ? 1400 : 900, 0.08, 0.04);
      }
      function ir(i) { if (est[i]) { alvo = i; faz = 0; sel = i; } }
      return {
        tit: 'mgAcademia', ins: 'inAcademia', kb: 'kSlots', tempo: 50, meta: 24 + Math.round(ctx.dif * 3),
        toque(p) { if (p.y < 30) return; let m = -1, md = 26; est.forEach((s, i) => { const d = Math.abs(s.x - p.x); if (d < md) { md = d; m = i; } }); if (m >= 0) ir(m); },
        tecla(k, b) { if (!b) return false; const n = { 1: 0, 2: 1, 3: 2, 4: 3 }[k]; if (n != null) { ir(n); return true; } if (k === 'ArrowLeft') { sel = (sel + 3) % 4; return true; } if (k === 'ArrowRight') { sel = (sel + 1) % 4; return true; } if (k === ' ' || k === 'Enter') { ir(sel); return true; } return false; },
        pad(nv) { if (nv(14)) sel = (sel + 3) % 4; if (nv(15)) sel = (sel + 1) % 4; if (nv(0)) ir(sel); },
        passo(dt) {
          prox -= dt * Math.min(1.15, ctx.mod.fluxo); if (prox <= 0) { sortear(); prox = rnd(1.4, 2.1) * (1 - ctx.dif * 0.08) * (ctx.t < 5 ? 1.3 : 1); }   // (um treinador só dá conta de ~1 pedido por segundo)
          for (const s of est) {
            s.fase += dt * (s.i === 3 ? (s.nec === 'rapida' ? 22 : 14) : 3); s.folga -= dt;
            if (s.nec) { s.t += dt; if (s.t >= s.tMax) { const k = s.nec; s.nec = null; s.folga = 2.2; s.humor = 'triste'; falhas++; faisca(ctx.PT, s.x, 96, '#9aa6b4', 8, 40); ctx.erro(s.x, 48, k === 'peso' ? 'mPeso' : k === 'rapida' ? 'mEsteira' : 'mSede'); } }
            else if (s.folga < 0) s.humor = null;
          }
          if (alvo >= 0) {
            const s = est[alvo], tx = s.x + 14, d = tx - eu.x;
            if (Math.abs(d) > 1) { eu.x += Math.sign(d) * Math.min(Math.abs(d), 125 * dt); eu.dir = Math.sign(d); eu.anda = true; eu.fase += dt * 16; eu.braco = 'baixo'; }
            else { eu.anda = false; eu.dir = -1; eu.braco = 'frente'; faz += dt; if (faz > 0.25) { if (s.nec) { s.nec = null; s.humor = 'feliz'; s.folga = 1; ajudas++; ctx.ponto(1, s.x, 48); } alvo = -1; } }
          } else { eu.anda = false; eu.braco = 'baixo'; }
        },
        desenha(g) {
          // a parede, o espelho comprido e o piso de borracha
          R(g, 0, 10, W, 90, '#3a4250'); R(g, 0, 18, W, 38, '#7a8a9a'); R(g, 0, 18, W, 38, 'rgba(154,208,236,.25)'); for (let x = 10; x < W; x += 46) { R(g, x, 20, 10, 34, 'rgba(255,255,255,.12)'); R(g, x + 14, 20, 3, 34, 'rgba(255,255,255,.08)'); } R(g, 0, 56, W, 3, '#e8742a');
          R(g, 0, 100, W, 35, '#2a2a2e'); for (let x = 0; x < W; x += 20) R(g, x, 100, 1, 35, '#323236'); R(g, 0, 100, W, 1, '#1c1c1f');
          est.forEach((s, i) => {
            const x = s.x, perigo = s.nec === 'peso' || s.nec === 'rapida', tr = perigo ? Math.round(Math.sin(ctx.tt * 40)) : 0;
            if (i === 0) {   // supino: o banco, o aluno deitado e a barra que sobe e desce
              R(g, x - 16, 92, 30, 4, '#1c1c1f'); R(g, x - 14, 96, 2, 8, '#5a6470'); R(g, x + 10, 96, 2, 8, '#5a6470'); R(g, x - 14, 76, 2, 18, '#5a6470'); R(g, x + 10, 76, 2, 18, '#5a6470');
              R(g, x - 12, 88, 22, 4, s.cor.cam); R(g, x + 10, 87, 6, 5, s.cor.pele); R(g, x + 10, 86, 6, 2, s.cor.cab); R(g, x - 18, 89, 6, 3, s.cor.cal);
              const yb = Math.round(perigo ? 82 + tr : 76 + Math.abs(Math.sin(s.fase)) * 8); R(g, x - 20, yb, 40, 2, '#9aa6b4'); R(g, x - 22, yb - 4, 3, 10, '#1c1c1f'); R(g, x + 19, yb - 4, 3, 10, '#1c1c1f'); R(g, x - 4, yb + 2, 2, 86 - yb, s.cor.pele); R(g, x + 3, yb + 2, 2, 86 - yb, s.cor.pele);
            } else if (i === 1) {   // agachamento: o rack e o aluno com a barra nas costas
              R(g, x - 16, 60, 2, 44, '#5a6470'); R(g, x + 14, 60, 2, 44, '#5a6470'); R(g, x - 16, 60, 32, 2, '#5a6470');
              const ag = perigo ? 4 + tr : Math.round(Math.abs(Math.sin(s.fase)) * 5); boneco(g, { x, y: 104, dir: 1, cor: s.cor, braco: 'cima', fase: 0, humor: s.humor });
              const yb = 78 + ag; R(g, x - 22, yb, 44, 2, '#9aa6b4'); R(g, x - 24, yb - 4, 3, 10, '#1c1c1f'); R(g, x + 21, yb - 4, 3, 10, '#1c1c1f');
            } else if (i === 2) {   // halteres
              boneco(g, { x, y: 104, dir: 1, cor: s.cor, braco: 'trab', fase: s.fase * 2, humor: s.humor }); const yh = 86 + Math.round(Math.sin(s.fase * 2 * 1.6) * 3); R(g, x + 6, yh, 6, 2, '#5a6470'); R(g, x + 5, yh - 1, 2, 4, '#1c1c1f'); R(g, x + 11, yh - 1, 2, 4, '#1c1c1f');
              R(g, x - 22, 94, 10, 10, '#1c1c1f'); for (let k = 0; k < 3; k++) R(g, x - 21, 95 + k * 3, 8, 1, '#5a6470');
            } else {   // esteira com o painel da velocidade
              R(g, x - 18, 98, 36, 6, '#1c1c1f'); R(g, x - 18, 98, 36, 1, '#5a6470'); for (let k = 0; k < 5; k++) R(g, x - 16 + ((k * 8 + Math.floor(s.fase * 2)) % 34), 101, 2, 1, '#3a3a40');
              R(g, x + 14, 70, 2, 28, '#5a6470'); R(g, x + 10, 68, 10, 6, '#3a3e44'); barra(g, x + 11, 70, 8, 2, s.nec === 'rapida' ? 1 : 0.5, s.nec === 'rapida' ? '#ff5a4a' : '#8fe04a');
              boneco(g, { x: x - 2 + tr, y: 98, dir: 1, cor: s.cor, anda: true, fase: s.fase, braco: 'baixo', humor: s.humor });
            }
            // o que precisa: "!" (urgente) ou o balão da água/toalha; o tempo que falta embaixo
            if (s.nec) {
              const f = 1 - s.t / s.tMax, yb = 46;
              if (perigo) { R(g, x - 7, yb - 2, 14, 14, Math.floor(ctx.tt * 8) % 2 ? '#c8202e' : '#ff5a4a'); texto(g, '!', x - 1, yb + 2, '#f4f4f0', 1); }
              else { R(g, x - 8, yb - 3, 16, 15, '#f4f4f0'); R(g, x - 1, yb + 12, 2, 2, '#f4f4f0'); icone(g, s.nec === 'agua' ? 'iAgua' : 'iToalha', x - 4, yb, 1); }
              barra(g, x - 8, yb + 15, 16, 2, f, corPrazo(f));
            }
            texto(g, i + 1, x - 1, 62, '#9aa6b4');
            if (ctx.teclado && sel === i) cursor(g, x - 22, 40, 44, 66, ctx.tt);
          });
          boneco(g, eu); if (alvo >= 0) R(g, est[alvo].x - 1, 132, 3, 1, '#f2c230');
        },
        resumo() { return t(TX.rsAcademia, ajudas, falhas); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return;
          if (alvo >= 0) { const urg = est.find((s) => URG[s.nec]); if (!urg || urg.i === alvo || URG[est[alvo].nec]) return; ir(urg.i); tBot = 0.3; return; }   // (muda de rumo quando aparece um urgente)
          tBot = rnd(0.2, 0.35);
          const L = est.filter((s) => s.nec).sort((a, b) => (a.tMax - a.t - Math.abs(a.x - eu.x) / 125) - (b.tMax - b.t - Math.abs(b.x - eu.x) / 125)); if (L[0]) ir(L[0].i);
        },
      };
    };

    // ================================================================ ESTACIONAMENTO (visto de cima): vaga certa para carro e van, liberar a saída
    ENG.manobra = (ctx) => {
      const VG = []; for (let i = 0; i < 5; i++) VG.push({ x: 18 + i * 28, w: 26, g: false, car: null }); VG.push({ x: 160, w: 34, g: true, car: null }); VG.push({ x: 196, w: 34, g: true, car: null });
      const fila = [], rodando = []; let prox = 0.5, cur = 0, estac = 0, liberados = 0, desist = 0, tBot = 0;
      const CORES = ['#c8202e', '#2a64b8', '#f2c230', '#4f9a3f', '#7a4fb0', '#f4f4f0', '#1c1c1f', '#e8742a'], letraG = T(TX.tamG).slice(-1);
      function chegar() { const van = Math.random() < 0.2; if (fila.length >= 5) { desist++; ctx.erro(16, 112, 'mFila'); return; } fila.push({ van, cor: van ? '#f4f4f0' : pick(CORES), x: 262 + fila.length * 30, y: 116, h: true, dirX: -1 }); }
      function estacionar(i) {
        const v = VG[i], c = fila[0]; if (!v || !c || c.x > 32) return;
        if (v.car) { if (v.car.pronto) liberar(i); else ctx.erro(v.x + v.w / 2, 30, 'mVagaOcupada'); return; }
        if (c.van && !v.g) { ctx.erro(v.x + v.w / 2, 30, 'mVan'); return; }
        fila.shift(); c.cam = [[24, 116], [24, 74], [v.x + v.w / 2, 74], [v.x + v.w / 2, 30]]; c.vaga = v; v.car = c; c.parado = false; rodando.push(c); estac++; ctx.ponto(1, v.x + v.w / 2, 26);
      }
      function liberar(i) {
        const v = VG[i], c = v && v.car; if (!c) return; if (!c.pronto) { ctx.erro(v.x + v.w / 2, 30, 'mVagaOcupada'); return; }
        v.car = null; c.pronto = false; c.sai = true; c.cam = [[c.x, 74], [252, 74]]; rodando.push(c); liberados++; ctx.ponto(1, v.x + v.w / 2, 26);
      }
      function agir(i) { const v = VG[i]; if (!v) return; if (v.car && v.car.parado) { if (v.car.pronto) liberar(i); else ctx.erro(v.x + v.w / 2, 30, 'mVagaOcupada'); } else if (!v.car) estacionar(i); }
      function carro(g, c) {
        const L = c.van ? 26 : 20, Wd = c.van ? 14 : 12, w = c.h ? L : Wd, h = c.h ? Wd : L, x = Math.round(c.x - w / 2), y = Math.round(c.y - h / 2);
        R(g, x + 1, y + 1, w, h, 'rgba(0,0,0,.35)'); R(g, x, y, w, h, c.cor); R(g, x, y, w, 1, 'rgba(255,255,255,.35)');
        if (c.h) { R(g, x + (c.dirX < 0 ? 3 : w - 8), y + 2, 5, h - 4, '#3a4a5c'); R(g, x + (c.dirX < 0 ? w - 6 : 3), y + 2, 3, h - 4, '#3a4a5c'); if (c.van) R(g, x + 2, y + h / 2 - 1, w - 4, 2, '#2a64b8'); }
        else { R(g, x + 2, y + 3, w - 4, 5, '#3a4a5c'); R(g, x + 2, y + h - 6, w - 4, 3, '#3a4a5c'); if (c.van) R(g, x + w / 2 - 1, y + 2, 2, h - 4, '#2a64b8'); }
        if (c.pronto && Math.floor(ctx.tt * 4) % 2) { R(g, x - 1, y - 1, 2, 2, '#f2c230'); R(g, x + w - 1, y - 1, 2, 2, '#f2c230'); R(g, x - 1, y + h - 1, 2, 2, '#f2c230'); R(g, x + w - 1, y + h - 1, 2, 2, '#f2c230'); }
      }
      return {
        tit: 'mgManobra', ins: 'inManobra', kb: 'kManobra', tempo: 55, meta: 21 + Math.round(ctx.dif * 3),
        toque(p) { if (p.y < 12 || p.y > 52) return; const i = VG.findIndex((v) => p.x >= v.x && p.x < v.x + v.w); if (i >= 0) { cur = i; agir(i); } },
        tecla(k, b) { if (!b) return false; if (k === 'ArrowLeft') { cur = (cur + 6) % 7; return true; } if (k === 'ArrowRight') { cur = (cur + 1) % 7; return true; } const n = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6 }[k]; if (n != null) { cur = n; agir(n); return true; } if (k === ' ' || k === 'Enter') { agir(cur); return true; } return false; },
        pad(nv) { if (nv(14)) cur = (cur + 6) % 7; if (nv(15)) cur = (cur + 1) % 7; if (nv(0)) agir(cur); },
        passo(dt) {
          prox -= dt * ctx.mod.fluxo; if (prox <= 0) { chegar(); prox = rnd(2.5, 3.6) * (1 - ctx.dif * 0.2); }
          fila.forEach((c, i) => { const ax = 30 + i * 30; c.h = true; c.dirX = -1; if (c.x > ax) c.x = Math.max(ax, c.x - 60 * dt); });
          for (let i = rodando.length - 1; i >= 0; i--) {
            const c = rodando[i], w = c.cam[0]; if (!w) { rodando.splice(i, 1); continue; }
            const dx = w[0] - c.x, dy = w[1] - c.y, d = Math.hypot(dx, dy);
            if (d < 1) { c.cam.shift(); if (!c.cam.length) { rodando.splice(i, 1); if (c.sai) c.fora = true; else { c.parado = true; c.h = false; c.espera = rnd(7, 12); } } continue; }
            const st = Math.min(d, 70 * dt); c.x += dx / d * st; c.y += dy / d * st; c.h = Math.abs(dx) > Math.abs(dy); c.dirX = Math.sign(dx) || c.dirX;
          }
          for (const v of VG) { const c = v.car; if (!c || !c.parado) continue; if (!c.pronto) { c.espera -= dt; if (c.espera <= 0) { c.pronto = true; c.paciencia = 6 * ctx.mod.pac * (1 - ctx.dif * 0.15); bip(500, 500, 0.15, 0.04); } } else { c.paciencia -= dt; if (c.paciencia <= 0) { v.car = null; c.pronto = false; c.sai = true; c.cam = [[c.x, 74], [252, 74]]; rodando.push(c); ctx.erro(v.x + v.w / 2, 30, 'mSaida'); } } }
        },
        desenha(g) {
          // o asfalto, as vagas (as grandes em amarelo), a cabine, a cancela da entrada e da saída
          R(g, 0, 10, W, 125, '#3a3e44'); for (let k = 0; k < 40; k++) R(g, (k * 53) % W, 10 + (k * 31) % 125, 1, 1, '#44484e');
          for (const v of VG) { R(g, v.x, 12, 1, 38, '#f4f4f0'); R(g, v.x + v.w, 12, 1, 38, '#f4f4f0'); if (v.g) { R(g, v.x + 1, 12, v.w - 1, 2, '#f2c230'); texto(g, letraG, v.x + v.w / 2, 42, '#f2c230', 1, 'c'); } }
          R(g, 0, 50, W, 1, '#5a5e64'); for (let x = 30; x < 220; x += 14) R(g, x, 74, 7, 1, '#f2c230');
          R(g, 0, 98, W, 4, '#9aa6b4'); R(g, 0, 102, W, 33, '#2e3238'); for (let x = 0; x < W; x += 16) R(g, x, 118, 8, 1, '#f4f4f0');
          R(g, 14, 98, 20, 4, '#3a3e44'); R(g, 34, 86, 12, 12, '#f4f4f0'); R(g, 35, 88, 10, 5, '#9ad0ec'); R(g, 34, 84, 12, 2, '#2a64b8');
          const abre = fila[0] && fila[0].x <= 32; R(g, 10, 97, abre ? 3 : 24, 3, '#c8202e'); R(g, 228, 60, 4, 30, '#5a6470');
          for (const v of VG) if (v.car && v.car.parado) { carro(g, v.car); if (v.car.pronto) { const f = clamp(v.car.paciencia / 6, 0, 1); barra(g, v.x + 3, 46, v.w - 6, 2, f, corPrazo(f)); texto(g, '$', v.x + v.w / 2, 13, '#f2c230', 1, 'c', '#14202e'); } }
          for (const c of rodando) carro(g, c); for (const c of fila) carro(g, c);
          if (fila[0]) { const c = fila[0]; R(g, c.x - 14, c.y - 10, 28, 1, '#f2c230'); if (c.van) texto(g, letraG, c.x, c.y - 17, '#f2c230', 1, 'c', '#14202e'); }
          VG.forEach((v, i) => { if (ctx.teclado && cur === i) cursor(g, v.x, 11, v.w + 1, 40, ctx.tt); });
        },
        resumo() { return t(TX.rsManobra, estac, liberados, desist); },
        bot(dt) {
          tBot -= dt; if (tBot > 0) return; tBot = rnd(0.35, 0.55);
          const p = VG.findIndex((v) => v.car && v.car.pronto && v.car.parado); if (p >= 0) { liberar(p); return; }
          const c = fila[0]; if (!c || c.x > 32) return; let i = -1;
          if (c.van) i = VG.findIndex((v) => v.g && !v.car); else { i = VG.findIndex((v) => !v.g && !v.car); if (i < 0) i = VG.findIndex((v) => !v.car); }
          if (i >= 0) estacionar(i);
        },
      };
    };

    // ================================================================ TRIAGEM (cuidados da Rosa): chamar sempre o mais urgente (1 antes de 2 antes de 3)
    ENG.triagem = (ctx) => {
      const CAD = [24, 48, 72, 96, 120, 144], pac = [], indo = []; let prox = 0.3, ocupado = 0, cur = 0, ordem = 0, certos = 0, furos = 0, tBot = 0;
      const COR = ['#c8202e', '#f2c230', '#4f9a3f'], LIM = [6.5, 14, 20];
      function chegar() {
        const livre = CAD.findIndex((x, i) => !pac.some((p) => p.cad === i)); if (livre < 0) { ctx.erro(10, 70, 'mLotado'); return; }
        const r = Math.random(), nv = r < 0.28 + ctx.dif * 0.1 ? 0 : r < 0.62 ? 1 : 2;
        pac.push({ cad: livre, nv, ord: ordem++, t: 0, x: -10, y: 104, dir: 1, cor: coresGente(), fase: 0, chegou: false });
      }
      const melhor = () => pac.filter((p) => p.chegou).sort((a, b) => a.nv - b.nv || a.ord - b.ord)[0];
      function chamar(p) {
        if (!p || !p.chegou) return; if (ocupado > 0) { bip(200, 160, 0.1, 0.03); return; }
        const m = melhor(); pac.splice(pac.indexOf(p), 1); p.dir = 1; p.anda = true; indo.push(p); ocupado = 3;   // (a consulta: o consultório atende mais rápido do que chega gente)
        if (p === m || (m && m.nv === p.nv && m.ord === p.ord)) { certos++; ctx.ponto(p.nv === 0 ? 2 : 1, p.x, p.y - 40); } else { furos++; ctx.erro(p.x, p.y - 40, 'mPrioridade'); }
      }
      const sentados = () => pac.filter((p) => p.chegou).sort((a, b) => a.cad - b.cad);
      // a pessoa sentada, de lado (olhando para o consultório): o assento, a coxa, a canela, o tronco, o braço no colo e a cabeça
      function sentado(g, p) {
        const x = Math.round(p.x), c = p.cor, sy = 96;
        R(g, x - 7, sy, 14, 4, '#2a64b8'); R(g, x - 7, sy, 14, 1, '#5a8ad8'); R(g, x - 7, sy + 4, 2, 4, '#5a6470'); R(g, x + 5, sy + 4, 2, 4, '#5a6470'); R(g, x - 6, sy + 8, 13, 1, 'rgba(0,0,0,.15)');
        R(g, x - 3, sy - 3, 9, 3, c.cal); R(g, x + 4, sy, 2, 7, tom(c.cal, -0.15)); R(g, x + 4, sy + 7, 3, 1, c.sap || '#1c1c1f');
        R(g, x - 4, sy - 12, 7, 9, c.cam); R(g, x - 4, sy - 11, 1, 8, tom(c.cam, -0.25)); R(g, x - 1, sy - 11, 2, 6, tom(c.cam, -0.12)); R(g, x + 1, sy - 5, 3, 2, c.pele);
        const yh = sy - 18; R(g, x - 3, yh, 6, 6, c.pele); R(g, x - 3, yh - 1, 6, 2, c.cab); R(g, x - 3, yh, 1, 3, c.cab); if (c.longo) R(g, x - 4, yh, 1, 8, c.cab); R(g, x + 1, yh + 2, 1, 1, '#1c1c1f');
        if (p.humor === 'triste' || p.t > LIM[p.nv] * 0.6) R(g, x, yh + 4, 2, 1, '#5a2a2a');
      }
      return {
        tit: 'mgTriagem', ins: 'inTriagem', kb: 'kTriagem', tempo: 50, meta: 17 + Math.round(ctx.dif * 3),
        toque(p) { const L = pac.filter((q) => q.chegou && Math.abs(CAD[q.cad] - p.x) < 11 && p.y > 60); if (L[0]) chamar(L[0]); },
        tecla(k, b) { if (!b) return false; const L = sentados(); if (k === 'ArrowLeft') { cur = (cur - 1 + Math.max(1, L.length)) % Math.max(1, L.length); return true; } if (k === 'ArrowRight') { cur = (cur + 1) % Math.max(1, L.length); return true; } if (k === ' ' || k === 'Enter') { chamar(L[cur % Math.max(1, L.length)]); return true; } return false; },
        pad(nv) { const L = sentados(); if (nv(14)) cur = (cur - 1 + Math.max(1, L.length)) % Math.max(1, L.length); if (nv(15)) cur = (cur + 1) % Math.max(1, L.length); if (nv(0)) chamar(L[cur % Math.max(1, L.length)]); },
        passo(dt) {
          prox -= dt * Math.min(1.1, ctx.mod.fluxo); if (prox <= 0) { chegar(); prox = rnd(3, 4.2) * (1 - ctx.dif * 0.12) * (ctx.t < 4 ? 0.5 : 1); }
          ocupado = Math.max(0, ocupado - dt);
          for (let i = pac.length - 1; i >= 0; i--) {
            const p = pac[i], ax = CAD[p.cad];
            if (!p.chegou) { p.x = Math.min(ax, p.x + 50 * dt); p.anda = true; p.fase += dt * 12; if (p.x >= ax) { p.chegou = true; p.anda = false; } continue; }
            p.t += dt; const lim = LIM[p.nv] * ctx.mod.pac * (1 - ctx.dif * 0.12);
            if (p.t >= lim) { pac.splice(i, 1); p.humor = 'triste'; if (p.nv === 0) { faisca(ctx.PT, p.x, p.y - 20, '#ff5a4a', 10, 40); ctx.erro(p.x, p.y - 40, 'mGrave'); } else { p.dir = -1; p.anda = true; p.sai = true; indo.push(p); ctx.erro(p.x, p.y - 40, 'mEspera'); } }
          }
          for (let i = indo.length - 1; i >= 0; i--) { const p = indo[i]; p.fase += dt * 12; p.x += (p.sai ? -55 : 60) * dt; if (p.x > 206 || p.x < -14) indo.splice(i, 1); }
        },
        desenha(g) {
          R(g, 0, 10, W, 90, '#e6f2f0'); R(g, 0, 64, W, 3, '#3aa89a'); for (let x = 0; x < W; x += 24) R(g, x, 10, 1, 54, 'rgba(58,168,154,.1)');
          R(g, 0, 100, W, 35, '#f0f0ec'); for (let x = 0; x < W; x += 12) R(g, x, 100, 1, 35, '#e0e0da'); R(g, 0, 100, W, 1, 'rgba(0,0,0,.15)');
          // a porta do consultório e a luz (verde livre, vermelha ocupado)
          R(g, 194, 40, 32, 60, '#5a6470'); R(g, 196, 42, 28, 58, '#f4f4f0'); R(g, 200, 50, 20, 14, '#9ad0ec'); R(g, 218, 72, 3, 3, '#9aa6b4'); R(g, 204, 32, 12, 6, '#1c1c1f'); R(g, 206, 33, 8, 4, ocupado > 0 ? '#ff5a4a' : '#8fe04a');
          R(g, 30, 22, 22, 22, '#f4f4f0'); R(g, 38, 25, 6, 16, '#3aa89a'); R(g, 33, 30, 16, 6, '#3aa89a');
          // as cadeiras (o encosto atrás) e quem está sentado com a pulseira (1 vermelho, 2 amarelo, 3 verde)
          for (const x of CAD) { R(g, x - 8, 84, 16, 14, '#2a64b8'); R(g, x - 8, 84, 16, 2, '#5a8ad8'); }
          const L = pac.concat(indo).sort((a, b) => a.y - b.y);
          for (const p of L) {
            if (p.chegou) sentado(g, p);
            else boneco(g, p);
            if (pac.includes(p)) {
              const y = 58, urg = p.nv === 0 && Math.floor(ctx.tt * 5) % 2; R(g, p.x - 5, y, 10, 9, '#14202e'); R(g, p.x - 4, y + 1, 8, 7, urg ? '#ff8a7a' : COR[p.nv]); texto(g, p.nv + 1, p.x - 1, y + 2, p.nv === 1 ? '#14202e' : '#f4f4f0');
              if (p.chegou) { const f = 1 - p.t / (LIM[p.nv] * ctx.mod.pac * (1 - ctx.dif * 0.12)); barra(g, p.x - 6, 68, 12, 2, f, corPrazo(f)); }
            }
          }
          for (let x = 0; x < CAD.length; x++) if (!pac.some((p) => p.cad === x && p.chegou)) { R(g, CAD[x] - 8, 96, 16, 4, '#2a64b8'); R(g, CAD[x] - 8, 96, 16, 1, '#5a8ad8'); R(g, CAD[x] - 7, 100, 2, 4, '#5a6470'); R(g, CAD[x] + 5, 100, 2, 4, '#5a6470'); }
          if (ctx.teclado) { const S = sentados(), p = S[cur % Math.max(1, S.length)]; if (p) cursor(g, p.x - 10, 56, 20, 50, ctx.tt); }
        },
        resumo() { return t(TX.rsTriagem, certos, furos); },
        bot(dt) { tBot -= dt; if (tBot > 0 || ocupado > 0) return; const m = melhor(); if (m) { tBot = rnd(0.35, 0.6); chamar(m); } },
      };
    };

    // ================================================================ TREINO (escolinha da Júlia): passe para quem pede, com a linha livre do marcador
    ENG.treino = (ctx) => {
      const LY = [80, 102, 124], al = LY.map((y, i) => ({ x: 204, y, dir: -1, cor: coresGente({ cam: '#2a64b8' }), esc: 0.8, fase: rnd(0, 6), pede: 0, prox: rnd(0.5, 2.5), i }));
      const mk = [{ y: 102, alvo: 102, tTroca: 1.5, x: 124 }, { y: 80, alvo: 80, tTroca: 2, x: 140, ativo: false }];
      const eu = { x: 26, y: 104, dir: 1, cor: ctx.cor || coresGente({ cam: '#f2c230', cal: '#1c1c1f' }), fase: 0 };
      let bola = null, sel = 1, bons = 0, cortes = 0, tBot = 0;
      function passar(i) {
        if (bola || !al[i]) return; sel = i; eu.braco = 'frente'; somToc();
        bola = { x: 34, y: 104, i, t: 0, ok: al[i].pede > 0, cortou: false };
      }
      const marcadoEm = (y) => mk.some((m) => (m.ativo !== false) && Math.abs(m.y - y) < 9);
      return {
        tit: 'mgTreino', ins: 'inTreino', kb: 'kTreino', tempo: 45, meta: 16 + Math.round(ctx.dif * 3),
        toque(p) { if (p.y < 68) return; let m = 0, md = 99; LY.forEach((y, i) => { const d = Math.abs(y - 4 - p.y); if (d < md) { md = d; m = i; } }); passar(m); },
        tecla(k, b) { if (!b) return false; const n = { 1: 0, 2: 1, 3: 2 }[k]; if (n != null) { passar(n); return true; } if (k === 'ArrowUp') { sel = (sel + 2) % 3; return true; } if (k === 'ArrowDown') { sel = (sel + 1) % 3; return true; } if (k === ' ' || k === 'Enter') { passar(sel); return true; } return false; },
        pad(nv) { if (nv(12)) sel = (sel + 2) % 3; if (nv(13)) sel = (sel + 1) % 3; if (nv(0)) passar(sel); },
        passo(dt) {
          if (ctx.t > 16 - ctx.dif * 8 && mk[1].ativo === false) { mk[1].ativo = true; bip(600, 900, 0.1, 0.04); }
          for (const m of mk) { if (m.ativo === false) continue; m.tTroca -= dt; if (m.tTroca <= 0) { m.alvo = pick(LY.filter((y) => y !== m.alvo)); m.tTroca = rnd(1.4, 2.4) * (1 - ctx.dif * 0.25); m.avisa = 0.55; } m.avisa = Math.max(0, (m.avisa || 0) - dt); const d = m.avisa > 0 ? 0 : m.alvo - m.y; m.y += Math.sign(d) * Math.min(Math.abs(d), (28 + ctx.dif * 12) * dt); m.fase = (m.fase || 0) + dt * 12; }
          for (const a of al) { a.fase += dt * 4; if (a.pede > 0) { a.pede -= dt; if (a.pede <= 0) a.prox = rnd(0.8, 2.6); } else { a.prox -= dt * ctx.mod.fluxo; if (a.prox <= 0 && al.filter((q) => q.pede > 0).length < 2) { a.pede = 3.2 * ctx.mod.pac; bip(1200, 1300, 0.05, 0.03); } } }
          if (bola) {
            const a = al[bola.i]; bola.t += dt; const f = Math.min(1, bola.t / 0.75); bola.x = 34 + (a.x - 40) * f; bola.y = 104 + (a.y - 2 - 104) * f;
            if (!bola.cortou && bola.x > 118 && bola.x < 146 && marcadoEm(LY[bola.i])) { bola.cortou = true; cortes++; faisca(ctx.PT, bola.x, bola.y, '#f4f4f0', 8, 40); ctx.erro(bola.x, bola.y - 20, 'mPasse'); bola.vx = rnd(-30, 30); bola.vy = -50; }
            if (bola.cortou) { bola.x += bola.vx * dt; bola.y += bola.vy * dt; bola.vy += 140 * dt; if (bola.t > 1.3) bola = null; }
            else if (f >= 1) { if (bola.ok) { bons++; a.pede = 0; a.prox = rnd(1, 2.6); ctx.ponto(1, a.x, a.y - 26); } else ctx.erro(a.x, a.y - 26, 'mNaoPediu'); bola = null; eu.braco = 'baixo'; }
          }
        },
        desenha(g) {
          // o céu, o alambrado, o gramado listrado com as 3 faixas
          R(g, 0, 10, W, 34, '#9ad0ec'); R(g, 0, 34, W, 10, '#c4e4f4'); R(g, 0, 44, W, 22, '#5a6470'); for (let x = 0; x < W; x += 6) R(g, x, 44, 1, 22, '#7a8694'); for (let y = 46; y < 66; y += 6) R(g, 0, y, W, 1, '#7a8694');
          for (let x = 0; x < W; x += 30) R(g, x, 66, 30, 69, (x / 30) & 1 ? '#4f9a3f' : '#468a38');
          for (const y of LY) R(g, 0, y + 6, W, 1, 'rgba(255,255,255,.18)');
          R(g, 116, 66, 1, 69, 'rgba(255,255,255,.45)'); R(g, 148, 66, 1, 69, 'rgba(255,255,255,.45)');
          R(g, 220, 70, 3, 62, '#f4f4f0'); R(g, 220, 70, 18, 2, '#f4f4f0');
          for (const cx of [60, 84]) { R(g, cx, 128, 5, 6, '#e8742a'); R(g, cx + 1, 126, 3, 2, '#e8742a'); }
          R(g, 8, 112, 12, 10, '#5a6470'); for (let k = 0; k < 3; k++) { R(g, 9 + k * 4, 108, 4, 4, '#f4f4f0'); R(g, 10 + k * 4, 109, 1, 1, '#1c1c1f'); }
          const L = al.concat([eu], mk.filter((m) => m.ativo !== false).map((m) => ({ x: m.x, y: m.y, dir: -1, cor: { pele: '#d8a07a', cab: '#1c1c1f', cam: '#e8742a', cal: '#2a3a5a' }, esc: 0.8, anda: Math.abs(m.alvo - m.y) > 1, fase: m.fase || 0, braco: 'frente' }))).sort((a, b) => a.y - b.y);
          for (const m of mk) if (m.ativo !== false && Math.abs(m.alvo - m.y) > 1) for (let k = 0; k < 3; k++) R(g, m.x - 4 + k * 4, m.alvo + 2, 2, 1, 'rgba(232,116,42,.8)');   // para onde o marcador vai
          for (const a of L) boneco(g, a.pede > 0 ? Object.assign({}, a, { braco: 'cima' }) : a);
          al.forEach((a, i) => { if (a.pede > 0) { texto(g, '!', a.x - 1, a.y - 28, '#f2c230', 1, null, '#14202e'); barra(g, a.x - 6, a.y - 32, 12, 2, a.pede / 3.2, corPrazo(a.pede / 3.2)); } texto(g, i + 1, 230, a.y - 6, '#f4f4f0'); if (ctx.teclado && sel === i) cursor(g, 170, a.y - 24, 60, 28, ctx.tt); });
          if (bola) { R(g, Math.round(bola.x) - 2, Math.round(bola.y) - 2, 4, 4, '#f4f4f0'); R(g, Math.round(bola.x) - 1, Math.round(bola.y) - 1, 1, 1, '#1c1c1f'); R(g, Math.round(bola.x) - 2, Math.round(bola.y) + 3, 4, 1, 'rgba(0,0,0,.25)'); }
        },
        resumo() { return t(TX.rsTreino, bons, cortes); },
        bot(dt) {
          tBot -= dt; if (tBot > 0 || bola) return; tBot = rnd(0.25, 0.4);
          const ok = al.filter((a) => a.pede > 0.5 && !mk.some((m) => m.ativo !== false && (Math.abs(m.y - a.y) < 16 || Math.abs(m.alvo - a.y) < 16 && Math.abs(m.y - a.y) < 30)));
          if (ok[0]) passar(ok[0].i);
        },
      };
    };

    // ================================================================ QUAL MINIJOGO: pelo tipo que o imoveisMetro pediu, o lugar e a situação
    const SERV = { lanche: 'chapa', pizza: 'forno', cafe: 'encher', bar: 'encher', mercado: 'caixa', roupa: 'provador', academia: 'academia', estac: 'manobra', clinica: 'triagem', escola: 'treino', tattoo: 'traco', grife: 'provador', contas: 'caixa' };   // (8.4.22) o traço do estúdio é um jogo próprio; a alta moda usa o provador; a escola de finanças, o troco certo
    const vezes = {};   // quantas vezes cada lugar já jogou o atendimento (alterna com o balcão de sempre)
    let ultConserto = '';
    function escolher(tipo, tema, sit) {
      if (tipo === 'conserto') { if (sit === 'luz') return 'quadro'; if (sit === 'cano') return 'cano'; ultConserto = ultConserto === 'cano' ? 'quadro' : 'cano'; return ultConserto; }
      if (tipo === 'faxina') return 'faxina';
      if (tipo === 'panfleto') return 'panfleto';
      const n = (vezes[tema] = (vezes[tema] || 0) + 1);
      return n % 3 === 0 ? 'balcao' : SERV[tema] || 'balcao';   // a cada 3 vezes, o balcão de sempre (pedido no balão)
    }
    // o que a situação muda: fluxo (gente chegando), pac (a paciência), vip (pedidos que valem o dobro)
    const VEREDITO = { chapa: ['vChapa0', 'vChapa1', 'vChapa2'], forno: ['vForno0', 'vForno1', 'vForno2'], encher: ['vCafe0', 'vCafe1', 'vCafe2'], chope: ['vChope0', 'vChope1', 'vChope2'], caixa: ['vCaixa0', 'vCaixa1', 'vCaixa2'], traco: ['vTra0', 'vTra1', 'vTra2'], provador: ['vProv0', 'vProv1', 'vProv2'], academia: ['vAcad0', 'vAcad1', 'vAcad2'], manobra: ['vMan0', 'vMan1', 'vMan2'], triagem: ['vTri0', 'vTri1', 'vTri2'], treino: ['vTre0', 'vTre1', 'vTre2'] };
    const MODS = { festa: { fluxo: 1.35, tx: 'sFesta' }, influ: { vip: true, tx: 'sInflu' }, famoso: { vip: true, fluxo: 1.1, tx: 'sFamoso' }, reclama: { pac: 0.75, tx: 'sReclama' }, trein: { fluxo: 0.9, tx: 'sTrein' } };

    // ================================================================ O JOGO: jogar({ tipo, tema, sit, dif, tit, titMg, resultado(q) }) devolve q (0 a 1)
    async function jogar(o) {
      const tema = TEMAS[o.tema] ? o.tema : 'lanche', id = (o.forcar && ENG[o.forcar]) ? o.forcar : escolher(o.tipo, tema, o.sit), md = MODS[o.sit] || {};
      const ctx = {
        id, tema, Tm: TEMAS[tema], sit: o.sit, dif: clamp(+o.dif || 0, 0, 1), mod: { fluxo: md.fluxo || 1, pac: md.pac || 1, vip: !!md.vip },
        t: 0, tt: 0, pts: 0, erros: 0, maxErros: 3, acabou: false, perdeu: false, motivo: '', PT: [], FL: [], teclado: false, tremor: 0, cor: o.cor,
      };
      const flut = (s, x, y, cor) => { ctx.FL.push({ s: String(s), x, y, cor, v: 0.9 }); };
      ctx.flut = flut;
      ctx.ponto = (n, x, y) => { ctx.pts += n; somOk(); if (x != null) flut('+' + n, x, y, '#8fe04a'); };
      ctx.erro = (x, y, mot) => {
        if (ctx.acabou) return; ctx.erros++; somErro(); ctx.tremor = 0.3; ctx.flashErro = 0.25; if (mot) ctx.ultMot = mot; if (x != null) flut('x', x, y, '#ff5a4a');
        if (ctx.erros >= ctx.maxErros) ctx.terminar(true, mot);
      };
      ctx.terminar = (perdeu, mot) => { if (ctx.acabou) return; ctx.acabou = true; ctx.perdeu = !!perdeu; if (mot) ctx.motivo = mot; };
      const eng = ENG[id](ctx);
      ctx.maxErros = eng.maxErros || 3; ctx.meta = Math.max(1, Math.round(eng.meta || 10)); ctx.tempo = eng.tempo || 50;

      const fino = (() => { try { return matchMedia('(pointer:fine)').matches; } catch (e) { return false; } })();
      const titulo = (o.tit ? o.tit + ' · ' : '') + (o.titMg ? T(o.titMg) + ': ' : '') + T(TX[eng.tit]);
      const insTxt = () => T(TX[eng.ins]) + (md.tx ? ' ' + T(TX[md.tx]) : '') + (fino && eng.kb ? ' ' + T(TX[eng.kb]) : '');
      const P = painel(titulo, insTxt()), g = P.g;
      const info = document.createElement('span'); info.style.cssText = 'font-weight:700;color:#f2c230'; P.res.textContent = ''; P.res.appendChild(info);
      let desistiu = false, padAntes = [];
      if (window.__mjBot) window.__MJ = ctx;

      // ---- os botões: SAIR fica sempre; os do minijogo podem mudar no meio (ctx.botoes([...]))
      //      cada botão: { txt (chave do TX), cru (texto pronto), ico (ícone 8 x 8), pri, segurar, fn(baixo) }
      P.botao(T(TX.sair), () => { if (!ctx.acabou) { desistiu = true; ctx.terminar(true, 'mDesistiu'); } });
      ctx.botoesEl = [];
      ctx.botoes = (L) => {
        for (const b of ctx.botoesEl) b.remove(); ctx.botoesEl = [];
        for (const d of L || []) {
          const b = document.createElement('button'); b.type = 'button'; if (d.pri) b.className = 'pri';
          if (d.ico) { b.className = (b.className + ' ico').trim(); const c = document.createElement('canvas'); c.width = 8; c.height = 8; const gg = c.getContext('2d'); icone(gg, d.ico, 0, 0, 1); b.appendChild(c); b.setAttribute('aria-label', (d.rot && K.TXA && K.TXA[d.rot] ? T(K.TXA[d.rot]) : '') || d.cru || ''); }
          else b.textContent = d.cru != null ? d.cru : T(TX[d.txt]);
          if (d.larg) b.style.minWidth = d.larg + 'px';
          if (d.segurar) {
            const solta = (e) => { if (!b.classList.contains('on')) return; b.classList.remove('on'); b.style.transform = ''; if (e) e.preventDefault(); d.fn(false); };
            b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } b.classList.add('on'); b.style.transform = 'translateY(2px)'; ctx.teclado = false; d.fn(true); });
            b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', solta); b.addEventListener('lostpointercapture', () => solta());
            b.addEventListener('click', (e) => e.preventDefault());
          } else b.onclick = (e) => { e.stopPropagation(); ctx.teclado = false; if (!ctx.acabou) d.fn(true); };
          d.el = b; P.bts.appendChild(b); ctx.botoesEl.push(b);
        }
        ctx.defBotoes = L || [];
      };
      ctx.botoes(eng.botoes || []);

      // ---- toque, teclado e controle
      const contagem = 2.4, rodando = () => ctx.tt >= contagem && !ctx.acabou;
      const pd = (e) => { e.preventDefault(); ctx.teclado = false; if (rodando() && eng.toque) eng.toque(P.ponto(e)); };
      const pu = (e) => { if (eng.solta) eng.solta(P.ponto(e)); };
      P.cv.addEventListener('pointerdown', pd); P.cv.addEventListener('pointerup', pu); P.cv.addEventListener('pointercancel', pu); P.cv.addEventListener('pointerleave', pu);
      const SETAS = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 };
      const tecla = (e) => {
        const k = e.key, baixo = e.type === 'keydown';
        if (k === 'Escape') { if (baixo) { e.preventDefault(); if (!ctx.acabou) { desistiu = true; ctx.terminar(true, 'mDesistiu'); } } return; }
        if (baixo && e.repeat) { if (SETAS[k] || k === ' ' || k === 'Enter') e.preventDefault(); return; }
        if (!rodando()) { if (k === ' ' || k === 'Enter' || SETAS[k]) e.preventDefault(); if (!baixo && eng.tecla) eng.tecla(k, false); return; }
        if (SETAS[k] || k === ' ' || k === 'Enter') ctx.teclado = true;
        if (eng.tecla && eng.tecla(k, baixo)) e.preventDefault(); else if (k === ' ' || k === 'Enter' || SETAS[k]) e.preventDefault();
      };
      document.addEventListener('keydown', tecla); document.addEventListener('keyup', tecla);

      // ---- o teste: 'aleatorio' toca a esmo (tela, botões, teclas); 'bom' chama eng.bot
      let tBot = 0; const soltar = [];   // (o que o bot de teste solta depois, no tempo do jogo)
      const botAleatorio = (dt) => {
        for (let i = soltar.length - 1; i >= 0; i--) { soltar[i].t -= dt; if (soltar[i].t <= 0) { soltar[i].fn(); soltar.splice(i, 1); } }
        tBot -= dt; if (tBot > 0) return; tBot = rnd(0.12, 0.3);
        const r = Math.random();
        if (r < 0.45 && eng.toque) { const p = { x: rnd(0, W), y: rnd(10, H) }; eng.toque(p); soltar.push({ t: rnd(0.08, 0.6), fn: () => { if (eng.solta) eng.solta(p); } }); }
        else if (r < 0.8 && ctx.defBotoes.length) { const d = pick(ctx.defBotoes); d.fn(true); if (d.segurar) soltar.push({ t: rnd(0.08, 0.9), fn: () => d.fn(false) }); }
        else if (eng.tecla) { const k = pick([' ', '1', '2', '3', '4', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']); eng.tecla(k, true); soltar.push({ t: rnd(0.06, 0.5), fn: () => eng.tecla(k, false) }); }
      };
      // (teste) window.__mjRapido: o tempo do jogo anda sem esperar a tela (50 ms por passo), para medir muitas partidas
      const lacoRapido = (P2, passo) => new Promise((ok) => { let tt = 0; const q = () => { if (!P2.aberto) { ok(); return; } for (let k = 0; k < 6; k++) { tt += 0.05; let fim = false; const c0 = performance.now(); try { fim = passo(0.05, tt); } catch (e) { console.warn('[Imóveis] minijogo:', e); fim = true; } window.__mjCusto = (window.__mjCusto || 0) + performance.now() - c0; window.__mjQuadros = (window.__mjQuadros || 0) + 1; if (fim) { ok(); return; } } setTimeout(q, 0); }; q(); });   // (__mjCusto: o tempo gasto no quadro, para medir)

      // ---- o placar no topo do canvas: o tempo (barra e segundos), feitos/meta e os erros (quadradinhos)
      function placar() {
        R(g, 0, 0, W, 9, 'rgba(10,16,26,.82)'); R(g, 0, 9, W, 1, 'rgba(0,0,0,.35)');
        const resta = Math.max(0, ctx.tempo - ctx.t), f = resta / ctx.tempo;
        R(g, 3, 3, 3, 3, '#f4f4f0'); R(g, 4, 2, 1, 1, '#f4f4f0'); barra(g, 9, 3, 44, 3, f, corPrazo(f), '#2a3442');
        texto(g, Math.ceil(resta), 56, 2, resta < 10 && Math.floor(ctx.tt * 3) % 2 ? '#ff5a4a' : '#f4f4f0');
        texto(g, ctx.pts + '/' + ctx.meta, W / 2, 2, ctx.pts >= ctx.meta ? '#8fe04a' : '#f2c230', 1, 'c');
        for (let i = 0; i < ctx.maxErros; i++) { const x = W - 10 - (ctx.maxErros - 1 - i) * 9; const usado = i < ctx.erros; R(g, x, 1, 7, 7, usado ? '#c8202e' : '#2a3442'); if (usado) texto(g, 'x', x + 2, 2, '#f4f4f0'); else R(g, x + 1, 2, 5, 5, '#1a2432'); }
      }
      function desenharTudo(dt) {
        g.save(); g.clearRect(0, 0, W, H);
        if (ctx.tremor > 0) { ctx.tremor -= dt; g.translate(Math.round(rnd(-1, 1)), Math.round(rnd(-1, 1))); }
        eng.desenha(g, dt);
        particulas(g, ctx.PT, dt);
        for (let i = ctx.FL.length - 1; i >= 0; i--) { const f = ctx.FL[i]; f.v -= dt; f.y -= dt * 14; if (f.v <= 0) { ctx.FL.splice(i, 1); continue; } texto(g, f.s, f.x, Math.round(f.y), f.cor, 1, 'c', '#14202e'); }
        g.restore();
        if (ctx.flashErro > 0) { g.fillStyle = 'rgba(200,32,46,' + (ctx.flashErro * 1.2).toFixed(2) + ')'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 3, W, 3); ctx.flashErro -= dt; }
        placar();
      }
      await (window.__mjRapido ? lacoRapido : laco)(P, (dt, tt) => {
        ctx.tt = tt;
        if (rodando()) {
          ctx.t += dt;
          if (window.__mjBot === 'bom' && eng.bot) eng.bot(dt); else if (window.__mjBot === 'aleatorio') botAleatorio(dt);
          else if (window.__mjBot === 'medio') { if (eng.bot && Math.random() < 0.45) eng.bot(dt); if (Math.random() < 0.12 * dt) { tBot = 0; botAleatorio(dt); } else for (let i = soltar.length - 1; i >= 0; i--) { soltar[i].t -= dt; if (soltar[i].t <= 0) { soltar[i].fn(); soltar.splice(i, 1); } } }
          eng.passo(dt);
          if (ctx.t >= ctx.tempo) ctx.terminar(!!eng.perdeNoTempo, eng.perdeNoTempo ? eng.perdeNoTempo : null);
        }
        desenharTudo(dt);
        if (tt < contagem) {
          g.fillStyle = 'rgba(8,12,20,.55)'; g.fillRect(0, 10, W, H - 10); const n = Math.ceil((contagem - tt) / 0.8);
          texto(g, n, W / 2, 52, '#f2c230', 6, 'c', '#14202e'); P.sub.textContent = T(TX.prepara) + ' ' + insTxt();
        } else if (!P.ins) { P.ins = true; P.sub.textContent = insTxt(); }
        const pad = controlePad(), novo = (i) => !!pad[i] && !padAntes[i], solto = (i) => !pad[i] && !!padAntes[i];
        if (pad.some((b) => b)) { if (rodando() && eng.pad) { if ([12, 13, 14, 15].some(novo)) ctx.teclado = true; eng.pad(novo, solto, pad); } }
        padAntes = pad;
        info.textContent = t(TX.hud, Math.ceil(Math.max(0, ctx.tempo - ctx.t)), ctx.pts, ctx.meta, ctx.erros, ctx.maxErros);
        return ctx.acabou;
      });
      document.removeEventListener('keydown', tecla); document.removeEventListener('keyup', tecla);
      if (eng.fim) { try { eng.fim(); } catch (e) { /* nada */ } }
      // o resultado
      let q = eng.q ? eng.q() : clamp(ctx.pts / ctx.meta, 0, 1) * (1 - 0.06 * ctx.erros);
      q = clamp(q, 0, 1); if (ctx.perdeu) q = Math.min(q, 0.3); if (desistiu) q = Math.min(q, 0.2);
      const R2 = o.resultado ? o.resultado(q) : { ok: q >= 0.75 ? 2 : q >= 0.4 ? 1 : 0, txt: '' };
      let linha = eng.resumo ? eng.resumo() : t(TX.rsFeitos, ctx.pts, ctx.meta);
      linha += ' · ' + t(TX.rsErros, ctx.erros, ctx.maxErros);
      if (desistiu) linha = T(TX.mDesistiu) + '\n' + linha;
      else if (ctx.perdeu && ctx.motivo) linha = T(TX[ctx.motivo] || ctx.motivo) + (ctx.erros >= ctx.maxErros ? ' ' + T(TX.mLimite) : '') + '\n' + linha;
      if (window.__mjBot) window.__MJ_FIM = { id, q, pts: ctx.pts, meta: ctx.meta, erros: ctx.erros, perdeu: ctx.perdeu, motivo: ctx.motivo };
      // (o veredito do lugar: a frase do atendimento de cada negócio no lugar da frase do balcão; o dinheiro gasto continua embaixo)
      const ver = VEREDITO[id === 'encher' && tema === 'bar' ? 'chope' : id], fr = ver && R2.din != null ? T(TX[ver[R2.ok]]) + R2.din : R2.txt;
      let tf = 0; await fechamento(P, R2.ok, linha + (fr ? '\n' + fr : ''), (dt) => { tf += dt; desenharTudo(dt); });
      return q;
    }

    return { jogar, escolher, _ENG: ENG, _SERV: SERV };
  }

  window.FutebolJS.registrarFase({ id: 'imoveisMinijogos', nome: 'Os minijogos dos imóveis', nucleoMinimo: '8.0.55', iniciar: async () => {}, criar, _tx: TX });
})();
