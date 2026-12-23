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
   - (8.0.46, pedido do Herick: "é bem raso e focado nos textos; quase não chama atenção") OS IMPREVISTOS VIRAM PENDÊNCIA:
     metro.imovPend = [{ ev, im, dia, prazo, av }] (até 3, um por ponto; sorteio de 4 em 4 dias). O aviso chega no celular (de quem
     gerencia, no negócio do par), o ícone da imobiliária no mapa ganha um "!" pulando, o menu da imobiliária abre com "! Resolver nos
     pontos (n)" e o painel marca o ponto com "!" e uma caixa "Precisa de você". Problema vale 3 dias; oportunidade, 2. Vencido: o pior
     acontece no dia novo (metro.imovVenc) e o mapa mostra a cena do que foi perdido. Fechar o cartão agora é "Agora não" (fica).
     Cada escolha vira uma CENA curta (imoveisAcao.js) com DEU CERTO / MAIS OU MENOS / DEU ERRADO, e cano, chuva, luz, reclamação,
     festa, influenciadora, famoso e concorrente têm "Ir lá e resolver": um MINIJOGO (conserto, faxina, aperto, panfletagem) que
     gasta 1 a 2 h do dia e decide o resultado. No painel: manutenção (a equipe ou o minijogo), reforma (a cena da obra), propaganda
     (a agência ou a panfletagem), treinamento da equipe (novo: uma vez por semana, o minijogo do balcão) e equipe maior (a cena da
     contratação: às vezes o novato derruba a bandeja). Sem o imoveisAcao.js, tudo continua em cartões de texto.
   - (8.0.55) Cada minijogo agora recebe a situação (sit: o id do imprevisto, 'manut', 'propag' ou 'trein') e a dificuldade (dif 0 a 1,
     difDe: o movimento do bairro e o tamanho da equipe). O imoveisMinijogos.js escolhe o jogo do lugar (chapa, forno, caixa,
     provador, academia...) e a situação muda o ritmo (festa: mais gente; influenciadora e famoso: pedidos com estrela; reclamação:
     paciência curta).
   - (8.4.22) os negócios da Violeta (estúdio), do Índigo (loja de alta moda) e do Breno (escola de finanças Contas sem Medo).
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
    carla: X('Pizzaria da Carla', 'Carla’s Pizzeria', 'Pizzería de Carla', 'Pizzeria da Carla', 'Pizzeria de Carla'), cadu: X('Mercado do Cadu', 'Cadu’s Market', 'Mercado de Cadu', 'Market di Cadu', 'Marché de Cadu'), violeta: X('Estúdio da Violeta', 'Violet’s Tattoo Studio', 'Estudio de Violeta', 'Studio di Viola', 'Studio de Violette'), indigo: X('Índigo Alta Moda', 'Indigo Couture', 'Índigo Alta Costura', 'Indaco Alta Moda', 'Indigo Couture'), breno: X('Contas sem Medo', 'Fearless Finance', 'Cuentas sin Miedo', 'Conti senza Paura', 'Des Comptes sans Peur'),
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
    // (8.0.46) o problema que espera o jogador na imobiliária (o aviso no celular, o "!" no mapa, o prazo, o minijogo)
    prob: X('Problema', 'Problem', 'Problema', 'Problema', 'Problème'), opor: X('Oportunidade', 'Opportunity', 'Oportunidad', 'Opportunità', 'Occasion'),
    avP2: X('Passe na imobiliária para resolver. Prazo: {0} dias.', 'Stop by the real estate agency to sort it out. Deadline: {0} days.', 'Pasa por la inmobiliaria para resolverlo. Plazo: {0} días.', 'Passa dall’agenzia immobiliare per risolvere. Scadenza: {0} giorni.', 'Passe à l’agence immobilière pour régler ça. Délai : {0} jours.'),
    avO2: X('Passe na imobiliária para decidir. Vale por {0} dias.', 'Stop by the real estate agency to decide. It’s good for {0} days.', 'Pasa por la inmobiliaria para decidir. Vale por {0} días.', 'Passa dall’agenzia immobiliare per decidere. Vale per {0} giorni.', 'Passe à l’agence immobilière pour décider. Valable {0} jours.'),
    prazo: X('Prazo: {0} dias', 'Deadline: {0} days', 'Plazo: {0} días', 'Scadenza: {0} giorni', 'Délai : {0} jours'), prazo1: X('Prazo: termina amanhã', 'Deadline: ends tomorrow', 'Plazo: termina mañana', 'Scadenza: finisce domani', 'Délai : se termine demain'),
    prazo0: X('Prazo: termina hoje', 'Deadline: ends today', 'Plazo: termina hoy', 'Scadenza: finisce oggi', 'Délai : se termine aujourd’hui'),
    menuRes: X('Resolver nos pontos ({0})', 'Deal with your places ({0})', 'Resolver en los locales ({0})', 'Risolvere nei locali ({0})', 'Régler dans tes locaux ({0})'), resTit: X('O que precisa de você', 'What needs you', 'Lo que te necesita', 'Cosa ha bisogno di te', 'Ce qui a besoin de toi'),
    agoraNao: X('Agora não', 'Not now', 'Ahora no', 'Non ora', 'Pas maintenant'), voltar: X('Voltar', 'Back', 'Volver', 'Indietro', 'Retour'),
    mgOp: X('Ir lá e resolver (minijogo)', 'Go there and handle it (minigame)', 'Ir allá y resolverlo (minijuego)', 'Andare lì e risolvere (minigioco)', 'Y aller et s’en charger (mini-jeu)'), deTempo: X('{0} de tempo', '{0} of your time', '{0} de tiempo', '{0} di tempo', '{0} de ton temps'),
    vencTit: X('Prazo vencido: {0}', 'Deadline missed: {0}', 'Plazo vencido: {0}', 'Scadenza superata: {0}', 'Délai dépassé : {0}'), vencNing: X('Ninguém decidiu a tempo.', 'Nobody decided in time.', 'Nadie decidió a tiempo.', 'Nessuno ha deciso in tempo.', 'Personne n’a décidé à temps.'),
    vencRuim: X('O problema ficou sem solução, cresceu e a semana sentiu.', 'The problem went unsolved, grew, and the week suffered.', 'El problema quedó sin solución, creció y la semana lo sintió.', 'Il problema è rimasto irrisolto, è cresciuto e la settimana ne ha risentito.', 'Le problème n’a pas été réglé, il a grossi et la semaine en a souffert.'),
    pendBox: X('Precisa de você', 'Needs you', 'Te necesita', 'Ha bisogno di te', 'A besoin de toi'), btRes: X('Resolver', 'Handle it', 'Resolver', 'Risolvi', 'Régler'),
    // os resultados do minijogo (0 = deu errado, 1 = mais ou menos, 2 = deu certo)
    mgConserto0: X('O conserto não segurou e o estrago aumentou.', 'The fix didn’t hold and the damage got worse.', 'El arreglo no aguantó y el daño empeoró.', 'La riparazione non ha tenuto e il danno è peggiorato.', 'La réparation n’a pas tenu et les dégâts ont empiré.'),
    mgConserto1: X('Funcionou, mas ainda falha de vez em quando.', 'It works, but it still acts up now and then.', 'Funcionó, pero todavía falla de vez en cuando.', 'Funziona, ma ogni tanto fa ancora i capricci.', 'Ça marche, mais ça lâche encore de temps en temps.'),
    mgConserto2: X('Conserto firme: tudo funcionando de novo.', 'Solid fix: everything works again.', 'Arreglo firme: todo funciona de nuevo.', 'Riparazione solida: tutto funziona di nuovo.', 'Réparation solide : tout remarche.'),
    mgFaxina0: X('Não deu tempo: o ponto ficou sujo e a umidade ficou.', 'You ran out of time: the place stayed dirty and damp.', 'No alcanzó el tiempo: el local quedó sucio y húmedo.', 'Non c’è stato tempo: il locale è rimasto sporco e umido.', 'Pas eu le temps : le local est resté sale et humide.'),
    mgFaxina1: X('Ficou limpo, mas sobrou mancha nos cantos.', 'It’s clean, but there are stains left in the corners.', 'Quedó limpio, pero quedaron manchas en los rincones.', 'È pulito, ma negli angoli sono rimaste macchie.', 'C’est propre, mais il reste des taches dans les coins.'),
    mgFaxina2: X('Ficou brilhando. Os clientes repararam.', 'It’s sparkling. The customers noticed.', 'Quedó reluciente. Los clientes lo notaron.', 'Brilla. I clienti se ne sono accorti.', 'Ça brille. Les clients l’ont remarqué.'),
    mgAperto0: X('A fila travou e muita gente desistiu.', 'The line got stuck and lots of people gave up.', 'La fila se trabó y mucha gente se fue.', 'La fila si è bloccata e tanta gente ha rinunciato.', 'La file s’est bloquée et beaucoup de gens sont partis.'),
    mgAperto1: X('Deu para atender a maioria, mas teve gente esperando demais.', 'Most people got served, but some waited too long.', 'Se atendió a la mayoría, pero hubo gente que esperó demasiado.', 'La maggior parte è stata servita, ma qualcuno ha aspettato troppo.', 'La plupart ont été servis, mais certains ont trop attendu.'),
    mgAperto2: X('Fila andando e clientes felizes: o balcão funcionou direitinho.', 'The line kept moving and customers were happy: the counter ran smoothly.', 'La fila avanzó y los clientes quedaron felices: el mostrador funcionó perfecto.', 'La fila scorreva e i clienti erano contenti: il bancone ha funzionato alla perfezione.', 'La file avançait et les clients étaient ravis : le comptoir a tourné sans accroc.'),
    mgPanfleto0: X('Quase ninguém se interessou.', 'Hardly anyone was interested.', 'Casi nadie se interesó.', 'Quasi nessuno si è interessato.', 'Presque personne n’a été intéressé.'),
    mgPanfleto1: X('Alguns panfletos viraram clientes.', 'A few flyers turned into customers.', 'Algunos volantes se convirtieron en clientes.', 'Qualche volantino è diventato un cliente.', 'Quelques tracts sont devenus des clients.'),
    mgPanfleto2: X('Muita gente pegou o panfleto e apareceu no ponto.', 'Lots of people took a flyer and showed up at the place.', 'Mucha gente tomó el volante y apareció por el local.', 'Tanta gente ha preso il volantino e si è presentata al locale.', 'Beaucoup de gens ont pris un tract et sont venus au local.'),
    // as ações do painel com cena ou minijogo
    manEq: X('Chamar a equipe de manutenção', 'Call the maintenance crew', 'Llamar al equipo de mantenimiento', 'Chiamare la squadra di manutenzione', 'Appeler l’équipe d’entretien'), manVc: X('Ir lá e fazer (minijogo)', 'Go there and do it (minigame)', 'Ir allá y hacerlo (minijuego)', 'Andare lì e farlo (minigioco)', 'Y aller et le faire (mini-jeu)'),
    manMeio: X('A equipe fez o básico. Podia ter ficado melhor.', 'The crew did the basics. It could have been better.', 'El equipo hizo lo básico. Podría haber quedado mejor.', 'La squadra ha fatto il minimo. Poteva venire meglio.', 'L’équipe a fait le minimum. Ça aurait pu être mieux.'),
    mkAg: X('Contratar uma agência', 'Hire an agency', 'Contratar una agencia', 'Assumere un’agenzia', 'Engager une agence'), mkVc: X('Panfletar na rua (minijogo)', 'Hand out flyers on the street (minigame)', 'Repartir volantes en la calle (minijuego)', 'Volantinaggio in strada (minigioco)', 'Distribuer des tracts dans la rue (mini-jeu)'),
    mkRuim: X('A campanha da agência não pegou tanto quanto o esperado.', 'The agency’s campaign didn’t catch on as much as hoped.', 'La campaña de la agencia no pegó tanto como se esperaba.', 'La campagna dell’agenzia non ha attecchito quanto sperato.', 'La campagne de l’agence n’a pas autant pris que prévu.'),
    ctOk: X('Gente boa de serviço: o atendimento melhorou.', 'Hard workers: the service got better.', 'Gente buena para el trabajo: la atención mejoró.', 'Gente che lavora bene: il servizio è migliorato.', 'Des gens efficaces : le service s’est amélioré.'),
    ctRuim: X('O novato derrubou uma bandeja logo no primeiro dia. Vai precisar de um tempo para pegar o jeito.', 'The new hire dropped a tray on day one. They’ll need some time to get the hang of it.', 'El nuevo tiró una bandeja el primer día. Va a necesitar tiempo para agarrarle la mano.', 'Il nuovo arrivato ha fatto cadere un vassoio il primo giorno. Gli servirà un po’ per prenderci la mano.', 'Le nouveau a fait tomber un plateau dès le premier jour. Il lui faudra du temps pour prendre le coup.'),
    trein: X('Treinamento', 'Training', 'Capacitación', 'Formazione', 'Formation'), treinTit: X('Treinamento da equipe', 'Staff training', 'Capacitación del equipo', 'Formazione del personale', 'Formation de l’équipe'),
    treinFeito: X('Equipe treinada nesta semana', 'Staff trained this week', 'Equipo capacitado esta semana', 'Personale formato questa settimana', 'Équipe formée cette semaine'),
    dicaTrein: X('O treinamento é um minijogo: quanto melhor você for no balcão, mais a equipe aprende.', 'Training is a minigame: the better you do at the counter, the more the staff learns.', 'La capacitación es un minijuego: cuanto mejor te vaya en el mostrador, más aprende el equipo.', 'La formazione è un minigioco: meglio te la cavi al bancone, più il personale impara.', 'La formation est un mini-jeu : mieux tu t’en sors au comptoir, plus l’équipe apprend.'),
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
    violeta: X('uma parede para expor artistas do bairro', 'a wall to show neighborhood artists', 'una pared para exponer artistas del barrio', 'una parete per esporre gli artisti del quartiere', 'un mur pour exposer les artistes du quartier'),
    indigo: X('um desfile na calçada, aberto a quem passar', 'a sidewalk fashion show open to everyone', 'un desfile en la vereda, abierto a todos', 'una sfilata sul marciapiede, aperta a tutti', 'un défilé sur le trottoir, ouvert à tous'),
    breno: X('uma turma de graça para quem tem dívida', 'a free class for people in debt', 'un grupo gratis para quien tiene deudas', 'un corso gratis per chi ha debiti', 'un cours gratuit pour les gens endettés'),
    lucia: X('uma linha de bolos de festa', 'a line of party cakes', 'una línea de tortas de fiesta', 'una linea di torte per feste', 'une gamme de gâteaux de fête'),
    joao: X('transmitir os jogos com narração ao vivo', 'broadcasting games with live commentary', 'transmitir los partidos con relato en vivo', 'trasmettere le partite con la telecronaca dal vivo', 'diffuser les matchs avec des commentaires en direct'),
    rosa: X('aulas de alongamento para os idosos do bairro', 'stretching classes for the neighborhood’s seniors', 'clases de estiramiento para los mayores del barrio', 'lezioni di stretching per gli anziani del quartiere', 'des cours d’étirement pour les seniors du quartier'),
    julia: X('um torneio para as crianças do bairro', 'a tournament for the neighborhood kids', 'un torneo para los chicos del barrio', 'un torneo per i bambini del quartiere', 'un tournoi pour les enfants du quartier'),
  };

  // (8.0.46) OS IMPREVISTOS VIRAM PENDÊNCIA: o que é oportunidade (bom) vale por 2 dias; problema, 3. A cena de cada escolha (na ordem
  //   das ops: [tipo, variação]) e o minijogo de "ir lá e resolver" (mg, custo em fração do preço, h = horas do dia, fx por resultado)
  const BOM = { influ: 1, festa: 1, proposta: 1, famoso: 1, premio: 1, parIdeia: 1 };
  const CENA_EV = {
    cano: [['conserto', 'agua'], ['conserto', 'agua']], fiscal: [['fiscal'], ['fiscal']], influ: [['movimento', 'flash'], ['propaganda'], ['vazio']], aumento: [['contrata'], ['vazio']],
    concorr: [['propaganda'], ['vazio']], festa: [['movimento', 'festa'], ['movimento']], proposta: [['venda'], ['movimento']], fornec: [['movimento'], ['vazio']], chuva: [['conserto', 'agua'], ['faxina']],
    famoso: [['movimento', 'flash'], ['movimento', 'flash']], premio: [['movimento', 'trofeu'], ['movimento', 'trofeu']], luz: [['gerador'], ['vazio', 'luz']], reclama: [['movimento'], ['vazio']],
    parIdeia: [['obra'], ['vazio']], parCansa: [['contrata'], ['vazio']],
  };
  const MG_EV = {
    cano: { mg: 'conserto', custo: 0.008, h: 1.5, fx: [{ cond: -8, sat: -4, ef: [0.9, 1] }, { cond: 4 }, { cond: 12, sat: 2 }] },
    chuva: { mg: 'faxina', custo: 0.005, h: 1.5, fx: [{ cond: -10, sat: -3 }, { cond: 2 }, { cond: 8, sat: 3 }] },
    luz: { mg: 'conserto', custo: 0.005, h: 1, fx: [{ ef: [0.88, 1] }, { ef: [0.96, 1] }, { sat: 3 }] },
    reclama: { mg: 'aperto', custo: 0, h: 2, fx: [{ sat: -6 }, { sat: 4 }, { sat: 12, ef: [1.1, 1] }] },
    festa: { mg: 'aperto', custo: 0, h: 2, fx: [{ ef: [1.05, 1], sat: -4 }, { ef: [1.25, 1] }, { ef: [1.45, 1], sat: 5 }] },
    influ: { mg: 'aperto', custo: 0, h: 1.5, fx: [{ sat: -5 }, { ef: [1.2, 2] }, { ef: [1.4, 2], sat: 6 }] },
    famoso: { mg: 'aperto', custo: 0, h: 1.5, fx: [{ ef: [1.1, 2], sat: -3 }, { ef: [1.3, 2] }, { ef: [1.45, 2], sat: 8 }] },
    concorr: { mg: 'panfleto', custo: 0.005, h: 1.5, fx: [{ ef: [0.88, 2] }, { ef: [0.98, 2], sat: 2 }, { ef: [1.1, 2], sat: 4 }] },
  };
  const MG_TX = { conserto: ['mgConserto0', 'mgConserto1', 'mgConserto2'], faxina: ['mgFaxina0', 'mgFaxina1', 'mgFaxina2'], aperto: ['mgAperto0', 'mgAperto1', 'mgAperto2'], panfleto: ['mgPanfleto0', 'mgPanfleto1', 'mgPanfleto2'] };
  const nivelQ = (q) => (q >= 0.75 ? 2 : q >= 0.4 ? 1 : 0);
  // o tamanho do efeito de uma escolha sem sorte: positivo deu certo (2), negativo deu errado (0), neutro mais ou menos (1); pagou e nada piorou: deu certo
  function nivelFx(fx, custo) {
    const f = fx || {}; let s = (f.cond || 0) / 10 + (f.sat || 0) / 5 + (f.ef ? (f.ef[0] - 1) * 10 : 0) + (f.ganho ? 2 : 0) + (f.eq || 0) * 2 + (f.amizade || 0) / 2 + (f.vender ? 2 : 0) - (f.pagar ? 2 : 0);
    if (custo > 0 && s >= 0) s = Math.max(s, 1); return s > 0.5 ? 2 : s < -0.5 ? 0 : 1;
  }
  const durTxt = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return hh + 'h' + (mm ? String(mm).padStart(2, '0') : ''); };

  function criar(C) {
    const api = C.api, t = C.t, T = (k) => C.t(k);
    // (8.0.46) as cenas e os minijogos (imoveisAcao.js); sem o arquivo, tudo continua em cartões de texto
    let AC = null; try { if (typeof Fases !== 'undefined') Fases.carregar('imoveisAcao').then((m) => { if (m && m.criar) AC = m.criar({ api, T }); }, (e) => console.warn('[Imóveis] imoveisAcao.js não veio:', e)); } catch (e) { /* sem as cenas */ }
    const mil = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '.');
    const lista = () => C.mt().imoveis || [];
    const infoDe = (im) => (im.lote === 'p' ? INFO_P : INFO[im.lote] || INFO[0]);
    // (8.0.55) a dificuldade do minijogo (0 a 1): o movimento do bairro (mov 1 a 5) e a equipe (pequena pesa, grande ajuda)
    const difDe = (im) => clamp((infoDe(im).mov - 1) / 4 * 0.7 + (im.eq === 0 ? 0.2 : im.eq === 2 ? -0.1 : 0), 0, 1);
    const precoDe = (im) => (im.lote === 'p' ? PRECO_P : C.LOTES[im.lote] || C.LOTES[0]);   // (8.1.1) os preços dos pontos subiram (o menor é o 1o da lista)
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

    // ---- OS IMPREVISTOS (8.0.46, pedido do Herick: "quase não chama atenção"). O dia novo sorteia (de 4 em 4 dias, 60%) e o
    //   imprevisto vira PENDÊNCIA (metro.imovPend: { ev, im, dia, prazo, av }, até 3, um por ponto): chega no celular (de quem
    //   gerencia, quando é o negócio do par; senão, da imobiliária), o ícone da imobiliária no mapa ganha um "!" e ela espera o
    //   jogador ir até a imobiliária. Lá, cada escolha vira uma cena curta (imoveisAcao.js) com DEU CERTO / MAIS OU MENOS / DEU
    //   ERRADO, e os consertos, a fila e a concorrência têm o "ir lá e resolver" (um minijogo que gasta tempo do dia). Passou do
    //   prazo: acontece o pior (o problema cresce; a oportunidade passa) e o mapa mostra o que foi perdido.
    const pend = () => { const m = C.mt(); if (!Array.isArray(m.imovPend)) m.imovPend = []; if (m.imovEv) { const v = m.imovEv; m.imovEv = null; if (v.ev && v.im) m.imovPend.push({ ev: v.ev, im: v.im, dia: v.dia | 0, prazo: (v.dia | 0) + 3, av: 1 }); } return m.imovPend; };   // (o imprevisto antigo, de save velho, vira pendência)
    const evDe = (p) => EV.find((x) => x.id === p.ev), imDe = (p) => daqui().find((x) => x.id === p.im);
    const parNome = (im) => (im.par ? ((C.PARES.find((p) => p[0] === im.par) || [0, ''])[1]) : '');
    function textoEv(k, im, E) { const P = precoDe(im); return t(k, nomeDe(im), E.id === 'proposta' ? mil(r5(P * 1.2)) : parNome(im), E.id === 'parIdeia' ? T(IDEIA[im.par] || IDEIA.carla) : ''); }
    // as pendências que valem (o ponto ainda é dele e é desta cidade): [{ p, im, E }]
    function pendentes() { const L = []; for (const p of pend()) { const im = imDe(p), E = evDe(p); if (im && E) L.push({ p, im, E, par: im.par || null, bom: !!BOM[E.id] }); } return L; }
    function sortearEvento(dia) {
      const m = C.mt(), L = daqui(); expirar(dia); if (!L.length || dia - (m.imovEvDia | 0) < 4) return;
      m.imovEvDia = dia; if (Math.random() >= 0.6) return;
      const P0 = pend(); if (P0.length >= 3) return;
      const ops = [];
      for (const im of L) { if (P0.some((p) => p.im === im.id)) continue; for (const E of EV) if (!E.pode || E.pode(im)) ops.push({ im, E, p: E.peso ? E.peso(im) : 1 }); }
      if (!ops.length) return; let v = Math.random() * ops.reduce((a, o) => a + o.p, 0), esc = ops[0];
      for (const o of ops) { v -= o.p; if (v <= 0) { esc = o; break; } }
      P0.push({ ev: esc.E.id, im: esc.im.id, dia, prazo: dia + (BOM[esc.E.id] ? 2 : 3), av: 0 }); C.gravar();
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
    // o aviso no celular (uma vez por pendência): devolve quantos avisou
    function avisar() {
      let n = 0;
      for (const { p, im, E, bom } of pendentes()) {
        if (p.av) continue; p.av = 1; n++;
        const de = im.par ? parNome(im) : (C.nomeImob ? C.nomeImob() : T(TX.titulo)), resta = Math.max(1, p.prazo - (C.dd().dia | 0));
        try { api.mensagemCelular(de, nomeDe(im) + ': ' + textoEv(E.txt, im, E), t(bom ? TX.avO2 : TX.avP2, resta)); } catch (e) { /* sem celular */ }
      }
      if (n) { C.gravar(); try { C.pintarHud(); } catch (e) { /* nada */ } }
      return n;
    }
    const prazoTxt = (p) => { const r = p.prazo - (C.dd().dia | 0); return r <= 0 ? T(TX.prazo0) : r === 1 ? T(TX.prazo1) : t(TX.prazo, r); };
    const tirar = (p) => { const m = C.mt(); m.imovPend = pend().filter((x) => x !== p); };
    const linhasDin = (gasto, ganho) => (gasto ? '\n-' + t(TX.fk, mil(gasto)) : '') + (ganho ? '\n+' + t(TX.fk, mil(ganho)) : '');
    // a cena de um resultado (sem o imoveisAcao.js: o cartão de texto de antes)
    async function mostrarCena(o) { if (AC) { try { await AC.cena(o); return; } catch (e) { console.warn('[Imóveis] cena:', e); } } await C.avisoCard(o.txt, o.tit); }
    // ---- RESOLVER uma pendência (na imobiliária): o cartão com as escolhas, o minijogo e a cena. Devolve true se resolveu
    async function resolver(p) {
      const im = imDe(p), E = evDe(p); if (!im || !E) { tirar(p); C.gravar(); return false; }
      const P = precoDe(im), nome = nomeDe(im), MG = AC ? MG_EV[E.id] : null, tema = AC ? AC.temaDe(im.neg) : '';
      const ops = E.ops.map((o) => ({ t: T(o.t), sub: o.custo > 0 ? '-' + t(TX.fk, mil(r5(P * o.custo))) : undefined }));
      if (MG) ops.push({ t: T(TX.mgOp), sub: t(TX.deTempo, durTxt(MG.h)) + (MG.custo ? ' · -' + t(TX.fk, mil(r5(P * MG.custo))) : '') });
      ops.push({ t: T(TX.agoraNao) });
      const r = await C.card({ tit: T(BOM[E.id] ? TX.opor : TX.prob) + ': ' + nome, txt: textoEv(E.txt, im, E) + '\n' + prazoTxt(p), ops });
      if (r < 0 || r >= ops.length - 1) return false;                                                     // (agora não: a pendência fica)
      const d = C.dd();
      if (MG && r === E.ops.length) {                                                                     // o minijogo: paga o material, gasta o tempo e joga
        const cm = r5(P * MG.custo); if (cm && (d.fakes | 0) < cm && !d.devInfinito) { await C.avisoCard(T(TX.semGrana)); return false; }
        if (cm) d.fakes = (d.fakes | 0) - cm; tirar(p); C.gravar();
        try { if (C.passar) C.passar(MG.h); } catch (e) { /* nada */ }
        await AC.jogar({ tipo: MG.mg, tema, tit: nome, sit: E.id, dif: difDe(im), resultado: (q) => { const nv = nivelQ(q), fx = MG.fx[nv]; aplicar(im, fx, P); C.gravar(); return { ok: nv, txt: T(TX[MG_TX[MG.mg][nv]]) + linhasDin(cm, 0), din: linhasDin(cm, 0) }; } });
        try { C.pintarHud(); } catch (e) { /* nada */ }
        return true;
      }
      const o = E.ops[r]; let res = o, semDin = false, nv;
      if (o.custo > 0) { if ((d.fakes | 0) < r5(P * o.custo) && !d.devInfinito) semDin = true; else d.fakes = (d.fakes | 0) - r5(P * o.custo); }
      if (semDin) { res = { fx: { cond: -10, sat: -5, ef: [0.85, 1] }, res: TX.semDinEv }; nv = 0; }   // sem dinheiro: o problema fica sem solução
      else if (o.sorte) { const sorte = Math.random() < o.sorte[0]; res = sorte ? o.sorte[1] : o.sorte[2]; nv = sorte ? 2 : 0; }
      const fx = res.fx || o.fx; if (nv == null) nv = nivelFx(fx, o.custo);
      aplicar(im, fx, P); tirar(p); C.gravar(); try { C.pintarHud(); } catch (e) { /* nada */ }
      const gasto = (o.custo > 0 && !semDin ? r5(P * o.custo) : 0) + ((fx || {}).pagar ? r5(P * fx.pagar) : 0), ganho = ((fx || {}).ganho ? r5(P * fx.ganho) : 0) + ((fx || {}).vender ? r5(P * fx.vender) : 0);
      const cn = semDin ? ['vazio'] : (CENA_EV[E.id] || [])[r] || [nv ? 'movimento' : 'vazio'], v = cn[1];
      await mostrarCena({ tipo: cn[0], prob: v === 'agua' || v === 'luz' ? v : 'geral', luz: v === 'luz' ? 0 : 1, flash: v === 'flash', trofeu: v === 'trofeu', festa: v === 'festa', tema, ok: nv, tit: nome, txt: textoEv(res.res, im, E) + linhasDin(gasto, ganho) });
      return true;
    }
    // o menu da imobiliária: a lista do que espera o jogador (resolve uma por vez; volta para a lista enquanto houver)
    async function menuPendencias() {
      for (let volta = 0; volta < 6; volta++) {
        const L = pendentes(); if (!L.length) return;
        const r = await C.card({ tit: T(TX.resTit), ops: L.map(({ p, im, bom }) => ({ t: '! ' + nomeDe(im), sub: T(bom ? TX.opor : TX.prob) + ' · ' + prazoTxt(p), pri: !bom })).concat([{ t: T(TX.voltar) }]) });
        if (r < 0 || r >= L.length) return; await resolver(L[r].p);
      }
    }
    // ---- O PRAZO: o dia novo aplica o pior às pendências vencidas (a última escolha que não custa nada; sem ela, o problema cresce)
    function expirar(dia) {
      const m = C.mt(), P0 = pend(); if (!P0.length) return;
      for (const p of P0.slice()) {
        if (dia <= p.prazo) continue; tirar(p); const im = imDe(p), E = evDe(p); if (!im || !E) continue;
        const pas = E.ops.filter((o) => !(o.custo > 0) && !o.sorte && !(o.fx && o.fx.vender)).pop(), fx = pas ? pas.fx : { cond: -12, sat: -6, ef: [0.85, 1] };
        aplicar(im, fx, precoDe(im));
        (m.imovVenc = m.imovVenc || []).push({ nome: nomeDe(im), neg: im.neg, txt: T(TX.vencNing) + '\n' + (pas ? textoEv(pas.res, im, E) : T(TX.vencRuim)), nv: pas ? nivelFx(fx, 0) : 0, luz: E.id === 'luz' });
      }
      if (m.imovVenc && m.imovVenc.length > 3) m.imovVenc.splice(0, m.imovVenc.length - 3);
      C.gravar();
    }
    // o mapa mostra o que venceu (um por vez)
    async function mostrarVencido() {
      const m = C.mt(), v = (m.imovVenc || []).shift(); if (!v) return false; C.gravar();
      await mostrarCena({ tipo: v.nv >= 2 ? 'movimento' : 'vazio', luz: v.luz ? 0 : 1, tema: AC ? AC.temaDe(v.neg) : '', ok: Math.min(1, v.nv), tit: t(TX.vencTit, v.nome), txt: v.txt });
      return true;
    }
    // (compatibilidade: o metropole.js antigo chamava mostrarEvento no mapa; agora o imprevisto só avisa)
    async function mostrarEvento() { pend(); avisar(); return false; }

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
        + '#imP .imIt{position:relative}#imP .imEx{position:absolute;top:4px;right:6px;width:18px;height:18px;display:grid;place-items:center;font:700 13px/1 var(--font-display,monospace);font-style:normal;background:#e8572a;color:#fff;border:2px solid #14202e}#imP .imPd{border-color:#e8572a}#imP .imPd h4{color:#ff9a6a}'   // (8.0.46) o "!" da pendência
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
        // (8.0.46) o painel some enquanto um cartão, uma cena ou um minijogo está na tela, e volta redesenhado
        let ocupado = false; const oculto = async (fn) => { if (ocupado) return; ocupado = true; raiz.style.visibility = 'hidden'; try { await fn(); } catch (e) { console.warn('[Imóveis] ação:', e); } finally { ocupado = false; if (raiz.isConnected) { raiz.style.visibility = ''; desenha(); } } };
        const temaIm = (im) => (AC ? AC.temaDe(im.neg) : '');
        let desenha = function () {
          const L = daqui(); gr.textContent = t(TX.fk, mil(C.dd().fakes | 0)); ls.innerHTML = ''; dt.innerHTML = '';
          if (!L.length) { fecha(); return; }
          if (!L.some((x) => x.id === sel)) sel = L[0].id;
          for (const im of L) {
            const b = el('button', 'imIt' + (im.id === sel ? ' imSel' : '')); b.type = 'button'; b.setAttribute('aria-pressed', im.id === sel ? 'true' : 'false');
            const ult = im.hist.length ? im.hist[im.hist.length - 1] : null;
            b.append(el('b', null, nomeDe(im)), el('span', null, infoDe(im).bairro), el('em', null, ult == null ? T(TX.nenhumaSem) : t(TX.ultSem, t(TX.fk, mil(ult)))), barra(im.cond));
            if (pend().some((p) => p.im === im.id)) { const ex = el('i', 'imEx', '!'); ex.setAttribute('aria-label', T(TX.pendBox)); b.appendChild(ex); b.style.paddingRight = '30px'; }   // (8.0.46) o "!" de quem tem pendência
            b.onclick = () => { sel = im.id; msg.textContent = ''; desenha(); }; ls.appendChild(b);
          }
          const im = L.find((x) => x.id === sel), I = infoDe(im), P = precoDe(im), par = im.par ? ((C.PARES.find((p) => p[0] === im.par) || [0, ''])[1]) : '';
          // a ficha
          const f = el('div', 'imBx'); f.append(el('h4', null, nomeDe(im)));
          const ln = (a, b2) => { const l = el('div', 'imLn'); l.append(el('span', null, a), el('b', null, b2)); return l; };
          f.append(ln(I.rua, I.bairro), ln(t(TX.area, I.area), t(TX.mov, I.mov)), el('div', null, par ? t(TX.gerente, par) : T(TX.gerVoce)));
          dt.appendChild(f);
          // (8.0.46) o que espera o jogador neste ponto (o problema ou a oportunidade, o prazo e o botão de resolver)
          for (const { p, E, bom } of pendentes().filter((x) => x.im === im)) {
            const pb = el('div', 'imBx imPd'); pb.append(el('h4', null, '! ' + T(TX.pendBox) + ' · ' + T(bom ? TX.opor : TX.prob)), el('span', null, textoEv(E.txt, im, E)), el('span', 'imDica', prazoTxt(p)));
            pb.appendChild(bt(T(TX.btRes), () => oculto(() => resolver(p)), 'imOn')); dt.appendChild(pb);
          }
          const e = el('div', 'imBx'); e.append(ln(T(TX.cond), im.cond + '%'), barra(im.cond), ln(T(TX.sat), im.sat + '%'), barra(im.sat, im.sat >= 65 ? '#5ab0e8' : null), ln(T(TX.estim), t(TX.porSem, mil(renda(im)))));
          if (im.hist.length) { e.append(el('span', 'imDica imSemanas', T(TX.semanas))); const hs = el('div', 'imHs'), mx = Math.max(1, ...im.hist); for (const v of im.hist) { const i = el('i'); i.style.height = Math.max(4, v / mx * 100) + '%'; hs.appendChild(i); } e.appendChild(hs); }
          dt.appendChild(e);
          // as ações
          const a = el('div', 'imBx'); a.append(el('h4', null, T(TX.acoes))); const ac = el('div', 'imAcs');
          const cM = r5(P * 0.04), cR = r5(P * 0.15 * (im.ref + 1)), cK = r5(P * 0.05), mk = im.efs.find((x) => x.mkt);
          // (8.0.46) manutenção: a equipe (cena do conserto) ou ir lá e fazer (o minijogo do conserto: mais barato, gasta 1h30 do dia)
          const cMv = r5(P * 0.012), nome = nomeDe(im);
          const bM = bt(im.cond >= 95 ? T(TX.manutOk2) : T(TX.manut), () => oculto(async () => {
            const ops = [{ t: T(TX.manEq), sub: '-' + t(TX.fk, mil(cM)), pri: true }]; if (AC) ops.push({ t: T(TX.manVc), sub: t(TX.deTempo, durTxt(1.5)) + ' · -' + t(TX.fk, mil(cMv)) }); ops.push({ t: T(TX.nao) });
            const r = await C.card({ tit: T(TX.manut) + ': ' + nome, ops }); if (r < 0 || r >= ops.length - 1) return;
            if (r === 0) { if (!pagarOu(cM)) return; const bom = Math.random() < 0.9; im.cond = clamp(im.cond + (bom ? 35 : 20), 0, 100); C.gravar(); await mostrarCena({ tipo: 'conserto', prob: 'geral', tema: temaIm(im), ok: bom ? 2 : 1, tit: nome, txt: T(bom ? TX.manutOk : TX.manMeio) + linhasDin(cM, 0) }); return; }
            if (!pagarOu(cMv)) return; try { if (C.passar) C.passar(1.5); } catch (e) { /* nada */ }
            await AC.jogar({ tipo: 'conserto', tema: temaIm(im), tit: nome, sit: 'manut', dif: difDe(im), resultado: (q) => { const nv = nivelQ(q); im.cond = clamp(im.cond + [8, 22, 35][nv], 0, 100); C.gravar(); return { ok: nv, txt: T(TX[MG_TX.conserto[nv]]) + linhasDin(cMv, 0) }; } });
          }), null, im.cond >= 95 ? null : t(TX.fk, mil(cM))); bM.disabled = im.cond >= 95; ac.appendChild(bM);
          const bR = bt(im.ref >= 3 ? T(TX.refMax) : t(TX.reforma, im.ref + 1), () => oculto(async () => { if (!pagarOu(cR)) return; im.ref++; im.gasto += cR; im.cond = 100; C.gravar(); await mostrarCena({ tipo: 'obra', tema: temaIm(im), ok: 2, tit: nome, txt: T(TX.refOk) + linhasDin(cR, 0) }); }), null, im.ref >= 3 ? null : t(TX.fk, mil(cR))); bR.disabled = im.ref >= 3; ac.appendChild(bR);
          // (8.0.46) propaganda: a agência (a cena; às vezes não pega tanto) ou panfletar na rua (o minijogo, quase de graça, gasta 1h30)
          const cKv = r5(P * 0.008);
          const bK = bt(mk ? t(TX.mktAtivo, mk.sem) : T(TX.mkt), () => oculto(async () => {
            const ops = [{ t: T(TX.mkAg), sub: '-' + t(TX.fk, mil(cK)), pri: true }]; if (AC) ops.push({ t: T(TX.mkVc), sub: t(TX.deTempo, durTxt(1.5)) + ' · -' + t(TX.fk, mil(cKv)) }); ops.push({ t: T(TX.nao) });
            const r = await C.card({ tit: T(TX.mkt) + ': ' + nome, ops }); if (r < 0 || r >= ops.length - 1) return;
            if (r === 0) { if (!pagarOu(cK)) return; const bom = Math.random() < 0.75; im.efs.push({ v: bom ? 1.3 : 1.12, sem: 3, mkt: 1 }); im.sat = clamp(im.sat + (bom ? 5 : 2), 0, 100); C.gravar(); await mostrarCena({ tipo: 'propaganda', tema: temaIm(im), ok: bom ? 2 : 1, tit: nome, txt: T(bom ? TX.mktOk : TX.mkRuim) + linhasDin(cK, 0) }); return; }
            if (!pagarOu(cKv)) return; try { if (C.passar) C.passar(1.5); } catch (e) { /* nada */ }
            await AC.jogar({ tipo: 'panfleto', tema: temaIm(im), tit: nome, sit: 'propag', dif: difDe(im), resultado: (q) => { const nv = nivelQ(q); im.efs.push({ v: Math.round((1.05 + q * 0.25) * 100) / 100, sem: 3, mkt: 1 }); im.sat = clamp(im.sat + Math.round(q * 5), 0, 100); C.gravar(); return { ok: nv, txt: T(TX[MG_TX.panfleto[nv]]) + linhasDin(cKv, 0) }; } });
          }), null, mk ? null : t(TX.fk, mil(cK))); bK.disabled = !!mk; ac.appendChild(bK);
          // (8.0.46) o treinamento da equipe (uma vez por semana): o minijogo do balcão; quanto melhor, mais a satisfação sobe
          if (AC) { const cT = r5(P * 0.03), feito = im.trein && (C.dd().dia | 0) - im.trein < 7;
            const bT = bt(feito ? T(TX.treinFeito) : T(TX.trein), () => oculto(async () => { if (!pagarOu(cT)) return; im.trein = C.dd().dia | 0; C.gravar(); try { if (C.passar) C.passar(1); } catch (e) { /* nada */ }
              await AC.jogar({ tipo: 'aperto', tema: temaIm(im), tit: nome, titMg: TX.treinTit, sit: 'trein', dif: Math.max(0, difDe(im) - 0.15), resultado: (q) => { const nv = nivelQ(q); im.sat = clamp(im.sat + Math.round(3 + 9 * q), 0, 100); if (q > 0.3) im.efs.push({ v: Math.round((1 + q * 0.15) * 100) / 100, sem: 2 }); C.gravar(); return { ok: nv, txt: T(TX[MG_TX.aperto[nv]]) + linhasDin(cT, 0), din: linhasDin(cT, 0) }; } }); }), null, feito ? null : t(TX.fk, mil(cT)));
            bT.disabled = !!feito; bT.title = T(TX.dicaTrein); ac.appendChild(bT); }
          const vV = r5(P * 0.85 + im.gasto * 0.5);
          const bV = bt(im.par ? t(TX.naoVende, par) : T(TX.vender), async () => {
            raiz.style.visibility = 'hidden'; const r = await C.card({ tit: t(TX.vQ, nomeDe(im), mil(vV)), ops: [{ t: T(TX.sim), pri: true }, { t: T(TX.nao) }] }); raiz.style.visibility = '';
            if (r !== 0) return; const d = C.dd(); d.fakes = (d.fakes | 0) + vV; const m = C.mt(); m.imoveis = m.imoveis.filter((x) => x !== im); try { api.somDinheiro(); } catch (e) { /* nada */ } C.gravar(); desenha();
          }, null, im.par ? null : '+' + t(TX.fk, mil(vV))); bV.disabled = !!im.par; ac.appendChild(bV);
          a.appendChild(ac); dt.appendChild(a);
          // equipe e preços
          const g = el('div', 'imBx'); g.append(el('h4', null, T(TX.equipe)));
          const s1 = el('div', 'imSeg'); [TX.eq0, TX.eq1, TX.eq2].forEach((k, i) => s1.appendChild(bt(T(k), () => {
            if (i === im.eq) return; if (i < im.eq) { im.sat = clamp(im.sat - 5, 0, 100); im.eq = i; C.gravar(); desenha(); return; }
            oculto(async () => { im.eq = i; const bom = Math.random() < 0.75; im.sat = clamp(im.sat + (bom ? 5 : -4), 0, 100); C.gravar(); await mostrarCena({ tipo: 'contrata', tema: temaIm(im), ok: bom ? 2 : 0, tit: nomeDe(im), txt: T(bom ? TX.ctOk : TX.ctRuim) }); });   // (8.0.46) contratar: a cena da gente nova chegando
          }, im.eq === i ? 'imOn' : null)));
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

    return { semana, textoRel, sortearEvento, mostrarEvento, pendentes, avisar, resolver, menuPendencias, mostrarVencido, nPend: () => pendentes().length, painel, oferecerPresente, presentePossivel, contaInvest, renda, norm, daqui, INFO, INFO_P, PRECO_P, _EV: EV, _tx: TX };
  }

  window.FutebolJS.registrarFase({ id: 'imoveisMetro', nome: 'Os imóveis de renda da cidade grande', nucleoMinimo: '8.0.11', iniciar: async () => {}, criar, _tx: TX });
})();
