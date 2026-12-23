/* =====================================================================
   FUTEBOL JS · salaoMetro.js · (8.0.10) OS DOIS SALÕES DA CIDADE GRANDE
   (8.1.2) a planta pode vir espelhada (paisMetro.js): o profissional e as câmeras usam lado(); os nomes de quem atende vêm do país.
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'salaoMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.salao). Sem este arquivo o salão volta ao cartão antigo (corte simples e escova).
   - O ponto 'salao' do mapa pergunta QUAL: a BARBEARIA NAVALHA DE OURO ('bar', o Seu Valdir) ou o STUDIO CAMÉLIA ('sal', a Camila).
     O interior fica no lojasMetro.js (salaoBar e salaoSal), que exporta R.mtSalao: a cadeira dele, a câmera do espelho, onde o
     profissional fica, a porta e os pontos dos clientes. Os CLIENTES andam com o motor do roupasMetro.js (o mesmo das lojas de roupa).
   - OS CORTES: 30 por salão, no cosmeticos.js (campo metro: 'M' na barbearia, 'F' no salão; poucos degradês). Só são vendidos aqui: a
     barbearia do Toninho deixa de fora quem tem 'metro'. O visual fica no personagem como na barbearia do Toninho (aparencia.estilo e
     estiloNome, para achar pelo nome). Os comprados ficam em metro.cortes (nomes); o corte de antes da primeira compra, em
     metro.corteOriginal (volta de graça pela aba SEUS CORTES).
   - A SESSÃO (como no Toninho): ele senta na cadeira de frente para o espelho; a câmera fica no espelho, de frente para o rosto (ele à
     esquerda, o painel à direita, a HUD moderna do roupasMetro.js). Tocar num corte já mostra nele; COMPRAR faz a cena do corte (o
     profissional chega por trás, a tela pisca e o corte novo entra). Desistiu: volta o de antes.
   - A PIXEL ART de cada corte (iconeCorte, 40 x 48 como as roupas): o rosto de frente e as caixas do corte projetadas com o giro e os
     cantos (as de trás atrás do rosto, as da frente por cima), na cor do cabelo dele, com contorno.
   - (8.0.14) AS BARBAS: na Navalha de Ouro o jogador (masculino) também escolhe barba e bigode: a aba BARBAS DA CASA (as 15 do
     cosmeticos.js com metro: 'M', de 700 a 2.200 fakes, PRECO_B) e a aba SEU VISUAL (os cortes e as barbas que já são dele, a de antes
     e "Sem barba", de graça). Provar é uma coisa por vez (o corte OU a barba); comprar faz a mesma cena da cadeira. Salva em
     metro.barbas (nomes) e metro.barbaOriginal; no personagem, aparencia.barba e barbaNome (como na barbearia do Toninho).
   - C (o que vem do metropole.js): { api, M, T, t, dd, mt, card, pagar, gravar, NORTE, SUL }.
   - (8.4.22) falas da Violeta, do Índigo e do Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const pick = (L) => L[Math.floor(Math.random() * L.length)];

  const TX = {
    catalogo: X('CORTES DA CASA', 'HOUSE CUTS', 'CORTES DE LA CASA', 'TAGLI DELLA CASA', 'COUPES MAISON'), seus: X('SEUS CORTES', 'YOUR CUTS', 'TUS CORTES', 'I TUOI TAGLI', 'TES COUPES'),
    fk: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), fechar: X('FECHAR', 'CLOSE', 'CERRAR', 'CHIUDI', 'FERMER'),
    cortar: X('CORTAR', 'CUT', 'CORTAR', 'TAGLIA', 'COUPER'), usar: X('USAR', 'USE', 'USAR', 'USA', 'PRENDRE'), usando: X('USANDO', 'CURRENT', 'ACTUAL', 'ATTUALE', 'ACTUELLE'),
    ehSeu: X('É seu', 'Yours', 'Es tuyo', 'È tuo', 'À toi'), original: X('Seu corte de antes', 'Your previous cut', 'Tu corte de antes', 'Il tuo taglio di prima', 'Ta coupe d’avant'),
    toque: X('Toque num corte para ver como fica em você.', 'Tap a cut to see how it looks on you.', 'Toca un corte para ver cómo te queda.', 'Tocca un taglio per vedere come ti sta.', 'Touche une coupe pour voir ce qu’elle donne sur toi.'),
    semGrana: X('Você não tem fakes suficientes.', 'You don’t have enough fakes.', 'No tienes suficientes fakes.', 'Non hai abbastanza fakes.', 'Tu n’as pas assez de fakes.'),
    novo: X('Corte novo: {0}', 'New cut: {0}', 'Corte nuevo: {0}', 'Taglio nuovo: {0}', 'Nouvelle coupe : {0}'),
    deGraca: X('de graça', 'free', 'gratis', 'gratis', 'gratuit'),
    // (8.0.12) cortar o cabelo de quem mora junto (e veio junto): cortes masculinos para ele, femininos para ela
    quem: X('Quem vai cortar o cabelo?', 'Whose hair are we cutting?', '¿A quién le cortamos el pelo?', 'A chi tagliamo i capelli?', 'On coupe les cheveux de qui ?'),
    eu: X('Eu', 'Me', 'Yo', 'Io', 'Moi'), cancelar: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    seusPar: X('CORTES DE {0}', '{0}’S CUTS', 'CORTES DE {0}', 'TAGLI DI {0}', 'COUPES DE {0}'), ehSeuPar: X('{0} já tem', '{0} has it', '{0} ya lo tiene', '{0} ce l’ha già', '{0} l’a déjà'),
    vazioPar: X('{0} ainda não cortou aqui.', '{0} hasn’t had a cut here yet.', '{0} todavía no se cortó aquí.', '{0} non ha ancora fatto un taglio qui.', '{0} ne s’est pas encore fait couper ici.'),
    toquePar: X('Toque num corte para ver como fica em {0}.', 'Tap a cut to see how it looks on {0}.', 'Toca un corte para ver cómo le queda a {0}.', 'Tocca un taglio per vedere come sta a {0}.', 'Touche une coupe pour voir ce qu’elle donne sur {0}.'),
    origPar: X('O corte de antes', 'The previous cut', 'El corte de antes', 'Il taglio di prima', 'La coupe d’avant'),
    // (8.0.14) as barbas da Navalha de Ouro
    barbas: X('BARBAS DA CASA', 'HOUSE BEARDS', 'BARBAS DE LA CASA', 'BARBE DELLA CASA', 'BARBES MAISON'), visual: X('SEU VISUAL', 'YOUR LOOK', 'TU LOOK', 'IL TUO LOOK', 'TON LOOK'),
    tiraBarba: X('Tirar a barba', 'Shave it off', 'Afeitarse', 'Radersi', 'Se raser'),   // (8.4.2)
    semBarba: X('Sem barba', 'No beard', 'Sin barba', 'Senza barba', 'Sans barbe'), barbaOrig: X('Sua barba de antes', 'Your previous beard', 'Tu barba de antes', 'La tua barba di prima', 'Ta barbe d’avant'),
    toqueB: X('Toque numa barba para ver como fica em você.', 'Tap a beard to see how it looks on you.', 'Toca una barba para ver cómo te queda.', 'Tocca una barba per vedere come ti sta.', 'Touche une barbe pour voir ce qu’elle donne sur toi.'),
    fazer: X('APARAR', 'TRIM', 'ARREGLAR', 'REGOLA', 'TAILLER'),
  };
  // (8.0.12) a reação de cada um ao corte novo (fala dela/dele, depois do corte)
  const REACAO = {
    lucia: X('Ai, adorei! Vou tirar uma foto pro Grão ver.', 'Oh, I love it! I’m taking a photo so Grão can see.', '¡Ay, me encantó! Voy a sacarme una foto para que la vea Grão.', 'Oddio, lo adoro! Faccio una foto così la vede Grão.', 'Oh, j’adore ! Je prends une photo pour que Grão voie.'),
    carla: X('Corte novo, vida nova. Obrigada, de verdade.', 'New cut, new life. Thank you, really.', 'Corte nuevo, vida nueva. Gracias, de verdad.', 'Taglio nuovo, vita nuova. Grazie, davvero.', 'Nouvelle coupe, nouvelle vie. Merci, vraiment.'),
    cadu: X('Ficou maneiro! Agora sim, eu tô na moda.', 'Looks cool! Now I’m really in style.', '¡Quedó genial! Ahora sí estoy a la moda.', 'Che figata! Adesso sì che sono alla moda.', 'Trop bien ! Là, je suis vraiment à la mode.'),
    violeta: X('Amei! Pareço a vilã que ganha no final.', 'Love it! I look like the villain who wins in the end.', '¡Me encanta! Parezco la villana que gana al final.', 'Lo adoro! Sembro la cattiva che vince alla fine.', 'J’adore ! On dirait la méchante qui gagne à la fin.'),
    indigo: X('Aprovado. A nuca está honesta.', 'Approved. The nape is honest.', 'Aprobado. La nuca es honesta.', 'Approvato. La nuca è onesta.', 'Approuvé. La nuque est honnête.'),
    breno: X('Ficou bom, hein? Eu passei a mão três vezes. Quatro.', 'Looks good, huh? I’ve touched it three times. Four.', 'Quedó bien, ¿no? Me pasé la mano tres veces. Cuatro.', 'Sta bene, eh? Ci ho passato la mano tre volte. Quattro.', 'Pas mal, hein ? J’y ai passé la main trois fois. Quatre.'),
    joao: X('E o João sai do salão de visual novo! A torcida aprova!', 'And João leaves the salon with a new look! The fans approve!', '¡Y João sale de la peluquería con look nuevo! ¡La hinchada aprueba!', 'E João esce dal salone con un look nuovo! I tifosi approvano!', 'Et João sort du salon avec un nouveau look ! Les supporters approuvent !'),
    rosa: X('Fazia tempo que eu não cuidava de mim assim. Obrigada.', 'It’s been a while since I took care of myself like this. Thank you.', 'Hacía tiempo que no me cuidaba así. Gracias.', 'Era da tanto che non mi prendevo cura di me così. Grazie.', 'Ça faisait longtemps que je ne prenais pas soin de moi comme ça. Merci.'),
    julia: X('Ficou top! Agora eu jogo até de cabelo novo.', 'It’s awesome! Now I even play with new hair.', '¡Quedó genial! Ahora juego hasta con pelo nuevo.', 'È fantastico! Adesso gioco anche con i capelli nuovi.', 'C’est top ! Maintenant je joue même avec une nouvelle coupe.'),
  };
  const NOME = { bar: X('Navalha de Ouro', 'Golden Razor', 'Navaja de Oro', 'Rasoio d’Oro', 'Rasoir d’Or'), sal: X('Studio Camélia', 'Camellia Studio', 'Estudio Camelia', 'Studio Camelia', 'Studio Camélia') };
  const PROF = { bar: 'Seu Valdir', sal: 'Camila' };
  // os preços em fakes, na ordem dos cortes no cosmeticos.js (os mais trabalhosos custam mais)
  const PRECO = {
    'Quiff texturizado': 1400, 'Ivy League': 900, 'Repartido clássico': 1000, 'Fluxo para trás': 1600, 'Mop top em camadas': 1500, 'Topete ondulado': 1700, 'Ondulado bagunçado': 1300,
    'Cachos no topo': 1600, 'Afro redondo': 1800, 'Coque baixo': 1500, 'Rabinho curto': 1200, 'Repartido no meio longo': 2000, 'Franja cortina': 1400, 'Moicano de cachos': 1900,
    'Twists longos': 2600, 'Dreads presos no alto': 3200, 'Tranças soltas': 2800, 'Topete com mecha': 2200, 'Pontas descoloridas': 2400, 'Rockabilly': 2100, 'Mullet texturizado': 1700,
    'Shag masculino': 1800, 'Franja lateral longa': 1500, 'Galã penteado': 1600, 'Cachos longos': 2400, 'Meio preso masculino': 1900, 'Nagô com coque': 2900, 'Locs curtos': 2700,
    'Platinado texturizado': 3000, 'Crew cut clássico': 900,
    'Longo em camadas': 2200, 'Ondas praianas': 2600, 'Lob liso': 1800, 'Bob francês com franja': 2100, 'Franja cortina longa': 2300, 'Wolf cut': 2400, 'Shag com franja': 2200,
    'Pixie lateral': 1600, 'Rabo bolha': 2000, 'Coque bagunçado': 1500, 'Coque duplo': 1700, 'Meio preso': 1900, 'Espinha de peixe lateral': 2800, 'Trança coroa': 3000,
    'Box braids longas': 4600, 'Box braids em coque': 4200, 'Afro com faixa': 2400, 'Puffs duplos': 2000, 'Cachos longos definidos': 3200, 'Cacheado curto em camadas': 2400,
    'Liso escorrido': 2600, 'Rabo com franja': 1900, 'Ombré longo': 4400, 'Ondas retrô curtas': 2800, 'Chanel de bico': 2000, 'Longo com franjinha': 2100, 'Pixie com topete': 1700,
    'Ondas com tiara': 2700, 'Locs longos com anéis': 4800, 'Coque baixo torcido': 2300,
  };
  // (8.0.14) as barbas e bigodes da Navalha de Ouro (cosmeticos.js, metro: 'M'), no preço da cidade grande (as do Toninho saem de 260 a 480)
  const PRECO_B = {
    'Barba cheia aparada': 1100, 'Barba curta desenhada': 1200, 'Barba por fazer marcada': 800, 'Barba Verdi': 1600, 'Barba Van Dyke': 1300, 'Cavanhaque circular': 900,
    'Barba com risco': 1500, 'Barba bifurcada': 1900, 'Barba de linha fina': 1000, 'Barba Hollywoodiana': 1400, 'Barba Bandholz': 2200, 'Barba Old Dutch': 2000,
    'Bigode inglês': 900, 'Bigode lápis': 700, 'Bigode morsa': 1100,
  };
  const PROVA_B = [X('Barba bem feita muda o rosto inteiro.', 'A well-kept beard changes your whole face.', 'Una barba bien hecha cambia toda la cara.', 'Una barba ben fatta cambia tutto il viso.', 'Une barbe bien taillée change tout le visage.'),
    X('Com essa aí, a navalha trabalha bonito.', 'With that one, the razor does beautiful work.', 'Con esa, la navaja trabaja bonito.', 'Con quella, il rasoio lavora alla grande.', 'Avec celle-là, le rasoir fait du beau travail.'),
    X('Essa pede manutenção toda semana. Fica a dica.', 'That one needs upkeep every week. Just saying.', 'Esa pide mantenimiento cada semana. Te aviso.', 'Questa va curata ogni settimana. Te lo dico.', 'Celle-là demande de l’entretien chaque semaine. Je te préviens.')];
  // ---- as falas do profissional (o Seu Valdir é da velha guarda, a Camila é animada)
  const VEND = {
    bar: {
      oi: [X('Boa! Senta aí que a navalha hoje está afiada.', 'Good! Have a seat, the razor is sharp today.', '¡Bien! Siéntate, que la navaja hoy está afilada.', 'Bene! Siediti, oggi il rasoio è affilato.', 'Bien ! Assieds-toi, le rasoir est bien affûté aujourd’hui.'),
        X('Trinta anos de tesoura. Craque de verdade sai daqui na régua.', 'Thirty years with the scissors. A real star leaves here looking sharp.', 'Treinta años con la tijera. El crack de verdad sale de aquí impecable.', 'Trent’anni di forbici. Un vero campione esce di qui perfetto.', 'Trente ans de ciseaux. Un vrai crack ressort d’ici impeccable.'),
        X('Vi o seu jogo. Agora vamos caprichar no visual da coletiva.', 'I saw your game. Now let’s polish the look for the press conference.', 'Vi tu partido. Ahora cuidemos el look de la rueda de prensa.', 'Ho visto la tua partita. Ora curiamo il look per la conferenza stampa.', 'J’ai vu ton match. Maintenant, on soigne le look pour la conférence de presse.'),
        X('Aqui não tem pressa. Cabelo bom é feito com calma.', 'No rush here. A good haircut takes its time.', 'Aquí no hay prisa. Un buen corte se hace con calma.', 'Qui non c’è fretta. Un buon taglio si fa con calma.', 'Ici, pas de précipitation. Une bonne coupe se fait tranquillement.'),
        X('Pode escolher sem medo. Se não gostar, a gente acerta.', 'Choose without fear. If you don’t like it, we’ll fix it.', 'Elige sin miedo. Si no te gusta, lo arreglamos.', 'Scegli senza paura. Se non ti piace, lo sistemiamo.', 'Choisis sans crainte. Si ça ne te plaît pas, on arrange.')],
      manha: [X('Bom dia! Café passado e cadeira livre.', 'Good morning! Fresh coffee and a free chair.', '¡Buenos días! Café recién hecho y silla libre.', 'Buongiorno! Caffè fresco e sedia libera.', 'Bonjour ! Café frais et fauteuil libre.')],
      tarde: [X('Boa tarde! Chegou na hora certa.', 'Good afternoon! You came at the right time.', '¡Buenas tardes! Llegaste justo a tiempo.', 'Buon pomeriggio! Arrivi proprio al momento giusto.', 'Bon après-midi ! Tu tombes à pic.')],
      noite: [X('Boa noite! Último corte do dia é sempre o melhor.', 'Good evening! The last cut of the day is always the best.', '¡Buenas noches! El último corte del día siempre es el mejor.', 'Buonasera! L’ultimo taglio della giornata è sempre il migliore.', 'Bonsoir ! La dernière coupe de la journée est toujours la meilleure.')],
      prova: [X('Hum, esse combina com o formato do seu rosto.', 'Hmm, that one suits your face shape.', 'Mmm, ese va con la forma de tu cara.', 'Mmm, questo si adatta alla forma del tuo viso.', 'Hmm, celle-là va bien avec la forme de ton visage.'),
        X('Esse é clássico. Nunca sai de moda.', 'That one’s a classic. Never goes out of style.', 'Ese es clásico. Nunca pasa de moda.', 'Questo è un classico. Non passa mai di moda.', 'Celle-là, c’est un classique. Jamais démodée.'),
        X('Ousado! Gostei.', 'Bold! I like it.', '¡Atrevido! Me gusta.', 'Audace! Mi piace.', 'Audacieux ! J’aime.')],
      compra: [X('Pronto, chefe. Olha esse espelho!', 'Done, boss. Look in that mirror!', 'Listo, jefe. ¡Mira ese espejo!', 'Fatto, capo. Guarda lo specchio!', 'Voilà, chef. Regarde-toi dans le miroir !'),
        X('Na régua. Pode dar entrevista agora.', 'Sharp. You can give interviews now.', 'Impecable. Ya puedes dar entrevistas.', 'Perfetto. Ora puoi rilasciare interviste.', 'Impeccable. Tu peux donner des interviews maintenant.'),
        X('Esse corte vai aparecer na televisão, pode apostar.', 'This cut is going to be on TV, you can bet on it.', 'Este corte va a salir en la tele, apuesta.', 'Questo taglio finirà in TV, scommettiamo.', 'Cette coupe va passer à la télé, parole.')],
      semGrana: [X('Esse fica para o próximo salário, campeão.', 'That one will have to wait for the next paycheck, champ.', 'Ese queda para el próximo sueldo, campeón.', 'Questo aspetta il prossimo stipendio, campione.', 'Celle-là attendra la prochaine paie, la star.')],
      tchau: [X('Volte sempre. A cadeira é sua.', 'Come back anytime. The chair is yours.', 'Vuelve siempre. La silla es tuya.', 'Torna quando vuoi. La sedia è tua.', 'Reviens quand tu veux. Le fauteuil est à toi.'), X('Até a próxima. E faz gol, hein!', 'See you next time. And score some goals!', 'Hasta la próxima. ¡Y mete goles, eh!', 'Alla prossima. E segna, eh!', 'À la prochaine. Et marque des buts, hein !')],
    },
    sal: {
      oi: [X('Oi, amor! Vem, senta aqui que hoje a gente arrasa.', 'Hi, dear! Come sit here, today we’re going to rock it.', '¡Hola, cariño! Ven, siéntate, que hoy lo bordamos.', 'Ciao, tesoro! Vieni, siediti, oggi spacchiamo.', 'Coucou ! Viens t’asseoir, aujourd’hui on assure.'),
        X('Bem-vindo ao Studio Camélia!|Bem-vinda ao Studio Camélia!', 'Welcome to Camellia Studio!|Welcome to Camellia Studio!', '¡Bienvenido al Estudio Camelia!|¡Bienvenida al Estudio Camelia!', 'Benvenuto allo Studio Camelia!|Benvenuta allo Studio Camelia!', 'Bienvenue au Studio Camélia !|Bienvenue au Studio Camélia !'),
        X('Tenho umas ideias lindas para o seu cabelo. Bora ver?', 'I’ve got some lovely ideas for your hair. Shall we look?', 'Tengo unas ideas lindas para tu pelo. ¿Vemos?', 'Ho delle idee bellissime per i tuoi capelli. Vediamo?', 'J’ai de super idées pour tes cheveux. On regarde ?'),
        X('Aqui cada corte é feito sob medida. Pode escolher à vontade.', 'Every cut here is made to measure. Choose freely.', 'Aquí cada corte es a medida. Elige con tranquilidad.', 'Qui ogni taglio è su misura. Scegli con calma.', 'Ici, chaque coupe est sur mesure. Choisis librement.'),
        X('Vi você na TV ontem! Agora vamos deixar esse cabelo de capa de revista.', 'I saw you on TV yesterday! Now let’s make this hair magazine-cover worthy.', '¡Te vi en la tele ayer! Ahora dejemos este pelo de portada.', 'Ti ho visto in TV ieri! Ora facciamo dei capelli da copertina.', 'Tu passais à la télé hier ! Maintenant, on fait une coiffure de couverture.')],
      manha: [X('Bom dia! Começar o dia com cabelo novo é outra coisa.', 'Good morning! Starting the day with new hair is something else.', '¡Buenos días! Empezar el día con pelo nuevo es otra cosa.', 'Buongiorno! Iniziare la giornata con capelli nuovi è un’altra cosa.', 'Bonjour ! Commencer la journée avec une nouvelle coiffure, ça change tout.')],
      tarde: [X('Boa tarde! Tem um cafezinho ali, viu?', 'Good afternoon! There’s some coffee over there, okay?', '¡Buenas tardes! Hay un cafecito allí, ¿eh?', 'Buon pomeriggio! C’è un caffè lì, eh?', 'Bon après-midi ! Il y a du café là-bas, hein ?')],
      noite: [X('Boa noite! Ainda dá tempo de sair daqui deslumbrante.', 'Good evening! There’s still time to leave here stunning.', '¡Buenas noches! Aún hay tiempo de salir de aquí deslumbrante.', 'Buonasera! C’è ancora tempo per uscire di qui da favola.', 'Bonsoir ! Il est encore temps de repartir avec une allure folle.')],
      prova: [X('Ai, que lindo! Esse valoriza muito o seu rosto.', 'Oh, how pretty! That one really flatters your face.', '¡Ay, qué lindo! Ese te favorece mucho la cara.', 'Che bello! Questo valorizza molto il tuo viso.', 'Oh, trop joli ! Celle-là met vraiment ton visage en valeur.'),
        X('Esse está super em alta.', 'That one is super trendy right now.', 'Ese está súper de moda.', 'Questo va fortissimo adesso.', 'Celle-là est super tendance en ce moment.'),
        X('Hum, tá chique! Combina com tudo.', 'Ooh, it’s chic! Goes with everything.', '¡Mmm, qué elegante! Combina con todo.', 'Mmm, che chic! Sta bene con tutto.', 'Hmm, c’est chic ! Ça va avec tout.')],
      compra: [X('Prontinho! Olha que maravilha!', 'All done! Look how wonderful!', '¡Listo! ¡Mira qué maravilla!', 'Ecco fatto! Guarda che meraviglia!', 'Et voilà ! Regarde comme c’est magnifique !'),
        X('Ficou perfeito. Vai brilhar nas fotos.', 'It’s perfect. You’ll shine in photos.', 'Quedó perfecto. Vas a brillar en las fotos.', 'È perfetto. Brillerai nelle foto.', 'C’est parfait. Tu vas briller sur les photos.'),
        X('Arrasou! Depois manda foto que eu ponho no nosso mural.', 'Stunning! Send me a photo later and I’ll put it on our wall.', '¡Arrasaste! Después mándame una foto y la pongo en nuestro mural.', 'Spettacolo! Poi mandami una foto e la metto sulla nostra bacheca.', 'Sublime ! Envoie-moi une photo et je la mets sur notre mur.')],
      semGrana: [X('Esse fica para a próxima, tá? Tem outros lindos também.', 'That one’s for next time, okay? There are other lovely ones too.', 'Ese queda para la próxima, ¿sí? Hay otros lindos también.', 'Questo alla prossima, va bene? Ce ne sono altri bellissimi.', 'Celle-là pour la prochaine fois, d’accord ? Il y en a d’autres très jolies.')],
      tchau: [X('Volta logo, viu? Beijo!', 'Come back soon, okay? Kisses!', 'Vuelve pronto, ¿eh? ¡Besos!', 'Torna presto, eh? Baci!', 'Reviens vite, hein ? Bisous !'), X('Tchau, lindeza! Arrasa no próximo jogo.', 'Bye, gorgeous! Rock the next game.', '¡Chau, belleza! Arrasa en el próximo partido.', 'Ciao, bellezza! Spacca alla prossima partita.', 'Salut, beauté ! Assure au prochain match.')],
    },
  };
  const FALA_JOG = [X('Caramba, ficou muito bom!', 'Wow, that looks really good!', '¡Caramba, quedó muy bien!', 'Caspita, è venuto benissimo!', 'Waouh, c’est vraiment réussi !'),
    X('Ficou brabo!', 'Looks awesome!', '¡Quedó brutal!', 'È venuto fortissimo!', 'C’est trop stylé !'), X('Agora sim! Pronto para os flashes.|Agora sim! Pronta para os flashes.', 'Now we’re talking! Ready for the cameras.|Now we’re talking! Ready for the cameras.', '¡Ahora sí! Listo para los flashes.|¡Ahora sí! Lista para los flashes.', 'Ora sì! Pronto per i flash.|Ora sì! Pronta per i flash.', 'Là, oui ! Prêt pour les flashs.|Là, oui ! Prête pour les flashs.')];

  // o som da tesoura (o mesmo estalo duplo da barbearia do Toninho, com o áudio do jogo)
  function somTesoura() {
    const A = typeof Som !== 'undefined' && Som.audio && !Som.mudo ? Som.audio : null; if (!A) return;
    try {
      const c = A.ctx, t = c.currentTime, n = Math.floor(c.sampleRate * 0.05), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      for (const dt of [0, 0.09]) { const sr = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); sr.buffer = b; f.type = 'highpass'; f.frequency.value = 3200; g.gain.value = 0.18; sr.connect(f); f.connect(g); g.connect(A.mestre); sr.start(t + dt); }
    } catch (e) { /* sem som */ }
  }

  function criar(C) {
    const api = C.api, S = api.S, T = C.T, t = C.t, M = C.M;
    const L = { R: null, rs: null, painel: null, prof: null, antes: null, falaV: '', fios: [], cortando: false, tCorte: 0, tesRz: 0.9 };   // tesRz: as lâminas de pé, rente à nuca (medido)
    const som = () => { try { api.som(); } catch (e) { /* sem som */ } };
    const ap = () => (PERSONAGEM.aparencia || (PERSONAGEM.aparencia = {}));
    // (8.0.12) quem está na cadeira: o jogador ('eu') ou quem mora junto e veio junto ('par', L.par)
    const parJ = () => { const p = C.parCasa ? C.parCasa() : null; return p && M.junto === p.id && M.comp && M.comp.ator() ? p : null; };
    const ehPar = () => L.quem === 'par' && !!L.par, femPar = (p) => !NPC_HOMEM[p.id];
    const apCad = () => (ehPar() && C.apPar ? C.apPar(L.par.id) || ap() : ap());
    const cortesPar = () => { const m = C.mt(); m.cortesPar = m.cortesPar || {}; const q = m.cortesPar[L.par.id] || (m.cortesPar[L.par.id] = { estilo: null, estiloNome: null, lista: [] }); if (!Array.isArray(q.lista)) q.lista = []; return q; };
    const mil = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
    const meus = () => { if (ehPar()) return cortesPar().lista; const m = C.mt(); return (m.cortes = m.cortes || []); };
    const idx = (n) => (typeof ESTILOS_CABELO !== 'undefined' ? ESTILOS_CABELO.findIndex((x) => x && x.nome === n) : -1);
    const daCasa = (vit) => { const g = ehPar() ? (femPar(L.par) ? 'F' : 'M') : vit === 'bar' ? 'M' : 'F'; return typeof ESTILOS_CABELO !== 'undefined' ? ESTILOS_CABELO.map((x, i) => i).filter((i) => ESTILOS_CABELO[i] && ESTILOS_CABELO[i].metro === g) : []; };   // (8.0.12) para o par: os cortes do gênero dele(a)
    const ult = {}, semRepetir = (Lp, k) => { const ops = Lp.length > 1 ? Lp.filter((x) => x !== ult[k]) : Lp, r = pick(ops); ult[k] = r; return r; };
    const falaV = (ev) => t(semRepetir(VEND[L.rs.vit][ev], L.rs.vit + ev));

    // ---------------------------------------------------------------- A PIXEL ART DO CORTE (40 x 48): o rosto e o cabelo de frente
    // Cada caixa do corte vira os seus 8 cantos (com os cantos tortos e o giro XYZ, como o jogo.js monta), projetados de frente
    // (o +z da cabeça é a esquerda de quem olha); o contorno dos 8 pontos é pintado. As de trás (centro em x < 0) antes do rosto.
    const cache = new Map();
    function iconeCorte(i) {
      const H = ESTILOS_CABELO[i], A = apCad(), cor = (H && H.cor) || A.cabelo || '#3B2416', pele = A.pele || '#C99A77', k = i + '|' + cor + '|' + pele;
      if (cache.has(k)) return cache.get(k);
      const cv = document.createElement('canvas'); cv.width = 40; cv.height = 48; const g = cv.getContext('2d', { willReadFrequently: true });
      const E = 42, SX = (z) => 20 - z * E, SY = (y) => (2.3 - y) * E;   // 42 px por metro: a cabeça com 21 px (o cabelo bem longo passa da borda de baixo)
      const tom = (h, f) => { const n = parseInt(String(h).slice(1), 16), c = (q) => { const v = (n >> q) & 255; return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); }; return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')'; };
      const mist = (a, b, f) => { const x = parseInt(String(a).slice(1), 16), y = parseInt(String(b).slice(1), 16), c = (q) => Math.round(((x >> q) & 255) * (1 - f) + ((y >> q) & 255) * f); return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')'; };
      const pontos = (b) => {
        const [w, h, d, x, y, z, , gx, gy, gz, ct] = b, ok = Array.isArray(ct) && ct.length === 24, P = [];
        const ax = (gx || 0) * Math.PI / 180, ay = (gy || 0) * Math.PI / 180, az = (gz || 0) * Math.PI / 180;
        const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
        for (let q = 0; q < 8; q++) {
          let px = ok ? ct[q * 3] * w : ((q & 1) ? 0.5 : -0.5) * w, py = ok ? ct[q * 3 + 1] * h : ((q & 2) ? 0.5 : -0.5) * h, pz = ok ? ct[q * 3 + 2] * d : ((q & 4) ? 0.5 : -0.5) * d;
          let t1 = px * cz - py * sz, t2 = px * sz + py * cz; px = t1; py = t2;          // Euler 'XYZ' do three.js: primeiro Z, depois Y, depois X
          t1 = px * cy + pz * sy; t2 = -px * sy + pz * cy; px = t1; pz = t2;
          t1 = py * cx - pz * sx; t2 = py * sx + pz * cx; py = t1; pz = t2;
          P.push([SX(z + pz), SY(y + py)]);
        }
        P.sort((a, c) => a[0] - c[0] || a[1] - c[1]);                                    // contorno convexo (cadeia monótona)
        const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], hi = [];
        for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
        for (let q = P.length - 1; q >= 0; q--) { const p = P[q]; while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
        return lo.slice(0, -1).concat(hi.slice(0, -1));
      };
      const caixa = (b, sombra) => { const m = b[6], P = pontos(b); if (P.length < 3) return;
        g.fillStyle = typeof m === 'string' ? m : m ? mist(cor, pele, Math.min(0.85, m)) : sombra ? tom(cor, -0.25) : cor;
        g.beginPath(); g.moveTo(Math.round(P[0][0]), Math.round(P[0][1])); for (let q = 1; q < P.length; q++) g.lineTo(Math.round(P[q][0]), Math.round(P[q][1])); g.closePath(); g.fill(); };
      const cx = (H && H.caixas) || [], tras = cx.filter((b) => b[3] < 0), frente = cx.filter((b) => b[3] >= 0);
      for (const b of tras) caixa(b, true);                                              // o que fica atrás da cabeça (mais escuro)
      const x0 = Math.round(SX(0.25)), y0 = Math.round(SY(1.9)), wr = Math.round(0.5 * E), hr = Math.round(0.5 * E);
      g.fillStyle = pele; g.fillRect(x0, y0, wr, hr);                                     // o rosto
      if (H && H.t !== 0 && (H.caixas || []).length) { g.fillStyle = cor; g.fillRect(x0, y0, wr, 2); }   // a linha do cabelo pintada na testa
      const ol = Math.round(wr * 0.24), lb = Math.round(wr * 0.36); g.fillStyle = '#1c140f'; g.fillRect(x0 + ol, Math.round(SY(1.7)), 2, 2); g.fillRect(x0 + wr - ol - 2, Math.round(SY(1.7)), 2, 2);
      g.fillStyle = tom(pele, -0.35); g.fillRect(x0 + lb, Math.round(SY(1.53)), wr - 2 * lb, 1);
      for (const b of frente) caixa(b, false);                                           // o topo e as laterais por cima
      const im = g.getImageData(0, 0, 40, 48), d = im.data, cheio = (x, y) => x >= 0 && y >= 0 && x < 40 && y < 48 && d[(y * 40 + x) * 4 + 3] > 100, borda = [];
      for (let y = 0; y < 48; y++) for (let x = 0; x < 40; x++) if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) borda.push(x, y);
      for (let q = 0; q < d.length; q += 4) if (d[q + 3] > 0) d[q + 3] = d[q + 3] > 100 ? 255 : 0;   // sem meio-tom: pixel art
      for (let q = 0; q < borda.length; q += 2) { const o = (borda[q + 1] * 40 + borda[q]) * 4; d[o] = 12; d[o + 1] = 20; d[o + 2] = 32; d[o + 3] = 255; }
      g.putImageData(im, 0, 0); if (cache.size > 120) cache.clear(); cache.set(k, cv); return cv;
    }
    const copia = (cv) => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };

    // ---- o corte na cabeça dele (provar não mexe no save; o save só muda ao comprar ou usar)
    // (8.0.12) o par na cadeira: o boneco é refeito com o corte (M.provaCorte) e senta de novo
    function sentaPar(A) { const c = L.rs && L.rs.cadeira; if (!A || !c) return; A.tipo = 'cena'; A.rota = null; A.sentado = true; A.assento = c.h; A.x = c.x; A.z = c.z; A.y = 0; A.yaw = A.yawAlvo = C.NORTE; A.andando = false; }
    function refazPar() { if (!M.comp) return; const A = M.comp.refazerAtor(null); sentaPar(A); }
    function vestir(i) {
      if (ehPar()) { const H = ESTILOS_CABELO[i]; M.provaCorte = { id: L.par.id, estilo: i, estiloNome: H && H.cosmetico ? H.nome : null }; refazPar(); return; }
      const A = ap(); A.estilo = i; const H = ESTILOS_CABELO[i]; if (H && H.cosmetico) A.estiloNome = H.nome; else delete A.estiloNome; try { api.refazerJogador(); } catch (e) { console.warn('[Salão] refazer:', e); } }
    function voltar() { if (ehPar()) { M.provaCorte = null; refazPar(); return; } if (!L.antes) return; const A = ap(); A.estilo = L.antes.estilo; if (L.antes.estiloNome) A.estiloNome = L.antes.estiloNome; else delete A.estiloNome;
      if (L.antes.barba != null) { A.barba = L.antes.barba; if (L.antes.barbaNome) A.barbaNome = L.antes.barbaNome; else delete A.barbaNome; }   // (8.0.14) e a barba de antes
      try { api.refazerJogador(); } catch (e) { /* nada */ } }
    // (8.0.14) A BARBA: só o jogador (masculino) e só na Navalha de Ouro. Provar troca a barba dele (o corte volta ao de antes)
    const comBarba = () => !ehPar() && !!L.rs && L.rs.vit === 'bar' && PERSONAGEM.genero !== 'F' && typeof ESTILOS_BARBA !== 'undefined';
    const idxB = (n) => ESTILOS_BARBA.findIndex((x) => x && x.nome === n);
    const barbasCasa = () => ESTILOS_BARBA.map((x, i) => i).filter((i) => ESTILOS_BARBA[i] && ESTILOS_BARBA[i].metro === 'M');
    const minhasB = () => { const m = C.mt(); return (m.barbas = m.barbas || []); };
    function vestirB(i) { const A = ap(); A.barba = i; const H = ESTILOS_BARBA[i]; if (H && H.cosmetico) A.barbaNome = H.nome; else delete A.barbaNome; try { api.refazerJogador(); } catch (e) { console.warn('[Salão] barba:', e); } }
    // o ícone da barba: o rosto dele com o corte de agora (o mesmo desenho dos cortes) e a barba por cima, pixel a pixel
    const cacheB = new Map();
    function iconeBarba(i) {
      const A = ap(), Bb = ESTILOS_BARBA[i], cor = A.corBarba || A.cabelo || '#1c140f', pele = A.pele || '#C99A77', k = i + '|' + cor + '|' + pele + '|' + (A.estilo | 0);
      if (cacheB.has(k)) return cacheB.get(k);
      const cv = copia(iconeCorte(L.antes ? (L.antes.estiloNome ? Math.max(0, idx(L.antes.estiloNome)) : L.antes.estilo | 0) : A.estilo | 0)), g = cv.getContext('2d');
      const E = 42, SX = (z) => 20 - z * E, SY = (y) => (2.3 - y) * E, x0 = Math.round(SX(0.25)), y0 = Math.round(SY(1.9)), cs = Math.round(0.5 * E) / 16;
      const rgb = (h) => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }, [pr, pg, pb] = rgb(pele), [br, bgc, bb] = rgb(cor);
      const px = (c, x, y) => { g.fillStyle = c; g.fillRect(Math.floor(x0 + x * cs), Math.floor(y0 + y * cs), Math.ceil(cs), Math.ceil(cs)); };
      if (Bb && Bb.pixels && Bb.pixels.length) {
        for (let y = 0; y < 16; y++) { const ln = Bb.pixels[y] || ''; for (let x = 0; x < 16; x++) { const c = ln[x];
          if (c === '#') px(cor, x, y); else if (c === ':') px('rgb(' + Math.round(pr * 0.55 + br * 0.45) + ',' + Math.round(pg * 0.55 + bgc * 0.45) + ',' + Math.round(pb * 0.55 + bb * 0.45) + ')', x, y);
          else if (c === 's') px('rgb(' + Math.round(pr * 0.7) + ',' + Math.round(pg * 0.7) + ',' + Math.round(pb * 0.7) + ')', x, y); } }
        for (const b of Bb.caixas || []) { if (b[3] < 0.2) continue; const [w, h, d, , y, z] = b; g.fillStyle = cor; g.fillRect(Math.round(SX(z + d / 2)), Math.round(SY(y + h / 2)), Math.max(1, Math.round(d * E)), Math.max(1, Math.round(h * E))); }   // (o volume da frente: queixo, pontas do bigode)
        if (!/#/.test((Bb.pixels[12] || '').slice(6, 10))) { g.fillStyle = 'rgb(' + Math.round(pr * 0.65) + ',' + Math.round(pg * 0.65) + ',' + Math.round(pb * 0.65) + ')'; const lb = Math.round(0.5 * E * 0.36); g.fillRect(x0 + lb, Math.round(SY(1.53)), Math.round(0.5 * E) - 2 * lb, 1); }   // a boca aparece no vão
      }
      if (cacheB.size > 60) cacheB.clear(); cacheB.set(k, cv); return cv;
    }

    // ---------------------------------------------------------------- O PAINEL (a mesma HUD moderna das lojas de roupa)
    //   (8.0.10, revisor-hud) no salão a faixa da fala fica SEMPRE reservada (com a dica quando ninguém fala) e o detalhe fica fixo
    //   fora da lista: a grade não pula sob o dedo e a rolagem não volta ao topo a cada prova. Em tela baixa, o detalhe vira uma linha.
    function cssSalao() {
      if (document.getElementById('slCss')) return; const st = document.createElement('style'); st.id = 'slCss';
      st.textContent = '#rmP.sl .fala{display:block;min-height:32px;box-sizing:border-box;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#rmP.sl .fala.dica{color:#d8dee6;border-left-color:#3c5a7c}'
        + '#rmP.sl .det{flex:none;margin:0 10px 6px;min-height:110px;box-sizing:border-box}#rmP.sl .det.nada{align-items:center;justify-content:center;color:#d8dee6}'
        + '@media (max-height:430px){#rmP.sl .fala{min-height:28px;-webkit-line-clamp:1;padding:4px 8px}#rmP.sl .det{min-height:0;padding:4px 6px;align-items:center}#rmP.sl .det canvas{width:40px;height:48px}#rmP.sl .det .tx{flex-direction:row;align-items:center;gap:6px}#rmP.sl .det b{flex:1;min-width:0;white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}#rmP.sl .det .pr{display:none}#rmP.sl .det .bs{flex:none}#rmP.sl .det.nada{display:none}}';
      document.head.appendChild(st);
    }
    // a câmera do espelho com o painel: quanto mais largo o painel (tela estreita), mais o alvo vai para a direita da tela (o cabelo fica livre)
    function camPainel(raiz) {
      const rs = L.rs, c = rs.cam; let f = 0.4; try { f = raiz.offsetWidth / Math.max(1, innerWidth); } catch (e) { /* nada */ }
      const dx = c.tx - c.px, dz = c.tz - c.pz, n = Math.hypot(dx, dz) || 1, k = Math.max(0, f - 0.4) * 2.6;   // direita da tela = (-dz, dx)
      api.camCena({ px: c.px, py: c.py, pz: c.pz, tx: c.tx - (dz / n) * k, ty: c.ty, tz: c.tz + (dx / n) * k });
    }
    function abrirPainel() {
      const U = M.roupas && M.roupas._ui; if (!U) return Promise.resolve(null); U.css(); cssSalao();
      const { el, bt } = U, rs = L.rs, vit = rs.vit, comB = comBarba();
      return new Promise((fim) => {
        const raiz = el('div'); raiz.id = 'rmP'; raiz.className = 'sl'; const tp = el('div', 'tp'), h = el('h3', null, T(NOME[vit])), gr = el('span', 'gr'), fala = el('div', 'fala'), abas = el('div', 'abas'), det = el('div', 'det'), corpo = el('div', 'corpo'), msg = el('div', 'msg');
        const out = { comprou: null }; let aba = 'cat', sel = null;                // sel = { k: 'c' (corte) ou 'b' (barba), i }
        const dica = () => (ehPar() ? t(TX.toquePar, L.par.nome) : T(aba === 'barb' ? TX.toqueB : TX.toque));
        const dizer = (txt) => { fala.innerHTML = ''; fala.className = 'fala'; fala.style.display = txt ? '' : 'none'; if (!txt) return;   /* (8.0.48, pedido do Herick) sem fala a faixa some: "Toque num corte para ver" não aparece mais */ fala.appendChild(el('b', null, PROF[vit] + ':')); fala.appendChild(document.createTextNode(' ' + txt)); };
        const Pn = { raiz, dizer, fechar: () => { if (L.painel !== Pn) return; L.painel = null; raiz.remove(); fim(out); } }; L.painel = Pn;
        tp.append(h, gr, bt(T(TX.fechar), Pn.fechar)); raiz.append(tp, fala, abas, det, corpo, msg); dizer('');
        // (revisor-desempenho) a grade é montada uma vez por aba; tocar num item só troca a marca da célula e refaz o detalhe
        const chave = (it) => (it ? it.k + it.i : ''), cels = new Map();
        const usoI = L.antes ? (L.antes.estiloNome ? idx(L.antes.estiloNome) : L.antes.estilo) : -1, usoB = L.antes && L.antes.barba != null ? (L.antes.barbaNome ? idxB(L.antes.barbaNome) : L.antes.barba | 0) : -1;
        const origB = () => { const o = C.mt().barbaOriginal; return o ? (o.barbaNome ? idxB(o.barbaNome) : o.barba | 0) : -1; };
        const temBarba = () => !ehPar() && PERSONAGEM.genero !== 'F' && usoB > 0;   // (8.4.2, pedido do Herick) quem está de barba acha o "Tirar a barba" em todo salão, no começo dos cortes e das barbas
        const temB = (i) => i === 0 || i === origB() || (ESTILOS_BARBA[i] && minhasB().includes(ESTILOS_BARBA[i].nome));
        const tem = (it) => (it.k === 'c' ? meus().includes(ESTILOS_CABELO[it.i].nome) : temB(it.i));
        const usando = (it) => (it.k === 'c' ? it.i === usoI : it.i === usoB);
        const preco = (it) => (it.k === 'c' ? PRECO[ESTILOS_CABELO[it.i].nome] || 1500 : PRECO_B[ESTILOS_BARBA[it.i].nome] || 1200);
        const nomeDe = (it) => { if (it.k === 'c') { const H = ESTILOS_CABELO[it.i]; return H.metro ? T(H.nome) : T(ehPar() ? TX.origPar : TX.original); } const Bb = ESTILOS_BARBA[it.i]; return Bb.metro ? T(Bb.nome) : it.i === 0 ? T(usoB > 0 ? TX.tiraBarba : TX.semBarba) : T(TX.barbaOrig); };
        const icone = (it) => copia(it.k === 'c' ? iconeCorte(it.i) : iconeBarba(it.i));
        function escolher(it) {
          const a = cels.get(chave(sel)); if (a) a.classList.remove('sel'); const troca = !sel || sel.k !== it.k; sel = it; const b = cels.get(chave(it)); if (b) b.classList.add('sel');
          msg.textContent = '';
          if (it.k === 'c') { if (troca && (comB || temBarba())) voltar(); vestir(it.i); } else { if (troca) voltar(); vestirB(it.i); }   // (8.0.14) prova uma coisa por vez: o corte OU a barba
          if (aba !== 'suas' && !ehPar() && !(it.k === 'b' && it.i === 0) && Math.random() < 0.7) dizer(it.k === 'b' && Math.random() < 0.6 ? t(semRepetir(PROVA_B, 'provaB')) : falaV('prova'));   // (as falas de prova são para o jogador)
          detalhe();
        }
        async function comprar() {
          const it = sel, pr = preco(it); if (!C.pagar(pr)) { msg.textContent = T(TX.semGrana); dizer(falaV('semGrana')); return; }
          const m = C.mt();
          if (it.k === 'b') { const Bb = ESTILOS_BARBA[it.i]; if (!minhasB().includes(Bb.nome)) minhasB().push(Bb.nome); if (!m.barbaOriginal && L.antes) m.barbaOriginal = { barba: L.antes.barba | 0, barbaNome: L.antes.barbaNome || null }; out.comprou = { k: 'b', i: it.i, nome: Bb.nome }; }
          else {
            const H = ESTILOS_CABELO[it.i]; if (!meus().includes(H.nome)) meus().push(H.nome);
            if (ehPar()) { const q = cortesPar(); if (!q.orig && L.antes) q.orig = { estilo: L.antes.estilo, estiloNome: L.antes.estiloNome || null }; }
            else if (!m.corteOriginal && L.antes) m.corteOriginal = { estilo: L.antes.estilo, estiloNome: L.antes.estiloNome || null };
            out.comprou = { k: 'c', i: it.i, nome: H.nome };
          }
          try { Espectros.mover('confiante', 1, it.k === 'b' ? 'barba nova' : 'corte novo'); } catch (e) { /* ok */ }
          Pn.fechar();
        }
        function usar() { if (sel.k === 'b' && sel.i === 0 && usoB > 0 && !C.mt().barbaOriginal) C.mt().barbaOriginal = { barba: L.antes.barba | 0, barbaNome: L.antes.barbaNome || null }; out.comprou = { k: sel.k, i: sel.i, nome: sel.k === 'c' ? (ESTILOS_CABELO[sel.i] || {}).nome || '' : (ESTILOS_BARBA[sel.i] || {}).nome || '', usar: true }; Pn.fechar(); }
        function detalhe() {
          det.innerHTML = ''; det.className = 'det' + (sel ? '' : ' nada');
          det.style.display = sel ? '' : 'none'; if (!sel) return;   // (8.0.48, pedido do Herick) o quadro do detalhe só existe depois de tocar num corte (como no estúdio de tatuagem); a grade fica com o espaço todo
          const tx = el('div', 'tx'), dono = aba === 'suas' || tem(sel), uso = usando(sel), pr = mil(preco(sel));
          det.appendChild(icone(sel)); tx.appendChild(el('b', null, nomeDe(sel)));
          tx.appendChild(el('span', 'pr', dono ? (ehPar() ? t(TX.ehSeuPar, L.par.nome) : T(TX.ehSeu)) : t(TX.fk, pr)));
          const bs = el('div', 'bs');
          if (uso) { const b = bt(T(TX.usando), () => {}, 'on'); b.disabled = true; bs.appendChild(b); } else if (dono) bs.appendChild(bt(T(sel.k === 'b' && sel.i === 0 ? TX.tiraBarba : TX.usar) + ' · ' + T(TX.deGraca), usar, 'pri')); else bs.appendChild(bt(T(sel.k === 'b' ? TX.fazer : TX.cortar) + ' · ' + pr, comprar, 'pri'));
          tx.appendChild(bs); det.appendChild(tx);
        }
        function desenha() {
          gr.textContent = t(TX.fk, mil(C.dd().fakes | 0)); abas.innerHTML = ''; corpo.innerHTML = ''; cels.clear();
          const LA = [['cat', T(TX.catalogo)]]; if (comB) LA.push(['barb', T(TX.barbas)]); LA.push(['suas', ehPar() ? t(TX.seusPar, String(L.par.nome).toUpperCase()) : T(comB ? TX.visual : TX.seus)]);
          for (const [k, rot] of LA) abas.appendChild(bt(rot, () => { if (aba === k) return; aba = k; sel = null; voltar(); desenha(); dizer(''); corpo.scrollTop = 0; }, aba === k ? 'on' : ''));
          detalhe();
          let its;
          if (aba === 'cat') its = daCasa(vit).map((i) => ({ k: 'c', i }));
          else if (aba === 'barb') its = barbasCasa().map((i) => ({ k: 'b', i }));
          else {
            let ids = meus().map(idx).filter((i) => i >= 0);
            const o = ehPar() ? cortesPar().orig : C.mt().corteOriginal, io = o ? (o.estiloNome ? idx(o.estiloNome) : o.estilo) : null; if (io != null && io >= 0 && !ids.includes(io)) ids = [io].concat(ids);
            its = ids.map((i) => ({ k: 'c', i }));
            if (comB) { const bs = [0]; const ob = origB(); if (ob > 0) bs.push(ob); for (const n of minhasB()) { const i = idxB(n); if (i > 0 && !bs.includes(i)) bs.push(i); } its = its.concat(bs.map((i) => ({ k: 'b', i }))); }   // (8.0.14) sem barba, a de antes e as compradas
          }
          if (temBarba() && !its.some((x) => x.k === 'b' && x.i === 0)) its = [{ k: 'b', i: 0 }].concat(its);   // (8.4.2)
          const g = el('div', 'grade');
          for (const it of its) {
            const seu = tem(it), b = el('button', 'cel' + (chave(it) === chave(sel) ? ' sel' : '') + (seu ? ' tem' : '') + (usando(it) ? ' uso' : '')); b.type = 'button';
            b.appendChild(icone(it)); b.appendChild(el('span', null, nomeDe(it)));
            const ehS = ehPar() ? t(TX.ehSeuPar, L.par.nome) : T(TX.ehSeu), compravel = it.k === 'c' ? !!ESTILOS_CABELO[it.i].metro : !!ESTILOS_BARBA[it.i].metro;
            b.appendChild(el('em', null, aba === 'suas' || (it.k === 'b' && it.i === 0) ? (compravel ? ehS : T(TX.deGraca)) : seu ? ehS : t(TX.fk, mil(preco(it)))));
            b.onclick = () => { som(); if (chave(it) !== chave(sel)) escolher(it); }; g.appendChild(b); cels.set(chave(it), b);
          }
          if (!its.length && aba === 'suas' && ehPar()) g.appendChild(el('p', 'dica', t(TX.vazioPar, L.par.nome)));   // (8.0.12) a aba do par ainda vazia
          corpo.appendChild(g);
        }
        C.raiz().appendChild(raiz); desenha(); camPainel(raiz);
      });
    }

    // ---------------------------------------------------------------- A SESSÃO NA CADEIRA
    const lado = () => (L.rs && L.rs.cam && L.rs.cam.px > L.rs.cadeira.x ? -1 : 1);   // (8.1.2) a planta espelhada (paisMetro.js): o profissional fica do outro lado da cadeira
    function poeProf() {                                                   // o profissional atrás da cadeira, olhando para o jogador (e para o espelho)
      const rs = L.rs; try { const f = rs.vit === 'sal', PS = M.pais, sm = rs.vit === 'bar' ? 517 : 529, corS = (l) => (PS ? l.map(PS.corV) : l), A2 = api.criarNPCFixo(api.apFixa(PS ? PS.semente(sm, 'mtAt') : sm, f ? 'F' : 'M'), f, 1, corS(rs.vit === 'bar' ? ['#1c1c1f', '#1c1c1f', '#ece6da', '#c9a043'] : ['#c98a96', '#2a2a2e', '#f4f4f0', '#d97a96']));   // (8.1.2) a mesma pessoa que estava no balcão, no país que for
        // a tesoura e o pente: na frente da mão, presos no antebraço, como na barbearia do Toninho
        try {
          const naPonta = (braco, malha, rec) => { const ant = braco.cotovelo || braco; malha.position.set(0, -0.65 + (rec || 0) - (braco.cotovelo ? braco.cotovelo.position.y : 0), 0); malha.visible = false; ant.add(malha); return malha; };
          const Gt = new api.Geo(); Gt.box(0.075, 0.035, 0.035, '#1c1c1f', 0, -0.0175, 0); Gt.box(0.04, 0.26, 0.03, '#eef2f6', -0.022, -0.16, 0); Gt.box(0.04, 0.26, 0.03, '#c4cad2', 0.022, -0.16, 0.006);   // (no salão, um pouco maiores e mais claras: aparecem contra o cabelo escuro)
          const Gp = new api.Geo(); Gp.box(0.04, 0.2, 0.016, '#e6e1d8', 0, -0.1, 0); for (let k = 0; k < 6; k++) Gp.box(0.03, 0.01, 0.016, '#e6e1d8', 0.034, -0.025 - k * 0.03, 0);   // o pente claro (contra o cabelo escuro)
          L.tesoura = naPonta(A2.m.bracoD, Gt.malha(api.MAT), 0.06); L.pente = naPonta(A2.m.bracoE, Gp.malha(api.MAT));   // a tesoura 6 cm para dentro da mão (o cabo na mão)
        } catch (e) { L.tesoura = L.pente = null; }
        const c = rs.cadeira; A2.x = c.x + 0.6 * lado(); A2.z = c.z + 0.75; A2.y = 0; A2.yaw = A2.yawAlvo = C.NORTE; A2.tipo = 'parado'; L.prof = A2;   // atrás da cadeira, do lado (a câmera do espelho quase não o vê)
        // (revisor-rotinas) o profissional É quem estava no balcão: o do balcão some durante a sessão e as falas saem de trás da cadeira
        const s = S(), at = s.falantesExtra && s.falantesExtra.mtAt; s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.mtProf = { A: A2, nome: M.pais ? M.pais.nomes(PROF[rs.vit]) : PROF[rs.vit], voz: at ? at.voz | 0 : 0 };
        if (at && at.A && at.A.m) { at.A.m.raiz.visible = false; if (at.A.blob) at.A.blob.visible = false; L.atOculto = at.A; }
      } catch (e) { L.prof = null; }
    }
    function tiraProf() {
      const s = S(); if (s.falantesExtra) delete s.falantesExtra.mtProf;
      if (L.atOculto) { try { L.atOculto.m.raiz.visible = true; if (L.atOculto.blob) L.atOculto.blob.visible = true; } catch (e) { /* nada */ } L.atOculto = null; }
      L.cortando = false; for (const f of L.fios) if (f.m.parent) f.m.parent.remove(f.m); L.fios = [];
      if (L.prof) { try { api.descartarPessoa(L.prof); } catch (e) { /* nada */ } L.prof = null; } L.tesoura = L.pente = null;
    }
    const quemFala = () => (L.prof && S().falantesExtra && S().falantesExtra.mtProf ? 'mtProf' : 'mtAt');
    function sentar() { const s = S(), J = s.jog, c = L.rs.cadeira; L.naCadeira = true; J.sentado = true; J.assento = c.h; J.x = c.x; J.z = c.z; J.y = 0; J.yaw = J.yawAlvo = C.NORTE; J.andando = J.correndo = false; J.rota = null; }
    // (8.0.12) o par: o corte fica gravado (metro.cortesPar) e o boneco é refeito; depois ela/ele levanta e volta a andar junto
    function fixarPar(i) { const H = ESTILOS_CABELO[i], q = cortesPar(); q.estilo = i; q.estiloNome = H && H.cosmetico ? H.nome : null; M.provaCorte = null; refazPar(); }
    function levantarPar() { const c = L.rs.cadeira, A = M.comp && M.comp.ator(); L.naCadeira = false; if (A) { A.sentado = false; A.assento = 0; A.x = c.x + 0.7 * lado(); A.z = c.z + 0.75; A.y = 0; A.yaw = A.yawAlvo = C.SUL; A.tipo = 'comp'; } if (M.comp) M.comp.prender(false); }
    function levantar() { const s = S(), J = s.jog, c = L.rs.cadeira; L.naCadeira = false; J.sentado = false; J.assento = 0; J.x = c.x; J.z = c.z + 0.7; J.yaw = J.yawAlvo = C.SUL; }
    async function atender() {
      const rs = L.rs; if (!rs || L.painel) return;
      const h = C.dd().hora, V = VEND[rs.vit], ops = V.oi.concat([pick(h < 12 ? V.manha : h < 18 ? V.tarde : V.noite)]).map((k) => t(k)).filter((x) => x !== L.falaV), oi = pick(ops); L.falaV = oi;
      try { await api.fala('mtAt', oi); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
      // (8.0.12) quem mora junto e veio junto também pode cortar: o vendedor pergunta para quem é
      const pj = parJ(); L.quem = 'eu'; L.par = null;
      if (pj) { const r = await C.card({ tit: T(TX.quem), ops: [{ t: T(TX.eu), pri: true }, { t: pj.nome }, { t: T(TX.cancelar) }] }); if (r !== 0 && r !== 1) return; if (r === 1) { L.quem = 'par'; L.par = pj; } }
      const A = apCad(); L.antes = { estilo: A.estilo, estiloNome: A.estiloNome || null }; if (!ehPar()) { L.antes.barba = A.barba | 0; L.antes.barbaNome = A.barbaNome || null; }   // (8.0.14) a barba de antes também
      let res = null;
      try {
        await api.preto(true, 300); try { api.esconderHud(true); } catch (e) { /* nada */ }
        if (ehPar()) { const c = rs.cadeira, J = S().jog; M.comp.prender(true); sentaPar(M.comp.ator()); L.naCadeira = true; J.sentado = false; J.rota = null; J.x = c.x - 1.25 * lado(); J.z = c.z + 0.95; J.y = 0; J.yaw = J.yawAlvo = Math.atan2(-(c.z - J.z), c.x - J.x); J.andando = false; }   // o jogador em pé do lado, olhando
        else sentar();
        poeProf(); api.camCena(rs.cam); if (M.roupas && M.roupas._L) M.roupas._L.sessao = true; await api.preto(false, 300);
        res = await abrirPainel();
        if (!L.rs) return;                                                 // saiu do salão no meio (o saiu() já desfez a prova)
        if (res && res.comprou && !res.usar) {                             // a cena do corte: o profissional chega, a tela pisca, o corte novo entra
          // o profissional do lado da cadeira, um pouco atrás, virado para a cabeça, com a tesoura e o pente; a câmera por trás e do alto
          //   (a nuca dele, o profissional à direita e a tesoura clara contra o cabelo); a tela pisca no meio e o corte novo entra
          const c = rs.cadeira; await api.preto(true, 250);
          if (L.prof) { L.prof.x = c.x + 0.55 * lado(); L.prof.z = c.z + 0.35; L.prof.yaw = L.prof.yawAlvo = Math.atan2(0.35, -0.55 * lado());   // de lado e um pouco atrás, virado para a cabeça
            if (L.tesoura) L.tesoura.visible = true; if (L.pente) L.pente.visible = true; }
          L.cortando = true; L.tCorte = 0; L.ajustado = false; L.fioCor = res.comprou.k === 'b' ? ap().corBarba || ap().cabelo || '#3B2416' : null; api.camCena({ px: c.x - 0.8 * lado(), py: 2.1, pz: c.z + 2.0, tx: c.x + 0.15 * lado(), ty: 1.5, tz: c.z + 0.1 }); await api.preto(false, 250);   // (8.0.14) os fios da barba têm a cor da barba
          for (let k = 0; k < 5; k++) { somTesoura(); await api.esperar(430); }
          await api.preto(true, 350); if (ehPar()) fixarPar(res.comprou.i); else if (res.comprou.k === 'b') vestirB(res.comprou.i); else vestir(res.comprou.i); C.gravar(); await api.esperar(300); await api.preto(false, 350);
          for (let k = 0; k < 3; k++) { somTesoura(); await api.esperar(380); }
          L.cortando = false; if (L.tesoura) L.tesoura.visible = false; if (L.pente) L.pente.visible = false;
          try { await api.fala(quemFala(), falaV('compra')); if (ehPar()) await api.fala(M.comp.fid, t(REACAO[L.par.id] || REACAO.lucia)); else await api.fala('jog', t(pick(FALA_JOG))); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
        } else if (res && res.comprou && res.usar) { if (ehPar()) fixarPar(res.comprou.i); else if (res.comprou.k === 'b') vestirB(res.comprou.i); else vestir(res.comprou.i); C.gravar(); }
        else voltar();
      } catch (e) { console.warn('[Salão] sessão:', e); voltar(); }
      finally {
        L.antes = null; if (L.painel) L.painel.fechar(); if (M.roupas && M.roupas._L) M.roupas._L.sessao = false;
        if (L.rs) { await api.preto(true, 250); tiraProf(); if (ehPar()) levantarPar(); else levantar(); api.camCena(null); try { api.esconderHud(false); } catch (e) { /* nada */ } await api.preto(false, 250); } else { tiraProf(); api.camCena(null); }
        M.provaCorte = null; L.quem = 'eu'; L.par = null;
      }
      if (!L.rs) return;
      try { await api.fala('mtAt', falaV('tchau')); } catch (e) { /* nada */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
    }
    function entrou(R) { saiu(); L.R = R; L.rs = R.mtSalao || null; L.falaV = ''; }
    function saiu() {
      if (L.painel) L.painel.fechar(); if (L.antes && L.naCadeira) { if (ehPar()) M.provaCorte = null; else voltar(); }   // saiu no meio da prova: volta o corte de antes
      if (L.naCadeira) { if (ehPar()) { if (M.comp) M.comp.prender(false); } else { const J = S().jog; if (J) { J.sentado = false; J.assento = 0; } } L.naCadeira = false; try { api.esconderHud(false); } catch (e) { /* nada */ } }
      L.quem = 'eu'; L.par = null;
      tiraProf(); L.antes = null; L.R = null; L.rs = null;
    }
    // a cada quadro (só na cena do corte): os braços do profissional cortando (os mesmos ângulos do Toninho) e o cabelo caindo
    function tick(dt) {
      const A = L.prof;
      if (L.cortando && A && A.m && L.rs) {
        L.tCorte += dt; const t = L.tCorte, m = A.m;
        m.bracoD.rotation.z = 2.0 + Math.sin(t * 2.2) * 0.05; m.bracoD.rotation.x = 0.15;                 // a tesoura na altura da cabeça de quem está sentado
        m.bracoE.rotation.z = 1.95 + Math.sin(t * 1.7 + 1) * 0.04; m.bracoE.rotation.x = -0.15;             // o pente segurando a mecha
        if (typeof usarCotovelo === 'function') { usarCotovelo(m.bracoD, 0.12, 0.3 + Math.abs(Math.sin(t * 11)) * 0.06); usarCotovelo(m.bracoE, -0.12, 0.3); }   // braço quase esticado: a mão longe do próprio rosto
        // uma vez, no começo: o profissional anda o que falta para a ponta da tesoura ficar encostando no cabelo (o lado do ombro
        //   e a abertura do braço mudam com o boneco; medir é mais certo do que adivinhar)
        if (!L.ajustado && t > 0.05 && L.tesoura) { L.ajustado = true; try {
          const J = S().jog, tp = new THREE.Vector3(), hc = new THREE.Vector3(); L.tesoura.getWorldPosition(tp); J.m.cabeca.getWorldPosition(hc);
          const dx = A.x - J.x, dz = A.z - J.z, n = Math.hypot(dx, dz) || 1, ox = hc.x - J.x, oz = hc.z - J.z;   // (o grupo da sala pode estar deslocado: tudo relativo ao jogador)
          const alvoX = J.x + ox, alvoZ = J.z + oz + 0.34,   // a nuca: ele está virado para o norte, a nuca é o +z (o lado da câmera do corte)
            px = tp.x - hc.x + J.x + ox, pz = tp.z - hc.z + J.z + oz;
          const mx = alvoX - px, mz = alvoZ - pz, ml = Math.hypot(mx, mz); if (ml < 0.6) { A.x += mx; A.z += mz; }
        } catch (e) { /* fica onde está */ } }
        if (L.tesoura) { L.tesoura.rotation.z = L.tesRz || 0; L.tesoura.rotation.x = Math.sin(t * 22) * 0.12; }   // atravessada na mão (as lâminas saem pelo lado do polegar), abrindo e fechando
        L.tFio = (L.tFio || 0) - dt;
        if (L.tFio <= 0 && L.fios.length < 40) {
          L.tFio = 0.08; const c = L.rs.cadeira, cor = L.fioCor || (ESTILOS_CABELO[ap().estilo] || {}).cor || ap().cabelo || '#3B2416';
          const geo = L.geoFio || (L.geoFio = api.guardar(new THREE.BoxGeometry(0.035, 0.012, 0.012))), mat = L.matFio || (L.matFio = api.guardar(new THREE.MeshLambertMaterial({ color: cor })));
          mat.color.set(cor); const g = new THREE.Mesh(geo, mat);
          g.position.set(c.x + (Math.random() - 0.5) * 0.36, c.h + 0.95 + Math.random() * 0.12, c.z + (Math.random() - 0.5) * 0.36); g.rotation.set(Math.random() * 3, Math.random() * 3, 0);
          S().grupo.add(g); L.fios.push({ m: g, vy: -0.2 - Math.random() * 0.4, vx: (Math.random() - 0.5) * 0.3, vz: (Math.random() - 0.5) * 0.3 });
        }
      }
      for (const f of L.fios) { if (f.m.position.y <= 0.012) continue; f.vy -= 2.5 * dt; f.m.position.x += f.vx * dt; f.m.position.z += f.vz * dt; f.m.position.y = Math.max(0.006, f.m.position.y + f.vy * dt); f.m.rotation.z += dt * 4; }
    }
    return { entrou, saiu, tick, atender, iconeCorte, iconeBarba, _L: L, _PRECO: PRECO, _PRECO_B: PRECO_B };
  }

  window.FutebolJS.registrarFase({ id: 'salaoMetro', nome: 'Os salões da cidade grande', nucleoMinimo: '8.0.10', iniciar: async () => {}, criar, _tx: TX });
})();
