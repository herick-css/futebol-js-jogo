/* =====================================================================
   FUTEBOL JS · cinema.js · O CINEMA QUE PAGA (arquivo SEPARADO, como pizzaria.js e academia.js)
   ---------------------------------------------------------------------
   - (6.6.5) O HERICK MORA COM A FERNANDA: sai de casa a tempo de chegar quando o cinema abre (6h) e, quando fecha (22h), volta andando
     para casa (rotaHerick/herickNoCaminho/tickHerickCaminho; a posição sai da hora). Antes da primeira conversa ele vai para o ponto da
     calçada na frente do cinema; depois, entra pela porta. Andando, ele está em S.atoresExtra (carros, pessoas e jogador o respeitam).
   - Registrado com FutebolJS.registrarFase({ id: 'cinema' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     A cidade (cidade.js) baixa em segundo plano e chama criar(api) (api = apiCinema() da cidade). O interior vem do interiores.js
     (R.cinema: bilheteria, lugar do Herick, cordas, segurança, fileiras, tela e feixe do projetor).
   - (8.0.39, pedido do Herick) O AVISO DO BRASILEIRÃO B (cenaSerieB): no primeiro dia de Brasileirão B, quando ele sai do prédio, o
     Herick vem pela calçada e conta que a vida segue na cidadezinha e que a cama ganhou o atalho do anúncio (pular para o dia do
     jogo). Salva dados.pro.puloB = true (o fase2.js só oferece o atalho depois). Desempenho: um boneco a mais só durante a cena.
   - O HERICK (o desenvolvedor do jogo, com o modelo do professor do Super Lan Master, de colete vermelho e o resto preto):
       · antes da primeira conversa ele fica na frente do cinema com uma exclamação; conversando, explica o cinema (o jogo não obriga
         ninguém a ver anúncio e não tem como gastar dinheiro de verdade; o cinema PAGA para você ver um "filme", que é um anúncio, e
         lá dentro o tempo do jogo não passa) e entra para esperar no saguão, do lado da bilheteria;
       · lá dentro: 15 frases engraçadinhas (HERICK_PAPOS) e a venda dos bilhetes.
   - (8.14.1) No MODO CARREIRA a primeira conversa é a do guiaCarreira.js: por onde começar, com o cinema explicado em duas falas.
   - A JOANA, da bilheteria: 3 frases e a venda dos bilhetes. O SEU WILSON, o segurança, fica entre a ENTRADA e a SAÍDA da sala.
   - AS CORDAS (só o jogador esbarra nelas): a da ENTRADA só abre quando ele vai para a sessão com o bilhete; a da SAÍDA só deixa
     passar de dentro da sala para o saguão. Chegando perto de uma corda fechada pelo saguão, o segurança avisa.
   - A SESSÃO: o personagem passa pela entrada, anda até uma poltrona vazia e senta; o anúncio começa (Anuncios.filme do jogo.js)
     e, no fim, os fakes entram na conta. Dá para emendar outro (15 s ou 30 s) sem voltar à bilheteria. "Não, obrigado": levanta.
   - BILHETES: 15 s = +30 fakes · 30 s = +100 fakes. O cinema abre das 6h às 22h (a cidade cuida da porta e do relógio parado).
   - Salva em historia.cidade: cinema = { conheceu, vistos, ganhos, papoH, papoJ }.
   ===================================================================== */
