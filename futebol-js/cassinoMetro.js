/* =====================================================================
   FUTEBOL JS · cassinoMetro.js · (8.0.42, 8.0.44) O CASSINO DA CIDADE GRANDE ("Sorte Grande")
   =====================================================================
   - Registrado com FutebolJS.registrarFase({ id: 'cassinoMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js: criar(C) devolve o módulo (M.cas) e o metropole chama construir, entrou, saiu, tick, saida e evento.
   - Pedido do Herick: um cassino com os jogos clássicos e uma corrida de cavalos; parecido com o bar da cidadezinha, mas com
     apostas maiores e mais coisas. Dá para beber e dá para levar quem mora com o jogador.
   - O LUGAR ('mtCassino', ponto 'cassino' do mapa, aberto das 14h às 23h): o bar no fundo, o guichê dos cavalos com o telão,
     a roleta, a mesa de vinte e um, os caça-níqueis, o caixa, o canto das poltronas e a estátua do cavalo dourado.
   - OS JOGOS (painel próprio, #csP, com um desenho em pixel art): ROLETA (cor, par ou ímpar: 2x; dúzia: 3x; número: 36x),
     VINTE E UM (pedir, parar, dobrar; 21 de saída paga 2,5x), CAÇA-NÍQUEIS (três iguais pagam de 6x a 100x; um par, 1,2x) e a
     CORRIDA DE CAVALOS: 5 cavalos, 20% de chance para cada um, o vencedor paga 4,6x. Aposta de 50 a 5000 fakes.
   - AS BEBIDAS (por noite): 3 com álcool = BÊBADO (ressaca no dia seguinte: dados.ressacaDia, a mesma do bar; a tela escurece
     nas bordas e ele cambaleia; até o PRÓXIMO JOGO corre menos e recupera o fôlego mais devagar); a 5ª faz vomitar e o bartender não vende mais álcool naquela noite.
   - QUEM VEIO JUNTO (companhia.js): recomenda não apostar alto, reclama quando ele perde, comemora quando ganha e pede para
     parar. As falas aparecem dentro do painel do jogo (o balão ficaria atrás dele).
   - A VOLTA BÊBADO COM VEÍCULO PRÓPRIO (saida, chamada pelo metropole na porta e na hora de fechar):
       com companhia: ela pede para dirigir. Aceitou: volta em paz. Recusou: dirige bêbado.
       sozinho: Udder (150 fakes para buscarem o veículo no outro dia; nunca bate) ou dirigir bêbado.
       dirigir bêbado: 25% de chance da batida no poste (a cena é do metropole: voltaBebado). Depois o hospital da cidade (a
       enfermeira avisa da transferência para o hospital do clube) e a lesão sorteada (lesaoMetro.js). Com companhia: ela
       reclama, perde 20 corações e diz que está bem.
     Dirigir bêbado e a batida pesam forte no Problemático (o eixo "tranquilo" para baixo) e rendem ENTREVISTA própria no dia
     seguinte (evento, chamado pelo metropole com o mapa aberto; as perguntas são as SITS daqui, pela imprensa.js).
   - Salva em historia.cidade.cas = { alc: { dia, n }, corte, hoje: { dia, saldo, rod }, aposta, num, esc: { dia, tipo, par } }.
     Save antigo, sem o campo, abre: tudo nasce vazio.
   - (8.0.44, pedido do Herick) O MOVIMENTO: os clientes entram e saem pela porta com o motor do roupasMetro.js (R.mtFluxo: 12 pontos; 2 de
     tarde, 3 no começo da noite, 4 depois das 20h). Quem para num ponto de jogo JOGA e REAGE (tickJogadores): braços para cima e a moeda
     em cima da cabeça quando ganha; cabeça baixa e a gota, ou soco no ar e o risco vermelho, quando perde. Dá para ser reconhecido lá
     dentro (fasMetro.js). SENTADO numa banqueta, o botão abre o que ela serve (o bar, a máquina, a mesa: alvosSentado) e ele chega e
     levanta por trás dela (a.sair). O BAR virou painel com a pixel art de cada produto e as doses da noite. A ARTE do caça-níquel (a
     fita rolando, três linhas, a alavanca, a bandeja) e da corrida (a arquibancada, cinco pelagens, o galope, a poeira) é nova, e os SONS
     são próprios de cada jogo e passam por um filtro passa-baixa (abafados, de salão).
   - Desempenho: uma malha fundida e um atlas (a sala do kit), 2 luzes, 5 funcionários em pé, 2 clientes sentados congelados e até 4
     clientes do motor (um andando por vez). Medido às 20h: 53 chamadas de desenho, 7,7 mil triângulos.
   - (8.1.15, pedido do Herick) na saída, quem dirige bêbado e NÃO bate pode cair na blitz (crimesMetro.js: blitz). Nunca os dois.
   - (8.4.22) falas da Violeta, do Índigo e do Breno.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const NORTE = Math.PI / 2, SUL = -Math.PI / 2, LESTE = 0, OESTE = Math.PI;
  const H_ABRE = 14, H_FECHA = 23, CHIPS = [50, 100, 250, 500, 1000, 2500, 5000];
  const PAGA_CAVALO = 4.6, CH_BATIDA = 0.25, UDDER_VEIC = 150, BEBADO_EM = 3, CORTE_EM = 5;
  const LEITO = { x: -9.3, z: -3.6 };   // entre as macas do hospitalMetro.js (onde ele fica em pé depois da cena)
  // a roleta europeia (um zero só), na ordem da roda
  const RODA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const VERM = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  // o caça-níqueis: o peso de cada figura em cada rolo (soma 20) e quanto pagam três iguais. Com o par a 1,2x, devolve uns 92%
  const FIG = [
    { k: 'sete', p: 1, m: 100, cor: { R: '#e03a3a' }, d: ['RRRRRRR.', 'RRRRRRR.', '.....RR.', '....RR..', '...RR...', '..RR....', '..RR....', '..RR....'] },
    { k: 'taca', p: 2, m: 30, cor: { Y: '#f2c230', D: '#b8860b' }, d: ['.YYYYYY.', 'YYYYYYYY', 'Y.YYYY.Y', '.YYYYYY.', '..YYYY..', '...DD...', '..DDDD..', '.DDDDDD.'] },
    { k: 'bola', p: 3, m: 15, cor: { W: '#f4f4ec', K: '#1c1c1f', O: '#3a3e46' }, d: ['.OOOOOO.', 'OWKWWKWO', 'OWWKKWWO', 'OWKKKKWO', 'OWWKKWWO', 'OKWWWWKO', 'OWWKKWWO', '.OOOOOO.'] },   // (8.0.44) o contorno escuro: no rolo branco a bola sumia
    { k: 'chut', p: 4, m: 10, cor: { B: '#3a8ac8', W: '#f4f4ec', K: '#1c1c1f' }, d: ['........', '.BB.....', '.BBB....', '.BBBB...', '.BBBBBB.', 'BBBWBBBB', 'BBBBBBBB', 'K.K.K.K.'] },
    { k: 'apito', p: 5, m: 6, cor: { S: '#7a8088', K: '#1c1c1f', L: '#c9ced4' }, d: ['....KK..', '.KKKKKK.', 'KSLLSSSK', 'KSSSSSSK', 'KSSKKSSK', '.KSKKSK.', '..KSSK..', '...KK...'] },   // (8.0.44) mais escuro e com contorno
    { k: 'luva', p: 5, m: 6, cor: { G: '#4fae4a', W: '#f4f4ec' }, d: ['.G.G.G..', '.G.G.G.G', '.GGGGG.G', '.GGGGGGG', '.GGGGGGG', '..GGGGG.', '..WWWWW.', '..WWWWW.'] },
  ];
  const PAR_PAGA = 1.2;
  const CAV_COR = ['#e03a3a', '#3a8ac8', '#f2c230', '#4fae4a', '#b05ac8'];
  const CAV = [X('Trovão', 'Thunder', 'Trueno', 'Tuono', 'Tonnerre'), X('Pé de Vento', 'Gust', 'Ventarrón', 'Folata', 'Coup de Vent'), X('Canela Fina', 'Slim Shanks', 'Canilla Fina', 'Stinco Fino', 'Fine Jambe'), X('Zebra da Vez', 'Long Shot', 'Batacazo', 'Sorpresa', 'Outsider'), X('Xodó da Vila', 'Village Darling', 'Mimado del Barrio', 'Cocco del Borgo', 'Chouchou du Quartier')];
  // as bebidas e o petisco: [nome, preço, tipo] (tipo: 'alc' conta para o porre; 'beb' não; 'com' mata a fome)
  const BEBIDAS = [
    [X('Chope', 'Draft beer', 'Caña', 'Birra alla spina', 'Bière pression'), 30, 'alc'],
    [X('Caipirinha', 'Caipirinha', 'Caipiriña', 'Caipirinha', 'Caïpirinha'), 45, 'alc'],
    [X('Uísque', 'Whisky', 'Whisky', 'Whisky', 'Whisky'), 80, 'alc'],
    [X('Espumante', 'Sparkling wine', 'Espumoso', 'Spumante', 'Vin mousseux'), 110, 'alc'],
    [X('Guaraná Deserto', 'Guaraná Deserto', 'Guaraná Deserto', 'Guaraná Deserto', 'Guaraná Deserto'), 14, 'beb'],
    [X('Água com gás', 'Sparkling water', 'Agua con gas', 'Acqua frizzante', 'Eau gazeuse'), 10, 'beb'],
    [X('Porção de fritas', 'Basket of fries', 'Ración de papas fritas', 'Porzione di patatine', 'Portion de frites'), 48, 'com'],
  ];
  const TX = {
    nome: X('Cassino', 'Casino', 'Casino', 'Casinò', 'Casino'),
    fechado: X('O Sorte Grande abre das 14h às 23h.', 'Sorte Grande is open from 2 pm to 11 pm.', 'El Sorte Grande abre de 14 a 23 h.', 'Il Sorte Grande apre dalle 14 alle 23.', 'Le Sorte Grande ouvre de 14 h à 23 h.'),
    aBar: X('Bar do cassino', 'Casino bar', 'Bar del casino', 'Bar del casinò', 'Bar du casino'),
    aRol: X('Roleta', 'Roulette', 'Ruleta', 'Roulette', 'Roulette'),
    a21: X('Vinte e um', 'Blackjack', 'Veintiuno', 'Ventuno', 'Vingt-et-un'),
    aSlot: X('Caça-níqueis', 'Slot machine', 'Tragamonedas', 'Slot machine', 'Machine à sous'),
    aCav: X('Corrida de cavalos', 'Horse racing', 'Carrera de caballos', 'Corsa dei cavalli', 'Course de chevaux'),
    aPapo: X('Conversar', 'Chat', 'Charlar', 'Chiacchierare', 'Discuter'),
    nBar: X('Bartender', 'Bartender', 'Barman', 'Barman', 'Barman'), nCrup: X('Crupiê', 'Croupier', 'Crupier', 'Croupier', 'Croupier'), nCart: X('Carteadora', 'Dealer', 'Repartidora', 'Mazziera', 'Donneuse'), nGui: X('Atendente', 'Clerk', 'Empleado', 'Addetto', 'Guichetier'),
    nCaixa: X('Caixa', 'Cashier', 'Cajera', 'Cassiera', 'Caissière'), aCaixa: X('Caixa do cassino', 'Casino cashier', 'Caja del casino', 'Cassa del casinò', 'Caisse du casino'),
    cxOi: X('Aqui não tem ficha: a aposta sai direto dos seus fakes, na mesa. De 50 a 5000 por rodada.', 'No chips here: the bet comes straight out of your fakes, at the table. From 50 to 5000 a round.', 'Aquí no hay fichas: la apuesta sale directo de tus fakes, en la mesa. De 50 a 5000 por ronda.', 'Qui niente fiches: la puntata esce direttamente dai tuoi fakes, al tavolo. Da 50 a 5000 a giro.', 'Pas de jetons ici : la mise sort directement de vos fakes, à la table. De 50 à 5000 par tour.'),
    cxGanha: X('Pelas minhas contas, você está {0} fakes no lucro em {1} rodadas. Pouca gente sai daqui assim.', 'By my count, you’re {0} fakes up after {1} rounds. Few people leave here like that.', 'Según mis cuentas, vas {0} fakes arriba en {1} rondas. Poca gente sale así de aquí.', 'Secondo i miei conti, sei in attivo di {0} fakes dopo {1} giri. Pochi escono così da qui.', 'D’après mes comptes, vous gagnez {0} fakes en {1} tours. Peu de gens repartent comme ça.'),
    cxPerde: X('Pelas minhas contas, você deixou {0} fakes na casa em {1} rodadas. Quer um conselho? Vá para casa.', 'By my count, you’ve left {0} fakes with the house in {1} rounds. Want some advice? Go home.', 'Según mis cuentas, dejaste {0} fakes en la casa en {1} rondas. ¿Un consejo? Vete a casa.', 'Secondo i miei conti, hai lasciato {0} fakes alla casa in {1} giri. Un consiglio? Vai a casa.', 'D’après mes comptes, vous avez laissé {0} fakes à la maison en {1} tours. Un conseil ? Rentrez.'),
    cxZero: X('Pelas minhas contas, você está no zero a zero: {0} fakes de diferença em {1} rodadas.', 'By my count, you’re breaking even: {0} fakes of difference in {1} rounds.', 'Según mis cuentas, vas cero a cero: {0} fakes de diferencia en {1} rondas.', 'Secondo i miei conti, sei in pari: {0} fakes di differenza in {1} giri.', 'D’après mes comptes, vous êtes à l’équilibre : {0} fakes d’écart en {1} tours.'),
    cxChave: X('E, pelo jeito que você anda, deixe a chave no bolso. Tem Udder na porta.', 'And, by the way you’re walking, keep the key in your pocket. There’s Udder at the door.', 'Y, por cómo caminas, deja la llave en el bolsillo. Hay Udder en la puerta.', 'E, da come cammini, lascia la chiave in tasca. C’è Udder alla porta.', 'Et, vu votre démarche, laissez la clé dans la poche. Il y a des Udder à la porte.'),
    nVelho: X('Seu Nicanor', 'Mr. Nicanor', 'Don Nicanor', 'Signor Nicanor', 'M. Nicanor'), nMoca: X('Zuleica', 'Zuleica', 'Zuleica', 'Zuleica', 'Zuleica'),
    saldo: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'),
    aposta: X('Aposta: {0}', 'Bet: {0}', 'Apuesta: {0}', 'Puntata: {0}', 'Mise : {0}'),
    sair: X('Sair da mesa', 'Leave the table', 'Dejar la mesa', 'Lasciare il tavolo', 'Quitter la table'),
    pular: X('Toque no desenho para pular.', 'Tap the picture to skip.', 'Toca el dibujo para saltar.', 'Tocca il disegno per saltare.', 'Touchez le dessin pour passer.'),
    semFakes: X('Você não tem fakes para essa aposta.', 'You don’t have the fakes for that bet.', 'No tienes fakes para esa apuesta.', 'Non hai fakes per questa puntata.', 'Vous n’avez pas assez de fakes pour cette mise.'),
    ganhou: X('Você ganhou {0} fakes!', 'You won {0} fakes!', '¡Ganaste {0} fakes!', 'Hai vinto {0} fakes!', 'Vous avez gagné {0} fakes !'),
    perdeu: X('Você perdeu {0} fakes.', 'You lost {0} fakes.', 'Perdiste {0} fakes.', 'Hai perso {0} fakes.', 'Vous avez perdu {0} fakes.'),
    voltou: X('Empate: a aposta voltou.', 'Push: your bet is back.', 'Empate: la apuesta vuelve.', 'Pari: la puntata torna.', 'Égalité : la mise est rendue.'),
    fechando: X('Última rodada: o cassino está fechando.', 'Last round: the casino is closing.', 'Última ronda: el casino está cerrando.', 'Ultimo giro: il casinò sta chiudendo.', 'Dernier tour : le casino ferme.'),
    fechando2: X('O cassino está fechando: as mesas e o bar já encerraram por hoje.', 'The casino is closing: the tables and the bar are done for today.', 'El casino está cerrando: las mesas y el bar ya terminaron por hoy.', 'Il casinò sta chiudendo: tavoli e bar hanno finito per oggi.', 'Le casino ferme : les tables et le bar ont terminé pour aujourd’hui.'),
    paga: X('paga {0}x', 'pays {0}x', 'paga {0}x', 'paga {0}x', 'paie {0}x'),
    rolDica: X('Escolha a aposta e onde apostar.', 'Pick your bet and where to place it.', 'Elige la apuesta y dónde ponerla.', 'Scegli la puntata e dove metterla.', 'Choisissez la mise et où la placer.'),
    verm: X('Vermelho', 'Red', 'Rojo', 'Rosso', 'Rouge'), preto: X('Preto', 'Black', 'Negro', 'Nero', 'Noir'), verde: X('Verde', 'Green', 'Verde', 'Verde', 'Vert'),
    par: X('Par', 'Even', 'Par', 'Pari', 'Pair'), impar: X('Ímpar', 'Odd', 'Impar', 'Dispari', 'Impair'),
    d1: X('1 a 12', '1 to 12', '1 a 12', '1-12', '1 à 12'), d2: X('13 a 24', '13 to 24', '13 a 24', '13-24', '13 à 24'), d3: X('25 a 36', '25 to 36', '25 a 36', '25-36', '25 à 36'),
    num: X('Número {0}', 'Number {0}', 'Número {0}', 'Numero {0}', 'Numéro {0}'),
    rolSaiu: X('Deu {0}, {1}.', 'It’s {0}, {1}.', 'Salió el {0}, {1}.', 'È uscito il {0}, {1}.', 'Le {0}, {1}.'),
    bjDica: X('Chegue mais perto de 21 que a mesa, sem passar.', 'Get closer to 21 than the dealer without going over.', 'Acércate a 21 más que la mesa, sin pasarte.', 'Avvicinati a 21 più del banco, senza sballare.', 'Approchez 21 plus que la banque, sans dépasser.'),
    bjDar: X('Dar as cartas', 'Deal', 'Repartir', 'Dare le carte', 'Distribuer'), bjPedir: X('Pedir carta', 'Hit', 'Pedir carta', 'Carta', 'Tirer'), bjParar: X('Parar com essas', 'Stand', 'Plantarse', 'Stare', 'Rester'), bjDobrar: X('Dobrar', 'Double', 'Doblar', 'Raddoppiare', 'Doubler'),
    bjVoce: X('Você: {0}', 'You: {0}', 'Tú: {0}', 'Tu: {0}', 'Vous : {0}'), bjMesa: X('Mesa: {0}', 'Dealer: {0}', 'Mesa: {0}', 'Banco: {0}', 'Banque : {0}'),
    bjEstourou: X('Estourou: passou de 21.', 'Bust: over 21.', 'Te pasaste de 21.', 'Sballato: oltre 21.', 'Sauté : plus de 21.'), bj21: X('Vinte e um de saída!', 'Blackjack!', '¡Veintiuno de entrada!', 'Ventuno servito!', 'Vingt-et-un d’entrée !'), bjMesaEst: X('A mesa estourou.', 'The dealer busts.', 'La mesa se pasó.', 'Il banco sballa.', 'La banque saute.'),
    slDica: X('Três iguais pagam de 6x a 100x. Um par devolve 1,2x.', 'Three of a kind pays 6x to 100x. A pair returns 1.2x.', 'Tres iguales pagan de 6x a 100x. Un par devuelve 1,2x.', 'Tre uguali pagano da 6x a 100x. Una coppia rende 1,2x.', 'Trois identiques paient de 6x à 100x. Une paire rend 1,2x.'),
    slGirar: X('Girar', 'Spin', 'Girar', 'Gira', 'Lancer'), slTres: X('Três iguais!', 'Three of a kind!', '¡Tres iguales!', 'Tre uguali!', 'Trois identiques !'), slPar: X('Um par.', 'A pair.', 'Un par.', 'Una coppia.', 'Une paire.'), slNada: X('Nada desta vez.', 'Nothing this time.', 'Nada esta vez.', 'Niente stavolta.', 'Rien cette fois.'),
    cavDica: X('Cinco cavalos, a mesma chance para cada um. O vencedor paga {0}x.', 'Five horses, the same odds for each. The winner pays {0}x.', 'Cinco caballos, la misma probabilidad para cada uno. El ganador paga {0}x.', 'Cinque cavalli, stessa probabilità per ognuno. Il vincitore paga {0}x.', 'Cinq chevaux, la même chance pour chacun. Le gagnant paie {0}x.'),
    cavVenceu: X('{0} cruzou na frente!', '{0} crosses the line first!', '¡{0} cruzó primero!', '{0} taglia il traguardo per primo!', '{0} franchit la ligne en tête !'),
    fk: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'),
    doses: X('Doses da noite', 'Tonight’s drinks', 'Copas de hoy', 'Bicchieri di stasera', 'Verres du soir'),
    barTxt: X('O que vai ser?', 'What will it be?', '¿Qué va a ser?', 'Cosa prendi?', 'Qu’est-ce que ce sera ?'),
    barCorteTxt: X('Hoje o bartender só serve bebida sem álcool para você.', 'Tonight the bartender only serves you soft drinks.', 'Hoy el barman solo te sirve bebidas sin alcohol.', 'Stasera il barman ti serve solo analcolici.', 'Ce soir, le barman ne vous sert que du sans alcool.'),
    cortado: X('cortado', 'cut off', 'cortado', 'bloccato', 'refusé'),
    nada: X('Nada, obrigado', 'Nothing, thanks', 'Nada, gracias', 'Niente, grazie', 'Rien, merci'),
    b1: X('Ahh... desceu redondo.', 'Ahh... that went down smooth.', 'Ahh... entró perfecto.', 'Ahh... è andata giù liscia.', 'Ahh... ça passe tout seul.'),
    b2: X('A segunda já esquenta. A próxima me derruba.', 'The second one warms me up. The next one knocks me over.', 'La segunda ya calienta. La próxima me tumba.', 'La seconda scalda già. La prossima mi stende.', 'La deuxième réchauffe déjà. La prochaine me couche.'),
    b3: X('Opa... o salão começou a girar. Amanhã eu vou sentir.', 'Whoa... the room started spinning. I’ll feel this tomorrow.', 'Epa... el salón empezó a girar. Mañana lo voy a sentir.', 'Ops... la sala ha iniziato a girare. Domani lo sentirò.', 'Oups... la salle se met à tourner. Demain, je vais le sentir.'),
    b4: X('Mais uma... eu tô ótimo. Eu acho.|Mais uma... eu tô ótima. Eu acho.', 'One more... I’m great. I think.|One more... I’m great. I think.', 'Otra más... estoy perfecto. Creo.|Otra más... estoy perfecta. Creo.', 'Un’altra... sto benissimo. Credo.|Un’altra... sto benissimo. Credo.', 'Encore une... je vais très bien. Je crois.|Encore une... je vais très bien. Je crois.'),
    b5: X('Acho que eu exagerei...', 'I think I overdid it...', 'Creo que me pasé...', 'Mi sa che ho esagerato...', 'Je crois que j’ai exagéré...'),
    corte: X('Chega. Pra você, hoje, só água e guaraná. Regra da casa.', 'That’s enough. For you, tonight, only water and guaraná. House rule.', 'Basta. Para ti, hoy, solo agua y guaraná. Regla de la casa.', 'Basta così. Per te, stasera, solo acqua e guaraná. Regola della casa.', 'Ça suffit. Pour vous, ce soir, de l’eau et du guaraná. Règle de la maison.'),
    semAlc: X('Geladinho. Esse não derruba ninguém.', 'Ice cold. This one never knocked anybody over.', 'Bien frío. Este no tumba a nadie.', 'Bello fresco. Questo non stende nessuno.', 'Bien frais. Celui-là ne couche personne.'),
    fritas: X('Fritas crocantes: forrou o estômago.', 'Crispy fries: that lined your stomach.', 'Papas crocantes: te llenaron el estómago.', 'Patatine croccanti: stomaco a posto.', 'Frites croustillantes : l’estomac est calé.'),
    barGanha: X('Noite boa, hein? Quem sai ganhando é quem sabe a hora de levantar.', 'Good night, huh? The winners are the ones who know when to get up.', 'Buena noche, ¿eh? Gana el que sabe cuándo levantarse.', 'Bella serata, eh? Vince chi sa quando alzarsi.', 'Belle soirée, hein ? Gagne celui qui sait quand se lever.'),
    barPerde: X('A casa não perde nunca, craque. Bebe uma água e vai com calma.', 'The house never loses, champ. Have some water and take it easy.', 'La casa nunca pierde, crack. Toma un agua y ve con calma.', 'Il banco non perde mai, campione. Bevi un po’ d’acqua e vai piano.', 'La maison ne perd jamais, champion. Buvez de l’eau et allez-y doucement.'),
    barOi: X('Bem-vindo ao Sorte Grande. Aqui o copo é honesto; a roleta, eu já não garanto.|Bem-vinda ao Sorte Grande. Aqui o copo é honesto; a roleta, eu já não garanto.', 'Welcome to Sorte Grande. The pour is honest here; the roulette, I can’t promise.|Welcome to Sorte Grande. The pour is honest here; the roulette, I can’t promise.', 'Bienvenido al Sorte Grande. Aquí la copa es honesta; la ruleta, ya no lo garantizo.|Bienvenida al Sorte Grande. Aquí la copa es honesta; la ruleta, ya no lo garantizo.', 'Benvenuto al Sorte Grande. Qui il bicchiere è onesto; la roulette, non garantisco.|Benvenuta al Sorte Grande. Qui il bicchiere è onesto; la roulette, non garantisco.', 'Bienvenue au Sorte Grande. Ici, le verre est honnête ; la roulette, je ne garantis rien.|Bienvenue au Sorte Grande. Ici, le verre est honnête ; la roulette, je ne garantis rien.'),
    barVolante: X('Veio dirigindo? Então pensa bem no terceiro copo.', 'Did you drive here? Then think twice about the third glass.', '¿Viniste manejando? Entonces piensa bien la tercera copa.', 'Sei venuto in macchina? Allora pensaci bene al terzo bicchiere.', 'Vous êtes venu en voiture ? Alors réfléchissez bien au troisième verre.'),
    // os dois clientes sentados
    v1: X('Trinta anos apostando no Canela Fina. Um dia ele ganha. Hoje, quem sabe.', 'Thirty years betting on Slim Shanks. One day he wins. Maybe today.', 'Treinta años apostando al Canilla Fina. Un día gana. Hoy, quién sabe.', 'Trent’anni a puntare su Stinco Fino. Un giorno vince. Oggi, chissà.', 'Trente ans à miser sur Fine Jambe. Un jour, il gagnera. Aujourd’hui, qui sait.'),
    v2: X('Cavalo é tudo igual: cinco, e cada um corre com a mesma sorte. Quem diz que tem palpite certo está mentindo.', 'Horses are all the same: five of them, each running with the same luck. Anyone with a sure tip is lying.', 'Los caballos son todos iguales: cinco, y cada uno corre con la misma suerte. El que dice tener una fija, miente.', 'I cavalli sono tutti uguali: cinque, e ognuno corre con la stessa fortuna. Chi dice di avere la dritta, mente.', 'Les chevaux, c’est tout pareil : cinq, et chacun court avec la même chance. Qui dit avoir un tuyau ment.'),
    v3: X('Eu te vi jogar no domingo. No campo você não depende de sorte. Aqui, só dela.', 'I saw you play on Sunday. On the pitch you don’t depend on luck. Here, only on luck.', 'Te vi jugar el domingo. En la cancha no dependes de la suerte. Aquí, solo de ella.', 'Ti ho visto giocare domenica. In campo non dipendi dalla fortuna. Qui, solo da quella.', 'Je vous ai vu jouer dimanche. Sur le terrain, vous ne dépendez pas de la chance. Ici, seulement d’elle.'),
    vGanha: X('Tá ganhando? Então escuta um velho: guarda metade no bolso e não mexe mais.', 'Winning? Then listen to an old man: put half in your pocket and leave it there.', '¿Vas ganando? Escucha a un viejo: guarda la mitad en el bolsillo y no la toques.', 'Stai vincendo? Ascolta un vecchio: metti metà in tasca e non toccarla più.', 'Vous gagnez ? Écoutez un vieux : mettez la moitié dans la poche et n’y touchez plus.'),
    vPerde: X('Perdeu, né? Eu conheço essa cara. É a minha no espelho.', 'Lost, huh? I know that face. It’s mine in the mirror.', 'Perdiste, ¿no? Conozco esa cara. Es la mía en el espejo.', 'Hai perso, eh? Conosco quella faccia. È la mia allo specchio.', 'Perdu, hein ? Je connais cette tête. C’est la mienne dans le miroir.'),
    m1: X('Eu só jogo o que cabe na bolsa. Quando acaba, eu vou embora. Funciona.', 'I only play what fits in my purse. When it’s gone, I leave. It works.', 'Solo juego lo que cabe en la cartera. Cuando se acaba, me voy. Funciona.', 'Gioco solo quello che sta nella borsa. Quando finisce, me ne vado. Funziona.', 'Je ne joue que ce qui tient dans mon sac. Quand c’est fini, je pars. Ça marche.'),
    m2: X('No vinte e um a mesa para no 17. Se você tem 12 e ela mostra um 6, deixa ela estourar.', 'In blackjack the dealer stands on 17. If you have 12 and she shows a 6, let her bust.', 'En el veintiuno la mesa se planta en 17. Si tienes 12 y muestra un 6, deja que se pase.', 'Al ventuno il banco si ferma a 17. Se hai 12 e mostra un 6, lascialo sballare.', 'Au vingt-et-un, la banque s’arrête à 17. Si vous avez 12 et qu’elle montre un 6, laissez-la sauter.'),
    m3: X('Jogador de futebol em cassino sempre vira notícia. Cuidado com quem está filmando.', 'A footballer in a casino always makes the news. Watch out for who’s filming.', 'Un futbolista en el casino siempre es noticia. Cuidado con quien está filmando.', 'Un calciatore al casinò fa sempre notizia. Occhio a chi sta filmando.', 'Un footballeur au casino, ça fait toujours la une. Attention à qui filme.'),
    mBebado: X('Você está trançando as pernas. Não vai pegar no volante assim, né?', 'You’re tripping over your own legs. You’re not getting behind the wheel like that, right?', 'Estás cruzando las piernas al caminar. No vas a manejar así, ¿no?', 'Stai incrociando le gambe. Non ti metti al volante così, vero?', 'Vous marchez de travers. Vous ne prenez pas le volant comme ça, hein ?'),
    // a saída
    sTit: X('A volta para casa', 'The way home', 'La vuelta a casa', 'Il ritorno a casa', 'Le retour à la maison'),
    sSozinho: X('Você bebeu e o seu veículo ({0}) está no estacionamento.', 'You’ve been drinking and your vehicle ({0}) is in the parking lot.', 'Bebiste y tu vehículo ({0}) está en el estacionamiento.', 'Hai bevuto e il tuo veicolo ({0}) è nel parcheggio.', 'Vous avez bu et votre véhicule ({0}) est sur le parking.'),
    sUdder: X('Pedir um Udder', 'Call an Udder', 'Pedir un Udder', 'Chiamare un Udder', 'Commander un Udder'),
    sUdderS: X('{0} fakes: alguém busca o veículo amanhã', '{0} fakes: someone fetches the vehicle tomorrow', '{0} fakes: alguien busca el vehículo mañana', '{0} fakes: qualcuno ritira il veicolo domani', '{0} fakes : véhicule récupéré demain'),
    sDirigir: X('Dirigir assim mesmo', 'Drive anyway', 'Manejar igual', 'Guidare lo stesso', 'Conduire quand même'),
    sDirigirS: X('Você bebeu: é perigoso', 'You’ve been drinking: it’s dangerous', 'Bebiste: es peligroso', 'Hai bevuto: è pericoloso', 'Vous avez bu : c’est dangereux'),
    sFicar: X('Ficar mais um pouco', 'Stay a little longer', 'Quedarse un rato más', 'Restare ancora un po’', 'Rester encore un peu'),
    sChave: X('Entregar a chave', 'Hand over the key', 'Entregar la llave', 'Dare la chiave', 'Donner la clé'),
    sChaveS: X('{0} dirige', '{0} drives', '{0} maneja', 'Guida {0}', '{0} conduit'),
    sRecusar: X('Recusar e dirigir', 'Refuse and drive', 'Negarse y manejar', 'Rifiutare e guidare', 'Refuser et conduire'),
    pPede1: X('Me dá a chave. Você bebeu, hoje quem leva a gente para casa sou eu.', 'Give me the key. You’ve been drinking; tonight I’m taking us home.', 'Dame la llave. Bebiste; hoy la que nos lleva a casa soy yo.|Dame la llave. Bebiste; hoy el que nos lleva a casa soy yo.', 'Dammi la chiave. Hai bevuto; stasera a casa ci porto io.', 'Donne-moi la clé. Tu as bu ; ce soir, c’est moi qui nous ramène.'),
    pPede2: X('Nem pensa em dirigir desse jeito. A chave, por favor.', 'Don’t even think about driving like that. The key, please.', 'Ni pienses en manejar así. La llave, por favor.', 'Non pensarci nemmeno a guidare così. La chiave, per favore.', 'N’y pense même pas, dans cet état. La clé, s’il te plaît.'),
    jAceita: X('Tá certo. Toma. Eu não tô em condição.', 'You’re right. Here. I’m in no state to drive.', 'Tienes razón. Toma. No estoy en condiciones.', 'Hai ragione. Tieni. Non sono in condizione.', 'Tu as raison. Tiens. Je ne suis pas en état.'),
    jRecusa: X('Eu tô bem. Eu dirijo. Entra aí.', 'I’m fine. I’ll drive. Get in.', 'Estoy bien. Manejo yo. Sube.', 'Sto bene. Guido io. Sali.', 'Je vais bien. Je conduis. Monte.'),
    pBrava: X('Você não está bem. Se acontecer alguma coisa, a culpa é sua.', 'You’re not fine. If anything happens, it’s on you.', 'No estás bien. Si pasa algo, la culpa es tuya.', 'Non stai bene. Se succede qualcosa, la colpa è tua.', 'Tu ne vas pas bien. S’il arrive quoi que ce soit, ce sera ta faute.'),
    lPar: X('{0} dirige. Você dorme no banco do lado.', '{0} drives. You doze in the passenger seat.', '{0} maneja. Tú duermes en el asiento de al lado.', 'Guida {0}. Tu dormi sul sedile accanto.', '{0} conduit. Vous somnolez sur le siège d’à côté.'),
    lUdder: X('De Udder para casa. O veículo fica no estacionamento do cassino.', 'Home by Udder. The vehicle stays in the casino parking lot.', 'En Udder a casa. El vehículo queda en el estacionamiento del casino.', 'A casa in Udder. Il veicolo resta nel parcheggio del casinò.', 'Retour en Udder. Le véhicule reste sur le parking du casino.'),
    lBebado: X('As faixas da rua dançam na sua frente...', 'The lane markings dance in front of you...', 'Las líneas de la calle bailan delante de ti...', 'Le strisce della strada ballano davanti a te...', 'Les lignes de la route dansent devant vous...'),
    cPar: X('Vocês chegaram em casa em segurança. {0} guardou a chave.', 'You both got home safely. {0} put the key away.', 'Llegaron a casa a salvo. {0} guardó la llave.', 'Siete arrivati a casa sani e salvi. {0} ha messo via la chiave.', 'Vous êtes rentrés sains et saufs. {0} a rangé la clé.'),
    cUdder: X('Você chegou em casa de Udder. Buscar o veículo no cassino custou {0} fakes.', 'You got home by Udder. Having the vehicle fetched from the casino cost {0} fakes.', 'Llegaste a casa en Udder. Traer el vehículo del casino costó {0} fakes.', 'Sei arrivato a casa in Udder. Far ritirare il veicolo dal casinò è costato {0} fakes.', 'Vous êtes rentré en Udder. Faire récupérer le véhicule au casino a coûté {0} fakes.'),
    cSorte: X('Você chegou em casa. Dessa vez não aconteceu nada. Alguém filmou você saindo do cassino ao volante.', 'You made it home. Nothing happened this time. Someone filmed you leaving the casino at the wheel.', 'Llegaste a casa. Esta vez no pasó nada. Alguien te filmó saliendo del casino al volante.', 'Sei arrivato a casa. Stavolta non è successo niente. Qualcuno ti ha filmato mentre uscivi dal casinò al volante.', 'Vous êtes rentré. Cette fois, il ne s’est rien passé. Quelqu’un vous a filmé quittant le casino au volant.'),
    pCasaBrava: X('Chegamos. Por sorte. Nunca mais faz isso comigo no carro.', 'We made it. By luck. Never do that again with me in the car.', 'Llegamos. De suerte. Nunca más hagas eso conmigo en el auto.', 'Siamo arrivati. Per fortuna. Non farlo mai più con me in macchina.', 'On est arrivés. Par chance. Ne refais jamais ça avec moi dans la voiture.'),
    // o hospital
    h0: X('Ai... a minha cabeça. Onde eu tô?', 'Ow... my head. Where am I?', 'Ay... mi cabeza. ¿Dónde estoy?', 'Ahi... la testa. Dove sono?', 'Aïe... ma tête. Où suis-je ?'),
    h1b: X('No hospital. Você bateu num poste. O bafômetro acusou álcool.', 'In the hospital. You hit a lamp post. The breathalyzer showed alcohol.', 'En el hospital. Chocaste contra un poste. El alcoholímetro dio positivo.', 'In ospedale. Hai preso un palo. L’etilometro ha rilevato alcol.', 'À l’hôpital. Tu as percuté un poteau. L’éthylotest était positif.'),
    h1: X('No hospital. Você bateu num poste na volta do cassino. O bafômetro acusou álcool.', 'In the hospital. You hit a lamp post on the way back from the casino. The breathalyzer showed alcohol.', 'En el hospital. Chocaste contra un poste al volver del casino. El alcoholímetro dio positivo.', 'In ospedale. Hai preso un palo tornando dal casinò. L’etilometro ha rilevato alcol.', 'À l’hôpital. Vous avez percuté un poteau en rentrant du casino. L’éthylotest était positif.'),
    h2: X('Teve sorte: podia ter sido muito pior, para você e para quem estava na rua.', 'You were lucky: it could have been much worse, for you and for anyone on the street.', 'Tuviste suerte: pudo ser mucho peor, para ti y para quien estaba en la calle.', 'Ti è andata bene: poteva andare molto peggio, per te e per chi era in strada.', 'Vous avez eu de la chance : cela aurait pu être bien pire, pour vous et pour ceux qui étaient dans la rue.'),
    h3: X('Os exames mostraram uma lesão. O seu clube já foi avisado: você vai ser transferido para o hospital do clube agora.|Os exames mostraram uma lesão. O seu clube já foi avisado: você vai ser transferida para o hospital do clube agora.', 'The scans show an injury. Your club has been told: you’re being transferred to the club hospital now.|The scans show an injury. Your club has been told: you’re being transferred to the club hospital now.', 'Los estudios mostraron una lesión. Tu club ya fue avisado: te trasladan al hospital del club ahora.|Los estudios mostraron una lesión. Tu club ya fue avisado: te trasladan al hospital del club ahora.', 'Gli esami mostrano un infortunio. Il tuo club è stato avvisato: ti trasferiamo subito all’ospedale del club.|Gli esami mostrano un infortunio. Il tuo club è stato avvisato: ti trasferiamo subito all’ospedale del club.', 'Les examens montrent une blessure. Votre club est prévenu : on vous transfère tout de suite à l’hôpital du club.|Les examens montrent une blessure. Votre club est prévenu : on vous transfère tout de suite à l’hôpital du club.'),
    h3ja: X('Fora os arranhões, não há lesão nova. O seu clube já foi avisado do acidente e segue cuidando da lesão que você trata.', 'Apart from the scratches, there’s no new injury. Your club has been told about the crash and keeps treating the injury you already have.', 'Fuera de los rasguños, no hay lesión nueva. Tu club ya sabe del accidente y sigue tratando la lesión que tienes.', 'A parte i graffi, nessun nuovo infortunio. Il tuo club sa dell’incidente e continua a curare l’infortunio che hai.', 'À part les égratignures, pas de nouvelle blessure. Votre club est au courant de l’accident et continue de soigner votre blessure.'),
    h4: X('Eu... eu fiz besteira.', 'I... I messed up.', 'Yo... hice una tontería.', 'Io... ho fatto una sciocchezza.', 'Je... j’ai fait une bêtise.'),
    hp1: X('Eu pedi a chave. Eu PEDI. Você quase matou a gente!', 'I asked for the key. I ASKED. You nearly killed us both!', 'Te pedí la llave. Te la PEDÍ. ¡Casi nos matas!', 'Ti ho chiesto la chiave. Te l’ho CHIESTA. Ci hai quasi ammazzati!', 'J’ai demandé la clé. Je l’ai DEMANDÉE. Tu as failli nous tuer !'),
    hp2: X('Eu tô bem, foi só o susto e o cinto apertando. Mas eu não esqueço isso tão cedo.', 'I’m fine, it was just the scare and the seat belt digging in. But I won’t forget this any time soon.', 'Estoy bien, fue solo el susto y el cinturón apretando. Pero no lo olvido tan pronto.', 'Sto bene, è stato solo lo spavento e la cintura che stringeva. Ma non lo dimentico tanto presto.', 'Je vais bien, juste la peur et la ceinture qui serre. Mais je ne suis pas près d’oublier.'),
    hCor: X('{0} perdeu 20 corações.', '{0} lost 20 hearts.', '{0} perdió 20 corazones.', '{0} ha perso 20 cuori.', '{0} a perdu 20 cœurs.'),
    // a imprensa no dia seguinte
    iTit: X('A imprensa na porta', 'The press at the door', 'La prensa en la puerta', 'La stampa alla porta', 'La presse à la porte'),
    iBeb: X('O vídeo de você saindo do cassino e pegando o volante depois de beber rodou a cidade. Os repórteres estão na porta do prédio.', 'The video of you leaving the casino and taking the wheel after drinking is all over town. Reporters are at your building’s door.', 'El video de ti saliendo del casino y tomando el volante después de beber recorrió la ciudad. Los reporteros están en la puerta del edificio.', 'Il video di te che esci dal casinò e ti metti al volante dopo aver bevuto ha fatto il giro della città. I giornalisti sono alla porta del palazzo.', 'La vidéo de vous quittant le casino et prenant le volant après avoir bu a fait le tour de la ville. Les journalistes sont à la porte de l’immeuble.'),
    iBat: X('A batida depois do cassino é a manchete de hoje. Os repórteres estão na porta do prédio.', 'The crash after the casino is today’s headline. Reporters are at your building’s door.', 'El choque después del casino es el titular de hoy. Los reporteros están en la puerta del edificio.', 'L’incidente dopo il casinò è il titolo di oggi. I giornalisti sono alla porta del palazzo.', 'L’accident après le casino fait la une aujourd’hui. Les journalistes sont à la porte de l’immeuble.'),
    iAtender: X('Atender a imprensa', 'Face the press', 'Atender a la prensa', 'Affrontare la stampa', 'Répondre à la presse'),
    iFugir: X('Sair pelos fundos', 'Slip out the back', 'Salir por atrás', 'Uscire dal retro', 'Sortir par derrière'),
    iFugiu: X('Você saiu pelos fundos. Os jornais publicaram a história do jeito deles.', 'You slipped out the back. The papers ran the story their own way.', 'Saliste por atrás. Los diarios publicaron la historia a su manera.', 'Sei uscito dal retro. I giornali hanno raccontato la storia a modo loro.', 'Vous êtes sorti par derrière. Les journaux ont raconté l’histoire à leur façon.'),
  };
  // ------------------------------------------------------------------ QUEM VEIO JUNTO: cada um no seu jeito
  //   muito: a aposta é alta · perdeu / ganhou: depois da rodada · bebe3: ficou bêbado · bebe5: passou mal
  const FP = {
    todos: {
      muito: [X('Tudo isso numa aposta só? Vai com calma.', 'All that on a single bet? Take it easy.', '¿Todo eso en una sola apuesta? Ve con calma.', 'Tutto questo in una sola puntata? Vacci piano.', 'Tout ça sur une seule mise ? Vas-y doucement.'), X('Eu não apostaria tanto. A gente trabalha muito por esse dinheiro.', 'I wouldn’t bet that much. We work hard for that money.', 'Yo no apostaría tanto. Trabajamos mucho por esa plata.', 'Io non punterei così tanto. Lavoriamo sodo per quei soldi.', 'Moi, je ne miserais pas autant. On travaille dur pour cet argent.')],
      perdeu: [X('Eu avisei. Esse dinheiro não volta.', 'I told you. That money isn’t coming back.', 'Te avisé. Esa plata no vuelve.', 'Te l’avevo detto. Quei soldi non tornano.', 'Je t’avais prévenu. Cet argent ne reviendra pas.|Je t’avais prévenue. Cet argent ne reviendra pas.'), X('Perdeu de novo? Chega por hoje, vai.', 'Lost again? That’s enough for today, come on.', '¿Perdiste otra vez? Ya está por hoy, dale.', 'Hai perso ancora? Basta per oggi, dai.', 'Encore perdu ? Ça suffit pour aujourd’hui, allez.')],
      ganhou: [X('Ganhou! Que beleza! Agora para, que a sorte não mora aqui.', 'You won! Beautiful! Now stop, luck doesn’t live here.', '¡Ganaste! ¡Qué belleza! Ahora para, que la suerte no vive aquí.', 'Hai vinto! Che bellezza! Adesso fermati, la fortuna non abita qui.', 'Gagné ! Magnifique ! Maintenant arrête, la chance n’habite pas ici.'), X('Isso! Agora pega o dinheiro e vamos embora no lucro.', 'Yes! Now take the money and let’s leave while we’re ahead.', '¡Eso! Ahora agarra la plata y vámonos ganando.', 'Sì! Adesso prendi i soldi e andiamo via in attivo.', 'Oui ! Maintenant prends l’argent et partons tant qu’on gagne.')],
      bebe3: [X('Você já está falando enrolado. Esse foi o último, combinado?', 'You’re already slurring. That was the last one, deal?', 'Ya estás hablando enredado. Esa fue la última, ¿quedamos?', 'Stai già biascicando. Quello era l’ultimo, d’accordo?', 'Tu as déjà la langue pâteuse. C’était le dernier, d’accord ?')],
      bebe5: [X('Eu sabia que ia acabar assim. Vamos para casa.', 'I knew it would end like this. Let’s go home.', 'Sabía que iba a terminar así. Vamos a casa.', 'Lo sapevo che finiva così. Andiamo a casa.', 'Je savais que ça finirait comme ça. On rentre.')],
    },
    lucia: {
      muito: [X('Amor, com esse valor a gente troca o sofá. Aposta menos, vai.', 'Love, with that much we could replace the sofa. Bet less, come on.', 'Amor, con esa plata cambiamos el sofá. Apuesta menos, dale.', 'Amore, con quella cifra cambiamo il divano. Punta meno, dai.', 'Mon cœur, avec cette somme on change le canapé. Mise moins, allez.')],
      perdeu: [X('Ah, não... Era o nosso jantar da semana inteira.', 'Oh, no... That was our dinner for the whole week.', 'Ay, no... Era nuestra cena de toda la semana.', 'Oh, no... Era la nostra cena di tutta la settimana.', 'Oh non... C’était nos dîners de toute la semaine.')],
      ganhou: [X('Você ganhou! Eu até gritei. Agora chega, que eu quero ir embora sorrindo.', 'You won! I actually screamed. Now that’s enough, I want to leave smiling.', '¡Ganaste! Hasta grité. Ahora basta, que quiero irme sonriendo.', 'Hai vinto! Ho pure urlato. Adesso basta, voglio andare via sorridendo.', 'Tu as gagné ! J’ai même crié. Maintenant ça suffit, je veux partir avec le sourire.')],
    },
    julia: {
      muito: [X('Isso é mais que a mensalidade da academia do ano todo. Pensa.', 'That’s more than a whole year of gym fees. Think.', 'Eso es más que la cuota del gimnasio de todo el año. Piensa.', 'È più dell’abbonamento in palestra di tutto l’anno. Pensaci.', 'C’est plus qu’un an d’abonnement à la salle. Réfléchis.')],
      perdeu: [X('Perdeu. No treino, quando erra, você repete. Aqui, repetir só piora.', 'You lost. In training, when you miss, you repeat. Here, repeating only makes it worse.', 'Perdiste. En el entrenamiento, si fallas, repites. Aquí, repetir solo empeora.', 'Hai perso. In allenamento, se sbagli, ripeti. Qui, ripetere peggiora soltanto.', 'Perdu. À l’entraînement, quand tu rates, tu recommences. Ici, recommencer ne fait qu’empirer.')],
      ganhou: [X('Boa! Vitória é vitória. Agora sai de campo com o placar a favor.', 'Nice! A win is a win. Now leave the pitch with the score in your favor.', '¡Buena! Victoria es victoria. Ahora sal de la cancha con el marcador a favor.', 'Grande! Una vittoria è una vittoria. Adesso esci dal campo col risultato a favore.', 'Bien joué ! Une victoire est une victoire. Maintenant, quitte le terrain avec le score pour toi.')],
    },
    carla: {
      muito: [X('Com isso eu compro o forno da pizzaria. Só dizendo.', 'With that I could buy the pizzeria oven. Just saying.', 'Con eso compro el horno de la pizzería. Solo digo.', 'Con quelli compro il forno della pizzeria. Dico solo questo.', 'Avec ça, j’achète le four de la pizzeria. Je dis ça comme ça.')],
      perdeu: [X('Parabéns. Você acabou de pagar o lustre deles.', 'Congratulations. You just paid for their chandelier.', 'Felicitaciones. Acabas de pagarles la araña.', 'Complimenti. Gli hai appena pagato il lampadario.', 'Félicitations. Tu viens de leur payer le lustre.')],
      ganhou: [X('Ganhou. Milagre. Agora levanta antes que eles peçam de volta.', 'You won. A miracle. Now get up before they ask for it back.', 'Ganaste. Milagro. Ahora levántate antes de que te lo pidan de vuelta.', 'Hai vinto. Miracolo. Adesso alzati prima che te li richiedano.', 'Gagné. Miracle. Maintenant lève-toi avant qu’ils le réclament.')],
    },
    rosa: {
      muito: [X('O coração acelera só de olhar esse valor. Diminui, por favor.', 'My heart races just looking at that amount. Lower it, please.', 'El corazón se acelera solo de ver ese monto. Bájalo, por favor.', 'Mi batte forte il cuore solo a guardare quella cifra. Abbassala, per favore.', 'Mon cœur s’emballe rien qu’à voir cette somme. Baisse, s’il te plaît.')],
      perdeu: [X('Perdeu. Eu vejo todo dia no hospital aonde o vício leva. Vamos parar.', 'You lost. I see every day at the hospital where addiction leads. Let’s stop.', 'Perdiste. Veo todos los días en el hospital adónde lleva el vicio. Paremos.', 'Hai perso. Vedo ogni giorno in ospedale dove porta il vizio. Fermiamoci.', 'Perdu. Je vois chaque jour à l’hôpital où mène l’addiction. Arrêtons.')],
      ganhou: [X('Que bom! Fiquei feliz. Agora respira e guarda: a melhor dose é a que termina aqui.', 'Lovely! I’m happy. Now breathe and put it away: the best dose is the one that ends here.', '¡Qué bueno! Me alegré. Ahora respira y guarda: la mejor dosis es la que termina aquí.', 'Che bello! Sono contenta. Adesso respira e metti via: la dose migliore è quella che finisce qui.', 'Super ! Je suis contente. Maintenant respire et range : la meilleure dose est celle qui s’arrête ici.')],
    },
    joao: {
      muito: [X('Atenção, torcida: lance arriscado na área! Eu tirava o pé dessa dividida.', 'Attention, fans: risky play in the box! I’d pull out of that tackle.', 'Atención, hinchada: ¡jugada arriesgada en el área! Yo sacaba el pie de esa dividida.', 'Attenzione, tifosi: giocata rischiosa in area! Io toglierei il piede da quel contrasto.', 'Attention, supporters : action risquée dans la surface ! Moi, je retirerais le pied.')],
      perdeu: [X('E a bola bate na trave e sai... Que fase. Chega, vai.', 'And the ball hits the post and goes out... What a run. Enough, come on.', 'Y la pelota pega en el palo y se va... Qué racha. Basta, dale.', 'E la palla prende il palo ed esce... Che momento. Basta, dai.', 'Et le ballon frappe le poteau et sort... Quelle série. Ça suffit, allez.')],
      ganhou: [X('É gol! Gol de placa! Agora segura o resultado e pede o fim do jogo.', 'Goal! What a goal! Now hold the result and ask for the final whistle.', '¡Gol! ¡Golazo! Ahora aguanta el resultado y pide el final.', 'Gol! Che gol! Adesso tieni il risultato e chiedi il fischio finale.', 'But ! Quel but ! Maintenant, tiens le score et demande le coup de sifflet final.')],
    },
    cadu: {
      muito: [X('Fiz a conta: a casa fica com uma fatia de toda aposta. Valor alto, fatia alta.', 'I ran the numbers: the house keeps a slice of every bet. Big bet, big slice.', 'Hice la cuenta: la casa se queda con una tajada de cada apuesta. Monto alto, tajada alta.', 'Ho fatto i conti: il banco si tiene una fetta di ogni puntata. Cifra alta, fetta alta.', 'J’ai fait le calcul : la maison garde une part de chaque mise. Grosse mise, grosse part.')],
      perdeu: [X('Prejuízo lançado. Pescaria dá mais retorno, e ainda tem peixe no fim.', 'Loss recorded. Fishing pays better, and there’s fish at the end.', 'Pérdida anotada. La pesca rinde más, y encima hay pescado al final.', 'Perdita registrata. La pesca rende di più, e alla fine c’è pure il pesce.', 'Perte enregistrée. La pêche rapporte plus, et il y a du poisson à la fin.')],
      ganhou: [X('Lucro! Boa. Regra de gestão: realizou o ganho, fecha o caixa.', 'Profit! Nice. Management rule: once the gain is in, close the till.', '¡Ganancia! Bien. Regla de gestión: realizaste la ganancia, cierra la caja.', 'Guadagno! Bene. Regola di gestione: incassato l’utile, chiudi la cassa.', 'Bénéfice ! Bien. Règle de gestion : le gain encaissé, on ferme la caisse.')],
    },
    violeta: {
      muito: [X('Isso é muito fake. Dava para tatuar um elefante em tamanho real.', 'That’s a lot of fakes. Enough to tattoo a life-size elephant.', 'Son muchos fakes. Alcanza para tatuar un elefante a tamaño real.', 'Sono tanti fakes. Ci tatui un elefante a grandezza naturale.', 'Ça fait beaucoup de fakes. De quoi tatouer un éléphant grandeur nature.')],
      perdeu: [X('A casa sempre ganha. Vamos para a nossa, então.', 'The house always wins. Let’s go to ours, then.', 'La casa siempre gana. Vamos a la nuestra, entonces.', 'La casa vince sempre. Allora torniamo alla nostra.', 'La maison gagne toujours. Rentrons à la nôtre, alors.')],
      ganhou: [X('Ganhou! Agora corre, que cassino cobra sorriso.', 'You won! Now run, casinos charge for smiles.', '¡Ganaste! Ahora corre, que el casino cobra la sonrisa.', 'Hai vinto! Adesso scappa, il casinò fa pagare i sorrisi.', 'Gagné ! Maintenant file, le casino facture les sourires.')],
    },
    indigo: {
      muito: [X('Com esse valor eu faria três ternos. E os ternos ficam.', 'I’d make three suits with that. And suits stay.', 'Con eso haría tres trajes. Y los trajes quedan.', 'Con quella cifra farei tre abiti. E gli abiti restano.', 'Avec cette somme, je ferais trois costumes. Et eux, ils restent.')],
      perdeu: [X('O carpete daqui já me avisava. Vamos embora?', 'The carpet here already warned me. Shall we leave?', 'La alfombra ya me lo advertía. ¿Nos vamos?', 'La moquette me l’aveva già detto. Andiamo via?', 'La moquette m’avait prévenu. On s’en va ?')],
      ganhou: [X('Parabéns. Sair agora é o acabamento perfeito.', 'Congratulations. Leaving now is the perfect finish.', 'Felicidades. Irse ahora es la terminación perfecta.', 'Complimenti. Uscire adesso è la rifinitura perfetta.', 'Félicitations. Partir maintenant, c’est la finition parfaite.')],
    },
    breno: {
      muito: [X('Para. Eu trabalho com risco e isso aqui não é risco, é matemática contra você.', 'Stop. I work with risk, and this isn’t risk, it’s math against you.', 'Para. Trabajo con riesgo y esto no es riesgo, es matemática en tu contra.', 'Fermati. Lavoro col rischio e questo non è rischio, è matematica contro di te.', 'Arrête. Je travaille avec le risque, et ça, c’est des maths contre toi.')],
      perdeu: [X('Regra que eu demorei anos para aprender: não tenta recuperar. Levanta e vai.', 'A rule that took me years: don’t chase it. Get up and go.', 'Una regla que me costó años: no intentes recuperar. Levántate y vete.', 'Una regola imparata in anni: non rincorrere le perdite. Alzati e vai.', 'Une règle que j’ai mis des années à apprendre : ne cours pas après tes pertes. Lève-toi.')],
      ganhou: [X('Ganhou! Agora faz o que ninguém faz: vai embora ganhando.', 'You won! Now do what no one does: leave while ahead.', '¡Ganaste! Ahora haz lo que nadie hace: irte ganando.', 'Hai vinto! Ora fai ciò che nessuno fa: vai via in vantaggio.', 'Gagné ! Maintenant, fais ce que personne ne fait : pars en gagnant.')],
    },
  };
  // ------------------------------------------------------------------ AS PERGUNTAS DA IMPRENSA (humilde, tranquilo, problemático, boçal)
  // (8.0.45, pedido do Herick: "deveria ter reações mais específicas para a situação") A REAÇÃO DO REPÓRTER a cada resposta do escândalo, na ordem das
  //   respostas (humilde, tranquilo, problemático, boçal). Antes vinha a frase do jeito do repórter ("os números não mentem"), que não conversa com o assunto.
  const REA = {
    cas_beb1: [
      X('Um pedido de desculpas claro. A torcida vai cobrar que ele seja cumprido.', 'A clear apology. The fans will hold you to it.', 'Una disculpa clara. La hinchada va a exigir que se cumpla.', 'Scuse chiare. I tifosi pretenderanno che vengano rispettate.', 'Des excuses claires. Les supporters veilleront à ce qu’elles soient tenues.'),
      X('Assumir já é um começo. Vamos acompanhar o que o clube decide.', 'Owning it is a start. We’ll follow what the club decides.', 'Asumirlo ya es un comienzo. Vamos a seguir lo que decida el club.', 'Assumersi la colpa è già un inizio. Seguiremo cosa decide il club.', 'Assumer, c’est déjà un début. Nous suivrons la décision du club.'),
      X('Dirigir depois de beber não é vida particular, {0}. É a vida de quem está na rua.', 'Driving after drinking isn’t private life, {0}. It’s the life of whoever is on the street.', 'Manejar después de beber no es vida privada, {0}. Es la vida de quien está en la calle.', 'Guidare dopo aver bevuto non è vita privata, {0}. È la vita di chi è per strada.', 'Conduire après avoir bu, ce n’est pas la vie privée, {0}. C’est la vie de ceux qui sont dans la rue.'),
      X('Você acabou de dizer isso ao vivo, {0}. O clube e a polícia de trânsito também estão ouvindo.', 'You just said that live, {0}. The club and the traffic police are listening too.', 'Acabas de decir eso en vivo, {0}. El club y la policía de tránsito también están escuchando.', 'L’hai appena detto in diretta, {0}. Anche il club e la polizia stradale stanno ascoltando.', 'Vous venez de dire cela en direct, {0}. Le club et la police de la route écoutent aussi.'),
    ],
    cas_beb2: [
      X('Então a resposta vem no próximo jogo. A torcida vai estar olhando.', 'Then the answer comes in the next match. The fans will be watching.', 'Entonces la respuesta llega en el próximo partido. La hinchada va a estar mirando.', 'Allora la risposta arriva alla prossima partita. I tifosi staranno a guardare.', 'Alors la réponse viendra au prochain match. Les supporters regarderont.'),
      X('Fica registrado, {0}. A torcida vai cobrar essa promessa.', 'It’s on the record, {0}. The fans will hold you to that promise.', 'Queda registrado, {0}. La hinchada va a exigir esa promesa.', 'Resta agli atti, {0}. I tifosi ti chiederanno conto di questa promessa.', 'C’est enregistré, {0}. Les supporters vous rappelleront cette promesse.'),
      X('A noite é sua, {0}. Mas o volante depois da bebida não foi assunto só seu.', 'The night is yours, {0}. But the steering wheel after the drinks wasn’t only your business.', 'La noche es tuya, {0}. Pero el volante después de beber no fue asunto solo tuyo.', 'La serata è tua, {0}. Ma il volante dopo aver bevuto non era affare solo tuo.', 'La soirée vous appartient, {0}. Mais le volant après l’alcool ne regardait pas que vous.'),
      X('E no dia em que o gol não sair, {0}? Essa frase vai voltar.', 'And on the day the goal doesn’t come, {0}? That line will come back.', '¿Y el día que el gol no salga, {0}? Esa frase va a volver.', 'E il giorno in cui il gol non arriva, {0}? Questa frase tornerà.', 'Et le jour où le but ne viendra pas, {0} ? Cette phrase reviendra.'),
    ],
    cas_bat1: [
      X('Palavras duras com você mesmo, {0}. Ainda bem que ninguém mais se feriu.', 'Hard words on yourself, {0}. Thankfully no one else was hurt.', 'Palabras duras contigo, {0}. Menos mal que nadie más salió herido.', 'Parole dure con te stesso, {0}. Per fortuna nessun altro si è fatto male.', 'Des mots durs envers vous-même, {0}. Heureusement, personne d’autre n’a été blessé.'),
      X('Sem desculpa esfarrapada. Agora é esperar a decisão da lei e do clube.', 'No lame excuses. Now we wait for the law and the club to decide.', 'Sin excusas baratas. Ahora toca esperar la decisión de la ley y del club.', 'Nessuna scusa campata in aria. Ora si aspetta la decisione della legge e del club.', 'Pas de fausse excuse. Reste à attendre la décision de la justice et du club.'),
      X('O poste não bebeu, {0}. A pergunta era sobre quem estava ao volante.', 'The lamp post didn’t drink, {0}. The question was about who was at the wheel.', 'El poste no bebió, {0}. La pregunta era sobre quién iba al volante.', 'Il palo non ha bevuto, {0}. La domanda riguardava chi era al volante.', 'Le poteau n’avait pas bu, {0}. La question portait sur celui qui tenait le volant.'),
      X('Um poste se troca, sim. Uma pessoa na calçada, não. Fica a frase.', 'A lamp post can be replaced, yes. A person on the sidewalk can’t. The line stays.', 'Un poste se cambia, sí. Una persona en la vereda, no. Queda la frase.', 'Un palo si sostituisce, sì. Una persona sul marciapiede, no. La frase resta.', 'Un poteau se remplace, oui. Une personne sur le trottoir, non. La phrase restera.'),
    ],
    cas_bat2: [
      X('O vestiário vai ouvir isso. Boa recuperação, {0}.', 'The locker room will hear that. Get well soon, {0}.', 'El vestuario va a escuchar eso. Buena recuperación, {0}.', 'Lo spogliatoio lo sentirà. Buona guarigione, {0}.', 'Le vestiaire l’entendra. Bon rétablissement, {0}.'),
      X('Tratamento em dia e cabeça no lugar. Boa recuperação, {0}.', 'Treatment on schedule and a clear head. Get well soon, {0}.', 'Tratamiento al día y cabeza en su lugar. Buena recuperación, {0}.', 'Cure in regola e testa a posto. Buona guarigione, {0}.', 'Des soins suivis et la tête froide. Bon rétablissement, {0}.'),
      X('Os companheiros vão ler essa frase amanhã, {0}. E vão entrar em campo sem você.', 'Your teammates will read that line tomorrow, {0}. And they’ll take the pitch without you.', 'Tus compañeros van a leer esa frase mañana, {0}. Y van a entrar a la cancha sin ti.', 'I compagni leggeranno questa frase domani, {0}. E scenderanno in campo senza di te.', 'Vos coéquipiers liront cette phrase demain, {0}. Et ils entreront sur le terrain sans vous.'),
      X('Quem entrar no seu lugar vai jogar com essa frase na cabeça, {0}.', 'Whoever takes your place will play with that line in mind, {0}.', 'Quien entre en tu lugar va a jugar con esa frase en la cabeza, {0}.', 'Chi prenderà il tuo posto giocherà con questa frase in testa, {0}.', 'Celui qui prendra votre place jouera avec cette phrase en tête, {0}.'),
    ],
  };
  const S_ = (id, quando, q, r) => ({ id, quando, q, r, rea: REA[id] || null, direto: true });   // (8.0.45) rea: a reação própria de cada resposta (imprensa.js)
  const SITS = [
    S_('cas_beb1', 'cas_beb', X('Há um vídeo seu saindo de um cassino e dirigindo depois de beber. O que você tem a dizer?', 'There’s a video of you leaving a casino and driving after drinking. What do you have to say?', 'Hay un video tuyo saliendo de un casino y manejando después de beber. ¿Qué tienes para decir?', 'C’è un video di te che esci da un casinò e guidi dopo aver bevuto. Cos’hai da dire?', 'Une vidéo vous montre quittant un casino et conduisant après avoir bu. Qu’avez-vous à dire ?'), [
      X('Eu errei, e errei feio. Podia ter machucado alguém. Peço desculpas e não vai se repetir.', 'I was wrong, badly wrong. I could have hurt someone. I apologize and it won’t happen again.', 'Me equivoqué, y feo. Pude haber lastimado a alguien. Pido disculpas y no se va a repetir.', 'Ho sbagliato, e di brutto. Potevo fare male a qualcuno. Chiedo scusa e non si ripeterà.', 'J’ai eu tort, gravement. J’aurais pu blesser quelqu’un. Je présente mes excuses et cela ne se reproduira pas.'),
      X('Foi uma decisão ruim numa noite de folga. Já conversei com o clube e assumo a responsabilidade.', 'It was a bad decision on a night off. I’ve talked to the club and I take responsibility.', 'Fue una mala decisión en una noche libre. Ya hablé con el club y asumo la responsabilidad.', 'È stata una pessima decisione in una serata libera. Ho già parlato col club e mi assumo la responsabilità.', 'C’était une mauvaise décision un soir de repos. J’ai parlé au club et j’assume.'),
      X('Vocês não têm o que fazer? Eu cheguei em casa inteiro. Cuidem da vida de vocês.|Vocês não têm o que fazer? Eu cheguei em casa inteira. Cuidem da vida de vocês.', 'Don’t you have anything better to do? I got home in one piece. Mind your own lives.|Don’t you have anything better to do? I got home in one piece. Mind your own lives.', '¿No tienen nada que hacer? Llegué a casa entero. Ocúpense de su vida.|¿No tienen nada que hacer? Llegué a casa entera. Ocúpense de su vida.', 'Non avete niente da fare? Sono arrivato a casa intero. Pensate alla vostra vita.|Non avete niente da fare? Sono arrivata a casa intera. Pensate alla vostra vita.', 'Vous n’avez rien d’autre à faire ? Je suis rentré entier. Occupez-vous de votre vie.|Vous n’avez rien d’autre à faire ? Je suis rentrée entière. Occupez-vous de votre vie.'),
      X('Eu dirijo melhor depois de três copos do que metade de vocês sóbrios.', 'I drive better after three glasses than half of you do sober.', 'Manejo mejor con tres copas que la mitad de ustedes sobrios.', 'Guido meglio dopo tre bicchieri che metà di voi da sobri.', 'Je conduis mieux après trois verres que la moitié d’entre vous à jeun.')]),
    S_('cas_beb2', 'cas_beb', X('Cassino e bebida na semana de jogo: a torcida pode confiar no seu profissionalismo?', 'Casino and drinks in a match week: can the fans trust your professionalism?', 'Casino y alcohol en semana de partido: ¿la hinchada puede confiar en tu profesionalismo?', 'Casinò e alcol nella settimana della partita: i tifosi possono fidarsi della tua professionalità?', 'Casino et alcool en semaine de match : les supporters peuvent-ils croire en votre professionnalisme ?'), [
      X('Hoje eu entendo quem duvida. Confiança se reconquista no treino e no jogo, não com discurso.', 'Today I understand the doubters. Trust is won back in training and in matches, not with speeches.', 'Hoy entiendo a quien duda. La confianza se recupera en el entrenamiento y en el partido, no con discursos.', 'Oggi capisco chi dubita. La fiducia si riconquista in allenamento e in partita, non coi discorsi.', 'Aujourd’hui, je comprends ceux qui doutent. La confiance se regagne à l’entraînement et en match, pas avec des discours.'),
      X('Pode. Foi um deslize fora de campo, e eu vou corrigir. Dentro de campo nada muda.', 'They can. It was a slip off the pitch, and I’ll fix it. On the pitch nothing changes.', 'Puede. Fue un desliz fuera de la cancha y lo voy a corregir. Dentro de la cancha nada cambia.', 'Possono. È stato uno scivolone fuori dal campo, e lo correggerò. In campo non cambia nulla.', 'Ils le peuvent. C’était un écart hors du terrain, et je vais le corriger. Sur le terrain, rien ne change.'),
      X('A minha folga é minha. Quem paga o ingresso compra noventa minutos, não a minha noite.', 'My time off is mine. Whoever buys a ticket buys ninety minutes, not my night.', 'Mi descanso es mío. El que paga la entrada compra noventa minutos, no mi noche.', 'Il mio tempo libero è mio. Chi paga il biglietto compra novanta minuti, non la mia serata.', 'Mon repos m’appartient. Qui paie sa place achète quatre-vingt-dix minutes, pas ma soirée.'),
      X('Profissionalismo é fazer gol. Enquanto eu resolver, eu comemoro onde eu quiser.', 'Professionalism is scoring goals. As long as I deliver, I celebrate wherever I want.', 'Profesionalismo es hacer goles. Mientras yo resuelva, festejo donde quiera.', 'Professionalità è fare gol. Finché risolvo io, festeggio dove voglio.', 'Le professionnalisme, c’est marquer. Tant que je fais la différence, je fête où je veux.')]),
    S_('cas_bat1', 'cas_bat', X('Você bateu num poste depois de beber no cassino. Como explica isso para quem torce por você?', 'You hit a lamp post after drinking at the casino. How do you explain that to the people who support you?', 'Chocaste contra un poste después de beber en el casino. ¿Cómo se lo explicas a quien te apoya?', 'Hai preso un palo dopo aver bevuto al casinò. Come lo spieghi a chi tifa per te?', 'Vous avez percuté un poteau après avoir bu au casino. Comment l’expliquez-vous à ceux qui vous soutiennent ?'), [
      X('Não tem explicação, tem vergonha. Eu podia ter tirado uma vida. Peço perdão a todos.', 'There’s no explanation, only shame. I could have taken a life. I ask everyone’s forgiveness.', 'No hay explicación, hay vergüenza. Pude haber quitado una vida. Pido perdón a todos.', 'Non c’è spiegazione, c’è vergogna. Potevo togliere una vita. Chiedo perdono a tutti.', 'Il n’y a pas d’explication, il y a de la honte. J’aurais pu ôter une vie. Je demande pardon à tous.'),
      X('Eu bebi, dirigi e bati. Está errado do começo ao fim. Vou cumprir o que a lei e o clube decidirem.', 'I drank, I drove and I crashed. It’s wrong from start to finish. I’ll accept whatever the law and the club decide.', 'Bebí, manejé y choqué. Está mal de principio a fin. Voy a cumplir lo que decidan la ley y el club.', 'Ho bevuto, ho guidato e ho sbattuto. È sbagliato dall’inizio alla fine. Accetterò ciò che decideranno la legge e il club.', 'J’ai bu, j’ai conduit et j’ai percuté. C’est mal du début à la fin. J’accepterai ce que la loi et le club décideront.'),
      X('O poste estava mal sinalizado e a rua, escura. E essa pergunta é para me derrubar, eu sei.', 'The post was badly marked and the street was dark. And that question is meant to bring me down, I know.', 'El poste estaba mal señalizado y la calle, oscura. Y esa pregunta es para hundirme, lo sé.', 'Il palo era segnalato male e la strada era buia. E quella domanda è per affossarmi, lo so.', 'Le poteau était mal signalé et la rue, sombre. Et cette question est faite pour me couler, je le sais.'),
      X('Poste se troca. Jogador como eu, não. Próxima pergunta.', 'A lamp post can be replaced. A player like me can’t. Next question.', 'Un poste se cambia. Un jugador como yo, no. Siguiente pregunta.', 'Un palo si sostituisce. Un giocatore come me, no. Prossima domanda.', 'Un poteau, ça se remplace. Un joueur comme moi, non. Question suivante.')]),
    S_('cas_bat2', 'cas_bat', X('Você se lesionou no acidente e desfalca o time. O que diz aos companheiros?', 'You got injured in the crash and the team will miss you. What do you say to your teammates?', 'Te lesionaste en el accidente y dejas al equipo sin ti. ¿Qué les dices a tus compañeros?', 'Ti sei infortunato nell’incidente e la squadra resta senza di te. Cosa dici ai compagni?', 'Vous vous êtes blessé dans l’accident et l’équipe sera privée de vous. Que dites-vous à vos coéquipiers ?'), [
      X('Que eu falhei com eles. Vou pedir desculpas a cada um, olhando no olho, e voltar melhor.', 'That I let them down. I’ll apologize to each one, face to face, and come back better.', 'Que les fallé. Voy a pedirle disculpas a cada uno, mirándolo a los ojos, y volver mejor.', 'Che li ho delusi. Chiederò scusa a ognuno, guardandolo negli occhi, e tornerò migliore.', 'Que je les ai laissés tomber. Je m’excuserai auprès de chacun, les yeux dans les yeux, et je reviendrai meilleur.'),
      X('Que o erro foi meu e a recuperação também vai ser. Vou fazer o tratamento certinho.', 'That the mistake was mine and so is the recovery. I’ll follow the treatment to the letter.', 'Que el error fue mío y la recuperación también. Voy a hacer el tratamiento al pie de la letra.', 'Che l’errore è mio e anche il recupero. Seguirò le cure alla lettera.', 'Que l’erreur est la mienne, et la rééducation aussi. Je suivrai le traitement à la lettre.'),
      X('Eles que se virem um pouco. Sempre fui eu que carreguei esse time.', 'Let them manage for a while. I’m the one who has always carried this team.', 'Que se arreglen un rato. Siempre fui yo quien cargó a este equipo.', 'Che si arrangino un po’. Sono sempre stato io a trascinare questa squadra.', 'Qu’ils se débrouillent un peu. C’est toujours moi qui ai porté cette équipe.'),
      X('Que aproveitem a vaga. Quando eu voltar, ela é minha de novo.', 'Tell them to enjoy the spot. When I’m back, it’s mine again.', 'Que aprovechen el puesto. Cuando vuelva, es mío otra vez.', 'Che si godano il posto. Quando torno, è di nuovo mio.', 'Qu’ils profitent de la place. À mon retour, elle est de nouveau à moi.')]),
  ];

  function criar(C) {
    const { api, M, t, dd, mt, card, avisoCard, pagar, receber, passar, gravar, raiz } = C, S = api.S;
    const L = { R: null, P: null, vinheta: null, camb: false, falou: {}, som: null, emo: null, tAmb: 6 };   // o estado vivo (some quando ele sai)
    // (8.0.45) a frase polêmica guardada é de uma entrevista do cassino: as perguntas daqui entram na imprensa já na chegada à cidade, para a
    //   pergunta "Na última entrevista, você disse..." conseguir citar a frase (antes saía com as aspas vazias)
    try { const P = dd().pro, pol = P && P.imp && P.imp.polemica; if (pol && /^cas_/.test(pol.sit || '')) Fases.carregar('imprensa').then((m) => { if (m && m.addSits) m.addSits(SITS); }).catch(() => {}); } catch (e) { /* sem carreira */ }
    const rnd = (a, b) => a + Math.random() * (b - a), pick = (v) => v[Math.floor(Math.random() * v.length)];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const dc = () => { const d = dd(); if (!d.cas) d.cas = {}; return d.cas; };
    const noite = () => { const d = dd(); return (d.dia | 0) - (d.hora < 12 ? 1 : 0); };   // a noite é a do dia em que começou (como no bar)
    const alc = () => { const c = dc(), n = noite(); if (!c.alc || c.alc.dia !== n) c.alc = { dia: n, n: 0 }; return c.alc; };
    const hoje = () => { const c = dc(), n = noite(); if (!c.hoje || c.hoje.dia !== n) c.hoje = { dia: n, saldo: 0, rod: 0 }; return c.hoje; };
    const bebado = () => alc().n >= BEBADO_EM;
    const fakes = () => dd().fakes | 0;
    const par = () => { try { return C.parJunto(); } catch (e) { return null; } };
    const fechando = () => { const h = dd().hora; return h >= H_FECHA || h < 5; };
    const fala = (q, txt) => api.fala(q, txt);
    // uma fala sem repetir a última do mesmo grupo
    const semRepetir = (grupo, lista) => { let k = pick(lista); if (lista.length > 1 && k === L.falou[grupo]) k = lista.find((q) => q !== k); L.falou[grupo] = k; return k; };
    // a fala de quem veio junto para um evento: a do jeito dele (quando existe) entra no sorteio com as de todo mundo
    function falaPar(ev) {
      const p = par(); if (!p) return '';
      const lista = ((FP[p.id] || {})[ev] || []).concat(FP.todos[ev] || []); if (!lista.length) return '';
      return t(semRepetir('par_' + ev, lista));
    }
    // ---------------------------------------------------------------- O SOM (8.0.44, pedido do Herick): sons próprios de cada jogo, todos
    //   passando por um filtro passa-baixa (o som "abafado" de salão, como o de uma máquina antiga). Sem áudio no aparelho, segue mudo.
    function audio() {
      // (8.2.1) o som do cassino sai pelo áudio do jogo (volume de efeitos). Antes abria um segundo contexto de áudio: dois ao mesmo tempo disputavam a mesma saída no celular
      const A = typeof Som !== 'undefined' ? Som.audio : null; if (!A || Som.mudo) return null;
      if (L.som && L.som.ctx === A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return L.som; }
      const ctx = A.ctx, lp = ctx.createBiquadFilter(), out = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1150; lp.Q.value = 0.8; out.gain.value = 0.9; lp.connect(out); out.connect(A.efeitos || A.mestre);
      const n = Math.floor(ctx.sampleRate * 0.6), bf = ctx.createBuffer(1, n, ctx.sampleRate), ch = bf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;   // o chiado (cartas, cascos, copos)
      return (L.som = { ctx, lp, ruido: bf });
    }
    function bip(f, dur, tipo, vol, quando, f1) {
      try { const a = audio(); if (!a) return; const o = a.ctx.createOscillator(), g = a.ctx.createGain(), t0 = a.ctx.currentTime + (quando || 0); o.type = tipo || 'square'; o.frequency.setValueAtTime(f, t0); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        g.gain.setValueAtTime(vol || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur); o.connect(g); g.connect(a.lp); o.start(t0); o.stop(t0 + dur + 0.02); } catch (e) { /* sem som */ }
    }
    function chiado(dur, vol, quando, freq) {
      try { const a = audio(); if (!a) return; const src = a.ctx.createBufferSource(), g = a.ctx.createGain(), bp = a.ctx.createBiquadFilter(), t0 = a.ctx.currentTime + (quando || 0); src.buffer = a.ruido; bp.type = 'bandpass'; bp.frequency.value = freq || 800; bp.Q.value = 1.2;
        g.gain.setValueAtTime(vol || 0.05, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur); src.connect(bp); bp.connect(g); g.connect(a.lp); src.start(t0, Math.random() * 0.3, dur + 0.02); } catch (e) { /* sem som */ }
    }
    const SOM = {
      ganhou: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => bip(f, 0.16, 'square', 0.07, i * 0.085)); },
      perdeu: () => { [311, 262, 208, 156].forEach((f, i) => bip(f, 0.22, 'triangle', 0.09, i * 0.13)); },
      moedas: (n) => { for (let i = 0; i < Math.min(14, n); i++) { bip(1500 + Math.random() * 500, 0.07, 'triangle', 0.07, i * 0.07); chiado(0.03, 0.03, i * 0.07, 2400); } },   // as moedas caindo na bandeja
      tique: () => bip(820, 0.018, 'square', 0.035),                                  // a bolinha passando pelas casas da roleta
      bolaCai: () => { [0, 0.09, 0.16, 0.21].forEach((q, i) => { bip(700 - i * 90, 0.03, 'square', 0.05, q); chiado(0.02, 0.04, q, 1600); }); },   // a bolinha quicando até parar
      carta: (q) => chiado(0.05, 0.1, q || 0, 1900),                                   // a carta deslizando no feltro
      alavanca: () => { bip(180, 0.12, 'sawtooth', 0.07, 0, 90); chiado(0.08, 0.05, 0.02, 500); },
      rolo: () => bip(300 + Math.random() * 60, 0.02, 'square', 0.025),
      roloPara: (r) => { bip(140, 0.1, 'sine', 0.16, 0, 80); chiado(0.04, 0.06, 0, 900 + r * 200); },   // o tranco de cada rolo parando
      sino: () => { [0, 0.28].forEach((q) => { bip(880, 0.5, 'sine', 0.1, q); bip(1320, 0.4, 'sine', 0.05, q); }); },   // a largada
      galope: () => { chiado(0.035, 0.08, 0, 420); chiado(0.03, 0.06, 0.07, 360); },
      copo: () => { bip(2100, 0.12, 'sine', 0.06); bip(2650, 0.09, 'sine', 0.04, 0.02); chiado(0.25, 0.035, 0.05, 1400); },   // o copo no balcão e a bebida servida
      torcida: () => chiado(0.9, 0.06, 0, 700),
      longe: () => { const k = Math.random(); if (k < 0.4) bip(1400 + Math.random() * 400, 0.06, 'triangle', 0.02); else if (k < 0.7) [0, 0.08, 0.16].forEach((q) => bip(1700, 0.05, 'triangle', 0.016, q)); else chiado(0.04, 0.022, 0, 1500); },   // o salão ao fundo
    };
    const somGanhou = SOM.ganhou, somPerdeu = SOM.perdeu;

    // ================================================================ O PAINEL DOS JOGOS (#csP)
    function css() {
      if (document.getElementById('csCss')) return; const st = document.createElement('style'); st.id = 'csCss';
      st.textContent = '#csP{position:fixed;inset:0;z-index:22;display:flex;background:rgba(10,4,6,.84);padding:calc(8px + env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px));box-sizing:border-box}'
        + '#csP .cx{margin:auto;width:min(720px,100%);max-height:100%;box-sizing:border-box;background:#1c0d12;border:3px solid #c9a043;box-shadow:0 6px 0 rgba(0,0,0,.5);color:#f4f4ec;padding:8px 10px;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:8px;overflow:hidden}'
        + '#csP .esq{display:flex;flex-direction:column;gap:4px;min-width:0;min-height:0}#csP .topo{display:flex;justify-content:space-between;align-items:baseline;gap:8px}'
        + '#csP h3{margin:0;font:700 14px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}#csP .sd{font:700 13px/1.2 var(--font-display,monospace);color:#9dffb0;white-space:nowrap}'
        + '#csP canvas{width:100%;aspect-ratio:9/5;min-height:0;flex:0 1 auto;object-fit:contain;image-rendering:pixelated;background:#0c2a1a;border:2px solid #5a3a14;box-sizing:border-box;touch-action:manipulation}'
        + '#csP p{margin:0;font:600 12px/1.3 var(--font-body,sans-serif)}#csP .msg{min-height:2.6em}#csP .cmp{color:#ffd9a0;min-height:1.3em}'
        + '#csP .dir{display:flex;flex-direction:column;gap:5px;min-width:0;min-height:0}#csP .ap{display:grid;grid-template-columns:44px 1fr 44px;gap:5px;align-items:stretch}'
        + '#csP .ap span{display:flex;align-items:center;justify-content:center;background:#0c0608;border:2px solid #5a3a14;font:700 13px/1 var(--font-display,monospace);color:#f2c230}'
        + '#csP .ops{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;min-height:0;align-content:start}'
        + '#csP button{min-height:44px;margin:0;padding:3px 4px;border:2px solid #c9a043;background:#3a1620;color:#f4f4ec;font:700 12px/1.15 var(--font-display,monospace);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:manipulation}'
        + '#csP button small{font:600 12px/1 var(--font-body,sans-serif);color:#ffd9a0}#csP button.pri{background:#c9a043;color:#1c0d12}#csP button.pri small{color:#3a1620}#csP button:disabled{opacity:.4}#csP button.com{flex-direction:row;justify-content:flex-start;gap:6px;text-align:left;padding-left:6px}#csP button.com div{display:flex;flex-direction:column;gap:2px;min-width:0}#csP button canvas.ic{width:30px;height:30px;flex:0 0 30px;aspect-ratio:auto;border:0;background:none;image-rendering:pixelated}#csP button:active{transform:translateY(1px)}';
      document.head.appendChild(st);
    }
    function fecharPainel() { const el = document.getElementById('csP'); if (el) el.remove(); L.P = null; }
    function abrirPainel(tit, comAposta) {
      css(); fecharPainel();
      const mk = (tag, cls, pai) => { const e = document.createElement(tag); if (cls) e.className = cls; if (pai) pai.appendChild(e); return e; };
      const el = mk('div'); el.id = 'csP'; const cx = mk('div', 'cx', el), esq = mk('div', 'esq', cx), topo = mk('div', 'topo', esq), h = mk('h3', '', topo), sd = mk('b', 'sd', topo);
      const cv = mk('canvas', '', esq); cv.width = 720; cv.height = 400;   // (8.0.44) o dobro dos pontos (o desenho continua em 360 x 200): em tela menor o texto do desenho não perde pixels
      const msg = mk('p', 'msg', esq), cmp = mk('p', 'cmp', esq), dir = mk('div', 'dir', cx), ap = mk('div', 'ap', dir), ops = mk('div', 'ops', dir);
      h.textContent = tit; const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
      const c = dc(); let iAp = clamp(CHIPS.indexOf(c.aposta | 0), 0, CHIPS.length - 1); if (CHIPS.indexOf(c.aposta | 0) < 0) iAp = 1;
      const P = { el, cv, g, vivo: () => el.isConnected,
        saldo: () => { sd.textContent = t(TX.saldo, fakes()); },
        msg: (s) => { msg.textContent = s || ''; }, cmp: (s) => { const p = par(); cmp.textContent = s && p ? p.nome + ': ' + s : ''; },
        valor: () => CHIPS[iAp],
        // os botões da vez: [{ k, t, sub, w (de 6 colunas), pri, off }]; devolve o k do que ele tocou
        escolher: (lista) => new Promise((ok) => {
          ops.textContent = '';
          for (const o of lista) { const b = mk('button', o.pri ? 'pri' : '', ops); b.type = 'button'; b.style.gridColumn = 'span ' + (o.w || 3); if (o.cor) b.style.background = o.cor; b.disabled = !!o.off; let cx2 = b; if (o.ic != null) { b.classList.add('com'); const ci = mk('canvas', 'ic', b); ci.width = ci.height = 10; desenhaIco(ci.getContext('2d'), o.ic, 0, 0, 1, !!o.off); cx2 = mk('div', '', b); }   // (8.0.44) o desenho do produto ao lado do nome
            const a = mk('span', '', cx2); a.textContent = o.t; if (o.sub) { const sm = mk('small', '', cx2); sm.textContent = o.sub; } b.onclick = () => { try { api.som(); } catch (e) { /* sem som */ } ok(o.k); }; }
        }),
        semOps: () => { ops.textContent = ''; } };
      if (comAposta) {
        const menos = mk('button', '', ap), val = mk('span', '', ap), mais = mk('button', '', ap); menos.type = mais.type = 'button'; menos.textContent = '-'; mais.textContent = '+';
        const pinta = () => { val.textContent = t(TX.aposta, CHIPS[iAp]); c.aposta = CHIPS[iAp]; };
        menos.onclick = () => { iAp = Math.max(0, iAp - 1); pinta(); try { api.som(); } catch (e) { /* sem som */ } }; mais.onclick = () => { iAp = Math.min(CHIPS.length - 1, iAp + 1); pinta(); try { api.som(); } catch (e) { /* sem som */ } }; pinta();
        P.travar = (on) => { menos.disabled = mais.disabled = !!on; };
      } else { ap.remove(); P.travar = () => {}; }
      raiz().appendChild(el); L.P = P; P.saldo(); return P;
    }
    // roda um desenho por "dur" ms (quadro(u), u de 0 a 1); tocar no desenho pula para o fim
    function animar(P, dur, quadro) {
      return new Promise((ok) => {
        const t0 = performance.now(); let pulou = false; const pula = () => { pulou = true; }; P.cv.addEventListener('pointerdown', pula);
        const fim = () => { P.cv.removeEventListener('pointerdown', pula); ok(); };
        const f = () => { if (!P.vivo()) return fim(); const u = pulou ? 1 : Math.min(1, (performance.now() - t0) / dur); try { quadro(u); } catch (e) { return fim(); } if (u >= 1) fim(); else requestAnimationFrame(f); };
        f();
      });
    }
    const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const px = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const txt = (g, s, x, y, tam, cor, al) => { g.font = '700 ' + tam + 'px monospace'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = cor; g.fillText(s, Math.round(x), Math.round(y)); };
    // paga a aposta (ou explica por que não deu) e, se o valor é alto, quem veio junto avisa
    function apostar(P, v) {
      if (v > fakes() && !dd().devInfinito) { P.msg(t(TX.semFakes)); return false; }
      if (!pagar(v)) { P.msg(t(TX.semFakes)); return false; }
      gravar(); P.saldo();   // grava já: fechar o jogo no meio da rodada não devolve a aposta
      if (v >= 1000 || v >= (fakes() + v) * 0.3) P.cmp(falaPar('muito')); else P.cmp('');
      return true;
    }
    // fecha a rodada: recebe, anota a noite, mexe nos espectros (apostar pesa no Problemático, como o bicho do bar) e passa o tempo
    function fecharRodada(P, v, volta, texto, horas) {
      const h = hoje(), c = dc(); if (volta > 0) receber(Math.round(volta));
      const liq = Math.round(volta) - v; h.saldo += liq; h.rod += 1; c.rodadas = (c.rodadas | 0) + 1;
      try { if (h.rod === 1) { Espectros.mover('tranquilo', -3, 'apostou no cassino'); if (Espectros.ganancia) Espectros.ganancia(3, 'apostou no cassino'); } else if (h.rod % 5 === 0) { Espectros.mover('tranquilo', -1, 'noite de apostas'); if (Espectros.ganancia) Espectros.ganancia(1, 'noite de apostas'); } } catch (e) { /* ok */ }
      passar(horas || 0.1); gravar(); P.saldo();
      const res = liq > 0 ? t(TX.ganhou, liq) : liq < 0 ? t(TX.perdeu, -liq) : t(TX.voltou);
      P.msg((texto ? texto + ' ' : '') + res + (fechando() ? '\n' + t(TX.fechando) : ''));
      if (liq > 0) { somGanhou(); P.cmp(falaPar('ganhou')); } else if (liq < 0) { somPerdeu(); P.cmp(falaPar('perdeu')); } else P.cmp('');
      return liq;
    }

    // ---------------------------------------------------------------- A ROLETA
    const corDe = (n) => (n === 0 ? '#1f9a4d' : VERM.has(n) ? '#b01828' : '#1c1c1f');
    function desenhaRoleta(P, pos, fim) {
      const g = P.g; px(g, '#0c3a22', 0, 0, 360, 200); px(g, '#5a3a14', 0, 58, 360, 4); px(g, '#5a3a14', 0, 126, 360, 4);
      const base = Math.floor(pos), fr = pos - base;
      for (let k = -6; k <= 6; k++) { const n = RODA[((base + k) % 37 + 37) % 37], x = 180 + (k - fr) * 44 - 21; px(g, corDe(n), x, 64, 42, 60); px(g, '#f2c230', x, 64, 42, 2); px(g, '#f2c230', x, 122, 42, 2); txt(g, String(n), x + 21, 95, 22, '#f4f4ec'); }
      px(g, '#f4f4ec', 177, 46, 6, 18); px(g, '#f4f4ec', 173, 46, 14, 5); px(g, '#f4f4ec', 177, 126, 6, 14);   // o marcador (a bolinha para aqui)
      if (fim != null) { px(g, corDe(fim), 150, 146, 60, 44); px(g, '#f2c230', 150, 146, 60, 3); txt(g, String(fim), 180, 170, 28, '#f4f4ec'); }
      else txt(g, 'SORTE GRANDE', 180, 26, 16, '#f2c230');
    }
    async function roleta() {
      if (fechando()) { await avisoCard(t(TX.fechando2), t(TX.aRol)); return; }
      const P = abrirPainel(t(TX.aRol), true), c = dc(); let num = c.num == null ? 17 : c.num | 0, pos = Math.floor(Math.random() * 37);
      P.msg(t(TX.rolDica)); desenhaRoleta(P, pos, null);
      while (P.vivo()) {
        const k = await P.escolher([{ k: 'v', t: t(TX.verm), sub: '2x', cor: '#8a1420' }, { k: 'p', t: t(TX.preto), sub: '2x', cor: '#1c1c1f' }, { k: 'par', t: t(TX.par), sub: '2x' }, { k: 'imp', t: t(TX.impar), sub: '2x' },
          { k: 'd1', t: t(TX.d1), sub: '3x', w: 2 }, { k: 'd2', t: t(TX.d2), sub: '3x', w: 2 }, { k: 'd3', t: t(TX.d3), sub: '3x', w: 2 },
          { k: 'n-', t: '-', w: 1 }, { k: 'n', t: t(TX.num, num), sub: '36x', w: 4, pri: true }, { k: 'n+', t: '+', w: 1 }, { k: 'sair', t: t(TX.sair), w: 6 }]);
        if (k === 'sair') break; if (k === 'n-') { num = (num + 36) % 37; continue; } if (k === 'n+') { num = (num + 1) % 37; continue; }
        const v = P.valor(); if (!apostar(P, v)) continue;
        c.num = num; P.semOps(); P.travar(true); P.msg(t(TX.pular));
        const r = Math.floor(Math.random() * 37), alvo = Math.floor(pos / 37) * 37 + 37 * 3 + RODA.indexOf(r), p0 = pos; let ult = -1;
        await animar(P, 3600, (u) => { const e = 1 - Math.pow(1 - u, 3); pos = p0 + (alvo - p0) * e; desenhaRoleta(P, pos, u >= 1 ? r : null); const q = Math.floor(pos); if (q !== ult) { ult = q; if (u < 0.97) SOM.tique(); } });
        pos = alvo; SOM.bolaCai();
        const m = k === 'v' ? (r && VERM.has(r) ? 2 : 0) : k === 'p' ? (r && !VERM.has(r) ? 2 : 0) : k === 'par' ? (r && r % 2 === 0 ? 2 : 0) : k === 'imp' ? (r % 2 === 1 ? 2 : 0) : k === 'd1' ? (r >= 1 && r <= 12 ? 3 : 0) : k === 'd2' ? (r >= 13 && r <= 24 ? 3 : 0) : k === 'd3' ? (r >= 25 ? 3 : 0) : (r === num ? 36 : 0);
        fecharRodada(P, v, v * m, t(TX.rolSaiu, r, t(r === 0 ? TX.verde : VERM.has(r) ? TX.verm : TX.preto).toLowerCase()), 0.12); P.travar(false);
        if (fechando()) { await P.escolher([{ k: 'sair', t: t(TX.sair), w: 6, pri: true }]); break; }
      }
      fecharPainel();
    }

    // ---------------------------------------------------------------- O VINTE E UM
    const NAIPE = [['#c8352b', ['.#.#.', '#####', '#####', '.###.', '..#..']], ['#c8352b', ['..#..', '.###.', '#####', '.###.', '..#..']], ['#1c1c1f', ['..#..', '.###.', '#####', '#####', '..#..', '.###.']], ['#1c1c1f', ['.###.', '.###.', '#####', '##.##', '..#..', '.###.']]];   // copas, ouros, espadas e paus
    const ROTULO = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const novaCarta = () => ({ v: 1 + Math.floor(Math.random() * 13), n: Math.floor(Math.random() * 4) });
    const soma = (mao) => { let s = 0, a = 0; for (const c of mao) { const x = c.v > 10 ? 10 : c.v; if (x === 1) { a++; s += 11; } else s += x; } while (s > 21 && a) { s -= 10; a--; } return s; };
    function desenhaCarta(g, c, x, y, virada) {
      px(g, '#1c1c1f', x - 1, y - 1, 46, 62);
      if (virada) { px(g, '#8a1420', x, y, 44, 60); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) px(g, '#c9a043', x + 4 + i * 8, y + 4 + j * 8, 4, 4); return; }
      px(g, '#f4f4ec', x, y, 44, 60); const [cor, bm] = NAIPE[c.n]; txt(g, ROTULO[c.v], x + 4, y + 12, 15, cor, 'left');
      for (let j = 0; j < bm.length; j++) for (let i = 0; i < 5; i++) if (bm[j][i] === '#') px(g, cor, x + 12 + i * 4, y + 28 + j * 4, 4, 4);
    }
    function desenha21(P, mesa, eu, esconde) {
      const g = P.g; px(g, '#0c3a22', 0, 0, 360, 200); px(g, '#145a34', 0, 96, 360, 2);
      mesa.forEach((c, i) => desenhaCarta(g, c, 14 + i * 50, 22, esconde && i === 1)); eu.forEach((c, i) => desenhaCarta(g, c, 14 + i * 50, 122));
      txt(g, t(TX.bjMesa, esconde ? '?' : soma(mesa)), 352, 12, 12, '#f2c230', 'right'); txt(g, t(TX.bjVoce, soma(eu)), 352, 110, 12, '#9dffb0', 'right');
    }
    async function vinteEUm() {
      if (fechando()) { await avisoCard(t(TX.fechando2), t(TX.a21)); return; }
      const P = abrirPainel(t(TX.a21), true); P.msg(t(TX.bjDica)); desenha21(P, [], [], false);
      while (P.vivo()) {
        const k0 = await P.escolher([{ k: 'dar', t: t(TX.bjDar), w: 6, pri: true }, { k: 'sair', t: t(TX.sair), w: 6 }]); if (k0 === 'sair') break;
        let v = P.valor(); if (!apostar(P, v)) continue;
        P.travar(true); P.msg('');
        const mesa = [novaCarta(), novaCarta()], eu = [novaCarta(), novaCarta()]; [0, 0.12, 0.24, 0.36].forEach((q) => SOM.carta(q)); desenha21(P, mesa, eu, true);
        let volta = 0, texto = '';
        if (soma(eu) === 21) { if (soma(mesa) === 21) volta = v; else { volta = v * 2.5; texto = t(TX.bj21); } }   // 21 de saída paga 2,5x (a aposta e mais uma vez e meia)
        else {
          let parou = false;
          while (!parou && soma(eu) < 21 && P.vivo()) {
            const pode = eu.length === 2 && (fakes() >= v || dd().devInfinito);
            const k = await P.escolher([{ k: 'pedir', t: t(TX.bjPedir), pri: true }, { k: 'parar', t: t(TX.bjParar) }, { k: 'dobrar', t: t(TX.bjDobrar), sub: t(TX.fk, v), w: 6, off: !pode }]);
            if (k === 'dobrar') { if (!pagar(v)) continue; gravar(); v *= 2; P.saldo(); eu.push(novaCarta()); parou = true; } else if (k === 'pedir') eu.push(novaCarta()); else parou = true;
            SOM.carta(); desenha21(P, mesa, eu, true);
          }
          P.semOps();
          if (soma(eu) > 21) texto = t(TX.bjEstourou);
          else {
            desenha21(P, mesa, eu, false); await espera(500);
            while (soma(mesa) < 17 && P.vivo()) { mesa.push(novaCarta()); SOM.carta(); desenha21(P, mesa, eu, false); await espera(550); }   // a mesa compra até 17
            const a = soma(eu), b = soma(mesa); if (b > 21) { volta = v * 2; texto = t(TX.bjMesaEst); } else if (a > b) volta = v * 2; else if (a === b) volta = v;
          }
        }
        if (!P.vivo()) break;
        desenha21(P, mesa, eu, false); fecharRodada(P, v, volta, texto, 0.12); P.travar(false);
        if (fechando()) { await P.escolher([{ k: 'sair', t: t(TX.sair), w: 6, pri: true }]); break; }
      }
      fecharPainel();
    }

    // ---------------------------------------------------------------- O CAÇA-NÍQUEIS
    const SOMA_P = FIG.reduce((s, f) => s + f.p, 0);
    const sorteiaFig = () => { let r = Math.random() * SOMA_P; for (let i = 0; i < FIG.length; i++) { r -= FIG[i].p; if (r < 0) return i; } return FIG.length - 1; };
    function desenhaFig(g, i, x, y, e) { const F = FIG[i]; for (let j = 0; j < 8; j++) for (let q = 0; q < 8; q++) { const ch = F.d[j][q]; if (ch !== '.') px(g, F.cor[ch], x + q * e, y + j * e, e, e); } }
    // (8.0.44) cada rolo é uma FITA de 20 figuras (o peso de cada figura é quantas vezes ela aparece): parar em qualquer casa tem a mesma
    //   chance, então a conta dos prêmios não muda. A janela mostra três linhas e a do meio é a que vale.
    const FITA = [0, 1, 2].map(() => { const f = []; FIG.forEach((F, i) => { for (let q = 0; q < F.p; q++) f.push(i); }); for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; } return f; });
    const NF = FITA[0].length;
    function desenhaSlot(P, pos, st) {                                   // pos: a casa de cada rolo (com fração); st: { luz, alav (0 a 1), ganhou }
      const g = P.g; for (let i = 0; i < 9; i++) px(g, i % 2 ? '#3a1620' : '#31111a', i * 40, 0, 40, 200);
      px(g, '#c9a043', 34, 3, 292, 24); px(g, '#1c0d12', 37, 6, 286, 18); txt(g, 'SORTE GRANDE', 180, 16, 14, '#ffd24a');
      for (let i = 0; i < 15; i++) px(g, (i + (st.luz ? 1 : 0)) % 2 ? '#fff2b0' : '#8a6a20', 41 + i * 19.6, 0, 6, 3);   // as lâmpadas do letreiro (alternam)
      px(g, '#6a6e76', 24, 30, 272, 134); px(g, '#c9ced4', 26, 32, 268, 130); px(g, '#8c9199', 26, 158, 268, 4); px(g, '#1c0d12', 34, 36, 252, 122);   // a moldura cromada e a janela
      for (let r = 0; r < 3; r++) {
        const x = 38 + r * 84, base = Math.floor(pos[r]), fr = pos[r] - base; px(g, '#f4f4ec', x, 38, 76, 118);
        g.save(); g.beginPath(); g.rect(x, 38, 76, 118); g.clip();
        for (let k = -2; k <= 2; k++) desenhaFig(g, FITA[r][((base + k) % NF + NF) % NF], x + 22, Math.round(97 - (k - fr) * 40) - 16, 4);   // a fita desce
        g.restore();
        px(g, 'rgba(20,8,12,0.42)', x, 38, 76, 22); px(g, 'rgba(20,8,12,0.42)', x, 134, 76, 22); px(g, 'rgba(255,255,255,0.35)', x + 2, 38, 3, 118);   // a curva do rolo: em cima e embaixo mais escuro, o brilho de lado
      }
      px(g, st.ganhou ? '#ffd24a' : 'rgba(224,58,58,0.55)', 34, 96, 252, 2); px(g, '#e03a3a', 28, 93, 6, 8); px(g, '#e03a3a', 286, 93, 6, 8);   // a linha que vale
      const by = 46 + (st.alav || 0) * 50; px(g, '#5a5e66', 304, 100, 14, 56); px(g, '#3a3e46', 304, 150, 14, 6); px(g, '#c9ced4', 309, by, 4, 104 - by); px(g, '#e03a3a', 303, by - 10, 16, 16); px(g, '#ff8a8a', 306, by - 8, 4, 4);   // a alavanca (desce quando ele puxa)
      px(g, '#5a5e66', 70, 164, 180, 5); px(g, '#1c0d12', 78, 165, 164, 3);                                                // a bandeja das moedas
      FIG.forEach((F, i) => { desenhaFig(g, i, 12 + i * 58, 178, 2); txt(g, F.m + 'x', 31 + i * 58, 187, 12, '#f4f4ec', 'left'); });
    }
    async function slots() {
      if (fechando()) { await avisoCard(t(TX.fechando2), t(TX.aSlot)); return; }
      const P = abrirPainel(t(TX.aSlot), true), pos = [0, 1, 2].map(() => Math.floor(Math.random() * NF)); P.msg(t(TX.slDica)); desenhaSlot(P, pos, {});
      while (P.vivo()) {
        const k = await P.escolher([{ k: 'girar', t: t(TX.slGirar), w: 6, pri: true }, { k: 'sair', t: t(TX.sair), w: 6 }]); if (k === 'sair') break;
        const v = P.valor(); if (!apostar(P, v)) continue;
        P.semOps(); P.travar(true); P.msg(t(TX.pular)); SOM.alavanca();
        const casa = [0, 1, 2].map(() => Math.floor(Math.random() * NF)), p0 = pos.slice(), alvo = casa.map((c, r) => { const b = Math.floor(p0[r] / NF) * NF + NF * (2 + r) + c; return b; }), fimR = [0.55, 0.78, 1], parou = [false, false, false]; let ult = -1;
        await animar(P, 2700, (u) => {
          for (let r = 0; r < 3; r++) { const x = Math.min(1, u / fimR[r]); pos[r] = p0[r] + (alvo[r] - p0[r]) * (1 - Math.pow(1 - x, 2.4)); if (x >= 1 && !parou[r]) { parou[r] = true; SOM.roloPara(r); } }
          const q = Math.floor(pos[2] * 2); if (q !== ult) { ult = q; if (u < 0.95) SOM.rolo(); }
          desenhaSlot(P, pos, { luz: Math.floor(u * 18) % 2 === 0, alav: u < 0.1 ? u / 0.1 : Math.max(0, 1 - (u - 0.1) / 0.18) });
        });
        for (let r = 0; r < 3; r++) pos[r] = alvo[r] % NF;
        const figs = casa.map((c, r) => FITA[r][c]), [a, b, c2] = figs; let m = 0, texto = t(TX.slNada);
        if (a === b && b === c2) { m = FIG[a].m; texto = t(TX.slTres); } else if (a === b || b === c2 || a === c2) { m = PAR_PAGA; texto = t(TX.slPar); }
        desenhaSlot(P, pos, { luz: true, ganhou: m > 0 }); fecharRodada(P, v, v * m, texto, 0.04); if (m > 0) SOM.moedas(m > 2 ? 14 : 5); P.travar(false);
        if (fechando()) { await P.escolher([{ k: 'sair', t: t(TX.sair), w: 6, pri: true }]); break; }
      }
      fecharPainel();
    }

    // ---------------------------------------------------------------- A CORRIDA DE CAVALOS (5 cavalos, 20% cada um)
    //   (8.0.44) a arte nova: a arquibancada, a cerca, a pista com as raias, a chegada quadriculada e cada cavalo com a sua pelagem
    //   (alazão, preto, tordilho, castanho e baio), a crina, o rabo, o galope em quatro quadros, a poeira e o jóquei debruçado.
    const PELO = ['#8a4a26', '#2a2422', '#a4a8b0', '#5a3420', '#c9a05a'], CRINA = ['#3a2414', '#0c0c0e', '#eceef0', '#1c1410', '#f4e8c0'];
    const PERNAS = [[[1, 8], [5, 7], [21, 7], [25, 8]], [[3, 7], [7, 6], [18, 6], [22, 7]], [[8, 6], [11, 5], [15, 5], [18, 6]], [[3, 7], [7, 6], [18, 6], [22, 7]]];   // [x, comprimento] de cada perna: esticado, meio, recolhido, meio
    function desenhaCavalo(g, x, y, i, f, corre) {
      const c = PELO[i], m = CRINA[i], sd = CAV_COR[i], q = corre ? f : 1, yy = y + (corre && q === 2 ? -1 : 0);
      px(g, 'rgba(0,0,0,0.25)', x - 1, y + 19, 30, 2);                                                                   // a sombra
      PERNAS[q].forEach(([lx, ln], n) => { const d = !corre ? 0 : q === 0 ? (n < 2 ? -4 : 4) : q === 2 ? (n < 2 ? 2 : -2) : (n < 2 ? -1 : 1), cp = n % 2 ? m : c; px(g, cp, x + lx, yy + 11, 3, 4); px(g, cp, x + lx + Math.round(d / 2), yy + 14, 3, 2); px(g, cp, x + lx + d, yy + 15, 3, ln - 4); px(g, '#1c1410', x + lx + d, yy + 10 + ln, 3, 2); });   // as pernas em dois pedaços (8.0.44: no quadro esticado as de trás vão para trás e as da frente para a frente) e os cascos
      px(g, c, x + 2, yy + 4, 22, 9); px(g, c, x, yy + 6, 4, 5); px(g, c, x + 20, yy - 2, 6, 9); px(g, c, x + 24, yy - 4, 8, 6); px(g, c, x + 30, yy - 1, 3, 3);   // o corpo, a garupa, o pescoço, a cabeça e o focinho
      px(g, m, x + 19, yy - 3, 3, 8); px(g, m, x + 25, yy - 6, 2, 3); px(g, '#0c0c0e', x + 28, yy - 3, 1, 1);             // a crina, a orelha e o olho
      px(g, m, x - 4, yy + 5 + (corre ? f % 2 : 2), 5, 3); px(g, m, x - 6, yy + 7 + (corre ? f % 2 : 3), 3, 3);          // o rabo (balança no galope)
      px(g, '#f4f4ec', x + 9, yy + 4, 8, 6); px(g, sd, x + 10, yy + 5, 6, 4);                                             // a manta com a cor do número
      px(g, sd, x + 11, yy - 3, 7, 7); px(g, '#f4f4ec', x + 11, yy + 1, 6, 2); px(g, '#f2c9a0', x + 15, yy - 7, 4, 4); px(g, sd, x + 14, yy - 9, 6, 3); px(g, sd, x + 19, yy - 8, 2, 1); px(g, '#1c1410', x + 17, yy - 1, 6, 1);   // o jóquei debruçado: a camisa, a calça, o rosto, o boné e a rédea
    }
    function desenhaCorrida(P, prog, tempo, vencedor, meu) {
      const g = P.g; px(g, '#6aa8e0', 0, 0, 360, 14); px(g, '#8ec4ec', 0, 14, 360, 10);
      px(g, '#5a5e66', 0, 24, 360, 26); px(g, '#3a3e46', 0, 24, 360, 3); px(g, '#c9a043', 0, 50, 360, 2);                 // a arquibancada
      for (let i = 0; i < 130; i++) px(g, ['#e03a3a', '#f2c230', '#f4f4ec', '#3a8ac8', '#4fae4a', '#f2c9a0'][(i * 7) % 6], (i * 37) % 358, 29 + ((i * 13) % 19) - (vencedor != null && (i + Math.floor(tempo * 8)) % 2 ? 1 : 0), 2, 2);   // a torcida (pula na chegada)
      px(g, '#3f8a3a', 0, 52, 360, 10); px(g, '#f4f4ec', 0, 56, 360, 1); for (let i = 0; i < 19; i++) px(g, '#f4f4ec', i * 20 + 4, 56, 2, 5);   // a grama e a cerca
      for (let i = 0; i < 5; i++) { const y = 62 + i * 26; px(g, i % 2 ? '#a8763a' : '#b5834a', 0, y, 360, 26); for (let q = 0; q < 12; q++) px(g, '#96672f', (q * 31 + i * 11) % 356, y + 6 + ((q * 7) % 14), 3, 1); px(g, '#c9a06a', 0, y + 25, 360, 1); px(g, i === meu ? '#f4f4ec' : '#1c1c1f', 0, y + 4, 17, 18); px(g, CAV_COR[i], 1, y + 6, 14, 14); txt(g, String(i + 1), 8, y + 14, 12, '#1c1c1f'); if (i === meu) px(g, 'rgba(255,255,255,0.14)', 17, y, 343, 25); }   // (o cavalo em que ele apostou: a moldura branca e a raia mais clara)
      px(g, '#3f8a3a', 0, 192, 360, 8);
      for (let j = 0; j < 16; j++) { px(g, j % 2 ? '#1c1c1f' : '#f4f4ec', 332, 62 + j * 8.2, 4, 9); px(g, j % 2 ? '#f4f4ec' : '#1c1c1f', 336, 62 + j * 8.2, 4, 9); } px(g, '#f4f4ec', 330, 44, 2, 18); px(g, '#e03a3a', 332, 44, 10, 6);   // a chegada quadriculada e a bandeirinha
      for (let i = 0; i < 5; i++) {
        const x = 18 + prog[i] * 282, y = 67 + i * 26, corre = prog[i] > 0 && (prog[i] < 1 || vencedor == null), f = Math.floor(tempo * 12 + i * 1.3) % 4;
        if (corre && tempo > 0) { px(g, 'rgba(214,184,136,0.7)', x - 9 - f * 2, y + 15, 4, 3); px(g, 'rgba(214,184,136,0.45)', x - 15 - f * 2, y + 13, 3, 3); }   // a poeira
        desenhaCavalo(g, Math.round(x), y, i, f, corre && tempo > 0);
      }
      if (vencedor != null) { const nm = (vencedor + 1) + ' ' + t(CAV[vencedor]); g.font = '700 12px monospace'; const lw = Math.min(352, Math.ceil(g.measureText(nm).width) + 20); px(g, '#1c0d12', 180 - lw / 2, 5, lw, 19); px(g, CAV_COR[vencedor], 180 - lw / 2, 22, lw, 2); txt(g, nm, 180, 15, 12, '#f2c230'); }   // (só o nome: a frase inteira vai na linha de baixo do painel)
    }
    async function cavalos() {
      if (fechando()) { await avisoCard(t(TX.fechando2), t(TX.aCav)); return; }
      const P = abrirPainel(t(TX.aCav), true); P.msg(t(TX.cavDica, t(TX.slDica).indexOf('1,2') >= 0 ? String(PAGA_CAVALO).replace('.', ',') : String(PAGA_CAVALO))); desenhaCorrida(P, [0, 0, 0, 0, 0], 0, null);   // (a vírgula só nos idiomas que usam vírgula)   (8.1.4: este comando estava dentro do comentário)
      while (P.vivo()) {
        const ops = CAV.map((n, i) => ({ k: i, t: (i + 1) + ' ' + t(n), cor: i === 2 ? '#8a6a10' : CAV_COR[i] === '#e03a3a' ? '#8a1420' : i === 1 ? '#1f4f7a' : i === 3 ? '#1f6a2a' : '#5a2a7a', w: i < 4 ? 3 : 6 })); ops.push({ k: 'sair', t: t(TX.sair), w: 6 });
        const k = await P.escolher(ops); if (k === 'sair') break;
        const v = P.valor(); if (!apostar(P, v)) continue;
        P.semOps(); P.travar(true); P.msg(t(TX.pular)); SOM.sino();
        const venc = Math.floor(Math.random() * 5);   // a mesma chance para os cinco
        const T = [0, 1, 2, 3, 4].map((i) => (i === venc ? 1 : 1.03 + Math.random() * 0.11)), fz = T.map(() => [1 + Math.random() * 2, Math.random() * 6.28]), prog = [0, 0, 0, 0, 0]; let passo = 0;
        await animar(P, 8500, (u) => {
          for (let i = 0; i < 5; i++) { const x = u / T[i]; prog[i] = clamp(x + 0.05 * Math.sin(u * 6.28 * fz[i][0] + fz[i][1]) * u * (1 - u) * 4, 0, 1); }   // (o balanço some no fim: quem cruza primeiro é sempre o sorteado)
          desenhaCorrida(P, prog, u * 8.5 + 0.01, u >= 1 ? venc : null, k); const q = Math.floor(u * 34); if (q !== passo) { passo = q; if (u < 0.98) SOM.galope(); }
        });
        SOM.torcida(); fecharRodada(P, v, k === venc ? v * PAGA_CAVALO : 0, t(TX.cavVenceu, t(CAV[venc])), 0.2); P.travar(false);
        if (fechando()) { await P.escolher([{ k: 'sair', t: t(TX.sair), w: 6, pri: true }]); break; }
      }
      fecharPainel();
    }

    // ================================================================ O BAR
    async function vomitar() {
      const J = S().jog; try { if (J.sentado && api.levantar) api.levantar(); } catch (e) { /* nada */ }
      J.andando = false; J.rota = null; J.yaw = J.yawAlvo = LESTE;         // de lado para a câmera: dá para ver ele curvado
      const P = par() && M.comp && M.comp.ator ? M.comp.ator() : null;     // quem veio junto dá espaço (fica atrás dele, olhando) em vez de ficar no caminho
      if (P) { try { if (M.comp.prender) M.comp.prender(true); } catch (e) { /* nada */ } P.rota = null; P.andando = false; P.x = J.x - 1.0; P.z = J.z + 0.45; P.yaw = P.yawAlvo = Math.atan2(-(J.z - P.z), J.x - P.x); }
      await api.esperar(250); J.vomita = 0.001; await api.esperar(3400); J.vomita = 0;
      if (P) { try { if (M.comp.prender) M.comp.prender(false); } catch (e) { /* nada */ } }
    }
    // (8.0.44, pedido do Herick) a pixel art de cada produto do bar (10 x 10), na mesma ordem das BEBIDAS
    const ICO = [
      { cor: { W: '#fff8e0', Y: '#f2b830', G: '#c9ced4' }, d: ['.WWWWWW...', 'WWWWWWWW..', '.YYYYYYGG.', '.YYYYYY.G.', '.YWYYYY.G.', '.YWYYYY.G.', '.YWYYYYGG.', '.YYYYYY...', '.YYYYYY...', '.GGGGGG...'] },   // o chope
      { cor: { C: '#cfe8f4', L: '#b8e06a', D: '#3f8a3a', R: '#e03a3a' }, d: ['......R...', '.....R....', '.CCCCRCC..', '.CLLLRLC..', '.CLDLLLC..', '.CLLLDLC..', '.CLDLLLC..', '.CLLLLLC..', '.CCCCCCC..', '..........'] },   // a caipirinha
      { cor: { C: '#cfe8f4', A: '#c8862a', I: '#f4f8ff' }, d: ['..........', '..........', '.C.....C..', '.C.....C..', '.CIIAAAC..', '.CIIAIIC..', '.CAAAIIC..', '.CAAAAAC..', '.CCCCCCC..', '..........'] },   // o uísque com gelo
      { cor: { C: '#cfe8f4', P: '#f4e8a0', B: '#ffffff' }, d: ['..CPPPC...', '..CPBPC...', '..CPPPC...', '..CPBPC...', '...CPC....', '....C.....', '....C.....', '....C.....', '..CCCCC...', '..........'] },   // a taça de espumante
      { cor: { S: '#c9ced4', G: '#2f8a3a', R: '#c8352b', W: '#f4f4ec' }, d: ['..SSSSS...', '..GGGGG...', '..GGGGG...', '..RRRRR...', '..RWWWR...', '..RRRRR...', '..GGGGG...', '..GGGGG...', '..SSSSS...', '..........'] },   // a lata de guaraná
      { cor: { T: '#2a64b8', B: '#9ed0f0', W: '#f4f4ec' }, d: ['...TT.....', '...BB.....', '..BBBB....', '..BBBB....', '..WWWW....', '..WWWW....', '..BBBB....', '..BBBB....', '..BBBB....', '..........'] },   // a garrafa de água
      { cor: { Y: '#f2c230', R: '#c8352b', W: '#f4f4ec' }, d: ['...Y...Y..', '.Y.Y.Y.Y..', '.Y.YYY.Y..', '.YYYYYYY..', '.RRRRRRR..', '.RRWWWRR..', '.RRWWWRR..', '..RRRRR...', '..RRRRR...', '..........'] },   // as fritas
    ];
    function desenhaIco(g, i, x, y, e, apagado) { const F = ICO[i]; if (!F) return; for (let j = 0; j < 10; j++) for (let q = 0; q < 10; q++) { const ch = F.d[j][q]; if (ch !== '.') { g.fillStyle = apagado ? '#4a3a3e' : F.cor[ch]; g.fillRect(x + q * e, y + j * e, e, e); } } }
    function desenhaBar(P, sel) {
      const g = P.g, a = alc(); px(g, '#2a1810', 0, 0, 360, 200); px(g, '#5a3a1c', 14, 8, 332, 62); px(g, '#f2d890', 18, 12, 324, 54); px(g, '#5a3a1c', 18, 38, 324, 3);   // a prateleira iluminada
      const CG = ['#3f8a3a', '#c8352b', '#f2c230', '#3a64b8', '#f4f4ec', '#8a5a2b', '#b05ac8'];
      for (let r = 0; r < 2; r++) for (let i = 0; i < 20; i++) { const hgt = 14 + ((i * 3 + r) % 3) * 3, x = 24 + i * 16, y = (r ? 66 : 38) - hgt; px(g, CG[(i + r * 3) % CG.length], x, y, 7, hgt); px(g, CG[(i + r * 3) % CG.length], x + 2, y - 4, 3, 4); px(g, 'rgba(255,255,255,0.4)', x + 1, y + 2, 1, hgt - 4); }
      px(g, '#8a5a2b', 0, 124, 360, 8); px(g, '#c9a043', 0, 132, 360, 2); px(g, '#5a3a1c', 0, 134, 360, 66);                                            // o balcão
      px(g, 'rgba(0,0,0,0.3)', 146, 120, 60, 4); desenhaIco(g, sel, 142, 62 - (sel === 3 ? 6 : 0), 7);                                                  // o pedido em cima do balcão
      txt(g, t(BEBIDAS[sel][0]), 180, 146, 12, '#f4f4ec');
      txt(g, t(TX.doses), 8, 176, 12, '#ffd9a0', 'left');
      for (let i = 0; i < CORTE_EM; i++) { const x = 150 + i * 36; px(g, i >= BEBADO_EM - 1 ? '#c8352b' : '#8a6a20', x, 158, 28, 34); px(g, '#3a2414', x + 2, 160, 24, 30); desenhaIco(g, 0, x + 4, 164, 2, i >= a.n); }   // as doses da noite (da terceira em diante a borda é vermelha: bêbado)
    }
    async function bar() {
      if (fechando()) { await avisoCard(t(TX.fechando2), t(TX.aBar)); return; }
      const d = dd(), c = dc(), a = alc(), h = hoje();
      // o bartender reage à noite dele: bebeu e veio dirigindo, está ganhando, está perdendo, ou a primeira vez
      const oi = a.n === 2 && C.meuVeic() ? TX.barVolante : h.saldo >= 500 ? TX.barGanha : h.saldo <= -500 ? TX.barPerde : !c.viuBar ? TX.barOi : null;
      if (oi && L.falou.bar !== oi) { L.falou.bar = oi; c.viuBar = true; await fala('csBar', t(oi)); try { Dialogo.esconder(); } catch (e) { /* nada */ } }
      const P = abrirPainel(t(TX.aBar), false); let sel = c.barSel | 0, passouMal = false; if (sel < 0 || sel >= BEBIDAS.length) sel = 0;
      P.msg(t(c.corte === noite() ? TX.barCorteTxt : TX.barTxt));
      while (P.vivo()) {
        const cortado = c.corte === noite(); desenhaBar(P, sel);
        const ops = BEBIDAS.map(([n, p, tipo], i) => ({ k: i, t: t(n), sub: tipo === 'alc' && cortado ? t(TX.cortado) : t(TX.fk, p), off: tipo === 'alc' && cortado, ic: i, w: 3 })); ops.push({ k: 'sair', t: t(TX.nada), w: 3 });
        const r = await P.escolher(ops); if (r === 'sair' || !P.vivo()) break;
        if (fechando()) { P.msg(t(TX.fechando2)); await P.escolher([{ k: 'sair', t: t(TX.sair), w: 6, pri: true }]); break; }
        const [, p, tipo] = BEBIDAS[r]; sel = c.barSel = r; desenhaBar(P, sel);
        if (!pagar(p)) { P.msg(t(TX.semFakes)); continue; }
        P.saldo(); passar(0.2); SOM.copo(); P.cmp('');
        if (tipo === 'com') { d.fome = Math.max(0, (d.fome || 0) - 1); d.comidas = (d.comidas || 0) + 1; d.comeuDia = d.dia; gravar(); P.msg(t(TX.fritas)); continue; }
        if (tipo === 'beb') { gravar(); P.msg(t(TX.nBar) + ': ' + t(TX.semAlc)); continue; }
        a.n += 1; try { Espectros.mover('saudavel', -2, 'bebeu no cassino'); } catch (e) { /* ok */ }
        if (a.n === BEBADO_EM) { d.ressacaDia = noite() + 1; try { Espectros.mover('disciplinado', -4, 'porre no cassino'); Espectros.condicao('refeicaoPesada', true); } catch (e) { /* ok */ } }   // bêbado: a ressaca do dia seguinte (a mesma do bar) e, até o PRÓXIMO JOGO, seja quando for, corre menos e recupera o fôlego mais devagar (a condição que vale até a próxima partida)
        gravar(); desenhaBar(P, sel);
        if (a.n >= CORTE_EM) { passouMal = true; break; }
        P.msg(t(a.n === 1 ? TX.b1 : a.n === 2 ? TX.b2 : a.n === 3 ? TX.b3 : TX.b4)); if (a.n === BEBADO_EM) P.cmp(falaPar('bebe3'));
      }
      fecharPainel();
      if (passouMal) {                                                    // a quinta: passa mal e o bartender corta o álcool
        const pj = par(); await fala('jog', t(TX.b5)); try { Dialogo.esconder(); } catch (e) { /* nada */ } await vomitar();
        c.corte = noite(); try { Espectros.mover('tranquilo', -2, 'passou mal no cassino'); } catch (e) { /* ok */ } gravar();
        await fala('csBar', t(TX.corte)); if (pj) await fala('mtComp', falaPar('bebe5'));
      }
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
    }
    // o caixa: diz como está a noite dele (o saldo das apostas de hoje) e lembra como a casa funciona
    async function caixa() {
      const h = hoje(), a = alc();
      await fala('csCaixa', h.rod ? t(h.saldo > 0 ? TX.cxGanha : h.saldo < 0 ? TX.cxPerde : TX.cxZero, Math.abs(h.saldo), h.rod) : t(TX.cxOi));
      if (a.n >= BEBADO_EM && C.meuVeic()) await fala('csCaixa', t(TX.cxChave));
      try { Dialogo.esconder(); } catch (e) { /* nada */ }
    }
    // os dois clientes sentados: a primeira fala reage à noite dele; depois, as do jeito de cada um, sem repetir
    const papo = (id, lista, reage) => async () => {
      const r = reage(); const k = r && L.falou[id + 'r'] !== r ? r : semRepetir(id, lista); if (k === r) L.falou[id + 'r'] = r;
      await fala(id, t(k)); try { Dialogo.esconder(); } catch (e) { /* nada */ }
    };

    // ================================================================ A SALA
    function construir(A) {
      const k = C.K(), pxl = C.pxl, VIN = '#4a1420', VIN2 = '#6a1c2a', OURO = '#c9a043', MAD = '#3a2414', MAD2 = '#5a3a1c', FELTRO = '#1f7a45', PRETO = '#1c1c1f', CZ = '#c9ced4';
      const B = C.sala(A, { W: 20, D: 13, H: 3.2, fundo: 0x120608, dist: 8.4, baixo: VIN, alto: VIN2, friso: OURO, porta: '#8a6a20', capacho: '#a01828', piso: C.PISO.lajota('#5a1a26', '#4a141e') }), { x0, x1, z0, z1 } = B;
      const bx = (w, h, dp, c, x, y, z) => B.box(w, h, dp, c, x, y, z), bq = (x, z, w, dp) => B.bloq(x, z, w, dp), dc2 = (o) => B.decal(o);
      const banq = (x, z, fx, fz) => { bx(0.34, 0.06, 0.34, '#8a1420', x, 0.66, z); bx(0.08, 0.66, 0.08, CZ, x, 0, z); bx(0.3, 0.03, 0.3, '#8c9199', x, 0, z); bq(x, z, 0.3, 0.3); const i = B.sentar(x, z, fx, fz, 0.72); B.R.assentos[i].sair = [-fx, -fz]; return i; };   // (8.0.44) a.sair: ele chega e levanta por trás da banqueta (pela frente fica o balcão: ele dava a volta por dentro)
      const placa = (txt2, x, y, z, w, cor) => { bx(w, 0.56, 0.05, PRETO, x, y, z); dc2({ x, y: y + 0.28, z: z + 0.03, w: w - 0.06, h: 0.5, ry: 0, ppm: 64, d: (g, W, H) => { pxl(g, PRETO, 0, 0, W, H); pxl(g, cor, 0, 0, W, 2); pxl(g, cor, 0, H - 2, W, 2); k.texto(g, txt2, W / 2, H / 2 + 1, Math.round(H * 0.72), cor); } }); };
      // ---- o tapete vermelho da porta ao salão e o tapete central (o desenho de losangos dourados)
      dc2({ x: 0, y: 0.008, z: 4.6, w: 1.8, h: 3.6, ry: 0, plano: 'h', ppm: 10, d: (g, W, H) => { pxl(g, '#a01828', 0, 0, W, H); pxl(g, OURO, 0, 0, 2, H); pxl(g, OURO, W - 2, 0, 2, H); } });
      dc2({ x: -0.5, y: 0.007, z: 0.6, w: 4.4, h: 3.4, ry: 0, plano: 'h', ppm: 12, d: (g, W, H) => { pxl(g, '#7a1a2a', 0, 0, W, H); pxl(g, OURO, 2, 2, W - 4, 2); pxl(g, OURO, 2, H - 4, W - 4, 2); pxl(g, OURO, 2, 2, 2, H - 4); pxl(g, OURO, W - 4, 2, 2, H - 4); for (let y = 10; y < H - 8; y += 10) for (let x = 10 + ((y / 10) % 2) * 5; x < W - 8; x += 10) pxl(g, '#c9a043', x, y, 3, 3); } });

      // ================================ O BAR (fundo, no meio): o balcão, a prateleira de garrafas iluminada e as banquetas
      bx(5.4, 1.02, 0.62, MAD, 0, 0, -4.95); bx(5.6, 0.06, 0.76, MAD2, 0, 1.02, -4.95); bx(5.4, 0.06, 0.04, OURO, 0, 0.5, -4.63); bq(0, -4.95, 5.6, 0.76);
      bx(5.2, 1.7, 0.3, MAD, 0, 0.9, z0 + 0.17); bx(5.0, 0.04, 0.3, MAD2, 0, 1.45, z0 + 0.2); bx(5.0, 0.04, 0.3, MAD2, 0, 2.0, z0 + 0.2); bx(4.9, 1.4, 0.02, '#f2d890', 0, 1.0, z0 + 0.33);   // (o fundo claro: as garrafas aparecem contra a luz)
      { const CG = ['#3f8a3a', '#c8352b', '#f2c230', '#3a64b8', '#f4f4ec', '#8a5a2b', '#b05ac8']; for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { const hg = 0.26 + ((i * 3 + j) % 3) * 0.05; bx(0.1, hg, 0.1, CG[(i + j * 3) % CG.length], -2.25 + i * 0.3, 1.49 + j * 0.55, z0 + 0.42); bx(0.04, 0.08, 0.04, CG[(i + j * 3) % CG.length], -2.25 + i * 0.3, 1.49 + j * 0.55 + hg, z0 + 0.42); } }
      for (let i = 0; i < 3; i++) { bx(0.08, 0.14, 0.08, '#f4f4ec', -1.9 + i * 1.5, 1.08, -4.9); bx(0.07, 0.03, 0.07, '#f2c230', -1.9 + i * 1.5, 1.2, -4.9); }   // os copos de chope no balcão
      bx(0.34, 0.3, 0.3, CZ, 2.3, 1.08, -5.0); bx(0.06, 0.26, 0.06, PRETO, 2.3, 1.38, -4.9);                                      // a chopeira
      placa('BAR', 0, 2.62, z0 + 0.12, 2.0, '#ffd24a');
      for (const sx of [-1.8, -0.6, 0.6, 1.8]) banq(sx, -4.25, 0, -1);
      for (const sx of [-1.5, 1.5]) B.ac(sx, -3.7, 0.9, TX.aBar, bar);   // (8.0.44) o bar também atende de quem está nas banquetas das pontas
      B.npc({ id: 'csBar', seed: 911, fem: false, x: 0, z: -5.7, yaw: SUL, cores: ['#f4f4ec', PRETO, '#f4f4ec', PRETO], nome: t(TX.nBar), voz: 1, ax: 0, az: -3.5, txt: TX.aBar, fn: bar });

      // ================================ OS CAVALOS (fundo, à esquerda): o guichê com a grade dourada e o telão da pista
      bx(3.2, 1.02, 0.62, MAD, -7.2, 0, -4.95); bx(3.4, 0.06, 0.76, MAD2, -7.2, 1.02, -4.95); bq(-7.2, -4.95, 3.4, 0.76);
      for (let i = 0; i < 9; i++) bx(0.03, 0.7, 0.03, OURO, -8.6 + i * 0.35, 1.08, -4.95); bx(3.2, 0.05, 0.05, OURO, -7.2, 1.78, -4.95);
      bx(3.3, 1.2, 0.08, PRETO, -7.2, 1.85, z0 + 0.06);
      dc2({ x: -7.2, y: 2.45, z: z0 + 0.11, w: 3.1, h: 1.04, ry: 0, ppm: 48, d: (g, W, H) => {
        pxl(g, '#3f8a3a', 0, 0, W, H); pxl(g, '#7ab8e8', 0, 0, W, 3); pxl(g, '#5a5e66', 0, 3, W, 5); for (let q = 0; q < 60; q++) pxl(g, ['#e03a3a', '#f2c230', '#f4f4ec', '#3a8ac8'][q % 4], (q * 13) % W, 4 + (q * 7) % 3, 1, 1);   // (8.0.44) a arquibancada com a torcida
        for (let i = 0; i < 5; i++) { const y = 9 + i * 8; pxl(g, i % 2 ? '#a8763a' : '#b5834a', 0, y, W, 8); const x = 30 + ((i * 37) % 70); pxl(g, '#6a4428', x, y + 2, 9, 4); pxl(g, '#6a4428', x + 8, y, 3, 4); pxl(g, CAV_COR[i], x + 3, y, 3, 3); pxl(g, CAV_COR[i], 2, y + 2, 4, 4); }
        for (let j = 0; j < 10; j++) pxl(g, j % 2 ? '#1c1c1f' : '#f4f4ec', W - 12, 9 + j * 4, 2, 4);
      } });
      B.npc({ id: 'csGui', seed: 923, fem: false, x: -7.2, z: -5.7, yaw: SUL, cores: ['#1f6a3d', PRETO, '#f4f4ec', PRETO], nome: t(TX.nGui), voz: 2, ax: -7.2, az: -3.6, txt: TX.aCav, fn: cavalos });

      // ================================ O CAIXA (fundo, à direita): a cabine gradeada, o cofre e a placa
      bx(2.6, 1.02, 0.62, MAD, 6.6, 0, -4.95); bx(2.8, 0.06, 0.76, MAD2, 6.6, 1.02, -4.95); bq(6.6, -4.95, 2.8, 0.76);
      for (let i = 0; i < 8; i++) bx(0.03, 1.2, 0.03, OURO, 5.4 + i * 0.34, 1.08, -4.95); bx(2.6, 0.05, 0.05, OURO, 6.6, 2.28, -4.95);
      bx(1.0, 1.3, 0.7, '#5a5e66', 7.2, 0, z0 + 0.4); bx(0.3, 0.3, 0.04, CZ, 7.2, 0.7, z0 + 0.77); bx(0.06, 0.12, 0.06, PRETO, 7.2, 0.79, z0 + 0.8);   // o cofre
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) bx(0.16, 0.05, 0.16, ['#c8352b', '#3a64b8', '#f2c230'][i], 5.7 + i * 0.22, 1.08 + j * 0.05, -4.9);   // as pilhas de fichas
      placa('CAIXA', 6.6, 2.45, z0 + 0.12, 2.4, '#ffd24a');
      B.npc({ id: 'csCaixa', seed: 979, fem: true, x: 6.2, z: -5.7, yaw: SUL, cores: ['#f4f4ec', '#8a1420', '#f4f4ec', PRETO], nome: t(TX.nCaixa), voz: 0, ax: 5.9, az: -3.6, txt: TX.aCaixa, fn: caixa });

      // ================================ OS CAÇA-NÍQUEIS (parede da direita): quatro máquinas com a tela acesa e as banquetas
      for (let i = 0; i < 4; i++) {
        const mz = -3.6 + i * 1.3, mx = x1 - 0.42; bx(0.7, 1.75, 0.86, ['#8a1420', '#1f4f7a', '#8a1420', '#1f4f7a'][i], mx, 0, mz); bx(0.74, 0.1, 0.9, OURO, mx, 1.75, mz); bx(0.3, 0.06, 0.7, PRETO, mx - 0.4, 0.86, mz);
        bx(0.5, 0.36, 0.9, PRETO, mx + 0.1, 1.85, mz); bx(0.22, 0.06, 0.6, CZ, mx - 0.46, 0.7, mz); for (const sz of [-0.41, 0.41]) bx(0.05, 1.3, 0.05, '#ffd24a', mx - 0.36, 0.36, mz + sz);   // (8.0.44) o letreiro em cima, a bandeja das moedas e as faixas de luz
        dc2({ x: mx - 0.16, y: 2.03, z: mz, w: 0.84, h: 0.3, ry: -Math.PI / 2, ppm: 48, d: (g, W, H) => { pxl(g, '#1c0d12', 0, 0, W, H); for (let q = 0; q < W; q += 4) { pxl(g, '#ffd24a', q + 1, 0, 2, 2); pxl(g, '#ffd24a', q + 1, H - 2, 2, 2); } k.texto(g, ['777', 'JACKPOT', 'BONUS', '777'][i], W / 2, H / 2 + 1, Math.round(H * 0.56), i % 2 ? '#9dffb0' : '#ff5a5a'); } });
        bx(0.04, 0.3, 0.04, CZ, mx - 0.2, 1.0, mz + 0.5); bx(0.09, 0.09, 0.09, '#e03a3a', mx - 0.2, 1.3, mz + 0.5); bq(mx - 0.1, mz, 0.95, 0.9);   // a alavanca
        dc2({ x: mx - 0.36, y: 1.36, z: mz, w: 0.62, h: 0.5, ry: -Math.PI / 2, ppm: 48, d: (g, W, H) => { pxl(g, '#f4f4ec', 0, 0, W, H); pxl(g, PRETO, 0, 0, W, 2); pxl(g, PRETO, 0, H - 2, W, 2); for (let r = 0; r < 3; r++) { const F = FIG[(i + r * 2) % FIG.length]; for (let j = 0; j < 8; j++) for (let q = 0; q < 8; q++) { const ch = F.d[j][q]; if (ch !== '.') pxl(g, F.cor[ch], 2 + r * 10 + q, 8 + j, 1, 1); } if (r) pxl(g, PRETO, r * 10, 0, 1, H); } } });
        if (i < 3) banq(x1 - 1.35, mz, 1, 0);
      }
      banq(x1 - 1.35, 0.3, 1, 0);
      B.ac(x1 - 1.9, -1.65, 1.5, TX.aSlot, slots);

      // ================================ A ROLETA (meio, à esquerda): a mesa de feltro com a roda e o pano das apostas
      bx(2.9, 0.74, 1.4, MAD, -4.6, 0, 0.6); bx(3.0, 0.06, 1.5, MAD2, -4.6, 0.74, 0.6); bx(2.8, 0.02, 1.3, FELTRO, -4.6, 0.8, 0.6); bq(-4.6, 0.6, 3.0, 1.5);
      k.prisma(B, -5.5, 0.6, 0.5, 0.82, 0.9, MAD, 12); k.prisma(B, -5.5, 0.6, 0.42, 0.9, 0.93, '#8a1420', 12); k.prisma(B, -5.5, 0.6, 0.3, 0.93, 0.95, PRETO, 12); k.prisma(B, -5.5, 0.6, 0.08, 0.95, 1.06, OURO, 8);
      dc2({ x: -4.05, y: 0.823, z: 0.6, w: 1.7, h: 1.0, ry: 0, plano: 'h', ppm: 40, d: (g, W, H) => { pxl(g, FELTRO, 0, 0, W, H); const cw = (W - 4) / 12, ch = (H - 14) / 3; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { const n = i * 3 + (3 - j); pxl(g, VERM.has(n) ? '#b01828' : '#1c1c1f', 2 + i * cw, 2 + j * ch, cw - 1, ch - 1); } pxl(g, '#f4f4ec', 2, H - 11, W - 4, 1); pxl(g, '#b01828', 2, H - 9, (W - 4) / 2 - 1, 7); pxl(g, '#1c1c1f', W / 2 + 1, H - 9, (W - 4) / 2 - 1, 7); } });
      for (let i = 0; i < 3; i++) bx(0.12, 0.04 + i * 0.03, 0.12, ['#c8352b', '#f2c230', '#3a64b8'][i], -3.5 + i * 0.16, 0.82, 1.12);
      B.npc({ id: 'csCrup', seed: 934, fem: false, x: -4.6, z: -0.5, yaw: SUL, cores: ['#8a1420', PRETO, '#f4f4ec', PRETO], nome: t(TX.nCrup), voz: 1, ax: -4.3, az: 2.0, txt: TX.aRol, fn: roleta });

      // ================================ O VINTE E UM (meio, à direita): a mesa, as cartas e as banquetas
      bx(2.5, 0.74, 1.2, MAD, 3.6, 0, 0.6); bx(2.6, 0.06, 1.3, MAD2, 3.6, 0.74, 0.6); bx(2.4, 0.02, 1.1, FELTRO, 3.6, 0.8, 0.6); bq(3.6, 0.6, 2.6, 1.3);
      for (let i = 0; i < 2; i++) { bx(0.16, 0.012, 0.22, '#f4f4ec', 3.3 + i * 0.22, 0.822, 0.3); bx(0.16, 0.012, 0.22, '#f4f4ec', 2.8 + i * 0.22, 0.822, 0.9); } bx(0.18, 0.1, 0.26, '#8a1420', 4.5, 0.82, 0.3);   // as cartas na mesa e o baralho
      for (let i = 0; i < 3; i++) bx(0.12, 0.05 + i * 0.03, 0.12, ['#f2c230', '#c8352b', '#3a64b8'][i], 4.2 + i * 0.16, 0.82, 0.95);
      const BJ_MOCA = banq(2.9, 1.6, 0, -1); banq(4.3, 1.6, 0, -1);
      B.npc({ id: 'csCart', seed: 945, fem: true, x: 3.6, z: -0.4, yaw: SUL, cores: ['#8a1420', PRETO, '#f4f4ec', PRETO], nome: t(TX.nCart), voz: 0, ax: 4.3, az: 2.35, txt: TX.a21, fn: vinteEUm });
      B.npc({ id: 'csMoca', seed: 958, fem: true, x: 2.9, z: 1.6, senta: 0.72, yaw: NORTE, congela: true, cores: ['#2a8a8a', '#2a2a30', '#f4f4ec', '#c8352b'], nome: t(TX.nMoca), voz: 0, ax: 2.1, az: 2.3, txt: TX.aPapo, fn: papo('csMoca', [TX.m1, TX.m2, TX.m3], () => (bebado() ? TX.mBebado : null)) });

      // ================================ O CANTO DAS POLTRONAS (frente, à esquerda): duas poltronas, a mesinha e o abajur
      const polt = (x, z, vira) => { bx(0.8, 0.34, 0.76, '#2a5a3a', x, 0.1, z); bx(0.16, 0.74, 0.76, '#2a5a3a', x - vira * 0.4, 0.1, z); for (const sz of [-0.38, 0.38]) bx(0.8, 0.22, 0.12, '#1f4a2e', x, 0.44, z + sz); bx(0.66, 0.1, 0.62, PRETO, x, 0, z); bq(x, z, 0.92, 0.9); return B.sentar(x + vira * 0.05, z, vira, 0, 0.5); };
      const POLT_VELHO = polt(-8.9, 4.5, 1); polt(-6.5, 4.5, -1); k.mesaRedonda(B, -7.7, 4.5, 0.36, MAD2); bx(0.1, 0.14, 0.1, '#f4f4ec', -7.8, 0.74, 4.42); bx(0.2, 0.02, 0.26, '#f4ecd8', -7.56, 0.74, 4.58);   // (a xícara e o programa das corridas)
      bx(0.26, 0.03, 0.26, OURO, -9.5, 0, 5.75); bx(0.04, 1.4, 0.04, OURO, -9.5, 0.03, 5.75); bx(0.36, 0.3, 0.36, '#f2d890', -9.5, 1.43, 5.75); bq(-9.5, 5.75, 0.3, 0.3);   // o abajur de pé
      k.planta(B, -5.6, 5.9, 1.3); k.planta(B, -9.45, -2.6, 1.2);
      B.npc({ id: 'csVelho', seed: 961, fem: false, x: -8.85, z: 4.5, senta: 0.5, yaw: LESTE, congela: true, cores: ['#8a6a4a', '#3a3a40', '#f4f4ec', '#3a2414'], nome: t(TX.nVelho), voz: 2, ax: -7.7, az: 3.5, txt: TX.aPapo, fn: papo('csVelho', [TX.v1, TX.v2, TX.v3], () => { const s = hoje().saldo; return s >= 300 ? TX.vGanha : s <= -300 ? TX.vPerde : null; }) });

      // ================================ A ESTÁTUA DO CAVALO DOURADO (frente, à direita), no pedestal com o cordão de veludo
      { const ex = 7.2, ez = 4.7; bx(1.5, 0.5, 0.9, PRETO, ex, 0, ez); bx(1.6, 0.06, 1.0, OURO, ex, 0.5, ez); bq(ex, ez, 1.7, 1.1);
        bx(0.9, 0.36, 0.3, OURO, ex, 1.06, ez); bx(0.22, 0.42, 0.26, OURO, ex + 0.42, 1.3, ez); bx(0.36, 0.2, 0.22, OURO, ex + 0.6, 1.6, ez); bx(0.08, 0.3, 0.1, OURO, ex - 0.5, 1.1, ez);   // o corpo, o pescoço, a cabeça e o rabo
        for (const [lx, lz] of [[-0.34, -0.1], [-0.3, 0.1], [0.3, -0.1], [0.36, 0.1]]) bx(0.09, 0.5, 0.09, OURO, ex + lx, 0.56, ez + lz);
        for (const sx of [-1.15, 1.15]) { bx(0.2, 0.03, 0.2, OURO, ex + sx, 0, ez + 0.9); bx(0.05, 0.8, 0.05, OURO, ex + sx, 0.03, ez + 0.9); bq(ex + sx, ez + 0.9, 0.2, 0.2); } bx(2.3, 0.05, 0.04, '#a01828', ex, 0.72, ez + 0.9); bq(ex, ez + 0.9, 2.3, 0.1); }
      k.planta(B, 9.45, 5.9, 1.3); k.planta(B, 9.45, 2.2, 1.1); k.planta(B, 4.4, -5.9, 1.0); k.planta(B, -3.7, -5.9, 1.0);

      // ================================ AS PAREDES: o letreiro da casa e os quadros (o cavalo e os naipes)
      k.quadro(B, 'O', 2.4, 2.1, 1.9, 0.9, (g, w, h) => { pxl(g, '#1c0d12', 0, 0, w, h); for (let i = 0; i < w; i += 6) { pxl(g, '#ffd24a', i + 1, 1, 2, 2); pxl(g, '#ffd24a', i + 1, h - 3, 2, 2); } k.texto(g, 'SORTE', w / 2, h * 0.34, Math.round(h * 0.34), '#ffd24a'); k.texto(g, 'GRANDE', w / 2, h * 0.7, Math.round(h * 0.34), '#f4f4ec'); }, { moldura: OURO, ppm: 44 });
      k.quadro(B, 'O', -2.2, 2.0, 1.0, 0.8, (g, w, h) => { pxl(g, '#f4ecd8', 0, 0, w, h); pxl(g, '#3f8a3a', 0, h * 0.7, w, h * 0.3); pxl(g, '#6a4428', w * 0.24, h * 0.36, w * 0.44, h * 0.2); pxl(g, '#6a4428', w * 0.62, h * 0.18, w * 0.12, h * 0.26); pxl(g, '#6a4428', w * 0.7, h * 0.16, w * 0.14, h * 0.1); for (const q of [0.28, 0.4, 0.54, 0.62]) pxl(g, '#3a2414', w * q, h * 0.56, 2, h * 0.2); pxl(g, '#e03a3a', w * 0.42, h * 0.24, w * 0.1, h * 0.14); }, { moldura: OURO, ppm: 44 });
      k.quadro(B, 'L', 4.3, 2.3, 1.6, 0.6, (g, w, h) => { pxl(g, '#1c0d12', 0, 0, w, h); NAIPE.forEach(([cor, bm], n) => { for (let j = 0; j < bm.length; j++) for (let i = 0; i < 5; i++) if (bm[j][i] === '#') pxl(g, n < 2 ? '#e03a3a' : '#f4f4ec', 6 + n * (w - 8) / 4 + i * 2, h / 2 - 5 + j * 2, 2, 2); }); }, { moldura: OURO, ppm: 44 });
      k.luz(B, 0xffe2a8, 0.34, 16, -4.6, 2.6, 0.2); k.luz(B, 0xffe2a8, 0.34, 16, 4.2, 2.6, 0.2);
      // onde o cliente que circula para (a banqueta do caça-níqueis, a do bar, a ponta da roleta, o telão dos cavalos)
      // (8.0.44) os pontos de quem circula (o motor é o do roupasMetro.js): jogo = joga e reage ali; senta = a banqueta ou a poltrona
      B.R.mtFluxo = { vit: 'cas', porta: { x: 0, z: z1 - 0.9 }, semSacola: true, lot: (h) => (h >= 20 ? 4 : h >= 17 ? 3 : 2), pontos: {
        slotA: { x: x1 - 1.35, z: -3.6, yaw: LESTE, senta: 0.72, jogo: 'slot' }, slotB: { x: x1 - 1.35, z: 0.3, yaw: LESTE, senta: 0.72, jogo: 'slot' },
        bar1: { x: 1.8, z: -4.25, yaw: NORTE, senta: 0.72 }, bar2: { x: -1.8, z: -4.25, yaw: NORTE, senta: 0.72 },
        rol1: { x: -2.75, z: 0.6, yaw: OESTE, jogo: 'rol' }, rol2: { x: -5.6, z: 1.8, yaw: NORTE, jogo: 'rol' }, bj: { x: 4.3, z: 1.6, yaw: NORTE, senta: 0.72, jogo: 'bj' },
        cav1: { x: -8.4, z: -3.6, yaw: NORTE, jogo: 'cav' }, cav2: { x: -6.0, z: -3.5, yaw: NORTE, jogo: 'cav' },
        polt: { x: -6.55, z: 4.5, yaw: OESTE, senta: 0.5 }, caixa: { x: 7.2, z: -3.7, yaw: NORTE }, estatua: { x: 7.2, z: 3.3, yaw: SUL } } };
      B.R.csFixos = [BJ_MOCA, POLT_VELHO];   // (os assentos de quem já está sentado: ninguém mais senta ali)
      return C.pronto(B);
    }

    // ================================================================ QUEM JOGA (8.0.44, pedido do Herick)
    //   Os clientes andam com o motor do roupasMetro.js (R.mtFluxo: a porta, os pontos, a lotação pela hora). Aqui fica o que é do cassino:
    //   quem para num ponto de jogo (caça-níquel, roleta, vinte e um, cavalos) joga de tempos em tempos e REAGE: ganhou, braços para cima
    //   e as moedas em cima da cabeça; perdeu, cabeça baixa (a gota) ou soco no ar (o risco vermelho). De perto dá para ouvir.
    const CHANCE = { slot: 0.3, rol: 0.42, bj: 0.45, cav: 0.2 }, RITMO = { slot: [3.5, 6], rol: [6, 9], bj: [5, 8], cav: [9, 13] };
    const cot = (b, ax, az) => { try { usarCotovelo(b, ax, az); } catch (e) { /* sem cotovelo */ } }, cab = (m, v) => { try { usarCabeca(m, v); } catch (e) { /* sem cabeça */ } };
    const POSE = {
      feliz: (A, m, r, dt) => { const k = Math.sin((A.csT = (A.csT || 0) + (dt || 0.016)) * 11); m.bracoE.rotation.z = m.bracoD.rotation.z = 2.6 + k * 0.25; m.bracoE.rotation.x = -0.35; m.bracoD.rotation.x = 0.35; cot(m.bracoE, 0, 0.15); cot(m.bracoD, 0, 0.15); cab(m, -0.2); },
      triste: (A, m) => { m.bracoE.rotation.z = m.bracoD.rotation.z = 0.12; m.bracoE.rotation.x = -0.1; m.bracoD.rotation.x = 0.1; cot(m.bracoE, 0, 0.1); cot(m.bracoD, 0, 0.1); cab(m, 0.5); if (m.corpo) m.corpo.rotation.z = -0.16; },
      raiva: (A, m, r, dt) => { const k = Math.sin((A.csT = (A.csT || 0) + (dt || 0.016)) * 13); m.bracoD.rotation.z = 2.3 + k * 0.6; m.bracoD.rotation.x = 0.25; cot(m.bracoD, 0, 0.5);   // o punho sobe acima da cabeça e desce
        m.bracoE.rotation.z = 0.3; m.bracoE.rotation.x = -0.2; cot(m.bracoE, 0, 0.5); cab(m, 0.14); if (m.corpo) m.corpo.rotation.z = -0.1; },
      neutro: (A, m) => { cab(m, 0); if (m.corpo) m.corpo.rotation.z = 0; cot(m.bracoE, 0, 0); cot(m.bracoD, 0, 0); },   // um quadro para o corpo voltar antes de congelar de novo
    };
    const EMO = { feliz: ['....YYYY....', '..YYYYYYYY..', '.YYYOOOOYYY.', '.YYOYYYYOYY.', 'YYYOYYYYYYYY', 'YYYOYYYYYYYY', 'YYYOYYYYYYYY', 'YYYOYYYYYYYY', '.YYOYYYYOYY.', '.YYYOOOOYYY.', '..YYYYYYYY..', '....YYYY....'],
      triste: ['.....BB.....', '.....BB.....', '....BBBB....', '....BBBB....', '...BBBBBB...', '..BBBBBBBB..', '..BWBBBBBB..', '.BBWBBBBBBB.', '.BBWBBBBBBB.', '.BBBBBBBBBB.', '..BBBBBBBB..', '...BBBBBB...'],
      raiva: ['..RR....RR..', '..RR....RR..', '..RRRR.RRRR.', '....RR.RR...', '............', '..RRRR.RRRR.', '....RR.RR...', '............', '..RR.RR.....', '.RRRR.RRRR..', '.RR....RR...', '.RR....RR...'] };
    const EMO_COR = { Y: '#f2c230', O: '#b8860b', B: '#4aa8e8', W: '#e8f6ff', R: '#e03a3a' };
    function emoMat(tipo) {                                               // um material por tipo, de todos (some no saiu)
      L.emo = L.emo || {}; if (L.emo[tipo]) return L.emo[tipo];
      const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'), bm = EMO[tipo];
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const ch = bm[j][i]; if (ch !== '.') { g.fillStyle = '#1c1c1f'; g.fillRect(i + 1, j + 1, 3, 3); } }   // o contorno escuro (lê em cima de qualquer fundo)
      for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const ch = bm[j][i]; if (ch !== '.') { g.fillStyle = EMO_COR[ch]; g.fillRect(i + 2, j + 2, 1, 1); } }
      const tx = new THREE.CanvasTexture(cv); tx.magFilter = tx.minFilter = THREE.NearestFilter; tx.generateMipmaps = false;
      return (L.emo[tipo] = new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
    }
    function tirarEmote(c) { const q = c.cas; if (q && q.sp) { if (q.sp.parent) q.sp.parent.remove(q.sp); q.sp = null; } }
    function mostrarEmote(c, tipo) {
      tirarEmote(c); try { const sp = new THREE.Sprite(emoMat(tipo)), A = c.A, rz = A.m.raiz, pai = rz.parent; if (!pai) return; sp.scale.set(0.9, 0.9, 1); sp.renderOrder = 9;
        sp.position.set(rz.position.x, rz.position.y + (A.sentado ? 2.15 : 2.45), rz.position.z); pai.add(sp); c.cas.sp = sp; c.cas.spY = sp.position.y; } catch (e) { /* sem o desenho */ }
    }
    function tickJogadores(dt) {
      const Lr = M.roupas && M.roupas._L, rm = L.R && L.R.mtFluxo; if (!Lr || !rm || !Lr.cli) return; const J = S().jog;
      for (const c of Lr.cli) {
        const q = c.cas || (c.cas = { t: rnd(2, 4), hum: null, fim: 0, sp: null }), P = c.e === 'olha' && c.ponto ? rm.pontos[c.ponto] : null, A = c.A;
        if (!P || !P.jogo) { if (q.hum) { q.hum = null; A.poseFn = null; } tirarEmote(c); q.t = rnd(2, 4); q.ext = null; continue; }
        if (q.ext !== c.ponto) { q.ext = c.ponto; c.t += rnd(9, 16); }      // num ponto de jogo ele fica mais tempo (umas duas ou três rodadas)
        if (q.hum) {
          q.fim -= dt; if (q.sp) q.sp.position.y = q.spY + Math.min(0.25, (q.dur - q.fim) * 0.5);                          // o desenho sobe um pouco
          if (q.fim <= 0) { if (q.hum !== 'neutro') { q.hum = 'neutro'; q.fim = 0.12; A.poseFn = POSE.neutro; tirarEmote(c); } else { q.hum = null; A.poseFn = null; A.tQuieto = 0; } }
          continue;
        }
        if ((q.t -= dt) > 0) continue;
        if (c.t < 2.6) { q.t = 9; continue; }                              // já vai sair do ponto: não começa outra rodada
        const ganhou = Math.random() < CHANCE[P.jogo], hum = ganhou ? 'feliz' : Math.random() < 0.5 ? 'triste' : 'raiva';
        q.hum = hum; q.fim = q.dur = ganhou ? 2.4 : 2.0; q.t = rnd(RITMO[P.jogo][0], RITMO[P.jogo][1]); A.csT = 0; A.poseFn = POSE[hum]; mostrarEmote(c, hum);
        if (!L.P && J && Math.hypot(J.x - A.x, J.z - A.z) < 7) { if (ganhou) SOM.moedas(P.jogo === 'slot' ? 8 : 3); else bip(190, 0.14, 'triangle', 0.05, 0, 120); }
      }
      if ((L.tAmb = (L.tAmb || 5) - dt) <= 0) { L.tAmb = rnd(4, 9); if (!L.P && L.som) SOM.longe(); }                     // o salão ao fundo (só depois do primeiro toque dele num jogo: o áudio precisa disso)
    }

    // ================================================================ o porre na tela (a vinheta roxa e o cambalear, como no bar)
    function tickPorre() {
      const s = S(), J = s.jog; if (!J || !J.m) return; const n = alc().n, kk = n < BEBADO_EM ? 0 : clamp(0.8 + (n - BEBADO_EM) * 0.1, 0, 1);   // bêbado já dá para notar; na quinta, o máximo
      if (!L.vinheta && kk > 0) { const el = document.createElement('div'); el.id = 'csPorre'; el.style.cssText = 'position:fixed;inset:0;z-index:8;pointer-events:none;background:radial-gradient(ellipse at center,rgba(60,20,70,0.12) 25%,rgba(30,0,40,0.92) 100%);opacity:0;transition:opacity .6s;'; raiz().appendChild(el); L.vinheta = el; }
      if (L.vinheta) L.vinheta.style.opacity = (kk * (0.78 + Math.sin((s.t || 0) * 1.3) * 0.14)).toFixed(3);
      if (kk > 0 && !J.sentado && s.modo !== 'cena') { J.m.raiz.rotation.z = Math.sin((s.t || 0) * 1.7) * 0.07 * kk; J.m.raiz.rotation.x = Math.sin((s.t || 0) * 1.1) * 0.04 * kk; L.camb = true; }
      else if (L.camb) { J.m.raiz.rotation.z = 0; J.m.raiz.rotation.x = 0; L.camb = false; }
    }
    function tirarPorre() { if (L.vinheta) { L.vinheta.remove(); L.vinheta = null; } const J = S() && S().jog; if (L.camb && J && J.m) { J.m.raiz.rotation.z = 0; J.m.raiz.rotation.x = 0; } L.camb = false; }

    // ================================================================ A VOLTA PARA CASA
    // devolve null (saída normal), 'fica' (desistiu de sair) ou 'fim' (a volta inteira rodou aqui; termina no mapa)
    async function saida(tarde) {
      const V = C.meuVeic(); if (!bebado() || !V) return null;
      const s = S(), pj = par(), c = dc(); s.modo = 'cena'; try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      let modo = '';
      if (pj) {
        await fala('mtComp', t(pick([TX.pPede1, TX.pPede2]))); try { Dialogo.esconder(); } catch (e) { /* nada */ }
        const ops = [{ t: t(TX.sChave), sub: t(TX.sChaveS, pj.nome), pri: true }, { t: t(TX.sRecusar), sub: t(TX.sDirigirS) }]; if (!tarde) ops.push({ t: t(TX.sFicar) });
        const r = await card({ tit: t(TX.sTit), txt: t(TX.sSozinho, V.nome), ops });
        if (r === 0) { modo = 'par'; await fala('jog', t(TX.jAceita)); try { api.Amizade.somar(pj.id, 1); } catch (e) { /* nada */ } }
        else if (r === 1) { modo = 'bebado'; await fala('jog', t(TX.jRecusa)); await fala('mtComp', t(TX.pBrava)); }
        try { Dialogo.esconder(); } catch (e) { /* nada */ }
      } else {
        const custo = Math.min(UDDER_VEIC, fakes()), ops = [{ t: t(TX.sUdder), sub: t(TX.sUdderS, custo), pri: true }, { t: t(TX.sDirigir), sub: t(TX.sDirigirS) }]; if (!tarde) ops.push({ t: t(TX.sFicar) });
        const r = await card({ tit: t(TX.sTit), txt: t(TX.sSozinho, V.nome), ops });
        if (r === 0) { modo = 'udder'; pagar(custo); c.udder = custo; } else if (r === 1) modo = 'bebado';
      }
      if (!modo) { api.liberar(); return 'fica'; }
      const bate = modo === 'bebado' && Math.random() < (M.casBate != null ? M.casBate : CH_BATIDA);   // (M.casBate: só para os testes forçarem a batida)
      if (modo === 'bebado') { try { Espectros.mover('tranquilo', -15, 'dirigiu depois de beber'); Espectros.mover('disciplinado', -5, 'dirigiu depois de beber'); } catch (e) { /* ok */ } c.esc = { dia: dd().dia | 0, tipo: 'beb', par: !!pj }; }
      gravar();
      await C.voltaBebado({ V, udder: modo === 'udder', parDirige: modo === 'par', parId: pj ? pj.id : null, bate, legenda: t(modo === 'par' ? TX.lPar : modo === 'udder' ? TX.lUdder : TX.lBebado, pj ? pj.nome : '') });
      if (bate) { await acidente(pj); return 'fim'; }
      if (modo === 'bebado' && M.cri) { let bz = false; try { bz = await M.cri.blitz({ V, n: alc().n, ac: pj ? { id: pj.id, nome: pj.nome, fem: !NPC_HOMEM[pj.id], criar: () => C.criarPar({ id: pj.id, nome: pj.nome }) } : null }); } catch (e) { console.warn('[Cassino] blitz:', e); } if (bz) { M.junto = null; return 'fim'; } }   // (8.1.15, pedido do Herick) quem não bateu pode cair na blitz: um ou outro (crimesMetro.js)
      // chegou em casa: o mapa volta (com a hora da viagem já passada) e o cartão conta como foi
      M.junto = null; if (tarde) { try { C.dormirAgora(); } catch (e) { /* nada */ } }
      await C.fechar(); M.ocupado = false; await C.abrirMapa(); M.ocupado = true;
      if (modo === 'par') await avisoCard(t(TX.cPar, pj.nome), t(TX.sTit));
      else if (modo === 'udder') await avisoCard(t(TX.cUdder, c.udder | 0), t(TX.sTit));
      else await avisoCard(t(TX.cSorte) + (pj ? '\n\n' + pj.nome + ': ' + t(TX.pCasaBrava) : ''), t(TX.sTit));
      gravar(); return 'fim';
    }
    // a batida: o hospital da cidade (a enfermeira), quem veio junto reclama (20 corações a menos) e a transferência para o
    // hospital do clube, com a lesão sorteada (lesaoMetro.js)
    async function acidente(pj, o) {                                      // (8.1.8) o (barMetro.js): { fala: a enfermeira conta de quem estava com ele, semEsc: a manchete já é a da pessoa }
      const s = S(), c = dc(), d = dd(); c.esc = { dia: d.dia | 0, tipo: 'bat', par: !!pj, feito: !!(o && o.semEsc) }; c.batidas = (c.batidas | 0) + 1;
      try { Espectros.mover('tranquilo', -15, 'bateu o carro bêbado'); Espectros.mover('saudavel', -10, 'acidente de carro'); Espectros.mover('confiante', -5, 'acidente de carro'); } catch (e) { /* ok */ }
      if (pj) { try { api.Amizade.somar(pj.id, -20); } catch (e) { /* nada */ } }
      await C.fechar(); M.junto = pj ? pj.id : null;                      // (o mapa sai; quem estava junto entra no hospital com ele)
      s.manterPreto = true; try { await api.entrarEm({ nome: 'mtHosp', x: s.jog.x - 0.4, z: s.jog.z, sai: 0 }); } finally { s.manterPreto = false; }
      passar(2); mt().onde = 'hosp'; gravar();
      if (!s.dentro || s.dentro.nome !== 'mtHosp') { try { await api.preto(false, 300); } catch (e) { /* nada */ } M.junto = null; if (!s.dentro && !M.mapa) { M.ocupado = false; await C.abrirMapa(); M.ocupado = true; } return; }
      try { api.UI().ctl.hidden = true; } catch (e) { /* nada */ }
      if (pj && M.comp && M.comp.ator) { s.modo = 'livre'; for (let i = 0; i < 25 && !M.comp.ator(); i++) await api.esperar(80); s.modo = 'cena'; try { if (M.comp._V) M.comp._V.tChega = 0; } catch (e) { /* nada */ } }   // (quem veio junto só nasce com o jogo "livre", no quadro seguinte, ainda com a tela preta; a fala de chegada ao hospital não cabe aqui)
      s.modo = 'cena';
      const J = s.jog, E = s.falantesExtra && s.falantesExtra.mtEnf ? s.falantesExtra.mtEnf.A : null, P = pj && M.comp && M.comp.ator ? M.comp.ator() : null;
      C.sentarEm(J, -9.35, -2.5, 0.68, SUL);                              // sentado na beira da maca (a de baixo), de frente para a sala
      const e0 = E ? { x: E.x, z: E.z, yaw: E.yaw } : null; if (E) { E.x = -8.2; E.z = -1.9; E.yaw = E.yawAlvo = Math.atan2(-(J.z - E.z), J.x - E.x); }
      try { api.camCena({ px: -8.9, py: 2.2, pz: 1.2, tx: -9.2, ty: 1.0, tz: -2.3 }); } catch (e) { /* nada */ }
      if (P) { try { M.comp.calar(); if (M.comp.prender) M.comp.prender(true); } catch (e) { /* nada */ } P.rota = null; P.andando = false; P.sentado = false; P.x = -10.3; P.z = -1.75; P.yaw = P.yawAlvo = Math.atan2(-(J.z - P.z), J.x - P.x); }
      try { s.cam.snap = true; } catch (e) { /* nada */ }
      await api.preto(false, 900);
      const jaLes = !!(M.les && M.les.ativa && M.les.ativa());
      try {
        await fala('jog', t(TX.h0)); await fala('mtEnf', t(o && o.fala ? TX.h1b : TX.h1)); await fala('mtEnf', t(TX.h2));
        if (P) { await fala('mtComp', t(TX.hp1)); await fala('jog', t(TX.h4)); await fala('mtComp', t(TX.hp2)); try { Dialogo.esconder(); } catch (e) { /* nada */ } await avisoCard(t(TX.hCor, pj.nome)); }
        else { if (o && o.fala) await fala('mtEnf', o.fala); await fala('jog', t(TX.h4)); }
        await fala('mtEnf', t(jaLes || !M.les ? TX.h3ja : TX.h3));
      } catch (e) { console.warn('[Cassino] hospital:', e); }
      try { Dialogo.esconder(); } catch (e) { /* nada */ } try { if (M.comp && M.comp.prender) M.comp.prender(false); } catch (e) { /* nada */ }
      try { api.camCena(null); } catch (e) { /* nada */ } if (E && e0) { E.x = e0.x; E.z = e0.z; E.yaw = E.yawAlvo = e0.yaw; } C.emPe(J, LEITO.x, LEITO.z, SUL); J.poseFn = null;
      M.junto = null; mt().onde = 'casa';
      if (!jaLes && M.les && M.les.lesionou) { try { await M.les.lesionou({ tipo: Math.random() < 0.35 ? 'grave' : 'media' }); } catch (e) { console.warn('[Cassino] lesão:', e); } }
      else { try { await api.preto(true, 400); await C.fechar(); } catch (e) { /* nada */ } M.ocupado = false; await C.abrirMapa(); M.ocupado = true; }
      gravar();
    }
    // a imprensa no dia seguinte (o metropole pergunta com o mapa aberto): true = mostrou alguma coisa
    async function evento() {
      const c = dd().cas, d = dd(); if (!c || !c.esc || c.esc.feito || (d.dia | 0) <= (c.esc.dia | 0) || d.hora < 7) return false;
      const e = c.esc; e.feito = true; gravar();
      const r = await card({ tit: t(TX.iTit), txt: t(e.tipo === 'bat' ? TX.iBat : TX.iBeb), ops: [{ t: t(TX.iAtender), pri: true }, { t: t(TX.iFugir) }] });
      if (r !== 0) { try { Espectros.mover('tranquilo', -4, 'fugiu da imprensa'); Espectros.mover('confiante', -2, 'fugiu da imprensa'); } catch (er) { /* ok */ } gravar(); await avisoCard(t(TX.iFugiu), t(TX.iTit)); return true; }
      const sb = C.SB && C.SB(); if (!sb || !sb.entrevistaExtra) return true;
      const ids = e.tipo === 'bat' ? ['cas_bat1', (M.les && M.les.ativa && M.les.ativa()) ? 'cas_bat2' : 'cas_beb2'] : ['cas_beb1', 'cas_beb2'];
      try { await api.preto(true, 400); await C.fechar(); await sb.entrevistaExtra(SITS, ids, 'zonaMista'); } catch (er) { console.warn('[Cassino] entrevista:', er); }
      passar(0.5); gravar(); M.ocupado = false; await C.abrirMapa(); M.ocupado = true;
      return true;
    }

    // ================================================================ o que o metropole chama
    const tem = (nome) => nome === 'mtCassino';
    function entrou(nome, R) { if (nome !== 'mtCassino') return; L.R = R; L.falou = {}; L.tAmb = 6;
      // (8.0.44) sentado numa banqueta, o botão faz o que aquela banqueta serve (o bar, a máquina, a mesa); saindo do painel ele levanta
      (S().dentro || R).alvosSentado = (a) => { if (!a) return null; const J = S().jog, fn = a.z < -4 && Math.abs(a.x) < 2.2 ? bar : a.x > 8 ? slots : a.x > 2 && a.x < 5 && a.z > 1 && a.z < 2 ? vinteEUm : null; if (!fn) return null;
        return [{ x: J.x, z: J.z, r: 9, txt: t(fn === bar ? TX.aBar : fn === slots ? TX.aSlot : TX.a21), fn: C.acao(async () => { await fn(); try { if (S().jog.sentado && api.levantar) api.levantar(); } catch (e) { /* nada */ } }) }]; }; const As = S().assentos || []; for (const i of R.csFixos || []) if (As[i]) As[i].ocupado = true; }   // (os assentos vivos são os da cena, S.assentos, na mesma ordem da planta)
    function saiu() { fecharPainel(); tirarPorre(); if (L.emo) { for (const k in L.emo) { try { L.emo[k].map.dispose(); L.emo[k].dispose(); } catch (e) { /* nada */ } } L.emo = null; } L.R = null; }
    function tick(dt) { if (!L.R) return; tickPorre(); tickJogadores(dt); }
    const aberto = () => { const h = dd().hora; return h >= H_ABRE && h < H_FECHA; };
    return { tem, construir, entrou, saiu, tick, saida, evento, aberto, bebado, tickPorre, tirarPorre,   /* (8.1.8) o porre na tela também no bar */ TX, SITS, FP,
      _fns: { novaCarta, roleta, vinteEUm, slots, cavalos, bar, acidente, tickJogadores, SOM, saida, evento, alc, hoje, dc, falaPar, soma, sorteiaFig, FIG, PAR_PAGA, PAGA_CAVALO }, _L: L };
  }
  window.FutebolJS.registrarFase({ id: 'cassinoMetro', nome: 'Cassino da cidade grande', nucleoMinimo: '8.0.3', iniciar: async () => {}, criar, _tx: TX });
})();
