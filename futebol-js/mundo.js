/* =====================================================================================================================
   FUTEBOL JS · mundo.js · (8.0.29) O MUNDO DO FUTEBOL: os países, as cidades, as ligas de fora, as copas nacionais e as
   competições continentais (pedido do Herick).
   - Registrado com FutebolJS.registrarFase({ id: 'mundo' }) só para o jogo saber baixar o arquivo; NÃO roda como fase.
     O cidade.js baixa ANTES do serieb.js; o serieb.js chama criar(SB) com as peças dele (TIME_DE, simularPlacar, tabelaLiga...).
     Sem este arquivo o jogo continua só com o Brasil (o serieb.js pergunta o MUg antes de tudo).
   - OS PAÍSES (PAISES): 10 (BR, AR, CO, CL, BO na América do Sul; ES, EN, FR, DE, IT na Europa). Cada um com o calendário
     ('ano': de janeiro a novembro, como o Brasil; 'eu': de agosto a maio), o tamanho das divisões, quantos sobem e caem, a copa
     nacional, as vagas continentais pela posição e o fator de salário.
   - O CALENDÁRIO REAL (no ano do jogo, de 360 dias, meses de 30): as janelas continuam em 1º de junho e 1º de dezembro para todo
     mundo. No Brasil e na América do Sul: junho é a pausa do meio e dezembro são as férias. Na Europa a temporada vai de agosto
     a maio: dezembro é a pausa de inverno (a janela do meio) e junho as férias (a janela do fim); julho é a pré-temporada.
     T.j1 é o 1º dia do "ano da temporada": 1º de janeiro na América do Sul, 1º de julho na Europa.
   - AS CIDADES (CID): a cidade de cada clube (e a UF no Brasil; as dos times do ligasB.js vêm de lá) e a chance de NEVE num jogo no inverno de lá
     (dezembro a fevereiro na Europa; junho a agosto no sul). No Brasil só neva na serra gaúcha e um pouco no Paraná e em SC.
   - A 2ª DIVISÃO DE FORA (8.1.14): os clubes do ligasB.js, no padrão 2027, com os 4 reservas da 3ª. Quem sobe, quem joga o playoff e
     quem cai segue a regra de cada país (REGRAS_ACESSO, montarAcesso, decidir). Os times GERADOS de antes só voltam para um save
     antigo que ainda está com eles (gerarAntigos) e saem na virada da temporada.
   - O MUNDO (P.mundo): as divisões de cada país em cada temporada e o resultado final das temporadas (a do país do jogador vem
     da tabela de verdade; as dos outros, de uma simulação RESUMIDA quando alguém precisa: a classificação continental, as
     propostas, a volta para lá).
   - AS CONTINENTAIS: Libertadores e Sul-Americana (América do Sul, no ano da temporada), Liga dos Campeões e Liga Europa (Europa,
     de setembro a maio) e (8.1.14) Liga Conferência. Fase prévia de ida e volta para quem não entrou direto (perdeu: cai para a
     competição de baixo), grupos de 4 (ida e volta, 6 rodadas, às terças; o número de grupos está em CONT), mata-mata de ida e volta (no
     placar agregado; empate: pênaltis no jogo da volta) e final em jogo único. As vagas saem da temporada anterior: posição na
     liga (PAISES[p].vagas), campeão da copa nacional, da copa da liga (Inglaterra e Chile) e das continentais (vagasConf, repartir).
   - (9.4.0, pedido do Herick) OS MUNDIAIS DE CLUBES: a Copa Intercontinental ('ic', todo ano) e o Mundial de Clubes ('mc', de 4 em 4 anos). As regras, as vagas, o
     sorteio e a chave moram no mundialClubes.js; aqui é só a ligação com o save (MC): os campeões da Libertadores e da Liga dos Campeões, o ranking de cada ano
     (W.rkC) e o resultado de cada edição (W.munR). adicionarMundiais põe a edição na temporada em que ela cai (Tm.copas.ic e .mc), com as datas de verdade, mesmo
     quando o clube do jogador não está nela: ele vê a tabela e o campeão. As edições de dezembro (Brasil) e de junho (Europa) caem nas férias: entram na temporada
     que já foi criada, com data antes do j1.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const T = (s) => (typeof window !== 'undefined' && typeof window.T === 'function' ? window.T(s) : s);
  const Tf = (s, ...a) => (typeof window !== 'undefined' && typeof window.Tf === 'function' ? window.Tf(s, ...a) : a.reduce((r, x, i) => r.split('{' + i + '}').join(x), String(s)));   // (8.1.14)
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

  // ============================================================================================ OS PAÍSES
  //   conf: 'sa' (Conmebol) ou 'eu' (Uefa) · cal: 'ano' ou 'eu' · nA/nB: times por divisão · turno: 1 = só ida (a Argentina, com 30)
  //   (na 2ª divisão são sempre dois turnos; zonasB: 2 = duas zonas de 18, cada time joga na dele) · liga/liga2/copa/copaLiga: os nomes (nCL:
  //   quantos times jogam a copa da liga) · vagas: (8.1.14) os degraus das vagas continentais de verdade de cada país, de cima para baixo (veja
  //   repartir) · quem sobe e quem cai está em REGRAS_ACESSO · sal: o fator do salário
  //   (a 2ª divisão de fora paga 0,7 disso) · fama: o peso de quem chama (as propostas de fora pesam pelo nível, não pela fama)
  const PAISES = {
    BR: { conf: 'sa', cal: 'ano', nA: 20, nB: 20, sal: 1, liga: X('Brasileirão A', 'Brasileirão A', 'Brasileirão A', 'Brasileirão A', 'Brasileirão A'),
      liga2: X('Brasileirão B', 'Brasileirão B', 'Brasileirão B', 'Brasileirão B', 'Brasileirão B'), copa: X('Copa do Brasil', 'Brazilian Cup', 'Copa de Brasil', 'Coppa del Brasile', 'Coupe du Brésil'),
      vagas: [{ c: 'lib', q: 'g', liga: 4, copa: 1 }, { c: 'lib', q: 'p', liga: 2 }, { c: 'sul', q: 'g', liga: 6 }] },
    AR: { conf: 'sa', cal: 'ano', nA: 30, nB: 36, turno: 1, zonasB: 2, sal: 0.9, liga: X('Liga Argentina', 'Argentine League', 'Liga Argentina', 'Campionato argentino', 'Championnat argentin'),
      liga2: X('2ª divisão argentina', 'Argentine 2nd Division', 'Primera Nacional', 'Serie B argentina', '2e division argentine'), copa: X('Copa da Argentina', 'Argentine Cup', 'Copa Argentina', 'Coppa d’Argentina', 'Coupe d’Argentine'),
      vagas: [{ c: 'lib', q: 'g', liga: 4, copa: 1 }, { c: 'lib', q: 'p', liga: 1 }, { c: 'sul', q: 'g', liga: 6 }] },
    CO: { conf: 'sa', cal: 'ano', nA: 20, nB: 16, sal: 0.7, liga: X('Liga Colombiana', 'Colombian League', 'Liga Colombiana', 'Campionato colombiano', 'Championnat colombien'),
      liga2: X('2ª divisão colombiana', 'Colombian 2nd Division', 'Primera B colombiana', 'Serie B colombiana', '2e division colombienne'), copa: X('Copa da Colômbia', 'Colombian Cup', 'Copa Colombia', 'Coppa di Colombia', 'Coupe de Colombie'),
      vagas: [{ c: 'lib', q: 'g', liga: 2 }, { c: 'lib', q: 'p', liga: 2 }, { c: 'sul', q: 'g', liga: 3, copa: 1 }] },
    CL: { conf: 'sa', cal: 'ano', nA: 16, nB: 16, sal: 0.7, liga: X('Liga Chilena', 'Chilean League', 'Liga Chilena', 'Campionato cileno', 'Championnat chilien'),
      liga2: X('2ª divisão chilena', 'Chilean 2nd Division', 'Primera B chilena', 'Serie B cilena', '2e division chilienne'), copa: X('Copa do Chile', 'Chilean Cup', 'Copa Chile', 'Coppa del Cile', 'Coupe du Chili'),
      copaLiga: X('Copa da Liga Chilena', 'Chilean League Cup', 'Copa de la Liga Chilena', 'Coppa di Lega cilena', 'Coupe de la Ligue chilienne'), nCL: 16,
      vagas: [{ c: 'lib', q: 'g', liga: 2 }, { c: 'lib', q: 'p', copa: 1, cl: 1 }, { c: 'sul', q: 'g', liga: 4 }] },
    BO: { conf: 'sa', cal: 'ano', nA: 16, nB: 16, sal: 0.55, liga: X('Liga Boliviana', 'Bolivian League', 'Liga Boliviana', 'Campionato boliviano', 'Championnat bolivien'),
      liga2: X('2ª divisão boliviana', 'Bolivian 2nd Division', 'Segunda boliviana', 'Serie B boliviana', '2e division bolivienne'), copa: X('Copa da Bolívia', 'Bolivian Cup', 'Copa Bolivia', 'Coppa di Bolivia', 'Coupe de Bolivie'),
      vagas: [{ c: 'lib', q: 'g', liga: 2 }, { c: 'lib', q: 'p', liga: 1, copa: 1 }, { c: 'sul', q: 'g', liga: 4 }] },
    ES: { conf: 'eu', cal: 'eu', nA: 20, nB: 22, sal: 1.6, liga: X('Liga Espanhola', 'Spanish League', 'Liga Española', 'Campionato spagnolo', 'Championnat d’Espagne'),
      liga2: X('2ª divisão espanhola', 'Spanish 2nd Division', 'Segunda División', 'Serie B spagnola', '2e division espagnole'), copa: X('Copa do Rei', 'King’s Cup', 'Copa del Rey', 'Coppa del Re', 'Coupe du Roi'),
      vagas: [{ c: 'cha', q: 'g', liga: 4 }, { c: 'eur', q: 'g', liga: 1, copa: 1 }, { c: 'con', q: 'g', liga: 1 }] },
    EN: { conf: 'eu', cal: 'eu', nA: 20, nB: 24, sal: 1.7, liga: X('Liga Inglesa', 'English League', 'Liga Inglesa', 'Campionato inglese', 'Championnat d’Angleterre'),
      liga2: X('2ª divisão inglesa', 'English 2nd Division', 'Segunda inglesa', 'Serie B inglese', '2e division anglaise'), copa: X('Copa da Inglaterra', 'English Cup', 'Copa de Inglaterra', 'Coppa d’Inghilterra', 'Coupe d’Angleterre'),
      copaLiga: X('Copa da Liga Inglesa', 'English League Cup', 'Copa de la Liga Inglesa', 'Coppa di Lega inglese', 'Coupe de la Ligue anglaise'), nCL: 32,
      vagas: [{ c: 'cha', q: 'g', liga: 4 }, { c: 'eur', q: 'g', liga: 1, copa: 1 }, { c: 'con', q: 'g', cl: 1 }] },
    IT: { conf: 'eu', cal: 'eu', nA: 20, nB: 20, sal: 1.4, liga: X('Liga Italiana', 'Italian League', 'Liga Italiana', 'Campionato italiano', 'Championnat d’Italie'),
      liga2: X('2ª divisão italiana', 'Italian 2nd Division', 'Segunda italiana', 'Serie B italiana', '2e division italienne'), copa: X('Copa da Itália', 'Italian Cup', 'Copa de Italia', 'Coppa Italia', 'Coupe d’Italie'),
      vagas: [{ c: 'cha', q: 'g', liga: 4 }, { c: 'eur', q: 'g', liga: 1, copa: 1 }, { c: 'con', q: 'g', liga: 1 }] },
    DE: { conf: 'eu', cal: 'eu', nA: 18, nB: 18, sal: 1.45, liga: X('Liga Alemã', 'German League', 'Liga Alemana', 'Campionato tedesco', 'Championnat d’Allemagne'),
      liga2: X('2ª divisão alemã', 'German 2nd Division', 'Segunda alemana', 'Serie B tedesca', '2e division allemande'), copa: X('Copa da Alemanha', 'German Cup', 'Copa de Alemania', 'Coppa di Germania', 'Coupe d’Allemagne'),
      vagas: [{ c: 'cha', q: 'g', liga: 4 }, { c: 'eur', q: 'g', liga: 1, copa: 1 }, { c: 'con', q: 'g', liga: 1 }] },
    FR: { conf: 'eu', cal: 'eu', nA: 18, nB: 18, sal: 1.3, liga: X('Liga Francesa', 'French League', 'Liga Francesa', 'Campionato francese', 'Championnat de France'),
      liga2: X('2ª divisão francesa', 'French 2nd Division', 'Segunda francesa', 'Serie B francese', '2e division française'), copa: X('Copa da França', 'French Cup', 'Copa de Francia', 'Coppa di Francia', 'Coupe de France'),
      vagas: [{ c: 'cha', q: 'g', liga: 3 }, { c: 'cha', q: 'p', liga: 1 }, { c: 'eur', q: 'g', liga: 1, copa: 1 }, { c: 'con', q: 'g', liga: 1 }] },
  };
  const NOME_PAIS = { BR: X('Brasil', 'Brazil', 'Brasil', 'Brasile', 'Brésil'), ES: X('Espanha', 'Spain', 'España', 'Spagna', 'Espagne'), EN: X('Inglaterra', 'England', 'Inglaterra', 'Inghilterra', 'Angleterre'),
    FR: X('França', 'France', 'Francia', 'Francia', 'France'), DE: X('Alemanha', 'Germany', 'Alemania', 'Germania', 'Allemagne'), IT: X('Itália', 'Italy', 'Italia', 'Italia', 'Italie'),
    AR: X('Argentina', 'Argentina', 'Argentina', 'Argentina', 'Argentine'), CL: X('Chile', 'Chile', 'Chile', 'Cile', 'Chili'), BO: X('Bolívia', 'Bolivia', 'Bolivia', 'Bolivia', 'Bolivie'), CO: X('Colômbia', 'Colombia', 'Colombia', 'Colombia', 'Colombie') };
  // as competições continentais (a ordem de cima para baixo dentro de cada confederação). n: quantos entram direto na fase de grupos (d), quantos na
  //   fase prévia (p: a metade passa) e quantos vêm de cima, eliminados na prévia de lá (vem). (8.1.14) antes eram 16 times em todas
  const CONT = {
    lib: { conf: 'sa', n: { d: 26, p: 12 }, nome: X('Libertadores', 'Libertadores', 'Libertadores', 'Libertadores', 'Libertadores'), cor: '#c9a227' },
    sul: { conf: 'sa', n: { d: 26, p: 0, vem: 6 }, nome: X('Sul-Americana', 'South American Cup', 'Sudamericana', 'Sudamericana', 'Sud-Américaine'), cor: '#2a64b8' },
    cha: { conf: 'eu', n: { d: 21, p: 6 }, nome: X('Liga dos Campeões', 'Champions Cup', 'Copa de Campeones', 'Coppa dei Campioni', 'Coupe des Champions'), cor: '#1c2a6a' },
    eur: { conf: 'eu', n: { d: 13, p: 0, vem: 3 }, nome: X('Liga Europa', 'Europa Cup', 'Copa Europa', 'Coppa Europa', 'Coupe Europa'), cor: '#e8742a' },
    con: { conf: 'eu', n: { d: 16, p: 0 }, nome: X('Liga Conferência', 'Conference Cup', 'Copa Conferencia', 'Coppa Conference', 'Coupe Conférence'), cor: '#2f9a4a' },
    ic: { conf: 'mundo', n: { d: 6, p: 0 }, nome: X('Copa Intercontinental', 'Intercontinental Cup', 'Copa Intercontinental', 'Coppa Intercontinentale', 'Coupe intercontinentale'), cor: '#c9d2dc' },   // (9.4.0) os Mundiais de clubes (mundialClubes.js)
    mc: { conf: 'mundo', n: { d: 32, p: 0 }, nome: X('Mundial de Clubes', 'Club World Cup', 'Mundial de Clubes', 'Mondiale per Club', 'Coupe du monde des clubs'), cor: '#e8b830' },
  };
  const CONTS_DE = { sa: ['lib', 'sul'], eu: ['cha', 'eur', 'con'] };
  // (8.23.0, pedido do Herick) O FUTEBOL FEMININO: mundoFeminino(true) veste os países, as regras de acesso e as continentais com as do feminino.js, no mesmo
  //   lugar (quem lê PAISES, REGRAS_ACESSO, CONT e CONTS_DE já lê o novo); mundoFeminino(false) devolve os do masculino. Quem chama: definirGenero (serieb.js).
  let ehFem = false, FOTO_M = null; const MF = () => (ehFem && typeof window !== 'undefined' ? window.FemininoFJS : null);
  const trocarObj = (o, n) => { for (const k of Object.keys(o)) delete o[k]; Object.assign(o, n); };
  function mundoFeminino(on) {
    const F = typeof window !== 'undefined' ? window.FemininoFJS : null; on = !!on && !!F; if (on === ehFem) return; ehFem = on;
    if (on) {
      const cp = (O) => { const r = {}; for (const k in O) r[k] = Object.assign({}, O[k]); return r; };
      FOTO_M = { P: cp(PAISES), G: cp(REGRAS_ACESSO), C: cp(CONT), D: { sa: CONTS_DE.sa, eu: CONTS_DE.eu } };
      for (const p in F.PAISES) { const b = Object.assign({}, FOTO_M.P[p]); for (const k of F.SEM) if (!(p === 'EN' && (k === 'copaLiga' || k === 'nCL'))) delete b[k]; trocarObj(PAISES[p], Object.assign(b, F.PAISES[p])); trocarObj(REGRAS_ACESSO[p], F.REGRAS[p]); }
      for (const c in F.CONT) trocarObj(CONT[c], Object.assign({}, FOTO_M.C[c], F.CONT[c])); CONTS_DE.sa = F.CONTS_DE.sa; CONTS_DE.eu = F.CONTS_DE.eu;
    } else { for (const p in FOTO_M.P) { trocarObj(PAISES[p], FOTO_M.P[p]); trocarObj(REGRAS_ACESSO[p], FOTO_M.G[p]); } for (const c in FOTO_M.C) trocarObj(CONT[c], FOTO_M.C[c]); CONTS_DE.sa = FOTO_M.D.sa; CONTS_DE.eu = FOTO_M.D.eu; }
  }
  // ============================================================================================ (8.1.14, pedido do Herick) QUEM SOBE E QUEM CAI
  //   A regra de verdade de cada país (temporada 2026-27 na Europa e 2027 na América do Sul). Os confrontos são montados em montarAcesso.
  //   caiA: quantos caem direto da 1ª · media: quantos desses pela média de 3 anos (Argentina 1, Colômbia 2) · poA: o antepenúltimo (3) ou o penúltimo (2)
  //   da 1ª joga a vaga contra um da 2ª · sobe: quantos sobem direto · poAte: até que posição vão os playoffs · caiB: quantos caem direto para a 3ª ·
  //   poB: as posições da 2ª que jogam para não cair · datas: quantas datas os playoffs ocupam no fim da temporada.
  //     BR 2 sobem direto, 3º ao 6º em playoff por mais 2 · ES 2 e o playoff do 3º ao 6º · EN 2 e o playoff do 3º ao 8º (final em campo neutro) · IT 2 e o
  //     playoff do 3º ao 8º; 16º x 17º no playout · DE 2, e o 3º contra o 16º da 1ª; o 16º da 2ª contra um da 3ª · FR 2, e o melhor do 3º ao 5º contra o
  //     16º da 1ª · AR a final entre os líderes das duas zonas vale o 1º acesso e o Reducido (até o 8º de cada zona) o 2º · CO o 1º sobe, 2º x 3º pela
  //     outra vaga, ninguém cai · CL o 1º sobe e a Liguilla (2º ao 8º) dá a outra · BO o 1º sobe e o 2º joga com o penúltimo da 1ª.
  const REGRAS_ACESSO = {
    BR: { caiA: 4, sobe: 2, poAte: 6, caiB: 4, datas: 2 }, ES: { caiA: 3, sobe: 2, poAte: 6, caiB: 4, datas: 4 }, EN: { caiA: 3, sobe: 2, poAte: 8, caiB: 3, datas: 4 }, IT: { caiA: 3, sobe: 2, poAte: 8, caiB: 3, poB: [16, 17], datas: 5 },
    DE: { caiA: 2, poA: 3, sobe: 2, poAte: 3, caiB: 2, poB: [16], datas: 2 }, FR: { caiA: 2, poA: 3, sobe: 2, poAte: 5, caiB: 2, poB: [16], datas: 4 },
    AR: { caiA: 2, media: 1, sobe: 0, poAte: 8, caiB: 2, datas: 7 }, CO: { caiA: 2, media: 2, sobe: 1, poAte: 3, caiB: 0, datas: 2, nota: 'Ninguém cai desta divisão.' },
    CL: { caiA: 2, sobe: 1, poAte: 8, caiB: 1, datas: 5 }, BO: { caiA: 1, poA: 2, sobe: 1, poAte: 2, caiB: 4, datas: 2 },
  };
  X('Ninguém cai desta divisão.', 'Nobody goes down from this division.', 'Nadie desciende de esta división.', 'Nessuno retrocede da questa divisione.', 'Personne ne descend de cette division.');
  const TX = {
    playoffs: X('Playoffs', 'Play-offs', 'Playoffs', 'Playoff', 'Barrages'), copaLiga: X('Copa da Liga', 'League Cup', 'Copa de la Liga', 'Coppa di Lega', 'Coupe de la Ligue'),
    po_po: X('Playoff de acesso', 'Promotion play-off', 'Playoff de ascenso', 'Playoff promozione', 'Barrage d’accession'), po_of: X('Playoff de acesso · oitavas', 'Promotion play-off · last 16', 'Playoff de ascenso · octavos', 'Playoff promozione · ottavi', 'Barrage d’accession · huitièmes'),
    po_qf: X('Playoff de acesso · quartas', 'Promotion play-off · quarter-final', 'Playoff de ascenso · cuartos', 'Playoff promozione · quarti', 'Barrage d’accession · quarts'), po_sf: X('Playoff de acesso · semifinal', 'Promotion play-off · semi-final', 'Playoff de ascenso · semifinal', 'Playoff promozione · semifinale', 'Barrage d’accession · demi-finale'),
    po_f: X('Playoff de acesso · final', 'Promotion play-off · final', 'Playoff de ascenso · final', 'Playoff promozione · finale', 'Barrage d’accession · finale'), po_fz: X('Final das zonas: vale o acesso', 'Zone final: winner goes up', 'Final de zonas: vale el ascenso', 'Finale dei gironi: vale la promozione', 'Finale des groupes : la montée en jeu'),
    po_ab: X('Playoff por uma vaga na primeira divisão', 'Play-off for a top-flight place', 'Playoff por un lugar en primera', 'Playoff per un posto in prima divisione', 'Barrage pour une place en première division'), po_out: X('Playoff contra a queda', 'Relegation play-off', 'Playoff por la permanencia', 'Playout salvezza', 'Barrage de maintien'),
    po_tqf: X('Mata-mata do título · quartas', 'Title knockout · quarter-final', 'Eliminatorias por el título · cuartos', 'Fase finale scudetto · quarti', 'Phase finale du titre · quarts'), po_tsf: X('Mata-mata do título · semifinal', 'Title knockout · semi-final', 'Eliminatorias por el título · semifinal', 'Fase finale scudetto · semifinale', 'Phase finale du titre · demi-finale'),   // (8.23.0)
    po_tf: X('Final do campeonato', 'League final', 'Final del campeonato', 'Finale scudetto', 'Finale du championnat'), z_tit: X('Mata-mata do título', 'Title knockout', 'Eliminatorias por el título', 'Fase finale scudetto', 'Phase finale du titre'),
    n_tit: X('O título sai no mata-mata entre os {0} primeiros.', 'The title is decided in a knockout between the top {0}.', 'El título se define en eliminatorias entre los {0} primeros.', 'Lo scudetto si decide nella fase finale tra le prime {0}.', 'Le titre se joue en phase finale entre les {0} premiers.'),
    n_sede: X('Todos os jogos são numa sede só.', 'Every match is played in a single host city.', 'Todos los partidos se juegan en una sola sede.', 'Tutte le partite si giocano in un’unica sede.', 'Tous les matchs se jouent dans une seule ville hôte.'),
    po_bc: X('Playoff contra um time da terceira divisão', 'Play-off against a third-division side', 'Playoff contra un equipo de tercera', 'Playout contro una squadra di terza', 'Barrage contre une équipe de troisième division'),
    pre_lib: X('Pré-Libertadores', 'Libertadores qualifying', 'Previa de la Libertadores', 'Preliminari di Libertadores', 'Tour préliminaire de Libertadores'), pre_cha: X('Prévia da Liga dos Campeões', 'Champions Cup qualifying', 'Previa de la Copa de Campeones', 'Preliminari di Coppa dei Campioni', 'Tour préliminaire des Champions'),
    z_cai: X('Rebaixamento', 'Relegation', 'Descenso', 'Retrocessione', 'Relégation'), z_out: X('Playoff contra a queda', 'Relegation play-off', 'Playoff por la permanencia', 'Playout salvezza', 'Barrage de maintien'), z_sobe: X('Acesso direto', 'Automatic promotion', 'Ascenso directo', 'Promozione diretta', 'Montée directe'),
    z_po: X('Playoff de acesso', 'Promotion play-off', 'Playoff de ascenso', 'Playoff promozione', 'Barrage d’accession'), z_final: X('Final das zonas: vale o acesso', 'Zone final: winner goes up', 'Final de zonas: vale el ascenso', 'Finale dei gironi: vale la promozione', 'Finale des groupes : la montée en jeu'),
    n_media1: X('Um cai pela tabela do ano e outro pela média de pontos das 3 últimas temporadas.', 'One goes down on this year’s table and another on the 3-season points average.', 'Uno desciende por la tabla anual y otro por el promedio de las 3 últimas temporadas.', 'Una retrocede per la classifica dell’anno e un’altra per la media punti delle ultime 3 stagioni.', 'L’un descend selon le classement de l’année, l’autre selon la moyenne de points des 3 dernières saisons.'),
    n_media2: X('Os dois piores na média de pontos das 3 últimas temporadas caem.', 'The two worst 3-season points averages go down.', 'Descienden los dos peores promedios de las 3 últimas temporadas.', 'Retrocedono le due peggiori medie punti delle ultime 3 stagioni.', 'Les deux pires moyennes de points des 3 dernières saisons descendent.'),
    n_copa: X('O campeão da {0} ganha vaga: {1}.', 'The {0} winners earn a place: {1}.', 'El campeón de la {0} gana un lugar: {1}.', 'Chi vince la {0} ottiene un posto: {1}.', 'Le vainqueur de la {0} obtient une place : {1}.'),
  };
  const PAISES_DE = { sa: ['BR', 'AR', 'CO', 'CL', 'BO'], eu: ['ES', 'EN', 'IT', 'DE', 'FR'] };

  // ============================================================================================ AS CIDADES
  //   [cidade, UF (só no Brasil), neve (a chance de nevar num jogo no auge do inverno de lá)]. As cidades com nome diferente em
  //   cada língua vêm por X(); as outras são iguais em todas.
  const C_ = {
    rio: 'Rio de Janeiro', sp: 'São Paulo', bh: 'Belo Horizonte', poa: 'Porto Alegre', ctb: 'Curitiba', ssa: 'Salvador', rec: 'Recife', gyn: 'Goiânia', fort: 'Fortaleza',
    londres: X('Londres', 'London', 'Londres', 'Londra', 'Londres'), manch: 'Manchester', liv: 'Liverpool', madri: X('Madri', 'Madrid', 'Madrid', 'Madrid', 'Madrid'), barc: X('Barcelona', 'Barcelona', 'Barcelona', 'Barcellona', 'Barcelone'),
    sev: X('Sevilha', 'Seville', 'Sevilla', 'Siviglia', 'Séville'), val: X('Valência', 'Valencia', 'Valencia', 'Valencia', 'Valence'), paris: 'Paris', milao: X('Milão', 'Milan', 'Milán', 'Milano', 'Milan'),
    roma: 'Roma', turim: X('Turim', 'Turin', 'Turín', 'Torino', 'Turin'), ba: 'Buenos Aires', avell: 'Avellaneda', laplata: 'La Plata', ros: 'Rosario', cba: X('Córdoba', 'Córdoba', 'Córdoba', 'Córdoba', 'Cordoba'),
    mza: 'Mendoza', sant: 'Santiago', conce: X('Concepción', 'Concepción', 'Concepción', 'Concepción', 'Concepción'), lapaz: 'La Paz', scz: 'Santa Cruz de la Sierra', cbba: 'Cochabamba', oruro: 'Oruro', potosi: 'Potosí',
    bog: X('Bogotá', 'Bogotá', 'Bogotá', 'Bogotà', 'Bogota'), med: 'Medellín', cali: 'Cali', tuc: 'San Miguel de Tucumán', sde: 'Santiago del Estero',
  };
  const CID = {
    // Brasileirão B (2026)
    fortalecer: [C_.fort, 'CE', 0], aurora: ['Novo Horizonte', 'SP', 0], carvoeiro: ['Criciúma', 'SC', 0.02], vovo: [C_.fort, 'CE', 0], esmeraldino: [C_.gyn, 'GO', 0],
    juventa: ['Caxias do Sul', 'RS', 0.12], dourado: ['Cuiabá', 'MT', 0], rubronegro: [C_.rec, 'PE', 0], dragao: [C_.gyn, 'GO', 0], avante: ['Florianópolis', 'SC', 0],
    regatas: ['Maceió', 'AL', 0], coelhao: [C_.bh, 'MG', 0], fantasma: ['Ponta Grossa', 'PR', 0.04], vilarubra: [C_.gyn, 'GO', 0], timbu: [C_.rec, 'PE', 0],
    delrei: ['São João del-Rei', 'MG', 0], bernao: ['São Bernardo do Campo', 'SP', 0], pinguela: ['Campinas', 'SP', 0], fogareu: ['Ribeirão Preto', 'SP', 0], tubarao: ['Londrina', 'PR', 0],
    // Brasileirão A (2026)
    urubu: [C_.rio, 'RJ', 0], periquito: [C_.sp, 'SP', 0], raposa: [C_.bh, 'MG', 0], leaocaipira: ['Mirassol', 'SP', 0], laranjeiras: [C_.rio, 'RJ', 0], glorioso: [C_.rio, 'RJ', 0],
    esquadrao: [C_.ssa, 'BA', 0], morumbi: [C_.sp, 'SP', 0], imortal: [C_.poa, 'RS', 0], touro: ['Bragança Paulista', 'SP', 0], galo: [C_.bh, 'MG', 0], peixe: ['Santos', 'SP', 0],
    timao: [C_.sp, 'SP', 0], colina: [C_.rio, 'RJ', 0], leaodabarra: [C_.ssa, 'BA', 0], saci: [C_.poa, 'RS', 0], coxa: [C_.ctb, 'PR', 0.05], furacao: [C_.ctb, 'PR', 0.05],
    verdaooeste: ['Chapecó', 'SC', 0.04], leaoazul: [X('Belém', 'Belém', 'Belém', 'Belém', 'Belém'), 'PA', 0],
    // os reservas (a "Série C")
    papao: [X('Belém', 'Belém', 'Belém', 'Belém', 'Belém'), 'PA', 0], onca: ['Manaus', 'AM', 0], locomotiva: ['Araraquara', 'SP', 0], quadricolor: ['Brusque', 'SC', 0.02],
    // Espanha
    blaugrana: [C_.barc, '', 0.02], merengue: [C_.madri, '', 0.06], colchonero: [C_.madri, '', 0.06], submarino: ['Vila-real', '', 0], verdiblanco: [C_.sev, '', 0], leones: ['Bilbao', '', 0.06],
    txuriurdin: [X('San Sebastián', 'San Sebastián', 'San Sebastián', 'San Sebastián', 'Saint-Sébastien'), '', 0.05], celeste: ['Vigo', '', 0.01], nervion: [C_.sev, '', 0], murcielago: [C_.val, '', 0],
    azulon: ['Getafe', '', 0.05], franjirrojo: [C_.madri, '', 0.06], perico: ['Cornellà de Llobregat', '', 0.02], babazorro: ['Vitoria-Gasteiz', '', 0.12], franjiverde: ['Elche', '', 0],
    granota: [C_.val, '', 0], rojillo: ['Pamplona', '', 0.12], racinguista: ['Santander', '', 0.03], branquiazul: [X('A Coruña', 'A Coruña', 'A Coruña', 'La Coruña', 'La Corogne'), '', 0.01], boquerones: [X('Málaga', 'Málaga', 'Málaga', 'Malaga', 'Malaga'), '', 0],
    // Inglaterra
    gunners: [C_.londres, '', 0.1], citizens: [C_.manch, '', 0.14], reddevils: [C_.manch, '', 0.14], villans: ['Birmingham', '', 0.14], merseyreds: [C_.liv, '', 0.1], cherries: ['Bournemouth', '', 0.05],
    blackcats: ['Sunderland', '', 0.18], seagulls: ['Brighton', '', 0.05], bees: [C_.londres, '', 0.1], kingsroad: [C_.londres, '', 0.1], cottagers: [C_.londres, '', 0.1], magpies: ['Newcastle', '', 0.18],
    toffees: [C_.liv, '', 0.1], peacocks: ['Leeds', '', 0.16], eagles: [C_.londres, '', 0.1], sherwood: ['Nottingham', '', 0.14], lilywhites: [C_.londres, '', 0.1], skyblues: ['Coventry', '', 0.14],
    tractors: ['Ipswich', '', 0.1], tigers: ['Hull', '', 0.14],
    // França
    capitale: [C_.paris, '', 0.08], vieuxport: [X('Marselha', 'Marseille', 'Marsella', 'Marsiglia', 'Marseille'), '', 0.01], gones: [X('Lyon', 'Lyon', 'Lyon', 'Lione', 'Lyon'), '', 0.1],
    rocher: [X('Mônaco', 'Monaco', 'Mónaco', 'Monaco', 'Monaco'), '', 0], dogues: ['Lille', '', 0.12], sangetor: ['Lens', '', 0.12], breton: ['Rennes', '', 0.04], aiglons: ['Nice', '', 0],
    alsacien: [X('Estrasburgo', 'Strasbourg', 'Estrasburgo', 'Strasburgo', 'Strasbourg'), '', 0.18], violets: ['Toulouse', '', 0.03], merlus: ['Lorient', '', 0.03], lumiere: [C_.paris, '', 0.08],
    finistere: ['Brest', '', 0.03], scoistes: ['Angers', '', 0.05], cielmarine: ['Le Havre', '', 0.06], abbaye: ['Auxerre', '', 0.1], champenois: ['Troyes', '', 0.1], vingtquatre: ['Le Mans', '', 0.06],
    // Alemanha
    isar: [X('Munique', 'Munich', 'Múnich', 'Monaco di Baviera', 'Munich'), '', 0.28], ruhrgelb: ['Dortmund', '', 0.2], messebullen: [X('Leipzig', 'Leipzig', 'Leipzig', 'Lipsia', 'Leipzig'), '', 0.24],
    brustring: [X('Stuttgart', 'Stuttgart', 'Stuttgart', 'Stoccarda', 'Stuttgart'), '', 0.2], kraichgau: ['Sinsheim', '', 0.2], werkself: ['Leverkusen', '', 0.16], breisgau: [X('Friburgo', 'Freiburg', 'Friburgo', 'Friburgo', 'Fribourg-en-Brisgau'), '', 0.18],
    adlermain: [X('Frankfurt', 'Frankfurt', 'Fráncfort', 'Francoforte', 'Francfort'), '', 0.18], fugger: [X('Augsburgo', 'Augsburg', 'Augsburgo', 'Augusta', 'Augsbourg'), '', 0.26], karneval: [X('Mainz', 'Mainz', 'Maguncia', 'Magonza', 'Mayence'), '', 0.16],
    eiserne: [X('Berlim', 'Berlin', 'Berlín', 'Berlino', 'Berlin'), '', 0.24], fohlen: ['Mönchengladbach', '', 0.14], rothosen: [X('Hamburgo', 'Hamburg', 'Hamburgo', 'Amburgo', 'Hambourg'), '', 0.18],
    geissbock: [X('Colônia', 'Cologne', 'Colonia', 'Colonia', 'Cologne'), '', 0.14], weser: [X('Bremen', 'Bremen', 'Bremen', 'Brema', 'Brême'), '', 0.18], knappen: ['Gelsenkirchen', '', 0.18],
    saarwunder: ['Spiesen-Elversberg', '', 0.18], paderquell: ['Paderborn', '', 0.2],
    // Itália
    biscione: [C_.milao, '', 0.1], vesuvio: [X('Nápoles', 'Naples', 'Nápoles', 'Napoli', 'Naples'), '', 0], lupa: [C_.roma, '', 0.01], lariani: ['Como', '', 0.12], diavolo: [C_.milao, '', 0.1],
    signora: [C_.turim, '', 0.14], dea: [X('Bérgamo', 'Bergamo', 'Bérgamo', 'Bergamo', 'Bergame'), '', 0.12], felsina: [X('Bolonha', 'Bologna', 'Bolonia', 'Bologna', 'Bologne'), '', 0.1], aquile: [C_.roma, '', 0.01],
    zebrette: [X('Údine', 'Udine', 'Udine', 'Udine', 'Udine'), '', 0.12], neroverdi: ['Sassuolo', '', 0.08], granata: [C_.turim, '', 0.14], crociati: ['Parma', '', 0.1], isolani: ['Cagliari', '', 0],
    giglio: [X('Florença', 'Florence', 'Florencia', 'Firenze', 'Florence'), '', 0.04], grifone: [X('Gênova', 'Genoa', 'Génova', 'Genova', 'Gênes'), '', 0.02], salento: ['Lecce', '', 0],
    laguna: [X('Veneza', 'Venice', 'Venecia', 'Venezia', 'Venise'), '', 0.04], ciociari: ['Frosinone', '', 0.04], brianza: ['Monza', '', 0.1],
    // Argentina
    xeneize: [C_.ba, '', 0], bandaroja: [C_.ba, '', 0], academia: [C_.avell, '', 0], rojo: [C_.avell, '', 0], cuervo: [C_.ba, '', 0], pincha: [C_.laplata, '', 0], lobotripero: [C_.laplata, '', 0],
    fortin: [C_.ba, '', 0], globo: [C_.ba, '', 0], canalla: [C_.ros, '', 0], leproso: [C_.ros, '', 0], bicho: [C_.ba, '', 0], granate: ['Lanús', '', 0], albiazul: [C_.cba, '', 0.01],
    pirata: [C_.cba, '', 0.01], gloria: [C_.cba, '', 0.01], halcon: ['Florencio Varela', '', 0], taladro: ['Banfield', '', 0], matador: ['Victoria', '', 0], calamar: ['Vicente López', '', 0],
    tatengue: ['Santa Fe', '', 0], verdejunin: ['Junín', '', 0], ferroviario: [C_.sde, '', 0], decano: [C_.tuc, '', 0], guapo: [C_.ba, '', 0], lepra: [C_.mza, '', 0.04], malevo: [C_.ba, '', 0],
    marplatense: ['Mar del Plata', '', 0.01], blanquinegro: [C_.mza, '', 0.04], imperio: ['Río Cuarto', '', 0.01],
    // Chile
    albomacul: [C_.sant, '', 0.02], bulla: [C_.sant, '', 0.02], cruzado: [C_.sant, '', 0.02], ruletero: [X('Viña del Mar', 'Viña del Mar', 'Viña del Mar', 'Viña del Mar', 'Viña del Mar'), '', 0], baisano: [C_.sant, '', 0.02],
    acerero: ['Talcahuano', '', 0], tomatero: ['Limache', '', 0], bucanero: ['Coquimbo', '', 0], lila: [C_.conce, '', 0], chillanejo: ['Chillán', '', 0.02], papayero: ['La Serena', '', 0],
    italico: [C_.sant, '', 0.02], rancagua: ['Rancagua', '', 0.02], minero: ['El Salvador', '', 0.05], campanil: [C_.conce, '', 0], cementero: ['La Calera', '', 0],
    // Bolívia
    siemprelisto: ['El Alto', '', 0.14], celestepaz: [C_.lapaz, '', 0.1], atigrado: [C_.lapaz, '', 0.1], cerrorico: [C_.potosi, '', 0.16], refinero: [C_.scz, '', 0], amanecer: [C_.cbba, '', 0],
    canero: ['Montero', '', 0], florecido: [C_.scz, '', 0], banense: [C_.potosi, '', 0.16], petrolero: ['Sucre', '', 0.03], carnavalero: [C_.oruro, '', 0.12], balompie: ['Quillacollo', '', 0],
    chapare: ['Villa Tunari', '', 0], vinteno: ['Vinto', '', 0], chapaco: ['Tarija', '', 0.01], coronel: [C_.oruro, '', 0.12],
    // Colômbia
    verdolaga: [C_.med, '', 0], currambero: ['Barranquilla', '', 0], volcanico: ['Pasto', '', 0.01], escarlata: [C_.cali, '', 0], blancoblanco: ['Manizales', '', 0], musical: ['Ibagué', '', 0],
    cardenal: [C_.bog, '', 0], interbog: [C_.bog, '', 0], azucarero: [C_.cali, '', 0], embajador: [C_.bog, '', 0], poderoso: [C_.med, '', 0], aguiladorada: ['Rionegro', '', 0],
    leopardo: ['Bucaramanga', '', 0], llanero: ['Villavicencio', '', 0], sabana: [C_.bog, '', 0], felino: ['Montería', '', 0], vallenato: ['Valledupar', '', 0], ajedrezado: ['Tunja', '', 0.01],
    motilon: ['Cúcuta', '', 0], matecana: ['Pereira', '', 0],
  };
  // o inverno de cada hemisfério (os meses de 1 a 12): no auge, a chance cheia; nas pontas, a metade
  const INVERNO = { N: { 12: 1, 1: 1, 2: 0.8, 11: 0.35, 3: 0.35 }, S: { 6: 0.8, 7: 1, 8: 0.7, 5: 0.25, 9: 0.25 } };
  const hemisferio = (p) => (PAISES[p] && PAISES[p].conf === 'eu' ? 'N' : 'S');

  // as bandeiras (pixel art simples; a mesma do mapa da cidade grande)
  const FAIXAS = { FR: ['v', '#2a4fa8', '#f4f4f0', '#c8202e'], IT: ['v', '#1f8a4d', '#f4f4f0', '#c8202e'], DE: ['h', '#1c1c1f', '#c8202e', '#f2c230'], CO: ['h', '#f2c230', '#f2c230', '#2a4fa8', '#c8202e'], BO: ['h', '#c8202e', '#f2c230', '#1f8a4d'], ES: ['h', '#c8202e', '#f2c230', '#f2c230', '#c8202e'], AR: ['h', '#7ab8e8', '#f4f4f0', '#7ab8e8'] };
  function bandeira(g, p, w, h) {
    const F = FAIXAS[p] || (typeof window !== 'undefined' && window.LigasB && window.LigasB.PAISES[p] ? window.LigasB.PAISES[p][1] : null);   // (8.1.14) os convidados: ligasB.js
    const D = typeof window !== 'undefined' && window.LigasB && window.LigasB.PAISES[p] ? window.LigasB.PAISES[p][3] : null;   // (9.4.0) o desenho em cima das faixas
    if (F) { const n = F.length - 1; for (let i = 0; i < n; i++) { g.fillStyle = F[i + 1]; if (F[0] === 'v') g.fillRect(Math.round(i * w / n), 0, Math.ceil(w / n), h); else g.fillRect(0, Math.round(i * h / n), w, Math.ceil(h / n)); } if (p === 'AR') { g.fillStyle = '#f2c230'; g.fillRect(w / 2 - 1, h / 2 - 1, 2, 2); }
      if (D) { const [o, c, x, y, s, c2] = D, disco = (cx, r, a0, a1) => { g.beginPath(); g.arc(cx, y * h, r, a0, a1); g.fill(); }; g.fillStyle = c;   // (9.4.0) disco · duplo (meio a meio) · barra · mastro (a faixa em pé do lado do mastro) · canto · ilha (a cruz no canto e as estrelas)
        if (o === 'disco') disco(x * w, s * h, 0, 7); else if (o === 'lua') { disco(x * w, s * h, 0, 7); g.fillStyle = c2; disco((x + 0.07) * w, s * 0.78 * h, 0, 7); } else if (o === 'duplo') { disco(x * w, s * h, Math.PI, 7 - 0.72); g.fillStyle = c2; disco(x * w, s * h, 0, Math.PI); } else if (o === 'barra') g.fillRect((x - s / 2) * w, y * h - 1, s * w, 2); else if (o === 'mastro') g.fillRect(0, 0, s * w, h); else if (o === 'canto') g.fillRect(0, 0, s * w, h * 0.55);
        else if (o === 'ilha') { g.fillRect(w * 0.25 - 1.5, 0, 3, h / 2); g.fillRect(0, h * 0.25 - 1.5, w / 2, 3); g.fillStyle = c2; g.fillRect(w * 0.25 - 0.5, 0, 1, h / 2); g.fillRect(0, h * 0.25 - 0.5, w / 2, 1); g.fillStyle = c; for (const [a, b] of [[0.75, 0.25], [0.66, 0.5], [0.86, 0.5], [0.75, 0.78]]) g.fillRect(a * w - 1, b * h - 1, 2, 2); } }
      return; }
    if (p === 'EN') { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202e'; g.fillRect(w / 2 - 2, 0, 4, h); g.fillRect(0, h / 2 - 2, w, 4); return; }
    if (p === 'CL') { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#c8202e'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#2a4fa8'; g.fillRect(0, 0, w / 3, h / 2); g.fillStyle = '#f4f4f0'; g.fillRect(w / 6 - 1, h / 4 - 1, 3, 3); return; }
    g.fillStyle = '#1f8a4d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w / 2, 2); g.lineTo(w - 3, h / 2); g.lineTo(w / 2, h - 2); g.lineTo(3, h / 2); g.fill(); g.fillStyle = '#2a4fa8'; g.beginPath(); g.arc(w / 2, h / 2, h / 4.2, 0, 7); g.fill();   // BR
  }
  const URL_BAND = {};
  function bandeiraURL(p) {                                              // um dataURL 24x16 (para <img> nas listas e cartões)
    if (URL_BAND[p]) return URL_BAND[p];
    try { const c = document.createElement('canvas'); c.width = 24; c.height = 16; bandeira(c.getContext('2d'), p || 'BR', 24, 16); return (URL_BAND[p] = c.toDataURL()); } catch (e) { return ''; }
  }

  // ============================================================================================ A 2ª DIVISÃO DE FORA (times gerados)
  //   Nome = um prefixo do país + uma cidade inventada (soa de lá, não existe). Os mesmos em todo save (semente fixa por país).
  const GERA = {
    ES: { pre: ['CD', 'UD', 'Real', 'Atlético', 'SD', 'Deportivo', 'Racing', 'CF'], lug: ['Valdeoro', 'Montealto', 'Robledal', 'Peñaverde', 'Castroviejo', 'Arenales', 'Villaserena', 'Torremar', 'Fuentesol', 'Llanoblanco', 'Rioseco', 'Puertollano Viejo', 'Sierramar', 'Alcarria Alta', 'Campomayor', 'Navalcruz', 'Olivares del Mar', 'Torrecillas', 'Valdemora', 'Peñarrubia', 'San Lorenzo del Valle', 'Almenara'] },
    EN: { pre: ['Town', 'United', 'City', 'Rovers', 'Athletic', 'Wanderers', 'Albion', 'County'], suf: true, lug: ['Ashbourne', 'Crowmere', 'Fallowfield', 'Harwick', 'Kestrelby', 'Lindenford', 'Marlowgate', 'Northbrook', 'Oakhurst', 'Pellingham', 'Ravensworth', 'Saltmarsh', 'Thornbury', 'Upwick', 'Westerleigh', 'Brackenridge', 'Coldharbour', 'Dunmere', 'Elmstead', 'Gristlow', 'Hollowbridge', 'Ironvale'] },
    FR: { pre: ['FC', 'AS', 'Stade', 'US', 'Olympique', 'SC', 'Racing', 'ES'], lug: ['Valmont', 'Belcourt', 'Saint-Arnaud', 'Rochefière', 'Beaumarais', 'Clairval', 'Montbrison-le-Vieux', 'Vergennes', 'Lavallière', 'Châteaubleu', 'Pontmarin', 'Sainte-Odile', 'Hautecombe', 'Fontclaire', 'Beauregard', 'Mirevent', 'Grandpré', 'Roncelles', 'Villedieu-sur-Mer', 'Aubervaux'] },
    DE: { pre: ['SV', 'FC', 'SpVgg', 'VfB', 'TSV', 'SC', 'Eintracht', 'Borussia'], lug: ['Waldheim', 'Steinbrück', 'Lindenau', 'Rosenfeld', 'Altmühl', 'Eichenhorst', 'Grünwalde', 'Hohenbach', 'Kaltenberg', 'Mühlhausen am See', 'Neuenkamp', 'Oberstein', 'Rabenau', 'Schwarzach', 'Talheim', 'Wolfsgrund', 'Birkenfeld', 'Dornstadt', 'Falkenried', 'Hasselbach'] },
    IT: { pre: ['US', 'AC', 'SS', 'Calcio', 'Virtus', 'Pro', 'Unione', 'Sporting'], lug: ['Valdorso', 'Montecielo', 'Borgoverde', 'Castelfiore', 'Roccaserena', 'San Vitale', 'Pietralba', 'Acquaviva Alta', 'Colleferro Vecchio', 'Fontesecca', 'Lucentino', 'Marinella', 'Nevegallo', 'Orvieto Basso', 'Pianello', 'Quercianella', 'Rivabella', 'Serravalle', 'Torrebruna', 'Vallerosa'] },
    AR: { pre: ['Club Atlético', 'Deportivo', 'Sportivo', 'Club Social', 'Atlético', 'Unión', 'Defensores de', 'Juventud'], lug: ['Villa Alegre', 'Pampa Grande', 'Los Talas', 'San Telmo del Sur', 'Monte Chico', 'Laguna Brava', 'Río Seco', 'Ombú', 'Las Acacias', 'Cerro Azul', 'Villa Esperanza', 'Tres Lomas', 'El Ceibo', 'Barrio Norte', 'Isla Verde', 'Puerto Viejo', 'Los Molinos', 'Santa Inés', 'Colonia Hinojo', 'Villa del Carmen', 'Arroyo Dulce', 'La Calandria', 'Médanos', 'Paso Hondo', 'Quebracho', 'Sierra Chica', 'Valle Hermoso', 'Bahía Linda', 'Cañada Rica', 'El Quilmero'] },
    CO: { pre: ['Deportes', 'Atlético', 'Real', 'Unión', 'Club', 'Fortaleza de', 'Llaneros de', 'Deportivo'], lug: ['San Gil', 'Puerto Claro', 'Villa Café', 'Cerro Verde', 'La Ceiba', 'Río Frío', 'Santa Rosa del Valle', 'El Mirador', 'Palmar Alto', 'Guaduales', 'Nuevo Cartago', 'Altamira', 'Brisas del Sinú', 'Las Garzas', 'San Andrés del Monte', 'Tierra Linda', 'Bellavista', 'Piedras Blancas', 'La Esmeralda', 'Valle del Guamo'] },
    CL: { pre: ['Deportes', 'Club', 'Unión', 'CD', 'Rangers de', 'San Luis de', 'Atlético', 'Provincial'], lug: ['Los Lingues', 'Valle Hondo', 'Punta Brava', 'Cerro Alegre', 'Los Andes Altos', 'Puerto Aysén Viejo', 'Quebrada Honda', 'Río Claro', 'Santa Bárbara', 'Las Vertientes', 'Peñablanca', 'Villa Alemana Sur', 'Lago Verde', 'Morro Blanco', 'Pichidangui', 'Tierra Amarilla'] },
    BO: { pre: ['Club', 'Real', 'Deportivo', 'Universitario de', 'Atlético', 'Fraternidad', 'Juventud', 'Unión'], lug: ['Valle Alto', 'Altiplano Norte', 'Yungas', 'San Ignacio', 'Puerto Quijarro', 'Río Grande', 'Cerro Blanco', 'Pampa Aullagas', 'Santa Ana del Yacuma', 'Villa Serrano', 'Copacabana', 'Samaipata', 'Tupiza', 'Uyuni', 'Llallagua', 'Camiri'] },
  };
  const PALETA = ['#c8202e', '#1d4fa0', '#1f7a3a', '#f2c230', '#1c1c1f', '#f4f4f0', '#7a1f2b', '#e8742a', '#5a2a7a', '#2a8a8a', '#8ac6ea', '#0b2a5b', '#a8201a', '#127a3a'];
  const SIMB = ['estrela', 'torre', 'folha', 'leao', 'coroa', 'aguia', 'roda', 'passaro', 'martelo', 'lobo', 'sol', 'montanha', 'castelo', 'cao', 'barco', 'pinheiro', 'galo', 'cavalo', 'ancora', 'touro'];
  const PADROES = ['liso', 'listras', 'metade', 'faixa', 'vfaixa', 'diagonal', 'quartos'];
  const TECNICOS = ['Mister Vidal', 'Don Aurelio', 'Herr Krause', 'Monsieur Lefèvre', 'Signor Bassi', 'Profe Montes', 'Don Ernesto', 'Mister Holt', 'Míster Arrieta', 'Herr Vogel', 'Signor Rinaldi', 'Monsieur Arnaud'];


  // ============================================================================================ O MOTOR (criar(SB): as peças do serieb.js)
  //   SB = { TIME_DE, LISTA (times de fábrica por país), divPadrao, simularPlacar, penaltis, tabelaLiga, simularRodada, proximaFase,
  //   classificacao, forcaNum, mediaSet, semDe, rndDe, semanaDe, hAbs, HORAS_JOGO, EMB_B, gerarBrasao, W (o P.mundo), anoDo(dia),
  //   jan1Do(dia), mesDo(dia), jogador() ({ pais, ano }: a temporada que o jogador está jogando) }
  function motor(SB) {
    const { TIME_DE } = SB, r1 = (v) => Math.round(v * 10) / 10;
    const forte = (a, b) => SB.forcaNum(b) - SB.forcaNum(a);
    const LB = (typeof window !== 'undefined' && window.LigasB) || { PAISES: {}, SUL: [] };
    const paisDe = (k) => { const t = TIME_DE[k]; return t && t.pais && (PAISES[t.pais] || LB.PAISES[t.pais]) ? t.pais : 'BR'; };   // (8.1.14) os convidados das continentais têm o país deles
    const confDe = (p) => (PAISES[p] ? PAISES[p].conf : LB.CONF && LB.CONF[p] ? LB.CONF[p] : LB.PAISES[p] ? (LB.SUL.includes(p) ? 'sa' : 'eu') : 'sa');   // (9.4.0) CONF: a Ásia, a África, a América do Norte e a Oceania
    const calDe = (p) => (PAISES[p] || PAISES.BR).cal;

    // ---- (8.1.14) A 2ª DIVISÃO DE CADA PAÍS vem do ligasB.js (SB.LISTA2) e os 4 reservas da 3ª de SB.LISTA3. Os times GERADOS de antes só
    //   voltam a existir quando um save antigo está com eles (soParaSaves): saem na próxima virada (normalizar).
    const GERADOS = {}, L2 = (p) => ((SB.LISTA2 || {})[p] || []).map((t) => t.k), L3 = (p) => ((SB.LISTA3 || {})[p] || []).map((t) => t.k);
    const NEVE_PAIS = { ES: 0.03, EN: 0.12, FR: 0.08, DE: 0.2, IT: 0.06, AR: 0.01, CO: 0, CL: 0.02, BO: 0.08 }, N_ANTES = { ES: 20, EN: 20, IT: 20, DE: 18, FR: 18, AR: 30, CO: 20, CL: 16, BO: 16 };
    function gerarAntigos() {
      if (GERADOS.ES) return;
      for (const p of Object.keys(GERA)) {
        const G = GERA[p], n = N_ANTES[p], r = SB.rndDe(SB.semDe('mundoB|' + p)), pk = (L) => L[Math.floor(r() * L.length)];
        const A = (SB.LISTA[p] || []).filter((t) => t.setores), minA = A.length ? Math.min(...A.map((t) => SB.mediaSet(t.setores0 || t.setores))) : 6;
        const lugs = G.lug.slice(); GERADOS[p] = [];
        for (let i = 0; i < n; i++) {
          const lug = lugs.splice(Math.floor(r() * lugs.length), 1)[0] || (G.lug[i % G.lug.length] + ' ' + (i + 1)), pre = pk(G.pre);
          const nome = G.suf ? lug + ' ' + pre : pre + ' ' + lug, k = 'g' + p.toLowerCase() + i;
          const sig = (lug.replace(/[^A-Za-zÀ-ÿ ]/g, '').split(' ').filter((w) => w.length > 2).map((w) => w[0]).join('') + lug.replace(/[^A-Za-z]/g, '')).toUpperCase().slice(0, 3).padEnd(3, 'X');
          let c1 = pk(PALETA), c2 = pk(PALETA); while (c2 === c1) c2 = pk(PALETA); const c3 = r() < 0.5 ? '#f4f4f0' : '#1c1c1f';
          const nivel = minA - 0.25 - (n > 1 ? i / (n - 1) : 0) * 1.1 + (r() - 0.5) * 0.3, sx = () => r1(clampN(nivel + (r() - 0.5) * 0.4, 4.6, 9.5));
          const t = { k, nome, sigla: sig, pais: p, div0: p, faixa: p, gerado: true, tecnico: pk(TECNICOS), formacao: pk(['4-4-2', '4-3-3', '4-2-3-1', '3-5-2']), tatica: pk(['contra', 'tikitaka', 'retranca']),
            estilo: X('Time de 2ª divisão: muita entrega e pouca estrela.', 'Second-division side: lots of effort, few stars.', 'Equipo de segunda: mucha entrega y pocas estrellas.', 'Squadra di serie B: tanta grinta e poche stelle.', 'Équipe de 2e division : beaucoup d’envie, peu d’étoiles.'),
            uni: [c1, c2, c2, c1, c1, c2, '#f2c230'], uni2: [c2, c1, c1, c2, c2, c1, '#1c1c1f'], setores: { gk: sx(), def: sx(), mid: sx(), fwd: sx() }, estrelas: i < n / 3 ? 2 : 1,
            br: { f: pk(['escudo', 'redondo', 'oval', 'escudo']), p: pk(PADROES), c: [c1, c2, c3], s: pk(SIMB), l: sig }, cid: [lug, '', NEVE_PAIS[p] || 0], hist: [] };
          t.setores0 = Object.assign({}, t.setores); t.estrelas0 = t.estrelas;
          TIME_DE[k] = t; GERADOS[p].push(k);
          try { if (SB.EMB_B && SB.gerarBrasao && !SB.EMB_B[k]) SB.EMB_B[k] = SB.gerarBrasao(t.br); } catch (e) { /* sem brasão: o emblema simples */ }
        }
      }
    }
    const ehGerado = (k) => /^g(es|en|fr|de|it|ar|co|cl|bo)\d+$/.test(k);
    try { const d = SB.salvo ? SB.salvo() : null; if (!(SB.LISTA2 && SB.LISTA2.ES) || (d && /"g(es|en|fr|de|it|ar|co|cl|bo)\d+["|]/.test(JSON.stringify(d)))) gerarAntigos(); } catch (e) { console.warn('[Mundo] times antigos:', e); gerarAntigos(); }

    // ---- o registro: país, cidade e neve de cada clube
    function lugar(k) {
      const t = TIME_DE[k], b = CID[k] || (t && t.cid) || null, e = t && t.cidEd, p = paisDe(k), c = e ? [e[0] || (b && b[0]) || '', e[1] || (b && b[1]) || '', b && !e[1] ? b[2] : e[2]] : b;   // (8.1.9) cidEd: a cidade e o estado escolhidos no Editar
      return { pais: p, uf: (c && c[1]) || (t && t.uf) || '', cidade: c ? c[0] : '', neve: c ? c[2] : 0 };
    }
    const cidadeTxt = (k) => { const L = lugar(k); return L.cidade ? T(L.cidade) : ''; };
    function chanceNeve(k, mes) { const L = lugar(k), f = INVERNO[['eu', 'as', 'na'].includes(confDe(L.pais)) ? 'N' : 'S'][mes] || 0; return L.neve * f; }
    // a chave da cidade (o mapa da cidade grande é montado com ela: dois clubes da mesma cidade, o mesmo mapa)
    const chaveCidade = (k) => { const L = lugar(k); return L.cidade ? L.pais + '|' + L.cidade : 'clube|' + k; };

    // ---- os nomes das competições
    function nomeLiga(p, div) { const P0 = PAISES[p] || PAISES.BR; return T(div === 'A' ? P0.liga : P0.liga2); }
    function nomeComp(Tm, comp) {
      const p = (Tm && Tm.pais) || 'BR';
      if (comp === 'liga') return nomeLiga(p, Tm ? Tm.divNosso : 'A');
      if (comp === 'cn' || comp === 'cdb') return T((PAISES[p] || PAISES.BR).copa);
      if (comp === 'cl') return T((PAISES[p] || PAISES.BR).copaLiga || TX.copaLiga);   // (8.1.14) a copa da liga
      if (comp === 'acs') return T(TX.playoffs);                          // (8.1.14) os playoffs do fim da temporada
      if (CONT[comp]) return T(CONT[comp].nome);
      return null;                                                       // (est e reg: o serieb.js dá o nome)
    }

    // ---- O MUNDO: as divisões e os resultados de cada país (W = P.mundo)
    const W = () => { const w = SB.W(); w.paises = w.paises || {}; w.cont = w.cont || {}; return w; };
    function divisoesPadrao(p) {
      if (p === 'BR') { const d = SB.divPadrao(); return { A: d.A.slice(), B: d.B.slice(), C: (d.C || []).slice() }; }
      const B = L2(p); if (!B.length) gerarAntigos();
      return { A: (SB.LISTA[p] || []).map((t) => t.k), B: B.length ? B : GERADOS[p].slice(), C: L3(p) };
    }
    // (8.1.14) um save de antes tem os times gerados e outro tamanho de divisão: eles saem, os de verdade entram no lugar (quem já estava na 1ª fica
    //   nela). O clube do jogador, se for um gerado, fica até ele sair de lá.
    function normalizar(p, times, nosso) {
      const L = divisoesPadrao(p), P0 = PAISES[p]; if (p === 'BR' || !P0) return times;
      const A = times.A || [], B = times.B || [], C = times.C || [], ruim = (k) => (ehGerado(k) && k !== nosso) || !TIME_DE[k];
      if (A.length === P0.nA && B.length === P0.nB && C.length === 4 && !A.concat(B, C).some(ruim)) return times;
      const usados = new Set(), fica = (K) => K.filter((k) => !ruim(k) && !usados.has(k) && usados.add(k)), nA = fica(A), nB = fica(B), nC = fica(C);
      const falta = L.A.concat(L.B, L.C).filter((k) => !usados.has(k)).sort(forte);
      while (nA.length < P0.nA) nA.push(falta.length ? falta.shift() : nB.shift()); while (nA.length > P0.nA) nB.unshift(nA.pop());
      while (nB.length < P0.nB && falta.length) nB.push(falta.shift()); while (nB.length > P0.nB) { const i = nB.length - 1 - (nB[nB.length - 1] === nosso ? 1 : 0); nC.unshift(nB.splice(i, 1)[0]); }
      while (nC.length < 4 && falta.length) nC.push(falta.shift());
      return { A: nA, B: nB, C: nC.slice(0, 4) };
    }
    function entrada(p, ano) {
      const w = W(); if (!w.paises[p]) w.paises[p] = { ano, times: divisoesPadrao(p), res: {} };
      const e = w.paises[p]; if (!Number.isFinite(e.ano) && Number.isFinite(ano)) { e.ano = ano; for (const y of Object.keys(e.res || {})) if (!Number.isFinite(+y)) delete e.res[y]; }   // (8.0.29) conserta o ano estragado (NaN/null) de um save de teste
      const J = SB.jogador(); if (!(J && J.pais === p)) e.times = normalizar(p, e.times, null);   // (8.1.14) o país em que ele joga só muda na virada
      return e;
    }
    // (8.0.29) saves de antes da 8.0.29: a temporada não tinha pais nem ano (o ano sai do 1º dia dela)
    function anoT(Tm) { if (!Tm.pais) Tm.pais = 'BR'; if (!Number.isFinite(Tm.ano)) Tm.ano = SB.anoDo(Tm.j1 != null ? Tm.j1 : SB.hoje()); return Tm.ano; }   // (8.0.29) sem j1 (antes da 7.4.6): o ano de hoje

    // ============================================================================================ (8.1.14) QUEM SOBE, QUEM CAI E OS PLAYOFFS
    //   Uma temporada termina com: a ordem das duas divisões, os pontos e os 4 reservas da 3ª. montarAcesso(p, R) diz quem já subiu e quem já caiu
    //   direto e monta os confrontos que faltam, com a regra de cada país (REGRAS_ACESSO). O resultado é uma "copa" (Tm.copas.acs, comp 'acs') que
    //   entra nas últimas datas da temporada: se o clube do jogador está num confronto, ele joga. Quem não joga vê o resultado pronto.
    //   Um confronto: { id, a, b, l (1: jogo único; 2: ida e volta), d (a data), ef, n (o nome), vant (empate: passa o melhor colocado), neutro }.
    //   a é o melhor colocado (manda o jogo único e a volta). a e b podem ser uma chave, '@id' (quem passou no confronto id), '!id' (quem perdeu)
    //   ou '#x0' (o 1º da lista x, com todos os que passaram em ordem de campanha).
    //   ef: 'sobe' (quem ganha sobe) · 'ab' (a é da 1ª e b da 2ª: quem ganha fica na 1ª) · 'cai' (os dois da 2ª: quem perde cai) · 'bc' (a é da
    //   2ª e b da 3ª).
    const REGRA = (p) => REGRAS_ACESSO[p] || REGRAS_ACESSO.BR;
    // os reservas da 3ª em ordem (quem está melhor no ano sobe primeiro): a força com bastante sorte
    function ordemC(C, r) { return (C || []).slice().map((k) => [k, SB.forcaNum(k) + (r() - 0.5) * 1.2]).sort((a, b) => b[1] - a[1]).map((x) => x[0]); }
    // R = { A, B (as chaves na ordem final), ptsB (os pontos na mesma ordem de B, se tiver), C, caiA (as chaves que caem direto, se a regra não for a tabela), rnd }
    function montarAcesso(p, R) {
      const G = REGRA(p), A = R.A, B0 = R.B, r = R.rnd || Math.random, C = ordemC(R.C, r), nA = A.length, nB = B0.length, J = [], listas = {};
      const filial = (k) => { const f = TIME_DE[k] && TIME_DE[k].filial; return !!f && A.includes(f); };   // o time B de um clube da 1ª não pode subir: a vaga passa para o seguinte
      const B = B0.filter((k) => !filial(k)), pos = (i) => B[i - 1], gap = (i, j) => (R.ptsB ? R.ptsB[i - 1] - R.ptsB[j - 1] : 0);
      const add = (id, a, b, l, d, o) => J.push(Object.assign({ id, a, b, l, d }, o)), S = G.sobe;
      let direto = B.slice(0, S), caiA = (R.caiA || A.slice(nA - G.caiA)).slice(), caiB = [], sobeC = [];
      if (MF()) return acessoFem(p, G, A, B0, B, C, R, listas);           // (8.23.0) as regras do futebol feminino
      const nCd = G.caiB, desce = (n) => { for (const k of B0.slice(nB - n)) { caiB.push(k); sobeC.push(C.shift()); } };
      if (p === 'BR') { add('s1', pos(3), pos(6), 2, 0, { ef: 'sobe', n: 'po' }); add('s2', pos(4), pos(5), 2, 0, { ef: 'sobe', n: 'po' }); desce(nCd); }
      else if (p === 'ES') { add('s1', pos(3), pos(6), 2, 0, { n: 'sf', vant: 1 }); add('s2', pos(4), pos(5), 2, 0, { n: 'sf', vant: 1 }); add('f', '@s1', '@s2', 2, 2, { ef: 'sobe', n: 'f', vant: 1 }); desce(nCd); }
      else if (p === 'EN') { add('e1', pos(5), pos(8), 1, 0, { n: 'qf' }); add('e2', pos(6), pos(7), 1, 0, { n: 'qf' }); add('s1', pos(3), '@e2', 2, 1, { n: 'sf' }); add('s2', pos(4), '@e1', 2, 1, { n: 'sf' }); add('f', '@s1', '@s2', 1, 3, { ef: 'sobe', n: 'f', neutro: 1 }); desce(nCd); }
      else if (p === 'IT') {
        if (gap(3, 4) > 14) direto.push(pos(3));                           // 15 pontos ou mais na frente do 4º: o 3º sobe direto e não tem playoff
        else { add('e1', pos(5), pos(8), 1, 0, { n: 'qf', vant: 1 }); add('e2', pos(6), pos(7), 1, 0, { n: 'qf', vant: 1 }); add('s1', pos(3), '@e2', 2, 1, { n: 'sf', vant: 1 }); add('s2', pos(4), '@e1', 2, 1, { n: 'sf', vant: 1 }); add('f', '@s1', '@s2', 2, 3, { ef: 'sobe', n: 'f', vant: 1 }); }
        desce(nCd); const a = B0[nB - 5], b = B0[nB - 4];                 // 16º x 17º: o playout (com 5 pontos ou mais de diferença o 17º cai direto)
        if (R.ptsB && R.ptsB[nB - 5] - R.ptsB[nB - 4] > 4) { caiB.push(b); sobeC.push(C.shift()); } else add('q', a, b, 2, 0, { ef: 'cai', n: 'out', vant: 1 });
      } else if (p === 'DE') { add('f', A[nA - 3], pos(3), 2, 0, { ef: 'ab', n: 'ab' }); desce(nCd); add('q', B0[nB - 3], C[0], 2, 0, { ef: 'bc', n: 'bc' }); }
      else if (p === 'FR') { add('e1', pos(4), pos(5), 1, 0, { n: 'qf' }); add('s1', pos(3), '@e1', 1, 1, { n: 'sf' }); add('f', A[nA - 3], '@s1', 2, 2, { ef: 'ab', n: 'ab' }); desce(nCd); add('q', B0[nB - 3], C[0], 2, 2, { ef: 'bc', n: 'bc' }); }
      else if (p === 'AR') {                                               // B vem como 1º da zona A, 1º da zona B, 2º da A, 2º da B...
        direto = []; const z = (i, q) => B0[(i - 1) * 2 + q];
        add('g', z(1, 0), z(1, 1), 1, 0, { ef: 'sobe', n: 'fz', neutro: 1 });
        for (let i = 2; i <= 8; i++) add('o' + i, z(i, 0), z(10 - i, 1), 1, 1, { n: 'of', vant: 1 });
        listas.q = ['!g', '@o2', '@o3', '@o4', '@o5', '@o6', '@o7', '@o8']; for (let i = 0; i < 4; i++) add('q' + i, '#q' + i, '#q' + (7 - i), 1, 2, { n: 'qf', vant: 1 });
        listas.s = ['@q0', '@q1', '@q2', '@q3']; for (let i = 0; i < 2; i++) add('s' + i, '#s' + i, '#s' + (3 - i), 2, 3, { n: 'sf', vant: 1 });
        listas.f = ['@s0', '@s1']; add('f', '#f0', '#f1', 2, 5, { ef: 'sobe', n: 'f' });
        desce(nCd); add('qa', B0[nB - 4], C[0], 2, 1, { ef: 'bc', n: 'bc' }); add('qb', B0[nB - 3], C[1], 2, 1, { ef: 'bc', n: 'bc' });
      } else if (p === 'CO') { add('f', pos(2), pos(3), 2, 0, { ef: 'sobe', n: 'f' });
        if (r() < 0.34 && C.length) { const ult = B0.slice(-6).filter((k) => k !== R.nosso), sai = ult[Math.floor(r() * ult.length)]; caiB.push(sai); sobeC.push(C.shift()); }   // lá ninguém cai da 2ª: de vez em quando um clube vende a ficha e outro entra no lugar
      } else if (p === 'CL') {
        add('e1', pos(3), pos(8), 1, 0, { n: 'qf' }); add('e2', pos(4), pos(7), 1, 0, { n: 'qf' }); add('e3', pos(5), pos(6), 1, 0, { n: 'qf' }); listas.s = ['@e1', '@e2', '@e3'];
        add('s', '#s1', '#s2', 1, 1, { n: 'sf' }); add('g', '#s0', '@s', 1, 2, { n: 'sf' }); add('f', pos(2), '@g', 2, 3, { ef: 'sobe', n: 'f' }); desce(nCd);
      } else if (p === 'BO') { add('f', A[nA - 2], pos(2), 2, 0, { ef: 'ab', n: 'ab' }); desce(nCd); }
      const ordem = B0.concat(A.slice().reverse());                        // a campanha: na 2ª, a posição (quem é da 1ª é sempre o 'a' do confronto dele)
      const O = { tipo: 'acs', po: true, pais: p, times: [], J, listas, ordem: B0.slice(), direto, caiA, caiB, sobeC, restoC: C, v: {}, fases: [], campeao: null, nd: G.datas }; void ordem;
      proxAcesso(O); return O;
    }
    // (8.23.0) o fim da temporada no FUTEBOL FEMININO (as regras no feminino.js): o mata-mata do título (os primeiros da 1ª; ef 'tit': o campeão é O.v.tf), quem sobe
    //   e quem cai. Os confrontos do título e os do acesso andam juntos, nas mesmas datas.
    function acessoFem(p, G, A, B0, B, C, R, listas) {
      const J = [], nA = A.length, nB = B0.length, pos = (i) => B[i - 1], add = (id, a, b, l, d, o) => J.push(Object.assign({ id, a, b, l, d }, o)), t = PAISES[p].tit, caiB = [], sobeC = [];
      for (const k of B0.slice(nB - G.caiB)) if (G.caiB) { caiB.push(k); sobeC.push(C.shift()); }
      if (t) {
        let d = 0; const l = t.l;
        if (t.n === 8) { add('tq1', A[0], A[7], l, d, { n: 'tqf' }); add('tq2', A[3], A[4], l, d, { n: 'tqf' }); add('tq3', A[1], A[6], l, d, { n: 'tqf' }); add('tq4', A[2], A[5], l, d, { n: 'tqf' }); d += l; add('ts1', '@tq1', '@tq2', l, d, { n: 'tsf' }); add('ts2', '@tq3', '@tq4', l, d, { n: 'tsf' }); }
        else { add('ts1', A[0], A[3], l, d, { n: 'tsf' }); add('ts2', A[1], A[2], l, d, { n: 'tsf' }); }
        add('tf', '@ts1', '@ts2', l, d + l, { n: 'tf', ef: 'tit', neutro: l === 1 });
      }
      if (G.quem === '4x') for (const [i, a, b] of [[1, 1, 8], [2, 4, 5], [3, 2, 7], [4, 3, 6]]) add('b' + i, pos(a), pos(b), 2, 0, { ef: 'sobe', n: 'po' });   // os 8 primeiros da A2: quem passa sobe
      else if (G.quem === 'sf') { add('s1', pos(2), pos(5), 2, 0, { n: 'sf', vant: 1 }); add('s2', pos(3), pos(4), 2, 0, { n: 'sf', vant: 1 }); add('f', '@s1', '@s2', 2, 2, { ef: 'sobe', n: 'f', vant: 1 }); }
      else if (G.quem === 'ab') { add('s1', pos(2), pos(3), 1, 0, { n: 'sf' }); add('f', A[nA - G.poA], '@s1', 1, 1, { ef: 'ab', n: 'ab', neutro: 1 }); }
      const O = { tipo: 'acs', po: true, fem: 1, pais: p, times: [], J, listas, ordem: A.concat(B0), direto: B.slice(0, G.sobe), caiA: (R.caiA || A.slice(nA - G.caiA)).slice(), caiB, sobeC, restoC: C, v: {}, fases: [], campeao: null, nd: G.datas };
      proxAcesso(O); return O;
    }
    // (8.23.0) a 1ª divisão na ordem final: onde o título sai no mata-mata, a campeã e a vice vêm na frente
    function ordemComTitulo(ord, O) { const j = O && O.v && O.v.tf ? O.J.find((x) => x.id === 'tf') : null; if (!j) return ord; const c = O.v.tf, v = c === j.ka ? j.kb : j.ka; return [c, v].concat(ord.filter((k) => k !== c && k !== v)); }
    // resolve uma referência ('@id', '!id', '#x0') ou devolve null se ainda não dá
    function refAcesso(O, x) {
      if (!x) return null; const c = x[0];
      if (c === '@') return O.v[x.slice(1)] || null;
      if (c === '!') { const j = O.J.find((y) => y.id === x.slice(1)), v = O.v[j.id]; return v ? (v === j.ka ? j.kb : j.ka) : null; }
      if (c === '#') { const L = O.listas[x[1]].map((y) => refAcesso(O, y)); if (L.some((k) => !k)) return null; return L.sort((a, b) => O.ordem.indexOf(a) - O.ordem.indexOf(b))[+x.slice(2)]; }
      return x;
    }
    // monta a próxima data dos playoffs (uma lista de jogos; pode ficar vazia)
    function proxAcesso(O) {
      const d = O.fases.length; if (d >= O.nd) return; const F = [];   // (8.23.0) nd 0: nenhum confronto
      for (const j of O.J) {
        if (j.d === d) {
          j.ka = refAcesso(O, j.a); j.kb = refAcesso(O, j.b); if (!j.ka || !j.kb) continue;
          if ('@#'.includes(String(j.a)[0]) && O.ordem.indexOf(j.ka) > O.ordem.indexOf(j.kb)) [j.ka, j.kb] = [j.kb, j.ka];   // os dois vêm de antes: o melhor colocado é o 'a'
          for (const k of [j.ka, j.kb]) if (!O.times.includes(k)) O.times.push(k);
        }
        if (!j.ka || !j.kb) continue;
        if (d === j.d && j.l === 1) F.push({ c: j.ka, f: j.kb, gc: -1, gf: -1, pen: null, j: j.id, t: 0, final: !!j.neutro });
        else if (d === j.d) F.push({ c: j.kb, f: j.ka, gc: -1, gf: -1, pen: null, j: j.id, t: 1 });
        else if (d === j.d + 1 && j.l === 2) { const i = O.fases[j.d].findIndex((g) => g.j === j.id); F.push({ c: j.ka, f: j.kb, gc: -1, gf: -1, pen: null, j: j.id, t: 2, ida: i }); }
      }
      O.fases.push(F);
    }
    const jogoAcesso = (O, g) => O.J.find((j) => j.id === g.j);
    // o jogo decide o confronto? (jogo único ou a volta) e, decidindo, precisa de pênaltis?
    const temPrAc = (O, j) => !!window.Prorroga && window.Prorroga.tem('acs', { pais: O.pais, vant: !!j.vant, titulo: /^t/.test(j.n) });   // (9.10.0) este playoff tem prorrogação?
    function decideAcesso(O, fi, g) {
      const j = jogoAcesso(O, g); if (g.t === 1 || !j) return { fim: false, pen: false };
      let a = g.gc, b = g.gf; if (g.t === 2) { const g1 = O.fases[j.d].find((x) => x.j === g.j); a += g1.gf; b += g1.gc; }
      return { fim: true, a, b, empate: a === b, pen: a === b && !j.vant };
    }
    function fecharAcesso(O, fi, nosso, R, sem, rnd) {
      const F = O.fases[fi]; if (!F) return;
      for (const g of F) {
        if (g.gc >= 0) continue; const eN = nosso && (g.c === nosso || g.f === nosso);
        if (eN && R) { g.gc = R.gc; g.gf = R.gf; } else { const s = SB.simularPlacar(g.c, g.f, g.c === nosso ? sem : 1, g.f === nosso ? sem : 1, rnd); g.gc = s[0]; g.gf = s[1]; }
        let D = decideAcesso(O, fi, g); if (!D.fim) continue;
        if (D.empate && !(eN && R) && temPrAc(O, jogoAcesso(O, g))) { window.Prorroga.jogo(g, rnd); D = decideAcesso(O, fi, g); }   // (9.10.0) empatou: a prorrogação antes dos pênaltis
        if (D.pen) g.pen = (eN && R && R.pen) || SB.penaltis(g.c, g.f);
        O.v[g.j] = D.a > D.b ? g.c : D.a < D.b ? g.f : g.pen ? (g.pen[0] > g.pen[1] ? g.c : g.f) : g.c;   // empate com vantagem: passa o melhor colocado (o mandante)
      }
      if (fi === O.fases.length - 1) proxAcesso(O);
    }
    function acessoInteiro(O, rnd) { let n = 0; while (n++ < 12) { const fi = O.fases.findIndex((F) => F.some((g) => g.gc < 0)); if (fi < 0) { if (O.fases.length >= O.nd) break; proxAcesso(O); continue; } fecharAcesso(O, fi, null, null, 1, rnd); } return O; }
    // as divisões da temporada seguinte: { A, B, C, sobem, caem, caemC, voltamC }
    function proxDivisoes(p, ordA, ordB, O) {
      const sobem = O.direto.slice(), caem = O.caiA.slice(), caemC = O.caiB.slice(), voltamC = O.sobeC.slice(), C = O.restoC.slice();
      for (const j of O.J) {
        const v = O.v[j.id]; if (!v || !j.ef) continue; const per = v === j.ka ? j.kb : j.ka;
        if (j.ef === 'sobe') sobem.push(v); else if (j.ef === 'ab') { if (v === j.kb) { sobem.push(j.kb); caem.push(j.ka); } }
        else if (j.ef === 'cai') { caemC.push(per); const k = C.shift(); if (k) voltamC.push(k); }
        else if (j.ef === 'bc' && v === j.kb) { caemC.push(j.ka); voltamC.push(j.kb); C.splice(C.indexOf(j.kb), 1); }
      }
      let A = ordA.filter((k) => !caem.includes(k)).concat(sobem), B = ordB.filter((k) => !sobem.includes(k) && !caemC.includes(k)).concat(caem, voltamC), Cn = C.concat(caemC);
      // o time B e o principal não podem ficar na mesma divisão: se o principal caiu para a 2ª, o time B desce para a 3ª
      for (const k of B.slice()) { const f = TIME_DE[k] && TIME_DE[k].filial; if (f && B.includes(f) && Cn.length) { const e = Cn.find((x) => !caemC.includes(x)) || Cn[0]; B = B.map((x) => (x === k ? e : x)); Cn = Cn.map((x) => (x === e ? k : x)); caemC.push(k); if (caemC.includes(e)) caemC.splice(caemC.indexOf(e), 1); else voltamC.push(e); } }
      return { A, B, C: Cn, sobem, caem, caemC, voltamC };
    }
    // a MÉDIA de pontos das 3 últimas temporadas na 1ª divisão (o "promedio"): na Colômbia caem os dois piores dela; na Argentina, um pela tabela do ano e
    //   um pela média. L = [{ k, p, j }] da temporada que está acabando. Devolve [{ k, p, j, m }] da melhor para a pior.
    function medias(p, ano, L) {
      const e = W().paises[p], out = L.map((x) => { let pt = x.p, j = x.j; for (const y of [ano - 1, ano - 2]) { const R = e && e.res && e.res[y]; if (R && R.pt && R.pt[x.k] != null) { pt += R.pt[x.k]; j += R.nj; } } return { k: x.k, p: pt, j, m: j ? pt / j : 0 }; });
      return out.sort((a, b) => b.m - a.m || L.findIndex((x) => x.k === a.k) - L.findIndex((x) => x.k === b.k));
    }
    function caemDaA(p, ano, L) {                                          // L na ordem da tabela
      const G = REGRA(p), n = L.length; if (!G.media) return L.slice(n - G.caiA).map((x) => x.k);
      const M = medias(p, ano, L).map((x) => x.k).reverse(), T0 = L.map((x) => x.k).reverse(), out = T0.slice(0, G.caiA - G.media);
      for (const k of M) { if (out.length >= G.caiA) break; if (!out.includes(k)) out.push(k); }
      return out;
    }
    // uma temporada inteira de um país, num instante: só para quem o jogador não está jogando
    function tabelaRapida(K, sem, turno) {
      const P0 = K.map((k) => ({ k, p: 0, v: 0, s: 0, g: 0, j: 0 })), rod = SB.tabelaLiga(sem, K.length), R = turno === 1 ? rod.slice(0, rod.length / 2) : rod;
      for (const r of R) for (const [c, f] of r) {
        const [a, b] = SB.simularPlacar(K[c], K[f], 1, 1), A = P0[c], B = P0[f]; A.g += a; B.g += b; A.s += a - b; B.s += b - a; A.j++; B.j++;
        if (a > b) { A.p += 3; A.v++; } else if (a < b) { B.p += 3; B.v++; } else { A.p++; B.p++; }
      }
      return P0.sort((x, y) => y.p - x.p || y.v - x.v || y.s - x.s || y.g - x.g);
    }
    function tabelaRapidaB(p, K, sem, turnoB) {                                   // a 2ª divisão (na Argentina, as duas zonas: 1º da A, 1º da B, 2º da A...)
      const P0 = PAISES[p]; if (!P0.zonasB) return tabelaRapida(K, sem, turnoB || 2);
      const m = K.length / 2, a = tabelaRapida(K.slice(0, m), sem, 2), b = tabelaRapida(K.slice(m), sem + 1, 2), out = []; for (let i = 0; i < m; i++) out.push(a[i], b[i]); return out;
    }
    function copaRapida(K, n) {                                            // mata-mata de jogo único entre os mais fortes
      let L = K.slice().sort(forte).slice(0, n || 32);
      while (L.length > 1) {
        const prox = [], h = L.length / 2;
        for (let i = 0; i < h; i++) { const a = L[i], b = L[L.length - 1 - i], [x, y] = SB.simularPlacar(a, b, 1, 1); prox.push(x > y ? a : y > x ? b : (Math.random() < 0.5 ? a : b)); }
        L = prox.sort(forte);
      }
      return L[0] || null;
    }
    function simularResumida(p, e) {
      const sem = SB.semDe('res|' + p + '|' + e.ano), P0 = PAISES[p] || PAISES.BR, tA = tabelaRapida(e.times.A, sem, P0.turno), tB = tabelaRapidaB(p, e.times.B, sem + 7, P0.turnoB), todos = e.times.A.concat(e.times.B);
      const A = tA.map((x) => x.k), B = tB.map((x) => x.k), O = acessoInteiro(montarAcesso(p, { A, B, ptsB: tB.map((x) => x.p), C: e.times.C, caiA: caemDaA(p, e.ano, tA) }));
      e.res[e.ano] = { A: ordemComTitulo(A, O), B, copa: copaRapida(todos), pt: ptsDe(p, tA), nj: tA[0] ? tA[0].j : 0 }; if (P0.copaLiga) e.res[e.ano].cl = copaRapida(todos, P0.nCL);
      const d = proxDivisoes(p, A, B, O); e.times = { A: d.A, B: d.B, C: d.C }; e.ano++;
      for (const y of Object.keys(e.res)) if (+y < e.ano - 3) delete e.res[y];   // (só as 3 últimas: o save não cresce)
    }
    const ptsDe = (p, L) => { if (!REGRA(p).media) return undefined; const o = {}; for (const x of L) o[x.k] = x.p; return o; };   // os pontos só ficam guardados onde a média conta
    // deixa o país p com as divisões da temporada `ano` (as anteriores simuladas). A temporada que o jogador está jogando não é simulada aqui.
    function garantirPais(p, ano) {
      const e = entrada(p, ano), J = SB.jogador(); let n = 0;
      while (e.ano < ano && n++ < 12) { if (J && J.pais === p && e.ano >= J.ano) break; simularResumida(p, e); }
      return e;
    }
    // (8.1.14) como terminou a temporada ANTES da primeira do save: o Brasil de 2026 e as posições de verdade de cada país (o último ano do hist)
    const COPA_26 = { BR: null, CL: { cl: 'bucanero' } };
    function ordemReal(p) {
      if (MF()) return (MF().FINAL_ANT[p] || []).length ? MF().FINAL_ANT[p].slice() : null;   // (8.23.0)
      if (p === 'BR') return SB.FINAL_26 ? SB.FINAL_26.A.slice() : null;
      const L = (SB.LISTA[p] || []).filter((t) => t.hist && t.hist.length); if (L.length < 6) return null;
      const u = (t) => t.hist[t.hist.length - 1]; return L.slice().sort((a, b) => (u(a)[0] === u(b)[0] ? u(a)[1] - u(b)[1] : u(a)[0] < u(b)[0] ? -1 : 1)).map((t) => t.k);
    }
    // o resultado final da temporada `ano` de um país (sem ele ainda: o de verdade de 2026; em último caso, a ordem pela força com um pouco de sorte)
    function resDe(p, ano) {
      const e = garantirPais(p, ano + 1); if (e.res[ano]) return e.res[ano];
      const r = SB.rndDe(SB.semDe('ini|' + p + '|' + ano)), ord = (K) => K.map((k) => [k, SB.forcaNum(k) + (r() - 0.5) * 0.6]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
      const real = Object.keys(e.res).length ? null : ordemReal(p), cp = MF() ? {} : COPA_26[p] || {};
      const R = { A: real || ord(e.times.A), B: ord(e.times.B), copa: MF() && MF().COPA_ANT[p] ? MF().COPA_ANT[p] : real ? null : ord(e.times.A)[Math.floor(r() * 6)] || null, cl: cp.cl || null, ini: true }, J = SB.jogador();
      if (!(J && J.pais === p && J.ano <= ano)) e.res[ano] = R;           // (a temporada do jogador ainda vai ter o resultado de verdade)
      return R;
    }
    // a temporada do jogador terminou de verdade: guarda o resultado e as divisões da próxima. x = { pt, nj, cl }
    function registrarResultado(Tm, ordA, ordB, copa, prox, x) {
      for (const k of Object.keys(CACHE_VAGAS)) delete CACHE_VAGAS[k];   // (as vagas continentais podem mudar)
      anoT(Tm); const p = Tm.pais || 'BR', e = entrada(p, Tm.ano);
      e.res[Tm.ano] = Object.assign({ A: ordA, B: ordB, copa: copa || null }, x || {}); e.times = { A: prox.A.slice(), B: prox.B.slice(), C: (prox.C || []).slice() }; e.ano = Tm.ano + 1;
      for (const y of Object.keys(e.res)) if (+y < e.ano - 3) delete e.res[y];
    }

    // ============================================================================================ (8.1.14) AS VAGAS CONTINENTAIS
    //   PAISES[p].vagas: a lista dos degraus, de cima para baixo: { c (a competição), q ('g' fase de grupos, 'p' fase prévia), liga (quantos pela tabela),
    //   copa (1: o campeão da copa nacional), cl (1: o campeão da copa da liga) }. Quem já tem vaga melhor passa a dele para o seguinte da liga,
    //   como na vida real. repartir(p, ord, copa, cl) devolve { chave: { c, q } }.
    function repartir(p, ord, copa, cl) {
      const out = {}, dentro = (k) => out[k]; let i = 0; const prox = () => { while (i < ord.length && dentro(ord[i])) i++; return ord[i++]; };
      for (const v of (PAISES[p] || PAISES.BR).vagas) {
        const dar = (k) => { if (k) out[k] = { c: v.c, q: v.q }; }; let extra = 0;
        for (let n = 0; n < (v.liga || 0); n++) dar(prox());
        for (const [q, k] of [['copa', copa], ['cl', cl]]) if (v[q]) { if (k && !dentro(k)) dar(k); else if (k) extra++; }   // (sem campeão ainda: a vaga fica em aberto)
        while (extra-- > 0) dar(prox());
      }
      return out;
    }
    const CACHE_VAGAS = {};
    function vagasConf(conf, ano) {                                        // { lib: { d: [direto na fase de grupos], p: [na fase prévia] }, sul: ... }
      const key = conf + '|' + ano; if (CACHE_VAGAS[key]) return CACHE_VAGAS[key];
      const cs = CONTS_DE[conf], V = {}, usados = new Set(); for (const c of cs) V[c] = { d: [], p: [] };
      for (const p of PAISES_DE[conf]) {
        const R = resDe(p, ano - 1), M = repartir(p, R.A, R.copa || (R.ini ? R.A[0] : null), R.cl || (R.ini ? R.A[0] : null));
        for (const k in M) { V[M[k].c][M[k].q === 'p' ? 'p' : 'd'].push(k); usados.add(k); }
      }
      // os campeões do ano passado: o da Libertadores e o da Sul-Americana na Libertadores; o da Liga dos Campeões e o da Liga Europa na Liga dos Campeões; o da Conferência na Europa
      const cW = (W().cont || {}), sobeP = { lib: 'lib', sul: 'lib', cha: 'cha', eur: 'cha', con: 'eur' };
      for (const c of cs) { const k = (cW[c] || {})[ano - 1], al = sobeP[c]; if (!k || !TIME_DE[k] || V[al].d.includes(k)) continue; for (const x of cs) for (const q of ['d', 'p']) V[x][q] = V[x][q].filter((y) => y !== k); V[al].d.push(k); usados.add(k); }
      // os convidados dos outros países completam (os mais fortes na competição de cima)
      const fora = (SB.FORA || []).filter((t) => confDe(t.pais) === conf && !usados.has(t.k)).map((t) => t.k).sort(forte);
      if (MF() && conf === 'sa') { const Q = MF().VAGAS_FORA, usa = {}, fica = []; for (const k of fora) { const q = TIME_DE[k].pais; if ((usa[q] | 0) < (Q[q] || 0)) { usa[q] = (usa[q] | 0) + 1; fica.push(k); } } fora.splice(0, fora.length, ...fica); }   // (8.23.0) a Libertadores Feminina: as vagas de cada país
      const resto = PAISES_DE[conf].flatMap((p) => garantirPais(p, ano).times.A).filter((k) => !usados.has(k)).sort(forte), pega = () => fora.shift() || resto.shift();
      for (const c of cs) { const N = CONT[c].n; for (const q of ['d', 'p']) { while (V[c][q].length < N[q]) { const k = pega(); if (!k) break; V[c][q].push(k); } V[c][q] = V[c][q].slice(0, N[q]); } }
      return (CACHE_VAGAS[key] = V);
    }
    // em qual continental um clube joga na temporada `ano` (ou null)
    function contDe(k, ano) { const conf = confDe(paisDe(k)), V = vagasConf(conf, ano); for (const c of CONTS_DE[conf]) if (V[c].d.includes(k) || V[c].p.includes(k)) return c; return null; }

    // ---- AS CONTINENTAIS (8.1.14): C.plano diz o que é cada data: p1 e p2 (a fase prévia, ida e volta), g (as 6 rodadas dos grupos de 4), o1 e o2
    //   (oitavas), q1 e q2 (quartas), s1 e s2 (semifinal), f (a final). Os saves de antes não têm plano: valem as 11 datas de sempre.
    const PLANO_ANTES = ['g', 'g', 'g', 'g', 'g', 'g', 'q1', 'q2', 's1', 's2', 'f'], planoDe = (C) => (C && C.plano) || PLANO_ANTES;
    const codF = (C, fi) => planoDe(C)[fi] || 'f', ehGrupoF = (C, fi) => codF(C, fi) === 'g', ehVoltaF = (C, fi) => /2$/.test(codF(C, fi)), ehIdaF = (C, fi) => /1$/.test(codF(C, fi)), ehFinalF = (C, fi) => codF(C, fi) === 'f', ehUnicoF = (C, fi) => /^[oqsfabdxwve]$/.test(codF(C, fi));   // (8.23.0) ehUnicoF: mata-mata de jogo único (a Libertadores Feminina)
    const planoComp = (comp) => { const N = CONT[comp].n, n = N.d + N.p / 2 + (N.vem || 0); return (CONT[comp].plano ? CONT[comp].plano.slice() : null) || (N.p ? ['p1', 'p2'] : []).concat(['g', 'g', 'g', 'g', 'g', 'g'], n > 16 ? ['o1', 'o2'] : [], ['q1', 'q2', 's1', 's2', 'f']); };
    const novoJ = (c, f, extra) => Object.assign({ c, f, gc: -1, gf: -1, pen: null }, extra || {});
    function sortearGrupos(ks, r) {
      const nG = Math.max(1, Math.floor(ks.length / 4)), L = ks.slice().sort(forte), potes = [0, 1, 2, 3].map((i) => L.slice(i * nG, i * nG + nG));
      let grupos = null, melhor = Infinity;                                // (8.0.29) cada grupo pega um de cada pote; até 60 sorteios, fica o com menos times do mesmo país no grupo
      for (let tent = 0; tent < 60 && melhor > 0; tent++) {
        const G = Array.from({ length: nG }, () => []); let rep = 0;
        for (const pote of potes) {
          const livres = pote.slice().sort(() => r() - 0.5), ordem = G.map((_, i) => i).sort(() => r() - 0.5);
          for (const g of ordem) {
            let i = livres.findIndex((k) => !G[g].some((x) => paisDe(x) === paisDe(k))); if (i < 0) { i = 0; rep++; }
            G[g].push(livres.splice(i, 1)[0]);
          }
        }
        if (rep < melhor) { melhor = rep; grupos = G; }
      }
      return grupos;
    }
    // (8.23.0) a FASE DE LIGA da Liga dos Campeões Feminina: uma tabela só, com 18 times, e cada um joga 6 vezes contra adversários diferentes (3 em casa e 3 fora, sem
    //   times do mesmo país no caminho, quando dá)
    function porLiga(C, ks, r, nR) {
      let melhor = null, menos = Infinity; for (let t = 0; t < 40 && menos > 0; t++) {
        const A = ks.slice().sort(() => r() - 0.5), rods = []; let rep = 0; const casa = {};
        for (let i = 0; i < nR; i++) { const F = []; for (let q = 0; q < A.length / 2; q++) { let a = A[q], b = A[A.length - 1 - q]; if (paisDe(a) === paisDe(b)) rep++; if ((casa[a] | 0) > (casa[b] | 0) || ((casa[a] | 0) === (casa[b] | 0) && (i + q) % 2)) [a, b] = [b, a]; casa[a] = (casa[a] | 0) + 1; casa[b] = (casa[b] | 0) - 1; F.push(novoJ(a, b, { g: 0 })); } rods.push(F); A.splice(1, 0, A.pop()); }
        if (rep < menos) { menos = rep; melhor = rods; }
      }
      C.liga = true; C.grupos = [ks.slice().sort(forte)]; C.times = C.grupos[0].concat((C.times || []).filter((k) => !ks.includes(k))); for (const F of melhor) C.fases.push(F);
    }
    function porGrupos(C, ks, r) {                                         // sorteia os grupos e cria as 6 rodadas deles
      if (CONT[C.tipo] && CONT[C.tipo].liga) { porLiga(C, ks, r, C.plano.filter((x) => x === 'g').length); return; }
      C.grupos = sortearGrupos(ks, r); C.times = ks.slice().sort(forte).concat((C.times || []).filter((k) => !ks.includes(k)));
      const RODS = [[[0, 3], [1, 2]], [[2, 0], [3, 1]], [[0, 1], [2, 3]]];
      for (const vira of planoDe(C).filter((x) => x === 'g').length > 3 ? [false, true] : [false]) for (const rod of RODS) {   // (8.23.0) 3 datas de grupo: turno único
        const F = []; C.grupos.forEach((G, gi) => { for (const [a, b] of rod) F.push(novoJ(vira ? G[b] : G[a], vira ? G[a] : G[b], { g: gi })); }); C.fases.push(F);
      }
    }
    // V = { d: os que já estão na fase de grupos, p: os da fase prévia }
    function montarCont(comp, V, sem, ano) {
      const r = SB.rndDe(sem), C = { tipo: comp, cont: true, ano, sem, plano: planoComp(comp), times: [], grupos: null, fases: [], campeao: null };
      const P0 = (V.p || []).slice().sort(forte);
      if (P0.length) { C.dir = V.d.slice(); C.times = V.d.concat(P0); const m = P0.length / 2, fortes = P0.slice(0, m), fracos = P0.slice(m).sort(() => r() - 0.5); C.fases.push(fortes.map((k, i) => novoJ(fracos[i], k))); }
      else if (CONT[comp].ko) {                                           // (8.23.0) só mata-mata desde o começo (a Liga Europa Feminina): os fortes contra os fracos
        const L = V.d.slice().sort(forte), m = L.length / 2, fracos = L.slice(m).sort(() => r() - 0.5); C.times = L; C.fases.push([0, 7, 3, 4, 1, 6, 2, 5].filter((i) => i < m).map((i) => novoJ(fracos[i], L[i])));
      } else { if (CONT[comp].n.p) C.plano = C.plano.filter((x) => x[0] !== 'p'); porGrupos(C, V.d, r); }
      if (CONT[comp].sedeUnica) C.sedeUnica = 1;
      return C;
    }
    function tabelaGrupo(C, gi) {
      const L = C.grupos[gi].map((k) => ({ k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 })), de = (k) => L.find((x) => x.k === k);
      for (let f = 0; f < C.fases.length; f++) if (ehGrupoF(C, f)) for (const g of C.fases[f]) {
        if (g.g !== gi || g.gc < 0) continue; const A = de(g.c), B = de(g.f); A.j++; B.j++; A.gp += g.gc; A.gc += g.gf; B.gp += g.gf; B.gc += g.gc;
        if (g.gc > g.gf) { A.p += 3; A.v++; B.d++; } else if (g.gc < g.gf) { B.p += 3; B.v++; A.d++; } else { A.p++; B.p++; A.e++; B.e++; }
      }
      return L.sort((x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || y.v - x.v || C.times.indexOf(x.k) - C.times.indexOf(y.k));
    }
    // quem passou num duelo de ida e volta (g2 = o jogo da volta, com g2.ida = o índice da ida na fase anterior)
    function vencedorDuelo(C, fi, g2) {
      const g1 = C.fases[fi - 1][g2.ida], a = g2.gc + g1.gf, b = g2.gf + g1.gc;   // a: o mandante da volta (visitante da ida)
      if (a !== b) return a > b ? g2.c : g2.f;
      return g2.pen ? (g2.pen[0] > g2.pen[1] ? g2.c : g2.f) : g2.c;
    }
    function proxCont(C) {
      const nf = C.fases.length, F = C.fases[nf - 1], ult = codF(C, nf - 1), prox = planoDe(C)[nf]; if (!F || F.some((g) => g.gc < 0) || C.campeao) return;
      if (ult === 'f') { const g = F[0]; C.campeao = g.gc > g.gf ? g.c : g.gc < g.gf ? g.f : (g.pen && g.pen[1] > g.pen[0] ? g.f : g.c); return; }
      if (ult[1] === '1') { C.fases.push(F.map((g, i) => novoJ(g.f, g.c, { ida: i }))); return; }
      if (ult === 'p2') { const w = F.map((g) => vencedorDuelo(C, nf - 1, g)); C.perdPre = F.map((g, i) => (w[i] === g.c ? g.f : g.c)); porGrupos(C, C.dir.concat(w), SB.rndDe((C.sem || 1) + 77)); return; }
      if (ult === 'g' && C.liga) {                                         // (8.23.0) a fase de liga: do 1º ao 4º direto nas quartas; do 5º ao 12º, o playoff de ida e volta
        const t = tabelaGrupo(C, 0).map((x) => x.k); C.class = [t]; C.diretos = t.slice(0, 4); C.fases.push([4, 5, 6, 7].map((i) => novoJ(t[15 - i], t[i]))); return;
      }
      if (ult === 'r2') {                                                  // o 1º pega quem passou entre o 8º e o 9º, o 2º entre o 7º e o 10º...
        const w = F.map((g) => vencedorDuelo(C, nf - 1, g)), alto = C.diretos, baixo = [w[3], w[2], w[1], w[0]]; C.fases.push([0, 3, 1, 2].map((i) => novoJ(baixo[i], alto[i]))); return;
      }
      if (ult === 'q' || ult === 's') {                                    // jogo único
        const w = F.map((g) => (g.gc > g.gf ? g.c : g.gc < g.gf ? g.f : g.pen && g.pen[1] > g.pen[0] ? g.f : g.c)); if (w.length === 2) { w.sort(forte); C.fases.push([novoJ(w[0], w[1], { final: true })]); return; }
        const P1 = []; for (let i = 0; i < w.length; i += 2) P1.push(novoJ(w[i], w[i + 1])); C.fases.push(P1); return;
      }
      if (ult === 'g') {                                                   // os primeiros, os segundos e, se faltar, os melhores terceiros; quem fez melhor campanha pega quem fez pior
        const t = C.grupos.map((G, gi) => tabelaGrupo(C, gi)), N = prox === 'o1' ? 16 : 8, camp = (x, y) => y.p - x.p || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp; C.class = t.map((L) => L.map((x) => x.k));
        const Q = [0, 1, 2, 3].flatMap((i) => t.map((L) => L[i]).filter(Boolean).sort(camp)).slice(0, N).map((x) => x.k), gr = (k) => C.grupos.findIndex((G) => G.includes(k)), alto = Q.slice(0, N / 2), baixo = Q.slice(N / 2).reverse();
        for (let i = 0; i < alto.length; i++) if (gr(alto[i]) === gr(baixo[i])) { const j = baixo.findIndex((k, m) => gr(k) !== gr(alto[i]) && gr(baixo[i]) !== gr(alto[m])); if (j >= 0) [baixo[i], baixo[j]] = [baixo[j], baixo[i]]; }   // sem reencontro do mesmo grupo agora
        const ordem = N === 16 ? [0, 7, 3, 4, 1, 6, 2, 5] : [0, 3, 1, 2]; C.fases.push(ordem.map((i) => novoJ(baixo[i], alto[i]))); return;
      }
      const w = F.map((g) => vencedorDuelo(C, nf - 1, g));                 // o2, q2, s2: os vizinhos da chave se encontram
      if (w.length === 2) { w.sort(forte); C.fases.push([novoJ(w[0], w[1], { final: true })]); return; }
      const P0 = []; for (let i = 0; i < w.length; i += 2) P0.push(novoJ(w[i + 1], w[i])); C.fases.push(P0);
    }
    const temPrCont = (comp, C, fi) => !!window.Prorroga && window.Prorroga.tem(C.mund ? 'mc' : (CONT[comp] || CONT[C.tipo] || {}).conf, { fase: ehFinalF(C, fi) ? 'f' : '' });   // (9.10.0) C.tipo: a continental simulada inteira vem sem o nome dela
    // fecha uma fase de continental (o nosso jogo com o resultado R, se o jogador jogou)
    function fecharCont(Tm, v, nosso, R, sem) {
      const C = Tm.copas[v.comp], fi = v.fase, F = C && C.fases[fi]; if (!F) return null;
      if (C.mund) { const c = MC ? MC.fechar(C, fi, nosso, R) : null; if (c) guardarMundial(C); return c; }   // (9.4.0) os Mundiais de clubes
      for (const g of F) {
        if (g.gc >= 0) continue;
        const eNosso = nosso && (g.c === nosso || g.f === nosso);
        if (eNosso && R) { g.gc = R.gc; g.gf = R.gf; }
        else { const p = SB.simularPlacar(g.c, g.f, g.c === nosso ? sem : 1, g.f === nosso ? sem : 1); g.gc = p[0]; g.gf = p[1]; }
        const empCont = () => { if (g.final || ehUnicoF(C, fi)) return g.gc === g.gf; if (!ehVoltaF(C, fi)) return false; const g1 = C.fases[fi - 1][g.ida]; return g.gc + g1.gf === g.gf + g1.gc; };
        if (!(eNosso && R) && empCont() && temPrCont(v.comp, C, fi)) window.Prorroga.jogo(g);   // (9.10.0) a prorrogação (na Europa, sempre; na América do Sul, só na final)
        if ((g.final || ehUnicoF(C, fi)) && g.gc === g.gf) g.pen = (eNosso && R && R.pen) || SB.penaltis(g.c, g.f);
        else if (ehVoltaF(C, fi)) { const g1 = C.fases[fi - 1][g.ida]; if (g.gc + g1.gf === g.gf + g1.gc) g.pen = (eNosso && R && R.pen) || SB.penaltis(g.c, g.f); }
      }
      if (fi === C.fases.length - 1) proxCont(C);
      if (codF(C, fi) === 'p2' && C.perdPre && nosso && C.perdPre.includes(nosso)) try { cairDeComp(Tm, v, C); } catch (e) { console.warn('[Mundo] a continental de baixo:', e); }
      return C.campeao || null;
    }
    // (8.1.14) caiu na fase prévia: vai para a fase de grupos da competição de baixo (da Libertadores para a Sul-Americana, da Liga dos Campeões para a Europa)
    function cairDeComp(Tm, v, C) {
      const conf = CONT[v.comp].conf, cs = CONTS_DE[conf], baixo = cs[cs.indexOf(v.comp) + 1]; if (!baixo || Tm.copas[baixo]) return;
      const V = vagasConf(conf, C.ano); Tm.copas[baixo] = montarCont(baixo, { d: V[baixo].d.concat(C.perdPre), p: [] }, SB.semDe('cont|' + baixo + '|' + C.ano), C.ano);
      Tm.vagas = ordenar(Tm.vagas.concat(vagasCont(Tm.pais || 'BR', Tm.j1, baixo, Tm.copas[baixo]).filter((x) => x.dia > v.dia)));
    }
    // o NOME da fase de uma continental
    const FASE_CONT = { l: X('Fase de liga', 'League phase', 'Fase de liga', 'Fase campionato', 'Phase de ligue'), r: X('Playoffs', 'Play-offs', 'Playoffs', 'Playoff', 'Barrages'),   // (8.23.0)
      g: X('Fase de grupos', 'Group stage', 'Fase de grupos', 'Fase a gironi', 'Phase de groupes'), p: X('Fase prévia', 'Qualifying round', 'Fase previa', 'Turno preliminare', 'Tour préliminaire'), o: X('Oitavas de final', 'Round of 16', 'Octavos de final', 'Ottavi di finale', 'Huitièmes de finale'), q: X('Quartas de final', 'Quarter-finals', 'Cuartos de final', 'Quarti di finale', 'Quarts de finale'),
      s: X('Semifinal', 'Semi-final', 'Semifinal', 'Semifinale', 'Demi-finale'), f: X('Final', 'Final', 'Final', 'Finale', 'Finale') }, IDA = X('ida', 'first leg', 'ida', 'andata', 'aller'), VOLTA = X('volta', 'second leg', 'vuelta', 'ritorno', 'retour');
    function nomeFaseCont(fi, C, k) { const c = codF(C, fi); if (C && C.mund && MCL) { if (MCL.FASE[c]) return T(MCL.FASE[c]); const g = k && c === 'f' && C.fases[fi] && C.fases[fi].find((x) => x.c === k || x.f === k); if (g && g.t3) return T(MCL.FASE.t3); } if (c === 'g') return T(C && C.liga ? FASE_CONT.l : FASE_CONT.g) + ' · ' + (fi - planoDe(C).indexOf('g') + 1) + '/' + planoDe(C).filter((x) => x === 'g').length; return T(FASE_CONT[c[0]]) + (c.length > 1 ? ' · ' + T(c[1] === '1' ? IDA : VOLTA) : ''); }
    // o nome da fase dos playoffs do fim da temporada (o do jogo do clube k, se ele joga nessa data)
    function nomeFaseAcesso(O, fi, k) {
      const F = O.fases[fi] || [], g = F.find((x) => k && (x.c === k || x.f === k)) || F[0]; if (!g) return T(TX.playoffs);
      const j = jogoAcesso(O, g); return T(TX['po_' + j.n]) + (g.t ? ' · ' + T(g.t === 1 ? IDA : VOLTA) : '');
    }
    // uma continental inteira num instante (as que o jogador não joga: o campeão fica registrado)
    function simularContInteira(C) { let n = 0; while (!C.campeao && n++ < 18) { const fi = C.fases.findIndex((F) => F.some((g) => g.gc < 0)); if (fi < 0) break; fecharCont({ copas: { x: C } }, { comp: 'x', fase: fi }, null, null, 1); } return C.campeao; }   // (8.0.29) fecha sempre a 1ª fase que ainda tem jogo sem placar (os grupos inteiros)

    // ---- O CALENDÁRIO de um país (as vagas da temporada: liga e copas nas quintas e sábados; a continental às terças)
    const METADE = { ano: [[27, 149], [180, 329]], eu: [[30, 149], [180, 329]] }, METADE_F = { ano: [[34, 149], [180, 329]], eu: [[30, 149], [211, 329]] };   // (9.4.0) no feminino, janeiro é da Intercontinental e do Mundial de clubes
    const DIAS_CONT = { sa: { p: [40, 47], g: [60, 74, 88, 102, 116, 130], o: [188, 202], q: [223, 237], s: [258, 272], f: [310] }, eu: { p: [37, 44], g: [65, 79, 93, 107, 121, 135], o: [209, 216], q: [237, 251], s: [275, 289], f: [322] } };   // (8.0.29) a final europeia até o fim de maio (antes das férias e da janela)
    // nCopas = [[comp, fases], ...] · nPO: as datas dos playoffs, as últimas da temporada
    function calendario(p, j1, nR, nCopas, nPO) {
      if (!Array.isArray(nCopas)) nCopas = [['cn', nCopas]];
      const nC = nCopas.reduce((s, x) => s + x[1], 0), MET = (MF() ? METADE_F : METADE)[calDe(p)], N = nR + nC, n1 = Math.min(33, Math.ceil(N / 2)), dias = []; let fim = [];
      MET.forEach(([a, b], mi) => {
        let cand = []; for (let d = j1 + a; d <= j1 + b; d++) if ([3, 5].includes(SB.semanaDe(d))) cand.push(d);
        if (mi === 1 && nPO) { fim = cand.slice(-nPO); cand = cand.slice(0, -nPO); }
        const q = mi === 0 ? n1 : N - n1; for (let i = 0; i < q; i++) dias.push(cand[Math.round(i * (cand.length - 1) / Math.max(1, q - 1))]);
      });
      const pos = new Map(); nCopas.forEach(([c, n], ci) => { for (let f = 0; f < n; f++) { let i = Math.round((f + 0.6 - ci * 0.35) * N / (n + 0.4)); i = clampN(i, 0, N - 1); while (pos.has(i)) i = (i + 1) % N; pos.set(i, [c, f]); } });
      const dasCopas = {}; for (const [i, [c]] of [...pos.entries()].sort((a, b) => a[0] - b[0])) { dasCopas[c] = dasCopas[c] || 0; pos.set(i, [c, dasCopas[c]++]); }   // (as fases sempre em ordem)
      let rod = 0; const hor = (i) => SB.HORAS_JOGO[(i * 3 + Math.floor(i / 5)) % SB.HORAS_JOGO.length];
      return dias.map((dia, i) => { const c = pos.get(i); return c ? { dia, h: hor(i), comp: c[0], fase: c[1], feito: false } : { dia, h: hor(i), comp: 'liga', r: rod++, feito: false }; })
        .concat(fim.map((dia, i) => ({ dia, h: i % 2 ? 19 : 16, comp: 'acs', fase: i, feito: false })));
    }
    function vagasCont(p, j1, comp, C) {
      const D = Object.assign({}, DIAS_CONT[confDe(p)], MF() ? MF().DIAS_CONT[confDe(p)] : null), n = {}; if (!D.r) D.r = D.o;   // (8.23.0)
       return planoDe(C).map((cod, fase) => { const c = cod[0], i = (n[c] = n[c] == null ? 0 : n[c] + 1); let d = j1 + D[c][i]; while (SB.semanaDe(d) !== 1) d++; return { dia: d, h: c === 'f' ? 17 : fase % 2 ? 19.5 : 21.5, comp, fase, feito: false }; });
    }
    const ordenar = (V) => V.sort((a, b) => a.dia - b.dia || a.h - b.h);
    // a continental do nosso time (se ele classificou): entra em T.copas e nas vagas
    const semPre = (comp, conf, ano) => {                                  // os que caíram na fase prévia da competição de cima (quando ninguém a viu: o mesmo sorteio sempre)
      const cs = CONTS_DE[conf], i = cs.indexOf(comp), N = CONT[comp].n; if (i < 1 || !N.vem) return [];
      const cima = cs[i - 1], V = vagasConf(conf, ano)[cima], P0 = V.p.slice().sort(forte), m = P0.length / 2, r = SB.rndDe(SB.semDe('pre|' + cima + '|' + ano)); return P0.slice(0, m).map((k, q) => (r() < 0.68 ? P0[P0.length - 1 - q] : k));
    };
    function montarContDe(comp, conf, ano, perd) { const V = vagasConf(conf, ano)[comp]; return montarCont(comp, { d: V.d.concat(perd || semPre(comp, conf, ano)), p: V.p }, SB.semDe('cont|' + comp + '|' + ano), ano); }
    function adicionarCont(Tm) {
      try {
        anoT(Tm); const p = Tm.pais || 'BR', comp = contDe(Tm.nosso, Tm.ano); if (comp && !Tm.copas[comp]) {
          Tm.copas[comp] = montarContDe(comp, confDe(p), Tm.ano);
          Tm.vagas = ordenar(Tm.vagas.concat(vagasCont(p, Tm.j1, comp, Tm.copas[comp])));
        }
      } catch (e) { console.warn('[Mundo] continental:', e); }
      return adicionarMundiais(Tm);
    }
    // ============================================================================================ (9.4.0, pedido do Herick) OS MUNDIAIS DE CLUBES NO SAVE
    //   MC = o motor do mundialClubes.js com o que este save sabe. Ano de um título = o ano em que a final foi jogada: a Libertadores da temporada `ano` é o título de
    //   `ano`; a Liga dos Campeões da temporada `ano` (de agosto a maio) é o título de `ano + 1`. passou(): a final já foi jogada?
    const MCL = (typeof window !== 'undefined' && window.MundialClubes) || null, compDe = (conf) => (conf === 'eu' ? 'cha' : 'lib'), anoComp = (conf, y) => (conf === 'eu' ? y - 1 : y);
    const FIM_CONT = { sa: 320, eu: 150, as: 150, af: 150, na: 155, oc: 145 };   // o dia do ano em que o campeão de cada continente já é conhecido
    const passou = (conf, y) => { const h = SB.hoje(), a = SB.anoDo(h); return y < a || (y === a && h - SB.jan1Do(h) >= FIM_CONT[conf]); };
    const MC = !MCL || !SB.hoje ? null : MCL.criar({ TIME_DE, fem: () => !!MF(), sem: () => { const w = W(); return (w.semM = w.semM || 1 + Math.floor(Math.random() * 1e9)); }, paisDe, confDe, forca: SB.forcaNum, placar: (a, b) => SB.simularPlacar(a, b, 1, 1), pen: (a, b) => SB.penaltis(a, b), passou,
      titulo: (conf, y) => {
        const c = compDe(conf), ano = anoComp(conf, y), w = W(), Ta = SB.temp ? SB.temp() : null; if (Ta && Ta.ano === ano && Ta.copas && Ta.copas[c] && Ta.copas[c].cont) return Ta.copas[c].campeao || null;   // a que ele está jogando
        const k = (w.cont[c] || {})[ano]; if (k) return k; if (MCL.REAIS[MF() ? 'F' : 'M'][conf][y]) return null;   // (antes do save: o que aconteceu de verdade)
        const R = contAno(c, ano); return R ? R.c : null;
      },
      pontos: (conf, y) => (((W().rkC || {})[conf] || {})[y]) || null,
      clubes: (conf) => PAISES_DE[conf].flatMap((p) => { const e = W().paises[p]; return (e && e.times ? e.times : divisoesPadrao(p)).A; }).concat((SB.FORA || []).filter((t) => confDe(t.pais) === conf).map((t) => t.k)),
      liga: (p, y) => { if (!PAISES[p]) return null; const R = resDe(p, confDe(p) === 'eu' ? y - 1 : y); return R ? R.A : null; } });
    // o resultado de uma edição: { c (campeão), v (vice), s (sede) } em W.munR[comp][ano]
    function guardarMundial(C) { const w = W(), R = (w.munR = w.munR || {}), r = (R[C.tipo] = R[C.tipo] || {}); if (!C.campeao) return; r[C.ano] = { c: C.campeao, v: C.vice || null, s: C.sede }; for (const y of Object.keys(r)) if (+y < C.ano - 14) delete r[y]; }
    // as edições que caem na temporada Tm (do dia j1 - 30 ao j1 + 330). O que já passou antes de hoje é simulado; uma edição que já acabou não entra (fica só o resultado)
    function adicionarMundiais(Tm) {
      if (!MC || !Tm || Tm.j1 == null) return Tm; Tm.mund = 1;
      try {
        anoT(Tm);
        const fem = !!MF(), g = fem ? 'F' : 'M', p = Tm.pais || 'BR', jan = confDe(p) === 'eu' ? Tm.j1 - 180 : Tm.j1, h = SB.hoje(), w = W();
        for (const comp of ['ic', 'mc']) {
          if (Tm.copas[comp]) continue; const D = MCL.DIAS[comp + g], H = MCL.HORAS[comp + g], ini = comp === 'ic' && !fem ? 2 : 0;   // (na masculina, as duas primeiras datas são antes: a que vale é a de dezembro)
          for (const y of [Tm.ano - 1, Tm.ano, Tm.ano + 1]) {
            const j0 = jan + (y - Tm.ano) * 360, d0 = j0 + D[comp === 'ic' && fem ? 2 : ini]; if (d0 < Tm.j1 - 30 || d0 >= Tm.j1 + 330) continue;
            if (comp === 'mc' ? !MCL.ehAno(y, fem) : !MCL.temInter(y, fem)) continue; if (((w.munR || {})[comp] || {})[y] || j0 + D[D.length - 1] < h) continue;
            const C = comp === 'ic' ? MC.novaInter(y) : MC.novoMundial(y), nD = C.plano.map((_, i) => j0 + D[i]); let i0 = nD.findIndex((d) => d >= h); if (i0 < 0) i0 = nD.length;
            if (i0) MC.atePrimeira(C, i0); Tm.copas[comp] = C;
            Tm.vagas = ordenar(Tm.vagas.concat(nD.map((dia, fase) => ({ dia, h: H[fase], comp, fase, feito: false })).slice(i0)));
          }
        }
      } catch (e) { console.warn('[Mundo] Mundial de clubes:', e); }
      return Tm;
    }
    // ele trocou de clube com uma edição em andamento: ela segue na temporada nova, do jeito que estava (uma que já acabou só vai junto se for do período da temporada nova)
    function levarMundiais(T0, T1) {
      if (!T0 || !T1 || !T0.copas) return T1;
      for (const comp of ['ic', 'mc']) { const C = T0.copas[comp]; if (!C) continue; const V0 = T0.vagas.filter((v) => v.comp === comp); const fimV = V0.length ? V0[V0.length - 1].dia : 0; if (C.campeao ? fimV < T1.j1 - 30 : fimV >= T1.j1 + 330) continue; T1.copas[comp] = C; T1.vagas = ordenar(T1.vagas.filter((v) => v.comp !== comp).concat(V0)); }
      T1.fechadas = 0; while (T1.fechadas < T1.vagas.length && T1.vagas[T1.fechadas].feito) T1.fechadas++; return T1;
    }
    const ehMund = (v) => !!v && (v.comp === 'ic' || v.comp === 'mc');
    // o clube k ainda tem jogo de Mundial para fazer nesta temporada, até o dia `ate`? (as férias e a janela de transferências esperam). Devolve o último dia possível ou 0
    function mundialPendente(Tm, k, ate) { let u = 0; if (!Tm || !MC) return 0; for (const comp of ['ic', 'mc']) { const C = Tm.copas && Tm.copas[comp]; if (!C || !MC.vivo(C, k)) continue; for (const v of Tm.vagas) if (v.comp === comp && !v.feito && (ate == null || v.dia <= ate)) u = Math.max(u, v.dia); } return u; }
    // a cidade e o estádio de um jogo em sede neutra: { k (o clube dono do estádio), m (o modelo), pais } ou null (jogo na casa de um dos dois)
    const CASAS_M = {}; function casaMundial(C, fase, g, modelo) {
      if (!MC || !C || !C.mund || 'abwv'.includes(MC.cod(C, fase))) return null; const ch = C.sede + '|' + (MF() ? 1 : 0), L = CASAS_M[ch] = CASAS_M[ch] || MC.estadios(C.sede, modelo, PAISES[C.sede] ? divisoesPadrao(C.sede).A : null), x = MC.estadioDe(C, fase, g, L); return x ? { k: x.k, m: x.m, pais: C.sede } : null;
    }
    // ---- A COPA NACIONAL de um país de fora (32 times: a 1ª e os mais fortes da 2ª; mata-mata de jogo único) e a COPA DA LIGA (n times)
    function montarCopaPais(p, nosso, sem, times, tipo, n) {
      n = n || 32; const r = SB.rndDe(sem), A = times.A.slice().sort(forte), B = times.B.slice().sort(forte); let ks = A.concat(B).slice(0, n);
      if (ks.length < n) ks = ks.concat((times.C || []).filter((k) => !ks.includes(k)).sort(forte), Object.keys(TIME_DE).filter((k) => { const t = TIME_DE[k]; return !t.pequeno && !t.gerado && !t.selecao && !t.convidado && paisDe(k) === p && !ks.includes(k) && !(times.C || []).includes(k); }).sort(forte)).slice(0, n);   // (8.23.0) ligas menores: a copa abre para a 3ª e para quem está fora das divisões
      if (!ks.includes(nosso)) { ks.pop(); ks.push(nosso); }
      ks.sort(forte);
      const fortes = [], fracos = []; for (let i = 0; i < n / 2; i++) { fortes.push(i); fracos.push(n - 1 - i); } fortes.sort(() => r() - 0.5); fracos.sort(() => r() - 0.5);
      return { tipo: tipo || 'cn', pais: p, times: ks, fases: [fortes.map((a, i) => ({ c: ks[a], f: ks[fracos[i]], gc: -1, gf: -1, pen: null }))], campeao: null };
    }
    // ---- A TEMPORADA de um país de fora (no formato do serieb.js: times, ligaA, liga, copas, vagas)
    function tabela(sem, n, turno) { const R = SB.tabelaLiga(sem, n); return turno === 1 ? R.slice(0, R.length / 2) : R; }
    function tabelaZonas(sem, n) { const m = n / 2, a = SB.tabelaLiga(sem, m), b = SB.tabelaLiga(sem + 5, m); return a.map((R, i) => R.concat(b[i].map(([c, f]) => [c + m, f + m, -1, -1]))); }   // (8.1.14) as duas zonas da 2ª argentina: cada uma joga entre ela
    function novaTemporadaPais(p, nosso, j1, n, times, ano) {
      const P0 = PAISES[p], sem = SB.semDe('tp|' + p + '|' + nosso + '|' + n + '|' + j1);
      times = normalizar(p, { A: times.A.slice(), B: times.B.slice(), C: (times.C || []).slice() }, nosso);
      if (P0.zonasB) { const r = SB.rndDe(sem + 9), L = times.B.slice().sort(forte), za = [], zb = []; for (let i = 0; i < L.length; i += 2) { const q = r() < 0.5; za.push(L[i + (q ? 0 : 1)]); zb.push(L[i + (q ? 1 : 0)]); } times.B = za.concat(zb); }   // o sorteio das zonas, com as forças divididas
      const Tm = { n, v: 3, v27: 1, pais: p, ano, j1, nosso, times, divNosso: times.A.includes(nosso) ? 'A' : 'B',
        ligaA: tabela(sem + 3, times.A.length, P0.turno), liga: P0.zonasB ? tabelaZonas(sem, times.B.length) : tabela(sem, times.B.length, P0.turnoB || 2), copas: { cn: montarCopaPais(p, nosso, sem + 1, times) }, fechadas: 0, est: {}, estA: {} };
      if (P0.zonasB) Tm.zB = 2; if (P0.tit) Tm.tit = P0.tit.n;             // (8.23.0) tit: o título sai no mata-mata (campeaoDiv, no serieb.js)
      const cps = [['cn', 5]]; if (P0.copaLiga) { Tm.copas.cl = montarCopaPais(p, nosso, sem + 2, times, 'cl', P0.nCL); cps.push(['cl', Math.round(Math.log2(P0.nCL))]); }
      Tm.nRod = Math.max(Tm.ligaA.length, Tm.liga.length);                // (8.1.14) as divisões podem ter números diferentes de rodadas: a menor joga em algumas das datas (rodDe, no serieb.js)
      Tm.vagas = calendario(p, j1, Tm.nRod, cps, REGRA(p).datas);
      return adicionarCont(Tm);
    }
    // (8.23.0) a temporada do BRASIL no futebol feminino (o serieb.js chama no lugar da novaTemporada dele): A1 e A2 em turno único, o mata-mata do título e o do acesso, a
    //   Copa do Brasil Feminina, o Estadual Feminino e a Libertadores Feminina
    function temporadaBRFem(Tm) {
      const P0 = PAISES.BR, sem = SB.semDe('tf|' + Tm.nosso + '|' + Tm.n + '|' + Tm.j1); Tm.fem = 1; Tm.tit = P0.tit.n;
      Tm.ligaA = tabela(sem + 3, Tm.times.A.length, P0.turno); Tm.liga = tabela(sem, Tm.times.B.length, P0.turnoB); Tm.nRod = Math.max(Tm.ligaA.length, Tm.liga.length);
      Tm.vagas = calendario('BR', Tm.j1, Tm.nRod, [['cdb', 5], ['est', 2]], REGRA('BR').datas); return Tm;
    }
    // o j1 (1º dia do ano da temporada) e o ano da temporada de um país num dia: a de agora ou, entre temporadas, a próxima
    function temporadaNoDia(p, dia) {
      const jan1 = SB.jan1Do(dia), mes = SB.mesDo(dia), ano = SB.anoDo(dia);
      if (calDe(p) === 'eu') { if (mes >= 6) return { j1: jan1 + 180, ano }; return { j1: jan1 - 180, ano: ano - 1 }; }
      if (mes === 12) return { j1: jan1 + 360, ano: ano + 1 };
      return { j1: jan1, ano };
    }
    // (8.1.14) a liga acabou: monta os playoffs (o serieb.js chama depois de fechar a última rodada). Sem datas para eles (save de antes): resolve na hora
    function abrirAcesso(Tm) {
      if (Tm.copas.acs) return Tm.copas.acs; anoT(Tm); const p = Tm.pais || 'BR', clA = SB.classificacao(Tm, 'A'), clB = SB.classificacao(Tm, 'B');
      return (Tm.copas.acs = montarAcesso(p, { A: clA.map((x) => x.k), B: clB.map((x) => x.k), ptsB: clB.map((x) => x.p), C: Tm.times.C, caiA: caemDaA(p, Tm.ano, clA), nosso: Tm.nosso }));
    }
    const ligaAcabou = (Tm) => !Tm.vagas.some((v) => v.comp === 'liga' && !v.feito);
    // quem sobe e quem cai no fim da temporada Tm: { A, B, C, sobem, caem, caemC, voltamC }
    function decidir(Tm) {
      const p = Tm.pais || 'BR', ordA = SB.classificacao(Tm, 'A').map((x) => x.k), ordB = SB.classificacao(Tm, 'B').map((x) => x.k); let d;
      if (!Tm.v27) {                                                       // a temporada começou antes da 8.1.14: a regra que ela mostrava (os primeiros sobem e os últimos caem)
        const n = ({ BR: 4, AR: 2, CO: 2, CL: 2, BO: 2 })[p] || 3, caem = ordA.slice(-n), sobem = ordB.slice(0, n), C = (Tm.times.C || []).slice(), caemC = p === 'BR' ? ordB.slice(-4) : [], voltamC = p === 'BR' ? C : [];
        d = { A: ordA.filter((k) => !caem.includes(k)).concat(sobem), B: ordB.filter((k) => !sobem.includes(k) && !caemC.includes(k)).concat(caem, voltamC), C: p === 'BR' ? caemC : C, sobem, caem, caemC, voltamC };
      } else d = proxDivisoes(p, ordA, ordB, acessoInteiro(abrirAcesso(Tm)));
      if (Tm.tit && Tm.copas.acs) { const oT = ordemComTitulo(ordA, Tm.copas.acs); ordA.splice(0, ordA.length, ...oT); }   // (8.23.0)
      if (p !== 'BR') { const N = normalizar(p, d, Tm.nosso); d = Object.assign({}, d, N); }
      return Object.assign(d, { ordA, ordB });
    }
    // fecha as vagas que já passaram SEM o jogador (ele ainda não estava lá): simula tudo, sem "faltou"
    function fecharSemNos(Tm, v) {
      if (v.comp === 'liga') { for (const div of ['A', 'B']) if (Tm.times[div] && Tm.times[div].length) SB.simularRodada(Tm, div, v.r); }
      else if (v.comp === 'acs') fecharAcesso(abrirAcesso(Tm), v.fase, null, null, 1);
      else { const C = Tm.copas[v.comp]; if (!C) return; if (C.cont) fecharCont(Tm, v, null, null, 1); else { const F = C.fases[v.fase]; if (F) { for (const g of F) { if (g.gc >= 0) continue; const s = SB.simularPlacar(g.c, g.f, 1, 1); g.gc = s[0]; g.gf = s[1]; if (g.gc === g.gf && SB.temProrroga && SB.temProrroga(Tm, v)) window.Prorroga.jogo(g); if (g.gc === g.gf) g.pen = SB.penaltis(g.c, g.f); } SB.proximaFase(C); } } }
      v.feito = true;
    }
    function preSimular(Tm, ateH) {
      for (let i = Tm.fechadas | 0; i < Tm.vagas.length; i++) { const v = Tm.vagas[i]; if (SB.hAbs(v.dia, v.h) + 3 > ateH) break; if (!v.feito) fecharSemNos(Tm, v); Tm.fechadas = i + 1; }
      return Tm;
    }
    // o que fica guardado da temporada: os pontos da 1ª (para a média) e o campeão da copa da liga
    const extrasRes = (Tm) => { const p = Tm.pais || 'BR', cl = SB.classificacao(Tm, 'A'); return { pt: ptsDe(p, cl), nj: cl[0] ? cl[0].j : 0, cl: (Tm.copas.cl && Tm.copas.cl.campeao) || undefined }; };
    // o jogador SAI do país no meio da temporada: o resto dela é simulado e o resultado fica no mundo (sem as partidas dele)
    function sairDoPais(Tm, hojeH) {
      try {
        anoT(Tm); const p = Tm.pais || 'BR';
        if (!Tm.vagas.some((v) => v.feito && !ehMund(v))) { const e = entrada(p, Tm.ano); if (e.ano <= Tm.ano) { e.times = { A: Tm.times.A.slice(), B: Tm.times.B.slice(), C: (Tm.times.C || []).slice() }; e.ano = Tm.ano; } return; }
        if (Tm.fechadas >= Tm.vagas.length && (W().paises[p] || {}).ano > Tm.ano) return;   // (a virada já guardou)
        for (const v of Tm.vagas) if (!v.feito && !ehMund(v)) fecharSemNos(Tm, v); Tm.fechadas = Tm.vagas.length;   // (9.4.0) um Mundial de clubes não acaba: ele segue com o jogador na temporada nova (levarMundiais)
        const d = decidir(Tm), cn = Tm.copas.cn || Tm.copas.cdb;
        registrarResultado(Tm, d.ordA, d.ordB, cn ? cn.campeao : null, d, extrasRes(Tm)); guardarCont(Tm);   // (8.5.2) as continentais também ficam guardadas quando ele sai do país no meio
        void hojeH;
      } catch (e) { console.warn('[Mundo] sair do país:', e); }
    }
    // o jogador CHEGA num clube de outro país: a temporada de lá (a de agora, com o que já passou simulado, ou a próxima)
    function temporadaAoChegar(k, n, hoje, hojeH) {
      const p = paisDe(k), { j1, ano } = temporadaNoDia(p, hoje), e = garantirPais(p, ano), times = e.times;
      if (!times.A.includes(k) && !times.B.includes(k)) { const i = times.B.length - 1, sai = times.B[i]; times.B[i] = k; times.C = (times.C || []).map((x) => (x === k ? sai : x)); }   // (não deveria acontecer: proposta de um reserva)
      let Tm;
      if (p === 'BR') { Tm = SB.novaTemporada(k, j1, n, { A: times.A.slice(), B: times.B.slice(), C: (times.C || []).slice() }); Tm.pais = 'BR'; Tm.ano = ano; adicionarCont(Tm); }
      else Tm = novaTemporadaPais(p, k, j1, n, times, ano);
      return preSimular(levarMundiais(SB.temp ? SB.temp() : null, Tm), hojeH);   // (9.4.0) um Mundial de clubes em andamento continua o mesmo
    }
    // a virada de uma temporada de fora (o serieb.js chama no lugar do virarTemporada do Brasil)
    function virarPais(Tm) {
      const p = Tm.pais, d = decidir(Tm), cn = Tm.copas.cn;
      registrarResultado(Tm, d.ordA, d.ordB, cn ? cn.campeao : null, d, extrasRes(Tm));
      guardarCont(Tm);
      const pos = SB.classificacao(Tm, Tm.divNosso).findIndex((x) => x.k === Tm.nosso) + 1;
      return { times: { A: d.A, B: d.B, C: d.C }, resumo: { n: Tm.n, pais: p, nosso: Tm.nosso, campA: d.ordA[0], campB: d.ordB[0], sobem: d.sobem, caem: d.caem, caemC: d.caemC, voltamC: d.voltamC, div: Tm.divNosso, pos, nossoCaiuC: d.caemC.includes(Tm.nosso),
        copas: Object.assign({ cn: cn ? cn.campeao : null, cl: Tm.copas.cl ? Tm.copas.cl.campeao : undefined }, ...Object.keys(CONT).map((c) => ({ [c]: Tm.copas[c] ? Tm.copas[c].campeao : undefined }))) } };
    }

    // os campeões continentais da temporada (a que o nosso jogou, de verdade; as outras da mesma confederação, simuladas num instante)
    function guardarCont(Tm) {
      try {
        const ano = anoT(Tm), conf = confDe(Tm.pais || 'BR'), w = W(); let perd = null;
        for (const c of CONTS_DE[conf]) {
          if (!Tm.copas[c] && w.cont[c] && w.cont[c][ano] && w.contR && w.contR[c] && w.contR[c][ano]) continue;   // (9.4.0) alguém já viu o campeão deste ano (o Mundial de clubes): ele não muda
          const C = Tm.copas[c] || montarContDe(c, conf, ano, perd || undefined); if (!C) continue;
          const camp = C.campeao || simularContInteira(C); perd = C.perdPre || null; if (camp) (w.cont[c] = w.cont[c] || {})[ano] = camp; guardarResumo(c, ano, C);
          for (const y of Object.keys(w.cont[c] || {})) if (+y < ano - 10) delete w.cont[c][y];
        }
        for (const k of Object.keys(CACHE_VAGAS)) delete CACHE_VAGAS[k];
      } catch (e) { console.warn('[Mundo] campeões continentais:', e); }
    }
    // ---- (8.5.2, pedido do Herick: "tem que ver da Champions, qual time foi campeão, quem foi o artilheiro, quem foi o melhor jogador") o resumo de cada
    //   continental: o campeão, o vice e as 10 melhores campanhas individuais ([clube, nome, gols, assistências, jogos, soma das notas]). Quem usa: melhorMundo.js.
    //   contAno(comp, ano): o que está guardado ou, se ninguém simulou ainda (a confederação em que ele não joga, um save de antes), simula agora e guarda.
    const LINHA_EST = (E, n) => Object.entries(E || {}).map(([key, e]) => { const i = key.indexOf('|'); return [key.slice(0, i), key.slice(i + 1), e[0] | 0, e[1] | 0, e[2] | 0, Math.round((e[3] || 0) * 10) / 10].concat(e.length > 4 ? [e[4] | 0, e[5] | 0, e[6] | 0] : []); }).map((x) => [x, (x.length > 6 && x[4] ? (x[6] * 0.9 + x[8] * 0.05) * 0.5 : 0) + x[2] + x[3] * 0.5 + (x[4] ? (x[5] / x[4] - 6) * Math.min(x[4], 13) * 0.6 : 0)]).sort((a, b) => b[1] - a[1]).map((x) => x[0]).filter((x, i) => i < n || x[1] === '__voce');
    // (8.14.0) o melhor goleiro de uma estatística: [clube, nome, jogos sem sofrer gol, defesas, jogos] (as linhas de goleiro têm 7 números, ver marcarJogo no serieb.js)
    const melhorGk = (E) => { const x = SB.goleirosDe ? SB.goleirosDe(E, null, 1)[0] : null; return x ? [x.k, x.n, x.sg, x.df, x.j] : null; };
    // os números de quem jogou uma continental simulada: só os clubes que chegaram às quartas, em cima dos placares que saíram
    function estDaCont(C) {
      if (C.est && Object.keys(C.est).some((k) => !k.endsWith('|__voce'))) return C.est; const E = Object.assign({}, C.est || {}), fim = new Set(); for (const F of C.fases) if (F.length <= 4) for (const g of F) { fim.add(g.c); fim.add(g.f); }
      for (const F of C.fases) for (const g of F) { if (g.gc < 0) continue; try { if (fim.has(g.c)) SB.marcarJogo(E, g.c, g.gc, g.gf); if (fim.has(g.f)) SB.marcarJogo(E, g.f, g.gf, g.gc); } catch (e) { /* clube sem elenco simulado */ } }
      return E;
    }
    function guardarResumo(c, ano, C) {
      const w = W(), R = (w.contR = w.contR || {}), F = C.fases[C.fases.length - 1], g = F && F.length === 1 ? F[0] : null; if (!C.campeao) return;
      if (MC && (c === 'lib' || c === 'cha')) { const cf = c === 'cha' ? 'eu' : 'sa', K = (w.rkC = w.rkC || {}), y = cf === 'eu' ? ano + 1 : ano; (K[cf] = K[cf] || {})[y] = MC.pontosDaCont(C, codF); for (const z of Object.keys(K[cf])) if (+z < y - 5) delete K[cf][z]; }   // (9.4.0) o ranking do Mundial de clubes
      const Ec = estDaCont(C); (R[c] = R[c] || {})[ano] = { c: C.campeao, v: g ? (g.c === C.campeao ? g.f : g.c) : null, e: LINHA_EST(Ec, 10), gk: melhorGk(Ec) };   /* (8.14.0) gk: o melhor goleiro da competição */ for (const y of Object.keys(R[c])) if (+y < ano - 2) delete R[c][y];
    }
    function contAno(comp, ano) {
      const w = W(), ja = w.contR && w.contR[comp] && w.contR[comp][ano]; if (ja) return ja;
      const conf = CONTS_DE.eu.includes(comp) ? 'eu' : 'sa'; let perd = null;
      try {
        for (const c of CONTS_DE[conf]) {
          if (w.contR && w.contR[c] && w.contR[c][ano]) continue; const C = montarContDe(c, conf, ano, perd || undefined); if (!C) continue; simularContInteira(C); perd = C.perdPre || null; if (!C.campeao) continue;
          const real = (w.cont && w.cont[c] || {})[ano]; if (real && real !== C.campeao) { const f = C.fases[C.fases.length - 1][0]; C.campeao = real; if (f) f.c = real; } else { w.cont = w.cont || {}; (w.cont[c] = w.cont[c] || {})[ano] = C.campeao; }   // (o campeão que o jogo já contou vale)
          guardarResumo(c, ano, C);
        }
        for (const k of Object.keys(CACHE_VAGAS)) delete CACHE_VAGAS[k];
      } catch (e) { console.warn('[Mundo] continental do ano:', e); }
      return (w.contR && w.contR[comp] && w.contR[comp][ano]) || null;
    }
    // ---- (8.1.14) AS ZONAS DA TABELA: o que a posição de cada time dá. cl = a classificação ([{ k, p, j }], na ordem); o = { pais, div, ano, copa, clg (os campeões já
    //   decididos, se já tem) }. Devolve [{ z, t }] por linha: z = a cor (as classes do CSS) e t = o texto da legenda.
    function zonas(cl, o) {
      const p = o.pais || 'BR', G = REGRA(p), n = cl.length, out = cl.map(() => null), poe = (i, z, t) => { if (i >= 0 && i < n && !out[i]) out[i] = { z, t }; };
      if (o.div === 'A') {
        const cai = caemDaA(p, o.ano || 0, cl), M = repartir(p, cl.map((x) => x.k), o.copa, o.clg), cs = CONTS_DE[confDe(p)];
        cl.forEach((x, i) => { if (cai.includes(x.k)) poe(i, 'cai', TX.z_cai); });
        if (G.poA) poe(n - G.poA, 'out', TX.z_out);
        if (PAISES[p].tit) { for (let i = 0; i < PAISES[p].tit.n; i++) poe(i, 'po', TX.z_tit); return out; }   // (8.23.0) quem vai ao mata-mata do título (a vaga continental sai dele)
        cl.forEach((x, i) => { const v = M[x.k]; if (v) poe(i, v.q === 'p' ? 'pre' : 'c' + (cs.indexOf(v.c) + 1), v.q === 'p' ? TX['pre_' + v.c] : CONT[v.c].nome); });
        return out;
      }
      const filial = (k) => { const f = TIME_DE[k] && TIME_DE[k].filial; return !!f && (o.A || []).includes(f); }; let q = 0;
      if (PAISES[p].zonasB) { cl.forEach((x, i) => { const l = Math.floor(i / 2) + 1, u = n / 2; if (l === 1) poe(i, 'sobe', TX.z_final); else if (l <= 8) poe(i, 'po', TX.z_po); else if (l === u) poe(i, 'cai', TX.z_cai); else if (l === u - 1) poe(i, 'out', TX.z_out); }); return out; }
      cl.forEach((x, i) => { if (filial(x.k)) return; q++; if (q <= G.sobe) poe(i, 'sobe', TX.z_sobe); else if (q <= G.poAte) poe(i, 'po', TX.z_po); });
      for (let i = n - G.caiB; i < n; i++) poe(i, 'cai', TX.z_cai); for (const i of G.poB || []) poe(i - 1, 'out', TX.z_out);
      return out;
    }
    const legenda = (Z) => { const v = [], L = []; for (const x of Z) if (x && !v.includes(x.t)) { v.push(x.t); L.push([x.z, T(x.t)]); } return L; };
    // o que dizer de uma liga: as regras que a tabela não mostra (a média, a vaga da copa)
    function notas(p, div) { const P0 = PAISES[p] || PAISES.BR, G = REGRA(p), L = []; if (div === 'A') { if (P0.tit) L.push(Tf(TX.n_tit, P0.tit.n)); if (G.media) L.push(T(G.media === 1 ? TX.n_media1 : TX.n_media2)); for (const v of P0.vagas) { if (v.copa) L.push(Tf(TX.n_copa, T(P0.copa), T(v.q === 'p' ? TX['pre_' + v.c] : CONT[v.c].nome))); if (v.cl) L.push(Tf(TX.n_copa, T(P0.copaLiga), T(v.q === 'p' ? TX['pre_' + v.c] : CONT[v.c].nome))); } } else if (G.nota) L.push(T(G.nota)); return L; }
    // ---- AS PROPOSTAS DE FORA: o mesmo número das da nossa liga, de outros países (pelo nível: o do clube, do empresário e do jogo)
    function rankingMundo(semPais) {
      const L = []; for (const p of Object.keys(PAISES)) { if (p === semPais) continue; const e = garantirPais(p, temporadaNoDia(p, SB.hoje()).ano); for (const k of e.times.A.concat(e.times.B)) L.push(k); }
      return L.sort(forte);
    }
    function divNoMundo(k) { const p = paisDe(k), e = W().paises[p], d = e ? e.times : divisoesPadrao(p); return d.A.includes(k) ? 'A' : 'B'; }
    function salarioFora(k) {
      const p = paisDe(k), f = SB.forcaNum(k), q = clampN((f - 6.2) / 2.2, 0, 1.6), div = divNoMundo(k);
      return Math.round(((confDe(p) === 'eu' ? 170 : 100) + 351 * q) * (PAISES[p] || PAISES.BR).sal * (div === 'B' && p !== 'BR' ? 0.7 : 1) / 5) * 5;   // (a Europa paga mais desde o pé da tabela)
    }
    // n chaves de clubes de fora: score (o desempenho), pMelhor (a chance do empresário de achar um maior), clube (o atual)
    function escolherFora(n, o) {
      const pais = paisDe(o.clube), R = rankingMundo(pais), f0 = SB.forcaNum(o.clube), out = [], usadosP = {};
      let pos0 = R.findIndex((k) => SB.forcaNum(k) <= f0); if (pos0 < 0) pos0 = R.length;
      const pega = (L) => L[Math.floor(Math.random() * L.length)];
      const perto = (a, b) => R.slice(clampN(a, 0, R.length), clampN(b, 0, R.length));
      for (let i = 0; i < n; i++) {
        const off = o.score >= 8 ? [-14, 4] : o.score >= 7 ? [-8, 8] : o.score >= 6 ? [-3, 14] : [4, 24], sh = o.pers === 'problematico' ? 6 : o.pers === 'tranquilo' ? -2 : 0;
        let pool = o.pMelhor > 0 && Math.random() < o.pMelhor ? perto(pos0 - 25, pos0) : [];   // o empresário: um maior
        if (!pool.length) pool = perto(pos0 + off[0] + sh, pos0 + off[1] + sh);                 // pelo desempenho, perto do nível do clube
        if (!pool.length) pool = perto(pos0 - 12, pos0 + 12);
        let cand = pool.filter((k) => !out.includes(k) && !usadosP[paisDe(k)]); if (!cand.length) cand = pool.filter((k) => !out.includes(k));
        if (!cand.length) cand = perto(pos0 - 20, pos0 + 20).filter((k) => !out.includes(k));   // (nunca os piores do mundo: sempre perto do nível dele)
        const k = pega(cand); if (!k) break; out.push(k); usadosP[paisDe(k)] = true;
      }
      return out;
    }

    return { MC, MCL, resMund: (c, y) => ((W().munR || {})[c] || {})[y] || null, adicionarMundiais, levarMundiais, ehMund, mundialPendente, casaMundial, passouCont: passou, limpar: () => { for (const k of Object.keys(CACHE_VAGAS)) delete CACHE_VAGAS[k]; if (MC) MC.limpar(); }, temporadaBRFem, ordemComTitulo, ehUnicoF, CONTS_DE,   /* (8.23.0) */ PAISES, CONT, NOME_PAIS, paisDe, confDe, calDe, lugar, cidadeTxt, chanceNeve, chaveCidade, nomeLiga, nomeComp, nomePais: (p) => T(NOME_PAIS[p] || (LB.PAISES[p] ? LB.PAISES[p][0] : NOME_PAIS.BR)), bandeira, bandeiraURL,
      GERADOS, guardarCont, contAno, linhaEst: LINHA_EST, anoT, anoDoDia: (dia) => SB.anoDo(dia), garantirPais, resDe, vagasConf, contDe, montarCont, tabelaGrupo, proxCont, fecharCont, nomeFaseCont, simularContInteira, adicionarCont, montarCopaPais, novaTemporadaPais,
      temporadaNoDia, preSimular, sairDoPais, gerarAntigos, temporadaAoChegar, virarPais, registrarResultado, proxDivisoes, montarAcesso, acessoInteiro, fecharAcesso, decideAcesso, jogoAcesso, nomeFaseAcesso, abrirAcesso, ligaAcabou, decidir, extrasRes, zonas, legenda, notas, medias, repartir, normalizar, REGRA, planoDe, codF, ehGrupoF, ehVoltaF, ehIdaF, ehFinalF, montarContDe, rankingMundo, divNoMundo, salarioFora, escolherFora, calendario, vagasCont,
      janelaTipo: (p, mes) => (calDe(p) === 'eu' ? (mes === 6 ? 'fim' : mes === 12 ? 'meio' : null) : (mes === 6 ? 'meio' : mes === 12 ? 'fim' : null)) };
  }

  window.MundoFJS = { mundoFeminino, criar: (SB) => motor(SB), PAISES, NOME_PAIS, CONT, CID, bandeira, bandeiraURL };   // (o serieb.js cria o motor na hora, sem esperar o carregador)
  window.FutebolJS = window.FutebolJS || {};
  window.FutebolJS.registrarFase && window.FutebolJS.registrarFase({ id: 'mundo', nome: 'Mundo', nucleoMinimo: '7.1', iniciar: async () => {},
    PAISES, NOME_PAIS, CONT, CONTS_DE, PAISES_DE, CID, INVERNO, GERA, PALETA, SIMB, PADROES, TECNICOS, bandeira, bandeiraURL, hemisferio,
    criar: (SB) => motor(SB) });
})();
