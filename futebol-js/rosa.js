/* =====================================================================
   FUTEBOL JS · rosa.js · (7.6.18) A ROSA, A CAIXA DO MERCADINHO (arquivo SEPARADO, como carla.js / joao.js)
   ---------------------------------------------------------------------
   (8.2.3) as cenas de 30, 60 e 100 refeitas com o diretor (direcao.js): as fichas de osso na mão, o crachá de perto, a mãe entrando no abraço.
   A Rosa é a caixa do Mercadinho Bom Preço: falante, animada, sabe de tudo que acontece na cidade antes de todo mundo, chora em
   novela, tem dor nos pés de tanto ficar em pé e ESTUDA ENFERMAGEM à noite (a faculdade é na cidade vizinha: ela vai de ônibus).
   A mãe mora no interior; o sonho dela é se formar, trazer a mãe para a cidade e um dia ver o mar.
   O que já existia continua onde estava: o caixa lá dentro (mercado.js: estadoRosa, a conversa do caixa, o Cadu liberando ela) e
   o pagode de sábado (pagode.js: o vestido novo). O mercado.js agora pergunta a este arquivo a hora de ir embora (saiCedo) e quem
   fica no caixa (saiu); a RUA é toda daqui (o mercado.js não cria mais a viagem dela).
   A ROTINA (uma agenda só por dia; a fase decide qual — ver agendaDoDia):
     · ESTUDANTE: todo dia o mercado (chega 7h50, sai quando o mercado.js libera: 15h, ou quando o jogador assume o caixa).
       Segunda a sexta: casa, o PONTO DE ÔNIBUS (18h36) e a faculdade (some na estrada) · volta 22h e vai para casa. Se o mercado
       segurar ela depois das 16h12 (o jogador do caixa atrasou), ela perde a aula e vai direto para casa.
       Sábado: casa (o pagode.js leva ela para a praça às 19h). Domingo: estuda no banco da praça (até 17h30) e casa.
     · ESTAGIÁRIA (a partir do dia do convite dos 60): igual, mas TERÇA e QUINTA no lugar da faculdade vai para o HOSPITAL (estágio
       das 18h às 22h, de verde-água). Nesses dias o mercado.js solta ela até as 16h (saiCedo).
     · ENFERMEIRA (depois da cena dos 100): sai do mercado (o mercado.js põe uma caixa nova, que não conversa). Segunda a sexta:
       hospital das 7h às 15h (de branco) · sexta, o pôr do sol na ponta do píer · sábado de folga (banco da praça de manhã) ·
       domingo plantão das 7h às 13h. Dá para ver ela lá dentro do hospital, na enfermaria, no horário do plantão.
   CORAÇÕES (Amizade 'rosa'): conversar (+2, duas por dia), as escolhas das cenas e dos encontros.
     · 30: A SABATINA (domingo, 16h, no banco da praça): o jogador ajuda ela a estudar os ossos para a prova de anatomia.
     · 60: O PRIMEIRO PLANTÃO (terça, 22h, na frente do hospital): no 1º dia de estágio ela travou com uma paciente.
     · 100: O JALECO BRANCO (domingo, 17h, na frente da casa dela): a formatura, a mãe que veio do interior e o emprego no
       hospital. Daí em diante a rotina é a de ENFERMEIRA (a mudança grande).
     · 50: CHAMAR PARA SAIR (só jogadora; jogador: ela agradece e diz que gosta de mulher, com todo o respeito). Domingo:
       1º um banco da praça (19h) · 2º a ponta do píer (18h) · 3º o deque do lago (19h) · do 4º em diante, o píer sem falas.
       Dar bolo: −20 (o 2º fecha a porta). Se o encontro cair no domingo da festa dos 100, ele passa para o domingo seguinte.
     · PEDIR EM NAMORO (só jogadora, 100 e a cena dos 100 sem grosseria). Namorando a Lúcia, a Júlia ou o João, ela recusa — e
       eles, ela.
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · alvosDentro(v) · entrou(nome, R) · saiu(nome) · limpar().
   Salva em historia.cidade (dados): rosa = { oi, convite30, cena30, convite60, cena60, estagio, convite100, cena100, saiu, caduSoube,
   encontros, encontro, bolos, fechou, recusou, namorando }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const pk = (l) => l[Math.floor(Math.random() * l.length)];

  const TX = {
    falar: X('Falar com a Rosa', 'Talk to Rosa', 'Hablar con Rosa', 'Parla con Rosa', 'Parler à Rosa'),
    nome: X('Rosa', 'Rosa', 'Rosa', 'Rosa', 'Rosa'),
    mae: X('Dona Socorro', 'Mrs. Socorro', 'Doña Socorro', 'Signora Socorro', 'Mme Socorro'),
    conversar: X('Conversar', 'Chat', 'Conversar', 'Chiacchierare', 'Discuter'),
    sair: X('Chamar para sair', 'Ask her out', 'Invitarla a salir', 'Chiederle di uscire', 'L’inviter à sortir'),
    namoro: X('Pedir em namoro', 'Ask her to be your girlfriend', 'Pedirle que sea tu novia', 'Chiederle di stare insieme', 'Lui demander de sortir ensemble'),
    tchau: X('Tchau', 'Bye', 'Chao', 'Ciao', 'Salut'),
    oQue: X('Fala, {0}! Sou toda ouvidos.', 'Go ahead, {0}! I’m all ears.', '¡Dime, {0}! Soy toda oídos.', 'Dimmi, {0}! Sono tutta orecchi.', 'Vas-y, {0} ! Je suis tout ouïe.'),
    encontrar: X('Encontrar a Rosa', 'Meet Rosa', 'Encontrarte con Rosa', 'Incontrare Rosa', 'Retrouver Rosa'),
    abracar: X('Abraçar', 'Hug', 'Abrazar', 'Abbracciare', 'Faire un câlin'),
    beijar: X('Beijar', 'Kiss', 'Besar', 'Baciare', 'Embrasser'),
    toca: X('Toca aqui', 'High five', 'Choca esos cinco', 'Batti il cinque', 'Tope là'),
    comoDespede: X('Como você se despede?', 'How do you say goodbye?', '¿Cómo te despides?', 'Come la saluti?', 'Comment tu dis au revoir ?'),
    namorando: X('Agora você e a Rosa estão namorando!', 'You and Rosa are now dating!', '¡Ahora tú y Rosa son novias!', 'Ora tu e Rosa state insieme!', 'Maintenant, toi et Rosa sortez ensemble !'),
    enfermeira: X('A Rosa agora é enfermeira do hospital: de segunda a sexta das 7h às 15h e domingo até as 13h.', 'Rosa is now a nurse at the hospital: Monday to Friday, 7 AM to 3 PM, and Sunday until 1 PM.', 'Rosa ahora es enfermera del hospital: de lunes a viernes de 7h a 15h y el domingo hasta las 13h.', 'Rosa ora è infermiera all’ospedale: dal lunedì al venerdì dalle 7 alle 15 e la domenica fino alle 13.', 'Rosa est maintenant infirmière à l’hôpital : du lundi au vendredi de 7 h à 15 h, et le dimanche jusqu’à 13 h.'),
  };
  // a 1ª conversa na RUA (quem ainda não conheceu ela no caixa)
  const PRIMEIRA = [
    X('Ei! Você é {0}, né? Eu sou a Rosa, do caixa do mercadinho. A cidade inteira já sabe que você chegou, sabia?', 'Hey! You’re {0}, right? I’m Rosa, from the market checkout. The whole town already knows you arrived, you know?', '¡Oye! Eres {0}, ¿no? Soy Rosa, de la caja del almacén. Toda la ciudad ya sabe que llegaste, ¿sabías?', 'Ehi! Tu sei {0}, vero? Io sono Rosa, della cassa del market. Tutta la città sa già che sei arrivato, sai?|Ehi! Tu sei {0}, vero? Io sono Rosa, della cassa del market. Tutta la città sa già che sei arrivata, sai?', 'Hé ! Tu es {0}, non ? Moi, c’est Rosa, de la caisse de la supérette. Toute la ville sait déjà que tu es arrivé, tu sais ?|Hé ! Tu es {0}, non ? Moi, c’est Rosa, de la caisse de la supérette. Toute la ville sait déjà que tu es arrivée, tu sais ?'),
    X('Qualquer coisa que você quiser saber daqui, pergunta pra mim. Eu sei de tudo antes de todo mundo!', 'Anything you want to know about this place, ask me. I know everything before everyone else!', 'Cualquier cosa que quieras saber de aquí, pregúntame. ¡Me entero de todo antes que nadie!', 'Qualsiasi cosa tu voglia sapere di qui, chiedi a me. So tutto prima di tutti!', 'Tout ce que tu veux savoir sur le coin, demande-moi. Je sais tout avant tout le monde !'),
  ];
  // o "oi" de cada lugar (uma vez por dia em cada um; depois sorteia) · e = estudante, g = estagiária, f = enfermeira
  const OI = {
    anda: {
      e: [X('Oi, oi! Não posso parar muito não, que eu tô atrasada... como sempre!', 'Hi, hi! I can’t stop for long, I’m running late... as always!', '¡Hola, hola! No puedo parar mucho, que voy tarde... ¡como siempre!', 'Ciao, ciao! Non posso fermarmi tanto, sono in ritardo... come sempre!', 'Coucou, coucou ! Je ne peux pas m’arrêter longtemps, je suis en retard... comme toujours !'),
        X('Ai, {0}! Anda comigo um pedacinho? Tenho uma fofoca fresquinha.', 'Oh, {0}! Walk with me a bit? I’ve got some fresh gossip.', '¡Ay, {0}! ¿Caminas conmigo un poquito? Tengo un chisme recién salido.', 'Ah, {0}! Cammini con me un pezzetto? Ho un pettegolezzo freschissimo.', 'Oh, {0} ! Tu marches un peu avec moi ? J’ai un ragot tout frais.'),
        X('Meus pés tão pedindo arrego, mas a Rosa aqui não para!', 'My feet are begging for mercy, but this Rosa doesn’t stop!', 'Mis pies piden piedad, ¡pero esta Rosa no para!', 'I miei piedi chiedono pietà, ma questa Rosa non si ferma!', 'Mes pieds demandent grâce, mais la Rosa que voilà ne s’arrête pas !')],
      f: [X('Oi! Indo pro plantão. Ou voltando, já nem sei mais, haha.', 'Hi! On my way to my shift. Or back from it, I’m not even sure anymore, haha.', '¡Hola! Voy a la guardia. O vuelvo, ya ni sé, jaja.', 'Ciao! Vado al turno. O torno, non lo so nemmeno più, haha.', 'Coucou ! Je vais à ma garde. Ou j’en reviens, je ne sais même plus, haha.'),
        X('Enfermeira Rosa, às ordens! ...Ainda não acostumei a dizer isso.', 'Nurse Rosa, at your service! ...I’m still not used to saying that.', '¡Enfermera Rosa, a sus órdenes! ...Todavía no me acostumbro a decirlo.', 'Infermiera Rosa, ai suoi ordini! ...Non mi sono ancora abituata a dirlo.', 'Infirmière Rosa, à votre service ! ...Je ne suis pas encore habituée à le dire.')],
    },
    ponto: {
      e: [X('Esperando o ônibus da faculdade. Se ele atrasar de novo, eu chego na aula já dormindo.', 'Waiting for the college bus. If it’s late again, I’ll get to class already asleep.', 'Esperando el colectivo de la facultad. Si se atrasa otra vez, llego a clase ya dormida.', 'Aspetto l’autobus dell’università. Se ritarda di nuovo, arrivo a lezione già addormentata.', 'J’attends le bus de la fac. S’il est encore en retard, j’arriverai en cours déjà endormie.'),
        X('Hoje tem prova de farmacologia. Me deseja sorte!', 'There’s a pharmacology test today. Wish me luck!', 'Hoy hay examen de farmacología. ¡Deséame suerte!', 'Oggi c’è l’esame di farmacologia. Augurami buona fortuna!', 'Aujourd’hui, il y a un partiel de pharmacologie. Souhaite-moi bonne chance !'),
        X('Trabalhar de dia e estudar de noite cansa, viu? Mas daqui a pouco eu sou enfermeira. Daqui a pouco!', 'Working by day and studying at night is tiring, you know? But soon I’ll be a nurse. Soon!', 'Trabajar de día y estudiar de noche cansa, ¿eh? Pero dentro de poco soy enfermera. ¡Dentro de poco!', 'Lavorare di giorno e studiare di sera stanca, eh? Ma tra poco sarò infermiera. Tra poco!', 'Travailler le jour et étudier le soir, ça fatigue, hein ? Mais bientôt je serai infirmière. Bientôt !')],
    },
    praca: {
      e: [X('Domingo é dia de estudar aqui na praça. Em casa a novela me chama, aqui não.', 'Sunday is study day here in the square. At home the soap opera calls me; here it doesn’t.', 'El domingo es día de estudiar aquí en la plaza. En casa me llama la novela, aquí no.', 'La domenica si studia qui in piazza. A casa mi chiama la telenovela, qui no.', 'Le dimanche, j’étudie ici sur la place. À la maison, le feuilleton m’appelle ; ici, non.'),
        X('Sabia que o coração bate umas cem mil vezes por dia? O meu bate mais quando a prova chega perto.', 'Did you know the heart beats about a hundred thousand times a day? Mine beats more when an exam is coming.', '¿Sabías que el corazón late unas cien mil veces por día? El mío late más cuando se acerca el examen.', 'Lo sapevi che il cuore batte circa centomila volte al giorno? Il mio batte di più quando si avvicina l’esame.', 'Tu savais que le cœur bat environ cent mille fois par jour ? Le mien bat plus fort quand l’examen approche.')],
      f: [X('Sábado de folga! Primeira vez em anos que eu tenho um sábado inteiro só pra mim.', 'Saturday off! First time in years I’ve had a whole Saturday just for me.', '¡Sábado libre! La primera vez en años que tengo un sábado entero para mí.', 'Sabato libero! La prima volta in anni che ho un sabato intero tutto per me.', 'Samedi de repos ! La première fois depuis des années que j’ai un samedi entier rien qu’à moi.'),
        X('Agora eu leio revista de fofoca no banco da praça sem culpa nenhuma. Acabou a prova!', 'Now I read gossip magazines on the square bench without any guilt. No more exams!', 'Ahora leo revistas de chismes en el banco de la plaza sin ninguna culpa. ¡Se acabaron los exámenes!', 'Adesso leggo le riviste di gossip sulla panchina della piazza senza nessun senso di colpa. Basta esami!', 'Maintenant, je lis des magazines people sur le banc de la place sans aucune culpabilité. Fini les examens !')],
    },
    hospital: {
      g: [X('Shh, fala baixinho, que a enfermeira-chefe tem ouvido de morcego! Tô no estágio.', 'Shh, keep it down, the head nurse has ears like a bat! I’m on my internship.', '¡Shh, habla bajito, que la jefa de enfermería tiene oído de murciélago! Estoy en la pasantía.', 'Shh, parla piano, che la caposala ha l’udito di un pipistrello! Sono in tirocinio.', 'Chut, parle doucement, l’infirmière en chef a l’ouïe d’une chauve-souris ! Je suis en stage.')],
      f: [X('Oi! Veio se consultar ou veio me visitar? Se for visita, eu adoro.', 'Hi! Did you come for a checkup or to visit me? If it’s a visit, I love it.', '¡Hola! ¿Viniste a consultarte o a visitarme? Si es visita, me encanta.', 'Ciao! Sei venuto per una visita o per trovare me? Se è per me, adoro.|Ciao! Sei venuta per una visita o per trovare me? Se è per me, adoro.', 'Coucou ! Tu viens pour une consultation ou pour me rendre visite ? Si c’est une visite, j’adore.'),
        X('Plantão tranquilo hoje. Tranquilo é palavra proibida aqui, mas tá.', 'A calm shift today. “Calm” is a forbidden word here, but it is.', 'Guardia tranquila hoy. Tranquila es palabra prohibida aquí, pero lo está.', 'Turno tranquillo oggi. “Tranquillo” qui è una parola proibita, ma lo è.', 'Garde tranquille aujourd’hui. « Tranquille », c’est un mot interdit ici, mais c’est le cas.')],
    },
    pierFim: {
      f: [X('Toda sexta eu venho ver o sol se pôr no lago. É o meu mar, por enquanto.', 'Every Friday I come to watch the sun set over the lake. It’s my sea, for now.', 'Todos los viernes vengo a ver el sol ponerse en el lago. Es mi mar, por ahora.', 'Ogni venerdì vengo a vedere il sole tramontare sul lago. È il mio mare, per ora.', 'Chaque vendredi, je viens voir le soleil se coucher sur le lac. C’est ma mer, pour l’instant.')],
    },
  };
  const P = (p, ops, c) => ({ p, ops, c });
  const PAPOS = {
    e: [
      P(X('Já sabe da última? O Seu Valdemar comprou um tênis de corrida. O Seu Valdemar! Será que ele tá apaixonado?', 'Heard the latest? Mr. Valdemar bought running shoes. Mr. Valdemar! Do you think he’s in love?', '¿Ya sabes lo último? Don Valdemar se compró zapatillas para correr. ¡Don Valdemar! ¿Estará enamorado?', 'Hai sentito l’ultima? Il signor Valdemar si è comprato le scarpe da corsa. Il signor Valdemar! Che sia innamorato?', 'Tu connais la dernière ? M. Valdemar s’est acheté des baskets de course. M. Valdemar ! Tu crois qu’il est amoureux ?'),
        [[X('Ou tá querendo viver mais pra reclamar mais.', 'Or he wants to live longer so he can complain longer.', 'O quiere vivir más para quejarse más.', 'O vuole vivere di più per lamentarsi di più.', 'Ou il veut vivre plus longtemps pour râler plus longtemps.'), X('Ha! Capaz. Esse vai reclamar até do céu.', 'Ha! Could be. That one will complain even about heaven.', '¡Ja! Puede ser. Ese se va a quejar hasta del cielo.', 'Ah! Può darsi. Quello si lamenterà pure del paradiso.', 'Ha ! C’est possible. Celui-là râlera même au paradis.')],
          [X('Deixa o homem ser feliz, Rosa.', 'Let the man be happy, Rosa.', 'Deja que el hombre sea feliz, Rosa.', 'Lascia che l’uomo sia felice, Rosa.', 'Laisse cet homme être heureux, Rosa.'), X('Deixo, deixo! Só vou ficar de olho. Pela saúde dele, claro.', 'I will, I will! I’ll just keep an eye on him. For his health, of course.', '¡Lo dejo, lo dejo! Solo lo voy a vigilar. Por su salud, claro.', 'Lo lascio, lo lascio! Lo terrò solo d’occhio. Per la sua salute, ovvio.', 'Je le laisse, je le laisse ! Je vais juste garder un œil sur lui. Pour sa santé, bien sûr.')]],
        [X('Você não tem vida própria, não?', 'Don’t you have a life of your own?', '¿No tienes vida propia, o qué?', 'Non hai una vita tua?', 'Tu n’as pas de vie à toi, non ?'), X('Tenho sim. E ela não inclui gente grossa.', 'I do. And it doesn’t include rude people.', 'Sí que tengo. Y no incluye gente grosera.', 'Ce l’ho eccome. E non include gente maleducata.', 'Si, j’en ai une. Et elle n’inclut pas les gens grossiers.')]),
      P(X('Outro dia na aula a professora disse que eu tenho mão leve pra pegar veia. Mão leve! Eu quase chorei.', 'The other day in class the teacher said I have a light hand for finding veins. A light hand! I almost cried.', 'El otro día en clase la profesora dijo que tengo mano suave para encontrar la vena. ¡Mano suave! Casi lloro.', 'L’altro giorno a lezione la professoressa ha detto che ho la mano leggera per trovare la vena. La mano leggera! Ho quasi pianto.', 'L’autre jour en cours, la prof a dit que j’ai la main légère pour piquer. La main légère ! J’ai failli pleurer.'),
        [[X('Mão leve e coração grande. Vai ser uma ótima enfermeira.', 'A light hand and a big heart. You’ll be a great nurse.', 'Mano suave y corazón grande. Vas a ser una enfermera excelente.', 'Mano leggera e cuore grande. Sarai un’ottima infermiera.', 'La main légère et le cœur grand. Tu seras une super infirmière.'), X('Para, que eu choro de novo aqui no meio da rua!', 'Stop it, or I’ll cry again right here in the street!', '¡Para, que lloro otra vez aquí en medio de la calle!', 'Smettila, che piango di nuovo qui in mezzo alla strada!', 'Arrête, sinon je pleure encore au milieu de la rue !')],
          [X('Pegar veia? Credo, que agonia.', 'Finding veins? Yikes, that makes me squirm.', '¿Pinchar venas? Uy, qué angustia.', 'Trovare la vena? Mamma mia, che ansia.', 'Piquer une veine ? Beurk, ça me donne des frissons.'), X('Agonia é quando erra! Mas eu não erro... quase nunca.', 'It’s only bad when you miss! But I don’t miss... almost never.', '¡Angustia es cuando fallas! Pero yo no fallo... casi nunca.', 'L’ansia è quando sbagli! Ma io non sbaglio... quasi mai.', 'Le pire, c’est quand on rate ! Mais je ne rate pas... presque jamais.')]],
        [X('Duvido que você consiga.', 'I doubt you’ll make it.', 'Dudo que lo logres.', 'Dubito che ce la farai.', 'Je doute que tu y arrives.'), X('Duvida? Então espera eu me formar. Aí a gente conversa.', 'You doubt it? Then wait until I graduate. Then we’ll talk.', '¿Lo dudas? Entonces espera a que me reciba. Ahí hablamos.', 'Ne dubiti? Allora aspetta che mi laurei. Poi ne riparliamo.', 'Tu en doutes ? Alors attends que j’aie mon diplôme. On en reparlera.')]),
      P(X('Você assiste novela? Na das nove, a vilã acabou de descobrir que é irmã gêmea da mocinha. EU SABIA!', 'Do you watch soap operas? In the nine o’clock one, the villain just found out she’s the heroine’s twin sister. I KNEW IT!', '¿Ves novelas? En la de las nueve, la villana acaba de descubrir que es la gemela de la protagonista. ¡LO SABÍA!', 'Guardi le telenovele? In quella delle nove, la cattiva ha appena scoperto di essere la gemella della protagonista. LO SAPEVO!', 'Tu regardes les feuilletons ? Dans celui de neuf heures, la méchante vient de découvrir qu’elle est la jumelle de l’héroïne. JE LE SAVAIS !'),
        [[X('Assisto! Eu também sabia, pela cicatriz no queixo.', 'I do! I knew it too, because of the scar on the chin.', '¡Sí! Yo también lo sabía, por la cicatriz en el mentón.', 'Sì! Lo sapevo anch’io, per la cicatrice sul mento.', 'Oui ! Je le savais aussi, à cause de la cicatrice au menton.'), X('A CICATRIZ! Finalmente alguém que presta atenção nos detalhes!', 'THE SCAR! Finally someone who pays attention to details!', '¡LA CICATRIZ! ¡Por fin alguien que presta atención a los detalles!', 'LA CICATRICE! Finalmente qualcuno che fa caso ai dettagli!', 'LA CICATRICE ! Enfin quelqu’un qui fait attention aux détails !')],
          [X('Não assisto, mas agora quero saber o resto.', 'I don’t watch it, but now I want to know the rest.', 'No la veo, pero ahora quiero saber el resto.', 'Non la guardo, ma adesso voglio sapere il resto.', 'Je ne regarde pas, mais maintenant je veux connaître la suite.'), X('Senta que lá vem história. Resumindo: quarenta capítulos de pura traição.', 'Sit down, here comes the story. In short: forty episodes of pure betrayal.', 'Siéntate que ahí viene la historia. Resumiendo: cuarenta capítulos de pura traición.', 'Siediti che arriva la storia. In breve: quaranta puntate di puro tradimento.', 'Assieds-toi, voilà l’histoire. En résumé : quarante épisodes de pure trahison.')]],
        [X('Novela é coisa de gente desocupada.', 'Soap operas are for people with nothing to do.', 'Las novelas son cosa de gente desocupada.', 'Le telenovele sono roba da gente senza niente da fare.', 'Les feuilletons, c’est pour les gens qui n’ont rien à faire.'), X('Desocupada? Eu trabalho, estudo e ainda assisto. Desocupado é quem fica cuidando da vida dos outros.', 'Nothing to do? I work, study and still watch it. People with nothing to do are the ones minding other people’s business.', '¿Desocupada? Trabajo, estudio y encima la veo. Desocupado es el que se mete en la vida de los demás.', 'Senza niente da fare? Lavoro, studio e la guardo pure. Chi non ha niente da fare è chi si impiccia della vita degli altri.', 'Rien à faire ? Je travaille, j’étudie et je regarde quand même. Ceux qui n’ont rien à faire, c’est ceux qui se mêlent de la vie des autres.')]),
      P(X('Minha mãe ligou do interior. Disse que tá com saudade do meu bolo de macaxeira... que é a receita dela! Eu ri tanto.', 'My mom called from the countryside. She said she misses my cassava cake... which is her recipe! I laughed so hard.', 'Mi mamá llamó desde el interior. Dijo que extraña mi torta de yuca... ¡que es su receta! Me reí muchísimo.', 'Mia madre ha chiamato dalla campagna. Ha detto che le manca la mia torta di manioca... che è la sua ricetta! Ho riso tantissimo.', 'Ma mère a appelé de la campagne. Elle a dit que mon gâteau de manioc lui manque... alors que c’est sa recette ! J’ai tellement ri.'),
        [[X('Sua mãe deve ter muito orgulho de você.', 'Your mom must be very proud of you.', 'Tu mamá debe estar muy orgullosa de ti.', 'Tua madre dev’essere molto orgogliosa di te.', 'Ta mère doit être très fière de toi.'), X('Ela fala pra vizinhança inteira que a filha vai ser enfermeira. ...Eu vou mesmo, né?', 'She tells the whole neighborhood her daughter is going to be a nurse. ...I really am, right?', 'Le cuenta a todo el barrio que la hija va a ser enfermera. ...Lo voy a ser, ¿no?', 'Dice a tutto il vicinato che la figlia diventerà infermiera. ...Lo diventerò davvero, vero?', 'Elle raconte à tout le voisinage que sa fille va être infirmière. ...Je vais vraiment l’être, hein ?')],
          [X('Bolo de macaxeira? Eu quero!', 'Cassava cake? I want some!', '¿Torta de yuca? ¡Quiero!', 'Torta di manioca? La voglio!', 'Du gâteau de manioc ? J’en veux !'), X('Então você tem bom gosto! Mas não conta pro Cadu, senão ele quer metade.', 'Then you’ve got good taste! But don’t tell Cadu, or he’ll want half.', '¡Entonces tienes buen gusto! Pero no le digas a Cadu, que quiere la mitad.', 'Allora hai buon gusto! Ma non dirlo a Cadu, sennò ne vuole metà.', 'Alors tu as bon goût ! Mais ne le dis pas à Cadu, sinon il en voudra la moitié.')]],
        [X('Que conversa chata, Rosa.', 'What a boring conversation, Rosa.', 'Qué charla aburrida, Rosa.', 'Che conversazione noiosa, Rosa.', 'Quelle conversation ennuyeuse, Rosa.'), X('Chata? Tá bom. Pode deixar que eu não te conto mais nada.', 'Boring? Fine. Don’t worry, I won’t tell you anything else.', '¿Aburrida? Está bien. Quédate tranquilo que no te cuento nada más.|¿Aburrida? Está bien. Quédate tranquila que no te cuento nada más.', 'Noiosa? Va bene. Tranquillo, non ti racconto più niente.|Noiosa? Va bene. Tranquilla, non ti racconto più niente.', 'Ennuyeuse ? D’accord. Ne t’en fais pas, je ne te raconterai plus rien.')]),
      P(X('Eu nunca vi o mar, sabia? Vinte e quatro anos e nunca vi o mar.', 'I’ve never seen the sea, you know? Twenty-four years old and I’ve never seen the sea.', 'Nunca vi el mar, ¿sabías? Veinticuatro años y nunca vi el mar.', 'Non ho mai visto il mare, sai? Ventiquattro anni e non ho mai visto il mare.', 'Je n’ai jamais vu la mer, tu sais ? Vingt-quatre ans et jamais vu la mer.'),
        [[X('Um dia a gente vai junto ver o mar.', 'One day we’ll go see the sea together.', 'Un día vamos juntos a ver el mar.|Un día vamos juntas a ver el mar.', 'Un giorno andremo a vedere il mare insieme.', 'Un jour, on ira voir la mer ensemble.'), X('Promete? Ai, vou cobrar, hein! Vou cobrar!', 'Promise? Oh, I’m holding you to that! I’m holding you to it!', '¿Prometes? ¡Ay, te lo voy a cobrar, eh! ¡Te lo voy a cobrar!', 'Prometti? Ah, guarda che te lo ricordo! Te lo ricordo!', 'Promis ? Oh, je vais te le rappeler, hein ! Je vais te le rappeler !')],
          [X('O lago daqui não serve?', 'Won’t the lake here do?', '¿El lago de aquí no sirve?', 'Il lago di qui non va bene?', 'Le lac d’ici ne suffit pas ?'), X('O lago é lindo, mas não tem onda! Eu quero onda, eu quero sal!', 'The lake is beautiful, but it has no waves! I want waves, I want salt!', '¡El lago es lindo, pero no tiene olas! ¡Quiero olas, quiero sal!', 'Il lago è bellissimo, ma non ha onde! Voglio le onde, voglio il sale!', 'Le lac est magnifique, mais il n’y a pas de vagues ! Je veux des vagues, je veux du sel !')]],
        [X('Mar é só água salgada. Grande coisa.', 'The sea is just salty water. Big deal.', 'El mar es solo agua salada. Gran cosa.', 'Il mare è solo acqua salata. Bella roba.', 'La mer, ce n’est que de l’eau salée. La belle affaire.'), X('Grande coisa mesmo. Por isso eu quero ver. Mas não com você.', 'A big deal indeed. That’s why I want to see it. But not with you.', 'Gran cosa, sí. Por eso quiero verlo. Pero no contigo.', 'Bella roba davvero. Per questo voglio vederlo. Ma non con te.', 'Une belle affaire, oui. C’est pour ça que je veux la voir. Mais pas avec toi.')]),
    ],
    g: [
      P(X('O estágio tá puxado. Outro dia eu fiz o primeiro curativo sozinha. A paciente nem percebeu que era o meu primeiro!', 'The internship is tough. The other day I did my first dressing on my own. The patient didn’t even notice it was my first!', 'La pasantía está pesada. El otro día hice mi primera curación sola. ¡La paciente ni se dio cuenta de que era la primera!', 'Il tirocinio è tosto. L’altro giorno ho fatto la mia prima medicazione da sola. La paziente non si è nemmeno accorta che era la prima!', 'Le stage est dur. L’autre jour, j’ai fait mon premier pansement toute seule. La patiente n’a même pas remarqué que c’était le premier !'),
        [[X('Então ficou perfeito.', 'Then it was perfect.', 'Entonces quedó perfecta.', 'Allora è venuta perfetta.', 'Alors il était parfait.'), X('Ficou! Bonitinho, quadradinho. Tirei uma foto com os olhos.', 'It was! Neat and square. I took a picture with my eyes.', '¡Quedó! Prolijita, cuadradita. Le saqué una foto con los ojos.', 'Sì! Carina, quadratina. Le ho fatto una foto con gli occhi.', 'Oui ! Joli, bien carré. Je l’ai pris en photo avec mes yeux.')],
          [X('E você, percebeu que já sabe?', 'And did you notice that you already know how?', '¿Y tú te diste cuenta de que ya sabes?', 'E tu ti sei accorta che sai già farlo?', 'Et toi, tu as remarqué que tu sais déjà le faire ?'), X('...Acho que eu tô começando a perceber, sim.', '...I think I’m starting to notice, yes.', '...Creo que estoy empezando a darme cuenta, sí.', '...Credo che stia cominciando ad accorgermene, sì.', '...Je crois que je commence à m’en rendre compte, oui.')]],
        [X('Curativo qualquer um faz.', 'Anyone can do a dressing.', 'Una curación la hace cualquiera.', 'Una medicazione la sa fare chiunque.', 'Un pansement, n’importe qui sait le faire.'), X('Faz? Então faz um em você mesmo, que a sua educação tá precisando.|Faz? Então faz um em você mesma, que a sua educação tá precisando.', 'Really? Then do one on yourself, your manners need it.', '¿Sí? Entonces hazte una a ti mismo, que tu educación la necesita.|¿Sí? Entonces hazte una a ti misma, que tu educación la necesita.', 'Davvero? Allora fattene una tu, che la tua educazione ne ha bisogno.', 'Ah oui ? Alors fais-t’en un, ta politesse en a besoin.')]),
      P(X('A enfermeira-chefe, a Dona Lourdes, é brava, mas é a melhor que eu já vi. Quero ser igual a ela. Menos a parte da brabeza.', 'The head nurse, Dona Lourdes, is tough, but she’s the best I’ve ever seen. I want to be just like her. Minus the grumpy part.', 'La jefa de enfermería, doña Lourdes, es brava, pero es la mejor que vi. Quiero ser igual a ella. Menos la parte de brava.', 'La caposala, Dona Lourdes, è severa, ma è la migliore che abbia mai visto. Voglio essere come lei. Tranne la parte severa.', 'L’infirmière en chef, Dona Lourdes, est sévère, mais c’est la meilleure que j’aie jamais vue. Je veux être comme elle. Sauf le côté sévère.'),
        [[X('Você vai ser ainda melhor.', 'You’ll be even better.', 'Vas a ser todavía mejor.', 'Sarai ancora meglio.', 'Tu seras encore meilleure.'), X('Ai, não fala isso perto dela, que ela me põe pra lavar comadre!', 'Oh, don’t say that near her, or she’ll have me washing bedpans!', '¡Ay, no digas eso cerca de ella, que me pone a lavar chatas!', 'Ah, non dirlo vicino a lei, che mi mette a lavare le padelle!', 'Oh, ne dis pas ça près d’elle, sinon elle me fait laver les bassins !')],
          [X('Talvez ela seja brava porque se importa.', 'Maybe she’s tough because she cares.', 'Quizás es brava porque le importa.', 'Forse è severa perché ci tiene.', 'Peut-être qu’elle est sévère parce qu’elle tient aux gens.'), X('É... ela só fica brava quando alguém trata paciente mal. Faz sentido.', 'Yeah... she only gets mad when someone treats a patient badly. Makes sense.', 'Sí... solo se enoja cuando alguien trata mal a un paciente. Tiene sentido.', 'Già... si arrabbia solo quando qualcuno tratta male un paziente. Ha senso.', 'Ouais... elle ne se fâche que quand quelqu’un maltraite un patient. Ça se tient.')]],
        [X('Chefe brava? Pede pra sair.', 'A grumpy boss? Just quit.', '¿Jefa brava? Renuncia.', 'Capo severa? Licenziati.', 'Une cheffe sévère ? Démissionne.'), X('Pedir pra sair? Eu? Nunca. Eu não desisto das coisas igual certas pessoas.', 'Quit? Me? Never. I don’t give up on things like certain people do.', '¿Renunciar? ¿Yo? Nunca. Yo no abandono las cosas como ciertas personas.', 'Licenziarmi? Io? Mai. Io non mollo le cose come certa gente.', 'Démissionner ? Moi ? Jamais. Je n’abandonne pas les choses comme certaines personnes.')]),
      P(X('Sabe o que mais me assusta no hospital? Não é sangue. É quando a família fica esperando notícia e eu não posso falar nada.', 'You know what scares me most at the hospital? It’s not blood. It’s when the family is waiting for news and I can’t say anything.', '¿Sabes qué es lo que más me asusta en el hospital? No es la sangre. Es cuando la familia espera noticias y no puedo decir nada.', 'Sai cosa mi spaventa di più in ospedale? Non è il sangue. È quando la famiglia aspetta notizie e io non posso dire niente.', 'Tu sais ce qui me fait le plus peur à l’hôpital ? Ce n’est pas le sang. C’est quand la famille attend des nouvelles et que je ne peux rien dire.'),
        [[X('Às vezes só ficar perto já ajuda.', 'Sometimes just being close helps.', 'A veces solo estar cerca ya ayuda.', 'A volte basta stare vicino.', 'Parfois, être juste à côté, ça aide déjà.'), X('É o que eu faço. Levo um café, sento do lado. Não resolve, mas ajuda.', 'That’s what I do. I bring a coffee, sit beside them. It doesn’t fix it, but it helps.', 'Es lo que hago. Llevo un café, me siento al lado. No resuelve, pero ayuda.', 'È quello che faccio. Porto un caffè, mi siedo accanto. Non risolve, ma aiuta.', 'C’est ce que je fais. J’apporte un café, je m’assois à côté. Ça ne règle rien, mais ça aide.')],
          [X('Isso deve pesar muito.', 'That must weigh on you a lot.', 'Eso debe pesar mucho.', 'Deve pesare tanto.', 'Ça doit peser lourd.'), X('Pesa. Aí eu chego em casa e assisto novela até esquecer. Funciona!', 'It does. So I get home and watch soap operas until I forget. It works!', 'Pesa. Entonces llego a casa y miro la novela hasta olvidarme. ¡Funciona!', 'Pesa. Allora torno a casa e guardo la telenovela finché non me ne dimentico. Funziona!', 'Oui. Alors je rentre et je regarde mon feuilleton jusqu’à oublier. Ça marche !')]],
        [X('Problema deles, não seu.', 'Their problem, not yours.', 'Problema de ellos, no tuyo.', 'Problema loro, non tuo.', 'C’est leur problème, pas le tien.'), X('Quando for você esperando notícia, você vai querer que seja problema de alguém.', 'When it’s you waiting for news, you’ll want it to be someone’s problem.', 'Cuando seas tú el que espera noticias, vas a querer que sea problema de alguien.|Cuando seas tú la que espera noticias, vas a querer que sea problema de alguien.', 'Quando sarai tu ad aspettare notizie, vorrai che sia un problema di qualcuno.', 'Quand ce sera toi qui attendras des nouvelles, tu voudras que ce soit le problème de quelqu’un.')]),
    ],
    f: [
      P(X('Sabe o que eu faço com o salário de enfermeira? Mando metade pra minha mãe e junto o resto pra um tênis bom. Meus pés agradecem.', 'Know what I do with my nurse’s pay? I send half to my mom and save the rest for good sneakers. My feet are grateful.', '¿Sabes qué hago con el sueldo de enfermera? Le mando la mitad a mi mamá y ahorro el resto para unas zapatillas buenas. Mis pies lo agradecen.', 'Sai cosa faccio con lo stipendio da infermiera? Metà la mando a mia madre e il resto lo metto via per delle scarpe buone. I miei piedi ringraziano.', 'Tu sais ce que je fais de mon salaire d’infirmière ? J’en envoie la moitié à ma mère et je garde le reste pour de bonnes baskets. Mes pieds me remercient.'),
        [[X('Seus pés mereciam há anos.', 'Your feet have deserved that for years.', 'Tus pies lo merecían hace años.', 'I tuoi piedi se lo meritavano da anni.', 'Tes pieds le méritaient depuis des années.'), X('Mereciam! Com tênis bom eles me levam pra onde eu quiser. Até o mar, um dia.', 'They do! With good sneakers they’ll take me wherever I want. Even to the sea, one day.', '¡Lo merecen! Con buenas zapatillas me llevan adonde quiera. Hasta el mar, algún día.', 'Se lo meritano! Con le scarpe buone mi portano dove voglio. Anche al mare, un giorno.', 'Ils le méritent ! Avec de bonnes baskets, ils m’emmèneront où je veux. Même à la mer, un jour.')],
          [X('E a sua mãe, o que disse?', 'And what did your mom say?', '¿Y tu mamá qué dijo?', 'E tua madre cosa ha detto?', 'Et ta mère, elle a dit quoi ?'), X('Chorou no telefone. Disse que agora pode falar "minha filha enfermeira" sem exagerar.', 'She cried on the phone. She said now she can say “my daughter the nurse” without exaggerating.', 'Lloró en el teléfono. Dijo que ahora puede decir "mi hija enfermera" sin exagerar.', 'Ha pianto al telefono. Ha detto che adesso può dire "mia figlia infermiera" senza esagerare.', 'Elle a pleuré au téléphone. Elle a dit que maintenant elle peut dire « ma fille infirmière » sans exagérer.')]],
        [X('Só isso? Achei que enfermeira ganhava mais.', 'That’s it? I thought nurses made more.', '¿Solo eso? Pensé que una enfermera ganaba más.', 'Tutto qui? Pensavo che un’infermiera guadagnasse di più.', 'C’est tout ? Je croyais qu’une infirmière gagnait plus.'), X('Ganha pouco pra quanto trabalha. Mas eu não tô aqui pelo dinheiro. Diferente de você, pelo visto.', 'Too little for how much we work. But I’m not here for the money. Unlike you, apparently.', 'Gana poco para lo que trabaja. Pero no estoy aquí por la plata. A diferencia de ti, por lo visto.', 'Poco, per quanto lavora. Ma io non sono qui per i soldi. A differenza tua, a quanto pare.', 'Trop peu pour tout ce qu’on travaille. Mais je ne suis pas là pour l’argent. Contrairement à toi, apparemment.')]),
      P(X('Sinto falta do mercadinho, acredita? Das fofocas no caixa. No hospital a fofoca é sobre pressão arterial.', 'I miss the market, believe it or not. The gossip at the checkout. At the hospital the gossip is about blood pressure.', 'Extraño el almacén, ¿puedes creer? Los chismes en la caja. En el hospital el chisme es sobre la presión arterial.', 'Mi manca il market, ci credi? I pettegolezzi alla cassa. In ospedale il pettegolezzo riguarda la pressione arteriosa.', 'La supérette me manque, tu le crois ? Les ragots à la caisse. À l’hôpital, les ragots portent sur la tension artérielle.'),
        [[X('Mas agora você cuida das pessoas que antes só via passar.', 'But now you take care of the people you used to just watch go by.', 'Pero ahora cuidas a las personas que antes solo veías pasar.', 'Ma adesso ti prendi cura delle persone che prima vedevi solo passare.', 'Mais maintenant, tu soignes les gens que tu voyais juste passer avant.'), X('...É verdade. Antes eu sabia o que elas compravam. Agora eu sei como elas estão.', '...That’s true. Before I knew what they bought. Now I know how they are.', '...Es verdad. Antes sabía qué compraban. Ahora sé cómo están.', '...È vero. Prima sapevo cosa compravano. Adesso so come stanno.', '...C’est vrai. Avant, je savais ce qu’ils achetaient. Maintenant, je sais comment ils vont.')],
          [X('O Cadu deve sentir sua falta também.', 'Cadu must miss you too.', 'Cadu también debe extrañarte.', 'Anche a Cadu mancherai.', 'Tu dois manquer à Cadu aussi.'), X('Ele passa no hospital toda quinta "pra medir a pressão". Pressão nada, é saudade.', 'He stops by the hospital every Thursday “to check his blood pressure.” Blood pressure my foot, he misses me.', 'Pasa por el hospital todos los jueves "a tomarse la presión". Qué presión, es nostalgia.', 'Passa in ospedale ogni giovedì "a misurarsi la pressione". Altro che pressione, è nostalgia.', 'Il passe à l’hôpital tous les jeudis « pour prendre sa tension ». Tu parles, c’est que je lui manque.')]],
        [X('Volta pro mercado, então.', 'Go back to the market, then.', 'Vuelve al almacén, entonces.', 'Torna al market, allora.', 'Retourne à la supérette, alors.'), X('Voltar? Depois de tudo que eu estudei? Nem que a vaca tussa.', 'Go back? After everything I studied? Not in a million years.', '¿Volver? ¿Después de todo lo que estudié? Ni loca.', 'Tornare? Dopo tutto quello che ho studiato? Neanche per sogno.', 'Revenir ? Après tout ce que j’ai étudié ? Même pas en rêve.')]),
      P(X('Teve plantão difícil essa semana. Mas o Seu Bené saiu andando do hospital e me deu um abraço. Valeu cada hora sem dormir.', 'There was a hard shift this week. But Mr. Bené walked out of the hospital on his own feet and gave me a hug. Worth every hour without sleep.', 'Hubo una guardia difícil esta semana. Pero don Bené salió caminando del hospital y me dio un abrazo. Valió cada hora sin dormir.', 'C’è stato un turno difficile questa settimana. Ma il signor Bené è uscito dall’ospedale con le sue gambe e mi ha abbracciata. Valeva ogni ora senza dormire.', 'Il y a eu une garde difficile cette semaine. Mais M. Bené est sorti de l’hôpital sur ses deux jambes et m’a serrée dans ses bras. Ça valait chaque heure sans dormir.'),
        [[X('É por isso que você escolheu isso.', 'That’s why you chose this.', 'Por eso elegiste esto.', 'È per questo che hai scelto questa strada.', 'C’est pour ça que tu as choisi ça.'), X('É exatamente por isso. Você sempre entendeu.', 'That’s exactly why. You always understood.', 'Es exactamente por eso. Tú siempre lo entendiste.', 'È proprio per questo. Tu l’hai sempre capito.', 'C’est exactement pour ça. Tu as toujours compris.')],
          [X('Você precisa descansar também, Rosa.', 'You need to rest too, Rosa.', 'Tú también necesitas descansar, Rosa.', 'Anche tu hai bisogno di riposare, Rosa.', 'Toi aussi, tu as besoin de te reposer, Rosa.'), X('Eu sei, eu sei! Sábado agora é sagrado. Praça, sol e nada de prova.', 'I know, I know! Saturday is sacred now. The square, the sun and no exams.', '¡Lo sé, lo sé! El sábado ahora es sagrado. Plaza, sol y nada de exámenes.', 'Lo so, lo so! Il sabato adesso è sacro. Piazza, sole e niente esami.', 'Je sais, je sais ! Le samedi est sacré maintenant. La place, le soleil et pas d’examens.')]],
        [X('Seu Bené? Aquele velho chato?', 'Mr. Bené? That annoying old man?', '¿Don Bené? ¿Ese viejo pesado?', 'Il signor Bené? Quel vecchio noioso?', 'M. Bené ? Ce vieux grincheux ?'), X('Aquele "velho chato" me ensinou a jogar dominó enquanto eu trocava o soro dele. Respeita.', 'That “annoying old man” taught me dominoes while I changed his IV. Show some respect.', 'Ese "viejo pesado" me enseñó a jugar al dominó mientras le cambiaba el suero. Respeta.', 'Quel "vecchio noioso" mi ha insegnato a giocare a domino mentre gli cambiavo la flebo. Portagli rispetto.', 'Ce « vieux grincheux » m’a appris les dominos pendant que je changeais sa perfusion. Un peu de respect.')]),
      P(X('Outro dia uma criança me chamou de "tia enfermeira". TIA ENFERMEIRA. Eu tive que ir no banheiro chorar.', 'The other day a kid called me “auntie nurse”. AUNTIE NURSE. I had to go cry in the bathroom.', 'El otro día un nene me llamó “tía enfermera”. TÍA ENFERMERA. Tuve que ir al baño a llorar.', 'L’altro giorno un bambino mi ha chiamata “zia infermiera”. ZIA INFERMIERA. Sono dovuta andare a piangere in bagno.', 'L’autre jour, un enfant m’a appelée « tata infirmière ». TATA INFIRMIÈRE. J’ai dû aller pleurer aux toilettes.'),
        [[X('Tia enfermeira Rosa. Combina.', 'Auntie Nurse Rosa. It suits you.', 'Tía enfermera Rosa. Te queda.', 'Zia infermiera Rosa. Ti sta bene.', 'Tata infirmière Rosa. Ça te va bien.'), X('Combina demais! Vou mandar fazer um crachá novo.', 'It totally does! I’m getting a new name badge made.', '¡Me queda perfecto! Voy a mandar a hacer un gafete nuevo.', 'Mi sta benissimo! Mi faccio fare un cartellino nuovo.', 'Ça me va trop bien ! Je vais me faire faire un nouveau badge.')],
          [X('Você chora por tudo, né?', 'You cry about everything, huh?', 'Lloras por todo, ¿no?', 'Piangi per tutto, eh?', 'Tu pleures pour tout, hein ?'), X('Choro! De alegria, de novela, de cebola. Faz bem pra pele.', 'I do! From joy, from soap operas, from onions. It’s good for the skin.', '¡Lloro! De alegría, de novela, de cebolla. Hace bien a la piel.', 'Sì! Di gioia, per le telenovele, per le cipolle. Fa bene alla pelle.', 'Oui ! De joie, devant les feuilletons, à cause des oignons. C’est bon pour la peau.')]],
        [X('Que bobagem chorar por isso.', 'How silly to cry over that.', 'Qué tontería llorar por eso.', 'Che sciocchezza piangere per questo.', 'Quelle bêtise de pleurer pour ça.'), X('Bobagem é não sentir nada. Mas cada um com o seu coração... ou a falta dele.', 'What’s silly is feeling nothing. But to each their own heart... or lack of one.', 'Tontería es no sentir nada. Pero cada uno con su corazón... o con la falta de él.', 'Sciocco è non provare niente. Ma ognuno col suo cuore... o con la mancanza di uno.', 'Ce qui est bête, c’est de ne rien ressentir. Mais chacun son cœur... ou son absence de cœur.')]),
    ],
  };
  const OI_NAMORO = [
    X('Oi, meu amor! Já sabe da última? A gente. A gente é a última.', 'Hi, my love! Heard the latest? Us. We’re the latest.', '¡Hola, mi amor! ¿Ya sabes lo último? Nosotras. Nosotras somos lo último.', 'Ciao, amore mio! Hai sentito l’ultima? Noi. Siamo noi l’ultima.', 'Coucou, mon amour ! Tu connais la dernière ? Nous. C’est nous, la dernière.'),
    X('Oi, linda! O melhor pedaço do bolo de macaxeira agora é sempre seu. Não conta pro Cadu.', 'Hi, gorgeous! The best piece of cassava cake is always yours now. Don’t tell Cadu.', '¡Hola, linda! El mejor pedazo de torta de yuca ahora siempre es tuyo. No le digas a Cadu.', 'Ciao, bellissima! La fetta migliore di torta di manioca ormai è sempre tua. Non dirlo a Cadu.', 'Coucou, ma belle ! La meilleure part de gâteau de manioc, c’est toujours pour toi maintenant. Ne le dis pas à Cadu.'),
    X('Ai, você! Meu dia melhorou cem por cento. Eu medi.', 'Oh, you! My day just got a hundred percent better. I measured it.', '¡Ay, tú! Mi día mejoró un cien por ciento. Lo medí.', 'Ah, tu! La mia giornata è migliorata del cento per cento. L’ho misurato.', 'Oh, toi ! Ma journée vient de s’améliorer de cent pour cent. J’ai mesuré.'),
  ];
  // as roupas: [modelo, cores] (o modelo do fase2.js)
  const ROUPAS = {
    mercado: [1, ['#f2f2ee', '#1c1c1f', '#c8352b', '#c8352b']],              // o uniforme do mercadinho (com o avental verde e o crachá)
    casual: [1, ['#e86a9a', '#3a5a8c', '#f2c230', '#f2c230']],               // a blusa rosa e a calça jeans
    estagio: [1, ['#7cc4bc', '#7cc4bc', '#5aa8a0', '#5aa8a0']],              // o pijama cirúrgico verde-água do estágio
    enfermeira: [1, ['#f4f6f8', '#f4f6f8', '#dfe6ec', '#dfe6ec']],           // o branco da enfermeira (com o crachá)
    encontro: [2, ['#f2c230', '#f2c230', '#e86a9a', '#f2f2ee']],             // o vestido amarelo
  };
  const VEL_R = 1.8;
  const H_CHEGA = 7 + 50 / 60;                                                // no caixa às 7h50 (o mesmo do mercado.js)
  // a aparência dela (a mesma do mercado.js e do pagode.js)
  function apRosa() { return Object.assign(gerarAparencia(7310, 'F'), { pele: (typeof PELES_FITZ !== 'undefined' && PELES_FITZ[2]) ? PELES_FITZ[2].cor : '#c98e65' }); }

  function criar(api) {
    const S = api.S, fala = api.fala, esperar = api.esperar, andar = api.andar;
    const preto = async (v, ms) => { if (!v) await esperar(160); return api.preto(v, ms); };   // clareia só depois que a pose e os objetos da cena já foram aplicados
    const M = { A: null, roupa: null, cena: false, props: [], luzes: [], ultMsg: 0, tAg: 0, rotas: {}, ocultos: [], eCache: null, dentroA: null, dentroSai: false, adiaFora: 0 };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();                                     // 0 = segunda ... 5 = sábado, 6 = domingo
    const dsDe = (n) => api.diaSemanaDe(n);
    const RO = () => { const d = dd(); return d.rosa || (d.rosa = { oi: false, convite30: null, cena30: null, convite60: null, cena60: null, estagio: 0, convite100: null, cena100: null, saiu: 0, caduSoube: false, encontros: 0, encontro: null, bolos: 0, fechou: false, recusou: false, namorando: null }); };
    const nomeR = () => T(TX.nome);
    // o texto: a tradução, o lado do gênero ("masculino|feminino") e o nome do jogador no {0}
    const tt = (k) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s.split('{0}').join(api.nomeJog()); };
    function registrarFala(A) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.rosa = { A, nome: nomeR(), voz: 0 }; }
    const cam = (c) => api.camCena(c), Dr = () => S().dir;             // (8.2.3) Dr(): o diretor das cenas (direcao.js)
    const somarR = (n) => api.Amizade.somar('rosa', n);
    const gravar = () => api.gravar(dd().ponto || 'chegada');
    const colCidade = () => { const s = S(); return s.fora ? s.fora.col : s.col; };
    const grupoCidade = () => S().grupoCidade || S().grupo;
    const conheceu = () => { const m = dd().mercado; return !!(m && m.rosaConheceu); };

    // ================================================================ A FASE (decide a rotina, a roupa e as falas)
    //   estudante → estagiária (do dia do convite dos 60) → enfermeira (do dia seguinte à cena dos 100). Uma só por dia.
    function fase(n) { n = n == null ? dia() : n; const c = RO(); if (c.saiu && n >= c.saiu) return 'enfermeira'; if (c.estagio && n >= c.estagio) return 'estagiaria'; return 'estudante'; }
    const letra = (f) => (f === 'enfermeira' ? 'f' : f === 'estagiaria' ? 'g' : 'e');
    // o mercado: a hora em que ela sai hoje (o mercado.js decide: 15h, quando o jogador assume o caixa, ou até 22h se ele atrasou)
    function saidaMercado() { const m = S().mercado; try { const h = m && m.saidaRosa ? m.saidaRosa() : null; return typeof h === 'number' ? h : 15; } catch (e) { return 15; } }
    // terça e quinta de estagiária: o mercado solta ela até as 16h (o mercado.js pergunta isto)
    const saiCedo = () => fase() === 'estagiaria' && (ds() === 1 || ds() === 3);
    const saiuDoMercado = () => fase() === 'enfermeira';

    // ================================================================ AS FUNÇÕES DE CENA (as mesmas da Carla)
    function comecar() { const s = S(), J = s.jog; s.modo = 'cena'; M.cena = true; if (s.dir) s.dir.abrir('rosa'); const U = api.UI(); if (U) U.ctl.hidden = true; api.aviso(''); J.andando = false; J.correndo = false; J.rota = null; if (J.sentado) api.levantar(); if (api.cenaNoLimpo) api.cenaNoLimpo(); }
    function terminar() { M.cena = false; M.zona = null; M.fica = null; devolverOcultos(); { const Dr = S() && S().dir; if (Dr) Dr.fechar(); } cam(null); limparProps(); const s = S(); if (s && s.modo === 'cena') api.liberar(); }
    function zona(x, z, r) { M.zona = { x, z, r }; }
    function esconderZona() {
      const s = S(), Z = M.zona; if (!Z || !s) return;
      for (const A of s.npcs) { if (!A || A === M.A || A.tipo === 'cena' || A.oculto || (M.fica && M.fica.includes(A))) continue; if (Math.hypot(A.x - Z.x, A.z - Z.z) < Z.r && !M.ocultos.includes(A)) M.ocultos.push(A); }
      for (const A of M.ocultos) { s.meus.delete(A.m); if (A.blob) A.blob.visible = false; if (A.boneco) A.boneco.visible = false; }
    }
    function devolverOcultos() { const s = S(); if (s) for (const A of M.ocultos) if (!A.oculto && A.m) { s.meus.add(A.m); if (A.blob) A.blob.visible = true; } M.ocultos = []; }
    function prop(o, pai) { (pai || S().grupo).add(o); M.props.push(o); return o; }
    function luz(cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); S().grupo.add(l); M.luzes.push(l); return l; }
    function limparProps() { for (const o of M.props) if (o.parent) o.parent.remove(o); for (const l of M.luzes) if (l.parent) l.parent.remove(l); M.props = []; M.luzes = []; }
    const chao = (A) => { A.y = api.altura(A.x, A.z); };
    function sentarEm(A, x, z, yaw, h, y) { A.sentado = true; A.x = x; A.z = z; A.y = y || 0; A.assento = h; A.yaw = A.yawAlvo = yaw; A.andando = false; A.correndo = false; A.rota = null; }
    function levantarAtor(A, x, z) { A.sentado = false; A.chao = false; A.assento = 0.52; A.gesto = null; A.comendo = 0; if (x != null) { A.x = x; A.z = z; } chao(A); }
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); ant.add(obj); return obj; }
    function soltar(o) { if (o && o.parent) o.parent.remove(o); }
    function sentarA(A, a) { api.sentarAtor(A, a); A.y = 0; }
    const G = () => new api.Geo();
    function naMao(Gg, h, entra) { const m = Gg.malha(api.MAT); m.position.y = -0.1 - h + entra; const g = new THREE.Group(); g.add(m); return g; }

    // ================================================================ OS OBJETOS dela
    // o livro de anatomia aberto no colo (a capa azul, as páginas com o desenho do esqueleto)
    function livroMesh() {
      const gr = new THREE.Group();
      for (const sz of [-1, 1]) {                                      // as duas metades (a capa azul por fora, a página branca por dentro), abertas em V raso
        const g = G(); g.box(0.26, 0.014, 0.18, '#2f5a9a', 0, 0.1, sz * 0.09); g.box(0.24, 0.012, 0.165, '#f6f2e6', 0, 0.113, sz * 0.088);
        if (sz < 0) { g.box(0.12, 0.004, 0.014, '#3a3a3a', -0.02, 0.126, -0.09); g.box(0.014, 0.004, 0.09, '#3a3a3a', -0.02, 0.126, -0.09); g.box(0.04, 0.004, 0.04, '#3a3a3a', 0.05, 0.126, -0.09); }   // o esqueletinho
        else for (let i = 0; i < 5; i++) g.box(0.012, 0.004, 0.12, '#6a6a6a', -0.08 + i * 0.04, 0.126, 0.09);   // as linhas do texto
        const m = g.malha(api.MAT); m.position.y = -0.1; const h = new THREE.Group(); h.add(m); h.rotation.x = -sz * 0.18; gr.add(h);
      }
      return gr;
    }
    // a prancheta (no hospital) · a ficha de estudo na mão (a sabatina) · o prato com o bolo de macaxeira
    // a prancheta: deitada como o livro e presa na frente do peito, inclinada para o rosto dela (aparece de qualquer lado)
    function pranchetaMesh() {
      const g = G(); g.box(0.26, 0.02, 0.34, '#8a5a2a', 0, 0.1, 0); g.box(0.22, 0.012, 0.28, '#f6f6f0', 0, 0.118, 0); g.box(0.05, 0.02, 0.1, '#c9ced4', 0.12, 0.125, 0); for (let i = 0; i < 4; i++) g.box(0.012, 0.004, 0.2, '#6a6a6a', -0.06 + i * 0.04, 0.132, 0);
      const m = g.malha(api.MAT); m.position.y = -0.1; const gr = new THREE.Group(); gr.add(m); gr.scale.setScalar(1.2); gr.position.set(0.34, 1.12, 0); gr.rotation.z = 0.75; return gr;
    }
    // o maço de fichas de estudo (amarelas, a de cima com o título em vermelho), deitado como o livro: preso no corpo, inclinado para quem lê
    function fichaMesh() {
      const g = G(); g.box(0.2, 0.03, 0.28, '#f2d86a', 0, 0.1, 0); g.box(0.18, 0.006, 0.26, '#fff6c8', 0, 0.13, 0); g.box(0.05, 0.004, 0.2, '#c8352b', 0.05, 0.136, 0); for (let i = 0; i < 2; i++) g.box(0.014, 0.004, 0.18, '#5a5a5a', -0.01 - i * 0.04, 0.136, 0);
      const m = g.malha(api.MAT); m.position.y = -0.1; const gr = new THREE.Group(); gr.add(m); return gr;
    }
    function boloMesh() {
      const g = G(); g.box(0.34, 0.02, 0.34, '#f4f4f0', 0, 0.1, 0);                                          // o prato
      g.box(0.22, 0.08, 0.22, '#e8b84a', 0, 0.12, 0); g.box(0.22, 0.012, 0.22, '#c88a2a', 0, 0.2, 0);         // o bolo de macaxeira (a casquinha queimadinha em cima)
      const m = g.malha(api.MAT); m.position.y = -0.1; const gr = new THREE.Group(); gr.add(m); return gr;
    }
    // o crachá (no peito) e o avental verde do mercadinho (o mesmo do mercado.js)
    function crachaEm(A, cor) { const g = G(); g.box(0.02, 0.09, 0.13, '#f2f2ee', 0.2, 1.1, -0.11); g.box(0.022, 0.025, 0.13, cor || '#2f6f9a', 0.201, 1.16, -0.11); const m = g.malha(api.MAT); A.m.corpo.add(m); return m; }
    function aventalEm(A) { const g = G(); g.box(0.05, 0.62, 0.46, '#1f7a4d', 0.17, 0.55, 0); g.box(0.04, 0.05, 0.5, '#f2c230', 0.18, 0.86, 0); g.box(0.02, 0.08, 0.14, '#f2f2ee', 0.2, 1.1, -0.1); const m = g.malha(api.MAT); A.m.corpo.add(m); return m; }

    // ================================================================ OS LUGARES dela
    function portaR() {
      const C = api.casaRosa ? api.casaRosa() : null; if (!C) return null; const s = C.porta ? C.porta.s : 1;
      return { C, s, dentro: { x: C.x, z: C.z - s * 0.9 }, porta: { x: C.x, z: C.z + s * 0.3 }, rua: { x: C.sx, z: C.sz + s * 0.9 } };
    }
    const PORTA = (nome) => (api.PORTAS || []).find((p) => p.nome === nome) || null;
    const frente = (a, d) => ({ x: a.x + Math.cos(a.yaw) * d, z: a.z - Math.sin(a.yaw) * d });
    // o banco dela na praça: de preferência o do lado sul-leste; se o povo já ocupou os dois lugares, o livre mais perto dele (nunca o
    //   da Carla, o do João nem o do seu Valdemar). A escolha fica fixa no dia a partir da hora em que ela sai para lá.
    const BANCOS_DE_OUTROS = [[16.3, -14.6], [3.3, -14.6], [23.8, -14.6]];
    function bancoEstudo() {
      const todos = (S().bancos || []).filter((B) => B.lugares && B.lugares.length && !BANCOS_DE_OUTROS.some(([x, z]) => Math.hypot(B.x - x, B.z - z) < 0.6));
      if (!todos.length) return null;
      if (M.bancoB && M.bancoDia === dia() && todos.includes(M.bancoB)) return M.bancoB;
      const livre = (B) => B.lugares.some((l) => !l.ocupado || l.ocupado === RESERVA || (M.A && l.ocupado === M.A));
      const pref = todos.slice().sort((a, b) => Math.hypot(a.x - 16.3, a.z + 20.6) - Math.hypot(b.x - 16.3, b.z + 20.6));
      return pref.find(livre) || pref[0];
    }
    function fixarBanco() { const B = bancoEstudo(); if (B && !(M.bancoB === B && M.bancoDia === dia())) { if (M.bancoB !== B) { for (const k of Object.keys(M.rotas)) if (/praca|encPraca/.test(k)) delete M.rotas[k]; M.eCache = null; } M.bancoB = B; M.bancoDia = dia(); } return B; }
    function bancoDeque() { const D = api.DEQUE_OESTE, bx = D.x1 - 0.42, cz = (D.z0 + D.z1) / 2; return (S().assentos || []).filter((a) => Math.abs(a.x - bx) < 0.4 && Math.abs(a.z - cz) < 0.6).sort((a, b) => a.z - b.z); }
    function lugar(id) {
      const Pc = portaR(), PI = api.PIER, zM = (PI.z0 + PI.z1) / 2;
      if (id === 'casa') return Pc ? { x: Pc.dentro.x, z: Pc.dentro.z, casa: true } : null;
      if (id === 'mercado' || id === 'hospital') { const P = PORTA(id === 'mercado' ? 'supermercado' : 'hospital'); return P ? { x: P.x, z: P.z + 0.15, porta: P.nome } : null; }
      if (id === 'ponto') return { x: api.PONTO.x - 0.9, z: api.PONTO.z - 0.3, yaw: yawPara(0, -1) };   // embaixo da cobertura do abrigo (a parede do fundo fica atrás), virada para a avenida
      if (id === 'linha') { const D = api.linha ? api.linha.porta() : { x: api.PONTO.x, z: 6.2 }; return { x: D.x, z: D.z, yaw: yawPara(0, 1) }; }   // (7.6.18) a porta do ônibus da linha (dentro dele, ela não aparece)
      if (id === 'praca' || id === 'encPraca') { const B = bancoEstudo(); if (!B) return null; const a = (id === 'praca' && B.lugares.find((l) => !l.ocupado || l.ocupado === RESERVA || (M.A && l.ocupado === M.A))) || B.lugares[0], f = frente(a, 0.72); return { x: f.x, z: f.z, a, B }; }
      if (id === 'encPier') return { x: PI.x0 + 1.2, z: zM, meio: { x: PI.x0 + 1.4, z: zM } };
      if (id === 'pierFim') return { x: PI.x0 + 1.0, z: zM + 0.35, yaw: Math.PI, meio: { x: PI.x0 + 1.4, z: zM + 0.35 } };
      if (id === 'encDeque') { const b = bancoDeque(), a = b[0]; return a ? { x: a.x - 0.75, z: a.z, a } : null; }
      if (id === 'hospFora') { const P = PORTA('hospital'); return P ? { x: P.x + 4.3, z: P.z + 0.55, yaw: yawPara(0, 1) } : null; }   // depois da marquise (sem pilar na frente)
      if (!Pc) return null;
      if (id === 'festa') return { x: Pc.C.x - 0.2, z: Pc.C.z + Pc.s * 1.75, yaw: yawPara(0, Pc.s) };   // na frente da casa, longe da parede e da porta (o mesmo lugar da cena)
      return null;
    }
    const LUGAR_ENC = { praca: 'encPraca', pier: 'encPier', deque: 'encDeque', role: 'encPier' };
    const HORA_ENC = { praca: 19, pier: 18, deque: 19, role: 18 };

    // ================================================================ A AGENDA (a posição sai da hora; as caminhadas levam o tempo de verdade)
    //   L = [[lugar, até que horas fica]]: entre um lugar e outro ela anda (a caminhada começa quando termina o anterior). vai(id, chega,
    //   fica) adianta a saída do lugar anterior para ela CHEGAR na hora. Uma agenda por dia: a fase e os convites escolhem qual (nunca
    //   duas ordens ao mesmo tempo: o estágio entra no lugar da faculdade, o hospital no lugar do mercado, a festa no lugar da praça).
    function dur(a, b) { const R = rotaEntre(a, b); return R ? R.dur : 0; }
    const conviteDoDia = (C, cena, n) => !!(C && C.dia === n && !cena);
    function encontroDoDia(n) { const c = RO(), E = c.encontro; return E && !E.feito && E.dia === n ? E : null; }
    function agendaDoDia(n) {
      n = n == null ? dia() : n;
      const c = RO(), f = fase(n), d = dsDe(n), L = [['casa', 0]], R = { ini: 0, L };
      const ult = () => L[L.length - 1];
      const vai = (id, chega, fica) => { const a = ult(); a[1] = Math.max(a[1], chega - dur(a[0], id)); L.push([id, fica]); };
      const segue = (id, fica) => { L.push([id, fica]); };
      const E = encontroDoDia(n), lE = E ? LUGAR_ENC[E.lugar] || 'encPier' : null;
      const c60 = conviteDoDia(c.convite60, c.cena60, n), c100 = conviteDoDia(c.convite100, c.cena100, n);
      const noiteEnc = () => { if (!E) { ult()[1] = 24; return; } vai(lE, E.hora, E.hora + 2); segue('casa', 24); };
      if (f === 'enfermeira') {
        if (d <= 4) { vai('hospital', 7.0, 15.0); segue('casa', 0); if (d === 4) { vai('pierFim', 17.8, 18.8); segue('casa', 24); } else ult()[1] = 24; return R; }
        if (d === 5) { vai('praca', 10.0, 12.0); segue('casa', 24); return R; }                // sábado de folga (o pagode da noite é do pagode.js)
        vai('hospital', 7.0, 13.0); segue('casa', 0); noiteEnc(); return R;                     // domingo: o plantão curto
      }
      const sai = n === dia() ? saidaMercado() : 15;
      vai('mercado', H_CHEGA, sai);
      if (d <= 4) {
        const estagio = f === 'estagiaria' && (d === 1 || d === 3);
        if (sai > 16.2) { segue('casa', 24); return R; }                                        // o caixa segurou ela: perde a aula
        segue('casa', 0);
        if (estagio) { vai('hospital', 18.0, 22.0); if (c60) segue('hospFora', 22.9); segue('casa', 24); return R; }
        vai('ponto', 18.45, 18.8); segue('linha', 21.95); segue('casa', 24); return R;           // (7.6.18) o ônibus da faculdade: sobe no ponto e desce nele na volta
      }
      if (d === 5) { segue('casa', 24); return R; }                                             // sábado: o pagode.js leva ela até a praça
      if (c100) { segue('casa', 0); vai('festa', 16.9, 19.6); segue('casa', 24); return R; }      // o domingo da festa (no lugar da praça)
      if (E && lE === 'encPraca') { segue('praca', 18.9); segue('encPraca', E.hora + 2); segue('casa', 24); return R; }
      segue('praca', 17.5); segue('casa', 0); noiteEnc(); return R;
    }
    function rotaEntre(a, b) {
      const k = a + '>' + b; if (M.rotas[k] !== undefined) return M.rotas[k];
      if (a === 'linha' || b === 'linha') {                                   // (7.6.18) da porta do ônibus para o abrigo do ponto (e de lá para onde for)
        const D = lugar('linha'), P0 = lugar('ponto'), dp = [{ x: D.x, z: D.z }, { x: P0.x, z: P0.z }];
        if (a === 'ponto' && b === 'linha') return (M.rotas[k] = api.rotaDePontos(dp.slice().reverse(), VEL_R));
        if (a === 'linha' && b === 'ponto') return (M.rotas[k] = api.rotaDePontos(dp, VEL_R));
        if (a === 'linha') {                                                  // desce e contorna o abrigo pela calçada, com folga (não passa atrás do painel)
          const R2 = rotaEntre('ponto', b); if (!R2) return null;
          const X = api.PONTO.x, volta = [dp[0], { x: X - 1.3, z: 7.3 }, { x: X - 3.6, z: 7.7 }, { x: X - 3.6, z: 10.8 }];
          let i = 0; while (i < R2.pts.length - 1 && R2.pts[i].z < 11.5 && Math.abs(R2.pts[i].x - X) < 6) i++;   // o resto do caminho, depois do abrigo
          return (M.rotas[k] = api.rotaDePontos(volta.concat(R2.pts.slice(i)), VEL_R));
        }
        const R2 = rotaEntre(a, 'ponto'); return R2 ? (M.rotas[k] = api.rotaDePontos(R2.pts.concat([dp[0]]), VEL_R)) : null;
      }
      const A0 = lugar(a), B0 = lugar(b), Pc = portaR(); if (!A0 || !B0 || !S().rede || !Pc) return null;   // (sem guardar: a rede pode chegar depois)
      const PI = api.PIER, basePier = { x: PI.x1 + 1.1, z: (PI.z0 + PI.z1) / 2 }, noPier = (id) => id === 'encPier' || id === 'pierFim';
      const emCasa = (id) => id === 'casa' || id === 'festa';
      const fora = (id, L0) => emCasa(id) ? Pc.rua : noPier(id) ? basePier : { x: L0.x, z: L0.z };
      const de = fora(a, A0), para = fora(b, B0);
      let pts = [];
      if (a === 'casa') pts.push(Pc.dentro, Pc.porta);
      else if (a === 'festa') pts.push({ x: A0.x, z: A0.z });
      else if (noPier(a)) pts.push({ x: A0.x, z: A0.z }, A0.meio);
      else pts.push({ x: A0.x, z: A0.z });
      pts.push({ x: de.x, z: de.z });
      if (!(emCasa(a) && emCasa(b))) {
        const at = atalho(de, para);
        if (at) pts = pts.concat(at);
        else try { pts = pts.concat(api.rotaGente(de.x, de.z, para.x, para.z).map((p) => ({ x: p.x, z: p.z }))); } catch (e) { /* reta */ }
        pts.push({ x: para.x, z: para.z });
      } else pts = [pts[0], Pc.porta];
      if (b === 'casa') pts.push(Pc.porta, Pc.dentro);
      else if (noPier(b)) pts.push(B0.meio, { x: B0.x, z: B0.z });
      else pts.push({ x: B0.x, z: B0.z });
      const limpo = [pts[0]]; for (const p of pts.slice(1)) { const q = limpo[limpo.length - 1]; if (Math.hypot(p.x - q.x, p.z - q.z) > 0.05) limpo.push(p); }
      return (M.rotas[k] = api.rotaDePontos(limpo, VEL_R));
    }
    // um trecho reto sem parede, cerca nem lago no meio (com folga) · o atalho: reto, em L ou pela grade da cidade (o mesmo da Carla)
    function segLivre(a, b) {
      const L = colCidade() || [], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5));
      for (let i = 0; i <= n; i++) {
        const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n;
        for (const c of L) if (x > c.x0 - 0.45 && x < c.x1 + 0.45 && z > c.z0 - 0.45 && z < c.z1 + 0.45) return false;
        if (api.dentroLago && api.dentroLago(x, z, 1.2)) return false;
      }
      return true;
    }
    function grade() {
      if (M.grade) return M.grade;
      const X0 = -120, Z0 = -76, W = 240, H = 152, b = new Uint8Array(W * H);
      for (const c of colCidade() || []) for (let i = Math.max(0, Math.floor(c.x0 - 0.6 - X0)); i <= Math.min(W - 1, Math.floor(c.x1 + 0.6 - X0)); i++) for (let k = Math.max(0, Math.floor(c.z0 - 0.6 - Z0)); k <= Math.min(H - 1, Math.floor(c.z1 + 0.6 - Z0)); k++) b[k * W + i] = 1;
      if (api.dentroLago) for (let i = 0; i < W; i++) for (let k = 0; k < H; k++) if (api.dentroLago(X0 + i + 0.5, Z0 + k + 0.5, 1.4)) b[k * W + i] = 1;
      return (M.grade = { X0, Z0, W, H, b });
    }
    function atalho(de, para) {
      if (segLivre(de, para)) return [];
      for (const m of [{ x: de.x, z: para.z }, { x: para.x, z: de.z }]) if (segLivre(de, m) && segLivre(m, para)) return [m];
      const Gd = grade(), cel = (p) => { const i = Math.floor(p.x - Gd.X0), k = Math.floor(p.z - Gd.Z0); return (i < 0 || k < 0 || i >= Gd.W || k >= Gd.H) ? -1 : k * Gd.W + i; };
      const livre = (c) => c >= 0 && !Gd.b[c];
      const perto = (c0) => { if (c0 < 0) return -1; if (livre(c0)) return c0; const i0 = c0 % Gd.W, k0 = Math.floor(c0 / Gd.W); for (let r = 1; r < 4; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < Gd.W && k < Gd.H && livre(k * Gd.W + i)) return k * Gd.W + i; } return -1; };
      const a = perto(cel(de)), z = perto(cel(para)); if (a < 0 || z < 0) return null;
      const ant = new Int32Array(Gd.W * Gd.H).fill(-1), fila = new Int32Array(Gd.W * Gd.H); let ini = 0, fim = 0; fila[fim++] = a; ant[a] = a;
      while (ini < fim) {
        const c = fila[ini++]; if (c === z) break; const i = c % Gd.W, k = Math.floor(c / Gd.W);
        for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= Gd.W || nk >= Gd.H) continue; const n = nk * Gd.W + ni;
          if (ant[n] >= 0 || Gd.b[n]) continue; if (di && dk && (Gd.b[k * Gd.W + ni] || Gd.b[nk * Gd.W + i])) continue;
          ant[n] = c; fila[fim++] = n;
        }
      }
      if (ant[z] < 0) return null;
      const cm = []; for (let c = z; c !== a; c = ant[c]) cm.push({ x: Gd.X0 + (c % Gd.W) + 0.5, z: Gd.Z0 + Math.floor(c / Gd.W) + 0.5 }); cm.reverse();
      const out = []; let p0 = de, i = 0;
      while (i < cm.length) { let j = cm.length - 1; while (j > i && !segLivre(p0, cm[j])) j--; out.push(cm[j]); p0 = cm[j]; i = j + 1; }
      return out;
    }
    function zerarRotas() { M.rotas = {}; M.grade = null; M.eCache = null; }
    // o estado agora: { onde: 'casa' | 'mercado' | 'hospital' | 'linha' (no ônibus) | 'anda' | <lugar>, ... }
    // (8.0.15) a Rosa mora com o jogador na cidade grande e ganhou o espaço de cuidados dela lá: não vem mais ao hospital daqui. O plantão
    //   continua (a enfermaria tem gente): quem fica é a Celina, a substituta (rosaDentro). Na rua ela não aparece indo nem voltando.
    const presenteada = () => !!(api.parPresenteado && api.parPresenteado('rosa'));
    function estado(h) { const e = estado0(h); return presenteada() && (e.onde === 'hospital' || e.onde === 'hospFora' || (e.onde === 'anda' && (e.de === 'hospital' || e.para === 'hospital'))) ? { onde: 'casa', desde: 0, ate: 24 } : e; }
    function estado0(h) {
      const n = dia(); h = h == null ? dd().hora : h;
      const Ag = agendaDoDia(n); let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) {
        const [id, ate] = Ag.L[i];
        if (i > 0) { const ant = Ag.L[i - 1][0]; if (ant !== id) { const R = rotaEntre(ant, id), du = R ? R.dur : 0; if (h < t + du) return { onde: 'anda', R, k: du ? (h - t) / du : 1, de: ant, para: id }; t += du; } }
        const fim = Math.max(ate, t + 0.25);
        if (h < fim) return { onde: id, desde: t, ate: fim, i };
        t = fim;
      }
      return { onde: 'casa' };
    }
    // o lugar dela no banco da praça fica guardado desde a manhã nos dias em que ela vai para lá (no domingo o povo da feira senta em tudo)
    const RESERVA = { rosa: true, reserva: true };
    function reservarBanco() {
      const Ag = agendaDoDia(), vai = Ag.L.some((q) => q[0] === 'praca' || q[0] === 'encPraca'), h = dd().hora; if (!vai && !M.reservou) return;
      const B = vai ? fixarBanco() : null; if (vai && !B) return; const l0 = B ? (B.lugares.find((l) => !l.ocupado || l.ocupado === RESERVA || l.ocupado === M.A) || B.lugares[0]) : M.reservou;
      let fimP = 0; if (vai) { const e = estadoAgora(); fimP = (e.onde === 'praca' || e.onde === 'encPraca') ? e.ate : 24; }
      const quer = vai && h >= 6 && (h < fimP || estadoAgora().onde === 'anda');
      if (quer && !l0.ocupado) l0.ocupado = RESERVA;
      if (!quer && l0.ocupado === RESERVA) l0.ocupado = null;
      if (quer && l0.ocupado === RESERVA) M.reservou = l0;
      if (!quer && M.reservou && M.reservou.ocupado === RESERVA) M.reservou.ocupado = null;
      if (!quer) M.reservou = null;
    }
    // a hora em que ela chega em casa hoje (a última volta do dia): o pagode.js não tira ela de casa antes disso (sábado)
    function livreAs() {
      const Ag = agendaDoDia(); let t = Ag.ini;
      for (let i = 0; i < Ag.L.length; i++) { const [id, ate] = Ag.L[i]; if (i > 0) { const ant = Ag.L[i - 1][0]; if (ant !== id) t += dur(ant, id); } if (id === 'casa' && i === Ag.L.length - 1) return t + 0.03; t = Math.max(ate, t + 0.25); }
      return null;
    }
    function estadoAgora() { const k = dia() + ':' + dd().hora; if (!M.eCache || M.eCache.k !== k) M.eCache = { k, e: estado() }; return M.eCache.e; }
    function roupaDe(e) {
      const c = RO(), h = dd().hora, E = c.encontro, f = fase();
      if (E && !E.feito && E.dia === dia() && h >= E.hora - 1.2 && h < E.hora + 2.2) return 'encontro';
      const o = e.onde === 'anda' ? (e.para === 'casa' ? e.de : e.para) : e.onde;
      if (o === 'mercado') return 'mercado';
      if (o === 'hospital' || o === 'hospFora' || o === 'festa') return f === 'enfermeira' || o === 'festa' ? 'enfermeira' : 'estagio';
      return 'casual';
    }

    // ================================================================ o boneco dela
    function ator(roupa, cena) {
      if (M.A && M.roupa === roupa) return M.A; if (M.A && !cena && !M.A.oculto && !S().dentro && S().modo !== 'cena' && api.noQuadro && api.noQuadro(M.A.x, M.A.z, 70)) return M.A;   // (8.18.0) não troca de roupa à vista
      if (M.A) { largar(M.A); M.A.pnFim = true; api.descartarPessoa(M.A); M.A = null; }
      const R = ROUPAS[roupa] || ROUPAS.casual, A = api.criarNPCFixo(apRosa(), true, R[0], R[1]);
      if (roupa === 'mercado') aventalEm(A); else if (roupa === 'estagio') crachaEm(A, '#1f7a4d'); else if (roupa === 'enfermeira') crachaEm(A, '#2f6f9a');
      A.tipo = 'rosaRua'; A.rotina = true; A.vel = VEL_R; M.A = A; M.roupa = roupa; api.sumirV(A); A.ondeAtual = null;
      return A;
    }
    // larga tudo o que estava fazendo (props, assento, pose)
    function largar(A) {
      if (!A) return;
      for (const k of ['livro', 'prancheta', 'ficha', 'bolo']) { if (A[k]) soltar(A[k]); A[k] = null; }
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null;
      A.sentado = false; A.chao = false; A.gesto = null; A.comendo = 0; A.poseFn = null;
      if (A.m && A.m.corpo) { A.m.corpo.rotation.y = 0; A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; }
      if (A.m) { for (const b of [A.m.bracoE, A.m.bracoD]) if (b) { b.rotation.x = 0; b.rotation.z = 0; if (b.cotovelo) usarCotovelo(b, 0, 0); } if (A.m.pernaE) { A.m.pernaE.rotation.z = A.m.pernaD.rotation.z = 0; usarJoelhos(A.m, 0, 0); } if (A.m.cabecaLigada) usarCabeca(A.m, 0); }
    }
    function some() { const A = M.A; if (A && !A.oculto) { api.sumirV(A); A.andando = false; largar(A); A.ondeAtual = null; } }

    // ---- as poses (por cima do poseAtor)
    function poseColo(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.42; b.rotation.x = s * 0.06; usarCotovelo(b, 0, 0.8); } }
    function poseCansada(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.78; b.rotation.x = s * 0.1; usarCotovelo(b, 0, 0.55); } if (m.cabecaLigada) usarCabeca(m, -0.34); }
    function poseBracosCruzados(A, m) { for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = 0.5; b.rotation.x = s * 0.32; usarCotovelo(b, 0, 1.55); } }
    function posePrancheta(A, m) { for (const b of [m.bracoE, m.bracoD]) { b.rotation.z = 0.35; b.rotation.x = 0; usarCotovelo(b, 0, 1.25); } if (m.cabecaLigada) usarCabeca(m, -0.22); }
    // segurando algo apoiado nos joelhos (o prato, o livro aberto, as fichas): os braços para a frente e as mãos nas beiradas
    function poseJoelhos(A, m) { for (const b of [m.bracoE, m.bracoD]) { b.rotation.z = 0.62; b.rotation.x = 0; usarCotovelo(b, 0, 0.55); } if (m.cabecaLigada) usarCabeca(m, -0.28); }
    const poseBolo = poseJoelhos, poseLeMao = poseJoelhos;
    function noJoelho(A, obj, esc) { obj.scale.setScalar(esc || 1.5); obj.position.set(0.5, 0.86, 0); obj.rotation.z = -0.32; A.m.corpo.add(obj); return obj; }   // deitado nos joelhos, inclinado para a frente (aparece de longe)
    function pernasPier(A, m, bal) { const s = Math.sin((A.tP = (A.tP || 0) + 1 / 60) * 1.1 + (A.fase || 0)) * (bal || 0.06); m.pernaE.rotation.z = m.pernaD.rotation.z = 1.5; usarJoelhos(m, -0.95 + s, -0.95 - s); }
    function posePierOlha(A, m) { pernasPier(A, m, 0.16); for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) { b.rotation.z = -0.32; b.rotation.x = s * 0.32; usarCotovelo(b, 0, 0.25); } if (m.cabecaLigada) usarCabeca(m, 0.06); }

    // ================================================================ todo quadro
    function tick(dt) {
      const s = S(); if (!s || !s.dados) return;
      if (M.cena) { esconderZona(); return; }
      M.tAg -= dt; if (M.tAg <= 0) { M.tAg = 1; try { checarCompromissos(); } catch (e) { if (!M.erroC) { M.erroC = true; console.warn('[Rosa] compromissos:', e); } } if (!s.dentro) try { reservarBanco(); } catch (e) { /* sem banco */ } }
      if (s.dentro) { if (M.A && !M.A.oculto) some(); tickDentro(dt); return; }
      const e = api.fut().ligou ? estadoAgora() : { onde: 'casa' };
      if (tickLinhaRosa(e, dt)) return;                                     // (7.6.18) o ônibus da faculdade (esperar, entrar, descer)
      if (e.onde === 'casa' || e.onde === 'mercado' || e.onde === 'hospital' || e.onde === 'linha') { some(); return; }
      if (e.onde === 'praca' || e.onde === 'encPraca' || (e.onde === 'anda' && (e.para === 'praca' || e.para === 'encPraca'))) fixarBanco();
      const A = ator(roupaDe(e)); A.ctx = e.onde === 'anda' ? (e.para === 'ponto' ? 'ponto' : 'anda') : e.onde;
      if (A.fala) { A.andando = false; return; }
      if (A.ondeAtual !== e.onde) { A.ondeAtual = e.onde; largar(A); chao(A); }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 3.2;
      if (e.onde === 'anda') {
        if (!e.R) { some(); return; }
        const p = A.oculto ? api.pontoNaRota(e.R, e.k) : api.pontoComDesvio(A, e.R, e.k, true, VEL_R, dt);
        if (A.oculto) { api.surgirV(A, p.x, p.z, p.yaw); A.atrasoM = 0; A.offDJ = 0; registrarFala(A); }
        A.x = p.x; A.z = p.z; A.yawAlvo = p.yaw; A.andando = true; A.correndo = !!p.pressa; A.vel = VEL_R;
        if (e.para === 'praca') { const Lp = lugar('praca'); if (Lp && Lp.a && (!Lp.a.ocupado || Lp.a.ocupado === RESERVA)) Lp.a.ocupado = A; A.assentoUsado = Lp && Lp.a && Lp.a.ocupado === A ? Lp.a : A.assentoUsado; }   // o banco fica guardado para ela
        const Pc = portaR(); if (Pc && Math.hypot(A.x - Pc.porta.x, A.z - Pc.porta.z) < 2.0) { try { api.portaCasa(Pc.C, 1.2); } catch (er) { /* sem porta */ } }
        for (const L0 of [lugar(e.de), lugar(e.para)]) if (L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 2.2) { try { api.abrirPorta(L0.porta, 1.0); } catch (er) { /* nada */ } }
        const chegaPorta = (id) => { const L0 = lugar(id); return L0 && L0.porta && Math.hypot(A.x - L0.x, A.z - L0.z) < 0.35; };   // entrou no mercado / no hospital
        if ((Pc && Math.hypot(A.x - Pc.dentro.x, A.z - Pc.dentro.z) < 0.45) || (e.k > 0.98 && chegaPorta(e.para)) || (e.k < 0.02 && chegaPorta(e.de)) || (e.para === 'linha' && e.k > 0.97)) some();
        return;
      }
      const L0 = lugar(e.onde); if (!L0) { some(); return; }
      if (A.oculto) { api.surgirV(A, L0.x, L0.z, L0.yaw || 0); registrarFala(A); }
      const olhaJog = (yaw0) => (perto ? yawPara(J.x - A.x, J.z - A.z) : yaw0);
      if (e.onde === 'praca' || e.onde === 'encPraca' || e.onde === 'encDeque') {
        if (L0.a && L0.a.ocupado === RESERVA) L0.a.ocupado = null;                 // o lugar guardado para ela
        let a = L0.a; if (a && a.ocupado && a.ocupado !== A && L0.B) a = L0.B.lugares.find((q) => !q.ocupado || q.ocupado === A) || a;   // o outro lugar do banco
        if (a && !A.sentado) { if (a.ocupado && a.ocupado !== A) { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; return; } a.ocupado = null; sentarA(A, a); A.assentoUsado = a; }
        if (e.onde === 'praca') { if (!A.livro) A.livro = noJoelho(A, livroMesh(), 1.5); A.livro.visible = !perto; A.poseFn = perto ? null : poseLeMao; }
        else A.poseFn = poseColo;
        return;
      }
      if (e.onde === 'encPier') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(Math.PI); return; }
      if (e.onde === 'pierFim') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseBracosCruzados; return; }
      if (e.onde === 'ponto') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseBracosCruzados; return; }
      if (e.onde === 'hospFora') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = perto ? null : poseBracosCruzados; return; }
      if (e.onde === 'festa') { A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = olhaJog(L0.yaw); A.poseFn = null; return; }
      A.x = L0.x; A.z = L0.z; chao(A); A.andando = false;
    }

    // ================================================================ (7.6.18) O ÔNIBUS DA FACULDADE (o da linha, do cidade.js)
    //   A ida: ela chega no ponto antes do horário e espera; quando o ônibus para e abre a porta, ela anda até a porta e entra. Se ele
    //   atrasar (o do clube no ponto, trânsito), ela continua esperando no ponto (e segura o ônibus enquanto anda até ele).
    //   A volta: o ônibus chega um pouco antes; na hora ela desce pela porta e vai para casa passando pelo abrigo.
    //   Sem ônibus (o jogador estava longe, dentro de algum lugar, a hora pulou), a agenda de sempre: ela some no ponto / aparece no caminho.
    function viagensLinha() {
      const Ag = agendaDoDia(), i = Ag.L.findIndex((q) => q[0] === 'linha'); if (i < 1) return [];
      return [{ quem: 'rosa', tipo: 'sobe', h: Ag.L[i - 1][1] }, { quem: 'rosa', tipo: 'desce', h: Ag.L[i][1] }];
    }
    function tickLinhaRosa(e, dt) {
      const Lh = api.linha; if (!Lh) return false;
      const V = viagensLinha(); if (!V.length) return false;
      const s = S(), h = dd().hora, n = dia(), sobe = V[0], desce = V[1], kS = n + ':s', kD = n + ':d', J = s.jog;
      const vis = M.A && !M.A.oculto;
      if (M.noOnibus === kS && (e.onde === 'ponto' || e.onde === 'linha' || (e.onde === 'anda' && e.para === 'linha'))) { some(); return true; }   // já entrou: vai dentro dele
      if (M.subiu !== kS && h >= sobe.h - 0.45 && h < sobe.h + 0.7 && (e.onde === 'ponto' || e.onde === 'linha' || (e.onde === 'anda' && e.para === 'linha'))) {
        const st = Lh.estado('rosa', 'sobe', sobe.h);
        if (st === 'feito' || st === 'foi' || st === null) { if (!M.entrando) { if (st !== null || h >= sobe.h) M.subiu = kS; return false; } }
        if (e.onde !== 'ponto' && !vis) { M.subiu = kS; return false; }   // não estava à vista: já foi
        const A = ator(roupaDe(e)); A.ctx = 'ponto';
        if (A.oculto) return false;
        Lh.esperando('rosa', 'sobe', sobe.h);                                  // segura o ônibus (e, atrasado, ele ainda vem)
        if (A.fala) { A.andando = false; return true; }
        if (A.ondeAtual !== 'ponto') { A.ondeAtual = 'ponto'; largar(A); }
        if (M.entrando || st === 'parado') {
          if (!M.entrando) { M.entrando = true; largar(A); A.poseFn = null; }
          const D = lugar('linha'), dx = D.x - A.x, dz = D.z - A.z, d = Math.hypot(dx, dz);
          if (d < 0.08) { some(); M.entrando = false; M.subiu = kS; M.noOnibus = kS; Lh.feito('rosa', 'sobe', sobe.h); return true; }
          const passo = Math.min(d, VEL_R * dt), nx = A.x + dx / d * passo, nz = A.z + dz / d * passo;
          if (J && Math.hypot(J.x - nx, J.z - nz) < 0.55) { A.andando = false; return true; }   // o jogador na frente: espera ele sair
          A.x = nx; A.z = nz; chao(A); A.yawAlvo = yawPara(dx, dz); A.andando = true; A.correndo = false; A.vel = VEL_R;
          return true;
        }
        if (e.onde === 'ponto') return false;                                  // no horário: a agenda de sempre (em pé no ponto)
        const L0 = lugar('ponto'), perto = J && Math.hypot(J.x - A.x, J.z - A.z) < 3.2;   // atrasou: continua esperando
        A.x = L0.x; A.z = L0.z; chao(A); A.andando = false; A.yawAlvo = perto ? yawPara(J.x - A.x, J.z - A.z) : L0.yaw; A.poseFn = perto ? null : poseBracosCruzados;
        return true;
      }
      if (M.entrando) M.entrando = false;
      if (desce && M.desceu !== kD && h >= desce.h - 0.3 && h < desce.h + 0.7 && e.onde === 'anda' && e.de === 'linha') {
        const st = Lh.estado('rosa', 'desce', desce.h);
        if (st === 'vem') { some(); return true; }                            // ainda dentro do ônibus (ele está chegando)
        M.desceu = kD;
        if (st === 'parado' && e.R) {                                          // desce pela porta: começa a caminhada dali (atrasada, recupera)
          const A = ator(roupaDe(e)), D = lugar('linha');
          if (A.oculto) { api.surgirV(A, D.x, D.z, D.yaw); registrarFala(A); }
          A.ondeAtual = 'anda'; A.atrasoM = Math.max(0, e.k * e.R.L); A.offDJ = 0;
          Lh.feito('rosa', 'desce', desce.h);
        }
        return false;
      }
      return false;
    }

    // ================================================================ LÁ DENTRO DO HOSPITAL (o estágio e o plantão): na enfermaria, com a prancheta
    const SPOT_H = { x: -6.8, z: 6.55, yaw: 2.68 };                        // no pé da 2ª maca, do lado da sala (a cortina fica atrás dela), olhando a paciente (a 1ª maca é a do desmaio de fome)
    function noHospital() { if (presenteada()) { try { return estado0().onde === 'hospital'; } catch (e) { return false; } } const e = estadoAgora(); return e.onde === 'hospital'; }   // (8.0.15) presenteada: o horário do plantão é o mesmo, com a Celina
    function rosaDentro(R, chegando) {
      const f = fase(), Rr = ROUPAS[f === 'enfermeira' ? 'enfermeira' : 'estagio'], sub = presenteada() && !!api.criarSubst;
      const A = sub ? api.criarSubst('rosa', ROUPAS.enfermeira[0], ROUPAS.enfermeira[1]) : api.criarNPCFixo(apRosa(), true, Rr[0], Rr[1]); crachaEm(A, f === 'enfermeira' || sub ? '#2f6f9a' : '#1f7a4d');
      if (sub) S().npcs.push(A);   // (8.0.15) a Celina (o criarSubst não põe no S.npcs)
      A.tipo = 'cena'; A.vel = 1.1; A.y = 0;
      const ent = (R && R.entrada) || { x: 0, z: 6.5 };
      if (chegando) { A.x = ent.x; A.z = ent.z; A.yaw = A.yawAlvo = Math.PI / 2; A.vai = { x: SPOT_H.x, z: SPOT_H.z }; }
      else { A.x = SPOT_H.x; A.z = SPOT_H.z; A.yaw = A.yawAlvo = SPOT_H.yaw; A.prancheta = pranchetaMesh(); A.m.corpo.add(A.prancheta); A.poseFn = posePrancheta; }
      if (!sub) registrarFala(A); return A;
    }
    function entrou(nome, R) {
      if (nome !== 'hospital' || !R) return;
      M.salaH = R; M.dentroSai = false;
      if (noHospital() && !M.dentroA) M.dentroA = rosaDentro(R, false);
    }
    function tiraDentro() { const A = M.dentroA; if (!A) return; try { soltar(A.prancheta); api.descartarPessoa(A); } catch (e) { /* nada */ } M.dentroA = null; const s = S(); if (s && s.falantesExtra && s.falantesExtra.rosa && s.falantesExtra.rosa.A === A) delete s.falantesExtra.rosa; if (s && s.falantesExtra) delete s.falantesExtra.subst_rosa; }
    function saiu(nome) { if (nome && nome !== 'hospital') return; tiraDentro(); M.salaH = null; M.dentroSai = false; }
    // anda reto até o ponto (dentro da sala não tem obstáculo entre a porta e a enfermaria a não ser as macas: o caminho passa pelo corredor da faixa azul)
    //   com o jogador no caminho ela para (até 1,2 s) e depois contorna por um ponto de lado, em vez de passar por dentro dele
    function passoDentro(A, alvo, dt) {
      const dx = alvo.x - A.x, dz = alvo.z - A.z, d = Math.hypot(dx, dz); if (d < 0.06) { A.andando = false; A.espera = 0; return true; }
      const v = Math.min(d, A.vel * dt), nx = A.x + dx / d * v, nz = A.z + dz / d * v, J = S().jog;
      if (Math.hypot(J.x - nx, J.z - nz) < 0.62 && Math.hypot(J.x - nx, J.z - nz) < Math.hypot(J.x - A.x, J.z - A.z)) {
        A.andando = false; A.espera = (A.espera || 0) + dt; A.yawAlvo = yawPara(dx, dz);
        if (A.espera > 1.2) { A.espera = 0; const px = -dz / d, pz = dx / d, sg = ((J.x - A.x) * px + (J.z - A.z) * pz) > 0 ? -1 : 1; const desvio = { x: A.x + dx / d * 0.5 + px * sg * 0.95, z: A.z + dz / d * 0.5 + pz * sg * 0.95 }; if (A.rotaD) A.rotaD.unshift(desvio); else if (A.vai) A.vaiAntes = desvio; }
        return false;
      }
      A.espera = 0; A.x = nx; A.z = nz; A.yawAlvo = yawPara(dx, dz); A.andando = true; return false;
    }
    function tickDentro(dt) {
      const s = S(), D = s.dentro; if (!D || D.nome !== 'hospital' || !M.salaH) return;
      const quer = noHospital(), A = M.dentroA;
      if (quer && !A && !M.dentroSai) { M.dentroA = rosaDentro(M.salaH, true); return; }   // chegou para o plantão com o jogador lá dentro: entra pela porta
      if (!A || A.fala) { if (A) A.andando = false; return; }
      if (!quer && !M.dentroSai) { M.dentroSai = true; soltar(A.prancheta); A.prancheta = null; A.poseFn = null; A.rotaD = [{ x: -1.2, z: 3.4 }, (M.salaH.saida || M.salaH.entrada || { x: 0, z: 7 })]; }
      if (M.dentroSai) { const alvo = A.rotaD && A.rotaD[0]; if (!alvo) { tiraDentro(); M.dentroSai = false; return; } if (passoDentro(A, alvo, dt)) { A.rotaD.shift(); if (!A.rotaD.length) { tiraDentro(); M.dentroSai = false; } } return; }
      if (A.vai && A.vaiAntes) { if (passoDentro(A, A.vaiAntes, dt)) A.vaiAntes = null; return; }
      if (A.vai) { if (passoDentro(A, A.vai, dt)) { A.vai = null; A.yawAlvo = SPOT_H.yaw; A.prancheta = pranchetaMesh(); A.m.corpo.add(A.prancheta); A.poseFn = posePrancheta; } return; }
      const J = s.jog, perto = Math.hypot(J.x - A.x, J.z - A.z) < 2.6; A.yawAlvo = perto ? yawPara(J.x - A.x, J.z - A.z) : SPOT_H.yaw; A.poseFn = perto ? null : posePrancheta; if (A.prancheta) A.prancheta.visible = !perto;
    }
    function alvosDentro(v) {
      const s = S(), D = s.dentro, A = M.dentroA; if (!D || D.nome !== 'hospital' || !A || A.fala || A.vai || M.dentroSai || M.cena) return;
      if (A.subst) { v.push({ x: A.x + 0.7, z: A.z, r: 1.9, txt: api.rotSubst('rosa'), fn: async () => { A.fala = true; try { await api.falarSubst('rosa'); } finally { A.fala = false; } }, y: 2.6, pri: true }); return; }   // (8.0.15) a Celina: 6 falas
      v.push({ x: A.x + 0.7, z: A.z, r: 1.9, txt: T(TX.falar), fn: () => conversar('hospital', A), y: 2.6, pri: true });
    }

    // ================================================================ CONVERSAR
    function alvos(v) {
      const s = S(); if (M.cena || s.dentro) return;
      const A = M.A, c = RO(), hoje = dia(), h = dd().hora;
      if (!A || A.oculto || A.fala) return;
      const E = encontroDoDia(hoje);
      const encAgora = E && h >= E.hora - 0.25 && h < E.hora + 1.5 && A.ondeAtual === (LUGAR_ENC[E.lugar] || 'encPier');
      const yA = A.sentado ? 2.0 : 2.7, conv = (k, ck) => c[k] && c[k].dia === hoje && !c[ck];
      if (encAgora) v.push({ x: A.x, z: A.z, r: 2.4, txt: T(TX.encontrar), fn: () => encontro(E), y: yA, pri: true });
      else if (A.ctx === 'praca' && conv('convite30', 'cena30') && h >= 15.5) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena30, y: yA, pri: true });
      else if (A.ctx === 'hospFora' && conv('convite60', 'cena60') && h >= 21.95) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena60, y: yA, pri: true });
      else if (A.ctx === 'festa' && conv('convite100', 'cena100') && h >= 16.7) v.push({ x: A.x, z: A.z, r: 2.6, txt: T(TX.encontrar), fn: cena100, y: yA, pri: true });
      else v.push({ x: A.x, z: A.z, r: 2.1, txt: T(TX.falar), fn: () => conversar(A.ctx || 'anda', A), y: yA, pri: true });
    }
    const namoraLucia = () => !!(api.namorandoLucia && api.namorandoLucia()), namoraJulia = () => !!(api.namorandoJulia && api.namorandoJulia()), namoraJoao = () => !!(api.namorandoJoao && api.namorandoJoao());
    const namoraOutra = () => namoraLucia() || namoraJulia() || namoraJoao() || !!(api.namorandoCadu && api.namorandoCadu());   // (7.6.19) o Cadu
    // o "oi" do lugar agora (o pagode.js também pergunta, para ela não falar de prova depois de formada)
    function oiAgora(ctx) { const g = OI[ctx === 'encPraca' || ctx === 'encDeque' ? 'praca' : ctx] || OI.anda, f = letra(fase()); const L = g[f] || (f === 'g' ? g.e : null) || g.e || g.f || g.g; return L ? tt(pk(L)) : null; }
    // ctx: 'anda' | 'ponto' | 'praca' | 'pierFim' | 'hospital' | 'mercado' (o caixa: o mercado.js já cumprimentou e manda o papo dele em o.papo)
    async function conversar(ctx, A, o) {
      const s = S(), d = dd(), J = s.jog, c = RO();
      registrarFala(A); A.fala = true; A.andando = false;
      if (!A.sentado) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
      J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      const poseAntes = A.poseFn; if (A.poseFn) { A.poseFn = null; if (A.livro) A.livro.visible = false; if (A.prancheta) A.prancheta.visible = false; }
      try {
        if (ctx !== 'mercado') {
          if (!conheceu()) { const m = d.mercado || (d.mercado = {}); m.rosaConheceu = true; for (const l of PRIMEIRA) await fala('rosa', tt(l)); api.papoAmizade('rosa', 2); api.revelarCasaNPC('rosa'); c.oi = true; gravar(); return; }
          if (!c.oi) { c.oi = true; api.revelarCasaNPC('rosa'); }
          const ab = api.falaAmizade('rosa');
          if (ab && ab.est === 'corte') { if (ab.l) await fala('rosa', ab.l); return; }
          const k = dia() + ':' + ctx, vistos = d.rosaOi || (d.rosaOi = {});
          for (const q of Object.keys(vistos)) if (!q.startsWith(dia() + ':')) delete vistos[q];
          if (ab && ab.l && ab.est !== 'amigo') await fala('rosa', ab.l);      // amizade negativa (ou o visual novo do jogador)
          else if (c.namorando) { if (!(await api.relOrigem('rosa'))) await fala('rosa', tt(pk(OI_NAMORO))); }
          else if (!vistos[k]) { vistos[k] = 1; const l = oiAgora(ctx); if (l) await fala('rosa', l); }
          else if (ab && ab.l && fase() !== 'enfermeira') await fala('rosa', ab.l);
          else { const l = oiAgora(ctx); if (l) await fala('rosa', l); }
        }
        const ops = [['papo', T(TX.conversar)]], val = api.Amizade.valor('rosa');
        if (api.relPode('rosa') && val >= 50 && !c.fechou && !c.recusou && !c.namorando && !(c.encontro && !c.encontro.feito)) ops.push(['sair', T(TX.sair)]);
        if (api.relPode('rosa') && fem() && ctx !== 'mercado' && ctx !== 'hospital' && val >= 100 && c.cena100 && c.cena100 !== 'grossa' && !c.namorando) ops.push(['namoro', T(TX.namoro)]);   // o pedido é uma cena na rua (no caixa e no plantão, não)
        if (c.namorando && api.relTermina()) ops.push(['terminar', api.relTxt()]);   // (8.1.8) terminar por conta própria (relacoes.js)
        api.opcoesExtra('rosa', ops);                                        // (8.11.0) chamar para o terreiro e, no Natal, dar o presente (passeio.js, festasVila.js)
        ops.push(['tchau', T(TX.tchau)]);
        const r = await Escolha.mostrar(tt(TX.oQue), ops.map((q) => q[1])); Dialogo.esconder();
        const op = (ops[r] || [])[0];
        if (op === 'terminar') { await api.relTerminar('rosa'); return; }
        if (await api.opExtra(op, 'rosa', A)) return;
        if (op === 'papo') { if (ctx === 'mercado' && o && o.papo) await o.papo(); else await papo(); }
        else if (op === 'sair') await chamarSair();
        else if (op === 'namoro') { A.fala = false; A.poseFn = poseAntes; await pedirNamoro(A, ctx); return; }
      } finally {
        Dialogo.esconder(); A.fala = false; if (!M.cena && A.poseFn == null && poseAntes) A.poseFn = poseAntes;
        api.gravar(d.ponto || 'chegada');
      }
    }
    async function papo() {
      const d = dd(), us = d.rosaPapo || (d.rosaPapo = {}), f = letra(fase());
      if (await api.recusaPapo('rosa')) return;
      const L = f === 'g' ? PAPOS.g.concat(PAPOS.e.slice(2)) : PAPOS[f];
      const i = (us[f] | 0) % L.length; us[f] = (us[f] | 0) + 1;
      const Q = L[i];
      await fala('rosa', tt(Q.p));
      const r = await Escolha.mostrar(tt(Q.p), Q.ops.map((q) => tt(q[0])).concat([tt(Q.c[0])]));
      if (r === Q.ops.length) { await api.falaGrossa('rosa', 'rosa', tt(Q.c[0]), tt(Q.c[1])); return; }
      const Rr = Q.ops[r] || Q.ops[0]; await fala('jog', tt(Rr[0])); await fala('rosa', tt(Rr[1]));
      api.papoAmizade('rosa', 2);
    }

    // ================================================================ CHAMAR PARA SAIR (50) — jogadora: domingo · jogador: a recusa
    const ORDEM_ENC = ['praca', 'pier', 'deque'];
    function proximoDomingo() { const d = ds(), h = dd().hora; let k = (6 - d + 7) % 7; if (k === 0 && h >= 16.5) k = 7; let n = dia() + k; const c = RO(); if (c.convite100 && c.convite100.dia === n && !c.cena100) n += 7; return n; }
    async function chamarSair() {
      const c = RO();
      await fala('jog', tt(X('Rosa... bora sair um dia desses? Só nós dois. Tipo um encontro.|Rosa... bora sair um dia desses? Só nós duas. Tipo um encontro.', 'Rosa... want to go out one of these days? Just the two of us. Like a date.', 'Rosa... ¿salimos un día de estos? Solo nosotros dos. Como una cita.|Rosa... ¿salimos un día de estos? Solo nosotras dos. Como una cita.', 'Rosa... usciamo uno di questi giorni? Solo noi due. Tipo un appuntamento.', 'Rosa... on sort un de ces jours ? Juste nous deux. Genre un rendez-vous.')));
      if (!fem()) {                                                     // o jogador: a Rosa gosta de mulher, e diz isso com todo o respeito
        await fala('rosa', tt(X('Ai, {0}... que fofo você me chamar. De verdade, fiquei toda boba.', 'Oh, {0}... that’s so sweet of you to ask me. Really, I’m all flustered.', 'Ay, {0}... qué tierno que me invites. De verdad, me quedé toda tonta.', 'Ah, {0}... che carino che me lo chiedi. Davvero, mi sono emozionata tutta.', 'Oh, {0}... c’est trop mignon que tu me le proposes. Vraiment, je suis toute chamboulée.')));
        await fala('rosa', tt(X('Mas eu gosto de mulher. Não rola esse tipo de encontro comigo, tá? Sem climão!', 'But I like women. That kind of date isn’t going to happen with me, okay? No awkwardness!', 'Pero me gustan las mujeres. Ese tipo de cita conmigo no va, ¿sí? ¡Sin incomodidad!', 'Ma a me piacciono le donne. Quel tipo di appuntamento con me non succederà, ok? Niente imbarazzo!', 'Mais j’aime les femmes. Ce genre de rendez-vous, ce n’est pas possible avec moi, d’accord ? Pas de malaise !')));
        await fala('rosa', c.cena30 && c.cena30 !== 'grossa' ? tt(X('E isso não muda nada entre a gente. Quem me ajudou a decorar duzentos e seis ossos é amigo pra vida inteira.', 'And that changes nothing between us. Whoever helped me memorize two hundred and six bones is a friend for life.', 'Y eso no cambia nada entre nosotros. El que me ayudó a memorizar doscientos seis huesos es amigo para toda la vida.', 'E questo non cambia niente tra noi. Chi mi ha aiutata a imparare a memoria duecentosei ossa è un amico per la vita.', 'Et ça ne change rien entre nous. Celui qui m’a aidée à apprendre deux cent six os par cœur est un ami pour la vie.'))
          : tt(X('E isso não muda nada entre a gente. Você continua sendo o meu freguês preferido. E meu amigo.', 'And that changes nothing between us. You’re still my favorite customer. And my friend.', 'Y eso no cambia nada entre nosotros. Sigues siendo mi cliente preferido. Y mi amigo.', 'E questo non cambia niente tra noi. Resti il mio cliente preferito. E mio amico.', 'Et ça ne change rien entre nous. Tu restes mon client préféré. Et mon ami.')));
        const o1 = tt(X('Tá tudo certo. Amigos, então.', 'It’s all good. Friends, then.', 'Está todo bien. Amigos, entonces.', 'Va tutto bene. Amici, allora.', 'Tout va bien. Amis, alors.')), o2 = tt(X('Valeu por ser sincera.', 'Thanks for being honest.', 'Gracias por ser sincera.', 'Grazie per la sincerità.', 'Merci d’être honnête.'));
        const r = await Escolha.mostrar(tt(X('E aí?', 'So?', '¿Y?', 'Allora?', 'Alors ?')), [o1, o2]);
        await fala('jog', r === 0 ? o1 : o2);
        await fala('rosa', tt(X('Amigos! E o primeiro pedaço de bolo de macaxeira é sempre seu.', 'Friends! And the first piece of cassava cake is always yours.', '¡Amigos! Y el primer pedazo de torta de yuca siempre es tuyo.', 'Amici! E la prima fetta di torta di manioca è sempre tua.', 'Amis ! Et la première part de gâteau de manioc est toujours pour toi.')));
        c.recusou = true; gravar(); return;
      }
      const pr = await api.relPorta('rosa'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8) já namora outra pessoa: ela pergunta
      if (pr === 'velha' && namoraOutra()) {
        await fala('rosa', tt(X('Você tá namorando, {0}! Eu sei de tudo nessa cidade, esqueceu? Amigas, tá? Das boas.', 'You’re in a relationship, {0}! I know everything in this town, remember? Friends, okay? Good ones.', '¡Estás de novia, {0}! Sé todo en esta ciudad, ¿te olvidaste? Amigas, ¿sí? De las buenas.', 'Sei fidanzata, {0}! So tutto in questa città, ricordi? Amiche, ok? Di quelle vere.', 'Tu es en couple, {0} ! Je sais tout dans cette ville, tu as oublié ? Amies, d’accord ? Des vraies.')));
        return;
      }
      const n = c.encontros | 0, lugarE = ORDEM_ENC[n] || 'role', h0E = HORA_ENC[lugarE] - 0.75, h1E = HORA_ENC[lugarE] + 2; let diaE = semP(proximoDomingo(), h0E, h1E);
      let outroE = false; const pulouJogo = M.pulou, diaJogo = M.pulouDia;
      for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(diaE, h0E, h1E, 'rosa'); q++) { outroE = true; diaE = semP(diaE + 7, h0E, h1E); }   // (8.0.12) nem em cima de outro encontro marcado
      M.pulou = pulouJogo; M.pulouDia = diaJogo;
      const hoje = diaE === dia();   // (7.6.21) nem dia de jogo
      if (n === 0) await fala('rosa', tt(X('Um encontro? Comigo? ...AI. Calma, Rosa. Respira. Sim! Sim, eu quero.', 'A date? With me? ...OH. Easy, Rosa. Breathe. Yes! Yes, I want to.', '¿Una cita? ¿Conmigo? ...AY. Calma, Rosa. Respira. ¡Sí! Sí, quiero.', 'Un appuntamento? Con me? ...AH. Calma, Rosa. Respira. Sì! Sì, lo voglio.', 'Un rendez-vous ? Avec moi ? ...OH. Du calme, Rosa. Respire. Oui ! Oui, j’ai envie.')));
      else await fala('rosa', tt(X('De novo? Eu já tava contando os dias, juro.', 'Again? I was already counting the days, I swear.', '¿Otra vez? Ya estaba contando los días, lo juro.', 'Di nuovo? Stavo già contando i giorni, giuro.', 'Encore ? Je comptais déjà les jours, je te jure.')));
      const LUG = {
        praca: X('Domingo, 19h, no meu banco da praça. Eu levo bolo, você leva assunto.', 'Sunday, 7 PM, on my bench in the square. I’ll bring cake, you bring conversation.', 'Domingo, 19h, en mi banco de la plaza. Yo llevo torta, tú llevas tema.', 'Domenica, alle 19, sulla mia panchina in piazza. Io porto la torta, tu porti gli argomenti.', 'Dimanche, 19 h, sur mon banc de la place. J’apporte le gâteau, toi la conversation.'),
        pier: X('Domingo, 18h, na ponta do píer. Vamos ver o sol se pôr no meu mar de mentirinha.', 'Sunday, 6 PM, at the end of the pier. Let’s watch the sun set over my pretend sea.', 'Domingo, 18h, en la punta del muelle. Vamos a ver el sol ponerse en mi mar de mentirita.', 'Domenica, alle 18, in fondo al pontile. Guardiamo il sole tramontare sul mio mare per finta.', 'Dimanche, 18 h, au bout du ponton. On regardera le soleil se coucher sur ma mer pour de faux.'),
        deque: X('Domingo, 19h, no deque do lago. Dá pra ver as estrelas de lá.', 'Sunday, 7 PM, on the lake dock. You can see the stars from there.', 'Domingo, 19h, en el muelle del lago. Desde ahí se ven las estrellas.', 'Domenica, alle 19, sul pontile del lago. Da lì si vedono le stelle.', 'Dimanche, 19 h, sur la terrasse du lac. On voit les étoiles de là-bas.'),
        role: X('Domingo, 18h, me encontra no píer. O resto a gente inventa.', 'Sunday, 6 PM, meet me at the pier. We’ll make up the rest.', 'Domingo, 18h, encuéntrame en el muelle. Lo demás lo inventamos.', 'Domenica, alle 18, trovami al pontile. Il resto lo inventiamo.', 'Dimanche, 18 h, retrouve-moi au ponton. Le reste, on l’invente.'),
      };
      await fala('rosa', tt(LUG[lugarE]));
      if (M.pulou) await fala('rosa', api.avisoSemanaComJogo(M.pulouDia));         // (7.6.21) essa semana tem jogo: é na seguinte
      if (outroE && api.avisoOutroEncontro) await fala('rosa', api.avisoOutroEncontro(diaE));   // (8.0.12) pulou por causa de outro encontro: diz o dia
      if (hoje) await fala('rosa', tt(X('E domingo é hoje! Ainda dá tempo.', 'And Sunday is today! There’s still time.', '¡Y el domingo es hoy! Todavía hay tiempo.', 'E domenica è oggi! C’è ancora tempo.', 'Et dimanche, c’est aujourd’hui ! Il est encore temps.')));
      c.encontro = { lugar: lugarE, dia: diaE, hora: HORA_ENC[lugarE], feito: false }; api.mariposa('encontro', 'rosa'); gravar(); mostrarMissaoR();
    }
    function textoMissao(E) {
      const M2 = { praca: X('Missão: domingo às 19h, encontro com a Rosa no banco da praça.', 'Mission: Sunday at 7 PM, date with Rosa on the bench in the square.', 'Misión: domingo a las 19h, cita con Rosa en el banco de la plaza.', 'Missione: domenica alle 19, appuntamento con Rosa sulla panchina della piazza.', 'Mission : dimanche à 19 h, rendez-vous avec Rosa sur le banc de la place.'),
        pier: X('Missão: domingo às 18h, encontro com a Rosa na ponta do píer.', 'Mission: Sunday at 6 PM, date with Rosa at the end of the pier.', 'Misión: domingo a las 18h, cita con Rosa en la punta del muelle.', 'Missione: domenica alle 18, appuntamento con Rosa in fondo al pontile.', 'Mission : dimanche à 18 h, rendez-vous avec Rosa au bout du ponton.'),
        deque: X('Missão: domingo às 19h, encontro com a Rosa no deque do lago.', 'Mission: Sunday at 7 PM, date with Rosa on the lake dock.', 'Misión: domingo a las 19h, cita con Rosa en el muelle del lago.', 'Missione: domenica alle 19, appuntamento con Rosa sul pontile del lago.', 'Mission : dimanche à 19 h, rendez-vous avec Rosa sur la terrasse du lac.') };
      return T(M2[E.lugar] || M2.pier) + (api.diaMissao ? api.diaMissao(E) : '');
    }
    const ehMissaoR = (t) => !!t && /Rosa/.test(t);
    function marcaDoEncontro(E) { const L0 = lugar(LUGAR_ENC[E.lugar] || 'encPier'); if (L0) api.definirMarca(L0.x, L0.z); }
    function mostrarMissaoR() {
      const s = S(), c = RO(), E = c.encontro; if (!E || E.feito) return;
      if (!s.missao || ehMissaoR(s.missao)) { s.missao = textoMissao(E); api.mostrarMissao(); }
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
    // os compromissos: o encontro (o bolo, ou o adiamento por causa da festa) e as mensagens das três cenas
    function checarCompromissos() {
      const s = S(), c = RO(), d = dd(), hoje = dia(), h = d.hora;
      if (s.modo !== 'livre' || document.getElementById('nmChat') || !api.fut().ligou) return;
      const E = c.encontro;
      if (E && !E.feito && c.convite100 && !c.cena100 && c.convite100.dia === E.dia) {   // a festa dos 100 cai no domingo do encontro: a festa fica, o encontro passa para o domingo seguinte
        E.dia += 7; M.ultMsg = performance.now(); gravar();
        api.mensagemCelular(nomeR(), tt(X('Domingo tem a festa lá em casa! Nosso encontro fica pro domingo seguinte, tá? Mesmo lugar, mesma hora.', 'Sunday is the party at my place! Our date moves to the following Sunday, okay? Same place, same time.', '¡El domingo es la fiesta en mi casa! Nuestra cita queda para el domingo siguiente, ¿sí? Mismo lugar, misma hora.', 'Domenica c’è la festa a casa mia! Il nostro appuntamento slitta alla domenica dopo, ok? Stesso posto, stessa ora.', 'Dimanche, c’est la fête chez moi ! Notre rendez-vous passe au dimanche suivant, d’accord ? Même endroit, même heure.')));
        return;
      }
      if (E && !E.feito && (E.dia < hoje || (E.dia === hoje && h >= E.hora + 1.5))) { c.encontro = null; return void boloRosa(); }
      if (E && !E.feito && E.dia === hoje && h > E.hora - 2 && !ehMissaoR(s.missao)) mostrarMissaoR();
      missoes();
      if (M.ultMsg > performance.now() - 15000) return;
      if (remarcarJogos(c, [['convite30', 'cena30', 15.3, 17.5], ['convite60', 'cena60', 21.4, 22.9], ['convite100', 'cena100', 16.4, 19.6]], nomeR(), gravar)) return;   // (7.6.21)
      const val = api.Amizade.valor('rosa'), msgOk = h >= 9 && h < 21;
      const convite = (chave, cenaK, limiar, hFim, diaFn, txt1, txt2, deNovo, aoMarcar) => {
        const C = c[chave];
        if (c[cenaK] || val < limiar || !msgOk) return false;
        if (C && !(C.dia < hoje || (C.dia === hoje && h >= hFim))) return false;
        if (C) somarR(-10);                                               // não apareceu: ela fica chateada (de leve) e marca de novo
        M.pulou = false; c[chave] = { dia: diaFn() }; if (aoMarcar) aoMarcar(c[chave]); M.ultMsg = performance.now(); gravar();
        const av = avisoP(); if (C) api.mensagemCelular(nomeR(), tt(deNovo) + av); else api.mensagemCelular(nomeR(), tt(txt1), tt(txt2) + av);
        return true;
      };
      const proxDs = (alvo, min, h0, h1, id) => { let k = (alvo - ds() + 7) % 7; if (k < (min || 1)) k += 7; if (h0 == null) return hoje + k; let n = semP(hoje + k, h0, h1); { let pj = M.pulou; for (let q = 0; q < 6 && api.outroEncontro && api.outroEncontro(n, h0, h1, id); q++) { n = semP(n + 7, h0, h1); pj = pj || M.pulou; } M.pulou = pj; M.pulouDia = n; } return n; };   // (8.0.26) nem em cima de outro compromisso (o encontro dela inclusive)
      if (convite('convite30', 'cena30', 30, 17.5, () => proxDs(6, 1, 15.3, 17.5, 'rosa30'),
        X('Socorro! Sexta tem prova de anatomia e eu não decorei nem os ossos da mão. Domingo, 16h, no meu banco da praça, me toma a matéria?', 'Help! Friday is my anatomy exam and I haven’t even memorized the bones of the hand. Sunday, 4 PM, on my bench in the square, will you quiz me?', '¡Socorro! El viernes tengo examen de anatomía y no memoricé ni los huesos de la mano. Domingo, 16h, en mi banco de la plaza, ¿me tomas la lección?', 'Aiuto! Venerdì ho l’esame di anatomia e non ho imparato nemmeno le ossa della mano. Domenica, alle 16, sulla mia panchina in piazza, mi interroghi?', 'Au secours ! Vendredi, j’ai mon examen d’anatomie et je n’ai même pas appris les os de la main. Dimanche, 16 h, sur mon banc de la place, tu me fais réciter ?'),
        X('Eu levo bolo de macaxeira. É suborno, mas é gostoso.', 'I’ll bring cassava cake. It’s a bribe, but a tasty one.', 'Llevo torta de yuca. Es un soborno, pero rico.', 'Porto la torta di manioca. È una corruzione, ma buona.', 'J’apporte du gâteau de manioc. C’est un pot-de-vin, mais il est bon.'),
        X('Te esperei na praça com o bolo... Comi sozinha, de nervoso. Domingo que vem, 16h, eu tento de novo. A prova foi adiada, ufa!', 'I waited for you in the square with the cake... I ate it alone, out of nerves. Next Sunday, 4 PM, I’ll try again. The exam got postponed, phew!', 'Te esperé en la plaza con la torta... Me la comí sola, de los nervios. El domingo que viene, 16h, lo intento de nuevo. ¡El examen se postergó, uf!', 'Ti ho aspettato in piazza con la torta... L’ho mangiata da sola, per il nervoso. Domenica prossima, alle 16, ci riprovo. L’esame è stato rinviato, meno male!|Ti ho aspettata in piazza con la torta... L’ho mangiata da sola, per il nervoso. Domenica prossima, alle 16, ci riprovo. L’esame è stato rinviato, meno male!', 'Je t’ai attendu sur la place avec le gâteau... Je l’ai mangé toute seule, à cause du stress. Dimanche prochain, 16 h, je réessaie. L’examen a été reporté, ouf !|Je t’ai attendue sur la place avec le gâteau... Je l’ai mangé toute seule, à cause du stress. Dimanche prochain, 16 h, je réessaie. L’examen a été reporté, ouf !'))) return;
      if (c.cena30 && convite('convite60', 'cena60', 60, 22.9, () => proxDs(1, 1, 21.4, 22.9, 'rosa60'),
        X('Começo o estágio no hospital na terça!!! Terça e quinta, das 18h às 22h. Tô morrendo de medo.', 'I start my internship at the hospital on Tuesday!!! Tuesdays and Thursdays, 6 to 10 PM. I’m scared to death.', '¡¡¡Empiezo la pasantía en el hospital el martes!!! Martes y jueves, de 18h a 22h. Me muero de miedo.', 'Inizio il tirocinio in ospedale martedì!!! Martedì e giovedì, dalle 18 alle 22. Ho una paura matta.', 'Je commence mon stage à l’hôpital mardi !!! Mardi et jeudi, de 18 h à 22 h. J’ai une peur bleue.'),
        X('Me espera na saída, terça às 22h? Vou precisar contar tudo pra alguém.', 'Will you wait for me at the exit, Tuesday at 10 PM? I’ll need to tell someone everything.', '¿Me esperas a la salida, el martes a las 22h? Voy a necesitar contarle todo a alguien.', 'Mi aspetti all’uscita, martedì alle 22? Avrò bisogno di raccontare tutto a qualcuno.', 'Tu m’attends à la sortie, mardi à 22 h ? J’aurai besoin de tout raconter à quelqu’un.'),
        X('Saí do plantão e você não tava... tudo bem. Terça que vem eu saio de novo às 22h. Me espera lá fora?', 'I got off my shift and you weren’t there... it’s okay. Next Tuesday I get off again at 10 PM. Will you wait for me outside?', 'Salí de la guardia y no estabas... está bien. El martes que viene salgo otra vez a las 22h. ¿Me esperas afuera?', 'Sono uscita dal turno e non c’eri... va bene. Martedì prossimo esco di nuovo alle 22. Mi aspetti fuori?', 'Je suis sortie de ma garde et tu n’étais pas là... ce n’est pas grave. Mardi prochain, je sors encore à 22 h. Tu m’attends dehors ?'),
        (C) => { if (!c.estagio) c.estagio = C.dia; })) return;          // o estágio começa no dia do convite (mesmo que o jogador não vá)
      if (c.cena60 && convite('convite100', 'cena100', 100, 19.6, () => proxDs(6, 2, 16.4, 19.6, 'rosa100'),
        X('EU ME FORMEI!!! E tem mais uma notícia, mas essa só pessoalmente.', 'I GRADUATED!!! And there’s one more piece of news, but that one only in person.', '¡¡¡ME RECIBÍ!!! Y hay una noticia más, pero esa solo en persona.', 'MI SONO LAUREATA!!! E c’è un’altra notizia, ma quella solo di persona.', 'J’AI MON DIPLÔME !!! Et il y a une autre nouvelle, mais celle-là, seulement en personne.'),
        X('Domingo, 17h, lá em casa. Minha mãe vem do interior. Não aceito não!', 'Sunday, 5 PM, at my place. My mom is coming from the countryside. I won’t take no for an answer!', 'Domingo, 17h, en mi casa. Mi mamá viene del interior. ¡No acepto un no!', 'Domenica, alle 17, a casa mia. Mia madre viene dalla campagna. Non accetto un no!', 'Dimanche, 17 h, chez moi. Ma mère vient de la campagne. Je n’accepte pas de non !'),
        X('Você não veio na festa... Tá tudo bem? Minha mãe ficou mais uma semana. Domingo que vem, 17h, a gente comemora de novo!', 'You didn’t come to the party... Is everything okay? My mom stayed one more week. Next Sunday, 5 PM, we’ll celebrate again!', 'No viniste a la fiesta... ¿Está todo bien? Mi mamá se quedó una semana más. ¡El domingo que viene, 17h, festejamos de nuevo!', 'Non sei venuto alla festa... Va tutto bene? Mia madre è rimasta un’altra settimana. Domenica prossima, alle 17, festeggiamo di nuovo!|Non sei venuta alla festa... Va tutto bene? Mia madre è rimasta un’altra settimana. Domenica prossima, alle 17, festeggiamo di nuovo!', 'Tu n’es pas venu à la fête... Tout va bien ? Ma mère est restée une semaine de plus. Dimanche prochain, 17 h, on refait la fête !|Tu n’es pas venue à la fête... Tout va bien ? Ma mère est restée une semaine de plus. Dimanche prochain, 17 h, on refait la fête !'))) return;
    }
    // a missão do dia de cada cena
    function missoes() {
      const s = S(), c = RO(), hoje = dia(), h = dd().hora; if (ehMissaoR(s.missao)) return;
      const m = (chave, cenaK, ok, txt, lugarId) => { const C = c[chave]; if (!C || c[cenaK] || !ok(C)) return false; s.missao = T(txt); api.mostrarMissao(); const L0 = lugar(lugarId); if (L0) api.definirMarca(L0.x, L0.z); if (lugarId === 'festa') api.revelarCasaNPC('rosa'); return true; };
      if (m('convite30', 'cena30', (C) => C.dia === hoje && h >= 9 && h < 17.5, X('Missão: ajudar a Rosa a estudar no banco da praça às 16h.', 'Mission: help Rosa study on the square bench at 4 PM.', 'Misión: ayudar a Rosa a estudiar en el banco de la plaza a las 16h.', 'Missione: aiutare Rosa a studiare sulla panchina della piazza alle 16.', 'Mission : aider Rosa à réviser sur le banc de la place à 16 h.'), 'praca')) return;
      if (m('convite60', 'cena60', (C) => C.dia === hoje && h >= 12 && h < 22.9, X('Missão: esperar a Rosa na saída do hospital às 22h.', 'Mission: wait for Rosa at the hospital exit at 10 PM.', 'Misión: esperar a Rosa a la salida del hospital a las 22h.', 'Missione: aspettare Rosa all’uscita dell’ospedale alle 22.', 'Mission : attendre Rosa à la sortie de l’hôpital à 22 h.'), 'hospFora')) return;
      m('convite100', 'cena100', (C) => C.dia === hoje && h >= 9 && h < 19.6, X('Missão: ir à festa na casa da Rosa às 17h.', 'Mission: go to the party at Rosa’s house at 5 PM.', 'Misión: ir a la fiesta en la casa de Rosa a las 17h.', 'Missione: andare alla festa a casa di Rosa alle 17.', 'Mission : aller à la fête chez Rosa à 17 h.'), 'festa');
    }
    function limparMissaoR() { const s = S(); if (ehMissaoR(s.missao)) { s.missao = ''; api.recolherMissao(); api.definirMarca(null); } }
    function boloRosa() {
      const c = RO(); c.bolos = (c.bolos | 0) + 1; somarR(-20); api.mariposa('lembra', 'rosa');   // (8.16.0) no segundo bolo, nunca mais
      if (c.bolos >= 2) c.fechou = true;
      limparMissaoR();
      try { if (typeof Espectros !== 'undefined') Espectros.mover('tranquilo', -15, 'deu bolo na Rosa'); } catch (e) { /* ok */ }
      M.ultMsg = performance.now(); gravar();
      api.mensagemCelular(nomeR(), c.fechou ? tt(X('De novo, {0}? Tá. Amigas, só. Sem encontro.', 'Again, {0}? Fine. Just friends. No dates.', '¿Otra vez, {0}? Bueno. Solo amigas. Sin citas.', 'Di nuovo, {0}? Va bene. Solo amiche. Niente appuntamenti.', 'Encore, {0} ? D’accord. Juste amies. Plus de rendez-vous.'))
        : tt(X('Fiquei esperando até escurecer. Tudo bem... acontece. Mas eu fiquei triste, viu?', 'I waited until it got dark. It’s fine... it happens. But it made me sad, you know?', 'Me quedé esperando hasta que oscureció. Está bien... pasa. Pero me puse triste, ¿eh?', 'Ho aspettato finché non è diventato buio. Va bene... succede. Ma mi è dispiaciuto, sai?', 'J’ai attendu jusqu’à la nuit. Ce n’est pas grave... ça arrive. Mais ça m’a rendue triste, tu sais ?')));
    }

    // ================================================================ AS CENAS
    function rosaDaCena(roupa) { const A = ator(roupa, true); if (A.oculto) api.surgirV(A, A.x || 0, A.z || 0, A.yaw || 0); registrarFala(A); largar(A); A.tipo = 'cena'; return A; }
    function zerarCabeca(A) { const m = A && A.m; if (m && m.cabeca) { m.cabeca.rotation.x = 0; m.cabeca.rotation.y = 0; m.cabeca.rotation.z = 0; if (m.cabecaLigada) usarCabeca(m, 0); } }
    function soltarCena(A) { if (!A) return; largar(A); zerarCabeca(A); A.tipo = 'rosaRua'; A.ondeAtual = null; }
    function soltarJog() { const J = S().jog; for (const k of ['ficha']) { if (J[k]) soltar(J[k]); J[k] = null; } J.gesto = null; J.poseFn = null; zerarCabeca(J); J.sentado = false; J.chao = false; J.comendo = 0; if (J.m && J.m.pernaE) { J.m.pernaE.rotation.z = J.m.pernaD.rotation.z = 0; usarJoelhos(J.m, 0, 0); } for (const b of [J.m.bracoE, J.m.bracoD]) { b.rotation.x = 0; b.rotation.z = 0; usarCotovelo(b, 0, 0); } }
    const escolher = (titulo, ops) => Escolha.mostrar(titulo, ops);
    // a câmera de lado de um par (os dois de perfil), do lado sem parede entre ela e eles
    function ladoDoPar(a, b, d, h, ty) {
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ux = b.x - a.x, uz = b.z - a.z, n = Math.hypot(ux, uz) || 1, px = -uz / n, pz = ux / n;
      const livre = (x, z) => { const L = colCidade() || []; for (let k = 0; k <= 6; k++) { const qx = mx + (x - mx) * k / 6, qz = mz + (z - mz) * k / 6; for (const c of L) if (qx > c.x0 - 0.2 && qx < c.x1 + 0.2 && qz > c.z0 - 0.2 && qz < c.z1 + 0.2) return false; } return true; };
      const sg = livre(mx + px * d, mz + pz * d) ? 1 : -1;
      return { px: mx + px * d * sg, py: h, pz: mz + pz * d * sg, tx: mx, ty, tz: mz };
    }
    // três quartos: a câmera de lado, entre os dois e um pouco para o lado de quem ESCUTA, mirando o rosto de quem fala
    function sobreOmbro(ouve, falaP, sg, d, h) { const ux = falaP.x - ouve.x, uz = falaP.z - ouve.z, n = Math.hypot(ux, uz) || 1, px = -uz / n * (sg || 1), pz = ux / n * (sg || 1), k = d || 2.2; return { px: ouve.x - ux / n * 0.9 + px * k, py: h || 1.65, pz: ouve.z - uz / n * 0.9 + pz * k, tx: falaP.x, ty: 1.3, tz: falaP.z }; }
    function fim(cK) { const c = RO(); if (!c[cK]) c[cK] = 'feito'; gravar(); }
    // um banco de madeira simples (a cena da saída do hospital): o assento, o encosto e os pés
    function bancoMesh(x, z, yaw) {
      const gr = new THREE.Group(), g = G();
      g.box(0.46, 0.06, 1.7, '#8a5a2a', 0, 0.42, 0); g.box(0.06, 0.42, 1.7, '#7a4a22', -0.2, 0.5, 0);
      for (const sz of [-0.7, 0.7]) { g.box(0.42, 0.42, 0.07, '#3a3a3e', 0, 0, sz); g.box(0.06, 0.5, 0.07, '#3a3a3e', -0.2, 0.42, sz); }
      gr.add(g.malha(api.MAT)); gr.position.set(x, 0, z); gr.rotation.y = yaw; return gr;
    }
    // a mesinha da festa: a toalha xadrez, o bolo de macaxeira, os copos e a garrafa de guaraná; e os balões amarrados nela
    function mesaFesta(x, z) {
      const gr = new THREE.Group(), g = G(), y = 0.76;
      g.box(1.2, 0.05, 0.75, '#f4f4f0', x, y - 0.05, z); for (const [dx, dz] of [[-0.52, -0.3], [0.52, -0.3], [-0.52, 0.3], [0.52, 0.3]]) g.box(0.05, y - 0.05, 0.05, '#8a5a2a', x + dx, 0, z + dz);
      for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2 === 0) g.box(0.2, 0.004, 0.18, '#d8344a', x - 0.5 + i * 0.2, y, z - 0.27 + k * 0.18);   // a toalha xadrez
      g.box(0.36, 0.02, 0.36, '#f4f4f0', x - 0.15, y + 0.004, z); g.box(0.26, 0.09, 0.26, '#e8b84a', x - 0.15, y + 0.024, z); g.box(0.26, 0.014, 0.26, '#c88a2a', x - 0.15, y + 0.114, z);   // o bolo
      g.box(0.07, 0.26, 0.07, '#3a8a3a', x + 0.38, y, z - 0.12); g.box(0.04, 0.05, 0.04, '#c8352b', x + 0.38, y + 0.26, z - 0.12);                                      // o guaraná
      for (const [dx, dz] of [[0.28, 0.16], [0.46, 0.16]]) g.box(0.06, 0.1, 0.06, '#dff1f8', x + dx, y, z + dz);                                                        // os copos
      for (const [dx, cor, hb] of [[-0.55, '#e86a9a', 1.75], [-0.42, '#f2c230', 1.95], [-0.3, '#2f6fd8', 1.82]]) { g.box(0.01, hb - y, 0.01, '#f4f4f0', x + dx, y, z + 0.32); g.box(0.2, 0.24, 0.2, cor, x + dx, hb, z + 0.32); }   // os balões
      gr.add(g.malha(api.MAT)); return gr;
    }
    // a mãe dela (a Dona Socorro, que veio do interior para a festa): cabelo grisalho e o vestido florido
    function maeDaCena(x, z, yaw) {
      const ap = Object.assign(gerarAparencia(7311, 'F'), { pele: apRosa().pele, cabelo: '#a8a8a8' });
      const V = api.criarNPCFixo(ap, true, 2, ['#5a8acb', '#5a8acb', '#f2f2ee', '#f2f2ee']); V.tipo = 'cena'; V.x = x; V.z = z; chao(V); V.yaw = V.yawAlvo = yaw;
      const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra.mae = { A: V, nome: T(TX.mae), voz: 1 }; return V;
    }

    // ---- 30: A SABATINA (domingo, 16h, no banco da praça): o jogador toma a matéria dela
    async function cena30() {
      if (M.cena) return; const c = RO(), s = S(), J = s.jog; limparMissaoR(); comecar();
      const A = rosaDaCena('casual'), L0 = lugar('praca');
      try {
        if (!L0) throw new Error('sem banco');
        await preto(true, 600);
        const B = L0.B, [l0, l1] = B.lugares; zona(B.x, B.z, 12);
        for (const a of [l0, l1]) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null;
        sentarA(A, l0); l1.ocupado = J; A.assentoUsado = l0;
        A.bolo = noJoelho(A, boloMesh(), 1.3); A.poseFn = poseBolo;
        const fx = Math.cos(l0.yaw), fz = -Math.sin(l0.yaw), lx = l1.x - l0.x, lz = l1.z - l0.z, ln = Math.hypot(lx, lz) || 1;
        const mx = (l0.x + l1.x) / 2, mz = (l0.z + l1.z) / 2;
        const camF = { px: mx + fx * 3.3 + lx / ln * 0.7, py: 1.75, pz: mz + fz * 3.3 + lz / ln * 0.7, tx: mx, ty: 0.55, tz: mz };   // de frente, um pouco de cima (o livro no colo e a ficha aparecem), os dois no meio
        // (8.2.3) o jogador chega andando; ela acena do banco e oferece o bolo antes de ele sentar
        Dr().por(J, l1.x + fx * 6.2 + 1.4, l1.z + fz * 6.2, yawPara(-fx, -fz)); cam({ px: mx + fx * 5.0 - lx / ln * 2.8, py: 2.4, pz: mz + fz * 5.0 - lz / ln * 2.8, tx: mx + fx * 0.6, ty: 0.7, tz: mz + fz * 0.6, para: { px: mx + fx * 3.4 - lx / ln * 2.1, py: 1.85, pz: mz + fz * 3.4 - lz / ln * 2.1, tx: mx + fx * 0.3, ty: 0.75, tz: mz + fz * 0.3 }, ms: 3600 });
        const vemJ = Dr().andarAte(J, [[l1.x + fx * 1.3, l1.z + fz * 1.3]], 1.6); await preto(false, 800); await vemJ; J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); await esperar(250);
        await fala('rosa', tt(X('Você veio! Senta, senta. Trouxe bolo de macaxeira, da receita da minha mãe. Pega um pedaço!', 'You came! Sit, sit. I brought cassava cake, my mom’s recipe. Take a piece!', '¡Viniste! Siéntate, siéntate. Traje torta de yuca, de la receta de mi mamá. ¡Agarra un pedazo!', 'Sei venuto! Siediti, siediti. Ho portato la torta di manioca, la ricetta di mia madre. Prendine una fetta!|Sei venuta! Siediti, siediti. Ho portato la torta di manioca, la ricetta di mia madre. Prendine una fetta!', 'Tu es venu ! Assieds-toi, assieds-toi. J’ai apporté du gâteau de manioc, la recette de ma mère. Prends-en une part !|Tu es venue ! Assieds-toi, assieds-toi. J’ai apporté du gâteau de manioc, la recette de ma mère. Prends-en une part !')));
        Dialogo.esconder(); await Dr().sentarNo(J, l1); l1.ocupado = J; J.poseFn = poseColo;
        // o pedaço de bolo: vai da mão dela para a dele, e ele come
        { const pd = new THREE.Group(), Gp = new api.Geo(); Gp.box(0.1, 0.07, 0.1, '#e8c860', 0, 0, 0); Gp.box(0.1, 0.015, 0.1, '#c89a3a', 0, 0.07, 0); pd.add(Gp.malha(api.MAT)); prop(pd); const de = [l0.x + fx * 0.5, 0.95, l0.z + fz * 0.5], ate = [l1.x + fx * 0.42, 1.12, l1.z + fz * 0.42]; Dr().atuar(A, 'aponta', 1200);
          await Dr().tween(800, (k) => { pd.position.set(de[0] + (ate[0] - de[0]) * k, de[1] + (ate[1] - de[1]) * k + Math.sin(k * 3.14) * 0.1, de[2] + (ate[2] - de[2]) * k); }); J.poseFn = null; J.comendo = 1.6; await Dr().tween(1500, (k) => { pd.scale.setScalar(Math.max(0.05, 1 - k)); }, true); pd.visible = false; J.comendo = 0; }
        // guarda o bolo e abre o livro; as fichas vão para o colo do jogador
        { const b = A.bolo; await Dr().tween(300, (k) => { b.scale.setScalar(1.3 * (1 - k) + 0.01); }); soltar(A.bolo); A.bolo = null; A.livro = noJoelho(A, livroMesh(), 1.5); A.poseFn = poseLeMao; const l = A.livro; await Dr().tween(320, (k) => { l.scale.set(1.5 * (0.15 + 0.85 * k), 1.5, 1.5); }); }
        J.ficha = noJoelho(J, fichaMesh(), 1.4); J.poseFn = poseLeMao; await esperar(250);
        await fala('rosa', tt(X('Sexta tem prova de anatomia e eu tô decorando os ossos. Duzentos e seis. DUZENTOS E SEIS, {0}!', 'Friday is my anatomy exam and I’m memorizing the bones. Two hundred and six. TWO HUNDRED AND SIX, {0}!', 'El viernes tengo examen de anatomía y estoy memorizando los huesos. Doscientos seis. ¡DOSCIENTOS SEIS, {0}!', 'Venerdì ho l’esame di anatomia e sto imparando le ossa a memoria. Duecentosei. DUECENTOSEI, {0}!', 'Vendredi, j’ai mon examen d’anatomie et j’apprends les os par cœur. Deux cent six. DEUX CENT SIX, {0} !')));
        const q = tt(X('Pega as fichas e me pergunta. Se eu errar, eu como menos bolo. Como você quer fazer?', 'Take the flashcards and quiz me. If I get one wrong, I eat less cake. How do you want to do it?', 'Agarra las fichas y pregúntame. Si me equivoco, como menos torta. ¿Cómo quieres hacerlo?', 'Prendi le schede e interrogami. Se sbaglio, mangio meno torta. Come vuoi fare?', 'Prends les fiches et interroge-moi. Si je me trompe, je mange moins de gâteau. Comment tu veux faire ?'));
        await fala('rosa', q);
        const ops = [tt(X('Do jeito sério. Primeira: qual o maior osso do corpo?', 'The serious way. First one: what’s the longest bone in the body?', 'En serio. Primera: ¿cuál es el hueso más largo del cuerpo?', 'Sul serio. Prima domanda: qual è l’osso più lungo del corpo?', 'Sérieusement. Première question : quel est l’os le plus long du corps ?')),
          tt(X('Que tal inventar musiquinhas pra decorar?', 'How about making up little songs to memorize?', '¿Y si inventamos cancioncitas para memorizar?', 'E se inventassimo delle canzoncine per memorizzare?', 'Et si on inventait des petites chansons pour retenir ?')),
          tt(X('Pra que tanto estudo? Você é caixa de mercado.', 'Why so much studying? You’re a supermarket cashier.', '¿Para qué tanto estudio? Eres cajera de almacén.', 'A che serve tanto studio? Fai la cassiera al market.', 'Pourquoi autant étudier ? Tu es caissière de supérette.'))];
        const r = await escolher(q, ops);
        if (r === 2) {
          await api.falaGrossa('rosa', 'rosa', ops[2], tt(X('...Hoje eu sou. Mas não vou ser pra sempre. Obrigada pela visita, {0}.', '...Today I am. But I won’t be forever. Thanks for stopping by, {0}.', '...Hoy lo soy. Pero no lo voy a ser para siempre. Gracias por la visita, {0}.', '...Oggi lo sono. Ma non lo sarò per sempre. Grazie della visita, {0}.', '...Aujourd’hui, oui. Mais je ne le serai pas toujours. Merci de la visite, {0}.')));
          c.cena30 = 'grossa';
        } else if (r === 0) {
          await fala('jog', ops[0]);
          await fala('rosa', tt(X('Fêmur! Fácil. ...Sabia que o Renan quebrou o dele pulando o muro da Dona Cida? Desculpa. Foco, Rosa. Foco.', 'The femur! Easy. ...Did you know Renan broke his jumping over Dona Cida’s wall? Sorry. Focus, Rosa. Focus.', '¡El fémur! Fácil. ...¿Sabías que Renan se lo rompió saltando el muro de doña Cida? Perdón. Concéntrate, Rosa. Concéntrate.', 'Il femore! Facile. ...Lo sapevi che Renan se l’è rotto saltando il muro di Dona Cida? Scusa. Concentrati, Rosa. Concentrati.', 'Le fémur ! Facile. ...Tu savais que Renan s’est cassé le sien en sautant le mur de Dona Cida ? Pardon. Concentre-toi, Rosa. Concentre-toi.')));
          const q2 = tt(X('Mais uma, mais difícil!', 'Another one, a harder one!', '¡Otra, más difícil!', 'Un’altra, più difficile!', 'Une autre, plus difficile !'));
          await fala('rosa', q2);
          const o2 = [tt(X('Quantos ossos tem no pé?', 'How many bones are in the foot?', '¿Cuántos huesos tiene el pie?', 'Quante ossa ci sono nel piede?', 'Combien d’os y a-t-il dans le pied ?')), tt(X('Qual o menor osso do corpo?', 'What’s the smallest bone in the body?', '¿Cuál es el hueso más pequeño del cuerpo?', 'Qual è l’osso più piccolo del corpo?', 'Quel est le plus petit os du corps ?'))];
          const r2 = await escolher(q2, o2); await fala('jog', o2[r2]);
          await fala('rosa', r2 === 0 ? tt(X('Vinte e seis! Os meus doem todos, um por um. Eu sei o nome de cada um que dói.', 'Twenty-six! Mine all hurt, one by one. I know the name of every one that hurts.', '¡Veintiséis! A mí me duelen todos, uno por uno. Sé el nombre de cada uno que duele.', 'Ventisei! A me fanno male tutte, una per una. So il nome di ognuna che fa male.', 'Vingt-six ! Les miens me font tous mal, un par un. Je connais le nom de chacun de ceux qui font mal.'))
            : tt(X('O estribo, no ouvido! Do tamanho de um grão de arroz. ...Acho que eu tô pronta, sabia?', 'The stapes, in the ear! The size of a grain of rice. ...I think I’m ready, you know?', '¡El estribo, en el oído! Del tamaño de un grano de arroz. ...Creo que estoy lista, ¿sabes?', 'La staffa, nell’orecchio! Grande come un chicco di riso. ...Credo di essere pronta, sai?', 'L’étrier, dans l’oreille ! De la taille d’un grain de riz. ...Je crois que je suis prête, tu sais ?')));
          c.cena30 = 'sabatina'; somarR(5); api.mariposa('lembra', 'rosa');   // (8.16.0) ela conta para a mãe quem tomou a matéria
        } else {
          await fala('jog', ops[1]);
          await fala('rosa', tt(X('Musiquinha? ..."Fêmur, tíbia, fíbula, patela, quem não estuda não passa nela!" AI, FUNCIONA!', 'A little song? ...“Femur, tibia, fibula, kneecap, if you don’t study, you’ll fall in the gap!” OH, IT WORKS!', '¿Cancioncita? ..."¡Fémur, tibia, peroné, rótula, el que no estudia no aprueba ni una!" ¡AY, FUNCIONA!', 'Canzoncina? ..."Femore, tibia, fibula, rotula, chi non studia non passa la regola!" AH, FUNZIONA!', 'Une chanson ? ...« Fémur, tibia, péroné, rotule, qui n’étudie pas tombe dans la bulle ! » OH, ÇA MARCHE !')));
          Dialogo.esconder(); { const canta = (Q, m) => { const t = Q.t || 0; m.corpo.rotation.x = Math.sin(t * 5) * 0.09; m.bracoE.rotation.z = 1.2 + Math.sin(t * 5) * 0.25; m.bracoD.rotation.z = 1.2 - Math.sin(t * 5) * 0.25; m.bracoE.rotation.x = -0.1; m.bracoD.rotation.x = 0.1; usarCotovelo(m.bracoE, 0, 1.2); usarCotovelo(m.bracoD, 0, 1.2); }; const pA = A.poseFn, pJ = J.poseFn; A.poseFn = J.poseFn = canta; Dr().plano('dois', A, J, { linhas: 1 }); await esperar(2400); A.m.corpo.rotation.x = J.m.corpo.rotation.x = 0; A.poseFn = pA; J.poseFn = pJ; }   // (8.2.3) os dois balançando no ritmo
          A.gesto = 'ri'; await esperar(700); A.gesto = null;
          await fala('rosa', tt(X('Vou cantar isso na prova inteira. Baixinho.', 'I’m going to sing that through the whole exam. Quietly.', 'Voy a cantar eso durante todo el examen. Bajito.', 'La canterò per tutto l’esame. Sottovoce.', 'Je vais chanter ça pendant tout l’examen. Tout bas.')));
          c.cena30 = 'musica'; somarR(4); api.mariposa('lembra', 'rosa');
        }
        if (c.cena30 !== 'grossa') await fala('rosa', tt(X('Se eu passar, a primeira pessoa que eu vou contar é você. Depois o Cadu. Depois a cidade inteira, né, que eu não aguento.', 'If I pass, you’re the first person I’ll tell. Then Cadu. Then the whole town, of course, because I can’t help myself.', 'Si apruebo, la primera persona a la que se lo cuento eres tú. Después a Cadu. Después a toda la ciudad, claro, que no me aguanto.', 'Se passo, la prima persona a cui lo dico sei tu. Poi Cadu. Poi tutta la città, ovvio, perché non resisto.', 'Si je réussis, tu seras la première personne à qui je le dirai. Puis Cadu. Puis toute la ville, évidemment, parce que je ne tiens pas.')));
        Dialogo.esconder(); await preto(true, 700);
      } finally {
        soltarCena(A); soltarJog(); const L1 = lugar('praca'); if (L1 && L1.B) { const l = L1.B.lugares; for (const a of l) if (a.ocupado === J || a.ocupado === A) a.ocupado = null; const f = frente(l[1] || l[0], 1.9); J.x = f.x; J.z = f.z; J.y = 0; }
        fim('cena30'); dd().hora = Math.max(dd().hora, 16.6); terminar(); await preto(false, 500);
      }
    }

    // ---- 60: O PRIMEIRO PLANTÃO (terça, 22h, na saída do hospital): ela travou com uma paciente
    async function cena60() {
      if (M.cena) return; const c = RO(), s = S(), J = s.jog; limparMissaoR(); comecar();
      const A = rosaDaCena('estagio'), P = PORTA('hospital');
      try {
        if (!P) throw new Error('sem hospital');
        await preto(true, 600);
        const bx = P.x + 5.0, bz = P.z - 0.15, yawB = -Math.PI / 2;                  // o banco na calçada, encostado na parede depois da marquise, de frente para a avenida (sul)
        prop(bancoMesh(bx, bz, yawB)); zona(bx, bz, 12);
        Dr().por(A, P.x, P.z + 0.35, yawPara(0, 1)); Dr().por(J, bx + 8.5, bz + 1.5, Math.PI);   // (8.2.3) ela sai do hospital arrastando os pés e desaba no banco; o jogador vem pela calçada
        luz(0xfff0d0, 1.1, 8, bx, 3.0, bz + 1.2);
        const camF = { px: bx + 0.4, py: 1.5, pz: bz + 3.4, tx: bx, ty: 0.9, tz: bz };
        cam({ px: bx + 3.6, py: 2.2, pz: bz + 4.0, tx: bx - 0.6, ty: 0.9, tz: bz });
        cam({ px: P.x + 1.6, py: 1.9, pz: P.z + 5.6, tx: P.x + 1.2, ty: 1.1, tz: P.z + 0.4, para: { px: bx + 1.6, py: 1.8, pz: bz + 4.6, tx: bx - 0.2, ty: 0.95, tz: bz + 0.1 }, ms: 5400 });
        const senta = Dr().andarAte(A, [[P.x + 0.4, P.z + 1.0], [bx - 0.5, bz + 0.65]], 0.95).then(async () => { await Dr().sentarNo(A, { x: bx - 0.5, z: bz + 0.05, yaw: yawB, h: 0.47 }); A.poseFn = poseCansada; }); const vemJ = Dr().andarAte(J, [[bx + 0.7, bz + 1.1]], 1.5);
        await preto(false, 900); await senta; await vemJ; J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); await esperar(300); await Dr().sentarNo(J, { x: bx + 0.5, z: bz + 0.05, yaw: yawB, h: 0.47 }); J.poseFn = poseColo;
        cam(camF);
        await fala('rosa', tt(X('{0}... você veio. Desculpa a cara. Eu tô um caco.', '{0}... you came. Sorry about my face. I’m a wreck.', '{0}... viniste. Perdón por la cara. Estoy hecha pedazos.', '{0}... sei venuto. Scusa la faccia. Sono a pezzi.|{0}... sei venuta. Scusa la faccia. Sono a pezzi.', '{0}... tu es venu. Désolée pour la tête que je fais. Je suis en miettes.|{0}... tu es venue. Désolée pour la tête que je fais. Je suis en miettes.')));
        await fala('rosa', tt(X('Hoje uma senhora passou mal na enfermaria. A pressão despencou. E eu... travei. Fiquei parada com a bandeja na mão.', 'Today an old lady got sick in the ward. Her blood pressure crashed. And I... froze. I just stood there holding the tray.', 'Hoy una señora se descompuso en la enfermería. La presión se le desplomó. Y yo... me congelé. Me quedé parada con la bandeja en la mano.', 'Oggi una signora si è sentita male in corsia. La pressione è crollata. E io... mi sono bloccata. Sono rimasta ferma col vassoio in mano.', 'Aujourd’hui, une vieille dame a fait un malaise dans la salle. Sa tension s’est effondrée. Et moi... j’ai bloqué. Je suis restée plantée avec le plateau à la main.')));
        await fala('rosa', tt(X('A Dona Lourdes fez tudo. Depois me olhou e disse: "amanhã você vai saber". E se eu não souber?', 'Dona Lourdes did everything. Then she looked at me and said: “tomorrow you’ll know.” What if I don’t?', 'Doña Lourdes hizo todo. Después me miró y dijo: "mañana vas a saber". ¿Y si no sé?', 'Dona Lourdes ha fatto tutto. Poi mi ha guardata e ha detto: "domani saprai cosa fare". E se non lo saprò?', 'Dona Lourdes a tout fait. Puis elle m’a regardée et m’a dit : « demain, tu sauras. » Et si je ne sais pas ?')));
        const q = tt(X('Fala alguma coisa. Por favor.', 'Say something. Please.', 'Dime algo. Por favor.', 'Di’ qualcosa. Ti prego.', 'Dis quelque chose. S’il te plaît.'));
        const ops = [tt(X('Você travou hoje. E amanhã vai lembrar de cada passo que ela fez.', 'You froze today. And tomorrow you’ll remember every step she took.', 'Hoy te congelaste. Y mañana vas a recordar cada paso que ella dio.', 'Oggi ti sei bloccata. E domani ricorderai ogni passo che ha fatto lei.', 'Aujourd’hui, tu as bloqué. Et demain, tu te souviendras de chaque geste qu’elle a fait.')),
          tt(X('Todo mundo trava no começo. Até a Dona Lourdes travou um dia.', 'Everyone freezes at first. Even Dona Lourdes froze once.', 'Todos se congelan al principio. Hasta doña Lourdes se congeló alguna vez.', 'Tutti si bloccano all’inizio. Perfino Dona Lourdes si sarà bloccata, una volta.', 'Tout le monde bloque au début. Même Dona Lourdes a dû bloquer un jour.')),
          tt(X('Talvez você não leve jeito pra isso.', 'Maybe you’re just not cut out for this.', 'Quizás no tengas pasta para esto.', 'Forse non sei tagliata per questo.', 'Peut-être que tu n’es pas faite pour ça.'))];
        await fala('rosa', q);
        const r = await escolher(q, ops);
        if (r === 2) { await api.falaGrossa('rosa', 'rosa', ops[2], tt(X('...Talvez. Mas quem decide isso sou eu. Boa noite, {0}.', '...Maybe. But I’m the one who decides that. Good night, {0}.', '...Quizás. Pero eso lo decido yo. Buenas noches, {0}.', '...Forse. Ma lo decido io. Buonanotte, {0}.', '...Peut-être. Mais c’est moi qui décide. Bonne nuit, {0}.'))); c.cena60 = 'grossa'; }
        else if (r === 0) {
          await fala('jog', ops[0]); A.poseFn = poseColo;
          await fala('rosa', tt(X('...Eu lembro. Deitar, elevar as pernas, abrir o soro, chamar o médico. Eu lembro de tudo.', '...I remember. Lay her down, raise her legs, open the IV, call the doctor. I remember everything.', '...Me acuerdo. Acostarla, levantarle las piernas, abrir el suero, llamar al médico. Me acuerdo de todo.', '...Me lo ricordo. Sdraiarla, alzarle le gambe, aprire la flebo, chiamare il medico. Mi ricordo tutto.', '...Je m’en souviens. L’allonger, lever les jambes, ouvrir la perfusion, appeler le médecin. Je me souviens de tout.')));
          await fala('rosa', tt(X('Eu não travei porque não sei. Travei porque me importo. E isso dá pra treinar, né?', 'I didn’t freeze because I don’t know. I froze because I care. And that can be trained, right?', 'No me congelé porque no sé. Me congelé porque me importa. Y eso se puede entrenar, ¿no?', 'Non mi sono bloccata perché non so. Mi sono bloccata perché ci tengo. E questo si può allenare, no?', 'Je n’ai pas bloqué parce que je ne sais pas. J’ai bloqué parce que ça compte pour moi. Et ça, ça s’entraîne, non ?')));
          c.cena60 = 'coragem'; somarR(5);
        } else {
          await fala('jog', ops[1]); A.poseFn = poseColo;
          await fala('rosa', tt(X('Será? ...Amanhã eu pergunto pra ela. Se ela me der bronca, a culpa é sua.', 'You think? ...Tomorrow I’ll ask her. If she scolds me, it’s your fault.', '¿Será? ...Mañana le pregunto. Si me reta, la culpa es tuya.', 'Dici? ...Domani glielo chiedo. Se mi sgrida, è colpa tua.', 'Tu crois ? ...Demain, je lui demande. Si elle me passe un savon, c’est ta faute.')));
          A.gesto = 'ri'; await esperar(900); A.gesto = null;
          c.cena60 = 'conforto'; somarR(4);
        }
        if (c.cena60 !== 'grossa') await fala('rosa', tt(X('Bora, me acompanha até a esquina? Quinta tem plantão de novo. A vida de enfermeira não para.', 'Come on, walk me to the corner? Thursday I have another shift. A nurse’s life never stops.', '¿Vamos, me acompañas hasta la esquina? El jueves tengo guardia otra vez. La vida de enfermera no para.', 'Dai, mi accompagni fino all’angolo? Giovedì ho di nuovo il turno. La vita da infermiera non si ferma.', 'Allez, tu m’accompagnes jusqu’au coin de la rue ? Jeudi, j’ai encore une garde. La vie d’infirmière ne s’arrête jamais.')));
        Dialogo.esconder();
        if (c.cena60 !== 'grossa') {                                       // (8.2.3) os dois levantam e vão andando lado a lado pela calçada, debaixo dos postes
          A.poseFn = J.poseFn = null; await Promise.all([Dr().levantarDo(A), Dr().levantarDo(J)]); cam({ px: bx + 6.5, py: 1.7, pz: bz + 2.6, tx: bx + 1.0, ty: 1.05, tz: bz + 1.0, para: { px: bx + 9.0, py: 1.7, pz: bz + 2.9, tx: bx + 3.6, ty: 1.05, tz: bz + 1.0 }, ms: 4600 });
          andar(A, [[bx + 0.2, bz + 0.75], [bx + 7, bz + 0.75]], 1.15); andar(J, [[bx + 0.9, bz + 1.45], [bx + 7.4, bz + 1.45]], 1.15); await esperar(3300);
        }
        await preto(true, 800);
      } finally {
        soltarCena(A); soltarJog(); if (P) { J.x = P.x + 5.0; J.z = P.z + 1.4; J.y = 0; }
        fim('cena60'); dd().hora = Math.max(dd().hora, 22.6); terminar(); some(); await preto(false, 500);
      }
    }

    // ---- 100: O JALECO BRANCO (domingo, 17h, na frente da casa dela): a formatura, a mãe e o emprego no hospital
    async function cena100() {
      if (M.cena) return; const c = RO(), s = S(), J = s.jog; limparMissaoR(); comecar();
      const A = rosaDaCena('enfermeira'), Pc = portaR(); let V = null;
      try {
        if (!Pc) throw new Error('sem casa');
        await preto(true, 600);
        const C = Pc.C, sz = Pc.s, ra = { x: C.x - 0.2, z: C.z + sz * 1.7 };
        const mesa = prop(mesaFesta(C.x + 2.3, C.z + sz * 1.45));
        A.x = ra.x; A.z = ra.z; chao(A);
        V = maeDaCena(C.x - 1.3, C.z + sz * 1.5, 0); M.fica = [V];
        J.x = C.x + 0.95; J.z = C.z + sz * 2.55; chao(J);
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); Dr().por(J, C.x + 4.6, C.z + sz * 6.0, yawPara(-1, -sz)); const viz = [Dr().gente(7301, true, C.x + 3.4, C.z + sz * 2.5, Math.PI), Dr().gente(7303, false, C.x - 2.9, C.z + sz * 2.6, 0)]; J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); V.yaw = V.yawAlvo = yawPara(J.x - V.x, J.z - V.z);
        zona(C.x, C.z + 2, 13); void mesa;
        const camL = { px: C.x - 0.3, py: 1.65, pz: C.z + sz * 6.4, tx: C.x - 0.05, ty: 1.0, tz: C.z + sz * 1.8 };   // os três de frente (o jogador na direita) e a mesa
        const camR = { px: C.x + 2.1, py: 1.65, pz: C.z + sz * 5.1, tx: C.x - 0.3, ty: 1.25, tz: C.z + sz * 1.7 };    // a Rosa, por cima do ombro do jogador
        const camM = { px: C.x + 0.55, py: 1.55, pz: C.z + sz * 4.2, tx: C.x - 1.3, ty: 1.3, tz: C.z + sz * 1.5 };    // a mãe (a Rosa do lado)
        M.fica = [V].concat(viz); cam({ px: C.x + 3.6, py: 2.6, pz: C.z + sz * 9.0, tx: C.x + 0.4, ty: 1.1, tz: C.z + sz * 1.8, para: camL, ms: 3800 });   // (8.2.3) a festa na frente da casa; o jogador chega
        const vemJ = Dr().andarAte(J, [[C.x + 0.95, C.z + sz * 2.55]], 1.6); await preto(false, 900); A.gesto = 'acena'; await esperar(1100); A.gesto = null; await vemJ; J.yawAlvo = yawPara(A.x - J.x, A.z - J.z); await esperar(200);
        await fala('rosa', c.cena30 === 'sabatina' || c.cena30 === 'musica'
          ? tt(X('Chegou! Mãe, esse é {0}! Quem me tomou a matéria na praça, lembra que eu te contei?|Chegou! Mãe, essa é {0}! Quem me tomou a matéria na praça, lembra que eu te contei?', 'You made it! Mom, this is {0}! The one who quizzed me in the square, remember I told you?', '¡Llegaste! Mamá, esta persona es {0}! Quien me tomó la lección en la plaza, ¿te acuerdas que te conté?', 'Sei arrivato! Mamma, questo è {0}! Quello che mi ha interrogata in piazza, ti ricordi che te l’ho raccontato?|Sei arrivata! Mamma, questa è {0}! Quella che mi ha interrogata in piazza, ti ricordi che te l’ho raccontato?', 'Te voilà ! Maman, c’est {0} ! Celui qui m’a fait réciter sur la place, tu te souviens, je te l’ai raconté ?|Te voilà ! Maman, c’est {0} ! Celle qui m’a fait réciter sur la place, tu te souviens, je te l’ai raconté ?'))
          : tt(X('Chegou! Mãe, esse é {0}! Lembra que eu te falei?|Chegou! Mãe, essa é {0}! Lembra que eu te falei?', 'You made it! Mom, this is {0}! Remember I told you about them?', '¡Llegaste! Mamá, esta persona es {0}. ¿Te acuerdas que te hablé?', 'Sei arrivato! Mamma, questo è {0}! Ti ricordi che te ne ho parlato?|Sei arrivata! Mamma, questa è {0}! Ti ricordi che te ne ho parlato?', 'Te voilà ! Maman, c’est {0} ! Tu te souviens, je t’en ai parlé ?')));
        await fala('mae', tt(X('Ah, é você? A Rosa fala de você em todo telefonema. Prazer, meu filho.|Ah, é você? A Rosa fala de você em todo telefonema. Prazer, minha filha.', 'Oh, it’s you? Rosa talks about you on every phone call. Nice to meet you, dear.', '¿Ah, eres tú? Rosa habla de ti en cada llamada. Un gusto, hijo.|¿Ah, eres tú? Rosa habla de ti en cada llamada. Un gusto, hija.', 'Ah, sei tu? Rosa parla di te a ogni telefonata. Piacere, figliolo.|Ah, sei tu? Rosa parla di te a ogni telefonata. Piacere, figliola.', 'Ah, c’est toi ? Rosa parle de toi à chaque coup de fil. Enchantée, mon grand.|Ah, c’est toi ? Rosa parle de toi à chaque coup de fil. Enchantée, ma belle.')));
        await fala('rosa', tt(X('Eu me formei, {0}. E fui contratada! Enfermeira do hospital da cidade. Com crachá e tudo, olha!', 'I graduated, {0}. And I got hired! A nurse at the town hospital. With a badge and everything, look!', 'Me recibí, {0}. ¡Y me contrataron! Enfermera del hospital de la ciudad. ¡Con gafete y todo, mira!', 'Mi sono laureata, {0}. E mi hanno assunta! Infermiera dell’ospedale della città. Col cartellino e tutto, guarda!', 'J’ai eu mon diplôme, {0}. Et j’ai été embauchée ! Infirmière à l’hôpital de la ville. Avec le badge et tout, regarde !')));
        { Dialogo.esconder(); const q0 = { x: A.x + Math.cos(A.yaw) * 0.2, y: 1.2, z: A.z - Math.sin(A.yaw) * 0.2 }; A.poseFn = (Q, m) => { m.bracoE.rotation.z = 0.95; m.bracoE.rotation.x = -0.35; usarCotovelo(m.bracoE, 0, 1.5); m.bracoD.rotation.z = 0; }; Dr().detalhe(q0, { x: q0.x + Math.cos(A.yaw) * 1.25 - Math.sin(A.yaw) * 0.45, y: 1.4, z: q0.z - Math.sin(A.yaw) * 1.25 - Math.cos(A.yaw) * 0.45 }, { linhas: 0 }); await esperar(1300); A.poseFn = null; for (const U of viz) Dr().atuar(U, 'palmas', 2200); Dr().atuar(V, 'palmas', 2200); Dr().confete(C.x + 0.3, 1.8, C.z + sz * 2.1); Dr().plano('grupo', A, J, { linhas: 0 }); await esperar(1400); }   // (8.2.3) o crachá de perto e a festa
        await fala('rosa', tt(X('Amanhã eu já começo. Pedi as contas no mercadinho hoje cedo. O Cadu chorou mais do que eu. E eu chorei muito.', 'I start tomorrow. I quit the market this morning. Cadu cried more than I did. And I cried a lot.', 'Empiezo mañana. Renuncié al almacén hoy temprano. Cadu lloró más que yo. Y yo lloré mucho.', 'Comincio domani. Mi sono licenziata dal market stamattina. Cadu ha pianto più di me. E io ho pianto tanto.', 'Je commence demain. J’ai démissionné de la supérette ce matin. Cadu a pleuré plus que moi. Et moi, j’ai beaucoup pleuré.')));
        await fala('rosa', tt(X('E com o salário, minha mãe vem morar comigo! Ela volta pro interior pra arrumar a mudança e chega mês que vem.', 'And with the salary, my mom is moving in with me! She’s going back to the countryside to pack and arrives next month.', '¡Y con el sueldo, mi mamá se viene a vivir conmigo! Vuelve al interior a preparar la mudanza y llega el mes que viene.', 'E con lo stipendio, mia madre viene a vivere con me! Torna in campagna a preparare il trasloco e arriva il mese prossimo.', 'Et avec le salaire, ma mère vient vivre avec moi ! Elle repart à la campagne préparer le déménagement et arrive le mois prochain.')));
        await fala('mae', tt(X('Vinte anos esperando essa menina me chamar pra cidade.', 'Twenty years waiting for this girl to call me to the city.', 'Veinte años esperando que esta chica me llamara a la ciudad.', 'Vent’anni ad aspettare che questa ragazza mi chiamasse in città.', 'Vingt ans à attendre que cette petite m’appelle en ville.')));
        void camR; void camM; const q = tt(X('Fala alguma coisa! Eu tô tremendo.', 'Say something! I’m shaking.', '¡Di algo! Estoy temblando.', 'Di’ qualcosa! Sto tremando.', 'Dis quelque chose ! Je tremble.'));
        await fala('rosa', q);
        const ops = [tt(X('Eu sempre soube. Desde o caixa.', 'I always knew. Since the checkout.', 'Siempre lo supe. Desde la caja.', 'L’ho sempre saputo. Fin dalla cassa.', 'Je l’ai toujours su. Depuis la caisse.')),
          tt(X('Agora só falta o mar.', 'Now all that’s missing is the sea.', 'Ahora solo falta el mar.', 'Adesso manca solo il mare.', 'Maintenant, il ne manque plus que la mer.')),
          tt(X('Aposto que vai sentir falta do mercado. Lá era mais fácil.', 'I bet you’ll miss the market. It was easier there.', 'Apuesto a que vas a extrañar el almacén. Ahí era más fácil.', 'Scommetto che ti mancherà il market. Lì era più facile.', 'Je parie que la supérette va te manquer. C’était plus facile là-bas.'))];
        const r = await escolher(q, ops);
        if (r === 2) { await api.falaGrossa('rosa', 'rosa', ops[2], tt(X('...Mais fácil não é melhor. Mas obrigada por vir, eu acho.', '...Easier isn’t better. But thanks for coming, I guess.', '...Más fácil no es mejor. Pero gracias por venir, supongo.', '...Più facile non vuol dire meglio. Ma grazie di essere venuto, credo.|...Più facile non vuol dire meglio. Ma grazie di essere venuta, credo.', '...Plus facile, ce n’est pas mieux. Mais merci d’être venu, je crois.|...Plus facile, ce n’est pas mieux. Mais merci d’être venue, je crois.'))); c.cena100 = 'grossa'; api.mariposa('lembra', 'rosa'); }
        else {
          await fala('jog', ops[r]);
          await fala('rosa', r === 0 ? tt(X('Desde o caixa! Você me viu passando arroz e já sabia. Ai, para, que eu choro de novo.', 'Since the checkout! You saw me scanning rice and you already knew. Oh, stop it, I’ll cry again.', '¡Desde la caja! Me viste pasando arroz y ya lo sabías. Ay, para, que lloro otra vez.', 'Fin dalla cassa! Mi hai vista passare il riso e lo sapevi già. Ah, smettila, che piango di nuovo.', 'Depuis la caisse ! Tu m’as vue passer du riz et tu le savais déjà. Oh, arrête, je vais encore pleurer.'))
            : tt(X('O MAR! Com o primeiro décimo terceiro, eu juro. E você vai junto, hein?', 'THE SEA! With my first year-end bonus, I swear. And you’re coming with me, okay?', '¡EL MAR! Con el primer aguinaldo, lo juro. Y tú vienes conmigo, ¿eh?', 'IL MARE! Con la prima tredicesima, lo giuro. E tu vieni con me, eh?', 'LA MER ! Avec mon premier treizième mois, je te le jure. Et tu viens avec moi, hein ?')));
          Dialogo.esconder();
          await Dr().abraco(A, J, { ms: 2600, coracao: api.relPode('rosa') }); A.yawAlvo = yawPara(V.x - A.x, V.z - A.z);   // e depois a mãe entra no abraço
          await Dr().abraco(V, A, { ms: 2600, tapinha: false }); Dr().atuar(J, 'peito', 2000);
          c.cena100 = r === 0 ? 'sempre' : 'mar'; somarR(5);
        }
        Dialogo.esconder(); await preto(true, 800);
      } finally {
        if (V) { try { api.descartarPessoa(V); } catch (e) { /* nada */ } const s2 = S(); if (s2 && s2.falantesExtra) delete s2.falantesExtra.mae; }
        soltarCena(A); soltarJog(); if (Pc) { J.x = Pc.C.x + 0.6; J.z = Pc.C.z + Pc.s * 3.2; J.y = 0; }
        if (!c.saiu) c.saiu = dia() + 1;                                     // a partir de amanhã: enfermeira (o mercado.js põe a caixa nova)
        fim('cena100'); dd().hora = Math.max(dd().hora, 18.2); terminar(); some(); await preto(false, 500);
        api.aviso(T(TX.enfermeira)); setTimeout(() => { if (S()) api.aviso(''); }, 5200);
      }
    }

    // ================================================================ OS ENCONTROS (só jogadora)
    async function despedida(A, c0, u, mudo, saida) {
      const s = S(), J = s.jog, c = RO(), ux = u.x, uz = u.z, px = -uz, pz = ux;
      A.x = c0.x - ux * 0.5; A.z = c0.z - uz * 0.5; J.x = c0.x + ux * 0.5; J.z = c0.z + uz * 0.5; chao(A); chao(J); J.rota = null;
      A.yaw = A.yawAlvo = yawPara(ux * 0.6 + px, uz * 0.6 + pz); J.yaw = J.yawAlvo = yawPara(-ux * 0.6 + px, -uz * 0.6 + pz);
      cam({ px: c0.x + px * 4.2, py: 1.75, pz: c0.z + pz * 4.2, tx: c0.x, ty: 0.95, tz: c0.z }); zona(c0.x, c0.z, 14);
      await preto(false, 700); await esperar(300);
      const podeBeijo = !!c.namorando || api.relPode('rosa') && api.Amizade.valor('rosa') >= (api.BEIJO_MIN || 60);
      const r = await escolher(T(TX.comoDespede), [T(TX.abracar), T(TX.beijar), T(TX.toca)]);
      const de = (d) => { A.x = c0.x - ux * d / 2; A.z = c0.z - uz * d / 2; J.x = c0.x + ux * d / 2; J.z = c0.z + uz * d / 2; A.yaw = A.yawAlvo = yawPara(ux, uz); J.yaw = J.yawAlvo = yawPara(-ux, -uz); };
      let beijou = false;
      if (r === 0) { de(api.ABRACO_D); A.gesto = J.gesto = 'abraco'; await esperar(3200); }
      else if (r === 1 && podeBeijo) { de(api.BEIJO_D || 0.66); A.gesto = J.gesto = 'beijo'; api.coracoes(c0.x, 1.8, c0.z); api.mariposa('beijo', 'rosa'); await esperar(2500); beijou = true; api.relBeijo('rosa'); }
      else if (r === 1) {
        await fala('rosa', tt(X('Calma, calma! Eu falo muito, mas nessa parte eu sou devagar. Um passo de cada vez, tá?', 'Easy, easy! I talk a lot, but I’m slow with this part. One step at a time, okay?', '¡Tranquila, tranquila! Hablo mucho, pero en esta parte soy lenta. Un paso a la vez, ¿sí?', 'Calma, calma! Parlo tanto, ma in questo sono lenta. Un passo alla volta, ok?', 'Doucement, doucement ! Je parle beaucoup, mais pour ça, je suis lente. Un pas à la fois, d’accord ?')));
        de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300);
      } else { de(0.9); A.gesto = J.gesto = 'tocaAqui'; A.t = J.t = 0; await esperar(1300); A.gesto = J.gesto = 'ri'; await esperar(800); }
      A.gesto = J.gesto = null; A.x = c0.x - ux * 0.5; A.z = c0.z - uz * 0.5; J.x = c0.x + ux * 0.5; J.z = c0.z + uz * 0.5;
      A.yawAlvo = yawPara(ux + px * 0.45, uz + pz * 0.45); J.yawAlvo = yawPara(-ux + px * 0.45, -uz + pz * 0.45);
      if (!mudo) {
        if (c.namorando) await fala('rosa', tt(X('Até amanhã, meu amor. Vou contar pra minha mãe que foi o melhor domingo do mês.', 'See you tomorrow, my love. I’ll tell my mom it was the best Sunday of the month.', 'Hasta mañana, mi amor. Le voy a contar a mi mamá que fue el mejor domingo del mes.', 'A domani, amore mio. Dirò a mia madre che è stata la domenica più bella del mese.', 'À demain, mon amour. Je vais dire à ma mère que c’était le meilleur dimanche du mois.')));
        else if (beijou && (c.encontros | 0) > 1) await fala('rosa', tt(X('...Eu ainda fico vermelha. Toda vez. Vai se acostumando.', '...I still turn red. Every time. Get used to it.', '...Todavía me pongo colorada. Cada vez. Ve acostumbrándote.', '...Divento ancora rossa. Ogni volta. Abituati.', '...Je rougis encore. À chaque fois. Habitue-toi.')));
        else if (beijou) await fala('rosa', tt(X('...Pela primeira vez na vida eu não vou contar pra ninguém. Vou guardar só pra mim.', '...For the first time in my life I won’t tell anyone. I’ll keep this one just for me.', '...Por primera vez en la vida no se lo voy a contar a nadie. Me lo guardo solo para mí.', '...Per la prima volta in vita mia non lo racconterò a nessuno. Lo tengo solo per me.', '...Pour la première fois de ma vie, je ne vais le raconter à personne. Je le garde rien que pour moi.')));
        else await fala('rosa', tt(X('Obrigada por hoje, {0}. Eu falei demais, né? Eu sempre falo demais quando tô feliz.', 'Thanks for today, {0}. I talked too much, didn’t I? I always talk too much when I’m happy.', 'Gracias por hoy, {0}. Hablé demasiado, ¿no? Siempre hablo demasiado cuando estoy feliz.', 'Grazie per oggi, {0}. Ho parlato troppo, vero? Parlo sempre troppo quando sono felice.', 'Merci pour aujourd’hui, {0}. J’ai trop parlé, hein ? Je parle toujours trop quand je suis heureuse.')));
        Dialogo.esconder();
      }
      A.gesto = 'acena'; await esperar(1000); A.gesto = null;
      A.correndo = false; A.sentado = false;
      const vai = andar(A, saida || [[A.x - ux * 3.2 - px * 0.8, A.z - uz * 3.2 - pz * 0.8], [A.x - ux * 6 - px * 1.2, A.z - uz * 6 - pz * 1.2]], 1.4);
      await esperar(1500); await preto(true, 600); await vai; some();
    }
    async function encontro(E) {
      if (M.cena) return; const c = RO();
      E.feito = true; c.encontros = (c.encontros | 0) + 1; api.gravar('chegada'); limparMissaoR();
      try {
        if (E.lugar === 'praca') await encontroPraca();
        else if (E.lugar === 'pier') await encontroPier(true);
        else if (E.lugar === 'deque') await encontroDeque();
        else await encontroPier(false);
      } catch (e) { console.error(e); try { Dialogo.esconder(); } catch (e2) { /* nada */ } await preto(false, 200); }
      finally { soltarCena(M.A); some(); soltarJog(); gravar(); dd().hora = Math.max(dd().hora, (E.hora || 18) + 1.3); terminar(); await preto(false, 500); }
    }
    // 1º: o BANCO DA PRAÇA (o bolo de macaxeira e onde ela moraria)
    async function encontroPraca() {
      comecar(); const s = S(), J = s.jog, A = rosaDaCena('encontro'), L0 = lugar('encPraca'); if (!L0) throw new Error('sem banco');
      await preto(true, 500);
      const B = L0.B, [l0, l1] = B.lugares; zona(B.x, B.z, 12);
      for (const a of [l0, l1]) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null;
      sentarA(A, l0); sentarA(J, l1); A.assentoUsado = l0;
      A.poseFn = J.poseFn = poseColo;
      const fx = Math.cos(l0.yaw), fz = -Math.sin(l0.yaw);
      cam({ px: B.x + fx * 3.4, py: 1.5, pz: B.z + fz * 3.4, tx: B.x, ty: 0.85, tz: B.z });
      await preto(false, 700); await esperar(500);
      await fala('rosa', tt(X('Eu ia trazer bolo, mas fiquei tão nervosa que esqueci em cima da mesa. Eu, que não esqueço nem a fofoca de três anos atrás!', 'I was going to bring cake, but I got so nervous I left it on the table. Me, who never forgets even gossip from three years ago!', 'Iba a traer torta, pero me puse tan nerviosa que la olvidé arriba de la mesa. ¡Yo, que no me olvido ni del chisme de hace tres años!', 'Volevo portare la torta, ma ero così nervosa che l’ho dimenticata sul tavolo. Io, che non dimentico nemmeno un pettegolezzo di tre anni fa!', 'J’allais apporter du gâteau, mais j’étais tellement nerveuse que je l’ai oublié sur la table. Moi, qui n’oublie même pas un ragot d’il y a trois ans !')));
      const q = tt(X('Me conta: se você pudesse morar em qualquer lugar do mundo, onde seria?', 'Tell me: if you could live anywhere in the world, where would it be?', 'Cuéntame: si pudieras vivir en cualquier lugar del mundo, ¿dónde sería?', 'Dimmi: se potessi vivere in qualsiasi posto del mondo, dove sarebbe?', 'Dis-moi : si tu pouvais vivre n’importe où dans le monde, ce serait où ?'));
      await fala('rosa', q);
      const ops = [tt(X('Aqui mesmo. Essa cidade tem você.', 'Right here. This town has you.', 'Aquí mismo. Esta ciudad te tiene a ti.', 'Proprio qui. Questa città ha te.', 'Ici même. Cette ville t’a, toi.')), tt(X('Na beira do mar.', 'By the sea.', 'A la orilla del mar.', 'In riva al mare.', 'Au bord de la mer.')), tt(X('Num lugar onde ninguém sabe da vida de ninguém.', 'Somewhere nobody knows anybody’s business.', 'En un lugar donde nadie sepa de la vida de nadie.', 'In un posto dove nessuno sa niente della vita di nessuno.', 'Dans un endroit où personne ne sait rien de la vie de personne.'))];
      const r = await escolher(q, ops); await fala('jog', ops[r]);
      await fala('rosa', r === 0 ? tt(X('...Ai. Agora eu fiquei sem fala. E isso nunca acontece, pergunta pra qualquer um.', '...Oh. Now I’m speechless. And that never happens, ask anyone.', '...Ay. Ahora me quedé sin palabras. Y eso nunca pasa, pregúntale a cualquiera.', '...Ah. Adesso sono rimasta senza parole. E non succede mai, chiedi a chiunque.', '...Oh. Me voilà sans voix. Et ça n’arrive jamais, demande à n’importe qui.'))
        : r === 1 ? tt(X('Então a gente vai ser vizinha de onda! Eu já tô até vendo.', 'Then we’ll be wave neighbors! I can already picture it.', '¡Entonces vamos a ser vecinas de ola! Ya me lo imagino.', 'Allora saremo vicine di onda! Già me lo immagino.', 'Alors on sera voisines de vague ! Je l’imagine déjà.'))
          : tt(X('HA! Lugar assim não existe. Onde eu chego, todo mundo fica sabendo de tudo.', 'HA! A place like that doesn’t exist. Wherever I go, everybody finds out everything.', '¡JA! Un lugar así no existe. Donde llego yo, todo el mundo se entera de todo.', 'AH! Un posto così non esiste. Dove arrivo io, tutti vengono a sapere tutto.', 'HA ! Un endroit pareil n’existe pas. Partout où j’arrive, tout le monde apprend tout.')));
      somarR(4); Dialogo.esconder(); await preto(true, 700);
      A.poseFn = J.poseFn = null;
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null; if (l1.ocupado === J) l1.ocupado = null;
      levantarAtor(A, l0.x + fx * 0.9, l0.z + fz * 0.9); J.sentado = false;
      await despedida(A, { x: B.x + fx * 1.6, z: B.z + fz * 1.6 }, { x: fz, z: -fx }, false);
    }
    // 2º: a PONTA DO PÍER (o "mar de mentirinha") · do 4º em diante, o mesmo píer sem falas
    async function encontroPier(falas) {
      comecar(); const s = S(), J = s.jog, A = rosaDaCena('encontro'), P = api.PIER, xP = P.x0, zM = (P.z0 + P.z1) / 2;
      await preto(true, 500);
      const xs = xP + 0.25;
      sentarEm(A, xs, zM - 0.5, Math.PI, 0.47); sentarEm(J, xs, zM + 0.5, Math.PI, 0.47); A.chao = J.chao = true; A.fase = 0.4; J.fase = 2.1;
      A.poseFn = posePierOlha; J.poseFn = posePierOlha; zona(xP + 4, zM, 14);
      cam({ px: xP + 3.0, py: 2.4, pz: zM + 2.0, tx: xP - 4.5, ty: 0.35, tz: zM - 0.7 });
      await preto(false, 800); await esperar(1600);
      cam({ px: xP - 3.4, py: 1.95, pz: zM + 0.15, tx: xP + 0.15, ty: 0.55, tz: zM });
      if (falas) {
        await fala('rosa', tt(X('Olha o sol entrando no lago. Eu finjo que é o mar. Funciona se você apertar bem os olhos.', 'Look at the sun sinking into the lake. I pretend it’s the sea. It works if you squint really hard.', 'Mira el sol metiéndose en el lago. Yo hago de cuenta que es el mar. Funciona si entrecierras bien los ojos.', 'Guarda il sole che entra nel lago. Io faccio finta che sia il mare. Funziona se strizzi bene gli occhi.', 'Regarde le soleil qui plonge dans le lac. Je fais semblant que c’est la mer. Ça marche si tu plisses bien les yeux.')));
        const q = tt(X('Você me acha boba por sonhar tanto?', 'Do you think I’m silly for dreaming so much?', '¿Me crees tonta por soñar tanto?', 'Mi trovi sciocca a sognare così tanto?', 'Tu me trouves bête de rêver autant ?'));
        await fala('rosa', q);
        const ops = [tt(X('Sonhar foi o que te trouxe até aqui.', 'Dreaming is what brought you this far.', 'Soñar fue lo que te trajo hasta aquí.', 'Sognare è ciò che ti ha portata fin qui.', 'Rêver, c’est ce qui t’a amenée jusqu’ici.')), tt(X('Boba e linda.', 'Silly and beautiful.', 'Tonta y linda.', 'Sciocca e bellissima.', 'Bête et magnifique.')), tt(X('Um pouco. E eu gosto disso.', 'A little. And I like that.', 'Un poco. Y eso me gusta.', 'Un po’. E mi piace.', 'Un peu. Et j’aime ça.'))];
        const r = await escolher(q, ops); await fala('jog', ops[r]);
        await fala('rosa', r === 0 ? tt(X('...Do caixa até aqui. É, foi sim.', '...From the checkout to here. Yeah, it was.', '...De la caja hasta aquí. Sí, fue eso.', '...Dalla cassa fino a qui. Sì, è così.', '...De la caisse jusqu’ici. Oui, c’est vrai.'))
          : r === 1 ? tt(X('Para! Eu fico vermelha e aí não dá pra ver o pôr do sol, só eu.', 'Stop it! I turn red and then you can’t see the sunset, just me.', '¡Para! Me pongo colorada y después no se ve el atardecer, solo a mí.', 'Smettila! Divento rossa e poi non si vede il tramonto, solo me.', 'Arrête ! Je deviens toute rouge et après on ne voit plus le coucher de soleil, on ne voit que moi.'))
            : tt(X('Então eu vou continuar boba. Por você.', 'Then I’ll keep being silly. For you.', 'Entonces voy a seguir siendo tonta. Por ti.', 'Allora continuerò a essere sciocca. Per te.', 'Alors je vais continuer à être bête. Pour toi.')));
        somarR(4); Dialogo.esconder();
      } else await esperar(2600);
      await preto(true, 700);
      for (const B of [A, J]) { B.poseFn = null; B.sentado = false; B.chao = false; B.y = 0; }
      const c0 = { x: P.x1 + 2.6, z: zM + 0.6 }; await despedida(A, c0, { x: 1, z: 0 }, !falas, [[c0.x - 0.5, c0.z - 1.8], [c0.x + 1.8, c0.z - 3.0], [c0.x + 3.2, c0.z - 5.6]]);
    }
    // 3º: o DEQUE do lago (as estrelas e a mãe)
    async function encontroDeque() {
      comecar(); const s = S(), J = s.jog, A = rosaDaCena('encontro'), b = bancoDeque(); if (b.length < 2) throw new Error('sem banco');
      await preto(true, 500);
      const [l0, l1] = b; zona(l0.x, l0.z, 12);
      for (const a of b) if (a.ocupado && a.ocupado !== A && a.ocupado !== J) a.ocupado = null;
      sentarA(A, l0); sentarA(J, l1); A.assentoUsado = l0; A.poseFn = J.poseFn = poseColo;
      const f = frente({ x: (l0.x + l1.x) / 2, z: (l0.z + l1.z) / 2, yaw: l0.yaw }, 4.3);
      luz(0xb8c8ff, 0.7, 9, f.x, 3.2, f.z);
      cam({ px: f.x, py: 1.95, pz: f.z, tx: (l0.x + l1.x) / 2, ty: 1.05, tz: (l0.z + l1.z) / 2 });
      await preto(false, 700); await esperar(600);
      await fala('rosa', tt(X('Minha mãe dizia que cada estrela é alguém que cuidou da gente um dia. Ela é exagerada. Eu puxei ela.', 'My mom used to say every star is someone who took care of us once. She exaggerates. I take after her.', 'Mi mamá decía que cada estrella es alguien que nos cuidó alguna vez. Es exagerada. Salí a ella.', 'Mia madre diceva che ogni stella è qualcuno che si è preso cura di noi un giorno. È esagerata. Ho preso da lei.', 'Ma mère disait que chaque étoile, c’est quelqu’un qui a pris soin de nous un jour. Elle exagère. Je tiens d’elle.')));
      const q = tt(X('Você contaria pra sua família que tá saindo comigo?', 'Would you tell your family you’re going out with me?', '¿Le contarías a tu familia que estás saliendo conmigo?', 'Diresti alla tua famiglia che esci con me?', 'Tu dirais à ta famille que tu sors avec moi ?'));
      await fala('rosa', q);
      const ops = [tt(X('Já contei.', 'I already did.', 'Ya les conté.', 'L’ho già fatto.', 'Je l’ai déjà fait.')), tt(X('Vou contar. Com orgulho.', 'I will. Proudly.', 'Se lo voy a contar. Con orgullo.', 'Lo farò. Con orgoglio.', 'Je vais le faire. Avec fierté.')), tt(X('A gente vê isso com calma, no nosso tempo.', 'We’ll take that slowly, in our own time.', 'Eso lo vemos con calma, a nuestro tiempo.', 'Ci pensiamo con calma, coi nostri tempi.', 'On verra ça tranquillement, à notre rythme.'))];
      const r = await escolher(q, ops); await fala('jog', ops[r]);
      await fala('rosa', r === 0 ? tt(X('JÁ? Antes de mim? Agora eu é que tô atrasada na fofoca!', 'ALREADY? Before me? Now I’m the one behind on the gossip!', '¿YA? ¿Antes que yo? ¡Ahora la atrasada con el chisme soy yo!', 'GIÀ? Prima di me? Adesso sono io quella in ritardo col pettegolezzo!', 'DÉJÀ ? Avant moi ? Maintenant, c’est moi qui suis en retard sur les ragots !'))
        : r === 1 ? tt(X('Com orgulho. ...Ninguém nunca disse isso de mim desse jeito.', 'Proudly. ...Nobody ever said that about me like that.', 'Con orgullo. ...Nadie dijo nunca eso de mí de esa manera.', 'Con orgoglio. ...Nessuno l’ha mai detto di me in questo modo.', 'Avec fierté. ...Personne n’a jamais parlé de moi comme ça.'))
          : tt(X('No nosso tempo. Gostei. Eu, que vivo correndo, gostei de devagar.', 'In our own time. I like that. Me, always rushing around, I like slow.', 'A nuestro tiempo. Me gustó. Yo, que vivo corriendo, me gustó despacio.', 'Coi nostri tempi. Mi piace. Io, che corro sempre, ho apprezzato la calma.', 'À notre rythme. J’aime bien. Moi qui cours tout le temps, j’aime bien doucement.')));
      somarR(4); Dialogo.esconder(); await preto(true, 700);
      if (A.assentoUsado && A.assentoUsado.ocupado === A) A.assentoUsado.ocupado = null; A.assentoUsado = null; if (l1.ocupado === J) l1.ocupado = null;
      A.poseFn = J.poseFn = null; const f2 = frente({ x: l0.x, z: l0.z, yaw: l0.yaw }, -1.3); levantarAtor(A, f2.x, f2.z); J.sentado = false;
      const ux = Math.cos(l0.yaw), uz = -Math.sin(l0.yaw);
      const cD = frente({ x: (l0.x + l1.x) / 2, z: (l0.z + l1.z) / 2, yaw: l0.yaw }, -1.9);   // atrás do banco, em cima das tábuas (na frente é a água)
      await despedida(A, cD, { x: -uz, z: ux }, false, [[cD.x - ux * 2.5 + uz * 1.2, cD.z - uz * 2.5 - ux * 1.2], [cD.x - ux * 5.5 + uz * 1.6, cD.z - uz * 5.5 - ux * 1.6]]);
    }

    // ---- PEDIR EM NAMORO (só jogadora; 100 corações e a cena dos 100): onde ela está na rua
    async function pedirNamoro(A, ctx) {
      if (M.cena) return; const c = RO(), s = S(), J = s.jog;
      const pr = await api.relPorta('rosa', 'namoro'); if (pr === false) { Dialogo.esconder(); return; }   // (8.1.8) já namora outra pessoa: ela pergunta
      if (pr === 'velha' && namoraOutra()) {
        await fala('jog', tt(X('Rosa... você quer namorar comigo?', 'Rosa... will you be my girlfriend?', 'Rosa... ¿quieres ser mi novia?', 'Rosa... vuoi stare con me?', 'Rosa... tu veux sortir avec moi ?')));
        const quem = namoraLucia() ? X('Você namora a Lúcia, {0}. Eu não vou ser a vilã da novela de ninguém. Amigas, e das boas.', 'You’re dating Lúcia, {0}. I’m not going to be anyone’s soap-opera villain. Friends, good ones.', 'Estás con Lúcia, {0}. No voy a ser la villana de la novela de nadie. Amigas, y de las buenas.', 'Stai con Lúcia, {0}. Non farò la cattiva della telenovela di nessuno. Amiche, e di quelle vere.', 'Tu sors avec Lúcia, {0}. Je ne serai la méchante du feuilleton de personne. Amies, et des vraies.')
          : namoraJulia() ? X('Você namora a Júlia, {0}. Eu não vou ser a vilã da novela de ninguém. Amigas, e das boas.', 'You’re dating Júlia, {0}. I’m not going to be anyone’s soap-opera villain. Friends, good ones.', 'Estás con Júlia, {0}. No voy a ser la villana de la novela de nadie. Amigas, y de las buenas.', 'Stai con Júlia, {0}. Non farò la cattiva della telenovela di nessuno. Amiche, e di quelle vere.', 'Tu sors avec Júlia, {0}. Je ne serai la méchante du feuilleton de personne. Amies, et des vraies.')
            : X('Você namora o João, {0}. Eu não vou ser a vilã da novela de ninguém. Amigas, e das boas.', 'You’re dating João, {0}. I’m not going to be anyone’s soap-opera villain. Friends, good ones.', 'Estás con João, {0}. No voy a ser la villana de la novela de nadie. Amigas, y de las buenas.', 'Stai con João, {0}. Non farò la cattiva della telenovela di nessuno. Amiche, e di quelle vere.', 'Tu sors avec João, {0}. Je ne serai la méchante du feuilleton de personne. Amies, et des vraies.');
        await fala('rosa', tt(quem)); Dialogo.esconder(); return;
      }
      comecar(); let P0 = { x: A.x, z: A.z }, angF = null;
      if (A.sentado && A.assentoUsado) { P0 = frente(A.assentoUsado, 1.0); angF = A.assentoUsado.yaw; }   // do banco: os dois de pé na frente dele (o jogador mais para a frente, longe do banco)
      else if (ctx === 'pierFim' || ctx === 'encPier') { const PI = api.PIER; P0 = { x: PI.x1 + 2.0, z: (PI.z0 + PI.z1) / 2 + 0.3 }; }
      try {
        largar(A); A.tipo = 'cena';
        await preto(true, 500);
        let ang = angF != null ? angF : Math.atan2(-(J.z - P0.z), J.x - P0.x); if (!isFinite(ang) || (angF == null && Math.hypot(J.x - P0.x, J.z - P0.z) < 0.3)) ang = 0; const ux = Math.cos(ang), uz = -Math.sin(ang);
        A.x = P0.x; A.z = P0.z; chao(A); J.x = P0.x + ux * 1.15; J.z = P0.z + uz * 1.15; chao(J); J.sentado = false;
        A.yaw = A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yaw = J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        const mx = (A.x + J.x) / 2, mz = (A.z + J.z) / 2, camLado = ladoDoPar(A, J, 3.3, 1.55, 1.15);
        cam(camLado); zona(mx, mz, 14);                                              // os dois de perfil (sem a cabeça do jogador tapando a tela)
        await preto(false, 600); await esperar(300);
        await fala('jog', tt(X('Rosa... posso te pedir uma coisa?', 'Rosa... can I ask you something?', 'Rosa... ¿puedo pedirte algo?', 'Rosa... posso chiederti una cosa?', 'Rosa... je peux te demander quelque chose ?')));
        await fala('rosa', tt(X('Pode! ...Pode? Ai, meu Deus. Pode.', 'Go ahead! ...Go ahead? Oh my God. Go ahead.', '¡Sí! ...¿Sí? Ay, Dios mío. Sí.', 'Dimmi! ...Dimmi? Oddio. Dimmi.', 'Vas-y ! ...Vas-y ? Oh mon Dieu. Vas-y.')));
        await fala('jog', tt(X('Você quer namorar comigo?', 'Will you be my girlfriend?', '¿Quieres ser mi novia?', 'Vuoi stare con me?', 'Tu veux sortir avec moi ?')));
        await fala('rosa', tt(X('...A cidade inteira vai saber disso em dez minutos. E eu vou fazer questão de contar. SIM!', '...The whole town will know about this in ten minutes. And I’ll make sure to tell them myself. YES!', '...Toda la ciudad se va a enterar en diez minutos. Y me voy a encargar de contarlo yo. ¡SÍ!', '...Tutta la città lo saprà in dieci minuti. E ci tengo a raccontarlo io. SÌ!', '...Toute la ville sera au courant dans dix minutes. Et je compte bien le raconter moi-même. OUI !')));
        Dialogo.esconder(); cam(camLado);
        A.x = mx - ux * api.ABRACO_D / 2; A.z = mz - uz * api.ABRACO_D / 2; J.x = mx + ux * api.ABRACO_D / 2; J.z = mz + uz * api.ABRACO_D / 2;
        A.gesto = J.gesto = 'abraco'; api.coracoes(mx, 1.75, mz); await esperar(2200);
        A.gesto = J.gesto = null; const bd = api.BEIJO_D || 0.66; A.x = mx - ux * bd / 2; A.z = mz - uz * bd / 2; J.x = mx + ux * bd / 2; J.z = mz + uz * bd / 2;
        A.gesto = J.gesto = 'beijo'; api.coracoes(mx, 1.85, mz); await esperar(600); api.coracoes(mx, 1.95, mz); await esperar(1900);
        A.gesto = J.gesto = null; A.x = P0.x; A.z = P0.z; J.x = P0.x + ux * 1.1; J.z = P0.z + uz * 1.1;
        await fala('rosa', tt(X('Minha mãe vai ganhar uma nora. Ela vai fazer bolo de macaxeira pra você toda semana. Prepara.', 'My mom is getting a daughter-in-law. She’ll make you cassava cake every week. Get ready.', 'Mi mamá va a ganar una nuera. Te va a hacer torta de yuca todas las semanas. Prepárate.', 'Mia madre avrà una nuora. Ti farà la torta di manioca ogni settimana. Preparati.', 'Ma mère va avoir une belle-fille. Elle va te faire du gâteau de manioc toutes les semaines. Prépare-toi.')));
        Dialogo.esconder();
        c.namorando = api.relNamoro('rosa'); api.mariposa('namoro', 'rosa'); gravar();
        api.aviso(T(TX.namorando)); setTimeout(() => { if (S()) api.aviso(''); }, 3600);
      } finally { soltarCena(A); some(); A.gesto = null; terminar(); }
    }

    function limpar() {
      limparProps(); tiraDentro(); M.salaH = null; if (M.reservou && M.reservou.ocupado === RESERVA) M.reservou.ocupado = null; M.reservou = null;
      if (M.A) { try { largar(M.A); api.descartarPessoa(M.A); } catch (e) { /* nada */ } }
      M.A = null; M.roupa = null; M.cena = false; M.entrando = false; zerarRotas();
    }
    return { tick, viagensLinha, alvos, alvosDentro, entrou, saiu, limpar, estado, agendaDoDia, lugar, rotaEntre, conversar, fase, oiAgora, CA: RO, _M: M, _api: api,
      ap: apRosa, saiCedo, saiuDoMercado, livreAs,
      cenas: { cena30, cena60, cena100, encontro, encontroPraca, encontroPier, encontroDeque, pedirNamoro, despedida } };
  }

  window.FutebolJS.registrarFase({ id: 'rosa', nome: 'Rosa', nucleoMinimo: '7.5.9', iniciar: async () => {}, criar });
})();
