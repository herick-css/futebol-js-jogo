/* =====================================================================
   FUTEBOL JS · imoveisMetro.js · (8.0.11) OS IMÓVEIS DE RENDA (gerenciar, a semana, os imprevistos, o presente do par)
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'imoveisMetro' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem
     usa é o metropole.js (M.imoveis): a imobiliária (menu), o dia novo (semana, sortearEvento) e o mapa (avisos, evento).
     Sem este arquivo o jogo volta à renda fixa antiga (metropole.rendaLote).
   - CADA PONTO (metro.imoveis[i]) ganha, sem perder o que já tinha ({ lote, neg, par, cidade }):
       id · cond (conservação, 0 a 100: cai 3 por semana) · sat (clientes satisfeitos, 0 a 100) · eq (equipe 0 pequena, 1 normal,
       2 grande) · preco (0 barato, 1 normal, 2 caro) · ref (reformas, 0 a 3) · gasto (o que já foi posto em reforma) · efs (efeitos
       por algumas semanas: { k, v, sem }) · hist (o líquido das últimas 8 semanas) · dia (comprado em)
     O ponto do PRESENTE (lote 'p') é o negócio do par: não conta no limite de 5 e não se vende.
   - A SEMANA (a cada 7 dias): base = preço x 2,2% x (o tipo do negócio; o do par 1,2) x conservação x satisfação x equipe x preço
     x reformas x efeitos x sorte (0,9 a 1,1), menos o salário da equipe grande. A conservação cai, a satisfação anda conforme o preço,
     a equipe e a conservação. O relatório da semana mostra ponto por ponto.
   - OS IMPREVISTOS (de 6 em 6 dias, com chance): o cano que estourou, o fiscal, a influenciadora, o aumento da equipe, o concorrente,
     a festa do bairro, a proposta de compra, o fornecedor, a chuva, o famoso que postou foto, o prêmio do bairro, a falta de luz, a
     reclamação na internet, e os do par (a ideia nova, o cansaço). Cada um com 2 ou 3 escolhas: umas custam, umas arriscam, umas rendem.
   - O PAINEL (#imP): a lista dos pontos (com a renda da última semana e as barras) e o detalhe: endereço, bairro, área, movimento,
     quem gerencia, conservação, satisfação, a renda estimada, as últimas semanas; equipe e preço; manutenção, reforma, propaganda e
     vender.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r5 = (v) => Math.round(v / 5) * 5;

  // os pontos: endereço, bairro, área (m²) e movimento (1 a 5). O 'p' é o do presente do par
  const INFO = [
    { rua: 'Rua das Mangueiras, 112', bairro: 'Vila Nova', area: 45, mov: 2 },
    { rua: 'Av. Beira-Rio, 870', bairro: 'Centro', area: 60, mov: 3 },
    { rua: 'Rua do Comércio, 34', bairro: 'Centro Histórico', area: 80, mov: 3 },
    { rua: 'Av. das Palmeiras, 2100', bairro: 'Jardins', area: 110, mov: 4 },
    { rua: 'Praça da Estação, 7', bairro: 'Estação', area: 150, mov: 5 },
  ];
  const INFO_P = { rua: 'Rua das Flores, 18', bairro: 'Bela Vista', area: 90, mov: 4 }, PRECO_P = 22000;
  const NOME_PAR = {   // o nome do negócio do par (o mesmo do letreiro, sem caixa alta)
    carla: X('Pizzaria da Carla', 'Carla’s Pizzeria', 'Pizzería de Carla', 'Pizzeria da Carla', 'Pizzeria de Carla'), cadu: X('Mercado do Cadu', 'Cadu’s Market', 'Mercado de Cadu', 'Market di Cadu', 'Marché de Cadu'),
    lucia: X('Café da Lúcia', 'Lúcia’s Café', 'Café de Lúcia', 'Caffè di Lúcia', 'Café de Lúcia'), joao: X('Bar do João', 'João’s Bar', 'Bar de João', 'Bar di João', 'Bar de João'),
    rosa: X('Cuidados da Rosa', 'Rosa’s Care', 'Cuidados de Rosa', 'Cure di Rosa', 'Soins de Rosa'), julia: X('Escolinha da Júlia', 'Júlia’s Football School', 'Escuelita de Júlia', 'Scuola calcio di Júlia', 'École de foot de Júlia'),
  };
  const EQ_K = [0.85, 1, 1.15], EQ_SAL = [0, 0, 0.004], PRECO_K = [0.9, 1, 1.15];

  const TX = {
    titulo: X('Meus imóveis', 'My properties', 'Mis inmuebles', 'I miei immobili', 'Mes biens'), fechar: X('FECHAR', 'CLOSE', 'CERRAR', 'CHIUDI', 'FERMER'),
    fk: X('{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes', '{0} fakes'), porSem: X('{0} fakes/semana', '{0} fakes/week', '{0} fakes/semana', '{0} fakes/settimana', '{0} fakes/semaine'),
    ultSem: X('Última semana: {0}', 'Last week: {0}', 'Última semana: {0}', 'Ultima settimana: {0}', 'Semaine dernière : {0}'), nenhumaSem: X('Ainda sem semana fechada', 'No week closed yet', 'Todavía sin semana cerrada', 'Nessuna settimana chiusa', 'Pas encore de semaine close'),
    area: X('{0} m²', '{0} m²', '{0} m²', '{0} m²', '{0} m²'), mov: X('Movimento {0}/5', 'Foot traffic {0}/5', 'Movimiento {0}/5', 'Passaggio {0}/5', 'Fréquentation {0}/5'),
    gerente: X('Gerente: {0}', 'Manager: {0}', 'Gerente: {0}', 'Gestore: {0}', 'Gérance : {0}'), gerVoce: X('Gerente contratado', 'Hired manager', 'Gerente contratado', 'Gestore assunto', 'Gérant embauché'),
    cond: X('Conservação', 'Condition', 'Conservación', 'Manutenzione', 'État'), sat: X('Clientes', 'Customers', 'Clientes', 'Clienti', 'Clients'),
    estim: X('Renda estimada', 'Estimated income', 'Renta estimada', 'Rendita stimata', 'Revenu estimé'), semanas: X('Últimas semanas', 'Last weeks', 'Últimas semanas', 'Ultime settimane', 'Dernières semaines'),
    equipe: X('Equipe', 'Staff', 'Equipo', 'Personale', 'Équipe'), eq0: X('Pequena', 'Small', 'Pequeño', 'Ridotto', 'Réduite'), eq1: X('Normal', 'Normal', 'Normal', 'Normale', 'Normale'), eq2: X('Grande', 'Large', 'Grande', 'Ampio', 'Grande'),
    preco: X('Preços', 'Prices', 'Precios', 'Prezzi', 'Prix'), pr0: X('Baratos', 'Low', 'Baratos', 'Bassi', 'Bas'), pr1: X('Normais', 'Normal', 'Normales', 'Normali', 'Normaux'), pr2: X('Caros', 'High', 'Caros', 'Alti', 'Élevés'),
    dicaEq: X('Equipe grande atende melhor, mas custa salário.', 'A large staff serves better, but costs wages.', 'Un equipo grande atiende mejor, pero cuesta sueldos.', 'Più personale serve meglio, ma costa stipendi.', 'Une grande équipe sert mieux, mais coûte des salaires.'),
    dicaPr: X('Caro rende mais, mas os clientes reclamam.', 'High prices earn more, but customers complain.', 'Caro rinde más, pero los clientes se quejan.', 'Caro rende di più, ma i clienti si lamentano.', 'Cher rapporte plus, mais les clients râlent.'),
    acoes: X('Ações', 'Actions', 'Acciones', 'Azioni', 'Actions'),
    manut: X('Manutenção', 'Maintenance', 'Mantenimiento', 'Manutenzione', 'Entretien'), manutOk2: X('Manutenção em dia', 'Maintenance up to date', 'Mantenimiento al día', 'Manutenzione in regola', 'Entretien à jour'),
    reforma: X('Reforma {0}/3', 'Renovation {0}/3', 'Reforma {0}/3', 'Ristrutturazione {0}/3', 'Rénovation {0}/3'), refMax: X('Reforma completa', 'Fully renovated', 'Reforma completa', 'Ristrutturazione completa', 'Rénovation complète'),
    mkt: X('Propaganda', 'Advertising', 'Publicidad', 'Pubblicità', 'Publicité'), mktAtivo: X('Propaganda no ar ({0} sem.)', 'Ad running ({0} wk.)', 'Publicidad activa ({0} sem.)', 'Pubblicità attiva ({0} sett.)', 'Pub en cours ({0} sem.)'),
    vender: X('Vender', 'Sell', 'Vender', 'Vendere', 'Vendre'), naoVende: X('É o presente de {0}: não se vende', 'It’s {0}’s gift: not for sale', 'Es el regalo de {0}: no se vende', 'È il regalo di {0}: non si vende', 'C’est le cadeau de {0} : pas à vendre'),
    vQ: X('Vender {0} por {1} fakes?', 'Sell {0} for {1} fakes?', '¿Vender {0} por {1} fakes?', 'Vendere {0} per {1} fakes?', 'Vendre {0} pour {1} fakes ?'), sim: X('Vender', 'Sell', 'Vender', 'Vendere', 'Vendre'), nao: X('Cancelar', 'Cancel', 'Cancelar', 'Annulla', 'Annuler'),
    manutOk: X('Manutenção feita: o ponto está bem cuidado.', 'Maintenance done: the place is well kept.', 'Mantenimiento hecho: el local está bien cuidado.', 'Manutenzione fatta: il locale è in ordine.', 'Entretien fait : le local est bien tenu.'),
    refOk: X('Reforma pronta! O ponto rende mais agora.', 'Renovation done! The place earns more now.', '¡Reforma lista! El local rinde más ahora.', 'Ristrutturazione finita! Il locale rende di più.', 'Rénovation terminée ! Le local rapporte plus.'),
    mktOk: X('A propaganda está no ar por 3 semanas.', 'The ad will run for 3 weeks.', 'La publicidad sale por 3 semanas.', 'La pubblicità va in onda per 3 settimane.', 'La pub tourne pendant 3 semaines.'),
    semGrana: X('Você não tem fakes suficientes.', 'You don’t have enough fakes.', 'No tienes suficientes fakes.', 'Non hai abbastanza fakes.', 'Tu n’as pas assez de fakes.'),
    rel: X('Relatório da semana', 'Weekly report', 'Informe de la semana', 'Resoconto della settimana', 'Bilan de la semaine'), relTot: X('Total: {0} fakes', 'Total: {0} fakes', 'Total: {0} fakes', 'Totale: {0} fakes', 'Total : {0} fakes'),
    semDinEv: X('Sem dinheiro para resolver, o problema ficou do jeito que estava e a semana sentiu.', 'With no money to fix it, the problem stayed as it was and the week suffered.', 'Sin dinero para resolverlo, el problema quedó como estaba y la semana lo sintió.', 'Senza soldi per risolverlo, il problema è rimasto com’era e la settimana ne ha risentito.', 'Faute d’argent, le problème est resté tel quel et la semaine en a souffert.'),
    imprev: X('Imprevisto: {0}', 'Something came up: {0}', 'Imprevisto: {0}', 'Imprevisto: {0}', 'Imprévu : {0}'),
    // o presente do par
    presQ: X('Um presente para {0}', 'A gift for {0}', 'Un regalo para {0}', 'Un regalo per {0}', 'Un cadeau pour {0}'),
    presTxt: X('{0}: um ponto em {1} ({2}, {3} m²), montado para {4} cuidar. {4} gerencia e o lucro fica com vocês. Custa {5} fakes.', '{0}: a place on {1} ({2}, {3} m²), set up for {4} to run. {4} manages it and the profit stays with you both. It costs {5} fakes.', '{0}: un local en {1} ({2}, {3} m²), montado para que {4} lo maneje. {4} lo gestiona y la ganancia es de los dos. Cuesta {5} fakes.', '{0}: un locale in {1} ({2}, {3} m²), pronto perché lo gestisca {4}. {4} lo dirige e il guadagno è di tutti e due. Costa {5} fakes.', '{0} : un local {1} ({2}, {3} m²), aménagé pour que {4} s’en occupe. {4} le gère et le bénéfice est partagé. Il coûte {5} fakes.'),
    presSim: X('Comprar e fazer surpresa', 'Buy it and surprise them', 'Comprarlo y dar la sorpresa', 'Comprarlo e fare la sorpresa', 'L’acheter et faire la surprise'),
  };

  // ---- OS IMPREVISTOS: { id, pode(im, par), txt, ops: [{ t, custo (fração do preço, + gasta, - ganha), fx(im, C), res } ou { t, custo, sorte: [p, {fx, res}, {fx, res}] }] }
  //   fx pode: ef(v, sem), cond(n), sat(n), eq(n), amizade(n), vender(k)
  const EV = [
    { id: 'cano', peso: (im) => (im.cond < 70 ? 3 : 1), txt: X('Um cano estourou. A água está tomando conta do chão.', 'A pipe burst. Water is all over the floor.', 'Se rompió un caño. El agua está por todo el piso.', 'Si è rotto un tubo. L’acqua è dappertutto.', 'Un tuyau a éclaté. Il y a de l’eau partout.'),
      ops: [{ t: X('Chamar o encanador agora', 'Call the plumber now', 'Llamar al plomero ya', 'Chiamare subito l’idraulico', 'Appeler le plombier tout de suite'), custo: 0.04, fx: { cond: 10 }, res: X('Consertado. Nem os clientes perceberam.', 'Fixed. The customers didn’t even notice.', 'Arreglado. Ni los clientes se dieron cuenta.', 'Riparato. I clienti non se ne sono neanche accorti.', 'Réparé. Les clients n’ont rien remarqué.') },
        { t: X('Fazer um remendo', 'Patch it up', 'Hacer un parche', 'Fare una toppa', 'Faire une réparation de fortune'), custo: 0.01, sorte: [0.5, { res: X('O remendo aguentou firme.', 'The patch held up fine.', 'El parche aguantó bien.', 'La toppa ha retto.', 'La réparation a tenu.') }, { fx: { ef: [0.8, 2], cond: -10 }, res: X('O remendo não aguentou: o ponto ficou fechado uns dias.', 'The patch didn’t hold: the place was closed for a few days.', 'El parche no aguantó: el local estuvo cerrado unos días.', 'La toppa non ha retto: il locale è rimasto chiuso qualche giorno.', 'La réparation n’a pas tenu : le local a fermé quelques jours.') }] }] },
    { id: 'fiscal', txt: X('Um fiscal da prefeitura achou um documento vencido no ponto.', 'A city inspector found an expired permit at the place.', 'Un inspector municipal encontró un permiso vencido en el local.', 'Un ispettore del comune ha trovato un permesso scaduto nel locale.', 'Un inspecteur de la mairie a trouvé un permis expiré dans le local.'),
      ops: [{ t: X('Regularizar tudo', 'Sort out the paperwork', 'Regularizar todo', 'Mettere tutto in regola', 'Tout régulariser'), custo: 0.03, res: X('Tudo em dia. O fiscal foi embora satisfeito.', 'All up to date. The inspector left satisfied.', 'Todo en regla. El inspector se fue conforme.', 'Tutto in regola. L’ispettore se n’è andato soddisfatto.', 'Tout est en règle. L’inspecteur est reparti satisfait.') },
        { t: X('Recorrer', 'Appeal', 'Apelar', 'Fare ricorso', 'Faire appel'), custo: 0, sorte: [0.6, { res: X('O recurso deu certo. Nenhuma multa.', 'The appeal worked. No fine.', 'La apelación salió bien. Sin multa.', 'Il ricorso è andato bene. Nessuna multa.', 'L’appel a marché. Pas d’amende.') }, { fx: { pagar: 0.08 }, res: X('O recurso não passou e veio a multa.', 'The appeal failed and the fine came.', 'La apelación no pasó y llegó la multa.', 'Il ricorso non è passato ed è arrivata la multa.', 'L’appel a échoué et l’amende est tombée.') }] }] },
    { id: 'influ', pode: (im) => im.sat >= 40, txt: X('Uma influenciadora da cidade quer gravar um vídeo no ponto.', 'A local influencer wants to film a video at the place.', 'Una influencer de la ciudad quiere grabar un video en el local.', 'Un’influencer della città vuole girare un video nel locale.', 'Une influenceuse de la ville veut tourner une vidéo dans le local.'),
      ops: [{ t: X('Aceitar (de graça)', 'Accept (for free)', 'Aceptar (gratis)', 'Accettare (gratis)', 'Accepter (gratuitement)'), custo: 0, sorte: [0.7, { fx: { ef: [1.3, 2], sat: 5 }, res: X('O vídeo bombou! Teve fila na porta.', 'The video blew up! There was a line at the door.', '¡El video explotó! Hubo fila en la puerta.', 'Il video è esploso! C’era la fila fuori.', 'La vidéo a cartonné ! Il y avait la queue devant.') }, { fx: { sat: -8 }, res: X('Ela não gostou do atendimento e falou mal no vídeo.', 'She didn’t like the service and spoke badly about it in the video.', 'No le gustó la atención y habló mal en el video.', 'Il servizio non le è piaciuto e ne ha parlato male.', 'Elle n’a pas aimé le service et l’a critiqué dans la vidéo.') }] },
        { t: X('Pagar um post patrocinado', 'Pay for a sponsored post', 'Pagar un post patrocinado', 'Pagare un post sponsorizzato', 'Payer un post sponsorisé'), custo: 0.03, fx: { ef: [1.4, 3] }, res: X('O post patrocinado trouxe muita gente nova.', 'The sponsored post brought lots of new people.', 'El post patrocinado trajo mucha gente nueva.', 'Il post sponsorizzato ha portato tanta gente nuova.', 'Le post sponsorisé a attiré beaucoup de monde.') },
        { t: X('Recusar', 'Decline', 'Rechazar', 'Rifiutare', 'Refuser'), custo: 0, res: X('Ela foi gravar na concorrência.', 'She went to film at the competition.', 'Se fue a grabar a la competencia.', 'È andata a girare dalla concorrenza.', 'Elle est allée tourner chez le concurrent.') }] },
    { id: 'aumento', pode: (im) => im.eq >= 1, txt: X('A equipe pediu aumento.', 'The staff asked for a raise.', 'El equipo pidió un aumento.', 'Il personale ha chiesto un aumento.', 'L’équipe a demandé une augmentation.'),
      ops: [{ t: X('Dar o aumento', 'Give the raise', 'Dar el aumento', 'Dare l’aumento', 'Accorder l’augmentation'), custo: 0.02, fx: { sat: 6 }, res: X('A equipe agradeceu e o atendimento melhorou.', 'The staff were grateful and the service improved.', 'El equipo lo agradeció y la atención mejoró.', 'Il personale ha ringraziato e il servizio è migliorato.', 'L’équipe a remercié et le service s’est amélioré.') },
        { t: X('Negar', 'Say no', 'Negarlo', 'Rifiutare', 'Refuser'), custo: 0, sorte: [0.6, { res: X('A equipe aceitou esperar mais um pouco.', 'The staff agreed to wait a little longer.', 'El equipo aceptó esperar un poco más.', 'Il personale ha accettato di aspettare.', 'L’équipe a accepté d’attendre encore un peu.') }, { fx: { eq: -1, sat: -6 }, res: X('Um funcionário pediu demissão.', 'An employee quit.', 'Un empleado renunció.', 'Un dipendente si è licenziato.', 'Un employé a démissionné.') }] }] },
    { id: 'concorr', txt: X('Abriu um concorrente na mesma rua.', 'A competitor opened on the same street.', 'Abrió un competidor en la misma calle.', 'Ha aperto un concorrente nella stessa via.', 'Un concurrent a ouvert dans la même rue.'),
      ops: [{ t: X('Fazer uma promoção', 'Run a promotion', 'Hacer una promoción', 'Fare una promozione', 'Faire une promotion'), custo: 0.04, fx: { sat: 3 }, res: X('A promoção segurou os clientes.', 'The promotion kept the customers.', 'La promoción retuvo a los clientes.', 'La promozione ha trattenuto i clienti.', 'La promotion a retenu les clients.') },
        { t: X('Ignorar', 'Ignore it', 'Ignorarlo', 'Ignorarlo', 'L’ignorer'), custo: 0, fx: { ef: [0.85, 3] }, res: X('Parte dos clientes foi experimentar o vizinho.', 'Some customers went to try the neighbor.', 'Parte de los clientes fue a probar al vecino.', 'Una parte dei clienti è andata a provare il vicino.', 'Une partie des clients est allée essayer le voisin.') }] },
    { id: 'festa', txt: X('Vai ter festa no bairro neste fim de semana.', 'There’s a neighborhood party this weekend.', 'Este fin de semana hay fiesta en el barrio.', 'Questo fine settimana c’è una festa nel quartiere.', 'Il y a une fête de quartier ce week-end.'),
      ops: [{ t: X('Abrir até mais tarde', 'Stay open late', 'Abrir hasta tarde', 'Restare aperti fino a tardi', 'Ouvrir plus tard'), custo: 0, fx: { ef: [1.3, 1], cond: -6 }, res: X('Movimento recorde! O ponto ficou um pouco judiado.', 'Record crowds! The place got a bit worn.', '¡Movimiento récord! El local quedó un poco gastado.', 'Movimento record! Il locale si è un po’ rovinato.', 'Affluence record ! Le local a un peu souffert.') },
        { t: X('Horário normal', 'Normal hours', 'Horario normal', 'Orario normale', 'Horaires normaux'), custo: 0, res: X('Semana tranquila, como sempre.', 'A quiet week, as usual.', 'Semana tranquila, como siempre.', 'Settimana tranquilla, come sempre.', 'Une semaine tranquille, comme d’habitude.') }] },
    { id: 'proposta', pode: (im) => !im.par, txt: X('Um empresário quer comprar o ponto por {1} fakes.', 'A businessman wants to buy the place for {1} fakes.', 'Un empresario quiere comprar el local por {1} fakes.', 'Un imprenditore vuole comprare il locale per {1} fakes.', 'Un homme d’affaires veut acheter le local pour {1} fakes.'),
      ops: [{ t: X('Vender', 'Sell', 'Vender', 'Vendere', 'Vendre'), custo: 0, fx: { vender: 1.2 }, res: X('Negócio fechado. O dinheiro caiu na conta.', 'Deal closed. The money is in your account.', 'Trato cerrado. El dinero ya está en tu cuenta.', 'Affare fatto. I soldi sono sul conto.', 'Affaire conclue. L’argent est sur ton compte.') },
        { t: X('Recusar', 'Decline', 'Rechazar', 'Rifiutare', 'Refuser'), custo: 0, res: X('Você recusou. O ponto continua seu.', 'You declined. The place is still yours.', 'Lo rechazaste. El local sigue siendo tuyo.', 'Hai rifiutato. Il locale resta tuo.', 'Tu as refusé. Le local reste à toi.') }] },
    { id: 'fornec', txt: X('O fornecedor atrasou a entrega.', 'The supplier is late with the delivery.', 'El proveedor atrasó la entrega.', 'Il fornitore ha ritardato la consegna.', 'Le fournisseur a du retard.'),
      ops: [{ t: X('Comprar de outro, mais caro', 'Buy elsewhere, for more', 'Comprar a otro, más caro', 'Comprare da un altro, più caro', 'Acheter ailleurs, plus cher'), custo: 0.02, res: X('Não faltou nada para os clientes.', 'The customers didn’t miss a thing.', 'A los clientes no les faltó nada.', 'Ai clienti non è mancato niente.', 'Les clients n’ont manqué de rien.') },
        { t: X('Esperar a entrega', 'Wait for the delivery', 'Esperar la entrega', 'Aspettare la consegna', 'Attendre la livraison'), custo: 0, fx: { ef: [0.8, 1], sat: -5 }, res: X('Faltou produto por uns dias.', 'Some products were missing for a few days.', 'Faltaron productos unos días.', 'Per qualche giorno sono mancati dei prodotti.', 'Il a manqué des produits pendant quelques jours.') }] },
    { id: 'chuva', txt: X('Uma chuva forte alagou a entrada.', 'Heavy rain flooded the entrance.', 'Una lluvia fuerte inundó la entrada.', 'Un forte temporale ha allagato l’ingresso.', 'Une grosse pluie a inondé l’entrée.'),
      ops: [{ t: X('Reforçar a entrada', 'Reinforce the entrance', 'Reforzar la entrada', 'Rinforzare l’ingresso', 'Renforcer l’entrée'), custo: 0.03, fx: { cond: 8 }, res: X('Agora a água não entra mais.', 'Now the water won’t get in anymore.', 'Ahora el agua ya no entra.', 'Adesso l’acqua non entra più.', 'Maintenant, l’eau n’entre plus.') },
        { t: X('Só limpar', 'Just clean up', 'Solo limpiar', 'Solo pulire', 'Juste nettoyer'), custo: 0.01, fx: { cond: -10 }, res: X('Ficou limpo, mas a umidade ficou também.', 'It’s clean, but the damp stayed too.', 'Quedó limpio, pero la humedad también quedó.', 'È pulito, ma l’umidità è rimasta.', 'C’est propre, mais l’humidité est restée.') }] },
    { id: 'famoso', pode: (im) => im.sat >= 55, txt: X('Um cantor famoso passou por lá e postou uma foto!', 'A famous singer stopped by and posted a photo!', '¡Un cantante famoso pasó por ahí y subió una foto!', 'Un cantante famoso è passato di lì e ha pubblicato una foto!', 'Un chanteur célèbre est passé et a posté une photo !'),
      ops: [{ t: X('Mandar um agradecimento', 'Send a thank-you', 'Mandar un agradecimiento', 'Mandare un ringraziamento', 'Envoyer un remerciement'), custo: 0.005, fx: { ef: [1.25, 2], sat: 8 }, res: X('Ele repostou o agradecimento. Que semana!', 'He reposted the thank-you. What a week!', 'Él compartió el agradecimiento. ¡Qué semana!', 'Ha ricondiviso il ringraziamento. Che settimana!', 'Il a repartagé le remerciement. Quelle semaine !') },
        { t: X('Não fazer nada', 'Do nothing', 'No hacer nada', 'Non fare niente', 'Ne rien faire'), custo: 0, fx: { ef: [1.2, 2] }, res: X('A foto trouxe gente curiosa mesmo assim.', 'The photo brought curious people anyway.', 'La foto igual trajo gente curiosa.', 'La foto ha portato curiosi comunque.', 'La photo a quand même attiré des curieux.') }] },
    { id: 'premio', pode: (im) => im.sat >= 80, txt: X('O ponto ganhou o prêmio de melhor do bairro!', 'The place won the best in the neighborhood award!', '¡El local ganó el premio al mejor del barrio!', 'Il locale ha vinto il premio di migliore del quartiere!', 'Le local a gagné le prix du meilleur du quartier !'),
      ops: [{ t: X('Comemorar com os clientes', 'Celebrate with the customers', 'Festejar con los clientes', 'Festeggiare con i clienti', 'Fêter avec les clients'), custo: 0.01, fx: { sat: 8, ganho: 0.06 }, res: X('Festa bonita, e o prêmio veio com dinheiro do patrocinador do bairro.', 'A lovely party, and the award came with money from the neighborhood sponsor.', 'Linda fiesta, y el premio vino con dinero del patrocinador del barrio.', 'Una bella festa, e il premio è arrivato con i soldi dello sponsor del quartiere.', 'Une belle fête, et le prix est venu avec l’argent du sponsor du quartier.') },
        { t: X('Pendurar o troféu na parede', 'Hang the trophy on the wall', 'Colgar el trofeo en la pared', 'Appendere il trofeo al muro', 'Accrocher le trophée au mur'), custo: 0, fx: { ganho: 0.06 }, res: X('O troféu foi para a parede, e o prêmio em dinheiro para a conta.', 'The trophy went on the wall, and the prize money into your account.', 'El trofeo fue a la pared, y el premio en dinero a la cuenta.', 'Il trofeo è andato al muro e il premio in denaro sul conto.', 'Le trophée est au mur, et la récompense sur le compte.') }] },
    { id: 'luz', txt: X('Faltou energia na rua.', 'The power went out on the street.', 'Se cortó la luz en la calle.', 'È saltata la corrente nella via.', 'Il y a une coupure de courant dans la rue.'),
      ops: [{ t: X('Alugar um gerador', 'Rent a generator', 'Alquilar un generador', 'Noleggiare un generatore', 'Louer un groupe électrogène'), custo: 0.02, res: X('O ponto funcionou normalmente.', 'The place ran as usual.', 'El local funcionó normalmente.', 'Il locale ha funzionato normalmente.', 'Le local a fonctionné normalement.') },
        { t: X('Fechar o dia', 'Close for the day', 'Cerrar el día', 'Chiudere per oggi', 'Fermer pour la journée'), custo: 0, fx: { ef: [0.9, 1] }, res: X('Um dia fechado: a semana rendeu um pouco menos.', 'One day closed: the week earned a bit less.', 'Un día cerrado: la semana rindió un poco menos.', 'Un giorno chiuso: la settimana ha reso un po’ meno.', 'Un jour fermé : la semaine a un peu moins rapporté.') }] },
    { id: 'reclama', pode: (im) => im.sat < 50, txt: X('Clientes reclamaram do ponto na internet.', 'Customers complained about the place online.', 'Clientes se quejaron del local en internet.', 'Dei clienti si sono lamentati del locale su internet.', 'Des clients se sont plaints du local sur internet.'),
      ops: [{ t: X('Responder com um desconto', 'Reply with a discount', 'Responder con un descuento', 'Rispondere con uno sconto', 'Répondre avec une réduction'), custo: 0.015, fx: { sat: 10 }, res: X('A resposta educada virou elogio.', 'The polite reply turned into praise.', 'La respuesta educada se volvió elogio.', 'La risposta gentile è diventata un complimento.', 'La réponse polie s’est transformée en compliment.') },
        { t: X('Ignorar', 'Ignore it', 'Ignorarlo', 'Ignorarlo', 'L’ignorer'), custo: 0, fx: { sat: -8 }, res: X('As reclamações se espalharam.', 'The complaints spread.', 'Las quejas se difundieron.', 'Le lamentele si sono diffuse.', 'Les plaintes se sont répandues.') }] },
    { id: 'parIdeia', pode: (im) => !!im.par, peso: () => 3, txt: X('{1} teve uma ideia para o negócio: {2}.', '{1} has an idea for the business: {2}.', '{1} tuvo una idea para el negocio: {2}.', '{1} ha avuto un’idea per l’attività: {2}.', '{1} a eu une idée pour l’affaire : {2}.'),
      ops: [{ t: X('Investir na ideia', 'Invest in the idea', 'Invertir en la idea', 'Investire nell’idea', 'Investir dans l’idée'), custo: 0.05, sorte: [0.7, { fx: { ef: [1.35, 4], amizade: 3 }, res: X('{1} ficou radiante, e a ideia deu certo!', '{1} was thrilled, and the idea worked!', '¡{1} quedó radiante, y la idea funcionó!', '{1} è raggiante, e l’idea ha funzionato!', '{1} a adoré l’idée, et ça a marché !') }, { fx: { amizade: 2 }, res: X('Não deu tão certo, mas {1} adorou o apoio.', 'It didn’t go that well, but {1} loved the support.', 'No salió tan bien, pero a {1} le encantó el apoyo.', 'Non è andata benissimo, ma {1} ha apprezzato il sostegno.', 'Ça n’a pas très bien marché, mais {1} a adoré le soutien.') }] },
        { t: X('Pedir para esperar', 'Ask to wait', 'Pedir que espere', 'Chiedere di aspettare', 'Demander d’attendre'), custo: 0, fx: { amizade: -2 }, res: X('{1} entendeu, mas queria muito.', '{1} understood, but really wanted it.', '{1} lo entendió, pero lo quería mucho.', '{1} ha capito, ma ci teneva tanto.', '{1} a compris, mais y tenait beaucoup.') }] },
    { id: 'parCansa', pode: (im) => !!im.par && im.eq < 2, peso: () => 2, txt: X('{1} anda trabalhando demais.', '{1} has been working too much.', '{1} está trabajando demasiado.', '{1} sta lavorando troppo.', '{1} travaille beaucoup trop.'),
      ops: [{ t: X('Contratar mais ajuda', 'Hire more help', 'Contratar más ayuda', 'Assumere un aiuto', 'Embaucher de l’aide'), custo: 0.02, fx: { eq: 1, amizade: 3 }, res: X('{1} agradeceu com um abraço apertado.', '{1} said thanks with a big hug.', '{1} lo agradeció con un abrazo fuerte.', '{1} ha ringraziato con un grande abbraccio.', '{1} a remercié avec un gros câlin.') },
        { t: X('Dizer que vai passar', 'Say it will pass', 'Decir que ya va a pasar', 'Dire che passerà', 'Dire que ça va passer'), custo: 0, fx: { amizade: -3, sat: -3 }, res: X('{1} continuou com trabalho demais.', '{1} kept on with too much work.', '{1} siguió con demasiado trabajo.', '{1} ha continuato con troppo lavoro.', '{1} a continué avec trop de travail.') }] },
  ];
  const IDEIA = {
    carla: X('um forno a lenha novo', 'a new wood-fired oven', 'un horno a leña nuevo', 'un nuovo forno a legna', 'un nouveau four à bois'),
    cadu: X('entrega em casa para o bairro todo', 'home delivery for the whole neighborhood', 'envío a domicilio para todo el barrio', 'consegna a domicilio per tutto il quartiere', 'la livraison à domicile dans tout le quartier'),
    lucia: X('uma linha de bolos de festa', 'a line of party cakes', 'una línea de tortas de fiesta', 'una linea di torte per feste', 'une gamme de gâteaux de fête'),
    joao: X('transmitir os jogos com narração ao vivo', 'broadcasting games with live commentary', 'transmitir los partidos con relato en vivo', 'trasmettere le partite con la telecronaca dal vivo', 'diffuser les matchs avec des commentaires en direct'),
    rosa: X('aulas de alongamento para os idosos do bairro', 'stretching classes for the neighborhood’s seniors', 'clases de estiramiento para los mayores del barrio', 'lezioni di stretching per gli anziani del quartiere', 'des cours d’étirement pour les seniors du quartier'),
    julia: X('um torneio para as crianças do bairro', 'a tournament for the neighborhood kids', 'un torneo para los chicos del barrio', 'un torneo per i bambini del quartiere', 'un tournoi pour les enfants du quartier'),
  };

  function criar(C) {
    const api = C.api, t = C.t, T = (k) => C.t(k);
    const mil = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '.');
    const lista = () => C.mt().imoveis || [];
    const infoDe = (im) => (im.lote === 'p' ? INFO_P : INFO[im.lote] || INFO[0]);
    const precoDe = (im) => (im.lote === 'p' ? PRECO_P : C.LOTES[im.lote] || 8000);
    const kNeg = (im) => (im.par ? C.K_PAR : ((C.NEGOCIOS.find((n) => n[0] === im.neg) || [0, 1])[1]));
    const nomeDe = (im) => (im.par && NOME_PAR[im.par] ? T(NOME_PAR[im.par]) : C.nomeNeg(im));
    function norm(im) {
      if (im.id == null) im.id = 'i' + Math.floor(Math.random() * 1e6).toString(36) + (lista().indexOf(im) + 1);
      if (im.cond == null) im.cond = 85; if (im.sat == null) im.sat = 60; if (im.eq == null) im.eq = 1; if (im.preco == null) im.preco = 1;
      if (im.ref == null) im.ref = 0; if (im.gasto == null) im.gasto = 0; if (!im.efs) im.efs = []; if (!im.hist) im.hist = [];
      return im;
    }
    const daqui = () => lista().filter((im) => !im.cidade).map(norm);
    // a renda de uma semana (sorte = 1: a estimativa do painel)
    function renda(im, sorte) {
      const P = precoDe(im), base = P * C.RENDA_SEM * kNeg(im);
      let k = (0.6 + 0.4 * im.cond / 100) * (0.85 + 0.3 * im.sat / 100) * EQ_K[im.eq] * PRECO_K[im.preco] * (1 + 0.2 * im.ref);
      for (const e of im.efs) k *= e.v;
      return Math.max(0, r5(base * k * (sorte == null ? 1 : sorte) - P * EQ_SAL[im.eq]));
    }
    // ---- A SEMANA: devolve o relatório [{ nome, v }] e o total (o metropole.js põe na conta e mostra no mapa)
    function semana() {
      const rel = []; let tot = 0;
      for (const im of lista().map(norm)) {                              // (os de outra cidade continuam rendendo; só os daqui têm imprevistos e painel)
        const v = renda(im, 0.9 + Math.random() * 0.2); tot += v; rel.push({ nome: nomeDe(im), v });
        im.hist.push(v); if (im.hist.length > 8) im.hist.shift();
        if (im.cidade) { im.efs = []; continue; }                       // (os de outra cidade: renda e histórico, sem desgaste nem efeitos; não têm painel nem imprevistos)
        im.cond = clamp(im.cond - 3, 0, 100);
        im.sat = clamp(im.sat + [3, 0, -3][im.preco] + [-2, 0, 2][im.eq] + (im.cond < 40 ? -4 : im.cond > 75 ? 1 : 0) + (im.sat > 70 ? -1 : im.sat < 40 ? 1 : 0), 0, 100);
        for (const e of im.efs) e.sem--; im.efs = im.efs.filter((e) => e.sem > 0);
      }
      return { rel, tot };
    }
    function textoRel(R) { return R.rel.map((x) => x.nome + ': ' + t(TX.fk, mil(x.v))).join('\n') + '\n' + t(TX.relTot, mil(R.tot)); }

    // ---- OS IMPREVISTOS: o dia novo sorteia (de 6 em 6 dias, 60%); o mapa mostra
    function sortearEvento(dia) {
      const m = C.mt(), L = daqui(); if (!L.length || m.imovEv || dia - (m.imovEvDia | 0) < 6) return;
      m.imovEvDia = dia; if (Math.random() >= 0.6) return;
      const ops = [];
      for (const im of L) for (const E of EV) if (!E.pode || E.pode(im)) ops.push({ im, E, p: E.peso ? E.peso(im) : 1 });
      if (!ops.length) return; let v = Math.random() * ops.reduce((a, o) => a + o.p, 0), esc = ops[0];
      for (const o of ops) { v -= o.p; if (v <= 0) { esc = o; break; } }
      m.imovEv = { ev: esc.E.id, im: esc.im.id, dia }; C.gravar();
    }
    function aplicar(im, fx, P) {
      if (!fx) return;
      if (fx.ef) im.efs.push({ v: fx.ef[0], sem: fx.ef[1] });
      if (fx.cond) im.cond = clamp(im.cond + fx.cond, 0, 100);
      if (fx.sat) im.sat = clamp(im.sat + fx.sat, 0, 100);
      if (fx.eq) im.eq = clamp(im.eq + fx.eq, 0, 2);
      if (fx.amizade && im.par) { try { api.Amizade.somar(im.par, fx.amizade); } catch (e) { /* nada */ } }
      if (fx.pagar) { const d = C.dd(); d.fakes = Math.max(0, (d.fakes | 0) - r5(P * fx.pagar)); }
      if (fx.ganho) { const d = C.dd(); d.fakes = (d.fakes | 0) + r5(P * fx.ganho); try { api.somDinheiro(); } catch (e) { /* nada */ } }
      if (fx.vender) { const d = C.dd(), m = C.mt(); d.fakes = (d.fakes | 0) + r5(P * fx.vender); m.imoveis = m.imoveis.filter((x) => x !== im); try { api.somDinheiro(); } catch (e) { /* nada */ } }
    }
    async function mostrarEvento() {
      const m = C.mt(), ev = m.imovEv; if (!ev) return false; m.imovEv = null;
      const im = daqui().find((x) => x.id === ev.im), E = EV.find((x) => x.id === ev.ev); if (!im || !E) { C.gravar(); return false; }
      const P = precoDe(im), nome = nomeDe(im), par = im.par ? ((C.PARES.find((p) => p[0] === im.par) || [0, ''])[1]) : '';
      const sub = (k) => t(k, nome, E.id === 'proposta' ? mil(r5(P * 1.2)) : par, E.id === 'parIdeia' ? T(IDEIA[im.par] || IDEIA.carla) : '');
      const r = await C.card({ tit: t(TX.imprev, nome), txt: sub(E.txt), ops: E.ops.map((o) => ({ t: T(o.t), sub: o.custo > 0 ? '-' + t(TX.fk, mil(r5(P * o.custo))) : undefined })) });
      const o = E.ops[r >= 0 && r < E.ops.length ? r : E.ops.length - 1];   // (fechou o cartão: a última, a que não custa)
      let res = o, semDin = false;
      if (o.custo > 0) { const d = C.dd(); if ((d.fakes | 0) < r5(P * o.custo) && !d.devInfinito) semDin = true; else d.fakes = (d.fakes | 0) - r5(P * o.custo); }
      if (semDin) res = { fx: { cond: -10, sat: -5, ef: [0.85, 1] }, res: TX.semDinEv };   // sem dinheiro: o problema fica sem solução (nada de voltar o cartão)
      else if (o.sorte) res = Math.random() < o.sorte[0] ? o.sorte[1] : o.sorte[2];
      aplicar(im, res.fx || o.fx, P);
      C.gravar(); try { C.pintarHud(); } catch (e) { /* nada */ }
      const gasto = (o.custo > 0 && !semDin ? r5(P * o.custo) : 0) + ((res.fx || o.fx || {}).pagar ? r5(P * (res.fx || o.fx).pagar) : 0), ganho = ((res.fx || o.fx || {}).ganho ? r5(P * (res.fx || o.fx).ganho) : 0) + ((res.fx || o.fx || {}).vender ? r5(P * (res.fx || o.fx).vender) : 0);
      await C.avisoCard(sub(res.res) + (gasto ? '\n-' + t(TX.fk, mil(gasto)) : '') + (ganho ? '\n+' + t(TX.fk, mil(ganho)) : ''), t(TX.imprev, nome));
      return true;
    }

    // ---- O PAINEL
    function css() {
      if (document.getElementById('imCss')) return; const st = document.createElement('style'); st.id = 'imCss';
      st.textContent = '#imP{position:fixed;z-index:150;inset:calc(8px + env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) calc(8px + env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px));max-width:880px;margin:0 auto;background:#14202e;border:3px solid #f2c230;color:#f4f4ec;display:flex;flex-direction:column;font:12px/1.3 var(--font-body,monospace);box-shadow:0 6px 0 rgba(0,0,0,.35)}'
        + '#imP .imTp{display:flex;align-items:center;gap:8px;padding:8px 10px;flex:none;border-bottom:2px solid #2c4460}#imP h3{margin:0;flex:1;min-width:0;font:700 14px/1.15 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#imP .imGr{color:#8fe04a;font-weight:700;white-space:nowrap}'
        + '#imP button{font:700 12px/1.15 var(--font-display,monospace);min-height:40px;padding:5px 9px;background:#22364c;color:#f4f4ec;border:2px solid #3c5a7c;cursor:pointer}#imP button.imOn{background:#f2c230;color:#14202e;border-color:#b88a10}#imP button:disabled{color:#a8b4c2;background:#1b2c40;border-color:#2c4460;cursor:default}#imP button small{display:block;font:400 12px/1.2 var(--font-body,monospace);color:inherit;opacity:.9;margin-top:2px}'
        + '#imP .imMi{flex:1;min-height:0;display:flex;gap:8px;padding:8px}#imP .imLs{flex:0 0 38%;min-width:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px;overscroll-behavior:contain}#imP .imDt{flex:1;min-width:0;overflow-y:auto;display:flex;flex-direction:column;gap:7px;overscroll-behavior:contain;padding-right:2px}'
        + '#imP .imIt{text-align:left;display:flex;flex-direction:column;gap:3px;background:#1b2c40;border:2px solid #2c4460;padding:6px 8px;min-height:44px;flex-shrink:0}#imP .imIt.imSel{border-color:#f2c230;background:#22364c}#imP .imIt b{font-size:13px;color:#f4f4ec}#imP .imIt span{color:#c8d0da;font-weight:400}#imP .imIt em{font-style:normal;color:#8fe04a}'
        + '#imP .imBx{background:#1b2c40;border:2px solid #2c4460;padding:7px 8px;display:flex;flex-direction:column;gap:5px}#imP .imBx h4{margin:0;font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}#imP .imLn{display:flex;justify-content:space-between;gap:8px}#imP .imLn span{color:#c8d0da}'
        + '#imP .imBar{flex:none;height:10px;background:#0c1420;border:1px solid #3c5a7c}#imP .imBar i{display:block;height:100%}#imP .imSeg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}#imP .imAcs{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}#imP .imDica{color:#c8d0da;font-size:12px}'
        + '#imP .imHs{display:flex;align-items:flex-end;gap:3px;height:46px}#imP .imHs i{flex:1;background:#8fe04a;min-height:2px}#imP .imMsg{flex:none;min-height:16px;padding:0 10px 8px;color:#f2c230}#imP .imMsg:empty{display:none}'
        + '@media (max-width:620px){#imP .imMi{flex-direction:column}#imP .imLs{flex:none;flex-direction:row;overflow-x:auto;overflow-y:hidden}#imP .imIt{flex:0 0 200px}}'
        + '#imP .imDt::after{content:"";position:sticky;bottom:0;flex:none;min-height:16px;margin-top:-16px;background:linear-gradient(rgba(20,32,46,0),#14202e);pointer-events:none}'
        + '@media (max-height:430px){#imP .imTp{padding:5px 8px}#imP .imMi{padding:5px}#imP .imHs,#imP .imSemanas{display:none}#imP .imLs{flex-basis:30%}#imP .imBx{padding:5px 7px;gap:3px}}';
      document.head.appendChild(st);
    }
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const bt = (txt, fn, cls, sub) => { const b = el('button', cls || null, txt); if (sub) b.appendChild(el('small', null, sub)); b.type = 'button'; b.onclick = () => { try { api.som(); } catch (e) { /* nada */ } fn(); }; return b; };
    const barra = (v, cor) => { const b = el('div', 'imBar'), i = el('i'); i.style.width = clamp(v, 0, 100) + '%'; i.style.background = cor || (v >= 65 ? '#8fe04a' : v >= 35 ? '#f2c230' : '#e8572a'); b.appendChild(i); return b; };
    function painel() {
      css();
      return new Promise((fim) => {
        const raiz = el('div'); raiz.id = 'imP'; const tp = el('div', 'imTp'), gr = el('span', 'imGr'), mi = el('div', 'imMi'), ls = el('div', 'imLs'), dt = el('div', 'imDt'), msg = el('div', 'imMsg');
        const fecha = () => { document.removeEventListener('keydown', tecla); raiz.remove(); fim(); }, tecla = (ev) => { if (ev.key === 'Escape' && raiz.style.visibility !== 'hidden') fecha(); };
        document.addEventListener('keydown', tecla);
        tp.append(el('h3', null, T(TX.titulo)), gr, bt(T(TX.fechar), fecha)); mi.append(ls, dt); raiz.append(tp, mi, msg);
        let sel = (daqui()[0] || {}).id;
        const pagarOu = (v) => { if (!C.pagar(v)) { msg.textContent = T(TX.semGrana); return false; } msg.textContent = ''; return true; };
        let desenha = function () {
          const L = daqui(); gr.textContent = t(TX.fk, mil(C.dd().fakes | 0)); ls.innerHTML = ''; dt.innerHTML = '';
          if (!L.length) { fecha(); return; }
          if (!L.some((x) => x.id === sel)) sel = L[0].id;
          for (const im of L) {
            const b = el('button', 'imIt' + (im.id === sel ? ' imSel' : '')); b.type = 'button'; b.setAttribute('aria-pressed', im.id === sel ? 'true' : 'false');
            const ult = im.hist.length ? im.hist[im.hist.length - 1] : null;
            b.append(el('b', null, nomeDe(im)), el('span', null, infoDe(im).bairro), el('em', null, ult == null ? T(TX.nenhumaSem) : t(TX.ultSem, t(TX.fk, mil(ult)))), barra(im.cond));
            b.onclick = () => { sel = im.id; msg.textContent = ''; desenha(); }; ls.appendChild(b);
          }
          const im = L.find((x) => x.id === sel), I = infoDe(im), P = precoDe(im), par = im.par ? ((C.PARES.find((p) => p[0] === im.par) || [0, ''])[1]) : '';
          // a ficha
          const f = el('div', 'imBx'); f.append(el('h4', null, nomeDe(im)));
          const ln = (a, b2) => { const l = el('div', 'imLn'); l.append(el('span', null, a), el('b', null, b2)); return l; };
          f.append(ln(I.rua, I.bairro), ln(t(TX.area, I.area), t(TX.mov, I.mov)), el('div', null, par ? t(TX.gerente, par) : T(TX.gerVoce)));
          dt.appendChild(f);
          const e = el('div', 'imBx'); e.append(ln(T(TX.cond), im.cond + '%'), barra(im.cond), ln(T(TX.sat), im.sat + '%'), barra(im.sat, im.sat >= 65 ? '#5ab0e8' : null), ln(T(TX.estim), t(TX.porSem, mil(renda(im)))));
          if (im.hist.length) { e.append(el('span', 'imDica imSemanas', T(TX.semanas))); const hs = el('div', 'imHs'), mx = Math.max(1, ...im.hist); for (const v of im.hist) { const i = el('i'); i.style.height = Math.max(4, v / mx * 100) + '%'; hs.appendChild(i); } e.appendChild(hs); }
          dt.appendChild(e);
          // as ações
          const a = el('div', 'imBx'); a.append(el('h4', null, T(TX.acoes))); const ac = el('div', 'imAcs');
          const cM = r5(P * 0.04), cR = r5(P * 0.15 * (im.ref + 1)), cK = r5(P * 0.05), mk = im.efs.find((x) => x.mkt);
          const bM = bt(im.cond >= 95 ? T(TX.manutOk2) : T(TX.manut), () => { if (!pagarOu(cM)) return; im.cond = clamp(im.cond + 35, 0, 100); C.gravar(); msg.textContent = T(TX.manutOk); desenha(); }, null, im.cond >= 95 ? null : t(TX.fk, mil(cM))); bM.disabled = im.cond >= 95; ac.appendChild(bM);
          const bR = bt(im.ref >= 3 ? T(TX.refMax) : t(TX.reforma, im.ref + 1), () => { if (!pagarOu(cR)) return; im.ref++; im.gasto += cR; im.cond = 100; C.gravar(); msg.textContent = T(TX.refOk); desenha(); }, null, im.ref >= 3 ? null : t(TX.fk, mil(cR))); bR.disabled = im.ref >= 3; ac.appendChild(bR);
          const bK = bt(mk ? t(TX.mktAtivo, mk.sem) : T(TX.mkt), () => { if (!pagarOu(cK)) return; im.efs.push({ v: 1.3, sem: 3, mkt: 1 }); im.sat = clamp(im.sat + 5, 0, 100); C.gravar(); msg.textContent = T(TX.mktOk); desenha(); }, null, mk ? null : t(TX.fk, mil(cK))); bK.disabled = !!mk; ac.appendChild(bK);
          const vV = r5(P * 0.85 + im.gasto * 0.5);
          const bV = bt(im.par ? t(TX.naoVende, par) : T(TX.vender), async () => {
            raiz.style.visibility = 'hidden'; const r = await C.card({ tit: t(TX.vQ, nomeDe(im), mil(vV)), ops: [{ t: T(TX.sim), pri: true }, { t: T(TX.nao) }] }); raiz.style.visibility = '';
            if (r !== 0) return; const d = C.dd(); d.fakes = (d.fakes | 0) + vV; const m = C.mt(); m.imoveis = m.imoveis.filter((x) => x !== im); try { api.somDinheiro(); } catch (e) { /* nada */ } C.gravar(); desenha();
          }, null, im.par ? null : '+' + t(TX.fk, mil(vV))); bV.disabled = !!im.par; ac.appendChild(bV);
          a.appendChild(ac); dt.appendChild(a);
          // equipe e preços
          const g = el('div', 'imBx'); g.append(el('h4', null, T(TX.equipe)));
          const s1 = el('div', 'imSeg'); [TX.eq0, TX.eq1, TX.eq2].forEach((k, i) => s1.appendChild(bt(T(k), () => { if (i < im.eq) im.sat = clamp(im.sat - 5, 0, 100); im.eq = i; C.gravar(); desenha(); }, im.eq === i ? 'imOn' : null)));
          g.append(s1, el('span', 'imDica', T(TX.dicaEq)), el('h4', null, T(TX.preco)));
          const s2 = el('div', 'imSeg'); [TX.pr0, TX.pr1, TX.pr2].forEach((k, i) => s2.appendChild(bt(T(k), () => { im.preco = i; C.gravar(); desenha(); }, im.preco === i ? 'imOn' : null)));
          g.append(s2, el('span', 'imDica', T(TX.dicaPr))); dt.appendChild(g);
        }
        C.raiz().appendChild(raiz); desenha();
        { const d0 = desenha; desenha = function () { const a = ls.scrollTop, b = ls.scrollLeft, c = dt.scrollTop; d0(); ls.scrollTop = a; ls.scrollLeft = b; dt.scrollTop = c; }; }
      });
    }

    // ---- O PRESENTE DO PAR: o ponto 'p' (fora do limite de 5). Devolve o par quando comprou (a cena é do metropole.js / cenasMetro.js)
    function presentePossivel() { const p = C.parAtual(); if (!p || !C.NEG_PAR[p.id]) return null; return lista().some((x) => x.par === p.id) ? null : p; }
    async function oferecerPresente() {
      const p = presentePossivel(); if (!p) return null; const I = INFO_P, nomeN = C.negNome(C.NEG_PAR[p.id]);
      const r = await C.card({ tit: t(TX.presQ, p.nome), txt: t(TX.presTxt, nomeN, I.rua, I.bairro, I.area, p.nome, mil(PRECO_P)), ops: [{ t: T(TX.presSim), pri: true, sub: t(TX.fk, mil(PRECO_P)) }, { t: T(TX.nao) }] });
      if (r !== 0) return null; if (!C.pagar(PRECO_P)) { await C.avisoCard(T(TX.semGrana)); return null; }
      const m = C.mt(), d = C.dd(); const im = norm({ lote: 'p', neg: C.NEG_PAR[p.id], par: p.id, dia: d.dia, sat: 70, cond: 100 }); m.imoveis.push(im); if (!m.rendaDia) m.rendaDia = d.dia; C.gravar();
      return p;
    }
    const contaInvest = () => lista().filter((x) => x.lote !== 'p').length;

    return { semana, textoRel, sortearEvento, mostrarEvento, painel, oferecerPresente, presentePossivel, contaInvest, renda, norm, daqui, INFO, INFO_P, PRECO_P, _EV: EV };
  }

  window.FutebolJS.registrarFase({ id: 'imoveisMetro', nome: 'Os imóveis de renda da cidade grande', nucleoMinimo: '8.0.11', iniciar: async () => {}, criar, _tx: TX });
})();