(function () {
  'use strict';

  // ------------------------------------------------------------------ textos (pt → en, es, it, fr)
  const TRAD = {
    'Herick': ['Herick', 'Herick', 'Herick', 'Herick'], 'Joana': ['Joana', 'Joana', 'Joana', 'Joana'], 'Seu Wilson': ['Mr. Wilson', 'Don Wilson', 'Signor Wilson', 'M. Wilson'],
    'Falar com o Herick': ['Talk to Herick', 'Hablar con Herick', 'Parla con Herick', 'Parler à Herick'],
    'Falar com a Joana': ['Talk to Joana', 'Hablar con Joana', 'Parla con Joana', 'Parler à Joana'],
    'Falar com a Bia': ['Talk to Bia', 'Hablar con Bia', 'Parla con Bia', 'Parler à Bia'], 'Bia': ['Bia', 'Bia', 'Bia', 'Bia'],
    'Oi! Pipoca quentinha saindo agora. Vai querer?': ['Hi! Fresh popcorn coming out right now. Want some?', '¡Hola! Palomitas calentitas saliendo ahora. ¿Vas a querer?', 'Ciao! Popcorn caldi appena fatti. Ne vuoi?', 'Salut ! Pop-corn tout chaud qui sort à l’instant. Tu en veux ?'],
    'Pipoca de cinema sem filme de verdade é a minha especialidade. O que vai ser?': ['Movie popcorn without a real movie is my specialty. What will it be?', 'Palomitas de cine sin película de verdad son mi especialidad. ¿Qué va a ser?', 'Popcorn da cinema senza un vero film sono la mia specialità. Cosa prendi?', 'Le pop-corn de cinéma sans vrai film, c’est ma spécialité. Ce sera quoi ?'],
    'Dica da Bia: o combo sai mais barato. E o refri gela a garganta antes dos anúncios.': ['Bia’s tip: the combo is cheaper. And the soda cools your throat before the ads.', 'Consejo de Bia: el combo sale más barato. Y el refresco te refresca la garganta antes de los anuncios.', 'Consiglio di Bia: il combo costa meno. E la bibita rinfresca la gola prima della pubblicità.', 'Le conseil de Bia : le combo revient moins cher. Et le soda rafraîchit la gorge avant les pubs.'],
    'Pipoca ({0} fakes)': ['Popcorn ({0} fakes)', 'Palomitas ({0} fakes)', 'Popcorn ({0} fakes)', 'Pop-corn ({0} fakes)'],
    'Refri ({0} fakes)': ['Soda ({0} fakes)', 'Refresco ({0} fakes)', 'Bibita ({0} fakes)', 'Soda ({0} fakes)'],
    'Pipoca com refri ({0} fakes)': ['Popcorn with soda ({0} fakes)', 'Palomitas con refresco ({0} fakes)', 'Popcorn con bibita ({0} fakes)', 'Pop-corn avec soda ({0} fakes)'],
    'Nada, obrigado': ['Nothing, thanks', 'Nada, gracias', 'Niente, grazie', 'Rien, merci'],
    'Nada, obrigada': ['Nothing, thanks', 'Nada, gracias', 'Niente, grazie', 'Rien, merci'],
    'Pipoca? Isso é só ar com sal.': ['Popcorn? That’s just air with salt.', '¿Palomitas? Eso es solo aire con sal.', 'Popcorn? È solo aria e sale.', 'Du pop-corn ? C’est juste de l’air avec du sel.'],
    'Ar com sal e muito carinho, viu? Mas tudo bem, cada um com o seu gosto.': ['Air with salt and lots of love, okay? But fine, to each their own.', 'Aire con sal y mucho cariño, ¿eh? Pero bueno, cada uno con su gusto.', 'Aria, sale e tanto affetto, eh? Ma va bene, ognuno ha i suoi gusti.', 'De l’air, du sel et beaucoup d’amour, hein ? Mais bon, chacun ses goûts.'],
    'Tudo bem! A pipoca fica esperando você.': ['No problem! The popcorn will be waiting for you.', '¡Está bien! Las palomitas te esperan.', 'Va bene! I popcorn ti aspettano.', 'Pas de souci ! Le pop-corn t’attend.'],
    'Bilhete de 15 s (+{0} fakes)': ['15 s ticket (+{0} fakes)', 'Boleto de 15 s (+{0} fakes)', 'Biglietto da 15 s (+{0} fakes)', 'Billet de 15 s (+{0} fakes)'],
    'Bilhete de 30 s (+{0} fakes)': ['30 s ticket (+{0} fakes)', 'Boleto de 30 s (+{0} fakes)', 'Biglietto da 30 s (+{0} fakes)', 'Billet de 30 s (+{0} fakes)'],
    'Só passando': ['Just passing by', 'Solo de paso', 'Passavo solo di qui', 'Je passais juste'],
    'Quer ver mais um?': ['Want to watch another one?', '¿Quieres ver otro?', 'Vuoi vederne un altro?', 'Tu veux en voir un autre ?'],
    'Mais um de 15 s (+{0} fakes)': ['Another 15 s (+{0} fakes)', 'Otro de 15 s (+{0} fakes)', 'Un altro da 15 s (+{0} fakes)', 'Encore un de 15 s (+{0} fakes)'],
    'Mais um de 30 s (+{0} fakes)': ['Another 30 s (+{0} fakes)', 'Otro de 30 s (+{0} fakes)', 'Un altro da 30 s (+{0} fakes)', 'Encore un de 30 s (+{0} fakes)'],
    'Não, obrigado': ['No, thanks', 'No, gracias', 'No, grazie', 'Non, merci'],
    '+{0} fakes pelo filme!': ['+{0} fakes for the movie!', '¡+{0} fakes por la película!', '+{0} fakes per il film!', '+{0} fakes pour le film !'],
    'Nenhum anúncio disponível agora. Tenta de novo daqui a pouco.': ['No ad available right now. Try again in a bit.', 'No hay anuncios disponibles ahora. Inténtalo en un rato.', 'Nessun annuncio disponibile ora. Riprova tra poco.', 'Aucune pub disponible pour l’instant. Réessaie dans un moment.'],
    'A saída é pelo corredor da direita.': ['The exit is through the right-hand passage.', 'La salida es por el pasillo de la derecha.', 'L’uscita è dal corridoio a destra.', 'La sortie est par le couloir de droite.'],
    'Todas as poltronas estão ocupadas agora.': ['All the seats are taken right now.', 'Todas las butacas están ocupadas ahora.', 'Tutte le poltrone sono occupate ora.', 'Tous les fauteuils sont pris pour l’instant.'],
    // a primeira conversa, na frente do cinema
    'Opa! Tudo certo? Eu sou o Herick.': ['Hey! All good? I’m Herick.', '¡Hola! ¿Todo bien? Soy Herick.', 'Ehi! Tutto bene? Sono Herick.', 'Salut ! Ça va ? Moi, c’est Herick.'],
    'Eu sou o desenvolvedor deste jogo. É, este mesmo que você está jogando agora.': ['I’m the developer of this game. Yep, the very one you’re playing right now.', 'Soy el desarrollador de este juego. Sí, este mismo que estás jugando ahora.', 'Sono lo sviluppatore di questo gioco. Sì, proprio quello che stai giocando adesso.', 'Je suis le développeur de ce jeu. Oui, celui-là même auquel tu joues en ce moment.'],
    'Eu fiz o jogo de um jeito que nenhum anúncio é obrigatório e ninguém consegue gastar dinheiro de verdade aqui dentro.': ['I made the game so that no ad is ever mandatory and nobody can spend real money in here.', 'Hice el juego de forma que ningún anuncio sea obligatorio y nadie pueda gastar dinero real aquí dentro.', 'Ho fatto il gioco in modo che nessuna pubblicità sia obbligatoria e nessuno possa spendere soldi veri qui dentro.', 'J’ai fait le jeu pour qu’aucune pub ne soit obligatoire et que personne ne puisse dépenser de vrai argent ici.'],
    'Só que... eu ainda preciso de um jeito de ganhar dinheiro na vida real, né? O café não se paga sozinho.': ['But... I still need a way to make money in real life, right? Coffee doesn’t pay for itself.', 'Pero... todavía necesito una forma de ganar dinero en la vida real, ¿no? El café no se paga solo.', 'Però... mi serve comunque un modo per guadagnare nella vita reale, no? Il caffè non si paga da solo.', 'Mais... il me faut quand même un moyen de gagner de l’argent dans la vraie vie, non ? Le café ne se paie pas tout seul.'],
    'Então este cinema funciona diferente: em vez de você pagar o ingresso, o cinema te PAGA para assistir a um filme.': ['So this cinema works differently: instead of you paying for the ticket, the cinema PAYS you to watch a movie.', 'Así que este cine funciona diferente: en vez de que tú pagues la entrada, el cine te PAGA por ver una película.', 'Quindi questo cinema funziona al contrario: invece di pagare il biglietto, è il cinema a PAGARE te per guardare un film.', 'Alors ce cinéma fonctionne autrement : au lieu de payer ta place, c’est le cinéma qui te PAIE pour regarder un film.'],
    'O "filme", no caso, é um anúncio. Você escolhe se quer ver, quantos quer ver, e ganha fakes por cada um.': ['The "movie", in this case, is an ad. You choose if you want to watch, how many, and you earn fakes for each one.', 'La "película", en este caso, es un anuncio. Tú eliges si quieres verla, cuántas, y ganas fakes por cada una.', 'Il "film", in questo caso, è una pubblicità. Scegli tu se guardarla, quante, e guadagni fakes per ognuna.', 'Le "film", ici, c’est une pub. Tu choisis si tu veux la voir, combien, et tu gagnes des fakes pour chacune.'],
    'E relaxa: lá dentro o tempo do jogo não passa. A sua rotina não fica atrapalhada.': ['And relax: inside, the game clock doesn’t move. Your routine won’t be disturbed.', 'Y tranquilo: adentro el tiempo del juego no pasa. Tu rutina no se ve afectada.', 'E tranquillo: lì dentro il tempo del gioco non scorre. La tua routine non viene disturbata.', 'Et pas d’inquiétude : à l’intérieur, le temps du jeu ne passe pas. Ta routine n’est pas dérangée.'],
    'Assim eu consigo manter o jogo, sem você gastar nenhum real e sem ninguém te obrigar a ver anúncio.': ['That way I can keep the game going, without you spending a cent and without anyone forcing you to watch ads.', 'Así puedo mantener el juego, sin que gastes ni un centavo y sin que nadie te obligue a ver anuncios.', 'Così posso mantenere il gioco, senza che tu spenda un centesimo e senza che nessuno ti obblighi a vedere pubblicità.', 'Comme ça je peux faire vivre le jeu, sans que tu dépenses un centime et sans que personne ne t’oblige à regarder des pubs.'],
    'Achei justo!': ['Sounds fair!', '¡Me parece justo!', 'Mi sembra giusto!', 'Ça me paraît juste !'],
    'Então eu ganho para ver anúncio?': ['So I get paid to watch ads?', '¿Entonces me pagan por ver anuncios?', 'Quindi vengo pagato per guardare pubblicità?', 'Donc on me paie pour regarder des pubs ?'],
    'Valeu! É assim que eu durmo tranquilo.': ['Thanks! That’s how I sleep well at night.', '¡Gracias! Así duermo tranquilo.', 'Grazie! È così che dormo tranquillo.', 'Merci ! C’est comme ça que je dors tranquille.'],
    'Exatamente! O único lugar da cidade em que ver propaganda dá dinheiro.': ['Exactly! The only place in town where watching ads makes you money.', '¡Exacto! El único lugar de la ciudad donde ver publicidad da dinero.', 'Esatto! L’unico posto in città dove guardare la pubblicità fa guadagnare.', 'Exactement ! Le seul endroit de la ville où regarder de la pub rapporte.'],
    'Eu vou ficar lá dentro, do lado da bilheteria. Quando quiser um bilhete, fala comigo ou com a Joana.': ['I’ll be inside, next to the ticket booth. Whenever you want a ticket, talk to me or to Joana.', 'Voy a estar adentro, al lado de la taquilla. Cuando quieras un boleto, habla conmigo o con Joana.', 'Starò dentro, accanto alla biglietteria. Quando vuoi un biglietto, parla con me o con Joana.', 'Je serai à l’intérieur, à côté de la billetterie. Quand tu veux un billet, parle-moi ou à Joana.'],
    // as 15 frases lá dentro
    'Pronto pra me dar o dinheirinho do café?': ['Ready to give me my coffee money?', '¿Listo para darme la platita del café?', 'Pronto a darmi i soldini del caffè?', 'Prêt à me donner l’argent du café ?'],
    'Cada anúncio que você vê é um pãozinho na minha mesa. Obrigado, de coração.': ['Every ad you watch is a bread roll on my table. Thank you, from the bottom of my heart.', 'Cada anuncio que ves es un panecito en mi mesa. Gracias, de corazón.', 'Ogni pubblicità che guardi è un panino sulla mia tavola. Grazie di cuore.', 'Chaque pub que tu regardes, c’est un petit pain sur ma table. Merci du fond du cœur.'],
    'Ah, voltou! Sabia que você não resistia a um bom comercial.': ['Oh, you’re back! I knew you couldn’t resist a good commercial.', '¡Ah, volviste! Sabía que no resistirías a un buen comercial.', 'Ah, sei tornato! Sapevo che non resistevi a una bella pubblicità.', 'Ah, te revoilà ! Je savais que tu ne résisterais pas à une bonne pub.'],
    'Hoje o filme é um clássico: "Compre Agora". Dizem que o final é imprevisível.': ['Today’s movie is a classic: "Buy Now". They say the ending is unpredictable.', 'Hoy la película es un clásico: "Compra Ya". Dicen que el final es impredecible.', 'Oggi il film è un classico: "Compra Subito". Dicono che il finale sia imprevedibile.', 'Aujourd’hui, le film est un classique : "Achetez Maintenant". On dit que la fin est imprévisible.'],
    'Relaxa, aqui dentro o relógio não anda. Já a minha conta de luz anda bastante.': ['Relax, the clock doesn’t move in here. My electricity bill, on the other hand, moves a lot.', 'Tranquilo, aquí dentro el reloj no avanza. Mi factura de luz, en cambio, avanza bastante.', 'Tranquillo, qui dentro l’orologio non va avanti. La mia bolletta della luce invece sì, e parecchio.', 'Pas de stress, ici l’horloge n’avance pas. Ma facture d’électricité, elle, avance beaucoup.'],
    'Você assiste, eu programo mais coisa. Parceria justa, né?': ['You watch, I code more stuff. Fair partnership, right?', 'Tú miras, yo programo más cosas. Sociedad justa, ¿no?', 'Tu guardi, io programmo altre cose. Una collaborazione giusta, no?', 'Tu regardes, je code plus de trucs. Partenariat équitable, non ?'],
    'Pode sentar onde quiser. Menos no meu lugar. Brincadeira... ou não.': ['Sit wherever you want. Except my seat. Just kidding... or not.', 'Siéntate donde quieras. Menos en mi lugar. Es broma... o no.', 'Siediti dove vuoi. Tranne al mio posto. Scherzo... o forse no.', 'Assieds-toi où tu veux. Sauf à ma place. Je rigole... ou pas.'],
    'Já pensou em virar crítico de anúncio? Experiência você tem de sobra.': ['Ever thought of becoming an ad critic? You’ve got plenty of experience.', '¿Pensaste en volverte crítico de anuncios? Experiencia te sobra.', 'Hai mai pensato di diventare critico di pubblicità? L’esperienza non ti manca.', 'Tu as déjà pensé à devenir critique de pubs ? De l’expérience, tu en as à revendre.'],
    'Este jogo foi feito com muito amor e pouquíssimas horas de sono.': ['This game was made with lots of love and very few hours of sleep.', 'Este juego se hizo con mucho amor y poquísimas horas de sueño.', 'Questo gioco è stato fatto con tanto amore e pochissime ore di sonno.', 'Ce jeu a été fait avec beaucoup d’amour et très peu d’heures de sommeil.'],
    'Se o anúncio for chato, reclama com ele, não comigo.': ['If the ad is boring, complain to it, not to me.', 'Si el anuncio es aburrido, quéjate con él, no conmigo.', 'Se la pubblicità è noiosa, lamentati con lei, non con me.', 'Si la pub est ennuyeuse, plains-toi à elle, pas à moi.'],
    'Lembra quando eu dizia que um dia ia ter pipoca? A Bia tá ali na bombonière. Promessa cumprida!': ['Remember when I said someday we’d have popcorn? Bia is over at the snack bar. Promise kept!', '¿Te acuerdas cuando decía que algún día iba a haber palomitas? Bia está ahí en el puesto de golosinas. ¡Promesa cumplida!', 'Ti ricordi quando dicevo che un giorno ci sarebbero stati i popcorn? Bia è lì al bancone degli snack. Promessa mantenuta!', 'Tu te souviens quand je disais qu’un jour il y aurait du pop-corn ? Bia est là-bas, au stand de confiseries. Promesse tenue !'],
    'Cada 30 segundos seus valem ouro. Ou melhor: valem 100 fakes.': ['Every 30 seconds of yours is worth gold. Or rather: worth 100 fakes.', 'Cada 30 segundos tuyos valen oro. O mejor: valen 100 fakes.', 'Ogni tuo mezzo minuto vale oro. Anzi: vale 100 fakes.', 'Chacune de tes 30 secondes vaut de l’or. Ou plutôt : 100 fakes.'],
    'Fiz um cinema sem fila nenhuma. O segurança é só para dar um charme.': ['I made a cinema with no line at all. The security guard is just for style.', 'Hice un cine sin ninguna fila. El guardia es solo para darle encanto.', 'Ho fatto un cinema senza nessuna coda. La guardia è solo per fare scena.', 'J’ai fait un cinéma sans aucune file d’attente. Le vigile, c’est juste pour le style.'],
    'Quanto mais você assiste, mais rápido sai a próxima atualização. Pressão nenhuma, hein?': ['The more you watch, the sooner the next update comes out. No pressure, huh?', 'Cuanto más miras, más rápido sale la próxima actualización. Sin presión, ¿eh?', 'Più guardi, prima esce il prossimo aggiornamento. Nessuna pressione, eh?', 'Plus tu regardes, plus vite sort la prochaine mise à jour. Aucune pression, hein ?'],
    'Bem-vindo de volta ao único cinema que paga você para ver filme ruim.': ['Welcome back to the only cinema that pays you to watch bad movies.', 'Bienvenido de nuevo al único cine que te paga por ver películas malas.', 'Bentornato nell’unico cinema che ti paga per vedere film brutti.', 'Re-bienvenue dans le seul cinéma qui te paie pour regarder de mauvais films.'],
    'Quinze segundinhos. Já ajuda!': ['Fifteen little seconds. It helps!', 'Quince segunditos. ¡Ya ayuda!', 'Quindici secondini. Già aiuta!', 'Quinze petites secondes. Ça aide déjà !'],
    'Trinta segundos! Assim que eu gosto.': ['Thirty seconds! That’s what I like.', '¡Treinta segundos! Así me gusta.', 'Trenta secondi! Così mi piace.', 'Trente secondes ! C’est comme ça que j’aime.'],
    'Tranquilo. O cinema não vai fugir.': ['No worries. The cinema isn’t going anywhere.', 'Tranquilo. El cine no se va a escapar.', 'Tranquillo. Il cinema non scappa.', 'Pas de souci. Le cinéma ne va pas s’enfuir.'],
    // Joana
    'Olá! Bem-vindo ao cinema.': ['Hi! Welcome to the cinema.', '¡Hola! Bienvenido al cine.', 'Ciao! Benvenuto al cinema.', 'Bonjour ! Bienvenue au cinéma.'],
    'Qual sessão vai ser hoje?': ['Which screening will it be today?', '¿Qué sesión va a ser hoy?', 'Quale proiezione oggi?', 'Quelle séance aujourd’hui ?'],
    'As poltronas estão bem confortáveis hoje, viu?': ['The seats are really comfy today, you know?', 'Las butacas están muy cómodas hoy, ¿eh?', 'Le poltrone sono comodissime oggi, sai?', 'Les fauteuils sont très confortables aujourd’hui, tu sais ?'],
    'Aqui está o seu bilhete. Bom filme!': ['Here’s your ticket. Enjoy the movie!', 'Aquí está tu boleto. ¡Buena película!', 'Ecco il tuo biglietto. Buon film!', 'Voici ton billet. Bon film !'],
    'Tudo bem! Volte quando quiser.': ['All right! Come back anytime.', '¡Está bien! Vuelve cuando quieras.', 'Va bene! Torna quando vuoi.', 'D’accord ! Reviens quand tu veux.'],
    // segurança
    'Opa, opa! Só entra com bilhete. A bilheteria fica ali do lado.': ['Whoa, whoa! Ticket holders only. The ticket booth is right over there.', '¡Epa, epa! Solo se entra con boleto. La taquilla está ahí al lado.', 'Ehi, ehi! Si entra solo col biglietto. La biglietteria è lì accanto.', 'Oh là, oh là ! On n’entre qu’avec un billet. La billetterie est juste à côté.'],
    'Aqui é só a saída, viu? Para entrar é pelo outro lado, com bilhete.': ['This is the exit only, okay? To get in, use the other side, with a ticket.', 'Aquí es solo la salida, ¿eh? Para entrar es por el otro lado, con boleto.', 'Questa è solo l’uscita, eh? Per entrare si passa dall’altra parte, col biglietto.', 'Ici, c’est seulement la sortie, d’accord ? Pour entrer, c’est de l’autre côté, avec un billet.'],
    'Bilhete conferido. Bom filme!': ['Ticket checked. Enjoy the movie!', 'Boleto revisado. ¡Buena película!', 'Biglietto controllato. Buon film!', 'Billet vérifié. Bon film !'],
  };
  Object.assign(TRAD, {                                                 // as grosserias
    'Isso tá com cara de golpe, hein.': ['This looks like a scam, huh.', 'Esto tiene pinta de estafa, ¿eh?', 'Questa sembra una truffa, eh.', 'Ça ressemble à une arnaque, hein.'],
    'Golpe? Poxa... eu só queria um jeito honesto de manter o jogo de pé.': ['A scam? Gee... I just wanted an honest way to keep the game going.', '¿Estafa? Uf... solo quería una forma honesta de mantener el juego.', 'Una truffa? Accidenti... volevo solo un modo onesto per mandare avanti il gioco.', 'Une arnaque ? Mince... je voulais juste un moyen honnête de faire vivre le jeu.'],
    'Esse seu jogo tá cheio de bug, hein.': ['This game of yours is full of bugs, huh.', 'Este juego tuyo está lleno de bugs, ¿eh?', 'Questo tuo gioco è pieno di bug, eh.', 'Ton jeu est plein de bugs, hein.'],
    'Bug? Me manda um print que eu arrumo... mas precisava falar assim?': ['A bug? Send me a screenshot and I’ll fix it... but did you have to say it like that?', '¿Un bug? Mándame una captura y lo arreglo... ¿pero hacía falta decirlo así?', 'Un bug? Mandami uno screenshot e lo sistemo... ma c’era bisogno di dirlo così?', 'Un bug ? Envoie-moi une capture et je corrige... mais fallait-il le dire comme ça ?'],
    'Anda logo, que demora.': ['Hurry up, you’re so slow.', 'Apúrate, qué lenta.', 'Sbrigati, che lentezza.', 'Dépêche-toi, c’est long.'],
    'Nossa, calma... eu só tava sendo educada.': ['Wow, calm down... I was just being polite.', 'Vaya, calma... solo estaba siendo amable.', 'Wow, calma... stavo solo essendo gentile.', 'Waouh, du calme... j’étais juste polie.'],
  });
  for (const k of Object.keys(TRAD)) if (!I18N[k]) I18N[k] = TRAD[k];
  // (8.0.39) a conversa do Brasileirão B (o atalho da cama)
  const TRAD_B = {
    'Opa! Sou eu de novo, o Herick.': ['Hey! It’s me again, Herick.', '¡Hola! Soy yo otra vez, Herick.', 'Ehi! Sono di nuovo io, Herick.', 'Salut ! C’est encore moi, Herick.'],
    'Olha só quem assinou contrato profissional. Parabéns!': ['Look who signed a professional contract. Congratulations!', 'Mira quién firmó contrato profesional. ¡Felicidades!', 'Guarda chi ha firmato un contratto da professionista. Complimenti!', 'Regarde qui a signé un contrat pro. Félicitations !'],
    'Deixa eu te contar como as coisas funcionam daqui para a frente.': ['Let me tell you how things work from here on.', 'Déjame contarte cómo funcionan las cosas de aquí en adelante.', 'Lascia che ti spieghi come funzionano le cose da qui in avanti.', 'Laisse-moi t’expliquer comment ça marche à partir de maintenant.'],
    'Enquanto o seu clube estiver no Brasileirão B, ele ainda não paga a sua mudança para a cidade grande. Isso só vem com o Brasileirão A.': ['While your club is in the Brasileirão B, it still won’t pay for your move to the big city. That only comes with the Brasileirão A.', 'Mientras tu club esté en el Brasileirão B, todavía no paga tu mudanza a la ciudad grande. Eso solo llega con el Brasileirão A.', 'Finché il tuo club è nel Brasileirão B, non paga ancora il tuo trasloco nella grande città. Quello arriva solo con il Brasileirão A.', 'Tant que ton club est en Brasileirão B, il ne paie pas encore ton déménagement vers la grande ville. Ça ne vient qu’avec le Brasileirão A.'],
    'Então, por enquanto, a sua vida continua aqui na cidadezinha: treinar, comer direito, dormir cedo e pegar o ônibus do clube no dia do jogo.': ['So, for now, your life goes on here in the small town: train, eat right, sleep early and catch the club bus on match day.', 'Así que, por ahora, tu vida sigue aquí en el pueblo: entrenar, comer bien, dormir temprano y tomar el autobús del club el día del partido.', 'Quindi, per ora, la tua vita continua qui in paese: allenarti, mangiare bene, dormire presto e prendere il pullman del club il giorno della partita.', 'Donc, pour l’instant, ta vie continue ici dans la petite ville : t’entraîner, bien manger, dormir tôt et prendre le bus du club le jour du match.'],
    'Só que esperar dia por dia pode deixar o jogo lento. Por isso eu liberei um atalho na sua cama.': ['But waiting day by day can make the game slow. So I unlocked a shortcut on your bed.', 'Pero esperar día por día puede volver lento el juego. Por eso habilité un atajo en tu cama.', 'Però aspettare giorno per giorno può rendere il gioco lento. Per questo ho sbloccato una scorciatoia sul tuo letto.', 'Mais attendre jour après jour peut rendre le jeu lent. Alors j’ai débloqué un raccourci sur ton lit.'],
    'Na hora de dormir, você escolhe: dormir normalmente ou ver um anúncio e acordar direto no dia do próximo jogo.': ['At bedtime, you choose: sleep normally or watch an ad and wake up right on the day of the next match.', 'A la hora de dormir, tú eliges: dormir normalmente o ver un anuncio y despertar directo el día del próximo partido.', 'Al momento di dormire scegli tu: dormire normalmente o guardare una pubblicità e svegliarti direttamente il giorno della prossima partita.', 'Au moment de dormir, tu choisis : dormir normalement ou regarder une pub et te réveiller directement le jour du prochain match.'],
    'O anúncio de 30 segundos conta que você comeu bem e dormiu cedo nos dias pulados. O de 1 minuto conta que você também treinou.': ['The 30-second ad counts as you eating well and sleeping early on the skipped days. The 1-minute one counts as you training too.', 'El anuncio de 30 segundos cuenta que comiste bien y dormiste temprano en los días saltados. El de 1 minuto cuenta que también entrenaste.', 'La pubblicità di 30 secondi conta come aver mangiato bene e dormito presto nei giorni saltati. Quella di 1 minuto conta anche l’allenamento.', 'La pub de 30 secondes compte comme si tu avais bien mangé et dormi tôt les jours sautés. Celle de 1 minute compte aussi l’entraînement.'],
    'Só um detalhe: o treino do anúncio não melhora as suas habilidades. Ele só aumenta a confiança do técnico.': ['Just one detail: training from the ad does not improve your skills. It only raises the coach’s confidence.', 'Solo un detalle: el entrenamiento del anuncio no mejora tus habilidades. Solo aumenta la confianza del técnico.', 'Solo un dettaglio: l’allenamento della pubblicità non migliora le tue abilità. Aumenta solo la fiducia dell’allenatore.', 'Juste un détail : l’entraînement de la pub n’améliore pas tes compétences. Il augmente seulement la confiance du coach.'],
    'Boa! Vou usar.': ['Nice! I’ll use it.', '¡Genial! Lo voy a usar.', 'Bene! Lo userò.', 'Super ! Je vais m’en servir.'],
    'Prefiro viver cada dia.': ['I’d rather live each day.', 'Prefiero vivir cada día.', 'Preferisco vivere ogni giorno.', 'Je préfère vivre chaque jour.'],
    'Você só quer que eu veja anúncio, né?': ['You just want me to watch ads, right?', 'Solo quieres que vea anuncios, ¿no?', 'Vuoi solo che io guardi la pubblicità, vero?', 'Tu veux juste que je regarde des pubs, hein ?'],
    'Poxa... é opcional, viu? Ninguém é obrigado. Eu só não queria que o jogo ficasse parado.': ['Aw... it’s optional, you know? Nobody is forced. I just didn’t want the game to drag.', 'Vaya... es opcional, ¿eh? Nadie está obligado. Solo no quería que el juego se quedara parado.', 'Dai... è facoltativo, sai? Nessuno è obbligato. Non volevo solo che il gioco restasse fermo.', 'Oh... c’est facultatif, tu sais ? Personne n’est obligé. Je ne voulais juste pas que le jeu traîne.'],
    'Perfeito também! A cidade continua toda aqui para você. O atalho fica na cama, se um dia bater a pressa.': ['That’s perfect too! The whole town is still here for you. The shortcut stays on the bed, if you’re ever in a hurry.', '¡Perfecto también! El pueblo entero sigue aquí para ti. El atajo queda en la cama, por si un día tienes prisa.', 'Perfetto anche così! Il paese resta tutto qui per te. La scorciatoia rimane sul letto, se un giorno avrai fretta.', 'Parfait aussi ! Toute la ville reste là pour toi. Le raccourci reste sur le lit, si un jour tu es pressé.'],
    'É para isso mesmo. E continua opcional, como todo anúncio daqui.': ['That’s exactly what it’s for. And it stays optional, like every ad here.', 'Para eso mismo es. Y sigue siendo opcional, como todos los anuncios de aquí.', 'Serve proprio a questo. E resta facoltativo, come ogni pubblicità qui.', 'C’est fait pour ça. Et ça reste facultatif, comme toutes les pubs ici.'],
    'Bom jogo no Brasileirão B. Eu vou torcer daqui!': ['Have a good game in the Brasileirão B. I’ll be cheering from here!', 'Buen partido en el Brasileirão B. ¡Yo voy a alentar desde aquí!', 'Buona partita nel Brasileirão B. Io farò il tifo da qui!', 'Bon match en Brasileirão B. Je serai derrière toi d’ici !'],
  };
  for (const k of Object.keys(TRAD_B)) if (!I18N[k]) I18N[k] = TRAD_B[k];

  const PAGA = { 15: 30, 30: 100 }, PAGA_METRO = { 15: 200, 30: 500 };   // (8.0.27, pedido do Herick) o cinema da cidade grande paga mais: 200 o pequeno, 500 o grande
  const HERICK_PAPOS = [
    'Pronto pra me dar o dinheirinho do café?',
    'Cada anúncio que você vê é um pãozinho na minha mesa. Obrigado, de coração.',
    'Ah, voltou! Sabia que você não resistia a um bom comercial.',
    'Hoje o filme é um clássico: "Compre Agora". Dizem que o final é imprevisível.',
    'Relaxa, aqui dentro o relógio não anda. Já a minha conta de luz anda bastante.',
    'Você assiste, eu programo mais coisa. Parceria justa, né?',
    'Pode sentar onde quiser. Menos no meu lugar. Brincadeira... ou não.',
    'Já pensou em virar crítico de anúncio? Experiência você tem de sobra.',
    'Este jogo foi feito com muito amor e pouquíssimas horas de sono.',
    'Se o anúncio for chato, reclama com ele, não comigo.',
    'Lembra quando eu dizia que um dia ia ter pipoca? A Bia tá ali na bombonière. Promessa cumprida!',
    'Cada 30 segundos seus valem ouro. Ou melhor: valem 100 fakes.',
    'Fiz um cinema sem fila nenhuma. O segurança é só para dar um charme.',
    'Quanto mais você assiste, mais rápido sai a próxima atualização. Pressão nenhuma, hein?',
    'Bem-vindo de volta ao único cinema que paga você para ver filme ruim.',
  ];
  // a Joana: cinéfila, quer escrever roteiros, ia ao cinema com a avó toda sexta
  const JOANA_PAPOS = ['Oi! Hoje a sessão tá boa, viu? Escolhi as poltronas do meio pra você ver melhor.', 'Sabia que o primeiro filme que eu vi foi aqui? Minha avó me trouxe numa sexta, eu tinha seis anos.',
    'Tô escrevendo um roteiro nas horas vagas. Um suspense que se passa numa cidade pequena igual a essa...', 'Se o filme de hoje tiver final triste, eu já aviso: a culpa não é minha, é do roteirista.',
    'Já provou a pipoca da Bia? Quase não tem caloria... mas também não mata a fome de ninguém, haha.', 'Qual sessão vai ser hoje? Quinze ou trinta segundos de pura emoção?'];
  for (const [k, v] of Object.entries({
    'Oi! Hoje a sessão tá boa, viu? Escolhi as poltronas do meio pra você ver melhor.': ['Hi! Today’s showing is good, you know? I picked the middle seats so you can see better.', '¡Hola! Hoy la función está buena, ¿eh? Elegí las butacas del medio para que veas mejor.', 'Ciao! Oggi lo spettacolo è bello, sai? Ho scelto le poltrone centrali così vedi meglio.', 'Coucou ! La séance d’aujourd’hui est bien, tu sais ? J’ai choisi les fauteuils du milieu pour que tu voies mieux.'],
    'Sabia que o primeiro filme que eu vi foi aqui? Minha avó me trouxe numa sexta, eu tinha seis anos.': ['Did you know the first movie I ever saw was here? My grandma brought me on a Friday, I was six.', '¿Sabías que la primera película que vi fue aquí? Mi abuela me trajo un viernes, yo tenía seis años.', 'Sai che il primo film che ho visto è stato qui? Mia nonna mi ci ha portata un venerdì, avevo sei anni.', 'Tu savais que le premier film que j’ai vu, c’était ici ? Ma grand-mère m’a emmenée un vendredi, j’avais six ans.'],
    'Tô escrevendo um roteiro nas horas vagas. Um suspense que se passa numa cidade pequena igual a essa...': ['I’m writing a script in my spare time. A thriller set in a small town just like this one...', 'Estoy escribiendo un guion en mis ratos libres. Un suspenso que pasa en una ciudad pequeña igual a esta...', 'Sto scrivendo una sceneggiatura nel tempo libero. Un thriller ambientato in una piccola città proprio come questa...', 'J’écris un scénario à mes heures perdues. Un suspense qui se passe dans une petite ville comme celle-ci...'],
    'Se o filme de hoje tiver final triste, eu já aviso: a culpa não é minha, é do roteirista.': ['If today’s movie has a sad ending, I’m warning you: it’s not my fault, it’s the screenwriter’s.', 'Si la película de hoy tiene final triste, ya te aviso: la culpa no es mía, es del guionista.', 'Se il film di oggi ha un finale triste, ti avviso: non è colpa mia, è dello sceneggiatore.', 'Si le film d’aujourd’hui finit mal, je te préviens : ce n’est pas ma faute, c’est celle du scénariste.'],
    'Já provou a pipoca da Bia? Quase não tem caloria... mas também não mata a fome de ninguém, haha.': ['Have you tried Bia’s popcorn? It barely has any calories... but it doesn’t fill anyone up either, haha.', '¿Ya probaste las palomitas de Bia? Casi no tienen calorías... pero tampoco le quitan el hambre a nadie, jaja.', 'Hai già provato i popcorn di Bia? Quasi non hanno calorie... ma non tolgono la fame a nessuno, haha.', 'Tu as goûté le pop-corn de Bia ? Il n’a presque pas de calories... mais il ne cale personne non plus, haha.'],
    'Qual sessão vai ser hoje? Quinze ou trinta segundos de pura emoção?': ['Which showing will it be today? Fifteen or thirty seconds of pure excitement?', '¿Qué función va a ser hoy? ¿Quince o treinta segundos de pura emoción?', 'Quale spettacolo oggi? Quindici o trenta secondi di pura emozione?', 'Quelle séance aujourd’hui ? Quinze ou trente secondes de pure émotion ?'],
  })) if (typeof I18N !== 'undefined' && !I18N[k]) I18N[k] = v;
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const dAng = (a, b) => ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;

  // ================================================================== O MODELO DO HERICK
  //   O mesmo boneco do professor do Super Lan Master (simulador-redes-senac: criarProfessor): cabeça 0,52 com o rosto em pixel art
  //   (sobrancelhas grossas, bigode "guidão", barba contornando o queixo), cabelo cacheado em blocos, tronco 0,62 × 0,66, braços e pernas
  //   em pivôs. A roupa aqui: COLETE VERMELHO por cima de camisa preta de manga comprida, calça e sapato pretos.
  //   O simulador olha para +z; o grupo "ajuste" gira 90° para ele olhar para +x, como os bonecos deste jogo (raiz.rotation.y = yaw).
  const PELE = '#E8B994', CABELO = '#1A120D', BARBA = '#20160F', COLETE = '#C8352B', COLETE_ESC = '#8E1F1A', CAMISA = '#17171A', CALCA = '#1E1E22', SAPATO = '#0B0B0D';
  function tex(w, h, desenhar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; desenhar(g);
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t;
  }
  const px = (g, cor, x, y, l, a) => { g.fillStyle = cor; g.fillRect(x, y, l || 1, a || 1); };
  function texRosto() {
    return tex(16, 16, (g) => {
      px(g, PELE, 0, 0, 16, 16);
      px(g, CABELO, 0, 0, 16, 1); [0, 1, 2, 3, 4, 7, 8, 9, 12, 13, 14, 15].forEach((x) => px(g, CABELO, x, 1)); [0, 1, 3, 14, 15].forEach((x) => px(g, CABELO, x, 2));
      px(g, CABELO, 3, 5, 4, 1); px(g, CABELO, 9, 5, 4, 1); px(g, CABELO, 4, 4, 3, 1); px(g, CABELO, 9, 4, 3, 1);
      px(g, '#2E1A0F', 4, 7, 2, 2); px(g, '#2E1A0F', 10, 7, 2, 2); px(g, '#F1E6DA', 5, 7, 1, 1); px(g, '#F1E6DA', 11, 7, 1, 1);
      px(g, 'rgba(120,60,30,0.28)', 7, 8, 2, 3);
      px(g, BARBA, 0, 6, 1, 7); px(g, BARBA, 15, 6, 1, 7); px(g, BARBA, 1, 11, 2, 2); px(g, BARBA, 13, 11, 2, 2); px(g, BARBA, 1, 13, 14, 3); px(g, BARBA, 3, 12, 3, 1); px(g, BARBA, 10, 12, 3, 1);
      px(g, BARBA, 4, 11, 8, 1); px(g, BARBA, 3, 10, 1, 1); px(g, BARBA, 12, 10, 1, 1);
      px(g, '#A8604E', 6, 12, 4, 1);
    });
  }
  function texLado(frenteEsq) {
    return tex(16, 16, (g) => {
      const p = (cor, x, y, l, a) => px(g, cor, frenteEsq ? x : 16 - x - (l || 1), y, l, a);
      p(PELE, 0, 0, 16, 16); p(CABELO, 0, 0, 16, 4); p(CABELO, 9, 4, 7, 7); p(CABELO, 12, 11, 4, 2);
      p(BARBA, 5, 4, 3, 8); p(BARBA, 0, 11, 9, 5); p(BARBA, 0, 10, 3, 1); p('#C9946E', 8, 7, 2, 3);
    });
  }
  const texNuca = () => tex(16, 16, (g) => { px(g, PELE, 0, 0, 16, 16); px(g, CABELO, 0, 0, 16, 12); px(g, CABELO, 2, 12, 12, 1); });
  function texPeito() {
    return tex(32, 32, (g) => {
      px(g, COLETE, 0, 0, 32, 32);
      px(g, CAMISA, 11, 0, 10, 32);                                      // a camisa preta aparecendo no colete aberto
      px(g, '#3A3A40', 12, 0, 8, 1); px(g, '#3A3A40', 13, 1, 6, 1);      // gola da camisa
      px(g, COLETE_ESC, 10, 0, 1, 32); px(g, COLETE_ESC, 21, 0, 1, 32);  // as bordas do colete
      for (const y of [9, 15, 21]) { px(g, '#E8C46A', 9, y, 1, 1); }      // botões dourados
      px(g, COLETE_ESC, 0, 28, 32, 1);                                    // barra
      px(g, COLETE_ESC, 3, 17, 5, 1); px(g, COLETE_ESC, 24, 17, 5, 1);    // bolsos
      px(g, '#F4F4EC', 24, 6, 4, 3); px(g, COLETE, 24, 8, 4, 1);         // crachá
    });
  }
  const texCostas = () => tex(32, 32, (g) => { px(g, COLETE, 0, 0, 32, 32); px(g, CAMISA, 10, 0, 12, 2); px(g, COLETE_ESC, 0, 28, 32, 1); px(g, COLETE_ESC, 15, 6, 2, 22); px(g, COLETE_ESC, 6, 12, 20, 1); });
  function modeloHerick() {
    const mats = [], geos = [];
    const lam = (o) => { const m = new THREE.MeshLambertMaterial(o); mats.push(m); return m; };
    const mPele = lam({ color: PELE }), mCabelo = lam({ color: CABELO }), mBarba = lam({ color: BARBA }), mColete = lam({ color: COLETE }), mCamisa = lam({ color: CAMISA }), mCalca = lam({ color: CALCA }), mSapato = lam({ color: SAPATO });
    const caixa = (l, a, p, mat, x, y, z, pai) => { const g = new THREE.BoxGeometry(l, a, p); geos.push(g); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); pai.add(m); return m; };
    const grupo = (x, y, z, pai) => { const g = new THREE.Group(); g.position.set(x, y, z); if (pai) pai.add(g); return g; };
    const raiz = new THREE.Group(), ajuste = grupo(0, 0, 0, raiz); ajuste.rotation.y = Math.PI / 2;
    const corpo = grupo(0, 0, 0, ajuste);
    const perna = (x) => { const piv = grupo(x, 0.72, 0, corpo); caixa(0.23, 0.6, 0.25, mCalca, 0, -0.3, 0, piv); caixa(0.25, 0.1, 0.34, mSapato, 0, -0.66, 0.04, piv); return piv; };
    const pernaE = perna(-0.14), pernaD = perna(0.14);
    const mFrente = lam({ map: texPeito() }), mCostas = lam({ map: texCostas() });
    const tg = new THREE.BoxGeometry(0.62, 0.66, 0.34); geos.push(tg);
    const tronco = new THREE.Mesh(tg, [mColete, mColete, mColete, mColete, mFrente, mCostas]); tronco.position.set(0, 1.03, 0); corpo.add(tronco);
    const braco = (x) => { const piv = grupo(x, 1.28, 0, corpo); caixa(0.2, 0.28, 0.22, mCamisa, 0, -0.11, 0, piv); caixa(0.17, 0.3, 0.18, mCamisa, 0, -0.38, 0, piv); caixa(0.16, 0.15, 0.16, mPele, 0, -0.6, 0, piv); return piv; };
    const bracoE = braco(-0.41), bracoD = braco(0.41);
    caixa(0.18, 0.06, 0.16, mPele, 0, 1.37, 0, corpo);
    const cabeca = grupo(0, 1.36, 0, corpo);
    const hg = new THREE.BoxGeometry(0.52, 0.52, 0.48); geos.push(hg);
    const cab = new THREE.Mesh(hg, [lam({ map: texLado(true) }), lam({ map: texLado(false) }), mCabelo, mPele, lam({ map: texRosto() }), lam({ map: texNuca() })]); cab.position.set(0, 0.26, 0); cabeca.add(cab);
    caixa(0.34, 0.06, 0.06, mBarba, 0, 0.02, 0.25, cabeca);
    caixa(0.58, 0.14, 0.54, mCabelo, 0, 0.57, -0.01, cabeca); caixa(0.58, 0.32, 0.08, mCabelo, 0, 0.38, -0.25, cabeca);
    caixa(0.05, 0.16, 0.36, mCabelo, -0.285, 0.44, -0.05, cabeca); caixa(0.05, 0.16, 0.36, mCabelo, 0.285, 0.44, -0.05, cabeca);
    [[-0.19, 0.67, 0.13], [0.02, 0.69, 0.17], [0.2, 0.66, 0.1], [-0.09, 0.68, -0.08], [0.13, 0.67, -0.14], [-0.21, 0.65, -0.18], [0.0, 0.66, -0.24], [-0.12, 0.58, 0.25], [0.12, 0.59, 0.25]]
      .forEach((c, i) => { const t = i % 3 === 0 ? 0.15 : 0.12; caixa(t, t, t, mCabelo, c[0], c[1], c[2], cabeca); });
    const descartar = () => { if (raiz.parent) raiz.parent.remove(raiz); for (const g of geos) g.dispose(); for (const m of mats) { if (m.map) m.map.dispose(); m.dispose(); } };
    return { raiz, ajuste, corpo, cabeca, bracoE, bracoD, pernaE, pernaD, descartar };
  }

  // ================================================================== o módulo (um por cidade aberta)
  function criar(api) {
    const S = () => api.S();
    const naMetro = () => { const s = S(); return !!(s && (s.cinemaMetro || (s.dentro && s.dentro.voltaMetro))); };   // (s.cinemaMetro: marcado antes do entrarEm, que já chama o entrou)   // (8.0.27) a mesma sala, aberta pelo mapa da cidade grande
    const pagaDe = (seg) => (naMetro() ? PAGA_METRO : PAGA)[seg];
    const M = { H: null, Hfora: null, joana: null, guarda: null, C: null, idx: null, passe: false, sessao: false, avisoT: 0, filme: false, colFora: null };
    const dadosC = () => { const d = S().dados; if (!d.cinema) d.cinema = {}; return d.cinema; };
    const hora = () => S().dados.hora;
    const aberto = () => hora() >= 6 && hora() < 22;
    const porta = () => (api.PORTAS || []).find((p) => p.nome === 'cinema');
    const nomeJog = () => api.nomeJog();

    // ---------------------------------------------------------------- o Herick (um ator próprio, fora do poseAtor da cidade)
    function novoHerick(pai, x, z, yaw, y) {
      const m = modeloHerick(); pai.add(m.raiz);
      const H = { m, x, z, y: y || 0, yaw, yawAlvo: yaw, yawBase: yaw, fala: false, rota: null, vel: 1.6, t: Math.random() * 6, fase: 0, andando: false, olha: true, blob: null };
      H.blob = api.sombraAtor(0.32); H.blob.position.set(x, H.y + 0.02, z);
      posHerick(H); return H;
    }
    function posHerick(H) { const r = H.m.raiz; r.position.set(H.x, H.y, H.z); r.rotation.y = H.yaw; if (H.blob) H.blob.position.set(H.x, H.y + 0.02, H.z); }
    function removerHerick(H) { if (!H) return; H.m.descartar(); if (H.blob && H.blob.parent) H.blob.parent.remove(H.blob); if (H.excl && H.excl.parent) H.excl.parent.remove(H.excl); }
    function tickHerick(H, dt) {
      const s = S(), J = s.jog, m = H.m; H.t += dt;
      if (H.rota && H.rota.length) {                                     // andando (a primeira conversa: ele entra no cinema)
        const q = H.rota[0], dx = q.x - H.x, dz = q.z - H.z, d = Math.hypot(dx, dz), st = H.vel * dt;
        if (d <= st) { H.x = q.x; H.z = q.z; H.rota.shift(); if (!H.rota.length) { H.rota = null; if (H.fimRota) { const f = H.fimRota; H.fimRota = null; f(); } } }
        else { H.x += dx / d * st; H.z += dz / d * st; H.yawAlvo = Math.atan2(-dz, dx); }
        H.andando = !!H.rota;
      } else H.andando = !!H.andarSempre;                                 // (6.6.5) indo/voltando de casa (a posição vem da hora)
      if (!H.andando && !H.fala && H.olha && J) {                         // olha para quem chega perto (o corpo vira devagar)
        const dj = Math.hypot(J.x - H.x, J.z - H.z); H.yawAlvo = dj < 3.2 ? Math.atan2(-(J.z - H.z), J.x - H.x) : H.yawBase;
      }
      H.yaw += dAng(H.yaw, H.yawAlvo) * Math.min(1, dt * 7);
      if (s.altura && !s.dentro) H.y = api.altura(H.x, H.z);
      // pose (o modelo olha para +z: braço para a frente = rotation.x negativo)
      const resp = Math.sin(H.t * 2.2) * 0.012;
      m.corpo.position.y = resp; m.cabeca.rotation.set(0, 0, 0);
      if (andaDeVerdade(H, dt, H.andando)) {                             // relógio parado (cena/ligação): ele não fica andando no lugar
        H.fase += dt * 7.5; const w = Math.sin(H.fase);
        m.pernaE.rotation.x = w * 0.6; m.pernaD.rotation.x = -w * 0.6; m.bracoE.rotation.x = -w * 0.5; m.bracoD.rotation.x = w * 0.5; m.bracoE.rotation.z = m.bracoD.rotation.z = 0;
        m.corpo.position.y = Math.abs(Math.cos(H.fase)) * 0.04;
      } else {
        m.pernaE.rotation.x = m.pernaD.rotation.x = 0;
        if (H.fala) {                                                   // falando: gesticula com a direita e mexe a cabeça
          m.bracoD.rotation.x = -0.75 - Math.sin(H.t * 6) * 0.3; m.bracoD.rotation.z = -0.15; m.bracoE.rotation.x = -0.15 - Math.sin(H.t * 4 + 1) * 0.08; m.bracoE.rotation.z = 0.08;
          m.cabeca.rotation.x = Math.sin(H.t * 5.5) * 0.06; m.cabeca.rotation.z = Math.sin(H.t * 2.6) * 0.06;
        } else {
          m.bracoE.rotation.x = Math.sin(H.t * 1.3) * 0.03; m.bracoD.rotation.x = -Math.sin(H.t * 1.3) * 0.03; m.bracoE.rotation.z = 0.06; m.bracoD.rotation.z = -0.06;
        }
      }
      if (H.excl) { H.excl.visible = !H.fala && !H.rota && s.modo === 'livre'; H.excl.position.set(H.x, H.y + 2.65 + Math.sin(H.t * 4) * 0.06, H.z); }
      posHerick(H);
    }

    // ---------------------------------------------------------------- NA RUA: o Herick na frente do cinema até a primeira conversa
    // câmera da conversa: de lado para a linha entre os dois (do lado da rua), um pouco alta, com os dois na metade de cima da tela (a caixa da fala fica embaixo)
    function camConversa(H, J) {
      let ux = J.x - H.x, uz = J.z - H.z; const d = Math.hypot(ux, uz) || 1; ux /= d; uz /= d;
      let nx = -uz, nz = ux; if (nz < 0) { nx = -nx; nz = -nz; }
      if (S().dentro && Math.abs(uz) > 0.7) {                                          // um na frente do outro (o jogador no saguão, de frente para o balcão): por cima do ombro do jogador
        let lx = -uz, lz = ux; const ld = 2.9;
        if (lx * (0 - J.x) < 0) { lx = -lx; lz = -lz; }   // a câmera vai para o lado do meio do saguão (não para dentro da parede)
        return { px: J.x + ux * ld + lx * 1.25, py: H.y + 3.0, pz: J.z + uz * ld + lz * 1.25, tx: H.x * 0.7 + J.x * 0.3, ty: H.y + 1.1, tz: H.z * 0.7 + J.z * 0.3 };
      }
      const mx = (H.x + J.x) / 2, mz = (H.z + J.z) / 2, dist = 3.6 + d * 0.8;
      return { px: mx + nx * dist, py: H.y + 2.1, pz: mz + nz * dist, tx: mx, ty: H.y + 0.75, tz: mz };
    }
    // ---------------------------------------------------------------- (6.6.5) O HERICK MORA COM A FERNANDA
    //   Sai de casa (a da Fernanda) a tempo de chegar no cinema quando abre (6h) e, quando fecha (22h), volta andando para casa. Antes da
    //   primeira conversa ele vai para o ponto da calçada na frente do cinema (onde espera o jogador); depois, entra pela porta (lá dentro
    //   ele fica do lado da bilheteria). A posição sai da hora (como a da Fernanda): não importa quando o jogador aparece na rua.
    const VEL_HERICK = 2.4, H_ABRE_C = 6, H_FECHA_C = 22;   // passo rápido (como o Diego): a cidade é grande para o relógio do jogo
    function rotaHerick() {
      const conheceu = !!dadosC().conheceu, k = conheceu ? 'porta' : 'rua';
      if (M.rotaH && M.rotaH.k === k && M.rotaH.R) return M.rotaH.R;
      const p = pontoRua(); let R = null;
      if (api.rotaCasaPorta) R = conheceu ? api.rotaCasaPorta('fernanda', 'cinema', VEL_HERICK) : p ? api.rotaCasaPorta('fernanda', { x: p.x, z: p.z }, VEL_HERICK) : null;
      M.rotaH = { k, R }; return R;
    }
    function herickNoCaminho() {                                         // { k (0 = casa, 1 = cinema), ida, R } ou null
      const R = rotaHerick(); if (!R) return null; const h = hora();
      if (h >= H_ABRE_C - R.dur && h < H_ABRE_C) return { k: (h - (H_ABRE_C - R.dur)) / R.dur, ida: true, R };
      if (h >= H_FECHA_C && h < H_FECHA_C + R.dur) return { k: 1 - (h - H_FECHA_C) / R.dur, ida: false, R };
      return null;
    }
    function tirarHcam() { const s = S(); if (M.Hcam) { removerHerick(M.Hcam); if (s && s.atoresExtra) s.atoresExtra = s.atoresExtra.filter((q) => q !== M.Hcam); M.Hcam = null; } }
    function tickHerickCaminho(dt) {
      const s = S(), c = s.dentro || !api.pontoNaRota ? null : herickNoCaminho();
      if (!c) { tirarHcam(); return; }
      const p = api.pontoNaRota(c.R, c.k);
      if (!M.Hcam) { M.Hcam = novoHerick(s.grupoCidade || s.grupo, p.x, p.z, c.ida ? p.yaw : p.yaw + Math.PI, api.altura(p.x, p.z)); M.Hcam.olha = false; (s.atoresExtra || (s.atoresExtra = [])).push(M.Hcam); }
      const H = M.Hcam; H.x = p.x; H.z = p.z; H.yawAlvo = c.ida ? p.yaw : p.yaw + Math.PI; H.andarSempre = true;
      tickHerick(H, dt);
    }
    function pontoRua() { const P = porta(); return P ? { x: P.x + 2.5, z: P.z + 0.12, yaw: P.sai } : null; }   // (7.1.6) meio metro mais para a frente: as costas dele entravam na parede do cinema
    function querHerickRua() { const s = S(); return !s.dentro && !dadosC().conheceu && aberto() && !M.entrando; }
    function criarHerickRua() {
      const s = S(), p = pontoRua(); if (!p) return;
      const H = novoHerick(s.grupoCidade || s.grupo, p.x, p.z, p.yaw, api.altura(p.x, p.z));
      H.excl = api.spriteExclamacao(); (s.grupoCidade || s.grupo).add(H.excl);
      M.Hfora = H; s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.herick = { A: H, nome: T('Herick'), voz: 2 };
      M.colFora = { x0: p.x - 0.3, x1: p.x + 0.3, z0: p.z - 0.22, z1: p.z + 0.22 }; (s.col || []).push(M.colFora);   // sólido: quem passa contorna
    }
    function tirarColFora() { const s = S(); if (!M.colFora) return; const L = s.dentro && s.fora ? s.fora.col : s.col; const i = L ? L.indexOf(M.colFora) : -1; if (i >= 0) L.splice(i, 1); M.colFora = null; }
    function removerHerickRua() { tirarColFora(); removerHerick(M.Hfora); M.Hfora = null; const s = S(); if (s && s.falantesExtra && !M.H) delete s.falantesExtra.herick; }
    function alvosRua(v) {
      const H = M.Hfora; if (!H || H.rota) return;
      v.push({ x: H.x, z: H.z, r: 2.1, txt: T('Falar com o Herick'), fn: conversaRua, y: 2.9, pri: true });
    }
    async function conversaRua() {
      const s = S(), H = M.Hfora, J = s.jog; if (!H) return;
      s.modo = 'cena'; api.UI().ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false;
      H.olha = false; H.yawAlvo = Math.atan2(-(J.z - H.z), J.x - H.x); J.yawAlvo = Math.atan2(-(H.z - J.z), H.x - J.x);
      api.camCena(camConversa(H, J));
      try {
        const GC = s.carreira && s.carreira.guia; if (GC && GC.esperaHerick()) await GC.conversa(); else {   // (8.14.1) no modo carreira é ele quem diz por onde começar (guiaCarreira.js)
        for (const t of ['Opa! Tudo certo? Eu sou o Herick.', 'Eu sou o desenvolvedor deste jogo. É, este mesmo que você está jogando agora.',
          'Eu fiz o jogo de um jeito que nenhum anúncio é obrigatório e ninguém consegue gastar dinheiro de verdade aqui dentro.',
          'Só que... eu ainda preciso de um jeito de ganhar dinheiro na vida real, né? O café não se paga sozinho.',
          'Então este cinema funciona diferente: em vez de você pagar o ingresso, o cinema te PAGA para assistir a um filme.',
          'O "filme", no caso, é um anúncio. Você escolhe se quer ver, quantos quer ver, e ganha fakes por cada um.',
          'E relaxa: lá dentro o tempo do jogo não passa. A sua rotina não fica atrapalhada.',
          'Assim eu consigo manter o jogo, sem você gastar nenhum real e sem ninguém te obrigar a ver anúncio.']) await api.fala('herick', T(t));
        const r = await Escolha.mostrar(T('Assim eu consigo manter o jogo, sem você gastar nenhum real e sem ninguém te obrigar a ver anúncio.'), [T('Achei justo!'), T('Então eu ganho para ver anúncio?'), T('Isso tá com cara de golpe, hein.')]);
        if (r === 2) await api.falaGrossa('herick', 'herick', T('Isso tá com cara de golpe, hein.'), T('Golpe? Poxa... eu só queria um jeito honesto de manter o jogo de pé.'));   // a grosseria
        else {
          await api.fala('jog', r === 1 ? T('Então eu ganho para ver anúncio?') : T('Achei justo!'));
          await api.fala('herick', r === 1 ? T('Exatamente! O único lugar da cidade em que ver propaganda dá dinheiro.') : T('Valeu! É assim que eu durmo tranquilo.'));
        }
        }
        await api.fala('herick', T('Eu vou ficar lá dentro, do lado da bilheteria. Quando quiser um bilhete, fala comigo ou com a Joana.'));
        Dialogo.esconder(); api.camCena(null);
        dadosC().conheceu = true; api.gravar(s.dados.ponto || 'chegada');
        // ele entra no cinema pela porta e some
        const P = porta(); tirarColFora(); if (H.excl) H.excl.visible = false; M.entrando = true;
        await new Promise((ok) => { H.rota = [{ x: P.x, z: H.z }, { x: P.x, z: P.z - 0.6 }]; H.fimRota = ok; setTimeout(ok, 6000); });
        removerHerickRua(); M.entrando = false;
      } catch (e) { console.error(e); api.camCena(null); }
      const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar();
    }

    // ---------------------------------------------------------------- LÁ DENTRO
    const acha = (lista, n) => Math.max(0, lista.findIndex((x) => x.nome === n));
    function entrou(R, idx) {
      const s = S(), C = R.cinema; if (!C) return;
      M.C = C; M.idx = idx; M.passe = false; M.sessao = false; M.avisoT = 1.5; M.filme = false;
      s.falantesExtra = s.falantesExtra || {};
      if (dadosC().conheceu || naMetro()) {                            // (8.0.27) na cidade grande o Herick já está lá dentro
        M.H = novoHerick(s.grupo, C.herick.x, C.herick.z, C.herick.yaw, 0);
        s.falantesExtra.herick = { A: M.H, nome: T('Herick'), voz: 2 };
      }
      const apJ = { pele: PELES_FITZ[2].cor, cabelo: CORES_CABELO[1].cor, estilo: acha(ESTILOS_CABELO, 'Rabo alto'), rosto: acha(ROSTOS, 'Sorridente'), labio: 2, barba: 0 };
      const Jo = api.criarNPCFixo(apJ, true, 1, ['#7a1c24', '#1c1c1f', '#e8c46a', '#e8c46a']); Jo.tipo = 'parado'; Jo.x = C.bilheteria.x; Jo.z = C.bilheteria.z; Jo.yaw = Jo.yawAlvo = C.bilheteria.yaw; M.joana = Jo;
      s.falantesExtra.joana = { A: Jo, nome: T('Joana'), voz: 0 };
      const apG = { pele: PELES_FITZ[4].cor, cabelo: CORES_CABELO[0].cor, estilo: acha(ESTILOS_CABELO, 'Raspado'), rosto: acha(ROSTOS, 'Sério'), labio: 4, barba: acha(ESTILOS_BARBA, 'Cavanhaque'), corBarba: CORES_CABELO[0].cor };
      const G = api.criarNPCFixo(apG, false, 6, ['#1c1c1f', '#1c1c1f', '#f2f2ee', '#1c1c1f']); G.tipo = 'parado'; G.x = C.seguranca.x; G.z = C.seguranca.z; G.yaw = G.yawAlvo = C.seguranca.yaw; M.guarda = G;
      s.falantesExtra.seguranca = { A: G, nome: T('Seu Wilson'), voz: 4 };
      if (C.bomboniere) {                                                // a Bia, da bombonière (pipoca, refri e o combo)
        const apB = { pele: PELES_FITZ[3].cor, cabelo: CORES_CABELO[0].cor, estilo: acha(ESTILOS_CABELO, 'Cacheado volumoso'), rosto: acha(ROSTOS, 'Sorridente'), labio: 3, barba: 0 };
        const B = api.criarNPCFixo(apB, true, 1, ['#f2c230', '#1c1c1f', '#c8352b', '#c8352b']); B.tipo = 'parado'; B.x = C.bomboniere.x; B.z = C.bomboniere.z; B.yaw = B.yawAlvo = C.bomboniere.yaw; M.bia = B;
        s.falantesExtra.bia = { A: B, nome: T('Bia'), voz: 0 };
      }
      for (const K of C.cordas) { K.aberta = false; K.ladoAnt = null; K.calado = false; K.perto = false; }
    }
    function saiu() {
      const s = S();
      if (M.H) removerHerick(M.H);
      M.H = null; M.joana = null; M.guarda = null; M.bia = null; M.C = null; M.idx = null; M.passe = false; M.sessao = false; M.filme = false;
      if (s && s.falantesExtra) { delete s.falantesExtra.joana; delete s.falantesExtra.seguranca; delete s.falantesExtra.bia; if (!M.Hfora) delete s.falantesExtra.herick; }
    }
    const dentroCine = () => { const s = S(); return !!(s && s.dentro && s.dentro.nome === 'cinema' && M.C); };

    // as cordas: a da ENTRADA só abre com o bilhete (na ida para a sessão); a da SAÍDA só deixa passar quem está dentro da sala
    function tickCordas(dt) {
      const s = S(), J = s.jog, C = M.C;
      for (const K of C.cordas) {
        const lado = J.z > K.z ? 'saguao' : 'sala';
        if (Math.abs(J.z - K.z) > 0.5 || K.ladoAnt == null) {
          if (K.ladoAnt === 'sala' && lado === 'saguao') K.calado = true;   // acabou de sair da sala por aqui: o segurança não implica
          K.ladoAnt = lado;
        }
        const abre = K.tipo === 'entrada' ? M.passe : K.ladoAnt === 'sala';
        K.aberta = abre;
        if (abre) { K.col.x0 = K.col.x1 = 9999; } else { Object.assign(K.col, K.colFechada); }
        K.malha.visible = !abre;
        // "na frente da corda, pelo saguão": um aviso por aproximação (sai de perto e volta = outro aviso)
        const perto = J.z >= K.z && J.z <= K.z + 0.95 && J.x >= K.x0 - 0.1 && J.x <= K.x1 + 0.1;
        if (!perto && (J.z > K.z + 1.5 || J.x < K.x0 - 0.8 || J.x > K.x1 + 0.8)) K.calado = false;
        K.perto = perto;
      }
      M.avisoT = Math.max(0, M.avisoT - dt);
      if (s.modo !== 'livre' || M.avisoT > 0 || M.sessao) return;
      for (const K of C.cordas) {
        if (K.aberta || !K.perto || K.calado) continue;
        K.calado = true; avisoSeguranca(K.tipo); break;
      }
    }
    async function avisoSeguranca(tipo) {
      const s = S(), G = M.guarda, J = s.jog;
      s.modo = 'cena'; api.UI().ctl.hidden = true; J.andando = false; J.correndo = false;
      try {
        if (G) G.yawAlvo = Math.atan2(-(J.z - G.z), J.x - G.x);
        await api.fala('seguranca', tipo === 'entrada' ? T('Opa, opa! Só entra com bilhete. A bilheteria fica ali do lado.') : T('Aqui é só a saída, viu? Para entrar é pelo outro lado, com bilhete.'));
        Dialogo.esconder();
        J.z = Math.max(J.z, (M.C ? M.C.cordas[0].z : J.z) + 0.75);           // um passinho para trás
      } catch (e) { console.error(e); }
      if (G && M.C) G.yawAlvo = M.C.seguranca.yaw;
      M.avisoT = 1.2;
      const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar();
    }

    function alvos(v) {
      if (!dentroCine() || M.sessao) return;
      const C = M.C;
      if (M.H) v.push({ x: M.H.x, z: M.H.z + 0.55, r: 1.6, txt: T('Falar com o Herick'), fn: falarHerick, y: 2.9, pri: true });
      v.push({ x: C.bilheteria.falar.x, z: C.bilheteria.falar.z, r: 1.5, txt: T('Falar com a Joana'), fn: falarJoana, y: 2.6, pri: true });
      if (M.bia && C.bomboniere) v.push({ x: C.bomboniere.falar.x, z: C.bomboniere.falar.z, r: 1.5, txt: T('Falar com a Bia'), fn: falarBia, y: 2.6, pri: true });
    }
    const BIA_PAPOS = ['Oi! Pipoca quentinha saindo agora. Vai querer?', 'Pipoca de cinema sem filme de verdade é a minha especialidade. O que vai ser?', 'Dica da Bia: o combo sai mais barato. E o refri gela a garganta antes dos anúncios.'];
    async function falarBia() {
      const s = S(), B = M.bia, J = s.jog, c = dadosC(), L = api.BOMBONIERE || [];
      s.modo = 'cena'; api.UI().ctl.hidden = true; J.andando = false;
      if (B) { B.yawAlvo = Math.atan2(-(J.z - B.z), J.x - B.x); api.camCena(camConversa(B, J)); J.yawAlvo = Math.atan2(-(B.z - J.z), B.x - J.x); }
      try {
        const p = T(BIA_PAPOS[(c.papoB | 0) % BIA_PAPOS.length]); c.papoB = (c.papoB | 0) + 1;
        await api.fala('bia', p);
        const ops = [Tf('Pipoca ({0} fakes)', L[0].preco), Tf('Refri ({0} fakes)', L[1].preco), Tf('Pipoca com refri ({0} fakes)', L[2].preco), T(PERSONAGEM.genero === 'F' ? 'Nada, obrigada' : 'Nada, obrigado'), T('Pipoca? Isso é só ar com sal.')];
        const r = await Escolha.mostrar(p, ops);
        if (r === 4) await api.falaGrossa('bia', 'bia', T('Pipoca? Isso é só ar com sal.'), T('Ar com sal e muito carinho, viu? Mas tudo bem, cada um com o seu gosto.'));
        else if (r === 3) await api.fala('bia', T('Tudo bem! A pipoca fica esperando você.'));
        else { api.camCena(null); await api.lancheCinema(L[r], 'bia'); }
        Dialogo.esconder();
      } catch (e) { console.error(e); Dialogo.esconder(); }
      if (M.bia && M.C) M.bia.yawAlvo = M.C.bomboniere.yaw;
      api.camCena(null);
      const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar();
    }
    const opcoesBilhete = () => [Tf('Bilhete de 15 s (+{0} fakes)', pagaDe(15)), Tf('Bilhete de 30 s (+{0} fakes)', pagaDe(30)), T('Só passando')];
    async function falarHerick() {
      const s = S(), H = M.H, J = s.jog, c = dadosC(); if (!H) return;
      s.modo = 'cena'; api.UI().ctl.hidden = true; J.andando = false;
      H.olha = false; H.yawAlvo = Math.atan2(-(J.z - H.z), J.x - H.x); J.yawAlvo = Math.atan2(-(H.z - J.z), H.x - J.x);
      api.camCena(camConversa(H, J));
      let seg = 0;
      try {
        const ab = api.falaAmizade ? api.falaAmizade('herick') : null;
        if (ab && ab.est === 'corte') { if (ab.l) await api.fala('herick', ab.l); throw 'fim'; }   // -80: o Herick não perde mais tempo com você
        if (api.recusaAmizade && api.recusaAmizade('herick')) { if (ab && ab.l) await api.fala('herick', ab.l); const l = api.linhaAmizade('*', 'recusa'); if (l) await api.fala('herick', l); throw 'fim'; }   // -50: sem bilhete
        const p = ab && ab.l ? ab.l : T(HERICK_PAPOS[(c.papoH | 0) % HERICK_PAPOS.length]); c.papoH = (c.papoH | 0) + 1;
        await api.fala('herick', p);
        const r = await Escolha.mostrar(p, opcoesBilhete().concat([T('Esse seu jogo tá cheio de bug, hein.')]));
        if ((r === 0 || r === 1 || r === 2) && api.papoAmizade) api.papoAmizade('herick', 2);
        if (r === 0 || r === 1) { seg = r ? 30 : 15; await api.fala('herick', r ? T('Trinta segundos! Assim que eu gosto.') : T('Quinze segundinhos. Já ajuda!')); }
        else if (r === 3) await api.falaGrossa('herick', 'herick', T('Esse seu jogo tá cheio de bug, hein.'), T('Bug? Me manda um print que eu arrumo... mas precisava falar assim?'));
        else await api.fala('herick', T('Tranquilo. O cinema não vai fugir.'));
        Dialogo.esconder();
      } catch (e) { if (e !== 'fim') console.error(e); Dialogo.esconder(); }
      if (M.H) M.H.olha = true;
      api.camCena(null);
      if (seg) await sessao(seg); else { const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar(); }
    }
    async function falarJoana() {
      const s = S(), Jo = M.joana, J = s.jog, c = dadosC();
      s.modo = 'cena'; api.UI().ctl.hidden = true; J.andando = false;
      if (Jo) { Jo.yawAlvo = Math.atan2(-(J.z - Jo.z), J.x - Jo.x); api.camCena(camConversa(Jo, J)); J.yawAlvo = Math.atan2(-(Jo.z - J.z), Jo.x - J.x); }
      let seg = 0;
      try {
        const ab = api.falaAmizade ? api.falaAmizade('joana') : null;
        if (ab && ab.est === 'corte') { if (ab.l) await api.fala('joana', ab.l); throw 'fim'; }   // -80: a Joana não perde mais tempo com você
        if (api.recusaAmizade && api.recusaAmizade('joana')) { if (ab && ab.l) await api.fala('joana', ab.l); const l = api.linhaAmizade('*', 'recusa'); if (l) await api.fala('joana', l); throw 'fim'; }   // -50: sem bilhete
        const p = ab && ab.l ? ab.l : T(JOANA_PAPOS[(c.papoJ | 0) % JOANA_PAPOS.length]); c.papoJ = (c.papoJ | 0) + 1;
        await api.fala('joana', p);
        const r = await Escolha.mostrar(p, opcoesBilhete().concat([T('Anda logo, que demora.')]));
        if ((r === 0 || r === 1 || r === 2) && api.papoAmizade) api.papoAmizade('joana', 2);
        if (r === 3) { await api.falaGrossa('joana', 'joana', T('Anda logo, que demora.'), T('Nossa, calma... eu só tava sendo educada.')); }
        else if (r === 0 || r === 1) { seg = r ? 30 : 15; await api.fala('joana', T('Aqui está o seu bilhete. Bom filme!')); }
        else await api.fala('joana', T('Tudo bem! Volte quando quiser.'));
        Dialogo.esconder();
      } catch (e) { if (e !== 'fim') console.error(e); Dialogo.esconder(); }
      if (Jo && M.C) Jo.yawAlvo = M.C.bilheteria.yaw;
      api.camCena(null);
      if (seg) await sessao(seg); else { const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar(); }
    }

    // ---------------------------------------------------------------- A SESSÃO
    // a poltrona: a vazia mais perto do meio da sala (fileiras do meio primeiro, perto do corredor central)
    function escolherPoltrona() {
      const C = M.C, idx = M.idx || []; let melhor = null, nota = 1e9;
      C.fileiras.forEach((F, f) => F.assentos.forEach((ia) => {
        const a = idx[ia]; if (!a || a.ocupado) return;
        const n = Math.abs(f - 3) * 1.6 + Math.abs(a.x) * 0.35 + Math.random() * 0.4; if (n < nota) { nota = n; melhor = { a, F }; }
      }));
      return melhor;
    }
    function camFilme(a, F) { api.camCena({ px: a.x * 0.8, py: F.y + 3.1, pz: a.z + 3.3, tx: a.x * 0.3, ty: 2.2, tz: -14.6 }); }   // atrás e acima da poltrona: a tela inteira e o personagem sentado embaixo
    async function sessao(seg) {
      const s = S(), J = s.jog, C = M.C; if (!C) return;
      s.modo = 'cena'; api.UI().ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false;
      const esc = escolherPoltrona();
      if (!esc) { await api.fala('joana', T('Todas as poltronas estão ocupadas agora.')); Dialogo.esconder(); api.liberar(); return; }
      M.sessao = true;
      try {
        const { a, F } = esc; a.ocupado = J;                              // reservada (ninguém senta nela no caminho)
        // passa pela entrada (o segurança confere e a corda abre)
        // do balcão (ou do Herick) até a corda: primeiro de lado pela frente do balcão, depois reto até a entrada (sem atravessar o balcão nem o Herick)
        const xc = C.antesEntrada.x + 0.85, ida = [];
        if (J.z > C.antesEntrada.z + 1.4) { ida.push([xc, J.z]); ida.push([xc, C.antesEntrada.z + 1.0]); }
        ida.push([C.antesEntrada.x, C.antesEntrada.z]);
        await api.andar(J, ida, 2.2);
        const G = M.guarda; if (G) G.yawAlvo = Math.atan2(-(J.z - G.z), J.x - G.x);
        M.passe = true;
        await api.fala('seguranca', T('Bilhete conferido. Bom filme!')); Dialogo.esconder();
        if (G) G.yawAlvo = C.seguranca.yaw;
        await api.andar(J, [[C.entradaSala.x, C.entradaSala.z], [0, C.fundoSala.z], [0, F.passeio], [a.x, F.passeio]], 2.0);
        M.passe = false;
        // senta
        J.sentado = true; J.assento = a.h; J.x = a.x; J.z = a.z; J.yaw = J.yawAlvo = a.yaw; J.y = F.y; s.sentadoEm = a;
        camFilme(a, F);
        await api.esperar(700);
        let vez = seg;
        for (;;) {
          M.filme = true; if (C.feixe) C.feixe.visible = true;
          let ok = false;
          try { ok = await Anuncios.filme(vez); } catch (e) { console.warn('[Cinema] anúncio:', e); }
          M.filme = false; if (C.feixe) C.feixe.visible = false; if (C.tela) C.tela.material.color.setHex(0x2a2e36);
          if (ok) {
            const v = pagaDe(vez), d = s.dados, c = dadosC();
            d.fakes = (d.fakes || 0) + v; c.vistos = (c.vistos | 0) + 1; c.ganhos = (c.ganhos | 0) + v;
            api.somDinheiro(); api.ganhoNaTela(v); api.mostrarDinheiro(true); api.aviso(Tf('+{0} fakes pelo filme!', v));
            api.gravar(d.ponto || 'chegada');
          } else api.aviso(T('Nenhum anúncio disponível agora. Tenta de novo daqui a pouco.'));
          const r = await Escolha.mostrar(T('Quer ver mais um?'), [Tf('Mais um de 15 s (+{0} fakes)', pagaDe(15)), Tf('Mais um de 30 s (+{0} fakes)', pagaDe(30)), T('Não, obrigado')], { centro: true });
          Dialogo.esconder(); api.aviso('');
          if (r === 0) { vez = 15; continue; }
          if (r === 1) { vez = 30; continue; }
          break;
        }
        api.camCena(null);
        api.levantar(); J.y = F.y;
        api.aviso(T('A saída é pelo corredor da direita.')); setTimeout(() => { const ss = S(); if (ss && ss.modo === 'livre') api.aviso(''); }, 3200);
      } catch (e) { console.error(e); api.camCena(null); }
      M.sessao = false; M.passe = false;
      const ss = S(); if (ss && ss.ativo && ss.modo === 'cena') api.liberar();
    }

    // ---------------------------------------------------------------- a cada quadro
    // ---------------------------------------------------------------- (8.0.39, pedido do Herick) O AVISO DO BRASILEIRÃO B
    //   No primeiro dia como jogador do Brasileirão B, na primeira vez em que ele sai do prédio, o Herick vem andando pela calçada e
    //   conta: o clube ainda não paga a mudança para a cidade grande (isso é do Brasileirão A), então a vida segue na cidadezinha; e a
    //   cama ganhou um atalho opcional (um anúncio que pula para o dia do próximo jogo: 30 s = comeu e dormiu cedo, 1 min = também
    //   treinou, e esse treino só aumenta a confiança do técnico). A cena marca dados.pro.puloB (a cama do fase2.js só oferece o atalho
    //   depois dela). Quem já estava no Brasileirão B antes desta versão vê a cena na próxima saída.
    const naSerieB = () => { const d = S().dados, P = d && d.pro, T0 = P && P.temporada; return !!(P && P.etapa === 'contratado' && T0 && (!T0.pais || T0.pais === 'BR') && T0.divNosso && T0.divNosso !== 'A' && !(d.metro && d.metro.ativa)); };
    async function cenaSerieB() {
      const s = S(), J = s.jog; if (M.cenaB || !J) return; M.cenaB = true;
      s.modo = 'cena'; api.UI().ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false;
      const P = porta(), sx = P && J.x < P.x ? 1 : -1;                   // ele vem do lado do cinema, pela mesma calçada
      const x0 = J.x + sx * 7.5, x1 = J.x + sx * 1.3, z = J.z;
      const escondidos = [M.Hfora, M.Hcam].filter(Boolean); for (const o of escondidos) { o.m.raiz.visible = false; if (o.blob) o.blob.visible = false; if (o.excl) o.excl.visible = false; }   // o Herick é um só
      const H = novoHerick(s.grupoCidade || s.grupo, x0, z, sx > 0 ? Math.PI : 0, api.altura(x0, z)); H.olha = false; H.vel = 2.1; M.Hb = H;
      s.falantesExtra = s.falantesExtra || {}; const antes = s.falantesExtra.herick; s.falantesExtra.herick = { A: H, nome: T('Herick'), voz: 2 };
      J.yawAlvo = Math.atan2(0, sx);
      api.camCena(camConversa({ x: x1, z, y: H.y }, J));
      const andarAte = (x, ms) => new Promise((ok) => { H.rota = [{ x, z }]; H.fimRota = ok; setTimeout(ok, ms); });
      try {
        s.dados.pro.puloB = true;                                         // já vale mesmo se a conversa for interrompida
        await andarAte(x1, 6000); H.rota = null; H.yawAlvo = Math.atan2(0, -sx);
        const L = [dadosC().conheceu ? 'Opa! Sou eu de novo, o Herick.' : 'Opa! Tudo certo? Eu sou o Herick.'];
        if (!dadosC().conheceu) L.push('Eu sou o desenvolvedor deste jogo. É, este mesmo que você está jogando agora.');
        L.push('Olha só quem assinou contrato profissional. Parabéns!',
          'Deixa eu te contar como as coisas funcionam daqui para a frente.',
          'Enquanto o seu clube estiver no Brasileirão B, ele ainda não paga a sua mudança para a cidade grande. Isso só vem com o Brasileirão A.',
          'Então, por enquanto, a sua vida continua aqui na cidadezinha: treinar, comer direito, dormir cedo e pegar o ônibus do clube no dia do jogo.',
          'Só que esperar dia por dia pode deixar o jogo lento. Por isso eu liberei um atalho na sua cama.',
          'Na hora de dormir, você escolhe: dormir normalmente ou ver um anúncio e acordar direto no dia do próximo jogo.',
          'O anúncio de 30 segundos conta que você comeu bem e dormiu cedo nos dias pulados. O de 1 minuto conta que você também treinou.',
          'Só um detalhe: o treino do anúncio não melhora as suas habilidades. Ele só aumenta a confiança do técnico.');
        for (const t of L) await api.fala('herick', T(t));
        const r = await Escolha.mostrar(T('Só um detalhe: o treino do anúncio não melhora as suas habilidades. Ele só aumenta a confiança do técnico.'), [T('Boa! Vou usar.'), T('Prefiro viver cada dia.'), T('Você só quer que eu veja anúncio, né?')]);
        if (r === 2) await api.falaGrossa('herick', 'herick', T('Você só quer que eu veja anúncio, né?'), T('Poxa... é opcional, viu? Ninguém é obrigado. Eu só não queria que o jogo ficasse parado.'));   // a grosseria
        else {
          await api.fala('jog', r === 1 ? T('Prefiro viver cada dia.') : T('Boa! Vou usar.'));
          await api.fala('herick', r === 1 ? T('Perfeito também! A cidade continua toda aqui para você. O atalho fica na cama, se um dia bater a pressa.') : T('É para isso mesmo. E continua opcional, como todo anúncio daqui.'));
        }
        await api.fala('herick', T('Bom jogo no Brasileirão B. Eu vou torcer daqui!'));
        Dialogo.esconder();
        andarAte(x0 + sx * 4, 5000);                                      // ele volta por onde veio; a tela fecha com ele indo embora
        await api.esperar(1300); await api.preto(true, 350);
      } catch (e) { console.error(e); }
      api.camCena(null); removerHerick(H); M.Hb = null;
      const s2 = S();
      if (s2 && s2.falantesExtra) { if (antes) s2.falantesExtra.herick = antes; else delete s2.falantesExtra.herick; }
      for (const o of escondidos) { if (o.m && o.m.raiz) o.m.raiz.visible = true; if (o.blob) o.blob.visible = true; }
      try { api.gravar(s.dados.ponto || 'chegada'); } catch (e) { /* nada */ }
      try { await api.preto(false, 350); } catch (e) { /* nada */ }
      if (s2 && s2.ativo && s2.modo === 'cena') api.liberar();
    }

    function tick(dt) {
      const s = S(); if (!s) return;
      if (M.Hb) tickHerick(M.Hb, dt);                                      // (8.0.39) o Herick da cena do Brasileirão B
      if (!M.cenaB && !s.dentro && s.modo === 'livre' && s.dados && s.dados.pro && !s.dados.pro.puloB && naSerieB()) { M.esperaB = (M.esperaB || 0) + dt; if (M.esperaB > 1.4) cenaSerieB(); } else if (!M.cenaB) M.esperaB = 0;   // (8.0.39) um instante depois de ele sair do prédio (outra cena que comece antes tem a vez)
      if (!s.dentro) {
        tickHerickCaminho(dt);                                            // (6.6.5) indo para o cinema / voltando para casa
        if (querHerickRua() && !M.Hfora) criarHerickRua();
        else if (!querHerickRua() && M.Hfora && !M.entrando && M.Hcam && !dadosC().conheceu && s.modo === 'livre') removerHerickRua();   // (6.6.5) fechou (22h): quem segue é o Herick que volta para casa (do mesmo lugar)
        else if (!querHerickRua() && M.Hfora && !M.entrando && s.modo === 'livre') {      // fechou (22h): ele entra no cinema em vez de sumir na frente de todo mundo
          const H = M.Hfora, P = porta(); M.entrando = true; tirarColFora(); if (H.excl) H.excl.visible = false;
          const fim = () => { if (M.Hfora === H) removerHerickRua(); M.entrando = false; };
          H.olha = false; H.rota = [{ x: P.x, z: H.z }, { x: P.x, z: P.z - 0.6 }]; H.fimRota = fim; setTimeout(fim, 6000);
        }
        if (M.Hfora) tickHerick(M.Hfora, dt);
        return;
      }
      if (!dentroCine()) return;
      if (M.H) tickHerick(M.H, dt);
      tickCordas(dt);
      if (M.filme && M.C.tela) {                                          // a tela "passando o filme" (cores trocando) atrás do anúncio
        const k = (s.t || 0) * 1.7, c = M.C.tela.material.color; c.setRGB(0.55 + Math.sin(k) * 0.3, 0.55 + Math.sin(k * 1.3 + 2) * 0.3, 0.6 + Math.sin(k * 0.7 + 4) * 0.3);
      }
    }
    function limpar() { removerHerickRua(); tirarHcam(); if (M.H) removerHerick(M.H); M.H = null; }

    return {
      entrou, saiu, alvos, alvosRua, tick, limpar, aberto, _M: M,
      _f: { herickNoCaminho, rotaHerick, conversaRua, falarHerick, falarJoana, sessao, escolherPoltrona, avisoSeguranca, criarHerickRua, removerHerickRua, dadosC },
      _regras: { PAGA, HERICK_PAPOS, JOANA_PAPOS },
    };
  }

  window.FutebolJS.registrarFase({ id: 'cinema', nome: 'Cinema', nucleoMinimo: '6.2.0', iniciar: async () => {}, criar, modeloHerick });
})();
