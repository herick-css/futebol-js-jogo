/* =====================================================================
   FUTEBOL JS · mensagens9.js · (8.17.0, pedido do Herick) O ZAP ZAP DE QUEM NAMORA, MORA JUNTO, CASOU OU TEM FILHO, E OS JEITOS DO JOGADOR
   ---------------------------------------------------------------------
   - As 14 pessoas que podem namorar o jogador ganham respostas do jeito delas para: saudade e amor (namorando), janta e casa (morando junto), casado e bebe.
     Quem decide se a relação existe é o contatos.js (laco): nada disto aparece para amigo. Antes dos 18 só saudade e amor existem, com texto leve.
   - '_eu' são os textos do JOGADOR (mais jeitos de puxar cada assunto; oiA = com 60 corações ou mais; oiP, fazendoP e noiteP = namorando; amorC = depois dos 18).
   - '_ger' são as respostas gerais: espera (a gravidez ou a adoção) e guarda (quem se separou e tem filho com o jogador).
   O formato e as regras estão no começo do mensagens5.js. Só baixa quando a aba Zap Zap abre. Não salva nada e não roda por quadro.
   ===================================================================== */
(function () {
  'use strict';
  const FJ = window.FutebolJS = window.FutebolJS || {}, P = FJ._papos || (FJ._papos = { cru: {}, feito: {}, por(id, t) { this.cru[id] = (this.cru[id] ? this.cru[id] + '\n' : '') + t; delete this.feito[id]; } });

  P.por('_eu', `oi
E aí, sumi mas voltei! Como você está?|Hey, I vanished but I’m back! How are you?|¡Ey, desaparecí pero volví! ¿Cómo estás?|Ehi, sparisco ma poi torno! Come stai?|Hé, je disparais mais je reviens ! Comment tu vas ?
Oi! Lembrei de você agora há pouco.|Hi! I was just thinking of you.|¡Hola! Me acordé de ti hace un ratito.|Ciao! Ti ho pensato poco fa.|Salut ! J’ai pensé à toi tout à l’heure.
Tem alguém aí?|Anybody there?|¿Hay alguien ahí?|C’è qualcuno?|Il y a quelqu’un ?
Oi! Como foi o seu dia até agora?|Hi! How’s your day been so far?|¡Hola! ¿Cómo va tu día?|Ciao! Com’è andata finora la giornata?|Salut ! Ta journée se passe comment ?
oiA
Oi, minha pessoa favorita! Tudo certo?|Hi, my favorite person! All good?|¡Hola, mi persona favorita! ¿Todo bien?|Ciao, persona preferita! Tutto bene?|Salut, ma personne préférée ! Ça va ?
Só passei para dar um oi e melhorar o meu dia.|Just stopping by to say hi and improve my day.|Solo paso a saludar y a mejorar mi día.|Passo solo a salutare e a migliorarmi la giornata.|Je passe juste dire bonjour et améliorer ma journée.
Chega de sumiço! Me dá notícias suas.|Enough silence! Give me your news.|¡Basta de silencio! Dame noticias tuyas.|Basta silenzi! Dammi tue notizie.|Assez de silence ! Donne-moi de tes nouvelles.
oiP
Oi, amor! Como você está?|Hi, love! How are you?|¡Hola, amor! ¿Cómo estás?|Ciao, amore! Come stai?|Coucou, mon amour ! Comment tu vas ?
Parei tudo só para te mandar um oi.|I stopped everything just to say hi to you.|Paré todo solo para mandarte un hola.|Ho fermato tutto solo per mandarti un ciao.|J’ai tout arrêté juste pour te dire coucou.
Meu dia melhora quando o seu nome aparece aqui.|My day gets better when your name shows up here.|Mi día mejora cuando aparece tu nombre.|La mia giornata migliora quando compare il tuo nome.|Ma journée s’améliore quand ton nom s’affiche.
Oi, coisa linda! Me conta de você.|Hi, gorgeous! Tell me about you.|¡Hola, preciosura! Cuéntame de ti.|Ciao, meraviglia! Raccontami di te.|Coucou, ma merveille ! Parle-moi de toi.
fazendo
Está fazendo o quê de bom?|What are you up to?|¿En qué andas?|Che combini di bello?|Tu fais quoi de beau ?
Pode falar agora ou está na correria?|Can you talk now or are you rushing around?|¿Puedes hablar o andas a las corridas?|Puoi parlare o sei di corsa?|Tu peux parler ou c’est la course ?
Adivinha: eu estou à toa. E você?|Guess what: I’m doing nothing. You?|Adivina: no estoy haciendo nada. ¿Y tú?|Indovina: non sto facendo niente. E tu?|Devine : je ne fais rien. Et toi ?
fazendoP
O que você está fazendo sem mim?|What are you doing without me?|¿Qué estás haciendo sin mí?|Cosa fai senza di me?|Tu fais quoi sans moi ?
E aí, meu amor, fazendo o quê?|Hey, my love, what are you doing?|Ey, mi amor, ¿qué haces?|Ehi, amore mio, che fai?|Alors, mon amour, tu fais quoi ?
bola
Preciso falar de bola com alguém. Você serve.|I need to talk football with someone. You’ll do.|Necesito hablar de fútbol con alguien. Sirves tú.|Devo parlare di calcio con qualcuno. Vai bene tu.|J’ai besoin de parler foot avec quelqu’un. Toi, ça ira.
Me dá uma opinião sincera sobre o meu jogo.|Give me an honest opinion on my game.|Dame una opinión sincera sobre mi juego.|Dammi un parere sincero sul mio gioco.|Donne-moi un avis sincère sur mon jeu.
Se você fosse da comissão técnica, me diria o quê?|If you were on the coaching staff, what would you tell me?|Si fueras del cuerpo técnico, ¿qué me dirías?|Se fossi nello staff tecnico, cosa mi diresti?|Si tu étais dans le staff, tu me dirais quoi ?
conta
Preciso de uma história boa. Tem uma?|I need a good story. Got one?|Necesito una buena historia. ¿Tienes una?|Mi serve una bella storia. Ne hai una?|J’ai besoin d’une bonne histoire. Tu en as une ?
O que eu perdi por aí?|What did I miss over there?|¿Qué me perdí por ahí?|Che c’è di nuovo da voi?|J’ai raté quoi, chez vous ?
Me conta uma coisa que te fez sorrir esta semana.|Tell me something that made you smile this week.|Cuéntame algo que te hizo sonreír esta semana.|Dimmi una cosa che ti ha fatto sorridere questa settimana.|Raconte-moi un truc qui t’a fait sourire cette semaine.
conselho
Estou com a cabeça cheia. Me ajuda a pensar?|My head’s full. Help me think?|Tengo la cabeza llena. ¿Me ayudas a pensar?|Ho la testa piena. Mi aiuti a pensare?|J’ai la tête pleine. Tu m’aides à réfléchir ?
Me fala uma coisa boa para levar comigo hoje.|Tell me something good to carry with me today.|Dime algo bueno para llevarme hoy.|Dimmi qualcosa di buono da portare con me oggi.|Dis-moi quelque chose de bon à garder avec moi aujourd’hui.
O que você faz quando nada dá certo?|What do you do when nothing works out?|¿Qué haces cuando nada sale bien?|Cosa fai quando non va niente per il verso giusto?|Tu fais quoi quand rien ne marche ?
noite
Vou dormir. Amanhã eu te conto o resto!|Off to bed. I’ll tell you the rest tomorrow!|Me voy a dormir. ¡Mañana te cuento el resto!|Vado a dormire. Domani ti racconto il resto!|Je vais dormir. Je te raconte la suite demain !
Boa noite! Valeu pela conversa de hoje.|Good night! Thanks for the chat today.|¡Buenas noches! Gracias por la charla de hoy.|Buonanotte! Grazie della chiacchierata di oggi.|Bonne nuit ! Merci pour la conversation d’aujourd’hui.
noiteP
Boa noite, amor. Sonha comigo.|Good night, love. Dream of me.|Buenas noches, amor. Sueña conmigo.|Buonanotte, amore. Sognami.|Bonne nuit, mon amour. Rêve de moi.
A última mensagem do meu dia tinha que ser para você.|The last message of my day had to be for you.|El último mensaje de mi día tenía que ser para ti.|L’ultimo messaggio della mia giornata doveva essere per te.|Le dernier message de ma journée devait être pour toi.
saudade
Estou com saudade de você.|I miss you.|Te extraño.|Mi manchi.|Tu me manques.
O dia fica comprido longe de você.|Days feel long away from you.|El día se hace largo lejos de ti.|La giornata è lunga lontano da te.|Les journées sont longues loin de toi.
Que saudade de você. Hoje bateu forte.|I miss you so much. It hit hard today.|Cuánto te extraño. Hoy pegó fuerte.|Quanto mi manchi. Oggi si sente forte.|Tu me manques tellement. Aujourd’hui, c’est fort.
Falta muito para eu te ver? Estou com saudade.|Is it long until I see you? I miss you.|¿Falta mucho para verte? Te extraño.|Manca molto a quando ti vedo? Mi manchi.|C’est encore long avant de te voir ? Tu me manques.
amor
Gosto muito de você, sabia?|I like you so much, you know?|Me gustas mucho, ¿sabías?|Mi piaci tanto, lo sai?|Je tiens beaucoup à toi, tu sais ?
Gosto de você cada dia mais.|I like you more every day.|Me gustas más cada día.|Mi piaci ogni giorno di più.|Je t’aime bien, et chaque jour un peu plus.
Já te falei hoje que eu gosto muito de você?|Have I told you today how much I like you?|¿Ya te dije hoy cuánto me gustas?|Ti ho già detto oggi quanto mi piaci?|Je t’ai déjà dit aujourd’hui combien je tiens à toi ?
amorC
Eu te amo. Só isso. Pode voltar ao que estava fazendo.|I love you. That’s all. Carry on.|Te amo. Solo eso. Puedes seguir con lo tuyo.|Ti amo. Tutto qui. Torna pure a quello che facevi.|Je t’aime. C’est tout. Tu peux reprendre ce que tu faisais.
Te amo hoje mais do que ontem.|I love you more today than yesterday.|Hoy te amo más que ayer.|Oggi ti amo più di ieri.|Je t’aime aujourd’hui plus qu’hier.
Já te falei hoje que eu te amo? Te amo.|Have I told you today that I love you? I love you.|¿Ya te dije hoy que te amo? Te amo.|Ti ho già detto oggi che ti amo? Ti amo.|Je t’ai déjà dit aujourd’hui que je t’aime ? Je t’aime.
janta
O que a gente janta hoje?|What’s for dinner tonight?|¿Qué cenamos hoy?|Che si mangia stasera?|On mange quoi ce soir ?
Estou com fome. Tem ideia para a janta?|I’m hungry. Any ideas for dinner?|Tengo hambre. ¿Alguna idea para la cena?|Ho fame. Idee per la cena?|J’ai faim. Une idée pour le dîner ?
Passo no mercado? O que falta para a janta?|Should I stop at the store? What do we need for dinner?|¿Paso por el mercado? ¿Qué falta para la cena?|Passo dal mercato? Cosa manca per la cena?|Je passe au marché ? Il manque quoi pour le dîner ?
casa
Como está a nossa casa?|How’s our home?|¿Cómo está nuestra casa?|Come sta la nostra casa?|Comment va notre maison ?
Tudo em ordem aí em casa?|Everything okay at home?|¿Todo en orden en casa?|Tutto a posto a casa?|Tout va bien à la maison ?
casado
Casa comigo outra vez?|Marry me again?|¿Te casas conmigo otra vez?|Mi sposi un’altra volta?|Tu m’épouses encore une fois ?
Se o nosso casamento fosse de novo amanhã, você topava?|If our wedding were tomorrow all over again, would you do it?|Si nuestra boda fuera otra vez mañana, ¿aceptarías?|Se il nostro matrimonio fosse di nuovo domani, accetteresti?|Si on se remariait demain, tu dirais oui ?
Se eu pedisse a sua mão de novo, você aceitava?|If I proposed again, would you say yes?|Si te pidiera la mano otra vez, ¿aceptarías?|Se ti chiedessi di nuovo la mano, accetteresti?|Si je refaisais ma demande, tu dirais oui ?
bebe
Como está {1}?|How’s {1} doing?|¿Cómo está {1}?|Come sta {1}?|Comment va {1} ?
O que {1} aprontou hoje?|What did {1} get up to today?|¿Qué hizo {1} hoy?|Cosa ha combinato {1} oggi?|{1} a fait quoi aujourd’hui ?
Dá um cheiro em {1} por mim!|Give {1} a kiss from me!|¡Dale un beso a {1} de mi parte!|Dai un bacio a {1} da parte mia!|Fais un bisou à {1} de ma part !
espera
Já pensou em algum nome?|Have you thought of a name?|¿Pensaste en algún nombre?|Hai pensato a un nome?|Tu as pensé à un prénom ?
Ainda não acredito que a nossa família vai crescer.|I still can’t believe our family is growing.|Todavía no creo que nuestra familia va a crecer.|Ancora non ci credo che la famiglia si allarga.|Je n’arrive pas à croire que la famille va s’agrandir.
guarda
Como está {1}? Precisa de alguma coisa?|How’s {1}? Need anything?|¿Cómo está {1}? ¿Necesita algo?|Come sta {1}? Serve qualcosa?|Comment va {1} ? Besoin de quelque chose ?
Vamos combinar os dias com {1}?|Shall we sort out the days with {1}?|¿Arreglamos los días con {1}?|Ci mettiamo d’accordo sui giorni con {1}?|On s’organise pour les jours avec {1} ?
ri
Hahaha! Não aguento você!|Hahaha! You’re too much!|¡Jajaja! ¡Eres lo máximo!|Ahahah! Sei troppo forte!|Hahaha ! Tu me tues !
Ri alto aqui, todo mundo olhou!|I laughed out loud, everyone stared!|¡Me reí fuerte y todos me miraron!|Ho riso forte e mi hanno guardato tutti!|J’ai ri tout haut, tout le monde m’a regardé !
Essa eu vou contar para os outros!|I’m telling that one to everybody!|¡Esa se la cuento a todos!|Questa la racconto a tutti!|Celle-là, je la raconte à tout le monde !
bem
Gosto demais de conversar com você.|I love talking with you.|Me encanta hablar contigo.|Mi piace tanto parlare con te.|J’adore parler avec toi.
Isso que você falou foi muito bonito.|What you said was really beautiful.|Lo que dijiste fue muy lindo.|Quello che hai detto è molto bello.|C’est très beau, ce que tu as dit.
Que bom que você dividiu isso comigo.|I’m glad you shared that with me.|Qué bueno que compartiste eso conmigo.|Che bello che tu l’abbia condiviso con me.|Merci de partager ça avec moi.
Vou guardar isso. De verdade.|I’ll keep that with me. Really.|Me lo guardo. De verdad.|Me lo tengo stretto. Davvero.|Je garde ça en moi. Vraiment.`);

  P.por('_ger', `espera
Fiz uma lista de vinte nomes. Risquei dezenove. O que sobrou é segredo.|I listed twenty names. Crossed out nineteen. The one left is a secret.|Hice una lista de veinte nombres. Taché diecinueve. El que quedó es secreto.|Ho fatto una lista di venti nomi. Ne ho cancellati diciannove. Quello rimasto è un segreto.|J’ai listé vingt prénoms. J’en ai barré dix-neuf. Celui qui reste est secret.
Não sei se eu rio ou choro. Hoje fiz os dois na frente do berço.|I don’t know if I should laugh or cry. Today I did both by the crib.|No sé si reír o llorar. Hoy hice las dos cosas frente a la cuna.|Non so se ridere o piangere. Oggi ho fatto entrambe davanti alla culla.|Je ne sais pas si je ris ou je pleure. Aujourd’hui, les deux, devant le berceau.
Comprei uma meia do tamanho do meu dedo. Fiquei meia hora olhando para ela.|I bought a sock the size of my finger. I stared at it for half an hour.|Compré una media del tamaño de mi dedo. La miré media hora.|Ho comprato un calzino grande come il mio dito. L’ho guardato per mezz’ora.|J’ai acheté une chaussette grande comme mon doigt. Je l’ai regardée une demi-heure.
Vai ter o seu sorriso ou a minha teimosia. Tomara que não os dois juntos.|It’ll be your smile or my stubbornness. Let’s hope not both at once.|Va a ser tu sonrisa o mi terquedad. Ojalá no las dos juntas.|Avrà il tuo sorriso o la mia testardaggine. Speriamo non insieme.|Ce sera ton sourire ou mon entêtement. Espérons, pas les deux.
guarda
{1} está bem. Comeu, dormiu e perguntou por você do jeito que dá.|{1} is fine. Ate, slept, and looked around for you.|{1} está bien. Comió, durmió y te buscó con la mirada.|{1} sta bene. Ha mangiato, ha dormito e ti ha cercato con gli occhi.|{1} va bien. Bien mangé, bien dormi, et te cherche des yeux.
Combinado. Entre nós acabou, mas nisso somos do mesmo time.|Deal. We’re over, but on this we’re the same team.|De acuerdo. Lo nuestro terminó, pero en esto somos del mismo equipo.|D’accordo. Tra noi è finita, ma su questo siamo una squadra.|D’accord. Nous deux, c’est fini, mais là-dessus on fait équipe.
Leva o casaquinho amarelo quando vier. {1} só dorme com ele.|Bring the little yellow coat when you come. {1} only sleeps with it.|Trae el abriguito amarillo cuando vengas. {1} solo duerme con él.|Porta il cappottino giallo quando vieni. {1} dorme solo con quello.|Apporte le petit manteau jaune en venant. {1} ne dort qu’avec.
Obrigação é uma coisa, carinho é outra. Eu vejo o seu carinho por {1}. Isso eu reconheço.|Duty is one thing, love is another. I see your love for {1}. I’ll give you that.|Una cosa es la obligación y otra el cariño. Veo tu cariño por {1}. Eso lo reconozco.|Un conto è il dovere, un altro l’affetto. Vedo il tuo affetto per {1}. Questo lo riconosco.|Le devoir est une chose, la tendresse une autre. Je vois la tienne pour {1}. Ça, je le reconnais.`);

  P.por('lucia', `saudade
Eu também. Fiz dois cafés sem querer e fiquei olhando para o outro.|Me too. I made two coffees by mistake and stared at the other one.|Yo también. Hice dos cafés sin querer y me quedé mirando el otro.|Anche tu. Ho fatto due caffè per sbaglio e ho guardato l’altro.|Toi aussi. J’ai fait deux cafés sans le vouloir et j’ai regardé l’autre.
Então vem. Eu guardo o último pedaço de bolo e finjo que esqueci.|Then come. I’ll save the last slice of cake and pretend I forgot.|Entonces ven. Guardo la última porción y finjo que me olvidé.|Allora vieni. Ti tengo l’ultima fetta e faccio finta di niente.|Alors viens. Je garde la dernière part et je fais semblant d’oublier.
amor
Para, que eu fico vermelha no meio do balcão... Eu também. Muito.|Stop, I’m blushing behind the counter... Me too. So much.|Para, que me pongo roja en el mostrador... Yo también. Mucho.|Smettila, divento rossa al bancone... Anch’io. Tanto.|Arrête, je rougis derrière le comptoir... Moi aussi. Très fort.
Desenhei um coração na espuma e não servi para ninguém. Era seu.|I drew a heart in the foam and didn’t serve it to anyone. It was yours.|Dibujé un corazón en la espuma y no se lo serví a nadie. Era tuyo.|Ho disegnato un cuore nella schiuma e non l’ho servito a nessuno. Era tuo.|J’ai dessiné un cœur dans la mousse et je ne l’ai servi à personne. Il était pour toi.
janta
Sopa de abóbora e bolo. Se inverter a ordem, eu não conto para a vovó.|Pumpkin soup and cake. Swap the order and I won’t tell Grandma.|Sopa de calabaza y torta. Si cambias el orden, no le cuento a la abuela.|Zuppa di zucca e torta. Se inverti l’ordine, non lo dico alla nonna.|Soupe de potiron et gâteau. Si tu inverses l’ordre, je ne dis rien à mamie.
Café da manhã na janta! Panqueca, fruta e nós dois de meia.|Breakfast for dinner! Pancakes, fruit and us in our socks.|¡Desayuno de cena! Panqueques, fruta y nosotros en medias.|Colazione per cena! Pancake, frutta e noi in calzini.|Petit-déj au dîner ! Crêpes, fruits, et nous en chaussettes.
casa
O Grão tomou o seu lado da cama. Vai ter que negociar com ele.|Grão took your side of the bed. You’ll have to negotiate.|Grão ocupó tu lado de la cama. Vas a tener que negociar.|Grão si è preso il tuo lato del letto. Dovrai trattare.|Grão a pris ton côté du lit. Il va falloir négocier.
casado
Eu aceitava antes de você terminar a frase. E pedia mais bolo na festa.|I’d say yes before you finished. And ask for more cake at the party.|Te diría que sí antes de que termines. Y pediría más torta en la fiesta.|Ti direi sì prima della fine. E chiederei più torta alla festa.|Oui, avant même la fin de ta phrase. Avec plus de gâteau à la fête.
bebe
{1} sorriu para o Grão e ele fingiu que não ligou. Ligou sim.|{1} smiled at Grão and he pretended not to care. He did.|{1} le sonrió a Grão y él fingió que no le importaba. Sí le importó.|{1} ha sorriso a Grão e lui ha fatto l’indifferente. Non lo era.|{1} a souri à Grão, qui a fait l’indifférent. Il ne l’était pas.
Cochilamos os três: {1}, eu e um livro aberto na página dois.|All three of us napped: {1}, me and a book open on page two.|Dormimos la siesta los tres: {1}, yo y un libro en la página dos.|Pisolino in tre: {1}, io e un libro aperto a pagina due.|Sieste à trois : {1}, moi et un livre ouvert à la page deux.`);

  P.por('joao', `saudade
Narrador em silêncio: é assim que eu fico sem você.|A silent commentator: that’s me without you.|Un narrador callado: así quedo sin ti.|Un telecronista muto: ecco come sto senza di te.|Un commentateur muet : voilà ce que je suis sans toi.
Prorrogação da saudade! O juiz não apita! Vem logo, {0}!|Extra time of missing you! No whistle in sight! Come quick, {0}!|¡Tiempo extra de extrañarte! ¡El árbitro no pita! ¡Ven pronto, {0}!|Supplementari di nostalgia! L’arbitro non fischia! Vieni presto, {0}!|Prolongations du manque ! L’arbitre ne siffle pas ! Viens vite, {0} !
amor
GOOOL! De quem? Do meu coração! Contra, porque eu não defendi nada.|GOOOAL! Whose? My heart’s! An own goal, I had no defense.|¡GOOOL! ¿De quién? ¡De mi corazón! En contra, porque no defendí nada.|GOOOL! Di chi? Del mio cuore! Autogol, non ho difeso niente.|BUUUT ! De qui ? De mon cœur ! Contre son camp, je n’ai rien défendu.
Falo o dia inteiro e com você eu travo. Eu também, {0}. Muito.|I talk all day and with you I freeze. Me too, {0}. So much.|Hablo todo el día y contigo me trabo. Yo también, {0}. Mucho.|Parlo tutto il giorno e con te mi blocco. Anch’io, {0}. Tanto.|Je parle toute la journée et avec toi je bloque. Moi aussi, {0}. Très fort.
janta
Macarrão entra em campo, molho pela ponta, e o queijo decide nos acréscimos!|Pasta takes the pitch, sauce down the wing, and cheese wins it in stoppage time!|¡Entran los fideos, la salsa por la punta y el queso define en el descuento!|Entra la pasta, il sugo sulla fascia, e il formaggio decide nel recupero!|Les pâtes entrent, la sauce sur l’aile, et le fromage marque dans le temps additionnel !
Eu cozinho e você narra. Hoje a gente inverte.|I’ll cook and you commentate. We swap tonight.|Yo cocino y tú narras. Hoy cambiamos.|Io cucino e tu fai la telecronaca. Stasera ci scambiamo.|Je cuisine et tu commentes. Ce soir, on échange.
casa
Casa arrumada, vizinho batendo na parede. Tudo normal, eu estava narrando a faxina.|House is tidy, neighbor’s banging on the wall. All normal, I was calling the cleaning.|Casa ordenada, vecino golpeando la pared. Normal, estaba narrando la limpieza.|Casa in ordine, il vicino batte sul muro. Normale, facevo la telecronaca delle pulizie.|Maison rangée, le voisin tape au mur. Normal, je commentais le ménage.
casado
Aceito! E dessa vez eu deixo o padre falar um pouco.|I do! And this time I’ll let the priest get a word in.|¡Acepto! Y esta vez dejo hablar un poco al cura.|Lo voglio! E stavolta lascio parlare un po’ il prete.|Oui ! Et cette fois je laisse parler un peu le prêtre.
bebe
{1} chorou em dó maior por dez minutos. Vai narrar também, eu sinto.|{1} cried in C major for ten minutes. A future commentator, I can tell.|{1} lloró en do mayor diez minutos. También va a narrar, lo siento.|{1} ha pianto in do maggiore per dieci minuti. Farà telecronache, lo sento.|{1} a pleuré en do majeur dix minutes. La relève au micro, je le sens.
Troquei a fralda narrando. Lance difícil, mas a defesa segurou.|I changed the diaper with commentary. Tough play, but the defense held.|Cambié el pañal narrando. Jugada difícil, pero la defensa aguantó.|Ho cambiato il pannolino in telecronaca. Azione difficile, ma la difesa ha retto.|J’ai changé la couche en commentant. Action difficile, mais la défense a tenu.`);

  P.por('rosa', `saudade
Não fala assim que eu largo tudo e vou! ...Já olhei para o sapato duas vezes.|Don’t say that or I’ll drop everything and come! ...I’ve looked at my shoes twice.|¡No digas eso que dejo todo y voy! ...Ya miré los zapatos dos veces.|Non dire così che mollo tutto e vengo! ...Ho già guardato le scarpe due volte.|Dis pas ça, je lâche tout et j’arrive ! ...J’ai déjà regardé mes chaussures deux fois.
Contei de você para três clientes hoje. Um deles também ficou com saudade.|I told three customers about you today. One of them misses you too now.|Hoy les hablé de ti a tres personas. Una también te extraña ahora.|Oggi ho parlato di te a tre persone. Adesso manchi anche a una di loro.|J’ai parlé de toi à trois personnes aujourd’hui. Tu manques aussi à l’une d’elles.
amor
Ai, {0}! Nem na novela falam assim! Eu também, muito, muito, muito!|Oh, {0}! Not even soap operas talk like that! Me too, so, so, so much!|¡Ay, {0}! ¡Ni en la novela hablan así! ¡Yo también, mucho, mucho!|Oh, {0}! Neanche nelle telenovele! Anch’io, tanto, tanto, tanto!|Oh, {0} ! Même dans les feuilletons on ne parle pas comme ça ! Moi aussi, très, très fort !
Meu coração está a cento e dez. Eu medi. O remédio é você.|My heart’s at one hundred and ten. I checked. You’re the cure.|Mi corazón va a ciento diez. Lo medí. El remedio eres tú.|Ho il cuore a centodieci. L’ho misurato. La cura sei tu.|Mon cœur est à cent dix. J’ai mesuré. Le remède, c’est toi.
janta
Arroz, feijão, bife e verdura. A verdura não é opcional, eu vi você separando.|Rice, beans, steak and greens. Greens aren’t optional, I saw you set them aside.|Arroz, frijoles, bife y verdura. La verdura es obligatoria, te vi apartándola.|Riso, fagioli, carne e verdura. La verdura è obbligatoria, vedo che la scarti.|Riz, haricots, steak et légumes. Les légumes sont obligatoires, je vois bien que tu les tries.
Caldo da minha mãe! Ela ditou a receita em sete áudios. Faltou o sal.|My mom’s soup! She dictated it in seven voice notes. She forgot the salt.|¡El caldo de mi mamá! Me dictó la receta en siete audios. Faltó la sal.|Il brodo di mamma! Mi ha dettato la ricetta in sette vocali. Mancava il sale.|Le bouillon de maman ! Elle m’a dicté la recette en sept vocaux. Il manquait le sel.
casa
Limpinha! E já sei o nome de todos os vizinhos, dos filhos e dos cachorros.|Spotless! And I know the names of all the neighbors, their kids and their dogs.|¡Limpita! Y ya sé el nombre de los vecinos, los hijos y los perros.|Pulitissima! E so già i nomi dei vicini, dei figli e dei cani.|Toute propre ! Et je connais déjà les noms des voisins, des enfants et des chiens.
casado
Aceito, aceito, aceito! Pronto, chorei de novo e nem tem bolo!|I do, I do, I do! There, I’m crying again and there isn’t even cake!|¡Acepto, acepto, acepto! ¡Ya lloré otra vez y ni hay torta!|Sì, sì, sì! Ecco, piango di nuovo e non c’è neanche la torta!|Oui, oui, oui ! Voilà, je pleure encore et il n’y a même pas de gâteau !
bebe
{1} mamou, arrotou e me olhou como quem entende tudo. Eu chorei, claro.|{1} drank, burped and looked at me like an old soul. I cried, of course.|{1} tomó la leche, eructó y me miró como si entendiera todo. Lloré, claro.|{1} ha mangiato, ha fatto il ruttino e mi ha guardata come se capisse tutto. Ho pianto, ovvio.|{1} a bu, a fait son rot et m’a regardée d’un air de tout comprendre. J’ai pleuré, évidemment.
Medi, pesei, conferi os dedinhos. Todos aí. Conferi de novo só por gosto.|Measured, weighed, counted the little toes. All there. Counted again for fun.|Medí, pesé, conté los deditos. Están todos. Conté otra vez por gusto.|Misura, peso, ditini contati. Ci sono tutti. Li ho ricontati per gusto.|Mesuré, pesé, compté les petits doigts. Tous là. J’ai recompté pour le plaisir.`);

  P.por('carla', `saudade
Também. Fiquei com o seu casaco. Não vou devolver.|Same. I’ve got your coat. You’re not getting it back.|Yo también. Me quedé con tu abrigo. No te lo devuelvo.|Anche tu a me. Ho il tuo cappotto. Non te lo ridò.|Toi aussi. J’ai gardé ton manteau. Je ne le rends pas.
Então anda logo. Eu não sei falar bonito, mas sei esperar com pizza.|Then hurry up. I’m no good with words, but I can wait with pizza.|Entonces apúrate. No sé hablar lindo, pero sé esperar con pizza.|Allora sbrigati. Non so dire cose belle, ma so aspettare con la pizza.|Alors dépêche-toi. Je ne sais pas faire de belles phrases, mais je sais attendre avec une pizza.
amor
Eu também. Pronto, falei. Não me faz repetir na frente dos outros.|Me too. There, I said it. Don’t make me repeat it in public.|Yo también. Listo, lo dije. No me hagas repetirlo delante de otros.|Anch’io. Ecco, l’ho detto. Non farmelo ripetere davanti agli altri.|Moi aussi. Voilà, c’est dit. Ne me fais pas répéter devant les autres.
Fazia anos que eu não acordava com vontade de acordar. É isso que eu sinto.|For years I didn’t wake up wanting to wake up. That’s what I feel.|Hacía años que no me despertaba con ganas. Eso es lo que siento.|Erano anni che non mi svegliavo con la voglia di svegliarmi. Ecco cosa sento.|Ça faisait des années que je ne me réveillais pas avec l’envie. Voilà ce que je ressens.
janta
Tudo, menos pizza. Se você pedir pizza, eu durmo na sala.|Anything but pizza. Ask for pizza and I’m sleeping on the couch.|Todo menos pizza. Si pides pizza, duermo en el sofá.|Tutto tranne la pizza. Se chiedi la pizza, dormo sul divano.|Tout sauf une pizza. Si tu demandes une pizza, je dors sur le canapé.
Você cozinha. Eu sento, critico e como tudo.|You cook. I’ll sit, criticize and eat it all.|Tú cocinas. Yo me siento, critico y me como todo.|Cucini tu. Io mi siedo, critico e mangio tutto.|C’est toi qui cuisines. Je m’assois, je critique et je mange tout.
casa
Silenciosa demais. Antes eu gostava disso. A culpa é sua.|Too quiet. I used to like that. It’s your fault.|Demasiado callada. Antes me gustaba. Es culpa tuya.|Troppo silenziosa. Prima mi piaceva. È colpa tua.|Trop calme. Avant, j’aimais ça. C’est ta faute.
casado
Aceitava. Meu pai ia fingir que não gostou e ia chorar no banheiro.|I would. My dad would’ve pretended to disapprove and cried in the bathroom.|Aceptaría. Mi papá habría fingido que no le gustaba y habría llorado en el baño.|Accetterei. Mio padre avrebbe fatto il duro e poi pianto in bagno.|Oui. Mon père aurait fait semblant de râler et pleuré dans la salle de bains.
bebe
{1} dormiu no meu ombro. Estou com o braço dormente e não vou me mexer.|{1} fell asleep on my shoulder. My arm’s numb and I’m not moving.|{1} se durmió en mi hombro. Tengo el brazo dormido y no pienso moverme.|{1} dorme sulla mia spalla. Ho il braccio addormentato e non mi muovo.|{1} dort sur mon épaule. J’ai le bras engourdi et je ne bouge pas.
Cantei a música que o meu pai cantava abrindo massa. {1} parou de chorar na hora.|I sang the song my dad sang while rolling dough. {1} stopped crying right away.|Canté lo que mi papá cantaba amasando. {1} dejó de llorar al instante.|Ho cantato quello che cantava mio padre impastando. {1} ha smesso subito di piangere.|J’ai chanté ce que mon père chantait en pétrissant. {1} a cessé de pleurer aussitôt.`);

  P.por('cadu', `saudade
Eu também. Anotei a hora em que você saiu. Não foi de propósito.|Me too. I wrote down what time you left. It wasn’t on purpose.|Yo también. Anoté la hora en que te fuiste. No fue a propósito.|Anche tu a me. Ho segnato l’ora della tua partenza. Non l’ho fatto apposta.|Toi aussi. J’ai noté l’heure de ton départ. Je n’ai pas fait exprès.
Levei a vara de pescar e a cadeira extra. A extra ficou vazia e reclamou.|I took the rod and the spare chair. The spare stayed empty and complained.|Llevé la caña y la silla de más. La silla quedó vacía y se quejó.|Ho portato la canna e la sedia in più. È rimasta vuota e si è lamentata.|J’ai pris la canne et la chaise en plus. Elle est restée vide et s’est plainte.
amor
Li e deixei o celular cair no gelo dos peixes. Eu também. Muito.|I read it and dropped my phone in the fish ice. Me too. A lot.|Lo leí y se me cayó el celular en el hielo del pescado. Yo también. Mucho.|L’ho letto e il telefono mi è caduto nel ghiaccio del pesce. Anch’io. Tanto.|Je l’ai lu et mon téléphone est tombé dans la glace à poissons. Moi aussi. Beaucoup.
Você está em quatro listas minhas, sempre no primeiro lugar.|You’re on four of my lists, always at number one.|Estás en cuatro de mis listas, siempre en primer lugar.|Sei in quattro delle mie liste, sempre al primo posto.|Tu es sur quatre de mes listes, toujours en première place.
janta
Peixe assado. Eu pesquei, então é pequeno. Tem bastante batata.|Baked fish. I caught it, so it’s small. There are plenty of potatoes.|Pescado al horno. Lo pesqué yo, así que es chico. Hay muchas papas.|Pesce al forno. L’ho pescato io, quindi è piccolo. Ci sono tante patate.|Poisson au four. C’est moi qui l’ai pêché, donc il est petit. Il y a beaucoup de patates.
Segunda é sopa, terça é arroz... Hoje o quadro diz "surpresa". Eu também não sei.|Monday soup, Tuesday rice... Today the board says “surprise.” I don’t know either.|Lunes sopa, martes arroz... Hoy el pizarrón dice "sorpresa". Yo tampoco sé.|Lunedì zuppa, martedì riso... Oggi la lavagna dice “sorpresa”. Non lo so neanch’io.|Lundi soupe, mardi riz... Aujourd’hui le tableau dit « surprise ». Je ne sais pas non plus.
casa
Organizei os temperos por ordem alfabética e a sua gaveta por coragem.|I sorted the spices alphabetically and your drawer by bravery.|Ordené las especias por alfabeto y tu cajón con valentía.|Ho ordinato le spezie per alfabeto e il tuo cassetto con coraggio.|J’ai rangé les épices par ordre alphabétique et ton tiroir avec courage.
casado
Sim. Eu treinei essa resposta no espelho da primeira vez. Agora sai sozinha.|Yes. I practiced that answer in the mirror the first time. Now it comes by itself.|Sí. La primera vez practiqué la respuesta en el espejo. Ahora sale sola.|Sì. La prima volta mi ero allenato allo specchio. Adesso viene da sé.|Oui. La première fois, j’avais répété devant le miroir. Maintenant ça vient tout seul.
bebe
Abri um caderno só para {1}. Página um: "hoje segurou o meu dedo".|I started a notebook just for {1}. Page one: “held my finger today.”|Abrí un cuaderno solo para {1}. Página uno: "hoy me agarró el dedo".|Ho aperto un quaderno solo per {1}. Pagina uno: “oggi mi ha stretto il dito”.|J’ai ouvert un carnet rien que pour {1}. Page un : « a serré mon doigt ».
Contei o plano do negócio para {1}. Bocejou no orçamento. Entendo.|I explained the business plan to {1}. Got a yawn at the budget. I understand.|Le conté el plan de negocios a {1}. Bostezó en el presupuesto. Lo entiendo.|Ho spiegato il progetto a {1}. Uno sbadiglio al bilancio. Capisco.|J’ai expliqué mon projet à {1}. Un bâillement au budget. Je comprends.`);

  P.por('julia', `saudade
Eu também, mas falei primeiro na minha cabeça. Então eu ganhei.|Me too, but I said it first in my head. So I win.|Yo también, pero lo dije primero en mi cabeza. Así que gané.|Anche tu a me, ma l’ho detto prima io nella testa. Quindi ho vinto.|Toi aussi, mais je l’ai dit la première dans ma tête. Donc j’ai gagné.
Vem correr comigo. A saudade não alcança a gente, eu testei.|Come run with me. Missing you can’t keep up, I tested it.|Ven a correr conmigo. La nostalgia no nos alcanza, lo probé.|Vieni a correre con me. La nostalgia non ci raggiunge, ho provato.|Viens courir avec moi. Le manque ne suit pas, j’ai testé.
amor
Golpe baixo. Eu estava concentrada. Eu também, besta. Muito.|Low blow. I was focused. Me too, silly. So much.|Golpe bajo. Estaba concentrada. Yo también, tonti. Mucho.|Colpo basso. Ero concentrata. Anch’io, testa dura. Tanto.|Coup bas. J’étais concentrée. Moi aussi, tête de mule. Très fort.
Odeio perder, mas para você eu perdi faz tempo. E nem reclamei.|I hate losing, but I lost to you long ago. And I didn’t even complain.|Odio perder, pero contigo perdí hace rato. Y ni me quejé.|Odio perdere, ma con te ho perso da un pezzo. E non mi sono lamentata.|Je déteste perdre, mais avec toi j’ai perdu depuis longtemps. Sans râler.
janta
Frango, batata-doce e a cara feia que você faz para a batata-doce.|Chicken, sweet potato and the face you make at sweet potato.|Pollo, batata y la cara que pones con la batata.|Pollo, patate dolci e la faccia che fai per le patate dolci.|Poulet, patate douce et la tête que tu fais devant la patate douce.
Quem chegar por último cozinha. Eu já estou na escada.|Last one home cooks. I’m already on the stairs.|El último en llegar cocina. Yo ya estoy en la escalera.|Chi arriva per ultimo cucina. Io sono già sulle scale.|Qui arrive en dernier cuisine. Je suis déjà dans l’escalier.
casa
Virou academia. Tirei a mesa. A gente come no colchonete, tá?|It’s a gym now. I moved the table. We eat on the mat, okay?|Es un gimnasio. Saqué la mesa. Comemos en la colchoneta, ¿sí?|È una palestra. Ho tolto il tavolo. Mangiamo sul tappetino, ok?|C’est une salle de sport. J’ai poussé la table. On mange sur le tapis, d’accord ?
casado
Aceitava. Mas dessa vez eu entro de tênis e chego no altar antes de você.|I would. But this time I’m wearing sneakers and beating you to the altar.|Aceptaría. Pero esta vez entro en zapatillas y llego al altar antes que tú.|Accetterei. Ma stavolta vengo in scarpe da corsa e arrivo all’altare prima di te.|Oui. Mais cette fois j’y vais en baskets et j’arrive à l’autel avant toi.
bebe
{1} chutou o travesseiro com a esquerda. Com a ESQUERDA, {0}. Eu gritei.|{1} kicked the pillow with the left foot. The LEFT, {0}. I screamed.|{1} pateó la almohada con la izquierda. Con la IZQUIERDA, {0}. Grité.|{1} ha calciato il cuscino di sinistro. Di SINISTRO, {0}. Ho urlato.|{1} a tapé dans l’oreiller du gauche. Du GAUCHE, {0}. J’ai crié.
Fiz agachamento com {1} no colo. Ganhei uma risada por repetição.|I did squats holding {1}. Got one giggle per rep.|Hice sentadillas con {1} en brazos. Una risa por repetición.|Ho fatto gli squat con {1} in braccio. Una risata a ripetizione.|J’ai fait des squats avec {1} dans les bras. Un rire par répétition.`);

  P.por('violeta', `saudade
Estou de luto por você não estar aqui. Olha, combinou com a roupa.|I’m in mourning because you’re not here. Look, it matches my outfit.|Estoy de luto porque no estás. Mira, combina con la ropa.|Sono in lutto perché non ci sei. Guarda, si abbina al vestito.|Je suis en deuil de ton absence. Tiens, c’est assorti à ma tenue.
Vem me assombrar! Pode ser de dia, eu abro uma exceção.|Come haunt me! Daytime’s fine, I’ll make an exception.|¡Ven a embrujarme! Puede ser de día, hago una excepción.|Vieni a infestarmi! Va bene anche di giorno, faccio un’eccezione.|Viens me hanter ! Même de jour, je fais une exception.
amor
Até que a morte nos separe? Que nada, eu volto para puxar o seu pé.|Till death do us part? Please, I’ll come back and pull your foot.|¿Hasta que la muerte nos separe? Nah, vuelvo a tirarte del pie.|Finché morte non ci separi? Macché, torno a tirarti i piedi.|Jusqu’à ce que la mort nous sépare ? Tu parles, je reviens te tirer les pieds.
Meu coração é preto por fora e recheado de você. Eca, que fofo. Eu também.|My heart’s black outside and filled with you. Ew, so cute. Me too.|Mi corazón es negro por fuera y relleno de ti. Puaj, qué tierno. Yo también.|Il mio cuore è nero fuori e ripieno di te. Bleah, che dolce. Anch’io.|Mon cœur est noir dehors et fourré de toi. Beurk, trop mignon. Moi aussi.
janta
Risoto negro! Era para ser branco. Eu me distraí.|Black risotto! It was meant to be white. I got distracted.|¡Risotto negro! Tenía que ser blanco. Me distraje.|Risotto nero! Doveva essere bianco. Mi sono distratta.|Risotto noir ! Il devait être blanc. J’ai eu un moment d’absence.
À luz de velas. Não é romance, a lâmpada queimou. Tá, é romance.|By candlelight. Not romance, the bulb blew. Fine, it’s romance.|A la luz de las velas. No es romance, se quemó el foco. Bueno, es romance.|A lume di candela. Non è romanticismo, si è fulminata la lampadina. Ok, lo è.|Aux chandelles. Pas du romantisme, l’ampoule a grillé. Bon, si, c’en est.
casa
Pintei a parede do corredor. Tem um morcego de pantufa te esperando.|I painted the hallway wall. There’s a bat in slippers waiting for you.|Pinté la pared del pasillo. Te espera un murciélago en pantuflas.|Ho dipinto il corridoio. C’è un pipistrello in pantofole che ti aspetta.|J’ai peint le mur du couloir. Une chauve-souris en chaussons t’attend.
casado
Caso de novo e de preto de novo! O padre já me conhece.|I’d marry you again, in black again! The priest knows me by now.|¡Me caso otra vez y otra vez de negro! El cura ya me conoce.|Ti risposo, e di nuovo in nero! Il prete ormai mi conosce.|Je t’épouse encore, et encore en noir ! Le prêtre me connaît déjà.
bebe
{1} riu do morcego de pelúcia! Tem o meu sangue! E o meu humor!|{1} laughed at the plush bat! That’s my blood! And my sense of humor!|¡{1} se rió con el murciélago de peluche! ¡Tiene mi sangre! ¡Y mi humor!|{1} ha riso col pipistrello di peluche! Ha il mio sangue! E il mio umorismo!|{1} a ri devant la chauve-souris en peluche ! C’est mon sang ! Et mon humour !
Cantei uma canção de ninar no baixo. {1} dormiu, o vizinho não.|I played a lullaby on the bass. {1} slept, the neighbor didn’t.|Toqué una nana en el bajo. {1} se durmió, el vecino no.|Ho suonato una ninna nanna al basso. {1} dorme, il vicino no.|J’ai joué une berceuse à la basse. {1} dort, le voisin non.`);

  P.por('indigo', `saudade
Percebi que passei a mesma camisa três vezes. Venha logo, por favor.|I noticed I have ironed the same shirt three times. Please come soon.|Noté que planché la misma camisa tres veces. Ven pronto, por favor.|Ho notato di aver stirato la stessa camicia tre volte. Vieni presto, per favore.|J’ai repassé la même chemise trois fois. Viens vite, s’il te plaît.
A palavra é curta para o tamanho da coisa. Eu também.|The words are too small for the size of the thing. Me too.|La palabra es corta para el tamaño de la cosa. Yo también.|Le parole sono piccole per una cosa così grande. Anche tu a me.|Le mot est trop petit pour la chose. Toi aussi.
amor
Eu desmancho tudo o que faço. Isto eu não desmancharia nunca. Eu também.|I undo everything I make. This I would never undo. Me too.|Deshago todo lo que hago. Esto no lo desharía nunca. Yo también.|Disfo tutto quello che faccio. Questo non lo disferei mai. Anch’io.|Je défais tout ce que je fais. Ceci, jamais je ne le déferais. Moi aussi.
Bordei as suas iniciais por dentro do meu casaco. Não era para você saber.|I embroidered your initials inside my coat. You were not supposed to know.|Bordé tus iniciales dentro de mi abrigo. No tenías que saberlo.|Ho ricamato le tue iniziali dentro il mio cappotto. Non dovevi saperlo.|J’ai brodé tes initiales dans mon manteau. C’était un secret.
janta
Massa com azeite e pouca coisa mais. Elegância também se come.|Pasta with olive oil and little else. Elegance can be eaten too.|Pasta con aceite de oliva y poco más. La elegancia también se come.|Pasta con l’olio e poco altro. Anche l’eleganza si mangia.|Des pâtes à l’huile d’olive et presque rien d’autre. L’élégance, ça se mange aussi.
Queimei o arroz com muito cuidado. Vamos sair.|I burned the rice with great care. Let’s go out.|Quemé el arroz con mucho cuidado. Salgamos.|Ho bruciato il riso con grande cura. Usciamo.|J’ai brûlé le riz avec beaucoup de soin. Sortons.
casa
Impecável, exceto pela sua meia no abajur. Deixei. Começo a gostar dela ali.|Impeccable, except for your sock on the lamp. I left it. It’s growing on me.|Impecable, salvo tu media en la lámpara. La dejé. Empieza a gustarme ahí.|Impeccabile, tranne il tuo calzino sulla lampada. L’ho lasciato. Comincia a piacermi.|Impeccable, sauf ta chaussette sur la lampe. Je l’ai laissée. Je commence à l’aimer là.
casado
Aceitaria com a mesma roupa. Foi a única peça que eu terminei no prazo.|I would, in the same suit. It’s the only piece I ever finished on time.|Aceptaría con el mismo traje. Fue la única pieza que terminé a tiempo.|Accetterei con lo stesso abito. L’unico capo che ho finito in tempo.|Oui, dans le même costume. La seule pièce que j’aie finie à temps.
bebe
Costurei um casaquinho para {1}. Botões de madrepérola. Babou em todos.|I sewed {1} a little coat. Mother-of-pearl buttons. All of them drooled on.|Le cosí un abriguito a {1}. Botones de nácar. Los babeó todos.|Ho cucito un cappottino per {1}. Bottoni di madreperla. Tutti sbavati.|J’ai cousu un petit manteau pour {1}. Boutons de nacre. Tous pleins de bave.
Li um clássico em voz baixa. {1} dormiu no segundo parágrafo, com muita classe.|I read a classic in a low voice. {1} fell asleep in paragraph two, with great style.|Leí un clásico en voz baja. {1} se durmió en el segundo párrafo, con mucha clase.|Ho letto un classico a voce bassa. {1} dormiva al secondo paragrafo, con gran classe.|J’ai lu un classique à voix basse. {1} dormait au deuxième paragraphe, avec classe.`);

  P.por('breno', `saudade
Também. Fechei as telas mais cedo e fiquei sem ter para quem contar.|Same. I closed my screens early and had no one to tell.|Yo también. Cerré las pantallas antes y no tenía a quién contarle.|Anche tu a me. Ho chiuso gli schermi prima e non avevo a chi dirlo.|Toi aussi. J’ai fermé mes écrans plus tôt et je n’avais personne à qui le dire.
De picape dá dez minutos até você. Oito, se o sinal ajudar. Já fiz a conta.|It’s ten minutes to you by pickup. Eight, if the lights help. I did the math.|En camioneta son diez minutos hasta ti. Ocho, si ayudan los semáforos. Ya hice la cuenta.|Col pick-up sono dieci minuti fino a te. Otto, se aiutano i semafori. Ho già fatto il conto.|En pick-up, tu es à dix minutes. Huit, si les feux aident. J’ai déjà fait le calcul.
amor
Eu não vou fazer piada de investimento com isso. Eu também. De verdade.|I won’t make an investment joke about this. Me too. For real.|No voy a hacer un chiste de inversiones con esto. Yo también. De verdad.|Su questo non farò battute sugli investimenti. Anch’io. Davvero.|Là-dessus, pas de blague d’investisseur. Moi aussi. Pour de vrai.
Demorei para acreditar que podia ser simples assim. Com você é.|It took me a while to believe it could be this simple. With you, it is.|Tardé en creer que podía ser así de simple. Contigo lo es.|Ci ho messo a credere che potesse essere così semplice. Con te lo è.|J’ai mis du temps à croire que ça pouvait être si simple. Avec toi, ça l’est.
janta
Churrasco! Qualquer dia é dia de churrasco, eu pesquisei.|Barbecue! Any day is barbecue day, I looked it up.|¡Asado! Cualquier día es día de asado, lo investigué.|Grigliata! Ogni giorno è buono per la griglia, mi sono informato.|Barbecue ! Tous les jours sont bons pour ça, je me suis renseigné.
Frango com arroz. Mas agora eu ponho tempero. Evoluí por você.|Chicken and rice. But I use seasoning now. I’ve grown for you.|Pollo con arroz. Pero ahora le pongo condimento. Evolucioné por ti.|Pollo e riso. Ma adesso ci metto le spezie. Sono cresciuto per te.|Poulet et riz. Mais maintenant j’assaisonne. J’ai évolué pour toi.
casa
Ótima. O violão ficou na sala e o saco de pancada, na varanda. Bom sinal.|Great. The guitar’s in the living room, the punching bag’s on the balcony. Good sign.|Muy bien. La guitarra quedó en la sala y la bolsa de boxeo en el balcón. Buena señal.|Benissimo. La chitarra in salotto, il sacco da boxe sul balcone. Buon segno.|Très bien. La guitare au salon, le sac de frappe sur le balcon. Bon signe.
casado
Aceitava. Sem contrato, sem cláusula e com muito mais churrasco.|I would. No contract, no clauses and a lot more barbecue.|Aceptaría. Sin contrato, sin cláusulas y con mucho más asado.|Accetterei. Senza contratto, senza clausole e con molta più carne alla griglia.|Oui. Sans contrat, sans clauses et avec bien plus de barbecue.
bebe
{1} dormiu no meu peito. Desmarquei tudo. A reunião pode esperar.|{1} fell asleep on my chest. I canceled everything. The meeting can wait.|{1} se durmió en mi pecho. Cancelé todo. La reunión puede esperar.|{1} dorme sul mio petto. Ho annullato tutto. La riunione può aspettare.|{1} dort sur mon torse. J’ai tout annulé. La réunion attendra.
Toquei violão baixinho para {1}. Três acordes. Plateia fiel, sem crítica.|I played guitar softly for {1}. Three chords. Loyal crowd, no critics.|Le toqué bajito la guitarra a {1}. Tres acordes. Público fiel, sin críticas.|Ho suonato piano la chitarra per {1}. Tre accordi. Pubblico fedele, zero critiche.|J’ai joué doucement pour {1}. Trois accords. Public fidèle, aucune critique.`);

  P.por('ravi', `saudade
Eu também. Desenhei a jogada para você chegar mais rápido: linha reta.|Me too. I drew the play to get you here faster: a straight line.|Yo también. Dibujé la jugada para que llegues antes: línea recta.|Anche tu a me. Ho disegnato lo schema per farti arrivare prima: linea retta.|Toi aussi. J’ai dessiné la combinaison pour que tu arrives plus vite : tout droit.
O treino acabou e eu olhei para a arquibancada por costume. Volta logo.|Practice ended and I looked at the stands out of habit. Come back soon.|Terminó la práctica y miré a la tribuna por costumbre. Vuelve pronto.|Finito l’allenamento ho guardato gli spalti per abitudine. Torna presto.|L’entraînement fini, j’ai regardé les gradins par habitude. Reviens vite.
amor
Respirei fundo antes de responder. Eu também, {0}. Com calma e por muito tempo.|I took a deep breath before answering. Me too, {0}. Calmly and for a long time.|Respiré hondo antes de contestar. Yo también, {0}. Con calma y por mucho tiempo.|Ho respirato a fondo prima di rispondere. Anch’io, {0}. Con calma e a lungo.|J’ai respiré avant de répondre. Moi aussi, {0}. Calmement et pour longtemps.
Eu achava que o meu melhor jogo já tinha passado. Aí você chegou.|I thought my best game was behind me. Then you came along.|Creía que mi mejor partido ya había pasado. Y llegaste tú.|Credevo che la mia partita migliore fosse passata. Poi eccoti.|Je croyais mon meilleur match derrière moi. Et puis, toi.
janta
Sanduíche de tudo que sobrou. Eu chamo de time misto.|A sandwich of all the leftovers. I call it the mixed squad.|Un sándwich con todo lo que sobró. Lo llamo equipo mixto.|Un panino con tutti gli avanzi. Lo chiamo squadra mista.|Un sandwich avec tous les restes. J’appelle ça l’équipe mixte.
A minha tia mandou torta. Com bilhete corrigindo a minha última mensagem.|My aunt sent a pie. With a note correcting my last text.|Mi tía mandó una tarta. Con una nota corrigiendo mi último mensaje.|Mia zia ha mandato una torta salata. Con un biglietto che corregge il mio ultimo messaggio.|Ma tante a envoyé une tarte. Avec un mot qui corrige mon dernier message.
casa
Tranquila. Tem guardanapo desenhado até na geladeira. A nossa defesa está sólida.|Calm. There are napkin drawings even on the fridge. Our defense is solid.|Tranquila. Hay servilletas dibujadas hasta en la heladera. Nuestra defensa está sólida.|Tranquilla. Ci sono tovaglioli disegnati anche sul frigo. La nostra difesa è solida.|Tranquille. Il y a des serviettes dessinées jusque sur le frigo. Notre défense est solide.
casado
Aceitava no primeiro minuto. Sem prorrogação.|I’d say yes in the first minute. No extra time.|Aceptaría en el primer minuto. Sin tiempo extra.|Accetterei al primo minuto. Senza supplementari.|Oui dès la première minute. Sans prolongation.
bebe
Mostrei um guardanapo com o 4-4-2 para {1}. Comeu a zaga.|I showed {1} a napkin with a 4-4-2. The back line got eaten.|Le mostré a {1} una servilleta con el 4-4-2. Se comió la defensa.|Ho mostrato a {1} un tovagliolo col 4-4-2. Ha mangiato la difesa.|J’ai montré à {1} une serviette avec un 4-4-2. La défense a été mangée.
{1} dormiu com o som do apito bem baixinho. Achei que era mentira, funcionou.|{1} fell asleep to a very soft whistle. I thought it was a myth, but it worked.|{1} se durmió con el silbato muy bajito. Creí que era mentira, funcionó.|{1} dorme col fischietto suonato pianissimo. Credevo fosse una bufala, funziona.|{1} s’endort au son d’un sifflet tout doux. Je croyais que c’était un mythe, ça marche.`);

  P.por('estela', `saudade
Medi. A sua ausência ocupa mais espaço que a sua presença. Não faz sentido, mas medi.|I measured. Your absence takes more space than your presence. Makes no sense, but I measured.|Lo medí. Tu ausencia ocupa más espacio que tu presencia. No tiene sentido, pero lo medí.|Ho misurato. La tua assenza occupa più spazio della tua presenza. Non ha senso, ma ho misurato.|J’ai mesuré. Ton absence prend plus de place que ta présence. Absurde, mais mesuré.
Idem. Quarenta e três horas desde o último abraço. Aproximadamente.|Same. Forty-three hours since the last hug. Approximately.|Ídem. Cuarenta y tres horas desde el último abrazo. Aproximadamente.|Idem. Quarantatré ore dall’ultimo abbraccio. Circa.|Idem. Quarante-trois heures depuis le dernier câlin. Environ.
amor
Tecnicamente, é uma reação química. Continua. Não quero que acabe. Eu também.|Technically, it’s a chemical reaction. Keep going. I don’t want it to end. Me too.|Técnicamente, es una reacción química. Sigue. No quiero que termine. Yo también.|Tecnicamente è una reazione chimica. Continua. Non voglio che finisca. Anch’io.|Techniquement, c’est une réaction chimique. Continue. Je ne veux pas que ça s’arrête. Moi aussi.
Você é a única variável que eu não quero controlar.|You’re the only variable I don’t want to control.|Eres la única variable que no quiero controlar.|Sei l’unica variabile che non voglio controllare.|Tu es la seule variable que je ne veux pas contrôler.
janta
Macarrão. Nove minutos. Eu disse nove, não "até ficar bom".|Pasta. Nine minutes. I said nine, not “until it looks done.”|Fideos. Nueve minutos. Dije nueve, no "hasta que estén".|Pasta. Nove minuti. Ho detto nove, non “finché è buona”.|Des pâtes. Neuf minutes. J’ai dit neuf, pas « jusqu’à ce que ce soit bon ».
Queijo da minha mãe, pão e tomate. Dados indicam que é o melhor jantar.|My mom’s cheese, bread and tomato. Data suggests it’s the best dinner.|Queso de mi mamá, pan y tomate. Los datos indican que es la mejor cena.|Formaggio di mia madre, pane e pomodoro. I dati dicono che è la cena migliore.|Fromage de ma mère, pain et tomate. Les données indiquent que c’est le meilleur dîner.
casa
Estável. Vinte e três graus, uma planta nova e zero galinhas. Estranho os zeros.|Stable. Twenty-three degrees, one new plant and zero chickens. The zero feels odd.|Estable. Veintitrés grados, una planta nueva y cero gallinas. Me resulta raro el cero.|Stabile. Ventitré gradi, una pianta nuova e zero galline. Quello zero è strano.|Stable. Vingt-trois degrés, une plante neuve et zéro poule. Ce zéro me fait drôle.
casado
Sim. O experimento foi repetido e o resultado se confirmou.|Yes. The experiment was repeated and the result confirmed.|Sí. Se repitió el experimento y se confirmó el resultado.|Sì. L’esperimento è stato ripetuto e il risultato confermato.|Oui. L’expérience a été répétée et le résultat confirmé.
bebe
{1} dormiu onze minutos, acordou, riu e dormiu de novo. Não achei padrão. Adorei.|{1} slept eleven minutes, woke, laughed, slept again. Found no pattern. Loved it.|{1} durmió once minutos, despertó, rió y volvió a dormir. No hallé patrón. Me encantó.|{1} ha dormito undici minuti, ha riso e ha ripreso a dormire. Nessuno schema. Adorabile.|{1} : onze minutes de sommeil, un rire, puis encore du sommeil. Aucun modèle. J’ai adoré.
Fiz uma bacia de água para {1} bater a mão. Primeira onda da carreira.|I set up a basin of water for {1} to splash. First wave of a great career.|Le puse un balde con agua a {1} para chapotear. La primera ola de su carrera.|Ho preparato una bacinella d’acqua per {1}. Prima onda della sua carriera.|J’ai mis une bassine d’eau pour {1}. Première vague de sa carrière.`);

  P.por('helinho', `saudade
Eu também! Dei três voltas no quarteirão pensando em você! Bati no mesmo poste!|Me too! I rode around the block three times thinking of you! Hit the same pole!|¡Yo también! ¡Di tres vueltas a la manzana pensando en ti! ¡Choqué el mismo poste!|Anche tu a me! Tre giri dell’isolato pensando a te! Stesso palo!|Toi aussi ! Trois tours du pâté de maisons en pensant à toi ! Dans le même poteau !
Até você dá cinco minutos de bike! Quatro se eu não cair! Seis!|You’re five minutes away by bike! Four if I don’t fall! Six!|¡Estás a cinco minutos en bici! ¡Cuatro si no me caigo! ¡Seis!|Sei a cinque minuti di bici! Quattro se non cado! Sei!|Tu es à cinq minutes à vélo ! Quatre si je ne tombe pas ! Six !
amor
Essa queda não tem nome! Eu caí por você e nem doeu! Eu também!|This fall has no name! I fell for you and it didn’t even hurt! Me too!|¡Esta caída no tiene nombre! ¡Caí por ti y ni dolió! ¡Yo también!|Questa caduta non ha nome! Sono caduto per te e non ha fatto male! Anch’io!|Cette chute n’a pas de nom ! Je suis tombé pour toi et ça n’a même pas fait mal ! Moi aussi !
Espera. Vou falar devagar, que é importante. Eu também, {0}. Demais!|Wait. I’ll say it slowly, it’s important. Me too, {0}. So much!|Espera. Lo digo despacio, que es importante. Yo también, {0}. ¡Muchísimo!|Aspetta. Lo dico piano, è importante. Anch’io, {0}. Tantissimo!|Attends. Je le dis lentement, c’est important. Moi aussi, {0}. Énormément !
janta
Coxinha! Fiz! Explodiram duas! As outras seis são heroínas!|Chicken croquettes! I made them! Two exploded! The other six are heroes!|¡Croquetas! ¡Las hice! ¡Explotaron dos! ¡Las otras seis son heroínas!|Crocchette! Le ho fatte io! Due sono esplose! Le altre sei sono eroine!|Des croquettes ! Faites maison ! Deux ont explosé ! Les six autres sont des héroïnes !
Miojo com dignidade! Pus um ovo!|Instant noodles with dignity! I added an egg!|¡Fideos instantáneos con dignidad! ¡Les puse un huevo!|Noodles istantanei con dignità! Ci ho messo un uovo!|Nouilles instantanées avec dignité ! J’ai mis un œuf !
casa
Inteira! Quase! O abajur caiu! Já consertei! Está melhor! Está torto!|In one piece! Almost! The lamp fell! I fixed it! It’s better! It’s crooked!|¡Entera! ¡Casi! ¡Se cayó la lámpara! ¡La arreglé! ¡Está mejor! ¡Está torcida!|Intera! Quasi! È caduta la lampada! L’ho aggiustata! È meglio! È storta!|Entière ! Presque ! La lampe est tombée ! Je l’ai réparée ! Elle est mieux ! Elle est de travers !
casado
ACEITO! Desculpa o grito! Aceito! Gritei de novo!|YES! Sorry for shouting! Yes! I shouted again!|¡ACEPTO! ¡Perdón por el grito! ¡Acepto! ¡Grité otra vez!|SÌ! Scusa l’urlo! Sì! Ho urlato di nuovo!|OUI ! Pardon d’avoir crié ! Oui ! J’ai encore crié !
bebe
{1} riu do meu capacete! Agora eu uso dentro de casa!|{1} laughed at my helmet! Now I wear it indoors!|¡{1} se rió de mi casco! ¡Ahora lo uso en casa!|{1} ha riso del mio casco! Adesso lo porto in casa!|{1} a ri de mon casque ! Maintenant je le porte à la maison !
Fiquei uma hora parado para {1} dormir! UMA HORA! Recorde mundial!|I stayed still for an hour so {1} could sleep! ONE HOUR! World record!|¡Me quedé una hora quieto para que {1} durmiera! ¡UNA HORA! ¡Récord mundial!|Un’ora immobile per far dormire {1}! UN’ORA! Record mondiale!|Une heure sans bouger pour que {1} dorme ! UNE HEURE ! Record du monde !`);

  P.por('naia', `saudade
Escrevi "saudade" na margem e a tinta escorreu. Até a caneta entendeu.|I wrote “I miss you” in the margin and the ink ran. Even the pen understood.|Escribí "te extraño" en el margen y se corrió la tinta. Hasta la lapicera entendió.|Ho scritto “mi manchi” sul margine e l’inchiostro è colato. Ha capito anche la penna.|J’ai écrit « tu me manques » dans la marge et l’encre a coulé. Même le stylo a compris.
O lago está bonito hoje, mas falta alguém para eu não dizer nada junto.|The lake’s lovely today, but I’m missing someone to say nothing with.|El lago está lindo hoy, pero me falta con quien no decir nada.|Il lago è bello oggi, ma manca qualcuno con cui non dire niente.|Le lac est beau aujourd’hui, mais il manque quelqu’un avec qui ne rien dire.
amor
Li baixinho, para a frase não fugir. Eu também.|I read it in a whisper so the words wouldn’t fly off. Me too.|Lo leí bajito, para que la frase no se escapara. Yo también.|L’ho letto sottovoce, perché la frase non scappasse. Anch’io.|Je l’ai lu tout bas, pour que la phrase ne s’envole pas. Moi aussi.
Tentei escrever o que sinto e deu um livro. Resumo: eu também.|I tried to write what I feel and got a whole book. Summary: me too.|Intenté escribir lo que siento y salió un libro. Resumen: yo también.|Ho provato a scrivere cosa sento ed è uscito un libro. Riassunto: anch’io.|J’ai voulu écrire ce que je ressens et ça a fait un livre. Résumé : moi aussi.
janta
Caldo de peixe, como o meu avô faz. Ele inventa a receita, eu conserto.|Fish stew, my grandpa’s way. He makes up the recipe, I fix it.|Caldo de pescado, como lo hace mi abuelo. Él inventa la receta, yo la arreglo.|Zuppa di pesce, come la fa mio nonno. Lui inventa la ricetta, io la correggo.|Soupe de poisson, comme mon grand-père. Il invente la recette, moi je corrige.
Pão, chá e um capítulo novo. O capítulo é a sobremesa.|Bread, tea and a new chapter. The chapter’s dessert.|Pan, té y un capítulo nuevo. El capítulo es el postre.|Pane, tè e un capitolo nuovo. Il capitolo è il dolce.|Du pain, du thé et un nouveau chapitre. Le chapitre, c’est le dessert.
casa
Quieta. O seu chinelo está na porta feito um cachorro esperando.|Quiet. Your slippers are by the door like a dog waiting.|Callada. Tus pantuflas están en la puerta como un perro esperando.|Silenziosa. Le tue ciabatte aspettano alla porta come un cane.|Calme. Tes chaussons attendent à la porte comme un chien.
casado
Aceitava. E escrevia a cena outra vez, sem mudar uma vírgula.|I would. And I’d write the scene again without changing a comma.|Aceptaría. Y escribiría la escena otra vez, sin cambiar una coma.|Accetterei. E riscriverei la scena, senza cambiare una virgola.|Oui. Et je réécrirais la scène, sans changer une virgule.
bebe
Contei a lenda da neblina para {1}. Ficou de olho aberto até o fim.|I told {1} the legend of the fog. Eyes wide open to the end.|Le conté a {1} la leyenda de la neblina. Ojos abiertos hasta el final.|Ho raccontato a {1} la leggenda della nebbia. Occhi aperti fino alla fine.|J’ai raconté à {1} la légende de la brume. Les yeux ouverts jusqu’à la fin.
{1} falou uma palavra que não existe. Pus no caderno. É a mais bonita.|{1} said a word that doesn’t exist. I put it in my notebook. It’s the loveliest.|{1} dijo una palabra que no existe. La puse en el cuaderno. Es la más linda.|{1} ha detto una parola che non esiste. L’ho messa nel quaderno. È la più bella.|{1} a dit un mot qui n’existe pas. Je l’ai noté dans mon cahier. C’est le plus beau.`);

  P.por('maite', `saudade
Também. Sentei no seu lado do banco para equilibrar. Não equilibrou.|Same. I sat on your side of the bench to balance it. It didn’t.|Yo también. Me senté de tu lado del banco para equilibrar. No equilibró.|Anche tu a me. Mi sono seduta dal tuo lato della panca per bilanciare. Non ha funzionato.|Toi aussi. Je me suis assise de ton côté du banc pour équilibrer. Raté.
Vem. Eu deixo você segurar a trena.|Come. I’ll let you hold the tape measure.|Ven. Te dejo sostener la cinta métrica.|Vieni. Ti lascio tenere il metro.|Viens. Je te laisse tenir le mètre.
amor
Conferi três vezes o que sinto. Está firme. Eu também.|I’ve checked what I feel three times. It holds. Me too.|Revisé tres veces lo que siento. Está firme. Yo también.|Ho controllato tre volte quello che sento. Regge. Anch’io.|J’ai vérifié trois fois ce que je ressens. C’est solide. Moi aussi.
Você é o único lugar alto de onde eu não tenho medo.|You’re the only high place I’m not afraid of.|Eres el único lugar alto que no me da miedo.|Sei l’unico posto in alto che non mi fa paura.|Tu es le seul endroit en hauteur qui ne me fait pas peur.
janta
Omelete. Redonda. Usei compasso.|Omelet. Round. I used a compass.|Tortilla. Redonda. Usé compás.|Frittata. Rotonda. Ho usato il compasso.|Omelette. Ronde. J’ai utilisé un compas.
Pedi para entregarem. Tentei cozinhar e o fogão estava fora de esquadro.|I ordered in. I tried to cook, but the stove wasn’t level.|Pedí comida. Intenté cocinar, pero la cocina estaba desnivelada.|Ho ordinato. Ho provato a cucinare, ma il fornello non era in bolla.|J’ai commandé. J’ai voulu cuisiner, mais la cuisinière n’était pas de niveau.
casa
Apertei as dobradiças, nivelei a cama e pendurei a nossa foto. Reta.|I tightened the hinges, leveled the bed and hung our photo. Straight.|Ajusté las bisagras, nivelé la cama y colgué nuestra foto. Derecha.|Ho stretto le cerniere, livellato il letto e appeso la nostra foto. Dritta.|J’ai serré les charnières, mis le lit de niveau et accroché notre photo. Droite.
casado
Sim. Obra pronta não se desmonta.|Yes. You don’t take apart a finished build.|Sí. Obra terminada no se desarma.|Sì. Un’opera finita non si smonta.|Oui. Un ouvrage fini ne se démonte pas.
bebe
Montei o móbile do berço de {1}. Aguenta oitenta quilos. Exagerei.|I built the mobile for {1}’s crib. It holds eighty kilos. I overdid it.|Armé el móvil de la cuna de {1}. Aguanta ochenta kilos. Exageré.|Ho montato la giostrina per la culla di {1}. Regge ottanta chili. Ho esagerato.|J’ai fabriqué le mobile du berceau de {1}. Il tient quatre-vingts kilos. J’ai exagéré.
{1} cresceu quatro milímetros. Medi com a trena. Riu do barulho dela.|{1} grew four millimeters. I used the tape measure. Its noise got a laugh.|{1} creció cuatro milímetros. Medí con la cinta. El ruido le dio risa.|{1} è più alto di quattro millimetri, metro alla mano. Il rumore l’ha fatto ridere.|{1} a pris quatre millimètres, mesure faite. Le bruit du mètre l’a fait rire.`);
  if (FJ.registrarFase) FJ.registrarFase({ id: 'mensagens9', nome: 'As mensagens do Zap Zap (9)', nucleoMinimo: '8.9.0', iniciar: async () => {} });
})();
