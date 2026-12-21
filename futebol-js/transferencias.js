/* =====================================================================
   FUTEBOL JS · transferencias.js · (8.0.54, pedido do Herick) O MERCADO DA JANELA E A REPERCUSSÃO DA TRANSFERÊNCIA
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'transferencias' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     Quem usa é o serieb.js (mensagemMercado), uma vez por janela (meio e fim da temporada), depois que a janela do jogador fica
     decidida. A conta de quem sai e de quem chega (e se o próprio jogador sai) é do serieb.js (mercadoDaJanela, decidirSaidaJogador);
     aqui ficam só as TELAS:
       · telaMercado(o): "o time decide e ele avisa, comunica quem veio ou saiu". O painel do clube com as duas colunas (Saíram e
         Chegaram), venda ou empréstimo e de/para qual clube, quem volta de empréstimo e, em DESTAQUE (faixa dourada no topo e a borda
         da linha): o craque que foi embora ("Perdemos um craque"), o reforço de peso que chegou e o próprio jogador, quando é ele.
       · repercussao(ctx): "uma cutscene de manchetes em jornais e postagens em redes sociais que variam no título, do time que saiu
         para o que foi. Se saiu por bem, por mal. Se foi uma temporada ruim, média, boa, incrível. Se saiu para um time melhor ou pior.
         Então são composições de 5 cenas diferentes mostrando meios de informações diferentes". As 5 cenas: 1) o jornal impresso
         (manchete e linha fina pela temporada), 2) o portal de esportes (urgente), 3) a postagem do clube que ele deixou (carinho ou
         nota seca), 4) a postagem do clube novo (o "É oficial" só para quem chega em alta num clube maior), 5) a torcida dos dois lados
         comentando e, embaixo, o que mudou: a popularidade no clube novo e a confiança do técnico de lá. Cada cena tem 2 ou mais
         títulos possíveis para a mesma situação (sorteio), e o tom (bem/mal), a temporada, o tamanho do clube novo, venda ou
         empréstimo e o gênero mudam o texto.
   - ctx (serieb.js: transferirJogador): { nome, fem, num, pos, emp, tom: 'bem'|'mal', temporada: 'ruim'|'media'|'boa'|'incrivel',
     melhor, estrela, de: { nome, sigla, cor:[c0,c1], escudo }, para: {...}, est: { j, g, a, nota }, pop: { dPop, valor }, conf: { c0, c1, d },
     tecnico }.
   - TELA: tudo dentro do #raizJogo, no tamanho do contêiner (flex e min-height: 0, nada de vh), botões de 44 px numa faixa fixa;
     a lista do mercado rola por dentro. Pular encerra a cutscene a qualquer momento (os pontos já foram contados antes); um toque na
     cena passa para a próxima; sem toque, cada cena fica 5 s.
   DESEMPENHO: só HTML e CSS (nada de 3D); o render do jogo fica parado embaixo da tela opaca.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const tr = (k) => (typeof T === 'function' ? T(k) : k);
  const trf = (k, ...a) => tr(k).replace(/\{(\d+)\}/g, (m, n) => (a[n] != null ? a[n] : m));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pega = (l) => l[Math.floor(Math.random() * l.length)];
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---- os textos do painel do mercado
  const TXM = {
    tit: X('Mercado da bola', 'Transfer market', 'Mercado de pases', 'Calciomercato', 'Mercato'),
    meio: X('Janela do meio da temporada', 'Mid-season window', 'Ventana de mitad de temporada', 'Finestra di metà stagione', 'Mercato de mi-saison'),
    fim: X('Janela do fim da temporada', 'End-of-season window', 'Ventana de fin de temporada', 'Finestra di fine stagione', 'Mercato de fin de saison'),
    saiu: X('Saíram', 'Out', 'Salieron', 'In uscita', 'Départs'),
    veio: X('Chegaram', 'In', 'Llegaron', 'In entrata', 'Arrivées'),
    nada: X('Ninguém', 'Nobody', 'Nadie', 'Nessuno', 'Personne'),
    vendido: X('Vendido ao {0}', 'Sold to {0}', 'Vendido a {0}', 'Ceduto al {0}', 'Vendu à {0}'),
    emprestado: X('Emprestado ao {0}', 'Loaned to {0}', 'Cedido a préstamo a {0}', 'In prestito al {0}', 'Prêté à {0}'),
    contratado: X('Contratado do {0}', 'Signed from {0}', 'Fichado de {0}', 'Acquistato dal {0}', 'Recruté de {0}'),
    empVem: X('Por empréstimo do {0}', 'On loan from {0}', 'A préstamo de {0}', 'In prestito dal {0}', 'Prêté par {0}'),
    volta: X('Volta de empréstimo ({0})', 'Back from loan ({0})', 'Vuelve de préstamo ({0})', 'Rientra dal prestito ({0})', 'Retour de prêt ({0})'),
    devolve: X('Fim do empréstimo: volta ao {0}', 'Loan over: back to {0}', 'Fin del préstamo: vuelve a {0}', 'Fine del prestito: torna al {0}', 'Fin du prêt : retour à {0}'),
    craqueSai: X('Perda importante', 'Big loss', 'Baja importante', 'Perdita pesante', 'Grosse perte'),
    craqueVem: X('Reforço de peso', 'Big signing', 'Fichaje de peso', 'Colpo di mercato', 'Grosse recrue'),
    voce: X('Você', 'You', 'Tú', 'Tu', 'Toi'),
    bPerdeu: X('Perdemos um craque: {0} sai para o {1}', 'We lost a star: {0} leaves for {1}', 'Perdimos a un crack: {0} se va a {1}', 'Perdiamo un campione: {0} va al {1}', 'On perd une star : {0} part à {1}'),
    bGanhou: X('Reforço de peso: {0} chega do {1}', 'Big signing: {0} arrives from {1}', 'Fichaje de peso: {0} llega de {1}', 'Colpo di mercato: {0} arriva dal {1}', 'Grosse recrue : {0} arrive de {1}'),
    continuar: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
    GK: X('GOL', 'GK', 'POR', 'POR', 'GB'), DEF: X('ZAG', 'DF', 'DEF', 'DIF', 'DEF'), MID: X('MEI', 'MF', 'MED', 'CEN', 'MIL'), FWD: X('ATA', 'FW', 'DEL', 'ATT', 'ATT'),
  };
  // o jogador saindo (o gênero muda o português: duas chaves)
  const TXEU = {
    vendM: X('Você foi vendido ao {0}', 'You were sold to {0}', 'Fuiste vendido a {0}', 'Sei stato ceduto al {0}', 'Tu as été vendu à {0}'),
    vendF: X('Você foi vendida ao {0}', 'You were sold to {0}', 'Fuiste vendida a {0}', 'Sei stata ceduta al {0}', 'Tu as été vendue à {0}'),
    empM: X('Você foi emprestado ao {0}', 'You were loaned to {0}', 'Fuiste cedido a préstamo a {0}', 'Sei stato mandato in prestito al {0}', 'Tu as été prêté à {0}'),
    empF: X('Você foi emprestada ao {0}', 'You were loaned to {0}', 'Fuiste cedida a préstamo a {0}', 'Sei stata mandata in prestito al {0}', 'Tu as été prêtée à {0}'),
  };

  // ---- os textos da repercussão. {0} o jogador, {1} o clube que ele deixou, {2} o clube novo, {3} jogos, {4} gols, {5} nota, {6} assistências
  const H1 = {   // 1) a manchete do jornal impresso
    vendaBemMelhor: [X('{0} dá o salto: troca o {1} pelo {2}', '{0} takes the leap: swaps {1} for {2}', '{0} da el salto: cambia {1} por {2}', '{0} fa il salto: lascia il {1} per il {2}', '{0} passe un cap : quitte {1} pour {2}'),
      X('{2} tira {0} do {1} e ganha um reforço de peso', '{2} lure {0} away from {1} in a major signing', '{2} se lleva a {0} de {1} en un gran fichaje', 'Il {2} strappa {0} al {1}: colpo di mercato', '{2} arrache {0} à {1} : grosse recrue')],
    vendaBemPior: [X('{0} deixa o {1} de portas abertas e aceita o desafio no {2}', '{0} leaves {1} on good terms to take on the {2} challenge', '{0} deja {1} en buenos términos y acepta el reto en {2}', '{0} lascia il {1} in buoni rapporti e accetta la sfida del {2}', '{0} quitte {1} en bons termes pour relever le défi à {2}'),
      X('Com festa e gratidão, {0} se despede do {1} rumo ao {2}', 'With thanks all round, {0} says goodbye to {1} and heads to {2}', 'Entre aplausos, {0} se despide de {1} rumbo a {2}', 'Tra gli applausi, {0} saluta il {1} e va al {2}', 'Sous les applaudissements, {0} dit au revoir à {1} et file à {2}')],
    vendaMalMelhor: [X('Sem espaço no {1}, {0} encontra uma chance no {2}', 'With no room at {1}, {0} finds a chance at {2}', 'Sin espacio en {1}, {0} encuentra su oportunidad en {2}', 'Senza spazio al {1}, {0} trova una chance al {2}', 'Sans place à {1}, {0} trouve sa chance à {2}'),
      X('Reviravolta: {0} sai do {1} pela porta dos fundos e acerta com o {2}', 'Twist: {0} slips out of {1} and joins {2}', 'Giro inesperado: {0} sale de {1} por la puerta de atrás y firma con {2}', 'Colpo di scena: {0} esce dal {1} dalla porta di servizio e firma col {2}', 'Rebondissement : {0} quitte {1} par la petite porte et signe à {2}')],
    vendaMalPior: [X('{1} se desfaz de {0}, que vai para o {2}', '{1} offload {0}, who heads to {2}', '{1} se deshace de {0}, que se va a {2}', 'Il {1} si libera di {0}, che va al {2}', '{1} se sépare de {0}, qui part à {2}'),
      X('Fora dos planos, {0} é negociado com o {2}', 'Out of the plans, {0} is sold to {2}', 'Fuera de los planes, {0} es traspasado a {2}', 'Fuori dai piani, {0} viene ceduto al {2}', 'Hors des plans, {0} est cédé à {2}')],
    empBem: [X('{0} vai ao {2} por empréstimo para ganhar ritmo', '{0} joins {2} on loan to get minutes', '{0} va a {2} a préstamo para sumar minutos', '{0} va in prestito al {2} per trovare minuti', '{0} est prêté à {2} pour trouver du temps de jeu'),
      X('O {1} empresta {0} ao {2}: a ideia é voltar mais forte', '{1} loan {0} to {2}: the plan is to come back stronger', '{1} cede a {0} a {2}: la idea es volver más fuerte', 'Il {1} presta {0} al {2}: l\'idea è tornare più forti', '{1} prête {0} à {2} : l\'idée est de revenir plus fort')],
    empMalM: [X('Encostado no {1}, {0} é emprestado ao {2}', 'Sidelined at {1}, {0} is loaned to {2}', 'Relegado en {1}, {0} es cedido a {2}', 'Messo da parte al {1}, {0} va in prestito al {2}', 'Mis de côté à {1}, {0} est prêté à {2}')],
    empMalF: [X('Encostada no {1}, {0} é emprestada ao {2}', 'Sidelined at {1}, {0} is loaned to {2}', 'Relegada en {1}, {0} es cedida a {2}', 'Messa da parte al {1}, {0} va in prestito al {2}', 'Mise de côté à {1}, {0} est prêtée à {2}')],
  };
  const SUB = {   // a linha fina do jornal, pela temporada
    ruim: X('Temporada para esquecer: {3} jogos, {4} gol(s) e nota média {5}.', 'A season to forget: {3} games, {4} goal(s), average rating {5}.', 'Temporada para olvidar: {3} partidos, {4} gol(es) y nota media {5}.', 'Stagione da dimenticare: {3} partite, {4} gol e voto medio {5}.', 'Saison à oublier : {3} matchs, {4} but(s) et note moyenne {5}.'),
    media: X('Temporada regular: {3} jogos, {4} gol(s) e nota média {5}.', 'An average season: {3} games, {4} goal(s), average rating {5}.', 'Temporada regular: {3} partidos, {4} gol(es) y nota media {5}.', 'Stagione nella media: {3} partite, {4} gol e voto medio {5}.', 'Saison moyenne : {3} matchs, {4} but(s) et note moyenne {5}.'),
    boa: X('Sai depois de uma boa temporada: {4} gol(s) e {6} assistência(s) em {3} jogos.', 'Leaves after a good season: {4} goal(s) and {6} assist(s) in {3} games.', 'Se va tras una buena temporada: {4} gol(es) y {6} asistencia(s) en {3} partidos.', 'Va via dopo una buona stagione: {4} gol e {6} assist in {3} partite.', 'Part après une bonne saison : {4} but(s) et {6} passe(s) décisive(s) en {3} matchs.'),
    incrivel: X('Sai em alta: temporada incrível, com {4} gol(s) e {6} assistência(s) em {3} jogos.', 'Leaves on a high: an incredible season with {4} goal(s) and {6} assist(s) in {3} games.', 'Se va en lo más alto: temporada increíble, con {4} gol(es) y {6} asistencia(s) en {3} partidos.', 'Va via al top: stagione incredibile, con {4} gol e {6} assist in {3} partite.', 'Part au sommet : saison incroyable, avec {4} but(s) et {6} passe(s) décisive(s) en {3} matchs.'),
  };
  const H2 = {   // 2) o portal de esportes
    bemMelhor: [X('{2} acerta a contratação de {0}', '{2} agree a deal for {0}', '{2} cierra el fichaje de {0}', 'Il {2} chiude per {0}', '{2} boucle l\'arrivée de {0}'), X('{0} é do {2}: negócio fechado com o {1}', '{0} joins {2}: deal done with {1}', '{0} es de {2}: acuerdo cerrado con {1}', '{0} è del {2}: affare fatto col {1}', '{0} file à {2} : accord trouvé avec {1}')],
    bemPior: [X('{0} é o novo reforço do {2}', '{0} is {2}\'s new signing', '{0} es el nuevo refuerzo de {2}', '{0} è il nuovo rinforzo del {2}', '{0} est la nouvelle recrue de {2}'), X('{2} anuncia {0}, que chega do {1}', '{2} announce {0}, arriving from {1}', '{2} anuncia a {0}, que llega de {1}', 'Il {2} annuncia {0}, in arrivo dal {1}', '{2} annonce {0}, qui arrive de {1}')],
    malMelhor: [X('{1} libera {0}, e o {2} aproveita', '{1} let {0} go, and {2} pounce', '{1} libera a {0} y {2} aprovecha', 'Il {1} libera {0} e il {2} ne approfitta', '{1} laisse partir {0}, {2} en profite')],
    malPior: [X('{1} confirma a saída de {0} para o {2}', '{1} confirm {0}\'s move to {2}', '{1} confirma la salida de {0} a {2}', 'Il {1} conferma la cessione di {0} al {2}', '{1} confirme le départ de {0} vers {2}'), X('Acabou: {0} não joga mais no {1}', 'It\'s over: {0} no longer plays for {1}', 'Se acabó: {0} ya no juega en {1}', 'È finita: {0} non gioca più nel {1}', 'C\'est fini : {0} ne joue plus à {1}')],
  };
  const H2E = [X('{2} acerta o empréstimo de {0}', '{2} agree a loan deal for {0}', '{2} cierra la cesión de {0}', 'Il {2} chiude il prestito di {0}', '{2} obtient le prêt de {0}'),
    X('{1} cede {0} ao {2} até a próxima janela', '{1} send {0} to {2} until the next window', '{1} cede a {0} a {2} hasta la próxima ventana', 'Il {1} cede {0} al {2} fino alla prossima finestra', '{1} cède {0} à {2} jusqu\'au prochain mercato')];   // (o portal no empréstimo: nada de "não joga mais")
  const LEAD = {
    melhor: X('Para o {2}, é peça para brigar lá em cima. O {1} não divulgou os valores.', 'For {2}, it\'s a piece to fight at the top. {1} did not disclose the fee.', 'Para {2}, es una pieza para pelear arriba. {1} no reveló las cifras.', 'Per il {2} è un tassello per lottare in alto. Il {1} non ha reso note le cifre.', 'Pour {2}, c\'est une pièce pour jouer le haut du tableau. {1} n\'a pas communiqué le montant.'),
    pior: X('No {2}, chega com status de titular. O {1} não divulgou os valores.', 'At {2}, arrives as a starter. {1} did not disclose the fee.', 'En {2} llega como titular. {1} no reveló las cifras.', 'Al {2} arriva da titolare. Il {1} non ha reso note le cifre.', 'À {2}, il arrive comme titulaire. {1} n\'a pas communiqué le montant.'),
    emp: X('O empréstimo vai até a próxima janela de transferências.', 'The loan runs until the next transfer window.', 'El préstamo dura hasta la próxima ventana de pases.', 'Il prestito dura fino alla prossima finestra di mercato.', 'Le prêt court jusqu\'au prochain mercato.'),
  };
  const P3 = {   // 3) a postagem do clube que ele deixou
    honra: [X('Foi uma honra, {0}. Obrigado por cada gol com essa camisa. Esta casa é sua.', 'It was an honour, {0}. Thank you for every goal in this shirt. This is always your home.', 'Fue un honor, {0}. Gracias por cada gol con esta camiseta. Esta es tu casa.', 'È stato un onore, {0}. Grazie per ogni gol con questa maglia. Questa è casa tua.', 'Ce fut un honneur, {0}. Merci pour chaque but avec ce maillot. Ici, c\'est chez toi.')],
    bem: [X('Obrigado por tudo, {0}! Sucesso no {2}.', 'Thank you for everything, {0}! Good luck at {2}.', '¡Gracias por todo, {0}! Éxitos en {2}.', 'Grazie di tutto, {0}! In bocca al lupo al {2}.', 'Merci pour tout, {0} ! Bonne chance à {2}.'), X('Valeu, {0}! A torcida não esquece. Boa sorte no {2}.', 'Cheers, {0}! The fans won\'t forget. Good luck at {2}.', '¡Gracias, {0}! La hinchada no olvida. Suerte en {2}.', 'Grazie, {0}! I tifosi non dimenticano. Buona fortuna al {2}.', 'Merci, {0} ! Les supporters n\'oublient pas. Bonne chance à {2}.')],
    mal: [X('O {1} informa que {0} não faz mais parte do elenco.', '{1} announce that {0} is no longer part of the squad.', '{1} informa que {0} ya no forma parte del plantel.', 'Il {1} comunica che {0} non fa più parte della rosa.', '{1} informe que {0} ne fait plus partie de l\'effectif.')],
    empBem: [X('{0} vai rodar no {2} e volta mais forte. Até breve!', '{0} heads to {2} for minutes and will be back stronger. See you soon!', '{0} va a sumar minutos en {2} y vuelve más fuerte. ¡Hasta pronto!', '{0} va a giocare al {2} e tornerà più forte. A presto!', '{0} part jouer à {2} et reviendra plus fort. À bientôt !')],
    empMalM: [X('{0} foi emprestado ao {2} até a próxima janela.', '{0} has been loaned to {2} until the next window.', '{0} fue cedido a {2} hasta la próxima ventana.', '{0} è stato prestato al {2} fino alla prossima finestra.', '{0} a été prêté à {2} jusqu\'au prochain mercato.')],
    empMalF: [X('{0} foi emprestada ao {2} até a próxima janela.', '{0} has been loaned to {2} until the next window.', '{0} fue cedida a {2} hasta la próxima ventana.', '{0} è stata prestata al {2} fino alla prossima finestra.', '{0} a été prêtée à {2} jusqu\'au prochain mercato.')],
  };
  const CAMISA = X('Camisa nova, {0}! O {2} te espera.', 'New shirt, {0}! {2} are waiting for you.', '¡Camiseta nueva, {0}! {2} te espera.', 'Maglia nuova, {0}! Il {2} ti aspetta.', 'Nouveau maillot, {0} ! {2} t\'attend.');   // (igual nos dois gêneros)
  const P4 = {   // 4) a postagem do clube novo
    oficialM: [X('É OFICIAL! {0} é do {2}! Seja muito bem-vindo.', 'IT\'S OFFICIAL! {0} joins {2}! A warm welcome.', '¡ES OFICIAL! ¡{0} es de {2}! Bienvenido.', 'È UFFICIALE! {0} è del {2}! Benvenuto.', 'C\'EST OFFICIEL ! {0} rejoint {2} ! Bienvenue.')],
    oficialF: [X('É OFICIAL! {0} é do {2}! Seja muito bem-vinda.', 'IT\'S OFFICIAL! {0} joins {2}! A warm welcome.', '¡ES OFICIAL! ¡{0} es de {2}! Bienvenida.', 'È UFFICIALE! {0} è del {2}! Benvenuta.', 'C\'EST OFFICIEL ! {0} rejoint {2} ! Bienvenue.')],
    vendaM: [X('Bem-vindo ao {2}, {0}! Chega para somar.', 'Welcome to {2}, {0}! Here to make a difference.', '¡Bienvenido a {2}, {0}! Llega para sumar.', 'Benvenuto al {2}, {0}! Arriva per dare una mano.', 'Bienvenue à {2}, {0} ! Il arrive pour apporter sa pierre.'), CAMISA],
    vendaF: [X('Bem-vinda ao {2}, {0}! Chega para somar.', 'Welcome to {2}, {0}! Here to make a difference.', '¡Bienvenida a {2}, {0}! Llega para sumar.', 'Benvenuta al {2}, {0}! Arriva per dare una mano.', 'Bienvenue à {2}, {0} ! Elle arrive pour apporter sa pierre.'), CAMISA],
    empM: [X('{0} chega por empréstimo do {1}. Bem-vindo!', '{0} joins on loan from {1}. Welcome!', '{0} llega a préstamo desde {1}. ¡Bienvenido!', '{0} arriva in prestito dal {1}. Benvenuto!', '{0} arrive en prêt de {1}. Bienvenue !')],
    empF: [X('{0} chega por empréstimo do {1}. Bem-vinda!', '{0} joins on loan from {1}. Welcome!', '{0} llega a préstamo desde {1}. ¡Bienvenida!', '{0} arriva in prestito dal {1}. Benvenuta!', '{0} arrive en prêt de {1}. Bienvenue !')],
  };
  const FA = {   // 5) a torcida do clube que ele deixou
    bemAlta: [X('Vai fazer muita falta. Obrigado, {0}!', 'We\'ll miss you so much. Thank you, {0}!', 'Te vamos a extrañar mucho. ¡Gracias, {0}!', 'Ci mancherai tanto. Grazie, {0}!', 'Tu vas nous manquer. Merci, {0} !'), X('Era o melhor do time. Que tristeza.', 'Best player we had. So sad.', 'Era el mejor del equipo. Qué tristeza.', 'Era il migliore della squadra. Che tristezza.', 'C\'était le meilleur de l\'équipe. Quelle tristesse.')],
    bemBaixa: [X('Ficam as lembranças. Valeu!', 'Good memories. Cheers!', 'Quedan los recuerdos. ¡Gracias!', 'Restano i ricordi. Grazie!', 'Il reste les souvenirs. Merci !'), X('Boa sorte lá. Sempre respeitou a camisa.', 'Good luck there. Always respected the shirt.', 'Suerte allá. Siempre respetó la camiseta.', 'Buona fortuna. Ha sempre rispettato la maglia.', 'Bonne chance là-bas. Toujours respecté le maillot.')],
    malRuim: [X('Já ia tarde.', 'About time.', 'Ya era hora.', 'Era ora.', 'Il était temps.'), X('Não deu certo aqui. Que tenha sorte lá.', 'Didn\'t work out here. Hope it does there.', 'No funcionó aquí. Que le vaya bien allá.', 'Qui non ha funzionato. Speriamo vada meglio là.', 'Ça n\'a pas marché ici. Bonne chance là-bas.')],
    malMedia: [X('Nem fede nem cheira.', 'Neither here nor there.', 'Ni fu ni fa.', 'Né carne né pesce.', 'Ni chaud ni froid.'), X('Mais um que passa.', 'Another one passing through.', 'Uno más que pasa.', 'Un altro di passaggio.', 'Encore un qui passe.')],
    malAlta: [X('A diretoria deixou sair?! Vergonha.', 'The board let that one go?! Shameful.', '¿La directiva lo dejó ir?! Vergüenza.', 'La società l\'ha fatto partire?! Vergogna.', 'La direction a laissé partir ça ?! Honteux.'), X('Vendeu o melhor do elenco. Não dá para entender.', 'Sold our best player. Makes no sense.', 'Vendieron al mejor del plantel. No se entiende.', 'Hanno venduto il migliore della rosa. Incomprensibile.', 'Vendre le meilleur de l\'effectif. Incompréhensible.')],
  };
  const FN = {   // 5) a torcida do clube novo
    melhorAlta: [X('Que contratação! Agora vai!', 'What a signing! Here we go!', '¡Qué fichaje! ¡Ahora sí!', 'Che acquisto! Ora si vola!', 'Quelle recrue ! C\'est parti !'), X('Chegou o reforço que faltava.', 'The missing piece is here.', 'Llegó el refuerzo que faltaba.', 'È arrivato il rinforzo che mancava.', 'La pièce manquante est arrivée.')],
    melhorBaixa: [X('Quem? Espero que surpreenda.', 'Who? Hope they surprise us.', '¿Quién? Ojalá sorprenda.', 'Chi? Speriamo che sorprenda.', 'Qui ? J\'espère une bonne surprise.'), X('Aposta arriscada...', 'Risky bet...', 'Apuesta arriesgada...', 'Scommessa rischiosa...', 'Pari risqué...')],
    piorAlta: [X('Craque desses aqui? Sonho!', 'A star like that here? Dream come true!', '¿Un crack así acá? ¡Un sueño!', 'Un campione così qui? Un sogno!', 'Une star pareille ici ? Un rêve !'), X('Esse vai ser titular fácil.', 'Straight into the starting eleven.', 'Titular seguro.', 'Titolare sicuro.', 'Titulaire assuré.')],
    piorBaixa: [X('Mais um para completar o elenco.', 'One more to fill the squad.', 'Uno más para completar el plantel.', 'Uno in più per la rosa.', 'Un de plus pour compléter l\'effectif.'), X('Vamos dar uma chance.', 'Let\'s give it a shot.', 'Démosle una oportunidad.', 'Diamogli una possibilità.', 'Laissons-lui sa chance.')],
  };
  const TXR = {
    rep: X('Repercussão', 'Reactions', 'Repercusión', 'Reazioni', 'Réactions'),
    pular: X('Pular cena', 'Skip scene', 'Saltar escena', 'Salta scena', 'Passer la scène'),
    toque: X('Toque para continuar', 'Tap to continue', 'Toca para continuar', 'Tocca per continuare', 'Touchez pour continuer'),
    jornal: X('Gazeta da Bola', 'The Ball Gazette', 'La Gaceta del Balón', 'La Gazzetta del Pallone', 'La Gazette du Ballon'),
    edicao: X('Edição de esportes', 'Sports edition', 'Edición de deportes', 'Edizione sportiva', 'Édition sports'),
    portal: X('GolNet', 'GoalNet', 'GolNet', 'GolNet', 'ButNet'),
    urgente: X('Urgente', 'Breaking', 'Urgente', 'Ultim\'ora', 'Urgent'),
    agora: X('há 2 minutos', '2 minutes ago', 'hace 2 minutos', '2 minuti fa', 'il y a 2 minutes'),
    curtidas: X('{0} curtidas', '{0} likes', '{0} me gusta', '{0} mi piace', '{0} j\'aime'),
    coments: X('{0} comentários', '{0} comments', '{0} comentarios', '{0} commenti', '{0} commentaires'),
    torcida: X('A torcida comenta', 'The fans react', 'La hinchada comenta', 'I tifosi commentano', 'Les supporters réagissent'),
    torcidaDe: X('Torcida do {0}', '{0} fans', 'Hinchas de {0}', 'Tifosi del {0}', 'Supporters de {0}'),
    pop: X('Popularidade no {0}: {1}', 'Popularity at {0}: {1}', 'Popularidad en {0}: {1}', 'Popolarità al {0}: {1}', 'Popularité à {0} : {1}'),
    conf: X('Confiança do técnico do {0}: {1}', '{0} coach\'s trust: {1}', 'Confianza del técnico de {0}: {1}', 'Fiducia dell\'allenatore del {0}: {1}', 'Confiance de l\'entraîneur de {0} : {1}'),
    legenda: X('{0} com a camisa {1}', '{0} wearing the number {1}', '{0} con la camiseta {1}', '{0} con la maglia numero {1}', '{0} avec le maillot numéro {1}'),
    oficial: X('Oficial', 'Official', 'Oficial', 'Ufficiale', 'Officiel'),
    continuar: X('Continuar', 'Continue', 'Continuar', 'Continua', 'Continuer'),
  };

  // ---- CSS (uma vez)
  function css() {
    if (document.getElementById('tfCss')) return;   // (8.1.1, bug do Herick: "os treinos continuam bugadíssimos") era 'trCss', o mesmo id do treino.js: depois de abrir as transferências o CSS do treino nunca entrava e o cartão do desafio virava só um "BORA!" esticado, sem jeito de seguir
    const st = document.createElement('style'); st.id = 'tfCss';
    st.textContent = `
.trTela{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 35%,#1d2430,#090c12);color:#f4efe2;padding:8px 12px;box-sizing:border-box;font:600 12px/1.3 var(--font-body,monospace)}
.trCaixa{width:min(720px,100%);height:100%;max-height:100%;display:flex;flex-direction:column;gap:6px;background:#141820;border:3px solid #f2c230;box-shadow:0 6px 0 rgba(0,0,0,.5);padding:8px 12px;box-sizing:border-box;min-height:0}
.trCab{flex:none;display:flex;align-items:center;gap:10px}.trCab img{width:34px;height:34px;image-rendering:pixelated}.trCab b{display:block;font:700 15px/1.1 var(--font-display,monospace);letter-spacing:.08em;text-transform:uppercase;color:#f2c230}.trCab small{display:block;color:#c8c0b0}
.trFaixa{flex:none;padding:5px 10px;background:linear-gradient(90deg,#7a5a10,#f2c230,#7a5a10);background-size:200% 100%;animation:trBrilho 2.4s linear infinite;color:#1c1206;font:700 12px/1.25 var(--font-display,monospace);letter-spacing:.04em;text-transform:uppercase;border:2px solid #1c1206}
.trFaixa.perda{background:linear-gradient(90deg,#5a1410,#d8463a,#5a1410);background-size:200% 100%;color:#fff4ec}
.trFaixa.eu{background:linear-gradient(90deg,#103a5a,#4ab0f0,#103a5a);background-size:200% 100%;color:#06121c}
@keyframes trBrilho{from{background-position:0 0}to{background-position:200% 0}}
.trCols{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.trCol{min-height:0;display:flex;flex-direction:column;gap:4px}.trCol h4{flex:none;margin:0;font:700 12px/1.2 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#c8c0b0}
.trCol ul{flex:1 1 auto;min-height:0;overflow-y:auto;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.trCol li{padding:4px 7px;background:#1f2530;border-left:4px solid #4a5260}.trCol li b{font-weight:700;color:#fff}.trCol li i{font-style:normal;display:inline-block;margin-right:6px;padding:0 4px;background:#2e3644;color:#c8d0dc;font:700 10px/1.5 var(--font-display,monospace)}
.trCol li small{display:block;color:#b8b0a0}.trCol li.sai{border-left-color:#c8352b}.trCol li.vem{border-left-color:#3fa36a}.trCol li.vol{border-left-color:#4ab0f0}
.trCol li.top{border:2px solid #f2c230;border-left-width:4px;background:#2a2410}.trCol li.top em{display:inline-block;margin-left:6px;padding:0 5px;background:#f2c230;color:#1c1206;font:700 10px/1.5 var(--font-display,monospace);font-style:normal;text-transform:uppercase}
.trCol li.voce{border:2px solid #4ab0f0;border-left-width:4px;background:#102434}
.trRod{flex:none;display:flex;justify-content:center}.trBtn{min-width:180px;min-height:44px;padding:0 14px;font:700 13px/1 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;background:#f2c230;color:#2a1206;border:3px solid #2a1206;box-shadow:0 3px 0 #000;cursor:pointer}
.trBtn.sec{background:#2a2f3a;color:#f4efe2;border-color:#000;min-width:120px}
.trRep{position:fixed;inset:0;z-index:72;display:flex;flex-direction:column;background:#07090d;color:#1c1c22;padding:6px 10px;box-sizing:border-box;gap:6px}
.trTopo{flex:none;display:flex;align-items:center;gap:8px;color:#f4efe2;font:700 12px/1 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase}.trTopo .pts{display:flex;gap:4px;margin-left:4px}.trTopo .pts i{width:10px;height:10px;background:#3a3f4a;display:block}.trTopo .pts i.on{background:#f2c230}
.trTopo .esp{flex:1}.trTopo .trBtn{min-width:0}
.trPalco{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;cursor:pointer}
.trCena{width:min(660px,100%);max-height:100%;min-height:0;box-sizing:border-box;overflow:hidden;animation:trEntra .45s ease-out}
@keyframes trEntra{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
.trDica{flex:none;text-align:center;color:#8a8478;font:600 11px/1 var(--font-body,monospace)}
.trJornal{background:#efe6cf;border:2px solid #2a2418;padding:8px 12px;display:grid;grid-template-columns:1fr 34%;grid-template-rows:auto auto 1fr;gap:4px 12px;color:#1c1810}
.trJornal .mast{grid-column:1/3;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px double #2a2418;padding-bottom:3px}.trJornal .mast b{font:700 22px/1 var(--font-display,monospace);letter-spacing:.04em}.trJornal .mast small{font:600 10px/1 var(--font-body,monospace)}
.trJornal h1{grid-column:1;margin:4px 0 0;font:700 clamp(16px,3.2vw,24px)/1.12 var(--font-display,monospace);letter-spacing:.01em}
.trJornal p{grid-column:1;margin:0;font:600 12px/1.35 var(--font-body,monospace);color:#3a3426}
.trJornal .foto{grid-column:2;grid-row:2/4;align-self:stretch;min-height:110px;position:relative;border:2px solid #2a2418;overflow:hidden;display:flex;align-items:flex-end;justify-content:center}
.trJornal .foto .cam{width:56%;height:62%;position:relative;clip-path:polygon(22% 0,78% 0,100% 18%,88% 34%,80% 28%,80% 100%,20% 100%,20% 28%,12% 34%,0 18%);display:flex;align-items:center;justify-content:center;font:700 26px/1 var(--font-display,monospace)}
.trJornal .foto small{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.65);color:#fff;font:600 9px/1.3 var(--font-body,monospace);padding:2px 4px}
.trPortal{background:#fff;border:2px solid #c8ccd4;color:#1c1c22}
.trPortal .trBarra{display:flex;align-items:center;gap:8px;background:#c81e2a;color:#fff;padding:5px 10px;font:700 16px/1 var(--font-display,monospace);letter-spacing:.06em}.trPortal .trBarra span{margin-left:auto;font:600 10px/1 var(--font-body,monospace)}
.trPortal .corpo{padding:8px 12px;display:flex;flex-direction:column;gap:5px}.trPortal .tag{align-self:flex-start;background:#f2c230;color:#1c1206;padding:2px 6px;font:700 10px/1.3 var(--font-display,monospace);text-transform:uppercase}
.trPortal h2{margin:0;font:700 clamp(15px,3vw,22px)/1.15 var(--font-display,monospace)}.trPortal p{margin:0;font:600 12px/1.35 var(--font-body,monospace);color:#3a3e48}.trPortal .meta{color:#7a808c;font-size:10px}
.trPost{background:#11151c;border:2px solid #2a3140;color:#eef2f8;padding:8px 12px;display:flex;flex-direction:column;gap:6px}
.trPost .quem{display:flex;align-items:center;gap:8px}.trPost .quem img{width:30px;height:30px;image-rendering:pixelated;background:#fff;border-radius:50%;padding:2px}.trPost .quem b{font:700 13px/1.1 var(--font-display,monospace)}.trPost .quem small{display:block;color:#8a94a6;font:600 10px/1.2 var(--font-body,monospace)}
.trPost .quem .ok{width:10px;height:10px;background:#4ab0f0;display:inline-block;margin-left:4px;vertical-align:middle}
.trPost p{margin:0;font:600 13px/1.35 var(--font-body,monospace)}
.trPost .arte{min-height:70px;height:clamp(70px,24vw,120px);display:flex;align-items:center;justify-content:center;gap:12px;font:700 clamp(14px,3vw,22px)/1.1 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;position:relative;overflow:hidden}
.trPost .arte img{width:44px;height:44px;image-rendering:pixelated}.trPost .arte .selo{position:absolute;top:6px;right:8px;background:#f2c230;color:#1c1206;font:700 10px/1.4 var(--font-display,monospace);padding:1px 6px;transform:rotate(6deg)}
.trPost .num{display:flex;gap:14px;color:#8a94a6;font:600 10px/1 var(--font-body,monospace)}
.trFas{background:#11151c;border:2px solid #2a3140;color:#eef2f8;padding:8px 12px;display:flex;flex-direction:column;gap:5px}
.trFas h3{margin:0;font:700 13px/1.1 var(--font-display,monospace);letter-spacing:.06em;text-transform:uppercase;color:#f2c230}
.trFas .c{display:grid;grid-template-columns:1fr 1fr;gap:6px}.trFas .c div{display:flex;flex-direction:column;gap:4px;min-width:0}.trFas .c h5{margin:0;font:700 10px/1.2 var(--font-display,monospace);color:#8a94a6;text-transform:uppercase}
.trFas .c p{margin:0;padding:4px 6px;background:#1c2230;font:600 11px/1.3 var(--font-body,monospace)}.trFas .c p b{display:block;color:#8ac8f0;font-size:10px}
.trFas .res{display:flex;flex-wrap:wrap;gap:6px}.trFas .res span{padding:4px 8px;font:700 11px/1.2 var(--font-display,monospace);background:#1f2a1c;border:2px solid #3fa36a}.trFas .res span.neg{background:#2a1c1c;border-color:#c8352b}
@media (max-height:360px){.trJornal .mast b{font-size:18px}.trJornal .foto{min-height:90px}.trCab img{width:28px;height:28px}.trPost .arte{height:64px;min-height:64px}}
`;
    document.head.appendChild(st);
  }
  const raiz = () => document.getElementById('raizJogo') || document.body;
  const contraste = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return '#1c1c22'; const n = parseInt(m[1], 16), l = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255); return l > 150 ? '#1c1c22' : '#f4f4f0'; };   // o número da camisa sempre se lê
  const pausar = (v) => { try { if (typeof pausarRender === 'function') pausarRender(v); } catch (e) { /* nada */ } };

  // ================================================================ O PAINEL DO MERCADO
  function telaMercado(o) {
    css();
    return new Promise((ok) => {
      const el = document.createElement('div'); el.className = 'trTela';
      const posT = (p) => tr(TXM[p] || TXM.MID), fem = typeof ehFeminina === 'function' && !!ehFeminina();
      const faixas = [];
      if (o.eu) faixas.push('<div class="trFaixa eu">' + esc(trf(o.eu.emp ? (fem ? TXEU.empF : TXEU.empM) : (fem ? TXEU.vendF : TXEU.vendM), o.eu.paraN)) + '</div>');
      for (const y of o.saiu) if (y.craque) faixas.push('<div class="trFaixa perda">' + esc(trf(TXM.bPerdeu, y.nome, y.paraN)) + '</div>');
      for (const y of o.veio) if (y.craque) faixas.push('<div class="trFaixa">' + esc(trf(TXM.bGanhou, y.nome, y.deN)) + '</div>');
      const li = (cls, nome, pos, sub, tag) => '<li class="' + cls + '"><i>' + esc(posT(pos)) + '</i><b>' + esc(nome) + '</b>' + (tag ? '<em>' + esc(tag) + '</em>' : '') + '<small>' + esc(sub) + '</small></li>';
      let sai = '', vem = '';
      if (o.eu) sai += li('sai voce', o.nome + ' (' + tr(TXM.voce) + ')', o.eu.pos || 'FWD', trf(o.eu.emp ? TXM.emprestado : TXM.vendido, o.eu.paraN), '');
      for (const y of o.saiu) sai += li('sai' + (y.craque ? ' top' : ''), y.nome, y.pos, trf(y.emp ? TXM.emprestado : TXM.vendido, y.paraN), y.craque ? tr(TXM.craqueSai) : '');
      for (const y of o.volta) { if (y.sai) sai += li('sai', y.sai, y.pos, trf(TXM.devolve, y.paraN), ''); if (y.nome) vem += li('vol', y.nome, y.pos, trf(TXM.volta, y.deN), ''); }
      for (const y of o.veio) vem += li('vem' + (y.craque ? ' top' : ''), y.nome, y.pos, trf(y.emp ? TXM.empVem : TXM.contratado, y.deN), y.craque ? tr(TXM.craqueVem) : '');
      const nada = '<li><small>' + esc(tr(TXM.nada)) + '</small></li>';
      el.innerHTML = '<div class="trCaixa"><div class="trCab"><img src="' + esc(o.clube.escudo || '') + '" alt=""><div><b>' + esc(tr(TXM.tit)) + '</b><small>' + esc(tr(o.tipo === 'fim' ? TXM.fim : TXM.meio)) + ' · ' + esc(o.clube.nome) + '</small></div></div>'
        + faixas.slice(0, 3).join('') + '<div class="trCols"><div class="trCol"><h4>' + esc(tr(TXM.saiu)) + '</h4><ul>' + (sai || nada) + '</ul></div><div class="trCol"><h4>' + esc(tr(TXM.veio)) + '</h4><ul>' + (vem || nada) + '</ul></div></div>'
        + '<div class="trRod"><button type="button" class="trBtn" data-ok="1">' + esc(tr(TXM.continuar)) + '</button></div></div>';
      raiz().appendChild(el); pausar(true);
      const fechar = () => { el.remove(); pausar(false); document.removeEventListener('keydown', tecla); ok(true); };
      const tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter') fechar(); };
      el.querySelector('[data-ok]').onclick = () => { try { if (typeof Som !== 'undefined' && Som.clique) Som.clique(); } catch (e) { /* nada */ } fechar(); };
      document.addEventListener('keydown', tecla);
    });
  }

  // ================================================================ A REPERCUSSÃO (as 5 cenas)
  function escolherTextos(c) {
    const f = !!c.fem, emp = !!c.emp, bem = c.tom === 'bem', alta = c.temporada === 'boa' || c.temporada === 'incrivel';
    const h1 = emp ? (bem ? H1.empBem : f ? H1.empMalF : H1.empMalM) : bem ? (c.melhor ? H1.vendaBemMelhor : H1.vendaBemPior) : (c.melhor ? H1.vendaMalMelhor : H1.vendaMalPior);
    const h2 = emp ? H2E : bem ? (c.melhor ? H2.bemMelhor : H2.bemPior) : (c.melhor ? H2.malMelhor : H2.malPior);
    const p3 = emp ? (bem ? P3.empBem : f ? P3.empMalF : P3.empMalM) : bem ? (c.temporada === 'incrivel' ? P3.honra : P3.bem) : P3.mal;
    const p4 = emp ? (f ? P4.empF : P4.empM) : c.melhor && alta ? (f ? P4.oficialF : P4.oficialM) : (f ? P4.vendaF : P4.vendaM);
    const fa = bem ? (alta ? FA.bemAlta : FA.bemBaixa) : alta ? FA.malAlta : c.temporada === 'ruim' ? FA.malRuim : FA.malMedia;
    const fn = c.melhor ? (alta ? FN.melhorAlta : FN.melhorBaixa) : (alta ? FN.piorAlta : FN.piorBaixa);
    return { h1: pega(h1), sub: SUB[c.temporada] || SUB.media, h2: pega(h2), lead: emp ? LEAD.emp : c.melhor ? LEAD.melhor : LEAD.pior, p3: pega(p3), p4: pega(p4), fa: fa.slice(), fn: fn.slice(), oficial: !emp && c.melhor && alta };
  }
  function repercussao(c) {
    css();
    return new Promise((ok) => {
      const tx = escolherTextos(c), A = [c.nome, c.de.nome, c.para.nome, c.est.j | 0, c.est.g | 0, (c.est.nota || 0).toFixed(1), c.est.a | 0];
      const F = (k) => trf(k, ...A), cor0 = (c.de.cor || [])[0] || '#c8202e', cor1 = (c.de.cor || [])[1] || '#f4f4f0', corN0 = (c.para.cor || [])[0] || '#2a64b8', corN1 = (c.para.cor || [])[1] || '#f4f4f0';
      const dia = c.data || '';
      const curt = (base) => Math.round(base * (c.melhor ? 1.6 : 1) * (c.temporada === 'incrivel' ? 2.2 : c.temporada === 'boa' ? 1.4 : c.temporada === 'ruim' ? 0.6 : 1) * (0.8 + Math.random() * 0.4));
      const milhar = (n) => String(n);
      const handle = (s, i) => '@' + ['torcida', 'fiel', 'raiz', 'arquibancada', 'sofredor'][i % 5] + '_' + String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const cenas = [
        () => '<div class="trCena trJornal"><div class="mast"><b>' + esc(tr(TXR.jornal)) + '</b><small>' + esc(tr(TXR.edicao)) + (dia ? ' · ' + esc(dia) : '') + '</small></div>'
          + '<h1>' + esc(F(tx.h1)) + '</h1><p>' + esc(F(tx.sub)) + '</p>'
          + '<div class="foto" style="background:linear-gradient(160deg,' + corN0 + ' 0 45%,' + cor0 + ' 45% 100%)"><div class="cam" style="background:' + corN0 + ';color:' + contraste(corN0) + '">' + esc(c.num || '') + '</div><small>' + esc(trf(TXR.legenda, c.nome, c.num || '')) + '</small></div></div>',
        () => '<div class="trCena trPortal"><div class="trBarra">' + esc(tr(TXR.portal)) + '<span>' + esc(tr(TXR.agora)) + '</span></div><div class="corpo"><span class="tag">' + esc(tr(TXR.urgente)) + '</span><h2>' + esc(F(tx.h2)) + '</h2><p>' + esc(F(tx.lead)) + '</p><p class="meta">' + esc(F(tx.sub)) + '</p></div></div>',
        () => post(c.de, cor0, cor1, F(tx.p3), curt(1800), false),
        () => post(c.para, corN0, corN1, F(tx.p4), curt(3200), tx.oficial),
        () => '<div class="trCena trFas"><h3>' + esc(tr(TXR.torcida)) + '</h3><div class="c"><div><h5>' + esc(trf(TXR.torcidaDe, c.de.nome)) + '</h5>' + tx.fa.map((t, i) => '<p><b>' + esc(handle(c.de.sigla, i)) + '</b>' + esc(F(t)) + '</p>').join('') + '</div>'
          + '<div><h5>' + esc(trf(TXR.torcidaDe, c.para.nome)) + '</h5>' + tx.fn.map((t, i) => '<p><b>' + esc(handle(c.para.sigla, i + 2)) + '</b>' + esc(F(t)) + '</p>').join('') + '</div></div>'
          + '<div class="res"><span class="' + (c.pop.dPop < 0 ? 'neg' : '') + '">' + esc(trf(TXR.pop, c.para.sigla, (c.pop.dPop >= 0 ? '+' : '') + String(c.pop.dPop))) + '</span><span class="' + (c.conf.d < 0 ? 'neg' : '') + '">' + esc(trf(TXR.conf, c.para.sigla, Math.round(c.conf.c1) + ' (' + (c.conf.d >= 0 ? '+' : '') + c.conf.d + ')')) + '</span></div></div>',
      ];
      function post(t, a, b, txt, n, oficial) {
        return '<div class="trCena trPost"><div class="quem"><img src="' + esc(t.escudo || '') + '" alt=""><div><b>' + esc(t.nome) + '<span class="ok"></span></b><small>@' + esc(String(t.sigla || '').toLowerCase()) + ' · ' + esc(tr(TXR.agora)) + '</small></div></div>'
          + '<p>' + esc(txt) + '</p><div class="arte" style="background:linear-gradient(120deg,' + a + ' 0 55%,' + b + ' 55% 100%);color:' + b + '"><img src="' + esc(t.escudo || '') + '" alt=""><span style="color:#fff;background:rgba(0,0,0,.6);padding:2px 8px">' + esc(c.nome) + '</span>' + (oficial ? '<span class="selo">' + esc(tr(TXR.oficial)) + '</span>' : '') + '</div>'
          + '<div class="num"><span>' + esc(trf(TXR.curtidas, milhar(n))) + '</span><span>' + esc(trf(TXR.coments, milhar(Math.round(n / 9)))) + '</span></div></div>';
      }
      const el = document.createElement('div'); el.className = 'trRep';
      el.innerHTML = '<div class="trTopo">' + esc(tr(TXR.rep)) + '<span class="pts">' + cenas.map(() => '<i></i>').join('') + '</span><span class="esp"></span><button type="button" class="trBtn sec" data-p="1">' + esc(tr(TXR.pular)) + '</button></div>'
        + '<div class="trPalco"></div><div class="trDica">' + esc(tr(TXR.toque)) + '</div>';
      raiz().appendChild(el); pausar(true);
      const palco = el.querySelector('.trPalco'), pts = el.querySelectorAll('.trTopo .pts i'), dica = el.querySelector('.trDica');
      let i = -1, tAuto = 0, acabou = false;
      const fechar = () => { if (acabou) return; acabou = true; clearTimeout(tAuto); document.removeEventListener('keydown', tecla); el.remove(); pausar(false); ok(true); };
      const mostrar = (n) => {
        clearTimeout(tAuto); i = n; palco.innerHTML = cenas[i](); pts.forEach((p, k) => p.classList.toggle('on', k <= i));
        if (i === cenas.length - 1) { dica.innerHTML = ''; const b = document.createElement('button'); b.type = 'button'; b.className = 'trBtn'; b.textContent = tr(TXR.continuar); b.onclick = (e) => { e.stopPropagation(); fechar(); }; dica.appendChild(b); return; }
        tAuto = setTimeout(() => mostrar(i + 1), 5000);
      };
      palco.onclick = () => { if (i < cenas.length - 1) mostrar(i + 1); };
      el.querySelector('[data-p]').onclick = (e) => { e.stopPropagation(); fechar(); };
      const tecla = (e) => { if (e.key === 'Escape') fechar(); else if (e.key === 'Enter' || e.key === ' ') { if (i < cenas.length - 1) mostrar(i + 1); else fechar(); } };
      document.addEventListener('keydown', tecla);
      mostrar(0);
    });
  }

  window.FutebolJS.registrarFase({ id: 'transferencias', nome: 'O mercado da janela e a repercussão da transferência', nucleoMinimo: '8.0.54', iniciar: async () => {}, telaMercado, repercussao, _tx: { TXM, TXEU, H1, SUB, H2, LEAD, P3, P4, FA, FN, TXR }, _esperar: esperar });
})();
