/* =====================================================================
   FUTEBOL JS · ctVida.js · (8.0.6) A VIDA DENTRO DO CT DA CIDADE GRANDE
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'ctVida' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js: o construirCT monta a planta e chama M.ctV.planta(B, pl) com os pontos da sala (coordenadas da
     PLANTA, antes do espelho: x do mundo = s * x); o entrou/tick/saiu do metropole repassam para cá quando o lugar é o mtCT.
   - (8.0.32, pedido do Herick) A academia: a bicicleta com as medidas da da Pulso (o selim a 0,92 m, o guidão a 1,02 m, o pedal na
     frente) e o supino com a chegada e a saída pelo leste, no meio do banco (na ponta sul ele ficava preso na parede).
   - O que tem aqui:
       · OS COLEGAS (nomes do elenco de verdade): entram pela porta, fazem a agenda do dia e vão embora. Treino (esteira, bicicleta,
         halteres, alongamento no colchonete, escada de agilidade, zigue-zague nas estacas, falta por cima da barreira, passe no
         rebatedor), banho (a cortina fecha e sai vapor), refeição (pega o prato no bufê, senta, come com o garfo, o prato esvazia em
         4 estados e devolve a bandeja), descanso no banco do vestiário, TV no sofá, pebolim e resenha em dupla.
       · Caminhos por grade (0,2 m) com A* em cima das colisões da sala; quem anda e encontra alguém na frente espera um pouco e
         contorna (replaneja tratando quem está parado como obstáculo). Cada aparelho, cadeira e ponto tem dono (ninguém se encaixa
         no mesmo lugar).
       · AS FALAS: o resumo do serieb (SB().resenha(): o último jogo, os antigos, o próximo, a tabela, os rivais, os títulos e os
         números do jogador no clube) vira falas variadas; a resenha em dupla tem diálogos de duas falas.
       · A ESTANTE DE TROFÉUS: painel com os títulos conquistados COM ESTE CLUBE (taças em pixel art por competição), o resumo dos
         números e a campanha atual. Na estante 3D, a prateleira do meio mostra as nossas taças (o metropole monta).
       · O REFEITÓRIO: cardápio moderno (cartões com o prato em pixel art do restaurante da cidadezinha, restaurante.js
         canvasPrato) e a cena de comer: o jogador pega o prato no bufê, senta numa mesa livre, come com o garfo (4 estados do prato)
         e levanta.
   - Desempenho: no máximo [3, 4, 5, 6][porte] colegas ao mesmo tempo (menos de manhã cedo e à noite; ninguém de madrugada);
     quem está parado sem animação (sofá, banco, esperando) vira tipo 'senta' e a cidade congela em 1 malha. Nada de alocação por
     quadro no caminho comum; o A* só roda ao trocar de destino ou quando trava.
   - C (o que vem do metropole.js): { api, M, T, t, fx, dd, card, avisoCard, comerNome, SB, info, Fases, acao, K, FALAS }.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const TX = {
    ocupado: X('Ocupado', 'In use', 'Ocupado', 'Occupato', 'Occupé'), banhoL: X('Tomar banho', 'Take a shower', 'Ducharse', 'Fare la doccia', 'Prendre une douche'),   // (8.0.27)
    acadGeral: X('Academia do CT', 'Club gym', 'Gimnasio del club', 'Palestra del club', 'Salle du club'),
    falar: X('Falar com {0}', 'Talk to {0}', 'Hablar con {0}', 'Parla con {0}', 'Parler à {0}'),
    resenha: X('Entrar na resenha', 'Join the chat', 'Unirse a la charla', 'Unisciti alla chiacchierata', 'Rejoindre la discussion'),
    salaTit: X('Sala de troféus', 'Trophy room', 'Sala de trofeos', 'Sala dei trofei', 'Salle des trophées'),
    nossos: X('Conquistas com o clube', 'Titles with the club', 'Títulos con el club', 'Titoli con il club', 'Titres avec le club'),
    temporada: X('Temporada {0}', 'Season {0}', 'Temporada {0}', 'Stagione {0}', 'Saison {0}'),
    agora: X('Nesta temporada', 'This season', 'Esta temporada', 'Questa stagione', 'Cette saison'),
    vazio: X('Nenhum título ainda com o {0}. A prateleira do meio está esperando a primeira taça.', 'No titles yet with {0}. The middle shelf is waiting for the first trophy.', 'Todavía ningún título con {0}. El estante del medio espera la primera copa.', 'Ancora nessun titolo con il {0}. Il ripiano centrale aspetta il primo trofeo.', 'Aucun titre encore avec {0}. L’étagère du milieu attend le premier trophée.'),
    nTit: X('Títulos', 'Titles', 'Títulos', 'Titoli', 'Titres'), nJog: X('Jogos', 'Matches', 'Partidos', 'Partite', 'Matchs'), nGol: X('Gols', 'Goals', 'Goles', 'Gol', 'Buts'), nAss: X('Assist.', 'Assists', 'Asist.', 'Assist', 'Passes D.'),
    campanha: X('{1}: {0}º lugar · {2} pts em {3} jogos', '{1}: position {0} · {2} pts in {3} matches', '{1}: puesto {0} · {2} pts en {3} partidos', '{1}: {0}º posto · {2} punti in {3} partite', '{1} : {0}e place · {2} pts en {3} matchs'),
    historia: X('Taças da história do clube na prateleira de baixo: {0}', 'Club history trophies on the bottom shelf: {0}', 'Copas de la historia del club en el estante de abajo: {0}', 'Trofei della storia del club sul ripiano in basso: {0}', 'Trophées historiques du club sur l’étagère du bas : {0}'),
    fechar: X('Fechar', 'Close', 'Cerrar', 'Chiudi', 'Fermer'),
    cardTit: X('Refeitório do CT', 'Training center canteen', 'Comedor del CT', 'Mensa del centro sportivo', 'Cantine du centre'),
    cardSub: X('Por conta do clube. Escolha o prato:', 'On the club. Choose your dish:', 'Lo paga el club. Elige el plato:', 'Offre il club. Scegli il piatto:', 'Offert par le club. Choisis ton plat :'),
    comerB: X('Comer', 'Eat', 'Comer', 'Mangia', 'Manger'), agoraNao: X('Agora não', 'Not now', 'Ahora no', 'Non ora', 'Pas maintenant'),
    tSaud: X('Saudável', 'Healthy', 'Saludable', 'Sano', 'Sain'), tLeve: X('Leve', 'Light', 'Ligero', 'Leggero', 'Léger'), tEnche: X('Mata a fome', 'Fills you up', 'Quita el hambre', 'Ti sazia', 'Cale bien'),
    tProt: X('Proteína', 'Protein', 'Proteína', 'Proteine', 'Protéines'), tDoce: X('Sobremesa', 'Dessert', 'Postre', 'Dolce', 'Dessert'),
    semMesa: X('As mesas estão cheias. Vou comer aqui no balcão mesmo.', 'The tables are full. I’ll eat right here at the counter.', 'Las mesas están llenas. Como aquí en el mostrador.', 'I tavoli sono pieni. Mangio qui al bancone.', 'Les tables sont pleines. Je mange ici, au comptoir.'),
    bomApetite: X('Bom apetite! Prato saindo.', 'Enjoy your meal! Dish coming up.', '¡Buen provecho! Sale el plato.', 'Buon appetito! Piatto in arrivo.', 'Bon appétit ! L’assiette arrive.'),
  };

  // ---- as falas soltas (com {0}, {1}...). Cada lista é um assunto; a escolha usa o que existe no resumo
  const F = {
    venceu: [X('Que vitória contra o {0}! {1} a {2}, a torcida saiu cantando.', 'What a win against {0}! {1}-{2}, the fans left singing.', '¡Qué victoria contra {0}! {1} a {2}, la hinchada salió cantando.', 'Che vittoria contro il {0}! {1} a {2}, i tifosi sono usciti cantando.', 'Quelle victoire contre {0} ! {1} à {2}, les supporters sont repartis en chantant.'),
      X('Ganhar do {0} por {1} a {2} deu outro ânimo pro grupo.', 'Beating {0} {1}-{2} gave the squad a real lift.', 'Ganarle a {0} {1} a {2} le dio otro ánimo al grupo.', 'Battere il {0} {1} a {2} ha dato un’altra carica al gruppo.', 'Battre {0} {1} à {2}, ça a remonté tout le groupe.')],
    empatou: [X('Empate com o {0}... {1} a {2}. Dava pra ter ganhado.', 'A draw with {0}... {1}-{2}. We could have won it.', 'Empate con {0}... {1} a {2}. Se podía ganar.', 'Pareggio con il {0}... {1} a {2}. Si poteva vincere.', 'Match nul contre {0}... {1} à {2}. On pouvait gagner.'),
      X('O {1} a {2} com o {0} ficou com gosto de pouco.', 'The {1}-{2} with {0} felt like too little.', 'El {1} a {2} con {0} supo a poco.', 'L’{1} a {2} con il {0} ha lasciato l’amaro in bocca.', 'Le {1} à {2} contre {0} a un goût de trop peu.')],
    perdeu: [X('Aquela derrota pro {0} ainda tá engasgada. {1} a {2}, não pode repetir.', 'That loss to {0} still stings. {1}-{2}, it can’t happen again.', 'Esa derrota con {0} todavía duele. {1} a {2}, no se puede repetir.', 'Quella sconfitta con il {0} brucia ancora. {1} a {2}, non deve ripetersi.', 'Cette défaite contre {0} reste en travers. {1} à {2}, ça ne doit pas se répéter.'),
      X('Revi o {1} a {2} pro {0} ontem. Erramos muito passe no meio.', 'I rewatched the {1}-{2} against {0} yesterday. We gave away too many passes in midfield.', 'Volví a ver el {1} a {2} contra {0} ayer. Erramos muchos pases en el medio.', 'Ho rivisto ieri l’{1} a {2} con il {0}. Troppi passaggi sbagliati a centrocampo.', 'J’ai revu le {1} à {2} contre {0} hier. Trop de passes ratées au milieu.')],
    classicoV: [X('Ganhar o clássico do {0} não tem preço. A cidade é nossa essa semana.', 'Winning the derby against {0} is priceless. The city is ours this week.', 'Ganar el clásico contra {0} no tiene precio. La ciudad es nuestra esta semana.', 'Vincere il derby con il {0} non ha prezzo. La città è nostra questa settimana.', 'Gagner le derby contre {0}, ça n’a pas de prix. La ville est à nous cette semaine.')],
    classicoD: [X('Perder o clássico pro {0} dói. O professor vai cobrar a semana toda.', 'Losing the derby to {0} hurts. The coach will be on us all week.', 'Perder el clásico con {0} duele. El profe nos va a exigir toda la semana.', 'Perdere il derby con il {0} fa male. Il mister ci martellerà tutta la settimana.', 'Perdre le derby contre {0}, ça fait mal. Le coach va nous le rappeler toute la semaine.')],
    seuGol: [X('E aquele seu gol contra o {0}? O vestiário inteiro ainda tá comentando.', 'And that goal of yours against {0}? The whole dressing room is still talking about it.', '¿Y ese gol tuyo contra {0}? Todo el vestuario sigue hablando de eso.', 'E quel tuo gol contro il {0}? Tutto lo spogliatoio ne parla ancora.', 'Et ton but contre {0} ? Tout le vestiaire en parle encore.')],
    suaAss: [X('Aquele seu passe pro gol contra o {0} foi coisa de camisa 10.', 'That assist of yours against {0} was pure number 10 stuff.', 'Ese pase tuyo para el gol contra {0} fue de número 10.', 'Quell’assist contro il {0} era roba da numero 10.', 'Ta passe décisive contre {0}, c’était du numéro 10.')],
    suaNota: [X('Sua nota contra o {0} foi das melhores do time. Tá voando!', 'Your rating against {0} was one of the team’s best. You’re flying!', 'Tu nota contra {0} fue de las mejores del equipo. ¡Estás volando!', 'Il tuo voto contro il {0} è stato tra i migliori. Stai volando!', 'Ta note contre {0} était parmi les meilleures. Tu voles !')],
    lembra: [X('Lembra do {1} a {2} no {0}? Aquilo foi um passeio.', 'Remember the {1}-{2} against {0}? That was a stroll.', '¿Te acordás del {1} a {2} a {0}? Fue un paseo.', 'Ti ricordi l’{1} a {2} al {0}? Una passeggiata.', 'Tu te souviens du {1} à {2} contre {0} ? Une promenade.')],
    penaltis: [X('Aquela disputa de pênaltis contra o {0}... meu coração quase parou.', 'That penalty shootout against {0}... my heart nearly stopped.', 'Esa tanda de penales contra {0}... casi se me para el corazón.', 'Quei rigori contro il {0}... mi si è quasi fermato il cuore.', 'Cette séance de tirs au but contre {0}... mon cœur a failli lâcher.')],
    proxCasa: [X('Próximo jogo é o {0} em casa. Estádio cheio empurra a gente.', 'Next up is {0} at home. A full stadium pushes us on.', 'El próximo es {0} en casa. El estadio lleno nos empuja.', 'La prossima è il {0} in casa. Lo stadio pieno ci spinge.', 'Prochain match : {0} à domicile. Un stade plein, ça nous porte.')],
    proxFora: [X('Vamos pegar o {0} fora de casa. Jogo pegado, tem que ter paciência.', 'We face {0} away. A tight game, we need patience.', 'Nos toca {0} de visitante. Partido trabado, hay que tener paciencia.', 'Affrontiamo il {0} in trasferta. Partita tosta, serve pazienza.', 'On va chez {0}. Match serré, il faudra de la patience.')],
    proxClassico: [X('Semana de clássico contra o {0}! Ninguém fala de outra coisa.', 'Derby week against {0}! Nobody talks about anything else.', '¡Semana de clásico contra {0}! Nadie habla de otra cosa.', 'Settimana di derby contro il {0}! Nessuno parla d’altro.', 'Semaine de derby contre {0} ! On ne parle que de ça.')],
    proxCopa: [X('{1} contra o {0}. Mata-mata não perdoa erro.', '{1} against {0}. Knockouts don’t forgive mistakes.', '{1} contra {0}. El mano a mano no perdona errores.', '{1} contro il {0}. L’eliminazione diretta non perdona.', '{1} contre {0}. En élimination directe, pas droit à l’erreur.')],
    lider: [X('Líder com {0} pontos! Agora é não tirar o pé.', 'Top of the table with {0} points! Now we keep our foot down.', '¡Líderes con {0} puntos! Ahora no hay que aflojar.', 'Primi con {0} punti! Ora non si molla.', 'Leaders avec {0} points ! Pas question de lever le pied.')],
    g4: [X('{0}º lugar com {1} pontos. Dá pra brigar lá em cima.', '{0} place with {1} points. We can fight at the top.', 'Puesto {0} con {1} puntos. Se puede pelear arriba.', '{0}º posto con {1} punti. Possiamo lottare in alto.', '{0}e place avec {1} points. On peut jouer le haut du tableau.')],
    meio: [X('{0}º lugar. Precisamos engatar uma sequência de vitórias.', '{0} place. We need to string some wins together.', 'Puesto {0}. Necesitamos una racha de victorias.', '{0}º posto. Serve una serie di vittorie.', '{0}e place. Il nous faut une série de victoires.')],
    zona: [X('Estamos em {0}º, na zona. Cada ponto agora vale ouro.', 'We’re {0}, in the drop zone. Every point is gold now.', 'Estamos {0}º, en zona de descenso. Cada punto vale oro.', 'Siamo {0}º, in zona retrocessione. Ogni punto vale oro.', 'On est {0}e, en zone rouge. Chaque point vaut de l’or.')],
    outroLider: [X('O {0} tá lá em cima com {1} pontos. Dá pra encostar.', '{0} are up top with {1} points. We can close the gap.', '{0} está arriba con {1} puntos. Se puede descontar.', 'Il {0} è lassù con {1} punti. Possiamo avvicinarci.', '{0} est en tête avec {1} points. On peut recoller.')],
    inicio: [X('O campeonato mal começou e eu já tô contando os dias pra estreia.', 'The league has barely started and I’m already counting the days.', 'El campeonato apenas empezó y ya cuento los días para el debut.', 'Il campionato è appena iniziato e conto già i giorni.', 'Le championnat commence à peine et je compte déjà les jours.')],
    rival: [X('Jogo contra o {0} é diferente. Vale mais que três pontos.', 'A game against {0} is different. It’s worth more than three points.', 'Un partido contra {0} es distinto. Vale más que tres puntos.', 'Una partita con il {0} è diversa. Vale più di tre punti.', 'Un match contre {0}, c’est autre chose. Ça vaut plus que trois points.')],
    taca: [X('Já viu a estante? A nossa taça da temporada {1}, {0}, tá lá. Ninguém tira da gente.', 'Seen the shelf? Our trophy from season {1}, {0}, is there. Nobody can take it from us.', '¿Viste el estante? Nuestra copa de la temporada {1}, {0}, está ahí. Nadie nos la quita.', 'Hai visto la vetrina? Il nostro trofeo della stagione {1}, {0}, è lì. Nessuno ce lo toglie.', 'Tu as vu l’étagère ? Notre trophée de la saison {1}, {0}, y est. Personne ne nous l’enlèvera.')],
    semTaca: [X('A estante ainda espera uma taça nossa. Esse ano pode ser o ano.', 'The shelf is still waiting for one of our trophies. This could be the year.', 'El estante todavía espera una copa nuestra. Este puede ser el año.', 'La vetrina aspetta ancora un nostro trofeo. Quest’anno può essere quello giusto.', 'L’étagère attend encore un de nos trophées. Ça pourrait être cette année.')],
    gols: [X('Você já tem {0} gols com a gente. O centroavante tá com ciúmes.', 'You already have {0} goals with us. The striker is getting jealous.', 'Ya tienes {0} goles con nosotros. El delantero está celoso.', 'Hai già {0} gol con noi. Il centravanti è geloso.', 'Tu as déjà {0} buts avec nous. L’avant-centre est jaloux.')],
    gol1: [X('Seu primeiro gol pelo clube ninguém esquece. Agora é fazer o segundo.', 'Nobody forgets their first goal for the club. Now go get the second.', 'El primer gol por el club nadie lo olvida. Ahora a hacer el segundo.', 'Il primo gol con il club non si scorda mai. Ora il secondo.', 'Personne n’oublie son premier but pour le club. Maintenant, le deuxième.')],
    estreia: [X('Ainda não estreou? Calma, sua hora chega. Treina que o professor vê.', 'Haven’t made your debut yet? Easy, your time will come. Train and the coach will notice.', '¿Todavía no debutaste? Calma, tu hora llega. Entrena que el profe lo ve.', 'Non hai ancora esordito? Calma, arriverà il tuo momento. Allenati che il mister vede.', 'Pas encore débuté ? Patience, ton heure viendra. Entraîne-toi, le coach regarde.')],
  };
  // ---- a resenha em dupla: [assunto, fala do primeiro, fala do segundo (bom), fala do segundo (ruim)]
  const DUO = {
    ultimo: [X('Você viu o {1} a {2} contra o {0}?', 'Did you see the {1}-{2} against {0}?', '¿Viste el {1} a {2} contra {0}?', 'Hai visto l’{1} a {2} contro il {0}?', 'Tu as vu le {1} à {2} contre {0} ?'),
      X('Vi! Jogamos demais. Tem que manter esse ritmo.', 'I did! We played brilliantly. We have to keep this pace.', '¡Lo vi! Jugamos bárbaro. Hay que mantener el ritmo.', 'Visto! Abbiamo giocato alla grande. Teniamo questo ritmo.', 'Oui ! On a été énormes. Il faut garder ce rythme.'),
      X('Nem me lembra. Semana que vem a gente devolve.', 'Don’t remind me. Next week we pay it back.', 'Ni me lo recuerdes. La semana que viene lo devolvemos.', 'Non ricordarmelo. La prossima settimana ci rifacciamo.', 'Ne m’en parle pas. La semaine prochaine, on se rattrape.')],
    prox: [X('Quem tá pronto pro {0}?', 'Who’s ready for {0}?', '¿Quién está listo para {0}?', 'Chi è pronto per il {0}?', 'Qui est prêt pour {0} ?'),
      X('Eu nasci pronto. Só me passa a bola.', 'Born ready. Just pass me the ball.', 'Nací listo. Pásame la pelota.', 'Sono nato pronto. Passami la palla.', 'Né prêt. Passe-moi juste le ballon.'),
      X('Vai ser pedreira. Tem que entrar ligado desde o primeiro minuto.', 'It’ll be tough. We have to be switched on from minute one.', 'Va a ser difícil. Hay que entrar atentos desde el primer minuto.', 'Sarà dura. Bisogna entrare concentrati dal primo minuto.', 'Ça va être costaud. Il faut être à fond dès la première minute.')],
    tabela: [X('Olhei a tabela hoje: {0}º lugar.', 'I checked the table today: {0} place.', 'Miré la tabla hoy: puesto {0}.', 'Ho guardato la classifica oggi: {0}º posto.', 'J’ai regardé le classement : {0}e place.'),
      X('Se continuar assim, vai ter festa no fim do ano.', 'If it stays like this, there’ll be a party at the end of the year.', 'Si sigue así, habrá fiesta a fin de año.', 'Se continua così, a fine anno si festeggia.', 'Si ça continue comme ça, on fera la fête en fin d’année.'),
      X('Tabela é pra olhar no fim. Agora é treinar.', 'The table is for the end. Now it’s time to train.', 'La tabla se mira al final. Ahora a entrenar.', 'La classifica si guarda alla fine. Ora allenamento.', 'Le classement, on le regarde à la fin. Là, on s’entraîne.')],
    rival: [X('Se a gente ganhar do {0}, eu pago o açaí de todo mundo.', 'If we beat {0}, I’m buying everyone açaí.', 'Si le ganamos a {0}, invito açaí a todos.', 'Se battiamo il {0}, offro l’açaí a tutti.', 'Si on bat {0}, j’offre l’açaí à tout le monde.'),
      X('Anotado! Todo mundo ouviu, hein?', 'Noted! Everyone heard that, right?', '¡Anotado! Todos lo escucharon, ¿eh?', 'Segnato! L’avete sentito tutti, eh?', 'Noté ! Tout le monde a entendu, hein ?'),
      X('Anotado! Todo mundo ouviu, hein?', 'Noted! Everyone heard that, right?', '¡Anotado! Todos lo escucharon, ¿eh?', 'Segnato! L’avete sentito tutti, eh?', 'Noté ! Tout le monde a entendu, hein ?')],
    comida: [X('O frango de hoje no refeitório tava bom demais.', 'The chicken at the canteen today was amazing.', 'El pollo de hoy en el comedor estaba buenísimo.', 'Il pollo di oggi in mensa era buonissimo.', 'Le poulet de la cantine aujourd’hui était top.'),
      X('Melhor que o do meu antigo clube, com certeza.', 'Better than at my old club, for sure.', 'Mejor que en mi club anterior, seguro.', 'Meglio che nel mio vecchio club, sicuro.', 'Meilleur que dans mon ancien club, c’est sûr.'),
      X('Melhor que o do meu antigo clube, com certeza.', 'Better than at my old club, for sure.', 'Mejor que en mi club anterior, seguro.', 'Meglio che nel mio vecchio club, sicuro.', 'Meilleur que dans mon ancien club, c’est sûr.')],
    taca: [X('Um dia a minha foto vai estar do lado de uma taça naquela estante.', 'One day my photo will be next to a trophy on that shelf.', 'Un día mi foto va a estar al lado de una copa en ese estante.', 'Un giorno la mia foto sarà accanto a un trofeo in quella vetrina.', 'Un jour, ma photo sera à côté d’un trophée sur cette étagère.'),
      X('A minha também. Bora treinar então.', 'Mine too. Let’s go train then.', 'La mía también. Vamos a entrenar entonces.', 'Anche la mia. Andiamo ad allenarci allora.', 'La mienne aussi. Allez, on va s’entraîner.'),
      X('A minha também. Bora treinar então.', 'Mine too. Let’s go train then.', 'La mía también. Vamos a entrenar entonces.', 'Anche la mia. Andiamo ad allenarci allora.', 'La mienne aussi. Allez, on va s’entraîner.')],
  };
  const CHEGA = X('Chega mais! A gente tava falando disso.', 'Come on over! We were just talking about it.', '¡Vení! Justo hablábamos de eso.', 'Vieni! Ne stavamo parlando proprio ora.', 'Viens ! On en parlait justement.');

  // os pratos do refeitório do CT (ids do restaurante.js), na ordem em que o porte libera
  const PRATOS_CT = ['frangoInt', 'omelete', 'sopa', 'vegetariano', 'peixe', 'frutas', 'salmao', 'quinoa'], N_PRATOS = [3, 4, 6, 8];
  const PROTEINA = { frangoInt: 1, omelete: 1, peixe: 1, salmao: 1 };

  // ---------------------------------------------------------------- a taça em pixel art (24 x 24) de cada competição
  const COR_TACA = { A: ['#f2c230', '#b88a10', '#fff0a0'], B: ['#c9ced4', '#8a9098', '#f4f6f8'], est: ['#e8a040', '#a86a20', '#ffd890'], reg: ['#d89a5a', '#9a6030', '#f4c890'], cdb: ['#f2c230', '#b88a10', '#fff0a0'], hist: ['#c9a43a', '#8a7020', '#f0dca0'] };
  function pintarTaca(g, c, x0, y0, k) {
    const [b, e, l] = COR_TACA[c] || COR_TACA.hist, p = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x0 + x * k, y0 + y * k, w * k, h * k); };
    p(6, 20, 12, 3, '#3a2a1a'); p(7, 19, 10, 1, '#5a3a22');                                   // a base de madeira
    if (c === 'A' || c === 'B') { p(4, 3, 16, 2, b); p(5, 5, 14, 6, b); p(6, 11, 12, 2, b); p(8, 13, 8, 2, e); p(10, 15, 4, 3, b); p(8, 18, 8, 1, e); p(2, 4, 2, 6, e); p(20, 4, 2, 6, e); p(3, 9, 2, 2, e); p(19, 9, 2, 2, e); p(7, 5, 2, 5, l); p(11, 7, 2, 2, c === 'A' ? '#2a8a4d' : '#2a64b8'); }
    else if (c === 'est') { p(6, 4, 12, 2, b); p(7, 6, 10, 6, b); p(9, 12, 6, 2, e); p(10, 14, 4, 4, b); p(8, 18, 8, 1, e); p(4, 5, 2, 5, e); p(18, 5, 2, 5, e); p(11, 1, 2, 3, l); p(10, 2, 4, 1, l); p(8, 6, 2, 5, l); }
    else if (c === 'reg') { p(9, 2, 6, 3, b); p(8, 5, 8, 7, b); p(10, 12, 4, 6, e); p(8, 18, 8, 1, e); p(9, 5, 2, 6, l); p(6, 7, 2, 3, e); p(16, 7, 2, 3, e); }
    else { p(5, 3, 14, 3, b); p(6, 6, 12, 5, b); p(8, 11, 8, 3, b); p(10, 14, 4, 4, e); p(8, 18, 8, 1, e); p(7, 4, 2, 6, l); p(6, 8, 12, 1, '#2a8a4d'); p(6, 9, 12, 1, '#2a64b8'); }
  }
  function canvasTaca(c, px) { const cv = document.createElement('canvas'); cv.width = cv.height = 24; pintarTaca(cv.getContext('2d'), c, 0, 0, 1); cv.style.width = cv.style.height = (px || 48) + 'px'; return cv; }

  function criar(C) {
    const api = C.api, S = api.S, T = C.T, t = C.t;
    const V = { R: null, pl: null, cols: [], est: [], nav: null, t: 0, tChega: 0, res: null, bolas: {}, chuv: [], pratosMesa: [], tex: new Map(), RS: null, painel: null, ultLinha: {} };
    try { C.Fases.carregar('restaurante').then((r) => { V.RS = r && r.dados ? r.dados : null; }, () => {}); } catch (e) { /* sem os pratos em pixel art */ }

    // ================================================================ a planta (o construirCT chama, ainda montando a sala)
    // pl: tudo em coordenadas da planta (antes do espelho); aqui vira mundo (x * s)
    function planta(B, pl) {
      V.pl = pl; V.B = B; return V;
    }
    const s = () => V.pl.s, wx = (x) => V.pl.s * x, fy = (a) => (V.pl.s > 0 ? a : Math.PI - a);

    // ================================================================ a grade de caminhos (0,2 m) e o A* com heap
    const CEL = 0.2, RR = 0.27;
    function montarNav(R) {
      const L = R.lim, nx = Math.floor((L.x1 - L.x0) / CEL) + 1, nz = Math.floor((L.z1 - L.z0) / CEL) + 1, livre = new Uint8Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const x = L.x0 + i * CEL, z = L.z0 + j * CEL; let ok = true;
        for (const b of R.col) if (x > b.x0 - RR && x < b.x1 + RR && z > b.z0 - RR && z < b.z1 + RR) { ok = false; break; }
        livre[j * nx + i] = ok ? 1 : 0;
      }
      V.nav = { nx, nz, livre, x0: L.x0, z0: L.z0, tmp: new Uint8Array(nx * nz), g: new Float32Array(nx * nz), de: new Int32Array(nx * nz), fech: new Uint8Array(nx * nz), heap: [] };
    }
    const celDe = (x, z) => { const N = V.nav; return [clamp(Math.round((x - N.x0) / CEL), 0, N.nx - 1), clamp(Math.round((z - N.z0) / CEL), 0, N.nz - 1)]; };
    const cen = (i, j) => ({ x: V.nav.x0 + i * CEL, z: V.nav.z0 + j * CEL });
    function livreEm(L, i, j) { const N = V.nav; return i >= 0 && j >= 0 && i < N.nx && j < N.nz && L[j * N.nx + i] === 1; }
    function maisPerto(L, i, j) {
      if (livreEm(L, i, j)) return [i, j];
      for (let r = 1; r < 10; r++) { let m = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !livreEm(L, i + di, j + dj)) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; m = [i + di, j + dj]; } } if (m) return m; }
      return null;
    }
    function vistaL(L, a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.1); for (let k = 1; k < n; k++) { const u = k / n, [i, j] = celDe(a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u); if (!livreEm(L, i, j)) return false; } return true; }
    // obst: [{x, z, r}] (gente parada ou travando o caminho) entra só nesta busca
    function caminho(x0, z0, x1, z1, obst) {
      const N = V.nav; let L = N.livre;
      if (obst && obst.length) {
        N.tmp.set(N.livre); L = N.tmp;
        for (const o of obst) { const [ci, cj] = celDe(o.x, o.z), rc = Math.ceil((o.r || 0.55) / CEL); for (let dj = -rc; dj <= rc; dj++) for (let di = -rc; di <= rc; di++) { const i = ci + di, j = cj + dj; if (i >= 0 && j >= 0 && i < N.nx && j < N.nz && (di * di + dj * dj) * CEL * CEL <= (o.r || 0.55) * (o.r || 0.55)) L[j * N.nx + i] = 0; } }
      }
      const ini = maisPerto(L, ...celDe(x0, z0)), fim = maisPerto(N.livre, ...celDe(x1, z1)); if (!ini || !fim) return null;
      const [si, sj] = ini, [ti, tj] = fim; if (L === N.tmp) { L[tj * N.nx + ti] = 1; L[sj * N.nx + si] = 1; }
      const alvo = { x: x1, z: z1 };
      if (vistaL(L, { x: x0, z: z0 }, alvo)) return [alvo];
      const n = N.nx * N.nz, g = N.g, de = N.de, fe = N.fech, H = N.heap; g.fill(1e9); de.fill(-1); fe.fill(0); H.length = 0;
      const idx = (i, j) => j * N.nx + i, h = (i, j) => Math.hypot(i - ti, j - tj);
      const push = (f, k) => { H.push([f, k]); let c = H.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (H[p][0] <= H[c][0]) break; const q = H[p]; H[p] = H[c]; H[c] = q; c = p; } };
      const pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let c = 0; for (;;) { const a = 2 * c + 1, b = a + 1; let m = c; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === c) break; const q = H[m]; H[m] = H[c]; H[c] = q; c = m; } } return top; };
      g[idx(si, sj)] = 0; push(h(si, sj), idx(si, sj)); let achou = false, it = 0;
      const teto = obst && obst.length ? 3000 : n;   // replanejando: busca curta (sem caminho, fica a rota de antes)
      while (H.length && it++ < teto) {
        const [, k0] = pop(); if (fe[k0]) continue; fe[k0] = 1; const i = k0 % N.nx, j = (k0 / N.nx) | 0;
        if (i === ti && j === tj) { achou = true; break; }
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue; const a = i + di, b = j + dj; if (!livreEm(L, a, b)) continue; const k1 = idx(a, b); if (fe[k1]) continue;
          if (di && dj && (!livreEm(L, i + di, j) || !livreEm(L, i, j + dj))) continue;
          const ng = g[k0] + (di && dj ? 1.414 : 1); if (ng < g[k1]) { g[k1] = ng; de[k1] = k0; push(ng + h(a, b), k1); }
        }
      }
      if (!achou) return null;
      const cs = []; for (let k = idx(ti, tj); k >= 0; k = de[k]) cs.push(cen(k % N.nx, (k / N.nx) | 0)); cs.reverse(); cs.push(alvo);
      const out = []; let a = { x: x0, z: z0 }, k = 0;
      while (k < cs.length) { let far = k; for (let q = cs.length - 1; q > k; q--) if (vistaL(L, a, cs[q])) { far = q; break; } out.push(cs[far]); a = cs[far]; k = far + 1; }
      for (let i = out.length - 2; i >= 0; i--) { const p0 = i ? out[i - 1] : { x: x0, z: z0 }, b = out[i], c = out[i + 1], v1x = b.x - p0.x, v1z = b.z - p0.z, v2x = c.x - b.x, v2z = c.z - b.z; if (Math.hypot(v2x, v2z) < 0.7 && v1x * v2x + v1z * v2z < 0) out.splice(i, 1); }   // (8.0.44) ninguém passa do ponto e volta: o ponto da grade que fazia a meia-volta no fim sai (como no restaurantesMetro.js)
      return out;
    }

    // ================================================================ as ESTAÇÕES (cada uma tem dono): pontos de chegada, posição e rumo
    function montarEstacoes() {
      const p = V.pl, E = [], st = (o) => { E.push(Object.assign({ dono: null }, o)); };
      p.esteiras.forEach(([x, z], i) => st({ k: 'esteira' + i, tipo: 'esteira', g: 'treino', ap: [x, z + 1.35], pos: [x, z + 0.2], yaw: NORTE, dur: [18, 30] }));
      st({ k: 'bike', tipo: 'bike', g: 'treino', ap: [p.bike[0] + 0.72, p.bike[1] + 0.3], pos: [p.bike[0], p.bike[1] + 0.2], yaw: NORTE, dur: [15, 24] });
      st({ k: 'rack', tipo: 'halter', g: 'treino', ap: [p.rack[0] + 0.66, p.rack[1] - 0.62], pos: [p.rack[0] + 0.66, p.rack[1] - 0.62], yaw: OESTE, dur: [12, 20] });   // na ponta norte do rack (o supino fica na frente da ponta sul)
      if (p.tapetes) for (let i = 0; i < 2; i++) st({ k: 'tapete' + i, tipo: 'alonga', g: 'treino', ap: [p.x0 + 0.7 + i * 0.75, p.z0 + 1.4], pos: [p.x0 + 0.7 + i * 0.75, p.z0 + 1.4], yaw: SUL, dur: [10, 16] });
      st({ k: 'escada', tipo: 'escada', g: 'treino', ap: [p.escada.x, p.escada.z0 - 0.35], pos: [p.escada.x, p.escada.z0 - 0.35], yaw: SUL, voltas: 3 });
      st({ k: 'estacas', tipo: 'estacas', g: 'treino', ap: [p.estacas.x - 0.45, p.estacas.z0 - 0.5], pos: [p.estacas.x - 0.45, p.estacas.z0 - 0.5], yaw: SUL, voltas: 2 });
      st({ k: 'falta', tipo: 'falta', g: 'treino', ap: [p.gx + 0.35, p.gz + 6.0], pos: [p.gx + 0.35, p.gz + 6.0], yaw: NORTE, chutes: [4, 6] });
      st({ k: 'passe', tipo: 'passe', g: 'treino', ap: [p.reb.x + 2.0, p.reb.z], pos: [p.reb.x + 2.0, p.reb.z], yaw: OESTE, chutes: [5, 8] });
      p.chuveiros.forEach(([x, z], i) => st({ k: 'chuv' + i, tipo: 'banho', g: 'banho', ap: [x + 0.05, z + 1.0], pos: [x - 0.03, z - 0.12], yaw: SUL, dur: [9, 13], ch: i }));
      if (p.chuveiros.length) { const [x, z] = p.chuveiros[0]; st({ k: 'filaBanho', tipo: 'esperaBanho', g: 'esperaBanho', ap: [x + 0.75, z + 1.65], pos: [x + 0.75, z + 1.65], yaw: OESTE }); }   // (8.0.24) os dois chuveiros ocupados: espera aqui, com a toalha, do lado de fora
      for (let i = 0; i < 2; i++) st({ k: 'banco' + i, tipo: 'banco', g: 'banco', ap: [p.banco.x + (i ? 0.55 : -0.55), p.banco.z + 0.75], pos: [p.banco.x + (i ? 0.55 : -0.55), p.banco.z + 0.05], yaw: SUL, dur: [8, 14], h: 0.5 });
      for (let i = 0; i < 2; i++) st({ k: 'bufe' + i, tipo: 'bufe', g: 'bufe', ap: [p.bufe.x + 0.68, p.bufe.z0 + 0.6 + i * Math.max(0.7, (p.bufe.z1 - p.bufe.z0) - 1.2)], yaw: OESTE });
      st({ k: 'bandeja0', tipo: 'bandeja', g: 'bandeja', ap: [p.lixo.x - 0.62, p.lixo.z], yaw: LESTE });   // de frente para as lixeiras (fora do caminho da porta): um de cada vez, quem acabou de comer espera sentado
      if (p.pebolim) st({ k: 'pebolim', tipo: 'pebolim', g: 'par', par: [[p.pebolim[0] - 0.84, p.pebolim[1], LESTE], [p.pebolim[0] + 0.84, p.pebolim[1], OESTE]], dur: [18, 28] });
      st({ k: 'conv0', tipo: 'conversa', g: 'par', par: [[p.conv[0][0] - 0.5, p.conv[0][1], LESTE], [p.conv[0][0] + 0.5, p.conv[0][1], OESTE]], dur: [14, 22] });
      st({ k: 'conv1', tipo: 'conversa', g: 'par', par: [[p.conv[1][0] - 0.5, p.conv[1][1], LESTE], [p.conv[1][0] + 0.5, p.conv[1][1], OESTE]], dur: [14, 22] });
      V.est = E;
    }
    const livreEst = (tipo, nao) => V.est.filter((e) => e.tipo === tipo && !e.dono && (!e.par || !e.dono2) && e !== nao);
    const treinosLivres = () => V.est.filter((e) => e.g === 'treino' && !e.dono);

    // ================================================================ os COLEGAS
    function rosterNomes() { return (V.pl.nomes || []).slice(); }
    function alvoGente() {
      const h = C.dd().hora, base = [3, 4, 5, 6][V.pl.P | 0];
      if (h < 6 || h >= 23) return 0; if (h < 8) return Math.max(1, Math.round(base * 0.5)); if (h < 18) return base; if (h < 21) return Math.max(1, Math.round(base * 0.6)); return 1;
    }
    function agenda() {
      const h = C.dd().hora, L = [], tr = () => 'treino';
      if (h < 11) { L.push(tr(), tr()); if (Math.random() < 0.6) L.push(tr()); L.push('banho'); L.push(h > 10.3 && Math.random() < 0.5 ? 'come' : pick(['banco', 'social', 'social'])); }
      else if (h < 14) { if (Math.random() < 0.5) L.push(tr(), 'banho'); L.push('come', pick(['social', 'social', 'sofa', 'banco'])); }
      else if (h < 18) { L.push(tr(), tr()); if (Math.random() < 0.5) L.push(tr()); L.push('banho', pick(['social', 'sofa', 'social', 'come'])); }
      else if (h < 21) { L.push(pick(['come', 'social']), pick(['sofa', 'social', 'sofa'])); if (Math.random() < 0.4) L.push(tr(), 'banho'); }
      else L.push('sofa');
      L.push('sai'); return L;
    }
    const CORES = () => { const p = V.pl; return [p.c1, C.K().escuro(p.c1), p.c2, p.c2]; };
    // (8.1.5) o colega com a cara dele: a mesma do elenco (o cabelo, as tatuagens e os acessórios com que ele aparece no vestiário e em campo)
    let elencoCT = null; const FCT = () => typeof MundoGenero !== 'undefined' && MundoGenero.fem();   // (8.23.0) as colegas do time feminino
    function apColega(nome, seed) {
      try { const k = C.SB().resenha().k; if (!elencoCT || elencoCT.k !== k) elencoCT = { k, L: C.SB().timeTreino().elenco || [] }; const j = elencoCT.L.find((x) => x.nome === nome); if (j && j.pele) { const ap = {}; for (const q of ['pele', 'cabelo', 'estilo', 'rosto', 'labio', 'barba', 'corBarba', 'enfeites', 'genero']) if (j[q] != null) ap[q] = j[q]; return ap; } } catch (e) { /* sem o elenco: o rosto pela semente */ }
      return api.apFixa(seed, FCT() ? 'F' : 'M');
    }
    function novoColega(dentro) {
      const usados = new Set(V.cols.map((c) => c.nome)), noPool = new Set((V.pool || []).map((g) => g.nome)), livres = rosterNomes().filter((n) => !usados.has(n) && !noPool.has(n)); if (!livres.length) return null;   // quem acabou de ir embora não volta logo
      const id = 'ctC' + (V.seq = (V.seq | 0) + 1), gi = V.pool.findIndex((g) => !usados.has(g.nome) && (dentro === 'pool' || !(V.foram[g.nome] > V.t - 60)));
      if (gi >= 0 && dentro !== 'pool') { const g = V.pool.splice(gi, 1)[0]; esconder(g.A, false); return vestir(g.A, g.nome, id, dentro); }
      if (dentro !== 'pool' && dentro !== true && V.pool.length) return null;   // (os guardados acabaram de sair: espera a vez deles em vez de montar um boneco no meio da visita)
      const nome = pick(livres), seed = 820 + (nome.length * 37 + nome.charCodeAt(0) * 13) % 400;
      if (dentro === 'pool') { let B = null; try { B = api.criarNPCFixo(apColega(nome, seed), FCT(), 1, CORES()); } catch (e) { return null; } B.tipo = 'ctv'; B.ctId = 'ctPool'; esconder(B, true); V.pool.push({ A: B, nome }); V.seq--; return null; }
      let A = null; try { A = api.criarNPCFixo(apColega(nome, seed), FCT(), 1, CORES()); } catch (e) { console.warn('[CT] colega:', e); return null; }
      return vestir(A, nome, id, dentro);
    }
    // (desempenho) montar um boneco custa de 4 a 13 ms: os corpos de quem vai chegar são montados no entrou (com a tela preta) e quem vai
    //   embora fica guardado escondido (V.pool) para voltar mais tarde, em vez de ser desmontado e montado de novo
    function esconder(A, sim) { A.oculto = !!sim; A.andando = false; if (A.congelado && !sim) { try { api.descongelar && api.descongelar(A); } catch (e) { /* a pose descongela */ } } A.m.raiz.visible = !sim; if (A.blob) A.blob.visible = !sim; if (sim) { A.x = 0; A.z = -400; A.m.raiz.position.set(0, 0, -400); } }
    function vestir(A, nome, id, dentro) {
      A.tipo = 'ctv'; A.vel = 1.25; A.ctId = id; A.sentado = false; A.poseFn = null; A.ctPose = null; A.fala = false;
      const c = { id, nome, A, ag: agenda(), e: null, st: 'novo', t: 0, rota: null, trava: 0, tReplan: 0, i: V.seq, voz: 2 + (V.seq % 3) };
      const sx = S(); sx.falantesExtra = sx.falantesExtra || {}; sx.falantesExtra[id] = { A, nome, voz: c.voz };
      V.cols.push(c);
      const p = V.pl;
      if (dentro) {                                                     // já estava lá dentro: começa no meio de alguma coisa da agenda
        c.ag.splice(0, Math.random() < 0.6 ? 0 : Math.floor(Math.random() * Math.max(1, c.ag.length - 2)));   // quase sempre no começo da agenda (o treino)
        if (!proxima(c, true)) { A.x = wx(p.gx - 1); A.z = 0; }
      } else { A.x = wx(p.porta.x + rnd(-0.3, 0.3)); A.z = p.porta.z - 0.45; A.yaw = A.yawAlvo = NORTE; proxima(c); }
      return c;
    }
    function tirarColega(c) {
      soltar(c); tirarProps(c); V.foram[c.nome] = V.t;
      const sx = S(); if (sx && sx.falantesExtra) delete sx.falantesExtra[c.id];
      c.A.ctId = 'ctPool'; c.A.tipo = 'ctv'; c.A.sentado = false; c.A.poseFn = null; esconder(c.A, true); V.pool.push({ A: c.A, nome: c.nome });
      V.cols = V.cols.filter((q) => q !== c);
    }
    // libera o que ele estava segurando (estação, cadeira, parceiro)
    function soltar(c) {
      const e = c.e; if (e) { if (e.dono === c) e.dono = null; if (e.dono2 === c) e.dono2 = null; if (e.tipo === 'banho') cortina(e.ch, false); }
      if (c.assento) { if (c.assento.ocupado === c.A) c.assento.ocupado = null; if (c.assento.resv === c) c.assento.resv = null; c.assento = null; }
      if (c.par) { const o = c.par; c.par = null; if (o.par === c) { o.par = null; if (o.st === 'faz' || o.st === 'espera') { o.t = 0.1; } } }
      c.e = null;
    }

    // ---- escolher o próximo item da agenda. dentro = colocar já fazendo (na entrada na sala)
    function proxima(c, dentro) {
      const A = c.A; A.sentado = false; A.poseFn = null; A.ctPose = null; A.tipo = 'ctv'; A.fala = false; c.chute = null;
      if (!dentro && c.ag.length > 1 && c.ag[0] !== 'sai' && Math.random() < 0.7 && V.est.some((e) => e.g === 'par' && e.dono && !e.dono2 && !e.dono.par && e.dono !== c)) c.ag.unshift('social');   // alguém está esperando companhia: vai lá
      for (let tent = 0; tent < 6 && c.ag.length; tent++) {
        const it = c.ag.shift(); let e = null;
        if (it === 'treino') { const L = treinosLivres(); e = L.length ? pick(L) : null; }
        else if (it === 'banho') { const L = livreEst('banho'); e = L.length ? pick(L) : null; if (!e) { const f = livreEst('esperaBanho'); e = f.length ? f[0] : null; } if (!e) { const b = livreEst('banco'); e = b.length ? b[0] : null; } }   // (8.0.24) chuveiros ocupados: espera do lado de fora
        else if (it === 'banco') { const L = livreEst('banco'); e = L.length ? pick(L) : null; }
        else if (it === 'come' && dentro) { const a = assentoLivre('cadeira', c); if (a) { c.assento = a; a.resv = c; c.prato = pick(PRATOS_CT.slice(0, N_PRATOS[V.pl.P | 0])); e = { tipo: 'mesa', fake: true }; } }
        else if (it === 'come') { const L = livreEst('bufe'); e = L.length && cadeiraLivre(c) ? pick(L) : null; }
        else if (it === 'sofa') { const a = assentoLivre('sofa', c); if (a) { c.assento = a; a.resv = c; e = { tipo: 'sofa', ap: null, fake: true }; } }
        else if (it === 'social') { e = social(c); }
        else if (it === 'sai') { e = { tipo: 'sai', fake: true }; }
        if (!e) continue;
        c.e = e; if (!e.fake && !e.par) e.dono = c;
        if (dentro && e.tipo !== 'sai') { colocar(c); return true; }
        ir(c); return true;
      }
      if (!c.ag.length && c.e === null) { c.e = { tipo: 'sai', fake: true }; if (!dentro) ir(c); else return false; return true; }
      return false;
    }
    // resenha ou pebolim: procura um parceiro livre (parado em algo que dá para largar) ou fica esperando um chegar
    function social(c) {
      const so = V.est.find((e) => e.g === 'par' && e.dono && !e.dono2 && !e.dono.par && e.dono !== c);   // alguém já está esperando um parceiro
      if (so) { so.dono2 = c; c.lado = 1; c.par = so.dono; so.dono.par = c; return so; }
      const pares = V.est.filter((e) => e.g === 'par' && !e.dono && !e.dono2); if (!pares.length) return null;
      const e = pick(pares); e.dono = c; c.lado = 0;
      const outro = V.cols.find((o) => o !== c && !o.par && !o.papo && o.st === 'faz' && o.e && (o.e.tipo === 'banco' || o.e.tipo === 'sofa'));
      if (outro) { const ant = outro.e; if (ant && ant.dono === outro) ant.dono = null; if (outro.assento) { const q = api.pontoDeLevantar(outro.assento); outro.A.x = q.x; outro.A.z = q.z; outro.assento.ocupado = null; outro.assento.resv = null; outro.assento = null; } else if (ant && ant.ap) outro.saindo = { x: wx(ant.ap[0]), z: ant.ap[1] }; outro.A.sentado = false; outro.A.tipo = 'ctv'; outro.e = e; e.dono2 = outro; outro.lado = 1; outro.par = c; c.par = outro; ir(outro); }
      return e;
    }
    function assentoLivre(tipo, c) {
      const p = V.pl, L = tipo === 'sofa' ? p.sofaPts : p.cadeiraPts;
      const A = (S().assentos || []).filter((a) => !a.ocupado && !a.resv && L.some(([x, z]) => Math.abs(a.x - wx(x)) < 0.08 && Math.abs(a.z - z) < 0.08));
      if (!A.length) return null; if (!c) return A[0];
      A.sort((a, b) => Math.hypot(a.x - c.A.x, a.z - c.A.z) - Math.hypot(b.x - c.A.x, b.z - c.A.z)); return A[0];
    }
    const cadeiraLivre = (c) => !!assentoLivre('cadeira', c);
    // destino do item atual (mundo)
    function destino(c) {
      const e = c.e, p = V.pl;
      if (e.tipo === 'sai') return { x: wx(p.porta.x), z: p.porta.z - 0.35 };
      if (e.tipo === 'sofa' || (e.tipo === 'mesa')) { const q = api.pontoDeLevantar(c.assento); return { x: q.x, z: q.z }; }
      if (e.par) { const q = e.par[c.lado | 0]; return { x: wx(q[0]), z: q[1] }; }
      return { x: wx(e.ap[0]), z: e.ap[1] };
    }
    function ir(c) {
      const d = destino(c), A = c.A; c.st = 'vai'; c.trava = 0; c.tReplan = 0; c.tVai = 0; c.encx = false; A.tipo = 'ctv'; A.poseFn = c.carrega ? poseCT : null; A.ctPose = c.carrega ? 'leva' : null; A.sentado = false;
      if (c.e && (c.e.tipo === 'banho' || c.e.tipo === 'esperaBanho')) darToalha(c);
      const sa = c.saindo; c.saindo = null;
      if (sa) { c.rota = [sa].concat(caminho(sa.x, sa.z, d.x, d.z) || [d]); c.fantasma = 1.1; }   // primeiro sai do aparelho pelo mesmo lado por onde entrou
      else { const o = c.par && c.par.st === 'espera' ? [{ x: c.par.A.x, z: c.par.A.z, r: 0.55 }] : null; c.rota = caminho(A.x, A.z, d.x, d.z, o) || [d]; }   // o parceiro já esperando: o caminho contorna ele desde o começo
      c.dest = d;
    }
    // coloca direto no lugar (quem já estava lá dentro quando o jogador entrou)
    function colocar(c) {
      const d = destino(c), A = c.A; A.x = d.x; A.z = d.z; c.rota = null; chegou(c, true);
      if (c.st === 'faz' && c.dur) c.t = c.dur * rnd(0.15, 0.7);
    }

    // ---- chegou no ponto: começa a fazer
    function chegou(c, inst) {
      const e = c.e, A = c.A, p = V.pl; c.st = 'faz'; c.t = 0; A.andando = false; A.correndo = false; c.dur = 0; if (e.tipo !== 'banho' && e.tipo !== 'esperaBanho') tirarToalha(c);   // a toalha só vai até o próximo lugar
      const pos = (q, yaw) => { A.x = wx(q[0]); A.z = q[1]; A.yaw = A.yawAlvo = fy(yaw); };
      switch (e.tipo) {
        case 'sai': tirarColega(c); return;
        case 'esteira': pos(e.pos, e.yaw); A.ctPose = 'corre'; A.poseFn = poseCT; c.dur = rnd(...e.dur); break;
        case 'bike': pos(e.pos, e.yaw); A.sentado = true; A.assento = 0.92; A.ctPose = 'pedala'; A.poseFn = poseCT; c.dur = rnd(...e.dur); break;
        case 'halter': pos(e.pos, e.yaw); A.ctPose = 'rosca'; A.poseFn = poseCT; darHalteres(c); c.dur = rnd(...e.dur); break;
        case 'alonga': pos(e.pos, e.yaw); A.ctPose = 'alonga'; A.poseFn = poseCT; c.dur = rnd(...e.dur); break;
        case 'escada': case 'estacas': { pos(e.pos, e.yaw); c.st = 'drill'; c.volta = e.voltas; c.ida = true; c.dur = 0; drill(c); return; }
        case 'falta': case 'passe': pos(e.pos, e.yaw); c.st = 'chuta'; c.fk = null;
          if (e.tipo === 'falta') { const u = Math.cos(A.yaw), v = -Math.sin(A.yaw); c.fk = { x: A.x, z: A.z, bx: A.x + u * 0.42, bz: A.z + v * 0.42, tx: A.x - u * 1.3, tz: A.z - v * 1.3, yaw: A.yaw }; A.x = c.fk.tx; A.z = c.fk.tz; }   /* o batedor espera 1,3 m atrás da bola e corre para bater */
          c.chutes = Math.round(rnd(...(e.chutes))); c.tc = inst ? rnd(0.5, 2) : 0.8; bolaNoPe(c); return;
        case 'banho': pos(e.pos, e.yaw); tirarToalha(c); cortina(e.ch, true); A.ctPose = 'banho'; A.poseFn = poseCT; c.dur = rnd(...e.dur); break;
        case 'banco': pos(e.pos, e.yaw); A.sentado = true; A.assento = e.h; A.tipo = 'senta'; c.dur = rnd(...e.dur); break;
        case 'esperaBanho': pos(e.pos, e.yaw); darToalha(c); c.dur = 35; c.tFila = 0.5; break;
        case 'bufe': pos(e.ap, e.yaw); A.ctPose = 'serve'; A.poseFn = poseCT; c.dur = 2.2; c.st = 'serve'; return;
        case 'mesa': { const a = c.assento; if (!a || (a.ocupado && a.ocupado !== A)) { const b = assentoLivre('cadeira', c); if (b) { soltarCadeira(c); c.assento = b; b.resv = c; ir(c); return; } tirarPrato(c); c.carrega = false; e.dono = null; soltarCadeira(c); return proxima(c); }
          A.x = a.x; A.z = a.z; A.yaw = A.yawAlvo = a.yaw; A.sentado = true; A.assento = a.h; a.ocupado = A; a.resv = null; tirarPrato(c); c.carrega = false;
          c.pm = pratoMesa(a, c.prato, 0); darGarfo(A); A.ctPose = 'come'; A.poseFn = poseCT; c.dur = rnd(18, 24); c.estado = 0; break; }
        case 'bandeja': pos(e.ap, e.yaw); A.ctPose = 'poe'; A.poseFn = poseCT; c.dur = 0.9; c.st = 'bandeja'; return;
        case 'sofa': { const a = c.assento; if (!a || a.ocupado) { soltarCadeira(c); return proxima(c); } A.x = a.x; A.z = a.z; A.yaw = A.yawAlvo = a.yaw; A.sentado = true; A.assento = a.h; a.ocupado = A; a.resv = null; A.tipo = 'senta'; c.dur = rnd(20, 40); break; }
        case 'pebolim': case 'conversa': { const q = e.par[c.lado | 0]; pos(q, q[2]); A.tipo = 'senta'; c.st = 'espera'; c.dur = rnd(...e.dur); c.tEsp = 0; if (c.par && c.par.st === 'espera') { comecarPar(c); comecarPar(c.par); } return; }
        default: break;
      }
      if (inst && c.dur) c.t = c.dur * rnd(0.1, 0.6);
    }
    function soltarCadeira(c) { const a = c.assento; if (a) { if (a.resv === c) a.resv = null; if (a.ocupado === c.A) a.ocupado = null; } c.assento = null; }
    function comecarPar(c) { const A = c.A; c.st = 'faz'; c.t = 0; A.ctLado = c.lado | 0; if (c.e.tipo === 'pebolim') { A.tipo = 'ctv'; A.ctPose = 'pebolim'; A.poseFn = poseCT; } else { A.tipo = 'ctv'; A.ctPose = 'papo'; A.poseFn = null; } }

    // ---- os treinos com rota (escada de agilidade e as estacas)
    function drill(c) {
      const e = c.e, p = V.pl, A = c.A; let pts;
      if (e.tipo === 'escada') { const x = wx(p.escada.x), za = p.escada.z0 - 0.35, zb = p.escada.z0 + p.escada.lz + 0.35; pts = c.ida ? [{ x, z: zb }] : [{ x, z: za }]; }
      else { const ex = p.estacas.x, L = []; for (let i = 0; i < p.estacas.n; i++) L.push({ x: wx(ex + (i % 2 ? 0.62 : -0.62)), z: p.estacas.z0 + i * 0.7 });   /* o corpo passa a uns 0,35 m da estaca */ L.push({ x: wx(ex - 0.45), z: p.estacas.z0 + (p.estacas.n - 1) * 0.7 + 0.55 }); pts = c.ida ? L : L.slice().reverse().concat([{ x: wx(ex - 0.45), z: p.estacas.z0 - 0.5 }]); }
      c.rotaD = pts; A.correndo = true; A.vel = e.tipo === 'escada' ? 2.3 : 2.7;
    }

    // ---- as faltas por cima da barreira e o passe no rebatedor (a bola de verdade voando)
    function bolaDe(k) {
      if (V.bolas[k]) return V.bolas[k];
      const cv = document.createElement('canvas'); cv.width = 16; cv.height = 8; const g = cv.getContext('2d'); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 16, 8); g.fillStyle = '#1c1c1f'; for (const [x, y] of [[1, 1], [6, 4], [11, 1], [13, 5], [3, 6], [9, 7]]) g.fillRect(x, y, 2, 2);
      const tx = new THREE.CanvasTexture(cv); tx.magFilter = tx.minFilter = THREE.NearestFilter;
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshLambertMaterial({ map: tx })); m.visible = false; V.R.grupo.add(m); V.bolas[k] = m; return m;
    }
    function bolaNoPe(c) { const A = c.A, b = bolaDe(c.e.tipo), u = Math.cos(A.yaw), v = -Math.sin(A.yaw); if (c.fk) b.position.set(c.fk.bx, 0.11, c.fk.bz); else b.position.set(A.x + u * 0.42, 0.11, A.z + v * 0.42); b.visible = true; c.bola = { m: b, f: 'pe' }; }
    function chutar(c) {
      const A = c.A, p = V.pl, b = c.bola; A.chuteT = 0; c.chT = 0;
      const o = { x: b.m.position.x, y: 0.11, z: b.m.position.z };
      if (c.e.tipo === 'falta') {
        const erra = Math.random() < 0.22, alvo = erra ? { x: wx(p.gx + rnd(-0.6, 0.6)), y: 0.11, z: p.gz + 3.75 } : { x: wx(p.gx + rnd(-1.9, 1.9)), y: rnd(0.5, 1.75), z: p.gz - 0.2 };
        c.voo = { o, a: alvo, T: erra ? 0.55 : 0.85, h: erra ? 1.2 : 2.3, t: -0.2, depois: erra ? 'volta' : 'rede' };
      } else {
        const alvo = { x: wx(p.reb.x + 0.18), y: 0.11, z: p.reb.z + rnd(-0.55, 0.55) };
        c.voo = { o, a: alvo, T: 0.5, h: 0, t: -0.2, depois: 'rebate' };
      }
    }
    function tickBola(c, dt) {
      const v = c.voo, m = c.bola.m; if (!v) return;
      v.t += dt; if (v.t < 0) return; const u = Math.min(1, v.t / v.T), A = c.A;
      m.position.set(v.o.x + (v.a.x - v.o.x) * u, v.o.y + (v.a.y - v.o.y) * u + v.h * 4 * u * (1 - u), v.o.z + (v.a.z - v.o.z) * u); m.rotation.x += dt * 14;
      if (u < 1) return;
      if (v.depois === 'rede') c.voo = { o: { x: m.position.x, y: m.position.y, z: m.position.z }, a: { x: m.position.x, y: 0.11, z: V.pl.gz - 0.32 }, T: 0.45, h: 0, t: 0, depois: 'fim' };
      else if (v.depois === 'volta') c.voo = { o: { x: m.position.x, y: 0.11, z: m.position.z }, a: { x: m.position.x + rnd(-0.6, 0.6), y: 0.11, z: m.position.z + 1.4 }, T: 0.8, h: 0.25, t: 0, depois: 'fim' };
      else if (v.depois === 'rebate') { const u2 = Math.cos(A.yaw), w2 = -Math.sin(A.yaw); c.voo = { o: { x: m.position.x, y: 0.11, z: m.position.z }, a: { x: A.x + u2 * 0.42, y: 0.11, z: A.z + w2 * 0.42 }, T: 0.65, h: 0, t: 0, depois: 'pe' }; }
      else if (v.depois === 'pe') { c.voo = null; c.tc = rnd(0.6, 1.2); }
      else { c.voo = null; c.tc = rnd(1.4, 2.2); c.repor = true; }
    }

    // ================================================================ os PROPS (prato, garfo, halteres, toalha) e a cortina do chuveiro
    function texPrato(id, est) {
      const k = id + ':' + est; if (V.tex.has(k)) return V.tex.get(k);
      let cv = null; try { if (V.RS && V.RS.canvasPrato) cv = V.RS.canvasPrato(id, est, null); } catch (e) { cv = null; }
      if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 20; const g = cv.getContext('2d'); g.fillStyle = '#f4f4f0'; g.beginPath(); g.arc(10, 10, 9, 0, 7); g.fill(); if (est < 3) { g.fillStyle = ['#e8742a', '#c8a050', '#8a6a44'][est]; g.beginPath(); g.arc(10, 10, 6 - est * 1.6, 0, 7); g.fill(); } }
      const tx = new THREE.CanvasTexture(cv); tx.magFilter = tx.minFilter = THREE.NearestFilter; V.tex.set(k, tx); return tx;
    }
    let GEO_PRATO = null;
    function malhaPrato(id, est, tam) { if (!GEO_PRATO) GEO_PRATO = new THREE.PlaneGeometry(1, 1); const m = new THREE.Mesh(GEO_PRATO, new THREE.MeshLambertMaterial({ map: texPrato(id, est), alphaTest: 0.5 })); m.scale.set(tam, tam, 1); m.rotation.x = -Math.PI / 2; return m; }
    function darPrato(c, id) { tirarPrato(c); const A = c.A, g = new THREE.Group(), pl = malhaPrato(id, 0, 0.34); pl.position.y = 0.014; g.add(pl); const G = new api.Geo(); G.box(0.36, 0.012, 0.26, '#c9a46a', 0, 0, 0); g.add(G.malha(api.MAT)); g.position.set(0.42, 1.09, 0); A.m.corpo.add(g); c.pratoMao = { g, pl }; c.prato = id; }
    function tirarPrato(c) { const P = c.pratoMao; if (P) { if (P.g.parent) P.g.parent.remove(P.g); P.pl.material.dispose(); P.g.children.forEach((o) => { if (o !== P.pl && o.geometry) o.geometry.dispose(); }); } c.pratoMao = null; }
    function pratoMesa(a, id, est) {
      const m = malhaPrato(id, est, 0.3), ux = a.fx, uz = a.fz; m.position.set(a.x + ux * 0.52, 0.748, a.z + uz * 0.52); V.R.grupo.add(m); const o = { m, id, a }; V.pratosMesa.push(o); return o;
    }
    function estadoPrato(o, est) { if (!o) return; o.m.material.map = texPrato(o.id, est); o.m.material.needsUpdate = true; }
    function tirarPratoMesa(o) { if (!o) return; if (o.m.parent) o.m.parent.remove(o.m); o.m.material.dispose(); V.pratosMesa = V.pratosMesa.filter((q) => q !== o); }
    function darGarfo(A) { if (A.ctGarfo) return; const G = new api.Geo(); G.box(0.02, 0.15, 0.02, '#c9ced4', 0.03, -0.36, 0); G.box(0.04, 0.05, 0.012, '#d8dde2', 0.03, -0.45, 0); A.ctGarfo = G.malha(api.MAT); A.m.bracoD.cotovelo.add(A.ctGarfo); }
    function tirarGarfo(A) { if (A.ctGarfo) { if (A.ctGarfo.parent) A.ctGarfo.parent.remove(A.ctGarfo); A.ctGarfo.geometry.dispose(); } A.ctGarfo = null; }
    function darHalteres(c) {
      const A = c.A; if (c.halt) return; c.halt = [];
      for (const b of [A.m.bracoE, A.m.bracoD]) { const G = new api.Geo(); G.box(0.05, 0.05, 0.22, '#3a3a40', 0.03, -0.42, 0); G.box(0.09, 0.09, 0.05, '#1c1c1f', 0.03, -0.42, 0.11); G.box(0.09, 0.09, 0.05, '#1c1c1f', 0.03, -0.42, -0.11); const m = G.malha(api.MAT); b.cotovelo.add(m); c.halt.push(m); }
    }
    // (8.0.24, pedido do Herick) a toalha vai na MÃO esquerda (dobrada, a ponta pendurada): no ombro ela entrava no corpo e no braço
    function malhaToalha(A) { const b = A.m.bracoE, pai = b.cotovelo || b, y = b.cotovelo ? -0.3 : -0.6, G = new api.Geo(), cor = V.pl.c2 === '#f4f4f0' ? '#e8e8e2' : V.pl.c2; G.box(0.09, 0.07, 0.15, cor, 0.05, y - 0.02, 0); G.box(0.05, 0.3, 0.14, cor, 0.08, y - 0.2, 0); G.box(0.052, 0.03, 0.142, '#f4f4f0', 0.08, y - 0.3, 0); const m = G.malha(api.MAT); pai.add(m); return m; }
    function darToalha(c) { if (c.toalha) return; c.toalha = malhaToalha(c.A); }
    function tirarToalha(c) { if (c.toalha) { if (c.toalha.parent) c.toalha.parent.remove(c.toalha); c.toalha.geometry.dispose(); } c.toalha = null; }
    function tirarProps(c) {
      tirarPrato(c); tirarGarfo(c.A); tirarToalha(c); if (c.pm) { tirarPratoMesa(c.pm); c.pm = null; }
      if (c.halt) { for (const m of c.halt) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); } c.halt = null; }
      if (c.bola) { c.bola.m.visible = false; c.bola = null; } c.voo = null;
    }
    function montarChuveiros() {
      const p = V.pl; V.chuv = [];
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5) / 7.5; if (d < 1) { g.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - d * d)).toFixed(2) + ')'; g.fillRect(x, y, 1, 1); } }
      const txV = new THREE.CanvasTexture(cv); V.txVapor = txV;
      p.chuveiros.forEach(([x, z], i) => {
        const G = new api.Geo(), xm = wx(x), clara = (h) => { const n = parseInt(String(h).slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 200; }, cor = clara(p.c1) ? p.c1 : C.K().mistura(p.c1, '#ffffff', 0.55), faixa = clara(p.c1) ? (p.forte || p.c2) : p.c1;   // a cortina nas cores do clube (cor 1 clareada, faixa na cor forte)
        G.box(1.1, 0.04, 0.04, '#c9ced4', 0, 1.82, 0); G.box(1.08, 1.5, 0.025, cor, 0, 0.3, 0.02); G.box(1.08, 0.1, 0.03, faixa, 0, 1.4, 0.02); for (let k = 0; k < 5; k++) G.box(0.012, 1.48, 0.032, '#c8dce6', -0.4 + k * 0.2, 0.31, 0.02);
        const m = G.malha(api.MAT); m.position.set(xm, 0, z + 0.52); m.visible = false; V.R.grupo.add(m);
        const vap = []; for (let k = 0; k < 3; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: txV, transparent: true, depthWrite: false, opacity: 0 })); sp.scale.set(0.5, 0.5, 1); sp.visible = false; sp.position.set(xm, 1.6, z); V.R.grupo.add(sp); vap.push({ sp, f: k / 3 }); }
        V.chuv.push({ m, vap, x: xm, z, on: false });
      });
    }
    function cortina(i, on) { const ch = V.chuv[i]; if (!ch) return; ch.on = on; ch.m.visible = on; for (const v of ch.vap) v.sp.visible = on; }
    function tickChuveiros(dt) {
      for (const ch of V.chuv) { if (!ch.on) continue; for (const v of ch.vap) { v.f = (v.f + dt * 0.28) % 1; const f = v.f; v.sp.position.set(ch.x + Math.sin(f * 6 + ch.x) * 0.18, 1.45 + f * 1.1, ch.z - 0.05 + Math.cos(f * 5) * 0.12); const k = 0.45 + f * 0.75; v.sp.scale.set(k, k, 1); v.sp.material.opacity = 0.95 * Math.sin(f * Math.PI); } }
    }

    // ================================================================ AS POSES (A.poseFn por cima do poseAtor)
    function poseCT(A, m, r, dt) {
      const p = A.ctPose, tt = (A.tCT = (A.tCT || 0) + (dt || 0.016));
      if (p === 'corre') {                                             // na esteira: corre no lugar em cima da lona (0,22 m)
        A.fase = (A.fase || 0) + (dt || 0.016) * 8.6; const k = Math.sin(A.fase);
        m.pernaE.rotation.z = k * 0.95; m.pernaD.rotation.z = -k * 0.95; usarJoelhos(m, -0.25 - Math.max(0, -k) * 0.9, -0.25 - Math.max(0, k) * 0.9);
        m.bracoE.rotation.z = -k * 0.7; m.bracoD.rotation.z = k * 0.7; usarCotovelo(m.bracoE, 0, 1.35); usarCotovelo(m.bracoD, 0, 1.35);
        r.position.y = A.y + 0.22 + Math.abs(Math.cos(A.fase)) * 0.06;
      } else if (p === 'pedala') {                                     // na bicicleta: as pernas giram, as mãos no guidão
        const a = tt * 6.5; m.pernaE.rotation.z = 1.15 + Math.sin(a) * 0.32; m.pernaD.rotation.z = 1.15 - Math.sin(a) * 0.32; usarJoelhos(m, -1.25 - Math.cos(a) * 0.4, -1.25 + Math.cos(a) * 0.4);
        m.bracoE.rotation.z = m.bracoD.rotation.z = 1.05; m.bracoE.rotation.x = -0.1; m.bracoD.rotation.x = 0.1; usarCotovelo(m.bracoE, 0, 0.35); usarCotovelo(m.bracoD, 0, 0.35); m.corpo.rotation.z = -0.22;
      } else if (p === 'rosca') {                                      // rosca direta com os halteres
        const c = Math.max(0, Math.sin(tt * 2.4)); m.bracoE.rotation.z = m.bracoD.rotation.z = 0.08; m.bracoE.rotation.x = 0.12; m.bracoD.rotation.x = -0.12; usarCotovelo(m.bracoE, 0, 0.2 + c * 1.9); usarCotovelo(m.bracoD, 0, 0.2 + c * 1.9);
      } else if (p === 'alonga') {                                     // alongamento: desce o tronco até as mãos chegarem nos pés (3,5 s) e sobe esticando os dois braços por cima da cabeça (2,5 s)
        const q = tt % 6, desce = q < 3.5, k = desce ? Math.min(1, q / 0.9) * Math.min(1, (3.5 - q) / 0.5) : Math.min(1, (q - 3.5) / 0.6) * Math.min(1, (6 - q) / 0.4);
        if (desce) { m.corpo.rotation.z = -1.15 * k; m.bracoE.rotation.z = m.bracoD.rotation.z = 1.1 * k; m.bracoE.rotation.x = -0.08; m.bracoD.rotation.x = 0.08; }
        else { m.bracoE.rotation.z = m.bracoD.rotation.z = 0.2 + 2.75 * k; m.bracoE.rotation.x = 0.06 * k; m.bracoD.rotation.x = -0.06 * k; }
      } else if (p === 'banho') {                                      // debaixo do chuveiro: a cabeça para trás, os ombros mexendo (a cortina tapa o resto)
        m.bracoE.rotation.z = m.bracoD.rotation.z = 0.55 + Math.sin(tt * 4) * 0.15; usarCotovelo(m.bracoE, 0, 1.4); usarCotovelo(m.bracoD, 0, 1.4); usarCabeca(m, 0.14 + Math.sin(tt * 1.3) * 0.05);
      } else if (p === 'serve') {                                      // no bufê: a mão direita na concha, a esquerda segurando o prato
        const w = Math.sin(tt * 6); m.bracoD.rotation.z = 0.95 + w * 0.1; m.bracoD.rotation.x = -0.05; usarCotovelo(m.bracoD, 0, 0.55 + w * 0.2); m.bracoE.rotation.z = 0.6; m.bracoE.rotation.x = -0.4; usarCotovelo(m.bracoE, 0, 0.85); m.corpo.rotation.z = -0.22;   // a mão direita desce até as cubas (a 1,1 m), o tronco inclina sobre o balcão
      } else if (p === 'leva' || p === 'poe') {                        // levando o prato com as duas mãos
        m.bracoE.rotation.z = m.bracoD.rotation.z = 0.6; m.bracoE.rotation.x = -0.4; m.bracoD.rotation.x = 0.4; usarCotovelo(m.bracoE, 0, 0.85); usarCotovelo(m.bracoD, 0, 0.85); if (p === 'poe') m.corpo.rotation.z = -0.3;
      } else if (p === 'come') {                                       // sentado: o garfo vai do prato à boca (a mesma pose do restaurante)
        const q = (tt * 0.42) % 1, k = 0.5 - 0.5 * Math.cos(q * Math.PI * 2);
        m.bracoD.rotation.z = 0.72 + k * 0.5; m.bracoD.rotation.x = 0.12; usarCotovelo(m.bracoD, 0, 0.85 + k * 0.95); m.bracoE.rotation.z = 0.75; m.bracoE.rotation.x = -0.2; usarCotovelo(m.bracoE, 0, 0.8);
        usarCabeca(m, k > 0.75 ? -0.05 + Math.sin(tt * 9) * 0.08 : 0.08);
      } else if (p === 'pebolim') {                                    // as mãos nos varões, girando e puxando
        const w = Math.sin(tt * 7 + (A.ctLado || 0) * 2), w2 = Math.sin(tt * 5.3 + 1);
        m.bracoE.rotation.z = m.bracoD.rotation.z = 0.7; m.bracoE.rotation.x = 0.02 + w * 0.05; m.bracoD.rotation.x = -0.02 + w2 * 0.05; usarCotovelo(m.bracoE, 0, 0.75 + w * 0.15); usarCotovelo(m.bracoD, 0, 0.75 - w2 * 0.15); m.corpo.rotation.z = -0.1;   // as mãos nas manoplas, para fora da borda da mesa (sem chegar ao meio)
      }
    }

    // ================================================================ o quadro a quadro
    function bloqueado(c, nx, nz) {
      const sx = S(), A = c.A, perto = c.dest && Math.hypot(c.dest.x - A.x, c.dest.z - A.z) < 0.9;   // quem está parado no fim do caminho não trava (vai ficar do lado dele)
      for (const B of sx.npcs) { if (B === A || B.oculto || (B.sentado && B.tipo !== 'ctv') || (perto && !B.andando)) continue; const d = Math.hypot(nx - B.x, nz - B.z); if (d < 0.52 && d < Math.hypot(A.x - B.x, A.z - B.z) - 1e-4) return B; }
      const J = sx.jog; if (J && !J.sentado) { const d = Math.hypot(nx - J.x, nz - J.z); if (d < 0.55 && d < Math.hypot(A.x - J.x, A.z - J.z) - 1e-4) return J; }
      return null;
    }
    function obstaculos(c, B) {
      const L = [], sx = S(); if (B) L.push({ x: B.x, z: B.z, r: 0.6 });
      for (const o of sx.npcs) { if (o === c.A || o === B || o.oculto) continue; if (!o.andando && Math.hypot(o.x - c.A.x, o.z - c.A.z) < 3.5) L.push({ x: o.x, z: o.z, r: 0.5 }); }
      return L;
    }
    // anda pela rota (rota = lista de {x, z}); devolve true quando chega
    function andar(c, rota, dt, vel) {
      const A = c.A; if (!rota || !rota.length) { A.andando = false; return true; }
      const p = rota[0], dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz), st = vel * dt;
      if (d <= st) { A.x = p.x; A.z = p.z; rota.shift(); if (!rota.length) { A.andando = false; return true; } return false; }
      const nx = A.x + dx / d * st, nz = A.z + dz / d * st, B = c.fantasma > 0 ? null : bloqueado(c, nx, nz);
      if (B) {
        c.bloqPor = B.ctId || (B === S().jog ? 'jog' : B.tipo);
        const o = B.ctId ? V.cols.find((q) => q.A === B) : null;
        if (B.andando || B === S().jog || (o && (o.st === 'vai' || o.st === 'drill'))) {   // de frente com quem anda (ou está parado esperando passar): os dois dão um passo para a própria direita (como gente no corredor)
          const ux = dx / d, uz = dz / d, rx = -uz, rz = ux, cede = !o || o.i < c.i;   // numa passagem estreita, quem chegou depois (ou quem cruza com o jogador) também recua
          const cand = cede ? [[rx, rz], [(rx - ux) * 0.71, (rz - uz) * 0.71], [-ux, -uz]] : [[rx, rz]];
          for (const [vx, vz] of cand) { const sx = A.x + vx * st * 0.9, sz = A.z + vz * st * 0.9, [ci, cj] = celDe(sx, sz); if (livreEm(V.nav.livre, ci, cj) && Math.hypot(sx - B.x, sz - B.z) > Math.max(0.36, Math.hypot(A.x - B.x, A.z - B.z) - 0.01)) { A.x = sx; A.z = sz; A.andando = true; A.vel = vel; A.yawAlvo = Math.atan2(-dz, dx); c.trava += dt * 0.4; return false; } }
        }
        A.andando = false; c.trava += dt; c.tReplan -= dt; if (o && o.i < c.i && c.trava < 0.9) return false;   // quem chegou antes passa primeiro
        if (c.trava > 0.35 && c.tReplan <= 0 && c.dest && rota === c.rota && !V.replanQuadro) { V.replanQuadro = 1; c.tReplan = 1.0; const r = caminho(A.x, A.z, c.dest.x, c.dest.z, obstaculos(c, B)); if (r) { c.rota = r; } }
        if (c.trava > 7) { c.fantasma = 1.2; c.trava = 0; }                   // (nunca trava para sempre: passa de lado)
        return false;
      }
      if (c.fantasma > 0) c.fantasma -= dt;
      c.trava = Math.max(0, c.trava - dt * 2); A.x = nx; A.z = nz; A.yawAlvo = Math.atan2(-dz, dx); A.andando = true; A.vel = vel; return false;
    }
    function tickColega(c, dt) {
      const A = c.A; if (c.papo) { A.andando = false; if (c.voo) tickBola(c, dt); return; }
      if (c.st === 'vai') {
        c.tVai += dt;
        if (andar(c, c.rota, dt, c.encx ? 0.9 : c.e && c.e.tipo === 'sai' ? 1.55 : 1.45)) {
          const e = c.e;
          if (e && e.pos && !c.encx && Math.hypot(A.x - wx(e.pos[0]), A.z - e.pos[1]) > 0.12) { c.encx = true; c.rota = [{ x: wx(e.pos[0]), z: e.pos[1] }]; c.fantasma = 2.5; return; }   // o último passo para dentro do aparelho (sem desviar)
          c.rota = null; c.encx = false; chegou(c);
        }
        else if (c.tVai > 45) { soltar(c); tirarProps(c); c.carrega = false; c.ag = ['sai']; proxima(c); }   // (garantia: perdido demais, vai embora)
        return;
      }
      if (c.st === 'drill') { if (andar(c, c.rotaD, dt, A.vel)) { A.correndo = false; c.ida = !c.ida; if (!c.ida) { c.volta--; } if (c.volta <= 0 && c.ida) { A.yawAlvo = fy(SUL); c.e.dono = null; c.e = null; proxima(c); } else drill(c); } return; }
      if (c.st === 'chuta') {
        if (c.chT != null) { c.chT += dt; A.chuteT = c.chT; if (c.chT > 0.5) { c.chT = null; A.chuteT = -1; } }
        tickBola(c, dt);
        const fk = c.fk;
        if (fk && c.corre) {                                              // a corrida até a bola (3 m/s)
          const dx = fk.x - A.x, dz = fk.z - A.z, d = Math.hypot(dx, dz), st = 3.0 * dt; A.yawAlvo = fk.yaw; A.correndo = true; A.vel = 3.0;
          if (d <= st) { A.x = fk.x; A.z = fk.z; A.andando = false; A.correndo = false; c.corre = false; c.chutes--; chutar(c); c.recua = true; } else { A.x += dx / d * st; A.z += dz / d * st; A.andando = true; }
          return;
        }
        if (fk && c.recua && c.chT == null) {                             // depois do chute volta andando para trás da bola
          const dx = fk.tx - A.x, dz = fk.tz - A.z, d = Math.hypot(dx, dz), st = 1.2 * dt; A.vel = 1.2;
          if (d <= st) { A.x = fk.tx; A.z = fk.tz; A.andando = false; c.recua = false; A.yawAlvo = fk.yaw; } else { A.x += dx / d * st; A.z += dz / d * st; A.andando = true; A.yawAlvo = Math.atan2(-dz, dx); }
        }
        if (!c.voo && !c.recua && (c.tc -= dt) <= 0) { if (c.repor) { c.repor = false; bolaNoPe(c); c.tc = 0.7; } else if (fk && c.chutes > 0) c.corre = true; else if (!fk && c.chutes-- > 0) chutar(c); else { if (c.bola) c.bola.m.visible = false; c.bola = null; c.e.dono = null; c.e = null; proxima(c); } }
        return;
      }
      if (c.st === 'serve') { if ((c.t += dt) >= c.dur) { const id = pick(PRATOS_CT.slice(0, N_PRATOS[V.pl.P | 0])); darPrato(c, id); c.carrega = true; if (c.e.dono === c) c.e.dono = null; const a = assentoLivre('cadeira', c); if (!a) { tirarPrato(c); c.carrega = false; c.e = null; proxima(c); return; } c.assento = a; a.resv = c; c.e = { tipo: 'mesa', fake: true }; ir(c); } return; }
      if (c.st === 'fila') {                                              // com o prato vazio: espera um lugar livre nas lixeiras (ninguém se encaixa no mesmo ponto)
        c.t += dt; if ((c.tFila = (c.tFila || 0) - dt) > 0) return; c.tFila = 0.5; const L = livreEst('bandeja'); if (L.length) { const e = L[0]; e.dono = c; c.e = e; ir(c); } else if (c.t > 12) { tirarPrato(c); c.carrega = false; proxima(c); }
        return;
      }
      if (c.st === 'bandeja') { if ((c.t += dt) >= c.dur) { tirarPrato(c); c.carrega = false; if (c.e.dono === c) c.e.dono = null; c.e = null; proxima(c); } return; }
      if (c.st === 'espera') { c.tEsp += dt; const o = c.par; if (o && o.par === c && o.st === 'faz') comecarPar(c); else if (c.tEsp > (o ? 30 : 16)) { soltar(c); if (c.ag[0] !== 'sai' && Math.random() < 0.6) c.ag.unshift('sofa'); proxima(c); } return; }
      if (c.st === 'faz') {
        c.t += dt;
        if (c.e.tipo === 'esperaBanho' && (c.tFila -= dt) <= 0) { c.tFila = 0.5; const L = livreEst('banho'); if (L.length) { const nx = L[0]; if (c.e.dono === c) c.e.dono = null; c.e = nx; nx.dono = c; ir(c); return; } }   // (8.0.24) vagou um chuveiro: vai
        if (c.e.tipo === 'conversa') { const o = c.par; if (o) { A.yawAlvo = Math.atan2(-(o.A.z - A.z), o.A.x - A.x); c.tf = (c.tf || 0) - dt; if (c.tf <= 0) { c.tf = rnd(1.4, 3.2); A.fala = c.lado ? !o.A.fala : Math.random() < 0.55; } } }
        if (c.e.tipo === 'mesa') { const est = Math.min(3, Math.floor(c.t / c.dur * 4)); if (est !== c.estado) { c.estado = est; estadoPrato(c.pm, est); } if (est >= 3 && A.poseFn) { A.ctPose = null; A.poseFn = null; A.tipo = 'senta'; } }
        if (c.t >= c.dur) {
          const e = c.e;
          if (c.par && c.par.par === c && c.lado === 1) return;              // quem decide o fim da dupla é o primeiro
          if (e.tipo === 'mesa' && !livreEst('bandeja').length && (c.espBand = (c.espBand || 0) + 0.5) < 15) { c.t = c.dur - 0.5; return; }   // as lixeiras ocupadas: continua sentado (de pé no corredor entre as mesas ele travava quem passa)
          if (e.tipo === 'mesa') { const a = c.assento; c.espBand = 0; tirarGarfo(A); const id = c.prato; if (c.pm) { tirarPratoMesa(c.pm); c.pm = null; } A.sentado = false; if (a) { const q = api.pontoDeLevantar(a); A.x = q.x; A.z = q.z; a.ocupado = null; } c.assento = null; darPrato(c, id); estadoPrato({ m: c.pratoMao.pl, id }, 3); c.carrega = true; c.e = null; A.ctPose = 'leva'; A.poseFn = poseCT; c.st = 'fila'; c.t = 0; return; }
          if (e.tipo === 'sofa') { const a = c.assento; A.sentado = false; if (a) { const q = api.pontoDeLevantar(a); A.x = q.x; A.z = q.z; } }
          A.sentado = false; if (e.pos && e.ap && Math.hypot(e.pos[0] - e.ap[0], e.pos[1] - e.ap[1]) > 0.12) c.saindo = { x: wx(e.ap[0]), z: e.ap[1] };
          if (e.tipo === 'halter' && c.halt) { for (const m of c.halt) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); } c.halt = null; }
          if (e.tipo === 'banho') darToalha(c);
          const o = c.par; soltar(c); if (o) { o.par = null; soltar(o); proxima(o); }
          proxima(c);
        }
      }
    }
    function tick(dt) {
      if (!V.R || !V.nav) return; V.t += dt; V.replanQuadro = 0;
      const sx = S(); if (sx.conversas && sx.conversas.length && sx.conversas.some((q) => q.a.ctId || q.b.ctId)) sx.conversas = sx.conversas.filter((q) => !q.a.ctId && !q.b.ctId);   // o cidade junta em "conversa" quem entra sentado perto: aqui quem manda no rumo é o ctVida
      for (let i = V.cols.length - 1; i >= 0; i--) { const c = V.cols[i]; if (!c) continue; try { tickColega(c, dt); } catch (e) { if (!V.erro) { V.erro = true; console.warn('[CT] colega:', e); } tirarColega(c); } }   // de trás para a frente: quem sai da lista no meio não pula ninguém
      tickChuveiros(dt); if (V.gotas) tickGotas(dt); if (V.camTreino || V.cols.some((c) => c.oculto)) limparQuadroCT();
      if ((V.tChega -= dt) <= 0) { V.tChega = rnd(14, 26); if (V.cols.length < alvoGente()) novoColega(false); }
      if (V.jogPrato) { const P = V.jogPrato; if ((P.t -= dt) <= 0) { tirarPratoMesa(P.o); if (P.a && P.a.resv && !P.a.resv.nome) P.a.resv = null; V.jogPrato = null; } }
    }

    // ================================================================ (8.0.24, pedido do Herick) O BANHO DO JOGADOR NO VESTIÁRIO
    //   Ele usa um chuveiro LIVRE (são dois a partir do porte 1): com os dois ocupados, avisa. Anda até o boxe com a toalha na mão, entra,
    //   a cortina fecha, vapor e gotas, ele esfregando o cabelo (a mesma pose dos colegas), com a câmera de fora do boxe; depois sai
    //   devagar com a toalha. O chuveiro fica reservado para ele o tempo todo (V.JOG): quem chega com os dois ocupados espera lá fora.
    const JOG = { jog: true };
    function toalhaJog(on) { const J = S().jog; if (on && !J.ctToalha) J.ctToalha = malhaToalha(J); else if (!on && J.ctToalha) { if (J.ctToalha.parent) J.ctToalha.parent.remove(J.ctToalha); J.ctToalha.geometry.dispose(); J.ctToalha = null; } }
    function tickGotas(dt) { const Gt = V.gotas; for (const d of Gt.drops) { d.position.y -= 3.6 * dt; if (d.position.y < 1.0) { d.position.y = 2.1; d.position.x = Gt.xm + (Math.random() - 0.5) * 0.42; d.position.z = Gt.zm - 0.32 + Math.random() * 0.36; } } }
    function limparBanhoJog() {
      const Gt = V.gotas; if (Gt) { for (const d of Gt.drops) if (d.parent) d.parent.remove(d); if (Gt.drops[0]) Gt.drops[0].geometry.dispose(); V.gotas = null; }
      try { toalhaJog(false); } catch (e) { /* sem jogador */ }
    }
    async function banhoJog(eSel) {
      if (!V.R || !V.pl) return null; const sx = S(), J = sx.jog, chs = V.est.filter((e) => e.tipo === 'banho'); if (!chs.length) return null;
      const dAp = (e) => Math.hypot(wx(e.ap[0]) - J.x, e.ap[1] - J.z), L = (eSel ? [eSel] : chs).filter((e) => !e.dono).sort((a, b) => dAp(a) - dAp(b));   // (8.0.27) o chuveiro escolhido (ocupado: não entra)
      if (!L.length) return 'ocupado';
      const e = L[0], xm = wx(e.pos[0]), zm = e.pos[1], pf0 = J.poseFn; e.dono = JOG;
      try {
        sx.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (x) { /* nada */ }
        toalhaJog(true); await andarJog(wx(e.ap[0]), e.ap[1], 1.9); await api.andar(J, [[xm, zm]], 1.0);
        await api.preto(true, 260);
        toalhaJog(false); J.x = xm; J.z = zm; J.yaw = J.yawAlvo = fy(SUL); J.andando = false; J.ctPose = 'banho'; J.tCT = 0; J.poseFn = poseCT; cortina(e.ch, true);
        const G = new api.Geo(); G.box(0.025, 0.15, 0.025, '#a8dcff', 0, 0, 0); const d0 = G.malha(api.MAT), drops = [];
        for (let i = 0; i < 14; i++) { const d = i ? d0.clone() : d0; d.position.set(xm + (Math.random() - 0.5) * 0.42, 1.0 + Math.random() * 1.1, zm - 0.32 + Math.random() * 0.36); V.R.grupo.add(d); drops.push(d); }
        V.gotas = { drops, xm, zm };
        api.camCena({ px: xm + s() * 1.0, py: 2.55, pz: zm + 2.75, tx: xm, ty: 1.45, tz: zm - 0.05 });
        await api.esperar(120); await api.preto(false, 260);
        await api.esperar(4600);
        await api.preto(true, 260);
        limparBanhoJog(); cortina(e.ch, false); J.poseFn = pf0; J.ctPose = null; api.camCena(null); toalhaJog(true);
        /* (8.0.48, pedido do Herick) o banho não pula mais 15 min do relógio: a cena já leva o tempo dela */
        await api.esperar(100); await api.preto(false, 260);
        await api.andar(J, [[wx(e.ap[0]), e.ap[1]]], 1.1); await api.esperar(900);
        return true;
      } finally { if (e.dono === JOG) e.dono = null; limparBanhoJog(); if (J.ctPose === 'banho') { J.poseFn = pf0; J.ctPose = null; } cortina(e.ch, false); }
    }

    // ================================================================ (8.0.24, pedido do Herick) A ACADEMIA DO CT DE VERDADE: o minijogo da Pulso nos aparelhos daqui
    //   Esteira, bicicleta, supino (a barra é peça solta), rosca (o par de halteres do meio do rack) e abdominal (no terceiro colchonete).
    //   Quem estava no aparelho termina e sai; o aparelho fica marcado para ele (JOG) até o fim. A câmera de cada um fica dentro da academia.
    function montarAcademia() {
      const p = V.pl, Q = {}, ms = (V.acadM = []), mk = (fn) => { const G = new api.Geo(); fn(G); const m = G.malha(api.MAT); V.R.grupo.add(m); ms.push(m); return m; };
      const cam = (px, py, pz, tx, ty, tz) => ({ px: wx(px), py, pz, tx: wx(tx), ty, tz });
      p.esteiras.forEach((e0, i) => { Q[i ? 'esteira' + i : 'esteira'] = { tipo: 'esteira', x: wx(e0[0]), z: e0[1], y: 0.22, yaw: NORTE, ap: { x: wx(e0[0]), z: e0[1] + 1.35 }, est: 'esteira' + i, cam: cam(e0[0] - 0.9, 3.0, e0[1] + 3.4, e0[0] - 0.05, 0.85, e0[1] - 0.1) }; });   // (8.0.27) todas as esteiras (cada uma com o rótulo dela; ocupada, não deixa)
      const bk = p.bike; Q.bicicleta = { tipo: 'bicicleta', x: wx(bk[0]), z: bk[1] + 0.2, h: 0.92, yaw: NORTE, guidao: { y: 1.02, z: bk[1] - 0.3 },   /* (8.0.32) a bicicleta do CT tem as medidas da da Pulso: o selim a 0,92 m e o guidão a 1,02 m */ ap: { x: wx(bk[0] + 0.72), z: bk[1] + 0.3 }, est: 'bike', cam: cam(bk[0] + 2.2, 2.8, bk[1] - 2.3, bk[0] - 0.1, 0.85, bk[1] + 0.15) };   // (da frente e do lado leste, entre a bicicleta e a parede do vestiário)
      if (p.sup) {
        const [sx, sz] = p.sup, rack = { x: wx(sx), y: 1.175, z: sz - 0.5 };
        const barra = mk((G) => { G.box(0.05, 0.05, 1.5, '#c9ced4', 0, -0.025, 0); for (const k of [-1, 1]) { G.box(0.4, 0.4, 0.06, k < 0 ? '#c8352b' : '#2a64b8', 0, -0.2, k * 0.6); G.box(0.32, 0.32, 0.05, '#1c1c1f', 0, -0.16, k * 0.66); } });
        barra.rotation.y = Math.PI / 2; barra.position.set(rack.x, rack.y, rack.z);
        Q.supino = { tipo: 'supino', x: wx(sx), z: sz - 0.32, banco: 0.5, yaw: SUL, barra, rack, ap: { x: wx(sx + 1.1), z: sz + 0.3 }, yawSai: fy(LESTE),   /* (8.0.32) chega e sai pelo leste, no meio do banco: na ponta sul ele ficava preso entre o banco e a parede */ cam: cam(sx + 1.7, 3.0, sz + 1.15, sx, 0.55, sz - 0.35) };
      }
      const [rx, rz] = p.rack, base = [{ x: wx(rx + 0.05), y: 0.96, z: rz - 0.12 }, { x: wx(rx + 0.05), y: 0.96, z: rz + 0.12 }];
      const halt = base.map((b) => { const m = mk((G) => { G.box(0.05, 0.05, 0.3, '#c9ced4', 0, 0, 0); for (const k of [-1, 1]) G.box(0.12, 0.12, 0.07, '#1c1c1f', 0, 0, k * 0.15); }); m.position.set(b.x, b.y, b.z); m.rotation.y = Math.PI / 2; return m; });
      Q.rosca = { tipo: 'rosca', x: wx(rx + 0.85), z: rz - 0.25, yaw: fy(LESTE), halt, base, ap: { x: wx(rx + 0.85), z: rz - 1.15 }, yawSai: fy(LESTE), est: 'rack',   /* (8.0.27) chega e sai pelo norte: pelo leste caía dentro do supino */ cam: cam(rx + 2.7, 1.9, rz - 1.7, rx + 0.8, 1.0, rz - 0.3) };   // (8.0.27) a rosca 25 cm para o norte: o braço de fora encostava no anilho do supino   // (do nordeste: o suporte do supino fica fora da linha)
      if (p.tapetes) { const mx = p.x0 + 2.2, mz = p.z0 + 1.2; Q.abdominal = { tipo: 'abdominal', x: wx(mx), y: 0.016, z: mz - 0.05, yaw: SUL, ap: { x: wx(mx), z: mz + 1.1 }, cam: cam(mx + 0.4, 2.8, mz + 2.6, mx, 0.3, mz - 0.25) }; }
      V.acad = Q; V.fnAcad = {}; for (const tp in Q) V.fnAcad[tp] = C.acao(() => treinoAcad(tp));
    }
    // (8.0.27) o aparelho está com um colega (a estação dele tem dono que não é o jogador)? A esteira também olha se tem alguém em cima
    function ocupadoAcad(q) { const e = q.est && V.est.find((x) => x.k === q.est); return !!(e && e.dono && e.dono !== JOG); }
    function desmontarAcademia() { for (const m of V.acadM || []) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); } V.acadM = []; V.acad = null; V.fnAcad = null; }
    // durante o treino, quem passa perto da câmera, na frente dela ou colado nele some até sair dali (o mesmo da Pulso)
    function esconderCol(c, some) { const A = c.A, ms = S().meus; c.oculto = some; if (ms) { if (some) ms.delete(A.m); else ms.add(A.m); } A.m.raiz.visible = !some; if (A.blob) A.blob.visible = !some; }
    function limparQuadroCT() {
      const cm = V.camTreino, J = S().jog;
      for (const c of V.cols) {
        let some = false;
        if (cm) { const A = c.A, vx = cm.tx - cm.px, vz = cm.tz - cm.pz, n2 = vx * vx + vz * vz || 1, ax = A.x - cm.px, az = A.z - cm.pz, u = Math.max(0, Math.min(1, (ax * vx + az * vz) / n2)), d = Math.hypot(ax - vx * u, az - vz * u); some = d < 0.75 || Math.hypot(ax, az) < 1.6 || (Math.hypot(ax, az) < 2.8 && ax * vx + az * vz > 0) || Math.hypot(A.x - J.x, A.z - J.z) < 1.0; }
        if (!!c.oculto !== some) esconderCol(c, some);
      }
    }
    function liberarEst(k) {                                             // quem estava (ou ia) naquele aparelho termina e sai
      const e = V.est.find((x) => x.k === k); if (!e) return null;
      const c = e.dono; if (c && c !== JOG) {
        const A = c.A; soltar(c); tirarProps(c); A.poseFn = null; A.ctPose = null; A.sentado = false; A.andando = false; A.correndo = false; A.tipo = 'ctv';
        if (e.ap) { A.x = wx(e.ap[0]); A.z = e.ap[1] + 0.25; } c.rota = null; c.encx = false; proxima(c);
      }
      e.dono = JOG; return e;
    }
    async function treinoAcad(tp) {
      const q = V.acad && V.acad[tp], AC = C.M && C.M.acad; if (!q) return;
      if (!AC || !AC.treinarFora) { if (C.treinoGeral) await C.treinoGeral(); return; }
      if (ocupadoAcad(q)) return;                                        // (8.0.27, pedido do Herick) alguém usando o aparelho: espera ele terminar
      const J = S().jog; await andarJog(q.ap.x, q.ap.z, 1.9); if (ocupadoAcad(q)) return; const es = [], solta = () => { for (const e of es) if (e.dono === JOG) e.dono = null; es.length = 0; };
      try { await AC.treinarFora(q.tipo, q, { R: V.R, k: 0.6, h: 0.75, cam: q.cam, antes: () => { V.camTreino = q.cam; { const e = q.est && V.est.find((x) => x.k === q.est); if (e && !e.dono) { e.dono = JOG; es.push(e); } } J.x = q.x; J.z = q.z; limparQuadroCT(); }, depois: () => { V.camTreino = null; limparQuadroCT(); solta(); } }); } finally { V.camTreino = null; limparQuadroCT(); solta(); }
    }
    function alvosAcad(v) {
      const Q = V.acad, AC = C.M && C.M.acad; if (!Q) return; const J = S().jog;
      if (!AC || !AC.rotuloFora) { if (J.z < -1.2 && Math.abs(J.x - wx(V.pl.x0 + 2)) < 3.5) v.push({ x: wx(V.pl.L - 1.2), z: V.pl.z0 + 2.7, r: 1.6, y: 2.0, txt: T(TX.acadGeral), fn: V.fnGeral || (V.fnGeral = C.acao(() => C.treinoGeral && C.treinoGeral())) }); return; }
      for (const tp in Q) { const q = Q[tp]; if (Math.abs(J.x - q.ap.x) > 1.6 || Math.abs(J.z - q.ap.z) > 1.6) continue; const oc = ocupadoAcad(q); v.push({ x: q.ap.x, z: q.ap.z, r: 1.0, y: 2.0, txt: oc ? AC.rotuloFora(q.tipo).split(' · ')[0] + ' · ' + T(TX.ocupado) : AC.rotuloFora(q.tipo), fn: oc ? V.fnNada || (V.fnNada = async () => {}) : V.fnAcad[tp], pri: !oc }); }
      // (8.0.27) os chuveiros: cada um com o rótulo dele (ocupado quando um colega está lá)
      for (const e of V.est) { if (e.tipo !== 'banho') continue; const ax = wx(e.ap[0]), az = e.ap[1]; if (Math.abs(J.x - ax) > 1.6 || Math.abs(J.z - az) > 1.6) continue; const oc = !!e.dono && e.dono !== JOG;
        v.push({ x: ax, z: az, r: 0.9, y: 2.0, txt: oc ? T(TX.banhoL) + ' · ' + T(TX.ocupado) : T(TX.banhoL), fn: oc ? V.fnNada || (V.fnNada = async () => {}) : (e.fnB || (e.fnB = C.acao(() => (C.banho ? C.banho(e) : banhoJog(e))))) }); }
    }

    // ================================================================ ENTRAR E SAIR
    function entrou(R) {
      if (!V.pl) return; V.R = R; V.cols = []; V.t = 0; V.seq = 0; V.tChega = rnd(6, 12); V.res = null; V.foram = {}; V.pool = []; V.pratosMesa = []; V.bolas = {};
      try { V.res = C.SB() && C.SB().resenha ? C.SB().resenha() : null; } catch (e) { V.res = null; }
      montarNav(R); montarEstacoes(); montarChuveiros(); try { montarAcademia(); } catch (e) { console.warn('[CT] academia:', e); V.acad = null; }
      R.alvosVivos = alvosVivos;
      const n = Math.max(0, alvoGente() - 1); for (let i = 0; i < n; i++) novoColega(true);
      if (alvoGente() > 0) for (let i = 0; i < 3; i++) novoColega('pool');   // os corpos de quem chega depois
    }
    function saiu() {
      for (const c of V.cols.slice()) { soltar(c); tirarProps(c); const sx = S(); if (sx && sx.falantesExtra) delete sx.falantesExtra[c.id]; }
      V.cols = []; for (const o of V.pratosMesa.slice()) tirarPratoMesa(o); V.pratosMesa = []; V.jogPrato = null;
      for (const k in V.bolas) { const b = V.bolas[k]; if (b.parent) b.parent.remove(b); b.geometry.dispose(); if (b.material.map) b.material.map.dispose(); b.material.dispose(); } V.bolas = {};
      for (const ch of V.chuv) { if (ch.m.parent) ch.m.parent.remove(ch.m); ch.m.geometry.dispose(); for (const v of ch.vap) { if (v.sp.parent) v.sp.parent.remove(v.sp); v.sp.material.dispose(); } } V.chuv = [];
      if (V.txVapor) { V.txVapor.dispose(); V.txVapor = null; }
      for (const tx of V.tex.values()) tx.dispose(); V.tex.clear();
      limparBanhoJog(); desmontarAcademia(); fecharPainel(); V.R = null; V.nav = null; V.pl = null;
    }

    // ================================================================ AS FALAS (o resumo do serieb vira frase)
    function linhaColega(c) {
      const FM = window.FutebolJS._festasMetro, fst = FM ? FM.colega() : null; if (fst && fst !== V.ultLinha[c.nome]) { V.ultLinha[c.nome] = fst; return fst; }   // (8.11.0) o feriado do país (festasMetro.js)
      const R = V.res, nomeJ = '', L = [];
      const add = (peso, lista, ...a) => { if (lista && lista.length) L.push([peso, lista, a]); };
      if (R) {
        const H = R.hist || [], u = H[H.length - 1];
        if (u) {
          const v = u.pen ? u.pen[0] > u.pen[1] : u.nos > u.eles, e = !u.pen && u.nos === u.eles;
          add(3, u.classico && v ? F.classicoV : u.classico && !v && !e ? F.classicoD : v ? F.venceu : e ? F.empatou : F.perdeu, u.adv, u.nos, u.eles);
          const GC = souGoleiro() && window.GoleiroVida ? window.GoleiroVida.CT : null;   // (8.14.0) o que se fala de um goleiro
          if (GC && u.jogou) { if (u.pd > 0) add(4, GC.pen, u.adv); if (u.eles === 0) add(3, GC.zero, u.adv); if (u.df >= 6) add(3, GC.muitas, u.adv); if (u.eles >= 3) add(3, GC.dor, u.adv); const zs = (R.est && R.est.sg) | 0; if (zs >= 3) add(1, GC.total, zs); }
          if (u.jogou && u.g > 0) add(3, F.seuGol, u.adv); else if (u.jogou && u.a > 0) add(2, F.suaAss, u.adv); else if (u.jogou && u.nota >= 7.5) add(2, F.suaNota, u.adv);
          if (u.pen) add(2, F.penaltis, u.adv);
        }
        const ant = H.slice(0, -1).filter((h) => h.nos - h.eles >= 3); if (ant.length) { const h = pick(ant); add(1, F.lembra, h.adv, h.nos, h.eles); }
        const pen = H.slice(0, -1).filter((h) => h.pen); if (pen.length) add(1, F.penaltis, pick(pen).adv);
        if (R.prox) { const p = R.prox; if (p.classico) add(3, F.proxClassico, p.adv); else if (p.comp && !/Brasileir/.test(p.comp)) add(2, F.proxCopa, p.adv, p.comp.split(' · ')[0]); else add(2, p.casa ? F.proxCasa : F.proxFora, p.adv); }
        if (!R.jogos) add(1, F.inicio); else if (R.liderNos) add(2, F.lider, R.pts); else if (R.pos > R.n20 - 4) add(2, F.zona, R.pos); else { add(1, R.pos <= 4 ? F.g4 : F.meio, R.pos, R.pts); add(1, F.outroLider, R.lider, R.ptsLider); }
        if (R.rivais && R.rivais.length) add(1, F.rival, pick(R.rivais));
        if (R.titulos && R.titulos.length) { const ti = pick(R.titulos); add(1, F.taca, ti.nome, ti.n); } else add(1, F.semTaca);
        const g = (R.est && R.est.g) | 0; if (g === 1) add(1, F.gol1); else if (g > 1) add(1, F.gols, g); if (!((R.est && R.est.j) | 0)) add(2, F.estreia);
      }
      add(1, C.FALAS || []);
      const ult = V.ultLinha[c.nome]; let tent = 0, txt = '';
      do {
        let tot = 0; for (const q of L) tot += q[0]; let r = Math.random() * tot, esc = L[0];
        for (const q of L) { r -= q[0]; if (r <= 0) { esc = q; break; } }
        txt = t(pick(esc[1]), ...esc[2]);
      } while (txt === ult && ++tent < 6);
      V.ultLinha[c.nome] = txt; void nomeJ; return txt;
    }
    function duoDe() {
      const R = V.res, L = [];
      if (R) {
        const H = R.hist || [], u = H[H.length - 1];
        if (u) { const v = u.pen ? u.pen[0] > u.pen[1] : u.nos > u.eles; L.push([DUO.ultimo, [u.adv, u.nos, u.eles], v]); }
        if (R.prox) L.push([DUO.prox, [R.prox.adv], Math.random() < 0.5]);
        if (R.jogos) L.push([DUO.tabela, [R.pos], R.pos <= 6]);
        if (R.rivais && R.rivais.length) L.push([DUO.rival, [pick(R.rivais)], true]);
      }
      L.push([DUO.comida, [], true], [DUO.taca, [], true]);
      return pick(L);
    }

    // ---- as ações que andam junto com os colegas (o sala() do metropole pergunta R.alvosVivos)
    function alvosVivos(v) {
      const sx = S(); if (!sx || sx.modo !== 'livre') return;
      alvosAcad(v);
      const q = (V.qAlvo = (V.qAlvo | 0) + 1);
      for (const c of V.cols) {
        if (c.papo || c.vistoQ === q) continue; const A = c.A;
        if (c.st === 'faz' && c.par && c.par.st === 'faz' && c.e.tipo === 'conversa') { const o = c.par; o.vistoQ = q; const a0 = c.lado ? o : c, b0 = c.lado ? c : o; a0.fnDuo = a0.fnDuo || C.acao(() => resenhaDupla(a0, a0.par || b0)); v.push({ x: (A.x + o.A.x) / 2, z: (A.z + o.A.z) / 2 + 0.55, r: 1.2, txt: T(TX.resenha), y: 2.4, fn: a0.fnDuo }); continue; }
        if (c.st !== 'faz' && c.st !== 'chuta' && c.st !== 'espera') continue;
        const e = c.e; if (!e) continue;
        let ax = A.x, az = A.z + 0.75; if (e.tipo === 'banho') continue; if (e.tipo === 'esteira') az = A.z + 1.2; if (e.tipo === 'falta' || e.tipo === 'passe') az = A.z + 0.8;
        c.fnFala = c.fnFala || C.acao(() => falarCom(c)); c.txtFala = c.txtFala || t(TX.falar, c.nome);
        v.push({ x: ax, z: az, r: 1.0, txt: c.txtFala, y: 2.4, fn: c.fnFala });
      }
    }
    async function falarCom(c) {
      if (!V.cols.includes(c)) return; const A = c.A, J = S().jog; c.papo = true;
      const vira = !A.sentado && (!c.e || ['conversa', 'pebolim', 'banco', 'falta', 'passe', 'halter', 'alonga'].includes(c.e.tipo) || c.st === 'espera'), yaw0 = A.yawAlvo;
      if (vira) A.yawAlvo = Math.atan2(-(J.z - A.z), J.x - A.x);
      const pose0 = A.ctPose; if (c.e && (c.e.tipo === 'halter' || c.e.tipo === 'alonga' || c.e.tipo === 'pebolim')) A.ctPose = null;
      const tipo0 = A.tipo, st0 = c.st, e0 = c.e; if (A.tipo === 'senta') A.tipo = 'ctv';
      try { await api.fala(c.id, linhaColega(c)); } catch (e) { /* sem fala */ }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      if (V.cols.includes(c)) { c.papo = false; if (c.st === st0 && c.e === e0) { A.ctPose = pose0; A.tipo = tipo0; if (vira) A.yawAlvo = yaw0; } }
    }
    async function resenhaDupla(a, b) {
      if (!V.cols.includes(a) || !V.cols.includes(b)) return; a.papo = b.papo = true; a.A.fala = b.A.fala = false;
      const [d, arg, bom] = duoDe();
      try {
        await api.fala(a.id, t(CHEGA)); await api.fala(a.id, t(d[0], ...arg)); await api.fala(b.id, t(bom ? d[1] : d[2], ...arg));
      } catch (e) { /* sem fala */ }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
      a.papo = b.papo = false;
    }

    // ================================================================ O PAINEL (troféus e cardápio): o mesmo visual dos cartões da cidade grande
    function estiloPainel() {
      if (document.getElementById('ctPst')) return; const st = document.createElement('style'); st.id = 'ctPst';
      st.textContent = '#ctP{position:fixed;inset:0;z-index:18;display:flex;flex-direction:column;background:rgba(8,10,16,.66);padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));box-sizing:border-box;font:600 13px/1.35 var(--font-body,sans-serif);color:#f4f4ec}'
        + '#ctP .cx{margin:auto;background:#14202e;border:3px solid #f2c230;width:min(640px,100%);max-height:100%;min-height:0;display:flex;flex-direction:column;box-sizing:border-box;box-shadow:0 6px 0 rgba(0,0,0,.45)}'
        + '#ctP .tp{display:flex;align-items:center;gap:10px;padding:8px 10px;border-bottom:2px solid #2c4460;flex:none}#ctP .tp canvas{image-rendering:pixelated;width:40px;height:40px;flex:none;background:#2c4460;border:2px solid #3c5a7c;box-sizing:border-box}#ctP .tp div{flex:1;min-width:0}#ctP .tp button{flex:none}'
        + '#ctP h3{margin:0;font:700 15px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}#ctP .sub{margin:2px 0 0;font:600 12px/1.3 var(--font-body,sans-serif);color:#c9d4de;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
        + '#ctP .corpo{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#3c5a7c transparent;padding:10px;display:flex;flex-direction:column;gap:8px}'
        + '#ctP .nums{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#ctP .nums div{background:#1c2c3e;border:2px solid #2c4460;padding:6px 4px;text-align:center}#ctP .nums b{display:block;font:700 18px/1.1 var(--font-display,monospace);color:#f2c230}#ctP .nums span{font:600 12px/1.2 var(--font-body,sans-serif);color:#c9d4de}'
        + '#ctP h4{margin:4px 0 0;font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.08em;text-transform:uppercase;color:#8fb8dc}'
        + '#ctP .tit{display:flex;align-items:center;gap:10px;background:#1c2c3e;border:2px solid #2c4460;padding:6px 8px}#ctP .tit canvas{image-rendering:pixelated;flex:none}#ctP .tit div{flex:1;min-width:0}#ctP .tit b{display:block;font:700 13px/1.25 var(--font-display,monospace)}#ctP .tit span{font:600 12px/1.2 var(--font-body,sans-serif);color:#c9d4de}#ctP .tit em{font:700 12px/1 var(--font-display,monospace);font-style:normal;background:#f2c230;color:#14202e;padding:4px 6px;white-space:nowrap}'
        + '#ctP .vazio{background:#1c2c3e;border:2px dashed #3c5a7c;padding:12px;text-align:center;color:#c9d4de}#ctP .rod{margin:0;font:600 12px/1.35 var(--font-body,sans-serif);color:#c9d4de}'
        + '#ctP .pratos{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}#ctP .pr{display:flex;flex-direction:column;align-items:center;gap:4px;background:#1c2c3e;border:2px solid #2c4460;padding:8px 6px 6px;text-align:center}#ctP .pr canvas{image-rendering:pixelated;width:80px;height:80px}'
        + '#ctP .pr b{font:700 12px/1.25 var(--font-display,monospace)}#ctP .tags{display:flex;flex-wrap:wrap;gap:4px;justify-content:center}#ctP .tags i{font:700 12px/1 var(--font-display,monospace);font-style:normal;padding:4px 6px;background:#2a5a3a;color:#e8f4e8}#ctP .tags i.e{background:#6a4a1a;color:#fff0d0}#ctP .tags i.p{background:#2e4a68;color:#e2eefa}'
        + '#ctP .pr button{width:100%;margin-top:auto}#ctP button{font:700 13px/1.2 var(--font-display,monospace);min-height:44px;padding:6px 10px;background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer}#ctP button.pri,#ctP .pr button:hover,#ctP .pr button:focus-visible{background:#f2c230;color:#14202e;border-color:#b88a10}#ctP button:focus-visible{outline:2px solid #f4f4ec;outline-offset:1px}'
        + '@media (min-width:620px) and (min-height:461px){#ctP .pratos{grid-template-columns:repeat(4,1fr)}}'
        + '@media (max-height:460px){#ctP .tp{padding:6px 10px}#ctP .tp canvas{width:32px;height:32px}#ctP .nums b{font-size:15px}#ctP .tit canvas{width:36px!important;height:36px!important}'
        + '#ctP .pratos{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}#ctP .pr{display:grid;grid-template-columns:56px 1fr 96px;grid-template-rows:auto 1fr;column-gap:8px;row-gap:4px;align-items:center;text-align:left;padding:6px}'
        + '#ctP .pr canvas{grid-row:1/3;width:56px;height:56px}#ctP .pr b{grid-column:2}#ctP .pr .tags{grid-column:2;justify-content:flex-start}#ctP .pr button{grid-column:3;grid-row:1/3;margin:0}}';
      document.head.appendChild(st);
    }
    function fecharPainel() { const el = document.getElementById('ctP'); if (el) el.remove(); if (V.tecla) { document.removeEventListener('keydown', V.tecla); V.tecla = null; } if (V.painel) { const f = V.painel; V.painel = null; f(-1); } }
    function abrirPainel(html, monta) {
      estiloPainel(); fecharPainel();
      return new Promise((ok) => {
        const el = document.createElement('div'); el.id = 'ctP'; el.innerHTML = html; (document.getElementById('raizJogo') || document.body).appendChild(el); V.painel = ok;   // na mesma raiz do #mtCard e do #pmP
        const tecla = (e) => { if (e.key === 'Escape') { e.preventDefault(); fim(-1); } };
        const fim = (r) => { V.painel = null; document.removeEventListener('keydown', tecla); el.remove(); ok(r); };
        document.addEventListener('keydown', tecla); V.tecla = tecla;
        el.addEventListener('pointerdown', (e) => { if (e.target === el) fim(-1); });
        monta(el, fim); const b0 = el.querySelector('.corpo button, [data-f]'); try { if (b0) b0.focus({ preventScroll: true }); } catch (e) { /* sem foco */ }
      });
    }
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function escudoCanvas(el) {
      const cv = el.querySelector('.tp canvas'); if (!cv) return; const g = cv.getContext('2d'), p = V.pl;
      let emb = null; try { emb = C.SB() && C.SB().emblema ? C.SB().emblema() : null; } catch (e) { emb = null; }
      if (emb && typeof desenharEmblema === 'function') { try { desenharEmblema(g, 0, 0, 20, 20, emb); return; } catch (e) { /* o escudo simples */ } }
      g.fillStyle = p ? p.c1 : '#c8202e'; g.beginPath(); g.moveTo(1, 1); g.lineTo(19, 1); g.lineTo(19, 11); g.lineTo(10, 19); g.lineTo(1, 11); g.fill();
    }
    async function painelTrofeus() {
      let R = null; try { R = C.SB() && C.SB().resenha ? C.SB().resenha() : null; } catch (e) { R = null; }
      const p = V.pl || {}, nome = (R && R.clube) || p.nomeClube || 'CT', tits = (R && R.titulos) || [], est = (R && R.est) || {};
      const nums = [[tits.length, T(TX.nTit)], [est.j | 0, T(TX.nJog)], [est.g | 0, T(TX.nGol)], [est.a | 0, T(TX.nAss)]].map(([n, l]) => '<div><b>' + n + '</b><span>' + esc(l) + '</span></div>').join('');
      const lista = tits.length ? tits.slice().sort((a, b) => b.n - a.n).map((x, i) => '<div class="tit"><canvas data-i="' + i + '" data-c="' + x.c + '" width="24" height="24" style="width:48px;height:48px"></canvas><div><b>' + esc(x.nome) + '</b><span>' + esc(t(TX.temporada, x.n)) + '</span></div>' + (x.agora ? '<em>' + esc(T(TX.agora)) + '</em>' : '') + '</div>').join('') : '<div class="vazio">' + esc(t(TX.vazio, nome)) + '</div>';
      const camp = R && R.jogos ? '<p class="rod">' + esc(t(TX.campanha, R.pos, (C.info && C.info() && C.info().liga) || 'Brasileirão ' + R.div, R.pts, R.jogos)) + '</p>' : '';
      const hist = '<p class="rod">' + esc(t(TX.historia, p.nHist | 0)) + '</p>';
      const html = '<div class="cx" role="dialog" aria-modal="true" aria-labelledby="ctPt"><div class="tp"><canvas width="20" height="20"></canvas><div><h3 id="ctPt">' + esc(T(TX.salaTit)) + '</h3><p class="sub">' + esc(nome) + '</p></div><button class="pri" data-f>' + esc(T(TX.fechar)) + '</button></div>'
        + '<div class="corpo"><div class="nums">' + nums + '</div><h4>' + esc(T(TX.nossos)) + '</h4>' + lista + camp + hist + '</div></div>';
      await abrirPainel(html, (el, fim) => {
        escudoCanvas(el); el.querySelectorAll('.tit canvas').forEach((cv) => pintarTaca(cv.getContext('2d'), cv.dataset.c, 0, 0, 1));
        el.querySelector('[data-f]').onclick = () => fim(0);
      });
    }

    // ---- o cardápio do refeitório (cartões com o prato) e a cena de comer
    function pratoInfo(id) { const L = (V.RS && V.RS.PRATOS) || []; return L.find((q) => q.id === id) || null; }
    async function cardapio() {
      const P = V.pl ? V.pl.P | 0 : 0;
      if (!V.RS || !V.RS.PRATOS || !V.pl || !V.nav) return C.fallbackCardapio ? C.fallbackCardapio(P) : null;   // (o módulo chegou depois da montagem do CT: o cardápio antigo)
      const ids = PRATOS_CT.slice(0, N_PRATOS[P]).filter((id) => pratoInfo(id));
      const cards = ids.map((id, i) => { const q = pratoInfo(id), tags = [];
        if (q.saude >= 2 || q.saudavel) tags.push('<i>' + esc(T(TX.tSaud)) + '</i>'); if (PROTEINA[id]) tags.push('<i class="p">' + esc(T(TX.tProt)) + '</i>');
        if (q.tipo === 'sobremesa') tags.push('<i class="e">' + esc(T(TX.tDoce)) + '</i>'); else tags.push(q.enche >= 2 ? '<i class="e">' + esc(T(TX.tEnche)) + '</i>' : '<i class="p">' + esc(T(TX.tLeve)) + '</i>');
        return '<div class="pr"><canvas data-id="' + id + '" width="40" height="40"></canvas><b>' + esc(T(q.nome)) + '</b><div class="tags">' + tags.join('') + '</div><button data-i="' + i + '">' + esc(T(TX.comerB)) + '</button></div>'; }).join('');
      const html = '<div class="cx" role="dialog" aria-modal="true" aria-labelledby="ctPt"><div class="tp"><canvas width="20" height="20"></canvas><div><h3 id="ctPt">' + esc(T(TX.cardTit)) + '</h3><p class="sub">' + esc(T(TX.cardSub)) + '</p></div><button data-f>' + esc(T(TX.agoraNao)) + '</button></div>'
        + '<div class="corpo"><div class="pratos">' + cards + '</div></div></div>';
      const r = await abrirPainel(html, (el, fim) => {
        escudoCanvas(el); el.querySelectorAll('.pr canvas').forEach((cv) => { try { cv.getContext('2d').drawImage(V.RS.canvasPrato(cv.dataset.id, 0, null), 0, 0); } catch (e) { /* sem desenho */ } });
        el.querySelectorAll('.pr button').forEach((b) => { b.onclick = () => fim(+b.dataset.i); }); el.querySelector('[data-f]').onclick = () => fim(-1);
      });
      if (r < 0 || r >= ids.length) return;
      await cenaComer(pratoInfo(ids[r]));
    }
    async function andarJog(x, z, vel) { const J = S().jog, r = V.nav ? caminho(J.x, J.z, x, z) : null; await api.andar(J, (r || [{ x, z }]).map((p) => [p.x, p.z]), vel || 2.0); }
    async function cenaComer(q) {
      const J = S().jog, p = V.pl, jc = { A: J }, at = S().falantesExtra && S().falantesExtra.mtAt ? S().falantesExtra.mtAt.A : null;
      try {
        const bx = wx(p.bufe.x + 0.62), bz = (p.bufe.z0 + p.bufe.z1) / 2;
        await andarJog(bx, bz, 2.2); J.yawAlvo = fy(OESTE); await api.esperar(250);
        if (at) { at.ctPose = 'serve'; at.poseFn = poseCT; }
        try { await api.fala('mtAt', T(TX.bomApetite)); } catch (e) { /* sem fala */ } try { Dialogo.esconder(); } catch (e) { /* nada */ }
        if (at) { at.poseFn = null; at.ctPose = null; }
        darPrato(jc, q.id); J.ctPose = 'leva'; J.poseFn = poseCT; await api.esperar(300);
        const a = assentoLivre('cadeira', { A: J });
        let pm = null;
        if (a) { a.resv = jc; const pt = api.pontoDeLevantar(a); await andarJog(pt.x, pt.z, 2.0); a.resv = null; if (!a.ocupado) { await api.sentar(a); tirarPrato(jc); pm = pratoMesa(a, q.id, 0); } }
        if (!pm) { try { await api.fala('jog', T(TX.semMesa)); } catch (e) { /* sem fala */ } try { Dialogo.esconder(); } catch (e) { /* nada */ } }
        darGarfo(J); J.ctPose = pm ? 'come' : 'leva'; J.poseFn = poseCT;
        for (let e = 1; e <= 3; e++) { await api.esperar(2300); if (pm) estadoPrato(pm, e); else if (jc.pratoMao) estadoPrato({ m: jc.pratoMao.pl, id: q.id }, e); }
        tirarGarfo(J); J.poseFn = null; J.ctPose = null; tirarPrato(jc);
        if (pm) { V.jogPrato = { o: pm, t: 8, a: pm.a }; pm.a.resv = jc; }   // a cadeira fica reservada enquanto o prato vazio está na mesa
        await C.comerNome(T(q.nome), q.saude >= 2 || !!q.saudavel ? 1 : q.saude < 0 ? 0 : null, 1);   // a fome anda como antes no CT (1 por prato)
        if (S().jog.sentado) api.levantar();
      } finally { tirarGarfo(J); tirarPrato(jc); if (J.poseFn === poseCT) J.poseFn = null; J.ctPose = null; if (at && at.poseFn === poseCT) { at.poseFn = null; at.ctPose = null; } }
    }

    // (para os testes) põe um colega direto numa estação: k = chave da estação ('esteira0', 'bike', 'chuv0'...), 'mesa', 'sofa'
    function _por(k, ag) {
      const c = novoColega(false); if (!c) return null; soltar(c); c.ag = (ag || []).concat(['sai']);
      if (k === 'mesa' || k === 'sofa') { const a = assentoLivre(k === 'mesa' ? 'cadeira' : 'sofa', c); if (!a) return null; c.assento = a; a.resv = c; if (k === 'mesa') c.prato = PRATOS_CT[(V.seq | 0) % 4]; c.e = { tipo: k, fake: true }; }
      else { const e = V.est.find((q) => q.k === k); if (!e) return null; if (e.par) { if (!e.dono) { e.dono = c; c.lado = 0; } else { e.dono2 = c; c.lado = 1; c.par = e.dono; e.dono.par = c; } } else e.dono = c; c.e = e; }
      colocar(c); return c.nome;
    }
    // (para os testes) cada ponto de chegada: está livre na grade? dá para chegar da porta?
    function _checar() {
      const p = V.pl, out = [], porta = { x: wx(p.porta.x), z: p.porta.z - 0.45 }, N = V.nav;
      const ver = (k, x, z) => { const [i, j] = celDe(x, z), livre = livreEm(N.livre, i, j), r = caminho(porta.x, porta.z, x, z), fim = r && r.length ? r[r.length - 1] : null; let ok = !!r; if (r) { let a = porta; for (const q of r) { const d = Math.hypot(q.x - a.x, q.z - a.z), n = Math.ceil(d / 0.1); for (let u = 1; u < n; u++) { const [ii, jj] = celDe(a.x + (q.x - a.x) * u / n, a.z + (q.z - a.z) * u / n); if (!livreEm(N.livre, ii, jj) && Math.hypot(a.x + (q.x - a.x) * u / n - x, a.z + (q.z - a.z) * u / n - z) > 0.45) ok = false; } a = q; } } out.push(k + (livre ? '' : '[ap bloq]') + (ok ? '' : '[sem caminho]') + (fim ? '' : '')); };
      for (const e of V.est) { if (e.par) e.par.forEach((q, i) => ver(e.k + '/' + i, wx(q[0]), q[1])); else ver(e.k, wx(e.ap[0]), e.ap[1]); }
      for (const a of S().assentos || []) { const q = api.pontoDeLevantar(a); ver('assento' + a.x.toFixed(1) + ',' + a.z.toFixed(1), q.x, q.z); }
      return out.filter((x) => /\[/.test(x)).join(' ; ') || 'tudo ok (' + out.length + ')';
    }
    return { planta, entrou, saiu, tick, painelTrofeus, cardapio, banhoJog, _V: V, _por, _checar, _nomes: rosterNomes, _atorDe: (nome) => { const A = api.criarNPCFixo(apColega(nome, 820 + (nome.length * 37 + nome.charCodeAt(0) * 13) % 400), FCT(), 1, CORES()); A.nome = nome; return A; },   /* (8.20.0) o mesmo boneco do colega, para as cenas dos espectros */ _tirar: tirarColega, _linha: linhaColega, _novo: novoColega, _caminho: caminho, _tx: TX };
  }

  window.FutebolJS.registrarFase({ id: 'ctVida', nome: 'Vida no CT', nucleoMinimo: '8.0.6', iniciar: async () => {}, criar, _tx: TX, _f: F, _duo: DUO, canvasTaca, pintarTaca });
})();
