/* =====================================================================
   FUTEBOL JS · arbitragem.js · (8.1.5, pedido do Herick) O VAR NA TELA E OS AVISOS DO ÁRBITRO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'arbitragem' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem carrega é
     o jogo.js, ao abrir (junto com o cosmeticos.js). As REGRAS ficam no jogo.js (procure "A LEI DA VANTAGEM E O VAR"): quando o lance é
     duvidoso, quem é chamado, a vantagem, o gol anulado. Sem este arquivo as decisões valem igual, só sem a cena e sem os avisos.
   - O PEDIDO: "Em um lance que pode ter sido tomada de bola com falta, em um ataque, em um impedimento próximo... O juiz deixa o jogo rolar.
     Se for gol, podemos comemorar normalmente. Mas daí começa uma cutscene do juiz sendo chamado para a cabine do VAR, ele indo, jogadores
     reclamando, ele chegando, vendo o lance, lance mostrado em tela cheia com a indicação da marcação correta, juiz decidindo." E "o jogo
     indicar qual foi o motivo" (da falta, da vantagem e do cartão).
   - A CENA (iniciar(V, depois); V = { lance, team, anula, antes } do jogo.js), G.state 'var' (e 'varLance' no lance em tela cheia):
       chama ..... a mão no ouvido, os dois times em volta (uns pedem a revisão, os outros reclamam) e o sinal da tela
       indo ...... ele corre até a cabine na beira do campo, com os que reclamam atrás
       monitor ... por cima do ombro dele, a cabine com a tela ligada
       lance ..... a GRAVAÇÃO do lance (a mesma do replay), em câmera lenta, duas vezes; congela com a marcação: na falta, o anel no ponto
                   do contato (vermelho = infração, verde = legal); no impedimento, as linhas e os centímetros
       volta ..... ele volta correndo para o campo, todo mundo esperando
       decide .... o sinal da tela e a decisão: o gol fica (aponta para o meio) ou é anulado (os braços cruzando); um time festeja
     PULAR (botão, Enter, Esc, controle) vai direto para a decisão. Quem aplica é o terminar(): anularGol (jogo.js) ou depois().
   - A CABINE (montarCabine): fica na beira do campo, do lado dos bancos, em todo jogo com VAR. 1 malha e 1 tela (2 chamadas de desenho).
   - OS AVISOS (aviso(tipo, autor, vítima, motivo, time a favor, da vantagem)): uma faixa curta embaixo do placar: falta, vantagem,
     impedimento, cartão, segue o jogo. Um por vez; some sozinha.
   - DESEMPENHO: nada roda fora da cena, a não ser a cabine parada. Na cena, nenhum boneco novo: são os jogadores e o árbitro da partida.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TX = {
    // os avisos
    falta: X('FALTA', 'FOUL', 'FALTA', 'FALLO', 'FAUTE'), vantagem: X('VANTAGEM', 'ADVANTAGE', 'VENTAJA', 'VANTAGGIO', 'AVANTAGE'),
    volta: X('A VANTAGEM NÃO VEIO', 'NO ADVANTAGE', 'NO HUBO VENTAJA', 'NIENTE VANTAGGIO', 'PAS D’AVANTAGE'), imped: X('IMPEDIMENTO', 'OFFSIDE', 'FUERA DE JUEGO', 'FUORIGIOCO', 'HORS-JEU'),
    amarelo: X('CARTÃO AMARELO', 'YELLOW CARD', 'TARJETA AMARILLA', 'CARTELLINO GIALLO', 'CARTON JAUNE'), vermelho: X('CARTÃO VERMELHO', 'RED CARD', 'TARJETA ROJA', 'CARTELLINO ROSSO', 'CARTON ROUGE'),
    segue: X('SEGUE O JOGO', 'PLAY ON', 'SIGA EL JUEGO', 'SI GIOCA', 'JOUEZ'), segueImped: X('SEGUE O LANCE', 'PLAY ON', 'SIGA LA JUGADA', 'SI GIOCA', 'JOUEZ'),
    faltaDe: X('Falta de {0} em {1}: {2}', 'Foul by {0} on {1}: {2}', 'Falta de {0} a {1}: {2}', 'Fallo di {0} su {1}: {2}', 'Faute de {0} sur {1} : {2}'),
    contato: X('Contato entre {0} e {1}', 'Contact between {0} and {1}', 'Contacto entre {0} y {1}', 'Contatto tra {0} e {1}', 'Contact entre {0} et {1}'),
    duvida: X('Posição duvidosa: {0}', 'Tight offside call: {0}', 'Posición dudosa: {0}', 'Posizione dubbia: {0}', 'Position douteuse : {0}'),
    daVantagem: X('{0}: {1} (no lance da vantagem)', '{0}: {1} (during the advantage)', '{0}: {1} (en la jugada de la ventaja)', '{0}: {1} (nell’azione del vantaggio)', '{0} : {1} (sur l’action de l’avantage)'),
    camisa: X('Camisa {0}', 'Number {0}', 'Dorsal {0}', 'Numero {0}', 'Numéro {0}'),
    // os motivos
    carrinhoTras: X('carrinho por trás', 'sliding tackle from behind', 'entrada por detrás', 'entrata da dietro', 'tacle par-derrière'),
    carrinhoFrente: X('carrinho de frente, sem pegar a bola', 'head-on slide, missed the ball', 'entrada de frente, sin tocar el balón', 'scivolata frontale, palla mancata', 'tacle de face, ballon manqué'),
    carrinhoLado: X('carrinho de lado, sem pegar a bola', 'side-on slide, missed the ball', 'entrada lateral, sin tocar el balón', 'scivolata laterale, palla mancata', 'tacle de côté, ballon manqué'),
    empurrao: X('empurrão pelas costas', 'push in the back', 'empujón por la espalda', 'spinta alle spalle', 'poussée dans le dos'),
    tornozelo: X('pé no tornozelo, sem pegar a bola', 'caught the ankle, missed the ball', 'pie en el tobillo, sin tocar el balón', 'piede sulla caviglia, palla mancata', 'pied sur la cheville, ballon manqué'),
    camisaFora: X('tirou a camisa na comemoração', 'took the shirt off to celebrate', 'se quitó la camiseta al celebrar', 'si è tolto la maglia per esultare', 'a retiré son maillot en célébrant'),
    torcida: X('comemorou na torcida', 'celebrated in the stands', 'celebró en la grada', 'ha esultato tra i tifosi', 'a célébré dans les tribunes'),
    // a cena
    var_: X('VAR', 'VAR', 'VAR', 'VAR', 'VAR'),
    chFalta: X('Possível falta na origem do gol', 'Possible foul in the build-up', 'Posible falta en el origen del gol', 'Possibile fallo all’origine del gol', 'Faute possible à l’origine du but'),
    chImped: X('Possível impedimento na jogada do gol', 'Possible offside in the build-up', 'Posible fuera de juego en la jugada del gol', 'Possibile fuorigioco nell’azione del gol', 'Hors-jeu possible sur l’action du but'),
    chamado: X('O árbitro é chamado para ver o lance', 'The referee is called to the monitor', 'Llaman al árbitro a ver la jugada', 'L’arbitro è chiamato al monitor', 'L’arbitre est appelé à revoir l’action'),
    revisao: X('Revisão no monitor', 'On-field review', 'Revisión en el monitor', 'Revisione al monitor', 'Visionnage au bord du terrain'),
    lento: X('Câmera lenta', 'Slow motion', 'Cámara lenta', 'Rallentatore', 'Ralenti'), decidindo: X('A decisão do árbitro', 'The referee’s decision', 'La decisión del árbitro', 'La decisione dell’arbitro', 'La décision de l’arbitre'),
    ehFalta: X('É FALTA', 'FOUL', 'ES FALTA', 'È FALLO', 'IL Y A FAUTE'), semFalta: X('NÃO É FALTA', 'NO FOUL', 'NO HAY FALTA', 'NON È FALLO', 'PAS DE FAUTE'),
    ehImped: X('IMPEDIMENTO: {0} CM', 'OFFSIDE BY {0} CM', 'FUERA DE JUEGO: {0} CM', 'FUORIGIOCO: {0} CM', 'HORS-JEU : {0} CM'), semImped: X('POSIÇÃO LEGAL: {0} CM', 'ONSIDE BY {0} CM', 'POSICIÓN LEGAL: {0} CM', 'IN GIOCO: {0} CM', 'EN JEU : {0} CM'),
    rDesarme: X('{0} acerta o tornozelo de {1} antes de tocar na bola.', '{0} catches {1} on the ankle before touching the ball.', '{0} golpea el tobillo de {1} antes de tocar el balón.', '{0} colpisce la caviglia di {1} prima di toccare la palla.', '{0} touche la cheville de {1} avant le ballon.'),
    rCarrinho: X('O carrinho de {0} pega {1} antes da bola.', '{0}’s slide gets {1} before the ball.', 'La entrada de {0} alcanza a {1} antes que al balón.', 'La scivolata di {0} prende {1} prima della palla.', 'Le tacle de {0} touche {1} avant le ballon.'),
    rAtaque: X('{0} empurra {1} com os dois braços para passar.', '{0} pushes {1} with both arms to get past.', '{0} empuja a {1} con los dos brazos para pasar.', '{0} spinge {1} con entrambe le braccia per passare.', '{0} pousse {1} des deux bras pour passer.'),
    lDesarme: X('{0} toca primeiro na bola. O contato com {1} vem depois.', '{0} gets the ball first. The contact with {1} comes after.', '{0} toca primero el balón. El contacto con {1} llega después.', '{0} tocca prima la palla. Il contatto con {1} arriva dopo.', '{0} touche d’abord le ballon. Le contact avec {1} vient ensuite.'),
    lCarrinho: X('O carrinho de {0} pega a bola limpa. {1} tropeça depois.', '{0}’s slide wins the ball cleanly. {1} trips afterwards.', 'La entrada de {0} toca limpio el balón. {1} tropieza después.', 'La scivolata di {0} prende la palla pulita. {1} inciampa dopo.', 'Le tacle de {0} prend proprement le ballon. {1} trébuche ensuite.'),
    lAtaque: X('Disputa normal de corpo: {0} não usa os braços em {1}.', 'Fair shoulder-to-shoulder: {0} doesn’t use the arms on {1}.', 'Disputa normal de cuerpo: {0} no usa los brazos con {1}.', 'Normale contrasto di gioco: {0} non usa le braccia su {1}.', 'Duel d’épaules régulier : {0} n’utilise pas les bras sur {1}.'),
    rImped: X('{0} está à frente do penúltimo defensor na hora do passe.', '{0} is ahead of the second-last defender when the pass is played.', '{0} está por delante del penúltimo defensor en el momento del pase.', '{0} è oltre il penultimo difensore al momento del passaggio.', '{0} est devant l’avant-dernier défenseur au départ du ballon.'),
    lImped: X('{0} está atrás da linha do penúltimo defensor na hora do passe.', '{0} is behind the second-last defender when the pass is played.', '{0} está por detrás de la línea del penúltimo defensor en el pase.', '{0} è dietro la linea del penultimo difensore al momento del passaggio.', '{0} est derrière la ligne de l’avant-dernier défenseur au départ du ballon.'),
    anulado: X('GOL ANULADO', 'GOAL DISALLOWED', 'GOL ANULADO', 'GOL ANNULLATO', 'BUT REFUSÉ'), confirmado: X('GOL CONFIRMADO', 'GOAL STANDS', 'GOL CONFIRMADO', 'GOL CONFERMATO', 'BUT VALIDÉ'),
    mFalta: X('Falta de {0} na origem do lance', 'Foul by {0} in the build-up', 'Falta de {0} en el origen de la jugada', 'Fallo di {0} all’origine dell’azione', 'Faute de {0} à l’origine de l’action'),
    mImped: X('Impedimento de {0} por {1} cm', '{0} offside by {1} cm', 'Fuera de juego de {0} por {1} cm', 'Fuorigioco di {0} per {1} cm', 'Hors-jeu de {0} pour {1} cm'),
    mLegal: X('O lance é legal: vale a decisão de campo', 'Clean play: the on-field decision stands', 'La jugada es legal: vale la decisión de campo', 'Azione regolare: resta la decisione di campo', 'Action régulière : la décision du terrain est maintenue'),
  };
  const raiz = () => document.getElementById('raizJogo') || document.body;
  const nome = (p) => (!p ? '' : p.voce ? (PARTIDA && PARTIDA.usuario && PARTIDA.usuario.nome && PARTIDA.usuario.nome !== 'Você' ? PARTIDA.usuario.nome : Tf(TX.camisa, p.numero)) : p.name);
  const el = (tag, cls, pai) => { const e = document.createElement(tag); if (cls) e.className = cls; if (pai) pai.appendChild(e); return e; };
  function css() {
    if (document.getElementById('arbitragemCss')) return;
    const st = document.createElement('style'); st.id = 'arbitragemCss';
    st.textContent = '#avisoJuiz{position:absolute;z-index:4;left:50%;top:calc(42px + env(safe-area-inset-top,0px));transform:translate(-50%,-8px);max-width:min(56%,460px);box-sizing:border-box;display:flex;align-items:center;gap:8px;background:var(--panel-solid);border:2px solid var(--line);border-left:6px solid var(--flood);padding:5px 10px 5px 8px;pointer-events:none;opacity:0;transition:opacity .18s,transform .18s}'
      + '#avisoJuiz.on{opacity:1;transform:translate(-50%,0)}#avisoJuiz i{flex:none;width:13px;height:18px;border:1px solid #000;box-sizing:border-box}#avisoJuiz b{flex:none;font:700 12px/1.15 var(--font-display);color:#fff;letter-spacing:.03em}#avisoJuiz span{min-width:0;font:600 12px/1.2 var(--font-body);color:var(--chalk);text-wrap:balance}'
      + 'body.cine #avisoJuiz{top:calc(13 * var(--avh,1vh) + 8px)}'
      + '#varHud{position:absolute;inset:0;z-index:4;pointer-events:none;display:none}#varHud.on{display:block}'
      + '#varHud .topo{position:absolute;left:calc(14px + env(safe-area-inset-left,0px));right:14px;top:0;height:calc(13 * var(--avh,1vh));min-height:34px;display:flex;align-items:center;gap:10px}'
      + '#varHud .selo{flex:none;background:#1f8f4a;color:#fff;font:700 15px/1 var(--font-display);letter-spacing:.1em;padding:6px 9px;border:2px solid #fff}#varHud .selo.pisca{animation:varPisca 1s steps(2) infinite}@keyframes varPisca{50%{background:#0e4a26}}'
      + '#varHud .tit{min-width:0;font:700 13px/1.2 var(--font-display);color:#fff;text-shadow:0 2px 0 #000}'
      + '#varHud .pe{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(13 * var(--avh,1vh) + 8px);max-width:calc(100% - 300px);box-sizing:border-box;background:var(--panel-solid);border:2px solid var(--line);padding:7px 12px;display:flex;flex-direction:column;gap:3px;text-align:center}'
      + '#varHud .pe[hidden]{display:none}#varHud .pe b{font:700 17px/1.1 var(--font-display);color:#fff}#varHud .pe span{font:600 13px/1.25 var(--font-body);color:var(--chalk);text-wrap:balance}'
      + '#varHud .pe.ruim{border-color:#ff5a4a}#varHud .pe.ruim b{color:#ff7a6a}#varHud .pe.bom{border-color:#5ae08a}#varHud .pe.bom b{color:#6bf08e}'
      + '#varHud .quadro{position:absolute;left:8px;right:8px;top:calc(13 * var(--avh,1vh) + 6px);bottom:calc(13 * var(--avh,1vh) + 2px);border:3px solid rgba(31,143,74,.9);box-sizing:border-box;display:none}#varHud.lance .quadro{display:block}';
    document.head.appendChild(st);
  }

  // ------------------------------------------------------------------ os avisos do árbitro (embaixo do placar)
  let avEl = null, avT = 0;
  const COR = { falta: '#f7941d', vantagem: '#6bf08e', volta: '#f7941d', imped: '#f7941d', amarelo: '#ffd400', vermelho: '#e02020', segue: '#a9b6cc', segueImped: '#a9b6cc' };
  function aviso(tipo, off, vic, motivo, team, vant) {
    css();
    if (!avEl || !avEl.isConnected) { avEl = el('div', '', raiz()); avEl.id = 'avisoJuiz'; }
    const m = motivo ? T(TX[motivo]) : '', o = nome(off), v = nome(vic);
    const txt = tipo === 'falta' || tipo === 'vantagem' || tipo === 'volta' ? Tf(TX.faltaDe, o, v, m) : tipo === 'segue' ? Tf(TX.contato, o, v) : tipo === 'segueImped' ? Tf(TX.duvida, o)
      : tipo === 'amarelo' || tipo === 'vermelho' ? (m ? (vant ? Tf(TX.daVantagem, o, m) : o + ': ' + m) : o) : o;
    avEl.textContent = ''; avEl.style.borderLeftColor = COR[tipo] || '#f7941d';
    if (tipo === 'amarelo' || tipo === 'vermelho') el('i', '', avEl).style.background = COR[tipo];
    el('b', '', avEl).textContent = T(TX[tipo]); el('span', '', avEl).textContent = txt;
    void avEl.offsetWidth; avEl.classList.add('on');
    clearTimeout(avT); avT = setTimeout(() => { if (avEl) avEl.classList.remove('on'); }, tipo === 'segue' || tipo === 'segueImped' ? 2000 : 3400);
  }

  // ------------------------------------------------------------------ a cabine (na beira do campo, do lado dos bancos)
  let cab = null;
  const CAB = () => ({ x: Math.min(HALF_L * 0.36, 19), z: -(HALF_W + 1.95) });      // depois do banco do time da direita
  function montarCabine(on) {
    if (cab) { scene.remove(cab.g); cab.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); cab.tex.dispose(); cab.mat.dispose(); cab = null; }
    if (!on) return;
    const P = CAB(), g = new THREE.Group(), L = new Lote();
    L.caixa(1.5, 0.1, 0.9, 0x20262e, 0, 0.05, -0.05);                               // a base
    for (const s of [-1, 1]) L.caixa(0.07, 1.15, 0.07, 0x3a424c, s * 0.52, 0.66, -0.12);
    L.caixa(1.34, 0.86, 0.12, 0x14181e, 0, 1.52, -0.16);                            // o corpo do monitor
    L.caixa(1.5, 0.06, 0.62, 0x1f8f4a, 0, 2.02, 0.08); for (const s of [-1, 1]) L.caixa(0.06, 0.98, 0.62, 0x1f8f4a, s * 0.72, 1.54, 0.08);   // a proteção do sol
    L.caixa(1.38, 0.4, 0.05, 0x1f8f4a, 0, 0.72, -0.12);                             // o painel da frente
    g.add(L.malha(MAT_CORES));
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 80; const tex = new THREE.CanvasTexture(cv); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    const mat = new THREE.MeshBasicMaterial({ map: tex }), tela = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.76), mat); tela.position.set(0, 1.52, -0.095); g.add(tela);
    g.position.set(P.x, 0, P.z); scene.add(g); cab = { g, cv, tex, mat, P }; desenharTela(0, false);
  }
  // a tela: desligada, o selo do VAR; ligada, o campinho com o lance andando
  function desenharTela(t, on, L) {
    if (!cab) return; const q = cab.cv.getContext('2d'), w = 128, h = 80;
    q.fillStyle = '#0b1420'; q.fillRect(0, 0, w, h);
    if (on) {
      for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#2f8a3a' : '#37963f'; q.fillRect(i * 16, 12, 16, 60); }
      q.strokeStyle = '#e8f0e0'; q.strokeRect(6.5, 16.5, 115, 51); q.beginPath(); q.moveTo(64, 16); q.lineTo(64, 68); q.stroke(); q.strokeRect(96.5, 28.5, 25, 27);
      const k = (t * 0.6) % 1; q.fillStyle = '#e8402f'; q.fillRect(30 + k * 46, 40 - k * 6, 5, 8); q.fillStyle = '#2a64b8'; q.fillRect(40 + k * 44, 44 - k * 5, 5, 8); q.fillStyle = '#fff'; q.fillRect(38 + k * 47, 50 - k * 6, 3, 3);
      if (L) { q.strokeStyle = '#ffd400'; q.strokeRect(26.5 + k * 46, 35.5 - k * 6, 24, 20); }
    }
    q.fillStyle = '#1f8f4a'; q.fillRect(0, 0, w, on ? 11 : h); q.fillStyle = '#fff'; q.font = 'bold ' + (on ? 9 : 34) + 'px monospace'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('VAR', w / 2, on ? 6 : h / 2 + 1);
    cab.tex.needsUpdate = true;
  }

  // ------------------------------------------------------------------ as poses (jogo.js: p.cenaPose; z = para a frente/cima, x = para o lado; E abre com +, D com -)
  const POSE = {
    ouvido: () => ({ zE: 0.05, xE: 0.12, zD: 1.0, xD: -0.62, cD: [0.55, 2.2], cab: 0.0001 }),                                       // a mão no ponto do ouvido
    tela: (t0) => (t) => { const u = ((t - t0) * 0.9) % 1, k = Math.min(1, u / 0.75), a = k < 0.33 ? [k / 0.33, 0] : k < 0.66 ? [1, (k - 0.33) / 0.33] : [1 - (k - 0.66) / 0.34, 1], x = 0.42 * a[0] - 0.12, z = 2.0 - 0.75 * a[1]; return { zE: z, zD: z, xE: x, xD: -x }; },   // desenha a tela no ar
    anula: (t) => { const s = Math.sin(t * 7); return { zE: 1.25, zD: 1.25, xE: 0.35 + s * 0.6, xD: -0.35 - s * 0.6 }; },          // os braços cruzando embaixo: não valeu
    meio: () => ({ zE: 0.05, xE: 0.12, zD: 1.5, xD: -0.08 }),                                                                        // aponta para o meio do campo: valeu
    reclama: (t, p) => { const s = Math.sin(t * 6 + p.id); return { zE: 0.55 + 0.25 * s, zD: 0.55 + 0.25 * s, xE: 0.55, xD: -0.55, cE: [0, 0.9], cD: [0, 0.9], cab: 0.0001 }; },   // os braços abertos: "não foi nada!"
    aponta: (t, p) => { const s = Math.sin(t * 5 + p.id); return { zE: 0.1, xE: 0.15, zD: 1.45 + 0.18 * s, xD: -0.15, cab: 0.0001 }; },   // apontando: "olha a tela!"
    pede: (t, p) => { const s = Math.sin(t * 4 + p.id) * 0.14; return { zE: 1.6 + s, zD: 1.6 + s, xE: -0.1 + 0.25 * Math.abs(s), xD: 0.1 - 0.25 * Math.abs(s) }; },               // pede a revisão (o desenho da tela)
    cintura: () => ({ zE: -0.3, zD: -0.3, xE: 0.84, xD: -0.84, cE: [-1.11, 1.93], cD: [1.11, 1.93], cab: 0.1 }),
    cabeca: () => ({ zE: 2.5, zD: 2.5, xE: 0.35, xD: -0.35, cE: [-0.9, 0.9], cD: [0.9, 0.9], cab: 0.3 }),                            // as mãos na cabeça
    festa: (t, p) => ({ zE: 2.8, zD: 2.8, xE: 0.25, xD: -0.25, y: Math.abs(Math.sin(t * 6.5 + p.id)) * 0.26 }),
  };

  // ------------------------------------------------------------------ a cena
  let C = null, hud = null;
  const DUR = { chama: 3.4, indo: 3.6, monitor: 2.6, volta: 2.6, decide: 4.6 }, ORDEM = ['chama', 'indo', 'monitor', 'lance', 'volta', 'decide'];
  function painel(tit, b, s, cls) {
    if (!hud || !hud.raiz.isConnected) { css(); const r = el('div', '', raiz()); r.id = 'varHud'; el('div', 'quadro', r); const tp = el('div', 'topo', r), selo = el('div', 'selo', tp); selo.textContent = 'VAR'; const ti = el('div', 'tit', tp), pe = el('div', 'pe', r); hud = { raiz: r, selo, tit: ti, pe, b: el('b', '', pe), s: el('span', '', pe) }; }
    hud.raiz.classList.add('on'); hud.raiz.classList.toggle('lance', !!C && C.plano === 'lance'); hud.selo.classList.toggle('pisca', !cls);
    hud.tit.textContent = tit || ''; hud.pe.hidden = !b && !s; hud.pe.className = 'pe ' + (cls || ''); hud.b.textContent = b || ''; hud.b.style.display = b ? '' : 'none'; hud.s.textContent = s || '';
  }
  const cm = (L) => Math.max(1, Math.round(Math.abs(L.margem || 0) * 100));
  function textoLance(L) {
    const o = nome(L.off), v = nome(L.vic);
    if (L.tipo === 'imped') return { tit: Tf(L.real ? TX.ehImped : TX.semImped, cm(L)), txt: Tf(L.real ? TX.rImped : TX.lImped, o) };
    const K = { desarme: 'Desarme', carrinho: 'Carrinho', ataque: 'Ataque' }[L.tipo];
    return { tit: T(L.real ? TX.ehFalta : TX.semFalta), txt: Tf(TX[(L.real ? 'r' : 'l') + K], o, v) };
  }
  const chk = (L) => T(L.tipo === 'imped' ? TX.chImped : TX.chFalta);
  const vivos = (team) => players.filter((p) => !p.out && p.x < 900 && p.role !== 'GK' && p.team === team);
  const por = (p, x, z, olha, pose) => { p.x = clamp(x, -HALF_L + 0.6, HALF_L - 0.6); p.z = clamp(z, -HALF_W + 0.4, HALF_W - 0.6); p.vx = p.vz = 0; p.cenaPose = pose || null; if (olha) p.angle = Math.atan2(olha.z - p.z, olha.x - p.x); p._alvoVar = null; };
  // n lugares num arco em volta de c, do lado oposto ao da câmera (yaw = para onde o arco abre)
  const arco = (c, n, r, yaw, aber) => Array.from({ length: n }, (_, i) => { const a = yaw + (n > 1 ? (i / (n - 1) - 0.5) * aber : 0); return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r }; });
  function iniciar(V, depois) {
    if (!V || !V.lance || G.state === 'fim' || G.state === 'end' || G.pen) return false;
    if (!cab) montarCabine(true);
    if (G.celebAuto) { G.celebAuto = null; try { EscadaTorcida.acabarFesta(); } catch (e) { /* nada */ } }
    const L = V.lance; C = { V, L, depois, plano: '', i: -1, t: 0, T: 0, antes: G.state, semNomes: G.semNomes };
    for (const p of players) { if (p.out || p.x > 900) continue; clearFlags(p); p.scripted = true; p.vx = p.vz = 0; if (p.mesh) p.mesh.raiz.position.y = 0; }
    for (const o of officials) if (o.role === 'AR' && o.z < 0 && Math.abs(o.x - cab.P.x) < 5) o.x = cab.P.x + 7;   // o bandeirinha sai da frente da cabine
    referee.refPose = null; referee.scripted = true; referee.vx = referee.vz = 0;
    // quem aparece perto do árbitro: 3 do time que fez o gol (reclamando) e 3 do outro (pedindo a revisão); você entra no do seu time
    const pega = (team, n, fixo) => { const l = vivos(team).filter((p) => !fixo.includes(p)); l.sort((a, b) => (b.isUser ? 1 : 0) - (a.isUser ? 1 : 0)); return fixo.filter((p) => p && !p.out && p.role !== 'GK').concat(l).slice(0, n); };
    C.nossos = pega(V.team, 3, [L.off].filter((p) => p && p.team === V.team)); C.deles = pega(1 - V.team, 3, [L.vic].filter((p) => p && p.team === 1 - V.team));
    C.resto = players.filter((p) => !p.out && p.x < 900 && !C.nossos.includes(p) && !C.deles.includes(p));
    G.state = 'var'; G.targetScale = G.timeScale = 1; G.semNomes = true; ball.hidden = true; G.possession = null;
    setLetterbox(true); hideKickUI(); esconderRecepcao();
    $('skipBtn').hidden = false; $('skipBtn').textContent = T('Pular ▶'); $('cineLabel').textContent = '';
    if (avEl) avEl.classList.remove('on');
    proximo(); return true;
  }
  // os outros: cada time no seu campo, parado, olhando para o lado da cabine
  function espalhar(olha) { for (const p of C.resto) { const s = p.role === 'GK' ? 1 : 0.62; por(p, p.base.x * p.dir * s, p.base.z * p.dir, olha, p.role !== 'GK' && p.id % 3 === 0 ? POSE.cintura : null); } }
  function proximo() {
    C.i++; C.t = 0; const pl = C.plano = ORDEM[C.i], ref = referee, P = cab.P, L = C.L; if (!pl) { terminar(); return; }
    ref.cenaPose = null; ref.vx = ref.vz = 0;
    if (pl === 'chama') {
      const R0 = { x: (G.ladoGol || 1) * (HALF_L - 27), z: -4 }; C.R0 = R0; ref.x = R0.x; ref.z = R0.z; ref.angle = -Math.PI / 2 + 0.35;      // de frente para a câmera (que fica do lado z < 0)
      espalhar(R0); const A = arco(R0, 3, 1.75, Math.PI * 0.86, 1.25), B = arco(R0, 3, 1.75, Math.PI * 0.14, 1.25);
      C.nossos.forEach((p, i) => por(p, A[i].x, A[i].z, R0, POSE.reclama)); C.deles.forEach((p, i) => por(p, B[i].x, B[i].z, R0, i === 1 ? POSE.aponta : POSE.pede));
      ref.cenaPose = POSE.ouvido; Som.apito(0.2); painel(chk(L), '', T(TX.chamado));
    } else if (pl === 'indo') {
      const s = P.x > 0 ? -1 : 1; C.sx = s; ref.x = P.x + s * 17; ref.z = -HALF_W + 9; espalhar(P);
      C.nossos.forEach((p, i) => { por(p, ref.x + s * (1.5 + i * 1.0), ref.z + 1.2 + (i % 2) * 1.3 - 0.4 * i, P, POSE.reclama); p._alvoVar = { x: P.x + s * (3.0 + i * 0.7), z: -HALF_W + 3.4 + i * 1.0, v: 4.7 - i * 0.15 }; });
      C.deles.forEach((p, i) => por(p, P.x + s * (1.6 + i * 1.2), -HALF_W + 8.2 + i * 0.7, P, i ? POSE.cintura : POSE.pede));
      ref._alvoVar = { x: P.x, z: -HALF_W - 0.62, v: 6.0 }; painel(chk(L), '', T(TX.chamado));
    } else if (pl === 'monitor') {
      ref._alvoVar = null; ref.x = P.x - 0.34; ref.z = -HALF_W - 0.62; ref.angle = -Math.PI / 2; ref.cenaPose = POSE.ouvido;
      for (const p of C.nossos.concat(C.deles)) p._alvoVar = null;
      painel(chk(L), '', T(TX.revisao));
    } else if (pl === 'lance') { if (!entrarLance()) proximo(); return; }
    else if (pl === 'volta') {
      desenharTela(0, false); const s = C.sx || -1, D = { x: P.x + s * 6, z: -HALF_W + 9.5 }; C.D = D; ref.x = P.x; ref.z = -HALF_W - 0.4; ref._alvoVar = { x: D.x, z: D.z, v: 5.0 };
      espalhar(D); const A = arco(D, 3, 4.6, Math.PI * 0.86, 0.8), B = arco(D, 3, 4.6, Math.PI * 0.14, 0.8);
      C.nossos.forEach((p, i) => por(p, A[i].x, A[i].z + 1.6, P, i ? POSE.cintura : POSE.cabeca)); C.deles.forEach((p, i) => por(p, B[i].x, B[i].z + 1.6, P, i === 1 ? POSE.pede : POSE.cintura));
      painel(T(TX.decidindo), '', '');
    } else {                                                                // a decisão
      const D = C.D; ref._alvoVar = null; ref.x = D.x; ref.z = D.z; ref.angle = -Math.PI / 2 + 0.2; ref.cenaPose = POSE.tela(performance.now() / 1000); painel(T(TX.decidindo), '', '');
    }
    snapCamera();
  }
  function decidir() {                                                      // o sinal, a faixa e a reação dos dois times
    C.dito = true; const V = C.V, L = C.L, feliz = V.anula ? C.deles : C.nossos, triste = V.anula ? C.nossos : C.deles;
    referee.cenaPose = V.anula ? POSE.anula : POSE.meio; if (!V.anula) referee.angle = Math.atan2(-referee.z, -referee.x); Som.apito(0.5);
    for (const p of feliz) p.cenaPose = POSE.festa; triste.forEach((p, i) => { p.cenaPose = i % 2 ? POSE.reclama : POSE.cabeca; });
    painel(T(TX.decidindo), T(V.anula ? TX.anulado : TX.confirmado), motivoFinal(V, L), V.anula ? 'ruim' : 'bom');
    try { Torcida.gol(V.anula ? 1 - V.team : V.team); } catch (e) { /* sem torcida */ }
  }
  const motivoFinal = (V, L) => (!V.anula ? T(TX.mLegal) : L.tipo === 'imped' ? Tf(TX.mImped, nome(L.off), cm(L)) : Tf(TX.mFalta, nome(L.off)));
  function atualizar(rdt) {
    if (!C) return; C.t += rdt; C.T += rdt; const pl = C.plano, ref = referee;
    for (const p of players.concat(ref)) { const a = p._alvoVar; if (!a) { p.vx = p.vz = 0; continue; } if (walkTo(p, a.x, a.z, a.v, rdt)) { p._alvoVar = null; p.angle = Math.atan2(cab.P.z - p.z, cab.P.x - p.x); } }
    if (pl === 'chama' && C.t > 2.1 && !C.fezTela) { C.fezTela = true; ref.cenaPose = POSE.tela(performance.now() / 1000); }
    if (pl === 'monitor' || pl === 'indo') desenharTela(C.T, true, pl === 'monitor');
    if (pl === 'decide' && C.t > 1.25 && !C.dito) decidir();
    if (C.t >= DUR[pl]) proximo();
  }
  function camCena() {
    const ref = referee, k = C ? clamp(C.t / (DUR[C.plano] || 1), 0, 1) : 0, P = cab ? cab.P : { x: 0, z: -HALF_W }, pl = C ? C.plano : '';
    if (pl === 'chama') return { px: ref.x + 1.0 - k * 0.8, py: 1.75, pz: ref.z - 4.6 + k * 0.7, tx: ref.x, ty: 1.22, tz: ref.z + 0.3 };
    if (pl === 'indo') { const s = C.sx || -1; return { px: ref.x - s * 5.6, py: 1.9, pz: Math.max(ref.z - 1.2, -HALF_W + 2.2), tx: ref.x + s * 0.4, ty: 1.15, tz: ref.z + 0.4 }; }   // recuando na frente dele, os que reclamam atrás
    if (pl === 'monitor') return { px: P.x + 1.0 - k * 0.25, py: 1.92, pz: -HALF_W + 1.0 - k * 0.5, tx: P.x + 0.02, ty: 1.42, tz: P.z };
    if (pl === 'volta') return { px: C.D.x + (C.sx || -1) * 1.0, py: 1.7, pz: C.D.z + 1.4, tx: ref.x, ty: 1.15, tz: ref.z };   // ele vindo na direção da câmera, a cabine atrás
    return { px: ref.x + 0.4, py: 1.85, pz: ref.z - 6.4 + k * 0.8, tx: ref.x, ty: 1.28, tz: ref.z };
  }

  // ------------------------------------------------------------------ o lance em tela cheia (a gravação, com a marcação)
  let anel = null;
  function criarAnel(cor) {
    if (!anel) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const q = cv.getContext('2d'); q.strokeStyle = '#fff'; q.lineWidth = 6; q.beginPath(); q.arc(32, 32, 27, 0, Math.PI * 2); q.stroke();
      anel = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false, depthWrite: false })); anel.renderOrder = 40; }
    anel.material.color.set(cor); scene.add(anel); anel.visible = false; return anel;
  }
  function entrarLance() {
    const L = C.L, Q = L.quadros; if (!Q || Q.length < 8 || Q[0].d.length !== CORPOS.length * VAL_POR_CORPO + VAL_BOLA) return false;
    for (const p of CORPOS) p.cenaPose = null;
    const imp = L.tipo === 'imped', t0 = Q[0].t, dur = Q[Q.length - 1].t - t0;
    C.R = { Q, t0, dur, imp, t: 0, volta: 0, cong: 0, i: 0, cam: null, alvo: imp ? dur : clamp(L.tLance - t0 + (L.real ? 0.12 : 0.02), 0, dur) };
    G.state = 'varLance'; ball.hidden = false; userRing.visible = false; targetRing.visible = false; dribbleRing.visible = false; apontaRing.visible = false; aimArrow.visible = false;
    painel(chk(L), '', T(TX.lento)); return true;
  }
  function marcar(L, R) {
    const tx = textoLance(L); painel(chk(L), tx.tit, tx.txt, L.real ? 'ruim' : 'bom');
    if (R.imp) { mostrarLinhas({ reg: L.reg }); linhasImped.zona.visible = L.real; const c = L.real ? 0xff2a1e : 0x35e070; linhasImped.atk.m.material.color.set(c); linhasImped.atk.parede.material.color.set(c); return; }
    const a = criarAnel(L.real ? '#ff3a2a' : '#4af07a'), c = L.real ? L.contato : L.bola || L.contato; a.position.set(c.x, L.tipo === 'ataque' ? 1.12 : 0.35, c.z); a.visible = true; R.anel = a;
  }
  // duas vezes em câmera lenta (a segunda mais perto e mais devagar), congelando no momento certo com a marcação
  function atualizarLance(rdt) {
    const R = C && C.R; if (!R) return; const L = C.L;
    if (!R.cong) {
      R.t += rdt * (R.volta ? 0.34 : 0.55);
      if (!R.volta && R.t >= R.dur) { R.volta = 1; R.t = Math.max(0, R.alvo - 0.85); R.cam = null; R.i = 0; }
      if (R.volta && R.t >= R.alvo) { R.t = R.alvo; R.cong = 0.001; marcar(L, R); }
    } else { R.cong += rdt; if (R.anel) { const s = 1.15 + Math.sin(R.cong * 6) * 0.1; R.anel.scale.set(s, s, 1); } if (R.cong > 4.2) { sairLance(); proximo(); return; } }
    const Q = R.Q, tA = R.t0 + Math.min(R.t, R.dur); let i = R.i; if (i >= Q.length - 1 || Q[i].t > tA) i = 0; while (i < Q.length - 2 && Q[i + 1].t <= tA) i++; R.i = i;
    const A = Q[i], B = Q[i + 1], f = B.t > A.t ? clamp((tA - A.t) / (B.t - A.t), 0, 1) : 0; aplicarQuadro(A, B, f);
    // a câmera: na falta, em volta do lance; no impedimento, da lateral, na altura da linha
    let c; const sd = L.contato ? L.contato : { x: L.reg.linhaX, z: L.spot.z };
    if (R.imp && !R.par) { const D = Q[Q.length - 1].d, zd = (p) => { const k = CORPOS.indexOf(p) * VAL_POR_CORPO; return k < 0 ? null : { x: D[k], z: D[k + 2] }; }, A0 = zd(L.off) || L.spot; let df = null, bd = 1.2; for (const p of players) { if (p.team === L.team || p.out) continue; const q = zd(p); if (!q) continue; const e = Math.abs(q.x - L.reg.linhaX) + Math.abs(q.z - A0.z) * 0.01; if (e < bd) { bd = e; df = q; } } R.par = { z0: Math.min(A0.z, df ? df.z : A0.z), z1: Math.max(A0.z, df ? df.z : A0.z) }; }   // o atacante e o penúltimo defensor no quadro do passe
    if (R.imp) c = R.volta ? { px: L.reg.linhaX - L.reg.dir * 0.6, py: 3.7, pz: R.par.z0 - 7.4, tx: L.reg.linhaX, ty: -0.5, tz: Math.min(R.par.z0 + 5, (R.par.z0 + R.par.z1) / 2) } : { px: L.reg.linhaX - L.reg.dir * 4, py: 9, pz: -(HALF_W + 9), tx: L.reg.linhaX - L.reg.dir * 3, ty: 0, tz: 0 };
    else {                                                                  // de lado para a linha entre os dois (no quadro que congela), do lado em que o menos encoberto aparece; o contato fica acima da faixa do texto
      if (R.ang == null) { let j = 0; while (j < Q.length - 1 && Q[j + 1].t <= R.t0 + R.alvo) j++; const pos = (p) => { const k = CORPOS.indexOf(p) * VAL_POR_CORPO; return k < 0 ? L.spot : { x: Q[j].d[k], z: Q[j].d[k + 2] }; }, o = pos(L.off), v = pos(L.vic);
        R.a = o; R.v = v; const a = Math.atan2(o.z - v.z, o.x - v.x) + Math.PI / 2, livre = (g) => { let m = 9; for (const p of CORPOS) { if (p === L.off || p === L.vic) continue; const q = pos(p), cx = sd.x + Math.cos(g) * 2.6, cz = sd.z + Math.sin(g) * 2.6; m = Math.min(m, Math.hypot(q.x - cx, q.z - cz)); } return m + (Math.abs(sd.z + Math.sin(g) * 7) > HALF_W ? -5 : 0); };
        R.ang = livre(a) >= livre(a + Math.PI) ? a : a + Math.PI; }
      const r = R.volta ? 4.3 - 0.4 * Math.min(1, R.cong / 3) : 7.4, g = R.ang + (R.volta ? 0 : 0.25);
      c = { px: sd.x + Math.cos(g) * r, py: R.volta ? 1.5 : 3.0, pz: sd.z + Math.sin(g) * r, tx: sd.x, ty: !R.volta ? 0.6 : L.tipo === 'ataque' ? 0.72 : 0.28, tz: sd.z }; }
    camera3(c);
  }
  function camera3(c) { camera.position.set(c.px, c.py, c.pz); camera.lookAt(c.tx, c.ty, c.tz); }
  function sairLance() {
    if (!C || !C.R) return; if (C.R.anel) { C.R.anel.visible = false; scene.remove(C.R.anel); } C.R = null;
    linhasImped.g.visible = false; linhasImped.zona.visible = true; linhasImped.atk.m.material.color.set(0xff2a1e); linhasImped.atk.parede.material.color.set(0xff2a1e);
    for (const p of CORPOS) p.mesh.raiz.visible = p.role === 'AR' ? PARTIDA.regras.impedimento : (!p.out || p.saida !== null);
    G.state = 'var'; ball.hidden = true;
  }
  // fim (ou PULAR): solta todo mundo e aplica a decisão. Nunca deixa a partida presa: a decisão sai mesmo se algo falhar aqui
  function terminar() {
    if (!C) return; const c = C, V = c.V;
    try {
      if (c.R) sairLance(); if (!c.dito) { showBanner(T(V.anula ? TX.anulado : TX.confirmado), V.anula ? 1 : 0, 2.2, true); }
      for (const p of players) { p.cenaPose = null; p._alvoVar = null; p.scripted = false; p.vx = p.vz = 0; }
      const r = referee; r.cenaPose = null; r._alvoVar = null; r.scripted = false; r.vx = r.vz = 0; r.z = Math.max(r.z, -HALF_W + 2); desenharTela(0, false);
    } catch (e) { console.warn('[VAR] fim da cena:', e); }
    C = null; if (hud) { hud.raiz.classList.remove('on', 'lance'); }
    setLetterbox(false); $('skipBtn').hidden = true; $('cineLabel').textContent = ''; ball.hidden = false; G.semNomes = c.semNomes; G.state = c.antes;
    if (c.antes === 'goal') G.goalTimer = Math.min(G.goalTimer, 0);
    if (V.anula) anularGol(V); else c.depois();
  }
  window.Arbitragem = { aviso, montarCabine, iniciar, atualizar, atualizarLance, camera: camCena, terminar, get ativa() { return !!C; }, get estado() { return C ? { plano: C.plano, t: C.t } : null; }, _tx: TX };
  window.FutebolJS.registrarFase({ id: 'arbitragem', nome: 'O VAR e os avisos do árbitro', nucleoMinimo: '8.1.5', iniciar: async () => {} });
})();
