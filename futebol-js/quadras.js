/* =====================================================================
   FUTEBOL JS · quadras.js · (8.21.0, pedido do Herick) O QUE O TÊNIS, O BASQUETE E O BOLICHE TÊM EM COMUM
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'quadras' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. window.Quadras é usado por
     tenisMetro.js, basqueteMetro.js, bolicheMetro.js e lazerMetro.js (que o baixa antes dos três).
   - O PEDIDO: "HUD antiga menos moderna", "caixas de textos ocupando espaços demais", "torcida para o lado errado", "não tem mapas diferentes", "dificuldade
     sem refino", "engasgadas" e "a primeira vez em cada um tenha um tutorial". O que resolve cada coisa mora aqui, uma vez só, para os três ficarem iguais:
       · Quadras.hud(...) ....... a HUD nova: botões redondos com ícone em pixel art, o placar pequeno, a faixa grande só nas jogadas grandes, os avisos numa linha
                                  embaixo do placar e a fala de quem está jogando numa legenda de uma ou duas linhas no pé da tela (com um balãozinho em cima de quem fala).
       · Quadras.tutorial(...) .. o tutorial da primeira vez: um cartão pequeno por passo, o botão certo piscando, e o passo só termina quando o jogador FAZ.
       · Quadras.painel(...) .... a montagem da partida numa tela só (modo, lugar, dificuldade, tamanho), no lugar de cinco cartões seguidos.
       · Quadras.DIF ............ as quatro dificuldades e o que cada uma muda (DIF_JOGO: a medida própria de um jogo; hoje, o tênis). A Lenda abre quando o jogador vence na Difícil.
       · Quadras.plateia(...) ... a torcida do estádio (crowd.avulsa, do jogo.js): frente, lado e costas, olhando para a quadra.
       · Quadras.replay() ....... grava os últimos segundos (bonecos e bola) e passa de novo de outro ângulo: a câmera lenta mostra o que aconteceu DE VERDADE.
       · Quadras.anguloLivre() .. o lado de onde filmar alguém com menos gente na frente (o replay do basquete).
       · Quadras.toque() ........ um botão que responde também com outro dedo no direcional.
       · Quadras.cenario ........ céu, prédios, árvores, mar e placas, peças comuns dos lugares.
       · Quadras.aquecer() ...... desenha tudo uma vez com a tela preta: sem isso, cada coisa que aparecia pela primeira vez (seta, faísca, anel) dava uma engasgada.
   - Desempenho: a HUD só escreve no DOM quando o valor muda e as animações são do navegador (Element.animate), sem forçar a página a se medir de novo; a medida
     da tela é lida uma vez e quando ela muda de tamanho. O replay usa um bloco de memória só, criado uma vez por partida.
   - Não salva nada: o tutorial feito, a dificuldade e o lugar escolhidos ficam em metro.lazer.ten / basq / bol (tut, dif, loc), gravados por quem chama.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const TT = (k) => (typeof window.T === 'function' ? window.T(k) : k);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ================================================================== OS ÍCONES (11 x 11, brancos)
  const G = {
    pausa: ['...........', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '...........'],
    sair: ['#######....', '#.....#....', '#.....#..#.', '#........##', '#...#######', '#...#######', '#........##', '#.....#..#.', '#.....#....', '#######....', '...........'],
    raquete: ['...####....', '..#.#.##...', '.##.#.#.#..', '.#######.#.', '.#.#.#.###.', '.##.#.#.#..', '..#######..', '...###.#...', '..##.......', '.##........', '##.........'],
    corte: ['........##.', '.......##..', '......##...', '.....##....', '....##.....', '...##......', '..##...#...', '.##....#...', '......###..', '.......#...', '.#########.'],
    balao: ['....###....', '..##...##..', '.#.......#.', '.#.......#.', '#.........#', '#.........#', '#........##', '.......#.##', '........###', '.........##', '...........'],
    sacar: ['....###....', '...#####...', '...#####...', '....###....', '...........', '.....#.....', '....###....', '...#.#.#...', '.....#.....', '.....#.....', '.....#.....'],
    olho: ['...........', '...#####...', '..#.....#..', '.#..###..#.', '#..#####..#', '#..##.##..#', '#..#####..#', '.#..###..#.', '..#.....#..', '...#####...', '...........'],
    raio: ['......##...', '.....##....', '....##.....', '...##......', '..#######..', '.....###...', '.....##....', '....##.....', '...##......', '...#.......', '...........'],
    cesta: ['#########..', '#.......#..', '#.#####.#..', '#.#...#.#..', '#########..', '..#####....', '..#.#.#....', '...#.#.....', '...###.....', '...........', '...........'],
    bola: ['...#####...', '..#..#..#..', '.#...#...#.', '#.#..#..#.#', '#..#.#.#..#', '###########', '#..#.#.#..#', '#.#..#..#.#', '.#...#...#.', '..#..#..#..', '...#####...'],
    passe: ['...........', '......##...', '.......##..', '........##.', '##########.', '##########.', '........##.', '.......##..', '......##...', '...........', '...........'],
    drible: ['...........', '.#.....#...', '..#...#.#..', '...#.#...#.', '....#.....#', '...........', '.......###.', '......#####', '......#####', '.......###.', '...........'],
    mao: ['....#.#....', '..#.#.#.#..', '..#.#.#.#..', '..#.#.#.#..', '..#######..', '#.#######..', '#########..', '.########..', '..#######..', '...#####...', '...#####...'],
    toco: ['.#.#.#.....', '.#.#.#.#...', '.#######...', '#########..', '.########..', '..######...', '..#####.##.', '..#####.###', '..#####.##.', '...........', '...........'],
    salto: ['.....#.....', '....###....', '...#####...', '..#######..', '....###....', '....###....', '....###....', '...........', '.#########.', '...........', '...........'],
    boliche: ['...#####...', '..#######..', '.##.#.####.', '.#########.', '####.######', '###########', '###########', '.#########.', '.#########.', '..#######..', '...#####...'],
    pino: ['....###....', '...#####...', '...#####...', '....###....', '....###....', '...#####...', '..#######..', '..#######..', '..#######..', '...#####...', '....###....'],
    alvo: ['...#####...', '..#..#..#..', '.#...#...#.', '#....#....#', '#..#####..#', '####.#.####', '#..#####..#', '#....#....#', '.#...#...#.', '..#..#..#..', '...#####...'],
    curva: ['...###.....', '.....##....', '......##...', '.......#...', '.......#...', '......##...', '.....##....', '..#.##.....', '..###......', '..####.....', '...........'],
    pessoa: ['....###....', '....###....', '....###....', '...........', '...#####...', '..#######..', '..#.###.#..', '....###....', '....#.#....', '....#.#....', '...##.##...'],
    grupo: ['..##...##..', '..##...##..', '...........', '.####.####.', '.####.####.', '.####.####.', '..##...##..', '..##...##..', '..##...##..', '...........', '...........'],
    tabela: ['###########', '#..#..#..##', '###########', '#..#..#..##', '#..#..#..##', '###########', '#..#..#..##', '#..#..#..##', '###########', '...........', '...........'],
    avancar: ['...........', '#....#.....', '##...##....', '###..###...', '####.####..', '##########.', '####.####..', '###..###...', '##...##....', '#....#.....', '...........'],
    trofeu: ['###########', '#.#######.#', '#.#######.#', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....', '....###....', '..#######..', '...........'],
    relogio: ['...#####...', '..#.....#..', '.#...#...#.', '#....#....#', '#....#....#', '#....###..#', '#.........#', '#.........#', '.#.......#.', '..#.....#..', '...#####...'],
    ok: ['...........', '.........##', '........##.', '.......##..', '......##...', '##...##....', '.##.##.....', '..###......', '...#.......', '...........', '...........'],
    fala: ['.#########.', '###########', '##.##.##.##', '##.##.##.##', '###########', '.#########.', '...###.....', '...##......', '...#.......', '...........', '...........'],
    andar: ['.....#.....', '....###....', '.....#.....', '..#..#..#..', '.##.....##.', '####...####', '.##.....##.', '..#..#..#..', '.....#.....', '....###....', '.....#.....'],
    chuva: ['...####....', '..######...', '.#########.', '###########', '.#########.', '...........', '..#..#..#..', '.#..#..#...', '...........', '..#..#..#..', '.#..#..#...'],
    cadeado: ['...#####...', '..#.....#..', '..#.....#..', '..#.....#..', '.#########.', '.#########.', '.####.####.', '.####.####.', '.#########.', '.#########.', '...........'],
  };
  const SVG = {};
  function ico(k, t) { if (!SVG[k]) { let d = ''; (G[k] || G.ok).forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === '#') { let w = 1; while (l[x + w] === '#') w++; d += 'M' + x + ' ' + y + 'h' + w + 'v1h-' + w + 'z'; x += w - 1; } }); SVG[k] = d; } return '<svg viewBox="0 0 11 11" width="' + (t || 22) + '" height="' + (t || 22) + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="' + SVG[k] + '"/></svg>'; }

  // ================================================================== OS TEXTOS COMUNS
  const TX = {
    pular: X('Pular', 'Skip', 'Saltar', 'Salta', 'Passer'), pularT: X('Pular tutorial', 'Skip tutorial', 'Saltar tutorial', 'Salta tutorial', 'Passer le tutoriel'), entendi: X('Entendi', 'Got it', 'Entendido', 'Capito', 'Compris'),
    tutorial: X('Primeira vez', 'First time', 'Primera vez', 'Prima volta', 'Première fois'), muitoBem: X('Muito bem!', 'Well done!', '¡Muy bien!', 'Molto bene!', 'Très bien !'),
    replay: X('REPLAY', 'REPLAY', 'REPETICIÓN', 'REPLAY', 'RALENTI'),
    lugar: X('Lugar', 'Venue', 'Lugar', 'Luogo', 'Lieu'), dificuldade: X('Dificuldade', 'Difficulty', 'Dificultad', 'Difficoltà', 'Difficulté'), modo: X('Modo', 'Mode', 'Modo', 'Modalità', 'Mode'), tamanho: X('Duração', 'Length', 'Duración', 'Durata', 'Durée'),
    facil: X('Tranquila', 'Relaxed', 'Tranquila', 'Tranquilla', 'Tranquille'), facilS: X('Adversário mais fraco, mais tempo para acertar', 'Weaker opponent, more time to hit it right', 'Rival más débil, más tiempo para acertar', 'Avversario più debole, più tempo per colpire', 'Adversaire plus faible, plus de temps pour réussir'),
    normal: X('Equilibrada', 'Balanced', 'Equilibrada', 'Equilibrata', 'Équilibrée'), normalS: X('Adversário do seu nível', 'An opponent at your level', 'Rival de tu nivel', 'Avversario del tuo livello', 'Adversaire de ton niveau'),
    dificil: X('Difícil', 'Hard', 'Difícil', 'Difficile', 'Difficile'), dificilS: X('Adversário melhor que você e menos ajuda', 'An opponent better than you and less help', 'Rival mejor que tú y menos ayuda', 'Avversario più forte di te e meno aiuti', 'Adversaire meilleur que toi et moins d’aide'),
    lenda: X('Lenda', 'Legend', 'Leyenda', 'Leggenda', 'Légende'), lendaS: X('Quase não erra. Você não tem ajuda nenhuma', 'Barely misses. You get no help at all', 'Casi no falla. No tienes ninguna ayuda', 'Non sbaglia quasi mai. Nessun aiuto', 'Ne rate presque rien. Aucune aide'),
    lendaF: X('Vença uma partida na Difícil para abrir a Lenda', 'Win a match on Hard to unlock Legend', 'Gana un partido en Difícil para abrir Leyenda', 'Vinci una partita in Difficile per sbloccare Leggenda', 'Gagne un match en Difficile pour débloquer Légende'),
    lendaAbriu: X('A dificuldade Lenda abriu!', 'Legend difficulty unlocked!', '¡Se abrió la dificultad Leyenda!', 'Difficoltà Leggenda sbloccata!', 'La difficulté Légende est débloquée !'),
    fechaChuva: X('Fechada: está chovendo', 'Closed: it’s raining', 'Cerrada: está lloviendo', 'Chiuso: piove', 'Fermé : il pleut'),
  };
  // ================================================================== AS DIFICULDADES
  //   nv: quanto o adversário fica acima (ou abaixo) do nível do jogador · jan: o tamanho da janela de acerto · ajuda: 1 anda sozinho até a bola, 0 não anda ·
  //   erra: o quanto a IA erra (1 = normal) · reage: o tempo de reação da IA · xp: a prática que a partida dá
  const DIF = {
    facil: { id: 'facil', nv: -1.7, jan: 1.45, ajuda: 1, erra: 1.45, reage: 1.5, xp: 0.6 },
    normal: { id: 'normal', nv: 0, jan: 1, ajuda: 0.9, erra: 1, reage: 1, xp: 1 },
    dificil: { id: 'dificil', nv: 1.5, jan: 0.78, ajuda: 0.6, erra: 0.72, reage: 0.8, xp: 1.3 },
    lenda: { id: 'lenda', nv: 3.0, jan: 0.62, ajuda: 0, erra: 0.5, reage: 0.62, xp: 1.6 },
  };
  // o tênis pede outra medida (medido com robôs de três níveis de pontaria): nele a Difícil saía fácil e a Lenda era um paredão
  const DIF_JOGO = { ten: { facil: { nv: -1.2 }, normal: { nv: 1.6, jan: 0.95, erra: 0.7, reage: 0.8, ajuda: 0.85 }, dificil: { nv: 3.1, jan: 0.78, erra: 0.58, reage: 0.72, ajuda: 0.5 }, lenda: { nv: 4.0, jan: 0.68, erra: 0.53, reage: 0.66, ajuda: 0.4 } } };
  const dif = (id, jogo) => { const d = DIF[id] || DIF.normal, q = jogo && DIF_JOGO[jogo] && DIF_JOGO[jogo][d.id]; return q ? Object.assign({}, d, q) : d; };
  // o que a tela oferece: a última escolhida; quem venceu 3 seguidas numa dificuldade recebe a próxima já marcada, e quem perdeu 3 seguidas, a de baixo
  function difSugerida(Z) { const L = ['facil', 'normal', 'dificil', 'lenda']; let i = Math.max(0, L.indexOf(Z.dif || 'normal')); if ((Z.seq | 0) >= 3) i++; else if ((Z.seq | 0) <= -3) i--; i = clamp(i, 0, lendaAberta(Z) ? 3 : 2); return L[i]; }
  const lendaAberta = (Z) => !!(Z.vd && ((Z.vd.dificil | 0) > 0 || (Z.vd.lenda | 0) > 0));
  // a partida acabou: anota a vitória por dificuldade e a sequência. Devolve true se a Lenda acabou de abrir
  function anotarDif(Z, id, venceu, valeu) { const antes = lendaAberta(Z); Z.dif = id; if (!valeu) return false; Z.vd = Z.vd || {}; if (venceu) Z.vd[id] = (Z.vd[id] | 0) + 1; Z.seq = venceu ? Math.max(1, (Z.seq | 0) + 1) : Math.min(-1, (Z.seq | 0) - 1); if (Math.abs(Z.seq) > 3) Z.seq = Z.seq > 0 ? 1 : -1; return !antes && lendaAberta(Z); }
  const opsDif = (Z) => ['facil', 'normal', 'dificil', 'lenda'].map((id) => { const fe = id === 'lenda' && !lendaAberta(Z); return { id, t: TX[id], sub: fe ? TX.lendaF : TX[id + 'S'], off: fe, ico: fe ? 'cadeado' : null }; });

  // ================================================================== O ESTILO
  function css() {
    if (document.getElementById('qdCss')) return; const st = document.createElement('style'); st.id = 'qdCss';
    const FD = 'var(--font-display,monospace)', FB = 'var(--font-body,sans-serif)';
    st.textContent = '.qdHud{position:fixed;inset:0;z-index:13;pointer-events:none;font:700 12px/1.2 ' + FD + ';color:#f4f4ec;user-select:none;-webkit-user-select:none;touch-action:none;--ac:#f2c230}'
      + '.qdHud>*{position:absolute;box-sizing:border-box}.qdHud svg{display:block}'
      + '.qdHud button{pointer-events:auto;font:700 9px/1 ' + FD + ';color:#f4f4ec;cursor:pointer;touch-action:none;border:0;padding:0;margin:0;-webkit-tap-highlight-color:transparent}'
      // o canto: a pausa e o placar
      + '.qdHud .qTop{left:8px;top:8px;display:flex;gap:6px;align-items:flex-start}.qdHud .qPau{width:44px;height:44px;display:grid;place-items:center;background:rgba(12,18,32,.72);border-radius:10px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.16)}'
      + '.qdHud .qPl{background:rgba(12,18,32,.8);border-radius:10px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.12);overflow:hidden}'
      // a linha de avisos (pequena, embaixo do placar do centro) e a faixa grande
      + '.qdHud .qAv{left:50%;top:58px;transform:translateX(-50%);max-width:62%;padding:4px 10px;border-radius:8px;background:rgba(12,18,32,.88);font-size:12px;line-height:1.25;text-align:center;opacity:0;will-change:opacity}'
      + '.qdHud .qFx{left:0;right:0;top:31%;text-align:center;font-size:36px;line-height:1.05;letter-spacing:.03em;color:var(--ac);opacity:0;padding:0 12px;text-shadow:0 4px 0 #10151f,3px 0 0 #10151f,-3px 0 0 #10151f,0 -3px 0 #10151f;will-change:transform,opacity}.qdHud .qFx.lon{font-size:25px}'
      + '.qdHud .qFx small{display:block;font-size:13px;color:#f4f4ec;margin-top:5px;letter-spacing:.02em;text-shadow:0 2px 0 #10151f,2px 0 0 #10151f,-2px 0 0 #10151f}'
      // a fala: uma legenda no pé da tela, com o nome na cor do time
      + '.qdHud .qFala{left:50%;bottom:10px;transform:translateX(-50%);max-width:min(300px,42%);padding:4px 9px 5px;border-radius:8px;background:rgba(12,18,32,.84);font:600 11px/1.28 ' + FB + ';text-align:center;opacity:0;transition:opacity .16s}.qdHud .qFala b{color:var(--fc,#f2c230);font:700 10px/1.2 ' + FD + ';margin-right:5px}.qdHud .qFala.on{opacity:1}.qdHud.cena .qFala{bottom:auto;top:calc(8% + 8px)}.qdHud.cena .qBal{visibility:hidden!important}'
      + '.qdHud .qBal{left:0;top:0;width:20px;height:18px;color:#fff;display:none;will-change:transform;filter:drop-shadow(0 2px 0 rgba(0,0,0,.6))}'
      // o direcional, o fôlego e os botões de ação
      + '.qdHud .qJoy{left:14px;bottom:14px;width:112px;height:112px;border-radius:50%;background:rgba(12,18,32,.36);box-shadow:inset 0 0 0 2px rgba(255,255,255,.3);pointer-events:auto;touch-action:none}.qdHud .qJoy i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(244,244,236,.85);will-change:transform}'
      + '.qdHud .qFol{left:18px;bottom:134px;width:104px;height:16px;display:flex;align-items:center;gap:5px}.qdHud .qFol svg{filter:drop-shadow(0 0 1px #10151f) drop-shadow(0 0 1px #10151f)}.qdHud .qFol>span{flex:1;height:6px;border-radius:3px;background:rgba(12,18,32,.7);overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.18)}.qdHud .qFol u{display:block;height:100%;width:100%;background:#4fd08a;transform-origin:0 50%}'
      + '.qdHud .qBts{right:14px;bottom:14px;width:176px;height:176px}.qdHud .qBts button{position:absolute;width:62px;height:62px;border-radius:50%;background:rgba(12,18,32,.62);box-shadow:inset 0 0 0 2px var(--bc,#8fa6c0);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;transition:opacity .14s,transform .08s}'
      + '.qdHud .qBts button span{max-width:60px;font-size:8.5px;line-height:1.05;text-align:center;overflow-wrap:anywhere}.qdHud .qBts button.lg span{font-size:7.5px;letter-spacing:-.03em}.qdHud .qBts button.p{width:82px;height:82px;background:var(--bf,rgba(200,53,43,.9))}.qdHud .qBts button.p span{font-size:9.5px;max-width:74px}.qdHud .qBts button.p.lg span{font-size:8px}'
      + '.qdHud .qBts .b1{right:0;bottom:0}.qdHud .qBts .b2{right:90px;bottom:0}.qdHud .qBts .b3{right:76px;bottom:70px}.qdHud .qBts .b4{right:0;bottom:92px}'
      + '.qdHud .qBts button.off{opacity:.3}.qdHud .qBts button.oc{visibility:hidden}.qdHud button.aperta{transform:scale(.93);filter:brightness(1.3)}.qdHud .qBts button.arm{box-shadow:inset 0 0 0 3px #4fd08a,0 0 0 3px rgba(79,208,138,.4)}'
      // a cena (as tarjas), o clarão e o "pular"
      + '.qdHud .qTa{left:0;right:0;height:8%;background:#000;transform:scaleY(0);transition:transform .16s}.qdHud .qTa.c{top:0;transform-origin:0 0}.qdHud .qTa.b{bottom:0;transform-origin:0 100%}.qdHud.cine .qTa{transform:none}'
      + '.qdHud .qFlash{inset:0;opacity:0}.qdHud.cine .qJoy,.qdHud.cine .qBts,.qdHud.cine .qFol{opacity:0;pointer-events:none}.qdHud.cena .qTop,.qdHud.cena .qAv,.qdHud.cena .qFx,.qdHud.cena .qExtra{visibility:hidden}.qdHud.tut .qPl,.qdHud.tut .qExtra{display:none!important}.qdHud.cine .qFx{top:auto;bottom:20%;font-size:28px}'
      + '.qdHud .qCena{inset:0;display:none;pointer-events:auto;touch-action:none}.qdHud.cena .qCena{display:block}.qdHud .qPul{right:12px;bottom:calc(8% + 8px);min-width:76px;height:44px;border-radius:10px;background:rgba(12,18,32,.72);font-size:11px;display:none;place-items:center}.qdHud.cena .qPul{display:grid}'
      + '.qdHud .qLeg{left:16px;bottom:calc(8% + 12px);max-width:62%;display:none;padding:6px 12px 7px;border-radius:8px;background:rgba(12,18,32,.62)}.qdHud .qLeg:empty{display:none}.qdHud.cena .qLeg{display:block}.qdHud .qLeg b{display:block;font-size:20px;line-height:1.1;color:var(--ac)}.qdHud .qLeg span{font:600 12px/1.3 ' + FB + '}.qdHud .qRep{right:14px;top:calc(8% + 8px);padding:4px 9px;border-radius:6px;background:#c8352b;font-size:11px;display:none}.qdHud.rep .qRep{display:block}'
      // o tutorial
      + '.qdHud .qTut{left:58px;top:8px;width:min(348px,48%);background:rgba(12,18,32,.92);border-radius:12px;box-shadow:inset 0 0 0 2px var(--ac),0 6px 18px rgba(0,0,0,.35);padding:8px 10px;display:grid;grid-template-columns:auto 1fr auto;gap:3px 9px;align-items:center;pointer-events:auto}'
      + '.qdHud .qTut>i{grid-row:1/span 2;width:40px;height:40px;border-radius:10px;background:var(--ac);color:#14202e;display:grid;place-items:center}.qdHud .qTut h4{margin:0;font:700 13px/1.15 ' + FD + ';color:var(--ac)}.qdHud .qTut p{margin:0;font:600 12px/1.3 ' + FB + ';color:#e8ecf2}'
      + '.qdHud .qTut button{grid-column:3;grid-row:1/span 2;width:76px;min-height:44px;border-radius:9px;background:rgba(255,255,255,.1);font-size:10px;line-height:1.15;white-space:normal;padding:0 6px}.qdHud .qTut button.pri{background:var(--ac);color:#14202e}'
      + '.qdHud .qTut em{grid-column:1/-1;display:flex;gap:4px;height:4px;margin-top:3px}.qdHud .qTut em u{flex:1;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}.qdHud .qTut em u::after{content:"";display:block;height:100%;width:calc(100% * var(--k,0));background:#4fd08a}.qdHud .qTut.bom{box-shadow:inset 0 0 0 2px #4fd08a,0 6px 18px rgba(0,0,0,.35)}'
      + '.qdHud.tut .qAv{top:var(--ty,96px)}@keyframes qdAlvo{0%,100%{box-shadow:inset 0 0 0 3px #fff,0 0 0 0 rgba(242,194,48,.9)}50%{box-shadow:inset 0 0 0 3px #fff,0 0 0 9px rgba(242,194,48,.25)}}.qdAlvo{animation:qdAlvo 1s ease-in-out infinite!important;opacity:1!important}'
      // a pausa aberta por cima da partida veste a mesma roupa da HUD nova
      + '.qdHud~#mtCard .cx{border:0;border-radius:14px;background:#121b2b;width:min(400px,100%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.14),0 10px 30px rgba(0,0,0,.5)}.qdHud~#mtCard .cx button{border:0;border-radius:10px;background:#1d2a40}.qdHud~#mtCard .cx button.pri{background:#f2c230}'
      // o painel de montar a partida
      + '#qdPainel{position:fixed;inset:0;z-index:22;display:flex;align-items:center;justify-content:center;background:rgba(8,10,16,.66);padding:6px 8px;box-sizing:border-box;--ac:#f2c230}#qdPainel .cx{width:min(724px,100%);max-height:100%;display:flex;flex-direction:column;background:#121b2b;border-radius:14px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.14),0 10px 30px rgba(0,0,0,.5);color:#f4f4ec;overflow:hidden}'
      + '#qdPainel header{flex:none;display:flex;align-items:center;gap:10px;padding:4px 4px 4px 14px;background:rgba(255,255,255,.05)}#qdPainel header h3{flex:1;margin:0;font:700 15px/1.2 ' + FD + ';color:var(--ac)}#qdPainel header small{font:700 12px/1.2 ' + FD + ';color:#cfd8e4;text-align:right}'
      + '#qdPainel button{font:700 12px/1.15 ' + FD + ';color:#f4f4ec;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#qdPainel header button{flex:none;width:44px;height:44px;border-radius:10px;background:rgba(255,255,255,.08);display:grid;place-items:center}'
      + '#qdPainel .ro{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:6px 12px;display:grid;grid-template-columns:44% minmax(0,1fr);column-gap:14px;align-items:stretch}#qdPainel .co{display:flex;flex-direction:column;justify-content:space-between;gap:6px;min-width:0}#qdPainel .ln>h5{margin:0 0 3px;font:700 10px/1 ' + FD + ';letter-spacing:.06em;color:#8fa6c0;text-transform:uppercase}'
      + '#qdPainel .op{display:flex;gap:6px}#qdPainel .op>button{flex:1 1 auto;min-width:0;min-height:44px;border-radius:9px;background:#1d2a40;padding:4px 4px;display:flex;align-items:center;justify-content:center;gap:5px;overflow-wrap:break-word;font-size:11px}#qdPainel .op>button svg{flex:none}#qdPainel .op>button.on{background:var(--ac);color:#14202e}#qdPainel .op>button.off{opacity:.45}'
      + '#qdPainel .lo{display:grid;grid-template-columns:1fr 1fr}#qdPainel .lo>button{flex-direction:column;padding:4px;gap:3px;justify-content:center;min-height:76px}#qdPainel .lo canvas{width:92px;height:46px;border-radius:6px;image-rendering:pixelated;display:block}'
      + '#qdPainel .info{flex:none;margin:0;padding:0 14px 6px;font:600 11.5px/1.25 ' + FB + ';color:#c5d0de;min-height:15px;text-align:center}'
      + '#qdPainel footer{flex:none;display:flex;gap:8px;padding:6px 12px;background:rgba(255,255,255,.05)}#qdPainel footer button{flex:1;min-height:46px;border-radius:10px;background:#28405f;padding:4px 8px}#qdPainel footer button.pri{background:var(--ac);color:#14202e}#qdPainel footer button:disabled{opacity:.45}#qdPainel footer small{display:block;font:600 10.5px/1.2 ' + FB + ';margin-top:2px;opacity:.85}';
    document.head.appendChild(st);
  }

  // ================================================================== A HUD
  //   op = { raiz, cor, botoes: ['b1'...'b4'], joy: true, aoBotao(k, desceu), aoJoy(x, z) } -> H
  const anim = (e, q, op) => { try { if (e._an) e._an.cancel(); e._an = e.animate(q, op); } catch (x) { /* navegador antigo: sem animação */ } };
  // um toque que vale também com outro dedo no direcional (o navegador só gera 'click' para o primeiro dedo); o click que sobra é o do teclado e o dos leitores de tela
  const toque = (b, f) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); f(e); }); b.addEventListener('click', (e) => { if (e.detail === 0) f(e); }); };
  function hud(op) {
    css(); const h = el('div', 'qdHud'); if (op.id) h.id = op.id; if (op.cor) h.style.setProperty('--ac', op.cor);
    const H = { h, cache: {}, vivo: true, bt: {}, rc: null, vc: null, tAv: 0, fala_: null, limpezas: [] };
    const flash = el('div', 'qFlash'), taC = el('div', 'qTa c'), taB = el('div', 'qTa b'), cena = el('div', 'qCena'), top = el('div', 'qTop'), pau = el('button', 'qPau'), pl = el('div', 'qPl'), av = el('div', 'qAv'), fx = el('div', 'qFx'), fala = el('div', 'qFala'), bal = el('div', 'qBal'), leg = el('div', 'qLeg'), rep = el('div', 'qRep', TT(TX.replay)), pul = el('button', 'qPul', TT(TX.pular));
    pau.type = pul.type = 'button'; pau.innerHTML = ico('pausa', 20); pau.setAttribute('aria-label', op.txPausa || 'Pausa'); bal.innerHTML = ico('fala', 20); fala.innerHTML = '<b></b><span></span>'; leg.innerHTML = '<b></b><span></span>'; av.setAttribute('role', 'status');
    top.appendChild(pau); top.appendChild(pl); H.pl = pl; H.top = top; H.pau = pau;
    for (const e of [cena, flash, taC, taB, top, av, fala, bal, fx, leg, rep]) h.appendChild(e);
    toque(pau, () => { if (op.aoPausa) op.aoPausa(); });
    // o direcional e o fôlego
    if (op.joy !== false) {
      const joy = el('div', 'qJoy'); joy.innerHTML = '<i></i>'; joy.setAttribute('role', 'application'); joy.setAttribute('aria-label', op.txJoy || ''); h.appendChild(joy); H.joy = joy; const kn = joy.firstChild; let dono = null, r0 = null;
      const mover = (e) => { const R = r0.width / 2; let dx = (e.clientX - r0.left - R) / R, dy = (e.clientY - r0.top - R) / R; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } op.aoJoy(dx, dy); kn.style.transform = 'translate(' + Math.round(dx * R * 0.6) + 'px,' + Math.round(dy * R * 0.6) + 'px)'; };
      H.soltarJoy = () => { dono = null; kn.style.transform = ''; op.aoJoy(0, 0); };
      joy.addEventListener('pointerdown', (e) => { e.preventDefault(); dono = e.pointerId; r0 = joy.getBoundingClientRect(); try { joy.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } mover(e); });   // (a posição do direcional é lida só no toque: ler a cada movimento obrigava a página a se medir)
      joy.addEventListener('pointermove', (e) => { if (e.pointerId === dono) mover(e); }); for (const t of ['pointerup', 'pointercancel']) joy.addEventListener(t, (e) => { if (e.pointerId === dono) H.soltarJoy(); });
      const fol = el('div', 'qFol'); fol.innerHTML = ico('raio', 13) + '<span><u></u></span>'; h.appendChild(fol); H.fol = fol; const u = fol.querySelector('u');
      H.folego = (f) => { const v = Math.round(clamp(f, 0, 1) * 50); if (H.cache.fol === v) return; H.cache.fol = v; u.style.transform = 'scaleX(' + v / 50 + ')'; u.style.background = v < 14 ? '#e84f3a' : v < 27 ? '#f2c230' : '#4fd08a'; };
    } else { H.soltarJoy = () => {}; H.folego = () => {}; }
    // os botões de ação: botao(k, { ico, t, off, oc, arm, cor }) só escreve o que mudou
    if (op.botoes) {
      const bs = el('div', 'qBts'); h.appendChild(bs); H.bts = bs;
      for (const k of op.botoes) { const b = el('button', k + (k === 'b1' ? ' p' : '')); b.type = 'button'; b.innerHTML = '<b></b><span></span>'; bs.appendChild(b); H.bt[k] = b;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } b.classList.add('aperta'); op.aoBotao(k, true); });
        const up = (e) => { e.preventDefault(); if (!b.classList.contains('aperta')) return; b.classList.remove('aperta'); op.aoBotao(k, false); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
    }
    H.botao = (k, o) => { const b = H.bt[k]; if (!b) return; const c = H.cache, ck = 'b_' + k, v = o ? (o.ico || '') + '|' + (o.t || '') + '|' + (o.off ? 1 : 0) + '|' + (o.arm ? 1 : 0) + '|' + (o.cor || '') : '-'; if (c[ck] === v) return; c[ck] = v; b.classList.toggle('oc', !o); if (!o) return;
      if (c[ck + 'i'] !== o.ico) { c[ck + 'i'] = o.ico; b.firstChild.innerHTML = ico(o.ico, k === 'b1' ? 30 : 24); } const t = o.t ? TT(o.t) : ''; if (b.lastChild.textContent !== t) { b.lastChild.textContent = t; b.setAttribute('aria-label', t); b.classList.toggle('lg', t.length > 9); } b.classList.toggle('off', !!o.off); b.classList.toggle('arm', !!o.arm); if (o.cor) b.style.setProperty('--bc', o.cor); };
    // a faixa grande (só nas jogadas grandes) e o aviso pequeno
    H.faixa = (txt, cor, sub) => { fx.textContent = txt; if (sub) fx.appendChild(el('small', '', sub)); fx.classList.toggle('lon', txt.length > 16); fx.style.color = cor || ''; anim(fx, [{ opacity: 0, transform: 'scale(1.7) rotate(-3deg)' }, { opacity: 1, transform: 'scale(.95) rotate(1deg)', offset: 0.13 }, { opacity: 1, transform: 'none', offset: 0.24 }, { opacity: 1, transform: 'none', offset: 0.82 }, { opacity: 0, transform: 'none' }], { duration: 1700, easing: 'ease-out' }); };
    H.aviso = (txt, cor, seg) => { if (av.textContent !== txt) av.textContent = txt; av.style.color = cor === '#e84f3a' ? '#ff8a6a' : cor || '#f4f4ec'; anim(av, [{ opacity: 0, transform: 'translate(-50%,6px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.1 }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.86 }, { opacity: 0, transform: 'translate(-50%,0)' }], { duration: (seg || 1.7) * 1000, easing: 'ease-out' }); };
    H.flash = (cor, o) => { flash.style.background = cor; anim(flash, [{ opacity: o || 0.4 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); };
    // a fala: quem = { nome, cor, ponto() -> { x, y } na tela ou null }
    H.falar = (nome, cor, txt, ponto, seg) => { fala.firstChild.textContent = nome; fala.lastChild.textContent = txt; fala.style.setProperty('--fc', cor || '#f2c230'); fala.classList.add('on'); bal.style.color = cor || '#fff'; bal.style.display = 'block'; H.fala_ = { t: seg || clamp(1.5 + txt.length * 0.028, 1.9, 3.4), ponto }; };
    H.calar = () => { if (!H.fala_) return; H.fala_ = null; fala.classList.remove('on'); bal.style.display = 'none'; };
    // a cena: tarjas (cine), cena inteira com PULAR (cena) e replay
    H.cine = (on) => { if (H.cache.cine !== !!on) { H.cache.cine = !!on; h.classList.toggle('cine', !!on); } };
    // o = { tit, sub, replay, aoToque (um toque: passa para a próxima parte), aoPular (o botão: corta tudo) }
    H.cena = (o) => { H.oc = o || null; h.classList.toggle('cena', !!o); h.classList.toggle('rep', !!(o && o.replay)); H.cine(!!o); if (o) { for (const e of [fx, av]) if (e._an) { e._an.cancel(); e._an = null; }   // (o aviso de antes da cena não volta depois dela)
      leg.firstChild.textContent = o.tit || ''; leg.lastChild.textContent = o.sub || ''; leg.style.visibility = o.tit ? '' : 'hidden'; } };
    cena.addEventListener('pointerdown', (e) => { e.preventDefault(); const o = H.oc; if (o) (o.aoToque || o.aoPular)(); }); pul.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const o = H.oc; if (o) o.aoPular(); }); h.appendChild(pul);
    // onde um ponto do mundo aparece na tela (a câmera da cena, espelhada)
    H.medir = () => { const cv = document.getElementById('game'), a = cv ? cv.getBoundingClientRect() : null, b = h.getBoundingClientRect(); H.rc = a && a.width ? { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, W: b.width, H: b.height } : { x: 0, y: 0, w: b.width || 740, h: b.height || 340, W: b.width || 740, H: b.height || 340 }; };
    H.mede = true; const rs = () => { H.mede = true; }; window.addEventListener('resize', rs); H.limpezas.push(() => window.removeEventListener('resize', rs));
    H.preparar = (cam, c, ox) => { if (typeof AREA !== 'undefined' && AREA && (AREA.w !== H.aw || AREA.h !== H.ah)) { H.aw = AREA.w; H.ah = AREA.h; H.mede = true; } if (H.mede) { H.mede = false; H.medir(); } const vc = H.vc || (H.vc = new THREE.PerspectiveCamera()); if (vc.fov !== cam.fov || vc.aspect !== cam.aspect) { vc.fov = cam.fov; vc.aspect = cam.aspect; vc.near = 0.1; vc.far = 400; vc.updateProjectionMatrix(); } vc.position.set(ox + c.px, c.py, c.pz); vc.lookAt(ox + c.tx, c.ty, c.tz); vc.updateMatrixWorld(); };
    const V = new THREE.Vector3(), PT = { x: 0, y: 0 };
    H.ponto = (set, x, y, z) => { if (!H.vc || !H.rc) return null; V.set(x, y, z); set.localToWorld(V); V.project(H.vc); if (V.z > 1 || V.z < -1) return null; const R = H.rc; PT.x = R.x + (V.x + 1) / 2 * R.w; PT.y = R.y + (1 - V.y) / 2 * R.h; return PT; };
    H.tick = (dt) => { const F = H.fala_; if (F) { F.t -= dt; if (F.t <= 0) H.calar(); else { const q = F.ponto && F.ponto(); if (q && q.x > 0 && H.rc && q.x < H.rc.W && q.y > 10) { bal.style.visibility = ''; bal.style.transform = 'translate(' + Math.round(q.x - 10) + 'px,' + Math.round(q.y - 20) + 'px)'; } else bal.style.visibility = 'hidden'; } } if (H.tut) H.tut.tick(dt); };
    H.fechar = () => { if (!H.vivo) return; H.vivo = false; for (const f of H.limpezas) try { f(); } catch (e) { /* ok */ } h.remove(); };
    op.raiz.appendChild(h); return H;
  }

  // ================================================================== O TUTORIAL (só na primeira vez)
  //   passos: [{ ico, t (título), d (uma linha), alvo() -> elemento que pisca, entra(), sai(), feito(dt) -> 0 a 1 }]; sem feito(): o passo tem o botão ENTENDI.
  function tutorial(H, passos, aoFim) {
    const c = el('div', 'qTut'), TU = { i: -1, k: 0, ok: 0, passo: null, fim: false }; c.innerHTML = '<i></i><h4></h4><button type="button"></button><p></p><em></em>'; const [iE, hE, bE, pE, eE] = c.children; passos.forEach(() => eE.appendChild(el('u'))); H.h.appendChild(c); H.h.classList.add('tut'); H.tut = TU; let alvo = null, segura = 0;
    const apaga = () => { if (alvo) alvo.classList.remove('qdAlvo'); alvo = null; };
    const ir = (i) => { const a = passos[TU.i]; apaga(); if (a && a.sai) a.sai(); TU.i = i; TU.k = 0; TU.ok = 0; c.classList.remove('bom'); const p = TU.passo = passos[i]; if (!p) return acabar(false);
      iE.innerHTML = ico(p.ico, 24); hE.textContent = TT(p.t); pE.textContent = TT(p.d); bE.textContent = TT(p.feito ? TX.pularT : TX.entendi); bE.className = p.feito ? '' : 'pri'; if (p.entra) p.entra(); anim(c, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); H.h.style.setProperty('--ty', c.offsetHeight + 14 + 'px'); };
    function acabar(pulou) { if (TU.fim) return; TU.fim = true; apaga(); const a = passos[TU.i]; if (a && a.sai) a.sai(); c.remove(); H.h.classList.remove('tut'); H.tut = null; aoFim(pulou); }
    toque(bE, () => { const p = TU.passo; if (p && !p.feito) { eE.children[TU.i].style.setProperty('--k', 1); ir(TU.i + 1); } else acabar(true); });
    TU.acabar = acabar;
    TU.tick = (dt) => { const p = TU.passo; if (!p || TU.fim) return; const q = p.alvo ? p.alvo() : null; if (q !== alvo) { apaga(); alvo = q; if (q) q.classList.add('qdAlvo'); }
      if (TU.ok > 0) { TU.ok -= dt; if (TU.ok <= 0) ir(TU.i + 1); return; } if (!p.feito) return; const k = clamp(p.feito(dt), 0, 1); segura = k; if (k !== TU.k) { TU.k = segura; eE.children[TU.i].style.setProperty('--k', k); } if (k >= 1) { TU.ok = 0.9; apaga(); c.classList.add('bom'); pE.textContent = TT(TX.muitoBem); iE.innerHTML = ico('ok', 24); } };
    ir(0); return TU;
  }

  // ================================================================== O PAINEL DE MONTAR A PARTIDA
  //   op = { raiz, cor, tit, preco (texto), linhas: [{ k, t, val, ops: [{ id, t, sub, off, ico, mini(g, w, h) }] }], botoes: [{ id, t, sub(valores), off(valores), pri }], som, mudou(v) } -> { v, b } ou null
  function painel(op) {
    css(); const velho = document.getElementById('qdPainel'); if (velho) velho.remove();
    return new Promise((ok) => {
      const e = el('div'); e.id = 'qdPainel'; e.setAttribute('role', 'dialog'); if (op.cor) e.style.setProperty('--ac', op.cor); e.innerHTML = '<div class="cx"><header><h3></h3><small></small><button type="button" class="x"></button></header><div class="ro"><div class="co"></div><div class="co"></div></div><p class="info" role="status"></p><footer></footer></div>';
      const v = {}, cos = e.querySelectorAll('.co'), info = e.querySelector('.info'), fo = e.querySelector('footer'), pinta = []; e.querySelector('h3').textContent = op.tit; e.querySelector('header small').textContent = op.preco || ''; const x = e.querySelector('.x'); x.innerHTML = ico('sair', 20); x.setAttribute('aria-label', op.txSair || 'X');
      const fim = (r) => { window.removeEventListener('keydown', tk, true); e.remove(); ok(r); }, tk = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); fim(null); } }; window.addEventListener('keydown', tk, true); x.onclick = () => { if (op.som) op.som(); fim(null); };
      for (const L of op.linhas) {
        const foto = L.ops.some((q) => q.mini); v[L.k] = L.val; const d = el('div', 'ln'), o = el('div', 'op' + (foto ? ' lo' : '')), diz = (q) => { info.textContent = q && q.sub ? TT(q.sub) : ''; }; d.appendChild(el('h5', '', TT(L.t))); d.appendChild(o);   // as figuras dos lugares à esquerda, o resto à direita, e uma linha só de explicação: a da última escolha tocada
        const bs = L.ops.map((q) => { const b = el('button'); b.type = 'button'; b.dataset.id = q.id; if (q.mini) { const cv = el('canvas'); cv.width = 64; cv.height = 32; try { q.mini(cv.getContext('2d'), 64, 32); } catch (er) { /* sem figura */ } b.appendChild(cv); } else if (q.ico) { const s = el('span'); s.innerHTML = ico(q.ico, 14); b.appendChild(s); } b.appendChild(el('span', '', TT(q.t))); o.appendChild(b);
          b.onclick = () => { if (op.som) op.som(); diz(q); if (q.off) return; v[L.k] = q.id; pintar(); }; return [b, q]; });
        if (foto) diz(L.ops.find((q) => q.id === L.val)); pinta.push(() => { for (const [b, q] of bs) { const on = v[L.k] === q.id; b.classList.toggle('on', on); b.classList.toggle('off', !!q.off); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } }); cos[foto ? 0 : 1].appendChild(d);
      }
      for (const B of op.botoes) { const b = el('button', B.pri ? 'pri' : ''); b.type = 'button'; b.dataset.b = B.id; const t = el('span', '', TT(B.t)), s = el('small'); b.appendChild(t); b.appendChild(s); fo.appendChild(b); b.onclick = () => { if (op.som) op.som(); fim({ v, b: B.id }); }; pinta.push(() => { const off = B.off && B.off(v); b.disabled = !!off; const q = off || (B.sub ? B.sub(v) : ''); s.textContent = q; s.style.display = q ? '' : 'none'; }); }
      const pintar = () => { if (op.mudou) op.mudou(v); for (const f of pinta) f(); }; pintar(); op.raiz.appendChild(e);
    });
  }

  // ================================================================== O REPLAY: os bonecos e a bola dos últimos segundos, de verdade
  //   gravar(dt, bola) a cada quadro: guarda no máximo 30 amostras por segundo, cada uma com a HORA dela (R.agora). Por isso o replay anda na velocidade certa em
  //   qualquer celular, mesmo se o jogo estiver a 20 quadros por segundo. por(hora) põe todo mundo e a bola como estavam naquela hora e devolve a bola.
  function replay(bonecos, seg) {
    const FPS = 30, N = Math.round((seg || 5) * FPS), ossos = bonecos.map((m) => { const L = [m.corpo, m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.bracoE.cotovelo, m.bracoD.cotovelo, m.pernaE.joelho, m.pernaD.joelho, m.cabeca].filter(Boolean); return { m, L, n: 4 + L.length * 3 }; });
    const tam = ossos.reduce((a, o) => a + o.n, 0) + 5, D = new Float32Array(N * tam), R = { n: 0, i: 0, acc: 0, agora: 0 };
    R.gravar = (dt, bola, forca) => { R.agora += dt; R.acc += dt; if (R.acc < 1 / FPS - 0.002 && !forca) return; R.acc = 0; let o = R.i * tam; D[o++] = R.agora; D[o++] = bola.x; D[o++] = bola.y; D[o++] = bola.z; D[o++] = bola.visivel === false ? 0 : 1;
      for (const q of ossos) { const r = q.m.raiz; D[o++] = r.position.x; D[o++] = r.position.y; D[o++] = r.position.z; D[o++] = r.rotation.y; for (const b of q.L) { const e = b.rotation; D[o++] = e.x; D[o++] = e.y; D[o++] = e.z; } } R.i = (R.i + 1) % N; R.n = Math.min(N, R.n + 1); };
    R.limpar = () => { R.n = 0; R.i = 0; };
    const hora = (k) => D[((R.i - R.n + k + N * 2) % N) * tam]; R.desde = () => (R.n ? hora(0) : 0); R.ate = () => (R.n ? hora(R.n - 1) : 0);
    const bl = { x: 0, y: 0, z: 0, vis: true }, mist = (a, b, k) => a + (b - a) * k, ang = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 6.28318531; while (d < -Math.PI) d += 6.28318531; return a + d * k; };
    R.por = (t) => { if (R.n < 2) return null; let lo = 0, hi = R.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (hora(m) <= t) lo = m; else hi = m; } const ini = (R.i - R.n + N * 2) % N; let a = ((ini + lo) % N) * tam, b = ((ini + hi) % N) * tam; const k = clamp((t - D[a]) / Math.max(1e-4, D[b] - D[a]), 0, 1); bl.x = mist(D[a + 1], D[b + 1], k); bl.y = mist(D[a + 2], D[b + 2], k); bl.z = mist(D[a + 3], D[b + 3], k); bl.vis = D[a + 4] > 0.5; a += 5; b += 5;
      for (const q of ossos) { const r = q.m.raiz; r.position.set(mist(D[a], D[b], k), mist(D[a + 1], D[b + 1], k), mist(D[a + 2], D[b + 2], k)); r.rotation.y = ang(D[a + 3], D[b + 3], k); a += 4; b += 4; for (const s of q.L) { s.rotation.set(ang(D[a], D[b], k), ang(D[a + 1], D[b + 1], k), ang(D[a + 2], D[b + 2], k)); a += 3; b += 3; } } return bl; };
    return R;
  }

  // o ângulo mais livre para filmar (x, z) de d metros: testa os lados do arco e fica com o que tem menos gente na frente. ang 0 = de frente para o +z; meio = o preferido
  function anguloLivre(bonecos, alvo, x, z, d, meio, abre) {
    let melhor = meio, nota = 1e9; for (let i = 0; i < 9; i++) { const a = meio + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * abre / 4, cx = x + Math.sin(a) * d, cz = z + Math.cos(a) * d; let n = Math.abs(a - meio) * 0.35;
      for (const m of bonecos) { if (m === alvo) continue; const p = m.raiz.position, k = clamp(((p.x - x) * (cx - x) + (p.z - z) * (cz - z)) / (d * d), 0, 1.15), dx = p.x - (x + (cx - x) * k), dz = p.z - (z + (cz - z) * k), q = Math.hypot(dx, dz), larg = 0.45 + k * 0.35; if (k > 0.06 && q < larg + 0.35) n += (larg + 0.35 - q) * (1 + k * 3); }
      if (n < nota) { nota = n; melhor = a; } } return melhor;
  }

  // ================================================================== O DIRETOR: uma cena é uma lista de planos { dur, cam(k, t), tit, sub, entra(), quadro(k, t), replay }
  //   tocar na tela passa ao próximo plano; PULAR corta tudo; no fim chama fim(). Quem usa: enquanto D.c existe, o jogo fica parado e a câmera é a do plano.
  function diretor(hud) {
    const D = { c: null };
    const mostra = (tit, sub) => { const c = D.c, H = hud(); if (H && c) H.cena({ tit, sub, replay: !!c.q.replay, aoToque: () => plano(c.i + 1), aoPular: D.terminar }); };
    const plano = (i) => { const c = D.c; if (!c) return; const q = c.planos[i]; if (!q) return D.terminar(); c.i = i; c.t = 0; c.q = q; if (q.entra) q.entra(); mostra(q.tit || '', q.sub || ''); };
    D.legenda = mostra; D.abrir = (planos, fim) => { D.fechar(); D.c = { planos, i: -1, t: 0, fim }; plano(0); };
    D.fechar = () => { if (!D.c) return; D.c = null; const H = hud(); if (H) H.cena(null); };
    D.terminar = () => { const c = D.c; if (!c) return; D.fechar(); if (c.fim) c.fim(); };
    D.tick = (dt) => { const c = D.c; if (!c) return; c.t += dt; const q = c.q; if (q.quadro) q.quadro(Math.min(1, c.t / q.dur), c.t); if (D.c === c && c.q === q && c.t >= q.dur) plano(c.i + 1); };
    D.cam = () => { const c = D.c; return c && c.q && c.q.cam ? c.q.cam(Math.min(1, c.t / c.q.dur), c.t) : null; }; D.rep = () => !!(D.c && D.c.q && D.c.q.replay);
    return D;
  }
  // ================================================================== OS LUGARES: peças comuns
  const escuro = (c, k) => { const n = parseInt(String(c).slice(1), 16), f = (v) => Math.round(((n >> v) & 255) * k).toString(16).padStart(2, '0'); return '#' + f(16) + f(8) + f(0); };
  const cenario = { escuro,
    // o céu em degradê (uma cúpula, 1 chamada, sem luz): cima, meio, horizonte
    ceu(set, cores, raio) { const g = new THREE.SphereGeometry(raio || 120, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), p = g.attributes.position, c = new Float32Array(p.count * 3), a = cores.map((q) => new THREE.Color(q)), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { const h = clamp(p.getY(i) / (raio || 120), 0, 1); if (h < 0.28) t.copy(a[2]).lerp(a[1], h / 0.28); else t.copy(a[1]).lerp(a[0], (h - 0.28) / 0.72); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false })); m.renderOrder = -10; m.frustumCulled = false; set.add(m); return m; },
    arvore(g, x, z, rs, cores) { const h = 1.4 + rs() * 0.8, c = cores || ['#3b7a3f', '#2f6a3a', '#4a8a45']; let q = c[Math.floor(rs() * c.length)]; if (cenario.noite) q = escuro(q, 0.5); g.box(0.3, h, 0.3, '#5a3f28', x, 0, z); g.box(2.0, 1.3, 2.0, q, x, h, z); g.box(1.5, 0.9, 1.5, q, x + 0.15, h + 1.3, z - 0.1); g.box(0.9, 0.5, 0.9, q, x, h + 2.2, z); },
    coqueiro(g, x, z, rs) { const h = 4.2 + rs() * 1.6; for (let i = 0; i < 5; i++) g.box(0.24 - i * 0.02, h / 5 + 0.02, 0.24 - i * 0.02, i % 2 ? '#8a6a48' : '#7a5c3e', x + i * i * 0.035, i * h / 5, z); const tx = x + 0.6; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + rs(); for (let i = 0; i < 4; i++) g.box(0.5, 0.07, 0.5, i % 2 ? '#3f8a48' : '#357a40', tx + Math.cos(a) * (0.3 + i * 0.42), h + 0.12 - i * i * 0.1, z + Math.sin(a) * (0.3 + i * 0.42)); } g.box(0.2, 0.2, 0.2, '#6a4a28', tx + 0.15, h - 0.12, z + 0.1); },
    // um prédio com janelas (a face de dentro vira para a quadra); as acesas brilham à noite
    predio(g, x, z, w, h, d, cor, noite, rs, ladoX, ladoZ) { if (noite) cor = escuro(cor, 0.42); g.box(w, h, d, cor, x, 0, z); g.box(w + 0.3, 0.35, d + 0.3, noite ? '#262a34' : '#5c6068', x, h, z); if (rs() < 0.6) g.box(1.2, 1.1, 1.2, '#7a7f88', x + w * 0.2, h + 0.3, z); const J = (n, px, pz, ex) => { for (let y = 1.6; y < h - 1; y += 2.1) for (let i = 0; i < n; i++) { const a = -0.5 + (i + 0.5) / n, on = noite && rs() < 0.55; g.box(ex ? 0.95 : 0.06, 1.1, ex ? 0.06 : 0.95, on ? '#ffe2a0' : noite ? '#26304a' : '#7fa3c4', x + (ex ? a * w : px), y, z + (ex ? pz : a * d)); } }; if (ladoZ) J(Math.max(1, Math.round(w / 1.9)), 0, ladoZ * (d / 2 + 0.02), true); if (ladoX) J(Math.max(1, Math.round(d / 1.9)), ladoX * (w / 2 + 0.02), 0, false); },
    // um texto num plano (placa, faixa, telão): a letra diminui até caber inteira
    placa(set, txt, w, h, fundo, cor, x, y, z, ry, borda) { const cv = document.createElement('canvas'), W = 256, Hh = Math.max(24, Math.round(256 * h / w)); cv.width = W; cv.height = Hh; const g = cv.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, W, Hh); if (borda) { g.fillStyle = borda; g.fillRect(0, 0, W, 3); g.fillRect(0, Hh - 3, W, 3); } let f = Math.round(Hh * 0.6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + f + 'px monospace'; const lw = g.measureText(txt).width; if (lw > W - 16) { f = Math.max(7, Math.floor(f * (W - 16) / lw)); g.font = '700 ' + f + 'px monospace'; }   // (mede uma vez só: letra por letra custava 250 ms)
      g.fillStyle = cor; g.fillText(txt, W / 2, Hh / 2 + 1); const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry || 0; set.add(m); return m; },
    // a névoa da cidade (que acaba a 140 m) troca de cor e de distância enquanto a quadra está montada; devolve a função que desfaz
    nevoa(cor, perto, longe) { const f = scene.fog; if (!f || !f.color) return () => {}; const a = [f.color.getHex(), f.near, f.far]; f.color.set(cor); f.near = perto; f.far = longe; return () => { f.color.setHex(a[0]); f.near = a[1]; f.far = a[2]; }; },
    // as linhas da quadra: tiras com a borda macia (o jogo não tem antisserrilhado) e a medida EXATA: a beirada de fora da linha é a beirada da textura. L = [[x0, z0, x1, z1]] retângulos no chão
    linhas(set, L, cor, y) { const px = new Uint8Array(32 * 32 * 4).fill(255); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (x < 4 || x > 27 || y < 4 || y > 27) px[(y * 32 + x) * 4 + 3] = 0; const t = new THREE.DataTexture(px, 32, 32, THREE.RGBAFormat); t.generateMipmaps = true; t.needsUpdate = true;   // (branco até na borda transparente: com canvas a borda era preta e a linha de longe ficava cinza)
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
      const P = [], U = [], I = [], M = 0.035, V6 = [0, 0.125, 0.25, 0.75, 0.875, 1], corta = (a, b, mo) => [a - mo, a, a + M, b - M, b, b + mo];
      for (const [x0, z0, x1, z1] of L) { const deitada = x1 - x0 > z1 - z0, X6 = corta(x0, x1, M), Z6 = corta(z0, z1, deitada ? 0.12 : M), b = P.length / 3; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { P.push(X6[i], 0, Z6[j]); U.push(V6[i], V6[j]); } for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const a = b + j * 6 + i; I.push(a, a + 6, a + 1, a + 1, a + 6, a + 7); } }   // (a linha deitada tem a folga transparente maior: com menos de 1 ponto de altura ela sumia aos pedaços lá no fundo; a beirada pintada continua na medida)
      const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); G2.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); G2.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.map((v, i) => (i % 3 === 1 ? 1 : 0))), 3)); G2.setIndex(I);
      const m = new THREE.Mesh(G2, new THREE.MeshLambertMaterial({ map: t, color: cor, transparent: true, opacity: 1.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.y = y || 0.004; m.renderOrder = 1; set.add(m); return m; },   // (opacity 1,7: de longe a linha tem 1 ponto de largura e a média da textura a deixava cinza)
    // uma arquibancada reta: n degraus com banco; quem está sentado olha para o ponto (ax, az). eixo 'x' = dos lados (lado = sinal do x) · 'z' = nos fundos. tm(v, lado) = de que time é
    arquib(g, gente, o, rs) {
      for (let i = 0; i < o.n; i++) {
        const d = o.ini + i * 0.95, h = (o.y0 || 0) + 0.38 * (i + 1), z = o.eixo === 'z', a = o.lado * d, b = o.lado * (d + 0.22), c0 = o.centro || 0, W = o.meio * 2;
        g.box(z ? W : 0.95, h, z ? 0.95 : W, o.cor, z ? c0 : a, 0, z ? a : c0, o.piso || o.cor); g.box(z ? W : 0.36, 0.38, z ? 0.36 : W, i % 2 ? o.banco : o.banco2 || o.banco, z ? c0 : b, h, z ? b : c0);
        for (let q = -o.meio + 0.4; q <= o.meio - 0.4; q += 0.6) { if (rs() > o.cheio || (o.vao && Math.abs(q) < o.vao)) continue; const v = c0 + q + (rs() - 0.5) * 0.16, c = o.lado * (d + 0.16), pe = i === o.n - 1 && rs() < 0.3, y = h + (pe ? 0 : 0.42), tm = o.tm ? o.tm(v, rs) : rs() < 0.5 ? 0 : 1; gente.push(z ? { x: v, y, z: c, ax: v * (o.foco == null ? 0.35 : o.foco), az: 0, tm, pe } : { x: c, y, z: v, ax: 0, az: v * (o.foco == null ? 0.45 : o.foco), tm, pe }); }
      }
    },
    luz(set, ceu, chao, i) { const l = new THREE.HemisphereLight(ceu, chao, i); l.position.set(0, 10, 0); set.add(l); return l; },
  };
  // a plateia olhando para a quadra. lista: [{ x, y, z, ax, az (para onde olha), tm (0 ou 1), pe (em pé) }]; cores: [time 0, time 0 b, time 1, time 1 b]
  function plateia(set, lista, cores) { if (typeof crowd === 'undefined' || !crowd.avulsa || !lista.length) return null; const cx = lista.reduce((a, p) => a + p.x, 0) / lista.length, cz = lista.reduce((a, p) => a + p.z, 0) / lista.length; const A = crowd.avulsa(lista.map((p) => [p.x, p.y, p.z, p.ax - p.x, p.az - p.z, p.tm, !!p.pe, ((Math.atan2(p.z - cz, p.x - cx) / 6.2831853) + 1) % 1, p.op || null]), cores); set.add(A.malha); return A; }
  // desenha tudo uma vez (inclusive o que está escondido), com a tela ainda preta: os programas da placa de vídeo ficam prontos e nada engasga depois
  function aquecer(set) { fusao(true); try { const ocultos = []; set.traverse((o) => { if (!o.visible) { ocultos.push(o); o.visible = true; } }); renderer.compile(Object.assign(Object.create(scene), { traverse: (f) => set.traverse(f) }), camera); set.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m.map && renderer.initTexture) renderer.initTexture(m.map); }); for (const o of ocultos) o.visible = false; } catch (e) { console.warn('[Quadras] aquecer:', e); } }

  // cada boneco numa chamada de desenho só (marcarFusao, do jogo.js). Quem junta as peças é a malha das sombras, que a cidade esconde com o resto do estádio: durante a partida ela
  //   aparece e, no fim, volta a ficar como estava (a cidade é que a mostra de novo quando o jogador for jogar futebol)
  let sombrasAntes = null;
  function fusao(liga) { try { if (typeof SOMBRAS_INST === 'undefined' || !SOMBRAS_INST) return; if (liga) { if (sombrasAntes == null) sombrasAntes = SOMBRAS_INST.visible; SOMBRAS_INST.visible = true; } else if (sombrasAntes != null) { SOMBRAS_INST.visible = sombrasAntes; sombrasAntes = null; } } catch (e) { /* sem fusão: os bonecos aparecem peça por peça, como antes */ } }

  window.Quadras = { toque, fusao, ico, TX, DIF, dif, difSugerida, lendaAberta, anotarDif, opsDif, css, hud, tutorial, painel, replay, anguloLivre, diretor, cenario, plateia, aquecer };
  window.FutebolJS = window.FutebolJS || {}; if (window.FutebolJS.registrarFase) window.FutebolJS.registrarFase({ id: 'quadras', nome: 'Quadras do complexo', nucleoMinimo: '8.0.3', iniciar: async () => {}, Quadras: window.Quadras });
})();
