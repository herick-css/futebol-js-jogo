/* =====================================================================
   FUTEBOL JS · mercado.js · O TRABALHO NO MERCADINHO BOM PREÇO (arquivo SEPARADO, como interiores.js)
   ---------------------------------------------------------------------
   - (6.6.5) REGISTRO da cidade: quem passeia lá dentro é quem entrou (entrou monta pelo api.lojaGente; chegou(ents) recebe quem vem da
     rua, a dupla compra junto; recebe() = as horas de passeio; quem sai avisa api.lojaSaiu; saiu() → api.lojaRestam). O mercado não
     inventa mais clientes de passeio quando o registro existe.
   - HORÁRIO: o mercado abre das 8h às 22h. O turno do jogador (quem escolheu o mercado na Fase 2) é das 14h às 22h, de segunda a
     sexta, a partir do 2º dia (TURNO_*).
   - A ROSA (outra caixa) fica no caixa das 7h50 até o jogador começar. Ao começar, o Cadu libera a Rosa ("Rosa, você tá liberada do
     expediente já." / "Beleza!"), ela sai e a tela corta para o expediente.
   - O CADU: das 7h45 às 14h limpa e organiza a loja (varrendo, arrumando as gôndolas, o estoque). Às 14h vai para o 2º caixa (o do
     fundo) "fechar o caixa" até as 15h. Se o jogador trabalha hoje, às 15h ele vai para casa e volta às 21h50 para liberar o jogador
     às 22h (se ainda tiver cliente, ele diz que atende e fecha o caixa). Se o jogador NÃO trabalha hoje (outro emprego, fim de semana,
     1º dia), às 15h ele libera a Rosa e fica no caixa até as 22h.
   - Os dois têm CASA na cidade (cidade.js: a do Cadu é pertinho do mercado, a da Rosa do outro lado da avenida) e andam pela rua no
     horário (api.criarRuaAgendada, igual à Lúcia). Lá dentro, a posição deles sai do relógio (estadoCadu/estadoRosa).
   - 50 PRODUTOS em pixel art (PRODUTOS + FORMAS), com nomes de brincadeira bem do Norte (nenhuma marca de verdade). Preços QUEBRADOS, em centavos:
     no CARTÃO paga o valor exato (digita na maquininha com os centavos); em DINHEIRO o total é arredondado para múltiplo de 5 centavos
     (não existe moeda de 1 centavo) e o troco usa notas (2, 5, 10, 20, 50) e MOEDAS (5, 10, 25 e 50 centavos e 1). Às vezes o cliente
     dá os centavos em moeda para facilitar o troco.
   - CARTÃO: animação do cartão chegando perto da maquininha (ondinhas de aproximação). 5 cartões de bancos inventados (CARTOES).
   - Clientes: andam por uma GRADE de navegação da loja (caminho/andarM: não atravessam gôndola nem "teleportam"; quem fica preso
     atrás de alguém espera, contorna e, se precisar, passa por ele). Não entra cliente novo depois das 21h (H_ULTIMO_CLIENTE).
   - FALTA DE PRODUTO: cliente que quer algo de uma seção vazia = −3 fakes no fim do turno (FALTA). Troco errado continua −5.
   - O painel do turno aparece uma vez e vira o ícone "!" no canto superior esquerdo (api.painelRecolhivel, da cidade.js).
   - Registrado com FutebolJS.registrarFase({ id: 'mercado' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     A cidade (cidade.js) baixa em segundo plano junto do interiores.js e chama criar(api): a api é um pacote de funções
     da cidade (fala, aviso, criarPessoa, seguir...). Suba junto do cidade.js / interiores.js (mesma pasta futebol-js/).
   - Se o jogador tirou o Cadu do armário na Fase 1 (historia.fase1.cadu.salvou), ele lembra e dá +15 fakes no salário (AUMENTO).
   - Salário: PAGA (95) pelo turno inteiro (+15 do Cadu), menos os descontos. Começar depois das 14h30, acelerar ou sair antes paga
     proporcional às horas trabalhadas.
   - (6.4.0) SÁBADO E DOMINGO o Cadu vai pescar no lago (pesca.js leva ele até o píer) e quem fica no mercado é o pai dele, o SEU
     RAIMUNDO (criarPai, estadoPai, viagensPai, falarComPai): faz o dia que o Cadu faria (limpa, fecha o 2º caixa, libera a Rosa às 15h e
     fica no caixa até as 22h). Na 1ª conversa ele conta que o Cadu pesca no Lago do Sapo Cururu das 6h às 20h. Se o jogador reencontrou o
     Cadu no lago antes do mercado (mercado.reconheceu), o Cadu não "reconhece" de novo.
   - Salva em historia.cidade: mercado = { apresentou, aumento, estoque: {...}, rosaLib: { dia, h }, conheceu, reconheceu, paiConheceu, papoPai } e trabalhouHoje.
   ===================================================================== */
