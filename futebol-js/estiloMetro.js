/* =====================================================================
   FUTEBOL JS · estiloMetro.js · (8.0.32, pedido do Herick) O ESTÚDIO DE TATUAGEM E A LOJA DE ACESSÓRIOS DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'estiloMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.estilo): os pontos 'tatu' (TINTA VIVA, o tatuador Dante) e 'joia' (BRILHO RARO, a consultora
     Valentina) do mapa. O interior fica no lojasMetro.js (tatuagem e joalheria), que exporta R.mtEst: a porta, os pontos dos
     clientes (andam com o motor do roupasMetro.js), onde o jogador se mostra (mostra, cam) e, no estúdio, a maca e o lugar do tatuador.
   - AS PEÇAS: 40 acessórios (10 óculos, 10 relógios, 10 colares, 10 brincos) e 30 tatuagens mais elaboradas, todos no jogo.js
     (ACESSORIOS e TATUAGENS com metro: true; a Tati, na cidadezinha, não vende estes). Bem mais caros que os da cidadezinha:
     acessórios de 900 a 9.500 fakes (lá, de 180 a 650) e tatuagens de 2.100 a 8.600 (lá, de 150 a 1.400).
   - O QUE SALVA: o mesmo dados.acessorios da Golaço Esportes (esportiva.js): tem (as peças compradas), tats (as tatuagens já feitas),
     uso { b, c, l, o, r } (o que está usando: brinco, colar, luva, óculos, relógio) e t { bd, be, pd, pe } (a tatuagem de cada lugar).
     Daí sai aparencia.enfeites (o mesmo formato do jogo.js). As da cidade grande têm o metal fixo (A.metal).
   - A LOJA DE ACESSÓRIOS: a Valentina recebe (pela hora e, quando reconhece o jogador, pelo nome, pelo clube e pelo último jogo).
     O jogador vai para o espelho; o painel (a HUD moderna das lojas de roupa) tem as abas ÓCULOS, RELÓGIOS, COLARES, BRINCOS e SUAS
     PEÇAS. Tocar numa peça já mostra nele; COMPRAR paga e já sai usando; USAR troca; TIRAR deixa sem.
   - O ESTÚDIO: o Dante recebe do mesmo jeito. O painel tem TATUAGENS (os desenhos, e os 6 lugares: braço e perna, direito e esquerdo,
     e desde a 8.0.48 o PEITO e as COSTAS: nas costas o desenho cobre tudo; no peito, os grandes cobrem tudo e os pequenos ficam de um lado)
     e SUAS TATUAGENS. Provar mostra no corpo (de roupa de baixo, como na Tati); FAZER paga e começa a sessão: ele deita na maca, o Dante
     com a máquina (o zumbido), a tela escurece e o tempo passa (1 a 5 horas, pelo tamanho), e no fim ele se olha no espelho.
     O laser (TIRAR) apaga a tatuagem de um lugar por 600 fakes.
   - GENTE QUE RECONHECE: o profissional (pela popularidade do jogador no clube: de 0 a 100), os clientes que estão lá (um balão
     "É o fulano!" de vez em quando, no máximo duas vezes por visita) e o fã do fasMetro.js (os dois lugares entraram na lista dele).
   - C (o que vem do metropole.js): { api, M, T, t, dd, mt, card, pagar, gravar, raiz, info, NORTE, SUL, LESTE, OESTE, parCasa, SB }.
   DESEMPENHO: o tatuador da sessão é o único boneco a mais (descartado no fim); a máquina é uma caixa presa na mão; os ícones ficam
     num cache. Nada é criado por quadro fora da sessão.
   - (8.1.4, pedido do Herick) CORES DA TATUAGEM: o botão CORES abre a paleta (seletorTintas do jogo.js), com 1, 2 ou 3 tintas conforme o
     desenho, de graça na hora de fazer. RETOCAR (em "suas tatuagens") troca as cores por 25% do preço, 1 h na maca. O laser apaga a cor junto.
   - (8.4.22) o estúdio da Violeta, na cidadezinha, usa este mesmo painel (C.est: falas, preços, lista e tatuadora do irmaos.js).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (L) => L[Math.floor(Math.random() * L.length)], rnd = (a, b) => a + Math.random() * (b - a);

  const TX = {
    oculos: X('ÓCULOS', 'EYEWEAR', 'GAFAS', 'OCCHIALI', 'LUNETTES'), relogio: X('RELÓGIOS', 'WATCHES', 'RELOJES', 'OROLOGI', 'MONTRES'), colar: X('COLARES', 'NECKLACES', 'COLLARES', 'COLLANE', 'COLLIERS'),
    brinco: X('BRINCOS', 'EARRINGS', 'PENDIENTES', 'ORECCHINI', 'BOUCLES'), suas: X('SUAS PEÇAS', 'YOUR PIECES', 'TUS PIEZAS', 'I TUOI PEZZI', 'TES PIÈCES'),
    tats: X('TATUAGENS', 'TATTOOS', 'TATUAJES', 'TATUAGGI', 'TATOUAGES'), suasT: X('SUAS TATUAGENS', 'YOUR TATTOOS', 'TUS TATUAJES', 'I TUOI TATUAGGI', 'TES TATOUAGES'),
    fk: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), fechar: X('FECHAR', 'CLOSE', 'CERRAR', 'CHIUDI', 'FERMER'),
    comprar: X('COMPRAR', 'BUY', 'COMPRAR', 'COMPRA', 'ACHETER'), usar: X('USAR', 'WEAR', 'USAR', 'USA', 'PORTER'), usando: X('USANDO', 'WEARING', 'PUESTO', 'INDOSSATO', 'PORTÉ'), tirar: X('TIRAR', 'TAKE OFF', 'QUITAR', 'TOGLI', 'ENLEVER'),
    ehSua: X('É sua', 'Yours', 'Es tuya', 'È tua', 'À toi'), fazer: X('FAZER', 'GET IT', 'HACER', 'FALLO', 'LA FAIRE'), laser: X('APAGAR COM LASER ({0})', 'LASER REMOVAL ({0})', 'BORRAR CON LÁSER ({0})', 'CANCELLA COL LASER ({0})', 'EFFACER AU LASER ({0})'),
    lugar: X('Onde?', 'Where?', '¿Dónde?', 'Dove?', 'Où ?'), bd: X('BRAÇO D', 'R ARM', 'BRAZO D', 'BRACCIO D', 'BRAS D'), be: X('BRAÇO E', 'L ARM', 'BRAZO I', 'BRACCIO S', 'BRAS G'), pd: X('PERNA D', 'R LEG', 'PIERNA D', 'GAMBA D', 'JAMBE D'), pe: X('PERNA E', 'L LEG', 'PIERNA I', 'GAMBA S', 'JAMBE G'), tp: X('PEITO', 'CHEST', 'PECHO', 'PETTO', 'TORSE'), tc: X('COSTAS', 'BACK', 'ESPALDA', 'SCHIENA', 'DOS'),
    toqueA: X('Toque numa peça para ver em você.', 'Tap a piece to see it on you.', 'Toca una pieza para verla en ti.', 'Tocca un pezzo per vederlo su di te.', 'Touche une pièce pour la voir sur toi.'),
    toqueT: X('Toque num desenho e escolha o lugar.', 'Tap a design and choose the spot.', 'Toca un diseño y elige el lugar.', 'Tocca un disegno e scegli il punto.', 'Touche un dessin et choisis l’endroit.'),
    semGrana: X('Você não tem fakes suficientes.', 'You don’t have enough fakes.', 'No tienes suficientes fakes.', 'Non hai abbastanza fakes.', 'Tu n’as pas assez de fakes.'),
    vazio: X('Nada por aqui ainda.', 'Nothing here yet.', 'Nada por aquí todavía.', 'Ancora niente qui.', 'Rien ici pour l’instant.'),
    horas: X('{0} horas na maca', '{0} hours on the table', '{0} horas en la camilla', '{0} ore sul lettino', '{0} heures sur la table'),
    noLugar: X('No {0}: {1}', 'On {0}: {1}', 'En {0}: {1}', 'Su {0}: {1}', 'Sur {0} : {1}'),
    cliente: X('Cliente', 'Customer', 'Cliente', 'Cliente', 'Client'),
  };
  // (8.1.4, defeito) os nomes das tatuagens e das peças da cidade grande nos cinco idiomas (só existiam em português)
  X('Leão geométrico', 'Geometric lion', 'León geométrico', 'Leone geometrico', 'Lion géométrique'); X('Lobo e lua cheia', 'Wolf and full moon', 'Lobo y luna llena', 'Lupo e luna piena', 'Loup et pleine lune');
  X('Tigre', 'Tiger', 'Tigre', 'Tigre', 'Tigre'); X('Águia de asas abertas', 'Spread-winged eagle', 'Águila de alas abiertas', 'Aquila ad ali spiegate', 'Aigle ailes déployées');
  X('Carpas yin-yang', 'Yin-yang koi', 'Carpas yin-yang', 'Carpe yin-yang', 'Carpes yin-yang'); X('Dragão oriental', 'Eastern dragon', 'Dragón oriental', 'Drago orientale', 'Dragon oriental');
  X('Caveira mexicana', 'Sugar skull', 'Calavera mexicana', 'Teschio messicano', 'Crâne mexicain'); X('Rosa dos ventos com mapa', 'Compass rose and map', 'Rosa de los vientos y mapa', 'Rosa dei venti e mappa', 'Rose des vents et carte');
  X('Relógio de bolso e corrente', 'Pocket watch and chain', 'Reloj de bolsillo y cadena', 'Orologio da tasca e catena', 'Montre à gousset et chaîne'); X('Lótus e mandala', 'Lotus and mandala', 'Loto y mandala', 'Loto e mandala', 'Lotus et mandala');
  X('Olho que tudo vê', 'All-seeing eye', 'Ojo que todo lo ve', 'Occhio onniveggente', 'Œil qui voit tout'); X('Beija-flor e hibiscos', 'Hummingbird and hibiscus', 'Colibrí e hibiscos', 'Colibrì e ibisco', 'Colibri et hibiscus');
  X('Polvo', 'Octopus', 'Pulpo', 'Polpo', 'Poulpe'); X('Coroa cravejada', 'Jeweled crown', 'Corona de joyas', 'Corona ingioiellata', 'Couronne sertie');
  X('Taça com louros', 'Laurel trophy', 'Copa con laureles', 'Coppa con alloro', 'Coupe et lauriers'); X('Chuteira alada', 'Winged boot', 'Botín alado', 'Scarpino alato', 'Crampon ailé');
  X('Escudo alado', 'Winged shield', 'Escudo alado', 'Scudo alato', 'Écusson ailé'); X('Ás, rei e os dados', 'Ace, king and dice', 'As, rey y dados', 'Asso, re e dadi', 'As, roi et dés');
  X('Árvore da vida', 'Tree of life', 'Árbol de la vida', 'Albero della vita', 'Arbre de vie'); X('Montanhas e sol (pontilhismo)', 'Mountains and sun (dotwork)', 'Montañas y sol (puntillismo)', 'Montagne e sole (puntinismo)', 'Montagnes et soleil (pointillisme)');
  X('Astronauta e planetas', 'Astronaut and planets', 'Astronauta y planetas', 'Astronauta e pianeti', 'Astronaute et planètes'); X('Faixa de ondas japonesas', 'Japanese wave band', 'Banda de olas japonesas', 'Fascia di onde giapponesi', 'Bande de vagues japonaises');
  X('Faixa de louros dourados', 'Golden laurel band', 'Banda de laureles dorados', 'Fascia di alloro dorato', 'Bande de lauriers dorés'); X('Manga japonesa (carpas e cerejeiras)', 'Japanese sleeve (koi and cherry blossom)', 'Manga japonesa (carpas y cerezos)', 'Manica giapponese (carpe e ciliegi)', 'Manche japonaise (carpes et cerisiers)');
  X('Manga do dragão nas nuvens', 'Dragon in the clouds sleeve', 'Manga del dragón en las nubes', 'Manica del drago tra le nuvole', 'Manche du dragon dans les nuages'); X('Manga do oceano', 'Ocean sleeve', 'Manga del océano', 'Manica dell’oceano', 'Manche de l’océan');
  X('Manga da floresta e da lua', 'Forest and moon sleeve', 'Manga del bosque y la luna', 'Manica della foresta e della luna', 'Manche de la forêt et de la lune'); X('Manga do cosmos', 'Cosmos sleeve', 'Manga del cosmos', 'Manica del cosmo', 'Manche du cosmos');
  X('Manga do estádio', 'Stadium sleeve', 'Manga del estadio', 'Manica dello stadio', 'Manche du stade'); X('Armação fina de grau', 'Thin prescription frame', 'Montura fina graduada', 'Montatura sottile da vista', 'Monture fine de vue');
  X('Quadrado preto', 'Black square', 'Cuadrado negro', 'Quadrato nero', 'Carré noir'); X('Redondo vintage', 'Vintage round', 'Redondo vintage', 'Tondo vintage', 'Rond vintage');
  X('Aviador clássico', 'Classic aviator', 'Aviador clásico', 'Aviatore classico', 'Aviateur classique'); X('Retrô tartaruga', 'Retro tortoiseshell', 'Retro carey', 'Retrò tartaruga', 'Rétro écaille');
  X('Gatinho rosé', 'Rosé cat-eye', 'Ojo de gato rosé', 'Cat-eye rosé', 'Œil-de-chat rosé'); X('Hexagonal esverdeado', 'Greenish hexagonal', 'Hexagonal verdoso', 'Esagonale verdastro', 'Hexagonal verdâtre');
  X('Esportivo espelhado', 'Mirrored sport', 'Deportivo espejado', 'Sportivo a specchio', 'Sport miroir'); X('Máscara dourada espelhada', 'Mirrored gold shield', 'Máscara dorada espejada', 'Maschera dorata a specchio', 'Masque doré miroir');
  X('Oversized de grife', 'Designer oversized', 'Oversize de marca', 'Oversize firmato', 'Oversize de marque'); X('Minimalista de couro', 'Leather minimalist', 'Minimalista de cuero', 'Minimalista in pelle', 'Minimaliste en cuir');
  X('Clássico de couro', 'Leather classic', 'Clásico de cuero', 'Classico in pelle', 'Classique en cuir'); X('Digital retrô', 'Retro digital', 'Digital retro', 'Digitale retrò', 'Digitale rétro');
  X('Esportivo de borracha', 'Rubber sport', 'Deportivo de goma', 'Sportivo in gomma', 'Sport en caoutchouc'); X('Relógio inteligente', 'Smartwatch', 'Reloj inteligente', 'Smartwatch', 'Montre connectée');
  X('Aço com mostrador azul', 'Steel with blue dial', 'Acero con esfera azul', 'Acciaio con quadrante blu', 'Acier à cadran bleu'); X('Mergulhador', 'Diver', 'De buceo', 'Subacqueo', 'Plongée');
  X('Cronógrafo', 'Chronograph', 'Cronógrafo', 'Cronografo', 'Chronographe'); X('Esqueleto (as engrenagens à mostra)', 'Skeleton (visible gears)', 'Esqueleto (engranajes a la vista)', 'Scheletrato (ingranaggi a vista)', 'Squelette (rouages visibles)');
  X('Ouro cravejado', 'Studded gold', 'Oro con incrustaciones', 'Oro tempestato', 'Or serti'); X('Choker com pedra', 'Choker with stone', 'Gargantilla con piedra', 'Choker con pietra', 'Ras-de-cou à pierre');
  X('Corrente corda', 'Rope chain', 'Cadena cordón', 'Catena a corda', 'Chaîne corde'); X('Colar de pérolas', 'Pearl necklace', 'Collar de perlas', 'Collana di perle', 'Collier de perles');
  X('Pingente de estrela', 'Star pendant', 'Colgante de estrella', 'Ciondolo a stella', 'Pendentif étoile'); X('Coração de rubi', 'Ruby heart', 'Corazón de rubí', 'Cuore di rubino', 'Cœur de rubis');
  X('Bola de ouro', 'Golden ball', 'Balón de oro', 'Pallone d’oro', 'Ballon d’or'); X('Placa camisa 10', 'Number 10 plate', 'Placa camiseta 10', 'Piastrina maglia 10', 'Plaque maillot 10');
  X('Pingente de coroa', 'Crown pendant', 'Colgante de corona', 'Ciondolo a corona', 'Pendentif couronne'); X('Medalha do leão', 'Lion medal', 'Medalla del león', 'Medaglia del leone', 'Médaille du lion');
  X('Corrente cubana', 'Cuban chain', 'Cadena cubana', 'Catena cubana', 'Chaîne cubaine'); X('Tarraxa quadrada ônix', 'Square onyx stud', 'Topo cuadrado de ónix', 'Punto luce quadrato in onice', 'Puce carrée en onyx');
  X('Argola dupla', 'Double hoop', 'Aro doble', 'Cerchio doppio', 'Double créole'); X('Pena colorida', 'Colorful feather', 'Pluma de colores', 'Piuma colorata', 'Plume colorée');
  X('Gota de esmeralda', 'Emerald drop', 'Gota de esmeralda', 'Goccia di smeraldo', 'Goutte d’émeraude'); X('Pendente longo', 'Long drop', 'Pendiente largo', 'Pendente lungo', 'Pendant long');
  X('Cruz cravejada', 'Studded cross', 'Cruz con incrustaciones', 'Croce tempestata', 'Croix sertie'); X('Argola cravejada', 'Studded hoop', 'Aro con incrustaciones', 'Cerchio tempestato', 'Créole sertie');
  X('Diamante grande', 'Large diamond', 'Diamante grande', 'Diamante grande', 'Grand diamant');
  const NOME = { tat: X('Tinta Viva', 'Living Ink', 'Tinta Viva', 'Inchiostro Vivo', 'Encre Vive'), joa: X('Brilho Raro', 'Rare Shine', 'Brillo Raro', 'Brillo Raro', 'Éclat Rare') };
  const PROF = { tat: 'Dante', joa: 'Valentina' };
  const SIGLA = { brinco: 'b', colar: 'c', oculos: 'o', relogio: 'r' };
  // (8.1.10) os lugares do corpo: a parte, o lado e a face
  const TL = { braco: X('BRAÇO', 'ARM', 'BRAZO', 'BRACCIO', 'BRAS'), perna: X('PERNA', 'LEG', 'PIERNA', 'GAMBA', 'JAMBE'), d: X('DIREITO', 'RIGHT', 'DERECHO', 'DESTRO', 'DROIT'), e: X('ESQUERDO', 'LEFT', 'IZQUIERDO', 'SINISTRO', 'GAUCHE'), dp: X('DIREITA', 'RIGHT', 'DERECHA', 'DESTRA', 'DROITE'), ep: X('ESQUERDA', 'LEFT', 'IZQUIERDA', 'SINISTRA', 'GAUCHE'),
    F: X('FRENTE', 'FRONT', 'FRENTE', 'DAVANTI', 'DEVANT'), fora: X('FORA', 'OUTER', 'AFUERA', 'FUORI', 'EXTÉRIEUR'), T: X('TRÁS', 'BACK', 'ATRÁS', 'DIETRO', 'ARRIÈRE'), I: X('DENTRO', 'INNER', 'ADENTRO', 'DENTRO', 'INTÉRIEUR'),
    volta: X('Dá a volta inteira: ocupa os quatro lugares.', 'Wraps all the way around: takes all four spots.', 'Da toda la vuelta: ocupa los cuatro lugares.', 'Fa tutto il giro: occupa i quattro punti.', 'Fait tout le tour : occupe les quatre endroits.'), cobre: X('Cobre: {0}.', 'Covers: {0}.', 'Cubre: {0}.', 'Copre: {0}.', 'Recouvre : {0}.'), livre: X('Lugar livre.', 'Free spot.', 'Lugar libre.', 'Punto libero.', 'Endroit libre.'),
    voltar: X('VOLTAR', 'BACK', 'VOLVER', 'INDIETRO', 'RETOUR'), so1: X('Aqui cabe uma só.', 'Only one fits here.', 'Aquí cabe una sola.', 'Qui ce ne sta una sola.', 'Ici, une seule tient.') };
  const LUGS = LUGARES_FACE.map((L) => L.k).concat(['tp', 'tc']), LASER = 600;   // (8.1.10) 16 lugares nos braços e nas pernas (jogo.js: LUGARES_FACE), o peito e as costas
  // (8.0.48, pedido do Herick) tp = o peito, tc = as costas (pintadas no atlas do boneco: jogo.js, pintarTatTronco)
  // ---- as falas ({0} = o nome do jogador, {1} = o clube, {2} = o adversário do último jogo)
  const VEND = {
    tat: {
      oi: [X('Chega mais. Aqui a pele vira tela.', 'Come on in. Here, skin becomes canvas.', 'Pasa. Aquí la piel se vuelve lienzo.', 'Entra pure. Qui la pelle diventa tela.', 'Entre. Ici, la peau devient une toile.'),
        X('Cada desenho daqui eu fiz à mão. Escolhe com calma.', 'I drew every design here by hand. Take your time.', 'Cada diseño de aquí lo hice a mano. Elige con calma.', 'Ogni disegno qui l’ho fatto a mano. Scegli con calma.', 'Chaque dessin ici, je l’ai fait à la main. Prends ton temps.'),
        X('Tatuagem boa é a que conta uma história. Qual é a sua?', 'A good tattoo tells a story. What’s yours?', 'Un buen tatuaje cuenta una historia. ¿Cuál es la tuya?', 'Un bel tatuaggio racconta una storia. Qual è la tua?', 'Un bon tatouage raconte une histoire. C’est quoi la tienne ?')],
      manha: [X('Cedo assim? Melhor: a mão está firme.', 'This early? Even better: my hand is steady.', '¿Tan temprano? Mejor: la mano está firme.', 'Così presto? Meglio: la mano è ferma.', 'Si tôt ? Tant mieux : la main est sûre.')],
      tarde: [X('Boa tarde. A agulha está quente.', 'Good afternoon. The needle is warmed up.', 'Buenas tardes. La aguja está caliente.', 'Buon pomeriggio. L’ago è caldo.', 'Bon après-midi. L’aiguille est chaude.')],
      noite: [X('Noite é a melhor hora para tatuar. Sem pressa.', 'Night is the best time to tattoo. No rush.', 'La noche es la mejor hora para tatuar. Sin prisa.', 'La notte è il momento migliore per tatuare. Senza fretta.', 'La nuit, c’est le meilleur moment pour tatouer. Sans se presser.')],
      prova: [X('Esse fica bonito com o seu tom de pele.', 'That one looks great with your skin tone.', 'Ese queda bonito con tu tono de piel.', 'Questo sta bene col tuo colore di pelle.', 'Celui-là va bien avec ta couleur de peau.'),
        X('Esse é dos mais trabalhosos. Vale cada hora.', 'That one is among the hardest. Worth every hour.', 'Ese es de los más trabajosos. Vale cada hora.', 'È tra i più lavorati. Vale ogni ora.', 'C’est un des plus longs à faire. Il vaut chaque heure.'),
        X('Na perna aparece mais quando você joga de calção.', 'On the leg it shows more when you play in shorts.', 'En la pierna se ve más cuando juegas de pantalón corto.', 'Sulla gamba si vede di più quando giochi in pantaloncini.', 'Sur la jambe, ça se voit plus quand tu joues en short.')],
      compra: [X('Pronto. Agora não esquece: pomada e nada de sol por uns dias.', 'Done. Don’t forget: ointment and no sun for a few days.', 'Listo. No olvides: pomada y nada de sol por unos días.', 'Fatto. Non dimenticare: pomata e niente sole per qualche giorno.', 'Voilà. N’oublie pas : pommade et pas de soleil pendant quelques jours.'),
        X('Ficou do jeito que eu imaginei. Uma das minhas melhores.', 'It came out just as I pictured it. One of my best.', 'Quedó como lo imaginé. Uno de mis mejores.', 'È venuto come lo immaginavo. Uno dei miei migliori.', 'C’est exactement comme je l’imaginais. Un de mes meilleurs.')],
      semGrana: [X('Esse fica para o próximo salário. A agulha espera.', 'That one waits for the next paycheck. The needle can wait.', 'Ese queda para el próximo sueldo. La aguja espera.', 'Questo aspetta il prossimo stipendio. L’ago può aspettare.', 'Celui-là attendra la prochaine paie. L’aiguille peut attendre.')],
      tarde: [X('A essa hora não dá para começar uma dessas. Volta amanhã cedo que eu reservo a maca.', 'It’s too late to start one of these. Come back tomorrow morning and I’ll save the table.', 'A esta hora no da para empezar uno de estos. Vuelve mañana temprano y te reservo la camilla.', 'A quest’ora non si può iniziare uno così. Torna domani presto e ti tengo il lettino.', 'À cette heure, on ne peut pas commencer celui-là. Reviens demain matin, je te garde la table.')],
      laser: [X('O laser apaga, mas arde. Aguenta firme.', 'The laser erases it, but it stings. Hang in there.', 'El láser lo borra, pero arde. Aguanta.', 'Il laser cancella, ma brucia. Resisti.', 'Le laser efface, mais ça pique. Tiens bon.')],
      tchau: [X('Volta quando quiser outra. Pele boa não fica vazia.', 'Come back for another one. Good skin doesn’t stay empty.', 'Vuelve cuando quieras otro. La buena piel no se queda vacía.', 'Torna quando ne vuoi un altro. La pelle buona non resta vuota.', 'Reviens pour un autre. Une belle peau ne reste pas vide.')],
    },
    joa: {
      oi: [X('Bem-vindo à Brilho Raro.|Bem-vinda à Brilho Raro.', 'Welcome to Rare Shine.|Welcome to Rare Shine.', 'Bienvenido a Brillo Raro.|Bienvenida a Brillo Raro.', 'Benvenuto da Brillo Raro.|Benvenuta da Brillo Raro.', 'Bienvenue chez Éclat Rare.|Bienvenue chez Éclat Rare.'),
        X('Tudo aqui é peça única. Fique à vontade para provar.', 'Everything here is one of a kind. Feel free to try things on.', 'Todo aquí es pieza única. Pruébate lo que quieras.', 'Qui è tutto pezzo unico. Prova pure quello che vuoi.', 'Tout ici est une pièce unique. Essaie ce que tu veux.'),
        X('O espelho é seu. Eu trago o que você quiser ver.', 'The mirror is yours. I’ll bring whatever you want to see.', 'El espejo es tuyo. Te traigo lo que quieras ver.', 'Lo specchio è tuo. Ti porto quello che vuoi vedere.', 'Le miroir est à toi. Je t’apporte ce que tu veux voir.')],
      manha: [X('Bom dia! Café ou água com gás enquanto escolhe?', 'Good morning! Coffee or sparkling water while you choose?', '¡Buenos días! ¿Café o agua con gas mientras eliges?', 'Buongiorno! Caffè o acqua frizzante mentre scegli?', 'Bonjour ! Café ou eau gazeuse pendant que tu choisis ?')],
      tarde: [X('Boa tarde. Chegaram relógios novos hoje.', 'Good afternoon. New watches arrived today.', 'Buenas tardes. Hoy llegaron relojes nuevos.', 'Buon pomeriggio. Oggi sono arrivati orologi nuovi.', 'Bon après-midi. Des nouvelles montres sont arrivées aujourd’hui.')],
      noite: [X('Boa noite. Vai a algum evento? Tenho a peça certa.', 'Good evening. Going to an event? I have the right piece.', 'Buenas noches. ¿Vas a algún evento? Tengo la pieza justa.', 'Buonasera. Vai a un evento? Ho il pezzo giusto.', 'Bonsoir. Tu vas à un événement ? J’ai la pièce qu’il faut.')],
      prova: [X('Esse realça muito o seu rosto.', 'That really brings out your face.', 'Ese realza mucho tu cara.', 'Questo valorizza molto il tuo viso.', 'Celle-là met vraiment ton visage en valeur.'),
        X('Clássico. Combina com terno e com uniforme.', 'Classic. Goes with a suit and with a kit.', 'Clásico. Combina con traje y con uniforme.', 'Classico. Sta bene col completo e con la divisa.', 'Classique. Ça va avec un costume et avec le maillot.'),
        X('Os fotógrafos vão reparar nesse.', 'The photographers will notice that one.', 'Los fotógrafos van a notar ese.', 'I fotografi lo noteranno.', 'Les photographes vont le remarquer.')],
      compra: [X('Excelente escolha. Vou embrulhar a caixa para você.', 'Excellent choice. I’ll wrap the box for you.', 'Excelente elección. Te envuelvo la caja.', 'Ottima scelta. Ti incarto la scatola.', 'Excellent choix. Je t’emballe la boîte.'),
        X('Ficou perfeito. Já pode sair usando.', 'It’s perfect. You can wear it right away.', 'Quedó perfecto. Ya puedes salir con él.', 'È perfetto. Puoi uscire già con addosso.', 'C’est parfait. Tu peux le porter tout de suite.')],
      semGrana: [X('Posso guardar essa para você até a próxima visita.', 'I can hold that one for you until your next visit.', 'Puedo guardarte esa hasta la próxima visita.', 'Posso tenertelo da parte fino alla prossima visita.', 'Je peux te la mettre de côté jusqu’à ta prochaine visite.')],
      tchau: [X('Volte sempre. A vitrine muda toda semana.', 'Come back anytime. The display changes every week.', 'Vuelve siempre. La vitrina cambia cada semana.', 'Torna quando vuoi. La vetrina cambia ogni settimana.', 'Reviens quand tu veux. La vitrine change chaque semaine.')],
    },
  };
  // quando reconhece (pela popularidade no clube): muito famoso, conhecido, e o último jogo
  const RECON = {
    muito: [X('Não acredito! O {0} aqui na loja! Posso tirar uma foto depois?|Não acredito! A {0} aqui na loja! Posso tirar uma foto depois?', 'No way! {0} here in my shop! Can I take a photo later?|No way! {0} here in my shop! Can I take a photo later?', '¡No lo creo! ¡{0} aquí en la tienda! ¿Puedo sacarme una foto después?|¡No lo creo! ¡{0} aquí en la tienda! ¿Puedo sacarme una foto después?', 'Non ci credo! {0} qui nel negozio! Posso fare una foto dopo?|Non ci credo! {0} qui nel negozio! Posso fare una foto dopo?', 'C’est pas vrai ! {0} ici dans ma boutique ! Je peux faire une photo après ?|C’est pas vrai ! {0} ici dans ma boutique ! Je peux faire une photo après ?'),
      X('O {1} inteiro fala de você. Hoje o café é por conta da casa.|O {1} inteiro fala de você. Hoje o café é por conta da casa.', 'The whole {1} talks about you. The coffee’s on the house today.|The whole {1} talks about you. The coffee’s on the house today.', 'Todo el {1} habla de ti. Hoy el café corre por cuenta de la casa.|Todo el {1} habla de ti. Hoy el café corre por cuenta de la casa.', 'Tutto il {1} parla di te. Oggi il caffè lo offre la casa.|Tutto il {1} parla di te. Oggi il caffè lo offre la casa.', 'Tout le {1} parle de toi. Aujourd’hui le café est offert.|Tout le {1} parle de toi. Aujourd’hui le café est offert.')],
    conhecido: [X('Espera... você não joga no {1}? Já te vi na TV!', 'Wait... don’t you play for {1}? I’ve seen you on TV!', 'Espera... ¿no juegas en el {1}? ¡Te vi en la tele!', 'Aspetta... non giochi nel {1}? Ti ho visto in TV!', 'Attends... tu ne joues pas au {1} ? Je t’ai vu à la télé !'),
      X('Eu te conheço de algum lugar... É do {1}, né?', 'I know you from somewhere... You’re from {1}, right?', 'Te conozco de algún lado... Eres del {1}, ¿no?', 'Ti conosco da qualche parte... Sei del {1}, vero?', 'Je te connais de quelque part... Tu es du {1}, non ?')],
    gol: [X('Vi o jogo contra o {2}. Que partida!', 'I watched the game against {2}. What a match!', 'Vi el partido contra el {2}. ¡Qué partido!', 'Ho visto la partita contro il {2}. Che partita!', 'J’ai vu le match contre {2}. Quel match !')],
  };
  const CLI_REC = [X('É o {0}!|É a {0}!', 'That’s {0}!|That’s {0}!', '¡Es {0}!|¡Es {0}!', 'È {0}!|È {0}!', 'C’est {0} !|C’est {0} !'), X('Olha quem está aqui... o jogador do {1}!|Olha quem está aqui... a jogadora do {1}!', 'Look who’s here... the {1} player!|Look who’s here... the {1} player!', 'Mira quién está aquí... ¡el jugador del {1}!|Mira quién está aquí... ¡la jugadora del {1}!', 'Guarda chi c’è... il giocatore del {1}!|Guarda chi c’è... la giocatrice del {1}!', 'Regarde qui est là... le joueur du {1} !|Regarde qui est là... la joueuse du {1} !'),
    X('Será que é ele mesmo? Acho que é!|Será que é ela mesma? Acho que é!', 'Is that really him? I think it is!|Is that really her? I think it is!', '¿Será él de verdad? ¡Creo que sí!|¿Será ella de verdad? ¡Creo que sí!', 'Sarà proprio lui? Credo di sì!|Sarà proprio lei? Credo di sì!', 'C’est vraiment lui ? Je crois bien !|C’est vraiment elle ? Je crois bien !')];
  const FALA_JOG = [X('Ficou brabo!', 'Looks awesome!', '¡Quedó brutal!', 'È venuto fortissimo!', 'C’est trop stylé !'), X('Agora sim. Do jeito que eu queria.', 'Now we’re talking. Just how I wanted it.', 'Ahora sí. Como lo quería.', 'Adesso sì. Come lo volevo.', 'Voilà. Comme je le voulais.')];

  // o zumbido da máquina de tatuagem (o áudio do jogo; curto e baixo)
  function zumbido(seg) {
    const A = typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio : null; if (!A) return;
    try { const c = A.ctx, t0 = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 118; f.type = 'bandpass'; f.frequency.value = 900; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.05); g.gain.setValueAtTime(0.05, t0 + seg - 0.1); g.gain.linearRampToValueAtTime(0, t0 + seg);
      o.connect(f); f.connect(g); g.connect(A.master || c.destination); o.start(t0); o.stop(t0 + seg + 0.05); } catch (e) { /* sem som */ }
  }

  function criar(C) {
    const api = C.api, S = api.S, T = C.T, t = C.t, M = C.M, EV = C.est || null;   // (8.4.22) EV: o estúdio da VIOLETA na cidadezinha (irmaos.js) usa este mesmo painel e a mesma sessão, com as falas, os preços, a lista e a tatuadora dela
    const VENDE = EV ? { tat: EV.falas } : VEND, PROFS = EV ? { tat: EV.nome } : PROF, NOMES = EV ? { tat: EV.titulo } : NOME, QUEM = EV ? EV.quem : 'mtAt', precoT = (A) => (EV ? EV.preco(A) : A.preco), PRECO_LASER = EV ? EV.laser : LASER, ROUPA_TAT = EV ? { tatua: true } : { intima: true };
    const L = { re: null, painel: null, prof: null, antes: null, falaV: '', tCli: 0, nRec: 0, tatuando: false, tT: 0, maquina: null, atOculto: null };
    const som = () => { try { api.som(); } catch (e) { /* sem som */ } };
    const mil = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
    const fem = () => PERSONAGEM.genero === 'F';
    const fmt = (k, ...a) => t(k, ...a);   // o t do metropole já escolhe a forma feminina ("|") pelo jogador
    const ap = () => (PERSONAGEM.aparencia || (PERSONAGEM.aparencia = {}));
    const nomeJog = () => PERSONAGEM.apelido || PERSONAGEM.nome || '';
    const clube = () => { try { const I = C.info(); return (I && I.time && I.time.nome) || ''; } catch (e) { return ''; } };
    // a popularidade do jogador no clube (0 a 100): quem reconhece e de que jeito
    function fama() { try { const s = S(), P = s.dados.pro, sb = s.serieb; return P && P.clube && sb && sb.popularidade ? sb.popularidade.valor(P.clube) : 0; } catch (e) { return 0; } }
    const ultJogo = () => { try { const sb = C.SB(), R = sb && sb.resenha ? sb.resenha() : null; return R && R.hist && R.hist.length ? R.hist[R.hist.length - 1] : null; } catch (e) { return null; } };
    const ult = {}, semRepetir = (Lp, k) => { const ops = Lp.length > 1 ? Lp.filter((x) => x !== ult[k]) : Lp, r = pick(ops); ult[k] = r; return r; };
    const falaV = (ev) => fmt(semRepetir(VENDE[L.re.vit][ev], L.re.vit + ev));
    // ---- o que ele tem (o mesmo lugar da Tati: dados.acessorios)
    function DA() { const d = S().dados; if (!d.acessorios || !Array.isArray(d.acessorios.tem)) d.acessorios = { tem: [], tats: [], uso: {}, metal: {}, t: {} }; const A = d.acessorios; if (!A.uso) A.uso = {}; if (!A.metal) A.metal = {}; if (!A.t) A.t = {}; if (!Array.isArray(A.tats)) A.tats = []; if (!A.cor) A.cor = {}; return A; }
    function enfeitesDe(D) {
      const E = {}, tt = {}; for (const sg of ['b', 'c', 'l', 'o', 'r']) { const k = D.uso[sg], A = k && ACESSORIO_POR_K[k]; if (A) E[sg] = [k, A.metal || D.metal[sg] || 'ouro']; }
      for (const lg of LUGS) if (D.t[lg] && TATUAGEM_POR_K[D.t[lg]]) { tt[lg] = D.t[lg]; if (D.cor && D.cor[lg]) (E.cor = E.cor || {})[lg] = D.cor[lg]; } if (Object.keys(tt).length) E.t = tt; return Object.keys(E).length ? E : null;
    }
    function sincronizar() { const e = enfeitesDe(DA()); if (e) ap().enfeites = e; else delete ap().enfeites; try { api.refazerJogador(); } catch (e2) { /* nada */ } }
    const provar = (E, intima) => { try { api.refazerJogador(intima ? { enfeites: E, roupa: ROUPA_TAT } : { enfeites: E }); } catch (e) { console.warn('[Estilo] provar:', e); } };

    // ---------------------------------------------------------------- OS ÍCONES (pixel art 40 x 48; as tatuagens 80 x 96)
    const cache = new Map(), hexS = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);
    function iconeAc(A) {
      if (cache.has(A.k)) return cache.get(A.k);
      const cv = document.createElement('canvas'); cv.width = 40; cv.height = 48; const g = cv.getContext('2d'), R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      const Mt = (METAL_POR_K[A.metal] || METAIS[0]).cor, P = A.pedra || '#e8f4ff';
      if (A.tipo === 'oculos') { const Ln = A.lente || '#141414', Ar = A.aro || Mt, w = A.forma === 'luxo' ? 16 : A.forma === 'esportivo' || A.forma === 'escudo' ? 34 : 14, h = A.forma === 'luxo' ? 12 : A.forma === 'redondo' ? 11 : 9;
        if (w > 30) { R(Ar, 3, 18, 34, 2); R(Ln, 3, 20, 34, h); R('#ffffff', 8, 21, 6, 2); } else for (const x0 of [4, 22]) { R(Ar, x0 - 1, 19, w + 2, h + 2); R(Ln, x0, 20, w, h); R('#ffffff', x0 + 2, 21, 3, 2); }
        R(Ar, 18, 21, 4, 2); if (A.forma === 'gatinho') { R(Ar, 1, 16, 4, 4); R(Ar, 35, 16, 4, 4); } }
      else if (A.tipo === 'relogio') { const Pu = A.puls || Mt; R(Pu, 15, 2, 10, 44); if (!A.puls) for (let y = 4; y < 46; y += 4) R('#8a8e96', 15, y, 10, 1); R(Mt, 9, 14, 22, 20); R(A.mostr || '#f4f2ec', 11, 16, 18, 16); if (A.aro) { R(A.aro, 9, 14, 22, 2); R(A.aro, 9, 32, 22, 2); }
        R(A.forma === 'digital' ? '#2a3020' : '#1c1c22', 19, 18, 2, 7); R(A.forma === 'digital' ? '#2a3020' : '#1c1c22', 20, 24, 6, 2); R(Mt, 31, 22, 3, 4); }
      else if (A.tipo === 'colar') { const cc = A.forma === 'perolas' ? '#f4f0e6' : Mt, tw = A.forma === 'cubana' ? 4 : A.forma === 'corda' ? 3 : 2;
        for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20, x = 20 + Math.cos(a) * 15, y = 6 + Math.sin(a) * (A.forma === 'choker' ? 10 : 22); R(cc, Math.round(x - tw / 2), Math.round(y), tw, tw); }
        const py = A.forma === 'choker' ? 17 : 29; if (A.forma === 'bola') { R(Mt, 15, py, 10, 10); R('#5a4010', 19, py + 3, 2, 2); } else if (A.forma === 'coracao') { R(P, 15, py, 4, 4); R(P, 21, py, 4, 4); R(P, 16, py + 3, 8, 4); R(P, 18, py + 6, 4, 3); }
        else if (A.forma === 'dez') { R(Mt, 14, py, 12, 14); R('#151515', 16, py + 3, 2, 8); R('#151515', 20, py + 3, 4, 8); R(Mt, 21, py + 5, 2, 4); } else if (A.forma === 'coroa') { R(Mt, 14, py + 3, 12, 6); for (const x of [14, 19, 24]) R(Mt, x, py, 2, 4); R(P, 19, py + 5, 2, 2); }
        else if (A.forma === 'leao') { R(Mt, 13, py, 14, 14); R('#b8861a', 16, py + 3, 8, 8); } else if (A.forma === 'estrela') { R(Mt, 19, py, 2, 12); R(Mt, 14, py + 4, 12, 2); R(Mt, 16, py + 2, 8, 6); } else if (A.forma === 'choker') { R(P, 18, py, 4, 4); } else if (A.forma !== 'cubana' && A.forma !== 'corda') R(cc, 18, py, 5, 5); }
      else { R('#e0b896', 8, 4, 14, 26); R('#c89a78', 8, 26, 10, 6);   // a orelha e o brinco do lado
        const by = 30; if (A.forma === 'argola2' || A.forma === 'argolaC') { g.strokeStyle = Mt; g.lineWidth = 2; g.strokeRect(13, by, 10, 10); if (A.forma === 'argola2') g.strokeRect(11, by - 1, 15, 14); else for (const [x, y] of [[13, by + 4], [22, by + 4], [17, by + 9]]) R('#ffffff', x, y, 2, 2); }
        else if (A.forma === 'pendente' || A.forma === 'pena' || A.forma === 'esmeralda') { R(Mt, 15, by, 3, 3); R(Mt, 16, by + 3, 1, 6); R(A.forma === 'pena' ? P : A.forma === 'esmeralda' ? P : Mt, 13, by + 9, 7, A.forma === 'pena' ? 9 : 6); }
        else if (A.forma === 'cruz') { R(Mt, 15, by, 3, 12); R(Mt, 12, by + 3, 9, 3); R('#ffffff', 16, by + 4, 1, 1); } else if (A.forma === 'coracao') { R(P, 13, by, 4, 4); R(P, 18, by, 4, 4); R(P, 14, by + 3, 7, 3); R(P, 16, by + 6, 3, 2); }
        else if (A.forma === 'estrela') { R(Mt, 15, by - 2, 3, 9); R(Mt, 12, by + 1, 9, 3); } else { R(Mt, 13, by, 8, 8); R(A.forma === 'quad' ? P : '#e8f4ff', 15, by + 2, 4, 4); } }
      g.strokeStyle = 'rgba(12,20,32,0.9)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, 39, 47); cache.set(A.k, cv); return cv;
    }
    const chaveTat = (Tt, cor) => 't' + Tt.k + (ap().pele || '') + coresTat(Tt.k, cor).join();
    function iconeTat(Tt, cor) {                                         // (8.1.4) nas cores escolhidas e com o dobro do tamanho (o desenho agora é fino)
      const k = chaveTat(Tt, cor); if (cache.has(k)) return cache.get(k);
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 192; const g = cv.getContext('2d'); g.fillStyle = ap().pele || '#c99a77'; g.fillRect(0, 0, 160, 192);
      try { const src = Tt.faixa || Tt.fechada ? voltaTatuagem(Tt.k, false, cor) : desenhoTatuagem(Tt.k, cor); if (src) { const sw = Tt.faixa || Tt.fechada ? src.width * 0.5 : src.width, sx = Tt.faixa || Tt.fechada ? src.width * 0.25 : 0, e = Math.min(152 / sw, 184 / src.height); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, sx, 0, sw, src.height, (160 - sw * e) / 2, (192 - src.height * e) / 2, sw * e, src.height * e); } } catch (e) { /* sem desenho */ }
      cache.set(k, cv); if (cache.size > 140) { for (const q of cache.keys()) if (q[0] === 't') { cache.delete(q); break; } } return cv;   // (quem troca muito de cor não enche a memória)
    }
    // a grade abre na hora: cada desenho ainda não feito entra no seu quadrinho logo depois, um por vez (fazer os 30 de uma vez travava o celular)
    const fila = []; let filando = false;
    function iconeLogo(Tt, cor) {
      if (cache.has(chaveTat(Tt, cor))) return copia(iconeTat(Tt, cor)); const cv = document.createElement('canvas'); cv.width = 160; cv.height = 192; const g = cv.getContext('2d'); g.fillStyle = ap().pele || '#c99a77'; g.fillRect(0, 0, 160, 192); fila.push([cv, Tt, cor]);
      if (!filando) { filando = true; const um = () => { let x = fila.shift(); while (x && !x[0].isConnected) x = fila.shift(); if (!x) { filando = false; return; } try { x[0].getContext('2d').drawImage(iconeTat(x[1], x[2]), 0, 0); } catch (e) { /* sem desenho */ } setTimeout(um, 16); }; setTimeout(um, 30); } return cv;
    }
    // (8.1.10) o bonequinho com a parte escolhida acesa (as costas têm a coluna marcada)
    function iconeCorpo(k, on) {
      const cv = document.createElement('canvas'); cv.width = 18; cv.height = 24; const g = cv.getContext('2d'), base = on ? '#6a5410' : '#5b7894', luz = on ? '#14202e' : '#f2c230', R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      R(base, 6, 0, 6, 6); R(k[0] === 't' ? luz : base, 5, 7, 8, 8); R(k === 'b' ? luz : base, 2, 7, 2, 8); R(k === 'b' ? luz : base, 14, 7, 2, 8); R(k === 'p' ? luz : base, 5, 16, 3, 8); R(k === 'p' ? luz : base, 10, 16, 3, 8); if (k === 'tc') R(base, 8, 8, 2, 6); if (k === 'tp') { R(base, 6, 10, 2, 1); R(base, 10, 10, 2, 1); } return cv;
    }
    const precoRetoque = (Tt) => Math.max(60, Math.round(precoT(Tt) * 0.25 / 10) * 10);   // (8.1.4) trocar as cores de uma que já está na pele custa um quarto do preço
    const copia = (cv) => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };

    // ---------------------------------------------------------------- O ATENDIMENTO: a fala de chegada (com o reconhecimento)
    function falaChegada() {
      if (EV) { L.falaV = fmt(semRepetir(EV.chegada, 'chegada')); return L.falaV; }
      const re = L.re, V = VENDE[re.vit], h = C.dd().hora, f = fama(), Lf = V.oi.concat([pick(h < 12 ? V.manha : h < 18 ? V.tarde : V.noite)]).map((k) => fmt(k));
      const u = ultJogo(), cl = clube(); let rec = '';
      if (cl && f >= 55 && Math.random() < 0.85) rec = fmt(pick(RECON.muito), nomeJog(), cl);
      else if (cl && f >= 25 && Math.random() < 0.6) rec = fmt(pick(RECON.conhecido), nomeJog(), cl);
      if (rec && u && u.adv && Math.random() < 0.5) rec += ' ' + fmt(RECON.gol[0], nomeJog(), cl, u.adv);
      if (rec) { L.falaV = rec; return rec; }
      const ops = Lf.filter((x) => x !== L.falaV), r = pick(ops.length ? ops : Lf); L.falaV = r; return r;
    }
    // ---- o painel (a HUD moderna das lojas de roupa)
    function cssEst() { if (document.getElementById('emCss')) return; const st = document.createElement('style'); st.id = 'emCss';
      st.textContent = '#rmP.em.loc .abas,#rmP.em.loc .fala,#rmP.em.loc .corpo{display:none!important}#rmP.em .det.dt{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:stretch;gap:4px;margin:0 8px 6px;padding:5px 6px}#rmP.em .dt .tt{flex:none;display:flex;gap:7px;align-items:center}#rmP.em .dt .tt canvas.tat{width:34px;height:41px}#rmP.em .dt .tt .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}#rmP.em .dt .mm{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:4px;scrollbar-width:thin}'
        + '#rmP.em .dt .ln{display:grid;gap:4px;flex:none}#rmP.em .dt .ln.pt,#rmP.em .dt .ln.fc{grid-template-columns:repeat(4,1fr)}#rmP.em .dt .ln.ld{grid-template-columns:1fr 1fr}#rmP.em .dt .ln button{position:relative;min-width:0;min-height:40px;padding:3px 1px;font-size:10px;letter-spacing:-.02em;overflow-wrap:anywhere}#rmP.em .dt .ln.pt button{min-height:44px;padding:1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}#rmP.em .dt .ln.pt canvas{width:18px;height:24px;margin:0;border:0;background:none;image-rendering:pixelated}#rmP.em .dt .ln button.on{background:#f2c230;color:#14202e;border-color:#b88a10}#rmP.em .dt .ln i.tem{position:absolute;right:3px;top:3px;width:7px;height:7px;background:#8fe04a;border:1px solid #0c1420}'
        + '#rmP.em .dt .nt{flex:none;font:600 11px/1.25 var(--font-body,sans-serif);color:#d8dee6}#rmP.em .dt .bs{flex:none;display:flex;gap:5px}#rmP.em .dt .bs button{flex:1;min-height:40px}#rmP.em .dt .bs button.pri{flex:2}'
        + '#rmP.em .det{flex:none;margin:0 10px 6px;min-height:110px;box-sizing:border-box}#rmP.em .det.nada{align-items:center;justify-content:center;color:#d8dee6}#rmP.em .lugs{display:flex;gap:4px;flex-wrap:wrap}#rmP.em .lugs button{flex:1 1 30%;min-height:40px;padding-left:2px;padding-right:2px}#rmP.em .lugs button.on{background:#f2c230;color:#14202e;border-color:#b88a10}'
        + '#rmP.em .cel canvas.tat{width:48px;height:58px;image-rendering:auto}#rmP.em .det canvas.tat{width:80px;height:96px;image-rendering:auto}#rmP.em .fala{min-height:32px;box-sizing:border-box}@media (max-height:430px){#rmP.em .det{min-height:0;padding:4px 6px}#rmP.em .det canvas{width:40px;height:48px}#rmP.em .det canvas.tat{width:48px;height:58px}}';
      st.textContent += '#rmP.em .cel.trv{opacity:.62;border-style:dashed}#rmP.em .cel.trv canvas{filter:grayscale(1) brightness(.75)}';   // (8.4.22) as que a Violeta ainda não faz para ele
      document.head.appendChild(st); }
    // a câmera da prova sai de onde ele está (mostra) e para onde olha: de frente, na distância e altura de cada peça, e deslocada para ele ficar
    // no lado esquerdo da tela (o painel fica à direita). Óculos e brinco: o rosto; colar: o peito; relógio e tatuagem: mais longe. O brinco e o
    // relógio giram um pouco o corpo para a orelha e o pulso esquerdo aparecerem.
    const ENQ = { oculos: [1.45, 1.56, 1.53, 0], brinco: [1.45, 1.56, 1.53, 0.9], colar: [1.85, 1.5, 1.32, 0], relogio: [2.3, 1.45, 1.0, -0.55], tat: [3.3, 1.55, 0.9, 0], tatB: [2.1, 1.35, 1.02, 0], tatP: [2.1, 0.95, 0.62, 0], tatT: [1.9, 1.4, 1.16, 0], tatBI: [2.5, 1.35, 1.05, 0, 0.52], tatPI: [2.4, 0.95, 0.62, 0, 0.45], revela: [3.4, 1.0, 0.5, 0] };
    const GIRO = {}; for (const lg of LUGS) GIRO[lg] = giroTatuagem(lg);   /* (8.0.48) o peito de frente e as costas viradas para a câmera */   // de três quartos, com o lado da tatuagem para a câmera (ela fica na face de fora do braço e da perna)   // revela: o corpo inteiro na metade de cima da tela (a fala tapa a de baixo)
    function camProva(tipo, giro) {
      const re = L.re; if (!re) return; const m = re.mostra, q = ENQ[tipo] || ENQ.tat, fx = Math.cos(m.yaw), fz = -Math.sin(m.yaw), rx = fz, rz = -fx, k = q[0] * (q[4] || 0.3);
      try { api.camCena({ px: m.x + fx * q[0] + rx * k, py: q[1], pz: m.z + fz * q[0] + rz * k, tx: m.x + rx * k, ty: q[2], tz: m.z + rz * k }); } catch (e) { /* nada */ }
      const J = S().jog; if (J && !L.naMaca) J.yaw = J.yawAlvo = m.yaw + (giro != null ? giro : q[3]);
    }
    const nomeLugar = (lg) => (lg[0] === 't' ? T(TX[lg]) : T(TL[lg[0] === 'p' ? 'perna' : 'braco']) + ' ' + T(TL[lg[1] + (lg[0] === 'p' ? 'p' : '')]) + ' · ' + T(TL[lg.slice(2) || 'fora']));   // BRAÇO DIREITO · FRENTE
    const posar = (lg) => { const J = S().jog; if (J && !L.naMaca) { J.poseFn = lg ? poseTatuagem(lg) : null; if (!J.poseFn && J.m) { for (const b of [J.m.bracoE, J.m.bracoD]) { b.rotation.set(0, 0, 0); usarCotovelo(b, 0, 0); } for (const p of [J.m.pernaE, J.m.pernaD]) if (p) p.rotation.z = 0; } } };   // (8.1.10) o lado de dentro: o braço ou a perna para a frente
    const planoTat = (lg) => (/e.*I$/.test(lg) ? (lg[0] === 'p' ? 'tatPI' : 'tatBI') : lg[0] === 't' ? 'tatT' : lg[0] === 'p' ? 'tatP' : 'tatB');   // (8.1.4) mais perto de onde fica cada uma, para ver o desenho
    function irEspelho() { const J = S().jog, m = L.re.mostra; J.sentado = false; J.rota = null; J.andando = J.correndo = false; J.x = m.x; J.z = m.z; J.y = 0; J.yaw = J.yawAlvo = m.yaw; }
    function abrirPainel() {
      const U = M.roupas && M.roupas._ui; if (!U) return Promise.resolve(null); U.css(); cssEst();
      const { el, bt } = U, re = L.re, vit = re.vit, tat = vit === 'tat';
      return new Promise((fim) => {
        const raiz = el('div'); raiz.id = 'rmP'; raiz.className = 'em'; const tp = el('div', 'tp'), h = el('h3', null, T(NOMES[vit])), gr = el('span', 'gr'), fala = el('div', 'fala'), abas = el('div', 'abas'), det = el('div', 'det'), corpo = el('div', 'corpo'), msg = el('div', 'msg');
        const out = { fazer: null, mudou: false }; let aba = tat ? 'tats' : 'oculos', sel = null, lug = 'bd', loc = { parte: 'b', lado: 'd', face: '' }, cores = {}, qual = 0, verCor = false, ret = false;   // (8.1.4) cores = as tintas escolhidas por desenho; verCor = o quadro mostra as tintas no lugar dos lugares; ret = retocando uma que já está na pele
        const corDe = (k) => cores[k] || TATUAGEM_POR_K[k].cores;
        const dizer = (txt) => { fala.innerHTML = ''; fala.style.display = txt ? '' : 'none'; if (!txt) return; fala.appendChild(el('b', null, (M.pais ? M.pais.nomes(PROFS[vit]) : T(PROFS[vit])) + ':')); fala.appendChild(document.createTextNode(' ' + txt)); };   // (8.0.45) sem fala do profissional a faixa some (antes repetia o "Toque num desenho...")
        const Pn = { raiz, dizer, fechar: () => { if (L.painel !== Pn) return; L.painel = null; posar(null); raiz.remove(); fim(out); } }; L.painel = Pn;
        tp.append(h, gr, bt(T(TX.fechar), Pn.fechar)); raiz.append(tp, fala, abas, det, corpo, msg); dizer(L.falaV);
        const D = DA(), mostrar = () => { provar(provaAtual(), true); camProva(planoTat(lug), GIRO[lug]); posar(lug); }, tem = (k) => (tat ? D.tats.includes(k) : D.tem.includes(k)), usando = (A) => (tat ? LUGS.some((lg) => D.t[lg] === A.k) : D.uso[SIGLA[A.tipo]] === A.k);
        const cels = new Map();
        function provaAtual() { const E = JSON.parse(JSON.stringify(enfeitesDe(D) || {})); if (!sel) return E; if (tat) { E.t = E.t || {}; E.cor = E.cor || {}; porTatuagem(E.t, E.cor, lug, sel.k, coresTat(sel.k, corDe(sel.k))); } else E[SIGLA[sel.tipo]] = [sel.k, sel.metal]; return E; }
        function lugarDe() { lug = loc.parte === 'tp' || loc.parte === 'tc' ? loc.parte : loc.parte + loc.lado + (daVolta(sel) ? '' : loc.face); return lug; }
        function escolher(A) { if (tat) { ret = false; verCor = false; qual = 0; sel = A; lugarDe(); msg.textContent = ''; mostrar(); detalhe(); return; } ret = false; verCor = false; const a = cels.get(sel && sel.k); if (a) a.classList.remove('sel'); sel = A; const b = cels.get(A.k); if (b) b.classList.add('sel'); msg.textContent = ''; provar(provaAtual(), tat); camProva(tat ? planoTat(lug) : A.tipo, tat ? GIRO[lug] : null); if (Math.random() < 0.6) dizer(falaV('prova')); detalhe(); }
        function comprar() {
          const A = sel; if (!A) return; if (tat && C.dd().hora + (ret ? 1 : horasDe(A, lug)) > (EV ? EV.ate : 23.2)) { msg.textContent = falaV('tarde'); return; }   // não começa uma sessão que acabaria depois da hora de ir para casa
          if (!C.pagar(ret ? precoRetoque(A) : precoT(A))) { msg.textContent = T(TX.semGrana); dizer(falaV('semGrana')); return; }
          if (tat) { out.fazer = { k: A.k, lug, cor: coresTat(A.k, corDe(A.k)), ret }; Pn.fechar(); return; }   // a tatuagem: a sessão na maca (o estúdio cuida do resto)
          if (!D.tem.includes(A.k)) D.tem.push(A.k); D.uso[SIGLA[A.tipo]] = A.k; out.mudou = true; try { Espectros.mover('confiante', 1, 'acessório novo'); } catch (e) { /* ok */ }
          sincronizar(); C.gravar(); dizer(falaV('compra')); desenha();
        }
        function usar() { D.uso[SIGLA[sel.tipo]] = sel.k; out.mudou = true; sincronizar(); C.gravar(); desenha(); }
        function tirar() { if (tat) return; delete D.uso[SIGLA[sel.tipo]]; out.mudou = true; sincronizar(); C.gravar(); desenha(); }
        function laser(lg) { if (!C.pagar(PRECO_LASER)) { msg.textContent = T(TX.semGrana); return; } delete D.t[lg]; delete D.cor[lg]; out.mudou = true; sincronizar(); provar(enfeitesDe(D), true); C.gravar(); dizer(falaV('laser')); sel = null; desenha(); }
        // (8.1.10, pedido do Herick: "a HUD da tatuagem está feia e confusa") O QUADRO DO LUGAR ocupa o painel: a parte do corpo (com o desenho dela), o lado e a face; embaixo, CORES e FAZER
        function quadroTat() {
          det.innerHTML = ''; det.className = 'det dt'; det.style.cssText = ''; const topo = el('div', 'tt'), ic = copia(iconeTat(sel, corDe(sel.k))), tx = el('div', 'tx'); ic.className = 'tat';
          const sai = () => { posar(null); if (verCor && !ret) { verCor = false; mostrar(); detalhe(); return; } sel = null; ret = false; verCor = false; msg.textContent = ''; provar(enfeitesDe(D), true); camProva('tat'); desenha(); };
          tx.append(el('b', null, T(sel.nome)), el('span', 'pr', t(TX.fk, mil(ret ? precoRetoque(sel) : precoT(sel))) + (ret ? '' : ' · ' + t(TX.horas, horasDe(sel, lug))))); topo.append(ic, tx, bt(T(TL.voltar), sai)); det.appendChild(topo);
          const meio = el('div', 'mm'); det.appendChild(meio); const bs = el('div', 'bs');
          if (verCor) { meio.appendChild(el('span', 'nt', nomeLugar(lug))); meio.appendChild(seletorTintas({ k: sel.k, cores: corDe(sel.k), qual }, (c, q) => { const mesma = coresIguais(c, corDe(sel.k)); cores[sel.k] = c; qual = q; som(); if (!mesma) provar(provaAtual(), true); detalhe(); })); }
          else {
            const lin = (cls) => { const g = el('div', 'ln ' + cls); meio.appendChild(g); return g; }, muda = (o) => { Object.assign(loc, o); lugarDe(); msg.textContent = ''; mostrar(); detalhe(); }, tronco = loc.parte[0] === 't', volta = daVolta(sel);
            const g1 = lin('pt'); for (const [k, rot] of [['b', TL.braco], ['p', TL.perna], ['tp', TX.tp], ['tc', TX.tc]].slice(0, EV ? 2 : 4)) { const b = bt('', () => muda({ parte: k }), loc.parte === k ? 'on' : ''); b.append(iconeCorpo(k, loc.parte === k), el('span', null, T(rot))); g1.appendChild(b); }
            if (!tronco) { const g2 = lin('ld'), sx = loc.parte === 'p' ? 'p' : ''; for (const k of ['d', 'e']) g2.appendChild(bt(T(TL[k + sx]), () => muda({ lado: k }), loc.lado === k ? 'on' : '')); }
            if (!tronco && !volta) { const g3 = lin('fc'); for (const f of FACES_TATUAGEM) { const q = loc.parte + loc.lado + f, b = bt(T(TL[f || 'fora']), () => muda({ face: f }), loc.face === f ? 'on' : ''); if (D.t[q]) b.appendChild(el('i', 'tem')); g3.appendChild(b); } }
            const m = lug.slice(0, 2), oc = (volta && !tronco ? FACES_TATUAGEM.map((f) => m + f) : [lug].concat(!tronco && daVolta(TATUAGEM_POR_K[D.t[m]]) && !(TATUAGEM_POR_K[D.t[m]].fechada && loc.face === 'I') ? [m] : [])).filter((q, i, a) => D.t[q] && TATUAGEM_POR_K[D.t[q]] && a.indexOf(q) === i).map((q) => T(TATUAGEM_POR_K[D.t[q]].nome));
            det.appendChild(el('span', 'nt', (volta && !tronco ? T(TL.volta) + ' ' : '') + (oc.length ? t(TL.cobre, oc.join(', ')) : volta && !tronco ? '' : tronco ? T(TL.so1) : T(TL.livre))));
          }
          if (!verCor) bs.appendChild(bt(T(TX_TINTA.cores), () => { verCor = true; detalhe(); })); const b = bt(ret ? T(TX_TINTA.retocar) : T(TX.fazer), comprar, 'pri'); if (ret) b.disabled = coresIguais(coresTat(sel.k, D.cor[lug]), coresTat(sel.k, corDe(sel.k))); bs.appendChild(b); det.appendChild(bs);
        }
        function detalhe() {
          raiz.classList.toggle('loc', !!(tat && sel)); if (tat && sel) { quadroTat(); return; }
          det.innerHTML = ''; det.className = 'det' + (sel ? '' : ' nada'); det.style.display = tat && aba === 'suas' && !ret ? 'none' : '';   // nas suas tatuagens cada uma tem o seu botão do laser
          corpo.style.display = ''; if (!sel) { det.style.display = 'none'; fala.style.display = fala.childNodes.length ? '' : 'none'; return; }   // (8.0.45, pedido do Herick) sem nada escolhido o quadro "Toque num desenho..." não existe: a lista fica com o espaço todo, e o quadro (o desenho, o lugar, o botão) só abre depois do toque
          const tx = el('div', 'tx'), dono = tem(sel.k), uso = usando(sel), ic = copia(tat ? iconeTat(sel, corDe(sel.k)) : iconeAc(sel)); if (tat) ic.className = 'tat'; det.appendChild(ic);
          tx.appendChild(el('b', null, T(sel.nome))); tx.appendChild(el('span', 'pr', !tat && dono ? T(TX.ehSua) : t(TX.fk, mil(ret ? precoRetoque(sel) : precoT(sel))) + (tat && !ret ? ' · ' + t(TX.horas, horasDe(sel, lug)) : '')));
          fala.style.display = tat && verCor ? 'none' : fala.childNodes.length ? '' : 'none'; det.style.flexWrap = tat && verCor ? 'wrap' : ''; corpo.style.display = tat && verCor ? 'none' : '';   // escolhendo a cor, a fala e a lista saem: o quadro inteiro cabe na tela
          const tintas = tat && verCor ? seletorTintas({ k: sel.k, cores: corDe(sel.k), qual }, (c, q) => { const mesma = coresIguais(c, corDe(sel.k)); cores[sel.k] = c; qual = q; som(); if (!mesma) provar(provaAtual(), true); detalhe(); }) : null;   // (8.1.4) as tintas
          if (tat && !verCor) { const lg = el('div', 'lugs'); for (const q of LUGS) lg.appendChild(bt(T(TX[q]) + (D.t[q] ? ' *' : ''), () => { lug = q; provar(provaAtual(), true); camProva(planoTat(q), GIRO[q]); detalhe(); }, lug === q ? 'on' : '')); tx.appendChild(lg); }
          const bs = el('div', 'bs');
          if (tat) { if (!ret) bs.appendChild(bt(verCor ? T(TX.lugar) : T(TX_TINTA.cores), () => { verCor = !verCor; detalhe(); })); const b = bt(ret ? T(TX_TINTA.retocar) : T(TX.fazer), comprar, 'pri'); if (ret) b.disabled = coresIguais(coresTat(sel.k, D.cor[lug]), coresTat(sel.k, corDe(sel.k))); bs.appendChild(b); }
          else if (uso) { bs.appendChild(bt(T(TX.tirar), tirar)); const b = bt(T(TX.usando), () => {}, 'on'); b.disabled = true; bs.appendChild(b); }
          else if (dono) bs.appendChild(bt(T(TX.usar), usar, 'pri')); else bs.appendChild(bt(T(TX.comprar), comprar, 'pri'));
          tx.appendChild(bs); det.appendChild(tx); if (tintas) det.appendChild(tintas);
        }
        function desenha() {
          gr.textContent = t(TX.fk, mil(C.dd().fakes | 0)); abas.innerHTML = ''; corpo.innerHTML = ''; cels.clear();
          const LA = tat ? [['tats', T(TX.tats)], ['suas', T(TX.suasT)]] : [['oculos', T(TX.oculos)], ['relogio', T(TX.relogio)], ['colar', T(TX.colar)], ['brinco', T(TX.brinco)], ['suas', T(TX.suas)]];
          for (const [k, rot] of LA) abas.appendChild(bt(rot, () => { if (aba === k) return; aba = k; sel = null; ret = false; verCor = false; provar(enfeitesDe(D), tat); desenha(); corpo.scrollTop = 0; }, aba === k ? 'on' : ''));
          detalhe();
          if (tat && aba === 'suas') {   // as tatuagens de cada lugar, com o laser
            const g = el('div', 'grade'); let n = 0;
            for (const q of LUGS) { const k = D.t[q], Tt = k && TATUAGEM_POR_K[k]; if (!Tt || n > 17) continue; n++; const b = el('div', 'cel tem'); const ic = copia(iconeTat(Tt, D.cor[q])); ic.className = 'tat'; b.appendChild(ic); b.appendChild(el('span', null, nomeLugar(q))); b.appendChild(el('em', null, T(Tt.nome))); b.appendChild(bt(T(TX_TINTA.retocar) + ' (' + mil(precoRetoque(Tt)) + ')', () => { sel = Tt; lug = q; ret = true; verCor = true; qual = 0; cores[Tt.k] = coresTat(Tt.k, D.cor[q]); msg.textContent = ''; mostrar(); detalhe(); })); b.appendChild(bt(t(TX.laser, mil(LASER)), () => laser(q))); g.appendChild(b); }
            if (!n) g.appendChild(el('p', 'dica', T(TX.vazio))); corpo.appendChild(g); return;
          }
          const its = tat && EV ? EV.lista() : tat ? TATUAGENS.filter((x) => x.metro) : aba === 'suas' ? ACESSORIOS.filter((x) => x.metro && D.tem.includes(x.k)) : ACESSORIOS.filter((x) => x.metro && x.tipo === aba);
          const g = el('div', 'grade');
          for (const A of its) { const seu = tem(A.k), b = el('button', 'cel' + (sel && sel.k === A.k ? ' sel' : '') + (seu && !tat ? ' tem' : '') + (usando(A) ? ' uso' : '')); b.type = 'button'; const ic = tat ? iconeLogo(A) : copia(iconeAc(A)); if (tat) ic.className = 'tat'; b.appendChild(ic);
            b.appendChild(el('span', null, T(A.nome))); b.appendChild(el('em', null, !tat && seu ? T(TX.ehSua) : t(TX.fk, mil(precoT(A))))); const tr = EV && EV.trava(A); if (tr) { b.classList.add('trv'); b.lastChild.textContent = tr; } b.onclick = () => { som(); if (tr) { dizer(EV.falaTrava(A)); fala.style.display = ''; return; } if (!sel || sel.k !== A.k) escolher(A); }; g.appendChild(b); cels.set(A.k, b); }
          if (!its.length) g.appendChild(el('p', 'dica', T(TX.vazio))); corpo.appendChild(g);
        }
        C.raiz().appendChild(raiz); desenha();
      });
    }
    const horasDe = (Tt, lg) => (lg === 'tc' ? 6 : lg === 'tp' && (Tt.fechada || Tt.faixa || Tt.w >= 14 || Tt.h >= 16) ? 5 : Tt.fechada ? 5 : Tt.faixa ? 3 : Tt.preco >= 3000 ? 3 : 2);   // (8.0.48) as costas inteiras levam 6 horas; o peito todo, 5

    // ---------------------------------------------------------------- A SESSÃO NA MACA (o tatuador, a máquina, o zumbido, o tempo passando)
    function poeTatuador() {
      if (EV) { try { const A2 = EV.tatuadora(true, L.re); L.prof = A2; const g = new api.Geo(); g.box(0.05, 0.16, 0.05, '#2a2a2e', 0.07, -0.31, 0.04); g.box(0.03, 0.06, 0.03, '#c9ced4', 0.07, -0.41, 0.04); g.box(0.06, 0.04, 0.06, '#9a6ad8', 0.07, -0.24, 0.04); const ant = A2.m.bracoD.cotovelo || A2.m.bracoD, mq = g.malha(api.MAT); mq.position.y = A2.m.bracoD.cotovelo ? 0.3 : 0; ant.add(mq); L.maquina = mq; } catch (e) { L.prof = null; console.warn('[Estilo] Violeta:', e); } return; }
      try { const re = L.re, A2 = api.criarNPCFixo(api.apFixa(M.pais ? M.pais.semente(731, 'mtAt') : 731, 'M'), false, 1, ['#1c1c22', '#1c1c22', '#e83a8a', '#1c1c22'].map((c) => (M.pais ? M.pais.corV(c) : c)));   // (8.1.2) o mesmo tatuador do balcão
        const g = new api.Geo(); g.box(0.05, 0.16, 0.05, '#2a2a2e', 0.07, -0.31, 0.04); g.box(0.03, 0.06, 0.03, '#c9ced4', 0.07, -0.41, 0.04); g.box(0.06, 0.04, 0.06, '#e83a8a', 0.07, -0.24, 0.04);   // a máquina na mão
        const ant = A2.m.bracoD.cotovelo || A2.m.bracoD, mq = g.malha(api.MAT); mq.position.y = A2.m.bracoD.cotovelo ? 0.3 : 0; ant.add(mq); L.maquina = mq;
        A2.x = re.prof.x; A2.z = re.prof.z; A2.y = 0; A2.yaw = A2.yawAlvo = Math.atan2(-(re.cadeira.z - re.prof.z), re.cadeira.x - re.prof.x); A2.tipo = 'parado'; L.prof = A2;
        const s = S(), at = s.falantesExtra && s.falantesExtra.mtAt; s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.mtProf = { A: A2, nome: M.pais ? M.pais.nomes(PROF.tat) : PROF.tat, voz: at ? at.voz | 0 : 0 };
        if (at && at.A && at.A.m) { at.A.m.raiz.visible = false; if (at.A.blob) at.A.blob.visible = false; L.atOculto = at.A; }
      } catch (e) { L.prof = null; console.warn('[Estilo] tatuador:', e); }
    }
    function tiraTatuador() { if (EV) { L.tatuando = false; if (L.maquina && L.maquina.parent) L.maquina.parent.remove(L.maquina); L.maquina = null; if (L.prof) { L.prof = null; try { EV.tatuadora(false, L.re); } catch (e) { console.warn('[Estilo] Violeta:', e); } } return; } const s = S(); if (s.falantesExtra) delete s.falantesExtra.mtProf; if (L.atOculto) { try { L.atOculto.m.raiz.visible = true; if (L.atOculto.blob) L.atOculto.blob.visible = true; } catch (e) { /* nada */ } L.atOculto = null; }
      L.tatuando = false; if (L.prof) { try { api.descartarPessoa(L.prof); } catch (e) { /* nada */ } L.prof = null; } L.maquina = null; }
    const quemFala = () => (EV ? QUEM : L.prof && S().falantesExtra && S().falantesExtra.mtProf ? 'mtProf' : 'mtAt');
    function deitar() { const J = S().jog, c = L.re.cadeira; L.naMaca = true; J.sentado = true; J.assento = c.h; J.x = c.x; J.z = c.z; J.y = 0; J.yaw = J.yawAlvo = C.SUL; J.andando = J.correndo = false; J.rota = null; }
    const ladoProf = () => (L.re.prof.x < L.re.cadeira.x ? -1 : 1);       // (8.1.2) de que lado da maca fica o tatuador (a planta pode estar espelhada)
    function levantar() { const J = S().jog, c = L.re.cadeira; L.naMaca = false; J.sentado = false; J.assento = 0; J.x = c.x - 0.9 * ladoProf(); J.z = c.z + 0.9; J.yaw = J.yawAlvo = C.SUL; }
    async function sessaoTatuagem(fz) {
      const re = L.re, Tt = TATUAGEM_POR_K[fz.k], h = fz.ret ? 1 : horasDe(Tt, fz.lug), c = re.cadeira;
      await api.preto(true, 300); deitar(); poeTatuador(); provar(enfeitesDe(DA()), true);
      api.camCena({ px: c.x - 0.2 * ladoProf(), py: 2.2, pz: c.z + 3.2, tx: c.x + 0.45 * ladoProf(), ty: 0.62, tz: c.z }); L.tatuando = true;   // (8.0.45, defeito visto pelo Herick: "o tatuador me atravessa") a câmera vem da frente da maca: ele de um lado, o tatuador do outro (antes vinha de lado e um corpo tapava o outro)
      L.tT = 0; await api.preto(false, 300);
      try { await api.fala(quemFala(), fmt(pick([X('Respira fundo. Vai beliscar um pouco no começo.', 'Take a deep breath. It’ll sting a little at first.', 'Respira hondo. Va a picar un poco al principio.', 'Respira a fondo. All’inizio pizzicherà un po’.', 'Respire un bon coup. Ça va piquer un peu au début.'), X('Fica paradinho que eu cuido do resto.|Fica paradinha que eu cuido do resto.', 'Stay still and I’ll take care of the rest.|Stay still and I’ll take care of the rest.', 'Quédate quieto, que yo me encargo del resto.|Quédate quieta, que yo me encargo del resto.', 'Stai fermo che al resto penso io.|Stai ferma che al resto penso io.', 'Ne bouge pas, je m’occupe du reste.|Ne bouge pas, je m’occupe du reste.')]))); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
      for (let k = 0; k < 3; k++) { zumbido(1.2); await api.esperar(1500); }
      await api.preto(true, 450); const D = DA(); fz.lug = porTatuagem(D.t, D.cor, fz.lug, fz.k, fz.cor && !coresIguais(fz.cor, Tt.cores) ? fz.cor : null); if (!D.tats.includes(fz.k)) D.tats.push(fz.k);
      try { api.tickHorario(h / api.H_POR_S); } catch (e) { /* o tempo do jogo */ } try { Espectros.mover('confiante', 2, 'tatuagem nova'); } catch (e) { /* ok */ }
      sincronizar(); C.gravar(); if (EV && EV.fez) EV.fez(Tt); L.tatuando = false; tiraTatuador(); levantar(); irEspelho(); provar(enfeitesDe(D), true); camProva('revela', GIRO[fz.lug]); L.falaV = falaV('oi');
      await api.esperar(200); await api.preto(false, 450);
      try { await api.fala(QUEM, falaV('compra')); await api.fala('jog', fmt(pick(FALA_JOG))); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
      await api.esperar(900); posar(fz.lug); camProva(planoTat(fz.lug), GIRO[fz.lug]);
    }
    // quem veio junto (companhia.js) espera atrás da câmera durante a prova e a sessão, olhando para ele (não entra na frente)
    function guardarPar(on) {
      const A = M.comp && M.comp.ator && M.comp.ator(); if (!A) return;
      if (!on) { A.tipo = 'comp'; A.rota = null; M.comp.prender(false); return; }
      const m = L.re.mostra, fx = Math.cos(m.yaw), fz = -Math.sin(m.yaw); M.comp.prender(true); A.sentado = false; A.andando = false; A.rota = null;
      A.x = m.x + fx * 4.1; A.z = m.z + fz * 4.1; A.yaw = A.yawAlvo = Math.atan2(-(m.z - A.z), m.x - A.x);
    }
    async function atender() {
      const re = L.re; if (!re || L.painel || L.ocupado) return; L.ocupado = true;
      if (M.roupas && M.roupas._L) M.roupas._L.sessao = true;   // os clientes saem de perto de onde ele vai provar (R.mtEst.reserva)
      try {
        try { await api.fala(QUEM, falaChegada()); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
        L.antes = JSON.stringify(ap().enfeites || null);
        await api.preto(true, 300); try { if (M.roupas && M.roupas.abrirEspaco) M.roupas.abrirEspaco(re.mostra.x + Math.cos(re.mostra.yaw) * 1.4, re.mostra.z - Math.sin(re.mostra.yaw) * 1.4, 2.6); } catch (e) { console.warn('[Estilo] espaço:', e); }   // (8.1.10) ninguém fica entre ele e a câmera nem encostado nele
        try { api.esconderHud(true); } catch (e) { /* nada */ }
        irEspelho(); camProva(re.vit === 'tat' ? 'tat' : 'oculos'); guardarPar(true); provar(enfeitesDe(DA()), re.vit === 'tat');
        await api.preto(false, 300);
        let res = await abrirPainel();
        while (res && res.fazer && L.re) { await sessaoTatuagem(res.fazer); if (!L.re) break; res = await abrirPainel(); }
      } catch (e) { console.warn('[Estilo] atendimento:', e); }
      finally {
        if (L.painel) L.painel.fechar(); posar(null); if (M.roupas && M.roupas._L) M.roupas._L.sessao = false; guardarPar(false);
        if (L.re) { await api.preto(true, 250); tiraTatuador(); if (L.naMaca) levantar(); sincronizar(); api.camCena(null); try { api.esconderHud(false); } catch (e) { /* nada */ } await api.preto(false, 250); } else { tiraTatuador(); api.camCena(null); }
        L.antes = null; L.ocupado = false;
      }
      if (EV && EV.fim) { try { await EV.fim(); } catch (e) { console.warn('[Estilo] fim:', e); } return; }
      if (!L.re) return;
      try { await api.fala(QUEM, falaV('tchau')); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
    }
    // ---------------------------------------------------------------- os clientes que reconhecem (um balão de vez em quando)
    function tickRec(dt) {
      if ((L.tCli -= dt) > 0 || L.nRec >= 2 || L.painel || L.ocupado) return; L.tCli = rnd(14, 24);
      const f = fama(), cl = clube(); if (!cl || f < 20 || Math.random() > f / 100 + 0.15 || !api.balao) return;
      const cli = (M.roupas && M.roupas._L && M.roupas._L.cli) || [], J = S().jog, perto = cli.filter((c) => c.e === 'olha' && Math.hypot(c.A.x - J.x, c.A.z - J.z) < 4.5);
      if (!perto.length) return; const c = pick(perto); L.nRec++;
      try { api.balao(c.A, T(TX.cliente), fmt(pick(CLI_REC), nomeJog(), cl), { seg: 2.8, gesto: true }); c.A.yawAlvo = Math.atan2(-(J.z - c.A.z), J.x - c.A.x); } catch (e) { /* sem balão */ }
    }
    function entrou(R) { saiu(); L.re = R.mtEst || null; L.falaV = ''; L.tCli = rnd(8, 14); L.nRec = 0; }
    function saiu() {
      if (L.painel) L.painel.fechar();
      if (L.naMaca) { const J = S().jog; if (J) { J.sentado = false; J.assento = 0; } L.naMaca = false; }
      if (L.antes != null) { try { sincronizar(); } catch (e) { /* nada */ } L.antes = null; try { api.esconderHud(false); } catch (e) { /* nada */ } }
      tiraTatuador(); L.re = null; L.ocupado = false;
    }
    // a cada quadro: os braços do tatuador trabalhando (a máquina tremendo) e os clientes que reconhecem
    function tick(dt) {
      if (!L.re) return;
      const A = L.prof;
      if (L.tatuando && A && A.m) { L.tT += dt; const m = A.m, tt = L.tT; m.bracoD.rotation.z = 1.1 + Math.sin(tt * 1.3) * 0.08; m.bracoD.rotation.x = -0.25; m.bracoE.rotation.z = 0.9; m.bracoE.rotation.x = 0.3; if (typeof usarCotovelo === 'function') { usarCotovelo(m.bracoD, 0.1, 0.9); usarCotovelo(m.bracoE, -0.1, 0.8); } if (L.maquina) L.maquina.rotation.x = Math.sin(tt * 60) * 0.03; }
      tickRec(dt);
    }
    return { entrou, saiu, tick, atender, iconeAc, iconeTat, _L: L, _fns: { fama, enfeitesDe, DA, sincronizar } };
  }

  window.FutebolJS.registrarFase({ id: 'estiloMetro', nome: 'Tatuagem e acessórios da cidade grande', nucleoMinimo: '8.0.32', iniciar: async () => {}, criar, _tx: TX });
})();
