/* =====================================================================
   FUTEBOL JS · casas.js · (7.6.22) AS CASAS POR DENTRO (arquivo SEPARADO, como toninho.js / cadu.js)
   ---------------------------------------------------------------------
   O interior das casas de quem tem história e ainda não tinha casa por dentro: o SEU VALDEMAR, a CARLA, o JOÃO, a ROSA e a casa da
   DONA NAZARÉ (a avó da Júlia; no fim de semana a Júlia está lá também). Cada casa tem sala, cozinha e o quarto atrás de uma
   meia-divisória, com as coisas que cada um conta de si mesmo (ver os comentários de cada casa).
   ENTRAR: com 60 corações (ou namorando), com a pessoa em casa — acordada ou dormindo. A casa da Dona Nazaré abre com 60 corações da
     Júlia (ou namorando a Júlia). Dormindo, a pessoa está deitada na cama (coberta e respirando) e "Falar" só avisa que não pode agora.
   LÁ DENTRO: a rotina de casa de cada um, por dia da semana e pela hora (só vale nas horas em que o arquivo dele diz que ele está em
     casa): anda entre os cantos por um caminho calculado na hora (uma grade da sala, desviando dos móveis e do jogador), senta,
     deita, e cada canto tem uma pose e os objetos na mão. Conversar: a 1ª vez do dia em cada canto vem a fala do canto; depois, a
     conversa normal do arquivo de cada um (conversar('casa', A)). A DONA NAZARÉ não dá corações: são 20 falas que reagem ao
     jogador (namorando a Júlia, amigo, se ela gosta ou não dele) e só uma conversa por dia.
   DESEMPENHO: tudo o que é parado vai numa malha só (Geo), os quadros, pôsteres e etiquetas num atlas só (uma textura e uma malha),
     no máximo duas luzes por casa e nenhuma alocação por quadro na rotina (as rotas saem de uma grade feita uma vez por entrada).
   (7.6.23) O APARTAMENTO 21 do SEU ALCIMAR (o vizinho do prédio; a rotina e as falas ficam no vizinho.js): entra pelo INTERFONE do
     portão (o convite dos 60 corações: "Sobe. A porta tá encostada."). Um quarto-sala com a cama de solteiro atrás da meia-divisória,
     a ESTANTE DOS TROFÉUS (dois Brasileiros, a Copa do Brasil, a bola da final, as luvas), a camisa 1 emoldurada, as medalhas, os
     recortes de jornal ("GATO SECO FECHA O GOL"), a cozinha, a mesa de dois lugares, a poltrona com a TV de tubo e a janela onde ele
     fuma. Na 1ª visita a cena da REVELAÇÃO é dele: cenaMorador(id, on) segura o morador parado (est 'cena') enquanto a cena roda e
     K() dá os pontos da estante e do recorte para as câmeras. 45 malhas e 2 luzes.
   O cidade.js chama: criar(api) · tick(dt) · alvos(v) · alvosDentro(v) · tem(nome) · construir(nome, apiInt) · entrou(nome, R) ·
     saiu(nome) · limpar(). O vizinho.js chama: cenaMorador(id, on) · K().
   - (8.4.22) as casas do irmaos.js entram pela tabela DEF (canto e vestir próprios, mais de um morador). Quem mora desvia dos outros corpos do cômodo,
     do jogador e dos móveis; os objetos de mão saem da memória na saída.
   ===================================================================== */
