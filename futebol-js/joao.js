/* =====================================================================
   FUTEBOL JS · joao.js · (7.6.14) O JOÃO PINHA (arquivo SEPARADO, como julia.js / fimdesemana.js)
   ---------------------------------------------------------------------
   (8.2.3) as cenas de 30, 60 e 100 refeitas com o diretor (direcao.js): na de 60 a jogada acontece de verdade no campo da várzea (dribles,
     goleiro, gol) enquanto ele narra.
   (8.0.59) MODO CARREIRA: conviteCarreira(o), o reencontro na porta da várzea ("lembra de mim? da escola!") e o convite para o torneio.
   O João é o melhor amigo de infância (Fase 1: a bola de futsal nova, "MINHA BOLA!"). Fala sem parar, narra os próprios lances como
   locutor de rádio, sonha em narrar futebol de verdade, é leal e animado. Mora na Casa do João (a casa com degrau, na rua de terra).
   O que ele JÁ fazia continua no cidade.js: segunda e quarta espera a galera no portão do sintético (o racha). Aqui fica o resto:
     · TERÇA, QUINTA e SEXTA: das 18h às 20h sentado no degrau de casa, com o radinho (ouvindo o jogo).
     · SÁBADO: chutes a gol na várzea vazia (8h–10h) · a vitrine da Golaço Esportes (10h30–11h30) · almoço em casa · narra da
       arquibancada da várzea (14h–16h30) · casa · o pagode da praça (19h–21h30) · casa.
     · DOMINGO: pastel e caldo de cana na feira (8h–9h30) · casa · pesca no deque oeste do lago (14h–16h) · o radinho num banco da
       praça (16h15–18h30, o Brasileirão) · o degrau de casa (18h30–20h) · casa.
     · Dia de jogo do TORNEIO DO SINTÉTICO (torneios.js): ele está no jogo (uma hora antes até 2h30 depois) e some da rotina.
   CONVERSAR: na 1ª conversa fora do racha ele conta a rotina (e a casa entra no mapa); depois as falas reagem ao que ele está fazendo.
   Corações (Amizade 'joao'): conversar (+2, duas por dia), as escolhas das cenas e dos encontros.
     · CENA DOS 30 (todos): a bola da escola, na porta da casa dele (sábado, 17h).
     · CENA DOS 60 (todos): o teste de narrador da rádio, na várzea (sábado, 10h).
     · CENA DOS 100 (todos): de noite no sintético (sábado, 21h): o resultado do teste. Jogadora: "o que a gente é?" (com saída de
       amizade). Jogador: o "irmão que a vida me deu".
     · 50: CHAMAR PARA SAIR. Jogadora: domingo às 9h — 1º pastel e caldo de cana na feira · 2º pescaria na ponta do píer ·
       3º narrar a praça num banco · do 4º em diante, um rolê sem falas. Dar bolo: −20 (o 2º fecha a porta). Jogador: ele agradece,
       com todo o respeito, e diz que é hétero (a amizade continua igual; a opção não volta).
     · PEDIR EM NAMORO (só jogadora, 100 e a cena dos 100 sem grosseria). Namorando a Lúcia ou a Júlia, ele recusa — e elas, ele.
   Em toda escolha romântica há uma saída de AMIZADE e uma grosseria (−5, arrogância).
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · limpar().
   - (8.4.22) o que o João diz do namoro com a Violeta, o Índigo e o Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const pk = (l) => l[Math.floor(Math.random() * l.length)];

  const TX = {
    falar: X('Falar com o João', 'Talk to João', 'Hablar con João', 'Parla con João', 'Parler à João'),
    nome: X('João', 'João', 'João', 'João', 'João'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    sair: X('Chamar para sair', 'Ask him out', 'Invitarlo a salir', 'Chiedergli di uscire', 'L’inviter à sortir'),
    namoro: X('Pedir em namoro', 'Ask him to be your boyfriend', 'Pedirle que sea tu novio', 'Chiedergli di stare insieme', 'Lui demander de sortir ensemble'),
    tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    oQue: X('E aí, manda!', 'So, go ahead!', '¡Dale, dime!', 'Allora, dimmi!', 'Alors, vas-y !'),
    encontrar: X('Encontrar o João', 'Meet João', 'Encontrarte con João', 'Incontrare João', 'Retrouver João'),
    abracar: X('Abraçar', 'Hug', 'Abrazar', 'Abbracciare', 'Faire un câlin'),
    beijar: X('Beijar', 'Kiss', 'Besar', 'Baciare', 'Embrasser'),
    toca: X('Toca aqui', 'High five', 'Choca esos cinco', 'Batti il cinque', 'Tope là'),
    comoDespede: X('Como você se despede?', 'How do you say goodbye?', '¿Cómo te despides?', 'Come lo saluti?', 'Comment tu dis au revoir ?'),
  };

  // ------------------------------------------------------------------ a 1ª conversa fora do racha: ele conta a rotina
  const PRIMEIRA = [
    X('Ô, {0}! Você me achou fora do racha! Pois é, eu não paro: sábado de manhã eu chuto bola na várzea, de tarde eu narro o jogo da arquibancada e de noite tem pagode na praça.', 'Hey, {0}! You found me outside the pickup game! Yep, I never stop: Saturday mornings I kick balls at the amateur field, in the afternoon I commentate the game from the stands, and at night there’s pagode in the square.', '¡Eh, {0}! ¡Me encontraste fuera del picadito! Pues sí, no paro: el sábado por la mañana pateo en el campo de barrio, por la tarde narro el partido desde la grada y a la noche hay pagode en la plaza.', 'Ehi, {0}! Mi hai trovato fuori dalla partitella! Già, non mi fermo mai: il sabato mattina tiro in porta al campo di quartiere, il pomeriggio faccio la telecronaca dalla tribuna e la sera c’è il pagode in piazza.', 'Hé, {0} ! Tu m’as trouvé en dehors du match ! Eh oui, je ne m’arrête jamais : le samedi matin je tire au but au terrain du quartier, l’après-midi je commente le match depuis la tribune et le soir il y a du pagode sur la place.'),
    X('Domingo é pastel na feira cedinho, pescaria no deque de tarde e o radinho na praça. Durante a semana, o degrau lá de casa é a minha cabine de transmissão. Aparece!', 'Sunday is pastel at the market early, fishing on the dock in the afternoon and the little radio in the square. During the week, the step at my house is my broadcast booth. Drop by!', 'El domingo es pastel en la feria tempranito, pesca en el muelle por la tarde y la radio en la plaza. Entre semana, el escalón de mi casa es mi cabina de transmisión. ¡Pásate!', 'La domenica è pastel al mercato di buon’ora, pesca sul pontile il pomeriggio e la radiolina in piazza. In settimana, il gradino di casa mia è la mia cabina di trasmissione. Passa!', 'Le dimanche, c’est pastel au marché de bonne heure, pêche sur le ponton l’après-midi et la petite radio sur la place. En semaine, la marche de ma maison, c’est ma cabine de commentateur. Passe me voir !'),
  ];
  // o "oi" de cada momento (um por momento por dia)
  const OI = {
    chute: [X('E o João Pinha parte pra cobrança... bateu... GOOOOL! Viu isso? O goleiro imaginário nem se mexeu!', 'And João Pinha steps up... shoots... GOOOOAL! Did you see that? The imaginary keeper didn’t even move!', 'Y João Pinha va a patear... le pegó... ¡GOOOOL! ¿Viste eso? ¡El arquero imaginario ni se movió!', 'E João Pinha va sul pallone... tira... GOOOOL! Hai visto? Il portiere immaginario non si è nemmeno mosso!', 'Et João Pinha s’élance... frappe... BUUUUT ! Tu as vu ça ? Le gardien imaginaire n’a même pas bougé !'),
      X('Sábado de manhã a várzea é minha. Cem chutes antes do almoço, que nem o Zico fazia.', 'Saturday mornings the field is mine. A hundred shots before lunch, just like Zico used to do.', 'El sábado por la mañana el campo es mío. Cien remates antes del almuerzo, como hacía Zico.', 'Il sabato mattina il campo è mio. Cento tiri prima di pranzo, come faceva Zico.', 'Le samedi matin, le terrain est à moi. Cent frappes avant le déjeuner, comme faisait Zico.')],
    vitrine: [X('Olha essa chuteira, {0}. Olha o brilho. Um dia ela é minha. Tô juntando moeda num pote de margarina.', 'Look at that boot, {0}. Look at the shine. One day it’ll be mine. I’m saving coins in a margarine tub.', 'Mira esos botines, {0}. Mira el brillo. Algún día van a ser míos. Estoy juntando monedas en un pote de margarina.', 'Guarda quella scarpa, {0}. Guarda come brilla. Un giorno sarà mia. Sto mettendo da parte le monete in un barattolo di margarina.', 'Regarde ce crampon, {0}. Regarde comme il brille. Un jour il sera à moi. J’économise des pièces dans un pot de margarine.'),
      X('O vendedor já me conhece. Ele fala "bom dia, João, só olhando?" e eu falo "só olhando". Toda semana.', 'The salesman already knows me. He says “good morning, João, just looking?” and I say “just looking.” Every week.', 'El vendedor ya me conoce. Dice “buen día, João, ¿solo mirando?” y yo digo “solo mirando”. Todas las semanas.', 'Il commesso mi conosce già. Dice “buongiorno, João, solo un’occhiata?” e io dico “solo un’occhiata”. Ogni settimana.', 'Le vendeur me connaît déjà. Il dit « bonjour, João, vous regardez seulement ? » et je dis « je regarde seulement ». Chaque semaine.')],
    narra: [X('...e a bola vai pra lateral, minha gente! Ô, {0}! Senta aí, você tá na cabine do maior narrador da várzea!', '...and the ball goes out for a throw-in, folks! Hey, {0}! Sit down, you’re in the booth of the greatest commentator in the amateur league!', '...¡y la pelota se va al lateral, señoras y señores! ¡Eh, {0}! ¡Siéntate, estás en la cabina del mejor narrador del barrio!', '...e la palla esce in rimessa laterale, gente! Ehi, {0}! Siediti, sei nella cabina del più grande telecronista del calcio di quartiere!', '...et le ballon sort en touche, mesdames et messieurs ! Hé, {0} ! Assieds-toi, tu es dans la cabine du plus grand commentateur du foot de quartier !'),
      X('Quando o campo tá vazio, eu narro mesmo assim. A torcida eu imagino. Ela me ama, inclusive.', 'When the field is empty, I commentate anyway. I imagine the crowd. It loves me, by the way.', 'Cuando el campo está vacío, narro igual. La hinchada me la imagino. Me ama, por cierto.', 'Quando il campo è vuoto, faccio la telecronaca lo stesso. Il pubblico me lo immagino. Mi adora, tra l’altro.', 'Quand le terrain est vide, je commente quand même. Le public, je l’imagine. Il m’adore, d’ailleurs.')],
    pagode: [X('{0}! Chegou na hora do refrão! Eu não sei dançar, mas eu sei bater palma no tempo errado com muita confiança!', '{0}! You got here right on the chorus! I can’t dance, but I can clap off-beat with a lot of confidence!', '¡{0}! ¡Llegaste justo en el estribillo! No sé bailar, ¡pero sé aplaudir a destiempo con mucha confianza!', '{0}! Sei arrivato giusto al ritornello! Non so ballare, ma so battere le mani fuori tempo con tantissima sicurezza!|{0}! Sei arrivata giusto al ritornello! Non so ballare, ma so battere le mani fuori tempo con tantissima sicurezza!', '{0} ! Tu arrives pile au refrain ! Je ne sais pas danser, mais je sais taper dans les mains à contretemps avec beaucoup d’assurance !'),
      X('O pagode da praça é o único lugar onde eu fico quieto. Mentira, eu canto junto. Errado, mas canto.', 'The square’s pagode is the only place where I stay quiet. Kidding, I sing along. Wrong, but I sing.', 'El pagode de la plaza es el único lugar donde me quedo callado. Mentira, canto también. Mal, pero canto.', 'Il pagode della piazza è l’unico posto dove sto zitto. Scherzo, canto anch’io. Stonato, ma canto.', 'Le pagode de la place, c’est le seul endroit où je me tais. Je rigole, je chante avec eux. Faux, mais je chante.')],
    feira: [X('Pastel de feira às oito da manhã é sagrado, {0}. O de queijo acaba antes das nove, então eu chego cedo. Estratégia.', 'Market pastel at eight in the morning is sacred, {0}. The cheese one runs out before nine, so I come early. Strategy.', 'El pastel de feria a las ocho de la mañana es sagrado, {0}. El de queso se acaba antes de las nueve, así que llego temprano. Estrategia.', 'Il pastel del mercato alle otto del mattino è sacro, {0}. Quello al formaggio finisce prima delle nove, quindi arrivo presto. Strategia.', 'Le pastel du marché à huit heures du matin, c’est sacré, {0}. Celui au fromage part avant neuf heures, alors j’arrive tôt. Stratégie.'),
      X('O Seu Tião deixa o radinho no forró, mas quando tem jogo ele troca pra mim. Somos parceiros.', 'Mr. Tião keeps the little radio on forró, but when there’s a game he switches it for me. We’re partners.', 'Don Tião deja la radio en forró, pero cuando hay partido la cambia por mí. Somos socios.', 'Il signor Tião tiene la radiolina sul forró, ma quando c’è la partita la cambia per me. Siamo soci.', 'Monsieur Tião laisse la petite radio sur le forró, mais quand il y a un match, il change pour moi. On est associés.')],
    pesca: [X('Shhh... fala baixo que o peixe tá ouvindo. Ele tá ali, eu sinto. Daqui a pouco eu narro a fisgada.', 'Shhh... keep it down, the fish is listening. It’s there, I can feel it. Soon I’ll commentate the bite.', 'Shhh... habla bajo que el pez está escuchando. Está ahí, lo siento. En un rato narro la picada.', 'Shhh... parla piano che il pesce sente. È lì, lo sento. Tra poco faccio la telecronaca dell’abboccata.', 'Chut... parle doucement, le poisson écoute. Il est là, je le sens. Bientôt je commente la touche.'),
      X('Pescar é o único esporte em que eu sou paciente. O placar de hoje: peixe dois, João zero.', 'Fishing is the only sport where I’m patient. Today’s score: fish two, João zero.', 'Pescar es el único deporte en el que soy paciente. El marcador de hoy: pez dos, João cero.', 'Pescare è l’unico sport in cui sono paziente. Il risultato di oggi: pesce due, João zero.', 'La pêche, c’est le seul sport où je suis patient. Le score du jour : poisson deux, João zéro.')],
    radinho: [X('Domingo à tarde é Brasileirão no radinho, {0}! Senta aí, tá zero a zero mas tá emocionante. Confia.', 'Sunday afternoon is the Brazilian league on the radio, {0}! Sit down, it’s nil-nil but it’s thrilling. Trust me.', '¡El domingo por la tarde es el Brasileirão en la radio, {0}! Siéntate, está cero a cero pero emocionante. Confía.', 'La domenica pomeriggio c’è il Brasileirão alla radiolina, {0}! Siediti, è zero a zero ma è emozionante. Fidati.', 'Le dimanche après-midi, c’est le championnat brésilien à la radio, {0} ! Assieds-toi, c’est zéro à zéro mais c’est palpitant. Fais-moi confiance.'),
      X('Na TV você vê o jogo. No rádio você IMAGINA o jogo. É muito melhor. O narrador é o dono da bola.', 'On TV you see the game. On the radio you IMAGINE the game. It’s way better. The commentator owns the ball.', 'En la tele ves el partido. En la radio te IMAGINAS el partido. Es mucho mejor. El narrador es el dueño de la pelota.', 'In TV vedi la partita. Alla radio IMMAGINI la partita. È molto meglio. Il telecronista è il padrone del pallone.', 'À la télé, tu vois le match. À la radio, tu IMAGINES le match. C’est bien mieux. Le commentateur est le maître du ballon.')],
    porta: [X('Fala, {0}! Senta no degrau. Tô ouvindo o jogo... o narrador é bom, mas eu faria melhor.', 'Hey, {0}! Sit on the step. I’m listening to the game... the commentator is good, but I’d do better.', '¡Hola, {0}! Siéntate en el escalón. Estoy escuchando el partido... el narrador es bueno, pero yo lo haría mejor.', 'Ehi, {0}! Siediti sul gradino. Sto ascoltando la partita... il telecronista è bravo, ma io farei meglio.', 'Salut, {0} ! Assieds-toi sur la marche. J’écoute le match... le commentateur est bon, mais je ferais mieux.'),
      X('Minha mãe diz que eu falo até dormindo. Eu digo que é treino de narração.', 'My mom says I talk even in my sleep. I say it’s commentary practice.', 'Mi mamá dice que hablo hasta dormido. Yo digo que es entrenamiento de narración.', 'Mia madre dice che parlo anche nel sonno. Io dico che è allenamento da telecronista.', 'Ma mère dit que je parle même en dormant. Moi, je dis que c’est de l’entraînement de commentateur.')],
    anda: [X('Opa! Tô indo ali, mas pra você sempre tem um minutinho. Manda!', 'Hey! I’m heading somewhere, but I always have a minute for you. Go ahead!', '¡Epa! Voy para allá, pero para ti siempre tengo un minutito. ¡Dale!', 'Ehi! Sto andando, ma per te ho sempre un minuto. Dimmi!', 'Salut ! Je vais par là, mais pour toi j’ai toujours une petite minute. Vas-y !')],
  };
  // os papos: { p, ops: [[você, ele], [você, ele]], c: [grosseria, ele] }
  const P = (p, ops, c) => ({ p, ops, c });
  const PAPOS = {
    chute: [
      P(X('Me fala a verdade: você acha que eu ainda dava pra jogar num time de verdade?', 'Tell me the truth: do you think I could still play for a real team?', 'Dime la verdad: ¿crees que todavía podría jugar en un equipo de verdad?', 'Dimmi la verità: pensi che potrei ancora giocare in una squadra vera?', 'Dis-moi la vérité : tu crois que je pourrais encore jouer dans une vraie équipe ?'),
        [[X('Dava. Você me ensinou a jogar, lembra?', 'You could. You taught me to play, remember?', 'Podrías. Tú me enseñaste a jugar, ¿te acuerdas?', 'Potresti. Mi hai insegnato tu a giocare, ricordi?', 'Oui. C’est toi qui m’as appris à jouer, tu te souviens ?'), X('Lembro! E olha você hoje. Eu sou tipo o professor que vê o aluno ganhar o mundo. Me sinto o Telê.', 'I do! And look at you now. I’m like the teacher who watches the student conquer the world. I feel like Telê.', '¡Me acuerdo! Y mírate hoy. Soy como el profesor que ve al alumno ganar el mundo. Me siento Telê.', 'Me lo ricordo! E guardati oggi. Sono tipo il maestro che vede l’allievo conquistare il mondo. Mi sento Telê.', 'Je m’en souviens ! Et regarde-toi aujourd’hui. Je suis comme le prof qui voit son élève conquérir le monde. Je me sens comme Telê.')],
          [X('Sinceramente? Seu negócio é narrar.', 'Honestly? Your thing is commentating.', '¿Sinceramente? Lo tuyo es narrar.', 'Sinceramente? La tua cosa è la telecronaca.', 'Franchement ? Ton truc, c’est commenter.'), X('...É. No fundo eu sei. Eu chuto pra ter o que narrar. Você me conhece demais, sabia?', '...Yeah. Deep down I know. I kick so I have something to commentate. You know me too well, you know?', '...Sí. En el fondo lo sé. Pateo para tener qué narrar. Me conoces demasiado, ¿sabías?', '...Già. In fondo lo so. Tiro per avere qualcosa da raccontare. Mi conosci troppo bene, sai?', '...Ouais. Au fond, je le sais. Je tire pour avoir quelque chose à commenter. Tu me connais trop bien, tu sais ?')]],
        [X('Com esse chute? Nem no time da escola.', 'With that shot? Not even on the school team.', '¿Con ese remate? Ni en el equipo de la escuela.', 'Con quel tiro? Neanche nella squadra della scuola.', 'Avec cette frappe ? Même pas dans l’équipe de l’école.'), X('Ai. Essa doeu mais que bolada na canela. Tá bom, vou chutar sozinho então.', 'Ouch. That hurt more than a ball to the shin. Fine, I’ll kick alone then.', 'Uy. Esa dolió más que un pelotazo en la canilla. Bueno, pateo solo entonces.', 'Ahia. Questa ha fatto più male di una pallonata sullo stinco. Va bene, tiro da solo allora.', 'Aïe. Ça fait plus mal qu’un ballon dans le tibia. Bon, je tire tout seul, alors.')]),
    ],
    vitrine: [
      P(X('Se você ganhasse na loteria, qual a primeira coisa que comprava?', 'If you won the lottery, what’s the first thing you’d buy?', 'Si ganaras la lotería, ¿qué es lo primero que comprarías?', 'Se vincessi alla lotteria, qual è la prima cosa che compreresti?', 'Si tu gagnais au loto, c’est quoi la première chose que tu achèterais ?'),
        [[X('Essa chuteira, pra você.', 'That boot, for you.', 'Esos botines, para ti.', 'Quella scarpa, per te.', 'Ce crampon, pour toi.'), X('Para. PARA. Não fala isso que eu choro na frente da loja. ...Você é o melhor, sabia?|Para. PARA. Não fala isso que eu choro na frente da loja. ...Você é a melhor, sabia?', 'Stop. STOP. Don’t say that or I’ll cry in front of the store. ...You’re the best, you know?', 'Para. PARA. No digas eso que lloro frente a la tienda. ...Eres el mejor, ¿sabías?|Para. PARA. No digas eso que lloro frente a la tienda. ...Eres la mejor, ¿sabías?', 'Smettila. SMETTILA. Non dirlo che piango davanti al negozio. ...Sei il migliore, sai?|Smettila. SMETTILA. Non dirlo che piango davanti al negozio. ...Sei la migliore, sai?', 'Arrête. ARRÊTE. Ne dis pas ça ou je pleure devant le magasin. ...Tu es le meilleur, tu sais ?|Arrête. ARRÊTE. Ne dis pas ça ou je pleure devant le magasin. ...Tu es la meilleure, tu sais ?')],
          [X('Uma casa pra minha família.', 'A house for my family.', 'Una casa para mi familia.', 'Una casa per la mia famiglia.', 'Une maison pour ma famille.'), X('Resposta de craque. A minha mãe ia amar um quintal com goiabeira. Um dia, né?', 'A star’s answer. My mom would love a backyard with a guava tree. Someday, right?', 'Respuesta de crack. A mi mamá le encantaría un patio con un guayabo. Algún día, ¿no?', 'Risposta da campione. A mia madre piacerebbe un cortile con un albero di guava. Un giorno, no?', 'Réponse de star. Ma mère adorerait un jardin avec un goyavier. Un jour, hein ?')]],
        [X('Eu não fico babando em vitrine que nem você.', 'I don’t drool over shop windows like you.', 'Yo no me quedo babeando frente a las vidrieras como tú.', 'Io non sbavo davanti alle vetrine come te.', 'Moi, je ne bave pas devant les vitrines comme toi.'), X('Babar é de graça, {0}. É o único luxo que eu tenho. Mas beleza.', 'Drooling is free, {0}. It’s the only luxury I have. But fine.', 'Babear es gratis, {0}. Es el único lujo que tengo. Pero bueno.', 'Sbavare è gratis, {0}. È l’unico lusso che ho. Ma va bene.', 'Baver, c’est gratuit, {0}. C’est le seul luxe que j’aie. Mais bon.')]),
    ],
    narra: [
      P(X('Me dá um lance pra eu narrar! Qualquer um. Um gol seu no racha, por exemplo.', 'Give me a play to commentate! Any play. One of your goals in the pickup game, for example.', '¡Dame una jugada para narrar! Cualquiera. Un gol tuyo en el picadito, por ejemplo.', 'Dammi un’azione da raccontare! Una qualsiasi. Un tuo gol nella partitella, per esempio.', 'Donne-moi une action à commenter ! N’importe laquelle. Un de tes buts au match, par exemple.'),
        [[X('Um gol meu de cobertura. Pode inventar.', 'A chip goal of mine. Feel free to make it up.', 'Un gol mío de vaselina. Invéntalo.', 'Un mio gol a pallonetto. Inventalo pure.', 'Un but en lob de ma part. Tu peux inventer.'), X('Ah, ESSE! "Lá vai, olha o toque por cima... o goleiro olha pro céu e só vê a bola entrando! QUE GOLAÇO!" Arrepiou? Me arrepiou.', 'Oh, THAT one! “There it goes, look at the chip... the keeper looks at the sky and only sees the ball going in! WHAT A GOAL!” Goosebumps? I got goosebumps.', '¡Ah, ESE! “Ahí va, mira el toque por arriba... ¡el arquero mira al cielo y solo ve la pelota entrando! ¡QUÉ GOLAZO!” ¿Te erizó? A mí sí.', 'Ah, QUELLO! “Eccola, guarda il tocco sotto... il portiere guarda il cielo e vede solo la palla che entra! CHE GOLAZO!” Pelle d’oca? A me sì.', 'Ah, CELUI-LÀ ! « La voilà, regardez le lob... le gardien regarde le ciel et ne voit que le ballon entrer ! QUEL BUT ! » Des frissons ? Moi, oui.')],
          [X('Narra você errando o pênalti na escola.', 'Commentate you missing the penalty at school.', 'Narra cuando erraste el penal en la escuela.', 'Racconta di quando hai sbagliato il rigore a scuola.', 'Commente ton penalty raté à l’école.'), X('HAHA, golpe baixo! "João parte, João bate... e a bola vai parar no telhado da cantina!" Até hoje a tia da merenda me chama de Telhado.', 'HAHA, low blow! “João runs up, João shoots... and the ball lands on the cafeteria roof!” The lunch lady still calls me Roof.', '¡JAJA, golpe bajo! “João arranca, João patea... ¡y la pelota termina en el techo del comedor!” Hasta hoy la señora del comedor me dice Techo.', 'AHAH, colpo basso! “João prende la rincorsa, João calcia... e la palla finisce sul tetto della mensa!” Ancora oggi la signora della mensa mi chiama Tetto.', 'HAHA, coup bas ! « João s’élance, João frappe... et le ballon finit sur le toit de la cantine ! » La dame de la cantine m’appelle encore Toiture.')]],
        [X('Para de gritar, você tá passando vergonha.', 'Stop shouting, you’re embarrassing yourself.', 'Deja de gritar, estás haciendo el ridículo.', 'Smettila di urlare, stai facendo una figuraccia.', 'Arrête de crier, tu te ridiculises.'), X('Vergonha é narrar baixinho. Mas tudo bem, eu abaixo o volume pra você.', 'What’s embarrassing is commentating quietly. But fine, I’ll turn it down for you.', 'Ridículo es narrar bajito. Pero está bien, bajo el volumen por ti.', 'La figuraccia è raccontare sottovoce. Ma va bene, abbasso il volume per te.', 'Ce qui est ridicule, c’est de commenter tout bas. Mais bon, je baisse le son pour toi.')]),
    ],
    pagode: [
      P(X('Bora dançar? Eu te ensino o passo que eu inventei agora: o "lateral cobrado".', 'Want to dance? I’ll teach you the step I just made up: the “throw-in.”', '¿Bailamos? Te enseño el paso que acabo de inventar: el “saque de banda”.', 'Balliamo? Ti insegno il passo che ho appena inventato: la “rimessa laterale”.', 'On danse ? Je t’apprends le pas que je viens d’inventer : la « remise en touche ».'),
        [[X('Bora! Mostra esse passo.', 'Let’s go! Show me that step.', '¡Dale! Muéstrame ese paso.', 'Andiamo! Fammi vedere quel passo.', 'Allez ! Montre-moi ce pas.'), X('Braço pra trás, joga por cima da cabeça e... pronto! Quem faz isso já dança melhor que eu. Não é difícil, mas valeu.', 'Arms back, throw it over your head and... done! Anyone who does that already dances better than me. Not hard, but still.', 'Brazos atrás, lanza por encima de la cabeza y... ¡listo! Quien hace eso ya baila mejor que yo. No es difícil, pero bueno.', 'Braccia dietro, lancia sopra la testa e... fatto! Chi lo fa balla già meglio di me. Non è difficile, ma vale.', 'Bras en arrière, lance au-dessus de la tête et... voilà ! Celui qui fait ça danse déjà mieux que moi. Pas difficile, mais bon.')],
          [X('Eu só vim ouvir mesmo.', 'I just came to listen.', 'Solo vine a escuchar.', 'Sono venuto solo ad ascoltare.|Sono venuta solo ad ascoltare.', 'Je suis juste venu écouter.|Je suis juste venue écouter.'), X('Justo. O cavaquinho desse cara é coisa de outro mundo. Fecha o olho e escuta.', 'Fair. This guy’s cavaquinho is out of this world. Close your eyes and listen.', 'Justo. El cavaquinho de ese tipo es de otro mundo. Cierra los ojos y escucha.', 'Giusto. Il cavaquinho di quel tizio è roba dell’altro mondo. Chiudi gli occhi e ascolta.', 'D’accord. Le cavaquinho de ce type, c’est d’un autre monde. Ferme les yeux et écoute.')]],
        [X('Pagode é música de quem não tem gosto.', 'Pagode is music for people with no taste.', 'El pagode es música para gente sin gusto.', 'Il pagode è musica per chi non ha gusto.', 'Le pagode, c’est la musique des gens qui n’ont pas de goût.'), X('Ih, chegou o crítico. Aproveita e critica de longe, que aqui tá todo mundo feliz.', 'Uh-oh, here comes the critic. Go critique from far away, everyone’s happy here.', 'Uy, llegó el crítico. Aprovecha y critica de lejos, que aquí todos están felices.|Uy, llegó la crítica. Aprovecha y critica de lejos, que aquí todos están felices.', 'Ecco il critico. Critica pure da lontano, che qui sono tutti felici.|Ecco la critica. Critica pure da lontano, che qui sono tutti felici.', 'Tiens, voilà le critique. Va critiquer de loin, ici tout le monde est content.|Tiens, voilà la critique. Va critiquer de loin, ici tout le monde est content.')]),
    ],
    feira: [
      P(X('Carne ou queijo? Responde rápido, é teste de caráter.', 'Beef or cheese? Answer fast, it’s a character test.', '¿Carne o queso? Responde rápido, es una prueba de carácter.', 'Carne o formaggio? Rispondi veloce, è un test di carattere.', 'Viande ou fromage ? Réponds vite, c’est un test de personnalité.'),
        [[X('Queijo, claro.', 'Cheese, obviously.', 'Queso, claro.', 'Formaggio, ovvio.', 'Fromage, évidemment.'), X('SABIA! Gente boa come queijo. Por isso eu chego antes das nove. A gente pensa igual.', 'I KNEW IT! Good people eat cheese. That’s why I get here before nine. We think alike.', '¡LO SABÍA! La gente buena come queso. Por eso llego antes de las nueve. Pensamos igual.', 'LO SAPEVO! Le brave persone mangiano formaggio. Per questo arrivo prima delle nove. La pensiamo uguale.', 'JE LE SAVAIS ! Les gens bien mangent du fromage. C’est pour ça que j’arrive avant neuf heures. On pense pareil.')],
          [X('Carne, com bastante pimenta.', 'Beef, with lots of hot sauce.', 'Carne, con mucho picante.', 'Carne, con tanto peperoncino.', 'Viande, avec beaucoup de piment.'), X('Corajoso! Eu respeito. Da última vez que eu botei pimenta, eu narrei o jogo chorando.|Corajosa! Eu respeito. Da última vez que eu botei pimenta, eu narrei o jogo chorando.', 'Brave! I respect that. Last time I added hot sauce, I commentated the game crying.', '¡Valiente! Lo respeto. La última vez que le puse picante, narré el partido llorando.', 'Coraggioso! Rispetto. L’ultima volta che ho messo il peperoncino, ho fatto la telecronaca piangendo.|Coraggiosa! Rispetto. L’ultima volta che ho messo il peperoncino, ho fatto la telecronaca piangendo.', 'Courageux ! Je respecte. La dernière fois que j’ai mis du piment, j’ai commenté le match en pleurant.|Courageuse ! Je respecte. La dernière fois que j’ai mis du piment, j’ai commenté le match en pleurant.')]],
        [X('Pastel de feira é gordura pura. Que nojo.', 'Market pastel is pure grease. Gross.', 'El pastel de feria es pura grasa. Qué asco.', 'Il pastel del mercato è puro grasso. Che schifo.', 'Le pastel du marché, c’est du gras pur. Beurk.'), X('Fala baixo que o Seu Tião escuta! ...Mais pastel pra mim, então.', 'Keep it down, Mr. Tião can hear you! ...More pastel for me, then.', '¡Habla bajo que Don Tião escucha! ...Más pastel para mí, entonces.', 'Parla piano che il signor Tião ti sente! ...Più pastel per me, allora.', 'Parle moins fort, monsieur Tião t’entend ! ...Plus de pastel pour moi, alors.')]),
    ],
    pesca: [
      P(X('Sabe o que eu penso quando fico aqui parado? Na gente pequeno, na quadra da escola. Parece que foi ontem.', 'You know what I think about when I sit here? Us as kids, on the school court. Feels like yesterday.', '¿Sabes en qué pienso cuando me quedo aquí quieto? En nosotros de chicos, en la cancha de la escuela. Parece que fue ayer.', 'Sai a cosa penso quando sto qui fermo? A noi da piccoli, al campetto della scuola. Sembra ieri.', 'Tu sais à quoi je pense quand je reste là sans bouger ? À nous quand on était petits, sur le terrain de l’école. On dirait que c’était hier.'),
        [[X('Você foi o primeiro a acreditar em mim.', 'You were the first to believe in me.', 'Fuiste el primero en creer en mí.', 'Sei stato il primo a credere in me.', 'Tu as été le premier à croire en moi.'), X('E vou ser o último a parar. Pode escrever.', 'And I’ll be the last to stop. Write that down.', 'Y voy a ser el último en dejar de hacerlo. Anótalo.', 'E sarò l’ultimo a smettere. Scrivilo pure.', 'Et je serai le dernier à arrêter. Tu peux l’écrire.')],
          [X('Você continua o mesmo tagarela.', 'You’re still the same chatterbox.', 'Sigues siendo el mismo charlatán.', 'Sei sempre lo stesso chiacchierone.', 'Tu es toujours le même moulin à paroles.'), X('Tagarela não: comunicador. Tá no currículo.', 'Not a chatterbox: a communicator. It’s on my résumé.', 'Charlatán no: comunicador. Está en el currículum.', 'Non chiacchierone: comunicatore. È nel curriculum.', 'Pas moulin à paroles : communicant. C’est sur mon CV.')]],
        [X('Que papo de velho. Pesca é chato.', 'What an old man’s talk. Fishing is boring.', 'Qué charla de viejo. Pescar es aburrido.', 'Che discorso da vecchio. La pesca è noiosa.', 'Quelle conversation de vieux. La pêche, c’est ennuyeux.'), X('Chato é quem espanta o peixe. Vai, vai, que ele tá voltando.', 'What’s boring is scaring the fish away. Go on, go, it’s coming back.', 'Aburrido es quien espanta al pez. Anda, anda, que está volviendo.', 'Noioso è chi spaventa il pesce. Vai, vai, che sta tornando.', 'Ce qui est ennuyeux, c’est de faire fuir le poisson. Allez, va, il revient.')]),
    ],
    radinho: [
      P(X('Se você fosse jogador de time grande, qual comemoração ia fazer? Eu já tenho a narração pronta.', 'If you played for a big club, what celebration would you do? I already have the commentary ready.', 'Si fueras jugador de un equipo grande, ¿qué festejo harías? Yo ya tengo la narración lista.', 'Se giocassi in una grande squadra, che esultanza faresti? Io ho già la telecronaca pronta.', 'Si tu jouais dans un grand club, tu ferais quelle célébration ? Moi, j’ai déjà le commentaire prêt.'),
        [[X('Corria até você na arquibancada.', 'I’d run to you in the stands.', 'Correría hasta ti en la tribuna.', 'Correrei da te in tribuna.', 'Je courrais jusqu’à toi dans la tribune.'), X('...Rapaz. Não faz isso comigo num domingo. "E o craque corre pro amigo de infância!" Pronto, me emocionei.|...Moça. Não faz isso comigo num domingo. "E a craque corre pro amigo de infância!" Pronto, me emocionei.', '...Man. Don’t do that to me on a Sunday. “And the star runs to their childhood friend!” There, I’m emotional.', '...Che. No me hagas esto un domingo. “¡Y el crack corre hacia su amigo de la infancia!” Listo, me emocioné.|...Chica. No me hagas esto un domingo. “¡Y la crack corre hacia su amigo de la infancia!” Listo, me emocioné.', '...Amico. Non farmi questo di domenica. “E il campione corre dall’amico d’infanzia!” Ecco, mi sono commosso.|...Ragazza. Non farmi questo di domenica. “E la campionessa corre dall’amico d’infanzia!” Ecco, mi sono commosso.', '...Mon vieux. Ne me fais pas ça un dimanche. « Et la star court vers son ami d’enfance ! » Voilà, je suis ému.|...Ma belle. Ne me fais pas ça un dimanche. « Et la star court vers son ami d’enfance ! » Voilà, je suis ému.')],
          [X('Dancinha, óbvio.', 'A little dance, obviously.', 'Un bailecito, obvio.', 'Un balletto, ovvio.', 'Une petite danse, évidemment.'), X('"E vai pra dancinha... é o passinho do lateral cobrado!" Viu? Eu já narrei. Agora você tem que fazer.', '“And here comes the dance... it’s the throw-in step!” See? I already commentated it. Now you have to do it.', '“Y se va al bailecito... ¡es el pasito del saque de banda!” ¿Viste? Ya lo narré. Ahora tienes que hacerlo.', '“Ed ecco il balletto... è il passo della rimessa laterale!” Visto? L’ho già raccontato. Ora devi farlo.', '« Et c’est parti pour la danse... c’est le pas de la remise en touche ! » Tu vois ? Je l’ai déjà commenté. Maintenant, tu dois le faire.')]],
        [X('Desliga esse rádio, ninguém ouve rádio mais.', 'Turn off that radio, nobody listens to radio anymore.', 'Apaga esa radio, ya nadie escucha radio.', 'Spegni quella radio, nessuno ascolta più la radio.', 'Éteins cette radio, plus personne n’écoute la radio.'), X('Eu ouço. E um dia vão me ouvir também. Pode ir, que o segundo tempo vai começar.', 'I do. And one day they’ll listen to me too. You can go, the second half is starting.', 'Yo escucho. Y un día me van a escuchar a mí también. Puedes irte, que empieza el segundo tiempo.', 'Io la ascolto. E un giorno ascolteranno anche me. Puoi andare, che inizia il secondo tempo.', 'Moi, je l’écoute. Et un jour, on m’écoutera aussi. Tu peux y aller, la deuxième mi-temps commence.')]),
    ],
    porta: [
      P(X('Ô {0}, posso te contar um segredo? Antes de dormir eu ensaio vinheta: “Rádio Cururu FM, com João Pinha!” Será que pega?', 'Hey {0}, can I tell you a secret? Before bed I rehearse jingles: “Cururu FM, with João Pinha!” Think it’ll catch on?', 'Oye {0}, ¿te cuento un secreto? Antes de dormir ensayo la cortina: “¡Radio Cururu FM, con João Pinha!” ¿Crees que pegará?', 'Ehi {0}, posso dirti un segreto? Prima di dormire provo il jingle: “Radio Cururu FM, con João Pinha!” Secondo te funziona?', 'Dis {0}, je peux te dire un secret ? Avant de dormir, je répète mon jingle : “Radio Cururu FM, avec João Pinha !” Tu crois que ça prendra ?'),
        [[X('Vai pegar. Sua voz é a cara da cidade.', 'It’ll catch on. Your voice is the sound of this town.', 'Va a pegar. Tu voz es la cara de la ciudad.', 'Funzionerà. La tua voce è la voce della città.', 'Ça va prendre. Ta voix, c’est la ville.'), X('Você acha? ...Então eu vou ensaiar outra. Com mais emoção. Com eco. Com efeito de torcida.', 'You think so? ...Then I’ll rehearse another. With more emotion. With echo. With crowd effects.', '¿Te parece? ...Entonces ensayo otra. Con más emoción. Con eco. Con efecto de hinchada.', 'Dici? ...Allora ne provo un altro. Con più emozione. Con l’eco. Con l’effetto stadio.', 'Tu crois ? ...Alors j’en répète un autre. Avec plus d’émotion. Avec de l’écho. Avec des bruits de foule.')],
          [X('Repete até cansarem de você.', 'Keep saying it until they get tired of you.', 'Repítela hasta que se cansen de ti.', 'Ripetilo finché non si stancano di te.', 'Répète-le jusqu’à ce qu’ils en aient marre de toi.'), X('Estratégia de vencer pelo cansaço! Gostei. É assim que eu ganho todo racha também.', 'The win-by-exhaustion strategy! I like it. That’s how I win every pickup game too.', '¡Estrategia de ganar por cansancio! Me gustó. Así gano todos los picaditos también.', 'Strategia di vincere per sfinimento! Mi piace. È così che vinco ogni partitella.', 'La stratégie de gagner à l’usure ! J’aime bien. C’est comme ça que je gagne tous les matchs aussi.')]],
        [X('Rádio? Ninguém vai querer ouvir você.', 'Radio? Nobody will want to listen to you.', '¿Radio? Nadie va a querer escucharte.', 'Radio? Nessuno vorrà ascoltarti.', 'La radio ? Personne ne voudra t’écouter.'), X('...Valeu. Era só um segredo, mas tudo bem. Boa noite, {0}.', '...Thanks. It was just a secret, but fine. Good night, {0}.', '...Gracias. Era solo un secreto, pero está bien. Buenas noches, {0}.', '...Grazie. Era solo un segreto, ma va bene. Buonanotte, {0}.', '...Merci. C’était juste un secret, mais bon. Bonne nuit, {0}.')]),
      P(X('Você lembra da minha bola da escola? A de quadradinho azul? Ainda tá lá dentro, murcha. Eu não tenho coragem de jogar fora.', 'Remember my school ball? The one with little blue squares? It’s still inside, flat. I can’t bring myself to throw it away.', '¿Te acuerdas de mi pelota de la escuela? ¿La de cuadraditos azules? Todavía está adentro, desinflada. No me animo a tirarla.', 'Ti ricordi il mio pallone della scuola? Quello a quadratini blu? È ancora dentro, sgonfio. Non ho il coraggio di buttarlo.', 'Tu te souviens de mon ballon de l’école ? Celui à petits carrés bleus ? Il est encore à l’intérieur, dégonflé. Je n’ai pas le courage de le jeter.'),
        [[X('Nem pense em jogar fora. É histórica.', 'Don’t even think about throwing it away. It’s historic.', 'Ni se te ocurra tirarla. Es histórica.', 'Non pensarci nemmeno a buttarlo. È storico.', 'N’y pense même pas. Il est historique.'), X('Histórica! É isso. Vou botar numa prateleira com uma plaquinha: "Aqui nasceu um craque".', 'Historic! That’s it. I’ll put it on a shelf with a little plaque: “A star was born here.”', '¡Histórica! Eso. La voy a poner en un estante con una placa: “Aquí nació un crack”.', 'Storico! Ecco. Lo metto su uno scaffale con una targhetta: “Qui è nato un campione”.', 'Historique ! C’est ça. Je vais le mettre sur une étagère avec une petite plaque : « Ici est née une star ».')],
          [X('Eu ainda te devo aquela bola chutada pra torcida.', 'I still owe you for that ball I kicked into the crowd.', 'Todavía te debo esa pelota que pateé a la tribuna.', 'Ti devo ancora quel pallone calciato in tribuna.', 'Je te dois encore ce ballon que j’ai envoyé dans le public.'), X('"MINHA BOLA!" HAHAHA! Até hoje eu acordo gritando isso. Tá perdoado, vai.|"MINHA BOLA!" HAHAHA! Até hoje eu acordo gritando isso. Tá perdoada, vai.', '“MY BALL!” HAHAHA! I still wake up shouting that. You’re forgiven, come on.', '“¡MI PELOTA!” ¡JAJAJA! Hasta hoy me despierto gritando eso. Estás perdonado, dale.|“¡MI PELOTA!” ¡JAJAJA! Hasta hoy me despierto gritando eso. Estás perdonada, dale.', '“IL MIO PALLONE!” AHAHAH! Ancora oggi mi sveglio urlandolo. Sei perdonato, dai.|“IL MIO PALLONE!” AHAHAH! Ancora oggi mi sveglio urlandolo. Sei perdonata, dai.', '« MON BALLON ! » HAHAHA ! Je me réveille encore en criant ça. Tu es pardonné, va.|« MON BALLON ! » HAHAHA ! Je me réveille encore en criant ça. Tu es pardonnée, va.')]],
        [X('Joga fora, isso é lixo.', 'Throw it out, it’s trash.', 'Tírala, es basura.', 'Buttalo, è spazzatura.', 'Jette-le, c’est un déchet.'), X('Lixo... Foi com ela que você aprendeu a jogar, sabia? Mas tá bom.', 'Trash... You learned to play with it, you know? But fine.', 'Basura... Con ella aprendiste a jugar, ¿sabías? Pero bueno.', 'Spazzatura... È con quello che hai imparato a giocare, sai? Ma va bene.', 'Un déchet... C’est avec lui que tu as appris à jouer, tu sais ? Mais bon.')]),
    ],
  };
  PAPOS.anda = PAPOS.porta; PAPOS.torneio = PAPOS.narra;
  // namorando: um oi carinhoso no lugar do "oi" do momento
  const OI_NAMORO = [X('Olha quem chegou! A narração de hoje é dedicada a você, tá? Toda ela.', 'Look who’s here! Today’s commentary is dedicated to you, okay? All of it.', '¡Mira quién llegó! La narración de hoy está dedicada a ti, ¿sí? Toda.', 'Guarda chi è arrivata! La telecronaca di oggi è dedicata a te, ok? Tutta.', 'Regarde qui est là ! Le commentaire d’aujourd’hui t’est dédié, d’accord ? Tout entier.'),
    X('Oi, meu bem! Eu tava aqui pensando em você. E no jogo. Mas mais em você.', 'Hi, babe! I was just thinking about you. And about the game. But more about you.', '¡Hola, mi amor! Estaba pensando en ti. Y en el partido. Pero más en ti.', 'Ciao, tesoro! Stavo pensando a te. E alla partita. Ma più a te.', 'Salut, mon cœur ! Je pensais à toi. Et au match. Mais plus à toi.')];
  // as amigas: o João comenta o namoro do jogador com a Lúcia ou com a Júlia
  const OI_AMIGA = { lucia: X('E a Lúcia, hein? Você cuida bem dela, senão eu narro o seu vacilo pra cidade inteira.', 'And Lúcia, huh? You take good care of her, or I’ll commentate your slip-up for the whole town.', '¿Y Lúcia, eh? Cuídala bien, si no narro tu metida de pata para toda la ciudad.', 'E Lúcia, eh? Trattala bene, sennò racconto la tua figuraccia a tutta la città.', 'Et Lúcia, hein ? Prends bien soin d’elle, sinon je commente ta bourde pour toute la ville.'),
    rosa: X('Você e a Rosa, hein? Agora a cidade inteira vai saber das coisas antes de mim. Até da minha narração!', 'You and Rosa, huh? Now the whole town will know things before me. Even my commentary!', 'Tú y Rosa, ¿eh? Ahora toda la ciudad se va a enterar de las cosas antes que yo. ¡Hasta de mi narración!', 'Tu e Rosa, eh? Adesso tutta la città saprà le cose prima di me. Perfino la mia telecronaca!', 'Toi et Rosa, hein ? Maintenant, toute la ville saura les choses avant moi. Même mes commentaires !'),
    cadu: X('Você e o Cadu, hein? Cuida bem dele. Ele é tímido, mas é gente finíssima.', 'You and Cadu, huh? Take good care of him. He’s shy, but he’s a really great guy.', 'Tú y Cadu, ¿eh? Cuídalo bien. Es tímido, pero es buenísima gente.', 'Tu e Cadu, eh? Trattalo bene. È timido, ma è una persona d’oro.', 'Toi et Cadu, hein ? Prends bien soin de lui. Il est timide, mais c’est quelqu’un d’en or.'),
    violeta: X('E a Violeta, hein? Eu tinha medo dela. Agora eu tenho medo é de ficar sem ouvir a próxima piada.', 'And Violet, huh? I used to be scared of her. Now I’m scared of missing her next joke.', '¿Y Violeta, eh? Antes le tenía miedo. Ahora tengo miedo de perderme el próximo chiste.', 'E Viola, eh? Prima mi faceva paura. Ora ho paura di perdermi la prossima battuta.', 'Et Violette, hein ? Elle me faisait peur. Maintenant, j’ai peur de rater sa prochaine blague.'),
    indigo: X('Você e o Índigo, hein? Desde que ele olhou para o meu tênis eu ando de cabeça baixa. Mas é boa gente demais.', 'You and Indigo, huh? Ever since he looked at my shoes I walk with my head down. But he’s a great guy.', 'Tú e Índigo, ¿eh? Desde que miró mis tenis camino cabizbajo. Pero es muy buena gente.', 'Tu e Indaco, eh? Da quando ha guardato le mie scarpe cammino a testa bassa. Ma è una gran brava persona.', 'Toi et Indigo, hein ? Depuis qu’il a regardé mes baskets, je marche tête basse. Mais c’est quelqu’un de super.'),
    breno: X('O Breno, hein? Eu achava que ele era uma propaganda ambulante. Aí ele me perguntou como eu estava e ESCUTOU.', 'Breno, huh? I thought he was a walking ad. Then he asked how I was and LISTENED.', '¿Breno, eh? Creía que era un anuncio con piernas. Y me preguntó cómo estaba y ESCUCHÓ.', 'Breno, eh? Pensavo fosse una pubblicità ambulante. Poi mi ha chiesto come stavo e ha ASCOLTATO.', 'Breno, hein ? Je le prenais pour une pub ambulante. Puis il m’a demandé comment j’allais et il a ÉCOUTÉ.'),   // (7.6.19)
    // (8.6.0) os cinco jovens do bairro (só depois dos 18)
    ravi: X('Você e o Ravi, hein? Ele me escalou uma vez. No banco. Para narrar. Foi o melhor dia da minha vida.', 'You and Ravi, huh? He put me in the lineup once. On the bench. To commentate. Best day of my life.', '¿Tú y Ravi, eh? Una vez me puso en la lista. En el banco. Para narrar. El mejor día de mi vida.', 'Tu e Ravi, eh? Una volta mi ha convocato. In panchina. A fare la telecronaca. Il giorno più bello della mia vita.', 'Toi et Ravi, hein ? Il m’a convoqué une fois. Sur le banc. Pour commenter. Le plus beau jour de ma vie.'),
    estela: X('E a Estela, hein? Eu perguntei as horas e ela me deu os segundos. Combina com quem joga nos acréscimos.', 'And Estela, huh? I asked her the time and she gave me the seconds. Perfect match for someone who scores in stoppage time.', '¿Y Estela, eh? Le pregunté la hora y me dio los segundos. Va bien con quien juega en el descuento.', 'E Estela, eh? Le ho chiesto l’ora e mi ha detto pure i secondi. Perfetta per chi gioca nel recupero.', 'Et Estela, hein ? Je lui ai demandé l’heure, elle m’a donné les secondes. Parfait pour qui joue le temps additionnel.'),
    helinho: X('Você e o Helinho! Eu narrei uma queda dele. Ele pediu para repetir a narração. E a queda.', 'You and Helinho! I commentated one of his crashes. He asked for a replay of the commentary. And the crash.', '¡Tú y Helinho! Narré una caída suya. Pidió repetir la narración. Y la caída.', 'Tu e Helinho! Ho raccontato in diretta una sua caduta. Ha chiesto il replay della telecronaca. E della caduta.', 'Toi et Helinho ! J’ai commenté une de ses chutes. Il a demandé le ralenti. Du commentaire et de la chute.'),
    naia: X('E a Naiá, hein? Ela fala baixinho e eu falo alto. A gente se entende: ela escreve o que eu grito.', 'And Naiá, huh? She speaks softly and I’m loud. We get along: she writes down what I shout.', '¿Y Naiá, eh? Ella habla bajito y yo fuerte. Nos entendemos: escribe lo que yo grito.', 'E Naiá, eh? Lei parla piano e io forte. Ci capiamo: lei scrive quello che io urlo.', 'Et Naiá, hein ? Elle parle tout bas et moi très fort. On s’entend bien : elle écrit ce que je crie.'),
    maite: X('Você e a Maitê, hein? Ela mediu a minha caixa de som e disse que está três graus torta. Está mesmo.', 'You and Maitê, huh? She measured my speaker and said it’s three degrees off. It is.', '¿Tú y Maitê, eh? Midió mi parlante y dijo que está torcido tres grados. Y sí.', 'Tu e Maitê, eh? Ha misurato la mia cassa e ha detto che è storta di tre gradi. È vero.', 'Toi et Maitê, hein ? Elle a mesuré mon enceinte et dit qu’elle penche de trois degrés. C’est vrai.'),
    julia: X('Você e a Júlia, hein? A dupla mais perigosa do racha. Eu tô morrendo de orgulho.', 'You and Júlia, huh? The most dangerous duo in the pickup game. I’m so proud.', 'Tú y Júlia, ¿eh? La dupla más peligrosa del picadito. Me muero de orgullo.', 'Tu e Júlia, eh? La coppia più pericolosa della partitella. Sono orgogliosissimo.', 'Toi et Júlia, hein ? Le duo le plus dangereux du match. Je suis tellement fier.') };

  // ------------------------------------------------------------------ roupas (fase2.js ROUPAS.M)
  const ROUPAS = { dia: [0, ['#c8352b', '#8c9199', '#f2f2ee', '#f2f2ee']], bola: [7, ['#f2c230', '#1c1c1f', '#1c1c1f', '#f2f2ee']], encontro: [0, ['#2f6fc8', '#1c1c1f', '#f2f2ee', '#f2f2ee']], pagode: [0, ['#f4f4ec', '#3a4a5a', '#f2f2ee', '#f2f2ee']] };
  const VEL_JO = 1.9;

  function criar(api) {
    const S = api.S, fala = api.fala, esperar = api.esperar, andar = api.andar;
    const preto = async (v, ms) => { if (!v) await esperar(160); return api.preto(v, ms); };   // (validação) clareia só depois que a pose e os objetos da cena já foram aplicados
    const M = { A: null, roupa: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0, chT: 0, rotas: {}, ocultos: [] };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();
    const JO = () => { const d = dd(); return d.joao || (d.joao = { fdsOi: false, encontros: 0, encontro: null, bolos: 0, fechou: false, recusou: false, cena30: null, convite30: null, cena60: null, convite60: null, cena100: null, convite100: null, namorando: null }); };
    const nomeJo = () => T(TX.nome);
    // o texto: a tradução, o lado do gênero ("masculino|feminino") e o nome do jogador no {0}
    const tt = (k) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s.split('{0}').join(api.nomeJog()); };
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.joao = { A, nome: nomeJo(), voz: 3 }; }
    const cam = (c) => api.camCena(c), Dr = () => S().dir;             // (8.2.3) Dr(): o diretor das cenas (direcao.js)
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('joao'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); api.cenaNoLimpo(); }
    function terminar() { M.cena = false; M.zona = null; M.fica = null; devolverOcultos(); { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    // ninguém de fora atravessa a cena: quem está perto some enquanto ela dura e volta depois (e as bolas das rodas saem do grupo)
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return;
      for (const A of s.npcs) { if (!A || A === M.A || A.tipo === 'cena' || A.oculto || (M.fica && M.fica.includes(A))) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
      const bolas = []; if (api.rodas) for (const R of api.rodas()) if (R.bola && Math.hypot(R.cx - Z.x, R.cz - Z.z) < Z.r + 8) bolas.push(R.bola);
      M.bolasFora = M.bolasFora || [];
      for (const b of bolas) for (const o of [b.mesh, b.sombra]) if (o && o.parent) { M.bolasFora.push({ o, pai: o.parent }); o.parent.remove(o); }
      // o Cadu pescando na ponta do píer: a vara, a boia, a linha e o balde dele saem junto (o pesca.js liga o visible deles a cada quadro)
      const Pp = s.pesca && s.pesca._P, C = Pp && Pp.cadu, cp = Pp && Pp.cp;
      if (C && cp && M.ocultos.includes(C)) for (const o of [cp.vara && cp.vara.raiz, cp.boia, cp.linha, Pp.balde, cp.mPeixe]) if (o && o.parent) { M.bolasFora.push({ o, pai: o.parent }); o.parent.remove(o); }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; for (const q of M.bolasFora || []) if (!q.o.parent) q.pai.add(q.o); M.bolasFora = []; }
    function prop(o) { S().grupo.add(o); M.props.push(o); return o; }
    function luz(cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); S().grupo.add(l); M.luzes.push(l); return l; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; A.correndo = false; A.rota = null; }
    function levantarAtor(A, x, z) { A.sentado = false; A.chao = false; A.assento = 0.52; A.gesto = null; A.comendo = 0; if (x != null) { A.x = x; A.z = z; } chao(A); }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function soltar(o) { if (o && o.parent) o.parent.remove(o); }

    // ================================================================ OS OBJETOS dele
    // a bola da escola (Fase 1): branca, quadradinhos azuis e a faixa laranja
    function bolaMesh(velha) {
      const g = new THREE.Group(), b = new THREE.Mesh(api.guardar(new THREE.SphereGeometry(0.11, 10, 8)), api.guardar(new THREE.MeshLambertMaterial({ color: velha ? 0xe6e0cc : 0xf4f4ec })));
      g.add(b); const G = new api.Geo();
      for (const [x, y, z] of [[0.1, 0, 0], [-0.1, 0, 0], [0, 0, 0.1], [0, 0, -0.1], [0.07, 0.07, 0], [-0.07, -0.07, 0]]) G.box(0.05, 0.05, 0.05, velha ? '#3a64b8' : '#1c1c1f', x * 0.98, y * 0.98 - 0.025, z * 0.98);
      if (velha) G.box(0.226, 0.03, 0.04, '#e8742a', 0, -0.015, 0);
      g.add(G.malha(api.MAT)); return g;
    }
    // o radinho de pilha (no chão / no degrau / no banco): caixinha, alto-falante e a antena
    function radioMesh() {
      const G = new api.Geo(); G.box(0.24, 0.14, 0.08, '#2a2a30', 0, 0, 0); G.box(0.1, 0.1, 0.01, '#8c9199', -0.05, 0.02, 0.04); G.box(0.06, 0.03, 0.01, '#f2c230', 0.07, 0.08, 0.04); G.box(0.012, 0.3, 0.012, '#c9ced4', 0.1, 0.14, -0.02);
      return G.malha(api.MAT);
    }
    // a vara de pesca (na mão direita, apontando para a frente e para cima) e a linha até a boia
    function varaMesh() {
      const g = new THREE.Group(), G = new api.Geo();
      G.box(0.16, 0.05, 0.05, '#3a2a1a', 0.02, -0.025, 0); G.box(1.55, 0.022, 0.022, '#8a5a2a', 0.85, -0.011, 0);   // o cabo e a vara (ao longo de +x da mão: para a frente)
      g.add(G.malha(api.MAT)); return g;
    }
    function boiaMesh() { const G = new api.Geo(); G.box(0.05, 0.05, 0.05, '#e8302a', 0, 0, 0); G.box(0.05, 0.04, 0.05, '#f4f4ec', 0, 0.05, 0); return G.malha(api.MAT); }
    function linha(a, b) { const geo = new THREE.BufferGeometry().setFromPoints([a, b]); return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xdedede })); }
    // (7.6.14) o que ele segura fica na PONTA dos dedos, como o lanche da Júlia: a mão vai da ponta (y 0) até 16 cm para o cotovelo (y+);
    //   o objeto fica para fora dela, entrando só um pouco (os dedos segurando). Montado 10 cm acima e descido (o Geo só faz a face de
    //   baixo de caixas acima de 5 cm). naMao(G, altura, entra): a malha descida, num grupo.
    function naMao(G, h, entra) { const m = G.malha(api.MAT); m.position.y = -0.1 - h + entra; const g = new THREE.Group(); g.add(m); return g; }
    function pastelMesh() { const G = new api.Geo(); G.box(0.16, 0.035, 0.1, '#e8b050', 0, 0.1, 0); G.box(0.12, 0.012, 0.07, '#f6d27a', 0, 0.135, 0); return naMao(G, 0.047, 0.015); }
    function copoMesh(cor) { const G = new api.Geo(); G.box(0.07, 0.12, 0.07, '#f4f4ec', 0, 0.1, 0); G.box(0.058, 0.01, 0.058, cor || '#c8d860', 0, 0.215, 0); return naMao(G, 0.125, 0.05); }   // o copo: a mão em volta da parte de cima
    function celMesh() { const G = new api.Geo(); G.box(0.075, 0.14, 0.012, '#1c1c1f', 0, 0.1, 0); G.box(0.064, 0.118, 0.004, '#7fb8e8', 0, 0.111, 0.008); return naMao(G, 0.14, 0.03); }

    // ================================================================ OS LUGARES dele
    function portaJoao() { const C = api.casaJoao(); if (!C) return null; const s = C.porta ? C.porta.s : 1; return { C, s, dentro: { x: C.x, z: C.z - s * 0.9 }, porta: { x: C.x, z: C.z + s * 0.25 }, rua: { x: C.sx, z: C.sz + s * 0.9 }, frente: { x: C.x, z: C.z + s * 1.35 }, degrau: { x: C.x - 0.32, z: C.z + s * 0.62 } }; }
    const VZ = () => api.VZ, VL = () => api.VARZEA_L;
    function spotChute() { const L = VL(); return { x: L.x0 + 7.2, z: (L.z0 + L.z1) / 2 + 1.4, gx: L.x0 + 0.35, gz: (L.z0 + L.z1) / 2 + 0.8 }; }
    function lugarArq() { const V = VZ(); return { x: 75.8, z: V.filas[0].z, h: V.filas[0].h, yaw: Math.PI / 2 }; }
    function bancoDeque() { const D = api.DEQUE_OESTE, bx = D.x1 - 0.42, cz = (D.z0 + D.z1) / 2; return (S().assentos || []).filter((a) => Math.abs(a.x - bx) < 0.4 && Math.abs(a.z - cz) < 0.6).sort((a, b) => a.z - b.z); }
    function bancoPraca() { const B = (S().bancos || []).slice().sort((a, b) => Math.hypot(a.x - 3.3, a.z + 14.6) - Math.hypot(b.x - 3.3, b.z + 14.6))[0]; return B || null; }
    function vitrine() { const P = (api.PORTAS || []).find((p) => p.nome === 'esportiva'); return P ? { x: P.x + 1.9, z: P.z - 1.25, yaw: -Math.PI / 2 } : null; }
    // a barraca do pastel (feira, domingo): um dos lugares de freguês (reservado: ninguém para em cima dele)
    function lugarPastel(A) {
      if (M.lugarB) return M.lugarB.q;
      const fe = S().feira, ev = fe && fe._P && fe._P.ev; if (!ev || !ev.spots) return null;
      const q = ev.spots.filter((x) => x.V && x.V.B && x.V.B.id === 'pastel').find((x) => !x.dono); if (!q) return null;
      q.dono = { A, estado: 'joao' }; M.lugarB = { q: { x: q.x, z: q.z, yaw: Math.PI / 2 }, spot: q };
      return M.lugarB.q;
    }
    function soltarPastel() { const L = M.lugarB; if (!L) return; if (L.spot && L.spot.dono && L.spot.dono.estado === 'joao') L.spot.dono = null; M.lugarB = null; }
    // o pagode (sábado de noite): uma vaga da roda (a mesma lista do povo do pagode)
    function lugarPagode() {
      if (M.vagaP) return M.vagaP.q;
      const pg = S().pagode, ev = pg && pg._P && pg._P.ev; if (!ev || !ev.slots) return null;
      const q = ev.slots.find((x) => !x.dono); if (!q) return null;
      q.dono = { estado: 'joao', joao: true }; M.vagaP = { q: { x: q.x, z: q.z, yaw: q.yaw }, spot: q };
      return M.vagaP.q;
    }
    function soltarPagode() { const L = M.vagaP; if (!L) return; if (L.spot && L.spot.dono && L.spot.dono.joao) L.spot.dono = null; M.vagaP = null; }
    function pontaPier() { const P = api.PIER; return { x: P.x0 + 0.5, z: (P.z0 + P.z1) / 2 }; }
    function lugar(id) {
      const Pc = portaJoao();
      if (id === 'casa') return Pc ? { x: Pc.dentro.x, z: Pc.dentro.z, casa: true } : null;
      if (id === 'porta' || id === 'portaCena') return Pc ? { x: Pc.degrau.x, z: Pc.degrau.z, yaw: yawPara(0, Pc.s) } : null;
      if (id === 'chute') { const p = spotChute(); return { x: p.x + 1.2, z: p.z, yaw: Math.PI }; }
      if (id === 'vitrine') return vitrine();
      if (id === 'narra') { const a = lugarArq(), V = VZ(), xp = V.arq[0][0] - 0.7; return { x: xp, z: V.filas[1].z + 0.8, a, via: [{ x: xp, z: V.frente }, { x: a.x, z: V.frente }] }; }   // (8.0.45, defeito visto pelo Herick: "ele só atravessou ali e depois sumiu") o ponto de chegada era DENTRO da arquibancada: agora ele dá a volta pela ponta do lance e anda pelo corredor da frente até o lugar (via)
      if (id === 'pagode') { const C = api.PRACA_C; return { x: C.x - 11, z: C.z + 10.5 }; }
      if (id === 'feira') return { x: 21.5, z: -24.85 };
      if (id === 'pesca' || id === 'radinho') { const b = bancoDeque(), a = b[1] || b[0]; return a ? { x: a.x - 0.75, z: a.z, a } : null; }
      if (id === 'pier') { const p = pontaPier(); return { x: p.x + 1.2, z: p.z }; }
      if (id === 'praca') { const B = bancoPraca(); return B ? { x: B.x, z: B.z + 1.0, B } : null; }
      if (id === 'sintetico') { const P = api.sintetico(); return P ? { x: P.x - 1.2, z: P.z - 0.4, yaw: -Math.PI / 2 } : null; }
      return null;
    }

    // ================================================================ A AGENDA (a posição sai da hora; as caminhadas levam o tempo de verdade)
    const horaTorneio = () => { try { return S().torneios && S().torneios.horaDe ? S().torneios.horaDe('sin', dia()) : null; } catch (e) { return null; } };
    function agendaDoDia() {
      const j = JO(), d = ds(), hoje = dia(), E = j.encontro && !j.encontro.feito && j.encontro.dia === hoje ? j.encontro : null;
      const c30 = j.convite30 && j.convite30.dia === hoje && !j.cena30, c60 = j.convite60 && j.convite60.dia === hoje && !j.cena60, c100 = j.convite100 && j.convite100.dia === hoje && !j.cena100;
      if (d === 1 || d === 3 || d === 4) return { ini: 0, L: [['casa', 18.0], ['porta', 20.0], ['casa', 24]] };   // terça, quinta e sexta: o degrau
      if (d === 5) {
        const L = [['casa', c60 ? 7.4 : 7.1]];
        if (!c60) L.push(['vitrine', 8.6]);
        L.push(['chute', c60 ? 12.2 : 11.6], ['narra', c30 ? 15.0 : 16.3]);
        if (c30) L.push(['portaCena', 17.8], ['casa', c100 ? 19.3 : 18.4]);
        if (c100) L.push(['pagode', 19.55], ['sintetico', 22.6]); else L.push(['pagode', 21.6]);   // a cena dos 100: sai mais cedo do pagode
        L.push(['casa', 24]);
        return { ini: 0, L };
      }
      if (d === 6) {
        const L = [['casa', 7.0]];
        if (E && E.lugar === 'pier') L.push(['pier', 10.6]);
        else if (E && E.lugar === 'praca') L.push(['praca', 10.6]);
        else L.push(['feira', E ? 10.6 : 9.6]);
        L.push(['casa', 12.6], ['pesca', 16.0], ['radinho', 18.0], ['casa', 19.2], ['porta', 20.5], ['casa', 24]);
        return { ini: 0, L };
      }
      return null;                                                       // segunda e quarta: o racha (cidade.js)
    }
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b), Pc = portaJoao(); if (!A0 || !B0 || !S().rede || !Pc) return (M.rotas[k] = null);
      let pts = [];
      const de = a === 'casa' ? Pc.rua : A0, para = b === 'casa' ? Pc.rua : B0;
      if (a === 'casa') pts.push(Pc.dentro, Pc.porta);
      if (A0.via && a !== 'casa') for (let i = A0.via.length - 1; i >= 0; i--) pts.push(A0.via[i]);   // (8.0.45) sai do lugar pelo mesmo corredor por onde chegou
      pts.push({ x: de.x, z: de.z });
      const PI = api.PIER, basePier = { x: PI.x1 + 1.1, z: (PI.z0 + PI.z1) / 2 };   // o píer: anda até a cabeceira (em terra) e depois pelas tábuas
      const de2 = a === 'pier' ? basePier : de, para2 = b === 'pier' ? basePier : para;
      if (a === 'pier') pts.push(basePier);
      const at = atalho(de2, para2);                                   // a cidade é pequena: corta caminho pelo gramado quando não tem nada no meio
      if (at) pts = pts.concat(at);
      else try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
      if (b === 'pier') pts.push(basePier);
      pts.push({ x: para.x, z: para.z }); if (B0.via && b !== 'casa') for (const p of B0.via) pts.push(p);   // (8.0.45) o trecho final até o lugar (o corredor da arquibancada)
      if (b === 'casa') pts.push(Pc.porta, Pc.dentro);
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL_JO));
    }
    // um trecho reto sem parede, cerca nem lago no meio (com folga) · o atalho: reto, ou em L (um canto)
    function segLivre(a, b) {
      const L = S().col || [], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5));
      for (let i = 0; i <= n; i++) {
        const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
        for (const c of L) if (x > c.x0 - 0.45 && x < c.x1 + 0.45 && z > c.z0 - 0.45 && z < c.z1 + 0.45) return false;
        if (api.dentroLago && api.dentroLago(x, z, 1.2)) return false;
      }
      return true;
    }
    // a grade da cidade (1 m): o que é parede/cerca (S.col, com folga) e lago. O caminho sai de uma busca em largura e é "esticado"
    //   (cada ponto liga direto no mais distante que dá para ver), então ele anda reto pelo gramado e só dobra nas esquinas
    function grade() {
      if (M.grade) return M.grade;
      const X0 = -120, Z0 = -76, W = 240, H = 152, b = new Uint8Array(W * H);
      for (const c of S().col || []) for (let i = Math.max(0, Math.floor(c.x0 - 0.6 - X0)); i <= Math.min(W - 1, Math.floor(c.x1 + 0.6 - X0)); i++) for (let k = Math.max(0, Math.floor(c.z0 - 0.6 - Z0)); k <= Math.min(H - 1, Math.floor(c.z1 + 0.6 - Z0)); k++) b[k * W + i] = 1;
      if (api.dentroLago) for (let i = 0; i < W; i++) for (let k = 0; k < H; k++) if (api.dentroLago(X0 + i + 0.5, Z0 + k + 0.5, 1.4)) b[k * W + i] = 1;
      return (M.grade = { X0, Z0, W, H, b });
    }
    function atalho(de, para) {
      if (segLivre(de, para)) return [];
      for (const m of [{ x: de.x, z: para.z }, { x: para.x, z: de.z }]) if (segLivre(de, m) && segLivre(m, para)) return [m];
      const G = grade(), cel = (p) => { const i = Math.floor(p.x - G.X0), k = Math.floor(p.z - G.Z0); return (i < 0 || k < 0 || i >= G.W || k >= G.H) ? -1 : k * G.W + i; };
      const livre = (c) => c >= 0 && !G.b[c];
      const perto = (c0) => { if (livre(c0)) return c0; const i0 = c0 % G.W, k0 = Math.floor(c0 / G.W); for (let r = 1; r < 4; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < G.W && k < G.H && livre(k * G.W + i)) return k * G.W + i; } return -1; };
      const a = perto(cel(de)), z = perto(cel(para)); if (a < 0 || z < 0) return null;
      const ant = new Int32Array(G.W * G.H).fill(-1), fila = new Int32Array(G.W * G.H); let ini = 0, fim = 0; fila[fim++] = a; ant[a] = a;
      while (ini < fim) {
        const c = fila[ini++]; if (c === z) break; const i = c % G.W, k = Math.floor(c / G.W);
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= G.W || nk >= G.H) continue; const n = nk * G.W + ni;
          if (ant[n] >= 0 || G.b[n]) continue; if (di && dk && (G.b[k * G.W + ni] || G.b[nk * G.W + i])) continue;   // sem cortar quina
          ant[n] = c; fila[fim++] = n;
        }
      }
      if (ant[z] < 0) return null;
      const cam = []; for (let c = z; c !== a; c = ant[c]) cam.push({ x: G.X0 + (c % G.W) + 0.5, z: G.Z0 + Math.floor(c / G.W) + 0.5 }); cam.reverse();
      const out = []; let p0 = de, i = 0;                                   // esticar: do ponto atual, o mais longe que dá para ir reto
      while (i < cam.length) { let j = cam.length - 1; while (j > i && !segLivre(p0, cam[j])) j--; out.push(cam[j]); p0 = cam[j]; i = j + 1; }
      return out;
    }
    // o estado agora: { onde: 'fora' | 'casa' | 'anda' | 'torneio' | <lugar>, ... }
    function estado(h) {
      h = h == null ? dd().hora : h;
      const Ag = agendaDoDia(); if (!Ag) return { onde: 'fora' };
      const hT = horaTorneio(); if (hT != null && h >= hT - 1 && h < hT + 2.5) return { onde: 'torneio' };   // no jogo do torneio
      const jj = JO(); if (jj.encontro && jj.encontro.feito && jj.encontro.dia === dia() && h >= 9 && h < 12.6) return { onde: 'casa' };   // depois do encontro ele foi para casa
      let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i];
        if (i > 0) {
          const ant = Ag.L[i - 1][0];
          if (ant !== id && !(ant === 'pesca' && id === 'radinho') && !(ant === 'porta' && id === 'casa' || ant === 'casa' && id === 'porta' || ant === 'portaCena' && id === 'casa' || ant === 'casa' && id === 'portaCena')) {
            const R = rotaEntre(ant, id); const dur = R ? R.dur : 0; if (h < t + dur) return { onde: 'anda', R, k: dur ? (h - t) / dur : 1, de: ant, para: id }; t += dur;
          }
        }
        const fim = Math.max(ate, t + 0.25);
        if (h < fim) return { onde: id, desde: t, ate: fim };
        t = fim;
      }
      return { onde: 'casa' };
    }
    function roupaDe(e) {
      const j = JO(), E = j.encontro; if (E && !E.feito && E.dia === dia() && dd().hora >= 7.0 && dd().hora < 12.6) return 'encontro';
      const o = e.onde === 'anda' ? (e.para === 'casa' ? e.de : e.para) : e.onde;
      return o === 'chute' || o === 'narra' ? 'bola' : o === 'pagode' ? 'pagode' : 'dia';
    }

    // ================================================================ o boneco dele
    function ator(roupa, cena) {
      if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { largar(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const R = ROUPAS[roupa] || ROUPAS.dia, A = api.criarNPCFixo(api.apJoao(), false, R[0], R[1]);
      A.tipo = 'joaoFds'; A.rotina = true; A.vel = VEL_JO; M.A = A; M.roupa = roupa; api.sumirV(A); A.ondeAtual = null;
      return A;
    }
    // larga tudo o que estava fazendo (props, assento, pose, as vagas reservadas)
    function largar(A) {
      if (!A) return;
      for (const k of ['bola', 'radio', 'vara', 'boia', 'linha', 'pastel', 'copo']) { if (A[k]) soltar(A[k]); A[k] = null; }
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      soltarPastel(); soltarPagode();
      A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null; A.chuteT = -1;
      if (A.m && A.m.corpo) { A.m.corpo.rotation.y = 0; A.m.corpo.rotation.x = 0; A.m.corpo.position.y = 0; }
      if (A.m) { for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); } }
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } }

    // ---- as poses (por cima do poseAtor)
    // narrando: a mão fechada na frente da boca (o "microfone"); de vez em quando os dois braços para cima ("GOOOL!")
    function poseNarra(A, m) {
      const t = A.tN = (A.tN || 0) + 1 / 60, gol = (t % 9) > 7.6;
      if (gol) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.25; b.rotation.x = s * 2.75; usarCotovelo(b, 0, 0.25); } if (m.cabecaLigada) usarCabeca(m, 0.18); return; }
      m.bracoD.rotation.z = 1.05; m.bracoD.rotation.x = 0.28; usarCotovelo(m.bracoD, 0, 1.55);
      m.bracoE.rotation.z = 0.12; m.bracoE.rotation.x = -0.05; usarCotovelo(m.bracoE, 0, 0.3);
      if (m.cabecaLigada) usarCabeca(m, Math.sin(t * 5) * 0.05);
    }
    // no pagode: o corpo balança no tempo e as mãos batem palma
    function poseDanca(A, m) {
      const t = A.tD = (A.tD || 0) + 1 / 60, b = Math.sin(t * 7.2);
      m.corpo.rotation.y = Math.sin(t * 3.6) * 0.18; m.corpo.position.y = Math.abs(b) * 0.035;
      const palma = Math.max(0, Math.sin(t * 7.2)) * 0.22;
      for (const [br, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { br.rotation.z = 1.05; br.rotation.x = s * (0.42 - palma); usarCotovelo(br, 0, 0.85); }
      if (m.cabecaLigada) usarCabeca(m, 0.08 + Math.sin(t * 3.6) * 0.06);
    }
    // pescando (sentado): o braço direito segura a vara para a frente; o esquerdo no colo
    function posePesca(A, m) {
      m.bracoD.rotation.z = 0.38; m.bracoD.rotation.x = 0.12; usarCotovelo(m.bracoD, 0, 0.18);
      m.bracoE.rotation.z = 0.5; m.bracoE.rotation.x = -0.2; usarCotovelo(m.bracoE, 0, 0.9);
      atualizarLinha(A);
    }
    function atualizarLinha(A) {
      if (!A.vara || !A.boia) return;
      A.vara.updateWorldMatrix(true, false); const p = new THREE.Vector3(1.6, -0.011, 0); A.vara.localToWorld(p); const grp = S().grupo; grp.worldToLocal(p);
      const b = A.boia.position, t = (A.tB = (A.tB || 0) + 1 / 60);
      b.y = (A.aguaY || 0.08) + Math.sin(t * 2.1) * 0.015;
      if (A.linha) soltar(A.linha);
      A.linha = linha(p, new THREE.Vector3(b.x, b.y + 0.05, b.z)); grp.add(A.linha);
    }
    function poseOlhaVitrine(A, m) { m.bracoE.rotation.z = -0.25; m.bracoD.rotation.z = -0.25; m.bracoE.rotation.x = 0.12; m.bracoD.rotation.x = -0.12; if (m.cabecaLigada) usarCabeca(m, -0.12); }   // as mãos para trás, a cabeça um pouco baixa (olhando a chuteira)
    // o chute a gol na várzea vazia: um ciclo de 13 s que sai do relógio (a bola vai na rede, ele busca e volta conduzindo)
    function cicloChute(A, dt) {
      const P = spotChute(); if (!A.bola) A.bola = prop(bolaMesh(false));
      if (!A.fala) M.chT = (M.chT + dt) % 13;
      const t = M.chT, B = A.bola, sx = P.x, sz = P.z;
      const set = (x, z, yaw, anda) => { A.x = x; A.z = z; chao(A); A.yawAlvo = yaw; A.andando = !!anda && !A.fala; A.correndo = false; };
      let bx = sx - 0.32, bz = sz, by = 0.11; A.chuteT = -1;
      if (t < 0.7) { const k = t / 0.7; set(sx + 1.2 - k * 0.95, sz, Math.PI, true); }
      else if (t < 1.0) { set(sx + 0.25, sz, Math.PI, false); A.chuteT = (t - 0.7); }
      else if (t < 1.9) { set(sx + 0.25, sz, Math.PI, false); const k = (t - 1.0) / 0.9; bx = sx - 0.32 + (P.gx - sx + 0.32) * k; bz = sz + (P.gz - sz) * k; by = 0.11 + Math.sin(k * Math.PI) * 0.9 * (1 - k * 0.45); }
      else if (t < 6.0) { const k = (t - 1.9) / 4.1; set(sx + 0.25 - k * (sx + 0.25 - P.gx - 0.9), sz + (P.gz - sz) * k, yawPara(P.gx - sx, P.gz - sz), true); bx = P.gx; bz = P.gz; by = 0.11; }
      else if (t < 6.6) { set(P.gx + 0.65, P.gz, Math.PI, false); bx = P.gx; bz = P.gz; }
      else if (t < 11.2) { const k = (t - 6.6) / 4.6, x = P.gx + 0.65 + k * (sx + 1.2 - P.gx - 0.65), z = P.gz + (sz - P.gz) * k, y0 = yawPara(sx - P.gx, sz - P.gz); set(x, z, y0, true); bx = x + Math.cos(y0) * 0.42; bz = z - Math.sin(y0) * 0.42; B.rotation.z -= 0.15; }
      else { set(sx + 1.2, sz, Math.PI, false); bx = sx - 0.32; bz = sz; }
      B.position.set(bx, api.altura(bx, bz) + by, bz);
    }

    // ================================================================ todo quadro
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if (M.cena) { esconderZona(); return; }
      M.tAg -= dt; if (M.tAg <= 0) { M.tAg = 1; checarCompromissos(); }
      if (s.dentro) { if (M.A) M.A.andando = false; return; }
      const e = api.fut().ligou ? estado() : { onde: 'fora' };
      if (e.onde === 'fora' || e.onde === 'casa' || e.onde === 'torneio') { some(); return; }
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? 'anda' : e.onde === 'portaCena' ? 'porta' : e.onde;
      if (A.fala) { A.andando = false; if (A.vara) atualizarLinha(A); return; }
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); chao(A); }
      if (e.onde === 'anda') {
        largar(A); if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL_JO, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa; A.vel = VEL_JO;
        const Pc = portaJoao(); if (Pc && Math.hypot(A.x - Pc.dentro.x, A.z - Pc.dentro.z) < 0.5) some();
        return;
      }
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      const olhaJog = (yaw0) => (Math.hypot(s.jog.x - A.x, s.jog.z - A.z) < 3.5 ? yawPara(s.jog.x - A.x, s.jog.z - A.z) : yaw0);
      if (e.onde === 'porta' || e.onde === 'portaCena') {                 // sentado no degrau, o radinho do lado
        const Pc = portaJoao();
        if (!A.sentado) { sentarEm(A, L0.x, L0.z, L0.yaw, 0.17, 0.12); A.chao = true; }
        if (!A.radio && Pc) { A.radio = prop(radioMesh()); A.radio.position.set(Pc.C.x + 0.38, 0.12, Pc.C.z + Pc.s * 0.42); A.radio.rotation.y = -0.3; }
        return;
      }
      if (e.onde === 'chute') { cicloChute(A, dt); return; }
      if (e.onde === 'vitrine') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = Math.hypot(s.jog.x - A.x, s.jog.z - A.z) < 3.5 ? null : poseOlhaVitrine; return; }
      if (e.onde === 'narra') {
        const a = L0.a; if (!A.sentado) sentarEm(A, a.x, a.z, a.yaw, a.h);
        A.poseFn = poseNarra; return;
      }
      if (e.onde === 'pagode') {
        const q = lugarPagode() || L0; A.x = q.x; A.z = q.z; chao(A); A.andando = false; A.yawAlvo = q.yaw != null ? q.yaw : yawPara(api.PRACA_C.x - 14 - A.x, api.PRACA_C.z + 7.5 - A.z);
        const tocando = !!(s.pagode && s.pagode.tocando && s.pagode.tocando());
        A.poseFn = tocando ? poseDanca : null; if (!tocando && A.m) { A.m.corpo.rotation.y = 0; A.m.corpo.position.y = 0; }
        return;
      }
      if (e.onde === 'feira') {
        const q = lugarPastel(A) || L0; A.x = q.x; A.z = q.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(Math.PI / 2);
        if (!A.pastel) A.pastel = naPonta(A, 'D', pastelMesh());
        A.comendo = Math.sin((A.t || 0) * 0.5) > -0.2 ? 1 : 0; return;
      }
      if (e.onde === 'pesca' || e.onde === 'radinho') {
        const a = L0.a; if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; A.andando = false; return; } api.sentarAtor(A, a); A.assentoUsado = a; }
        if (!A.vara) { A.vara = naPonta(A, 'D', varaMesh()); A.boia = prop(boiaMesh()); A.boia.position.set(A.x + 2.3, 0.08, A.z + 0.15); A.aguaY = 0.05; }
        if (!A.radio && e.onde === 'radinho') { A.radio = prop(radioMesh()); A.radio.position.set(A.x - 0.05, api.DEQUE_OESTE.y, A.z + 0.62); A.radio.rotation.y = Math.PI / 2; }
        A.poseFn = posePesca; return;
      }
      if (e.onde === 'pier' || e.onde === 'praca' || e.onde === 'sintetico') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw != null ? L0.yaw : 0); }
    }

    // ================================================================ CONVERSAR
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return;
      const A = M.A, j = JO(), hoje = dia(), h = dd().hora;
      if (!A || A.oculto || A.fala) return;
      const E = j.encontro && !j.encontro.feito && j.encontro.dia === hoje ? j.encontro : null;
      const encAgora = E && h >= E.hora - 0.25 && h < E.hora + 1.5 && (A.ctx === (E.lugar === 'role' ? 'feira' : E.lugar));
      const yA = A.sentado ? 2.0 : 2.7;
      if (encAgora) v.push({ x: A.x, z: A.z, r: 2.3, txt: T(TX.encontrar), fn: () => encontro(E), y: yA, pri: true });
      else if (A.ctx === 'porta' && j.convite30 && j.convite30.dia === hoje && !j.cena30 && h >= 16.5) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: cena30, y: yA, pri: true });
      else if (A.ctx === 'chute' && j.convite60 && j.convite60.dia === hoje && !j.cena60 && h >= 9.5) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena60, y: yA, pri: true });
      else if (A.ctx === 'sintetico' && j.convite100 && j.convite100.dia === hoje && !j.cena100 && h >= 20.5) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: cena100, y: yA, pri: true });
      else v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar(A.ctx || 'anda', A), y: yA, pri: true });
    }
    const namoraLucia = () => !!(api.namorandoLucia && api.namorandoLucia()), namoraJulia = () => !!(api.namorandoJulia && api.namorandoJulia()), namoraRosa = () => !!(api.namorandoRosa && api.namorandoRosa()), namoraCadu = () => !!(api.namorandoCadu && api.namorandoCadu()), namoraNovo = () => ((api.namorandoVioleta && api.namorandoVioleta()) ? 'violeta' : (api.namorandoIndigo && api.namorandoIndigo()) ? 'indigo' : (api.namorandoBreno && api.namorandoBreno()) ? 'breno' : (() => { const p = api.parAtual ? api.parAtual() : null; return p && ['ravi', 'estela', 'helinho', 'naia', 'maite'].includes(p.id) ? p.id : null; })());   // (7.6.18) a Rosa · (7.6.19) o Cadu
    async function conversar(ctx, A) {
      const s = S(), d = dd(), J = s.jog, j = JO();
      registrarFala(A); A.fala = true; A.andando = false;
      if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (A.poseFn === poseDanca || A.poseFn === poseOlhaVitrine) { A.poseFn = null; if (A.m) { A.m.corpo.rotation.y = 0; A.m.corpo.position.y = 0; } }
      try {
        if (!j.fdsOi) { j.fdsOi = true; for (const l of PRIMEIRA) await fala('joao', tt(l)); api.revelarCasaNPC('joao'); }
        const ab = api.falaAmizade('joao');
        if (ab && ab.est === 'corte') { if (ab.l) await fala('joao', ab.l); return; }
        const k = dia() + ':' + ctx, vistos = d.joaoOi || (d.joaoOi = {});
        for (const q of Object.keys(vistos)) if (!q.startsWith(dia() + ':')) delete vistos[q];
        if (ab && ab.l) await fala('joao', ab.l);
        else if (j.namorando) { if (!(await api.relOrigem('joao'))) await fala('joao', tt(pk(OI_NAMORO))); }
        else if (!api.relSabe('joao') && (namoraLucia() || namoraJulia() || namoraRosa() || namoraCadu() || namoraNovo()) && !vistos[dia() + ':amiga']) { vistos[dia() + ':amiga'] = 1; await fala('joao', tt(namoraLucia() ? OI_AMIGA.lucia : namoraJulia() ? OI_AMIGA.julia : namoraCadu() ? OI_AMIGA.cadu : namoraRosa() ? OI_AMIGA.rosa : OI_AMIGA[namoraNovo()])); }
        else if (!vistos[k] && OI[ctx]) { vistos[k] = 1; const L = OI[ctx]; await fala('joao', tt(L[dia() % L.length])); }
        const ops = [['papo', T(TX.conversar)]], val = api.Amizade.valor('joao');
        if (api.relPode('joao') && val >= 50 && !j.fechou && !j.recusou && !j.namorando && !(j.encontro && !j.encontro.feito)) ops.push(['sair', T(TX.sair)]);
        if (api.relPode('joao') && fem() && val >= 100 && j.cena100 && j.cena100 !== 'grossa' && !j.namorando) ops.push(['namoro', T(TX.namoro)]);
        if (j.namorando && api.relTermina()) ops.push(['terminar', api.relTxt()]);   // (8.1.8) terminar por conta própria (relacoes.js)
        api.opcoesExtra('joao', ops);                                        // (8.11.0) chamar para o terreiro e, no Natal, dar o presente (passeio.js, festasVila.js)
        ops.push(['tchau', T(TX.tchau)]);
        const r = await Escolha.mostrar(T(TX.oQue), ops.map((o) => o[1])); Dialogo.esconder();
        const op = (ops[r] || [])[0];
        if (op === 'terminar') { await api.relTerminar('joao'); return; }
        if (await api.opExtra(op, 'joao', A)) return;
        if (op === 'papo') await papo(ctx);
        else if (op === 'sair') await chamarSair();
        else if (op === 'namoro') { A.fala = false; A.poseFn = poseAntes; await pedirNamoro(A); return; }
      } finally {
        Dialogo.esconder(); A.fala = false; if (!M.cena && A.poseFn == null && (poseAntes === poseDanca || poseAntes === poseOlhaVitrine)) A.poseFn = poseAntes;
        api.gravar(d.ponto || 'chegada');
      }
    }
    async function papo(ctx) {
      const d = dd(), us = d.joaoPapo || (d.joaoPapo = {});
      if (await api.recusaPapo('joao')) return;
      const L = PAPOS[ctx] || PAPOS.porta, i = (us[ctx] | 0) % L.length; us[ctx] = (us[ctx] | 0) + 1;
      const Q = L[i];
      await fala('joao', tt(Q.p));
      const r = await Escolha.mostrar(tt(Q.p), Q.ops.map((o) => tt(o[0])).concat([tt(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa('joao', 'joao', tt(Q.c[0]), tt(Q.c[1])); return; }
      const R = Q.ops[r] || Q.ops[0]; await fala('jog', tt(R[0])); await fala('joao', tt(R[1]));
      api.papoAmizade('joao', 2);
    }

    // ================================================================ CHAMAR PARA SAIR (50) — jogadora: domingo às 9h · jogador: a recusa
    const ORDEM_ENC = ['feira', 'pier', 'praca'];
    function proximoDomingo() { const hoje = dia(), d = ds(), k = (6 - d + 7) % 7 || (dd().hora < 8.4 ? 0 : 7); return hoje + k; }
    async function chamarSair() {
      const j = JO();
      await fala('jog', tt(X('João... bora sair um dia desses? Só nós dois, tipo um encontro.', 'João... want to go out one of these days? Just the two of us, like a date.', 'João... ¿salimos un día de estos? Solo nosotros dos, como una cita.', 'João... usciamo uno di questi giorni? Solo noi due, tipo un appuntamento.', 'João... on sort un de ces jours ? Juste nous deux, genre un rendez-vous.')));
      if (!fem()) {                                                     // o jogador: o João é hétero, e diz isso com todo o respeito
        await fala('joao', tt(X('Pô, {0}... fico até sem graça. Obrigado por me chamar, de verdade. Isso exige coragem e eu respeito demais.', 'Man, {0}... I’m kind of flustered. Thank you for asking me, really. That takes courage and I respect it a lot.', 'Che, {0}... me da hasta vergüenza. Gracias por invitarme, de verdad. Eso requiere coraje y lo respeto muchísimo.', 'Accidenti, {0}... mi sento quasi in imbarazzo. Grazie per avermelo chiesto, davvero. Ci vuole coraggio e lo rispetto tantissimo.', 'Ben, {0}... je suis un peu gêné. Merci de me l’avoir demandé, vraiment. Ça demande du courage et je respecte énormément.')));
        await fala('joao', tt(X('Mas eu sou hétero, cara. Eu gosto de mulher. Não rola esse tipo de encontro comigo.', 'But I’m straight, man. I like women. That kind of date isn’t going to happen with me.', 'Pero soy hetero, amigo. Me gustan las mujeres. Ese tipo de cita conmigo no va.', 'Ma io sono etero, amico. Mi piacciono le donne. Quel tipo di appuntamento con me non succederà.', 'Mais je suis hétéro, mon pote. J’aime les femmes. Ce genre de rendez-vous, ça ne marchera pas avec moi.')));
        await fala('joao', tt(X('E isso não muda nada entre a gente, tá? Você continua sendo meu parceiro desde a quadra da escola. Bora continuar jogando bola juntos, combinado?', 'And that changes nothing between us, okay? You’re still my buddy since the school court. Let’s keep playing ball together, deal?', 'Y eso no cambia nada entre nosotros, ¿sí? Sigues siendo mi compañero desde la cancha de la escuela. Sigamos jugando a la pelota juntos, ¿trato?', 'E questo non cambia niente tra noi, ok? Sei sempre il mio compagno dai tempi del campetto della scuola. Continuiamo a giocare a pallone insieme, d’accordo?', 'Et ça ne change rien entre nous, d’accord ? Tu restes mon pote depuis le terrain de l’école. On continue à jouer au ballon ensemble, ça marche ?')));
        const r = await Escolha.mostrar(tt(X('Combinado?', 'Deal?', '¿Trato?', 'D’accordo?', 'Ça marche ?')), [tt(X('Combinado. Valeu por ser sincero.', 'Deal. Thanks for being honest.', 'Trato. Gracias por ser sincero.', 'D’accordo. Grazie per la sincerità.', 'Ça marche. Merci d’être honnête.')), tt(X('Tranquilo. Melhores amigos, então.', 'No worries. Best friends, then.', 'Tranquilo. Mejores amigos, entonces.', 'Tranquillo. Migliori amici, allora.', 'Pas de souci. Meilleurs amis, alors.'))]);
        await fala('jog', r === 0 ? tt('Combinado. Valeu por ser sincero.') : tt('Tranquilo. Melhores amigos, então.'));
        await fala('joao', tt(X('É isso aí! Agora bora, que eu te pago um caldo de cana pra gente esquecer esse climão. Brincadeira, climão nenhum.', 'That’s it! Now come on, I’ll buy you a sugarcane juice so we forget this awkwardness. Kidding, there’s no awkwardness.', '¡Así es! Ahora vamos, que te invito un jugo de caña para olvidar este momento raro. Es broma, no hay nada raro.', 'Così si fa! Ora andiamo, ti offro un succo di canna così dimentichiamo l’imbarazzo. Scherzo, nessun imbarazzo.', 'C’est ça ! Allez, je te paie un jus de canne pour oublier ce moment gênant. Je rigole, rien de gênant.')));
        j.recusou = true; api.gravar(dd().ponto || 'chegada'); return;
      }
      const pr = await api.relPorta('joao'); if (pr === false) return;   // (8.1.8) já namora outra pessoa: ele pergunta (mentir, contar a verdade ou desistir)
      if (pr === 'velha' && (namoraLucia() || namoraJulia() || namoraRosa() || namoraCadu())) {             // namorando outra pessoa: ele não entra nessa
        await fala('joao', tt(X('Ei, ei... você tá namorando, esqueceu? Eu sou o amigo leal, não o vilão da novela. Bora como amigos, sempre.', 'Hey, hey... you’re in a relationship, remember? I’m the loyal friend, not the soap-opera villain. Let’s hang out as friends, always.', 'Eh, eh... estás de novia, ¿te olvidaste? Yo soy el amigo leal, no el villano de la novela. Como amigos, siempre.', 'Ehi, ehi... sei fidanzata, te lo sei dimenticato? Io sono l’amico leale, non il cattivo della telenovela. Da amici, sempre.', 'Hé, hé... tu es en couple, tu as oublié ? Moi, je suis l’ami fidèle, pas le méchant du feuilleton. Entre amis, toujours.')));
        return;
      }
      const n = j.encontros | 0, lugarE = ORDEM_ENC[n] || 'role'; let diaE = semP(proximoDomingo(), 8.25, 11);
      let outroE = false; const pulouJogo = M.pulou, diaJogo = M.pulouDia;
      for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(diaE, 8.25, 11, 'joao'); q++) { outroE = true; diaE = semP(diaE + 7, 8.25, 11); }   // (8.0.12) nem em cima de outro encontro marcado
      M.pulou = pulouJogo; M.pulouDia = diaJogo;
      const hoje = diaE === dia();   // (7.6.21) nem dia de jogo (a várzea joga domingo às 10h)
      if (n === 0) await fala('joao', tt(X('Espera. Um encontro? Comigo? ...Calma, coração. Calma, narrador. SIM! Quer dizer... sim. Claro.', 'Wait. A date? With me? ...Easy, heart. Easy, commentator. YES! I mean... yes. Sure.', 'Espera. ¿Una cita? ¿Conmigo? ...Calma, corazón. Calma, narrador. ¡SÍ! Digo... sí. Claro.', 'Aspetta. Un appuntamento? Con me? ...Calma, cuore. Calma, telecronista. SÌ! Cioè... sì. Certo.', 'Attends. Un rendez-vous ? Avec moi ? ...Du calme, mon cœur. Du calme, commentateur. OUI ! Enfin... oui. Bien sûr.')));
      else await fala('joao', tt(X('De novo? Eu tô ficando mal-acostumado, hein. Adoro.', 'Again? I’m getting spoiled, huh. I love it.', '¿Otra vez? Me estoy malacostumbrando, ¿eh? Me encanta.', 'Di nuovo? Mi sto abituando male, eh. Adoro.', 'Encore ? Je vais prendre de mauvaises habitudes, hein. J’adore.')));
      const LUG = {
        feira: X('Domingo, nove da manhã, na barraca do pastel da feira. O de queijo é por minha conta. Antes que acabe!', 'Sunday, nine in the morning, at the pastel stand at the market. The cheese one is on me. Before it runs out!', 'Domingo, nueve de la mañana, en el puesto de pastel de la feria. El de queso corre por mi cuenta. ¡Antes de que se acabe!', 'Domenica, alle nove del mattino, al banco del pastel al mercato. Quello al formaggio lo offro io. Prima che finisca!', 'Dimanche, neuf heures du matin, au stand de pastel du marché. Celui au fromage, c’est pour moi. Avant qu’il n’y en ait plus !'),
        pier: X('Domingo, nove da manhã, na ponta do píer. Eu levo duas varas. Você leva a paciência, que a minha é só pra peixe.', 'Sunday, nine in the morning, at the end of the pier. I’ll bring two rods. You bring the patience, mine is only for fish.', 'Domingo, nueve de la mañana, en la punta del muelle. Yo llevo dos cañas. Tú trae la paciencia, que la mía es solo para peces.', 'Domenica, alle nove del mattino, in fondo al pontile. Porto due canne. Tu porta la pazienza, la mia è solo per i pesci.', 'Dimanche, neuf heures du matin, au bout du ponton. J’apporte deux cannes. Toi, apporte la patience, la mienne, c’est que pour les poissons.'),
        praca: X('Domingo, nove da manhã, num banco da praça. Eu vou narrar a cidade pra você. Ao vivo.', 'Sunday, nine in the morning, on a bench in the square. I’m going to commentate the town for you. Live.', 'Domingo, nueve de la mañana, en un banco de la plaza. Voy a narrarte la ciudad. En vivo.', 'Domenica, alle nove del mattino, su una panchina della piazza. Ti faccio la telecronaca della città. In diretta.', 'Dimanche, neuf heures du matin, sur un banc de la place. Je vais te commenter la ville. En direct.'),
        role: X('Domingo, nove da manhã, me encontra na feira. O resto a gente inventa.', 'Sunday, nine in the morning, meet me at the market. We’ll make up the rest.', 'Domingo, nueve de la mañana, encuéntrame en la feria. Lo demás lo inventamos.', 'Domenica, alle nove del mattino, trovami al mercato. Il resto lo inventiamo.', 'Dimanche, neuf heures du matin, retrouve-moi au marché. Le reste, on l’invente.'),
      };
      await fala('joao', tt(LUG[lugarE]));
      if (M.pulou) await fala('joao', api.avisoSemanaComJogo(M.pulouDia));         // (7.6.21) essa semana tem jogo: é na seguinte
      if (outroE && api.avisoOutroEncontro) await fala('joao', api.avisoOutroEncontro(diaE));   // (8.0.12) pulou por causa de outro encontro: diz o dia
      if (hoje) await fala('joao', tt(X('E domingo é hoje! Ainda dá tempo!', 'And Sunday is today! There’s still time!', '¡Y el domingo es hoy! ¡Todavía hay tiempo!', 'E domenica è oggi! C’è ancora tempo!', 'Et dimanche, c’est aujourd’hui ! Il est encore temps !')));
      j.encontro = { lugar: lugarE, dia: diaE, hora: 9, feito: false }; api.mariposa('encontro', 'joao'); api.gravar(dd().ponto || 'chegada'); mostrarMissaoJo();
    }
    function textoMissao(E) {
      const M2 = { feira: X('Missão: domingo às 9h, encontro com o João na barraca do pastel da feira.', 'Mission: Sunday at 9 AM, date with João at the pastel stand at the market.', 'Misión: domingo a las 9h, cita con João en el puesto de pastel de la feria.', 'Missione: domenica alle 9, appuntamento con João al banco del pastel al mercato.', 'Mission : dimanche à 9 h, rendez-vous avec João au stand de pastel du marché.'),
        pier: X('Missão: domingo às 9h, pescaria com o João na ponta do píer.', 'Mission: Sunday at 9 AM, fishing with João at the end of the pier.', 'Misión: domingo a las 9h, pesca con João en la punta del muelle.', 'Missione: domenica alle 9, pesca con João in fondo al pontile.', 'Mission : dimanche à 9 h, pêche avec João au bout du ponton.'),
        praca: X('Missão: domingo às 9h, encontro com o João num banco da praça.', 'Mission: Sunday at 9 AM, date with João on a bench in the square.', 'Misión: domingo a las 9h, cita con João en un banco de la plaza.', 'Missione: domenica alle 9, appuntamento con João su una panchina della piazza.', 'Mission : dimanche à 9 h, rendez-vous avec João sur un banc de la place.') };
      return T(M2[E.lugar] || M2.feira) + (api.diaMissao ? api.diaMissao(E) : '');
    }
    function marcaDoEncontro(E) { const L0 = lugar(E.lugar === 'role' ? 'feira' : E.lugar); if (L0) api.definirMarca(L0.x, L0.z); }
    function mostrarMissaoJo() {
      const s = S(), j = JO(), E = j.encontro; if (!E || E.feito) return;
      if (!s.missao || /João/.test(s.missao)) { s.missao = textoMissao(E); api.mostrarMissao(); }
      if (E.dia === dia()) marcaDoEncontro(E);
    }
    // (7.6.21) DIA DE JOGO (Série B, várzea, torneio): o convite/encontro vai para a mesma data da semana seguinte sem jogo naquele
    //   horário (o texto continua certo: é o mesmo dia da semana) e, se o jogo aparecer depois, o NPC remarca pelo celular.
    const semP = (n, h0, h1) => { const n2 = api.semPartida ? api.semPartida(n, h0, h1) : n; M.pulou = n2 !== n; M.pulouDia = n2; return n2; };
    const avisoP = () => (M.pulou && api.avisoSemanaComJogo ? ' ' + api.avisoSemanaComJogo(M.pulouDia) : '');
    function remarcarJogos(obj, lista, nome, depois) {                   // lista: [[chave, chaveCena, h0, h1], ...] · encontro: h0/h1 da hora dele
      if (!api.remarcarPorPartida || dd().hora < 8 || dd().hora >= 22) return false;
      for (const [k, ck, a, b] of lista) if (!(ck && obj[ck]) && obj[k] && api.remarcarPorPartida(obj[k], a, b, nome)) { M.ultMsg = performance.now(); if (depois) depois(); return true; }
      const E = obj.encontro; if (E && !E.feito && typeof E.hora === 'number' && api.remarcarPorPartida(E, E.hora - 0.75, E.hora + 2, nome)) { M.ultMsg = performance.now(); if (depois) depois(); return true; }
      return false;
    }
    const JW = { convite30: [16.3, 18.4], convite60: [9.3, 12.2], convite100: [20.3, 22.6] };   // (7.6.21) as janelas das três cenas (sábado)
    // os compromissos: o encontro (o bolo) e as mensagens das três cenas
    function checarCompromissos() {
      const s = S(), j = JO(), d = dd(), hoje = dia(), h = d.hora;
      if (s.modo !== 'livre' || document.getElementById('nmChat') || !api.fut().ligou) return;
      const E = j.encontro;
      if (E && !E.feito && (E.dia < hoje || (E.dia === hoje && h >= E.hora + 1.5))) { j.encontro = null; return void boloJoao(); }
      if (E && !E.feito && E.dia === hoje && h > E.hora - 2 && !(s.missao && /João/.test(s.missao))) mostrarMissaoJo();
      if (M.ultMsg > performance.now() - 15000) return;
      if (remarcarJogos(j, Object.keys(JW).map((k) => [k, k.replace('convite', 'cena'), JW[k][0], JW[k][1]]), nomeJo(), () => api.gravar(d.ponto || 'chegada'))) return;   // (7.6.21)
      const val = api.Amizade.valor('joao'), dSem = ds(), msgOk = dSem <= 4 && h >= 9 && h < 21;
      const convite = (chave, cenaK, limiar, hFim, txt1, txt2) => {
        const C = j[chave];
        if (j[cenaK] || val < limiar || !msgOk) return false;
        if (C && !(C.dia < hoje || (C.dia === hoje && h >= hFim))) return false;
        if (C) api.Amizade.somar('joao', -10);                           // não apareceu: ele reclama (de leve) e marca de novo
        M.pulou = false; let nC = semP(hoje + (5 - dSem), JW[chave][0], JW[chave][1]); { let pj = M.pulou; for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(nC, JW[chave][0], JW[chave][1], chave.replace('convite', 'joao')); q++) { nC = semP(nC + 7, JW[chave][0], JW[chave][1]); pj = pj || M.pulou; } M.pulou = pj; M.pulouDia = nC; } j[chave] = { dia: nC }; M.ultMsg = performance.now(); api.gravar(d.ponto || 'chegada');
        api.mensagemCelular(nomeJo(), C ? tt(X('Ô, sumido! Te esperei sábado. Mas tranquilo, remarquei: mesmo horário, sábado que vem.|Ô, sumida! Te esperei sábado. Mas tranquilo, remarquei: mesmo horário, sábado que vem.', 'Hey, stranger! I waited for you on Saturday. But no worries, I rescheduled: same time, next Saturday.', '¡Eh, desaparecido! Te esperé el sábado. Pero tranquilo, lo reprogramé: misma hora, el sábado que viene.|¡Eh, desaparecida! Te esperé el sábado. Pero tranquila, lo reprogramé: misma hora, el sábado que viene.', 'Ehi, che fine hai fatto? Ti ho aspettato sabato. Ma tranquillo, ho spostato: stessa ora, sabato prossimo.|Ehi, che fine hai fatto? Ti ho aspettato sabato. Ma tranquilla, ho spostato: stessa ora, sabato prossimo.', 'Hé, disparu ! Je t’ai attendu samedi. Mais pas grave, j’ai reporté : même heure, samedi prochain.|Hé, disparue ! Je t’ai attendue samedi. Mais pas grave, j’ai reporté : même heure, samedi prochain.')) : tt(txt1), tt(txt2) + avisoP());
        return true;
      };
      if (convite('convite30', 'cena30', 30, 18.4,
        X('Sábado, 17h, lá em casa. Tenho uma coisa pra te mostrar. É histórica.', 'Saturday, 5 PM, at my place. I have something to show you. It’s historic.', 'Sábado, 17h, en mi casa. Tengo algo para mostrarte. Es histórico.', 'Sabato, alle 17, a casa mia. Ho una cosa da mostrarti. È storica.', 'Samedi, 17 h, chez moi. J’ai un truc à te montrer. C’est historique.'),
        X('Não é surpresa. Mentira, é surpresa sim.', 'It’s not a surprise. Kidding, it is a surprise.', 'No es sorpresa. Mentira, sí es sorpresa.', 'Non è una sorpresa. Scherzo, è una sorpresa.', 'Ce n’est pas une surprise. Je rigole, c’en est une.'))) return;
      if (j.cena30 && convite('convite60', 'cena60', 60, 12.2,
        X('SOCORRO. A Rádio Cururu FM respondeu! Querem um teste de narração gravado. Sábado, 10h, na várzea. Preciso de alguém pra jogar enquanto eu narro.', 'HELP. Cururu FM answered! They want a recorded commentary test. Saturday, 10 AM, at the amateur field. I need someone to play while I commentate.', 'SOCORRO. ¡La Radio Cururu FM respondió! Quieren una prueba de narración grabada. Sábado, 10h, en el campo de barrio. Necesito a alguien que juegue mientras narro.', 'AIUTO. Radio Cururu FM ha risposto! Vogliono un provino di telecronaca registrato. Sabato, alle 10, al campo di quartiere. Mi serve qualcuno che giochi mentre io racconto.', 'AU SECOURS. Radio Cururu FM a répondu ! Ils veulent un test de commentaire enregistré. Samedi, 10 h, au terrain du quartier. J’ai besoin de quelqu’un pour jouer pendant que je commente.'),
        X('Só confio em você pra isso.', 'You’re the only one I trust for this.', 'Solo confío en ti para esto.', 'Mi fido solo di te per questo.', 'Je ne fais confiance qu’à toi pour ça.'))) return;
      if (j.cena60 && convite('convite100', 'cena100', 100, 22.6,
        X('Sábado, 21h, no sintético. Saiu o resultado da rádio. Quero que você seja a primeira pessoa a saber.', 'Saturday, 9 PM, at the turf pitch. The radio result is out. I want you to be the first to know.', 'Sábado, 21h, en la cancha sintética. Salió el resultado de la radio. Quiero que seas la primera persona en saberlo.', 'Sabato, alle 21, al sintetico. È uscito il risultato della radio. Voglio che tu sia la prima persona a saperlo.', 'Samedi, 21 h, au synthétique. Le résultat de la radio est tombé. Je veux que tu sois la première personne à le savoir.'),
        X('Eu peço pro Caio deixar o portão aberto.', 'I’ll ask Caio to leave the gate open.', 'Le pido a Caio que deje el portón abierto.', 'Chiedo a Caio di lasciare il cancello aperto.', 'Je demande à Caio de laisser le portail ouvert.'))) return;
      // a missão do dia de cada cena
      const missao = (chave, cenaK, h0, h1, txt, lugarId) => { if (j[chave] && j[chave].dia === hoje && !j[cenaK] && h >= h0 && h < h1 && !(s.missao && /João/.test(s.missao))) { s.missao = T(txt); api.mostrarMissao(); const L0 = lugar(lugarId); if (L0) api.definirMarca(L0.x, L0.z); if (lugarId === 'porta') api.revelarCasaNPC('joao'); } };
      missao('convite30', 'cena30', 12, 18.4, X('Missão: ir à casa do João às 17h.', 'Mission: go to João’s house at 5 PM.', 'Misión: ir a la casa de João a las 17h.', 'Missione: andare a casa di João alle 17.', 'Mission : aller chez João à 17 h.'), 'porta');
      missao('convite60', 'cena60', 7, 12.2, X('Missão: ajudar o João no teste de narração, na várzea, às 10h.', 'Mission: help João with his commentary test, at the amateur field, at 10 AM.', 'Misión: ayudar a João en la prueba de narración, en el campo de barrio, a las 10h.', 'Missione: aiutare João nel provino di telecronaca, al campo di quartiere, alle 10.', 'Mission : aider João pour son test de commentaire, au terrain du quartier, à 10 h.'), 'chute');
      missao('convite100', 'cena100', 17, 22.6, X('Missão: encontrar o João no sintético às 21h.', 'Mission: meet João at the turf pitch at 9 PM.', 'Misión: encontrarte con João en la cancha sintética a las 21h.', 'Missione: incontrare João al sintetico alle 21.', 'Mission : retrouver João au synthétique à 21 h.'), 'sintetico');
    }
    function boloJoao() {
      const j = JO(), s = S(); j.bolos = (j.bolos | 0) + 1; api.Amizade.somar('joao', -20); api.mariposa('lembra', 'joao');   // (8.16.0) no segundo bolo, nunca mais
      if (j.bolos >= 2) j.fechou = true;
      if (s.missao && /João/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      try { if (typeof Espectros !== 'undefined') Espectros.mover('tranquilo', -15, 'deu bolo no João'); } catch (e) { /* ok */ }
      M.ultMsg = performance.now(); api.gravar(dd().ponto || 'chegada');
      api.mensagemCelular(nomeJo(), j.fechou ? tt(X('De novo? Tá bom. Eu entendi o recado. Amigos, só. Sem encontro.', 'Again? Fine. I got the message. Just friends. No dates.', '¿Otra vez? Está bien. Entendí el mensaje. Solo amigos. Sin citas.', 'Di nuovo? Va bene. Ho capito il messaggio. Solo amici. Niente appuntamenti.', 'Encore ? D’accord. J’ai compris le message. Juste amis. Plus de rendez-vous.'))
        : tt(X('Eu fiquei lá te esperando... comi dois pastéis de nervoso. Tá tudo bem?', 'I was there waiting for you... I ate two pastels out of nerves. Is everything okay?', 'Me quedé ahí esperándote... comí dos pasteles de los nervios. ¿Está todo bien?', 'Sono rimasto lì ad aspettarti... ho mangiato due pastel per il nervoso. Va tutto bene?', 'Je suis resté là à t’attendre... j’ai mangé deux pastels de nervosité. Tout va bien ?')));
    }

    // ================================================================ AS CENAS
    function joaoDaCena(roupa) { const A = ator(roupa || 'encontro', true); if (A.oculto) api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); registrarFala(A); largar(A); A.tipo = 'cena'; return A; }
    function zerarCabeca(A) { const m = A && A.m; if (m && m.cabeca) { m.cabeca.rotation.x = 0; m.cabeca.rotation.y = 0; m.cabeca.rotation.z = 0; if (m.cabecaLigada) usarCabeca(m, 0); } A.olhaY = 0; }
    function soltarCena(A) { if (!A) return; largar(A); zerarCabeca(A); A.tipo = 'joaoFds'; A.ondeAtual = null; }
    const somarJo = (n) => api.Amizade.somar('joao', n);
    const escolher = (titulo, ops) => Escolha.mostrar(titulo, ops);
    function poseOlha(A, m) { if (m.cabeca) { usarCabeca(m, -0.03); m.cabeca.rotation.y = A.olhaY || 0; } }
    // sentado na ponta do píer: as pernas para fora (balançando devagar)
    function posePier(A, m) { const s = Math.sin((A.tP = (A.tP || 0) + 1 / 60) * 1.3 + (A.fase || 0)) * 0.18; m.pernaE.rotation.z = m.pernaD.rotation.z = 1.5; usarJoelhos(m, -0.95 + s, -0.95 - s); }
    function posePierPesca(A, m) { posePier(A, m); posePesca(A, m); }
    // segurando a bola na frente do peito (com as duas mãos): a bola acompanha o corpo
    function poseSegura(A, m) {
      for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.95; b.rotation.x = s * 0.32; usarCotovelo(b, 0, 0.75); }
      if (A.bola) { const fx = Math.cos(A.yaw), fz = -Math.sin(A.yaw); A.bola.position.set(A.x + fx * 0.36, (A.y || 0) + 1.0, A.z + fz * 0.36); }
    }
    // o celular na frente da boca (gravando a narração)
    function poseGrava(A, m) { m.bracoD.rotation.z = 1.15; m.bracoD.rotation.x = 0.3; usarCotovelo(m.bracoD, 0, 1.45); m.bracoE.rotation.z = 0.15; usarCotovelo(m.bracoE, 0, 0.3); }
    // a bola rolando de um ponto a outro (ms), com quem chuta fazendo o movimento antes
    async function rolar(B, x0, z0, x1, z1, ms, alto) {
      const t0 = performance.now();
      await new Promise((ok) => { const p = () => { const k = Math.min(1, (performance.now() - t0) / ms), x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; B.position.set(x, api.altura(x, z) + 0.11 + (alto ? Math.sin(k * Math.PI) * alto : 0), z); B.rotation.z -= 0.25; if (k < 1 && M.cena) requestAnimationFrame(p); else ok(); }; requestAnimationFrame(p); });
    }
    async function chutar(A) { A.chuteT = 0; for (let k = 0; k < 4; k++) { await esperar(70); A.chuteT += 0.07; } A.chuteT = -1; }
    // a câmera de lado de um par (os dois de perfil), do lado sem parede entre ela e eles
    function ladoDoPar(a, b, d, h, ty) {
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ux = b.x - a.x, uz = b.z - a.z, n = Math.hypot(ux, uz) || 1, px = -uz / n, pz = ux / n;
      const livre = (x, z) => { const L = S().col || []; for (let k = 0; k <= 6; k++) { const qx = mx + (x - mx) * k / 6, qz = mz + (z - mz) * k / 6; for (const c of L) if (qx > c.x0 - 0.2 && qx < c.x1 + 0.2 && qz > c.z0 - 0.2 && qz < c.z1 + 0.2) return false; } return true; };
      const sg = livre(mx + px * d, mz + pz * d) ? 1 : -1;
      return { px: mx + px * d * sg, py: h, pz: mz + pz * d * sg, tx: mx, ty, tz: mz };
    }
    // por cima do ombro de "de", mirando o rosto de "para" (sg: de que lado do ombro)
    // três quartos: a câmera fica de lado, entre os dois e um pouco para o lado de quem ESCUTA, mirando o rosto de quem fala
    //   (sg: de que lado do par). Os dois aparecem e nenhuma cabeça tapa a outra.
    function sobreOmbro(ouve, fala, sg, d, h) { const ux = fala.x - ouve.x, uz = fala.z - ouve.z, n = Math.hypot(ux, uz) || 1, px = -uz / n * (sg || 1), pz = ux / n * (sg || 1), k = d || 2.2; return { px: ouve.x - ux / n * 0.9 + px * k, py: h || 1.65, pz: ouve.z - uz / n * 0.9 + pz * k, tx: fala.x, ty: 1.3, tz: fala.z }; }
    // ---- a despedida (no lugar do encontro): abraço · beijo (60 corações ou namorando) · toca aqui
    async function despedida(A, c, u, mudo, fim, saida) {
      const s = S(), J = s.jog, j = JO(), ux = u.x, uz = u.z, px = -uz, pz = ux;
      A.x = c.x - ux * 0.5; A.z = c.z - uz * 0.5; J.x = c.x + ux * 0.5; J.z = c.z + uz * 0.5; chao(A); chao(J); J.rota = null;
      A.yaw = A.yawAlvo = yawPara(ux * 0.6 + px, uz * 0.6 + pz); J.yaw = J.yawAlvo = yawPara(-ux * 0.6 + px, -uz * 0.6 + pz);
      cam({ px: c.x + px * 4.2, py: 1.75, pz: c.z + pz * 4.2, tx: c.x, ty: 0.95, tz: c.z }); zona(c.x, c.z, 14);
      await preto(false, 700); await esperar(300);
      const podeBeijo = !!j.namorando || api.relPode('joao') && api.Amizade.valor('joao') >= (api.BEIJO_MIN || 60);
      const r = await escolher(T(TX.comoDespede), [T(TX.abracar), T(TX.beijar), T(TX.toca)]);
      const de = (d) => { A.x = c.x - ux * d / 2; A.z = c.z - uz * d / 2; J.x = c.x + ux * d / 2; J.z = c.z + uz * d / 2; A.yaw = A.yawAlvo = yawPara(ux, uz); J.yaw = J.yawAlvo = yawPara(-ux, -uz); };
      let beijou = false;
      if (r === 0) { de(api.ABRACO_D); A.gesto = J.gesto = 'abraco'; await esperar(3200); }
      else if (r === 1 && podeBeijo) { de(api.BEIJO_D || 0.66); A.gesto = J.gesto = 'beijo'; api.coracoes(c.x, 1.8, c.z); api.mariposa('beijo', 'joao'); await esperar(2500); beijou = true; api.relBeijo('joao'); }
      else if (r === 1) {
        await fala('joao', tt(X('Opa... calma, calma. O narrador aqui fica nervoso. Uma coisa de cada vez, tá?', 'Whoa... easy, easy. The commentator here gets nervous. One thing at a time, okay?', 'Epa... tranquila, tranquila. El narrador acá se pone nervioso. Una cosa a la vez, ¿sí?', 'Ehi... calma, calma. Il telecronista qui si agita. Una cosa alla volta, ok?', 'Oh là... doucement, doucement. Le commentateur ici devient nerveux. Une chose à la fois, d’accord ?'))); Dialogo.esconder();
        de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300);
      } else { de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300); A.gesto = J.gesto = 'ri'; await esperar(800); }
      A.gesto = J.gesto = null; A.x = c.x - ux * 0.5; A.z = c.z - uz * 0.5; J.x = c.x + ux * 0.5; J.z = c.z + uz * 0.5;
      A.yawAlvo = yawPara(ux + px * 0.45, uz + pz * 0.45); J.yawAlvo = yawPara(-ux + px * 0.45, -uz + pz * 0.45);   // de três quartos, um para o outro
      if (!mudo) {
        if (j.namorando) await fala('joao', tt(X('Até mais, meu amor. E fim de transmissão: o melhor domingo do campeonato.', 'See you, my love. And that’s the end of the broadcast: the best Sunday of the season.', 'Hasta luego, mi amor. Y fin de la transmisión: el mejor domingo del campeonato.', 'A dopo, amore mio. E fine della trasmissione: la domenica migliore del campionato.', 'À plus, mon amour. Et fin de l’émission : le meilleur dimanche de la saison.')));
        else if (beijou) await fala('joao', tt(X('...Eu fiquei sem narração. Isso nunca aconteceu. Nunca.', '...I’m out of commentary. That has never happened. Never.', '...Me quedé sin narración. Eso nunca pasó. Nunca.', '...Sono rimasto senza parole. Non è mai successo. Mai.', '...Je n’ai plus de commentaire. Ça ne m’était jamais arrivé. Jamais.')));
        else if (fim) await fala('joao', tt(fim));
        else await fala('joao', tt(X('Valeu pela manhã. Foi... foi o melhor jogo que eu já narrei.', 'Thanks for this morning. It was... the best game I’ve ever commentated.', 'Gracias por la mañana. Fue... el mejor partido que narré.', 'Grazie per la mattinata. È stata... la partita più bella che abbia mai raccontato.', 'Merci pour la matinée. C’était... le meilleur match que j’aie jamais commenté.')));
        Dialogo.esconder();
      }
      A.gesto = 'acena'; await esperar(1000); A.gesto = null;
      const vai = andar(A, saida || [[A.x - ux * 3.2 - px * 0.8, A.z - uz * 3.2 - pz * 0.8], [A.x - ux * 6 - px * 1.2, A.z - uz * 6 - pz * 1.2]], 1.4);   // para longe da câmera (do lado de lá)
      await esperar(1500); await preto(true, 600); await vai; some();
    }
    // ---- o encontro marcado (o lugar decide a cena)
    async function encontro(E) {
      if (M.cena) return; const j = JO();
      E.feito = true; j.encontros = (j.encontros | 0) + 1; api.gravar('chegada');
      const s = S(); if (s.missao && /João/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      try {
        if (E.lugar === 'feira') await encontroFeira();
        else if (E.lugar === 'pier') await encontroPier();
        else if (E.lugar === 'praca') await encontroPraca();
        else await encontroRole();
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } await preto(false, 200); }
      finally { soltarCena(M.A); some(); const J = S().jog; J.gesto = null; J.poseFn = null; zerarCabeca(J); J.sentado = false; J.chao = false; J.chuteT = -1; for (const k of ['pastelC', 'copoC', 'varaC', 'boiaC', 'linhaC']) { if (J[k]) soltar(J[k]); J[k] = null; } api.gravar(dd().ponto || 'chegada'); dd().hora = Math.max(dd().hora, 10.4); terminar(); await preto(false, 500); }
    }
    // o vendedor do pastel fala na cena (o Seu Tião da feira)
    function tiaoNaCena() { const s = S(), fe = s.feira, ev = fe && fe._P && fe._P.ev, V = ev && ev.vend ? ev.vend.find((v) => v.B && v.B.id === 'pastel') : null; if (V && V.A) { s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.tiao = { A: V.A, nome: 'Seu Tião', voz: 2 }; return V.A; } return null; }
    // 1º: a FEIRA (o pastel e o caldo de cana na barraca do Seu Tião)
    async function encontroFeira() {
      comecar(); const s = S(), J = s.jog, A = joaoDaCena('encontro');
      await preto(true, 500);
      const xA = 20.95, xJ = 22.05, zc = -25.45, Ti = tiaoNaCena(); if (Ti) M.fica = [Ti];
      A.x = xA; A.z = zc; J.x = xJ; J.z = zc; chao(A); chao(J);
      A.yaw = A.yawAlvo = Math.PI / 2 - 0.55; J.yaw = J.yawAlvo = Math.PI / 2 + 0.55;   // de frente para o balcão, virados um para o outro
      A.olhaY = 0.35; J.olhaY = -0.35; A.poseFn = poseOlha; J.poseFn = poseOlha;
      zona(21.5, -25, 9);
      const camBalcao = { px: 23.7, py: 1.8, pz: -22.6, tx: 21.3, ty: 1.15, tz: -26.4 };   // de trás e de lado: os dois no balcão e o Seu Tião lá dentro
      cam(camBalcao);
      await preto(false, 700); await esperar(300);
      await fala('joao', tt(X('Você veio! E antes das nove! Isso é o quê? Isso é amor ao pastel de queijo.', 'You came! And before nine! What is this? This is love for cheese pastel.', '¡Viniste! ¡Y antes de las nueve! ¿Qué es esto? Esto es amor por el pastel de queso.', 'Sei venuta! E prima delle nove! Cos’è questo? Questo è amore per il pastel al formaggio.', 'Tu es venue ! Et avant neuf heures ! C’est quoi, ça ? C’est l’amour du pastel au fromage.')));
      if (Ti) await fala('tiao', tt(X('Dois de queijo e dois caldos, João? Já sei, já sei. Pra moça é o mais caprichado.', 'Two cheese and two sugarcane juices, João? I know, I know. The young lady gets the best one.', '¿Dos de queso y dos jugos de caña, João? Ya sé, ya sé. Para la señorita, el mejor.', 'Due al formaggio e due succhi di canna, João? Lo so, lo so. Per la signorina il più abbondante.', 'Deux au fromage et deux jus de canne, João ? Je sais, je sais. Pour la demoiselle, le plus garni.')));
      A.pastel = naPonta(A, 'D', pastelMesh()); J.pastelC = naPonta(J, 'D', pastelMesh()); A.comendo = J.comendo = 1;
      await esperar(900); A.comendo = J.comendo = 0;
      const q = tt(X('E aí? Melhor pastel da região ou melhor pastel do mundo?', 'So? Best pastel in the region or best pastel in the world?', '¿Y? ¿Mejor pastel de la región o mejor pastel del mundo?', 'Allora? Il miglior pastel della zona o il miglior pastel del mondo?', 'Alors ? Meilleur pastel de la région ou meilleur pastel du monde ?'));
      await fala('joao', q);
      const r0 = await escolher(q, [tt(X('Do mundo. E a companhia ajuda.', 'The world. And the company helps.', 'Del mundo. Y la compañía ayuda.', 'Del mondo. E la compagnia aiuta.', 'Du monde. Et la compagnie aide.')), tt(X('Narra esse pastel pra mim.', 'Commentate this pastel for me.', 'Nárrame este pastel.', 'Fammi la telecronaca di questo pastel.', 'Commente-moi ce pastel.')), tt(X('Pastel de feira? Achei que ia ser num lugar melhor.', 'Market pastel? I thought it would be somewhere nicer.', '¿Pastel de feria? Pensé que iba a ser en un lugar mejor.', 'Pastel del mercato? Pensavo fosse in un posto migliore.', 'Du pastel de marché ? Je pensais que ce serait dans un endroit plus chic.'))]);
      if (r0 === 2) { await api.falaGrossa('joao', 'joao', tt('Pastel de feira? Achei que ia ser num lugar melhor.'), tt(X('...Ah. Desculpa. Eu trouxe você no lugar que eu mais gosto. Achei que ia gostar também.', '...Oh. Sorry. I brought you to my favorite place. I thought you’d like it too.', '...Ah. Perdón. Te traje a mi lugar favorito. Pensé que te iba a gustar también.', '...Ah. Scusa. Ti ho portata nel posto che preferisco. Pensavo ti piacesse.', '...Ah. Pardon. Je t’ai emmenée à mon endroit préféré. Je pensais que ça te plairait aussi.'))); }
      else if (r0 === 0) { await fala('jog', tt('Do mundo. E a companhia ajuda.')); A.gesto = 'ri'; await fala('joao', tt(X('A companhia... ajuda. Anotado. Vou guardar essa frase pra sempre.', 'The company... helps. Noted. I’ll keep that sentence forever.', 'La compañía... ayuda. Anotado. Voy a guardar esa frase para siempre.', 'La compagnia... aiuta. Segnato. Conserverò questa frase per sempre.', 'La compagnie... aide. Noté. Je garderai cette phrase pour toujours.'))); A.gesto = null; somarJo(3); }
      else { await fala('jog', tt('Narra esse pastel pra mim.')); await fala('joao', tt(X('"Atenção! Ela pega o pastel... morde a ponta... o queijo estica, estica... e NÃO ARREBENTA! QUE PASTEL! QUE MORDIDA!"', '“Attention! She picks up the pastel... bites the tip... the cheese stretches, stretches... and it DOESN’T BREAK! WHAT A PASTEL! WHAT A BITE!”', '“¡Atención! Ella agarra el pastel... muerde la punta... el queso se estira, se estira... ¡y NO SE CORTA! ¡QUÉ PASTEL! ¡QUÉ MORDIDA!”', '“Attenzione! Lei prende il pastel... morde la punta... il formaggio si allunga, si allunga... e NON SI SPEZZA! CHE PASTEL! CHE MORSO!”', '« Attention ! Elle prend le pastel... croque le bout... le fromage s’étire, s’étire... et ÇA NE CASSE PAS ! QUEL PASTEL ! QUELLE BOUCHÉE ! »'))); J.gesto = 'ri'; await esperar(900); J.gesto = null; somarJo(2); }
      // com o pastel na mão, no gramado aberto na frente da feira: virados um para o outro, a câmera de três quartos
      Dialogo.esconder(); await preto(true, 500); devolverOcultos();
      const gx = 17.2, gz = -21.4; A.x = gx - 0.55; A.z = gz; J.x = gx + 0.55; J.z = gz; chao(A); chao(J); zona(gx, gz, 9); M.fica = null;
      A.yaw = A.yawAlvo = 0; J.yaw = J.yawAlvo = Math.PI; A.olhaY = J.olhaY = 0; A.poseFn = J.poseFn = null;
      cam(sobreOmbro(J, A, -1)); await preto(false, 500);
      const q2 = tt(X('Posso falar uma coisa sem narrar? ...Eu tava nervoso desde ontem. Ensaiei até o que ia falar. Esqueci tudo quando você chegou.', 'Can I say something without commentating? ...I’ve been nervous since yesterday. I even rehearsed what to say. I forgot everything when you got here.', '¿Puedo decir algo sin narrar? ...Estaba nervioso desde ayer. Ensayé hasta lo que iba a decir. Me olvidé de todo cuando llegaste.', 'Posso dire una cosa senza fare la telecronaca? ...Ero nervoso da ieri. Avevo perfino provato cosa dire. Ho dimenticato tutto quando sei arrivata.', 'Je peux dire un truc sans commenter ? ...J’étais nerveux depuis hier. J’avais même répété ce que j’allais dire. J’ai tout oublié quand tu es arrivée.'));
      await fala('joao', q2);
      const r1 = await escolher(q2, [tt(X('Eu também tava nervosa.', 'I was nervous too.', 'Yo también estaba nerviosa.', 'Anch’io ero nervosa.', 'Moi aussi, j’étais nerveuse.')), tt(X('Você falou bem do mesmo jeito.', 'You spoke well anyway.', 'Hablaste bien igual.', 'Hai parlato bene lo stesso.', 'Tu as bien parlé quand même.'))]);
      cam(sobreOmbro(A, J, 1));
      if (r1 === 0) { await fala('jog', tt('Eu também tava nervosa.')); cam(sobreOmbro(J, A, -1)); A.gesto = 'timida'; await fala('joao', tt(X('Sério? Então tá empatado. Empate também vale, eu sempre disse.', 'Really? Then it’s a tie. A tie counts too, I always said that.', '¿En serio? Entonces estamos empatados. El empate también vale, siempre lo dije.', 'Davvero? Allora è un pareggio. Anche il pareggio vale, l’ho sempre detto.', 'C’est vrai ? Alors match nul. Un nul, ça compte aussi, je l’ai toujours dit.'))); A.gesto = null; somarJo(3); }
      else { await fala('jog', tt('Você falou bem do mesmo jeito.')); cam(sobreOmbro(J, A, -1)); await fala('joao', tt(X('Falei, né? Profissional. ...Mentira, eu tô suando.', 'I did, right? Professional. ...Kidding, I’m sweating.', 'Hablé bien, ¿no? Profesional. ...Mentira, estoy sudando.', 'Ho parlato bene, eh? Da professionista. ...Scherzo, sto sudando.', 'Bien parlé, hein ? Pro. ...Je rigole, je transpire.'))); somarJo(2); }
      Dialogo.esconder(); await preto(true, 700);
      soltar(A.pastel); A.pastel = null; soltar(J.pastelC); J.pastelC = null; A.poseFn = J.poseFn = null; zerarCabeca(A); zerarCabeca(J);
      await despedida(A, { x: 17.2, z: -21.4 }, { x: 1, z: 0 }, r0 === 2, X('Valeu por ter vindo. O pastel nunca foi tão bom. E não é por causa do pastel.', 'Thanks for coming. The pastel has never been this good. And it’s not because of the pastel.', 'Gracias por venir. El pastel nunca estuvo tan rico. Y no es por el pastel.', 'Grazie di essere venuta. Il pastel non è mai stato così buono. E non è per il pastel.', 'Merci d’être venue. Le pastel n’a jamais été aussi bon. Et ce n’est pas grâce au pastel.'));
    }
    // 2º: o PÍER (a pescaria de manhã, sentados na ponta com os pés para fora)
    async function encontroPier() {
      comecar(); const s = S(), J = s.jog, A = joaoDaCena('encontro'), P = api.PIER, xP = P.x0, zM = (P.z0 + P.z1) / 2, yD = 0.42;
      await preto(true, 500);
      const xs = xP + 0.25;
      sentarEm(A, xs, zM - 0.55, Math.PI, 0.47); sentarEm(J, xs, zM + 0.55, Math.PI, 0.47); A.fase = 0.4; J.fase = 2.1;
      zona(xP + 4, zM, 14);
      A.vara = naPonta(A, 'D', varaMesh()); J.varaC = naPonta(J, 'E', varaMesh()); usarCotovelo(A.m.bracoD, 0, 0.18); usarCotovelo(J.m.bracoE, 0, 0.18);   // o antebraço (com a vara) já aparece no 1º quadro   // cada um com a vara na mão de fora: as varas não se cruzam
      A.boia = prop(boiaMesh()); A.boia.position.set(xP - 2.2, 0.08, zM - 1.0); A.aguaY = 0.05;
      J.boiaC = prop(boiaMesh()); J.boiaC.position.set(xP - 2.2, 0.08, zM + 1.0);
      const poseJ = (Ab, m) => { posePier(Ab, m); m.bracoE.rotation.z = 0.38; m.bracoE.rotation.x = -0.12; usarCotovelo(m.bracoE, 0, 0.18); m.bracoD.rotation.z = 0.5; m.bracoD.rotation.x = 0.2; usarCotovelo(m.bracoD, 0, 0.9);
        if (J.varaC && J.boiaC) { J.varaC.updateWorldMatrix(true, false); const p = new THREE.Vector3(1.6, -0.011, 0); J.varaC.localToWorld(p); S().grupo.worldToLocal(p); if (J.linhaC) soltar(J.linhaC); J.linhaC = linha(p, new THREE.Vector3(J.boiaC.position.x, J.boiaC.position.y + 0.05, J.boiaC.position.z)); S().grupo.add(J.linhaC); } };
      A.poseFn = posePierPesca; J.poseFn = poseJ;
      cam({ px: xP + 3.0, py: 2.4, pz: zM + 2.0, tx: xP - 4.5, ty: 0.35, tz: zM - 0.7 });   // de costas, por cima e de lado: o lago na frente e as varas/boias à vista (bem atrás, elas ficavam escondidas pelos corpos)
      await preto(false, 800); await esperar(1600);
      cam({ px: xP - 3.4, py: 1.95, pz: zM + 0.15, tx: xP + 0.15, ty: 0.55, tz: zM });   // de frente (do lado da água)
      await esperar(300);
      await fala('joao', tt(X('"Domingo de sol no lago do Sapo Cururu... as boias paradas... a tensão é enorme, minha gente..."', '“A sunny Sunday at Sapo Cururu lake... the floats are still... the tension is enormous, folks...”', '“Domingo de sol en el lago del Sapo Cururu... las boyas quietas... la tensión es enorme, señoras y señores...”', '“Domenica di sole al lago del Sapo Cururu... i galleggianti fermi... la tensione è enorme, gente...”', '« Dimanche ensoleillé au lac du Sapo Cururu... les flotteurs immobiles... la tension est énorme, mesdames et messieurs... »')));
      const q = tt(X('Você pesca sempre ou é a primeira vez? Fala a verdade, que o peixe sabe quando é mentira.', 'Do you fish often or is it your first time? Tell the truth, the fish know when you’re lying.', '¿Pescas siempre o es la primera vez? Di la verdad, que el pez sabe cuando es mentira.', 'Peschi spesso o è la prima volta? Di’ la verità, il pesce sa quando menti.', 'Tu pêches souvent ou c’est la première fois ? Dis la vérité, le poisson sait quand on ment.'));
      await fala('joao', q);
      const r0 = await escolher(q, [tt(X('Primeira vez. Me ensina?', 'First time. Will you teach me?', 'Primera vez. ¿Me enseñas?', 'Prima volta. Mi insegni?', 'Première fois. Tu m’apprends ?')), tt(X('Eu pesco melhor que você, aposto.', 'I fish better than you, I bet.', 'Pesco mejor que tú, apuesto.', 'Pesco meglio di te, scommetto.', 'Je pêche mieux que toi, je parie.')), tt(X('Pescaria é coisa de velho. Que tédio.', 'Fishing is for old people. How boring.', 'Pescar es de viejos. Qué aburrido.', 'La pesca è roba da vecchi. Che noia.', 'La pêche, c’est pour les vieux. Quel ennui.'))]);
      if (r0 === 2) { await api.falaGrossa('joao', 'joao', tt('Pescaria é coisa de velho. Que tédio.'), tt(X('Ah... tá. Eu achei que ia ser legal. Desculpa ter te trazido.', 'Oh... okay. I thought it would be fun. Sorry I brought you.', 'Ah... bueno. Pensé que iba a ser lindo. Perdón por traerte.', 'Ah... va bene. Pensavo sarebbe stato bello. Scusa se ti ho portata qui.', 'Ah... d’accord. Je pensais que ce serait sympa. Désolé de t’avoir emmenée.'))); }
      else if (r0 === 0) { await fala('jog', tt('Primeira vez. Me ensina?')); await fala('joao', tt(X('Primeira lição: fica quietinha. Segunda lição: eu não sei ficar quieto. Então a gente aprende junto.', 'Lesson one: stay quiet. Lesson two: I don’t know how to stay quiet. So we’ll learn together.', 'Primera lección: quédate quietita. Segunda lección: yo no sé quedarme callado. Así que aprendemos juntos.', 'Prima lezione: stai zitta. Seconda lezione: io non so stare zitto. Quindi impariamo insieme.', 'Première leçon : reste tranquille. Deuxième leçon : moi, je ne sais pas rester tranquille. Alors on apprend ensemble.'))); somarJo(3); }
      else { await fala('jog', tt('Eu pesco melhor que você, aposto.')); await fala('joao', tt(X('Desafio aceito! Quem pegar o primeiro escolhe o pastel do próximo domingo.', 'Challenge accepted! Whoever catches the first one picks next Sunday’s pastel.', '¡Desafío aceptado! Quien pesque el primero elige el pastel del próximo domingo.', 'Sfida accettata! Chi prende il primo sceglie il pastel della prossima domenica.', 'Défi accepté ! Le premier qui attrape un poisson choisit le pastel de dimanche prochain.'))); somarJo(2); }
      Dialogo.esconder();
      // a fisgada: a boia dele afunda e um lambari sobe na linha
      if (r0 !== 2) {
        const peixe = (() => { const G = new api.Geo(); G.box(0.16, 0.05, 0.035, '#c9d2d8', 0, 0, 0); G.box(0.05, 0.06, 0.02, '#a9b2b8', -0.1, -0.005, 0); return prop(G.malha(api.MAT)); })();
        const b0 = A.boia.position.clone(); peixe.visible = false;
        cam({ px: xP - 1.0, py: 1.45, pz: zM - 3.4, tx: xP - 1.3, ty: 0.5, tz: zM - 0.6 });   // o plano da boia dele e da vara (do lado dele)
        await esperar(400);
        await animar(1100, (k) => { A.aguaY = 0.05 - 0.16 * Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k * 0.3); });
        await fala('joao', tt(X('PEIXE! É PEIXE! "Ele puxa... ele luta... e VEM! É LAMBARI, MINHA GENTE!"', 'FISH! IT’S A FISH! “He pulls... he fights... and HERE IT COMES! IT’S A LAMBARI, FOLKS!”', '¡PEZ! ¡ES UN PEZ! “Tira... lucha... ¡y VIENE! ¡ES UNA MOJARRA, SEÑORAS Y SEÑORES!”', 'PESCE! È UN PESCE! “Tira... lotta... e ARRIVA! È UN LAMBARI, GENTE!”', 'POISSON ! C’EST UN POISSON ! « Il tire... il se bat... et IL ARRIVE ! C’EST UN LAMBARI, MESDAMES ET MESSIEURS ! »')));
        peixe.visible = true;
        await animar(1200, (k) => { A.boia.position.set(b0.x + (xP - 0.9 - b0.x) * k, 0.08 + Math.sin(k * Math.PI * 0.5) * 1.0, b0.z + (zM - 0.9 - b0.z) * k); A.aguaY = A.boia.position.y; peixe.position.set(A.boia.position.x, A.boia.position.y - 0.12, A.boia.position.z); peixe.rotation.z = Math.sin(k * 30) * 0.5; });
        J.gesto = 'ri'; await esperar(800); J.gesto = null;
        await fala('joao', tt(X('...É do tamanho de um dedo. Vou soltar ele. Ele tem família. E a gente tem a história.', '...It’s the size of a finger. I’ll let it go. It has a family. And we have the story.', '...Es del tamaño de un dedo. Lo voy a soltar. Tiene familia. Y nosotros tenemos la historia.', '...È grande come un dito. Lo libero. Ha una famiglia. E noi abbiamo la storia.', '...Il fait la taille d’un doigt. Je vais le relâcher. Il a une famille. Et nous, on a l’histoire.')));
        await animar(700, (k) => { peixe.position.y -= 0.03; A.boia.position.set(xP - 0.9 - 1.3 * k, 0.08 + (1 - k) * 1.0, zM - 0.9 - 0.1 * k); A.aguaY = A.boia.position.y; });
        soltar(peixe); A.aguaY = 0.05;
        cam({ px: xP - 3.4, py: 1.95, pz: zM + 0.15, tx: xP + 0.15, ty: 0.55, tz: zM });
      }
      const q2 = tt(X('Sabe, na escola eu nunca tive coragem de sentar do seu lado no recreio. Agora olha a gente aqui.', 'You know, at school I never had the courage to sit next to you at recess. Now look at us here.', '¿Sabes? En la escuela nunca me animé a sentarme a tu lado en el recreo. Y mira dónde estamos ahora.', 'Sai, a scuola non ho mai avuto il coraggio di sedermi accanto a te all’intervallo. E guardaci adesso.', 'Tu sais, à l’école, je n’ai jamais eu le courage de m’asseoir à côté de toi à la récré. Et regarde-nous maintenant.'));
      await fala('joao', q2);
      const r1 = await escolher(q2, [tt(X('Ainda bem que agora você teve.', 'Good thing you have it now.', 'Menos mal que ahora te animaste.', 'Per fortuna adesso ce l’hai avuto.', 'Heureusement que tu l’as eu, maintenant.')), tt(X('(Encostar o ombro no dele)', '(Lean your shoulder against his)', '(Apoyar el hombro en el suyo)', '(Appoggiare la spalla alla sua)', '(Appuyer ton épaule contre la sienne)'))]);
      if (r1 === 0) { await fala('jog', tt('Ainda bem que agora você teve.')); await fala('joao', tt(X('Demorou uns dez anos, mas o importante é que eu cheguei. Que nem o meu pastel de carne: atrasado, mas chega.', 'It took about ten years, but what matters is I got here. Like my beef pastel: late, but it arrives.', 'Tardó unos diez años, pero lo importante es que llegué. Como mi pastel de carne: tarde, pero llega.', 'Ci sono voluti una decina d’anni, ma l’importante è che sono arrivato. Come il mio pastel di carne: in ritardo, ma arriva.', 'Il m’a fallu une dizaine d’années, mais l’important, c’est que je suis arrivé. Comme mon pastel à la viande : en retard, mais il arrive.'))); somarJo(3); }
      else { cam(ladoDoPar({ x: xs, z: zM - 0.55 }, { x: xs, z: zM + 0.55 }, 2.4, 1.25, 0.75)); await animar(900, (k) => { J.z = zM + 0.55 - 0.18 * k; }); A.gesto = 'timida'; await esperar(1300); await fala('joao', tt(X('...O peixe pode ir embora. Eu não saio daqui tão cedo.', '...The fish can go. I’m not leaving here anytime soon.', '...El pez se puede ir. Yo no me voy de acá en un buen rato.', '...Il pesce può andarsene. Io da qui non me ne vado presto.', '...Le poisson peut partir. Moi, je ne pars pas d’ici de sitôt.'))); A.gesto = null; somarJo(4); }
      Dialogo.esconder(); await preto(true, 700);
      for (const o of [A.vara, A.boia, A.linha, J.varaC, J.boiaC, J.linhaC]) soltar(o); A.vara = A.boia = A.linha = null; J.varaC = J.boiaC = J.linhaC = null;
      A.poseFn = J.poseFn = null; levantarAtor(A); J.sentado = false; J.chao = false;
      await despedida(A, { x: P.x1 - 3.0, z: zM }, { x: 0, z: 1 }, r0 === 2, X('Valeu pela pescaria. O lambari mandou lembranças.', 'Thanks for the fishing. The lambari says hi.', 'Gracias por la pesca. La mojarra te manda saludos.', 'Grazie per la pesca. Il lambari ti saluta.', 'Merci pour la pêche. Le lambari te passe le bonjour.'),
        [[P.x1 - 0.2, zM], [P.x1 + 2.6, zM + 2.0]]);   // em cima das tábuas (a câmera no píer, sem casa no meio); ele sai pela cabeceira
    }
    function animar(ms, fn) { return new Promise((ok) => { const t0 = performance.now(); const p = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k < 1 && M.cena) requestAnimationFrame(p); else { fn(1); ok(); } }; requestAnimationFrame(p); }); }
    // 3º: a PRAÇA (um banco, dois copos de caldo de cana e o João narrando a cidade)
    async function encontroPraca() {
      comecar(); const s = S(), J = s.jog, A = joaoDaCena('encontro'), B = bancoPraca(); if (!B) throw new Error('sem banco');
      await preto(true, 500);
      const [l0, l1] = B.lugares; zona(B.x, B.z, 12);
      api.sentarAtor(A, l0); api.sentarAtor(J, l1); A.assentoUsado = l0;
      A.copo = naPonta(A, 'D', copoMesh()); J.copoC = naPonta(J, 'D', copoMesh()); usarCotovelo(A.m.bracoD, 0, 0.9); usarCotovelo(J.m.bracoD, 0, 0.9);
      const fx = Math.cos(l0.yaw), fz = -Math.sin(l0.yaw);
      cam({ px: B.x + fx * 3.4, py: 1.5, pz: B.z + fz * 3.4, tx: B.x, ty: 0.85, tz: B.z });
      A.olhaY = 0.3; J.olhaY = -0.3; A.poseFn = poseOlha; J.poseFn = poseOlha;
      await preto(false, 700); await esperar(500);
      await fala('joao', tt(X('"Bom dia, cidade! Ao vivo da praça: o vento vem pela esquerda, o pombo domina o meio-campo e o seu Valdemar abre o lanche! Que manhã!"', '“Good morning, town! Live from the square: the wind comes down the left, the pigeon controls the midfield and Mr. Valdemar opens his snack bar! What a morning!”', '“¡Buenos días, ciudad! En vivo desde la plaza: el viento viene por la izquierda, la paloma domina el mediocampo y el señor Valdemar abre su puesto. ¡Qué mañana!”', '“Buongiorno, città! In diretta dalla piazza: il vento arriva da sinistra, il piccione domina il centrocampo e il signor Valdemar apre il chiosco! Che mattinata!”', '« Bonjour la ville ! En direct de la place : le vent arrive par la gauche, le pigeon domine le milieu de terrain et monsieur Valdemar ouvre son snack ! Quelle matinée ! »')));
      const q = tt(X('E agora, a entrevista com a convidada especial. Me diz: o que você quer ser quando crescer? Pode ser agora também.', 'And now, the interview with the special guest. Tell me: what do you want to be when you grow up? It can be now too.', 'Y ahora, la entrevista con la invitada especial. Dime: ¿qué quieres ser cuando seas grande? También puede ser ahora.', 'E ora, l’intervista all’ospite speciale. Dimmi: cosa vuoi fare da grande? Anche adesso va bene.', 'Et maintenant, l’interview de l’invitée spéciale. Dis-moi : qu’est-ce que tu veux faire quand tu seras grande ? Ça peut être maintenant aussi.'));
      await fala('joao', q);
      const r0 = await escolher(q, [tt(X('Jogadora de time grande.', 'A player for a big club.', 'Jugadora de un equipo grande.', 'Giocatrice di una grande squadra.', 'Joueuse dans un grand club.')), tt(X('Feliz. Tipo agora.', 'Happy. Like right now.', 'Feliz. Como ahora.', 'Felice. Come adesso.', 'Heureuse. Comme maintenant.')), tt(X('Longe dessa cidade pequena.', 'Far away from this little town.', 'Lejos de esta ciudad chiquita.', 'Lontano da questa cittadina.', 'Loin de cette petite ville.'))]);
      if (r0 === 0) { await fala('jog', tt('Jogadora de time grande.')); await fala('joao', tt(X('E eu vou narrar todos os seus gols. Já tenho o bordão: "É DELA! É DA CIDADEZINHA!"', 'And I’ll commentate all your goals. I already have the catchphrase: “IT’S HERS! IT’S OUR LITTLE TOWN’S!”', 'Y yo voy a narrar todos tus goles. Ya tengo la frase: “¡ES DE ELLA! ¡ES DE NUESTRO PUEBLITO!”', 'E io racconterò tutti i tuoi gol. Ho già il tormentone: “È SUO! È DELLA NOSTRA CITTADINA!”', 'Et je commenterai tous tes buts. J’ai déjà la formule : « C’EST ELLE ! C’EST NOTRE PETITE VILLE ! »'))); somarJo(2); }
      else if (r0 === 1) { await fala('jog', tt('Feliz. Tipo agora.')); A.gesto = 'timida'; await fala('joao', tt(X('...Fim da entrevista. O entrevistador ficou sem pergunta. Ele tá olhando pro chão e sorrindo que nem bobo.', '...End of interview. The interviewer ran out of questions. He’s looking at the ground and smiling like a fool.', '...Fin de la entrevista. El entrevistador se quedó sin preguntas. Está mirando al piso y sonriendo como un tonto.', '...Fine dell’intervista. L’intervistatore è rimasto senza domande. Guarda per terra e sorride come uno scemo.', '...Fin de l’interview. L’intervieweur n’a plus de questions. Il regarde par terre et sourit comme un idiot.'))); A.gesto = null; somarJo(4); }
      else { await fala('jog', tt('Longe dessa cidade pequena.')); await fala('joao', tt(X('Hm. Pode ir longe, mas volta pra contar, tá? Essa cidade pequena guarda um narrador que torce por você.', 'Hm. You can go far, but come back to tell the story, okay? This little town has a commentator who roots for you.', 'Mm. Puedes irte lejos, pero vuelve a contarlo, ¿sí? Este pueblito tiene un narrador que hincha por ti.', 'Mm. Puoi andare lontano, ma torna a raccontarlo, ok? Questa cittadina ha un telecronista che fa il tifo per te.', 'Hm. Tu peux partir loin, mais reviens raconter, d’accord ? Cette petite ville a un commentateur qui te soutient.'))); somarJo(1); }
      Dialogo.esconder(); await preto(true, 700);
      soltar(A.copo); A.copo = null; soltar(J.copoC); J.copoC = null; A.poseFn = J.poseFn = null; zerarCabeca(A); zerarCabeca(J);
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      levantarAtor(A, l0.x + fx * 0.9, l0.z + fz * 0.9); J.sentado = false;
      await despedida(A, { x: B.x + fx * 1.6, z: B.z + fz * 1.6 }, { x: fz, z: -fx }, false);
    }
    // do 4º em diante: um ROLÊ sem falas (o pastel na feira e o banco da praça)
    async function encontroRole() {
      comecar(); const s = S(), J = s.jog, A = joaoDaCena('encontro'), B = bancoPraca();
      await preto(true, 600);
      const zc = -25.45; A.x = 20.95; A.z = zc; J.x = 22.05; J.z = zc; chao(A); chao(J); zona(21.5, -25, 9);
      A.yaw = A.yawAlvo = Math.PI / 2 - 0.55; J.yaw = J.yawAlvo = Math.PI / 2 + 0.55;
      A.pastel = naPonta(A, 'D', pastelMesh()); J.pastelC = naPonta(J, 'D', pastelMesh()); A.comendo = J.comendo = 1;
      cam({ px: 23.7, py: 1.8, pz: -22.6, tx: 21.3, ty: 1.15, tz: -26.4 });
      await preto(false, 600); await esperar(2400); A.comendo = J.comendo = 0; A.gesto = J.gesto = 'ri'; await esperar(1200); A.gesto = J.gesto = null;
      await preto(true, 600); soltar(A.pastel); A.pastel = null; soltar(J.pastelC); J.pastelC = null; devolverOcultos();
      if (B) {
        const [l0, l1] = B.lugares; zona(B.x, B.z, 12); api.sentarAtor(A, l0); api.sentarAtor(J, l1); A.assentoUsado = l0;
        const fx = Math.cos(l0.yaw), fz = -Math.sin(l0.yaw); A.olhaY = 0.3; J.olhaY = -0.3; A.poseFn = poseOlha; J.poseFn = poseOlha;
        cam({ px: B.x + fx * 3.4, py: 1.5, pz: B.z + fz * 3.4, tx: B.x, ty: 0.85, tz: B.z });
        await preto(false, 600); await esperar(1600); A.gesto = 'ri'; J.gesto = 'ri'; await esperar(1300); A.gesto = J.gesto = null;
        await preto(true, 600); A.poseFn = J.poseFn = null; zerarCabeca(A); zerarCabeca(J);
        if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
        levantarAtor(A, l0.x + fx * 0.9, l0.z + fz * 0.9); J.sentado = false;
        await despedida(A, { x: B.x + fx * 1.6, z: B.z + fz * 1.6 }, { x: fz, z: -fx }, true);
      }
      somarJo(3);
    }

    // ---- A CENA DOS 30: A BOLA DA ESCOLA (na porta da casa dele, sábado às 17h) — amizade, para todo mundo
    async function cena30() {
      if (M.cena) return; const j = JO(); j.cena30 = 'feita'; api.gravar('chegada');
      const s = S(); if (s.missao && /João/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      comecar(); const J = s.jog, A = joaoDaCena('dia'), Pc = portaJoao();
      try {
        await preto(true, 600);
        const sg = Pc.s, fx = Pc.C.x, fz = Pc.C.z + sg * 1.7;               // a rua de terra na frente da casa
        sentarEm(A, Pc.degrau.x, Pc.degrau.z, yawPara(0, sg), 0.17, 0.12); A.chao = true;
        A.radio = prop(radioMesh()); A.radio.position.set(Pc.C.x + 0.38, 0.12, Pc.C.z + sg * 0.42); A.radio.rotation.y = -0.3;
        Dr().por(J, fx + 6.5, Pc.C.z + sg * 2.6, Math.PI);                 // (8.2.3) o jogador chega andando pela rua
        zona(fx, fz, 14);
        const camRua = { px: fx - 2.6, py: 1.65, pz: Pc.C.z + sg * 4.6, tx: fx + 0.35, ty: 0.8, tz: Pc.C.z + sg * 1.0 };   // da rua, do lado oposto ao do jogador: ninguém tapa o João no degrau
        cam({ px: fx - 3.6, py: 2.4, pz: Pc.C.z + sg * 6.4, tx: fx + 1.2, ty: 0.8, tz: Pc.C.z + sg * 1.2, para: camRua, ms: 3600 });
        const vemJ = Dr().andarAte(J, [[fx + 1.5, Pc.C.z + sg * 1.9]], 1.7); await preto(false, 700); await vemJ; J.yawAlvo = yawPara(Pc.degrau.x - J.x, Pc.degrau.z - J.z); Dr().atuar(A, 'viva', 900); await esperar(300);
        await fala('joao', tt(X('Chegou! Pontualíssimo! Espera aí que eu vou buscar. Não sai daí!|Chegou! Pontualíssima! Espera aí que eu vou buscar. Não sai daí!', 'You’re here! Right on time! Wait, I’ll go get it. Don’t move!', '¡Llegaste! ¡Puntualísimo! Espera que voy a buscarla. ¡No te muevas!|¡Llegaste! ¡Puntualísima! Espera que voy a buscarla. ¡No te muevas!', 'Sei arrivato! Puntualissimo! Aspetta che vado a prenderla. Non muoverti!|Sei arrivata! Puntualissima! Aspetta che vado a prenderla. Non muoverti!', 'Te voilà ! Pile à l’heure ! Attends, je vais la chercher. Ne bouge pas !')));
        Dialogo.esconder();
        soltar(A.radio); A.radio = null;
        await Dr().levantarChao(A); levantarAtor(A, Pc.degrau.x, Pc.degrau.z); A.tipo = 'cena';
        await andar(A, [[Pc.porta.x, Pc.porta.z], [Pc.dentro.x, Pc.dentro.z]], 1.6);
        api.sumirV(A); await esperar(1300);
        api.surgirV(A, Pc.dentro.x, Pc.dentro.z, yawPara(0, sg)); A.tipo = 'cena';
        A.bola = prop(bolaMesh(true)); A.poseFn = poseSegura;
        await andar(A, [[Pc.porta.x, Pc.porta.z], [fx - 0.55, fz]], 1.5);
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        Dr().detalhe({ x: A.x + Math.cos(A.yaw) * 0.36, y: 1.25, z: A.z - Math.sin(A.yaw) * 0.36 }, { x: (A.x + J.x) / 2 + 0.2, y: 1.5, z: A.z + sg * 2.0 }, { ny: 0.42 });   // a bola de perto
        await esperar(700);
        const q = tt(X('Reconhece? A bola da escola! Quadradinho azul, faixa laranja. Murcha, descascada... e linda.', 'Recognize it? The school ball! Little blue squares, orange stripe. Flat, peeling... and beautiful.', '¿La reconoces? ¡La pelota de la escuela! Cuadraditos azules, franja naranja. Desinflada, pelada... y hermosa.', 'La riconosci? Il pallone della scuola! Quadratini blu, striscia arancione. Sgonfio, scrostato... e bellissimo.', 'Tu le reconnais ? Le ballon de l’école ! Petits carrés bleus, bande orange. Dégonflé, écaillé... et magnifique.'));
        await fala('joao', q);
        const r = await escolher(q, [tt(X('A bola em que você me ensinou a jogar.', 'The ball you taught me to play with.', 'La pelota con la que me enseñaste a jugar.', 'Il pallone con cui mi hai insegnato a giocare.', 'Le ballon avec lequel tu m’as appris à jouer.')), tt(X('"MINHA BOLA!"', '“MY BALL!”', '“¡MI PELOTA!”', '“IL MIO PALLONE!”', '« MON BALLON ! »')), tt(X('Tá guardando lixo agora, João?', 'You’re keeping trash now, João?', '¿Ahora guardas basura, João?', 'Adesso tieni la spazzatura, João?', 'Tu gardes des déchets, maintenant, João ?'))]);
        if (r === 2) {
          await api.falaGrossa('joao', 'joao', tt('Tá guardando lixo agora, João?'), tt(X('...Pra você é lixo. Pra mim foi onde tudo começou. Mas tudo bem. Eu guardo sozinho.', '...To you it’s trash. To me it’s where everything started. But fine. I’ll keep it myself.', '...Para ti es basura. Para mí es donde empezó todo. Pero está bien. La guardo yo solo.', '...Per te è spazzatura. Per me è dove è cominciato tutto. Ma va bene. Lo tengo io.', '...Pour toi, c’est un déchet. Pour moi, c’est là que tout a commencé. Mais bon. Je le garde tout seul.')));
          j.cena30 = 'grossa'; Dialogo.esconder();
          A.yawAlvo = yawPara(Pc.porta.x - A.x, Pc.porta.z - A.z); await andar(A, [[Pc.porta.x, Pc.porta.z], [Pc.dentro.x, Pc.dentro.z]], 1.4); api.sumirV(A);
          await esperar(600);
        } else {
          if (r === 0) { await fala('jog', tt('A bola em que você me ensinou a jogar.')); await fala('joao', tt(X('Você disse "João, eu nunca joguei futebol". E eu disse "é fácil, eu te ensino". Olha onde a gente tá.', 'You said “João, I’ve never played football.” And I said “it’s easy, I’ll teach you.” Look where we are.', 'Dijiste “João, nunca jugué al fútbol”. Y yo dije “es fácil, te enseño”. Mira dónde estamos.', 'Hai detto “João, non ho mai giocato a calcio”. E io ho detto “è facile, ti insegno io”. Guarda dove siamo.', 'Tu as dit « João, je n’ai jamais joué au foot ». Et j’ai dit « c’est facile, je t’apprends ». Regarde où on en est.'))); somarJo(4); }
          else { await fala('jog', tt('"MINHA BOLA!"')); A.gesto = 'ri'; J.gesto = 'ri'; await fala('joao', tt(X('HAHAHAHA! Você chutou ela pra torcida e eu gritei tão alto que a diretora veio ver! Melhor dia da minha vida.', 'HAHAHAHA! You kicked it into the crowd and I screamed so loud the principal came to check! Best day of my life.', '¡JAJAJAJA! ¡La pateaste a la tribuna y grité tan fuerte que vino la directora! El mejor día de mi vida.', 'AHAHAHAH! L’hai calciato tra il pubblico e ho urlato così forte che è arrivata la preside! Il giorno più bello della mia vita.', 'HAHAHAHA ! Tu l’as envoyé dans le public et j’ai crié si fort que la directrice est venue voir ! Le plus beau jour de ma vie.'))); A.gesto = J.gesto = null; somarJo(4); }
          await fala('joao', tt(X('Eu quero que você assine ela. Um dia, quando você for famoso, eu vendo e compro aquela chuteira da vitrine. Brincadeira. Eu nunca vendo.|Eu quero que você assine ela. Um dia, quando você for famosa, eu vendo e compro aquela chuteira da vitrine. Brincadeira. Eu nunca vendo.', 'I want you to sign it. Someday, when you’re famous, I’ll sell it and buy that boot in the window. Kidding. I’d never sell it.', 'Quiero que la firmes. Algún día, cuando seas famoso, la vendo y me compro esos botines de la vidriera. Es broma. Nunca la vendo.|Quiero que la firmes. Algún día, cuando seas famosa, la vendo y me compro esos botines de la vidriera. Es broma. Nunca la vendo.', 'Voglio che tu lo firmi. Un giorno, quando sarai famoso, lo vendo e mi compro quella scarpa della vetrina. Scherzo. Non lo venderei mai.|Voglio che tu lo firmi. Un giorno, quando sarai famosa, lo vendo e mi compro quella scarpa della vetrina. Scherzo. Non lo venderei mai.', 'Je veux que tu le signes. Un jour, quand tu seras célèbre, je le vendrai et je m’achèterai ce crampon de la vitrine. Je rigole. Je ne le vendrai jamais.')));
          Dialogo.esconder();
          // (8.2.3) a assinatura: o João segura a bola e o jogador escreve nela com a caneta
          Dr().plano('dois', A, J, { linhas: 1 }); await Dr().chegarPerto(A, J, 1.02, 1.0); { const cn = new THREE.Group(), Gn = new api.Geo(); Gn.box(0.024, 0.17, 0.024, '#1c1c1f', 0, -0.1, 0); Gn.box(0.016, 0.03, 0.016, '#c8352b', 0, -0.13, 0); cn.add(Gn.malha(api.MAT)); Dr().naMao(J, 'D', cn, { rz: 0.7 }); let kA = 0; J.poseFn = (Q, m) => { m.bracoD.rotation.z = 1.02 + Math.sin(kA * 40) * 0.05; m.bracoD.rotation.x = 0.2 + Math.sin(kA * 31) * 0.07; usarCotovelo(m.bracoD, 0, 0.42); usarCabeca(m, -0.24); };
            const bx = (A.x * 0.62 + J.x * 0.38), px = bx; Dr().detalhe({ x: px, y: 1.2, z: A.z }, { x: px + 0.2, y: 1.7, z: A.z + sg * 1.85 }); await Dr().tween(1900, (k) => { kA = k; }, true); soltar(cn); J.poseFn = null; const as = new api.Geo(); as.box(0.1, 0.012, 0.012, '#1c1c1f', 0, 0.06, 0.095); as.box(0.05, 0.012, 0.012, '#1c1c1f', 0.02, 0.03, 0.104); A.bola.add(as.malha(api.MAT)); }
          // um bate-bola na rua de terra, como na quadra da escola
          A.poseFn = null; const B = A.bola; A.bola = null; for (const b of [A.m.bracoE, A.m.bracoD]) { b.rotation.x = 0; b.rotation.z = 0; usarCotovelo(b, 0, 0); }
          { const y0 = B.position.y, bx = B.position.x, bz = B.position.z; await Dr().tween(320, (k) => { B.position.set(bx + (fx - bx) * k, y0 + (0.12 - y0) * k * k, bz + (fz - bz) * k); }); }   // solta a bola no chão e os dois abrem
          cam({ px: fx, py: 1.6, pz: fz + sg * 4.4, tx: fx, ty: 0.7, tz: fz, linhas: 1 }); await Promise.all([Dr().andarAte(A, [[fx - 1.6, fz]], 1.9), Dr().andarAte(J, [[fx + 1.6, fz]], 1.9)]); A.yaw = A.yawAlvo = 0; J.yaw = J.yawAlvo = Math.PI; await rolar(B, fx, fz, A.x + 0.35, fz, 500);
          for (let i = 0; i < 4; i++) { const de = i % 2 ? J : A, para = i % 2 ? A : J; await chutar(de); await rolar(B, de.x + (i % 2 ? -0.35 : 0.35), fz, para.x + (i % 2 ? 0.35 : -0.35), fz, 950); }
          await fala('joao', tt(X('Ainda rola! Murcha, mas rola. Que nem a gente: a gente cresce, mas continua rolando.', 'It still rolls! Flat, but it rolls. Like us: we grow up, but we keep rolling.', '¡Todavía rueda! Desinflada, pero rueda. Como nosotros: crecemos, pero seguimos rodando.', 'Rotola ancora! Sgonfio, ma rotola. Come noi: cresciamo, ma continuiamo a rotolare.', 'Il roule encore ! Dégonflé, mais il roule. Comme nous : on grandit, mais on continue de rouler.')));
          Dialogo.esconder();
          await Dr().chegarPerto(A, J, 0.92, 1.6); Dr().plano('dois', A, J, { linhas: 1 });
          A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300); A.gesto = J.gesto = 'ri'; await esperar(900); A.gesto = J.gesto = null;
          { const bx = B.position.x, by = B.position.y, bz = B.position.z; const pega = () => [A.x + Math.cos(A.yaw) * 0.36, 1.0, A.z - Math.sin(A.yaw) * 0.36]; await Dr().tween(380, (k) => { const q = pega(); B.position.set(bx + (q[0] - bx) * k, by + (q[1] - by) * k + Math.sin(k * Math.PI) * 0.25, bz + (q[2] - bz) * k); }); } A.bola = B; A.poseFn = poseSegura; cam(camRua); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); A.gesto = 'acena'; await esperar(1200); A.gesto = null;   // pega a bola, acena e entra em casa (a câmera da rua: ninguém na frente da porta)
          const vai = andar(A, [[Pc.porta.x, Pc.porta.z], [Pc.dentro.x, Pc.dentro.z]], 1.4); await esperar(1300); await preto(true, 700); await vai; api.sumirV(A);
          j.cena30 = 'amizade'; somarJo(4);
        }
        Dialogo.esconder(); await preto(true, 700);
      } finally { soltarCena(A); some(); J.gesto = null; J.chuteT = -1; dd().hora = Math.max(dd().hora, 17.9); api.gravar(dd().ponto || 'chegada'); terminar(); await preto(false, 500); }
    }
    // ---- (8.0.59, pedido do Herick) MODO CARREIRA: O REENCONTRO. Depois do jogo-treino do Peladão, o João aparece na porta da várzea: os dois
    //   estudaram juntos ("lembra de mim? da escola!") e ele já colocou o nome do jogador no time dele no torneio do sintético (o carreira.js
    //   inscreve antes). o = { x, z: onde o jogador está (de frente para a rua), txt: o primeiro jogo (torneios.js) }.
    async function conviteCarreira(o) {
      if (M.cena) return false;
      comecar(); const s = S(), J = s.jog, A = joaoDaCena('dia');
      try {
        await preto(true, 300);
        J.x = o.x; J.z = o.z; chao(J); J.yaw = J.yawAlvo = yawPara(1, 0);
        A.x = o.x + 5.6; A.z = o.z + 2.0; chao(A); A.yaw = A.yawAlvo = yawPara(o.x - A.x, o.z - A.z); A.tipo = 'cena';   // (8.14.1, defeito do Herick: "o João conversa por dentro do banco") ele vem pela calçada, na frente da arquibancada (que vai até o.z + 1)
        zona(o.x + 3, o.z, 12);
        cam({ px: o.x + 1.9, py: 2.3, pz: o.z + 7.6, tx: o.x + 2.7, ty: 0.35, tz: o.z + 0.9 });
        await preto(false, 600);
        await fala('joao', tt(X('{0}?! Ei, {0}!', '{0}?! Hey, {0}!', '¿{0}?! ¡Ey, {0}!', '{0}?! Ehi, {0}!', '{0} ?! Hé, {0} !')));
        Dialogo.esconder(); await andar(A, [[o.x + 3.0, o.z + 1.75], [o.x + 1.15, o.z + 0.1]], 2.8);
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        cam(ladoDoPar(A, J, 4.4, 2.0, 0.7));   // de lado e um pouco de cima: os dois inteiros acima da caixa de fala
        const q = tt(X('Lembra de mim? João Pinha, da escola! A gente estudou junto, sentava perto! Faz um tempão!', 'Remember me? João Pinha, from school! We studied together, sat close by! It’s been ages!', '¿Te acuerdas de mí? ¡João Pinha, de la escuela! ¡Estudiamos juntos, nos sentábamos cerca! ¡Hace un montón!', 'Ti ricordi di me? João Pinha, della scuola! Abbiamo studiato insieme, ci sedevamo vicini! È passata una vita!', 'Tu te souviens de moi ? João Pinha, de l’école ! On était dans la même classe, assis pas loin ! Ça fait une éternité !'));
        await fala('joao', q);
        const r = await escolher(q, [tt(X('João! Claro que lembro!', 'João! Of course I remember!', '¡João! ¡Claro que me acuerdo!', 'João! Certo che mi ricordo!', 'João ! Bien sûr que je me souviens !')),
          tt(X('Nossa... faz tempo mesmo, hein?', 'Wow... it really has been a while, huh?', 'Vaya... sí que hace tiempo, ¿eh?', 'Wow... è proprio passato tanto tempo, eh?', 'Waouh... ça fait vraiment longtemps, hein ?')),
          tt(X('Lembro. Você não calava a boca.', 'I remember. You never shut up.', 'Me acuerdo. No te callabas nunca.', 'Mi ricordo. Non stavi mai zitto.', 'Je me souviens. Tu ne te taisais jamais.'))]);
        if (r === 2) await api.falaGrossa('joao', 'joao', tt('Lembro. Você não calava a boca.'), tt(X('E continuo não calando! Mas tá, essa eu mereci.', 'And I still don’t! But okay, I deserved that one.', '¡Y sigo sin callarme! Pero bueno, esa me la merecía.', 'E continuo a non stare zitto! Ma va bene, questa me la sono meritata.', 'Et je ne me tais toujours pas ! Mais bon, celle-là, je l’ai méritée.')));
        else {
          await fala('jog', r ? tt('Nossa... faz tempo mesmo, hein?') : tt('João! Claro que lembro!'));
          await fala('joao', r ? tt(X('Tempão! Mas jogador eu reconheço de longe. Te vi pela grade: que treino, hein!', 'Ages! But I can spot a player from afar. I saw you through the fence: what a session!', '¡Un montón! Pero a un jugador lo reconozco de lejos. Te vi por la reja: ¡qué entrenamiento!', 'Una vita! Ma un giocatore lo riconosco da lontano. Ti ho visto dalla rete: che allenamento!', 'Une éternité ! Mais un joueur, je le reconnais de loin. Je t’ai vu à travers le grillage : quel entraînement !'))
            : tt(X('Eu sabia! Te vi pela grade e pensei: só pode ser você. Narrei o treino inteiro daqui de fora, ninguém pediu, mas narrei.', 'I knew it! I saw you through the fence and thought: it has to be you. I commentated the whole session from out here, nobody asked, but I did.', '¡Lo sabía! Te vi por la reja y pensé: tiene que ser tú. Narré todo el entrenamiento desde aquí afuera, nadie me lo pidió, pero lo narré.', 'Lo sapevo! Ti ho visto dalla rete e ho pensato: sei tu per forza. Ho fatto la telecronaca di tutto l’allenamento da qui fuori, nessuno me l’ha chiesto, ma l’ho fatta.', 'Je le savais ! Je t’ai vu à travers le grillage et je me suis dit : c’est forcément toi. J’ai commenté tout l’entraînement d’ici, personne ne m’a rien demandé, mais je l’ai fait.')));
          somarJo(r ? 2 : 4);
        }
        await fala('joao', tt(X('Escuta: vai ter um torneio no sintético Doutor Bryan. Dez times, três jogos por semana. E eu já coloquei o seu nome no meu time.', 'Listen: there’s going to be a tournament at the Doutor Bryan turf pitch. Ten teams, three games a week. And I already put your name on my team.', 'Escucha: va a haber un torneo en el sintético Doutor Bryan. Diez equipos, tres partidos por semana. Y ya puse tu nombre en mi equipo.', 'Senti: ci sarà un torneo al sintetico Doutor Bryan. Dieci squadre, tre partite a settimana. E ho già messo il tuo nome nella mia squadra.', 'Écoute : il va y avoir un tournoi au synthétique Doutor Bryan. Dix équipes, trois matchs par semaine. Et j’ai déjà mis ton nom dans mon équipe.')));
        if (o.txt) await fala('joao', o.txt);
        const q2 = tt(X('Aparece lá, hein! O resto eu narro.', 'Show up, okay! I’ll commentate the rest.', '¡Aparece, eh! Lo demás lo narro yo.', 'Fatti vedere, eh! Il resto lo racconto io.', 'Viens, hein ! Le reste, je le commente.'));
        await fala('joao', q2);
        const r2 = await escolher(q2, [tt(X('Tô dentro!|Tô dentro!', 'I’m in!|I’m in!', '¡Me apunto!|¡Me apunto!', 'Ci sto!|Ci sto!', 'Je suis partant !|Je suis partante !')), tt(X('Você me inscreveu sem perguntar?|Você me inscreveu sem perguntar?', 'You signed me up without asking?|You signed me up without asking?', '¿Me inscribiste sin preguntar?|¿Me inscribiste sin preguntar?', 'Mi hai iscritto senza chiedere?|Mi hai iscritta senza chiedere?', 'Tu m’as inscrit sans demander ?|Tu m’as inscrite sans demander ?'))]);
        if (r2 === 1) { await fala('jog', tt('Você me inscreveu sem perguntar?|Você me inscreveu sem perguntar?')); A.gesto = 'ri'; await fala('joao', tt(X('Perguntei agora, ué. E você disse sim. Pelo menos foi o que eu ouvi.', 'I’m asking now. And you said yes. At least that’s what I heard.', 'Te pregunto ahora, pues. Y dijiste que sí. Por lo menos eso escuché.', 'Te lo chiedo adesso, no? E hai detto sì. Almeno è quello che ho sentito.', 'Je te le demande maintenant. Et tu as dit oui. En tout cas, c’est ce que j’ai entendu.'))); A.gesto = null; }
        else { await fala('jog', tt('Tô dentro!|Tô dentro!')); await fala('joao', tt(X('É ISSO! A torcida vai à loucura! Até lá!', 'THAT’S IT! The crowd goes wild! See you there!', '¡ESO! ¡La hinchada enloquece! ¡Nos vemos!', 'È COSÌ! Il pubblico impazzisce! Ci vediamo!', 'C’EST ÇA ! Le public est en délire ! À plus !'))); }
        Dialogo.esconder();
        A.gesto = 'acena'; await esperar(900); A.gesto = null;
        const vai = andar(A, [[o.x + 3.0, o.z + 1.75], [o.x + 9, o.z + 2.0]], 1.9); await esperar(1500); await preto(true, 700); await vai;
        JO().carreiraOi = true; api.gravar(dd().ponto || 'chegada');
      } finally { soltarCena(A); some(); terminar(); }
      return true;
    }
    // ---- A CENA DOS 60: O TESTE DE NARRADOR (na várzea, sábado às 10h) — o jogador joga, o João narra e grava
    async function cena60() {
      if (M.cena) return; const j = JO(); j.cena60 = 'feita'; api.gravar('chegada');
      const s = S(); if (s.missao && /João/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      comecar(); const J = s.jog, A = joaoDaCena('bola'), arq = lugarArq(), L = VL(), cz = (L.z0 + L.z1) / 2;
      try {
        await preto(true, 600);
        sentarEm(A, arq.x, arq.z, arq.yaw, arq.h); A.cel = naPonta(A, 'D', celMesh()); A.poseFn = poseGrava;
        J.x = arq.x + 1.3; J.z = L.z1 - 1.6; chao(J); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        const B = prop(bolaMesh(false)); B.position.set(J.x - 0.45, api.altura(J.x - 0.45, J.z) + 0.11, J.z - 0.2);
        zona((L.x0 + L.x1) / 2, cz, 40);
        cam({ px: arq.x + 1.9, py: 1.6, pz: arq.z + 1.9, tx: arq.x - 0.1, ty: 0.95, tz: arq.z - 0.3 });   // ele sentado na arquibancada, o celular na boca (por trás, de lado: sem a cerca na frente)
        await preto(false, 700); await esperar(900);
        cam({ px: arq.x + 3.8, py: 1.9, pz: L.z1 - 4.6, tx: arq.x + 0.4, ty: 0.8, tz: arq.z - 0.2 });
        await esperar(300);
        await fala('joao', tt(X('Tá gravando. Três minutos de narração, eles disseram. Você faz uma jogada daquelas e eu narro. Só uma. Sem pressão. MUITA pressão.', 'It’s recording. Three minutes of commentary, they said. You make one of your plays and I commentate. Just one. No pressure. A LOT of pressure.', 'Está grabando. Tres minutos de narración, dijeron. Tú haces una de esas jugadas y yo narro. Solo una. Sin presión. MUCHA presión.', 'Sta registrando. Tre minuti di telecronaca, hanno detto. Tu fai una delle tue giocate e io racconto. Solo una. Nessuna pressione. TANTISSIMA pressione.', 'Ça enregistre. Trois minutes de commentaire, ils ont dit. Tu fais une de tes actions et je commente. Juste une. Pas de pression. ÉNORMÉMENT de pression.')));
        Dialogo.esconder();
        // a jogada: conduz da linha de fundo até a área, passa por dois marcadores e chuta no ângulo; o goleiro voa e não alcança
        const P = spotChute(), x0 = J.x - 0.45, z0 = J.z;
        const conduz = (k0) => { const fx = Math.cos(J.yaw), fz = -Math.sin(J.yaw); B.position.set(J.x + fx * 0.42, api.altura(J.x, J.z) + 0.11, J.z + fz * 0.42); B.rotation.z -= 0.2; void k0; };
        cam({ px: P.x + 13.5, py: 3.2, pz: (z0 + P.z) / 2 + 3.5, tx: (x0 + P.x) / 2, ty: 0.5, tz: (z0 + P.z) / 2 });   // de dentro do campo (sem a cerca no meio), aberta: a corrida inteira cabe
        J.yaw = J.yawAlvo = yawPara(P.x - x0, P.z - z0);
        const ln = Math.hypot(P.x - x0, P.z - z0) || 1, ux = (P.x - x0) / ln, uz = (P.z - z0) / ln, meio = (k, l) => [x0 + (P.x - x0) * k - uz * l, z0 + (P.z - z0) * k + ux * l], marca = [[0.36, 0.1, 6101, ['#f2c230', '#1c1c1f', '#f2c230', '#f2c230']], [0.68, -0.1, 6102, ['#f2c230', '#1c1c1f', '#f2c230', '#f2c230']]].map(([k, l, sd, cor]) => { const q = meio(k, l); return Dr().gente(sd, false, q[0], q[1], yawPara(-ux, -uz), 0, cor); });
        const Go = Dr().gente(6103, false, P.gx + 0.55, P.gz - 0.2, 0, 0, ['#3fb7b0', '#2a3f66', '#f2f2ee', '#f2f2ee']); const base = (Q, m) => { usarJoelhos(m, -0.45, -0.45); m.bracoE.rotation.x = 0.7; m.bracoD.rotation.x = -0.7; m.bracoE.rotation.z = m.bracoD.rotation.z = 0.4; }; Go.poseFn = base; for (const V of marca) V.poseFn = base; M.fica = marca.concat([Go]);
        let corrida = true; const loop = () => { if (!corrida || !M.cena) return; conduz(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
        await fala('joao', tt(X('"Começa a jogada pela direita... domina, levanta a cabeça... passa por um, passa por dois..."', '“The play starts down the right... controls it, looks up... beats one, beats two...”', '“Arranca la jugada por la derecha... controla, levanta la cabeza... pasa a uno, pasa a dos...”', '“L’azione parte dalla destra... controlla, alza la testa... ne salta uno, ne salta due...”', '« L’action démarre sur la droite... contrôle, lève la tête... en passe un, en passe deux... »')));
        Dialogo.esconder();
        Dr().camera((dt, t) => { const ax = J.x - ux * 0.5, az = J.z - uz * 0.5; void t; return { px: ax + 4.6, py: 1.9, pz: az + 2.8, tx: J.x + ux * 0.9, ty: 0.85, tz: J.z + uz * 0.9 }; }, 0);
        // cada drible: ele corta para um lado, o marcador dá o bote no vazio
        for (let i = 0; i < 2; i++) { const [k, l] = marca[i] && [[0.36, 0.1], [0.68, -0.1]][i], lado = i ? 1 : -1, a = meio(k - 0.09, 0), b = meio(k, lado * 0.95), c = meio(k + 0.09, 0); void l; await andar(J, [a], 3.4); const V = marca[i]; V.poseFn = (Q, m) => { m.pernaD.rotation.z = 0.9; m.pernaE.rotation.z = -0.5; m.corpo.rotation.z = -0.25; m.bracoE.rotation.x = 0.9; m.bracoD.rotation.x = -0.9; }; const q = meio(k, -lado * 0.55); andar(V, [q], 2.6).then(() => { V.poseFn = null; V.yawAlvo = yawPara(P.x - V.x, P.z - V.z); Dr().atuar(V, 'cintura'); }); await andar(J, [b, c], 3.4); }
        await andar(J, [[P.x + 0.5, P.z + 0.4]], 3.2);
        corrida = false; J.yaw = J.yawAlvo = Math.PI; await chutar(J);
        cam({ px: P.gx + 6, py: 1.6, pz: P.gz + 4.2, tx: P.gx, ty: 0.9, tz: P.gz });
        { const bx = J.x - 0.4, bz = J.z, gx = P.gx - 0.1, gz = P.gz - 1.4, gz0 = Go.z, y0 = Go.y; Go.poseFn = (Q, m) => { m.raiz.rotation.x = Q._voo * 1.25; m.bracoE.rotation.z = m.bracoD.rotation.z = 0.4 + 2.3 * Q._voo; usarJoelhos(m, -0.3, -0.7); }; Go._voo = 0;
          await Dr().tween(640, (k) => { B.position.set(bx + (gx - bx) * k, 0.11 + 1.75 * Math.sin(k * Math.PI * 0.5), bz + (gz - bz) * k); B.rotation.z -= 0.4; const v = Math.max(0, (k - 0.3) / 0.7); Go._voo = v; Go.z = gz0 - 1.0 * v; Go.y = y0 + Math.sin(v * Math.PI * 0.8) * 0.55; }, true); Go.y = y0; B.position.set(gx - 0.5, 0.11, gz + 0.1); await Dr().tween(300, (k) => { Go._voo = 1; Go.y = y0 + 0.12 * (1 - k); }); }
        J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); Dr().atuar(J, 'viva', 6000);
        // o João de pé na arquibancada, gritando no celular com o braço para cima
        A.sentado = false; A.y = 0; A.x = arq.x; A.z = arq.z + 0.1; A.y = arq.h; A.poseFn = (Q, m) => { poseGrava(Q, m); m.bracoE.rotation.z = 2.7 + Math.sin((Q.t || 0) * 12) * 0.15; m.bracoE.rotation.x = -0.2; usarCabeca(m, 0.14); m.raiz.position.y += Math.abs(Math.sin((Q.t || 0) * 9)) * 0.1; };
        cam({ px: arq.x + 2.9, py: 1.7, pz: arq.z - 0.72, tx: arq.x, ty: 1.45, tz: arq.z, para: { px: arq.x + 2.2, py: 1.75, pz: arq.z - 0.72, tx: arq.x, ty: 1.5, tz: arq.z }, ms: 4000 });   // do corredor entre a cerca e a arquibancada
        await fala('joao', tt(X('"...BATEU! NO ÂNGULO! GOOOOOOOOOOOL! É DA CIDADEZINHA! É DO SAPO CURURU! SOLTA O GRITO, MINHA GENTE!"', '“...SHOOTS! TOP CORNER! GOOOOOOOOOOOAL! IT’S OUR LITTLE TOWN’S! IT’S SAPO CURURU’S! LET IT OUT, FOLKS!”', '“...¡LE PEGÓ! ¡AL ÁNGULO! ¡GOOOOOOOOOOOL! ¡ES DE NUESTRO PUEBLITO! ¡ES DEL SAPO CURURU! ¡GRITEN, SEÑORAS Y SEÑORES!”', '“...TIRA! ALL’INCROCIO! GOOOOOOOOOOOL! È DELLA NOSTRA CITTADINA! È DEL SAPO CURURU! URLATE, GENTE!”', '« ...IL FRAPPE ! LUCARNE ! BUUUUUUUUUUUT ! C’EST NOTRE PETITE VILLE ! C’EST LE SAPO CURURU ! LÂCHEZ-VOUS, MESDAMES ET MESSIEURS ! »')));
        Dialogo.esconder(); await preto(true, 600);
        // no banco de reservas (dentro do campo, de frente para ele): os dois sentados, ouvindo a gravação
        soltar(B); soltar(A.cel); A.cel = null;
        const Bq = VZ().bancos[0], bz = Bq.z + 0.05;
        sentarEm(A, Bq.x - 0.55, bz, -Math.PI / 2, 0.47); A.poseFn = poseOlha; A.olhaY = -0.3;
        sentarEm(J, Bq.x + 0.55, bz, -Math.PI / 2, 0.47); J.poseFn = poseOlha; J.olhaY = 0.3;
        const camArq = { px: Bq.x + 0.2, py: 1.35, pz: bz + 2.7, tx: Bq.x, ty: 0.95, tz: bz };   // de frente, do lado do campo (a cerca fica atrás deles)
        cam(camArq);
        await preto(false, 600); await esperar(300);
        await fala('joao', tt(X('Mandei. Foi. Agora é esperar. ...E se no teste ao vivo eu travar? E se a voz sumir? E se eu narrar o gol do time errado?', 'Sent. It’s gone. Now we wait. ...What if I freeze on the live test? What if my voice goes? What if I call a goal for the wrong team?', 'Mandado. Se fue. Ahora a esperar. ...¿Y si en la prueba en vivo me trabo? ¿Y si se me va la voz? ¿Y si narro el gol del equipo equivocado?', 'Inviato. Andato. Ora si aspetta. ...E se al provino dal vivo mi blocco? E se mi sparisce la voce? E se do il gol alla squadra sbagliata?', 'Envoyé. C’est parti. Maintenant, on attend. ...Et si je bloque au test en direct ? Et si ma voix disparaît ? Et si j’annonce le but de la mauvaise équipe ?')));
        const q = tt(X('Fala alguma coisa, que o meu coração tá narrando sozinho aqui.', 'Say something, my heart is commentating all by itself here.', 'Di algo, que mi corazón está narrando solo acá.', 'Di’ qualcosa, che il mio cuore sta facendo la telecronaca da solo.', 'Dis quelque chose, mon cœur commente tout seul, là.'));
        await fala('joao', q);
        const ops = [tt(X('Você nasceu pra isso, João. Eu acredito em você.', 'You were born for this, João. I believe in you.', 'Naciste para esto, João. Creo en ti.', 'Sei nato per questo, João. Credo in te.', 'Tu es né pour ça, João. Je crois en toi.')),
          fem() ? tt(X('Eu vou estar na primeira fila. Torcendo só por você.', 'I’ll be in the front row. Rooting just for you.', 'Voy a estar en primera fila. Hinchando solo por ti.', 'Sarò in prima fila. A fare il tifo solo per te.', 'Je serai au premier rang. À ne supporter que toi.')) : tt(X('Se travar, eu invado o estúdio e narro você travando.', 'If you freeze, I’ll storm the studio and commentate you freezing.', 'Si te trabas, invado el estudio y narro cómo te trabas.', 'Se ti blocchi, faccio irruzione in studio e racconto il tuo blocco.', 'Si tu bloques, je débarque au studio et je commente ton blocage.')),
          tt(X('Rádio de cidade pequena? Nem é grande coisa.', 'Small-town radio? It’s not a big deal.', '¿Radio de pueblo? No es gran cosa.', 'Radio di paese? Non è niente di che.', 'Une radio de petite ville ? C’est pas grand-chose.'))];
        const r = await escolher(q, ops);
        if (r === 2) {
          await api.falaGrossa('joao', 'joao', ops[2], tt(X('...Pra mim é. É o meu sonho. Mas valeu por jogar, de qualquer jeito.', '...To me it is. It’s my dream. But thanks for playing, anyway.', '...Para mí sí. Es mi sueño. Pero gracias por jugar, de todos modos.', '...Per me lo è. È il mio sogno. Ma grazie per aver giocato, comunque.', '...Pour moi, si. C’est mon rêve. Mais merci d’avoir joué, quand même.')));
          j.cena60 = 'grossa';
        } else if (r === 0) {
          await fala('jog', ops[0]); await fala('joao', tt(X('...Ninguém nunca me disse isso desse jeito. Valeu, parceiro. De verdade.|...Ninguém nunca me disse isso desse jeito. Valeu, parceira. De verdade.', '...Nobody ever told me that like this. Thanks, buddy. Really.', '...Nadie me lo había dicho así. Gracias, compañero. De verdad.|...Nadie me lo había dicho así. Gracias, compañera. De verdad.', '...Nessuno me l’aveva mai detto così. Grazie, amico. Davvero.|...Nessuno me l’aveva mai detto così. Grazie, amica. Davvero.', '...Personne ne me l’avait jamais dit comme ça. Merci, mon pote. Vraiment.|...Personne ne me l’avait jamais dit comme ça. Merci, ma belle. Vraiment.')));
          j.cena60 = 'amizade'; somarJo(5);
        } else if (fem()) {
          await fala('jog', ops[1]); A.gesto = 'timida'; await fala('joao', tt(X('Primeira fila... só por mim. ...Tá. Se você tiver lá, eu não travo. Eu narro olhando pra você.', 'Front row... just for me. ...Okay. If you’re there, I won’t freeze. I’ll commentate looking at you.', 'Primera fila... solo por mí. ...Bueno. Si estás ahí, no me trabo. Narro mirándote a ti.', 'Prima fila... solo per me. ...Va bene. Se ci sei tu, non mi blocco. Racconto guardando te.', 'Premier rang... rien que pour moi. ...D’accord. Si tu es là, je ne bloquerai pas. Je commenterai en te regardant.'))); A.gesto = null;
          j.cena60 = 'romance'; somarJo(5);
        } else {
          await fala('jog', ops[1]); A.gesto = 'ri'; J.gesto = 'ri'; await fala('joao', tt(X('HAHAHA! "E ele trava... ele trava... É TRAVADA HISTÓRICA!" Pronto, perdi o medo. Valeu, irmão.', 'HAHAHA! “And he freezes... he freezes... IT’S A HISTORIC FREEZE!” There, I’m not scared anymore. Thanks, brother.', '¡JAJAJA! “Y se traba... se traba... ¡ES UNA TRABADA HISTÓRICA!” Listo, perdí el miedo. Gracias, hermano.', 'AHAHAH! “E si blocca... si blocca... È UN BLOCCO STORICO!” Ecco, la paura è passata. Grazie, fratello.', 'HAHAHA ! « Et il bloque... il bloque... C’EST UN BLOCAGE HISTORIQUE ! » Voilà, je n’ai plus peur. Merci, frérot.'))); A.gesto = J.gesto = null;
          j.cena60 = 'amizade'; somarJo(5);
        }
        Dialogo.esconder();
        if (r !== 2) { cam(camArq); A.gesto = J.gesto = 'ri'; await esperar(1100); A.gesto = J.gesto = null; }
        await preto(true, 700);
      } finally { soltarCena(A); some(); J.sentado = false; J.gesto = null; J.poseFn = null; zerarCabeca(J); J.chuteT = -1; dd().hora = Math.max(dd().hora, 11.0); api.gravar(dd().ponto || 'chegada'); terminar(); await preto(false, 500); }
    }

    // ---- A CENA DOS 100: DE NOITE NO SINTÉTICO (sábado, 21h): o resultado da rádio. Jogadora: "o que a gente é?". Jogador: irmão.
    async function cena100() {
      if (M.cena) return; const j = JO(); j.cena100 = 'feita'; api.gravar('chegada');
      const s = S(); if (s.missao && /João/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      comecar(); const J = s.jog, A = joaoDaCena('dia'), P = api.sintetico(), F = P.F, cx = F.cx, cz = F.cz;
      try {
        await preto(true, 700);
        dd().hora = Math.max(dd().hora, 21.0);
        // sentados na grama do círculo central, de frente para o gol (a lua em cima do gol)
        sentarEm(A, cx + 0.52, cz, -Math.PI / 2, 0.17, api.altura(cx, cz)); A.chao = true; sentarEm(J, cx - 0.52, cz, -Math.PI / 2, 0.17, api.altura(cx, cz)); J.chao = true;   // 1 m entre os dois: os braços apoiados não se encostam
        luz(0xbcd0ff, 1.0, 14, cx + 1.5, 4.5, cz + 3.0); luz(0xffe2b0, 0.8, 9, cx - 1.2, 2.6, cz + 2.4);   // o luar e a luz que ficou acesa no portão
        zona(cx, cz, 30);
        const bola = prop(bolaMesh(true)); bola.position.set(cx + 0.05, api.altura(cx, cz) + 0.11, cz + 0.85);
        // depois do abraço: um passo para trás, os dois de três quartos para a câmera (com luz no rosto)
        const separar = () => { A.gesto = J.gesto = null; A.x = cx + 0.5; J.x = cx - 0.5; A.z = J.z = cz; chao(A); chao(J); A.yaw = A.yawAlvo = yawPara(-1, 0.5); J.yaw = J.yawAlvo = yawPara(1, 0.5); cam({ px: cx + 0.2, py: 1.6, pz: cz + 3.1, tx: cx, ty: 1.2, tz: cz }); };
        cam({ px: cx + 0.2, py: 1.25, pz: cz + 3.2, tx: cx, ty: 0.55, tz: cz });
        A.olhaY = 0.25; J.olhaY = -0.25; A.poseFn = poseOlha; J.poseFn = poseOlha;
        await preto(false, 900); await esperar(500);
        await fala('joao', tt(X('Trouxe a bola da escola. Pra dar sorte. ...Eu passei. Eu vou narrar a final da várzea na Rádio Cururu. Ao vivo. Eu.', 'I brought the school ball. For luck. ...I passed. I’m going to commentate the amateur final on Cururu FM. Live. Me.', 'Traje la pelota de la escuela. Para la suerte. ...Pasé. Voy a narrar la final del campeonato de barrio en la Radio Cururu. En vivo. Yo.', 'Ho portato il pallone della scuola. Per fortuna. ...Sono passato. Racconterò la finale del campionato di quartiere a Radio Cururu. In diretta. Io.', 'J’ai apporté le ballon de l’école. Pour la chance. ...J’ai réussi. Je vais commenter la finale du quartier sur Radio Cururu. En direct. Moi.')));
        J.gesto = 'ri'; await esperar(700); J.gesto = null;
        await fala('joao', tt(X('E a primeira pessoa que eu quis contar foi você. Não minha mãe, não o Caio. Você.', 'And the first person I wanted to tell was you. Not my mom, not Caio. You.', 'Y la primera persona a la que quise contarle fuiste tú. No mi mamá, no Caio. Tú.', 'E la prima persona a cui ho voluto dirlo sei tu. Non mia madre, non Caio. Tu.', 'Et la première personne à qui j’ai voulu le dire, c’est toi. Pas ma mère, pas Caio. Toi.')));
        cam({ px: cx + 0.15, py: 1.0, pz: cz + 2.3, tx: cx, ty: 0.62, tz: cz });   // mais perto, de frente: os dois rostos
        if (fem()) {
          const q = tt(X('Posso ser sincero? Desde a escola eu acho você incrível. E ultimamente... não é só como amiga. O que a gente é?', 'Can I be honest? Since school I’ve thought you were amazing. And lately... not just as a friend. What are we?', '¿Puedo ser sincero? Desde la escuela me pareces increíble. Y últimamente... no solo como amiga. ¿Qué somos?', 'Posso essere sincero? Dai tempi della scuola ti trovo incredibile. E ultimamente... non solo come amica. Cosa siamo noi?', 'Je peux être honnête ? Depuis l’école, je te trouve incroyable. Et ces derniers temps... pas seulement comme amie. On est quoi, nous ?'));
          await fala('joao', q);
          const ops = [tt(X('Eu sinto a mesma coisa, João.', 'I feel the same way, João.', 'Siento lo mismo, João.', 'Provo la stessa cosa, João.', 'Je ressens la même chose, João.')), tt(X('Vamos ver no que dá. Sem pressa.', 'Let’s see where it goes. No rush.', 'Veamos qué pasa. Sin prisa.', 'Vediamo come va. Senza fretta.', 'On verra bien. Sans se presser.')), tt(X('Você é meu melhor amigo. Não quero perder isso.', 'You’re my best friend. I don’t want to lose that.', 'Eres mi mejor amigo. No quiero perder eso.', 'Sei il mio migliore amico. Non voglio perdere questo.', 'Tu es mon meilleur ami. Je ne veux pas perdre ça.')), tt(X('Narrador com ego inflado. Que cena.', 'A commentator with an inflated ego. What a scene.', 'Narrador con el ego inflado. Qué escena.', 'Telecronista con l’ego gonfiato. Che scena.', 'Un commentateur avec un ego surdimensionné. Quelle scène.'))];
          const r = await escolher(q, ops);
          if (r === 3) { await api.falaGrossa('joao', 'joao', ops[3], tt(X('...Tá. Foi mal ter falado. Esquece.', '...Okay. Sorry I said anything. Forget it.', '...Bueno. Perdón por haberlo dicho. Olvídalo.', '...Va bene. Scusa se l’ho detto. Lascia perdere.', '...D’accord. Désolé d’en avoir parlé. Oublie.'))); j.cena100 = 'grossa'; api.mariposa('lembra', 'joao'); }
          else if (r === 0) {
            await fala('jog', ops[0]); Dialogo.esconder();
            A.poseFn = J.poseFn = null; await Dr().levantarChao(A); A.yawAlvo = Math.PI; await Dr().levantarChao(J); await Dr().abraco(A, J, { ms: 3200, coracao: true });
            await fala('joao', tt(X('...Eu tô sem narração. Pela segunda vez na vida. As duas foram com você.', '...I’m out of commentary. For the second time in my life. Both times with you.', '...Me quedé sin narración. Por segunda vez en la vida. Las dos fueron contigo.', '...Sono senza parole. Per la seconda volta nella vita. Tutte e due con te.', '...Je n’ai plus de commentaire. Pour la deuxième fois de ma vie. Les deux fois avec toi.')));
            j.cena100 = 'romance'; somarJo(6);
          } else if (r === 1) {
            await fala('jog', ops[1]); await fala('joao', tt(X('Sem pressa. Eu sou bom de espera. Treinei a vida toda esperando a bola sobrar.', 'No rush. I’m good at waiting. I trained my whole life waiting for the ball to come loose.', 'Sin prisa. Soy bueno esperando. Entrené toda la vida esperando que la pelota quedara suelta.', 'Senza fretta. Sono bravo ad aspettare. Mi sono allenato tutta la vita aspettando che la palla arrivasse.', 'Sans se presser. Je sais attendre. Je me suis entraîné toute ma vie à attendre que le ballon arrive.')));
            j.cena100 = 'talvez'; somarJo(3);
          } else {
            await fala('jog', ops[2]); await fala('joao', tt(X('...Justo. Melhor amigo é cargo vitalício, viu? E eu não abro mão dele. Vem cá.', '...Fair. Best friend is a lifetime position, okay? And I’m not giving it up. Come here.', '...Justo. Mejor amigo es un cargo vitalicio, ¿eh? Y no lo dejo. Ven acá.', '...Giusto. Migliore amico è una carica a vita, eh? E non ci rinuncio. Vieni qua.', '...D’accord. Meilleur ami, c’est un poste à vie, hein ? Et je ne le lâche pas. Viens là.')));
            Dialogo.esconder(); A.poseFn = J.poseFn = null; await Dr().levantarChao(A); A.yawAlvo = Math.PI; await Dr().levantarChao(J); await Dr().abraco(A, J, { ms: 3000 }); A.gesto = J.gesto = 'ri'; await esperar(800); A.gesto = J.gesto = null;
            j.cena100 = 'amizade'; somarJo(5);
          }
        } else {
          const q = tt(X('Sabe o que eu pensei hoje? Que eu não tenho irmão. Mas a vida me deu um na quadra da escola. Você.', 'You know what I thought today? That I don’t have a brother. But life gave me one on the school court. You.', '¿Sabes qué pensé hoy? Que no tengo hermano. Pero la vida me dio uno en la cancha de la escuela. Tú.', 'Sai cosa ho pensato oggi? Che non ho un fratello. Ma la vita me ne ha dato uno al campetto della scuola. Tu.', 'Tu sais ce que je me suis dit aujourd’hui ? Que je n’ai pas de frère. Mais la vie m’en a donné un sur le terrain de l’école. Toi.'));
          await fala('joao', q);
          const ops = [tt(X('Irmão de verdade, João. Pra sempre.', 'A real brother, João. Forever.', 'Hermano de verdad, João. Para siempre.', 'Fratello vero, João. Per sempre.', 'Un vrai frère, João. Pour toujours.')), tt(X('E você vai ser o maior narrador desse país.', 'And you’re going to be the greatest commentator in this country.', 'Y vas a ser el mejor narrador de este país.', 'E diventerai il più grande telecronista di questo paese.', 'Et tu vas devenir le plus grand commentateur de ce pays.')), tt(X('Que papo meloso. Para com isso.', 'What a sappy speech. Cut it out.', 'Qué charla empalagosa. Basta.', 'Che discorso sdolcinato. Smettila.', 'Quel discours mielleux. Arrête ça.'))];
          const r = await escolher(q, ops);
          if (r === 2) { await api.falaGrossa('joao', 'joao', ops[2], tt(X('...Tá bom. Foi mal o "meloso". Boa noite.', '...Fine. Sorry for the “sappy.” Good night.', '...Está bien. Perdón por lo “empalagoso”. Buenas noches.', '...Va bene. Scusa per lo “sdolcinato”. Buonanotte.', '...D’accord. Désolé pour le « mielleux ». Bonne nuit.'))); j.cena100 = 'grossa'; api.mariposa('lembra', 'joao'); }
          else {
            await fala('jog', ops[r]);
            await fala('joao', r === 0 ? tt(X('Pra sempre. E quando eu narrar a sua estreia num time grande, eu vou chorar no ar. Já aviso.', 'Forever. And when I commentate your debut for a big club, I’m going to cry on air. Fair warning.', 'Para siempre. Y cuando narre tu debut en un equipo grande, voy a llorar en el aire. Te aviso.', 'Per sempre. E quando racconterò il tuo debutto in una grande squadra, piangerò in diretta. Ti avviso.', 'Pour toujours. Et quand je commenterai tes débuts dans un grand club, je vais pleurer à l’antenne. Je te préviens.'))
              : tt(X('Do país não sei. Mas da cidadezinha, com você em campo, com certeza.', 'Of the country, I don’t know. But of our little town, with you on the pitch, for sure.', 'Del país no sé. Pero del pueblito, contigo en la cancha, seguro.', 'Del paese non so. Ma della cittadina, con te in campo, di sicuro.', 'Du pays, je ne sais pas. Mais de notre petite ville, avec toi sur le terrain, c’est sûr.')));
            Dialogo.esconder(); A.poseFn = J.poseFn = null; await Dr().levantarChao(A); A.yawAlvo = Math.PI; Dr().atuar(A, 'consola', 900); await esperar(450); await Dr().levantarChao(J); await Dr().abraco(A, J, { ms: 3000 }); A.gesto = J.gesto = 'ri'; await esperar(800); A.gesto = J.gesto = null;
            j.cena100 = 'irmao'; somarJo(6);
          }
        }
        Dialogo.esconder();
        // ele pega a bola da escola, acena e vai embora pelo portão (some no escuro do fade, não na frente da câmera)
        if (A.sentado) { A.poseFn = null; await Dr().levantarChao(A); zerarCabeca(A); } if (J.sentado) { J.poseFn = null; await Dr().levantarChao(J); zerarCabeca(J); }
        await Dr().andarAte(A, [[bola.position.x + 0.3, bola.position.z]], 1.2); A.yawAlvo = Math.PI; { const y0 = bola.position.y; const q = [bola.position.x, bola.position.z]; await Dr().tween(420, (k) => { bola.position.set(q[0] + (A.x + Math.cos(A.yaw) * 0.36 - q[0]) * k, y0 + (1.0 - y0) * k, q[1] + (A.z - Math.sin(A.yaw) * 0.36 - q[1]) * k); }); } soltar(bola); A.bola = prop(bolaMesh(true)); A.poseFn = poseSegura;   // (8.2.3) levanta, busca a bola e pega (antes ela aparecia na mão)
        if (j.cena100 !== 'grossa') { A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); A.gesto = 'acena'; await esperar(900); A.gesto = null; }
        cam({ px: cx - 1.5, py: 1.7, pz: cz + 4.2, tx: cx + 1.5, ty: 0.9, tz: cz - 3 });
        const vai = andar(A, [[cx + 2.5, cz - 3.5], [P.dentro.x, P.dentro.z]], 1.5); await esperar(1600); await preto(true, 800); await vai;
      } finally { soltarCena(A); some(); J.sentado = false; J.chao = false; J.gesto = null; J.poseFn = null; zerarCabeca(J); dd().hora = Math.max(dd().hora, 21.8); api.gravar(dd().ponto || 'chegada'); terminar(); await preto(false, 500); }
    }
    // ---- PEDIR EM NAMORO (só jogadora; 100 corações e a cena dos 100): no lugar onde ele está
    async function pedirNamoro(A) {
      if (M.cena) return; const j = JO(), s = S(), J = s.jog;
      const pr = await api.relPorta('joao', 'namoro'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8)
      if (pr === 'velha' && (namoraLucia() || namoraJulia() || namoraRosa() || namoraCadu())) {             // namorando a Lúcia, a Júlia ou a Rosa: ele recusa e fica a amizade
        await fala('jog', tt(X('João... você quer namorar comigo?', 'João... will you be my boyfriend?', 'João... ¿quieres ser mi novio?', 'João... vuoi stare con me?', 'João... tu veux sortir avec moi ?')));
        await fala('joao', tt(namoraLucia() ? X('Ei... você namora a Lúcia. Eu não vou ser o vilão da novela, nem com toda a narração do mundo. Amigos, e dos bons.', 'Hey... you’re dating Lúcia. I’m not going to be the soap-opera villain, not with all the commentary in the world. Friends, good ones.', 'Oye... estás con Lúcia. No voy a ser el villano de la novela, ni con toda la narración del mundo. Amigos, y de los buenos.', 'Ehi... stai con Lúcia. Non farò il cattivo della telenovela, nemmeno con tutta la telecronaca del mondo. Amici, e di quelli veri.', 'Hé... tu sors avec Lúcia. Je ne vais pas jouer le méchant du feuilleton, même avec tous les commentaires du monde. Amis, et des bons.')
          : namoraCadu() ? X('Ei... você namora o Cadu. Eu não vou ser o vilão da novela, nem com toda a narração do mundo. Amigos, e dos bons.', 'Hey... you’re dating Cadu. I’m not going to be the soap-opera villain, not with all the commentary in the world. Friends, good ones.', 'Oye... estás con Cadu. No voy a ser el villano de la novela, ni con toda la narración del mundo. Amigos, y de los buenos.', 'Ehi... stai con Cadu. Non farò il cattivo della telenovela, nemmeno con tutta la telecronaca del mondo. Amici, e di quelli veri.', 'Hé... tu sors avec Cadu. Je ne vais pas être le méchant du feuilleton, même avec tous les commentaires du monde. Amis, et des vrais.')
          : namoraRosa() ? X('Ei... você namora a Rosa. Eu não vou ser o vilão da novela, nem com toda a narração do mundo. Amigos, e dos bons.', 'Hey... you’re dating Rosa. I’m not going to be the soap-opera villain, not with all the commentary in the world. Friends, good ones.', 'Oye... estás con Rosa. No voy a ser el villano de la novela, ni con toda la narración del mundo. Amigos, y de los buenos.', 'Ehi... stai con Rosa. Non farò il cattivo della telenovela, nemmeno con tutta la telecronaca del mondo. Amici, e di quelli veri.', 'Hé... tu sors avec Rosa. Je ne vais pas être le méchant du feuilleton, même avec tous les commentaires du monde. Amis, et des vrais.')
          : X('Ei... você namora a Júlia. Eu não vou ser o vilão da novela, nem com toda a narração do mundo. Amigos, e dos bons.', 'Hey... you’re dating Júlia. I’m not going to be the soap-opera villain, not with all the commentary in the world. Friends, good ones.', 'Oye... estás con Júlia. No voy a ser el villano de la novela, ni con toda la narración del mundo. Amigos, y de los buenos.', 'Ehi... stai con Júlia. Non farò il cattivo della telenovela, nemmeno con tutta la telecronaca del mondo. Amici, e di quelli veri.', 'Hé... tu sors avec Júlia. Je ne vais pas jouer le méchant du feuilleton, même avec tous les commentaires du monde. Amis, et des bons.')));
        Dialogo.esconder(); return;
      }
      comecar(); const Pc0 = portaJoao(); let P0 = { x: A.x, z: A.z };
      if (Pc0 && Math.hypot(A.x - Pc0.C.x, A.z - Pc0.C.z) < 3) P0 = { x: Pc0.C.x - 0.6, z: Pc0.C.z + Pc0.s * 2.6 };   // no degrau: os dois vão para a rua de terra na frente (aberta)
      try {
        largar(A); A.tipo = 'cena';
        await preto(true, 500);
        let ang = Pc0 && P0.z !== A.z ? 0 : Math.atan2(-(J.z - P0.z), J.x - P0.x); if (!isFinite(ang)) ang = 0; const ux = Math.cos(ang), uz = -Math.sin(ang);
        A.x = P0.x; A.z = P0.z; chao(A); J.x = P0.x + ux * 1.15; J.z = P0.z + uz * 1.15; chao(J);
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        const mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2, camLado = ladoDoPar(A, J, 3.3, 1.55, 1.15);
        const sgL = Math.sign((camLado.px - mx) * -uz + (camLado.pz - mz) * ux) || 1, px = -uz * sgL, pz = ux * sgL;
        cam(sobreOmbro(J, A, -sgL)); zona(mx, mz, 14);
        await preto(false, 600); await esperar(300);
        await fala('jog', tt(X('João... sem narração agora, tá? Só você e eu.', 'João... no commentary now, okay? Just you and me.', 'João... sin narración ahora, ¿sí? Solo tú y yo.', 'João... niente telecronaca adesso, ok? Solo io e te.', 'João... pas de commentaire maintenant, d’accord ? Juste toi et moi.')));
        await fala('joao', tt(X('...Tá. Desliguei o microfone.', '...Okay. Microphone off.', '...Bueno. Apagué el micrófono.', '...Va bene. Microfono spento.', '...D’accord. Micro coupé.')));
        cam(sobreOmbro(A, J, sgL));
        await fala('jog', tt(X('Você quer namorar comigo?', 'Will you be my boyfriend?', '¿Quieres ser mi novio?', 'Vuoi stare con me?', 'Tu veux sortir avec moi ?')));
        cam(sobreOmbro(J, A, -sgL));
        await fala('joao', tt(X('...SIM! Quer dizer, sim. Sim, sim, sim. Pronto, liguei o microfone de novo: "É DELA! O CORAÇÃO DO NARRADOR É DELA!"', '...YES! I mean, yes. Yes, yes, yes. There, I turned the mic back on: “IT’S HERS! THE COMMENTATOR’S HEART IS HERS!”', '...¡SÍ! Digo, sí. Sí, sí, sí. Listo, prendí el micrófono de nuevo: “¡ES DE ELLA! ¡EL CORAZÓN DEL NARRADOR ES DE ELLA!”', '...SÌ! Cioè, sì. Sì, sì, sì. Ecco, ho riacceso il microfono: “È SUO! IL CUORE DEL TELECRONISTA È SUO!”', '...OUI ! Enfin, oui. Oui, oui, oui. Voilà, j’ai rallumé le micro : « C’EST ELLE ! LE CŒUR DU COMMENTATEUR EST À ELLE ! »')));
        Dialogo.esconder(); cam(camLado);
        A.x = mx - ux * api.ABRACO_D / 2; A.z = mz - uz * api.ABRACO_D / 2; J.x = mx + ux * api.ABRACO_D / 2; J.z = mz + uz * api.ABRACO_D / 2;
        A.gesto = J.gesto = 'abraco'; api.coracoes(mx, 1.75, mz); await esperar(2200);
        A.gesto = J.gesto = null; const bd = api.BEIJO_D || 0.66; A.x = mx - ux * bd / 2; A.z = mz - uz * bd / 2; J.x = mx + ux * bd / 2; J.z = mz + uz * bd / 2;
        A.gesto = J.gesto = 'beijo'; api.coracoes(mx, 1.85, mz); await esperar(600); api.coracoes(mx, 1.95, mz); await esperar(1900);
        A.gesto = J.gesto = null; A.x = P0.x; A.z = P0.z; J.x = P0.x + ux * 1.1; J.z = P0.z + uz * 1.1;
        cam(sobreOmbro(J, A, -sgL));
        await fala('joao', tt(X('Minha mãe vai fazer bolo. O Seu Tião vai dar pastel de graça. E o Caio vai zoar a gente pra sempre. Valeu a pena.', 'My mom is going to bake a cake. Mr. Tião is going to give free pastel. And Caio is going to tease us forever. Worth it.', 'Mi mamá va a hacer una torta. Don Tião va a regalar pasteles. Y Caio se va a burlar de nosotros para siempre. Valió la pena.', 'Mia madre farà una torta. Il signor Tião regalerà i pastel. E Caio ci prenderà in giro per sempre. Ne è valsa la pena.', 'Ma mère va faire un gâteau. Monsieur Tião va offrir des pastels. Et Caio va se moquer de nous pour toujours. Ça valait le coup.')));
        Dialogo.esconder();
        j.namorando = api.relNamoro('joao'); api.mariposa('namoro', 'joao'); api.gravar(dd().ponto || 'chegada');
        api.aviso(T(X('Agora você e o João estão namorando! ❤', 'You and João are now dating! ❤', '¡Ahora tú y João son novios! ❤', 'Ora tu e João state insieme! ❤', 'Maintenant, toi et João sortez ensemble ! ❤')));
        setTimeout(() => { if (S()) api.aviso(''); }, 3600);
      } finally { A.tipo = 'joaoFds'; A.gesto = null; A.ondeAtual = null; terminar(); }
    }

    function limpar() {
      limparProps(); soltarPastel(); soltarPagode();
      if (M.A) { try { largar(M.A); api.descartarPessoa(M.A); } catch (e) { /* nada */ } }
      M.A = null; M.roupa = null; M.cena = false; M.rotas = {};
    }
    return { tick, alvos, limpar, estado, agendaDoDia, lugar, _M: M, _api: api, JO, rotaEntre,
      conviteCarreira, cenas: { encontro, encontroFeira, encontroPier, encontroPraca, encontroRole, cena30, cena60, cena100, pedirNamoro, conversar, despedida } };   // (8.0.59) conviteCarreira: o reencontro do modo carreira
  }

  window.FutebolJS.registrarFase({ id: 'joao', nome: 'João', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar });
})();