(function () {
  'use strict';

  // ------------------------------------------------------------------ textos (pt → en, es, it, fr)
  const TRAD = {
    'Mercado fechado. Abre às 14h.': ['Market closed. Opens at 2 PM.', 'Mercado cerrado. Abre a las 14h.', 'Mercato chiuso. Apre alle 14.', 'Supérette fermée. Ouvre à 14 h.'],
    'Falar com o Cadu': ['Talk to Cadu', 'Hablar con Cadu', 'Parla con Cadu', 'Parler à Cadu'],
    'Cadu': ['Cadu', 'Cadu', 'Cadu', 'Cadu'],
    'Higiênico': ['Toiletries', 'Higiene', 'Igiene', 'Hygiène'], 'Comida': ['Food', 'Comida', 'Cibo', 'Nourriture'], 'Bebida': ['Drinks', 'Bebida', 'Bevande', 'Boissons'], 'Fruta': ['Fruit', 'Fruta', 'Frutta', 'Fruits'],
    'na gôndola de higiênicos': ['on the toiletries shelf', 'en la góndola de higiene', "sullo scaffale dell'igiene", "dans le rayon hygiène"],
    'na gôndola de comida': ['on the food shelf', 'en la góndola de comida', 'sullo scaffale del cibo', 'dans le rayon alimentation'],
    'no freezer de bebidas': ['in the drinks freezer', 'en el congelador de bebidas', 'nel frigo delle bevande', 'dans le congélateur à boissons'],
    'na ilha de frutas': ['on the fruit island', 'en la isla de frutas', "sull'isola della frutta", "sur l'îlot des fruits"],
    'Pegar caixa: {0}': ['Take box: {0}', 'Tomar caja: {0}', 'Prendi scatola: {0}', 'Prendre le carton : {0}'],
    'Devolver caixa': ['Put the box back', 'Devolver caja', 'Rimetti la scatola', 'Reposer le carton'],
    'Repor: {0}': ['Restock: {0}', 'Reponer: {0}', 'Rifornisci: {0}', 'Réapprovisionner : {0}'],
    'Atender cliente': ['Serve customer', 'Atender cliente', 'Servi il cliente', 'Servir le client'],
    'Largue a caixa antes de atender.': ['Put the box down before serving.', 'Deja la caja antes de atender.', 'Posa la scatola prima di servire.', 'Pose le carton avant de servir.'],
    'Caixa': ['Checkout', 'Caja', 'Cassa', 'Caisse'],
    'Você já está com uma caixa. Leve até a seção ou devolva no estoque.': ['You are already holding a box. Take it to the section or put it back in the stockroom.', 'Ya tienes una caja. Llévala a la sección o devuélvela al almacén.', 'Hai già una scatola. Portala al reparto o rimettila in magazzino.', 'Tu portes déjà un carton. Apporte-le au rayon ou repose-le dans la réserve.'],
    'Essa seção ainda está cheia.': ['That section is still full.', 'Esa sección todavía está llena.', 'Quel reparto è ancora pieno.', 'Ce rayon est encore plein.'],
    'Repor {0} {1}!': ['Restock {0} {1}!', '¡Reponer {0} {1}!', 'Rifornisci {0} {1}!', 'Réapprovisionner {0} {1} !'],
    'Seção reabastecida!': ['Section restocked!', '¡Sección repuesta!', 'Reparto rifornito!', 'Rayon réapprovisionné !'],
    'Atendidos: {0}': ['Served: {0}', 'Atendidos: {0}', 'Serviti: {0}', 'Servis : {0}'],
    'Erros: {0}': ['Mistakes: {0}', 'Errores: {0}', 'Errori: {0}', 'Erreurs : {0}'],
    'Repor:': ['Restock:', 'Reponer:', 'Rifornire:', 'Réappro :'],
    'Acelerar final do turno': ['Skip to end of shift', 'Acelerar el final del turno', 'Accelera fine turno', 'Accélérer la fin du service'],
    'Esteira': ['Conveyor', 'Cinta', 'Nastro', 'Tapis'],
    'Toque em cada produto para passar no leitor.': ['Tap each product to scan it.', 'Toca cada producto para pasarlo por el lector.', 'Tocca ogni prodotto per passarlo al lettore.', 'Touche chaque produit pour le scanner.'],
    'TOTAL': ['TOTAL', 'TOTAL', 'TOTALE', 'TOTAL'],
    'Pagamento': ['Payment', 'Pago', 'Pagamento', 'Paiement'],
    'Esperando passar as compras...': ['Waiting for the items to be scanned...', 'Esperando que pases las compras...', 'In attesa di passare la spesa...', 'En attente du passage des articles...'],
    'Dinheiro': ['Cash', 'Efectivo', 'Contanti', 'Espèces'], 'Cartão': ['Card', 'Tarjeta', 'Carta', 'Carte'],
    'O cliente pagou com:': ['The customer paid with:', 'El cliente pagó con:', 'Il cliente ha pagato con:', 'Le client a payé avec :'],
    'Recebido: {0}': ['Received: {0}', 'Recibido: {0}', 'Ricevuto: {0}', 'Reçu : {0}'],
    'TROCO: {0}': ['CHANGE: {0}', 'CAMBIO: {0}', 'RESTO: {0}', 'MONNAIE : {0}'],
    'Gaveta (toque nas notas)': ['Drawer (tap the bills)', 'Cajón (toca los billetes)', 'Cassetto (tocca le banconote)', 'Tiroir (touche les billets)'],
    'Na sua mão: {0}': ['In your hand: {0}', 'En tu mano: {0}', 'In mano: {0}', 'Dans ta main : {0}'],
    'Toque numa nota da mão para devolver à gaveta.': ['Tap a bill in your hand to put it back.', 'Toca un billete de tu mano para devolverlo al cajón.', 'Tocca una banconota in mano per rimetterla nel cassetto.', 'Touche un billet dans ta main pour le remettre.'],
    'Entregar troco': ['Give change', 'Dar cambio', 'Dai il resto', 'Rendre la monnaie'],
    'Sem troco: concluir': ['No change: finish', 'Sin cambio: terminar', 'Niente resto: concludi', 'Pas de monnaie : terminer'],
    'Troco certo! Obrigado!': ['Correct change! Thank you!', '¡Cambio correcto! ¡Gracias!', 'Resto giusto! Grazie!', 'Bonne monnaie ! Merci !'],
    'Opa, tá faltando troco! (−{0} fakes)': ["Hey, you're short on change! (−{0} fakes)", '¡Oye, falta cambio! (−{0} fakes)', 'Ehi, manca del resto! (−{0} fakes)', 'Hé, il manque de la monnaie ! (−{0} fakes)'],
    'Você me deu troco a mais! (−{0} fakes)': ['You gave me too much change! (−{0} fakes)', '¡Me diste cambio de más! (−{0} fakes)', 'Mi hai dato troppo resto! (−{0} fakes)', "Tu m'as rendu trop ! (−{0} fakes)"],
    'Maquininha': ['Card machine', 'Datáfono', 'POS', 'Terminal de paiement'],
    'Digite o valor e aperte OK.': ['Type the amount and press OK.', 'Escribe el valor y pulsa OK.', "Digita l'importo e premi OK.", 'Tape le montant et appuie sur OK.'],
    'VALOR INCORRETO': ['WRONG AMOUNT', 'VALOR INCORRECTO', 'IMPORTO ERRATO', 'MONTANT INCORRECT'],
    'APROXIME O CARTÃO': ['TAP THE CARD', 'ACERQUE LA TARJETA', 'AVVICINA LA CARTA', 'APPROCHEZ LA CARTE'],
    'APROVADO': ['APPROVED', 'APROBADO', 'APPROVATO', 'ACCEPTÉ'],
    'Obrigado, até mais!': ['Thanks, see you!', '¡Gracias, hasta luego!', 'Grazie, a presto!', 'Merci, à bientôt !'],
    'Fechar': ['Close', 'Cerrar', 'Chiudi', 'Fermer'],
    'Oi! Bem-vindo ao Mercadinho Bom Preço! Qualquer coisa, é só chamar.': ['Hi! Welcome to Bom Preço Minimarket! Just call me if you need anything.', '¡Hola! ¡Bienvenido al Minimercado Bom Preço! Cualquier cosa, me llamas.', 'Ciao! Benvenuto al Minimarket Bom Preço! Per qualsiasi cosa, chiamami.', 'Salut ! Bienvenue à la supérette Bom Preço ! Au besoin, appelle-moi.'],
    'Ei... você não é aquele que me tirou do armário lá na escola? Valeu de novo, viu!': ["Hey... aren't you the one who got me out of that locker at school? Thanks again!", 'Oye... ¿no eres tú el que me sacó del casillero en la escuela? ¡Gracias otra vez!', "Ehi... non sei tu quello che mi ha tirato fuori dall'armadietto a scuola? Grazie ancora!", "Hé... c'est pas toi qui m'as sorti du casier à l'école ? Merci encore !"],
    'Espera aí... {0}?! É você mesmo?!': ['Wait... {0}?! Is that really you?!', 'Espera... ¿{0}?! ¿¡Eres tú de verdad?!', 'Aspetta... {0}?! Sei proprio tu?!', 'Attends... {0} ?! C’est vraiment toi ?!'],
    'Você me tirou daquele armário na escola, lembra? Eu nunca esqueci isso.': ['You got me out of that locker at school, remember? I never forgot that.', 'Me sacaste de aquel casillero en la escuela, ¿te acuerdas? Nunca lo olvidé.', "Mi hai tirato fuori da quell'armadietto a scuola, ricordi? Non l'ho mai dimenticato.", "Tu m'as sorti de ce casier à l'école, tu te souviens ? Je ne l'ai jamais oublié."],
    'E ainda veio conversar comigo depois. Pouca gente fazia isso.': ['And you even came to talk to me afterwards. Not many people did that.', 'Y encima viniste a hablar conmigo después. Poca gente hacía eso.', 'E poi sei anche venuto a parlarmi. Poche persone lo facevano.', 'Et tu es même venu me parler après. Peu de gens faisaient ça.'],
    'Cadu?! Quanto tempo!': ['Cadu?! Long time no see!', '¡¿Cadu?! ¡Cuánto tiempo!', 'Cadu?! Quanto tempo!', 'Cadu ?! Ça fait longtemps !'],
    'Esse mercado é do meu pai. Eu tô ajudando ele em algumas coisas por aqui.': ["This market is my dad's. I'm helping him out with a few things around here.", 'Este mercado es de mi papá. Lo estoy ayudando con algunas cosas por aquí.', 'Questo mercato è di mio padre. Lo sto aiutando con alcune cose qui.', "Cette supérette est à mon père. Je l'aide pour quelques trucs ici."],
    'E por aquele dia na escola... vou aumentar o seu salário em 15 fakes. É o mínimo!': ["And for that day at school... I'm raising your pay by 15 fakes. It's the least I can do!", 'Y por aquel día en la escuela... te subo el sueldo 15 fakes. ¡Es lo mínimo!', 'E per quel giorno a scuola... ti aumento lo stipendio di 15 fakes. È il minimo!', 'Et pour ce jour-là à l’école... j’augmente ton salaire de 15 fakes. C’est la moindre des choses !'],
    'Você me parece familiar... mas não sei bem de onde.': ["You look familiar... but I can't quite place you.", 'Me resultas familiar... pero no sé bien de dónde.', 'Mi sembri familiare... ma non so bene da dove.', 'Tu me dis quelque chose... mais je ne sais pas trop d’où.'],
    'O expediente é das 14h às 22h. Você fica no caixa: passa as compras, recebe e dá o troco certinho, ou passa na maquininha.': ["The shift is from 2 PM to 10 PM. You're on the checkout: scan the items, take the money and give the right change, or use the card machine.", 'El turno es de 14h a 22h. Estás en la caja: pasas las compras, cobras y das el cambio justo, o pasas la tarjeta.', 'Il turno è dalle 14 alle 22. Stai alla cassa: passi la spesa, incassi e dai il resto giusto, o usi il POS.', 'Le service est de 14 h à 22 h. Tu es en caisse : tu scannes, tu encaisses et tu rends la monnaie juste, ou tu passes la carte.'],
    'Quando faltar mercadoria numa seção, pega a caixa certa no estoque, ali no fundo, e repõe na seção.': ['When a section runs low, grab the right box in the stockroom at the back and restock it.', 'Cuando falte mercancía en una sección, toma la caja correcta en el almacén, allá al fondo, y repón la sección.', 'Quando un reparto si svuota, prendi la scatola giusta in magazzino, in fondo, e rifornisci.', 'Quand un rayon se vide, prends le bon carton dans la réserve, au fond, et remets en rayon.'],
    'O salário é {0} fakes pelo turno. Cada troco errado desconta {1} fakes.': ['The pay is {0} fakes per shift. Each wrong change costs {1} fakes.', 'El sueldo es {0} fakes por turno. Cada cambio equivocado descuenta {1} fakes.', 'La paga è {0} fakes per turno. Ogni resto sbagliato costa {1} fakes.', 'Le salaire est de {0} fakes par service. Chaque erreur de monnaie coûte {1} fakes.'],
    'Você começa amanhã! O expediente é das 14h às 22h.': ['You start tomorrow! The shift is from 2 PM to 10 PM.', '¡Empiezas mañana! El turno es de 14h a 22h.', 'Inizi domani! Il turno è dalle 14 alle 22.', 'Tu commences demain ! Le service est de 14 h à 22 h.'],
    'Seu turno de hoje já acabou. Até amanhã!': ['Your shift is over for today. See you tomorrow!', 'Tu turno de hoy ya terminó. ¡Hasta mañana!', 'Il tuo turno di oggi è finito. A domani!', 'Ton service est fini pour aujourd’hui. À demain !'],
    'Quer começar o seu turno no caixa agora?': ['Do you want to start your checkout shift now?', '¿Quieres empezar tu turno en la caja ahora?', 'Vuoi iniziare il tuo turno alla cassa adesso?', 'Tu veux commencer ton service en caisse maintenant ?'],
    'Sim, vamos trabalhar': ["Yes, let's work", 'Sí, a trabajar', 'Sì, al lavoro', 'Oui, au travail'], 'Ainda não': ['Not yet', 'Todavía no', 'Non ancora', 'Pas encore'],
    'Boa! O caixa é seu. Os clientes já vão chegando.': ['Great! The checkout is yours. Customers will start coming in.', '¡Bien! La caja es tuya. Los clientes ya van llegando.', 'Bene! La cassa è tua. I clienti stanno arrivando.', 'Super ! La caisse est à toi. Les clients arrivent.'],
    'Bom trabalho! O caixa é seu.': ['Good job! The checkout is yours.', '¡Buen trabajo! La caja es tuya.', 'Buon lavoro! La cassa è tua.', 'Bon travail ! La caisse est à toi.'],
    'Fique no caixa: atenda quem estiver na fila e reponha as seções quando o jogo pedir.': ['Stay at the checkout: serve whoever is in line and restock the sections when asked.', 'Quédate en la caja: atiende a quien esté en la fila y repón las secciones cuando el juego lo pida.', 'Resta alla cassa: servi chi è in fila e rifornisci i reparti quando richiesto.', 'Reste en caisse : sers les clients de la file et réapprovisionne les rayons quand on te le demande.'],
    'Sair agora encerra o seu turno: você recebe só pelas horas trabalhadas.': ['Leaving now ends your shift: you only get paid for the hours worked.', 'Salir ahora termina tu turno: solo cobras las horas trabajadas.', 'Uscire ora chiude il tuo turno: vieni pagato solo per le ore lavorate.', 'Partir maintenant termine ton service : tu ne touches que les heures travaillées.'],
    'Sair mesmo assim': ['Leave anyway', 'Salir de todos modos', 'Esci comunque', 'Partir quand même'], 'Continuar trabalhando': ['Keep working', 'Seguir trabajando', 'Continua a lavorare', 'Continuer à travailler'],
    'Acelerar até as 22h? Você recebe só pelas horas trabalhadas até agora.': ['Skip to 10 PM? You only get paid for the hours worked so far.', '¿Acelerar hasta las 22h? Solo cobras las horas trabajadas hasta ahora.', 'Accelerare fino alle 22? Vieni pagato solo per le ore lavorate finora.', 'Accélérer jusqu’à 22 h ? Tu ne touches que les heures travaillées jusqu’ici.'],
    'Acelerar': ['Skip', 'Acelerar', 'Accelera', 'Accélérer'],
    'Fechou o caixa por hoje! Você atendeu {0} clientes. Toma: {1} fakes.': ['Checkout closed for today! You served {0} customers. Here: {1} fakes.', '¡Caja cerrada por hoy! Atendiste a {0} clientes. Toma: {1} fakes.', 'Cassa chiusa per oggi! Hai servito {0} clienti. Tieni: {1} fakes.', 'Caisse fermée pour aujourd’hui ! Tu as servi {0} clients. Tiens : {1} fakes.'],
    'Teve {0} troco(s) errado(s): {1} fakes de desconto.': ['There were {0} wrong change(s): {1} fakes deducted.', 'Hubo {0} cambio(s) equivocado(s): {1} fakes de descuento.', 'Ci sono stati {0} resti sbagliati: {1} fakes di trattenuta.', 'Il y a eu {0} erreur(s) de monnaie : {1} fakes retenus.'],
    'Vamos fechar! Até amanhã!': ["We're closing! See you tomorrow!", '¡Vamos a cerrar! ¡Hasta mañana!', 'Stiamo chiudendo! A domani!', 'On ferme ! À demain !'],
    'Produtos': ['Items', 'Productos', 'Prodotti', 'Articles'],
    'Hoje é fim de semana, o mercado fica com o meu pai. Descansa e volta segunda!': ["It's the weekend, my dad takes care of the market. Rest and come back Monday!", 'Hoy es fin de semana, el mercado se queda con mi papá. ¡Descansa y vuelve el lunes!', 'Oggi è fine settimana, il mercato lo gestisce mio padre. Riposati e torna lunedì!', "C'est le week-end, c'est mon père qui tient la supérette. Repose-toi et reviens lundi !"],
    'Eita... você tá com cheiro de quem acabou de jogar bola! Vai em casa, toma um banho e depois volta, beleza?': ["Whoa... you smell like you just played football! Go home, take a shower and come back, okay?", 'Uy... ¡hueles a que acabas de jugar al fútbol! Ve a casa, dúchate y luego vuelve, ¿vale?', "Ehi... hai l'odore di chi ha appena giocato a calcio! Vai a casa, fatti una doccia e poi torna, ok?", "Oh là... tu sens le foot ! Rentre chez toi, prends une douche et reviens, d'accord ?"],
    // produtos
    'Sabonete': ['Soap', 'Jabón', 'Sapone', 'Savon'], 'Papel higiênico': ['Toilet paper', 'Papel higiénico', 'Carta igienica', 'Papier toilette'], 'Pasta de dente': ['Toothpaste', 'Pasta de dientes', 'Dentifricio', 'Dentifrice'], 'Xampu': ['Shampoo', 'Champú', 'Shampoo', 'Shampooing'], 'Desodorante': ['Deodorant', 'Desodorante', 'Deodorante', 'Déodorant'],
    'Arroz': ['Rice', 'Arroz', 'Riso', 'Riz'], 'Feijão': ['Beans', 'Frijoles', 'Fagioli', 'Haricots'], 'Macarrão': ['Pasta', 'Fideos', 'Pasta', 'Pâtes'], 'Biscoito': ['Cookies', 'Galletas', 'Biscotti', 'Biscuits'], 'Café em pó': ['Ground coffee', 'Café molido', 'Caffè macinato', 'Café moulu'],
    'Refrigerante': ['Soda', 'Refresco', 'Bibita', 'Soda'], 'Suco': ['Juice', 'Jugo', 'Succo', 'Jus'], 'Água': ['Water', 'Agua', 'Acqua', 'Eau'], 'Leite': ['Milk', 'Leche', 'Latte', 'Lait'],
    'Banana': ['Banana', 'Plátano', 'Banana', 'Banane'], 'Maçã': ['Apple', 'Manzana', 'Mela', 'Pomme'], 'Laranja': ['Orange', 'Naranja', 'Arancia', 'Orange'], 'Mamão': ['Papaya', 'Papaya', 'Papaya', 'Papaye'],
    'Rosa': ['Rosa', 'Rosa', 'Rosa', 'Rosa'],
    'Rosa, você tá liberada do expediente já.': ["Rosa, you're free to go now.", 'Rosa, ya puedes irte, terminó tu turno.', 'Rosa, sei libera, il tuo turno è finito.', "Rosa, tu peux y aller, ton service est fini."],
    'Beleza! Bom trabalho aí, viu?': ['Great! Have a good shift, okay?', '¡Genial! Buen trabajo, ¿eh?', 'Perfetto! Buon lavoro, eh?', "Super ! Bon courage, hein ?"],
    'Seu turno começa às 14h. Chega um pouquinho antes que eu libero o caixa pra você!': ['Your shift starts at 2 PM. Come a little earlier and I will hand you the checkout!', 'Tu turno empieza a las 14h. ¡Llega un poco antes y te dejo la caja!', 'Il tuo turno inizia alle 14. Vieni un po’ prima e ti lascio la cassa!', 'Ton service commence à 14 h. Viens un peu avant et je te laisse la caisse !'],
    'Já tá quase na hora de fechar, hoje não dá mais. Amanhã às 14h, hein!': ["It's almost closing time, not today anymore. Tomorrow at 2 PM, okay!", 'Ya casi cerramos, hoy ya no da. ¡Mañana a las 14h, eh!', 'È quasi ora di chiudere, oggi non si fa più. Domani alle 14, eh!', "C'est presque l'heure de fermer, plus pour aujourd'hui. Demain à 14 h, hein !"],
    'Vou fechar o caixa aqui do fundo. Fico até as 15h!': ["I'm closing out the back register. I'll stay until 3 PM!", 'Voy a cerrar la caja del fondo. ¡Me quedo hasta las 15h!', 'Chiudo la cassa qui in fondo. Resto fino alle 15!', 'Je fais la caisse du fond. Je reste jusqu’à 15 h !'],
    'Tô indo nessa! Volto às 21h50 pra fechar com você.': ["I'm off! I'll be back at 9:50 PM to close with you.", '¡Me voy! Vuelvo a las 21h50 para cerrar contigo.', 'Vado! Torno alle 21:50 per chiudere con te.', 'J’y vais ! Je reviens à 21 h 50 pour fermer avec toi.'],
    'Rosa, pode ir! Eu assumo o caixa.': ['Rosa, you can go! I’ll take over the checkout.', '¡Rosa, puedes irte! Yo me quedo con la caja.', 'Rosa, puoi andare! Prendo io la cassa.', 'Rosa, tu peux y aller ! Je prends la caisse.'],
    'Valeu, Cadu! Até amanhã!': ['Thanks, Cadu! See you tomorrow!', '¡Gracias, Cadu! ¡Hasta mañana!', 'Grazie, Cadu! A domani!', 'Merci, Cadu ! À demain !'],
    // (6.4.0) o seu Raimundo, pai do Cadu (sábado e domingo)
    'Seu Raimundo': ['Mr. Raimundo', 'Don Raimundo', 'Signor Raimundo', 'M. Raimundo'],
    'Falar com o seu Raimundo': ['Talk to Mr. Raimundo', 'Hablar con don Raimundo', 'Parla con il signor Raimundo', 'Parler à M. Raimundo'],
    'Vou fechar o caixa aqui do fundo.': ["I'll close out the back register.", 'Voy a cerrar la caja del fondo.', 'Chiudo la cassa qui in fondo.', 'Je vais fermer la caisse du fond.'],
    'Rosa, pode ir que eu fico no caixa!': ['Rosa, you can go, I’ll take the register!', '¡Rosa, puedes irte, yo me quedo en la caja!', 'Rosa, puoi andare, resto io alla cassa!', 'Rosa, tu peux y aller, je prends la caisse !'],
    'Valeu, seu Raimundo! Bom fim de semana!': ['Thanks, Mr. Raimundo! Have a good weekend!', '¡Gracias, don Raimundo! ¡Buen fin de semana!', 'Grazie, signor Raimundo! Buon fine settimana!', 'Merci, M. Raimundo ! Bon week-end !'],
    'Hora de fechar! Volte sempre!': ['Closing time! Come back anytime!', '¡Hora de cerrar! ¡Vuelve cuando quieras!', 'Si chiude! Torna quando vuoi!', 'On ferme ! Revenez quand vous voulez !'],
    'Opa, tudo bom? Eu sou o Raimundo, o dono do mercado. Seja bem-vindo!': ['Hey, how’s it going? I’m Raimundo, the owner of the market. Welcome!', '¡Hola! ¿Qué tal? Soy Raimundo, el dueño del mercado. ¡Bienvenido!', 'Ehi, tutto bene? Sono Raimundo, il proprietario del mercato. Benvenuto!', 'Salut, ça va ? Je suis Raimundo, le patron de la supérette. Bienvenue !'],
    'Você é amigo do Cadu, né? Ele fala muito de você.': ["You're Cadu's friend, right? He talks about you a lot.", 'Eres amigo de Cadu, ¿no? Habla mucho de ti.', 'Sei amico di Cadu, vero? Parla molto di te.', 'Tu es l’ami de Cadu, non ? Il parle beaucoup de toi.'],
    'Durante a semana quem cuida daqui comigo é o meu filho, o Cadu.': ['During the week my son, Cadu, runs the place with me.', 'Entre semana mi hijo, Cadu, cuida de esto conmigo.', 'Durante la settimana se ne occupa con me mio figlio, Cadu.', 'En semaine, c’est mon fils, Cadu, qui s’en occupe avec moi.'],
    'Sábado e domingo eu fico sozinho. O Cadu vai pescar no Lago do Sapo Cururu, das 6h às 20h. Desde pequeno é assim!': ['On Saturday and Sunday I’m on my own. Cadu goes fishing at Cururu Toad Lake, from 6 AM to 8 PM. He’s been like that since he was little!', 'Sábado y domingo me quedo solo. Cadu se va a pescar al Lago del Sapo Cururu, de 6h a 20h. ¡Desde chico es así!', 'Sabato e domenica sto da solo. Cadu va a pescare al Lago del Rospo Cururu, dalle 6 alle 20. È così da quando era piccolo!', 'Le samedi et le dimanche, je suis seul. Cadu va pêcher au Lac du Crapaud Cururu, de 6 h à 20 h. Il est comme ça depuis tout petit !'],
    'E fim de semana não tem turno, viu? Descansa, que segunda o caixa te espera.': ['And there’s no shift on weekends, okay? Rest up, the register will be waiting on Monday.', 'Y el fin de semana no hay turno, ¿eh? Descansa, que el lunes la caja te espera.', 'E nel fine settimana non c’è turno, eh? Riposati, lunedì la cassa ti aspetta.', 'Et le week-end, pas de service, hein ? Repose-toi, la caisse t’attend lundi.'],
    'O Cadu já deve estar lá no lago. Se quiser pescar, ele sempre tem uma varinha sobrando.': ['Cadu must be at the lake by now. If you want to fish, he always has a spare rod.', 'Cadu ya debe estar en el lago. Si quieres pescar, siempre tiene una caña de sobra.', 'Cadu dev’essere già al lago. Se vuoi pescare, ha sempre una canna in più.', 'Cadu doit déjà être au lac. Si tu veux pêcher, il a toujours une canne en trop.'],
    'O Bené, da casinha da pesca, compra todo peixe que aparece. Diz que conhece cada um daquele lago.': ['Bené, from the fishing shack, buys every fish that turns up. He says he knows every one in that lake.', 'Bené, el de la casita de pesca, compra todo pez que aparece. Dice que conoce cada uno de ese lago.', 'Bené, della casetta della pesca, compra ogni pesce che capita. Dice di conoscere ognuno di quel lago.', 'Bené, de la cabane de pêche, achète tous les poissons qu’on lui apporte. Il dit connaître chacun de ce lac.'],
    'Quando o Cadu era pequeno, vendia minhoca aqui na porta pra comprar anzol. Acredita?': ['When Cadu was little, he sold worms right here at the door to buy hooks. Can you believe it?', 'Cuando Cadu era chico, vendía lombrices aquí en la puerta para comprar anzuelos. ¿Puedes creerlo?', 'Quando Cadu era piccolo, vendeva lombrichi qui davanti per comprarsi gli ami. Ci credi?', 'Quand Cadu était petit, il vendait des vers ici devant la porte pour s’acheter des hameçons. Tu le crois ?'],
    'Quarenta anos de mercado e ainda me perco no estoque, haha.': ['Forty years running this market and I still get lost in the stockroom, haha.', 'Cuarenta años de mercado y todavía me pierdo en el almacén, jaja.', 'Quarant’anni di mercato e mi perdo ancora in magazzino, haha.', 'Quarante ans de supérette et je me perds encore dans la réserve, haha.'],
    'Dizem que tem um pirarucu enorme no Lago do Sapo Cururu. Eu nunca vi, mas o Bené jura que sim.': ['They say there’s a huge arapaima in Cururu Toad Lake. I’ve never seen it, but Bené swears it’s there.', 'Dicen que hay un paiche enorme en el Lago del Sapo Cururu. Yo nunca lo vi, pero Bené jura que sí.', 'Dicono che nel Lago del Rospo Cururu ci sia un arapaima enorme. Io non l’ho mai visto, ma Bené giura di sì.', 'On dit qu’il y a un énorme arapaïma dans le Lac du Crapaud Cururu. Je ne l’ai jamais vu, mais Bené le jure.'],
    'E segunda tem turno, hein! Hoje é dia de descansar.': ['And there’s a shift on Monday, okay? Today is for resting.', '¡Y el lunes hay turno, eh! Hoy es día de descansar.', 'E lunedì c’è il turno, eh! Oggi si riposa.', 'Et lundi, il y a le service, hein ! Aujourd’hui, on se repose.'],
    'Cheguei! Às 22h eu fecho com você.': ["I'm here! At 10 PM I'll close with you.", '¡Llegué! A las 22h cierro contigo.', 'Sono arrivato! Alle 22 chiudo con te.', 'Me voilà ! À 22 h je ferme avec toi.'],
    'Deu 22h! Pode ir, que eu fecho aqui.': ["It's 10 PM! You can go, I'll close up.", '¡Son las 22h! Puedes irte, yo cierro.', 'Sono le 22! Puoi andare, chiudo io.', 'Il est 22 h ! Tu peux y aller, je ferme.'],
    'Pode deixar que eu atendo esses últimos e fecho o caixa. Não se preocupa, pode ir!': ["Leave it, I'll serve these last ones and close the register. Don't worry, you can go!", 'Deja, yo atiendo a estos últimos y cierro la caja. ¡No te preocupes, puedes irte!', 'Lascia, servo io questi ultimi e chiudo la cassa. Non preoccuparti, puoi andare!', 'Laisse, je sers les derniers et je ferme la caisse. Ne t’en fais pas, tu peux y aller !'],
    'Faltou produto na prateleira {0} vez(es): {1} fakes de desconto.': ['Shelves were out of stock {0} time(s): {1} fakes deducted.', 'Faltó producto en la estantería {0} vez(ces): {1} fakes de descuento.', 'Mancava merce sullo scaffale {0} volta/e: {1} fakes di trattenuta.', 'Rayon vide {0} fois : {1} fakes retenus.'],
    'Faltou {0} na prateleira! (−{1} fakes)': ['{0} was out of stock! (−{1} fakes)', '¡Faltó {0} en la estantería! (−{1} fakes)', 'Mancava {0} sullo scaffale! (−{1} fakes)', 'Plus de {0} en rayon ! (−{1} fakes)'],
    'Faltas: {0}': ['Out of stock: {0}', 'Faltas: {0}', 'Mancanze: {0}', 'Ruptures : {0}'],
    'Em dinheiro (arredondado): {0}': ['In cash (rounded): {0}', 'En efectivo (redondeado): {0}', 'In contanti (arrotondato): {0}', 'En espèces (arrondi) : {0}'],
    'Notas': ['Bills', 'Billetes', 'Banconote', 'Billets'], 'Moedas': ['Coins', 'Monedas', 'Monete', 'Pièces'],
    'Gaveta (toque nas notas e moedas)': ['Drawer (tap the bills and coins)', 'Cajón (toca billetes y monedas)', 'Cassetto (tocca banconote e monete)', 'Tiroir (touche les billets et les pièces)'],
    'Digite o valor com os centavos e aperte OK.': ['Type the amount with the cents and press OK.', 'Escribe el valor con los centavos y pulsa OK.', "Digita l'importo con i centesimi e premi OK.", 'Tape le montant avec les centimes et appuie sur OK.'],
    'Mercado fechado. Abre às 8h.': ['Market closed. Opens at 8 AM.', 'Mercado cerrado. Abre a las 8h.', 'Mercato chiuso. Apre alle 8.', 'Supérette fermée. Ouvre à 8 h.'],
    'Começar o turno': ['Start the shift', 'Empezar el turno', 'Inizia il turno', 'Commencer le service'],
    'Um cliente cansou de esperar e foi embora irritado! (−{0} fakes)': ['A customer got tired of waiting and left angry! (−{0} fakes)', '¡Un cliente se cansó de esperar y se fue enojado! (−{0} fakes)', 'Un cliente si è stancato di aspettare ed è andato via arrabbiato! (−{0} fakes)', 'Un client en a eu marre d’attendre et est parti fâché ! (−{0} fakes)'],
    'Irritados: {0}': ['Angry: {0}', 'Enojados: {0}', 'Arrabbiati: {0}', 'Fâchés : {0}'],
    '{0} cliente(s) cansaram de esperar e foram embora: {1} fakes de desconto.': ['{0} customer(s) got tired of waiting and left: {1} fakes deducted.', '{0} cliente(s) se cansaron de esperar y se fueron: {1} fakes de descuento.', '{0} cliente/i si sono stancati di aspettare e se ne sono andati: {1} fakes di trattenuta.', '{0} client(s) en ont eu marre d’attendre et sont partis : {1} fakes retenus.'],
    'Abacaxi': ['Pineapple', 'Piña', 'Ananas', 'Ananas'], 'Melancia': ['Watermelon', 'Sandía', 'Anguria', 'Pastèque'],
  };
  for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  // (7.6.0) os textos novos (en, es, it, fr)
  const TRAD_760 = {
    "Acelerar até as 22h? Acelerando, você recebe só um valor fixo de {0} fakes pelo dia.": ["Skip to 10 PM? If you speed up, you only get a fixed {0} fakes for the day.", "¿Acelerar hasta las 22h? Si aceleras, solo recibes un valor fijo de {0} fakes por el día.", "Accelerare fino alle 22? Accelerando, ricevi solo un importo fisso di {0} fakes per la giornata.", "Accélérer jusqu’à 22 h ? En accélérant, tu ne touches qu’un montant fixe de {0} fakes pour la journée."],
    "Turno acelerado! Aí fica o valor fixo: {0} fakes.": ["Shift sped up! Then it’s the fixed amount: {0} fakes.", "¡Turno acelerado! Entonces queda el valor fijo: {0} fakes.", "Turno accelerato! Allora resta l’importo fisso: {0} fakes.", "Service accéléré ! Alors c’est le montant fixe : {0} fakes."],
  };
  if (typeof I18N !== 'undefined') for (const k of Object.keys(TRAD_760)) if (!I18N[k]) I18N[k] = TRAD_760[k];

  // ------------------------------------------------------------------ regras (fáceis de ajustar)
  const H_ABRE = 8, H_TURNO = 14, H_CHEIO_ATE = 14.5, H_FECHA = 22, H_ULTIMO_CLIENTE = 21;   // mercado 8h–22h · turno do jogador 14h–22h
  const H_CADU_CHEGA = 7.75, H_ROSA_CHEGA = 7 + 50 / 60, H_CADU_CAIXA2 = 13 + 40 / 60, H_CADU_SAI = 15, H_CADU_VOLTA = 21 + 50 / 60;   // às 13h40 ele já vai para o caixa
  const H_PARA_ENTRAR = 12, H_TODOS_FORA = 13 + 50 / 60, H_VOLTA_PASSEIO = 15, H_FIM_PASSEIO = 21, H_CADU_FICA = 23;   // troca de turno sem ninguém
  const PACIENCIA = 90, PACIENCIA_AVISO = 60, IRRITADO = PAGA_EMPREGO.mercado.irritado;          // segundos na fila · −5 fakes por cliente que vai embora irritado
  const PAGA = PAGA_EMPREGO.mercado.base, AUMENTO = 15, DESCONTO = PAGA_EMPREGO.mercado.troco, FALTA = PAGA_EMPREGO.mercado.falta;     // salário fixo · aumento do Cadu · troco errado · produto em falta
  const EST_MAX = 14, REPOR_EM = 5;                          // unidades por seção · abaixo disso o jogo pede para repor
  const SECOES = ['higiene', 'comida', 'bebida', 'fruta'];
  const NOME_SEC = { higiene: 'Higiênico', comida: 'Comida', bebida: 'Bebida', fruta: 'Fruta' };
  const ONDE_SEC = { higiene: 'na gôndola de higiênicos', comida: 'na gôndola de comida', bebida: 'no freezer de bebidas', fruta: 'na ilha de frutas' };
  const COR_SEC = { higiene: '#3a64b8', comida: '#e8742a', bebida: '#3fb7b0', fruta: '#6cae3e' };
  // ------------------------------------------------------------------ PIXEL ART DOS PRODUTOS — 24 x 24, no capricho (como os cafés)
  //   Os nomes são PIADAS, sem usar marca de verdade (ex.: Guaraná Deserto, Repelente Carapanã Nunca Mais, Café Martelo).
  //   Cada produto: [nome, preço em CENTAVOS, forma, cores]. cores = { a: principal, b: rótulo / 2ª cor, c: detalhe (tampa, folha...),
  //   t: cor das letras do rótulo, l: 1 a 3 letras da "marca", i: ícone do rótulo (FIGURAS), ic: cor do ícone }.
  //   As formas têm luz vindo do alto à esquerda (brilho à esquerda, sombra à direita), volume de cilindro/esfera e contorno escuro
  //   automático (contornar). Letras: fonte 3 x 5 (FONTE). Tudo é desenhado uma vez e guardado (canvasProduto).
  const N = 24, ESCURO = '#2a1206';
  const clarear = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r + (255 - r) * k); g = Math.round(g + (255 - g) * k); b = Math.round(b + (255 - b) * k); return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); };
  const escurecer = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(v * (1 - k)); return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1); };
  function grade() {
    return {
      px: new Array(N * N).fill(null),
      p(x, y, cor) { x |= 0; y |= 0; if (x >= 0 && x < N && y >= 0 && y < N && cor) this.px[y * N + x] = cor; },
      r(x, y, w, h, cor) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.p(i, j, cor); },
      tem(x, y) { return x >= 0 && x < N && y >= 0 && y < N && !!this.px[y * N + x]; },
      // cilindro em pé: brilho nas 1–2 colunas da esquerda, sombra nas da direita
      cil(x, y, w, h, cor) { for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; this.r(x + i, y, 1, h, u < 0.16 ? clarear(cor, 0.45) : u < 0.3 ? clarear(cor, 0.18) : u > 0.82 ? escurecer(cor, 0.32) : u > 0.68 ? escurecer(cor, 0.14) : cor); } },
      // esfera/elipse com luz no alto à esquerda (3 tons + brilhinho)
      bola(cx, cy, rx, ry, cor, so) {
        for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
          const dx = (i + 0.5 - cx) / rx, dy = (j + 0.5 - cy) / ry, d = dx * dx + dy * dy; if (d > 1) continue;
          if (so && !so(i, j)) continue;
          const luz = -dx * 0.6 - dy * 0.7 + (1 - d) * 0.5;
          this.p(i, j, luz > 0.75 ? clarear(cor, 0.55) : luz > 0.35 ? clarear(cor, 0.2) : luz < -0.45 ? escurecer(cor, 0.35) : luz < -0.1 ? escurecer(cor, 0.15) : cor);
        }
      },
      texto(txt, x, y, cor) { let cx = x; for (const ch of String(txt).toUpperCase()) { const f = FONTE[ch]; if (f) f.forEach((lin, j) => { for (let i = 0; i < 3; i++) if (lin[i] === '1') this.p(cx + i, y + j, cor); }); cx += 4; } },
      figura(nome, x, y, cor) { const f = FIGURAS[nome]; if (f) f.forEach((lin, j) => { for (let i = 0; i < lin.length; i++) if (lin[i] !== '.') this.p(x + i, y + j, lin[i] === 'o' ? cor : lin[i] === 'w' ? '#ffffff' : lin[i] === 'k' ? ESCURO : cor); }); },
    };
  }
  const FONTE = {
    A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'],
    E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'],
    I: ['111', '010', '010', '010', '111'], J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
    M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
    Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
    U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], X: ['101', '101', '010', '101', '101'], Y: ['101', '101', '010', '010', '010'],
    Z: ['111', '001', '010', '100', '111'], 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'],
    5: ['111', '100', '110', '001', '110'], '+': ['000', '010', '111', '010', '000'], '!': ['010', '010', '010', '000', '010'],
  };
  const FIGURAS = {                    // ícones 5 x 5 para o rótulo ('o' = cor do ícone, 'w' = branco, 'k' = contorno)
    folha: ['..oo.', '.ooo.', 'oooo.', '.oo..', 'o....'], gota: ['..o..', '.ooo.', 'ooooo', 'ooooo', '.ooo.'], estrela: ['..o..', 'ooooo', '.ooo.', '.o.o.', 'o...o'],
    coracao: ['oo.oo', 'ooooo', 'ooooo', '.ooo.', '..o..'], sol: ['o.o.o', '.ooo.', 'ooooo', '.ooo.', 'o.o.o'], boi: ['o...o', 'oooo.', '.ooo.', '.ooo.', '..o..'],
    peixe: ['.....', 'o.oo.', 'oooow', 'o.oo.', '.....'], raio: ['..oo.', '.oo..', 'oooo.', '..oo.', '.oo..'], flor: ['.o.o.', 'ooooo', '.owo.', 'ooooo', '.o.o.'],
    dente: ['ooooo', 'ooooo', 'ooooo', 'o.o.o', 'o...o'], bolha: ['.oo..', 'o..o.', 'o..o.', '.oo.o', '...o.'], grao: ['.oo..', 'oooo.', 'oooo.', '.ooo.', '..o..'],
    onda: ['.....', 'oo..o', '..oo.', 'oo..o', '..oo.'], vaca: ['ow.wo', 'ooooo', 'okoko', 'ooooo', '.ooo.'], casa: ['..o..', '.ooo.', 'ooooo', 'o.o.o', 'o.ooo'],
    bebe: ['.ooo.', 'owowo', 'ooooo', 'o.o.o', '.ooo.'], chama: ['..o..', '.oo..', '.ooo.', 'ooooo', '.ooo.'], cruz: ['.o.', 'ooo', '.o.'],
  };
  // o rótulo: faixa com sombra de cilindro, as letras da marca e o ícone
  function rotulo(G, x, y, w, h, c, slot) {
    G.cil(x, y, w, h, c.b);
    G.r(x, y, w, 1, escurecer(c.b, 0.25)); G.r(x, y + h - 1, w, 1, escurecer(c.b, 0.25));
    marcar(G, x, y, w, h, c, slot);
  }
  // as letras e o ícone da marca, centralizados, SEM passar da largura do rótulo: se não couber tudo, fica só a marca (até 3 letras)
  //   ordem: ícone + marca inteira no rótulo → marca no rótulo e o ícone no "slot" da forma (outro lugar da embalagem) →
  //   ícone + marca encurtada (2 letras) → só a marca encurtada
  function marcar(G, x, y, w, h, c, slot) {
    const livre = w - 2, larg = (n) => (n ? n * 4 - 1 : 0), cabe = (n, ic) => larg(n) + (ic ? (n ? 6 : 5) : 0) <= livre;
    let letras = c.l || '', ico = !!c.i;
    if (ico && !cabe(letras.length, true)) {
      if (slot) { G.figura(c.i, slot[0], slot[1], c.ic || c.t || '#ffffff'); ico = false; }
      else if (letras.length > 2 && cabe(2, true)) letras = letras.slice(0, 2);
      else ico = false;
    }
    while (letras.length && larg(letras.length) > livre) letras = letras.slice(0, -1);
    if (!letras && c.i && livre >= 5) ico = true;
    const total = larg(letras.length) + (ico ? (letras ? 6 : 5) : 0);
    let cx = x + Math.floor((w - total) / 2); const cy = y + Math.max(1, Math.floor((h - 5) / 2));
    if (ico) { G.figura(c.i, cx, cy, c.ic || c.t || '#ffffff'); cx += letras ? 6 : 5; }
    if (letras) G.texto(letras, cx, cy, c.t || '#ffffff');
  }
  const FORMAS = {
    garrafa(G, c) {                                   // garrafa de vidro/plástico com tampinha de rosca
      G.cil(9, 0, 6, 2, c.c); G.r(9, 1, 6, 1, escurecer(c.c, 0.25)); for (let i = 9; i < 15; i += 2) G.p(i, 0, clarear(c.c, 0.3));
      G.cil(10, 2, 4, 3, c.a); G.cil(9, 5, 6, 1, c.a); G.cil(8, 6, 8, 1, c.a); G.cil(7, 7, 10, 16, c.a);
      G.r(8, 23, 8, 1, escurecer(c.a, 0.4));
      rotulo(G, 7, 13, 10, 7, c, [10, 7]);
      G.r(8, 8, 1, 2, '#ffffff'); G.r(8, 21, 1, 1, clarear(c.a, 0.6));
    },
    pet(G, c) {                                       // garrafa PET de 2 litros (refri)
      G.cil(10, 0, 4, 2, c.c); G.cil(10, 2, 4, 2, clarear(c.a, 0.2)); G.cil(9, 4, 6, 1, c.a); G.cil(7, 5, 10, 2, c.a); G.cil(6, 7, 12, 14, c.a);
      for (const x of [7, 10, 13, 16]) G.r(x, 21, 2, 2, escurecer(c.a, 0.2)); G.r(6, 21, 1, 1, escurecer(c.a, 0.2));
      rotulo(G, 6, 12, 12, 7, c, [10, 6]);
      G.r(7, 7, 1, 3, '#ffffff'); G.r(7, 19, 1, 1, clarear(c.a, 0.5));
    },
    lata(G, c) {                                      // latinha com anel de abrir em cima
      G.r(7, 2, 10, 1, '#9aa0a6'); G.cil(6, 3, 12, 2, '#c9ced4'); G.r(10, 2, 3, 1, '#e8ecef'); G.p(11, 1, '#e8ecef');
      G.cil(6, 5, 12, 16, c.a); G.cil(6, 21, 12, 1, '#c9ced4'); G.r(7, 22, 10, 1, '#9aa0a6');
      rotulo(G, 6, 6, 12, 7, c, [10, 14]);
      G.r(7, 14, 1, 4, clarear(c.a, 0.5));
    },
    caixa(G, c) {                                     // caixa em 3/4: frente, lado escuro e tampa clara
      G.r(3, 3, 15, 2, clarear(c.a, 0.35)); G.r(5, 1, 15, 2, clarear(c.a, 0.45));
      G.r(3, 5, 15, 17, c.a); G.r(18, 3, 2, 17, escurecer(c.a, 0.35)); G.r(18, 1, 2, 2, escurecer(c.a, 0.15)); G.r(20, 1, 1, 19, escurecer(c.a, 0.45));
      G.r(3, 5, 15, 2, c.b); rotulo(G, 3, 8, 15, 7, c, [8, 16]);
      G.r(4, 6, 1, 15, clarear(c.a, 0.3)); G.r(3, 21, 15, 1, escurecer(c.a, 0.3));
    },
    caixinha(G, c) {                                  // caixinha de suco/leite (com canudinho) ou caixa alta de leite
      G.r(14, 0, 1, 5, '#f2f2ee'); G.r(15, 0, 2, 1, '#f2f2ee'); G.p(14, 0, '#e8452f');
      G.r(7, 3, 9, 2, clarear(c.a, 0.35)); G.r(6, 5, 10, 18, c.a); G.r(16, 4, 2, 18, escurecer(c.a, 0.35)); G.r(16, 3, 1, 1, escurecer(c.a, 0.2));
      G.r(6, 5, 10, 2, c.b); rotulo(G, 6, 9, 10, 7, c, [8, 17]);
      G.r(7, 6, 1, 16, clarear(c.a, 0.3)); G.r(6, 22, 10, 1, escurecer(c.a, 0.3));
    },
    pacote(G, c) {                                    // pacote de plástico: serrilha em cima e embaixo, janelinha com o produto
      for (let i = 4; i < 20; i++) { G.p(i, 1, (i % 2) ? escurecer(c.a, 0.2) : null); G.p(i, 22, (i % 2) ? escurecer(c.a, 0.2) : null); }
      G.r(4, 2, 16, 2, escurecer(c.a, 0.12)); G.r(4, 20, 16, 2, escurecer(c.a, 0.12));
      G.cil(3, 4, 18, 16, c.a);
      rotulo(G, 4, 6, 16, 7, c, [14, 14]);
      G.r(5, 14, 8, 5, ESCURO); G.r(6, 15, 6, 3, c.c || '#f4e0b0'); for (let i = 6; i < 12; i += 2) G.p(i, 15, clarear(c.c || '#f4e0b0', 0.5));
      G.r(4, 5, 1, 2, '#ffffff');
    },
    saco(G, c) {                                      // saco de 5 kg (arroz, feijão, farinha): dobra em cima, janela com os grãos
      G.r(5, 1, 14, 2, escurecer(c.a, 0.18)); G.r(4, 3, 16, 1, escurecer(c.a, 0.1));
      G.cil(3, 4, 18, 18, c.a); G.r(4, 22, 16, 1, escurecer(c.a, 0.3));
      rotulo(G, 3, 5, 18, 7, c, [15, 14]);
      G.r(5, 13, 9, 7, ESCURO); G.r(6, 14, 7, 5, c.c);
      for (let j = 14; j < 19; j++) for (let i = 6; i < 13; i++) if ((i * 3 + j * 5) % 4 === 0) G.p(i, j, escurecer(c.c, 0.25)); else if ((i + j * 2) % 7 === 0) G.p(i, j, clarear(c.c, 0.5));
    },
    pote(G, c) {                                      // pote com tampa (margarina, iogurte)
      G.r(5, 5, 14, 1, clarear(c.c, 0.4)); G.cil(4, 6, 16, 3, c.c); G.r(4, 8, 16, 1, escurecer(c.c, 0.3));
      G.cil(5, 9, 14, 12, c.a); G.cil(6, 21, 12, 1, escurecer(c.a, 0.2));
      rotulo(G, 5, 10, 14, 6, c, [10, 16]);
    },
    tubo(G, c) {                                      // creme dental: tubo deitado, tampa à esquerda e a ponta prensada à direita
      G.cil(1, 9, 3, 6, c.c); G.r(1, 10, 3, 1, clarear(c.c, 0.4));
      G.r(4, 8, 15, 8, c.a); G.r(4, 8, 15, 2, clarear(c.a, 0.4)); G.r(4, 14, 15, 2, escurecer(c.a, 0.3));
      G.r(19, 7, 3, 10, escurecer(c.a, 0.15)); for (let j = 7; j < 17; j += 2) G.p(21, j, escurecer(c.a, 0.4));
      G.r(5, 9, 14, 6, c.b); G.r(5, 9, 14, 1, clarear(c.b, 0.3)); marcar(G, 5, 9, 14, 6, c);
    },
    barra(G, c) {                                     // sabonete na embalagem
      G.r(3, 7, 18, 2, clarear(c.a, 0.4)); G.r(2, 9, 20, 9, c.a); G.r(2, 16, 20, 2, escurecer(c.a, 0.25)); G.r(21, 8, 1, 9, escurecer(c.a, 0.35));
      G.r(3, 10, 18, 6, c.b); G.r(3, 10, 18, 1, clarear(c.b, 0.3)); marcar(G, 3, 10, 18, 6, c);
      G.r(3, 9, 2, 1, '#ffffff');
    },
    rolos(G, c) {                                     // fardo de papel higiênico (4 rolos no plástico, faixa da marca)
      for (const [x, y] of [[2, 3], [12, 3], [2, 13], [12, 13]]) { G.bola(x + 5, y + 4.5, 5, 4.6, c.a); G.bola(x + 5, y + 4.5, 1.6, 1.4, c.c); G.p(x + 5, y + 4, escurecer(c.c, 0.4)); }
            G.r(2, 9, 20, 6, c.b); G.r(2, 9, 20, 1, clarear(c.b, 0.3)); marcar(G, 2, 9, 20, 6, c);
    },
    frasco(G, c) {                                    // frasco de xampu/detergente com tampa de bico
      G.cil(10, 0, 4, 2, c.c); G.cil(9, 2, 6, 2, c.c); G.r(9, 3, 6, 1, escurecer(c.c, 0.3));
      G.cil(8, 4, 8, 1, c.a); G.cil(7, 5, 10, 17, c.a); G.r(8, 22, 8, 1, escurecer(c.a, 0.35));
      rotulo(G, 7, 9, 10, 7, c, [10, 17]);
      G.r(8, 6, 1, 2, '#ffffff');
    },
    spray(G, c) {                                     // desodorante/repelente aerossol: tampa, válvula e lata alta
      G.cil(9, 0, 6, 1, escurecer(c.c, 0.1)); G.cil(8, 1, 8, 4, c.c); G.r(14, 2, 2, 1, '#c9ced4');
      G.cil(8, 5, 8, 1, '#c9ced4'); G.cil(8, 6, 8, 16, c.a); G.cil(8, 22, 8, 1, '#9aa0a6');
      rotulo(G, 8, 9, 8, 7, c, [10, 17]);
      G.r(9, 7, 1, 2, '#ffffff');
    },
    bandeja(G, c) {                                   // bandeja de ovos (2 x 3) com tampa aberta
      G.r(2, 3, 20, 5, clarear(c.a, 0.2)); G.r(2, 7, 20, 1, escurecer(c.a, 0.2)); if (c.l) G.texto(c.l, 8, 3, c.t || ESCURO);
      G.r(1, 13, 22, 8, c.a); G.r(1, 20, 22, 1, escurecer(c.a, 0.35));
      for (const x of [4, 11, 18]) for (const y of [11, 16]) G.bola(x, y, 3, 2.6, c.b);
    },
    pao(G, c) {                                       // pão de forma no saquinho (as fatias e o lacre)
      G.r(9, 0, 6, 2, c.c); G.r(11, 2, 2, 2, c.c);
      G.r(4, 4, 16, 18, clarear(c.b, 0.3)); G.r(3, 6, 18, 16, c.b);
      for (let k = 0; k < 4; k++) { G.bola(7 + k * 3.4, 12, 3.2, 4, c.a); }
      G.r(4, 16, 16, 5, clarear(c.a, 0.3)); for (let i = 5; i < 19; i += 3) G.r(i, 16, 1, 5, escurecer(c.a, 0.15));
      rotulo(G, 3, 17, 18, 5, { b: c.c, t: '#ffffff', l: c.l, i: c.i, ic: c.ic });
      G.r(4, 7, 1, 8, '#ffffff');
    },
    maca(G, c) { G.bola(12, 14, 8, 7.5, c.a); G.r(11, 3, 2, 5, '#6a4428'); G.r(13, 4, 4, 2, c.c); G.r(14, 3, 3, 1, clarear(c.c, 0.3)); G.p(12, 7, escurecer(c.a, 0.4)); },
    laranja(G, c) { G.bola(12, 13, 9, 9, c.a); for (let j = 6; j < 21; j += 2) for (let i = 5; i < 20; i += 3) if (G.tem(i, j) && (i + j) % 4 === 0) G.p(i, j, escurecer(c.a, 0.12)); G.r(11, 3, 2, 2, '#6a4428'); G.r(13, 2, 4, 2, c.c); },
    banana(G, c) {                                    // cacho com 3 bananas curvas
      for (let k = 0; k < 3; k++) {
        const oy = k * 3;
        for (let i = 0; i < 18; i++) { const u = i / 17, y = 15 - oy + Math.round(-Math.sin(u * Math.PI) * 4 + u * -3); G.r(3 + i, y, 1, 3, c.a); G.p(3 + i, y, clarear(c.a, 0.4)); G.p(3 + i, y + 2, escurecer(c.a, 0.3)); }
      }
      G.r(19, 3, 3, 4, c.c); G.r(20, 2, 2, 1, escurecer(c.c, 0.3)); G.r(2, 13, 2, 2, '#3a2a12'); G.r(2, 10, 2, 2, '#3a2a12'); G.r(2, 7, 2, 2, '#3a2a12');
      for (const [x, y] of [[8, 14], [13, 9], [10, 6]]) G.p(x, y, '#8a6a1a');
    },
    mamao(G, c) {                                     // um mamão inteiro atrás e a metade cortada na frente
      G.bola(9, 9, 6, 8, c.c); G.bola(9, 9, 5, 7, c.a, (i, j) => j > 7);
      G.bola(15, 15, 7, 7.5, c.a); G.bola(15, 15, 5.2, 5.8, c.b); G.bola(15, 15.5, 2.4, 3.2, '#3a2213');
      for (const [x, y] of [[14, 14], [16, 15], [15, 17], [14, 16]]) G.p(x, y, '#1c1c1f'); G.p(14, 13, '#5a4a3a');
    },
    cupuacu(G, c) {                                   // cupuaçu: oval marrom, casca aveludada
      G.bola(12, 13, 8, 9.5, c.a);
      for (let j = 4; j < 23; j++) for (let i = 4; i < 21; i++) if (G.tem(i, j) && ((i * 7 + j * 13) % 9 === 0)) G.p(i, j, escurecer(c.a, 0.25)); else if (G.tem(i, j) && ((i * 5 + j * 3) % 11 === 0)) G.p(i, j, clarear(c.a, 0.25));
      G.r(11, 1, 2, 3, '#4a3018'); G.r(13, 1, 4, 2, c.c);
    },
    tucuma(G, c) {                                    // tucumã: um cacho de frutinhas laranja
      for (const [x, y] of [[8, 8], [14, 8], [5, 13], [11, 13], [17, 13], [8, 18], [14, 18]]) G.bola(x, y, 3.4, 3.2, c.a);
      for (const [x, y] of [[8, 8], [14, 8], [5, 13], [11, 13], [17, 13], [8, 18], [14, 18]]) G.p(x + 1, y + 1, escurecer(c.a, 0.45));
      G.r(11, 1, 2, 5, '#6a4428'); G.r(13, 2, 4, 2, c.c);
    },
    abacaxi(G, c) {                                   // coroa de folhas e casca em losangos
      for (const [x, h] of [[8, 5], [10, 7], [12, 8], [14, 7], [16, 5]]) { G.r(x, 8 - h + 0, 1, h, c.c); G.r(x + 1, 8 - h + 1, 1, h - 1, escurecer(c.c, 0.25)); }
      G.bola(12, 15.5, 7, 7.5, c.a);
      for (let j = 9; j < 23; j++) for (let i = 5; i < 20; i++) if (G.tem(i, j) && j > 8 && ((i + j) % 4 === 0 || (i - j + 40) % 4 === 0)) G.p(i, j, c.b);
    },
    melancia(G, c) {                                  // uma melancia inteira atrás e uma fatia na frente
      G.bola(8, 9, 7, 6, c.a); for (let i = 2; i < 15; i += 3) G.r(i, 4, 1, 10, escurecer(c.a, 0.3));
      G.bola(8, 9, 7, 6, c.a, (i, j) => (i + j) % 3 !== 0 && false);
      for (let j = 0; j < 10; j++) { const w = 22 - j * 2; const x = 2 + j; G.r(x, 12 + j, w, 1, j === 0 ? c.c : c.b); }
      for (let j = 0; j < 10; j++) { const x = 2 + j, w = 22 - j * 2; G.p(x, 12 + j, c.a); G.p(x + w - 1, 12 + j, c.a); }
      G.r(2, 11, 20, 1, c.a); G.r(3, 12, 18, 1, c.c);
      for (const [x, y] of [[7, 14], [11, 14], [15, 14], [9, 16], [13, 16], [11, 18]]) G.p(x, y, ESCURO);
    },
  };
  function contornar(G) {
    const v = G.px.slice();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (v[j * N + i]) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const x = i + dx, y = j + dy; return x >= 0 && x < N && y >= 0 && y < N && v[y * N + x] && v[y * N + x] !== ESCURO; })) G.px[j * N + i] = ESCURO;
    }
  }
  const PRODUTOS = {          // [nome, preço em centavos, forma, { a, b, c, t, l, i, ic }]
    higiene: [
      ['Sabonete Pomba Branca', 349, 'barra', { a: '#f2f2ee', b: '#3a64b8', c: '#f2c230', t: '#ffffff', l: 'POM', i: 'gota', ic: '#f2c230' }],
      ['Papel Higiênico Granizo', 1290, 'rolos', { a: '#f6f6f2', b: '#3fa0d8', c: '#c9ced4', t: '#ffffff', l: 'GRZ', i: 'estrela', ic: '#ffffff' }],
      ['Creme Dental Sorrisão', 487, 'tubo', { a: '#e8452f', b: '#f2f2ee', c: '#f2f2ee', t: '#e8452f', l: 'SOR', i: 'dente', ic: '#3a64b8' }],
      ['Xampu Algodão', 1179, 'frasco', { a: '#d95fa0', b: '#f6d2e6', c: '#7a4fb0', t: '#7a4fb0', l: 'ALG', i: 'flor', ic: '#f6d2e6' }],
      ['Desodorante Sovaco Feliz', 1399, 'spray', { a: '#2a72d6', b: '#f2f2ee', c: '#1c1c1f', t: '#2a72d6', l: 'SF', i: 'onda', ic: '#f2f2ee' }],
      ['Sabão em Pó Branquíssimo', 1689, 'caixa', { a: '#3a64b8', b: '#e8452f', c: '#f2c230', t: '#ffffff', l: 'BRQ', i: 'bolha', ic: '#ffffff' }],
      ['Detergente Bolhinha', 259, 'frasco', { a: '#f2c230', b: '#2e8a4a', c: '#2e8a4a', t: '#ffffff', l: 'BOL', i: 'folha', ic: '#8fe04a' }],
      ['Esponja Brilha-Brilha', 389, 'pacote', { a: '#c8352b', b: '#f2c230', c: '#a8b0b8', t: '#c8352b', l: 'BB', i: 'estrela', ic: '#c8352b' }],
      ['Fralda Bumbum Sequinho', 3990, 'pacote', { a: '#7ab8d8', b: '#f2f2ee', c: '#f6e6c8', t: '#3a64b8', l: 'BS', i: 'bebe', ic: '#f2a080' }],
      ['Repelente Carapanã Nunca Mais', 1549, 'spray', { a: '#1f7a4d', b: '#f2c230', c: '#1c1c1f', t: '#1f7a4d', l: 'CNM', i: 'folha', ic: '#f2c230' }],
      ['Água Sanitária Cloro Forte', 579, 'garrafa', { a: '#f2f2ee', b: '#3a64b8', c: '#3a64b8', t: '#ffffff', l: 'CF', i: 'gota', ic: '#9ec7dd' }],
      ['Hastes Flexíveis Ouvidinho', 449, 'caixinha', { a: '#f2f2ee', b: '#7ab8d8', c: '#3a64b8', t: '#3a64b8', l: 'OUV', i: 'cruz', ic: '#e8452f' }],
    ],
    comida: [
      ['Arroz Sobrinho Zé', 2490, 'saco', { a: '#f2f2ee', b: '#c8352b', c: '#f4e9c8', t: '#ffffff', l: 'SZ', i: 'grao', ic: '#f2c230' }],
      ['Feijão Caldo Grosso', 899, 'saco', { a: '#f2c230', b: '#5a3418', c: '#4a2410', t: '#f2c230', l: 'CG', i: 'chama', ic: '#e8742a' }],
      ['Macarrão do Seu Beto', 469, 'pacote', { a: '#3a64b8', b: '#f2c230', c: '#f4e0b0', t: '#3a64b8', l: 'BET', i: 'estrela', ic: '#c8352b' }],
      ['Biscoito Carinha', 329, 'pacote', { a: '#6a3b22', b: '#e8452f', c: '#f6e6c8', t: '#ffffff', l: 'CAR', i: 'coracao', ic: '#f2c230' }],
      ['Café Martelo', 1890, 'pacote', { a: '#c8352b', b: '#f2c230', c: '#3a2213', t: '#c8352b', l: 'MAR', i: 'grao', ic: '#5a3418' }],
      ['Lámen Pressinha', 199, 'pacote', { a: '#e8742a', b: '#c8352b', c: '#f2d27a', t: '#f2c230', l: 'PRE', i: 'chama', ic: '#f2c230' }],
      ['Achocolatado Chocomotor', 879, 'lata', { a: '#f2c230', b: '#5a3418', c: '#2e8a4a', t: '#f2c230', l: 'CHM', i: 'raio', ic: '#2e8a4a' }],
      ['Leite em Pó Passarinho', 2199, 'lata', { a: '#f2f2ee', b: '#f2c230', c: '#3a64b8', t: '#3a64b8', l: 'PAS', i: 'casa', ic: '#c8352b' }],
      ["Farinha d'Uarini", 1250, 'saco', { a: '#f2f2ee', b: '#2e8a4a', c: '#e8c85a', t: '#f2c230', l: 'UAR', i: 'sol', ic: '#f2c230' }],
      ['Tucupi da Vovó', 990, 'garrafa', { a: '#f2c230', b: '#f2f2ee', c: '#c8352b', t: '#c8352b', l: 'TUC', i: 'coracao', ic: '#c8352b' }],
      ['Castanha do Amazonas', 1590, 'pacote', { a: '#8a5a2a', b: '#f2e6c8', c: '#c89a5a', t: '#5a3418', l: 'AM', i: 'folha', ic: '#2e8a4a' }],
      ['Bombom Mocinho', 2290, 'caixa', { a: '#f2c230', b: '#c8352b', c: '#6a3b22', t: '#f2c230', l: 'MOC', i: 'coracao', ic: '#f2f2ee' }],
      ['Margarina Cremosinha', 749, 'pote', { a: '#f2e6a8', b: '#2a72d6', c: '#f2c230', t: '#ffffff', l: 'CRE', i: 'sol', ic: '#f2c230' }],
      ['Sardinha Palmeira', 619, 'lata', { a: '#3a64b8', b: '#f2f2ee', c: '#c9ced4', t: '#3a64b8', l: 'PAL', i: 'peixe', ic: '#3a64b8' }],
      ['Goma de Tapioca', 690, 'saco', { a: '#f2f2ee', b: '#4f9a3f', c: '#fbfbf6', t: '#ffffff', l: 'GOM', i: 'folha', ic: '#c8f0a0' }],
      ['Salsicha Gordinha', 1149, 'pacote', { a: '#c8352b', b: '#f2f2ee', c: '#e8946a', t: '#c8352b', l: 'GOR', i: 'estrela', ic: '#3a64b8' }],
      ['Ovos da Granja do Seu Zé', 1499, 'bandeja', { a: '#a8ae88', b: '#f4e2c4', t: '#4a4a2a', l: 'ZE' }],
      ['Pão de Forma Fofinho', 899, 'pao', { a: '#c8803a', b: '#f6f6f2', c: '#3a64b8', l: 'FOF', i: 'grao', ic: '#f2c230' }],
    ],
    bebida: [
      ['Guaraná Floresta', 699, 'pet', { a: '#2e8a4a', b: '#c8352b', c: '#c8352b', t: '#ffffff', l: 'FLO', i: 'folha', ic: '#8fe04a' }],
      ['Refri Pretinho Gelado', 899, 'pet', { a: '#3a1f0e', b: '#c8352b', c: '#c8352b', t: '#ffffff', l: 'PG', i: 'onda', ic: '#ffffff' }],
      ['Guaraná Deserto', 449, 'lata', { a: '#2e8a4a', b: '#f2f2ee', c: '#c8352b', t: '#2e8a4a', l: 'DES', i: 'estrela', ic: '#c8352b' }],
      ['Suco de Cupuaçu Polpinha', 1299, 'caixinha', { a: '#f2e6c8', b: '#8a5a2a', c: '#2e8a4a', t: '#f2e6c8', l: 'CUP', i: 'folha', ic: '#8fe04a' }],
      ['Água Mineral Igarapé', 249, 'garrafa', { a: '#9ec7dd', b: '#2a72d6', c: '#2a72d6', t: '#ffffff', l: 'IGA', i: 'onda', ic: '#bfe6f8' }],
      ['Leite Vaquinha Malhada', 589, 'caixinha', { a: '#f2f2ee', b: '#2a72d6', c: '#c8352b', t: '#ffffff', l: 'VM', i: 'vaca', ic: '#f2f2ee' }],
      ['Choquinho de Caixinha', 329, 'caixinha', { a: '#f2c230', b: '#5a3418', c: '#c8352b', t: '#f2c230', l: 'CHQ', i: 'estrela', ic: '#c8352b' }],
      ['Energético Boi Acordado', 1099, 'lata', { a: '#2a3f66', b: '#c9ced4', c: '#c8352b', t: '#c8352b', l: 'BOI', i: 'boi', ic: '#c8352b' }],
      ['Chá Gatinho Gelado', 599, 'garrafa', { a: '#c8902a', b: '#c8352b', c: '#f2c230', t: '#f2c230', l: 'GAT', i: 'sol', ic: '#f2c230' }],
      ['Suco do Morro', 849, 'caixinha', { a: '#e8742a', b: '#2e8a4a', c: '#f2c230', t: '#f2c230', l: 'DM', i: 'folha', ic: '#8fe04a' }],
      ['Açaí no Litro', 1500, 'garrafa', { a: '#4a1f4a', b: '#7a4fb0', c: '#2e8a4a', t: '#f2f2ee', l: 'ACA', i: 'folha', ic: '#8fe04a' }],
      ['Iogurte Pequenininho', 699, 'pote', { a: '#f6d2e6', b: '#3a64b8', c: '#f2f2ee', t: '#ffffff', l: 'PQ', i: 'coracao', ic: '#f6a0c8' }],
    ],
    fruta: [
      ['Banana-pacovã', 599, 'banana', { a: '#f2c230', c: '#5f8a2a' }],
      ['Maçã', 299, 'maca', { a: '#c8352b', c: '#4f9a3f' }],
      ['Laranja', 189, 'laranja', { a: '#f0a020', c: '#4f9a3f' }],
      ['Mamão', 649, 'mamao', { a: '#f07a3a', b: '#f6a050', c: '#7aa83a' }],
      ['Cupuaçu', 1190, 'cupuacu', { a: '#8a5a2a', c: '#4f9a3f' }],
      ['Tucumã', 899, 'tucuma', { a: '#f07a1a', c: '#4f9a3f' }],
      ['Abacaxi', 799, 'abacaxi', { a: '#e0a020', b: '#a8761a', c: '#4f9a3f' }],
      ['Melancia', 1890, 'melancia', { a: '#2e8a4a', b: '#e8452f', c: '#f6f1e8' }],
    ],
  };
  const imgProd = new Map();
  function canvasProduto(P) {                       // P = [nome, preço, forma, cores] → canvas 24 x 24 (guardado: desenha uma vez só)
    if (imgProd.has(P[0])) return imgProd.get(P[0]);
    const G = grade(); (FORMAS[P[2]] || FORMAS.caixa)(G, P[3]); contornar(G);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
    G.px.forEach((cor, k) => { if (cor) { g.fillStyle = cor; g.fillRect(k % N, (k / N) | 0, 1, 1); } });
    imgProd.set(P[0], cv); return cv;
  }
  function iconeProduto(P, tam) { const src = canvasProduto(P), cv = document.createElement('canvas'); cv.width = cv.height = N; cv.getContext('2d').drawImage(src, 0, 0); cv.style.cssText = 'width:' + tam + 'px;height:' + tam + 'px;image-rendering:pixelated;display:block;flex:0 0 auto;'; return cv; }

  // ------------------------------------------------------------------ DINHEIRO EM CENTAVOS: notas, moedas e cartões em pixel art
  const fmt = (c) => 'F$ ' + (Math.round(c) / 100).toFixed(2).replace('.', ',');
  const NOTAS = [                                            // valor em centavos (as cores das notas do real)
    { v: 200, cor: '#7fa7c9', esc: '#41698c' }, { v: 500, cor: '#b49ad0', esc: '#6e548f' }, { v: 1000, cor: '#d9785a', esc: '#9a4426' },
    { v: 2000, cor: '#f0c24e', esc: '#b07c18' }, { v: 5000, cor: '#d39a5e', esc: '#8a5a2a' }, { v: 10000, cor: '#64b0d8', esc: '#2a6f96' },
  ];
  const MOEDAS = [                                           // 5 e 10 centavos de cobre/dourada, 25 dourada, 50 prateada, 1 bimetálica
    { v: 5, cor: '#c47a3a', esc: '#7a4420', tam: 15 }, { v: 10, cor: '#d4a537', esc: '#8a6a1a', tam: 16 }, { v: 25, cor: '#e0b83a', esc: '#8a6a1a', tam: 18 },
    { v: 50, cor: '#c9ccd1', esc: '#6e737a', tam: 18 }, { v: 100, cor: '#d4a537', esc: '#6e737a', tam: 20, borda: '#c9ccd1' },
  ];
  const GAVETA_NOTAS = [200, 500, 1000, 2000, 5000], GAVETA_MOEDAS = [5, 10, 25, 50, 100];
  const ehMoeda = (v) => v <= 100;
  function desenharNota(v, larg) {
    const N = NOTAS.find((n) => n.v === v), cv = document.createElement('canvas'); cv.width = 48; cv.height = 22; const g = cv.getContext('2d');
    g.fillStyle = N.esc; g.fillRect(0, 0, 48, 22); g.fillStyle = N.cor; g.fillRect(1, 1, 46, 20);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(3, 3, 42, 1); g.fillRect(3, 18, 42, 1);
    g.fillStyle = N.esc; g.fillRect(30, 5, 12, 12); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(32, 7, 8, 8);
    g.fillStyle = N.esc; g.fillRect(34, 9, 4, 4);
    g.fillStyle = '#2a1206'; g.font = 'bold 10px monospace'; g.textBaseline = 'middle'; g.fillText(String(v / 100), 4, 11.5);
    cv.style.cssText = 'width:' + (larg || 72) + 'px;height:auto;image-rendering:pixelated;display:block;';
    return cv;
  }
  function desenharMoeda(v, larg) {
    const M = MOEDAS.find((m) => m.v === v), n = 20, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d');
    const r = M.tam / 2, c = n / 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const d = Math.hypot(i + 0.5 - c, j + 0.5 - c); if (d > r) continue;
      g.fillStyle = d > r - 1.2 ? '#2a1206' : M.borda && d > r - 4 ? M.borda : d > r - 2.4 ? M.esc : M.cor; g.fillRect(i, j, 1, 1);
    }
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(c - r + 3, c - 2, 1, 3); g.fillRect(c - 2, c - r + 3, 3, 1);
    g.fillStyle = '#2a1206'; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v === 100 ? '1' : String(v), c + 0.5, c + 1);
    cv.style.cssText = 'width:' + (larg || 30) + 'px;height:auto;image-rendering:pixelated;display:block;';
    return cv;
  }
  const desenharDinheiro = (v, larg) => (ehMoeda(v) ? desenharMoeda(v, Math.round((larg || 56) * 0.5)) : desenharNota(v, larg));
  const CARTOES = [                                          // 5 cartões de bancos inventados (cor do cartão, faixa, texto) — nada de banco de verdade
    { nome: 'ROXINHO', a: '#7a2fb0', b: '#a85fe0', t: '#f2f2ee' },
    { nome: 'BANCO IGARAPE', a: '#ec7000', b: '#f6a040', t: '#1c2a6e' },
    { nome: 'CAIXA DE SAPATO', a: '#cc092f', b: '#e8455f', t: '#f2f2ee' },
    { nome: 'PEIXE-BOI BANK', a: '#005ca9', b: '#f39200', t: '#f2f2ee' },
    { nome: 'BANCO DA FARINHA', a: '#f8d117', b: '#2a5ab8', t: '#1f3a8a' },
  ];
  function desenharCartao(i, larg) {
    const C = CARTOES[i % CARTOES.length], W = 96, H = 60, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = '#2a1206'; g.fillRect(2, 0, W - 4, H); g.fillRect(0, 2, W, H - 4); g.fillRect(1, 1, W - 2, H - 2);
    g.fillStyle = C.a; g.fillRect(3, 2, W - 6, H - 4); g.fillRect(2, 3, W - 4, H - 6);
    g.fillStyle = C.b; g.fillRect(2, 38, W - 4, 6);                                        // a faixa
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(56 + k * 6, 3, 3, H - 6); }  // listrinhas de brilho
    g.fillStyle = '#e8c55a'; g.fillRect(10, 18, 16, 12); g.fillStyle = '#b8902a'; g.fillRect(10, 23, 16, 1); g.fillRect(17, 18, 1, 12); g.fillRect(14, 18, 1, 5); g.fillRect(21, 25, 1, 5);   // chip
    g.fillStyle = C.t; for (const [k, a] of [[0, 3], [1, 5], [2, 7]]) { g.fillRect(32 + k * 4, 24 - a / 2, 1, a); }   // ))) aproximação
    g.font = 'bold 9px monospace'; g.textBaseline = 'top'; g.fillStyle = C.t; g.fillText(C.nome, 8, 6);
    g.font = '7px monospace'; g.fillText('**** **** **** ' + String(1000 + (i * 1373) % 9000), 8, 48);
    cv.style.cssText = 'width:' + (larg || 96) + 'px;height:auto;image-rendering:pixelated;display:block;';
    return cv;
  }

  // ------------------------------------------------------------------ sons (WebAudio, como os da cafeteria)
  const audio = () => (typeof Som !== 'undefined' && Som.audio && Som.audio.ctx && !Som.mudo ? Som.audio : null);
  let ruido = null;
  function tom(A, f, t, dur, vol, tipo, ate) {
    const c = A.ctx, o = c.createOscillator(), g = c.createGain(); o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur * 0.9);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(A.mestre); o.start(t); o.stop(t + dur + 0.05);
  }
  function chiado(A, t, dur, vol, freq) {
    const c = A.ctx; if (!ruido || ruido.sampleRate !== c.sampleRate) { ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(A.mestre); s.start(t, Math.random() * 0.5, dur + 0.02);
  }
  const com = (fn) => () => { const A = audio(); if (!A) return; try { fn(A, A.ctx.currentTime + 0.01); } catch (e) { /* sem som */ } };
  const SOM = {
    bip: com((A, t) => tom(A, 1850, t, 0.09, 0.06, 'square')),                                           // leitor de código de barras
    nota: com((A, t) => { chiado(A, t, 0.07, 0.1, 3500); chiado(A, t + 0.05, 0.05, 0.06, 5000); }),       // nota de papel
    moeda: com((A, t) => { tom(A, 3100, t, 0.05, 0.03, 'triangle'); tom(A, 4200, t + 0.03, 0.08, 0.025, 'triangle'); }),   // moedinha
    tecla: com((A, t) => tom(A, 1200, t, 0.04, 0.04, 'square')),
    erro: com((A, t) => tom(A, 220, t, 0.25, 0.07, 'square', 110)),
    aprox: com((A, t) => { for (let i = 0; i < 3; i++) tom(A, 2400, t + i * 0.12, 0.05, 0.025, 'sine'); }),   // cartão chegando perto
    aprovado: com((A, t) => { tom(A, 1568, t, 0.12, 0.05, 'square'); tom(A, 2093, t + 0.13, 0.18, 0.05, 'square'); }),
    certo: com((A, t) => { for (const [i, f] of [[0, 660], [1, 880], [2, 1320]]) tom(A, f, t + i * 0.08, 0.14, 0.05, 'triangle'); }),
    caixa: com((A, t) => { chiado(A, t, 0.12, 0.12, 900); tom(A, 140, t + 0.02, 0.15, 0.08, 'sine', 70); }),   // caixa de papelão no chão
    porta: com((A, t) => { tom(A, 1760, t, 0.5, 0.04, 'sine'); tom(A, 1319, t + 0.16, 0.6, 0.04, 'sine'); }),
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ================================================================== o módulo (um por cidade aberta)
  function criar(api) {
    const S = () => api.S();
    const M = { R: null, D: null, cadu: null, rosa: null, pai: null, marcas: {}, esteiraM: [], tex: new Map(), nav: null, avisos: [], tAviso: 0 };

    const dadosM = () => { const d = S().dados; if (!d.mercado) d.mercado = {}; const m = d.mercado; if (!m.estoque) m.estoque = { higiene: EST_MAX, comida: EST_MAX, bebida: EST_MAX, fruta: EST_MAX }; return m; };
    const hora = () => S().dados.hora;
    const aberto = () => { const h = hora(); return h >= H_ABRE && h < H_FECHA; };
    const ehMeuEmprego = () => api.empregoEscolhido() === 'mercado';
    const fimDeSemana = () => !!(api.fimDeSemana && api.fimDeSemana());
    // o jogador trabalha HOJE no caixa? (se não: outro emprego, fim de semana ou 1º dia → o Cadu cobre o 2º turno)
    const jogadorTrabalhaHoje = () => ehMeuEmprego() && !fimDeSemana() && (S().dados.dia || 1) >= 2;
    const rosaLiberadaHoje = () => { const L = dadosM().rosaLib; return !!(L && L.dia === S().dados.dia); };
    // (7.6.18) o rosa.js: a rua dela é de lá; terça e quinta de estágio ela sai até as 16h; depois dos 100 ela é enfermeira e o caixa é da CAIXA NOVA (não conversa)
    const rosaMod = () => { const s = S(); return s && s.rosaMod ? s.rosaMod : null; };
    const rosaCedo = () => { const r = rosaMod(); try { return !!(r && r.saiCedo && r.saiCedo()); } catch (e) { return false; } };
    const rosaSaiu = () => { const r = rosaMod(); try { return !!(r && r.saiuDoMercado && r.saiuDoMercado()); } catch (e) { return false; } };
    const nomeCaixa = () => (rosaSaiu() ? T('Caixa nova') : T('Rosa'));
    const salario = () => PAGA + (dadosM().aumento ? AUMENTO : 0);

    // ---------------------------------------------------------------- as pessoas do mercado (modelos)
    function criarCadu() {
      const s = S(), acha = (lista, n) => Math.max(0, lista.findIndex((x) => x.nome === n));
      const ap = { pele: PELES_FITZ[3].cor, cabelo: CORES_CABELO[1].cor, estilo: acha(ESTILOS_CABELO, 'Franja'), rosto: acha(ROSTOS, 'Padrão'), labio: 2, barba: 0 };
      let m = null, opt = null;
      try { if (s.f2 && s.f2.modeloPessoa) { const r = s.f2.modeloPessoa({ ap, fem: false, roupa: 0, cores: ['#c8352b', '#2a3f66', '#f2f2ee', '#f2f2ee'] }); m = r.m; opt = r.opt; } } catch (e) { console.warn('[Mercado] Cadu:', e); }
      if (!m) { opt = Object.assign({ camisa: '#c8352b', listra: '#c8352b', gola: '#f2f2ee', calcao: '#2a3f66', meia: '#2a3f66', sola: '#e6e6e0', corTexto: '#F2F2EE', numero: '', nome: ' ', fundoNome: 'rgba(0,0,0,0)', manga: 0, meiao: 1, cabecao: 1, escala: 1 }, ap); m = makeAthlete(opt); m.etiqueta.visible = false; m.sombra.visible = false; }
      avental(m, '#1f7a4d'); oculos(m, opt);
      const A = api.atorDe(m, opt, 'parado'); A.vel = 1.5; return A;
    }
    function criarRosa() {
      const gen = rosaSaiu(), s = S(), ap = gen ? Object.assign(gerarAparencia(7466, 'F'), { pele: PELES_FITZ[4].cor }) : Object.assign(gerarAparencia(7310, 'F'), { pele: PELES_FITZ[2].cor });   // (7.6.18) depois dos 100: a caixa nova
      let m = null, opt = null;
      try { if (s.f2 && s.f2.modeloPessoa) { const r = s.f2.modeloPessoa({ ap, fem: true, roupa: 1, cores: ['#f2f2ee', '#1c1c1f', '#c8352b', '#c8352b'] }); m = r.m; opt = r.opt; } } catch (e) { console.warn('[Mercado] Rosa:', e); }
      if (!m) { opt = Object.assign({ camisa: '#f2f2ee', listra: '#c8352b', gola: '#c8352b', calcao: '#1c1c1f', meia: '#1c1c1f', sola: '#e6e6e0', corTexto: '#F2F2EE', numero: '', nome: ' ', fundoNome: 'rgba(0,0,0,0)', manga: 0, meiao: 1, cabecao: 1, escala: 1 }, ap); m = makeAthlete(opt); m.etiqueta.visible = false; m.sombra.visible = false; }
      avental(m, '#1f7a4d');
      const A = api.atorDe(m, opt, 'parado'); A.vel = 1.4; A.generico = gen; return A;
    }
    // (6.4.0) o SEU RAIMUNDO, pai do Cadu e dono do mercado: fica na loja no sábado e no domingo (o Cadu vai pescar no lago).
    //   Grisalho, cavanhaque com bigode, os mesmos óculos do filho, camisa clara e o avental verde.
    function criarPai() {
      const s = S(), acha = (lista, n) => Math.max(0, lista.findIndex((x) => x.nome === n));
      const ap = { pele: PELES_FITZ[3].cor, cabelo: CORES_CABELO[6].cor, estilo: acha(ESTILOS_CABELO, 'Ralo'), rosto: acha(ROSTOS, 'Sério'), labio: 2, barba: acha(ESTILOS_BARBA, 'Cavanhaque com bigode'), corBarba: CORES_CABELO[6].cor };
      let m = null, opt = null;
      try { if (s.f2 && s.f2.modeloPessoa) { const r = s.f2.modeloPessoa({ ap, fem: false, roupa: 6, cores: ['#e8e2d0', '#3a3a3e', '#f2f2ee', '#f2f2ee'] }); m = r.m; opt = r.opt; } } catch (e) { console.warn('[Mercado] seu Raimundo:', e); }
      if (!m) { opt = Object.assign({ camisa: '#e8e2d0', listra: '#e8e2d0', gola: '#f2f2ee', calcao: '#3a3a3e', meia: '#3a3a3e', sola: '#e6e6e0', corTexto: '#F2F2EE', numero: '', nome: ' ', fundoNome: 'rgba(0,0,0,0)', manga: 1, meiao: 1, cabecao: 1, escala: 1 }, ap); m = makeAthlete(opt); m.etiqueta.visible = false; m.sombra.visible = false; }
      avental(m, '#1f7a4d'); oculos(m, opt);
      const A = api.atorDe(m, opt, 'parado'); A.vel = 1.3; return A;
    }
    function avental(m, cor) {                                          // avental verde do mercado + crachá
      const G = new api.Geo(); G.box(0.05, 0.62, 0.46, cor, 0.17, 0.55, 0); G.box(0.04, 0.05, 0.5, '#f2c230', 0.18, 0.86, 0); G.box(0.02, 0.08, 0.14, '#f2f2ee', 0.2, 1.1, -0.1);
      m.corpo.add(G.malha(api.MAT));
    }
    // os mesmos óculos da Fase 1 (fase1.js: oculos), na cabeça de adulto (cabeça tamanho 1)
    function oculos(m, opt) {
      const kc = (opt && opt.cabecao) || 1, Lg = new Lote(), c = 0x111118;
      const xf = 0.258 * kc, yo = 1.36 + 0.245 * kc + 0.035, zo = 0.0975 * kc, gw = 0.17 * kc, gh = 0.15 * kc, e = 0.03 * kc, d = 0.04 * kc;
      for (const sz of [-1, 1]) {
        const zc = sz * zo;
        Lg.caixa(d, e, gw, c, xf, yo + gh / 2 - e / 2, zc); Lg.caixa(d, e, gw, c, xf, yo - gh / 2 + e / 2, zc);
        Lg.caixa(d, gh, e, c, xf, yo, zc - gw / 2 + e / 2); Lg.caixa(d, gh, e, c, xf, yo, zc + gw / 2 - e / 2);
        Lg.caixa(0.03 * kc, e, 0.09 * kc, c, 0.25 * kc, yo + 0.04 * kc, sz * 0.215 * kc);
        Lg.caixa(0.24 * kc, e, e, c, 0.13 * kc, yo + 0.04 * kc, sz * 0.256 * kc);
      }
      Lg.caixa(d, e, 0.06 * kc, c, xf, yo + 0.03 * kc, 0);
      m.corpo.add(Lg.malha(MAT_CORES));
    }
    // VASSOURA COM AS DUAS MÃOS: presa no corpo, passando pela mão direita (em cima, perto do peito) e pela esquerda (mais
    //   embaixo e na frente); a ponta encosta no chão uns 85 cm na frente dele. Varre para a FRENTE e para TRÁS (a escova fica
    //   atravessada, de lado a lado), como gente de verdade — antes ela deslizava de lado, no comprimento da escova.
    const VASS_ANG = 0.48, VASS_TOPO = { x: 0.3, y: 1.05, z: 0.04 };   // cabo a ~27° da vertical, a mão direita no topo
    function vassoura(A) {
      if (A.vassoura) return A.vassoura;
      const g = new THREE.Group(), cabo = new THREE.Group(), G = new api.Geo(), H = new api.Geo(), L = VASS_TOPO.y / Math.cos(VASS_ANG);
      G.box(0.045, L + 0.12, 0.045, '#8a5a2a', 0, -L, 0); cabo.add(G.malha(api.MAT)); cabo.rotation.z = VASS_ANG; g.add(cabo);
      const esc = new THREE.Group(); H.box(0.13, 0.08, 0.46, '#c8352b', 0, 0.06, 0); H.box(0.15, 0.07, 0.48, '#f2c230', 0, 0, 0); for (let k = -3; k <= 3; k++) H.box(0.02, 0.05, 0.02, '#d8a020', 0.07, 0, k * 0.065);
      esc.add(H.malha(api.MAT)); esc.position.set(L * Math.sin(VASS_ANG), -VASS_TOPO.y, 0); g.add(esc);
      g.position.set(VASS_TOPO.x, VASS_TOPO.y, VASS_TOPO.z); A.m.corpo.add(g); A.vassoura = g; g.visible = false; return g;
    }

    // ---------------------------------------------------------------- Cadu e Rosa na RUA (de casa até o mercado e de volta)
    // (7.6.19) com o cadu.js a rua dele é de lá (a rotina nova); aqui fica só o que ele faz lá dentro (noMercado diz quando ele está)
    const caduMod = () => { const s = S(); return s && s.caduMod ? s.caduMod : null; };
    function viagensCadu() {
      if (caduMod()) return [];
      if (fimDeSemana()) return [];                                     // (6.4.0) sábado e domingo ele vai pescar (o pesca.js leva ele até o lago)
      if (!jogadorTrabalhaHoje()) return [{ ida: true, chega: H_CADU_CHEGA }, { ida: false, sai: H_CADU_FICA }];
      return [{ ida: true, chega: H_CADU_CHEGA }, { ida: false, sai: H_CADU_SAI }, { ida: true, chega: H_CADU_VOLTA }, { ida: false, sai: H_CADU_FICA }];
    }
    function saidaRosa() { if (!jogadorTrabalhaHoje()) return H_CADU_SAI; const L = dadosM().rosaLib; return L && L.dia === S().dados.dia ? L.h : rosaCedo() ? 16 : H_FECHA; }   // (7.6.18) dia de estágio: no máximo 16h
    function viagensRosa() { if (rosaMod()) return []; return [{ ida: true, chega: H_ROSA_CHEGA }, { ida: false, sai: saidaRosa() }]; }   // (7.6.18) com o rosa.js a rua dela é de lá (uma Rosa só)
    // (7.6.19) com o cadu.js, nos dias de semana em que o jogador não trabalha aqui o seu Raimundo assume o caixa às 15h (o Cadu vai cuidar da vida dele)
    const paiTarde = () => !!caduMod() && !fimDeSemana() && !jogadorTrabalhaHoje();
    function viagensPai() { return fimDeSemana() ? [{ ida: true, chega: H_CADU_CHEGA }, { ida: false, sai: H_CADU_FICA }] : paiTarde() ? [{ ida: true, chega: H_CADU_SAI - 0.08 }, { ida: false, sai: H_CADU_FICA }] : []; }   // (6.4.0) mora com o Cadu
    function montarRua() {
      api.criarRuaAgendada(criarCadu(), 'cadu', 'supermercado', viagensCadu, 1.6);
      api.criarRuaAgendada(criarRosa(), 'rosa', 'supermercado', viagensRosa, 1.5);
      api.criarRuaAgendada(criarPai(), 'cadu', 'supermercado', viagensPai, 1.4);   // (6.4.0) o seu Raimundo (sábado e domingo)
    }

    // ---------------------------------------------------------------- dentro da loja: onde cada um deve estar a cada hora
    //   cada estado: { id, x, z, yaw, pose } | { id: 'limpa' } (anda entre os pontos de limpeza) | null (não está na loja)
    function estadoCadu(h) {
      const D = M.D; if (!D) return null;
      if (fimDeSemana()) return null;                                   // (6.4.0) sábado e domingo: está pescando no lago
      { const cm = caduMod(); if (cm && cm.noMercado && !cm.noMercado()) return null; }   // (7.6.19) a agenda do cadu.js: fora do mercado (casa, jogo, praça...)
      if (h < H_CADU_CHEGA) return null;
      if (h < H_CADU_CAIXA2) return { id: 'limpa' };
      if (h < H_CADU_SAI) return { id: 'caixa2', x: D.cadu.x, z: D.cadu.z, yaw: D.cadu.yaw, pose: 'conta' };
      if (!jogadorTrabalhaHoje()) return h < H_CADU_FICA && !caduMod() ? { id: 'caixa1', x: D.caixaNPC.x, z: D.caixaNPC.z, yaw: D.caixaNPC.yaw, pose: 'caixa' } : null;   // (7.6.19) com o cadu.js quem fica é o pai
      if (h < H_CADU_VOLTA) return null;
      return h < H_CADU_FICA ? { id: 'libera', x: D.caixa.jog.x + 0.95, z: D.caixa.jog.z + 0.55, yaw: Math.PI * 0.8, pose: null } : null;
    }
    // (6.4.0) o seu Raimundo no fim de semana: o mesmo dia do Cadu quando o jogador não trabalha (limpa, fecha o 2º caixa, libera a Rosa às 15h)
    function estadoPai(h) {
      const D = M.D; if (D && paiTarde()) return h >= H_CADU_SAI && h < H_CADU_FICA ? { id: 'caixa1', x: D.caixaNPC.x, z: D.caixaNPC.z, yaw: D.caixaNPC.yaw, pose: 'caixa' } : null;   // (7.6.19)
      if (!D || !fimDeSemana()) return null;
      if (h < H_CADU_CHEGA) return null;
      if (h < H_CADU_CAIXA2) return { id: 'limpa' };
      if (h < H_CADU_SAI) return { id: 'caixa2', x: D.cadu.x, z: D.cadu.z, yaw: D.cadu.yaw, pose: 'conta' };
      return h < H_CADU_FICA ? { id: 'caixa1', x: D.caixaNPC.x, z: D.caixaNPC.z, yaw: D.caixaNPC.yaw, pose: 'caixa' } : null;
    }
    // (8.0.15) o Cadu ganhou o mercado dele na cidade grande: nos dias de semana o WESLEY (o substituto) faz a manhã que era dele
    //   (limpa e organiza, fecha o 2º caixa até as 15h); de tarde o seu Raimundo assume o caixa (paiTarde), como já era
    const caduSubst = () => !fimDeSemana() && !!(api.parPresenteado && api.parPresenteado('cadu'));
    function estadoSubst(h) {
      const D = M.D; if (!D || !caduSubst() || h < H_CADU_CHEGA) return null;
      if (h < H_CADU_CAIXA2) return { id: 'limpa' };
      return h < H_CADU_SAI ? { id: 'caixa2', x: D.cadu.x, z: D.cadu.z, yaw: D.cadu.yaw, pose: 'conta' } : null;
    }
    function criarSubstM() { const A = api.criarSubst('cadu', 6, ['#e8e2d0', '#2a3f66', '#f2f2ee', '#f2f2ee']); avental(A.m, '#1f7a4d'); A.vel = 1.4; A.tipo = 'parado'; return A; }
    async function falarComSubst() { const A = M.subst; if (!A) return; A.conversando = true; const J = S().jog; A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x); try { await api.falarSubst('cadu'); } finally { if (M.subst) M.subst.conversando = false; } }
    function estadoRosa(h) {
      const D = M.D; if (!D) return null;
      if (h < H_ROSA_CHEGA || h >= saidaRosa()) return null;
      const U = S().turnoMercado; if (U && !U.fim) return null;            // o caixa é do jogador
      return { id: 'caixa1', x: D.caixaNPC.x, z: D.caixaNPC.z, yaw: D.caixaNPC.yaw, pose: 'caixa' };
    }
    const LIMPEZA = [                                                    // onde o Cadu limpa/organiza (pose, para onde olha)
      // arrumando: encostado (0,35 m da prateleira) e de frente para ela
      { x: -6.55, z: -4.5, yaw: Math.PI, pose: 'organiza' }, { x: -6.55, z: -0.8, yaw: Math.PI, pose: 'organiza' },   // gôndola de higiênicos
      { x: -2.55, z: -2.2, yaw: Math.PI, pose: 'organiza' }, { x: -0.45, z: -5.2, yaw: 0, pose: 'organiza' },          // gôndolas de comida
      { x: 2.6, z: -8.38, yaw: Math.PI / 2, pose: 'organiza' }, { x: -4.8, z: -8.38, yaw: Math.PI / 2, pose: 'organiza' },   // freezer de bebidas
      { x: -7.9, z: 4.0, yaw: Math.PI, pose: 'organiza' }, { x: 11.1, z: -5.6, yaw: 0, pose: 'organiza' },                // frutas · estoque
      { x: -5.3, z: -1.0, yaw: Math.PI / 2, pose: 'varre' }, { x: 6.5, z: -3.0, yaw: 0, pose: 'varre' }, { x: 2.4, z: 1.8, yaw: Math.PI, pose: 'varre' }, { x: 0.5, z: 6.0, yaw: Math.PI / 2, pose: 'varre' },
    ];
    // avisos curtos de quem trabalha ("Cadu: ..."), um depois do outro, sem parar o jogo
    function falaRapida(quem, txt) { M.avisos.push(quem + ': ' + txt); if (M.avisos.length === 1 && M.tAviso <= 0) proxAviso(); }
    function proxAviso() { const t = M.avisos[0]; if (!t) { api.aviso(''); return; } api.aviso(t); M.tAviso = 3.4; }
    function tickAvisos(dt) { if (M.tAviso <= 0) return; M.tAviso -= dt; if (M.tAviso <= 0) { M.avisos.shift(); if (M.avisos.length) proxAviso(); else { const s = S(); if (s && s.modo === 'livre') api.aviso(''); } } }

    function colocar(chave, criarFn, nome, voz, e, instantaneo) {
      const s = S(), D = M.D; let A = M[chave];
      if (!A) {
        A = criarFn(); s.npcs.push(A); M[chave] = A; A.estM = null;
        s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[chave] = { A, nome, voz };
        if (instantaneo) { const p = e.id === 'limpa' ? pk(LIMPEZA) : e; const q = pontoLivre(p.x, p.z); A.x = q.x; A.z = q.z; A.yaw = A.yawAlvo = p.yaw || 0; if (e.id === 'limpa') { A.limpa = { p, t: rnd(5, 9) }; A.poseM = p.pose; } else A.poseM = e.pose; A.estM = e.id; }
        else { const en = M.R.entrada; A.x = en.x; A.z = en.z; A.yaw = A.yawAlvo = Math.PI / 2; SOM.porta(); }
      }
      return A;
    }
    function tirar(chave) {
      const s = S(), A = M[chave]; if (!A) return;
      if (s.falantesExtra) delete s.falantesExtra[chave];
      api.descartarPessoa(A); M[chave] = null;
    }
    function tickPessoal(chave, estadoFn, criarFn, nome, voz, dt, instantaneo) {
      const e = estadoFn(hora()); let A = M[chave];
      if (!e) {                                                          // não devia estar aqui: sai pela porta
        if (!A) return;
        if (instantaneo) { tirar(chave); return; }
        if (A.estM !== 'sai') { aoMudar(chave, A.estM, null); A.estM = 'sai'; A.poseM = null; A.limpa = null; const sd = M.R.saida; A.rotaM = caminho(A.x, A.z, sd.x, sd.z); }
        { const sd = M.R.saida; if (andarM(A, dt) || Math.hypot(A.x - sd.x, A.z - sd.z) < 0.9) tirar(chave); }   // chegou na porta (mesmo com alguém parado nela)
        return;
      }
      A = colocar(chave, criarFn, nome, voz, e, instantaneo);
      if (A.conversando) { A.andando = false; return; }                   // parado enquanto conversa com o jogador
      if (A.estM !== e.id) {                                              // mudou de estado: anda até o novo lugar
        const ant = A.estM; A.estM = e.id; A.poseM = null; A.limpa = null;
        if (e.id === 'limpa') { const p = pk(LIMPEZA); A.limpa = { p, t: rnd(6, 10) }; A.rotaM = caminho(A.x, A.z, p.x, p.z); }
        else A.rotaM = caminho(A.x, A.z, e.x, e.z);
        aoMudar(chave, ant, e.id);
      }
      if (A.rotaM && A.rotaM.length) { A.poseM = null; if (andarM(A, dt)) { const p = A.limpa ? A.limpa.p : e; A.yawAlvo = p.yaw || 0; A.poseM = p.pose; } return; }
      if (A.limpa) {                                                     // limpando: de tempos em tempos muda de canto
        A.limpa.t -= dt; A.poseM = A.limpa.p.pose; A.yawAlvo = A.limpa.p.yaw;
        if (A.limpa.t <= 0) { let p = pk(LIMPEZA); if (p === A.limpa.p) p = LIMPEZA[(LIMPEZA.indexOf(p) + 1) % LIMPEZA.length]; A.limpa = { p, t: rnd(6, 10) }; A.poseM = null; A.rotaM = caminho(A.x, A.z, p.x, p.z); }
      } else { A.yawAlvo = e.yaw; A.poseM = e.pose; }
    }
    function aoMudar(chave, de, para) {                                   // o que eles falam quando o horário muda (com o jogador lá dentro)
      if (chave === 'pai') {                                              // (6.4.0)
        if (para === 'caixa2') falaRapida(T('Seu Raimundo'), T('Vou fechar o caixa aqui do fundo.'));
        else if (para === 'caixa1' && (de === 'caixa2' || (de == null && paiTarde()))) { const g = M.rosa && M.rosa.generico; falaRapida(T('Seu Raimundo'), g ? T('Pode ir, menina, que eu fico no caixa!') : T('Rosa, pode ir que eu fico no caixa!')); if (M.rosa) falaRapida(nomeCaixa(), T('Valeu, seu Raimundo! Bom fim de semana!')); }
        return;
      }
      if (chave !== 'cadu') return;
      if (para === 'caixa2') falaRapida(T('Cadu'), T('Vou fechar o caixa aqui do fundo. Fico até as 15h!'));
      else if (para === 'caixa1' && de === 'caixa2') { const g = M.rosa && M.rosa.generico; falaRapida(T('Cadu'), g ? T('Pode ir! Eu assumo o caixa.') : T('Rosa, pode ir! Eu assumo o caixa.')); if (M.rosa) falaRapida(nomeCaixa(), T('Valeu, Cadu! Até amanhã!')); }
      else if (para === 'libera') falaRapida(T('Cadu'), T('Cheguei! Às 22h eu fecho com você.'));
      else if (para === null && de === 'caixa2') falaRapida(T('Cadu'), jogadorTrabalhaHoje() ? T('Tô indo nessa! Volto às 21h50 pra fechar com você.') : T('Tô indo! Meu pai assume o caixa agora.'));
    }
    // poses de trabalho (por cima da pose normal do poseAtor, que já rodou neste quadro)
    function posesTrabalho() {
      const s = S();
      for (const A of [M.cadu, M.rosa, M.pai, M.subst]) {
        if (!A) continue;
        const V = A.vassoura; if (V) V.visible = A.poseM === 'varre';
        if (!A.poseM || A.andando) continue;
        const m = A.m, t = s.t || 0;
        if (A.poseM === 'varre') {
          // vai e volta (empurra e puxa) uns 12 cm; as mãos acompanham o cabo
          const w = Math.sin(t * 3.4), dx = w * 0.12, V = vassoura(A); V.visible = true; V.position.x = VASS_TOPO.x + dx;
          m.bracoD.rotation.z = 0.14 + dx * 0.9; m.bracoD.rotation.x = 0.3; usarCotovelo(m.bracoD, 0, 1.72);   // mão direita no topo, perto do peito
          m.bracoE.rotation.z = 0.78 + dx * 1.3; m.bracoE.rotation.x = -0.3; usarCotovelo(m.bracoE, 0, 0.05);  // mão esquerda mais embaixo, braço esticado
          m.corpo.rotation.z = 0;
        } else if (A.poseM === 'organiza') {
          const w = Math.sin(t * 2.6), w2 = Math.sin(t * 2.6 + 1.6);       // as mãos vão até a prateleira na frente dele e arrumam
          m.bracoD.rotation.z = 1.25 + w * 0.22; usarCotovelo(m.bracoD, 0, 0.25 + Math.max(0, w2) * 0.35);
          m.bracoE.rotation.z = 1.05 + w2 * 0.18; usarCotovelo(m.bracoE, 0, 0.45);
        } else if (A.poseM === 'conta') {
          const w = Math.sin(t * 5);
          m.bracoD.rotation.z = m.bracoE.rotation.z = 0.95; m.bracoD.rotation.x = -0.15; m.bracoE.rotation.x = 0.15;
          usarCotovelo(m.bracoD, 0, 1.25 + w * 0.12); usarCotovelo(m.bracoE, 0, 1.25 - w * 0.12);
        } else if (A.poseM === 'caixa') {                                   // parada; vendendo, mexe as mãos (passa as compras)
          if (A.atendendo) { const w = Math.sin(t * 9), w2 = Math.sin(t * 9 + 1.7); m.bracoD.rotation.z = 0.95 + w * 0.3; m.bracoE.rotation.z = 0.85 + w2 * 0.25; m.bracoD.rotation.x = -0.1 + w2 * 0.2; usarCotovelo(m.bracoD, 0, 1.0 + w * 0.2); usarCotovelo(m.bracoE, 0, 1.1); }
          else { m.bracoD.rotation.z = m.bracoE.rotation.z = 0.35; usarCotovelo(m.bracoD, 0, 0.55); usarCotovelo(m.bracoE, 0, 0.55); }
        }
      }
    }

    // ---------------------------------------------------------------- NAVEGAÇÃO NA LOJA: grade de 0,35 m e A*
    const CEL = 0.35, RR = 0.33;
    function livreEst(x, z) {                                             // só paredes e móveis (gente fica de fora)
      const L = M.R.lim; if (x < L.x0 || x > L.x1 || z < L.z0 || z > L.z1) return false;
      for (const b of M.R.col) if (x > b.x0 - RR && x < b.x1 + RR && z > b.z0 - RR && z < b.z1 + RR) return false;
      return true;
    }
    function montarNav() {
      const L = M.R.lim, nx = Math.floor((L.x1 - L.x0) / CEL) + 1, nz = Math.floor((L.z1 - L.z0) / CEL) + 1, livre = new Uint8Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) livre[j * nx + i] = livreEst(L.x0 + i * CEL, L.z0 + j * CEL) ? 1 : 0;
      M.nav = { nx, nz, livre, x0: L.x0, z0: L.z0 };
    }
    const cel = (x, z) => { const N = M.nav; return [clampN(Math.round((x - N.x0) / CEL), 0, N.nx - 1), clampN(Math.round((z - N.z0) / CEL), 0, N.nz - 1)]; };
    const cen = (i, j) => ({ x: M.nav.x0 + i * CEL, z: M.nav.z0 + j * CEL });
    function celLivreMaisPerto(i, j) {
      const N = M.nav; if (N.livre[j * N.nx + i]) return [i, j];
      for (let r = 1; r < 12; r++) { let melhor = null, bd = 1e9;
        for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N.nx || b >= N.nz || !N.livre[b * N.nx + a]) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; melhor = [a, b]; } }
        if (melhor) return melhor; }
      return [i, j];
    }
    function pontoLivre(x, z) { if (livreEst(x, z)) return { x, z }; const [i, j] = celLivreMaisPerto(...cel(x, z)); return cen(i, j); }
    function vista(a, b) {                                                // dá para ir em linha reta de a até b?
      const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.12);
      for (let k = 1; k <= n; k++) { const u = k / n; if (!livreEst(a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u)) return false; }
      return true;
    }
    function caminho(x0, z0, x1, z1) {
      if (!M.nav) montarNav();
      const N = M.nav, fim = pontoLivre(x1, z1), [si, sj] = celLivreMaisPerto(...cel(x0, z0)), [ti, tj] = cel(fim.x, fim.z);
      if (vista({ x: x0, z: z0 }, fim)) return [fim];
      const idx = (i, j) => j * N.nx + i, n = N.nx * N.nz, g = new Float32Array(n).fill(1e9), de = new Int32Array(n).fill(-1), fechado = new Uint8Array(n);
      const h = (i, j) => Math.hypot(i - ti, j - tj), aberto = [[h(si, sj), si, sj]]; g[idx(si, sj)] = 0;
      let achou = false;
      while (aberto.length) {
        let mi = 0; for (let k = 1; k < aberto.length; k++) if (aberto[k][0] < aberto[mi][0]) mi = k;
        const [, i, j] = aberto[mi]; aberto[mi] = aberto[aberto.length - 1]; aberto.pop();
        const k0 = idx(i, j); if (fechado[k0]) continue; fechado[k0] = 1;
        if (i === ti && j === tj) { achou = true; break; }
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= N.nx || b >= N.nz) continue;
          const k1 = idx(a, b); if (!N.livre[k1] || fechado[k1]) continue;
          if (di && dj && (!N.livre[idx(i + di, j)] || !N.livre[idx(i, j + dj)])) continue;   // sem cortar quina
          const ng = g[k0] + (di && dj ? 1.414 : 1); if (ng < g[k1]) { g[k1] = ng; de[k1] = k0; aberto.push([ng + h(a, b), a, b]); }
        }
      }
      if (!achou) return [fim];
      const cel2 = []; for (let k = idx(ti, tj); k >= 0; k = de[k]) cel2.push(cen(k % N.nx, Math.floor(k / N.nx)));
      cel2.reverse(); cel2.push(fim);
      // encurta: pula pontos quando dá para ir direto
      const out = []; let a = { x: x0, z: z0 }, k = 0;
      while (k < cel2.length) { let far = k; for (let q = cel2.length - 1; q > k; q--) if (vista(a, cel2[q])) { far = q; break; } out.push(cel2[far]); a = cel2[far]; k = far + 1; }
      return out;
    }
    // anda pela rota (A.rotaM). Gente parada na frente: espera, tenta contornar e, se demorar, passa por ela (nunca pela gôndola).
    function genteNaFrente(A, nx, nz) {
      const s = S();
      for (const B of s.npcs.concat([s.jog])) {
        if (B === A || B.oculto) continue;
        const dn = Math.hypot(nx - B.x, nz - B.z); if (dn < 0.55 && dn < Math.hypot(A.x - B.x, A.z - B.z) - 1e-4) return true;
      }
      return false;
    }
    function andarM(A, dt) {
      const R = A.rotaM; if (!R || !R.length) { A.andando = false; return true; }
      const q = R[0], dx = q.x - A.x, dz = q.z - A.z, d = Math.hypot(dx, dz), v = (A.vel || 1.2) * dt;
      if (d <= Math.max(v, 0.04)) { A.x = q.x; A.z = q.z; R.shift(); A.esperaM = 0; if (!R.length) { A.andando = false; return true; } return false; }
      const tenta = (ux, uz, fantasma) => { const nx = A.x + ux * v, nz = A.z + uz * v; if (!livreEst(nx, nz)) return false; if (!fantasma && genteNaFrente(A, nx, nz)) return false; A.x = nx; A.z = nz; A.yawAlvo = Math.atan2(-uz, ux); return true; };
      const ux = dx / d, uz = dz / d, esp = A.esperaM || 0, paciencia = A === M.cadu || A === M.rosa || A === M.pai || A === M.subst ? 1.2 : 2.6;   // quem trabalha não fica preso atrás do jogador
      let ok = tenta(ux, uz, false);
      if (!ok && esp > 0.7) for (const ang of [0.6, -0.6, 1.1, -1.1]) { const c = Math.cos(ang), s2 = Math.sin(ang); if (tenta(ux * c - uz * s2, ux * s2 + uz * c, false)) { ok = true; break; } }
      if (!ok && esp > paciencia) ok = tenta(ux, uz, true);
      if (!ok && esp > paciencia && !livreEst(A.x + ux * v, A.z + uz * v)) { const fim = R[R.length - 1]; A.rotaM = caminho(A.x, A.z, fim.x, fim.z); A.esperaM = 0; }
      A.andando = ok; A.correndo = false; A.esperaM = ok ? Math.max(0, esp - dt * 2) : esp + dt;
      return false;
    }

    // ---------------------------------------------------------------- entrou / saiu
    function entrou(R) {
      const s = S(); M.R = R; M.D = R.mercado || null; if (!M.D) return;
      s.falantesExtra = s.falantesExtra || {}; M.nav = null; montarNav();
      M.avisos = []; M.tAviso = 0;
      tickPessoal('cadu', estadoCadu, criarCadu, T('Cadu'), 2, 0, true);
      tickPessoal('rosa', estadoRosa, criarRosa, nomeCaixa(), 0, 0, true);
      tickPessoal('pai', estadoPai, criarPai, T('Seu Raimundo'), 3, 0, true);   // (6.4.0)
      tickPessoal('subst', estadoSubst, criarSubstM, api.nomeSubst ? api.nomeSubst('cadu') : '', 3, 0, true);   // (8.0.15)
      M.filaN = []; M.vende = null; M.tPasseio = 3;
      if (api.lojaGente) { if (!s.turnoMercado) for (const e of api.lojaGente('supermercado')) novoPasseio(true, e.ref); }   // (6.6.5) já tem gente comprando: SÓ quem entrou (o registro da cidade)
      else if (entraPasseio()) { const n = 2 + Math.floor(Math.random() * 2); for (let k = 0; k < n; k++) novoPasseio(true); }
      for (const sec of SECOES) mostrarEstoque(sec);
      SOM.porta();
    }
    function saiu() {
      const s = S();
      if (api.lojaRestam) {                                               // (6.6.5) o registro continua a conta de quem ficou comprando
        const L = []; for (const A of s.npcs) if (A.cm && A.reg) L.push({ e: A.reg, resta: A.cm.fase === 'compra' ? 0.12 + (A.cm.secs ? A.cm.secs.length : 0) * 0.1 : A.cm.fase === 'sai' ? 0.02 : 0.1 });
        api.lojaRestam('supermercado', L);
      }
      if (s.turnoMercado && !s.turnoMercado.fim) { s.turnoMercado.fim = true; fecharUI(); }
      limparEsteira(); tirarCaixaDaMao();
      for (const k of Object.keys(M.marcas)) { const mk = M.marcas[k]; if (mk && mk.parent) mk.parent.remove(mk); } M.marcas = {};
      if (s.falantesExtra) { delete s.falantesExtra.cadu; delete s.falantesExtra.rosa; delete s.falantesExtra.pai; }
      if (M.tAviso > 0 || M.avisos.length) api.aviso('');               // o aviso "Cadu: ..." não vai junto para a rua
      for (const A of s.npcs) tirarBalao(A);
      M.R = null; M.D = null; M.cadu = null; M.rosa = null; M.pai = null; M.subst = null; M.nav = null; M.avisos = []; M.tAviso = 0; M.filaN = []; M.vende = null;
    }
    function mostrarEstoque(sec) {
      const R = M.R; if (!R || !R.estoque || !R.estoque[sec]) return;
      const n = Math.ceil(clampN(dadosM().estoque[sec], 0, EST_MAX) / EST_MAX * R.estoque[sec].length);
      R.estoque[sec].forEach((m, i) => { m.visible = i < n; });
    }

    // ---------------------------------------------------------------- interação
    function alvos(v) {
      const s = S(), J = s.jog, U = s.turnoMercado, D = M.D; if (!D) return;
      const C = M.cadu; if (C && C.estM !== 'sai') v.push({ x: C.x, z: C.z, r: 2.6, txt: T('Falar com o Cadu'), fn: falarComCadu, y: 2.5 });   // dá do outro lado do balcão
      const Ro = M.rosa; if (Ro && !Ro.generico && Ro.estM !== 'sai' && !(U && !U.fim)) v.push({ x: Ro.x, z: Ro.z, r: 2.6, txt: T('Falar com a Rosa'), fn: falarComRosa, y: 2.5 });   // do outro lado do caixa
      const Pa = M.pai; if (Pa && Pa.estM !== 'sai') v.push({ x: Pa.x, z: Pa.z, r: 2.6, txt: T('Falar com o seu Raimundo'), fn: falarComPai, y: 2.5 });   // (6.4.0)
      const Sb = M.subst; if (Sb && Sb.estM !== 'sai' && api.rotSubst) v.push({ x: Sb.x, z: Sb.z, r: 2.6, txt: api.rotSubst('cadu'), fn: falarComSubst, y: 2.5 });   // (8.0.15) o Wesley
      if ((!U || U.fim) && podeComecar()) for (const q of [{ x: D.caixa.x, z: D.caixa.z }, { x: D.cadu.x - 0.95, z: D.caixa.z }]) v.push({ x: q.x, z: q.z, r: 2.1, txt: T('Começar o turno'), fn: comecarTurno, y: 2.3, pri: true });
      if (!U || U.fim) return;
      const cx = D.caixa.jog, prim = U.fila[0];
      if (prim && prim.cm.fase === 'esteira') v.push({ x: cx.x, z: cx.z, r: 1.5, txt: J.caixaM ? T('Largue a caixa antes de atender.') : T('Atender cliente'), fn: J.caixaM ? async () => {} : () => atender(prim), y: 2.3, pri: true });
      for (const E of (M.R.mercadoEstoque || [])) {
        if (J.caixaM === E.sec) v.push({ x: E.x, z: E.z, r: 1.3, txt: T('Devolver caixa'), fn: async () => { tirarCaixaDaMao(); SOM.caixa(); }, y: 1.9, pri: true });
        else v.push({ x: E.x, z: E.z, r: 1.3, txt: Tf('Pegar caixa: {0}', T(NOME_SEC[E.sec])), fn: () => pegarCaixa(E.sec), y: 1.9 });
      }
      if (J.caixaM) { const P = D.secoes[J.caixaM]; v.push({ x: P.x, z: P.z, r: 1.6, txt: Tf('Repor: {0}', T(NOME_SEC[J.caixaM])), fn: () => repor(J.caixaM), y: 2.4, pri: true }); }
    }
    async function pegarCaixa(sec) {
      const J = S().jog;
      if (J.caixaM) { api.aviso(T('Você já está com uma caixa. Leve até a seção ou devolva no estoque.')); setTimeout(() => api.aviso(''), 2400); return; }
      if (dadosM().estoque[sec] >= EST_MAX) { api.aviso(T('Essa seção ainda está cheia.')); setTimeout(() => api.aviso(''), 2000); return; }
      SOM.caixa(); darCaixaNaMao(sec);
    }
    async function repor(sec) {
      const s = S(), J = s.jog, P = M.D.secoes[sec];
      J.yawAlvo = Math.atan2(-(P.z - J.z), P.x - J.x);
      await api.esperar(500); SOM.caixa(); await api.esperar(700);
      dadosM().estoque[sec] = EST_MAX; mostrarEstoque(sec); tirarCaixaDaMao(); SOM.certo();
      if (s.turnoMercado) s.turnoMercado.repor.delete(sec); atualizarMarcas();
      api.aviso(T('Seção reabastecida!')); setTimeout(() => api.aviso(''), 1600);
    }
    function darCaixaNaMao(sec) {
      const J = S().jog; tirarCaixaDaMao();
      const G = new api.Geo(); G.box(0.42, 0.34, 0.5, '#c89a64', 0, 0, 0, '#d8b080'); G.box(0.43, 0.06, 0.51, COR_SEC[sec], 0, 0.2, 0);
      const m = G.malha(api.MAT); m.position.set(0.4, 1.1, 0); m.scale.y = 0.85; J.m.corpo.add(m); J.caixaMesh = m; J.caixaM = sec;   // apoiada em cima das duas mãos (ver poseCaixa)
    }
    function tirarCaixaDaMao() { const s = S(); if (!s) return; const J = s.jog; if (J.caixaMesh && J.caixaMesh.parent) J.caixaMesh.parent.remove(J.caixaMesh); J.caixaMesh = null; J.caixaM = null; }
    // a caixa nas DUAS MÃOS, embaixo dela: braços um pouco para a frente e fechados para dentro, cotovelos dobrados, mãos a 0,2 m do
    // meio (sob as bordas da caixa, que fica apoiada nelas). Antes os braços abriam para os lados e a caixa flutuava entre as mãos.
    function poseCaixa(J) {
      if (!J.caixaM) return;
      const m = J.m; m.bracoE.rotation.z = m.bracoD.rotation.z = 0.6; m.bracoE.rotation.x = -0.4; m.bracoD.rotation.x = 0.4;
      usarCotovelo(m.bracoE, 0, 0.85); usarCotovelo(m.bracoD, 0, 0.85);
    }

    // ---- conversa com o Cadu (apresentação na primeira vez, depois a oferta do turno)
    const grosso = (id) => { if (api.grosseria) api.grosseria(id); };   // −5 corações e +arrogância (cidade.js)
    async function falarComCadu() {
      const s = S(), C = M.cadu, J = s.jog;
      if (C) { C.yawAlvo = Math.atan2(-(J.z - C.z), J.x - C.x); C.poseM = null; C.conversando = true; C.andando = false; }
      try { await conversaCadu(); } finally { if (M.cadu) M.cadu.conversando = false; if (M.rosa) M.rosa.conversando = false; }
    }
    // papo do Cadu (para quem não trabalha no mercado): ele pergunta, você responde
    //   "ainda joga bola" só para quem já o conhecia da escola (tirou do armário); quem não, ouve a versão de quem acabou de conhecer.
    //   c: a GROSSERIA (−5 corações com o Cadu e +0,25 em Arrogante e Problemático).
    const PAPOS_CADU = [
      { p: 'E aí, ainda joga bola?', salvou: true, a: ['Sempre que dá!', 'Eu continuo péssimo no gol, haha. Mas adoro assistir.'], b: ['Tô meio parado.', 'Volta! Tem racha no society toda segunda e quarta.'], c: ['E você, ainda é péssimo em tudo?', 'Nossa... tá. Valeu, hein.'] },
      { p: 'E aí, você joga bola?', novo: true, a: ['Sempre que dá!', 'Que massa! Eu sou péssimo no gol, haha. Mas adoro assistir.'], b: ['Tô meio parado.', 'Volta! Tem racha no society toda segunda e quarta.'], c: ['Jogo. Melhor que você, com certeza.', 'Eita... tá bom então, craque.'] },
      { p: 'Sabia que eu guardei os óculos daquela época? De lembrança.', salvou: true, a: ['Sério? Que demais!', 'Sério! Eles me lembram que tem gente boa por aí.'], b: ['Ainda servem?', 'Nem a pau, haha. Mas ficam na gaveta.'], c: ['Guardou aqueles óculos ridículos? Que coisa de nerd.', 'Ah... é. Coisa de nerd. Esquece.'] },
      { p: 'O que você tá achando da cidade?', a: ['Muito boa!', 'Né? Aqui todo mundo se conhece.'], b: ['Diferente...', 'Logo você se acostuma. E qualquer coisa, tô aqui.'], c: ['Um tédio. Igual esse mercado.', 'Poxa... desculpa não ser tão emocionante assim.'] },
      { p: 'Sabe o que eu queria um dia? Um comércio só meu. Não esse do meu pai... um meu.', a: ['Você ia ser um ótimo dono!', 'Você acha? Eu fico vermelho só de ouvir, haha.'], b: ['Dá muito trabalho, hein.', 'Dá. Mas eu já tenho até um caderno de planos.'], c: ['Com essa timidez? Esquece.', 'Valeu pelo apoio... sério.'] },   // (7.6.19) o sonho é DELE, não do pai
      { p: 'Se precisar de alguma coisa do mercado, me chama que eu separo pra você.', a: ['Valeu, Cadu!', 'Tamo junto!'], b: ['Tem desconto pra amigo?', 'Hmm... vou ver com o meu pai, haha.'], c: ['Não preciso de favor seu.', 'Tá... só tava tentando ajudar.'] },
    ];
    for (const [k, v] of Object.entries({
      'Sabe o que eu queria um dia? Um comércio só meu. Não esse do meu pai... um meu.': ['You know what I want someday? A business of my own. Not my dad’s... mine.', '¿Sabes qué querría algún día? Un negocio solo mío. No el de mi papá... uno mío.', 'Sai cosa vorrei un giorno? Un’attività tutta mia. Non quella di mio padre... una mia.', 'Tu sais ce que je voudrais un jour ? Un commerce rien qu’à moi. Pas celui de mon père... le mien.'],
      'Você ia ser um ótimo dono!': ['You’d be a great owner!', '¡Serías un dueño excelente!', 'Saresti un ottimo titolare!', 'Tu serais un super patron !'],
      'Você acha? Eu fico vermelho só de ouvir, haha.': ['You think so? I turn red just hearing it, haha.', '¿Te parece? Me pongo colorado solo de oírlo, jaja.', 'Dici? Divento rosso solo a sentirlo, haha.', 'Tu crois ? Je rougis rien qu’à l’entendre, haha.'],
      'Dá. Mas eu já tenho até um caderno de planos.': ['It is. But I already have a whole notebook of plans.', 'Sí. Pero ya tengo hasta un cuaderno de planes.', 'Sì. Ma ho già pure un quaderno di piani.', 'Oui. Mais j’ai déjà tout un carnet de projets.'],
      'Com essa timidez? Esquece.': ['As shy as you are? Forget it.', '¿Con esa timidez? Olvídalo.', 'Con quella timidezza? Lascia perdere.', 'Avec ta timidité ? Laisse tomber.'],
      'Tô indo! Meu pai assume o caixa agora.': ['I’m heading out! My dad’s taking over the register now.', '¡Me voy! Mi papá se encarga de la caja ahora.', 'Vado! Adesso alla cassa c’è mio padre.', 'J’y vais ! Mon père prend la caisse maintenant.'],
      'Sábado e domingo eu fico sozinho aqui. O Cadu pesca de manhã cedinho no Lago do Sapo Cururu e depois vai cuidar das coisas dele. Desde pequeno é assim!': ['On Saturdays and Sundays I’m here on my own. Cadu fishes early in the morning at Sapo Cururu Lake and then goes off to take care of his own things. He’s been like that since he was little!', 'Sábados y domingos me quedo solo aquí. Cadu pesca tempranito en el Lago del Sapo Cururu y después se va a ocuparse de sus cosas. ¡Desde chico es así!', 'Il sabato e la domenica sto qui da solo. Cadu pesca di buon mattino al Lago del Sapo Cururu e poi va a occuparsi delle sue cose. È così da quando era piccolo!', 'Le samedi et le dimanche, je suis seul ici. Cadu pêche tôt le matin au lac du Sapo Cururu et ensuite il s’occupe de ses affaires. Il est comme ça depuis tout petit !'],
      'Passa aqui sempre que precisar de alguma coisa!': ['Come by whenever you need anything!', '¡Pasa por aquí cuando necesites algo!', 'Passa di qui quando ti serve qualcosa!', 'Passe ici quand tu as besoin de quelque chose !'],
      'E aí, você joga bola?': ['So, do you play football?', 'Y bueno, ¿juegas al fútbol?', 'Allora, giochi a calcio?', 'Alors, tu joues au foot ?'],
      'Que massa! Eu sou péssimo no gol, haha. Mas adoro assistir.': ['Awesome! I’m terrible in goal, haha. But I love watching.', '¡Qué bueno! Soy pésimo en el arco, jaja. Pero me encanta mirar.', 'Forte! In porta sono un disastro, haha. Ma adoro guardare.', 'Trop bien ! Je suis nul dans les buts, haha. Mais j’adore regarder.'],
      'E você, ainda é péssimo em tudo?': ['And you, still terrible at everything?', '¿Y tú, sigues siendo pésimo en todo?', 'E tu, sei ancora un disastro in tutto?', 'Et toi, toujours nul en tout ?'],
      'Nossa... tá. Valeu, hein.': ['Wow... okay. Thanks a lot.', 'Vaya... vale. Gracias, eh.', 'Wow... ok. Grazie tante.', 'Waouh... d’accord. Merci, hein.'],
      'Jogo. Melhor que você, com certeza.': ['I do. Better than you, for sure.', 'Juego. Mejor que tú, seguro.', 'Gioco. Meglio di te, di sicuro.', 'Oui. Mieux que toi, c’est sûr.'],
      'Eita... tá bom então, craque.': ['Whoa... alright then, superstar.', 'Epa... bueno, crack.', 'Wow... va bene allora, campione.', 'Ouh... d’accord, la star.'],
      'Guardou aqueles óculos ridículos? Que coisa de nerd.': ['You kept those ridiculous glasses? What a nerd.', '¿Guardaste esos lentes ridículos? Qué cosa de nerd.', 'Hai tenuto quegli occhiali ridicoli? Roba da secchione.', 'Tu as gardé ces lunettes ridicules ? Quel intello.'],
      'Ah... é. Coisa de nerd. Esquece.': ['Oh... yeah. Nerd stuff. Forget it.', 'Ah... sí. Cosa de nerd. Olvídalo.', 'Ah... già. Roba da secchione. Lascia stare.', 'Ah... ouais. Un truc d’intello. Oublie.'],
      'Um tédio. Igual esse mercado.': ['Boring. Just like this market.', 'Un aburrimiento. Igual que este mercado.', 'Una noia. Come questo mercato.', 'Ennuyeuse. Comme ce supermarché.'],
      'Poxa... desculpa não ser tão emocionante assim.': ['Gee... sorry it’s not that exciting.', 'Uf... perdón por no ser tan emocionante.', 'Accidenti... scusa se non è così emozionante.', 'Mince... désolé que ce ne soit pas plus excitant.'],
      'Com esse mercadinho? Esquece.': ['With this little market? Forget it.', '¿Con este mercadito? Olvídalo.', 'Con questo mercatino? Lascia perdere.', 'Avec cette petite supérette ? Laisse tomber.'],
      'Valeu pelo apoio... sério.': ['Thanks for the support... really.', 'Gracias por el apoyo... en serio.', 'Grazie per il supporto... davvero.', 'Merci pour le soutien... vraiment.'],
      'Não preciso de favor seu.': ['I don’t need any favors from you.', 'No necesito favores tuyos.', 'Non mi servono i tuoi favori.', 'J’ai pas besoin de tes faveurs.'],
      'Tá... só tava tentando ajudar.': ['Okay... I was just trying to help.', 'Vale... solo intentaba ayudar.', 'Ok... volevo solo aiutare.', 'D’accord... je voulais juste aider.'],
      'Opa! Cliente novo? Eu sou o Cadu, filho do dono. Prazer!': ['Hey! New customer? I’m Cadu, the owner’s son. Nice to meet you!', '¡Hola! ¿Cliente nuevo? Soy Cadu, el hijo del dueño. ¡Un gusto!', 'Ehi! Cliente nuovo? Sono Cadu, il figlio del proprietario. Piacere!', 'Salut ! Nouveau client ? Moi, c’est Cadu, le fils du patron. Enchanté !'],
      'Prazer, Cadu! Eu sou {0}.': ['Nice to meet you, Cadu! I’m {0}.', '¡Un gusto, Cadu! Soy {0}.', 'Piacere, Cadu! Sono {0}.', 'Enchanté, Cadu ! Moi, c’est {0}.'],
      'Tá, beleza... cadê o arroz?': ['Yeah, whatever... where’s the rice?', 'Sí, sí... ¿dónde está el arroz?', 'Sì, va bene... dov’è il riso?', 'Ouais, bon... il est où, le riz ?'],
      'Ah... corredor dois. Desculpa incomodar.': ['Oh... aisle two. Sorry to bother you.', 'Ah... pasillo dos. Perdón por molestar.', 'Ah... corsia due. Scusa il disturbo.', 'Ah... rayon deux. Désolé de déranger.'],
      'Prazer, {0}!': ['Nice to meet you, {0}!', '¡Un gusto, {0}!', 'Piacere, {0}!', 'Enchanté, {0} !'],
      'Opa! Você deve ser o funcionário novo. Eu sou o Cadu, filho do dono. Prazer!': ['Hey! You must be the new employee. I’m Cadu, the owner’s son. Nice to meet you!', '¡Hola! Debes de ser el empleado nuevo. Soy Cadu, el hijo del dueño. ¡Un gusto!', 'Ehi! Tu devi essere il nuovo dipendente. Sono Cadu, il figlio del proprietario. Piacere!', 'Salut ! Tu dois être le nouvel employé. Moi, c’est Cadu, le fils du patron. Enchanté !'],
      'Opa! Você deve ser a funcionária nova. Eu sou o Cadu, filho do dono. Prazer!': ['Hey! You must be the new employee. I’m Cadu, the owner’s son. Nice to meet you!', '¡Hola! Debes de ser la empleada nueva. Soy Cadu, el hijo del dueño. ¡Un gusto!', 'Ehi! Tu devi essere la nuova dipendente. Sono Cadu, il figlio del proprietario. Piacere!', 'Salut ! Tu dois être la nouvelle employée. Moi, c’est Cadu, le fils du patron. Enchanté !'],
      'Espero que o salário aqui não seja de mercadinho também.': ['I hope the pay here isn’t as small as the market.', 'Espero que el sueldo no sea de mercadito también.', 'Spero che lo stipendio non sia piccolo come il mercato.', 'J’espère que le salaire n’est pas aussi petit que la supérette.'],
      'É o que dá pra pagar, tá? Enfim...': ['It’s what we can afford, okay? Anyway...', 'Es lo que se puede pagar, ¿vale? En fin...', 'È quello che possiamo pagare, ok? Comunque...', 'C’est ce qu’on peut payer, d’accord ? Bref...'],
      'Haha, verdade!': ['Haha, true!', '¡Jaja, es verdad!', 'Haha, vero!', 'Haha, c’est vrai !'],
      'Tá, seu Raimundo... o senhor fala demais.': ['Okay, Mr. Raimundo... you talk too much.', 'Sí, don Raimundo... usted habla demasiado.', 'Sì, signor Raimundo... lei parla troppo.', 'Oui, M. Raimundo... vous parlez trop.'],
      'Ih, rapaz... tá bom, não te atrapalho mais.': ['Oh, boy... alright, I won’t bother you anymore.', 'Uy, muchacho... está bien, no te molesto más.', 'Eh, ragazzo... va bene, non ti disturbo più.', 'Oh là, mon gars... d’accord, je ne te dérange plus.'],
      'Ih, moça... tá bom, não te atrapalho mais.': ['Oh, miss... alright, I won’t bother you anymore.', 'Uy, muchacha... está bien, no te molesto más.', 'Eh, ragazza... va bene, non ti disturbo più.', 'Oh là, ma fille... d’accord, je ne te dérange plus.'],
      'É isso aí!': ['That’s right!', '¡Así es!', 'Proprio così!', 'C’est ça !'],
      'E aí, ainda joga bola?': ['So, still playing football?', 'Y bueno, ¿todavía juegas al fútbol?', 'Allora, giochi ancora a calcio?', 'Alors, tu joues encore au foot ?'],
      'Sempre que dá!': ['Whenever I can!', '¡Siempre que puedo!', 'Appena posso!', 'Dès que je peux !'], 'Tô meio parado.': ['I’ve kind of stopped.', 'Estoy medio parado.', 'Mi sono un po’ fermato.', 'J’ai un peu arrêté.'],
      'Eu continuo péssimo no gol, haha. Mas adoro assistir.': ['I’m still terrible in goal, haha. But I love watching.', 'Sigo siendo pésimo en el arco, jaja. Pero me encanta mirar.', 'In porta sono ancora un disastro, haha. Ma adoro guardare.', 'Je suis toujours nul dans les buts, haha. Mais j’adore regarder.'],
      'Volta! Tem racha no society toda segunda e quarta.': ['Get back to it! There’s a pickup game at the society field every Monday and Wednesday.', '¡Vuelve! Hay partidito en el society cada lunes y miércoles.', 'Torna! C’è una partitella al campo ogni lunedì e mercoledì.', 'Reprends ! Il y a un match au terrain chaque lundi et mercredi.'],
      'Sabia que eu guardei os óculos daquela época? De lembrança.': ['Did you know I kept my glasses from back then? As a keepsake.', '¿Sabías que guardé los lentes de esa época? De recuerdo.', 'Sai che ho tenuto gli occhiali di quel periodo? Per ricordo.', 'Tu savais que j’ai gardé mes lunettes de l’époque ? En souvenir.'],
      'Sério? Que demais!': ['Really? That’s awesome!', '¿En serio? ¡Qué genial!', 'Davvero? Fantastico!', 'Sérieux ? Trop bien !'], 'Ainda servem?': ['Do they still fit?', '¿Todavía te sirven?', 'Ti vanno ancora?', 'Elles te vont encore ?'],
      'Sério! Eles me lembram que tem gente boa por aí.': ['Really! They remind me there are good people out there.', '¡En serio! Me recuerdan que hay gente buena por ahí.', 'Davvero! Mi ricordano che c’è gente buona in giro.', 'Sérieux ! Elles me rappellent qu’il y a des gens bien.'],
      'Nem a pau, haha. Mas ficam na gaveta.': ['No way, haha. But they stay in the drawer.', 'Ni de broma, jaja. Pero quedan en el cajón.', 'Neanche per sogno, haha. Ma restano nel cassetto.', 'Pas du tout, haha. Mais elles restent dans le tiroir.'],
      'O que você tá achando da cidade?': ['What do you think of the town?', '¿Qué te parece la ciudad?', 'Che ne pensi della città?', 'Tu trouves comment la ville ?'],
      'Muito boa!': ['Really nice!', '¡Muy buena!', 'Molto bella!', 'Très sympa !'], 'Diferente...': ['Different...', 'Distinta...', 'Diversa...', 'Différente...'],
      'Né? Aqui todo mundo se conhece.': ['Right? Everyone knows each other here.', '¿Verdad? Aquí todos se conocen.', 'Vero? Qui si conoscono tutti.', 'Hein ? Ici tout le monde se connaît.'],
      'Logo você se acostuma. E qualquer coisa, tô aqui.': ['You’ll get used to it. And if you need anything, I’m here.', 'Pronto te acostumbras. Y cualquier cosa, aquí estoy.', 'Ti abituerai presto. E per qualsiasi cosa, sono qui.', 'Tu vas t’habituer. Et au besoin, je suis là.'],
      'Meu pai quer abrir uma filial na cidade grande um dia. Já pensou?': ['My dad wants to open a branch in the big city someday. Can you imagine?', 'Mi papá quiere abrir una sucursal en la ciudad grande algún día. ¿Te imaginas?', 'Mio padre vuole aprire una filiale in città un giorno. Ti immagini?', 'Mon père veut ouvrir une succursale en ville un jour. Tu imagines ?'],
      'Que demais!': ['Awesome!', '¡Qué genial!', 'Fantastico!', 'Trop bien !'], 'Dá muito trabalho, hein.': ['That’s a lot of work, huh.', 'Da mucho trabajo, ¿eh?', 'È un sacco di lavoro, eh.', 'C’est beaucoup de travail, hein.'],
      'Né? Mas por enquanto é só sonho, haha.': ['Right? But for now it’s just a dream, haha.', '¿Verdad? Pero por ahora es solo un sueño, jaja.', 'Vero? Ma per ora è solo un sogno, haha.', 'Hein ? Mais pour l’instant c’est un rêve, haha.'],
      'Nem me fala. Só de pensar já cansa.': ['Tell me about it. Just thinking about it is tiring.', 'Ni me digas. Solo de pensarlo me canso.', 'Non me ne parlare. Solo a pensarci mi stanco.', 'M’en parle pas. Rien que d’y penser, ça fatigue.'],
      'Se precisar de alguma coisa do mercado, me chama que eu separo pra você.': ['If you need anything from the market, tell me and I’ll set it aside for you.', 'Si necesitas algo del mercado, me avisas y te lo separo.', 'Se ti serve qualcosa dal mercato, dimmelo e te lo metto da parte.', 'Si tu as besoin de quelque chose, dis-le-moi et je te le mets de côté.'],
      'Valeu, Cadu!': ['Thanks, Cadu!', '¡Gracias, Cadu!', 'Grazie, Cadu!', 'Merci, Cadu !'], 'Tem desconto pra amigo?': ['Any discount for a friend?', '¿Hay descuento para amigos?', 'C’è lo sconto per gli amici?', 'Il y a une réduction pour les amis ?'],
      'Tamo junto!': ['We’re in this together!', '¡Estamos juntos!', 'Siamo insieme!', 'On est ensemble !'], 'Hmm... vou ver com o meu pai, haha.': ['Hmm... I’ll check with my dad, haha.', 'Mmm... lo veo con mi papá, jaja.', 'Mmm... chiedo a mio padre, haha.', 'Hmm... je vais voir avec mon père, haha.'],
    })) if (!I18N[k]) I18N[k] = v;
    async function conversaCadu() {
      const s = S(), d = s.dados, dm = dadosM();
      if ((dm.conheceu || dm.apresentou) && rosaSaiu() && d.rosa && !d.rosa.caduSoube) {   // (7.6.18) a 1ª conversa depois que a Rosa virou enfermeira
        d.rosa.caduSoube = true; api.gravar(d.ponto || 'chegada');
        await api.fala('cadu', T('Você soube? A Rosa agora é enfermeira do hospital! De branco e tudo.'));
        await api.fala('cadu', T('O caixa ficou tão quieto... A moça nova é ótima, mas não sabe de uma fofoca sequer. Eu sinto falta até disso.'));
        Dialogo.esconder(); return;
      }
      const h1 = api.historia().ler('fase1') || {}, cad = h1.cadu || null, salvou = !!(cad && cad.salvou);
      const fim = () => { Dialogo.esconder(); };
      if (!ehMeuEmprego()) {                                          // quem não trabalha no mercado: o Cadu reconhece (ou não) e depois puxa papo
        if (!dm.conheceu) {
          if (salvou) {
            await api.fala('cadu', Tf('Espera aí... {0}?! É você mesmo?!', api.nomeJog()));
            await api.fala('cadu', T('Você me tirou daquele armário na escola, lembra? Eu nunca esqueci isso.'));
            if (cad.conversou) await api.fala('cadu', T('E ainda veio conversar comigo depois. Pouca gente fazia isso.'));
            await api.fala('jog', T('Cadu?! Quanto tempo!'));
          } else {                                                        // nunca se viram: ele se apresenta
            const oi = T('Opa! Cliente novo? Eu sou o Cadu, filho do dono. Prazer!');
            await api.fala('cadu', oi);
            const r0 = await Escolha.mostrar(oi, [Tgf('Prazer, Cadu! Eu sou {0}.', api.nomeJog()), T('Tá, beleza... cadê o arroz?')]);
            if (r0 === 1) { await api.fala('jog', T('Tá, beleza... cadê o arroz?')); grosso('cadu'); await api.fala('cadu', T('Ah... corredor dois. Desculpa incomodar.')); dm.conheceu = true; dm.reconheceu = true; api.gravar(d.ponto || 'chegada'); fim(); return; }
            await api.fala('jog', Tgf('Prazer, Cadu! Eu sou {0}.', api.nomeJog())); await api.fala('cadu', Tf('Prazer, {0}!', api.nomeJog()));
          }
          await api.fala('cadu', T('Esse mercado é do meu pai. Eu tô ajudando ele em algumas coisas por aqui.'));
          await api.fala('cadu', T('Passa aqui sempre que precisar de alguma coisa!'));
          dm.conheceu = true; dm.reconheceu = true; api.gravar(d.ponto || 'chegada'); fim(); return;
        }
        const ab = api.falaAmizade ? api.falaAmizade('cadu') : null;
        if (ab && ab.est === 'corte') { if (ab.l) await api.fala('cadu', ab.l); fim(); return; }   // -80: ele não conversa mais com você
        const papoMercado = async () => {
          if (api.recusaPapo && await api.recusaPapo('cadu')) { fim(); return; }   // já conversaram 2 vezes hoje
          const P = PAPOS_CADU.filter((q) => (!q.salvou || salvou) && (!q.novo || !salvou)), Q = P[(dm.papo | 0) % P.length]; dm.papo = (dm.papo | 0) + 1;
          await api.fala('cadu', T(Q.p));
          const r = await Escolha.mostrar(T(Q.p), [T(Q.a[0]), T(Q.b[0]), T(Q.c[0])]);   // uma caixa só, embaixo: a pergunta com as respostas
          if (r === 2) { await api.fala('jog', T(Q.c[0])); grosso('cadu'); await api.fala('cadu', T(Q.c[1])); fim(); return; }
          const R = r === 1 ? Q.b : Q.a; await api.fala('jog', T(R[0])); await api.fala('cadu', T(R[1]));
          if (api.papoAmizade) api.papoAmizade('cadu', 2);               // conversar com ele aproxima (uma vez por dia)
          fim();
        };
        if (ab && ab.l) await api.fala('cadu', ab.l);
        if (caduMod() && caduMod().conversar && M.cadu) { await caduMod().conversar('mercado', M.cadu, { papo: papoMercado }); fim(); return; }   // (7.6.19) o menu: conversar, jogar bola, sair, namoro
        await papoMercado(); return;
      }
      if (!dm.apresentou) {
        if (salvou) {
          if (!dm.reconheceu) {                                           // (6.4.0) se já se reencontraram no lago, ele não "reconhece" de novo
            await api.fala('cadu', Tf('Espera aí... {0}?! É você mesmo?!', api.nomeJog()));
            await api.fala('cadu', T('Você me tirou daquele armário na escola, lembra? Eu nunca esqueci isso.'));
            if (cad.conversou) await api.fala('cadu', T('E ainda veio conversar comigo depois. Pouca gente fazia isso.'));
            await api.fala('jog', T('Cadu?! Quanto tempo!'));
          }
          await api.fala('cadu', T('Esse mercado é do meu pai. Eu tô ajudando ele em algumas coisas por aqui.'));
          await api.fala('cadu', T('E por aquele dia na escola... vou aumentar o seu salário em 15 fakes. É o mínimo!'));
          dm.aumento = true;
        } else if (!dm.reconheceu) {                                      // nunca se viram: ele se apresenta para quem chegou para trabalhar
          const oi = PERSONAGEM.genero === 'F' ? T('Opa! Você deve ser a funcionária nova. Eu sou o Cadu, filho do dono. Prazer!') : T('Opa! Você deve ser o funcionário novo. Eu sou o Cadu, filho do dono. Prazer!');
          await api.fala('cadu', oi);
          const r0 = await Escolha.mostrar(oi, [Tgf('Prazer, Cadu! Eu sou {0}.', api.nomeJog()), T('Espero que o salário aqui não seja de mercadinho também.')]);
          if (r0 === 1) { await api.fala('jog', T('Espero que o salário aqui não seja de mercadinho também.')); grosso('cadu'); await api.fala('cadu', T('É o que dá pra pagar, tá? Enfim...')); }
          else { await api.fala('jog', Tgf('Prazer, Cadu! Eu sou {0}.', api.nomeJog())); await api.fala('cadu', Tf('Prazer, {0}!', api.nomeJog())); }
        }
        await api.fala('cadu', T('O expediente é das 14h às 22h. Você fica no caixa: passa as compras, recebe e dá o troco certinho, ou passa na maquininha.'));
        await api.fala('cadu', T('Quando faltar mercadoria numa seção, pega a caixa certa no estoque, ali no fundo, e repõe na seção.'));
        await api.fala('cadu', Tf('O salário é {0} fakes pelo turno. Cada troco errado desconta {1} fakes.', salario(), DESCONTO));
        dm.apresentou = true; dm.reconheceu = true; dm.conheceu = true; api.gravar('chegada');
      }
      fim();
      if (s.turnoMercado) { await api.fala('cadu', T('Bom trabalho! O caixa é seu.')); fim(); return; }
      { const ab = api.falaAmizade ? api.falaAmizade('cadu') : null;   // o chefe: com a amizade lá embaixo ele fala o mínimo (o turno começa pelo caixa)
        if (ab && ab.est === 'corte') { if (ab.l) await api.fala('cadu', ab.l); fim(); return; }
        if (ab && ab.l) await api.fala('cadu', ab.l); }
      if ((d.dia || 1) < 2) { await api.fala('cadu', T('Você começa amanhã! O expediente é das 14h às 22h.')); fim(); return; }
      if (fimDeSemana()) { await api.fala('cadu', T('Hoje é fim de semana, o mercado fica com o meu pai. Descansa e volta segunda!')); fim(); return; }
      if (d.trabalhouHoje) { await api.fala('cadu', T('Seu turno de hoje já acabou. Até amanhã!')); fim(); return; }
      if (d.precisaBanho) { await api.fala('cadu', T('Eita... você tá com cheiro de quem acabou de jogar bola! Vai em casa, toma um banho e depois volta, beleza?')); fim(); return; }
      if (hora() < H_TURNO - 0.25) { await api.fala('cadu', T('Seu turno começa às 14h. Chega um pouquinho antes que eu libero o caixa pra você!')); fim(); return; }
      if (hora() >= H_ULTIMO_CLIENTE) { await api.fala('cadu', T('Já tá quase na hora de fechar, hoje não dá mais. Amanhã às 14h, hein!')); fim(); return; }
      await perguntarEComecar();
    }
    // ---- (6.4.0) conversa com o seu Raimundo (sábado e domingo). Na 1ª vez ele se apresenta e conta que o Cadu vai pescar no lago
    //   (é assim que o jogador fica sabendo); depois, papos que giram (dicas do lago, do Bené e histórias do Cadu pequeno).
    const PAPOS_PAI = [
      'O Cadu já deve estar lá no lago. Se quiser pescar, ele sempre tem uma varinha sobrando.',
      'O Bené, da casinha da pesca, compra todo peixe que aparece. Diz que conhece cada um daquele lago.',
      'Quando o Cadu era pequeno, vendia minhoca aqui na porta pra comprar anzol. Acredita?',
      'Quarenta anos de mercado e ainda me perco no estoque, haha.',
      'Dizem que tem um pirarucu enorme no Lago do Sapo Cururu. Eu nunca vi, mas o Bené jura que sim.',
    ];
    async function falarComPai() {
      const s = S(), P = M.pai, J = s.jog;
      if (P) { P.yawAlvo = Math.atan2(-(J.z - P.z), J.x - P.x); P.poseM = null; P.conversando = true; P.andando = false; }
      try { await conversaPai(); } finally { if (M.pai) M.pai.conversando = false; }
    }
    async function conversaPai() {
      const d = S().dados, dm = dadosM();
      if (!dm.paiConheceu) {
        await api.fala('pai', T('Opa, tudo bom? Eu sou o Raimundo, o dono do mercado. Seja bem-vindo!'));
        if (dm.conheceu || dm.apresentou) await api.fala('pai', T('Você é amigo do Cadu, né? Ele fala muito de você.'));
        else await api.fala('pai', T('Durante a semana quem cuida daqui comigo é o meu filho, o Cadu.'));
        await api.fala('pai', caduMod() ? T('Sábado e domingo eu fico sozinho aqui. O Cadu pesca de manhã cedinho no Lago do Sapo Cururu e depois vai cuidar das coisas dele. Desde pequeno é assim!') : T('Sábado e domingo eu fico sozinho. O Cadu vai pescar no Lago do Sapo Cururu, das 6h às 20h. Desde pequeno é assim!'));
        if (ehMeuEmprego()) await api.fala('pai', T('E fim de semana não tem turno, viu? Descansa, que segunda o caixa te espera.'));
        dm.paiConheceu = true; api.gravar(d.ponto || 'chegada'); Dialogo.esconder(); return;
      }
      const ab = api.falaAmizade ? api.falaAmizade('pai') : null;
      if (ab && ab.est === 'corte') { if (ab.l) await api.fala('pai', ab.l); Dialogo.esconder(); return; }   // -80: o seu Raimundo não perde mais tempo
      if (api.recusaPapo && await api.recusaPapo('pai')) { Dialogo.esconder(); return; }   // já conversaram 2 vezes hoje
      const Q = ab && ab.l ? ab.l : T(PAPOS_PAI[(dm.papoPai | 0) % PAPOS_PAI.length]); dm.papoPai = (dm.papoPai | 0) + 1;
      await api.fala('pai', Q);
      const r = await Escolha.mostrar(Q, [ab && ab.est === 'neg' ? T('Desculpa, seu Raimundo.') : T('Haha, verdade!'), T('Tá, seu Raimundo... o senhor fala demais.')]);
      if (r === 1) { await api.fala('jog', T('Tá, seu Raimundo... o senhor fala demais.')); grosso('pai'); await api.fala('pai', PERSONAGEM.genero === 'F' ? T('Ih, moça... tá bom, não te atrapalho mais.') : T('Ih, rapaz... tá bom, não te atrapalho mais.')); Dialogo.esconder(); return; }
      if (ab && ab.est === 'neg') { await api.fala('jog', T('Desculpa, seu Raimundo.')); await api.fala('pai', T('Hm. Vamos ver, né.')); }
      else { await api.fala('jog', T('Haha, verdade!')); await api.fala('pai', T('É isso aí!')); }
      if (api.papoAmizade) api.papoAmizade('pai', 2);
      if (ehMeuEmprego() && (dm.papoPai % 3) === 0) await api.fala('pai', T('E segunda tem turno, hein! Hoje é dia de descansar.'));
      Dialogo.esconder();
    }
    // ---- a ROSA, a outra caixa: falante, sabe de tudo que acontece na cidade e estuda enfermagem à noite
    const PAPOS_ROSA = [
      { p: 'Ai, você não sabe da última! O Toninho cortou o cabelo do seu Valdemar e ele saiu achando que tava dez anos mais novo.', a: ['Haha, e tava?', 'Tava nada! Mas deixa ele sonhar, né?'], b: ['Você sabe de tudo, hein?', 'Quem fica no caixa ouve a cidade inteira, meu bem.'], c: ['Que fofoca mais sem graça.', 'Nossa... tá bom, não te conto mais nada.'] },
      { p: 'Hoje tem prova de farmacologia na faculdade. Tô com o nome dos remédios escrito até na mão!', a: ['Você vai arrasar!', 'Ai, Deus te ouça! Depois te conto a nota.'], b: ['Enfermagem deve ser puxado.', 'Muito! Mas quando eu vestir o branco, vai valer cada noite sem dormir.'], c: ['Colando na prova? Que feio.', 'Colando? É pra estudar no ônibus! Credo.'] },
      { p: 'Você já foi no pagode da praça no sábado à noite? Aquilo é a coisa mais animada da cidade!', a: ['Ainda não, mas quero ir!', 'Vai sim! Eu te ensino o passo, é fácil.'], b: ['Não sei dançar.', 'Ninguém sabe no começo! É só seguir o pandeiro.'], c: ['Pagode é coisa de gente velha.', 'Velha? A praça lota de gente jovem! Você que não sabe o que perde.'] },
      { p: 'Quando eu me formar, quero trazer minha mãe do interior pra morar comigo aqui. Ela nunca viu uma cidade com cinema!', a: ['Que sonho bonito!', 'Né? Vou levar ela no cinema do Herick no primeiro dia.'], b: ['Ela vai estranhar no começo.', 'Vai sim! Ela acorda às quatro pra tirar leite. Aqui vai acordar e ir pra padaria, haha.'], c: ['Sua mãe vai odiar isso aqui.', 'Hm. Você não conhece a minha mãe.'] },
      { p: 'Sabe quem leva mais coisa daqui? A Dona Cida. Uma vez levou trinta ovos de uma vez pra fazer pudim!', a: ['Trinta?! Que pudim é esse?', 'O de cupuaçu! Se você provar, nunca mais esquece.'], b: ['Ela cozinha pro restaurante, né?', 'É! E ainda leva marmita pra metade da cidade.'], c: ['E eu com isso?', 'Nada, ué. Só tava puxando assunto.'] },
      { p: 'O Cadu fica todo vermelho quando alguém elogia ele. Já reparou? É a coisa mais fofa.', a: ['Ele é gente boa demais.', 'É o melhor chefe que eu já tive. E olha que ele nem é o dono!'], b: ['Ele é tímido mesmo.', 'Tímido, mas quando o assunto é peixe, ninguém faz ele calar a boca!'], c: ['Ele é meio bobão.', 'Bobão nada! Respeita o meu chefe, hein.'] },
    ];
    for (const [k, v] of Object.entries({
      'Falar com a Rosa': ['Talk to Rosa', 'Hablar con Rosa', 'Parla con Rosa', 'Parler à Rosa'],
      'Caixa nova': ['New cashier', 'Cajera nueva', 'Nuova cassiera', 'Nouvelle caissière'],
      'Pode ir, menina, que eu fico no caixa!': ['You can go, dear, I’ll take the register!', '¡Puedes irte, chica, que yo me quedo en la caja!', 'Puoi andare, ragazza, resto io alla cassa!', 'Tu peux y aller, ma petite, je prends la caisse !'],
      'Pode ir! Eu assumo o caixa.': ['You can go! I’ll take over the register.', '¡Puedes irte! Yo me encargo de la caja.', 'Puoi andare! Prendo io la cassa.', 'Tu peux y aller ! Je prends la caisse.'],
      'Pode ir, tá liberada do expediente já.': ['You can go, your shift is over.', 'Puedes irte, ya terminó tu turno.', 'Puoi andare, il tuo turno è finito.', 'Tu peux y aller, ton service est terminé.'],
      'Você soube? A Rosa agora é enfermeira do hospital! De branco e tudo.': ['Did you hear? Rosa is a nurse at the hospital now! All in white and everything.', '¿Te enteraste? ¡Rosa ahora es enfermera del hospital! De blanco y todo.', 'Hai saputo? Rosa adesso è infermiera all’ospedale! Vestita di bianco e tutto.', 'Tu as appris ? Rosa est infirmière à l’hôpital maintenant ! Tout en blanc et tout.'],
      'O caixa ficou tão quieto... A moça nova é ótima, mas não sabe de uma fofoca sequer. Eu sinto falta até disso.': ['The register got so quiet... The new girl is great, but she doesn’t know a single piece of gossip. I even miss that.', 'La caja quedó tan silenciosa... La chica nueva es excelente, pero no sabe ni un chisme. Extraño hasta eso.', 'La cassa è diventata così silenziosa... La ragazza nuova è bravissima, ma non sa nemmeno un pettegolezzo. Mi manca perfino quello.', 'La caisse est devenue si calme... La nouvelle est super, mais elle ne connaît pas un seul ragot. Même ça, ça me manque.'],
      'Oi! Eu sou a Rosa, a outra caixa daqui. Qualquer coisa que você quiser saber da cidade, é só perguntar pra mim!': ['Hi! I’m Rosa, the other cashier here. Anything you want to know about the town, just ask me!', '¡Hola! Soy Rosa, la otra cajera de aquí. ¡Cualquier cosa que quieras saber de la ciudad, pregúntame!', 'Ciao! Sono Rosa, l’altra cassiera. Qualsiasi cosa tu voglia sapere sulla città, chiedi a me!', 'Coucou ! Moi c’est Rosa, l’autre caissière. Tout ce que tu veux savoir sur la ville, demande-moi !'],
      'Prazer, Rosa! Eu sou {0}.': ['Nice to meet you, Rosa! I’m {0}.', '¡Un gusto, Rosa! Soy {0}.', 'Piacere, Rosa! Sono {0}.', 'Enchanté, Rosa ! Moi, c’est {0}.'],
      'Ai, que nome bonito! Bem-vindo à cidade!': ['Oh, what a nice name! Welcome to town!', '¡Ay, qué nombre bonito! ¡Bienvenido a la ciudad!', 'Oh, che bel nome! Benvenuto in città!', 'Oh, quel joli prénom ! Bienvenue en ville !'],
      'Ai, que nome bonito! Bem-vinda à cidade!': ['Oh, what a nice name! Welcome to town!', '¡Ay, qué nombre bonito! ¡Bienvenida a la ciudad!', 'Oh, che bel nome! Benvenuta in città!', 'Oh, quel joli prénom ! Bienvenue en ville !'],
      'Tá, tá. Só passa minhas compras.': ['Yeah, yeah. Just ring up my stuff.', 'Sí, sí. Solo pasa mis compras.', 'Sì, sì. Passa solo la mia spesa.', 'Ouais, ouais. Passe juste mes courses.'],
      'Nossa, que pressa... tá bom.': ['Wow, what a rush... fine.', 'Vaya, qué apuro... está bien.', 'Accidenti, che fretta... va bene.', 'Ouah, quelle hâte... d’accord.'],
      'Agora não dá, tô no meio de uma conta aqui!': ['Not now, I’m in the middle of a sale!', '¡Ahora no puedo, estoy en medio de una cuenta!', 'Adesso no, sto facendo un conto!', 'Pas maintenant, je suis en plein encaissement !'],
      'Desculpa, seu Raimundo.': ['Sorry, Mr. Raimundo.', 'Perdón, don Raimundo.', 'Mi scusi, signor Raimundo.', 'Pardon, M. Raimundo.'],
      'Hm. Vamos ver, né.': ['Hm. We’ll see.', 'Hm. Ya veremos.', 'Mh. Vedremo.', 'Hm. On verra.'],
      'Ai, você não sabe da última! O Toninho cortou o cabelo do seu Valdemar e ele saiu achando que tava dez anos mais novo.': ['Oh, you haven’t heard the latest! Toninho cut Mr. Valdemar’s hair and he walked out thinking he looked ten years younger.', '¡Ay, no sabes la última! Toninho le cortó el pelo a don Valdemar y salió creyendo que tenía diez años menos.', 'Oh, non sai l’ultima! Toninho ha tagliato i capelli al signor Valdemar ed è uscito convinto di avere dieci anni di meno.', 'Oh, tu ne connais pas la dernière ! Toninho a coupé les cheveux de M. Valdemar et il est reparti persuadé d’avoir dix ans de moins.'],
      'Haha, e tava?': ['Haha, and did he?', 'Jaja, ¿y los tenía?', 'Haha, e ce li aveva?', 'Haha, et c’était le cas ?'],
      'Tava nada! Mas deixa ele sonhar, né?': ['Not at all! But let him dream, right?', '¡Para nada! Pero déjalo soñar, ¿no?', 'Per niente! Ma lascialo sognare, no?', 'Pas du tout ! Mais laisse-le rêver, non ?'],
      'Você sabe de tudo, hein?': ['You know everything, huh?', 'Sabes de todo, ¿eh?', 'Sai proprio tutto, eh?', 'Tu sais tout, hein ?'],
      'Quem fica no caixa ouve a cidade inteira, meu bem.': ['Whoever works the register hears the whole town, sweetie.', 'Quien está en la caja escucha a toda la ciudad, cariño.', 'Chi sta alla cassa sente tutta la città, tesoro.', 'Celle qui tient la caisse entend toute la ville, mon chou.'],
      'Que fofoca mais sem graça.': ['What boring gossip.', 'Qué chisme más aburrido.', 'Che pettegolezzo noioso.', 'Quel ragot sans intérêt.'],
      'Nossa... tá bom, não te conto mais nada.': ['Wow... fine, I won’t tell you anything else.', 'Vaya... está bien, no te cuento nada más.', 'Accidenti... va bene, non ti racconto più niente.', 'Ouah... d’accord, je ne te raconte plus rien.'],
      'Hoje tem prova de farmacologia na faculdade. Tô com o nome dos remédios escrito até na mão!': ['I have a pharmacology exam at college today. I’ve got drug names written even on my hand!', 'Hoy tengo examen de farmacología en la facultad. ¡Tengo el nombre de los remedios escrito hasta en la mano!', 'Oggi ho l’esame di farmacologia all’università. Ho i nomi dei farmaci scritti perfino sulla mano!', 'J’ai un examen de pharmacologie à la fac aujourd’hui. J’ai le nom des médicaments écrit jusque sur la main !'],
      'Você vai arrasar!': ['You’re going to crush it!', '¡Te va a ir genial!', 'Spaccherai!', 'Tu vas tout déchirer !'],
      'Ai, Deus te ouça! Depois te conto a nota.': ['Oh, from your lips to God’s ears! I’ll tell you my grade later.', '¡Ay, Dios te oiga! Después te cuento la nota.', 'Oh, Dio ti ascolti! Poi ti dico il voto.', 'Oh, que Dieu t’entende ! Je te dirai ma note après.'],
      'Enfermagem deve ser puxado.': ['Nursing must be tough.', 'Enfermería debe ser pesado.', 'Infermieristica dev’essere tosta.', 'Les études d’infirmière, ça doit être dur.'],
      'Muito! Mas quando eu vestir o branco, vai valer cada noite sem dormir.': ['Very! But when I put on the white uniform, every sleepless night will be worth it.', '¡Mucho! Pero cuando me ponga el uniforme blanco, va a valer cada noche sin dormir.', 'Tantissimo! Ma quando indosserò il camice bianco, varrà ogni notte insonne.', 'Très ! Mais quand je porterai la blouse blanche, chaque nuit blanche en aura valu la peine.'],
      'Colando na prova? Que feio.': ['Cheating on the exam? Shame on you.', '¿Copiando en el examen? Qué feo.', 'Copi all’esame? Che brutto.', 'Tu triches à l’examen ? C’est moche.'],
      'Colando? É pra estudar no ônibus! Credo.': ['Cheating? It’s to study on the bus! Geez.', '¿Copiando? ¡Es para estudiar en el colectivo! Dios mío.', 'Copiare? È per studiare sull’autobus! Ma dai.', 'Tricher ? C’est pour réviser dans le bus ! Franchement.'],
      'Você já foi no pagode da praça no sábado à noite? Aquilo é a coisa mais animada da cidade!': ['Have you been to the pagode in the square on Saturday night? It’s the liveliest thing in town!', '¿Ya fuiste al pagode de la plaza el sábado a la noche? ¡Es lo más animado de la ciudad!', 'Sei mai stato al pagode della piazza il sabato sera? È la cosa più vivace della città!', 'Tu es déjà allé au pagode de la place le samedi soir ? C’est le truc le plus animé de la ville !'],
      'Ainda não, mas quero ir!': ['Not yet, but I want to go!', 'Todavía no, ¡pero quiero ir!', 'Non ancora, ma voglio andarci!', 'Pas encore, mais je veux y aller !'],
      'Vai sim! Eu te ensino o passo, é fácil.': ['You should! I’ll teach you the steps, it’s easy.', '¡Ve! Te enseño el paso, es fácil.', 'Vai! Ti insegno il passo, è facile.', 'Viens ! Je t’apprends le pas, c’est facile.'],
      'Não sei dançar.': ['I can’t dance.', 'No sé bailar.', 'Non so ballare.', 'Je ne sais pas danser.'],
      'Ninguém sabe no começo! É só seguir o pandeiro.': ['Nobody can at first! Just follow the pandeiro.', '¡Nadie sabe al principio! Solo sigue el pandeiro.', 'Nessuno sa farlo all’inizio! Basta seguire il pandeiro.', 'Personne ne sait au début ! Il suffit de suivre le pandeiro.'],
      'Pagode é coisa de gente velha.': ['Pagode is for old people.', 'El pagode es cosa de viejos.', 'Il pagode è roba da vecchi.', 'Le pagode, c’est pour les vieux.'],
      'Velha? A praça lota de gente jovem! Você que não sabe o que perde.': ['Old? The square is packed with young people! You don’t know what you’re missing.', '¿Viejos? ¡La plaza se llena de gente joven! Tú no sabes lo que te pierdes.', 'Vecchi? La piazza è piena di giovani! Sei tu che non sai cosa ti perdi.', 'Vieux ? La place est pleine de jeunes ! C’est toi qui ne sais pas ce que tu rates.'],
      'Quando eu me formar, quero trazer minha mãe do interior pra morar comigo aqui. Ela nunca viu uma cidade com cinema!': ['When I graduate, I want to bring my mom from the countryside to live with me here. She’s never seen a town with a cinema!', 'Cuando me reciba, quiero traer a mi mamá del interior a vivir conmigo aquí. ¡Nunca vio una ciudad con cine!', 'Quando mi laureo, voglio portare mia madre dalla campagna a vivere con me qui. Non ha mai visto una città con un cinema!', 'Quand j’aurai mon diplôme, je veux faire venir ma mère de la campagne pour vivre avec moi ici. Elle n’a jamais vu une ville avec un cinéma !'],
      'Que sonho bonito!': ['What a beautiful dream!', '¡Qué sueño tan lindo!', 'Che bel sogno!', 'Quel beau rêve !'],
      'Né? Vou levar ela no cinema do Herick no primeiro dia.': ['Right? I’ll take her to Herick’s cinema on day one.', '¿Verdad? La voy a llevar al cine de Herick el primer día.', 'Vero? La porterò al cinema di Herick il primo giorno.', 'Hein ? Je l’emmènerai au cinéma de Herick dès le premier jour.'],
      'Ela vai estranhar no começo.': ['She’ll find it strange at first.', 'Le va a costar al principio.', 'All’inizio le sembrerà strano.', 'Elle va trouver ça bizarre au début.'],
      'Vai sim! Ela acorda às quatro pra tirar leite. Aqui vai acordar e ir pra padaria, haha.': ['She will! She wakes up at four to milk the cows. Here she’ll wake up and go to the bakery, haha.', '¡Sí! Se levanta a las cuatro para ordeñar. Aquí se va a levantar e ir a la panadería, jaja.', 'Sì! Si sveglia alle quattro per mungere. Qui si sveglierà e andrà al forno, haha.', 'Oui ! Elle se lève à quatre heures pour traire. Ici, elle se lèvera pour aller à la boulangerie, haha.'],
      'Sua mãe vai odiar isso aqui.': ['Your mom is going to hate it here.', 'Tu mamá va a odiar esto.', 'Tua madre odierà questo posto.', 'Ta mère va détester cet endroit.'],
      'Hm. Você não conhece a minha mãe.': ['Hm. You don’t know my mom.', 'Hm. No conoces a mi mamá.', 'Mh. Non conosci mia madre.', 'Hm. Tu ne connais pas ma mère.'],
      'Sabe quem leva mais coisa daqui? A Dona Cida. Uma vez levou trinta ovos de uma vez pra fazer pudim!': ['Know who buys the most here? Mrs. Cida. Once she took thirty eggs at once to make pudding!', '¿Sabes quién compra más aquí? Doña Cida. ¡Una vez se llevó treinta huevos de una para hacer flan!', 'Sai chi compra di più qui? La signora Cida. Una volta ha preso trenta uova in un colpo per fare il budino!', 'Tu sais qui achète le plus ici ? Mme Cida. Une fois, elle a pris trente œufs d’un coup pour faire un flan !'],
      'Trinta?! Que pudim é esse?': ['Thirty?! What pudding is that?', '¿Treinta?! ¿Qué flan es ese?', 'Trenta?! Che budino è?', 'Trente ?! C’est quoi ce flan ?'],
      'O de cupuaçu! Se você provar, nunca mais esquece.': ['The cupuaçu one! Once you try it, you’ll never forget it.', '¡El de cupuazú! Si lo pruebas, no lo olvidas nunca.', 'Quello al cupuaçu! Se lo assaggi, non lo dimentichi più.', 'Celui au cupuaçu ! Si tu y goûtes, tu ne l’oublies jamais.'],
      'Ela cozinha pro restaurante, né?': ['She cooks for the restaurant, right?', 'Ella cocina para el restaurante, ¿no?', 'Cucina per il ristorante, vero?', 'Elle cuisine pour le restaurant, non ?'],
      'É! E ainda leva marmita pra metade da cidade.': ['Yes! And she still brings lunchboxes to half the town.', '¡Sí! Y encima le lleva viandas a media ciudad.', 'Sì! E porta pure la schiscetta a mezza città.', 'Oui ! Et en plus, elle apporte des gamelles à la moitié de la ville.'],
      'E eu com isso?': ['What’s that got to do with me?', '¿Y a mí qué?', 'E a me che importa?', 'Et alors, qu’est-ce que ça peut me faire ?'],
      'Nada, ué. Só tava puxando assunto.': ['Nothing. I was just making conversation.', 'Nada. Solo estaba sacando tema.', 'Niente. Stavo solo facendo conversazione.', 'Rien. Je faisais juste la conversation.'],
      'O Cadu fica todo vermelho quando alguém elogia ele. Já reparou? É a coisa mais fofa.': ['Cadu turns all red when someone compliments him. Have you noticed? It’s the cutest thing.', 'Cadu se pone todo rojo cuando alguien lo elogia. ¿Te diste cuenta? Es lo más tierno.', 'Cadu diventa tutto rosso quando qualcuno gli fa un complimento. Ci hai fatto caso? È la cosa più tenera.', 'Cadu devient tout rouge quand on lui fait un compliment. Tu as remarqué ? C’est trop mignon.'],
      'Ele é gente boa demais.': ['He’s such a good guy.', 'Es buenísima gente.', 'È proprio una brava persona.', 'C’est vraiment quelqu’un de bien.'],
      'É o melhor chefe que eu já tive. E olha que ele nem é o dono!': ['He’s the best boss I’ve ever had. And he’s not even the owner!', 'Es el mejor jefe que tuve. ¡Y eso que ni es el dueño!', 'È il miglior capo che abbia mai avuto. E non è nemmeno il proprietario!', 'C’est le meilleur chef que j’aie eu. Et il n’est même pas le patron !'],
      'Ele é tímido mesmo.': ['He really is shy.', 'Es tímido, sí.', 'È proprio timido.', 'Il est vraiment timide.'],
      'Tímido, mas quando o assunto é peixe, ninguém faz ele calar a boca!': ['Shy, but when it comes to fish, nobody can shut him up!', 'Tímido, ¡pero cuando el tema es pescar, nadie lo hace callar!', 'Timido, ma quando si parla di pesci, nessuno lo fa stare zitto!', 'Timide, mais quand on parle de poissons, personne ne peut le faire taire !'],
      'Ele é meio bobão.': ['He’s kind of a dork.', 'Es medio bobo.', 'È un po’ tontolone.', 'Il est un peu niais.'],
      'Bobão nada! Respeita o meu chefe, hein.': ['Dork nothing! Respect my boss, okay?', '¡Nada de bobo! Respeta a mi jefe, ¿eh?', 'Tontolone un corno! Rispetta il mio capo, eh.', 'Niais, mon œil ! Respecte mon chef, hein.'],
    })) if (!I18N[k]) I18N[k] = v;
    async function falarComRosa() {
      const s = S(), R = M.rosa, J = s.jog; if (!R) return;
      R.yawAlvo = Math.atan2(-(J.z - R.z), J.x - R.x); R.conversando = true;
      try { await conversaRosa(); } finally { if (M.rosa) M.rosa.conversando = false; Dialogo.esconder(); }
    }
    async function conversaRosa() {
      const d = S().dados, dm = dadosM(), fem = PERSONAGEM.genero === 'F';
      if (M.vende) { await api.fala('rosa', T('Agora não dá, tô no meio de uma conta aqui!')); return; }
      if (!dm.rosaConheceu) {
        const oi = T('Oi! Eu sou a Rosa, a outra caixa daqui. Qualquer coisa que você quiser saber da cidade, é só perguntar pra mim!');
        await api.fala('rosa', oi);
        const r0 = await Escolha.mostrar(oi, [Tgf('Prazer, Rosa! Eu sou {0}.', api.nomeJog()), T('Tá, tá. Só passa minhas compras.')]);
        dm.rosaConheceu = true; api.gravar(d.ponto || 'chegada');
        if (r0 === 1) { await api.fala('jog', T('Tá, tá. Só passa minhas compras.')); grosso('rosa'); await api.fala('rosa', T('Nossa, que pressa... tá bom.')); return; }
        await api.fala('jog', Tgf('Prazer, Rosa! Eu sou {0}.', api.nomeJog())); await api.fala('rosa', fem ? T('Ai, que nome bonito! Bem-vinda à cidade!') : T('Ai, que nome bonito! Bem-vindo à cidade!'));
        if (api.papoAmizade) api.papoAmizade('rosa', 2);
        return;
      }
      const ab = api.falaAmizade ? api.falaAmizade('rosa') : null;
      if (ab && ab.est === 'corte') { if (ab.l) await api.fala('rosa', ab.l); return; }   // -80: ela não perde mais tempo com você
      const rm = rosaMod();
      if (rm && rm.conversar && M.rosa) {                                  // (7.6.18) o cumprimento daqui, o menu do rosa.js e o papo do caixa
        if (ab && ab.l) await api.fala('rosa', ab.l);
        await rm.conversar('mercado', M.rosa, { papo: async () => { if (api.recusaPapo && await api.recusaPapo('rosa')) return; await papoCaixa(); } });
        return;
      }
      if (api.recusaPapo && await api.recusaPapo('rosa')) { return; }   // já conversaram 2 vezes hoje
      if (ab && ab.l) await api.fala('rosa', ab.l);
      await papoCaixa();
    }
    async function papoCaixa() {
      const dm = dadosM();
      const Q = PAPOS_ROSA[(dm.papoRosa | 0) % PAPOS_ROSA.length]; dm.papoRosa = (dm.papoRosa | 0) + 1;
      await api.fala('rosa', T(Q.p));
      const r = await Escolha.mostrar(T(Q.p), [T(Q.a[0]), T(Q.b[0]), T(Q.c[0])]);
      if (r === 2) { await api.fala('jog', T(Q.c[0])); grosso('rosa'); await api.fala('rosa', T(Q.c[1])); return; }
      const Rr = r === 1 ? Q.b : Q.a; await api.fala('jog', T(Rr[0])); await api.fala('rosa', T(Rr[1]));
      if (api.papoAmizade) api.papoAmizade('rosa', 2);
    }
    // dá para começar tocando no caixa (ou no 2º caixa), sem precisar encostar no Cadu
    function podeComecar() {
      const s = S(), d = s.dados, h = hora();
      return ehMeuEmprego() && !!dadosM().apresentou && !s.turnoMercado && (d.dia || 1) >= 2 && !fimDeSemana() && !d.trabalhouHoje && !d.precisaBanho && h >= H_TURNO - 0.25 && h < H_ULTIMO_CLIENTE && !!M.cadu;
    }
    async function comecarTurno() {
      const C = M.cadu; if (C) { C.conversando = true; C.andando = false; C.poseM = null; const J = S().jog; C.yawAlvo = Math.atan2(-(J.z - C.z), J.x - C.x); }
      try { await perguntarEComecar(); } finally { if (M.cadu) M.cadu.conversando = false; if (M.rosa) M.rosa.conversando = false; }
    }
    async function perguntarEComecar() {
      const r = await Escolha.mostrar(T('Quer começar o seu turno no caixa agora?'), [T('Sim, vamos trabalhar'), T('Ainda não')], { centro: true });
      Dialogo.esconder(); if (r !== 0) return;
      await liberarRosa();
      await iniciarTurno();
    }
    // o Cadu libera a Rosa: ela se despede e sai; a tela corta para o expediente
    async function liberarRosa() {
      const R = M.rosa;
      if (R) {
        const C = M.cadu; if (C) C.yawAlvo = Math.atan2(-(R.z - C.z), R.x - C.x);
        R.poseM = null; R.conversando = true; R.yawAlvo = C ? Math.atan2(-(C.z - R.z), C.x - R.x) : R.yawAlvo;
        await api.fala('cadu', R.generico ? T('Pode ir, tá liberada do expediente já.') : T('Rosa, você tá liberada do expediente já.'));
        await api.fala('rosa', T('Beleza! Bom trabalho aí, viu?'));
        Dialogo.esconder(); R.conversando = false;
      }
      dadosM().rosaLib = { dia: S().dados.dia, h: hora() };              // a partir de agora ela vai para casa (na rua também)
      if (R) { R.vel = 1.6; for (let t = 0; t < 14 && M.rosa; t += 0.1) await api.esperar(100); }   // ela sai andando até a porta
    }

    // ================================================================ O TURNO
    async function iniciarTurno() {
      const s = S(), D = M.D;
      s.turnoMercado = { fila: [], atendidos: 0, erros: 0, faltas: 0, irritados: 0, prox: 2, fim: false, repor: new Set(), inicio: s.dados.hora };
      s.trabalhando = true;
      for (const A of s.npcs) if (A.cli && A.cli.fase === 'fica') A.cli.t = Math.min(A.cli.t, 2 + Math.random() * 8);
      await api.preto(true, 350);
      if (M.rosa) tirar('rosa');                                          // (se ela ainda estava saindo)
      for (const A of s.npcs.slice()) if (A.cm && A.cm.fake) { tirarSacola(A); tirarBalao(A); if (A.reg && api.lojaSaiu) api.lojaSaiu('supermercado', A.reg); api.descartarPessoa(A); }   // a loja começa vazia
      pararVenda(); M.filaN = []; limparEsteira();
      const J = s.jog, p = D.caixa.jog; J.x = p.x; J.z = p.z; J.yaw = J.yawAlvo = p.yaw; J.rota = null; s.cam.yaw = 2.55; s.cam.snap = true;   // câmera do lado nordeste: vê o caixa, a fila e o corredor
      await api.preto(false, 350);
      montarPainel(); atualizarPainel();
      for (const sec of SECOES) if (dadosM().estoque[sec] <= REPOR_EM) s.turnoMercado.repor.add(sec);
      atualizarMarcas();
      api.aviso(T('Fique no caixa: atenda quem estiver na fila e reponha as seções quando o jogo pedir.')); setTimeout(() => { const ss = S(); if (ss && ss.turnoMercado && !M.avisos.length) api.aviso(''); }, 5000);
    }
    function ritmo() { const f = ['vazio', 'vazio', 'vazio', 'medio', 'cheio', 'cheio', 'cheio'][api.diaSemana()]; return f === 'vazio' ? [13, 19] : f === 'medio' ? [10, 15] : [7, 11]; }
    function tickTurno(dt) {
      const s = S(), U = s.turnoMercado; if (!U || U.fim) return;
      if (s.dados.hora >= H_FECHA) { encerrar(false); return; }
      U.prox -= dt;
      const ativos = s.npcs.filter((A) => A.cm && A.cm.fase !== 'sai').length;
      if (U.prox <= 0) {
        const [a, b] = ritmo(); U.prox = rnd(a, b);
        if (ativos < 6 && U.fila.length < 4 && s.dados.hora < H_ULTIMO_CLIENTE) novoCliente();   // depois das 21h não entra mais ninguém
      }
      atualizarPainel();
    }
    function entradaLivre() {
      const s = S(), e = M.R.entrada;
      return [[0, 0], [1.1, 0], [-1.1, 0], [0, -1.1]].map(([dx, dz]) => ({ x: e.x + dx, z: e.z + dz })).find((q) => Math.hypot(q.x - s.jog.x, q.z - s.jog.z) > 0.9 && livreEst(q.x, q.z) && !genteNaFrente({ x: 99, z: 99 }, q.x, q.z)) || null;
    }
    function novoCliente() {
      const s = S(), e = entradaLivre(); if (!e) return;
      const nSec = Math.random() < 0.55 ? 1 : 2, secs = SECOES.slice().sort(() => Math.random() - 0.5).slice(0, nSec);
      const A = api.criarPessoa(s.f2, Math.random, Math.random() < 0.5);
      A.tipo = 'clienteMerc'; A.x = e.x; A.z = e.z; A.yaw = A.yawAlvo = Math.PI / 2; A.vel = 1.15 + Math.random() * 0.3;
      A.cm = { fase: 'compra', secs, itens: [], t: 0 };
      proximaCompra(A); s.npcs.push(A); api.poseAtor(A, 0.016); SOM.porta();
    }
    function proximaCompra(A) {
      const C = A.cm, D = M.D;
      if (!C.secs.length) { entrarNaFila(A); return; }
      const sec = C.secs.shift(), ar = D.secoes[sec].compra, p = pontoLivre(rnd(ar.x0, ar.x1), rnd(ar.z0, ar.z1));
      C.secAtual = sec; C.fase = 'compra'; C.chegou = false; C.t = 0; A.rotaM = caminho(A.x, A.z, p.x, p.z);
    }
    function pegarProdutos(A) {
      if (A.cm.fake) { const n = 1 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) { const P = pk(PRODUTOS[A.cm.secAtual]); A.cm.itens.push({ nome: P[0], preco: P[1], P, sec: A.cm.secAtual }); } return; }   // não mexe no estoque
      const C = A.cm, sec = C.secAtual, est = dadosM().estoque, quer = 1 + Math.floor(Math.random() * 3), n = Math.min(est[sec], quer);
      for (let i = 0; i < n; i++) { const P = pk(PRODUTOS[sec]); C.itens.push({ nome: P[0], preco: P[1], P, sec }); }
      est[sec] -= n; mostrarEstoque(sec);
      const U = S().turnoMercado;
      if (U && n < quer) {                                               // queria e não tinha na prateleira: −3 fakes
        U.faltas++; atualizarPainel(); SOM.erro();
        api.aviso(Tf('Faltou {0} na prateleira! (−{1} fakes)', T(NOME_SEC[sec]).toLowerCase(), FALTA)); setTimeout(() => { const ss = S(); if (ss && ss.turnoMercado && !M.avisos.length) api.aviso(''); }, 2600);
      }
      if (U && est[sec] <= REPOR_EM && !U.repor.has(sec)) {
        U.repor.add(sec); atualizarMarcas();
        if (n >= quer) { api.aviso(Tf('Repor {0} {1}!', T(NOME_SEC[sec]).toUpperCase(), T(ONDE_SEC[sec]))); setTimeout(() => { const ss = S(); if (ss && ss.turnoMercado && !M.avisos.length) api.aviso(''); }, 3200); }
      }
    }
    // a fila do caixa: a do jogador no turno; fora dele, a da caixa (Rosa/Cadu)
    const filaAtiva = () => { const U = S().turnoMercado; return U && !U.fim ? U.fila : M.filaN; };
    function entrarNaFila(A) {
      if (!A.cm.itens.length) { sairCliente(A); return; }
      A.cm.tFila = 0; filaAtiva().push(A); A.cm.fase = 'fila'; posicionarFila();
    }
    function posicionarFila() {
      const F = M.D.fila;
      filaAtiva().forEach((A, i) => {
        const p = i < F.length ? F[i] : (A.cm.extraFila && A.cm.extraFila.i === i ? A.cm.extraFila : (A.cm.extraFila = { i, x: F[F.length - 1].x, z: F[F.length - 1].z - 1.1 * (i - F.length + 1) }));   // fila maior: continua a linha
        if (A.cm.alvoFila !== p) { A.cm.alvoFila = p; A.rotaM = caminho(A.x, A.z, p.x, p.z); }
        if (A.cm.fase === 'esteira' && i > 0) A.cm.fase = 'fila';
      });
    }
    function sairCliente(A) {
      const D = M.D, sd = M.R.saida; A.cm.fase = 'sai'; A.cm.tSai = 0;
      const r1 = caminho(A.x, A.z, D.depois.x, D.depois.z), ult = r1[r1.length - 1] || A;
      A.rotaM = r1.concat(caminho(ult.x, ult.z, sd.x, sd.z));
    }
    function tickCliente(A, dt) {
      const C = A.cm; if (!C || !M.D) return;
      if (C.fase === 'compra') {
        if (!C.chegou) { if (andarM(A, dt)) { C.chegou = true; C.t = rnd(2.2, 4.2); const P = M.D.secoes[C.secAtual]; A.yawAlvo = Math.atan2(-(P.z - A.z), P.x - A.x) + rnd(-0.6, 0.6); } return; }
        A.andando = false; C.t -= dt;
        if (C.t <= 0) { pegarProdutos(A); proximaCompra(A); }
      } else if (C.fase === 'fila' || C.fase === 'esteira') {
        const U = S().turnoMercado, i = filaAtiva().indexOf(A);
        C.tFila = (C.tFila || 0) + dt;
        if (U && !U.fim && !C.fake) {                                     // paciência: 1min30 na fila
          balao(A, C.tFila > PACIENCIA_AVISO ? 'espera' : null);
          if (C.tFila > PACIENCIA) { irritado(A); return; }
        } else if (C.tFila > 150) { filaSem(A); sairCliente(A); return; }   // (sem ninguém no caixa por muito tempo: desiste)
        if (andarM(A, dt)) {
          A.andando = false; A.yawAlvo = i === 0 ? 0 : -Math.PI / 2;
          if (i === 0 && C.fase === 'fila') { C.fase = 'esteira'; porNaEsteira(A); }
        }
      } else if (C.fase === 'pago') {
        C.t -= dt; A.andando = false; if (C.t <= 0) sairCliente(A);
      } else if (C.fase === 'sai') {
        C.tSai += dt; const sd = M.R.saida;
        if (A.balaoM) posBalao(A);
        if (andarM(A, dt) || Math.hypot(A.x - sd.x, A.z - sd.z) < 0.9 || C.tSai > 30) { tirarSacola(A); tirarBalao(A); if (A.reg && api.lojaSaiu) api.lojaSaiu('supermercado', A.reg); api.descartarPessoa(A); }
      }
    }
    function filaSem(A) { const F = filaAtiva(), i = F.indexOf(A); if (i >= 0) { F.splice(i, 1); if (i === 0) { limparEsteira(); if (M.vende && M.vende.A === A) pararVenda(); } posicionarFila(); } }
    // cansou de esperar: vai embora bravo, sem comprar (−5 fakes no fim do turno)
    function irritado(A) {
      const U = S().turnoMercado; filaSem(A); A.cm.itens = [];
      U.irritados++; atualizarPainel(); SOM.erro(); balao(A, 'raiva'); A.vel = 1.6; sairCliente(A);
      api.aviso(Tf('Um cliente cansou de esperar e foi embora irritado! (−{0} fakes)', IRRITADO)); setTimeout(() => { const ss = S(); if (ss && ss.turnoMercado && !M.avisos.length) api.aviso(''); }, 2800);
    }
    // balãozinho em cima da cabeça: "..." (impaciente) ou bravo
    function texBalao(tipo) {
      const k = 'balao:' + tipo; if (M.tex.has(k)) return M.tex.get(k);
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d');
      const fundo = tipo === 'raiva' ? '#c8352b' : '#f2c230';
      g.fillStyle = '#2a1206'; g.fillRect(1, 1, 14, 11); g.fillRect(6, 12, 4, 3); g.fillStyle = fundo; g.fillRect(2, 2, 12, 9); g.fillRect(7, 11, 2, 2);
      g.fillStyle = '#2a1206';
      if (tipo === 'raiva') { g.fillStyle = '#ffffff'; g.fillRect(5, 3, 2, 5); g.fillRect(9, 3, 2, 5); g.fillRect(5, 9, 2, 1); g.fillRect(9, 9, 2, 1); }
      else { for (const x of [4, 7, 10]) g.fillRect(x, 6, 2, 2); }
      const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; M.tex.set(k, t); return t;
    }
    function balao(A, tipo) {
      if (!tipo) { tirarBalao(A); return; }
      if (A.balaoTipo === tipo && A.balaoM) { posBalao(A); return; }
      tirarBalao(A); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBalao(tipo), transparent: true, depthTest: false })); sp.scale.set(0.42, 0.42, 1); sp.renderOrder = 20;
      S().grupo.add(sp); A.balaoM = sp; A.balaoTipo = tipo; posBalao(A);
    }
    function posBalao(A) { const sp = A.balaoM; if (sp) sp.position.set(A.x, (A.y || 0) + 2.2 + Math.sin((S().t || 0) * 6) * 0.04, A.z); }
    function tirarBalao(A) { if (A.balaoM) { if (A.balaoM.parent) A.balaoM.parent.remove(A.balaoM); A.balaoM.material.dispose(); } A.balaoM = null; A.balaoTipo = null; }
    // a CAIXA (Rosa ou Cadu) vende para quem chega na vez: mexe as mãos, bipa a esteira, registradora, o cliente sai com a sacola
    function caixaNPC() { for (const A of [M.rosa, M.cadu, M.pai]) if (A && A.estM === 'caixa1' && !(A.rotaM && A.rotaM.length) && !A.conversando) return A; return null; }
    function pararVenda() { const V = M.vende; if (V && V.caixa) V.caixa.atendendo = 0; M.vende = null; }
    function tickCaixaNPC(dt) {
      if (S().turnoMercado) { if (M.vende) pararVenda(); return; }
      const V = M.vende;
      if (V) {
        if (!V.A.cm || V.A.cm.fase !== 'esteira' || !S().npcs.includes(V.A) || !V.caixa.estM || V.caixa.estM !== 'caixa1') { pararVenda(); return; }
        V.t += dt; V.caixa.atendendo = 1;
        if (V.t >= V.prox && M.esteiraM.length) { V.prox += 0.8; const m = M.esteiraM.pop(); if (m.parent) m.parent.remove(m); if (m.material) m.material.dispose(); SOM.bip(); }
        if (V.t >= V.fim) { api.somCaixa(); const A = V.A; darSacola(A); A.cm.fase = 'pago'; A.cm.t = 0.7; filaSem(A); pararVenda(); }
        return;
      }
      const prim = M.filaN[0], cx = caixaNPC();
      if (prim && prim.cm.fase === 'esteira' && cx) M.vende = { A: prim, caixa: cx, t: 0, prox: 0.9, fim: 1.3 + M.esteiraM.length * 0.8 + 1.2 };
    }
    // CLIENTES DE PASSEIO: fazem de conta que compram (andam pelas seções, param olhando as prateleiras) e vão embora
    // entram até o meio-dia e de novo a partir das 15h (até as 21h); no turno do jogador só entram os clientes do turno
    const entraPasseio = () => { const h = hora(); return aberto() && !S().turnoMercado && h < H_FIM_PASSEIO && (h < H_PARA_ENTRAR || h >= H_VOLTA_PASSEIO); };
    function novoPasseio(dentro, reg, atras) {
      const s = S(), e = dentro ? null : entradaLivre(); if (!dentro && !e) return null;
      const secs = SECOES.slice().sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 2));
      const A = reg && api.semente ? api.criarPessoa(s.f2, api.semente(reg.seed), reg.fem) : api.criarPessoa(s.f2, Math.random, Math.random() < 0.5);
      A.tipo = 'clienteMerc'; A.vel = 1.05 + Math.random() * 0.3; A.cm = { fase: 'compra', secs, itens: [], t: 0, fake: true }; if (reg) A.reg = reg;
      if (atras) { A.cm.secs = [atras.cm.secAtual].concat(atras.cm.secs).filter((q) => q != null); A.cm.par = atras; atras.cm.par = A; }   // (6.6.5) o casal compra junto
      if (dentro) { const ar = M.D.secoes[secs[0]].compra, p = pontoLivre(rnd(ar.x0, ar.x1), rnd(ar.z0, ar.z1)); A.x = p.x; A.z = p.z; A.yaw = A.yawAlvo = rnd(-3, 3); }
      else { A.x = e.x; A.z = e.z; A.yaw = A.yawAlvo = Math.PI / 2; SOM.porta(); }
      proximaCompra(A); s.npcs.push(A); api.poseAtor(A, 0.016); return A;
    }
    // (6.6.5) quem chega pela rua (o registro da cidade): entra pela porta se estiver aberto para passeio e a porta estiver livre
    const recebe = () => { const h = hora(); return aberto() && h < H_FIM_PASSEIO && (h < H_PARA_ENTRAR || h >= H_VOLTA_PASSEIO); };
    function chegou(ents) {
      if (!M.D || !entraPasseio() || !entradaLivre()) return false;
      const A = novoPasseio(false, ents[0]); if (!A) return false;
      if (ents[1]) { const B = novoPasseio(false, ents[1], A); if (!B) api.lojaSaiu('supermercado', ents[1]); }
      return true;
    }
    function tickPasseio(dt) {
      const s = S(), fakes = s.npcs.filter((A) => A.cm && A.cm.fake && A.cm.fase !== 'sai'), h = hora();
      if (s.turnoMercado) return;
      if (h >= H_TODOS_FORA && h < H_VOLTA_PASSEIO) for (const A of fakes) if (A.cm.fase === 'compra') { A.cm.secs = []; if (A.cm.itens.length) entrarNaFila(A); else sairCliente(A); }   // 13h50: quem ainda compra vai para o caixa
      if (!entraPasseio() || api.lojaGente) return;                         // (6.6.5) com o registro, quem chega vem da rua (chegou)
      M.tPasseio = (M.tPasseio == null ? 2 : M.tPasseio) - dt;
      const alvo = ['vazio', 'vazio', 'vazio', 'medio', 'cheio', 'cheio', 'cheio'][api.diaSemana()] === 'cheio' ? 5 : 3;
      if (M.tPasseio <= 0) { M.tPasseio = rnd(4, 9); if (fakes.length < alvo) novoPasseio(false); }
    }
    // os produtos aparecem na esteira (com a pixel art de cada um), em fila, do começo dela até o leitor
    function texProduto(P) {
      if (M.tex.has(P[0])) return M.tex.get(P[0]);
      const t = new THREE.CanvasTexture(canvasProduto(P)); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; M.tex.set(P[0], t); return t;
    }
    function porNaEsteira(A) {
      limparEsteira();
      const E = M.D.caixa.esteira, n = A.cm.itens.length, s = S();
      A.cm.itens.forEach((it, i) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texProduto(it.P), transparent: true, alphaTest: 0.5 })); sp.scale.set(0.3, 0.3, 1);
        sp.position.set(E.x + (Math.random() - 0.5) * 0.2, E.y + 0.15, E.z0 + (E.z1 - E.z0) * (n > 1 ? i / (n - 1) : 0.5)); s.grupo.add(sp); M.esteiraM.push(sp);
      });
    }
    function limparEsteira() { for (const m of M.esteiraM) { if (m.parent) m.parent.remove(m); if (m.material) m.material.dispose(); } M.esteiraM = []; }
    function darSacola(A) { tirarSacola(A); const G = new api.Geo(); G.box(0.22, 0.3, 0.14, '#f4f4f0', 0, -0.32, 0); G.box(0.02, 0.08, 0.1, '#c8352b', 0.11, -0.18, 0); const m = G.malha(api.MAT); A.m.bracoE.cotovelo.add(m); A.sacola = m; }
    function tirarSacola(A) { if (A.sacola && A.sacola.parent) A.sacola.parent.remove(A.sacola); A.sacola = null; }

    // ---- marcas "!" em cima das seções que precisam de reposição
    function atualizarMarcas() {
      const s = S(), U = s.turnoMercado, D = M.D; if (!D) return;
      for (const sec of SECOES) {
        const quer = !!(U && !U.fim && U.repor.has(sec));
        let mk = M.marcas[sec];
        if (quer && !mk) {
          const cv = document.createElement('canvas'); cv.width = 16; cv.height = 20; const g = cv.getContext('2d');
          g.fillStyle = '#2a1206'; g.fillRect(3, 0, 10, 20); g.fillStyle = COR_SEC[sec]; g.fillRect(4, 1, 8, 18); g.fillStyle = '#fff6e0'; g.fillRect(7, 3, 2, 9); g.fillRect(7, 14, 2, 3);
          const tx = new THREE.CanvasTexture(cv); tx.magFilter = tx.minFilter = THREE.NearestFilter;
          mk = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); mk.scale.set(0.45, 0.56, 1); mk.renderOrder = 20;
          mk.position.set(D.secoes[sec].x, 2.7, D.secoes[sec].z); s.grupo.add(mk); M.marcas[sec] = mk;
        } else if (!quer && mk) { if (mk.parent) mk.parent.remove(mk); M.marcas[sec] = null; }
      }
    }

    // ================================================================ O CAIXA (o joguinho)
    async function atender(A) {
      const s = S(), J = s.jog, D = M.D;
      J.yawAlvo = D.caixa.jog.yaw; A.cm.fase = 'caixa';
      const ok = await abrirCaixa(A);
      limparEsteira();
      const U = s.turnoMercado; if (!U || U.fim) return;
      U.fila = U.fila.filter((q) => q !== A); posicionarFila();
      if (ok) { U.atendidos++; darSacola(A); A.cm.fase = 'pago'; A.cm.t = 0.6; }
      else { A.cm.fase = 'esteira'; U.fila.unshift(A); posicionarFila(); porNaEsteira(A); }   // fechou no meio: o cliente continua esperando
      atualizarPainel();
    }
    // como o cliente paga (tudo em centavos): cartão = valor exato; dinheiro = total arredondado para múltiplo de 5 centavos,
    //   com notas que cubram o valor e, às vezes, os centavos em moeda (para facilitar o troco)
    function pagamentoDe(total) {
      if (M.forcarPag !== 'dinheiro' && (M.forcarPag === 'cartao' || Math.random() < 0.42)) return { tipo: 'cartao', total, cartao: Math.floor(Math.random() * CARTOES.length) };
      const T5 = Math.max(5, Math.round(total / 5) * 5), opcoes = [];
      for (const v of [200, 500, 1000, 2000, 5000, 10000]) if (v >= T5) { opcoes.push([v]); break; }
      { const m10 = Math.ceil(T5 / 1000) * 1000; const ns = []; let r = m10; for (const v of [10000, 5000, 2000, 1000]) while (r >= v) { ns.push(v); r -= v; } if (!r && ns.length <= 3) opcoes.push(ns); }
      if (T5 <= 5000) opcoes.push([5000]); else opcoes.push([10000]);
      if (T5 <= 2000) opcoes.push([2000]);
      const notas = pk(opcoes.filter((ns) => ns.reduce((a, b) => a + b, 0) >= T5)).slice().sort((a, b) => b - a);
      const itens = notas.slice(); let pago = notas.reduce((a, b) => a + b, 0);
      const cent = T5 % 100;
      if (cent && Math.random() < 0.35 && pago - T5 >= 100) { let r = cent; for (const v of [50, 25, 10, 5]) while (r >= v) { itens.push(v); r -= v; } pago += cent; }   // "toma os centavos, pra facilitar"
      return { tipo: 'dinheiro', total: T5, itens, pago };
    }
    function abrirCaixa(A) {
      return new Promise((res) => {
        const s = S(), U = s.turnoMercado, itens = A.cm.itens.map((it) => Object.assign({ passado: false }, it));
        let total = 0, pag = null, mao = [], fim = false;
        const peq = (window.innerHeight || 400) < 430;                   // celular deitado: tudo um pouco menor para caber
        const el = document.createElement('div'); el.id = 'mcCaixa';
        el.style.cssText = 'position:fixed;inset:0;z-index:22;display:grid;place-items:center;background:rgba(6,4,2,.55);padding:max(6px,env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) max(6px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));box-sizing:border-box;';
        const card = document.createElement('div');
        card.style.cssText = 'display:grid;grid-template-columns:minmax(150px,1fr) minmax(130px,180px) minmax(200px,1.3fr);gap:8px;width:min(920px,100%);max-height:100%;overflow:auto;background:#2a1206;border:4px solid #c8352b;color:#fff0c8;padding:' + (peq ? 6 : 8) + 'px;box-sizing:border-box;font-family:var(--font-body);';
        const col = () => { const c = document.createElement('div'); c.style.cssText = 'display:flex;flex-direction:column;gap:' + (peq ? 4 : 6) + 'px;min-width:0;background:#3a1c0a;border:3px solid #4a2c14;padding:' + (peq ? 4 : 6) + 'px;position:relative;'; return c; };
        const tit = (t) => { const h = document.createElement('div'); h.style.cssText = 'font:700 11px/1.2 var(--font-display);letter-spacing:.06em;text-transform:uppercase;color:#f0a020;'; h.textContent = t; return h; };
        // 1) a esteira (os produtos com a pixel art)
        const cE = col(), lista = document.createElement('div'); lista.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;align-content:flex-start;min-height:60px;';
        const dicaE = document.createElement('div'); dicaE.style.cssText = 'font:400 11px/1.3 var(--font-body);color:#d8c8a8;'; dicaE.textContent = T('Toque em cada produto para passar no leitor.');
        cE.append(tit(T('Esteira')), dicaE, lista);
        // 2) o visor (lista do que passou e o total)
        const cV = col(); cV.style.background = '#14200f'; cV.style.borderColor = '#2f4a22';
        const linhas = document.createElement('div'); linhas.style.cssText = 'flex:1 1 auto;min-height:40px;max-height:' + (peq ? 120 : 160) + 'px;overflow:auto;font:400 10px/1.35 monospace;color:#9be070;';
        const tot = document.createElement('div'); tot.style.cssText = 'font:700 16px/1.1 monospace;color:#c8ff8a;text-align:right;border-top:2px dashed #2f4a22;padding-top:4px;';
        const totD = document.createElement('div'); totD.style.cssText = 'font:700 10px/1.2 monospace;color:#f2c230;text-align:right;min-height:12px;';
        cV.append(tit(T('Caixa')), linhas, tot, totD);
        // 3) o pagamento
        const cP = col(), corpoP = document.createElement('div'); corpoP.style.cssText = 'display:flex;flex-direction:column;gap:' + (peq ? 4 : 6) + 'px;';
        const msg = document.createElement('div'); msg.style.cssText = 'min-height:14px;font:700 11px/1.3 var(--font-display);';
        const topoP = document.createElement('div'); topoP.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px;';
        const btnFechar = document.createElement('button'); btnFechar.type = 'button'; btnFechar.className = 'pxBtn'; btnFechar.textContent = T('Fechar'); btnFechar.style.cssText = '--p:var(--p2,2px);min-height:24px;font-size:9px;padding:0 8px;';
        topoP.append(tit(T('Pagamento')), btnFechar);
        cP.append(topoP, corpoP, msg);
        card.append(cE, cV, cP); el.appendChild(card); (document.getElementById('raizJogo') || document.body).appendChild(el);
        const mensagem = (t, cor) => { msg.textContent = t || ''; msg.style.color = cor || '#fff0c8'; };
        const fechar = (ok) => { if (fim) return; fim = true; clearInterval(vigia); el.remove(); res(ok); };
        const concluir = () => { fim = true; clearInterval(vigia); setTimeout(() => { el.remove(); res(true); }, 900); };
        btnFechar.onclick = () => { api.som(); fechar(false); };
        const vigia = setInterval(() => { const ss = S(); if (!ss || !ss.ativo || !ss.turnoMercado || ss.turnoMercado.fim) fechar(false); }, 250);

        function desenharEsteira() {
          lista.innerHTML = '';
          itens.forEach((it) => {
            if (it.passado) return;
            const b = document.createElement('button'); b.type = 'button'; b.dataset.prod = '1';
            b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:2px;width:' + (peq ? 64 : 72) + 'px;padding:3px 2px;background:#2a1206;border:2px solid #8a5a2a;color:#fff0c8;cursor:pointer;font:700 8px/1.1 var(--font-display);';
            b.appendChild(iconeProduto(it.P, peq ? 30 : 36)); const n = document.createElement('span'); n.textContent = T(it.nome); b.appendChild(n);
            b.onclick = () => passar(it); lista.appendChild(b);
          });
        }
        function desenharVisor() {
          linhas.innerHTML = itens.filter((it) => it.passado).map((it) => '<div style="display:flex;justify-content:space-between;gap:6px"><span>' + esc(T(it.nome)) + '</span><span>' + fmt(it.preco).replace('F$ ', '') + '</span></div>').join('');
          linhas.scrollTop = linhas.scrollHeight;
          tot.textContent = T('TOTAL') + ' ' + fmt(total);
        }
        function passar(it) {
          if (it.passado || fim) return;
          it.passado = true; total += it.preco; SOM.bip();
          const m = M.esteiraM.pop(); if (m && m.parent) { m.parent.remove(m); if (m.material) m.material.dispose(); }   // o produto sai da esteira 3D
          desenharEsteira(); desenharVisor();
          if (itens.every((q) => q.passado)) setTimeout(() => { if (!fim) cobrar(); }, 450);
        }
        function cobrar() {
          dicaE.textContent = ''; pag = pagamentoDe(total);
          if (pag.tipo === 'cartao') maquininha(); else dinheiro();
        }
        // ---- DINHEIRO: o que o cliente deu, o troco e a gaveta (notas e moedas)
        function dinheiro() {
          const troco = pag.pago - pag.total; corpoP.innerHTML = '';
          if (pag.total !== total) totD.textContent = Tf('Em dinheiro (arredondado): {0}', fmt(pag.total));
          const l1 = document.createElement('div'); l1.style.cssText = 'font:400 11px/1.2 var(--font-body);'; l1.textContent = T('O cliente pagou com:');
          const ns = document.createElement('div'); ns.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;align-items:center;'; for (const v of pag.itens) ns.appendChild(desenharDinheiro(v, peq ? 44 : 56));
          const info = document.createElement('div'); info.style.cssText = 'font:700 12px/1.3 var(--font-display);'; info.innerHTML = esc(Tf('Recebido: {0}', fmt(pag.pago))) + '<br><span style="color:#8fe04a;font-size:15px">' + esc(Tf('TROCO: {0}', fmt(troco))) + '</span>';
          const g = document.createElement('div'); g.style.cssText = 'font:700 10px/1.2 var(--font-display);color:#f0a020;'; g.textContent = T('Gaveta (toque nas notas e moedas)');
          const gaveta = document.createElement('div'); gaveta.style.cssText = 'display:flex;flex-direction:column;gap:4px;background:#1f0f06;border:2px solid #4a2c14;padding:4px;';
          const linhaN = document.createElement('div'), linhaM = document.createElement('div');
          linhaN.style.cssText = linhaM.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;align-items:center;';
          const botao = (v, larg, alvo) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.style.cssText = 'padding:0;border:0;background:none;cursor:pointer;'; b.appendChild(desenharDinheiro(v, larg)); b.onclick = () => { if (fim) return; mao.push(v); (ehMoeda(v) ? SOM.moeda : SOM.nota)(); desenharMao(); }; alvo.appendChild(b); };
          for (const v of GAVETA_NOTAS) botao(v, peq ? 46 : 54, linhaN);
          for (const v of GAVETA_MOEDAS) botao(v, peq ? 56 : 64, linhaM);
          gaveta.append(linhaN, linhaM);
          const naMaoT = document.createElement('div'); naMaoT.style.cssText = 'font:700 11px/1.2 var(--font-display);';
          const naMao = document.createElement('div'); naMao.style.cssText = 'display:flex;gap:3px;flex-wrap:wrap;min-height:22px;align-items:center;';
          const dica = document.createElement('div'); dica.style.cssText = 'font:400 10px/1.2 var(--font-body);color:#c8b898;'; dica.textContent = T('Toque numa nota da mão para devolver à gaveta.');
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pxBtn pxPrim'; btn.style.cssText = '--p:var(--p2,2px);min-height:32px;font-size:11px;';
          btn.textContent = troco === 0 ? T('Sem troco: concluir') : T('Entregar troco');
          function desenharMao() {
            naMao.innerHTML = ''; const soma = mao.reduce((a, b) => a + b, 0); naMaoT.textContent = Tf('Na sua mão: {0}', fmt(soma));
            mao.forEach((v, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'padding:0;border:0;background:none;cursor:pointer;'; b.appendChild(desenharDinheiro(v, peq ? 32 : 40)); b.onclick = () => { if (fim) return; mao.splice(i, 1); SOM.nota(); desenharMao(); }; naMao.appendChild(b); });
          }
          btn.onclick = () => {
            if (fim) return; const soma = mao.reduce((a, b) => a + b, 0);
            if (soma === troco) { SOM.certo(); api.somCaixa(); mensagem(T('Troco certo! Obrigado!'), '#8fe04a'); concluir(); return; }
            U.erros++; SOM.erro(); atualizarPainel();
            mensagem(soma < troco ? Tf('Opa, tá faltando troco! (−{0} fakes)', DESCONTO) : Tf('Você me deu troco a mais! (−{0} fakes)', DESCONTO), '#ff8a6a');
          };
          if (peq) { dica.style.display = 'none'; l1.style.display = 'none'; }
          if (troco === 0) { gaveta.style.display = 'none'; g.style.display = 'none'; dica.style.display = 'none'; naMaoT.style.display = 'none'; }
          corpoP.append(l1, ns, info, g, gaveta, naMaoT, naMao, dica, btn); desenharMao();
        }
        // ---- CARTÃO: digitar o valor com os centavos na maquininha, apertar OK e o cartão chega perto
        function maquininha() {
          corpoP.innerHTML = ''; let dig = '';
          const linha = document.createElement('div'); linha.style.cssText = 'display:flex;gap:8px;align-items:flex-start;justify-content:center;flex-wrap:wrap;';
          const maq = document.createElement('div'); maq.style.cssText = 'background:#1c1c1f;border:3px solid #0a0a0c;padding:5px;display:flex;flex-direction:column;gap:4px;width:' + (peq ? 150 : 180) + 'px;position:relative;';
          const visor = document.createElement('div'); visor.style.cssText = 'background:#9fc47a;color:#14200f;font:700 15px/1.2 monospace;padding:3px 6px;text-align:right;min-height:20px;border:2px solid #4a6a2a;';
          const estado = document.createElement('div'); estado.style.cssText = 'font:700 9px/1.2 monospace;color:#9fc47a;min-height:11px;text-align:center;';
          const kp = document.createElement('div'); kp.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:3px;';
          const tecla = (t, fn, cor) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.dataset.tecla = t; b.style.cssText = 'min-height:' + (peq ? 24 : 28) + 'px;background:' + (cor || '#3a3a3e') + ';color:#fff;border:2px solid #0a0a0c;font:700 13px/1 monospace;cursor:pointer;'; b.onclick = () => { if (!fim) fn(); }; kp.appendChild(b); };
          const mostrar = () => { visor.textContent = fmt(+dig || 0).replace('F$ ', ''); };
          for (const n of ['1', '2', '3', '4', '5', '6', '7', '8', '9']) tecla(n, () => { if (dig.length < 6) dig += n; SOM.tecla(); mostrar(); estado.textContent = ''; });
          tecla('⌫', () => { dig = dig.slice(0, -1); SOM.tecla(); mostrar(); }, '#a8442a'); tecla('0', () => { if (dig && dig.length < 6) dig += '0'; SOM.tecla(); mostrar(); });
          tecla('OK', () => {
            if (+dig === pag.total) { kp.style.pointerEvents = 'none'; aproximarCartao(); }
            else { SOM.erro(); estado.textContent = T('VALOR INCORRETO'); dig = ''; mostrar(); }
          }, '#1f7a4d');
          // o cartão do cliente: chega de lado, encosta na maquininha (ondinhas de aproximação) e aprova
          const cart = document.createElement('div'); cart.style.cssText = 'position:absolute;right:-8px;top:-6px;opacity:0;transform:translate(90px,-30px) rotate(18deg);transition:transform .55s cubic-bezier(.2,.8,.3,1),opacity .3s;pointer-events:none;z-index:2;';
          cart.appendChild(desenharCartao(pag.cartao, peq ? 74 : 92));
          const ondas = document.createElement('div'); ondas.style.cssText = 'position:absolute;left:50%;top:-4px;transform:translateX(-50%);font:700 16px/1 monospace;color:#8fe04a;opacity:0;pointer-events:none;letter-spacing:-2px;';
          ondas.textContent = ')))';
          function aproximarCartao() {
            estado.textContent = T('APROXIME O CARTÃO');
            cart.style.opacity = '1'; requestAnimationFrame(() => { cart.style.transform = 'translate(-4px,-30px) rotate(-8deg)'; });   // encosta em cima da maquininha (sem tapar o visor)
            setTimeout(() => { if (fim) return; SOM.aprox(); ondas.style.opacity = '1'; ondas.animate([{ transform: 'translateX(-50%) scale(.6)', opacity: 1 }, { transform: 'translateX(-50%) scale(1.5)', opacity: 0 }], { duration: 420, iterations: 3 }); }, 560);
            setTimeout(() => { if (fim) return; estado.textContent = T('APROVADO'); SOM.aprovado(); mensagem(T('Obrigado, até mais!'), '#8fe04a'); cart.style.transform = 'translate(90px,-10px) rotate(14deg)'; cart.style.opacity = '0'; concluir(); }, 1900);
          }
          const d1 = document.createElement('div'); d1.style.cssText = 'font:400 11px/1.3 var(--font-body);color:#d8c8a8;'; d1.textContent = T('Digite o valor com os centavos e aperte OK.');
          const l1 = document.createElement('div'); l1.style.cssText = 'font:700 12px/1.2 var(--font-display);'; l1.textContent = T('Cartão') + ' · ' + T('Maquininha') + ' · ' + fmt(pag.total);
          maq.append(visor, estado, kp, ondas); linha.append(maq); maq.appendChild(cart);
          corpoP.append(l1, d1, linha); mostrar();
        }
        corpoP.innerHTML = '<div style="font:400 11px/1.3 var(--font-body);color:#c8b898">' + esc(T('Esperando passar as compras...')) + '</div>';
        desenharEsteira(); desenharVisor();
      });
    }
    function fecharUI() { const e = document.getElementById('mcCaixa'); if (e) e.remove(); if (M.painel) api.fimPainel(M.painel); }

    // ---- o painel do turno (alto, no meio): hora, atendidos, erros, faltas, o que repor e "Acelerar" — aparece uma vez e vira o ícone "!"
    function montarPainel() {
      if (M.painel) { api.painelRecolhivel(M.painel); return; }
      const p = document.createElement('div'); p.id = 'mcTurno';
      p.style.cssText = 'position:fixed;z-index:9;left:50%;transform:translateX(-50%);top:calc(48px + env(safe-area-inset-top,0px));display:flex;align-items:center;gap:8px;background:rgba(42,18,6,.9);border:3px solid #c8352b;color:#fff0c8;padding:3px 6px 3px 8px;font:700 11px/1.2 var(--font-display);white-space:nowrap;max-width:calc(100% - 24px);';
      p.innerHTML = '<span class="mTxt"></span><span class="mRep" style="display:flex;gap:3px;align-items:center"></span><button type="button" class="pxBtn mAcel" style="--p:var(--p2,2px);min-height:26px;font-size:9px;padding:0 6px"></button>';
      (document.getElementById('raizJogo') || document.body).appendChild(p);
      M.painel = p; M.pTxt = p.querySelector('.mTxt'); M.pRep = p.querySelector('.mRep'); M.pAcel = p.querySelector('.mAcel');
      M.pAcel.textContent = T('Acelerar final do turno');
      M.pAcel.onclick = () => { const s = S(); if (s && s.modo === 'livre' && s.turnoMercado && !s.turnoMercado.fim) { api.som(); s.modo = 'cena'; api.UI().ctl.hidden = true; acelerar().finally(() => { const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar(); }); } };
      api.painelRecolhivel(p);
    }
    function atualizarPainel() {
      const s = S(), U = s && s.turnoMercado; if (!U || !M.painel) return;
      const txt = api.fmtHora(s.dados.hora) + ' → ' + api.fmtHora(H_FECHA) + ' · ' + Tf('Atendidos: {0}', U.atendidos) + ' · ' + Tf('Erros: {0}', U.erros) + (U.faltas ? ' · ' + Tf('Faltas: {0}', U.faltas) : '') + (U.irritados ? ' · ' + Tf('Irritados: {0}', U.irritados) : '') + (U.repor.size ? ' · ' + T('Repor:') : '');
      if (M.pTxt.textContent !== txt) M.pTxt.textContent = txt;
      const k = [...U.repor].join(','); if (M.pRep.dataset.k !== k) { M.pRep.dataset.k = k; M.pRep.innerHTML = ''; for (const sec of U.repor) { const q = document.createElement('div'); q.style.cssText = 'width:14px;height:14px;background:' + COR_SEC[sec] + ';border:2px solid #2a1206;'; q.title = T(NOME_SEC[sec]); M.pRep.appendChild(q); } }
    }
    async function acelerar() {
      const r = await Escolha.mostrar(Tf('Acelerar até as 22h? Acelerando, você recebe só um valor fixo de {0} fakes pelo dia.', api.PAGA_ACELERADO), [T('Acelerar'), T('Continuar trabalhando')], { centro: true });
      Dialogo.esconder(); const s = S(); if (r !== 0 || !s.turnoMercado || s.turnoMercado.fim) return;
      s.turnoMercado.acelerado = true;                                   // (7.6.0) acelerou: o fixo, sem descontos nem proporcional
      const h = s.dados.hora; await api.preto(true, 450); s.dados.hora = H_FECHA - 0.01; await encerrar(true, h); await api.preto(false, 450);
    }
    async function sairNoTurno() {
      const r = await Escolha.mostrar(T('Sair agora encerra o seu turno: você recebe só pelas horas trabalhadas.'), [T('Sair mesmo assim'), T('Continuar trabalhando')], { centro: true });
      Dialogo.esconder(); const s = S(); if (r !== 0 || !s.turnoMercado) return;
      await encerrar(true, s.dados.hora, false); await api.sairDoLugar();
    }
    // ---- fim do turno: paga (proporcional se começou tarde ou parou antes), desconta erros e faltas; o Cadu libera o jogador
    async function encerrar(antes, hParou, sair) {
      if (sair === undefined) sair = true;                                // no fim do turno o jogador sai do mercado
      const s = S(), U = s.turnoMercado, d = s.dados; if (!U || U.fim) return; U.fim = true;
      const restavam = U.fila.length + s.npcs.filter((A) => A.cm && A.cm.fase !== 'sai' && A.cm.fase !== 'pago').length > 0;
      s.trabalhando = false; fecharUI(); tirarCaixaDaMao(); limparEsteira();
      for (const A of s.npcs) tirarBalao(A);                              // quem sobrou continua lá dentro: o Cadu "atende" até as 23h
      U.fila = []; atualizarMarcas();
      const ini = Math.max(H_TURNO, U.inicio <= H_CHEIO_ATE ? H_TURNO : U.inicio), fimH = antes ? clampN(hParou, ini, H_FECHA) : H_FECHA;
      const frac = clampN((fimH - ini) / (H_FECHA - H_TURNO), 0, 1), bruto = Math.round(salario() * frac), desc = U.erros * DESCONTO + U.faltas * FALTA + U.irritados * IRRITADO, paga = U.acelerado ? api.PAGA_ACELERADO : Math.max(0, bruto - desc);
      d.trabalhouHoje = true; d.trabalhouDia = d.dia; d.trabalhouAlgumDia = true; d.fakes += paga; try { Espectros.mover('humilde', 1, 'trabalhou'); Espectros.mover('disciplinado', 1.5, 'cumpriu o expediente'); } catch (e) { /* ok */ }   /* (7.1.14) */   // trabalhouAlgumDia: libera a ligação do João
      api.gravar('chegada');
      const espera = s.modo !== 'livre'; if (!espera) { s.modo = 'cena'; api.UI().ctl.hidden = true; }
      M.avisos = []; M.tAviso = 0; api.aviso('');
      try {
        if (M.cadu) {
          if (!antes) await api.fala('cadu', restavam ? T('Pode deixar que eu atendo esses últimos e fecho o caixa. Não se preocupa, pode ir!') : T('Deu 22h! Pode ir, que eu fecho aqui.'));
          if (U.acelerado) await api.fala('cadu', Tf('Turno acelerado! Aí fica o valor fixo: {0} fakes.', paga));
          else {
            await api.fala('cadu', Tf('Fechou o caixa por hoje! Você atendeu {0} clientes. Toma: {1} fakes.', U.atendidos, paga));
            if (U.erros) await api.fala('cadu', Tf('Teve {0} troco(s) errado(s): {1} fakes de desconto.', U.erros, U.erros * DESCONTO));
            if (U.faltas) await api.fala('cadu', Tf('Faltou produto na prateleira {0} vez(es): {1} fakes de desconto.', U.faltas, U.faltas * FALTA));
            if (U.irritados) await api.fala('cadu', Tf('{0} cliente(s) cansaram de esperar e foram embora: {1} fakes de desconto.', U.irritados, U.irritados * IRRITADO));
          }
          Dialogo.esconder();
        }
        const total = api.dobrarPagamento ? await api.dobrarPagamento(paga) : paga;   // (7.6.0) receber ou ver um anúncio de 30 s e ganhar o dobro
        api.somDinheiro(); api.ganhoNaTela(total); api.mostrarDinheiro(true);
      } catch (e) { console.error(e); }
      s.turnoMercado = null;
      if (sair && s.ativo && s.dentro) { try { await api.sairDoLugar(); } catch (e) { console.error(e); } }   // o jogador vai embora; o Cadu fecha
      if (!espera && s.ativo && s.modo === 'cena') api.liberar();
    }
    // 22h com o jogador lá dentro (sem turno): quem estiver avisa e ele sai
    async function fecharMercado() {
      const s = S(); s.modo = 'cena'; api.UI().ctl.hidden = true; api.aviso('');
      try { if (M.cadu) { await api.fala('cadu', T('Vamos fechar! Até amanhã!')); Dialogo.esconder(); } else if (M.pai) { await api.fala('pai', T('Hora de fechar! Volte sempre!')); Dialogo.esconder(); } await api.sairDoLugar(); } catch (e) { console.error(e); }
      const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar();
    }

    // ---- a cada quadro (depois do tickJogador e do tickPessoas)
    function tick(dt) {
      const s = S(); if (!s) return;
      const dentro = s.dentro && s.dentro.nome === 'supermercado' && M.D;
      if (s.turnoMercado) tickTurno(dt);
      if (dentro) {
        tickPessoal('cadu', estadoCadu, criarCadu, T('Cadu'), 2, dt, false);
        tickPessoal('rosa', estadoRosa, criarRosa, nomeCaixa(), 0, dt, false);
        tickPessoal('pai', estadoPai, criarPai, T('Seu Raimundo'), 3, dt, false);   // (6.4.0) sábado e domingo
        tickPessoal('subst', estadoSubst, criarSubstM, api.nomeSubst ? api.nomeSubst('cadu') : '', 3, dt, false);   // (8.0.15) o Wesley, no lugar do Cadu
        tickCaixaNPC(dt); posesTrabalho(); tickAvisos(dt); tickPasseio(dt);
        poseCaixa(s.jog);
        for (const k of Object.keys(M.marcas)) { const mk = M.marcas[k]; if (mk) mk.position.y = 2.7 + Math.sin(s.t * 4) * 0.08; }
        if (!s.turnoMercado && !aberto() && s.modo === 'livre' && !M.fechando) { M.fechando = true; fecharMercado().finally(() => { M.fechando = false; }); }
      }
    }
    function limpar() { fecharUI(); if (M.painel) { M.painel.remove(); M.painel = null; } for (const t of M.tex.values()) t.dispose(); M.tex.clear(); }

    return { aberto, recebe, chegou, entrou, saiu, alvos, tick, tickCliente, sairNoTurno, limpar, montarRua, saidaRosa, _M: M, _f: { darCaixaNaMao, tirarCaixaDaMao, comecarTurno, podeComecar, caminho, estadoCadu, estadoRosa, estadoPai, conversaPai, viagensCadu, viagensPai, pagamentoDe, jogadorTrabalhaHoje, iniciarTurno, liberarRosa, falarComCadu, encerrar }, _regras: { H_ABRE, H_TURNO, H_FECHA, PAGA, AUMENTO, DESCONTO, FALTA, EST_MAX, REPOR_EM } };
  }

  window.FutebolJS.registrarFase({ id: 'mercado', nome: 'Mercado', nucleoMinimo: '5.0.0', iniciar: async () => {}, criar, PRODUTOS });
})();
