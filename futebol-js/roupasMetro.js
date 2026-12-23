/* =====================================================================
   FUTEBOL JS · roupasMetro.js · (8.0.9) AS TRÊS LOJAS DE ROUPA DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'roupasMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.roupas). Sem este arquivo a loja volta ao cartão antigo das peças de grife.
   - O ponto 'loja' do mapa pergunta QUAL loja (M.lojaVar): a ALFAIATARIA MONTEIRO ('alf': ternos, smokings e vestidos de gala, a mais
     cara do jogo), a RUA NOVE ('str': streetwear) e a GRIFE BRISA ('ger': a loja geral). O interior de cada uma fica no lojasMetro.js,
     que exporta em R.mtRoupas onde quem prova se mostra (mostra, cam), onde o jogador espera (olha), a porta e os pontos dos clientes.
   - AS ROUPAS: 15 por loja e por gênero, nos dados do fase2.js (ROUPAS, com loja: 2, vit e preco; as estampas novas: terno, smoking,
     grafite, college, puffer, blocos, cetim, paetê, tricô, veludo). A mesma lógica da Golaço Esportes da cidadezinha (esportiva.js):
     PROVAR veste ali na frente do espelho (ele gira para mostrar), as 4 CORES trocam na hora, COMPRAR já sai vestido e a peça vai para o
     guarda-roupa (historia.fase2.roupasLoja); SUAS ROUPAS troca entre as que já são dele (o provador da loja abre direto nessa aba).
   - A HUD é a moderna da cidade grande (azul-escuro e amarelo, como o #mtCard e os painéis da marina), com a pixel art de cada peça
     (iconeRoupa: a blusa com a estampa de verdade, as mangas e a calça, a saia ou o vestido, com contorno).
   - O PRESENTE: quem mora junto e veio junto (M.junto) pode ganhar roupa. O vendedor pergunta para quem é; ela/ele vai até o espelho,
     prova (com falas), e a comprada vira a roupa dela/dele (metro.presentes[id] = { id, cores }: o criarPar do metropole veste). Cada um
     tem as suas falas de reação (presente, o estilo que gosta, a peça cara, a prova e o comentário depois, usando).
   - OS CLIENTES: entram pela porta, andam (A* numa grade de 0,2 m, como a companhia), param em 1 a 3 pontos (olhar arara, tênis,
     espelho, sentar no sofá ou no banco) e às vezes fingem comprar no caixa e saem com a sacola. Até 3 de dia, 2 à noite, 1 de madrugada.
     (8.0.32) O mesmo motor anda com os clientes do estúdio de tatuagem e da loja de acessórios (R.mtEst); durante a prova os pontos de
     rm.reserva (padrão: o espelho) ficam livres para ele.
   - O VENDEDOR (Augusto, Nina, Bia): uma fala ao chegar (pela hora, por quem veio junto, pela peça da casa que ele está vestindo, sem
     repetir a anterior), um comentário quando ele prova, quando compra, quando é presente, quando falta dinheiro e na despedida.
   - C (o que vem do metropole.js): { api, M, T, t, dd, mt, card, avisoCard, pagar, gravar, acao, criarPar, parCasa, raiz, OESTE, LESTE, NORTE, SUL }.
   - (8.0.50) armario(o): o mesmo painel no guarda-roupa de casa (só as peças que já são dele, ou as que quem mora junto ganhou);
     o.par veste quem mora junto (o.refazer troca o boneco). roupas(f), minhas() e gravarF2() servem às surpresas do casaVida.js.
   - (8.1.10, pedido do Herick) NINGUÉM ATRAVESSA NINGUÉM: quem anda e acha um corpo no caminho para e contorna (desviarCorpo: o A* com os corpos em L.obst); quem
     senta chega e levanta pela frente do assento (frente); na prova e na sessão os outros ficam parados e abrem espaço (abrirEspaco); com ele parado na porta, ninguém entra.
   - (8.4.22) a loja do Índigo, na cidadezinha, usa este mesmo provador (C.ind, vindo do irmaos.js); falas dos três no provador.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (L) => L[Math.floor(Math.random() * L.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);

  // ------------------------------------------------------------------ os textos da HUD
  const TX = {
    guarda: X('GUARDA-ROUPA', 'WARDROBE', 'ARMARIO', 'ARMADIO', 'ARMOIRE'), guardaDe: X('GUARDA-ROUPA · {0}', 'WARDROBE · {0}', 'ARMARIO · {0}', 'ARMADIO · {0}', 'ARMOIRE · {0}'),   // (8.0.50) o guarda-roupa de casa
    catalogo: X('CATÁLOGO', 'CATALOG', 'CATÁLOGO', 'CATALOGO', 'CATALOGUE'), suas: X('SUAS ROUPAS', 'YOUR CLOTHES', 'TU ROPA', 'I TUOI VESTITI', 'TES VÊTEMENTS'),
    dele: X('ROUPAS DE {0}', '{0}’S CLOTHES', 'ROPA DE {0}', 'VESTITI DI {0}', 'VÊTEMENTS DE {0}'), presPara: X('Presente para {0}', 'Gift for {0}', 'Regalo para {0}', 'Regalo per {0}', 'Cadeau pour {0}'),
    paraQuem: X('Para quem é a roupa?', 'Who are the clothes for?', '¿Para quién es la ropa?', 'Per chi sono i vestiti?', 'Pour qui sont les vêtements ?'), paraMim: X('Para mim', 'For me', 'Para mí', 'Per me', 'Pour moi'),
    voce: X('Você tem {0} fakes', 'You have {0} fakes', 'Tienes {0} fakes', 'Hai {0} fakes', 'Tu as {0} fakes'), fk: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'),
    provar: X('PROVAR', 'TRY ON', 'PROBAR', 'PROVA', 'ESSAYER'), provando: X('PROVANDO', 'TRYING ON', 'PROBANDO', 'IN PROVA', 'ESSAYAGE'), comprar: X('COMPRAR', 'BUY', 'COMPRAR', 'COMPRA', 'ACHETER'),
    vestir: X('VESTIR', 'WEAR', 'PONER', 'INDOSSA', 'PORTER'), vestindo: X('VESTINDO', 'WEARING', 'PUESTO', 'INDOSSATO', 'PORTÉ'), ehSua: X('É sua', 'Yours', 'Es tuya', 'È tua', 'À toi'),
    deDele: X('Presente já dado', 'Already given', 'Regalo ya dado', 'Regalo già fatto', 'Cadeau déjà offert'), usarNele: X('{0} VESTE ESTA', '{0} WEARS THIS', '{0} SE PONE ESTA', '{0} INDOSSA QUESTA', '{0} PORTE CELLE-CI'),
    cores: X('CORES', 'COLORS', 'COLORES', 'COLORI', 'COULEURS'), originais: X('CORES ORIGINAIS', 'ORIGINAL COLORS', 'COLORES ORIGINALES', 'COLORI ORIGINALI', 'COULEURS D’ORIGINE'),
    c0: X('Principal', 'Main', 'Principal', 'Principale', 'Principale'), c1: X('Calça, saia ou short', 'Pants, skirt or shorts', 'Pantalón, falda o short', 'Pantaloni, gonna o short', 'Pantalon, jupe ou short'),
    c2: X('Detalhes', 'Details', 'Detalles', 'Dettagli', 'Détails'), c3: X('Estampa e gravata', 'Print and tie', 'Estampado y corbata', 'Stampa e cravatta', 'Motif et cravate'),
    fechar: X('FECHAR', 'CLOSE', 'CERRAR', 'CHIUDI', 'FERMER'), semGrana: X('Você não tem fakes suficientes.', 'You don’t have enough fakes.', 'No tienes suficientes fakes.', 'Non hai abbastanza fakes.', 'Tu n’as pas assez de fakes.'),
    comprou: X('Comprou: {0}. Já está vestindo.', 'Bought: {0}. You’re wearing it now.', 'Compraste: {0}. Ya lo llevas puesto.', 'Comprato: {0}. Lo indossi già.', 'Acheté : {0}. Tu le portes déjà.'),
    deuPres: X('Presente para {0}: {1}.', 'Gift for {0}: {1}.', 'Regalo para {0}: {1}.', 'Regalo per {0}: {1}.', 'Cadeau pour {0} : {1}.'),
    toque: X('Toque numa peça para ver de perto, provar e escolher as cores.', 'Tap a piece to see it up close, try it on and pick the colors.', 'Toca una prenda para verla de cerca, probarla y elegir los colores.', 'Tocca un capo per vederlo da vicino, provarlo e scegliere i colori.', 'Touche une pièce pour la voir de près, l’essayer et choisir les couleurs.'),
    nadaDele: X('{0} ainda não ganhou roupa sua.', '{0} hasn’t got any clothes from you yet.', '{0} todavía no recibió ropa tuya.', '{0} non ha ancora ricevuto vestiti da te.', '{0} n’a pas encore reçu de vêtements de toi.'),
    deCasa: X('de casa', 'from home', 'de casa', 'di casa', 'de la maison'), daLoja: X('comprada', 'bought', 'comprada', 'comprato', 'acheté'),
    deSempre: X('{0} VOLTA À ROUPA DE SEMPRE', '{0} GOES BACK TO THE USUAL CLOTHES', '{0} VUELVE A SU ROPA DE SIEMPRE', '{0} TORNA AI SOLITI VESTITI', '{0} REMET SES VÊTEMENTS HABITUELS'),
    naoComprar: X('Sem compra por hoje.', 'No purchase today.', 'Nada de compras hoy.', 'Niente acquisti oggi.', 'Pas d’achat aujourd’hui.'),
  };
  const NOME_LOJA = { ind: X('Botão e Linha', 'Button & Thread', 'Botón e Hilo', 'Bottone e Filo', 'Bouton et Fil'), alf: X('Alfaiataria Monteiro', 'Monteiro Tailors', 'Sastrería Monteiro', 'Sartoria Monteiro', 'Tailleur Monteiro'), str: X('Rua Nove', 'Ninth Street', 'Calle Nueve', 'Via Nove', 'Rue Neuf'), ger: X('Grife Brisa', 'Breeze Boutique', 'Boutique Brisa', 'Boutique Brezza', 'Boutique Brise') };
  const NOME_VEND = { ind: 'Índigo', alf: 'Augusto', str: 'Nina', ger: 'Bia' };

  // ------------------------------------------------------------------ AS FALAS DO VENDEDOR (o Augusto é formal; a Nina é da rua; a Bia é simpática)
  const VEND = {
    ind: null,   // (8.4.22) a loja do Índigo, na cidadezinha: as falas vêm do indigo.js (C.ind.falas)
    alf: {
      oi: [X('Seja bem-vindo à Alfaiataria Monteiro. Um bom terno muda a postura.|Seja bem-vinda à Alfaiataria Monteiro. Uma boa peça muda a postura.', 'Welcome to Monteiro Tailors. A good suit changes your posture.|Welcome to Monteiro Tailors. A good piece changes your posture.', 'Bienvenido a la Sastrería Monteiro. Un buen traje cambia la postura.|Bienvenida a la Sastrería Monteiro. Una buena prenda cambia la postura.', 'Benvenuto alla Sartoria Monteiro. Un buon abito cambia la postura.|Benvenuta alla Sartoria Monteiro. Un buon capo cambia la postura.', 'Bienvenue chez Tailleur Monteiro. Un bon costume change la posture.|Bienvenue chez Tailleur Monteiro. Une belle pièce change la posture.'),
        X('Aqui cada costura é feita para durar.', 'Here every seam is made to last.', 'Aquí cada costura está hecha para durar.', 'Qui ogni cucitura è fatta per durare.', 'Ici, chaque couture est faite pour durer.'),
        X('Os craques de verdade se vestem bem fora de campo também.', 'True stars dress well off the pitch too.', 'Los cracks de verdad también visten bien fuera de la cancha.', 'I veri campioni si vestono bene anche fuori dal campo.', 'Les vrais cracks s’habillent bien en dehors du terrain aussi.'),
        X('Temos peças para a festa do título e para a coletiva de imprensa.', 'We have pieces for the title party and for the press conference.', 'Tenemos prendas para la fiesta del título y para la rueda de prensa.', 'Abbiamo capi per la festa del titolo e per la conferenza stampa.', 'Nous avons des pièces pour la fête du titre et pour la conférence de presse.'),
        X('Fique à vontade. Prove o que quiser, sem pressa.', 'Make yourself at home. Try on whatever you like, no rush.', 'Está en su casa. Pruebe lo que quiera, sin prisa.', 'Faccia pure con calma. Provi quello che vuole.', 'Faites comme chez vous. Essayez ce que vous voulez, sans vous presser.')],
      manha: [X('Bom dia. A loja ainda está tranquila: ótima hora para provar.', 'Good morning. The shop is still quiet: a great time to try things on.', 'Buenos días. La tienda aún está tranquila: buen momento para probar.', 'Buongiorno. Il negozio è ancora tranquillo: ottimo momento per provare.', 'Bonjour. La boutique est encore calme : le bon moment pour essayer.')],
      tarde: [X('Boa tarde. O espelho está livre, se quiser.', 'Good afternoon. The mirror is free, if you like.', 'Buenas tardes. El espejo está libre, si quiere.', 'Buon pomeriggio. Lo specchio è libero, se vuole.', 'Bon après-midi. Le miroir est libre, si vous voulez.')],
      noite: [X('Boa noite. Ainda dá tempo de escolher algo para um jantar especial.', 'Good evening. There’s still time to pick something for a special dinner.', 'Buenas noches. Aún hay tiempo de elegir algo para una cena especial.', 'Buonasera. C’è ancora tempo per scegliere qualcosa per una cena speciale.', 'Bonsoir. Il est encore temps de choisir quelque chose pour un dîner spécial.')],
      comPar: [X('Vieram juntos? Temos peças lindas para {0} também.', 'Came together? We have lovely pieces for {0} too.', '¿Vinieron juntos? Tenemos prendas lindas para {0} también.', 'Siete venuti insieme? Abbiamo capi bellissimi anche per {0}.', 'Vous êtes venus ensemble ? Nous avons de belles pièces pour {0} aussi.'),
        X('Se quiser presentear {0}, eu ajudo com o tamanho.', 'If you want to give {0} a gift, I’ll help with the size.', 'Si quiere regalarle algo a {0}, le ayudo con la talla.', 'Se vuole fare un regalo a {0}, l’aiuto con la taglia.', 'Si vous voulez offrir quelque chose à {0}, je vous aide pour la taille.')],
      vestindo: [X('Vejo que está usando uma peça nossa. Combina com você.', 'I see you’re wearing one of our pieces. It suits you.', 'Veo que lleva una prenda nuestra. Le queda bien.', 'Vedo che indossa un nostro capo. Le sta bene.', 'Je vois que vous portez une de nos pièces. Elle vous va bien.')],
      prova: [X('Caiu como uma luva.', 'Fits like a glove.', 'Le queda como un guante.', 'Calza a pennello.', 'Ça vous va comme un gant.'), X('Os ombros ficaram perfeitos. Nem precisa de ajuste.', 'The shoulders are perfect. No alterations needed.', 'Los hombros quedaron perfectos. Ni necesita ajuste.', 'Le spalle sono perfette. Non serve nessuna modifica.', 'Les épaules sont parfaites. Pas besoin de retouche.'),
        X('Essa peça parece feita sob medida para você.', 'This piece looks made to measure for you.', 'Esta prenda parece hecha a medida para usted.', 'Questo capo sembra fatto su misura per lei.', 'Cette pièce semble faite sur mesure pour vous.')],
      provaPar: [X('Ficou impecável em {0}.', 'It looks impeccable on {0}.', 'Le queda impecable a {0}.', 'Sta benissimo a {0}.', 'C’est impeccable sur {0}.'), X('Que elegância. {0} nasceu para usar alfaiataria.', 'Such elegance. {0} was born to wear tailoring.', 'Qué elegancia. {0} nació para vestir sastrería.', 'Che eleganza. {0} ha la sartoria nel sangue.', 'Quelle élégance. {0} a le sur-mesure dans le sang.')],
      compra: [X('Excelente escolha. Vai fazer bonito.', 'Excellent choice. You’ll look great.', 'Excelente elección. Va a lucirse.', 'Ottima scelta. Farà un figurone.', 'Excellent choix. Vous allez faire sensation.'), X('Essa peça vai durar muitos campeonatos.', 'This piece will last many seasons.', 'Esta prenda va a durar muchos campeonatos.', 'Questo capo durerà molti campionati.', 'Cette pièce va durer de nombreux championnats.'),
        X('Embrulhado com o maior cuidado. Volte sempre.', 'Wrapped with the greatest care. Come back anytime.', 'Envuelto con el mayor cuidado. Vuelva siempre.', 'Incartato con la massima cura. Torni quando vuole.', 'Emballé avec le plus grand soin. Revenez quand vous voulez.')],
      presente: [X('Um presente à altura. {0} vai adorar.', 'A gift worthy of the occasion. {0} will love it.', 'Un regalo a la altura. A {0} le va a encantar.', 'Un regalo all’altezza. {0} lo adorerà.', 'Un cadeau à la hauteur. {0} va adorer.'), X('Vou caprichar no embrulho para {0}.', 'I’ll make the wrapping extra nice for {0}.', 'Voy a esmerarme con el envoltorio para {0}.', 'Farò un pacchetto speciale per {0}.', 'Je soigne l’emballage pour {0}.')],
      semGrana: [X('Essa peça passa do que você tem agora. Posso mostrar outra?', 'That piece is beyond what you have right now. May I show you another?', 'Esa prenda supera lo que tiene ahora. ¿Le muestro otra?', 'Questo capo supera quello che ha adesso. Gliene mostro un altro?', 'Cette pièce dépasse ce que vous avez maintenant. Je vous en montre une autre ?')],
      tchau: [X('Volte quando quiser. A casa é sua.', 'Come back whenever you like. Make yourself at home.', 'Vuelva cuando quiera. Está en su casa.', 'Torni quando vuole. È a casa sua.', 'Revenez quand vous voulez. Vous êtes ici chez vous.'), X('Até breve. Estaremos aqui para a próxima ocasião.', 'See you soon. We’ll be here for the next occasion.', 'Hasta pronto. Estaremos aquí para la próxima ocasión.', 'A presto. Saremo qui per la prossima occasione.', 'À bientôt. Nous serons là pour la prochaine occasion.')],
    },
    str: {
      oi: [X('E aí! Chegou coisa nova na arara, dá uma olhada.', 'Hey! New stuff just hit the rack, take a look.', '¡Qué tal! Llegó cosa nueva al perchero, échale un ojo.', 'Ehi! È arrivata roba nuova, dai un’occhiata.', 'Salut ! Il y a du nouveau sur le portant, jette un œil.'),
        X('Fala! Aqui é a Rua Nove, o estilo é livre.', 'Hey! This is Ninth Street, style is free here.', '¡Hola! Esto es Calle Nueve, el estilo es libre.', 'Ciao! Questa è Via Nove, lo stile è libero.', 'Salut ! Ici c’est Rue Neuf, le style est libre.'),
        X('Tem moletom, jaqueta e camiseta larga do jeito que a rua gosta.', 'We’ve got hoodies, jackets and oversized tees just how the street likes them.', 'Hay sudaderas, chaquetas y camisetas anchas como le gusta a la calle.', 'Ci sono felpe, giacche e magliette larghe come piace alla strada.', 'Il y a des sweats, des vestes et des t-shirts amples comme la rue aime.'),
        X('Se curtir alguma, prova ali no espelho. Sem pressão.', 'If you like something, try it on by the mirror. No pressure.', 'Si te gusta algo, pruébalo en el espejo. Sin presión.', 'Se ti piace qualcosa, provala allo specchio. Senza fretta.', 'Si un truc te plaît, essaie-le devant le miroir. Sans pression.'),
        X('Craque também precisa de estilo fora do campo, né?', 'Stars need style off the pitch too, right?', 'Los cracks también necesitan estilo fuera de la cancha, ¿no?', 'Anche i campioni hanno bisogno di stile fuori dal campo, no?', 'Les cracks ont aussi besoin de style en dehors du terrain, non ?')],
      manha: [X('Chegou cedo! A loja tá vazia, aproveita.', 'You’re early! The shop’s empty, make the most of it.', '¡Llegaste temprano! La tienda está vacía, aprovecha.', 'Che puntualità! Il negozio è vuoto, approfittane.', 'Tu es en avance ! La boutique est vide, profites-en.')],
      tarde: [X('A tarde é quando a galera aparece. Escolhe antes que acabe.', 'Afternoon is when everyone shows up. Pick before it sells out.', 'La tarde es cuando llega la gente. Elige antes de que se acabe.', 'Il pomeriggio arriva la gente. Scegli prima che finisca.', 'L’après-midi, tout le monde débarque. Choisis avant qu’il n’y en ait plus.')],
      noite: [X('Última volta do dia! Ainda dá tempo de sair de visual novo.', 'Last round of the day! There’s still time to leave with a new look.', '¡Última vuelta del día! Aún hay tiempo de salir con look nuevo.', 'Ultimo giro della giornata! C’è ancora tempo per un look nuovo.', 'Dernier tour de la journée ! Tu peux encore repartir avec un nouveau look.')],
      comPar: [X('Trouxe {0}? Bora montar um visual para {0} também!', 'Brought {0}? Let’s put together a look for {0} too!', '¿Trajiste a {0}? ¡Armemos un look para {0} también!', 'Hai portato {0}? Facciamo un look anche per {0}!', 'Tu as amené {0} ? On fait un look pour {0} aussi !'),
        X('Se for presente para {0}, eu dou uma força.', 'If it’s a gift for {0}, I’ll help out.', 'Si es un regalo para {0}, te doy una mano.', 'Se è un regalo per {0}, ti do una mano.', 'Si c’est un cadeau pour {0}, je te donne un coup de main.')],
      vestindo: [X('Opa, peça da casa! Ficou firmeza em você.', 'Oh, one of ours! Looks solid on you.', '¡Epa, prenda de la casa! Te queda genial.', 'Ehi, un capo nostro! Ti sta alla grande.', 'Oh, une pièce de la maison ! Elle te va trop bien.')],
      prova: [X('Ficou muito estiloso!|Ficou muito estilosa!', 'That looks super stylish!|That looks super stylish!', '¡Quedó con mucho estilo!|¡Quedó con mucho estilo!', 'Hai un sacco di stile!|Hai un sacco di stile!', 'Ça a trop de style !|Ça a trop de style !'), X('Isso aí é visual de capa de revista.', 'That’s a magazine-cover look.', 'Eso es look de portada de revista.', 'Questo è un look da copertina.', 'Ça, c’est un look de couverture de magazine.'), X('Combinou demais com você.', 'That really matches you.', 'Te combina muchísimo.', 'Ti sta benissimo.', 'Ça te va super bien.')],
      provaPar: [X('{0} ficou demais com essa!', '{0} looks amazing in that!', '¡{0} quedó genial con esa!', '{0} sta benissimo con questo!', '{0} est trop bien avec ça !'), X('Olha o estilo de {0}! Aprovado.', 'Look at {0}’s style! Approved.', '¡Mira el estilo de {0}! Aprobado.', 'Guarda lo stile di {0}! Approvato.', 'Regarde le style de {0} ! Validé.')],
      compra: [X('Boa! Já sai vestindo.', 'Nice! You’re leaving in it.', '¡Bien! Ya sales con eso puesto.', 'Bene! Lo indossi già.', 'Cool ! Tu repars avec.'), X('Fechou! Volta pra ver a próxima coleção.', 'Done! Come back for the next collection.', '¡Listo! Vuelve a ver la próxima colección.', 'Fatto! Torna a vedere la prossima collezione.', 'C’est fait ! Reviens voir la prochaine collection.'), X('Escolha de quem entende.', 'A choice from someone who knows.', 'Elección de quien sabe.', 'Una scelta da chi se ne intende.', 'Le choix de quelqu’un qui s’y connaît.')],
      presente: [X('Presentaço! {0} vai curtir muito.', 'Awesome gift! {0} is going to love it.', '¡Regalazo! A {0} le va a encantar.', 'Regalone! {0} lo adorerà.', 'Super cadeau ! {0} va adorer.'), X('Embrulhei pra {0}. Vai ser sucesso.', 'Wrapped it up for {0}. It’ll be a hit.', 'Lo envolví para {0}. Va a ser un éxito.', 'Incartato per {0}. Sarà un successo.', 'C’est emballé pour {0}. Ça va cartonner.')],
      semGrana: [X('Essa tá acima do seu saldo agora. Tem outras de boa, quer ver?', 'That one’s above your balance right now. There are other cool ones, want to see?', 'Esa está por encima de tu saldo ahora. Hay otras buenas, ¿quieres ver?', 'Questa supera il tuo saldo adesso. Ce ne sono altre belle, vuoi vedere?', 'Celle-là dépasse ton solde pour l’instant. Il y en a d’autres sympas, tu veux voir ?')],
      tchau: [X('Valeu! Volta quando quiser.', 'Thanks! Come back anytime.', '¡Gracias! Vuelve cuando quieras.', 'Grazie! Torna quando vuoi.', 'Merci ! Reviens quand tu veux.'), X('Falou! Toda semana tem novidade.', 'See ya! There’s something new every week.', '¡Nos vemos! Cada semana hay novedades.', 'Ciao! Ogni settimana c’è qualcosa di nuovo.', 'À plus ! Il y a du nouveau chaque semaine.')],
    },
    ger: {
      oi: [X('Oi! Seja bem-vindo à Grife Brisa.|Oi! Seja bem-vinda à Grife Brisa.', 'Hi! Welcome to Breeze Boutique.|Hi! Welcome to Breeze Boutique.', '¡Hola! Bienvenido a Boutique Brisa.|¡Hola! Bienvenida a Boutique Brisa.', 'Ciao! Benvenuto alla Boutique Brezza.|Ciao! Benvenuta alla Boutique Brezza.', 'Salut ! Bienvenue à la Boutique Brise.|Salut ! Bienvenue à la Boutique Brise.'),
        X('Tem roupa para todo dia, para o fim de semana e para o passeio.', 'We have clothes for every day, for the weekend and for going out.', 'Hay ropa para todos los días, para el fin de semana y para salir.', 'Ci sono vestiti per tutti i giorni, per il fine settimana e per uscire.', 'Il y a des vêtements pour tous les jours, pour le week-end et pour sortir.'),
        X('Precisando de ajuda, é só chamar.', 'If you need help, just call me.', 'Si necesitas ayuda, solo llámame.', 'Se hai bisogno di aiuto, chiamami.', 'Si tu as besoin d’aide, appelle-moi.'),
        X('Chegaram peças novas ontem. Quer ver?', 'New pieces arrived yesterday. Want to see?', 'Llegaron prendas nuevas ayer. ¿Quieres ver?', 'Sono arrivati capi nuovi ieri. Vuoi vedere?', 'De nouvelles pièces sont arrivées hier. Tu veux voir ?'),
        X('Aqui tem preço bom e qualidade boa.', 'Good prices and good quality here.', 'Aquí hay buen precio y buena calidad.', 'Qui ci sono buoni prezzi e buona qualità.', 'Ici, bons prix et bonne qualité.')],
      manha: [X('Bom dia! Pode provar à vontade.', 'Good morning! Try on whatever you like.', '¡Buenos días! Prueba lo que quieras.', 'Buongiorno! Prova pure quello che vuoi.', 'Bonjour ! Essaie ce que tu veux.')],
      tarde: [X('Boa tarde! Quer uma sugestão?', 'Good afternoon! Want a suggestion?', '¡Buenas tardes! ¿Quieres una sugerencia?', 'Buon pomeriggio! Vuoi un consiglio?', 'Bon après-midi ! Tu veux une suggestion ?')],
      noite: [X('Boa noite! Ainda dá tempo de escolher com calma.', 'Good evening! There’s still time to choose calmly.', '¡Buenas noches! Aún hay tiempo para elegir con calma.', 'Buonasera! C’è ancora tempo per scegliere con calma.', 'Bonsoir ! Il est encore temps de choisir tranquillement.')],
      comPar: [X('Que bom que vieram juntos! Tem coisa linda para {0} também.', 'So nice you came together! There’s lovely stuff for {0} too.', '¡Qué bueno que vinieron juntos! Hay cosas lindas para {0} también.', 'Che bello che siete venuti insieme! Ci sono cose belle anche per {0}.', 'Trop bien que vous soyez venus ensemble ! Il y a de jolies choses pour {0} aussi.'),
        X('Quer ver alguma coisa para {0}? Eu ajudo.', 'Want to see something for {0}? I’ll help.', '¿Quieres ver algo para {0}? Te ayudo.', 'Vuoi vedere qualcosa per {0}? Ti aiuto.', 'Tu veux voir quelque chose pour {0} ? Je t’aide.')],
      vestindo: [X('Que legal, você está com uma peça nossa!', 'How nice, you’re wearing one of our pieces!', '¡Qué lindo, llevas una prenda nuestra!', 'Che bello, indossi un nostro capo!', 'Trop bien, tu portes une de nos pièces !')],
      prova: [X('Ficou ótimo!', 'Looks great!', '¡Te queda genial!', 'Ti sta benissimo!', 'Ça te va très bien !'), X('Essa cor valorizou você.', 'That color really suits you.', 'Ese color te favorece.', 'Quel colore ti valorizza.', 'Cette couleur te met en valeur.'), X('Confortável e bonito, né?', 'Comfy and pretty, right?', 'Cómodo y lindo, ¿no?', 'Comodo e bello, vero?', 'Confortable et joli, non ?')],
      provaPar: [X('Ficou lindo em {0}!', 'It looks lovely on {0}!', '¡Le queda precioso a {0}!', 'Sta benissimo a {0}!', 'C’est très joli sur {0} !'), X('Olha que gracinha, {0}!', 'Look how cute, {0}!', '¡Mira qué lindo, {0}!', 'Guarda che carino, {0}!', 'Regarde comme c’est mignon, {0} !')],
      compra: [X('Prontinho! Obrigada pela compra.', 'All set! Thanks for your purchase.', '¡Listo! Gracias por la compra.', 'Fatto! Grazie per l’acquisto.', 'C’est prêt ! Merci pour ton achat.'), X('Ficou a sua cara. Volte sempre!', 'It’s so you. Come back anytime!', 'Es muy tú. ¡Vuelve siempre!', 'È proprio da te. Torna presto!', 'Ça te ressemble. Reviens quand tu veux !'), X('Escolha certeira!', 'Spot-on choice!', '¡Elección acertada!', 'Scelta azzeccata!', 'Choix parfait !')],
      presente: [X('Que presente fofo! {0} vai amar.', 'What a sweet gift! {0} will love it.', '¡Qué regalo tan lindo! A {0} le va a encantar.', 'Che regalo dolce! {0} lo adorerà.', 'Quel joli cadeau ! {0} va adorer.'), X('Embrulhei com laço para {0}.', 'I wrapped it with a bow for {0}.', 'Lo envolví con un lazo para {0}.', 'L’ho incartato con un fiocco per {0}.', 'Je l’ai emballé avec un nœud pour {0}.')],
      semGrana: [X('Essa peça passa do seu saldo. Quer ver uma mais em conta?', 'That piece is over your balance. Want to see a cheaper one?', 'Esa prenda supera tu saldo. ¿Quieres ver una más barata?', 'Questo capo supera il tuo saldo. Vuoi vederne uno più economico?', 'Cette pièce dépasse ton solde. Tu veux en voir une moins chère ?')],
      tchau: [X('Obrigada pela visita!', 'Thanks for stopping by!', '¡Gracias por la visita!', 'Grazie della visita!', 'Merci pour ta visite !'), X('Volte sempre, tá?', 'Come back anytime, okay?', 'Vuelve siempre, ¿sí?', 'Torna presto, ok?', 'Reviens quand tu veux, d’accord ?')],
    },
  };

  // ------------------------------------------------------------------ AS FALAS DE QUEM GANHA O PRESENTE (cada um com o seu jeito)
  //   prova: provando na loja · presente: a reação · gosto: a loja é o estilo dela/dele · caro: peça de 9.000 fakes ou mais · usando: depois
  const GOSTO = { lucia: 'ger', julia: 'str', carla: 'str', rosa: 'alf', joao: 'alf', cadu: 'ger' , violeta: 'str', indigo: 'alf', breno: 'str' };
  const PRES = {
    // LÚCIA: doce e carinhosa; o Grão (o gato), o café, o bolo da avó
    lucia: {
      prova: [X('Será que combina comigo? Fala a verdade.', 'Does it suit me? Tell me the truth.', '¿Me queda bien? Dime la verdad.', 'Mi sta bene? Dimmi la verità.', 'Ça me va ? Dis-moi la vérité.'), X('Ai, fiquei com vergonha. Todo mundo está olhando?', 'Oh, I’m embarrassed. Is everyone looking?', 'Ay, me da vergüenza. ¿Todos están mirando?', 'Oddio, che imbarazzo. Mi guardano tutti?', 'Oh, j’ai honte. Tout le monde regarde ?'), X('O Grão ia deitar em cima dessa roupa na hora.', 'Grão would lie down on these clothes right away.', 'El Grão se acostaría encima de esta ropa enseguida.', 'Grão si sdraierebbe subito su questi vestiti.', 'Grão se coucherait tout de suite sur ces vêtements.')],
      presente: [X('Para mim? Você não existe. Obrigada, de verdade.', 'For me? You’re too much. Thank you, really.', '¿Para mí? Eres increíble. Gracias, de verdad.', 'Per me? Sei incredibile. Grazie, davvero.', 'Pour moi ? Tu es incroyable. Merci, vraiment.'),
        X('Vou usar com o maior carinho do mundo.', 'I’ll wear it with all the love in the world.', 'La voy a usar con todo el cariño del mundo.', 'Lo indosserò con tutto l’affetto del mondo.', 'Je vais le porter avec tout l’amour du monde.'),
        X('Ninguém nunca me deu uma roupa tão bonita.', 'Nobody ever gave me such beautiful clothes.', 'Nadie me había regalado una ropa tan bonita.', 'Nessuno mi ha mai regalato un vestito così bello.', 'Personne ne m’a jamais offert un vêtement aussi beau.'),
        X('Agora eu vou ter que fazer aquele bolo da minha avó para você.', 'Now I’ll have to bake my grandma’s cake for you.', 'Ahora voy a tener que hacerte el pastel de mi abuela.', 'Adesso dovrò farti la torta di mia nonna.', 'Maintenant je vais devoir te faire le gâteau de ma grand-mère.'),
        X('Já estou usando! Ficou bom? Fala que ficou.', 'I’m already wearing it! Does it look good? Say it does.', '¡Ya lo tengo puesto! ¿Me queda bien? Di que sí.', 'Lo indosso già! Sta bene? Dimmi di sì.', 'Je le porte déjà ! Ça me va ? Dis que oui.')],
      gosto: [X('Você me conhece, né? É bem o meu estilo.', 'You know me, don’t you? It’s totally my style.', 'Me conoces, ¿eh? Es muy mi estilo.', 'Mi conosci, eh? È proprio il mio stile.', 'Tu me connais, hein ? C’est tout à fait mon style.'), X('Delicada do jeitinho que eu gosto.', 'Delicate, just the way I like it.', 'Delicada, como a mí me gusta.', 'Delicato, proprio come piace a me.', 'Délicat, exactement comme j’aime.')],
      caro: [X('Isso custou uma fortuna! Você é doido.|Isso custou uma fortuna! Você é doida.', 'That cost a fortune! You’re crazy.|That cost a fortune! You’re crazy.', '¡Esto costó una fortuna! Estás loco.|¡Esto costó una fortuna! Estás loca.', 'È costato una fortuna! Sei matto.|È costato una fortuna! Sei matta.', 'Ça a coûté une fortune ! Tu es fou.|Ça a coûté une fortune ! Tu es folle.'), X('Eu nem tenho coragem de sentar com essa roupa.', 'I don’t even dare sit down in these clothes.', 'Ni me atrevo a sentarme con esta ropa.', 'Non ho nemmeno il coraggio di sedermi con questo vestito.', 'Je n’ose même pas m’asseoir avec ces vêtements.')],
      usando: [X('Estou com a roupa que você me deu. Reparou?', 'I’m wearing the clothes you gave me. Did you notice?', 'Llevo la ropa que me regalaste. ¿Te diste cuenta?', 'Ho addosso il vestito che mi hai regalato. L’hai notato?', 'Je porte les vêtements que tu m’as offerts. Tu as remarqué ?'), X('Toda vez que eu visto essa roupa eu lembro de você.', 'Every time I wear these clothes I think of you.', 'Cada vez que me pongo esta ropa me acuerdo de ti.', 'Ogni volta che indosso questo vestito penso a te.', 'Chaque fois que je mets ces vêtements, je pense à toi.')],
    },
    // JÚLIA: esportiva e competitiva; aposta tudo, quer ganhar
    julia: {
      prova: [X('Dá para correr com isso? Brincadeira. Quase.', 'Can I run in this? Just kidding. Almost.', '¿Se puede correr con esto? Es broma. Casi.', 'Ci si può correre? Scherzo. Quasi.', 'On peut courir avec ça ? Je rigole. Presque.'), X('Fala rápido: ficou bom ou não?', 'Quick: does it look good or not?', 'Rápido: ¿queda bien o no?', 'Veloce: sta bene o no?', 'Vite : ça va ou pas ?'), X('Aposto que fiquei melhor que o manequim.', 'I bet I look better than the mannequin.', 'Apuesto a que quedé mejor que el maniquí.', 'Scommetto che sto meglio del manichino.', 'Je parie que je suis mieux que le mannequin.')],
      presente: [X('Valeu! Essa foi de placa.', 'Thanks! That one was a screamer.', '¡Gracias! Eso fue un golazo.', 'Grazie! Questo è un gol da cineteca.', 'Merci ! C’était un but d’anthologie.'),
        X('Presente aceito. Próximo desafio: me ver usando todo dia.', 'Gift accepted. Next challenge: seeing me wear it every day.', 'Regalo aceptado. Próximo desafío: verme usándolo todos los días.', 'Regalo accettato. Prossima sfida: vedermelo addosso ogni giorno.', 'Cadeau accepté. Prochain défi : me voir le porter tous les jours.'),
        X('Você acertou em cheio. Gol de primeira.', 'You nailed it. A first-time finish.', 'Diste en el blanco. Gol al primer toque.', 'Hai fatto centro. Gol al primo tocco.', 'Tu as visé juste. But du premier coup.'),
        X('Já estou vestindo. Não dá para esperar.', 'I’m already wearing it. Can’t wait.', 'Ya lo tengo puesto. No puedo esperar.', 'Lo indosso già. Non posso aspettare.', 'Je le porte déjà. Impossible d’attendre.'),
        X('Ok, você ganhou essa. Obrigada!', 'Okay, you win this one. Thank you!', 'Ok, esta la ganaste. ¡Gracias!', 'Ok, questa l’hai vinta tu. Grazie!', 'Ok, tu as gagné celle-là. Merci !')],
      gosto: [X('Isso é muito a minha cara. Acertou o estilo.', 'This is so me. You got the style right.', 'Esto es muy yo. Acertaste el estilo.', 'Questo è proprio da me. Hai azzeccato lo stile.', 'C’est tellement moi. Tu as visé le bon style.'), X('Confortável e bonito. Perfeito para mim.', 'Comfy and stylish. Perfect for me.', 'Cómodo y lindo. Perfecto para mí.', 'Comodo e bello. Perfetto per me.', 'Confortable et beau. Parfait pour moi.')],
      caro: [X('Caro desse jeito? Agora eu tenho que vencer tudo com ele.', 'That expensive? Now I have to win everything in it.', '¿Así de caro? Ahora tengo que ganar todo con él.', 'Così caro? Adesso devo vincere tutto con questo.', 'Aussi cher ? Maintenant je dois tout gagner avec.'), X('Você apostou alto, hein. Gostei.', 'You bet big, huh. I like it.', 'Apostaste fuerte, ¿eh? Me gusta.', 'Hai puntato in alto, eh. Mi piace.', 'Tu as misé gros, hein. J’aime ça.')],
      usando: [X('Repara no visual: presente seu.', 'Check out the look: your gift.', 'Fíjate en el look: regalo tuyo.', 'Guarda il look: regalo tuo.', 'Regarde le look : ton cadeau.'), X('Essa roupa dá sorte. Desde que você me deu, eu só ganho.', 'These clothes bring luck. Since you gave them to me, I keep winning.', 'Esta ropa da suerte. Desde que me la diste, solo gano.', 'Questo vestito porta fortuna. Da quando me l’hai dato, vinco sempre.', 'Ces vêtements portent bonheur. Depuis que tu me les as offerts, je gagne tout.')],
    },
    // CARLA: seca e irônica por fora, carinhosa por dentro; a pizza, o píer, o cabelo azul
    carla: {
      prova: [X('Não ri. Estou falando sério, não ri.', 'Don’t laugh. I mean it, don’t laugh.', 'No te rías. Lo digo en serio, no te rías.', 'Non ridere. Dico sul serio, non ridere.', 'Ne rigole pas. Je suis sérieuse, ne rigole pas.'), X('Combina com o meu cabelo azul? Acho que combina.', 'Does it go with my blue hair? I think it does.', '¿Combina con mi pelo azul? Creo que sí.', 'Si abbina ai miei capelli blu? Credo di sì.', 'Ça va avec mes cheveux bleus ? Je crois que oui.'), X('Tá, até que não ficou ruim.', 'Okay, it actually doesn’t look bad.', 'Vale, no quedó tan mal.', 'Ok, non sta poi così male.', 'Bon, c’est pas si mal.')],
      presente: [X('Hm. Tá. Obrigada. Gostei muito, tá bom?', 'Hm. Okay. Thanks. I really like it, okay?', 'Mm. Vale. Gracias. Me gustó mucho, ¿ok?', 'Mh. Ok. Grazie. Mi piace tanto, va bene?', 'Hm. Ok. Merci. J’aime beaucoup, d’accord ?'),
        X('Não precisava. Mas que bom que você fez.', 'You didn’t have to. But I’m glad you did.', 'No hacía falta. Pero qué bueno que lo hiciste.', 'Non dovevi. Ma sono contenta che l’hai fatto.', 'Il ne fallait pas. Mais je suis contente que tu l’aies fait.'),
        X('Vou usar. Mas não espalha que eu fiquei feliz.', 'I’ll wear it. But don’t tell anyone I got happy.', 'Lo voy a usar. Pero no cuentes que me puse feliz.', 'Lo indosserò. Ma non dire in giro che sono contenta.', 'Je vais le porter. Mais ne dis à personne que ça m’a fait plaisir.'),
        X('Você tem bom gosto. Quem diria.', 'You have good taste. Who knew.', 'Tienes buen gusto. Quién lo diría.', 'Hai buon gusto. Chi l’avrebbe detto.', 'Tu as bon goût. Qui l’eût cru.'),
        X('Tá bom, essa me pegou. Valeu.', 'Okay, you got me with this one. Thanks.', 'Vale, esta me atrapó. Gracias.', 'Va bene, questa mi ha conquistata. Grazie.', 'Bon, tu m’as eue avec celui-là. Merci.')],
      gosto: [X('Isso sim é a minha cara. Finalmente alguém entendeu.', 'Now this is me. Finally someone gets it.', 'Esto sí es muy yo. Por fin alguien lo entendió.', 'Questo sì che è da me. Finalmente qualcuno ha capito.', 'Ça, c’est moi. Enfin quelqu’un qui a compris.'), X('Nada de florzinha. Aprovado.', 'No little flowers. Approved.', 'Nada de florecitas. Aprobado.', 'Niente fiorellini. Approvato.', 'Pas de petites fleurs. Validé.')],
      caro: [X('Você gastou isso tudo comigo? Ficou maluco?|Você gastou isso tudo comigo? Ficou maluca?', 'You spent all that on me? Are you crazy?|You spent all that on me? Are you crazy?', '¿Gastaste todo eso en mí? ¿Te volviste loco?|¿Gastaste todo eso en mí? ¿Te volviste loca?', 'Hai speso tutto questo per me? Sei impazzito?|Hai speso tutto questo per me? Sei impazzita?', 'Tu as dépensé tout ça pour moi ? Tu es devenu fou ?|Tu as dépensé tout ça pour moi ? Tu es devenue folle ?'), X('Vou fingir que não vi o preço. Mas eu vi.', 'I’ll pretend I didn’t see the price. But I did.', 'Voy a fingir que no vi el precio. Pero lo vi.', 'Farò finta di non aver visto il prezzo. Ma l’ho visto.', 'Je vais faire comme si je n’avais pas vu le prix. Mais je l’ai vu.')],
      usando: [X('Estou usando o seu presente. Não comenta.', 'I’m wearing your gift. Don’t comment.', 'Llevo tu regalo. No comentes.', 'Ho addosso il tuo regalo. Non commentare.', 'Je porte ton cadeau. Pas de commentaire.'), X('Sim, é a roupa que você me deu. E sim, eu gosto dela.', 'Yes, it’s the outfit you gave me. And yes, I like it.', 'Sí, es la ropa que me diste. Y sí, me gusta.', 'Sì, è il vestito che mi hai dato. E sì, mi piace.', 'Oui, c’est la tenue que tu m’as offerte. Et oui, je l’aime bien.')],
    },
    // ROSA: falante e emotiva; enfermagem, novela, os pés doendo, e sonhava em ver o mar
    rosa: {
      prova: [X('Gente, eu estou parecendo atriz de novela!', 'Oh my, I look like a soap opera star!', '¡Dios, parezco actriz de telenovela!', 'Ragazzi, sembro un’attrice di telenovela!', 'Oh là là, on dirait une actrice de télénovela !'), X('Tira uma foto, tira! Não, espera, arruma meu cabelo.', 'Take a picture, go! No, wait, fix my hair.', '¡Sácame una foto! No, espera, arréglame el pelo.', 'Fammi una foto! No, aspetta, sistemami i capelli.', 'Prends une photo ! Non, attends, arrange mes cheveux.'), X('Minha mãe vai desmaiar quando me ver assim.', 'My mom will faint when she sees me like this.', 'Mi mamá se va a desmayar cuando me vea así.', 'Mia madre sverrà quando mi vedrà così.', 'Ma mère va s’évanouir quand elle me verra comme ça.')],
      presente: [X('Ai, meu Deus! Eu vou chorar. Estou chorando.', 'Oh my God! I’m going to cry. I’m crying.', '¡Ay, Dios mío! Voy a llorar. Estoy llorando.', 'Oddio! Sto per piangere. Sto piangendo.', 'Oh mon Dieu ! Je vais pleurer. Je pleure.'),
        X('É o presente mais lindo que eu já ganhei na vida!', 'It’s the most beautiful gift I’ve ever received!', '¡Es el regalo más lindo que me dieron en la vida!', 'È il regalo più bello che abbia mai ricevuto!', 'C’est le plus beau cadeau de ma vie !'),
        X('Vou mandar foto para a família inteira agora.', 'I’m sending a photo to the whole family right now.', 'Le voy a mandar foto a toda la familia ahora.', 'Mando subito una foto a tutta la famiglia.', 'J’envoie une photo à toute la famille tout de suite.'),
        X('Até esqueci que meus pés estavam doendo.', 'I even forgot my feet were hurting.', 'Hasta me olvidé de que me dolían los pies.', 'Ho perfino dimenticato che mi facevano male i piedi.', 'J’ai même oublié que j’avais mal aux pieds.'),
        X('Obrigada, obrigada, obrigada! Você é um amor.', 'Thank you, thank you, thank you! You’re a sweetheart.', '¡Gracias, gracias, gracias! Eres un amor.', 'Grazie, grazie, grazie! Sei un tesoro.', 'Merci, merci, merci ! Tu es un amour.')],
      gosto: [X('Igualzinho ao vestido da protagonista na novela das nove!', 'Just like the lead actress’s outfit in the prime-time soap!', '¡Igualito al de la protagonista de la telenovela de las nueve!', 'Identico a quello della protagonista della telenovela delle nove!', 'Pareil que la tenue de l’héroïne du feuilleton de 21 h !'), X('Chique desse jeito eu sempre sonhei.', 'I always dreamed of being this fancy.', 'Así de elegante siempre lo soñé.', 'Così elegante l’ho sempre sognato.', 'J’ai toujours rêvé d’être aussi chic.')],
      caro: [X('Esse preço dá para pagar meu semestre inteiro! Você é louco!|Esse preço dá para pagar meu semestre inteiro! Você é louca!', 'That price could pay my whole semester! You’re crazy!|That price could pay my whole semester! You’re crazy!', '¡Con ese precio pago todo mi semestre! ¡Estás loco!|¡Con ese precio pago todo mi semestre! ¡Estás loca!', 'Con quel prezzo pago tutto il semestre! Sei pazzo!|Con quel prezzo pago tutto il semestre! Sei pazza!', 'Ce prix paierait tout mon semestre ! Tu es fou !|Ce prix paierait tout mon semestre ! Tu es folle !'), X('Vou guardar essa roupa para sempre, para sempre mesmo.', 'I’ll keep these clothes forever, really forever.', 'Voy a guardar esta ropa para siempre, para siempre de verdad.', 'Terrò questo vestito per sempre, proprio per sempre.', 'Je vais garder ces vêtements pour toujours, vraiment pour toujours.')],
      usando: [X('Você reparou? Estou com o seu presente! As meninas do hospital piraram.', 'Did you notice? I’m wearing your gift! The girls at the hospital went wild.', '¿Te diste cuenta? ¡Llevo tu regalo! Las chicas del hospital se volvieron locas.', 'L’hai notato? Ho addosso il tuo regalo! Le ragazze dell’ospedale sono impazzite.', 'Tu as remarqué ? Je porte ton cadeau ! Les filles de l’hôpital sont devenues folles.'), X('Todo mundo pergunta onde eu comprei. Eu digo que foi presente.', 'Everyone asks where I bought it. I say it was a gift.', 'Todos preguntan dónde lo compré. Digo que fue un regalo.', 'Tutti mi chiedono dove l’ho comprato. Dico che è un regalo.', 'Tout le monde demande où je l’ai acheté. Je dis que c’est un cadeau.')],
    },
    // JOÃO: narra tudo como locutor de rádio
    joao: {
      prova: [X('E ele entra em campo de roupa nova! A torcida vai à loucura!', 'And he takes the field in new clothes! The crowd goes wild!', '¡Y entra a la cancha con ropa nueva! ¡La hinchada enloquece!', 'Ed entra in campo con un vestito nuovo! Il pubblico impazzisce!', 'Et il entre sur le terrain en tenue neuve ! Le public est en délire !'), X('Atenção, Brasil: o camisa dez da elegância!', 'Attention, Brazil: the number ten of elegance!', 'Atención, Brasil: ¡el diez de la elegancia!', 'Attenzione, Brasile: il numero dieci dell’eleganza!', 'Attention, Brésil : le numéro dix de l’élégance !'), X('Olha o desfile! Que categoria!', 'Look at that catwalk! What class!', '¡Miren el desfile! ¡Qué categoría!', 'Guardate la sfilata! Che classe!', 'Regardez le défilé ! Quelle classe !')],
      presente: [X('Que lance! Que presente! Golaço de placa!', 'What a move! What a gift! A wonder goal!', '¡Qué jugada! ¡Qué regalo! ¡Golazo de colección!', 'Che azione! Che regalo! Un gol da cineteca!', 'Quelle action ! Quel cadeau ! Un but d’anthologie !'),
        X('O João recebe o presente e agradece à torcida! Valeu, craque!', 'João receives the gift and thanks the fans! Thanks, star!', '¡João recibe el regalo y agradece a la hinchada! ¡Gracias, crack!', 'João riceve il regalo e ringrazia i tifosi! Grazie, fenomeno!', 'João reçoit le cadeau et remercie le public ! Merci, la star !'),
        X('Ninguém segura esse visual! Obrigado!', 'Nobody can stop this look! Thank you!', '¡Nadie para este look! ¡Gracias!', 'Nessuno ferma questo look! Grazie!', 'Personne n’arrête ce look ! Merci !'),
        X('É presente! É presente! É presente do craque!', 'It’s a gift! It’s a gift! It’s a gift from the star!', '¡Es regalo! ¡Es regalo! ¡Es regalo del crack!', 'È un regalo! È un regalo! È il regalo del fenomeno!', 'C’est un cadeau ! C’est un cadeau ! Le cadeau de la star !'),
        X('Emoção na transmissão! O narrador ficou sem palavras. Quase.', 'Emotion on the broadcast! The commentator is speechless. Almost.', '¡Emoción en la transmisión! El narrador se quedó sin palabras. Casi.', 'Emozione in diretta! Il telecronista è senza parole. Quasi.', 'Émotion à l’antenne ! Le commentateur est sans voix. Presque.')],
      gosto: [X('Bem no estilo do narrador oficial! Acertou em cheio!', 'Right in the official commentator’s style! Spot on!', '¡Justo al estilo del narrador oficial! ¡En el blanco!', 'Proprio nello stile del telecronista ufficiale! Centro pieno!', 'Pile dans le style du commentateur officiel ! En plein dans le mille !'), X('Isso aqui é roupa de final de campeonato!', 'This is championship final attire!', '¡Esto es ropa de final de campeonato!', 'Questo è un vestito da finale di campionato!', 'Ça, c’est une tenue de finale de championnat !')],
      caro: [X('Contratação milionária! O mercado da bola parou!', 'A million-dollar signing! The transfer market stopped!', '¡Fichaje millonario! ¡El mercado de pases se paralizó!', 'Acquisto milionario! Il calciomercato si è fermato!', 'Un transfert à millions ! Le marché des transferts s’est arrêté !'), X('Esse valor é transferência de craque, minha gente!', 'That fee is a superstar transfer, folks!', '¡Ese valor es de transferencia de crack, señores!', 'Questa cifra è da trasferimento di un campione, gente!', 'Ce montant, c’est un transfert de star, mes amis !')],
      usando: [X('Atenção: o narrador está de roupa nova! Presente de quem? Seu!', 'Attention: the commentator has new clothes! A gift from whom? You!', '¡Atención: el narrador estrena ropa! ¿Regalo de quién? ¡Tuyo!', 'Attenzione: il telecronista ha un vestito nuovo! Regalo di chi? Tuo!', 'Attention : le commentateur a une nouvelle tenue ! Cadeau de qui ? De toi !'), X('Repara no uniforme do João hoje. Presente do craque!', 'Check out João’s kit today. A gift from the star!', 'Mira el uniforme de João hoy. ¡Regalo del crack!', 'Guarda la divisa di João oggi. Regalo del fenomeno!', 'Regarde la tenue de João aujourd’hui. Cadeau de la star !')],
    },
    // CADU: tímido e organizado; anota tudo no caderno
    cadu: {
      prova: [X('Eu... não sei. Está bom? Está esquisito?', 'I... don’t know. Is it okay? Is it weird?', 'Yo... no sé. ¿Está bien? ¿Se ve raro?', 'Io... non so. Va bene? È strano?', 'Je... ne sais pas. Ça va ? C’est bizarre ?'), X('Vou anotar o tamanho no caderno, para não esquecer.', 'I’ll write the size in my notebook so I don’t forget.', 'Voy a anotar la talla en el cuaderno, para no olvidarme.', 'Annoto la taglia sul quaderno, per non dimenticarla.', 'Je note la taille dans mon carnet, pour ne pas oublier.'), X('Fica bem em mim? Fala baixinho.', 'Does it look good on me? Say it quietly.', '¿Me queda bien? Dilo bajito.', 'Mi sta bene? Dillo piano.', 'Ça me va ? Dis-le tout bas.')],
      presente: [X('Nossa... obrigado. Eu não sei nem o que dizer.', 'Wow... thank you. I don’t even know what to say.', 'Vaya... gracias. No sé ni qué decir.', 'Wow... grazie. Non so nemmeno cosa dire.', 'Waouh... merci. Je ne sais même pas quoi dire.'),
        X('Vou cuidar direitinho. Prometo.', 'I’ll take good care of it. I promise.', 'Lo voy a cuidar bien. Lo prometo.', 'Ne avrò cura. Promesso.', 'J’en prendrai bien soin. Promis.'),
        X('É o melhor presente que eu já ganhei. Sério.', 'It’s the best gift I’ve ever received. Really.', 'Es el mejor regalo que me han dado. En serio.', 'È il regalo più bello che abbia mai ricevuto. Davvero.', 'C’est le plus beau cadeau qu’on m’ait fait. Sérieux.'),
        X('Já vou anotar: hoje eu ganhei roupa nova.', 'I’ll write it down: today I got new clothes.', 'Ya lo anoto: hoy me regalaron ropa nueva.', 'Lo annoto subito: oggi ho ricevuto vestiti nuovi.', 'Je le note tout de suite : aujourd’hui, j’ai eu des vêtements neufs.'),
        X('Obrigado. Eu fiquei muito feliz, só não sei mostrar.', 'Thank you. I’m really happy, I just don’t know how to show it.', 'Gracias. Estoy muy feliz, solo que no sé demostrarlo.', 'Grazie. Sono felicissimo, solo che non so mostrarlo.', 'Merci. Je suis très content, je ne sais juste pas le montrer.')],
      gosto: [X('Simples e bonito. É bem o que eu usaria.', 'Simple and nice. It’s just what I’d wear.', 'Simple y lindo. Es justo lo que usaría.', 'Semplice e bello. È proprio quello che indosserei.', 'Simple et joli. C’est exactement ce que je porterais.'), X('Você reparou no que eu gosto. Isso é bom.', 'You noticed what I like. That’s nice.', 'Te fijaste en lo que me gusta. Eso es lindo.', 'Hai notato cosa mi piace. È bello.', 'Tu as remarqué ce que j’aime. C’est gentil.')],
      caro: [X('Isso é caro demais... Você tem certeza?|Isso é caro demais... Você tem certeza?', 'This is way too expensive... Are you sure?|This is way too expensive... Are you sure?', 'Esto es carísimo... ¿Estás seguro?|Esto es carísimo... ¿Estás segura?', 'È troppo caro... Sei sicuro?|È troppo caro... Sei sicura?', 'C’est beaucoup trop cher... Tu es sûr ?|C’est beaucoup trop cher... Tu es sûre ?'), X('Eu anotei o preço. Vou fingir que não anotei.', 'I wrote down the price. I’ll pretend I didn’t.', 'Anoté el precio. Voy a fingir que no lo anoté.', 'Ho annotato il prezzo. Farò finta di no.', 'J’ai noté le prix. Je vais faire comme si de rien n’était.')],
      usando: [X('Estou com a roupa que você me deu. Ela é confortável.', 'I’m wearing the clothes you gave me. They’re comfortable.', 'Llevo la ropa que me diste. Es cómoda.', 'Ho addosso i vestiti che mi hai dato. Sono comodi.', 'Je porte les vêtements que tu m’as offerts. Ils sont confortables.'), X('Eu uso essa roupa quase todo dia. Desculpa se repete.', 'I wear these clothes almost every day. Sorry if I repeat them.', 'Uso esta ropa casi todos los días. Perdón si la repito.', 'Indosso questi vestiti quasi ogni giorno. Scusa se li ripeto.', 'Je porte ces vêtements presque tous les jours. Désolé si je les remets.')],
    },
    violeta: {
      prova: [X('Girei e fez vento. Aprovado.', 'I spun and it made a breeze. Approved.', 'Giré e hizo viento. Aprobado.', 'Ho girato e ha fatto vento. Approvato.', 'J’ai tourné et ça a fait du vent. Validé.'),
        X('Pareço uma viúva rica? Diz que sim.', 'Do I look like a rich widow? Say yes.', '¿Parezco una viuda rica? Di que sí.', 'Sembro una vedova ricca? Dimmi di sì.', 'J’ai l’air d’une veuve riche ? Dis oui.'),
        X('Tem bolso! Vestido com bolso! Chama a imprensa!', 'It has pockets! A dress with pockets! Call the press!', '¡Tiene bolsillos! ¡Vestido con bolsillos! ¡Llama a la prensa!', 'Ha le tasche! Un vestito con le tasche! Chiama la stampa!', 'Il y a des poches ! Une robe avec des poches ! Appelle la presse !')],
      presente: [X('Você escolheu sozinho? E acertou? ...Tá, agora eu estou sem graça de verdade.|Você escolheu sozinha? E acertou? ...Tá, agora eu estou sem graça de verdade.', 'You picked it yourself? And got it right? ...Okay, now I’m actually blushing.|You picked it yourself? And got it right? ...Okay, now I’m actually blushing.', '¿Lo elegiste solo? ¿Y acertaste? ...Bueno, ahora sí me dio vergüenza.|¿Lo elegiste sola? ¿Y acertaste? ...Bueno, ahora sí me dio vergüenza.', 'L’hai scelto da solo? E ci hai preso? ...Ok, ora sono imbarazzata davvero.|L’hai scelto da sola? E ci hai preso? ...Ok, ora sono imbarazzata davvero.', 'Tu l’as choisi tout seul ? Et c’est réussi ? ...Bon, là je rougis vraiment.|Tu l’as choisi toute seule ? Et c’est réussi ? ...Bon, là je rougis vraiment.'),
        X('Vou usar até desmanchar. E depois eu emolduro.', 'I’ll wear it till it falls apart. Then I’ll frame it.', 'Lo usaré hasta que se deshaga. Y después lo enmarco.', 'Lo metterò finché si disfa. Poi lo incornicio.', 'Je le porterai jusqu’à l’usure. Puis je l’encadre.'),
        X('O Índigo vai analisar a costura e eu vou só amar. Cada um com o seu dom.', 'Indigo will inspect the seams and I’ll just love it. To each their gift.', 'Índigo analizará la costura y yo solo voy a amarlo. Cada uno con su don.', 'Indaco esaminerà le cuciture e io lo amerò e basta. A ognuno il suo dono.', 'Indigo inspectera les coutures et moi je vais juste l’adorer. Chacun son don.'),
        X('Isso é para mim? Para MIM? Vou ali gritar no banheiro e já volto.', 'This is for me? For ME? I’m going to go scream in the bathroom, be right back.', '¿Es para mí? ¿Para MÍ? Voy a gritar al baño y vuelvo.', 'È per me? Per ME? Vado a urlare in bagno e torno.', 'C’est pour moi ? Pour MOI ? Je vais crier dans la salle de bains et je reviens.'),
        X('Ganhei presente e nem é sexta-feira treze.', 'A present, and it’s not even Friday the 13th.', 'Un regalo y ni siquiera es viernes trece.', 'Un regalo e non è nemmeno venerdì tredici.', 'Un cadeau, et ce n’est même pas vendredi treize.')],
      gosto: [X('Escuro, dramático e confortável. Você fez um retrato meu em pano.', 'Dark, dramatic and comfy. You made my portrait in fabric.', 'Oscuro, dramático y cómodo. Hiciste mi retrato en tela.', 'Scuro, drammatico e comodo. Mi hai fatto il ritratto in stoffa.', 'Sombre, dramatique et confortable. Tu as fait mon portrait en tissu.'),
        X('Isso é TÃO eu que eu achei que já era meu.', 'This is SO me I thought I already owned it.', 'Es TAN yo que pensé que ya era mío.', 'È COSÌ da me che pensavo fosse già mio.', 'C’est TELLEMENT moi que j’ai cru que je l’avais déjà.')],
      caro: [X('Tem zero demais nessa etiqueta. Um deles é desenho, né?', 'There are too many zeros on this tag. One of them’s a doodle, right?', 'Hay demasiados ceros en la etiqueta. Uno es un dibujo, ¿no?', 'Ci sono troppi zeri sull’etichetta. Uno è un disegno, vero?', 'Il y a trop de zéros sur l’étiquette. L’un d’eux est un dessin, non ?'),
        X('Por esse preço eu espero que ela conte piada.', 'At this price I expect it to tell jokes.', 'Por ese precio espero que cuente chistes.', 'A quel prezzo mi aspetto che racconti barzellette.', 'À ce prix-là, j’espère qu’elle raconte des blagues.')],
      usando: [X('Reconhece? Foi você que me deu. Hoje três pessoas elogiaram e uma fez o sinal da cruz.', 'Recognize it? You gave it to me. Three people praised it today and one made the sign of the cross.', '¿La reconoces? Me la diste tú. Hoy tres la elogiaron y una se persignó.', 'Lo riconosci? Me l’hai regalato tu. Oggi tre complimenti e un segno della croce.', 'Tu reconnais ? C’est ton cadeau. Trois compliments aujourd’hui et un signe de croix.'),
        X('Estou usando o seu presente. Ele combina com o meu humor: preto por fora, feliz por dentro.', 'I’m wearing your gift. It matches my mood: black outside, happy inside.', 'Llevo tu regalo. Combina con mi humor: negro por fuera, feliz por dentro.', 'Indosso il tuo regalo. Va d’accordo col mio umore: nero fuori, felice dentro.', 'Je porte ton cadeau. Il va avec mon humeur : noir dehors, heureux dedans.')],
    },
    indigo: {
      prova: [X('O ombro senta bem. A manga precisa de meio centímetro. Meio.', 'The shoulder sits well. The sleeve needs half a centimeter. Half.', 'El hombro asienta bien. A la manga le falta medio centímetro. Medio.', 'La spalla cade bene. Alla manica serve mezzo centimetro. Mezzo.', 'L’épaule tombe bien. La manche demande un demi-centimètre. Demi.'),
        X('Caminhe três passos e olhe de novo. Roupa se julga andando.', 'Take three steps and look again. Clothes are judged in motion.', 'Camina tres pasos y mira de nuevo. La ropa se juzga andando.', 'Tre passi e guarda di nuovo. I vestiti si giudicano camminando.', 'Trois pas et regarde encore. Un vêtement se juge en marchant.'),
        X('Estou tentando não virar do avesso para ver a costura. Falhei.', 'I’m trying not to turn it inside out to check the seams. I failed.', 'Intento no darlo vuelta para ver la costura. Fallé.', 'Cerco di non rivoltarlo per vedere le cuciture. Ho fallito.', 'J’essaie de ne pas le retourner pour voir les coutures. Raté.')],
      presente: [X('Você escolheu uma roupa. Para mim. Você tem ideia da coragem que isso exige?', 'You chose clothes. For me. Do you know how brave that is?', 'Elegiste ropa. Para mí. ¿Sabes el valor que eso exige?', 'Hai scelto un vestito. Per me. Hai idea del coraggio che ci vuole?', 'Tu as choisi un vêtement. Pour moi. Tu sais le courage que ça demande ?'),
        X('Passo a vida vestindo os outros. Quase ninguém faz isso por mim. Obrigado.', 'I spend my life dressing others. Hardly anyone does it for me. Thank you.', 'Paso la vida vistiendo a otros. Casi nadie lo hace por mí. Gracias.', 'Passo la vita a vestire gli altri. Quasi nessuno lo fa per me. Grazie.', 'Je passe ma vie à habiller les autres. Presque personne ne le fait pour moi. Merci.'),
        X('Vou guardar o papel do embrulho também. E a data.', 'I’ll keep the wrapping paper too. And the date.', 'Voy a guardar el papel también. Y la fecha.', 'Conserverò anche la carta. E la data.', 'Je garde aussi le papier. Et la date.'),
        X('Tem defeito? Tem um. Está comigo, e não tira os olhos de você.', 'Any flaw? Just one. It’s on me, and I can’t take my eyes off you.', '¿Algún defecto? Uno. Lo tengo yo, que no dejo de mirarte.', 'Difetti? Uno. Ce l’ho io, che non smetto di guardarti.', 'Un défaut ? Un seul. C’est moi, qui ne te quitte pas des yeux.'),
        X('Bonito. Muito bonito. E eu não digo "bonito" por educação.', 'Beautiful. Truly beautiful. And I never say that out of politeness.', 'Hermoso. Muy hermoso. Y no lo digo por cortesía.', 'Bello. Molto bello. E non lo dico per educazione.', 'C’est beau. Très beau. Et je ne dis jamais ça par politesse.')],
      gosto: [X('Linha limpa, cor calma, tecido honesto. Você me leu.', 'Clean line, calm color, honest fabric. You read me.', 'Línea limpia, color calmo, tela honesta. Me leíste.', 'Linea pulita, colore calmo, tessuto onesto. Mi hai letto.', 'Ligne nette, couleur calme, tissu honnête. Tu m’as lu.'),
        X('É a peça que eu ficaria olhando sem comprar. Obrigado por comprar.', 'It’s the piece I’d stare at without buying. Thank you for buying it.', 'Es la prenda que miraría sin comprar. Gracias por comprarla.', 'È il capo che guarderei senza comprare. Grazie di averlo comprato.', 'C’est la pièce que je regarderais sans l’acheter. Merci de l’avoir fait.')],
      caro: [X('Vi a etiqueta. Sei quanto custa fazer. Você pagou o lustre da loja também.', 'I saw the tag. I know what it costs to make. You paid for the store’s chandelier too.', 'Vi la etiqueta. Sé cuánto cuesta hacerlo. Pagaste también la araña de la tienda.', 'Ho visto il cartellino. So quanto costa farlo. Hai pagato anche il lampadario.', 'J’ai vu l’étiquette. Je sais ce que ça coûte à faire. Tu as payé le lustre aussi.'),
        X('É caro demais. E perfeito demais. Estou dividido ao meio, na costura.', 'It’s too expensive. And too perfect. I’m split in half, along the seam.', 'Es demasiado caro. Y demasiado perfecto. Estoy partido al medio, en la costura.', 'È troppo caro. E troppo perfetto. Sono diviso a metà, sulla cucitura.', 'C’est trop cher. Et trop parfait. Je suis partagé en deux, sur la couture.')],
      usando: [X('É a sua. Hoje eu quis sair vestido de alguém que gosta de mim.', 'It’s the one you gave me. Today I wanted to wear someone who cares about me.', 'Es la tuya. Hoy quise vestirme de alguien que me quiere.', 'È il tuo regalo. Oggi volevo indossare qualcuno che mi vuole bene.', 'C’est ton cadeau. Aujourd’hui, je voulais porter quelqu’un qui m’aime.'),
        X('Me perguntaram de que marca era. Respondi "presente".', 'Someone asked what brand it was. I said “a gift.”', 'Me preguntaron de qué marca era. Respondí "regalo".', 'Mi hanno chiesto la marca. Ho risposto “regalo”.', 'On m’a demandé la marque. J’ai répondu « cadeau ».')],
    },
    breno: {
      prova: [X('Consigo levantar o braço? Consigo. Aprovada.', 'Can I lift my arm? Yes. Approved.', '¿Puedo levantar el brazo? Sí. Aprobada.', 'Riesco ad alzare il braccio? Sì. Approvata.', 'Je peux lever le bras ? Oui. Validé.'),
        X('Eu faço pose ou fico normal? ...O que é normal? Esqueci.', 'Should I pose or act normal? ...What’s normal? I forgot.', '¿Poso o me quedo normal? ...¿Qué es normal? Lo olvidé.', 'Mi metto in posa o sto normale? ...Com’è normale? L’ho scordato.', 'Je pose ou je reste normal ? ...C’est quoi normal ? J’ai oublié.'),
        X('O Índigo falou que a minha gola "tem futuro". Será que essa tem?', 'Indigo said my collar “has a future.” Think this one does?', 'Índigo dijo que mi cuello "tiene futuro". ¿Este tendrá?', 'Indaco ha detto che il mio colletto “ha un futuro”. Questo ce l’ha?', 'Indigo a dit que mon col « a de l’avenir ». Et celui-ci ?')],
      presente: [X('Para mim? ...Faz muito tempo que ninguém me dá uma coisa sem querer nada.', 'For me? ...It’s been a long time since anyone gave me something without wanting anything.', '¿Para mí? ...Hace mucho que nadie me da algo sin querer nada a cambio.', 'Per me? ...È da tanto che nessuno mi dà qualcosa senza volere niente.', 'Pour moi ? ...Ça fait longtemps qu’on ne m’a rien donné sans rien attendre.'),
        X('Olha isso! Vou lavar à mão. Eu, lavando à mão. Você entendeu o nível.', 'Look at this! I’m hand-washing it. Me, hand-washing. That’s how much it means.', '¡Mira esto! Lo voy a lavar a mano. Yo, lavando a mano. Imagínate.', 'Guarda qui! Lo lavo a mano. Io, a mano. Capisci il livello.', 'Regarde ça ! Je le laverai à la main. Moi, à la main. Tu vois le niveau.'),
        X('Obrigado. Sem piada, sem frase. Obrigado.', 'Thank you. No joke, no line. Thank you.', 'Gracias. Sin chiste, sin frase. Gracias.', 'Grazie. Niente battute, niente frasi. Grazie.', 'Merci. Sans blague, sans phrase. Merci.'),
        X('Você acertou o tamanho do meu ombro. Ninguém acerta o tamanho do meu ombro.', 'You got my shoulder size right. No one gets my shoulder size right.', 'Acertaste el tamaño de mis hombros. Nadie acierta mis hombros.', 'Hai azzeccato la misura delle mie spalle. Nessuno ci riesce.', 'Tu as trouvé la bonne taille d’épaules. Personne n’y arrive.'),
        X('Eu vou usar hoje. E amanhã. Me avisa quando virar problema.', 'I’ll wear it today. And tomorrow. Tell me when it becomes a problem.', 'Lo uso hoy. Y mañana. Avísame cuando sea un problema.', 'Lo metto oggi. E domani. Avvisami quando diventa un problema.', 'Je le mets aujourd’hui. Et demain. Préviens-moi quand ça pose problème.')],
      gosto: [X('Aguenta agachamento e jantar. Peça completa.', 'Handles squats and dinner. The complete package.', 'Aguanta sentadilla y cena. Prenda completa.', 'Regge squat e cena. Capo completo.', 'Ça tient les squats et le dîner. Pièce complète.'),
        X('Isso é muito eu. O eu de agora, não o do vídeo.', 'This is so me. The me of now, not the one in the videos.', 'Es muy yo. El yo de ahora, no el del video.', 'È proprio da me. Il me di adesso, non quello dei video.', 'C’est tout moi. Le moi d’aujourd’hui, pas celui des vidéos.')],
      caro: [X('Fiz a conta de cabeça. Parei a conta de cabeça. É presente. Obrigado.', 'I did the math in my head. I stopped the math. It’s a gift. Thank you.', 'Hice la cuenta mental. Paré la cuenta. Es un regalo. Gracias.', 'Ho fatto i conti a mente. Ho smesso. È un regalo. Grazie.', 'J’ai calculé de tête. J’ai arrêté. C’est un cadeau. Merci.'),
        X('Isso pagava três parcelas da Morena! ...Mas a Morena não me abraça.', 'This would pay three installments on Morena! ...But Morena doesn’t hug me.', '¡Esto pagaba tres cuotas de Morena! ...Pero Morena no me abraza.', 'Ci pagavo tre rate di Morena! ...Ma Morena non mi abbraccia.', 'Ça payait trois mensualités de Morena ! ...Mais Morena ne me fait pas de câlins.')],
      usando: [X('Olha o que eu estou usando! Três pessoas perguntaram onde comprei. Falei "não vende, eu que ganhei".', 'Look what I’m wearing! Three people asked where I got it. I said “not for sale, it was a gift.”', '¡Mira lo que llevo! Tres personas preguntaron dónde lo compré. Dije "no se vende, me lo regalaron".', 'Guarda cosa indosso! In tre mi hanno chiesto dove l’ho comprato. “Non si vende, è un regalo”.', 'Regarde ce que je porte ! Trois personnes m’ont demandé où je l’ai acheté. « Pas à vendre, c’est un cadeau. »'),
        X('Treinei com outra para não suar nessa. Isso é amor em linguagem de academia.', 'I trained in another one so I wouldn’t sweat in this. That’s love, in gym language.', 'Entrené con otra para no sudar esta. Eso es amor en idioma de gimnasio.', 'Mi sono allenato con un’altra per non sudare questa. È amore, in lingua da palestra.', 'Je me suis entraîné avec un autre pour ne pas transpirer dans celui-ci. L’amour, version salle de sport.')],
    },
  };
  // as paletas das cores (a de cada loja: a alfaiataria é sóbria, a Rua Nove é viva, a Grife Brisa tem de tudo)
  const PAL = {
    ind: ['#f2efe6', '#1c1c1f', '#2c3a5c', '#1f2a44', '#4a6fa5', '#9bd1f0', '#8c9199', '#5b5f66', '#d8c39a', '#b98a5a', '#7a4a2a', '#4f7a5a', '#556b2f', '#a3162a', '#6a1424', '#c98a96', '#7a4fb0', '#c9a43a'],
    alf: ['#141416', '#1c1c1f', '#2a2d33', '#4a4d52', '#8c9199', '#1f2a44', '#141c34', '#5a1a26', '#6a1424', '#3a3f47', '#7a4a2a', '#d8c39a', '#f2efe6', '#f8f8f4', '#c9a043', '#a3162a', '#1f6a4d', '#c98a96'],
    str: ['#1c1c1f', '#f4f4f0', '#5b5f66', '#e8742a', '#f2c230', '#3fb7b0', '#d95fa0', '#7a4fb0', '#c8352b', '#556b2f', '#4a6fa5', '#1f3a73', '#3fe06a', '#b9a6e0', '#e8a0b8', '#9bd1f0', '#2e3b1f', '#b9a36a'],
    ger: ['#f2f2ee', '#1c1c1f', '#8c9199', '#c8352b', '#e8742a', '#f2c230', '#6cae3e', '#1f7a4d', '#3fb7b0', '#3a64b8', '#1f3a73', '#7a4fb0', '#d95fa0', '#f4a6c0', '#7a4a2a', '#d8c39a', '#b98a5a', '#9bd1f0'],
  };
  const COR_SACOLA = { ind: 0x2c3a5c, alf: 0x24392f, str: 0xf2c230, ger: 0xe86a9a, bar: 0x1c1c1f, sal: 0xf4a6c0 };   // (8.0.10) bar/sal: os dois salões
  const CORES_CLI = [['#3fb7b0', '#2a3a5a'], ['#f2c230', '#3a3a40'], ['#e86a9a', '#2a2a2e'], ['#4f9a3f', '#8a6a4a'], ['#c8352b', '#2a3a5a'], ['#f4f4f0', '#3f7ab0'], ['#7a4fb0', '#3a3a40'], ['#e8742a', '#1c1c1f']];

  function criar(C) {
    const nomeVend = (v) => (C.M.pais ? C.M.pais.nomes(NOME_VEND[v]) : NOME_VEND[v]);   // (8.1.2) o nome de quem atende muda com o país e o clube
    const api = C.api, S = api.S, T = C.T, t = C.t, M = C.M, IN = C.ind || null, QUEM = IN ? IN.quem : 'mtAt'; if (IN) VEND.ind = IN.falas;   // (8.4.22) IN: a loja do Índigo (irmaos.js) usa o mesmo painel, com o desconto da amizade e as peças que vão abrindo
    const precoR = (R) => (IN && R.loja === 3 ? IN.preco(R) : R.preco | 0);
    const L = { R: null, rm: null, cli: [], tCli: 0, ocup: {}, nav: null, painel: null, giro: 0, giroA: null, falaV: '', sessao: false, provando: null };
    const som = () => { try { api.som(); } catch (e) { /* sem som */ } };
    const RPS = () => { const s = S(), f2 = s && s.f2; return f2 && f2._roupas ? f2._roupas : null; };
    const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
    const listaDe = (f) => { const R = RPS(); return R ? R.ROUPAS[f ? 'F' : 'M'] : []; };
    const daVit = (vit, f) => { const Lr = listaDe(f); return Lr.map((r, i) => i).filter((i) => Lr[i].vit === vit && (!IN || IN.tem(Lr[i]))).sort((a, b) => Lr[a].preco - Lr[b].preco || a - b); };
    //   (o save é lido uma vez e guardado: o painel pergunta várias vezes por célula; quem grava ou redesenha o painel limpa a cópia)
    let f2c = null;
    const hF2 = () => { if (f2c) return f2c; try { f2c = api.historia().ler('fase2') || {}; } catch (e) { f2c = {}; } return f2c; };
    const gravarF2 = (mud) => { try { api.historia().gravar('fase2', Object.assign({}, hF2(), mud)); } catch (e) { console.warn('[Roupas] save da Fase 2:', e); } f2c = null; };
    const minhas = () => (hF2().roupasLoja || []).slice();
    const vestindo = () => { const r = hF2().roupa; return r && r.id >= 0 ? r.id : -1; };
    const coresVestidas = () => { const r = hF2().roupa, Lr = listaDe(fem()); if (!r || !(r.id >= 0) || !Lr[r.id]) return null; return RPS().c4(r.cores && r.cores.length ? r.cores : Lr[r.id].c); };
    const mil = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
    const parJunto = () => { if (L.casa) return L.casa.par || null; const p = C.parCasa(); return p && M.junto === p.id && M.comp && M.comp.ator() ? p : null; };   // (8.0.50) L.casa: o guarda-roupa de casa (armario)
    const refazPar = (prova) => (L.casa ? L.casa.refazer(prova) : M.comp.refazerAtor(prova));
    const femPar = (p) => !NPC_HOMEM[p.id];
    const pres = () => { const m = C.mt(); if (!m.presentes) m.presentes = {}; if (!m.presentesTem) m.presentesTem = {}; return m; };

    // ---------------------------------------------------------------- A PIXEL ART DE CADA PEÇA (40 x 48): a blusa com a estampa de verdade
    //   (amostraRoupa do fase2.js), as mangas, a parte de baixo (calça, bermuda, short, saia, vestido, macacão, jardineira) e o contorno
    const cacheIco = new Map();
    function iconeRoupa(R, c) {
      const RR = RPS(), cc = RR.c4(c || R.c), chave = R.n + '|' + cc.join(','); if (cacheIco.has(chave)) return cacheIco.get(chave);
      const cv = document.createElement('canvas'); cv.width = 40; cv.height = 48; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      const tmp = document.createElement('canvas'); tmp.width = 32; tmp.height = 32; try { RR.amostraRoupa(tmp, R, cc); } catch (e) { /* sem estampa */ }
      const box = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
      const esc = (h, f) => { const n = parseInt(String(h).slice(1), 16), k = (s) => Math.round(((n >> s) & 255) * f); return 'rgb(' + k(16) + ',' + k(8) + ',' + k(0) + ')'; };
      const longo = R.solta || R.m || R.capuz || R.jaqueta || R.e && (R.e.p === 'terno' || R.e.p === 'smoking'), alt = R.t === 'vestido' ? 20 : longo ? 25 : 20;
      // a parte de baixo primeiro (a blusa cobre a cintura)
      const c1 = R.t === 'vestido' || R.t === 'macacao' ? cc[0] : cc[1];
      if (R.t === 'calca' || R.t === 'macacao' || R.t === 'jardineira') { box(10, 22, 9, 22, c1); box(21, 22, 9, 22, c1); box(19, 22, 2, 6, c1); box(10, 44, 9, 3, '#2a2a2e'); box(21, 44, 9, 3, '#2a2a2e'); }
      else if (R.t === 'bermuda') { box(10, 22, 9, 12, c1); box(21, 22, 9, 12, c1); box(19, 22, 2, 6, c1); }
      else if (R.t === 'short') { box(10, 22, 20, 8, c1); g.clearRect(19, 27, 2, 3); }
      else if (R.t === 'saia') { for (let y = 0; y < 12; y++) box(9 - (y >> 2), 22 + y, 22 + (y >> 2) * 2, 1, c1); }
      else if (R.t === 'vestido') { const n = R.longa ? 24 : 14; for (let y = 0; y < n; y++) { const x0 = 9 - (y / 4 | 0), w = 22 + (y / 4 | 0) * 2; box(x0, 22 + y, w, 1, cc[0]); if (y > 2) for (const q of [0.3, 0.7]) box(Math.round(x0 + w * q), 22 + y, 1, 1, esc(cc[0], 0.84)); } }
      if (R.t === 'jardineira') { box(12, 14, 16, 10, c1); box(12, 8, 3, 6, c1); box(25, 8, 3, 6, c1); }
      // as mangas (longas, curtas ou nenhuma) e a blusa com a estampa
      const manga = R.regata || R.top ? 0 : R.m ? 18 : 7, cm = esc(cc[0], 0.88);
      if (manga) { box(3, 5, 6, manga, cm); box(31, 5, 6, manga, cm); box(3, 5 + manga - 2, 6, 2, esc(cc[0], 0.72)); box(31, 5 + manga - 2, 6, 2, esc(cc[0], 0.72)); }
      g.drawImage(tmp, 4, 0, 24, R.top ? 10 : alt, 8, 4, 24, R.top ? 10 : alt);
      box(8, 4, 1, R.top ? 10 : alt, 'rgba(0,0,0,0.18)'); box(31, 4, 1, R.top ? 10 : alt, 'rgba(0,0,0,0.18)');
      if (R.capuz) { box(12, 1, 16, 3, esc(cc[0], 0.8)); }
      // o contorno escuro (pixel art): toda célula vazia vizinha de uma cheia
      const im = g.getImageData(0, 0, 40, 48), d = im.data, cheio = (x, y) => x >= 0 && y >= 0 && x < 40 && y < 48 && d[(y * 40 + x) * 4 + 3] > 40, borda = [];
      for (let y = 0; y < 48; y++) for (let x = 0; x < 40; x++) if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) borda.push(x, y);
      for (let i = 0; i < borda.length; i += 2) { const k = (borda[i + 1] * 40 + borda[i]) * 4; d[k] = 12; d[k + 1] = 20; d[k + 2] = 32; d[k + 3] = 255; }
      g.putImageData(im, 0, 0);
      if (cacheIco.size > 160) cacheIco.clear(); cacheIco.set(chave, cv); return cv;
    }
    const copia = (cv, cls) => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); if (cls) c.className = cls; return c; };

    // ---------------------------------------------------------------- A GRADE E O A* (os clientes e quem vai até o espelho), como a companhia
    const CEL = 0.2, RR = 0.26;
    function montarNav(R) {
      const Lm = R.lim, nx = Math.floor((Lm.x1 - Lm.x0) / CEL) + 1, nz = Math.floor((Lm.z1 - Lm.z0) / CEL) + 1, livre = new Uint8Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = Lm.x0 + i * CEL, z = Lm.z0 + j * CEL; let ok = 1; for (const b of R.col) if (x > b.x0 - RR && x < b.x1 + RR && z > b.z0 - RR && z < b.z1 + RR) { ok = 0; break; } livre[j * nx + i] = ok; }
      L.nav = { nx, nz, livre, x0: Lm.x0, z0: Lm.z0, g: new Float32Array(nx * nz), de: new Int32Array(nx * nz), fe: new Uint8Array(nx * nz) };
    }
    const celDe = (x, z) => { const N = L.nav; return [clamp(Math.round((x - N.x0) / CEL), 0, N.nx - 1), clamp(Math.round((z - N.z0) / CEL), 0, N.nz - 1)]; };
    const livreEm = (i, j) => { const N = L.nav, O = L.obst; if (O) { const x = N.x0 + i * CEL, z = N.z0 + j * CEL; for (const q of O) if ((q.x - x) * (q.x - x) + (q.z - z) * (q.z - z) < 0.4) return false; } return i >= 0 && j >= 0 && i < N.nx && j < N.nz && N.livre[j * N.nx + i] === 1; };   // (8.1.10) L.obst: os corpos no caminho (o jogador e os outros)
    function maisPerto(i, j) { if (livreEm(i, j)) return [i, j]; for (let r = 1; r < 9; r++) { let m = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !livreEm(i + di, j + dj)) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; m = [i + di, j + dj]; } } if (m) return m; } return null; }
    function vista(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.1); for (let k = 1; k < n; k++) { const u = k / n, [i, j] = celDe(ax + (bx - ax) * u, az + (bz - az) * u); if (!livreEm(i, j)) return false; } return true; }
    // (8.0.44, pedido do Herick) NINGUÉM PASSA DO PONTO E VOLTA: o caminho da grade acaba na célula livre mais perto do destino, que às vezes fica
    //   do outro lado dele (o garçom passava da mesa e voltava). Se o trecho final dá meia-volta em menos de 0,7 m, o ponto da grade sai.
    const semVaivem = (pts, x0, z0) => { for (let i = pts.length - 2; i >= 0; i--) { const a = i ? pts[i - 1] : { x: x0, z: z0 }, b = pts[i], c = pts[i + 1], v1x = b.x - a.x, v1z = b.z - a.z, v2x = c.x - b.x, v2z = c.z - b.z; if (Math.hypot(v2x, v2z) < 0.7 && v1x * v2x + v1z * v2z < 0) pts.splice(i, 1); } return pts; };
    function caminho(x0, z0, x1, z1) {
      const N = L.nav; if (!N) return [{ x: x1, z: z1 }]; const a = maisPerto(...celDe(x0, z0)), b = maisPerto(...celDe(x1, z1)); if (!a || !b) return null;
      const fim = { x: N.x0 + b[0] * CEL, z: N.z0 + b[1] * CEL }; if (vista(x0, z0, fim.x, fim.z)) return [fim];
      const n = N.nx * N.nz, g = N.g, de = N.de, fe = N.fe, H = []; g.fill(1e9); de.fill(-1); fe.fill(0);
      const idx = (i, j) => j * N.nx + i, h = (i, j) => Math.hypot(i - b[0], j - b[1]);
      const push = (f, k) => { H.push(f, k); let c = H.length / 2 - 1; while (c > 0) { const p = (c - 1) >> 1; if (H[2 * p] <= H[2 * c]) break; [H[2 * p], H[2 * c]] = [H[2 * c], H[2 * p]]; [H[2 * p + 1], H[2 * c + 1]] = [H[2 * c + 1], H[2 * p + 1]]; c = p; } };
      const pop = () => { const k = H[1], fl = H.pop(), kl = H.pop(); if (H.length) { H[0] = kl; H[1] = fl; let c = 0; const m = H.length / 2; for (;;) { const l = 2 * c + 1, r = l + 1; let q = c; if (l < m && H[2 * l] < H[2 * q]) q = l; if (r < m && H[2 * r] < H[2 * q]) q = r; if (q === c) break; [H[2 * q], H[2 * c]] = [H[2 * c], H[2 * q]]; [H[2 * q + 1], H[2 * c + 1]] = [H[2 * c + 1], H[2 * q + 1]]; c = q; } } return k; };
      g[idx(a[0], a[1])] = 0; push(h(a[0], a[1]), idx(a[0], a[1])); let ok = false, it = 0;
      while (H.length && it++ < Math.min(n, 4000)) { const k0 = pop(); if (fe[k0]) continue; fe[k0] = 1; const i = k0 % N.nx, j = (k0 / N.nx) | 0; if (i === b[0] && j === b[1]) { ok = true; break; }
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const p = i + di, q = j + dj; if (!livreEm(p, q)) continue; if (di && dj && (!livreEm(i + di, j) || !livreEm(i, j + dj))) continue; const k1 = idx(p, q); if (fe[k1]) continue; const ng = g[k0] + (di && dj ? 1.414 : 1); if (ng < g[k1]) { g[k1] = ng; de[k1] = k0; push(ng + h(p, q), k1); } } }
      if (!ok) return null;
      const cs = []; for (let k = idx(b[0], b[1]); k >= 0; k = de[k]) cs.push({ x: N.x0 + (k % N.nx) * CEL, z: N.z0 + ((k / N.nx) | 0) * CEL }); cs.reverse();
      const out = []; let ax = x0, az = z0, k = 0; while (k < cs.length) { let far = k; for (let q = Math.min(cs.length - 1, k + 40); q > k; q--) if (vista(ax, az, cs[q].x, cs[q].z)) { far = q; break; } out.push(cs[far]); ax = cs[far].x; az = cs[far].z; k = far + 1; }
      return out;
    }
    // anda até (x, z) pelo A*, com o ponto exato no fim (o assento, o espelho)
    //   (se não chegar a tempo, encostado num móvel, chega de vez: a cena nunca fica presa)
    const ir = (A, x, z, vel, vale, fr) => {   // (8.0.44) vale(): a viagem ainda é esta? (quem mudou de destino no caminho não é encaixado no ponto antigo)
      const x9 = fr ? fr.x : x, z9 = fr ? fr.z : z;                        // (8.1.10) fr: a frente do assento (chega por ela, sem atravessar a mesinha nem o braço do sofá)
      const r = semVaivem((caminho(A.x, A.z, x9, z9) || []).concat([{ x: x9, z: z9 }]), A.x, A.z).concat(fr ? [{ x, z }] : []), pts = r.map((p) => [p.x, p.z]);   // (8.0.44) sem o vai e volta no fim
       let d = 0, ax = A.x, az = A.z; for (const q of pts) { d += Math.hypot(q[0] - ax, q[1] - az); ax = q[0]; az = q[1]; }
      const v = vel || 1.6, lim = new Promise((ok) => setTimeout(ok, (d / v) * 1600 + (vale ? 12000 : 1500)));
      return Promise.race([api.andar(A, pts, v), lim]).then(() => { if (vale && !vale()) return; if (Math.hypot(A.x - x, A.z - z) > 0.05) { A.x = x; A.z = z; } A.rota = null; A.rotaRes = null; A.andando = false; });
    };

    // ---------------------------------------------------------------- OS CLIENTES (como os da lojinha do píer, com A*)
    const lotacao = () => { const h = C.dd().hora; if (L.rm && L.rm.lot) return L.rm.lot(h); return h >= 8 && h < 20 ? 3 : h >= 6 && h < 22 ? 2 : 1; };   // (8.0.44) o lugar pode dizer a lotação dele (rm.lot: o cassino enche à noite)
    // (8.0.44) o assento do ponto (o da sala que fica no mesmo lugar): quem senta marca, para o jogador não sentar em cima; ocupado pelo jogador, o ponto não serve
    const assentoDe = (P) => { const As = S().assentos; if (!P || !P.senta || !L.R || !As) return null; if (P._as === undefined) P._as = As.find((a) => Math.hypot(a.x - P.x, a.z - P.z) < 0.2) || null; return P._as; };
    const soltarAs = (c) => { if (c.as) { if (c.as.ocupado === c.A) c.as.ocupado = null; c.as = null; } };
    const reservado = (k) => L.sessao && (L.rm.reserva || ['espelho']).includes(k);   // (8.0.32) os pontos perto de onde ele prova (o espelho; no estúdio de tatuagem, o mural e o arquivo)
    const livresPontos = (sem) => Object.keys(L.rm.pontos).filter((k) => { if (L.ocup[k] || k === sem || reservado(k)) return false; const as = assentoDe(L.rm.pontos[k]); return !(as && as.ocupado); });
    function novoCliente(dentro) {
      const rm = L.rm; if (!rm) return; const lv = livresPontos(); if (!lv.length) return;
      const f = Math.random() < 0.5, cs = pick(CORES_CLI), seed = 500 + Math.floor(Math.random() * 400);
      const daLoja = Math.random() < ({ alf: 0.55, str: 0.6, ger: 0.35 }[rm.vit] || 0.4), ids = daLoja ? daVit(rm.vit, f).filter((i) => listaDe(f)[i].preco < 9000 || Math.random() < 0.3) : [], id = ids.length ? pick(ids) : -1;
      let A = null; try { A = api.criarNPCFixo(api.apFixa(seed, f ? 'F' : 'M'), f, 1 + Math.floor(Math.random() * 6), [cs[0], cs[1], '#f4f4f0', '#3a3a40'], id >= 0 ? { roupaId: id } : null); } catch (e) { console.warn('[Roupas] cliente:', e); return; }
      A.y = 0; A.vel = 1.05; const c = { A, vez: 1 + Math.floor(Math.random() * 3), ponto: null, e: 'vai', t: 0, sacola: null };
      L.cli.push(c);
      if (dentro) {                                                        // já estava lá dentro quando ele chegou: começa parado num ponto
        const k = pick(lv); L.ocup[k] = true; c.ponto = k; const P = rm.pontos[k]; A.x = P.x; A.z = P.z; parar(c, P); c.t = rnd(2, (P.senta ? 10 : 7));
      } else { A.x = rm.porta.x + rnd(-0.3, 0.3); A.z = rm.porta.z; A.yaw = A.yawAlvo = Math.PI / 2; A.tipo = 'cena'; irPonto(c, pick(lv)); }
    }
    function parar(c, P) {
      const A = c.A; A.rota = null; A.andando = false; A.yawAlvo = P.yaw != null ? P.yaw : A.yaw;
      if (P.senta) { A.tipo = 'senta'; A.sentado = true; A.assento = P.senta; A.x = P.x; A.z = P.z; A.yaw = A.yawAlvo; const as = assentoDe(P); if (as && !as.ocupado) { as.ocupado = A; c.as = as; } } else { A.tipo = 'senta'; A.sentado = false; }
      A.tQuieto = 0; c.e = 'olha';
    }
    // (8.1.10) a frente livre de um assento: o lado para onde ele olha (sofá, cadeira) ou, na banqueta do balcão, o lado de trás
    function frente(P) { if (!P || !P.senta || !L.nav) return null; if (P._fr !== undefined) return P._fr; const dx = Math.cos(P.yaw || 0), dz = -Math.sin(P.yaw || 0); P._fr = null; for (const s of [0.66, -0.66]) { const q = { x: P.x + dx * s, z: P.z + dz * s }, [i, j] = celDe(q.x, q.z); if (livreEm(i, j)) { P._fr = q; break; } } return P._fr; }
    // (8.1.10, pedido do Herick: "ainda tem gente se atravessando") NINGUÉM PASSA POR DENTRO DE NINGUÉM: quem anda e encontra um corpo na frente para, espera um pouco e contorna
    function desviarCorpo(c, dt) {
      const A = c.A, p = A.rota && A.rota[0]; if (!p) { c.esp = 0; return; } const J = S().jog, dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz) || 1; let q = null;
      for (const B of S().npcs.concat([J])) { if (B === A || B.oculto) continue; const bx = B.x - A.x, bz = B.z - A.z, db = Math.hypot(bx, bz); if (db < 0.74 && db > 0.01 && (bx * dx + bz * dz) / (db * d) > 0.25 && !(B.sentado && A.rota.length === 1)) { q = B; break; } }
      if (!q) { c.esp = Math.max(0, (c.esp || 0) - dt * 0.5); return; }
      A.pausaT = 0.2; c.esp = (c.esp || 0) + dt; if (c.esp < 0.8) return;
      const f = A.rota[A.rota.length - 1], ass = c.ponto && L.rm.pontos[c.ponto], fr = ass && ass.senta ? frente(ass) : null, a = fr || f; L.obst = S().npcs.concat([J]).filter((B) => B !== A && !B.oculto && Math.hypot(B.x - A.x, B.z - A.z) < 2.6 && Math.hypot(B.x - a.x, B.z - a.z) > 0.5).map((B) => ({ x: B.x, z: B.z }));
      let r = null; try { r = caminho(A.x, A.z, a.x, a.z); } catch (e) { r = null; } finally { L.obst = null; }
      if (r && r.length) { A.rota = r.concat([{ x: a.x, z: a.z }], fr ? [{ x: f.x, z: f.z }] : []); A.pausaT = 0; c.esp = 0.3; } else if (c.esp > 3.5) { A.pausaT = 0; c.esp = 0; }   // (sem volta possível: depois de um tempo ele passa apertado)
    }
    // (8.1.10) com a tela preta: abre espaço em volta de onde o jogador vai ficar (a prova, a sessão). Quem estava ali vai para outro ponto livre
    function abrirEspaco(x, z, r) { for (const c of L.cli) { if (Math.hypot(c.A.x - x, c.A.z - z) > r && c.e !== 'vai' && c.e !== 'sai') continue; const lv = livresPontos().filter((k) => Math.hypot(L.rm.pontos[k].x - x, L.rm.pontos[k].z - z) > r); if (c.ponto) L.ocup[c.ponto] = false; soltarAs(c); c.A.rota = null; c.A.rotaRes = null; if (!lv.length) { c.e = 'fim'; continue; } const k = pick(lv), P = L.rm.pontos[k]; L.ocup[k] = true; c.ponto = k; c.A.x = P.x; c.A.z = P.z; parar(c, P); c.t = rnd(8, 16); } }
    function irPonto(c, k) {
      const rm = L.rm, A = c.A, Pa = c.ponto && rm.pontos[c.ponto]; if (Pa && Pa.senta && A.sentado) { const q = frente(Pa); if (q) { A.x = q.x; A.z = q.z; } }   // (8.1.10) levanta para a frente do assento
      if (c.ponto) L.ocup[c.ponto] = false; soltarAs(c); A.poseFn = null; c.ponto = k; A.sentado = false; A.tipo = 'cena';
      if (!k) { c.e = 'sai'; const pts = (caminho(A.x, A.z, rm.porta.x, rm.porta.z) || []).map((p) => [p.x, p.z]); pts.push([rm.porta.x, rm.porta.z + 0.6]); api.andar(A, pts, 1.05).then(() => { c.e = 'fim'; }); return; }
      L.ocup[k] = true; const P = rm.pontos[k]; c.e = 'vai';
      if (P.senta && (Math.hypot(S().jog.x - P.x, S().jog.z - P.z) < 0.7 || (assentoDe(P) && assentoDe(P).ocupado))) { L.ocup[k] = false; c.ponto = null; return irPonto(c, null); }   // ele está sentado ali
      ir(A, P.x, P.z, 1.05, () => c.e === 'vai' && c.ponto === k, frente(P)).then(() => { if (c.e !== 'vai' || c.ponto !== k) return; const as = assentoDe(P); if (as && as.ocupado && as.ocupado !== A) { L.ocup[k] = false; c.ponto = null; c.e = 'olha'; c.t = 0.3; A.tipo = 'senta'; A.sentado = false; return; }   // (8.0.44) o jogador sentou ali enquanto ele vinha: escolhe outro canto
        parar(c, P); c.t = P.caixa ? rnd(5, 8) : P.senta ? rnd(8, 14) : rnd(3.5, 7); });
    }
    function sacola(c) {                                                  // saiu do caixa: a sacola na mão (uma caixinha presa no antebraço)
      try { const geo = sacola.g || (sacola.g = new THREE.BoxGeometry(0.22, 0.26, 0.08)), cor = COR_SACOLA[L.rm.vit] || 0xe86a9a; sacola.m = sacola.m || {}; const mat = sacola.m[cor] || (sacola.m[cor] = new THREE.MeshLambertMaterial({ color: cor }));
        const ms = new THREE.Mesh(geo, mat); ms.position.set(0.02, -0.4, 0.06); const br = c.A.m.bracoD && (c.A.m.bracoD.cotovelo || c.A.m.bracoD); if (br) { br.add(ms); c.sacola = ms; } } catch (e) { /* sem sacola */ }
    }
    function tirarCliente(c) { if (c.ponto) L.ocup[c.ponto] = false; soltarAs(c); c.e = 'fim'; if (c.sacola && c.sacola.parent) c.sacola.parent.remove(c.sacola); c.sacola = null; try { api.descartarPessoa(c.A); } catch (e) { /* já saiu */ } }   // a sacola sai antes (a geometria e o material são de todas)
    function tickClientes(dt) {
      const rm = L.rm; if (!rm) return;
      if (L.cli.length < lotacao() && (L.tCli -= dt) <= 0) { if (Math.hypot(S().jog.x - rm.porta.x, S().jog.z - rm.porta.z) < 1.1) L.tCli = 1.5; else { L.tCli = rnd(10, 22); novoCliente(false); } }   // (8.1.10) com o jogador parado na porta, o próximo cliente espera lá fora
      for (const c of L.cli) {
        if (c.e === 'vai' || c.e === 'sai') desviarCorpo(c, dt);
        if (L.sessao && c.e === 'olha' && !reservado(c.ponto)) continue;   // (8.1.10) durante a prova e a sessão os outros ficam onde estão: ninguém cruza a cena
        if (c.e === 'vai' && c.ponto) { const as = assentoDe(rm.pontos[c.ponto]); if (as && as.ocupado && as.ocupado !== c.A) { const lv = livresPontos(c.ponto); irPonto(c, lv.length ? pick(lv) : null); continue; } }   // (8.0.44) alguém sentou onde ele ia (o jogador): muda de destino na hora, sem chegar em cima
        if (c.e === 'olha') {
          if (reservado(c.ponto)) { c.t = 0; }               // o espelho é de quem está provando
          if ((c.t -= dt) <= 0 && L.cli.some((q) => q !== c && (q.e === 'vai' || q.e === 'sai'))) c.t = rnd(1, 2.5);   // um andando por vez (cada boneco andando custa umas 10 chamadas)
          if (c.t <= 0) {
            const P = rm.pontos[c.ponto] || {}; if (P.caixa && !c.sacola && !rm.semSacola) sacola(c);
            c.vez--; let prox = null;
            if (c.vez > 0) { const lv = livresPontos(c.ponto).filter((k) => !rm.pontos[k].caixa || !c.sacola); prox = lv.length ? pick(lv) : null; }
            else if (!c.sacola && Math.random() < 0.4 && !L.ocup.caixa && rm.pontos.caixa) prox = 'caixa';   // às vezes finge que compra antes de sair
            irPonto(c, prox);
          }
        } else if (c.e === 'fim') { tirarCliente(c); c.saiu = true; }
      }
      if (L.cli.some((c) => c.saiu)) L.cli = L.cli.filter((c) => !c.saiu);
    }

    // ---------------------------------------------------------------- O VENDEDOR: a fala ao chegar (sem repetir a anterior)
    function falaChegada(vit, p) {
      const V = VEND[vit], h = C.dd().hora, Lf = V.oi.map((k) => t(k)), vi = vestindo(), Lr = listaDe(fem());
      Lf.push(t(pick(h < 12 ? V.manha : h < 18 ? V.tarde : V.noite)));
      if (p) for (const k of V.comPar) Lf.push(t(k, p.nome));
      if (vi >= 0 && Lr[vi] && Lr[vi].vit === vit) Lf.push(t(V.vestindo[0]));
      const ops = Lf.filter((x) => x !== L.falaV), f = (p && Math.random() < 0.45 ? t(pick(V.comPar), p.nome) : null) || pick(ops.length ? ops : Lf); L.falaV = f; return f;
    }
    const ult = {}, semRepetir = (Lp, k) => { const ops = Lp.length > 1 ? Lp.filter((x) => x !== ult[k]) : Lp, r = pick(ops); ult[k] = r; return r; };   // sorteia sem repetir a anterior do mesmo evento
    const falaV = (ev, ...a) => t(semRepetir(VEND[L.rm.vit][ev], 'v' + ev), ...a);
    const falaP = (id, ev) => { const Lp = (PRES[id] || {})[ev]; return Lp && Lp.length ? t(semRepetir(Lp, id + ev)) : ''; };

    // ---------------------------------------------------------------- O PAINEL (a HUD moderna: azul-escuro e amarelo)
    function css() {
      if (document.getElementById('rmCss')) return; const st = document.createElement('style'); st.id = 'rmCss';
      st.textContent = '#rmP{position:fixed;z-index:22;right:max(8px,env(safe-area-inset-right,0px));top:calc(8px + env(safe-area-inset-top,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));width:min(390px,52vw);background:#14202e;border:3px solid #f2c230;color:#f4f4ec;display:flex;flex-direction:column;box-shadow:0 6px 0 rgba(0,0,0,.45);box-sizing:border-box;font:600 12px/1.3 var(--font-body,sans-serif)}'
        + '#rmP .tp{display:flex;align-items:center;gap:8px;padding:8px 10px 6px;flex:none}#rmP h3{margin:0;flex:1;min-width:0;font:700 14px/1.15 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230;overflow-wrap:anywhere}#rmP .gr{font:700 12px/1.2 var(--font-display,monospace);white-space:nowrap}'
        + '#rmP button{font:700 12px/1.15 var(--font-display,monospace);min-height:40px;padding:5px 9px;background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer}#rmP button.pri{background:#f2c230;color:#14202e;border-color:#b88a10}#rmP button.on{background:#3a5a2a;border-color:#8fe04a}#rmP button:disabled{opacity:.45;cursor:default}'
        + '#rmP .fala{flex:none;margin:0 10px 6px;padding:6px 8px;background:#1b2c40;border-left:4px solid #f2c230;min-height:18px}#rmP .fala b{color:#f2c230;margin-right:4px}#rmP .fala:empty{display:none}'
        + '#rmP .abas{display:flex;gap:4px;padding:0 10px 6px;flex:none}#rmP .abas button{flex:1;min-width:0;min-height:40px;padding:4px}#rmP .abas button.on{background:#f2c230;color:#14202e;border-color:#b88a10}'
        + '#rmP .corpo{flex:1 1 auto;min-height:60px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:0 10px 8px;display:flex;flex-direction:column;gap:6px;scrollbar-width:thin;scrollbar-color:#3c5a7c transparent}#rmP .corpo>*{flex:none}'
        + '#rmP .det{background:#1b2c40;border:2px solid #2c4460;padding:7px;display:flex;gap:9px;align-items:flex-start}#rmP .det canvas{flex:none;width:80px;height:96px;image-rendering:pixelated;background:#22364c;border:2px solid #0c1420}#rmP .det .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}#rmP .det b{font:700 13px/1.2 var(--font-display,monospace)}#rmP .det .pr{color:#f2c230;font:700 12px/1 var(--font-display,monospace)}#rmP .det .bs{display:flex;flex-wrap:wrap;gap:4px}#rmP .det .bs button{flex:1 1 auto}'
        + '#rmP .cores{background:#1b2c40;border:2px solid #2c4460;padding:6px 7px;display:flex;flex-direction:column;gap:4px}#rmP .cores .gr4{display:grid;grid-template-columns:repeat(2,1fr);gap:4px}#rmP .cores .gr4 button{min-height:40px;font-size:12px;padding:4px}#rmP .cores .lin{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}#rmP .cores .lin i{display:block;height:40px;border:2px solid #0c1420;cursor:pointer;box-sizing:border-box}#rmP .cores .lin i.on{border-color:#fff;box-shadow:0 0 0 2px #f2c230}'
        + '#rmP .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:5px}#rmP .cel{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 3px;background:#1b2c40;border:2px solid #2c4460;min-height:44px;color:#f4f4ec}#rmP .cel canvas{width:40px;height:48px;image-rendering:pixelated}#rmP .cel span{font:700 12px/1.15 var(--font-display,monospace);text-align:center;overflow-wrap:anywhere}#rmP .cel em{font:700 12px/1 var(--font-display,monospace);font-style:normal;color:#f2c230}'
        + '#rmP .cel.sel{border-color:#f2c230;background:#2a4058}#rmP .cel.tem em{color:#8fe04a}#rmP .cel.uso{border-color:#8fe04a}#rmP .msg{flex:none;min-height:16px;padding:0 10px 6px;color:#f2c230}#rmP .msg:empty{min-height:0;padding:0}#rmP .vazio{padding:10px;color:#d8dee6}'
        + '@media (max-height:430px){#rmP .det canvas{width:40px;height:48px}#rmP .tp{padding:6px 8px 4px}}';   // (8.0.45, pedido do Herick: "palavras cortadas na exposição") o nome da loja e o nome de cada peça não são mais cortados (saíram as reticências do título e o limite de 3 linhas da célula): o texto quebra a linha e aparece inteiro
      document.head.appendChild(st);
    }
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const bt = (txt, fn, cls) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = () => { som(); fn(b); }; return b; };

    // ---- provar: no jogador (refazerJogador, sem mexer no save) ou no par (refaz o boneco da companhia); ele/ela gira para mostrar
    function provarEm(quem, id, cores, semGiro) {
      const RR = RPS(); L.provando = { id, cores: cores.slice() };
      if (quem === 'eu') { try { api.refazerJogador({ roupa: { id, cores: RR.c4(cores) } }); } catch (e) { console.warn('[Roupas] provar:', e); } L.giroA = S().jog; }
      else { const A = refazPar({ id, cores: RR.c4(cores) }); L.giroA = A; }
      if (!semGiro) L.giro = Math.PI * 2; else if (L.giroA) { L.giro = 0; L.giroA.yawAlvo = C.SUL; }   // trocar só a cor não gira (de frente, dá para comparar)
    }
    function desprovar(quem) {
      if (!L.provando) return; L.provando = null; L.giro = 0;
      if (quem === 'eu') { try { api.refazerJogador(); } catch (e) { /* nada */ } } else if (L.casa) L.casa.refazer(null); else if (M.comp && M.comp.ator()) M.comp.refazerAtor(null);
    }

    // o painel inteiro; quem = 'eu' | 'par'; aba0 = 'cat' | 'suas'. Devolve { comprou, presente, nome }
    function abrirPainel(quem, aba0) {
      css(); const rm = L.rm || { vit: 'ger' }, vit = rm.vit, p = quem === 'par' ? parJunto() : null, f = p ? femPar(p) : fem(), Lr = listaDe(f), RR = RPS();
      return new Promise((fim) => {
        const raiz = el('div'); raiz.id = 'rmP'; const tp = el('div', 'tp'), h = el('h3', null, L.casa ? (p ? t(TX.guardaDe, p.nome) : T(TX.guarda)) : p ? t(TX.presPara, p.nome) : T(IN ? IN.titulo() : NOME_LOJA[vit])), gr = el('span', 'gr');
        const fala = el('div', 'fala'), abas = el('div', 'abas'), corpo = el('div', 'corpo'), msg = el('div', 'msg');
        const out = { comprou: null, presente: null };
        let aba = aba0 || 'cat', sel = -1, coresSel = null, verCores = false, corN = 0;
        const dizer = (nome, txt) => { fala.innerHTML = ''; if (!txt) return; const b = el('b', null, nome + ':'); fala.appendChild(b); fala.appendChild(document.createTextNode(' ' + txt)); };
        const fechar = () => { if (L.painel !== Pn) return; L.painel = null; raiz.remove(); fim(out); };
        const Pn = { raiz, fechar }; L.painel = Pn;
        tp.appendChild(h); tp.appendChild(gr); tp.appendChild(bt(T(TX.fechar), fechar)); raiz.append(tp, fala, abas, corpo, msg);
        const grana = () => { gr.textContent = t(TX.fk, mil(C.dd().fakes | 0)); };
        const meuTem = (i) => (p ? (pres().presentesTem[p.id] || []).includes(Lr[i].n) : minhas().includes(Lr[i].n));
        const emUso = (i) => { if (p) { const g = pres().presentes[p.id]; return !!g && g.id === i; } return vestindo() === i; };
        const coresDe = (i) => { if (p) { const g = pres().presentes[p.id]; if (g && g.id === i && g.cores) return RR.c4(g.cores); } else if (vestindo() === i) { const cv = coresVestidas(); if (cv) return cv; } return RR.c4(Lr[i].c); };
        function escolher(i) { sel = i; coresSel = coresDe(i); msg.textContent = ''; provarEm(quem, i, coresSel); if (Math.random() < 0.75) { if (p) { const fp = Math.random() < 0.6 ? falaP(p.id, 'prova') : ''; if (fp) dizer(p.nome, fp); else if (!L.casa) dizer(nomeVend(vit), falaV('provaPar', p.nome)); } else if (!L.casa) dizer(nomeVend(vit), falaV('prova')); } desenha(); corpo.scrollTop = 0; }
        function comprar() {
          const R = Lr[sel], preco = precoR(R); if (!C.pagar(preco)) { msg.textContent = T(TX.semGrana); dizer(nomeVend(vit), falaV('semGrana')); return; }
          try { Espectros.mover('confiante', vit === 'alf' ? 2 : 1, p ? 'deu roupa de presente' : 'roupa nova'); } catch (e) { /* ok */ }
          if (p) { const m = pres(); m.presentes[p.id] = { id: sel, cores: coresSel.slice(), dia: C.dd().dia | 0 }; const tem = m.presentesTem[p.id] || (m.presentesTem[p.id] = []); if (!tem.includes(R.n)) tem.push(R.n); out.presente = { R, preco }; try { M.comp.silenciarCompra(); } catch (e) { /* nada */ } L.provando = null; dizer(nomeVend(vit), falaV('presente', p.nome)); msg.textContent = t(TX.deuPres, p.nome, T(R.n)); }
          else { const lj = minhas(); if (!lj.includes(R.n)) lj.push(R.n); gravarF2({ roupa: { id: sel, cores: coresSel.slice() }, roupasLoja: lj }); L.provando = null; try { api.refazerJogador(); } catch (e) { /* nada */ } out.comprou = { R, preco }; dizer(nomeVend(vit), falaV('compra')); msg.textContent = t(TX.comprou, T(R.n)); }
          C.gravar(); desenha();
        }
        function vestirSel() {
          if (p) { pres().presentes[p.id] = { id: sel, cores: coresSel.slice() }; L.provando = null; refazPar(null); }
          else { gravarF2({ roupa: { id: sel, cores: coresSel.slice() } }); L.provando = null; try { api.refazerJogador(); } catch (e) { /* nada */ } }
          C.gravar(); desenha();
        }
        function detalhe() {
          if (sel < 0) return;   // (8.0.48, pedido do Herick) sem o aviso "Toque numa peça para ver": o detalhe só abre depois do toque
          const R = Lr[sel], tem = aba === 'suas' || meuTem(sel), uso = emUso(sel), d = el('div', 'det'), tx = el('div', 'tx');
          d.appendChild(copia(iconeRoupa(R, coresSel))); tx.appendChild(el('b', null, T(R.n)));
          tx.appendChild(el('span', 'pr', R.loja ? (tem ? (p ? t(TX.deDele, p.nome) : T(TX.ehSua)) : t(TX.fk, mil(precoR(R)))) : T(TX.deCasa)));
          const bs = el('div', 'bs'), prov = L.provando && L.provando.id === sel;
          bs.appendChild(bt(prov ? T(TX.provando) : T(TX.provar), () => { provarEm(quem, sel, coresSel); desenha(); }, prov ? 'on' : ''));
          if (tem) bs.appendChild(bt(uso && !prov ? T(TX.vestindo) : p ? t(TX.usarNele, p.nome) : T(TX.vestir), () => { if (!(uso && !prov)) vestirSel(); }, uso && !prov ? 'on' : 'pri'));
          else bs.appendChild(bt(T(TX.comprar) + ' · ' + mil(precoR(R)), comprar, 'pri'));
          bs.appendChild(bt(T(TX.cores), () => { verCores = !verCores; desenha(); }, verCores ? 'on' : ''));
          tx.appendChild(bs); d.appendChild(tx); corpo.appendChild(d);
          if (verCores) {
            const cx = el('div', 'cores'), pal = PAL[vit] || PAL.ger, gr4 = el('div', 'gr4');   // uma das 4 cores por vez (abas pequenas)
            [TX.c0, TX.c1, TX.c2, TX.c3].forEach((rot, n) => gr4.appendChild(bt(T(rot), () => { corN = n; desenha(); }, n === corN ? 'on' : '')));
            cx.appendChild(gr4); const lin = el('div', 'lin'), n = corN;
            pal.forEach((hx) => { const i = el('i'); i.style.background = hx; if (String(coresSel[n]).toLowerCase() === hx) i.className = 'on'; i.setAttribute('role', 'button'); i.setAttribute('aria-label', hx);
              i.onclick = () => { som(); coresSel[n] = hx; clearTimeout(L.tmCor); L.tmCor = setTimeout(() => { if (L.painel === Pn && sel >= 0) provarEm(quem, sel, coresSel, true); }, 160); desenha(); }; lin.appendChild(i); });   // refaz o boneco só depois do último toque
            cx.appendChild(lin);
            cx.appendChild(bt(T(TX.originais), () => { coresSel = RR.c4(R.c); provarEm(quem, sel, coresSel, true); desenha(); }));
            corpo.appendChild(cx);
          }
        }
        function desenha() {
          f2c = null;
          grana(); abas.innerHTML = ''; const rol = corpo.scrollTop; corpo.innerHTML = '';
          for (const [k, rot] of (L.casa ? [['suas', p ? t(TX.dele, p.nome).toUpperCase() : T(TX.suas)]] : [['cat', T(TX.catalogo)], ['suas', p ? t(TX.dele, p.nome).toUpperCase() : T(TX.suas)]])) abas.appendChild(bt(rot, () => { if (aba === k) return; aba = k; sel = -1; verCores = false; desenha(); }, aba === k ? 'on' : ''));
          detalhe();
          let ids;
          if (aba === 'cat') ids = daVit(vit, f);
          else if (p) { const nomes = pres().presentesTem[p.id] || []; ids = Lr.map((r, i) => i).filter((i) => nomes.includes(Lr[i].n) || (L.casa && !Lr[i].loja && !Lr[i].time)); }   // (8.0.50) no guarda-roupa de casa, as peças de casa também (não só os presentes)
          else { const mn = minhas(); ids = Lr.map((r, i) => i).filter((i) => !Lr[i].time && (!Lr[i].loja || mn.includes(Lr[i].n))); }
          if (!ids.length) corpo.appendChild(el('div', 'vazio', p ? t(TX.nadaDele, p.nome) : ''));
          if (p && aba === 'suas' && pres().presentes[p.id]) corpo.appendChild(bt(t(TX.deSempre, p.nome), () => { delete pres().presentes[p.id]; L.provando = null; sel = -1; refazPar(null); C.gravar(); desenha(); }));   // volta à roupa de sempre
          const g = el('div', 'grade');
          for (const i of ids) {
            const R = Lr[i], tem = aba === 'suas' || meuTem(i), b = el('button', 'cel' + (i === sel ? ' sel' : '') + (tem ? ' tem' : '') + (emUso(i) ? ' uso' : '')); b.type = 'button';
            b.appendChild(copia(iconeRoupa(R, i === sel && coresSel ? coresSel : coresDe(i)))); b.appendChild(el('span', null, T(R.n)));
            b.appendChild(el('em', null, aba === 'suas' ? (emUso(i) ? T(TX.vestindo) : R.loja ? T(TX.daLoja) : T(TX.deCasa)) : tem ? (p ? t(TX.deDele, p.nome) : T(TX.ehSua)) : t(TX.fk, mil(precoR(R)))));
            b.onclick = () => { som(); escolher(i); }; g.appendChild(b);
          }
          corpo.appendChild(g); corpo.scrollTop = sel >= 0 ? 0 : rol;
        }
        C.raiz().appendChild(raiz); desenha();
        Pn.dizer = dizer;
      });
    }

    // ---------------------------------------------------------------- O ATENDIMENTO (o botão do vendedor) e o PROVADOR (a cabine)
    async function sessao(quem, aba0, abertura) {
      const s = S(), J = s.jog, rm = L.rm; if (!rm) return null;
      const p = quem === 'par' ? parJunto() : null, A = p ? M.comp.ator() : J;
      L.sessao = true; for (const c of L.cli) if (c.ponto === 'espelho') { if (c.e === 'olha') c.t = 0; else if (c.e === 'vai') { const lv = livresPontos('espelho'); irPonto(c, lv.length ? pick(lv) : null); } }   // o espelho fica livre
      let res = null;
      try {
        const P2 = !p ? parJunto() : null, A2 = P2 ? M.comp.ator() : null;   // ele prova com o par junto: ela/ele espera olhando (senão tapa a câmera)
        if (p) { M.comp.prender(true); A.tipo = 'cena'; await Promise.all([ir(A, rm.mostra.x, rm.mostra.z, 1.5), ir(J, rm.olha.x, rm.olha.z, 1.7)]); J.yawAlvo = Math.atan2(-(rm.mostra.z - J.z), rm.mostra.x - J.x); }
        else if (A2) { M.comp.prender(true); A2.tipo = 'cena'; await Promise.all([ir(J, rm.mostra.x, rm.mostra.z, 1.7), ir(A2, rm.olha.x, rm.olha.z, 1.5)]); A2.yawAlvo = Math.atan2(-(rm.mostra.z - A2.z), rm.mostra.x - A2.x); }
        else await ir(J, rm.mostra.x, rm.mostra.z, 1.7);
        A.yawAlvo = C.SUL; api.camCena(rm.cam);
        const espera = abrirPainel(quem, aba0); if (abertura && L.painel && L.painel.dizer) L.painel.dizer(abertura[0], abertura[1]);
        res = await espera;
      } finally {
        desprovar(quem); api.camCena(null); L.sessao = false; L.giro = 0;
        if (L.painel) L.painel.fechar();
        if (M.comp && M.comp.ator()) { const A3 = M.comp.ator(); A3.tipo = 'comp'; A3.rota = null; M.comp.prender(false); }
      }
      return res;
    }
    async function atender() {
      const rm = L.rm; if (!rm || L.painel) return;
      const vit = rm.vit, p = parJunto(), oi = falaChegada(vit, p);
      try { await api.fala(QUEM, oi); } catch (e) { /* sem fala */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
      let quem = 'eu';
      if (p) { const r = await C.card({ tit: T(TX.paraQuem), ops: [{ t: T(TX.paraMim), pri: true }, { t: t(TX.presPara, p.nome) }, { t: T(X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler')) }] }); if (r !== 0 && r !== 1) return; quem = r === 1 ? 'par' : 'eu'; }
      const res = await sessao(quem, 'cat', null); if (!res || !L.rm) return;   // (saiu da loja no meio: sem falas depois)
      if (res.presente && p) {                                              // ela/ele reage ao presente (já com a roupa nova)
        const R = res.presente.R, Lf = [falaP(p.id, 'presente')]; if (GOSTO[p.id] === vit && Math.random() < 0.7) Lf.push(falaP(p.id, 'gosto')); if (res.presente.preco >= 9000) Lf.push(falaP(p.id, 'caro'));
        for (const fz of Lf.filter(Boolean).slice(0, 2)) { try { await api.fala(M.comp.fid, fz); } catch (e) { /* nada */ } }
        try { Dialogo.esconder(); } catch (e) { /* nada */ } void R;
      }
      try { await api.fala(QUEM, falaV('tchau')); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
      if (res.comprou && !res.presente) { try { await api.fala('jog', t(pick(FALA_JOG))); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ } }
    }
    const FALA_JOG = [X('Ficou bom em mim!', 'It looks good on me!', '¡Me queda bien!', 'Mi sta bene!', 'Ça me va bien !'), X('Gostei desse visual.', 'I like this look.', 'Me gusta este look.', 'Mi piace questo look.', 'J’aime ce look.'), X('Agora sim, pronto para a próxima entrevista.|Agora sim, pronta para a próxima entrevista.', 'Now I’m ready for the next interview.|Now I’m ready for the next interview.', 'Ahora sí, listo para la próxima entrevista.|Ahora sí, lista para la próxima entrevista.', 'Ora sì, pronto per la prossima intervista.|Ora sì, pronta per la prossima intervista.', 'Là, je suis prêt pour la prochaine interview.|Là, je suis prête pour la prochaine interview.')];
    async function provador() { const rm = L.rm; if (!rm || L.painel) return; await sessao('eu', 'suas', null); }
    // (8.0.50, pedido do Herick) O GUARDA-ROUPA DE CASA (casaVida.js): o mesmo painel, só com a aba das roupas que já são dele (quem = 'eu') ou
    //   das que ela/ele ganhou (quem = 'par', o = { par, refazer(prova) => o boneco novo }). Fecha devolvendo a roupa vestida.
    async function armario(o) {
      if (L.painel) return null; L.casa = o || {};
      try { return await abrirPainel(L.casa.par ? 'par' : 'eu', 'suas'); } finally { try { desprovar(L.casa.par ? 'par' : 'eu'); } catch (e) { /* nada */ } L.casa = null; L.giro = 0; L.giroA = null; }
    }

    // ---------------------------------------------------------------- entrar, sair, o quadro
    function entrou(R) {
      // (8.0.10) os clientes dos salões andam com este mesmo motor (R.mtSalao)
      saiu(); L.R = R; L.rm = R.mtRoupas || R.mtSalao || R.mtEst || R.mtFluxo || null;   // (8.0.44) R.mtFluxo: a concessionária, a imobiliária, o hospital e o cassino (só o vaivém dos clientes)
       L.cli = []; L.ocup = {}; L.tCli = rnd(5, 10); L.falaV = '';   // (8.0.32) R.mtEst: o estúdio de tatuagem e a loja de acessórios (estiloMetro.js)
      try { montarNav(R); } catch (e) { L.nav = null; console.warn('[Roupas] grade:', e); }
      const n0 = Math.max(0, lotacao() - 1); for (let i = 0; i < n0; i++) novoCliente(true);
    }
    function saiu() {
      if (L.provando && L.sessao) { try { api.refazerJogador(); } catch (e) { /* nada */ } }   // saiu no meio da prova: tira a roupa provada
      clearTimeout(L.tmCor);
      if (L.painel) L.painel.fechar(); for (const c of L.cli) tirarCliente(c); L.cli = []; L.ocup = {}; L.R = null; L.rm = null; L.nav = null; L.giro = 0; L.giroA = null; L.sessao = false; L.provando = null;
    }
    function tick(dt) {
      if (!L.rm) return;
      if (L.giro > 0 && L.giroA) { const A = L.giroA, g = Math.min(L.giro, dt * 2.8); A.yaw += g; A.yawAlvo = A.yaw; L.giro -= g; if (L.giro <= 0) A.yawAlvo = C.SUL; }
      tickClientes(dt);
    }
    function falaUsando(id) { const g = (C.mt().presentes || {})[id]; return g && (C.dd().dia | 0) - (g.dia | 0) <= 7 ? falaP(id, 'usando') : ''; }   // só na primeira semana com a roupa nova

    return { abrirEspaco: (x, z, r) => { if (L.rm) abrirEspaco(x, z, r); }, entrou, saiu, tick, atender, provador, armario, falaUsando, iconeRoupa, roupas: (f) => listaDe(f), minhas, gravarF2, _ui: { css, el, bt }, _L: L, _VEND: VEND, _PRES: PRES };
  }

  window.FutebolJS.registrarFase({ id: 'roupasMetro', nome: 'Lojas de roupa da cidade grande', nucleoMinimo: '8.0.9', iniciar: async () => {}, criar, _tx: TX });
})();
