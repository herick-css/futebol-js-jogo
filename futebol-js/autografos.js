/* =====================================================================
   FUTEBOL JS · autografos.js · (7.6.19) A CHEGADA NO ESTÁDIO: O TORCEDOR QUE PEDE AUTÓGRAFO (arquivo SEPARADO)
   ---------------------------------------------------------------------
   Num dia de jogo do Brasileirão B (serieb.js), de vez em quando, o ônibus do clube chega ao estádio e um torcedor que está no
   gradil pede um autógrafo: o segurança deixa ele passar pela abertura, ele conta o motivo (o que ele viu de verdade nos seus
   últimos jogos: o hat-trick, o gol de bicicleta, as assistências, a derrota, a seca de gols...), entrega a camisa do clube e o
   jogador ASSINA COM O DEDO (a tela mostra a camisa grande; o traço vai para a camisa de verdade, que o torcedor mostra depois).
   20 situações (ver SIT; (8.0.10) mais 5 só da Série A, com ctx.serie e ctx.aG6): cada uma diz quem pede (criança, adolescente, adulto, idoso), quando ela pode acontecer (pode) e o peso
   no sorteio (as que conversam com os números reais pesam mais). As já vistas esperam as outras saírem antes de voltar.
   A resposta conta: "com carinho" (+1 de popularidade do clube) ou "com pressa" (−1).
   O lugar é montado pelo encaixe do cidade.js para lugares de fora (entrarLugarExtra / sairDoLugar): a cidade fica escondida e
   parada enquanto isso, e o jogador volta para onde estava (o ponto de ônibus) antes da partida.
   Quem chama: serieb.js (partidaDoDia → chegadaEstadio), com cena(api, ctx). Devolve { id, pop }.
   ctx = { nome, fem, h, clube: { nome, sigla, uni, emb }, adv: { nome, uni }, ult: { g, a, nota, perdeu, adv } | null,
           tipoAdv: { bicicleta: 'Time', ... } (o adversário do último gol de cada tipo, nos 3 últimos jogos), temp: { j, g, a },
           seca, parceiro: { nome, fem } | null, vistos: [ids], onibus(): o modelo do ônibus do clube, numero, nomeCamisa }
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const pk = (l) => l[Math.floor(Math.random() * l.length)];
  const cot = (b, ax, az) => { try { usarCotovelo(b, ax, az); } catch (e) { /* sem cotovelo */ } };

  const TX = {
    titulo: X('Autografe a camisa', 'Sign the shirt', 'Autografía la camiseta', 'Autografa la maglia', 'Signe le maillot'),
    sub: X('Arraste o dedo sobre a camisa para assinar.', 'Drag your finger over the shirt to sign it.', 'Arrastra el dedo sobre la camiseta para firmar.', 'Trascina il dito sulla maglia per firmare.', 'Fais glisser ton doigt sur le maillot pour signer.'),
    apagar: X('Apagar', 'Clear', 'Borrar', 'Cancella', 'Effacer'),
    entregar: X('Entregar', 'Hand it back', 'Entregar', 'Restituisci', 'Rendre'),
    mais: X('Assine um pouco mais', 'Sign a little more', 'Firma un poco más', 'Firma ancora un po’', 'Signe encore un peu'),
    responde: X('O que você responde?', 'What do you say?', '¿Qué respondes?', 'Cosa rispondi?', 'Que réponds-tu ?'),
    seg: X('Segurança', 'Security guard', 'Guardia de seguridad', 'Addetto alla sicurezza', 'Agent de sécurité'),
    passa: X('Pode passar. Só um, hein? Rapidinho.', 'Go ahead. Just one, okay? Make it quick.', 'Puedes pasar. Solo uno, ¿eh? Rapidito.', 'Puoi passare. Solo uno, eh? Veloce.', 'Vas-y. Un seul, hein ? Vite fait.'),
    grita: X('{0}! {0}! Aqui! Por favor!', '{0}! {0}! Over here! Please!', '¡{0}! ¡{0}! ¡Aquí! ¡Por favor!', '{0}! {0}! Qui! Per favore!', '{0} ! {0} ! Ici ! S’il te plaît !'),
    toma: X('Pronto. Tá assinada!', 'There you go. All signed!', 'Listo. ¡Ya está firmada!', 'Ecco. È firmata!', 'Voilà. Il est signé !'),
    chegada: X('A chegada ao estádio', 'Arriving at the stadium', 'La llegada al estadio', 'L’arrivo allo stadio', 'L’arrivée au stade'),
    delegacao: X('ACESSO DAS DELEGAÇÕES', 'TEAM ENTRANCE', 'ACCESO DE LAS DELEGACIONES', 'INGRESSO SQUADRE', 'ENTRÉE DES ÉQUIPES'),
    vamos: X('VAMOS, {1}!', 'COME ON, {1}!', '¡VAMOS, {1}!', 'FORZA, {1}!', 'ALLEZ, {1} !'),
  };

  // ------------------------------------------------------------------ AS 20 SITUAÇÕES
  //   quem: menino, menina, teenM, teenF, homem, mulher, idoso, idosa · acomp: quem fica no gradil olhando (pai, mae)
  //   {0} o jogador · {1} o clube · {2} o adversário de hoje · {3} o adversário do lance lembrado · {7} gols na temporada · {9} a nota
  //   "masc|fem": a forma de quando o jogador é homem e de quando é mulher
  const tipoAdv = (tipo) => (c) => !!(c.tipoAdv && c.tipoAdv[tipo]);
  const SIT = [
    // (8.1.1, pedido do Herick) 4 ou 5 gols no último jogo: a torcedora que perdeu a voz (o hat-trick fica só para os 3 gols)
    { id: 'muitosGols', quem: 'teenF', nome: 'Duda', peso: 7, pode: (c) => !!(c.ult && c.ult.g >= 4), v3: (c) => c.ult.adv,
      pede: [X('{0}! Eu vi os {4} gols contra o {3}! {4}! Eu gritei tanto que fiquei sem voz!', '{0}! I saw all {4} goals against {3}! {4}! I screamed so much I lost my voice!', '¡{0}! ¡Vi los {4} goles contra el {3}! ¡{4}! ¡Grité tanto que me quedé sin voz!', '{0}! Ho visto i {4} gol contro il {3}! {4}! Ho urlato così tanto che ho perso la voce!', '{0} ! J’ai vu les {4} buts contre {3} ! {4} ! J’ai tellement crié que j’ai perdu ma voix !'),
        X('Ninguém na escola acredita que eu vou ter o seu autógrafo. Assina aqui?', 'Nobody at school believes I’ll get your autograph. Will you sign here?', 'Nadie en la escuela cree que voy a tener tu autógrafo. ¿Me firmas acá?', 'Nessuno a scuola crede che avrò il tuo autografo. Firmi qui?', 'Personne à l’école ne croit que j’aurai ton autographe. Tu signes ici ?')],
      ops: [X('Assino e escrevo o placar embaixo, pra ninguém duvidar.', 'I’ll sign and write the score underneath, so nobody doubts it.', 'Firmo y escribo el resultado abajo, para que nadie dude.', 'Firmo e scrivo il risultato sotto, così nessuno dubita.', 'Je signe et j’écris le score en dessous, pour que personne ne doute.'),
        X('Tá, mas rapidinho que eu tô cansado.|Tá, mas rapidinho que eu tô cansada.', 'Okay, but quickly, I’m tired.', 'Bueno, pero rapidito que estoy cansado.|Bueno, pero rapidito que estoy cansada.', 'Va bene, ma veloce che sono stanco.|Va bene, ma veloce che sono stanca.', 'D’accord, mais vite, je suis fatigué.|D’accord, mais vite, je suis fatiguée.')],
      re: [X('Com o placar! Agora ninguém pode falar nada!', 'With the score! Now nobody can say a thing!', '¡Con el resultado! ¡Ahora nadie puede decir nada!', 'Con il risultato! Adesso nessuno può dire niente!', 'Avec le score ! Maintenant personne ne peut rien dire !'),
        X('Tá bom... valeu mesmo assim.', 'Okay... thanks anyway.', 'Bueno... gracias igual.', 'Va bene... grazie lo stesso.', 'D’accord... merci quand même.')],
      fim: X('Vou emoldurar! E da próxima vez eu trago um cartaz com o número {4}.', 'I’m framing it! And next time I’ll bring a sign with the number {4}.', '¡La voy a enmarcar! Y la próxima traigo un cartel con el número {4}.', 'La incornicio! E la prossima volta porto un cartello con il numero {4}.', 'Je vais l’encadrer ! Et la prochaine fois j’apporte une pancarte avec le chiffre {4}.') },
    { id: 'hattrick', quem: 'menino', acomp: 'pai', nome: 'Pedrinho', peso: 5, pode: (c) => !!(c.ult && c.ult.g === 3), v3: (c) => c.ult.adv,   // (8.1.1) só 3 (4 e 5 têm a situação deles)
      pede: [X('{0}! {0}! Eu vi os três gols contra o {3}! TRÊS!', '{0}! {0}! I saw the three goals against {3}! THREE!', '¡{0}! ¡{0}! ¡Vi los tres goles contra el {3}! ¡TRES!', '{0}! {0}! Ho visto i tre gol contro il {3}! TRE!', '{0} ! {0} ! J’ai vu les trois buts contre {3} ! TROIS !'),
        X('Meu pai deixou eu ficar acordado até o fim. Assina minha camisa?', 'My dad let me stay up until the end. Will you sign my shirt?', 'Mi papá me dejó quedarme despierto hasta el final. ¿Me firmas la camiseta?', 'Mio papà mi ha lasciato stare sveglio fino alla fine. Mi firmi la maglia?', 'Mon papa m’a laissé veiller jusqu’à la fin. Tu signes mon maillot ?')],
      ops: [X('Claro, campeão! Me dá aqui.', 'Sure, champ! Hand it over.', '¡Claro, campeón! Dámela.', 'Certo, campione! Dammela.', 'Bien sûr, champion ! Donne-le-moi.'),
        X('Rapidinho, tá? Tô atrasado.|Rapidinho, tá? Tô atrasada.', 'Quickly, okay? I’m running late.', 'Rapidito, ¿sí? Voy tarde.', 'Veloce, va bene? Sono in ritardo.', 'Vite fait, d’accord ? Je suis en retard.')],
      re: [X('Pai! PAI! Olha! Ele vai assinar!|Pai! PAI! Olha! Ela vai assinar!', 'Dad! DAD! Look! He’s signing it!|Dad! DAD! Look! She’s signing it!', '¡Papá! ¡PAPÁ! ¡Mira! ¡La va a firmar!', 'Papà! PAPÀ! Guarda! La firma!', 'Papa ! PAPA ! Regarde ! Il va le signer !|Papa ! PAPA ! Regarde ! Elle va le signer !'),
        X('Tá... rapidinho.', 'Okay... quickly.', 'Vale... rapidito.', 'Va bene... veloce.', 'D’accord... vite fait.')],
      fim: X('Vou dormir com ela! Faz mais três hoje, tá?', 'I’m going to sleep in it! Score three more today, okay?', '¡Voy a dormir con ella! Mete tres más hoy, ¿sí?', 'Ci dormo insieme! Segnane altri tre oggi, va bene?', 'Je vais dormir avec ! Marque-en encore trois aujourd’hui, d’accord ?') },

    { id: 'bicicleta', quem: 'homem', nome: 'Marcão', peso: 5, pode: tipoAdv('bicicleta'), v3: (c) => c.tipoAdv.bicicleta,
      pede: [X('Aquele gol de bicicleta contra o {3}... Eu tava atrás do gol. Caí dois degraus de tanto pular.', 'That bicycle kick against {3}... I was right behind the goal. I fell down two steps from jumping so much.', 'Ese gol de chilena contra el {3}... Yo estaba detrás del arco. Me caí dos escalones de tanto saltar.', 'Quel gol in rovesciata contro il {3}... Ero dietro la porta. Sono caduto due gradini per quanto saltavo.', 'Ce retourné acrobatique contre {3}... J’étais derrière le but. Je suis tombé de deux marches à force de sauter.'),
        X('Assina aqui pra eu provar pra minha mulher que valeu o joelho ralado.', 'Sign here so I can prove to my wife the scraped knee was worth it.', 'Fírmala para que le demuestre a mi esposa que valió la pena la rodilla raspada.', 'Firma qui, così dimostro a mia moglie che il ginocchio sbucciato ne è valso la pena.', 'Signe ici, que je prouve à ma femme que le genou écorché en valait la peine.')],
      ops: [X('Assino! E vê se cuida desse joelho.', 'I’ll sign! And take care of that knee.', '¡Firmo! Y cuida esa rodilla.', 'Firmo! E abbi cura di quel ginocchio.', 'Je signe ! Et prends soin de ce genou.'),
        X('Vai, me passa logo.', 'Come on, hand it over.', 'Dale, pásamela ya.', 'Dai, passamela subito.', 'Allez, donne vite.')],
      re: [X('Ha! O joelho tá ótimo. Quem não aguentou foi o coração.', 'Ha! The knee’s fine. It was my heart that couldn’t take it.', '¡Ja! La rodilla está bien. El que no aguantó fue el corazón.', 'Ah! Il ginocchio sta benissimo. È il cuore che non ha retto.', 'Ha ! Le genou va bien. C’est le cœur qui n’a pas tenu.'),
        X('Tá com pressa, né? Normal, dia de jogo.', 'In a hurry, huh? Fair enough, it’s match day.', 'Tienes prisa, ¿no? Normal, día de partido.', 'Hai fretta, eh? Normale, è giorno di partita.', 'T’es pressé, hein ? Normal, c’est jour de match.|T’es pressée, hein ? Normal, c’est jour de match.')],
      fim: X('Se fizer outra de bicicleta hoje, eu desço os dois degraus de novo!', 'If you do another bicycle kick today, I’ll fall down those two steps again!', '¡Si haces otra chilena hoy, me caigo los dos escalones otra vez!', 'Se ne fai un’altra in rovesciata oggi, ricado giù dai due gradini!', 'Si tu refais un retourné aujourd’hui, je redescends les deux marches !') },

    { id: 'assistencias', quem: 'menina', acomp: 'mae', nome: 'Duda', peso: 4, pode: (c) => (c.temp.a >= 2) || !!(c.ult && c.ult.a >= 1),
      pede: [X('Eu jogo de meia na escolinha. Meu professor mostrou um vídeo das suas assistências.', 'I play midfield at football school. My coach showed us a video of your assists.', 'Juego de mediocampista en la escuelita. Mi profe nos mostró un video de tus asistencias.', 'Gioco a centrocampo alla scuola calcio. Il mio allenatore ci ha fatto vedere un video dei tuoi assist.', 'Je joue milieu à l’école de foot. Mon entraîneur nous a montré une vidéo de tes passes décisives.'),
        X('Ele disse que todo mundo quer fazer gol, mas quem dá o passe é quem pensa o jogo. Assina pra mim?', 'He said everyone wants to score, but the one who makes the pass is the one who thinks the game. Will you sign for me?', 'Dijo que todos quieren hacer goles, pero el que da el pase es el que piensa el juego. ¿Me la firmas?', 'Ha detto che tutti vogliono segnare, ma chi fa il passaggio è chi pensa il gioco. Me la firmi?', 'Il a dit que tout le monde veut marquer, mais celui qui fait la passe, c’est celui qui pense le jeu. Tu me la signes ?')],
      ops: [X('Seu professor tá certo. Me passa a camisa, craque.', 'Your coach is right. Pass me the shirt, superstar.', 'Tu profe tiene razón. Pásame la camiseta, crack.', 'Il tuo allenatore ha ragione. Passami la maglia, fenomeno.', 'Ton entraîneur a raison. Passe-moi le maillot, championne.'),
        X('Assino, mas é rapidinho.', 'I’ll sign, but quickly.', 'Firmo, pero rapidito.', 'Firmo, ma velocemente.', 'Je signe, mais vite fait.')],
      re: [X('Craque?! Mãe, ouviu? CRAQUE!', 'Superstar?! Mom, did you hear? SUPERSTAR!', '¡¿Crack?! Mamá, ¿oíste? ¡CRACK!', 'Fenomeno?! Mamma, hai sentito? FENOMENO!', 'Championne ?! Maman, t’as entendu ? CHAMPIONNE !'),
        X('Tá bom!', 'Okay!', '¡Vale!', 'Va bene!', 'D’accord !')],
      fim: X('Um dia vai ser eu dando o passe pra você!', 'One day I’ll be the one passing to you!', '¡Un día voy a ser yo la que te dé el pase!', 'Un giorno sarò io a passarti la palla!', 'Un jour, c’est moi qui te ferai la passe !') },

    { id: 'bonito', quem: 'mulher', nome: 'Vanessa', peso: 1, pode: () => true,
      pede: [null,
        X('Assina a camisa? É pra mim mesmo, não vou nem fingir que é pro sobrinho.', 'Will you sign the shirt? It’s for me, I’m not even going to pretend it’s for my nephew.', '¿Me firmas la camiseta? Es para mí, ni voy a fingir que es para mi sobrino.', 'Mi firmi la maglia? È per me, non fingo nemmeno che sia per mio nipote.', 'Tu signes le maillot ? C’est pour moi, je ne vais même pas faire semblant que c’est pour mon neveu.')],
      ops: [X('Ha! Obrigado. Me passa a camisa.|Ha! Obrigada. Me passa a camisa.', 'Ha! Thank you. Pass me the shirt.', '¡Ja! Gracias. Pásame la camiseta.', 'Ah! Grazie. Passami la maglia.', 'Ha ! Merci. Passe-moi le maillot.'),
        X('Valeu, valeu. Me dá aqui.', 'Thanks, thanks. Give it here.', 'Gracias, gracias. Dámela.', 'Grazie, grazie. Dammela.', 'Merci, merci. Donne.')],
      re: [X('E educado ainda! Para, que eu não aguento.|E educada ainda! Para, que eu não aguento.', 'And polite, too! Stop it, I can’t handle this.', '¡Y encima educado! Para, que no aguanto.|¡Y encima educada! Para, que no aguanto.', 'E pure educato! Smettila, non ce la faccio.|E pure educata! Smettila, non ce la faccio.', 'Et poli en plus ! Arrête, je ne tiens plus.|Et polie en plus ! Arrête, je ne tiens plus.'),
        X('Nossa, que frieza. Tudo bem, continua bonito.|Nossa, que frieza. Tudo bem, continua bonita.', 'Wow, so cold. That’s fine, still handsome.|Wow, so cold. That’s fine, still beautiful.', 'Vaya, qué frialdad. Bueno, sigues siendo guapo.|Vaya, qué frialdad. Bueno, sigues siendo guapa.', 'Accidenti, che freddezza. Va bene, resti bello.|Accidenti, che freddezza. Va bene, resti bella.', 'Waouh, quelle froideur. Bon, tu restes beau.|Waouh, quelle froideur. Bon, tu restes belle.')],
      fim: X('Vou mandar a foto pro grupo das amigas. Elas vão morrer de inveja!', 'I’m sending the photo to my friends’ group chat. They’ll die of envy!', '¡Voy a mandar la foto al grupo de las amigas. Se van a morir de envidia!', 'Mando la foto al gruppo delle amiche. Moriranno d’invidia!', 'J’envoie la photo au groupe des copines. Elles vont mourir de jalousie !') },

    { id: 'tratamento', quem: 'menino', acomp: 'mae', nome: 'Gabriel', peso: 1, touca: true, pode: () => true,
      pede: [X('Oi, {0}. Eu tô fazendo tratamento no hospital, aí eu assisto todos os seus jogos de lá.', 'Hi, {0}. I’m getting treatment at the hospital, so I watch all your games from there.', 'Hola, {0}. Estoy haciendo un tratamiento en el hospital, así que veo todos tus partidos desde allá.', 'Ciao, {0}. Sto facendo una cura in ospedale, così guardo tutte le tue partite da lì.', 'Salut, {0}. Je suis un traitement à l’hôpital, alors je regarde tous tes matchs de là-bas.'),
        X('Hoje o médico deixou eu vir no estádio. Assina minha camisa? Vou pendurar do lado da cama.', 'Today the doctor let me come to the stadium. Will you sign my shirt? I’ll hang it next to my bed.', 'Hoy el médico me dejó venir al estadio. ¿Me firmas la camiseta? La voy a colgar al lado de la cama.', 'Oggi il dottore mi ha lasciato venire allo stadio. Mi firmi la maglia? La appendo accanto al letto.', 'Aujourd’hui, le médecin m’a laissé venir au stade. Tu signes mon maillot ? Je vais l’accrocher à côté de mon lit.')],
      ops: [X('Que bom que você veio. Hoje eu jogo por você, combinado?', 'I’m so glad you came. Today I’m playing for you, deal?', 'Qué bueno que viniste. Hoy juego por ti, ¿trato hecho?', 'Che bello che sei venuto. Oggi gioco per te, d’accordo?', 'Je suis content que tu sois venu. Aujourd’hui, je joue pour toi, d’accord ?|Je suis contente que tu sois venu. Aujourd’hui, je joue pour toi, d’accord ?'),
        X('Assino sim. Me dá aqui.', 'Sure, I’ll sign. Give it here.', 'Claro que firmo. Dámela.', 'Certo che firmo. Dammela.', 'Oui, je signe. Donne.')],
      re: [X('Combinado! Mãe, ele vai jogar por mim!|Combinado! Mãe, ela vai jogar por mim!', 'Deal! Mom, he’s playing for me!|Deal! Mom, she’s playing for me!', '¡Trato hecho! Mamá, ¡va a jugar por mí!', 'D’accordo! Mamma, gioca per me!', 'D’accord ! Maman, il va jouer pour moi !|D’accord ! Maman, elle va jouer pour moi !'),
        X('Obrigado!', 'Thank you!', '¡Gracias!', 'Grazie!', 'Merci !')],
      fim: X('Quando eu sarar, eu vou jogar igual a você.', 'When I get better, I’m going to play just like you.', 'Cuando me cure, voy a jugar igual que tú.', 'Quando guarisco, giocherò proprio come te.', 'Quand je serai guéri, je jouerai comme toi.') },

    { id: 'vovo', quem: 'idoso', nome: 'Seu Arlindo', peso: 1, pode: () => true,
      pede: [X('Torço pro {1} desde 1974, meu filho. Já vi muita gente entrar por essa porta.|Torço pro {1} desde 1974, minha filha. Já vi muita gente entrar por essa porta.', 'I’ve supported {1} since 1974, son. I’ve seen a lot of people walk through that door.|I’ve supported {1} since 1974, dear. I’ve seen a lot of people walk through that door.', 'Soy del {1} desde 1974, hijo. Ya vi a mucha gente entrar por esa puerta.|Soy del {1} desde 1974, hija. Ya vi a mucha gente entrar por esa puerta.', 'Tifo {1} dal 1974, figliolo. Ne ho visti tanti entrare da quella porta.|Tifo {1} dal 1974, figliola. Ne ho visti tanti entrare da quella porta.', 'Je supporte {1} depuis 1974, mon garçon. J’en ai vu, des gens, passer cette porte.|Je supporte {1} depuis 1974, ma fille. J’en ai vu, des gens, passer cette porte.'),
        X('Você tem alguma coisa diferente. Assina pro velho aqui?', 'There’s something different about you. Will you sign for this old man?', 'Tú tienes algo distinto. ¿Le firmas a este viejo?', 'Tu hai qualcosa di diverso. Firmi per questo vecchio?', 'Tu as quelque chose de différent. Tu signes pour le vieux que je suis ?')],
      ops: [X('Com todo o prazer. É uma honra, senhor.', 'With pleasure. It’s an honor, sir.', 'Con mucho gusto. Es un honor, señor.', 'Con piacere. È un onore, signore.', 'Avec plaisir. C’est un honneur, monsieur.'),
        X('Assino. Mas rapidinho, que o técnico tá esperando.', 'I’ll sign. But quickly, the coach is waiting.', 'Firmo. Pero rapidito, que el técnico está esperando.', 'Firmo. Ma veloce, l’allenatore aspetta.', 'Je signe. Mais vite, l’entraîneur attend.')],
      re: [X('A honra é minha. No meu tempo ninguém tinha essa educação.', 'The honor is mine. Back in my day, nobody had those manners.', 'El honor es mío. En mis tiempos nadie tenía esa educación.', 'L’onore è mio. Ai miei tempi nessuno era così educato.', 'L’honneur est pour moi. De mon temps, personne n’avait ces manières.'),
        X('Pressa de jogador novo. Eu entendo.|Pressa de jogadora nova. Eu entendo.', 'Young player’s hurry. I understand.', 'Prisa de jugador joven. Lo entiendo.|Prisa de jugadora joven. Lo entiendo.', 'La fretta dei giocatori giovani. Capisco.|La fretta delle giocatrici giovani. Capisco.', 'La hâte des jeunes joueurs. Je comprends.|La hâte des jeunes joueuses. Je comprends.')],
      fim: X('Vou guardar junto com a de 74. Não me decepcione hoje, hein?', 'I’ll keep it with the one from ’74. Don’t let me down today, okay?', 'La voy a guardar junto con la del 74. No me decepciones hoy, ¿eh?', 'La conservo insieme a quella del ’74. Non deludermi oggi, eh?', 'Je vais la garder avec celle de 74. Ne me déçois pas aujourd’hui, hein ?') },

    { id: 'voleio', quem: 'teenM', nome: 'Kauã', peso: 5, pode: tipoAdv('voleio'), v3: (c) => c.tipoAdv.voleio,
      pede: [X('Mano. Aquele voleio contra o {3}. Eu vi uns cinquenta replays.', 'Bro. That volley against {3}. I watched it like fifty times.', 'Hermano. Esa volea contra el {3}. Vi como cincuenta repeticiones.', 'Fratello. Quel tiro al volo contro il {3}. L’ho rivisto tipo cinquanta volte.', 'Frère. Cette volée contre {3}. Je l’ai revue genre cinquante fois.'),
        X('Tentei fazer igual no recreio e chutei a janela da diretoria. Assina aí?', 'I tried it at recess and kicked the ball into the principal’s window. Sign it?', 'Intenté hacerlo igual en el recreo y le di a la ventana de la dirección. ¿Me la firmas?', 'Ho provato a rifarlo all’intervallo e ho preso la finestra del preside. Me la firmi?', 'J’ai essayé pareil à la récré et j’ai tiré dans la fenêtre du directeur. Tu signes ?')],
      ops: [X('Ha! Assino. E chuta no gol, não na janela.', 'Ha! I’ll sign. And aim for the goal, not the window.', '¡Ja! Firmo. Y patea al arco, no a la ventana.', 'Ah! Firmo. E tira in porta, non alla finestra.', 'Ha ! Je signe. Et vise le but, pas la fenêtre.'),
        X('Assino, mas vai rapidinho.', 'I’ll sign, but make it quick.', 'Firmo, pero rapidito.', 'Firmo, ma sbrighiamoci.', 'Je signe, mais vite.')],
      re: [X('Vou treinar. Longe das janelas.', 'I’ll practice. Far from the windows.', 'Voy a entrenar. Lejos de las ventanas.', 'Mi allenerò. Lontano dalle finestre.', 'Je vais m’entraîner. Loin des fenêtres.'),
        X('Beleza, beleza.', 'Cool, cool.', 'Dale, dale.', 'Ok, ok.', 'Ok, ok.')],
      fim: X('Quando eu fizer um igual, vou falar que aprendi com você.', 'When I score one like that, I’ll say I learned it from you.', 'Cuando haga uno igual, voy a decir que lo aprendí de ti.', 'Quando ne farò uno uguale, dirò che l’ho imparato da te.', 'Quand j’en marquerai un pareil, je dirai que je l’ai appris avec toi.') },

    { id: 'cavadinha', quem: 'homem', nome: 'Jorge', peso: 5, pode: tipoAdv('cavadinha'), v3: (c) => c.tipoAdv.cavadinha,
      pede: [X('A cavadinha contra o {3}! O goleiro ficou sentado olhando a bola passar.', 'That chip against {3}! The keeper just sat there watching the ball go over.', '¡La vaselina contra el {3}! El arquero se quedó sentado mirando pasar la pelota.', 'Il pallonetto contro il {3}! Il portiere è rimasto seduto a guardare la palla.', 'La pichenette contre {3} ! Le gardien est resté assis à regarder le ballon passer.'),
        X('Eu sou goleiro na pelada de quarta. Fiquei com pena dele. Assina mesmo assim?', 'I’m the keeper at our Wednesday pickup game. I felt sorry for him. Will you sign anyway?', 'Soy arquero en el picadito de los miércoles. Me dio pena. ¿Me la firmas igual?', 'Faccio il portiere alla partitella del mercoledì. Mi ha fatto pena. Me la firmi lo stesso?', 'Je suis gardien au foot du mercredi. J’ai eu de la peine pour lui. Tu signes quand même ?')],
      ops: [X('Assino. E desculpa pela classe dos goleiros.', 'I’ll sign. And my apologies to all goalkeepers.', 'Firmo. Y mis disculpas al gremio de arqueros.', 'Firmo. E chiedo scusa alla categoria dei portieri.', 'Je signe. Et toutes mes excuses aux gardiens.'),
        X('Me dá logo, tô em cima da hora.', 'Give it here, I’m cutting it close.', 'Dámela ya, estoy justo de tiempo.', 'Dammela subito, sono al limite.', 'Donne vite, je suis à la dernière minute.')],
      re: [X('Desculpa nada! Faz de novo hoje!', 'No apologies! Do it again today!', '¡Nada de disculpas! ¡Hazlo otra vez hoy!', 'Niente scuse! Rifallo oggi!', 'Pas d’excuses ! Refais-le aujourd’hui !'),
        X('Tá bom, tá bom.', 'Okay, okay.', 'Vale, vale.', 'Va bene, va bene.', 'D’accord, d’accord.')],
      fim: X('Vou mostrar pra turma da pelada. Ninguém vai me dar cavadinha nunca mais.', 'I’m showing this to the guys. Nobody’s chipping me ever again.', 'Se la voy a mostrar a los del picadito. Nadie me va a picar la pelota nunca más.', 'La faccio vedere a quelli della partitella. Nessuno mi farà più un pallonetto.', 'Je vais la montrer aux copains du foot. Plus personne ne me fera de pichenette.') },

    { id: 'longe', quem: 'mulher', nome: 'Cláudia', peso: 5, pode: tipoAdv('longe'), v3: (c) => c.tipoAdv.longe,
      pede: [X('Aquele golaço de longe contra o {3}... Eu gritei tanto que fiquei rouca dois dias.', 'That screamer from distance against {3}... I yelled so much I lost my voice for two days.', 'Ese golazo de lejos contra el {3}... Grité tanto que me quedé ronca dos días.', 'Quel gran gol da lontano contro il {3}... Ho urlato così tanto che sono rimasta senza voce per due giorni.', 'Ce bijou de loin contre {3}... J’ai tellement crié que j’ai été aphone deux jours.'),
        X('Meu chefe achou que eu tava doente. Eu tava era feliz. Assina?', 'My boss thought I was sick. I was just happy. Will you sign?', 'Mi jefe pensó que estaba enferma. Lo que estaba era feliz. ¿Firmas?', 'Il mio capo pensava che fossi malata. Ero solo felice. Firmi?', 'Mon chef a cru que j’étais malade. J’étais juste heureuse. Tu signes ?')],
      ops: [X('Assino! Fala pro seu chefe que foi por uma boa causa.', 'I’ll sign! Tell your boss it was for a good cause.', '¡Firmo! Dile a tu jefe que fue por una buena causa.', 'Firmo! Di’ al tuo capo che era per una buona causa.', 'Je signe ! Dis à ton chef que c’était pour la bonne cause.'),
        X('Assino, mas rapidinho.', 'I’ll sign, but quickly.', 'Firmo, pero rapidito.', 'Firmo, ma velocemente.', 'Je signe, mais vite fait.')],
      re: [X('Vou falar! Ele torce pro {2}, vai ficar uma fera.', 'I will! He supports {2}, he’ll be furious.', '¡Se lo diré! Es hincha del {2}, se va a poner furioso.', 'Glielo dico! Tifa {2}, si arrabbierà da morire.', 'Je vais lui dire ! Il supporte {2}, il va être furieux.'),
        X('Tudo bem!', 'All right!', '¡Está bien!', 'Va bene!', 'D’accord !')],
      fim: X('Hoje eu trouxe pastilha pra garganta. Pode chutar de longe à vontade!', 'I brought throat lozenges today. Shoot from distance all you want!', 'Hoy traje pastillas para la garganta. ¡Patea de lejos todo lo que quieras!', 'Oggi ho portato le pastiglie per la gola. Tira da lontano quanto vuoi!', 'Aujourd’hui, j’ai apporté des pastilles pour la gorge. Tire de loin autant que tu veux !') },

    { id: 'penalti', quem: 'idosa', nome: 'Dona Cida', peso: 5, pode: tipoAdv('penalti'), v3: (c) => c.tipoAdv.penalti,
      pede: [X('Meu filho, naquele pênalti contra o {3} eu rezei um terço inteiro.|Minha filha, naquele pênalti contra o {3} eu rezei um terço inteiro.', 'Son, during that penalty against {3} I prayed a whole rosary.|Dear, during that penalty against {3} I prayed a whole rosary.', 'Hijo, en ese penal contra el {3} recé un rosario entero.|Hija, en ese penal contra el {3} recé un rosario entero.', 'Figliolo, durante quel rigore contro il {3} ho recitato un rosario intero.|Figliola, durante quel rigore contro il {3} ho recitato un rosario intero.', 'Mon garçon, pendant ce penalty contre {3}, j’ai récité un chapelet entier.|Ma fille, pendant ce penalty contre {3}, j’ai récité un chapelet entier.'),
        X('E você bateu com uma calma... Assina pra vó aqui?', 'And you took it so calmly... Will you sign for granny here?', 'Y tú lo pateaste con una calma... ¿Le firmas a la abuela?', 'E tu l’hai tirato con una calma... Firmi per la nonna?', 'Et toi, tu l’as tiré avec un tel calme... Tu signes pour mamie ?')],
      ops: [X('Assino, vó. E pode continuar rezando, que ajuda.', 'Of course, granny. And keep praying, it helps.', 'Firmo, abuela. Y siga rezando, que ayuda.', 'Firmo, nonna. E continui a pregare, che aiuta.', 'Je signe, mamie. Et continue de prier, ça aide.'),
        X('Assino. Rapidinho, tá, vó?', 'I’ll sign. Quickly, okay, granny?', 'Firmo. Rapidito, ¿sí, abuela?', 'Firmo. Veloce, va bene, nonna?', 'Je signe. Vite fait, d’accord, mamie ?')],
      re: [X('Rezo sim. Já comprei vela pra temporada inteira.', 'I will. I’ve already bought candles for the whole season.', 'Claro que rezo. Ya compré velas para toda la temporada.', 'Certo che prego. Ho già comprato le candele per tutta la stagione.', 'Bien sûr que je prie. J’ai déjà acheté des bougies pour toute la saison.'),
        X('Vai, vai, que o jogo não espera.', 'Go on, go on, the game won’t wait.', 'Anda, anda, que el partido no espera.', 'Vai, vai, che la partita non aspetta.', 'Vas-y, vas-y, le match n’attend pas.')],
      fim: X('Vou mostrar pras minhas amigas do bingo. Deus te abençoe hoje.', 'I’m showing it to my bingo friends. God bless you today.', 'Se la voy a mostrar a mis amigas del bingo. Que Dios te bendiga hoy.', 'La faccio vedere alle amiche della tombola. Che Dio ti benedica oggi.', 'Je vais la montrer à mes copines du loto. Que Dieu te bénisse aujourd’hui.') },

    { id: 'falta', quem: 'menino', acomp: 'pai', nome: 'Davi', peso: 5, pode: tipoAdv('falta'), v3: (c) => c.tipoAdv.falta,
      pede: [X('Aquele gol de falta contra o {3}! A bola fez uma curva desse tamanho!', 'That free kick against {3}! The ball curved THIS much!', '¡Ese gol de tiro libre contra el {3}! ¡La pelota hizo una curva así de grande!', 'Quel gol su punizione contro il {3}! La palla ha fatto una curva così!', 'Ce coup franc contre {3} ! Le ballon a fait une courbe grande comme ça !'),
        X('Eu treino falta no muro de casa todo dia. Assina minha camisa?', 'I practice free kicks against the wall at home every day. Will you sign my shirt?', 'Entreno tiros libres contra el muro de mi casa todos los días. ¿Me firmas la camiseta?', 'Mi alleno sulle punizioni contro il muro di casa ogni giorno. Mi firmi la maglia?', 'Je m’entraîne aux coups francs contre le mur de la maison tous les jours. Tu signes mon maillot ?')],
      ops: [X('Assino! E não para de treinar no muro.', 'I’ll sign! And don’t stop practicing on that wall.', '¡Firmo! Y no dejes de entrenar en el muro.', 'Firmo! E non smettere di allenarti contro il muro.', 'Je signe ! Et n’arrête pas de t’entraîner contre le mur.'),
        X('Rapidinho, tá?', 'Quickly, okay?', 'Rapidito, ¿sí?', 'Veloce, va bene?', 'Vite fait, d’accord ?')],
      re: [X('Minha mãe pediu pra eu parar. O muro tá todo marcado.', 'My mom asked me to stop. The wall is covered in marks.', 'Mi mamá me pidió que parara. El muro está todo marcado.', 'Mia mamma mi ha chiesto di smettere. Il muro è tutto segnato.', 'Ma mère m’a demandé d’arrêter. Le mur est plein de traces.'),
        X('Tá!', 'Okay!', '¡Vale!', 'Va bene!', 'D’accord !')],
      fim: X('Quando eu crescer, vou bater falta igualzinho!', 'When I grow up, I’ll take free kicks just like that!', '¡Cuando sea grande, voy a patear tiros libres igualito!', 'Da grande tirerò le punizioni proprio così!', 'Quand je serai grand, je tirerai les coups francs pareil !') },

    { id: 'cabeca', quem: 'homem', nome: 'Seu Zé', peso: 5, pode: tipoAdv('cabeca'), v3: (c) => c.tipoAdv.cabeca,
      pede: [X('O gol de cabeça contra o {3}! Subiu mais alto que todo mundo!', 'That header against {3}! You jumped higher than everyone!', '¡El gol de cabeza contra el {3}! ¡Saltaste más alto que todos!', 'Il gol di testa contro il {3}! Sei saltato più in alto di tutti!|Il gol di testa contro il {3}! Sei saltata più in alto di tutti!', 'Le but de la tête contre {3} ! Tu as sauté plus haut que tout le monde !'),
        X('Eu sou pedreiro, sei o que é altura. Aquilo foi de segundo andar. Assina?', 'I’m a bricklayer, I know heights. That was second-floor level. Will you sign?', 'Soy albañil, sé lo que es la altura. Eso fue de segundo piso. ¿Firmas?', 'Faccio il muratore, so cos’è l’altezza. Quello era da secondo piano. Firmi?', 'Je suis maçon, je m’y connais en hauteur. Ça, c’était le deuxième étage. Tu signes ?')],
      ops: [X('Assino! Vindo de quem entende de altura, é elogio.', 'I’ll sign! Coming from an expert on heights, that’s a compliment.', '¡Firmo! Viniendo de alguien que sabe de alturas, es un halago.', 'Firmo! Detto da un esperto di altezze, è un complimento.', 'Je signe ! Venant d’un expert en hauteur, c’est un compliment.'),
        X('Assino, mas é rápido.', 'I’ll sign, but quickly.', 'Firmo, pero rápido.', 'Firmo, ma veloce.', 'Je signe, mais vite.')],
      re: [X('É elogio de profissional!', 'A professional compliment!', '¡Es un halago de profesional!', 'È il complimento di un professionista!', 'C’est un compliment de pro !'),
        X('Beleza, sem problema.', 'Sure, no problem.', 'Dale, no hay problema.', 'Va bene, nessun problema.', 'Ok, pas de problème.')],
      fim: X('Hoje eu quero ver mais um lá do terceiro andar!', 'Today I want to see another one from the third floor!', '¡Hoy quiero ver otro desde el tercer piso!', 'Oggi voglio vederne un altro dal terzo piano!', 'Aujourd’hui, je veux en voir un autre du troisième étage !') },

    { id: 'derrota', quem: 'mulher', nome: 'Patrícia', peso: 4, pode: (c) => !!(c.ult && c.ult.perdeu), v3: (c) => c.ult.adv,
      pede: [X('Contra o {3} não deu, né? Mas eu não vim aqui reclamar.', 'It didn’t work out against {3}, huh? But I didn’t come here to complain.', 'Contra el {3} no se pudo, ¿no? Pero no vine a quejarme.', 'Contro il {3} non è andata, eh? Ma non sono venuta a lamentarmi.', 'Contre {3}, ça n’a pas marché, hein ? Mais je ne suis pas venue me plaindre.'),
        X('Vim dizer que eu tô com você. E pedir um autógrafo. Assina?', 'I came to say I’m with you. And to ask for an autograph. Will you sign?', 'Vine a decirte que estoy contigo. Y a pedirte un autógrafo. ¿Firmas?', 'Sono venuta a dirti che sono con te. E a chiederti un autografo. Firmi?', 'Je suis venue te dire que je suis avec toi. Et te demander un autographe. Tu signes ?')],
      ops: [X('Obrigado. Isso faz diferença de verdade.|Obrigada. Isso faz diferença de verdade.', 'Thank you. That really makes a difference.', 'Gracias. Eso hace la diferencia de verdad.', 'Grazie. Fa davvero la differenza.', 'Merci. Ça fait vraiment la différence.'),
        X('Valeu. Me passa.', 'Thanks. Pass it here.', 'Gracias. Pásamela.', 'Grazie. Passamela.', 'Merci. Passe-le-moi.')],
      re: [X('Hoje a gente vira essa página junto.', 'Today we turn the page together.', 'Hoy damos vuelta a la página juntos.', 'Oggi voltiamo pagina insieme.', 'Aujourd’hui, on tourne la page ensemble.'),
        X('Ainda tá chateado, né? Eu entendo.|Ainda tá chateada, né? Eu entendo.', 'Still upset, huh? I get it.', 'Todavía estás molesto, ¿no? Lo entiendo.|Todavía estás molesta, ¿no? Lo entiendo.', 'Sei ancora giù, eh? Ti capisco.', 'Encore contrarié, hein ? Je comprends.|Encore contrariée, hein ? Je comprends.')],
      fim: X('Vou estar ali atrás do gol. Escuta a minha voz!', 'I’ll be right behind the goal. Listen for my voice!', 'Voy a estar ahí detrás del arco. ¡Escucha mi voz!', 'Sarò lì dietro la porta. Ascolta la mia voce!', 'Je serai juste derrière le but. Écoute ma voix !') },

    { id: 'apagado', quem: 'homem', nome: 'Tio Nelson', peso: 4, pode: (c) => !!(c.ult && c.ult.nota < 6),
      pede: [X('Olha, no último jogo você tava meio apagado, hein? O jornal te deu {9}.|Olha, no último jogo você tava meio apagada, hein? O jornal te deu {9}.', 'Look, you were kind of invisible last game, huh? The paper gave you a {9}.', 'Mira, en el último partido estuviste medio apagado, ¿eh? El diario te puso un {9}.|Mira, en el último partido estuviste medio apagada, ¿eh? El diario te puso un {9}.', 'Senti, nell’ultima partita eri un po’ spento, eh? Il giornale ti ha dato {9}.|Senti, nell’ultima partita eri un po’ spenta, eh? Il giornale ti ha dato {9}.', 'Écoute, au dernier match, t’étais un peu éteint, hein ? Le journal t’a mis {9}.|Écoute, au dernier match, t’étais un peu éteinte, hein ? Le journal t’a mis {9}.'),
        X('Mas eu sou fiel. Assina aí, e hoje você me deve um gol.', 'But I’m loyal. Sign it, and today you owe me a goal.', 'Pero yo soy fiel. Fírmala, y hoy me debes un gol.', 'Ma io sono fedele. Firma, e oggi mi devi un gol.', 'Mais je suis fidèle. Signe, et aujourd’hui tu me dois un but.')],
      ops: [X('Justo. Hoje eu pago essa dívida.', 'Fair. Today I’ll pay that debt.', 'Justo. Hoy pago esa deuda.', 'Giusto. Oggi pago questo debito.', 'C’est juste. Aujourd’hui, je paie cette dette.'),
        X('Tá, tá. Me dá a camisa.', 'Yeah, yeah. Give me the shirt.', 'Sí, sí. Dame la camiseta.', 'Sì, sì. Dammi la maglia.', 'Oui, oui. Donne le maillot.')],
      re: [X('Assim que eu gosto! Com juros!', 'That’s what I like to hear! With interest!', '¡Así me gusta! ¡Con intereses!', 'Così mi piace! Con gli interessi!', 'Voilà ce que j’aime ! Avec les intérêts !'),
        X('Ih, ficou bravo. Usa essa raiva em campo!|Ih, ficou brava. Usa essa raiva em campo!', 'Uh-oh, got mad. Use that anger on the pitch!', 'Uy, te enojaste. ¡Usa esa rabia en la cancha!', 'Oh, ti sei arrabbiato. Usa quella rabbia in campo!|Oh, ti sei arrabbiata. Usa quella rabbia in campo!', 'Oh, ça t’a énervé. Sers-toi de cette rage sur le terrain !|Oh, ça t’a énervée. Sers-toi de cette rage sur le terrain !')],
      fim: X('Se fizer gol hoje, essa camisa vai pra parede da sala!', 'If you score today, this shirt goes up on the living room wall!', '¡Si haces un gol hoy, esta camiseta va a la pared del living!', 'Se segni oggi, questa maglia va appesa in salotto!', 'Si tu marques aujourd’hui, ce maillot ira au mur du salon !') },

    { id: 'seca', quem: 'menino', acomp: 'pai', nome: 'Lucas', peso: 4, pode: (c) => !!c.seca,
      pede: [X('Sabe o que eu acho? Que hoje sai o seu gol.', 'You know what I think? Today’s the day you score.', '¿Sabes qué pienso? Que hoy sale tu gol.', 'Sai cosa penso? Che oggi arriva il tuo gol.', 'Tu sais ce que je pense ? Qu’aujourd’hui, tu vas marquer.'),
        X('Eu trouxe minha camisa da sorte. Se você assinar, ela fica mais forte.', 'I brought my lucky shirt. If you sign it, it gets stronger.', 'Traje mi camiseta de la suerte. Si la firmas, se vuelve más fuerte.', 'Ho portato la mia maglia portafortuna. Se la firmi, diventa più forte.', 'J’ai apporté mon maillot porte-bonheur. Si tu le signes, il devient plus fort.')],
      ops: [X('Então eu assino caprichado. Vai dar sorte.', 'Then I’ll sign it extra nice. It’ll bring luck.', 'Entonces la firmo bien bonito. Va a dar suerte.', 'Allora la firmo per bene. Porterà fortuna.', 'Alors je signe bien comme il faut. Ça va porter chance.'),
        X('Tá bom, me passa.', 'Okay, pass it here.', 'Bueno, pásamela.', 'Va bene, passamela.', 'D’accord, passe-le-moi.')],
      re: [X('Agora não tem como dar errado!', 'Now nothing can go wrong!', '¡Ahora no puede salir mal!', 'Ora non può andare storta!', 'Maintenant, ça ne peut pas rater !'),
        X('Tá!', 'Okay!', '¡Vale!', 'Va bene!', 'D’accord !')],
      fim: X('Quando sair o gol, olha pra cá que eu vou tá gritando!', 'When you score, look over here, I’ll be screaming!', '¡Cuando hagas el gol, mira para acá que voy a estar gritando!', 'Quando segni, guarda di qua che starò urlando!', 'Quand tu marqueras, regarde par ici, je serai en train de crier !') },

    { id: 'estreia', quem: 'teenF', nome: 'Bia', peso: 4, pode: (c) => c.temp.j <= 1,
      pede: [X('Você chegou agora no {1}, né? Eu vi o anúncio. Quero ser a primeira a ter seu autógrafo.', 'You just joined {1}, right? I saw the announcement. I want to be the first to have your autograph.', 'Acabas de llegar al {1}, ¿no? Vi el anuncio. Quiero ser la primera en tener tu autógrafo.', 'Sei appena arrivato al {1}, vero? Ho visto l’annuncio. Voglio essere la prima ad avere il tuo autografo.|Sei appena arrivata al {1}, vero? Ho visto l’annuncio. Voglio essere la prima ad avere il tuo autografo.', 'Tu viens d’arriver à {1}, c’est ça ? J’ai vu l’annonce. Je veux être la première à avoir ton autographe.'),
        X('Daqui a uns anos essa camisa vai valer uma fortuna. Assina?', 'In a few years this shirt will be worth a fortune. Will you sign?', 'En unos años esta camiseta va a valer una fortuna. ¿Firmas?', 'Tra qualche anno questa maglia varrà una fortuna. Firmi?', 'Dans quelques années, ce maillot vaudra une fortune. Tu signes ?')],
      ops: [X('Primeiro autógrafo no {1}? Assino com prazer.', 'My first autograph at {1}? I’d be glad to.', '¿Mi primer autógrafo en el {1}? Firmo con gusto.', 'Il mio primo autografo al {1}? Firmo con piacere.', 'Mon premier autographe à {1} ? Avec plaisir.'),
        X('Assino. Mas rapidinho.', 'I’ll sign. But quickly.', 'Firmo. Pero rapidito.', 'Firmo. Ma veloce.', 'Je signe. Mais vite fait.')],
      re: [X('Vou guardar num plástico, igual figurinha rara.', 'I’ll keep it in a plastic sleeve, like a rare sticker.', 'La voy a guardar en un plástico, como figurita difícil.', 'La terrò in una bustina, come una figurina rara.', 'Je vais la garder sous plastique, comme une carte rare.'),
        X('Beleza!', 'Cool!', '¡Genial!', 'Ok!', 'Cool !')],
      fim: X('Quando você for pra seleção, eu falo que vi primeiro.', 'When you make the national team, I’ll say I saw you first.', 'Cuando llegues a la selección, voy a decir que te vi primero.', 'Quando andrai in nazionale, dirò che ti ho visto per prima.', 'Quand tu seras en équipe nationale, je dirai que je t’ai vu en premier.|Quand tu seras en équipe nationale, je dirai que je t’ai vue en premier.') },

    { id: 'artilheiro', quem: 'homem', nome: 'Rodrigo', peso: 4, costas: true, pode: (c) => c.temp.g >= 5,
      pede: [X('Artilheiro! {7} gols na temporada! Mandei estampar seu nome nas costas.|Artilheira! {7} gols na temporada! Mandei estampar seu nome nas costas.', 'Top scorer! {7} goals this season! I had your name printed on the back.', '¡Goleador! ¡{7} goles en la temporada! Mandé estampar tu nombre en la espalda.|¡Goleadora! ¡{7} goles en la temporada! Mandé estampar tu nombre en la espalda.', 'Capocannoniere! {7} gol in stagione! Ho fatto stampare il tuo nome sulla schiena.', 'Meilleur buteur ! {7} buts cette saison ! J’ai fait imprimer ton nom dans le dos.|Meilleure buteuse ! {7} buts cette saison ! J’ai fait imprimer ton nom dans le dos.'),
        X('Só falta o autógrafo na frente pra ficar completa. Assina?', 'All it needs is your autograph on the front. Will you sign?', 'Solo falta el autógrafo adelante para que esté completa. ¿Firmas?', 'Manca solo l’autografo davanti per completarla. Firmi?', 'Il ne manque que l’autographe devant pour qu’il soit complet. Tu signes ?')],
      ops: [X('Mandou bem! Me passa, vou assinar.', 'Nice one! Pass it here, I’ll sign.', '¡Muy bien! Pásamela, la firmo.', 'Bella idea! Passamela, la firmo.', 'Bien joué ! Passe-le-moi, je signe.'),
        X('Assino. Rapidinho.', 'I’ll sign. Quickly.', 'Firmo. Rapidito.', 'Firmo. Veloce.', 'Je signe. Vite fait.')],
      re: [X('Agora sim, edição de colecionador!', 'Now that’s a collector’s edition!', '¡Ahora sí, edición de coleccionista!', 'Adesso sì, edizione da collezione!', 'Ça, c’est une édition collector !'),
        X('Beleza, é dia de jogo, eu entendo.', 'Sure, it’s match day, I get it.', 'Dale, es día de partido, entiendo.', 'Va bene, è giorno di partita, capisco.', 'Ok, c’est jour de match, je comprends.')],
      fim: X('Hoje é mais um pra conta. Vai, {0}!', 'Another one for the tally today. Go, {0}!', 'Hoy es uno más para la cuenta. ¡Vamos, {0}!', 'Oggi è un altro per il conto. Vai, {0}!', 'Aujourd’hui, un de plus au compteur. Allez, {0} !') },

    { id: 'paiNovo', quem: 'homem', nome: 'Anderson', peso: 1, pode: () => true,
      pede: [X('Meu primeiro filho nasce semana que vem. Já tá tudo pronto: o berço, as fraldas...', 'My first son is born next week. Everything’s ready: the crib, the diapers...', 'Mi primer hijo nace la semana que viene. Ya está todo listo: la cuna, los pañales...', 'Il mio primo figlio nasce la settimana prossima. È tutto pronto: la culla, i pannolini...', 'Mon premier fils naît la semaine prochaine. Tout est prêt : le berceau, les couches...'),
        X('E a primeira camisa dele vai ser autografada por você. Pode ser?', 'And his first shirt is going to be signed by you. Would you?', 'Y su primera camiseta va a estar autografiada por ti. ¿Puede ser?', 'E la sua prima maglia sarà autografata da te. Si può?', 'Et son premier maillot sera signé par toi. Ça te va ?')],
      ops: [X('Parabéns! Vai ser o primeiro presente dele. Me passa.', 'Congratulations! It’ll be his first present. Pass it here.', '¡Felicidades! Va a ser su primer regalo. Pásamela.', 'Congratulazioni! Sarà il suo primo regalo. Passamela.', 'Félicitations ! Ce sera son premier cadeau. Passe-le-moi.'),
        X('Parabéns. Me dá aqui rapidinho.', 'Congrats. Give it here, quickly.', 'Felicidades. Dámela rapidito.', 'Auguri. Dammela, veloce.', 'Félicitations. Donne vite.')],
      re: [X('Vou contar essa história pra ele a vida toda.', 'I’ll be telling him this story his whole life.', 'Le voy a contar esta historia toda la vida.', 'Gli racconterò questa storia per tutta la vita.', 'Je lui raconterai cette histoire toute sa vie.'),
        X('Valeu!', 'Thanks!', '¡Gracias!', 'Grazie!', 'Merci !')],
      fim: X('Ele já nasce torcendo pro {1}. Isso não se discute!', 'He’s born a {1} fan. That’s not up for debate!', 'Ya nace siendo del {1}. ¡Eso no se discute!', 'Nasce già tifoso del {1}. Non si discute!', 'Il naît supporter de {1}. Ça ne se discute pas !') },

    { id: 'viagem', quem: 'mulher', nome: 'Luana', peso: 1, pode: () => true,
      pede: [X('Eu vim de ônibus da minha cidade. Foram nove horas de estrada pra ver o {1} hoje.', 'I came by bus from my hometown. Nine hours on the road to see {1} today.', 'Vine en bus desde mi ciudad. Fueron nueve horas de ruta para ver al {1} hoy.', 'Sono venuta in pullman dalla mia città. Nove ore di strada per vedere il {1} oggi.', 'Je suis venue en car de ma ville. Neuf heures de route pour voir {1} aujourd’hui.'),
        X('Valeu cada buraco do caminho se você assinar a minha camisa.', 'Every pothole on the way is worth it if you sign my shirt.', 'Valió cada bache del camino si firmas mi camiseta.', 'Ne è valsa ogni buca della strada se mi firmi la maglia.', 'Chaque nid-de-poule en valait la peine si tu signes mon maillot.')],
      ops: [X('Nove horas? Então assino com o maior carinho.', 'Nine hours? Then I’ll sign it with all my heart.', '¿Nueve horas? Entonces la firmo con todo el cariño.', 'Nove ore? Allora la firmo con tutto il cuore.', 'Neuf heures ? Alors je signe avec tout mon cœur.'),
        X('Assino, mas é rápido.', 'I’ll sign, but quickly.', 'Firmo, pero rápido.', 'Firmo, ma veloce.', 'Je signe, mais vite.')],
      re: [X('Ai, já valeu a viagem! A volta vai ser mais curta.', 'Oh, the trip was already worth it! The ride home will feel shorter.', '¡Ay, ya valió el viaje! La vuelta va a ser más corta.', 'Ah, il viaggio è già valso la pena! Il ritorno sarà più corto.', 'Oh, le voyage en valait déjà la peine ! Le retour paraîtra plus court.'),
        X('Tudo bem!', 'All right!', '¡Está bien!', 'Va bene!', 'D’accord !')],
      fim: X('Agora eu volto pra casa com a prova de que eu tive aqui!', 'Now I go home with proof that I was here!', '¡Ahora vuelvo a casa con la prueba de que estuve aquí!', 'Ora torno a casa con la prova che sono stata qui!', 'Maintenant, je rentre avec la preuve que j’étais là !') },

    { id: 'rival', quem: 'menino', acomp: 'pai', nome: 'Enzo', peso: 1, rival: true, pode: (c) => !!(c.adv && c.adv.nome),
      pede: [X('Oi. Eu sou do {2}... Mas meu irmão é do {1}.', 'Hi. I support {2}... But my brother supports {1}.', 'Hola. Yo soy del {2}... Pero mi hermano es del {1}.', 'Ciao. Io tifo {2}... Ma mio fratello tifa {1}.', 'Salut. Moi, je supporte {2}... Mais mon frère supporte {1}.'),
        X('Ele pediu pra eu pegar um autógrafo pra ele. (É pra mim. Não conta pra ninguém.)', 'He asked me to get him an autograph. (It’s for me. Don’t tell anyone.)', 'Me pidió que le consiguiera un autógrafo. (Es para mí. No le cuentes a nadie.)', 'Mi ha chiesto di prendergli un autografo. (È per me. Non dirlo a nessuno.)', 'Il m’a demandé de lui avoir un autographe. (C’est pour moi. Le dis à personne.)')],
      ops: [X('Segredo guardado. Me passa a camisa.', 'Your secret’s safe. Pass me the shirt.', 'Secreto guardado. Pásame la camiseta.', 'Segreto custodito. Passami la maglia.', 'Secret gardé. Passe-moi le maillot.'),
        X('Assino, mas é rapidinho.', 'I’ll sign, but quickly.', 'Firmo, pero rapidito.', 'Firmo, ma velocemente.', 'Je signe, mais vite fait.')],
      re: [X('Mas hoje eu vou torcer pro {2}, tá? ...Um pouquinho pra você.', 'But today I’m cheering for {2}, okay? ...A little bit for you.', 'Pero hoy voy a hinchar por el {2}, ¿sí? ...Un poquito por ti.', 'Ma oggi tifo {2}, eh? ...Un pochino per te.', 'Mais aujourd’hui, je supporte {2}, d’accord ? ...Un petit peu toi.'),
        X('Tá bom.', 'Okay.', 'Bueno.', 'Va bene.', 'D’accord.')],
      fim: X('Se você fizer gol hoje, eu comemoro escondido!', 'If you score today, I’ll celebrate in secret!', '¡Si haces un gol hoy, lo festejo a escondidas!', 'Se segni oggi, festeggio di nascosto!', 'Si tu marques aujourd’hui, je fêterai en cachette !') },

    // ---- (8.0.10) A SÉRIE A: torcedores que só aparecem na elite (a caravana do interior, a primeira vez num estádio gigante, a
    //   camisa da seleção, o senhor que viu o clube na Libertadores, o torcedor do rival de hoje)
    { id: 'aCaravana', quem: 'homem', nome: 'Seu Jair', peso: 3, pode: (c) => c.serie === 'A',
      pede: [X('{0}! Vim de caravana do interior, doze horas de estrada, só pra ver o {1} na primeira divisão!', '{0}! I came on a fan bus from the countryside, twelve hours on the road, just to see {1} in the top flight!', '¡{0}! ¡Vine en caravana desde el interior, doce horas de ruta, solo para ver al {1} en primera división!', '{0}! Sono venuto in pullman dalla provincia, dodici ore di strada, solo per vedere il {1} in massima serie!', '{0} ! Je suis venu en car depuis la campagne, douze heures de route, juste pour voir {1} en première division !'),
        X('O ônibus inteiro apostou que eu não ia conseguir o seu autógrafo. Assina?', 'The whole bus bet I wouldn’t get your autograph. Will you sign?', 'Todo el autobús apostó a que no iba a conseguir tu autógrafo. ¿Me firmas?', 'Tutto il pullman ha scommesso che non avrei avuto il tuo autografo. Firmi?', 'Tout le car a parié que je n’aurais pas ton autographe. Tu signes ?')],
      ops: [X('Doze horas? Então merece uma assinatura caprichada.', 'Twelve hours? Then you deserve a proper signature.', '¿Doce horas? Entonces mereces una firma bien hecha.', 'Dodici ore? Allora ti meriti una firma come si deve.', 'Douze heures ? Alors tu mérites une belle signature.'),
        X('Assino, mas rapidinho que o ônibus do time não espera.', 'I’ll sign, but quickly, the team bus won’t wait.', 'Firmo, pero rapidito, que el autobús del equipo no espera.', 'Firmo, ma veloce, il pullman della squadra non aspetta.', 'Je signe, mais vite, le bus de l’équipe n’attend pas.')],
      re: [X('Quero ver a cara deles quando eu mostrar a camisa!', 'I can’t wait to see their faces when I show them the shirt!', '¡Quiero ver la cara que ponen cuando les muestre la camiseta!', 'Voglio vedere le loro facce quando mostro la maglia!', 'J’ai hâte de voir leur tête quand je montrerai le maillot !'),
        X('Tá certo, tá certo. Valeu mesmo assim.', 'Fair enough, fair enough. Thanks anyway.', 'Está bien, está bien. Gracias igual.', 'Va bene, va bene. Grazie lo stesso.', 'D’accord, d’accord. Merci quand même.')],
      fim: X('Agora a volta vai passar voando. Faz um gol pra gente comemorar na estrada!', 'Now the ride home will fly by. Score a goal so we can celebrate on the road!', 'Ahora la vuelta se va a pasar volando. ¡Mete un gol para festejar en la ruta!', 'Adesso il ritorno passerà in un attimo. Segna un gol, così festeggiamo per strada!', 'Maintenant, le retour va passer à toute vitesse. Marque un but pour qu’on fête ça sur la route !') },

    { id: 'aPrimeiroEstadio', quem: 'menino', acomp: 'pai', nome: 'Davi', peso: 3, pode: (c) => c.serie === 'A',
      pede: [X('É a primeira vez que eu venho num estádio desse tamanho! Tem mais gente aqui que na minha cidade inteira!', 'It’s my first time at a stadium this big! There are more people here than in my whole town!', '¡Es la primera vez que vengo a un estadio de este tamaño! ¡Hay más gente aquí que en toda mi ciudad!', 'È la prima volta che vengo in uno stadio così grande! C’è più gente qui che in tutta la mia città!', 'C’est la première fois que je viens dans un stade aussi grand ! Il y a plus de monde ici que dans toute ma ville !'),
        X('Meu pai juntou dinheiro o ano todo pro ingresso. Assina a minha camisa?', 'My dad saved all year for the tickets. Will you sign my shirt?', 'Mi papá ahorró todo el año para la entrada. ¿Me firmas la camiseta?', 'Mio papà ha risparmiato tutto l’anno per il biglietto. Mi firmi la maglia?', 'Mon papa a économisé toute l’année pour les billets. Tu signes mon maillot ?')],
      ops: [X('Claro! E fala pro seu pai que hoje eu jogo por vocês dois.', 'Of course! And tell your dad I’m playing for both of you today.', '¡Claro! Y dile a tu papá que hoy juego por ustedes dos.', 'Certo! E di’ a tuo papà che oggi gioco per tutti e due.', 'Bien sûr ! Et dis à ton papa qu’aujourd’hui je joue pour vous deux.'),
        X('Me dá aqui. Rapidinho, tá?', 'Give it here. Quickly, okay?', 'Dámela. Rapidito, ¿sí?', 'Dammela. Veloce, va bene?', 'Donne. Vite fait, d’accord ?')],
      re: [X('Pai! Ele disse que vai jogar pela gente!|Pai! Ela disse que vai jogar pela gente!', 'Dad! He said he’s playing for us!|Dad! She said she’s playing for us!', '¡Papá! ¡Dijo que va a jugar por nosotros!', 'Papà! Ha detto che gioca per noi!', 'Papa ! Il a dit qu’il allait jouer pour nous !|Papa ! Elle a dit qu’elle allait jouer pour nous !'),
        X('Tá bom...', 'Okay...', 'Bueno...', 'Va bene...', 'D’accord...')],
      fim: X('Vou guardar o ingresso e a camisa pra sempre!', 'I’m keeping the ticket and the shirt forever!', '¡Voy a guardar la entrada y la camiseta para siempre!', 'Terrò il biglietto e la maglia per sempre!', 'Je vais garder le billet et le maillot pour toujours !') },

    { id: 'aSelecaoFa', quem: 'teenF', nome: 'Bia', peso: 3, pode: (c) => c.serie === 'A' && ((c.temp.g | 0) >= 3 || !!(c.ult && c.ult.nota >= 7.5)),
      pede: [X('Eu trouxe a camisa da seleção de propósito. Quero você nela um dia!', 'I brought the national team shirt on purpose. I want to see you in it one day!', 'Traje la camiseta de la selección a propósito. ¡Quiero verte con ella algún día!', 'Ho portato la maglia della nazionale apposta. Voglio vederti con questa un giorno!', 'J’ai apporté le maillot de la sélection exprès. Je veux te voir le porter un jour !'),
        X('Assina nela? Aí, quando você for convocado, eu digo que vi primeiro.|Assina nela? Aí, quando você for convocada, eu digo que vi primeiro.', 'Will you sign it? Then when you get called up, I’ll say I saw it first.', '¿La firmas? Así, cuando te convoquen, digo que yo lo vi primero.', 'Me la firmi? Così, quando ti convocano, dico che l’avevo visto per prima.', 'Tu le signes ? Comme ça, quand tu seras sélectionné, je dirai que je l’avais vu en premier.|Tu le signes ? Comme ça, quand tu seras sélectionnée, je dirai que je l’avais vu en premier.')],
      ops: [X('Combinado! Se eu chegar lá, a primeira foto é com você.', 'Deal! If I make it, the first photo is with you.', '¡Trato hecho! Si llego, la primera foto es contigo.', 'Affare fatto! Se ci arrivo, la prima foto è con te.', 'Marché conclu ! Si j’y arrive, la première photo, c’est avec toi.'),
        X('Tá, me passa. Tô sem tempo.', 'Okay, pass it over. I’m short on time.', 'Ya, pásamela. No tengo tiempo.', 'Va bene, passamela. Non ho tempo.', 'Bon, passe-le. Je n’ai pas le temps.')],
      re: [X('Vou cobrar, hein! Tá gravado aqui no meu celular.', 'I’ll hold you to it! I’ve got it recorded on my phone.', '¡Te lo voy a reclamar, eh! Está grabado en mi celular.', 'Te lo ricorderò, eh! È registrato sul mio telefono.', 'Je te le rappellerai, hein ! C’est enregistré sur mon téléphone.'),
        X('Ah... tá. Obrigada.', 'Oh... okay. Thanks.', 'Ah... vale. Gracias.', 'Ah... va bene. Grazie.', 'Ah... d’accord. Merci.')],
      fim: X('Faz um golaço hoje pro técnico da seleção ver!', 'Score a stunner today so the national team coach sees it!', '¡Mete un golazo hoy para que lo vea el técnico de la selección!', 'Segna un golazo oggi, così lo vede il CT della nazionale!', 'Marque un super but aujourd’hui pour que le sélectionneur le voie !') },

    { id: 'aLibertadores', quem: 'idoso', nome: 'Seu Durval', peso: 4, pode: (c) => c.serie === 'A' && !!c.aG6,
      pede: [X('Meu filho, eu vi o {1} jogar a {cont} quando eu tinha a sua idade. Faz tanto tempo...|Minha filha, eu vi o {1} jogar a {cont} quando eu tinha a sua idade. Faz tanto tempo...', 'My dear, I saw {1} play in the {cont} when I was your age. It was so long ago...', 'Hijo mío, vi al {1} jugar la {cont} cuando tenía tu edad. Hace tanto tiempo...|Hija mía, vi al {1} jugar la {cont} cuando tenía tu edad. Hace tanto tiempo...', 'Figliolo, ho visto il {1} giocare la {cont} quando avevo la tua età. È passato tanto tempo...|Figliola, ho visto il {1} giocare la {cont} quando avevo la tua età. È passato tanto tempo...', 'Mon petit, j’ai vu {1} jouer la {cont} quand j’avais ton âge. Ça fait si longtemps...|Ma petite, j’ai vu {1} jouer la {cont} quand j’avais ton âge. Ça fait si longtemps...'),
        X('Agora o time está lá em cima de novo. Assina pra mim? Antes de eu ver a próxima, quero esse autógrafo.', 'Now the team is near the top again. Will you sign for me? Before I see the next one, I want this autograph.', 'Ahora el equipo está arriba otra vez. ¿Me firmas? Antes de ver la próxima, quiero este autógrafo.', 'Ora la squadra è di nuovo in alto. Me la firmi? Prima di vedere la prossima, voglio questo autografo.', 'Maintenant, l’équipe est de nouveau en haut. Tu me signes ça ? Avant de voir la prochaine, je veux cet autographe.')],
      ops: [X('É uma honra, senhor. Vou fazer de tudo pra levar o {1} de volta pra lá.', 'It’s an honor, sir. I’ll do everything to take {1} back there.', 'Es un honor, señor. Voy a hacer todo para llevar al {1} de vuelta allí.', 'È un onore, signore. Farò di tutto per riportare il {1} lì.', 'C’est un honneur, monsieur. Je vais tout faire pour ramener {1} là-bas.'),
        X('Assino, senhor, mas tô na correria.', 'I’ll sign, sir, but I’m in a rush.', 'Firmo, señor, pero estoy apurado.|Firmo, señor, pero estoy apurada.', 'Firmo, signore, ma vado di corsa.', 'Je signe, monsieur, mais je suis pressé.|Je signe, monsieur, mais je suis pressée.')],
      re: [X('Eu acredito em você. Meu coração ainda aguenta mais uma {cont}.', 'I believe in you. My heart can still handle one more {cont}.', 'Creo en ti. Mi corazón todavía aguanta una {cont} más.', 'Credo in te. Il mio cuore regge ancora un’altra {cont}.', 'Je crois en toi. Mon cœur tient encore pour une autre {cont}.'),
        X('Tudo bem, a juventude tem pressa.', 'That’s fine, young people are always in a hurry.', 'Está bien, la juventud tiene prisa.', 'Va bene, i giovani hanno sempre fretta.', 'Pas de souci, la jeunesse est toujours pressée.')],
      fim: X('Vou pendurar ao lado da foto daquele time antigo.', 'I’ll hang it next to the photo of that old team.', 'La voy a colgar al lado de la foto de aquel equipo antiguo.', 'La appenderò accanto alla foto di quella vecchia squadra.', 'Je vais l’accrocher à côté de la photo de cette vieille équipe.') },

    { id: 'aRival', quem: 'teenM', nome: 'Caíque', peso: 2, pode: (c) => c.serie === 'A' && !!(c.adv && c.adv.nome),
      pede: [X('Eu torço pro {2}, não conta pra ninguém... Mas você joga demais.', 'I support {2}, don’t tell anyone... But you’re amazing.', 'Soy hincha de {2}, no se lo cuentes a nadie... Pero juegas muchísimo.', 'Tifo {2}, non dirlo a nessuno... Ma giochi da paura.', 'Je supporte {2}, ne le dis à personne... Mais tu joues trop bien.'),
        X('Assina aqui no meu caderno? Na camisa do {1} eu não posso, meu irmão me expulsa de casa.', 'Will you sign my notebook? Not the {1} shirt, my brother would kick me out of the house.', '¿Me firmas el cuaderno? En la camiseta del {1} no puedo, mi hermano me echa de casa.', 'Mi firmi il quaderno? Sulla maglia del {1} non posso, mio fratello mi caccia di casa.', 'Tu signes mon cahier ? Sur le maillot de {1}, je ne peux pas, mon frère me mettrait dehors.')],
      ops: [X('Respeito é tudo. Assino, mas hoje eu jogo contra o seu time, viu?', 'Respect is everything. I’ll sign, but today I’m playing against your team, okay?', 'El respeto es todo. Firmo, pero hoy juego contra tu equipo, ¿eh?', 'Il rispetto è tutto. Firmo, ma oggi gioco contro la tua squadra, eh?', 'Le respect, c’est tout. Je signe, mais aujourd’hui je joue contre ton équipe, hein ?'),
        X('Torcedor do {2}? Assino rapidinho, vai.', 'A {2} fan? I’ll sign quickly, go on.', '¿Hincha de {2}? Firmo rapidito, dale.', 'Tifoso del {2}? Firmo in fretta, dai.', 'Supporter de {2} ? Je signe vite fait, allez.')],
      re: [X('Pode ganhar, só não faz gol na gente, tá?', 'You can win, just don’t score against us, okay?', 'Puedes ganar, solo no nos hagas un gol, ¿sí?', 'Potete vincere, ma non segnarci, va bene?', 'Tu peux gagner, mais ne nous marque pas de but, d’accord ?'),
        X('Ih, ficou bravo...|Ih, ficou brava...', 'Uh-oh, now you’re annoyed...', 'Uy, se enojó...', 'Oddio, si è arrabbiato...|Oddio, si è arrabbiata...', 'Oh, il s’est fâché...|Oh, elle s’est fâchée...')],
      fim: X('Um dia você ainda veste a nossa camisa. Pensa nisso!', 'One day you’ll wear our shirt. Think about it!', 'Algún día vas a vestir nuestra camiseta. ¡Piénsalo!', 'Un giorno vestirai la nostra maglia. Pensaci!', 'Un jour, tu porteras notre maillot. Penses-y !') }
  ];
  // a fala da mulher que acha o jogador bonito (namorando ou não)
  const BONITO = {
    namorada: X('Ai, desculpa, mas pessoalmente você é ainda mais bonito. A {6} é uma mulher de sorte, viu?|Ai, desculpa, mas pessoalmente você é ainda mais bonita. A {6} é uma mulher de sorte, viu?', 'Oh, sorry, but you’re even more handsome in person. {6} is one lucky woman, you know?|Oh, sorry, but you’re even more beautiful in person. {6} is one lucky woman, you know?', 'Ay, perdón, pero en persona eres todavía más guapo. {6} es una mujer con suerte, ¿eh?|Ay, perdón, pero en persona eres todavía más guapa. {6} es una mujer con suerte, ¿eh?', 'Scusa, ma dal vivo sei ancora più bello. {6} è una donna fortunata, sai?|Scusa, ma dal vivo sei ancora più bella. {6} è una donna fortunata, sai?', 'Oh, pardon, mais en vrai tu es encore plus beau. {6} a bien de la chance, tu sais ?|Oh, pardon, mais en vrai tu es encore plus belle. {6} a bien de la chance, tu sais ?'),
    namorado: X('Ai, desculpa, mas pessoalmente você é ainda mais bonito. O {6} é um homem de sorte, viu?|Ai, desculpa, mas pessoalmente você é ainda mais bonita. O {6} é um homem de sorte, viu?', 'Oh, sorry, but you’re even more handsome in person. {6} is one lucky man, you know?|Oh, sorry, but you’re even more beautiful in person. {6} is one lucky man, you know?', 'Ay, perdón, pero en persona eres todavía más guapo. {6} es un hombre con suerte, ¿eh?|Ay, perdón, pero en persona eres todavía más guapa. {6} es un hombre con suerte, ¿eh?', 'Scusa, ma dal vivo sei ancora più bello. {6} è un uomo fortunato, sai?|Scusa, ma dal vivo sei ancora più bella. {6} è un uomo fortunato, sai?', 'Oh, pardon, mais en vrai tu es encore plus beau. {6} a bien de la chance, tu sais ?|Oh, pardon, mais en vrai tu es encore plus belle. {6} a bien de la chance, tu sais ?'),
    solteiro: X('Ai, desculpa, mas pessoalmente você é ainda mais bonito. E ainda tá solteiro? O povo dessa cidade tá dormindo.|Ai, desculpa, mas pessoalmente você é ainda mais bonita. E ainda tá solteira? O povo dessa cidade tá dormindo.', 'Oh, sorry, but you’re even more handsome in person. And still single? People in this town must be asleep.|Oh, sorry, but you’re even more beautiful in person. And still single? People in this town must be asleep.', 'Ay, perdón, pero en persona eres todavía más guapo. ¿Y sigues soltero? La gente de esta ciudad está dormida.|Ay, perdón, pero en persona eres todavía más guapa. ¿Y sigues soltera? La gente de esta ciudad está dormida.', 'Scusa, ma dal vivo sei ancora più bello. E sei ancora single? La gente di questa città dorme.|Scusa, ma dal vivo sei ancora più bella. E sei ancora single? La gente di questa città dorme.', 'Oh, pardon, mais en vrai tu es encore plus beau. Et toujours célibataire ? Les gens de cette ville dorment.|Oh, pardon, mais en vrai tu es encore plus belle. Et toujours célibataire ? Les gens de cette ville dorment.'),
  };

  // ------------------------------------------------------------------ o sorteio (as que conversam com os números pesam mais; as já vistas esperam)
  function escolher(c) {
    if (c.forcarSit) { const f = SIT.concat((window.GoleiroVida && window.GoleiroVida.AUTOGRAFOS) || []).find((s) => s.id === c.forcarSit); if (f) return f; }   // (testes)
    const GV = c.gk && window.GoleiroVida ? window.GoleiroVida : null, TODAS = GV ? SIT.filter((s) => !GV.AUTOGRAFOS_SEM.includes(s.id)).concat(GV.AUTOGRAFOS) : SIT;   // (8.14.0) quem reconhece um goleiro
    const ok = TODAS.filter((s) => { try { return s.pode(c); } catch (e) { return false; } });
    const vistos = c.vistos || [];
    let pool = ok.filter((s) => !vistos.includes(s.id)); if (!pool.length) pool = ok.filter((s) => s.id !== vistos[vistos.length - 1]); if (!pool.length) pool = ok;
    let t = 0; for (const s of pool) t += s.peso; let x = Math.random() * t;
    for (const s of pool) { x -= s.peso; if (x <= 0) return s; }
    return pool[pool.length - 1];
  }

  // ------------------------------------------------------------------ A CAMISA (o desenho de frente/costas, a mesma da tela de assinar)
  const CW = 512, CH = 560;
  function silhueta(g) {
    g.beginPath();
    g.moveTo(196, 26); g.lineTo(120, 50); g.lineTo(28, 150); g.lineTo(82, 222); g.lineTo(140, 178);
    g.lineTo(146, 542); g.lineTo(366, 542); g.lineTo(372, 178); g.lineTo(430, 222); g.lineTo(484, 150);
    g.lineTo(392, 50); g.lineTo(316, 26); g.quadraticCurveTo(256, 78, 196, 26); g.closePath();
  }
  // o pedaço do atlas do boneco com a camisa (frente ou costas) e as cores
  function retalho(c, costas) {
    try {
      const o = Object.assign({ pele: '#c68e63', cabelo: '#2a1c12', estilo: 0, rosto: 0, numero: c.numero || 10, nomeCamisa: costas ? c.nomeCamisa : '', corTexto: '#ffffff' }, c.clube.uni, { emblema: c.clube.emb });
      const t = atlasJogador(o), img = t.image, hd = img.width / (typeof ATLAS_W === 'number' ? ATLAS_W : 128);
      const cv = document.createElement('canvas'); cv.width = 32 * hd; cv.height = 32 * hd;
      cv.getContext('2d').drawImage(img, (costas ? 48 : 16) * hd, 0, 32 * hd, 32 * hd, 0, 0, 32 * hd, 32 * hd);
      t.dispose(); return cv;
    } catch (e) { console.warn('[Autógrafos] camisa:', e); return null; }
  }
  function desenharCamisa(g, c, R, costas) {
    const u = c.clube.uni || {}, cor = u.camisa || '#c8352b', gola = u.gola || '#f2f2ee', listra = u.listra || gola;
    g.clearRect(0, 0, CW, CH);
    g.save(); silhueta(g); g.clip();
    g.fillStyle = cor; g.fillRect(0, 0, CW, CH);
    if (R) {
      g.imageSmoothingEnabled = false;
      const n = R.width, bx = 140, bw = 232, bh = 232;
      g.drawImage(R, 0, 0, n, n, bx, 24, bw, bh);                       // o peito (o desenho da camisa, sem esticar)
      const y0 = Math.round(n * 0.4), hh = n - y0, ph = bh * hh / n;    // a barriga: repete a parte de baixo do desenho (sem o escudo), até a barra
      for (let y = 24 + bh - 1; y < CH; y += ph - 1) g.drawImage(R, 0, y0, n, hh, bx, y, bw, ph);
      // as mangas: a cor do lado do desenho
      g.drawImage(R, 0, n * 0.4, n * 0.12, n * 0.3, 20, 40, 130, 190); g.drawImage(R, n * 0.88, n * 0.4, n * 0.12, n * 0.3, 362, 40, 130, 190);
    }
    g.fillStyle = gola; g.beginPath(); g.moveTo(28, 150); g.lineTo(82, 222); g.lineTo(94, 206); g.lineTo(42, 138); g.closePath(); g.fill();   // os punhos
    g.beginPath(); g.moveTo(484, 150); g.lineTo(430, 222); g.lineTo(418, 206); g.lineTo(470, 138); g.closePath(); g.fill();
    g.fillStyle = listra; g.fillRect(140, 524, 232, 18);                // a barra
    g.restore();
    g.lineWidth = 10; g.strokeStyle = gola; g.beginPath(); g.moveTo(198, 30); g.quadraticCurveTo(256, 84, 314, 30); g.stroke();   // a gola
    g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.45)'; silhueta(g); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.moveTo(140, 178); g.lineTo(146, 300); g.moveTo(372, 178); g.lineTo(366, 300); g.stroke();   // as costuras das mangas
    void costas;
  }
  function luminancia(hex) { const n = parseInt(String(hex || '#888').replace('#', ''), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
  // (8.0.7) a cor da caneta: camisa clara (branca) = preta; escura (preta) = branca; LISTRADA (camadas 'aros' ou 'listras' do
  //   uniformes.js) = uma terceira cor, a da paleta mais longe das duas cores das listras
  const rgbDe = (hex) => { const n = parseInt(String(hex || '#888').replace('#', '').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const distCor = (a, b) => { const p = rgbDe(a), q = rgbDe(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const PAL_CANETA = ['#121418', '#f4f1e8', '#f2c230', '#2a64b8', '#c8202e', '#1f8a4d', '#7a3a9a'];
  function corCaneta(c) {
    const u = c.clube.uni || {}, cam = u.camisa || '#c8352b', lis = ((u.modelo && u.modelo.camadas) || u.camadas || []).find((k) => k && (k.t === 'aros' || k.t === 'listras'));
    if (lis) {
      const cores = (lis.c || ['c', 'l']).map((x) => (x === 'c' ? cam : x === 'l' ? u.listra || cam : x === 'g' ? u.gola : x)).filter((x) => typeof x === 'string' && x[0] === '#');
      if (cores.length) { let best = PAL_CANETA[0], bd = -1; for (const p of PAL_CANETA) { const d = Math.min(...cores.map((q) => distCor(p, q))); if (d > bd) { bd = d; best = p; } } return best; }
    }
    return luminancia(cam) < 0.42 ? '#f4f1e8' : '#121418';
  }
  function tracar(g, tracos, cor) {
    g.save(); silhueta(g); g.clip();
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, st] of [[11, cor], [3.2, cor === '#121418' ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.55)']]) {
      g.lineWidth = lw; g.strokeStyle = st;
      for (const t of tracos) { if (!t.length) continue; g.beginPath(); g.moveTo(t[0][0], t[0][1]); if (t.length === 1) g.lineTo(t[0][0] + 0.1, t[0][1]); for (let i = 1; i < t.length; i++) g.lineTo(t[i][0], t[i][1]); g.stroke(); }
    }
    g.restore();
  }
  // a camisa 3D (frente e costas), com a textura que recebe a assinatura
  function camisa3D(c, tamanho) {
    const Rf = retalho(c, false), Rc = retalho(c, true);
    const mk = (R, costas) => { const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; desenharCamisa(cv.getContext('2d'), c, R, costas); return cv; };
    const fr = mk(Rf, false), co = mk(Rc, true);
    const tf = new THREE.CanvasTexture(fr), tc = new THREE.CanvasTexture(co);
    for (const t of [tf, tc]) { t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; }
    const w = 0.62 * tamanho, h = w * CH / CW, g = new THREE.Group();
    const geo = new THREE.PlaneGeometry(w, h);
    const mf = new THREE.MeshLambertMaterial({ map: tf, alphaTest: 0.5, transparent: false }), mc = new THREE.MeshLambertMaterial({ map: tc, alphaTest: 0.5, transparent: false });
    const pf = new THREE.Mesh(geo, mf), pc = new THREE.Mesh(geo, mc); pf.position.z = 0.006; pc.rotation.y = Math.PI; pc.position.z = -0.006;
    g.add(pf, pc);
    const base = mk(Rf, false);
    return { g, w, h, base, Rf, assinar(tracos, cor) { const gg = fr.getContext('2d'); gg.clearRect(0, 0, CW, CH); gg.drawImage(base, 0, 0); tracar(gg, tracos, cor); tf.needsUpdate = true; },
      descartar() { geo.dispose(); mf.dispose(); mc.dispose(); tf.dispose(); tc.dispose(); } };
  }

  // ------------------------------------------------------------------ A TELA DE ASSINAR (o dedo na camisa)
  function cssAut() {
    if (document.getElementById('cssAut')) return;
    const st = document.createElement('style'); st.id = 'cssAut';
    st.textContent = '.autTela{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;padding:6px 0;box-sizing:border-box;background:rgba(6,9,14,.62);touch-action:none;-webkit-user-select:none;user-select:none}'
      + '.autCaixa{display:flex;flex-direction:column;align-items:center;gap:calc(1.2 * var(--avh,1vh));max-width:96vw;padding:calc(1.6 * var(--avh,1vh)) 18px;background:#141922;border:2px solid #f2c230;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.55);color:#f2f2ee;font-family:var(--font-ui,monospace)}'
      + '.autCaixa h3{margin:0;font:700 clamp(16px,calc(3.2 * var(--avh,1vh)),26px)/1.1 var(--font-display,monospace);letter-spacing:.04em;color:#f2c230;text-align:center}'
      + '.autCaixa p{margin:0;font-size:clamp(12px,calc(2.2 * var(--avh,1vh)),16px);opacity:.88;text-align:center}'
      + '.autArea{position:relative;background:radial-gradient(#2b3342,#1a2029);border-radius:10px;padding:6px;touch-action:none}'
      + '.autArea canvas{display:block;height:min(calc(54 * var(--avh,1vh)),70vw);width:auto;aspect-ratio:512/560;touch-action:none;cursor:crosshair}'
      + '.autBtns{display:flex;gap:12px}.autBtns button{min-height:44px;min-width:120px;padding:0 18px;font:700 15px var(--font-ui,monospace);border-radius:8px;border:2px solid #f2c230;cursor:pointer}'
      + '.autBtns [data-ap]{background:transparent;color:#f2c230}.autBtns [data-ok]{background:#f2c230;color:#141922}.autBtns [data-ok]:disabled{opacity:.4;cursor:default}'
      + '.autDica{min-height:1.2em;font-size:13px;color:#f2c230}';
    document.head.appendChild(st);
  }
  function telaAssinar(base, cor, api) {
    cssAut();
    return new Promise((ok) => {
      const el = document.createElement('div'); el.className = 'autTela';
      el.innerHTML = '<div class="autCaixa"><h3></h3><p></p><div class="autArea"><canvas width="' + CW + '" height="' + CH + '"></canvas></div><div class="autDica"></div><div class="autBtns"><button type="button" data-ap></button><button type="button" data-ok disabled></button></div></div>';
      el.querySelector('h3').textContent = api.T(TX.titulo); el.querySelector('p').textContent = api.T(TX.sub);
      const bA = el.querySelector('[data-ap]'), bO = el.querySelector('[data-ok]'), dica = el.querySelector('.autDica');
      bA.textContent = api.T(TX.apagar); bO.textContent = api.T(TX.entregar);
      (document.getElementById('raizJogo') || document.body).appendChild(el);
      const cv = el.querySelector('canvas'), g = cv.getContext('2d'), tracos = []; let atual = null, total = 0;
      const desenhar = () => { g.clearRect(0, 0, CW, CH); g.drawImage(base, 0, 0); tracar(g, tracos, cor); };
      const ponto = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
      const dentro = (p) => { g.save(); silhueta(g); const d = g.isPointInPath(p[0], p[1]); g.restore(); return d; };
      const atualizar = () => { const pronto = total > 260 && tracos.length >= 1; bO.disabled = !pronto; dica.textContent = total > 0 && !pronto ? api.T(TX.mais) : ''; };
      cv.addEventListener('pointerdown', (e) => {
        e.preventDefault(); const p = ponto(e); if (!dentro(p)) return;
        try { cv.setPointerCapture(e.pointerId); } catch (er) { /* nada */ }
        atual = [p]; tracos.push(atual); desenhar();
      });
      cv.addEventListener('pointermove', (e) => {
        if (!atual) return; e.preventDefault();
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const ev of (evs.length ? evs : [e])) { const p = ponto(ev), q = atual[atual.length - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 1.5) continue; total += d; atual.push([q[0] * 0.35 + p[0] * 0.65, q[1] * 0.35 + p[1] * 0.65]); }
        desenhar(); atualizar();
      });
      const solta = () => { if (!atual) return; atual = null; atualizar(); };
      cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta); cv.addEventListener('lostpointercapture', solta);
      bA.onclick = () => { tracos.length = 0; total = 0; desenhar(); atualizar(); };
      bO.onclick = () => { if (bO.disabled) return; el.remove(); ok(tracos.map((t) => t.slice())); };
      el.__teste = { tracos, cv };
      desenhar(); atualizar();
    });
  }

  // ------------------------------------------------------------------ AS POSES (poseFn: depois da pose base do cidade.js)
  const agora = () => performance.now() / 1000;
  // as poses de quem segura a camisa: as mãos ficam na frente do corpo, afastadas na largura dos ombros da camisa (o camisaNasMaos põe a
  //   camisa nelas a cada quadro). P.ax: abre o braço para o lado · P.az: levanta para a frente · P.cx/P.cz: o cotovelo
  const POSE_CAM = { segura: { ax: 0.32, az: 0.78, cx: 0.22, cz: 1.0 }, exibe: { ax: 0.3, az: 1.2, cx: 0.15, cz: 0.6 } };
  function bracosCamisa(m, P, sobe) {
    m.bracoE.rotation.set(-P.ax, 0, P.az + (sobe || 0)); m.bracoD.rotation.set(P.ax, 0, P.az + (sobe || 0)); cot(m.bracoE, -P.cx, P.cz); cot(m.bracoD, P.cx, P.cz);
  }
  function poseSegura(A, m) { bracosCamisa(m, POSE_CAM.segura); }
  function poseExibe(A, m, r) {                                        // mostra a camisa (os braços mais altos e esticados)
    const t = agora() * 4 + (A.ph || 0);
    bracosCamisa(m, POSE_CAM.exibe, Math.sin(t) * 0.04);
    if (A.pula) r.position.y = (A.y || 0) + Math.max(0, Math.sin(t * 1.6)) * 0.06;
  }
  function poseMostra(A, m, r) {                                       // o grito: mostra e sacode a camisa, pulando
    const t = agora() * 8 + (A.ph || 0);
    bracosCamisa(m, POSE_CAM.exibe, -0.2 + Math.sin(t) * 0.1);       // sacode na altura do peito (nunca sobe até o rosto)
    m.bracoE.rotation.x += Math.sin(t * 0.5) * 0.12; m.bracoD.rotation.x += Math.sin(t * 0.5) * 0.12;   // e para os lados
    r.position.y = (A.y || 0) + Math.max(0, Math.sin(t * 0.6)) * 0.13;
  }
  // ---- A CAMISA NAS MÃOS: a cada quadro, os ombros da camisa vão para onde estão as duas mãos de quem segura (nada solto no ar)
  //   frente: a frente da camisa virada para fora (para quem está na frente de quem segura) · giro: vira um pouco (para a câmera)
  const _e = new THREE.Vector3(), _d = new THREE.Vector3(), _c = new THREE.Vector3(), _f = new THREE.Vector3(), _q = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0);
  function maoMundo(b, out) {
    const c = b.cotovelo;
    if (c) { out.set(0, -0.65 - c.position.y, 0); c.localToWorld(out); } else { out.set(0, -0.65, 0); b.localToWorld(out); }
    return out;
  }
  function camisaNasMaos(cam, S) {
    const A = S.A; if (!A || !A.m || !cam.g.parent) return;
    A.m.raiz.updateMatrixWorld(true);
    maoMundo(A.m.bracoE, _e); maoMundo(A.m.bracoD, _d);
    const dist = _e.distanceTo(_d), sx = Math.max(0.75, Math.min(1.45, dist / (0.53 * cam.w)));
    _f.set(1, 0, 0).applyQuaternion(A.m.raiz.getWorldQuaternion(_q)); _f.y = 0; _f.normalize();
    if (!S.frente) _f.negate();
    if (S.giro) _f.applyAxisAngle(_Y, S.giro);
    if (S.dir) _f.set(S.dir[0], 0, S.dir[1]).normalize();              // virada para um lado do mundo (a câmera de lado da entrega)
    _c.addVectors(_e, _d).multiplyScalar(0.5); _c.y -= 0.38 * cam.h; _c.addScaledVector(_f, S.frente ? 0.045 : -0.02);
    const g = cam.g, par = g.parent;
    g.position.copy(par.worldToLocal(_c.clone())); g.scale.set(sx, 1, 1);
    par.updateMatrixWorld(true); g.updateMatrixWorld(true);
    g.lookAt(_c.x + _f.x, _c.y, _c.z + _f.z);
  }
  const PUBLICO = {
    pula(A, m, r) { const f = agora() * 6.5 + A.ph; r.position.y = (A.y || 0) + Math.max(0, Math.sin(f)) * 0.12; m.bracoD.rotation.set(-0.2, 0, 2.75 + Math.sin(f) * 0.22); m.bracoE.rotation.set(0.2, 0, 2.75 + Math.cos(f) * 0.22); },
    palmas(A, m) { const f = agora() * 8 + A.ph, k = (Math.sin(f) + 1) / 2; m.bracoE.rotation.set(-0.15 - 0.3 * k, 0, 1.2); m.bracoD.rotation.set(0.15 + 0.3 * k, 0, 1.2); cot(m.bracoE, -0.6, 0.6); cot(m.bracoD, 0.6, 0.6); },
    acena(A, m) { const f = agora() * 9 + A.ph, k = Math.sin(f); m.bracoD.rotation.set(-0.08, 0, 2.8); cot(m.bracoD, k * 0.4, 0.1); },   // (8.0.17) a mão no alto, o aceno no cotovelo: antes o braço abria para o lado e atravessava a cabeça do vizinho
    celular(A, m) { m.bracoD.rotation.set(0.1, 0, 2.2); cot(m.bracoD, 0.35, 0.9); if (!A.cel) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.15, 0.08), new THREE.MeshLambertMaterial({ color: 0x1a1c22 })); c.position.set(0.05, -0.36, 0); try { m.bracoD.cotovelo.add(c); } catch (e) { /* nada */ } A.cel = c; } },
    grita(A, m, r) { const f = agora() * 3 + A.ph; m.bracoE.rotation.set(-0.2, 0, 2.5 + Math.sin(f) * 0.15); m.bracoD.rotation.set(0.2, 0, 2.5 + Math.sin(f + 1) * 0.15); cot(m.bracoE, -0.4, 0.7); cot(m.bracoD, 0.4, 0.7); r.position.y = (A.y || 0) + Math.max(0, Math.sin(f * 2.2)) * 0.05; },
    bracos(A, m) { m.bracoE.rotation.set(-0.32, 0, 0.62); m.bracoD.rotation.set(0.32, 0, 0.62); cot(m.bracoE, -1.05, 1.5); cot(m.bracoD, 1.05, 1.5); },
    foto(A, m) { m.bracoE.rotation.set(0.35, 0, 1.75); m.bracoD.rotation.set(-0.35, 0, 1.75); cot(m.bracoE, -1.0, 1.4); cot(m.bracoD, 1.0, 1.4); },
  };

  // ------------------------------------------------------------------ O LUGAR (a entrada das delegações do estádio)
  //   x: o corredor do ônibus (oeste, x −16) até o portão (x 9,6, z −8) · o gradil em z −2 (abertura em x 1,95–3,15) · a torcida
  //   atrás do gradil (z −2,7 a −5) · a fachada em z −8 · a câmera do lado de z +
  const ABRE = { x0: 1.95, x1: 3.15 }, MEIO = 2.55, PORTAO = { x: 9.6, z: -8 };
  function cenario(api, c, noite) {
    const Geo = api.Geo, MAT = api.MAT, G = new Geo(), grupo = new THREE.Group(), u = c.clube.uni || {}, c1 = u.camisa || '#c8352b', c2 = u.listra || '#f2f2ee';
    G.box(90, 0.1, 40, '#3c3f45', 0, -0.1, 2);                                     // o asfalto
    G.box(90, 0.02, 0.14, '#e8c547', 0, 0.001, 5.2); for (let x = -40; x < 40; x += 4) G.box(2, 0.02, 0.12, '#dcdcd6', x, 0.001, 8.4);
    G.box(22, 0.03, 2.1, c1, -0.5, 0.002, 0.25);                                  // o tapete do corredor (na cor do clube)
    G.box(22, 0.035, 0.12, c2, -0.5, 0.002, -0.8); G.box(22, 0.035, 0.12, c2, -0.5, 0.002, 1.3);
    G.box(6, 0.03, 2.1, c1, PORTAO.x, 0.002, -4.3, null); G.box(2.1, 0.03, 8, c1, PORTAO.x, 0.002, -4);
    G.box(90, 0.02, 6.4, '#8d8a83', 0, 0, -5.2);                                   // a calçada da torcida (no nível do asfalto: ninguém tropeça no degrau)
    // a fachada do estádio: concreto, a faixa do clube, as colunas, a abertura escura do portão
    const fz = -8.2;
    G.box(70, 10, 0.6, '#9c9890', 0, 0, fz - 0.3);
    G.box(70, 0.9, 0.06, c1, 0, 4.2, fz + 0.02); G.box(70, 0.14, 0.06, c2, 0, 5.1, fz + 0.02); G.box(70, 0.14, 0.06, c2, 0, 4.06, fz + 0.02);
    for (let x = -30; x <= 30; x += 6) if (Math.abs(x - PORTAO.x) > 3) G.box(0.8, 10, 0.5, '#8a867f', x, 0, fz + 0.2);
    G.box(3.4, 3.3, 0.08, '#08090b', PORTAO.x, 0, fz + 0.04); G.box(4.0, 0.3, 0.3, '#5a5d63', PORTAO.x, 3.3, fz + 0.15);
    for (const s of [-1, 1]) G.box(0.3, 3.3, 0.3, '#5a5d63', PORTAO.x + s * 1.85, 0, fz + 0.15);
    G.box(70, 1.2, 4, '#7f7b74', 0, 10, fz - 1.5);                                // a marquise lá em cima
    // as grades (gradil de ferro, na altura da cintura), com a abertura do segurança
    const ferro = '#c3c8cf', zg = -2.0;
    for (const [a, b] of [[-12, ABRE.x0], [ABRE.x1, 8.2]]) {
      G.box(b - a, 0.06, 0.06, ferro, (a + b) / 2, 1.02, zg); G.box(b - a, 0.05, 0.05, ferro, (a + b) / 2, 0.25, zg);
      for (let x = a; x <= b + 0.01; x += 0.22) G.box(0.035, 1.0, 0.035, ferro, x, 0.04, zg);
      for (let x = a; x <= b + 0.01; x += 2.4) { G.box(0.08, 1.06, 0.08, '#9aa0a8', x, 0, zg); G.box(0.5, 0.04, 0.12, '#6c7178', x, 0.02, zg); }
    }
    G.box(0.08, 0.06, 5.9, ferro, 8.2, 1.02, -5.0); G.box(0.08, 0.05, 5.9, ferro, 8.2, 0.25, -5.0);   // o gradil vira para a fachada (fecha a torcida)
    for (let z = -2; z >= -7.9; z -= 0.22) G.box(0.035, 1.0, 0.035, ferro, 8.2, 0.04, z);
    // as faixas de pé (pedestais com fita) do lado da câmera
    for (let x = -9; x <= -1.5; x += 2.5) { G.box(0.06, 0.95, 0.06, '#c9a227', x, 0, 1.75); G.box(0.32, 0.04, 0.32, '#2a2c30', x, 0, 1.75); }   // (só até antes do encontro: a fita não passa na frente da câmera)
    G.box(7.5, 0.07, 0.025, c1, -5.25, 0.84, 1.75);
    // os postes (de noite acesos)
    for (const x of [-14, -4, 6, 16]) { G.box(0.16, 6.5, 0.16, '#5c6066', x, 0, 4.6); G.box(1.2, 0.12, 0.3, '#5c6066', x - 0.5, 6.4, 4.6); }
    grupo.add(G.malha(MAT));
    // as luzes que brilham (sem sombra): lâmpadas dos postes, o letreiro do portão e, de noite, os refletores lá em cima
    const brilho = new THREE.MeshBasicMaterial({ color: noite ? 0xfff2c8 : 0xe8e4d8 }), Gb = [];
    for (const x of [-14, -4, 6, 16]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.24), brilho); l.position.set(x - 0.75, 6.36, 4.6); Gb.push(l); }
    if (noite) for (const x of [-26, -12, 12, 26]) { const l = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 0.3), brilho); l.position.set(x, 15.2, fz - 3); Gb.push(l); const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), new THREE.MeshLambertMaterial({ color: 0x55585e })); p.position.set(x, 11.5, fz - 3.2); Gb.push(p); }
    for (const l of Gb) grupo.add(l);
    if (noite) { const pl = new THREE.PointLight(0xfff0d8, 1.0, 16, 1.6); pl.position.set(MEIO + 1, 4.2, -3.2); grupo.add(pl); }
    // as placas (texturas): o letreiro do portão, o escudo e as faixas penduradas na fachada
    const placa = (w, h, tex, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.1 })); p.position.set(x, y, z); grupo.add(p); return p; };
    const txt = (s, w, h, fundo, cor, px) => api.texCanvas(w, h, (g) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.font = 'bold ' + (px || Math.round(h * 0.56)) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 2, w - 12); }, true);
    placa(3.6, 0.45, txt(api.T(TX.delegacao), 512, 64, '#16181c', '#f2f2ee', 30), PORTAO.x, 3.85, fz + 0.06);
    const emb = api.texCanvas(128, 128, (g) => { try { desenharEmblema(g, 8, 4, 112, 120, c.clube.emb); } catch (e) { g.fillStyle = c1; g.fillRect(16, 8, 96, 112); } }, true);
    placa(3.4, 3.4, emb, -2, 7.1, fz + 0.06);
    placa(10, 0.75, txt(String(c.clube.nome || '').toUpperCase(), 1024, 80, 'rgba(0,0,0,0)', '#f2f2ee', 52), -2, 4.62, fz + 0.07);
    const vamos = api.T(TX.vamos).split('{1}').join(String(c.clube.sigla || c.clube.nome || '').toUpperCase());
    for (const [x, k] of [[-14, 0], [-8, 1], [4.5, 0], [17, 1]]) {
      const t = api.texCanvas(128, 384, (g) => { g.fillStyle = k ? c2 : c1; g.fillRect(0, 0, 128, 384); g.fillStyle = k ? c1 : c2; g.fillRect(0, 0, 128, 16); g.fillRect(0, 368, 128, 16);
        g.save(); g.translate(64, 192); g.rotate(-Math.PI / 2); g.font = 'bold 54px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(vamos, 0, 4, 360); g.restore(); }, true);
      placa(1.3, 3.9, t, x, 5.6, fz + 0.08);
    }
    // as bandeiras nos mastros, atrás da torcida (balançam)
    const bandeiras = [];
    for (const [x, k] of [[-7.5, 0], [-2.6, 1], [5.6, 0], [0.3, 1]]) {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.6, 0.05), new THREE.MeshLambertMaterial({ color: 0xb8bcc2 })); mast.position.set(x, 1.9, -5.7); grupo.add(mast);
      const tex = api.texCanvas(64, 40, (g) => { g.fillStyle = k ? c2 : c1; g.fillRect(0, 0, 64, 40); g.fillStyle = k ? c1 : c2; g.fillRect(0, 14, 64, 12); }, true);
      const geo = new THREE.PlaneGeometry(1.5, 0.95, 10, 4), b = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
      b.position.set(x + 0.77, 3.15, -5.7); grupo.add(b); bandeiras.push({ b, geo, base: Float32Array.from(geo.attributes.position.array), ph: x });
    }
    // o ônibus do clube parado na ponta do corredor (a porta para o lado da câmera)
    let bus = null; try { bus = c.onibus && c.onibus(); if (bus) { bus.position.set(-16, 0, 2.3); grupo.add(bus); } } catch (e) { console.warn('[Autógrafos] ônibus:', e); }
    return { grupo, bandeiras, bus };
  }

  let _clarao = null;
  function clarao() {                                                   // o brilho redondo do flash (o miolo branco e a borda sumindo)
    if (_clarao) return _clarao;
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,250,0.95)'); r.addColorStop(0.6, 'rgba(220,235,255,0.35)'); r.addColorStop(1, 'rgba(200,220,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); _clarao = new THREE.CanvasTexture(c); return _clarao;
  }
  // ------------------------------------------------------------------ AS PESSOAS
  const ROUPA_FA = 4;                                                     // camiseta de barra colorida (nas cores do clube)
  function pessoa(api, sem, quem, cores, roupa) {
    const fem = quem === 'menina' || quem === 'teenF' || quem === 'mulher' || quem === 'idosa';
    const ap = api.gerarAparencia(sem, fem ? 'F' : 'M');
    const crianca = quem === 'menino' || quem === 'menina', teen = quem === 'teenM' || quem === 'teenF';
    if (crianca || teen) ap.barba = 0;
    if (quem === 'idoso' || quem === 'idosa') { ap.cabelo = '#d6d6d2'; ap.corBarba = '#d6d6d2'; }
    // (os cortes de cabelo das mulheres e meninas: sempre um comprido/preso; sem o sorteio dar um corte que confunda quem é quem)
    const LONGOS = quem === 'menina' ? [33, 34, 35] : quem === 'teenF' ? [35, 31, 14, 23] : quem === 'idosa' ? [16, 36] : [14, 12, 31, 23, 37, 34];
    if (fem) ap.estilo = LONGOS[Math.abs(sem) % LONGOS.length];
    if (quem !== 'idoso' && quem !== 'idosa' && /^#(d6d6d2|d8d8d8|8d8f93|eee7d2|b8bcc3|46484d)$/i.test(String(ap.cabelo || ''))) { ap.cabelo = '#3a2a1c'; ap.corBarba = '#3a2a1c'; }   // cabelo branco só nos idosos
    const extra = crianca ? { cabecao: 1.5, escala: 0.68 } : teen ? { cabecao: 1.12, escala: 0.88 } : null;
    const A = api.criarNPCFixo(ap, fem, roupa == null ? ROUPA_FA : roupa, cores, extra);
    A.ph = (sem % 97) * 0.37; A.fem = fem; A.esc = extra ? extra.escala : 1;
    return A;
  }
  // a camisa nas mãos de alguém (o tamanho real não muda com a escala do boneco)
  // ------------------------------------------------------------------ A CENA
  let mdoR = false;   // (8.5.2) as situações do melhor do mundo (mdoReacoes.js)
  async function cena(api, c) {
    if (c.mdo && !mdoR) try { const R = await Fases.carregar('mdoReacoes'); if (R && R.AUT) { mdoR = true; for (const x of R.AUT) if (!SIT.some((q) => q.id === x.id)) SIT.push(x); } } catch (e) { /* sem elas */ }
    const S = api.S(), J = S.jog, sit = escolher(c);
    if (!sit) return null;
    let nomeSit = sit.nome; try { const Pm = S.metro && S.metro._M && S.metro._M.pais; if (Pm && Pm.local) nomeSit = Pm.local(sit.nome, ['mulher', 'menina', 'teenF', 'idosa'].includes(sit.quem)); } catch (e) { /* o nome de sempre */ }   // (8.1.4) o torcedor de fora tem nome do país do clube
    const T = api.T, tt = (k) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = c.fem ? (q[1] || q[0]) : q[0]; } return s; };
    const V = ['', c.clube.nome, c.adv ? c.adv.nome : '', sit.v3 ? sit.v3(c) : c.ult ? c.ult.adv : '', sit.v4 ? sit.v4(c) : c.ult ? c.ult.g : 0, c.temp.a, c.parceiro ? c.parceiro.nome : '', c.temp.g, nomeSit, c.ult ? String(c.ult.nota).replace('.', ',') : ''];
    const fx = (k) => tt(k).replace(/\{(\d)\}/g, (m, i) => (i === '0' ? c.nome : V[+i] != null ? String(V[+i]) : m)).replace(/\{cont\}/g, c.cont || 'Libertadores');   // (8.1.1, pedido do Herick) {cont}: a continental do país onde ele joga (na Inglaterra o Seu Durval fala da Liga dos Campeões)
    const noite = c.h >= 18 || c.h < 6;
    const sementeBase = 9100 + Math.floor(Math.random() * 5000);
    // o lugar
    const cen = cenario(api, c, noite);
    const R = { nome: 'chegadaEstadio', grupo: cen.grupo, col: [], pisos: [], entrada: { x: -12.3, z: 3.9, yaw: yawPara(0, -1) }, cam: { dist: 6, pitch: 0.4, yaw: 0 },
      fundo: noite ? '#0b1322' : '#8ec5ea', lim: { x0: -40, x1: 40, z0: -20, z1: 20 }, semRelogio: true, semSaida: true, alvos: () => {},
      luz: noite ? { ceu: '#5a6a9a', chao: '#22252c', hi: 0.62, sol: '#ffe6bc', si: 0.62, sp: [6, 30, 26] } : { ceu: '#ffffff', chao: '#55604a', hi: 0.76, sol: '#fff4e0', si: 0.78, sp: [18, 60, 28] } };
    api.entrarLugarExtra(R);
    const meusAntes = S.meus.has(J.m), visAntes = J.m.raiz.visible, modoAntes = S.modo;
    S.meus.add(J.m); J.m.raiz.visible = true; J.rota = null; J.sentado = false; J.gesto = null; J.poseFn = null;
    S.modo = 'cena';
    let capt = null;   // (8.0.13) dentro de um plano que anda, o cam() só devolve a posição (quem desenha é o quadro do jogo)
    const cam = (o) => { if (capt) { capt(o); return; } S.camCena = o; if (S.cam) S.cam.snap = true; };
    let ctlAntes = null; try { const U = api.UI && api.UI(); if (U && U.ctl) { ctlAntes = U.ctl.hidden; U.ctl.hidden = true; } } catch (e) { /* nada */ }
    const atores = [];
    const uniF = c.clube.uni || {}, coresFa = [uniF.camisa || '#c8352b', '#2a3f66', uniF.listra || '#f2f2ee', uniF.listra || '#f2f2ee'];
    // a torcida atrás do gradil (2 fileiras e uma de trás, menos onde o torcedor sai), os seguranças e os fotógrafos
    const tipos = ['pula', 'palmas', 'acena', 'celular', 'grita', 'palmas', 'acena', 'pula'];
    let n = 0;
    for (const [z, x0, x1, passo] of [[-2.55, -10.6, 7.6, 1.02], [-3.45, -10.1, 7.6, 1.08], [-4.4, -9.6, 7.2, 1.35]]) {
      for (let x = x0; x <= x1; x += passo) {
        const xx = x + (Math.sin(n * 7.1) * 0.12);
        if (z > -4 && xx > ABRE.x0 - 0.45 && xx < ABRE.x1 + 0.35) continue;   // o caminho do torcedor até a abertura fica livre
        const q = n % 9 === 4 ? 'menino' : n % 5 === 2 ? 'mulher' : n % 11 === 7 ? 'idoso' : n % 7 === 3 ? 'teenF' : 'homem';
        const roupa = n % 4 === 3 ? 0 : n % 6 === 5 ? 8 : ROUPA_FA;
        const A = pessoa(api, sementeBase + n * 13, q, n % 3 === 2 ? [uniF.listra || '#f2f2ee', '#23262d', uniF.camisa || '#c8352b', uniF.camisa || '#c8352b'] : coresFa, roupa);
        A.x = xx; A.z = z + Math.cos(n * 3.3) * 0.08; A.y = 0; A.yaw = A.yawAlvo = yawPara(-xx * 0.05 + (MEIO - xx) * 0.04, 1);
        A.poseFn = PUBLICO[tipos[n % tipos.length]]; atores.push(A); n++;
      }
    }
    const preto = ['#1c1d22', '#16171b', '#e6e6e0', '#e6e6e0'];
    const seg = pessoa(api, sementeBase + 777, 'homem', preto, 5); seg.x = ABRE.x1 + 0.75; seg.z = -1.55; seg.yaw = seg.yawAlvo = yawPara(0.2, 1); seg.poseFn = PUBLICO.bracos; atores.push(seg);
    const seg2 = pessoa(api, sementeBase + 778, 'homem', preto, 5); seg2.x = PORTAO.x + 2.3; seg2.z = -6.9; seg2.yaw = seg2.yawAlvo = yawPara(-0.3, 1); seg2.poseFn = PUBLICO.bracos; atores.push(seg2);
    const fotos = [];
    for (const [x, z, k] of [[11.5, -0.4, 0], [11.7, -2.6, 1]]) {
      const F = pessoa(api, sementeBase + 900 + k, k ? 'mulher' : 'homem', ['#2b2f36', '#23262d', '#2b2f36', '#2b2f36'], 1);
      F.x = x; F.z = z; F.yaw = F.yawAlvo = yawPara(-1, k ? 0.6 : 0.2); F.poseFn = PUBLICO.foto; atores.push(F);
      const cb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.26), new THREE.MeshLambertMaterial({ color: 0x111214 })); cb.position.set(0.38, 1.6, 0); F.m.raiz.add(cb);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fl.scale.set(0.95, 0.95, 1); fl.position.set(0.55, 1.68, 0); fl.visible = false; F.m.raiz.add(fl);
      fotos.push({ fl, prox: 1 + k * 0.7 });
    }
    // o torcedor (na abertura do gradil, na frente: ninguém na frente dele) e quem veio com ele (do lado, no gradil)
    const coresDele = sit.rival ? [(c.adv.uni || {}).camisa || '#2a4f9a', '#23262d', (c.adv.uni || {}).listra || '#f2f2ee', (c.adv.uni || {}).listra || '#f2f2ee'] : coresFa;
    const semFa = 7000 + [...sit.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 100000, 7);   // a mesma pessoa sempre que a situação voltar
    const fa = pessoa(api, semFa, sit.quem, coresDele, sit.quem === 'idoso' || sit.quem === 'idosa' ? 6 : ROUPA_FA);
    fa.x = MEIO; fa.z = -2.35; fa.y = 0; fa.yaw = fa.yawAlvo = yawPara(0, 1); fa.poseFn = poseMostra; fa.vel = 1.2; fa.tipo = 'cena'; atores.push(fa);   // tipo 'cena': anda pelo andar() do cidade.js
    if (sit.touca) { const tc = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3a7bd5 })); tc.position.set(0, 1.56, 0); tc.scale.set(1, 0.9, 1); try { (fa.m.cabeca && fa.m.cabeca.parent ? fa.m.troncoInteiro : fa.m.raiz).add(tc); } catch (e) { fa.m.raiz.add(tc); } fa.touca = tc; }
    let acomp = null;
    if (sit.acomp) { acomp = pessoa(api, sementeBase + 4322, sit.acomp === 'mae' ? 'mulher' : 'homem', coresFa); acomp.x = ABRE.x0 - 0.42; acomp.z = -2.45; acomp.y = 0; acomp.yaw = acomp.yawAlvo = yawPara(0.5, 1); acomp.poseFn = PUBLICO.acena; atores.push(acomp); }
    const nomeFa = nomeSit, vozFa = sit.quem === 'menino' || sit.quem === 'teenM' ? 4 : sit.quem === 'idoso' ? 1 : sit.quem === 'homem' ? 3 : 0;
    S.falantesExtra = S.falantesExtra || {};
    S.falantesExtra.fa = { A: fa, nome: nomeFa, voz: vozFa };
    S.falantesExtra.seg = { A: seg, nome: T(TX.seg), voz: 3 };
    // a camisa (sempre nas mãos de alguém: o quadro põe os ombros dela nas duas mãos)
    const camisa = camisa3D(c, sit.quem === 'menino' || sit.quem === 'menina' ? 0.8 : 1);
    cen.grupo.add(camisa.g);
    const segura = { A: fa, frente: true, giro: 0 };
    const segurar = (A, frente, giro, dir) => { segura.A = A; segura.frente = frente; segura.giro = giro || 0; segura.dir = dir || null; };
    const caneta = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.03), new THREE.MeshLambertMaterial({ color: 0x15171b })); caneta.position.set(0.04, -0.37, 0); caneta.visible = false;
    try { J.m.bracoD.cotovelo.add(caneta); } catch (e) { /* nada */ }
    // o que mexe a cada quadro: as bandeiras, os flashes, a camisa nas mãos e a câmera que anda
    let vivo = true;
    const t0 = agora();
    const quadro = () => {
      if (!vivo) return;
      const t = agora() - t0;
      for (const B of cen.bandeiras) { const P = B.geo.attributes.position, b = B.base; for (let i = 0; i < P.count; i++) { const x = b[i * 3] + 0.75; P.setZ(i, Math.sin(x * 3.2 - t * 5 + B.ph) * 0.09 * x); } P.needsUpdate = true; }
      for (const f of fotos) { f.fl.visible = t > f.prox && t < f.prox + 0.1; if (t > f.prox + 0.1) f.prox = t + 0.4 + Math.random() * 1.1; }
      try { camisaNasMaos(camisa, segura); } catch (e) { /* nada */ }
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
    // (8.0.13) a câmera que anda é uma função que o próprio quadro do jogo chama antes de desenhar (antes era um requestAnimationFrame
    //   separado, um quadro atrasado em relação ao personagem; no celular a 60 quadros o boneco parecia tremer na tela)
    const seguir = (fn) => { const f = () => { let o = null; capt = (x) => { o = x; }; try { fn(); } finally { capt = null; } return o; }; S.camCena = f; if (S.cam) S.cam.snap = true; return f; };
    const plano = async (dur, fn) => { const ini = agora(); const f = seguir(() => { const k = Math.min(1, (agora() - ini) / dur); fn(k * k * (3 - 2 * k)); }); await api.esperar(dur * 1000); if (S.camCena === f) S.camCena = f(); };
    const fala = (quem, s) => api.fala(quem, s);
    const kid = sit.quem === 'menino' || sit.quem === 'menina', teen = sit.quem === 'teenM' || sit.quem === 'teenF';
    const rostoFa = kid ? 1.05 : teen ? 1.42 : 1.64, rostoJ = 1.64;
    // as câmeras da conversa (o rosto de quem fala, por cima do ombro do outro, no terço de cima: a caixa de fala fica embaixo)
    const JX = MEIO + 0.55, FX = MEIO - 0.58, ZC = 0.8;
    const camFa = { px: JX + 0.55, py: rostoFa + 0.2, pz: ZC + 2.5, tx: FX + 0.15, ty: rostoFa - 0.38, tz: ZC };   // 3/4 do rosto de quem pede (o jogador na beira da tela)
    const camJ = { px: FX - 0.55, py: 1.78, pz: ZC + 2.5, tx: JX - 0.15, ty: rostoJ - 0.42, tz: ZC };
    const camDuo = { px: MEIO + 0.05, py: 1.15, pz: ZC + 3.0, tx: MEIO + 0.05, ty: 0.95, tz: ZC };
    const falaFa = async (k) => { cam(camFa); await fala('fa', fx(k)); };
    const falaJ = async (k) => { cam(camJ); await fala('jog', fx(k)); };
    let pop = 0, escolha = 0;
    try {
      // 1. o ônibus parado, o jogador desce e vem pelo corredor; a torcida no gradil
      // (8.0.17, pedido do Herick) sem a caminhada do ônibus até o tapete: a cena já começa com ele no tapete e o grito do torcedor
      J.x = JX; J.z = ZC; J.rota = null; J.andando = false; J.y = 0; J.yaw = J.yawAlvo = yawPara(-0.35, -1);
      // 2. o grito: o torcedor, na abertura do gradil, sacode a camisa (de frente, ninguém na frente dele)
      cam({ px: MEIO + 0.35, py: rostoFa + 0.12, pz: 0.6, tx: MEIO, ty: rostoFa - 0.38, tz: -2.35 });
      await api.preto(false, 650);
      await fala('fa', fx(TX.grita));
      cam({ px: MEIO + 2.4, py: 1.55, pz: 1.0, tx: MEIO + 0.4, ty: 1.15, tz: -1.9 });   // o segurança (e o torcedor do lado dele)
      seg.yawAlvo = yawPara(-1, 1.1); seg.poseFn = null; seg.gesto = 'acena'; seg.t = 0;
      await fala('seg', T(TX.passa)); api.Dialogo.esconder();
      seg.gesto = null; seg.poseFn = PUBLICO.bracos; seg.yawAlvo = yawPara(0.2, 1);
      // 3. ele passa pela abertura e vem até o jogador (a câmera de lado: ninguém na frente dele)
      fa.poseFn = poseSegura;
      if (acomp) acomp.poseFn = PUBLICO.palmas;
      const vem = api.andar(fa, [[MEIO, -1.4], [FX, ZC]], 1.15);
      await plano(2.6, (k) => cam({ px: MEIO - 2.4 + 0.3 * k, py: 1.5, pz: ZC + 2.7, tx: MEIO, ty: 0.9, tz: -1.0 + 1.6 * k }));
      await vem; fa.yawAlvo = yawPara(1, 0.7); J.yawAlvo = yawPara(-1, 0.6); segurar(fa, true, -0.7);   // um de frente para o outro, um pouco abertos para a câmera
      await api.esperar(250);
      // 4. o pedido (o motivo, de verdade) e a resposta
      let p1 = sit.pede[0];
      if (sit.id === 'bonito') p1 = c.parceiro ? (c.parceiro.fem ? BONITO.namorada : BONITO.namorado) : BONITO.solteiro;
      await falaFa(p1);
      await falaFa(sit.pede[1]);
      cam(camFa);
      escolha = await api.Escolha.mostrar(T(TX.responde), [fx(sit.ops[0]), fx(sit.ops[1])]);
      api.Dialogo.esconder();
      await falaJ(sit.ops[escolha]);
      pop = escolha === 0 ? 1 : -1;
      api.Dialogo.esconder();
      // 5. a entrega: o torcedor estende a camisa e o jogador pega (de lado, os dois na tela)
      cam(camDuo); fa.poseFn = poseExibe; segurar(fa, true, 0, [0.3, 1]);
      await api.esperar(700);
      J.poseFn = poseSegura; segurar(J, false, 0, [0.15, 1]); fa.poseFn = escolha === 0 ? poseMostra : null; fa.pula = escolha === 0;
      if (acomp) acomp.poseFn = escolha === 0 ? PUBLICO.pula : PUBLICO.palmas;
      await api.esperar(450);
      await falaFa(sit.re[escolha]);
      fa.poseFn = null; fa.pula = false;
      api.Dialogo.esconder();
      // 6. a tela de assinar (o dedo na camisa); por trás, o jogador com a camisa nas mãos e a caneta
      segurar(J, false, 0, [-0.55, 1]); caneta.visible = true; cam(camJ);   // virada para a câmera (por cima do ombro do torcedor)
      await api.esperar(450);
      const tracos = await telaAssinar(camisa.base, corCaneta(c), api);
      camisa.assinar(tracos, corCaneta(c));
      await api.esperar(250);
      caneta.visible = false;
      await falaJ(TX.toma); api.Dialogo.esconder();
      // 7. devolve; o jogador dá um passo para o lado e o torcedor mostra a camisa assinada para a câmera
      cam(camDuo); segurar(J, false, 0, [-0.3, 1]); await api.esperar(300);
      fa.poseFn = poseExibe; segurar(fa, true, 0, [0.3, 1]); J.poseFn = null;
      await api.esperar(500);
      await api.andar(J, [[MEIO + 1.9, ZC - 0.2]], 1.0); J.yawAlvo = yawPara(-1, -0.1);
      fa.yawAlvo = yawPara(0, 1); fa.pula = escolha === 0; segurar(fa, true, 0);   // a frente (assinada) virada para a câmera
      if (acomp) acomp.poseFn = PUBLICO.palmas;
      // o enquadramento: da barra da camisa até o alto da cabeça, nos 62% de cima da tela (a caixa de fala cobre o resto)
      const topo = kid ? 1.85 : teen ? 2.08 : 2.3, baixo = kid ? 0.16 : teen ? 0.4 : 0.52;   // (o alto da cabeça com folga: a cabeça grande da criança cabe inteira)
      const tot = (topo - baixo) / 0.6, dC = tot / 1.0, cy = topo - tot / 2;   // (fov 55: a altura vista é ~1,04 x a distância)
      cam({ px: FX + 0.05, py: cy + 0.1, pz: ZC + dC, tx: FX - 0.05, ty: cy, tz: ZC });
      await api.esperar(500);
      await fala('fa', fx(sit.fim));
      api.Dialogo.esconder();
      // 8. ele volta para o gradil; o jogador acena para ele (de frente) e entra no portão (a câmera vai atrás)
      fa.poseFn = poseSegura; fa.pula = false;
      const volta = api.andar(fa, [[MEIO, -1.3], [MEIO, -2.35]], 1.2);
      J.yawAlvo = yawPara(-0.6, -1);
      cam({ px: MEIO + 0.8, py: 1.4, pz: -1.15, tx: MEIO + 1.9, ty: 1.1, tz: ZC - 0.2 });
      await api.esperar(900);
      J.gesto = 'acena'; J.t = 0;
      await api.esperar(1500);
      await volta.catch(() => {});
      fa.yawAlvo = yawPara(0, 1); fa.poseFn = poseMostra;
      J.gesto = null;
      const entra = api.andar(J, [[PORTAO.x, ZC + 0.1], [PORTAO.x, -7.6]], 1.45);
      let fim = false; entra.then(() => { fim = true; });
      seguir(() => cam({ px: J.x - 0.9, py: 2.15, pz: Math.min(3.4, Math.max(J.z + 4.6, 0.7)), tx: J.x + 0.1, ty: 1.2, tz: J.z - 1.6 }));   // atrás dele, no corredor (sem passar por cima da torcida)
      for (let k = 0; k < 140 && !fim && J.z > -6.6; k++) await api.esperar(100);
      await api.preto(true, 600);
    } finally {
      vivo = false;
      const tela = document.querySelector('.autTela'); if (tela) tela.remove();
      try { api.Dialogo.esconder(); } catch (e) { /* nada */ }
      try { delete S.falantesExtra.fa; delete S.falantesExtra.seg; } catch (e) { /* nada */ }
      J.poseFn = null; J.gesto = null; try { if (caneta.parent) caneta.parent.remove(caneta); } catch (e) { /* nada */ }
      try { camisa.descartar(); } catch (e) { /* nada */ }
      try { if (cen.bus && cen.bus.userData && cen.bus.userData.descartar) cen.bus.userData.descartar(); } catch (e) { /* nada */ }
      S.camCena = null;
      await api.sairDoLugar(true);
      try { const U = api.UI && api.UI(); if (U && U.ctl && ctlAntes != null) U.ctl.hidden = ctlAntes; } catch (e) { /* nada */ }
      S.modo = modoAntes; if (!meusAntes) S.meus.delete(J.m); J.m.raiz.visible = visAntes;
    }
    return { id: sit.id, pop, escolha };
  }

  const MOD = { id: 'autografos', nome: 'Autógrafos na chegada', nucleoMinimo: '7.5.9', iniciar() {}, cena, SIT, escolher, _telaAssinar: telaAssinar, _camisa3D: camisa3D };
  if (window.FutebolJS && window.FutebolJS.registrarFase) window.FutebolJS.registrarFase(MOD);
})();
