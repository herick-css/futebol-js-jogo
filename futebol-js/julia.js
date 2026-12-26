/* =====================================================================
   FUTEBOL JS · julia.js · (7.6.12) A JÚLIA (arquivo SEPARADO, como namoro.js / fimdesemana.js)
   ---------------------------------------------------------------------
   (8.2.3) as cenas de 50 e 100 refeitas com o diretor (direcao.js). Ela é adulta: o romance da cena dos 100 e o ombro no lago só existem depois
     dos 18 do jogador (api.relPode); antes, a cena é de amizade, com perguntas e respostas próprias.
   (8.0.59) MODO CARREIRA: no lugar das embaixadinhas na praça (fora do alcance de quem não anda na rua), ela treina na ACADEMIA no
     fim de semana (entrou/saiu/alvosDentro: o "Falar" de sempre, com o oi e os papos de academia).
   A Júlia joga no time do Caio no racha do sintético (cidade.js). Na semana ela fica na cidade vizinha (a faculdade de Educação
   Física) e vem para o racha; o FIM DE SEMANA ela passa na cidade, na casa da avó (Dona Nazaré: a casa da fileira em frente ao lago,
   do lado da rua de terra). Tudo aqui sai da hora, como a rotina da Lúcia:
     · SÁBADO: chega de ônibus às 7h30 · corre no lago · embaixadinhas na praça · almoço com a avó · estuda num banco da praça ·
       o lanche do seu Valdemar · o pôr do sol na ponta do píer · noite em casa.
     · DOMINGO: corre no lago cedinho · embaixadinhas · almoço com a avó · estuda · lanche · às 17h30 pega o ônibus de volta.
   CONVERSAR com ela no fim de semana: na 1ª vez ela conta que passa a maior parte dos fins de semana na cidade; depois as falas
   reagem ao que ela está fazendo (correndo, na embaixadinha, estudando, comendo, vendo o pôr do sol, esperando o ônibus).
   Corações (Amizade 'julia'): conversar (+2, duas por dia), as escolhas dos encontros e das cenas.
     · 30: dá para chamar para o FUTSAL DO BIEL (terça e quinta; ela entra no lugar do Kauã e espera do lado do Biel antes do jogo).
     · 50: chamar para sair (sábado às 19h): 1º o lanche do seu Valdemar · 2º o desafio de embaixadinhas no sintético à noite ·
       3º a corrida no lago e o deque · do 4º em diante, um rolê sem falas. Dar bolo: −20 (o 2º bolo fecha a porta).
     · CENA DOS 50: ela manda mensagem chamando para o sintético no sábado de manhã: o treino de passes e a PENEIRA.
     · CENA DOS 100: o almoço de domingo com a avó, na porta da casa dela: o resultado da peneira e "o que a gente é?".
     · PEDIR EM NAMORO (100, depois da cena): ela aceita do jeito dela (abraço, beijo). Namorando a Lúcia, ela recusa — e vice-versa.
   Em TODA escolha romântica há uma saída de AMIZADE (o romance depende do jogador) e uma grosseria (−5, arrogância).
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · limpar().
   ===================================================================== */
