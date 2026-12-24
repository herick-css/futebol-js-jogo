/* =====================================================================
   FUTEBOL JS · casaPar.js · (8.0.12) A ROTINA DE QUEM MORA JUNTO, DENTRO DE CASA (cidade grande)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'casaPar' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.casaPar): entrar(R, A, par, o) quando o jogador entra em casa, tick(dt) e sair().
   - Pedido do Herick: o par não ficava parado num canto; agora ele tem um dia dentro de casa, pela hora:
       café na cozinha · a mesa · a manhã do jeito dele (o "canto" de cada um) · o almoço · a tarde · o sofá vendo TV · o jantar ·
       a série no sofá · dorme na cama (deitado do lado dele). O canto de cada um: a Lúcia e a Carla na cozinha (bolos, massa), o
       Cadu e a Rosa na mesa, o João no sofá (narrando a TV) e a Júlia alongando no meio da sala.
   - Os cantos vêm da casa (metropole.js: R.mtCasaPar = { coz, cama }) e dos assentos dela (R.assentos: sofá e cadeiras). O caminho é
     a grade com A* do companhia.js (navPara): desvia dos móveis. O jogador parado no caminho: espera um pouco e refaz a rota
     contornando ele (nunca atravessa). Sentado, o assento fica ocupado (o jogador não senta em cima).
   - Conversar: o alvo segue o par (R.alvosVivos). Dormindo, sem alvo.
   (8.0.29) A MUDANÇA (mudanca.js): o negócio que ficou em outra cidade com gerente (im.cidade) não conta como trabalho: quem mora junto
     vive do lucro e não sai de casa. Fora do Brasil, sem negócio lá, também não sai (não dá para ir ao emprego da cidadezinha).
   (8.0.46) AS FALAS SOLTAS NO BALÃO (pedido do Herick: "moro com a Lúcia e nunca vi ela falar nada pelos balõezinhos"): recebe o
     jogador quando ele entra (não repete em menos de 30 min de jogo), puxa assunto a cada 50 a 80 s com ele perto (as 30 falas do
     falasPar.js, pelo momento), lembra da imobiliária quando há pendência (e pede ajuda quando é no negócio dela/dele) e dá boa-noite
     da cama. Só no modo livre, sem painel na tela e com ela/ele em casa (nem no trabalho, nem saindo).
   (8.0.58) C.semTrab(id) (familia.js): quem mora junto grávida não trabalha, nem nos 4 meses depois do parto.
   DESEMPENHO: nenhuma malha nova; a grade é montada uma vez por entrada; a rota só é calculada quando o canto muda (ou quando o
   jogador bloqueia o caminho, no máximo a cada 0,6 s).
   - (8.0.50) Para as cenas do casaVida.js: disponivel(), prender(on) (a rotina para e ela/ele fica parado na cena), deitar(), trocarAtor(A)
     (a roupa nova do guarda-roupa) e nav() (a grade de navegação, usada para andar e para achar o lugar da câmera).
   - (8.0.53) As falas soltas em casa: a distância para falar acompanha o tamanho da casa (na mini mansão ela não falava nunca).
     grao.pausar(on, x, z, r): numa cena do casaVida.js o Grão para e, se estiver perto, vai dormir na caminha (sai do sofá).
   - (8.1.10) A VISITA (par.vis, vinda do bar: barMetro.js) usa a mesma rotina de canto e balão de quem mora junto: entra com ele, senta, fala de 18 em
     18 s e, com par.indo, vai até a porta e some (visitaFoi). Não tem trabalho, folga nem corações da rotina.
   - (8.4.22) a Violeta, o Índigo e o Breno também moram junto (o Breno trabalha em casa).
   ===================================================================== */