(function () {
  'use strict';
  // X(pt, en, es, it, fr): registra a tradução e devolve a chave. Na chave e nas traduções, "masculino|feminino" escolhe pelo gênero.
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const yawPara = (dx, dz) => Math.atan2(-dz, dx);
  const fem = () => typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F';
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;

  // ================================================================ OS TEXTOS
  const TX = {
    // o nome com o artigo (para encaixar nas frases)
    art: {
      vizinho: X('o Seu Alcimar', 'Mr. Alcimar', 'don Alcimar', 'il signor Alcimar', 'M. Alcimar'),   // (7.6.23) o vizinho do 21 (vizinho.js)
      valdemar: X('o seu Valdemar', 'Mr. Valdemar', 'don Valdemar', 'il signor Valdemar', 'M. Valdemar'),
      carla: X('a Carla', 'Carla', 'Carla', 'Carla', 'Carla'),
      joao: X('o João', 'João', 'João', 'João', 'João'),
      rosa: X('a Rosa', 'Rosa', 'Rosa', 'Rosa', 'Rosa'),
      avo: X('a Dona Nazaré', 'Mrs. Nazaré', 'doña Nazaré', 'nonna Nazaré', 'Mamie Nazaré'),
      julia: X('a Júlia', 'Júlia', 'Júlia', 'Júlia', 'Júlia'),
    },
    falar: {
      vizinho: X('Falar com o Seu Alcimar', 'Talk to Mr. Alcimar', 'Hablar con don Alcimar', 'Parlare con il signor Alcimar', 'Parler à M. Alcimar'),
      valdemar: X('Falar com o seu Valdemar', 'Talk to Mr. Valdemar', 'Hablar con don Valdemar', 'Parla con il signor Valdemar', 'Parler à M. Valdemar'),
      carla: X('Falar com a Carla', 'Talk to Carla', 'Hablar con Carla', 'Parla con Carla', 'Parler à Carla'),
      joao: X('Falar com o João', 'Talk to João', 'Hablar con João', 'Parla con João', 'Parler à João'),
      rosa: X('Falar com a Rosa', 'Talk to Rosa', 'Hablar con Rosa', 'Parla con Rosa', 'Parler à Rosa'),
      avo: X('Falar com a Dona Nazaré', 'Talk to Mrs. Nazaré', 'Hablar con doña Nazaré', 'Parla con nonna Nazaré', 'Parler à Mamie Nazaré'),
      julia: X('Falar com a Júlia', 'Talk to Júlia', 'Hablar con Júlia', 'Parla con Júlia', 'Parler à Júlia'),
    },
    entrar: {
      casaVizinho: X('Interfone: apartamento 21', 'Intercom: apartment 21', 'Portero: departamento 21', 'Citofono: appartamento 21', 'Interphone : appartement 21'),
      casaValdemar: X('Entrar na casa do seu Valdemar', 'Go into Mr. Valdemar’s house', 'Entrar en la casa de don Valdemar', 'Entrare in casa del signor Valdemar', 'Entrer chez M. Valdemar'),
      casaCarla: X('Entrar na casa da Carla', 'Go into Carla’s house', 'Entrar en la casa de Carla', 'Entrare in casa di Carla', 'Entrer chez Carla'),
      casaJoao: X('Entrar na casa do João', 'Go into João’s house', 'Entrar en la casa de João', 'Entrare in casa di João', 'Entrer chez João'),
      casaRosa: X('Entrar na casa da Rosa', 'Go into Rosa’s house', 'Entrar en la casa de Rosa', 'Entrare in casa di Rosa', 'Entrer chez Rosa'),
      casaAvo: X('Entrar na casa da Dona Nazaré', 'Go into Mrs. Nazaré’s house', 'Entrar en la casa de doña Nazaré', 'Entrare in casa di nonna Nazaré', 'Entrer chez Mamie Nazaré'),
    },
    nome: { avo: X('Dona Nazaré', 'Mrs. Nazaré', 'Doña Nazaré', 'Nonna Nazaré', 'Mamie Nazaré') },
    dormindo: X('Não pode agora, {0} está dormindo.', 'Not now, {0} is asleep.', 'Ahora no, {0} está durmiendo.', 'Non adesso, {0} sta dormendo.', 'Pas maintenant, {0} dort.'),
    cochilando: X('Não pode agora, {0} está cochilando.', 'Not now, {0} is napping.', 'Ahora no, {0} está echando una siesta.', 'Non adesso, {0} sta facendo un pisolino.', 'Pas maintenant, {0} fait la sieste.'),
    longe: {
      valdemar: X('Você ainda não é tão próximo do seu Valdemar para entrar na casa dele.|Você ainda não é tão próxima do seu Valdemar para entrar na casa dele.', 'You’re not close enough to Mr. Valdemar yet to go into his house.', 'Todavía no eres tan cercano a don Valdemar para entrar en su casa.|Todavía no eres tan cercana a don Valdemar para entrar en su casa.', 'Non sei ancora abbastanza vicino al signor Valdemar per entrare in casa sua.|Non sei ancora abbastanza vicina al signor Valdemar per entrare in casa sua.', 'Tu n’es pas encore assez proche de M. Valdemar pour entrer chez lui.'),
      carla: X('Você ainda não é tão próximo da Carla para entrar na casa dela.|Você ainda não é tão próxima da Carla para entrar na casa dela.', 'You’re not close enough to Carla yet to go into her house.', 'Todavía no eres tan cercano a Carla para entrar en su casa.|Todavía no eres tan cercana a Carla para entrar en su casa.', 'Non sei ancora abbastanza vicino a Carla per entrare in casa sua.|Non sei ancora abbastanza vicina a Carla per entrare in casa sua.', 'Tu n’es pas encore assez proche de Carla pour entrer chez elle.'),
      joao: X('Você ainda não é tão próximo do João para entrar na casa dele.|Você ainda não é tão próxima do João para entrar na casa dele.', 'You’re not close enough to João yet to go into his house.', 'Todavía no eres tan cercano a João para entrar en su casa.|Todavía no eres tan cercana a João para entrar en su casa.', 'Non sei ancora abbastanza vicino a João per entrare in casa sua.|Non sei ancora abbastanza vicina a João per entrare in casa sua.', 'Tu n’es pas encore assez proche de João pour entrer chez lui.'),
      rosa: X('Você ainda não é tão próximo da Rosa para entrar na casa dela.|Você ainda não é tão próxima da Rosa para entrar na casa dela.', 'You’re not close enough to Rosa yet to go into her house.', 'Todavía no eres tan cercano a Rosa para entrar en su casa.|Todavía no eres tan cercana a Rosa para entrar en su casa.', 'Non sei ancora abbastanza vicino a Rosa per entrare in casa sua.|Non sei ancora abbastanza vicina a Rosa per entrare in casa sua.', 'Tu n’es pas encore assez proche de Rosa pour entrer chez elle.'),
    },
    longeAvo: X('Você ainda não é tão próximo da Júlia para entrar na casa da avó dela.|Você ainda não é tão próxima da Júlia para entrar na casa da avó dela.', 'You’re not close enough to Júlia yet to go into her grandma’s house.', 'Todavía no eres tan cercano a Júlia para entrar en la casa de su abuela.|Todavía no eres tan cercana a Júlia para entrar en la casa de su abuela.', 'Non sei ancora abbastanza vicino a Júlia per entrare in casa di sua nonna.|Non sei ancora abbastanza vicina a Júlia per entrare in casa di sua nonna.', 'Tu n’es pas encore assez proche de Júlia pour entrer chez sa grand-mère.'),
    fora: X('{0} não está em casa agora.', '{0} isn’t home right now.', '{0} no está en casa ahora.', '{0} non è in casa adesso.', '{0} n’est pas à la maison en ce moment.'),
    onde: {
      lanche: X('{0} está no lanche agora.', '{0} is at the snack bar right now.', '{0} está en la cafetería ahora.', '{0} è al bar degli snack adesso.', '{0} est au snack en ce moment.'),
      bar: X('{0} está no bar do Jairo agora.', '{0} is at Jairo’s bar right now.', '{0} está en el bar de Jairo ahora.', '{0} è al bar di Jairo adesso.', '{0} est au bar de Jairo en ce moment.'),
      cemiterio: X('{0} está no cemitério agora.', '{0} is at the cemetery right now.', '{0} está en el cementerio ahora.', '{0} è al cimitero adesso.', '{0} est au cimetière en ce moment.'),
      pizzaria: X('{0} está trabalhando na pizzaria agora.', '{0} is working at the pizzeria right now.', '{0} está trabajando en la pizzería ahora.', '{0} sta lavorando in pizzeria adesso.', '{0} travaille à la pizzeria en ce moment.'),
      loja: X('{0} está atendendo na Carla’s Pizza agora.', '{0} is serving at Carla’s Pizza right now.', '{0} está atendiendo en Carla’s Pizza ahora.', '{0} sta servendo da Carla’s Pizza adesso.', '{0} sert les clients au Carla’s Pizza en ce moment.'),
      indoPier: X('{0} acabou de sair de casa, está indo para o píer.', '{0} just left home and is heading to the pier.', '{0} acaba de salir de casa, va camino al muelle.', '{0} è appena uscita di casa, sta andando al pontile.', '{0} vient de sortir, elle va au ponton.'),
      indoPier2: X('{0} está a caminho do píer agora.', '{0} is on the way to the pier right now.', '{0} va camino al muelle ahora.', '{0} sta andando al pontile adesso.', '{0} est en route vers le ponton en ce moment.'),
      pier: X('{0} está no píer agora.', '{0} is on the pier right now.', '{0} está en el muelle ahora.', '{0} è sul pontile adesso.', '{0} est sur le ponton en ce moment.'),
      mercado: X('{0} está no mercado agora.', '{0} is at the market right now.', '{0} está en el almacén ahora.', '{0} è al negozio adesso.', '{0} est à la supérette en ce moment.'),
      hospital: X('{0} está no hospital agora.', '{0} is at the hospital right now.', '{0} está en el hospital ahora.', '{0} è in ospedale adesso.', '{0} est à l’hôpital en ce moment.'),
      faculdade: X('{0} está na faculdade agora.', '{0} is at college right now.', '{0} está en la facultad ahora.', '{0} è all’università adesso.', '{0} est à la fac en ce moment.'),
      porta: X('{0} está sentado no degrau, aqui na frente.|{0} está sentado no degrau, aqui na frente.', '{0} is sitting on the front step, right here.', '{0} está sentado en el escalón, aquí delante.', '{0} è seduto sul gradino, qui davanti.', '{0} est assis sur la marche, juste devant.'),
      varanda: X('{0} está na frente da casa agora.', '{0} is out in front of the house right now.', '{0} está frente a la casa ahora.', '{0} è davanti a casa adesso.', '{0} est devant la maison en ce moment.'),
    },
    vzDorme: X('Ninguém atende no 21: a essa hora, {0} deve estar dormindo.', 'Nobody answers at 21: at this hour, {0} must be asleep.', 'Nadie contesta en el 21: a esta hora, {0} debe de estar durmiendo.', 'Nessuno risponde al 21: a quest\'ora {0} starà dormendo.', 'Personne ne répond au 21 : à cette heure, {0} doit dormir.'),   // (7.6.23)
    avoJa: X('A Dona Nazaré já conversou com você hoje. Ela está ocupada; volte amanhã.', 'Mrs. Nazaré already talked with you today. She’s busy; come back tomorrow.', 'Doña Nazaré ya conversó contigo hoy. Está ocupada; vuelve mañana.', 'Nonna Nazaré ha già parlato con te oggi. È occupata; torna domani.', 'Mamie Nazaré a déjà discuté avec toi aujourd’hui. Elle est occupée ; reviens demain.'),
  };
  // a 1ª fala do dia em cada canto da casa (depois vem a conversa normal do arquivo de cada um)
  const OI = {
    // (7.6.23) o SEU ALCIMAR, no apartamento 21 (vizinho.js): a casa só abre depois do convite, então já é depois da revelação
    vizinho: {
      cafe: [X('Café forte, sem açúcar. Goleiro acorda antes do atacante.', 'Strong coffee, no sugar. A goalkeeper wakes up before the striker.', 'Café fuerte, sin azúcar. El arquero se despierta antes que el delantero.', 'Caffè forte, senza zucchero. Il portiere si sveglia prima dell’attaccante.', 'Café fort, sans sucre. Le gardien se réveille avant l’attaquant.')],
      jornal: [X('Jornal de ontem. Leio atrasado de propósito: assim já sei quem tinha razão.', 'Yesterday’s paper. I read it late on purpose: that way I already know who was right.', 'Diario de ayer. Lo leo atrasado a propósito: así ya sé quién tenía razón.', 'Il giornale di ieri. Lo leggo in ritardo apposta: così so già chi aveva ragione.', 'Le journal d’hier. Je le lis en retard exprès : comme ça, je sais déjà qui avait raison.')],
      estante: [X('Tirando o pó. Troféu junta poeira mais rápido que lembrança.', 'Dusting. Trophies gather dust faster than memories.', 'Sacando el polvo. Los trofeos juntan polvo más rápido que los recuerdos.', 'Tolgo la polvere. I trofei prendono polvere più in fretta dei ricordi.', 'Je fais la poussière. Les trophées prennent la poussière plus vite que les souvenirs.')],
      cozinha: [X('Arroz, feijão e um bife. Comida de concentração. Nunca perdi o costume.', 'Rice, beans and a steak. Training-camp food. Never lost the habit.', 'Arroz, porotos y un bife. Comida de concentración. Nunca perdí la costumbre.', 'Riso, fagioli e una bistecca. Cibo da ritiro. Non ho mai perso l’abitudine.', 'Riz, haricots et un steak. La nourriture des mises au vert. Je n’ai jamais perdu l’habitude.')],
      mesa: [X('Senta. Prato de goleiro: bastante e rápido, que o segundo tempo não espera.', 'Sit. Goalkeeper’s plate: plenty and fast, the second half won’t wait.', 'Siéntate. Plato de arquero: abundante y rápido, que el segundo tiempo no espera.', 'Siediti. Piatto da portiere: abbondante e veloce, il secondo tempo non aspetta.', 'Assieds-toi. Assiette de gardien : copieuse et rapide, la deuxième mi-temps n’attend pas.')],
      janta: [X('Janta cedo. Depois, o jogo no Jairo. Ou a TV aqui mesmo, se o joelho reclamar.', 'Early dinner. Then the game at Jairo’s. Or the TV right here, if my knee complains.', 'Cena temprano. Después, el partido en lo de Jairo. O la tele acá mismo, si la rodilla se queja.', 'Cena presto. Poi la partita da Jairo. O la TV qui, se il ginocchio protesta.', 'Dîner tôt. Ensuite, le match chez Jairo. Ou la télé ici, si le genou se plaint.')],
      tv: [X('Segunda divisão na TV. O futebol mais honesto que tem: ninguém joga pra câmera.', 'Second division on TV. The most honest football there is: nobody plays for the camera.', 'Segunda división en la tele. El fútbol más honesto que hay: nadie juega para la cámara.', 'Serie B in TV. Il calcio più onesto che ci sia: nessuno gioca per la telecamera.', 'La deuxième division à la télé. Le football le plus honnête qui soit : personne ne joue pour la caméra.')],
      janela: [X('Fumo na janela pra fumaça não grudar nas camisas. Elas já aguentaram coisa demais.', 'I smoke at the window so the smoke doesn’t stick to the shirts. They’ve been through enough.', 'Fumo en la ventana para que el humo no se pegue a las camisetas. Ya aguantaron demasiado.', 'Fumo alla finestra perché il fumo non si attacchi alle maglie. Ne hanno già passate tante.', 'Je fume à la fenêtre pour que la fumée ne colle pas aux maillots. Ils en ont déjà assez vu.')],
    },
    valdemar: {
      cafe: [X('Café de coador de pano, do jeito que a Cida fazia. Esse de máquina tem gosto de remédio.', 'Cloth-filter coffee, the way Cida used to make it. Machine coffee tastes like medicine.', 'Café de colador de tela, como lo hacía Cida. El de máquina sabe a remedio.', 'Caffè col filtro di stoffa, come lo faceva Cida. Quello della macchinetta sa di medicina.', 'Du café au filtre en tissu, comme le faisait Cida. Celui de la machine a un goût de médicament.')],
      cida: [X('Margarida da Zefa. A Cida dizia que rosa é flor de quem pede desculpa. Margarida é de quem gosta todo dia.', 'Daisies from Zefa. Cida used to say roses are for people apologizing. Daisies are for people who love you every day.', 'Margaritas de Zefa. Cida decía que la rosa es flor de quien pide perdón. La margarita es de quien quiere todos los días.', 'Margherite della Zefa. Cida diceva che la rosa è il fiore di chi chiede scusa. La margherita è di chi ti vuole bene ogni giorno.', 'Des marguerites de Zefa. Cida disait que la rose, c’est la fleur de ceux qui s’excusent. La marguerite, c’est pour ceux qui aiment tous les jours.'),
        X('Metade das margaridas fica aqui com ela, a outra metade eu levo lá. Ela reclamava se faltasse.', 'Half the daisies stay here with her, the other half I take over there. She’d complain if any were missing.', 'La mitad de las margaritas se queda aquí con ella, la otra mitad la llevo allá. Ella se quejaba si faltaba.', 'Metà delle margherite resta qui con lei, l’altra metà la porto là. Si lamentava se ne mancava una.', 'La moitié des marguerites reste ici avec elle, l’autre moitié je l’emporte là-bas. Elle râlait s’il en manquait.')],
      lista: [X('A lista do mercado. Pão, queijo, mortadela... e o pudim que eu finjo que é pro lanche.', 'The market list. Bread, cheese, mortadella... and the pudding I pretend is for the snack bar.', 'La lista del almacén. Pan, queso, mortadela... y el flan que finjo que es para la cafetería.', 'La lista della spesa. Pane, formaggio, mortadella... e il budino che fingo sia per il bar.', 'La liste de courses. Pain, fromage, mortadelle... et le flan que je fais semblant d’acheter pour le snack.')],
      cozinha: [X('Bife acebolado. O segredo é a paciência. E a cebola. Mais a cebola.', 'Steak with onions. The secret is patience. And onions. Mostly the onions.', 'Bife encebollado. El secreto es la paciencia. Y la cebolla. Más la cebolla.', 'Bistecca con cipolle. Il segreto è la pazienza. E la cipolla. Soprattutto la cipolla.', 'Steak aux oignons. Le secret, c’est la patience. Et les oignons. Surtout les oignons.')],
      mesa: [X('Domingo eu cozinho pra um e faço pra dois. Quarenta anos de costume não saem da mão. Senta, come.', 'On Sundays I cook for one and make enough for two. Forty years of habit don’t leave your hands. Sit, eat.', 'Los domingos cocino para uno y hago para dos. Cuarenta años de costumbre no se van de la mano. Siéntate, come.', 'La domenica cucino per uno e faccio per due. Quarant’anni di abitudine non se ne vanno dalle mani. Siediti, mangia.', 'Le dimanche, je cuisine pour un et j’en fais pour deux. Quarante ans d’habitude, ça ne quitte pas les mains. Assieds-toi, mange.')],
      tv: [X('Sinuca na TV é a coisa mais calma do mundo. Pena que lá no Jairo ninguém joga assim calado.', 'Snooker on TV is the calmest thing in the world. Too bad nobody at Jairo’s plays this quietly.', 'El billar en la tele es lo más tranquilo del mundo. Lástima que en lo de Jairo nadie juega así de callado.', 'Il biliardo in TV è la cosa più calma del mondo. Peccato che da Jairo nessuno giochi così zitto.', 'Le billard à la télé, c’est le truc le plus calme du monde. Dommage que chez Jairo personne ne joue en silence comme ça.')],
    },
    carla: {
      insonia: [X('Três da manhã e eu aqui contando rachadura no teto. Achei mais uma. Vou dar nome.', 'Three in the morning and I’m counting cracks in the ceiling. Found another one. I’m going to name it.', 'Las tres de la mañana y yo contando grietas en el techo. Encontré otra. Le voy a poner nombre.', 'Le tre di notte e io a contare le crepe sul soffitto. Ne ho trovata un’altra. Le darò un nome.', 'Trois heures du matin et je compte les fissures au plafond. J’en ai trouvé une autre. Je vais lui donner un nom.')],
      cafe: [X('Café preto e sem açúcar. Eu sei, eu sei. A pizzaiola que não come direito.', 'Black coffee, no sugar. I know, I know. The pizza maker who doesn’t eat properly.', 'Café negro y sin azúcar. Ya sé, ya sé. La pizzera que no come bien.', 'Caffè nero e senza zucchero. Lo so, lo so. La pizzaiola che non mangia come si deve.', 'Café noir sans sucre. Je sais, je sais. La pizzaïolo qui ne mange pas correctement.'),
        X('Hoje eu dormi a noite inteira. Fiz até ovo mexido. Um marco histórico.', 'I slept the whole night today. I even made scrambled eggs. A historic milestone.', 'Hoy dormí toda la noche. Hasta hice huevos revueltos. Un hito histórico.', 'Stanotte ho dormito tutta la notte. Ho fatto pure le uova strapazzate. Una tappa storica.', 'Cette nuit, j’ai dormi d’une traite. J’ai même fait des œufs brouillés. Un moment historique.')],
      foto: [X('Esse é o meu pai, o Seu Ângelo. Essa pá na mão dele é a que está ali na parede. Ainda tem a marca dos dedos dele no cabo.', 'This is my dad, Seu Ângelo. That peel in his hand is the one on the wall over there. His finger marks are still on the handle.', 'Este es mi papá, don Ângelo. Esa pala en su mano es la que está ahí en la pared. Todavía tiene la marca de sus dedos en el mango.', 'Questo è mio padre, il signor Ângelo. Quella pala in mano sua è quella appesa là al muro. Ha ancora i segni delle sue dita sul manico.', 'C’est mon père, Seu Ângelo. La pelle dans sa main, c’est celle accrochée au mur là-bas. Il y a encore la marque de ses doigts sur le manche.')],
      caderno: [X('O caderno do meu pai. A letra é horrível. "Massa: farinha, água, sal e paciência." Ele sublinhava paciência três vezes.', 'My dad’s notebook. Terrible handwriting. “Dough: flour, water, salt and patience.” He underlined patience three times.', 'El cuaderno de mi papá. La letra es horrible. "Masa: harina, agua, sal y paciencia." Subrayaba paciencia tres veces.', 'Il quaderno di mio padre. La calligrafia è orribile. "Impasto: farina, acqua, sale e pazienza." Sottolineava pazienza tre volte.', 'Le carnet de mon père. Son écriture est horrible. « Pâte : farine, eau, sel et patience. » Il soulignait patience trois fois.')],
      massa: [X('Tô treinando a massa dele. Quarenta e oito horas de fermentação. A Forno a Lenha faz em duas. Dá pra sentir a diferença.', 'I’m practicing his dough. Forty-eight hours of fermentation. Forno a Lenha does it in two. You can taste the difference.', 'Estoy practicando su masa. Cuarenta y ocho horas de fermentación. En Forno a Lenha la hacen en dos. Se nota la diferencia.', 'Sto provando il suo impasto. Quarantotto ore di lievitazione. Al Forno a Lenha lo fanno in due. Si sente la differenza.', 'Je m’entraîne avec sa pâte. Quarante-huit heures de fermentation. Au Forno a Lenha, ils la font en deux. On sent la différence.'),
        X('A massa de amanhã já tá descansando. Na Carla’s Pizza não falta massa. Nunca.', 'Tomorrow’s dough is already resting. Carla’s Pizza never runs out of dough. Ever.', 'La masa de mañana ya está descansando. En Carla’s Pizza nunca falta masa. Nunca.', 'L’impasto di domani sta già riposando. Da Carla’s Pizza l’impasto non manca. Mai.', 'La pâte de demain repose déjà. Au Carla’s Pizza, on ne manque jamais de pâte. Jamais.')],
      sofa: [X('Não repara a bagunça. Eu chego da pizzaria e só consigo cair aqui.', 'Don’t mind the mess. I get home from the pizzeria and all I can do is collapse here.', 'No mires el desorden. Llego de la pizzería y solo puedo tirarme aquí.', 'Non badare al disordine. Torno dalla pizzeria e riesco solo a buttarmi qui.', 'Ne fais pas attention au bazar. Je rentre de la pizzeria et je ne peux que m’effondrer ici.'),
        X('Tô vendo vídeo de forno a lenha caseiro. Um dia eu monto um no quintal.', 'I’m watching videos about homemade wood ovens. Someday I’ll build one in the yard.', 'Estoy viendo videos de hornos de leña caseros. Algún día armo uno en el patio.', 'Sto guardando video di forni a legna fatti in casa. Un giorno ne costruisco uno in cortile.', 'Je regarde des vidéos de fours à bois faits maison. Un jour, j’en monte un dans la cour.')],
      // (8.0.12) a janela do quarto dá para a rua (leste); o píer fica do outro lado da casa (oeste)
      janela: [X('Daqui só dá pra ver a rua dormindo. O píer fica do outro lado da casa, mas eu sei de cor onde ele tá. Às vezes eu penso que nem precisava ir até lá. Mas eu vou.', 'From here you can only see the street asleep. The pier is on the other side of the house, but I know exactly where it is. Sometimes I think I don’t even need to go. But I go.', 'Desde aquí solo se ve la calle dormida. El muelle está del otro lado de la casa, pero sé de memoria dónde está. A veces pienso que ni hace falta ir. Pero voy.', 'Da qui si vede solo la strada che dorme. Il pontile è dall’altra parte della casa, ma so a memoria dov’è. A volte penso che non serve nemmeno andarci. Ma ci vado.', 'D’ici, on ne voit que la rue endormie. Le ponton est de l’autre côté de la maison, mais je sais par cœur où il est. Parfois je me dis que je n’ai même pas besoin d’y aller. Mais j’y vais.'),
        X('O píer fica do outro lado da casa. Agora eu só vou lá ver o pôr do sol. Só o pôr do sol.', 'The pier is on the other side of the house. Now I only go there for the sunset. Just the sunset.', 'El muelle está del otro lado de la casa. Ahora solo voy a ver el atardecer. Solo el atardecer.', 'Il pontile è dall’altra parte della casa. Ora ci vado solo per il tramonto. Solo il tramonto.', 'Le ponton est de l’autre côté de la maison. Maintenant, je n’y vais que pour le coucher de soleil. Juste le coucher de soleil.')],
    },
    joao: {
      cabine: [X('Silêncio no estúdio! Tô gravando o programa piloto pra Rádio Cururu FM. Audiência: eu, a minha mãe e agora você!', 'Quiet in the studio! I’m recording the pilot show for Rádio Cururu FM. Audience: me, my mom and now you!', '¡Silencio en el estudio! Estoy grabando el programa piloto para Rádio Cururu FM. Audiencia: yo, mi mamá y ahora tú.', 'Silenzio in studio! Sto registrando la puntata pilota per Rádio Cururu FM. Pubblico: io, mia madre e adesso tu!', 'Silence dans le studio ! J’enregistre l’émission pilote pour Rádio Cururu FM. Public : moi, ma mère et maintenant toi !'),
        X('Agora é sério: a Rádio Cururu me mandou o roteiro da final. Eu leio, releio e já sei de cor.', 'It’s serious now: Rádio Cururu sent me the script for the final. I read it, reread it, and I already know it by heart.', 'Ahora es en serio: Rádio Cururu me mandó el guion de la final. Lo leo, lo releo y ya me lo sé de memoria.', 'Adesso è una cosa seria: Rádio Cururu mi ha mandato la scaletta della finale. La leggo, la rileggo e la so già a memoria.', 'Maintenant c’est sérieux : Rádio Cururu m’a envoyé le script de la finale. Je le lis, le relis, et je le connais déjà par cœur.')],
      espelho: [X('Treino de narração no espelho. Repete comigo: "É GOOOL!" ...Viu? A escova até arrepiou.', 'Narration practice in the mirror. Repeat after me: “GOOOAL!” ...See? Even the hairbrush got goosebumps.', 'Práctica de narración frente al espejo. Repite conmigo: "¡GOOOL!" ...¿Viste? Hasta el cepillo se emocionó.', 'Allenamento di telecronaca allo specchio. Ripeti con me: "GOOOL!" ...Visto? Anche la spazzola ha la pelle d’oca.', 'Entraînement de commentaire devant le miroir. Répète avec moi : « BUUUT ! » ...Tu vois ? Même la brosse a la chair de poule.')],
      sofa: [X('O som da TV fica no mudo e o radinho no ouvido. A TV mostra, o rádio conta. E eu narro por cima dos dois.', 'The TV is on mute and the little radio’s at my ear. The TV shows, the radio tells. And I narrate over both.', 'La tele en silencio y la radio en la oreja. La tele muestra, la radio cuenta. Y yo narro encima de las dos.', 'La TV senza audio e la radiolina all’orecchio. La TV mostra, la radio racconta. E io faccio la telecronaca sopra tutte e due.', 'La télé en sourdine et la petite radio à l’oreille. La télé montre, la radio raconte. Et moi, je commente par-dessus les deux.')],
      cozinha: [X('O café da minha mãe é sagrado. Ela sai cedo e deixa a garrafa cheia. Eu só esquento e faço barulho.', 'My mom’s coffee is sacred. She leaves early and fills the thermos. I just warm it up and make noise.', 'El café de mi mamá es sagrado. Ella sale temprano y deja el termo lleno. Yo solo lo caliento y hago ruido.', 'Il caffè di mia madre è sacro. Esce presto e lascia il thermos pieno. Io lo scaldo e faccio rumore.', 'Le café de ma mère est sacré. Elle part tôt et laisse le thermos plein. Moi, je le réchauffe et je fais du bruit.')],
      mesa: [X('Arroz, feijão e ovo. O cardápio do campeão. Quer? Minha mãe sempre faz a mais, tem pra você também.', 'Rice, beans and an egg. The champion’s menu. Want some? My mom always makes extra, there’s enough for you.', 'Arroz, porotos y huevo. El menú del campeón. ¿Quieres? Mi mamá siempre hace de más, alcanza para ti.', 'Riso, fagioli e uovo. Il menù del campione. Ne vuoi? Mia madre ne fa sempre di più, ce n’è anche per te.', 'Riz, haricots et un œuf. Le menu du champion. Tu en veux ? Ma mère en fait toujours trop, il y en a pour toi aussi.')],
    },
    rosa: {
      estuda: [X('Prova de farmacologia! Paracetamol, dipirona, ibuprofeno... Se eu falar dormindo, já sabe por quê.', 'Pharmacology test! Paracetamol, dipyrone, ibuprofen... If I talk in my sleep, now you know why.', '¡Examen de farmacología! Paracetamol, dipirona, ibuprofeno... Si hablo dormida, ya sabes por qué.', 'Esame di farmacologia! Paracetamolo, metamizolo, ibuprofene... Se parlo nel sonno, sai perché.', 'Contrôle de pharmacologie ! Paracétamol, métamizole, ibuprofène... Si je parle en dormant, tu sais pourquoi.')],
      ossos: [X('Fêmur, tíbia, fíbula, patela! Eu canto pra decorar. Tá rindo? Funciona, viu?', 'Femur, tibia, fibula, patella! I sing them to memorize. You’re laughing? It works, you know!', '¡Fémur, tibia, peroné, rótula! Los canto para memorizar. ¿Te ríes? ¡Funciona, eh!', 'Femore, tibia, perone, rotula! Le canto per impararle. Ridi? Funziona, sai!', 'Fémur, tibia, péroné, rotule ! Je les chante pour les retenir. Tu rigoles ? Ça marche, tu sais !')],
      pes: [X('Oito horas em pé no caixa. Água morna com sal, receita da minha mãe. Não repara, é o meu spa.', 'Eight hours standing at the register. Warm salt water, my mom’s recipe. Don’t mind me, it’s my spa.', 'Ocho horas de pie en la caja. Agua tibia con sal, receta de mi mamá. No mires, es mi spa.', 'Otto ore in piedi alla cassa. Acqua tiepida e sale, ricetta di mia madre. Non farci caso, è la mia spa.', 'Huit heures debout à la caisse. Eau tiède salée, la recette de ma mère. Fais pas attention, c’est mon spa.')],
      novela: [X('Shhh! Ela vai descobrir que ele é o pai! ...Ai, eu sabia. Eu SEMPRE choro nessa parte.', 'Shhh! She’s about to find out he’s the father! ...Oh, I knew it. I ALWAYS cry at this part.', '¡Shhh! ¡Va a descubrir que él es el padre! ...Ay, lo sabía. SIEMPRE lloro en esta parte.', 'Shhh! Sta per scoprire che è lui il padre! ...Ahi, lo sapevo. Piango SEMPRE in questa parte.', 'Chut ! Elle va découvrir que c’est lui le père ! ...Ah, je le savais. Je pleure TOUJOURS à ce moment-là.')],
      mae: [X('É a minha mãe, lá do interior! Mãe, te ligo depois, tenho visita! ...Ela mandou um beijo.', 'It’s my mom, out in the countryside! Mom, I’ll call you later, I have company! ...She sends a kiss.', '¡Es mi mamá, desde el interior! Mamá, te llamo después, ¡tengo visita! ...Te mandó un beso.', 'È mia madre, dalla campagna! Mamma, ti richiamo dopo, ho visite! ...Ti manda un bacio.', 'C’est ma mère, à la campagne ! Maman, je te rappelle, j’ai de la visite ! ...Elle t’embrasse.')],
      remedios: [X('Tô montando a caixinha de remédios da semana. Manhã, tarde e noite. Errar remédio, nunca.', 'I’m filling the weekly pill box. Morning, afternoon and night. Getting medicine wrong? Never.', 'Estoy armando el pastillero de la semana. Mañana, tarde y noche. Equivocarse de remedio, nunca.', 'Sto preparando il portapillole della settimana. Mattina, pomeriggio e sera. Sbagliare medicina, mai.', 'Je prépare le pilulier de la semaine. Matin, après-midi et soir. Se tromper de médicament ? Jamais.'),
        X('Plantão amanhã cedo. Separo tudo hoje: crachá, caneta, jaleco passado. Enfermeira Rosa, prazer!', 'Early shift tomorrow. I get everything ready today: badge, pen, ironed coat. Nurse Rosa, nice to meet you!', 'Guardia mañana temprano. Preparo todo hoy: credencial, bolígrafo, guardapolvo planchado. ¡Enfermera Rosa, un gusto!', 'Turno domattina presto. Preparo tutto oggi: badge, penna, camice stirato. Infermiera Rosa, piacere!', 'Garde demain à l’aube. Je prépare tout aujourd’hui : badge, stylo, blouse repassée. Infirmière Rosa, enchantée !')],
      cozinha: [X('Cuscuz com ovo! O café da manhã de quem vai encarar o dia inteiro em pé.', 'Couscous with egg! Breakfast for someone about to spend the whole day on her feet.', '¡Cuscús con huevo! El desayuno de quien va a pasar todo el día de pie.', 'Cuscus con l’uovo! La colazione di chi passerà tutto il giorno in piedi.', 'Du couscous à l’œuf ! Le petit-déjeuner de quelqu’un qui va passer la journée debout.')],
      janta: [X('Senta, tem sopa! Enfermeira que se preza sabe: sopa resolve quase tudo. O resto a gente encaminha.', 'Sit, there’s soup! Any nurse worth her salt knows: soup fixes almost everything. The rest, we refer.', '¡Siéntate, hay sopa! Toda enfermera que se precie lo sabe: la sopa resuelve casi todo. Lo demás lo derivamos.', 'Siediti, c’è la minestra! Ogni infermiera che si rispetti lo sa: la minestra risolve quasi tutto. Il resto lo smistiamo.', 'Assieds-toi, il y a de la soupe ! Toute infirmière qui se respecte le sait : la soupe règle presque tout. Le reste, on oriente.')],
      arruma: [X('Sábado tem pagode! Batom ou sem batom? ...Com batom. Sempre com batom.', 'Saturday means pagode! Lipstick or no lipstick? ...Lipstick. Always lipstick.', '¡El sábado hay pagode! ¿Con labial o sin labial? ...Con labial. Siempre con labial.', 'Sabato c’è il pagode! Rossetto o niente rossetto? ...Rossetto. Sempre rossetto.', 'Samedi, c’est pagode ! Rouge à lèvres ou pas ? ...Rouge à lèvres. Toujours.')],
    },
    julia: {
      livro: [X('Fisiologia do exercício. A vó acha que é feitiço: "lê essas palavras difíceis e depois sai correndo igual doida".', 'Exercise physiology. Grandma thinks it’s witchcraft: “reads those big words and then runs off like a madwoman.”', 'Fisiología del ejercicio. La abuela cree que es brujería: "lee esas palabras difíciles y después sale corriendo como loca".', 'Fisiologia dell’esercizio. La nonna pensa che sia stregoneria: "legge quelle parole difficili e poi corre come una matta".', 'Physiologie de l’exercice. Mamie croit que c’est de la sorcellerie : « elle lit ces mots compliqués et après elle court comme une folle ».')],
      mesa: [X('A vó acorda às cinco pra fazer o café. Diz que não, mas é pra me ver comer.', 'Grandma wakes up at five to make coffee. She says it’s not, but it’s to watch me eat.', 'La abuela se levanta a las cinco para hacer el café. Dice que no, pero es para verme comer.', 'La nonna si alza alle cinque per fare il caffè. Dice di no, ma è per vedermi mangiare.', 'Mamie se lève à cinq heures pour faire le café. Elle dit que non, mais c’est pour me regarder manger.')],
      ajuda: [X('Tô ajudando a vó com o tropeiro. Minha função: ficar longe da panela. Só mexo quando ela deixa.', 'I’m helping Grandma with the tropeiro. My job: stay away from the pot. I only stir when she lets me.', 'Estoy ayudando a la abuela con el tropeiro. Mi función: quedarme lejos de la olla. Solo revuelvo cuando ella me deja.', 'Sto aiutando la nonna con il tropeiro. Il mio compito: stare lontana dalla pentola. Mescolo solo quando me lo permette.', 'J’aide Mamie avec le tropeiro. Mon rôle : rester loin de la marmite. Je ne remue que quand elle me laisse.')],
    },
  };
  // A DONA NAZARÉ: 20 falas que reagem ao jogador (sem corações; uma conversa por dia). {0} = o nome de quem joga.
  //   n: namorando a Júlia · ng: namorando, mas ela não esqueceu o bolo · g: amigo e ela gosta (já almoçou com ela) · a: amigo ·
  //   r: ela não gosta (deu bolo na neta) · s: sem a Júlia em casa (semana) · d: a Júlia dormindo · p: depois da peneira · x: qualquer um
  const NAZARE = [
    ['n', X('Ah, {0}! Chegou na hora do café. Quem namora a minha neta come aqui, viu? Não aceito desfeita.', 'Ah, {0}! Right on time for coffee. Whoever dates my granddaughter eats here, okay? I won’t take no for an answer.', '¡Ah, {0}! Llegaste a la hora del café. Quien sale con mi nieta come aquí, ¿eh? No acepto un no.', 'Ah, {0}! Arrivi giusto per il caffè. Chi sta con mia nipote mangia qui, eh? Non accetto rifiuti.', 'Ah, {0} ! Pile à l’heure du café. Qui sort avec ma petite-fille mange ici, hein ? Je n’accepte pas de refus.')],
    ['n', X('Ela fala de você até lavando a louça. Eu finjo que não ouço. Mas ouço tudo.', 'She talks about you even while doing the dishes. I pretend not to hear. But I hear everything.', 'Habla de ti hasta lavando los platos. Yo finjo que no oigo. Pero oigo todo.', 'Parla di te anche mentre lava i piatti. Io faccio finta di non sentire. Ma sento tutto.', 'Elle parle de toi même en faisant la vaisselle. Je fais semblant de ne pas entendre. Mais j’entends tout.')],
    ['n', X('Só uma coisa: se fizer a minha menina chorar, eu esqueço que gosto de você.', 'Just one thing: if you make my girl cry, I’ll forget that I like you.', 'Solo una cosa: si haces llorar a mi niña, me olvido de que te quiero.', 'Solo una cosa: se fai piangere la mia bambina, mi dimentico che mi sei simpatico.|Solo una cosa: se fai piangere la mia bambina, mi dimentico che mi sei simpatica.', 'Juste une chose : si tu fais pleurer ma petite, j’oublie que je t’aime bien.')],
    ['n', X('Na sua idade eu namorava por carta. Vocês têm esse telefone. Mas o olho brilhando é o mesmo.', 'At your age I dated by letter. You two have those phones. But the shine in the eyes is the same.', 'A tu edad yo noviaba por carta. Ustedes tienen ese teléfono. Pero el brillo en los ojos es el mismo.', 'Alla tua età ci si fidanzava per lettera. Voi avete quel telefono. Ma la luce negli occhi è la stessa.', 'À ton âge, on se fréquentait par lettres. Vous, vous avez ce téléphone. Mais l’éclat dans les yeux est le même.')],
    ['ng', X('Namorando, é? Eu não esqueci o dia em que ela ficou te esperando. Mas se ela perdoou... eu tento.', 'Dating, huh? I haven’t forgotten the day she was left waiting for you. But if she forgave you... I’ll try.', 'Novios, ¿eh? No me olvidé del día en que se quedó esperándote. Pero si ella te perdonó... lo intento.', 'Fidanzati, eh? Non ho dimenticato il giorno in cui è rimasta ad aspettarti. Ma se lei ti ha perdonato... ci provo.', 'Ensemble, hein ? Je n’ai pas oublié le jour où elle t’a attendu pour rien. Mais si elle t’a pardonné... j’essaie.|Ensemble, hein ? Je n’ai pas oublié le jour où elle t’a attendue pour rien. Mais si elle t’a pardonné... j’essaie.')],
    ['g', X('Entra, {0}! O almoço daquele domingo ainda tá no meu caderno: "visita boa". Pode sentar.', 'Come in, {0}! That Sunday lunch is still in my notebook: “good guest.” Have a seat.', '¡Pasa, {0}! El almuerzo de aquel domingo sigue en mi cuaderno: "buena visita". Siéntate.', 'Entra, {0}! Il pranzo di quella domenica è ancora sul mio quaderno: "ospite buono". Siediti.|Entra, {0}! Il pranzo di quella domenica è ancora sul mio quaderno: "ospite buona". Siediti.', 'Entre, {0} ! Le déjeuner de ce dimanche-là est encore dans mon carnet : « bonne visite ». Assieds-toi.')],
    ['g', X('Você que vai no racha com a Júlia? Então me conta: ela ainda reclama do juiz?', 'You play in the pickup game with Júlia? Then tell me: does she still complain about the referee?', '¿Tú vas al picadito con Júlia? Entonces cuéntame: ¿todavía se queja del árbitro?', 'Sei tu che vai alla partitella con Júlia? Allora dimmi: si lamenta ancora dell’arbitro?', 'C’est toi qui vas au match avec Júlia ? Alors dis-moi : elle râle encore contre l’arbitre ?')],
    ['g', X('Esse bolo de puba é o mesmo que pagou a primeira chuteira dela. Pega um pedaço, vai.', 'This puba cake is the same one that paid for her first cleats. Have a piece, go on.', 'Esta torta de puba es la misma que pagó sus primeros botines. Agarra un pedazo, dale.', 'Questa torta di puba è la stessa che ha pagato le sue prime scarpette. Prendine una fetta, dai.', 'Ce gâteau de puba, c’est le même qui a payé ses premiers crampons. Prends-en un morceau, vas-y.')],
    ['a', X('Você é amigo da Júlia, né? Pode entrar. Só limpa os pés, que eu passei pano agora.|Você é amiga da Júlia, né? Pode entrar. Só limpa os pés, que eu passei pano agora.', 'You’re Júlia’s friend, right? Come in. Just wipe your feet, I just mopped.', 'Eres amigo de Júlia, ¿no? Puedes pasar. Solo límpiate los pies, que acabo de pasar el trapo.|Eres amiga de Júlia, ¿no? Puedes pasar. Solo límpiate los pies, que acabo de pasar el trapo.', 'Sei l’amico di Júlia, vero? Entra pure. Pulisciti solo i piedi, ho appena lavato per terra.|Sei l’amica di Júlia, vero? Entra pure. Pulisciti solo i piedi, ho appena lavato per terra.', 'Tu es l’ami de Júlia, c’est ça ? Entre. Essuie-toi juste les pieds, je viens de passer la serpillière.|Tu es l’amie de Júlia, c’est ça ? Entre. Essuie-toi juste les pieds, je viens de passer la serpillière.')],
    ['a', X('Senta aí, mas não mexe no meu crochê. Tá na carreira dezessete. Se eu perder a conta, você conta comigo.', 'Have a seat, but don’t touch my crochet. I’m on row seventeen. If I lose count, you’re counting with me.', 'Siéntate, pero no toques mi crochet. Voy por la vuelta diecisiete. Si pierdo la cuenta, cuentas conmigo.', 'Siediti, ma non toccare il mio uncinetto. Sono al giro diciassette. Se perdo il conto, conti con me.', 'Assieds-toi, mais ne touche pas à mon crochet. J’en suis au rang dix-sept. Si je perds le compte, tu comptes avec moi.')],
    ['a', X('A Júlia faz trezentas embaixadinhas e eu conto todas. O recorde tá ali na geladeira. Ninguém mexe.', 'Júlia does three hundred keepy-uppies and I count every one. The record is on the fridge. Nobody touches it.', 'Júlia hace trescientas jueguitos y yo cuento todos. El récord está ahí en la heladera. Nadie lo toca.', 'Júlia fa trecento palleggi e io li conto tutti. Il record è lì sul frigo. Nessuno lo tocca.', 'Júlia fait trois cents jongles et je les compte tous. Le record est là, sur le frigo. Personne n’y touche.')],
    ['r', X('Ah, é você. A Júlia não me contou tudo, mas vó sabe. Fica à vontade. Mas não muito.', 'Oh, it’s you. Júlia didn’t tell me everything, but grandmas know. Make yourself at home. But not too much.', 'Ah, eres tú. Júlia no me contó todo, pero las abuelas saben. Ponte cómodo. Pero no tanto.|Ah, eres tú. Júlia no me contó todo, pero las abuelas saben. Ponte cómoda. Pero no tanto.', 'Ah, sei tu. Júlia non mi ha raccontato tutto, ma le nonne sanno. Fai come se fossi a casa tua. Ma non troppo.', 'Ah, c’est toi. Júlia ne m’a pas tout dit, mais une grand-mère sait. Fais comme chez toi. Mais pas trop.')],
    ['r', X('Você deixou a minha neta esperando, né? Aqui em casa a gente chega na hora. Anota isso.', 'You left my granddaughter waiting, didn’t you? In this house we show up on time. Write that down.', 'Dejaste a mi nieta esperando, ¿no? En esta casa se llega a la hora. Anótalo.', 'Hai lasciato mia nipote ad aspettare, vero? In questa casa si arriva puntuali. Segnatelo.', 'Tu as laissé ma petite-fille attendre, hein ? Dans cette maison, on arrive à l’heure. Note-le.')],
    ['r', X('Pode entrar. Vó que é vó não fecha a porta. Mas fica de olho no que você faz.', 'You can come in. A real grandma never shuts the door. But I’m keeping an eye on you.', 'Puedes pasar. Una abuela de verdad no cierra la puerta. Pero te tengo vigilado.|Puedes pasar. Una abuela de verdad no cierra la puerta. Pero te tengo vigilada.', 'Puoi entrare. Una vera nonna non chiude la porta. Ma ti tengo d’occhio.', 'Tu peux entrer. Une vraie grand-mère ne ferme pas la porte. Mais je te surveille.')],
    ['s', X('A Júlia só vem no fim de semana, {0}. Mas pode sentar, que eu gosto de companhia.', 'Júlia only comes on weekends, {0}. But have a seat, I like the company.', 'Júlia solo viene el fin de semana, {0}. Pero siéntate, que me gusta la compañía.', 'Júlia viene solo nel fine settimana, {0}. Ma siediti, mi fa piacere la compagnia.', 'Júlia ne vient que le week-end, {0}. Mais assieds-toi, j’aime bien la compagnie.')],
    ['s', X('Na semana a casa fica quieta demais. Aí eu ligo o rádio e converso com ele. Ele não responde, igual você agora.', 'During the week the house is too quiet. So I turn on the radio and talk to it. It doesn’t answer, just like you right now.', 'Entre semana la casa queda demasiado callada. Entonces prendo la radio y converso con ella. No contesta, igual que tú ahora.', 'In settimana la casa è troppo silenziosa. Allora accendo la radio e ci parlo. Non risponde, proprio come te adesso.', 'En semaine, la maison est trop calme. Alors j’allume la radio et je lui parle. Elle ne répond pas, comme toi en ce moment.')],
    ['d', X('Fala baixinho que a menina tá dormindo. Joga bola o dia inteiro e apaga que nem passarinho.', 'Keep your voice down, the girl is sleeping. She plays ball all day and drops off like a little bird.', 'Habla bajito que la niña está durmiendo. Juega a la pelota todo el día y se apaga como un pajarito.', 'Parla piano che la bambina dorme. Gioca a pallone tutto il giorno e si spegne come un uccellino.', 'Parle doucement, la petite dort. Elle joue au ballon toute la journée et s’endort comme un petit oiseau.')],
    ['p', X('Viu o jornal na parede? A minha neta vai jogar no time grande! Eu recortei três vezes, pra garantir.', 'Did you see the newspaper on the wall? My granddaughter is going to play for the big team! I cut it out three times, just to be sure.', '¿Viste el diario en la pared? ¡Mi nieta va a jugar en el equipo grande! Lo recorté tres veces, por las dudas.', 'Hai visto il giornale sul muro? Mia nipote giocherà nella squadra grande! L’ho ritagliato tre volte, per sicurezza.', 'Tu as vu le journal au mur ? Ma petite-fille va jouer dans la grande équipe ! Je l’ai découpé trois fois, pour être sûre.')],
    ['x', X('Feijão tropeiro é que nem amizade: não pode ter pressa, senão empelota.', 'Feijão tropeiro is like friendship: you can’t rush it, or it goes lumpy.', 'El feijão tropeiro es como la amistad: no se puede apurar, si no se apelmaza.', 'Il feijão tropeiro è come l’amicizia: non si può avere fretta, sennò fa i grumi.', 'Le feijão tropeiro, c’est comme l’amitié : on ne peut pas se presser, sinon ça fait des grumeaux.')],
    ['x', X('Eu trabalho desde os doze. Não estudei, mas a Júlia vai estudar por nós duas. Isso eu garanto.', 'I’ve worked since I was twelve. I never got to study, but Júlia is going to study for both of us. That I guarantee.', 'Trabajo desde los doce. No estudié, pero Júlia va a estudiar por las dos. Eso te lo garantizo.', 'Lavoro da quando avevo dodici anni. Non ho studiato, ma Júlia studierà per tutte e due. Questo te lo garantisco.', 'Je travaille depuis l’âge de douze ans. Je n’ai pas fait d’études, mais Júlia va étudier pour nous deux. Ça, je te le garantis.')],
  ];

  function criar(api) {
    const S = api.S, fala = api.fala;
    const M = { casa: null, erro: false };
    const dd = () => S().dados;
    const dia = () => dd().dia || 1;
    const ds = () => api.diaSemana();                                     // 0 = segunda ... 5 = sábado, 6 = domingo
    const hora = () => dd().hora;
    const fx = (s) => { if (s.indexOf('|') >= 0) { const q = s.split('|'); s = fem() ? (q[1] || q[0]) : q[0]; } return s; };
    const tt = (k) => fx(T(k)).split('{0}').join(api.nomeJog());
    const comNome = (k, quem) => { const s = fx(T(k)).split('{0}').join(T(TX.art[quem])); return s.charAt(0).toUpperCase() + s.slice(1); };
    function recado(txt) { if (api.recado) api.recado(txt); else { api.aviso(txt); setTimeout(() => { if (S()) api.aviso(''); }, 2800); } }
    const mod = (k) => { const s = S(); return s ? s[k] || null : null; };
    const amz = (id) => api.Amizade.valor(id);
    const G = () => new api.Geo();

    // ================================================================ O ATLAS (todos os quadros, pôsteres, etiquetas e tapetes da casa numa textura só)
    //   o = { x, y, z, w, h (metros), ry (0: olha para +z), plano: 'v' (na parede) | 'h' (deitado, olha para cima), ppm, d(g, w, h) }
    const FONTE = (px) => 'bold ' + px + "px Silkscreen, 'Courier New', monospace";
    // (8.0.45, pedido do Herick: "verifique se tem placas com nomes cortados e deixe que tudo fique visível") o texto de uma placa nunca passa
    //   da borda do desenho dela: se não cabe no tamanho pedido, a letra diminui até caber (a conta é feita uma vez, quando a placa é pintada)
    function texto(g, s, x, y, px, cor, al) {
      g.font = FONTE(px); g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = cor;
      const PS = window.FutebolJS._pais; if (PS && PS.placa) { s = PS.placa(s); cor = PS.letra(g, cor); g.fillStyle = cor; }   // (8.1.2) a placa na língua e com os nomes do país do clube (paisMetro.js; só durante a obra de um lugar da cidade grande)
      const W = g._larg || (g.canvas ? g.canvas.width : 0);                // (8.1.2) numa placa do atlas, a largura é a da placa (era a da textura inteira: nome comprido saía cortado)
      if (W && x >= 0 && x <= W) { const cabe = Math.max(4, (al === 'left' ? W - x : al === 'right' ? x : 2 * Math.min(x, W - x)) - 2); let w = g.measureText(s).width; while (w > cabe && px > 3) { px = Math.max(3, px > 12 ? Math.floor(px * cabe / w) : px - 1); g.font = FONTE(px); w = g.measureText(s).width; } }
      g.fillText(s, x, y);
    }
    function fecharAtlas(B) {
      const L = B.atlas, PS = window.FutebolJS._pais; if (!L.length) return;
      for (const o of L) { o.pw = Math.max(4, Math.round(o.w * (o.ppm || 48))); o.ph = Math.max(4, Math.round(o.h * (o.ppm || 48))); }
      const ord = L.slice().sort((a, b) => b.ph - a.ph);
      const arruma = (AW) => { let x = 0, y = 0, lh = 0; for (const o of ord) { if (o.pw + 2 > AW) return 1e9; if (x + o.pw + 2 > AW) { x = 0; y += lh; lh = 0; } o.u = x + 1; o.v = y + 1; x += o.pw + 2; lh = Math.max(lh, o.ph + 2); } return y + lh; };
      let AW = 256, AH = arruma(AW); while (AH > AW) { AW *= 2; AH = arruma(AW); }
      let P2 = 16; while (P2 < AH) P2 *= 2; AH = P2;
      const tex = B.guardar(B.A.texCanvas(AW, AH, (g) => { for (const o of L) { g.save(); g.translate(o.u, o.v); g.beginPath(); g.rect(0, 0, o.pw, o.ph); g.clip(); g._larg = o.pw; if (PS && !o.puro) PS.pintar(g, () => o.d(g, o.pw, o.ph), o.plano === 'h', o.pw * o.ph); else o.d(g, o.pw, o.ph); g._larg = 0; g.restore(); } }));   // (8.1.2) as cores do país (paisMetro.js)
      const n = L.length, pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), uv = new Float32Array(n * 8), idx = new Uint16Array(n * 6);
      L.forEach((o, i) => {
        const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), rx = c, rz = -s, h = o.plano === 'h';
        const ux = h ? -s : 0, uy = h ? 0 : 1, uz = h ? -c : 0, nx = h ? 0 : s, ny = h ? 1 : 0, nz = h ? 0 : c, w2 = o.w / 2, h2 = o.h / 2;
        const P = [[-w2, -h2], [w2, -h2], [w2, h2], [-w2, h2]];
        P.forEach(([a, b], k) => { pos[i * 12 + k * 3] = o.x + rx * a + ux * b; pos[i * 12 + k * 3 + 1] = o.y + uy * b; pos[i * 12 + k * 3 + 2] = o.z + rz * a + uz * b; nor[i * 12 + k * 3] = nx; nor[i * 12 + k * 3 + 1] = ny; nor[i * 12 + k * 3 + 2] = nz; });
        const u0 = o.u / AW, u1 = (o.u + o.pw) / AW, v1 = 1 - o.v / AH, v0 = 1 - (o.v + o.ph) / AH;
        uv.set([u0, v0, u1, v0, u1, v1, u0, v1], i * 8); idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
      });
      const geo = B.guardar(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
      const m = new THREE.Mesh(geo, B.guardar(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5 }))); B.grupo.add(m);
    }

    // ================================================================ A OBRA (a sala vazia: piso, paredes, porta, divisória)
    // (8.1.15) do que é feito um piso que não disse: a cor média da textura. Marrom é tábua (16: o veio corre no comprido da tábua), o resto é lajota (20)
    function pisoDe(tex) {
      try { const c = tex.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 16) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } return r > g * 1.12 && g > b * 1.1 && (r - b) / r > 0.27 ? 16 : 20; } catch (e) { return 20; }
    }
    function obra(A, cfg) {
      const W = cfg.W, D = cfg.D, H = cfg.H || 2.7, x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
      const grupo = new THREE.Group(), Gc = new A.Geo();
      const R = { grupo, col: [], colJog: [], pisos: [], assentos: [], pessoas: [], extras: [], ocl: [], fundo: cfg.fundo || 0x120e0c, cam: { dist: cfg.dist || 6.2, pitch: 0.82 } };
      R.lim = { x0: x0 + 0.3, x1: x1 - 0.3, z0: z0 + 0.3, z1: z1 - 0.3 };
      const PS = window.FutebolJS._pais; if (PS && PS._L.tinta) { const pura = Gc._cor.bind(Gc); Gc._corPura = pura; Gc._cor = (c) => pura(PS.cor(c)); }   // (8.1.2) toda cor da sala passa pelo estilo do país (paisMetro.js)
      const B = { A, R, grupo, Gc, W, D, H, x0, x1, z0, z1, atlas: [], K: {}, guardar: A.guardar, h: hora(),
        box: (w, h, d, cor, x, y, z, topo) => Gc.box(w, h, d, cor, x, y, z, topo),
        bloq: (x, z, w, d) => R.col.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }),
        sentar: (x, z, fx, fz, h, tipo) => R.assentos.push({ x, z, fx, fz, h, tipo: tipo || 'cadeira' }) - 1,
        decal: (o) => { B.atlas.push(o); return o; }, com: (gt, fn) => { Gc.feito(gt, fn); } };   // (8.1.15) com(gt, fn): tudo o que fn desenhar é daquele material (os números estão no graficos.js)
      // o piso (textura própria, repetida) e as paredes (barrado embaixo, a cor de cima, o friso e o rodapé)
      const pt = cfg.piso || {}, tile = pt.m || 1.2, tex = A.guardar(A.texCanvas(32, 32, PS && pt.d ? (g, w, h) => PS.pintar(g, () => pt.d(g, w, h), true) : pt.d));
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const geo = A.guardar(new THREE.PlaneGeometry(W, D)), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / tile, uv.getY(i) * D / tile);
      const piso = new THREE.Mesh(geo, A.guardar(new THREE.MeshLambertMaterial({ map: tex, userData: { gfxMat: pt.gt || pisoDe(tex) } }))); piso.rotation.x = -Math.PI / 2; grupo.add(piso);   // (8.1.15) gfxMat: do que é o piso
      const HB = cfg.hb || 1.0, PB = cfg.baixo, PA = cfg.alto;
      for (const [y0, y1, c] of [[0, HB, PB], [HB, H, PA]]) {
        { const n = parseInt(String(c).slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; Gc.gt = r > g * 1.12 && g > b * 1.1 && (r - b) / r > 0.3 && r < 200 ? 0 : 13; }   // (8.1.15) parede pintada; a de baixo marrom é lambri de madeira (o graficos.js reconhece)
        Gc.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], c, [0, 0, 1]); Gc.quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], c, [0, 0, -1]);
        Gc.quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], c, [1, 0, 0]); Gc.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], c, [-1, 0, 0]);
      }
      Gc.gt = 0; const fr = cfg.friso || '#5a4030';
      Gc.box(W - 0.06, 0.04, 0.03, fr, 0, HB - 0.02, z0 + 0.015); Gc.box(0.03, 0.04, D - 0.06, fr, x0 + 0.015, HB - 0.02, 0); Gc.box(0.03, 0.04, D - 0.06, fr, x1 - 0.015, HB - 0.02, 0);
      Gc.box(W - 0.06, 0.1, 0.03, fr, 0, 0, z0 + 0.015); Gc.box(0.03, 0.1, D - 0.06, fr, x0 + 0.015, 0, 0); Gc.box(0.03, 0.1, D - 0.06, fr, x1 - 0.015, 0, 0);
      // a porta de saída (sul) e o capacho
      const pz = z1 - 0.03;
      Gc.quad([0.6, 0, pz], [-0.6, 0, pz], [-0.6, 2.2, pz], [0.6, 2.2, pz], cfg.porta || '#6a4428', [0, 0, -1]); Gc.box(1.2, 0.02, 0.7, '#3a3028', 0, 0, z1 - 0.5); Gc.box(1.0, 0.022, 0.5, cfg.capacho || '#8a5a2a', 0, 0, z1 - 0.5);
      R.entrada = { x: 0, z: z1 - 1.3, yaw: Math.PI / 2 }; R.saida = { x: 0, z: z1 - 0.8 };
      return B;
    }
    // a DIVISÓRIA do quarto (norte-sul, em x = xp), com o vão da porta entre za e zb. Malha própria (fica translúcida se tapar a câmera)
    function divisoria(B, xp, za, zb, cfg) {
      const Gd = new B.A.Geo(), e = 0.1, H = B.H, z0 = B.z0, z1 = B.z1, HB = cfg.hb || 1.0;
      for (const [a, b] of [[z0, za], [zb, z1]]) {
        if (b - a < 0.02) continue; const zc = (a + b) / 2, L = b - a;
        Gd.box(e, HB, L, cfg.baixo, xp, 0, zc); Gd.box(e, H - HB, L, cfg.alto, xp, HB, zc); Gd.box(e + 0.03, 0.04, L, cfg.friso || '#5a4030', xp, HB - 0.02, zc); Gd.box(e + 0.04, 0.1, L, cfg.friso || '#5a4030', xp, 0, zc);
        B.bloq(xp, zc, e + 0.02, L);
      }
      Gd.box(e, H - 2.15, zb - za, cfg.alto, xp, 2.15, (za + zb) / 2);                            // a parede em cima do vão
      Gd.box(e + 0.06, 0.06, zb - za + 0.12, cfg.batente || '#5a4030', xp, 2.1, (za + zb) / 2);   // o batente
      for (const zz of [za, zb]) Gd.box(e + 0.06, 2.12, 0.06, cfg.batente || '#5a4030', xp, 0, zz);
      const m = Gd.malha(B.A.MAT); B.grupo.add(m); B.R.ocl.push({ b: { x0: xp - 0.08, x1: xp + 0.08, z0, z1, y0: 0, y1: H }, mesh: m });
    }
    function luz(B, cor, f, alc, x, y, z) { const l = new THREE.PointLight(cor, f, alc); l.position.set(x, y, z); B.grupo.add(l); return l; }
    function luminaria(B, x, z, cor) { B.box(0.3, 0.05, 0.3, '#2a2a2e', x, B.H - 0.05, z); B.box(0.04, 0.25, 0.04, '#2a2a2e', x, B.H - 0.3, z); B.box(0.36, 0.2, 0.36, cor || '#f4e2b8', x, B.H - 0.5, z); }

    // ---- os móveis (no chão; f = para onde a frente olha, múltiplo de 90°). Local: a = para a frente, b = para a direita.
    function L2W(cx, cz, f, a, b) { const Fx = Math.cos(f), Fz = -Math.sin(f), Rx = Math.sin(f), Rz = Math.cos(f); return [cx + a * Fx + b * Rx, cz + a * Fz + b * Rz]; }
    function bxL(B, cx, cz, f, a, b, y, da, db, h, cor, topo) { const [x, z] = L2W(cx, cz, f, a, b), ex = Math.abs(Math.cos(f)) > 0.5; B.box(ex ? da : db, h, ex ? db : da, cor, x, y, z, topo); }
    function bloqL(B, cx, cz, f, da, db) { const ex = Math.abs(Math.cos(f)) > 0.5; B.bloq(cx, cz, ex ? da : db, ex ? db : da); }
    // prisma (mesa redonda, banquinho, vaso): n lados, de y0 a y1
    function prisma(B, x, z, r, y0, y1, cor, n) {
      n = n || 8; const Gc = B.Gc, P = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; P.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); }
      for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], mx = (p[0] + q[0]) / 2 - x, mz = (p[1] + q[1]) / 2 - z; Gc.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], cor, [mx, 0, mz]); Gc.tri([x, y1, z], [p[0], y1, p[1]], [q[0], y1, q[1]], cor, [0, 1, 0]); }
    }
    // a CAMA (cabeceira no norte): x, z = o centro; w × l; topo do colchão em 0,5. Devolve onde deita.
    function cama(B, o) {
      const { x, z, w, l } = o, zc = z - l / 2, mad = o.madeira || '#6a4428';
      B.box(w + 0.04, 0.22, l, mad, x, 0.08, z); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.06, 0.08, 0.06, mad, x + dx * (w / 2 - 0.02), 0, z + dz * (l / 2 - 0.04));
      const pano = B.Gc.gt; B.Gc.gt = 18;                                // (8.1.15) o colchão, a colcha e os travesseiros são de tecido
      B.box(w - 0.04, 0.18, l - 0.06, o.lencol || '#f2f2ee', x, 0.3, z + 0.01);                                         // o colchão com o lençol
      const lc = l * 0.66, zcol = z + l / 2 - lc / 2 + 0.006;
      B.box(w + 0.09, 0.205, lc, o.colcha, x, 0.3, zcol); B.box(w + 0.1, 0.03, 0.12, o.dobra || o.lencol || '#f2f2ee', x, 0.48, zcol - lc / 2 + 0.06);   // (a colcha sobra 4 cm de cada lado: nada de face no mesmo plano)   // a colcha e a dobra do lençol
      B.Gc.gt = pano;
      if (o.ferro) { B.box(w + 0.06, 0.05, 0.05, o.ferro, x, 1.12, zc + 0.03); B.box(w + 0.06, 0.05, 0.05, o.ferro, x, 0.7, zc + 0.03); for (let i = 0; i <= 6; i++) B.box(0.035, 1.12, 0.035, o.ferro, x - w / 2 - 0.02 + i * (w + 0.04) / 6, 0, zc + 0.03); B.box(w + 0.06, 0.05, 0.05, o.ferro, x, 0.62, z + l / 2 - 0.02); for (let i = 0; i <= 6; i++) B.box(0.035, 0.62, 0.035, o.ferro, x - w / 2 - 0.02 + i * (w + 0.04) / 6, 0, z + l / 2 - 0.02); }
      else { B.box(w + 0.08, o.cab || 1.05, 0.08, mad, x, 0, zc + 0.04); B.box(w + 0.1, 0.05, 0.1, o.madeira2 || mad, x, (o.cab || 1.05), zc + 0.04); }
      B.Gc.gt = 18; for (const p of o.trav || [{ dx: 0, cor: '#f2f2ee' }]) { B.box(p.w || Math.min(0.56, w - 0.12), 0.11, 0.32, p.cor, x + p.dx, 0.48, zc + 0.27); if (p.renda) B.box((p.w || 0.56) + 0.04, 0.02, 0.36, p.renda, x + p.dx, 0.5, zc + 0.27); } B.Gc.gt = pano;
      B.bloq(x, z, w + 0.1, l + 0.04);
      return { x, z, zc, l, w, topo: 0.48 };
    }
    // o cobertor de quem dorme (malha própria: aparece só com alguém deitado; a respiração mexe a altura)
    //   (o corpo deitado vai de 0,39 a 0,89 de altura e tem ~0,96 de largura com os braços: o cobertor cobre do queixo ao pé)
    function cobertor(B, x, cm, larg, cor) {
      const z0c = cm.zc + 0.66, comp = cm.l - 0.6, g = new B.A.Geo(); g.gt = 18;
      g.box(larg, 0.36, comp * 0.55, cor, 0, 0, comp * 0.275); g.box(larg - 0.04, 0.38, comp * 0.45, cor, 0, 0, comp * 0.775); g.box(larg - 0.1, 0.5, 0.4, cor, 0, 0, comp - 0.2); g.box(larg, 0.3, 0.04, cor, 0, -0.24, comp + 0.02);   // a coberta levanta sobre os pés
      g.box(larg + 0.02, 0.38, 0.12, '#f2f2ee', 0, 0.0, 0.0); g.box(larg + 0.06, 0.06, 0.16, mistura(cor, '#ffffff', 0.25), 0, 0.36, 0.06);
      const m = g.malha(B.A.MAT); m.position.set(x, 0.47, z0c); m.visible = false; B.grupo.add(m); return m;
    }
    function criado(B, x, z, cor, itens) {
      B.box(0.46, 0.52, 0.4, cor, x, 0, z); B.box(0.48, 0.03, 0.42, escuro(cor), x, 0.52, z); B.box(0.36, 0.015, 0.01, escuro(cor), x, 0.3, z + 0.205); B.box(0.06, 0.03, 0.02, '#c9a43a', x, 0.36, z + 0.21);
      B.bloq(x, z, 0.48, 0.42); if (itens) itens(0.55);
    }
    function abajur(B, x, z, y, cor) { B.box(0.12, 0.03, 0.12, '#3a3a3e', x, y, z); B.box(0.03, 0.22, 0.03, '#3a3a3e', x, y + 0.03, z); B.box(0.22, 0.16, 0.22, cor || '#f4e2b8', x, y + 0.22, z); }
    function guardaRoupa(B, x, z, f, larg, prof, alt, cor, puxador) {
      bxL(B, x, z, f, 0, 0, 0, prof, larg, alt, cor); bxL(B, x, z, f, 0, 0, alt, prof + 0.04, larg + 0.04, 0.05, escuro(cor));
      bxL(B, x, z, f, prof / 2 + 0.005, 0, 0.05, 0.01, 0.02, alt - 0.1, escuro(cor));
      for (const s of [-1, 1]) bxL(B, x, z, f, prof / 2 + 0.015, s * 0.07, alt * 0.48, 0.03, 0.03, 0.16, puxador || '#c9a43a');
      bloqL(B, x, z, f, prof + 0.04, larg + 0.04);
    }
    // sofá: len de comprimento, frente para f; devolve os lugares (do lado esquerdo para o direito de quem senta)
    function sofa(B, o) {
      const gt0 = B.Gc.gt; B.Gc.gt = 18;                                // (8.1.15) estofado
      const { x, z, f } = o, Lg = o.len || 2.1, P = 0.82, c1 = o.cor, c2 = o.cor2 || clareia(o.cor);
      bxL(B, x, z, f, 0, 0, 0.06, P - 0.18, Lg - 0.1, 0.28, c1);
      const n = o.lugares || 2, wl = (Lg - 0.36) / n;
      for (let i = 0; i < n; i++) bxL(B, x, z, f, 0.06, -Lg / 2 + 0.18 + wl * (i + 0.5), 0.34, P - 0.32, wl - 0.03, 0.12, c2);
      bxL(B, x, z, f, -P / 2 + 0.12, 0, 0.3, 0.22, Lg - 0.08, 0.6, c1);
      for (const s of [-1, 1]) bxL(B, x, z, f, 0, s * (Lg / 2 - 0.09), 0.06, P, 0.18, 0.56, c1);
      for (const al of o.almofadas || []) bxL(B, x, z, f, -P / 2 + 0.3, al.b, 0.46, 0.12, 0.34, 0.3, al.cor);
      B.Gc.gt = gt0;
      bloqL(B, x, z, f, P + 0.02, Lg + 0.02);
      const L = []; for (let i = 0; i < n; i++) { const [sx, sz] = L2W(x, z, f, 0.08, -Lg / 2 + 0.18 + wl * (i + 0.5)); L.push({ x: sx, z: sz, yaw: f, h: 0.46 }); }
      return L;
    }
    function poltrona(B, o) {
      const gt0 = B.Gc.gt; B.Gc.gt = 18;                                // (8.1.15) estofado
      const { x, z, f } = o, c1 = o.cor, c2 = o.cor2 || clareia(o.cor);
      bxL(B, x, z, f, 0, 0, 0.06, 0.66, 0.66, 0.3, c1); bxL(B, x, z, f, 0.05, 0, 0.36, 0.5, 0.52, 0.1, c2);
      bxL(B, x, z, f, -0.33, 0, 0.3, 0.2, 0.8, 0.72, c1); for (const s of [-1, 1]) bxL(B, x, z, f, 0, s * 0.33, 0.06, 0.82, 0.16, 0.56, c1);
      B.Gc.gt = gt0;
      bloqL(B, x, z, f, 0.84, 0.84); const [sx, sz] = L2W(x, z, f, 0.06, 0); return { x: sx, z: sz, yaw: f, h: 0.46 };
    }
    function cadeira(B, x, z, f, cor, cor2) {
      bxL(B, x, z, f, 0, 0, 0.44, 0.42, 0.42, 0.05, cor2 || cor); bxL(B, x, z, f, -0.19, 0, 0.49, 0.05, 0.42, 0.5, cor);
      for (const [a, b] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) bxL(B, x, z, f, a, b, 0, 0.04, 0.04, 0.44, escuro(cor));
      B.bloq(x, z, 0.42, 0.42); return { x, z, yaw: f, h: 0.5 };
    }
    function mesa(B, x, z, w, d, cor, alt) { const h = alt || 0.74; B.box(w, 0.04, d, cor, x, h - 0.04, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.05, h - 0.04, 0.05, escuro(cor), x + a * (w / 2 - 0.05), 0, z + b * (d / 2 - 0.05)); B.bloq(x, z, w + 0.02, d + 0.02); return h; }
    function mesaRedonda(B, x, z, r, cor) { prisma(B, x, z, r, 0.7, 0.74, cor, 10); prisma(B, x, z, 0.05, 0.04, 0.7, escuro(cor), 6); prisma(B, x, z, 0.22, 0, 0.04, escuro(cor), 8); B.bloq(x, z, r * 2, r * 2); return 0.74; }
    // a cozinha no norte: o balcão de xa a xb, o fogão em fgx, a pia em pix, os armários de cima
    function cozinha(B, xa, xb, o) {
      const z0 = B.z0, zc = z0 + 0.31, xc = (xa + xb) / 2, L = xb - xa;
      B.box(L, 0.86, 0.6, o.base, xc, 0, zc); B.box(L + 0.04, 0.04, 0.64, o.tampo, xc, 0.86, zc + 0.01); B.bloq(xc, zc, L + 0.04, 0.66);
      for (let x = xa + 0.3; x < xb - 0.1; x += 0.6) { B.box(0.01, 0.7, 0.01, escuro(o.base), x + 0.3, 0.08, zc + 0.305); B.box(0.08, 0.02, 0.02, '#c9ced4', x + 0.2, 0.68, zc + 0.31); }
      if (o.fogao != null) { const f = o.fogao; B.box(0.6, 0.02, 0.5, '#e8e8e4', f, 0.9, zc); for (const [dx, dz] of [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.12], [0.14, 0.12]]) B.box(0.14, 0.015, 0.14, '#2a2a2e', f + dx, 0.92, zc + dz); B.box(0.58, 0.5, 0.01, '#2a2a2e', f, 0.18, zc + 0.305); for (let i = 0; i < 4; i++) B.box(0.04, 0.04, 0.02, '#1c1c1f', f - 0.21 + i * 0.14, 0.76, zc + 0.31); }
      if (o.pia != null) { const p = o.pia; B.box(0.5, 0.02, 0.4, '#b8bec4', p, 0.89, zc); B.box(0.42, 0.01, 0.32, '#8a9096', p, 0.905, zc); B.box(0.04, 0.24, 0.04, '#c9ced4', p, 0.9, zc - 0.18); B.box(0.04, 0.04, 0.14, '#c9ced4', p, 1.1, zc - 0.12); }
      if (o.alto !== false) { B.box(L, 0.6, 0.34, o.armario || o.base, xc, 1.55, z0 + 0.17); for (let x = xa + 0.3; x < xb; x += 0.6) B.box(0.08, 0.02, 0.02, '#c9ced4', x, 1.6, z0 + 0.35); }
      return zc;
    }
    function geladeira(B, x, cor, alt) { const z0 = B.z0, h = alt || 1.72; B.box(0.68, h, 0.62, cor, x, 0, z0 + 0.32); B.box(0.69, 0.015, 0.625, escuro(cor), x, h * 0.66, z0 + 0.32); B.box(0.03, 0.32, 0.03, '#9aa0a6', x + 0.27, h * 0.66 + 0.12, z0 + 0.64); B.box(0.03, 0.4, 0.03, '#9aa0a6', x + 0.27, h * 0.66 - 0.5, z0 + 0.64); B.bloq(x, z0 + 0.32, 0.7, 0.64); return z0 + 0.635; }
    function planta(B, x, z, t, vaso, folha) { t = t || 1; prisma(B, x, z, 0.16 * t, 0, 0.3 * t, vaso || '#b5552e', 6); B.com(24, () => { B.box(0.34 * t, 0.36 * t, 0.34 * t, folha || '#4f8a3a', x, 0.3 * t, z); B.box(0.22 * t, 0.2 * t, 0.22 * t, clareia(folha || '#4f8a3a'), x + 0.06 * t, 0.62 * t, z - 0.04 * t); }); B.bloq(x, z, 0.36 * t, 0.36 * t); }
    // quadro na parede: lado 'N' (parede norte, olha para o sul), 'O' (oeste, olha para o leste), 'L' (leste), 'Dl'/'Do' (a divisória, face leste/oeste em x = xp)
    function naParede(B, lado, c, y, xp) {
      const e = 0.035;
      if (lado === 'N') return { x: c, z: B.z0 + e, ry: 0, eixo: 'x' };
      if (lado === 'O') return { x: B.x0 + e, z: c, ry: Math.PI / 2, eixo: 'z' };
      if (lado === 'L') return { x: B.x1 - e, z: c, ry: -Math.PI / 2, eixo: 'z' };
      if (lado === 'Dl') return { x: xp + 0.05 + e, z: c, ry: Math.PI / 2, eixo: 'z' };
      return { x: xp - 0.05 - e, z: c, ry: -Math.PI / 2, eixo: 'z' };
    }
    function quadro(B, lado, c, y, w, h, d, o) {
      o = o || {}; const p = naParede(B, lado, c, y, o.xp), mold = o.moldura, m = o.m || 0.04;
      if (mold) { const fx = p.eixo === 'x', dx = fx ? w + m * 2 : 0.03, dz = fx ? 0.03 : w + m * 2, nx = Math.sin(p.ry) * -0.005, nz = Math.cos(p.ry) * -0.005; B.box(dx, h + m * 2, dz, mold, p.x + nx, y - h / 2 - m, p.z + nz); }
      const sx = Math.sin(p.ry) * 0.012, sz = Math.cos(p.ry) * 0.012;
      return B.decal({ x: p.x + sx, y, z: p.z + sz, w, h, ry: p.ry, ppm: o.ppm || 48, d });
    }
    function tapete(B, x, z, w, d, desenho, ppm) { return B.decal({ x, y: 0.006, z, w, h: d, ry: 0, plano: 'h', ppm: ppm || 24, d: desenho }); }
    // a TV: o rack e o aparelho; a tela é uma malha própria (MeshBasic: acende e pisca quando alguém está vendo)
    function televisao(B, x, z, f, o) {
      o = o || {}; bxL(B, x, z, f, 0, 0, 0, 0.42, o.rack || 1.2, 0.48, o.corRack || '#5a3a22'); bxL(B, x, z, f, 0.212, 0, 0.12, 0.01, (o.rack || 1.2) - 0.1, 0.01, escuro(o.corRack || '#5a3a22')); bloqL(B, x, z, f, 0.44, (o.rack || 1.2) + 0.02);
      const crt = o.tipo === 'crt', y0 = 0.48;
      if (crt) { bxL(B, x, z, f, -0.02, 0, y0, 0.46, 0.62, 0.48, '#3a3a40'); bxL(B, x, z, f, 0.215, 0.22, y0 + 0.06, 0.02, 0.08, 0.36, '#2a2a2e'); bxL(B, x, z, f, -0.02, 0, y0 + 0.48, 0.2, 0.3, 0.04, '#2a2a2e'); }
      else { bxL(B, x, z, f, 0, 0, y0, 0.18, 0.3, 0.04, '#1c1c1f'); bxL(B, x, z, f, 0, 0, y0 + 0.04, 0.06, 0.04, 0.12, '#1c1c1f'); bxL(B, x, z, f, 0, 0, y0 + 0.14, 0.06, 0.9, 0.54, '#1c1c1f'); }
      const tw = crt ? 0.46 : 0.82, th = crt ? 0.34 : 0.46, ty = crt ? y0 + 0.07 + th / 2 : y0 + 0.18 + th / 2, ta = crt ? 0.232 : 0.033, [tx, tz] = L2W(x, z, f, ta, crt ? -0.04 : 0);
      const tela = new THREE.Mesh(B.guardar(new THREE.PlaneGeometry(tw, th)), B.guardar(new THREE.MeshBasicMaterial({ color: 0x14161a })));
      tela.position.set(tx, ty, tz); tela.rotation.y = f + Math.PI / 2; B.grupo.add(tela);
      return tela;
    }
    // a JANELA na parede (lado 'N' | 'L' | 'O'): moldura, peitoril e a vista (desenhada na hora em que entra: dia, fim de tarde ou noite)
    function janela(B, lado, c, w, cfg) {
      cfg = cfg || {}; const y0 = cfg.y0 || 1.0, h = cfg.h || 0.95, p = naParede(B, lado, c, 0), fx = p.eixo === 'x', mold = cfg.moldura || '#f2f2ee';
      const nx = Math.sin(p.ry), nz = Math.cos(p.ry), q = (a, b, dd, hh, y, cor, sai) => B.box(fx ? a : dd, hh, fx ? dd : a, cor, p.x + nx * sai + (fx ? b : 0), y, p.z + nz * sai + (fx ? 0 : b));
      q(w + 0.12, 0.06, 0.06, 0.08, y0 - 0.06, mold, 0.02); q(w + 0.12, 0.06, 0.18, 0.04, y0 - 0.04, mold, 0.06);       // o peitoril
      q(w + 0.12, 0.06, 0.06, 0.06, y0 + h, mold, 0.02); for (const s of [-1, 1]) q(0.06, s * (w / 2 + 0.03), 0.06, h, y0, mold, 0.02); q(0.04, 0, 0.05, h, y0, mold, 0.025);
      const hr = B.h, dia_ = hr >= 6.2 && hr < 17.6, tarde = hr >= 17.6 && hr < 18.8;
      B.decal({ x: p.x + nx * 0.006, y: y0 + h / 2, z: p.z + nz * 0.006, w, h, ry: p.ry, ppm: 40, d: (g, W, H) => {
        const ceu = dia_ ? ['#8fc8ec', '#cfe8f4'] : tarde ? ['#e8945a', '#f4c890'] : ['#0e1630', '#1c2a4a'];
        const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, ceu[0]); gr.addColorStop(1, ceu[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        if (!dia_ && !tarde) { g.fillStyle = '#f4f0d8'; g.fillRect(W * 0.72, H * 0.15, 4, 4); g.fillStyle = '#c8d0e0'; for (const [a, b] of [[0.2, 0.2], [0.45, 0.1], [0.6, 0.3], [0.1, 0.42]]) g.fillRect(W * a, H * b, 1, 1); }
        if (cfg.vista) cfg.vista(g, W, H, dia_, tarde);
        g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(2, 2, 3, H - 4); g.fillRect(W / 2 + 3, 2, 2, H - 4);
      } });
      if (cfg.cortina) B.com(18, () => { for (const s of [-1, 1]) q(0.2, s * (w / 2 + 0.05), 0.04, h + 0.25, y0 - 0.1, cfg.cortina, 0.07); });
      return { x: p.x, z: p.z, ry: p.ry };
    }
    function escuro(c) { return mistura(c, '#000000', 0.25); }
    function clareia(c) { return mistura(c, '#ffffff', 0.18); }
    function mistura(a, b, k) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = (s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k); return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1); }
    // um livro deitado / uma pilha / uma fileira em pé na prateleira (eixo 'x' ou 'z')
    function fileiraLivros(B, x, y, z, eixo, n, cores, prof, comp) { let p = 0; for (let i = 0; i < n; i++) { const e = 0.04 + (i % 3) * 0.012, h = 0.2 + ((i * 7) % 5) * 0.025, c = cores[i % cores.length]; if (eixo === 'x') B.box(e, h, prof || 0.16, c, x + p + e / 2, y, z); else B.box(prof || 0.16, h, e, c, x, y, z + p + e / 2); p += e + 0.006; if (comp && p > comp) break; } }
    function pilha(B, x, y, z, cores, w, d) { let yy = y; for (const c of cores) { B.box(w || 0.22, 0.045, d || 0.3, c, x, yy, z); B.box((w || 0.22) - 0.02, 0.047, (d || 0.3) - 0.04, '#f2efe4', x + 0.012, yy, z); yy += 0.05; } return yy; }
    function bola(B, x, y, z, r) { const a = r * 2, b = r * 1.45; B.box(a, b, b, '#f4f4ec', x, y - b / 2, z); B.box(b, a, b, '#f4f4ec', x, y - r, z); B.box(b, b, a, '#f4f4ec', x, y - b / 2, z); for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) B.box(dx ? 0.012 : r * 0.6, dy ? 0.012 : r * 0.6, dz ? 0.012 : r * 0.6, '#1c1c1f', x + dx * (r + 0.004), y - r * 0.3 + dy * (r + 0.004), z + dz * (r + 0.004)); }   // y = o alto da bola

    // ================================================================ AS POSES (dt de verdade; nada de alocação por quadro)
    const t_ = (A, dt) => (A.tP = (A.tP || 0) + (dt || 0.016));
    function poseDeitado(A, m, r) {                                     // deitado de costas na cama (a raiz fica nos pés; A.cama.y = o colchão)
      const es = A.opt.escala || 1; r.rotation.z = Math.PI / 2; r.position.y = A.camaY + 0.09 * es;
      m.pernaE.rotation.z = m.pernaD.rotation.z = 0; usarJoelhos(m, 0, 0); m.corpo.rotation.z = 0;
      const v = A.deitaVar;
      if (v === 'teto') { for (const b of [m.bracoE, m.bracoD]) { b.rotation.z = 0.14; b.rotation.x = 0; usarCotovelo(b, 0, 0.15); } }   // acordada por cima da colcha, os braços soltos, olhando o teto
      else { m.bracoE.rotation.z = m.bracoD.rotation.z = 0.06; m.bracoE.rotation.x = m.bracoD.rotation.x = 0; usarCotovelo(m.bracoE, 0, 0); usarCotovelo(m.bracoD, 0, 0); }
      if (m.cabecaLigada) usarCabeca(m, 0);
    }
    //   (medido no boneco: o ombro fica a 1,1 m; braço z = levanta para a frente, cotovelo = dobra; em pé, z 0,8 + cotovelo 0,35 põe a mão
    //   sobre um balcão de 0,9 a meio metro do corpo; sentado, z 0,7 + cotovelo 0,55 põe a mão sobre uma mesa de 0,74; z 0,75 + cotovelo 2,0
    //   leva a mão à boca; rotation.x positivo no braço direito (negativo no esquerdo) fecha a mão para o meio do corpo)
    const braco = (b, z, x, c) => { b.rotation.z = z; b.rotation.x = x; usarCotovelo(b, 0, c); };
    const cab = (m, v) => { if (m.cabecaLigada) usarCabeca(m, v); };
    const onda = (t, per, ini, dur) => { const c = t % per; return c > ini && c < ini + dur ? Math.sin((c - ini) / dur * Math.PI) : 0; };
    //   (7.6.22, revisão: os ângulos saem de uma busca no próprio boneco — braco(z, x, cotovelo) — com o cotovelo sempre fora do tronco)
    //   orelha (E): 1,55 / −0,55 / 2,5 · boca (D): 1,4 / 0,55 / 0,75 · olhos (D): 1,45 / 0,55 / 1,1 · objeto com as duas mãos na frente
    //   (livro, caderno, crochê, tigela): 1,2 / ±0,45 / 0 (mãos a 55 cm, 11 cm do meio, na altura 1,06) · sobre o balcão: 0,85 / ±0,3 / 0,1 ·
    //   escrevendo sentado: 0,65 / 0,3 / 0,55 · segurando sentado: 0,6 / 0,3 / 0,7 · a outra mão na mesa: 0,35 / −0,3 / 0,95
    function poseCochilo(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoE, 0.35, -0.3, 0.95); braco(m.bracoD, 0.35, 0.3, 0.95); m.corpo.rotation.z = 0.12; cab(m, 0.3 + Math.sin(t * 1.4) * 0.02); }
    function poseMexe(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoD, 0.85 + Math.sin(t * 3.2) * 0.06, 0.3 + Math.cos(t * 3.2) * 0.08, 0.1); braco(m.bracoE, 0.85, -0.3, 0.1); cab(m, -0.25); }
    function poseCoa(A, m, r, dt) { const t = t_(A, dt), k = 0.5 + 0.5 * Math.sin(t * 0.9); braco(m.bracoD, 1.1 + k * 0.05, 0.35, 1.0); if (A.pC) A.pC.rotation.z = -0.05 - k * 0.45; braco(m.bracoE, 0.85, -0.3, 0.1); cab(m, -0.2); }
    function poseCafeEmPe(A, m, r, dt) { const t = t_(A, dt), g = onda(t, 6, 4.3, 1.4); braco(m.bracoD, 0.25 + g * 1.25, 0.3 + g * 0.25, 1.4 - g * 0.55); braco(m.bracoE, 0.05, -0.04, 0.2); cab(m, g * 0.08); }
    function poseFoto(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoD, 1.8 + Math.sin(t * 0.7) * 0.03, 0.3, 0.1); braco(m.bracoE, 0.05, -0.04, 0.3); cab(m, -0.05); }
    function poseArranja(A, m, r, dt) { const t = t_(A, dt), a = Math.sin(t * 1.6), b = Math.sin(t * 1.6 + 1.7); braco(m.bracoE, 1.15 + a * 0.06, -0.4, 0.05 + a * 0.05); braco(m.bracoD, 1.15 + b * 0.06, 0.4, 0.05 + b * 0.05); cab(m, -0.3); }
    function poseBuque(A, m) { braco(m.bracoD, 0.4, 0.3, 1.2); braco(m.bracoE, 0.05, -0.04, 0.3); cab(m, -0.2); }
    function poseControle(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoD, 0.55, 0.3, 0.65 + onda(t, 9, 0, 0.4) * 0.2); braco(m.bracoE, 0.35, -0.3, 0.95); }
    function poseEscreveMesa(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoD, 0.5 + Math.sin(t * 7) * 0.012, 0.3 + Math.sin(t * 3.1) * 0.015, 1.05); braco(m.bracoE, 0.35, -0.3, 0.95); if (A.pC) A.pC.rotation.x = Math.sin(t * 7) * 0.06; cab(m, -0.3); }
    function poseMassa(A, m, r, dt) { const t = t_(A, dt), s = Math.sin(t * 4.2); braco(m.bracoE, 0.85 + s * 0.06, -0.3, 0.1 + s * 0.08); braco(m.bracoD, 0.85 - s * 0.06, 0.3, 0.1 - s * 0.08); cab(m, -0.32); }
    function poseCaderno(A, m) { braco(m.bracoE, 1.2, -0.45, 0); braco(m.bracoD, 1.2, 0.45, 0); cab(m, -0.25); }
    function poseJanela(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoE, 0.35, -0.3, 1.2); braco(m.bracoD, 0.35, 0.3, 1.2); m.corpo.rotation.z = -0.04 + Math.sin(t * 0.6) * 0.012; cab(m, 0.04); }
    function poseAbraca(A, m) { braco(m.bracoE, 1.2, -0.45, 0.1); braco(m.bracoD, 1.2, 0.45, 0.1); cab(m, -0.15); }
    function poseCelularSent(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoD, 1.2, 0.45, 0.1 + onda(t, 5, 0, 0.25) * 0.1); braco(m.bracoE, 0.35, -0.3, 0.95); cab(m, -0.3); }
    function poseMicrofone(A, m, r, dt) {                              // narrando: o microfone na boca, a outra mão gesticulando; a cada ~9 s, o GOL (os dois braços para cima)
      const t = t_(A, dt), gol = onda(t, 9, 7.4, 1.6), g = Math.sin(t * 4.5);
      const ab = Math.min(1, gol * 3), dc = 1 - Math.min(1, gol * 2), sb = Math.max(0, gol - 0.33) / 0.67; braco(m.bracoD, 1.5 + sb * 1.4, 0.55 - ab * 0.75, 0.85 * dc); braco(m.bracoE, 0.6 + (g * 0.22) * dc + sb * 2.3, -0.2 + ab * 0.4, (0.85 + g * 0.3) * dc); cab(m, 0.05 + gol * 0.15);   // no GOL os braços abrem para fora antes de subir (não passam pelo rosto)
    }
    function poseRadinho(A, m, r, dt) { const t = t_(A, dt), gol = onda(t, 10, 8.3, 1.7), g = Math.sin(t * 3.6); const sb = Math.max(0, gol - 0.33) / 0.67, dc = 1 - Math.min(1, gol * 2); braco(m.bracoE, 1.95, 0.15, 2.0); braco(m.bracoD, 0.6 + g * 0.2 * dc + sb * 2.3, 0.2 - Math.min(1, gol * 3) * 0.4, (0.9 + g * 0.3) * dc); cab(m, gol * 0.12); }
    function poseEstuda(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoD, 0.65 + Math.sin(t * 2.2) * 0.03, 0.3, 0.55 + Math.sin(t * 6) * 0.04); braco(m.bracoE, 0.35, -0.3, 0.95); cab(m, -0.32); }
    function poseAponta(A, m, r, dt) { const t = t_(A, dt), k = Math.sin(t * 1.3); braco(m.bracoD, 2.1 + k * 0.15, 0.15, 0.1); braco(m.bracoE, 0.35, -0.3, 1.2); cab(m, 0.15); }
    function poseNovela(A, m, r, dt) { const t = t_(A, dt), ch = Math.min(1, onda(t, 8, 1.0, 6.5) * 1.6); braco(m.bracoD, 0.6 + ch * 1.15, 0.3 + ch * 0.05, 0.7 - ch * 0.05); braco(m.bracoE, 0.35, -0.3, 0.95); cab(m, -0.05 - ch * 0.12); }
    function posePes(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoE, 0.15, 0.12, 0.4); braco(m.bracoD, 0.15, -0.12, 0.4); m.corpo.rotation.z = 0.16; cab(m, 0.14 + Math.sin(t * 0.8) * 0.03); }
    function poseTelefone(A, m, r, dt) { const t = t_(A, dt), g = Math.sin(t * 3.4); braco(m.bracoE, 1.95, 0.15, 2.0); braco(m.bracoD, 0.5 + g * 0.22, 0.2, 0.9 + g * 0.2); m.corpo.rotation.z = Math.sin(t * 0.8) * 0.02; }
    function poseRemedio(A, m, r, dt) { const t = t_(A, dt), c = (t * 0.8) % 2, k = c < 1 ? c : 2 - c; braco(m.bracoD, 0.65 + k * 0.08, 0.3 + k * 0.1, 0.55); braco(m.bracoE, 0.35, -0.3, 0.95); cab(m, -0.32); }
    function poseCroche(A, m, r, dt) { const t = t_(A, dt), k = Math.sin(t * 9) * 0.04; braco(m.bracoE, 1.2 - k, -0.45, 0.05 + k); braco(m.bracoD, 1.2 + k, 0.45, 0.05 - k); m.corpo.rotation.z = (A.balanco || 0); cab(m, -0.25); }
    function poseRadio(A, m) { braco(m.bracoE, 0.35, -0.3, 0.95); braco(m.bracoD, 0.35, 0.3, 0.95); m.corpo.rotation.z = (A.balanco || 0); cab(m, 0.05); }
    function poseRega(A, m, r, dt) { const t = t_(A, dt), k = 0.5 + 0.5 * Math.sin(t * 0.8); braco(m.bracoD, 0.6 + k * 0.05, 0.3, 1.45); if (A.pC) A.pC.rotation.z = -0.1 - k * 0.45; braco(m.bracoE, 0.05, -0.04, 0.4); cab(m, -0.15); }
    function poseBolo(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoE, 1.2, -0.45, 0); braco(m.bracoD, 1.3 + Math.sin(t * 5) * 0.05, 0.5 + Math.cos(t * 5) * 0.06, 0.05); cab(m, -0.3); }
    function poseLivroSent(A, m) { braco(m.bracoE, 1.2, -0.45, 0); braco(m.bracoD, 1.2, 0.45, 0); cab(m, -0.3); }
    function poseArruma(A, m, r, dt) { const t = t_(A, dt); braco(m.bracoD, 1.5, 0.55, 0.85); if (A.pC) A.pC.position.z = 0.07 + Math.sin(t * 4) * 0.035; braco(m.bracoE, 0.35, -0.3, 1.2); m.corpo.rotation.z = -0.04; }
    function poseEscova(A, m, r, dt) { const t = t_(A, dt), g = Math.sin(t * 5), ui = onda(t, 7, 5.6, 1.4); braco(m.bracoD, 1.5, 0.55, 0.85); braco(m.bracoE, 1.2 + g * 0.25 + ui * 1.0, -0.2 + Math.min(1, ui * 3) * 0.45, (0.4 + g * 0.2) * (1 - ui * 0.8)); cab(m, 0.08 + ui * 0.1); }
    function poseComeSent(A, m, r, dt) { const t = t_(A, dt), mo = onda(t, 4.5, 3.2, 1.3); braco(m.bracoD, 0.6 + mo * 0.9, 0.3 + mo * 0.25, 0.7 + mo * 0.15); braco(m.bracoE, 0.35, -0.3, 0.95); cab(m, -0.2 + mo * 0.12); }
    function poseCafeSent(A, m, r, dt) { const t = t_(A, dt), g = onda(t, 6, 4.4, 1.2); braco(m.bracoD, 0.6 + g * 0.9, 0.3 + g * 0.25, 0.7 + g * 0.15); braco(m.bracoE, 0.35, -0.3, 0.95); cab(m, g * 0.08); }

    // ================================================================ OS OBJETOS NA MÃO (feitos uma vez por visita e reaproveitados)
    //   naPonta: na ponta do antebraço (a mão), apontando para baixo do braço; noCorpo: preso no corpo (livro aberto, jornal)
    function naPonta(A, lado, obj) { const b = lado === 'E' ? A.m.bracoE : A.m.bracoD, ant = b.cotovelo || b; obj.position.set(0, -0.65 - (b.cotovelo ? b.cotovelo.position.y : 0), 0); obj.rotation.set(0, 0, 0); ant.add(obj); return obj; }
    function noCorpo(A, obj, x, y, z, rz) { obj.position.set(x, y, z); obj.rotation.set(0, 0, rz || 0); A.m.corpo.add(obj); return obj; }
    function grupoDe(g, y) { const m = g.malha(api.MAT); if (y) m.position.y = y; const gr = new THREE.Group(); gr.add(m); return gr; }
    const PROPS = {
      xicara: () => { const g = G(); g.box(0.07, 0.07, 0.07, '#f4f4ec', 0, 0.06, 0); g.box(0.075, 0.01, 0.075, '#5a3a22', 0, 0.12, 0); g.box(0.025, 0.04, 0.012, '#f4f4ec', 0.05, 0.08, 0); return grupoDe(g, -0.1); },
      chaleira: () => { const g = G(); g.box(0.15, 0.13, 0.13, '#2f6ab0', 0, 0.0, 0); g.box(0.1, 0.02, 0.08, '#f4f4ec', 0, 0.13, 0); g.box(0.13, 0.025, 0.025, '#2f6ab0', 0.11, 0.08, 0); g.box(0.03, 0.03, 0.03, '#f4f4ec', 0.17, 0.09, 0); g.box(0.02, 0.06, 0.02, '#1c1c1f', -0.04, 0.15, 0); g.box(0.08, 0.02, 0.02, '#1c1c1f', 0, 0.2, 0); g.box(0.02, 0.06, 0.02, '#1c1c1f', 0.04, 0.15, 0); const gr = grupoDe(g, -0.2); return gr; },   // a chaleira esmaltada azul (a alça preta em cima, o bico para +x)
      buque: () => { const g = G(); for (const [dx, dz] of [[0, 0], [0.04, 0.03], [-0.035, 0.035], [0.02, -0.04]]) { g.box(0.012, 0.26, 0.012, '#3f8a3a', dx * 0.4, 0, dz * 0.4); g.box(0.06, 0.025, 0.06, '#f8f8f0', dx, 0.26, dz); g.box(0.025, 0.03, 0.025, '#f2c230', dx, 0.27, dz); } g.box(0.06, 0.08, 0.06, '#c8352b', 0, 0.08, 0); return grupoDe(g, -0.18); },
      jornal: () => { const g = G(); g.box(0.015, 0.4, 0.5, '#ecebe2', 0, 0, 0); g.box(0.004, 0.06, 0.44, '#2a2a2a', 0.009, 0.31, 0); for (let i = 0; i < 6; i++) g.box(0.004, 0.018, 0.2, '#7a7a7a', 0.009, 0.06 + i * 0.04, -0.12); g.box(0.004, 0.14, 0.18, '#9a9a9a', 0.009, 0.1, 0.12); return g.malha(api.MAT); },
      controle: () => { const g = G(); g.box(0.04, 0.16, 0.025, '#1c1c1f', 0, 0, 0); g.box(0.015, 0.015, 0.01, '#c8352b', 0, 0.06, 0.014); return grupoDe(g, -0.06); },
      caneta: () => { const g = G(); g.box(0.02, 0.16, 0.02, '#f2c230', 0, 0, 0); g.box(0.022, 0.03, 0.022, '#1c1c1f', 0, 0.16, 0); return grupoDe(g, -0.08); },
      celular: () => { const g = G(); g.box(0.08, 0.15, 0.015, '#1c1c1f', 0, 0, 0); g.box(0.07, 0.12, 0.017, '#7ab8e8', 0, 0.005, 0); return grupoDe(g, -0.05); },
      caderno: () => { const g = G(); g.box(0.24, 0.012, 0.34, '#6a3a1a', 0, 0.1, 0); g.box(0.21, 0.01, 0.155, '#f4ecd8', 0, 0.112, -0.083); g.box(0.21, 0.01, 0.155, '#f4ecd8', 0, 0.112, 0.083); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) g.box(0.012, 0.004, 0.11, '#5a4a3a', -0.07 + i * 0.045, 0.122, s * 0.083); return grupoDe(g, -0.1); },
      livro: (cor) => { const g = G(); g.box(0.22, 0.02, 0.32, cor || '#2a5a8a', 0, 0.1, 0); g.box(0.2, 0.012, 0.145, '#f4f0e0', 0, 0.115, -0.077); g.box(0.2, 0.012, 0.145, '#f4f0e0', 0, 0.115, 0.077); for (let i = 0; i < 4; i++) g.box(0.012, 0.004, 0.1, '#7a7a80', -0.06 + i * 0.04, 0.123, -0.077); return grupoDe(g, -0.1); },
      microfone: () => { const g = G(); g.box(0.03, 0.14, 0.03, '#1c1c1f', 0, 0, 0); g.box(0.055, 0.06, 0.055, '#9aa0a6', 0, 0.14, 0); g.box(0.058, 0.01, 0.058, '#2a2a2e', 0, 0.17, 0); return grupoDe(g, -0.07); },
      radinho: () => { const g = G(); g.box(0.1, 0.14, 0.04, '#c8352b', 0, 0, 0); g.box(0.07, 0.05, 0.042, '#e8e2d0', 0, 0.07, 0); g.box(0.006, 0.12, 0.006, '#c9ced4', 0.04, 0.14, 0); return grupoDe(g, -0.08); },
      escova: () => { const g = G(); g.box(0.03, 0.13, 0.02, '#e86a9a', 0, 0, 0); g.box(0.06, 0.08, 0.035, '#e86a9a', 0, 0.13, 0); g.box(0.05, 0.06, 0.02, '#2a2a2e', 0, 0.14, 0.022); return grupoDe(g, -0.06); },
      marcatexto: () => { const g = G(); g.box(0.018, 0.12, 0.018, '#f2e030', 0, 0, 0); g.box(0.02, 0.03, 0.02, '#1c1c1f', 0, 0.12, 0); return grupoDe(g, -0.04); },
      lenco: () => { const g = G(); g.box(0.09, 0.09, 0.02, '#f8f8f4', 0, 0, 0); g.box(0.05, 0.04, 0.025, '#f8f8f4', 0.02, -0.05, 0); return grupoDe(g, -0.05); },
      batom: () => { const g = G(); g.box(0.02, 0.07, 0.02, '#c9a43a', 0, 0, 0); g.box(0.016, 0.03, 0.016, '#c8202a', 0, 0.07, 0); return grupoDe(g, -0.03); },
      agulha: () => { const g = G(); g.box(0.008, 0.16, 0.008, '#c9ced4', 0, 0, 0); return grupoDe(g, -0.05); },
      croche: () => { const g = G(); g.box(0.2, 0.012, 0.2, '#f4f0e2', 0, 0, 0); g.box(0.12, 0.014, 0.12, '#e8a0b4', 0, 0.002, 0); g.box(0.04, 0.03, 0.18, '#f4f0e2', -0.08, -0.02, 0.04); return grupoDe(g); },
      regador: () => { const g = G(); g.box(0.16, 0.14, 0.12, '#3a8a5a', 0.04, -0.04, 0); g.box(0.16, 0.02, 0.02, '#3a8a5a', 0.17, 0.06, 0); g.box(0.04, 0.04, 0.04, '#2f7a4a', 0.26, 0.07, 0); g.box(0.12, 0.02, 0.02, '#2f7a4a', -0.02, 0.17, 0); g.box(0.02, 0.1, 0.02, '#2f7a4a', -0.08, 0.08, 0); g.box(0.02, 0.06, 0.02, '#2f7a4a', 0.04, 0.12, 0); const gr = grupoDe(g, -0.18); return gr; },   // o bico para +x (a frente do corpo), a alça em cima
      tigela: () => { const g = G(); g.box(0.2, 0.05, 0.2, '#2f5fa8', 0, -0.03, 0); g.box(0.26, 0.08, 0.26, '#3a6ab8', 0, 0.03, 0); g.box(0.27, 0.015, 0.27, '#f4f4ec', 0, 0.075, 0); g.box(0.22, 0.012, 0.22, '#f2d070', 0, 0.072, 0); return grupoDe(g); },
      colher: () => { const g = G(); g.box(0.015, 0.2, 0.015, '#9a6a3a', 0, 0, 0); g.box(0.04, 0.05, 0.015, '#9a6a3a', 0, -0.03, 0); return grupoDe(g, -0.08); },
      almofada: () => { const g = G(); g.box(0.14, 0.32, 0.4, '#8a3a4a', 0, 0, 0); g.box(0.15, 0.04, 0.42, '#6a2a38', 0, 0.14, 0); return grupoDe(g); },
      cigarro: () => { const g = G(); g.box(0.012, 0.08, 0.012, '#f4f4ec', 0, 0, 0); g.box(0.013, 0.013, 0.013, '#e8742a', 0, 0.08, 0); return grupoDe(g, -0.03); },
    };
    function propDe(C, k, arg) { const P = C.pool || (C.pool = {}), key = k + (arg || ''); let o = P[key]; if (!o) { o = P[key] = PROPS[k](arg); o.traverse((q) => { if (q.geometry) api.guardar(q.geometry); }); } if (o.parent) o.parent.remove(o); o.visible = true; return o; }

    // ================================================================ AS CASAS (a planta de cada uma)
    //   Em todas: a porta no sul (x = 0), a câmera vem do sul, o quarto atrás da divisória (com o vão perto da porta), a sala e a cozinha
    //   do outro lado. Cada canto onde a pessoa fica: x, z, yaw, h (sentado), ap (onde para em pé antes de sentar/deitar).
    const pxl = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    function rostoFoto(g, x, y, pele, cabelo, roupa, o) {              // um retratinho de pixel: cabeça, cabelo, olhos, sorriso, ombros
      o = o || {}; pxl(g, roupa, x - 6, y + 9, 12, 7); pxl(g, pele, x - 1, y + 7, 3, 3); pxl(g, pele, x - 4, y, 8, 8);
      pxl(g, cabelo, x - 5, y - 2, 10, 3); pxl(g, cabelo, x - 5, y, 2, o.longo ? 9 : 4); pxl(g, cabelo, x + 3, y, 2, o.longo ? 9 : 4);
      if (o.cachos) { pxl(g, cabelo, x - 6, y - 1, 12, 4); pxl(g, cabelo, x - 7, y + 1, 2, 4); pxl(g, cabelo, x + 5, y + 1, 2, 4); }
      if (o.coque) pxl(g, cabelo, x - 2, y - 5, 4, 3);
      pxl(g, '#1c1c1f', x - 3, y + 3, 1, 1); pxl(g, '#1c1c1f', x + 1, y + 3, 1, 1); pxl(g, o.boca || '#a03a3a', x - 1, y + 6, 3, 1);
      if (o.bigode) pxl(g, o.bigode, x - 2, y + 5, 5, 1);
      if (o.oculos) { pxl(g, '#2a2a2e', x - 4, y + 2, 3, 1); pxl(g, '#2a2a2e', x + 1, y + 2, 3, 1); }
    }

    // ---------------------------------------------------------------- O SEU VALDEMAR (9 × 7): o chão vermelhão encerado, a cama de casal de
    //   que ele só usa um lado (o da Cida arrumado, com o travesseiro de renda), a foto da Cida com as margaridas da Zefa no aparador,
    //   o coador de pano e o filtro de barro, a mesa com a toalha xadrez, a poltrona de frente para a TV de tubo (a sinuca), o taco
    //   e o diploma de campeão do bar do Jairo, o avental do lanche pendurado na cadeira do quarto.
    const CASA_V = {
      cama: { cama: 'cama', bx: -2.7, ap: { x: -1.88, z: -1.95 }, beira: { x: -2.42, z: -2.15, yaw: LESTE, h: 0.48 }, dorme: true },
      cida: { x: -0.5, z: -2.6, yaw: NORTE },
      cafe: { x: 2.45, z: -2.47, yaw: NORTE },
      cozinha: { x: 3.15, z: -2.47, yaw: NORTE },
      mesa: { x: 3.35, z: -1.25, yaw: OESTE, h: 0.5, ap: { x: 3.35, z: -0.62 } },
      lista: { x: 3.35, z: -1.25, yaw: OESTE, h: 0.5, ap: { x: 3.35, z: -0.62 } },
      tv: { x: 2.62, z: 1.45, yaw: LESTE, h: 0.46, ap: { x: 3.42, z: 1.45 } },
      cochilo: { x: 2.62, z: 1.45, yaw: LESTE, h: 0.46, ap: { x: 3.42, z: 1.45 }, dorme: 'cochilo' },
    };
    function construirValdemar(A) {
      const B = obra(A, { W: 9, D: 7, fundo: 0x140f0c, dist: 6.4, baixo: '#b89a72', alto: '#ece2c8', friso: '#6a4a2e', porta: '#5b3a22', capacho: '#7a2a22',
        piso: { m: 1.0, d: (g, w, h) => { pxl(g, '#8e3026', 0, 0, w, h); pxl(g, '#983629', 3, 4, 12, 6); pxl(g, '#87291f', 18, 15, 10, 8); pxl(g, '#a2402f', 6, 22, 5, 3); pxl(g, '#a2402f', 24, 3, 4, 2); pxl(g, 'rgba(255,220,200,0.12)', 10, 9, 6, 2); pxl(g, '#7e2a21', 0, 31, w, 1); pxl(g, '#7e2a21', 31, 0, 1, h); } } });
      const Dv = { baixo: '#b89a72', alto: '#ece2c8', friso: '#6a4a2e', batente: '#5b3a22' }; divisoria(B, -1.4, 0.9, 1.9, Dv);
      const { x0, x1, z0 } = B;
      // ---- O QUARTO: a cama de casal (o lado dele, o leste, com o travesseiro amassado; o da Cida, o oeste, com a renda)
      const cm = cama(B, { x: -3.05, z: -2.45, w: 1.4, l: 2.0, colcha: '#8a6a9a', dobra: '#f4f0e4', madeira: '#5b3a22', cab: 1.15, trav: [{ dx: -0.35, cor: '#f6f2e6', renda: '#fbf8ee', w: 0.54 }, { dx: 0.35, cor: '#e4e0d4', w: 0.54 }] });
      B.box(0.6, 0.012, 0.9, '#a88ab8', -3.4, 0.505, -2.05);                                                         // a colcha do lado dela: lisa, sem ninguém
      criado(B, -1.95, -3.15, '#6a4428', (y) => { B.box(0.12, 0.1, 0.06, '#2a2a2e', -2.05, y, -3.2); B.box(0.08, 0.06, 0.01, '#f4f0d8', -2.05, y + 0.02, -3.165); B.box(0.07, 0.12, 0.07, '#cfe8f0', -1.83, y, -3.1); B.box(0.16, 0.015, 0.05, '#3a3a40', -1.92, y, -3.02); });   // o despertador, o copo d'água e os óculos dele
      criado(B, -4.12, -3.15, '#6a4428', (y) => { B.box(0.3, 0.01, 0.26, '#f8f4e8', -4.12, y, -3.15); B.box(0.14, 0.035, 0.2, '#7a3a4a', -4.16, y + 0.01, -3.17); B.box(0.12, 0.015, 0.04, '#c9a43a', -4.02, y + 0.01, -3.05); });   // o lado dela: o paninho de crochê, o livro com marcador e os óculos de leitura
      abajur(B, -4.18, -3.26, 0.55, '#f4e8d0'); abajur(B, -2.03, -3.28, 0.55, '#f4e8d0');
      quadro(B, 'N', -3.05, 1.78, 0.52, 0.4, (g, w, h) => { pxl(g, '#c8b48a', 0, 0, w, h); pxl(g, '#b09870', 0, h - 6, w, 6); rostoFoto(g, w * 0.36 | 0, 6, '#c98e65', '#3a2a1a', '#2a2a30', { bigode: '#2a1a12' }); rostoFoto(g, w * 0.64 | 0, 6, '#e0b090', '#3a2a1a', '#f4f0e8', { cachos: true }); pxl(g, '#f4f0e8', (w * 0.64 | 0) - 7, 15, 14, 9); pxl(g, 'rgba(90,60,30,0.25)', 0, 0, w, h); }, { moldura: '#c9a43a', ppm: 56 });   // o casamento
      guardaRoupa(B, -4.16, 0.35, LESTE, 1.8, 0.58, 2.1, '#5b3a22');
      B.box(0.012, 1.5, 0.42, '#b8d0dc', -3.855, 0.35, 0.35);                                                      // o espelho na porta do guarda-roupa
      const cq = cadeira(B, -3.3, 1.25, LESTE, '#5b3a22'); void cq;
      B.box(0.08, 0.5, 0.4, '#e8e2d2', -3.5, 0.62, 1.25); B.box(0.085, 0.05, 0.42, '#c8352b', -3.5, 0.95, 1.25);        // o avental do lanche, pendurado no encosto
      tapete(B, -2.0, -2.35, 0.5, 1.05, (g, w, h) => { pxl(g, '#6a4a7a', 0, 0, w, h); pxl(g, '#8a6a9a', 2, 2, w - 4, h - 4); for (let y = 4; y < h - 4; y += 4) pxl(g, '#a88ab8', 3, y, w - 6, 1); });
      // ---- A SALA: o aparador da Cida (o retrato, as margaridas, a vela)
      B.box(1.0, 0.8, 0.36, '#6a4428', -0.5, 0, z0 + 0.2); B.box(1.04, 0.03, 0.38, '#5b3a22', -0.5, 0.8, z0 + 0.2); B.bloq(-0.5, z0 + 0.2, 1.04, 0.4);
      for (const dx of [-0.25, 0.25]) B.box(0.4, 0.5, 0.01, '#5b3a22', -0.5 + dx, 0.15, z0 + 0.385);
      B.box(0.5, 0.008, 0.26, '#f8f4e8', -0.5, 0.83, z0 + 0.2);                                                    // o paninho de renda
      prisma(B, -0.72, z0 + 0.2, 0.06, 0.84, 1.04, '#3a6a8a', 6);                                                   // o vaso das margaridas
      for (const [dx, dz, hh] of [[0, 0, 0.26], [0.05, 0.03, 0.22], [-0.05, 0.02, 0.24], [0.02, -0.04, 0.28], [-0.03, -0.03, 0.2], [0.06, -0.02, 0.25]]) { B.box(0.012, hh, 0.012, '#3f8a3a', -0.72 + dx * 0.5, 1.04, z0 + 0.2 + dz * 0.5); B.box(0.07, 0.022, 0.07, '#fbfbf4', -0.72 + dx, 1.04 + hh, z0 + 0.2 + dz); B.box(0.028, 0.03, 0.028, '#f2c230', -0.72 + dx, 1.045 + hh, z0 + 0.2 + dz); }
      B.box(0.05, 0.12, 0.05, '#f4f0e0', -0.24, 0.84, z0 + 0.22); B.box(0.018, 0.035, 0.018, '#f2a030', -0.24, 0.96, z0 + 0.22);   // a vela
      B.box(0.16, 0.2, 0.03, '#c9a43a', -0.48, 0.84, z0 + 0.12);                                                     // o porta-retrato pequeno (os dois na praia)
      quadro(B, 'N', -0.5, 1.6, 0.42, 0.56, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ab8c8'); gr.addColorStop(1, '#d8e4e8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const cx = w / 2 | 0; pxl(g, '#3a64b8', cx - 9, 20, 18, 12); pxl(g, '#f4f0e8', cx - 3, 20, 6, 3); pxl(g, '#e0b090', cx - 1, 17, 3, 4); pxl(g, '#e0b090', cx - 5, 7, 10, 11); pxl(g, '#d8d4cc', cx - 7, 4, 14, 5); pxl(g, '#d8d4cc', cx - 8, 7, 3, 7); pxl(g, '#d8d4cc', cx + 5, 7, 3, 7); pxl(g, '#ccc6bc', cx - 6, 3, 3, 2); pxl(g, '#ccc6bc', cx + 2, 3, 4, 2); pxl(g, '#2a2a2e', cx - 3, 11, 2, 1); pxl(g, '#2a2a2e', cx + 1, 11, 2, 1); pxl(g, '#b04a4a', cx - 2, 15, 5, 1); pxl(g, '#c98e65', cx - 3, 16, 7, 1); pxl(g, '#f2c230', cx + 6, 22, 2, 2); }, { moldura: '#c9a43a', ppm: 52, m: 0.05 });   // a Cida
      // ---- A COZINHA (nordeste): a geladeira antiga, o balcão com o azulejo verde, o coador, o fogão e o filtro de barro
      const zf = geladeira(B, 0.6, '#e8e0c8', 1.66);
      for (const [dx, y, c] of [[-0.18, 1.3, '#c8352b'], [0.1, 1.42, '#f2c230'], [-0.05, 1.05, '#3a64b8']]) B.box(0.08, 0.08, 0.01, c, 0.6 + dx, y, zf + 0.005);
      B.decal({ x: 0.6, y: 0.78, z: zf + 0.008, w: 0.3, h: 0.36, ry: 0, ppm: 60, d: (g, w, h) => { pxl(g, '#f4f0e0', 0, 0, w, h); pxl(g, '#c8352b', 0, 0, w, 5); texto(g, 'LANCHE', w / 2, 2.5, 4, '#f4f0e0'); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) pxl(g, (i + k) % 5 === 0 ? '#c8352b' : '#9a9a9a', 2 + k * 4, 8 + i * 3.4, 2, 2); } });   // o calendário do lanche
      cozinha(B, 1.25, 3.65, { base: '#e8e2d2', tampo: '#7a6a5a', fogao: 3.15, pia: 1.75, armario: '#d8ccb0' });
      B.decal({ x: 2.45, y: 1.1, z: z0 + 0.012, w: 2.4, h: 0.38, ry: 0, ppm: 30, d: (g, w, h) => { pxl(g, '#4f8a6a', 0, 0, w, h); for (let x = 0; x < w; x += 4) for (let y = 0; y < h; y += 4) { pxl(g, '#5fa07a', x, y, 3, 3); pxl(g, '#3f7a5a', x + 3, y, 1, 4); } } });   // o azulejo verde
      B.box(0.2, 0.18, 0.16, '#9aa0a6', 3.02, 0.93, z0 + 0.25); B.box(0.14, 0.03, 0.12, '#7a8088', 3.02, 1.11, z0 + 0.25);   // a panela no fogão
      // o coador de pano no suporte de madeira, o bule embaixo
      B.box(0.03, 0.32, 0.03, '#6a4428', 2.3, 0.9, z0 + 0.3); B.box(0.03, 0.32, 0.03, '#6a4428', 2.6, 0.9, z0 + 0.3); B.box(0.34, 0.03, 0.06, '#6a4428', 2.45, 1.22, z0 + 0.3);
      B.box(0.14, 0.14, 0.14, '#f4f0e0', 2.45, 1.08, z0 + 0.3); B.box(0.08, 0.06, 0.08, '#e8e2d0', 2.45, 1.02, z0 + 0.3);
      B.box(0.13, 0.13, 0.13, '#c8352b', 2.45, 0.9, z0 + 0.3); B.box(0.03, 0.02, 0.08, '#c8352b', 2.53, 0.98, z0 + 0.3);
      B.box(0.2, 0.16, 0.12, '#d8b040', 1.42, 0.9, z0 + 0.22); B.box(0.06, 0.05, 0.06, '#5a3a22', 1.42, 1.06, z0 + 0.22);   // a lata de café
      // o filtro de barro no banquinho (no canto)
      B.box(0.42, 0.42, 0.42, '#6a4428', 4.12, 0, -3.18); prisma(B, 4.12, -3.18, 0.16, 0.42, 0.72, '#b5652e', 8); prisma(B, 4.12, -3.18, 0.15, 0.73, 1.02, '#c27038', 8); prisma(B, 4.12, -3.18, 0.1, 1.02, 1.06, '#a85a2a', 8); B.box(0.03, 0.03, 0.06, '#c9ced4', 4.12, 0.52, -3.0); B.bloq(4.12, -3.18, 0.46, 0.46);
      // a mesa (toalha xadrez) e as duas cadeiras
      const hm = mesa(B, 2.6, -1.25, 0.9, 0.9, '#6a4428');
      B.decal({ x: 2.6, y: hm + 0.006, z: -1.25, w: 1.0, h: 1.0, ry: 0, plano: 'h', ppm: 20, d: (g, w, h) => { pxl(g, '#f4f0e8', 0, 0, w, h); for (let i = 0; i < w; i += 4) for (let k = 0; k < h; k += 4) if (((i + k) / 4) % 2 === 0) pxl(g, '#c8352b', i, k, 4, 4); } });
      B.box(0.1, 0.2, 1.0, '#f4f0e8', 3.12, hm - 0.2, -1.25); B.box(0.1, 0.2, 1.0, '#f4f0e8', 2.08, hm - 0.2, -1.25);   // a toalha caindo dos lados
      prisma(B, 2.5, -1.4, 0.13, hm, hm + 0.06, '#e8e2d0', 8); for (const [dx, dz] of [[0, 0], [0.06, 0.04], [-0.05, 0.05]]) B.box(0.07, 0.07, 0.07, '#d83a2a', 2.5 + dx, hm + 0.05, -1.4 + dz);   // os tomates da Neide
      cadeira(B, 1.85, -1.25, LESTE, '#6a4428', '#8a5a2b'); cadeira(B, 3.35, -1.25, OESTE, '#6a4428', '#8a5a2b');
      B.sentar(1.85, -1.25, 1, 0, 0.5);
      // ---- O CANTO DA TV: a poltrona marrom, a mesinha (cinzeiro, jornal, óculos), a TV de tubo, o troféu, o taco e o diploma
      poltrona(B, { x: 2.55, z: 1.45, f: LESTE, cor: '#7a4a2a', cor2: '#8a5a32' });
      B.box(0.4, 0.5, 0.4, '#5b3a22', 2.55, 0, 2.3); B.box(0.42, 0.03, 0.42, '#4a2e1a', 2.55, 0.5, 2.3); B.bloq(2.55, 2.3, 0.42, 0.42);
      B.box(0.12, 0.03, 0.12, '#9aa0a6', 2.45, 0.53, 2.22); B.box(0.24, 0.02, 0.3, '#ecebe2', 2.62, 0.53, 2.36); B.box(0.12, 0.02, 0.04, '#2a2a2e', 2.48, 0.535, 2.42);
      const tela = televisao(B, 4.22, 1.4, OESTE, { tipo: 'crt', corRack: '#5b3a22' });
      B.box(0.08, 0.04, 0.08, '#c9a43a', 4.25, 0.48, 0.95); B.box(0.03, 0.12, 0.03, '#c9a43a', 4.25, 0.52, 0.95); B.box(0.1, 0.08, 0.06, '#e8c040', 4.25, 0.64, 0.95);   // o troféu de sinuca
      B.box(0.035, 0.035, 1.5, '#c8a46a', x1 - 0.06, 1.72, -0.35); B.box(0.04, 0.04, 0.4, '#3a2416', x1 - 0.06, 1.715, 0.25); for (const zz of [-0.9, 0.2]) B.box(0.05, 0.06, 0.04, '#9aa0a6', x1 - 0.03, 1.69, zz);   // o taco dele
      quadro(B, 'L', -1.65, 1.5, 0.5, 0.36, (g, w, h) => { pxl(g, '#f4ecd0', 0, 0, w, h); pxl(g, '#2f6a3a', 2, 2, w - 4, 5); texto(g, 'CAMPEÃO', w / 2, 4.5, 4, '#f4ecd0'); texto(g, 'SINUCA', w / 2, 10, 4, '#2a2a2e'); texto(g, 'BAR DO JAIRO', w / 2, 15, 3, '#6a4a2e'); pxl(g, '#c9a43a', w / 2 - 2, 18, 4, 3); }, { moldura: '#3a2416', ppm: 50 });
      quadro(B, 'Dl', -1.0, 2.0, 0.32, 0.32, (g, w, h) => { g.fillStyle = '#3a2416'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); pxl(g, '#1c1c1f', w / 2, 4, 1, h / 2 - 4); pxl(g, '#1c1c1f', w / 2, h / 2, w / 2 - 5, 1); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; pxl(g, '#5a4a3a', w / 2 + Math.cos(a) * (w / 2 - 4) | 0, h / 2 + Math.sin(a) * (h / 2 - 4) | 0, 1, 1); } }, { xp: -1.4, ppm: 60 });   // o relógio de parede
      tapete(B, 0.8, 0.35, 2.0, 1.4, (g, w, h) => { g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); for (let k = 1; k < 5; k++) { g.strokeStyle = k % 2 ? '#a07850' : '#c8a46a'; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - k * 3, h / 2 - k * 3, 0, 0, 7); g.stroke(); } });
      planta(B, -1.0, -1.05, 0.9, '#8a5a2b', '#3f7a3a');
      luz(B, 0xffd8a0, 0.75, 8, 1.2, 2.2, -0.4); luz(B, 0xffe0b0, 0.4, 5, -3.0, 2.1, -1.1);
      // os objetos que aparecem e somem: o cobertor dele, a lista do mercado, o prato, o jornal no colo
      B.K.tela = tela; B.K.cob = { cama: cobertor(B, -2.7, cm, 1.0, '#8a6a9a') };
      B.K.camas = { cama: cm };
      fecharAtlas(B); B.grupo.add(B.Gc.malha(A.MAT));
      return B;
    }

    // ---------------------------------------------------------------- A CARLA (8 × 7): a casa do lado do píer, sozinha. A foto do pai, o
    //   Seu Ângelo, no forno a lenha (e embaixo a pá de pizza dele pendurada); o caderno de receitas na mesa redonda; a bancada da
    //   massa com a farinha; o bilhete da mãe na geladeira; o quarto com a janela que dá para a rua (o píer fica do outro lado; o cinzeiro no peitoril enquanto
    //   ela fuma; depois da cena dos 80, uma muda de manjericão no lugar). Fica mais clara conforme ela melhora: a colcha cinza vira
    //   amarela, aparece o varal de luzinhas; depois da Carla's Pizza, as caixas de pizza na porta.
    const CASA_C = {
      cama: { cama: 'cama', bx: 3.45, ap: { x: 2.5, z: -1.85 }, beira: { x: 2.9, z: -2.15, yaw: OESTE, h: 0.48 }, dorme: true },
      insonia: { cama: 'cama', bx: 3.45, ap: { x: 2.5, z: -1.85 }, beira: { x: 2.9, z: -2.15, yaw: OESTE, h: 0.48 }, var: 'teto' },
      janela: { x: 3.55, z: -0.1, yaw: LESTE },
      cafe: { x: -3.3, z: -2.47, yaw: NORTE },
      massa: { x: -2.95, z: -1.25, yaw: OESTE },
      foto: { x: 0.45, z: -2.62, yaw: NORTE },
      sofa: { x: -2.05, z: -0.3, yaw: SUL, h: 0.46, ap: { x: -2.05, z: 0.42 } },
      caderno: { x: -3.62, z: 1.7, yaw: LESTE, h: 0.5, ap: { x: -3.62, z: 2.42 } },
    };
    function construirCarla(A, st) {
      const cinza = st.nivel === 'triste', bem = st.nivel === 'melhor' || st.nivel === 'loja';
      const B = obra(A, { W: 8, D: 7, fundo: 0x0f1014, dist: 6.2, baixo: '#5f6f7a', alto: '#dcd8d0', friso: '#3a4650', porta: '#3a4650', capacho: '#2f6fd8',
        piso: { m: 1.2, d: (g, w, h) => { pxl(g, '#9a9086', 0, 0, w, h); for (let i = 0; i < 4; i++) pxl(g, '#857c72', 0, i * 8, w, 1); pxl(g, '#a49a90', 4, 2, 12, 4); pxl(g, '#a49a90', 18, 18, 10, 4); pxl(g, '#90867c', 8, 26, 9, 4); } } });
      const Dv = { baixo: '#5f6f7a', alto: '#dcd8d0', friso: '#3a4650', batente: '#3a4650' }; divisoria(B, 1.4, 0.6, 1.6, Dv);
      const { x0, x1, z0 } = B;
      // ---- O QUARTO
      const colcha = cinza ? '#6a6e78' : bem ? '#e8b830' : '#7a8ab0';
      const cm = cama(B, { x: 3.45, z: -2.48, w: 1.0, l: 2.0, colcha, dobra: '#f2f2ee', madeira: '#3a3a40', cab: 0.95, trav: [{ dx: 0, cor: '#e8e8ec', w: 0.6 }] });
      if (cinza) B.box(0.5, 0.06, 0.4, '#55565e', 3.3, 0.5, -1.85);                                                  // o moletom largado em cima da cama
      criado(B, 2.55, -3.2, '#3a3a40', (y) => { B.box(0.12, 0.08, 0.06, '#2a2a2e', 2.45, y, -3.25); B.box(0.07, 0.04, 0.01, '#e83a2a', 2.45, y + 0.02, -3.215); B.box(0.08, 0.1, 0.08, '#cfe8f0', 2.68, y, -3.12); });   // o despertador (que ela desliga) e o copo
      cadeira(B, 1.85, -3.0, SUL, '#3a3a40'); B.box(0.46, 0.25, 0.08, cinza ? '#55565e' : '#6a7a9a', 1.85, 0.72, -3.2);   // a cadeira com a roupa de ontem
      const jn = janela(B, 'L', -0.1, 1.0, { y0: 1.0, h: 1.0, moldura: '#e8e8ec', cortina: cinza ? '#4a4a52' : '#e8d8a8', vista: (g, W, H, dia_, tarde) => {
        // (8.0.12) a vista é a RUA (a janela fica na parede leste; o píer está a oeste, do outro lado da casa): a grama, a rua de terra,
        //   a casa da frente com a janela acesa à noite e o poste
        pxl(g, dia_ ? '#5a9a4a' : tarde ? '#4a6a3a' : '#142014', 0, H * 0.55, W, H * 0.45); pxl(g, dia_ ? '#b89a6a' : tarde ? '#8a6a4a' : '#2a2218', 0, H * 0.72, W, H * 0.12);
        pxl(g, dia_ ? '#d8c8a8' : '#2a2a30', W * 0.18, H * 0.3, W * 0.42, H * 0.27); pxl(g, dia_ ? '#a8503a' : '#3a1a14', W * 0.14, H * 0.24, W * 0.5, H * 0.08);
        pxl(g, dia_ ? '#5a7a9a' : '#f2d070', W * 0.28, H * 0.38, 4, 4); pxl(g, dia_ ? '#5a3a22' : '#1a120c', W * 0.44, H * 0.4, 4, H * 0.17);
        pxl(g, '#3a3a40', W * 0.8, H * 0.2, 1, H * 0.52); if (!dia_) pxl(g, '#f2d060', W * 0.8 - 1, H * 0.18, 3, 2); } });
      void jn;
      if (st.parou) { prisma(B, x1 - 0.12, -0.35, 0.06, 1.0, 1.1, '#b5552e', 6); B.box(0.12, 0.12, 0.12, '#4f9a3f', x1 - 0.12, 1.1, -0.35); }   // a muda de manjericão
      else { prisma(B, x1 - 0.1, -0.35, 0.07, 1.0, 1.03, '#9aa0a6', 8); B.box(0.035, 0.012, 0.012, '#f4f4ec', x1 - 0.09, 1.03, -0.34); B.box(0.035, 0.012, 0.012, '#e8e2d0', x1 - 0.11, 1.03, -0.38); B.box(0.06, 0.09, 0.025, '#c8352b', x1 - 0.1, 1.0, 0.2); }   // o cinzeiro e o maço
      if (bem) for (let i = 0; i < 9; i++) B.box(0.04, 0.04, 0.04, ['#f2c230', '#e86a9a', '#7ac8e8', '#9fdc6a'][i % 4], x1 - 0.04, 1.95 - Math.sin(i / 8 * Math.PI) * 0.12, -3.3 + i * 0.22);   // o varal de luzinhas
      quadro(B, 'L', -2.0, 1.55, 0.3, 0.2, (g, w, h) => { pxl(g, '#f4f0e0', 0, 0, w, h); pxl(g, '#8ac0e0', 1, 1, w - 2, h - 6); pxl(g, '#4f8a4a', 1, h - 6, w - 2, 2); texto(g, 'MÃE', w / 2, h - 2.5, 3, '#c8352b'); }, { ppm: 50 });   // o cartão-postal da mãe (da cidade da fábrica)
      if (st.azul) quadro(B, 'L', -2.45, 1.5, 0.14, 0.18, (g, w, h) => { pxl(g, '#f4f4ec', 0, 0, w, h); pxl(g, '#2f6fd8', 2, 2, w - 4, 6); pxl(g, '#e0b090', 3, 5, w - 6, 4); }, { ppm: 60 });   // a polaroide do cabelo azul
      B.box(0.01, 0.9, 0.4, '#b8d0dc', 1.47, 0.9, -1.0); B.box(0.02, 0.94, 0.44, '#3a3a40', 1.46, 0.88, -1.0);             // o espelho na divisória (do lado do quarto)
      tapete(B, 2.45, -1.0, 0.9, 1.1, (g, w, h) => { pxl(g, '#3a4650', 0, 0, w, h); pxl(g, '#4a5a66', 2, 2, w - 4, h - 4); });
      // ---- A COZINHA: o balcão da massa (tábua, a bola de massa, a farinha), a pá do pai na parede, as latas de tomate
      cozinha(B, -3.9, -1.5, { base: '#4a5a66', tampo: '#d8d4cc', fogao: -3.3, pia: -1.9, armario: '#5f6f7a', alto: false });
      // a BANCADA DA MASSA (o canto dela, na parede oeste): o tampo de madeira, a tábua, a bola de massa, o rolo, o pote de fermento, a farinha
      B.box(0.6, 0.84, 1.0, '#6a5a4a', x0 + 0.32, 0, -1.25); B.box(0.64, 0.05, 1.04, '#c8a46a', x0 + 0.33, 0.84, -1.25); B.bloq(x0 + 0.33, -1.25, 0.66, 1.06);
      B.box(0.44, 0.02, 0.5, '#d8b47a', x0 + 0.38, 0.89, -1.25); prisma(B, x0 + 0.4, -1.32, 0.1, 0.91, 0.99, '#f4ecd8', 8); B.box(0.36, 0.006, 0.26, '#f8f6ee', x0 + 0.42, 0.912, -1.1);
      B.box(0.05, 0.05, 0.42, '#c8a46a', x0 + 0.5, 0.91, -1.02); B.box(0.06, 0.06, 0.06, '#8a6a42', x0 + 0.5, 0.905, -1.26); B.box(0.06, 0.06, 0.06, '#8a6a42', x0 + 0.5, 0.905, -0.78);   // o rolo
      B.box(0.1, 0.12, 0.1, '#f4f0e0', x0 + 0.2, 0.89, -1.62); B.box(0.11, 0.03, 0.11, '#c8352b', x0 + 0.2, 1.01, -1.62);   // o pote de fermento
      B.box(0.3, 0.38, 0.2, '#f2efe4', x0 + 0.2, 0, -0.55); B.box(0.3, 0.07, 0.2, '#2f6fd8', x0 + 0.2, 0.22, -0.55); B.box(0.26, 0.04, 0.16, '#f8f6ee', x0 + 0.2, 0.38, -0.55); B.bloq(x0 + 0.2, -0.55, 0.32, 0.22);   // o saco de farinha no chão
      for (let i = 0; i < 4; i++) B.box(0.08, 0.11, 0.08, i % 2 ? '#c8352b' : '#3a8a3a', -3.75 + i * 0.12, 1.4, z0 + 0.12);
      B.box(1.1, 0.03, 0.22, '#3a3a40', -3.4, 1.37, z0 + 0.11);                                                     // a prateleira das latas
      const zf = geladeira(B, -0.95, '#e8e8ec', 1.7);
      B.decal({ x: -0.95, y: 1.25, z: zf + 0.008, w: 0.22, h: 0.2, ry: 0, ppm: 70, d: (g, w, h) => { pxl(g, '#f2e890', 0, 0, w, h); texto(g, 'COME', w / 2, 3.5, 3, '#3a3a40'); texto(g, 'DIREITO', w / 2, 7.5, 3, '#3a3a40'); texto(g, 'FILHA', w / 2, 11.5, 3, '#3a3a40'); pxl(g, '#c8352b', w - 5, h - 4, 3, 2); } });   // o bilhete da mãe
      B.box(0.04, 0.04, 0.012, '#c8352b', -0.95, 1.36, zf + 0.004);
      // ---- A FOTO DO PAI (norte, perto da divisória): o retrato, a prateleira com a vela e o rolo de massa dele
      quadro(B, 'N', 0.45, 1.6, 0.5, 0.42, (g, w, h) => { pxl(g, '#6a3a22', 0, 0, w, h); pxl(g, '#8a4a2a', 0, 0, w, h * 0.55); g.fillStyle = '#e8742a'; g.beginPath(); g.arc(w * 0.25, h * 0.45, 5, Math.PI, 0); g.fill(); pxl(g, '#3a2a1a', w * 0.25 - 6, h * 0.45, 12, 4); rostoFoto(g, w * 0.58 | 0, 4, '#d0a078', '#2a1a12', '#f4f4ec', { bigode: '#2a1a12' }); pxl(g, '#c8a46a', w * 0.72, 10, 2, 12); pxl(g, '#c8a46a', w * 0.68, 20, 6, 3); rostoFoto(g, w * 0.36 | 0, 10, '#e0b090', '#2a1a12', '#c8352b', { longo: true }); pxl(g, 'rgba(120,80,40,0.25)', 0, 0, w, h); }, { moldura: '#2a2a2e', ppm: 56 });
      // a pá de pizza do pai, pendurada num prego do lado da foto (a lâmina encostada na parede) e a plaquinha
      B.box(0.38, 0.44, 0.025, '#c8a46a', -0.22, 1.12, z0 + 0.02); B.box(0.3, 0.04, 0.026, '#c8a46a', -0.22, 1.08, z0 + 0.02); B.box(0.06, 0.62, 0.03, '#8a6a42', -0.22, 1.56, z0 + 0.025); B.box(0.1, 0.04, 0.03, '#8a6a42', -0.22, 2.18, z0 + 0.025); B.box(0.03, 0.03, 0.06, '#5a5a60', -0.22, 2.22, z0 + 0.03);
      B.box(0.2, 0.12, 0.024, '#9a6a3a', -0.22, 1.3, z0 + 0.035);   // a mancha escura de forno na lâmina
      B.decal({ x: -0.22, y: 0.95, z: z0 + 0.012, w: 0.3, h: 0.07, ry: 0, ppm: 90, d: (g, w, h) => { pxl(g, '#c9a43a', 0, 0, w, h); texto(g, 'SEU ÂNGELO', w / 2, h / 2, 4, '#3a2416'); } });
      B.box(0.6, 0.03, 0.2, '#3a3a40', 0.45, 1.05, z0 + 0.1); B.box(0.05, 0.1, 0.05, '#f4f0e0', 0.25, 1.08, z0 + 0.1); B.box(0.018, 0.03, 0.018, '#f2a030', 0.25, 1.18, z0 + 0.1); B.box(0.32, 0.04, 0.04, '#c8a46a', 0.55, 1.08, z0 + 0.1);
      // ---- A SALA: o sofá (de frente para a câmera), a mesinha do lado, a mesa redonda com o caderno, o cabideiro com o avental
      const ls = sofa(B, { x: -1.6, z: -0.35, f: SUL, len: 2.2, cor: '#4a5a66', cor2: '#5a6a76', almofadas: [{ b: 0.6, cor: cinza ? '#6a6e78' : '#e8b830' }] });
      B.sentar(ls[1].x, ls[1].z, 0, 1, 0.46, 'sofa');
      if (cinza) B.box(0.6, 0.08, 0.45, '#8a8a92', -1.0, 0.46, -0.3);                                                 // a manta embolada
      B.box(0.4, 0.45, 0.4, '#3a3a40', -0.22, 0, -0.35); B.bloq(-0.22, -0.35, 0.42, 0.42);   // a mesinha do lado do sofá: o cinzeiro (enquanto ela fuma) ou a caneca
      if (!st.parou) { prisma(B, -0.25, -0.38, 0.08, 0.45, 0.48, '#9aa0a6', 8); B.box(0.04, 0.012, 0.012, '#f4f4ec', -0.24, 0.48, -0.36); B.box(0.04, 0.012, 0.012, '#e8e2d0', -0.27, 0.48, -0.41); B.box(0.06, 0.09, 0.025, '#c8352b', -0.1, 0.45, -0.25); }
      else B.box(0.08, 0.12, 0.08, '#e8b830', -0.25, 0.45, -0.38);
      const tela = televisao(B, -1.3, 1.05, NORTE, { tipo: 'crt', corRack: '#3a3a40', rack: 1.1 });   // a TV pequena na frente do sofá
      mesaRedonda(B, -2.88, 1.7, 0.42, '#3a3a40'); cadeira(B, -2.14, 1.7, OESTE, '#3a3a40', '#5f6f7a'); cadeira(B, -3.62, 1.7, LESTE, '#3a3a40', '#5f6f7a');
      B.sentar(-2.14, 1.7, -1, 0, 0.5);
      const cad = new A.Geo(); cad.box(0.24, 0.025, 0.32, '#6a3a1a', 0, 0, 0); cad.box(0.22, 0.004, 0.3, '#f4ecd8', 0, 0.025, 0); const cadM = cad.malha(A.MAT); cadM.position.set(-2.95, 0.745, 1.7); B.grupo.add(cadM);   // o caderno de receitas na mesa
      // o cabideiro de parede (três ganchos): o avental do trabalho (o da pizzaria; depois, o azul da Carla's Pizza) e a bolsa
      B.box(0.04, 0.08, 0.8, '#3a3a40', x0 + 0.02, 1.62, 0.7); for (const dz of [-0.28, 0, 0.28]) B.box(0.1, 0.03, 0.03, '#9aa0a6', x0 + 0.07, 1.6, 0.7 + dz);
      { const ca = st.loja ? '#2f6fd8' : '#f4f4ec', cf = st.loja ? '#f4f4ec' : '#c8352b';
        B.box(0.03, 0.24, 0.012, '#3a3a40', x0 + 0.1, 1.38, 0.5); B.box(0.03, 0.24, 0.012, '#3a3a40', x0 + 0.1, 1.38, 0.34);   // a alça do pescoço
        B.box(0.04, 0.26, 0.22, ca, x0 + 0.1, 1.12, 0.42); B.box(0.04, 0.5, 0.36, ca, x0 + 0.1, 0.62, 0.42); B.box(0.045, 0.04, 0.4, cf, x0 + 0.1, 1.1, 0.42); B.box(0.046, 0.12, 0.16, mistura(ca, '#000000', 0.12), x0 + 0.105, 0.78, 0.42); }   // o peito, a saia, a faixa e o bolso
      B.box(0.03, 0.3, 0.012, '#5a3a2a', x0 + 0.08, 1.32, 0.98); B.box(0.12, 0.26, 0.28, '#7a4a3a', x0 + 0.1, 1.06, 0.98); B.box(0.125, 0.05, 0.1, '#c9a43a', x0 + 0.1, 1.2, 0.98);   // a bolsa
      if (st.loja) { for (let i = 0; i < 5; i++) B.box(0.42, 0.05, 0.42, i % 2 ? '#f4f0e0' : '#e8e2d0', 1.0, i * 0.052, 2.9); B.decal({ x: 1.0, y: 0.262, z: 2.9, w: 0.4, h: 0.4, ry: 0, plano: 'h', ppm: 60, d: (g, w, h) => { pxl(g, '#f4f0e0', 0, 0, w, h); texto(g, 'CARLA’S', w / 2, h / 2 - 3, 4, '#2f6fd8'); texto(g, 'PIZZA', w / 2, h / 2 + 3, 4, '#c8352b'); } }); B.bloq(1.0, 2.9, 0.44, 0.44); }
      quadro(B, 'O', -0.05, 1.45, 0.34, 0.42, (g, w, h) => { pxl(g, '#f4f0e0', 0, 0, w, h); pxl(g, '#c8352b', 0, 0, w, 4); for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) { const x = 1 + k * 2.3 | 0, y = 6 + i * 3.6 | 0, folga = k === 0 || k === 1; pxl(g, folga ? '#2f6fd8' : '#aaaaaa', x, y, 1, 1); if (st.parou && i > 1 && !folga) { pxl(g, '#c8352b', x - 1, y - 1, 1, 1); pxl(g, '#c8352b', x + 1, y + 1, 1, 1); } } }, { ppm: 46 });   // o calendário (as folgas marcadas; depois de parar, os dias sem cigarro riscados)
      tapete(B, -1.6, 0.42, 2.0, 0.6, (g, w, h) => { pxl(g, '#4a5a66', 0, 0, w, h); for (let x = 2; x < w - 2; x += 6) pxl(g, cinza ? '#5a6a76' : '#e8b830', x, 2, 2, h - 4); });
      planta(B, 1.05, -1.55, 0.9, '#3a3a40', '#3f7a3a');
      luz(B, 0xffe0b8, cinza ? 0.55 : 0.75, 8, -1.4, 2.2, -0.9); luz(B, bem ? 0xffc070 : 0xd8d8e8, 0.35, 5, 2.7, 2.1, -1.5);
      guardaRoupa(B, x1 - 0.29, 2.0, OESTE, 1.2, 0.55, 2.0, '#3a3a40', '#9aa0a6'); B.box(0.012, 1.6, 0.36, '#b8d0dc', x1 - 0.57, 0.2, 2.25);   // o guarda-roupa estreito (com espelho) no sul do quarto
      B.K.tela = tela; B.K.cob = { cama: cobertor(B, 3.45, cm, 1.16, colcha) }; B.K.cob.insonia = B.K.cob.cama;
      B.K.camas = { cama: cm }; B.K.caderno = cadM;
      fecharAtlas(B); B.grupo.add(B.Gc.malha(A.MAT));
      return B;
    }

    // ---------------------------------------------------------------- O JOÃO (8 × 7): mora com a mãe. O quarto dele é a "cabine de
    //   transmissão": a mesinha com o rádio velho, o microfone de mesa e o fone, o roteiro; os pôsteres de dois narradores (inventados:
    //   Zé Trovão e Osmar da Bola) e o da Rádio Cururu FM; o espelho de corpo (o treino de narração com a escova); as flâmulas em cima da
    //   cama amarela e preta, a bola de futsal (MINHA BOLA) e a chuteira. Na sala: a TV (no mudo) com o sofá, a mesa da cozinha, o
    //   desenho "NOSSA CASA" com a goiabeira na geladeira e a foto dele pequeno com a mãe. Depois do teste (cena dos 100), o crachá
    //   da rádio pendurado na cabine.
    const CASA_J = {
      cama: { cama: 'cama', bx: 3.45, ap: { x: 2.45, z: -1.6 }, beira: { x: 2.92, z: -2.1, yaw: OESTE, h: 0.48 }, dorme: true },
      cabine: { x: 2.05, z: -2.62, yaw: NORTE, h: 0.48, ap: { x: 2.05, z: -1.92 } },
      espelho: { x: 2.0, z: -0.4, yaw: OESTE },
      sofa: { x: -2.02, z: 1.3, yaw: OESTE, h: 0.46, ap: { x: -2.78, z: 1.3 } },
      cozinha: { x: -3.35, z: -2.47, yaw: NORTE },
      mesa: { x: 0.32, z: -1.3, yaw: OESTE, h: 0.5, ap: { x: 0.32, z: -0.62 } },
    };
    function construirJoao(A, st) {
      const B = obra(A, { W: 8, D: 7, fundo: 0x0e1218, dist: 6.2, baixo: '#8ab4d4', alto: '#eeede6', friso: '#3a5a7a', porta: '#3a5f8a', capacho: '#f2c230',
        piso: { m: 0.8, d: (g, w, h) => { pxl(g, '#d8ccb0', 0, 0, w, h); pxl(g, '#c8bca0', 0, 0, w, 1); pxl(g, '#c8bca0', 0, 0, 1, h); pxl(g, '#e0d6bc', 6, 6, 10, 6); pxl(g, '#ccc0a4', 18, 20, 8, 5); } } });
      const Dv = { baixo: '#8ab4d4', alto: '#eeede6', friso: '#3a5a7a', batente: '#3a5a7a' }; divisoria(B, 1.2, 0.7, 1.7, Dv);
      const { x0, x1, z0 } = B;
      // ---- O QUARTO / CABINE
      const cm = cama(B, { x: 3.45, z: -2.48, w: 0.95, l: 2.0, colcha: '#f2c230', dobra: '#1c1c1f', madeira: '#3a5a7a', cab: 0.9, trav: [{ dx: 0, cor: '#f2f2ee', w: 0.56 }] });
      for (let i = 0; i < 5; i++) B.box(1.05, 0.012, 0.08, '#1c1c1f', 3.45, 0.506, -2.65 + i * 0.25);                    // as listras pretas da colcha
      for (let i = 0; i < 5; i++) { const zz = -3.1 + i * 0.36, c = ['#c8352b', '#f2c230', '#2a64b8', '#1f7a4d', '#f2f2ee'][i]; B.Gc.tri([x1 - 0.02, 1.95, zz - 0.14], [x1 - 0.02, 1.95, zz + 0.14], [x1 - 0.02, 1.55, zz], c, [-1, 0, 0]); B.box(0.02, 0.03, 0.3, '#5a3a22', x1 - 0.02, 1.95, zz); }   // as flâmulas
      // a mesinha da cabine: o rádio, o microfone de mesa, o fone, o roteiro, o cronômetro
      mesa(B, 2.05, -3.22, 1.25, 0.5, '#3a5a7a', 0.74);
      B.box(0.34, 0.2, 0.18, '#5a3a22', 1.65, 0.74, -3.3); B.box(0.18, 0.1, 0.01, '#e8d8a8', 1.6, 0.79, -3.205); B.box(0.04, 0.04, 0.02, '#c9a43a', 1.76, 0.82, -3.2); B.box(0.008, 0.3, 0.008, '#c9ced4', 1.76, 0.94, -3.36);   // o rádio velho
      B.box(0.12, 0.02, 0.12, '#2a2a2e', 2.15, 0.74, -3.2); B.box(0.02, 0.22, 0.02, '#2a2a2e', 2.15, 0.76, -3.2); B.box(0.05, 0.03, 0.05, '#2a2a2e', 2.15, 0.98, -3.2);   // o pedestal do microfone (o microfone está na mão dele quando grava)
      B.box(0.2, 0.04, 0.08, '#1c1c1f', 2.5, 0.74, -3.3); B.box(0.06, 0.06, 0.06, '#c8352b', 2.4, 0.74, -3.3); B.box(0.06, 0.06, 0.06, '#c8352b', 2.6, 0.74, -3.3);   // o fone
      B.box(0.22, 0.01, 0.28, '#f4f4ec', 2.45, 0.745, -3.08); B.decal({ x: 2.45, y: 0.758, z: -3.08, w: 0.2, h: 0.26, ry: 0, plano: 'h', ppm: 70, d: (g, w, h) => { pxl(g, '#f4f4ec', 0, 0, w, h); texto(g, 'ROTEIRO', w / 2, 3, 3, '#c8352b'); for (let i = 0; i < 6; i++) pxl(g, '#5a6a8a', 2, 7 + i * 2.5, w - 4 - (i % 3) * 2, 1); } });
      B.box(0.06, 0.06, 0.03, '#f2c230', 1.88, 0.74, -3.05);
      const cb = cadeira(B, 2.05, -2.62, NORTE, '#3a5a7a', '#c8352b'); void cb;
      quadro(B, 'N', 2.05, 1.65, 0.62, 0.42, (g, w, h) => { pxl(g, '#1f7a4d', 0, 0, w, h); pxl(g, '#2f9a5d', 2, 2, w - 4, h - 4); g.fillStyle = '#6a8a3a'; g.beginPath(); g.ellipse(9, h / 2 + 2, 6, 5, 0, 0, 7); g.fill(); pxl(g, '#f2e030', 5, h / 2 - 2, 2, 2); pxl(g, '#f2e030', 11, h / 2 - 2, 2, 2); texto(g, 'RÁDIO', 19 + (w - 19) / 2, h / 2 - 4, 5, '#f2e030'); texto(g, 'CURURU FM', 19 + (w - 19) / 2, h / 2 + 3, 4, '#f4f4ec'); texto(g, '98,7', 19 + (w - 19) / 2, h / 2 + 8.5, 3, '#f2e030'); }, { ppm: 52 });
      if (st.passou) quadro(B, 'N', 2.75, 1.25, 0.16, 0.22, (g, w, h) => { pxl(g, '#f4f4ec', 0, 0, w, h); pxl(g, '#1f7a4d', 0, 0, w, 3); pxl(g, '#e0b090', 3, 5, w - 6, 4); texto(g, 'NARR', w / 2, h - 3, 2, '#1c1c1f'); }, { ppm: 70 });   // o crachá da rádio
      // os pôsteres dos narradores na divisória (do lado do quarto) e o espelho de corpo entre eles
      const posterN = (nome, slogan, cor, pele, cab) => (g, w, h) => { pxl(g, cor, 0, 0, w, h); pxl(g, '#1c1c1f', 0, h - 9, w, 9); rostoFoto(g, w / 2 | 0, 6, pele, cab, '#f4f4ec', {}); pxl(g, '#9aa0a6', (w / 2 | 0) + 5, 12, 3, 5); pxl(g, '#2a2a2e', (w / 2 | 0) + 5, 11, 3, 2); texto(g, nome, w / 2, h - 6, 3, '#f2e030'); texto(g, slogan, w / 2, h - 2.5, 2, '#f4f4ec'); };
      quadro(B, 'Dl', -1.6, 1.55, 0.44, 0.6, posterN('ZÉ TROVÃO', 'A VOZ DO GOL', '#c8352b', '#c98e65', '#2a1a12'), { xp: 1.2, ppm: 50 });
      quadro(B, 'Dl', 0.3, 1.55, 0.44, 0.6, posterN('OSMAR DA BOLA', 'É CAIXA!', '#2a64b8', '#e0b090', '#c8c4bc'), { xp: 1.2, ppm: 50 });
      B.box(0.06, 1.5, 0.5, '#3a5a7a', 1.3, 0.04, -0.6); B.box(0.012, 1.4, 0.42, '#b8d0dc', 1.335, 0.08, -0.6); B.box(0.18, 0.04, 0.5, '#3a5a7a', 1.36, 0.0, -0.6); B.bloq(1.33, -0.6, 0.2, 0.52);   // o espelho de corpo
      bola(B, 2.55, 0.22, -0.9, 0.11);   // a bola de futsal (MINHA BOLA)
      for (const dz of [0, 0.14]) { B.box(0.26, 0.08, 0.1, '#1c1c1f', 3.2, 0, -1.2 + dz); B.box(0.1, 0.012, 0.1, '#f2c230', 3.26, 0.08, -1.2 + dz); }   // a chuteira
      B.box(0.25, 0.03, 0.62, '#3a5a7a', 3.86, 1.3, -0.2); for (const dz of [-0.4, 0.0]) B.box(0.03, 0.18, 0.03, '#2a3f5a', 3.97, 1.12, -0.2 + dz + 0.2);   // a prateleira com as mãos-francesas: a bola da escola, os troféus de várzea, a medalha
      guardaRoupa(B, x1 - 0.29, 1.35, OESTE, 1.1, 0.55, 1.95, '#3a5a7a', '#c9ced4'); B.box(0.012, 0.5, 0.36, '#f2c230', x1 - 0.57, 1.25, 1.62); B.box(0.013, 0.06, 0.3, '#1c1c1f', x1 - 0.575, 1.47, 1.62); B.box(0.18, 0.22, 0.012, '#f4f4ec', x1 - 0.4, 0.05, 0.795);   // (revisão) o guarda-roupa do João no sul do quarto, a camisa do time pendurada na porta e um papel colado do lado
      bola(B, 3.85, 1.53, -0.36, 0.1); for (const [dz, h] of [[-0.06, 0.2], [0.12, 0.16]]) { B.box(0.08, 0.03, 0.08, '#3a3a40', 3.87, 1.33, dz); B.box(0.03, h - 0.08, 0.03, '#c9a43a', 3.87, 1.36, dz); B.box(0.09, 0.06, 0.06, '#e8c040', 3.87, 1.28 + h - 0.02, dz); } B.box(0.012, 0.14, 0.02, '#2a64b8', x1 - 0.02, 1.58, 0.06); B.box(0.012, 0.07, 0.07, '#c9a43a', x1 - 0.02, 1.5, 0.06);
      tapete(B, 2.6, -1.35, 1.1, 1.0, (g, w, h) => { pxl(g, '#2f8a4a', 0, 0, w, h); g.strokeStyle = '#f4f4ec'; g.lineWidth = 1; g.strokeRect(1.5, 1.5, w - 3, h - 3); g.beginPath(); g.arc(w / 2, h / 2, 5, 0, 7); g.stroke(); pxl(g, '#f4f4ec', w / 2, 1, 1, h - 2); });
      // ---- A COZINHA: o balcão, a garrafa de café da mãe, o avental dela, a geladeira com o desenho "NOSSA CASA"
      cozinha(B, -3.9, -1.6, { base: '#f4f4ec', tampo: '#8ab4d4', fogao: -3.35, pia: -2.2, armario: '#e8e4d8' });
      B.box(0.12, 0.3, 0.12, '#c8352b', -2.8, 0.9, z0 + 0.25); B.box(0.08, 0.04, 0.08, '#2a2a2e', -2.8, 1.2, z0 + 0.25);   // a garrafa térmica
      B.box(0.3, 0.12, 0.2, '#c8a46a', -1.95, 0.9, z0 + 0.25);                                                     // o pão
      B.box(0.32, 0.5, 0.02, '#e86a9a', -3.95, 1.0, z0 + 0.62); B.box(0.34, 0.04, 0.022, '#c8352b', -3.95, 1.45, z0 + 0.62);   // o avental da mãe, no ganchinho
      const zf = geladeira(B, -1.15, '#f4f4ec', 1.66);
      B.decal({ x: -1.15, y: 1.25, z: zf + 0.008, w: 0.3, h: 0.24, ry: 0, ppm: 70, d: (g, w, h) => { pxl(g, '#f8f8f0', 0, 0, w, h); pxl(g, '#8ac8e8', 0, 0, w, 8); pxl(g, '#5a9a4a', 0, h - 4, w, 4); pxl(g, '#e8742a', 3, 8, 8, 6); pxl(g, '#c8352b', 2, 6, 10, 2); pxl(g, '#5a3a22', 6, 11, 2, 3); pxl(g, '#6a4a2a', 15, 8, 2, 7); pxl(g, '#3f8a3a', 12, 4, 8, 5); pxl(g, '#f2e030', 14, 6, 1, 1); pxl(g, '#f2e030', 17, 5, 1, 1); texto(g, 'NOSSA CASA', w / 2, h - 2.5, 3, '#2a2a2e'); } });   // o desenho dele
      for (const [dx, y, c] of [[0.2, 1.42, '#f2c230'], [-0.22, 1.0, '#2a64b8']]) B.box(0.07, 0.07, 0.01, c, -1.15 + dx, y, zf + 0.005);
      // a mesa e as cadeiras; o aparador com a foto (ele pequeno com a mãe e a bola) e o rádio AM dela
      const hm = mesa(B, -0.35, -1.3, 0.9, 0.7, '#a07850'); cadeira(B, -1.02, -1.3, LESTE, '#a07850'); cadeira(B, 0.32, -1.3, OESTE, '#a07850');
      B.sentar(-1.02, -1.3, 1, 0, 0.5); B.box(0.5, 0.012, 0.3, '#f4f0e0', -0.35, hm, -1.3);
      B.box(1.2, 0.82, 0.36, '#a07850', 0.4, 0, z0 + 0.2); B.box(1.22, 0.03, 0.38, '#8a6440', 0.4, 0.82, z0 + 0.2); B.bloq(0.4, z0 + 0.2, 1.22, 0.4);
      B.box(0.3, 0.18, 0.14, '#6a4a2a', 0.15, 0.85, z0 + 0.2); B.box(0.12, 0.08, 0.01, '#e8d8a8', 0.12, 0.9, z0 + 0.272); planta(B, 0.75, z0 + 0.2, 0.55, '#e8e2d0', '#4f9a3f');
      quadro(B, 'N', 0.4, 1.55, 0.44, 0.34, (g, w, h) => { pxl(g, '#8ac8e8', 0, 0, w, h); pxl(g, '#5aa848', 0, h - 6, w, 6); rostoFoto(g, w * 0.32 | 0, 4, '#c98e65', '#2a1a12', '#e86a9a', { longo: true }); rostoFoto(g, w * 0.62 | 0, 9, '#c98e65', '#1c140f', '#c8352b', {}); pxl(g, '#f4f4ec', w * 0.62 + 6, h - 8, 4, 4); pxl(g, '#1c1c1f', w * 0.62 + 7, h - 7, 2, 2); }, { moldura: '#f4f4ec', ppm: 52 });
      // a TV na parede oeste (no mudo) e o sofá de frente para ela; os jornais de esporte
      const tela = televisao(B, x0 + 0.24, 1.0, LESTE, { tipo: 'plana', corRack: '#a07850', rack: 1.3 });
      sofa(B, { x: -1.84, z: 1.0, f: OESTE, len: 2.0, cor: '#3a5a8c', cor2: '#4a6a9c', almofadas: [{ b: -0.55, cor: '#f2c230' }] });
      B.sentar(-2.02, 0.65, -1, 0, 0.46, 'sofa');
      B.box(0.32, 0.34, 0.22, '#a07850', x0 + 0.22, 0, 2.0); for (let i = 0; i < 3; i++) B.box(0.03, 0.12, 0.2, i % 2 ? '#ecebe2' : '#e4e2d8', x0 + 0.14 + i * 0.07, 0.3, 2.0); B.bloq(x0 + 0.22, 2.0, 0.34, 0.24);   // o porta-revistas com os jornais de esporte
      tapete(B, -2.9, 1.0, 1.0, 1.6, (g, w, h) => { pxl(g, '#c8352b', 0, 0, w, h); pxl(g, '#e8b830', 2, 2, w - 4, h - 4); pxl(g, '#c8352b', 4, 4, w - 8, h - 8); });
      planta(B, x0 + 0.35, -0.45, 0.9, '#b5552e', '#4f9a3f');
      // a porta do quarto da mãe (oeste, perto da entrada): fechada; o chinelo dela na frente, a bolsa e o casaco no gancho
      B.box(0.06, 2.1, 0.9, '#a07850', x0 + 0.035, 0, 2.85); B.box(0.04, 2.0, 0.78, '#c89a6a', x0 + 0.07, 0.04, 2.85); for (const zz of [2.38, 3.32]) B.box(0.08, 2.14, 0.06, '#8a6440', x0 + 0.04, 0, zz); B.box(0.08, 0.06, 1.0, '#8a6440', x0 + 0.04, 2.1, 2.85); B.box(0.05, 0.05, 0.05, '#d8c070', x0 + 0.1, 1.0, 2.52);
      B.decal({ x: B.x0 + 0.1, y: 1.62, z: 2.85, w: 0.4, h: 0.18, ry: Math.PI / 2, ppm: 80, d: (g, w, h) => { pxl(g, '#f4f0e0', 0, 0, w, h); for (let i = 0; i < w; i += 3) pxl(g, '#e86a9a', i, 0, 2, 1); texto(g, 'MÃE', w / 2, h / 2 + 0.5, 4, '#c8352b'); } });   // a plaquinha de crochê na porta
      for (const dz of [-0.07, 0.07]) { B.box(0.24, 0.025, 0.09, '#e86a9a', x0 + 0.42, 0, 2.8 + dz); B.box(0.04, 0.03, 0.08, '#c8508a', x0 + 0.36, 0.02, 2.8 + dz); }
      B.box(0.08, 0.03, 0.03, '#9aa0a6', x0 + 0.05, 1.65, 2.05); B.box(0.1, 0.28, 0.26, '#8a4a5a', x0 + 0.08, 1.3, 2.05); B.box(0.03, 0.3, 0.012, '#5a2a3a', x0 + 0.06, 1.48, 2.05);
      quadro(B, 'O', 1.0, 2.05, 0.9, 0.42, (g, w, h) => { for (let i = 0; i < 6; i++) pxl(g, i % 2 ? '#1c1c1f' : '#f2c230', 0, i * h / 6 | 0, w, Math.ceil(h / 6)); g.fillStyle = '#f4f4ec'; g.beginPath(); g.arc(w / 2, h / 2, 5, 0, 7); g.fill(); pxl(g, '#c8352b', w / 2 - 1, h / 2 - 1, 3, 3); }, { ppm: 40 });   // a bandeira do time (amarela e preta) em cima da TV
      luz(B, 0xffe4bc, 0.75, 8, -1.0, 2.2, -0.4); luz(B, 0xfff0d0, 0.45, 5, 2.5, 2.1, -1.4);
      B.K.tela = tela; B.K.cob = { cama: cobertor(B, 3.45, cm, 1.11, '#f2c230') }; B.K.camas = { cama: cm };
      fecharAtlas(B); B.grupo.add(B.Gc.malha(A.MAT));
      return B;
    }

    // ---------------------------------------------------------------- A ROSA (8 × 7): a casa colorida da caixa que estuda enfermagem. O quarto:
    //   a escrivaninha com os livros (ANATOMIA, FARMACOLOGIA), o caderno, o marca-texto e o crânio de plástico; o pôster dos ossos na
    //   divisória (a sabatina dos 30); o pôster do mar com "UM DIA" em cima da cama de flores; a roupa da fase pendurada (o uniforme
    //   do mercado, o verde-água do estágio ou o jaleco branco, com o diploma). A sala: a estante de livros de saúde, o armário de
    //   remédios (as caixinhas, o kit de primeiros socorros, o aparelho de pressão), a janela onde ela liga para a mãe, a TV da
    //   novela com o sofá (e a bacia dos pés), a mesa redonda.
    const CASA_R = {
      cama: { cama: 'cama', bx: -3.47, ap: { x: -2.52, z: -1.2 }, beira: { x: -2.98, z: -1.95, yaw: LESTE, h: 0.48 }, dorme: true },
      estuda: { x: -2.1, z: -2.62, yaw: NORTE, h: 0.48, ap: { x: -2.1, z: -1.92 } },
      ossos: { x: -1.92, z: -0.6, yaw: LESTE },
      arruma: { x: -3.12, z: 1.5, yaw: OESTE },
      mae: { x: -0.5, z: -2.72, yaw: NORTE },
      remedios: { x: -0.4, z: -1.0, yaw: LESTE, h: 0.5, ap: { x: -0.3, z: -0.18 } },
      janta: { x: 1.1, z: -1.0, yaw: OESTE, h: 0.5, ap: { x: 1.1, z: -0.18 } },
      cozinha: { x: 2.8, z: -2.47, yaw: NORTE },
      novela: { x: 2.02, z: 1.6, yaw: LESTE, h: 0.46, ap: { x: 2.78, z: 1.6 } },
      pes: { x: 2.02, z: 0.75, yaw: LESTE, h: 0.46, ap: { x: 2.78, z: 0.75 } },
    };
    function construirRosa(A, st) {
      const B = obra(A, { W: 8, D: 7, fundo: 0x14100f, dist: 6.2, baixo: '#e8a0b4', alto: '#f6efe2', friso: '#b05a78', porta: '#8a2f2a', capacho: '#f2c230',
        piso: { m: 1.2, d: (g, w, h) => { pxl(g, '#c89a6a', 0, 0, w, h); for (let i = 0; i < 4; i++) pxl(g, '#b48858', 0, i * 8, w, 1); pxl(g, '#d4a674', 2, 3, 14, 3); pxl(g, '#d4a674', 16, 19, 12, 3); pxl(g, '#bc8e5e', 6, 27, 10, 3); } } });
      const Dv = { baixo: '#e8a0b4', alto: '#f6efe2', friso: '#b05a78', batente: '#b05a78' }; divisoria(B, -1.2, 0.7, 1.7, Dv);
      const { x0, x1, z0 } = B;
      // ---- O QUARTO
      const cm = cama(B, { x: -3.47, z: -2.48, w: 0.95, l: 2.0, colcha: '#e86a9a', dobra: '#f8f4ec', madeira: '#f4f0e8', cab: 0.95, trav: [{ dx: 0, cor: '#f8f8f4', w: 0.56 }] });
      B.decal({ x: -3.47, y: 0.508, z: -2.12, w: 1.0, h: 1.0, ry: 0, plano: 'h', ppm: 24, d: (g, w, h) => { pxl(g, '#e86a9a', 0, 0, w, h); for (let i = 0; i < 10; i++) { const x = (i * 7) % (w - 3), y = (i * 11) % (h - 3); pxl(g, '#f8f4ec', x, y + 1, 3, 1); pxl(g, '#f8f4ec', x + 1, y, 1, 3); pxl(g, '#f2c230', x + 1, y + 1, 1, 1); } } });   // as florzinhas da colcha
      B.box(0.18, 0.16, 0.14, '#c8945a', -3.62, 0.5, -3.12); B.box(0.1, 0.1, 0.1, '#c8945a', -3.62, 0.66, -3.12); B.box(0.03, 0.03, 0.03, '#6a4a2a', -3.66, 0.72, -3.06);   // o ursinho
      quadro(B, 'O', -2.45, 1.62, 0.7, 0.46, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ac8f0'); gr.addColorStop(0.55, '#bfe6f8'); gr.addColorStop(0.56, '#2a8ac8'); gr.addColorStop(1, '#5ab0e0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); pxl(g, '#f2d890', 0, h - 5, w, 5); pxl(g, '#f2e030', w - 8, 3, 4, 4); for (let i = 0; i < 3; i++) pxl(g, '#f4f4ec', 3 + i * 9, h * 0.6 + (i % 2) * 2, 5, 1); texto(g, 'UM DIA', w / 2, 6, 5, '#c8352b'); }, { moldura: '#f4f4ec', ppm: 46 });   // o mar
      // a escrivaninha: os livros, o caderno aberto, o marca-texto, o crânio de plástico, a luminária, a cadeira
      mesa(B, -2.08, -3.2, 1.25, 0.5, '#f4f0e8', 0.74);
      pilha(B, -2.55, 0.74, -3.28, ['#2a64b8', '#c8352b', '#1f7a4d'], 0.24, 0.3);
      B.box(1.2, 0.03, 0.24, '#f4f0e8', -2.08, 1.12, B.z0 + 0.12); for (const dx of [-0.5, 0.5]) B.box(0.03, 0.12, 0.2, '#e8e2d8', -2.08 + dx, 1.0, B.z0 + 0.11);   // a prateleira em cima da escrivaninha
      fileiraLivros(B, -2.62, 1.15, B.z0 + 0.12, 'x', 9, ['#2a64b8', '#c8352b', '#1f7a4d', '#f2c230', '#7a4fb0', '#f2f2ee'], 0.18, 0.62);
      B.decal({ x: -2.33, y: 1.25, z: B.z0 + 0.212, w: 0.56, h: 0.06, ry: 0, ppm: 110, d: (g, w, h) => { pxl(g, '#2a2a2e', 0, 0, w, h); texto(g, 'ENFERMAGEM · ANATOMIA', w / 2, h / 2, 3, '#f2e030'); } });
      B.box(0.12, 0.015, 0.12, '#1c1c1f', -1.62, 1.15, B.z0 + 0.13); B.box(0.012, 0.012, 0.2, '#1c1c1f', -1.62, 1.15, B.z0 + 0.2); B.box(0.05, 0.02, 0.05, '#c9ced4', -1.62, 1.15, B.z0 + 0.3);   // o estetoscópio na prateleira
      B.box(0.36, 0.012, 0.26, '#f4f4ec', -2.05, 0.745, -3.1); for (let i = 0; i < 5; i++) B.box(0.14, 0.004, 0.01, i === 2 ? '#f2e030' : '#5a6a8a', -2.13, 0.758, -3.18 + i * 0.035);
      B.box(0.13, 0.13, 0.15, '#f4f0e4', -1.72, 0.74, -3.3); B.box(0.035, 0.03, 0.01, '#2a2a2e', -1.76, 0.82, -3.224); B.box(0.035, 0.03, 0.01, '#2a2a2e', -1.68, 0.82, -3.224); B.box(0.1, 0.05, 0.12, '#e8e2d4', -1.72, 0.74, -3.21);   // o crânio
      abajur(B, -1.58, -3.34, 0.74, '#f4d0dc');
      cadeira(B, -2.1, -2.62, NORTE, '#f4f0e8', '#e86a9a');
      quadro(B, 'N', -2.08, 1.88, 0.42, 0.55, (g, w, h) => { pxl(g, '#f4f0e4', 0, 0, w, h); texto(g, 'CORAÇÃO', w / 2, 3, 3, '#c8352b'); g.fillStyle = '#c8352b'; g.beginPath(); g.arc(w / 2 - 3, 12, 4, 0, 7); g.arc(w / 2 + 3, 12, 4, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 - 7, 13); g.lineTo(w / 2, 22); g.lineTo(w / 2 + 7, 13); g.fill(); pxl(g, '#2a64b8', w / 2 - 1, 6, 2, 5); for (let i = 0; i < 4; i++) pxl(g, '#7a7a80', 2, 24 + i * 2, w - 4 - i * 3, 1); }, { ppm: 46 });   // a anatomia do coração
      quadro(B, 'Do', -0.6, 1.5, 0.5, 0.72, (g, w, h) => { pxl(g, '#f2f8fc', 0, 0, w, h); pxl(g, '#2a64b8', 0, 0, w, 6); texto(g, 'OSSOS', w / 2, 3, 3, '#f4f4ec'); const c = w / 2 | 0, o = '#1c2a3a'; pxl(g, o, c - 2, 6, 5, 4); pxl(g, o, c, 10, 1, 3); pxl(g, o, c - 4, 12, 9, 1); for (let i = 0; i < 4; i++) pxl(g, o, c - 3, 14 + i * 1.5 | 0, 7, 1); pxl(g, o, c, 13, 1, 8); pxl(g, o, c - 6, 12, 1, 9); pxl(g, o, c + 6, 12, 1, 9); pxl(g, o, c - 3, 21, 7, 2); pxl(g, o, c - 2, 23, 1, 10); pxl(g, o, c + 2, 23, 1, 10); pxl(g, '#c8352b', c - 2, 27, 1, 1); pxl(g, '#c8352b', c + 2, 27, 1, 1); }, { xp: -1.2, ppm: 46 });   // o esqueleto (a sabatina)
      // a roupa da fase no cabide e a cômoda com o espelho (o batom, o perfume)
      const roupa = st.fase === 'enfermeira' ? ['#f4f6f8', '#dfe6ec'] : st.fase === 'estagiaria' ? ['#7cc4bc', '#5aa8a0'] : ['#f2f2ee', '#2f8a4a'];
      // a roupa da fase no cabide (gancho na parede): o gancho, o cabide, a camisa com as mangas e a gola, o crachá (e o avental verde do mercado)
      B.box(0.08, 0.04, 0.04, '#9aa0a6', x0 + 0.04, 1.78, 0.25); B.box(0.04, 0.03, 0.46, '#c8a46a', x0 + 0.08, 1.66, 0.25);
      B.box(0.05, 0.62, 0.38, roupa[0], x0 + 0.08, 1.02, 0.25); for (const s2 of [-1, 1]) B.box(0.05, 0.3, 0.12, roupa[0], x0 + 0.08, 1.34, 0.25 + s2 * 0.24); B.box(0.055, 0.05, 0.14, roupa[1], x0 + 0.09, 1.6, 0.25);
      if (st.fase === 'estudante') B.box(0.056, 0.5, 0.3, roupa[1], x0 + 0.09, 0.98, 0.25);
      B.box(0.058, 0.09, 0.07, '#f4f4ec', x0 + 0.1, 1.38, 0.15); B.box(0.06, 0.03, 0.07, '#2a64b8', x0 + 0.1, 1.44, 0.15);
      B.box(0.5, 0.82, 1.0, '#f4f0e8', -3.7, 0, 1.5); B.box(0.52, 0.03, 1.02, '#e8e2d8', -3.7, 0.82, 1.5); B.bloq(-3.7, 1.5, 0.52, 1.02); for (const y of [0.18, 0.46]) B.box(0.01, 0.2, 0.9, '#e8a0b4', -3.445, y, 1.5);
      B.box(0.02, 0.7, 0.5, '#b8d0dc', x0 + 0.02, 1.0, 1.5); B.box(0.03, 0.78, 0.58, '#b05a78', x0 + 0.01, 0.96, 1.5);
      B.box(0.06, 0.12, 0.06, '#e86a9a', -3.78, 0.85, 1.3); B.box(0.04, 0.08, 0.04, '#c8202a', -3.7, 0.85, 1.75); B.box(0.18, 0.02, 0.12, '#f2c230', -3.75, 0.85, 1.52);
      if (st.fase === 'enfermeira') quadro(B, 'O', 1.5, 1.7, 0.36, 0.26, (g, w, h) => { pxl(g, '#f8f4e4', 0, 0, w, h); texto(g, 'DIPLOMA', w / 2, 3.5, 3, '#1f3a73'); for (let i = 0; i < 3; i++) pxl(g, '#7a7a80', 3, 7 + i * 2.5, w - 6, 1); pxl(g, '#c8352b', w / 2 - 2, h - 5, 4, 4); }, { moldura: '#c9a43a', ppm: 60 });
      tapete(B, -2.4, 0.1, 1.0, 0.8, (g, w, h) => { g.fillStyle = '#f4c0d0'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.fillStyle = '#e86a9a'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 0, 0, 7); g.fill(); });
      // ---- A SALA: a janela (as plantas), o armário de remédios, a cozinha, a estante de livros, a TV e o sofá, a mesa
      janela(B, 'N', -0.5, 0.8, { y0: 1.05, h: 0.9, moldura: '#f4f4ec', cortina: '#f2c230', vista: (g, W, H, dia_) => { pxl(g, dia_ ? '#5a9a4a' : '#142014', 0, H * 0.6, W, H * 0.4); pxl(g, dia_ ? '#3f7a3a' : '#0e1a0e', 3, H * 0.35, 8, H * 0.3); pxl(g, dia_ ? '#e8d8b0' : '#2a2a30', W - 14, H * 0.45, 12, H * 0.2); pxl(g, dia_ ? '#b5552e' : '#1a1416', W - 15, H * 0.4, 14, 3); } });
      for (const dx of [-0.25, 0.0, 0.25]) { prisma(B, -0.5 + dx, z0 + 0.12, 0.05, 1.05, 1.13, '#b5552e', 6); B.box(0.1, 0.1, 0.1, dx ? '#4f9a3f' : '#e86a9a', -0.5 + dx, 1.13, z0 + 0.12); }   // as violetas e o cacto no peitoril
      // o armário de remédios (aberto: as caixinhas) e a cômoda com o kit e o aparelho de pressão
      B.box(0.8, 0.82, 0.4, '#f4f4ec', 0.6, 0, z0 + 0.22); B.box(0.82, 0.03, 0.42, '#e8e2d8', 0.6, 0.82, z0 + 0.22); B.bloq(0.6, z0 + 0.22, 0.82, 0.44);
      B.box(0.34, 0.2, 0.22, '#f4f4ec', 0.42, 0.85, z0 + 0.2); B.box(0.08, 0.08, 0.01, '#c8352b', 0.42, 0.91, z0 + 0.312); B.box(0.03, 0.08, 0.012, '#c8352b', 0.42, 0.91, z0 + 0.314); B.box(0.08, 0.03, 0.012, '#c8352b', 0.42, 0.935, z0 + 0.314);   // o kit de primeiros socorros
      B.box(0.18, 0.08, 0.14, '#2a64b8', 0.78, 0.85, z0 + 0.2); B.box(0.06, 0.06, 0.06, '#1c1c1f', 0.92, 0.85, z0 + 0.3); B.box(0.012, 0.012, 0.16, '#1c1c1f', 0.86, 0.88, z0 + 0.3);   // o aparelho de pressão
      B.box(0.8, 0.7, 0.26, '#f4f4ec', 0.6, 1.2, z0 + 0.14); for (const y of [1.22, 1.55]) B.box(0.76, 0.02, 0.24, '#e8e2d8', 0.6, y, z0 + 0.15);
      const REM = (A.remedios && A.remedios.lista || []).map((r) => r.id);
      B.decal({ x: 0.6, y: 1.39, z: z0 + 0.06, w: 0.74, h: 0.3, ry: 0, ppm: 60, d: (g, w, h) => { pxl(g, '#e8e4dc', 0, 0, w, h); for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { const id = REM[(i * 2 + k) % Math.max(1, REM.length)]; if (A.remedios && id) { g.save(); g.translate(k * 22 + 1, i * 0); A.remedios.desenhar(g, 0, 0, id); g.restore(); } } pxl(g, '#2a64b8', 45, 6, 8, 12); pxl(g, '#f4f4ec', 46, 9, 6, 3); pxl(g, '#c8352b', 55, 4, 7, 14); pxl(g, '#f4f4ec', 56, 8, 5, 2); } });
      B.decal({ x: 0.6, y: 1.72, z: z0 + 0.06, w: 0.74, h: 0.3, ry: 0, ppm: 60, d: (g, w, h) => { pxl(g, '#e8e4dc', 0, 0, w, h); for (let i = 0; i < 2; i++) { const id = REM[(i + 2) % Math.max(1, REM.length)]; if (A.remedios && id) { g.save(); g.translate(i * 22 + 1, 0); A.remedios.desenhar(g, 0, 0, id); g.restore(); } } for (let i = 0; i < 3; i++) { pxl(g, ['#f4f4ec', '#f2c230', '#e86a9a'][i], 46 + i * 5, 6, 4, 12); pxl(g, '#2a2a2e', 46 + i * 5, 6, 4, 2); } } });
      cozinha(B, 1.3, 3.25, { base: '#f4f4ec', tampo: '#e8a0b4', fogao: 2.8, pia: 1.75, armario: '#f2c230' });
      B.box(0.22, 0.14, 0.22, '#9aa0a6', 2.7, 0.93, z0 + 0.28); B.box(0.24, 0.02, 0.24, '#7a8088', 2.7, 1.07, z0 + 0.28);   // a cuscuzeira
      const zf = geladeira(B, 3.6, '#f4f4ec', 1.7);
      B.decal({ x: 3.6, y: 1.3, z: zf + 0.008, w: 0.2, h: 0.24, ry: 0, ppm: 70, d: (g, w, h) => { pxl(g, '#f4f4ec', 0, 0, w, h); pxl(g, '#8ac8e8', 1, 1, w - 2, h - 6); rostoFoto(g, w / 2 | 0, 3, '#a8704a', '#3a3a40', '#c8352b', { coque: true }); texto(g, 'MÃE', w / 2, h - 2.5, 3, '#c8352b'); } });   // a foto da Dona Socorro
      B.decal({ x: 3.5, y: 0.95, z: zf + 0.008, w: 0.24, h: 0.16, ry: 0, ppm: 70, d: (g, w, h) => { pxl(g, '#f2e890', 0, 0, w, h); texto(g, 'PROVA', w / 2, 3.5, 3, '#c8352b'); texto(g, 'SEXTA!', w / 2, 8.5, 3, '#2a2a2e'); } });
      // a estante de livros de saúde (na divisória, do lado da sala)
      B.box(0.04, 1.8, 1.0, '#a07850', -1.13, 0, -1.4); for (const dz of [-0.48, 0.48]) B.box(0.32, 1.8, 0.04, '#b4885a', -0.99, 0, -1.4 + dz); B.box(0.32, 0.04, 1.0, '#b4885a', -0.99, 1.78, -1.4); B.bloq(-0.99, -1.4, 0.34, 1.02);
      for (const y of [0.02, 0.42, 0.86, 1.3]) { B.box(0.3, 0.025, 0.92, '#b4885a', -0.98, y, -1.4); }
      fileiraLivros(B, -0.97, 0.445, -1.86, 'z', 14, ['#2a64b8', '#c8352b', '#1f7a4d', '#f2c230', '#7a4fb0', '#e8742a'], 0.22, 0.9);
      fileiraLivros(B, -0.97, 0.885, -1.86, 'z', 12, ['#c8352b', '#1f3a73', '#2f9a8a', '#f2f2ee'], 0.22, 0.85);
      B.box(0.2, 0.26, 0.2, '#e86a9a', -0.98, 1.33, -1.1); B.box(0.24, 0.04, 0.2, '#f4f4ec', -0.98, 1.59, -1.1);   // a caixinha de costura
      // a mesa redonda e as cadeiras (de quem visita, a do sul)
      mesaRedonda(B, 0.35, -1.0, 0.42, '#f4f0e8'); cadeira(B, -0.4, -1.0, LESTE, '#f4f0e8', '#f2c230'); cadeira(B, 1.1, -1.0, OESTE, '#f4f0e8', '#f2c230');
      B.box(0.42, 0.012, 0.42, '#f2c230', 0.2, 0.745, -1.0);
      // a TV (a novela) e o sofá de frente para ela
      const tela = televisao(B, x1 - 0.24, 1.2, OESTE, { tipo: 'plana', corRack: '#f4f0e8', rack: 1.3 });
      sofa(B, { x: 1.86, z: 1.2, f: LESTE, len: 2.0, cor: '#e8742a', cor2: '#f28a42', almofadas: [{ b: -0.5, cor: '#f2c230' }, { b: 0.55, cor: '#e86a9a' }] });
      B.sentar(2.02, 1.6, 1, 0, 0.46, 'sofa');
      tapete(B, 2.95, 1.2, 0.9, 1.6, (g, w, h) => { pxl(g, '#f4d0dc', 0, 0, w, h); for (let y = 2; y < h - 2; y += 4) pxl(g, '#e8a0b4', 2, y, w - 4, 1); });
      for (const dz of [-0.07, 0.07]) { B.box(0.24, 0.025, 0.09, '#f2c230', 2.55, 0, 0.18 + dz); B.box(0.04, 0.03, 0.08, '#e8742a', 2.49, 0.02, 0.18 + dz); }   // o chinelo (os pés doloridos)
      planta(B, x1 - 0.35, 2.95, 1.0, '#e8e2d0', '#4f9a3f'); planta(B, -0.85, 2.95, 0.8, '#b5552e', '#3f8a3a');
      B.box(0.32, 0.02, 0.32, '#5a3a22', 1.3, 2.3, -0.2); for (let i = 0; i < 5; i++) B.box(0.06, 0.4 + (i % 2) * 0.12, 0.06, '#4f9a3f', 1.22 + (i % 3) * 0.08, 1.92 - (i % 2) * 0.12, -0.28 + (i >> 1) * 0.08);   // a samambaia pendurada
      luz(B, 0xffe4c0, 0.75, 8, 1.0, 2.2, -0.6); luz(B, 0xffe0e8, 0.4, 5, -2.6, 2.1, -1.4);
      B.K.tela = tela; B.K.cob = { cama: cobertor(B, -3.47, cm, 1.11, '#e86a9a') }; B.K.camas = { cama: cm };
      fecharAtlas(B); B.grupo.add(B.Gc.malha(A.MAT));
      return B;
    }

    // ---------------------------------------------------------------- A DONA NAZARÉ (9 × 7): a casinha em frente ao lago. O quarto com a
    //   cama de ferro (a colcha de crochê) e a cama de armar da Júlia (a mochila, a bola embaixo). A parede da Júlia na sala: as fotos,
    //   a PRIMEIRA CHUTEIRA pendurada pelo cadarço (paga com bolo de puba) e, depois da peneira, o recorte do jornal. A cadeira de
    //   balanço com o cesto de lã, o rádio AM no aparador, a cozinha do tropeiro (a panela no fogão), o filtro de barro, a mesa com o
    //   bolo de puba debaixo do pano, os pratos na parede e a folha do recorde de embaixadinhas na geladeira. Planta para todo lado.
    const CASA_A = {
      camaAvo: { cama: 'camaAvo', bx: -3.97, ap: { x: -3.08, z: -1.95 }, beira: { x: -3.42, z: -2.15, yaw: LESTE, h: 0.48 }, dorme: true },
      croche: { x: -0.2, z: -1.12, yaw: SUL, h: 0.45, ap: { x: -0.2, z: -0.25 }, balanco: true },
      radio: { x: -0.2, z: -1.12, yaw: SUL, h: 0.45, ap: { x: -0.2, z: -0.25 }, balanco: true },
      cozinha: { x: 3.4, z: -2.47, yaw: NORTE },
      bolo: { x: 2.8, z: -2.45, yaw: NORTE },
      plantas: { x: 3.5, z: -0.8, yaw: LESTE },
      mesaAvo: { x: 3.4, z: 0.6, yaw: OESTE, h: 0.5, ap: { x: 4.0, z: 0.6 } },
      camaJulia: { cama: 'camaJulia', bx: -2.1, ap: { x: -2.92, z: -1.25 }, beira: { x: -2.42, z: -2.05, yaw: OESTE, h: 0.42 }, dorme: true },
      livro: { x: -2.42, z: -2.05, yaw: OESTE, h: 0.42, ap: { x: -2.92, z: -1.25 } },
      mesaJulia: { x: 1.5, z: 0.6, yaw: LESTE, h: 0.5, ap: { x: 0.82, z: 0.6 } },
      ajuda: { x: 2.05, z: -2.45, yaw: NORTE },
    };
    function construirAvo(A, st) {
      const B = obra(A, { W: 9, D: 7, fundo: 0x12100c, dist: 6.4, baixo: '#9cc4a0', alto: '#f4efe2', friso: '#5a7a5a', porta: '#3a6a5a', capacho: '#c8352b',
        piso: { m: 0.9, d: (g, w, h) => { pxl(g, '#e8e4da', 0, 0, w, h); pxl(g, '#8aa8bc', 0, 0, 16, 16); pxl(g, '#8aa8bc', 16, 16, 16, 16); pxl(g, '#e8e4da', 4, 4, 8, 8); pxl(g, '#e8e4da', 20, 20, 8, 8); pxl(g, '#c89a8a', 6, 6, 4, 4); pxl(g, '#c89a8a', 22, 22, 4, 4); pxl(g, '#d8d4ca', 16, 0, 1, 32); pxl(g, '#d8d4ca', 0, 16, 32, 1); } } });
      const Dv = { baixo: '#9cc4a0', alto: '#f4efe2', friso: '#5a7a5a', batente: '#5a7a5a' }; divisoria(B, -1.2, 0.7, 1.7, Dv);
      const { x0, x1, z0 } = B;
      // ---- O QUARTO: a cama de ferro dela, o criado-mudo, a cama de armar da Júlia
      const cA = cama(B, { x: -3.97, z: -2.48, w: 0.95, l: 2.0, colcha: '#f4f0e2', dobra: '#f8f4ec', ferro: '#e8e8e4', madeira: '#d8d8d4', trav: [{ dx: 0, cor: '#f8f4ec', w: 0.56, renda: '#fbf8ee' }] });
      B.decal({ x: -3.97, y: 0.508, z: -2.12, w: 1.0, h: 1.0, ry: 0, plano: 'h', ppm: 24, d: (g, w, h) => { pxl(g, '#f4f0e2', 0, 0, w, h); for (let x = 1; x < w; x += 5) for (let y = 1; y < h; y += 5) { pxl(g, '#e8a0b4', x + 1, y, 1, 3); pxl(g, '#e8a0b4', x, y + 1, 3, 1); } } });   // a colcha de crochê (as rosinhas)
      criado(B, -3.05, -3.2, '#8a6a42', (y) => { B.box(0.26, 0.008, 0.26, '#fbf8ee', -3.05, y, -3.2); B.box(0.16, 0.015, 0.05, '#3a3a40', -3.12, y + 0.01, -3.25); B.box(0.07, 0.1, 0.07, '#cfe8f0', -2.95, y, -3.14); });
      quadro(B, 'N', -3.05, 1.72, 0.4, 0.3, (g, w, h) => { pxl(g, '#f8f4e4', 0, 0, w, h); texto(g, 'LAR DOCE', w / 2, 5, 3, '#c8352b'); texto(g, 'LAR', w / 2, 10, 3, '#c8352b'); for (let i = 0; i < 4; i++) pxl(g, '#5a8a5a', 3 + i * 4, h - 3, 2, 2); }, { moldura: '#8a6a42', ppm: 54 });   // o bordado
      const cJ = cama(B, { x: -2.1, z: -2.48, w: 0.8, l: 2.0, colcha: '#7a4fb0', dobra: '#f2f2ee', madeira: '#9aa0a6', cab: 0.55, trav: [{ dx: 0, cor: '#f2f2ee', w: 0.5 }] });
      B.box(0.34, 0.4, 0.22, '#2a64b8', -1.36, 0, -3.25); B.box(0.3, 0.12, 0.08, '#1f4a8a', -1.36, 0.08, -3.1); for (const dx of [-0.1, 0.1]) B.box(0.04, 0.34, 0.02, '#1c1c1f', -1.36 + dx, 0.06, -3.13); B.box(0.3, 0.08, 0.2, '#c8352b', -1.36, 0.4, -3.25); B.bloq(-1.36, -3.25, 0.36, 0.24);   // a mochila da Júlia (as alças, o bolso), encostada
      bola(B, -2.15, 0.22, -1.48, 0.11);   // a bola no pé da cama de armar
      guardaRoupa(B, -4.16, 1.6, LESTE, 1.6, 0.58, 2.0, '#8a6a42');
      B.box(0.8, 0.42, 0.42, '#6a4a2a', -3.97, 0, -1.15); B.box(0.82, 0.04, 0.44, '#5a3a22', -3.97, 0.42, -1.15); B.bloq(-3.97, -1.15, 0.82, 0.44);   // o baú no pé da cama
      tapete(B, -3.05, -1.7, 0.55, 0.9, (g, w, h) => { pxl(g, '#c8352b', 0, 0, w, h); pxl(g, '#f2c230', 2, 2, w - 4, h - 4); pxl(g, '#c8352b', 4, 4, w - 8, h - 8); });
      // ---- A PAREDE DA JÚLIA (norte, na sala) e o aparador com o rádio AM e o vaso
      B.box(1.6, 0.85, 0.4, '#8a6a42', -0.15, 0, z0 + 0.22); B.box(1.62, 0.03, 0.42, '#6a4a2a', -0.15, 0.85, z0 + 0.22); B.bloq(-0.15, z0 + 0.22, 1.62, 0.44);
      B.decal({ x: -0.15, y: 0.887, z: z0 + 0.22, w: 0.7, h: 0.32, ry: 0, plano: 'h', ppm: 40, d: (g, w, h) => { g.fillStyle = '#fbf8ee'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = '#e8e0d0'; for (let k = 3; k < h / 2; k += 3) { g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - k, h / 2 - k, 0, 0, 7); g.stroke(); } } });   // o paninho de crochê
      B.box(0.36, 0.22, 0.16, '#8a4a2a', -0.6, 0.88, z0 + 0.2); B.box(0.18, 0.12, 0.01, '#e8d8a8', -0.66, 0.92, z0 + 0.282); B.box(0.04, 0.04, 0.02, '#c9a43a', -0.48, 0.98, z0 + 0.282);   // o rádio AM
      prisma(B, 0.35, z0 + 0.22, 0.07, 0.88, 1.08, '#e8e2d0', 6); for (const [dx, c] of [[0, '#e86a9a'], [0.05, '#f2c230'], [-0.05, '#c8352b']]) B.box(0.07, 0.07, 0.07, c, 0.35 + dx, 1.18, z0 + 0.22 + dx * 0.4);
      quadro(B, 'N', -0.85, 1.6, 0.32, 0.4, (g, w, h) => { pxl(g, '#8ac8e8', 0, 0, w, h); pxl(g, '#5aa848', 0, h - 7, w, 7); rostoFoto(g, w / 2 | 0, 5, '#b07a52', '#2a1a12', '#c8352b', { longo: true }); pxl(g, '#f4f4ec', w / 2 + 4, h - 9, 4, 4); }, { moldura: '#c9a43a', ppm: 52 });   // a Júlia pequena com a bola
      quadro(B, 'N', -0.4, 1.72, 0.3, 0.36, (g, w, h) => { pxl(g, '#9ac8a8', 0, 0, w, h); rostoFoto(g, w / 2 | 0, 4, '#b07a52', '#2a1a12', '#7a4fb0', { longo: true }); pxl(g, '#f4f4ec', 3, h - 5, w - 6, 3); }, { moldura: '#f4f4ec', ppm: 52 });   // a Júlia no uniforme
      // a PRIMEIRA CHUTEIRA (preta e rosa, com as travas e o cadarço) pendurada num prego, com a plaquinha; o quadro do recorde de embaixadinhas ao lado
      { const cx = 0.15, yb = 1.28, zc = z0 + 0.24; B.box(0.03, 0.03, 0.06, '#5a5a60', cx, 1.92, z0 + 0.03); for (const sx of [-0.06, 0.06]) B.box(0.012, 0.46, 0.012, '#f4f4ec', cx + sx, 1.46, z0 + 0.1);
        B.box(0.18, 0.18, 0.45, '#1c1c1f', cx, yb, zc); B.box(0.183, 0.075, 0.24, '#e86a9a', cx, yb + 0.105, zc - 0.09); B.box(0.186, 0.03, 0.45, '#e86a9a', cx, yb, zc); for (let k = 0; k < 4; k++) B.box(0.045, 0.045, 0.045, '#f4f4ec', cx + (k % 2 ? 0.052 : -0.052), yb - 0.045, zc + ((k >> 1) ? 0.12 : -0.09));
        for (let k = 0; k < 3; k++) B.box(0.186, 0.012, 0.03, '#f4f4ec', cx, yb + 0.15, zc - 0.135 + k * 0.06); }   // (7.6.22, revisão) uma vez e meia maior: é o objeto mais importante da casa
      B.decal({ x: 0.15, y: 1.08, z: z0 + 0.012, w: 0.42, h: 0.13, ry: 0, ppm: 90, d: (g, w, h) => { pxl(g, '#c9a43a', 0, 0, w, h); pxl(g, '#8a6a2a', 0, h - 1, w, 1); texto(g, '1ª CHUTEIRA', w / 2, h / 2, 4, '#3a2416'); } });
      quadro(B, 'N', 0.62, 1.55, 0.36, 0.42, (g, w, h) => { pxl(g, '#2a4a3a', 0, 0, w, h); texto(g, 'RECORDE', w / 2, 4, 4, '#f4f4ec'); texto(g, 'DA JÚLIA', w / 2, 9, 3, '#f2c230'); texto(g, '312', w / 2, 16, 8, '#f4f4ec'); for (let k = 0; k < 9; k++) pxl(g, '#bfe0c8', 2 + k * 1.8 | 0, h - 4, 1, 3); }, { moldura: '#8a6a42', ppm: 46 });   // a lousinha do recorde
      if (st.peneira) quadro(B, 'N', -0.62, 2.12, 0.3, 0.26, (g, w, h) => { pxl(g, '#ecebe2', 0, 0, w, h); texto(g, 'PASSOU!', w / 2, 3.5, 3, '#1c1c1f'); pxl(g, '#9a9a9a', 2, 7, w / 2 - 2, 6); for (let i = 0; i < 3; i++) pxl(g, '#7a7a7a', w / 2 + 2, 7 + i * 2, w / 2 - 4, 1); }, { ppm: 64 });   // o recorte da peneira
      // a cadeira de balanço (malha própria: balança) com o cesto de lã ao lado
      const bal = new THREE.Group(); { const g = new A.Geo(); g.box(0.5, 0.05, 0.46, '#8a5a2b', 0, 0.42, 0); g.box(0.06, 0.72, 0.46, '#8a5a2b', -0.24, 0.47, 0); for (let i = 0; i < 4; i++) g.box(0.03, 0.56, 0.03, '#8a5a2b', -0.24, 0.5, -0.18 + i * 0.12); for (const s of [-1, 1]) { g.box(0.04, 0.42, 0.04, '#6a4428', 0.18, 0.02, s * 0.2); g.box(0.04, 0.42, 0.04, '#6a4428', -0.2, 0.02, s * 0.2); g.box(0.8, 0.04, 0.04, '#6a4428', -0.02, 0.0, s * 0.2); g.box(0.5, 0.04, 0.04, '#6a4428', 0.0, 0.66, s * 0.24); } g.box(0.4, 0.02, 0.36, '#e8a0b4', 0.02, 0.47, 0); const mb = g.malha(A.MAT); bal.add(mb); }
      bal.position.set(-0.2 + 0.0, 0, -1.1); bal.rotation.y = SUL; B.grupo.add(bal); B.bloq(-0.2, -1.1, 0.6, 0.82);
      prisma(B, 0.45, -1.2, 0.17, 0, 0.22, '#c8a46a', 8); for (const [dx, dz, c] of [[0, 0, '#e86a9a'], [0.07, 0.04, '#f4f0e2'], [-0.06, 0.05, '#7ac8e8']]) B.box(0.1, 0.1, 0.1, c, 0.45 + dx, 0.18, -1.2 + dz); B.bloq(0.45, -1.2, 0.36, 0.36);
      B.box(0.42, 0.012, 0.3, '#fbf8ee', 0.45, 0.3, -1.2);
      // ---- A COZINHA (nordeste): a geladeira (o recorde de embaixadinhas), o balcão, a panela do tropeiro, os potes, os pratos na parede, o filtro de barro
      const zf = geladeira(B, 1.35, '#e8f0e8', 1.62);
      for (const [dx, y, c] of [[-0.18, 1.32, '#e86a9a'], [0.12, 1.45, '#f2c230'], [-0.05, 1.12, '#7a4fb0']]) B.box(0.07, 0.07, 0.01, c, 1.35 + dx, y, zf + 0.005);   // os ímãs
      cozinha(B, 1.8, 3.9, { base: '#f4efe2', tampo: '#5a7a5a', fogao: 3.4, pia: 2.25, armario: '#9cc4a0', alto: false });
      prisma(B, 3.3, z0 + 0.3, 0.14, 0.92, 1.12, '#3a3028', 8); prisma(B, 3.3, z0 + 0.3, 0.15, 1.12, 1.15, '#2a2420', 8);   // a panela de ferro do tropeiro
      for (let i = 0; i < 3; i++) { B.box(0.12, 0.16, 0.12, '#f4f4ec', 2.7 + i * 0.16, 0.9, z0 + 0.16); B.box(0.13, 0.03, 0.13, '#c8352b', 2.7 + i * 0.16, 1.06, z0 + 0.16); }   // os potes (açúcar, café, farinha)
      B.decal({ x: 2.86, y: 1.0, z: z0 + 0.225, w: 0.46, h: 0.06, ry: 0, ppm: 90, d: (g, w, h) => { pxl(g, '#f4f4ec', 0, 0, w, h); texto(g, 'AÇÚCAR  CAFÉ  FARINHA', w / 2, h / 2, 3, '#c8352b'); } });
      for (const [x, y, c] of [[2.0, 1.75, '#2a64b8'], [2.45, 1.85, '#c8352b'], [2.9, 1.75, '#1f7a4d'], [3.35, 1.85, '#2a64b8']]) quadro(B, 'N', x, y, 0.3, 0.3, (g, w, h) => { g.fillStyle = '#f4f4ec'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 3, 0, 7); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(w / 2, h / 2, 2.5, 0, 7); g.fill(); }, { ppm: 50 });   // os pratos na parede
      B.box(0.42, 0.42, 0.42, '#6a4428', 4.15, 0, -3.15); prisma(B, 4.15, -3.15, 0.16, 0.42, 0.72, '#b5652e', 8); prisma(B, 4.15, -3.15, 0.15, 0.73, 1.02, '#c27038', 8); B.box(0.03, 0.03, 0.06, '#c9ced4', 4.15, 0.52, -2.97); B.bloq(4.15, -3.15, 0.46, 0.46);
      // a janela do leste com as plantas no peitoril (é ali que ela rega)
      janela(B, 'L', -0.8, 0.85, { y0: 1.05, h: 0.85, moldura: '#f4f4ec', cortina: '#f4f0e2', vista: (g, W, H, dia_) => { pxl(g, dia_ ? '#3a7ab0' : '#0c1a30', 0, H * 0.55, W, H * 0.45); pxl(g, dia_ ? '#5a9a4a' : '#142014', 0, H * 0.5, W, H * 0.08); } });
      for (const dz of [-0.25, 0.0, 0.25]) { prisma(B, x1 - 0.12, -0.8 + dz, 0.06, 1.05, 1.14, '#b5552e', 6); B.box(0.12, 0.1, 0.12, dz ? '#4f9a3f' : '#7a4fb0', x1 - 0.12, 1.14, -0.8 + dz); }
      // a mesa (o bolo de puba debaixo do pano, a garrafa térmica) e as quatro cadeiras
      const hm = mesa(B, 2.45, 0.6, 1.25, 0.8, '#8a6a42');
      B.decal({ x: 2.45, y: hm + 0.006, z: 0.6, w: 1.1, h: 0.66, ry: 0, plano: 'h', ppm: 22, d: (g, w, h) => { pxl(g, '#fbf8ee', 0, 0, w, h); for (let x = 0; x < w; x += 3) pxl(g, '#e8a0b4', x, 0, 1, 1); for (let x = 0; x < w; x += 3) pxl(g, '#e8a0b4', x, h - 1, 1, 1); } });
      prisma(B, 2.3, 0.55, 0.05, hm, hm + 0.1, '#f4f4ec', 6); prisma(B, 2.3, 0.55, 0.2, hm + 0.1, hm + 0.12, '#f4f4ec', 10); prisma(B, 2.3, 0.55, 0.16, hm + 0.12, hm + 0.22, '#f2c860', 10); prisma(B, 2.3, 0.55, 0.165, hm + 0.22, hm + 0.235, '#e8a83a', 10); B.box(0.12, 0.1, 0.03, '#f8e098', 2.36, hm + 0.12, 0.66);   // o bolo de puba na boleira (com a fatia cortada)
      B.box(0.1, 0.28, 0.1, '#2a64b8', 2.8, hm, 0.7); B.box(0.07, 0.04, 0.07, '#1c1c1f', 2.8, hm + 0.28, 0.7);
      cadeira(B, 1.5, 0.6, LESTE, '#8a6a42'); cadeira(B, 3.4, 0.6, OESTE, '#8a6a42'); cadeira(B, 2.45, -0.08, SUL, '#8a6a42'); cadeira(B, 2.45, 1.28, NORTE, '#8a6a42');
      B.sentar(2.45, 1.28, 0, -1, 0.5); B.sentar(2.45, -0.08, 0, 1, 0.5);
      // as plantas do lado da porta e a samambaia
      planta(B, x1 - 0.35, 2.0, 1.0, '#b5552e', '#4f9a3f'); planta(B, x1 - 0.35, 2.75, 0.8, '#e8e2d0', '#3f7a3a'); planta(B, 0.95, 2.95, 0.85, '#b5552e', '#5aa848');
      B.box(0.32, 0.02, 0.32, '#5a3a22', 4.1, 2.3, -1.95); for (let i = 0; i < 5; i++) B.box(0.06, 0.4 + (i % 2) * 0.12, 0.06, '#4f9a3f', 4.02 + (i % 3) * 0.08, 1.92 - (i % 2) * 0.12, -2.03 + (i >> 1) * 0.08);   // a samambaia pendurada (no canto da janela)
      quadro(B, 'Dl', 1.0, 2.0, 0.3, 0.3, (g, w, h) => { g.fillStyle = '#6a4428'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); pxl(g, '#1c1c1f', w / 2, 4, 1, h / 2 - 4); pxl(g, '#1c1c1f', w / 2 - 5, h / 2, 5, 1); }, { xp: -1.2, ppm: 60 });
      quadro(B, 'Dl', -0.4, 1.45, 0.3, 0.38, (g, w, h) => { pxl(g, '#f4f0e0', 0, 0, w, h); pxl(g, '#1f7a4d', 0, 0, w, 6); texto(g, 'BOM PREÇO', w / 2, 3, 3, '#f4f0e0'); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) pxl(g, '#9a9a9a', 2 + k * 2.4 | 0, 8 + i * 3, 1, 1); }, { xp: -1.2, ppm: 46 });   // o calendário do mercadinho
      tapete(B, -0.15, -0.45, 1.6, 1.0, (g, w, h) => { g.fillStyle = '#c8352b'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); for (let k = 1; k < 5; k++) { g.strokeStyle = k % 2 ? '#f2c230' : '#1f7a4d'; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - k * 3, h / 2 - k * 3, 0, 0, 7); g.stroke(); } });
      luz(B, 0xffe0b4, 0.75, 8, 1.4, 2.2, -0.6); luz(B, 0xffe4c0, 0.4, 5, -3.0, 2.1, -1.4);
      B.K.bal = bal; B.K.cob = { camaAvo: cobertor(B, -3.97, cA, 1.11, '#e8dcc8'), camaJulia: cobertor(B, -2.1, cJ, 0.96, '#7a4fb0') };
      B.K.camas = { camaAvo: cA, camaJulia: cJ };
      fecharAtlas(B); B.grupo.add(B.Gc.malha(A.MAT));
      return B;
    }

    // ---------------------------------------------------------------- (7.6.23) O SEU ALCIMAR, o apartamento 21 (8 × 6,6), no prédio do jogador.
    //   Um velho sozinho que foi goleiro do Glorioso da Estrela (vizinho.js): a ESTANTE de madeira escura com os dois troféus dourados do
    //   Brasileiro, a taça prateada da Copa do Brasil, as medalhas, a bola de couro e as luvas velhas; em cima dela, a CAMISA 1 emoldurada
    //   ("GATO SECO"); do lado, os RECORTES de jornal ("GATO SECO FECHA O GOL"). O resto é simples: a poltrona gasta de frente para a TV de
    //   tubo, a mesinha com o cinzeiro, a mesa de dois lugares, a cozinha pequena, a janela onde ele fuma e, no quarto, a cama de solteiro
    //   (nunca casou), o rádio-relógio e um par de luvas pendurado num prego.
    const CASA_VZ = {
      cama: { cama: 'cama', bx: -3.3, ap: { x: -2.35, z: -1.45 }, beira: { x: -2.85, z: -1.75, yaw: LESTE, h: 0.48 }, dorme: true },
      cafe: { x: 3.0, z: -2.3, yaw: NORTE },
      cozinha: { x: 3.5, z: -2.3, yaw: NORTE },
      estante: { x: -0.3, z: -2.45, yaw: NORTE },
      mesa: { x: 2.15, z: -1.0, yaw: LESTE, h: 0.5, ap: { x: 2.15, z: -0.38 } },
      janta: { x: 2.15, z: -1.0, yaw: LESTE, h: 0.5, ap: { x: 2.15, z: -0.38 } },
      jornal: { x: 1.36, z: 1.7, yaw: LESTE, h: 0.46, ap: { x: 2.15, z: 1.7 } },
      tv: { x: 1.36, z: 1.7, yaw: LESTE, h: 0.46, ap: { x: 2.15, z: 1.7 } },
      cochilo: { x: 1.36, z: 1.7, yaw: LESTE, h: 0.46, ap: { x: 2.15, z: 1.7 }, dorme: 'cochilo' },
      janela: { x: 3.45, z: 0.25, yaw: LESTE },
    };
    function trofeu(B, x, y, z, k, cor, cor2) {                          // a taça: base preta, haste, a copa e as alças
      B.box(0.22 * k, 0.1 * k, 0.22 * k, '#1c1c1f', x, y, z); B.box(0.16 * k, 0.04 * k, 0.16 * k, cor2, x, y + 0.1 * k, z);
      prisma(B, x, z, 0.035 * k, y + 0.14 * k, y + 0.3 * k, cor, 6); prisma(B, x, z, 0.07 * k, y + 0.3 * k, y + 0.36 * k, cor, 8);
      prisma(B, x, z, 0.12 * k, y + 0.36 * k, y + 0.56 * k, cor, 10); prisma(B, x, z, 0.135 * k, y + 0.56 * k, y + 0.6 * k, cor2, 10);
      for (const s of [-1, 1]) { B.box(0.04 * k, 0.16 * k, 0.03 * k, cor2, x + s * 0.15 * k, y + 0.4 * k, z); B.box(0.05 * k, 0.03 * k, 0.03 * k, cor2, x + s * 0.13 * k, y + 0.55 * k, z); }
    }
    function construirVizinho(A) {
      const B = obra(A, { W: 8, D: 6.6, fundo: 0x110e0c, dist: 6.2, baixo: '#8a8270', alto: '#dcd6c2', friso: '#4a3a2a', porta: '#4a3424', capacho: '#5a4a3a',
        piso: { m: 1.0, d: (g, w, h) => { pxl(g, '#7a5a3a', 0, 0, w, h); for (let y = 0; y < h; y += 8) { pxl(g, '#6a4a2e', 0, y, w, 1); pxl(g, '#86643f', (y * 3) % w, y + 2, 9, 3); } pxl(g, '#5e4228', 11, 4, 1, 4); pxl(g, '#5e4228', 24, 20, 1, 4); } } });
      divisoria(B, -1.3, 1.2, 2.2, { baixo: '#8a8270', alto: '#dcd6c2', friso: '#4a3a2a', batente: '#4a3424' });
      const { x0, x1, z0 } = B;
      // ---- O QUARTO: a cama de solteiro, o criado-mudo (o cinzeiro e o rádio-relógio), o guarda-roupa e as luvas velhas no prego
      const cm = cama(B, { x: -3.3, z: -2.22, w: 0.95, l: 1.95, colcha: '#5a6a7a', dobra: '#e8e4d8', madeira: '#4a3424', cab: 0.95, trav: [{ dx: 0, cor: '#ece8dc', w: 0.6 }] });
      criado(B, -2.5, -3.05, '#4a3424', (y) => { B.box(0.14, 0.03, 0.14, '#9aa0a6', -2.58, y, -3.05); B.box(0.03, 0.012, 0.01, '#e8742a', -2.55, y + 0.03, -3.05); B.box(0.16, 0.08, 0.08, '#2a2a2e', -2.4, y, -3.12); B.box(0.08, 0.03, 0.005, '#d83a2a', -2.4, y + 0.03, -3.078); });
      guardaRoupa(B, x0 + 0.3, 0.9, LESTE, 1.2, 0.55, 2.0, '#4a3424');
      B.box(0.04, 0.04, 0.04, '#9aa0a6', x0 + 0.03, 1.72, -0.62);                                                // o prego
      for (const [dz, dy] of [[-0.1, 0], [0.08, -0.05]]) { B.box(0.05, 0.24, 0.17, '#e4dcc4', x0 + 0.06, 1.42 + dy, -0.62 + dz); B.box(0.052, 0.12, 0.13, '#3a64b8', x0 + 0.062, 1.47 + dy, -0.62 + dz); B.box(0.055, 0.05, 0.18, '#2a2a2e', x0 + 0.063, 1.38 + dy, -0.62 + dz); }   // as luvas (a palma azul e o punho preto)
      tapete(B, -2.3, -2.0, 0.55, 1.1, (g, w, h) => { pxl(g, '#4a5a6a', 0, 0, w, h); pxl(g, '#5a6a7a', 2, 2, w - 4, h - 4); });
      // ---- A ESTANTE DOS TROFÉUS (parede norte)
      const EX = -0.3, EZ = z0 + 0.2, EW = 1.7, EH = 1.95, MAD = '#4a3020', MADC = '#5b3a22';
      for (const s of [-1, 1]) B.box(0.05, EH, 0.38, MAD, EX + s * (EW / 2 - 0.025), 0, EZ);
      B.box(EW, EH, 0.02, '#3a2418', EX, 0, z0 + 0.02);
      // (7.6.24) só 4 tábuas (0.02, 0.5, 1.2 e o tampo 1.9): com 5, o vão era de 44 cm e as taças (60 cm) atravessavam a prateleira de cima
      for (const y of [0.02, 0.5, 1.2, 1.9]) B.box(EW - 0.06, 0.04, 0.36, MADC, EX, y, EZ);
      B.bloq(EX, EZ, EW, 0.4);
      trofeu(B, EX - 0.42, 1.24, EZ + 0.02, 1.0, '#e8c040', '#f2d460');                                            // os dois do Brasileiro
      trofeu(B, EX + 0.02, 1.24, EZ + 0.02, 0.92, '#e8c040', '#f2d460');         // topo das taças: 1.84 e 1.79 (o tampo começa em 1.9)
      trofeu(B, EX + 0.5, 0.54, EZ + 0.02, 0.95, '#c9ced4', '#e4e8ec');                                              // a Copa do Brasil (prateada)
      for (const [dx, c2] of [[0.48, '#1f7a4d'], [0.63, '#f2c230'], [0.78, '#1f7a4d']]) { B.box(0.035, 0.26, 0.012, c2, EX + dx, 2.36, z0 + 0.02); B.box(0.08, 0.08, 0.016, '#e8c040', EX + dx, 2.2, z0 + 0.025); B.box(0.04, 0.04, 0.02, '#f2d460', EX + dx, 2.2, z0 + 0.03); }   // as medalhas penduradas na parede, do lado da camisa (antes ficavam na frente das taças)
      bola(B, EX + 0.08, 0.64, EZ, 0.1);                                                                           // a bola de couro da final
      B.box(0.28, 0.2, 0.03, '#c9a43a', EX + 0.5, 1.24, EZ - 0.05); B.box(0.24, 0.16, 0.012, '#2f5a3a', EX + 0.5, 1.26, EZ - 0.03);   // o porta-retrato do time
      for (const [dx, rz] of [[-0.48, 0.25], [-0.3, -0.2]]) { B.box(0.15, 0.06, 0.2, '#e4dcc4', EX + dx, 0.54, EZ); B.box(0.12, 0.03, 0.15, '#3a64b8', EX + dx, 0.6, EZ); void rz; }   // as luvas da final, deitadas
      B.box(0.5, 0.012, 0.26, '#f4f0e0', EX - 0.1, 0.06, EZ + 0.02); B.box(0.5, 0.06, 0.24, '#d8d0b8', EX - 0.1, 0.07, EZ + 0.02);   // a pilha de jornais velhos embaixo
      // a CAMISA 1 emoldurada, em cima da estante
      quadro(B, 'N', EX, 2.32, 0.6, 0.5, (g, w, h) => {
        pxl(g, '#1f3a2a', 0, 0, w, h); const cx = w / 2 | 0;
        pxl(g, '#2f6a4a', cx - 9, 5, 18, 16); pxl(g, '#2f6a4a', cx - 14, 5, 5, 7); pxl(g, '#2f6a4a', cx + 9, 5, 5, 7);   // a camisa verde de goleiro, com as mangas
        pxl(g, '#1c1c1f', cx - 3, 5, 6, 2); pxl(g, '#f4f4ec', cx - 9, 19, 18, 2);
        texto(g, '1', cx, 13, 9, '#f4f4ec'); texto(g, 'GATO SECO', cx, 3, 3, '#f2d460');
      }, { moldura: '#c9a43a', ppm: 60 });
      // os RECORTES de jornal (do lado)
      const RX = 1.0;
      quadro(B, 'N', RX, 1.62, 0.72, 0.56, (g, w, h) => {
        pxl(g, '#e8dcb8', 0, 0, w, h); pxl(g, '#d4c49a', 0, h - 3, w, 3);
        texto(g, 'GATO SECO', w / 2, 4, 5, '#1c1c1f'); texto(g, 'FECHA O GOL', w / 2, 9, 4, '#1c1c1f');
        pxl(g, '#8a8270', 3, 13, 15, 12); pxl(g, '#2f6a4a', 7, 16, 7, 5); pxl(g, '#c9926b', 9, 14, 3, 3); pxl(g, '#2f6a4a', 13, 15, 5, 2); pxl(g, '#f4f4ec', 16, 14, 2, 2);   // a foto: ele voando na bola
        for (let i = 0; i < 6; i++) pxl(g, '#7a7a7a', 21, 14 + i * 2, w - 25, 1);
      }, { ppm: 48 });
      quadro(B, 'N', RX + 0.12, 0.98, 0.5, 0.36, (g, w, h) => { pxl(g, '#ece2c4', 0, 0, w, h); texto(g, 'GLORIOSO', w / 2, 3, 3, '#1c1c1f'); texto(g, 'CAMPEÃO!', w / 2, 8, 4, '#a8202a'); for (let i = 0; i < 4; i++) pxl(g, '#8a8a8a', 2, 12 + i * 1.5 | 0, w - 4, 1); }, { ppm: 48 });
      // ---- A COZINHA (nordeste): a geladeira velha, o balcão com o coador e o fogão
      geladeira(B, 1.95, '#e8e0c8', 1.6);
      cozinha(B, 2.35, 3.95, { base: '#d8d0b8', tampo: '#6a5a4a', fogao: 3.5, pia: 2.75, armario: '#c8bca0' });
      B.box(0.03, 0.3, 0.03, '#5b3a22', 2.88, 0.9, z0 + 0.3); B.box(0.03, 0.3, 0.03, '#5b3a22', 3.12, 0.9, z0 + 0.3); B.box(0.3, 0.03, 0.06, '#5b3a22', 3.0, 1.2, z0 + 0.3);   // o suporte do coador
      B.box(0.12, 0.12, 0.12, '#f4f0e0', 3.0, 1.06, z0 + 0.3); B.box(0.12, 0.12, 0.12, '#3a3a40', 3.0, 0.9, z0 + 0.3);
      B.box(0.2, 0.16, 0.16, '#9aa0a6', 3.5, 0.93, z0 + 0.25);                                                     // a panela no fogão
      // a mesa de dois lugares
      mesa(B, 2.9, -1.0, 0.8, 0.8, '#5b3a22');
      cadeira(B, 2.15, -1.0, LESTE, '#5b3a22', '#7a5a3a'); cadeira(B, 3.65, -1.0, OESTE, '#5b3a22', '#7a5a3a');
      B.box(0.12, 0.02, 0.12, '#9aa0a6', 3.05, 0.745, -1.2); B.box(0.24, 0.015, 0.3, '#ecebe2', 2.75, 0.745, -0.8);   // o cinzeiro e o jornal na mesa
      // ---- A SALA: a poltrona gasta, a mesinha, a TV de tubo, a janela (o cinzeiro no peitoril) e o tapete
      poltrona(B, { x: 1.3, z: 1.7, f: LESTE, cor: '#6a5a3a', cor2: '#7a6a48' });
      B.box(0.4, 0.5, 0.4, '#4a3020', 1.3, 0, 2.6); B.box(0.42, 0.03, 0.42, '#3a2418', 1.3, 0.5, 2.6); B.bloq(1.3, 2.6, 0.42, 0.42);
      B.box(0.12, 0.03, 0.12, '#9aa0a6', 1.2, 0.53, 2.52); B.box(0.02, 0.012, 0.06, '#f4f4ec', 1.22, 0.56, 2.5); B.box(0.1, 0.05, 0.04, '#2a2a2e', 1.42, 0.53, 2.7);   // o cinzeiro, a bituca e o maço
      const tela = televisao(B, 3.72, 1.7, OESTE, { tipo: 'crt', corRack: '#4a3020' });
      janela(B, 'L', 0.25, 1.0, { y0: 1.0, h: 0.95 });
      B.box(0.12, 0.025, 0.12, '#9aa0a6', x1 - 0.1, 1.0, 0.45);                                                    // o cinzeiro no peitoril
      tapete(B, 1.0, 0.45, 2.0, 1.3, (g, w, h) => { pxl(g, '#6a3a2a', 0, 0, w, h); pxl(g, '#8a5a3a', 2, 2, w - 4, h - 4); for (let x = 4; x < w - 4; x += 6) pxl(g, '#6a3a2a', x, 4, 2, h - 8); });
      luz(B, 0xffd8a0, 0.7, 8, 0.8, 2.2, -0.6); luz(B, 0xffe0b0, 0.35, 5, -2.9, 2.1, -1.2);
      B.K.tela = tela; B.K.cob = { cama: cobertor(B, -3.3, cm, 0.95, '#5a6a7a') }; B.K.camas = { cama: cm };
      B.K.estante = { x: EX, z: z0 }; B.K.recorte = { x: RX, y: 1.62, z: z0 };
      fecharAtlas(B); B.grupo.add(B.Gc.malha(A.MAT));
      return B;
    }

    // ================================================================ QUEM MORA ONDE: a rotina de casa (só vale com a pessoa em casa), a roupa, a conversa
    const pela = (L, h) => { for (const [ate, at] of L) if (h < ate) return at; return L[L.length - 1][1]; };
    const ROT_V = [                                                       // o seu Valdemar (0 = segunda ... 6 = domingo)
      [[5.4, 'cama'], [5.65, 'cafe'], [12, 'cida'], [24, 'tv']],         // segunda: o café e as margaridas para o cemitério
      [[5.85, 'cama'], [12, 'cafe'], [24, 'tv']], [[5.85, 'cama'], [12, 'cafe'], [24, 'tv']], [[5.85, 'cama'], [12, 'cafe'], [24, 'tv']], [[5.85, 'cama'], [12, 'cafe'], [24, 'tv']],   // (a TV só na semana da reforma, das 17h às 18h20)
      [[6.35, 'cama'], [6.9, 'cafe'], [24, 'lista']],                    // sábado: a lista do mercado
      [[6.5, 'cama'], [10, 'cafe'], [11.7, 'cida'], [12.5, 'cozinha'], [13.1, 'mesa'], [14.4, 'cochilo'], [24, 'tv']],   // domingo: as margaridas da feira, o almoço e o cochilo
    ];
    const ROT_C = {                                                       // a Carla, pelo ânimo: [dia de trabalho, folga]
      triste: [[[3.3, 'insonia'], [11.4, 'cama'], [11.9, 'cafe'], [13, 'foto'], [15.1, 'sofa'], [24, 'janela']], [[3.3, 'insonia'], [7.1, 'cama'], [7.7, 'cafe'], [9, 'foto'], [17, 'sofa'], [24, 'janela']]],
      melhorando: [[[2.2, 'insonia'], [8.9, 'cama'], [9.5, 'cafe'], [12, 'caderno'], [14.9, 'massa'], [24, 'foto']], [[2.2, 'insonia'], [7.0, 'cama'], [7.5, 'cafe'], [9, 'foto'], [16.2, 'caderno'], [22.5, 'sofa'], [24, 'insonia']]],
      melhor: [[[7.2, 'cama'], [7.8, 'cafe'], [12, 'massa'], [14.5, 'caderno'], [24, 'foto']], [[6.8, 'cama'], [7.4, 'cafe'], [16.0, 'caderno'], [17.2, 'massa'], [22.8, 'sofa'], [24, 'cama']]],
      loja: [[[8.4, 'cama'], [9.0, 'cafe'], [13, 'caderno'], [16.9, 'massa'], [23.6, 'sofa'], [24, 'cama']], [[6.8, 'cama'], [7.4, 'cafe'], [16.0, 'caderno'], [17, 'foto'], [22.6, 'sofa'], [24, 'cama']]],
    };
    const ROT_J_SEM = [[7.0, 'cama'], [7.6, 'cozinha'], [8.3, 'mesa'], [10.5, 'cabine'], [11.2, 'espelho'], [12.2, 'cozinha'], [12.9, 'mesa'], [15.5, 'sofa'], [17.2, 'cabine'], [17.6, 'espelho'], [18.4, 'cozinha'], [19, 'mesa'], [20.6, 'sofa'], [21.2, 'mesa'], [23.2, 'sofa'], [24, 'cama']];
    const ROT_J = [ROT_J_SEM, ROT_J_SEM, ROT_J_SEM, ROT_J_SEM, ROT_J_SEM,
      [[6.3, 'cama'], [7.1, 'cozinha'], [17.6, 'cabine'], [18.4, 'espelho'], [23.3, 'sofa'], [24, 'cama']],
      [[6.2, 'cama'], [7.0, 'cozinha'], [11.2, 'sofa'], [11.8, 'cozinha'], [12.6, 'mesa'], [19.2, 'cabine'], [22.8, 'sofa'], [24, 'cama']]];
    const ROT_R = {                                                       // a Rosa, pela fase: [semana, sábado, domingo]
      estudante: [[[6.6, 'cama'], [7.6, 'cozinha'], [16.0, 'pes'], [17.0, 'estuda'], [17.5, 'ossos'], [18.4, 'janta'], [22.9, 'novela'], [23.4, 'mae'], [24, 'cama']],
        [[6.6, 'cama'], [7.6, 'cozinha'], [16.0, 'pes'], [17.2, 'novela'], [17.8, 'mae'], [18.9, 'arruma'], [23.2, 'novela'], [24, 'cama']],
        [[6.6, 'cama'], [7.6, 'cozinha'], [18.6, 'pes'], [19.3, 'janta'], [20.8, 'novela'], [21.4, 'mae'], [22.6, 'estuda'], [24, 'cama']]],
      enfermeira: [[[6.0, 'cama'], [6.6, 'cozinha'], [16.0, 'pes'], [17.0, 'remedios'], [17.8, 'mae'], [18.6, 'janta'], [21.8, 'novela'], [24, 'cama']],
        [[7.5, 'cama'], [8.2, 'cozinha'], [13, 'remedios'], [13.6, 'janta'], [16, 'novela'], [16.6, 'mae'], [18.8, 'arruma'], [23, 'novela'], [24, 'cama']],
        [[6.0, 'cama'], [6.6, 'cozinha'], [16.0, 'pes'], [17.0, 'remedios'], [17.8, 'mae'], [18.6, 'janta'], [21.8, 'novela'], [24, 'cama']]],
    };
    ROT_R.estagiaria = [[[6.6, 'cama'], [7.6, 'cozinha'], [16.0, 'pes'], [16.8, 'remedios'], [17.4, 'estuda'], [18.4, 'janta'], [22.9, 'novela'], [23.4, 'mae'], [24, 'cama']], ROT_R.estudante[1], ROT_R.estudante[2]];
    const ROT_AVO = [[5.5, 'camaAvo'], [6.3, 'cozinha'], [7.0, 'plantas'], [7.6, 'mesaAvo'], [9.5, 'croche'], [11.0, 'cozinha'], [11.8, 'bolo'], [12.6, 'mesaAvo'], [15.0, 'radio'], [15.5, 'plantas'], [17.5, 'croche'], [18.3, 'cozinha'], [19.0, 'mesaAvo'], [21.0, 'croche'], [24, 'camaAvo']];
    const ROT_JU = [[6.6, 'camaJulia'], [9.0, 'mesaJulia'], [12.0, 'livro'], [12.5, 'ajuda'], [13.4, 'mesaJulia'], [19.0, 'livro'], [19.7, 'mesaJulia'], [22.6, 'livro'], [24, 'camaJulia']];
    const ROUPA = {                                                       // [modelo, cores] em casa e para dormir
      valdemar: { casa: [14, ['#f2f2ee', '#5a5a60', '#f2f2ee', '#f2f2ee']], dorme: [9, ['#9ab8d8', '#6a8ab0', '#d8e4f0', '#d8e4f0']] },
      carla: { triste: [4, ['#55565e', '#1c1c1f', '#f2f2ee', '#f2f2ee']], melhorando: [7, ['#6a7a9a', '#2a3f66', '#f2f2ee', '#f2f2ee']], melhor: [1, ['#f2c230', '#4a6fa5', '#2f6fd8', '#2f6fd8']], dorme: [7, ['#c8c8d8', '#6a6a7a', '#f2f2ee', '#f2f2ee']] },
      joao: { casa: [0, ['#c8352b', '#8c9199', '#f2f2ee', '#f2f2ee']], dorme: [9, ['#2a64b8', '#2a3f66', '#f2c230', '#f2c230']] },
      rosa: { casa: [0, ['#e86a9a', '#3a5a8c', '#f2c230', '#f2c230']], dorme: [7, ['#f4c0d0', '#f4c0d0', '#f2f2ee', '#f2f2ee']] },
      avo: { casa: [7, ['#b89ad8', '#3a3a3e', '#f2f2ee', '#f2f2ee']], dorme: [7, ['#f4f0e2', '#d8d0c8', '#f2f2ee', '#f2f2ee']] },
      julia: { casa: [0, ['#7a4fb0', '#1c1c1f', '#f2f2ee', '#f2f2ee']], dorme: [7, ['#f2f2ee', '#7a4fb0', '#7a4fb0', '#7a4fb0']] },
    };
    function apAvo() { const ap = Object.assign({}, api.apJulia()), acha = (n) => Math.max(0, (typeof ESTILOS_CABELO !== 'undefined' ? ESTILOS_CABELO : []).findIndex((x) => x.nome === n)); return Object.assign(ap, { cabelo: '#d8d5cc', estilo: acha('Coque alto'), labio: 1 }); }
    const casaEsp = (k) => (S().casas || []).find((c) => c.especial === k) || null;
    const conhece = (k) => { const c = dd().casasConhecidas; return !!(c && c[k]); };

    // cada casa: a planta (SP), quem mora (mor), como montar, quem pode entrar e o que dizer na porta
    const DEF = {
      casaValdemar: {
        SP: CASA_V, montar: (A) => construirValdemar(A), casa: () => (api.casaValdemar ? api.casaValdemar() : null), visto: () => !!dd().conheceValdemar,
        pode: () => amz('val') >= 60,
        mor: [{ id: 'valdemar', fala: 'valCasa', voz: 1, nomeK: 'Seu Valdemar', fem: false, ap: () => api.apValdemar(), roupa: () => ROUPA.valdemar.casa, pijama: ROUPA.valdemar.dorme,
          agora: (h) => { const vm = mod('valMod'); let casa = h >= 1.6 && h < 6.3; if (vm && vm.modo) { const mo = vm.modo(); if (mo === 'mod') casa = vm.estado().onde === 'casa'; else if (mo) casa = false; } return casa ? pela(ROT_V[ds()] || ROT_V[1], h) : null; },
          onde: (h) => { const vm = mod('valMod'); const mo = vm && vm.modo ? vm.modo() : null; if (mo === 'lanche') return 'lanche'; if (mo === 'bar') return 'bar'; if (mo === 'mod') { const e = vm.estado(); const o = e.onde === 'anda' ? e.para : e.onde; return o === 'cemiterio' ? 'cemiterio' : null; } return h >= 6.3 && h < 20 ? 'lanche' : 'bar'; },
          oi: (at) => (at === 'cida' ? (ds() === 0 ? 1 : 0) : 0),
          conversar: (A) => { const vm = mod('valMod'); if (!vm || !vm.cenas || !vm.cenas.conversar) return null; if (vm.VA) vm.VA().oi = true; return vm.cenas.conversar('casa', A, 'valCasa'); } }],   // (com 60 corações ele já se apresentou: sem o "me achou fora do balcão")
      },
      casaCarla: {
        SP: CASA_C, montar: (A) => { const cm = mod('carlaMod'), c = cm ? cm.CA() : {}; const nv = cm ? cm.nivel() : 'triste'; return construirCarla(A, { nivel: nv, parou: !!c.parou, loja: nv === 'loja', azul: !!c.azul }); },
        casa: () => casaEsp('carla'), visto: () => conhece('carla'),
        pode: () => amz('carla') >= 60 || !!(dd().carla && dd().carla.namorando),
        mor: [{ id: 'carla', fala: 'carla', voz: 0, nomeK: 'Carla', fem: true, ap: () => { const cm = mod('carlaMod'); return cm && cm.ap ? cm.ap() : api.apJulia(); },
          roupa: () => { const cm = mod('carlaMod'), nv = cm ? cm.nivel() : 'triste'; return ROUPA.carla[nv === 'loja' ? 'melhor' : nv] || ROUPA.carla.triste; }, pijama: ROUPA.carla.dorme,
          agora: (h) => { const cm = mod('carlaMod'); if (!cm) return null; const e = cm.estado(h); if (e.onde !== 'casa') return null; const nv = cm.nivel(), L = ROT_C[nv] || ROT_C.triste; return pela(nv === 'loja' ? L[ds() >= 2 ? 0 : 1] : L[cm.folga && cm.folga() ? 1 : 0], h); },
          onde: (h) => { const cm = mod('carlaMod'); if (!cm) return null; if (cm._api && cm._api.fut && !cm._api.fut().ligou) return null;   // (8.0.12) ela ainda não aparece na rua: não manda procurar no píer
            const e = cm.estado(h), o = e.onde === 'anda' ? e.para : e.onde; if (e.onde === 'anda' && /pier|encPier/.test(o)) return e.de === 'casa' ? 'indoPier' : 'indoPier2';   // (8.0.12) ainda andando: "está no píer" fazia procurar lá e não achar
            return o === 'pizzaria' ? 'pizzaria' : o === 'loja' || o === 'inaug' ? 'loja' : /pier|encPier/.test(o) ? 'pier' : o === 'cemiterio' ? 'cemiterio' : o === 'portaCena' ? 'varanda' : null; },
          oi: (at) => { const cm = mod('carlaMod'), nv = cm ? cm.nivel() : 'triste', c = cm ? cm.CA() : {}; if (at === 'cafe') return nv === 'melhor' || nv === 'loja' ? 1 : 0; if (at === 'massa') return nv === 'loja' ? 1 : 0; if (at === 'sofa') return nv === 'triste' ? 0 : 1; if (at === 'janela') return c.parou ? 1 : 0; return 0; },
          conversar: (A) => { const cm = mod('carlaMod'); return cm && cm.conversar ? cm.conversar('casa', A) : null; } }],
      },
      casaJoao: {
        SP: CASA_J, montar: (A) => { const j = dd().joao || {}; return construirJoao(A, { passou: !!j.cena100 }); },
        casa: () => casaEsp('joao'), visto: () => conhece('joao'),
        pode: () => amz('joao') >= 60 || !!(dd().joao && dd().joao.namorando),
        mor: [{ id: 'joao', fala: 'joao', voz: 3, nomeK: 'João', fem: false, ap: () => api.apJoao(), roupa: () => ROUPA.joao.casa, pijama: ROUPA.joao.dorme,
          agora: (h) => { const jm = mod('joaoMod'); if (!jm) return null; const e = jm.estado(h); let casa = e.onde === 'casa'; if (e.onde === 'fora') casa = !!(api.joaoEmCasa && api.joaoEmCasa()); return casa ? pela(ROT_J[ds()] || ROT_J_SEM, h) : null; },
          onde: (h) => { const jm = mod('joaoMod'); if (!jm) return null; const e = jm.estado(h), o = e.onde === 'anda' ? e.para : e.onde; return o === 'porta' ? 'porta' : null; },
          oi: (at) => (at === 'cabine' && dd().joao && dd().joao.cena100 ? 1 : 0),
          conversar: (A) => { const jm = mod('joaoMod'); return jm && jm.cenas && jm.cenas.conversar ? jm.cenas.conversar('casa', A) : null; } }],
      },
      casaRosa: {
        SP: CASA_R, montar: (A) => { const rm = mod('rosaMod'); return construirRosa(A, { fase: rm && rm.fase ? rm.fase(dia()) : 'estudante' }); },
        casa: () => casaEsp('rosa'), visto: () => conhece('rosa'),
        pode: () => amz('rosa') >= 60 || !!(dd().rosa && dd().rosa.namorando),
        mor: [{ id: 'rosa', fala: 'rosa', voz: 0, nomeK: 'Rosa', fem: true, ap: () => { const rm = mod('rosaMod'); return rm && rm.ap ? rm.ap() : api.apJulia(); }, roupa: () => ROUPA.rosa.casa, pijama: ROUPA.rosa.dorme,
          agora: (h) => { const rm = mod('rosaMod'); if (!rm) return null; const e = rm.estado(h); if (e.onde !== 'casa') return null; const f = rm.fase ? rm.fase(dia()) : 'estudante', L = ROT_R[f] || ROT_R.estudante, d = ds(); return pela(L[d === 5 ? 1 : d === 6 ? 2 : 0], h); },
          onde: (h) => { const rm = mod('rosaMod'); if (!rm) return null; const e = rm.estado(h), o = e.onde === 'anda' ? e.para : e.onde; return o === 'mercado' ? 'mercado' : /hosp/.test(o) ? 'hospital' : o === 'linha' || o === 'ponto' ? 'faculdade' : /pier/i.test(o) ? 'pier' : null; },
          oi: (at) => (at === 'remedios' && mod('rosaMod') && mod('rosaMod').fase && mod('rosaMod').fase(dia()) === 'enfermeira' ? 1 : 0),
          conversar: (A) => { const rm = mod('rosaMod'); return rm && rm.conversar ? rm.conversar('casa', A) : null; } }],
      },
      // (7.6.23) o apartamento 21 do SEU ALCIMAR (vizinho.js): o interfone fica do lado do portão do prédio do jogador; só abre depois do
      //   convite dos 60 corações e com ele em casa e acordado (dormindo ou fora, ninguém atende). A 1ª visita é a revelação (vizinho.js).
      casaVizinho: {
        SP: CASA_VZ, montar: (A) => construirVizinho(A),
        casa: () => ({ sx: -77.35, sz: -3.75, x: -77.35, z: -5.7 }),
        visto: () => !!(dd().alcimar && dd().alcimar.oi), pode: () => !!(dd().alcimar && dd().alcimar.convite60), porta: () => portaVizinho(),
        mor: [{ id: 'vizinho', fala: 'alcimar', voz: 4, nomeK: 'Seu Alcimar', fem: false, extra: { cabecao: 1.22 },
          ap: () => { const vm = mod('vizMod'); return vm ? vm.ap() : { pele: '#c9926b', cabelo: '#9a9a9a', estilo: 2, rosto: 0, labio: 3 }; },
          roupa: () => { const vm = mod('vizMod'); return vm ? vm.roupas.casa : [0, ['#e8e2d0', '#5a5f66', '#e8e2d0', '#e8e2d0']]; }, pijama: [9, ['#9aa8b8', '#6a7a8a', '#d8e0e8', '#d8e0e8']],
          agora: (h) => { const vm = mod('vizMod'); return vm ? vm.agoraCasa(h) : null; }, onde: () => null, oi: () => 0,
          conversar: (A) => { const vm = mod('vizMod'); return vm ? vm.conversar('casa', A) : null; } }],
      },
      casaAvo: {
        SP: CASA_A, montar: (A) => { const j = dd().julia || {}; return construirAvo(A, { peneira: !!j.cena100 }); },
        casa: () => casaEsp('avoJulia'), visto: () => conhece('avoJulia'),
        pode: () => amz('julia') >= 60 || !!(dd().julia && dd().julia.namorando), longe: TX.longeAvo,
        mor: [{ id: 'avo', fala: 'avo', voz: 0, nomeK: TX.nome.avo, fem: true, ap: apAvo, roupa: () => ROUPA.avo.casa, pijama: ROUPA.avo.dorme,
            agora: (h) => { const j = dd().julia || {}; if (j.convite100 && j.convite100.dia === dia() && !j.cena100 && h >= 11.5 && h < 14.3) return null; return pela(ROT_AVO, h); },
            onde: () => 'varanda', oi: () => 0, conversar: null },
          { id: 'julia', fala: 'julia', voz: 0, nomeK: 'Júlia', fem: true, ap: () => api.apJulia(), roupa: () => ROUPA.julia.casa, pijama: ROUPA.julia.dorme,
            agora: (h) => { const jm = mod('julia'); if (!jm || !jm.estado) return null; const e = jm.estado(h); return e.onde === 'casa' ? pela(ROT_JU, h) : null; },
            onde: () => null, oi: () => 0,
            conversar: (A) => { const jm = mod('julia'); return jm && jm.cenas && jm.cenas.conversar ? jm.cenas.conversar('casa', A) : null; } }],
      },
    };
    const OI_ID = { vizinho: OI.vizinho, valdemar: OI.valdemar, carla: OI.carla, joao: OI.joao, rosa: OI.rosa, julia: { livro: OI.julia.livro, mesaJulia: OI.julia.mesa, ajuda: OI.julia.ajuda } };

    // ================================================================ O CAMINHO DENTRO DE CASA (uma grade de 20 cm, feita uma vez por entrada)
    const RAIO = 0.3;                                                     // o boneco com os braços tem ~0,9 de largura: as rotas passam a 30 cm de móveis e paredes
    function montarGrade(R, B) {
      const c = 0.2, X0 = B.x0, Z0 = B.z0, W = Math.ceil(B.W / c), H = Math.ceil(B.D / c), b = new Uint8Array(W * H);
      for (let k = 0; k < H; k++) for (let i = 0; i < W; i++) {
        const x = X0 + (i + 0.5) * c, z = Z0 + (k + 0.5) * c;
        if (x < B.x0 + 0.3 || x > B.x1 - 0.3 || z < B.z0 + 0.3 || z > B.z1 - 0.3) { b[k * W + i] = 1; continue; }
        for (const q of R.col) if (x > q.x0 - RAIO && x < q.x1 + RAIO && z > q.z0 - RAIO && z < q.z1 + RAIO) { b[k * W + i] = 1; break; }
      }
      return { c, X0, Z0, W, H, b, ant: new Int32Array(W * H), fila: new Int32Array(W * H) };
    }
    const celula = (G, x, z) => { const i = Math.floor((x - G.X0) / G.c), k = Math.floor((z - G.Z0) / G.c); return (i < 0 || k < 0 || i >= G.W || k >= G.H) ? -1 : k * G.W + i; };
    function livreG(G, c, ev) { if (c < 0 || G.b[c]) return false; if (ev) { const x = G.X0 + (c % G.W + 0.5) * G.c, z = G.Z0 + (Math.floor(c / G.W) + 0.5) * G.c; for (const e of ev) if (Math.hypot(x - e.x, z - e.z) < e.r) return false; } return true; }
    function segLivreG(G, p, q, ev) { const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.max(1, Math.ceil(d / 0.08)); for (let s = 0; s <= n; s++) { const t = s / n; if (!livreG(G, celula(G, p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t), ev)) return false; } return true; }
    function maisPerto(G, c0, ev) { if (livreG(G, c0, ev)) return c0; if (c0 < 0) return -1; const i0 = c0 % G.W, k0 = Math.floor(c0 / G.W); for (let r = 1; r < 6; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) { const i = i0 + di, k = k0 + dk; if (i >= 0 && k >= 0 && i < G.W && k < G.H && livreG(G, k * G.W + i, ev)) return k * G.W + i; } return -1; }
    const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    // devolve a lista de pontos até "para" (sem o ponto de partida) ou null
    function caminho(G, de, para, ev) {
      if (segLivreG(G, de, para, ev)) return [{ x: para.x, z: para.z }];
      const a = maisPerto(G, celula(G, de.x, de.z), null), z = maisPerto(G, celula(G, para.x, para.z), ev); if (a < 0 || z < 0) return null;
      const ant = G.ant, fila = G.fila; ant.fill(-1); let ini = 0, fim = 0; fila[fim++] = a; ant[a] = a;
      while (ini < fim) {
        const c = fila[ini++]; if (c === z) break; const i = c % G.W, k = Math.floor(c / G.W);
        for (const [di, dk] of VIZ) {
          const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= G.W || nk >= G.H) continue; const n = nk * G.W + ni;
          if (ant[n] >= 0 || !livreG(G, n, ev)) continue; if (di && dk && (!livreG(G, k * G.W + ni, ev) || !livreG(G, nk * G.W + i, ev))) continue;
          ant[n] = c; fila[fim++] = n;
        }
      }
      if (ant[z] < 0) return null;
      const cm = []; for (let c = z; c !== a; c = ant[c]) cm.push({ x: G.X0 + (c % G.W + 0.5) * G.c, z: G.Z0 + (Math.floor(c / G.W) + 0.5) * G.c }); cm.reverse();
      const fimP = { x: para.x, z: para.z }; cm.push(fimP);
      const out = []; let p0 = de, i = 0;                                   // esticar: do ponto atual, o mais longe que dá para ir reto
      while (i < cm.length) { let j = cm.length - 1; while (j > i && !segLivreG(G, p0, cm[j], ev)) j--; out.push(cm[j]); p0 = cm[j]; i = j + 1; }
      return out;
    }

    // ================================================================ O MOTOR (a pessoa dentro de casa)
    const COMP = 1.8;                                                     // do pé ao alto da cabeça, deitado (a raiz do boneco fica no pé)
    function vestir(m, fala_) { const s = S(); s.falantesExtra = s.falantesExtra || {}; s.falantesExtra[m.D.fala] = { A: m.A, nome: T(m.D.nomeK), voz: m.D.voz }; void fala_; }
    function criarAtor(m, at, direto) {
      const D = m.D; if (D.criar) { const V = D.criar(); V.tipo = 'casaNPC'; V.vel = 1.15; V.y = 0; V.casaRes = m; m.A = V; return V; }   // (8.18.0) a visita do bairro: o corpo é o do pedestre que entrou
      const P = m.C.def.SP[at], dorme = direto && P && P.dorme === true, R = dorme ? D.pijama : D.roupa();
      const A = api.criarNPCFixo(D.ap(), D.fem, R[0], R[1], R[2] || D.extra); A.tipo = 'casaNPC'; A.vel = 1.15; A.y = 0; A.casaRes = m; m.A = A; if (D.vestir) try { D.vestir(A, dorme); } catch (e) { console.warn('[Casas] roupa:', e); }   // (8.4.22)
      return A;
    }
    function largarProps(m) {
      const A = m.A; if (!A) return;
      for (const k of ['pD', 'pE', 'pC']) { const o = A[k]; if (o && o.parent) o.parent.remove(o); A[k] = null; }
      for (const o of m.mesa || []) if (o.parent) o.parent.remove(o); m.mesa = [];
      const K = m.C.K; if (K && K.caderno) K.caderno.visible = true;
    }
    // o que acontece ao chegar num canto: senta / deita / fica em pé, a pose e os objetos
    function aplicarCanto(m, at, direto) {
      const A = m.A, C = m.C, P = C.def.SP[at], K = C.K; if (!P) return;
      m.at = at; m.est = 'no'; A.andando = false; A.poseFn = null; A.sentado = false; A.comendo = 0; A.balanco = 0; A.blob.visible = true;
      if (m.cobAtual) { m.cobAtual.visible = false; m.cobAtual = null; }
      if (P.cama) {
        const cm = K.camas[P.cama]; A.sentado = true; A.assento = 0.5; A.camaY = cm.topo; A.deitaVar = P.var || 'dorme';
        A.x = P.bx; A.z = cm.zc + 0.2 + COMP; A.yaw = A.yawAlvo = SUL; A.y = 0; A.poseFn = poseDeitado; A.blob.visible = false;
        if (P.dorme === true || P.var !== 'teto') { const cb = K.cob && K.cob[P.cama]; if (cb) { cb.visible = true; m.cobAtual = cb; } }
        return;
      }
      A.x = P.x; A.z = P.z; A.yaw = A.yawAlvo = P.yaw; A.y = 0;
      if (P.h) { A.sentado = true; A.assento = P.h; }
      const pr = (k, lado, arg) => { const o = propDe(C, k, arg); naPonta(A, lado, o); if (lado === 'E') A.pE = o; else A.pD = o; return o; };
      const naMesa = (k, dx, dz, y) => { const o = propDe(C, k); o.position.set(A.x + dx, y, A.z + dz); o.rotation.set(0, 0, 0); S().grupo.add(o); (m.mesa || (m.mesa = [])).push(o); return o; };
      const fr = (d) => [Math.cos(P.yaw) * d, -Math.sin(P.yaw) * d];
      switch (m.D.id + ':' + at) {
        case 'valdemar:cafe': { const o = propDe(C, 'chaleira'); noCorpo(A, o, 0.54, 1.33, 0.22, 0); A.pC = o; A.poseFn = poseCoa; break; }   // a alça na mão, o bico para a frente (sobre o coador)
        case 'valdemar:cida': if (ds() === 0) { pr('buque', 'D'); A.poseFn = poseBuque; } else A.poseFn = poseArranja; break;
        case 'valdemar:cozinha': case 'rosa:cozinha': case 'avo:cozinha': pr('colher', 'D'); A.poseFn = poseMexe; break;
        case 'valdemar:mesa': case 'joao:mesa': case 'rosa:janta': { const [ax, az] = fr(0.36); naMesa('prato', ax, az, 0.745); A.poseFn = poseComeSent; pr('colher', 'D'); break; }
        case 'valdemar:lista': { const [ax, az] = fr(0.48), sy = Math.sin(P.yaw), cy = Math.cos(P.yaw); naMesa('papel', ax + sy * 0.2, az + cy * 0.2, 0.745); const o = propDe(C, 'caneta'); noCorpo(A, o, 0.48, 0.995, 0.25, 0.35); A.pC = o; A.poseFn = poseEscreveMesa; break; }   // a caneta presa no corpo, com a ponta no papel (embaixo da mão direita)
        case 'valdemar:tv': case 'vizinho:tv': pr('controle', 'D'); A.poseFn = poseControle; break;
        case 'vizinho:cafe': pr('xicara', 'D'); A.poseFn = poseCafeEmPe; break;   // (7.6.23) o Seu Alcimar
        case 'vizinho:cozinha': pr('colher', 'D'); A.poseFn = poseMexe; break;
        case 'vizinho:mesa': case 'vizinho:janta': { const [ax, az] = fr(0.36); naMesa('prato', ax, az, 0.745); A.poseFn = poseComeSent; pr('colher', 'D'); break; }
        case 'vizinho:jornal': { const o = propDe(C, 'jornal'); noCorpo(A, o, 0.38, 0.98, 0, 0.12); A.pC = o; A.poseFn = poseLivroSent; break; }
        case 'vizinho:cochilo': A.poseFn = poseCochilo; break;
        case 'vizinho:estante': pr('flanela', 'D'); A.poseFn = poseArranja; break;
        case 'vizinho:janela': pr('cigarro', 'D'); A.poseFn = poseJanela; break;
        case 'valdemar:cochilo': A.poseFn = poseCochilo; break;
        case 'carla:janela': A.poseFn = poseJanela; break;
        case 'carla:cafe': case 'joao:cozinha': pr('xicara', 'D'); A.poseFn = poseCafeEmPe; break;
        case 'carla:massa': case 'julia:ajuda': A.poseFn = poseMassa; break;
        case 'carla:foto': A.poseFn = poseFoto; break;
        case 'carla:sofa': { const cm = mod('carlaMod'); if (cm && cm.nivel() === 'triste') { const o = propDe(C, 'almofada'); noCorpo(A, o, 0.45, 1.06, 0, 0); A.pC = o; A.poseFn = poseAbraca; } else { pr('celular', 'D'); A.poseFn = poseCelularSent; } break; }
        case 'carla:caderno': { const o = propDe(C, 'caderno'); noCorpo(A, o, 0.56, 1.0, 0, 0.35); A.pC = o; if (K.caderno) K.caderno.visible = false; A.poseFn = poseCaderno; break; }
        case 'joao:cabine': pr('microfone', 'D'); A.poseFn = poseMicrofone; break;
        case 'joao:espelho': pr('escova', 'D'); A.poseFn = poseEscova; break;
        case 'joao:sofa': pr('radinho', 'E'); A.poseFn = poseRadinho; break;
        case 'rosa:estuda': pr('marcatexto', 'D'); A.poseFn = poseEstuda; break;
        case 'rosa:ossos': pr('caneta', 'D'); A.poseFn = poseAponta; break;
        case 'rosa:arruma': { const o = propDe(C, 'batom'); noCorpo(A, o, 0.37, 1.47, 0.07, Math.PI / 2 + 0.15); A.pC = o; A.poseFn = poseArruma; break; }   // o batom preso no corpo, com a ponta virada para a boca (a mão direita logo atrás)
        case 'rosa:mae': pr('celular', 'E'); A.poseFn = poseTelefone; break;
        case 'rosa:remedios': { const [ax, az] = fr(0.38); naMesa('organizador', ax, az, 0.745); A.poseFn = poseRemedio; break; }
        case 'rosa:novela': pr('lenco', 'D'); A.poseFn = poseNovela; break;
        case 'rosa:pes': { const [ax, az] = fr(0.5); naMesa('bacia', ax, az, 0); A.poseFn = posePes; break; }
        case 'avo:croche': { const o = propDe(C, 'croche'); noCorpo(A, o, 0.56, 1.02, 0, 0.1); A.pC = o; pr('agulha', 'D'); A.poseFn = poseCroche; break; }
        case 'avo:radio': A.poseFn = poseRadio; break;
        case 'avo:bolo': { const o = propDe(C, 'tigela'); noCorpo(A, o, 0.56, 0.98, 0, 0); A.pC = o; pr('colher', 'D'); A.poseFn = poseBolo; break; }
        case 'avo:plantas': { const o = propDe(C, 'regador'); noCorpo(A, o, 0.47, 1.15, 0.27, 0); A.pC = o; A.poseFn = poseRega; break; }   // preso no corpo, na altura da mão (o bico sempre para a frente)
        case 'avo:mesaAvo': case 'julia:mesaJulia': if (hora() < 10 || hora() > 18) { pr('xicara', 'D'); A.poseFn = poseCafeSent; } else { const [ax, az] = fr(0.36); naMesa('prato', ax, az, 0.745); pr('colher', 'D'); A.poseFn = poseComeSent; } break;
        case 'julia:livro': { const o = propDe(C, 'livro', '#7a4fb0'); noCorpo(A, o, 0.56, 1.0, 0, 0.35); A.pC = o; A.poseFn = poseLivroSent; break; }
        default: if (m.D.canto) m.D.canto(at, { A, C, P, m, pr, naMesa, fr, noCorpo, naPonta, propDe: (k, arg) => propDe(C, k, arg), ds, hora }); break;   // (8.4.22) as casas do irmaos.js trazem os próprios cantos
      }
      void direto;
    }
    PROPS.flanela = () => { const g = G(); g.box(0.05, 0.12, 0.14, '#f2c230', 0, 0, 0); g.box(0.04, 0.06, 0.1, '#e8b020', 0.01, -0.08, 0.02); return grupoDe(g, -0.05); };   // (7.6.23) a flanela dos troféus
    PROPS.prato = () => { const g = G(); g.box(0.26, 0.02, 0.26, '#f4f4ec', 0, 0, 0); g.box(0.16, 0.04, 0.12, '#c8883a', 0, 0.02, 0); g.box(0.1, 0.03, 0.08, '#f4f0e0', 0.05, 0.02, 0.06); g.box(0.06, 0.025, 0.06, '#3a7a2a', -0.06, 0.02, -0.04); return grupoDe(g); };
    PROPS.papel = () => { const g = G(); g.box(0.16, 0.006, 0.22, '#f8f8f0', 0, 0, 0); for (let i = 0; i < 5; i++) g.box(0.1, 0.004, 0.01, '#3a3a6a', -0.01, 0.006, -0.07 + i * 0.03); return grupoDe(g); };
    PROPS.organizador = () => { const g = G(); g.box(0.36, 0.04, 0.12, '#7ac8e8', 0, 0, 0); for (let i = 0; i < 7; i++) g.box(0.04, 0.012, 0.03, ['#f4f4ec', '#f2c230', '#e86a9a'][i % 3], -0.15 + i * 0.05, 0.04, 0); g.box(0.08, 0.08, 0.05, '#f4f4ec', 0.12, 0, 0.12); g.box(0.08, 0.02, 0.052, '#2a64b8', 0.12, 0.05, 0.12); return grupoDe(g); };
    PROPS.bacia = () => { const g = G(); g.box(0.56, 0.02, 0.56, '#2a8ac8', 0, 0, 0); for (const s2 of [-1, 1]) { g.box(0.04, 0.28, 0.56, '#2a8ac8', s2 * 0.26, 0, 0); g.box(0.56, 0.28, 0.04, '#2a8ac8', 0, 0, s2 * 0.26); } g.box(0.5, 0.012, 0.5, '#8ac8e8', 0, 0.245, 0); for (const s2 of [-1, 1]) g.box(0.58, 0.03, 0.06, '#1f6ea8', 0, 0.27, s2 * 0.26); return grupoDe(g); };   // funda: a água cobre os pés até o tornozelo
    // sai do canto (levanta / desce da cama / larga os objetos) e fica em pé no ponto de apoio
    function sairDoCanto(m) {
      const A = m.A, P = m.C.def.SP[m.at]; largarProps(m);
      if (m.cobAtual) { m.cobAtual.visible = false; m.cobAtual = null; }
      A.poseFn = null; A.sentado = false; A.comendo = 0; A.balanco = 0; A.blob.visible = true; A.y = 0;
      if (P && P.ap) { A.x = P.ap.x; A.z = P.ap.z; }
      if (m.C.K.bal) m.C.K.bal.rotation.z = 0;
    }
    function irPara(m, alvo) {                                             // alvo: nome do canto | 'sai'
      const C = m.C, A = m.A, P = alvo === 'sai' ? null : C.def.SP[alvo];
      const fim = P ? (P.cama ? P.ap : P.ap || { x: P.x, z: P.z }) : { x: C.R.saida.x, z: C.R.saida.z + 0.25 };
      const J = S().jog, ev = [{ x: J.x, z: J.z, r: 0.62 }]; for (const o of C.mor) if (o !== m && o.A) ev.push({ x: o.A.x, z: o.A.z, r: 0.5 }); for (const o of S().npcs) if (o !== A && !o.casaRes && !o.oculto && o.m && Math.hypot(o.x - fim.x, o.z - fim.z) > 0.6) ev.push({ x: o.x, z: o.z, r: 0.5 });   /* (8.4.22) os clientes da loja também */   // desvia do jogador e de quem mais mora na casa
      m.rota = caminho(C.G, { x: A.x, z: A.z }, fim, ev) || caminho(C.G, { x: A.x, z: A.z }, fim, null) || [{ x: fim.x, z: fim.z }];
      m.alvo = alvo; m.est = 'indo'; m.espera = 0;
    }
    function passo(m, dt) {
      const A = m.A, q = m.rota[0]; if (!q) return true;
      const dx = q.x - A.x, dz = q.z - A.z, d = Math.hypot(dx, dz); if (d < 0.04) { m.rota.shift(); return !m.rota.length; }
      const v = Math.min(d, A.vel * dt), J = S().jog, nx = A.x + dx / d * v, nz = A.z + dz / d * v;
      let bate = false, dj = Math.hypot(J.x - nx, J.z - nz); if (dj < 0.62 && dj < Math.hypot(J.x - A.x, J.z - A.z)) bate = true;
      for (const o of m.C.mor) { if (o === m || !o.A || bate) continue; const dn = Math.hypot(o.A.x - nx, o.A.z - nz); if (dn < 0.6 && dn < Math.hypot(o.A.x - A.x, o.A.z - A.z) && (o.est !== 'indo' || m.D.id > o.D.id)) bate = true; }   // (entre dois andando, um só cede)
      if (!bate) for (const o of S().npcs) { if (o === A || o.casaRes || o.oculto || !o.m) continue; const dn = Math.hypot(o.x - nx, o.z - nz); if (dn < 0.56 && dn < Math.hypot(o.x - A.x, o.z - A.z)) { bate = true; break; } }   // (8.4.22) física: nem quem não mora ali
      if (bate) {                                                       // alguém no caminho: para, espera e procura outro caminho (nunca atravessa)
        A.andando = false; A.yawAlvo = yawPara(dx, dz); m.espera += dt;
        if (m.espera > 1.0) { m.espera = 0; const alvo = m.alvo; irPara(m, alvo); }
        return false;
      }
      m.espera = 0; A.x = nx; A.z = nz; A.yawAlvo = yawPara(dx, dz); A.andando = true; return false;
    }
    function novoMorador(C, D) { return { C, D, A: null, at: null, est: 'fora', rota: null, alvo: null, espera: 0, t: 0, mesa: [], cobAtual: null }; }
    function tickMorador(m, dt) {
      const C = m.C, h = hora(), quer = M.forca && M.forca[m.D.id] !== undefined ? M.forca[m.D.id] : m.D.agora(h);
      if (!m.A) {
        if (!quer) return;
        criarAtor(m, quer); const A = m.A, s = C.R.saida; A.x = s.x; A.z = s.z + 0.2; A.yaw = A.yawAlvo = NORTE; m.at = null; irPara(m, quer); return;   // chegou em casa com o jogador lá dentro
      }
      const A = m.A; if (A.fala || m.est === 'cena') { A.andando = false; return; }   // (7.6.23) numa cena (a revelação do Seu Alcimar) o fala() do cidade.js zera o A.fala a cada fala
      if (m.est === 'indo') {
        if (passo(m, dt)) {
          A.andando = false;
          if (m.alvo === 'sai') { largarProps(m); try { api.descartarPessoa(A); } catch (e) { /* nada */ } m.A = null; m.est = 'fora'; return; }
          const P = C.def.SP[m.alvo];
          if (P && P.cama) { A.x = P.beira.x; A.z = P.beira.z; A.yaw = A.yawAlvo = P.beira.yaw; A.sentado = true; A.assento = P.beira.h; m.est = 'beira'; m.t = 0.7; m.at = m.alvo; return; }
          if (P && P.h) { m.est = 'vira'; m.t = 0.25; A.yawAlvo = P.yaw; return; }
          aplicarCanto(m, m.alvo);
        }
        return;
      }
      if (m.est === 'vira') { m.t -= dt; if (m.t <= 0) aplicarCanto(m, m.alvo); return; }
      if (m.est === 'beira') { m.t -= dt; if (m.t <= 0) aplicarCanto(m, m.at); return; }
      if (m.est === 'levanta') { m.t -= dt; if (m.t <= 0) irPara(m, m.prox); return; }
      // parado num canto: mudou a hora?
      if (quer !== m.at) {
        const P0 = C.def.SP[m.at], P1 = quer ? C.def.SP[quer] : null;
        if (P0 && P1 && !P0.cama && !P1.cama && Math.hypot((P0.x || 0) - (P1.x || 0), (P0.z || 0) - (P1.z || 0)) < 0.05) { largarProps(m); aplicarCanto(m, quer); return; }   // o mesmo lugar (a mesa do almoço e da lista)
        if (P0 && P0.cama && P1 && P1.cama && P0.cama === P1.cama) { largarProps(m); aplicarCanto(m, quer); return; }                    // na mesma cama: só muda (acordado / dormindo)
        const deitado = P0 && P0.cama, sentado = P0 && P0.h;
        if (deitado) { if (m.cobAtual) { m.cobAtual.visible = false; m.cobAtual = null; } A.poseFn = null; A.blob.visible = true; A.x = P0.beira.x; A.z = P0.beira.z; A.yaw = A.yawAlvo = P0.beira.yaw; A.sentado = true; A.assento = P0.beira.h; m.est = 'levanta'; m.t = 0.8; m.prox = quer || 'sai'; largarProps(m); m.at = null; return; }
        sairDoCanto(m); m.at = null;
        if (sentado) { m.est = 'levanta'; m.t = 0.3; m.prox = quer || 'sai'; return; }
        irPara(m, quer || 'sai'); return;
      }
      // em pé, parado: olha para o jogador quando ele chega perto (menos quem está de costas trabalhando)
      const P = C.def.SP[m.at];
      if (P && !P.h && !P.cama) A.yawAlvo = P.yaw;                      // em pé no canto: de frente para o que está fazendo (vira para o jogador só na conversa)
    }
    // os detalhes que mexem: a TV (pisca quando alguém está vendo), o balanço da cadeira, a respiração do cobertor, o "Zzz"
    const COR_TV = [0x3a6a9a, 0x5a8a4a, 0x8a6a4a, 0x2a4a6a, 0x6a8ab0, 0x4a7a5a];
    const COR_TV_SINUCA = [0x1f6a3a, 0x2a7a46, 0x1a5a32, 0x2f8a4a];
    function tickDetalhes(C, dt) {
      C.t = (C.t || 0) + dt; const K = C.K, t = C.t;
      let tv = false, sinuca = false, zz = null, bal = false;
      for (const m of C.mor) { if (!m.A || m.est !== 'no') continue; const at = m.at, P = C.def.SP[at];
        if ((P && P.tv) || at === 'tv' || at === 'cochilo' || at === 'novela' || ((m.D.id === 'joao' || m.D.id === 'carla') && at === 'sofa')) { tv = true; if (m.D.id === 'valdemar') sinuca = true; }
        if (P && (P.dorme === true || P.dorme === 'cochilo')) zz = { m, P };
        if (P && P.balanco) bal = true; }
      if (K.tela) { if (tv) { if ((C.tTv = (C.tTv || 0) - dt) <= 0) { C.tTv = 0.35 + Math.random() * 0.5; const L = sinuca ? COR_TV_SINUCA : COR_TV; K.tela.material.color.setHex(L[Math.floor(Math.random() * L.length)]); } } else K.tela.material.color.setHex(0x14161a); }
      if (K.bal) { const a = bal ? Math.sin(t * 1.5) * 0.07 : 0; K.bal.rotation.z = a; for (const m of C.mor) if (m.A && m.est === 'no' && C.def.SP[m.at] && C.def.SP[m.at].balanco) m.A.balanco = a; }
      for (const m of C.mor) if (m.cobAtual) m.cobAtual.scale.y = 1 + Math.sin(t * 1.7 + (m.D.id === 'julia' ? 1.3 : 0)) * 0.045;
      const Z = C.zzz; if (Z) {
        if (zz) { const A = zz.m.A, P = zz.P; let x, y, z; if (P.cama) { const cm = K.camas[P.cama]; x = P.bx; y = cm.topo + 0.55; z = cm.zc + 0.25; } else { x = A.x - Math.cos(A.yaw) * 0.1; y = 1.55; z = A.z + Math.sin(A.yaw) * 0.1; }
          const k = (t % 2.2) / 2.2; Z.visible = true; Z.position.set(x + k * 0.18, y + k * 0.45, z); Z.material.opacity = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85; const s = 0.22 + k * 0.18; Z.scale.set(s, s, s); }
        else Z.visible = false;
      }
    }
    function criarZzz(B) {
      const tex = B.guardar(B.A.texCanvas(32, 32, (g) => { g.font = FONTE(14); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1c2a4a'; g.fillText('Z', 11, 19); g.fillText('z', 23, 11); g.fillStyle = '#f4f4ec'; g.fillText('Z', 10, 18); g.fillText('z', 22, 10); }));
      const sp = new THREE.Sprite(B.guardar(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))); sp.visible = false; B.grupo.add(sp); return sp;
    }

    // ================================================================ O QUE O cidade.js CHAMA
    function tem(nome) { return !!DEF[nome]; }
    function construir(nome, apiInt) {
      const D = DEF[nome]; if (!D) return null;
      const B = D.montar(apiInt); B.R.casaNPC = { B, K: B.K }; B.K.zzz = criarZzz(B);
      return B.R;
    }
    function entrou(nome, R) {
      const D = DEF[nome]; if (!D || !R || !R.casaNPC) return;
      const B = R.casaNPC.B, C = M.casa = { nome, def: D, R, K: B.K, B, G: montarGrade(R, B), mor: [], pool: {}, zzz: B.K.zzz, t: 0 };
      for (const Dm of D.mor) {
        const m = novoMorador(C, Dm); C.mor.push(m);
        const at = M.forca && M.forca[Dm.id] !== undefined ? M.forca[Dm.id] : Dm.agora(hora()); if (!at) continue;
        criarAtor(m, at, true); aplicarCanto(m, at, true);
      }
    }
    function saiu(nome) {
      const C = M.casa; if (!C || (nome && nome !== C.nome)) return; M.casa = null;
      const s = S();
      for (const m of C.mor) { if (m.cobAtual) { m.cobAtual.visible = false; m.cobAtual = null; } if (!m.A) continue; largarProps(m); if (s && s.falantesExtra && s.falantesExtra[m.D.fala] && s.falantesExtra[m.D.fala].A === m.A) delete s.falantesExtra[m.D.fala]; try { api.descartarPessoa(m.A); } catch (e) { /* nada */ } m.A = null; }
      for (const k in C.pool) { try { const o = C.pool[k]; if (o.parent) o.parent.remove(o); o.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } catch (e) { /* nada */ } } C.pool = {};   // (8.4.22) os objetos de mão da visita saem da memória na hora (antes ficava um a cada entrada, até sair da cidade)
    }
    function limpar() { saiu(); }
    function tick(dt) {
      const s = S(), C = M.casa; if (!C || !s || !s.dentro || s.dentro.nome !== C.nome) return;
      try { for (const m of C.mor) tickMorador(m, dt); tickDetalhes(C, dt); } catch (e) { if (!M.erro) { M.erro = true; console.warn('[Casas]', e); } }
    }
    function dormindo(m) { const P = m.C.def.SP[m.at]; return P && m.est === 'no' ? P.dorme || null : null; }
    function alvosDentro(v) {
      const s = S(), C = M.casa; if (!C || !s.dentro || s.dentro.nome !== C.nome) return;
      for (const m of C.mor) {
        const A = m.A; if (!A || A.fala || (m.est !== 'no' && m.est !== 'beira')) continue;
        const P = C.def.SP[m.at], deitado = P && P.cama, x = deitado ? P.ap.x : A.x, z = deitado ? P.ap.z - 0.2 : A.z;
        v.push({ x, z, r: 1.7, txt: T(TX.falar[m.D.id]), fn: () => conversarMorador(m), y: deitado ? 1.4 : A.sentado ? 2.0 : 2.6, pri: true });
      }
    }
    async function conversarMorador(m) {
      const A = m.A; if (!A || A.fala) return;
      const dor = dormindo(m); if (dor) { recado(comNome(dor === 'cochilo' ? TX.cochilando : TX.dormindo, m.D.id)); return; }
      if (m.D.id === 'avo') return conversarAvo(m);
      const s = S(), J = s.jog, d = dd(), at = m.at, P = m.C.def.SP[at] || {};
      const poseAntes = A.poseFn, objs = [A.pD, A.pE, A.pC].filter(Boolean);
      A.fala = true; if (!P.cama) { A.poseFn = null; for (const o of objs) o.visible = false; }
      try {
        const vis = d.casasOi || (d.casasOi = {}), k = dia() + ':' + m.D.id + ':' + at; for (const q of Object.keys(vis)) if (!q.startsWith(dia() + ':')) delete vis[q];
        const L = (OI_ID[m.D.id] || {})[at];
        vestir(m);
        if (!P.h && !P.cama) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z);
        J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
        if (!vis[k] && L) { vis[k] = 1; await fala(m.D.fala, tt(L[Math.min(L.length - 1, m.D.oi(at) || 0)])); }
        A.fala = false;
        if (m.D.conversar) { const r = m.D.conversar(A); if (r && r.then) await r; }
      } finally {
        if (m.A === A) { A.fala = false; A.conversa = false; if (m.est === 'no' && m.at === at) { A.poseFn = poseAntes; for (const o of objs) o.visible = true; if (P.yaw != null && !P.h && !P.cama) A.yawAlvo = P.yaw; } }
        try { Dialogo.esconder(); } catch (e) { /* nada */ }
      }
    }
    // A DONA NAZARÉ: uma fala por dia, sem corações, de acordo com o que ela sabe do jogador
    async function conversarAvo(m) {
      const d = dd(), hoje = dia(), reg = d.casaAvo || (d.casaAvo = { dia: 0, vistas: [] });
      if (reg.dia === hoje) { recado(T(TX.avoJa)); return; }
      const j = d.julia || {}, C = m.C, ju = C.mor.find((q) => q.D.id === 'julia'), juCasa = !!(ju && ju.A), juDorme = !!(ju && ju.A && dormindo(ju));
      const naoGosta = (j.bolos | 0) > 0 || !!j.fechou || api.Amizade.estado('julia') === 'neg', gosta = !!j.cena100 && !naoGosta;
      const tipos = j.namorando ? (naoGosta ? ['ng', 'n'] : ['n']) : naoGosta ? ['r'] : gosta ? ['g', 'a'] : ['a'];
      if (!juCasa) tipos.push('s'); if (j.cena100) tipos.push('p'); tipos.push('x');
      let L = NAZARE.map((q, i) => ({ q, i })).filter((o) => tipos.includes(o.q[0]));
      if (juDorme) L = NAZARE.map((q, i) => ({ q, i })).filter((o) => o.q[0] === 'd').concat(L);
      let novas = L.filter((o) => !reg.vistas.includes(o.i)); if (!novas.length) { reg.vistas = reg.vistas.filter((i) => !L.some((o) => o.i === i)); novas = L; }
      const pick = juDorme && novas[0] && novas[0].q[0] === 'd' ? novas[0] : novas[hoje % novas.length];
      reg.dia = hoje; reg.vistas.push(pick.i);
      const A = m.A, J = S().jog, poseAntes = A.poseFn, objs = [A.pD, A.pE, A.pC].filter(Boolean), P = C.def.SP[m.at] || {};
      A.fala = true; A.poseFn = null; for (const o of objs) o.visible = false; vestir(m);
      if (!P.h) A.yawAlvo = yawPara(J.x - A.x, J.z - A.z); J.yawAlvo = yawPara(A.x - J.x, A.z - J.z);
      try { await fala('avo', tt(pick.q[1])); }
      finally { if (m.A === A) { A.fala = false; if (m.est === 'no') { A.poseFn = poseAntes; for (const o of objs) o.visible = true; if (!P.h && P.yaw != null) A.yawAlvo = P.yaw; } } try { Dialogo.esconder(); } catch (e) { /* nada */ } api.gravar(d.ponto || 'chegada'); }
    }
    // ---- a porta (de fora): o aviso de cada situação, ou entra
    async function entrar(nome) {
      const D = DEF[nome], C = D.casa(); if (!C) return;
      if (D.porta) return D.porta();                                       // (7.6.23) o interfone do Seu Alcimar
      const dono = D.mor[0];
      if (!D.pode()) { recado(tt(D.longe || TX.longe[dono.id])); return; }
      if (D.mor.length > 1 && D.todos) { if (!D.mor.some((q) => q.agora(hora()))) { recado(T(D.vazia)); return; } await api.entrarEm({ nome, x: C.sx, z: C.sz, sai: Math.atan2(-(C.sz - C.z), 0) }); return; }   // (8.4.22) a casa dos irmãos: basta um dos dois estar
      const h = hora(); if (!(M.forca && M.forca[dono.id] ? M.forca[dono.id] : dono.agora(h))) { const o = dono.onde(h); recado(comNome(o && TX.onde[o] ? TX.onde[o] : TX.fora, dono.id)); return; }
      await api.entrarEm({ nome, x: C.sx, z: C.sz, sai: Math.atan2(-(C.sz - C.z), 0) });
    }
    // (7.6.23) o INTERFONE do apartamento 21: fora ou dormindo, ninguém atende; sem o convite, ele resmunga e desliga; com o convite, "Sobe"
    async function portaVizinho() {
      const vm = mod('vizMod'), D = DEF.casaVizinho, C = D.casa(); if (!vm || !C) return;
      const h = hora(), at = vm.agoraCasa(h), VT = vm.TX;
      if (!at) { recado(T(VT.ninguem) + ' ' + comNome(vm.ondeTxt(h), 'vizinho')); return; }
      if (at === 'cama' || at === 'cochilo') { recado(comNome(TX.vzDorme, 'vizinho')); return; }
      if (!D.pode()) { recado(tt(VT.quemE)); return; }
      recado(T(VT.sobe));
      await api.entrarEm({ nome: 'casaVizinho', x: C.sx, z: C.sz, sai: -Math.PI / 2 });
    }
    // (7.6.23) uma cena com um morador (a revelação do Seu Alcimar): on = segura ele parado e sem objetos; off = volta para a rotina
    function cenaMorador(id, on) {
      const C = M.casa; if (!C) return null; const m = C.mor.find((q) => q.D.id === id); if (!m) return null;
      if (on) { if (!m.A) return m; largarProps(m); if (m.cobAtual) { m.cobAtual.visible = false; m.cobAtual = null; } const A = m.A; A.fala = true; A.poseFn = null; A.sentado = false; A.y = 0; A.blob.visible = true; m.est = 'cena'; m.at = null; m.rota = null; return m; }
      if (m.A) { m.A.fala = false; m.est = 'no'; m.at = null; irPara(m, m.D.agora(hora()) || 'sai'); }
      return m;
    }
    function alvos(v) {
      const s = S(); if (!s || s.dentro || s.modo !== 'livre') return;
      const J = s.jog;
      for (const nome in DEF) {
        const D = DEF[nome], C = D.casa(); if (!C || Math.abs(C.sx - J.x) > 4 || Math.abs(C.sz - J.z) > 4 || !D.visto()) continue;
        v.push({ x: C.sx, z: C.sz, r: 1.2, txt: T(TX.entrar[nome]), fn: () => entrar(nome), y: 2.8, casa: nome });   // (8.1.2) casa: o mapa do modo carreira já tem o pino dela
      }
    }
    // (testes) as rotas entre todos os cantos de uma casa passam longe dos móveis?
    function _checar() {
      const C = M.casa; if (!C) return null; const out = [], SP = C.def.SP, nomes = Object.keys(SP);
      const pt = (P) => (P.cama ? P.ap : P.ap || { x: P.x, z: P.z });
      for (const a of nomes.concat(['sai'])) for (const b of nomes) { if (a === b) continue; const de = a === 'sai' ? { x: C.R.saida.x, z: C.R.saida.z + 0.25 } : pt(SP[a]), r = caminho(C.G, de, pt(SP[b]), null); if (!r) out.push(a + '>' + b + ': sem caminho'); }
      for (const n of nomes) { const p = pt(SP[n]), c = celula(C.G, p.x, p.z); if (!livreG(C.G, c, null)) { const cx = C.G.X0 + (c % C.G.W + 0.5) * C.G.c, cz = C.G.Z0 + (Math.floor(c / C.G.W) + 0.5) * C.G.c, q = C.R.col.find((q) => cx > q.x0 - RAIO && cx < q.x1 + RAIO && cz > q.z0 - RAIO && cz < q.z1 + RAIO); out.push(n + ': o ponto de apoio está dentro de um móvel ' + JSON.stringify([+cx.toFixed(2), +cz.toFixed(2)]) + (q ? JSON.stringify([q.x0, q.x1, q.z0, q.z1].map((v) => +v.toFixed(2))) : ' (borda)')); } }
      return out;
    }
    // (8.0.0) o KIT de obra (sala, móveis, atlas) emprestado para o metropole.js (a cidade grande) montar os lugares dele do mesmo jeito
    const kit = { obra, divisoria, luz, prisma, cama, cobertor, criado, abajur, luminaria, guardaRoupa, sofa, poltrona, cadeira, mesa, mesaRedonda, cozinha, geladeira, planta, quadro, tapete, televisao, janela, fecharAtlas, texto, pxl, rostoFoto, bola, mistura, escuro, clareia, fileiraLivros, pilha, bxL, bloqL, poseDeitado };
    Object.assign(kit, { yawPara, braco, cab, t_, onda, PROPS, grupoDe, noCorpo, naPonta, poses: { poseAbraca, poseAponta, poseArranja, poseArruma, poseBolo, poseBuque, poseCaderno, poseCafeEmPe, poseCafeSent, poseCelularSent, poseCoa, poseCochilo, poseComeSent, poseControle, poseCroche, poseDeitado, poseEscova, poseEscreveMesa, poseEstuda, poseFoto, poseJanela, poseLivroSent, poseMassa, poseMexe, poseMicrofone, poseNovela, posePes, poseRadinho, poseRadio, poseRega, poseRemedio, poseTelefone } });
    // (8.4.22) uma casa trazida por outro arquivo (irmaos.js): def = o mesmo formato do DEF; tx = { art, falar, entrar, longe }; oi = { canto: [falas] }
    function registrar(nome, def, tx) { DEF[nome] = def; if (tx.entrar) TX.entrar[nome] = tx.entrar; for (const id in tx.quem || {}) { const q = tx.quem[id]; TX.art[id] = q.art; TX.falar[id] = q.falar; if (q.longe) TX.longe[id] = q.longe; OI_ID[id] = q.oi || {}; } Object.assign(TX.onde, tx.onde || {}); }
    return { registrar, kit, tick, alvos, alvosDentro, tem, construir, entrou, saiu, limpar, entrar, DEF, cenaMorador, K: () => (M.casa ? M.casa.K : null), _M: M, _checar, _ds: () => ds() };
  }

  window.FutebolJS.registrarFase({ id: 'casas', nome: 'Casas', nucleoMinimo: '7.6.21', iniciar: async () => {}, criar });
})();
