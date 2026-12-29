/* =====================================================================================================================
   FUTEBOL JS · mestrePrancheta.js · (9.3.0, pedido do Herick) MESTRE DE CLUBE: O CAMPINHO DA PRANCHETA, JOGADO DE VERDADE
   ---------------------------------------------------------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'mestrePrancheta' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: a
     prancheta do mestreJogo.js, com criar(op). Ela cuida do relógio, das ordens, do intervalo e das trocas; aqui fica o campinho.
   - O PEDIDO: "gostaria que a prancheta realmente fosse uma simulação de partida, quem está com a bola lá, realmente está com a bola" e "a
     possibilidade de faltas, pênaltis, escanteio, lateral, impedimento, VAR".
   - QUEM DECIDE O QUÊ: o passo(Q) do mestreNucleo.js continua decidindo o que acontece em cada minuto (gol, chance, cartão, lesão). É a mesma conta
     do "só o resultado", então a chance de vencer não muda. O campinho recebe a lista com receber(ev) e JOGA cada coisa: o time que vai atacar
     toma a bola, troca passes para a frente, quem deu o passe para o gol é quem passa a bola, quem fez o gol é quem chuta, e no gol certo. O placar,
     a narração e os números só mudam quando a jogada termina.
   - A BOLA tem sempre dono (B.dono), está no ar entre dois pontos (B.voo) ou parada para uma cobrança (E.k === 'parada'). A posse mostrada é medida
     pelo tempo de bola de cada time; quem perde mais a bola é regulado pela posse que a conta espera (Q.conta.pos).
   - O QUE NÃO VEM DA CONTA (falta sem cartão, lateral, escanteio, impedimento, tiro de meta) sai da própria jogada e não vira gol nem chance.
     Gol de pênalti, de falta e de escanteio são JEITOS de um gol que a conta já deu; pênalti perdido e gol anulado são chances que a conta já deu.
   - O VAR só existe onde existe na partida em 3D (op.temVar): gol, pênalti e vermelho direto podem ser revistos, com o motivo na tela.
   - NINGUÉM EM CIMA DE NINGUÉM: separar() empurra quem está perto demais, medido em pontos da tela. AS CORES: cores() compara de verdade (a distância
     que o olho vê) e troca pela segunda camisa; além da cor, o meu time é quadrado e o outro é redondo.
   - DESEMPENHO: um canvas 2D pequeno, 22 pontos, contas por quadro abaixo de 1 ms.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rn = Math.random, ent = (a, b) => a + rn() * (b - a), pk = (l) => l[Math.floor(rn() * l.length)], sorte = (p) => rn() < p, hip = Math.hypot;
  const CX = 105, CY = 68, MEIO = CY / 2, TRAVE = 3.66;
  const fx = (t, x) => (t ? CX - x : x), fy = (t, y) => (t ? CY - y : y);   // do campo para os olhos de cada time (ele sempre ataca para x = 105) e de volta

  // ============================================================================================ O QUE SE LÊ
  const TX = {
    falta: X('Falta', 'Foul', 'Falta', 'Fallo', 'Faute'), pen: X('Pênalti', 'Penalty', 'Penal', 'Rigore', 'Penalty'), esc: X('Escanteio', 'Corner', 'Córner', 'Calcio d’angolo', 'Corner'), lat: X('Lateral ', 'Throw-in', 'Lateral', 'Rimessa', 'Touche'), imp: X('Impedimento', 'Offside', 'Fuera de juego', 'Fuorigioco', 'Hors-jeu'), meta: X('Tiro de meta', 'Goal kick', 'Saque de arco', 'Rinvio dal fondo', 'Coup de pied de but'), gol: X('Gol!', 'Goal!', '¡Gol!', 'Gol!', 'But !'), les: X('Lesão ', 'Injury', 'Lesión', 'Infortunio', 'Blessure'), saida: X('Bola em jogo', 'Kick-off', 'Balón en juego', 'Si gioca', 'Coup d’envoi'),
    varG: X('VAR revisando o gol', 'VAR checking the goal', 'VAR revisa el gol', 'VAR controlla il gol', 'Le VAR vérifie le but'), varP: X('VAR revisando o pênalti', 'VAR checking the penalty', 'VAR revisa el penal', 'VAR controlla il rigore', 'Le VAR vérifie le penalty'), varV: X('VAR revisando a entrada', 'VAR checking the tackle', 'VAR revisa la entrada', 'VAR controlla l’entrata', 'Le VAR vérifie le tacle'),
    vOk: X('Gol confirmado', 'Goal stands', 'Gol confirmado', 'Gol confermato', 'But validé'), vNao: X('Gol anulado', 'Goal disallowed', 'Gol anulado', 'Gol annullato', 'But refusé'), vPen: X('É pênalti', 'It’s a penalty', 'Es penal', 'È rigore', 'C’est un penalty'), vSem: X('Não foi nada', 'No penalty', 'No hay penal', 'Niente rigore', 'Pas de penalty'), vVer: X('Vermelho ', 'Red card', 'Roja', 'Rosso', 'Rouge'),
    nOk: X('VAR: gol confirmado. {0} estava em posição legal.', 'VAR: goal stands. {0} was onside.', 'VAR: gol confirmado. {0} estaba en posición legal.', 'VAR: gol confermato. {0} era in posizione regolare.', 'VAR : but validé. {0} était en position licite.'),
    nImp: X('Impedimento de {0}.', '{0} is offside.', 'Fuera de juego de {0}.', 'Fuorigioco di {0}.', 'Hors-jeu de {0}.'), nFalta: X('Falta de {0} em {1}: {2}.', 'Foul by {0} on {1}: {2}.', 'Falta de {0} a {1}: {2}.', 'Fallo di {0} su {1}: {2}.', 'Faute de {0} sur {1} : {2}.'),
    nAm: X('Amarelo para {0}: {1}.', 'Yellow card for {0}: {1}.', 'Amarilla para {0}: {1}.', 'Giallo per {0}: {1}.', 'Carton jaune pour {0} : {1}.'), nVm: X('Vermelho! {0} está fora: {1}.', 'Red card! {0} is off: {1}.', '¡Roja! {0} se va: {1}.', 'Rosso! {0} è fuori: {1}.', 'Rouge ! {0} quitte le terrain : {1}.'), nVm2: X('Segundo amarelo para {0}: {1}. Está fora.', 'Second yellow for {0}: {1}. Off the pitch.', 'Segunda amarilla para {0}: {1}. Se va.', 'Secondo giallo per {0}: {1}. È fuori.', 'Deuxième jaune pour {0} : {1}. C’est fini.'),
    nPen: X('Pênalti para {0}! Falta em {1} dentro da área.', 'Penalty for {0}! {1} was brought down in the box.', '¡Penal para {0}! Falta a {1} dentro del área.', 'Rigore per {0}! Fallo su {1} in area.', 'Penalty pour {0} ! Faute sur {1} dans la surface.'), nMao: X('Pênalti para {0}! Toque de mão na área.', 'Penalty for {0}! Handball in the box.', '¡Penal para {0}! Mano en el área.', 'Rigore per {0}! Tocco di mano in area.', 'Penalty pour {0} ! Main dans la surface.'),
    nSemP: X('VAR: sem pênalti. O toque em {0} foi na bola.', 'VAR: no penalty. The challenge on {0} got the ball.', 'VAR: no hay penal. El toque a {0} fue al balón.', 'VAR: niente rigore. L’intervento su {0} era sul pallone.', 'VAR : pas de penalty. Le contact avec {0} était sur le ballon.'),
    tP: X('{0} converte o pênalti.', '{0} scores the penalty.', '{0} convierte el penal.', '{0} segna il rigore.', '{0} marque le penalty.'), tN: X('{0} perde o pênalti.', '{0} misses the penalty.', '{0} falla el penal.', '{0} sbaglia il rigore.', '{0} rate le penalty.'), disp: X('Disputa de pênaltis', 'Penalty shoot-out', 'Tanda de penales', 'Calci di rigore', 'Tirs au but'),
  };
  const MOT = [X('chegada atrasada', 'late challenge', 'llegada tarde', 'intervento in ritardo', 'intervention en retard'), X('puxão na camisa', 'shirt pull', 'tirón de camiseta', 'trattenuta', 'tirage de maillot'), X('empurrão pelas costas', 'push in the back', 'empujón por la espalda', 'spinta alle spalle', 'poussée dans le dos'), X('pisão no pé', 'stamp on the foot', 'pisotón', 'pestone', 'pied écrasé'), X('obstrução', 'obstruction', 'obstrucción', 'ostruzione', 'obstruction')];
  const MOTA = [X('carrinho por trás', 'tackle from behind', 'barrida por detrás', 'scivolata da dietro', 'tacle par derrière'), X('falta para parar o contra-ataque', 'stopping a counter-attack', 'falta para cortar la contra', 'fallo per fermare il contropiede', 'faute pour stopper la contre-attaque'), X('puxão na camisa', 'shirt pull', 'tirón de camiseta', 'trattenuta', 'tirage de maillot'), X('terceira falta seguida', 'third foul in a row', 'tercera falta seguida', 'terzo fallo di fila', 'troisième faute de suite')];
  const MOTV = [X('entrada violenta', 'violent tackle', 'entrada violenta', 'entrata violenta', 'tacle violent'), X('falta para evitar um gol certo', 'denying a clear goal', 'falta para evitar un gol seguro', 'fallo da ultimo uomo', 'faute en position de dernier défenseur')];
  // o texto de cada jeito de fazer gol e de cada chance: {0} quem chuta, {1} o time, {2} quem passa. Os que têm RX:/…/ buscam também as frases de sempre (mestreReacoes.js) que combinam com o que se viu
  const GOLS = {
    trama: [X('GOL! {2} acha {0} na área, e a bola morre no canto.', 'GOAL! {2} finds {0} in the box, and it’s in the corner.', '¡GOL! {2} encuentra a {0} en el área, y la bola va al rincón.', 'GOL! {2} trova {0} in area, palla nell’angolino.', 'BUT ! {2} trouve {0} dans la surface, et le ballon finit au coin.'), X('GOL! Tabela de {2} com {0}, e {1} comemora.', 'GOAL! One-two between {2} and {0}, and {1} celebrate.', '¡GOL! Pared de {2} con {0}, y festeja {1}.', 'GOL! Triangolo tra {2} e {0}, e {1} festeggia.', 'BUT ! Une-deux entre {2} et {0}, et {1} exulte.')],
    cruz: [X('GOL! {2} cruza na medida para {0}. Gol de {1}.', 'GOAL! {2} crosses perfectly for {0}. {1} score.', '¡GOL! {2} centra perfecto para {0}. Gol de {1}.', 'GOL! {2} crossa perfetto per {0}. Gol di {1}.', 'BUT ! {2} centre parfaitement pour {0}. But de {1}.'), X('GOL! {2} levanta da ponta e {0} cabeceia para a rede.', 'GOAL! {2} lifts it in from the wing and {0} heads home.', '¡GOL! {2} la levanta desde la banda y {0} cabecea a la red.', 'GOL! {2} la mette dalla fascia e {0} insacca di testa.', 'BUT ! {2} centre de l’aile et {0} marque de la tête.')],
    prof: [X('GOL! {2} lança nas costas da zaga, e {0} sai na cara do gol.', 'GOAL! {2} plays it in behind, and {0} is through on goal.', '¡GOL! {2} la pone a la espalda de la zaga, y {0} queda mano a mano.', 'GOL! {2} lancia alle spalle della difesa, e {0} è solo davanti alla porta.', 'BUT ! {2} lance dans le dos de la défense, et {0} file au but.')],
    esc: [X('GOL de escanteio! {2} cobra, e {0} sobe mais que todo mundo.', 'GOAL from a corner! {2} takes it, and {0} rises above everyone.', '¡GOL de córner! Saca {2}, y {0} salta más que todos.', 'GOL da calcio d’angolo! Batte {2}, e {0} salta più di tutti.', 'BUT sur corner ! {2} le tire, et {0} saute plus haut que tout le monde.')],
    escS: [X('GOL de escanteio! {0} aproveita a confusão na pequena área.', 'GOAL from a corner! {0} pounces in the scramble.', '¡GOL de córner! {0} aprovecha el barullo en el área chica.', 'GOL da calcio d’angolo! {0} approfitta della mischia.', 'BUT sur corner ! {0} profite de la confusion devant le but.')],
    longe: [X('GOL! {0} arrisca de longe e acerta o ângulo.', 'GOAL! {0} tries from range and finds the top corner.', '¡GOL! {0} prueba de lejos y la clava en el ángulo.', 'GOL! {0} ci prova da lontano e trova l’incrocio.', 'BUT ! {0} tente de loin et trouve la lucarne.')],
    reb: [X('GOL! A defesa rebate, e {0} pega a sobra.', 'GOAL! It’s parried, and {0} buries the rebound.', '¡GOL! La defensa rechaza, y {0} toma el rebote.', 'GOL! Respinta corta, e {0} ribatte in rete.', 'BUT ! Ballon repoussé, et {0} suit bien.')],
    falta: [X('GOL de falta! {0} bate por cima da barreira.', 'GOAL from a free kick! {0} bends it over the wall.', '¡GOL de falta! {0} la pone por encima de la barrera.', 'GOL su punizione! {0} la mette sopra la barriera.', 'BUT sur coup franc ! {0} passe au-dessus du mur.')],
    pen: [X('GOL de pênalti! {0} bate firme no canto.', 'GOAL from the spot! {0} drills it into the corner.', '¡GOL de penal! {0} la pone firme a un palo.', 'GOL su rigore! {0} calcia forte nell’angolo.', 'BUT sur penalty ! {0} frappe fort dans le coin.')],
    ind: [X('GOL! {0} leva a bola por conta própria e bate cruzado.', 'GOAL! {0} goes it alone and fires across goal.', '¡GOL! {0} se va por su cuenta y define cruzado.', 'GOL! {0} fa tutto da sé e incrocia il tiro.', 'BUT ! {0} y va tout seul et croise sa frappe.')],
  };
  const CHS = {
    def: [X('{0} bate firme, e a bola para na luva.', '{0} hits it hard, straight into the gloves.', '{0} pega fuerte, y el balón queda en los guantes.', '{0} calcia forte, palla tra i guanti.', '{0} frappe fort, dans les gants.'), /goleiro sai|Fácil para o goleiro/], defE: [X('Que defesa! O chute de {0} é desviado para escanteio.', 'What a save! {0}’s shot is tipped behind for a corner.', '¡Qué atajada! El tiro de {0} se va al córner.', 'Che parata! Il tiro di {0} finisce in angolo.', 'Quel arrêt ! La frappe de {0} est détournée en corner.')],
    fora: [X('{0} chuta cruzado, para fora.', '{0} shoots across goal, wide.', '{0} cruza el tiro, afuera.', '{0} incrocia, fuori.', '{0} croise trop, à côté.'), /Rente ao poste/], cima: [X('{0} arrisca e manda por cima.', '{0} has a go and sends it over.', '{0} prueba y la manda arriba.', '{0} ci prova e la manda alta.', '{0} tente et envoie au-dessus.'), /arquibancada|encobre/], trave: [X('Na trave! {0} já ia comemorar.', 'Off the post! {0} was about to celebrate.', '¡Al palo! {0} ya iba a festejar.', 'Palo! {0} stava già per esultare.', 'Poteau ! {0} allait déjà fêter ça.'), /Travess/], bloq: [X('{0} bate, e a zaga trava na hora certa.', '{0} shoots, and it’s blocked just in time.', '{0} remata, y la zaga traba justo a tiempo.', '{0} tira, e la difesa mura in tempo.', '{0} frappe, contré juste à temps.'), /zagueiro tira/], bloqE: [X('O chute de {0} explode na zaga e sai: escanteio.', '{0}’s shot is blocked behind for a corner.', 'El tiro de {0} rebota en la zaga y sale: córner.', 'Il tiro di {0} sbatte sulla difesa ed esce: angolo.', 'La frappe de {0} est contrée et sort : corner.')],
    fD: [X('{0} cobra a falta com força, e a defesa é no canto.', '{0} strikes the free kick, saved in the corner.', '{0} patea la falta fuerte, atajada en el rincón.', '{0} calcia forte la punizione, parata nell’angolo.', '{0} tire fort le coup franc, arrêté dans le coin.')], fF: [X('{0} cobra a falta, e a bola passa perto.', '{0} takes the free kick, just wide.', '{0} patea la falta, y pasa cerca.', '{0} calcia la punizione, fuori di poco.', '{0} tire le coup franc, tout près.')], eF: [X('Escanteio na área, e {0} cabeceia para fora.', 'Corner into the box, and {0} heads it wide.', 'Córner al área, y {0} cabecea afuera.', 'Angolo in area, e {0} di testa manda fuori.', 'Corner dans la surface, et {0} place sa tête à côté.')], eD: [X('Escanteio na área, {0} cabeceia, e a bola fica na luva.', 'Corner into the box, {0} heads it, and it’s held.', 'Córner al área, {0} cabecea, y el balón queda en los guantes.', 'Angolo in area, {0} di testa, palla bloccata.', 'Corner dans la surface, tête de {0}, ballon capté.')],
    pD: [X('Pênalti perdido! {0} bate, e a bola para na luva.', 'Penalty missed! {0} shoots, and it’s saved.', '¡Penal fallado! {0} patea, y se lo atajan.', 'Rigore sbagliato! {0} calcia, parato.', 'Penalty manqué ! {0} tire, c’est arrêté.')], pF: [X('Pênalti perdido! {0} manda para fora.', 'Penalty missed! {0} puts it wide.', '¡Penal fallado! {0} la manda afuera.', 'Rigore sbagliato! {0} la manda fuori.', 'Penalty manqué ! {0} envoie à côté.')],
    aV: [X('VAR: gol de {0} anulado. Impedimento no passe.', 'VAR: {0}’s goal is disallowed. Offside on the pass.', 'VAR: gol de {0} anulado. Fuera de juego en el pase.', 'VAR: gol di {0} annullato. Fuorigioco sul passaggio.', 'VAR : but de {0} refusé. Hors-jeu sur la passe.')], aB: [X('A bola entrou, mas a bandeira subiu: impedimento de {0}.', 'It’s in, but the flag is up: {0} was offside.', 'Entró, pero la bandera está arriba: fuera de juego de {0}.', 'È dentro, ma la bandierina è alta: fuorigioco di {0}.', 'Ça rentre, mais le drapeau est levé : hors-jeu de {0}.')],
  };

  // ============================================================================================ AS CORES: duas que o olho separa
  const rgb = (h) => { const n = parseInt(String(h || '#888888').replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function lab(h) { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; }
  const dist = (a, b) => { const p = lab(a), q = lab(b); return 100 * hip(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };   // OKLab: 0 igual, 100 preto contra branco
  const LIM = 36, GRAMA = '#2c7830', TERRA = '#9c7a4a', claro = (h) => lab(h)[0];             // LIM: abaixo disto as duas se confundem num quadradinho de 12 pontos. GRAMA: a cor do campinho, da qual as duas também precisam se separar
  function cores(eu, ele, terra) {                                         // eu, ele: { uni, uni2 }. Devolve [minha, dele]: a minha camisa primeiro; quem troca é o visitante do campinho
    const ve = (c) => dist(c, terra ? TERRA : GRAMA) >= 15, A = [eu.uni[0], eu.uni2 && eu.uni2[0], eu.uni[1]].filter(Boolean), a = A.find(ve) || A[0], B = [ele.uni[0], ele.uni2 && ele.uni2[0], ele.uni[1], '#f4f4f0', '#e8583a', '#f2c230', '#1c2430'].filter(Boolean);
    for (const b of B) if (dist(a, b) >= LIM && ve(b)) return [a, b]; return [a, claro(a) > 0.6 ? '#1c2430' : '#f4f4f0'];
  }

  const lumi = {}, claroDe = (c) => (lumi[c] == null ? (lumi[c] = claro(c)) : lumi[c]);   // o contorno de uma camisa escura é claro, para ela não sumir no campo

  // ============================================================================================ O CAMPINHO
  //   op = { Q, tat(t), nome(t, x), time(t), falar(texto, classe), som(k), gol(t), temVar, conta(), cor: [minha, dele], cor2, frases(chave, regex), saida }
  function criar(op) {
    const Q = op.Q, P = [], B = { x: 52.5, y: MEIO, z: 0, dono: null, voo: null, rastro: [] }, tempo = [0, 0], est = { fal: [0, 0], esc: [0, 0], imp: [0, 0], lat: [0, 0], fin: [0, 0], pl: [0, 0], pas: [0, 0] };
    let E = { k: 'rola', tm: 0 }, meta = null, fila = [], acum = 0, tAg = 0.3, posse = 0, sep = 3.8, rot = null, juiz = { X: 48, Y: 26 }, linhaV = null, tarja = null, clarao = 0, espera = null, tGeral = 0, dis = null, log = op.log || null, prov = 0;
    const rival = (t) => 1 - t, meus = (t) => P.filter((p) => p.t === t && !p.sai), dp = (a, b) => hip(a.X - b.X, a.Y - b.Y), deX = (x) => P.find((p) => p.x === x), perto = (L, x, y, f) => { let m = null, d = 1e9; for (const p of L) { if (f && !f(p)) continue; const e = hip(p.X - x, p.Y - y); if (e < d) { d = e; m = p; } } return m; };
    const linhaDe = (t) => { const L = P.filter((p) => p.t !== t && !p.sai).map((p) => fx(t, p.X)).sort((a, b) => b - a); return Math.max(L.length > 1 ? L[1] : 80, CX / 2); };   // a linha do impedimento, vista pelo time t
    const rotulo = (tx, x, y, tm, cor) => { rot = { tx, x, y, tm: tm || 0.95, cor: cor || '#ffe08a' }; };
    const reg = (k, o) => { if (log) log.push(Object.assign({ k, min: Q.min }, o)); };

    // ---- quem está em campo: a lista da conta (Q.campo, Q.adv) vira bonecos. sl é a vaga na formação
    function arruma() {
      for (const t of [0, 1]) {
        const F = [1].concat((op.tat(t).form || '4-4-2').split('-').map(Number)), Li = []; F.forEach((n, i) => { for (let k = 0; k < n; k++) Li.push(i); }); const L = meus(t).sort((a, b) => a.sl - b.sl); for (const p of L) { p.li = Li[p.sl] == null ? F.length - 1 : Li[p.sl]; p.gk = p.li === 0; }
        if (L.length && !L.some((p) => p.gk)) { const p = L[L.length - 1]; p.gk = true; p.li = 0; }       // o goleiro foi expulso: alguém vai para o gol
        F.forEach((n, i) => { const G = L.filter((p) => p.li === i); G.forEach((p, k) => { p.v = (k + 1) / (G.length + 1); p.d = i === 0 ? 0 : (i - 1) / Math.max(1, F.length - 2); }); });
      }
    }
    function boneco(x, t, ini) { const n = op.nome(t, x), p = { x, t, sl: x.sl == null ? 10 : x.sl, X: 0, Y: 0, nome: n, curto: curto(n), cd: 100, vx: 0, vy: 0, fase: rn() * 6 }; P.push(p); if (!ini) { p.X = 52.5 + (t ? 6 : -6); p.Y = -2; } return p; }
    const curto = (n) => { const w = String(n || '').split(' '); return w[0].length <= 2 && w[1] ? w[0] + ' ' + w[1] : w[0]; };
    function sincronizar(ini) {
      for (const p of P) if (!p.sai && !(p.t ? Q.adv : Q.campo).includes(p.x)) sair(p);
      for (const t of [0, 1]) (t ? Q.adv : Q.campo).forEach((x) => { if (!P.some((p) => p.x === x && !p.sai)) boneco(x, t, ini); }); arruma(); if (ini) for (const p of P) { const a = alvo(p); p.X = a[0]; p.Y = a[1]; }
    }
    function sair(p) { if (p.sai) return; p.sai = 1; p.esp = null; if (B.dono === p) { const q = perto(meus(p.t), B.x, B.y, (z) => z !== p) || perto(meus(rival(p.t)), B.x, B.y); dar(q); } }

    // ---- a bola
    function dar(p) { if (!p) return; B.voo = null; B.dono = p; B.z = 0; if (posse !== p.t) { posse = p.t; } tAg = ent(0.22, 0.5) / ritmo(p.t); }
    const ritmo = (t) => 1 + (op.tat(t).ritmo || 0) * 0.18 + (op.tat(t).com === 'contra' ? 0.1 : 0);
    // voa(destino, op): destino = boneco ou [x, y]. alto: quanto sobe · v: metros por segundo · fim: o que acontece quando chega
    function voa(de, o) { const alvoP = o.p || null, x = alvoP ? alvoP.X : o.x, y = alvoP ? alvoP.Y : o.y, d = hip(x - B.x, y - B.y); B.voo = { x0: B.x, y0: B.y, p: alvoP, x, y, t: 0, dur: clamp(d / (o.v || 58), 0.09, 1), alto: o.alto || 0, fim: o.fim }; B.dono = null; if (de) { B.de = de; de.chute = 0.16; } B.rastro.length = 0; }
    function passe(d, p, o) { est.pas[d.t]++; voa(d, Object.assign({ p, v: 52, fim: () => dar(p) }, o)); }
    function tomar(t, como) {                                              // a bola muda de time numa disputa: um desarme de quem está perto ou um passe cortado
      const d = B.dono; if (!d) return false; const L = meus(t).filter((p) => !p.gk), q = perto(L, B.x, B.y); if (!q) return false;
      if (dp(q, d) < 7 && como !== 'corta') { voa(d, { p: q, v: 40, fim: () => dar(q) }); d.tropeca = 0.25; return true; }
      const m = companheiro(d) || { X: fx(d.t, fx(d.t, B.x) + 14), Y: B.y }, c = perto(L, (B.x + m.X) / 2, (B.y + m.Y) / 2) || q; voa(d, { p: c, v: 50, fim: () => dar(c) }); return true;
    }
    // o companheiro que recebe: para a frente, livre, no lado pedido pela tática e na distância que o jeito de jogar gosta
    function companheiro(d, o) {
      o = o || {}; const t = d.t, T3 = op.tat(t), dx = fx(t, d.X), ideal = { posse: 13, direto: 28, contra: 24 }[T3.com] || 17, kp = o.kp != null ? o.kp : { posse: 0.14, direto: 0.5, contra: 0.55, pontas: 0.26, centro: 0.28 }[T3.com] || 0.25, adv = meus(rival(t)); let m = null, v = -1e9; const lim = linhaDe(t);
      for (const p of meus(t)) { if (p === d || p.gk && dx > 30 || o.menos && o.menos.includes(p) || p.X < 0.5 || p.Y < 0.5) continue; const di = dp(p, d); if (di < 4 || di > (o.max || 42)) continue; const px = fx(t, p.X), py = fy(t, p.Y), pr = px - dx; if (px > lim + 0.4 && !o.livre) continue; let ab = 9; for (const q of adv) ab = Math.min(ab, dp(q, p)); let s = pr * kp - Math.abs(di - ideal) * 0.32 + ab * 0.75 + rn() * 11 - (p.gk ? 8 : 0) - (p === B.de ? 4 : 0); if (T3.com === 'pontas') s += Math.abs(py - MEIO) * 0.16; if (T3.com === 'centro') s -= Math.abs(py - MEIO) * 0.14; if (T3.foco === 'e') s -= py * 0.12; else if (T3.foco === 'd') s += py * 0.12; else if (T3.foco === 'c') s -= Math.abs(py - MEIO) * 0.16; if (s > v) { v = s; m = p; } } return m;
    }

    // ============================================================================================ ONDE CADA UM FICA
    function alvo(p) {
      if (p.sai) return [fx(p.t, 50), -5]; if (E.pos && E.pos.has(p)) return E.pos.get(p); if (p.esp) return [p.esp.x, p.esp.y];
      const t = p.t, com = posse === t, T3 = op.tat(t), bx = fx(t, B.x), by = fy(t, B.y), li = (T3.linha || 0) * 4; if (p.gk) return [fx(t, com ? clamp(4 + (bx - 40) * 0.14, 3, 15) : clamp(2.2 + (bx - 25) * 0.09, 1.6, 9)), fy(t, MEIO + (by - MEIO) * (bx < 25 ? 0.13 : 0.2))];
      let x, y; if (com) { const l = clamp(bx - 30, 15, 57) + li; x = l + p.d * (T3.com === 'contra' ? 44 : 39); const W = CY * ({ pontas: 1.42, centro: 1.02 }[T3.com] || 1.24) * (p.d === 0 ? 0.94 : 1); y = MEIO + (p.v - 0.5) * W + (by - MEIO) * 0.18; if (T3.foco === 'e' || T3.foco === 'd') y += (T3.foco === 'e' ? -1 : 1) * 4; if (p.d > 0.5) x = Math.min(x, linhaDe(t) - 1.2); x = Math.min(x, 100); } else { const l = clamp(bx - 21, 6.5, 47) + li + ({ alta: 6, baixa: -8, homem: 1 }[T3.sem] || 0); x = Math.max(6 + p.d * 10, l + p.d * (T3.sem === 'baixa' ? 22 : 27)); y = MEIO + (p.v - 0.5) * CY * 0.98 + (by - MEIO) * 0.36; }
      const s = Math.sin(tGeral * 1.3 + p.fase) * 0.9; let ax = fx(t, x) + s, ay = fy(t, y) + Math.cos(tGeral * 1.1 + p.fase) * 0.9;
      if (!com && !p.esp) { if (p === E.pr1) return [B.x + (fx(t, 0) - B.x) * 0.02 + (t ? 2.6 : -2.6), B.y + (MEIO - B.y) * 0.06]; if (p === E.pr2) { ax = ax * 0.45 + (B.x + (t ? 8 : -8)) * 0.55; ay = ay * 0.45 + (B.y + (MEIO - B.y) * 0.25) * 0.55; } else if (T3.sem === 'homem') { const m = perto(meus(rival(t)), ax, ay, (q) => !q.gk); if (m) { ax = ax * 0.55 + (m.X + (t ? 2.5 : -2.5)) * 0.45; ay = ay * 0.55 + m.Y * 0.45; } } }
      return [clamp(ax, 1, CX - 1), clamp(ay, 1.5, CY - 1.5)];
    }
    // ninguém fica em cima de ninguém: quem está perto demais é empurrado para o lado (a medida é a do quadradinho na tela)
    function separar() {
      for (let k = 0; k < 3; k++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], fr = E.fixo, fa = fr === a || a.preso, fb = fr === b || b.preso; let dx = b.X - a.X, dy = b.Y - a.Y, d = hip(dx, dy); if (d >= sep) continue; if (d < 0.05) { const g = (i * 7 + j * 3) % 6; dx = Math.cos(g); dy = Math.sin(g); d = 1; } const e = (sep - Math.min(d, sep)) / 2 + 0.01, ux = dx / d, uy = dy / d; if (!fa) { a.X -= ux * e * (fb ? 2 : 1); a.Y -= uy * e * (fb ? 2 : 1); } if (!fb) { b.X += ux * e * (fa ? 2 : 1); b.Y += uy * e * (fa ? 2 : 1); } }
    }
    function andar(dt) {
      E.pr1 = E.pr2 = null; if (E.k === 'rola') { const D = meus(rival(posse)).filter((p) => !p.gk && !p.esp).map((p) => [p, hip(p.X - B.x, p.Y - B.y)]).sort((a, b) => a[1] - b[1]); if (D[0]) E.pr1 = D[0][0]; if (D[1]) E.pr2 = D[1][0]; }
      const parada = E.k !== 'rola', fr = E.k === 'var' ? 0.15 : 1;
      for (const p of P) {
        if (p.chute > 0) p.chute -= dt; if (p.tropeca > 0) { p.tropeca -= dt; continue; } if (p.caido > 0) { p.caido -= dt; continue; }
        let a = alvo(p), v = (p.esp && p.esp.v) || (parada ? 30 : p === E.pr1 ? 15 : 12.5); if (B.dono === p && !E.pos) { a = p.esp ? a : [B.x + (p.t ? -4 : 4), p.Y + (MEIO - p.Y) * 0.04]; v = p.esp ? p.esp.v || 14 : 7; } v *= fr; const dx = a[0] - p.X, dy = a[1] - p.Y, d = hip(dx, dy); if (d < 0.1) continue; const k = Math.min(1, v * dt / d * Math.min(1, 0.35 + d / 5)); p.X += dx * k; p.Y += dy * k;
      }
      separar(); for (const p of P) if (!p.sai && !p.novo) { p.X = clamp(p.X, 0.8, CX - 0.8); p.Y = clamp(p.Y, p.Y < 0 && p.x ? -3 : 1, CY - 1); } for (let i = P.length - 1; i >= 0; i--) if (P[i].sai && P[i].Y < -2.5) P.splice(i, 1);
      const jx = clamp(B.x + (B.x > 52 ? -11 : 11), 8, 97), jy = clamp(B.y + (B.y > MEIO ? -10 : 10), 6, 62), kj = 1 - Math.pow(0.2, dt); juiz.X += (jx - juiz.X) * kj; juiz.Y += (jy - juiz.Y) * kj;
    }

    // ============================================================================================ A BOLA PARADA: lateral, falta, escanteio, tiro de meta, pênalti, saída e bola ao chão
    //   parar(tipo, t, x, y, o): o time t cobra em (x, y). o.quem: quem cobra · o.fim: o que acontece na cobrança (sem isso, um passe) · o.tm: quanto espera
    const ESP = { lat: 0.42, falta: 0.6, esc: 0.95, meta: 0.55, pen: 1.35, saida: 0.75, chao: 0.5 };
    function parar(tipo, t, x, y, o) {
      o = o || {}; B.voo = null; B.dono = null; B.z = 0; B.x = clamp(x, 0, CX); B.y = clamp(y, 0, CY); B.rastro.length = 0; posse = t; for (const p of P) { p.esp = null; p.preso = 0; } const L = meus(t), adv = meus(rival(t)), pos = new Map(), F = (px, py) => [fx(t, px), fy(t, py)], bx = fx(t, B.x), by = fy(t, B.y);
      const q = o.quem && !o.quem.sai ? o.quem : tipo === 'meta' ? L.find((p) => p.gk) || L[0] : perto(L, B.x, B.y, (p) => !p.gk && p !== o.menos && (tipo !== 'esc' || p.d < 0.99 && p.d > 0)) || perto(L, B.x, B.y, (p) => p !== o.menos); E = { k: 'parada', tipo, t, q, tm: 0, dur: (o.tm || ESP[tipo] || 0.6), fim: o.fim, pos, a: o.a || null };
      const lado = by < MEIO ? -1 : 1; pos.set(q, tipo === 'lat' ? [B.x, clamp(B.y, 0.9, CY - 0.9)] : tipo === 'pen' ? F(bx - 4.5, by - 1) : tipo === 'esc' ? F(CX - 0.9, by < MEIO ? 1.2 : CY - 1.2) : F(bx - 1.6, by));
      if (tipo === 'saida') { for (const p of P) if (p !== q && !p.sai) { const tt = p.t, s = p.gk ? 3 : 14 + p.d * 33; pos.set(p, [fx(tt, tt === t || p.d < 0.99 ? s : Math.min(s, 41)), fy(tt, p.gk ? MEIO : MEIO + (p.v - 0.5) * 74)]); } const par = perto(L, 47 + (t ? 11 : 0), MEIO + 6, (p) => p !== q && !p.gk); if (par) pos.set(par, F(47, MEIO + 7)); }
      if (tipo === 'esc') {
        const na = L.filter((p) => p !== q && !p.gk).sort((a, b) => (b === o.a) - (a === o.a) || b.d - a.d || b.sl - a.sl), LU = [[98.5, 33], [95.5, 38.5], [94, 29], [99.8, 39.5], [90, 34], [86, 24]]; na.forEach((p, i) => pos.set(p, i < LU.length ? F(LU[i][0], lado > 0 ? CY - LU[i][1] : LU[i][1]) : F(58 - (i - LU.length) * 5, 24 + (i - LU.length) * 18)));
        const df = adv.filter((p) => !p.gk).sort((a, b) => a.d - b.d), LD = [[101.6, 30], [101.8, 36.5], [97.4, 35.8], [97, 41.5], [92.6, 31.5], [96.2, 25.5], [89, 39], [84, 33]]; df.forEach((p, i) => pos.set(p, i < LD.length ? F(LD[i][0], lado > 0 ? CY - LD[i][1] : LD[i][1]) : F(66 - (i - LD.length) * 8, 28 + (i - LD.length) * 12))); const gk = adv.find((p) => p.gk); if (gk) pos.set(gk, F(103.8, MEIO));
      }
      if (tipo === 'pen') { L.concat(adv).forEach((p, i) => { if (p === q) return; if (p.gk && p.t !== t) { pos.set(p, F(104.3, MEIO)); return; } if (p.gk) return; const n = L.concat(adv).indexOf(p); pos.set(p, F(85.5 - (n % 3) * 4.4, 9 + (n % 11) * 5)); void i; }); }
      if (tipo === 'falta' && o.barreira) { const n = bx > 80 ? 4 : 3, gx = CX - bx, gy = MEIO - by, d = hip(gx, gy), ux = gx / d, uy = gy / d; adv.filter((p) => !p.gk).sort((a, b) => hip(a.X - B.x, a.Y - B.y) - hip(b.X - B.x, b.Y - B.y)).slice(0, n).forEach((p, i) => { const k = (i - (n - 1) / 2) * sep * 1.02; pos.set(p, F(bx + ux * 9.4 - uy * k, by + uy * 9.4 + ux * k)); }); const gk = adv.find((p) => p.gk); if (gk) pos.set(gk, F(103.4, MEIO + (by < MEIO ? 1.6 : -1.6))); const na = L.filter((p) => p !== q && !p.gk && p.d > 0.4).slice(0, 4); na.forEach((p, i) => pos.set(p, F(91 + (i % 2) * 4, 20 + i * 9))); }
      for (const p of P) { if (p.sai || pos.has(p)) continue; const a = alvo(p); if (p.t !== t && tipo !== 'chao') { const dx = a[0] - B.x, dy = a[1] - B.y, d = hip(dx, dy) || 1, m = tipo === 'lat' ? 4.5 : 9.6; if (d < m) { a[0] = clamp(B.x + dx / d * m, 1, CX - 1); a[1] = clamp(B.y + dy / d * m, 1.5, CY - 1.5); } } if (tipo === 'meta' && p.t !== t) a[0] = fx(t, Math.max(20, fx(t, a[0]))); pos.set(p, a); }
      if (o.rot !== '') { const n = o.rot || { lat: TX.lat, falta: TX.falta, esc: TX.esc, meta: TX.meta, pen: TX.pen, saida: '' }[tipo]; if (n) rotulo(n, B.x, B.y, Math.max(0.9, E.dur)); } if (tipo === 'esc') est.esc[t]++; if (tipo === 'lat') est.lat[t]++; reg(tipo, { t, x: B.x, y: B.y });
    }
    function cobrar() {                                                    // a cobrança: quem cobra já está na bola
      const e = E, q = e.q && !e.q.sai ? e.q : perto(meus(e.t), B.x, B.y); E = { k: 'rola', tm: 0 }; B.x = clamp(B.x, 0.2, CX - 0.2); B.y = clamp(B.y, 0.2, CY - 0.2); posse = e.t; if (e.fim) { e.fim(q); return; }
      if (e.tipo === 'esc') { const gk = meus(rival(e.t)).find((p) => p.gk), z = sorte(0.35) && gk ? gk : perto(meus(rival(e.t)), fx(e.t, 97), fy(e.t, MEIO), (p) => !p.gk); voa(q, { p: z, v: 42, alto: 9, fim: () => { if (z.gk) { dar(z); tAg = 0.7; } else { const c = perto(P.filter((p) => !p.sai && !p.gk), fx(e.t, 78), fy(e.t, ent(18, 50))); B.x = z.X; B.y = z.Y; voa(z, { p: c, v: 40, alto: 7, fim: () => dar(c) }); } } }); return; }
      if (e.tipo === 'meta') { const c = companheiro(q, { max: 60, kp: sorte(0.5) ? 0.4 : 0.1 }) || perto(meus(e.t), 52, MEIO, (p) => p !== q); passe(q, c, { alto: dp(q, c) > 25 ? 8 : 0 }); return; }
      if (e.tipo === 'saida') { const c = perto(meus(e.t), fx(e.t, 40), MEIO, (p) => p !== q && !p.gk); passe(q, c); return; }
      const c = companheiro(q, e.tipo === 'lat' ? { max: 24, livre: 1 } : {}) || perto(meus(e.t), B.x, B.y, (p) => p !== q); passe(q, c, { alto: e.tipo === 'lat' ? 3 : dp(q, c) > 24 ? 7 : 0 });
    }

    // ============================================================================================ AS FALTAS E OS CARTÕES
    const naArea = (t, x, y) => fx(t, x) > CX - 16.8 && Math.abs(y - MEIO) < 20.5;   // a área que o time t ataca
    // f faz falta em v. o: { am, vm, v2, tx, fim }
    function fazFalta(f, v, o) { o = o || {}; est.fal[f.t]++; v.caido = 0.7; f.tropeca = 0.2; B.voo = null; B.dono = null; const x = v.X, y = v.Y; B.x = x; B.y = y; op.som('apito'); if (o.fala !== 0) op.falar(op.Tf(TX.nFalta, f.nome, v.nome, op.T(o.mot || pk(MOT))), 'fa'); reg('foul', { t: f.t, x, y }); return [x, y]; }
    function cartao(f, k, seg) { f.car = { k, tm: 1.5, dois: seg ? 1 : 0 }; }

    // ============================================================================================ O VAR: a bola para, a tarja aparece, a linha é traçada, e sai a decisão com o motivo
    function rever(tx, dec, cor, o) { E = { k: 'var', tm: 0, dur: 2.1, dec, cor, fim: o.fim, falou: 0 }; tarja = { tx, tm: 9, cor: '#5ab0e8' }; linhaV = o.linha == null ? null : { x: o.linha, y: o.ly, x2: o.x2, y2: o.y2, bom: o.bom }; B.voo = null; op.som('var'); reg('var', { dec }); }

    // ============================================================================================ AS JOGADAS QUE A CONTA PEDIU
    const SOMA = (o) => { let s = 0; for (const k in o) s += o[k]; let r = rn() * s; for (const k in o) { r -= o[k]; if (r <= 0) return k; } return Object.keys(o)[0]; };
    function receber(ev) { for (const e of ev) fila.push(e); acum = 0; }
    function proxima() {
      const e = fila.shift(); if (!e) return; const t = e[1], a = deX(e[2]) || perto(meus(t), fx(t, 85), MEIO, (p) => !p.gk);
      if (e[0] === 'gol') { let as = e[3] ? deX(e[3]) : null; if (as === a) as = null; const alta = op.tat(t).com === 'pontas'; let tipo = as ? SOMA({ trama: 40, cruz: alta ? 42 : 24, prof: op.tat(t).com === 'contra' || op.tat(t).com === 'direto' ? 28 : 15, esc: 13, pen: 6 }) : SOMA({ longe: 32, reb: 22, ind: 12, falta: 13, pen: 17, esc: 6 }); if (as && as.gk && tipo !== 'prof') tipo = 'prof'; if (a.gk) tipo = 'pen'; if (e.tp) tipo = e.tp; meta = { k: 'gol', t, a, as, tipo, res: 'gol', n: Math.floor(ent(1, 4)), tm: 0 }; }
      else if (e[0] === 'chance') { const res = e.rs || SOMA({ def: 26, defE: 9, fora: 17, cima: 11, trave: 5, bloq: 7, bloqE: 7, anul: 5, falta: 7, esc: 7, pen: 1.3 }), tipo = { anul: 'prof', falta: 'falta', esc: 'esc', pen: 'pen' }[res] || SOMA({ trama: 34, cruz: 22, longe: 26, prof: 10, ind: 8 }), L = meus(t).filter((p) => p !== a && !p.gk && p.d < 0.99); meta = { k: 'ch', t, a, as: L.length ? pk(L) : null, tipo, res: res === 'falta' || res === 'esc' || res === 'pen' ? (sorte(0.5) ? 'def' : 'fora') : res, n: Math.floor(ent(1, 3)), tm: 0 }; }
      else if (e[0] === 'am' || e[0] === 'vm') meta = { k: e[0], t: rival(t), f: a, seg: e[0] === 'vm' && !!e[2].am, tm: 0 };
      else if (e[0] === 'les') meta = { k: 'les', t: 0, f: a, x: e[2], tm: 0 };
      else if (op.outro) op.outro(e);
    }
    const lugarF = (m) => { const y = MEIO + ent(-1, 1) * ({ cruz: 4, esc: 5, trama: 9, prof: 8, longe: 13, ind: 10, reb: 4 }[m.tipo] || 6); return [{ cruz: ent(96.5, 99.5), trama: ent(91, 95), prof: ent(90, 95), longe: ent(77, 82), ind: ent(91, 94), reb: ent(97, 99.5) }[m.tipo] || 93, y]; };
    const corre = (p, c, v) => { const [x, y] = [fx(meta.t, c[0]), fy(meta.t, c[1])]; p.esp = { x, y, v: v || 24 }; }, chegou = (p) => !p.esp || hip(p.X - p.esp.x, p.Y - p.esp.y) < 3.2;
    // o dono da bola age pela jogada pedida
    function agirMeta(d) {
      const m = meta, t = m.t; if (m.k === 'les') { lesao(m); return; }
      if (d.t !== t) { if (m.et == null) { m.et = -1; if (sorte(0.45) && fx(d.t, d.X) < 80) { const c = companheiro(d); if (c) { passe(d, c); return; } } } tomar(t); return; }   // primeiro, o time certo toma a bola
      if (m.k === 'am' || m.k === 'vm') { cartaoMeta(d, m); return; }
      const bx = fx(t, B.x), a = m.a, as = m.as;
      if (m.tipo === 'pen' || m.tipo === 'falta') { paradaMeta(d, m, bx); return; } if (m.tipo === 'esc') { escMeta(d, m, bx); return; }
      const av = m.av || (m.av = { cruz: 62, trama: 58, prof: 44, longe: 58, ind: 56, reb: 70 }[m.tipo] || 58);
      if (d !== a || m.tipo === 'reb') if ((m.n > 0 || bx < av) && (m.pas = (m.pas || 0) + 1) < 8 && !(as && d === as && bx > av)) { m.n--; const c = companheiro(d, { menos: [a].concat(m.n > 0 && as ? [as] : []), kp: 0.75, max: 46 }); if (c) { passe(d, c, { v: 60 }); return; } }
      if (!m.pronto) {                                                     // os dois correm para os seus lugares
        m.pronto = 1; m.lf = lugarF(m); if (m.res === 'anul') m.lf = [Math.min(97, linhaDe(t) + 3.4), m.lf[1]]; const lado = m.lf[1] < MEIO ? (sorte(0.7) ? -1 : 1) : sorte(0.7) ? 1 : -1, foco = op.tat(t).foco, ld = foco === 'e' ? -1 : foco === 'd' ? 1 : lado;
        if (as) corre(as, m.tipo === 'cruz' ? [ent(93, 99), MEIO + ld * ent(23, 28)] : m.tipo === 'prof' ? [clamp(bx + 5, 58, 76), MEIO + ent(-12, 12)] : [ent(81, 86), clamp(m.lf[1] - Math.sign(m.lf[1] - MEIO || 1) * ent(9, 15), 12, 56)], 27);
        if (m.tipo === 'prof' && m.res !== 'anul') a.esp = { x: fx(t, Math.min(linhaDe(t) - 1.2, m.lf[0])), y: fy(t, m.lf[1] + ent(-4, 4)), v: 27 }; else if (m.tipo === 'ind') corre(a, [ent(66, 72), m.lf[1] + ent(-9, 9)], 27); else corre(a, m.lf, 26);
      }
      m.es = (m.es || 0) + 1;
      if (as && d !== as && d !== a) { if (chegou(as) || m.es > 9) { passe(d, as, { v: 60, alto: dp(d, as) > 28 ? 7 : 0 }); return; } tAg = 0.09; return; }
      if (m.tipo === 'reb') { if (d === a) { const c = companheiro(d, { menos: [a] }); if (c && !m.rb) { passe(d, c); return; } } if (chegou(a) || m.es > 9) { m.rb = 1; const gk = meus(rival(t)).find((p) => p.gk), y = fy(t, MEIO + ent(-2, 2)); if (gk) gk.esp = { x: fx(t, 103.6), y, v: 30 }; voa(d, { x: fx(t, 102.4), y, v: 62, fim: () => { B.x = fx(t, 102.4); B.y = y; voa(null, { p: a, v: 34, fim: () => { dar(a); tAg = 0.12; m.tipo = 'reb2'; } }); } }); return; } tAg = 0.09; return; }
      if (d !== a) {
        if (!as || d === as) { if (m.tipo === 'prof') { if (m.res === 'anul') { if (!chegou(a) && m.es < 12) { tAg = 0.08; return; } m.li = linhaDe(t); m.ap = [a.X, a.Y]; } else corre(a, m.lf, 30); const px = fx(t, m.lf[0]), py = fy(t, m.lf[1]); if (m.k === 'gol') { m.li = linhaDe(t); m.ap = [a.X, a.Y]; } if (m.res === 'anul') { passe(d, a, { v: 62 }); return; } est.pas[t]++; voa(d, { x: px, y: py, v: 44, alto: sorte(0.4) ? 6 : 0, fim: () => { a.X = B.x; a.Y = B.y; dar(a); tAg = 0.16; } }); return; }
          if (chegou(a) || m.es > 10) { m.li = linhaDe(t); m.ap = [a.X, a.Y]; passe(d, a, { v: m.tipo === 'cruz' ? 46 : 60, alto: m.tipo === 'cruz' ? 8 : 0 }); return; } tAg = 0.08; return; }
      }
      if (m.tipo === 'ind' && !m.dr) { m.dr = 1; corre(a, m.lf, 21); tAg = 0.62; const q = perto(meus(rival(t)), a.X, a.Y, (p) => !p.gk); if (q) q.tropeca = 0.45; return; }
      if (m.tipo !== 'cruz' && m.tipo !== 'reb2' && !chegou(a) && (m.ch = (m.ch || 0) + 1) < 7) { tAg = 0.09; return; }
      chutar(a, m.res, m.tipo === 'cruz' || m.tipo === 'escC');
    }
    function chutar(a, res, cab) {
      const m = meta, t = m.t, gk = meus(rival(t)).find((p) => p.gk), ld = sorte(0.5) ? 1 : -1, F = (x, y) => [fx(t, x), fy(t, y)]; let c, v = cab ? 52 : 78, alto = cab ? 1.5 : m.tipo === 'falta' ? 5 : 1; est.fin[t]++; m.chutou = 1; a.esp = null; if (m.k === 'gol') m.li = m.li || null; op.som('chute');
      const mergulha = (y, at) => { if (gk) { const g = F(103.9, clamp(y, MEIO - 4.4, MEIO + 4.4)); gk.esp = { x: g[0], y: g[1], v: at ? 34 : 13 }; gk.preso = 0; } }, solta = () => { if (gk) gk.esp = null; };
      if (res === 'gol' || res === 'anul') { const y = MEIO + ld * ent(1.4, 3.1); c = F(107, y); mergulha(sorte(0.5) ? MEIO - ld * 2.5 : y - ld * 2.6, 0); voa(a, { x: c[0], y: c[1], v, alto, fim: () => { solta(); B.x = c[0]; B.y = c[1]; if (res === 'gol') entrou(a, m); else anulado(a, m); } }); return; }
      if (res === 'def' || res === 'defE') { const y = MEIO + ld * ent(0, 3), e = res === 'defE'; c = F(103.6, y); mergulha(y, 1); voa(a, { x: c[0], y: c[1], v, alto, fim: () => { solta(); if (gk) { gk.X = c[0]; gk.Y = c[1]; } B.x = c[0]; B.y = c[1]; if (e) { const f = F(CX + 1, MEIO + ld * ent(7, 13)); fimCh(a, m, 'defE'); voa(gk, { x: f[0], y: f[1], v: 40, fim: () => parar('esc', t, fx(t, CX), fy(t, ld > 0 ? CY : 0)) }); } else { fimCh(a, m, 'def'); dar(gk || perto(meus(rival(t)), B.x, B.y)); tAg = 0.75; } } }); return; }
      if (res === 'trave') { const y = MEIO + ld * TRAVE; c = F(CX, y); mergulha(MEIO + ld * 1.6, 0); voa(a, { x: c[0], y: c[1], v, alto, fim: () => { solta(); B.x = c[0]; B.y = c[1]; op.som('trave'); fimCh(a, m, 'trave'); const z = perto(meus(rival(t)), fx(t, 94), fy(t, MEIO + ld * 9), (p) => !p.gk); voa(null, { p: z, v: 34, fim: () => dar(z) }); } }); return; }
      if (res === 'bloq' || res === 'bloqE') { const z = perto(meus(rival(t)), a.X + (fx(t, CX) - a.X) * 0.3, a.Y + (MEIO - a.Y) * 0.3, (p) => !p.gk), gx = fx(t, CX) - a.X, gy = MEIO - a.Y, d = hip(gx, gy) || 1; c = [a.X + gx / d * 5, a.Y + gy / d * 5]; if (z) z.esp = { x: c[0], y: c[1], v: 46 }; voa(a, { x: c[0], y: c[1], v, fim: () => { if (z) { z.esp = null; } B.x = c[0]; B.y = c[1]; fimCh(a, m, res); if (res === 'bloqE') { const f = F(CX + 1, MEIO + ld * ent(9, 18)); voa(z, { x: f[0], y: f[1], v: 40, alto: 4, fim: () => parar('esc', t, fx(t, CX), fy(t, ld > 0 ? CY : 0)) }); } else { const q = perto(meus(rival(t)), B.x + (t ? 10 : -10), B.y, (p) => !p.gk && p !== z) || z; voa(z, { p: q, v: 38, fim: () => dar(q) }); } } }); return; }
      const y = MEIO + ld * (res === 'cima' ? ent(0.5, 3) : ent(5, 9)); c = F(CX + 3.4, y); mergulha(MEIO + ld * 2, 0); voa(a, { x: c[0], y: c[1], v, alto: res === 'cima' ? 8 : alto, fim: () => { solta(); fimCh(a, m, res); parar('meta', rival(t), fx(t, CX - 5.5), fy(t, MEIO + ld * 6)); } });
    }
    const frase = (L, re, ...a) => { let U = L.filter((x) => typeof x === 'string'); const r = L.find((x) => x instanceof RegExp); if (r && op.frases) U = U.concat(op.frases('chance', r)); return op.Tf(pk(U), ...a); };
    function fimCh(a, m, res) { const k = m.tipo === 'pen' ? (res === 'def' ? 'pD' : 'pF') : m.tipo === 'falta' ? (res === 'def' ? 'fD' : 'fF') : m.tipo === 'escC' ? (res === 'def' ? 'eD' : 'eF') : res; op.falar(frase(CHS[k] || CHS.fora, 0, a.nome, op.time(m.t), ''), m.t ? 'ch' : 'cn'); reg('ch', { t: m.t, res, tipo: m.tipo, bx: B.x, a: a.nome }); meta = null; for (const p of P) p.esp = null; op.mudou(); }
    // a bola entrou
    function entrou(a, m) {
      const t = m.t, tipo = m.tipo === 'escC' ? (m.as ? 'esc' : 'escS') : m.tipo === 'reb2' ? 'reb' : m.tipo, sem = !m.as, rv = op.temVar && m.li != null && (tipo === 'prof' || tipo === 'trama' || tipo === 'cruz') && sorte(tipo === 'prof' ? 0.4 : 0.14); clarao = 0.9; rotulo(TX.gol, fx(t, 92), MEIO, 1.3, '#ffe08a'); est.pl[t]++; op.gol(t); reg('gol', { t, tipo, bx: B.x, a: a.nome, as: m.as && m.as.nome, de: B.de && B.de.nome });
      op.falar(frase(GOLS[tipo === 'trama' && sem ? 'ind' : tipo] || GOLS.ind, 0, a.nome, op.time(t), m.as ? m.as.nome : ''), t ? 'gc' : 'gp'); meta = null; op.mudou();
      const festa = () => { for (const p of P) p.esp = null; const c = [fx(t, 100), a.Y < MEIO ? 5 : CY - 5], pos = new Map([[a, c]]); meus(t).filter((p) => p !== a && !p.gk).sort((p, q) => dp(p, a) - dp(q, a)).slice(0, 5).forEach((p, i) => { const g = i / 5 * 6.283; pos.set(p, [clamp(c[0] + Math.cos(g) * sep * 1.35, 1, CX - 1), clamp(c[1] + Math.sin(g) * sep * 1.35, 1, CY - 1)]); }); E = { k: 'festa', tm: 0, dur: 1.25, pos, fim: () => parar('saida', rival(t), CX / 2, MEIO) }; };
      if (rv) { E = { k: 'festa', tm: 0, dur: 0.5, pos: new Map(), fim: () => rever(TX.varG, TX.vOk, '#6cc84a', { linha: Math.max(fx(t, m.li), 0), ly: m.ap[1], x2: m.ap[0], bom: 1, fim: () => { op.falar(op.Tf(TX.nOk, a.nome), 'va'); festa(); } }) }; } else festa();
    }
    function anulado(a, m) {                                               // a bola entrou, mas não valeu: com VAR, o placar sobe e volta; sem VAR, a bandeira já estava levantada
      const t = m.t, lin = fx(t, m.li == null ? fx(t, a.X) : m.li), ap = m.ap || [a.X, a.Y], volta = (tx) => { op.falar(op.Tf(tx, a.nome), 'va'); reg('anul', { t, bx: B.x, a: a.nome }); meta = null; est.imp[t]++; op.mudou(); parar('falta', rival(t), clamp(ap[0], 3, CX - 3), clamp(ap[1], 3, CY - 3), { rot: TX.imp }); };
      if (op.temVar) { clarao = 0.5; prov = t + 1; est.pl[t]++; op.mudou(); rotulo(TX.gol, fx(t, 92), MEIO, 0.8); E = { k: 'festa', tm: 0, dur: 0.75, pos: new Map(), fim: () => rever(TX.varG, TX.vNao, '#e8583a', { linha: lin, ly: ap[1], x2: ap[0], bom: 0, fim: () => { est.pl[t]--; prov = 0; volta(CHS.aV[0]); } }) }; } else { bandeira = { t, tm: 1.6, x: ap[0] }; op.som('apito'); volta(CHS.aB[0]); }
    }
    let bandeira = null;
    // o gol (ou a chance) que nasce de um pênalti ou de uma falta perto da área: a falta acontece primeiro
    function paradaMeta(d, m, bx) {
      const t = m.t, pen = m.tipo === 'pen', a = m.a; m.es = (m.es || 0) + 1; let v = m.as && !m.as.gk && m.as !== a ? m.as : null;
      if (bx < 60 && m.es < 6) { const c = companheiro(d, { kp: 0.8, max: 48, menos: [a] }); if (c) { passe(d, c, { v: 60 }); return; } } if (!v) v = d;
      if (!m.pronto) { m.pronto = 1; corre(v, pen ? [ent(93, 97), MEIO + ent(-9, 9)] : [ent(78, 84), MEIO + ent(-13, 13)], 27); }
      if (d !== v) { if (chegou(v) || m.es > 14) { passe(d, v, { v: 60 }); return; } tAg = 0.08; return; } if (!chegou(v) && m.es < 22) { tAg = 0.08; return; }
      const z = perto(meus(rival(t)), v.X, v.Y, (p) => !p.gk) || meus(rival(t))[0]; if (dp(z, v) > sep * 1.4 && (m.ez = (m.ez || 0) + 1) < 7) { z.esp = { x: v.X, y: v.Y, v: 34 }; tAg = 0.07; return; }
      const chuta = () => (q) => { q.X = B.x - (t ? -1 : 1); q.Y = B.y; chutar(q, m.res === 'def' || m.res === 'gol' ? m.res : 'fora', false); }; z.esp = null; v.esp = null;
      if (pen) {
        const mao = sorte(0.28), marca = () => { op.falar(op.Tf(mao ? TX.nMao : TX.nPen, op.time(t), v.nome), 'pe'); parar('pen', t, fx(t, CX - 11), MEIO, { quem: a, fim: chuta() }); }; fazFalta(z, v, { fala: 0 }); reg('pen', { t }); if (op.temVar && sorte(mao ? 0.8 : 0.35)) rever(TX.varP, TX.vPen, '#f2c230', { fim: marca }); else marca(); return;
      }
      const [x, y] = fazFalta(z, v, {}); parar('falta', t, x, y, { quem: a, barreira: 1, tm: 1.15, fim: chuta() });
    }
    // o gol (ou a chance) que nasce de um escanteio: a zaga corta para fora, e a cobrança vai na cabeça de quem finaliza
    function escMeta(d, m, bx) {
      const t = m.t; m.es = (m.es || 0) + 1; if (bx < 70 && m.es < 6) { const c = companheiro(d, { kp: 0.8, max: 48 }); if (c) { passe(d, c, { v: 60 }); return; } } const ld = B.y < MEIO ? -1 : 1, z = perto(meus(rival(t)), fx(t, 97), MEIO + ld * 9, (p) => !p.gk), sai = () => parar('esc', t, fx(t, CX), ld > 0 ? CY : 0, { quem: m.as && !m.as.gk && m.as !== m.a ? m.as : null, menos: m.a, a: m.a, fim: (q) => { m.tipo = 'escC'; passe(q, m.a, { v: 44, alto: 9, fim: () => { dar(m.a); chutar(m.a, m.res === 'def' || m.res === 'gol' ? m.res : 'fora', true); } }); } });
      voa(d, { p: z, v: 48, alto: 6, fim: () => { B.x = z.X; B.y = z.Y; voa(z, { x: fx(t, CX + 1.5), y: MEIO + ld * ent(10, 20), v: 42, alto: 4, fim: sai }); } });
    }
    function cartaoMeta(d, m) {                                            // f chega em quem está com a bola, faz a falta e leva o cartão
      const f = m.f; m.es = (m.es || 0) + 1; if (!f || f.sai) { meta = null; return; } if ((naArea(d.t, d.X, d.Y) || fx(d.t, d.X) < 8 || d.gk) && m.es < 5) { const c = companheiro(d, { kp: -0.5 }); if (c) { passe(d, c); return; } }
      if (dp(f, d) > sep * 1.35 && m.es < 16) { const c = m.es < 4 && dp(f, d) > 22 && perto(meus(d.t), f.X, f.Y, (p) => p !== d && !p.gk && !naArea(d.t, p.X, p.Y)); if (c && dp(c, f) < dp(d, f) - 6) { passe(d, c); return; } f.esp = { x: d.X, y: d.Y, v: 34 }; tAg = 0.07; return; }
      f.esp = null; const vm = m.k === 'vm', mot = op.T(vm && !m.seg ? pk(MOTV) : pk(MOTA)), [x, y] = fazFalta(f, d, { fala: 0 }), t = d.t, fim = () => { cartao(f, m.k, m.seg); op.falar(op.Tf(vm ? (m.seg ? TX.nVm2 : TX.nVm) : TX.nAm, f.nome, mot), m.k); op.som(vm ? 'vermelho' : 'amarelo'); reg(m.k, { t: f.t, a: f.nome }); meta = null; const bx = naArea(t, x, y) ? fx(t, CX - 17.5) : x; parar('falta', t, bx, y, { tm: vm ? 1.5 : 1.05 }); if (vm) { f.preso = 0; setSai(f, 0.8); } };
      if (vm && !m.seg && op.temVar && sorte(0.45)) rever(TX.varV, TX.vVer, '#e8583a', { fim }); else fim();
    }
    const saidas = []; const setSai = (p, tm) => saidas.push({ p, tm });
    function lesao(m) {                                                    // alguém sente: o jogo para, o médico entra e a tela das trocas abre (quem abre é o mestreJogo.js)
      const p = m.f; meta = null; if (!p || p.sai) { espera = Promise.resolve(op.lesao(m.x)); return; } p.caido = 99; op.som('apito'); rotulo(TX.les, p.X, p.Y, 1.3, '#ff8a7a'); reg('les', { a: p.nome }); const t = posse, x = clamp(p.X, 4, CX - 4), y = clamp(p.Y, 4, CY - 4); p.cruz = 1; B.dono = null; B.voo = null;
      E = { k: 'festa', tm: 0, dur: 1.2, pos: new Map(P.map((q) => [q, [q.X, q.Y]])), fim: () => { E = { k: 'espera', tm: 0, pos: E.pos }; espera = Promise.resolve(op.lesao(m.x)).then(() => { p.caido = 0; p.cruz = 0; sincronizar(); parar('chao', t, x, y, { rot: '' }); }); } };
    }

    // ============================================================================================ A BOLA ROLANDO, sem nada pedido: passes, conduções, disputas, laterais, faltas, escanteios e impedimentos
    function agir() {
      const d = B.dono, t = d.t; if (meta) { agirMeta(d); return; } const bx = fx(t, d.X), by = d.Y, adv = meus(rival(t)), z = perto(adv, d.X, d.Y, (p) => !p.gk), soma = tempo[0] + tempo[1], c = op.conta(), al = (t ? 100 - c.pos : c.pos) / 100, ag = soma > 1 ? tempo[t] / soma : al;
      let pp = (d.gk ? 0.02 : 0.13) + (bx > 66 ? 0.09 : 0) + (bx > 84 ? 0.3 : 0); pp *= clamp(1 + (ag - al) * 15, 0.25, 3); if (E.novo) { pp *= 0.4; }
      if (sorte(pp)) {
        const beira = by < 17 || by > CY - 17; if (beira && sorte(0.55)) { const t2 = sorte(0.35) ? t : rival(t), y = by < MEIO ? 0 : CY, x = clamp(d.X + (t ? -1 : 1) * ent(2, 12), 3, CX - 3); voa(d, { x, y: y ? CY + 1.4 : -1.4, v: 40, fim: () => parar('lat', t2, x, y) }); return; }
        if (z && dp(z, d) < 9 && !d.gk && !naArea(t, d.X, d.Y) && sorte(0.5)) { const [x, y] = fazFalta(z, d); parar('falta', t, x, y); return; }
        if (op.temVar && naArea(t, d.X, d.Y) && z && !d.gk && sorte(0.035)) { d.caido = 0.6; B.dono = null; rever(TX.varP, TX.vSem, '#c2d2e6', { fim: () => { op.falar(op.Tf(TX.nSemP, d.nome), 'va'); parar('chao', rival(t), fx(t, 92), fy(t, MEIO), { rot: '' }); } }); return; }
        if (bx > 72 && sorte(0.66)) { const ld = by < MEIO ? -1 : 1; if (z && sorte(0.62)) { voa(d, { p: z, v: 46, alto: 5, fim: () => { B.x = z.X; B.y = z.Y; voa(z, { x: fx(t, CX + 1.4), y: MEIO + ld * ent(9, 22), v: 42, alto: 4, fim: () => parar('esc', t, fx(t, CX), ld > 0 ? CY : 0) }); } }); return; } const gk = adv.find((p) => p.gk); if (gk && sorte(0.55)) { voa(d, { p: gk, v: 46, alto: 6, fim: () => { dar(gk); tAg = 0.6; } }); return; } if (sorte(0.5)) { voa(d, { x: fx(t, CX + 1.6), y: MEIO + ld * ent(8, 24), v: 50, fim: () => parar('meta', rival(t), fx(t, CX - 5.5), fy(t, MEIO + 5)) }); return; } }
        if (bx > 48 && bx < 84 && sorte(0.24)) { const a = meus(t).filter((p) => p.d > 0.6 && p !== d && !p.gk).sort((p, q) => fx(t, q.X) - fx(t, p.X))[0]; if (a) { const lin = linhaDe(t); a.X = fx(t, Math.min(CX - 4, lin + 1.8)); passe(d, a, { v: 50, fim: () => { const x = a.X, y = a.Y; est.imp[t]++; bandeira = { t, tm: 1.3, x }; op.som('apito'); op.falar(op.Tf(TX.nImp, a.nome), 'im'); linhaV = { x: fx(t, lin), y, x2: x, bom: 0, tm: 1.1 }; parar('falta', rival(t), clamp(x, 3, CX - 3), clamp(y, 3, CY - 3), { rot: TX.imp }); } }); return; } }
        tomar(rival(t), sorte(0.5) ? 'corta' : ''); return;
      }
      if (!d.gk && bx < 82 && sorte(0.2)) { tAg = ent(0.25, 0.5); return; }   // conduz mais um pouco
      const q = companheiro(d, bx > 86 ? { kp: -0.4 } : d.gk ? { max: 50 } : {}); if (q) passe(d, q, { alto: dp(d, q) > 27 ? 7 : 0 }); else { tAg = 0.2; if (sorte(0.3)) tomar(rival(t)); }
    }

    // ============================================================================================ A DISPUTA DE PÊNALTIS: a sequência é a que o núcleo sorteou (Q.pen.seq)
    function disputa(seq, nomes) { return new Promise((ok) => { dis = { seq, nomes, i: 0, tm: 0, pl: [0, 0], ok, fase: 0, res: [[], []] }; meta = null; fila = []; tarja = null; linhaV = null; armaPen(); }); }
    function armaPen() { const [t] = dis.seq[dis.i]; for (const p of P) { p.esp = null; p.caido = 0; } B.voo = null; B.dono = null; B.x = CX - 11; B.y = MEIO; posse = t; const n = dis.nomes(t, dis.i >> 1), L = meus(t), q = L.find((p) => p.nome === n) || L[(dis.i >> 1) % L.length], gk = meus(rival(t)).find((p) => p.gk), pos = new Map(); let a = 0, b = 0; for (const p of P) { if (p === q || p === gk) continue; if (p.t) pos.set(p, [50 - Math.floor(b / 5) * sep * 1.2, 38 + (b++ % 5) * sep * 1.08]); else pos.set(p, [50 - Math.floor(a / 5) * sep * 1.2, 3 + (a++ % 5) * sep * 1.08]); } pos.set(q, [CX - 14.5, MEIO - 1]); if (gk) pos.set(gk, [104.2, MEIO]); E = { k: 'dis', tm: 0, pos, q, gk }; dis.fase = 0; dis.tm = 0; dis.q = q; }
    function tickDis(dt) {
      dis.tm += dt; const [t, ok] = dis.seq[dis.i]; if (dis.fase === 0 && dis.tm > (dis.i ? 0.85 : 1.5)) { dis.fase = 1; const ld = sorte(0.5) ? 1 : -1, y = MEIO + ld * (ok ? ent(1.5, 3.1) : sorte(0.6) ? ent(1, 2.8) : ent(4.6, 6.5)), pega = !ok && Math.abs(y - MEIO) < 3.5, g = E.gk; if (g) { const gy = ok ? MEIO - ld * 2.6 : pega ? y : MEIO - ld * 2; g.esp = { x: 104, y: gy, v: 30 }; E.pos.delete(g); } op.som('chute'); voa(E.q, { x: pega ? 103.6 : 107, y, v: 70, alto: 1, fim: () => { B.x = pega ? 103.6 : 107; B.y = y; dis.fase = 2; dis.tm = 0; dis.res[t].push(ok); if (ok) { dis.pl[t]++; op.gol(t); } op.falar(op.Tf(ok ? TX.tP : TX.tN, dis.q.nome), ok ? (t ? 'gc' : 'gp') : t ? 'cn' : 'ch'); op.mudou(); } }); }
      else if (dis.fase === 2 && dis.tm > 0.7) { dis.i++; if (dis.i >= dis.seq.length) { const o = dis.ok; dis.fim = 1; dis.fase = 3; o(); } else armaPen(); }
    }

    // ============================================================================================ O TEMPO
    function passo(dt) {
      tGeral += dt; if (rot && (rot.tm -= dt) <= 0) rot = null; if (clarao > 0) clarao -= dt; if (bandeira && (bandeira.tm -= dt) <= 0) bandeira = null; if (linhaV && linhaV.tm != null && (linhaV.tm -= dt) <= 0) linhaV = null; for (const p of P) if (p.car && (p.car.tm -= dt) <= 0) p.car = null; for (let i = saidas.length - 1; i >= 0; i--) if ((saidas[i].tm -= dt) <= 0) { sair(saidas[i].p); saidas.splice(i, 1); arruma(); }
      if (B.voo) { const v = B.voo; v.t += dt; const k = Math.min(1, v.t / v.dur); if (v.p) { v.x = v.p.X; v.y = v.p.Y; } B.x = v.x0 + (v.x - v.x0) * k; B.y = v.y0 + (v.y - v.y0) * k; B.z = v.alto * 4 * k * (1 - k); B.rastro.push([B.x, B.y, B.z]); if (B.rastro.length > 9) B.rastro.shift(); if (k >= 1) { const f = v.fim; B.voo = null; B.z = 0; if (f) f(); } } else if (B.dono) { const p = B.dono, ld = p.t ? -1 : 1; B.x = p.X + ld * sep * 0.42; B.y = p.Y + sep * 0.12; if (B.rastro.length) B.rastro.shift(); }
      if (dis) { if (dis.fase < 3) tickDis(dt); andar(dt); return; }
      if (E.k === 'rola') {
        tempo[posse] += dt; acum += dt; if (meta) { meta.tm += dt; if (meta.tm > 9 && !meta.chutou) forcar(); } if (B.dono) { tAg -= dt; if (tAg <= 0) { if (!meta && fila.length) proxima(); if (B.dono) { tAg = ent(0.2, 0.44) / ritmo(B.dono.t); agir(); } } } else if (!B.voo) dar(perto(P.filter((p) => !p.sai && !p.gk), B.x, B.y) || P[0]);
      } else if (E.k === 'parada') { E.tm += dt; acum += dt; const q = E.q, a = q && E.pos.get(q), ch = !q || q.sai || !a || hip(q.X - a[0], q.Y - a[1]) < 2.2; if (E.tm >= E.dur && (ch || E.tm > E.dur + 1.1)) cobrar(); }
      else if (E.k === 'festa') { E.tm += dt; if (E.tm >= E.dur) { const f = E.fim; f(); } }
      else if (E.k === 'var') { E.tm += dt; if (!E.falou && E.tm > E.dur * 0.62) { E.falou = 1; tarja = { tx: E.dec, tm: 9, cor: E.cor }; } if (E.tm >= E.dur) { const f = E.fim; tarja = null; linhaV = null; E = { k: 'rola', tm: 0 }; f(); } }
      andar(dt);
    }
    // a jogada demorou demais (alguém ficou preso): vai direto para o fim dela, com as mesmas pessoas
    function forcar() { const m = meta; reg('forcou', { q: m.k, tipo: m.tipo }); if (m.k === 'les') { lesao(m); return; } if (m.k === 'am' || m.k === 'vm') { const d = B.dono && B.dono.t === m.t ? B.dono : perto(meus(m.t), m.f.X, m.f.Y, (p) => !p.gk); dar(d); m.es = 99; cartaoMeta(d, m); return; } m.tm = 0; m.as = m.as && m.as.sai ? null : m.as; const c = lugarF(m); m.a.X = fx(m.t, c[0]); m.a.Y = fy(m.t, c[1]); dar(m.a); m.tipo = m.tipo === 'pen' || m.tipo === 'falta' || m.tipo === 'esc' ? 'trama' : m.tipo === 'reb' ? 'reb2' : m.tipo; chutar(m.a, m.res, false); }
    function tick(dt) { let r = dt; while (r > 1e-4) { const h = Math.min(1 / 40, r); passo(h); r -= h; } }
    const pronto = (dur) => !dis && acum >= dur && !meta && !fila.length && !espera2() && (E.k === 'rola' || E.k === 'parada') && !saidas.length, espera2 = () => E.k === 'espera';
    const posseP = () => { const s = tempo[0] + tempo[1], c = op.conta().pos; return s < 3 ? c : 100 * tempo[0] / s; };

    // ============================================================================================ O DESENHO
    function desenhar(g, w, h, terra) {
      const mx = Math.max(11, w * 0.026), my = 7, kx = (w - mx * 2) / CX, ky = (h - my * 2) / CY, PX = (x) => mx + x * kx, PY = (y) => my + y * ky, tam = clamp(Math.min(kx * 3.7, ky * 5.2), 11, 16), r = tam / 2; sep = Math.max(tam + 2.5, 13) / Math.min(kx, ky); sep = Math.min(sep, 6.2); const F0 = op.fonte || 'sans-serif';
      for (let i = 0; i < 10; i++) { g.fillStyle = terra ? (i % 2 ? '#a18050' : '#977445') : i % 2 ? '#2f7d32' : '#2a722e'; g.fillRect(Math.floor(i * w / 10), 0, Math.ceil(w / 10) + 1, h); }
      const R4 = (x, y, a, b) => g.strokeRect(PX(x), PY(y), a * kx, b * ky), arco = (x, y, rr, a, b) => { g.beginPath(); g.ellipse(PX(x), PY(y), rr * kx, rr * ky, 0, a, b); g.stroke(); }; g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = 1.5; R4(0, 0, CX, CY); g.beginPath(); g.moveTo(PX(CX / 2), PY(0)); g.lineTo(PX(CX / 2), PY(CY)); g.stroke(); arco(CX / 2, MEIO, 9.15, 0, 6.3); R4(0, MEIO - 20.16, 16.5, 40.32); R4(CX - 16.5, MEIO - 20.16, 16.5, 40.32); R4(0, MEIO - 9.16, 5.5, 18.32); R4(CX - 5.5, MEIO - 9.16, 5.5, 18.32); arco(11, MEIO, 9.15, -0.93, 0.93); arco(CX - 11, MEIO, 9.15, 3.14 - 0.93, 3.14 + 0.93); g.fillStyle = 'rgba(255,255,255,.8)'; for (const x of [11, CX / 2, CX - 11]) g.fillRect(PX(x) - 1.5, PY(MEIO) - 1.5, 3, 3);
      for (const q of [0, 1]) { const x0 = q ? PX(CX) : PX(0) - mx + 3, lw = mx - 3, y0 = PY(MEIO - TRAVE), lh = TRAVE * 2 * ky; g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x0, y0, lw, lh); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.7; g.beginPath(); for (let k = 1; k < 5; k++) { g.moveTo(x0, y0 + lh * k / 5); g.lineTo(x0 + lw, y0 + lh * k / 5); } g.stroke(); g.fillStyle = op.cor[q]; g.fillRect(q ? x0 + lw - 2 : x0, y0, 2, lh); g.fillStyle = '#fff'; g.fillRect(q ? x0 - 1.5 : x0 + lw - 1.5, y0 - 2, 3, 4); g.fillRect(q ? x0 - 1.5 : x0 + lw - 1.5, y0 + lh - 2, 3, 4); }   // o fundo da rede tem a cor de quem defende aquele gol
      if (linhaV) { g.fillStyle = 'rgba(90,176,232,.9)'; g.fillRect(PX(linhaV.x) - 1, PY(0), 2, CY * ky); if (linhaV.x2 != null) { g.fillStyle = linhaV.bom ? '#6cc84a' : '#e8583a'; g.fillRect(PX(linhaV.x2) - 1, PY(0), 2, CY * ky); } }
      // os bandeirinhas e o árbitro
      const jz = (x, y, c) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 3, y + 3, 7, 2); g.fillStyle = '#12080a'; g.fillRect(x - 4, y - 4, 8, 8); g.fillStyle = c; g.fillRect(x - 3, y - 3, 6, 6); }; const l0 = linhaDe(0), l1 = CX - linhaDe(1), bx0 = PX(clamp(l0, 52, CX)), bx1 = PX(clamp(l1, 0, 53)); jz(bx0, h - 4, '#f2c230'); jz(bx1, 4, '#f2c230'); if (bandeira) { const x = PX(bandeira.x), y = bandeira.t ? 4 : h - 4; g.fillStyle = '#ff7a2a'; g.fillRect(x - 1, bandeira.t ? y : y - 15, 2, 14); g.fillStyle = '#ffe14a'; g.fillRect(x + 1, bandeira.t ? y + 7 : y - 15, 8, 6); }
      jz(PX(juiz.X), PY(juiz.Y), '#1a1a1e'); g.fillStyle = '#ffe14a'; g.fillRect(PX(juiz.X) - 1, PY(juiz.Y) - 1, 2, 2);
      if (B.rastro.length > 1) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.6; g.beginPath(); B.rastro.forEach((q, i) => { const x = PX(q[0]), y = PY(q[1]) - q[2] * 1.4; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); }
      const O = P.slice().sort((a, b) => a.Y - b.Y), dono = B.dono || (B.voo && B.voo.p) || (E.k === 'parada' && E.q) || null;
      for (const p of O) {
        const x = PX(p.X), y = PY(p.Y) - (p.chute > 0 ? 1.5 : 0), c = p.gk ? op.corG[p.t] : op.cor[p.t], c2 = op.cor2[p.t], bo = claroDe(c) < 0.42 ? '#f4f4f0' : '#12080a'; g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(x - r + 1, y + r - 2, tam - 2, 4); if (p === B.dono || E.k === 'parada' && p === E.q) { g.fillStyle = '#ffe14a'; if (p.t) { g.beginPath(); g.arc(x, y, r + 2.4, 0, 7); g.fill(); } else g.fillRect(x - r - 2, y - r - 2, tam + 4, tam + 4); }
        if (p.t) { g.fillStyle = bo; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r - 1.8, 0, 7); g.fill(); g.fillStyle = c2; g.fillRect(x - r * 0.42, y - 1.2, r * 0.84, 2.4); } else { g.fillStyle = bo; g.fillRect(x - r, y - r, tam, tam); g.fillStyle = c; g.fillRect(x - r + 2, y - r + 2, tam - 4, tam - 4); g.fillStyle = c2; g.fillRect(x - r + 2, y - r + 2, tam - 4, 2.4); }
        if (p.caido > 0) { g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.moveTo(x + 3, y - 3); g.lineTo(x - 3, y + 3); g.stroke(); } if (p.cruz) { g.fillStyle = '#fff'; g.fillRect(x - 5, y - r - 13, 10, 10); g.fillStyle = '#d8322a'; g.fillRect(x - 1.2, y - r - 12, 2.4, 8); g.fillRect(x - 4, y - r - 9.2, 8, 2.4); }
      }
      // os nomes por cima de todos: os meus sempre; do outro time, só quem está com a bola. Quem tem a bola aparece em amarelo
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const N = []; for (const p of O) { if (p.sai || p.t && p !== dono) continue; const x = PX(p.X), y0 = PY(p.Y) + r + 9, me = p === dono; g.font = '700 ' + (me ? 10.5 : 9) + 'px ' + F0; const lw = g.measureText(p.curto).width, x1 = clamp(x, lw / 2 + 3, w - lw / 2 - 3); let y = Math.min(y0, h - 3); if (!me && N.some((q) => Math.abs(q[0] - x1) < (q[2] + lw) / 2 && Math.abs(q[1] - y) < 8)) { y = PY(p.Y) - r - 4; if (N.some((q) => Math.abs(q[0] - x1) < (q[2] + lw) / 2 && Math.abs(q[1] - y) < 8)) continue; } N.push([x1, y, lw]); g.lineWidth = 2.6; g.strokeStyle = 'rgba(0,0,0,.85)'; g.strokeText(p.curto, x1, y); g.fillStyle = me ? '#ffe14a' : '#fff'; g.fillText(p.curto, x1, y); if (!p.t && p.x.cd < 60) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - 8, PY(p.Y) - r - 5, 16, 3.5); g.fillStyle = '#ff6a4a'; g.fillRect(x - 7.5, PY(p.Y) - r - 4.5, 15 * p.x.cd / 100, 2.5); } }
      for (const p of O) if (p.car) { const x = PX(p.X) + r, y = PY(p.Y) - r - 13; g.fillStyle = '#12080a'; g.fillRect(x - 1, y - 1, 10, 14); g.fillStyle = p.car.k === 'vm' ? '#e8382a' : '#f7d13a'; g.fillRect(x, y, 8, 12); if (p.car.dois) { g.fillStyle = '#12080a'; g.fillRect(x - 6, y + 1, 9, 13); g.fillStyle = '#f7d13a'; g.fillRect(x - 5, y + 2, 7, 11); } }
      { const x = PX(B.x), y = PY(B.y), a = B.z * 1.4; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 3, y + 2, 6, 2.5); g.fillStyle = '#12080a'; g.beginPath(); g.arc(x, y - a, 4.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - a, 3.3, 0, 7); g.fill(); g.fillStyle = '#12080a'; g.fillRect(x - 0.9, y - a - 0.9, 1.8, 1.8); }
      if (clarao > 0) { g.fillStyle = 'rgba(255,240,160,' + (0.45 * clarao / 0.9).toFixed(2) + ')'; g.fillRect(0, 0, w, h); }
      const etiqueta = (tx, x, y, cor, px) => { g.font = '700 ' + px + 'px ' + F0; const lw = g.measureText(tx).width + 14, lh = px + 9; x = clamp(x, lw / 2 + 3, w - lw / 2 - 3); y = clamp(y, lh / 2 + 3, h - lh / 2 - 3); g.fillStyle = 'rgba(8,14,26,.92)'; g.fillRect(x - lw / 2, y - lh / 2, lw, lh); g.fillStyle = cor; g.fillRect(x - lw / 2, y - lh / 2, 3, lh); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(tx, x + 1.5, y + px * 0.36); };
      if (rot && !tarja) etiqueta(op.T(rot.tx), PX(rot.x), PY(rot.y) + (PY(rot.y) > 44 ? -r - 19 : r + 24), rot.cor, 12);
      if (tarja) { const px = Math.min(15, w / 24); g.fillStyle = 'rgba(8,14,26,.45)'; g.fillRect(0, 0, w, h); etiqueta('VAR   ' + op.T(tarja.tx).replace(/^(O |Le |Il )?VAR /, '').replace(/^./, (q) => q.toUpperCase()), w / 2, h * 0.2, tarja.cor, px); if (!E.falou && E.k === 'var') { g.strokeStyle = '#5ab0e8'; g.lineWidth = 2; const k = 0.5 + 0.5 * Math.sin(tGeral * 7); g.globalAlpha = 0.4 + 0.6 * k; const x = PX(B.x), y = PY(B.y); g.strokeRect(clamp(x - 34, 2, w - 70), clamp(y - 24, 2, h - 50), 68, 48); g.globalAlpha = 1; } }
      if (dis) { const px = 12, q = 11, L = Math.max(5, dis.res[0].length, dis.res[1].length), lg = L * q + 96, x0 = 8, y0 = h - 44; g.fillStyle = 'rgba(8,14,26,.9)'; g.fillRect(x0, y0, lg, 38); for (const t of [0, 1]) { const y = y0 + 11 + t * 17; g.fillStyle = op.cor[t]; g.fillRect(x0 + 6, y - 4, 9, 9); g.font = '700 ' + px + 'px ' + F0; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(op.sigla(t), x0 + 20, y + 5); g.textAlign = 'center'; for (let i = 0; i < L; i++) { const v = dis.res[t][i], x = x0 + 62 + i * q; g.fillStyle = v == null ? 'rgba(255,255,255,.22)' : v ? '#6cc84a' : '#e8583a'; g.beginPath(); g.arc(x, y, 3.8, 0, 7); g.fill(); } g.fillStyle = '#ffe08a'; g.fillText(String(dis.pl[t]), x0 + lg - 14, y + 5); } }
    }

    sincronizar(true); op.sai = op.saida ? 1 : 0; parar('saida', op.sai, CX / 2, MEIO); for (const p of P) { const a = E.pos.get(p); if (a) { p.X = a[0]; p.Y = a[1]; } }
    return { tick, desenhar, receber, pronto, sincronizar, est, P, B, posse: posseP, disputa, get E() { return E; }, get meta() { return meta; }, get prov() { return prov; }, get quem() { return posse; }, segundoTempo: () => { for (const p of P) p.esp = null; meta = null; sincronizar(); parar('saida', rival(op.sai), CX / 2, MEIO); }, sobrepostos: () => { let n = 0; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (dp(P[i], P[j]) < sep * 0.72) n++; return n; } };
  }

  window.FutebolJS.registrarFase({ id: 'mestrePrancheta', nome: 'Mestre de Clube (campinho da prancheta)', nucleoMinimo: '9.3.0', iniciar: async () => {}, criar, cores, dist, TX });
})();
