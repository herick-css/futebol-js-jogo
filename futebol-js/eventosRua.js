/* =====================================================================
   FUTEBOL JS · eventosRua.js · (8.0.57, pedido do Herick) OS EVENTOS ALEATÓRIOS DA CIDADE GRANDE, COM CUTSCENE
   ---------------------------------------------------------------------
   (8.2.4) O NOME DO BICHO é o jogador quem escreve (pedirNome), na adoção e depois, em casa (carinho pela 2ª vez no dia: "Trocar o nome").
     Salvo em mt().bicho.nome, como antes.
   (8.4.2, pedidos do Herick) (1) CENÁRIOS DIFERENTES: cada evento tem o lugar dele (LUGARES; os lugares são do cenariosRua.js; com mais de um,
     nunca o mesmo da última vez; sem o arquivo, a calçada do prédio de antes). M.forcaLugar = 'orla' força (teste). (2) EVENTOS NOVOS
     (eventosRua2.js): assalto, carteira, perdida, aliciador, paparazzo e gato. (3) QUEM ESTÁ JUNTO (M.junto ou quem saiu do bar com ele) vem na
     cena pelas pegadas dele (entrarPar), comenta antes da escolha e reage no fim (parFala); os corações mudam no efeito (cor, ou o tom das
     redes). (4) O FIM: a caminhada acaba com a cena e a tela fica preta até o lugar seguinte; a marina e o estádio, que montam em cima do mapa,
     recebem o mapa de volta (metropole.js: mapaNoEscuro). rodar() devolve 'mapa' quando a viagem acaba ali (ferido no assalto).
   - Registrado com FutebolJS.registrarFase({ id: 'eventosRua' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.ev): noCaminho(k) logo depois da viagem (cenaViagem) de um ponto do mapa para outro, e mapa() no
     mapa parado (eventosDoMapa: a mensagem do hospital). Os dois devolvem true quando um evento rodou.
   - O PEDIDO: "novos eventos aleatórios que podem acontecer a caminho do estádio, na cidade, ou em algum outro lugar. Com cutscenes.
     Aparece uma mensagem que algo está acontecendo, descrevendo a situação, podemos escolher ignorar ou fazer alguma coisa específica.
     E daí aparece uma cutscene para fazermos algo. Crie 10 dessas." E: adotar um animal de rua (5 cães e 5 gatos, sorteado, uma vez
     só, fica em casa como o Grão), uma pessoa pedindo dinheiro (escolher quanto doar), o carro quebrado e a carona (só com carro e
     sem passageiro junto), o fã com doença terminal pedindo uma visita no hospital. "Cada escolha e fala nesses eventos tem um efeito
     nas reações, espectro, popularidade, redes sociais, entrevistas."
   - OS 10 EVENTOS (EV): adocao (uma vez na vida), esmola (20, 100 ou 500 fakes, um lanche ou nada), carona (com carro e sem ninguém
     junto: dar carona, ligar para o guincho, seguir), hospital (a mensagem da mãe no mapa: ir agora, gravar um vídeo, não ir),
     criancas (a molecada da calçada: o pênalti com o canto escolhido, o autógrafo, devolver e seguir), rival (a caminho do estádio:
     os torcedores do adversário provocam: bom humor, ignorar, provocar de volta), idosa (as laranjas no chão: levar as sacolas, só
     juntar, fingir que está no celular), musico (o hino do clube no violão: cantar junto, gorjeta, seguir), youtuber (a pegadinha do
     "fiscal de calçada": liberar o vídeo, pedir para apagar, tomar o celular), motoboy (a queda na avenida: socorrer, ligar e seguir,
     passar direto).
   - O ROTEIRO de cada um: a rua montada (o cenário de rua do cenasMetro.js: _montarRua; a chuva de verdade, se estiver chovendo), o plano
     de abertura com a situação acontecendo, o cartão com o que está acontecendo e as escolhas, a cutscene da escolha (os bonecos andam,
     falam, gesticulam; ninguém atravessa ninguém nem móvel: as marcas ficam fora dos blocos e com folga) e o cartão do resultado (o que
     mudou na popularidade e nos seguidores). A cena do hospital tem o quarto próprio (o leito, o soro, o monitor, a janela, o desenho
     na parede); o carro do jogador é o modelo do veículo dele (modeloVeiculo do metropole.js).
   - OS EFEITOS (efeito): espectros (Espectros.mover), popularidade e seguidores (SB().fama.evento), dinheiro, tempo (passar), as redes
     (SB().redes: o post e a manchete, nem sempre: alguém precisa ter filmado) e a ENTREVISTA (SB().evSit: o repórter pergunta do que
     aconteceu nos 10 dias seguintes; imprensa.js: ev_*).
   - QUANDO: na viagem entre dois pontos (22%; no máximo um a cada 2 dias; o mesmo evento não volta antes de 12 dias), entre 7h e 22h. A
     caminho do estádio só os da rua (rival, criancas, carona) e só com folga de 1h20 antes do jogo (custam 20 min no máximo ali). O hospital:
     uma vez por dia o sorteio de 8%, das 9h às 19h, fora de dia de jogo, no máximo a cada 45 dias. M.forcaEv = 'id' força (teste).
   - SALVA em dados.metro.evRua = { ult, vistos: { id: dia }, mapaDia, n, lug: { id: o último lugar } } e dados.metro.bicho = { raca, nome, desde, carinho } (a adoção).
   - SAIR: o cartão de cada momento tem a opção de seguir; a cena roda dentro de try/finally (erro no meio devolve o controle).
   - DESEMPENHO: o cenário de rua é uma malha só (o do cenasMetro.js) e os objetos de cada evento cabem numa malha; 2 a 5 bonecos.
   - (8.4.22) a voz do Índigo e do Breno quando vão junto (as falas estão no PAR3 do eventosRua2.js).
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];

  const TX = {
    // os cartões gerais
    rSobe: X('Popularidade: +{0} · Seguidores: {1} ({2})', 'Popularity: +{0} · Followers: {1} ({2})', 'Popularidad: +{0} · Seguidores: {1} ({2})', 'Popolarità: +{0} · Follower: {1} ({2})', 'Popularité : +{0} · Abonnés : {1} ({2})'),
    rCai: X('Popularidade: {0} · Seguidores: {1} ({2})', 'Popularity: {0} · Followers: {1} ({2})', 'Popularidad: {0} · Seguidores: {1} ({2})', 'Popolarità: {0} · Follower: {1} ({2})', 'Popularité : {0} · Abonnés : {1} ({2})'),
    rIgual: X('A popularidade não mudou.', 'Popularity didn’t change.', 'La popularidad no cambió.', 'La popolarità non è cambiata.', 'La popularité n’a pas changé.'),
    filmou: X('Alguém filmou. Vai dar o que falar nas redes.', 'Someone filmed it. Social media will be talking.', 'Alguien lo filmó. Va a dar que hablar en las redes.', 'Qualcuno ha filmato. Se ne parlerà sui social.', 'Quelqu’un a filmé. Ça va faire parler sur les réseaux.'),
    custa: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), min: X('+{0} min', '+{0} min', '+{0} min', '+{0} min', '+{0} min'),
    semGrana: X('Sem dinheiro', 'Not enough money', 'Sin dinero', 'Soldi insufficienti', 'Pas assez d’argent'),
    // 1. a adoção
    adTit: X('Um amigo de quatro patas', 'A four-legged friend', 'Un amigo de cuatro patas', 'Un amico a quattro zampe', 'Un ami à quatre pattes'),
    adTxt: X('Um {0} ({1}) está te seguindo desde a esquina. Magro, sem coleira, parando sempre que você para.', 'A {0} ({1}) has been following you since the corner. Skinny, no collar, stopping every time you stop.', 'Un {0} ({1}) te viene siguiendo desde la esquina. Flaco, sin collar, se detiene cada vez que te detienes.', 'Un {0} ({1}) ti segue dall’angolo. Magro, senza collare, si ferma ogni volta che ti fermi.', 'Un {0} ({1}) te suit depuis le coin de la rue. Maigre, sans collier, il s’arrête chaque fois que tu t’arrêtes.'),
    adLevar: X('Levar para casa', 'Take it home', 'Llevarlo a casa', 'Portarlo a casa', 'L’emmener à la maison'), adLevarS: X('fica com você', 'it stays with you', 'se queda contigo', 'resta con te', 'il reste avec toi'),
    adComida: X('Comprar comida e seguir', 'Buy it some food and move on', 'Comprarle comida y seguir', 'Comprargli da mangiare e andare', 'Lui acheter à manger et repartir'),
    adIgnora: X('Seguir sozinho|Seguir sozinha', 'Keep walking alone', 'Seguir solo|Seguir sola', 'Proseguire da solo|Proseguire da sola', 'Continuer seul|Continuer seule'),
    adNomeQ: X('Qual vai ser o nome?', 'What will its name be?', '¿Cómo se va a llamar?', 'Come si chiamerà?', 'Comment il va s’appeler ?'), adNomeOk: X('Pronto', 'Done', 'Listo', 'Fatto', 'C’est bon'), adVoltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'),
    adEscreva: X('Escreva o nome', 'Type the name', 'Escribe el nombre', 'Scrivi il nome', 'Écris le nom'), adTrocar: X('Trocar o nome', 'Change the name', 'Cambiar el nombre', 'Cambia il nome', 'Changer le nom'), adFicou: X('Agora o nome é {0}.', 'The name is now {0}.', 'Ahora se llama {0}.', 'Adesso si chiama {0}.', 'Il s’appelle maintenant {0}.'),
    adF1: X('Ei... você tá sozinho, né? Vem cá.', 'Hey... you’re all alone, aren’t you? Come here.', 'Ey... estás solo, ¿no? Vení.', 'Ehi... sei da solo, vero? Vieni qui.', 'Hé... t’es tout seul, hein ? Viens là.'),
    adF2: X('Vem comigo, {0}. A partir de hoje você tem casa.', 'Come with me, {0}. From today on, you have a home.', 'Vení conmigo, {0}. Desde hoy tenés casa.', 'Vieni con me, {0}. Da oggi hai una casa.', 'Viens avec moi, {0}. À partir d’aujourd’hui, tu as une maison.'),
    adF3: X('Toma. Come devagar, ninguém vai tirar de você.', 'Here. Eat slowly, nobody’s taking it from you.', 'Tomá. Comé despacio, nadie te lo va a sacar.', 'Tieni. Mangia piano, nessuno te lo porta via.', 'Tiens. Mange doucement, personne ne va te le prendre.'),
    adF4: X('Desculpa, amigo. Hoje não dá.', 'Sorry, buddy. Not today.', 'Perdón, amigo. Hoy no puedo.', 'Scusa, amico. Oggi non posso.', 'Désolé, mon pote. Pas aujourd’hui.|Désolée, mon pote. Pas aujourd’hui.'),
    adR1: X('{0} agora mora com você. Tem caminha e pote em casa: dá para fazer carinho uma vez por dia.', '{0} now lives with you. There’s a bed and a bowl at home: you can pet it once a day.', '{0} ahora vive contigo. Tiene camita y plato en casa: puedes acariciarlo una vez por día.', '{0} ora vive con te. Ha una cuccia e una ciotola a casa: puoi accarezzarlo una volta al giorno.', '{0} vit maintenant avec toi. Il a un panier et une gamelle à la maison : tu peux le caresser une fois par jour.'),
    adR2: X('Ele comeu tudo e deitou na calçada, de barriga cheia.', 'It ate everything and lay down on the sidewalk, belly full.', 'Comió todo y se echó en la vereda, con la panza llena.', 'Ha mangiato tutto e si è sdraiato sul marciapiede, a pancia piena.', 'Il a tout mangé et s’est couché sur le trottoir, le ventre plein.'),
    adR3: X('Ele sentou e ficou olhando você ir embora.', 'It sat down and watched you walk away.', 'Se sentó y te miró irte.', 'Si è seduto e ti ha guardato andare via.', 'Il s’est assis et t’a regardé partir.'),
    // 2. a esmola
    esTit: X('Alguém pedindo ajuda', 'Someone asking for help', 'Alguien pidiendo ayuda', 'Qualcuno chiede aiuto', 'Quelqu’un demande de l’aide'),
    esTxt: X('Um homem sentado na calçada, com um papelão escrito à mão: "Qualquer ajuda". Ele levanta os olhos quando você passa.', 'A man sitting on the sidewalk with a hand-written cardboard sign: "Any help". He looks up as you pass.', 'Un hombre sentado en la vereda, con un cartón escrito a mano: "Cualquier ayuda". Levanta la vista cuando pasas.', 'Un uomo seduto sul marciapiede, con un cartone scritto a mano: "Qualsiasi aiuto". Alza gli occhi quando passi.', 'Un homme assis sur le trottoir, avec un carton écrit à la main : "Toute aide". Il lève les yeux quand tu passes.'),
    esDinheiro: X('Dar dinheiro', 'Give some money', 'Darle dinero', 'Dargli dei soldi', 'Lui donner de l’argent'), esQuanto: X('Quanto você dá?', 'How much do you give?', '¿Cuánto le das?', 'Quanto gli dai?', 'Tu lui donnes combien ?'),
    esLanche: X('Pagar um lanche para ele', 'Buy him a meal', 'Pagarle algo de comer', 'Offrirgli un pasto', 'Lui payer un repas'),
    esSegue: X('Seguir em frente', 'Keep going', 'Seguir de largo', 'Tirare dritto', 'Passer son chemin'),
    esF1: X('Toma. Não é muito, mas é de coração.', 'Here. It’s not much, but it’s from the heart.', 'Tomá. No es mucho, pero es de corazón.', 'Tieni. Non è molto, ma è di cuore.', 'Tiens. C’est pas grand-chose, mais c’est de bon cœur.'),
    esF2: X('Toma. Compra comida pra semana.', 'Here. Get yourself food for the week.', 'Tomá. Comprate comida para la semana.', 'Tieni. Comprati da mangiare per la settimana.', 'Tiens. Achète de quoi manger pour la semaine.'),
    esF3: X('Toma. Recomeça daqui.', 'Here. Start over from here.', 'Tomá. Empezá de nuevo desde acá.', 'Tieni. Ricomincia da qui.', 'Tiens. Repars de là.'),
    esF4: X('Trouxe um lanche e um suco. Tá quentinho ainda.', 'I brought you a meal and a juice. It’s still warm.', 'Te traje algo de comer y un jugo. Todavía está calentito.', 'Ti ho portato un pasto e un succo. È ancora caldo.', 'Je t’ai apporté un repas et un jus. C’est encore chaud.'),
    esN1: X('Deus te pague, filho.|Deus te pague, filha.', 'God bless you, kid.', 'Dios te lo pague, hijo.|Dios te lo pague, hija.', 'Dio te ne renda merito, ragazzo.|Dio te ne renda merito, ragazza.', 'Que Dieu te le rende, mon garçon.|Que Dieu te le rende, ma fille.'),
    esN2: X('Isso dá para a semana inteira. Obrigado mesmo.', 'That’s enough for the whole week. Thank you, really.', 'Esto alcanza para toda la semana. Gracias de verdad.', 'Questo basta per tutta la settimana. Grazie davvero.', 'Ça suffit pour toute la semaine. Merci vraiment.'),
    esN3: X('Você... é sério? Eu nem sei o que dizer. Obrigado.', 'You... seriously? I don’t even know what to say. Thank you.', 'Vos... ¿en serio? No sé ni qué decir. Gracias.', 'Tu... sul serio? Non so nemmeno cosa dire. Grazie.', 'Toi... sérieusement ? Je sais même pas quoi dire. Merci.'),
    esN4: X('Desde ontem sem comer. Valeu, de verdade.', 'Haven’t eaten since yesterday. Thank you, really.', 'Desde ayer sin comer. Gracias, de verdad.', 'Non mangiavo da ieri. Grazie davvero.', 'Pas mangé depuis hier. Merci, vraiment.'),
    esN5: X('...tudo bem. Bom dia para você.', '...that’s okay. Have a good day.', '...está bien. Buen día para vos.', '...va bene. Buona giornata.', '...d’accord. Bonne journée.'),
    // 3. a carona
    caTit: X('Pane na pista', 'Breakdown on the road', 'Avería en la ruta', 'Guasto sulla strada', 'Panne sur la route'),
    caTxt: X('Um carro parado com o capô aberto e o pisca-alerta ligado. O motorista acena para você, com o celular sem bateria na mão.', 'A car stopped with its hood up and hazard lights on. The driver waves at you, holding a dead phone.', 'Un auto parado con el capó abierto y las balizas encendidas. El conductor te hace señas, con el celular sin batería en la mano.', 'Un’auto ferma con il cofano aperto e le quattro frecce. L’automobilista ti fa segno, con il telefono scarico in mano.', 'Une voiture arrêtée, capot ouvert et warnings allumés. Le conducteur te fait signe, téléphone déchargé à la main.'),
    caDar: X('Oferecer carona', 'Offer a ride', 'Ofrecerle llevarlo', 'Offrire un passaggio', 'Proposer de l’emmener'), caGuincho: X('Ligar para o guincho por ele', 'Call a tow truck for him', 'Llamar a la grúa por él', 'Chiamare il carro attrezzi per lui', 'Appeler une dépanneuse pour lui'),
    caSegue: X('Seguir viagem', 'Drive on', 'Seguir viaje', 'Proseguire', 'Continuer la route'),
    caN1: X('Graças a Deus! O carro morreu e o celular junto. Você é... é você mesmo?|Graças a Deus! O carro morreu e o celular junto. Você é... é você mesma?', 'Thank God! The car died and so did my phone. Are you... is that really you?', '¡Gracias a Dios! Se murió el auto y el celular también. ¿Vos sos... sos vos de verdad?', 'Grazie a Dio! È morta la macchina e pure il telefono. Ma tu sei... sei proprio tu?', 'Dieu merci ! La voiture a lâché et le téléphone aussi. T’es... c’est vraiment toi ?'),
    caF1: X('Eu mesmo. Bora, te deixo onde precisar.|Eu mesma. Bora, te deixo onde precisar.', 'The one and only. Come on, I’ll drop you wherever you need.', 'El mismo. Vamos, te dejo donde necesites.|La misma. Vamos, te dejo donde necesites.', 'In persona. Dai, ti lascio dove ti serve.', 'En personne. Allez, je te dépose où tu veux.'),
    caN2: X('Ninguém vai acreditar nisso. O dia virou!', 'Nobody’s going to believe this. The day just turned around!', 'Nadie me lo va a creer. ¡Se me dio vuelta el día!', 'Nessuno ci crederà. La giornata è cambiata!', 'Personne va me croire. La journée vient de changer !'),
    caF2: X('Toma o meu celular. Liga para o guincho, eu espero com você.', 'Take my phone. Call the tow truck, I’ll wait with you.', 'Tomá mi celular. Llamá a la grúa, espero con vos.', 'Prendi il mio telefono. Chiama il carro attrezzi, aspetto con te.', 'Prends mon téléphone. Appelle la dépanneuse, j’attends avec toi.'),
    caN3: X('Vinte minutos e chegam. Muito obrigado, de verdade.', 'Twenty minutes and they’ll be here. Thank you so much, really.', 'Veinte minutos y llegan. Muchísimas gracias, de verdad.', 'Venti minuti e arrivano. Grazie mille, davvero.', 'Vingt minutes et ils arrivent. Merci beaucoup, vraiment.'),
    caN4: X('Ei! Ei! ...poxa.', 'Hey! Hey! ...come on.', '¡Eh! ¡Eh! ...uf.', 'Ehi! Ehi! ...dai.', 'Hé ! Hé ! ...pff.'),
    // 4. o hospital
    hoTit: X('Mensagem no celular', 'Message on your phone', 'Mensaje en el celular', 'Messaggio sul telefono', 'Message sur le téléphone'),
    hoTxt: X('Oi, {0}. Sou a {1}, mãe do {2}, de {3} anos. Ele tem uma doença sem cura e está internado no hospital da cidade. O maior sonho dele é te conhecer. Se você puder vir, ele vai ficar muito feliz.', 'Hi, {0}. I’m {1}, {2}’s mom. He’s {3}. He has an incurable illness and is in the city hospital. His biggest dream is to meet you. If you can come, he’ll be so happy.', 'Hola, {0}. Soy {1}, la mamá de {2}, de {3} años. Tiene una enfermedad sin cura y está internado en el hospital de la ciudad. Su mayor sueño es conocerte. Si puedes venir, se va a poner muy feliz.', 'Ciao, {0}. Sono {1}, la mamma di {2}, che ha {3} anni. Ha una malattia senza cura ed è ricoverato all’ospedale della città. Il suo sogno più grande è conoscerti. Se puoi venire, sarà felicissimo.', 'Bonjour, {0}. Je suis {1}, la maman de {2}, {3} ans. Il a une maladie incurable et il est hospitalisé à l’hôpital de la ville. Son plus grand rêve est de te rencontrer. Si tu peux venir, il sera tellement heureux.'),
    hoIr: X('Ir visitar agora', 'Go visit now', 'Ir a visitarlo ahora', 'Andare a trovarlo ora', 'Aller le voir maintenant'), hoVideo: X('Gravar um vídeo para ele', 'Record a video for him', 'Grabarle un video', 'Registrargli un video', 'Lui enregistrer une vidéo'),
    hoNao: X('Agora não dá', 'Can’t right now', 'Ahora no puedo', 'Adesso non posso', 'Pas maintenant'),
    hoN1: X('{0}... é você mesmo? Mãe, é {0}! Eu disse que vinha!|{0}... é você mesma? Mãe, é {0}! Eu disse que vinha!', '{0}... is it really you? Mom, it’s {0}! I told you!', '{0}... ¿sos vos de verdad? ¡Mamá, es {0}! ¡Te dije que venía!', '{0}... sei proprio tu? Mamma, è {0}! Te l’avevo detto!', '{0}... c’est vraiment toi ? Maman, c’est {0} ! Je t’avais dit !'),
    hoF1: X('Eu não ia perder essa por nada. Trouxe uma coisa para você.', 'I wasn’t going to miss this for anything. I brought you something.', 'No me lo iba a perder por nada. Te traje algo.', 'Non me lo sarei perso per niente al mondo. Ti ho portato una cosa.', 'Je n’allais rater ça pour rien au monde. Je t’ai apporté quelque chose.'),
    hoN2: X('A camisa! Autografada! Vou dormir com ela.', 'The shirt! Signed! I’m sleeping in it.', '¡La camiseta! ¡Firmada! Voy a dormir con ella.', 'La maglia! Autografata! Ci dormo stanotte.', 'Le maillot ! Signé ! Je vais dormir avec.'),
    hoQ: X('O que você diz para o {0}?', 'What do you say to {0}?', '¿Qué le dices a {0}?', 'Cosa dici a {0}?', 'Qu’est-ce que tu dis à {0} ?'),
    hoO1: X('Prometo um gol para você no próximo jogo.', 'I promise you a goal in the next game.', 'Te prometo un gol en el próximo partido.', 'Ti prometto un gol nella prossima partita.', 'Je te promets un but au prochain match.'),
    hoO2: X('Você é mais forte que muito jogador que eu conheço.', 'You’re stronger than a lot of players I know.', 'Sos más fuerte que muchos jugadores que conozco.', 'Sei più forte di tanti giocatori che conosco.', 'Tu es plus fort que plein de joueurs que je connais.'),
    hoO3: X('Me conta: qual é o seu jogador favorito? ...ah, sou eu?', 'Tell me: who’s your favorite player? ...oh, it’s me?', 'Contame: ¿quién es tu jugador favorito? ...ah, ¿soy yo?', 'Dimmi: chi è il tuo giocatore preferito? ...ah, sono io?', 'Dis-moi : c’est qui ton joueur préféré ? ...ah, c’est moi ?'),
    hoN3: X('Vou assistir de pé! E vou gritar mais alto que todo mundo!', 'I’ll watch it standing up! And I’ll scream louder than anyone!', '¡Lo voy a ver parado! ¡Y voy a gritar más fuerte que todos!', 'Lo guarderò in piedi! E urlerò più forte di tutti!', 'Je regarderai debout ! Et je crierai plus fort que tout le monde !'),
    hoN4: X('...ninguém nunca me disse isso. Obrigado.', '...nobody’s ever told me that. Thank you.', '...nadie me había dicho eso nunca. Gracias.', '...nessuno me l’aveva mai detto. Grazie.', '...personne ne m’avait jamais dit ça. Merci.'),
    hoN5: X('Hahaha! É você, sim! Sempre foi!', 'Hahaha! It’s you, yes! It always has been!', '¡Jajaja! ¡Sí, sos vos! ¡Siempre fuiste vos!', 'Ahahah! Sì, sei tu! Lo sei sempre stato!|Ahahah! Sì, sei tu! Lo sei sempre stata!', 'Hahaha ! Oui, c’est toi ! Ça l’a toujours été !'),
    hoMae: X('Faz tempo que eu não via ele sorrir assim. Posso tirar uma foto de vocês?', 'I haven’t seen him smile like that in a long time. Can I take a photo of you two?', 'Hace mucho que no lo veía sonreír así. ¿Les puedo sacar una foto?', 'Era tanto che non lo vedevo sorridere così. Posso farvi una foto?', 'Ça faisait longtemps que je ne l’avais pas vu sourire comme ça. Je peux vous prendre en photo ?'),
    hoVid: X('Oi, {0}! Fiquei sabendo que você é guerreiro. Esse aqui é para você: força, que a torcida inteira está contigo!', 'Hi, {0}! I heard you’re a real fighter. This one’s for you: stay strong, the whole fan base is with you!', '¡Hola, {0}! Me contaron que sos un guerrero. Esto es para vos: ¡fuerza, que toda la hinchada está con vos!', 'Ciao, {0}! Ho saputo che sei un guerriero. Questo è per te: forza, tutta la tifoseria è con te!', 'Salut, {0} ! On m’a dit que tu étais un vrai battant. Celle-là, c’est pour toi : courage, tous les supporters sont avec toi !'),
    hoVidR: X('A {0} respondeu: "Ele assistiu dez vezes seguidas e dormiu sorrindo. Obrigada de coração."', '{0} replied: "He watched it ten times in a row and fell asleep smiling. Thank you from the bottom of my heart."', '{0} respondió: "Lo vio diez veces seguidas y se durmió sonriendo. Gracias de corazón."', '{0} ha risposto: "L’ha guardato dieci volte di fila e si è addormentato sorridendo. Grazie di cuore."', '{0} a répondu : "Il l’a regardée dix fois de suite et s’est endormi en souriant. Merci du fond du cœur."'),
    hoNaoR: X('Você guarda o celular. A mensagem fica sem resposta.', 'You put your phone away. The message goes unanswered.', 'Guardas el celular. El mensaje queda sin respuesta.', 'Metti via il telefono. Il messaggio resta senza risposta.', 'Tu ranges ton téléphone. Le message reste sans réponse.'),
    hoForca: X('FORÇA, {0}!', 'STAY STRONG, {0}!', '¡FUERZA, {0}!', 'FORZA, {0}!', 'COURAGE, {0} !'),
    hoFim: X('Duas horas depois, a {0} manda a foto de vocês dois. Ele não larga a camisa.', 'Two hours later, {0} sends the photo of you two. He won’t let go of the shirt.', 'Dos horas después, {0} manda la foto de ustedes dos. No suelta la camiseta.', 'Due ore dopo, {0} manda la vostra foto. Lui non molla la maglia.', 'Deux heures plus tard, {0} envoie la photo de vous deux. Il ne lâche plus le maillot.'),
    // 5. a molecada
    crTit: X('A bola veio parar no seu pé', 'The ball rolled right to your feet', 'La pelota llegó a tus pies', 'Il pallone ti è arrivato tra i piedi', 'Le ballon a roulé jusqu’à tes pieds'),
    crTxt: X('A molecada que joga bola na calçada te reconheceu. Um deles grita: "Bate um pênalti pra gente!"', 'The kids playing ball on the sidewalk recognized you. One of them shouts: "Take a penalty for us!"', 'Los pibes que juegan en la vereda te reconocieron. Uno grita: "¡Patea un penal para nosotros!"', 'I ragazzini che giocano sul marciapiede ti hanno riconosciuto. Uno urla: "Tira un rigore per noi!"', 'Les gamins qui jouent sur le trottoir t’ont reconnu. L’un d’eux crie : "Tire un penalty pour nous !"|Les gamins qui jouent sur le trottoir t’ont reconnue. L’un d’eux crie : "Tire un penalty pour nous !"'),
    crGrito: X('Ei! É você! Bate um pênalti pra gente!', 'Hey! It’s you! Take a penalty for us!', '¡Ey! ¡Sos vos! ¡Patea un penal para nosotros!', 'Ehi! Sei tu! Tira un rigore per noi!', 'Hé ! C’est toi ! Tire un penalty pour nous !'),
    crPen: X('Bater o pênalti', 'Take the penalty', 'Patear el penal', 'Tirare il rigore', 'Tirer le penalty'), crAut: X('Devolver a bola e dar autógrafos', 'Give the ball back and sign autographs', 'Devolver la pelota y firmar autógrafos', 'Ridare il pallone e firmare autografi', 'Rendre le ballon et signer des autographes'),
    crSegue: X('Devolver a bola e seguir', 'Pass the ball back and move on', 'Devolver la pelota y seguir', 'Ridare il pallone e andare', 'Renvoyer le ballon et repartir'),
    crCanto: X('Onde você bate?', 'Where do you shoot?', '¿A dónde pateas?', 'Dove tiri?', 'Où tu tires ?'),
    crEsq: X('No canto esquerdo', 'Bottom left', 'Al palo izquierdo', 'All’angolo sinistro', 'Dans le coin gauche'), crMeio: X('No meio', 'Down the middle', 'Al medio', 'Centrale', 'Au milieu'), crDir: X('No canto direito', 'Bottom right', 'Al palo derecho', 'All’angolo destro', 'Dans le coin droit'),
    crDeixa: X('Fraquinho, para o goleiro pegar', 'Soft, so the keeper can save it', 'Suavecito, para que ataje el arquero', 'Piano, così il portiere para', 'Tout doux, pour que le gardien l’arrête'),
    crGol: X('GOOOL! Esse eu não pego nunca!', 'GOAL! I’d never stop that one!', '¡GOOOL! ¡Esa no la atajo nunca!', 'GOOOL! Questo non lo paro mai!', 'BUUUT ! Celui-là, je l’arrête jamais !'),
    crPegou: X('PEGUEI! PEGUEI! Eu peguei o pênalti de um jogador profissional!|PEGUEI! PEGUEI! Eu peguei o pênalti de uma jogadora profissional!', 'I SAVED IT! I SAVED IT! I saved a pro’s penalty!', '¡LO ATAJÉ! ¡LO ATAJÉ! ¡Le atajé un penal a un profesional!|¡LO ATAJÉ! ¡LO ATAJÉ! ¡Le atajé un penal a una profesional!', 'L’HO PARATO! L’HO PARATO! Ho parato il rigore di un professionista!|L’HO PARATO! L’HO PARATO! Ho parato il rigore di una professionista!', 'JE L’AI ARRÊTÉ ! JE L’AI ARRÊTÉ ! J’ai arrêté le penalty d’un pro !'),
    crF1: X('Boa, goleiro! Treina que você chega lá.', 'Nice one, keeper! Keep training and you’ll make it.', '¡Bien, arquero! Entrená y vas a llegar.', 'Bravo, portiere! Allenati e ce la farai.', 'Bien joué, le gardien ! Entraîne-toi et tu y arriveras.'),
    crAutF: X('Uma por um. Quem é o próximo?', 'One at a time. Who’s next?', 'De a uno. ¿Quién sigue?', 'Uno alla volta. Chi è il prossimo?', 'Un par un. C’est qui le suivant ?'),
    crSegF: X('Foi mal, galera, tô atrasado!|Foi mal, galera, tô atrasada!', 'Sorry, guys, I’m late!', '¡Perdón, chicos, llego tarde!', 'Scusate, ragazzi, sono in ritardo!', 'Désolé, les gars, je suis en retard !|Désolée, les gars, je suis en retard !'),
    crAh: X('Aaah... nem um chute?', 'Aww... not even one shot?', 'Aaah... ¿ni un penal?', 'Uffa... neanche un tiro?', 'Ooooh... même pas un tir ?'),
    // 6. o rival
    rvTit: X('Provocação na calçada', 'Trash talk on the sidewalk', 'Provocación en la vereda', 'Provocazione sul marciapiede', 'Provocation sur le trottoir'),
    rvTxt: X('Dois torcedores do {0} te reconhecem e começam a provocar: "Hoje vocês vão tomar de quatro!"', 'Two {0} fans recognize you and start taunting: "You’re going to get hammered today!"', 'Dos hinchas de {0} te reconocen y empiezan a provocar: "¡Hoy se comen cuatro!"', 'Due tifosi del {0} ti riconoscono e iniziano a provocare: "Oggi ne prendete quattro!"', 'Deux supporters de {0} te reconnaissent et commencent à chambrer : "Aujourd’hui, vous allez en prendre quatre !"'),
    rvGrito: X('Olha quem tá aí! Hoje vocês vão tomar de quatro!', 'Look who it is! You’re going to get hammered today!', '¡Mirá quién está acá! ¡Hoy se comen cuatro!', 'Guarda chi c’è! Oggi ne prendete quattro!', 'Regardez qui voilà ! Aujourd’hui, vous allez en prendre quatre !'),
    rvHumor: X('Responder com bom humor e dar um autógrafo', 'Answer with good humor and sign an autograph', 'Responder con humor y firmar un autógrafo', 'Rispondere con ironia e firmare un autografo', 'Répondre avec humour et signer un autographe'),
    rvIgnora: X('Ignorar e seguir', 'Ignore them and move on', 'Ignorarlos y seguir', 'Ignorarli e andare', 'Les ignorer et continuer'), rvProvoca: X('Provocar de volta', 'Taunt them back', 'Provocar de vuelta', 'Provocarli a tua volta', 'Les chambrer en retour'),
    rvF1: X('De quatro? Então guarda esse autógrafo, que depois do jogo vai valer mais.', 'Hammered? Then keep this autograph: it’ll be worth more after the game.', '¿Cuatro? Entonces guardá este autógrafo, que después del partido va a valer más.', 'Quattro? Allora tieniti questo autografo: dopo la partita varrà di più.', 'Quatre ? Alors garde cet autographe, il vaudra plus cher après le match.'),
    rvN1: X('Hahaha! Vou guardar. Mas continuo torcendo contra, hein!', 'Hahaha! I’ll keep it. But I’m still rooting against you, okay!', '¡Jajaja! Lo voy a guardar. ¡Pero sigo hinchando en contra, eh!', 'Ahahah! Lo tengo. Ma continuo a tifare contro, eh!', 'Hahaha ! Je le garde. Mais je supporte toujours l’adversaire, hein !'),
    rvN2: X('Ih, fugiu! Medo do jogo, é?', 'Ha, running away! Scared of the game, huh?', '¡Uh, se escapó! ¿Miedo al partido?', 'Ih, scappa! Paura della partita, eh?', 'Ah, il se sauve ! Peur du match, hein ?|Ah, elle se sauve ! Peur du match, hein ?'),
    rvQ: X('O que você responde?', 'What do you say back?', '¿Qué respondes?', 'Cosa rispondi?', 'Qu’est-ce que tu réponds ?'),
    rvP1: X('Placar? Pergunta pro seu goleiro depois do jogo.', 'The score? Ask your keeper after the game.', '¿El resultado? Preguntale a tu arquero después del partido.', 'Il risultato? Chiedilo al tuo portiere dopo la partita.', 'Le score ? Demande à ton gardien après le match.'),
    rvP2: X('Vocês nem passam do meio de campo.', 'You guys won’t even get past halfway.', 'Ustedes ni pasan de la mitad de la cancha.', 'Voi non passate nemmeno la metà campo.', 'Vous passerez même pas le milieu de terrain.'),
    rvN3: X('Repete isso! Repete aqui na minha cara!', 'Say that again! Say it to my face!', '¡Repetilo! ¡Repetilo en mi cara!', 'Ripetilo! Ripetilo in faccia!', 'Répète ça ! Répète-le en face !'),
    rvN4: X('Calma, calma! Tá todo mundo filmando, pessoal!', 'Easy, easy! Everybody’s filming, guys!', '¡Calma, calma! ¡Todos están filmando, chicos!', 'Calma, calma! Stanno filmando tutti, ragazzi!', 'Du calme, du calme ! Tout le monde filme, les gars !'),
    // 7. a senhora
    idTit: X('Sacolas no chão', 'Groceries on the ground', 'Bolsas en el piso', 'Borse a terra', 'Courses par terre'),
    idTxt: X('Uma senhora deixou cair as compras e as laranjas rolaram pela calçada. Ela tenta juntar devagar, segurando a outra sacola.', 'An elderly lady dropped her shopping and the oranges rolled across the sidewalk. She tries to pick them up slowly, still holding the other bag.', 'A una señora se le cayeron las compras y las naranjas rodaron por la vereda. Intenta juntarlas despacio, sosteniendo la otra bolsa.', 'A una signora è caduta la spesa e le arance sono rotolate sul marciapiede. Cerca di raccoglierle piano, tenendo l’altra borsa.', 'Une dame a fait tomber ses courses et les oranges ont roulé sur le trottoir. Elle essaie de les ramasser doucement, l’autre sac à la main.'),
    idLeva: X('Juntar e levar as sacolas até a casa dela', 'Pick them up and carry the bags to her home', 'Juntarlas y llevarle las bolsas a su casa', 'Raccoglierle e portarle le borse a casa', 'Les ramasser et porter les sacs jusque chez elle'),
    idJunta: X('Só juntar as laranjas', 'Just pick up the oranges', 'Solo juntar las naranjas', 'Raccogliere solo le arance', 'Juste ramasser les oranges'), idCel: X('Fingir que está no celular e seguir', 'Pretend to be on the phone and move on', 'Hacer como que estás con el celular y seguir', 'Fingere di stare al telefono e andare', 'Faire semblant d’être au téléphone et continuer'),
    idN1: X('Ai, meu filho, que Deus te abençoe. Essas pernas já não ajudam.|Ai, minha filha, que Deus te abençoe. Essas pernas já não ajudam.', 'Oh, dear, God bless you. These legs don’t help anymore.', 'Ay, hijo, que Dios te bendiga. Estas piernas ya no ayudan.|Ay, hija, que Dios te bendiga. Estas piernas ya no ayudan.', 'Oh, figliolo, Dio ti benedica. Queste gambe non aiutano più.|Oh, figliola, Dio ti benedica. Queste gambe non aiutano più.', 'Oh, mon petit, que Dieu te bénisse. Ces jambes ne m’aident plus.|Oh, ma petite, que Dieu te bénisse. Ces jambes ne m’aident plus.'),
    idF1: X('Deixa comigo. Onde a senhora mora?', 'Leave it to me. Where do you live, ma’am?', 'Dejámelo a mí. ¿Dónde vive, señora?', 'Ci penso io. Dove abita, signora?', 'Laissez-moi faire. Vous habitez où, madame ?'),
    idN2: X('Aqui pertinho. E vai tomar um cafezinho comigo, não aceito não!', 'Just around the corner. And you’re having a coffee with me, I won’t take no for an answer!', 'Acá cerquita. ¡Y te vas a tomar un cafecito conmigo, no acepto un no!', 'Qui vicino. E ti prendi un caffè con me, non accetto un no!', 'Juste à côté. Et tu vas prendre un petit café avec moi, je n’accepte pas de non !'),
    idN3: X('Obrigada, viu? Hoje em dia ninguém para.', 'Thank you, okay? Nobody stops these days.', 'Gracias, ¿eh? Hoy en día nadie se detiene.', 'Grazie, eh? Oggi nessuno si ferma più.', 'Merci, hein ? De nos jours, personne ne s’arrête.'),
    idF2: X('Alô? Oi, oi... tô ouvindo, pode falar.', 'Hello? Hi, hi... I’m listening, go ahead.', '¿Hola? Sí, sí... te escucho, dale.', 'Pronto? Sì, sì... ti sento, dimmi.', 'Allô ? Oui, oui... je t’écoute, vas-y.'),
    idN4: X('...ai, ai. Paciência.', '...oh, dear. Patience.', '...ay, ay. Paciencia.', '...ahi, ahi. Pazienza.', '...ah là là. Patience.'),
    idFim: X('Meia hora e um café depois, você sai da casa dela com um pote de doce de goiaba.', 'Half an hour and a coffee later, you leave her house with a jar of guava jam.', 'Media hora y un café después, salís de su casa con un frasco de dulce de guayaba.', 'Mezz’ora e un caffè dopo, esci da casa sua con un barattolo di marmellata di guava.', 'Une demi-heure et un café plus tard, tu sors de chez elle avec un pot de confiture de goyave.'),
    // 8. o músico
    muTit: X('Música na calçada', 'Music on the sidewalk', 'Música en la vereda', 'Musica sul marciapiede', 'Musique sur le trottoir'),
    muTxt: X('Um músico de rua toca um violão gasto. Quando te vê, puxa o hino do {0} e abre um sorriso.', 'A street musician plays a worn guitar. When he sees you, he starts {0}’s anthem with a big smile.', 'Un músico callejero toca una guitarra gastada. Cuando te ve, arranca con el himno de {0} y sonríe.', 'Un musicista di strada suona una chitarra consumata. Quando ti vede, attacca l’inno del {0} con un gran sorriso.', 'Un musicien de rue joue sur une guitare usée. En te voyant, il entonne l’hymne de {0} avec un grand sourire.'),
    muCanta: X('Cantar junto', 'Sing along', 'Cantar con él', 'Cantare insieme', 'Chanter avec lui'), muGorjeta: X('Deixar uma gorjeta', 'Leave a tip', 'Dejar una propina', 'Lasciare una mancia', 'Laisser un pourboire'),
    muN1: X('Esse é o cara! Bora, todo mundo junto!|Essa é a moça! Bora, todo mundo junto!', 'That’s the one! Come on, everybody together!', '¡Este es el crack! ¡Vamos, todos juntos!|¡Esta es la crack! ¡Vamos, todos juntos!', 'Eccolo qua! Dai, tutti insieme!|Eccola qua! Dai, tutti insieme!', 'Le voilà ! Allez, tous ensemble !|La voilà ! Allez, tous ensemble !'),
    muN2: X('Valeu, campeão! Hoje o violão vai comer bem.|Valeu, campeã! Hoje o violão vai comer bem.', 'Thanks, champ! The guitar eats well tonight.', '¡Gracias, campeón! Hoy la guitarra come bien.|¡Gracias, campeona! Hoy la guitarra come bien.', 'Grazie, campione! Stasera la chitarra mangia bene.|Grazie, campionessa! Stasera la chitarra mangia bene.', 'Merci, champion ! Ce soir, la guitare mange bien.|Merci, championne ! Ce soir, la guitare mange bien.'),
    muN3: X('...e ninguém liga para o hino. Normal.', '...and nobody cares about the anthem. Typical.', '...y a nadie le importa el himno. Normal.', '...e a nessuno importa dell’inno. Normale.', '...et personne ne s’intéresse à l’hymne. Normal.'),
    muF1: X('Aumenta que esse é o meu!', 'Turn it up, that’s my song!', '¡Subile que ese es el mío!', 'Alza il volume, questo è il mio!', 'Monte le son, c’est le mien !'),
    // 9. o youtuber
    ytTit: X('Era pegadinha!', 'It was a prank!', '¡Era una broma!', 'Era uno scherzo!', 'C’était une blague !'),
    ytTxt: X('O "fiscal de calçada" era um youtuber disfarçado e a câmera estava atrás da banca o tempo todo. Ele quer postar o vídeo.', 'The "sidewalk inspector" was a youtuber in disguise, and the camera was behind the newsstand the whole time. He wants to post the video.', 'El "inspector de vereda" era un youtuber disfrazado y la cámara estaba detrás del kiosco todo el tiempo. Quiere subir el video.', 'L’"ispettore del marciapiede" era uno youtuber travestito e la telecamera era dietro l’edicola da sempre. Vuole pubblicare il video.', 'L’"inspecteur de trottoir" était un youtubeur déguisé et la caméra était derrière le kiosque depuis le début. Il veut publier la vidéo.'),
    ytLibera: X('Rir e liberar o vídeo', 'Laugh and let him post it', 'Reírse y dejarlo subir', 'Ridere e lasciarlo pubblicare', 'Rire et le laisser publier'), ytApaga: X('Pedir para apagar', 'Ask him to delete it', 'Pedirle que lo borre', 'Chiedergli di cancellarlo', 'Lui demander de l’effacer'),
    ytToma: X('Tomar o celular da mão dele', 'Snatch the phone from his hand', 'Sacarle el celular de la mano', 'Strappargli il telefono di mano', 'Lui arracher le téléphone'),
    ytN1: X('Com licença! Fiscalização de calçada. Você estava andando acima da velocidade permitida.', 'Excuse me! Sidewalk inspection. You were walking over the speed limit.', '¡Disculpe! Inspección de veredas. Venías caminando por encima de la velocidad permitida.', 'Scusi! Controllo marciapiedi. Stava camminando oltre il limite di velocità.', 'Excusez-moi ! Contrôle des trottoirs. Vous marchiez au-dessus de la vitesse autorisée.'),
    ytF1: X('Oi? Velocidade... na calçada?', 'Sorry? Speed... on the sidewalk?', '¿Qué? ¿Velocidad... en la vereda?', 'Come? Velocità... sul marciapiede?', 'Pardon ? La vitesse... sur le trottoir ?'),
    ytN2: X('A multa é de cinquenta fakes. Aceito pix, cartão ou autógrafo.', 'The fine is fifty fakes. I take transfers, cards or autographs.', 'La multa es de cincuenta fakes. Acepto transferencia, tarjeta o autógrafo.', 'La multa è di cinquanta fakes. Accetto bonifico, carta o autografo.', 'L’amende est de cinquante fakes. J’accepte virement, carte ou autographe.'),
    ytN3: X('É PEGADINHAAA! Olha a câmera ali!', 'IT’S A PRAAANK! Look at the camera over there!', '¡ES UNA BROOOMA! ¡Mirá la cámara ahí!', 'È UNO SCHERZOOO! Guarda la telecamera là!', 'C’EST UNE BLAAAGUE ! Regarde la caméra là-bas !'),
    ytF2: X('Vocês são doidos! Pode postar, essa foi boa.', 'You guys are crazy! Go ahead and post it, that was a good one.', '¡Están locos! Súbanlo, estuvo buena.', 'Siete matti! Pubblicate pure, questa era bella.', 'Vous êtes fous ! Publiez, elle était bonne.'),
    ytF3: X('Foi engraçado, mas apaga, por favor. Hoje não é um bom dia.', 'It was funny, but please delete it. Today’s not a good day.', 'Estuvo gracioso, pero borralo, por favor. Hoy no es un buen día.', 'È stato divertente, ma cancellalo, per favore. Oggi non è giornata.', 'C’était drôle, mais efface, s’il te plaît. Aujourd’hui, c’est pas le bon jour.'),
    ytN4: X('Tranquilo, apagando. Mas foi bom te conhecer!', 'No worries, deleting it. But it was great to meet you!', 'Tranqui, lo borro. ¡Pero fue un gusto conocerte!', 'Tranquillo, cancello. Ma è stato bello conoscerti!', 'Pas de souci, j’efface. Mais c’était cool de te rencontrer !'),
    ytF4: X('Me dá isso aqui!', 'Give me that!', '¡Dame eso!', 'Dammi qua!', 'Donne-moi ça !'),
    ytN5: X('Ei! Calma! Isso é meu! Tá filmando, tá filmando?', 'Hey! Easy! That’s mine! Are you filming, are you filming?', '¡Ey! ¡Calma! ¡Eso es mío! ¿Estás filmando, estás filmando?', 'Ehi! Calma! È mio! Stai filmando, stai filmando?', 'Hé ! Du calme ! C’est à moi ! Tu filmes, tu filmes ?'),
    ytFiscal: X('Fiscal', 'Inspector', 'Inspector', 'Ispettore', 'Inspecteur'),
    // 10. o motoboy
    moTit: X('Acidente na avenida', 'Accident on the avenue', 'Accidente en la avenida', 'Incidente sul viale', 'Accident sur l’avenue'),
    moTxt: X('Um motoboy derrapou e caiu. Está sentado no meio-fio, segurando o braço. Os carros passam sem parar.', 'A delivery rider skidded and fell. He’s sitting on the curb, holding his arm. Cars drive past without stopping.', 'Un repartidor derrapó y se cayó. Está sentado en el cordón, agarrándose el brazo. Los autos pasan sin parar.', 'Un rider è scivolato ed è caduto. È seduto sul marciapiede, tenendosi il braccio. Le auto passano senza fermarsi.', 'Un livreur a dérapé et il est tombé. Il est assis sur le trottoir, il se tient le bras. Les voitures passent sans s’arrêter.'),
    moAjuda: X('Socorrer e esperar a ambulância', 'Help him and wait for the ambulance', 'Ayudarlo y esperar la ambulancia', 'Soccorrerlo e aspettare l’ambulanza', 'L’aider et attendre l’ambulance'), moLiga: X('Ligar para a emergência e seguir', 'Call emergency services and move on', 'Llamar a emergencias y seguir', 'Chiamare i soccorsi e andare', 'Appeler les secours et continuer'),
    moSegue: X('Passar direto', 'Walk right past', 'Pasar de largo', 'Tirare dritto', 'Passer à côté'),
    moF1: X('Fica parado, não mexe esse braço. Já chamei a ambulância.', 'Stay still, don’t move that arm. I’ve called the ambulance.', 'Quedate quieto, no muevas ese brazo. Ya llamé a la ambulancia.', 'Stai fermo, non muovere quel braccio. Ho già chiamato l’ambulanza.', 'Bouge pas, ne bouge pas ce bras. J’ai appelé l’ambulance.'),
    moN1: X('Cara... a entrega... o cliente vai me dar nota baixa...', 'Man... the delivery... the customer’s going to rate me low...', 'Che... el pedido... el cliente me va a poner mala nota...', 'Amico... la consegna... il cliente mi darà un voto basso...', 'Mec... la livraison... le client va me mettre une mauvaise note...'),
    moF2: X('Esquece a entrega. Eu ligo para o restaurante e explico.', 'Forget the delivery. I’ll call the restaurant and explain.', 'Olvidate del pedido. Yo llamo al restaurante y explico.', 'Lascia perdere la consegna. Chiamo io il ristorante e spiego.', 'Oublie la livraison. J’appelle le restaurant et j’explique.'),
    moN2: X('Você é... sério? Valeu, de verdade. Vou contar isso pra todo mundo.', 'You’re... seriously? Thanks, really. I’m telling everyone about this.', '¿Vos sos...? ¿En serio? Gracias, de verdad. Se lo voy a contar a todos.', 'Ma tu sei... sul serio? Grazie davvero. Lo racconterò a tutti.', 'T’es... sérieux ? Merci, vraiment. Je vais raconter ça à tout le monde.|T’es... sérieuse ? Merci, vraiment. Je vais raconter ça à tout le monde.'),
    moF3: X('Emergência? Tem um motoboy caído na avenida, consciente, com o braço machucado.', 'Emergency? There’s a delivery rider down on the avenue, conscious, with an injured arm.', '¿Emergencias? Hay un repartidor caído en la avenida, consciente, con el brazo lastimado.', 'Soccorso? C’è un rider a terra sul viale, cosciente, con un braccio ferito.', 'Les secours ? Il y a un livreur à terre sur l’avenue, conscient, avec le bras blessé.'),
    moN3: X('Ai... alguém... ninguém para...', 'Ow... somebody... nobody stops...', 'Ay... alguien... nadie para...', 'Ahi... qualcuno... nessuno si ferma...', 'Aïe... quelqu’un... personne s’arrête...'),
    moFim: X('A ambulância chegou em quinze minutos. O braço não quebrou.', 'The ambulance arrived in fifteen minutes. The arm wasn’t broken.', 'La ambulancia llegó en quince minutos. El brazo no estaba roto.', 'L’ambulanza è arrivata in quindici minuti. Il braccio non era rotto.', 'L’ambulance est arrivée en quinze minutes. Le bras n’était pas cassé.'),
    // os nomes das falas
    nMorador: X('Morador de rua', 'Homeless man', 'Hombre en situación de calle', 'Senzatetto', 'Sans-abri'), nMotorista: X('Motorista', 'Driver', 'Conductor', 'Automobilista', 'Conducteur'),
    nMae: X('Mãe', 'Mom', 'Mamá', 'Mamma', 'Maman'), nGoleiro: X('Goleiro', 'Keeper', 'Arquero', 'Portiere', 'Gardien'), nMenino: X('Menino', 'Kid', 'Pibe', 'Ragazzino', 'Gamin'),
    nRival: X('Torcedor do {0}', '{0} fan', 'Hincha de {0}', 'Tifoso del {0}', 'Supporter de {0}'), nSenhora: X('Dona Cida', 'Mrs. Cida', 'Doña Cida', 'Signora Cida', 'Madame Cida'),
    nMusico: X('Músico', 'Musician', 'Músico', 'Musicista', 'Musicien'), nYoutuber: X('Youtuber', 'Youtuber', 'Youtuber', 'Youtuber', 'Youtubeur'), nMotoboy: X('Motoboy', 'Delivery rider', 'Repartidor', 'Rider', 'Livreur'),
    nAmigo: X('Amigo dele', 'His friend', 'Su amigo', 'Il suo amico', 'Son pote'),
    // a casa
    carinho: X('Carinho em {0}', 'Pet {0}', 'Mimos a {0}', 'Coccole a {0}', 'Câlins à {0}'), jaCarinho: X('{0} já ganhou carinho hoje. Amanhã tem mais.', '{0} already got cuddles today. More tomorrow.', '{0} ya recibió mimos hoy. Mañana hay más.', '{0} ha già avuto le coccole oggi. Domani ancora.', '{0} a déjà eu ses câlins aujourd’hui. Demain, il y en aura encore.'),
  };
  // os 5 cachorros e os 5 gatos: bichos.js (RACAS)
  const MAES = ['Sandra', 'Rose', 'Patrícia', 'Cláudia', 'Márcia', 'Luciana'], FAS = ['Davi', 'Arthur', 'Miguel', 'Enzo', 'Gael', 'Benício', 'Théo', 'Heitor'];

  // ================================================================ O QUE CADA EVENTO PEDE
  //   onde: 'rua' (na viagem entre pontos), 'estadio' (a caminho do jogo), 'mapa' (a mensagem com ele parado no mapa)
  const EV = [
    { id: 'adocao', onde: ['rua'], intervalo: 25 },   // (8.6.0) pode acontecer de novo enquanto houver vaga (3 na cidade grande)
    { id: 'esmola', onde: ['rua'] },
    { id: 'carona', onde: ['rua', 'estadio'], carro: true },
    { id: 'hospital', onde: ['mapa'], intervalo: 45 },
    { id: 'criancas', onde: ['rua', 'estadio'] },
    { id: 'rival', onde: ['estadio'] },
    { id: 'idosa', onde: ['rua'] },
    { id: 'musico', onde: ['rua'] },
    { id: 'youtuber', onde: ['rua'] },
    { id: 'motoboy', onde: ['rua'] },
  ];

  function criar(C) {
    const { api, M, T, t, dd, mt, avisoCard, gravar, pagar, passar, SB } = C;
    const S = () => api.S();
    // (8.4.2) o cartão da escolha: antes dele, quem está junto comenta o que está vendo
    const card = async (o) => { if (X0 && X0.par && !X0.parFalou && o.ops && o.ops.length > 2) { X0.parFalou = true; await parFala(0); } return C.card(o); };
    const st = () => { const m = mt(); const e = (m.evRua = m.evRua || { ult: -99, vistos: {}, mapaDia: -1, n: 0 }); e.vistos = e.vistos || {}; return e; };
    const info = () => { try { return SB() ? SB().info() : null; } catch (e) { return null; } };
    const nomeJ = () => { try { return PERSONAGEM.nome || ''; } catch (e) { return ''; } };
    // (8.2.4, pedido do Herick: "quando a gente adote um animal, a gente possa escrever o nome dele") O cartão do nome: uma caixa de texto e o
    //   Pronto do lado, tudo no alto da tela (o teclado do celular cobre a parte de baixo). Devolve o nome escrito, ou '' em "Voltar" (ou Esc).
    //   Ficam letras (com acento), números, espaço, apóstrofo, ponto e hífen; a letra de 16 px não deixa o iPhone dar zoom.
    function pedirNome(atual) {
      return new Promise((ok) => {
        const el = document.createElement('div'); el.id = 'mtCard';
        el.innerHTML = '<div class="cx" style="margin:0 auto"><h3></h3><div style="display:flex;gap:8px"><input type="text" maxlength="16" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="done" style="flex:1 1 auto;min-width:0;min-height:44px;font:700 16px/1.2 var(--font-body,sans-serif);padding:6px 10px;background:#0c1420;color:#f4f4ec;border:2px solid #3c5a7c;box-sizing:border-box;touch-action:manipulation;-webkit-user-select:text;user-select:text"><button type="button" class="pri" style="flex:none"><span></span></button></div><div class="ops"><button type="button"><span></span></button></div></div>';
        const inp = el.querySelector('input'), bs = el.querySelectorAll('button');
        el.querySelector('h3').textContent = T(TX.adNomeQ); inp.placeholder = T(TX.adEscreva); inp.setAttribute('aria-label', T(TX.adEscreva)); inp.value = atual || '';
        bs[0].firstChild.textContent = T(TX.adNomeOk); bs[1].firstChild.textContent = T(TX.adVoltar);
        const limpo = () => { const v = (inp.value || '').replace(/[^\p{L}\p{M}\p{Nd} .'’\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16); bs[0].disabled = !/[\p{L}\p{Nd}]/u.test(v); return bs[0].disabled ? '' : v.charAt(0).toUpperCase() + v.slice(1); };
        const fim = (v) => { document.removeEventListener('keydown', tec, true); try { inp.blur(); } catch (e) { /* nada */ } el.remove(); ok(v); };
        const tec = (e) => { e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Escape') { e.preventDefault(); fim(''); } else if (e.key === 'Enter') { e.preventDefault(); if (document.activeElement === bs[1]) { fim(''); return; } const v = limpo(); if (v) fim(v); } };   // as teclas ficam na caixa: não andam nem abrem menu
        inp.oninput = limpo; bs[0].onclick = () => { const v = limpo(); if (v) fim(v); }; bs[1].onclick = () => fim('');
        document.addEventListener('keydown', tec, true); limpo();
        (document.getElementById('raizJogo') || document.body).appendChild(el); setTimeout(() => { try { inp.focus(); } catch (e) { /* nada */ } }, 60);
      });
    }
    const sinal = (x) => (x > 0 ? '+' : x < 0 ? '\u2212' : '') + String(Math.abs(Math.round(x * 10) / 10)).replace('.', ',');
    let BI = null; const bichos = async () => BI || (BI = await Fases.carregar('bichos').catch(() => null));
    let TR = null; const treino = async () => TR || (TR = await Fases.carregar('treino').then((m) => (m && m._ct) || null, () => null));

    // ---------------------------------------------------------------- QUANDO ACONTECE
    function podeHoje(I) {
      if (!I || !I.contratado || !mt().ativa) return false;
      const d = dd(), e = st(); if (d.hora < 7 || d.hora > 22) return false;
      if ((d.dia | 0) - (e.ult | 0) < 2) return false;
      if (M.les && M.les.ativa && M.les.ativa()) return false;               // lesionado: o mapa é do departamento médico
      return true;
    }
    function elegiveis(onde, I) {
      const e = st(), d = dd(), V = C.meuVeic ? C.meuVeic() : null;
      return EV.filter((x) => x.onde.includes(onde) && (!x.unico || !e.vistos[x.id]) && (e.vistos[x.id] == null || (d.dia | 0) - e.vistos[x.id] >= (x.intervalo || 12))
        && (!x.carro || (V && V.tipo === 'carro' && !(C.parJunto && C.parJunto())))
        && !(x.id === 'adocao' && ((dd().bichos || []).length + (mt().bicho ? 1 : 0)) >= 3) && (!x.mdo || !!(SB() && SB().mdoAtivo && SB().mdoAtivo())) && (x.gk ? souGoleiro() : !(x.id === 'criancas' && souGoleiro())));   // (8.14.0) gk: só quem joga no gol (e a molecada chama de outro jeito)   // (8.6.0) até 3 na cidade grande (o da cidadezinha conta) · (8.5.2) mdo: só enquanto ele é o melhor do mundo
    }
    // na viagem (tocarPonto): k = o ponto de destino. Devolve true quando um evento rodou (a cena já foi desmontada)
    async function noCaminho(k) {
      const I = info(); if (!podeHoje(I) && !M.forcaEv) return false;
      const onde = k === 'estadio' ? 'estadio' : 'rua', d = dd();
      if (onde === 'estadio') { const Jg = I && I.jogo; if (!Jg || Jg.dia !== d.dia || Jg.h - d.hora < 1.35) return false; }   // a caminho do jogo: só com folga
      let L = elegiveis(onde, I);
      if (typeof M.forcaEv === 'string') L = EV.filter((x) => x.id === M.forcaEv && x.onde.includes(onde)); else if (!M.forcaEv && Math.random() >= 0.22) return false;
      if (!L.length) return false;
      const ev = pick(L); M.forcaEv = null;
      return rodar(ev, { onde, k, I });
    }
    // no mapa parado (eventosDoMapa): a mensagem do hospital. Uma conta por dia
    async function mapa(I) {
      const d = dd(), e = st();
      if (M.forcaEv === 'hospital') { M.forcaEv = null; return rodar(EV.find((x) => x.id === 'hospital'), { onde: 'mapa', I }); }
      if (e.mapaDia === (d.dia | 0) || !podeHoje(I) || d.hora < 9 || d.hora > 19) return false;
      const Jg = I.jogo; if (Jg && (Jg.dia === d.dia || Jg.dia === d.dia + 1)) return false;   // dia de jogo e véspera: não
      e.mapaDia = d.dia | 0; gravar();
      if (Math.random() >= 0.08) return false;
      const L = elegiveis('mapa', I); if (!L.length) return false;
      return rodar(L[0], { onde: 'mapa', I });
    }
    async function rodar(ev, o) {
      if (M.evAgora) return false;                                         // (8.4.2) um evento de cada vez
      const e = st(), d = dd(); e.ult = d.dia | 0; e.vistos[ev.id] = d.dia | 0; e.n = (e.n | 0) + 1; gravar();
      const fn = CENAS[ev.id]; if (!fn) return false;
      M.evAgora = ev.id; let ret = null; parUlt = null;
      try { ret = await fn(o); } catch (er) { console.warn('[Eventos] ' + ev.id + ':', er); try { await sair(); } catch (e2) { /* nada */ } try { await api.preto(false, 200); } catch (e3) { /* nada */ } }
      finally { M.evAgora = null; }
      return ret === 'mapa' ? 'mapa' : true;                               // (8.4.2) 'mapa': saiu ferido, a viagem acaba aqui (metropole.js)
    }

    // ---------------------------------------------------------------- OS EFEITOS (e o cartão do resultado)
    //   o = { pop, esp: [[eixo, d]], fakes (pagar), horas, redes: { s, tom, p (a chance de alguém ter filmado), x, adv }, sit: { id, x } (só se alguém filmou), txt (o que aconteceu) }
    async function efeito(id, o) {
      const sb = SB(), F = sb && sb.fama ? sb.fama : null; let seg0 = 0; try { seg0 = F ? F.seg() : 0; } catch (e) { seg0 = 0; }
      for (const [eixo, dl] of o.esp || []) { try { Espectros.mover(eixo, dl, 'rua: ' + id); } catch (e) { /* sem os espectros */ } }
      let x = 0; if (o.pop && F) { try { x = F.evento(o.pop, 'rua: ' + id); } catch (e) { x = 0; } }
      if (o.horas) passar(o.horas);
      const pj = o.par !== undefined ? o.par : parUlt, vc = o.cor != null ? o.cor : o.redes ? (o.redes.tom > 0 ? 2 : -2) : (o.pop || 0) > 0 ? 1 : 0; let corTxt = '';   // (8.4.2) os corações de quem viu tudo
      if (pj && vc && E2) { try { corTxt = '\n' + t(vc > 0 ? E2.tx.corMais : E2.tx.corMenos, pj.nome, Math.abs(vc)); if (pj.criar) corTxt = ''; } catch (e) { corTxt = ''; } }
      let filmou = false;
      if (o.redes && sb && sb.redes && Math.random() < (o.redes.p == null ? 1 : o.redes.p)) { filmou = true; try { sb.redes({ g: 'ev', s: o.redes.s || id, tom: o.redes.tom, extra: o.redes.x || '', adv: o.redes.adv || '', grande: Math.abs(o.pop || 0) >= 1.5 }); } catch (e) { /* nada */ } }
      if (filmou && o.popSeFilmou && F) { try { x += F.evento(o.popSeFilmou, 'rua: ' + id); } catch (e) { /* nada */ } }   // (8.4.2) ficou com a carteira e alguém viu
      if (o.sit && sb && sb.evSit && (filmou || o.sitSempre)) { try { api.mariposa('pergunta'); } catch (e) { /* sem o aviso */ } try { sb.evSit(o.sit.id, o.sit.x || ''); } catch (e) { /* nada */ } }
      gravar();
      let seg1 = seg0; try { seg1 = F ? F.seg() : 0; } catch (e) { seg1 = seg0; }
      const ds = seg1 - seg0, dsTxt = (ds >= 0 ? '+' : '\u2212') + (F ? F.segTxt(Math.abs(ds)) : Math.abs(ds));
      const linha = x > 0 ? t(TX.rSobe, sinal(x).replace('+', ''), F ? F.segTxt() : '', dsTxt) : x < 0 ? t(TX.rCai, sinal(x), F ? F.segTxt() : '', dsTxt) : T(TX.rIgual);
      await card({ tit: o.tit || '', txt: (o.txt ? o.txt + '\n\n' : '') + linha + (filmou ? '\n' + T(TX.filmou) : '') + corTxt });
      if (corTxt) { try { api.Amizade.somar(pj.id, vc); gravar(); } catch (e) { /* nada */ } }   // (depois do cartão: o aviso dos corações não fica por cima do texto)
      return { x, filmou };
    }

    // ================================================================ A RUA (o cenário do cenasMetro.js) E AS FERRAMENTAS DA CENA
    let X0 = null;
    // (8.4.2, pedido do Herick: "eles sempre usam o mesmo cenário") o lugar de cada evento (cenariosRua.js). Com mais de um, nunca o mesmo da última vez
    const LUGARES = { adocao: ['bairro', 'praca'], esmola: ['viaduto'], carona: ['estrada'], criancas: ['bairro'], rival: ['arena'], idosa: ['feira'], musico: ['orla', 'praca'], youtuber: ['calcadao', 'orla'], motoboy: ['avenida'],
      assalto: ['beco'], carteira: ['avenida'], perdida: ['praca', 'feira'], aliciador: ['orla', 'calcadao'], paparazzo: ['calcadao', 'orla'], gato: ['bairro'] };
    function lugarDe(id) { const L = LUGARES[id]; if (!L) return null; const e = st(); e.lug = e.lug || {}; const P = L.filter((x) => x !== e.lug[id]), n = M.forcaLugar || pick(P.length ? P : L); e.lug[id] = n; return n; }
    let KITe = null, CR = null, E2 = null, E3 = null, E4 = null, parUlt = null;   // E3: (8.5.2) os eventos do melhor do mundo (mdoReacoes.js)
    async function entrar(tipo, op) {
      const s = S(), J = s.jog, d = dd(), noite = d.hora >= 18.5 || d.hora < 5.6;
      await api.preto(true, 350); try { if (C.fechar) await C.fechar(); } catch (e) { /* o mapa já estava fechado */ }
      let L;
      if (tipo === 'quarto') L = quartoHospital(noite);
      else if (M.evAgora && LUGARES[M.evAgora] && (CR || (CR = await Fases.carregar('cenariosRua').then((m) => m && m.criar ? m.criar({ api, M, T, C }) : null, () => null)))) { const n = lugarDe(M.evAgora), I = info(); L = CR.montar(n, { noite, uni: I && I.time && I.time.uni, sem: 4000 + (dd().dia | 0) * 37 }); L.nome = n; }
      if (!L) { if (!M.cenas || !M.cenas._montarRua) throw new Error('cenasMetro.js não carregado'); L = M.cenas._montarRua({ tipo: 'predio', noite }); }
      const R = { nome: 'eventosRua', grupo: L.grupo, col: L.col, pisos: [], entrada: { x: 0, z: -1, yaw: SUL }, cam: { dist: 6, pitch: 0.4, yaw: 0 }, fundo: L.fundo, lim: L.lim || { x0: -12, x1: 12, z0: -2.9, z1: 9 }, semRelogio: true, semSaida: true, alvos: () => {}, luz: L.luz, ceuVivo: tipo !== 'quarto' };
      api.entrarLugarExtra(R);
      const antes = { modo: s.modo, vis: J.m.raiz.visible, meus: s.meus.has(J.m) };
      s.meus.add(J.m); J.m.raiz.visible = true; J.rota = null; J.sentado = false; J.gesto = null; J.poseFn = null; J.y = 0; s.modo = 'cena';
      try { api.esconderHud(true); } catch (e) { /* nada */ }
      try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      s.falantesExtra = s.falantesExtra || {};
      J.andando = false; J.correndo = false; X0 = { s, J, L, R, antes, atores: [], objs: [], tk: [], cam: null, falas: [], noite, chuva: null, par: null, guardados: [] };
      for (const f of L.tk || []) X0.tk.push(f);
      if (L.gente) for (const g of L.gente) { try { gente(g); } catch (e) { console.warn('[Eventos] gente do lugar:', e); } }
      if (tipo !== 'quarto' && !(op && op.semPar)) { try { entrarPar(); } catch (e) { console.warn('[Eventos] quem está junto:', e); } }
      s.camCena = (dt) => { if (X0 && X0.L.ver) { const o = X0.cam; X0.L.ver(typeof o === 'function' ? null : o); } for (const f of X0 ? X0.tk.slice() : []) { try { f(dt); } catch (e) { /* um passo com erro não para a cena */ } } const c = X0 && X0.cam; return typeof c === 'function' ? c(dt) : c; };
      if (tipo !== 'quarto') {                                             // a chuva que está caindo na cidade cai na rua (e o som acompanha)
        try { const TC = window.TempoCidade, kc = TC ? TC.chuva() : 0; if (TC && kc > 0.05) { X0.chuva = TC.criarChuva({ x0: -16, x1: 16, y0: 0, y1: 9.5, z0: -3, z1: 9, k: kc, n: 900 }); L.grupo.add(X0.chuva); TC.cena({ k: kc, som: kc }); } } catch (e) { /* sem o tempo */ }
      } else { try { if (window.TempoCidade) window.TempoCidade.cena({ k: 0, som: 0.15 }); } catch (e) { /* nada */ } }
      return X0;
    }
    // (8.4.2) quem vive no lugar: o feirante, quem toma café, quem passeia no fundo (anda: as pontas do vai e vem)
    function gente(g) {
      const A = pessoa({ x: g.x, z: g.z, yaw: g.yaw, fem: !!g.fem, idoso: !!g.idoso, cores: g.cores, barba: g.barba, roupa: g.roupa, sem: g.sem || 12000 + Math.floor(Math.random() * 5000) }); if (g.y) A.y = g.y;
      if (g.sentado) { A.sentado = true; A.assento = g.sentado; }
      if (g.anda) { let i = 1; X0.tk.push(() => { if (!A.rota || !A.rota.length) { const p = g.anda[i]; i = (i + 1) % g.anda.length; A.rota = [{ x: p[0], z: p[1] }]; A.vel = g.v || 1; } if (X0 && X0.L.tapa && A.z > 0.9) some(A, X0.L.tapa(A)); }); }
      return A;
    }
    // ================================================================ QUEM ESTÁ JUNTO (8.4.2, pedido do Herick: "se eu tiver com a Lúcia, também coloque a reatividade")
    //   Vem atrás dele, pelo mesmo caminho (as pegadas dele: não atravessa ninguém), para quando ele para e olha para o que ele olha.
    function entrarPar() {
      const p = C.parJunto && C.parJunto(); if (!p || !C.criarPar) return;
      const A = C.criarPar(p); A.tipo = 'cena'; A.y = 0; A.vel = 1.2; A.sentado = false; X0.atores.push(A); X0.par = A; X0.parDe = p; parUlt = p; falante('evPar', A, p.nome, ['joao', 'cadu', 'indigo', 'breno'].includes(p.id) ? 3 : 0);
      const J = X0.J, eu = X0, pe = [], vao = M.evAgora === 'adocao' ? 2.3 : 1.05; let ini = false; eu.segue = true;   // (na adoção o bicho vem no meio dos dois)
      eu.tk.push((dt) => {
        
        if (!ini) { ini = true; A.x = J.x - Math.cos(J.yaw) * vao; A.z = J.z + Math.sin(J.yaw) * vao; A.yaw = A.yawAlvo = J.yaw; pe.push([J.x, J.z]); }
        const u = pe[pe.length - 1]; if (!u || Math.hypot(J.x - u[0], J.z - u[1]) > 0.1) pe.push([J.x, J.z]); if (pe.length > 300) pe.shift();
        if (!eu.segue) return;
        let d = 0; for (let i = pe.length - 1; i > 0; i--) d += Math.hypot(pe[i][0] - pe[i - 1][0], pe[i][1] - pe[i - 1][1]);
        while (pe.length > 1 && d > vao - 0.05) { d -= Math.hypot(pe[1][0] - pe[0][0], pe[1][1] - pe[0][1]); pe.shift(); }
        const q = pe[0], f = q ? Math.hypot(q[0] - A.x, q[1] - A.z) : 0, dj = Math.hypot(J.x - A.x, J.z - A.z);
        if (q && f > 0.08 && dj > vao - 0.25) { A.rota = [{ x: q[0], z: q[1] }]; A.vel = Math.min(4.6, Math.max(1.0, 1.1 + (dj - vao + 0.05) * 1.8)); } else if (A.rota) { A.rota = null; A.andando = false; } if (!A.rota) A.yawAlvo = J.yaw; void dt; });
    }
    // quando: 0 = antes da escolha; 'grito'; 'fim' com tom 1 (gostou) ou -1 (não gostou): os dois de frente um para o outro, em primeiro plano
    async function parFala(quando, tom) {
      if (!X0 || !X0.par || !E2) return; const { par: A, parDe: p, J } = X0, fim = quando === 'fim', tx = (E4 && E4.falaDoPar(M.evAgora, p.id, fim ? tom : quando)) || (E3 && E3.falaDoPar(M.evAgora, p.id, fim ? tom : quando)) || E2.falaDoPar(M.evAgora, p.id, fim ? tom : quando); if (!tx) return;
      if (fim) { X0.segue = false; A.rota = null; A.andando = false; J.rota = null; J.andando = false; pose(J, null); J.gesto = null; J.m.raiz.visible = true; const dx = A.x - J.x, dz = A.z - J.z, l = Math.hypot(dx, dz) || 1, k = 0.95; A.x = J.x + dx / l * k; A.z = J.z + dz / l * k; olhar(A, J); olhar(J, A); cam(camDois(J, A, 1.7, 1.58)); for (const B of X0.atores) if (B !== A && Math.hypot(B.x - J.x, B.z - J.z) < 2.8) some(B, true); await esperar(250); }   // (o primeiro plano é só dos dois: quem estava colado neles sai do quadro)
      await fala('evPar', tx); esconderFala();
      if (fim) { if (tom > 0) { try { api.coracoes((J.x + A.x) / 2, 1.95, (J.z + A.z) / 2); } catch (e) { /* nada */ } await esperar(500); } }
    }
    // some com um boneco da cena (e com a sombra dele) ou traz de volta
    function some(A, sim) { const s = S(), eu = A === s.jog; if (!!(eu ? A.fora_ : A.oculto) === !!sim) return; if (eu) A.fora_ = !!sim; else A.oculto = !!sim; if (sim) s.meus.delete(A.m); else s.meus.add(A.m); A.m.raiz.visible = !sim; if (A.blob) A.blob.visible = !sim; }
    async function sair() {
      const x = X0; if (!x) return; X0 = null;
      const { s, J, antes } = x;
      esconderFala();
      for (const k of x.falas) { try { delete s.falantesExtra[k]; } catch (e) { /* nada */ } }
      for (const A of x.atores) { try { A.poseFn = null; A.gesto = null; api.descartarPessoa(A); } catch (e) { /* já saiu */ } }
      for (const o of x.guardados) { try { if (o.parent) o.parent.remove(o); if (o.geometry) o.geometry.dispose(); } catch (e) { /* nada */ } }
      for (const o of x.objs) { try { if (o.parent) o.parent.remove(o); if (o.geometry) o.geometry.dispose(); if (o.userData && o.userData.meu) o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material) q.material.dispose(); }); } catch (e) { /* nada */ } }
      if (x.chuva) { try { if (x.chuva.parent) x.chuva.parent.remove(x.chuva); x.chuva.geometry.dispose(); x.chuva.material.dispose(); } catch (e) { /* nada */ } }
      try { if (window.TempoCidade) window.TempoCidade.cena(null); } catch (e) { /* nada */ }
      J.poseFn = null; J.gesto = null; J.y = 0; J.sentado = false; J.fora_ = false; if (J.blob) J.blob.visible = true; J.m.raiz.visible = true; s.camCena = null;
      await api.preto(true, 10); J.rota = null; J.andando = false; J.correndo = false;   // (8.4.2, defeito do Herick) a caminhada da cena acaba com ela (antes o boneco seguia andando parado na cidadezinha)
      await api.sairDoLugar(true);
      try { api.esconderHud(false); } catch (e) { /* nada */ }
      s.modo = antes.modo === 'cena' ? 'cena' : antes.modo; if (!antes.meus) s.meus.delete(J.m); else s.meus.add(J.m); J.m.raiz.visible = antes.vis;
    }
    const esconderFala = () => { try { (api.Dialogo || (typeof Dialogo !== 'undefined' ? Dialogo : null)).esconder(); } catch (e) { /* nada */ } };
    const esperar = (ms) => api.esperar(ms);
    const cam = (o, corta) => { if (!X0) return; X0.cam = o; const s = S(); if (s.cam && corta !== false) s.cam.snap = true; };
    // a câmera de conversa: do lado da rua, os dois de perfil e separados no quadro, acima da caixa de fala
    function camFachada(A, B) { const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2; return { px: mx + 0.3, py: 1.7, pz: Math.max(-2.75, mz - 3.2), tx: mx, ty: 1.25, tz: mz + 0.4 }; }   // de costas para a fachada, olhando a rua
    function camDois(A, B, d, h, lado) { const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || 1; let nx = -dz / L, nz = dx / L; if (nz < 0) { nx = -nx; nz = -nz; } const k = (d || 2.9) + 0.6; return { px: mx + nx * k + (lado || 0), py: (h || 1.62) + 0.05, pz: mz + nz * k, tx: mx, ty: 1.3, tz: mz }; }   // (os dois da cintura para cima, acima da caixa de fala)
    const olhar = (A, B) => { A.yawAlvo = yawPara(B.x - A.x, B.z - A.z); };
    const andar = (A, pts, v) => api.andar(A, pts, v || 1.2).catch(() => {});
    async function fala(id, txt) { if (!txt) return; await api.fala(id, txt); }
    function falante(id, A, nome, voz) { const s = S(); s.falantesExtra[id] = { A, nome, voz: voz == null ? 3 : voz }; if (X0) X0.falas.push(id); }
    // um boneco da cena (adulto, idoso ou criança). cores: [camisa, calça, detalhe, meia]
    function pessoa(o) {
      const sem = o.sem || (1000 + Math.floor(Math.random() * 9000)), ap = (api.apFixa ? api.apFixa(sem, o.fem ? 'F' : 'M') : api.gerarAparencia(sem, o.fem ? 'F' : 'M'));
      if (o.ap) Object.assign(ap, o.ap); if (o.idoso) ap.cabelo = '#d8d8d4'; if (o.barba != null) ap.barba = o.barba;
      if (o.crianca) ap.barba = 0;                                         // (8.1.1, pedido do Herick) criança nunca tem barba (o fã do hospital saía barbudo)
      const cores = o.cores || [pick(['#2a64b8', '#c8352b', '#3a7a5a', '#e8742a', '#7a4ab0', '#5a5e66']), '#2a2a2e', '#f2f2ee', '#f2f2ee'];
      const A = api.criarNPCFixo(ap, !!o.fem, o.roupa == null ? sem % 20 : o.roupa, cores, o.crianca ? { cabecao: 1.5, escala: 0.68 } : null);
      A.tipo = 'cena'; A.x = o.x; A.z = o.z; A.y = 0; A.yaw = A.yawAlvo = o.yaw == null ? SUL : o.yaw; A.andando = false; A.vel = o.vel || 1.2;
      if (X0) X0.atores.push(A); if (o.id) falante(o.id, A, o.nome || '', o.voz == null ? (o.fem ? 0 : 3) : o.voz);
      return A;
    }
    // objetos: uma malha por chamada (as caixas do Geo), guardada para sair
    function objeto(fn, pai) { const G = new api.Geo(); fn((w, h, d, c, x, y, z) => G.box(w, h, d, c, x, y, z), G); G.gt = 0; const m = G.malha(api.MAT); (pai || X0.L.grupo).add(m); X0.objs.push(m); return m; }
    function naMao(A, fn, lado, y) {                                       // um objeto preso no antebraço (saindo da mão, nunca dentro do corpo)
      const b = lado === 'E' ? A.m.bracoE : A.m.bracoD; if (typeof usarCotovelo === 'function') { try { usarCotovelo(b, 0.001, 0.001); } catch (e) { /* nada */ } }
      const m = objeto(fn, b.cotovelo || b); m.position.set(0.05, b.cotovelo ? (y == null ? -0.4 : y) : (y == null ? -0.4 : y) - 0.28, 0); return m;
    }
    const tirar = (m) => { if (m && m.parent) m.parent.remove(m); };
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, c); };
    const soltaBracos = (A) => { try { for (const b of [A.m.bracoE, A.m.bracoD]) { b.rotation.set(0, 0, 0); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, 0); } } catch (e) { /* nada */ } };
    const pose = (A, fn) => { A.poseFn = fn || null; if (!fn) soltaBracos(A); };
    const agachar = (A, on) => { A.sentado = !!on; A.assento = on ? 0.3 : 0.52; A.andando = false; };
    // as poses da cena (o braço direito com rotation.x positivo vai para DENTRO; o esquerdo, o contrário)
    const P_ = {
      estende: (A, m) => { braco(m.bracoD, 1.25, 0.12, 0.35); },                                    // o braço direito estendido na altura do peito (entregar)
      recebe: (A, m) => { braco(m.bracoD, 1.15, 0.1, 0.45); },
      comemora: (A, m) => { A.tP = (A.tP || 0) + 0.016; const k = Math.sin(A.tP * 9) * 0.2; braco(m.bracoE, 2.85 + k, 0.45, 0); braco(m.bracoD, 2.85 - k, -0.45, 0); },
      bravo: (A, m) => { A.tP = (A.tP || 0) + 0.016; const k = Math.sin(A.tP * 7) * 0.18; braco(m.bracoD, 1.5 + k, -0.25, 0.9); braco(m.bracoE, 0.5, 0.3, 0.6); },   // apontando e gesticulando
      ombros: (A, m) => { braco(m.bracoE, 0.75, 0.55, 1.2); braco(m.bracoD, 0.75, -0.55, 1.2); },                                  // os ombros para cima, as palmas para fora
      bracoDoi: (A, m) => { braco(m.bracoE, 0.45, -0.55, 1.45); braco(m.bracoD, 0.2, 0.1, 0.15); },                             // a mão esquerda segurando o braço direito
      violao: (A, m) => { A.tP = (A.tP || 0) + 0.016; const k = Math.sin(A.tP * 12) * 0.12; braco(m.bracoD, 0.75 + k, 0.55, 1.0); braco(m.bracoE, 1.0, -0.65, 1.55); },   // a direita no bojo, a esquerda no braço do violão
      canta: (A, m) => { A.tP = (A.tP || 0) + 0.016; const k = Math.sin(A.tP * 4); braco(m.bracoD, 2.5 + k * 0.25, -0.35, 0.3); braco(m.bracoE, 0.3, 0.15, 0.2); A.m.corpo.rotation.z = k * 0.05; },
      celOrelha: (A, m) => { braco(m.bracoD, 2.35, 0.95, 2.35); },                                   // o celular na orelha
      celFrente: (A, m) => { braco(m.bracoD, 1.35, -0.05, 0.5); },
      prancheta: (A, m) => { braco(m.bracoE, 1.0, 0.25, 1.3); },
      filma: (A, m) => { braco(m.bracoD, 1.9, -0.1, 0.4); braco(m.bracoE, 1.85, 0.35, 0.9); },     // as duas mãos no celular, na altura dos olhos
      sacolas: (A, m) => { braco(m.bracoE, 0.12, -0.05, 0); braco(m.bracoD, 0.12, 0.05, 0); },
      assina: (A, m) => { A.tP = (A.tP || 0) + 0.016; const k = Math.sin(A.tP * 14) * 0.06; m.bracoD.rotation.set(-0.12 + k, 0, 0.8); if (typeof usarCotovelo === 'function') usarCotovelo(m.bracoD, 0.001, 0.8 + k); },   // a caneta em cima do papel (a mesma do fasMetro.js)
    };
    function flash() { const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:40;background:#fff;opacity:.85;pointer-events:none;transition:opacity .35s'; (document.getElementById('raizJogo') || document.body).appendChild(el); requestAnimationFrame(() => { el.style.opacity = '0'; }); setTimeout(() => el.remove(), 450); }
    // o boneco que anda até o lugar (rota com uma parada no meio, quando precisa contornar)
    async function irAte(A, x, z, v) { await andar(A, [[x, z]], v); A.x = x; A.z = z; }
    async function preto(on, ms) { try { await api.preto(on, ms || 400); } catch (e) { /* nada */ } }
    function bola(x, z) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshLambertMaterial({ color: 0xf4f4ee })); const f = new THREE.Mesh(new THREE.SphereGeometry(0.112, 6, 4, 0, 1.2), new THREE.MeshLambertMaterial({ color: 0x1c1c22 })); m.add(f); m.userData.meu = 1; m.position.set(x, 0.11, z); X0.L.grupo.add(m); X0.objs.push(m); return m; }
    function anima(dur, fn) { return new Promise((ok) => { let tt = 0; const f = (dt) => { tt += dt; const k = Math.min(1, tt / dur); try { fn(k, dt); } catch (e) { /* nada */ } if (k >= 1) { X0 && (X0.tk = X0.tk.filter((q) => q !== f)); ok(); } }; X0.tk.push(f); }); }
    const notaVerde = (g) => { g(0.004, 0.13, 0.07, '#5aa85a', 0, 0, 0); g(0.006, 0.04, 0.03, '#2a6a2a', 0, 0, 0); };

    // ================================================================ AS CENAS
    const CENAS = {};

    // ---------------------------------------------------------------- 1. A ADOÇÃO (uma vez na vida; 5 cães e 5 gatos)
    CENAS.adocao = async () => {
      const B = await bichos(); if (!B) return;
      const raca = pick(B.RACAS), esp = raca.esp, X1 = await entrar('rua'), { J } = X1;
      try {
        const G = B.criarModelo(api.guardar, raca.id); X1.L.grupo.add(G.raiz, G.sombra); X1.objs.push(G.raiz, G.sombra); G.vel = esp === 'cao' ? 1.25 : 1.0;
        J.x = -3.2; J.z = -1.0; J.yaw = J.yawAlvo = LESTE; G.x = -4.4; G.z = -1.2; G.yaw = LESTE; G.estado = 'anda';
        let segue = true; const tkB = (dt) => {                             // o bicho segue 1 m atrás dele e senta quando ele para
          if (segue) { const bx = J.x - Math.cos(J.yaw) * (0.95 + 0.15 * G.esc), bz = J.z + Math.sin(J.yaw) * (0.95 + 0.15 * G.esc) - 0.25, dd2 = Math.hypot(bx - G.x, bz - G.z);
            if (dd2 > 0.25) { G.rota = [{ x: bx, z: bz }]; G.depois = 'senta'; if (G.estado !== 'anda' && G.estado !== 'corre') G.estado = 'anda'; G.vel = Math.max(0.6, Math.min(2.2, dd2 * 1.8)); } else if (!G.rota || !G.rota.length) { G.estado = 'senta'; G.yaw = yawPara(J.x - G.x, J.z - G.z); } }
          B.mover(G, dt); B.pose(G, dt); };
        X1.tk.push(tkB);
        cam(() => ({ px: J.x - 0.6, py: 1.9, pz: 3.6, tx: J.x - 0.7, ty: 0.8, tz: -1.1 }), false);
        await preto(false, 450);
        await andar(J, [[0.4, -1.0]], 1.0);
        segue = false; await esperar(450); G.rota = null; G.estado = 'senta';   // ele para; o bicho senta onde está (sem dar a volta por dentro dele)
        J.yawAlvo = yawPara(G.x - J.x, G.z - J.z); G.yaw = yawPara(J.x - G.x, J.z - G.z); await esperar(500);
        cam({ px: (J.x + G.x) / 2 + 0.3, py: 1.6, pz: 2.2, tx: (J.x + G.x) / 2, ty: 0.35, tz: -1.1 });
        B.Sons.voz(G); await esperar(900);
        const nome = T(raca.nome), qual = T(esp === 'cao' ? B._tx.cao : B._tx.gato);
        let r = -1, nm = '';                                             // (8.2.4, pedido do Herick) o nome é ele quem escreve (sem lista pronta); "Voltar" reabre a escolha
        do { r = await card({ tit: T(TX.adTit), txt: t(TX.adTxt, qual, nome), ops: [{ t: T(TX.adLevar), sub: T(TX.adLevarS), pri: true }, { t: T(TX.adComida), sub: t(TX.custa, 15), off: (dd().fakes | 0) < 15 && !dd().devInfinito }, { t: t(TX.adIgnora) }] }); if (r === 0) nm = await pedirNome(''); } while (r === 0 && !nm);
        if (r === 0) {
          segue = false; G.rota = null;
          const ax = G.x + 0.55 + 0.1 * G.esc, az = G.z + 0.05; await irAte(J, ax, az, 0.8); J.yawAlvo = yawPara(G.x - J.x, G.z - J.z); await esperar(300);
          G.yaw = yawPara(J.x - G.x, J.z - G.z) + Math.PI / 2;           // de lado para ele: os joelhos dele não entram no bicho
          cam({ px: (J.x + G.x) / 2 - 0.3, py: 1.55, pz: G.z + 2.9, tx: (J.x + G.x) / 2, ty: 0.05, tz: G.z });   // de cima e de longe: os dois acima da caixa de fala
          agachar(J, true); await esperar(400); falante('jogE', J, nomeJ(), null); await fala('jog', t(TX.adF1)); esconderFala();
          J.gesto = 'estende'; G.estado = esp === 'cao' ? 'abana' : 'esfrega'; B.Sons.voz(G); try { if (api.coracoes) api.coracoes(G.x, 0.7, G.z); } catch (e) { /* nada */ }
          await esperar(1800); J.gesto = null; await fala('jog', t(TX.adF2, nm)); esconderFala(); agachar(J, false); await esperar(300);
          segue = true; cam(() => ({ px: J.x - 1.2, py: 1.7, pz: 3.2, tx: J.x, ty: 0.8, tz: -1.0 }), false);
          await andar(J, [[5.5, -1.0]], 1.1); await parFala('fim', 1); await preto(true, 450);
          B.adotar(dd(), { raca: raca.id, nome: nm, onde: 'rua' }); gravar();   // (8.6.0) a lista é uma só (bichos.js)
          await sair();
          await efeito('adocao', { tit: T(TX.adTit), txt: t(TX.adR1, nm), pop: 1.5, esp: [['humilde', 3], ['tranquilo', 2]], horas: 0.3, redes: { s: 'adocao', tom: 1, p: 0.65, x: nm }, sit: { id: 'ev_adocao' }, sitSempre: true });
          return;
        }
        if (r === 1 && pagar(15)) {
          segue = false; G.rota = null; G.estado = 'senta';
          const ax = G.x + 0.6, az = G.z + 0.15; await irAte(J, ax, az, 0.8); J.yawAlvo = yawPara(G.x - J.x, G.z - J.z); await esperar(250);
          cam({ px: (J.x + G.x) / 2 - 0.3, py: 1.55, pz: G.z + 2.9, tx: (J.x + G.x) / 2, ty: 0.05, tz: G.z });
          agachar(J, true); await esperar(300);
          const pote = objeto((b) => { b(0.22, 0.05, 0.22, '#d8d4c8', 0, 0, 0); b(0.18, 0.02, 0.18, '#8a5a2b', 0, 0.05, 0); }); pote.position.set(G.x + Math.cos(G.yaw) * 0.32 * G.esc, 0, G.z - Math.sin(G.yaw) * 0.32 * G.esc);
          await fala('jog', t(TX.adF3)); esconderFala(); agachar(J, false); G.yaw = yawPara(pote.position.x - G.x, pote.position.z - G.z); G.estado = 'come';
          await esperar(800); cam(() => ({ px: J.x - 1.0, py: 1.7, pz: 3.0, tx: J.x - 1.2, ty: 0.7, tz: -1.0 }), false);
          await andar(J, [[5.0, -1.1]], 1.15); await parFala('fim', 1); await preto(true, 450); await sair();
          await efeito('adocao', { tit: T(TX.adTit), txt: T(TX.adR2), pop: 0.4, esp: [['humilde', 1]], horas: 0.15 });
          return;
        }
        // seguir sozinho: ele senta e fica olhando
        segue = false; G.rota = null; G.estado = 'senta';
        await fala('jog', t(TX.adF4)); esconderFala();
        cam(() => ({ px: G.x - 0.3, py: 1.1, pz: G.z + 2.2, tx: G.x + 1.5, ty: 0.6, tz: G.z }), false);
        const vai = andar(J, [[6.0, -1.0]], 1.25); const tkO = () => { G.yaw = yawPara(J.x - G.x, J.z - G.z); }; X1.tk.push(tkO);
        await vai; await parFala('fim', -1); await preto(true, 450); await sair();
        await efeito('adocao', { tit: T(TX.adTit), txt: T(TX.adR3), pop: -0.3, esp: [['humilde', -1]], redes: { s: 'adocao', tom: -1, p: 0.3 } });
      } finally { if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 2. A ESMOLA (quanto doar)
    CENAS.esmola = async () => {
      const X1 = await entrar('rua'), { J, L } = X1;
      try {
        // o caixote encostado na fachada, o papelão escrito e o morador sentado nele
        objeto((b) => { b(0.5, 0.32, 0.4, '#8a6a42', 0, 0, 0); b(0.52, 0.03, 0.42, '#6a4a2a', 0, 0.32, 0); }).position.set(-3.75, 0, -2.55);
        const pap = objeto((b) => { b(0.5, 0.36, 0.02, '#c8a874', 0, 0, 0); b(0.38, 0.03, 0.025, '#2a2a2e', 0, 0.24, 0); b(0.3, 0.03, 0.025, '#2a2a2e', 0, 0.16, 0); }); pap.position.set(-4.4, 0, -2.6); pap.rotation.x = -0.18;
        const A = pessoa({ id: 'evMor', nome: T(TX.nMorador), sem: 3100 + Math.floor(Math.random() * 300), x: -3.75, z: -2.45, yaw: SUL, barba: 3, cores: ['#6a6458', '#3a3630', '#8a8478', '#4a4640'] });
        A.sentado = true; A.assento = 0.34;
        J.x = 2.4; J.z = -0.9; J.yaw = J.yawAlvo = OESTE;   // ele vem do leste pela calçada (z -0,9: longe dos pilares da marquise, em -1,65)
        cam({ px: -1.6, py: 2.1, pz: 4.4, tx: -2.4, ty: 0.9, tz: -1.6 });
        await preto(false, 450);
        await andar(J, [[-2.9, -0.9]], 1.1); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); await esperar(400);
        const d = dd(), tem = (v) => (d.fakes | 0) >= v || d.devInfinito;
        // primeiro o que fazer; depois, se for dinheiro, quanto (dois cartões curtos: tudo cabe na tela deitada)
        let r = -1; const r0 = await card({ tit: T(TX.esTit), txt: T(TX.esTxt), ops: [{ t: T(TX.esDinheiro), pri: true, off: !tem(20) }, { t: T(TX.esLanche), sub: t(TX.custa, 35), off: !tem(35) }, { t: T(TX.esSegue) }] });
        if (r0 === 0) { const q = await card({ tit: T(TX.esQuanto), ops: [{ t: t(TX.custa, 20), off: !tem(20) }, { t: t(TX.custa, 100), off: !tem(100) }, { t: t(TX.custa, 500), off: !tem(500) }, { t: T(TX.esSegue) }] }); r = q >= 0 && q <= 2 ? q : 4; }
        else r = r0 === 1 ? 3 : 4;
        const V = [20, 100, 500, 35][r];
        if (r >= 0 && r <= 3 && pagar(V)) {
          if (r === 3) { await preto(true, 350); J.x = -2.4; J.z = -0.85; await esperar(250); await preto(false, 350); }
          await irAte(J, -3.75, -1.45, 0.9); J.yawAlvo = NORTE; await esperar(250);
          const cE = { px: -2.1, py: 1.65, pz: 1.4, tx: -3.7, ty: 1.2, tz: -1.95 }; cam(cE);   // de três quartos, do lado da rua: os dois inteiros
          const nota = r === 3 ? naMao(J, (b) => { b(0.2, 0.24, 0.14, '#b8864a', 0, 0, 0); b(0.21, 0.04, 0.15, '#8a5a2b', 0, 0.12, 0); }, 'D', -0.48) : naMao(J, notaVerde, 'D', -0.38);
          pose(J, P_.estende); await fala('jog', t([TX.esF1, TX.esF2, TX.esF3, TX.esF4][r]));
          A.sentado = false; await esperar(250); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); await esperar(350);
          pose(A, P_.recebe); await esperar(500); tirar(nota); pose(J, null); const nA = r === 3 ? naMao(A, (b) => { b(0.2, 0.24, 0.14, '#b8864a', 0, 0, 0); }, 'D', -0.48) : naMao(A, notaVerde, 'D', -0.38);
          await esperar(300); pose(A, null); tirar(nA);
          J.gesto = 'aperto'; A.gesto = 'aperto'; await fala('evMor', t([TX.esN1, TX.esN2, TX.esN3, TX.esN4][r])); J.gesto = null; A.gesto = null; esconderFala();
          if (r === 2) { try { if (api.coracoes) api.coracoes(A.x, 2.0, A.z); } catch (e) { /* nada */ } await esperar(900); }
          cam({ px: -1.6, py: 2.1, pz: 4.4, tx: -2.6, ty: 0.9, tz: -1.6 }); await andar(J, [[-3.3, -0.9], [-6.2, -1.1]], 1.2); await parFala('fim', 1); await preto(true, 450); await sair();
          const E = [{ pop: 0.3, h: 1, p: 0.2 }, { pop: 0.8, h: 2, p: 0.45 }, { pop: 1.6, h: 4, p: 0.9 }, { pop: 0.6, h: 2, p: 0.4 }][r];
          await efeito('esmola', { tit: T(TX.esTit), pop: E.pop, esp: [['humilde', E.h]], horas: r === 3 ? 0.35 : 0.15, redes: { s: 'esmola', tom: 1, p: E.p }, sit: { id: 'ev_esmolaSim' } });
          return;
        }
        await fala('evMor', t(TX.esN5)); esconderFala();
        cam({ px: -2.0, py: 1.7, pz: 1.8, tx: -3.6, ty: 1.0, tz: -1.6 }); await andar(J, [[-6.2, -1.1]], 1.3); await parFala('fim', -1); await preto(true, 450); await sair();
        await efeito('esmola', { tit: T(TX.esTit), pop: -0.2, esp: [['humilde', -1]], redes: { s: 'esmola', tom: -1, p: 0.3 }, sit: { id: 'ev_esmolaNao' } });
      } finally { if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 3. A CARONA (com carro próprio e sem ninguém junto)
    CENAS.carona = async () => {
      const V = C.meuVeic ? C.meuVeic() : null; if (!V || V.tipo !== 'carro') return;
      const X1 = await entrar('rua'), { J } = X1, A0 = M.apiInt || api, m = mt(); let tirarGente = null;
      try {
        // o carro quebrado (capô aberto, pisca-alerta) junto ao meio-fio e o do jogador, que chega por trás
        const CQ = C.modeloVeiculo(A0, { tipo: 'carro', forma: { L: 3.4, est: 'hatch' } }, '#8a8e94', false, X1.noite); CQ.malha.position.set(2.6, 0, 2.15); X1.L.grupo.add(CQ.malha); X1.objs.push(CQ.malha);
        const capo = objeto((b) => { b(1.0, 0.04, 1.46, '#8a8e94', 0.5, 0, 0); }); capo.position.set(2.6 + 0.7, 1.0, 2.15); capo.rotation.z = 0.95; const motor = objeto((b) => { b(0.94, 0.03, 1.34, '#1c1c1f', 0, 0, 0); b(0.5, 0.05, 0.6, '#6a727c', -0.05, 0.01, 0.1); b(0.2, 0.06, 0.24, '#c8352b', 0.24, 0.01, -0.42); }); motor.position.set(2.6 + 1.2, 0.955, 2.15); motor.rotation.z = -0.12;   // (8.10.0) o capô abre para o para-brisa e mostra o motor
        const pisca = objeto((b) => { b(0.06, 0.09, 0.2, '#ffb020', 0, 0, -0.78); b(0.06, 0.09, 0.2, '#ffb020', 0, 0, 0.78); }); pisca.position.set(2.6 - 1.93, 0.72, 2.15);
        X1.tk.push(() => { pisca.visible = Math.floor(performance.now() / 450) % 2 === 0; });
        const CJ = C.modeloVeiculo(A0, V, m.veic[V.id] || V.cor, false, X1.noite); CJ.malha.position.set(-18, 0, 2.15); X1.L.grupo.add(CJ.malha); X1.objs.push(CJ.malha); const sobe = (papel, At) => { try { if (C.embarcar) C.embarcar(A0, CJ, papel, At); } catch (er) { /* o carro vai vazio */ } }, descem = () => { if (C.soltarCopias) C.soltarCopias(CJ.malha); CJ.gente = []; }; tirarGente = descem; sobe('dirige', J);   // (8.10.0) dá para ver quem está no carro
        const M0 = pessoa({ id: 'evMot', nome: T(TX.nMotorista), sem: 5200 + Math.floor(Math.random() * 400), x: 1.4, z: 0.15, yaw: OESTE, cores: ['#f2f2ee', '#2a3a5a', '#c8c8c8', '#2a2a2e'] });
        pose(M0, P_.ombros);
        some(J, true); J.x = -30; J.z = -1;
        cam({ px: -4.2, py: 2.0, pz: 6.4, tx: 0.2, ty: 0.9, tz: 1.4 });
        await preto(false, 450);
        await anima(2.6, (k) => { const e = 1 - Math.pow(1 - k, 2.2); CJ.malha.position.x = -18 + (-3.2 + 18) * e; });   // chega e para atrás
        await esperar(300);
        descem(); J.x = -3.2 + CJ.mot.x; J.z = 2.15 + CJ.mot.z - 0.7; J.yaw = J.yawAlvo = NORTE; some(J, false);   // sai pela porta do motorista (do lado da calçada)
        await andar(J, [[J.x, 0.35], [0.4, 0.2]], 1.2); J.yawAlvo = yawPara(M0.x - J.x, M0.z - J.z); M0.yawAlvo = yawPara(J.x - M0.x, J.z - M0.z); pose(M0, null); await esperar(300);
        cam(camFachada(J, M0)); await fala('evMot', t(TX.caN1)); esconderFala();
        cam({ px: -1.6, py: 2.3, pz: 6.0, tx: 0.9, ty: 1.0, tz: 1.0 });
        const r = await card({ tit: T(TX.caTit), txt: T(TX.caTxt), ops: [{ t: T(TX.caDar), sub: t(TX.min, 25), pri: true }, { t: T(TX.caGuincho), sub: t(TX.min, 15) }, { t: T(TX.caSegue) }] });
        cam(camFachada(J, M0));
        if (r === 0) {
          await fala('jog', t(TX.caF1)); await fala('evMot', t(TX.caN2)); esconderFala();
          // os dois vão para o carro: ele pela porta do motorista (calçada), o motorista dá a volta pela frente até a do passageiro
          cam({ px: -1.0, py: 2.1, pz: 6.6, tx: -2.6, ty: 0.9, tz: 1.6 });
          const pJ = andar(J, [[J.x - 1.2, 0.3], [-3.2 + CJ.mot.x, 2.15 + CJ.mot.z - 0.7]], 1.2);
          const pM = andar(M0, [[-0.6, 0.6], [-1.2, 3.6], [-3.2 + CJ.pas.x, 2.15 + CJ.pas.z + 0.7]], 1.25);
          await Promise.all([pJ, pM]); sobe('dirige', J); sobe('carona', M0); some(J, true); some(M0, true); await esperar(400);
          await anima(3.2, (k) => { CJ.malha.position.x = -3.2 + k * 26; CJ.malha.position.z = 2.15 + Math.min(1, k * 3) * 2.4; });   // sai pela outra faixa, contornando o quebrado
          await preto(true, 450); descem(); await sair();
          await efeito('carona', { tit: T(TX.caTit), pop: 1.2, esp: [['humilde', 3], ['tranquilo', 1]], horas: 0.42, redes: { s: 'carona', tom: 1, p: 0.7 }, sit: { id: 'ev_caronaSim' } });
          return;
        }
        if (r === 1) {
          await fala('jog', t(TX.caF2)); esconderFala();
          const cel = naMao(J, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); b(0.004, 0.13, 0.07, '#7ab0e8', 0.017, 0, 0); }, 'D', -0.39); pose(J, P_.estende); await esperar(600);
          pose(J, null); tirar(cel); const c2 = naMao(M0, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); pose(M0, P_.celOrelha); await esperar(1900);
          pose(M0, null); tirar(c2); await fala('evMot', t(TX.caN3)); J.gesto = 'aperto'; M0.gesto = 'aperto'; await esperar(900); J.gesto = null; M0.gesto = null; esconderFala();
          await preto(true, 450); descem(); await sair();
          await efeito('carona', { tit: T(TX.caTit), pop: 0.5, esp: [['humilde', 1], ['tranquilo', 1]], horas: 0.25 });
          return;
        }
        // seguir viagem: volta para o carro e passa; o motorista abre os braços
        cam({ px: -1.0, py: 2.1, pz: 6.6, tx: -1.6, ty: 0.9, tz: 1.6 });
        await andar(J, [[J.x - 1.2, 0.3], [-3.2 + CJ.mot.x, 2.15 + CJ.mot.z - 0.7]], 1.3); sobe('dirige', J); some(J, true); await esperar(250);
        pose(M0, P_.ombros); const pF = fala('evMot', t(TX.caN4));
        await anima(3.0, (k) => { CJ.malha.position.x = -3.2 + k * 26; CJ.malha.position.z = 2.15 + Math.min(1, k * 3) * 2.4; }); await pF; esconderFala();
        await preto(true, 450); descem(); await sair();
        await efeito('carona', { tit: T(TX.caTit), pop: -0.4, esp: [['humilde', -1]], redes: { s: 'carona', tom: -1, p: 0.45 }, sit: { id: 'ev_caronaNao' } });
      } finally { if (tirarGente) tirarGente(); if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 4. O HOSPITAL (a mensagem no mapa; o quarto próprio)
    function quartoHospital(noite) {
      const G = new api.Geo(), grupo = new THREE.Group(), b = (w, h, d, c, x, y, z) => G.box(w, h, d, c, x, y, z);
      b(7.2, 0.1, 6.2, '#d8dde0', 0, -0.1, 0); for (let x = -3.5; x <= 3.5; x += 0.6) b(0.02, 0.005, 6.2, '#c4cacd', x, 0, 0);                              // o piso (vinílico, com as juntas)
      b(7.2, 2.9, 0.12, '#e8f0ec', 0, 0, -3.05); b(7.2, 0.12, 0.14, '#a8c4b8', 0, 1.0, -2.98);                                                             // a parede do fundo e a faixa
      b(0.12, 2.9, 6.2, '#e8f0ec', -3.6, 0, 0); b(0.12, 2.9, 3.0, '#e8f0ec', 3.6, 0, -1.6); b(0.12, 0.6, 1.4, '#e8f0ec', 3.6, 2.3, 0.6); b(0.12, 2.9, 1.8, '#e8f0ec', 3.6, 0, 2.2);   // as paredes do lado (a da direita com a porta)
      b(0.08, 2.3, 0.08, '#b8c4c0', 3.56, 0, -0.1); b(0.08, 2.3, 0.08, '#b8c4c0', 3.56, 0, 1.3); b(0.08, 0.08, 1.48, '#b8c4c0', 3.56, 2.3, 0.6);
      // a cama: cabeceira na parede do fundo, o colchão a 0,55 m
      b(1.0, 0.36, 2.0, '#c8ccd0', -0.6, 0.12, -1.95); b(0.96, 0.08, 1.96, '#f4f6f8', -0.6, 0.48, -1.95); b(0.94, 0.06, 1.1, '#9ac4e0', -0.6, 0.56, -1.6); b(0.6, 0.12, 0.4, '#ffffff', -0.6, 0.56, -2.7); b(1.02, 0.9, 0.06, '#b8c0c8', -0.6, 0.12, -2.95);
      for (const [x, z] of [[-1.05, -1.0], [-0.15, -1.0], [-1.05, -2.9], [-0.15, -2.9]]) b(0.06, 0.12, 0.06, '#5a6068', x, 0, z);
      // o suporte do soro e o monitor
      b(0.04, 1.9, 0.04, '#c0c4c8', 0.3, 0, -2.2); b(0.36, 0.03, 0.03, '#c0c4c8', 0.3, 1.88, -2.2); b(0.14, 0.22, 0.05, '#e0f0f8', 0.42, 1.6, -2.2); b(0.3, 0.04, 0.3, '#5a6068', 0.3, 0, -2.2);
      b(0.6, 0.9, 0.5, '#d0d4d8', -1.75, 0, -2.6); b(0.5, 0.36, 0.08, '#1c2228', -1.75, 0.95, -2.45);
      // a janela (o céu da hora), a poltrona e a mesinha
      b(1.6, 1.2, 0.04, noite ? '#1a2a44' : '#a8d4f0', 1.7, 1.0, -2.98); b(1.7, 0.08, 0.1, '#f4f4f4', 1.7, 0.96, -2.94); b(1.7, 0.08, 0.1, '#f4f4f4', 1.7, 2.2, -2.94); b(0.06, 1.24, 0.1, '#f4f4f4', 1.7, 0.98, -2.94);
      b(0.8, 0.42, 0.75, '#5a8a9a', 2.4, 0, -1.9); b(0.8, 0.5, 0.14, '#4a7a8a', 2.4, 0.42, -2.22); b(0.12, 0.26, 0.75, '#4a7a8a', 2.06, 0.42, -1.9); b(0.12, 0.26, 0.75, '#4a7a8a', 2.74, 0.42, -1.9);
      b(0.5, 0.7, 0.4, '#c8b89a', -2.6, 0, -2.6); b(0.12, 0.18, 0.12, '#e86a7a', -2.5, 0.7, -2.6); b(0.06, 0.2, 0.06, '#4f9a3f', -2.7, 0.7, -2.55);
      const luz = { ceu: noite ? '#6a7a90' : '#eef4f8', chao: '#8a9094', hi: 0.9, sol: '#fffaf0', si: 0.55, sp: [2, 8, 4] };
      grupo.add(G.malha(api.MAT));
      // o monitor ligado (a linha verde) e o desenho na parede ("FORÇA, NOME!")
      const tela = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; fn(g, w, h); const tx = new THREE.CanvasTexture(cv); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false; return api.guardar(tx); };
      const plano = (w, h, tx, x, y, z, basic) => { const m = new THREE.Mesh(api.guardar(new THREE.PlaneGeometry(w, h)), api.guardar(basic ? new THREE.MeshBasicMaterial({ map: tx }) : new THREE.MeshLambertMaterial({ map: tx }))); m.position.set(x, y, z); grupo.add(m); return m; };
      plano(0.44, 0.3, tela(64, 40, (g, w, h) => { g.fillStyle = '#0a1410'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5af08a'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < w; x++) { const y = h / 2 + (x % 22 === 9 ? -12 : x % 22 === 10 ? 10 : 0); if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); g.fillStyle = '#5af08a'; g.font = 'bold 9px monospace'; g.fillText('84', 4, 10); }), -1.75, 1.13, -2.405, true);
      const ret = { grupo, luz, fundo: noite ? '#0c1220' : '#cfe4f0', col: [{ x0: -1.12, x1: -0.08, z0: -2.98, z1: -0.94 }, { x0: -2.05, x1: -1.45, z0: -2.9, z1: -2.3 }, { x0: 2.0, x1: 2.8, z0: -2.3, z1: -1.5 }, { x0: 0.16, x1: 0.46, z0: -2.36, z1: -2.04 }, { x0: -2.9, x1: -2.3, z0: -2.85, z1: -2.35 }, { x0: -3.7, x1: -3.5, z0: -3.2, z1: 3.2 }, { x0: -3.7, x1: 3.7, z0: -3.2, z1: -2.95 }], ext: {}, lim: { x0: -3.4, x1: 4.4, z0: -2.9, z1: 3 } };
      ret.desenho = (nome) => plano(0.9, 0.6, tela(96, 64, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); const I = info(), u = (I && I.time && I.time.uni) || ['#c8352b', '#f2f2ee']; g.fillStyle = u[0]; g.fillRect(36, 8, 24, 26); g.fillStyle = u[1] || '#ffffff'; g.fillRect(40, 12, 16, 6); g.fillStyle = '#e8c040'; g.fillRect(8, 6, 8, 8); g.fillStyle = '#2a2a2e'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; if (typeof textoQueCabe === 'function') { try { textoQueCabe(g, t(TX.hoForca, nome.toUpperCase()), w / 2, 48, w - 8, 9, { familia: 'monospace', centro: true }); } catch (e) { g.fillText(t(TX.hoForca, nome.toUpperCase()), w / 2, 50, w - 8); } } else g.fillText(t(TX.hoForca, nome.toUpperCase()), w / 2, 50, w - 8); }), -2.3, 1.75, -2.98, false);
      return ret;
    }
    CENAS.hospital = async () => {
      const GT = M.pais && M.pais.atual() && M.pais.atual().fora ? M.pais.gente() : null, mae = pick(GT ? GT.f : MAES), fa = pick(GT ? GT.m : FAS),   // (8.1.4) no país do clube
        idade = 9 + Math.floor(Math.random() * 6);
      try { if (api.somCelular) api.somCelular(); } catch (e) { /* sem som */ }
      const r = await card({ tit: T(TX.hoTit), txt: t(TX.hoTxt, nomeJ(), mae, fa, idade), ops: [{ t: T(TX.hoIr), sub: t(TX.min, 120), pri: true }, { t: T(TX.hoVideo), sub: t(TX.min, 30) }, { t: T(TX.hoNao) }] });
      if (r === 2 || r < 0) {
        await efeito('hospital', { tit: T(TX.hoTit), txt: T(TX.hoNaoR), pop: -0.5, esp: [['humilde', -2]], redes: { s: 'hospital', tom: -1, p: 0.6, x: fa }, sit: { id: 'ev_hospitalNao', x: fa } });
        return;
      }
      if (r === 1) {                                                       // o vídeo: na calçada de casa, o celular na mão, falando para a câmera
        const X1 = await entrar('rua'), { J } = X1;
        try {
          J.x = 0.6; J.z = -1.6; J.yaw = J.yawAlvo = SUL;
          const cel = naMao(J, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); b(0.004, 0.13, 0.07, '#7ab0e8', -0.017, 0, 0); }, 'D', -0.39); J.gesto = 'selfie';
          cam({ px: 0.75, py: 1.55, pz: 0.35, tx: 0.6, ty: 1.45, tz: -1.6 });
          await preto(false, 400); await esperar(500); await fala('jog', t(TX.hoVid, fa)); esconderFala(); J.gesto = 'acena'; await esperar(1100); J.gesto = null; tirar(cel);
          await preto(true, 450);
        } finally { await sair(); }
        await efeito('hospital', { tit: T(TX.hoTit), txt: t(TX.hoVidR, mae), pop: 1.0, esp: [['humilde', 2]], horas: 0.5, redes: { s: 'hospital', tom: 1, p: 0.45, x: fa } });
        return;
      }
      // a visita: o quarto, o fã sentado na beira da cama, a mãe do lado; a camisa autografada, a conversa, a foto
      const X1 = await entrar('quarto'), { J, L } = X1;
      try {
        L.desenho(fa);
        const I = info(), u = (I && I.time && I.time.uni) || ['#c8352b', '#f2f2ee'];
        const F = pessoa({ id: 'evFa', nome: fa, sem: 7000 + Math.floor(Math.random() * 500), x: -0.6, z: -1.15, yaw: SUL, crianca: true, cores: ['#9ac4e0', '#9ac4e0', '#f4f6f8', '#f4f6f8'], voz: 2 });
        F.sentado = true; F.assento = 0.56;
        const Mm = pessoa({ id: 'evMae', nome: t(TX.nMae) + ' (' + mae + ')', fem: true, sem: 7600 + Math.floor(Math.random() * 300), x: -1.75, z: -1.55, yaw: yawPara(1.5, 0.2), cores: ['#c8a0b8', '#3a3a50', '#f2f2ee', '#2a2a2e'] });
        J.x = 3.3; J.z = 0.6; J.yaw = J.yawAlvo = OESTE;
        cam({ px: 0.9, py: 2.15, pz: 3.4, tx: -0.2, ty: 0.9, tz: -1.3 });
        await preto(false, 450);
        const cam1 = naMao(J, (b) => { b(0.07, 0.32, 0.28, u[0], 0, 0, 0); b(0.072, 0.05, 0.2, u[1] || '#f4f4ec', 0, 0.06, 0); }, 'D', -0.46);
        await andar(J, [[1.6, 0.3], [0.35, -0.45]], 1.0); J.yawAlvo = yawPara(F.x - J.x, F.z - J.z); F.yawAlvo = SUL; await esperar(350);
        const cv = { px: -0.35, py: 1.55, pz: 2.2, tx: -0.05, ty: 1.0, tz: -1.2 }; cam(cv);
        await fala('evFa', t(TX.hoN1, nomeJ())); await fala('jog', t(TX.hoF1)); esconderFala();
        pose(J, P_.estende); await esperar(700); tirar(cam1); pose(J, null);
        const colo = objeto((b) => { b(0.34, 0.05, 0.28, u[0], 0, 0, 0); b(0.2, 0.052, 0.06, u[1] || '#f4f4ec', 0, 0, 0.06); }); colo.position.set(F.x, 0.66, F.z + 0.22);   // a camisa no colo
        F.gesto = 'abraco'; try { if (api.coracoes) api.coracoes(F.x, 1.5, F.z); } catch (e) { /* nada */ } await fala('evFa', t(TX.hoN2)); F.gesto = null; esconderFala();
        const r2 = await card({ tit: fa, txt: t(TX.hoQ, fa), ops: [{ t: T(TX.hoO1) }, { t: T(TX.hoO2) }, { t: T(TX.hoO3) }] });
        const k2 = r2 >= 0 && r2 < 3 ? r2 : 1;
        await fala('jog', T([TX.hoO1, TX.hoO2, TX.hoO3][k2])); await fala('evFa', t([TX.hoN3, TX.hoN4, TX.hoN5][k2])); esconderFala();
        // a foto: a mãe com o celular na frente dos olhos; ele agacha do lado da cama, de frente para ela
        Mm.yawAlvo = yawPara(J.x - Mm.x, J.z - Mm.z); cam({ px: -0.6, py: 1.6, pz: 1.9, tx: -0.7, ty: 1.15, tz: -1.2 }); await fala('evMae', t(TX.hoMae)); esconderFala();
        await irAte(J, 0.1, -0.75, 0.8); J.yawAlvo = yawPara(Mm.x - J.x, Mm.z - J.z); agachar(J, true);
        Mm.yawAlvo = yawPara(-0.25 - Mm.x, -0.95 - Mm.z); const ph = naMao(Mm, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); pose(Mm, P_.filma); cam({ px: 0.2, py: 1.5, pz: 1.9, tx: -0.6, ty: 0.9, tz: -1.2 });
        J.gesto = 'pose'; await esperar(1300); flash(); await esperar(900); J.gesto = null; agachar(J, false); pose(Mm, null); tirar(ph);
        await preto(true, 600); await sair();
        const ESP = [['humilde', 4], ['confiante', k2 === 0 ? 3 : 1], k2 === 2 ? ['tranquilo', 2] : ['humilde', k2 === 1 ? 1 : 0]];
        await efeito('hospital', { tit: fa, txt: t(TX.hoFim, mae), pop: 2.5, esp: ESP, horas: 2, redes: { s: 'hospital', tom: 1, p: 1, x: fa }, sit: { id: 'ev_hospitalSim', x: fa } });
      } finally { if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 5. A MOLECADA (o pênalti na calçada)
    CENAS.criancas = async () => {
      const X1 = await entrar('rua'), { J } = X1, Tr = await treino(), gx = 0;   // o gol no meio da portaria, entre os pilares da marquise (x = -1,9 e 1,9)
      try {
        // o gol: duas mochilas encostadas na fachada (1,8 m de boca)
        for (const [x, c] of [[gx - 0.9, '#2a64b8'], [gx + 0.9, '#c8352b']]) objeto((b) => { b(0.32, 0.4, 0.2, c, 0, 0, 0); b(0.24, 0.16, 0.05, '#1c1c22', 0, 0.12, 0.12); }).position.set(x, 0, -2.55);
        const Gk = pessoa({ id: 'evGol', nome: T(TX.nGoleiro), crianca: true, sem: 8100 + Math.floor(Math.random() * 100), x: gx, z: -2.25, yaw: SUL, cores: ['#f2c230', '#2a2a2e', '#1c1c22', '#f2f2ee'], voz: 2 });
        const K1 = pessoa({ id: 'evKid', nome: T(TX.nMenino), crianca: true, sem: 8300 + Math.floor(Math.random() * 100), x: gx - 2.6, z: -1.2, yaw: yawPara(1, -0.3), voz: 2 });
        const K2 = pessoa({ crianca: true, fem: true, sem: 8500 + Math.floor(Math.random() * 100), x: gx + 2.6, z: -1.3, yaw: yawPara(-1, -0.3) });
        const bl = bola(gx - 2.6, -0.95);
        if (Tr) Tr.pose(Gk, 'gk');
        J.x = -4.0; J.z = -0.95; J.yaw = J.yawAlvo = LESTE;
        cam({ px: -0.4, py: 2.0, pz: 4.2, tx: 0.2, ty: 0.7, tz: -1.4 });
        await preto(false, 450);
        const rola = anima(1.4, (k) => { bl.position.x = gx - 2.6 - k * 1.0; bl.rotation.z += 0.25; }); await andar(J, [[-3.3, -0.95]], 1.0); await rola;   // a bola rola até o pé dele
        J.yawAlvo = LESTE; await esperar(250);
        cam(camDois(J, K1, 3.0)); await fala('evKid', t(TX.crGrito)); esconderFala();
        const r = await card({ tit: T(TX.crTit), txt: t(TX.crTxt), ops: [{ t: T(TX.crPen), pri: true }, { t: T(TX.crAut) }, { t: T(TX.crSegue) }] });
        if (r === 0) {
          const q = await card({ tit: T(TX.crCanto), ops: [{ t: T(TX.crEsq) }, { t: T(TX.crMeio) }, { t: T(TX.crDir) }, { t: T(TX.crDeixa) }] });
          const lado = q === 0 ? -1 : q === 2 ? 1 : 0, deixa = q === 3 || q < 0;
          // ele leva a bola até a marca (1,9 m do gol) e se posiciona de frente para o gol
          const kz = -0.45; bl.position.set(gx + 0.02, 0.11, kz - 0.32);
          await andar(J, [[gx - 0.4, -0.35], [gx - 0.14, kz]], 1.0); J.x = gx - 0.14; J.z = kz; J.yaw = J.yawAlvo = NORTE; await esperar(500);
          cam({ px: gx + 0.7, py: 1.75, pz: 0.85, tx: gx, ty: 0.45, tz: -2.0 });   // por trás de quem bate, um pouco de lado: o goleiro e o gol inteiros
          await esperar(400);
          const pula = deixa ? 0 : pick([-1, 0, 1]), pega = deixa || pula === lado;   // o goleiro escolhe um canto (do ponto de vista de quem bate: -1 esquerda)
          if (Tr) Tr.pose(J, 'chute', { estilo: deixa ? 'toque' : 'chapa' });
          await esperar(170);
          const x1 = gx + (deixa ? 0 : lado * 0.62), z1 = -2.42, xg = gx + pula * 0.55;
          if (Tr && pula) Tr.pose(Gk, 'mergulho', { lado: pula > 0 ? -1 : 1, alto: 0.2 });
          await anima(deixa ? 0.9 : 0.42, (k) => { const xe = pega && !deixa && pula ? xg : x1; bl.position.x = gx + 0.02 + (xe - gx - 0.02) * k; bl.position.z = kz - 0.32 + ((pega ? -2.1 : z1) - kz + 0.32) * k; bl.position.y = 0.11 + Math.sin(k * Math.PI) * (deixa ? 0.05 : 0.18); bl.rotation.x -= 0.3; });
          if (Tr) { if (Tr.limparPose) Tr.limparPose(J); }
          await esperar(500);
          if (Tr && pula) { Gk.pf && (Gk.pf.levanta = 0.001); await esperar(650); }
          if (Tr && Tr.limparPose) Tr.limparPose(Gk);
          await irAte(J, gx + 0.85, -1.75, 1.0); olhar(J, Gk); olhar(Gk, J); await esperar(250);
          cam({ px: gx - 0.6, py: 1.5, pz: 1.25, tx: gx + 0.35, ty: 0.95, tz: -2.0 });   // o goleiro à esquerda, ele à direita: ninguém tapa ninguém
          if (pega) { pose(Gk, P_.comemora); await fala('evGol', t(TX.crPegou)); pose(Gk, null); esconderFala(); J.yawAlvo = yawPara(Gk.x - J.x, Gk.z - J.z); J.gesto = 'acena'; await fala('jog', t(TX.crF1)); J.gesto = null; }
          else { pose(K1, P_.comemora); pose(K2, P_.comemora); await fala('evGol', t(TX.crGol)); pose(K1, null); pose(K2, null); }
          esconderFala(); await parFala('fim', 1); await preto(true, 500); await sair();
          await efeito('criancas', { tit: T(TX.crTit), pop: pega ? (deixa ? 1.2 : 1.0) : 0.8, esp: [['humilde', deixa ? 2 : 1], ['tranquilo', 1]], horas: 0.25, redes: { s: 'criancas', tom: 1, p: 0.55 }, sit: { id: 'ev_criancas' } });
          return;
        }
        if (r === 1) {
          await anima(0.5, (k) => { bl.position.x = gx - 3.6 + k * 1.6; });
          await irAte(J, gx - 1.85, -0.8, 1.0); J.yawAlvo = yawPara(K1.x - J.x, K1.z - J.z); await esperar(250);
          const cv = { px: gx - 1.9, py: 1.5, pz: 1.7, tx: gx - 2.2, ty: 0.8, tz: -1.0 }; cam(cv);
          const cn = naMao(J, (b) => { b(0.018, 0.14, 0.018, '#1c1c1f', 0, 0, 0); b(0.02, 0.03, 0.02, '#f2c230', 0, 0.06, 0); }, 'D', -0.4);
          await fala('jog', t(TX.crAutF)); esconderFala(); pose(J, P_.assina); await esperar(1500); pose(J, null); tirar(cn);
          pose(K1, P_.comemora); await esperar(1100); pose(K1, null);
          await parFala('fim', 1); await preto(true, 450); await sair();
          await efeito('criancas', { tit: T(TX.crTit), pop: 0.5, esp: [['humilde', 1]], horas: 0.2, redes: { s: 'criancas', tom: 1, p: 0.3 } });
          return;
        }
        // devolve com um toque e segue
        if (Tr) Tr.pose(J, 'chute', { estilo: 'toque' }); await esperar(170);
        await anima(0.8, (k) => { bl.position.x = gx - 3.6 + k * 2.2; bl.position.z = -0.95 + k * 0.1; bl.rotation.z -= 0.2; });
        await fala('jog', t(TX.crSegF)); esconderFala(); if (Tr && Tr.limparPose) Tr.limparPose(J);
        cam({ px: gx + 0.6, py: 1.5, pz: 2.4, tx: gx - 0.6, ty: 0.9, tz: -1.0 });
        const vai = andar(J, [[gx - 1.0, 0.25], [7, 0.25]], 1.3); await esperar(600); await fala('evKid', t(TX.crAh)); esconderFala(); await vai;
        await parFala('fim', -1); await preto(true, 450); await sair();
        await efeito('criancas', { tit: T(TX.crTit), pop: -0.2, esp: [['humilde', -1]], redes: { s: 'criancas', tom: -1, p: 0.3 } });
      } finally { if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 6. O RIVAL (a caminho do estádio)
    CENAS.rival = async (o) => {
      const I = (o && o.I) || info(), adv = (I && I.jogo && I.jogo.adv) || 'Rival', uni = (I && I.jogo && I.jogo.advUni) || ['#2a2a2e', '#f2f2ee'];
      const X1 = await entrar('rua'), { J } = X1;
      try {
        const nm = t(TX.nRival, adv);
        const R1 = pessoa({ id: 'evRiv', nome: nm, sem: 9100 + Math.floor(Math.random() * 300), x: 3.4, z: -0.9, yaw: OESTE, roupa: 0, cores: [uni[0], '#2a2a2e', uni[1] || '#f2f2ee', '#f2f2ee'] });
        const R2 = pessoa({ id: 'evRiv2', nome: T(TX.nAmigo), sem: 9500 + Math.floor(Math.random() * 300), x: 3.9, z: -1.4, yaw: OESTE, roupa: 0, cores: [uni[0], '#3a3a40', uni[1] || '#f2f2ee', '#f2f2ee'] });
        J.x = -3.2; J.z = -1.1; J.yaw = J.yawAlvo = LESTE;
        cam({ px: 0.2, py: 2.0, pz: 4.6, tx: 0.2, ty: 1.0, tz: -1.3 });
        await preto(false, 450);
        const pR1 = andar(R1, [[1.55, -0.95]], 1.1), pR2 = andar(R2, [[2.45, -1.3]], 1.1); await andar(J, [[0.3, -1.1]], 1.1); await Promise.all([pR1, pR2]);   // (o pilar da marquise fica em 1,9; -1,65)   (8.1.4: este comando estava dentro do comentário)
        olhar(J, R1); olhar(R1, J); olhar(R2, J); await esperar(300);
        cam(camDois(J, R1, 3.0)); pose(R1, P_.bravo); await fala('evRiv', t(TX.rvGrito)); pose(R1, null); esconderFala();
        const r = await card({ tit: T(TX.rvTit), txt: t(TX.rvTxt, adv), ops: [{ t: T(TX.rvHumor), pri: true }, { t: T(TX.rvIgnora) }, { t: T(TX.rvProvoca) }] });
        if (r === 0) {
          await fala('jog', t(TX.rvF1)); esconderFala();
          const cn = naMao(J, (b) => { b(0.018, 0.14, 0.018, '#1c1c1f', 0, 0, 0); }, 'D', -0.4), pp = naMao(R1, (b) => { b(0.01, 0.2, 0.15, '#f4f4ec', 0, 0, 0); }, 'D', -0.44);
          pose(R1, P_.recebe); pose(J, P_.assina); await esperar(1400); pose(J, null); tirar(cn); R1.gesto = 'ri'; R2.gesto = 'ri';
          await fala('evRiv', t(TX.rvN1)); R1.gesto = null; R2.gesto = null; pose(R1, null); tirar(pp); esconderFala();
          cam({ px: 2.6, py: 1.8, pz: 3.2, tx: 0.8, ty: 1.0, tz: -1.2 }); await andar(J, [[0.6, 0.2], [6.5, 0.2]], 1.2); await preto(true, 450); await sair();
          await efeito('rival', { tit: T(TX.rvTit), pop: 1.0, esp: [['tranquilo', 2], ['confiante', 1]], horas: 0.15, redes: { s: 'rival', tom: 1, p: 0.6, adv }, sit: { id: 'ev_rivalClasse' } });
          return;
        }
        if (r === 1) {
          cam({ px: 2.6, py: 1.8, pz: 3.2, tx: 0.8, ty: 1.0, tz: -1.2 }); const vai = andar(J, [[0.6, 0.25], [6.5, 0.25]], 1.25);
          await esperar(500); pose(R1, P_.bravo); await fala('evRiv', t(TX.rvN2)); pose(R1, null); esconderFala(); await vai;
          await preto(true, 450); await sair();
          await efeito('rival', { tit: T(TX.rvTit), pop: 0, esp: [['tranquilo', 1]], horas: 0.1 });
          return;
        }
        const q = await card({ tit: T(TX.rvQ), ops: [{ t: T(TX.rvP1) }, { t: T(TX.rvP2) }] });
        pose(J, P_.bravo); await fala('jog', T(q === 1 ? TX.rvP2 : TX.rvP1)); pose(J, null);
        await andar(R1, [[J.x + 0.75, J.z + 0.05]], 1.4); olhar(R1, J); pose(R1, P_.bravo); await fala('evRiv', t(TX.rvN3)); pose(R1, null);
        // quem passava separa e filma
        const Pa = pessoa({ id: 'evPas', nome: '', fem: true, sem: 9900 + Math.floor(Math.random() * 90), x: -1.4, z: 0.2, yaw: yawPara(1.6, -1.2) });
        const ph = naMao(Pa, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); pose(Pa, P_.filma);
        await andar(R2, [[J.x + 0.55, J.z - 0.75]], 1.3); olhar(R2, R1); pose(R2, P_.ombros); await fala('evRiv2', t(TX.rvN4)); pose(R2, null); esconderFala();
        cam({ px: -2.6, py: 1.7, pz: 2.6, tx: 0.6, ty: 1.1, tz: -1.0 }); await esperar(900); tirar(ph); pose(Pa, null);
        await preto(true, 450); await sair();
        await efeito('rival', { tit: T(TX.rvTit), pop: -0.8, esp: [['tranquilo', -4], ['confiante', 2]], horas: 0.15, redes: { s: 'rival', tom: -1, p: 1, adv }, sit: { id: 'ev_rivalBriga' } });
      } finally { if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 7. A SENHORA DAS LARANJAS
    CENAS.idosa = async () => {
      const X1 = await entrar('rua'), { J } = X1;
      try {
        const Id = pessoa({ id: 'evIdo', nome: T(TX.nSenhora), fem: true, idoso: true, sem: 4100 + Math.floor(Math.random() * 300), x: 1.05, z: -1.95, yaw: yawPara(-0.6, 0.8), vel: 0.7, cores: ['#a87ab0', '#4a4a5a', '#f2f2ee', '#c8b8a8'] });
        const sac = naMao(Id, (b) => { b(0.22, 0.3, 0.14, '#f2f2ee', 0, -0.1, 0); b(0.02, 0.12, 0.12, '#d8d8d4', 0, 0.1, 0); }, 'E', -0.5); pose(Id, P_.sacolas);
        const caida = objeto((b) => { b(0.24, 0.06, 0.32, '#f2f2ee', 0, 0, 0); }); caida.position.set(0.55, 0, -1.7); caida.rotation.y = 0.6;
        const lar = []; for (const [x, z] of [[0.5, -1.0], [0.15, -1.45], [-0.3, -0.75], [0.9, -0.6], [-0.7, -1.2]]) { const o = new THREE.Mesh(api.guardar(new THREE.SphereGeometry(0.06, 8, 6)), api.guardar(new THREE.MeshLambertMaterial({ color: 0xf08a1a }))); o.position.set(x, 0.06, z); X1.L.grupo.add(o); X1.objs.push(o); lar.push(o); }
        J.x = -3.4; J.z = -0.8; J.yaw = J.yawAlvo = LESTE;
        cam({ px: -0.6, py: 2.2, pz: 3.8, tx: 0.2, ty: 0.6, tz: -1.2 });
        await preto(false, 450); await andar(J, [[-1.4, -0.75]], 1.1); J.yawAlvo = yawPara(Id.x - J.x, Id.z - J.z); await esperar(400);
        const r = await card({ tit: T(TX.idTit), txt: T(TX.idTxt), ops: [{ t: T(TX.idLeva), sub: t(TX.min, 30), pri: true }, { t: T(TX.idJunta), sub: t(TX.min, 10) }, { t: T(TX.idCel) }] });
        if (r === 0 || r === 1) {
          cam({ px: -0.2, py: 1.5, pz: 2.2, tx: 0.0, ty: 0.5, tz: -1.1 });
          for (const o of lar.slice().sort((a, b) => Math.hypot(a.position.x - J.x, a.position.z - J.z) - Math.hypot(b.position.x - J.x, b.position.z - J.z))) {
            const ang = Math.atan2(o.position.z - J.z, o.position.x - J.x), px = o.position.x - Math.cos(ang) * 0.42, pz = o.position.z - Math.sin(ang) * 0.42;
            await irAte(J, px, pz, 0.9); J.yawAlvo = yawPara(o.position.x - J.x, o.position.z - J.z); agachar(J, true); await esperar(350); o.visible = false; agachar(J, false); await esperar(150);
          }
          await irAte(J, 0.85, -1.05, 0.8); olhar(J, Id); olhar(Id, J); await esperar(300);
          cam(camDois(J, Id, 2.7)); await fala('evIdo', t(TX.idN1));
          if (r === 0) {
            await fala('jog', t(TX.idF1)); await fala('evIdo', t(TX.idN2)); esconderFala();
            pose(Id, null); tirar(sac); tirar(caida); const s1 = naMao(J, (b) => { b(0.22, 0.3, 0.14, '#f2f2ee', 0, -0.1, 0); }, 'E', -0.5), s2 = naMao(J, (b) => { b(0.22, 0.3, 0.14, '#f2f2ee', 0, -0.1, 0); }, 'D', -0.5); pose(J, P_.sacolas);
            cam({ px: 2.2, py: 1.8, pz: 3.0, tx: 1.4, ty: 0.9, tz: -1.0 });
            const a1 = andar(Id, [[1.0, -0.9], [7.5, -0.9]], 0.7), a2 = andar(J, [[1.4, -0.4], [7, -0.4]], 0.7); await esperar(3200); await parFala('fim', 1); await preto(true, 500); await Promise.race([Promise.all([a1, a2]), esperar(200)]);
            tirar(s1); tirar(s2); pose(J, null); await sair();
            await efeito('idosa', { tit: T(TX.idTit), txt: T(TX.idFim), pop: 1.0, esp: [['humilde', 3]], horas: 0.5, redes: { s: 'idosa', tom: 1, p: 0.5 }, sit: { id: 'ev_idosa' } });
            return;
          }
          await fala('evIdo', t(TX.idN3)); esconderFala(); await parFala('fim', 1); await preto(true, 450); await sair();
          await efeito('idosa', { tit: T(TX.idTit), pop: 0.5, esp: [['humilde', 1]], horas: 0.15 });
          return;
        }
        const cel = naMao(J, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); pose(J, P_.celOrelha);
        cam(camDois(J, Id, 3.1)); await fala('jog', t(TX.idF2)); esconderFala();
        const vai = andar(J, [[-0.6, 0.25], [6.5, 0.25]], 1.25); await esperar(900); await fala('evIdo', t(TX.idN4)); esconderFala(); await vai; tirar(cel); pose(J, null);
        await parFala('fim', -1); await preto(true, 450); await sair();
        await efeito('idosa', { tit: T(TX.idTit), pop: -0.3, esp: [['humilde', -2]], redes: { s: 'idosa', tom: -1, p: 0.4 } });
      } finally { if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 8. O MÚSICO DE RUA (o hino do clube)
    const Melodia = {
      ctx() { try { return typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio.ctx : null; } catch (e) { return null; } },
      tocar(seg) {   // um dedilhado simples (as cordas soltas de um violão), baixinho, que para sozinho
        const A = this.ctx(); if (!A) return () => {}; let vivo = true; const notas = [196, 247, 294, 392, 330, 294, 247, 294, 330, 392, 440, 392];
        let i = 0; const toca = () => { if (!vivo) return; try { const t0 = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = 'triangle'; o.frequency.value = notas[i++ % notas.length]; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.035, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45); o.connect(g).connect(A.destination); o.start(t0); o.stop(t0 + 0.5); } catch (e) { vivo = false; } setTimeout(toca, 260); };
        toca(); setTimeout(() => { vivo = false; }, (seg || 8) * 1000); return () => { vivo = false; };
      },
    };
    CENAS.musico = async () => {
      const I = info(), clube = (I && I.time && I.time.nome) || '', X1 = await entrar('rua'), { J } = X1;
      let pararSom = () => {};
      try {
        objeto((b) => { b(0.36, 0.42, 0.36, '#3a3a40', 0, 0, 0); b(0.4, 0.04, 0.4, '#5a5a60', 0, 0.42, 0); }).position.set(4.1, 0, -2.35);   // o banquinho
        const est = objeto((b) => { b(0.75, 0.08, 0.32, '#2a2a30', 0, 0, 0); b(0.7, 0.02, 0.28, '#8a2a3a', 0, 0.08, 0); b(0.05, 0.02, 0.05, '#e8c040', 0.15, 0.1, 0.05); b(0.05, 0.02, 0.05, '#c8c8c8', -0.1, 0.1, -0.04); b(0.12, 0.02, 0.06, '#5aa85a', 0.0, 0.1, 0.08); }); est.position.set(4.15, 0, -1.5);   // o estojo aberto, com moedas e notas
        const Mu = pessoa({ id: 'evMus', nome: T(TX.nMusico), sem: 6100 + Math.floor(Math.random() * 300), x: 4.1, z: -2.25, yaw: SUL, barba: 2, cores: ['#d8a83a', '#3a3a40', '#8a5a2b', '#2a2a2e'] });
        Mu.sentado = true; Mu.assento = 0.46;
        const vio = objeto((b) => { b(0.12, 0.42, 0.34, '#b8783a', 0, 0, 0); b(0.125, 0.1, 0.1, '#2a1a0a', 0, 0.02, 0); b(0.06, 0.06, 0.5, '#6a4020', 0, 0.06, -0.38); b(0.07, 0.1, 0.08, '#3a2410', 0, 0.06, -0.66); }, Mu.m.corpo); vio.position.set(0.22, 0.98, 0.05); vio.rotation.x = 0.35;   // o violão no colo (o braço para a esquerda dele)
        pose(Mu, P_.violao); pararSom = Melodia.tocar(30);
        J.x = -3.4; J.z = -0.85; J.yaw = J.yawAlvo = LESTE;
        cam({ px: 1.6, py: 1.9, pz: 3.6, tx: 3.0, ty: 0.9, tz: -1.6 });
        await preto(false, 450); await andar(J, [[3.0, -0.95]], 1.0); J.yawAlvo = yawPara(Mu.x - J.x, Mu.z - J.z); await esperar(350);
        const cM = { px: 4.2, py: 1.65, pz: 1.6, tx: 3.55, ty: 1.2, tz: -1.6 }; cam(cM); await fala('evMus', t(TX.muN1)); esconderFala();
        const r = await card({ tit: T(TX.muTit), txt: t(TX.muTxt, clube), ops: [{ t: T(TX.muCanta), pri: true }, { t: T(TX.muGorjeta), sub: t(TX.custa, 50), off: (dd().fakes | 0) < 50 && !dd().devInfinito }, { t: T(TX.esSegue) }] });
        if (r === 0) {
          await irAte(J, 3.4, -1.45, 0.9); J.yawAlvo = SUL; await esperar(250);
          const P1 = pessoa({ sem: 6500 + Math.floor(Math.random() * 99), x: X1.par ? 1.3 : 2.3, z: X1.par ? 0.45 : 0.2, yaw: yawPara(1.4, -1.8), fem: true }), P2 = pessoa({ sem: 6700 + Math.floor(Math.random() * 99), x: 5.3, z: 0.05, yaw: yawPara(-1.4, -1.8) });
          for (const Q of [P1, P2]) { naMao(Q, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); pose(Q, P_.filma); }
          pose(J, P_.canta); if (X1.par) { X1.segue = false; X1.par.rota = null; await andar(X1.par, [[2.45, -1.5]], 1.6); X1.par.yawAlvo = SUL; X1.par.gesto = 'ri'; } cam({ px: X1.par ? 3.3 : 3.6, py: 1.6, pz: X1.par ? 1.0 : 0.75, tx: X1.par ? 3.25 : 3.75, ty: 1.15, tz: -2.0 }); await fala('jog', t(TX.muF1)); esconderFala();
          await esperar(2600); cam({ px: 3.8, py: 2.3, pz: 3.6, tx: 3.8, ty: 1.0, tz: -1.4 }); await esperar(1800); pose(J, null);
          await parFala('fim', 1); await preto(true, 450); pararSom(); await sair();
          await efeito('musico', { tit: T(TX.muTit), pop: 1.2, esp: [['tranquilo', 2], ['confiante', 2]], horas: 0.25, redes: { s: 'musico', tom: 1, p: 0.85 }, sit: { id: 'ev_musico' } });
          return;
        }
        if (r === 1 && pagar(50)) {
          await irAte(J, 4.15, -0.95, 0.9); J.yawAlvo = NORTE; await esperar(250); cam({ px: 3.2, py: 1.5, pz: 0.9, tx: 4.1, ty: 0.5, tz: -1.6 });
          const nota = naMao(J, notaVerde, 'D', -0.38); agachar(J, true); await esperar(500); tirar(nota); objeto(notaVerde).position.set(4.2, 0.1, -1.45); agachar(J, false); await esperar(300);
          olhar(J, Mu); cam(cM); await fala('evMus', t(TX.muN2)); esconderFala();
          await parFala('fim', 1); await preto(true, 450); pararSom(); await sair();
          await efeito('musico', { tit: T(TX.muTit), pop: 0.4, esp: [['humilde', 1]], horas: 0.1 });
          return;
        }
        cam({ px: 5.6, py: 1.7, pz: 2.0, tx: 3.6, ty: 1.0, tz: -1.6 }); const vai = andar(J, [[3.4, -0.6], [8, -0.6]], 1.3); await esperar(900); await fala('evMus', t(TX.muN3)); esconderFala(); await vai;
        await parFala('fim', -1); await preto(true, 450); pararSom(); await sair();
        await efeito('musico', { tit: T(TX.muTit), pop: -0.2, esp: [['humilde', -1]], redes: { s: 'musico', tom: -1, p: 0.35 } });
      } finally { pararSom(); if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 9. O YOUTUBER (a pegadinha do fiscal de calçada)
    CENAS.youtuber = async () => {
      const X1 = await entrar('rua'), { J } = X1;
      try {
        // o tripé com a luz de anel atrás da banca (o vizinho do leste) e o "fiscal" de boné e prancheta
        const tri = objeto((b) => { b(0.04, 1.5, 0.04, '#2a2a2e', 0, 0, 0); b(0.5, 0.04, 0.04, '#2a2a2e', 0, 0.02, 0); b(0.04, 0.04, 0.5, '#2a2a2e', 0, 0.02, 0); b(0.5, 0.5, 0.04, '#f4f4ee', 0, 1.5, 0); b(0.32, 0.32, 0.05, '#2a2a2e', 0, 1.59, 0); b(0.05, 0.16, 0.085, '#1c1c1f', 0, 1.67, 0.03); }); tri.position.set(5.9, 0, -0.6); tri.rotation.y = -0.4;
        const Fi = pessoa({ id: 'evFis', nome: T(TX.ytFiscal), sem: 2100 + Math.floor(Math.random() * 300), x: 2.2, z: -1.2, yaw: OESTE, cores: ['#f2c230', '#2a3a5a', '#2a2a2e', '#2a2a2e'] });
        const pr = naMao(Fi, (b) => { b(0.02, 0.3, 0.22, '#8a6a42', 0, 0, 0); b(0.022, 0.24, 0.18, '#f4f4ee', 0.005, 0.01, 0); }, 'E', -0.46); pose(Fi, P_.prancheta);
        const Yt = pessoa({ id: 'evYt', nome: T(TX.nYoutuber), sem: 2500 + Math.floor(Math.random() * 300), x: 6.6, z: -1.4, yaw: OESTE, cores: ['#e8342a', '#1c1c22', '#f4f4ee', '#f4f4ee'] });
        J.x = -3.4; J.z = -0.95; J.yaw = J.yawAlvo = LESTE;
        cam({ px: -0.6, py: 1.9, pz: 4.0, tx: 0.4, ty: 1.0, tz: -1.4 });
        await preto(false, 450); const pf = andar(Fi, [[1.15, -1.05]], 1.2); await andar(J, [[0.25, -1.0]], 1.1); await pf; olhar(J, Fi); olhar(Fi, J); await esperar(250);
        cam(camDois(J, Fi, 2.8)); await fala('evFis', t(TX.ytN1)); await fala('jog', t(TX.ytF1)); await fala('evFis', t(TX.ytN2)); esconderFala();
        // ele sai de trás da banca com o celular
        const cY = naMao(Yt, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); b(0.004, 0.13, 0.07, '#7ab0e8', 0.017, 0, 0); }, 'D', -0.39); pose(Yt, P_.filma);
        cam({ px: 1.8, py: 1.8, pz: 3.4, tx: 2.6, ty: 1.1, tz: -1.0 }); await andar(Yt, [[2.6, -0.4]], 1.8); olhar(Yt, J); pose(Fi, null); tirar(pr); Fi.gesto = 'ri';
        pose(Yt, P_.comemora); await fala('evYt', t(TX.ytN3)); pose(Yt, P_.filma); Fi.gesto = null; esconderFala();
        const r = await card({ tit: T(TX.ytTit), txt: T(TX.ytTxt), ops: [{ t: T(TX.ytLibera), pri: true }, { t: T(TX.ytApaga) }, { t: T(TX.ytToma) }] });
        cam(camDois(J, Yt, 3.0));
        if (r === 0) {
          J.gesto = 'ri'; await fala('jog', t(TX.ytF2)); J.gesto = null; await irAte(J, Yt.x - 0.7, Yt.z - 0.05, 0.9); olhar(J, Yt); olhar(Yt, J); pose(Yt, null);
          J.gesto = 'tocaAqui'; Yt.gesto = 'tocaAqui'; await esperar(900); J.gesto = null; Yt.gesto = null; esconderFala();
          await parFala('fim', 1); await preto(true, 450); await sair();
          await efeito('youtuber', { tit: T(TX.ytTit), pop: 1.2, esp: [['tranquilo', 2], ['confiante', 1]], horas: 0.2, redes: { s: 'youtuber', tom: 1, p: 0.85 }, sit: { id: 'ev_youtuberTopou' } });
          return;
        }
        if (r === 1) {
          await fala('jog', t(TX.ytF3)); pose(Yt, P_.celFrente); await fala('evYt', t(TX.ytN4)); pose(Yt, null); esconderFala();
          await parFala('fim', 1); await preto(true, 450); await sair();
          await efeito('youtuber', { tit: T(TX.ytTit), pop: 0, esp: [['tranquilo', 1]], horas: 0.15 });
          return;
        }
        // tomar o celular: ele avança, o celular passa da mão do youtuber para a dele; o "fiscal" filmava tudo
        await andar(J, [[Yt.x - 0.62, Yt.z]], 1.9); olhar(J, Yt); pose(J, P_.estende); await fala('jog', t(TX.ytF4));
        tirar(cY); pose(Yt, P_.ombros); const cJ = naMao(J, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); pose(J, null);
        const cF = naMao(Fi, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); olhar(Fi, J); pose(Fi, P_.filma);
        await fala('evYt', t(TX.ytN5)); esconderFala(); cam({ px: -0.4, py: 1.6, pz: 2.4, tx: 1.6, ty: 1.1, tz: -0.8 }); await esperar(1200);
        tirar(cJ); tirar(cF); pose(Fi, null); pose(Yt, null);
        await parFala('fim', -1); await preto(true, 450); await sair();
        await efeito('youtuber', { tit: T(TX.ytTit), pop: -1.5, esp: [['tranquilo', -5]], horas: 0.15, redes: { s: 'youtuber', tom: -1, p: 1 }, sit: { id: 'ev_youtuberBriga' } });
      } finally { if (X0) await sair(); }
    };

    // ---------------------------------------------------------------- 10. O MOTOBOY CAÍDO
    CENAS.motoboy = async () => {
      const X1 = await entrar('rua'), { J } = X1, A0 = M.apiInt || api;
      try {
        const MO = C.modeloVeiculo(A0, { tipo: 'moto', forma: { L: 1.9, est: 'street' } }, '#c8352b', false, X1.noite); MO.malha.position.set(2.6, 0.3, 2.3); MO.malha.rotation.set(Math.PI / 2 - 0.1, 0.5, 0); X1.L.grupo.add(MO.malha); X1.objs.push(MO.malha);   // a moto deitada na faixa
        const bau = objeto((b) => { b(0.46, 0.4, 0.46, '#e8342a', 0, 0, 0); b(0.48, 0.06, 0.48, '#c8202a', 0, 0.4, 0); b(0.3, 0.1, 0.02, '#f4f4ee', 0, 0.18, 0.24); }); bau.position.set(1.3, 0, 1.6); bau.rotation.set(0, 0.7, 0);   // o baú caído
        const Mb = pessoa({ id: 'evMoto', nome: T(TX.nMotoboy), sem: 1500 + Math.floor(Math.random() * 300), x: 1.8, z: 0.55, yaw: SUL, cores: ['#1c1c22', '#2a2a30', '#e8342a', '#2a2a2e'] });
        Mb.sentado = true; Mb.chao = true; Mb.assento = 0.2; pose(Mb, P_.bracoDoi);   // (8.1.4) no chão, de perna esticada: dobrada, a canela atravessava a calçada
        const cap = objeto((b) => { b(0.26, 0.2, 0.3, '#e8342a', 0, 0, 0); b(0.24, 0.08, 0.04, '#1c2a3a', 0, 0.06, 0.15); }); cap.position.set(2.5, 0, 0.6); cap.rotation.y = 0.8;   // o capacete do lado
        J.x = -3.4; J.z = -0.8; J.yaw = J.yawAlvo = LESTE;
        cam({ px: -1.6, py: 2.3, pz: 5.4, tx: 1.4, ty: 0.6, tz: 0.9 });
        await preto(false, 450); await andar(J, [[0.3, -0.6]], 1.15); J.yawAlvo = yawPara(Mb.x - J.x, Mb.z - J.z); await esperar(450);
        const r = await card({ tit: T(TX.moTit), txt: T(TX.moTxt), ops: [{ t: T(TX.moAjuda), sub: t(TX.min, 40), pri: true }, { t: T(TX.moLiga), sub: t(TX.min, 10) }, { t: T(TX.moSegue) }] });
        if (r === 0) {
          await irAte(J, 1.15, 0.2, 1.3); J.yawAlvo = yawPara(Mb.x - J.x, Mb.z - J.z); agachar(J, true); await esperar(300);
          cam({ px: 0.4, py: 1.1, pz: 2.4, tx: 1.5, ty: 0.55, tz: 0.4 });
          await fala('jog', t(TX.moF1)); await fala('evMoto', t(TX.moN1)); await fala('jog', t(TX.moF2)); await fala('evMoto', t(TX.moN2)); esconderFala();
          // a ambulância chega (a van branca com a faixa vermelha) e para atrás da moto
          agachar(J, false); await esperar(200); await preto(true, 400);
          const amb = objeto((b) => { b(4.2, 1.9, 1.9, '#f4f4f0', 0, 0.35, 0); b(4.22, 0.22, 1.92, '#c8202a', 0, 1.0, 0); b(0.8, 0.22, 0.24, '#c8202a', 0.6, 2.25, 0); b(0.24, 0.22, 0.8, '#c8202a', 0.6, 2.25, 0); b(1.0, 0.7, 1.86, '#4a6a86', 1.62, 1.3, 0); for (const [dx, dz] of [[-1.4, -0.92], [1.3, -0.92], [-1.4, 0.92], [1.3, 0.92]]) b(0.62, 0.62, 0.22, '#1c1c1f', dx, -0.06, dz); b(0.4, 0.14, 0.4, '#2a64e8', 0.4, 2.27, 0); }); amb.position.set(-2.4, 0, 3.0);
          await esperar(300); await preto(false, 400); cam({ px: -2.8, py: 2.4, pz: 7.6, tx: 0.2, ty: 0.9, tz: 1.0 }); await esperar(1800);
          await parFala('fim', 1); await preto(true, 450); await sair();
          await efeito('motoboy', { tit: T(TX.moTit), txt: T(TX.moFim), pop: 1.4, esp: [['humilde', 3], ['tranquilo', 1]], horas: 0.65, redes: { s: 'motoboy', tom: 1, p: 0.7 }, sit: { id: 'ev_motoboySim' } });
          return;
        }
        if (r === 1) {
          const cel = naMao(J, (b) => { b(0.03, 0.16, 0.085, '#1c1c1f', 0, 0, 0); }, 'D', -0.39); pose(J, P_.celOrelha); cam(camDois(J, Mb, 3.0, 1.5)); await fala('jog', t(TX.moF3)); esconderFala(); pose(J, null); tirar(cel);
          cam({ px: 0.6, py: 2.5, pz: 5.8, tx: 2.0, ty: 0.6, tz: -0.2 }); await andar(J, [[1.0, -0.8], [6.5, -0.8]], 1.25);
          await parFala('fim', 1); await preto(true, 450); await sair();
          await efeito('motoboy', { tit: T(TX.moTit), pop: 0.3, esp: [['humilde', 1]], horas: 0.15 });
          return;
        }
        cam({ px: 0.6, py: 2.5, pz: 5.8, tx: 2.0, ty: 0.6, tz: -0.2 }); const vai = andar(J, [[1.0, -1.0], [6.5, -1.0]], 1.35); await esperar(1100); await fala('evMoto', t(TX.moN3)); esconderFala(); await vai;
        await parFala('fim', -1); await preto(true, 450); await sair();
        await efeito('motoboy', { tit: T(TX.moTit), pop: -0.5, esp: [['humilde', -3]], redes: { s: 'motoboy', tom: -1, p: 0.5 }, sit: { id: 'ev_motoboyNao' } });
      } finally { if (X0) await sair(); }
    };

    // ================================================================ O BICHO EM CASA (o metropole.js chama em entrou('mtCasa'), tick e saiu)
    //   A caminha e o pote vão para um canto livre perto do lugar do Grão (o canto que a planta da casa reservou para gato), longe da cama,
    //   da cozinha de quem mora junto e da porta. O carinho, uma vez por dia: +1 em Tranquilo.
    //   (8.6.0) até 3 bichos: cada um tem a caminha, o pote e a vida dele (a caminha seguinte fica longe da anterior).
    let CASAS = [];
    async function casaEntrar(R, nav) {
      casaSair(); if (!R) return;
      const B = await bichos(); if (!B || !S() || !S().dentro || S().dentro.grupo !== R.grupo) return;
      const L = B.lista(dd()).slice(0, 3), usados = [], todos = [];
      for (const b of L) {
        const lugar = cantoBicho(R, nav, usados); if (!lugar) break; usados.push([lugar.x, lugar.z, 1.5]);
        const G0 = new api.Geo(), cor = B.RACA[b.raca] && B.RACA[b.raca].esp === 'cao' ? ['#4a6aa8', '#7a4fb0', '#2f7a5a'][usados.length - 1] : ['#c87a3a', '#b8405a', '#3f8a9a'][usados.length - 1], esc = (B.RACA[b.raca] || { esc: 1 }).esc, w = 0.55 + 0.25 * Math.min(1.4, esc);
        G0.box(w, 0.08, w * 0.8, cor, lugar.x, 0, lugar.z); G0.box(w - 0.12, 0.05, w * 0.8 - 0.12, '#f4ead8', lugar.x, 0.04, lugar.z);
        const pz = lugar.z, px = lugar.x + lugar.lado * (w / 2 + 0.22); G0.box(0.2, 0.05, 0.2, '#e8742a', px, 0, pz + 0.1); G0.box(0.14, 0.02, 0.14, '#8a5a2b', px, 0.05, pz + 0.1);
        const malha = G0.malha(api.MAT); R.grupo.add(malha);
        const Rb = Object.create(R); Rb.mtBicho = { x: lugar.x, z: lugar.z, pote: { x: px, z: pz + 0.1 }, lado: lugar.lado }; if (!R.mtBicho) R.mtBicho = Rb.mtBicho;
        const G = B.criarModelo(api.guardar, b.raca); G.idx = todos.length; todos.push(G); G.x = lugar.x; G.z = lugar.z; G.y = 0.06; G.sombraY = 0.05; G.yaw = SUL; G.estado = dd().hora >= 21 || dd().hora < 7 ? 'dorme' : 'deita';
        R.grupo.add(G.raiz, G.sombra); B.pose(G, 0.016);
        const V = B.casa({ api, S, dd, outros: () => todos }, Rb, G, nav), c = { R, G, V, malha, b }; CASAS.push(c);
        const prev = R.alvosVivos;
        R.alvosVivos = (v) => { const s = S(); if (CASAS.includes(c) && s.modo === 'livre' && !G.pulo && !V.ocupado()) v.push({ x: G.x, z: G.z, r: 1.15, txt: t(TX.carinho, b.nome), fn: c.fn || (c.fn = C.acao ? C.acao(() => carinho(c)) : () => carinho(c)), y: (G.y || 0) + 0.55 + 0.25 * esc }); if (prev) prev(v); };
      }
    }
    function cantoBicho(R, nav, usados) {
      const lim = R.lim || { x0: -4, x1: 4, z0: -3, z1: 3 }, gx = R.mtGatoXZ ? R.mtGatoXZ[0] : (lim.x0 + lim.x1) / 2, gz = R.mtGatoXZ ? R.mtGatoXZ[1] : (lim.z0 + lim.z1) / 2;
      const K = R.mtCasaPar || {}, e = R.entrada || { x: 0, z: lim.z1 }, longe = [[gx, gz, 1.3], [e.x, e.z, 2.2]].concat(K.cama ? [[K.cama[0], K.cama[1], 1.6]] : []).concat(K.coz ? [[K.coz[0], K.coz[1], 1.3]] : []).concat(usados || []);
      const livre = (x, z) => (nav ? nav.livre(x, z) : true);
      let melhor = null, md = 1e9;
      for (let z = lim.z0 + 0.5; z <= lim.z1 - 0.5; z += 0.2) for (let x = lim.x0 + 0.5; x <= lim.x1 - 0.5; x += 0.2) {
        if (!livre(x, z)) continue; let ok = true; for (const [a, c] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5], [0.36, 0.36], [-0.36, 0.36], [0.36, -0.36], [-0.36, -0.36]]) if (!livre(x + a, z + c)) { ok = false; break; } if (!ok) continue;   // folga em volta (o corpo de quem passa)
        if (longe.some(([a, c, r]) => Math.hypot(x - a, z - c) < r)) continue;
        let perto = false; for (const [a, c] of [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) if (!livre(x + a, z + c)) { perto = true; break; } if (!perto) continue;   // encostado num canto (não no meio da sala)
        const d = Math.hypot(x - gx, z - gz); if (d < md) { md = d; melhor = { x, z, lado: livre(x + 0.75, z) ? 1 : -1 }; }
      }
      return melhor;
    }
    async function carinho(c) {
      const d = dd(); if (!c) return;
      if (c.b.carinho === (d.dia | 0)) { if (!c.G.pulo && c.G.y < 0.25 && c.G.estado !== 'dorme') c.G.yaw = Math.atan2(-(S().jog.z - c.G.z), S().jog.x - c.G.x); 
        const q = await card({ txt: t(TX.jaCarinho, c.b.nome), ops: [{ t: 'OK', pri: true }, { t: T(TX.adTrocar) }] }); if (q !== 1) return;   // (8.2.4) quem já adotou também pode escrever o nome
        const nv = await pedirNome(c.b.nome); if (!nv || nv === c.b.nome) return;
        c.b.nome = nv; gravar(); return avisoCard(t(TX.adFicou, nv)); }
      const ok = await c.V.carinho(); if (!ok) return;
      c.b.carinho = d.dia | 0; try { Espectros.mover('tranquilo', 1, 'carinho no bicho'); } catch (e) { /* nada */ } gravar();
    }
    function casaTick(dt) { for (const c of CASAS) try { c.V.tick(dt); } catch (e) { console.warn('[Eventos] bicho:', e); casaSair(); return; } }
    function casaSair() { const L = CASAS; CASAS = []; for (const c of L) { try { c.V.sair(); } catch (e) { /* nada */ } for (const o of [c.G.raiz, c.G.sombra, c.malha]) { try { if (o.parent) o.parent.remove(o); } catch (e) { /* nada */ } } try { c.malha.geometry.dispose(); } catch (e) { /* nada */ } } }
    function casaPausar(on, x, z, r) { for (const c of CASAS) try { c.V.pausar(on, x, z, r); } catch (e) { /* nada */ } }

    // (8.4.2) os eventos novos (eventosRua2.js) usam as mesmas ferramentas da cena
    Fases.carregar('eventosRua2').then((m) => {
      if (!m || !m.criar) return;
      const KIT = { api, M, T, t, dd, mt, card, avisoCard, gravar, pagar, SB, C, S, nomeJ, info, entrar, sair, cam, camDois, olhar, andar, irAte, fala, falante, esconderFala, esperar, pessoa, objeto, naMao, tirar, braco, pose, agachar, P_, flash, preto, anima, efeito, parFala, bichos, some,
        par: () => !!(X0 && X0.par), parAntes: () => parUlt, soltaPar: () => { if (X0 && X0.par) { X0.segue = false; X0.par.rota = null; } }, X0: () => X0, ator: (A) => { if (X0) X0.atores.push(A); }, guarda: (o) => { if (X0) X0.guardados.push(o); } };
      Object.assign(KIT, { bola, treino, LUGARES, flash }); KITe = KIT; window.FutebolJS._evAgora = () => !!M.evAgora;   // (8.20.0) as cenas e os eventos dos espectros (espectrosAtos.js) usam os mesmos lugares e as mesmas ferramentas
      E2 = m.criar(KIT);
      E2.tx = m._tx; Object.assign(CENAS, E2.CENAS); for (const e of m.EV) if (!EV.some((x) => x.id === e.id)) EV.push(e);
      Fases.carregar('goleiroRua').then((R) => { if (!R || !R.criar) return; E4 = R.criar(KIT); Object.assign(CENAS, E4.CENAS); Object.assign(LUGARES, R.LUGARES); for (const e of R.EV) if (!EV.some((x) => x.id === e.id)) EV.push(e); }, () => {});   // (8.14.0) quem joga no gol
      Fases.carregar('mdoReacoes').then((R) => { if (!R || !R.criar) return; E3 = R.criar(KIT); Object.assign(CENAS, E3.CENAS); Object.assign(LUGARES, R.LUGARES); for (const e of R.EV) if (!EV.some((x) => x.id === e.id)) EV.push(e); }, () => {});   // (8.5.2)
    }, (e) => console.warn('[Eventos] eventosRua2.js não veio:', e));
    Fases.carregar('cenariosRua').catch(() => null);

    return { noCaminho, mapa, rodar: (id, o) => rodar(EV.find((x) => x.id === id), o || { onde: 'rua' }), casaEntrar, casaTick, casaSair, casaPausar, bicho: () => CASAS[0] || null, bichosCasa: () => CASAS, EV, kit: () => KITe, _tx: TX, _t: { entrar, sair, cam, preto } };
  }
  window.FutebolJS.registrarFase({ id: 'eventosRua', nome: 'Os eventos de rua', nucleoMinimo: '8.0.57', iniciar: async () => {}, criar, EV, _tx: TX });
})();
