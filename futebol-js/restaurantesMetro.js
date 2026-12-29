/* =====================================================================
   FUTEBOL JS · restaurantesMetro.js · (8.0.16) OS TRÊS RESTAURANTES DA CIDADE GRANDE
   (8.1.2, pedido do Herick) FORA DO BRASIL: o barato serve comida típica e o caro alta cozinha de lá (comidasMetro.js), com os mesmos preços e efeitos;
   o japonês continua japonês. As posições usam lado() porque a planta pode vir espelhada (paisMetro.js).
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'restaurantesMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.rests) e o lojasMetro.js (a planta: restaurante(A) chama construir(A, { abrir })).
     Sem este arquivo o ponto 'rest' volta ao Restaurante da Orla antigo (cartão com 4 pratos).
   - O ponto 'rest' do mapa pergunta QUAL restaurante (M.restVar), do mais barato ao mais caro:
       'bra' CHAPA 10 ............ hamburgueria de balcão: pede e paga no caixa, retira a bandeja, leva para a mesa e devolve a bandeja
       'jap' SAKURA SUSHI ........ japonês: a anfitriã leva à mesa, o garçom anota, traz os pratos e a conta
       'ita' STELLA D’ORO ........ alta gastronomia italiana: maître, garçons, piano, adega, vinhos caros
   - O CARDÁPIO (#rtP): cada item tem pixel art própria (40 x 40, 4 estados: cheio, comendo, quase, vazio), preço e etiquetas. Um pedido
     é UM prato (ou um prato PARA DOIS) e, se quiser, uma bebida e uma sobremesa. Sozinho: os itens "para dois" ficam trancados. Com quem
     foi junto (companhia.js): os itens individuais são pedidos em dobro (o preço aparece x2) e os "para dois" liberam.
   - OS EFEITOS (pedido do Herick: prato caro tem que valer a pena): quanto mais caro o prato, maior o efeito no PRÓXIMO jogo
     (Espectros.buff no jogo.js: +5% a +25% de resistência, força, velocidade, chute, passe, efeito ou recuperação). Um efeito por vez
     (o novo troca o antigo); vale para a próxima partida e vence no fim do dia seguinte. Os lanches pesados dão "refeição pesada".
   - A CENA: balcão (bra): caixa, senha, retirada, bandeja nas mãos, mesa, comer, devolver a bandeja. Mesa (jap, ita): a anfitriã leva
     à mesa reservada do jogador, o garçom traz o cardápio, anota, traz os pratos (e serve o vinho), a sobremesa e a conta.
     Quem foi junto senta na frente, come junto e reage ao lugar, à comida, ao vinho e à sobremesa (REA: uma fala por pessoa e por casa).
   - O MOVIMENTO: clientes entram, pedem, sentam, comem e vão embora (sozinhos ou em dupla); no balcão fazem fila no caixa, esperam a
     senha e devolvem a bandeja; nas casas com garçom, ele anota, serve e limpa as mesas. Grade de 0,2 m com A* e desvio de quem cruza
     (o mesmo motor do ctVida.js). A mesa do jogador é reservada (ninguém senta) e fica na fileira do sul, de frente para a câmera.
   - (8.0.32, pedido do Herick) A SAÍDA NO CORDÃO (Sakura e Stella): um vão largo a oeste do púlpito, com pedestais altos, a placa SAÍDA
     e a passadeira verde até a porta. Quem vai embora sai por ali (sairPassos) e quem chega entra pelo portão do púlpito (pelaEntrada),
     para não se embolarem no mesmo portão. A trava do jogador (antes de pedir a mesa) continua valendo para a largura toda.
   - DESEMPENHO: os corpos dos clientes são montados no entrou (com a tela preta) e reaproveitados (L.pool); sentado e entre uma garfada e
     outra o boneco congela (tipo 'senta' sem poseFn); um material por (prato, estado), texturas descartadas no saiu; 2 luzes por casa.
   - Salva em metro.rests = { visitas: { bra, jap, ita }, senha } e o efeito em espectros.buff.
   - (8.0.53, pedido do Herick) STELLA D’ORO: a ENTRADA (púlpito, portão e tapete vermelho) foi para o oeste, longe da SAÍDA (pl.entra:
     quem chega nasce ali). Os garçons esperam 1,6 s depois de uma tarefa antes de voltar ao aparador e, voltando, não pegam mesa de trás.
   (8.1.1, pedido do Herick) STELLA D’ORO e SAKURA: três lugares separados — a porta por onde ele chega no meio, o portão de quem entra
     (maître/anfitriã) de um lado e o vão verde da SAÍDA do outro, tão longe quanto; quem sai pelo vão vai embora pela porta da saída
     (pl.sai). As plantas da frente só nos cantos.
   - (8.4.22) falas da Violeta, do Índigo e do Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)];
  const cot = (b, ax, az) => { try { usarCotovelo(b, ax, az); } catch (e) { /* sem cotovelo */ } };
  const cab = (m, v) => { try { usarCabeca(m, v); } catch (e) { /* sem cabeça */ } };
  const VARS = ['bra', 'jap', 'ita'];
  const ABRE = { bra: 6, jap: 11, ita: 12 };                             // a hora em que cada casa abre (o mapa fecha tudo às 22h30)
  const HORAS = { bra: 0.5, jap: 1, ita: 1.5 };                          // quanto tempo leva a refeição

  // ------------------------------------------------------------------ textos
  const TX = {
    nome: { bra: X('Chapa 10', 'Chapa 10', 'Chapa 10', 'Chapa 10', 'Chapa 10'), jap: X('Sakura Sushi', 'Sakura Sushi', 'Sakura Sushi', 'Sakura Sushi', 'Sakura Sushi'), ita: X('Stella d’Oro', 'Stella d’Oro', 'Stella d’Oro', 'Stella d’Oro', 'Stella d’Oro') },
    sub: { bra: X('hambúrguer, batata e milk-shake · o mais barato', 'burgers, fries and milkshakes · the cheapest', 'hamburguesas, papas y batidos · el más barato', 'hamburger, patatine e frappè · il più economico', 'burgers, frites et milk-shakes · le moins cher'),
      jap: X('sushi, lámen e combinados · pratos que ajudam no jogo', 'sushi, ramen and platters · dishes that help on match day', 'sushi, ramen y combinados · platos que ayudan en el partido', 'sushi, ramen e misti · piatti che aiutano in partita', 'sushis, ramen et plateaux · des plats qui aident en match'),
      ita: X('alta gastronomia italiana e vinhos · o mais caro', 'Italian fine dining and wines · the most expensive', 'alta cocina italiana y vinos · el más caro', 'alta cucina italiana e vini · il più caro', 'haute gastronomie italienne et vins · le plus cher') },
    qual: X('Qual restaurante?', 'Which restaurant?', '¿Qué restaurante?', 'Quale ristorante?', 'Quel restaurant ?'),
    abreAs: X('abre às {0}h', 'opens at {0}:00', 'abre a las {0}h', 'apre alle {0}', 'ouvre à {0} h'),
    cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    // quem trabalha lá
    nCaixa: X('Caixa', 'Cashier', 'Cajera', 'Cassiera', 'Caissière'), nChapa: X('Chapeiro', 'Grill cook', 'Parrillero', 'Cuoco alla piastra', 'Cuisinier'), nEntrega: X('Atendente', 'Counter staff', 'Empleado', 'Addetto', 'Employé'),
    nAnf: X('Anfitriã', 'Hostess', 'Anfitriona', 'Hostess', 'Hôtesse'), nMaitre: X('Maître', 'Maître d’', 'Maître', 'Maître', 'Maître d’hôtel'), nGarcom: X('Garçom', 'Waiter', 'Mesero', 'Cameriere', 'Serveur'), nGarconete: X('Garçonete', 'Waitress', 'Mesera', 'Cameriera', 'Serveuse'),
    nSushi: X('Sushiman', 'Sushi chef', 'Sushiman', 'Sushiman', 'Chef sushi'), nPiano: X('Pianista', 'Pianist', 'Pianista', 'Pianista', 'Pianiste'), nCli: X('Cliente', 'Customer', 'Cliente', 'Cliente', 'Client'),
    // as ações
    aPedir: X('Fazer o pedido', 'Order', 'Hacer el pedido', 'Ordina', 'Commander'), aMesa: X('Pedir uma mesa', 'Ask for a table', 'Pedir una mesa', 'Chiedi un tavolo', 'Demander une table'),
    // o balcão (bra)
    cxOi: X('O que vai ser hoje?', 'What will it be today?', '¿Qué va a ser hoy?', 'Cosa prendi oggi?', 'Ce sera quoi aujourd’hui ?'),
    cxOk: X('Pedido {0}! É só retirar ali no balcão do lado.', 'Order {0}! Just pick it up at the counter over there.', '¡Pedido {0}! Se retira ahí en el mostrador de al lado.', 'Ordine {0}! Si ritira lì al banco accanto.', 'Commande {0} ! C’est à retirer au comptoir juste à côté.'),
    retOk: X('Pedido {0}! Bom apetite!', 'Order {0}! Enjoy!', '¡Pedido {0}! ¡Buen provecho!', 'Ordine {0}! Buon appetito!', 'Commande {0} ! Bon appétit !'),
    // a mesa (jap, ita)
    mesaQ: X('Olá! Mesa para quantas pessoas?', 'Hello! A table for how many?', '¡Hola! ¿Mesa para cuántas personas?', 'Salve! Un tavolo per quante persone?', 'Bonjour ! Une table pour combien de personnes ?'),
    mesa1: X('Mesa para um', 'Table for one', 'Mesa para uno', 'Tavolo per uno', 'Table pour un'), mesa2: X('Mesa para dois', 'Table for two', 'Mesa para dos', 'Tavolo per due', 'Table pour deux'),
    agoraNao: X('Agora não', 'Not now', 'Ahora no', 'Non adesso', 'Pas maintenant'),
    porAqui: X('Por aqui, por favor.', 'This way, please.', 'Por aquí, por favor.', 'Da questa parte, prego.', 'Par ici, je vous en prie.'),
    gOi: X('Com licença. Aqui está o cardápio.', 'Excuse me. Here is the menu.', 'Con permiso. Aquí está la carta.', 'Con permesso. Ecco il menù.', 'Excusez-moi. Voici la carte.'),
    gOk: X('Ótima escolha! Já volto.', 'Great choice! I’ll be right back.', '¡Excelente elección! Ya vuelvo.', 'Ottima scelta! Torno subito.', 'Excellent choix ! Je reviens tout de suite.'),
    gServe: X('Com licença. Bom apetite!', 'Here you go. Enjoy your meal!', 'Con permiso. ¡Buen provecho!', 'Ecco a voi. Buon appetito!', 'Voici. Bon appétit !'),
    gVinho: X('Posso servir o vinho?', 'May I pour the wine?', '¿Puedo servir el vino?', 'Posso versare il vino?', 'Puis-je servir le vin ?'),
    gDoce: X('E a sobremesa.', 'And the dessert.', 'Y el postre.', 'Ed ecco il dolce.', 'Et le dessert.'),
    gConta: X('A conta: {0} fakes.', 'The check: {0} fakes.', 'La cuenta: {0} fakes.', 'Il conto: {0} fakes.', 'L’addition : {0} fakes.'),
    gTchau: X('Agradecemos a visita! Até a próxima.', 'Thank you for coming! See you next time.', '¡Gracias por la visita! Hasta la próxima.', 'Grazie della visita! Alla prossima.', 'Merci de votre visite ! À la prochaine.'),
    gSemPedido: X('Sem problema. Fico por perto se precisar.', 'No problem. I’ll be around if you need me.', 'No hay problema. Estoy cerca si me necesitas.', 'Nessun problema. Sono qui vicino se serve.', 'Aucun souci. Je reste dans le coin si besoin.'),
    saida: X('SAÍDA', 'EXIT', 'SALIDA', 'USCITA', 'SORTIE'),   // (8.0.32) a placa do vão de saída do cordão
    fechado: X('Ainda não abrimos. A casa abre às {0}h.', 'We’re not open yet. We open at {0}:00.', 'Todavía no abrimos. Abrimos a las {0}h.', 'Non siamo ancora aperti. Apriamo alle {0}.', 'Nous ne sommes pas encore ouverts. Ouverture à {0} h.'),
    ocupada: X('A sua mesa está sendo arrumada. Só um instante!', 'Your table is being set. Just a moment!', 'Tu mesa se está preparando. ¡Un momento!', 'Stiamo preparando il tuo tavolo. Un attimo!', 'Votre table est en préparation. Un instant !'),
    // o cardápio
    cPratos: X('Pratos', 'Dishes', 'Platos', 'Piatti', 'Plats'), cDuo: X('Para dois', 'For two', 'Para dos', 'Per due', 'Pour deux'), cBeb: X('Bebidas', 'Drinks', 'Bebidas', 'Bevande', 'Boissons'), cDoce: X('Sobremesas', 'Desserts', 'Postres', 'Dolci', 'Desserts'),
    temFakes: X('Você tem {0} fakes', 'You have {0} fakes', 'Tienes {0} fakes', 'Hai {0} fakes', 'Tu as {0} fakes'),
    comQuem: X('Pedido para você e {0}: os itens individuais vêm em dobro.', 'Order for you and {0}: single items come doubled.', 'Pedido para ti y {0}: los platos individuales vienen por dos.', 'Ordine per te e {0}: i piatti singoli sono doppi.', 'Commande pour toi et {0} : les plats individuels sont doublés.'),
    escolher: X('Escolher', 'Choose', 'Elegir', 'Scegli', 'Choisir'), tirar: X('Tirar', 'Remove', 'Quitar', 'Togli', 'Retirer'),
    soCom: X('Só com companhia', 'Only with company', 'Solo con compañía', 'Solo in compagnia', 'Seulement à deux'),
    pedir: X('Pedir · {0} fakes', 'Order · {0} fakes', 'Pedir · {0} fakes', 'Ordina · {0} fakes', 'Commander · {0} fakes'), escolhaPrato: X('Escolha um prato', 'Choose a dish', 'Elige un plato', 'Scegli un piatto', 'Choisis un plat'),
    faltam: X('Faltam {0} fakes', '{0} fakes short', 'Faltan {0} fakes', 'Mancano {0} fakes', 'Il manque {0} fakes'),
    cada: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), dobro: X('2 x {0} = {1} fakes', '2 x {0} = {1} fakes', '2 x {0} = {1} fakes', '2 x {0} = {1} fakes', '2 x {0} = {1} fakes'),
    tSaud: X('Saudável', 'Healthy', 'Saludable', 'Sano', 'Sain'), tPesado: X('Pesado', 'Heavy', 'Pesado', 'Pesante', 'Lourd'), tEnche: X('Mata a fome', 'Fills you up', 'Quita el hambre', 'Ti sazia', 'Cale bien'), tLeve: X('Leve', 'Light', 'Ligero', 'Leggero', 'Léger'), tDuo: X('Para dois', 'For two', 'Para dos', 'Per due', 'Pour deux'),
    efAtivo: X('Efeito ativo: {0} (o pedido novo troca este)', 'Active effect: {0} (a new order replaces it)', 'Efecto activo: {0} (el pedido nuevo lo reemplaza)', 'Effetto attivo: {0} (il nuovo ordine lo sostituisce)', 'Effet actif : {0} (la nouvelle commande le remplace)'),
    at: { resistencia: X('Resistência', 'Stamina', 'Resistencia', 'Resistenza', 'Endurance'), forca: X('Força', 'Strength', 'Fuerza', 'Forza', 'Force'), velocidade: X('Velocidade', 'Speed', 'Velocidad', 'Velocità', 'Vitesse'), chute: X('Chute', 'Shooting', 'Tiro', 'Tiro', 'Tir'), passe: X('Passe', 'Passing', 'Pase', 'Passaggio', 'Passe'), efeito: X('Efeito', 'Curve', 'Efecto', 'Effetto', 'Effet'), recuperacao: X('Recuperação', 'Recovery', 'Recuperación', 'Recupero', 'Récupération') },
    // o resultado
    rTit: X('Refeição', 'Meal', 'Comida', 'Pasto', 'Repas'),
    rComeu: X('Você pediu: {0}.', 'You ordered: {0}.', 'Pediste: {0}.', 'Hai ordinato: {0}.', 'Tu as commandé : {0}.'),
    rEfeito: X('Efeito: {0} no próximo jogo (vale até amanhã).', 'Effect: {0} in the next match (lasts until tomorrow).', 'Efecto: {0} en el próximo partido (vale hasta mañana).', 'Effetto: {0} nella prossima partita (vale fino a domani).', 'Effet : {0} au prochain match (valable jusqu’à demain).'),
    rPesado: X('Refeição pesada: a sua saúde cai um pouco.', 'Heavy meal: your health drops a little.', 'Comida pesada: tu salud baja un poco.', 'Pasto pesante: la tua salute cala un po’.', 'Repas lourd : ta santé baisse un peu.'),
    rSaud: X('Refeição saudável.', 'Healthy meal.', 'Comida saludable.', 'Pasto sano.', 'Repas sain.'),
    rTotal: X('Total: {0} fakes.', 'Total: {0} fakes.', 'Total: {0} fakes.', 'Totale: {0} fakes.', 'Total : {0} fakes.'),
    semGrana: X('Com {0} fakes não dá para esse pedido.', '{0} fakes is not enough for this order.', 'Con {0} fakes no alcanza para ese pedido.', 'Con {0} fakes non basta per questo ordine.', 'Avec {0} fakes, ça ne suffit pas pour cette commande.'),
    semMesa: X('Vou comer em pé mesmo.', 'I’ll just eat standing up.', 'Voy a comer de pie nomás.', 'Mangio in piedi.', 'Je vais manger debout.'),
    letBra: X('PEÇA AQUI', 'ORDER HERE', 'PIDE AQUÍ', 'ORDINA QUI', 'COMMANDEZ ICI'), letRet: X('RETIRADA', 'PICK-UP', 'RETIRO', 'RITIRO', 'RETRAIT'), letBand: X('BANDEJAS', 'TRAYS', 'BANDEJAS', 'VASSOI', 'PLATEAUX'), letAdega: X('ADEGA', 'CELLAR', 'BODEGA', 'CANTINA', 'CAVE'),
  };

  // ------------------------------------------------------------------ A PIXEL ART (40 x 40). Cada item: a louça (base) e a comida (por cima).
  //   Os 4 estados saem sozinhos: a comida é desenhada inteira e depois "comida" da direita para a esquerda (pratos) ou de cima para baixo
  //   (bebidas); no fim sobram migalhas / o fundo do copo.
  const N = 40;
  function pintor(g) {
    const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const e = (c, cx, cy, rx, ry) => { g.fillStyle = c; for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); g.fillRect(cx - hw, cy + y, hw * 2 + 1, 1); } };
    const p = (c, L) => { g.fillStyle = c; for (const [x, y] of L) g.fillRect(x, y, 1, 1); };
    const l = (c, x0, y0, x1, y1) => { g.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };
    return { r, e, p, l };
  }
  // as louças (o que fica quando a comida acaba)
  const LOUCA = {
    prato: (q) => { q.e('#b8b4ac', 20, 22, 18, 15); q.e('#f8f6f0', 20, 20, 18, 15); q.e('#e6e2da', 20, 20, 14, 11); q.e('#f4f2ec', 20, 20, 13, 10); },
    pratoPreto: (q) => { q.e('#14161a', 20, 22, 18, 15); q.e('#2a2c32', 20, 20, 18, 15); q.e('#3a3c44', 20, 20, 14, 11); q.e('#30323a', 20, 20, 13, 10); },
    tigela: (q) => { q.e('#7a2a22', 20, 22, 17, 15); q.e('#b83a2e', 20, 20, 17, 15); q.e('#1c1c1f', 20, 20, 14, 12); q.e('#e8dcc0', 20, 20, 13, 11); },
    tigelaBranca: (q) => { q.e('#b8b4ac', 20, 22, 17, 15); q.e('#f8f6f0', 20, 20, 17, 15); q.e('#d8d4cc', 20, 20, 14, 12); q.e('#eeeae2', 20, 20, 13, 11); },
    tabua: (q) => { q.r('#5a3a22', 3, 10, 34, 24); q.r('#8a5a3a', 3, 8, 34, 24); for (let y = 11; y < 31; y += 5) q.r('#7a4e30', 4, y, 32, 1); q.r('#6a4428', 3, 8, 34, 1); },
    papel: (q) => { q.r('#c9c4b8', 5, 9, 30, 26); q.r('#f8f6f0', 5, 7, 30, 26); for (let y = 8; y < 32; y += 6) for (let x = 6 + ((y / 6) % 2) * 3; x < 34; x += 6) q.r('#e8a0a0', x, y, 3, 3); },
    bandeja: (q) => { q.r('#6a2a22', 1, 7, 38, 29); q.r('#c8352b', 1, 5, 38, 29); q.r('#a82a22', 3, 7, 34, 25); q.r('#b8302a', 4, 8, 32, 23); },
    barca: (q) => { q.r('#5a3a22', 4, 14, 32, 18); q.r('#8a5a3a', 4, 12, 32, 18); q.r('#8a5a3a', 1, 14, 4, 12); q.r('#8a5a3a', 35, 14, 4, 12); q.r('#6a4428', 0, 16, 2, 8); q.r('#6a4428', 38, 16, 2, 8); q.r('#7a4e30', 5, 20, 30, 1); q.r('#6a4428', 4, 12, 32, 1); q.l('#5a3a22', 2, 12, 0, 8); q.l('#5a3a22', 37, 12, 39, 8); },
    nada: () => {},
  };
  // os copos (vistos de lado): devolvem a caixa do líquido [x, y0, w, y1] para o estado esvaziar de cima para baixo
  const COPO = {
    copo: (q) => { q.r('#c9d4de', 12, 8, 16, 28); q.r('#eef4f8', 13, 8, 14, 27); q.r('#c9d4de', 12, 35, 16, 1); return [14, 11, 12, 34]; },
    alto: (q) => { q.r('#c9d4de', 13, 6, 14, 30); q.r('#eef4f8', 14, 6, 12, 29); q.r('#c9d4de', 13, 35, 14, 1); return [15, 10, 10, 34]; },
    taca: (q) => { q.r('#c9d4de', 19, 24, 2, 10); q.r('#c9d4de', 13, 34, 14, 2); q.e('#c9d4de', 20, 14, 9, 10); q.e('#eef4f8', 20, 13, 8, 9); q.r('#eef4f8', 12, 4, 17, 6); q.r('#c9d4de', 11, 4, 1, 8); q.r('#c9d4de', 28, 4, 1, 8); return [12, 9, 17, 23]; },
    xicara: (q) => { q.e('#b8b4ac', 20, 33, 15, 4); q.e('#f8f6f0', 20, 32, 15, 4); q.r('#d8d4cc', 10, 16, 20, 15); q.r('#f8f6f0', 11, 16, 18, 14); q.r('#d8d4cc', 30, 19, 4, 2); q.r('#d8d4cc', 33, 20, 2, 6); q.r('#d8d4cc', 30, 25, 4, 2); return [12, 18, 16, 29]; },
    garrafa: (q) => { q.r('#1f3a2e', 15, 2, 6, 10); q.r('#c9a43a', 15, 2, 6, 3); q.r('#16281f', 11, 12, 14, 25); q.r('#1f3a2e', 12, 12, 12, 24); q.r('#f2ead0', 12, 20, 12, 10); q.r('#8a2a2a', 13, 22, 10, 2); q.r('#c9a43a', 13, 26, 10, 1); q.r('#c9d4de', 28, 30, 1, 5); q.r('#c9d4de', 25, 35, 8, 1); q.e('#eef4f8', 29, 25, 4, 5); return [26, 24, 7, 29]; },
  };
  // a comida de cada item (por cima da louça). q = pintor
  const ARTE = {
    // ---- Chapa 10
    smash: ['papel', (q) => { q.e('#5a3a1a', 20, 30, 13, 3); q.r('#d89a4a', 7, 27, 26, 4); q.r('#3a2412', 6, 23, 28, 4); q.r('#5a3a22', 7, 23, 26, 1); q.r('#f2c230', 5, 21, 30, 3); q.p('#f2c230', [[8, 24], [9, 25], [30, 24], [31, 25]]); q.r('#4f9a3f', 6, 19, 28, 2); q.p('#3a7a2e', [[9, 19], [15, 20], [22, 19], [28, 20]]); q.e('#d89a4a', 20, 17, 13, 6); q.r('#f8f6f0', 6, 18, 28, 1); q.e('#e8b060', 20, 15, 11, 4); q.p('#f8ecc8', [[14, 13], [19, 12], [24, 14], [17, 16], [27, 16], [11, 16]]); }],
    duplo: ['papel', (q) => { q.e('#5a3a1a', 20, 32, 13, 3); q.r('#d89a4a', 7, 29, 26, 4); q.r('#3a2412', 6, 25, 28, 4); q.r('#f2c230', 5, 24, 30, 2); q.r('#3a2412', 6, 20, 28, 4); q.r('#5a3a22', 7, 20, 26, 1); q.r('#f2c230', 5, 19, 30, 2); q.p('#f2c230', [[8, 21], [31, 21], [30, 26]]); q.r('#b8322a', 5, 17, 30, 2); q.p('#e8a0a0', [[8, 17], [14, 18], [20, 17], [26, 18], [32, 17]]); q.e('#d89a4a', 20, 14, 13, 6); q.e('#e8b060', 20, 12, 11, 4); q.p('#f8ecc8', [[14, 10], [19, 9], [24, 11], [17, 13], [27, 13], [11, 13]]); }],
    frango: ['papel', (q) => { q.e('#5a3a1a', 20, 30, 13, 3); q.r('#d89a4a', 7, 27, 26, 4); q.r('#e8a030', 4, 22, 32, 5); q.p('#c87a18', [[6, 23], [10, 25], [15, 23], [21, 25], [27, 23], [32, 25], [18, 22]]); q.p('#f8d070', [[8, 22], [13, 24], [24, 22], [30, 24]]); q.r('#f8f6f0', 7, 21, 26, 1); q.r('#4f9a3f', 6, 19, 28, 2); q.r('#c8352b', 9, 18, 6, 1); q.r('#c8352b', 22, 18, 6, 1); q.e('#d89a4a', 20, 16, 13, 6); q.e('#e8b060', 20, 14, 11, 4); q.p('#f8ecc8', [[14, 12], [19, 11], [24, 13], [17, 15], [27, 15]]); }],
    batata: ['papel', (q) => { for (let i = 0; i < 9; i++) { const x = 9 + i * 2.6, h = 13 + ((i * 5) % 7); q.r('#f2c230', Math.round(x), 22 - h, 2, h); q.r('#d8a420', Math.round(x) + 1, 22 - h, 1, h); } q.r('#a82a22', 8, 20, 24, 15); q.r('#c8352b', 9, 19, 22, 15); q.r('#f8f6f0', 15, 24, 10, 5); q.r('#c8352b', 17, 26, 6, 1); q.p('#f2c230', [[10, 18], [14, 18], [22, 18], [27, 18], [30, 18]]); }],
    salada: ['tigelaBranca', (q) => { q.e('#4f9a3f', 20, 20, 12, 10); q.p('#3a7a2e', [[12, 16], [16, 13], [22, 12], [27, 15], [29, 21], [25, 27], [17, 28], [11, 23], [19, 19], [23, 23]]); q.p('#7ac85a', [[14, 19], [18, 15], [24, 17], [26, 24], [15, 25], [21, 26]]); q.e('#c8352b', 13, 23, 2, 2); q.e('#c8352b', 27, 18, 2, 2); q.e('#f2c230', 24, 26, 1, 1); for (const [x, y] of [[15, 14], [19, 17], [22, 21]]) { q.r('#e8c088', x, y, 7, 3); q.r('#8a5a2a', x + 1, y, 1, 3); q.r('#8a5a2a', x + 4, y, 1, 3); } }],
    combo: ['bandeja', (q) => { for (const x of [6, 22]) { q.e('#5a3a1a', x + 6, 23, 6, 2); q.r('#d89a4a', x, 21, 12, 2); q.r('#3a2412', x - 1, 19, 14, 2); q.r('#f2c230', x - 1, 18, 14, 1); q.r('#4f9a3f', x, 17, 12, 1); q.e('#d89a4a', x + 6, 15, 6, 3); q.e('#e8b060', x + 6, 14, 5, 2); } for (let i = 0; i < 6; i++) q.r('#f2c230', 14 + i * 2, 25 - ((i * 3) % 4), 2, 5 + ((i * 3) % 4)); q.r('#c8352b', 13, 28, 14, 5); q.r('#f8f6f0', 6, 26, 5, 6); q.r('#e8742a', 7, 27, 3, 4); q.r('#f8f6f0', 29, 26, 5, 6); q.r('#e8742a', 30, 27, 3, 4); q.r('#c8352b', 8, 24, 1, 3); q.r('#c8352b', 31, 24, 1, 3); }],
    brownie: ['prato', (q) => { q.r('#3a2010', 11, 19, 15, 9); q.r('#5a3018', 11, 17, 15, 9); q.p('#3a2010', [[13, 19], [17, 21], [21, 18], [23, 23], [15, 24]]); q.p('#8a5a2a', [[14, 22], [20, 20], [22, 25]]); q.e('#f8f0d8', 25, 15, 5, 5); q.e('#fffaf0', 24, 14, 3, 3); q.l('#5a3018', 22, 12, 28, 17); q.l('#5a3018', 24, 11, 29, 14); q.e('#c8352b', 26, 10, 1, 1); }],
    // ---- Sakura Sushi
    temaki: ['pratoPreto', (q) => { for (let i = 0; i < 14; i++) q.r('#1c2a22', 13 + Math.round(i * 0.45), 16 + i, 14 - i, 1); q.p('#2f4a3a', [[15, 18], [17, 22], [19, 26], [22, 19]]); q.e('#f8f6f0', 20, 14, 8, 4); q.p('#e0dcd0', [[15, 13], [18, 15], [22, 12], [25, 14]]); q.e('#f08a50', 18, 11, 4, 3); q.e('#f08a50', 23, 12, 3, 3); q.p('#f8c0a0', [[16, 10], [18, 12], [23, 11], [25, 13]]); q.r('#4f9a3f', 20, 8, 2, 4); q.p('#e8742a', [[13, 12], [14, 11], [27, 13]]); }],
    combinado: ['tabua', (q) => { for (const [x, c1, c2] of [[6, '#f08a50', '#f8c0a0'], [14, '#c8352b', '#e87060'], [22, '#f08a50', '#f8c0a0']]) { q.r('#f8f6f0', x, 12, 6, 7); q.r(c1, x, 10, 6, 6); q.l(c2, x + 1, 11, x + 4, 14); } for (const x of [6, 13, 20, 27]) { q.e('#1c2a22', x + 3, 26, 3, 3); q.e('#f8f6f0', x + 3, 26, 2, 2); q.r(x % 2 ? '#f08a50' : '#4f9a3f', x + 2, 25, 2, 2); } q.e('#7ac85a', 32, 13, 2, 2); q.e('#f0a8b8', 32, 19, 2, 1); }],
    sashimi: ['pratoPreto', (q) => { q.e('#4f9a3f', 12, 15, 5, 4); q.p('#3a7a2e', [[10, 14], [13, 16], [12, 12]]); for (let i = 0; i < 4; i++) { q.r('#c8352b', 10 + i * 4, 19 + (i % 2), 4, 8); q.r('#e87060', 11 + i * 4, 20 + (i % 2), 1, 6); } for (let i = 0; i < 3; i++) { q.r('#f08a50', 20 + i * 4, 11 + (i % 2), 4, 8); q.l('#f8c0a0', 20 + i * 4, 13 + (i % 2), 23 + i * 4, 16 + (i % 2)); } q.e('#7ac85a', 29, 24, 2, 2); q.e('#f8f6f0', 26, 27, 2, 1); }],
    yakisoba: ['prato', (q) => { q.e('#d8a040', 20, 20, 12, 9); for (let i = 0; i < 9; i++) q.l('#b87a20', 10 + i * 2, 14 + ((i * 3) % 6), 13 + i * 2, 25 - ((i * 5) % 6)); for (let i = 0; i < 6; i++) q.l('#f0c870', 11 + i * 3, 24 - ((i * 2) % 5), 15 + i * 3, 16 + ((i * 3) % 4)); q.p('#4f9a3f', [[13, 17], [14, 17], [22, 15], [23, 15], [26, 22], [17, 25], [18, 25]]); q.p('#e8742a', [[16, 20], [17, 20], [24, 19], [20, 24], [28, 18]]); q.r('#8a5a3a', 18, 17, 4, 2); q.r('#8a5a3a', 23, 23, 4, 2); }],
    lamen: ['tigela', (q) => { q.e('#c88a3a', 20, 20, 12, 10); q.e('#d8a050', 20, 19, 10, 8); for (let i = 0; i < 6; i++) q.l('#f8e0a0', 12 + i * 3, 22 - (i % 3), 15 + i * 3, 17 + (i % 2)); q.e('#f8f6f0', 14, 16, 3, 3); q.e('#f2a020', 14, 16, 1, 1); q.e('#f8f6f0', 15, 23, 3, 3); q.e('#f2a020', 15, 23, 1, 1); q.r('#1c2a22', 24, 11, 5, 7); q.r('#d08a70', 22, 21, 7, 4); q.r('#a86048', 22, 22, 7, 1); q.p('#4f9a3f', [[19, 14], [20, 15], [21, 13], [19, 26], [22, 27]]); q.e('#f8f6f0', 27, 24, 1, 1); q.p('#e87090', [[27, 24]]); }],
    tempura: ['prato', (q) => { for (const [x, y, w, h] of [[9, 13, 12, 5], [14, 18, 14, 5], [10, 23, 11, 4], [20, 12, 9, 4]]) { q.r('#e8b040', x, y, w, h); q.p('#c88a20', [[x + 1, y + 1], [x + 4, y + 3], [x + 7, y + 1], [x + w - 2, y + 3]]); q.p('#f8d880', [[x + 2, y], [x + 6, y + 2], [x + w - 3, y]]); } q.r('#e8742a', 21, 18, 6, 1); q.r('#4f9a3f', 9, 17, 3, 1); q.e('#3a2412', 28, 25, 4, 3); q.e('#5a3a1a', 28, 24, 3, 2); }],
    chef: ['tabua', (q) => { for (const [x, c1, c2] of [[5, '#f08a50', '#f8c0a0'], [12, '#c8352b', '#e87060'], [19, '#f8f0e0', '#e0d8c8'], [26, '#f08a50', '#f8c0a0']]) { q.r('#f8f6f0', x, 12, 6, 6); q.r(c1, x, 10, 6, 5); q.l(c2, x + 1, 11, x + 4, 13); } for (const [x, c] of [[5, '#e8742a'], [11, '#f2c230'], [17, '#c8352b'], [23, '#4f9a3f'], [29, '#e8742a']]) { q.r('#1c2a22', x, 20, 5, 6); q.r('#f8f6f0', x + 1, 21, 3, 4); q.r(c, x + 1, 20, 3, 2); } q.e('#7ac85a', 34, 29, 2, 2); q.e('#f0a8b8', 8, 30, 3, 1); q.p('#f2c230', [[20, 9], [21, 9], [22, 10]]); }],
    barcaJ: ['barca', (q) => { for (const [x, c1] of [[6, '#f08a50'], [12, '#c8352b'], [18, '#f08a50'], [24, '#c8352b'], [30, '#f8f0e0']]) { q.r('#f8f6f0', x, 15, 5, 5); q.r(c1, x, 14, 5, 3); } for (const [x, c] of [[6, '#4f9a3f'], [11, '#e8742a'], [16, '#f2c230'], [21, '#4f9a3f'], [26, '#e8742a'], [31, '#c8352b']]) { q.e('#1c2a22', x + 2, 25, 2, 2); q.r('#f8f6f0', x + 1, 24, 2, 2); q.p(c, [[x + 1, 24]]); } q.e('#7ac85a', 3, 20, 1, 2); q.e('#f0a8b8', 36, 20, 1, 2); }],
    mochi: ['prato', (q) => { q.e('#e8a0b8', 13, 21, 5, 4); q.e('#f8c8d8', 12, 20, 3, 2); q.e('#a8d088', 21, 16, 5, 4); q.e('#c8e8a8', 20, 15, 3, 2); q.e('#f0ece0', 26, 23, 5, 4); q.e('#fffaf0', 25, 22, 3, 2); q.p('#4f9a3f', [[30, 15], [31, 14], [32, 15]]); }],
    matcha: ['tigelaBranca', (q) => { q.e('#8ab860', 17, 19, 6, 5); q.e('#a8d080', 16, 18, 4, 3); q.e('#8ab860', 24, 22, 5, 4); q.e('#a8d080', 23, 21, 3, 2); q.r('#8a5a2a', 26, 12, 2, 8); q.p('#3a2412', [[19, 24], [22, 17], [27, 25]]); }],
    // ---- Stella d’Oro
    burrata: ['prato', (q) => { q.e('#c8352b', 13, 22, 4, 3); q.e('#e86050', 12, 21, 2, 1); q.e('#c8352b', 27, 23, 4, 3); q.e('#e86050', 26, 22, 2, 1); q.e('#f2c230', 26, 14, 3, 2); q.e('#f8f6f0', 20, 18, 7, 6); q.e('#ffffff', 19, 16, 4, 3); q.p('#e0dcd0', [[23, 20], [17, 21], [21, 22]]); q.p('#4f9a3f', [[19, 12], [20, 11], [21, 12], [15, 26], [16, 27], [24, 27]]); q.l('#8a9a3a', 12, 15, 16, 17); q.l('#8a9a3a', 24, 25, 28, 27); q.p('#1c1c1f', [[18, 18], [22, 16], [20, 21]]); }],
    tagliatelle: ['prato', (q) => { q.e('#e8c870', 20, 20, 11, 9); for (let i = 0; i < 8; i++) q.l('#c8a040', 11 + i * 2, 15 + ((i * 3) % 7), 15 + i * 2, 25 - ((i * 2) % 6)); for (let i = 0; i < 5; i++) q.l('#f8e098', 12 + i * 4, 23 - (i % 3), 15 + i * 4, 16 + (i % 2)); q.e('#8a3a22', 20, 19, 6, 5); q.p('#5a2412', [[17, 18], [20, 21], [23, 18], [21, 16]]); q.p('#c8552b', [[18, 20], [22, 20], [19, 17]]); q.p('#f8f6f0', [[19, 19], [21, 18], [22, 21], [18, 16]]); q.p('#4f9a3f', [[20, 14], [21, 13], [19, 13]]); }],
    risoto: ['prato', (q) => { q.e('#e8dcb8', 20, 20, 11, 9); q.p('#c8bc98', [[13, 17], [16, 14], [21, 13], [26, 16], [28, 21], [24, 26], [17, 27], [12, 22], [19, 22], [23, 19]]); q.p('#f8f0d8', [[15, 19], [18, 16], [24, 18], [25, 23], [16, 24], [21, 25]]); for (const [x, y] of [[14, 20], [19, 17], [24, 21], [20, 24]]) { q.r('#6a4a32', x, y, 4, 2); q.r('#8a6a4a', x + 1, y - 1, 2, 1); } q.r('#2a221c', 18, 19, 3, 1); q.r('#2a221c', 22, 16, 3, 1); q.r('#2a221c', 16, 23, 2, 1); q.p('#4f9a3f', [[21, 20], [22, 19]]); }],
    ravioli: ['prato', (q) => { for (const [x, y] of [[11, 14], [20, 12], [14, 21], [23, 20], [18, 26]]) { q.r('#e8c870', x, y, 7, 6); q.r('#f8e098', x + 1, y + 1, 5, 4); q.e('#f0a070', x + 3, y + 3, 1, 1); q.p('#c8a040', [[x, y], [x + 6, y], [x, y + 5], [x + 6, y + 5]]); } q.l('#f2e060', 10, 22, 13, 27); q.l('#f2e060', 27, 13, 30, 18); q.p('#c8352b', [[28, 25], [29, 26], [12, 12]]); q.p('#4f9a3f', [[17, 18], [18, 17], [26, 17], [22, 28]]); q.e('#f2e060', 30, 25, 1, 2); }],
    file: ['prato', (q) => { q.e('#5a1a22', 19, 22, 11, 7); q.e('#7a2a30', 18, 21, 8, 4); q.e('#3a2012', 18, 18, 8, 6); q.e('#5a3018', 17, 17, 6, 4); q.l('#2a1408', 13, 16, 22, 20); q.l('#2a1408', 15, 14, 23, 18); q.r('#1c1814', 16, 15, 3, 1); q.r('#1c1814', 20, 17, 2, 1); q.e('#f2e2b0', 28, 16, 3, 3); q.e('#fff4d0', 27, 15, 1, 1); for (const x of [26, 28, 30]) q.r('#4f9a3f', x, 22, 1, 6); q.p('#3a7a2e', [[26, 21], [28, 21], [30, 21]]); }],
    degusta: ['prato', (q) => { q.e('#e8c870', 12, 16, 4, 3); q.e('#8a3a22', 12, 15, 2, 1); q.e('#e8dcb8', 21, 13, 4, 3); q.r('#2a221c', 20, 12, 3, 1); q.e('#3a2012', 28, 18, 4, 3); q.e('#7a2a30', 28, 20, 4, 1); q.e('#f8f6f0', 14, 25, 4, 3); q.p('#4f9a3f', [[13, 23], [15, 23]]); q.e('#f08a50', 23, 26, 4, 3); q.p('#f2e060', [[22, 24], [24, 25]]); q.l('#c9a43a', 9, 21, 31, 21); q.p('#c9a43a', [[20, 19], [20, 20], [20, 22], [20, 23]]); q.e('#c8352b', 30, 26, 1, 1); }],
    tiramisu: ['prato', (q) => { q.r('#5a3018', 11, 22, 18, 5); q.r('#f2e2b0', 11, 19, 18, 3); q.r('#8a5a2a', 11, 17, 18, 2); q.r('#f8f0d8', 11, 14, 18, 3); q.r('#3a2010', 11, 12, 18, 2); q.p('#5a3018', [[13, 12], [17, 13], [22, 12], [26, 13]]); q.p('#4f9a3f', [[20, 10], [21, 9], [22, 10]]); q.l('#5a3018', 9, 29, 14, 31); q.l('#5a3018', 26, 30, 31, 28); }],
    panna: ['prato', (q) => { q.e('#f8f0d8', 20, 21, 8, 6); q.e('#fffaf0', 19, 19, 5, 3); q.e('#a81a3a', 20, 16, 5, 2); q.l('#a81a3a', 15, 17, 13, 23); q.l('#a81a3a', 25, 17, 27, 24); q.e('#c8352b', 18, 14, 1, 1); q.e('#5a2a6a', 22, 14, 1, 1); q.e('#c8352b', 28, 26, 1, 1); q.p('#4f9a3f', [[20, 12], [21, 13]]); }],
  };
  // as bebidas: [copo, cor do líquido, enfeite(q)]
  const BEBIDA = {
    shake: ['alto', '#f0a8c0', (q) => { q.e('#fffaf0', 20, 9, 6, 3); q.e('#fffaf0', 20, 6, 4, 2); q.e('#c8352b', 21, 3, 1, 1); q.r('#c8352b', 24, 1, 2, 12); q.r('#f8f6f0', 24, 3, 2, 2); q.r('#f8f6f0', 24, 7, 2, 2); }],
    suco: ['copo', '#f2a020', (q) => { q.r('#4f9a3f', 24, 2, 2, 14); q.e('#f2c230', 14, 8, 3, 3); q.e('#f8e070', 14, 8, 1, 1); }],
    refri: ['copo', '#c87a2a', (q) => { q.r('#c8352b', 22, 1, 2, 14); q.p('#f8e0b0', [[16, 14], [19, 18], [23, 22], [17, 26]]); }],
    cha: ['xicara', '#8ab860', (q) => { q.l('#c9d4de', 17, 8, 19, 13); q.l('#c9d4de', 22, 6, 24, 12); }],
    lichia: ['copo', '#f8e8ea', (q) => { q.e('#f0a8b8', 17, 22, 2, 2); q.e('#f0a8b8', 23, 28, 2, 2); q.r('#4f9a3f', 24, 2, 2, 14); q.p('#4f9a3f', [[13, 9], [14, 8]]); }],
    agua: ['copo', '#d8eef8', (q) => { q.p('#ffffff', [[16, 16], [22, 20], [18, 26], [24, 30], [20, 13]]); q.e('#f2e060', 15, 9, 3, 2); }],
    uva: ['taca', '#6a2a6a', () => {}],
    tacaVinho: ['taca', '#7a1428', () => {}],
    riserva: ['garrafa', '#7a1428', () => {}],
    gran: ['garrafa', '#5a0e1e', (q) => { q.r('#c9a43a', 12, 20, 12, 1); q.r('#c9a43a', 12, 29, 12, 1); q.r('#1c1c1f', 13, 22, 10, 2); }],
  };
  // um canvas 40 x 40 do item no estado (0 cheio .. 3 vazio)
  const cacheArte = new Map();
  function canvasItem(id, estado) {
    const k = id + ':' + (estado | 0); if (cacheArte.has(k)) return cacheArte.get(k);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), q = pintor(g), est = estado | 0;
    if (BEBIDA[id]) {
      const [copo, cor, enf] = BEBIDA[id], [x, y0, w, y1] = COPO[copo](q), yv = Math.round(y0 + (y1 - y0) * (est / 3) * 0.92);
      if (est < 3) { q.r(cor, x, yv, w, y1 - yv); g.globalAlpha = 0.35; q.r('#ffffff', x, yv, 2, y1 - yv); g.globalAlpha = 1; }
      if (est < 2) enf(q);
    } else {
      const [louca, comida] = ARTE[id] || ['prato', () => {}];
      LOUCA[louca](q);
      const c2 = document.createElement('canvas'); c2.width = c2.height = N; const g2 = c2.getContext('2d'); comida(pintor(g2));
      if (est > 0) {
        const mig = [[12, 18], [17, 24], [24, 21], [27, 15], [21, 27]].map(([x, y]) => { const d = g2.getImageData(x, y, 1, 1).data; return d[3] ? [x, y, 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')'] : null; }).filter(Boolean);
        const corte = est === 1 ? 25 : est === 2 ? 15 : -1;
        g2.globalCompositeOperation = 'destination-out'; g2.fillStyle = '#000';
        for (let y = 0; y < N; y++) { const x0 = Math.max(0, corte + (((y * 7) % 5) - 2) - Math.round((y - 20) * 0.25)); g2.fillRect(x0, y, N - x0, 1); }
        g2.globalCompositeOperation = 'source-over';
        if (est >= 2) for (const [x, y, c] of mig) { if (est === 3 || x > corte) { g2.fillStyle = c; g2.fillRect(x, y, est === 3 ? 1 : 2, 1); } }
      }
      g.drawImage(c2, 0, 0);
    }
    cacheArte.set(k, cv); return cv;
  }

  // ------------------------------------------------------------------ OS CARDÁPIOS
  //   cat: 'p' prato · 'd' para dois · 'b' bebida · 's' sobremesa · saud: 1 saudável, 0 pesado, null nada · enche: 1 ou 2 (a fome do dia vale 2)
  //   ef: { atributo: fração } (o efeito no próximo jogo) · duo: precisa de companhia · vinho: o garçom serve na taça
  const it = (id, nome, preco, cat, o) => Object.assign({ id, nome, preco, cat, saud: null, enche: 1 }, o || {});
  const MENU = {
    bra: [
      it('smash', X('Smash burger', 'Smash burger', 'Smash burger', 'Smash burger', 'Smash burger'), 60, 'p', { enche: 2, mao: 1 }),
      it('duplo', X('Duplo com bacon', 'Double bacon burger', 'Doble con panceta', 'Doppio con bacon', 'Double bacon'), 85, 'p', { enche: 2, saud: 0, mao: 1 }),
      it('frango', X('Frango crocante no pão', 'Crispy chicken sandwich', 'Pollo crocante en pan', 'Panino al pollo croccante', 'Burger au poulet croustillant'), 70, 'p', { enche: 2, mao: 1 }),
      it('batata', X('Batata frita grande', 'Large fries', 'Papas fritas grandes', 'Patatine grandi', 'Grandes frites'), 40, 'p', { saud: 0, mao: 1 }),
      it('salada', X('Salada com frango grelhado', 'Grilled chicken salad', 'Ensalada con pollo a la plancha', 'Insalata con pollo grigliato', 'Salade au poulet grillé'), 75, 'p', { saud: 1, ef: { resistencia: 0.05 } }),
      it('combo', X('Combo da casa para dois', 'House combo for two', 'Combo de la casa para dos', 'Combo della casa per due', 'Menu maison pour deux'), 150, 'd', { enche: 2, saud: 0, duo: 1, mao: 1 }),
      it('shake', X('Milk-shake de morango', 'Strawberry milkshake', 'Batido de fresa', 'Frappè alla fragola', 'Milk-shake à la fraise'), 40, 'b'),
      it('suco', X('Suco de laranja', 'Orange juice', 'Jugo de naranja', 'Succo d’arancia', 'Jus d’orange'), 25, 'b', { saud: 1 }),
      it('refri', X('Refri de guaraná', 'Guaraná soda', 'Gaseosa de guaraná', 'Bibita al guaranà', 'Soda au guarana'), 20, 'b'),
      it('brownie', X('Brownie com sorvete', 'Brownie with ice cream', 'Brownie con helado', 'Brownie con gelato', 'Brownie et glace'), 45, 's'),
    ],
    jap: [
      it('temaki', X('Temaki de salmão', 'Salmon temaki', 'Temaki de salmón', 'Temaki al salmone', 'Temaki au saumon'), 150, 'p', { saud: 1, mao: 1 }),
      it('yakisoba', X('Yakisoba', 'Yakisoba', 'Yakisoba', 'Yakisoba', 'Yakisoba'), 190, 'p', { enche: 2 }),
      it('tempura', X('Tempurá de legumes', 'Vegetable tempura', 'Tempura de verduras', 'Tempura di verdure', 'Tempura de légumes'), 170, 'p'),
      it('lamen', X('Lámen da casa', 'House ramen', 'Ramen de la casa', 'Ramen della casa', 'Ramen maison'), 240, 'p', { enche: 2, ef: { resistencia: 0.1 } }),
      it('combinado', X('Combinado (12 peças)', 'Sushi platter (12 pieces)', 'Combinado (12 piezas)', 'Misto (12 pezzi)', 'Plateau (12 pièces)'), 280, 'p', { saud: 1, enche: 2, ef: { passe: 0.08 } }),
      it('sashimi', X('Sashimi de atum e salmão', 'Tuna and salmon sashimi', 'Sashimi de atún y salmón', 'Sashimi di tonno e salmone', 'Sashimi de thon et saumon'), 340, 'p', { saud: 1, ef: { velocidade: 0.1 } }),
      it('chef', X('Seleção do chef (20 peças)', 'Chef’s selection (20 pieces)', 'Selección del chef (20 piezas)', 'Selezione dello chef (20 pezzi)', 'Sélection du chef (20 pièces)'), 520, 'p', { saud: 1, enche: 2, ef: { chute: 0.12, efeito: 0.12 } }),
      it('barcaJ', X('Barca para dois (40 peças)', 'Sushi boat for two (40 pieces)', 'Barco para dos (40 piezas)', 'Barca per due (40 pezzi)', 'Bateau pour deux (40 pièces)'), 680, 'd', { saud: 1, enche: 2, duo: 1, ef: { resistencia: 0.12, passe: 0.12 } }),
      it('cha', X('Chá verde', 'Green tea', 'Té verde', 'Tè verde', 'Thé vert'), 40, 'b', { saud: 1 }),
      it('lichia', X('Refresco de lichia', 'Lychee cooler', 'Refresco de lichi', 'Bibita al litchi', 'Boisson au litchi'), 60, 'b'),
      it('mochi', X('Mochi (3 unidades)', 'Mochi (3 pieces)', 'Mochi (3 unidades)', 'Mochi (3 pezzi)', 'Mochi (3 pièces)'), 90, 's'),
      it('matcha', X('Sorvete de chá verde', 'Green tea ice cream', 'Helado de té verde', 'Gelato al tè verde', 'Glace au thé vert'), 80, 's'),
    ],
    ita: [
      it('burrata', X('Burrata com tomates e manjericão', 'Burrata with tomatoes and basil', 'Burrata con tomates y albahaca', 'Burrata con pomodori e basilico', 'Burrata, tomates et basilic'), 420, 'p', { saud: 1, ef: { recuperacao: 0.1 } }),
      it('tagliatelle', X('Tagliatelle ao ragu', 'Tagliatelle al ragù', 'Tagliatelle al ragú', 'Tagliatelle al ragù', 'Tagliatelles au ragù'), 780, 'p', { enche: 2, ef: { resistencia: 0.15 } }),
      it('risoto', X('Risoto de funghi com trufa', 'Mushroom risotto with truffle', 'Risotto de hongos con trufa', 'Risotto ai funghi con tartufo', 'Risotto aux cèpes et à la truffe'), 1200, 'p', { enche: 2, ef: { efeito: 0.2 } }),
      it('ravioli', X('Ravioli de lagosta ao limão', 'Lobster ravioli with lemon', 'Ravioli de langosta al limón', 'Ravioli all’astice e limone', 'Raviolis de homard au citron'), 1600, 'p', { enche: 2, ef: { chute: 0.2 } }),
      it('file', X('Filé ao vinho com trufa negra', 'Beef fillet in wine sauce with black truffle', 'Lomo al vino con trufa negra', 'Filetto al vino con tartufo nero', 'Filet au vin et à la truffe noire'), 2400, 'p', { enche: 2, ef: { forca: 0.25 } }),
      it('degusta', X('Menu degustação para dois (7 tempos)', 'Tasting menu for two (7 courses)', 'Menú degustación para dos (7 tiempos)', 'Menù degustazione per due (7 portate)', 'Menu dégustation pour deux (7 services)'), 5200, 'd', { saud: 1, enche: 2, duo: 1, ef: { resistencia: 0.25, chute: 0.25 } }),
      it('agua', X('Água com gás e limão', 'Sparkling water with lemon', 'Agua con gas y limón', 'Acqua frizzante e limone', 'Eau pétillante au citron'), 60, 'b', { saud: 1 }),
      it('uva', X('Suco de uva integral', 'Whole grape juice', 'Jugo de uva natural', 'Succo d’uva integrale', 'Pur jus de raisin'), 90, 'b', { saud: 1 }),
      it('tacaVinho', X('Taça de tinto da casa', 'Glass of house red', 'Copa de tinto de la casa', 'Calice di rosso della casa', 'Verre de rouge maison'), 350, 'b', { vinho: 1 }),
      it('riserva', X('Garrafa Riserva Monte Fiore', 'Bottle of Riserva Monte Fiore', 'Botella Riserva Monte Fiore', 'Bottiglia Riserva Monte Fiore', 'Bouteille Riserva Monte Fiore'), 2800, 'b', { vinho: 1, duo: 1, garrafa: 1 }),
      it('gran', X('Garrafa Gran Riserva Il Capitano 1998', 'Bottle of Gran Riserva Il Capitano 1998', 'Botella Gran Riserva Il Capitano 1998', 'Bottiglia Gran Riserva Il Capitano 1998', 'Bouteille Gran Riserva Il Capitano 1998'), 6000, 'b', { vinho: 1, duo: 1, garrafa: 1 }),
      it('tiramisu', X('Tiramisù', 'Tiramisù', 'Tiramisú', 'Tiramisù', 'Tiramisu'), 380, 's'),
      it('panna', X('Panna cotta com frutas vermelhas', 'Panna cotta with red berries', 'Panna cotta con frutos rojos', 'Panna cotta ai frutti rossi', 'Panna cotta aux fruits rouges'), 340, 's'),
    ],
  };
  const ITEM = {}; for (const v of VARS) for (const q of MENU[v]) ITEM[q.id] = q;

  // (8.1.2) fora do Brasil, quem foi junto comenta a comida típica e a alta cozinha local (as falas do Chapa 10 falam de hambúrguer e lanchonete)
  const REA_FORA = {
    chega: { bra: { lucia: X('Que cheiro bom! Eu quero provar tudo o que a gente não conhece.', 'It smells so good! I want to try everything we don’t know.', '¡Qué rico huele! Quiero probar todo lo que no conocemos.', 'Che profumino! Voglio provare tutto quello che non conosciamo.', 'Que ça sent bon ! Je veux goûter tout ce qu’on ne connaît pas.'),
      julia: X('Comida do lugar. Atleta de verdade se adapta ao prato também.', 'Local food. A real athlete adapts to the plate too.', 'Comida del lugar. Un atleta de verdad también se adapta al plato.', 'Cucina del posto. Un vero atleta si adatta anche al piatto.', 'Cuisine du coin. Un vrai athlète s’adapte aussi à l’assiette.'),
      carla: X('Aqui a cozinha manda. Eu respeito lugar assim.', 'The kitchen is in charge here. I respect places like this.', 'Aquí manda la cocina. Respeto los lugares así.', 'Qui comanda la cucina. Rispetto i posti così.', 'Ici, c’est la cuisine qui commande. Je respecte ce genre d’endroit.'),
      rosa: X('Eu não entendi metade do cardápio. Escolhe pra mim? Mas escolhe bem!', 'I didn’t understand half the menu. Will you pick for me? But pick well!', 'No entendí la mitad del menú. ¿Eliges por mí? ¡Pero elige bien!', 'Non ho capito metà del menù. Scegli tu per me? Ma scegli bene!', 'Je n’ai pas compris la moitié de la carte. Tu choisis pour moi ? Mais choisis bien !'),
      joao: X('Senhoras e senhores, a primeira garfada fora de casa! O estádio prende a respiração!', 'Ladies and gentlemen, the first bite away from home! The stadium holds its breath!', '¡Señoras y señores, el primer bocado fuera de casa! ¡El estadio contiene la respiración!', 'Signore e signori, il primo boccone fuori casa! Lo stadio trattiene il respiro!', 'Mesdames et messieurs, la première bouchée à l’extérieur ! Le stade retient son souffle !'),
      cadu: X('Tá cheio de gente daqui. Quando o povo do lugar come, é porque presta.', 'It’s full of locals. When the locals eat here, it’s because it’s good.', 'Está lleno de gente de aquí. Si la gente del lugar come, es porque es bueno.', 'È pieno di gente del posto. Se ci mangiano loro, vuol dire che è buono.', 'C’est plein de gens d’ici. Quand les locaux y mangent, c’est que c’est bon.') ,
      violeta: X('Aqui ninguém me olhou estranho. Olharam estranho para o seu tênis.', 'No one looked at me funny here. They looked at your shoes.', 'Aquí nadie me miró raro. Miraron raro tus tenis.', 'Qui nessuno mi ha guardata storto. Hanno guardato le tue scarpe.', 'Ici, personne ne m’a regardée bizarrement. C’est tes chaussures qu’ils regardent.'),
      indigo: X('Mesas pequenas, famílias grandes. Bom sinal.', 'Small tables, big families. A good sign.', 'Mesas chicas, familias grandes. Buena señal.', 'Tavoli piccoli, famiglie grandi. Buon segno.', 'Petites tables, grandes familles. Bon signe.'),
      breno: X('Olha o tamanho do prato do pessoal daqui. Esse lugar me entende.', 'Look at the size of the plates here. This place gets me.', 'Mira el tamaño de los platos. Este lugar me entiende.', 'Guarda che piatti qui. Questo posto mi capisce.', 'Regarde la taille des assiettes. Cet endroit me comprend.') },
      ita: { carla: X('Cozinha da terra, feita com calma. Meu pai ia querer conhecer quem cozinha aqui.', 'Local cooking, done with patience. My dad would have wanted to meet the cook.', 'Cocina de la tierra, hecha con calma. Mi papá habría querido conocer a quien cocina aquí.', 'Cucina del territorio, fatta con calma. Mio padre avrebbe voluto conoscere chi cucina qui.', 'Une cuisine du terroir, faite avec patience. Mon père aurait voulu rencontrer qui cuisine ici.') } },
    come: { bra: { lucia: X('Hmm! Isso eu vou tentar fazer em casa. Me ajuda a adivinhar o tempero?', 'Mmm! I’m going to try making this at home. Help me guess the seasoning?', '¡Mmm! Esto lo voy a intentar en casa. ¿Me ayudas a adivinar el condimento?', 'Mmm! Questo provo a farlo a casa. Mi aiuti a indovinare le spezie?', 'Mmm ! Je vais essayer de le faire à la maison. Tu m’aides à deviner l’assaisonnement ?'),
      julia: X('Tá, valeu cada caloria. Não espalha.', 'Okay, worth every calorie. Don’t spread it around.', 'Bueno, valió cada caloría. No lo cuentes.', 'Va bene, ne è valsa ogni caloria. Non dirlo in giro.', 'Bon, ça valait chaque calorie. Ne le répète pas.'),
      carla: X('Simples e bem feito. É o mais difícil de achar.', 'Simple and well made. That’s the hardest thing to find.', 'Simple y bien hecho. Es lo más difícil de encontrar.', 'Semplice e fatto bene. È la cosa più difficile da trovare.', 'Simple et bien fait. C’est le plus dur à trouver.'),
      rosa: X('Gente! Por que ninguém me contou que isso existia?', 'Oh my! Why did nobody tell me this existed?', '¡Pero bueno! ¿Por qué nadie me contó que esto existía?', 'Ma dai! Perché nessuno mi ha detto che esisteva?', 'Mais enfin ! Pourquoi personne ne m’a dit que ça existait ?'),
      joao: X('Que prato, minha gente! Esse vai pro replay!', 'What a dish, folks! This one goes to the replay!', '¡Qué plato, señores! ¡Este va a la repetición!', 'Che piatto, signori! Questo va al replay!', 'Quel plat, mes amis ! Celui-là passe au ralenti !'),
      cadu: X('Bom. Diferente do nosso, mas bom. Vou anotar o nome no caderno.', 'Good. Different from ours, but good. I’ll write the name in my notebook.', 'Rico. Distinto al nuestro, pero rico. Voy a anotar el nombre en el cuaderno.', 'Buono. Diverso dal nostro, ma buono. Mi segno il nome sul quaderno.', 'Bon. Différent du nôtre, mais bon. Je vais noter le nom dans mon carnet.') ,
      violeta: X('Não sei o nome, não sei o que tinha, repetiria até o fim.', 'I don’t know its name or what was in it, and I’d eat it forever.', 'No sé el nombre ni qué tenía. Lo repetiría hasta el fin.', 'Non so come si chiama né cosa c’era. Lo rifarei all’infinito.', 'Je ne sais ni le nom ni ce qu’il y avait. J’en reprendrais jusqu’à la fin.'),
      indigo: X('Simples e exato. Como uma camisa branca.', 'Simple and exact. Like a white shirt.', 'Simple y exacto. Como una camisa blanca.', 'Semplice ed esatto. Come una camicia bianca.', 'Simple et exact. Comme une chemise blanche.'),
      breno: X('Não sei quantas gramas de proteína tinha. E pela primeira vez não perguntei.', 'I don’t know how many grams of protein that had. And for once I didn’t ask.', 'No sé cuántos gramos de proteína tenía. Y por primera vez no pregunté.', 'Non so quante proteine c’erano. E per una volta non l’ho chiesto.', 'Je ne sais pas combien de protéines il y avait. Et pour une fois, je n’ai pas demandé.') }, ita: {} },
  };
  const SUB_FORA = { bra: X('comida típica do país · o mais barato', 'typical local food · the cheapest', 'comida típica del país · el más barato', 'cucina tipica del paese · il più economico', 'cuisine typique du pays · le moins cher'),
    ita: X('alta cozinha local, com mesa e garçom · o mais caro', 'local fine dining, with table service · the most expensive', 'alta cocina local, con mesa y mesero · el más caro', 'alta cucina locale, con servizio al tavolo · il più costoso', 'haute cuisine locale, service à table · le plus cher') };

  // ------------------------------------------------------------------ AS REAÇÕES de quem foi junto (uma por pessoa e por casa)
  const REA = {
    chega: {
      bra: { lucia: X('Milk-shake de morango! Faz anos que eu não tomo um.', 'Strawberry milkshake! I haven’t had one in years.', '¡Batido de fresa! Hace años que no tomo uno.', 'Frappè alla fragola! Sono anni che non ne bevo uno.', 'Un milk-shake à la fraise ! Ça fait des années que je n’en ai pas bu.'),
        julia: X('Hambúrguer? Tá, hoje pode. Amanhã a gente corre dobrado.', 'Burgers? Fine, today is allowed. Tomorrow we run double.', '¿Hamburguesa? Bueno, hoy se puede. Mañana corremos el doble.', 'Hamburger? Va bene, oggi si può. Domani corriamo il doppio.', 'Des burgers ? Bon, aujourd’hui c’est permis. Demain, on court le double.'),
        carla: X('Chapa quente, pão na manteiga. Cozinha honesta. Gostei.', 'Hot griddle, buttered buns. Honest cooking. I like it.', 'Plancha caliente, pan con manteca. Cocina honesta. Me gusta.', 'Piastra calda, pane al burro. Cucina onesta. Mi piace.', 'Plaque bien chaude, pain au beurre. Une cuisine honnête. J’aime bien.'),
        rosa: X('Ai, eu amo lanchonete! Olha aquele casal ali no canto. Depois eu te conto o que eu acho.', 'Oh, I love diners! Look at that couple in the corner. I’ll tell you what I think later.', '¡Ay, amo las hamburgueserías! Mira esa pareja del rincón. Después te cuento qué pienso.', 'Oh, adoro le tavole calde! Guarda quella coppia nell’angolo. Poi ti dico cosa ne penso.', 'Oh, j’adore ce genre d’endroit ! Regarde ce couple dans le coin. Je te dirai ce que j’en pense après.'),
        joao: X('E o craque entra na lanchonete! A torcida vai à loucura! Tá, sou só eu.', 'And the star walks into the diner! The crowd goes wild! Okay, it’s just me.', '¡Y el crack entra a la hamburguesería! ¡La hinchada enloquece! Bueno, soy yo solo.', 'E il campione entra nella tavola calda! Il pubblico impazzisce! Va bene, sono solo io.', 'Et la star entre dans le snack ! Le public est en délire ! Bon, c’est juste moi.'),
        cadu: X('Tem senha no pedido. Organizado. Eu gosto de lugar assim.', 'Each order gets a number. Organized. I like places like this.', 'Cada pedido tiene número. Organizado. Me gustan los lugares así.', 'Ogni ordine ha un numero. Organizzato. Mi piacciono i posti così.', 'Chaque commande a un numéro. Organisé. J’aime les endroits comme ça.') ,
        violeta: X('Tem luz de néon! Eu moro aqui agora. Avisa o meu irmão.', 'Neon lights! I live here now. Tell my brother.', '¡Hay neón! Ahora vivo aquí. Avísale a mi hermano.', 'C’è il neon! Adesso abito qui. Avvisa mio fratello.', 'Il y a des néons ! J’habite ici maintenant. Préviens mon frère.'),
        indigo: X('Vou precisar de quatro guardanapos e da sua discrição.', 'I’ll need four napkins and your discretion.', 'Necesitaré cuatro servilletas y tu discreción.', 'Mi servono quattro tovaglioli e la tua discrezione.', 'Il me faudra quatre serviettes et ta discrétion.'),
        breno: X('Hambúrguer! Meu território! O triplo, por favor. É dia do lixo. Todo dia é dia do lixo.', 'Burgers! My territory! The triple, please. It’s cheat day. Every day is cheat day.', '¡Hamburguesas! ¡Mi territorio! La triple, por favor. Es día libre. Todos los días lo son.', 'Hamburger! Il mio territorio! Il triplo, grazie. È giorno libero. Lo è ogni giorno.', 'Des burgers ! Mon territoire ! Le triple, s’il vous plaît. C’est cheat day. Tous les jours.') },
      jap: { lucia: X('Que lugar lindo... olha as lanternas! Parece cena de filme.', 'What a beautiful place... look at the lanterns! It’s like a movie scene.', 'Qué lugar tan lindo... ¡mira las linternas! Parece escena de película.', 'Che posto bellissimo... guarda le lanterne! Sembra la scena di un film.', 'Quel bel endroit... regarde les lanternes ! On dirait une scène de film.'),
        julia: X('Peixe cru é proteína pura. Aprovado pela comissão técnica: eu.', 'Raw fish is pure protein. Approved by the coaching staff: me.', 'El pescado crudo es proteína pura. Aprobado por el cuerpo técnico: yo.', 'Il pesce crudo è proteina pura. Approvato dallo staff tecnico: io.', 'Le poisson cru, c’est de la protéine pure. Validé par le staff technique : moi.'),
        carla: X('O sushiman corta bonito. Dá pra ver que a faca é boa.', 'The sushi chef cuts beautifully. You can tell the knife is good.', 'El sushiman corta lindo. Se nota que el cuchillo es bueno.', 'Il sushiman taglia bene. Si vede che il coltello è buono.', 'Le chef coupe joliment. On voit que le couteau est bon.'),
        rosa: X('Eu nunca sei usar o hashi. Não ri de mim, hein?', 'I never know how to use chopsticks. Don’t laugh at me, okay?', 'Nunca sé usar los palillos. No te rías de mí, ¿eh?', 'Non so mai usare le bacchette. Non ridere di me, eh?', 'Je ne sais jamais me servir des baguettes. Ne te moque pas, hein ?'),
        joao: X('Direto do Japão para a nossa mesa... tá, é da esquina. Mas é chique!', 'Straight from Japan to our table... okay, it’s from around the corner. But it’s fancy!', 'Directo de Japón a nuestra mesa... bueno, es de la esquina. ¡Pero es elegante!', 'Direttamente dal Giappone al nostro tavolo... va bene, è dietro l’angolo. Ma è elegante!', 'En direct du Japon jusqu’à notre table... bon, c’est au coin de la rue. Mais c’est chic !'),
        cadu: X('Olha o peixe na vitrine. Fresco: o olho tá brilhando. Eu confiro sempre.', 'Look at the fish in the display. Fresh: the eye is shining. I always check.', 'Mira el pescado en la vitrina. Fresco: el ojo brilla. Siempre me fijo.', 'Guarda il pesce in vetrina. Fresco: l’occhio brilla. Controllo sempre.', 'Regarde le poisson en vitrine. Frais : l’œil brille. Je vérifie toujours.') ,
        violeta: X('Aquele barquinho com comida é a coisa mais fofa que eu já vi. E eu já vi filhote de morcego.', 'That little food boat is the cutest thing I’ve ever seen. And I’ve seen baby bats.', 'Ese barquito con comida es lo más tierno que vi. Y vi crías de murciélago.', 'Quella barchetta col cibo è la cosa più tenera che abbia visto. E ho visto i cuccioli di pipistrello.', 'Ce petit bateau de sushis est ce que j’ai vu de plus mignon. Et j’ai vu des bébés chauves-souris.'),
        indigo: X('Repare no vazio em volta de cada peça. Isso é luxo.', 'Notice the empty space around each piece. That’s luxury.', 'Observa el vacío alrededor de cada pieza. Eso es lujo.', 'Guarda il vuoto intorno a ogni pezzo. Quello è lusso.', 'Regarde le vide autour de chaque pièce. C’est ça, le luxe.'),
        breno: X('Dois pauzinhos. Eu tenho antebraço de quarenta centímetros e vou perder para dois pauzinhos.', 'Two chopsticks. I’ve got sixteen-inch forearms and I’ll lose to two sticks.', 'Dos palillos. Tengo un antebrazo de cuarenta centímetros y voy a perder contra dos palillos.', 'Due bacchette. Ho avambracci da quaranta centimetri e perderò contro due bacchette.', 'Deux baguettes. J’ai des avant-bras de quarante centimètres et je vais perdre contre deux bouts de bois.') },
      ita: { lucia: X('Vela na mesa, toalha branca... Eu tô me sentindo num filme. Obrigada por me trazer.', 'A candle on the table, a white tablecloth... I feel like I’m in a movie. Thank you for bringing me.', 'Vela en la mesa, mantel blanco... Me siento en una película. Gracias por traerme.', 'Candela sul tavolo, tovaglia bianca... Mi sento in un film. Grazie di avermi portata.', 'Une bougie, une nappe blanche... J’ai l’impression d’être dans un film. Merci de m’avoir emmenée.'),
        julia: X('Nunca entrei num lugar desses. Tem garfo demais. Qual eu uso primeiro?', 'I’ve never been in a place like this. Too many forks. Which one do I use first?', 'Nunca entré a un lugar así. Hay demasiados tenedores. ¿Cuál uso primero?', 'Non sono mai entrata in un posto così. Ci sono troppe forchette. Quale uso per prima?', 'Je ne suis jamais entrée dans un endroit pareil. Il y a trop de fourchettes. Laquelle en premier ?'),
        carla: X('Massa fresca, feita na casa. Meu pai ia querer conhecer a cozinha daqui.', 'Fresh pasta, made in-house. My dad would have wanted to see this kitchen.', 'Pasta fresca, hecha en casa. Mi papá habría querido conocer esta cocina.', 'Pasta fresca, fatta in casa. Mio padre avrebbe voluto vedere questa cucina.', 'Des pâtes fraîches, faites maison. Mon père aurait voulu voir cette cuisine.'),
        rosa: X('Gente, é igualzinho ao restaurante da novela! Só falta a vilã derrubar o vinho.', 'Oh my, it’s just like the restaurant in the soap! All that’s missing is the villain spilling the wine.', '¡Ay, es igualito al restaurante de la telenovela! Solo falta que la villana tire el vino.', 'Oddio, è identico al ristorante della telenovela! Manca solo la cattiva che rovescia il vino.', 'Oh, c’est exactement le restaurant du feuilleton ! Il ne manque que la méchante qui renverse le vin.'),
        joao: X('Vou falar baixo. Prometo. Olha o piano! Posso narrar o pianista? Baixinho?', 'I’ll keep my voice down. Promise. Look at the piano! Can I commentate the pianist? Quietly?', 'Voy a hablar bajo. Lo prometo. ¡Mira el piano! ¿Puedo narrar al pianista? ¿Bajito?', 'Parlerò piano. Promesso. Guarda il pianoforte! Posso fare la telecronaca del pianista? Sottovoce?', 'Je vais parler bas. Promis. Regarde le piano ! Je peux commenter le pianiste ? Tout bas ?'),
        cadu: X('Eu vi o preço. Não vou falar o preço. Mas eu vi.', 'I saw the price. I won’t say the price. But I saw it.', 'Vi el precio. No voy a decir el precio. Pero lo vi.', 'Ho visto il prezzo. Non dirò il prezzo. Ma l’ho visto.', 'J’ai vu le prix. Je ne dirai pas le prix. Mais je l’ai vu.') ,
        violeta: X('Vela na mesa! Finalmente um lugar decorado do meu jeito.', 'Candles on the table! Finally, a place decorated my way.', '¡Velas en la mesa! Por fin un lugar decorado a mi manera.', 'Candele sul tavolo! Finalmente un posto arredato a modo mio.', 'Des bougies sur la table ! Enfin un endroit décoré à ma façon.'),
        indigo: X('Toalha de linho. Vela a sete centímetros da borda. Estou emocionado.', 'Linen tablecloth. Candle seven centimeters from the edge. I’m moved.', 'Mantel de lino. Vela a siete centímetros del borde. Estoy emocionado.', 'Tovaglia di lino. Candela a sette centimetri dal bordo. Sono commosso.', 'Nappe en lin. Bougie à sept centimètres du bord. Je suis ému.'),
        breno: X('Lugar chique. Eu pesquisei qual garfo usar. É de fora para dentro. Fica comigo.', 'Fancy place. I looked up which fork to use. Outside in. Stay with me.', 'Lugar elegante. Investigué qué tenedor usar. De afuera hacia adentro. Quédate conmigo.', 'Posto elegante. Ho cercato quale forchetta usare. Da fuori a dentro. Stammi vicina.', 'Endroit chic. J’ai cherché quelle fourchette utiliser. De l’extérieur vers l’intérieur. Reste avec moi.') },
    },
    come: {
      bra: { lucia: X('O pão tá quentinho. Só perde pro da minha avó.', 'The bun is warm. Only my grandma’s beats it.', 'El pan está calentito. Solo le gana el de mi abuela.', 'Il pane è caldo. Lo batte solo quello di mia nonna.', 'Le pain est tout chaud. Seul celui de ma grand-mère le bat.'),
        julia: X('Tá, valeu cada caloria. Não espalha.', 'Okay, worth every calorie. Don’t spread it around.', 'Bueno, valió cada caloría. No lo cuentes.', 'Va bene, ne è valsa ogni caloria. Non dirlo in giro.', 'Bon, ça valait chaque calorie. Ne le répète pas.'),
        carla: X('No ponto. A chapa deles tá bem temperada.', 'Done just right. Their griddle is well seasoned.', 'En su punto. La plancha de ellos está bien curada.', 'Cottura giusta. La loro piastra è ben rodata.', 'Cuisson parfaite. Leur plaque est bien culottée.'),
        rosa: X('Eu ia pedir salada. Ia. Mas olha essa batata!', 'I was going to order a salad. I was. But look at these fries!', 'Iba a pedir ensalada. Iba. ¡Pero mira estas papas!', 'Volevo ordinare un’insalata. Volevo. Ma guarda queste patatine!', 'J’allais prendre une salade. J’allais. Mais regarde ces frites !'),
        joao: X('Que hambúrguer, minha gente! Esse vai pro replay!', 'What a burger, folks! This one goes to the replay!', '¡Qué hamburguesa, señores! ¡Esta va a la repetición!', 'Che hamburger, gente! Questo va al replay!', 'Quel burger, mes amis ! Celui-là, on le repasse au ralenti !'),
        cadu: X('Bom. Bem bom. Vou anotar esse lugar no caderno.', 'Good. Really good. I’m writing this place down in my notebook.', 'Rico. Muy rico. Voy a anotar este lugar en el cuaderno.', 'Buono. Molto buono. Mi segno questo posto sul quaderno.', 'Bon. Très bon. Je note cet endroit dans mon carnet.') ,
        violeta: X('O meu caiu inteiro na blusa. Viu? Preto. Ninguém nunca vai saber.', 'Mine fell all over my shirt. See? Black. No one will ever know.', 'El mío se me cayó entero en la blusa. ¿Ves? Negro. Nadie lo sabrá.', 'Il mio mi è caduto tutto addosso. Visto? Nero. Nessuno lo saprà mai.', 'Le mien est tombé sur mon haut. Tu vois ? Noir. Personne ne saura jamais.'),
        indigo: X('Comi com as mãos. Não conte para a Violeta. Ela esperou a vida inteira por isso.', 'I ate with my hands. Don’t tell Violet. She’s waited her whole life for this.', 'Comí con las manos. No le cuentes a Violeta. Esperó esto toda la vida.', 'Ho mangiato con le mani. Non dirlo a Viola. Lo aspetta da una vita.', 'J’ai mangé avec les mains. Ne le dis pas à Violette. Elle attend ça depuis toujours.'),
        breno: X('Caiu molho na camisa branca. Quer saber? Deixa. Bom demais para parar.', 'I got sauce on my white shirt. You know what? Leave it. Too good to stop.', 'Cayó salsa en la camisa blanca. ¿Sabes qué? Déjala. Está demasiado bueno.', 'Mi è caduta la salsa sulla camicia bianca. Sai che c’è? Lasciala. Troppo buono per fermarsi.', 'De la sauce sur ma chemise blanche. Tu sais quoi ? Tant pis. Trop bon pour m’arrêter.') },
      jap: { lucia: X('Derrete na boca... Experimenta este aqui!', 'It melts in your mouth... Try this one!', 'Se derrite en la boca... ¡Prueba este!', 'Si scioglie in bocca... Assaggia questo!', 'Ça fond dans la bouche... Goûte celui-ci !'),
        julia: X('Leve e forte. Devia ter isso antes de todo jogo.', 'Light and strong. You should have this before every match.', 'Liviano y fuerte. Deberías comer esto antes de cada partido.', 'Leggero e forte. Dovresti mangiarlo prima di ogni partita.', 'Léger et costaud. Tu devrais manger ça avant chaque match.'),
        carla: X('O arroz tá no ponto certo. Isso é o mais difícil.', 'The rice is just right. That’s the hardest part.', 'El arroz está en su punto. Eso es lo más difícil.', 'Il riso è cotto al punto giusto. È la parte più difficile.', 'Le riz est cuit comme il faut. C’est le plus difficile.'),
        rosa: X('Consegui pegar com o hashi! Viu? Viu?', 'I picked it up with the chopsticks! Did you see? Did you?', '¡Lo agarré con los palillos! ¿Viste? ¿Viste?', 'L’ho preso con le bacchette! Hai visto? Hai visto?', 'J’ai réussi avec les baguettes ! Tu as vu ? Tu as vu ?'),
        joao: X('O salmão avança, dribla o shoyu... e é gol de placa!', 'The salmon moves up, dribbles past the soy sauce... and it’s a wonder goal!', 'El salmón avanza, gambetea la soja... ¡y es un golazo!', 'Il salmone avanza, dribbla la soia... ed è un gol capolavoro!', 'Le saumon avance, dribble la sauce soja... et c’est un but d’anthologie !'),
        cadu: X('Esse atum é melhor que qualquer um que eu já pesquei. Quase.', 'This tuna is better than any I’ve ever caught. Almost.', 'Este atún es mejor que cualquiera que haya pescado. Casi.', 'Questo tonno è migliore di tutti quelli che ho pescato. Quasi.', 'Ce thon est meilleur que tous ceux que j’ai pêchés. Presque.') ,
        violeta: X('Arroz, peixe e uma tira preta em volta. É comida de gótico, só que elegante.', 'Rice, fish and a black strip around it. It’s goth food, but classy.', 'Arroz, pescado y una tira negra. Es comida gótica, pero elegante.', 'Riso, pesce e una striscia nera intorno. È cibo gotico, ma elegante.', 'Du riz, du poisson et une bande noire autour. C’est de la cuisine gothique, en chic.'),
        indigo: X('Corte perfeito. Esse cozinheiro seria um grande alfaiate.', 'A perfect cut. This chef would make a great tailor.', 'Corte perfecto. Este cocinero sería un gran sastre.', 'Taglio perfetto. Questo cuoco sarebbe un grande sarto.', 'Coupe parfaite. Ce chef ferait un grand tailleur.'),
        breno: X('Era para comer um por vez? Eu achei que era por fileira.', 'You’re supposed to eat one at a time? I thought it was by the row.', '¿Se comía de a uno? Pensé que era por fila.', 'Si mangiava uno alla volta? Pensavo una fila alla volta.', 'Il fallait en manger un à la fois ? Je croyais que c’était par rangée.') },
      ita: { lucia: X('Eu queria aprender a fazer esse molho. Será que o chef conta o segredo?', 'I’d love to learn this sauce. Do you think the chef would share the secret?', 'Quisiera aprender a hacer esta salsa. ¿El chef contará el secreto?', 'Vorrei imparare questa salsa. Lo chef svelerà il segreto?', 'J’aimerais apprendre cette sauce. Tu crois que le chef donnerait son secret ?'),
        julia: X('Tá. Entendi por que custa caro. Entendi tudo.', 'Okay. I get why it’s expensive. I get it all.', 'Bueno. Entendí por qué es caro. Entendí todo.', 'Va bene. Ho capito perché costa tanto. Ho capito tutto.', 'D’accord. J’ai compris pourquoi c’est cher. J’ai tout compris.'),
        carla: X('É assim que se faz. Sem pressa, sem atalho.', 'That’s how it’s done. No rush, no shortcuts.', 'Así se hace. Sin apuro, sin atajos.', 'È così che si fa. Senza fretta, senza scorciatoie.', 'C’est comme ça qu’on fait. Sans se presser, sans raccourci.'),
        rosa: X('Eu vou chorar. De tão bom. Já tô chorando, olha.', 'I’m going to cry. It’s that good. I’m already crying, look.', 'Voy a llorar. De lo rico. Ya estoy llorando, mira.', 'Sto per piangere. Da quanto è buono. Sto già piangendo, guarda.', 'Je vais pleurer. Tellement c’est bon. Je pleure déjà, regarde.'),
        joao: X('Silêncio no estádio. Esse prato merece respeito.', 'Silence in the stadium. This dish deserves respect.', 'Silencio en el estadio. Este plato merece respeto.', 'Silenzio allo stadio. Questo piatto merita rispetto.', 'Silence dans le stade. Ce plat mérite le respect.'),
        cadu: X('Eu não sabia que comida podia ser assim. Obrigado por me trazer.', 'I didn’t know food could be like this. Thank you for bringing me.', 'No sabía que la comida podía ser así. Gracias por traerme.', 'Non sapevo che il cibo potesse essere così. Grazie di avermi portato.', 'Je ne savais pas que la cuisine pouvait être comme ça. Merci de m’avoir emmené.') ,
        violeta: X('Massa preta com lula. O universo me ama e fez um prato para provar.', 'Black squid ink pasta. The universe loves me and made a dish to prove it.', 'Pasta negra con calamar. El universo me ama e hizo un plato para probarlo.', 'Pasta al nero di seppia. L’universo mi ama e ha fatto un piatto per dimostrarlo.', 'Des pâtes à l’encre de seiche. L’univers m’aime et a fait un plat pour le prouver.'),
        indigo: X('O molho abraça a massa. É exatamente o que um bom forro faz.', 'The sauce hugs the pasta. Exactly what a good lining does.', 'La salsa abraza la pasta. Justo lo que hace un buen forro.', 'Il sugo abbraccia la pasta. Proprio come una buona fodera.', 'La sauce enlace les pâtes. Exactement ce que fait une bonne doublure.'),
        breno: X('Carboidrato à noite. O velho Breno está tendo um treco. O novo repetiu.', 'Carbs at night. Old Breno is having a fit. The new one had seconds.', 'Carbohidratos de noche. Al viejo Breno le da algo. El nuevo repitió.', 'Carboidrati di sera. Al vecchio Breno viene un colpo. Il nuovo ha fatto il bis.', 'Des glucides le soir. L’ancien Breno fait un malaise. Le nouveau s’est resservi.') },
    },
    vinho: { lucia: X('Um brinde? À gente.', 'A toast? To us.', '¿Un brindis? Por nosotros.', 'Un brindisi? A noi.', 'On trinque ? À nous.'),
      julia: X('Uma taça só. Amanhã tem treino. Saúde!', 'Just one glass. There’s training tomorrow. Cheers!', 'Una copa nomás. Mañana hay entrenamiento. ¡Salud!', 'Solo un calice. Domani c’è allenamento. Salute!', 'Un seul verre. Demain, il y a entraînement. Santé !'),
      carla: X('Bom vinho. Seco, do jeito que eu gosto.', 'Good wine. Dry, just how I like it.', 'Buen vino. Seco, como me gusta.', 'Buon vino. Secco, come piace a me.', 'Bon vin. Sec, comme je l’aime.'),
      rosa: X('Um brinde igual ao da novela! Olhando no olho, senão dá azar.', 'A toast just like in the soap! Eye to eye, or it’s bad luck.', '¡Un brindis como en la telenovela! Mirándose a los ojos, que si no da mala suerte.', 'Un brindisi come nella telenovela! Guardandosi negli occhi, sennò porta sfortuna.', 'Un toast comme dans le feuilleton ! Les yeux dans les yeux, sinon ça porte malheur.'),
      joao: X('E vai o brinde... É TAÇA NA TAÇA! Saúde!', 'And here comes the toast... GLASS TO GLASS! Cheers!', 'Y va el brindis... ¡COPA CON COPA! ¡Salud!', 'E parte il brindisi... CALICE CONTRO CALICE! Salute!', 'Et voici le toast... VERRE CONTRE VERRE ! Santé !'),
      cadu: X('Eu não entendo de vinho. Mas esse eu entendi.', 'I don’t know wine. But this one I understood.', 'No entiendo de vinos. Pero este lo entendí.', 'Non capisco di vino. Ma questo l’ho capito.', 'Je ne connais rien au vin. Mais celui-là, je l’ai compris.') ,
      violeta: X('Cor de uva, gosto de uva, preço de anel. Saúde!', 'Color of grapes, taste of grapes, price of a ring. Cheers!', 'Color uva, sabor uva, precio de anillo. ¡Salud!', 'Colore d’uva, sapore d’uva, prezzo da anello. Salute!', 'Couleur raisin, goût raisin, prix d’une bague. Santé !'),
      indigo: X('Notas de couro e cereja. Ou eu estou inventando. Com vinho nunca se sabe.', 'Notes of leather and cherry. Or I’m making it up. With wine you never know.', 'Notas de cuero y cereza. O me lo invento. Con el vino nunca se sabe.', 'Note di cuoio e ciliegia. O me lo invento. Col vino non si sa mai.', 'Notes de cuir et de cerise. Ou j’invente. Avec le vin, on ne sait jamais.'),
      breno: X('Um brinde. A quem fica.', 'A toast. To those who stay.', 'Un brindis. Por quien se queda.', 'Un brindisi. A chi resta.', 'Un toast. À ceux qui restent.') },
    doce: { lucia: X('Sobremesa é a melhor parte. Sempre foi.', 'Dessert is the best part. It always was.', 'El postre es la mejor parte. Siempre lo fue.', 'Il dolce è la parte migliore. Lo è sempre stato.', 'Le dessert, c’est la meilleure partie. Depuis toujours.'),
      julia: X('Sobremesa também? Hoje você tá impossível.', 'Dessert too? You’re unstoppable today.', '¿Postre también? Hoy estás imposible.', 'Anche il dolce? Oggi sei incontenibile.', 'Un dessert aussi ? Tu es en feu aujourd’hui.'),
      carla: X('Doce na medida. Não enjoa.', 'Sweet in the right measure. Not cloying.', 'Dulce justo. No empalaga.', 'Dolce al punto giusto. Non stanca.', 'Sucré juste ce qu’il faut. Pas écœurant.'),
      rosa: X('Divide comigo? Não, mentira, pede outra pra você.', 'Share with me? No, kidding, order another one for yourself.', '¿Lo compartes conmigo? No, mentira, pídete otro.', 'Lo dividi con me? No, scherzo, ordinane un altro per te.', 'Tu partages avec moi ? Non, je plaisante, commandes-en un autre pour toi.'),
      joao: X('E tem prorrogação! Com sobremesa!', 'And we’re going to extra time! With dessert!', '¡Y hay alargue! ¡Con postre!', 'E si va ai supplementari! Con il dolce!', 'Et il y a des prolongations ! Avec dessert !'),
      cadu: X('Doce no fim. Fecha a conta do jantar direitinho.', 'Something sweet at the end. It closes out the dinner just right.', 'Dulce al final. Cierra la cena justito.', 'Un dolce alla fine. Chiude la cena alla perfezione.', 'Du sucré à la fin. Ça clôt le dîner comme il faut.') ,
      violeta: X('Tem coração de chocolate no prato. Amargo. Me descreveram.', 'There’s a chocolate heart on the plate. Dark. They described me.', 'Hay un corazón de chocolate en el plato. Amargo. Me describieron.', 'C’è un cuore di cioccolato nel piatto. Fondente. Mi hanno descritta.', 'Il y a un cœur en chocolat dans l’assiette. Noir. C’est mon portrait.'),
      indigo: X('Uma colher só. ...Três. Ninguém viu.', 'Just one spoonful. ...Three. No one saw.', 'Una cucharada. ...Tres. Nadie vio.', 'Solo un cucchiaio. ...Tre. Nessuno ha visto.', 'Juste une cuillère. ...Trois. Personne n’a vu.'),
      breno: X('Divide comigo? Tá. Eu peço outra. Não olha.', 'Share with me? Fine. I’ll order another. Don’t look.', '¿Lo compartes? Bueno. Pido otro. No mires.', 'Lo dividi con me? Ok. Ne prendo un altro. Non guardare.', 'On partage ? Bon. J’en commande un autre. Ne regarde pas.') },
  };
  TX.rec = [X('É o {0}! Do time da cidade!', 'That’s {0}! From the city team!', '¡Es {0}! ¡Del equipo de la ciudad!', 'È {0}! Della squadra della città!', 'C’est {0} ! De l’équipe de la ville !'),
    X('Olha ali... não é o {0}?', 'Look over there... isn’t that {0}?', 'Mira ahí... ¿no es {0}?', 'Guarda lì... non è {0}?', 'Regarde là-bas... ce n’est pas {0} ?'),
    X('Boa sorte no próximo jogo, {0}!', 'Good luck in the next match, {0}!', '¡Suerte en el próximo partido, {0}!', 'In bocca al lupo per la prossima partita, {0}!', 'Bonne chance pour le prochain match, {0} !'),
    X('Meu filho tem a sua camisa, {0}!', 'My son has your shirt, {0}!', '¡Mi hijo tiene tu camiseta, {0}!', 'Mio figlio ha la tua maglia, {0}!', 'Mon fils a ton maillot, {0} !'),
    X('Joga muito, {0}!', 'You’re a great player, {0}!', '¡Juegas muchísimo, {0}!', 'Giochi benissimo, {0}!', 'Tu joues super bien, {0} !')];
  TX.pedidoN = X('PEDIDO {0}', 'ORDER {0}', 'PEDIDO {0}', 'ORDINE {0}', 'COMMANDE {0}');
  TX.acelOff = X('Acelerar', 'Speed up', 'Acelerar', 'Accelera', 'Accélérer'); TX.acelOn = X('Acelerando', 'Speeding up', 'Acelerando', 'Accelerando', 'Accéléré');
  TX.espere = X('Aguarde aqui, por favor. Já levo você até a sua mesa.', 'Please wait here. I’ll take you to your table shortly.', 'Espere aquí, por favor. Ya lo llevo a su mesa.', 'Attenda qui, per favore. La accompagno subito al tavolo.', 'Attendez ici, s’il vous plaît. Je vous conduis à votre table.');

  // ------------------------------------------------------------------ O MÓDULO
  const CEL = 0.2, RR = 0.27;
  const ROUPA = { cas: { M: [1, 4, 5, 10, 12], F: [1, 3, 5, 7, 10, 14] }, fin: { M: [6, 6, 5], F: [2, 5, 8, 11, 14] } };
  const CORES_CLI = ['#3a64b8', '#c8352b', '#1f7a4d', '#f2c230', '#7a4fb0', '#e8742a', '#f2f2ee', '#3fb7b0', '#d95fa0', '#a3162a'];
  const CORES_FIN = ['#1c1c1f', '#1f3a73', '#5a1a26', '#f2f2ee', '#3a3a40', '#2a4a3a'];
  const CALCAS = ['#1c1c1f', '#2a3f66', '#3a3a3e', '#5b5f66', '#4a6fa5'];
  const ALVO = { bra: 10, jap: 8, ita: 7 };

  function criar(C) {
    const api = C.api, S = api.S, T = C.T, t = C.t, M = C.M, pxl = C.pxl;
    const L = { R: null, pl: null, nav: null, ags: [], pool: [], garcons: [], fila: [], tarefas: [], mats: new Map(), texs: [], geo: null, props: [], pend: [], tmp: [], t: 0, ger: 0, cena: false, cam: null, caixaJog: false, retUso: null, jogQuer: false, tChega: 0, seq: 0, tBal: 0, auto: null, erro: false };
    const dia = () => C.dd().dia | 0, hora = () => C.dd().hora;
    const dados = () => { const m = C.mt(); const r = m.rests || (m.rests = {}); if (!r.visitas) r.visitas = {}; if (!r.senha) r.senha = 100; return r; };
    // (8.1.2, pedido do Herick) o cardápio do país do clube (comidasMetro.js): mesmo preço e efeito, comida típica no barato e alta cozinha no caro
    const pais = () => { const P = M.pais && M.pais.atual(); return P && P.fora ? P.pais : ''; };
    function acertarCardapio() { try { if (C.comidas && C.comidas.aplicar(pais(), ITEM, ARTE, BEBIDA)) cacheArte.clear(); } catch (e) { console.warn('[Restaurantes] cardápio do país:', e); } }
    const reacao = (q, v, id) => (pais() && REA_FORA[q][v] && REA_FORA[q][v][id]) || REA[q][v][id];
    const varAtual = () => { if (!VARS.includes(M.restVar)) { const sv = (C.mt().rests || {}).v; M.restVar = VARS.includes(sv) ? sv : 'bra'; } return M.restVar; };
    const abertoV = (v) => hora() + 2 >= ABRE[v];                       // a viagem até lá leva 2 h: vale a hora em que chega
    const parJ = () => { const p = C.parCasa ? C.parCasa() : null; return p && M.junto === p.id && M.comp && M.comp.ator() ? p : null; };
    const falar = async (id, txt) => { try { await api.fala(id, txt); } catch (e) { /* sem fala */ } };
    const calar = () => { try { Dialogo.esconder(); } catch (e) { /* nada */ } };
    const esperar = (ms) => api.esperar(ms);
    const esp = (ms) => api.esperar(ms / (L.vel || 1));                // (8.0.17) as pausas da cena encurtam com o ACELERAR
    const vg = () => 2.1 * (L.vel > 1 ? 1.7 : 1);                       // a velocidade do garçom da cena
    const vj = () => 1.85 * (L.vel > 1 ? 1.6 : 1);                      // e a do jogador andando em cena
    // (8.0.17, pedido do Herick) o botão ACELERAR durante a cena do restaurante: as pausas ficam 3 vezes mais curtas e todo mundo anda mais rápido
    function botaoAcel(on) {
      let el = document.getElementById('rtAcel'); if (!on) { if (el) el.remove(); L.vel = 1; return; }
      if (!document.getElementById('rtAcelSt')) { const st = document.createElement('style'); st.id = 'rtAcelSt'; st.textContent = '#rtAcel{position:fixed;right:max(10px,env(safe-area-inset-right,0px));top:calc(62px + env(safe-area-inset-top,0px));z-index:15;min-height:44px;min-width:120px;padding:6px 12px;font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;background:#14202e;color:#f4f4ec;border:3px solid #f2c230;box-shadow:0 3px 0 rgba(0,0,0,.45);cursor:pointer}#rtAcel.on{background:#f2c230;color:#14202e;border-color:#b88a10}#rtAcel:focus-visible{outline:2px solid #fff;outline-offset:2px}'; document.head.appendChild(st); }
      if (!el) { el = document.createElement('button'); el.id = 'rtAcel'; el.type = 'button'; (document.getElementById('raizJogo') || document.body).appendChild(el); el.onclick = (e) => { e.stopPropagation(); L.vel = L.vel > 1 ? 1 : 3; pinta(); try { api.som(); } catch (e2) { /* sem som */ } }; }
      const pinta = () => { el.textContent = T(L.vel > 1 ? TX.acelOn : TX.acelOff); el.classList.toggle('on', L.vel > 1); el.setAttribute('aria-pressed', L.vel > 1 ? 'true' : 'false'); }; pinta();
    }
    const vivo = (g) => g === L.ger && !!L.R;
    const nomeJ = () => { try { return api.nomeJog ? api.nomeJog() : (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.nome) || ''; } catch (e) { return ''; } };
    const fakes = () => C.dd().fakes | 0;
    const mil = (n) => String(n).replace(/\d{5,}/g, (q) => q.replace(/\B(?=(\d{3})+$)/g, '\u202f'));   // 11560 vira 11 560 (como no resto da cidade grande)
    const efTxt = (ef) => Object.keys(ef).map((k) => '+' + Math.round(ef[k] * 100) + '% ' + T(TX.at[k])).join(', ');

    // ================================================================ AS PLANTAS
    function ferramentas(Lb) {
      const { k, B, bx, bq } = Lb, mesas = [];
      // (desempenho) cadeira e mesa próprias, com dois pés em lâmina no lugar de quatro: de lado leem igual e são 4 caixas a menos por peça
      const cad = (x, z, dir, c1, c2, pe) => { bx(0.42, 0.05, 0.42, c2 || c1, x, 0.44, z); bx(0.05, 0.5, 0.42, c1, x - dir * 0.19, 0.49, z); bx(0.04, 0.44, 0.38, pe, x - dir * 0.17, 0, z); bx(0.04, 0.44, 0.38, pe, x + dir * 0.17, 0, z); bq(x, z, 0.42, 0.42); B.sentar(x, z, dir, 0, 0.5); };
      const mesa2 = (x, z, o) => {
        const dx = o.red ? 0.85 : 0.72, pe = o.pe || '#2a2220';
        if (o.red) { k.prisma(B, x, z, 0.56, 0.4, 0.75, o.toalha || '#f4f0e8', 8); bq(x, z, 1.0, 1.0); }   // só a toalha (o pé fica escondido embaixo)
        else { bx(0.8, 0.04, 0.72, o.cor, x, 0.7, z); bx(0.05, 0.7, 0.6, pe, x - 0.15, 0, z); bx(0.05, 0.7, 0.6, pe, x + 0.15, 0, z); bq(x, z, 0.82, 0.74); }   // (8.1.4) os pés da mesa no meio: na ponta eles entravam na canela de quem senta
        cad(x - dx, z, 1, o.c1, o.c2, pe); cad(x + dx, z, -1, o.c1, o.c2, pe);
        const m = { x, z, pd: o.red ? 0.58 : 0.5, py: o.red ? 0.758 : 0.748, lug: [{ x: x - dx, z }, { x: x + dx, z }], gp: { x, z: z - (o.red ? 1.2 : 1.02) }, jog: !!o.jog, uso: null, suja: false, pratos: [] };
        mesas.push(m); return m;
      };
      return { mesas, mesa2 };
    }
    const quadroItem = (k, B, lado, c, y, tam, id, fundo, mold) => k.quadro(B, lado, c, y, tam, tam, (g, w, h) => { pxl(g, fundo, 0, 0, w, h); g.imageSmoothingEnabled = false; g.drawImage(canvasItem(id, 0), Math.round(w * 0.1), Math.round(h * 0.1), Math.round(w * 0.8), Math.round(h * 0.8)); }, { moldura: mold, ppm: 50 });
    // a placa de cardápio (em pé, virada para o salão): dois itens com o desenho e o preço
    const placa = (Lb, x, y, z, w, h, ids, fundo, cor) => Lb.dc({ x, y, z, w, h, ry: 0, ppm: 50, d: (g, W, Hh) => {
      pxl(g, fundo, 0, 0, W, Hh); pxl(g, cor, 0, 0, W, 2); pxl(g, cor, 0, Hh - 2, W, 2); g.imageSmoothingEnabled = false;
      const cw = W / ids.length; ids.forEach((id, i) => { const s = Math.min(Hh - 6, Math.round(cw * 0.56)); g.drawImage(canvasItem(id, 0), Math.round(i * cw + 2), 3, s, s); Lb.k.texto(g, String(ITEM[id].preco), Math.round(i * cw + s + (cw - s) / 2 + 1), Math.round(Hh / 2) + 1, 13, cor); });
    } });

    // ---------------------------------------------------------------- CHAPA 10 (28 x 18): hamburgueria de balcão
    function plantaBra(A, ferr) {
      const VM = '#c8352b', AM = '#f2c230', PR = '#1c1c1f', IN = '#c9ced4', CR = '#f4ecd8', MD = '#8a5a3a';
      const Lb = ferr.abrir(A, 'mtRest', { W: 28, D: 18, H: 3.4, dist: 12.6, baixo: VM, alto: CR, friso: PR, piso: (nt) => C.PISO.lajota(nt('#ece6da'), nt('#c4bcae')), cortes: [['NE', 2.2, 2.0], ['SO', 2.2, 1.8]] });
      const { k, B, bx, bq, dc, nt, letreiro, pendente } = Lb, F = ferramentas(Lb);
      // ---- a cozinha (norte): o piso xadrez, a chapa com a coifa, a fritadeira, a bancada, a geladeira, a máquina de milk-shake, a pia e o estoque
      dc({ x: -1.1, y: 0.011, z: -7.8, w: 25.8, h: 2.3, ry: 0, plano: 'h', ppm: 8, d: (g, w, h) => { pxl(g, nt('#e8e4da'), 0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 ? 0 : 6; x < w; x += 12) pxl(g, nt('#3a3a40'), x, y, 6, 6); } });
      bx(2.2, 0.9, 0.8, IN, -5.2, 0, -8.5); bx(2.2, 0.04, 0.8, '#2a2a2e', -5.2, 0.9, -8.5); for (let i = 0; i < 4; i++) bx(0.24, 0.04, 0.24, i % 2 ? '#5a3018' : '#7a4a2a', -5.8 + (i % 2) * 0.9, 0.94, -8.65 + Math.floor(i / 2) * 0.34);
      bx(2.4, 0.45, 0.9, IN, -5.2, 2.2, -8.5); bx(0.5, 0.75, 0.4, IN, -5.2, 2.65, -8.75); bq(-5.2, -8.5, 2.22, 0.82);
      bx(1.0, 0.9, 0.7, IN, -3.2, 0, -8.55); for (const x of [-3.42, -2.98]) bx(0.3, 0.1, 0.42, '#e8b040', x, 0.9, -8.55); bq(-3.2, -8.55, 1.02, 0.72);
      bx(3.0, 0.9, 0.7, IN, -0.6, 0, -8.55); bx(3.0, 0.05, 0.7, '#d8dce0', -0.6, 0.9, -8.55); for (let i = 0; i < 5; i++) bx(0.3, 0.1, 0.3, ['#4f9a3f', '#c8352b', '#f2c230', '#e8b060', '#f8f6f0'][i], -1.7 + i * 0.55, 0.95, -8.6); bq(-0.6, -8.55, 3.02, 0.72);
      bx(1.4, 2.0, 0.7, IN, 2.0, 0, -8.55); bx(0.02, 1.9, 0.02, '#8c9199', 2.0, 0.05, -8.19); bq(2.0, -8.55, 1.42, 0.72);
      bx(0.7, 0.9, 0.6, IN, 3.6, 0, -8.6); bx(0.6, 0.6, 0.5, '#f0a8c0', 3.6, 0.9, -8.6); bx(0.62, 0.08, 0.52, '#f8f6f0', 3.6, 1.5, -8.6); bq(3.6, -8.6, 0.72, 0.62);
      bx(1.2, 0.9, 0.6, IN, 5.2, 0, -8.6); bx(0.7, 0.04, 0.4, '#8c9199', 5.2, 0.9, -8.6); bx(0.04, 0.26, 0.04, IN, 5.2, 0.94, -8.82); bq(5.2, -8.6, 1.22, 0.62);
      bx(7.0, 0.04, 0.3, MD, -0.2, 1.75, -8.83); for (let i = 0; i < 7; i++) bx(0.3, 0.22 + (i % 3) * 0.04, 0.16, [CR, VM, AM, '#f8f6f0'][i % 4], -3.2 + i * 1.0, 1.79, -8.83);
      for (const x of [-9.2, -11.6, 8.2]) { bx(1.6, 1.9, 0.5, '#56606c', x, 0, -8.65); for (let n = 0; n < 3; n++) bx(1.4, 0.34, 0.4, ['#c9a878', '#e8e2d2', '#b8925a'][n], x, 0.2 + n * 0.58, -8.6); bq(x, -8.65, 1.62, 0.52); }
      // ---- o balcão: os dois caixas, a retirada com as lâmpadas de aquecer, a pilha de bandejas, as placas do cardápio por cima; os nomes na frente do balcão
      bx(14.4, 1.05, 0.7, VM, -1.2, 0, -6.3); bx(14.5, 0.06, 0.8, AM, -1.2, 1.05, -6.3); bq(-1.2, -6.3, 14.5, 0.8);
      bx(5.6, 1.05, 0.14, VM, -11.2, 0, -6.3); bx(5.6, 0.06, 0.2, AM, -11.2, 1.05, -6.3); bq(-11.2, -6.3, 5.6, 0.2);
      bx(8.0, 1.05, 0.14, VM, 10.0, 0, -6.3); bx(8.0, 0.06, 0.2, AM, 10.0, 1.05, -6.3); bx(1.0, 0.95, 0.03, MD, 6.8, 0, -6.21); bq(10.0, -6.3, 8.0, 0.2);
      for (const x of [-4.6, -3.4]) { bx(0.36, 0.26, 0.3, PR, x, 1.11, -6.38); bx(0.28, 0.18, 0.02, '#9dffb0', x, 1.15, -6.22); }
      for (const x of [1.7, 2.5, 3.3]) { bx(0.02, B.H - 1.95, 0.02, PR, x, 1.95, -6.3); bx(0.4, 0.14, 0.24, VM, x, 1.82, -6.3); }
      bx(0.44, 0.03, 0.32, VM, 1.8, 1.11, -6.25); bx(0.2, 0.26, 0.16, '#c9a878', 3.3, 1.11, -6.3); k.pilha(B, 5.2, 1.11, -6.3, [VM, VM, VM, VM], 0.42, 0.32);
      bx(10.6, 1.04, 0.08, PR, -1.6, 2.23, -6.78); [['smash', 'duplo'], ['frango', 'batata'], ['salada', 'combo'], ['shake', 'brownie']].forEach((ids, i) => placa(Lb, -5.5 + i * 2.6, 2.75, -6.73, 2.4, 0.9, ids, '#24201c', AM));
      for (const [x, tx] of [[-4.0, TX.letBra], [2.5, TX.letRet]]) dc({ x, y: 0.62, z: -5.94, w: 2.2, h: 0.4, ry: 0, ppm: 56, d: (g, W, Hh) => { pxl(g, CR, 0, 0, W, Hh); pxl(g, PR, 0, 0, W, 1); pxl(g, PR, 0, Hh - 1, W, 1); k.texto(g, T(tx), W / 2, Hh / 2 + 1, Math.round(Hh * 0.6), VM); } });
      // ---- a fila (as faixas no chão e a fita), a ilha de molhos no meio, a devolução de bandejas (leste) e a máquina de refri (oeste)
      dc({ x: -4.6, y: 0.012, z: -4.2, w: 0.9, h: 3.2, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { for (let y = 2; y < h; y += 8) pxl(g, nt(AM), 1, y, w - 2, 3); } });
      for (const z of [-5.5, -2.9]) bx(0.07, 0.9, 0.07, PR, -5.35, 0, z); bx(0.03, 0.06, 2.6, VM, -5.35, 0.8, -4.2); bq(-5.35, -4.2, 0.1, 2.7);
      bx(1.5, 0.95, 0.6, MD, 0, 0, 2.4); bx(1.56, 0.05, 0.66, AM, 0, 0.95, 2.4); for (let i = 0; i < 4; i++) bx(0.12, 0.2, 0.12, [VM, AM, '#f8f6f0', '#7a4a2a'][i], -0.5 + i * 0.33, 1.0, 2.4); bq(0, 2.4, 1.56, 0.66);
      bx(0.6, 1.3, 1.6, MD, 13.6, 0, -4.2); for (let n = 0; n < 3; n++) bx(0.5, 0.03, 1.4, VM, 13.55, 0.4 + n * 0.3, -4.2); bx(0.62, 0.05, 1.62, AM, 13.6, 1.3, -4.2); bq(13.6, -4.2, 0.62, 1.62);
      letreiro('L', -4.2, 2.35, 1.6, 0.4, VM, AM, T(TX.letBand));
      bx(0.7, 1.9, 1.2, '#2a2a2e', -13.6, 0, -4.2); bx(0.02, 0.9, 1.0, VM, -13.24, 0.8, -4.2); for (let i = 0; i < 4; i++) bx(0.03, 0.12, 0.12, [AM, '#e8742a', '#4f9a3f', '#f8f6f0'][i], -13.22, 1.2, -4.6 + i * 0.27); bq(-13.6, -4.2, 0.72, 1.22);
      // ---- as mesas (15): seis fileiras bem afastadas (3,8 m por 3,1 m); a do jogador é a do sul, à direita da porta
      const XS = [-11.4, -7.6, -3.8, 3.8, 7.6, 11.4], ZS = [0.8, 3.9, 7.0];
      XS.forEach((x, i) => ZS.forEach((z, j) => { if (x < -11 && z > 6) return; if (Math.abs(x) < 4 && j === 1) return; F.mesa2(x, z, { cor: MD, c1: (i + j) % 2 ? VM : '#b8860b', c2: (i + j) % 2 ? '#a82a22' : AM, jog: x === 7.6 && z === 7.0 }); bx(0.12, 0.1, 0.08, '#f8f6f0', x, 0.745, z - 0.2); if (j === 1) pendente(x, z, (i % 2) ? VM : AM); }));
      // ---- as paredes: o nome nas duas laterais, os cartazes dos lanches, o fliperama e as plantas
      letreiro('O', 2.4, 2.55, 3.6, 0.72, PR, AM, 'CHAPA 10', VM); letreiro('L', 3.2, 2.55, 3.6, 0.72, PR, AM, 'CHAPA 10', VM);
      quadroItem(k, B, 'O', 6.0, 1.75, 1.1, 'duplo', AM, PR); quadroItem(k, B, 'O', -1.2, 1.75, 1.1, 'batata', CR, PR); quadroItem(k, B, 'L', 4.2, 1.58, 0.95, 'shake', '#9bd1f0', PR); quadroItem(k, B, 'L', -0.4, 1.75, 1.1, 'smash', AM, PR);
      bx(0.7, 1.7, 0.7, '#2a3f66', 13.5, 0, 6.2); bx(0.02, 0.4, 0.5, '#3fd0e8', 13.14, 1.1, 6.2); bx(0.72, 0.2, 0.72, AM, 13.5, 1.7, 6.2); bq(13.5, 6.2, 0.72, 0.72);
      k.planta(B, -4.4, 8.45, 1.2); k.planta(B, 4.4, 8.45, 1.2); k.planta(B, -13.4, 0.4, 1.3); k.planta(B, 13.4, 0.4, 1.3); k.planta(B, -13.4, -1.6, 1.1); k.planta(B, 13.4, 8.3, 1.2);
      dc({ x: 0, y: 0.012, z: 7.4, w: 2.2, h: 1.5, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { pxl(g, nt(VM), 0, 0, w, h); pxl(g, nt(AM), 2, 2, w - 4, h - 4); pxl(g, nt(VM), 4, 4, w - 8, h - 8); } });
      // ---- quem trabalha: a caixa, o chapeiro (de costas, na chapa) e quem entrega os pedidos
      B.npc({ id: 'mtAt', seed: 611, fem: true, x: -4.0, z: -7.1, yaw: SUL, cores: [VM, PR, AM, '#f4f4f0'], nome: T(TX.nCaixa), voz: 0, txt: TX.aPedir, fn: () => pedirBalcao(), ax: -3.4, az: -5.2 });
      B.npc({ id: 'rtChapa', seed: 612, fem: false, x: -5.2, z: -7.8, yaw: NORTE, cores: ['#f4f4f0', PR, VM, '#f4f4f0'], nome: T(TX.nChapa), voz: 1 });
      B.npc({ id: 'rtEnt', seed: 613, fem: false, x: 2.5, z: -7.1, yaw: SUL, cores: [VM, PR, AM, '#f4f4f0'], nome: T(TX.nEntrega), voz: 1 });
      k.luz(B, 0xfff0d8, 0.46, 24, -6, 3.1, 0.5); k.luz(B, 0xfff0d8, 0.42, 24, 6.5, 3.1, 1.5);
      B.R.mtRestN = { v: 'bra', tipo: 'balcao', mesas: F.mesas, bar: [], porta: { x: 0, z: 8.3 }, caixa: { x: -4.6, z: -5.5 }, caixaJ: { x: -3.4, z: -5.5 }, ret: { x: 2.5, z: -5.5 }, esperaJ: { x: 1.3, z: -4.3 },
        espera: [[0.5, -4.7], [3.5, -4.3], [4.5, -4.8], [0.1, -3.7], [5.0, -3.8]].map(([x, z]) => ({ x, z, uso: null })), band: { x: 12.8, z: -4.2, yaw: LESTE }, bases: [],
        camBalcao: { px: -0.6, py: 1.9, pz: -3.6, tx: -3.9, ty: 1.25, tz: -6.3 }, camRet: { px: 5.4, py: 1.9, pz: -3.6, tx: 2.4, ty: 1.25, tz: -6.3 } };
      return C.pronto(B);
    }

    // ---------------------------------------------------------------- SAKURA SUSHI (28 x 18): japonês com balcão de sushi e garçons
    // (8.0.24, pedido do Herick) O CORDÃO DA ENTRADA (o vermelho de cinema): pedestais dourados de parede a parede na linha onde ele para,
    //   com um PORTÃO de corda logo a leste do púlpito (g0..g1). Fechado, ninguém passa; abre (a corda fica pendurada num pedestal) quando
    //   a anfitriã ou o maître leva alguém, quando ele já foi liberado ou quando um cliente vai passar. Os trechos fixos entram na colisão
    //   (R.col: os clientes passam pelo portão); o portão fechado vale pela trava do tick (antes ela era uma parede invisível).
    // (8.0.32, pedido do Herick) A SAÍDA: um vão largo no cordão (s0..s1, a oeste do púlpito), com dois pedestais altos, a placa SAÍDA e a
    //   passadeira até a porta. Quem vai embora sai por ali (sairPassos) e quem chega entra pelo portão (planoMesa, planoBar): antes todo mundo
    //   entrava e saía pelo mesmo portão e se embolava. O jogador continua preso pela trava do tick até pedir a mesa (vale para a largura toda).
    function cordao(A, Lb, z, xp0, xp1, s0, s1) {
      const { bx, bq, B } = Lb, OUc = '#c9a43a', OUe = '#8a6a1a', VR = '#a8202a', VRe = '#7a1420', g0 = xp1 + 0.12, g1 = xp1 + 1.42, x0 = Lb.x0 + 0.05, x1 = Lb.x1 - 0.05;
      const poste = (x) => { bx(0.28, 0.03, 0.28, OUe, x, 0, z); bx(0.08, 0.92, 0.08, OUc, x, 0.03, z); bx(0.13, 0.08, 0.13, OUc, x, 0.94, z); bx(0.05, 0.05, 0.05, OUe, x, 0.86, z); };
      const corda = (G, a, b) => { const w = (b - a) / 3; (G ? (W, H, D, c, x, y, zz) => G.box(W, H, D, c, x, y, zz) : bx)(w + 0.02, 0.05, 0.05, VR, a + w / 2, 0.82, z); (G ? (W, H, D, c, x, y, zz) => G.box(W, H, D, c, x, y, zz) : bx)(w + 0.02, 0.05, 0.05, VRe, a + w * 1.5, 0.74, z); (G ? (W, H, D, c, x, y, zz) => G.box(W, H, D, c, x, y, zz) : bx)(w + 0.02, 0.05, 0.05, VR, a + w * 2.5, 0.82, z); };
      const trecho = (a, b) => { if (b - a < 0.3) return; const n = Math.max(1, Math.round((b - a) / 1.5)), w = (b - a) / n; for (let i = 0; i <= n; i++) poste(a + i * w); for (let i = 0; i < n; i++) corda(null, a + i * w + 0.05, a + (i + 1) * w - 0.05); bq((a + b) / 2, z, b - a, 0.14); };
      let saida = null;
      if (s0 != null) {
        if (s0 > xp1) { trecho(x0, xp0 - 0.02); trecho(g1, s0); } else { trecho(x0, s0); trecho(s1, xp0 - 0.02); } const VD = '#2a7a4a';   // (8.0.53) a saída pode ficar do lado de cá ou de lá do portão
        for (const x of [s0, s1]) { bx(0.3, 0.03, 0.3, OUe, x, 0, z); bx(0.09, 1.62, 0.09, OUc, x, 0.03, z); bx(0.14, 0.08, 0.14, OUc, x, 1.65, z); bq(x, z, 0.3, 0.3); }   // os pedestais altos da saída
        bx(s1 - s0, 0.06, 0.06, OUc, (s0 + s1) / 2, 1.66, z);
        Lb.dc({ x: (s0 + s1) / 2, y: 1.2, z: z + 0.04, w: s1 - s0 - 0.14, h: 0.44, ry: 0, ppm: 50, d: (g, W, Hh) => { pxl(g, VD, 0, 0, W, Hh); pxl(g, '#f4f0e6', 0, 0, W, 2); pxl(g, '#f4f0e6', 0, Hh - 2, W, 2); Lb.k.texto(g, T(TX.saida), W / 2, Hh / 2 + 1, Math.round(Hh * 0.72), '#f4f0e6'); } });
        Lb.dc({ x: (s0 + s1) / 2, y: 0.011, z: (z - 1.0 + Lb.z1) / 2, w: s1 - s0 - 0.2, h: Lb.z1 - z + 1.0, ry: 0, plano: 'h', ppm: 10, d: (g, W, Hh) => { pxl(g, '#24563a', 0, 0, W, Hh); pxl(g, '#c9a43a', 1, 0, 1, Hh); pxl(g, '#c9a43a', W - 2, 0, 1, Hh); } });   // a passadeira verde até a porta
        saida = { x: (s0 + s1) / 2, z };
      } else trecho(x0, xp0 - 0.02);
      trecho(s0 != null && s0 > xp1 ? s1 : g1, x1); poste(g0); bq(g0, z, 0.14, 0.14);
      const Gf = new A.Geo(); corda(Gf, g0 + 0.05, g1 - 0.05); const fechado = Gf.malha(A.MAT); B.grupo.add(fechado);
      const Ga = new A.Geo(); Ga.box(0.05, 0.62, 0.05, VR, g0 + 0.06, 0.24, z + 0.04); Ga.box(0.07, 0.07, 0.07, OUc, g0 + 0.06, 0.18, z + 0.04); const aberto = Ga.malha(A.MAT); aberto.visible = false; B.grupo.add(aberto);
      return { fechado, aberto, x: (g0 + g1) / 2, z, aberta: false, saida };
    }
    function plantaJap(A, ferr) {
      const MD = '#6a4428', ESC = '#2a2220', VM = '#b83a2e', PP = '#f2ead8', BB = '#7a9a4a', PR = '#1c1c1f';
      const Lb = ferr.abrir(A, 'mtRest', { W: 28, D: 18, H: 3.4, dist: 12.6, baixo: '#3a2a22', alto: '#efe6d2', friso: PR, piso: (nt) => C.PISO.madeira(nt('#7a5638'), nt('#644630')), cortes: [['NO', 2.2, 2.0], ['SE', 2.2, 1.8]] });
      const { k, B, bx, bq, dc, nt, letreiro, pendente } = Lb, F = ferramentas(Lb), bar = [];
      // ---- o balcão de sushi (norte): o tampo claro, a vitrine de peixes, as banquetas, o sushiman e a estante de louças atrás; fechado dos dois lados
      bx(9.4, 1.0, 0.7, ESC, -3.0, 0, -6.3); bx(9.5, 0.06, 0.8, '#d8b888', -3.0, 1.0, -6.3); bq(-3.0, -6.3, 9.5, 0.8);
      bx(6.0, 0.22, 0.3, '#cfe8f4', -3.0, 1.06, -6.52); for (let i = 0; i < 6; i++) bx(0.6, 0.08, 0.2, ['#f08a50', '#c8352b', '#f8f0e0'][i % 3], -5.4 + i * 0.96, 1.07, -6.52);
      for (let i = 0; i < 7; i++) { const x = -6.6 + i * 1.2; k.prisma(B, x, -5.45, 0.19, 0.64, 0.72, VM, 8); bx(0.05, 0.64, 0.05, PR, x, 0, -5.45); bq(x, -5.45, 0.3, 0.3); B.sentar(x, -5.45, 0, -1, 0.72); bar.push({ bar: true, x, z: -5.45, pd: 0.5, py: 1.068, lug: [{ x, z: -5.45 }], uso: null, suja: false, pratos: [] }); }
      bx(9.0, 0.9, 0.6, MD, -3.0, 0, -8.6); bx(9.0, 0.04, 0.6, '#d8b888', -3.0, 0.9, -8.6); bq(-3.0, -8.6, 9.02, 0.62);
      for (let i = 0; i < 4; i++) { bx(0.5, 0.03, 0.34, '#c9a878', -6.0 + i * 2.0, 0.94, -8.55); bx(0.24, 0.06, 0.1, i % 2 ? '#f08a50' : '#c8352b', -6.0 + i * 2.0, 0.97, -8.55); }
      for (let n = 0; n < 2; n++) { bx(8.6, 0.04, 0.28, MD, -3.0, 1.7 + n * 0.5, -8.84); for (let i = 0; i < 8; i++) bx(0.34, 0.14 + ((i + n) % 3) * 0.07, 0.2, [PP, VM, '#2f4a6a', PR, '#d8b888'][(i + n * 2) % 5], -6.8 + i * 1.08, 1.74 + n * 0.5, -8.84); }
      letreiro('N', -3.0, 2.95, 3.2, 0.52, VM, PP, 'SAKURA SUSHI', PR);
      bx(0.12, 1.0, 2.8, ESC, -7.76, 0, -7.6); bq(-7.76, -7.6, 0.14, 2.8); bx(2.1, 0.95, 0.06, MD, 2.8, 0, -6.3); bq(2.8, -6.3, 2.1, 0.1); bx(0.1, 1.0, 2.0, ESC, 3.9, 0, -7.3); bq(3.9, -7.3, 0.14, 2.0);   // (revisão) a área do sushiman fechada dos dois lados
      // ---- a passagem da cozinha (nordeste): o aparador onde os garçons pegam os pratos, a cortina de tiras na porta e o aquário
      bx(3.4, 0.95, 0.6, MD, 5.6, 0, -8.6); bx(3.5, 0.05, 0.66, '#d8b888', 5.6, 0.95, -8.6); for (let i = 0; i < 3; i++) { bx(0.34, 0.03, 0.3, PR, 4.6 + i * 1.0, 1.0, -8.6); bx(0.16, 0.06, 0.14, ['#f08a50', '#f8f0e0', '#c8352b'][i], 4.6 + i * 1.0, 1.03, -8.6); } bq(5.6, -8.6, 3.5, 0.66);
      bx(1.3, 2.2, 0.06, PR, 9.2, 0, -8.95); for (let i = 0; i < 5; i++) bx(0.24, 0.9, 0.03, i % 2 ? VM : '#2f4a6a', 8.7 + i * 0.25, 1.3, -8.9);
      bx(2.2, 0.8, 0.6, ESC, 12.2, 0, -8.6); bx(2.1, 0.8, 0.5, '#3a8ab8', 12.2, 0.8, -8.6); bx(2.2, 0.06, 0.6, ESC, 12.2, 1.6, -8.6); for (let i = 0; i < 4; i++) bx(0.16, 0.08, 0.02, i % 2 ? '#f08a50' : '#f2c230', 11.5 + i * 0.45, 1.0 + (i % 3) * 0.18, -8.33); bq(12.2, -8.6, 2.22, 0.62);
      bx(2.6, 1.6, 0.5, MD, -10.0, 0, -8.6); for (let i = 0; i < 3; i++) { k.prisma(B, -10.8 + i * 0.8, -8.6, 0.3, 0.5, 1.0, '#c9a878', 8); k.prisma(B, -10.8 + i * 0.8, -8.6, 0.31, 0.7, 0.76, PR, 8); } bq(-10.0, -8.6, 2.62, 0.62);
      // ---- o canto do tatame (noroeste): o tablado com a mesa baixa e as almofadas (enfeite)
      bx(4.2, 0.16, 3.0, '#c9b078', -11.4, 0, -4.9); bx(4.2, 0.03, 0.06, ESC, -11.4, 0.16, -3.42); bx(1.4, 0.2, 0.8, ESC, -11.4, 0.16, -4.9); for (const [x, z] of [[-12.5, -4.9], [-10.3, -4.9], [-11.4, -5.8], [-11.4, -4.0]]) bx(0.5, 0.08, 0.5, VM, x, 0.16, z); bx(0.2, 0.12, 0.2, PP, -11.4, 0.36, -4.9); bq(-11.4, -4.9, 4.2, 3.0);
      // ---- as mesas (15): as alas com biombos nas paredes e as fileiras do meio (3,8 m por 3,2 m); o jardim seco no centro; a do jogador é a do sul
      const XS = [-11.2, -7.4, -3.6, 3.6, 7.4, 11.2], ZS = [-1.2, 2.0, 5.2];
      XS.forEach((x, i) => ZS.forEach((z, j) => { if (Math.abs(x) < 4 && z > 5) return; if (x > 11 && z > 5) return; const jog = x === 7.4 && z === 5.2; F.mesa2(x, z, { cor: ESC, c1: MD, c2: VM, jog }); bx(0.1, 0.08, 0.1, PP, x, 0.745, z - 0.22); if ((i + j) % 2 === 0 && !jog) pendente(x, z, VM); }));
      for (const sx of [-1, 1]) for (const z of [0.4, 3.6]) { if (sx > 0 && z > 3) continue; bx(2.4, 1.5, 0.06, MD, sx * 12.8, 0, z); bx(2.2, 1.1, 0.03, PP, sx * 12.8, 0.28, z + 0.04); bq(sx * 12.8, z, 2.4, 0.08); }
      dc({ x: 0, y: 0.012, z: 0.4, w: 1.4, h: 3.0, ry: 0, plano: 'h', ppm: 12, d: (g, w, h) => { pxl(g, nt('#d8d0bc'), 0, 0, w, h); for (let y = 1; y < h; y += 3) pxl(g, nt('#c4baa4'), 0, y, w, 1); } });
      for (const [w, d, x, z] of [[1.5, 0.08, 0, -1.12], [1.5, 0.08, 0, 1.92], [0.08, 3.0, -0.72, 0.4], [0.08, 3.0, 0.72, 0.4]]) bx(w, 0.14, d, '#6a6a6a', x, 0, z);
      bx(0.5, 0.26, 0.4, '#6a6a6a', 0.1, 0, -0.5); k.planta(B, 0, 1.3, 0.9, ESC, '#3a7a3a'); bx(0.26, 0.5, 0.26, '#8a8a8a', 0.1, 0, 0.4); bx(0.4, 0.08, 0.4, '#6a6a6a', 0.1, 0.5, 0.4); bx(0.2, 0.16, 0.2, '#ffe8a0', 0.1, 0.58, 0.4); bx(0.44, 0.06, 0.44, '#6a6a6a', 0.1, 0.74, 0.4); bq(0, 0.4, 1.5, 3.0);
      // ---- o aparador de apoio (leste): de onde saem os pratos da mesa do jogador
      bx(0.5, 0.9, 1.7, MD, 13.6, 0, 5.2); bx(0.56, 0.05, 1.76, '#d8b888', 13.6, 0.9, 5.2); for (let i = 0; i < 2; i++) { bx(0.26, 0.03, 0.3, PR, 13.55, 0.95, 4.8 + i * 0.8); bx(0.12, 0.06, 0.14, ['#f08a50', '#c8352b'][i], 13.55, 0.98, 4.8 + i * 0.8); } bq(13.6, 5.2, 0.56, 1.76);
      // ---- a entrada: o púlpito da anfitriã (a espera fica ao lado, fora da porta), os bambus e os quadros de cerejeira
      bx(0.6, 1.0, 0.4, MD, 2.8, 0, 7.0); bx(0.66, 0.04, 0.46, VM, 2.8, 1.0, 7.0); bq(2.8, 7.0, 0.66, 0.46);
      const portao = cordao(A, Lb, 7.0, 2.47, 3.13, -6.2, -4.4);   // (8.1.1) a saída longe da porta do meio, do outro lado da anfitriã
      for (const [x, z] of [[-9.6, 8.45], [10.4, 8.45], [-13.4, 8.3], [13.4, -2.0], [-13.4, -2.0], [-8.55, -6.9]]) { k.prisma(B, x, z, 0.2, 0, 0.4, ESC, 6); for (let i = 0; i < 3; i++) bx(0.05, 1.5 + i * 0.25, 0.05, BB, x - 0.08 + i * 0.08, 0.4, z + (i - 1) * 0.06); bx(0.3, 0.2, 0.3, '#5a8a3a', x, 1.7, z); bq(x, z, 0.4, 0.4); }
      const cerej = (g, w, h) => { pxl(g, PP, 0, 0, w, h); pxl(g, '#5a3a22', w * 0.46, h * 0.4, 3, h * 0.6); pxl(g, '#5a3a22', w * 0.3, h * 0.5, w * 0.2, 2); for (let i = 0; i < 26; i++) pxl(g, i % 3 ? '#f0a8b8' : '#e87090', (i * 17) % (w - 4) + 1, (i * 11) % Math.round(h * 0.55) + 2, 3, 3); pxl(g, VM, w - 9, h - 9, 5, 5); };
      for (const lado of ['O', 'L']) for (const c of [-3.4, 2.0, 6.4]) { if (lado === 'L' && c > 6) continue; k.quadro(B, lado, c, 1.9, 1.6, 1.05, cerej, { moldura: PR, ppm: 40 }); }
      quadroItem(k, B, 'L', -5.6, 2.0, 0.95, 'barcaJ', PP, VM); quadroItem(k, B, 'O', -0.7, 2.0, 0.95, 'lamen', PP, VM);
      for (const x of [-6.0, -3.0, 0]) pendente(x, -5.6, PP);
      // ---- quem trabalha: a anfitriã na entrada e o sushiman atrás do balcão (os garçons andam: entrou())
      B.npc({ id: 'mtAt', seed: 621, fem: true, x: 2.8, z: 6.4, yaw: SUL, cores: [VM, PR, PP, PR], nome: T(TX.nAnf), voz: 0, txt: TX.aMesa, fn: () => pedirMesa(), ax: 2.8, az: 7.8 });
      B.npc({ id: 'rtSushi', seed: 622, fem: false, x: -3.0, z: -7.2, yaw: SUL, cores: ['#f4f4f0', PR, VM, '#f4f4f0'], nome: T(TX.nSushi), voz: 1 });
      k.luz(B, 0xffe8c8, 0.46, 24, -6, 3.1, 0.5); k.luz(B, 0xffe8c8, 0.42, 24, 6.5, 3.1, 1.5);
      B.R.mtRestN = { v: 'jap', tipo: 'mesa', portao, mesas: F.mesas, bar, porta: { x: 0, z: 8.3 }, sai: { x: -5.3, z: 8.3 }, anf: { x: 2.8, z: 6.4 }, esperaAnf: [[4.4, 7.3], [5.3, 7.8]], passe: { x: 5.6, z: -7.7 }, apoio: { x: 12.9, z: 5.2, yaw: LESTE },
        bases: [{ x: 3.2, z: -5.2, yaw: SUL }, { x: 8.0, z: -5.2, yaw: SUL }], coresG: [PR, PR, VM, PR] };
      return C.pronto(B);
    }

    // ---------------------------------------------------------------- STELLA D’ORO (30 x 19): alta gastronomia italiana
    function plantaIta(A, ferr) {
      const VN = '#5a1a26', OU = '#c9a43a', CR = '#f2ead8', MD = '#3a2418', PR = '#1c1c1f', VD = '#1f3a2e';
      const Lb = ferr.abrir(A, 'mtRest', { W: 30, D: 19, H: 3.8, dist: 13.2, baixo: VN, alto: CR, friso: OU, piso: (nt) => C.PISO.lajota(nt('#e8dcc4'), nt('#b8a888')), cortes: [['NE', 1.6, 1.4], ['NO', 1.6, 1.4]] });
      const { k, B, bx, bq, dc, nt, letreiro } = Lb, F = ferramentas(Lb);
      // ---- o tapete do corredor central
      dc({ x: 0, y: 0.012, z: -0.1, w: 2.6, h: 15.0, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { pxl(g, nt(VN), 0, 0, w, h); pxl(g, nt(OU), 1, 1, w - 2, 1); pxl(g, nt(OU), 1, h - 2, w - 2, 1); pxl(g, nt(OU), 1, 1, 1, h - 2); pxl(g, nt(OU), w - 2, 1, 1, h - 2); for (let y = 8; y < h - 6; y += 12) { pxl(g, nt(OU), w / 2 - 2, y, 4, 1); pxl(g, nt(OU), w / 2 - 1, y - 1, 2, 3); } } });   // (8.0.53) o tapete do corredor para no cordão: a porta do meio agora é só da saída
      // ---- a adega (noroeste): a parede de vinhos (as garrafas são um desenho só), o barril, a mesa alta de degustação e a placa
      bx(6.6, 2.7, 0.5, MD, -7.0, 0, -9.2); bq(-7.0, -9.2, 6.62, 0.52);
      dc({ x: -7.0, y: 1.4, z: -8.94, w: 6.4, h: 2.5, ry: 0, ppm: 16, d: (g, w, h) => { pxl(g, '#2a1a12', 0, 0, w, h); for (let y = 0; y < h; y += 7) { pxl(g, '#5a3a22', 0, y + 6, w, 1); for (let x = 1; x < w - 3; x += 5) { pxl(g, [VD, '#3a1420', '#16281f', '#4a1a2a'][((x / 5) + (y / 7)) & 3], x, y + 1, 3, 5); if (((x / 5) * 7 + (y / 7) * 3) % 5 < 1) pxl(g, OU, x, y + 3, 3, 1); } } } });
      letreiro('N', -7.0, 3.2, 2.2, 0.44, VN, OU, T(TX.letAdega), OU);
      k.prisma(B, -11.6, -7.6, 0.42, 0, 0.9, '#6a4428', 10); k.prisma(B, -11.6, -7.6, 0.44, 0.2, 0.26, PR, 10); k.prisma(B, -11.6, -7.6, 0.44, 0.64, 0.7, PR, 10); bx(0.1, 0.3, 0.1, VD, -11.7, 0.9, -7.6); bq(-11.6, -7.6, 0.9, 0.9);
      k.prisma(B, -12.2, -4.6, 0.45, 1.02, 1.08, MD, 10); bx(0.1, 1.02, 0.1, PR, -12.2, 0, -4.6); k.prisma(B, -12.2, -4.6, 0.3, 0, 0.04, PR, 8); bx(0.1, 0.3, 0.1, VD, -12.3, 1.08, -4.6); bx(0.07, 0.14, 0.07, '#eef4f8', -12.0, 1.08, -4.5); bq(-12.2, -4.6, 0.7, 0.7);
      for (const dx of [-0.85, 0.85]) { k.prisma(B, -12.2 + dx, -4.6, 0.18, 0.7, 0.76, VN, 8); bx(0.05, 0.7, 0.05, PR, -12.2 + dx, 0, -4.6); bq(-12.2 + dx, -4.6, 0.3, 0.3); }
      // ---- o aparador do passe (norte, no meio) com as cloches e a porta vaivém da cozinha
      bx(4.4, 0.95, 0.6, MD, 0, 0, -9.1); bx(4.5, 0.05, 0.66, '#d8d0c0', 0, 0.95, -9.1); for (let i = 0; i < 3; i++) { bx(0.36, 0.02, 0.36, '#f8f6f0', -1.4 + i * 1.4, 1.0, -9.1); k.prisma(B, -1.4 + i * 1.4, -9.1, 0.15, 1.02, 1.16, '#c9ced4', 8); } bq(0, -9.1, 4.5, 0.66);
      for (const s of [-1, 1]) { bx(0.9, 2.1, 0.05, '#6a4428', 3.6 + s * 0.46, 0, -9.44); bx(0.3, 0.3, 0.03, '#cfe8f4', 3.6 + s * 0.46, 1.5, -9.4); }
      // ---- o piano (nordeste): o tablado, o piano de cauda e a banqueta
      bx(4.4, 0.14, 3.2, MD, 10.6, 0, -7.5); bx(4.44, 0.03, 3.24, OU, 10.6, 0.12, -7.5); bq(10.6, -7.5, 4.44, 3.24);
      bx(1.5, 0.5, 1.9, PR, 11.0, 0.86, -7.7); bx(1.5, 0.1, 0.5, PR, 11.0, 0.8, -6.6); bx(1.3, 0.04, 0.3, '#f8f6f0', 11.0, 0.9, -6.5); for (let i = 0; i < 5; i++) bx(0.08, 0.045, 0.18, PR, 10.5 + i * 0.25, 0.9, -6.56); for (const [x, z] of [[10.4, -6.9], [11.6, -6.9], [11.0, -8.5]]) bx(0.08, 0.72, 0.08, PR, x, 0.14, z); bx(1.5, 0.03, 1.6, '#2a2a2e', 11.2, 1.36, -7.8); bx(0.03, 0.5, 0.03, PR, 11.6, 1.36, -7.4);   // (8.1.4) o teclado subiu para a altura de um piano de verdade (0,76 m do tablado): o joelho do pianista entrava nele
      bx(0.7, 0.44, 0.36, VN, 11.0, 0.14, -6.15);
      // ---- as colunas, os lustres (cruz dourada com velas), as cortinas com pregas, os quadros e as flores
      for (const x of [-4.2, 4.2, -11.0, 7.2]) { k.prisma(B, x, -5.4, 0.24, 0, B.H, CR, 8); k.prisma(B, x, -5.4, 0.32, 0, 0.3, OU, 8); bq(x, -5.4, 0.6, 0.6); }
      for (const [x, z] of [[-7.4, 0.2], [7.4, 0.2], [0, -4.4], [0, 4.6]]) { bx(0.03, B.H - 2.75, 0.03, OU, x, 2.75, z); bx(1.0, 0.07, 0.08, OU, x, 2.68, z); bx(0.08, 0.07, 1.0, OU, x, 2.68, z); for (const [a, b] of [[-0.46, 0], [0.46, 0], [0, -0.46], [0, 0.46]]) bx(0.08, 0.16, 0.08, '#fff4c8', x + a, 2.75, z + b); }
      for (const sx of [-1, 1]) for (const z of [-2.6, 2.0, 6.6]) { for (let i = 0; i < 3; i++) bx(0.1 + (i % 2) * 0.06, 3.0, 0.3, i % 2 ? '#6e2230' : VN, sx * 14.9, 0.3, z - 0.3 + i * 0.3); bx(0.2, 0.2, 1.1, OU, sx * 14.86, 3.25, z); }
      const paisagem = (g, w, h) => { pxl(g, '#f0d8a8', 0, 0, w, h); pxl(g, '#e8a868', 0, h * 0.3, w, h * 0.2); pxl(g, '#8a9a4a', 0, h * 0.5, w, h * 0.5); pxl(g, '#6a7a3a', 0, h * 0.7, w, h * 0.3); for (let i = 0; i < 5; i++) pxl(g, '#2a4a2a', 6 + i * Math.round(w / 5.4), h * 0.34, 3, h * 0.26); pxl(g, '#c86a4a', w * 0.6, h * 0.5, 10, 6); pxl(g, '#f8f0d8', w * 0.6 + 1, h * 0.5 + 3, 8, 5); pxl(g, '#f8e8a0', w * 0.2, h * 0.1, 6, 6); };
      const natureza = (g, w, h) => { pxl(g, '#3a2a22', 0, 0, w, h); pxl(g, '#6a4428', 0, h * 0.7, w, h * 0.3); pxl(g, VD, w * 0.2, h * 0.3, 6, h * 0.42); pxl(g, '#7a1428', w * 0.5, h * 0.52, 8, 8); pxl(g, '#f2c230', w * 0.66, h * 0.56, 7, 6); pxl(g, '#8a9a3a', w * 0.42, h * 0.6, 6, 5); pxl(g, '#eef4f8', w * 0.8, h * 0.44, 5, 12); };
      for (const lado of ['O', 'L']) { k.quadro(B, lado, -0.3, 2.1, 2.2, 1.3, paisagem, { moldura: OU, ppm: 34 }); k.quadro(B, lado, 4.3, 2.1, 1.4, 1.1, natureza, { moldura: OU, ppm: 34 }); k.quadro(B, lado, -4.9, 2.1, 1.4, 1.1, natureza, { moldura: OU, ppm: 34 }); }
      letreiro('N', 6.0, 3.2, 3.0, 0.5, VN, OU, 'STELLA D’ORO', OU);
      for (const [x, z] of [[13.8, -4.6], [-13.8, 8.6]]) { k.prisma(B, x, z, 0.26, 0, 0.8, OU, 8); k.prisma(B, x, z, 0.4, 0.8, 1.3, '#2a5a2a', 8); for (const [a, b, c] of [[-0.18, 0.1, '#c8352b'], [0.16, -0.12, '#e87090'], [0.02, 0.2, '#f8f0d8'], [-0.05, -0.2, '#c8352b']]) bx(0.16, 0.16, 0.16, c, x + a, 1.26, z + b); bq(x, z, 0.62, 0.62); }
      // ---- as mesas redondas com toalha e vela (16), bem afastadas (4,2 m por 3,6 m); a do jogador é a do sul, à direita
      const XS = [-11.6, -7.4, -3.2, 3.2, 7.4, 11.6], ZS = [-1.6, 2.0, 5.6];
      XS.forEach((x) => ZS.forEach((z) => { if (Math.abs(x) < 4 && z > 5) return; F.mesa2(x, z, { red: true, cor: '#f8f6f0', toalha: '#ece4d2', c1: MD, c2: VN, jog: x === 7.4 && z === 5.6 }); bx(0.06, 0.12, 0.06, CR, x, 0.755, z - 0.3); bx(0.03, 0.04, 0.03, '#ffc850', x, 0.875, z - 0.3); }));
      // ---- o aparador de apoio (leste): de onde saem os pratos da mesa do jogador
      bx(0.5, 0.92, 1.4, MD, 14.6, 0, 3.8); bx(0.56, 0.05, 1.46, '#d8d0c0', 14.6, 0.92, 3.8); for (let i = 0; i < 2; i++) { bx(0.34, 0.02, 0.34, '#f8f6f0', 14.55, 0.97, 3.42 + i * 0.76); k.prisma(B, 14.55, 3.42 + i * 0.76, 0.14, 0.99, 1.12, '#c9ced4', 8); } bq(14.6, 3.8, 0.56, 1.46);
      // ---- a entrada: o púlpito do maître (a espera fica ao lado, fora da porta) e as topiárias nos cantos e longe do púlpito
      // (8.0.53, pedido do Herick: "a entrada está no mesmo lugar que a saída") o púlpito e o portão de quem chega foram para o oeste
      //   (x = -6,4), longe do vão da SAÍDA (-2,2 a -0,4): quem chega entra pela porta da esquerda e segue o tapete vermelho; quem sai vai pela
      //   passadeira verde até a porta do meio. Antes as duas filas se cruzavam na mesma porta.
      const PX = -6.4;
      bx(0.6, 1.05, 0.44, MD, PX, 0, 7.6); bx(0.68, 0.05, 0.5, OU, PX, 1.05, 7.6); bq(PX, 7.6, 0.68, 0.5);
      // (8.1.1, pedido do Herick: "3 coisas em 3 lugares diferentes") a porta por onde ele chega fica no MEIO (x = 0), o maître com o
      //   portão de quem entra à esquerda (x = -6,4) e o vão verde da SAÍDA à direita, tão longe do meio quanto o maître (4,4 a 6,2)
      const portao = cordao(A, Lb, 7.6, PX - 0.34, PX + 0.34, 4.4, 6.2);
      dc({ x: portao.x, y: 0.011, z: (7.6 - 0.2 + Lb.z1) / 2, w: 1.1, h: Lb.z1 - 7.6 + 0.2, ry: 0, plano: 'h', ppm: 10, d: (g, w, h) => { pxl(g, nt(VN), 0, 0, w, h); pxl(g, nt(OU), 1, 0, 1, h); pxl(g, nt(OU), w - 2, 0, 1, h); } });   // o tapete vermelho da entrada, da porta até o portão
      for (const x of [-11.6, 14.2]) { k.prisma(B, x, 8.95, 0.22, 0, 0.44, OU, 8); bx(0.5, 0.5, 0.5, '#2a5a2a', x, 0.5, 8.95); bx(0.34, 0.34, 0.34, '#3a7a3a', x, 1.0, 8.95); bq(x, 8.95, 0.5, 0.5); }   // (8.1.1, pedido do Herick) as topiárias só nos cantos: nada no caminho da porta, do maître e da saída
      // ---- quem trabalha: o maître na entrada e o pianista (os garçons andam: entrou())
      B.npc({ id: 'mtAt', seed: 631, fem: false, x: PX, z: 7.0, yaw: SUL, cores: [PR, PR, '#f4f4f0', PR], nome: T(TX.nMaitre), voz: 1, txt: TX.aMesa, fn: () => pedirMesa(), ax: PX, az: 8.4 });
      B.npc({ id: 'rtPiano', seed: 632, fem: true, x: 11.0, z: -6.15, senta: 0.6, yaw: NORTE, cores: [PR, PR, OU, PR], nome: T(TX.nPiano), voz: 0 });
      k.luz(B, 0xffe2b0, 0.48, 26, -6.5, 3.3, 0.5); k.luz(B, 0xffe2b0, 0.44, 26, 6.5, 3.3, 1.5);
      B.R.mtRestN = { v: 'ita', tipo: 'mesa', portao, mesas: F.mesas, bar: [], porta: { x: 0, z: 8.8 }, entra: { x: portao.x, z: 8.8 }, sai: { x: 5.3, z: 8.8 }, anf: { x: PX, z: 7.0 }, esperaAnf: [[PX - 1.6, 7.9], [PX - 2.5, 8.4]], passe: { x: 0, z: -8.2 }, apoio: { x: 13.9, z: 3.8, yaw: LESTE },
        bases: [{ x: -2.4, z: -7.0, yaw: SUL }, { x: 2.4, z: -7.0, yaw: SUL }], coresG: ['#f4f4f0', PR, PR, PR] };
      return C.pronto(B);
    }
    function construir(A, ferr) { acertarCardapio(); const v = varAtual(); return (v === 'ita' ? plantaIta : v === 'jap' ? plantaJap : plantaBra)(A, ferr); }

    // ================================================================ A GRADE E O A* (o mesmo motor do ctVida.js)
    function montarNav(R) {
      const Lm = R.lim, nx = Math.floor((Lm.x1 - Lm.x0) / CEL) + 1, nz = Math.floor((Lm.z1 - Lm.z0) / CEL) + 1, livre = new Uint8Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = Lm.x0 + i * CEL, z = Lm.z0 + j * CEL; let ok = 1; for (const b of R.col) if (x > b.x0 - RR && x < b.x1 + RR && z > b.z0 - RR && z < b.z1 + RR) { ok = 0; break; } livre[j * nx + i] = ok; }
      L.nav = { nx, nz, livre, x0: Lm.x0, z0: Lm.z0, tmp: new Uint8Array(nx * nz), g: new Float32Array(nx * nz), de: new Int32Array(nx * nz), fech: new Uint8Array(nx * nz), heap: [] };
    }
    const celDe = (x, z) => { const N = L.nav; return [clamp(Math.round((x - N.x0) / CEL), 0, N.nx - 1), clamp(Math.round((z - N.z0) / CEL), 0, N.nz - 1)]; };
    const cen = (i, j) => ({ x: L.nav.x0 + i * CEL, z: L.nav.z0 + j * CEL });
    function livreEm(G, i, j) { const N = L.nav; return i >= 0 && j >= 0 && i < N.nx && j < N.nz && G[j * N.nx + i] === 1; }
    const livreXZ = (x, z) => { const [i, j] = celDe(x, z); return livreEm(L.nav.livre, i, j); };
    function maisPerto(G, i, j) {
      if (livreEm(G, i, j)) return [i, j];
      for (let r = 1; r < 10; r++) { let m = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !livreEm(G, i + di, j + dj)) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; m = [i + di, j + dj]; } } if (m) return m; }
      return null;
    }
    function vistaL(G, a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.1); for (let q = 1; q < n; q++) { const u = q / n, [i, j] = celDe(a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u); if (!livreEm(G, i, j)) return false; } return true; }
    // (8.0.44, pedido do Herick) NINGUÉM PASSA DO PONTO E VOLTA: o caminho da grade acaba na célula livre mais perto do destino, que às vezes fica
    //   do outro lado dele (o garçom passava da mesa e voltava). Se o trecho final dá meia-volta em menos de 0,7 m, o ponto da grade sai.
    const semVaivem = (pts, x0, z0) => { for (let i = pts.length - 2; i >= 0; i--) { const a = i ? pts[i - 1] : { x: x0, z: z0 }, b = pts[i], c = pts[i + 1], v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z; if (Math.hypot(v2x, v2z) < 0.7 && v1x * v2x + v1z * v2z < 0) pts.splice(i, 1); } return pts; };
    function caminho(x0, z0, x1, z1, obst) {
      const N = L.nav; if (!N) return [{ x: x1, z: z1 }]; let G = N.livre;
      if (obst && obst.length) {
        N.tmp.set(N.livre); G = N.tmp;
        for (const o of obst) { const [ci, cj] = celDe(o.x, o.z), rr = o.r || 0.55, rc = Math.ceil(rr / CEL); for (let dj = -rc; dj <= rc; dj++) for (let di = -rc; di <= rc; di++) { const i = ci + di, j = cj + dj; if (i >= 0 && j >= 0 && i < N.nx && j < N.nz && (di * di + dj * dj) * CEL * CEL <= rr * rr) G[j * N.nx + i] = 0; } }
      }
      const ini = maisPerto(G, ...celDe(x0, z0)), fim = maisPerto(N.livre, ...celDe(x1, z1)); if (!ini || !fim) return null;
      const [si, sj] = ini, [ti, tj] = fim; if (G === N.tmp) { G[tj * N.nx + ti] = 1; G[sj * N.nx + si] = 1; }
      const alvo = { x: x1, z: z1 };
      if (vistaL(G, { x: x0, z: z0 }, alvo)) return [alvo];
      const n = N.nx * N.nz, g = N.g, de = N.de, fe = N.fech, H = N.heap; g.fill(1e9); de.fill(-1); fe.fill(0); H.length = 0;
      const idx = (i, j) => j * N.nx + i, h = (i, j) => Math.hypot(i - ti, j - tj);
      const push = (f, q) => { H.push([f, q]); let c = H.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (H[p][0] <= H[c][0]) break; const w = H[p]; H[p] = H[c]; H[c] = w; c = p; } };
      const pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let c = 0; for (;;) { const a = 2 * c + 1, b = a + 1; let m = c; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === c) break; const w = H[m]; H[m] = H[c]; H[c] = w; c = m; } } return top; };
      g[idx(si, sj)] = 0; push(h(si, sj), idx(si, sj)); let achou = false, it = 0;
      const teto = obst && obst.length && obst !== L.zona ? 3000 : n;
      while (H.length && it++ < teto) {
        const [, k0] = pop(); if (fe[k0]) continue; fe[k0] = 1; const i = k0 % N.nx, j = (k0 / N.nx) | 0;
        if (i === ti && j === tj) { achou = true; break; }
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue; const a = i + di, b = j + dj; if (!livreEm(G, a, b)) continue; const k1 = idx(a, b); if (fe[k1]) continue;
          if (di && dj && (!livreEm(G, i + di, j) || !livreEm(G, i, j + dj))) continue;
          const ng = g[k0] + (di && dj ? 1.414 : 1); if (ng < g[k1]) { g[k1] = ng; de[k1] = k0; push(ng + h(a, b), k1); }
        }
      }
      if (!achou) return null;
      const cs = []; for (let q = idx(ti, tj); q >= 0; q = de[q]) cs.push(cen(q % N.nx, (q / N.nx) | 0)); cs.reverse(); cs.push(alvo);
      const out = []; let a = { x: x0, z: z0 }, q = 0;
      while (q < cs.length) { let far = q; for (let w = cs.length - 1; w > q; w--) if (vistaL(G, a, cs[w])) { far = w; break; } out.push(cs[far]); a = cs[far]; q = far + 1; }
      return semVaivem(out, x0, z0);   // (8.0.44)
    }
    const agDe = (A) => L.ags.find((q) => q.A === A) || L.garcons.find((q) => q.A === A) || L.tmp.find((q) => q.A === A) || null;
    function bloqueado(c, nx, nz) {
      const sx = S(), A = c.A, perto = c.dest && Math.hypot(c.dest.x - A.x, c.dest.z - A.z) < 0.9;
      for (const B of sx.npcs) { if (B === A || B.oculto || B.sentado || (perto && !B.andando)) continue; const d = Math.hypot(nx - B.x, nz - B.z); if (d < 0.52 && d < Math.hypot(A.x - B.x, A.z - B.z) - 1e-4) return B; }
      const J = sx.jog; if (J && !J.sentado && c.A !== J) { const d = Math.hypot(nx - J.x, nz - J.z); if (d < 0.55 && d < Math.hypot(A.x - J.x, A.z - J.z) - 1e-4) return J; }
      return null;
    }
    function obstaculos(c, B) {
      const Ls = [], sx = S(), J = sx.jog; if (B) Ls.push({ x: B.x, z: B.z, r: 0.6 }); if (J && J !== B && J !== c.A && !J.sentado && Math.hypot(J.x - c.A.x, J.z - c.A.z) < 3.5) Ls.push({ x: J.x, z: J.z, r: 0.6 });
      for (const o of sx.npcs) { if (o === c.A || o === B || o.oculto || o.sentado) continue; if (!o.andando && Math.hypot(o.x - c.A.x, o.z - c.A.z) < 3.5) Ls.push({ x: o.x, z: o.z, r: 0.5 }); }
      if (L.zona && !c.cena) for (const z of L.zona) Ls.push(z);
      return Ls;
    }
    // anda pela rota; devolve true quando chega (de frente com alguém: passo para a direita; travado: replaneja; 7 s travado: passa de lado)
    function andar(c, rota, dt, vel) {
      const A = c.A; if (!rota || !rota.length) { A.andando = false; return true; }
      const p = rota[0], dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz), st = vel * dt;
      if (d <= st) { A.x = p.x; A.z = p.z; rota.shift(); if (!rota.length) { A.andando = false; return true; } return false; }
      const nx = A.x + dx / d * st, nz = A.z + dz / d * st, B = c.fantasma > 0 ? null : bloqueado(c, nx, nz);
      if (B) {                                                            // (revisão) a trava só zera quando ele avança 0,6 m de verdade: sem isso ficava dando voltas em quem está parado
        const o = agDe(B); if (!c.bRef) c.bRef = { x: A.x, z: A.z };
        c.trava += dt; c.tReplan -= dt;
        if (c.trava > 4) { c.fantasma = 1.5; c.trava = 0; c.bRef = null; return false; }
        if (c.trava > 0.35 && c.tReplan <= 0 && c.dest && !L.replanQuadro) { L.replanQuadro = 1; c.tReplan = 1.2; const r = caminho(A.x, A.z, c.dest.x, c.dest.z, obstaculos(c, B)); if (r) { rota.length = 0; for (const q of r) rota.push(q); return false; } }
        if (B.andando || B === S().jog) {
          const ux = dx / d, uz = dz / d, rx = -uz, rz = ux, cede = !o || o.i < c.i;
          const cand = cede ? [[rx, rz], [(rx - ux) * 0.71, (rz - uz) * 0.71], [-ux, -uz]] : [[rx, rz]];
          for (const [vx, vz] of cand) { const sx = A.x + vx * st * 0.9, sz = A.z + vz * st * 0.9; if (livreXZ(sx, sz) && Math.hypot(sx - B.x, sz - B.z) > Math.max(0.36, Math.hypot(A.x - B.x, A.z - B.z) - 0.01)) { A.x = sx; A.z = sz; A.andando = true; A.vel = vel; A.yawAlvo = Math.atan2(-dz, dx); return false; } }
        }
        A.andando = false; return false;
      }
      if (c.fantasma > 0) c.fantasma -= dt;
      if (c.bRef) { if (Math.hypot(A.x - c.bRef.x, A.z - c.bRef.z) > 0.6) { c.bRef = null; c.trava = 0; } } else c.trava = 0;
      A.x = nx; A.z = nz; A.yawAlvo = Math.atan2(-dz, dx); A.andando = true; A.vel = vel; return false;
    }

    // ================================================================ AS POSES (bandeja, garfo, lanche na mão, copo, bloquinho, piano)
    function poseRt(A, m, r, dt) {
      const p = A.rtPose, tt = (A.rtT = (A.rtT || 0) + (dt || 0.016));
      if (p === 'leva' || p === 'poe') {
        m.bracoE.rotation.z = m.bracoD.rotation.z = 0.6; m.bracoE.rotation.x = -0.4; m.bracoD.rotation.x = 0.4; cot(m.bracoE, 0, 0.85); cot(m.bracoD, 0, 0.85); if (p === 'poe') m.corpo.rotation.z = -0.3;
      } else if (p === 'come') {
        const q = (tt * 0.42) % 1, k = 0.5 - 0.5 * Math.cos(q * Math.PI * 2);
        m.bracoD.rotation.z = 0.72 + k * 0.58; m.bracoD.rotation.x = 0.12 + k * 0.4; cot(m.bracoD, 0, 0.85 + k * 0.55); m.bracoE.rotation.z = 0.75; m.bracoE.rotation.x = -0.2; cot(m.bracoE, 0, 0.8);   // (8.0.17, revisão) no auge a mão para na frente da boca (o talher não entra no rosto)
        cab(m, k > 0.75 ? -0.05 + Math.sin(tt * 9) * 0.08 : 0.08);
      } else if (p === 'mao') {
        const q = (tt * 0.42) % 1, k = 0.5 - 0.5 * Math.cos(q * Math.PI * 2), mord = Math.max(0, Math.sin(tt * 7));
        m.bracoD.rotation.z = 0.95 + k * 0.2; m.bracoD.rotation.x = 0.32; cot(m.bracoD, 0, 1.2 + k * (0.15 + mord * 0.08));   // (8.0.17, revisão) o lanche para na boca (antes subia até o olho)
        if (A.rtEmPe) { m.bracoE.rotation.z = 0.75; m.bracoE.rotation.x = -0.2; cot(m.bracoE, 0, 0.8); } else { m.bracoE.rotation.z = 0.95 + k * 0.3; m.bracoE.rotation.x = -0.32; cot(m.bracoE, 0, 1.2 + k * (0.2 + mord * 0.1)); }   // o lanche está só na direita: a esquerda fica na mesa
        cab(m, k > 0.7 ? -0.05 + Math.sin(tt * 9) * 0.1 : 0.04);
      } else if (p === 'bebe') {
        const k = Math.min(1, Math.sin(Math.min(1, tt / 1.5) * Math.PI) * 1.6);
        m.bracoD.rotation.z = 0.8 + k * 0.28; m.bracoD.rotation.x = 0.1 + k * 0.5; cot(m.bracoD, 0, 1.15 + k * 0.1); m.bracoE.rotation.z = 0.6; cot(m.bracoE, 0, 0.8); cab(m, -0.12 * k);   // (8.0.17, revisão) a borda chega na frente da boca, não na orelha
      } else if (p === 'brinde') {
        const k = Math.min(1, tt / 0.5); m.bracoD.rotation.z = 0.8 + k * 0.55; m.bracoD.rotation.x = 0.05; cot(m.bracoD, 0, 1.2 - k * 0.5); m.bracoE.rotation.z = 0.6; cot(m.bracoE, 0, 0.8);
      } else if (p === 'anota') {
        m.bracoE.rotation.z = 0.7; m.bracoE.rotation.x = -0.25; cot(m.bracoE, 0, 1.1); m.bracoD.rotation.z = 0.75; m.bracoD.rotation.x = 0.25; cot(m.bracoD, 0, 1.2 + Math.sin(tt * 9) * 0.08); cab(m, 0.14);
      }
      if (A.rtEmPe) emPe(A, inclDe(A));
      if (p === 'piano') {
        const a = Math.sin(tt * 5.2), b = Math.sin(tt * 3.7 + 1);
        m.bracoE.rotation.z = 0.85 + a * 0.06; m.bracoD.rotation.z = 0.85 + b * 0.06; m.bracoE.rotation.x = -0.12 + b * 0.1; m.bracoD.rotation.x = 0.12 + a * 0.1; cot(m.bracoE, 0, 0.55 + a * 0.12); cot(m.bracoD, 0, 0.55 - b * 0.12); m.corpo.rotation.z = -0.08 + Math.sin(tt * 0.9) * 0.04; cab(m, 0.1);
      }
    }
    const pose = (A, p) => { A.rtPose = p; A.rtT = 0; A.poseFn = p ? poseRt : (A.poseFn === poseRt ? null : A.poseFn); };
    const inclDe = (A) => { const p = A.rtPose, tt = A.rtT || 0; if (p === 'bebe') return 0.55 * Math.min(1, Math.sin(Math.min(1, tt / 1.5) * Math.PI) * 1.6); if (p === 'mao') return 0.35; if (p === 'brinde') return -0.1; return 0; };

    // ================================================================ OS PRATOS NA MESA E NAS MÃOS (um material por desenho e estado)
    function matDe(id, est, pe) {
      const q = id + ':' + est + (pe ? ':v' : ''); let m = L.mats.get(q); if (m) return m;
      const tx = new THREE.CanvasTexture(canvasItem(id, est)); tx.magFilter = tx.minFilter = THREE.NearestFilter; L.texs.push(tx);
      m = new THREE.MeshLambertMaterial({ map: tx, alphaTest: 0.5, side: pe ? THREE.DoubleSide : THREE.FrontSide }); L.mats.set(q, m); return m;
    }
    function sprite(id, est, tam, pe) { if (!L.geo) L.geo = new THREE.PlaneGeometry(1, 1); const m = new THREE.Mesh(L.geo, matDe(id, est, pe)); m.scale.set(tam, tam, 1); if (!pe) m.rotation.x = -Math.PI / 2; return m; }
    // um item na mesa: os pratos deitados, as bebidas em pé (viradas para a câmera, que olha do sul)
    function porNaMesa(m, id, x, z, tam) {
      const q = ITEM[id], pe = q.cat === 'b', s = sprite(id, 0, tam || (pe ? (q.garrafa ? 0.32 : 0.2) : q.duo ? 0.5 : 0.36), pe);
      s.position.set(x, pe ? m.py + s.scale.y / 2 - 0.004 : m.py, z); L.R.grupo.add(s); const o = { s, id, pe, est: 0 }; m.pratos.push(o); return o;
    }
    function estado(o, e) { if (!o || o.est === e) return; o.est = e; o.s.material = matDe(o.id, e, o.pe); }
    function limparMesa(m) { for (const o of m.pratos) if (o.s.parent) o.s.parent.remove(o.s); m.pratos = []; m.servida = false; }
    const lugarPrato = (m, lg) => (m.bar ? { x: lg.x, z: lg.z - m.pd } : { x: lg.x + (lg.x < m.x ? 1 : -1) * m.pd, z: m.z + 0.05 });
    // serve o pedido da mesa: ped = { duo: item|null, pratos: [item por pessoa], beb: [item|null por pessoa], garrafa: item|null }
    function servir(m, ped) {
      limparMesa(m); m.ped = ped; m.est = 0; m.servida = true;
      if (ped.duo) porNaMesa(m, ped.duo.id, m.x, m.z + 0.04);
      m.lug.forEach((lg, i) => {
        const p = lugarPrato(m, lg); if (!ped.duo && ped.pratos[i]) porNaMesa(m, ped.pratos[i].id, p.x, p.z);
        if (ped.beb[i]) porNaMesa(m, ped.beb[i].id, m.bar ? p.x + 0.26 * lado() : p.x, m.bar ? p.z : m.z - 0.27);
      });
      if (ped.garrafa) porNaMesa(m, ped.garrafa.id, m.x, m.z - 0.3);
    }
    const estadoMesa = (m, e) => { m.est = e; for (const o of m.pratos) if (!ITEM[o.id].garrafa) estado(o, e); };
    // a bandeja nas mãos (cliente do balcão: vermelha; garçom: prata), com os desenhos dos pratos por cima
    function darBandeja(c, ids, cor) {
      tirarBandeja(c); const g = new THREE.Group(), G = new api.Geo(); G.box(0.4, 0.014, 0.52, cor || '#c8352b', 0, 0, 0); const tb = G.malha(api.MAT); g.add(tb);
      (ids || []).slice(0, 2).forEach((id, i, a) => { const s = sprite(id, c.bandEst | 0, ITEM[id].cat === 'b' ? 0.16 : 0.24, false); s.position.set(0, 0.012, a.length > 1 ? (i ? 0.13 : -0.13) : 0); g.add(s); });
      g.position.set(0.42, 1.09, 0); c.A.m.corpo.add(g); c.band = { g, tb }; L.props.push(c);
    }
    function tirarBandeja(c) { const P = c.band; if (P) { if (P.g.parent) P.g.parent.remove(P.g); P.tb.geometry.dispose(); } c.band = null; const i = L.props.indexOf(c); if (i >= 0) L.props.splice(i, 1); }
    // (8.0.17, pedido do Herick) o que vai na mão direita de quem come em cena. A PEGADA (07-3d-poses-e-interiores): o cabo passa DENTRO
    //   do punho (o centro da mão fica a 0,27 m do cotovelo) e o talher fica atravessado, apontando para o meio do corpo (-z na mão direita),
    //   como quem segura uma colher. O copo, a taça e o lanche ficam no lado de dentro do punho e EM PÉ: o grupo é girado a cada quadro
    //   (emPe) para ficar de pé no mundo, inclinado só na hora do gole. Antes o objeto era uma continuação do antebraço (de ponta-cabeça no gole).
    const _qA = new THREE.Quaternion(), _qB = new THREE.Quaternion(), _eA = new THREE.Euler(), _vA = new THREE.Vector3();
    function darTalher(A, tipo, cor) {
      tirarTalher(A); const G = new api.Geo(); let emPe = false;
      if (tipo === 'garfo') { G.box(0.03, 0.03, 0.34, '#8a9098', 0.03, -0.27, -0.1); G.box(0.07, 0.014, 0.09, '#a8aeb6', 0.03, -0.27, -0.3); }
      else if (tipo === 'hashi') { G.box(0.024, 0.024, 0.4, '#3a2418', 0.035, -0.24, -0.13); G.box(0.024, 0.024, 0.4, '#3a2418', 0.0, -0.3, -0.13); }
      else if (tipo === 'taca') { emPe = true; G.box(0.08, 0.012, 0.08, '#dfe8ee', 0, -0.075, 0); G.box(0.018, 0.17, 0.018, '#dfe8ee', 0, 0.01, 0); G.box(0.085, 0.1, 0.085, '#eef4f8', 0, 0.14, 0); G.box(0.09, 0.05, 0.09, cor || '#7a1428', 0, 0.12, 0); }
      else if (tipo === 'copo') { emPe = true; G.box(0.09, 0.15, 0.09, '#eef4f8', 0, 0.02, 0); G.box(0.095, 0.08, 0.095, cor || '#f2a020', 0, 0.0, 0); }
      else { emPe = true; G.box(0.2, 0.05, 0.2, '#d89a4a', 0, 0.045, 0); G.box(0.21, 0.035, 0.21, cor === '#f2c230' ? '#f2c230' : '#5a3018', 0, 0.005, 0); G.box(0.2, 0.045, 0.2, '#e8b060', 0, -0.035, 0); }
      const mesh = G.malha(api.MAT);
      if (!emPe) { A.rtTalher = mesh; A.rtEmPe = null; A.m.bracoD.cotovelo.add(mesh); return; }
      const g = new THREE.Group(); g.add(mesh); g.position.set(0.03, -0.27, tipo === 'lanche' ? -0.16 : -0.11); A.m.bracoD.cotovelo.add(g); A.rtTalher = g; A.rtEmPe = { g, incl: 0, base: g.position.clone() };
    }
    // deixa o grupo de pé no mundo (o giro do corpo, mais a inclinação para a boca: incl > 0 leva o topo para o rosto)
    function emPe(A, incl) {
      const P = A.rtEmPe; if (!P || !P.g.parent) return; const pai = P.g.parent;
      A.m.raiz.updateMatrixWorld(true); pai.getWorldQuaternion(_qA); A.m.raiz.getWorldQuaternion(_qB);
      _eA.set(0, 0, incl || 0); P.g.quaternion.setFromEuler(_eA).premultiply(_qB).premultiply(_qA.invert());
      const dz = A.rtPose === 'bebe' ? 0.12 * Math.min(1, (incl || 0) / 0.5) : 0; P.g.position.copy(P.base); if (dz) { _vA.set(0, -dz, 0).applyQuaternion(_qA); P.g.position.add(_vA); }   // (8.0.17, revisão) no gole o copo desce no MUNDO (o eixo da mão aponta para cima com o braço dobrado) até a borda ficar na boca
    }
    function tirarTalher(A) { const o = A.rtTalher; if (o) { if (o.parent) o.parent.remove(o); o.traverse((x) => { if (x.geometry) x.geometry.dispose(); }); } A.rtTalher = null; A.rtEmPe = null; }
    // ================================================================ OS CORPOS (montados no entrou com a tela preta; quem sai volta para a reserva)
    function novoCorpo() {
      const fino = L.pl.v === 'ita', f = Math.random() < 0.5, seed = 300 + Math.floor(Math.random() * 600), rp = ROUPA[fino ? 'fin' : 'cas'][f ? 'F' : 'M'], cs = fino ? CORES_FIN : CORES_CLI;
      let A = null; try { A = api.criarNPCFixo(api.apFixa(seed, f ? 'F' : 'M'), f, rp[seed % rp.length], [cs[seed % cs.length], CALCAS[(seed >> 2) % CALCAS.length], cs[(seed >> 4) % cs.length], '#f2f2ee']); } catch (e) { console.warn('[Restaurantes] cliente:', e); return null; }
      A.tipo = 'senta'; A.rtId = ++L.seq; return { A, i: L.seq, vel: rnd(1.15, 1.4), fem: f, passos: [], pi: 0, rota: null, dest: null, trava: 0, tReplan: 0, fantasma: 0, mord: null };
    }
    function visivel(c, sim) { const A = c.A, ms = S().meus; if (ms) { if (sim) ms.add(A.m); else ms.delete(A.m); } A.m.raiz.visible = sim; if (A.blob) A.blob.visible = sim; c.some = !sim; }
    function guardar(c) {
      const A = c.A, i = L.ags.indexOf(c); if (i >= 0) L.ags.splice(i, 1);
      tirarBandeja(c); pose(A, null); if (A.congelado && api.descongelar) { try { api.descongelar(A); } catch (e) { /* nada */ } }
      if (c.lug && c.lug.a && c.lug.a.ocupado === A) c.lug.a.ocupado = null;
      visivel(c, false); A.oculto = true; A.andando = false; A.sentado = false; A.x = 0; A.z = 60; c.passos = []; c.pi = 0; c.rota = null; c.dest = null; c.mord = null; c.mordOn = false; c.mesa = null; c.lug = null; c.tLivre = L.t + 25;
      if (!L.pool.includes(c)) L.pool.push(c);
    }
    function pegar() {
      const lv = L.pool.filter((c) => (c.tLivre || 0) <= L.t); if (!lv.length) return null;
      const c = pick(lv); L.pool.splice(L.pool.indexOf(c), 1); c.A.oculto = false; c.A.y = 0; visivel(c, true); c.trava = 0; c.fantasma = 0; c.tReplan = 0; c.t0 = null; c.tPed = 0; L.ags.push(c); return c;
    }
    const virar = (A, x, z) => { A.yawAlvo = Math.atan2(-(z - A.z), x - A.x); };
    function apDe(lg) { for (const [dx, dz] of [[0, 0.64], [0, -0.64], [0.64, 0], [-0.64, 0], [0, 0.9], [0, -0.9]]) if (livreXZ(lg.x + dx, lg.z + dz)) return { x: lg.x + dx, z: lg.z + dz }; return { x: lg.x, z: lg.z + 0.7 }; }
    function sentarA(A, lg) { const a = lg.a; A.x = lg.x; A.z = lg.z; A.y = 0; A.sentado = true; A.assento = a ? a.h : 0.5; A.yaw = A.yawAlvo = a ? a.yaw : 0; A.andando = false; if (a) a.ocupado = A; }
    function levantarA(A, lg) { const a = lg.a, p = apDe(lg); A.sentado = false; A.x = p.x; A.z = p.z; if (a && a.ocupado === A) a.ocupado = null; pose(A, null); }

    // ================================================================ O PASSO A PASSO DE CADA UM: ['ir', x, z] · ['t', seg] · ['f', fn] · ['ate', fn] · ['fila']
    function tickAg(c, dt) {
      const A = c.A;
      if (c.mord != null) { c.mord += dt; const on = (c.mord % 6.6) < 2.38; if (on !== !!c.mordOn) { c.mordOn = on; pose(A, on ? (c.naMao ? 'mao' : 'come') : null); } }
      for (let n = 0; n < 6; n++) {
        const p = c.passos[c.pi]; if (!p) return;
        const k = p[0];
        if (k === 'ir') {
          if (!c.rota) { const d = typeof p[1] === 'function' ? p[1](c) : { x: p[1], z: p[2] }; c.dest = d; let zz = !c.cena && L.zona ? L.zona.filter((o) => !(Math.hypot(d.x - o.x, d.z - o.z) < o.r + 0.3 || Math.hypot(A.x - o.x, A.z - o.z) < o.r + 0.3)) : null; if (zz && !zz.length) zz = null; c.rota = (zz && caminho(A.x, A.z, d.x, d.z, zz)) || caminho(A.x, A.z, d.x, d.z) || [{ x: d.x, z: d.z }]; }   // (8.0.17) só saem os círculos da zona que contêm a partida ou o destino (com eles a busca falharia percorrendo a grade inteira); os outros (o corredor e a câmera) continuam
          if (!andar(c, c.rota, dt, p[3] || c.vel)) return;
          c.rota = null; c.dest = null; c.pi++;
        } else if (k === 't') { if (c.t0 == null) c.t0 = p[1]; c.t0 -= dt; if (c.t0 > 0) return; c.t0 = null; c.pi++; }
        else if (k === 'f') { c.pi++; p[1](c); }
        else if (k === 'ate') { if (!p[1](c)) return; c.pi++; }
        else if (k === 'fila') { if (!passoFila(c, dt)) return; c.pi++; }
        else c.pi++;
      }
    }
    // a fila do caixa: cada um anda até a sua vez; o primeiro pede (3 s) quando a caixa não está com o jogador
    function passoFila(c, dt) {
      const i = L.fila.indexOf(c); if (i < 0) return true;
      const pl = L.pl, sx = pl.caixa.x, sz = pl.caixa.z + i * 0.85, A = c.A;
      if (Math.hypot(A.x - sx, A.z - sz) > 0.08) { if (!c.rota || c.filaI !== i) { c.filaI = i; c.dest = { x: sx, z: sz }; c.rota = caminho(A.x, A.z, sx, sz) || [{ x: sx, z: sz }]; } if (andar(c, c.rota, dt, c.vel)) c.rota = null; return false; }
      c.rota = null; c.dest = null; A.andando = false; A.yawAlvo = NORTE;
      if (i === 0 && !L.caixaJog) { c.tPed = (c.tPed || 0) + dt; if (c.tPed > 3.2) { L.fila.shift(); c.tPed = 0; return true; } }
      return false;
    }

    // ================================================================ OS CLIENTES
    const nClientes = () => L.ags.length;
    function alvo() { const h = hora(), v = L.pl.v, pico = (h >= 11.5 && h < 14.5) || (h >= 18.5 && h < 21.7), fraco = h < 10.5 || (h >= 15 && h < 18) || h >= 22; return Math.round(ALVO[v] * (pico ? 1.3 : fraco ? 0.6 : 1)); }
    function pedidoNpc(v, n) {
      const P = MENU[v].filter((q) => q.cat === 'p'), D = MENU[v].filter((q) => q.cat === 'd'), Bb = MENU[v].filter((q) => q.cat === 'b' && !q.duo);
      const garrafa = v === 'ita' && n === 2 && Math.random() < 0.35 ? ITEM.riserva : null, lista = (f) => { const a = []; for (let i = 0; i < n; i++) a.push(f()); return a; };
      return { duo: n === 2 && Math.random() < 0.25 ? D[0] : null, pratos: lista(() => pick(P)), beb: lista(() => (garrafa ? ITEM.tacaVinho : Math.random() < 0.7 ? pick(Bb) : null)), garrafa };
    }
    function comecarComer(m) { (m.uso || []).forEach((c, i) => { const q = m.ped.duo || m.ped.pratos[i]; c.naMao = !!(q && q.mao); c.mord = rnd(2.4, 6); c.mordOn = false; }); }
    function pararComer(m) { for (const c of m.uso || []) { c.mord = null; c.mordOn = false; pose(c.A, null); } }
    const comerPassos = (m, D, e0) => { const P = [['f', () => comecarComer(m)]]; for (let e = (e0 | 0) + 1; e <= 3; e++) P.push(['t', D / 3], ['f', () => estadoMesa(m, e)]); P.push(['f', () => pararComer(m)]); return P; };
    const sairPassos = () => {
      const sd = L.pl.portao && L.pl.portao.saida, aqui = (c) => ({ x: c.A.x, z: c.A.z });
      const fim = [['ir', (c) => { const q = c.porSaida && L.pl.sai ? L.pl.sai : L.pl.porta; return { x: q.x + rnd(-0.3, 0.3), z: q.z }; }], ['f', (c) => guardar(c)]]; if (!sd) return fim;   // (8.1.1) quem passou pelo vão verde sai pela porta da saída
      return [['ir', (c) => { c.porSaida = c.A.z < sd.z; return c.porSaida ? { x: sd.x + rnd(-0.4, 0.4), z: sd.z - 0.8 } : aqui(c); }],   // (8.0.32) quem está do lado de dentro sai pelo vão da SAÍDA
        ['ir', (c) => (c.porSaida ? { x: sd.x + rnd(-0.3, 0.3), z: sd.z + 0.75 } : aqui(c))]].concat(fim);
    };
    const pelaEntrada = () => { const Pt = L.pl.portao; return Pt ? [['ir', () => ({ x: Pt.x + rnd(-0.15, 0.15), z: Pt.z + 0.6 })], ['ir', () => ({ x: Pt.x + rnd(-0.15, 0.15), z: Pt.z - 0.7 })]] : []; };   // (8.0.32) quem chega passa pelo portão (não pela saída)
    // alguém sentou no lugar deles (o jogador): o grupo desiste e vai embora
    function desistir(m) { const cs = m.uso || []; m.uso = null; limparMesa(m); L.tarefas = L.tarefas.filter((q) => q.m !== m); for (const c of cs) { if (c.A.sentado && c.lug) levantarA(c.A, c.lug); const i = L.fila.indexOf(c); if (i >= 0) L.fila.splice(i, 1); if (c.espera) { c.espera.uso = null; c.espera = null; } if (L.retUso === c) L.retUso = null; tirarBandeja(c); pose(c.A, null); c.mord = null; c.rota = null; c.t0 = null; c.passos = sairPassos(); c.pi = 0; } }
    const sentarOuSair = (c) => { const a = c.lug.a; if (a && a.ocupado && a.ocupado !== c.A) { desistir(c.mesa); return; } sentarA(c.A, c.lug); };
    const tarefa = (tipo, m) => L.tarefas.push({ tipo, m });
    function planoBalcao(c, m, lider) {
      const pl = L.pl, D = rnd(20, 30);
      if (!lider) return [['t', 0.5], ['ir', () => apDe(c.lug)], ['f', sentarOuSair], ['ate', () => m.acabou || m.uso !== c.grupo], ['f', () => { if (c.A.sentado) levantarA(c.A, c.lug); }]].concat(sairPassos());
      return [['f', () => L.fila.push(c)], ['fila'],
        ['f', () => { const lv = pl.espera.filter((q) => !q.uso); c.espera = lv.length ? pick(lv) : null; if (c.espera) c.espera.uso = c; }], ['ir', () => c.espera || { x: pl.ret.x + 1.6 * lado(), z: pl.ret.z + 1.2 }], ['f', () => { c.A.yawAlvo = NORTE; }], ['t', rnd(4, 8)],
        ['ate', () => !L.retUso], ['f', () => { L.retUso = c; if (c.espera) { c.espera.uso = null; c.espera = null; } }], ['ir', pl.ret.x, pl.ret.z], ['f', () => { c.A.yawAlvo = NORTE; }], ['t', 1.1],
        ['f', () => { const P = m.ped; c.bandEst = 0; darBandeja(c, [(P.duo || P.pratos[0]).id].concat(P.beb[0] ? [P.beb[0].id] : [])); pose(c.A, 'leva'); L.retUso = null; }],
        ['ir', () => apDe(c.lug)], ['f', (q) => { tirarBandeja(q); pose(q.A, null); sentarOuSair(q); if (m.uso === q.grupo) servir(m, m.ped); }]]
        .concat(comerPassos(m, D), [['t', rnd(2, 5)], ['f', () => { limparMesa(m); m.acabou = true; m.uso = null; levantarA(c.A, c.lug); c.bandEst = 3; darBandeja(c, []); pose(c.A, 'leva'); }],
          ['ir', pl.band.x, pl.band.z], ['f', () => { c.A.yawAlvo = pl.band.yaw; pose(c.A, 'poe'); }], ['t', 0.9], ['f', () => { tirarBandeja(c); pose(c.A, null); }]], sairPassos());
    }
    function planoMesa(c, m, lider, k) {
      const pl = L.pl, D = rnd(24, 34), ea = pl.esperaAnf[k] || pl.esperaAnf[0];
      const chega = [['ir', ea[0], ea[1]], ['f', () => virar(c.A, pl.anf.x, pl.anf.z)], ['t', rnd(1.6, 3)]].concat(pelaEntrada(), [['ir', () => apDe(c.lug)], ['f', sentarOuSair]]);
      if (!lider) return chega.concat([['ate', () => m.acabou || m.uso !== c.grupo], ['f', () => { if (c.A.sentado) levantarA(c.A, c.lug); }]], sairPassos());
      return chega.concat([['t', rnd(2, 5)], ['f', () => tarefa('anota', m)], ['ate', () => m.anotado], ['t', rnd(6, 11)], ['f', () => tarefa('serve', m)], ['ate', () => m.servida]], comerPassos(m, D),
        [['t', rnd(2, 4)], ['f', () => tarefa('conta', m)], ['ate', () => m.pago], ['t', 1], ['f', () => { m.acabou = true; m.suja = true; m.uso = null; levantarA(c.A, c.lug); tarefa('limpa', m); }]], sairPassos());
    }
    function planoBar(c, m) {
      const D = rnd(18, 26), su = L.staff.rtSushi;
      return pelaEntrada().concat([['ir', () => apDe(c.lug)], ['f', sentarOuSair], ['t', rnd(4, 7)], ['f', () => { if (su) virar(su, c.A.x, c.A.z); servir(m, m.ped); }]]).concat(comerPassos(m, D),
        [['t', rnd(2, 4)], ['f', () => { m.acabou = true; m.suja = true; m.uso = null; m.tLimpa = L.t + 3; levantarA(c.A, c.lug); if (su) su.yawAlvo = SUL; }]], sairPassos());
    }
    function novoGrupo(dentro) {
      const pl = L.pl, v = pl.v; let n = Math.random() < (v === 'ita' ? 0.65 : 0.45) ? 2 : 1, m = null;
      if (pl.tipo === 'balcao' && !dentro && L.fila.length >= 4) return false;
      if (v === 'jap' && n === 1 && Math.random() < 0.55) { const lv = pl.bar.filter((q) => !q.uso && !q.suja && !(q.lug[0].a && q.lug[0].a.ocupado)); if (lv.length) m = pick(lv); }
      if (!m) { const lv = pl.mesas.filter((q) => !q.jog && !q.uso && !q.suja && !q.lug.some((g) => g.a && g.a.ocupado)); if (!lv.length) return false; m = pick(lv); }
      if (L.pool.filter((c) => (c.tLivre || 0) <= L.t).length < n) return false;
      const cs = []; for (let i = 0; i < n; i++) { const c = pegar(); c.mesa = m; c.lug = m.lug[i]; c.grupo = cs; cs.push(c); }
      m.uso = cs; m.ped = pedidoNpc(v, n); m.anotado = m.servida = m.pago = m.acabou = false; m.suja = false;
      if (dentro) {                                                       // já estavam lá: sentados, no meio da refeição
        const e0 = Math.floor(Math.random() * 3); cs.forEach((c) => sentarA(c.A, c.lug)); servir(m, m.ped); estadoMesa(m, e0);
        const fim = m.bar ? [['f', () => { m.acabou = true; m.suja = true; m.uso = null; m.tLimpa = L.t + 3; levantarA(cs[0].A, cs[0].lug); }]]
          : pl.tipo === 'balcao' ? [['f', () => { limparMesa(m); m.acabou = true; m.uso = null; levantarA(cs[0].A, cs[0].lug); cs[0].bandEst = 3; darBandeja(cs[0], []); pose(cs[0].A, 'leva'); }], ['ir', pl.band.x, pl.band.z], ['f', () => { cs[0].A.yawAlvo = pl.band.yaw; pose(cs[0].A, 'poe'); }], ['t', 0.9], ['f', () => { tirarBandeja(cs[0]); pose(cs[0].A, null); }]]
            : [['f', () => tarefa('conta', m)], ['ate', () => m.pago], ['t', 1], ['f', () => { m.acabou = true; m.suja = true; m.uso = null; levantarA(cs[0].A, cs[0].lug); tarefa('limpa', m); }]];
        cs[0].passos = comerPassos(m, rnd(14, 40), e0).concat([['t', rnd(2, 6)]], fim, sairPassos()); cs[0].pi = 0;
        if (cs[1]) { cs[1].passos = [['ate', () => m.acabou || m.uso !== cs], ['f', () => { if (cs[1].A.sentado) levantarA(cs[1].A, cs[1].lug); }]].concat(sairPassos()); cs[1].pi = 0; }
        return true;
      }
      cs.forEach((c, i) => { const pe = pl.entra || pl.porta; c.A.x = pe.x + (i ? 0.45 : -0.1) + rnd(-0.1, 0.1); c.A.z = pe.z + i * 0.25;   /* (8.0.53) quem chega entra pela porta da entrada (a Stella tem as duas separadas) */ c.A.yaw = c.A.yawAlvo = NORTE; c.A.sentado = false; c.passos = m.bar ? planoBar(c, m) : pl.tipo === 'balcao' ? planoBalcao(c, m, i === 0) : planoMesa(c, m, i === 0, i); c.pi = 0; });
      return true;
    }

    // ================================================================ OS GARÇONS (anotam, servem, trazem a conta e limpam; o jogador passa na frente)
    function planoTarefa(g, tk) {
      const m = tk.m, pl = L.pl, A = g.A, gp = m.gp; g.tarefa = tk; g.rota = null; g.pi = 0;
      const naMesa = [['ir', gp.x, gp.z], ['f', () => virar(A, m.x, m.z)]];
      if (tk.tipo === 'anota') g.passos = naMesa.concat([['f', () => pose(A, 'anota')], ['t', 2.4], ['f', () => { pose(A, null); m.anotado = true; }]]);
      else if (tk.tipo === 'serve') g.passos = [['ir', pl.passe.x, pl.passe.z], ['f', () => { A.yawAlvo = NORTE; }], ['t', 1.0], ['f', () => { const P = m.ped; g.bandEst = 0; darBandeja(g, P.duo ? [P.duo.id] : P.pratos.map((q) => q.id), '#c9ced4'); pose(A, 'leva'); }]]
        .concat(naMesa, [['f', () => pose(A, 'poe')], ['t', 1.1], ['f', () => { tirarBandeja(g); pose(A, null); if (m.uso) servir(m, m.ped); }]]);
      else if (tk.tipo === 'conta') g.passos = naMesa.concat([['f', () => pose(A, 'anota')], ['t', 1.8], ['f', () => { pose(A, null); m.pago = true; }]]);
      else g.passos = naMesa.concat([['f', () => pose(A, 'poe')], ['t', 1.0], ['f', () => { limparMesa(m); m.suja = false; g.bandEst = 3; darBandeja(g, [], '#c9ced4'); pose(A, 'leva'); }], ['ir', pl.passe.x, pl.passe.z], ['f', () => { A.yawAlvo = NORTE; }], ['t', 0.5], ['f', () => { tirarBandeja(g); pose(A, null); }]]);
    }
    function tickGarcom(g, dt) {
      const parado = !g.passos[g.pi];
      if (g.dedicado && !g.cena) {                                     // (8.0.17) o exclusivo não pega tarefa dos outros: volta para o aparador e espera
        if (parado && Math.hypot(g.A.x - g.base.x, g.A.z - g.base.z) > 0.25) { g.rota = null; g.passos = [['ir', g.base.x, g.base.z], ['f', () => { g.A.yawAlvo = g.base.yaw; }]]; g.pi = 0; }
        tickAg(g, dt); return;
      }
      if (!g.cena && (parado || g.volta)) {
        g.ocioso = true; if (parado) { g.volta = false; g.tarefa = null; }
        const t0 = L.tarefas[0], m0 = t0 && t0.m && t0.m.gp, atras = g.volta && !parado && m0 && ((m0.x - g.A.x) * (g.base.x - g.A.x) + (m0.z - g.A.z) * (g.base.z - g.A.z)) < 0 && Math.hypot(g.A.x - g.base.x, g.A.z - g.base.z) > 1.2;   // (8.0.53) voltando para o aparador, só pega mesa que está no caminho (a de trás fica para quem está livre, ou para quando ele chegar)
        const tk = L.jogQuer || atras ? null : L.tarefas.shift();
        if (tk) { g.ocioso = false; g.volta = false; g.tOcio = 0; planoTarefa(g, tk); }
        else if (parado && Math.hypot(g.A.x - g.base.x, g.A.z - g.base.z) > 0.25) { g.tOcio = (g.tOcio || 0) + dt; if (g.tOcio > 1.6) { g.tOcio = 0; g.volta = true; g.rota = null; g.passos = [['ir', g.base.x, g.base.z], ['f', () => { g.A.yawAlvo = g.base.yaw; }]]; g.pi = 0; } }   // (8.0.53, bug do Herick: "os garçons passam do lugar e voltam") terminou a tarefa: espera 1,6 s ali antes de voltar ao aparador; a próxima mesa que chamar nesse meio tempo ele atende dali (antes já saía andando para o fundo e dava meia-volta no meio do salão)
      }
      tickAg(g, dt);
    }
    async function pegarGarcom(ger, pref) {                            // pref: quem já atendeu a mesa (espera um pouco por ele antes de chamar outro)
      let g = L.garcons.find((q) => q.dedicado) || null;               // (8.0.17) o exclusivo da mesa do jogador: sempre livre
      if (g) { g.cena = true; g.ocioso = false; g.volta = false; g.tarefa = null; g.passos = []; g.pi = 0; g.rota = null; tirarBandeja(g); pose(g.A, null); const sx0 = S(); sx0.falantesExtra = sx0.falantesExtra || {}; sx0.falantesExtra.rtG = { A: g.A, nome: T(g.fem ? TX.nGarconete : TX.nGarcom), voz: g.fem ? 0 : 1 }; return g; }
      L.jogQuer = true;
      for (let i = 0; i < 120 && vivo(ger) && !g; i++) { g = (pref && pref.ocioso && !pref.cena ? pref : null) || (pref && i < 40 ? null : L.garcons.find((q) => q.ocioso && !q.cena)) || null; if (!g) await esperar(100); }
      if (!g && vivo(ger)) { g = L.garcons[0] || null; if (g && g.tarefa) L.tarefas.unshift(g.tarefa); }
      L.jogQuer = false; if (!g || !vivo(ger)) return null;
      g.cena = true; g.ocioso = false; g.volta = false; g.tarefa = null; g.passos = []; g.pi = 0; g.rota = null; tirarBandeja(g); pose(g.A, null);
      const sx = S(); sx.falantesExtra = sx.falantesExtra || {}; sx.falantesExtra.rtG = { A: g.A, nome: T(g.fem ? TX.nGarconete : TX.nGarcom), voz: g.fem ? 0 : 1 }; return g;
    }
    const soltarGarcom = (g) => { if (g) { g.cena = false; g.passos = []; g.pi = 0; g.rota = null; tirarBandeja(g); pose(g.A, null); } };
    const irAg = (c, x, z, vel) => new Promise((ok) => { const f = () => { const i = L.pend.indexOf(f); if (i >= 0) L.pend.splice(i, 1); ok(); }; L.pend.push(f); c.rota = null; c.t0 = null; c.passos = [['ir', x, z, vel || c.vel], ['f', f]]; c.pi = 0; });
    const agTmp = (A, vel) => { const c = { A, i: 0.5, vel: vel || 1.6, passos: [], pi: 0, rota: null, dest: null, trava: 0, tReplan: 0, fantasma: 0, mord: null, cena: true }; L.tmp.push(c); return c; };
    const ate = async (fn, ms, ger) => { for (let i = 0; i < ms / 100 && vivo(ger) && !fn(); i++) await esperar(100); };

    // ================================================================ A CÂMERA DAS CENAS
    // (8.0.17, pedido do Herick) NINGUÉM SOME: esconder quem passava na frente da câmera dava um efeito bizarro. Agora, no CORTE para uma
    //   câmera de cena (camera(c)), quem está em pé no caminho dela ou colado na mesa do jogador é levado para fora dali (o corte esconde o
    //   salto: ele aparece um pouco adiante na rota dele) e, enquanto a cena dura, a zona (montarZona) faz as rotas passarem por fora.
    function noCaminho(A, c, vx, vz, n, semZona) {
      const ax = A.x - c.px, az = A.z - c.pz, fr = (ax * vx + az * vz) / n, lat = Math.abs(ax * vz - az * vx) / n, zm = L.zonaM;
      return (fr > -0.6 && fr < n + 0.6 && lat < 0.6 + Math.max(0, fr) * 0.85) || (!semZona && zm && Math.hypot(A.x - zm.x, A.z - zm.z) < 2.3);
    }
    function afastar(c) {
      if (!c || !L.nav) return; const vx = c.tx - c.px, vz = c.tz - c.pz, n = Math.hypot(vx, vz) || 1, zm = L.zonaM;
      for (const q of L.ags.concat(L.garcons)) {
        const A = q.A; if (q.cena || A.sentado || A.oculto || !noCaminho(A, c, vx, vz, n)) continue;
        let ok = false;
        if (q.rota && q.rota.length) {                                    // adiante na própria rota, no primeiro ponto livre fora do caminho
          const R = [{ x: A.x, z: A.z }].concat(q.rota);
          for (let k = 1; k < R.length && !ok; k++) for (let u = 0.25; u <= 1.001; u += 0.25) { const x = R[k - 1].x + (R[k].x - R[k - 1].x) * u, z = R[k - 1].z + (R[k].z - R[k - 1].z) * u; if (livreXZ(x, z) && !noCaminho({ x, z }, c, vx, vz, n)) { A.x = x; A.z = z; q.rota.splice(0, k - 1); ok = true; break; } }
        }
        if (!ok) {                                                       // parado (ou a rota toda no caminho): um passo para o lado, longe da mesa e da câmera
          const cx = zm ? zm.x : c.tx, cz = zm ? zm.z : c.tz;
          for (let r = 2.6; r < 6 && !ok; r += 0.5) for (let a = 0; a < 12 && !ok; a++) { const g = Math.atan2(A.z - cz, A.x - cx) + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * 0.45, x = cx + Math.cos(g) * r, z = cz + Math.sin(g) * r; if (livreXZ(x, z) && !noCaminho({ x, z }, c, vx, vz, n)) { A.x = x; A.z = z; q.rota = null; ok = true; } }
        }
      }
    }
    // (8.0.17, revisão) onde o maître para ao levar à mesa: do lado da mesa longe da câmera da mesa (antes parava no meio do corredor dela)
    function ladoMaitre(m) { const cm = camMesa(m, true), vx = cm.tx - cm.px, vz = cm.tz - cm.pz, n = Math.hypot(vx, vz) || 1; for (const [dx, dz] of [[1.3, 0.4], [-1.3, 0.4], [1.3, -0.5], [-1.3, -0.5], [0.4, -1.3]]) { const x = m.x + dx, z = m.z + dz; if (livreXZ(x, z) && !noCaminho({ x, z }, cm, vx, vz, n, true)) return [x, z]; } return [m.x - 0.2, m.z + 1.25]; }
    function ladoLivre(cs) { let m = null, mn = 1e9; for (const c of cs) { const vx = c.tx - c.px, vz = c.tz - c.pz, n = Math.hypot(vx, vz) || 1; let k = 0; for (const q of L.ags) if (!q.A.sentado && !q.A.oculto && noCaminho(q.A, c, vx, vz, n, true)) k++; const lm = L.R && L.R.lim; if (lm && (c.px < lm.x0 + 0.6 || c.px > lm.x1 - 0.6)) k += 50; if (k < mn) { mn = k; m = c; } } return m; }
    function mostrarTodos() { for (const q of L.ags.concat(L.garcons, L.tmp)) if (q.some) visivel(q, true); }
    function zona(m) { L.zonaM = m || null; montarZona(); }
    function montarZona() {                                             // a mesa do jogador e, com a câmera da mesa, o corredor entre ela e a câmera: os NPCs passam por fora
      const m = L.zonaM, c = L.cam; L.zona = m ? [{ x: m.x, z: m.z - 0.1, r: 2.5 }] : null;
      if (m && c) { for (const u of [0.3, 0.55, 0.8]) L.zona.push({ x: m.x + (c.px - m.x) * u, z: m.z + (c.pz - m.z) * u, r: 1.05 }); for (const u of [1.0, 1.15]) L.zona.push({ x: m.x + (c.px - m.x) * u, z: m.z + (c.pz - m.z) * u, r: 1.4 }); }   // (8.0.17, revisão) e em volta da própria câmera
      for (const q of L.ags) if (q.rota && !q.cena) q.rota = null; for (const q of L.garcons) if (q.rota && !q.cena) q.rota = null; }
    function camera(c) { const novo = c && c !== L.cam; L.cam = c || null; if (L.zonaM) montarZona(); if (novo) afastar(c); try { api.camCena(c || null); } catch (e) { /* nada */ } }
    // a dois: de frente para a mesa, baixa, os dois de perfil; sozinho: do lado da cadeira vazia, de frente para o jogador
    // andando em cena (até o caixa, a retirada, a mesa): a câmera acompanha o jogador de perto, em vez da vista aérea do modo livre
    const camSegue = () => { const o = { px: 0, py: 4.3, pz: 0, tx: 0, ty: 1.0, tz: 0 }, pos = () => { const J = S().jog; o.px = J.x + 0.8; o.pz = J.z + 5.2; o.tx = J.x; o.tz = J.z - 0.6; return o; }; pos(); L.cam = null; try { api.camCena(pos); } catch (e) { /* nada */ } };   // (alta, por cima: ninguém tapa o jogador)
    const lado = () => (L.R && L.R.espelho ? -1 : 1);                    // (8.1.2) a planta espelhada (paisMetro.js): o que é medido a partir de um ponto vai para o outro lado
    const camMesa = (m, par) => (par ? { px: m.x - 0.5 * lado(), py: 1.8, pz: m.z + 3.0, tx: m.x, ty: 1.02, tz: m.z } : { px: m.x + 2.3 * lado(), py: 1.75, pz: m.z + 2.1, tx: m.x - 0.45 * lado(), ty: 1.02, tz: m.z });

    // ================================================================ O CARDÁPIO (#rtP): o desenho, o preço, as etiquetas e o efeito de cada item
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function estiloPainel() {
      if (document.getElementById('rtPst')) return; const st = document.createElement('style'); st.id = 'rtPst';
      st.textContent = '#rtP{position:fixed;inset:0;z-index:18;display:flex;flex-direction:column;background:rgba(8,10,16,.66);padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));box-sizing:border-box;font:600 13px/1.35 var(--font-body,sans-serif);color:#f4f4ec;touch-action:pan-x pan-y}'
        + '#rtP .cx{margin:auto;background:#14202e;border:3px solid #f2c230;width:min(760px,100%);max-height:100%;min-height:0;display:flex;flex-direction:column;box-sizing:border-box;box-shadow:0 6px 0 rgba(0,0,0,.45)}'
        + '#rtP .tp{display:flex;align-items:center;gap:10px;padding:8px 10px;border-bottom:2px solid #2c4460;flex:none}#rtP .tp div{flex:1;min-width:0}'
        + '#rtP h3{margin:0;font:700 15px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}#rtP .sub{margin:2px 0 0;font:600 12px/1.3 var(--font-body,sans-serif);color:#c9d4de}'
        + '#rtP .corpo{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#3c5a7c transparent;padding:8px 10px;display:flex;flex-direction:column;gap:6px}'
        + '#rtP h4{margin:4px 0 0;font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.08em;text-transform:uppercase;color:#8fb8dc}#rtP .av{margin:0;padding:6px 8px;background:#3a2f14;border:2px solid #b88a10;color:#fff0d0;font:600 12px/1.3 var(--font-body,sans-serif)}'
        + '#rtP .its{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:6px}'
        + '#rtP .it{display:grid;grid-template-columns:56px 1fr 104px;column-gap:8px;align-items:center;background:#1c2c3e;border:2px solid #2c4460;padding:6px}#rtP .it.sel{border-color:#f2c230;background:#24384e}#rtP .it.tr canvas,#rtP .it.tr .tx{opacity:.6}'
        + '#rtP .it canvas{image-rendering:pixelated;width:56px;height:56px;background:#22364c}#rtP .it .tx{min-width:0;display:flex;flex-direction:column;gap:3px}#rtP .it b{font:700 12px/1.25 var(--font-display,monospace)}#rtP .it .pc{font:700 12px/1.2 var(--font-display,monospace);color:#f2c230}'
        + '#rtP .tags{display:flex;flex-wrap:wrap;gap:4px}#rtP .tags i{font:700 11px/1 var(--font-display,monospace);font-style:normal;padding:3px 5px;background:#2a5a3a;color:#e8f4e8}#rtP .tags i.e{background:#f2c230;color:#14202e}#rtP .tags i.p{background:#6a2a22;color:#ffe2d8}#rtP .tags i.d{background:#2e4a68;color:#e2eefa}'
        + '#rtP button{font:700 13px/1.2 var(--font-display,monospace);min-height:44px;padding:6px 8px;background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer}#rtP button.pri,#rtP .it.sel button{background:#f2c230;color:#14202e;border-color:#b88a10}#rtP button:disabled{opacity:.55;cursor:default;background:#22364c;color:#c9d4de;border-color:#3c5a7c}#rtP button:focus-visible{outline:2px solid #f4f4ec;outline-offset:1px}'
        + '#rtP .pe{display:flex;align-items:center;gap:10px;padding:8px 10px;border-top:2px solid #2c4460;flex:none}#rtP .pe span{flex:1;min-width:0;font:600 12px/1.3 var(--font-body,sans-serif);color:#c9d4de;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#rtP .pe button{flex:none;min-width:170px}'
        + '@media (max-height:460px){#rtP .tp{padding:5px 10px}#rtP .pe{padding:5px 10px}#rtP .it canvas{width:48px;height:48px}#rtP .it{grid-template-columns:48px 1fr 100px}}@media (max-width:420px){#rtP .it{grid-template-columns:48px 1fr 92px}#rtP .pe button{min-width:140px}}';
      document.head.appendChild(st);
    }
    function fecharPainel() { const el = document.getElementById('rtP'); if (el) el.remove(); if (L.tecla) { document.removeEventListener('keydown', L.tecla); L.tecla = null; } if (L.painel) { const f = L.painel; L.painel = null; f(null); } }
    const precoDe = (q, par) => q.preco * (par && !q.duo ? 2 : 1);
    function pedidoDe(ids, par) { const q = (id) => (id && ITEM[id]) || null, P = { prato: q(ids.prato), beb: q(ids.beb), doce: q(ids.doce), par: !!par }; P.total = [P.prato, P.beb, P.doce].reduce((a, x) => a + (x ? precoDe(x, par) : 0), 0); return P; }
    function cardapio(v, p) {
      const par = !!p;
      if (L.auto) { const a = L.auto; L.auto = null; return Promise.resolve(a.prato ? pedidoDe(a, par) : null); }
      estiloPainel(); fecharPainel();
      const CATS = [['p', TX.cPratos], ['d', TX.cDuo], ['b', TX.cBeb], ['s', TX.cDoce]], bf = (() => { try { return Espectros.buff(); } catch (e) { return null; } })(), sel = { prato: null, beb: null, doce: null };
      const cartao = (q) => { const tags = [], tr = q.duo && !par;
        if (q.ef) tags.push('<i class="e">' + esc(efTxt(q.ef)) + '</i>'); if (q.saud === 1) tags.push('<i>' + esc(T(TX.tSaud)) + '</i>'); if (q.saud === 0) tags.push('<i class="p">' + esc(T(TX.tPesado)) + '</i>'); if (q.duo) tags.push('<i class="d">' + esc(T(TX.tDuo)) + '</i>');
        if (q.cat === 'p' || q.cat === 'd') tags.push('<i class="d">' + esc(T(q.enche >= 2 ? TX.tEnche : TX.tLeve)) + '</i>');
        const pc = par && !q.duo ? t(TX.dobro, mil(q.preco), mil(q.preco * 2)) : t(TX.cada, mil(q.preco));
        return '<div class="it' + (tr ? ' tr' : '') + '" data-id="' + q.id + '"><canvas width="40" height="40"></canvas><div class="tx"><b>' + esc(T(q.nome)) + '</b><div class="tags">' + tags.join('') + '</div><span class="pc">' + esc(pc) + '</span></div><button data-i="' + q.id + '"' + (tr ? ' disabled' : '') + '>' + esc(T(tr ? TX.soCom : TX.escolher)) + '</button></div>'; };
      const secoes = CATS.map(([c, tx]) => { const Ls = MENU[v].filter((q) => q.cat === c); return Ls.length ? '<h4>' + esc(T(tx)) + '</h4><div class="its">' + Ls.map(cartao).join('') + '</div>' : ''; }).join('');
      const html = '<div class="cx" role="dialog" aria-modal="true" aria-labelledby="rtPt"><div class="tp"><div><h3 id="rtPt">' + esc(T(TX.nome[v])) + '</h3><p class="sub">' + esc(t(TX.temFakes, mil(fakes())) + (par ? ' · ' + t(TX.comQuem, p.nome) : '')) + '</p></div><button data-f>' + esc(T(TX.agoraNao)) + '</button></div>'
        + '<div class="corpo">' + (bf && bf.txt ? '<p class="av">' + esc(t(TX.efAtivo, bf.txt)) + '</p>' : '') + secoes + '</div><div class="pe"><span></span><button class="pri" data-ok disabled></button></div></div>';
      return new Promise((ok) => {
        const el = document.createElement('div'); el.id = 'rtP'; el.innerHTML = html; (document.getElementById('raizJogo') || document.body).appendChild(el); L.painel = ok;
        const fim = (r) => { L.painel = null; document.removeEventListener('keydown', tecla); L.tecla = null; el.remove(); ok(r); };
        const tecla = (e) => { if (e.key === 'Escape') { e.preventDefault(); fim(null); } };
        document.addEventListener('keydown', tecla); L.tecla = tecla;
        el.addEventListener('pointerdown', (e) => { if (e.target === el) fim(null); });
        el.querySelectorAll('.it canvas').forEach((cv) => { try { cv.getContext('2d').drawImage(canvasItem(cv.parentNode.dataset.id, 0), 0, 0); } catch (e) { /* sem desenho */ } });
        const okB = el.querySelector('[data-ok]'), res = el.querySelector('.pe span'), inf = !!C.dd().devInfinito;
        const pintar = () => {
          const P = pedidoDe(sel, par), ids = [sel.prato, sel.beb, sel.doce];
          el.querySelectorAll('.it').forEach((d) => { const on = ids.includes(d.dataset.id), b = d.querySelector('button'); d.classList.toggle('sel', on); if (!b.disabled) b.textContent = T(on ? TX.tirar : TX.escolher); });
          res.textContent = [P.prato, P.beb, P.doce].filter(Boolean).map((q) => T(q.nome)).join(' + ');
          const falta = P.total - fakes(); okB.disabled = !P.prato || (falta > 0 && !inf); okB.textContent = !P.prato ? T(TX.escolhaPrato) : falta > 0 && !inf ? t(TX.faltam, mil(falta)) : t(TX.pedir, mil(P.total));
        };
        el.querySelectorAll('.it button').forEach((b) => { b.onclick = () => { const q = ITEM[b.dataset.i], k = q.cat === 'b' ? 'beb' : q.cat === 's' ? 'doce' : 'prato'; sel[k] = sel[k] === q.id ? null : q.id; pintar(); }; });
        el.querySelector('[data-f]').onclick = () => fim(null); okB.onclick = () => { const P = pedidoDe(sel, par); if (P.prato) fim(P); };
        pintar(); try { el.querySelector('[data-f]').focus({ preventScroll: true }); } catch (e) { /* sem foco */ }
      });
    }

    // ================================================================ AS CENAS DO JOGADOR
    async function andarJog(x, z, vel) { const J = S().jog, r = caminho(J.x, J.z, x, z); await api.andar(J, (r || [{ x, z }]).map((q) => [q.x, q.z]), vel || 2.0); }
    const balaoPar = (Pa, p, txt, seg) => { try { if (Pa && txt && api.balao) api.balao(Pa, p.nome, T(txt), { seg: seg || 3.0 }); } catch (e) { /* sem balão */ } };
    // o pedido do cardápio vira o que vai para a mesa (o lugar 0 é o do jogador, o 1 é de quem foi junto)
    function pedMesa(ped) {
      const par = ped.par, b = ped.beb, taca = b && b.garrafa ? ITEM.tacaVinho : b;
      return { duo: ped.prato.duo ? ped.prato : null, pratos: [ped.prato, par ? ped.prato : null], beb: [taca || null, par ? taca || null : null], garrafa: b && b.garrafa ? b : null };
    }
    const corBeb = (q) => (q && BEBIDA[q.id] ? BEBIDA[q.id][1] : '#f2a020');
    async function sentarJog(lg) { const J = S().jog; if (lg.a && (!lg.a.ocupado || lg.a.ocupado === J)) { try { await api.sentar(lg.a); return; } catch (e) { /* senta na mão */ } } sentarA(J, lg); }
    function levantarJog(lg) { const J = S().jog; if (!J.sentado) return; if (S().sentadoEm) { try { api.levantar(); return; } catch (e) { /* levanta na mão */ } } levantarA(J, lg); }
    // o que está sendo comido aparece em cima da tela (o desenho do prato esvaziando), para dar para ver de qualquer câmera
    function chip(item, est) {
      let el = document.getElementById('rtChip'); if (!item) { if (el) el.remove(); return; }
      if (!document.getElementById('rtChipSt')) { const st = document.createElement('style'); st.id = 'rtChipSt'; st.textContent = '#rtChip{position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:16;display:flex;align-items:center;gap:8px;padding:5px 10px 5px 5px;background:#14202e;border:3px solid #f2c230;box-shadow:0 4px 0 rgba(0,0,0,.45);pointer-events:none;max-width:calc(100vw - 24px);box-sizing:border-box}#rtChip canvas{image-rendering:pixelated;width:64px;height:64px;background:#22364c;flex:none}#rtChip b{font:700 12px/1.25 var(--font-display,monospace);color:#f4f4ec;letter-spacing:.04em}@media (max-height:420px){#rtChip{top:calc(44px + env(safe-area-inset-top,0px))}#rtChip canvas{width:48px;height:48px}}'; document.head.appendChild(st); }
      if (!el) { el = document.createElement('div'); el.id = 'rtChip'; el.innerHTML = '<canvas width="40" height="40"></canvas><b></b>'; (document.getElementById('raizJogo') || document.body).appendChild(el); }
      const g = el.firstChild.getContext('2d'); g.clearRect(0, 0, 40, 40); g.drawImage(canvasItem(item.id, est | 0), 0, 0); el.lastChild.textContent = T(item.nome);
    }
    // comer em cena: três tempos do prato (o desenho vai esvaziando), um gole no meio; quem foi junto come junto e comenta
    async function comerCena(ger, m, item, bebida, v, p, Pa, reacao, passo) {
      const J = S().jog, quem = Pa ? [J, Pa] : [J], talher = item.mao ? 'lanche' : v === 'jap' && item.cat !== 's' ? 'hashi' : 'garfo', pz = item.mao ? 'mao' : 'come';
      const pegar2 = () => quem.forEach((A, i) => { darTalher(A, talher, item.id === 'batata' ? '#f2c230' : '#d89a4a'); pose(A, pz); A.rtT = i * 1.1; });
      pegar2(); chip(item, 0);
      for (let e = 1; e <= 3; e++) {
        await esp(passo || 2380); if (!vivo(ger)) return;
        for (const o of m.pratos) { const q = ITEM[o.id]; if (q.cat !== 'b') estado(o, e); } chip(item, e);
        if (e === 1 && reacao) balaoPar(Pa, p, reacao, 3.0);
        if (e === 2 && bebida) {
          quem.forEach((A) => { darTalher(A, bebida.vinho ? 'taca' : 'copo', corBeb(bebida)); pose(A, 'bebe'); }); chip(bebida, m.bebEst | 0); await esp(1500); if (!vivo(ger)) return;
          m.bebEst = Math.min(3, (m.bebEst | 0) + 1); for (const o of m.pratos) { const q = ITEM[o.id]; if (q.cat === 'b' && !q.garrafa) estado(o, m.bebEst); }
          pegar2(); chip(item, e);
        }
      }
      await esp(500); chip(null); quem.forEach((A) => { tirarTalher(A); pose(A, null); });
    }
    // troca os pratos principais pela sobremesa (as bebidas ficam)
    function porSobremesa(m, doce, par) { const fica = []; for (const o of m.pratos) { if (ITEM[o.id].cat === 'b') fica.push(o); else if (o.s.parent) o.s.parent.remove(o.s); } m.pratos = fica; m.lug.forEach((lg, i) => { if (i && !par) return; const q = lugarPrato(m, lg); porNaMesa(m, doce.id, q.x, q.z, 0.32); }); }
    // o brinde (vinho ou qualquer bebida, só com companhia)
    async function brinde(ger, ped, p, Pa) {
      const J = S().jog, vinho = !!ped.beb.vinho; if (!Pa) return;
      [J, Pa].forEach((A) => { darTalher(A, ped.beb.vinho ? 'taca' : 'copo', corBeb(ped.beb)); pose(A, 'brinde'); }); if (vinho) balaoPar(Pa, p, REA.vinho[p.id], 2.6);
      await esp(vinho ? 2400 : 1200); [J, Pa].forEach((A) => { tirarTalher(A); pose(A, null); });
    }
    // o efeito da refeição: a fome, a saúde, as horas e o efeito do prato no próximo jogo; depois o cartão com o resumo
    async function resultado(ped, v) {
      const q = ped.prato, itens = [q, ped.beb, ped.doce].filter(Boolean), pesado = itens.some((x) => x.saud === 0), saud = pesado ? 0 : q.saud === 1 ? 1 : null, linhas = [t(TX.rComeu, itens.map((x) => T(x.nome)).join(', '))];
      try { C.refeicao(saud, q.enche || 1, HORAS[v]); } catch (e) { console.warn('[Restaurantes] refeição:', e); }
      if (q.ef) { const txt = efTxt(q.ef); try { Espectros.buff({ nome: T(q.nome), atr: Object.assign({}, q.ef), dia: dia(), ate: dia() + 1, txt }); } catch (e) { console.warn('[Restaurantes] efeito:', e); } linhas.push(t(TX.rEfeito, txt)); }
      if (pesado) linhas.push(T(TX.rPesado)); else if (saud === 1) linhas.push(T(TX.rSaud));
      linhas.push(t(TX.rTotal, mil(ped.total)));
      const d = dados(); d.visitas[v] = (d.visitas[v] | 0) + 1; try { C.gravar(); } catch (e) { /* nada */ }
      await C.avisoCard(linhas.join('\n'), T(TX.nome[v]));
    }
    function fimCena(st) {
      const J = S() && S().jog; L.caixaJog = false; if (L.retUso === J) L.retUso = null; L.jogQuer = false;
      if (J) { tirarTalher(J); pose(J, null); if (J.sentado && st.m && L.nav) levantarJog(st.m.lug[0]); } if (st.jc) tirarBandeja(st.jc); zona(null);
      if (st.Pa) { tirarTalher(st.Pa); pose(st.Pa, null); if (st.Pa.sentado && st.lg1 && L.nav) levantarA(st.Pa, st.lg1); try { M.comp.prender(false); } catch (e) { /* nada */ } }
      if (st.g) soltarGarcom(st.g); if (st.m) { limparMesa(st.m); st.m.bebEst = 0; }
      for (const c of st.tmp) { if (c.some) visivel(c, true); const i = L.tmp.indexOf(c); if (i >= 0) L.tmp.splice(i, 1); }
      const sx = S(); if (sx && sx.falantesExtra) delete sx.falantesExtra.rtG;
      chip(null); botaoAcel(false); camera(null); L.cena = false; L.liberado = true;
    }

    // ---- CHAPA 10: pede e paga no caixa, espera a senha, retira a bandeja, leva para a mesa, come e devolve a bandeja
    async function pedirBalcao() {
      const ger = L.ger, pl = L.pl; if (!pl || L.cena || pl.tipo !== 'balcao') return;
      const J = S().jog, cx = L.staff.mtAt, m = pl.mesas.find((q) => q.jog), p = parJ(), Pa = p ? M.comp.ator() : null, st = { Pa, m, tmp: [], lg1: m.lug[1] };
      L.cena = true; L.caixaJog = true; botaoAcel(true);
      try {
        let agP = null; if (Pa) { M.comp.prender(true); agP = agTmp(Pa, 1.7); st.tmp.push(agP); } camSegue();
        await Promise.all([andarJog(pl.caixaJ.x, pl.caixaJ.z, vj()), agP ? irAg(agP, pl.caixaJ.x + 1.0 * lado(), pl.caixaJ.z + 0.45) : null]); if (!vivo(ger)) return;
        J.yawAlvo = NORTE; if (cx) virar(cx, J.x, J.z); if (Pa && cx) virar(Pa, cx.x, cx.z); camera(pl.camBalcao);
        await falar('mtAt', T(TX.cxOi)); calar(); if (!vivo(ger)) return;
        const ped = await cardapio('bra', p); if (!vivo(ger) || !ped) return;
        if (!C.pagar(ped.total)) { await C.avisoCard(t(TX.semGrana, fakes()), T(TX.nome.bra)); return; }
        try { if (M.comp && M.comp.silenciarCompra) M.comp.silenciarCompra(); } catch (e) { /* nada */ }
        const d = dados(), sen = (d.senha = (d.senha | 0) % 899 + 101);
        await falar('mtAt', t(TX.cxOk, sen)); calar(); if (!vivo(ger)) return;
        L.caixaJog = false; if (cx) cx.yawAlvo = SUL; camSegue();
        await Promise.all([andarJog(pl.esperaJ.x, pl.esperaJ.z, vj()), agP ? irAg(agP, pl.esperaJ.x - 0.9 * lado(), pl.esperaJ.z + 0.4) : null]); if (!vivo(ger)) return;
        J.yawAlvo = NORTE; await esp(1500); await ate(() => !L.retUso, 9000, ger); if (!vivo(ger)) return; L.retUso = J;
        await andarJog(pl.ret.x, pl.ret.z, vj()); if (!vivo(ger)) return; J.yawAlvo = NORTE; camera(pl.camRet);
        await falar('rtEnt', t(TX.retOk, sen)); calar(); if (!vivo(ger)) return;
        const jc = st.jc = { A: J, bandEst: 0 }, pm = pedMesa(ped); darBandeja(jc, [ped.prato.id].concat(ped.beb ? [ped.beb.id] : ped.doce ? [ped.doce.id] : [])); pose(J, 'leva'); L.retUso = null; camSegue();
        const ap0 = apDe(m.lug[0]), ap1 = apDe(m.lug[1]);
        await Promise.all([andarJog(ap0.x, ap0.z, vj()), agP ? irAg(agP, ap1.x, ap1.z) : null]); if (!vivo(ger)) return;
        tirarBandeja(jc); pose(J, null); zona(m); await sentarJog(m.lug[0]); if (Pa) sentarA(Pa, m.lug[1]); m.bebEst = 0; servir(m, pm); camera(camMesa(m, !!Pa));
        if (Pa) { balaoPar(Pa, p, reacao('chega', 'bra', p.id), 2.8); await esp(2400); if (!vivo(ger)) return; if (ped.beb) await brinde(ger, ped, p, Pa); }
        await comerCena(ger, m, ped.prato, ped.beb, 'bra', p, Pa, Pa ? reacao('come', 'bra', p.id) : null); if (!vivo(ger)) return;
        if (ped.doce) { porSobremesa(m, ped.doce, !!Pa); if (Pa) balaoPar(Pa, p, REA.doce[p.id], 2.6); await comerCena(ger, m, ped.doce, null, 'bra', p, Pa, null, 1700); if (!vivo(ger)) return; }
        await esp(500); limparMesa(m); levantarJog(m.lug[0]); if (Pa) levantarA(Pa, m.lug[1]); jc.bandEst = 3; darBandeja(jc, []); pose(J, 'leva'); camSegue();
        await Promise.all([andarJog(pl.band.x, pl.band.z, vj()), agP ? irAg(agP, pl.band.x - 1.0 * lado(), pl.band.z - 0.9) : null]); if (!vivo(ger)) return;
        J.yawAlvo = pl.band.yaw; pose(J, 'poe'); await esp(800); tirarBandeja(jc); pose(J, null);
        await resultado(ped, 'bra');
      } finally { if (vivo(ger)) fimCena(st); }
    }

    // ---- SAKURA e STELLA D’ORO: a anfitriã leva à mesa, o garçom traz o cardápio, anota, serve (e o vinho), traz a sobremesa e a conta
    async function pedirMesa() {
      const ger = L.ger, pl = L.pl; if (!pl || L.cena || pl.tipo !== 'mesa') return;
      const v = pl.v, J = S().jog, an = L.staff.mtAt, m = pl.mesas.find((q) => q.jog), p = parJ(), Pa = p ? M.comp.ator() : null, st = { Pa, m, tmp: [], lg1: m.lug[1] }, gp = m.gp;
      L.cena = true; botaoAcel(true);
      try {
        let agP = null, agA = null; if (Pa) { M.comp.prender(true); agP = agTmp(Pa, 1.6); st.tmp.push(agP); }
        const ax = pl.anf.x, az = pl.anf.z + 1.35;                       // (revisão) todo mundo no lugar antes da câmera: o jogador na frente do púlpito, o par um passo atrás
        await Promise.all([andarJog(ax, az, vj()), agP ? irAg(agP, ax - 0.6 * lado(), az + 0.8) : null]); if (!vivo(ger)) return;
        if (an) { virar(an, J.x, J.z); virar(J, an.x, an.z); } if (Pa && an) virar(Pa, an.x, an.z);
        camera(ladoLivre([{ px: ax + 3.6, py: 1.8, pz: az - 0.3, tx: ax - 0.15, ty: 1.25, tz: az - 0.45 }, { px: ax - 3.6, py: 1.8, pz: az - 0.3, tx: ax + 0.15, ty: 1.25, tz: az - 0.45 }]));   // de lado: o maître, o jogador e o par em fila na tela. (8.0.17, revisão) do lado com menos gente em pé no caminho (a fila de espera fica a leste)
        await falar('mtAt', T(TX.mesaQ)); await falar('jog', T(p ? TX.mesa2 : TX.mesa1)); await falar('mtAt', T(TX.porAqui)); calar(); if (!vivo(ger)) return;
        camSegue(); const ap0 = apDe(m.lug[0]), ap1 = apDe(m.lug[1]);
        if (an) { agA = agTmp(an, 1.5); agA.tmpOk = true; st.tmp.push(agA); irAg(agA, ...ladoMaitre(m)).then(() => { if (vivo(ger)) virar(an, m.x, m.z); }); await esp(700); }
        await Promise.all([andarJog(ap0.x, ap0.z, vj()), agP ? irAg(agP, ap1.x, ap1.z) : null]); if (!vivo(ger)) return;
        zona(m); await sentarJog(m.lug[0]); if (Pa) sentarA(Pa, m.lug[1]); m.bebEst = 0;
        if (agA) { agA.cena = false; const nx = m.x + 1.3 * lado(), nz = m.z - 1.8; (livreXZ(nx, nz) ? irAg(agA, nx, nz) : Promise.resolve()).then(() => vivo(ger) ? irAg(agA, pl.anf.x, pl.anf.z) : null).then(() => { if (vivo(ger)) an.yawAlvo = SUL; }); }   // (8.0.17, revisão) a volta ao púlpito obedece a zona (antes cortava a frente da câmera da mesa)
        { const cm = camMesa(m, !!Pa), vx = cm.tx - cm.px, vz = cm.tz - cm.pz, n = Math.hypot(vx, vz) || 1; if (an) await ate(() => !noCaminho(an, cm, vx, vz, n, true), 2200, ger); if (!vivo(ger)) return; camera(cm); }   // (8.0.17, revisão) o corte para a mesa só quando o maître já saiu do corredor da câmera
        if (Pa) { balaoPar(Pa, p, reacao('chega', v, p.id), 3.0); await esp(2300); if (!vivo(ger)) return; }
        // (8.0.17, pedido do Herick) o garçom da mesa do jogador é EXCLUSIVO (fica no aparador de apoio, ao lado) e faz menos viagens:
        //   o cardápio e o pedido numa ida, a comida (e o vinho) na outra, a sobremesa com a conta na última (sem sobremesa: só a conta)
        const g = st.g = await pegarGarcom(ger); if (!g) return;
        const ida = async (x, z) => { await irAg(g, gp.x - 0.4, gp.z - 1.3, vg()); await irAg(g, x, z, vg()); };
        const aMesa = async () => { await ida(gp.x, gp.z); if (!vivo(ger)) return false; virar(g.A, m.x, m.z); return true; };
        const aoApoio = async () => { await ida(pl.apoio.x, pl.apoio.z); if (!vivo(ger)) return false; g.A.yawAlvo = pl.apoio.yaw; return true; };
        if (!(await aMesa())) return;
        await falar('rtG', T(TX.gOi)); calar(); if (!vivo(ger)) return;
        const ped = await cardapio(v, p); if (!vivo(ger)) return;
        if (!ped) { await falar('rtG', T(TX.gSemPedido)); calar(); levantarJog(m.lug[0]); return; }
        pose(g.A, 'anota'); await esp(1100); pose(g.A, null); await falar('rtG', T(TX.gOk)); calar(); if (!vivo(ger)) return;
        const pm = pedMesa(ped);
        if (!(await aoApoio())) return; await esp(700);
        g.bandEst = 0; darBandeja(g, [ped.prato.id].concat(ped.beb ? [ped.beb.id] : []), '#c9ced4'); pose(g.A, 'leva');
        if (!(await aMesa())) return; pose(g.A, 'poe'); await esp(800); tirarBandeja(g); pose(g.A, null); servir(m, pm);
        if (pm.garrafa) { for (const o of m.pratos) if (o.id === 'tacaVinho') estado(o, 3); await falar('rtG', T(TX.gVinho)); calar(); pose(g.A, 'poe'); await esp(800); for (const o of m.pratos) if (o.id === 'tacaVinho') estado(o, 0); pose(g.A, null); if (!vivo(ger)) return; }
        await falar('rtG', T(TX.gServe)); calar(); if (!vivo(ger)) return;
        aoApoio();                                                       // (não espera: ele volta para o aparador enquanto os dois começam)
        if (ped.beb && Pa) await brinde(ger, ped, p, Pa); if (!vivo(ger)) return;
        await comerCena(ger, m, ped.prato, ped.beb, v, p, Pa, Pa ? reacao('come', v, p.id) : null); if (!vivo(ger)) return;
        if (ped.doce) {
          await ate(() => !g.passos[g.pi], 6000, ger); if (!vivo(ger)) return; await esp(400);
          g.bandEst = 0; darBandeja(g, [ped.doce.id], '#c9ced4'); pose(g.A, 'leva');
          if (!(await aMesa())) return; pose(g.A, 'poe'); await esp(700); tirarBandeja(g); pose(g.A, null); porSobremesa(m, ped.doce, !!Pa);
          await falar('rtG', T(TX.gDoce) + ' ' + t(TX.gConta, mil(ped.total))); calar(); if (!vivo(ger)) return;
          aoApoio();
          if (Pa) balaoPar(Pa, p, REA.doce[p.id], 2.6);
          await comerCena(ger, m, ped.doce, null, v, p, Pa, null, 1700); if (!vivo(ger)) return;
        } else {
          await ate(() => !g.passos[g.pi], 6000, ger); if (!vivo(ger)) return;
          if (!(await aMesa())) return; pose(g.A, 'anota');
          await falar('rtG', t(TX.gConta, mil(ped.total))); calar(); pose(g.A, null); if (!vivo(ger)) return;
        }
        if (!C.pagar(ped.total)) { const dd2 = C.dd(); dd2.fakes = 0; }
        try { if (M.comp && M.comp.silenciarCompra) M.comp.silenciarCompra(); } catch (e) { /* nada */ }
        await falar('rtG', T(TX.gTchau)); calar(); if (!vivo(ger)) return;
        limparMesa(m); soltarGarcom(g); st.g = null;
        levantarJog(m.lug[0]); if (Pa) levantarA(Pa, m.lug[1]); camera(null);
        await resultado(ped, v);
      } finally { if (vivo(ger)) fimCena(st); }
    }

    // ================================================================ ENTROU / SAIU / TICK
    function entrou(R) {
      saiu(); const pl = R && R.mtRestN; if (!pl) return;
      L.R = R; L.pl = pl; L.ger++; L.t = 0; L.liberado = false; L.tAviso = 0; L.vel = 1; L.seq = 0; L.tChega = rnd(3, 6); L.tBal = rnd(10, 18); L.erro = false; L.staff = {};
      try { montarNav(R); } catch (e) { console.warn('[Restaurantes] grade:', e); L.nav = null; L.R = null; L.pl = null; return; }
      const sx = S(), as = sx.assentos || [];
      for (const m of pl.mesas.concat(pl.bar)) { m.uso = null; m.suja = false; m.pratos = []; m.servida = false; m.tLimpa = 0; m.bebEst = 0; for (const lg of m.lug) { lg.a = null; let bd = 0.3; for (const a of as) { const d = Math.hypot(a.x - lg.x, a.z - lg.z); if (d < bd) { bd = d; lg.a = a; } } } }
      for (const q of pl.espera || []) q.uso = null;
      for (const id of ['mtAt', 'rtChapa', 'rtEnt', 'rtSushi', 'rtPiano']) { const fe = sx.falantesExtra && sx.falantesExtra[id]; if (fe && fe.A) { fe.A.rtId = -1; if (id !== 'rtPiano') fe.A.tipo = 'senta'; L.staff[id] = fe.A; if (id !== 'mtAt' && M.falantes && !M.falantes.includes(id)) M.falantes.push(id); } }
      if (L.staff.rtPiano) pose(L.staff.rtPiano, 'piano');
      (pl.bases || []).concat(pl.apoio ? [{ x: pl.apoio.x, z: pl.apoio.z, yaw: pl.apoio.yaw + Math.PI, ded: true }] : []).forEach((b, i) => { let A = null; const f = i === 1; try { A = api.criarNPCFixo(api.apFixa(M.pais ? M.pais.semente(640 + i, 'garcom') : 640 + i, f ? 'F' : 'M'), f, f ? 8 : 6, M.pais ? pl.coresG.map(M.pais.corV) : pl.coresG); } catch (e) { console.warn('[Restaurantes] garçom:', e); return; }
        A.tipo = 'senta'; A.rtId = -2 - i; A.x = b.x; A.z = b.z; A.yaw = A.yawAlvo = b.yaw; L.garcons.push({ dedicado: !!b.ded, A, i: -1 + i * 0.1, vel: 1.5, fem: f, base: b, passos: [], pi: 0, rota: null, dest: null, trava: 0, tReplan: 0, fantasma: 0, mord: null, ocioso: true }); });
      const n0 = Math.max(2, Math.round(alvo() * 0.7)), total = Math.round(ALVO[pl.v] * 1.3) + 2;
      for (let i = 0; i < total; i++) { const c = novoCorpo(); if (c) { c.tLivre = 0; visivel(c, false); c.A.oculto = true; c.A.z = 60; L.pool.push(c); } }
      for (let i = 0; i < 12 && nClientes() < n0; i++) novoGrupo(true);
    }
    function saiu() {
      L.ger++; fecharPainel(); chip(null); botaoAcel(false); for (const f of L.pend.splice(0)) { try { f(); } catch (e) { /* nada */ } }
      const sx = S(), J = sx && sx.jog; if (J) { tirarTalher(J); if (J.poseFn === poseRt) J.poseFn = null; J.rtPose = null; }
      for (const c of L.props.slice()) tirarBandeja(c);
      for (const c of L.ags.concat(L.pool, L.garcons)) { try { tirarTalher(c.A); api.descartarPessoa(c.A); } catch (e) { /* já saiu */ } }
      if (sx && sx.falantesExtra) delete sx.falantesExtra.rtG;
      if (L.pl) for (const m of L.pl.mesas.concat(L.pl.bar)) { for (const o of m.pratos) if (o.s.parent) o.s.parent.remove(o.s); m.pratos = []; m.uso = null; }
      for (const m of L.mats.values()) m.dispose(); L.mats.clear(); for (const tx of L.texs) tx.dispose(); L.texs = []; if (L.geo) { L.geo.dispose(); L.geo = null; }
      if (L.cam) { try { api.camCena(null); } catch (e) { /* nada */ } }
      L.ags = []; L.pool = []; L.garcons = []; L.fila = []; L.tarefas = []; L.tmp = []; L.props = []; L.staff = {}; L.R = null; L.pl = null; L.nav = null; L.cena = false; L.cam = null; L.caixaJog = false; L.retUso = null; L.jogQuer = false; L.temOculto = false; L.zona = null; L.zonaM = null;
    }
    function tick(dt) {
      if (!L.R || !L.nav) return; L.t += dt; L.replanQuadro = 0;
      { const sj = S(), J = sj.jog, pl = L.pl;                           // (8.0.17, pedido do Herick) nas casas de mesa ninguém passa da entrada antes de pedir a mesa
        const zT = pl.portao ? pl.portao.z + 0.27 : pl.anf ? pl.anf.z + 0.75 : 0;   /* o Chapa 10 é de balcão e não tem anfitriã: sem este teste o tick parava aqui e os clientes ficavam congelados */   // (8.0.24) a trava fica colada no cordão
        if (pl.tipo === 'mesa' && !L.liberado && !L.cena && J && sj.modo === 'livre' && J.z < zT) { J.z = zT; if (J.rota) J.rota = null; if (L.t > (L.tAviso || 0)) { L.tAviso = L.t + 6; const an = L.staff.mtAt; try { if (an && api.balao) api.balao(an, T(pl.v === 'ita' ? TX.nMaitre : TX.nAnf), T(TX.espere), { seg: 2.8 }); } catch (e) { /* sem balão */ } } } }
      if (L.pl.portao) { const Pt = L.pl.portao, perto = (A) => A && Math.abs(A.x - Pt.x) < 1.5 && Math.abs(A.z - Pt.z) < 1.6, ab = L.cena || L.liberado || L.ags.some((c) => !c.A.oculto && perto(c.A)) || L.tmp.some((c) => perto(c.A)) || (L.staff.mtAt && perto(L.staff.mtAt) && L.staff.mtAt.andando);
        if (ab !== Pt.aberta) { Pt.aberta = ab; Pt.fechado.visible = !ab; Pt.aberto.visible = ab; } }   // (8.0.24) o portão do cordão
      const sx = S(); if (sx.conversas && sx.conversas.length && sx.conversas.some((q) => q.a.rtId || q.b.rtId)) sx.conversas = sx.conversas.filter((q) => !q.a.rtId && !q.b.rtId);
      for (let i = L.ags.length - 1; i >= 0; i--) { const c = L.ags[i]; try { tickAg(c, dt); } catch (e) { if (!L.erro) { L.erro = true; console.warn('[Restaurantes] cliente:', e); } if (c.mesa && c.mesa.uso === c.grupo) { c.mesa.uso = null; limparMesa(c.mesa); } guardar(c); } }
      for (const g of L.garcons) { try { tickGarcom(g, dt); } catch (e) { if (!L.erro) { L.erro = true; console.warn('[Restaurantes] garçom:', e); } if (g.tarefa && !g.cena) L.tarefas.push(g.tarefa); g.tarefa = null; tirarBandeja(g); g.passos = []; g.pi = 0; g.rota = null; } }
      for (const c of L.tmp) tickAg(c, dt);
      for (const m of L.pl.bar) if (m.tLimpa && L.t > m.tLimpa) { m.tLimpa = 0; limparMesa(m); m.suja = false; }
      if ((L.tChega -= dt) <= 0) { L.tChega = rnd(5, 10); if (L.cena && L.pl.tipo === 'mesa' && !S().jog.sentado) L.tChega = 2; else if (nClientes() < alvo()) novoGrupo(false); }   // (8.0.17, revisão) ninguém entra pela porta enquanto o jogador ainda está sendo levado à mesa (passavam na frente da câmera do maître)
      if ((L.tBal -= dt) <= 0) {                                         // de vez em quando alguém de uma mesa perto reconhece o jogador
        L.tBal = rnd(18, 30); const I = C.info ? C.info() : null, J = sx.jog;
        if (I && I.contratado && !L.cena && sx.modo === 'livre' && api.balao) { const perto = L.ags.filter((c) => c.A.sentado && !c.some && !c.mordOn && Math.hypot(c.A.x - J.x, c.A.z - J.z) < 3.4); if (perto.length) { try { api.balao(pick(perto).A, T(TX.nCli), t(pick(TX.rec), nomeJ()), { seg: 2.6 }); } catch (e) { /* sem balão */ } } }
      }
    }
    // o cartão do mapa: qual dos três (o que ainda não abriu fica apagado, com a hora em que abre)
    // (8.8.0) as três casas para o cartão da ilha (mapaMetro.js): ch = a hora em que ele chega; abre = a hora em que a casa abre, quando ainda não abriu
    const opcoes = (ch) => VARS.map((v) => ({ v, nome: T(TX.nome[v]), sub: T((pais() && SUB_FORA[v]) || TX.sub[v]).split(' · ').pop(), abre: ch >= ABRE[v] ? 0 : ABRE[v] }));
    async function escolher(dir) {   // (8.8.0) dir: a casa já escolhida no cartão do mapa
      acertarCardapio(); if (dir && VARS.includes(dir)) { M.restVar = dir; dados().v = dir; return true; } const subDe = (v) => (pais() && SUB_FORA[v]) || TX.sub[v];
      const ops = VARS.map((v) => ({ t: T(TX.nome[v]), sub: abertoV(v) ? T(subDe(v)) : t(TX.abreAs, ABRE[v]), off: !abertoV(v) })); ops.push({ t: T(TX.cancelar) });
      const r = await C.card({ tit: T(TX.qual), ops }); if (!(r >= 0 && r <= 2) || !abertoV(VARS[r])) return false;
      M.restVar = VARS[r]; dados().v = VARS[r]; return true;
    }
    return { construir, entrou, saiu, tick, escolher, opcoes, varAtual, nome: () => T(TX.nome[varAtual()]), _L: L, _tx: TX, _fns: { canvasItem, estado: () => ({ t: Math.round(L.t), n: L.ags.length, pool: L.pool.length, fila: L.fila.length, tar: L.tarefas.length, sent: L.ags.filter((c) => c.A.sentado).length, trava: +Math.max(0, ...L.ags.concat(L.garcons).map((c) => c.trava || 0)).toFixed(1), usadas: L.pl.mesas.concat(L.pl.bar).filter((m) => m.uso).length, sujas: L.pl.mesas.concat(L.pl.bar).filter((m) => m.suja).length, pratos: L.pl.mesas.concat(L.pl.bar).reduce((a, m) => a + m.pratos.length, 0), mats: L.mats.size, props: L.props.length, erro: L.erro }), canvasItem, MENU, ITEM, REA, cardapio, pedirBalcao, pedirMesa, novoGrupo, caminho, camMesa, camera, pose, darTalher, servir, estadoMesa, alvo } };
  }

  window.FutebolJS.registrarFase({ id: 'restaurantesMetro', nome: 'Os restaurantes da cidade grande', nucleoMinimo: '8.0.16', iniciar: async () => {}, criar, _tx: TX, _arte: { canvasItem, MENU, VARS } });
})();
