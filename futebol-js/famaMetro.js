/* =====================================================================
   FUTEBOL JS · famaMetro.js · (8.0.46, pedido do Herick) A FAMA NA CIDADE GRANDE: O MARCADOR DO MAPA E AS CAMPANHAS
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'famaMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o metropole.js (M.fama): hud(el) quando a barra do mapa é montada, pintar() quando ela é repintada, e no mapa,
     um de cada vez com os outros avisos, pendente() / agir().
   - A CONTA é do serieb.js (SB().fama): a popularidade (0 ao teto do clube), os seguidores (sem teto), a tendência dos últimos 7 dias
     e os degraus da fama. Aqui fica só o que aparece na cidade grande.
   - O MARCADOR (a caixa "fm" na barra de cima do mapa): a popularidade de agora, se está SUBINDO, CAINDO ou ESTÁVEL (verde, vermelho
     ou cinza, sempre por escrito) e os seguidores. Tocar abre o cartão: o degrau, quanto falta para o próximo, a semana e o que faz subir e cair.
   - AS CAMPANHAS (pedido dele: "uma campanha pediu para você financiar uma adoção para pets; se investir ganha popularidade, se
     recusar perde"): a cada 5 a 9 dias, fora de dia de jogo e de véspera, chega um pedido no mapa (10 pedidos, sem repetir até
     passar por todos). Cada um tem 3 respostas: a que custa dinheiro (o preço acompanha o salário do contrato), a que custa
     TEMPO (ele vai pessoalmente: o relógio anda) e a recusa. Dois são o contrário: a marca paga e a torcida não gosta.
     Depois da escolha, um cartão diz quanto a popularidade andou e quantos seguidores entraram ou saíram.
   - Salva em metro.famaEv = { prox (o dia do próximo pedido), vistos: [ids] } e, pelo serieb.js, em pro.fama e pro.popLog.
   - Desempenho: nada roda por quadro. O marcador é repintado junto com a barra do mapa.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    sobe: X('subindo', 'rising', 'subiendo', 'in salita', 'en hausse'), cai: X('caindo', 'falling', 'bajando', 'in calo', 'en baisse'), est: X('estável', 'steady', 'estable', 'stabile', 'stable'),
    pop: X('Popularidade', 'Popularity', 'Popularidad', 'Popolarità', 'Popularité'),
    seg: X('{0} seguidores', '{0} followers', '{0} seguidores', '{0} follower', '{0} abonnés'),
    cTit: X('Popularidade: {0} de {1} ({2})', 'Popularity: {0} of {1} ({2})', 'Popularidad: {0} de {1} ({2})', 'Popolarità: {0} su {1} ({2})', 'Popularité : {0} sur {1} ({2})'),
    cSeg: X('Seguidores: {0} · {1}', 'Followers: {0} · {1}', 'Seguidores: {0} · {1}', 'Follower: {0} · {1}', 'Abonnés : {0} · {1}'),
    cFalta: X('Faltam {0} para o próximo degrau ({1}).', '{0} to go to the next step ({1}).', 'Faltan {0} para el siguiente escalón ({1}).', 'Mancano {0} al prossimo gradino ({1}).', 'Encore {0} avant le palier suivant ({1}).'),
    cTopo: X('Você chegou ao topo da fama. A conta de seguidores continua.', 'You reached the top of fame. The follower count keeps going.', 'Llegaste a la cima de la fama. La cuenta de seguidores sigue.', 'Hai raggiunto la vetta della fama. Il conto dei follower continua.', 'Tu as atteint le sommet de la renommée. Le compteur d’abonnés continue.'),
    c7: X('Nos últimos 7 dias: {0}.', 'In the last 7 days: {0}.', 'En los últimos 7 días: {0}.', 'Negli ultimi 7 giorni: {0}.', 'Sur les 7 derniers jours : {0}.'),
    cComo: X('Sobe com vitória, gol, nota alta, entrevista bem respondida e campanha apoiada. Cai com derrota, expulsão, falta ao jogo, resposta atravessada e pedido recusado.',
      'It rises with wins, goals, high ratings, good interview answers and supported campaigns. It falls with defeats, red cards, missed matches, sour answers and refused requests.',
      'Sube con victorias, goles, nota alta, buenas respuestas en entrevistas y campañas apoyadas. Baja con derrotas, expulsiones, faltar al partido, respuestas torcidas y pedidos rechazados.',
      'Sale con vittorie, gol, voti alti, buone risposte nelle interviste e campagne sostenute. Scende con sconfitte, espulsioni, partite saltate, risposte storte e richieste rifiutate.',
      'Elle monte avec les victoires, les buts, les bonnes notes, les bonnes réponses en interview et les campagnes soutenues. Elle baisse avec les défaites, les expulsions, les matchs manqués, les réponses de travers et les demandes refusées.'),
    ok: X('Entendi', 'Got it', 'Entendido', 'Capito', 'Compris'),
    rSobe: X('A popularidade subiu ({0}). Seguidores: {1} ({2}).', 'Popularity went up ({0}). Followers: {1} ({2}).', 'La popularidad subió ({0}). Seguidores: {1} ({2}).', 'La popolarità è salita ({0}). Follower: {1} ({2}).', 'La popularité a monté ({0}). Abonnés : {1} ({2}).'),
    rCai: X('A popularidade caiu ({0}). Seguidores: {1} ({2}).', 'Popularity went down ({0}). Followers: {1} ({2}).', 'La popularidad bajó ({0}). Seguidores: {1} ({2}).', 'La popolarità è scesa ({0}). Follower: {1} ({2}).', 'La popularité a baissé ({0}). Abonnés : {1} ({2}).'),
    rIgual: X('A popularidade não mudou. Seguidores: {0}.', 'Popularity did not change. Followers: {0}.', 'La popularidad no cambió. Seguidores: {0}.', 'La popolarità non è cambiata. Follower: {0}.', 'La popularité n’a pas changé. Abonnés : {0}.'),
    custa: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), horas: X('{0} h do seu dia', '{0} h of your day', '{0} h de tu día', '{0} h della tua giornata', '{0} h de ta journée'),
    recebe: X('paga {0} fakes', 'pays {0} fakes', 'paga {0} fakes', 'paga {0} fakes', 'paie {0} fakes'), semGrana: X('Dinheiro insuficiente', 'Not enough money', 'Dinero insuficiente', 'Soldi insufficienti', 'Pas assez d’argent'),
    nada: X('sem custo', 'no cost', 'sin costo', 'senza costo', 'sans frais'),
  };
  // ---- AS CAMPANHAS. ops: [texto, tipo, valor, pontos]. tipo 'din' = custa (valor x o salário por jogo), 'hora' = custa horas,
  //   'nao' = recusa, 'cache' = a marca paga (valor x o salário). pontos: quanto a popularidade anda (antes da escala do clube; a campanha vale METADE disso:
  //   uma doação grande fica perto de uma vitória, para a fama continuar difícil e vir principalmente do campo).
  const EV = [
    { id: 'pets', de: X('Abrigo Quatro Patas', 'Four Paws Shelter', 'Refugio Cuatro Patas', 'Rifugio Quattro Zampe', 'Refuge Quatre Pattes'),
      txt: X('O abrigo de animais da cidade vai fazer uma feira de adoção e pediu que você financie a campanha: ração, vacinas e os cartazes com o seu rosto.',
        'The city animal shelter is holding an adoption fair and asked you to fund the campaign: food, vaccines and posters with your face.',
        'El refugio de animales de la ciudad hará una feria de adopción y te pidió que financies la campaña: alimento, vacunas y carteles con tu cara.',
        'Il rifugio per animali della città organizza una giornata di adozioni e ti ha chiesto di finanziare la campagna: cibo, vaccini e manifesti con il tuo volto.',
        'Le refuge animalier de la ville organise une journée d’adoption et te demande de financer la campagne : nourriture, vaccins et affiches avec ton visage.'),
      ops: [[X('Financiar a campanha inteira', 'Fund the whole campaign', 'Financiar toda la campaña', 'Finanziare tutta la campagna', 'Financer toute la campagne'), 'din', 3, 1.3],
        [X('Ir à feira e tirar fotos com os bichos', 'Go to the fair and take photos with the animals', 'Ir a la feria y sacarse fotos con los animales', 'Andare alla giornata e fare foto con gli animali', 'Aller à la journée et faire des photos avec les animaux'), 'hora', 3, 0.7],
        [X('Recusar o pedido', 'Turn the request down', 'Rechazar el pedido', 'Rifiutare la richiesta', 'Refuser la demande'), 'nao', 0, -0.8]] },
    { id: 'hosp', de: X('Hospital Infantil da cidade', 'City Children’s Hospital', 'Hospital Infantil de la ciudad', 'Ospedale Pediatrico della città', 'Hôpital des Enfants de la ville'),
      txt: X('A ala das crianças está em reforma e o hospital procura um padrinho para a sala de brinquedos. Muitas delas torcem pelo seu time.',
        'The children’s ward is being renovated and the hospital is looking for a sponsor for the playroom. Many of the kids support your team.',
        'El ala infantil está en reforma y el hospital busca un padrino para la sala de juegos. Muchos de los chicos son hinchas de tu equipo.',
        'Il reparto dei bambini è in ristrutturazione e l’ospedale cerca un padrino per la sala giochi. Molti di loro tifano per la tua squadra.',
        'L’aile des enfants est en travaux et l’hôpital cherche un parrain pour la salle de jeux. Beaucoup d’entre eux soutiennent ton équipe.'),
      ops: [[X('Pagar a sala de brinquedos', 'Pay for the playroom', 'Pagar la sala de juegos', 'Pagare la sala giochi', 'Payer la salle de jeux'), 'din', 4, 1.5],
        [X('Passar a tarde visitando as crianças', 'Spend the afternoon visiting the kids', 'Pasar la tarde visitando a los chicos', 'Passare il pomeriggio a trovare i bambini', 'Passer l’après-midi à rendre visite aux enfants'), 'hora', 4, 1.0],
        [X('Dizer que não tem tempo', 'Say you have no time', 'Decir que no tienes tiempo', 'Dire che non hai tempo', 'Dire que tu n’as pas le temps'), 'nao', 0, -1.0]] },
    { id: 'escolinha', de: X('Escolinha do bairro', 'Neighborhood football school', 'Escuelita del barrio', 'Scuola calcio del quartiere', 'École de foot du quartier'),
      txt: X('A escolinha de futebol do bairro joga com coletes rasgados e bolas murchas. O professor pediu ajuda para os uniformes novos.',
        'The neighborhood football school plays in torn bibs with flat balls. The coach asked for help with new kits.',
        'La escuelita de fútbol del barrio juega con pecheras rotas y pelotas desinfladas. El profe pidió ayuda para las camisetas nuevas.',
        'La scuola calcio del quartiere gioca con pettorine strappate e palloni sgonfi. Il mister ha chiesto aiuto per le divise nuove.',
        'L’école de foot du quartier joue avec des chasubles déchirées et des ballons dégonflés. L’entraîneur a demandé de l’aide pour les nouveaux maillots.'),
      ops: [[X('Pagar uniformes e bolas', 'Pay for kits and balls', 'Pagar camisetas y pelotas', 'Pagare divise e palloni', 'Payer maillots et ballons'), 'din', 2, 1.0],
        [X('Dar um treino para a garotada', 'Run a training session for the kids', 'Dar un entrenamiento a los chicos', 'Fare un allenamento ai ragazzi', 'Animer un entraînement pour les gamins'), 'hora', 3, 0.9],
        [X('Recusar', 'Decline', 'Rechazar', 'Rifiutare', 'Refuser'), 'nao', 0, -0.7]] },
    { id: 'enchente', de: X('Defesa Civil', 'Civil Defense', 'Defensa Civil', 'Protezione Civile', 'Protection civile'),
      txt: X('A chuva alagou três bairros da cidade. A campanha de doações pediu que os jogadores do clube ajudem as famílias que perderam tudo.',
        'The rain flooded three neighborhoods. The donation drive asked the club’s players to help the families who lost everything.',
        'La lluvia inundó tres barrios de la ciudad. La campaña de donaciones pidió que los jugadores del club ayuden a las familias que lo perdieron todo.',
        'La pioggia ha allagato tre quartieri della città. La raccolta fondi ha chiesto ai giocatori del club di aiutare le famiglie che hanno perso tutto.',
        'La pluie a inondé trois quartiers de la ville. La collecte a demandé aux joueurs du club d’aider les familles qui ont tout perdu.'),
      ops: [[X('Fazer uma doação grande', 'Make a large donation', 'Hacer una donación grande', 'Fare una grossa donazione', 'Faire un gros don'), 'din', 5, 1.8],
        [X('Ajudar a carregar as doações', 'Help carry the donations', 'Ayudar a cargar las donaciones', 'Aiutare a portare le donazioni', 'Aider à porter les dons'), 'hora', 4, 1.1],
        [X('Não se envolver', 'Stay out of it', 'No involucrarse', 'Non farsi coinvolgere', 'Ne pas s’en mêler'), 'nao', 0, -1.4]] },
    { id: 'mosaico', de: X('Torcida organizada', 'Supporters’ group', 'La barra', 'Gruppo ultras', 'Groupe de supporters'),
      txt: X('A torcida organizada quer fazer um mosaico no próximo jogo em casa e a vaquinha não fechou. Eles vieram pedir a sua ajuda.',
        'The supporters’ group wants a tifo display at the next home match and the collection fell short. They came to ask for your help.',
        'La barra quiere hacer un mosaico en el próximo partido de local y la colecta no alcanzó. Vinieron a pedirte ayuda.',
        'Gli ultras vogliono fare una coreografia alla prossima partita in casa e la colletta non è bastata. Sono venuti a chiederti aiuto.',
        'Les supporters veulent un tifo au prochain match à domicile et la cagnotte n’a pas suffi. Ils sont venus te demander de l’aide.'),
      ops: [[X('Completar a vaquinha', 'Top up the collection', 'Completar la colecta', 'Completare la colletta', 'Compléter la cagnotte'), 'din', 2, 1.2],
        [X('Ajudar a montar as placas', 'Help set up the cards', 'Ayudar a armar los cartones', 'Aiutare a montare i cartoncini', 'Aider à installer les cartons'), 'hora', 3, 0.8],
        [X('Dizer que isso é problema deles', 'Say it is their problem', 'Decir que es problema de ellos', 'Dire che è un problema loro', 'Dire que c’est leur problème'), 'nao', 0, -1.2]] },
    { id: 'camisa', de: X('Carta de um torcedor', 'A letter from a fan', 'Carta de un hincha', 'Lettera di un tifoso', 'Lettre d’un supporter'),
      txt: X('Uma mãe escreveu ao clube: o filho de 9 anos está internado e o sonho dele é ganhar uma camisa sua, assinada.',
        'A mother wrote to the club: her 9-year-old son is in hospital and his dream is to get a signed shirt from you.',
        'Una madre le escribió al club: su hijo de 9 años está internado y su sueño es recibir una camiseta tuya, firmada.',
        'Una madre ha scritto al club: suo figlio di 9 anni è ricoverato e il suo sogno è ricevere una tua maglia autografata.',
        'Une mère a écrit au club : son fils de 9 ans est hospitalisé et son rêve est de recevoir un de tes maillots, dédicacé.'),
      ops: [[X('Levar a camisa pessoalmente', 'Take the shirt in person', 'Llevar la camiseta en persona', 'Portare la maglia di persona', 'Apporter le maillot en personne'), 'hora', 3, 1.4],
        [X('Mandar a camisa assinada pelo clube', 'Send the signed shirt through the club', 'Mandar la camiseta firmada por el club', 'Mandare la maglia autografata tramite il club', 'Envoyer le maillot dédicacé par le club'), 'din', 0.3, 0.6],
        [X('Deixar a carta sem resposta', 'Leave the letter unanswered', 'Dejar la carta sin respuesta', 'Lasciare la lettera senza risposta', 'Laisser la lettre sans réponse'), 'nao', 0, -1.6]] },
    { id: 'aposta', de: X('Casa de apostas Sorte Certa', 'Sure Luck betting house', 'Casa de apuestas Suerte Segura', 'Agenzia di scommesse Fortuna Sicura', 'Maison de paris Chance Sûre'),
      txt: X('Uma casa de apostas quer o seu rosto num comercial que promete dinheiro fácil. O cachê é alto e parte da torcida não gosta desse tipo de anúncio.',
        'A betting house wants your face in an ad promising easy money. The fee is high and part of the fans dislike this kind of ad.',
        'Una casa de apuestas quiere tu cara en un comercial que promete dinero fácil. El pago es alto y a parte de la hinchada no le gusta ese tipo de anuncio.',
        'Un’agenzia di scommesse vuole il tuo volto in uno spot che promette soldi facili. Il compenso è alto e a parte dei tifosi questo tipo di pubblicità non piace.',
        'Une maison de paris veut ton visage dans une pub qui promet de l’argent facile. Le cachet est élevé et une partie des supporters n’aime pas ce genre de pub.'),
      ops: [[X('Gravar o comercial', 'Shoot the ad', 'Grabar el comercial', 'Girare lo spot', 'Tourner la pub'), 'cache', 6, -1.3],
        [X('Recusar e dizer o motivo em público', 'Refuse and say why in public', 'Rechazar y decir el motivo en público', 'Rifiutare e spiegare il motivo in pubblico', 'Refuser et dire pourquoi en public'), 'hora', 1, 1.0],
        [X('Recusar em silêncio', 'Refuse quietly', 'Rechazar en silencio', 'Rifiutare in silenzio', 'Refuser en silence'), 'nao', 0, 0.2]] },
    { id: 'leilao', de: X('Leilão beneficente', 'Charity auction', 'Subasta benéfica', 'Asta di beneficenza', 'Vente aux enchères caritative'),
      txt: X('Um leilão vai juntar dinheiro para o asilo da cidade. Pediram uma peça sua e convidaram você para dar lances na noite do evento.',
        'An auction will raise money for the city’s care home. They asked for an item of yours and invited you to bid on the night.',
        'Una subasta juntará dinero para el hogar de ancianos de la ciudad. Te pidieron una prenda y te invitaron a ofertar la noche del evento.',
        'Un’asta raccoglierà fondi per la casa di riposo della città. Ti hanno chiesto un cimelio e ti hanno invitato a fare offerte la sera dell’evento.',
        'Une vente aux enchères récoltera des fonds pour la maison de retraite de la ville. On t’a demandé un objet et on t’a invité à enchérir le soir de l’événement.'),
      ops: [[X('Dar o maior lance da noite', 'Make the highest bid of the night', 'Hacer la mayor oferta de la noche', 'Fare l’offerta più alta della serata', 'Faire la plus grosse enchère de la soirée'), 'din', 4, 1.4],
        [X('Doar a chuteira do último gol', 'Donate the boots from your last goal', 'Donar los botines del último gol', 'Donare gli scarpini dell’ultimo gol', 'Donner les crampons du dernier but'), 'hora', 1, 0.8],
        [X('Não participar', 'Not take part', 'No participar', 'Non partecipare', 'Ne pas participer'), 'nao', 0, -0.6]] },
    { id: 'beneficente', de: X('Jogo das Estrelas', 'All-Star charity match', 'Partido de las Estrellas', 'Partita delle Stelle', 'Match des Étoiles'),
      txt: X('Ex-jogadores e artistas vão fazer um jogo beneficente na cidade e querem você em campo. É na sua folga e o técnico prefere que você descanse.',
        'Former players and artists are holding a charity match in town and want you on the pitch. It is on your day off and the coach would rather you rest.',
        'Exjugadores y artistas harán un partido benéfico en la ciudad y te quieren en la cancha. Es en tu día libre y el técnico prefiere que descanses.',
        'Ex giocatori e artisti faranno una partita di beneficenza in città e ti vogliono in campo. È nel tuo giorno libero e il mister preferisce che riposi.',
        'D’anciens joueurs et des artistes organisent un match caritatif en ville et te veulent sur le terrain. C’est ton jour de repos et le coach préfère que tu te reposes.'),
      ops: [[X('Jogar os 90 minutos', 'Play the full 90 minutes', 'Jugar los 90 minutos', 'Giocare tutti i 90 minuti', 'Jouer les 90 minutes'), 'hora', 5, 1.5],
        [X('Comprar 200 ingressos e doar', 'Buy 200 tickets and give them away', 'Comprar 200 entradas y donarlas', 'Comprare 200 biglietti e regalarli', 'Acheter 200 billets et les offrir'), 'din', 2, 0.9],
        [X('Avisar que não vai', 'Say you will not go', 'Avisar que no vas', 'Avvisare che non ci vai', 'Prévenir que tu n’iras pas'), 'nao', 0, -0.7]] },
    { id: 'energetico', de: X('Energético Raio Verde', 'Green Bolt energy drink', 'Energizante Rayo Verde', 'Energy drink Lampo Verde', 'Boisson énergisante Éclair Vert'),
      txt: X('Uma marca de energético quer que você apareça numa festa de madrugada, na véspera do treino, só para as fotos. Paga bem.',
        'An energy drink brand wants you at a late-night party on the eve of training, just for the photos. It pays well.',
        'Una marca de energizante quiere que aparezcas en una fiesta de madrugada, la víspera del entrenamiento, solo para las fotos. Paga bien.',
        'Una marca di energy drink ti vuole a una festa notturna alla vigilia dell’allenamento, solo per le foto. Paga bene.',
        'Une marque de boisson énergisante te veut à une soirée en pleine nuit, la veille de l’entraînement, juste pour les photos. Ça paie bien.'),
      ops: [[X('Ir à festa pelo cachê', 'Go to the party for the fee', 'Ir a la fiesta por el pago', 'Andare alla festa per il compenso', 'Aller à la soirée pour le cachet'), 'cache', 4, -0.9],
        [X('Propor uma ação de dia, com crianças', 'Propose a daytime event with kids', 'Proponer una acción de día, con chicos', 'Proporre un evento di giorno, con i bambini', 'Proposer une action de jour, avec des enfants'), 'hora', 2, 0.8],
        [X('Recusar', 'Decline', 'Rechazar', 'Rifiutare', 'Refuser'), 'nao', 0, 0]] },
  ];
  const DE = {}; for (const e of EV) DE[e.id] = e;

  function criar(C) {
    const { api, M, T, t, dd, mt, card, avisoCard, gravar, pagar, SB, passar, hh } = C;
    const fama = () => { try { const sb = SB(); return sb && sb.fama ? sb.fama : null; } catch (e) { return null; } };
    const num = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
    const sinal = (v) => (v > 0 ? '+' : '') + num(v);
    const st = () => { const m = mt(); if (!m.famaEv) m.famaEv = { prox: (dd().dia | 0) + 4 + Math.floor(Math.random() * 4), vistos: [] }; return m.famaEv; };
    const salario = () => { try { const P = dd().pro; return Math.max(100, (P && P.contrato && P.contrato.base) | 0); } catch (e) { return 150; } };
    const r10 = (v) => Math.max(10, Math.round(v / 10) * 10);
    let cssOk = false;
    function css() {
      if (cssOk) return; cssOk = true; const st0 = document.createElement('style');
      st0.textContent = '#mtHud .fm{flex:none;text-align:center;cursor:pointer;pointer-events:auto;padding:4px 8px;min-width:64px}#mtHud .fm b{display:block;font-size:12px;line-height:1.15}#mtHud .fm span{display:block;font-size:10px;line-height:1.2;font-weight:700;white-space:nowrap}'
        + '#mtHud .fm.s span.td{color:#8fe04a}#mtHud .fm.c span.td{color:#ff8a70}#mtHud .fm.e span.td{color:#c5ccd6}';
      document.head.appendChild(st0);
    }
    // ---- o marcador na barra do mapa
    function hud(el) {
      const F = fama(); if (!F || !el) return; if (el.id === 'mtIlha') { if (M.ilhaM) M.ilhaM.pintar(true); return; } if (el.querySelector('.fm')) return; css();
      const b = document.createElement('div'); b.className = 'cx fm e'; b.innerHTML = '<i class="ic"></i><div><b class="fv"></b><span class="td"></span><span class="sg"></span></div>'; try { b.firstChild.style.backgroundImage = 'url(' + C.iconeHud('pop') + ')'; } catch (e) { /* sem o ícone: a caixa abre com o texto */ }   // (8.0.47) na barra compacta só a estrela aparece
      const rel = el.querySelector('.rel'); if (rel && rel.parentNode) rel.parentNode.insertBefore(b, rel); else return;
      b.onclick = () => { if (M.ocupado) return; if (M.abrirItem && M.abrirItem(b)) return; cartao(); };   // (8.0.47) compacta: o 1º toque abre a caixa, o 2º abre o cartão
      pintar();
    }
    function pintar() {
      const el = M.hud, F = fama(); if (!el || !F) return; const b = el.querySelector('.fm'); if (!b) return; if (!b.querySelector('.fv')) { if (M.ilhaM) M.ilhaM.pintar(); return; }   /* (8.8.0) na HUD da ilha a caixa é do hudMetro.js */
      let I = null; try { I = F.info(); } catch (e) { I = null; } if (!I) { b.hidden = true; return; } b.hidden = false;
      b.className = 'cx fm ' + (I.tend > 0 ? 's' : I.tend < 0 ? 'c' : 'e') + (b.classList.contains('abre') ? ' abre' : '');
      b.querySelector('.fv').textContent = T(TX.pop) + ' ' + Math.round(I.v);
      b.querySelector('.td').textContent = T(I.tend > 0 ? TX.sobe : I.tend < 0 ? TX.cai : TX.est);
      b.querySelector('.sg').textContent = I.segTxt;
      b.setAttribute('aria-label', t(TX.cTit, num(I.v), I.teto, T(I.tend > 0 ? TX.sobe : I.tend < 0 ? TX.cai : TX.est)));
    }
    async function cartao() {
      const F = fama(); if (!F) return; const I = F.info(); if (!I) return; M.ocupado = true;
      try {
        const linhas = [t(TX.cSeg, I.segTxt, I.nome), I.topo ? T(TX.cTopo) : t(TX.cFalta, F.segTxt(I.falta), I.proximo), t(TX.c7, sinal(I.d7)), '', T(TX.cComo)];
        await card({ tit: t(TX.cTit, num(I.v), I.teto, T(I.tend > 0 ? TX.sobe : I.tend < 0 ? TX.cai : TX.est)), txt: linhas.join('\n'), ops: [{ t: T(TX.ok), pri: true }] });
      } finally { M.ocupado = false; }
    }
    // ---- as campanhas
    function pendente() {
      const F = fama(); if (!F || !M.mapa) return false; const d = dd(), e = st();
      if ((d.dia | 0) < (e.prox | 0) || (d.hora || 0) < 9 || (d.hora || 0) > 19) return false;
      let I = null; try { I = SB().info(); } catch (er) { I = null; } if (!I || !I.contratado) return false;
      const J = I.jogo; if (J && (J.dia === d.dia || J.dia === d.dia + 1)) return false;        // dia de jogo e véspera: ninguém pede nada
      return true;
    }
    async function agir(forcar) {
      const F = fama(); if (!F) return false; const d = dd(), e = st();
      let pool = EV.filter((x) => !e.vistos.includes(x.id)); if (!pool.length) { e.vistos = e.vistos.slice(-2); pool = EV.filter((x) => !e.vistos.includes(x.id)); }
      const ev = (forcar && DE[forcar]) || pool[Math.floor(Math.random() * pool.length)];
      e.vistos.push(ev.id); e.prox = (d.dia | 0) + 5 + Math.floor(Math.random() * 5); gravar();
      const sal = salario(), ops = ev.ops.map((o) => {
        const v = o[1] === 'din' ? r10(sal * o[2]) : o[1] === 'cache' ? r10(sal * o[2]) : o[2];
        const sub = o[1] === 'din' ? t(TX.custa, v) : o[1] === 'cache' ? t(TX.recebe, v) : o[1] === 'hora' ? t(TX.horas, v) : T(TX.nada);
        const semGrana = o[1] === 'din' && (d.fakes | 0) < v && !d.devInfinito;
        return { t: T(o[0]), sub: semGrana ? T(TX.semGrana) : sub, off: semGrana, v, o };
      });
      const i = await card({ tit: T(ev.de), txt: T(ev.txt), ops: ops.map((o, k) => ({ t: o.t, sub: o.sub, off: o.off, pri: k === 0 && !o.off })) });
      const esc = ops[i >= 0 ? i : 2], o = esc.o, seg0 = F.seg();
      if (o[1] === 'din') pagar(esc.v); else if (o[1] === 'cache') { d.fakes = (d.fakes | 0) + esc.v; try { api.somDinheiro(); api.ganhoNaTela(esc.v); } catch (er) { /* sem hud */ } } else if (o[1] === 'hora') { try { passar(Math.min(esc.v, Math.max(0, 22.5 - (d.hora || 0)))); } catch (er) { /* nada */ } }
      const x = o[3] ? F.evento(o[3] * 0.5, 'campanha: ' + ev.id) : 0, seg1 = F.seg(), ds = seg1 - seg0;
      if (x && Math.random() < 0.5) { try { const sb = C.SB ? C.SB() : null; if (sb && sb.redes) sb.redes({ g: 'decisao', s: '*', tom: x > 0 ? 1 : -1, extra: T(ev.de) }); } catch (er) { /* sem as redes */ } }   // (8.0.57) a decisão também vai para as redes (metade das vezes)
      gravar(); pintar();
      const dsTxt = (ds >= 0 ? '+' : '\u2212') + F.segTxt(Math.abs(ds));
      await avisoCard(x > 0 ? t(TX.rSobe, sinal(x), F.segTxt(), dsTxt) : x < 0 ? t(TX.rCai, sinal(x), F.segTxt(), dsTxt) : t(TX.rIgual, F.segTxt()), T(ev.de));
      return true;
    }
    return { hud, pintar, cartao, pendente, agir, EV };
  }
  window.FutebolJS.registrarFase({ id: 'famaMetro', nome: 'A fama na cidade grande', nucleoMinimo: '8.0.46', iniciar: async () => {}, criar, EV, _tx: TX });
})();