(function () {
  'use strict';
  // X(pt, en, es, it, fr): registra a tradução e devolve a chave (as falas moram junto com as traduções)
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  // X2(m, f, en, es, it, fr): a fala muda com o gênero do jogador; cada tradução pode ter "masculino|feminino". Devolve a chave certa.
  const X2 = (m, f, ...tr) => { const lado = (i) => tr.map((t) => { const q = String(t).split('|'); return q[i] != null ? q[i] : q[0]; }); X(m, ...lado(0)); X(f, ...lado(1)); return (typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F') ? f : m; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const GX = (m, f) => (fem() ? f : m);
  const pk = (l) => l[Math.floor(Math.random() * l.length)];

  // ------------------------------------------------------------------ textos fixos
  const TX = {
    falar: X('Falar com a Júlia', 'Talk to Júlia', 'Hablar con Júlia', 'Parla con Júlia', 'Parler à Júlia'),
    nome: X('Júlia', 'Júlia', 'Júlia', 'Júlia', 'Júlia'),
    avo: X('Dona Nazaré', 'Mrs. Nazaré', 'Doña Nazaré', 'Nonna Nazaré', 'Mamie Nazaré'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    sair: X('Chamar para sair', 'Ask her out', 'Invitarla a salir', 'Chiederle di uscire', 'L’inviter à sortir'),
    futsal: X('Convidar para o futsal do Biel', 'Invite her to Biel’s futsal', 'Invitarla al futsal de Biel', 'Invitarla al calcetto di Biel', 'L’inviter au futsal de Biel'),
    namoro: X('Pedir em namoro', 'Ask her to be your girlfriend', 'Pedirle que sea tu novia', 'Chiederle di stare insieme', 'Lui demander de sortir ensemble'),
    tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    oQue: X('E aí, vai querer o quê?', 'So, what’s up?', '¿Y bien, qué quieres?', 'Allora, che vuoi?', 'Alors, tu veux quoi ?'),
    papoFim: X('Chega de papo por hoje, senão eu perco o foco. Amanhã tem mais.', 'Enough chatting for today or I’ll lose focus. More tomorrow.', 'Basta de charla por hoy, si no pierdo el foco. Mañana hay más.', 'Basta chiacchiere per oggi, sennò perdo la concentrazione. Domani ancora.', 'Assez parlé pour aujourd’hui, sinon je perds ma concentration. Demain on remet ça.'),
    encontrar: X('Encontrar a Júlia', 'Meet Júlia', 'Encontrarte con Júlia', 'Incontrare Júlia', 'Retrouver Júlia'),
    buscar: X('Buscar a Júlia', 'Pick up Júlia', 'Buscar a Júlia', 'Passare a prendere Júlia', 'Aller chercher Júlia'),
    casaAvo: X('Casa da avó da Júlia', 'Júlia’s grandma’s house', 'Casa de la abuela de Júlia', 'Casa della nonna di Júlia', 'Maison de la grand-mère de Júlia'),
    abracar: X('Abraçar', 'Hug', 'Abrazar', 'Abbracciare', 'Faire un câlin'),
    beijar: X('Beijar', 'Kiss', 'Besar', 'Baciare', 'Embrasser'),
    toca: X('Toca aqui', 'High five', 'Choca esos cinco', 'Batti il cinque', 'Tope là'),
    comoDespede: X('Como você se despede?', 'How do you say goodbye?', '¿Cómo te despides?', 'Come la saluti?', 'Comment tu dis au revoir ?'),
    embaix: X('Embaixadinhas: {0}', 'Keepy-ups: {0}', 'Toques: {0}', 'Palleggi: {0}', 'Jongles : {0}'),
  };

  // ------------------------------------------------------------------ a 1ª conversa de fim de semana e o "oi" de cada momento
  const PRIMEIRA = [
    X('Ué, você por aqui no fim de semana? Pois é: eu passo a maior parte dos fins de semana aqui na cidade, na casa da minha avó.', 'Huh, you here on the weekend? Yep: I spend most weekends here in town, at my grandma’s house.', '¿Eh, tú por aquí el fin de semana? Pues sí: paso la mayoría de los fines de semana aquí en la ciudad, en casa de mi abuela.', 'Ehi, tu qui nel weekend? Già: passo quasi tutti i weekend qui in città, a casa di mia nonna.', 'Tiens, toi ici le week-end ? Eh oui : je passe la plupart de mes week-ends ici, chez ma grand-mère.'),
    X('Na semana é faculdade na cidade vizinha, segunda e quarta eu venho pro racha. Sábado e domingo eu fico com a vó Nazaré. A casinha dela é ali em frente ao lago.', 'During the week it’s college in the next town; Mondays and Wednesdays I come for the game. Saturdays and Sundays I stay with Grandma Nazaré. Her little house is right across from the lake.', 'Entre semana es la facultad en la ciudad vecina; los lunes y miércoles vengo al picadito. Sábado y domingo me quedo con la abuela Nazaré. Su casita está frente al lago.', 'In settimana c’è l’università nella città vicina; lunedì e mercoledì vengo per la partitella. Sabato e domenica sto con nonna Nazaré. La sua casetta è davanti al lago.', 'En semaine, c’est la fac dans la ville voisine ; le lundi et le mercredi je viens pour le match. Le samedi et le dimanche je reste avec mamie Nazaré. Sa petite maison est en face du lac.'),
  ];
  const INTRO_FDS = X('Oi! Eu sou a Júlia. Jogo no racha do sintético, segunda e quarta. E sou a melhor da roda, só pra você saber.', 'Hi! I’m Júlia. I play in the pickup game at the turf pitch, Mondays and Wednesdays. And I’m the best in the circle, just so you know.', '¡Hola! Soy Júlia. Juego en el picadito de la cancha sintética, lunes y miércoles. Y soy la mejor de la ronda, para que sepas.', 'Ciao! Sono Júlia. Gioco alla partitella del sintetico, lunedì e mercoledì. E sono la migliore del giro, giusto perché tu lo sappia.', 'Salut ! Moi c’est Júlia. Je joue au match du synthétique, le lundi et le mercredi. Et je suis la meilleure de la bande, pour info.');
  const OI = {
    corre: [X('Ofegante... não para... de correr... comigo... haha! Tô na volta seis.', 'Out of breath... don’t stop... running with me... haha! I’m on lap six.', 'Sin aire... no pares... de correr... conmigo... ¡jaja! Voy por la vuelta seis.', 'Senza fiato... non fermarti... corri con me... haha! Sono al sesto giro.', 'Essoufflée... ne t’arrête pas... cours avec moi... haha ! J’en suis au sixième tour.'),
      X('Dez voltas no lago, todo fim de semana. Quem quer jogar num time grande não tira folga.', 'Ten laps of the lake, every weekend. Anyone who wants to play for a big team doesn’t take days off.', 'Diez vueltas al lago, todos los fines de semana. Quien quiere jugar en un equipo grande no se toma descansos.', 'Dieci giri del lago, ogni weekend. Chi vuole giocare in una grande squadra non si prende pause.', 'Dix tours du lac, chaque week-end. Quand on veut jouer dans un grand club, on ne prend pas de pause.')],
    embaixa: [X('Quarenta e um, quarenta e dois... ih, você me desconcentrou! Agora vou ter que começar do zero. Brincadeira, eu continuo do quarenta e três.', 'Forty-one, forty-two... ugh, you broke my focus! Now I have to start over. Kidding, I’ll pick up from forty-three.', 'Cuarenta y uno, cuarenta y dos... ¡ay, me desconcentraste! Ahora tengo que empezar de cero. Es broma, sigo desde el cuarenta y tres.', 'Quarantuno, quarantadue... uffa, mi hai deconcentrata! Ora devo ricominciare. Scherzo, riparto dal quarantatré.', 'Quarante et un, quarante-deux... oh, tu m’as déconcentrée ! Maintenant je dois tout recommencer. Je rigole, je reprends à quarante-trois.'),
      X('Meu recorde é cento e doze. A vó diz que é cento e treze, porque ela contou uma a mais. Ela é minha maior torcedora.', 'My record is a hundred and twelve. Grandma says it’s a hundred and thirteen, because she counted one extra. She’s my biggest fan.', 'Mi récord es ciento doce. La abuela dice que es ciento trece, porque contó uno de más. Es mi mayor hincha.', 'Il mio record è centododici. La nonna dice centotredici, perché ne ha contato uno in più. È la mia tifosa numero uno.', 'Mon record, c’est cent douze. Mamie dit cent treize, parce qu’elle en a compté un de plus. C’est ma plus grande supportrice.')],
    estuda: [X('Shh, prova de fisiologia na segunda. Se eu reprovar, a culpa é sua por me distrair.', 'Shh, physiology exam on Monday. If I fail, it’s your fault for distracting me.', 'Shh, examen de fisiología el lunes. Si repruebo, la culpa es tuya por distraerme.', 'Shh, esame di fisiologia lunedì. Se vengo bocciata, è colpa tua che mi distrai.', 'Chut, partiel de physiologie lundi. Si je rate, c’est ta faute, tu me distrais.'),
      X('Sabia que o músculo do coração nunca cansa? Eu queria ter um desses na perna no segundo tempo.', 'Did you know the heart muscle never tires? I wish I had one of those in my legs in the second half.', '¿Sabías que el músculo del corazón nunca se cansa? Ojalá tuviera uno de esos en las piernas en el segundo tiempo.', 'Lo sapevi che il muscolo del cuore non si stanca mai? Vorrei averne uno nelle gambe nel secondo tempo.', 'Tu savais que le muscle du cœur ne se fatigue jamais ? J’aimerais en avoir un dans les jambes en deuxième mi-temps.')],
    lanche: [X('O podrão do seu Valdemar é o meu combustível de sábado. Não conta pra minha nutricionista.', 'Mr. Valdemar’s loaded sandwich is my Saturday fuel. Don’t tell my nutritionist.', 'El sándwich del señor Valdemar es mi combustible del sábado. No se lo cuentes a mi nutricionista.', 'Il panino del signor Valdemar è il mio carburante del sabato. Non dirlo alla mia nutrizionista.', 'Le sandwich de monsieur Valdemar, c’est mon carburant du samedi. Ne le dis pas à ma nutritionniste.'),
      X('Senta aí! Mas o meu lanche você não pega, nem pensar.', 'Have a seat! But don’t even think about taking my sandwich.', '¡Siéntate! Pero ni se te ocurra agarrar mi sándwich.', 'Siediti! Ma il mio panino non lo tocchi, neanche per idea.', 'Assieds-toi ! Mais pas touche à mon sandwich, même pas en rêve.')],
    pordosol: [X('Eu venho aqui todo sábado ver o sol ir embora. É o único momento da semana em que eu fico parada.', 'I come here every Saturday to watch the sun go down. It’s the only moment of the week when I stay still.', 'Vengo aquí todos los sábados a ver irse el sol. Es el único momento de la semana en que me quedo quieta.', 'Vengo qui ogni sabato a vedere il sole che se ne va. È l’unico momento della settimana in cui sto ferma.', 'Je viens ici chaque samedi voir le soleil partir. C’est le seul moment de la semaine où je reste immobile.'),
      X('Senta aqui do lado. Mas em silêncio, que o pôr do sol não gosta de barulho.', 'Sit here next to me. But quietly, the sunset doesn’t like noise.', 'Siéntate aquí al lado. Pero en silencio, que al atardecer no le gusta el ruido.', 'Siediti qui accanto. Ma in silenzio, il tramonto non ama il rumore.', 'Assieds-toi là, à côté. Mais en silence, le coucher de soleil n’aime pas le bruit.')],
    academia: [X('Treino de sábado e domingo: perna, core e tiro curto. Quem quer jogar num time grande não tira folga.', 'Saturday and Sunday training: legs, core and short sprints. Whoever wants to play for a big team doesn’t take days off.', 'Entrenamiento de sábado y domingo: piernas, core y piques cortos. Quien quiere jugar en un equipo grande no se toma días libres.', 'Allenamento del sabato e della domenica: gambe, core e scatti brevi. Chi vuole giocare in una grande squadra non si prende giorni liberi.', 'Entraînement du samedi et du dimanche : jambes, gainage et sprints courts. Quand on veut jouer dans une grande équipe, on ne prend pas de repos.'),
      X('A Fernanda me passou uma série nova. Se eu sumir, foi ela que me matou de agachamento.', 'Fernanda gave me a new routine. If I disappear, she killed me with squats.', 'Fernanda me pasó una rutina nueva. Si desaparezco, fue ella que me mató a sentadillas.', 'Fernanda mi ha dato una scheda nuova. Se sparisco, mi ha uccisa lei a forza di squat.', 'Fernanda m’a donné un nouveau programme. Si je disparais, c’est elle qui m’a tuée à coups de squats.')],   // (8.0.59) o modo carreira
    anda: [X('Opa! Tô de passagem, mas fala aí.', 'Hey! Just passing through, but go ahead.', '¡Epa! Estoy de paso, pero dime.', 'Ehi! Sto passando, ma dimmi pure.', 'Salut ! Je ne fais que passer, mais vas-y.')],
    chega: [X('Acabei de descer do ônibus! A vó já deve estar com o café na mesa.', 'I just got off the bus! Grandma must already have coffee on the table.', '¡Acabo de bajar del autobús! La abuela ya debe tener el café en la mesa.', 'Sono appena scesa dall’autobus! La nonna avrà già il caffè in tavola.', 'Je viens de descendre du bus ! Mamie doit déjà avoir mis le café sur la table.')],
    ponto: [X('Esperando o ônibus de volta... fim de semana passa rápido demais, né?', 'Waiting for the bus back... the weekend goes by way too fast, right?', 'Esperando el autobús de vuelta... el fin de semana pasa demasiado rápido, ¿no?', 'Aspetto l’autobus del ritorno... il weekend passa troppo in fretta, vero?', 'J’attends le bus du retour... le week-end passe beaucoup trop vite, non ?')],
    futsal: [X('Vim direto da faculdade! Bora ganhar do pessoal da quadra.', 'Came straight from college! Let’s beat the court crew.', '¡Vine directo de la facultad! Vamos a ganarle a la gente de la cancha.', 'Sono venuta dritta dall’università! Battiamo quelli del campetto.', 'Je viens direct de la fac ! On va battre ceux du terrain.'),
      X('Fala pro Biel que, se ele me passar a bola, a gente ganha. Simples assim.', 'Tell Biel that if he passes me the ball, we win. Simple as that.', 'Dile a Biel que, si me pasa la pelota, ganamos. Así de simple.', 'Di’ a Biel che se mi passa la palla, vinciamo. Semplice.', 'Dis à Biel que s’il me passe le ballon, on gagne. C’est aussi simple que ça.')],
  };
  // os papos de fim de semana: { p, ops: [[você, ela], [você, ela]], c: [grosseria, ela] }
  const P = (p, ops, c) => ({ p, ops, c });
  const PAPOS = {
    corre: [
      P(X('Você corre também? Ou só corre atrás da bola?', 'Do you run too? Or only after the ball?', '¿Tú también corres? ¿O solo detrás de la pelota?', 'Corri anche tu? O solo dietro alla palla?', 'Tu cours aussi ? Ou seulement après le ballon ?'),
        [[X('Corro! Bora uma volta juntos?', 'I do! Want to do a lap together?', '¡Sí! ¿Damos una vuelta juntos?', 'Sì! Facciamo un giro insieme?', 'Oui ! On fait un tour ensemble ?'), X('Bora! Mas se ficar pra trás, eu não espero, hein.', 'Let’s go! But if you fall behind, I’m not waiting.', '¡Vamos! Pero si te quedas atrás, no te espero, ¿eh?', 'Andiamo! Ma se resti indietro, non ti aspetto.', 'Allez ! Mais si tu restes derrière, je ne t’attends pas.')],
          [X('Só atrás da bola, haha.', 'Only after the ball, haha.', 'Solo detrás de la pelota, jaja.', 'Solo dietro la palla, haha.', 'Seulement après le ballon, haha.'), X('Sincero. Gostei. Mas no segundo tempo você vai sentir falta do fôlego.', 'Honest. I like it. But in the second half you’ll miss the stamina.', 'Sincero. Me gusta. Pero en el segundo tiempo vas a extrañar el aire.', 'Sincero. Mi piace. Ma nel secondo tempo ti mancherà il fiato.', 'Honnête. J’aime bien. Mais en deuxième mi-temps, le souffle va te manquer.')]],
        [X('Correr em volta de lago é coisa de quem não tem o que fazer.', 'Running around a lake is for people with nothing to do.', 'Correr alrededor de un lago es de gente que no tiene nada que hacer.', 'Correre intorno a un lago è roba da chi non ha niente da fare.', 'Courir autour d’un lac, c’est pour ceux qui n’ont rien à faire.'), X('E ficar parado é coisa de quem vai ser reserva. Até mais.', 'And standing still is for people who’ll end up on the bench. See ya.', 'Y quedarse quieto es de quien va a ser suplente. Nos vemos.', 'E stare fermi è roba da panchinari. Ciao.', 'Et rester immobile, c’est pour ceux qui finiront remplaçants. À plus.')]),
      P(X('A Fernanda da academia às vezes corre comigo. Ela é a única que me deixa pra trás.', 'Fernanda from the gym sometimes runs with me. She’s the only one who leaves me behind.', 'Fernanda, la del gimnasio, a veces corre conmigo. Es la única que me deja atrás.', 'Fernanda della palestra a volte corre con me. È l’unica che mi lascia indietro.', 'Fernanda, de la salle, court parfois avec moi. C’est la seule qui me laisse derrière.'),
        [[X('Um dia você ganha dela.', 'One day you’ll beat her.', 'Algún día le vas a ganar.', 'Un giorno la batterai.', 'Un jour, tu la battras.'), X('Um dia não: sábado que vem. Já tô treinando o sprint final.', 'Not one day: next Saturday. I’m already training my final sprint.', 'Algún día no: el sábado que viene. Ya estoy entrenando el sprint final.', 'Non un giorno: sabato prossimo. Sto già allenando lo sprint finale.', 'Pas un jour : samedi prochain. Je m’entraîne déjà au sprint final.')],
          [X('Ela é personal, né? Covardia.', 'She’s a personal trainer, right? That’s not fair.', 'Es entrenadora personal, ¿no? Es trampa.', 'È una personal trainer, no? Non vale.', 'C’est une coach, non ? C’est pas juste.'), X('Né?! É o que eu falo! Ela treina gente o dia inteiro.', 'Right?! That’s what I keep saying! She trains people all day long.', '¡¿Verdad?! ¡Es lo que yo digo! Entrena gente todo el día.', 'Vero?! È quello che dico io! Allena gente tutto il giorno.', 'Hein ?! C’est ce que je dis ! Elle entraîne des gens toute la journée.')]],
        [X('Perder pra uma tiazona da academia? Que vergonha.', 'Losing to some gym lady? How embarrassing.', '¿Perder contra una señora del gimnasio? Qué vergüenza.', 'Perdere con una signora della palestra? Che vergogna.', 'Perdre contre une dame de la salle ? La honte.'), X('Vai lá correr com ela, então. Te espero no chão.', 'Go run with her, then. I’ll wait for you on the ground.', 'Ve a correr con ella, entonces. Te espero en el suelo.', 'Allora vai a correre con lei. Ti aspetto a terra.', 'Va courir avec elle, alors. Je t’attends par terre.')]),
    ],
    embaixa: [
      P(X('Duvido você fazer vinte sem deixar cair.', 'I bet you can’t do twenty without dropping it.', 'A que no haces veinte sin que se te caiga.', 'Scommetto che non ne fai venti senza farla cadere.', 'Je parie que tu n’en fais pas vingt sans la faire tomber.'),
        [[X('Aposto que eu consigo.', 'I bet I can.', 'Apuesto a que puedo.', 'Scommetto che ci riesco.', 'Je parie que j’y arrive.'), X('Haha, aposta? Quero ver um dia você chegar em vinte. Gostei da coragem.', 'Haha, a bet? I want to see you hit twenty one day. I like your guts.', '¿Jaja, apuestas? Quiero verte llegar a veinte algún día. Me gusta tu valor.', 'Haha, scommetti? Voglio vederti arrivare a venti, un giorno. Mi piace il coraggio.', 'Haha, tu paries ? Je veux te voir arriver à vingt un jour. J’aime ton audace.')],
          [X('Eu prefiro te ver fazendo.', 'I’d rather watch you do it.', 'Prefiero verte hacerlo a ti.', 'Preferisco guardare te.', 'Je préfère te regarder faire.'), X('Esperto. Assim você não passa vergonha. Olha e aprende.', 'Smart. That way you don’t embarrass yourself. Watch and learn.', 'Astuto. Así no pasas vergüenza. Mira y aprende.', 'Furbo. Così non fai brutta figura. Guarda e impara.', 'Malin. Comme ça tu ne te ridiculises pas. Regarde et apprends.')]],
        [X('Embaixadinha não ganha jogo.', 'Keepy-ups don’t win games.', 'Los toques no ganan partidos.', 'I palleggi non vincono le partite.', 'Les jongles ne gagnent pas les matchs.'), X('Não. Mas dominar a bola ganha. Pergunta pro seu último drible.', 'No. But ball control does. Ask your last dribble.', 'No. Pero dominar la pelota sí. Pregúntale a tu último regate.', 'No. Ma il controllo palla sì. Chiedi al tuo ultimo dribbling.', 'Non. Mais maîtriser le ballon, si. Demande à ton dernier dribble.')]),
      P(X('Quando eu tiver a minha escolinha, a primeira aula vai ser essa. Quem domina a bola, manda no jogo.', 'When I have my own little school, this will be the first lesson. Whoever controls the ball runs the game.', 'Cuando tenga mi escuelita, la primera clase va a ser esta. Quien domina la pelota, manda en el partido.', 'Quando avrò la mia scuola calcio, la prima lezione sarà questa. Chi domina la palla comanda la partita.', 'Quand j’aurai mon école de foot, ce sera le premier cours. Celui qui maîtrise le ballon commande le match.'),
        [[X('Posso ser seu assistente?', 'Can I be your assistant?', '¿Puedo ser tu asistente?', 'Posso essere il tuo assistente?', 'Je peux être ton assistant ?'), X('Pode. Mas o apito fica comigo.', 'You can. But I keep the whistle.', 'Puedes. Pero el silbato me lo quedo yo.', 'Puoi. Ma il fischietto lo tengo io.', 'Oui. Mas le sifflet, je le garde.')],
          [X('Vai ser a melhor escolinha da região.', 'It’ll be the best school in the region.', 'Va a ser la mejor escuelita de la región.', 'Sarà la scuola calcio migliore della zona.', 'Ce sera la meilleure école de la région.'), X('Vai. E vai ter menina jogando na frente da cidade inteira.', 'It will. And there’ll be girls playing in front of the whole town.', 'Sí. Y va a haber chicas jugando delante de toda la ciudad.', 'Sì. E ci saranno ragazze che giocano davanti a tutta la città.', 'Oui. Et il y aura des filles qui joueront devant toute la ville.')]],
        [X('Escolinha? Primeiro aprende a fazer gol.', 'A school? Learn to score first.', '¿Escuelita? Primero aprende a meter goles.', 'Scuola calcio? Prima impara a segnare.', 'Une école ? Apprends d’abord à marquer.'), X('Eu faço gol toda segunda e quarta. Tá tudo contado, pode conferir.', 'I score every Monday and Wednesday. It’s all been counted, go check.', 'Meto goles cada lunes y miércoles. Está todo contado, compruébalo.', 'Segno ogni lunedì e mercoledì. È tutto contato, controlla pure.', 'Je marque chaque lundi et mercredi. Tout est compté, tu peux vérifier.')]),
    ],
    estuda: [
      P(X('Educação Física não é só jogar bola, tá? Tem anatomia, fisiologia, biomecânica... Você gosta de estudar?', 'P.E. isn’t just playing ball, okay? There’s anatomy, physiology, biomechanics... Do you like studying?', 'Educación Física no es solo jugar a la pelota, ¿eh? Hay anatomía, fisiología, biomecánica... ¿Te gusta estudiar?', 'Scienze motorie non è solo giocare a pallone, ok? C’è anatomia, fisiologia, biomeccanica... Ti piace studiare?', 'La fac de sport, ce n’est pas que jouer au ballon, hein ? Il y a l’anatomie, la physiologie, la biomécanique... Tu aimes étudier ?'),
        [[X('Gosto, quando o assunto é bom.', 'I do, when the subject is good.', 'Sí, cuando el tema es bueno.', 'Sì, quando l’argomento è bello.', 'Oui, quand le sujet est bien.'), X('Então você ia amar biomecânica do chute. É física pura, mas com bola.', 'Then you’d love the biomechanics of a kick. It’s pure physics, but with a ball.', 'Entonces te encantaría la biomecánica del remate. Es física pura, pero con pelota.', 'Allora adoreresti la biomeccanica del tiro. È fisica pura, ma col pallone.', 'Alors tu adorerais la biomécanique de la frappe. C’est de la physique pure, mais avec un ballon.')],
          [X('Me explica uma coisa dessas?', 'Explain one of those to me?', '¿Me explicas una de esas?', 'Me ne spieghi una?', 'Tu m’en expliques une ?'), X('O seu joelho tem quatro ligamentos. Cuida deles que eles cuidam do seu drible.', 'Your knee has four ligaments. Take care of them and they’ll take care of your dribbling.', 'Tu rodilla tiene cuatro ligamentos. Cuídalos y ellos cuidan tu regate.', 'Il tuo ginocchio ha quattro legamenti. Abbine cura e loro avranno cura del tuo dribbling.', 'Ton genou a quatre ligaments. Prends-en soin et ils prendront soin de ton dribble.')]],
        [X('Faculdade pra aprender a correr? Que piada.', 'College to learn how to run? What a joke.', '¿Facultad para aprender a correr? Qué chiste.', 'L’università per imparare a correre? Che barzelletta.', 'La fac pour apprendre à courir ? Quelle blague.'), X('Piada é o seu condicionamento no segundo tempo.', 'What’s a joke is your fitness in the second half.', 'El chiste es tu estado físico en el segundo tiempo.', 'La barzelletta è la tua forma fisica nel secondo tempo.', 'La blague, c’est ta forme en deuxième mi-temps.')]),
      P(X('A vó fica orgulhosa quando me vê estudando. Ela não pôde estudar, sabia? Começou a trabalhar com doze anos.', 'Grandma gets proud when she sees me studying. She couldn’t study, did you know? She started working at twelve.', 'La abuela se pone orgullosa cuando me ve estudiando. Ella no pudo estudiar, ¿sabías? Empezó a trabajar a los doce.', 'La nonna è orgogliosa quando mi vede studiare. Lei non ha potuto studiare, sai? Ha iniziato a lavorare a dodici anni.', 'Mamie est fière quand elle me voit étudier. Elle n’a pas pu faire d’études, tu sais ? Elle a commencé à travailler à douze ans.'),
        [[X('Você estuda pelas duas, então.', 'So you study for both of you.', 'Entonces estudias por las dos.', 'Allora studi per tutte e due.', 'Alors tu étudies pour vous deux.'), X('...É exatamente isso. Você é mais esperto do que parece, sabia?|...É exatamente isso. Você é mais esperta do que parece, sabia?', '...That’s exactly it. You’re smarter than you look, you know?', '...Es exactamente eso. Eres más listo de lo que pareces, ¿sabías?|...Es exactamente eso. Eres más lista de lo que pareces, ¿sabías?', '...È esattamente così. Sei più sveglio di quanto sembri, sai?|...È esattamente così. Sei più sveglia di quanto sembri, sai?', '...C’est exactement ça. Tu es plus malin que tu en as l’air, tu sais ?|...C’est exactement ça. Tu es plus maligne que tu en as l’air, tu sais ?')],
          [X('Ela deve ser uma mulher incrível.', 'She must be an amazing woman.', 'Debe de ser una mujer increíble.', 'Dev’essere una donna incredibile.', 'Ce doit être une femme incroyable.'), X('A mais forte que eu conheço. E a mais teimosa. Eu puxei ela.', 'The strongest I know. And the most stubborn. I take after her.', 'La más fuerte que conozco. Y la más terca. Salí a ella.', 'La più forte che conosca. E la più testarda. Ho preso da lei.', 'La plus forte que je connaisse. Et la plus têtue. Je tiens d’elle.')]],
        [X('E daí? Ninguém precisa de diploma pra jogar bola.', 'So what? Nobody needs a degree to play ball.', '¿Y qué? Nadie necesita título para jugar a la pelota.', 'E allora? Non serve una laurea per giocare a pallone.', 'Et alors ? Personne n’a besoin d’un diplôme pour jouer au ballon.'), X('Pra jogar não. Pra não ser passado pra trás depois, precisa.', 'Not to play. But you do need one so you don’t get cheated later.', 'Para jugar no. Para que no te estafen después, sí.', 'Per giocare no. Per non farsi fregare dopo, sì.', 'Pour jouer, non. Pour ne pas se faire avoir après, si.')]),
    ],
    lanche: [
      P(X('Pergunta séria: Marta ou Pelé?', 'Serious question: Marta or Pelé?', 'Pregunta seria: ¿Marta o Pelé?', 'Domanda seria: Marta o Pelé?', 'Question sérieuse : Marta ou Pelé ?'),
        [[X('Marta. Seis vezes melhor do mundo.', 'Marta. Six-time world’s best.', 'Marta. Seis veces la mejor del mundo.', 'Marta. Sei volte migliore al mondo.', 'Marta. Six fois meilleure joueuse du monde.'), (j) => {   // (7.6.17) ela não quer ninguém escolhendo a Marta só pra agradar (conta também a Marta do 1º encontro)
            const n = j.marta | 0; j.marta = n + 1;
            if (n >= 1) return [X('Você não aprendeu da primeira vez, né?', 'You didn’t learn the first time, did you?', 'No aprendiste la primera vez, ¿no?', 'Non hai imparato la prima volta, eh?', 'Tu n’as pas retenu la leçon la première fois, hein ?'),
              X('A Marta é gigante. Mas eu quero saber o que VOCÊ acha, não o que você acha que eu quero ouvir.', 'Marta is huge. But I want to know what YOU think, not what you think I want to hear.', 'Marta es enorme. Pero quiero saber lo que TÚ piensas, no lo que crees que quiero oír.', 'Marta è enorme. Ma voglio sapere cosa pensi TU, non cosa pensi che io voglia sentirmi dire.', 'Marta est immense. Mais je veux savoir ce que TOI tu penses, pas ce que tu crois que je veux entendre.')];
            return [X('Calma lá. Não é só porque eu sou mulher que eu vou diminuir O REI DO FUTEBOL.', 'Hold on. Just because I’m a woman doesn’t mean I’m going to belittle THE KING OF FOOTBALL.', 'Calma. Que yo sea mujer no significa que vaya a menospreciar al REY DEL FÚTBOL.', 'Calma. Solo perché sono una donna non vuol dire che sminuisca IL RE DEL CALCIO.', 'Doucement. Ce n’est pas parce que je suis une femme que je vais rabaisser LE ROI DU FOOT.'),
              X('Três Copas do Mundo, a primeira com dezessete anos. Mais de mil gols. Dizem que até guerra parou pra ver ele jogar.', 'Three World Cups, the first at seventeen. Over a thousand goals. They say even a war stopped to watch him play.', 'Tres Copas del Mundo, la primera a los diecisiete. Más de mil goles. Dicen que hasta una guerra se detuvo para verlo jugar.', 'Tre Mondiali, il primo a diciassette anni. Più di mille gol. Dicono che perfino una guerra si sia fermata per vederlo giocare.', 'Trois Coupes du monde, la première à dix-sept ans. Plus de mille buts. On dit que même une guerre s’est arrêtée pour le voir jouer.'),
              X('A Marta é gigante, e eu amo ela. Mas o Pelé é o Pelé.', 'Marta is huge, and I love her. But Pelé is Pelé.', 'Marta es enorme, y la amo. Pero Pelé es Pelé.', 'Marta è enorme, e la adoro. Ma Pelé è Pelé.', 'Marta est immense, et je l’adore. Mais Pelé, c’est Pelé.')];
          }],
          [X('Pelé. O rei é o rei.', 'Pelé. The king is the king.', 'Pelé. El rey es el rey.', 'Pelé. Il re è il re.', 'Pelé. Le roi, c’est le roi.'), [X('Gostei. Você não ficou tentando adivinhar o que eu queria ouvir.', 'I like that. You didn’t try to guess what I wanted to hear.', 'Me gusta. No intentaste adivinar lo que yo quería oír.', 'Mi piace. Non hai cercato di indovinare cosa volevo sentirmi dire.', 'J’aime bien. Tu n’as pas essayé de deviner ce que je voulais entendre.'),
            X('Eu prefiro gente que é a mesma pessoa comigo e com todo mundo. ...E sim: o rei é o rei.', 'I prefer people who are the same person with me as with everyone else. ...And yes: the king is the king.', 'Prefiero a la gente que es la misma persona conmigo y con todos. ...Y sí: el rey es el rey.', 'Preferisco le persone che sono le stesse con me e con tutti. ...E sì: il re è il re.', 'Je préfère les gens qui sont les mêmes avec moi qu’avec tout le monde. ...Et oui : le roi, c’est le roi.')]]],
        [X('Marta? Futebol feminino nem conta.', 'Marta? Women’s football doesn’t even count.', '¿Marta? El fútbol femenino ni cuenta.', 'Marta? Il calcio femminile non conta.', 'Marta ? Le foot féminin, ça ne compte même pas.'), X('Conta mais que o seu, com certeza. Pode ir comer em outro banco.', 'It counts more than yours, that’s for sure. Go eat on another stool.', 'Cuenta más que el tuyo, seguro. Puedes ir a comer en otra banqueta.', 'Conta più del tuo, poco ma sicuro. Vai a mangiare su un altro sgabello.', 'Ça compte plus que le tien, c’est sûr. Va manger sur un autre tabouret.')]),
      P(X('O seu Valdemar me dá batata extra porque diz que atacante precisa de energia. Benefícios de ser craque.', 'Mr. Valdemar gives me extra fries because he says a striker needs energy. Perks of being a star.', 'El señor Valdemar me da papas extra porque dice que una delantera necesita energía. Ventajas de ser crack.', 'Il signor Valdemar mi dà patatine extra perché dice che un’attaccante ha bisogno di energia. Vantaggi di essere una fuoriclasse.', 'Monsieur Valdemar me donne des frites en plus parce qu’il dit qu’une attaquante a besoin d’énergie. Les avantages d’être une star.'),
        [[X('Me ensina a ser craque também?', 'Will you teach me to be a star too?', '¿Me enseñas a ser crack también?', 'Mi insegni a essere un fuoriclasse anch’io?', 'Tu m’apprends à être une star aussi ?'), X('Ensino. Primeira lição: nunca divida a batata.', 'I will. Lesson one: never share your fries.', 'Te enseño. Primera lección: nunca compartas las papas.', 'Te lo insegno. Prima lezione: mai dividere le patatine.', 'D’accord. Première leçon : ne jamais partager ses frites.')],
          [X('Então divide comigo.', 'Then share with me.', 'Entonces compártelas conmigo.', 'Allora dividile con me.', 'Alors partage avec moi.'), X('...Tá, uma. Só uma. E porque é você.', '...Fine, one. Just one. And only because it’s you.', '...Vale, una. Solo una. Y porque eres tú.', '...Va bene, una. Solo una. E perché sei tu.', '...Bon, une. Juste une. Et parce que c’est toi.')]],
        [X('Craque de racha não é craque.', 'A pickup-game star isn’t a real star.', 'Crack de picadito no es crack.', 'Fuoriclasse della partitella non vale.', 'Star du match du quartier, c’est pas une vraie star.'), X('E reserva de racha é o quê? Pergunto por um amigo.', 'And what’s a pickup-game benchwarmer? Asking for a friend.', '¿Y suplente de picadito qué es? Pregunto por un amigo.', 'E la riserva della partitella cos’è? Chiedo per un amico.', 'Et le remplaçant du match du quartier, c’est quoi ? Je demande pour un ami.')]),
    ],
    pordosol: [
      P(X('Às vezes eu penso se vale a pena tanto treino. E aí o sol vai embora e eu lembro: amanhã ele volta. Eu também.', 'Sometimes I wonder if all this training is worth it. And then the sun goes away and I remember: tomorrow it comes back. So do I.', 'A veces me pregunto si vale la pena tanto entrenamiento. Y entonces el sol se va y me acuerdo: mañana vuelve. Yo también.', 'A volte mi chiedo se vale la pena tanto allenamento. Poi il sole se ne va e ricordo: domani torna. Anch’io.', 'Parfois je me demande si tout cet entraînement en vaut la peine. Puis le soleil s’en va et je me rappelle : demain il revient. Moi aussi.'),
        [[X('Vale a pena. Eu vejo você jogar.', 'It’s worth it. I watch you play.', 'Vale la pena. Yo te veo jugar.', 'Ne vale la pena. Io ti vedo giocare.', 'Ça en vaut la peine. Je te vois jouer.'), X('...Valeu. Às vezes é tudo que a gente precisa ouvir.', '...Thanks. Sometimes that’s all you need to hear.', '...Gracias. A veces es todo lo que una necesita oír.', '...Grazie. A volte è tutto quello che serve sentirsi dire.', '...Merci. Parfois, c’est tout ce qu’on a besoin d’entendre.')],
          [X('Bonito isso. Você devia escrever.', 'That’s beautiful. You should write.', 'Qué bonito. Deberías escribir.', 'Bello. Dovresti scrivere.', 'C’est beau. Tu devrais écrire.'), X('Haha, não. Eu falo bonito uma vez por semana. Já gastei a de hoje.', 'Haha, no. I say something pretty once a week. Already used up today’s.', 'Jaja, no. Hablo bonito una vez por semana. Ya gasté la de hoy.', 'Haha, no. Dico cose belle una volta a settimana. Ho già usato quella di oggi.', 'Haha, non. Je dis de belles choses une fois par semaine. J’ai déjà utilisé celle d’aujourd’hui.')]],
        [X('Que papo de autoajuda.', 'What a self-help speech.', 'Qué discurso de autoayuda.', 'Che discorso da libro motivazionale.', 'Quel discours de développement personnel.'), X('E você é o quê, o comentarista? Me deixa ver o sol em paz.', 'And what are you, the commentator? Let me watch the sun in peace.', '¿Y tú qué eres, el comentarista? Déjame ver el sol en paz.', 'E tu cosa sei, il commentatore? Lasciami guardare il sole in pace.', 'Et toi, t’es quoi, le commentateur ? Laisse-moi regarder le soleil en paix.')]),
    ],
  };
  PAPOS.anda = PAPOS.lanche; PAPOS.chega = PAPOS.corre; PAPOS.ponto = PAPOS.pordosol;

  // ------------------------------------------------------------------ roupas (fase2.js ROUPAS.F)
  const ROUPAS = { dia: [16, ['#1c1c1f', '#4a6fa5', '#f2c230', '#f2c230']], corre: [18, ['#3fb7b0', '#1c1c1f', '#f2f2ee']], encontro: [16, ['#e8742a', '#1c1c1f', '#f2f2ee', '#f2f2ee']], bola: [0, ['#3fb7b0', '#1c1c1f', '#f2f2ee', '#f2f2ee']] };

  const VEL_J = 2.2;                                                    // ela anda rápido (é atleta)
  function criar(api) {
    const S = api.S, fala = api.fala, esperar = api.esperar, preto = api.preto, andar = api.andar;
    const M = { A: null, roupa: null, bola: null, F: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0 };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();
    const JU = () => { const d = dd(); return d.julia || (d.julia = { fdsOi: false, encontros: 0, encontro: null, bolos: 0, fechou: false, cena50: null, convite50: null, cena100: null, convite100: null, namorando: null, futsal: false }); };
    const nomeJ = () => T(TX.nome);
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.julia = { A, nome: nomeJ(), voz: 0 }; }
    const cam = (c) => api.camCena(c), Dr = () => S().dir;             // (8.2.3) Dr(): o diretor das cenas (direcao.js)
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('julia'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); api.cenaNoLimpo(); }
    function terminar() { M.cena = false; M.zona = null; if (M.restauraV) M.restauraV(); devolverOcultos(); { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    // (validação das cenas) ninguém de fora atravessa a cena: quem está perto some enquanto ela dura e volta depois
    M.ocultos = [];
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return;
      for (const A of s.npcs) { if (!A || A === M.A || A === M.F || A.tipo === 'cena' || A === s.valdemar || A.oculto) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
      // as bolas de fora (a da roda de bate-bola e a do treino da turma): saem da cena (tiradas do grupo, porque quem cuida delas liga o
      //   visible de novo a cada quadro) e voltam no fim
      const bolas = []; if (api.rodas) for (const R of api.rodas()) if (R.bola && Math.hypot(R.cx - Z.x, R.cz - Z.z) < Z.r + 8) bolas.push(R.bola);
      if (s.treino && s.treino.bola && s.treino.spot && Math.hypot(s.treino.spot.x - Z.x, s.treino.spot.z - Z.z) < Z.r + 30) bolas.push(s.treino.bola);
      M.bolasFora = M.bolasFora || [];
      for (const b of bolas) for (const o of [b.mesh, b.sombra]) if (o && o.parent) { M.bolasFora.push({ o, pai: o.parent }); o.parent.remove(o); }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; for (const q of M.bolasFora || []) if (!q.o.parent) q.pai.add(q.o); M.bolasFora = []; }
    function prop(o) { S().grupo.add(o); M.props.push(o); return o; }
    function luz(cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); S().grupo.add(l); M.luzes.push(l); return l; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; A.correndo = false; A.rota = null; }
    function levantarAtor(A, x, z) { A.sentado = false; A.chao = false; A.assento = 0.52; A.gesto = null; A.comendo = 0; if (x != null) { A.x = x; A.z = z; } chao(A); }

    // ================================================================ A BOLA (embaixadinha) — a mesma para ela e para o jogador
    function bolaMesh() {
      const g = new THREE.Group(), b = new THREE.Mesh(api.guardar(new THREE.SphereGeometry(0.11, 10, 8)), api.guardar(new THREE.MeshLambertMaterial({ color: 0xf4f4ec })));
      g.add(b); const G = new api.Geo(); for (const [x, y, z] of [[0.1, 0, 0], [-0.1, 0, 0], [0, 0.1, 0], [0, -0.1, 0], [0, 0, 0.1], [0, 0, -0.1]]) G.box(0.05, 0.05, 0.05, '#1c1c1f', x * 0.98, y * 0.98 - 0.025, z * 0.98);
      g.add(G.malha(api.MAT)); return g;
    }
    // A.emb = { bola, t, f (toques por segundo), max (para no toque max e a bola cai), n } · pose por cima do poseAtor
    function poseEmbaixa(A, m) {
      const E = A.emb; if (!E) return;
      const f = E.f || 2.0, ph = E.t * f, nToq = Math.floor(ph); E.n = nToq;
      const B = E.bola, fx = Math.cos(A.yaw), fz = -Math.sin(A.yaw), lx = -fz, lz = fx;   // frente e lado (esquerda)
      if (E.max != null && nToq >= E.max) {                              // errou: a bola cai e rola para a frente
        const tc = E.t - E.max / f, k = Math.min(1, tc / 1.2), bounce = Math.abs(Math.sin(k * Math.PI * 2.5)) * 0.25 * (1 - k);
        if (B) { B.position.set(A.x + fx * (0.34 + k * 1.1), A.y + 0.11 + bounce, A.z + fz * (0.34 + k * 1.1)); B.rotation.z -= 0.2; }
        m.bracoE.rotation.z = 0.15; m.bracoD.rotation.z = 0.15; m.bracoE.rotation.x = 0.35; m.bracoD.rotation.x = -0.35; if (m.cabecaLigada) usarCabeca(m, -0.35);
        return;
      }
      const k = ph - nToq, pe = nToq % 2 ? 1 : -1;                         // −1 direita, +1 esquerda (o pé que toca agora)
      const sobe = Math.pow(Math.max(0, 1 - Math.min(k, 1 - k) / 0.42), 1.4);            // 1 no toque
      const perna = pe < 0 ? m.pernaD : m.pernaE; const ap = 0.42 + 0.56 * sobe; perna.rotation.z = ap; usarJoelhos(m, pe > 0 ? -0.95 * ap : 0, pe < 0 ? -0.95 * ap : 0);   // o pé da vez fica no ar e sobe no toque
      m.bracoE.rotation.z = 0.22 + 0.1 * sobe; m.bracoD.rotation.z = 0.22 + 0.1 * sobe; m.bracoE.rotation.x = 0.62; m.bracoD.rotation.x = -0.62;   // os braços abertos para os lados (equilíbrio)
      if (m.cabecaLigada) usarCabeca(m, -0.32);
      const lado = pe * 0.1 * (1 - 2 * Math.abs(k - 0.5)) + (pe < 0 ? -0.1 : 0.1) * (1 - Math.min(1, k * 2)) + (pe < 0 ? 0.1 : -0.1) * Math.max(0, k * 2 - 1);
      const y = 0.22 + 4 * 0.34 * k * (1 - k);
      if (B) { B.position.set(A.x + fx * 0.36 + lx * lado, A.y + y, A.z + fz * 0.36 + lz * lado); B.rotation.x += 0.12; }
    }
    function comecarEmbaixa(A, max, f) { const b = A.emb && A.emb.bola ? A.emb.bola : prop(bolaMesh()); A.emb = { bola: b, t: 0, f: f || 2.0, max: max == null ? null : max, n: 0 }; A.poseFn = poseEmbaixa; A.gesto = null; A.andando = false; return A.emb; }
    function pararEmbaixa(A, tirarBola) { if (A.emb && tirarBola && A.emb.bola && A.emb.bola.parent) A.emb.bola.parent.remove(A.emb.bola); if (tirarBola) A.emb = null; if (A.poseFn === poseEmbaixa) A.poseFn = null; }
    // estudando: o caderno no colo (por cima da pose de sentado)
    // (7.6.14) O CADERNO ABERTO NAS DUAS MÃOS. Antes ele era preso no meio da ponta da mão direita, de lado, e a mão atravessava o
    //   caderno. Agora ele fica preso no boneco (A.m.raiz), entre as duas mãos: a largura sai da distância entre elas (cada mão segura uma
    //   beirada, entrando só 2 cm, como os dedos), as páginas viradas para o rosto dela (inclinadas 40°) e um pouco abaixo do centro
    //   das mãos (apoiado nas palmas). A conta é refeita a cada quadro a partir das mãos de verdade (vale para qualquer pose).
    function poseEstuda(A, m) {
      for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.62; b.rotation.x = s * 0.24; usarCotovelo(b, 0, 1.05); }
      if (m.cabecaLigada) usarCabeca(m, -0.42);
      if (A.livro) { A.livro.visible = true; ajustarLivro(A, m); }
    }
    const _vL = new THREE.Vector3(), _vR = new THREE.Vector3(), _bx = new THREE.Vector3(), _by = new THREE.Vector3(), _bz = new THREE.Vector3(), _mb = new THREE.Matrix4();
    function centroMao(b, v) { const c = b.cotovelo && b.cotovelo.visible ? b.cotovelo : b; v.set(0, c === b ? -0.57 : -0.27, 0); c.localToWorld(v); return v; }
    function ajustarLivro(A, m) {
      const L = A.livro, R = m.raiz; if (L.parent !== R) R.add(L);
      R.updateMatrixWorld(true);
      centroMao(m.bracoE, _vL); centroMao(m.bracoD, _vR); R.worldToLocal(_vL); R.worldToLocal(_vR);
      _bz.subVectors(_vR, _vL); const d = _bz.length() || 0.5; _bz.divideScalar(d);
      const inc = 0.7; _by.set(-Math.sin(inc), Math.cos(inc), 0); _by.addScaledVector(_bz, -_by.dot(_bz)).normalize();   // as páginas para o rosto (ela olha para +x)
      _bx.crossVectors(_by, _bz); _mb.makeBasis(_bx, _by, _bz); L.quaternion.setFromRotationMatrix(_mb);
      L.position.addVectors(_vL, _vR).multiplyScalar(0.5).addScaledVector(_by, -0.05);
      L.scale.set(1, 1, Math.max(0.2, d - 0.17 + 0.04));                 // as beiradas entram 2 cm em cada mão
    }
    function livroMesh() {                                               // largura 1 no eixo z (a escala dá a largura de verdade); a lombada no meio
      // (o Geo só faz a face de baixo de caixas acima de 5 cm: tudo é montado 10 cm acima e a malha desce de volta)
      const G = new api.Geo(); G.box(0.27, 0.02, 1, '#3a64b8', 0, 0.1, 0);
      G.box(0.25, 0.012, 0.47, '#f4f4ec', 0, 0.12, -0.255); G.box(0.25, 0.012, 0.47, '#f4f4ec', 0, 0.12, 0.255); G.box(0.25, 0.013, 0.02, '#c9c9bd', 0, 0.12, 0);
      for (const z of [-0.4, -0.32, -0.24, -0.16, 0.16, 0.24, 0.32]) G.box(0.17, 0.0125, 0.012, '#9aa3b0', 0, 0.12, z);   // as linhas escritas
      const mm = G.malha(api.MAT); mm.position.y = -0.12; const g = new THREE.Group(); g.add(mm); return g;
    }

    // ================================================================ OS LUGARES dela
    const casaAvo = () => (S().casas || []).find((c) => c.especial === 'avoJulia') || null;
    function portaAvo() { const C = casaAvo(); if (!C) return null; const s = C.porta ? C.porta.s : -1; return { C, s, dentro: { x: C.x, z: C.z - s * 0.9 }, porta: { x: C.x, z: C.z + s * 0.25 }, rua: { x: C.sx, z: C.sz }, frente: { x: C.x, z: C.z + s * 1.15 } }; }
    // o gramado entre a quadra de futsal e a rua de terra, pertinho da casa da avó: a embaixadinha e o caderno no fim de semana
    const PRACA_EMB = () => ({ x: -24.5, z: 33.0, yaw: -Math.PI / 2 });
    const GRAMA_ESTUDO = { x: -21.6, z: 33.4, yaw: -Math.PI / 2 };
    function bancoEstudo() { const B = (S().bancos || []).slice().sort((a, b) => Math.hypot(a.x - (api.PRACA_C.x + 14), a.z - (api.PRACA_C.z + 3)) - Math.hypot(b.x - (api.PRACA_C.x + 14), b.z - (api.PRACA_C.z + 3)))[0]; return B ? B.lugares[1] || B.lugares[0] : null; }
    function banquetas() { return (S().assentos || []).filter((a) => a.lanche).sort((a, b) => a.x - b.x); }
    // o banco da ponta do deque oeste (de frente para o lago): o pôr do sol dela e o encontro da corrida
    function bancoDeque() { const D = api.DEQUE_OESTE, bx = D.x1 - 0.42, cz = (D.z0 + D.z1) / 2; return (S().assentos || []).filter((a) => Math.abs(a.x - bx) < 0.4 && Math.abs(a.z - cz) < 0.6).sort((a, b) => a.z - b.z); }
    function trilhaIni() { const T0 = api.trilhaLago(), Pc = portaAvo(); if (!Pc) return 0; let bi = 0, bd = 1e9; T0.forEach((p, i) => { const d = Math.hypot(p[0] - Pc.rua.x, p[1] - Pc.rua.z); if (d < bd) { bd = d; bi = i; } }); return bi; }
    function pontoTrilha(dist) {
      const T0 = api.trilhaLago(); if (!M.trAcc) { M.trAcc = [0]; for (let i = 1; i <= T0.length; i++) { const a = T0[i - 1], b = T0[i % T0.length]; M.trAcc.push(M.trAcc[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } }
      const L = M.trAcc[T0.length], i0 = M.trIni != null ? M.trIni : (M.trIni = trilhaIni()), off = M.trAcc[i0];
      let s = ((off + dist) % L + L) % L, i = 1; while (i < M.trAcc.length - 1 && M.trAcc[i] < s) i++;
      const a = T0[(i - 1) % T0.length], b = T0[i % T0.length], u = clamp((s - M.trAcc[i - 1]) / ((M.trAcc[i] - M.trAcc[i - 1]) || 1), 0, 1);
      return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, yaw: yawPara(b[0] - a[0], b[1] - a[1]) };
    }
    // o ponto de cada lugar (onde ela fica) e como ela fica
    function lugar(id) {
      const Pc = portaAvo();
      if (id === 'casa') return Pc ? { x: Pc.dentro.x, z: Pc.dentro.z, casa: true } : null;
      if (id === 'onibus') { const px = api.PONTO.x + 0.6, pz = api.PONTO.z, bs = (S().assentos || []).filter((q) => Math.abs(q.z - (pz + 0.45)) < 0.25 && Math.abs(q.x - (px - 0.6)) < 0.9).sort((p1, p2) => Math.abs(p1.x - px) - Math.abs(p2.x - px)), a = bs.find((q) => !q.ocupado || q.ocupado === (M.A || null)) || null; return { x: a ? a.x : px, z: pz, yaw: Math.PI / 2, a }; }   // (8.0.13) de frente para a rua (antes olhava para a parede do abrigo) e sentada no banco do ponto
      if (id === 'corre') { const p = pontoTrilha(0); return { x: p.x, z: p.z }; }
      if (id === 'embaixa') return PRACA_EMB();
      if (id === 'estuda') return Object.assign({}, GRAMA_ESTUDO);
      if (id === 'lanche') { const b = banquetas(), a = b[b.length - 1]; return a ? { x: a.x, z: a.z - 0.65, a } : null; }
      if (id === 'pordosol') { const b = bancoDeque(), a = b[0]; return a ? { x: a.x - 0.75, z: a.z, a } : null; }
      if (id === 'sintetico') { const P = api.sintetico(); return P ? { x: P.x - 1.2, z: P.z - 0.5, yaw: -Math.PI / 2 } : null; }
      if (id === 'varanda') return Pc ? { x: Pc.frente.x - 0.75, z: Pc.frente.z, yaw: yawPara(1, 0) } : null;
      if (id === 'academia') { const P = (api.PORTAS || []).find((q) => q.nome === 'academia'); return P ? { x: P.x + Math.cos(P.sai) * 0.6, z: P.z - Math.sin(P.sai) * 0.6 } : null; }   // (8.0.59) a porta da academia (modo carreira)
      return null;
    }
    // ================================================================ A AGENDA (a posição sai da hora)
    //   [lugar, até que horas fica lá]. Entre um lugar e outro ela anda (a caminhada começa na hora em que termina o anterior).
    // (8.0.59, pedido do Herick) MODO CARREIRA: sem andar pela rua, a Júlia ficava fora do alcance (as embaixadinhas e o estudo eram na praça).
    //   No lugar das embaixadinhas ela treina na ACADEMIA (sábado até 14h55, domingo até 12h): o boneco da rua some na porta e, lá dentro,
    //   ela aparece perto da entrada com o "Falar" de sempre (entrou/saiu/alvosDentro). Fora do modo carreira nada muda.
    const carreira = () => !!(dd() && dd().modoCarreira);
    const EMB = () => (carreira() ? 'academia' : 'embaixa');
    function agendaDoDia() {
      const j = JU(), d = ds(), hoje = dia(), E = j.encontro && !j.encontro.feito && j.encontro.dia === hoje ? j.encontro : null;
      // (as caminhadas levam o tempo de verdade: ~110 m por hora do jogo; a hora de cada lugar já conta com elas)
      if (d === 5) {
        const c50 = j.convite50 && j.convite50.dia === hoje && !j.cena50;
        const L = [['onibus', 7.4]];
        if (c50) L.push(['sintetico', 11.6], ['casa', 13.6]);            // a cena dos 50: do ônibus direto para o sintético (às 10h)
        else L.push(['casa', 9.0], ['corre', 10.7], ['casa', 13.3]);
        L.push([EMB(), 14.9], ['estuda', 16.0]);   // (8.0.59) EMB: no modo carreira, a academia
        if (E && E.lugar === 'lanche') L.push(['lanche', 21.2], ['casa', 24]);           // o encontro no lanche: ela vai para lá e espera
        else if (E && E.lugar === 'sintetico') L.push(['sintetico', 21.2], ['casa', 24]);
        else L.push(['pordosol', 18.4], ['casa', 24]);                                  // o fim de tarde no deque e volta para casa
        return { ini: 7.3, L };
      }
      if (d === 6) {
        const c100 = j.convite100 && j.convite100.dia === hoje && !j.cena100;
        const L = [['casa', 7.0], ['corre', 8.6], ['casa', 10.2]];
        if (c100) L.push(['casa', 11.6], ['varanda', 14.2]);            // a cena dos 100: o almoço com a avó, na frente da casa
        else L.push([EMB(), 12.0], ['casa', 14.0]);   // (8.0.59)
        L.push(['estuda', 15.0], ['lanche', 16.75], ['onibus', 18.5]);
        return { ini: 0, L, vai: 18.6 };
      }
      return null;
    }
    M.rotas = {};
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      const A0 = lugar(a), B0 = lugar(b), Pc = portaAvo(); if (!A0 || !B0 || !S().rede) return (M.rotas[k] = null);
      let pts = [];
      const de = a === 'casa' ? Pc.rua : A0, para = b === 'casa' ? Pc.rua : B0;
      if (a === 'casa') pts.push(Pc.dentro, Pc.porta);
      pts.push({ x: de.x, z: de.z });
      try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
      pts.push({ x: para.x, z: para.z });
      if (b === 'casa') pts.push(Pc.porta, Pc.dentro);
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL_J));
    }
    // o estado dela agora: { onde: 'fora' | 'casa' | 'anda' | <lugar>, ... }
    function estado(h) {
      h = h == null ? dd().hora : h;
      const Ag = agendaDoDia(); if (!Ag) return { onde: 'fora' };
      const jj = JU(); if (jj.encontro && jj.encontro.feito && jj.encontro.dia === dia() && h >= 18.5) return { onde: 'casa' };   // depois do encontro ela ficou em casa
      if (h < Ag.ini) return { onde: 'fora' };
      if (Ag.vai != null && h >= Ag.vai) return { onde: 'fora' };
      let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i];
        if (i > 0) {                                                   // a caminhada do lugar anterior até este
          const ant = Ag.L[i - 1][0];
          if (ant !== id) { const R = rotaEntre(ant, id); const dur = R ? R.dur : 0; if (h < t + dur) return { onde: 'anda', R, k: dur ? (h - t) / dur : 1, de: ant, para: id }; t += dur; }
        }
        const fim = Math.max(ate, t + 0.25);                            // chegou atrasada: fica pelo menos 15 min
        if (h < fim) return { onde: id, desde: t, ate: fim };
        t = fim;
      }
      return { onde: 'casa' };
    }
    function roupaDe(e) { const j = JU(), E = j.encontro; if (E && !E.feito && E.dia === dia() && dd().hora >= 18.0) return 'encontro'; return e.onde === 'corre' || (e.onde === 'anda' && (e.para === 'corre' || e.de === 'corre')) ? 'corre' : e.onde === 'sintetico' || e.onde === 'embaixa' ? 'bola' : 'dia'; }

    // ================================================================ o boneco dela
    function ator(roupa, cena) {
      if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { pararEmbaixa(M.A, true); soltarLivro(M.A); liberarAssento(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const R = ROUPAS[roupa] || ROUPAS.dia, A = api.criarNPCFixo(api.apJulia(), true, R[0], R[1]);
      A.tipo = 'julia'; A.rotina = true; A.vel = VEL_J; M.A = A; M.roupa = roupa; api.sumirV(A);
      return A;
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; pararEmbaixa(A, true); soltarLivro(A); liberarAssento(A); A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null; } }
    function soltarLivro(A) { if (A.livro && A.livro.parent) A.livro.parent.remove(A.livro); A.livro = null; }
    function liberarAssento(A) { if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null; }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    // (7.6.14) o lanche na PONTA dos dedos: antes ele ficava dentro do cubo da mão (de 0 a 9 cm para dentro dela). A mão vai do ponto
    //   de encaixe (y 0, a ponta dos dedos) até 16 cm para o cotovelo (y+); agora o lanche fica para fora dos dedos, entrando só
    //   1,5 cm (os dedos segurando). Montado 10 cm acima e descido (o Geo só faz a face de baixo de caixas acima de 5 cm).
    function lancheMesh() { const G = new api.Geo(); G.box(0.13, 0.04, 0.1, '#e8b86a', 0, 0.1, 0); G.box(0.135, 0.025, 0.105, '#7a3a1a', 0, 0.13, 0); G.box(0.13, 0.04, 0.1, '#e8b86a', 0, 0.15, 0); const m = G.malha(api.MAT); m.position.y = -0.1 - 0.075; const g = new THREE.Group(); g.add(m); return g; }

    // ================================================================ todo quadro
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if (M.cena) { esconderZona(); return; }
      M.tAg -= dt; if (M.tAg <= 0) { M.tAg = 1; checarCompromissos(); }
      tickFutsal(dt);
      if (s.dentro) { if (M.A) M.A.andando = false; if (!M.D && carreira() && s.dentro.nome === 'academia' && (M.tAcad = (M.tAcad || 0) - dt) <= 0) { M.tAcad = 2; if (estado().onde === 'academia') entrou('academia', s.dentro); } if (M.D && estado().onde !== 'academia') { try { api.descartarPessoa(M.D); } catch (e) { /* nada */ } M.D = null; } return; }   // (8.0.59) acabou o treino dela na academia
      const e = estado();
      if (tickLinhaJulia(e, dt)) return;                                  // (7.6.18) o ônibus da linha (desce no sábado, sobe no domingo)
      if (e.onde === 'fora' || e.onde === 'casa' || e.onde === 'academia') { some(); return; }   // (8.0.59) na academia: lá dentro (entrou)
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? (e.de === 'onibus' ? 'chega' : e.para === 'onibus' ? 'ponto' : 'anda') : e.onde;
      if (A.fala) { A.andando = false; return; }
      if (A.ondeAtual !== e.onde) {                                       // mudou de lugar: larga o que estava fazendo
        A.ondeAtual = e.onde; pararEmbaixa(A, true); soltarLivro(A); liberarAssento(A); A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null;
        if (A.lanche) { if (A.lanche.parent) A.lanche.parent.remove(A.lanche); A.lanche = null; } chao(A);
      }
      if (e.onde === 'anda') {
        pararEmbaixa(A, true); soltarLivro(A); liberarAssento(A); A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null;
        if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL_J, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa; A.vel = VEL_J;
        // dentro de casa (o começo/fim da rota): some atrás da parede
        const Pc = portaAvo(); if (Pc && Math.hypot(A.x - Pc.dentro.x, A.z - Pc.dentro.z) < 0.5) { some(); }
        return;
      }
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (e.onde === 'corre') {                                         // as voltas no lago (3 m/s)
        const dist = (s.dados.hora - e.desde) / api.H_POR_S * 3.0, p = pontoTrilha(dist);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = true; A.vel = 3.0; A.poseFn = null;
        return;
      }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      if (e.onde === 'embaixa' || e.onde === 'sintetico') {
        A.x = L0.x; A.z = L0.z; A.y = api.altura(A.x, A.z); A.yawAlvo = L0.yaw; A.andando = false;
        if (!A.emb) comecarEmbaixa(A, null, 2.0); A.emb.t += dt;
        return;
      }
      if (e.onde === 'estuda') {                                         // sentada na grama com o caderno
        if (!A.sentado) { sentarEm(A, L0.x, L0.z, L0.yaw, 0.17, api.altura(L0.x, L0.z)); A.chao = true; }
        if (!A.livro) { A.livro = livroMesh(); A.m.raiz.add(A.livro); }
        A.poseFn = poseEstuda; return;
      }
      if (e.onde === 'lanche') {
        const a = L0.a; if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; A.andando = false; return; } api.sentarAtor(A, a); A.assentoUsado = a; }
        if (!A.lanche) A.lanche = naPonta(A, 'D', lancheMesh());
        A.comendo = Math.sin((A.t || 0) * 0.45) > -0.3 ? 1 : 0; return;
      }
      if (e.onde === 'pordosol') { const a = L0.a; if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; A.yawAlvo = 0; A.andando = false; return; } api.sentarAtor(A, a); A.assentoUsado = a; } return; }
      if (e.onde === 'onibus') { const a = L0.a; if (a && !A.sentado && (!a.ocupado || a.ocupado === A)) { api.sentarAtor(A, a); A.assentoUsado = a; return; } if (!A.sentado) { A.x = L0.x; A.z = L0.z; A.yawAlvo = L0.yaw; A.andando = false; } return; }
      if (e.onde === 'varanda') { A.x = L0.x; A.z = L0.z; A.yawAlvo = L0.yaw; A.andando = false; return; }
    }

    // ================================================================ (7.6.18) O ÔNIBUS DA LINHA (o do cidade.js)
    //   Sábado de manhã: o ônibus chega um pouco antes; na hora ela desce pela porta e vai até o ponto (de lá, a agenda de sempre).
    //   Domingo à tarde: ela espera no ponto; quando ele para e abre a porta, ela anda até lá e entra. Atrasado, ela continua esperando.
    //   Sem ônibus (o jogador longe, dentro de algum lugar, a hora pulou), a agenda de sempre.
    function viagensLinha() {
      const Ag = agendaDoDia(); if (!Ag) return [];
      const out = [], ult = Ag.L[Ag.L.length - 1];
      if (Ag.L[0][0] === 'onibus') out.push({ quem: 'julia', tipo: 'desce', h: Ag.ini });
      if (Ag.vai != null && ult[0] === 'onibus') out.push({ quem: 'julia', tipo: 'sobe', h: ult[1] });
      return out;
    }
    function passoAte(A, alvo, dt) {                                      // anda reto até o alvo (true: chegou) · o jogador na frente: espera
      const dx = alvo.x - A.x, dz = alvo.z - A.z, d = Math.hypot(dx, dz), J = S().jog;
      if (d < 0.08) { A.andando = false; return true; }
      const p = Math.min(d, VEL_J * 0.8 * dt), nx = A.x + dx / d * p, nz = A.z + dz / d * p;
      if (J && !J.sentado && Math.hypot(J.x - nx, J.z - nz) < 0.55 && (J.x - A.x) * dx + (J.z - A.z) * dz > 0) { A.andando = false; return false; }   // (8.0.13) só espera o jogador em pé e na frente (sentado no banco atrás dela, ela travava)
      A.x = nx; A.z = nz; A.y = api.altura(nx, nz); A.yawAlvo = Math.atan2(-dz, dx); A.andando = true; A.correndo = false; A.vel = VEL_J * 0.8;
      return false;
    }
    function tickLinhaJulia(e, dt) {
      const Lh = api.linha; if (!Lh) return false;
      const V = viagensLinha(); if (!V.length) return false;
      const h = dd().hora, n = dia(), L0 = lugar('onibus');
      if (M.noOnibus === n + ':s' && e.onde === 'onibus') { some(); return true; }   // já entrou: vai dentro dele
      for (const p of V) {
        if (p.tipo === 'sobe') {
          const k = n + ':s'; if (M.subiu === k || h < p.h - 0.45 || h >= p.h + 0.7) continue;
          if (!(e.onde === 'onibus' || M.entrando || (h >= p.h - 0.1 && (e.onde === 'fora' || (e.onde === 'casa' && M.A && !M.A.oculto && M.A.ondeAtual === 'onibus'))))) continue;   // (8.0.13) a agenda já passou para 'casa' mas ela está no ponto (ou indo para a porta): continua no embarque
          const st = Lh.estado('julia', 'sobe', p.h), vis = M.A && !M.A.oculto;
          if ((st === 'feito' || st === 'foi' || st === null) && !M.entrando) { if (st !== null || h >= p.h) M.subiu = k; continue; }
          if (e.onde !== 'onibus' && !vis) { M.subiu = k; continue; }
          const A = ator(roupaDe({ onde: 'onibus' })); if (A.oculto) return false;
          Lh.esperando('julia', 'sobe', p.h); A.ctx = 'ponto';
          if (A.fala) { A.andando = false; return true; }
          if (M.entrando || st === 'parado') {
            if (!M.entrando) { M.entrando = true; A.ondeAtual = 'onibus'; A.poseFn = null; A.gesto = null; if (A.sentado) { liberarAssento(A); levantarAtor(A, L0.x, L0.z); } }   // (8.0.13) levanta do banco antes de ir até a porta
            if (passoAte(A, Lh.porta(), dt)) { some(); M.entrando = false; M.subiu = k; M.noOnibus = k; Lh.feito('julia', 'sobe', p.h); }
            return true;
          }
          if (e.onde === 'onibus') return false;                          // no horário: em pé no ponto (a agenda de sempre)
          A.ondeAtual = 'onibus'; if (!A.sentado) { A.x = L0.x; A.z = L0.z; A.yawAlvo = L0.yaw; } A.andando = false;   // atrasou: continua esperando (sentada, se já estava)
          return true;
        }
        if (p.tipo === 'desce') {
          const k = n + ':d'; if (M.desceu === k || h < p.h - 0.3 || h >= p.h + 0.7) continue;
          if (e.onde !== 'onibus') { if (M.descendo) { M.descendo = false; M.desceu = k; } continue; }
          if (M.descendo) {
            const A = M.A; if (!A || A.oculto) { M.descendo = false; M.desceu = k; continue; }
            if (A.fala) { A.andando = false; return true; }
            if (passoAte(A, L0, dt)) { M.descendo = false; M.desceu = k; }
            return true;
          }
          const st = Lh.estado('julia', 'desce', p.h);
          if (st === 'vem') { some(); return true; }                      // ainda dentro do ônibus (ele está chegando)
          if (st === 'parado') {
            const A = ator(roupaDe(e)), D = Lh.porta();
            api.surgirV(A, D.x, D.z, Math.atan2(-(L0.z - D.z), L0.x - D.x)); registrarFala(A);
            A.ondeAtual = 'onibus'; A.ctx = 'chega'; M.descendo = true; Lh.feito('julia', 'desce', p.h);
            return true;
          }
          M.desceu = k;
        }
      }
      if (M.entrando) M.entrando = false;
      return false;
    }

    // ================================================================ CONVERSAR (fim de semana)
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return;
      const A = M.A, j = JU(), hoje = dia(), h = dd().hora;
      if (A && !A.oculto && !A.fala) {
        const E = j.encontro && !j.encontro.feito && j.encontro.dia === hoje ? j.encontro : null;
        const encAgora = E && h >= E.hora - 0.25 && h < E.hora + 2;
        if (encAgora && (E.lugar === 'lanche' && A.ctx === 'lanche' || E.lugar === 'sintetico' && A.ctx === 'sintetico')) v.push({ x: A.x, z: A.z, r: 2.2, txt: T(TX.encontrar), fn: () => encontro(E), y: 2.6, pri: true });
        else if (A.ctx === 'sintetico' && j.convite50 && j.convite50.dia === hoje && !j.cena50) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: cena50, y: 2.6, pri: true });
        else if (A.ctx === 'varanda' && j.convite100 && j.convite100.dia === hoje && !j.cena100) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: cena100, y: 2.6, pri: true });
        else v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar(A.ctx || 'anda', A), y: A.sentado ? 2.0 : 2.7, pri: true });
      }
      // os encontros que começam na porta da casa da avó (o 3º e os seguintes)
      const E = j.encontro && !j.encontro.feito && j.encontro.dia === hoje ? j.encontro : null, Pc = portaAvo();
      if (E && Pc && (E.lugar === 'lago' || E.lugar === 'role') && h >= E.hora - 0.25 && h < E.hora + 2) v.push({ x: Pc.rua.x, z: Pc.rua.z, r: 1.8, txt: T(TX.buscar), fn: () => encontro(E), y: 2.8, pri: true });
      if (M.F && !M.F.oculto && !M.F.via && !M.F.fala) v.push({ x: M.F.x, z: M.F.z, r: 2.0, txt: T(TX.falar), fn: () => conversarFutsal(M.F), y: 2.7, pri: true });
    }
    function alvosDentro(v) {                                            // (a casa da avó não abre) · (8.0.59) a Júlia na academia, no modo carreira
      const A = M.D; if (!A || A.oculto || A.fala || M.cena || !v) return;
      v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar('academia', A), y: 2.7, pri: true });
    }
    function entrou(nome, R) {
      if (nome !== 'academia' || !carreira() || M.D || estado().onde !== 'academia' || !R || !R.entrada) return;
      const e0 = R.entrada, fx = Math.cos(e0.yaw || 0), fz = -Math.sin(e0.yaw || 0), col = R.col || [];
      const livre = (x, z) => !col.some((c) => x > c.x0 - 0.45 && x < c.x1 + 0.45 && z > c.z0 - 0.45 && z < c.z1 + 0.45);
      let p = null;
      for (const [f, l] of [[2.4, 1.3], [2.4, -1.3], [3.2, 1.6], [3.2, -1.6], [1.8, 1.8], [1.8, -1.8], [4.0, 0]]) { const x = e0.x + fx * f - fz * l, z = e0.z + fz * f + fx * l; if (livre(x, z)) { p = { x, z }; break; } }
      if (!p) return;
      const Rp = ROUPAS.corre, A = api.criarNPCFixo(api.apJulia(), true, Rp[0], Rp[1]);
      A.x = p.x; A.z = p.z; A.y = 0; A.yaw = A.yawAlvo = yawPara(e0.x - p.x, e0.z - p.z); A.tipo = 'cena'; M.D = A; registrarFala(A);
    }
    function saiu(nome) { if (M.D) { try { api.descartarPessoa(M.D); } catch (e) { /* nada */ } M.D = null; } void nome; }
    const txg = (k) => { const i = String(k).indexOf('|'); return i < 0 ? T(k) : T(fem() ? k.slice(i + 1) : k.slice(0, i)); };
    // as chaves com "|" (masculino|feminino) também precisam da tradução de cada lado
    function regGenero(k, tr) { const i = k.indexOf('|'); if (i < 0) return; const m = k.slice(0, i), f = k.slice(i + 1); if (typeof I18N === 'undefined') return; if (!I18N[m]) I18N[m] = tr.map((t) => String(t).split('|')[0]); if (!I18N[f]) I18N[f] = tr.map((t) => { const q = String(t).split('|'); return q[1] || q[0]; }); }
    for (const L of Object.values(PAPOS)) for (const Q of L) for (const o of Q.ops) for (const k of o) if (typeof k === 'string' && k.includes('|') && I18N[k]) regGenero(k, I18N[k]);   // (7.6.17) a resposta pode ser lista ou função
    async function conversar(ctx, A) {
      const s = S(), d = dd(), J = s.jog, j = JU(), f = api.fut();
      registrarFala(A); A.fala = true;
      const vira = !A.sentado && ctx !== 'corre'; if (vira) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const embAntes = A.emb; if (A.emb) { A.poseFn = null; }
      try {
        // ainda não se conhecem (nunca foi ao racha): ela se apresenta
        if (!f.conheceJulia) {
          await fala('julia', T(INTRO_FDS));
          const r0 = await Escolha.mostrar(T(INTRO_FDS), [Tgf('Prazer, Júlia! Eu sou {0}.', api.nomeJog()), T('Melhor da roda? Quero ver isso.'), T('Tá, tá. Sai da frente que eu quero passar.')]);
          f.conheceJulia = true;
          if (r0 === 2) { await api.falaGrossa('julia', 'julia', T('Tá, tá. Sai da frente que eu quero passar.'), T('Nossa, que simpatia. Passa, então.')); return; }
          await fala('jog', r0 === 1 ? T('Melhor da roda? Quero ver isso.') : Tgf('Prazer, Júlia! Eu sou {0}.', api.nomeJog()));
          api.papoAmizade('julia', 2); return;                            // (8.18.0) as apresentações são a conversa (os 2 corações): o resto fica para a próxima
        }
        // a 1ª conversa de fim de semana: ela conta que passa a maior parte dos fins de semana aqui (e a casa da avó entra no mapa)
        if (!j.fdsOi) { j.fdsOi = true; for (const l of PRIMEIRA) await fala('julia', T(l)); api.revelarCasaNPC('avoJulia'); }
        const ab = api.falaAmizade('julia');
        if (ab && ab.est === 'corte') { if (ab.l) await fala('julia', ab.l); return; }
        // o "oi" do momento (um por momento por dia)
        const k = dia() + ':' + ctx, vistos = d.juliaOi || (d.juliaOi = {});
        if (ab && ab.l) await fala('julia', ab.l);
        else if (!vistos[k] && OI[ctx]) { vistos[k] = 1; for (const q of Object.keys(vistos)) if (!q.startsWith(dia() + ':')) delete vistos[q]; const L = OI[ctx]; await fala('julia', T(L[dia() % L.length])); }
        else if (j.namorando && await api.relOrigem('julia')) { /* (8.1.8) a conversa de quem começou como amante */ }
        else if (j.namorando) await fala('julia', T(pk([X('Oi, meu bem. Veio me ver ou veio ver a bola?', 'Hi, babe. Did you come to see me or the ball?', 'Hola, mi amor. ¿Viniste a verme a mí o a la pelota?', 'Ciao, tesoro. Sei venuto a vedere me o la palla?', 'Salut, mon cœur. Tu viens me voir moi ou le ballon ?'), X('Olha quem apareceu! Senti sua falta, tá? Não espalha.', 'Look who showed up! I missed you, okay? Don’t spread it around.', '¡Mira quién apareció! Te extrañé, ¿sí? No lo cuentes.', 'Guarda chi si vede! Mi sei mancato, ok? Non dirlo in giro.', 'Regarde qui voilà ! Tu m’as manqué, d’accord ? Ne le répète pas.')])));
        const ops = [['papo', T(TX.conversar)]];
        const val = api.Amizade.valor('julia');
        if (api.fsal().convidado && !j.futsal) ops.push(['futsal', T(TX.futsal)]);
        if (api.relPode('julia') && val >= 50 && !j.fechou && !(j.encontro && !j.encontro.feito)) ops.push(['sair', T(TX.sair)]);
        if (api.relPode('julia') && val >= 100 && j.cena100 && !j.namorando) ops.push(['namoro', T(TX.namoro)]);
        if (j.namorando && api.relTermina()) ops.push(['terminar', api.relTxt()]);   // (8.1.8) terminar por conta própria (relacoes.js)
        api.opcoesExtra('julia', ops);                                        // (8.11.0) chamar para o terreiro e, no Natal, dar o presente (passeio.js, festasVila.js)
        ops.push(['tchau', T(TX.tchau)]);
        const r = await Escolha.mostrar(T(TX.oQue), ops.map((o) => o[1])); Dialogo.esconder();
        const op = (ops[r] || [])[0];
        if (op === 'terminar') { await api.relTerminar('julia'); return; }
        if (await api.opExtra(op, 'julia', A)) return;
        if (op === 'papo') await papo(ctx);
        else if (op === 'futsal') await convidarFutsal();
        else if (op === 'sair') await chamarSair();
        else if (op === 'namoro') { A.fala = false; await pedirNamoro(A); return; }
      } finally {
        Dialogo.esconder(); A.fala = false; if (embAntes && A.emb) A.poseFn = poseEmbaixa;
        api.gravar(d.ponto || 'chegada');
      }
    }
    async function papo(ctx) {
      const d = dd(), us = d.juliaPapoFds || (d.juliaPapoFds = {});
      if (await api.recusaPapo('julia')) return;
      const L = PAPOS[ctx] || (ctx === 'academia' ? PAPOS.corre : PAPOS.anda), i = (us[ctx] | 0) % L.length; us[ctx] = (us[ctx] | 0) + 1;
      const Q = L[i];
      await fala('julia', T(Q.p));
      const r = await Escolha.mostrar(T(Q.p), Q.ops.map((o) => txg(o[0])).concat([T(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa('julia', 'julia', T(Q.c[0]), T(Q.c[1])); return; }
      const R = Q.ops[r] || Q.ops[0]; await fala('jog', txg(R[0]));
      let rs = typeof R[1] === 'function' ? R[1](JU()) : R[1]; if (!Array.isArray(rs)) rs = [rs];   // (7.6.17) a resposta pode ter várias falas
      for (const x of rs) await fala('julia', txg(x));
      api.papoAmizade('julia', 2);
    }

    // ================================================================ O FUTSAL DO BIEL (30 corações)
    async function convidarFutsal() {
      const j = JU();
      await fala('jog', T(X('A galera do Biel joga futsal toda terça e quinta. Bora jogar com a gente?', 'Biel’s crew plays futsal every Tuesday and Thursday. Want to play with us?', 'La gente de Biel juega futsal todos los martes y jueves. ¿Juegas con nosotros?', 'Il gruppo di Biel gioca a calcetto ogni martedì e giovedì. Giochi con noi?', 'La bande de Biel joue au futsal chaque mardi et jeudi. Tu joues avec nous ?')));
      if (api.Amizade.valor('julia') < 30) { await fala('julia', T(X2('Hm... me chama quando a gente for mais próximo. Eu não jogo com qualquer um, não.', 'Hm... me chama quando a gente for mais próxima. Eu não jogo com qualquer uma, não.', 'Hm... ask me when we’re closer. I don’t play with just anyone.', 'Mm... invítame cuando seamos más cercanos. No juego con cualquiera.|Mm... invítame cuando seamos más cercanas. No juego con cualquiera.', 'Mm... chiedimelo quando saremo più amici. Non gioco con chiunque.|Mm... chiedimelo quando saremo più amiche. Non gioco con chiunque.', 'Hm... propose-moi quand on sera plus proches. Je ne joue pas avec n’importe qui.'))); return; }
      await fala('julia', T(X('Terça e quinta? Eu venho direto da faculdade. Avisa o Biel que agora o time dele tem uma camisa 10 de verdade.', 'Tuesday and Thursday? I’ll come straight from college. Tell Biel his team now has a real number 10.', '¿Martes y jueves? Vengo directo de la facultad. Avísale a Biel que ahora su equipo tiene una diez de verdad.', 'Martedì e giovedì? Vengo dritta dall’università. Di’ a Biel che ora la sua squadra ha un vero numero 10.', 'Mardi et jeudi ? Je viens direct de la fac. Dis à Biel que son équipe a maintenant une vraie numéro 10.')));
      j.futsal = true; api.mariposa('jogo', 'julia'); api.gravar(dd().ponto || 'chegada');
    }
    // terça e quinta: ela chega de fora e espera do lado do Biel (e vai embora quando o futsal acaba)
    function tickFutsal() {
      const s = S(), j = JU(); if (s.dentro) return;
      const F = api.fsal(), jogou = F.jogouDia === dia(), quer = !!j.futsal && !!api.horaFutsalHoje() && api.bielNaHora() && !jogou;
      if (quer && !M.F && s.modo === 'livre') {
        const A = api.criarNPCFixo(api.apJulia(), true, ROUPAS.bola[0], ['#1f7a4d', '#1c1c1f', '#f2f2ee', '#f2f2ee']); A.tipo = 'parado'; A.rotina = true; M.F = A;
        const x = api.BIEL.x + 1.15, z = api.BIEL.z - 0.55; A.x = x; A.z = z; A.y = api.altura(x, z); A.yaw = A.yawAlvo = Math.PI / 2;
        if (Math.hypot(s.jog.x - x, s.jog.z - z) < 75) api.chegarDeFora(A, x, z, Math.PI / 2, 1.9);
      } else if (!quer && M.F && s.modo === 'livre' && !M.F.indoEmbora) { const A = M.F; api.irEmbora(A, null, 1.9, () => { if (M.F === A) M.F = null; }); }
      const A = M.F; if (A && !A.via && !A.fala && s.modo === 'livre') A.yawAlvo = Math.hypot(s.jog.x - A.x, s.jog.z - A.z) < 4 ? yawPara(s.jog.x - A.x, s.jog.z - A.z) : Math.PI / 2;
    }
    async function conversarFutsal(A) {
      registrarFala(A); A.fala = true;
      try { await fala('julia', T(pk(OI.futsal))); } finally { Dialogo.esconder(); A.fala = false; }
    }

    // ================================================================ CHAMAR PARA SAIR (50) — sempre sábado às 19h
    const ORDEM_ENC = ['lanche', 'sintetico', 'lago'];
    function proximoSabado() { const hoje = dia(), d = ds(), k = (5 - d + 7) % 7 || (dd().hora < 18.0 ? 0 : 7); return hoje + k; }
    async function chamarSair() {
      const j = JU(), n = j.encontros | 0, lugarE = ORDEM_ENC[n] || 'role'; let diaE = semP(proximoSabado(), 18.25, 21);
      let outroE = false; const pulouJogo = M.pulou, diaJogo = M.pulouDia;
      for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(diaE, 18.25, 21, 'julia'); q++) { outroE = true; diaE = semP(diaE + 7, 18.25, 21); }   // (8.0.12) nem em cima de outro encontro marcado
      M.pulou = pulouJogo; M.pulouDia = diaJogo;
      const hoje = diaE === dia();   // (7.6.21) nem dia de jogo
      await fala('jog', T(X('Ei... bora sair um dia desses? Só nós dois.', 'Hey... want to go out one of these days? Just the two of us.', 'Oye... ¿salimos un día de estos? Solo nosotros dos.', 'Ehi... usciamo uno di questi giorni? Solo noi due.', 'Dis... on sort un de ces jours ? Juste nous deux.')));
      { const pr = await api.relPorta('julia'); if (pr === false || (pr === 'velha' && ((api.namorandoLucia && api.namorandoLucia()) || (api.namorandoJoao && api.namorandoJoao()) || (api.namorandoCadu && api.namorandoCadu())))) { M.pulou = false; return; } }   // (8.1.8) já namora outra pessoa: ela pergunta antes
      if (j.namorando) await fala('julia', T(X('Namorada sua não precisa de convite, mas eu gosto quando você chama.', 'Your girlfriend doesn’t need an invitation, but I like it when you ask.', 'Tu novia no necesita invitación, pero me gusta cuando me invitas.', 'La tua ragazza non ha bisogno di inviti, ma mi piace quando me lo chiedi.', 'Ta copine n’a pas besoin d’invitation, mais j’aime bien quand tu demandes.')));
      else if (n === 0) await fala('julia', T(X('Tá me chamando pra um encontro? ...Tá bom. Mas eu escolho o lugar e você paga.', 'Are you asking me on a date? ...Fine. But I pick the place and you pay.', '¿Me estás invitando a una cita? ...Está bien. Pero yo elijo el lugar y tú pagas.', 'Mi stai chiedendo un appuntamento? ...Va bene. Ma il posto lo scelgo io e paghi tu.', 'Tu m’invites à un rendez-vous ? ...D’accord. Mais je choisis l’endroit et c’est toi qui paies.')));
      else await fala('julia', T(X('De novo? Tá gostando, hein. ...Eu também.', 'Again? You’re enjoying this, huh. ...So am I.', '¿Otra vez? Te está gustando, ¿eh? ...A mí también.', 'Di nuovo? Ti piace, eh. ...Anche a me.', 'Encore ? Ça te plaît, hein. ...Moi aussi.')));
      const LUG = {
        lanche: X('Sábado, 19h, no lanche do seu Valdemar. O melhor podrão da cidade. Não se atrasa.', 'Saturday, 7 PM, at Mr. Valdemar’s snack bar. Best loaded sandwich in town. Don’t be late.', 'Sábado, 19h, en el puesto del señor Valdemar. El mejor sándwich de la ciudad. No llegues tarde.', 'Sabato, alle 19, al chiosco del signor Valdemar. Il miglior panino della città. Non fare tardi.', 'Samedi, 19 h, au snack de monsieur Valdemar. Le meilleur sandwich de la ville. Ne sois pas en retard.'),
        sintetico: X('Sábado, 19h, no sintético. Leva coragem: tem desafio de embaixadinha.', 'Saturday, 7 PM, at the turf pitch. Bring your courage: there’s a keepy-up challenge.', 'Sábado, 19h, en la cancha sintética. Trae coraje: hay desafío de toques.', 'Sabato, alle 19, al sintetico. Porta il coraggio: c’è una sfida di palleggi.', 'Samedi, 19 h, au synthétique. Apporte ton courage : il y a un défi de jongles.'),
        lago: X('Sábado, 19h, me busca na casa da vó. E vem de tênis: a gente vai correr no lago de noite.', 'Saturday, 7 PM, pick me up at Grandma’s. And wear sneakers: we’re running at the lake at night.', 'Sábado, 19h, búscame en casa de la abuela. Y ven con zapatillas: vamos a correr en el lago de noche.', 'Sabato, alle 19, passami a prendere da nonna. E vieni con le scarpe da ginnastica: andiamo a correre al lago di sera.', 'Samedi, 19 h, viens me chercher chez mamie. Et viens en baskets : on va courir au lac la nuit.'),
        role: X('Sábado, 19h, me busca na casa da vó. O resto a gente inventa.', 'Saturday, 7 PM, pick me up at Grandma’s. We’ll make up the rest.', 'Sábado, 19h, búscame en casa de la abuela. Lo demás lo inventamos.', 'Sabato, alle 19, passami a prendere da nonna. Il resto lo inventiamo.', 'Samedi, 19 h, viens me chercher chez mamie. Le reste, on l’invente.'),
      };
      await fala('julia', T(LUG[lugarE]));
      if (M.pulou) await fala('julia', api.avisoSemanaComJogo(M.pulouDia));        // (7.6.21) essa semana tem jogo: é na seguinte
      if (outroE && api.avisoOutroEncontro) await fala('julia', api.avisoOutroEncontro(diaE));   // (8.0.12) pulou por causa de outro encontro: diz o dia
      if (hoje) await fala('julia', T(X('Sábado é hoje, tá? Então hoje!', 'Saturday is today, okay? So tonight!', 'El sábado es hoy, ¿eh? ¡Entonces hoy!', 'Sabato è oggi, eh? Quindi stasera!', 'Samedi, c’est aujourd’hui, hein ? Donc ce soir !')));
      j.encontro = { lugar: lugarE, dia: diaE, hora: 19, feito: false }; api.mariposa('encontro', 'julia'); api.gravar(dd().ponto || 'chegada'); mostrarMissaoJ();
    }
    function textoMissao(E) {
      const M2 = { lanche: X('Missão: sábado às 19h, encontro com a Júlia no lanche do seu Valdemar.', 'Mission: Saturday at 7 PM, date with Júlia at Mr. Valdemar’s snack bar.', 'Misión: sábado a las 19h, cita con Júlia en el puesto del señor Valdemar.', 'Missione: sabato alle 19, appuntamento con Júlia al chiosco del signor Valdemar.', 'Mission : samedi à 19 h, rendez-vous avec Júlia au snack de monsieur Valdemar.'),
        sintetico: X('Missão: sábado às 19h, encontro com a Júlia no sintético.', 'Mission: Saturday at 7 PM, date with Júlia at the turf pitch.', 'Misión: sábado a las 19h, cita con Júlia en la cancha sintética.', 'Missione: sabato alle 19, appuntamento con Júlia al sintetico.', 'Mission : samedi à 19 h, rendez-vous avec Júlia au synthétique.'),
        lago: X('Missão: sábado às 19h, buscar a Júlia na casa da avó dela.', 'Mission: Saturday at 7 PM, pick up Júlia at her grandma’s house.', 'Misión: sábado a las 19h, buscar a Júlia en casa de su abuela.', 'Missione: sabato alle 19, passare a prendere Júlia a casa di sua nonna.', 'Mission : samedi à 19 h, aller chercher Júlia chez sa grand-mère.') };
      return T(M2[E.lugar] || M2.lago) + (api.diaMissao ? api.diaMissao(E) : '');
    }
    function mostrarMissaoJ() {
      const s = S(), j = JU(), E = j.encontro; if (!E || E.feito) return;
      if (!s.missao || /Júlia/.test(s.missao)) { s.missao = textoMissao(E); api.mostrarMissao(); }
      if (E.dia === dia()) { const L0 = E.lugar === 'lanche' ? lugar('lanche') : E.lugar === 'sintetico' ? lugar('sintetico') : (portaAvo() || {}).rua; if (L0) api.definirMarca(L0.x, L0.z); }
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
    // os compromissos: o encontro (o bolo), as mensagens das cenas dos 50 e dos 100
    function checarCompromissos() {
      const s = S(), j = JU(), d = dd(), hoje = dia(), h = d.hora;
      if (s.modo !== 'livre' || document.getElementById('nmChat')) return;
      const E = j.encontro;
      if (E && !E.feito && (E.dia < hoje || (E.dia === hoje && h >= E.hora + 1.2))) { j.encontro = null; return void boloJulia(); }
      if (E && !E.feito && E.dia === hoje && h > E.hora - 2 && !(s.missao && /Júlia/.test(s.missao))) mostrarMissaoJ();
      if (M.ultMsg > performance.now() - 15000) return;
      if (remarcarJogos(j, [['convite50', 'cena50', 9.3, 11.6], ['convite100', 'cena100', 11.3, 14.2]], nomeJ(), () => api.gravar(d.ponto || 'chegada'))) return;   // (7.6.21)
      const val = api.Amizade.valor('julia'), dSem = ds();
      // a cena dos 50: a mensagem chega num dia de semana; o encontro é no sábado de manhã, no sintético
      if (!j.cena50 && val >= 50 && (!j.convite50 || j.convite50.dia < hoje || (j.convite50.dia === hoje && h >= 11.6)) && dSem <= 4 && h >= 9 && h < 21) {
        if (j.convite50 && !j.cena50) api.Amizade.somar('julia', -10);          // não apareceu: ela reclama e marca de novo
        const voltou = !!j.convite50; M.pulou = false; let nC = semP(hoje + (5 - dSem), 9.3, 11.6); { let pj = M.pulou; for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(nC, 9.3, 11.6, 'julia50'); q++) { nC = semP(nC + 7, 9.3, 11.6); pj = pj || M.pulou; } M.pulou = pj; M.pulouDia = nC; } j.convite50 = { dia: nC }; M.ultMsg = performance.now(); api.gravar(d.ponto || 'chegada');
        api.mensagemCelular(nomeJ(), voltou ? T(X('Eu te esperei no sábado, viu? Treinei sozinha. Mas tudo bem, te dou outra chance.', 'I waited for you on Saturday, you know? I trained alone. But fine, I’ll give you another chance.', 'Te esperé el sábado, ¿eh? Entrené sola. Pero bueno, te doy otra oportunidad.', 'Ti ho aspettato sabato, sai? Mi sono allenata da sola. Ma va bene, ti do un’altra possibilità.', 'Je t’ai attendu samedi, tu sais ? Je me suis entraînée seule. Mais bon, je te laisse une autre chance.')) : T(X('Sábado, 10h, no sintético. Preciso de você pra um treino. É sério.', 'Saturday, 10 AM, at the turf pitch. I need you for a training session. I mean it.', 'Sábado, 10h, en la cancha sintética. Te necesito para un entrenamiento. En serio.', 'Sabato, alle 10, al sintetico. Ho bisogno di te per un allenamento. Sul serio.', 'Samedi, 10 h, au synthétique. J’ai besoin de toi pour un entraînement. C’est sérieux.')),
          T(X('Não se atrasa.', 'Don’t be late.', 'No llegues tarde.', 'Non fare tardi.', 'Ne sois pas en retard.')) + avisoP());
        return;
      }
      // a cena dos 100: almoço de domingo com a avó
      if (j.cena50 && !j.cena100 && val >= 100 && (!j.convite100 || j.convite100.dia < hoje || (j.convite100.dia === hoje && h >= 14.2)) && dSem <= 4 && h >= 9 && h < 21) {
        if (j.convite100 && !j.cena100) api.Amizade.somar('julia', -10);
        M.pulou = false; let nC = semP(hoje + (6 - dSem), 11.3, 14.2); { let pj = M.pulou; for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(nC, 11.3, 14.2, 'julia100'); q++) { nC = semP(nC + 7, 11.3, 14.2); pj = pj || M.pulou; } M.pulou = pj; M.pulouDia = nC; } j.convite100 = { dia: nC }; M.ultMsg = performance.now(); api.gravar(d.ponto || 'chegada');
        api.mensagemCelular(nomeJ(), T(X('A vó Nazaré quer te conhecer. Domingo, meio-dia, almoço lá em casa.', 'Grandma Nazaré wants to meet you. Sunday, noon, lunch at our place.', 'La abuela Nazaré quiere conocerte. Domingo, mediodía, almuerzo en casa.', 'Nonna Nazaré vuole conoscerti. Domenica, mezzogiorno, pranzo a casa.', 'Mamie Nazaré veut te rencontrer. Dimanche, midi, déjeuner à la maison.')),
          T(X2('E eu tenho uma notícia. Vem com fome.', 'E eu tenho uma notícia. Vem com fome!', 'And I have news. Come hungry.', 'Y tengo una noticia. Ven con hambre.', 'E ho una notizia. Vieni affamato.|E ho una notizia. Vieni affamata!', 'Et j’ai une nouvelle. Viens le ventre vide.')) + avisoP());
      }
      // a missão da manhã de sábado / do almoço de domingo
      if (j.convite50 && j.convite50.dia === hoje && !j.cena50 && h >= 7 && h < 11.6 && !(s.missao && /Júlia/.test(s.missao))) { s.missao = T(X('Missão: treinar com a Júlia no sintético às 10h.', 'Mission: train with Júlia at the turf pitch at 10 AM.', 'Misión: entrenar con Júlia en la cancha sintética a las 10h.', 'Missione: allenarti con Júlia al sintetico alle 10.', 'Mission : t’entraîner avec Júlia au synthétique à 10 h.')); api.mostrarMissao(); const L0 = lugar('sintetico'); if (L0) api.definirMarca(L0.x, L0.z); }
      if (j.convite100 && j.convite100.dia === hoje && !j.cena100 && h >= 9 && h < 14.2 && !(s.missao && /Júlia/.test(s.missao))) { s.missao = T(X('Missão: almoço na casa da avó da Júlia ao meio-dia.', 'Mission: lunch at Júlia’s grandma’s house at noon.', 'Misión: almuerzo en casa de la abuela de Júlia al mediodía.', 'Missione: pranzo a casa della nonna di Júlia a mezzogiorno.', 'Mission : déjeuner chez la grand-mère de Júlia à midi.')); api.mostrarMissao(); const Pc = portaAvo(); if (Pc) api.definirMarca(Pc.rua.x, Pc.rua.z); api.revelarCasaNPC('avoJulia'); }
    }
    function boloJulia() {
      const j = JU(), s = S(); j.bolos = (j.bolos | 0) + 1; api.Amizade.somar('julia', -20); api.mariposa('lembra', 'julia');   // (8.16.0) no segundo bolo, nunca mais
      if (j.bolos >= 2) j.fechou = true;
      if (s.missao && /Júlia/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      try { if (typeof Espectros !== 'undefined') Espectros.mover('tranquilo', -15, 'deu bolo na Júlia'); } catch (e) { /* ok */ }
      M.ultMsg = performance.now(); api.gravar(dd().ponto || 'chegada');
      api.mensagemCelular(nomeJ(), j.fechou ? T(X('De novo? Esquece. Não marco mais nada com você.', 'Again? Forget it. I’m not making plans with you anymore.', '¿Otra vez? Olvídalo. No quedo más contigo.', 'Di nuovo? Lascia perdere. Non prendo più appuntamenti con te.', 'Encore ? Laisse tomber. Je ne prévois plus rien avec toi.'))
        : T(X('Valeu pelo bolo. Nem a minha avó me deixa esperando assim.', 'Thanks for standing me up. Not even my grandma keeps me waiting like that.', 'Gracias por el plantón. Ni mi abuela me hace esperar así.', 'Grazie per il bidone. Nemmeno mia nonna mi fa aspettare così.', 'Merci pour le lapin. Même ma grand-mère ne me fait pas attendre comme ça.')));
    }

    // ================================================================ AS CENAS
    // a Júlia da cena (roupa do momento), o jogador e a câmera
    function juliaDaCena(roupa) { const A = ator(roupa || 'encontro', true); if (A.oculto) { api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); } registrarFala(A); A.tipo = 'cena'; return A; }
    function zerarCabeca(A) { const m = A && A.m; if (m && m.cabeca) { m.cabeca.rotation.x = 0; m.cabeca.rotation.y = 0; m.cabeca.rotation.z = 0; if (m.cabecaLigada) usarCabeca(m, 0); } if (m && m.corpo) { endireitarTronco(A); m.corpo.rotation.x = 0; m.corpo.position.z = 0; } A.nmTilt = false; A.olhaY = 0; }
    // sentada, encostando no ombro de quem está do lado: o tronco inclina de LADO (rotation.x) e a cabeça deita (A.ombro = { k, lado })
    function poseOmbro(A, m) {
      const O = A.ombro; if (!O) return; const k = O.k;
      inclinarTronco(A, O.lado * 0.22 * k, 0.1 * k);                               // só o tronco (do quadril para cima); as pernas ficam no banco
      if (m.cabeca) { usarCabeca(m, -0.04 * k || -0.001); m.cabeca.rotation.x = O.lado * 0.2 * k; }
      for (const b of [m.bracoE, m.bracoD]) { b.rotation.z = 0.45; b.rotation.x = -O.lado * 0.22 * k; usarCotovelo(b, 0, 0.5); }   // os braços ficam junto do corpo dela (no colo dela, não no dele)
    }
    // o tronco num grupo próprio, com o pivô no quadril: tudo do corpo menos as pernas passa para ele enquanto ela inclina
    function inclinarTronco(A, th, desce) {
      const m = A.m; if (!m || !m.corpo) return; const hq = 0.66 * (A.opt && A.opt.escala || 1);
      if (!m._gT) { const G = new THREE.Group(); G.position.set(0, hq, 0); for (const c of m.corpo.children.slice()) if (c !== m.pernaE && c !== m.pernaD) { m.corpo.remove(c); c.position.y -= hq; G.add(c); } m.corpo.add(G); m._gT = G; }
      m._gT.rotation.x = th; m._gT.position.y = hq - (desce || 0);   // e afunda um pouco (encolhida no banco: a cabeça fica abaixo da orelha dele)
    }
    function endireitarTronco(A) { const m = A && A.m, G = m && m._gT; if (!G) return; const hq = 0.66 * (A.opt && A.opt.escala || 1); for (const c of G.children.slice()) { G.remove(c); c.position.y += hq; m.corpo.add(c); } m.corpo.remove(G); m._gT = null; }
    // a cabeça virada para quem está do lado (A.olhaY), por cima da pose de sentado / comendo
    function poseOlha(A, m) { if (m.cabeca) { usarCabeca(m, -0.03); m.cabeca.rotation.y = A.olhaY || 0; } }
    // o seu Valdemar na cena do balcão: a câmera fica do lado de dentro, onde ele trabalha (o braço dele entrava colado na lente). Ele some
    //   dessa câmera e só aparece no plano de fora (por trás dos dois), quando fala; no fim volta ao normal
    function valdemarCena() {
      const s = S(), V = s.valdemar; if (!V || V.oculto) return { ver: () => {}, V: null };
      const ver = (sim) => { if (sim) { s.meus.add(V.m); if (V.blob) V.blob.visible = true; } else { s.meus.delete(V.m); if (V.blob) V.blob.visible = false; } };
      ver(false); M.restauraV = () => { ver(true); M.restauraV = null; };
      return { ver, V };
    }
    function animar(ms, fn) { return new Promise((ok) => { const t0 = performance.now(); const p = () => { const k = Math.min(1, (performance.now() - t0) / ms); fn(k); if (k < 1 && M.cena) requestAnimationFrame(p); else { fn(1); ok(); } }; requestAnimationFrame(p); }); }
    function soltarCena(A) { if (!A) return; zerarCabeca(A); pararEmbaixa(A, true); soltarLivro(A); liberarAssento(A); A.tipo = 'julia'; A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null; if (A.lanche) { if (A.lanche.parent) A.lanche.parent.remove(A.lanche); A.lanche = null; } }
    const somarJ = (n) => api.Amizade.somar('julia', n);
    async function escolher(titulo, ops) { const r = await Escolha.mostrar(titulo, ops); return r; }
    // a despedida na porta da casa da avó (abraço · beijo com 60 corações ou namorando · toca aqui)
    async function despedida(A, mudo) {
      const s = S(), J = s.jog, Pc = portaAvo(), j = JU(); if (!Pc) return;
      const fx = Pc.frente.x, fz = Pc.frente.z, sg = Pc.s;
      A.x = fx - 0.5; A.z = fz; chao(A); J.x = fx + 0.5; J.z = fz; chao(J); J.rota = null;
      A.yaw = A.yawAlvo = yawPara(1, sg * 0.75); J.yaw = J.yawAlvo = yawPara(-1, sg * 0.75);
      const lz = luz(0xffd9a0, 0.7, 8, Pc.C.x, 2.7, Pc.C.z + sg * 0.6), lf = luz(0xffe6c4, 0.85, 10, fx + 0.6, 2.9, fz + sg * 3.4);   // a varanda e a luz da rua na frente deles
      cam({ px: fx, py: 1.75, pz: fz + sg * 4.4, tx: fx, ty: 0.95, tz: fz });
      zona(fx, fz, 14); await preto(false, 800); await esperar(300);
      const podeBeijo = !!j.namorando || api.relPode('julia') && api.Amizade.valor('julia') >= (api.BEIJO_MIN || 60);
      const r = await escolher(T(TX.comoDespede), [T(TX.abracar), T(TX.beijar), T(TX.toca)]);
      A.yaw = A.yawAlvo = 0; J.yaw = J.yawAlvo = Math.PI;
      let beijou = false;
      if (r === 0) { A.x = fx - api.ABRACO_D / 2; J.x = fx + api.ABRACO_D / 2; A.z = fz + 0.13; J.z = fz - 0.13; A.gesto = J.gesto = 'abraco'; await esperar(2200); }
      else if (r === 1 && podeBeijo) { const bd = api.BEIJO_D || 0.66; A.x = fx - bd / 2; J.x = fx + bd / 2; A.gesto = J.gesto = 'beijo'; api.coracoes(fx, 1.75, fz); api.mariposa('beijo', 'julia'); await esperar(2500); beijou = true; api.relBeijo('julia'); }
      else if (r === 1) {
        A.yaw = A.yawAlvo = yawPara(1, sg * 0.75); J.yaw = J.yawAlvo = yawPara(-1, sg * 0.75);
        await fala('julia', T(X2('Opa, calma lá, artilheiro. Uma coisa de cada vez.', 'Opa, calma lá, artilheira. Uma coisa de cada vez.', 'Whoa, easy there, striker. One thing at a time.', 'Epa, tranquilo, goleador. Una cosa a la vez.|Epa, tranquila, goleadora. Una cosa a la vez.', 'Ehi, calma, bomber. Una cosa alla volta.', 'Hé, doucement, buteur. Une chose à la fois.|Hé, doucement, buteuse. Une chose à la fois.'))); Dialogo.esconder();
        A.x = fx - 0.45; J.x = fx + 0.45; A.yaw = A.yawAlvo = 0; J.yaw = J.yawAlvo = Math.PI; A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300);
      } else { A.x = fx - 0.45; J.x = fx + 0.45; A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300); A.gesto = J.gesto = 'ri'; await esperar(800); }
      A.gesto = J.gesto = null; A.x = fx - 0.5; J.x = fx + 0.5; A.z = J.z = fz; A.yawAlvo = yawPara(1, sg * 0.75); J.yawAlvo = yawPara(-1, sg * 0.75);
      if (!mudo) {
        if (j.namorando) await fala('julia', T(X('Boa noite, amor. Sonha com gol, tá? Comigo também.', 'Good night, love. Dream about goals, okay? About me too.', 'Buenas noches, amor. Sueña con goles, ¿sí? Conmigo también.', 'Buonanotte, amore. Sogna gol, ok? E anche me.', 'Bonne nuit, mon amour. Rêve de buts, d’accord ? Et de moi aussi.')));
        else if (beijou) await fala('julia', T(X('...Boa noite. E não conta pro Caio, senão ele não para de zoar.', '...Good night. And don’t tell Caio, or he’ll never stop teasing.', '...Buenas noches. Y no se lo cuentes a Caio, si no, no para de burlarse.', '...Buonanotte. E non dirlo a Caio, sennò non smette più di prenderci in giro.', '...Bonne nuit. Et ne le dis pas à Caio, sinon il ne va pas arrêter de se moquer.')));
        else await fala('julia', T(X('Valeu pela noite. Foi... legal. Bem legal, na verdade.', 'Thanks for tonight. It was... nice. Really nice, actually.', 'Gracias por esta noche. Fue... lindo. Muy lindo, en realidad.', 'Grazie per la serata. È stato... bello. Davvero bello, a dire il vero.', 'Merci pour la soirée. C’était... sympa. Vraiment sympa, en fait.')));
        Dialogo.esconder();
      }
      A.gesto = 'acena'; await esperar(1000); A.gesto = null;
      await andar(A, [[Pc.C.x, Pc.C.z + sg * 0.25], [Pc.dentro.x, Pc.dentro.z]], 1.3);
      some(); if (lz.parent) lz.parent.remove(lz); if (lf.parent) lf.parent.remove(lf);
    }
    // ---- o encontro marcado (o lugar decide a cena)
    async function encontro(E) {
      if (M.cena) return; const j = JU();
      E.feito = true; j.encontros = (j.encontros | 0) + 1; api.gravar('chegada');
      const s = S(); if (s.missao && /Júlia/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      try {
        if (E.lugar === 'lanche') await encontroLanche();
        else if (E.lugar === 'sintetico') await encontroSintetico();
        else if (E.lugar === 'lago') await encontroLago();
        else await encontroRole();
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } await preto(false, 200); }
      finally { soltarCena(M.A); const J = S().jog; J.gesto = null; J.poseFn = null; zerarCabeca(J); pararEmbaixa(J, true); J.sentado = false; J.chao = false; api.gravar(dd().ponto || 'chegada'); terminar(); }
    }
    // 1º: o LANCHE DO SEU VALDEMAR (ela sentada na banqueta; os dois comendo o podrão)
    async function encontroLanche() {
      comecar(); const s = S(), J = s.jog, A = juliaDaCena('encontro'), B = banquetas();
      const aA = B[B.length - 1], aJ = B[B.length - 2]; if (!aA || !aJ) throw new Error('sem banquetas');
      await preto(true, 500);
      soltarCena(A); A.tipo = 'cena'; sentarEm(A, aA.x, aA.z, aA.yaw, aA.h); sentarEm(J, aJ.x, aJ.z, aJ.yaw, aJ.h);
      const mx = (aA.x + aJ.x) / 2, mz = aA.z;
      luz(0xffe2b0, 1.3, 7, mx, 2.5, mz + 0.4);                          // a lâmpada do balcão (é de noite)
      const camBalcao = { px: mx + 0.1, py: 1.8, pz: mz + 2.5, tx: mx, ty: 1.02, tz: mz - 0.25 };
      A.yaw = A.yawAlvo = aA.yaw - 0.42; J.yaw = J.yawAlvo = aJ.yaw + 0.5; zona(mx, mz, 12);   // virados um para o outro (o corpo e a cabeça)   // de dentro do balcão, olhando os dois
      A.olhaY = -0.22; J.olhaY = 0.3; A.poseFn = poseOlha; J.poseFn = poseOlha;   // três quartos: o rosto dela de frente para a câmera
      const Vc = valdemarCena();
      cam(camBalcao);
      await preto(false, 700); await esperar(300);
      const oi = T(X('Achei que você ia amarelar!', 'I thought you were going to chicken out!', '¡Pensé que te ibas a acobardar!', 'Pensavo che ti saresti tirato indietro!', 'Je croyais que tu allais te dégonfler !'));
      await fala('julia', oi);
      const quieto = X2('(Ficar quieto)', '(Ficar quieta)', '(Stay quiet)', '(Quedarte callado)|(Quedarte callada)', '(Restare in silenzio)', '(Rester silencieux)|(Rester silencieuse)');
      const r0 = await escolher(oi, [T(X('Eu nunca amarelo.', 'I never chicken out.', 'Yo nunca me acobardo.', 'Io non mi tiro mai indietro.', 'Je ne me dégonfle jamais.')), T(X('Eu não perderia isso por nada.', 'I wouldn’t miss this for anything.', 'No me lo perdería por nada.', 'Non me lo perderei per niente al mondo.', 'Je ne raterais ça pour rien au monde.')), T(quieto)]);
      if (r0 === 0) { await fala('jog', T('Eu nunca amarelo.')); await fala('julia', T(X('Hm. Veremos no desafio de pênalti, um dia.', 'Hm. We’ll see at the penalty challenge, someday.', 'Mm. Ya veremos en el desafío de penales, algún día.', 'Mm. Lo vedremo alla sfida ai rigori, un giorno.', 'Hm. On verra au défi des penaltys, un jour.'))); }
      else if (r0 === 1) { await fala('jog', T('Eu não perderia isso por nada.')); await fala('julia', T(X('Ah, para... assim eu fico sem graça. Mentira, não fico. Mas gostei.', 'Oh, stop... you’ll make me blush. Kidding, I don’t blush. But I liked that.', 'Ay, para... así me da vergüenza. Mentira, no me da. Pero me gustó.', 'Dai, smettila... mi fai arrossire. Scherzo, non arrossisco. Ma mi è piaciuto.', 'Arrête... tu vas me faire rougir. Je rigole, je ne rougis pas. Mais j’ai aimé.'))); somarJ(3); }
      else await fala('julia', T(X2('Tímido, é? No campo você não é assim.', 'Tímida, é? No campo você não é assim.', 'Shy, huh? You’re not like that on the pitch.', '¿Tímido, eh? En la cancha no eres así.|¿Tímida, eh? En la cancha no eres así.', 'Timido, eh? In campo non sei così.|Timida, eh? In campo non sei così.', 'Timide, hein ? Sur le terrain, tu n’es pas comme ça.')));
      // o seu Valdemar serve (o plano de fora: os dois de costas, ele atrás do balcão)
      if (Vc.V) { Vc.ver(true); const V = Vc.V; cam({ px: mx + 0.5, py: 1.75, pz: mz - 2.2, tx: (V.x + mx) / 2, ty: 1.3, tz: V.z }); }
      await fala('val', T(X('Dois podrões caprichados! Um pra artilheira e um pra visita.', 'Two loaded sandwiches! One for the striker and one for the guest.', '¡Dos sándwiches bien cargados! Uno para la goleadora y otro para la visita.', 'Due panini abbondanti! Uno per la bomber e uno per l’ospite.', 'Deux sandwichs bien garnis ! Un pour la buteuse et un pour l’invité.')));
      const nb = []; for (const a of [aA, aJ]) { const g = new THREE.Group(); g.add(lancheMesh()); g.position.set(a.x, 1.05, a.z + 0.62); prop(g); nb.push(g); }   // os podrões no balcão
      Dialogo.esconder(); await esperar(900); if (Vc.V) { Vc.ver(false); cam(camBalcao); } for (const g of nb) if (g.parent) g.parent.remove(g);
      A.lanche = naPonta(A, 'D', lancheMesh()); J.lancheCena = naPonta(J, 'D', lancheMesh()); A.comendo = 1; J.comendo = 1; await esperar(1400);
      const q1 = T(X('Pergunta séria, e a resposta decide se tem segundo encontro: Messi, Cristiano ou Marta?', 'Serious question, and the answer decides if there’s a second date: Messi, Cristiano or Marta?', 'Pregunta seria, y la respuesta decide si hay segunda cita: ¿Messi, Cristiano o Marta?', 'Domanda seria, e la risposta decide se c’è un secondo appuntamento: Messi, Cristiano o Marta?', 'Question sérieuse, et la réponse décide s’il y a un deuxième rendez-vous : Messi, Cristiano ou Marta ?'));
      A.comendo = 0; await fala('julia', q1);
      const r1 = await escolher(q1, ['Messi', 'Cristiano', 'Marta', T(X('Futebol feminino nem conta.', 'Women’s football doesn’t even count.', 'El fútbol femenino ni cuenta.', 'Il calcio femminile non conta.', 'Le foot féminin, ça ne compte même pas.'))]);
      if (r1 === 3) { await api.falaGrossa('julia', 'julia', T('Futebol feminino nem conta.'), T(X('Conta mais que o seu, com certeza. ...Come o seu lanche aí, vai.', 'It counts more than yours, that’s for sure. ...Just eat your sandwich.', 'Cuenta más que el tuyo, seguro. ...Cómete tu sándwich, anda.', 'Conta più del tuo, poco ma sicuro. ...Mangia il tuo panino, va’.', 'Ça compte plus que le tien, c’est sûr. ...Mange ton sandwich, va.'))); }
      else {
        // (7.6.17) ela não é "fã da Marta porque é mulher": o ídolo dela é o Cristiano, pela força de vontade
        if (r1 === 2) {
          { const j = JU(); j.marta = (j.marta | 0) + 1; }   // a conversa "Marta ou Pelé?" lembra disso
          await fala('jog', 'Marta.');
          await fala('julia', T(X('Hm. Tá querendo ganhar ponto comigo só porque eu sou mulher, né? Aí vem com esse papinho de Marta...', 'Hm. Trying to score points with me just because I’m a woman, huh? So you come at me with this Marta line...', 'Mm. Quieres ganar puntos conmigo solo porque soy mujer, ¿no? Y vienes con ese cuento de Marta...', 'Mm. Vuoi guadagnare punti con me solo perché sono una donna, eh? E te ne esci con questa storia di Marta...', 'Hm. Tu veux marquer des points avec moi juste parce que je suis une femme, hein ? Et tu me sors ce petit discours sur Marta...')));
          A.gesto = 'ri'; await esperar(700); A.gesto = null;
          await fala('julia', T(X('Relaxa, a Marta é gigante. Seis vezes a melhor do mundo, ninguém discute. Mas o meu é o Cristiano.', 'Relax, Marta is huge. Six times the best in the world, nobody argues with that. But mine is Cristiano.', 'Tranquilo, Marta es enorme. Seis veces la mejor del mundo, nadie lo discute. Pero el mío es Cristiano.', 'Calma, Marta è enorme. Sei volte la migliore al mondo, nessuno lo discute. Ma il mio è Cristiano.', 'Détends-toi, Marta est immense. Six fois la meilleure du monde, personne ne le conteste. Mais le mien, c’est Cristiano.')));
          somarJ(1);
        } else if (r1 === 1) {
          await fala('jog', 'Cristiano.');
          await fala('julia', T(X('Opa. Essa eu respeito.', 'Oh. That one I respect.', 'Epa. Esa la respeto.', 'Oh. Questa la rispetto.', 'Oh. Celle-là, je la respecte.')));
          somarJ(2);
        } else {
          await fala('jog', 'Messi.');
          await fala('julia', T(X('Messi é um gênio, não tem o que falar. Mas o meu é o Cristiano.', 'Messi is a genius, nothing to say about that. But mine is Cristiano.', 'Messi es un genio, no hay nada que decir. Pero el mío es Cristiano.', 'Messi è un genio, niente da dire. Ma il mio è Cristiano.', 'Messi est un génie, rien à dire. Mais le mien, c’est Cristiano.')));
          somarJ(1);
        }
        await fala('julia', T(X('O Messi nasceu com aquilo no pé. O Cristiano foi lá e construiu: chegava antes de todo mundo, ia embora depois de todo mundo. Dom eu não escolho. Força de vontade, sim.', 'Messi was born with it in his feet. Cristiano went and built it: first to arrive, last to leave. I don’t get to choose talent. Willpower, I do.', 'Messi nació con eso en el pie. Cristiano fue y lo construyó: llegaba antes que todos, se iba después que todos. El don no lo elijo. La fuerza de voluntad, sí.', 'Messi ci è nato, con quel piede. Cristiano se l’è costruito: arrivava prima di tutti, andava via dopo tutti. Il talento non lo scelgo. La forza di volontà sì.', 'Messi est né avec ça dans le pied. Cristiano, lui, l’a construit : le premier arrivé, le dernier parti. Le don, je ne le choisis pas. La volonté, si.')));
        const q1b = T(X('E você? Nasceu sabendo ou ralou pra chegar onde tá?', 'What about you? Born with it, or did you grind to get where you are?', '¿Y tú? ¿Naciste sabiendo o te rompiste el lomo para llegar adonde estás?', 'E tu? Talento naturale o hai sgobbato per arrivare dove sei?', 'Et toi ? Talent naturel, ou tu as galéré pour en arriver là ?'));
        await fala('julia', q1b);
        const talento = T(X2('Sempre fui bom. Nem sei o que é ralar.', 'Sempre fui boa. Nem sei o que é ralar.', 'I’ve always been good. I don’t even know what grinding is.', 'Siempre fui bueno. Ni sé lo que es romperse el lomo.|Siempre fui buena. Ni sé lo que es romperse el lomo.', 'Sono sempre stato bravo. Non so nemmeno cosa voglia dire sgobbare.|Sono sempre stata brava. Non so nemmeno cosa voglia dire sgobbare.', 'J’ai toujours été doué. Je ne sais même pas ce que c’est, galérer.|J’ai toujours été douée. Je ne sais même pas ce que c’est, galérer.'));
        const esforco = T(X('Entendo exatamente. Meu primeiro jogo foi um desastre.', 'I get it exactly. My first game was a disaster.', 'Te entiendo perfectamente. Mi primer partido fue un desastre.', 'Ti capisco perfettamente. La mia prima partita è stata un disastro.', 'Je comprends exactement. Mon premier match a été une catastrophe.'));
        const r1b = await escolher(q1b, [talento, esforco]);
        if (r1b === 0) { await fala('jog', talento); await fala('julia', T(X('Nossa. Que sorte. ...E que perigo: no dia que o talento não bastar, você vai ter que aprender a ralar do zero. Aí me chama.', 'Wow. Lucky you. ...And risky: the day talent isn’t enough, you’ll have to learn to grind from scratch. Call me then.', 'Vaya. Qué suerte. ...Y qué peligro: el día que el talento no alcance, vas a tener que aprender a romperte el lomo desde cero. Ahí me llamas.', 'Wow. Che fortuna. ...E che rischio: il giorno che il talento non basterà, dovrai imparare a sgobbare da zero. Allora chiamami.', 'Waouh. Quelle chance. ...Et quel danger : le jour où le talent ne suffira plus, tu devras apprendre à galérer à partir de zéro. Ce jour-là, appelle-moi.'))); }
        else { await fala('jog', esforco); await fala('julia', T(X('Desastre quanto? ...Não, nem conta, eu imagino. No meu primeiro eu fiz gol contra. A vó comemorou mesmo assim.', 'How much of a disaster? ...No, don’t tell me, I can imagine. In my first one I scored an own goal. Grandma celebrated anyway.', '¿Qué tan desastre? ...No, ni me cuentes, me lo imagino. En el mío metí un gol en contra. La abuela lo festejó igual.', 'Quanto disastro? ...No, non dirmelo, me lo immagino. Alla mia prima ho fatto autogol. La nonna ha esultato lo stesso.', 'Catastrophe à quel point ? ...Non, ne raconte pas, j’imagine. Au mien, j’ai marqué contre mon camp. Mamie a fêté quand même.'))); A.gesto = 'ri'; await esperar(900); A.gesto = null; somarJ(2); }
      }
      A.comendo = 1; await esperar(800); A.comendo = 0;
      const q2 = T(X('Sabe qual é o meu sonho? Ser a primeira daqui a jogar num time grande. A cidade inteira assistindo pela TV do bar do Jairo.', 'You know my dream? To be the first one from here to play for a big team. The whole town watching on the TV at Jairo’s bar.', '¿Sabes cuál es mi sueño? Ser la primera de aquí en jugar en un equipo grande. Toda la ciudad mirando por la tele del bar de Jairo.', 'Sai qual è il mio sogno? Essere la prima di qui a giocare in una grande squadra. Tutta la città a guardare sulla TV del bar di Jairo.', 'Tu sais quel est mon rêve ? Être la première d’ici à jouer dans un grand club. Toute la ville qui regarde à la télé du bar de Jairo.'));
      await fala('julia', q2);
      const r2 = await escolher(q2, [T(X('Você vai ser. Eu vou estar no bar torcendo.', 'You will be. I’ll be at the bar cheering.', 'Lo vas a ser. Yo voy a estar en el bar alentando.', 'Lo sarai. Io sarò al bar a fare il tifo.', 'Tu le seras. Je serai au bar à t’encourager.')), T(X('E o que falta pra isso?', 'And what’s missing for that?', '¿Y qué falta para eso?', 'E cosa manca?', 'Et qu’est-ce qui manque pour ça ?')), T(X('Sonha mais um pouco.', 'Keep dreaming.', 'Sigue soñando.', 'Continua a sognare.', 'Continue de rêver.'))]);
      if (r2 === 2) await api.falaGrossa('julia', 'julia', T('Sonha mais um pouco.'), T(X('Vou sonhar, sim. E acordar mais cedo que você pra treinar.', 'I will dream. And wake up earlier than you to train.', 'Voy a soñar, sí. Y a despertarme más temprano que tú para entrenar.', 'Sognerò, sì. E mi sveglierò prima di te per allenarmi.', 'Oui, je vais rêver. Et me lever plus tôt que toi pour m’entraîner.')));
      else if (r2 === 0) { await fala('jog', T('Você vai ser. Eu vou estar no bar torcendo.')); await fala('julia', T(X('Vai mesmo? Então guarda um lugar pra minha avó do seu lado. Ela grita mais que todo mundo.', 'Really? Then save a seat next to you for my grandma. She yells louder than anyone.', '¿De verdad? Entonces guárdale un lugar a mi abuela a tu lado. Grita más que nadie.', 'Davvero? Allora tieni un posto accanto a te per mia nonna. Urla più di tutti.', 'Vraiment ? Alors garde une place à côté de toi pour ma grand-mère. Elle crie plus fort que tout le monde.'))); somarJ(3); }
      else { await fala('jog', T('E o que falta pra isso?')); await fala('julia', T(X('Uma peneira. Uma chance. O resto eu já tenho: treino, teimosia e o podrão do seu Valdemar.', 'A tryout. One chance. I already have the rest: training, stubbornness and Mr. Valdemar’s sandwich.', 'Una prueba. Una oportunidad. Lo demás ya lo tengo: entrenamiento, terquedad y el sándwich del señor Valdemar.', 'Un provino. Un’occasione. Il resto ce l’ho già: allenamento, testardaggine e il panino del signor Valdemar.', 'Une détection. Une chance. Le reste, je l’ai déjà : l’entraînement, l’entêtement et le sandwich de monsieur Valdemar.'))); somarJ(2); }
      Dialogo.esconder(); A.comendo = 1; J.comendo = 1; await esperar(1200);
      await fala('julia', T(X('Bora? Me leva até a casa da vó. Ela fica na janela esperando, então se comporta.', 'Shall we? Walk me to Grandma’s. She waits at the window, so behave.', '¿Vamos? Llévame hasta la casa de la abuela. Ella espera en la ventana, así que pórtate bien.', 'Andiamo? Accompagnami da nonna. Aspetta alla finestra, quindi comportati bene.', 'On y va ? Raccompagne-moi chez mamie. Elle attend à la fenêtre, alors tiens-toi bien.'))); Dialogo.esconder();
      if (J.lancheCena && J.lancheCena.parent) J.lancheCena.parent.remove(J.lancheCena); J.lancheCena = null; J.comendo = 0;
      await preto(true, 800); levantarAtor(A); J.sentado = false; A.poseFn = J.poseFn = null; zerarCabeca(A); zerarCabeca(J); dd().hora = Math.max(dd().hora, 20.4);
      soltarCena(A); A.tipo = 'cena';
      await despedida(A);
    }
    // 2º: o DESAFIO DE EMBAIXADINHAS NO SINTÉTICO (de noite, com o refletor)
    async function encontroSintetico() {
      comecar(); const s = S(), J = s.jog, A = juliaDaCena('encontro'), P = api.sintetico(); if (!P) throw new Error('sem sintético');
      await preto(true, 600); soltarCena(A); A.tipo = 'cena';
      const F = P.F, cx = F.cx, cz = F.r.z0 + 7.5;                         // dentro do campo, perto do portão
      A.x = cx + 0.9; A.z = cz; chao(A); A.yaw = A.yawAlvo = Math.PI; J.x = cx - 0.9; J.z = cz; chao(J); J.yaw = J.yawAlvo = 0;
      luz(0xfff2d0, 1.6, 16, cx, 6, cz + 1); luz(0xfff2d0, 0.8, 12, cx - 4, 4, cz - 3);
      cam({ px: cx, py: 1.6, pz: cz + 4.2, tx: cx, ty: 0.9, tz: cz }); zona(cx, cz, 22);
      await preto(false, 700); await esperar(300);
      await fala('julia', T(X('Regra do desafio: quem fizer mais embaixadinhas escolhe o próximo encontro. Eu começo.', 'Challenge rules: whoever does more keepy-ups picks the next date. I’ll go first.', 'Reglas del desafío: quien haga más toques elige la próxima cita. Empiezo yo.', 'Regole della sfida: chi fa più palleggi sceglie il prossimo appuntamento. Comincio io.', 'Règle du défi : celui qui fait le plus de jongles choisit le prochain rendez-vous. Je commence.'))); Dialogo.esconder();
      A.yaw = A.yawAlvo = -Math.PI / 2; const Ea = comecarEmbaixa(A, 30, 2.4);
      cam({ px: cx + 0.45, py: 1.5, pz: cz + 3.6, tx: cx + 0.45, ty: 0.85, tz: cz });
      while (Ea.n < 30) { await esperar(100); Ea.t += 0.1; api.aviso(Tf(TX.embaix, Math.min(30, Ea.n))); }
      api.aviso(Tf(TX.embaix, 30)); A.poseFn = null; { const b = Ea.bola; if (b) b.position.set(A.x + Math.cos(A.yaw) * 0.3, A.y + 0.11, A.z - Math.sin(A.yaw) * 0.3); } await esperar(900);   // a bola para no pé (pisada)
      pararEmbaixa(A, false); A.yaw = A.yawAlvo = Math.PI; { const b = Ea.bola; if (b) b.position.set(A.x - 0.3, A.y + 0.11, A.z + 0.08); }   // a bola fica parada no pé dela enquanto ela fala
      await fala('julia', T(X('Trinta. E eu parei porque quis. Sua vez!', 'Thirty. And I stopped because I wanted to. Your turn!', 'Treinta. Y paré porque quise. ¡Te toca!', 'Trenta. E mi sono fermata perché ho voluto. Tocca a te!', 'Trente. Et je me suis arrêtée parce que je l’ai voulu. À toi !'))); Dialogo.esconder(); api.aviso(''); pararEmbaixa(A, true);
      // o jogador: o domínio decide quantas ele faz
      let dom = 6; try { const at = api.atributosJogador ? api.atributosJogador() : null; if (at && at.dominio != null) dom = at.dominio; } catch (e) { /* padrão */ }
      const meta = clamp(Math.round(6 + dom * 3 + (Math.random() * 6 - 3)), 4, 45);
      J.yaw = J.yawAlvo = -Math.PI / 2; const Ej = comecarEmbaixa(J, meta, 2.2);
      cam({ px: cx - 0.45, py: 1.5, pz: cz + 3.6, tx: cx - 0.45, ty: 0.85, tz: cz });
      while (Ej.n < meta) { await esperar(100); Ej.t += 0.1; api.aviso(Tf(TX.embaix, Ej.n)); }
      api.aviso(Tf(TX.embaix, meta)); for (let i = 0; i < 12; i++) { await esperar(100); Ej.t += 0.1; }
      pararEmbaixa(J, true); J.yaw = J.yawAlvo = 0; api.aviso('');
      cam({ px: cx, py: 1.6, pz: cz + 4.2, tx: cx, ty: 0.9, tz: cz });
      if (meta > 30) { A.gesto = 'susto'; await fala('julia', T(X2('O QUÊ?! Tá, tá... você é bom. Não se acostuma. Revanche semana que vem.', 'O QUÊ?! Tá, tá... você é boa. Não se acostuma. Revanche semana que vem.', 'WHAT?! Okay, okay... you’re good. Don’t get used to it. Rematch next week.', '¡¿QUÉ?! Vale, vale... eres bueno. No te acostumbres. Revancha la semana que viene.|¡¿QUÉ?! Vale, vale... eres buena. No te acostumbres. Revancha la semana que viene.', 'COSA?! Va bene, va bene... sei bravo. Non abituarti. Rivincita la settimana prossima.|COSA?! Va bene, va bene... sei brava. Non abituarti. Rivincita la settimana prossima.', 'QUOI ?! Bon, bon... tu es doué. Ne t’y habitue pas. Revanche la semaine prochaine.|QUOI ?! Bon, bon... tu es douée. Ne t’y habitue pas. Revanche la semaine prochaine.'))); A.gesto = null; somarJ(4); }
      else { A.gesto = 'ri'; await fala('julia', Tf(X('{0}! Nada mal. Mas trinta é trinta. Eu escolho o próximo encontro.', '{0}! Not bad. But thirty is thirty. I pick the next date.', '¡{0}! Nada mal. Pero treinta es treinta. Yo elijo la próxima cita.', '{0}! Niente male. Ma trenta è trenta. Il prossimo appuntamento lo scelgo io.', '{0} ! Pas mal. Mais trente, c’est trente. C’est moi qui choisis le prochain rendez-vous.'), meta)); A.gesto = null; somarJ(2); }
      Dialogo.esconder();
      // sentados no gramado, olhando o gol vazio
      await preto(true, 500);
      sentarEm(A, cx + 0.42, cz + 0.2, Math.PI / 2, 0.17); A.chao = true; sentarEm(J, cx - 0.42, cz + 0.2, Math.PI / 2, 0.17); J.chao = true;
      cam({ px: cx + 0.15, py: 1.15, pz: cz - 2.4, tx: cx, ty: 0.55, tz: cz + 0.2 });
      await preto(false, 600); await esperar(400);
      const q = T(X('Posso te contar uma coisa que eu não conto pra ninguém? Eu tenho medo de não ser boa o bastante. De chegar numa peneira e travar.', 'Can I tell you something I don’t tell anyone? I’m afraid of not being good enough. Of getting to a tryout and freezing.', '¿Puedo contarte algo que no le cuento a nadie? Tengo miedo de no ser lo bastante buena. De llegar a una prueba y bloquearme.', 'Posso dirti una cosa che non dico a nessuno? Ho paura di non essere abbastanza brava. Di arrivare a un provino e bloccarmi.', 'Je peux te dire un truc que je ne dis à personne ? J’ai peur de ne pas être assez bonne. D’arriver à une détection et de me figer.'));
      await fala('julia', q);
      const r = await escolher(q, [T(X('Você é a melhor jogadora que eu conheço.', 'You’re the best player I know.', 'Eres la mejor jugadora que conozco.', 'Sei la giocatrice più forte che conosca.', 'Tu es la meilleure joueuse que je connaisse.')), T(X('Se travar, lembra de hoje. Você fez trinta rindo.', 'If you freeze, remember tonight. You did thirty while laughing.', 'Si te bloqueas, acuérdate de hoy. Hiciste treinta riéndote.', 'Se ti blocchi, ricordati di stasera. Ne hai fatti trenta ridendo.', 'Si tu te figes, souviens-toi de ce soir. Tu en as fait trente en riant.')), T(X('Todo mundo trava. Você não é especial.', 'Everyone freezes. You’re not special.', 'Todo el mundo se bloquea. No eres especial.', 'Tutti si bloccano. Non sei speciale.', 'Tout le monde se fige. Tu n’as rien de spécial.'))]);
      if (r === 2) await api.falaGrossa('julia', 'julia', T('Todo mundo trava. Você não é especial.'), T(X('...Valeu pela sinceridade. Eu acho.', '...Thanks for the honesty. I guess.', '...Gracias por la sinceridad. Supongo.', '...Grazie per la sincerità. Credo.', '...Merci pour l’honnêteté. Je suppose.')));
      else { await fala('jog', r ? T('Se travar, lembra de hoje. Você fez trinta rindo.') : T('Você é a melhor jogadora que eu conheço.')); A.gesto = 'timida'; await fala('julia', T(X('...Você fala umas coisas que desmontam a minha defesa, sabia? Isso não é justo.', '...You say things that break down my defense, you know? That’s not fair.', '...Dices cosas que me desarman la defensa, ¿sabías? Eso no es justo.', '...Dici cose che mi smontano la difesa, sai? Non è giusto.', '...Tu dis des choses qui démontent ma défense, tu sais ? C’est pas juste.'))); A.gesto = null; somarJ(4); }
      Dialogo.esconder(); await esperar(500);
      await preto(true, 800); levantarAtor(A); J.sentado = false; J.chao = false; dd().hora = Math.max(dd().hora, 20.6);
      soltarCena(A); A.tipo = 'cena';
      await despedida(A);
    }
    // 3º: A CORRIDA NO LAGO DE NOITE e o deque oeste (os pés para fora, as estrelas)
    async function encontroLago() {
      comecar(); const s = S(), J = s.jog, A = juliaDaCena('corre'), Pc = portaAvo(); if (!Pc) throw new Error('sem casa');
      soltarCena(A); A.tipo = 'cena';
      // na porta: ela sai pronta para correr
      A.x = Pc.frente.x - 0.5; A.z = Pc.frente.z; chao(A); J.x = Pc.frente.x + 0.5; J.z = Pc.frente.z; chao(J);
      A.yaw = A.yawAlvo = yawPara(1, Pc.s * 0.75); J.yaw = J.yawAlvo = yawPara(-1, Pc.s * 0.75);
      const lz = luz(0xffd9a0, 1.3, 9, Pc.C.x, 2.6, Pc.C.z + Pc.s * 0.6);
      cam({ px: Pc.frente.x, py: 1.75, pz: Pc.frente.z + Pc.s * 4.4, tx: Pc.frente.x, ty: 0.95, tz: Pc.frente.z });
      await preto(false, 600);
      await fala('julia', T(X('Tênis amarrado? Duas voltas no lago e depois eu te mostro o meu lugar secreto.', 'Sneakers tied? Two laps around the lake and then I’ll show you my secret spot.', '¿Zapatillas atadas? Dos vueltas al lago y después te muestro mi lugar secreto.', 'Scarpe allacciate? Due giri del lago e poi ti mostro il mio posto segreto.', 'Baskets lacées ? Deux tours du lac et après je te montre mon endroit secret.'))); Dialogo.esconder();
      await preto(true, 700); if (lz.parent) lz.parent.remove(lz);
      // correndo lado a lado na trilha
      dd().hora = Math.max(dd().hora, 19.6);
      const p0 = pontoTrilha(20), p1 = pontoTrilha(34);
      const fx = p1.x - p0.x, fz = p1.z - p0.z, n = Math.hypot(fx, fz) || 1, rx = -fz / n * 0.75, rz = fx / n * 0.75;
      A.x = p0.x + rx; A.z = p0.z + rz; J.x = p0.x; J.z = p0.z; chao(A); chao(J); A.yaw = A.yawAlvo = J.yaw = J.yawAlvo = yawPara(fx, fz);
      // a câmera acompanha os dois correndo (de lado, um pouco à frente)
      const lx0 = api.LAGO.cx - p0.x, lz0 = api.LAGO.cz - p0.z, ld = Math.sign((rx * lx0 + rz * lz0)) || 1, ox = -rx / 0.75 * ld, oz = -rz / 0.75 * ld;   // o lado de FORA do lago
      const segue = () => { const cx = (A.x + J.x) / 2, cz = (A.z + J.z) / 2; cam({ px: cx + fx / n * 4.6 + ox * 1.2, py: 3.3, pz: cz + fz / n * 4.6 + oz * 1.2, tx: cx - ox * 0.5, ty: 0.7, tz: cz - oz * 0.5 }); };
      zona((p0.x + p1.x) / 2, (p0.z + p1.z) / 2, 26);
      segue(); await preto(false, 600);
      let correndo = true; const loop = () => { if (!correndo || !M.cena) return; segue(); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      await Promise.all([andar(A, [[p1.x + rx, p1.z + rz]], 2.9), andar(J, [[p1.x, p1.z]], 2.9)]);
      correndo = false;
      await fala('julia', T(X('Ufa... você aguentou. Tô impressionada. Um pouquinho.', 'Phew... you kept up. I’m impressed. A little.', 'Uf... aguantaste. Estoy impresionada. Un poquito.', 'Uff... hai tenuto il passo. Sono colpita. Un pochino.', 'Ouf... tu as tenu le rythme. Je suis impressionnée. Un petit peu.'))); Dialogo.esconder();
      // o deque oeste: sentados na ponta, os pés para fora, a lua
      await preto(true, 800);
      const D = api.DEQUE_OESTE, zM = (D.z0 + D.z1) / 2, xP = D.x1 - 0.38, bs = bancoDeque();
      for (const a of bs) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null;
      if (bs.length >= 2) { sentarEm(A, bs[0].x, bs[0].z, bs[0].yaw, bs[0].h, 0); sentarEm(J, bs[1].x, bs[1].z, bs[1].yaw, bs[1].h, 0); }
      else { sentarEm(A, xP, zM - 0.35, 0, D.y + 0.5, 0); sentarEm(J, xP, zM + 0.35, 0, D.y + 0.5, 0); }
      luz(0xffd9a0, 0.9, 7, xP - 1.2, 1.4, zM); luz(0x9fb8ff, 0.5, 30, xP + 14, 10, zM);
      const lua = new THREE.Mesh(api.guardar(new THREE.CircleGeometry(4, 20)), api.guardar(new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }))); lua.position.set(xP - 60, 12, zM - 6); lua.lookAt(xP, 1, zM); prop(lua);
      cam({ px: xP + 2.9, py: 1.6, pz: zM + 1.0, tx: xP - 0.2, ty: 1.0, tz: zM - 0.05 }); zona(xP, zM, 18);
      await preto(false, 900); await esperar(600);
      await fala('julia', T(X('Ninguém vem pro deque de noite. Eu venho quando a saudade aperta.', 'Nobody comes to the dock at night. I come when I miss home.', 'Nadie viene al muelle de noche. Yo vengo cuando aprieta la nostalgia.', 'Nessuno viene sul pontile di notte. Io ci vengo quando mi manca casa.', 'Personne ne vient sur le ponton la nuit. Moi, j’y viens quand j’ai le cafard.')));
      const q = T(X('Saudade da minha mãe. Ela foi trabalhar longe quando eu era pequena. A vó me criou. Eu jogo pelas duas.', 'Missing my mom. She went to work far away when I was little. Grandma raised me. I play for both of them.', 'Extraño a mi mamá. Se fue a trabajar lejos cuando yo era chica. La abuela me crió. Juego por las dos.', 'Mi manca mia mamma. È andata a lavorare lontano quando ero piccola. Mi ha cresciuta la nonna. Gioco per tutte e due.', 'Ma mère me manque. Elle est partie travailler loin quand j’étais petite. Mamie m’a élevée. Je joue pour elles deux.'));
      await fala('julia', q);
      const r = await escolher(q, [T(X('Elas devem ter muito orgulho de você.', 'They must be very proud of you.', 'Deben de estar muy orgullosas de ti.', 'Devono essere molto orgogliose di te.', 'Elles doivent être très fières de toi.')), T(X2('Obrigado por me contar isso.', 'Obrigada por me contar isso.', 'Thank you for telling me this.', 'Gracias por contarme esto.', 'Grazie per avermelo detto.', 'Merci de me raconter ça.')), T(X('Todo mundo tem problema. Supera.', 'Everyone has problems. Get over it.', 'Todo el mundo tiene problemas. Supéralo.', 'Tutti hanno problemi. Fattene una ragione.', 'Tout le monde a des problèmes. Passe à autre chose.'))]);
      if (r === 2) await api.falaGrossa('julia', 'julia', T('Todo mundo tem problema. Supera.'), T(X('...Eu sei. Esquece que eu falei.', '...I know. Forget I said anything.', '...Lo sé. Olvida que lo dije.', '...Lo so. Dimentica quello che ho detto.', '...Je sais. Oublie ce que j’ai dit.')));
      else { await fala('jog', r ? T(fem() ? 'Obrigada por me contar isso.' : 'Obrigado por me contar isso.') : T('Elas devem ter muito orgulho de você.')); await fala('julia', T(X('...Você é a primeira pessoa daqui pra quem eu conto isso. Não faz eu me arrepender, tá?', '...You’re the first person here I’ve told this to. Don’t make me regret it, okay?', '...Eres la primera persona de aquí a la que le cuento esto. No hagas que me arrepienta, ¿sí?', '...Sei la prima persona di qui a cui lo racconto. Non farmene pentire, ok?', '...Tu es la première personne d’ici à qui je raconte ça. Ne me le fais pas regretter, d’accord ?'))); somarJ(5);
        if ((api.relPode('julia') && api.Amizade.valor('julia') >= (api.BEIJO_MIN || 60)) || JU().namorando) {   // (8.2.3) só depois dos 18 do jogador
          const x0 = A.x, z0 = A.z, dx = J.x - x0, dz = J.z - z0, lado = Math.sign(dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw)) || 1;
          A.ombro = { k: 0, lado }; A.poseFn = poseOmbro;
          const vai = (k) => { A.ombro.k = k; };   // inclina no lugar (o tronco e a cabeça)
          await animar(1100, vai); api.coracoes((A.x + J.x) / 2, 1.45, (A.z + J.z) / 2); await esperar(1700); await animar(1500, (k) => vai(1 - k));
          A.poseFn = null; A.ombro = null; A.x = x0; A.z = z0; endireitarTronco(A); zerarCabeca(A); } }
      Dialogo.esconder(); await esperar(500);
      await preto(true, 900); levantarAtor(A); J.sentado = false; J.gesto = null; dd().hora = Math.max(dd().hora, 21.2);
      limparProps(); soltarCena(A); A.tipo = 'cena';
      await despedida(A);
    }
    // 4º em diante: O ROLÊ (sem falas): o podrão, a embaixadinha embaixo do poste da praça, a volta para casa
    async function encontroRole() {
      comecar(); const s = S(), J = s.jog, A = juliaDaCena('encontro'), B = banquetas();
      soltarCena(A); A.tipo = 'cena';
      await preto(true, 600);
      const aA = B[B.length - 1], aJ = B[B.length - 2];
      if (aA && aJ) {
        zona(aA.x, aA.z, 12); A.yaw = A.yawAlvo = aA.yaw - 0.42; valdemarCena();
        sentarEm(A, aA.x, aA.z, aA.yaw - 0.42, aA.h); sentarEm(J, aJ.x, aJ.z, aJ.yaw + 0.5, aJ.h); A.olhaY = -0.22; J.olhaY = 0.3; A.poseFn = poseOlha; J.poseFn = poseOlha; A.lanche = naPonta(A, 'D', lancheMesh()); J.lancheCena = naPonta(J, 'D', lancheMesh()); A.comendo = J.comendo = 1;
        const mx = (aA.x + aJ.x) / 2; luz(0xffe2b0, 1.3, 7, mx, 2.5, aA.z + 0.4); cam({ px: mx + 0.1, py: 1.8, pz: aA.z + 2.5, tx: mx, ty: 1.02, tz: aA.z - 0.25 });
        await preto(false, 600); await esperar(2600); A.comendo = 0; A.gesto = 'ri'; J.gesto = 'ri'; await esperar(1300); A.gesto = J.gesto = null;
        await preto(true, 600); if (J.lancheCena && J.lancheCena.parent) J.lancheCena.parent.remove(J.lancheCena); J.lancheCena = null; J.comendo = 0; levantarAtor(A); J.sentado = false; A.poseFn = J.poseFn = null; zerarCabeca(A); zerarCabeca(J); if (M.restauraV) M.restauraV();
        if (A.lanche) { if (A.lanche.parent) A.lanche.parent.remove(A.lanche); A.lanche = null; }
      }
      // a embaixadinha embaixo do poste (a praça)
      const p = PRACA_EMB(); dd().hora = Math.max(dd().hora, 20.3);
      A.x = p.x + 0.7; A.z = p.z; J.x = p.x - 0.7; J.z = p.z; chao(A); chao(J); A.yaw = A.yawAlvo = -Math.PI / 2; J.yaw = J.yawAlvo = -Math.PI / 2;
      luz(0xffe2a0, 1.1, 12, p.x, 3.6, p.z + 2.6); zona(p.x, p.z, 16);   // o poste (de noite)
      cam({ px: p.x, py: 1.4, pz: p.z + 4, tx: p.x, ty: 0.8, tz: p.z });
      A.yaw = A.yawAlvo = -Math.PI / 2 - 0.8; J.yaw = J.yawAlvo = -Math.PI / 2 + 0.8;   // de três quartos, virados um para o outro: o pé subindo aparece
      const Ea = comecarEmbaixa(A, null, 2.2);
      await preto(false, 600); for (let i = 0; i < 30; i++) { await esperar(100); Ea.t += 0.1; }
      pararEmbaixa(A, true); const Ej = comecarEmbaixa(J, 7, 2.2); for (let i = 0; i < 46; i++) { await esperar(100); Ej.t += 0.1; }
      pararEmbaixa(J, true); A.yawAlvo = 0; J.yawAlvo = Math.PI; A.gesto = 'ri'; await esperar(1200); A.gesto = null;
      await preto(true, 700); dd().hora = Math.max(dd().hora, 21.0); limparProps(); soltarCena(A); A.tipo = 'cena';
      await despedida(A, true);
      somarJ(3);
    }
    // ---- A CENA DOS 50: o treino de passes no sintético e a PENEIRA
    const soltar2 = (o) => { if (o && o.parent) o.parent.remove(o); };
    async function cena50() {
      if (M.cena) return; const j = JU(); j.cena50 = 'feita'; api.gravar('chegada');
      const s = S(); if (s.missao && /Júlia/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      comecar(); const J = s.jog, A = juliaDaCena('bola'), P = api.sintetico();
      try {
        soltarCena(A); A.tipo = 'cena';
        await preto(true, 600);
        const F = P.F, cx = F.cx, cz = F.r.z0 + 8.5;
        // (8.2.3) ela está sozinha na quadra fazendo embaixadinha; o jogador entra pelo portão e vem andando
        A.x = cx + 2.2; A.z = cz; chao(A); A.yaw = A.yawAlvo = Math.PI * 0.86; Dr().por(J, P.dentro.x, P.dentro.z, Math.PI); zona(cx, cz, 24);
        const bola = comecarEmbaixa(A, null, 1.9).bola;
        cam({ px: A.x - 1.5, py: 0.55, pz: cz + 2.5, tx: A.x, ty: 0.75, tz: cz, para: { px: cx + 0.6, py: 1.8, pz: cz + 5.2, tx: cx + 0.2, ty: 0.7, tz: cz }, ms: 4200 });   // começa na bola, abre para a quadra
        const vemJ = Dr().andarAte(J, [[cx - 2.2, cz]], 2.4); await preto(false, 700); await vemJ; J.yawAlvo = 0; A.yawAlvo = Math.PI; pararEmbaixa(A, false); A.emb = null; prop(bola); { const y0 = bola.position.y, x0 = bola.position.x, z0 = bola.position.z; await Dr().tween(300, (k) => { bola.position.set(x0 + (A.x - 0.35 - x0) * k, y0 + (0.11 - y0) * k * k, z0 + (A.z - z0) * k); }); }
        await esperar(200);
        await fala('julia', T(X('Você veio! Bora: dez passes de primeira, sem deixar a bola parar. Quem errar paga o açaí.', 'You came! Let’s go: ten first-touch passes, without letting the ball stop. Whoever misses buys the açaí.', '¡Viniste! Vamos: diez pases de primera, sin dejar que la pelota pare. Quien falle paga el açaí.', 'Sei venuto! Forza: dieci passaggi di prima, senza far fermare la palla. Chi sbaglia paga l’açaí.', 'Tu es venu ! Allez : dix passes en une touche, sans laisser le ballon s’arrêter. Celui qui rate paie l’açaí.'))); Dialogo.esconder();
        // os passes: rasteiro, rasteiro, pelo alto, de volta... a câmera corre do lado da bola
        const alt = [0, 0, 0.9, 0, 1.3, 0.5]; Dr().camera((dt, t) => { const bx = cx + (bola.position.x - cx) * 0.55; return { px: bx + 0.5, py: 1.35, pz: cz + 4.3 - Math.min(1, t / 8) * 0.8, tx: bx, ty: 0.72, tz: cz }; }, 0);
        for (let i = 0; i < 6; i++) {
          const de = i % 2 ? J : A, para = i % 2 ? A : J, x0 = de.x + (i % 2 ? 0.35 : -0.35), x1 = para.x + (i % 2 ? -0.35 : 0.35), h = alt[i];
          de.chuteT = 0; for (let k = 0; k < 4; k++) { await esperar(60); de.chuteT += 0.07; }
          de.chuteT = -1; if (h > 0.8) Dr().atuar(para, 'viva', 700);
          await Dr().tween(h ? 900 : 620, (k) => { bola.position.set(x0 + (x1 - x0) * k, 0.11 + Math.sin(k * Math.PI) * h, cz); bola.rotation.z -= 0.3 * (x1 > x0 ? 1 : -1); }, true); await esperar(90);
        }
        Dr().atuar(A, 'punho', 900); await esperar(500);
        await fala('julia', T(X('Nada mal. Senta aí um pouco.', 'Not bad. Sit down for a bit.', 'Nada mal. Siéntate un rato.', 'Niente male. Siediti un attimo.', 'Pas mal. Assieds-toi un peu.'))); Dialogo.esconder();
        // os dois sentam na grama, um do lado do outro (andando, sem apagar a tela); a bola fica rolando no pé dela
        cam({ px: cx + 1.6, py: 1.7, pz: cz - 3.6, tx: cx, ty: 0.65, tz: cz + 0.2, para: { px: cx + 0.5, py: 1.15, pz: cz - 2.7, tx: cx, ty: 0.6, tz: cz + 0.3 }, ms: 3600 });
        { const bx = bola.position.x, bz = bola.position.z; Dr().tween(1500, (k) => { bola.position.set(bx + (cx + 0.85 - bx) * k, 0.11, bz + (cz - 0.5 - bz) * k); }); }
        await Promise.all([Dr().sentarChao(A, cx + 0.44, cz + 0.3, Math.PI / 2, 0.17), Dr().sentarChao(J, cx - 0.44, cz + 0.3, Math.PI / 2, 0.17)]);
        const solta = { x: 0 }; void solta; A.poseFn = (Q, m) => { m.pernaD.rotation.z += Math.sin((Q.t || 0) * 2.4) * 0.05; bola.position.x = cx + 0.85 + Math.sin((Q.t || 0) * 2.4) * 0.07; };   // o pé dela mexendo na bola, sem parar: nervosa
        await esperar(700);
        await fala('julia', T(X('Eu te chamei porque precisava contar pra alguém que não fosse a vó.', 'I called you because I needed to tell someone who wasn’t Grandma.', 'Te llamé porque necesitaba contárselo a alguien que no fuera la abuela.', 'Ti ho chiamato perché dovevo dirlo a qualcuno che non fosse la nonna.', 'Je t’ai appelé parce que j’avais besoin de le dire à quelqu’un d’autre que mamie.')));
        await fala('julia', T(X('Me chamaram pra uma peneira. Time grande, feminino, na capital. Daqui a um mês.', 'They invited me to a tryout. A big women’s team, in the capital. In a month.', 'Me llamaron para una prueba. Equipo grande, femenino, en la capital. Dentro de un mes.', 'Mi hanno chiamata per un provino. Una grande squadra femminile, nella capitale. Tra un mese.', 'On m’a invitée à une détection. Un grand club féminin, dans la capitale. Dans un mois.')));
        const q = T(X('Eu tô feliz. E morrendo de medo. Fala alguma coisa.', 'I’m happy. And scared to death. Say something.', 'Estoy feliz. Y muerta de miedo. Di algo.', 'Sono felice. E ho una paura matta. Di’ qualcosa.', 'Je suis heureuse. Et morte de peur. Dis quelque chose.'));
        await fala('julia', q);
        const r = await escolher(q, [T(X('Você é a melhor que eu conheço. Vai lá e arrebenta.', 'You’re the best I know. Go there and crush it.', 'Eres la mejor que conozco. Ve y rómpela.', 'Sei la più forte che conosca. Vai e spacca tutto.', 'Tu es la meilleure que je connaisse. Vas-y et explose-les.')), T(X('Se você passar... eu vou sentir sua falta.', 'If you make it... I’m going to miss you.', 'Si pasas... te voy a extrañar.', 'Se passi... mi mancherai.', 'Si tu es prise... tu vas me manquer.')), T(X('Peneira? Você não tem nível pra isso.', 'A tryout? You’re not good enough for that.', '¿Prueba? No tienes nivel para eso.', 'Provino? Non sei all’altezza.', 'Une détection ? Tu n’as pas le niveau pour ça.'))]);
        if (r === 2) {                                                   // grosseria: ela levanta e vai embora
          await api.falaGrossa('julia', 'julia', T('Peneira? Você não tem nível pra isso.'), T(X('...Valeu pela força. Sério. Eu treino sozinha mesmo.', '...Thanks for the support. Really. I’ll train alone, then.', '...Gracias por el apoyo. En serio. Entreno sola, entonces.', '...Grazie per il sostegno. Davvero. Mi allenerò da sola.', '...Merci pour le soutien. Vraiment. Je m’entraînerai seule, alors.')));
          j.cena50 = 'grossa';
          A.poseFn = null; await Dr().levantarChao(A); cam({ px: cx - 1.2, py: 1.3, pz: cz + 3.2, tx: cx + 1.2, ty: 0.8, tz: cz - 0.6 }); await andar(A, [[P.dentro.x, P.dentro.z], [P.x, P.z]], 1.6);
        } else if (r === 0) {                                            // amizade
          await fala('jog', T('Você é a melhor que eu conheço. Vai lá e arrebenta.'));
          await fala('julia', T(X2('É por isso que eu te chamei. Você é a minha dupla. A melhor dupla da cidade.', 'É por isso que eu te chamei. Você é a minha dupla. A melhor dupla da cidade!', 'That’s why I called you. You’re my partner. The best duo in town.', 'Por eso te llamé. Eres mi dupla. La mejor dupla de la ciudad.', 'Ecco perché ti ho chiamato. Sei il mio compagno di squadra. La coppia migliore della città.|Ecco perché ti ho chiamata. Sei la mia compagna di squadra. La coppia migliore della città.', 'C’est pour ça que je t’ai appelé. Tu es mon binôme. Le meilleur duo de la ville.|C’est pour ça que je t’ai appelée. Tu es mon binôme. Le meilleur duo de la ville.')));
          Dialogo.esconder(); A.poseFn = null; await Dr().levantarChao(A); A.yawAlvo = Math.PI; Dr().atuar(A, 'consola', 900); await esperar(500); await Dr().levantarChao(J);   // ela levanta primeiro e estende a mão
          await Dr().chegarPerto(A, J, 0.95, 1.0); Dr().plano('dois', A, J, { linhas: 1 }); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300); A.gesto = J.gesto = 'ri'; await esperar(900); A.gesto = J.gesto = null;
          j.cena50 = 'amizade'; somarJ(5);
        } else {                                                         // romance (ela desconversa, mas gosta)
          await fala('jog', T('Se você passar... eu vou sentir sua falta.'));
          A.gesto = 'timida'; await fala('julia', T(X('...Ah, para. Quem disse que eu vou sumir? Eu volto todo fim de semana. Pela minha avó. E... por você também, tá?', '...Oh, stop. Who said I’m disappearing? I’ll be back every weekend. For my grandma. And... for you too, okay?', '...Ay, para. ¿Quién dijo que voy a desaparecer? Vuelvo todos los fines de semana. Por mi abuela. Y... por ti también, ¿sí?', '...Dai, smettila. Chi ha detto che sparisco? Torno ogni weekend. Per mia nonna. E... anche per te, ok?', '...Arrête. Qui a dit que j’allais disparaître ? Je reviens chaque week-end. Pour ma grand-mère. Et... pour toi aussi, d’accord ?')));
          Dialogo.esconder(); A.gesto = null; A.poseFn = null; await Dr().levantarChao(A); A.yawAlvo = Math.PI; await Dr().levantarChao(J); await Dr().abraco(A, J, { ms: 2600, coracao: api.relPode('julia') });
          j.cena50 = 'romance'; somarJ(5);
        }
        Dialogo.esconder();
        if (r !== 2) {                                                   // (8.2.3) o fim: ela volta a treinar sozinha, com o sol da manhã e a cidade atrás
          A.gesto = 'acena'; await esperar(800); A.gesto = null; const bx = bola.position.x, bz = bola.position.z; await Dr().andarAte(A, [[bx, bz + 0.3]], 1.6); A.yawAlvo = Math.PI * 0.6; soltar2(bola); comecarEmbaixa(A, null, 2.2);
          cam({ px: cx + 3.6, py: 1.1, pz: cz + 4.4, tx: A.x, ty: 0.9, tz: A.z, para: { px: cx + 5.6, py: 3.0, pz: cz + 8.0, tx: A.x, ty: 1.0, tz: A.z }, ms: 5200 }); await esperar(2400);
        }
        await preto(true, 700);
      } finally { soltarCena(A); some(); J.sentado = false; J.chao = false; J.gesto = null; J.chuteT = -1; api.gravar(dd().ponto || 'chegada'); dd().hora = Math.max(dd().hora, 11.6); terminar(); await preto(false, 500); }
    }
    // ---- A CENA DOS 100: o almoço de domingo com a Dona Nazaré (na frente da casa) e "o que a gente é?"
    function apAvo() {
      const ap = Object.assign({}, api.apJulia()), acha = (n) => Math.max(0, ESTILOS_CABELO.findIndex((x) => x.nome === n));
      return Object.assign(ap, { cabelo: '#d8d5cc', estilo: acha('Coque alto'), labio: 1 });
    }
    function cadeiraPraia(x, z, yaw) {
      const g = new THREE.Group(), G = new api.Geo();
      G.box(0.48, 0.05, 0.44, '#3a64b8', 0, 0.38, 0); G.box(0.48, 0.5, 0.05, '#3a64b8', -0.22, 0.42, 0); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) G.box(0.03, 0.38, 0.03, '#c9ced4', a, 0, b);
      g.add(G.malha(api.MAT)); g.position.set(x, api.altura(x, z), z); g.rotation.y = yaw; return prop(g);
    }
    async function cena100() {
      if (M.cena) return; const j = JU(); j.cena100 = 'feita'; api.gravar('chegada');
      const s = S(); if (s.missao && /Júlia/.test(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); }
      comecar(); const J = s.jog, A = juliaDaCena('dia'), Pc = portaAvo();
      let V = null;
      try {
        soltarCena(A); A.tipo = 'cena';
        await preto(true, 600);
        const fx = Pc.frente.x, fz = Pc.frente.z + Pc.s * 0.6, sg = Pc.s;   // na calçada da frente da casa
        // a avó na cadeira de praia, a mesinha com o almoço; a Júlia e o jogador nas outras duas cadeiras
        V = api.criarNPCFixo(apAvo(), true, 7, ['#b89ad8', '#3a3a3e', '#f2f2ee', '#f2f2ee']); V.tipo = 'cena';
        s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.avo = { A: V, nome: T(TX.avo), voz: 0 };
        const yA = yawPara(0, -sg);                                    // olhando a casa? não: virados para a mesinha (no meio)
        const mesa = { x: fx, z: fz + sg * 0.75 };
        const lugares = [[fx - 0.95, fz + sg * 0.75], [fx + 0.95, fz + sg * 0.75], [fx, fz - sg * 0.05]];   // a Júlia e você dos lados; a avó do lado da casa, de frente para a rua
        const Gm = new api.Geo(); Gm.box(0.7, 0.05, 0.5, '#f4f4ec', 0, 0.55, 0); for (const [a, b] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) Gm.box(0.03, 0.55, 0.03, '#c9ced4', a, 0, b);
        Gm.box(0.2, 0.012, 0.2, '#f4f4ec', -0.18, 0.6, 0); Gm.box(0.14, 0.04, 0.14, '#e8c86a', -0.18, 0.612, 0); Gm.box(0.2, 0.012, 0.2, '#f4f4ec', 0.18, 0.6, 0); Gm.box(0.14, 0.04, 0.14, '#7a3a1a', 0.18, 0.612, 0); Gm.box(0.08, 0.2, 0.08, '#f2c230', 0, 0.6, 0.12);
        const gm = new THREE.Group(); gm.add(Gm.malha(api.MAT)); gm.position.set(mesa.x, api.altura(mesa.x, mesa.z), mesa.z); prop(gm);
        const yawPara2 = (p) => yawPara(mesa.x - p[0], mesa.z - p[1]);
        cadeiraPraia(lugares[0][0], lugares[0][1], yawPara2(lugares[0]) - 0); cadeiraPraia(lugares[1][0], lugares[1][1], yawPara2(lugares[1])); cadeiraPraia(lugares[2][0], lugares[2][1], yawPara2(lugares[2]));
        sentarEm(V, lugares[2][0], lugares[2][1], yawPara2(lugares[2]), 0.43, api.altura(lugares[2][0], lugares[2][1]));
        sentarEm(A, lugares[0][0], lugares[0][1], yawPara2(lugares[0]), 0.43, api.altura(lugares[0][0], lugares[0][1]));
        sentarEm(J, lugares[1][0], lugares[1][1], yawPara2(lugares[1]), 0.43, api.altura(lugares[1][0], lugares[1][1]));
        void yA;
        cam({ px: fx + 0.3, py: 2.1, pz: mesa.z + sg * 3.4, tx: mesa.x, ty: 0.65, tz: mesa.z - sg * 0.2 }); zona(fx, mesa.z, 16);
        // (8.2.3) a avó vem da cozinha com a travessa e senta; os dois já estão na mesa
        const trav = new api.Geo(); trav.box(0.34, 0.09, 0.24, '#8a3a24', 0, 0, 0); trav.box(0.28, 0.05, 0.18, '#d8a850', 0, 0.07, 0); trav.box(0.06, 0.04, 0.06, '#5a9a3a', 0.05, 0.11, 0.02); trav.box(0.06, 0.04, 0.06, '#c8352b', -0.06, 0.11, -0.03); const tv = new THREE.Group(); tv.add(trav.malha(api.MAT));
        V.sentado = false; V.x = Pc.dentro.x; V.z = Pc.dentro.z; V.yaw = V.yawAlvo = yawPara(0, sg); V.m.corpo.add(tv); tv.position.set(0.46, 0.95, 0); V.poseFn = (Q, m) => { for (const [b, q] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.8; b.rotation.x = q * -0.04; usarCotovelo(b, 0, 0.7); } };
        if (api.abrirPorta && Pc.id) try { api.abrirPorta(Pc.id, 2); } catch (e) { /* sem porta */ } const vemV = andar(V, [[Pc.C.x, Pc.C.z + sg * 0.25], [lugares[2][0] - 0.75, lugares[2][1] - sg * 0.1]], 1.0);
        cam({ px: fx - 2.6, py: 1.8, pz: mesa.z + sg * 3.0, tx: fx + 0.1, ty: 0.85, tz: mesa.z - sg * 0.6, para: { px: fx + 0.3, py: 1.9, pz: mesa.z + sg * 3.3, tx: mesa.x, ty: 0.7, tz: mesa.z - sg * 0.2 }, ms: 4200 });
        await preto(false, 700); await vemV; V.yawAlvo = yawPara(mesa.x - V.x, mesa.z - V.z); await esperar(250); V.m.corpo.remove(tv); prop(tv); tv.position.set(mesa.x, api.altura(mesa.x, mesa.z) + 0.62, mesa.z - sg * 0.06); V.poseFn = null; await esperar(250);
        await andar(V, [[lugares[2][0], lugares[2][1]]], 0.8); sentarEm(V, lugares[2][0], lugares[2][1], yawPara2(lugares[2]), 0.43, api.altura(lugares[2][0], lugares[2][1])); await esperar(200);
        await fala('avo', Tf(X('Então você é {0}! A Júlia fala de você toda vez que volta do racha.', 'So you’re {0}! Júlia talks about you every time she comes back from the game.', '¡Así que tú eres {0}! Júlia habla de ti cada vez que vuelve del picadito.', 'Allora sei tu {0}! Júlia parla di te ogni volta che torna dalla partitella.', 'Alors c’est toi, {0} ! Júlia parle de toi chaque fois qu’elle revient du match.'), api.nomeJog()));
        A.gesto = 'susto'; await fala('julia', T(X('VÓ!', 'GRANDMA!', '¡ABUELA!', 'NONNA!', 'MAMIE !'))); A.gesto = null;
        await fala('avo', T(X('Que foi? É verdade. Come, come! Feijão tropeiro, receita de quarenta anos.', 'What? It’s true. Eat, eat! Feijão tropeiro, a forty-year-old recipe.', '¿Qué? Es verdad. ¡Come, come! Feijão tropeiro, receta de cuarenta años.', 'Cosa c’è? È vero. Mangia, mangia! Feijão tropeiro, ricetta di quarant’anni.', 'Quoi ? C’est vrai. Mange, mange ! Du feijão tropeiro, une recette de quarante ans.')));
        A.comendo = 1; J.comendo = 1; V.comendo = 1; await esperar(1500); V.comendo = 0;
        const qa = T(X('Sabia que ela jogava descalça no campinho com sete anos? Voltava com o pé preto e um sorriso deste tamanho.', 'Did you know she played barefoot on the little pitch at seven? She’d come back with black feet and a smile this big.', '¿Sabías que jugaba descalza en el potrero a los siete años? Volvía con los pies negros y una sonrisa así de grande.', 'Lo sai che giocava scalza al campetto a sette anni? Tornava coi piedi neri e un sorriso così.', 'Tu savais qu’elle jouait pieds nus sur le petit terrain à sept ans ? Elle revenait les pieds noirs et un sourire grand comme ça.'));
        await fala('avo', qa);
        const r0 = await escolher(qa, [T(X('Ela ainda volta com esse sorriso, Dona Nazaré.', 'She still comes back with that smile, Mrs. Nazaré.', 'Todavía vuelve con esa sonrisa, doña Nazaré.', 'Torna ancora con quel sorriso, nonna Nazaré.', 'Elle revient encore avec ce sourire, mamie Nazaré.')), T(X('Então foi a senhora que fez dela uma craque.', 'So it was you who made her a star.', 'Entonces fue usted quien la hizo crack.', 'Allora è stata lei a farne una fuoriclasse.', 'Alors c’est vous qui en avez fait une star.'))]);
        await fala('jog', r0 ? T('Então foi a senhora que fez dela uma craque.') : T('Ela ainda volta com esse sorriso, Dona Nazaré.'));
        await fala('avo', T(r0 ? X('Eu só paguei a primeira chuteira, vendendo bolo de puba. O resto é dela.', 'I just paid for her first cleats, selling puba cake. The rest is all her.', 'Yo solo pagué los primeros botines, vendiendo torta de puba. Lo demás es de ella.', 'Io ho solo pagato le prime scarpette, vendendo torte di puba. Il resto è merito suo.', 'Moi, j’ai juste payé ses premiers crampons, en vendant des gâteaux de puba. Le reste, c’est elle.') : X('Eu sei. É por causa de você também, né? Avó sabe dessas coisas.', 'I know. It’s because of you too, isn’t it? Grandmas know these things.', 'Lo sé. También es por ti, ¿no? Las abuelas saben esas cosas.', 'Lo so. È anche merito tuo, vero? Le nonne sanno queste cose.', 'Je sais. C’est aussi grâce à toi, non ? Les grand-mères savent ces choses-là.')));
        if (!r0) { A.gesto = 'timida'; await esperar(700); A.gesto = null; }
        somarJ(3);
        // a notícia
        await fala('julia', T(X('Vó... conta você. Eu não consigo.', 'Grandma... you tell them. I can’t.', 'Abuela... cuéntalo tú. Yo no puedo.', 'Nonna... dillo tu. Io non ci riesco.', 'Mamie... dis-le, toi. Je n’y arrive pas.')));
        await fala('avo', T(X('Ela PASSOU na peneira! A minha neta vai jogar no time grande!', 'She MADE the tryout! My granddaughter is going to play for the big team!', '¡PASÓ la prueba! ¡Mi nieta va a jugar en el equipo grande!', 'Ha PASSATO il provino! Mia nipote giocherà nella grande squadra!', 'Elle a RÉUSSI la détection ! Ma petite-fille va jouer dans le grand club !')));
        Dialogo.esconder(); Dr().plano('grupo', A, J); Dr().confete(mesa.x, 1.2, mesa.z, { n: 70, r: 1.2 }); Dr().atuar(V, 'viva', 1800); Dr().atuar(J, 'viva', 1800); A.gesto = 'ri'; api.coracoes(A.x, 1.4, A.z); await esperar(1900); A.gesto = null;
        await fala('julia', T(X('Treino na capital durante a semana, jogo no domingo. Mas o sábado continua sendo daqui. Prometi pra vó.', 'Training in the capital during the week, games on Sunday. But Saturdays still belong here. I promised Grandma.', 'Entreno en la capital entre semana, partido el domingo. Pero el sábado sigue siendo de aquí. Se lo prometí a la abuela.', 'Allenamento nella capitale in settimana, partita la domenica. Ma il sabato resta qui. L’ho promesso alla nonna.', 'Entraînement dans la capitale en semaine, match le dimanche. Mais le samedi reste ici. Je l’ai promis à mamie.')));
        await fala('avo', T(X('Bom, eu vou lavar a louça. Os jovens que conversem. E sem bagunça na frente da minha casa!', 'Well, I’m going to do the dishes. You young ones talk. And no mess in front of my house!', 'Bueno, voy a lavar los platos. Que conversen los jóvenes. ¡Y sin desorden frente a mi casa!', 'Bene, vado a lavare i piatti. Parlate voi giovani. E niente disordine davanti a casa mia!', 'Bon, je vais faire la vaisselle. Les jeunes, discutez. Et pas de bazar devant ma maison !'))); Dialogo.esconder();
        A.comendo = J.comendo = 0;
        V.sentado = false; V.y = api.altura(V.x, V.z); await andar(V, [[Pc.C.x, Pc.C.z + sg * 0.25], [Pc.dentro.x, Pc.dentro.z]], 0.8); api.descartarPessoa(V); delete s.falantesExtra.avo; V = null;
        cam({ px: (A.x + J.x) / 2, py: 1.35, pz: A.z + sg * 2.6, tx: (A.x + J.x) / 2, ty: 0.8, tz: A.z });
        await esperar(500);
        const GOLS = T(X('Depende. Quantos gols você vai fazer?', 'Depends. How many goals are you going to score?', 'Depende. ¿Cuántos goles vas a hacer?', 'Dipende. Quanti gol farai?', 'Ça dépend. Tu vas marquer combien de buts ?'));
        const TORCE = T(X('Eu vou te ver jogar. Da primeira fila, gritando.', 'I’m going to watch you play. Front row, screaming.', 'Voy a ir a verte jugar. En primera fila, gritando.', 'Verrò a vederti giocare. In prima fila, urlando.', 'Je viendrai te voir jouer. Au premier rang, en criant.'));
        const rom = api.relPode('julia');                                   // (8.2.3) ela já é adulta: o romance só depois dos 18 do jogador. Antes, a pergunta é de amizade
        const q = !rom ? T(X('E aí... eu vou estar longe na semana. Você não vai esquecer de mim, né?', 'So... I’ll be away during the week. You’re not going to forget me, right?', 'Y bueno... voy a estar lejos entre semana. No te vas a olvidar de mí, ¿no?', 'Allora... starò lontana in settimana. Non ti dimenticherai di me, vero?', 'Alors... je serai loin pendant la semaine. Tu ne vas pas m’oublier, hein ?')) : T(X('E aí... eu vou estar longe na semana. E a gente? O que a gente é?', 'So... I’ll be away during the week. And us? What are we?', 'Y bueno... voy a estar lejos entre semana. ¿Y nosotros? ¿Qué somos?', 'Allora... starò lontana in settimana. E noi? Cosa siamo?', 'Alors... je serai loin pendant la semaine. Et nous ? On est quoi ?'));
        await fala('julia', q);
        const r = await escolher(q, [T(X('Você é a minha melhor amiga. Isso não muda com distância.', 'You’re my best friend. Distance doesn’t change that.', 'Eres mi mejor amiga. Eso no cambia con la distancia.', 'Sei la mia migliore amica. La distanza non lo cambia.', 'Tu es ma meilleure amie. La distance n’y change rien.')), rom ? T(X2('Eu queria ser mais que seu amigo.', 'Eu queria ser mais que sua amiga.', 'I want to be more than your friend.', 'Quiero ser más que tu amigo.|Quiero ser más que tu amiga.', 'Vorrei essere più che un amico.|Vorrei essere più che un’amica.', 'J’aimerais être plus que ton ami.|J’aimerais être plus que ton amie.')) : TORCE, !rom ? GOLS : T(X('Sei lá. Vamos ver no que dá.', 'I don’t know. Let’s see how it goes.', 'No sé. Veamos qué pasa.', 'Non lo so. Vediamo come va.', 'Je ne sais pas. On verra bien.'))]);
        if (r === 0) {
          await fala('jog', T('Você é a minha melhor amiga. Isso não muda com distância.'));
          await fala('julia', T(X('Melhor amiga. Gostei. Pra sempre, hein? Nem que eu vire a melhor do mundo.', 'Best friend. I like that. Forever, okay? Even if I become the best in the world.', 'Mejor amiga. Me gusta. Para siempre, ¿eh? Aunque me convierta en la mejor del mundo.', 'Migliore amica. Mi piace. Per sempre, eh? Anche se diventassi la più forte del mondo.', 'Meilleure amie. J’aime bien. Pour toujours, hein ? Même si je deviens la meilleure du monde.')));
          j.cena100 = 'amizade'; somarJ(5);
          Dialogo.esconder(); const hz = mesa.z + sg * 1.5;                 // levantam da mesa e se abraçam do lado da rua
          levantarAtor(A, A.x, A.z); levantarAtor(J, J.x, J.z); await Promise.all([andar(A, [[fx - 0.95, hz], [fx - 0.55, hz]], 1.3), andar(J, [[fx + 0.95, hz], [fx + 0.55, hz]], 1.3)]); await Dr().abraco(A, J, { ms: 2600 });
        } else if (r === 1 && !rom) {
          await fala('jog', TORCE);
          await fala('julia', T(X('Vou te procurar na arquibancada antes de todo jogo. E ai de você se não estiver lá.', 'I’ll look for you in the stands before every game. And you’d better be there.', 'Te voy a buscar en la tribuna antes de cada partido. Y más te vale estar ahí.', 'Ti cercherò sugli spalti prima di ogni partita. E guai a te se non ci sei.', 'Je te chercherai dans les tribunes avant chaque match. Et gare à toi si tu n’y es pas.')));
          j.cena100 = 'amizade'; somarJ(5);
          Dialogo.esconder(); A.gesto = J.gesto = null; Dr().atuar(A, 'viva', 1300); await esperar(1200);
        } else if (r === 1) {
          await fala('jog', T(fem() ? 'Eu queria ser mais que sua amiga.' : 'Eu queria ser mais que seu amigo.'));
          A.gesto = 'timida'; await fala('julia', T(X('...Finalmente alguém tomou coragem. Mas eu sou das antigas: se quiser namorar, vai ter que pedir direito.', '...Finally someone found the courage. But I’m old-school: if you want to date, you’ll have to ask properly.', '...Por fin alguien se animó. Pero soy de las antiguas: si quieres que seamos novios, vas a tener que pedirlo bien.', '...Finalmente qualcuno ha trovato il coraggio. Ma sono all’antica: se vuoi stare con me, dovrai chiedermelo come si deve.', '...Enfin quelqu’un qui ose. Mais je suis vieux jeu : si tu veux sortir avec moi, il faudra le demander comme il faut.'))); A.gesto = null;
          j.cena100 = 'romance'; somarJ(5);
        } else if (!rom) {
          await fala('jog', GOLS);
          await fala('julia', T(X('Muitos. Então prepara a memória, porque eu vou perguntar de cada um.', 'Lots. So get your memory ready, because I’ll ask you about every single one.', 'Muchos. Así que prepara la memoria, porque te voy a preguntar por cada uno.', 'Tanti. Allora prepara la memoria, perché ti chiederò di ognuno.', 'Beaucoup. Alors prépare ta mémoire, parce que je te demanderai pour chacun.')));
          j.cena100 = 'amizade'; somarJ(3);
        } else {
          await fala('jog', T('Sei lá. Vamos ver no que dá.'));
          await fala('julia', T(X('Justo. Sem pressa. Mas não some, tá?', 'Fair. No rush. But don’t disappear, okay?', 'Justo. Sin prisa. Pero no desaparezcas, ¿sí?', 'Giusto. Senza fretta. Ma non sparire, ok?', 'D’accord. Pas de précipitation. Mais ne disparais pas, d’accord ?')));
          j.cena100 = 'talvez'; somarJ(2);
        }
        // (8.2.3) o fim: a avó na porta, olhando os dois, com o pano de prato no ombro
        Dialogo.esconder(); { const V2 = api.criarNPCFixo(apAvo(), true, 7, ['#b89ad8', '#3a3a3e', '#f2f2ee', '#f2f2ee']); V2.tipo = 'cena'; Dr().por(V2, Pc.C.x, Pc.C.z + sg * 0.3, yawPara(0, sg)); V = V2; Dr().atuar(V2, 'peito'); }
        cam({ px: Pc.C.x + 1.5, py: 1.6, pz: Pc.C.z + sg * 3.2, tx: Pc.C.x - 0.1, ty: 1.15, tz: Pc.C.z + sg * 0.3, para: { px: Pc.C.x + 1.0, py: 1.55, pz: Pc.C.z + sg * 2.4, tx: Pc.C.x - 0.1, ty: 1.25, tz: Pc.C.z + sg * 0.3 }, ms: 3000 }); await esperar(2300);
        await preto(true, 700);
      } finally { if (V) { api.descartarPessoa(V); if (s.falantesExtra) delete s.falantesExtra.avo; } soltarCena(A); some(); J.sentado = false; J.gesto = null; J.comendo = 0; dd().hora = Math.max(dd().hora, 13.6); api.gravar(dd().ponto || 'chegada'); terminar(); await preto(false, 500); }
    }
    // ---- PEDIR EM NAMORO (100 corações e a cena dos 100): no lugar onde ela está
    async function pedirNamoro(A) {
      if (M.cena) return; const j = JU(), s = S(), J = s.jog;
      const pr = await api.relPorta('julia', 'namoro'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8) já namora outra pessoa: ela pergunta (mentir, contar a verdade ou desistir)
      const velha = pr === 'velha';
      if (velha && api.namorandoJoao && api.namorandoJoao()) {                     // (7.6.14) namorando o João: ela recusa do mesmo jeito
        await fala('jog', T(X('Júlia... você quer namorar comigo?', 'Júlia... will you be my girlfriend?', 'Júlia... ¿quieres ser mi novia?', 'Júlia... vuoi stare con me?', 'Júlia... tu veux sortir avec moi ?')));
        await fala('julia', T(X('Ei... você namora o João, né? Eu não vou ser a vilã da novela. Amigas, e das boas. Combinado?', 'Hey... you’re dating João, right? I’m not going to be the villain in this soap opera. Friends, good ones. Deal?', 'Oye... estás de novia con João, ¿no? No voy a ser la villana de la novela. Amigas, y de las buenas. ¿Trato?', 'Ehi... stai con João, vero? Non farò la cattiva della telenovela. Amiche, e di quelle vere. Affare fatto?', 'Hé... tu sors avec João, non ? Je ne vais pas jouer la méchante du feuilleton. Amies, et des bonnes. Marché conclu ?')));
        Dialogo.esconder(); return;
      }
      if (velha && api.namorandoCadu && api.namorandoCadu()) {                     // (7.6.19) namorando o Cadu: ela recusa do mesmo jeito
        await fala('jog', T(X('Júlia... você quer namorar comigo?', 'Júlia... will you be my girlfriend?', 'Júlia... ¿quieres ser mi novia?', 'Júlia... vuoi stare con me?', 'Júlia... tu veux sortir avec moi ?')));
        await fala('julia', T(X('Ei... você namora o Cadu, né? Eu não vou ser a vilã da novela. Vamos ficar na amizade, e das boas. Combinado?', 'Hey... you’re dating Cadu, right? I’m not going to be the villain in this soap opera. Let’s stay friends, good ones. Deal?', 'Oye... estás con Cadu, ¿no? No voy a ser la villana de la novela. Quedemos como amigos, y de los buenos. ¿Trato?', 'Ehi... stai con Cadu, vero? Non farò la cattiva della telenovela. Restiamo amici, e di quelli veri. Affare fatto?', 'Hé... tu sors avec Cadu, non ? Je ne vais pas être la méchante du feuilleton. Restons amis, et des vrais. Marché conclu ?')));
        Dialogo.esconder(); return;
      }
      if (velha && api.namorandoRosa && api.namorandoRosa()) {                     // (7.6.18) namorando a Rosa: ela recusa do mesmo jeito
        await fala('jog', T(X('Júlia... você quer namorar comigo?', 'Júlia... will you be my girlfriend?', 'Júlia... ¿quieres ser mi novia?', 'Júlia... vuoi stare con me?', 'Júlia... tu veux sortir avec moi ?')));
        await fala('julia', T(X('Ei... você namora a Rosa, né? A cidade inteira sabe, ela fez questão. Eu não vou ser a vilã da novela. Amigas, e das boas. Combinado?', 'Hey... you’re dating Rosa, right? The whole town knows, she made sure of it. I’m not going to be the villain in this soap opera. Friends, good ones. Deal?', 'Oye... estás de novia con Rosa, ¿no? Toda la ciudad lo sabe, ella se encargó. No voy a ser la villana de la novela. Amigas, y de las buenas. ¿Trato?', 'Ehi... stai con Rosa, vero? Lo sa tutta la città, ci ha pensato lei. Non farò la cattiva della telenovela. Amiche, e di quelle vere. D’accordo?', 'Hé... tu sors avec Rosa, non ? Toute la ville le sait, elle y a veillé. Je ne vais pas être la méchante du feuilleton. Amies, et des vraies. Ça marche ?')));
        Dialogo.esconder(); return;
      }
      if (velha && api.namorandoCarla && api.namorandoCarla()) {                   // (7.6.16) namorando a Carla: ela recusa do mesmo jeito
        await fala('jog', T(X('Júlia... você quer namorar comigo?', 'Júlia... will you be my girlfriend?', 'Júlia... ¿quieres ser mi novia?', 'Júlia... vuoi stare con me?', 'Júlia... tu veux sortir avec moi ?')));
        await fala('julia', T(X('Ei... você namora a Carla, né? Eu não vou ser a vilã da novela. Amigos, e dos bons. Combinado?', 'Hey... you’re dating Carla, right? I’m not going to be the villain in this soap opera. Friends, good ones. Deal?', 'Oye... estás de novio con Carla, ¿no? No voy a ser la villana de la novela. Amigos, y de los buenos. ¿Trato?', 'Ehi... stai con Carla, vero? Non farò la cattiva della telenovela. Amici, e di quelli veri. D’accordo?', 'Hé... tu sors avec Carla, non ? Je ne vais pas être la méchante du feuilleton. Amis, et des vrais. Ça marche ?')));
        Dialogo.esconder(); return;
      }
      if (velha && api.namorandoLucia()) {                                        // namorando a Lúcia: ela recusa e fica a amizade
        await fala('jog', T(X('Júlia... você quer namorar comigo?', 'Júlia... will you be my girlfriend?', 'Júlia... ¿quieres ser mi novia?', 'Júlia... vuoi stare con me?', 'Júlia... tu veux sortir avec moi ?')));
        await fala('julia', T(X('Ei... você namora a Lúcia, né? Eu não vou ser a vilã da novela. Amigos, e dos bons. Combinado?', 'Hey... you’re dating Lúcia, right? I’m not going to be the villain in this soap opera. Friends, good ones. Deal?', 'Oye... estás de novio con Lúcia, ¿no? No voy a ser la villana de la novela. Amigos, y de los buenos. ¿Trato?', 'Ehi... stai con Lúcia, vero? Non farò la cattiva della telenovela. Amici, e di quelli veri. Affare fatto?', 'Hé... tu sors avec Lúcia, non ? Je ne vais pas jouer la méchante du feuilleton. Amis, et des bons. Marché conclu ?')));
        Dialogo.esconder(); return;
      }
      comecar(); const P0 = { x: A.x, z: A.z }, embA = !!A.emb;
      try {
        pararEmbaixa(A, true); soltarLivro(A); liberarAssento(A); A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null; A.tipo = 'cena';
        if (A.lanche) { if (A.lanche.parent) A.lanche.parent.remove(A.lanche); A.lanche = null; }
        await preto(true, 500);
        const ang = Math.atan2(-(J.z - P0.z), J.x - P0.x), ux = Math.cos(ang), uz = -Math.sin(ang);
        A.x = P0.x; A.z = P0.z; chao(A); J.x = P0.x + ux * 1.15; J.z = P0.z + uz * 1.15; chao(J);
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        const mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2, px = -uz, pz = ux;
        // a câmera de lado (os dois de perfil): do lado que não tem parede/cerca entre ela e eles
        const livre = (x, z) => { const L = S().col || []; for (let k = 0; k <= 6; k++) { const qx = mx + (x - mx) * k / 6, qz = mz + (z - mz) * k / 6; for (const b of L) if (qx > b.x0 - 0.2 && qx < b.x1 + 0.2 && qz > b.z0 - 0.2 && qz < b.z1 + 0.2) return false; } return true; };
        const sgL = livre(mx + px * 3.0, mz + pz * 3.0) ? 1 : -1, ladoC = (d, h, ty) => ({ px: mx + px * d * sgL, py: h, pz: mz + pz * d * sgL, tx: mx, ty, tz: mz });
        // por cima do ombro: atrás de quem escuta, um pouco de lado, mirando o rosto de quem fala (o rosto dela de frente quando ela responde)
        const sobreOmbro = (de, para) => { const dx = de.x - para.x, dz = de.z - para.z, n = Math.hypot(dx, dz) || 1; return { px: de.x + dx / n * 1.9 + px * sgL * 1.9, py: 1.85, pz: de.z + dz / n * 1.9 + pz * sgL * 1.9, tx: para.x - px * sgL * 0.45, ty: 1.35, tz: para.z - pz * sgL * 0.45 }; };
        const camOmbro = sobreOmbro(J, A), camDela = sobreOmbro(A, J), camLado = ladoC(3.3, 1.55, 1.15);
        cam(camOmbro); zona(mx, mz, 14);
        await preto(false, 600); await esperar(300);
        await fala('jog', T(X('Júlia, posso te pedir uma coisa? Do jeito certo, como você queria.', 'Júlia, can I ask you something? The proper way, like you wanted.', 'Júlia, ¿puedo pedirte algo? Como corresponde, como tú querías.', 'Júlia, posso chiederti una cosa? Come si deve, come volevi tu.', 'Júlia, je peux te demander quelque chose ? Comme il faut, comme tu le voulais.')));
        await fala('julia', T(X('...Pode.', '...Go ahead.', '...Puedes.', '...Puoi.', '...Vas-y.')));
        cam(camDela);
        await fala('jog', T(X('Você quer namorar comigo?', 'Will you be my girlfriend?', '¿Quieres ser mi novia?', 'Vuoi stare con me?', 'Tu veux sortir avec moi ?')));
        cam(camOmbro);
        await fala('julia', T(X('Só se você me deixar ganhar na embaixadinha de vez em quando.', 'Only if you let me win at keepy-ups now and then.', 'Solo si me dejas ganar en los toques de vez en cuando.', 'Solo se ogni tanto mi lasci vincere ai palleggi.', 'Seulement si tu me laisses gagner aux jongles de temps en temps.')));
        await fala('julia', T(X2('...Brincadeira. Sim. É claro que sim, seu bobo.', '...Brincadeira. Sim. É claro que sim, sua boba.', '...Kidding. Yes. Of course yes, silly.', '...Es broma. Sí. Claro que sí, tonto.|...Es broma. Sí. Claro que sí, tonta.', '...Scherzo. Sì. Certo che sì, sciocco.|...Scherzo. Sì. Certo che sì, sciocca.', '...Je rigole. Oui. Bien sûr que oui, idiot.|...Je rigole. Oui. Bien sûr que oui, idiote.')));
        Dialogo.esconder(); cam(camLado);
        A.x = mx - ux * api.ABRACO_D / 2; A.z = mz - uz * api.ABRACO_D / 2; J.x = mx + ux * api.ABRACO_D / 2; J.z = mz + uz * api.ABRACO_D / 2;
        A.gesto = J.gesto = 'abraco'; api.coracoes(mx, 1.75, mz); await esperar(2200);
        A.gesto = J.gesto = null; const bd = api.BEIJO_D || 0.66; A.x = mx - ux * bd / 2; A.z = mz - uz * bd / 2; J.x = mx + ux * bd / 2; J.z = mz + uz * bd / 2;
        A.gesto = J.gesto = 'beijo'; api.coracoes(mx, 1.85, mz); await esperar(600); api.coracoes(mx, 1.95, mz); await esperar(1900);
        A.gesto = J.gesto = null; A.x = P0.x; A.z = P0.z; J.x = P0.x + ux * 1.1; J.z = P0.z + uz * 1.1;
        cam(camOmbro);
        await fala('julia', T(X('A vó vai fazer bolo de puba pra comemorar. E o Caio vai zoar a gente pra sempre.', 'Grandma is going to bake puba cake to celebrate. And Caio is going to tease us forever.', 'La abuela va a hacer torta de puba para festejar. Y Caio se va a burlar de nosotros para siempre.', 'La nonna farà la torta di puba per festeggiare. E Caio ci prenderà in giro per sempre.', 'Mamie va faire un gâteau de puba pour fêter ça. Et Caio va se moquer de nous pour toujours.')));
        Dialogo.esconder();
        j.namorando = api.relNamoro('julia'); api.mariposa('namoro', 'julia'); api.gravar(dd().ponto || 'chegada');
        api.aviso(T(X('Agora você e a Júlia estão namorando! ❤', 'You and Júlia are now dating! ❤', '¡Ahora tú y Júlia son novios! ❤', 'Ora tu e Júlia state insieme! ❤', 'Maintenant, toi et Júlia sortez ensemble ! ❤')));
        setTimeout(() => { if (S()) api.aviso(''); }, 3600);
      } finally { A.tipo = 'julia'; A.gesto = null; if (embA) { /* volta à embaixadinha no próximo quadro */ } terminar(); }
    }

    function limpar() {
      limparProps();
      if (M.A) { try { api.descartarPessoa(M.A); } catch (e) { /* nada */ } } if (M.F) { try { api.descartarPessoa(M.F); } catch (e) { /* nada */ } }
      M.A = null; M.F = null; M.roupa = null; M.cena = false; M.rotas = {}; M.trAcc = null; M.trIni = null; M.entrando = false; M.descendo = false;
    }
    return { tick, viagensLinha, alvos, alvosDentro, entrou, saiu, limpar, estado, agendaDoDia, lugar, _M: M,
      cenas: { encontro, encontroLanche, encontroSintetico, encontroLago, encontroRole, cena50, cena100, pedirNamoro, conversar, despedida }, JU };
  }

  window.FutebolJS.registrarFase({ id: 'julia', nome: 'Júlia', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar });
})();