(function () {
  'use strict';
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2;
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // o dia em casa: [até a hora, canto] ('canto1' e 'canto2' = o canto de cada um, de manhã e de tarde)
  const DIA = [[6.5, 'cama'], [7.5, 'coz'], [8.5, 'mesa'], [11.5, 'canto1'], [12.5, 'coz'], [13.3, 'mesa'], [16.5, 'canto2'], [18.5, 'sofa'], [19.5, 'coz'], [20.3, 'mesa'], [22.8, 'sofa'], [24.01, 'cama']];
  const CANTO = { lucia: ['coz', 'sofa'], carla: ['coz', 'mesa'], cadu: ['mesa', 'livre'], violeta: ['sofa', 'livre'], indigo: ['mesa', 'sofa'], breno: ['livre', 'coz'], joao: ['sofa', 'livre'], rosa: ['mesa', 'sofa'], julia: ['livre', 'sofa'] };
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  // (8.0.15) O TRABALHO de quem mora junto (pedido do Herick). Antes do presente da imobiliária: o emprego de sempre, NA CIDADEZINHA
  //   (vai e volta de ônibus: 2 h de cada lado). Com o negócio dado de presente (metro.imoveis[].par): trabalha no negócio dele(a) na
  //   cidade grande (40 min de cada lado). dias: 0 = segunda ... 6 = domingo. h0/h1 = o expediente; via = horas de viagem.
  //   Fora de casa nesse intervalo: em casa ela/ele some pela porta e volta pela porta; não dá para levar junto (metropole.js).
  const TRAB = {
    lucia: { onde: X('a cafeteria da cidadezinha', 'the hometown café', 'la cafetería del pueblo', 'il caffè del paesino', 'le café de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7.8, h1: 17 },
    carla: { onde: X('a Forno a Lenha, na cidadezinha', 'Forno a Lenha, back in the hometown', 'Forno a Lenha, en el pueblo', 'Forno a Lenha, nel paesino', 'Forno a Lenha, dans la petite ville'), dias: [2, 3, 4, 5, 6], h0: 16.75, h1: 23.5 },
    cadu: { onde: X('o mercadinho da cidadezinha', 'the hometown market', 'el almacén del pueblo', 'il negozietto del paesino', 'la supérette de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7.75, h1: 15 },
    violeta: { onde: X('o estúdio de tatuagem da cidadezinha', 'the hometown tattoo studio', 'el estudio de tatuajes del pueblo', 'lo studio di tatuaggi del paesino', 'le studio de tatouage de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 10, h1: 18 },
    indigo: { onde: X('a Botão e Linha, na cidadezinha', 'Button & Thread, in the hometown', 'Botón e Hilo, en el pueblo', 'Bottone e Filo, al paesino', 'Bouton et Fil, dans la petite ville'), dias: [0, 1, 2, 3, 4], h0: 9, h1: 18 },
    rosa: { onde: X('o hospital da cidadezinha', 'the hometown hospital', 'el hospital del pueblo', 'l’ospedale del paesino', 'l’hôpital de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7, h1: 15 },
    joao: { onde: X('a rádio da cidadezinha', 'the hometown radio station', 'la radio del pueblo', 'la radio del paesino', 'la radio de la petite ville'), dias: [0, 1, 2, 3, 4, 5], h0: 6, h1: 11 },
    julia: { onde: X('a escola da cidadezinha', 'the hometown school', 'la escuela del pueblo', 'la scuola del paesino', 'l’école de la petite ville'), dias: [0, 1, 2, 3, 4], h0: 7, h1: 12.5 },
  };
  const TRAB_P = {   // com o negócio de presente (na cidade grande)
    lucia: { onde: X('o café dela', 'her café', 'su café', 'il suo caffè', 'son café'), dias: [0, 1, 2, 3, 4, 5], h0: 7, h1: 15 },
    carla: { onde: X('a pizzaria dela', 'her pizzeria', 'su pizzería', 'la sua pizzeria', 'sa pizzeria'), dias: [2, 3, 4, 5, 6], h0: 17, h1: 23 },
    cadu: { onde: X('o mercado dele', 'his market', 'su mercado', 'il suo negozio', 'son épicerie'), dias: [0, 1, 2, 3, 4, 5], h0: 8, h1: 16 },
    violeta: { onde: X('o estúdio de tatuagem dela', 'her tattoo studio', 'su estudio de tatuajes', 'il suo studio di tatuaggi', 'son studio de tatouage'), dias: [1, 2, 3, 4, 5], h0: 11, h1: 19 },
    indigo: { onde: X('a loja de alta moda dele', 'his haute couture house', 'su casa de alta costura', 'la sua casa di alta moda', 'sa maison de haute couture'), dias: [0, 1, 2, 3, 4, 5], h0: 10, h1: 18 },
    breno: { onde: X('a escola dele, a Contas sem Medo', 'his school, Fearless Finance', 'su escuela, Cuentas sin Miedo', 'la sua scuola, Conti senza Paura', 'son école, Des Comptes sans Peur'), dias: [0, 1, 2, 3, 4], h0: 14, h1: 20 },
    rosa: { onde: X('o espaço de cuidados dela', 'her care center', 'su espacio de cuidados', 'il suo centro di cura', 'son espace de soins'), dias: [0, 1, 2, 3, 4], h0: 8, h1: 16 },
    joao: { onde: X('o bar esportivo dele', 'his sports bar', 'su bar deportivo', 'il suo bar sportivo', 'son bar sportif'), dias: [2, 3, 4, 5, 6], h0: 17, h1: 23 },
    julia: { onde: X('a escolinha dela', 'her football school', 'su escuelita', 'la sua scuola calcio', 'son école de foot'), dias: [0, 1, 2, 3, 4, 5], h0: 8, h1: 13 },
  };
  const VIA = 2, VIA_P = 0.67;
  const TXC = {
    sai: [X('Tô indo pro trabalho! Volto às {0}.', 'Off to work! Back at {0}.', '¡Me voy al trabajo! Vuelvo a las {0}.', 'Vado al lavoro! Torno alle {0}.', 'Je pars au travail ! Je reviens à {0}.'),
      X('Hora de ir. Se cuida, tá? Até as {0}.', 'Time to go. Take care, okay? See you at {0}.', 'Hora de irme. Cuídate, ¿sí? Hasta las {0}.', 'È ora di andare. Abbi cura di te, ok? A più tardi, alle {0}.', 'C’est l’heure. Prends soin de toi, d’accord ? À {0}.'),
      X('Fui! Qualquer coisa me liga. Chego lá pelas {0}.', 'I’m off! Call me if you need anything. I’ll be back around {0}.', '¡Me fui! Cualquier cosa me llamas. Vuelvo como a las {0}.', 'Vado! Per qualsiasi cosa chiamami. Torno verso le {0}.', 'J’y vais ! Appelle-moi si besoin. Je rentre vers {0}.')],
    chega: [X('Cheguei! Que dia...', 'I’m home! What a day...', '¡Llegué! Qué día...', 'Sono a casa! Che giornata...', 'Me voilà ! Quelle journée...'),
      X('Voltei! Alguém sentiu a minha falta?', 'I’m back! Did anyone miss me?', '¡Volví! ¿Alguien me extrañó?', 'Eccomi! Qualcuno ha sentito la mia mancanza?', 'Je suis de retour ! J’ai manqué à quelqu’un ?'),
      X('Ufa, em casa. Agora sim.', 'Phew, home. That’s more like it.', 'Uf, en casa. Ahora sí.', 'Uff, a casa. Così va meglio.', 'Ouf, à la maison. Voilà qui est mieux.')],
  };

  // (8.0.46, pedido do Herick: "moro com a Lúcia e nunca vi ela falar nada pelos balõezinhos") em casa só existia a fala de sair e de
  //   voltar do trabalho, e ela quase nunca era vista (a Lúcia sai às 5h48 e volta às 19h). Agora quem mora junto puxa assunto sozinho:
  //   recebe o jogador quando ele chega, comenta de tempos em tempos (as 30 falas do falasPar.js, pelo momento), lembra da imobiliária
  //   quando um dos pontos tem pendência (e pede ajuda quando o problema é no negócio dela/dele) e diz boa-noite da cama.
  const FALA = {
    lucia: {
      chegou: [X('Você chegou! Guardei um pedaço de bolo pra você.|Você chegou! Guardei um pedaço de bolo pra você.', 'You’re home! I saved you a piece of cake.|You’re home! I saved you a piece of cake.', '¡Llegaste! Te guardé un pedazo de torta.|¡Llegaste! Te guardé un pedazo de torta.', 'Sei arrivato! Ti ho tenuto una fetta di torta.|Sei arrivata! Ti ho tenuto una fetta di torta.', 'Te voilà ! Je t’ai gardé une part de gâteau.|Te voilà ! Je t’ai gardé une part de gâteau.'),
        X('Oi, amor. O Grão ficou te esperando na porta.', 'Hi, love. Grão was waiting for you by the door.', 'Hola, amor. Grão te estuvo esperando en la puerta.', 'Ciao, amore. Grão ti ha aspettato alla porta.', 'Coucou, mon cœur. Grão t’attendait devant la porte.'),
        X('Que bom que você voltou. A casa fica quieta demais sem você.|Que bom que você voltou. A casa fica quieta demais sem você.', 'I’m so glad you’re back. The house is too quiet without you.|I’m so glad you’re back. The house is too quiet without you.', 'Qué bueno que volviste. La casa queda demasiado callada sin ti.|Qué bueno que volviste. La casa queda demasiado callada sin ti.', 'Che bello che sei tornato. La casa è troppo silenziosa senza di te.|Che bello che sei tornata. La casa è troppo silenziosa senza di te.', 'Je suis contente que tu sois rentré. La maison est trop calme sans toi.|Je suis contente que tu sois rentrée. La maison est trop calme sans toi.')],
      imob: [X('Ligaram da imobiliária. Disseram que aconteceu alguma coisa num dos seus pontos.', 'The real estate agency called. They said something happened at one of your places.', 'Llamaron de la inmobiliaria. Dijeron que pasó algo en uno de tus locales.', 'Ha chiamato l’agenzia immobiliare. Hanno detto che è successo qualcosa in uno dei tuoi locali.', 'L’agence immobilière a appelé. Il s’est passé quelque chose dans un de tes locaux.'),
        X('Amor, a moça da imobiliária mandou mensagem. Acho melhor você ir ver.', 'Love, the woman from the agency texted. I think you’d better go see.', 'Amor, la chica de la inmobiliaria mandó un mensaje. Creo que mejor vas a ver.', 'Amore, la ragazza dell’agenzia ha mandato un messaggio. Forse è meglio che tu vada a vedere.', 'Mon cœur, la dame de l’agence a envoyé un message. Tu devrais aller voir.')],
      dela: [X('Deu problema no café. Você passa na imobiliária pra ver isso comigo?', 'Something went wrong at the café. Can you stop by the agency and sort it out with me?', 'Hubo un problema en el café. ¿Pasas por la inmobiliaria a verlo conmigo?', 'C’è un problema al caffè. Passi dall’agenzia a vederlo con me?', 'Il y a un souci au café. Tu passes à l’agence pour voir ça avec moi ?'),
        X('Fiquei preocupada com o café o dia inteiro. Me ajuda a resolver?', 'I worried about the café all day. Will you help me fix it?', 'Estuve preocupada por el café todo el día. ¿Me ayudas a resolverlo?', 'Sono stata in pensiero per il caffè tutto il giorno. Mi aiuti a risolvere?', 'Je me suis inquiétée pour le café toute la journée. Tu m’aides à régler ça ?')],
      sono: [X('Vem deitar... tá frio desse lado.', 'Come to bed... it’s cold on this side.', 'Ven a acostarte... hace frío de este lado.', 'Vieni a letto... fa freddo da questa parte.', 'Viens te coucher... il fait froid de ce côté.')],
    },
    julia: {
      chegou: [X('Chegou! Bora alongar comigo um pouquinho?', 'You’re back! Want to stretch with me for a bit?', '¡Llegaste! ¿Elongamos un ratito juntos?', 'Sei qui! Facciamo un po’ di stretching insieme?', 'Te voilà ! On s’étire un peu ensemble ?'),
        X('E aí? Corri oito quilômetros hoje. Sua vez amanhã.', 'Hey! I ran eight kilometers today. Your turn tomorrow.', '¿Qué tal? Hoy corrí ocho kilómetros. Mañana te toca.', 'Ehi! Oggi ho corso otto chilometri. Domani tocca a te.', 'Salut ! J’ai couru huit kilomètres aujourd’hui. Demain, c’est ton tour.'),
        X('Opa! Bem na hora. Tava cronometrando quanto você ia demorar.', 'Oh! Right on time. I was timing how long you’d take.', '¡Epa! Justo a tiempo. Estaba cronometrando cuánto ibas a tardar.', 'Oh! Giusto in tempo. Stavo cronometrando quanto ci avresti messo.', 'Oh ! Pile à l’heure. Je chronométrais combien de temps tu mettrais.')],
      imob: [X('Seu celular apitou: problema num dos pontos. Resolve logo, que prazo é prazo.', 'Your phone beeped: trouble at one of the places. Sort it out fast, a deadline is a deadline.', 'Tu celular sonó: problema en uno de los locales. Resuélvelo rápido, que el plazo es el plazo.', 'Il tuo telefono ha suonato: un problema in uno dei locali. Risolvi presto, la scadenza è la scadenza.', 'Ton téléphone a sonné : un souci dans un des locaux. Règle ça vite, un délai, c’est un délai.'),
        X('A imobiliária ligou. Problema parado é ponto perdido, vai lá.', 'The agency called. A problem left sitting is a point lost, go.', 'Llamó la inmobiliaria. Problema quieto es punto perdido, ve.', 'Ha chiamato l’agenzia. Un problema fermo è un punto perso, vai.', 'L’agence a appelé. Un problème qui traîne, c’est un point perdu, vas-y.')],
      dela: [X('A escolinha tá com problema. Preciso de você na imobiliária.', 'The football school has a problem. I need you at the agency.', 'La escuelita tiene un problema. Te necesito en la inmobiliaria.', 'La scuola calcio ha un problema. Ho bisogno di te all’agenzia.', 'L’école de foot a un problème. J’ai besoin de toi à l’agence.'),
        X('A escolinha anda me dando trabalho. Passa na imobiliária e me ajuda a resolver?', 'The school has been giving me a hard time. Can you stop by the agency and help me fix it?', 'La escuelita me está dando trabajo. ¿Pasas por la inmobiliaria y me ayudas a resolverlo?', 'La scuola calcio mi sta facendo penare. Passi dall’agenzia e mi aiuti a risolvere?', 'L’école me donne du fil à retordre. Tu passes à l’agence m’aider à régler ça ?')],
      sono: [X('Dorme cedo, atleta. Amanhã tem treino.', 'Sleep early, athlete. Practice tomorrow.', 'Duerme temprano, atleta. Mañana hay entrenamiento.', 'Dormi presto, atleta. Domani c’è allenamento.', 'Couche-toi tôt, l’athlète. Entraînement demain.')],
    },
    carla: {
      chegou: [X('Chegou. Tem massa na geladeira, mas a receita é segredo.|Chegou. Tem massa na geladeira, mas a receita é segredo.', 'You’re back. There’s pasta in the fridge, but the recipe is a secret.|You’re back. There’s pasta in the fridge, but the recipe is a secret.', 'Llegaste. Hay pasta en la heladera, pero la receta es secreta.|Llegaste. Hay pasta en la heladera, pero la receta es secreta.', 'Sei tornato. C’è la pasta in frigo, ma la ricetta è segreta.|Sei tornata. C’è la pasta in frigo, ma la ricetta è segreta.', 'Te voilà. Il y a des pâtes au frigo, mais la recette est secrète.|Te voilà. Il y a des pâtes au frigo, mais la recette est secrète.'),
        X('Oi. Tira o sapato, que eu acabei de passar pano.', 'Hi. Shoes off, I just mopped.', 'Hola. Sácate los zapatos, que acabo de pasar el trapo.', 'Ciao. Togliti le scarpe, ho appena lavato per terra.', 'Salut. Enlève tes chaussures, je viens de passer la serpillière.'),
        X('Finalmente. Já ia pedir pizza. De outra pizzaria, pra comparar.', 'Finally. I was about to order pizza. From another place, to compare.', 'Por fin. Ya iba a pedir pizza. De otra pizzería, para comparar.', 'Finalmente. Stavo per ordinare una pizza. Da un’altra pizzeria, per confrontare.', 'Enfin. J’allais commander une pizza. Ailleurs, pour comparer.')],
      imob: [X('A imobiliária ligou. Aconteceu algo num ponto seu. Não deixa pra depois.', 'The agency called. Something happened at one of your places. Don’t put it off.', 'Llamó la inmobiliaria. Pasó algo en uno de tus locales. No lo dejes para después.', 'Ha chiamato l’agenzia. È successo qualcosa in un tuo locale. Non rimandare.', 'L’agence a appelé. Il s’est passé un truc dans un de tes locaux. Ne remets pas à plus tard.'),
        X('Tem coisa esperando na imobiliária. Problema não some sozinho, sabia?', 'Something’s waiting at the agency. Problems don’t disappear on their own, you know.', 'Hay algo esperando en la inmobiliaria. Los problemas no desaparecen solos, ¿sabías?', 'C’è qualcosa che aspetta all’agenzia. I problemi non spariscono da soli, sai?', 'Quelque chose t’attend à l’agence. Les problèmes ne disparaissent pas tout seuls, tu sais.')],
      dela: [X('Deu problema na pizzaria. Eu resolvo a massa, você resolve a imobiliária.', 'There’s a problem at the pizzeria. I handle the dough, you handle the agency.', 'Hubo un problema en la pizzería. Yo resuelvo la masa, tú resuelves la inmobiliaria.', 'C’è un problema in pizzeria. Io penso all’impasto, tu pensi all’agenzia.', 'Souci à la pizzeria. Moi, je gère la pâte, toi, tu gères l’agence.'),
        X('A pizzaria precisa de você. Não é drama: é forno, dinheiro e cliente.', 'The pizzeria needs you. It’s not drama: it’s oven, money and customers.', 'La pizzería te necesita. No es drama: es horno, plata y clientes.', 'La pizzeria ha bisogno di te. Non è un dramma: è forno, soldi e clienti.', 'La pizzeria a besoin de toi. Ce n’est pas du cinéma : c’est le four, l’argent et les clients.')],
      sono: [X('Apaga a luz quando vier. Boa noite.', 'Turn off the light when you come. Good night.', 'Apaga la luz cuando vengas. Buenas noches.', 'Spegni la luce quando vieni. Buonanotte.', 'Éteins la lumière en venant. Bonne nuit.')],
    },
    rosa: {
      chegou: [X('Até que enfim! Tenho uma fofoca do prédio que você não vai acreditar.', 'At last! I’ve got gossip from the building you won’t believe.', '¡Por fin! Tengo un chisme del edificio que no vas a creer.', 'Finalmente! Ho un pettegolezzo del palazzo a cui non crederai.', 'Enfin ! J’ai un potin de l’immeuble, tu ne vas pas y croire.'),
        X('Chegou! Senta aqui, a novela tá no capítulo mais importante.', 'You’re back! Sit here, the soap is at the most important episode.', '¡Llegaste! Siéntate aquí, la novela está en el capítulo más importante.', 'Sei qui! Siediti, la telenovela è alla puntata più importante.', 'Te voilà ! Assieds-toi, le feuilleton en est à l’épisode le plus important.'),
        X('Ai, que bom! Você comeu direito hoje? Fala a verdade.', 'Oh, good! Did you eat properly today? Tell the truth.', '¡Ay, qué bueno! ¿Comiste bien hoy? Di la verdad.', 'Oh, che bello! Hai mangiato bene oggi? Dimmi la verità.', 'Oh, super ! Tu as bien mangé aujourd’hui ? Dis la vérité.')],
      imob: [X('A imobiliária ligou! Eu atendi, desculpa. Tem problema num dos pontos, vai ver.', 'The agency called! I answered, sorry. There’s trouble at one of the places, go see.', '¡Llamó la inmobiliaria! Atendí yo, perdón. Hay un problema en uno de los locales, ve a ver.', 'Ha chiamato l’agenzia! Ho risposto io, scusa. C’è un problema in uno dei locali, vai a vedere.', 'L’agence a appelé ! J’ai répondu, pardon. Il y a un souci dans un des locaux, va voir.'),
        X('Fiquei sabendo que deu rolo num dos seus pontos. Passa na imobiliária, viu?', 'I heard there’s a mess at one of your places. Stop by the agency, okay?', 'Me enteré de que hubo lío en uno de tus locales. Pasa por la inmobiliaria, ¿eh?', 'Ho saputo che c’è un pasticcio in uno dei tuoi locali. Passa dall’agenzia, eh?', 'J’ai appris qu’il y a du grabuge dans un de tes locaux. Passe à l’agence, d’accord ?')],
      dela: [X('Deu um rolo na clínica que você nem imagina. Vai na imobiliária comigo resolver?', 'There’s a mess at the clinic you wouldn’t believe. Will you go to the agency and fix it with me?', 'Hubo un lío en la clínica que ni te imaginas. ¿Vamos a la inmobiliaria a resolverlo?', 'In clinica c’è un pasticcio che non immagini. Vieni all’agenzia a risolverlo con me?', 'Il y a un grabuge à la clinique, tu n’imagines pas. Tu viens régler ça à l’agence avec moi ?'),
        X('Tô nervosa com a clínica. Passa na imobiliária, por favor?', 'I’m nervous about the clinic. Stop by the agency, please?', 'Estoy nerviosa por la clínica. ¿Pasas por la inmobiliaria, por favor?', 'Sono in ansia per la clinica. Passi dall’agenzia, per favore?', 'Je suis stressée pour la clinique. Tu passes à l’agence, s’il te plaît ?')],
      sono: [X('Sonhei que você ganhava a Copa... vem dormir.', 'I dreamed you won the Cup... come to sleep.', 'Soñé que ganabas la Copa... ven a dormir.', 'Ho sognato che vincevi la Coppa... vieni a dormire.', 'J’ai rêvé que tu gagnais la Coupe... viens dormir.')],
    },
    joao: {
      chegou: [X('E ELE ENTRA PELA PORTA! A torcida vai à loucura!|E ELA ENTRA PELA PORTA! A torcida vai à loucura!', 'AND IN THROUGH THE DOOR HE COMES! The crowd goes wild!|AND IN THROUGH THE DOOR SHE COMES! The crowd goes wild!', '¡Y ENTRA POR LA PUERTA! ¡La hinchada enloquece!|¡Y ENTRA POR LA PUERTA! ¡La hinchada enloquece!', 'ED ECCOLO CHE ENTRA DALLA PORTA! Il pubblico impazzisce!|ED ECCOLA CHE ENTRA DALLA PORTA! Il pubblico impazzisce!', 'ET IL FRANCHIT LA PORTE ! La foule est en délire !|ET ELLE FRANCHIT LA PORTE ! La foule est en délire !'),
        X('Chegou o craque da casa! Bora, conta tudo do dia.|Chegou a craque da casa! Bora, conta tudo do dia.', 'The star of the house is here! Come on, tell me about your day.|The star of the house is here! Come on, tell me about your day.', '¡Llegó el crack de la casa! Dale, cuéntame todo del día.|¡Llegó la crack de la casa! Dale, cuéntame todo del día.', 'È arrivato il fuoriclasse di casa! Dai, raccontami la giornata.|È arrivata la fuoriclasse di casa! Dai, raccontami la giornata.', 'Voilà la star de la maison ! Allez, raconte-moi ta journée.|Voilà la star de la maison ! Allez, raconte-moi ta journée.'),
        X('Opa! Tava treinando a narração de você entrando em casa. Ficou boa.', 'Hey! I was practicing the commentary of you walking in. It came out great.', '¡Epa! Estaba practicando el relato de tu entrada a casa. Quedó bueno.', 'Ehi! Stavo provando la telecronaca del tuo ingresso in casa. È venuta bene.', 'Oh ! Je m’entraînais à commenter ton entrée dans la maison. C’était pas mal.')],
      imob: [X('Plantão urgente: a imobiliária chama você para resolver um problema no ponto!', 'Breaking news: the agency is calling you to fix a problem at the place!', 'Último momento: ¡la inmobiliaria te llama para resolver un problema en el local!', 'Edizione straordinaria: l’agenzia ti chiama per risolvere un problema al locale!', 'Flash spécial : l’agence t’appelle pour régler un problème au local !'),
        X('Atenção, ouvinte: tem pendência na imobiliária. Repito: tem pendência!', 'Attention, listeners: there’s something pending at the agency. I repeat: something pending!', 'Atención, oyente: hay algo pendiente en la inmobiliaria. Repito: ¡hay algo pendiente!', 'Attenzione, ascoltatori: c’è una questione in sospeso all’agenzia. Ripeto: in sospeso!', 'Attention, chers auditeurs : il y a une affaire en attente à l’agence. Je répète : en attente !')],
      dela: [X('Problema no bar! A transmissão quase saiu do ar. Bora na imobiliária?', 'Trouble at the bar! The broadcast nearly went off the air. Shall we go to the agency?', '¡Problema en el bar! La transmisión casi sale del aire. ¿Vamos a la inmobiliaria?', 'Problema al bar! La trasmissione è quasi andata fuori onda. Andiamo all’agenzia?', 'Problème au bar ! L’émission a failli être coupée. On va à l’agence ?'),
        X('O bar tá pedindo socorro. Passa na imobiliária e me salva?', 'The bar is crying for help. Stop by the agency and save me?', 'El bar está pidiendo auxilio. ¿Pasas por la inmobiliaria y me salvas?', 'Il bar chiede aiuto. Passi dall’agenzia e mi salvi?', 'Le bar appelle au secours. Tu passes à l’agence me sauver ?')],
      sono: [X('E o jogo... termina... empatado... zzz...', 'And the match... ends... in a draw... zzz...', 'Y el partido... termina... empatado... zzz...', 'E la partita... finisce... in pareggio... zzz...', 'Et le match... se termine... sur un nul... zzz...')],
    },
    cadu: {
      chegou: [X('Oi. Eu... anotei a hora que você ia chegar. Quase acertei.', 'Hi. I... wrote down what time you’d be home. Almost got it right.', 'Hola. Yo... anoté a qué hora llegabas. Casi acierto.', 'Ciao. Io... mi ero segnato l’ora del tuo arrivo. Ci sono andato vicino.', 'Salut. J’avais... noté l’heure où tu rentrerais. Presque bon.'),
        X('Chegou. Arrumei a estante por cor. Depois você vê.|Chegou. Arrumei a estante por cor. Depois você vê.', 'You’re back. I sorted the bookshelf by color. Have a look later.|You’re back. I sorted the bookshelf by color. Have a look later.', 'Llegaste. Ordené la estantería por color. Después la ves.|Llegaste. Ordené la estantería por color. Después la ves.', 'Sei tornato. Ho sistemato la libreria per colore. Poi la guardi.|Sei tornata. Ho sistemato la libreria per colore. Poi la guardi.', 'Te voilà. J’ai rangé l’étagère par couleur. Tu regarderas plus tard.|Te voilà. J’ai rangé l’étagère par couleur. Tu regarderas plus tard.'),
        X('Que bom que você chegou. Eu tava meio sem assunto com a parede.|Que bom que você chegou. Eu tava meio sem assunto com a parede.', 'Glad you’re home. I was running out of things to say to the wall.|Glad you’re home. I was running out of things to say to the wall.', 'Qué bueno que llegaste. Ya no tenía de qué hablar con la pared.|Qué bueno que llegaste. Ya no tenía de qué hablar con la pared.', 'Meno male che sei arrivato. Stavo finendo gli argomenti con il muro.|Meno male che sei arrivata. Stavo finendo gli argomenti con il muro.', 'Heureusement que tu es rentré. Je n’avais plus rien à dire au mur.|Heureusement que tu es rentrée. Je n’avais plus rien à dire au mur.')],
      imob: [X('Anotei aqui: a imobiliária ligou. Tem coisa pra resolver num ponto.', 'I wrote it down: the agency called. There’s something to sort out at one of the places.', 'Lo anoté: llamó la inmobiliaria. Hay algo para resolver en un local.', 'L’ho segnato: ha chiamato l’agenzia. C’è qualcosa da risolvere in un locale.', 'Je l’ai noté : l’agence a appelé. Il y a quelque chose à régler dans un local.'),
        X('Vi a mensagem da imobiliária. Fiz uma lista do que pode ser. Mas é melhor você ir ver.', 'I saw the agency’s message. I made a list of what it might be. But you’d better go see.', 'Vi el mensaje de la inmobiliaria. Hice una lista de lo que puede ser. Pero mejor ve a ver.', 'Ho visto il messaggio dell’agenzia. Ho fatto una lista di cosa può essere. Ma è meglio che tu vada a vedere.', 'J’ai vu le message de l’agence. J’ai fait une liste de ce que ça peut être. Mais va plutôt voir.')],
      dela: [X('Deu problema no mercado. Anotei tudo, mas preciso que você vá na imobiliária.', 'There’s a problem at the market. I wrote it all down, but I need you to go to the agency.', 'Hubo un problema en el mercado. Anoté todo, pero necesito que vayas a la inmobiliaria.', 'C’è un problema al market. Ho segnato tutto, ma ho bisogno che tu vada all’agenzia.', 'Il y a un souci à l’épicerie. J’ai tout noté, mais il faut que tu ailles à l’agence.'),
        X('O mercado tá com um problema. Eu não sei resolver sozinho. Me ajuda?', 'The market has a problem. I can’t fix it alone. Will you help?', 'El mercado tiene un problema. No sé resolverlo solo. ¿Me ayudas?', 'Il market ha un problema. Da solo non so risolverlo. Mi aiuti?', 'L’épicerie a un problème. Je ne sais pas le régler tout seul. Tu m’aides ?')],
      sono: [X('Boa noite. Deixei a sua água do lado da cama.', 'Good night. I left your water by the bed.', 'Buenas noches. Te dejé el agua al lado de la cama.', 'Buonanotte. Ti ho lasciato l’acqua accanto al letto.', 'Bonne nuit. J’ai laissé ton eau à côté du lit.')],
    },
    violeta: {
      chegou: [X('Chegou! Fiz uma piada o dia inteiro só para você. Aí esqueci o final.', 'You’re home! I worked on a joke for you all day. Then I forgot the ending.', '¡Llegaste! Preparé un chiste todo el día para ti. Y olvidé el final.', 'Eccoti! Ho preparato una battuta per te tutto il giorno. Poi ho scordato il finale.', 'Te voilà ! J’ai préparé une blague pour toi toute la journée. Et j’ai oublié la fin.'),
        X('Oi, meu raio de sol. Fala baixo que eu tenho uma reputação.', 'Hi, my ray of sunshine. Keep it down, I have a reputation.', 'Hola, mi rayo de sol. Habla bajo, que tengo una reputación.', 'Ciao, mio raggio di sole. Piano, ho una reputazione.', 'Salut, mon rayon de soleil. Moins fort, j’ai une réputation.'),
        X('Que bom que é você. Eu já estava conversando com a geladeira.', 'Glad it’s you. I was already talking to the fridge.', 'Qué bueno que eres tú. Ya estaba hablando con la heladera.', 'Meno male che sei tu. Stavo già parlando col frigo.', 'Contente que ce soit toi. Je parlais déjà au frigo.')],
      imob: [X('Ligaram da imobiliária. Disseram "problema". Eu disse "o meu ou o de vocês?".', 'The real estate office called. They said “problem.” I said “mine or yours?”', 'Llamaron de la inmobiliaria. Dijeron "problema". Yo dije "¿mío o de ustedes?".', 'Hanno chiamato dall’agenzia. Hanno detto “problema”. Io ho detto “mio o vostro?”.', 'L’agence a appelé. Ils ont dit « problème ». J’ai dit « le mien ou le vôtre ? ».'),
        X('Tem recado da imobiliária. A moça falou em tom de filme de terror. Vai lá ver.', 'There’s a message from the real estate office. She used her horror movie voice. Go check.', 'Hay recado de la inmobiliaria. La chica habló en tono de película de terror. Ve a ver.', 'C’è un messaggio dell’agenzia. La ragazza parlava come in un film horror. Vai a vedere.', 'Message de l’agence. La dame parlait comme dans un film d’horreur. Va voir.')],
      dela: [X('Deu ruim no estúdio, e não é piada, porque eu teria caprichado mais. Passa na imobiliária?', 'Trouble at the studio, and it’s not a joke, I’d have made it funnier. Can you go by the real estate office?', 'Problemas en el estudio, y no es chiste, me habría salido mejor. ¿Pasas por la inmobiliaria?', 'Guai allo studio, e non è una battuta, l’avrei fatta meglio. Passi in agenzia?', 'Souci au studio, et ce n’est pas une blague, je l’aurais mieux écrite. Tu passes à l’agence ?'),
        X('O estúdio está com um problema que nem o Osvaldo resolve. Me ajuda lá na imobiliária?', 'The studio has a problem not even Osvaldo can fix. Help me out at the real estate office?', 'El estudio tiene un problema que ni Osvaldo resuelve. ¿Me ayudas en la inmobiliaria?', 'Lo studio ha un problema che nemmeno Osvaldo risolve. Mi aiuti in agenzia?', 'Le studio a un problème que même Osvaldo ne règle pas. Tu m’aides à l’agence ?')],
      sono: [X('Boa noite. Se ouvir um barulho, sou eu rindo de uma piada de terça.', 'Good night. If you hear a noise, it’s me laughing at Tuesday’s joke.', 'Buenas noches. Si oyes un ruido, soy yo riéndome de un chiste del martes.', 'Buonanotte. Se senti un rumore, sono io che rido di una battuta di martedì.', 'Bonne nuit. Si tu entends un bruit, c’est moi qui ris d’une blague de mardi.')],
    },
    indigo: {
      chegou: [X('Bem-vindo de volta. O casaco, por favor. Eu penduro.|Bem-vinda de volta. O casaco, por favor. Eu penduro.', 'Welcome home. Your coat, please. I’ll hang it.|Welcome home. Your coat, please. I’ll hang it.', 'Bienvenido a casa. El abrigo, por favor. Yo lo cuelgo.|Bienvenida a casa. El abrigo, por favor. Yo lo cuelgo.', 'Bentornato. Il cappotto, prego. Lo appendo io.|Bentornata. Il cappotto, prego. Lo appendo io.', 'Bon retour. Ton manteau, s’il te plaît. Je l’accroche.|Bon retour. Ton manteau, s’il te plaît. Je l’accroche.'),
        X('Chegou na melhor parte do disco. Senta aqui um instante.', 'You’re just in time for the best part of the record. Sit here a moment.', 'Llegaste a la mejor parte del disco. Siéntate un instante.', 'Arrivi alla parte più bella del disco. Siediti un attimo.', 'Tu arrives au plus beau passage du disque. Assieds-toi un instant.'),
        X('Você está com barro na barra. Gosto. Parece um quadro.', 'There’s mud on your hem. I like it. It looks like a painting.', 'Tienes barro en el dobladillo. Me gusta. Parece un cuadro.', 'Hai del fango sull’orlo. Mi piace. Sembra un quadro.', 'Tu as de la boue sur l’ourlet. J’aime bien. On dirait un tableau.')],
      imob: [X('A imobiliária deixou recado. Com três erros de concordância e um problema de verdade.', 'The real estate office left a message. Three grammar mistakes and one real problem.', 'La inmobiliaria dejó recado. Tres errores de gramática y un problema real.', 'L’agenzia ha lasciato un messaggio. Tre errori di grammatica e un problema vero.', 'L’agence a laissé un message. Trois fautes de grammaire et un vrai problème.'),
        X('Ligaram a respeito de um dos seus pontos. Sugiro resolver antes que vire remendo.', 'They called about one of your properties. I suggest fixing it before it needs a patch.', 'Llamaron por uno de tus locales. Sugiero resolverlo antes de que haga falta un parche.', 'Hanno chiamato per uno dei tuoi locali. Consiglio di risolvere prima che serva una toppa.', 'Ils ont appelé pour un de tes locaux. Je suggère de régler ça avant le rafistolage.')],
      dela: [X('Houve um contratempo na loja. Eu tentei resolver com chá. Preciso de você na imobiliária.', 'There’s been a setback at the shop. I tried fixing it with tea. I need you at the real estate office.', 'Hubo un contratiempo en la tienda. Intenté resolverlo con té. Te necesito en la inmobiliaria.', 'C’è stato un contrattempo in negozio. Ho provato a risolvere col tè. Mi servi in agenzia.', 'Il y a eu un contretemps à la boutique. J’ai essayé le thé. J’ai besoin de toi à l’agence.'),
        X('A loja está com um problema que não se resolve com agulha. Você passa na imobiliária?', 'The shop has a problem a needle won’t fix. Could you go by the real estate office?', 'La tienda tiene un problema que no se arregla con aguja. ¿Pasas por la inmobiliaria?', 'Il negozio ha un problema che non si risolve con l’ago. Passi in agenzia?', 'La boutique a un souci qu’une aiguille ne règle pas. Tu passes à l’agence ?')],
      sono: [X('Boa noite. Separei a sua roupa de amanhã. Está em cima da cadeira, em ordem de batalha.', 'Good night. I laid out your clothes for tomorrow. On the chair, in battle order.', 'Buenas noches. Preparé tu ropa de mañana. En la silla, en orden de batalla.', 'Buonanotte. Ho preparato i tuoi vestiti di domani. Sulla sedia, in ordine di battaglia.', 'Bonne nuit. J’ai préparé tes vêtements pour demain. Sur la chaise, en ordre de bataille.')],
    },
    breno: {
      chegou: [X('Chegou! Fecha os olhos. ...Tá, eu só arrumei a casa. Mas arrumei tudo!', 'You’re home! Close your eyes. ...Okay, I just cleaned. But I cleaned everything!', '¡Llegaste! Cierra los ojos. ...Bueno, solo ordené. ¡Pero ordené todo!', 'Eccoti! Chiudi gli occhi. ...Ok, ho solo riordinato. Ma ho riordinato tutto!', 'Te voilà ! Ferme les yeux. ...Bon, j’ai juste rangé. Mais j’ai tout rangé !'),
        X('E aí, campeã. Dormiu bem, treinou bem, comeu bem? Não nessa ordem. Vem cá.', 'Hey, champ. Slept well, trained well, ate well? Not in that order. Come here.', '¿Qué tal, campeona? ¿Dormiste, entrenaste y comiste bien? No en ese orden. Ven.', 'Ehi, campionessa. Hai dormito, ti sei allenata, hai mangiato? Non in quest’ordine. Vieni qui.', 'Salut, championne. Bien dormi, bien entraînée, bien mangé ? Pas dans cet ordre. Viens là.'),
        X('Desliguei as três telas quando ouvi a chave. Recorde pessoal.', 'I turned off all three screens when I heard the key. Personal best.', 'Apagué las tres pantallas cuando oí la llave. Récord personal.', 'Ho spento i tre schermi appena ho sentito la chiave. Record personale.', 'J’ai éteint les trois écrans en entendant la clé. Record personnel.')],
      imob: [X('A imobiliária ligou. Eu ia dar uma palestra, mas só anotei o recado. Evolução.', 'The real estate office called. I almost gave a lecture, but I just took the message. Growth.', 'Llamó la inmobiliaria. Iba a dar una charla, pero solo anoté el recado. Evolución.', 'Ha chiamato l’agenzia. Stavo per fare una lezione, ma ho solo preso nota. Evoluzione.', 'L’agence a appelé. J’allais faire un discours, mais j’ai juste noté. Je progresse.'),
        X('Tem pendência num dos seus pontos. Imóvel é igual joelho: se ignorar, piora.', 'There’s an issue at one of your properties. Property’s like a knee: ignore it and it gets worse.', 'Hay un pendiente en un local tuyo. Un inmueble es como la rodilla: si lo ignoras, empeora.', 'C’è una questione in un tuo locale. Un immobile è come il ginocchio: se lo ignori, peggiora.', 'Il y a un souci dans un de tes locaux. L’immobilier, c’est comme le genou : si tu l’ignores, ça empire.')],
      dela: [X('Deu problema na escola. O velho Breno ia dizer que está tudo sob controle. Não está. Me ajuda na imobiliária?', 'There’s trouble at the school. Old Breno would say it’s under control. It isn’t. Help me at the real estate office?', 'Hay un problema en la escuela. El viejo Breno diría que está controlado. No lo está. ¿Me ayudas en la inmobiliaria?', 'C’è un problema a scuola. Il vecchio Breno direbbe che è sotto controllo. Non lo è. Mi aiuti in agenzia?', 'Souci à l’école. L’ancien Breno dirait que tout est sous contrôle. Non. Tu m’aides à l’agence ?'),
        X('A escola está com uma pendência e eu fiz a conta três vezes. Passa lá na imobiliária por mim?', 'The school has an issue and I ran the numbers three times. Can you go by the real estate office?', 'La escuela tiene un pendiente e hice la cuenta tres veces. ¿Pasas por la inmobiliaria?', 'La scuola ha una questione aperta e ho rifatto i conti tre volte. Passi tu in agenzia?', 'L’école a un souci et j’ai refait le calcul trois fois. Tu passes à l’agence pour moi ?')],
      sono: [X('Vai dormir você. Eu fico aqui olhando o teto. O cavalo ainda está lá.', 'You go to sleep. I’ll stay here looking at the ceiling. The horse is still there.', 'Duerme tú. Yo me quedo mirando el techo. El caballo sigue ahí.', 'Dormi tu. Io resto a guardare il soffitto. Il cavallo c’è ancora.', 'Dors, toi. Moi je regarde le plafond. Le cheval est toujours là.')],
    },
  };

  function criar(C) {
    // C = { api, dd, mt, sentarEm, emPe, fora, aqui, t (o formatador com o gênero do jogador), falar(id) (falasPar.js), painel() (um painel na tela), pendImob() (as pendências dos imóveis) }
    const api = C.api, S = () => api.S();
    const P = { A: null, R: null, par: null, nav: null, canto: '', alvo: null, rota: null, assento: null, espera: 0, tRefaz: 0, o: null, fora: false, saindo: false, livreT: 0 };
    // (8.0.15) o trabalho: o expediente de hoje e se ela/ele está fora agora (null ou { volta, onde })
    const aqui = (im) => (C.aqui ? C.aqui(im) : !im.cidade);   // (8.0.29) o imóvel é da cidade onde mora (o metropole.js compara as cidades; saves antigos guardavam a chave do clube)
    const presente = (id) => { const m = C.mt ? C.mt() : null; return !!(m && Array.isArray(m.imoveis) && m.imoveis.some((im) => im && im.par === id && aqui(im))); };   // (8.0.29) só o negócio DAQUI (da cidade onde mora)
    const longe = (id) => { const m = C.mt ? C.mt() : null; return !!(m && Array.isArray(m.imoveis) && m.imoveis.some((im) => im && im.par === id && !aqui(im))); };   // (8.0.29) o negócio ficou em outra cidade, com gerente
    function trabDe(id) { if (C.semTrab && C.semTrab(id)) return null;   // (8.0.58) grávida (depois de contar) e nos 4 meses depois do parto: fica em casa (familia.js)
      const p = presente(id); if (!p && (longe(id) || (C.fora && C.fora()))) return null;   // (8.0.29) vive do lucro do negócio (com gerente) / fora do Brasil não dá para ir ao emprego da cidadezinha
      const W = (p ? TRAB_P : TRAB)[id]; return W ? Object.assign({ via: p ? VIA_P : VIA, presente: p }, W) : null; }
    function ausencia(id, dia, h) {
      const W = trabDe(id); if (!W) return null;
      { const m = C.mt ? C.mt() : null, F = m && m.folgaPar; if (F && F.id === id && (F.dia === dia || (F.dia + 1 === dia && F.ate < 12 && h < F.ate))) return null; }   // (8.0.15) faltou hoje: saiu com o jogador no horário do trabalho
      const ds = ((((dia || 1) - 1) % 7) + 7) % 7, a = W.h0 - W.via, b = W.h1 + W.via;
      if (W.dias.indexOf(ds) >= 0 && h >= a && h < Math.min(24, b)) return { volta: b > 24 ? b - 24 : b, onde: W.onde };
      if (b > 24 && W.dias.indexOf((ds + 6) % 7) >= 0 && h < b - 24) return { volta: b - 24, onde: W.onde, ontem: true };   // (o expediente que passa da meia-noite)
      return null;
    }
    const ausente = (id) => { const d = C.dd(); if (P.par && P.par.vis) return P.par.indo ? { volta: 99, onde: '' } : null; return id ? ausencia(id, d.dia, d.hora) : null; };
    // (8.0.15, revisor de rotinas) chegou em casa junto com o jogador no horário do trabalho: falta hoje (não some ao entrar)
    function folga(id) { const d = C.dd(), au = ausente(id), m = C.mt ? C.mt() : null; if (au && m) m.folgaPar = { id, dia: au.ontem ? d.dia - 1 : d.dia, ate: au.volta }; }   // (o resto do turno de ontem, depois da meia-noite: a folga é de ontem, não apaga o turno de hoje)
    const fmt = (k, ...a) => { let s = C.t ? C.t(k) : T(k); a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };   // (8.0.46) C.t: a forma do gênero de quem joga
    const pk = (L) => L[Math.floor(Math.random() * L.length)];
    function dizer(txt) { try { if (api.balao && P.A && txt) api.balao(P.A, P.par.nome, txt, { gesto: true, parar: C.painel || null }); } catch (e) { /* sem balão */ } }
    // (8.0.46) AS FALAS SOLTAS EM CASA: recebe o jogador (uma vez por entrada; não repete se ele saiu e voltou em menos de meia hora),
    //   puxa assunto de 50 a 80 s (só com ele perto, no modo livre e sem painel na tela) e diz boa-noite da cama (uma vez por noite)
    const minDia = () => { const d = C.dd(); return (d.dia | 0) * 1440 + Math.round((d.hora || 0) * 60); };
    const FL = { ultSaud: -1e9, sonoDia: -1 };
    const listaDe = (k) => { const F = FALA[P.par && P.par.id] || FALA.lucia; return F[k] || []; };
    const doNegocio = () => { try { const L = C.pendImob ? C.pendImob() : []; return { meu: L.some((x) => x.par === P.par.id && !x.bom), algum: L.some((x) => !x.bom) }; } catch (e) { return { meu: false, algum: false }; } };   // (só problema; oportunidade não vira "deu problema")
    function falaDe(k) { const L = listaDe(k); if (!L.length) return ''; const ult = FL['u' + k]; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === ult) i = (i + 1) % L.length; FL['u' + k] = i; return fmt(L[i]); }
    function saudar() {
      if (P.par.vis) { dizer(P.par.fala('chegou')); return; }
      const FM = window.FutebolJS._festasMetro, fst = FM ? FM.par(P.par.id) : null; if (fst) { dizer(fst); return; }   // (8.11.0) no feriado, a primeira saudação do dia é sobre ele (festasMetro.js)
      const ng = doNegocio(); let txt = '';
      const cedo = minDia() - (FL.ultImob || -1e9) < 180;   // (a mesma pendência não é lembrada em toda entrada: no máximo a cada 3 h de jogo)
      if (!cedo && ng.meu) txt = falaDe('dela'); else if (!cedo && ng.algum && Math.random() < 0.6) txt = falaDe('imob');
      FL.lembrou = !!txt; if (txt) FL.ultImob = minDia();
      if (!txt && C.falar && Math.random() < 0.5) txt = C.falar(P.par.id);
      dizer(txt || falaDe('chegou'));
    }
    function puxarAssunto() {
      if (P.par.vis) { P.tPapo = 18 + Math.random() * 10; dizer(P.par.fala('')); return; }   // (a visita fala mais: fica pouco tempo)
      const ng = doNegocio(); let txt = ''; const lembrou = FL.lembrou; FL.lembrou = false;   // (a imobiliária não vira assunto duas vezes seguidas)
      if (!lembrou && ng.meu && Math.random() < 0.3) txt = falaDe('dela'); else if (!lembrou && ng.algum && Math.random() < 0.2) txt = falaDe('imob');
      if (txt) { FL.lembrou = true; FL.ultImob = minDia(); } else if (C.falar) txt = C.falar(P.par.id);
      dizer(txt);
    }
    function falasCasa(dt, J) {
      const A = P.A; if (!A || P.fora || P.saindo || !P.par) return;
      const perto = Math.hypot(J.x - A.x, J.z - A.z), painel = C.painel ? C.painel() : false;
      const Lm = (S().dentro && S().dentro.lim) || null, diag = Lm ? Math.hypot(Lm.x1 - Lm.x0, Lm.z1 - Lm.z0) : 0, lSaud = Math.max(9, diag * 0.7), lPapo = Math.max(6, diag * 0.5);   // (8.0.53, bug do Herick: "na mini mansão ela nunca fala") a distância para falar acompanha o tamanho da casa: na mini mansão (18 m) ela quase nunca ficava a menos de 6 m
      if (A.deitado) { P.tSaud = 0; const d = C.dd(), noite = (d.hora || 0) < 12 ? (d.dia | 0) - 1 : d.dia | 0; if (FL.sonoDia !== noite && perto < 2.6 && !painel && P.livreT > 2) { FL.sonoDia = noite; dizer(P.par.vis ? P.par.fala('sono') : falaDe('sono')); } return; }   // (uma vez por noite: depois da meia-noite ainda é a mesma noite)
      if (P.tSaud > 0 && P.tEnt > 8) P.tSaud = 0;   // (a recepção é da entrada: depois de dormir ou de ela voltar com ele dormindo, não sai "você chegou")
      if (P.tSaud > 0 && (P.tSaud -= dt) <= 0) { if (painel || perto > lSaud) P.tSaud = 1.2; else { FL.ultSaud = minDia(); saudar(); } }
      if (P.tPapo > 0 && (P.tPapo -= dt) <= 0) { if (painel || perto > lPapo) P.tPapo = 5; else { P.tPapo = 50 + Math.random() * 30; puxarAssunto(); } }
    }
    function sumir() { P.tSaud = 0; const A = P.A; largar(A); P.rota = null; P.alvo = null; P.canto = ''; P.saindo = false; P.fora = true; try { api.sumirV(A); } catch (e) { A.x = 0; A.z = -500; } if (P.par && P.par.vis && C.visitaFoi) C.visitaFoi(); }
    function voltar(daPorta) {
      const A = P.A, sd = P.R.saida || { x: 0, z: 0 }; P.fora = false; P.canto = ''; P.voltouH = C.dd().hora; P.voltouDia = C.dd().dia;   // (a conversa da volta do trabalho: falasPar.js)
      if (daPorta) { const J = S().jog, cand = [[0, -0.6], [1.0, -0.7], [-1.0, -0.7], [0, -1.6], [1.3, -1.5], [-1.3, -1.5]].map(([dx, dz]) => (P.nav ? P.nav.pontoLivre(sd.x + dx, sd.z + dz) : null) || { x: sd.x + dx, z: sd.z + dz }), q = cand.find((c) => !J || Math.hypot(c.x - J.x, c.z - J.z) > 1.2) || cand.reduce((a, c) => (!J || Math.hypot(c.x - J.x, c.z - J.z) > Math.hypot(a.x - J.x, a.z - J.z) ? c : a)); try { api.surgirV(A, q.x, q.z, NORTE); } catch (e) { A.x = q.x; A.z = q.z; } dizer(fmt(pk(TXC.chega))); P.tSaud = 0; P.tPapo = 30 + Math.random() * 15; }   // (entra pela porta sem nascer em cima do jogador)
      else { try { api.surgirV(A, A.x, A.z, A.yaw); } catch (e) { /* nada */ } irPara(cantoAgora(C.dd().hora), true); }
    }

    // ---- as poses de cada canto (por cima da pose normal)
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, c); };
    function poseCoz(A, m) { const t = (A.t || 0); for (const [b, s] of [[m.bracoE, -1], [m.bracoD, 1]]) braco(b, 0.95 + Math.sin(t * 5 + s) * 0.1, s * 0.22, 0.5); if (m.cabecaLigada) usarCabeca(m, -0.2); }   // as mãos na bancada (mexendo)
    function poseCel(A, m) { braco(m.bracoD, 1.05, 0.3, 1.45); braco(m.bracoE, 0.7, -0.3, 1.2); if (typeof usarCabeca === 'function') usarCabeca(m, -0.22); }   // sentado olhando o celular (as duas mãos na frente do peito)
    function poseAlonga(A, m) { const t = (A.t || 0), k = Math.sin(t * 1.3); braco(m.bracoE, 2.9 + k * 0.08, 0.25 + k * 0.1, 0); braco(m.bracoD, 2.9 - k * 0.08, -0.25 + k * 0.1, 0); m.corpo.rotation.x = k * 0.12; }   // alongando, os braços para cima, inclinando de um lado para o outro
    function poseTv(A, m) { const t = (A.t || 0); braco(m.bracoD, 0.9 + Math.max(0, Math.sin(t * 2.2)) * 0.5, 0.2, 0.9); braco(m.bracoE, 0.45, -0.3, 0.6); }   // no sofá, gesticulando com a TV

    function cantoAgora(h) { if (P.par.vis) return ['sofa', 'livre', 'mesa'][Math.floor((h || 0) * 1.4) % 3];   // (8.1.10) a visita passeia: o sofá, a sala, a mesa (na cama, só quando ele chama)
      const L = DIA.find((q) => h < q[0]) || DIA[DIA.length - 1]; let c = L[1]; if (c === 'canto1' || c === 'canto2') c = (CANTO[P.par.id] || CANTO.lucia)[c === 'canto1' ? 0 : 1]; return c; }
    function assentoDe(tipo) {
      // (8.0.24, pedido do Herick) os assentos de VERDADE da sala (S().assentos: cópias feitas pelo entrarEm, as que o jogador usa e marca);
      //   o P.R.assentos é a lista crua da planta: marcar ocupado nela não impedia o jogador de sentar em cima de quem já estava sentado
      const s0 = S(), Ls = s0 && s0.dentro && s0.assentos && s0.assentos.length ? s0.assentos : P.R.assentos;
      const L = (Ls || []).filter((a) => (tipo === 'sofa' ? a.tipo === 'sofa' : a.tipo !== 'sofa') && (!a.ocupado || a.ocupado === P.A));
      if (!L.length) return null; const J = S().jog;
      return L.reduce((m, a) => { const d = Math.hypot(a.x - J.x, a.z - J.z); return !m || d > m.d ? { a, d } : m; }, null).a;   // o mais longe do jogador (não senta em cima de onde ele está indo)
    }
    // o destino de um canto: { x, z (onde chega em pé), fim(A) (o que faz ao chegar) }
    function destino(c) {
      const K = P.R.mtCasaPar || {};
      if (c === 'sofa' || c === 'mesa') {
        const a = assentoDe(c); if (!a) return destino('livre');
        a.ocupado = P.A; P.assento = a;   // reservado já na escolha: o jogador não senta nele enquanto ela/ele anda até lá
        const fx = a.fx || 0, fz = a.fz || 0, q = P.nav ? P.nav.pontoLivre(a.x + fx * 0.62, a.z + fz * 0.62) : { x: a.x + fx * 0.62, z: a.z + fz * 0.62 };
        return { x: q.x, z: q.z, fim: (A) => {
          if (a.ocupado && a.ocupado !== A) { const D2 = destino(c); P.alvo = D2; P.rota = P.nav ? P.nav.caminho(A.x, A.z, D2.x, D2.z) || [{ x: D2.x, z: D2.z }] : [{ x: D2.x, z: D2.z }]; return; }   // (alguém sentou: procura outro)
          a.ocupado = A; P.assento = a; C.sentarEm(A, a.x, a.z, a.h || 0.5, yawPara(fx, fz)); A.poseFn = c === 'mesa' ? poseCel : P.par.id === 'joao' ? poseTv : null; if (!A.poseFn) A.poseFn = () => {}; } };
      }
      if (c === 'coz' && K.coz) { const q = P.nav ? P.nav.pontoLivre(K.coz[0], K.coz[1]) : { x: K.coz[0], z: K.coz[1] }; return { x: q.x, z: q.z, fim: (A) => { A.yawAlvo = NORTE; A.poseFn = poseCoz; } }; }
      if (c === 'cama' && K.cama) {
        const q = P.nav ? P.nav.pontoLivre(K.cama[0] + 0.55, K.cama[1] + 0.9) : { x: K.cama[0] + 0.55, z: K.cama[1] + 0.9 };
        return { x: q.x, z: q.z, fim: (A) => { A.poseFn = null; A.sentado = true; A.deitado = true; A.x = K.cama[0]; A.z = K.cama[1]; A.y = 0.28; A.yaw = A.yawAlvo = SUL; A.andando = false; cobertor(true); }, dorme: true };   // (8.0.17) o deitado do motor da cidade (A = o meio do corpo, a raiz 0,8 m para o pé): a raiz a 0,57 m, logo acima do colchão (0,48). Antes A.y 0,46 deixava o corpo flutuando por cima da colcha   // deitado: a cabeça no travesseiro (norte). sentado também: a cidade não puxa o y para o chão
      }
      // livre: um ponto aberto no meio da sala (longe dos móveis), alongando
      const L = P.R.lim || { x0: -3, x1: 3, z0: -3, z1: 3 }, cx = (L.x0 + L.x1) / 2 + (L.x1 - L.x0) * 0.12, cz = (L.z0 + L.z1) / 2 + 0.4;
      const q = P.nav ? P.nav.pontoLivre(cx, cz) : { x: cx, z: cz };
      return { x: q.x, z: q.z, fim: (A) => { A.yawAlvo = SUL; A.poseFn = poseAlonga; } };
    }
    // (8.0.12, revisor-cenas-3d) dormindo: coberto do peito aos pés (uma caixa só, criada na primeira noite e escondida de dia)
    function cobertor(on) {
      const K = P.R && P.R.mtCasaPar; if (!K || !K.cama) return;
      if (on && !P.cob) { const G = new api.Geo(), cor = K.colcha || '#e8e0cc'; const W = K.cobW || 1.1; G.box(W, 0.48, 0.7, cor, 0, 0, -0.4); G.box(W, 0.45, 0.8, cor, 0, 0, 0.3); G.box(W + 0.02, 0.05, 0.16, '#f4f2ec', 0, 0.47, -0.68); P.cob = G.malha(api.MAT); P.cob.position.set(K.cobX != null ? K.cobX : K.cama[0], 0.48, K.cama[1] + 0.25); P.R.grupo.add(P.cob); }   // o peito um pouco mais alto que as pernas (a dobra branca em cima); as duas partes altas o bastante para cobrir os pés deitados
      if (P.cob) P.cob.visible = !!on;
    }
    // levanta do canto atual (sai da cadeira, da cama) e para de fazer a pose
    function largar(A) {
      if (P.assento) { if (P.assento.ocupado === A) P.assento.ocupado = null; P.assento = null; }
      if (A.deitado) { cobertor(false); A.deitado = false; A.sentado = false; A.y = 0; const K = P.R.mtCasaPar || {}; if (K.cama) { const q = P.nav ? P.nav.pontoLivre(K.cama[0] + 0.55, K.cama[1] + 0.9) : null; A.x = q ? q.x : K.cama[0] + 0.55; A.z = q ? q.z : K.cama[1] + 0.9; } }
      if (A.sentado) { const ax = A.x, az = A.z, fx = Math.cos(A.yaw), fz = -Math.sin(A.yaw); C.emPe(A, ax + fx * 0.55, az + fz * 0.55, A.yaw); }
      A.poseFn = null; if (A.m && A.m.corpo) { A.m.corpo.rotation.x = 0; A.m.corpo.rotation.z = 0; }
      for (const b of [A.m.bracoE, A.m.bracoD]) { b.rotation.set(0, 0, 0); if (typeof usarCotovelo === 'function') usarCotovelo(b, 0, 0); }
      if (typeof usarCabeca === 'function') usarCabeca(A.m, 0);
    }
    function irPara(c, logo) {
      const A = P.A; P.canto = c; largar(A); const D = destino(c); P.alvo = D; P.espera = 0; P.tRefaz = 0;
      if (logo || !P.nav) { C.emPe(A, D.x, D.z, A.yaw); P.rota = null; D.fim(A); P.alvo = null; return; }   // (ao entrar: já está lá)
      P.rota = P.nav.caminho(A.x, A.z, D.x, D.z) || [{ x: D.x, z: D.z }];
    }

    function entrar(R, A, par, o) {
      sair(); if (!R || !A || !par) return;
      P.R = R; P.A = A; P.par = par; P.o = o || {}; P.nav = P.o.nav || null;
      A.tipo = 'casaPar'; A.vel = 1.15;
      P.fora = false; P.saindo = false; P.livreT = 0;
      if (par.vis) { const J = S().jog, q = (P.nav && P.nav.pontoLivre(J.x + 0.95, J.z - 0.35)) || { x: J.x + 0.95, z: J.z - 0.35 }; C.emPe(A, q.x, q.z, NORTE); irPara(cantoAgora(C.dd().hora), false); }   // (8.1.10) a visita entra com ele, do lado, e vai andando até o canto
      else if (ausente(par.id)) sumir(); else irPara(cantoAgora(C.dd().hora), true);   // (8.0.15) no trabalho: a casa está sem ela/ele
      P.tEnt = 0; P.tSaud = par.vis || minDia() - FL.ultSaud > 30 ? 1.6 : 0; P.tPapo = par.vis ? 14 : 40 + Math.random() * 15;   // (8.0.46) a recepção e o primeiro assunto
      R.alvosVivos = (v) => { const s = S(); if (!P.A || s.modo !== 'livre' || P.A.deitado || P.fora || P.saindo) return; v.push({ x: P.A.x, z: P.A.z + 0.7, r: 1.2, txt: P.o.txt, y: P.A.sentado ? 1.9 : 2.4, fn: P.o.falar }); };
    }
    function sair() {
      if (P.A) { try { largar(P.A); } catch (e) { /* já saiu */ } }
      if (P.cob) { if (P.cob.parent) P.cob.parent.remove(P.cob); try { P.cob.geometry.dispose(); } catch (e) { /* nada */ } P.cob = null; }
      if (P.R && P.R.alvosVivos) P.R.alvosVivos = null;
      P.A = null; P.R = null; P.par = null; P.nav = null; P.rota = null; P.alvo = null; P.assento = null; P.canto = ''; P.fora = false; P.saindo = false;
    }
    function tick(dt) {
      const A = P.A, s = S(); if (!A || !s || !s.jog) return; A.t = (A.t || 0) + dt; P.tEnt = (P.tEnt || 0) + dt;
      if (P.preso) { A.andando = false; return; }   // (8.0.50) numa cena da casa (casaVida.js): quem manda é a cena
      if (s.modo !== 'livre') { A.andando = false; P.livreT = 0; return; }   // numa cena (conversando, dormindo): fica onde está
      P.livreT += dt; const J = s.jog;
      // (8.0.15) o trabalho: na hora de ir, levanta, anda até a porta e some (com uma fala); na volta, entra pela porta. Se a hora chegou
      //   enquanto o jogador dormia ou acabou de entrar (menos de 0,6 s livre), já está fora / já voltou, sem a caminhada.
      const au = ausente(P.par.id);
      if (au && !P.fora && !P.saindo) {
        if (P.livreT < 0.6) { sumir(); return; }
        largar(A); const sd0 = P.R.saida || { x: A.x, z: A.z }, sd = Math.hypot(sd0.x - J.x, sd0.z - J.z) > 1.1 ? sd0 : [[1.2, 0], [-1.2, 0], [1.2, -0.6], [-1.2, -0.6]].map(([dx, dz]) => (P.nav ? P.nav.pontoLivre(sd0.x + dx, sd0.z + dz) : null) || { x: sd0.x + dx, z: sd0.z + dz }).reduce((a, c) => (Math.hypot(c.x - J.x, c.z - J.z) > Math.hypot(a.x - J.x, a.z - J.z) ? c : a)); P.saindo = true; P.canto = 'saida'; P.alvo = { x: sd.x, z: sd.z, fim: () => sumir() };   // (o jogador em cima do tapete da porta: sai pelo lado dele, sem encostar)
        P.rota = P.nav ? P.nav.caminho(A.x, A.z, sd.x, sd.z, { x: J.x, z: J.z, r: 0.9 }) || P.nav.caminho(A.x, A.z, sd.x, sd.z) || [{ x: sd.x, z: sd.z }] : [{ x: sd.x, z: sd.z }]; dizer(P.par.vis ? P.par.fala('tchau') : fmt(pk(TXC.sai), api.fmtHora ? api.fmtHora(au.volta) : au.volta));   // (contorna o jogador: não passa por dentro dele)
      }
      if (P.saindo && !au) { P.saindo = false; P.rota = null; P.alvo = null; P.canto = ''; }   // (a hora pulou e o expediente acabou enquanto ela ia para a porta: fica)
      if (P.fora) { if (!au) voltar(P.livreT >= 0.6); return; }
      if (!P.saindo) falasCasa(dt, J);   // (8.0.46) as falas soltas no balão
      if (!P.saindo) { const c = cantoAgora(C.dd().hora); if (c !== P.canto) irPara(c, false); }
      if (P.rota && P.rota.length) {
        const p = P.rota[0], dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz), st = (A.vel || 1.15) * dt;
        const nx = A.x + dx / (d || 1) * Math.min(st, d), nz = A.z + dz / (d || 1) * Math.min(st, d);
        if (!J.sentado && Math.hypot(nx - J.x, nz - J.z) < (P.saindo ? 0.8 : 0.62)) {   // o jogador no caminho: espera um pouco e contorna
          A.andando = false; P.espera += dt; P.tRefaz -= dt;
          if (P.espera > 0.9 && P.tRefaz <= 0 && P.nav && P.alvo) { P.tRefaz = 0.6; const r2 = P.nav.caminho(A.x, A.z, P.alvo.x, P.alvo.z, { x: J.x, z: J.z, r: 0.7 }); if (r2) P.rota = r2; }
          return;
        }
        P.espera = 0;
        if (d <= st) { A.x = p.x; A.z = p.z; P.rota.shift(); } else { A.x = nx; A.z = nz; }
        A.yawAlvo = Math.atan2(-dz, dx); A.andando = true;
        if (!P.rota.length) { P.rota = null; A.andando = false; if (P.alvo) { const al = P.alvo; P.alvo = null; al.fim(A); } }   // (o fim pode refazer a rota: assento tomado)
        return;
      }
      A.andando = false;
      if (!A.sentado && !A.deitado && !A.poseFn && Math.hypot(J.x - A.x, J.z - A.z) < 2.2) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);   // parado sem fazer nada: olha para ele
    }
    const voltou = () => (P.voltouDia === C.dd().dia ? P.voltouH : null);
    // (8.0.50) AS CENAS DA CASA (casaVida.js: a cama, o banho, a TV, o guarda-roupa, a surpresa) pegam quem mora junto: disponivel() diz se
    //   ela/ele está em casa e de pé (nem no trabalho, nem saindo); prender(true) tira da rotina (levanta do canto, para de andar e de falar);
    //   prender(false) devolve à rotina (o canto da hora); deitar() põe do lado dela/dele da cama, coberto; trocarAtor(A) troca o boneco
    //   (a roupa nova do guarda-roupa)
    const disponivel = () => !!(P.A && P.par && !P.fora && !P.saindo && !ausente(P.par.id));
    function prender(on) {
      const A = P.A; if (!A) return; P.preso = !!on; P.rota = null; P.alvo = null; A.andando = false;
      if (on) { largar(A); A.tipo = 'cena'; } else { if (A.deitado) largar(A); A.tipo = 'casaPar'; A.rota = null; P.canto = ''; P.tSaud = 0; P.tPapo = 30 + Math.random() * 20; }
    }
    function deitar() { const A = P.A, K = P.R && P.R.mtCasaPar; if (!A || !K || !K.cama) return false; destino('cama').fim(A); return true; }
    function trocarAtor(A) { if (!A) return; P.A = A; A.tipo = P.preso ? 'cena' : 'casaPar'; A.vel = 1.15; }

    // ================================================================ (8.0.24, pedido do Herick) O GRÃO EM CASA: o gato da Lúcia tem vida própria
    //   Passeia pela casa (a grade de caminhos da casa: serve para as quatro plantas), sobe no sofá e dorme nele (o lugar fica reservado:
    //   ninguém senta em cima dele), come no potinho, dorme na caminha, vem se esfregar nas pernas do jogador. De noite, quase só dorme.
    //   O carinho (uma vez por dia, quem decide é o metropole.js): ele agacha do lado do gato (ou fica de pé, se o gato está no sofá).
    const GR = { G: null, R: null, nav: null, pl: [], a: null, ocup: false, sons: null };
    const rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];
    function graoEntrar(R, G, nav, o) {
      graoSair(); if (!R || !G) return; GR.G = G; GR.R = R; GR.nav = nav || null; GR.pl = []; GR.a = null; GR.ocup = false; GR.sons = (o && o.sons) || null;
      G.vel = 0.6; G.fase = G.fase || 0; G.rota = null; G.pulo = null; GR.pl = [{ t: 'fica', estado: G.estado, dur: rnd(6, 14) }];   // (começa como estava: na caminha)
    }
    function graoSair() { soltarSofa(); GR.G = null; GR.R = null; GR.nav = null; GR.pl = []; GR.ocup = false; }
    function soltarSofa() { const a = GR.a; if (a && a.ocupado === GR.G) a.ocupado = null; GR.a = null; }
    const cam = (x0, z0, x1, z1) => { const r = GR.nav ? GR.nav.caminho(x0, z0, x1, z1) : null; return r && r.length ? r : null; };
    const livre = (x, z) => (GR.nav ? GR.nav.pontoLivre(x, z) : { x, z });
    function sofasLivres() { const s0 = S(), L = (s0 && s0.assentos) || []; return L.filter((a) => a.tipo === 'sofa' && !a.ocupado && (a.h || 0.45) < 0.7); }
    // o plano: uma lista de passos { t: 'ir' (pts, vel, depois) | 'pula' (x, y, z, depois) | 'fica' (estado, dur, yaw) | 'sofa' (a: reserva) }
    function planoGrao() {
      const G = GR.G, R = GR.R, h = C.dd().hora, noite = h >= 21 || h < 7, J = S().jog, Lm = R.lim || { x0: -3, x1: 3, z0: -3, z1: 3 }, cama = R.mtGato, L = [];
      const desce = () => { if (G.y > 0.2) { const a = GR.a, fx = a ? a.fx || 0 : 0, fz = a ? a.fz || 0 : 1, q = livre(G.x + fx * 0.55, G.z + fz * 0.55) || { x: G.x, z: G.z + 0.5 }; L.push({ t: 'pula', x: q.x, y: 0, z: q.z, depois: 'senta', solta: true }); return q; } return { x: G.x, z: G.z }; };
      const p0 = desce(), irAte = (x, z, depois, vel) => { const r = cam(p0.x, p0.z, x, z); if (!r) return false; L.push({ t: 'ir', pts: r.concat([{ x, z }]), vel: vel || 0.6, depois: depois || 'senta' }); return true; };
      const op = Math.random(), sof = sofasLivres();
      if ((noite ? op < 0.35 : op < 0.28) && sof.length) {                // o sofá: sobe, deita e dorme
        const a = pick(sof), fx = a.fx || 0, fz = a.fz || 0, q = livre(a.x + fx * 0.6, a.z + fz * 0.6);
        if (q && irAte(q.x, q.z, 'senta')) { L.push({ t: 'sofa', a }, { t: 'pula', x: a.x, y: a.h || 0.45, z: a.z, depois: 'deita', a }, { t: 'fica', estado: 'deita', dur: rnd(4, 8) }, { t: 'fica', estado: 'dorme', dur: noite ? rnd(50, 90) : rnd(20, 40) }, { t: 'fica', estado: 'estica', dur: 1.2 }); return L; }
      }
      if (cama && (noite ? op < 0.85 : op < 0.42)) {                     // a caminha
        if (irAte(cama.x, cama.z, 'senta')) { L.push({ t: 'fica', estado: 'deita', dur: rnd(3, 6), y: 0.07 }, { t: 'fica', estado: 'dorme', dur: noite ? rnd(60, 120) : rnd(18, 35), y: 0.07 }, { t: 'fica', estado: 'estica', dur: 1.2, y: 0.07 }); return L; }
      }
      if (cama && cama.pote && op < 0.56) {                              // o potinho
        const lx = cama.pote.x - (cama.lado || 1) * 0.28; if (irAte(lx, cama.pote.z, 'come')) { L.push({ t: 'fica', estado: 'come', dur: rnd(4, 7), yaw: (cama.lado || 1) > 0 ? 0 : Math.PI }); return L; }
      }
      if (S().modo === 'livre' && Math.hypot(J.x - G.x, J.z - G.z) < 6 && op < 0.72) {   // vem se esfregar nas pernas dele
        const ang = Math.random() * Math.PI * 2, q = livre(J.x + Math.cos(ang) * 0.42, J.z + Math.sin(ang) * 0.42);
        if (q && irAte(q.x, q.z, 'esfrega', 0.9)) { L.push({ t: 'fica', estado: 'esfrega', dur: rnd(2, 3.5), olhaJ: true }, { t: 'fica', estado: 'senta', dur: rnd(3, 6), olhaJ: true }); return L; }
      }
      for (let k = 0; k < 8; k++) {                                       // passeia: um canto qualquer da casa
        const q = livre(rnd(Lm.x0 + 0.5, Lm.x1 - 0.5), rnd(Lm.z0 + 0.5, Lm.z1 - 0.5)); if (!q || Math.hypot(q.x - p0.x, q.z - p0.z) < 1.2) continue;
        if (irAte(q.x, q.z, 'senta', Math.random() < 0.15 ? 1.7 : 0.6)) { L.push({ t: 'fica', estado: Math.random() < 0.3 ? 'estica' : 'senta', dur: rnd(4, 9) }); return L; }
      }
      L.push({ t: 'fica', estado: 'senta', dur: rnd(4, 8) }); return L;
    }
    function moverGrao(G, dt) {
      if (G.pulo) {
        const Q = G.pulo; Q.t += dt; const k = Math.min(1, Q.t / Q.dur); Q.k = k;
        G.x = Q.x0 + (Q.x1 - Q.x0) * k; G.z = Q.z0 + (Q.z1 - Q.z0) * k; G.y = Q.y0 + (Q.y1 - Q.y0) * k + Math.sin(k * Math.PI) * Q.h; G.sombraY = k < 0.5 ? Q.y0 : Q.y1;
        if (k >= 1) { G.pulo = null; G.y = Q.y1; G.sombraY = Q.y1; G.estado = Q.depois || 'senta'; }
        return;
      }
      if (G.rota && G.rota.length) {
        const q = G.rota[0], dx = q.x - G.x, dz = q.z - G.z, d = Math.hypot(dx, dz), v = G.vel * dt;
        const alvo = Math.atan2(-dz, dx); let da = alvo - G.yaw; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; G.yaw += da * Math.min(1, dt * 9);
        if (d <= v) { G.x = q.x; G.z = q.z; G.rota.shift(); if (!G.rota.length) G.estado = G.depois || 'senta'; } else { G.x += dx / d * v; G.z += dz / d * v; }
      }
    }
    function graoTick(dt) {
      const G = GR.G; if (!G || !GR.R) return; moverGrao(G, dt); if (GR.ocup) return;
      if (!GR.pl.length) GR.pl = planoGrao();
      const p = GR.pl[0]; if (!p) return;
      if (p.t === 'ir') { if (!p.ini) { p.ini = true; G.y = 0; G.sombraY = 0; G.rota = p.pts.slice(); G.vel = p.vel; G.depois = p.depois; G.estado = p.vel > 1.2 ? 'corre' : 'anda'; } if (!G.rota || !G.rota.length) GR.pl.shift(); return; }
      if (p.t === 'sofa') { const a = p.a; if (a.ocupado && a.ocupado !== G) { GR.pl = []; return; } a.ocupado = G; GR.a = a; GR.pl.shift(); return; }   // (alguém sentou antes: muda de ideia)
      if (p.t === 'pula') {
        if (!p.ini) { p.ini = true; if (p.solta) soltarSofa(); G.rota = null; G.estado = 'pula'; G.yaw = Math.atan2(-(p.z - G.z), p.x - G.x); G.pulo = { x0: G.x, y0: G.y, z0: G.z, x1: p.x, y1: p.y, z1: p.z, t: 0, dur: 0.48, h: 0.25 + Math.abs(p.y - G.y) * 0.45, depois: p.depois }; }
        if (!G.pulo) { if (p.a) { G.yaw = Math.atan2(-(p.a.fz || 0), p.a.fx || 0) + Math.PI / 2; G.caudaLado = Math.random() < 0.5 ? 1 : -1; } GR.pl.shift(); }
        return;
      }
      if (!p.ini) { p.ini = true; p.tt = 0; G.estado = p.estado; if (p.yaw != null) G.yaw = p.yaw; if (p.y != null) { G.y = p.y; G.sombraY = p.y - 0.01; } if (p.estado === 'estica') G.tEst = 0; }
      if (p.estado === 'estica') G.tEst = (G.tEst || 0) + dt * 0.8;
      if (p.olhaJ) { const J = S().jog; G.yaw = Math.atan2(-(J.z - G.z), J.x - G.x); }
      p.tt += dt; if (p.tt >= p.dur) { if (p.y != null && !GR.a) { G.y = 0; G.sombraY = 0; } GR.pl.shift(); }
    }
    // o carinho: o jogador vai até o lado do gato, agacha (ou fica de pé, com o gato no sofá) e passa a mão; corações e o ronrono
    async function graoCarinho() {
      const G = GR.G, sx = S(), J = sx.jog; if (!G || GR.ocup) return false; GR.ocup = true; let agachou = false;
      try {
        if (G.pulo) { G.x = G.pulo.x1; G.z = G.pulo.z1; G.y = G.pulo.y1; G.sombraY = G.y; G.estado = G.pulo.depois || 'senta'; G.pulo = null; }
        G.rota = null; const alto = G.y > 0.25; if (!alto) G.estado = 'senta';
        if (alto) {                                                        // no sofá: ele vai até a frente do assento
          const a = GR.a, fx = a ? a.fx || 0 : 0, fz = a ? a.fz || 1 : 1, alvo = livre(G.x + fx * 0.62, G.z + fz * 0.62) || { x: G.x + fx * 0.62, z: G.z + fz * 0.62 };
          if (Math.hypot(J.x - alvo.x, J.z - alvo.z) > 0.12) { const r = cam(J.x, J.z, alvo.x, alvo.z); await api.andar(J, (r || []).map((q) => [q.x, q.z]).concat([[alvo.x, alvo.z]]), 1.5); }
          J.x = alvo.x; J.z = alvo.z;
        } else {                                                           // no chão: o GATO vem até ele e para do lado (leste ou oeste: a câmera vem do sul e ele não tapa o gato)
          const ok = [[0.56, 0.05], [-0.56, 0.05], [0.48, -0.28], [-0.48, -0.28], [0, -0.56]].map(([dx, dz]) => ({ x: J.x + dx, z: J.z + dz })).filter((q) => !GR.nav || GR.nav.livre(q.x, q.z)).sort((p, q) => Math.hypot(p.x - G.x, p.z - G.z) - Math.hypot(q.x - G.x, q.z - G.z));
          const q = ok[0] || { x: J.x + 0.5, z: J.z + 0.05 }, r = Math.hypot(q.x - G.x, q.z - G.z) > 0.08 ? cam(G.x, G.z, q.x, q.z) : null;
          G.y = 0; G.sombraY = 0; G.rota = (r || []).concat([{ x: q.x, z: q.z }]); G.vel = 1.0; G.depois = 'senta'; G.estado = 'anda';
          for (let k = 0; k < 60 && G.rota && G.rota.length; k++) { J.yawAlvo = yawPara(G.x - J.x, G.z - J.z); await api.esperar(100); }
          G.rota = null; G.x = q.x; G.z = q.z; G.estado = 'senta';
        }
        J.andando = false; J.yaw = J.yawAlvo = yawPara(G.x - J.x, G.z - J.z);
        if (!alto) G.yaw = yawPara(J.x - G.x, J.z - G.z) + Math.PI / 2;   // de lado para ele (os joelhos dele não entram no gato)
        await api.esperar(200);
        if (!alto) { J.sentado = true; J.assento = 0.3; agachou = true; }                // agachado do lado dele (o "sentado" baixinho da cidade, sem cadeira)
        J.gesto = 'estende'; let rr = null; try { rr = GR.sons && GR.sons.ronronar ? GR.sons.ronronar() : null; } catch (e) { rr = null; }
        try { if (api.coracoes) api.coracoes(G.x, (G.y || 0) + 0.55, G.z); } catch (e) { /* nada */ }
        await api.esperar(2400); if (rr && rr.parar) rr.parar();
        J.gesto = null; J.sentado = false; await api.esperar(250);
        if (!alto) { G.estado = 'esfrega'; await api.esperar(1100); G.estado = 'senta'; }
        GR.pl = [{ t: 'fica', estado: alto ? G.estado : 'senta', dur: rnd(3, 6), olhaJ: !alto }];
        return true;
      } finally { J.gesto = null; if (agachou) J.sentado = false; GR.ocup = false; }
    }
    // (8.0.53, bug do Herick: "no sofá, os personagens e o Grão entram um dentro do outro") numa cena da casa (casaVida.js) o gato para
    //   e, se estiver perto de onde a cena acontece, vai dormir na caminha (sai do sofá: o lugar volta a ficar livre)
    function graoPausar(on, x, z, r) {
      const G = GR.G; if (!G || !GR.R) return; if (!on) { if (GR.pausa) { GR.pausa = false; GR.ocup = false; GR.pl = []; } return; }
      if (GR.ocup && !GR.pausa) return; GR.pausa = true; GR.ocup = true; G.rota = null; G.pulo = null;
      if (x != null && Math.hypot(G.x - x, G.z - z) < (r || 2.5)) { soltarSofa(); const cm = GR.R.mtGato; if (cm) { G.x = cm.x; G.z = cm.z; G.y = 0.07; G.sombraY = 0.06; G.estado = 'dorme'; } else { const q = livre(x + 3, z) || { x: x + 3, z }; G.x = q.x; G.z = q.z; G.y = 0; G.sombraY = 0; G.estado = 'dorme'; } }
    }
    const grao = { entrar: graoEntrar, sair: graoSair, tick: graoTick, carinho: graoCarinho, ocupado: () => GR.ocup, pausar: graoPausar, _GR: GR };
    return { entrar, sair, tick, ausente, folga, trabalho: trabDe, voltou, grao, disponivel, prender, deitar, trocarAtor, largar: () => { if (P.A) largar(P.A); }, cobertor, dizer, ator: () => P.A, par: () => P.par, nav: () => P.nav, _P: P, _ausencia: ausencia };
  }

  window.FutebolJS.registrarFase({ id: 'casaPar', nome: 'A rotina de quem mora junto', nucleoMinimo: '8.0.12', iniciar: async () => {}, criar });
})();
