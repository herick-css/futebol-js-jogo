/* =====================================================================================================================
   FUTEBOL JS · mestreNucleo.js · (8.3.0, pedido do Herick) MESTRE DE CLUBE: AS CONTAS
   ---------------------------------------------------------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'mestreNucleo' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa:
     mestre.js (as telas), mestreEventos.js (os acontecimentos), mestreJogo.js (a partida) e mestreMapa.js (os níveis dos prédios).
   - O QUE FAZ: tudo o que é conta do modo, sem desenhar nada: dinheiro, elenco, treino, lesão, mercado, olheiros, equipe, obras,
     patrocínio, investidores, torcida, campeonatos, tática, simulação das partidas e o save.
   - A RÉGUA: a média de um jogador vai de 1 a 10 (a mesma do jogo). O clube nasce perto de 4 (2 estrelas); a várzea fica entre 3,5 e 5;
     o Torneio de Acesso entre 4,6 e 5,6; a 2ª divisão entre 5,4 e 6,9; a 1ª entre 6,8 e 8,5.
   - O TEMPO anda em semanas. S.cal é a lista de semanas da temporada: pré-temporada, rodadas, datas da copa e a pausa do meio. avancarSemana()
     fecha as contas da semana e para antes de cada jogo; fecharJogo(r) recebe o resultado (de qualquer jeito de jogar) e fecha a rodada.
   - O DINHEIRO acompanha a divisão (U = a unidade de cada uma): a várzea mexe com milhares, a 1ª divisão com milhões. O caixa pode ficar no
     vermelho: corre juro, o vestiário reclama e, com dívida alta por tempo demais, é falência ou SAF (LIMITE, checarFalencia).
   - A TÁTICA: encaixe(meu, dele) devolve { ata, def } em pontos de habilidade: formação contra formação, jeito de jogar contra jeito de jogar,
     linha, ritmo, lado e marcação. A mesma conta vale na partida em 3D (difHab), na prancheta e na simulação.
   - (8.23.0) S.fem = 1: clube de futebol feminino (escolhido na fundação, não muda depois). mundo() liga os times femininos antes de abrir; fg() diz o gênero de quem é criado.
   - (8.5.0) OS GANCHOS: aoJogo(r, out, J), aSemana() e aVolta(j, semanas) são do mestreVida.js (papel no elenco, banco, volta de lesão, metas).
   - O SAVE: futebolJs.mestre.v1 = { 1..5: { nome, resumo, data } } (o índice que o menu lê) e futebolJs.mestre.v1.s1 a s5 (o clube inteiro).
     Uns 60 a 90 mil caracteres por clube. As outras ligas guardam só a tabela e um ajuste de força por time (S.fz).
   - Os textos guardados no save são a frase em português (a chave da tradução) e os valores: trocar o idioma troca o que já estava escrito.
   - (8.15.0) msg() pode guardar uma segunda redação do recado em m.tv (M.outraForma, mestreReacoes.js); m.t continua sendo a chave que decide o clique. O ":F" do elenco da várzea é a marca de jogadora.
   - (8.23.0, pedido do Herick) INSPIRAÇÃO (j.hi, 0 a 100; hiDe, cara, inspirar) dentro de rende(); PREÇO pelo rendimento (j.nu, as 6 últimas notas; rendimento); JANELA (janela, janelaInfo) no começo, no meio e
     no fim da temporada; UMA CONTA SÓ: chances() e simular() usam o mesmo criarSim() em toda forma de jogar; sugestao() devolve o plano do auxiliar com a chance de antes e a de depois; repercute(): o quanto uma
     escolha vale no próximo jogo; tetoPat(): marca grande só na 1ª divisão, e às vezes na 2ª. Save: j.hi, j.nu, j.rp, j.v0, S.clima, S.mk, S.foiE, S.d1, S.voltaram.
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
  const rnd = Math.random, sorte = (p) => rnd() < p, pick = (l) => l[Math.floor(rnd() * l.length)], entre = (a, b) => a + rnd() * (b - a), int = (a, b) => Math.floor(entre(a, b + 1));
  const embaralha = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const semDe = (t) => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rndDe = (s) => { let a = (s >>> 0) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  let INT = null;                                                         // (9.4.0) as competições de fora do país e os Mundiais de clubes (mestreMundial.js)
  let SB = null, VZ = null, ED = null, MU = null;                          // serieb.js (times e elencos), varzea.js, a parte do serieb que o Editar usa e o mundo.js
  let S = null;                                                          // o clube aberto
  const HABS = ['defesa', 'desarme', 'forca', 'resistencia', 'recuperacao', 'velocidade', 'chute', 'efeito', 'passe', 'cruzamento', 'drible', 'dominio', 'cabeceio', 'finalizacao', 'goleiro'];

  // ============================================================================================ AS TABELAS
  const DIVS = ['V', 'Q', 'B', 'A'];                                     // várzea, Torneio de Acesso, 2ª e 1ª divisão
  const NOME_DIV = { V: X('Campeonato de Várzea', 'Sunday League', 'Liga de Barrio', 'Campionato di Quartiere', 'Championnat de Quartier'), Q: X('Torneio de Acesso', 'Promotion Tournament', 'Torneo de Ascenso', 'Torneo Promozione', 'Tournoi d’Accession') };
  const U = { V: 1, Q: 5, B: 110, A: 900 };                               // a unidade de dinheiro de cada divisão (em mil fakes)
  const PREMIO = { V: 1500, Q: 6500, B: 100e3, A: 850e3 }, REP_DIV = { V: 6, Q: 16, B: 42, A: 66 };   // a unidade dos prêmios e a imagem que cada divisão dá
  const LIMITE = { V: 4e5, Q: 3e6, B: 1.5e8, A: 1e9 };                     // a dívida que os credores não esperam por muito tempo
  const FAS_ALVO = { V: 2500, Q: 12000, B: 160000, A: 1800000 };
  // (8.12.0, pedido do Herick) OS PRÉDIOS TÊM 10 NÍVEIS e o teto depende da divisão mais alta a que o clube já chegou: 5 na várzea, 6 no Torneio de Acesso,
  //   8 na 2ª e 10 na 1ª (TETO). O clube nasce só com o campo de terra: o resto é terreno vazio (nível 0) até a primeira obra.
  //   cu: o custo de chegar a cada nível · se: semanas de obra (quanto melhor, mais demora) · ma: a manutenção por semana em cada nível
  const TETO = { V: 5, Q: 6, B: 8, A: 10 }, CU_ = [0, 12e3, 26e3, 60e3, 125e3, 250e3, 900e3, 3.2e6, 11e6, 48e6, 165e6], MA_ = [0, 45, 130, 300, 650, 1600, 4.2e3, 14e3, 30e3, 80e3, 150e3], SE_ = [0, 2, 3, 4, 6, 8, 10, 12, 15, 19, 24];
  const dois = (v) => { if (!v) return 0; const p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }, pr_ = (a, b, t) => ({ max: 10, cu: CU_.map((v) => dois(v * a)), se: SE_.map((v) => (v ? Math.max(2, Math.round(v * t)) : 0)), ma: MA_.map((v) => dois(v * b)) });
  const PRED = {
    estadio: { max: 10, cu: [0, 0, 38e3, 90e3, 180e3, 360e3, 1.3e6, 4.8e6, 17e6, 70e6, 240e6], se: [0, 3, 4, 6, 8, 10, 13, 16, 20, 26, 34], ma: [0, 80, 200, 450, 900, 2.2e3, 5.5e3, 21e3, 45e3, 110e3, 230e3] },
    ct: pr_(1.35, 1.1, 1), medico: pr_(1.05, 0.8, 0.85), academia: pr_(0.95, 0.7, 0.85), adm: pr_(1, 0.65, 0.85), base: pr_(1.25, 0.9, 1), loja: pr_(0.7, 0.45, 0.7), imprensa: pr_(0.75, 0.5, 0.7),
  };
  const LUGARES = [0, 350, 900, 1800, 3200, 5000, 8500, 15000, 26000, 42000, 62000];   // a capacidade do estádio em cada nível
  // EF[n] = quanto o nível n rende nas contas (a régua antiga, de 1 a 5, em que o equilíbrio do modo foi acertado) · FA[n] = a cara do prédio nas cenas (1 a 5) · FE = a do estádio (1 a 6: a arena em que se joga)
  const EF = [0, 1, 1.7, 2.1, 2.45, 2.8, 3.2, 3.7, 4.2, 5, 5.6], FA = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5], FE = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 6];
  const ef = (k) => EF[S.pred[k]] || 0, tem = (k) => S.pred[k] > 0, face = (k) => Math.max(1, (k === 'estadio' ? FE : FA)[S.pred[k]] || 0);
  const topo = () => Math.max(S.topo | 0, DIVS.indexOf(S.div)), teto = () => TETO[DIVS[topo()]];
  // (8.12.0) A DIFICULDADE é escolhida uma vez, na fundação (S.dif). f: quanto o adversário ganha (ou perde) de habilidade contra o meu time · d: os prêmios e patrocínios · m: a exigência no mercado · mot: a dificuldade do motor quando ele joga a partida
  const DIFS = { facil: { f: -0.26, d: 1.12, m: 0.94, mot: 'facil' }, normal: { f: 0.05, d: 1, m: 1, mot: 'normal' }, dificil: { f: 0.2, d: 0.94, m: 1.05, mot: 'dificil' }, lenda: { f: 0.38, d: 0.88, m: 1.1, mot: 'muito_dificil' } }, dfc = () => DIFS[S.dif] || DIFS.normal;
  const INGRESSO = { V: 5, Q: 12, B: 32, A: 62 };                         // o preço justo do ingresso em cada divisão
  const CARGOS = {                                                       // a equipe: quantos cabem de cada um
    auxiliar: 1, preparador: 1, goleiros: 1, defesa: 1, meio: 1, ataque: 1, medico: 1, fisio: 2, psicologo: 1, olheiro: 3, comercial: 1, contador: 1 };
  const SAL_EQ = [0, 90, 450, 4200, 24000, 90000];                        // o salário semanal de um profissional de cada nível
  const PERS = ['prof', 'festeiro', 'esquentado', 'timido', 'ambicioso', 'lider', 'brincalhao', 'preguicoso'];
  const SLOTS_PAT = ['master', 'manga', 'costas', 'calcao', 'ombro'];      // onde cada patrocinador aparece no uniforme
  const PESO_PAT = { master: 1, costas: 0.45, manga: 0.38, ombro: 0.32, calcao: 0.28 };
  const FORMS = ['4-4-2', '4-3-3', '5-3-2', '3-5-2', '4-2-3-1', '4-1-2-1-2', '3-4-3'], COMS = ['posse', 'direto', 'pontas', 'centro', 'contra'], SEMS = ['alta', 'media', 'baixa', 'homem'];
  const TRACOS_P = ['negociador', 'boleiro', 'empresario', 'formador'], TRACOS_A = ['estrategista', 'cuidador', 'garimpeiro', 'relacoes'];

  // ---- as marcas que patrocinam. n: o degrau (1 = o comércio do bairro, só aparece neste modo; 2 a 5 = as marcas das placas do jogo)
  const LOCAIS = [
    { id: 'l_padaria', nome: 'Pão Quente', linhas: [[{ t: 'PÃO', c: '#fff0c8' }], [{ t: 'QUENTE', c: '#f2c230' }]], fundo: '#8a4a1e', fundo2: '#6a3614', som: '#2a1206', pal: { a: '#d99a4e', b: '#b87430', c: '#f2cf8a' }, px: ['..........aaaaaaaaaaaa..........', '.......aaaccccccccccccaaa.......', '.....aacccccbbcccccbbcccaaa.....', '....accccccbbcccccbbccccccca....', '...accccccbbcccccbbcccccbbcca...', '..acccbbccccccccccccccccbbccca..', '..accbbcccccccccccccccccccccca..', '.abbbbbbbbbbbbbbbbbbbbbbbbbbbba.', '.abbbbbbbbbbbbbbbbbbbbbbbbbbbba.', '..aabbbbbbbbbbbbbbbbbbbbbbbbaa..', '....aaaaaaaaaaaaaaaaaaaaaaaa....'], y: 11 },
    { id: 'l_oficina', nome: 'Oficina do Tião', linhas: [[{ t: 'OFICINA', c: '#f4f4f0' }], [{ t: 'DO TIÃO', c: '#f2c230' }]], fundo: '#23405e', fundo2: '#182c42', som: '#0a1420', pal: { a: '#c9ced4', b: '#8a9098' }, px: ['......aa..................aa....', '.....aaa..................aaa...', '....aaaa..................aaaa..', '....aaaab................aaaab..', '....aaaaab..............aaaaab..', '.....aaaaaaaaaaaaaaaaaaaaaaab...', '......aaaaaaaaaaaaaaaaaaaaab....', '......abbbbbbbbbbbbbbbbbbbbb....', '.....aaaab............aaaaab....', '....aaaab..............aaaaab...', '....aaab................aaaab...', '.....aab..................aab...'], y: 10 },
    { id: 'l_acougue', nome: 'Boi Feliz', linhas: [[{ t: 'BOI', c: '#ffffff' }], [{ t: 'FELIZ', c: '#ffd0c8' }]], fundo: '#a8201a', fundo2: '#7e1612', som: '#2a0604', pal: { a: '#f4f4f0', b: '#2a1206', c: '#f0a0a0' }, px: ['..aa......................aa....', '..aaaa..................aaaa....', '...aaaaaaaaaaaaaaaaaaaaaaaa.....', '....aaaaaaaaaaaaaaaaaaaaaa......', '.....aaaaaaaaaaaaaaaaaaaa.......', '.....aaabbaaaaaaaaaabbaaa.......', '.....aaabbaaaaaaaaaabbaaa.......', '.....aaaaaaaaaaaaaaaaaaaa.......', '......aaaaaaaaaaaaaaaaaa........', '......accccccccccccccca.........', '......acbbcccccccccbbca.........', '.......ccccccccccccccc..........', '........aaaaaaaaaaaaa...........'], y: 9 },
    { id: 'l_farmacia', nome: 'Farmácia Vovó', linhas: [[{ t: 'FARMÁCIA', c: '#ffffff' }], [{ t: 'VOVÓ', c: '#c8f2c8' }]], fundo: '#1a7a4a', fundo2: '#125a36', som: '#04200f', pal: { a: '#ffffff' }, px: ['...........aaaaaaaaaa...........', '...........aaaaaaaaaa...........', '...........aaaaaaaaaa...........', '...........aaaaaaaaaa...........', '....aaaaaaaaaaaaaaaaaaaaaaaa....', '....aaaaaaaaaaaaaaaaaaaaaaaa....', '....aaaaaaaaaaaaaaaaaaaaaaaa....', '....aaaaaaaaaaaaaaaaaaaaaaaa....', '....aaaaaaaaaaaaaaaaaaaaaaaa....', '...........aaaaaaaaaa...........', '...........aaaaaaaaaa...........', '...........aaaaaaaaaa...........', '...........aaaaaaaaaa...........'], y: 9 },
    { id: 'l_material', nome: 'Tijolão', linhas: [[{ t: 'TIJOLÃO', c: '#ffffff' }]], fundo: '#c8641a', fundo2: '#9a4a10', som: '#2a1206', pal: { a: '#b8482a', b: '#e07a4a', c: '#f4e4d0' }, px: ['bbbbbbbbbbcbbbbbbbbbbcbbbbbbbbbb', 'aaaaaaaaaacaaaaaaaaaacaaaaaaaaaa', 'aaaaaaaaaacaaaaaaaaaacaaaaaaaaaa', 'cccccccccccccccccccccccccccccccc', 'bbbbcbbbbbbbbbbcbbbbbbbbbbcbbbbb', 'aaaacaaaaaaaaaacaaaaaaaaaacaaaaa', 'aaaacaaaaaaaaaacaaaaaaaaaacaaaaa', 'cccccccccccccccccccccccccccccccc', 'bbbbbbbbbbcbbbbbbbbbbcbbbbbbbbbb', 'aaaaaaaaaacaaaaaaaaaacaaaaaaaaaa', 'aaaaaaaaaacaaaaaaaaaacaaaaaaaaaa'], y: 10 },
    { id: 'l_mercadinho', nome: 'Compre Aqui', linhas: [[{ t: 'COMPRE', c: '#1c1c1f' }], [{ t: 'AQUI', c: '#a8201a' }]], fundo: '#f2c230', fundo2: '#d0a018', som: '#fff6d0', pal: { a: '#1c1c1f', b: '#c9ced4' }, px: ['aaaa............................', '...aa...........................', '....aaaaaaaaaaaaaaaaaaaaaaaaaa..', '....aabbabbabbabbabbabbabbabba..', '.....aabbabbabbabbabbabbabbaa...', '.....aabbabbabbabbabbabbabbaa...', '......aabbabbabbabbabbabbaa.....', '......aaaaaaaaaaaaaaaaaaaa......', '.......aa.......................', '........aaaaaaaaaaaaaaaaaa......', '.........aaa..........aaa.......', '.........aaa..........aaa.......'], y: 10 },
  ];
  const DEGRAU = { santauva: 2, littledoll: 2, udder: 2, spotwifi: 2, aicome: 3, caquinha: 3, burguerqueen: 3, sobrewhey: 3, nonlethal: 4, zapzap: 4, caralivro: 4, billaidi: 4, manco: 5, mercedeles: 5, bemidabliu: 5 };
  function marcasDoDegrau(n) { return n <= 1 ? LOCAIS.map((m) => m.id) : Object.keys(DEGRAU).filter((id) => DEGRAU[id] === n && Marcas.porId[id]); }
  function registrarLocais() { if (typeof Marcas === 'undefined' || !Marcas.registrar) return; for (const m of LOCAIS) Marcas.registrar(m, (G) => G.mapa(0, m.y, m.px, m.pal)); }

  // ---- os clubes amadores de cada país (várzea e Torneio de Acesso). No Brasil, a várzea usa os times do Campeonato de Várzea do jogo.
  const AMADORES = {
    BR: ['União da Vila', 'Real Baixada', 'Unidos do Morro', 'Ponte Preta de Cima', 'Botafoguinho', 'Santa Rita EC', 'Vila Nova Esperança', 'Estrela do Porto', 'Operário do Trilho', 'Juventude do Cais', 'Atlético Ribeirinho', 'Ferroviário Novo', 'Barreira FC', 'Serrano AC', 'Cruz Azul da Mata', 'Independente do Vale', 'Guarani do Lago', 'Aliança Rural'],
    ES: ['Unión Barrio Alto', 'Atlético del Puerto', 'Peña La Plaza', 'CD Olivares', 'Racing del Cerro', 'San Telmo CF', 'Deportivo Molino', 'Rayo del Sur', 'La Huerta CF', 'Real Pinar', 'Sporting Mercado', 'CD Las Viñas', 'Unión Faro', 'Atlético Cantera', 'Villa Norte CF', 'Estrella Roja del Río', 'Portuarios CF', 'CD Campanario'],
    EN: ['Red Lion Rovers', 'Dockside United', 'Kings Head FC', 'Mill Lane Athletic', 'Station Road Town', 'Hillside Wanderers', 'Old Oak Rangers', 'Canal Street FC', 'Greenfield Albion', 'Foxhill County', 'Harbour City', 'Brickworks FC', 'Crown Park', 'Westgate Stars', 'Riverside Villa', 'Blacksmiths FC', 'Moorland United', 'Bellfield Town'],
    IT: ['Pro Quartiere', 'Virtus Borgo', 'Real Porticciolo', 'Unione Collina', 'Atletico Fornace', 'San Rocco Calcio', 'Audace Mulino', 'Nuova Stazione', 'Polisportiva Lago', 'Fortitudo Piazza', 'Sporting Vigneto', 'Aurora Cantiere', 'Olimpia Ponte', 'Libertas Torre', 'Juventina Mare', 'Dinamo Mercato', 'Calcio Uliveto', 'Stella Rossa Colle'],
    DE: ['SV Bahnhof', 'TuS Waldheim', 'FC Hafenviertel', 'Eintracht Mühlbach', 'SpVgg Altstadt', 'Viktoria Bergfeld', 'SC Ziegelhof', 'Fortuna Seeblick', 'VfB Lindental', 'Union Marktplatz', 'TSV Eichenau', 'Rot-Weiss Kanal', 'Germania Brauhaus', 'SV Nordpark', 'FC Kleingarten', 'Blau-Gelb Turm', 'SC Grubenlicht', 'Concordia Heide'],
    FR: ['Étoile du Port', 'US Vieux Moulin', 'AS Quartier Nord', 'Olympique du Canal', 'FC Les Vignes', 'Racing Gare', 'Entente du Lac', 'Avenir Saint-Roch', 'Stade du Marché', 'JS Colline', 'AS Forgerons', 'Union Beffroi', 'FC Bord de Mer', 'Red Star du Pont', 'ES Belle Rive', 'AS Tuileries', 'Sporting du Phare', 'US Grande Rue'],
    AR: ['Defensores del Barrio', 'Sportivo El Galpón', 'Atlético La Estación', 'Juventud del Bajo', 'Social Las Flores', 'Unión Ferroviaria', 'Deportivo Riachuelo', 'Los Andes Chico', 'Club El Potrero', 'Sol de Abril', 'Estrella del Sur', 'Villa Maipú FC', 'Pampero AC', 'Barracas Chico', 'Talleres del Puerto', 'Huracancito', 'La Esquina FC', 'Independiente Rural'],
    CL: ['Unión Población', 'Deportivo Cerro Alto', 'Estrella Minera', 'Juventud del Puerto', 'Atlético Copihue', 'Social Los Aromos', 'Real Quebrada', 'Defensor Alameda', 'Club El Cobre', 'Halcones del Valle', 'Sporting Caleta', 'Unión Ferroviaria Sur', 'Deportivo Volcán', 'Santa Elena FC', 'Los Pumas de Arica', 'Atlético Viñedo', 'Barrio Yungay', 'Cóndor Chico'],
    CO: ['Deportivo El Cafetal', 'Unión Comuna 8', 'Atlético La Ceiba', 'Real Cumbia', 'Juventud del Magdalena', 'Los Cóndores FC', 'Academia San Pedro', 'Independiente Sabana', 'Estrella Caribe', 'Sporting La Loma', 'Fortaleza del Sur', 'Villa Esperanza', 'Club Las Palmas', 'Deportivo Trapiche', 'Barrio Obrero', 'Boca de Río', 'Halcones Dorados', 'Santa Marta Chico'],
    BO: ['Unión Altiplano', 'Deportivo El Alto Sur', 'Atlético Salar', 'Juventud Minera', 'Club Quinua', 'Estrella Andina', 'Real Illimani', 'Sporting Chiquitos', 'Defensor Lago', 'Social Las Yungas', 'Independiente Valle', 'Los Tigres de Barrio', 'Academia Cochala', 'Ferroviario Oruro', 'Sol de Julio', 'Villa Copacabana', 'Deportivo Tunari', 'Nuevo Horizonte Sur'],
  };
  const COR_AM = ['#c8202e', '#1d4fa0', '#1a7a3c', '#f2c230', '#6a3fb0', '#e8742a', '#1c1c1f', '#0e7a7e', '#8a1f3d', '#5a9ad8'], COR2 = ['#f4f4f0', '#f4f4f0', '#1c1c1f', '#f2c230'];
  const cacheAm = {};
  function amador(k) {                                                   // o time amador da chave 'am_BR_3': sempre o mesmo (nome, cores, escudo, jeito de jogar)
    if (cacheAm[k]) return cacheAm[k]; const [, p, i] = k.split('_'), r = rndDe(semDe(k) + 7), nome = (AMADORES[p] || AMADORES.BR)[+i] || 'FC ' + i, c = COR_AM[Math.floor(r() * COR_AM.length)]; let c2 = COR2[Math.floor(r() * COR2.length)]; if (c2 === c) c2 = '#f4f4f0';
    const pl = nome.replace(/^(FC|SC|SV|CD|AS|US|TuS|TSV|VfB|JS|ES)\s/, '').split(/\s+/).filter((x) => x.length > 2 || /^[A-Z]/.test(x)), sg = (pl.length > 2 ? pl[0][0] + pl[1][0] + pl[2][0] : pl.length > 1 ? pl[0].slice(0, 2) + pl[1][0] : pl[0].slice(0, 3)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    const fo = ['escudo', 'redondo', 'losango', 'oval', 'quadrado'], fu = Object.keys({ liso: 1, metade: 1 }), si = Object.keys(ED.SIMBOLOS);
    return (cacheAm[k] = { k, nome, sigla: sg, am: 1, tecnico: '', formacao: FORMS[Math.floor(r() * FORMS.length)], com: COMS[Math.floor(r() * 5)], sem: SEMS[Math.floor(r() * 4)], uni: [c, c2, c2, c2, c, c2, '#1f9e5c'], uni2: [c2, c, c, c, c2, c, '#e0b22a'], emb: ED.gerarBrasao({ f: fo[Math.floor(r() * 5)], p: fu[Math.floor(r() * 2)], c: [c, c2, c2], s: si[Math.floor(r() * si.length)], sc: c2 === '#f4f4f0' ? '#f2c230' : '#f4f4f0', l: sg }), base: 0 });
  }
  const ehVz = (k) => k.startsWith('vz_'), ehAm = (k) => k.startsWith('am_');
  const timeVz = (k) => VZ.TIMES_VZ.find((t) => t.k === k.slice(3));
  // o time k (o meu é 'eu'): nome, sigla, cores e escudo. A várzea tem 'vz_' na frente; os amadores, 'am_'; o resto é do serieb.js
  function time(k) { return k === 'eu' ? S.clube : ehVz(k) ? timeVz(k) : ehAm(k) ? amador(k) : SB.TIME_DE[k]; }
  const urlCache = {};
  function pintarEmb(E) { if (E && E.getContext) return E; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), ABC = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; if (E) E.px.split('|').forEach((l, y) => { for (let x = 0; x < l.length; x++) { const i = ABC.indexOf(l[x]); if (i >= 0 && E.pal[i]) { g.fillStyle = E.pal[i]; g.fillRect(x, y, 1, 1); } } }); return c; }
  function escudo(k) {
    if (k === 'eu') { const s = JSON.stringify(S.clube.emb); if (!urlCache.eu || urlCache.euS !== s) { urlCache.euS = s; urlCache.eu = pintarEmb(S.clube.emb).toDataURL(); } return urlCache.eu; }
    if (urlCache[k]) return urlCache[k]; let u = ''; try { u = ehAm(k) ? pintarEmb(amador(k).emb).toDataURL() : ehVz(k) ? VZ.urlArte(k.slice(3)) : SB.urlArte(k); } catch (e) { u = ''; } return (urlCache[k] = u);
  }

  // ============================================================================================ OS JOGADORES
  const habObj = (a) => { const h = {}; for (let i = 0; i < 15; i++) h[HABS[i]] = a[i] == null ? 5 : a[i]; return h; };
  const habArr = (h) => HABS.map((n) => r2(h[n]));
  const media = (j) => j._m || (j._m = r2(ED.mediaPos(habObj(j.h), j.p)));
  // as estrelas deste modo: 4 = 2 estrelas; 5,2 = 3; 6,5 = 4; 7,8 = 5 (meias valem)
  const estrelas = (m) => { const P = [[2.5, 0.5], [3.2, 1], [3.8, 1.6], [4.6, 2.2], [5.4, 3], [6.5, 3.8], [7.4, 4.5], [8.2, 5]]; if (m <= P[0][0]) return 0.5; for (let i = 1; i < P.length; i++) if (m <= P[i][0]) { const a = P[i - 1], b = P[i]; return Math.round((a[1] + (m - a[0]) / (b[0] - a[0]) * (b[1] - a[1])) * 2) / 2; } return 5; };
  const LOGS = [[2, 25], [3, 45], [4, 85], [4.5, 240], [5, 800], [5.5, 3600], [6, 13000], [6.5, 38000], [7, 90000], [7.5, 185000], [8, 350000], [9, 1e6], [10, 2.2e6]];
  function salarioDe(m, pais) { let v = LOGS[0][1]; for (let i = 1; i < LOGS.length; i++) if (m <= LOGS[i][0] || i === LOGS.length - 1) { const a = LOGS[i - 1], b = LOGS[i], u = clamp((m - a[0]) / (b[0] - a[0]), 0, 1); v = Math.exp(Math.log(a[1]) + u * (Math.log(b[1]) - Math.log(a[1]))); break; } return arred(v); }
  const arred = (v) => { v = Math.max(0, v); const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v || 1)) - 1)); return Math.round(v / p) * p; };   // dois algarismos: 1.234 vira 1.200
  function valorDe(j) {                                                  // o passe: nível, idade, o que ainda pode crescer, contrato e como ele está
    const m = media(j), id = j.i < 20 ? 1.45 : j.i < 24 ? 1.35 : j.i < 28 ? 1.15 : j.i < 31 ? 0.8 : j.i < 34 ? 0.45 : 0.18, cr = 1 + Math.max(0, j.pt - m) * 0.4, ct = j.f == null ? 1 : j.f - S.temp <= 0 ? 0.55 : j.f - S.temp === 1 ? 0.9 : 1.1;
    return arred(salarioDe(m) * 85 * id * cr * ct * (j.l ? 0.7 : 1) * pesoRend(j));
  }
  // (8.23.0, pedido do Herick) O PREÇO SEGUE O QUE ELE JOGA: as últimas 6 notas (j.nu) e a média da temporada, contra a nota de um jogo comum (6,45). Pouco jogo pesa pouco; no começo da temporada
  //   ainda conta metade da anterior (j.rp). Uma sequência ótima leva o preço perto do dobro; uma péssima, à metade. Muito banco também derruba. j.v0: o preço no começo da temporada (ou na chegada)
  const NOTA_C = 6.45;
  function rendimento(j) { const n = (j.st && j.st.j) || 0, L = j.nu || [], w = Math.min(1, n / 6), md = (q) => q.reduce((a, b) => a + b, 0) / q.length, ag = n ? (L.length ? md(L.slice(-6)) - NOTA_C : 0) * 0.55 + (j.st.n / n - NOTA_C) * 0.45 : 0; return ag * w + (j.rp || 0) * 0.5 * (1 - w); }
  const pesoRend = (j) => clamp((1 + rendimento(j) * (rendimento(j) > 0 ? 0.62 : 0.5)) * ((j.sb || 0) >= 8 && j.i > 20 ? 0.88 : 1), 0.5, 1.95);
  const mudouPreco = (j) => (j.v0 ? Math.round((valorDe(j) / j.v0 - 1) * 100) : 0);   // quanto o preço subiu ou caiu (em %) desde o começo da temporada
  let nId = 1;
  function novoJogador(op) {                                             // op: { alvo, p, i, g, sem, n, ap, pt, pais }
    const sem = op.sem || Math.floor(rnd() * 4294967295) >>> 0, r = rndDe(sem ^ 0x51ed), i = op.i || Math.round(clamp(17 + Math.pow(r(), 1.3) * 18, 17, 36));
    const j = { id: ++S.nId, n: op.n || nomeNovo(op.pais), g: op.g || fg(), p: op.p, s: sem, h: habArr(ED.gerarHab(clamp(op.alvo, 1.5, 9.8), op.p, sem)), i, pt: 0, c: 0, f: S.temp + int(1, 3), m: 65, cd: 100, l: null, su: 0, am: 0, tr: 'auto', pe: op.pe || PERS[Math.floor(r() * PERS.length)], r: 55, st: { j: 0, g: 0, a: 0, n: 0 }, num: 0 };
    if (op.ap) j.ap = op.ap; const m = media(j), folga = i < 19 ? entre(1.2, 3.6) : i < 22 ? entre(0.9, 2.8) : i < 25 ? entre(0.5, 1.9) : i < 29 ? entre(0.2, 1) : entre(0, 0.3);
    j.pt = r1(clamp(op.pt || m + folga * (r() < 0.12 ? 1.5 : 1), m, 9.8)); j.c = salarioDe(m); return j;
  }
  function nomeNovo(pais, g) { try { return ED.nomeNovo(rnd, pais || (S && S.pais !== 'BR' ? S.pais : undefined), g || fg()); } catch (e) { return 'Jogador ' + int(100, 999); } }
  const acha = (id) => S.jog.find((j) => j.id === id) || null;
  // (9.3.0, pedido do Herick) j.tn = { c: a cor, ate: a semana, e: o corte novo, ap: apostou que o presidente pinta também se sair gol }: quem pinta o cabelo fica pintado de verdade (na cena, na partida em 3D, no retrato) até a tinta sair
  const pintado = (x) => (x && x.tn && x.tn.ate >= S.sem ? x.tn.c : null);
  const aparencia = (j) => { const a = j.ap || aparenciaDoJogador(j.s, j.g), c = pintado(j); return c ? Object.assign({}, a, { cabelo: c }, j.tn.e != null ? { estilo: j.tn.e } : null) : a; };
  // (8.12.0) as duas comemorações de cada um: a escolha do criador (j.cel) ou um sorteio fixo pela semente, entre todas as do jogo
  function celebDe(j) { const T3 = typeof CELEBRACOES !== 'undefined' ? Object.keys(CELEBRACOES) : ['aviao', 'joelhada']; if (Array.isArray(j.cel) && j.cel.length === 2 && j.cel.every((k) => T3.includes(k))) return j.cel.slice(); const L3 = T3.filter((k) => typeof CELEBRACOES === 'undefined' || !CELEBRACOES[k].cartao), r = rndDe((j.s ^ 0x7c3b) >>> 0), a = L3[Math.floor(r() * L3.length)]; let b = L3[Math.floor(r() * L3.length)]; if (b === a) b = L3[(L3.indexOf(a) + 1) % L3.length]; return [a, b]; }   // (tirar a camisa dá amarelo: só para quem o dono escolher)
  // o jogador no formato dos elencos do motor
  function paraMotor(j, titular) { return Object.assign({ enfeites: null }, aparencia(j), { nome: j.n, genero: j.g, semente: j.s, pos: j.p, titular: !!titular, numFixo: j.num || undefined, hab: habObj(j.h), media: media(j), rostoFixo: true, idM: j.id, celebs: celebDe(j) }); }
  // ---- os times no formato do motor. A camisa do clube leva as marcas (patros) e o presidente fica na área técnica com o traje dele
  const patrosCamisa = () => { const o = {}; for (const p of S.pat) o[p.slot] = p.id; return Object.keys(o).length ? o : null; };
  let artC = null, artS = ''; function arteMinha() { if (S.clube.emb && S.clube.emb.getContext) return S.clube.emb; const s = JSON.stringify(S.clube.emb); if (!artC || artS !== s) { artC = pintarEmb(S.clube.emb); artS = s; } return artC; }
  const LISA = { gola: 'redonda', golaCor: 'g', punho: 'l' }, uniObj = (u, M, pt) => Object.assign({ camisa: u[0], listra: u[1], gola: u[2], calcao: u[3], meia: u[4], sola: u[5], goleiro: u[6] }, { modelo: M || LISA }, pt ? { patros: pt } : null);
  function timeMeu(leve) {                                               // leve: sem o elenco (só as cores, o escudo e as marcas)
    const c = S.clube, pt = patrosCamisa(), K = c.kit || [null, null], P = papeis(), nomes = new Set(), nm = (j) => { let n = j.n; while (nomes.has(n)) n += ' ' + (j.num || 'Jr'); nomes.add(n); return n; };
    const um = (j, pos, ti) => { const o = paraMotor(j, ti), R = rende(j, pos) - media(j); o.nome = nm(j); o.posR = j.p; o.pos = pos; o.difM = R; return o; };
    return { id: 'me_eu', nome: c.nome, sigla: c.sigla, forca: Math.round(mediaTime() * 10), popularidade: clamp(0.2 + S.hum / 160, 0.15, 0.95), formacao: S.tat.form, tatica: 'tikitaka', taticaCom: S.tat.com, taticaSem: S.tat.sem, uniforme: uniObj(c.uni, K[0], pt), uniforme2: uniObj(c.uni2, K[1], pt), tecnicoFixo: true, emblema: { forma: 'escudo', cor1: c.uni[0], cor2: c.uni[1], letras: c.sigla.slice(0, 2), arte: arteMinha() }, tecnico: { nome: S.pres.n, aparencia: Object.assign({ genero: S.pres.g }, S.pres.ap, pintado(S.pres) ? { cabelo: pintado(S.pres) } : null) }, elenco: leve ? [] : S.tit.map((id, i) => { const j = acha(id); return j ? um(j, P[i], true) : null; }).filter(Boolean).concat(banco().map(acha).map((j) => um(j, j.p, false))) };
  }
  function timeMotor(k) {
    if (k === 'eu') return timeMeu(); const t = time(k), a = tatDe(k), E = elencoAdv(k).map((j) => Object.assign({}, j)); let o;
    if (ehAm(k)) { const r = semDe('tec|' + k); o = { nome: t.nome, sigla: t.sigla, uniforme: uniObj(t.uni), uniforme2: uniObj(t.uni2), emblema: { forma: 'escudo', cor1: t.uni[0], cor2: t.uni[1], letras: t.sigla.slice(0, 2), arte: pintarEmb(t.emb) }, tecnico: { nome: nomeAm(k), aparencia: Object.assign({ genero: tecAmF(k) ? 'F' : 'M' }, gerarAparencia(r, tecAmF(k) ? 'F' : 'M')) } }; } else o = ehVz(k) ? VZ.timeMotor(timeVz(k)) : SB.timeMotor(t);
    return Object.assign(o, { id: 'me_' + k, forca: Math.round(forca(k).media * 10), popularidade: 0.4, formacao: a.form, taticaCom: a.com, taticaSem: a.sem, tecnicoFixo: true, elenco: E });
  }
  const fg = () => (S && S.fem ? 'F' : 'M');                               // (8.23.0, pedido do Herick) o clube é de futebol feminino? (S.fem, escolhido na fundação)
  const nomesAm = {}, tecAmF = (k) => fg() === 'F' && semDe('tecf|' + k) % 5 < 2; const nomeAm = (k) => nomesAm[fg() + k] || (nomesAm[fg() + k] = ED.nomeNovo(rndDe(semDe('tecn|' + k)), k.split('_')[1] === 'BR' ? undefined : k.split('_')[1], tecAmF(k) ? 'F' : 'M'));
  function numerar() { const usa = new Set(S.jog.map((j) => j.num).filter(Boolean)), pref = { GK: [1, 12, 22], DEF: [2, 3, 4, 5, 6, 13, 14, 15], MID: [8, 10, 7, 16, 17, 18, 20], FWD: [9, 11, 19, 21, 23] }; for (const j of S.jog) if (!j.num) { let n = pref[j.p].find((x) => !usa.has(x)); if (!n) { n = 24; while (usa.has(n)) n++; } usa.add(n); j.num = n; } }

  // ============================================================================================ A ESCALAÇÃO E A TÁTICA
  const FIT = { GK: { GK: 1 }, DEF: { DEF: 1, MID: 0.89, FWD: 0.78 }, MID: { MID: 1, DEF: 0.89, FWD: 0.91 }, FWD: { FWD: 1, MID: 0.9, DEF: 0.76 } };   // FIT[posição do jogador][lugar]
  const fit = (p, lugar) => (FIT[p] && FIT[p][lugar]) || (p === 'GK' || lugar === 'GK' ? 0.35 : 0.8);
  const podeJogar = (j) => !!j && !j.l && !j.su && !(j.fo && j.fo > S.sem);      // fo: fora (afastado ou não apareceu) até a semana
  // (8.23.0, pedido do Herick) A INSPIRAÇÃO (j.hi, 0 a 100; 50 = neutro): o humor do jogador NESTA semana. É a parte que muda depressa: as escolhas nas cenas, as entrevistas, o treino, a nota e os gols
  //   mexem nela na hora, e ela volta para perto da moral em umas quatro semanas. Vale até 0,75 ponto de habilidade para cima ou para baixo, e entra no rende(): a mesma conta nos quatro jeitos de jogar.
  //   cara(j): 0 péssimo, 1 mal, 2 neutro, 3 bem, 4 inspirado (a carinha que aparece nas telas)
  const PESO_HI = 0.75, hiDe = (j) => (j.hi == null ? 50 : j.hi), cara = (j) => { const h = typeof j === 'number' ? j : hiDe(j); return h < 22 ? 0 : h < 42 ? 1 : h < 60 ? 2 : h < 80 ? 3 : 4; };
  function inspirar(j, d) { if (!j || !d) return 0; const a = hiDe(j); j.hi = r1(clamp(a + d * clamp((d > 0 ? 106 - a : a + 6) / 50, 0.15, 1), 0, 100)); return j.hi - a; }   // perto das pontas, custa mais a mexer
  const inspTime = () => { const L = S.tit.map(acha).filter(Boolean); return L.length ? L.reduce((s, j) => s + hiDe(j), 0) / L.length : 50; };
  // o quanto ele rende hoje: a média, o lugar em campo, a moral, a inspiração, a condição e se está jogando de má vontade
  const rende = (j, lugar) => media(j) * fit(j.p, lugar || j.p) + (j.m - 60) / 100 * 0.7 + (hiDe(j) - 50) / 50 * PESO_HI - Math.max(0, 88 - j.cd) / 100 * 2.2 - (j.mv && j.mv > S.sem ? 1.3 : 0) - (j.rt != null ? Math.max(0, 90 - j.rt) / 100 * 1.3 : 0);   // (8.5.0) rt: o ritmo de jogo de quem volta de lesão
  const papeis = (f) => ED.papeis11(f || S.tat.form);
  function escalar(manter) { if (S.capitao && !acha(S.capitao)) S.capitao = 0;   // (8.23.0) o capitão saiu do clube
                                                // completa (ou refaz) os 11 e o banco com quem pode jogar
    const P = papeis(), usa = new Set(), T2 = new Array(11).fill(0);
    if (manter) P.forEach((lu, i) => { const j = acha(S.tit[i]); if (podeJogar(j) && !usa.has(j.id)) { T2[i] = j.id; usa.add(j.id); } });
    const L = P.map((lu, i) => [lu, i]).filter(([, i]) => !T2[i]).sort((a, b) => (a[0] === 'GK' ? -1 : 0) - (b[0] === 'GK' ? -1 : 0));
    for (const [lu, i] of L) { let m = null, v = -9; for (const j of S.jog) { if (usa.has(j.id) || !podeJogar(j)) continue; const q = rende(j, lu) - (j.p !== lu ? 0.25 : 0); if (q > v) { v = q; m = j; } } if (m) { T2[i] = m.id; usa.add(m.id); } }
    S.tit = T2; const R = S.jog.filter((j) => !usa.has(j.id) && podeJogar(j)).sort((a, b) => rende(b) - rende(a)), bco = [], quer = ['GK', 'DEF', 'MID', 'FWD', 'DEF', 'MID', 'FWD'];
    if (manter) for (const id of S.bco) if (R.some((j) => j.id === id) && bco.length < 7) bco.push(id); for (const q of quer) { if (bco.length >= 7) break; const j = R.find((x) => x.p === q && !bco.includes(x.id)); if (j && !(manter && bco.map(acha).some((x) => x && x.p === q && q === 'GK'))) bco.push(j.id); } for (const j of R) if (bco.length < 7 && !bco.includes(j.id)) bco.push(j.id); S.bco = bco;
  }
  // (9.3.0, bug do Unai) O BANCO DE HOJE: quem se machucou, foi suspenso ou saiu do clube depois da última escalação sai da lista, e a vaga é de quem pode jogar. Era assim que um machucado aparecia numa sugestão do auxiliar
  function banco() { const ok = (id) => podeJogar(acha(id)) && !S.tit.includes(id), L = S.bco.filter((id, i) => ok(id) && S.bco.indexOf(id) === i); if (L.length === S.bco.length && L.length) return S.bco; const R = S.jog.filter((j) => ok(j.id) && !L.includes(j.id)).sort((a, b) => rende(b) - rende(a)); if (!L.some((id) => acha(id).p === 'GK')) { const g = R.find((j) => j.p === 'GK'); if (g) { L.unshift(g.id); R.splice(R.indexOf(g), 1); } } while (L.length < 7 && R.length) L.push(R.shift().id); S.bco = L.slice(0, 7); return S.bco; }
  const faltam = () => S.tit.filter((id) => !podeJogar(acha(id))).length;
  // a força por setor de uma escalação [{ v, lu }] (v = o quanto rende)
  function setores(L) { const s = { GK: [], DEF: [], MID: [], FWD: [] }; for (const x of L) s[x.lu].push(x.v); const md = (l, d) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : d), g = md(L.map((x) => x.v), 3); return { gk: md(s.GK, g - 1), def: md(s.DEF, g), mid: md(s.MID, g), fwd: md(s.FWD, g), n: L.length }; }
  const meusSetores = () => { const P = papeis(); return setores(S.tit.map((id, i) => { const j = acha(id); return j ? { v: rende(j, P[i]), lu: P[i] } : null; }).filter(Boolean)); };
  const mediaTime = () => { const L = S.tit.map(acha).filter(Boolean); return L.length ? L.reduce((s, j) => s + media(j), 0) / L.length : 3; };
  // ---- o encaixe
  //   MCS[com a bola dele][sem a bola do outro]: o quanto aquele jeito de atacar fura aquela defesa
  const MCS = { posse: { alta: -0.4, media: 0.12, baixa: -0.25, homem: 0.55 }, direto: { alta: 0.75, media: 0, baixa: -0.6, homem: 0.1 }, pontas: { alta: 0, media: 0.22, baixa: 0.55, homem: -0.38 }, centro: { alta: 0.15, media: -0.32, baixa: -0.35, homem: 0.65 }, contra: { alta: 0.8, media: -0.05, baixa: -0.85, homem: 0.2 } };
  const DES = { '4-4-2': [4, 4, 2, 1], '4-3-3': [4, 3, 3, 1.35], '5-3-2': [5, 3, 2, 0.85], '3-5-2': [3, 5, 2, 1.05], '4-2-3-1': [4, 4.6, 1.8, 1.15], '4-1-2-1-2': [4, 4.4, 2, 0.6], '3-4-3': [3, 4, 3, 1.35] };   // [defesa, meio, ataque, largura]
  const CASA_FC = { pontas: { '4-3-3': 0.2, '3-4-3': 0.2, '4-2-3-1': 0.08, '4-4-2': 0.05, '4-1-2-1-2': -0.3, '5-3-2': -0.12 }, centro: { '4-1-2-1-2': 0.25, '4-2-3-1': 0.12, '3-5-2': 0.1, '4-3-3': -0.08 }, contra: { '5-3-2': 0.22, '4-4-2': 0.12, '4-2-3-1': 0.08, '3-4-3': -0.1 }, posse: { '3-5-2': 0.18, '4-2-3-1': 0.12, '4-3-3': 0.1, '5-3-2': -0.12 }, direto: { '4-4-2': 0.18, '3-4-3': 0.12, '5-3-2': 0.05, '4-2-3-1': -0.08 } };
  function ataqueContra(a, b) {                                          // quanto o ataque de a ganha (ou perde) contra a defesa de b, em pontos de habilidade
    const A = DES[a.form], B = DES[b.form]; let v = 0.28 * (A[2] - (B[0] - 2)) - 0.12 + 0.15 * (A[1] - B[1]) + 0.24 * (A[3] - B[3]) + MCS[a.com][b.sem] + ((CASA_FC[a.com] || {})[a.form] || 0);
    v += (a.linha || 0) * 0.14 + (a.ritmo || 0) * 0.13; const lb = b.linha || 0;
    if (lb > 0) v += a.com === 'direto' || a.com === 'contra' ? 0.34 : 0.06; if (lb < 0) v += a.com === 'pontas' ? 0.04 : -0.16;
    if (b.sem === 'baixa') v -= 0.1; if (b.sem === 'alta') v += 0.04; if ((b.ritmo || 0) < 0) v -= 0.07;
    if (a.foco && a.foco !== 'n') v += b.fraco && a.foco === b.fraco ? 0.3 : -0.06;
    if (b.marca) v -= 0.2; if (a.marca) v -= 0.09; return v;
  }
  // (8.23.0) medindo a chance de verdade, trocar de plano na hora do jogo levava 30% de vitória para 80%: o encaixe vale 0,72 do que valia e plano sem treino (entrosamento abaixo de 50) custa mais. Quem treina um plano ganha com ele
  const K_ENC = 0.72; function encaixe(a, b) { return { ata: clamp(ataqueContra(a, b) * K_ENC + (a.ent || 0), -1, 1), def: clamp(-ataqueContra(b, a) * K_ENC + (a.ent || 0), -1, 1) }; }
  const pesoEnt = (e) => (e - 50) / 50 * (e < 50 ? 0.66 : 0.38);
  const entros = () => { const E = S.ent, q = (g, k) => (E[g + k] == null ? 20 : E[g + k]); return (q('f', S.tat.form) + q('c', S.tat.com) + q('s', S.tat.sem)) / 3; };
  const minhaTat = () => Object.assign({}, S.tat, { ent: pesoEnt(entros()) + (S.eq.some((e) => e.c === 'auxiliar') ? nivelEq('auxiliar') * 0.02 : 0) + (S.aux && S.aux.tr === 'estrategista' ? 0.06 : 0) });
  function tatDe(k) {                                                    // a tática do adversário: a identidade dele, com um ponto fraco e uma variação por jogo. (8.12.0) sorteada pela semana do jogo: o que se estuda nas semanas antes é o que ele joga
    if (S.adv && S.adv.k === k) return S.adv.t; let iw = S.iw; for (let i = S.iw; i < S.cal.length; i++) { const J = jogoDe(i); if (J) { if (J.adv === k) iw = i; break; } } const t = time(k), r = rndDe(semDe(k + '|' + S.temp + '|' + iw)), par = t.am ? { com: t.com, sem: t.sem } : parDaTatica(t.tatica, t);
    const T3 = { form: DES[t.formacao] ? t.formacao : '4-4-2', com: par.com, sem: par.sem, linha: r() < 0.25 ? 1 : r() < 0.3 ? -1 : 0, ritmo: r() < 0.25 ? 1 : r() < 0.25 ? -1 : 0, foco: 'n', fraco: ['e', 'c', 'd'][Math.floor(r() * 3)], ent: 0.05 };
    if (r() < 0.3) T3.com = COMS[Math.floor(r() * 5)]; if (r() < 0.3) T3.sem = SEMS[Math.floor(r() * 4)]; return T3;
  }
  function melhorTatica(b, form) {                                       // a sugestão do auxiliar: o que mais encaixa contra b (o entrosamento conta)
    let m = null, v = -9; for (const f of form ? [form] : FORMS) for (const c of COMS) for (const s of SEMS) { const E = S.ent, q = (g, k) => (E[g + k] == null ? 20 : E[g + k]), t = { form: f, com: c, sem: s, linha: 0, ritmo: 0, foco: 'n', ent: pesoEnt((q('f', f) + q('c', c) + q('s', s)) / 3) }, e = encaixe(t, b), n = e.ata + e.def; if (n > v) { v = n; m = t; } } return m;
  }

  // (8.23.0) trocar a formação remonta os 11 (era do mestrePaineis.js): cada um vai para um lugar da posição dele; o que sobrar é de quem render mais ali (do campo ou do banco)
  function remontar(f) {
    const t0 = S.tit.map(acha).filter((j) => j && podeJogar(j)), b0 = S.bco.map(acha).filter((j) => j && podeJogar(j)); S.tat.form = f; const PA = papeis(), T2 = new Array(11).fill(0), usa = new Set(), por = (L, i) => { const lu = PA[i], q = L.filter((j) => !usa.has(j.id)).map((j) => [j, rende(j, lu) - (j.p !== lu ? 0.25 : 0)]).sort((a, c) => c[1] - a[1])[0]; if (q) { T2[i] = q[0].id; usa.add(q[0].id); } };
    PA.forEach((lu, i) => por(t0.filter((j) => j.p === lu), i)); PA.forEach((lu, i) => { if (!T2[i]) por(t0.concat(b0), i); }); S.tit = T2; S.bco = b0.concat(t0).filter((j) => !usa.has(j.id)).slice(0, 7).map((j) => j.id); escalar(true);
  }
  // (8.23.0, pedido do Herick) A SUGESTÃO DO AUXILIAR É MEDIDA: as que mais encaixam são postas em campo de verdade (com os meus jogadores, a linha, o ritmo e o lado) e ganha a de maior chance de vencer. O auxiliar sem nível só mexe no jeito de jogar; com nível 1, também na linha, no ritmo e no lado; com nível 2, na formação.
  //   sugestao(J, ve) devolve { t: a tática, v: a chance com ela, v0: a de agora, igual: já é a nossa }. ve: o auxiliar enxerga o ponto fraco deles (o lado do ataque). Guardada até algo mudar (_sg)
  let sgC = '', sgV = null;
  const naoMexe = (fn) => { const a = [S.tat, S.tit, S.bco]; S.tat = Object.assign({}, a[0]); S.tit = a[1].slice(); S.bco = a[2].slice(); try { return fn(); } finally { [S.tat, S.tit, S.bco] = a; } };
  function sugestao(J, ve) {
    if (!J) return null; const b = S.adv && S.adv.k === J.adv ? S.adv.t : tatDe(J.adv), ch = JSON.stringify([S.sem, J.adv, S.tat, S.tit, S.bco, b, ve ? 1 : 0, S.clima || 0, S.tit.map((i) => { const j = acha(i); return j ? Math.round(rende(j) * 50) : 0; })]); if (ch === sgC) return sgV;
    const E = S.ent, q = (g, k) => (E[g + k] == null ? 20 : E[g + k]), R = [], v0 = chances(J).v, lv = nivelEq('auxiliar') + (S.aux && S.aux.tr === 'estrategista' ? 1 : 0); for (const f of lv >= 2 ? FORMS : [S.tat.form]) for (const c of COMS) for (const s of SEMS) { const t = { form: f, com: c, sem: s, linha: 0, ritmo: 0, foco: 'n', ent: pesoEnt((q('f', f) + q('c', c) + q('s', s)) / 3) }, e = encaixe(t, b); R.push([e.ata + e.def, t]); } R.sort((x, y) => y[0] - x[0]); const L = R.slice(0, 5).concat(R.filter((x) => x[1].form === S.tat.form).slice(0, 4)).map((x) => x[1]);
    let m = null, v = -1; const prova = (t) => naoMexe(() => { if (t.form !== S.tat.form) remontar(t.form); Object.assign(S.tat, t); return chances(J).v; }), limpa = (t) => ({ form: t.form, com: t.com, sem: t.sem, linha: t.linha, ritmo: t.ritmo, foco: t.foco, marca: t.marca || 0 }); for (const t0 of L) { const t = limpa(t0), x = prova(t); if (x > v) { v = x; m = t; } }
    for (const k of lv < 1 ? [] : [['linha', [-1, 1]], ['ritmo', [-1, 1]], ['foco', ve ? [b.fraco] : []], ['marca', [1]]]) for (const x of k[1]) { const t = Object.assign({}, m, { [k[0]]: x }), y = prova(t); if (y > v) { v = y; m = t; } } const eu = limpa(S.tat); sgC = ch; sgV = { t: v > v0 ? m : eu, v: Math.max(v, v0), v0, igual: v <= v0 }; return sgV;
  }

  // ============================================================================================ A FORÇA DOS OUTROS
  const cacheF = {};
  function forca(k) {                                                    // { gk, def, mid, fwd, media } do time k, com o ajuste deste save
    if (k === 'eu') { const s = meusSetores(); return Object.assign(s, { media: mediaTime() }); }
    let b = cacheF[k]; if (!b) { if (ehAm(k)) { const r = rndDe(semDe('f|' + k)), a = () => r2((r() - 0.5) * 0.8), g = 4.2 + (r() - 0.5) * 1.2; b = { gk: g + a(), def: g + a(), mid: g + a(), fwd: g + a() }; } else if (ehVz(k)) { const f = VZ.forcaTime(timeVz(k)); b = { gk: f.gk - 0.8, def: f.def - 0.8, mid: f.mid - 0.8, fwd: f.fwd - 0.8 }; } else { const f = SB.forcaTime(SB.TIME_DE[k]); b = { gk: f.gk, def: f.def, mid: f.mid, fwd: f.fwd }; } b.media = (b.gk + b.def * 4 + b.mid * 4 + b.fwd * 2) / 11; cacheF[k] = b; }
    const d = S.fz[k] || 0; return { gk: b.gk + d, def: b.def + d, mid: b.mid + d, fwd: b.fwd + d, media: b.media + d };
  }
  // o elenco do adversário no formato do motor (16 ou mais), já com o ajuste do save e sem quem eu contratei
  const cacheE = {};
  function elencoAdv(k) {
    const c = cacheE[k]; if (c && c.t === S.temp && c.n === (S.lev[k] || []).length) return c.L; const f = forca(k), t = time(k); let L;
    if (ehAm(k) || ehVz(k)) {
      const r = rndDe(semDe('el|' + k + '|' + S.temp)), nomes = ehVz(k) ? t.elenco.slice() : [], pap = ED.papeis11(t.formacao).concat(['GK', 'DEF', 'MID', 'FWD', 'MID']);
      L = pap.map((p, i) => { const sem = Math.floor(r() * 4294967295) >>> 0, alvo = clamp({ GK: f.gk, DEF: f.def, MID: f.mid, FWD: f.fwd }[p] + (r() - 0.5) * 0.9 - (i > 10 ? 0.4 : 0), 1.5, 9.5), h = ED.gerarHab(alvo, p, sem); let nv = String(nomes[i] || '').split(':')[0]; if (nv && fg() === 'F' && !/:F$/.test(nomes[i])) nv = window.FemininoFJS.apelido(nv); return Object.assign({ enfeites: null }, aparenciaDoJogador(sem, fg()), { nome: nv || nomeNovo(ehVz(k) ? undefined : k.split('_')[1] === 'BR' ? undefined : k.split('_')[1]), genero: fg(), semente: sem, pos: p, titular: i < 11, hab: h, media: r1(ED.mediaPos(h, p)) }); });   // (8.15.0) o ":F" do elenco da várzea é a marca de jogadora, não parte do nome
    } else L = SB.elencoB(t).map((j) => { const d = S.fz[k] || 0, o = Object.assign({}, j); if (d) { o.hab = {}; for (const h in j.hab) o.hab[h] = clamp(j.hab[h] + d, 1, 10); o.media = r1(j.media + d); } if ((S.lev[k] || []).includes(j.nome)) { const sem = semDe(k + j.nome), h = ED.gerarHab(clamp(o.media - 0.35, 2, 9.5), j.pos, sem); return Object.assign({ enfeites: null }, aparenciaDoJogador(sem, fg()), { nome: nomeNovo(t.pais), genero: fg(), semente: sem, pos: j.pos, titular: j.titular, hab: h, media: r1(ED.mediaPos(h, j.pos)) }); } return o; });
    cacheE[k] = { t: S.temp, n: (S.lev[k] || []).length, L }; return L;
  }

  // ============================================================================================ OS CAMPEONATOS
  const nSobe = () => (S.pais === 'BR' ? 4 : S.pais === 'BO' || S.pais === 'CL' || S.pais === 'CO' ? 2 : 3);
  const nomeDiv = (d) => { d = d || S.div; return d === 'A' || d === 'B' ? MU.PAISES[S.pais][d === 'A' ? 'liga' : 'liga2'] : NOME_DIV[d]; };
  const listaReal = (d) => { const p = S.pais, L = SB.editar.LISTAS; return (p === 'BR' ? (d === 'A' ? L.A : d === 'B' ? L.B : L.C) : L[p + (d === 'A' ? '' : d === 'B' ? '2' : '3')] || []).map((t) => t.k); };
  function montarLigas() {                                               // quem está em cada divisão deste save (as chaves)
    S.ligas = { A: listaReal('A'), B: listaReal('B'), C: listaReal('C') };
    const am = AMADORES[S.pais].map((n, i) => 'am_' + S.pais + '_' + i);
    S.ligas.V = S.pais === 'BR' ? VZ.TIMES_VZ.map((t) => 'vz_' + t.k).slice(0, 9) : am.slice(0, 9); S.ligas.Q = am.slice(9, 18); S.am = am.filter((k) => !S.ligas.V.includes(k) && !S.ligas.Q.includes(k));
    for (const k of S.ligas.Q) S.fz[k] = 0.85;                             // o Acesso é um degrau acima da várzea
  }
  function rodadas(n, dois) {                                            // todos contra todos (o método do círculo), com mando alternado
    const N = n % 2 ? n + 1 : n, a = Array.from({ length: N }, (_, i) => i), R = [];
    for (let r = 0; r < N - 1; r++) { const L = []; for (let i = 0; i < N / 2; i++) { const x = a[i], y = a[N - 1 - i]; if (x < n && y < n) L.push((r + i) % 2 ? [y, x, -1, -1] : [x, y, -1, -1]); } R.push(L); a.splice(1, 0, a.pop()); }
    const ordem = embaralha(R.map((_, i) => i)), I = ordem.map((i) => R[i]); return dois ? I.concat(I.map((L) => L.map(([c, f]) => [f, c, -1, -1]))) : I;
  }
  function montarTemporada() {
    const ts = embaralha(['eu'].concat(S.ligas[S.div].filter((k) => k !== 'eu'))), n = ts.length; S.comp = { div: S.div, ts, R: rodadas(n, n <= 24), r: 0 }; if (S.ligas[S.div].includes('eu') === false) S.ligas[S.div] = ts.slice();
    const T3 = S.comp.R.length, meio = Math.floor(T3 / 2), cal = [{ t: 'pre' }, { t: 'pre' }, { t: 'pre' }, { t: 'pre' }]; S.copa = null;
    let datas = []; if (S.div === 'A' || S.div === 'B') { montarCopa(); datas = [0, 1, 2, 3, 4].map((i) => Math.round((i + 1) * T3 / 6.2)); }
    for (let r = 0; r < T3; r++) { if (r === meio) cal.push({ t: 'pausa' }, { t: 'pausa' }); const c = datas.indexOf(r); if (c >= 0) cal.push({ t: 'C', f: c }); cal.push({ t: 'L', r }); } cal.push({ t: 'fim' }); S.cal = cal; S.iw = 0;
    S.arti = {}; S.metaS = metaDaTemporada(); for (const j of S.jog) { j.rp = r2(rendimento(j)); j.st = { j: 0, g: 0, a: 0, n: 0 }; j.am = 0; j.nu = []; j.v0 = valorDe(j); }
    if (INT) INT.montar();                                                // (9.4.0) as datas das continentais e dos Mundiais entram no calendário
  }
  function metaDaTemporada() { const f = S.comp.ts.map((k) => [k, k === 'eu' ? mediaTime() : forca(k).media]).sort((a, b) => b[1] - a[1]), p = f.findIndex((x) => x[0] === 'eu') + 1, n = f.length; return clamp(Math.round(p * 0.85), S.div === 'A' ? 1 : 1, S.div === 'V' || S.div === 'Q' ? 6 : n - nSobe()); }
  function montarCopa() {
    const T3 = ['eu'].concat(S.ligas.A.concat(S.ligas.B).filter((k) => k !== 'eu').sort((a, b) => forca(b).media - forca(a).media).slice(0, 31)); for (const k of (S.ligas.C || []).concat(S.ligas.Q, S.ligas.V)) if (T3.length < 32 && !T3.includes(k)) T3.push(k); const P = embaralha(T3);   // (8.23.0) ligas pequenas: completa com quem está mais embaixo
    S.copa = { f: 0, J: [], vivo: true, camp: '' };
    const pares = []; for (let i = 0; i < 32; i += 2) pares.push([P[i], P[i + 1], -1, -1, null]); S.copa.J = [pares];
  }
  const FASES = [X('Fase de 32', 'Round of 32', 'Ronda de 32', 'Trentaduesimi', 'Seizièmes'), X('Oitavas de final', 'Round of 16', 'Octavos de final', 'Ottavi di finale', 'Huitièmes de finale'), X('Quartas de final', 'Quarter-finals', 'Cuartos de final', 'Quarti di finale', 'Quarts de finale'), X('Semifinal', 'Semi-final', 'Semifinal', 'Semifinale', 'Demi-finale'), X('Final', 'Final', 'Final', 'Finale', 'Finale')];
  function tabela(C) {
    C = C || S.comp; const L = C.ts.map((k, i) => ({ i, k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, u: '' }));
    for (const R of C.R) for (const [c, f, a, b] of R) { if (a < 0) continue; const A = L[c], B = L[f]; A.j++; B.j++; A.gp += a; A.gc += b; B.gp += b; B.gc += a; if (a > b) { A.v++; A.p += 3; B.d++; A.u += 'v'; B.u += 'd'; } else if (a < b) { B.v++; B.p += 3; A.d++; A.u += 'd'; B.u += 'v'; } else { A.e++; B.e++; A.p++; B.p++; A.u += 'e'; B.u += 'e'; } }
    L.sort((x, y) => y.p - x.p || y.v - x.v || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || x.i - y.i); L.forEach((x, i) => { x.ps = i + 1; }); return L;
  }
  const minhaPos = () => (tabela().find((x) => x.k === 'eu') || { ps: 1 }).ps;
  // o jogo da semana iw: { tipo: 'L' | 'C', adv, casa, r, fase } ou null
  function jogoDe(iw) {
    const c = S.cal[iw == null ? S.iw : iw]; if (!c) return null;
    if (c.t === 'L') { const eu = S.comp.ts.indexOf('eu'), g = S.comp.R[c.r].find((x) => x[0] === eu || x[1] === eu); if (!g || g[2] >= 0) return null; const casa = g[0] === eu; return { tipo: 'L', r: c.r, casa, adv: S.comp.ts[casa ? g[1] : g[0]], nome: nomeDiv(), g }; }
    if (c.t === 'C') { const J = S.copa && S.copa.J[c.f]; if (!J) return null; const g = J.find((x) => x[0] === 'eu' || x[1] === 'eu'); if (!g || g[2] >= 0) return null; const casa = g[0] === 'eu'; return { tipo: 'C', f: c.f, casa: c.f === 4 ? casa : casa, neutro: c.f === 4, adv: casa ? g[1] : g[0], nome: MU.PAISES[S.pais].copa, fase: FASES[c.f], g }; } if (c.t === 'N') return INT ? INT.jogo(c) : null; return null;   // (9.4.0) 'N': uma competição de fora (mestreMundial.js)
  }
  function proximo() { for (let i = S.iw; i < S.cal.length; i++) { const j = jogoDe(i); if (j) return Object.assign(j, { em: i - S.iw }); } return null; }
  // ---- placar simulado entre dois times
  const poisson = (l) => { let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; };
  function gols(A, B, casa, mc) { const at = A.fwd * 0.5 + A.mid * 0.35 + A.def * 0.15, df = B.gk * 0.3 + B.def * 0.45 + B.mid * 0.25; return clamp(1.22 * Math.exp(0.52 * (at - df)) * (mc || (casa ? 1.14 : 0.94)), 0.12, 5.5); }
  function placar(kc, kf) { const A = forca(kc), B = forca(kf); return [poisson(gols(A, B, true)), poisson(gols(B, A, false))]; }
  function rodarOutros(c) {                                              // os outros jogos da rodada (ou da fase da copa)
    if (c.t === 'N') { if (INT) INT.passar(c); return; }
    if (c.t === 'L') for (const g of S.comp.R[c.r]) { const a = S.comp.ts[g[0]], b = S.comp.ts[g[1]]; if (g[2] >= 0 || a === 'eu' || b === 'eu') continue; const p = placar(a, b); g[2] = p[0]; g[3] = p[1]; }
    if (c.t === 'C' && S.copa && S.copa.J[c.f]) {
      const J = S.copa.J[c.f]; for (const g of J) { if (g[2] < 0 && g[0] !== 'eu' && g[1] !== 'eu') { const p = placar(g[0], g[1]); g[2] = p[0]; g[3] = p[1]; if (p[0] === p[1]) g[4] = sorte(0.5) ? 0 : 1; } }
      const v = J.map((g) => (g[2] < 0 ? null : g[2] > g[3] ? g[0] : g[3] > g[2] ? g[1] : g[g[4] || 0])); if (v.every(Boolean)) { if (v.length > 1) { const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1], -1, -1, null]); S.copa.J[c.f + 1] = P; S.copa.f = c.f + 1; } else S.copa.camp = v[0]; }
      S.copa.vivo = v.includes('eu');
    }
  }

  // ============================================================================================ O DINHEIRO
  const nivelEq = (c) => S.eq.filter((e) => e.c === c).reduce((m, e) => Math.max(m, e.nv), 0);   // o melhor profissional daquele cargo (0 = ninguém)
  function mexer(v, cat, rot, ...a) {                                    // entra (+) ou sai (-) dinheiro; cat = a linha das finanças
    v = Math.round(v); if (!v) return 0; S.din += v; const F = S.fin; F.sem[cat] = (F.sem[cat] || 0) + v; F.temp[cat] = (F.temp[cat] || 0) + v; if (rot) { S.ext.unshift([S.sem, v, rot, a]); if (S.ext.length > 60) S.ext.length = 60; } return v;
  }
  const folha = () => S.jog.reduce((s, j) => s + j.c, 0) + Math.round((S.empr || []).reduce((s, e) => s + e.j.c * (1 - e.pg), 0)), folhaEq = () => S.eq.reduce((s, e) => s + e.s, 0);
  const manutencao = () => Object.keys(PRED).reduce((s, k) => s + PRED[k].ma[S.pred[k]], 0);
  const divida = () => Math.max(0, -S.din) + S.emp.reduce((s, e) => s + e.falta, 0) + S.contas.reduce((s, c) => s + (c.ad ? c.v : 0), 0);
  const limiteCred = () => LIMITE[S.div] * 0.12;                           // com o caixa abaixo disso, ninguém vende fiado para o clube
  const podeGastar = (v) => S.din - v >= -limiteCred();
  const capacidade = () => Math.round(LUGARES[S.pred.estadio] * (S.obras.some((o) => o.k === 'estadio') ? 0.7 : 1));
  function publico(advK, tipo) {                                         // quanta gente vai: torcida, humor, preço, adversário e o tamanho do estádio
    const adv = forca(advK).media, p = S.ingresso / INGRESSO[S.div], preco = p <= 1 ? 1 + (1 - p) * 0.55 : Math.max(0.08, 1 - (p - 1) * 0.95), hum = 0.35 + S.hum / 100 * 0.95, atra = 1 + clamp((adv - mediaTime()) * 0.12, -0.12, 0.25) + (tipo === 'C' ? 0.2 : tipo === 'N' ? 0.35 : 0);
    const quer = S.fas * { V: 0.42, Q: 0.18, B: 0.085, A: 0.026 }[S.div] * hum * preco * atra * entre(0.9, 1.1); return Math.round(Math.min(capacidade(), Math.max(20, quer)));
  }
  const tvSemana = () => Math.round(({ V: 0, Q: 1.6e3, B: 175e3, A: 2.0e6 })[S.div] * (MU.PAISES[S.pais].sal || 1) * (S.div === 'A' || S.div === 'B' ? 1.12 - 0.012 * (S.posAnt || 10) : 1));
  const lojaSemana = () => Math.round(S.fas * (0.008 + 0.034 * ef('loja')) * (0.4 + S.hum / 100) * (S.div === 'A' ? 0.9 : S.div === 'B' ? 1.3 : 3.5) * (S.craqueLoja && S.craqueLoja > S.sem ? 1.6 : 1));
  const patroSemana = () => S.pat.reduce((s, p) => s + p.v, 0) + (S.nomeEst ? S.nomeEst.v : 0);   // (8.5.0) nomeEst: o nome do estádio vendido { id, v, ate }
  function previsao() { return { entra: patroSemana() + tvSemana() + lojaSemana() + Math.round(bilheteriaMedia()), sai: folha() + folhaEq() + manutencao() + S.emp.reduce((s, e) => s + e.par, 0) }; }
  const bilheteriaMedia = () => { const n = S.cal.filter((c) => c.t === 'L').length; return publico(S.comp.ts.find((k) => k !== 'eu'), 'L') * S.ingresso * n / 2 / Math.max(1, S.cal.filter((c) => !c.m).length); };
  function fecharSemana() {                                              // o caixa da semana. Devolve as linhas (o cartão da semana mostra)
    const F = S.fin; F.ant = F.sem; F.sem = {};
    mexer(patroSemana(), 'pat'); mexer(tvSemana(), 'tv'); mexer(lojaSemana(), 'loja');
    const deve = folha() + folhaEq(); if (S.din < -limiteCred() && sorte(0.75)) { S.atraso = (S.atraso || 0) + 1; S.contas.push({ id: ++S.nId, n: TX.cSal, a: [], v: deve, em: S.sem + 2, ad: 0, sal: 1 }); for (const j of S.jog) { j.m = clamp(j.m - 4, 5, 100); j.r = clamp(j.r - 2, 0, 100); } msg('dinheiro', TX.mAtraso); } else { mexer(-folha(), 'sal'); mexer(-folhaEq(), 'eq'); if (S.atraso) S.atraso = Math.max(0, S.atraso - 1); }
    mexer(-manutencao(), 'man');
    for (const e of S.emp.slice()) { mexer(-Math.min(e.par, e.falta), 'emp'); e.falta -= e.par; if (e.falta <= 0) { S.emp.splice(S.emp.indexOf(e), 1); msg('dinheiro', TX.mQuitou); } }
    if (S.din < 0) { const j = Math.round(-S.din * (nivelEq('contador') ? 0.011 - nivelEq('contador') * 0.0009 : 0.011)); mexer(-j, 'juro'); S.verm = (S.verm || 0) + 1; } else S.verm = Math.max(0, (S.verm || 0) - 3);
    if (S.sem % 4 === 0) novasContas(); vencerContas();
    F.cx.push(Math.round(S.din)); if (F.cx.length > 60) F.cx.shift();
  }
  function novasContas() {                                               // as contas do mês: dá para pagar ou adiar
    const u = U[S.div] * 1000, L = [[TX.cLuz, 0.5], [TX.cImposto, 0.9], [TX.cViagem, 0.7], [TX.cAgua, 0.3], [TX.cMaterial, 0.45], [TX.cSeguro, 0.6]]; for (const [n, p] of embaralha(L).slice(0, S.div === 'V' ? 1 : 2)) S.contas.push({ id: ++S.nId, n, a: [], v: arred(u * p * entre(0.7, 1.35) * (S.pres.tr === 'negociador' ? 0.9 : 1)), em: S.sem + 3, ad: 0 });
  }
  function pagarConta(id) { const c = S.contas.find((x) => x.id === id); if (!c || !podeGastar(c.v)) return false; mexer(-c.v, 'conta', TX.xConta, { k: c.n }); S.contas.splice(S.contas.indexOf(c), 1); if (c.sal) for (const j of S.jog) j.m = clamp(j.m + 3, 0, 100); return true; }
  function adiarConta(id) { const c = S.contas.find((x) => x.id === id); if (!c || c.ad >= 3) return false; c.ad++; c.v = arred(c.v * (1.1 + 0.04 * c.ad)); c.em = S.sem + 4; S.rep = clamp(S.rep - 0.15, 1, 100); return true; }
  function vencerContas() { for (const c of S.contas.slice()) if (c.em <= S.sem) { mexer(-Math.round(c.v * 1.15), 'conta', TX.xProtesto, { k: c.n }); S.contas.splice(S.contas.indexOf(c), 1); S.rep = clamp(S.rep - 0.8, 1, 100); humPat(-3); msg('dinheiro', TX.mProtesto, { k: c.n }); } }
  function ofertasBanco() { const b = Math.max(2000, (patroSemana() + tvSemana() + lojaSemana() + bilheteriaMedia()) * 1), taxa = 1.12 + (S.din < 0 ? 0.1 : 0) + S.emp.length * 0.08 - nivelEq('contador') * 0.015; return [[8, 20], [18, 40], [36, 80]].map(([k, n]) => { const v = arred(b * k), t = arred(v * (taxa + n * 0.0022)); return { v, n, t, par: Math.ceil(t / n) }; }); }
  function pegarEmprestimo(o) { if (S.emp.length >= 3 || divida() > LIMITE[S.div] * 0.7) return false; S.emp.push({ v: o.v, falta: o.t, par: o.par }); mexer(o.v, 'emp', TX.xEmp); return true; }
  // a situação com os credores: 0 tranquilo, 1 aviso, 2 perigo, 3 acabou (falência ou SAF)
  function risco() { const d = divida(), L = LIMITE[S.div], v = S.verm || 0; if (d > L * 2.5 && v > 26 || d > L && v > 90 || d > L * 0.25 && v > 150) return 3; if (d > L * 0.6 || v > 80) return 2; if (d > L * 0.2 || v > 30 || S.din < -limiteCred()) return 1; return 0; }

  // ============================================================================================ A TORCIDA, A IMAGEM E OS PATROCÍNIOS
  const humPat = (d, id) => { for (const p of S.pat) if (!id || p.id === id) p.h = clamp(p.h + d, 0, 100); };
  function humor(d) { S.hum = clamp(S.hum + d, 0, 100); }
  function torcida(p) { S.fas = Math.max(120, Math.round(S.fas * (1 + p))); }
  const degrauPat = () => clamp({ V: 1, Q: 1.6, B: 3, A: 4.2 }[S.div] + (S.rep - REP_DIV[S.div]) * 0.045 + nivelEq('comercial') * 0.12, 1, 5);
  // (8.23.0, pedido do Herick) MARCA GRANDE É DA SÉRIE A. O degrau mais alto que aparece em cada divisão: várzea 1 (o comércio do bairro), Torneio de Acesso 2, Série B 3, Série A 4 e 5.
  //   Na Série B, só fazendo boa campanha (entre os 4 primeiros, depois da 8ª rodada, com a torcida contente) e raramente (12%) uma marca de degrau 4 aparece. O degrau 5, só para quem está na metade de cima da A
  function tetoPat() { const r = S.comp ? S.comp.R.filter((R) => R.some((g) => g[2] >= 0)).length : 0; if (S.div === 'A') return r < 4 ? (S.rep >= 62 ? 5 : 4) : minhaPos() <= Math.ceil(S.comp.ts.length / 2) || S.rep >= 70 ? 5 : 4; if (S.div === 'B') return r >= 8 && minhaPos() <= 4 && S.hum >= 55 && sorte(0.12) ? 4 : 3; return S.div === 'Q' ? 2 : 1; }
  const RUBRICA = { V: 750, Q: 4200, B: 85e3, A: 850e3 };                  // quanto vale o patrocínio principal por semana em cada divisão
  function novaOfertaPat(slot) {
    const g = degrauPat(), tp = tetoPat(), n = tp === 4 && S.div === 'B' ? 4 : clamp(Math.round(g + entre(-0.7, 0.5)), S.div === 'A' ? 3 : 1, tp), usa = new Set(S.pat.map((p) => p.id).concat(S.ofPat.map((o) => o.id))), ls = marcasDoDegrau(n).concat(n > 1 ? marcasDoDegrau(n - 1) : []).filter((id) => !usa.has(id)); if (!ls.length) return null; const id = pick(ls);
    const q = (0.7 + S.hum / 100 * 0.5) * (0.75 + S.rep / 100 * 0.6) * (1 + (n - g) * 0.12) * (S.pres.tr === 'empresario' ? 1.15 : 1) * (S.aux && S.aux.tr === 'relacoes' ? 1.06 : 1) * (1 + nivelEq('comercial') * 0.045 + (ef('imprensa') - 1) * 0.05), v = arred(RUBRICA[S.div] * dfc().d * PESO_PAT[slot] * q * entre(0.82, 1.18) * (MU.PAISES[S.pais].sal || 1)), n2 = tabela().length;
    const ex = pick(['pos', 'hum', 'nada', 'gols', 'esc']); return { id, slot, v, lv: arred(v * entre(2, 5)), bv: arred(v * entre(0.4, 0.9)), t: int(1, 3), ex: ex === 'pos' ? ['pos', clamp(Math.round((S.metaS || 5) * entre(1, 1.4)), 1, n2 - 1)] : ex === 'hum' ? ['hum', int(35, 50)] : ex === 'gols' ? ['gols', Math.round(S.comp.R.length * entre(0.9, 1.2))] : [ex, 0], em: S.sem + 4, ped: 0 };
  }
  function negociarPat(of) {                                             // pedir mais: pode subir, manter ou irritar a marca
    of.ped++; const f = 0.42 + nivelEq('comercial') * 0.08 + (S.pres.tr === 'negociador' ? 0.1 : 0) + (S.hum - 50) / 250 - of.ped * 0.2; if (sorte(f)) { const k = entre(1.08, 1.22); of.v = arred(of.v * k); of.lv = arred(of.lv * k); return 'subiu'; } if (sorte(0.3 + of.ped * 0.14)) { S.ofPat.splice(S.ofPat.indexOf(of), 1); return 'saiu'; } return 'igual';
  }
  function assinarPat(of) { const v = S.pat.find((p) => p.slot === of.slot); if (v) { mexer(-arred(v.v * 4), 'multa', TX.xMultaPat, { m: v.id }); S.pat.splice(S.pat.indexOf(v), 1); } S.pat.push({ id: of.id, slot: of.slot, v: of.v, bv: of.bv, ate: S.temp + of.t - 1, ex: of.ex, h: 65 }); S.ofPat = S.ofPat.filter((o) => o !== of && o.id !== of.id && o.slot !== of.slot); mexer(of.lv, 'pat', TX.xLuvas, { m: of.id }); }
  const livresPat = () => SLOTS_PAT.filter((s) => !S.pat.some((p) => p.slot === s));

  // ============================================================================================ A EQUIPE, OS PRÉDIOS E OS OLHEIROS
  function novoProf(c, nv) { const g = sorte(0.34) ? 'F' : 'M', sem = Math.floor(rnd() * 4294967295) >>> 0; nv = nv || clamp(Math.round({ V: 1.2, Q: 1.8, B: 3, A: 3.9 }[S.div] + entre(-1, 1.2)), 1, 5); let n = nomeNovo(null, 'M'); if (g === 'F' && typeof NOMES_F !== 'undefined') n = pick(NOMES_F) + ' ' + (n.split(' ')[1] || ''); return { id: ++S.nId, c, n: n.trim(), g, sem, nv, s: arred(SAL_EQ[nv] * entre(0.8, 1.25)), f: S.temp + int(1, 2) }; }
  function renovarCandidatos() { const L = []; for (const c in CARGOS) { L.push(novoProf(c)); if (sorte(0.6)) L.push(novoProf(c)); } S.cand = L; }
  const vagasEq = () => 3 + Math.round(ef('adm') * 2);
  function contratarProf(id) { const p = S.cand.find((x) => x.id === id); if (!p) return 'x'; if (S.eq.length >= vagasEq()) return 'vagas'; if (S.eq.filter((e) => e.c === p.c).length >= CARGOS[p.c]) return 'cargo'; if (!podeGastar(p.s * 4)) return 'dinheiro'; mexer(-p.s * 2, 'eq', TX.xContrata, p.n); S.cand.splice(S.cand.indexOf(p), 1); S.eq.push(p); return 'ok'; }
  function demitirProf(id) { const p = S.eq.find((x) => x.id === id); if (!p) return; mexer(-p.s * 6, 'multa', TX.xRescisao, p.n); S.eq.splice(S.eq.indexOf(p), 1); S.neg = S.neg.filter((n) => n.ol !== id); }
  const obrasMax = () => (S.pred.adm >= 8 ? 3 : S.pred.adm >= 4 ? 2 : 1);   // (8.12.0) obras ao mesmo tempo: 1, 2 com a Administração no nível 4 e 3 (o limite) no nível 8
  function custoObra(k) { const n = S.pred[k] + 1; return n > PRED[k].max ? 0 : arred(PRED[k].cu[n] * (S.pres.tr === 'negociador' ? 0.92 : 1)); }
  function iniciarObra(k) { const n = S.pred[k] + 1, c = custoObra(k); if (n > PRED[k].max || S.obras.some((o) => o.k === k)) return 'x'; if (n > teto()) return 'teto'; if (S.obras.length >= obrasMax()) return 'fila'; if (!podeGastar(c)) return 'dinheiro'; mexer(-c, 'obra', TX.xObra, { p: k }); S.obras.push({ k, n, fim: S.sem + PRED[k].se[n], tot: PRED[k].se[n] }); return 'ok'; }
  // ---- o mercado
  // (8.23.0, pedido do Herick) A JANELA VALE EM TODAS AS DIVISÕES E PARA TUDO (contratar, comprar, vender, emprestar, trazer emprestado, dispensar): o começo (a pré-temporada e as 2 primeiras rodadas),
  //   o meio (a pausa e a semana seguinte) e o fim (a semana de encerrar). Fora dela só se renova contrato, sobe garoto da base e o olheiro viaja. janelaInfo(): { aberta, n: semanas até fechar ou abrir, q: 'ini' | 'meio' | 'fim' }
  const janelaEm = (iw) => { let c = S.cal[iw]; if (!c) return ''; while (c.t === 'N' && iw > 0) c = S.cal[--iw];   /* (9.4.0) uma data de fora segue a janela da semana de antes */ if (c.t === 'pre' || iw - S.cal.slice(0, iw).filter((x) => x.t === 'N').length < 6) return 'ini'; if (c.t === 'fim') return 'fim'; if (c.t === 'pausa' || S.cal[iw - 1] && S.cal[iw - 1].t === 'pausa') return 'meio'; return ''; };
  const janela = () => !!janelaEm(S.iw);
  function janelaInfo() { const q = janelaEm(S.iw); let n = 1; if (q) { while (S.iw + n < S.cal.length && janelaEm(S.iw + n)) n++; return { aberta: true, n, q }; } while (S.iw + n < S.cal.length && !janelaEm(S.iw + n)) n++; return { aberta: false, n, q: janelaEm(S.iw + n) || 'fim' }; }
  function renovarLivres() {                                             // quem está sem clube e topa conversar
    const m = mediaTime(), P = ['GK', 'DEF', 'DEF', 'DEF', 'MID', 'MID', 'MID', 'FWD', 'FWD', 'DEF', 'MID', 'FWD']; S.livres = S.livres.filter(() => sorte(0.6)); while (S.livres.length < 12) { const j = novoJogador({ p: P[S.livres.length], alvo: m + entre(-1.05, 0.16) }); j.c = arred(j.c * entre(1, 1.35)); S.livres.push(j); }
  }
  // quanto um jogador quer ganhar para vir (ou ficar)
  const pedeSalario = (j) => arred(salarioDe(media(j)) * (1 + Math.max(0, j.pt - media(j)) * 0.12) * (j.pe === 'ambicioso' ? 1.2 : 1) * (S.rep < 20 ? 1.1 : 1) * (S.pres.tr === 'negociador' ? 0.92 : 1) * dfc().m);
  // (8.5.0) o papel prometido pesa na resposta: 2 titular, 1 disputa a vaga, 0 compor o elenco (quem é bom quer jogar)
  const querPapel = (j, pl) => (pl == null ? 1 : pl === 2 ? 1.08 : pl === 1 ? 1 : media(j) > mediaTime() - 0.1 ? 0.88 : j.i < 21 ? 1 : 0.96);
  function contratarLivre(id, sal, anos, pl) {
    const j = S.livres.find((x) => x.id === id); if (!j) return 'x'; if (!janela()) return 'janela'; if (S.jog.length >= 28) return 'cheio'; if (!podeGastar(sal * 4)) return 'dinheiro'; const q = sal / pedeSalario(j) * querPapel(j, pl) * (S.adNeg ? 1.08 : 1); S.adNeg = 0; if (q < 0.97 && !sorte(clamp((q - 0.7) / 0.3, 0, 1) * 0.6)) { j.nao = (j.nao || 0) + 1; if (j.nao > 1) S.livres.splice(S.livres.indexOf(j), 1); return 'nao'; }
    S.livres.splice(S.livres.indexOf(j), 1); if (pl != null) j.pl = pl; j.de = ''; entrarNoElenco(j, sal, anos); mexer(-sal * 2, 'compra', TX.xLuvasJ, j.n); return 'ok';
  }
  function entrarNoElenco(j, sal, anos) { j.c = sal; j.f = S.temp + anos - 1; j.r = 60; j.m = 75; j.num = 0; j.fo = 0; delete j.nao; delete j.k; delete j.prz; if (typeof j.ex !== 'object') delete j.ex; if (janelaEm(S.iw) === 'fim') { j.f++; if (j.emp) j.emp.ate = S.temp + 1; } if (j.emp) j.emp.g0 = S.jgT || 0; j.cg = S.sem; j.hi = 64; j.sb = 0; S.jog.push(j); numerar(); j.v0 = j.emp ? 0 : valorDe(j); (S.d1 = S.d1 || []).push(j.id); }   // (8.5.0) cg: a semana em que chegou
  // um jogador de outro clube virando ficha (para negociar)
  function fichaDeFora(k, nome) { const x = elencoAdv(k).find((e) => e.nome === nome); if (!x) return null; const r = rndDe(semDe(k + nome)), i = Math.round(18 + r() * 16), m = x.media, j = { id: ++S.nId, n: nome, g: x.genero || fg(), p: x.pos, s: x.semente, h: habArr(x.hab), i, pt: r1(clamp(m + (i < 23 ? r() * 1.6 : i < 27 ? r() * 0.7 : r() * 0.2), m, 9.8)), c: salarioDe(m), f: S.temp + Math.floor(r() * 3), m: 65, cd: 100, l: null, su: 0, am: 0, tr: 'auto', pe: PERS[Math.floor(r() * PERS.length)], r: 55, st: { j: 0, g: 0, a: 0, n: 0 }, num: 0, k }; return j; }
  const olheiros = () => S.eq.filter((e) => e.c === 'olheiro'), ocupado = (id) => S.neg.some((n) => n.ol === id) || S.bus.some((b) => b.ol === id);
  function negociar(op) { S.neg.push({ id: ++S.nId, j: op.j, k: op.k, val: op.val, sal: op.sal, an: op.an, ol: op.ol, em: S.sem + (sorte(0.5) ? 1 : 2), tent: op.tent || 0, pl: op.pl, ad: S.adNeg ? 1 : 0 }); S.adNeg = 0; }
  function buscar(op) { const o = S.eq.find((e) => e.id === op.ol); if (!o) return; const c = arred(o.s * 2 * (op.fora ? 2.2 : 1)); if (!podeGastar(c)) return 'dinheiro'; mexer(-c, 'olh', TX.xBusca, o.n); S.bus.push({ ol: op.ol, p: op.p, id: op.id, fora: op.fora, em: S.sem + (op.fora ? 5 : 3) - (o.nv >= 4 ? 1 : 0), ad: (S.adOlh || []).includes(op.ol) ? 1 : 0 }); S.adOlh = (S.adOlh || []).filter((x) => x !== op.ol); return 'ok'; }
  function andarMercado() {
    for (const b of S.bus.slice()) if (b.em <= S.sem) {                    // o olheiro volta com a lista dele
      S.bus.splice(S.bus.indexOf(b), 1); const o = S.eq.find((e) => e.id === b.ol); if (!o) continue; const m = mediaTime(), n = 2 + Math.floor(o.nv / 2) + (b.ad ? 1 : 0), L = [], pais = b.fora ? pick(Object.keys(MU.PAISES).filter((p) => p !== S.pais)) : null, faro = (S.aux && S.aux.tr === 'garimpeiro' ? 0.12 : 0) + (b.ad ? 0.14 : 0);
      for (let i = 0; i < n; i++) { const id = b.id === 'jovem' ? int(16, 20) : b.id === 'pronto' ? int(24, 30) : int(18, 32), j = novoJogador({ p: b.p === 'todos' ? pick(['GK', 'DEF', 'MID', 'FWD']) : b.p, i: id, alvo: m + entre(-0.45, 0.12 + o.nv * 0.14 + faro) - (id < 20 ? 0.5 : 0), pais: pais && pais !== 'BR' ? pais : undefined }); if (id < 21 && sorte(0.12 + o.nv * 0.07)) j.pt = r1(clamp(j.pt + entre(0.6, 1.6), 0, 9.8)); j.c = arred(j.c * entre(0.9, 1.15)); j.ach = o.nv; j.prz = S.sem + 8; L.push(j); }
      S.ach = S.ach.concat(L).slice(-18); msg('mercado', TX.mAchou, o.n, L.length);
    }
    S.ach = S.ach.filter((j) => !j.prz || j.prz > S.sem);   // (8.23.0) prz: até quando o achado espera (era j.ex, que agora guarda as exigências do contrato)
    for (const n of S.neg.slice()) if (n.em <= S.sem) {                    // a resposta do clube e do jogador
      S.neg.splice(S.neg.indexOf(n), 1); const o = S.eq.find((e) => e.id === n.ol), nv = o ? o.nv : 0, v = valorDe(n.j), qv = n.val / Math.max(1, v), qs = n.sal / pedeSalario(n.j) * querPapel(n.j, n.pl), dr = forca(n.k).media - mediaTime(), t = time(n.k), f = clamp((qv - 0.72) * 1.35 + nv * 0.06 + (S.pres.tr === 'negociador' ? 0.06 : 0) - (n.j.titular ? 0.1 : 0) + (n.ad ? 0.12 : 0), 0, 0.97);
      if (!sorte(f)) { msg('mercado', TX.mClubeNao, { t: n.k }, n.j.n, arred(v * entre(1.05, 1.25))); continue; } if (!sorte(clamp((qs - 0.72) * 1.7 + nv * 0.05 - Math.max(0, dr) * 0.32 + S.rep / 400, 0, 0.97))) { msg('mercado', TX.mJogNao, n.j.n).d = { k: 'mercado', aba: 'clubes', id: n.k, foco: 'n:' + n.j.n }; continue; }
      if (S.jog.length >= 28) { msg('mercado', TX.mCheio, n.j.n); continue; } if (!podeGastar(n.val)) { msg('mercado', TX.mSemCaixa, n.j.n); S.rep = clamp(S.rep - 1, 1, 100); continue; }
      mexer(-n.val, 'compra', TX.xCompra, n.j.n); (S.lev[n.k] = S.lev[n.k] || []).push(n.j.n); n.j.de = n.k; n.j.cu = n.val; if (n.pl != null) n.j.pl = n.pl; entrarNoElenco(n.j, n.sal, n.an); msg('mercado', TX.mChegou, n.j.n, { t: n.k }); if (media(n.j) > mediaTime() + 0.5) { humor(4); S.craqueLoja = S.sem + 8; } S.novos.push(n.j.id);
    }
    if (janelaEm(S.iw + 1)) for (const j of S.jog) if (!j.emp && S.sem - (j.cg == null ? -99 : j.cg) >= 10) if (   // (8.23.0) a proposta chega para a semana que vem; quem acabou de chegar ao clube não recebe (comprar para revender na mesma janela dava lucro certo)
      j.av && sorte(0.3) || !j.av && media(j) > mediaTime() + 0.45 && sorte(0.018)) { if (S.ofV.some((o) => o.j === j.id)) continue; const alvo = S.div === 'A' ? S.ligas.A : S.div === 'B' ? S.ligas.A.concat(S.ligas.B) : S.div === 'Q' ? S.ligas.B.concat(S.ligas.Q) : S.ligas.Q.concat(S.ligas.V), k = pick(alvo.filter((x) => x !== 'eu')); S.ofV.push({ id: ++S.nId, j: j.id, k, v: arred(valorDe(j) * entre(j.av ? 0.7 : 0.95, j.av ? 1.1 : 1.45)), em: S.sem + 2 }); msg('mercado', TX.mProposta, { t: k }, j.n); }
    S.ofV = S.ofV.filter((o) => o.em >= S.sem && acha(o.j) && janelaEm(S.iw + 1));
  }
  function vender(of) { const j = acha(of.j); if (!j || !janela()) return; mexer(of.v, 'venda', TX.xVenda, j.n); S.jog.splice(S.jog.indexOf(j), 1); S.ofV = S.ofV.filter((o) => o.j !== of.j); const craque = media(j) > mediaTime() + 0.3; if (craque) { humor(-5); for (const x of S.jog) x.m = clamp(x.m - 2, 0, 100); } escalar(true); return craque; }
  function pedirMais(of) { const j = acha(of.j), q = of.v / valorDe(j); if (sorte(clamp(0.62 - (q - 0.9) * 0.9 - (of.ped || 0) * 0.22, 0.05, 0.8))) { of.v = arred(of.v * entre(1.08, 1.22)); of.ped = (of.ped || 0) + 1; return 'subiu'; } if (sorte(0.45)) { S.ofV.splice(S.ofV.indexOf(of), 1); return 'saiu'; } of.ped = (of.ped || 0) + 1; return 'igual'; }
  // ---- (8.12.0) EMPRÉSTIMOS. S.empr = [{ j, k, ate, js, nt }]: quem está jogando em outro clube (volta no fim da temporada). j.emp = { k }: quem veio emprestado e vai embora no fim
  function emprestar(id, k, paga) { const j = acha(id); if (!j || S.jog.length <= 16 || j.emp || !janela()) return false; S.jog.splice(S.jog.indexOf(j), 1); S.ofV = S.ofV.filter((o) => o.j !== id); S.empr.push({ j, k, ate: S.temp + (janelaEm(S.iw) === 'fim' ? 1 : 0), js: 0, nt: 0, ps: 0, pg: paga == null ? 0.5 : paga, em0: S.sem }); (S.foiE = S.foiE || []).push(j.id); escalar(true); return true; }   // pg: a parte do salário que o outro clube paga
  function clubeParaEmprestar(j) { const L = (S.div === 'A' ? S.ligas.B : S.div === 'B' ? S.ligas.C.concat(S.ligas.Q) : S.div === 'Q' ? S.ligas.V : S.am || []).concat(S.div === 'V' ? S.ligas.V : []).filter((k) => k !== 'eu'); const m = media(j), P = L.map((k) => [k, Math.abs(forca(k).media - m)]).sort((a, b) => a[1] - b[1]).slice(0, 5); return P.length ? pick(P)[0] : null; }
  function andarEmprestimos() { for (const e of S.empr) { if (e.em0 === S.sem || S.cal[S.iw] && S.cal[S.iw].t !== 'pre' && (e.ps = (e.ps || 0) + 1) < 0) continue; const j = e.j, d = media(j) - forca(e.k).media, joga = sorte(clamp(0.62 + d * 0.5 + (e.jm ? 0.22 : 0), 0.1, 0.95)); if (!joga || S.cal[S.iw] && S.cal[S.iw].t === 'pre') continue; e.js++; e.nt += clamp(6.2 + d * 0.5 + entre(-1.2, 1.3), 3, 10); if (j.i < 25 && media(j) < j.pt) crescer(j, { GK: 'gol', DEF: 'def', MID: 'tec', FWD: 'ata' }[j.p], 0.013 * (j.i < 20 ? 1.4 : 1) * (e.foco || 1)); } }
  function voltarEmprestado(e) { S.empr.splice(S.empr.indexOf(e), 1); const j = e.j; j.m = clamp((j.m || 60) + (e.js > 8 ? 10 : -6), 5, 100); j.r = clamp((j.r || 50) + (e.js > 8 ? 8 : -5), 0, 100); j.cd = 90; j.num = 0; S.jog.push(j); (S.voltaram = S.voltaram || []).push(j.id); numerar(); msg('mercado', TX.mVoltaEmp, j.n, { t: e.k }, e.js, e.js ? r1(e.nt / e.js) : 0); }
  function trazerEmprestado(j, k, paga) { if (!janela()) return 'janela'; if (S.jog.length >= MAX_J) return 'cheio'; j.emp = { k, pg: paga == null ? 0.5 : paga }; const c = j.c; entrarNoElenco(j, arred(c * (1 - j.emp.pg)), 1); (S.lev[k] = S.lev[k] || []).push(j.n); return 'ok'; }
  function dispensar(id) { const j = acha(id); if (!j || S.jog.length <= 16 || !janela()) return false; const m = arred(j.c * (4 + Math.max(0, j.f - S.temp) * 8)); mexer(-m, 'multa', TX.xRescisao, j.n); S.jog.splice(S.jog.indexOf(j), 1); escalar(true); return true; }
  function renovar(id, sal, anos) { const j = acha(id), quer = pedeSalario(j) * (1 + (55 - j.r) / 260) * (anos >= 3 && j.i < 28 ? 1.05 : 1) * (S.adNeg ? 0.93 : 1); S.adNeg = 0; if (sal >= quer * 0.97 || sorte(clamp((sal / quer - 0.75) * 2.2, 0, 0.6))) { j.c = sal; j.f = S.temp + anos; j.r = clamp(j.r + 8, 0, 100); j.m = clamp(j.m + 6, 0, 100); return true; } j.r = clamp(j.r - 5, 0, 100); j.m = clamp(j.m - 3, 0, 100); return false; }

  // ============================================================================================ O TREINO, A CONDIÇÃO E AS LESÕES
  const GRUPO = { fis: ['forca', 'resistencia', 'recuperacao', 'velocidade'], tec: ['passe', 'dominio', 'drible', 'cruzamento', 'efeito'], def: ['defesa', 'desarme', 'cabeceio'], ata: ['chute', 'finalizacao', 'cabeceio', 'velocidade'], gol: ['goleiro', 'defesa', 'recuperacao'] };
  const TIPOS_LES = [[TX_('lMusc'), 1, 3, 0.4], [TX_('lTorn'), 2, 5, 0.27], [TX_('lPanc'), 1, 2, 0.2], [TX_('lJoel'), 6, 14, 0.09], [TX_('lFrat'), 7, 16, 0.04]];
  function TX_(k) { return k; }
  const TREINOS = ['equilibrado', 'fisico', 'tecnico', 'tatico', 'defesa', 'ataque', 'folga'];
  function treinarSemana() {
    if (API.treinar) { API.treinar(); return; }                          // (8.12.0) o treino por sessões é do mestreTreino.js; daqui para baixo, o antigo (sem ele carregado)
    const T3 = S.treino, it = T3.i, G = { equilibrado: null, fisico: 'fis', tecnico: 'tec', defesa: 'def', ataque: 'ata', tatico: null, folga: null }[T3.k], form = (S.pres.tr === 'formador' ? 1.12 : 1);
    for (const j of S.jog) {
      if (j.l) continue; const m0 = media(j), setor = { GK: 'goleiros', DEF: 'defesa', MID: 'meio', FWD: 'ataque' }[j.p], g = j.tr !== 'auto' ? j.tr : G || (j.p === 'GK' ? 'gol' : j.p === 'DEF' ? 'def' : j.p === 'FWD' ? 'ata' : 'tec'), idade = j.i < 19 ? 1.65 : j.i < 22 ? 1.4 : j.i < 25 ? 1.1 : j.i < 28 ? 0.8 : j.i < 30 ? 0.5 : j.i < 32 ? 0.2 : 0;
      let q = T3.k === 'folga' ? 0 : 0.0074 * (0.72 + ef('ct') * 0.24) * (1 + nivelEq(setor) * 0.13 + (g === 'fis' ? nivelEq('preparador') * 0.07 : 0)) * idade * [0.62, 1, 1.32][it] * (0.55 + j.m / 100 * 0.7) * form * (T3.k === 'tatico' ? 0.45 : 1) * (j.pe === 'prof' ? 1.18 : j.pe === 'preguicoso' ? 0.78 : 1) * (j.jogou === S.sem ? 1.18 : 1), folga = clamp((j.pt - m0) / 1.5, 0, 1); q *= 0.12 + 0.88 * folga; if (m0 >= j.pt) q = 0;
      if (j.i >= 31) q -= (j.i - 30) * 0.0042 * (1 - ef('academia') * 0.07); if (Math.abs(q) < 1e-5) continue; crescer(j, q < 0 ? 'fis' : g === 'gol' && j.p !== 'GK' ? 'def' : g, q);
    }
    if (T3.k !== 'folga') { const p = (T3.k === 'tatico' ? 5.2 : 1.7) * [0.7, 1, 1.25][it] * (1 + nivelEq('auxiliar') * 0.1); ganharEnt(p); }
  }
  function crescer(j, g, q) { const L = GRUPO[g] || GRUPO.tec, h = habObj(j.h), m0 = ED.mediaPos(h, j.p), t = Object.assign({}, h); for (const n of L) t[n] += 1; const sh = Math.max(0.3, ED.mediaPos(t, j.p) - m0), d = q / sh; L.forEach((n) => { const i = HABS.indexOf(n); j.h[i] = Math.round(clamp(j.h[i] + d, 1, 10) * 1000) / 1000; }); j._m = 0; }
  function ganharEnt(p) { const E = S.ent; for (const k of ['f' + S.tat.form, 'c' + S.tat.com, 's' + S.tat.sem]) { const v = E[k] == null ? 20 : E[k]; E[k] = r1(clamp(v + p * (1 - v / 118), 0, 100)); } for (const k in E) if (k !== 'f' + S.tat.form && k !== 'c' + S.tat.com && k !== 's' + S.tat.sem) E[k] = r1(Math.max(15, E[k] - 0.35)); }
  function machucar(j, grave) {
    const x = rnd(); let a = 0, T4 = TIPOS_LES[0]; for (const t of TIPOS_LES) { a += t[3]; if (x <= a) { T4 = t; break; } } const red = 1 - ef('medico') * 0.055 - nivelEq('medico') * 0.035 - nivelEq('fisio') * 0.04 - (S.aux && S.aux.tr === 'cuidador' ? 0.06 : 0), w = Math.max(1, Math.round(entre(T4[1], T4[2]) * clamp(red + 0.14, 0.45, 1.1) * (grave ? 1.3 : 1))); j.l = { t: T4[0], w, tot: w }; j.cd = Math.min(j.cd, 55); return j.l;
  }
  // a chance de lesão numa partida (90 minutos)
  const K_LES = 0.0098;                                                   // (8.23.0, pedido do Herick) era 0,021, e a conta do minuto olhava o cansaço DAQUELE minuto: saía mais de meia lesão por jogo. Agora perto de uma a cada cinco ou seis jogos sem academia
  const chanceLesao = (j) => K_LES * (1.35 - ef('academia') * 0.09 - nivelEq('preparador') * 0.06) * (j.cd < 60 ? 2.6 : j.cd < 75 ? 1.6 : 1) * (j.i > 31 ? 1.35 : 1) * (S.tat.ritmo > 0 ? 1.2 : 1) * (j.rt != null && j.rt < 90 ? 1 + (90 - j.rt) / 70 : j.volta && j.volta > S.sem ? 1.7 : 1);
  function recuperar() {
    const f = 0.62 + ef('academia') * 0.03 + nivelEq('preparador') * 0.02 + nivelEq('fisio') * 0.015 + (API.descansoTreino ? API.descansoTreino() : S.treino.k === 'folga' ? 0.18 : -[0, 0.04, 0.12][S.treino.i]);   // a parte do cansaço que some em uma semana
    for (const j of S.jog) {
      if (j.l) { j.l.w--; if (j.l.w <= 0) { msg('medico', TX.mVoltou, j.n); const tot = j.l.tot || 2; j.l = null; j.cd = 78; j.rt = clamp(96 - tot * 8, 34, 82); j.volta = S.sem + 1; if (API.aVolta) API.aVolta(j, tot); } continue; }
      j.cd = clamp(j.cd + (100 - j.cd) * Math.min(0.96, f) * (j.pe === 'prof' ? 1.1 : j.pe === 'festeiro' ? 0.85 : 1) * (j.i > 30 ? 0.88 : 1), 5, 100); if (sorte(API.riscoTreino ? API.riscoTreino(j) : S.treino.i === 2 && S.treino.k !== 'folga' ? 0.0045 * (1.4 - ef('academia') * 0.1) : 0)) { const l = machucar(j); msg('medico', TX.mLesTreino, j.n, { l: l.t }, l.w); }
    }
  }
  function moralSemana() { const psi = nivelEq('psicologo') * 0.35; for (const j of S.jog) { const alvo = 58 + (S.hum - 50) * 0.12 + (j.r - 50) * 0.3 + (S.tit.includes(j.id) ? 6 : j.pe === 'ambicioso' ? -9 : -3) + (j.c < salarioDe(media(j)) * 0.6 ? -10 : 0) + (S.pres.tr === 'boleiro' ? 5 : 0); j.m = clamp(j.m + (alvo - j.m) * 0.09 + psi, 3, 100); const h = hiDe(j); j.hi = r1(clamp(h + (50 + (j.m - 60) * 0.35 - h) * 0.2, 0, 100)); } }   // (8.23.0) a inspiração volta aos poucos para o que a moral pede

  // ============================================================================================ A SEMANA
  function msg(cat, tx, ...a) { const m = { w: S.sem, c: cat, t: tx, a, n: 1 }, o = API.outraForma && API.outraForma(tx); if (o) m.tv = o; S.cx.unshift(m); if (S.cx.length > 70) S.cx.length = 70; return m; }   // (8.12.0) devolve o recado: m.d = { k: 'mercado', aba: 'prop'... } diz para onde ele leva (sem d, o mestreAvisos.js deduz)
  // passa uma semana. Devolve { tipo: 'jogo', jogo } (parou antes da partida), { tipo: 'semana' } ou { tipo: 'fim' } (a temporada acabou)
  function avancarSemana() {
    let c = S.cal[S.iw]; while (c && c.t === 'N' && !jogoDe()) { rodarOutros(c); S.iw++; S.adv = null; c = S.cal[S.iw]; }   // (9.4.0) data de fora sem jogo nosso: passa sozinha
    if (!c || c.t === 'fim') return { tipo: 'fim' }; const J = jogoDe(); if (J) { S._ap = S.jog.filter(podeJogar).map((j) => j.id); return { tipo: 'jogo', jogo: J }; }
    rodarOutros(c); virarSemana(); return { tipo: 'semana' };
  }
  function virarSemana() {                                               // depois do jogo (ou de uma semana sem jogo): treino, corpo, contas, mercado, obras
    treinarSemana(); recuperar(); moralSemana(); fecharSemana(); andarMercado(); andarEmprestimos();
    for (const o of S.obras.slice()) if (o.fim <= S.sem) { S.obras.splice(S.obras.indexOf(o), 1); S.pred[o.k] = o.n; S.inaug.push(o.k); msg('obra', TX.mObra, { p: o.k }, o.n); humor(2); S.rep = clamp(S.rep + 0.8, 1, 100); }
    const alvoF = FAS_ALVO[S.div] * (0.6 + S.rep / 100); S.fas = Math.round(S.fas + (alvoF - S.fas) * 0.006 * clamp((S.hum - 30) / 40, -0.4, 1.5) * (1 + (ef('imprensa') - 1) * 0.12)); S.hum = S.hum + (52 - S.hum) * 0.035; S.rep = clamp(S.rep + (REP_DIV[S.div] - S.rep) * 0.008, 1, 100);
    for (const p of S.pat.slice()) { p.h = clamp(p.h + (S.hum - 50) * 0.02, 0, 100); if (p.h < 12) { S.pat.splice(S.pat.indexOf(p), 1); msg('patro', TX.mPatSaiu, { m: p.id }); S.rep = clamp(S.rep - 1, 1, 100); } }
    S.ofPat = S.ofPat.filter((o) => o.em > S.sem); const liv = livresPat(); if (S.ofPat.length < 3 && (liv.length ? sorte(0.4 + nivelEq('comercial') * 0.06) : sorte(0.06))) { const o = novaOfertaPat(liv.length ? pick(liv) : pick(SLOTS_PAT)); if (o) { S.ofPat.push(o); msg('patro', TX.mOferta, { m: o.id }); } }
    if (S.sem % 3 === 0) renovarLivres(); if (S.sem % 4 === 1) renovarCandidatos(); if (API.aSemana) try { API.aSemana(); } catch (e) { console.warn('[Mestre] semana:', e); } S.sem++; S.iw++; S.adv = null;
  }

  // (9.4.0) o jogo de meio de semana não gasta uma semana: ninguém recebe, o mercado não anda e o corpo só descansa três dias
  function meioDeSemana() { for (const j of S.jog) j.cd = clamp(j.cd + (j.jogou === S.sem ? 13 : 8) + ef('academia') * 0.8 + ef('medico') * 0.6, 5, 100); S.iw++; S.adv = null; }

  // ============================================================================================ O RESULTADO DE UM JOGO MEU
  //   r = { gp, gc, pen: [a, b] | null, gols: [{ t: 0 | 1, id, as }], am: [ids], vm: [ids], les: [ids], usou: [ids que jogaram], notas: { id: nota }, min: { id: minutos } }
  function fecharJogo(r) {
    const c = S.cal[S.iw], J = jogoDe(); if (!J) return null; const g = J.g, casa = J.casa; if (J.tipo !== 'N') g[2] = casa ? r.gp : r.gc; if (J.tipo !== 'N') g[3] = casa ? r.gc : r.gp; const out = { gp: r.gp, gc: r.gc, pen: r.pen || null, J, les: [], sus: [], pub: 0, renda: 0 };
    if (J.tipo === 'C' && r.gp === r.gc) g[4] = r.pen ? ((r.pen[0] > r.pen[1]) === casa ? 0 : 1) : 0;
    const ganhou = r.gp > r.gc || (r.pen && r.pen[0] > r.pen[1]), perdeu = !ganhou && (r.gp < r.gc || !!r.pen), fA = forca(J.adv).media, dif = fA - mediaTime();
    // dinheiro do dia
    if (casa || J.neutro) { out.pub = publico(J.adv, J.tipo); out.renda = Math.round(out.pub * S.ingresso * (J.neutro ? 0.5 : 1)); mexer(out.renda, 'bil', TX.xBil, { t: J.adv }); S.pubs.push(out.pub); if (S.pubs.length > 20) S.pubs.shift(); }
    const u = PREMIO[S.div] * dfc().d, pr = J.tipo === 'N' ? u * INT.premioDe(J, ganhou) : J.tipo === 'C' ? (ganhou ? u * [1.2, 2, 3.5, 6, 14][J.f] : 0) : ganhou ? u * 0.55 : perdeu ? 0 : u * 0.18; if (pr) { out.premio = arred(pr); mexer(out.premio, 'pre', J.tipo === 'C' || J.tipo === 'N' ? TX.xCopa : TX.xBicho); } if (ganhou) for (const p of S.pat) { mexer(p.bv * 0.25, 'pat'); }
    // a torcida, a imagem e os patrocinadores
    const h0 = S.hum; humor((ganhou ? 4.2 + clamp(dif * 3, -2, 5) + Math.min(2, r.gp - r.gc) * 0.6 : perdeu ? -4.6 + clamp(dif * 2.6, -4, 2.4) - Math.min(3, r.gc - r.gp) * 0.7 : clamp(dif * 2.4, -2.5, 2.5)) * (J.tipo === 'N' ? 1.6 : J.tipo === 'C' ? 1.3 : 1) * (J.adv === S.riv ? 1.6 : 1)); torcida((ganhou ? 0.011 : perdeu ? -0.004 : 0.002) * (1 + (ef('imprensa') - 1) * 0.1)); S.rep = clamp(S.rep + (ganhou ? 0.28 : perdeu ? -0.2 : 0.03) * (J.tipo === 'N' ? 2.4 : J.tipo === 'C' ? 1.8 : 1), 1, 100); humPat(ganhou ? 1.6 : perdeu ? -1.4 : 0.1); out.dh = S.hum - h0;
    S.seq = ganhou ? Math.max(1, (S.seq || 0) + 1) : perdeu ? Math.min(-1, (S.seq || 0) - 1) : 0;
    // os jogadores
    const usou = r.usou && r.usou.length ? r.usou : S.tit.slice();
    for (const j of S.jog) { const jogou = usou.includes(j.id); if (j.su > 0 && !jogou) j.su--; if (!jogou) continue; const mi = r.min && r.min[j.id] != null ? r.min[j.id] : 90; j.jogou = S.sem; j.st.j++; j.cd = clamp(j.cd - (30 + (S.tat.ritmo > 0 ? 7 : S.tat.ritmo < 0 ? -5 : 0) + (S.tat.sem === 'alta' ? 5 : S.tat.sem === 'baixa' ? -3 : 0) - ef('academia') * 1.8 - (j.h[3] - 5) * 1.4) * mi / 90, 5, 100); const nt = (r.notas && r.notas[j.id]) || clamp(6 + (ganhou ? 0.8 : perdeu ? -0.6 : 0) + entre(-0.8, 1), 3, 10); j.st.n += nt; j.un = r1(nt); j.nu = (j.nu || []).concat(j.un).slice(-6); inspirar(j, (nt - 6.5) * 4.5 + (ganhou ? 2.5 : perdeu ? -2.5 : 0)); j.m = clamp(j.m + (ganhou ? 3 : perdeu ? -3 : 0) + (nt - 6.5) * 1.2, 3, 100); }
    for (const x of r.gols || []) if (x.t === 0 && x.id) { const j = acha(x.id); if (j) { j.st.g++; j.m = clamp(j.m + 2, 0, 100); inspirar(j, 5); if (j.ex && j.ex.gol) mexer(-j.ex.gol, 'conta', TX.xGol, j.n); } const a = x.as && acha(x.as); if (a) a.st.a++; }
    for (const id of r.am || []) { const j = acha(id); if (j && ++j.am >= 3) { j.am = 0; j.su = 1; out.sus.push(id); } } for (const id of r.vm || []) { const j = acha(id); if (j) { j.su = 1 + (sorte(0.3) ? 1 : 0); out.sus.push(id); } }
    for (const id of r.les || []) { const j = acha(id); if (j && !j.l) { const l = machucar(j); out.les.push([id, l.t, l.w]); msg('medico', TX.mLesJogo, j.n, { l: l.t }, l.w); } }
    ganharEnt(2.2); S.ult = { k: J.adv, gp: r.gp, gc: r.gc, casa, pen: r.pen || null, tipo: J.tipo }; S.hist.push([S.temp, S.div, J.adv, casa ? 1 : 0, r.gp, r.gc, J.tipo]); if (S.hist.length > 60) S.hist.shift();
    out.ganhou = !!ganhou; out.perdeu = !!perdeu; out.pos0 = J.tipo === 'L' ? S.posL || 0 : 0; if (J.tipo === 'N') { const C = INT.fechar(J, r); if (C.campeao === 'eu') { humor(14); torcida(0.25); S.rep = clamp(S.rep + (J.k === 'mc' ? 14 : 9), 1, 100); } } else rodarOutros(c); if (J.tipo === 'L') S.posL = out.pos = minhaPos(); if (API.aoJogo) try { API.aoJogo(r, out, J); } catch (e) { console.warn('[Mestre] depois do jogo:', e); } if (c.m) meioDeSemana(); else virarSemana(); return out;
  }

  // ============================================================================================ A PARTIDA CONTADA (a prancheta e o "só o resultado")
  //   criarSim(J) monta o jogo; passo(M) anda um minuto e devolve o que aconteceu. A mesma conta serve para ver na prancheta e para resolver na hora.
  function criarSim(J) {
    const P = papeis(), adv = elencoAdv(J.adv), pa = ED.papeis11(time(J.adv).formacao || '4-4-2'); S.adv = S.adv && S.adv.k === J.adv ? S.adv : { k: J.adv, t: tatDe(J.adv) };
    return { J, min: 0, pl: [0, 0], ev: [], campo: S.tit.map((id, i) => ({ id, sl: i, lu: P[i], cd: (acha(id) || {}).cd || 60, c0: (acha(id) || {}).cd || 60, nota: 6.2, am: 0, min: 0 })).filter((x) => acha(x.id)), bco: banco().slice(), saiu: [], subs: 0, adv: adv.slice(0, 11).map((j, i) => ({ n: j.nome, sl: i, lu: pa[i] || j.pos, m: j.media, am: 0 })), at: S.adv.t, fA: forca(J.adv), fin: [0, 0], gols: [], am: [], vm: [], les: [], pos: 50, exp: [0, 0], fala: 0, conta: null };
  }
  function contaSim(M) {                                                 // a força dos dois agora (refeita a cada mudança e a cada 5 minutos)
    const L = M.campo.map((x) => { const j = acha(x.id); return { v: rende(Object.assign({}, j, { cd: x.cd, _m: j._m }), x.lu) + (M.fala || 0), lu: x.lu }; }), A = setores(L), me = encaixe(minhaTat(), M.at), el = encaixe(M.at, minhaTat()), falta = (11 - M.campo.length) * 0.42, faltaB = M.exp[1] * 0.42 + Math.max(0, 30 * M.min / 90 - 4) / 100 * 2.2, F = M.fA, B = { gk: F.gk, def: F.def + el.def - faltaB, mid: F.mid + (el.ata + el.def) / 2 - faltaB, fwd: F.fwd + el.ata - faltaB }; for (const q in B) if (q !== 'n') B[q] += dfc().f + (M.adv0 || 0); A.def += me.def - falta; A.mid += (me.ata + me.def) / 2 - falta; A.fwd += me.ata - falta; A.gk += me.def * 0.3;
    const la = gols(A, B, 0, mando(M.J)), lb = gols(B, A, !M.J.casa && !M.J.neutro); M.conta = { la, lb, A, B, me, el, pos: clamp(50 + (A.mid - B.mid) * 9 + ({ posse: 9, centro: 3, pontas: 0, direto: -6, contra: -9 }[S.tat.com] || 0) - ({ posse: 9, centro: 3, pontas: 0, direto: -6, contra: -9 }[M.at.com] || 0), 24, 76) }; return M.conta;
  }
  // (8.23.0) quanto cansa em 90 minutos: uma conta só para a partida contada e para a chance de vencer
  const gasto90 = (j) => 30 + (S.tat.ritmo > 0 ? 8 : S.tat.ritmo < 0 ? -6 : 0) + (S.tat.sem === 'alta' ? 6 : 0) - ef('academia') * 1.8 - (j.h[3] - 5) * 1.4;
  // ---- (8.12.0, pedido do Herick) O QUE DECIDE UM JOGO: sete contas, todas em pontos de habilidade. A mesma régua vale nos quatro jeitos de jogar.
  const mando = (J) => (J.neutro ? 1.02 : J.casa ? 1.04 + S.hum / 100 * 0.2 : 0.94);   // em casa, a torcida feliz empurra mais
  // (8.23.0, pedido do Herick: "não vejo o impacto disso no jogo") o que uma escolha mexe na inspiração de um e do grupo repercute no time inteiro até o próximo jogo (S.clima): uma conversa boa vale de 1 a 3 pontos de chance num jogo parelho
  const repercute = (um, grupo, torc) => clamp((um || 0) * 0.005 + (grupo || 0) * 0.014 + (torc || 0) * 0.008, -0.2, 0.2);
  function fatores(J) {                                                  // [{ k, v }]: v > 0 ajuda o meu time. hab (os jogadores), tat (o plano contra o deles), form (a formação e o entrosamento), mom (moral, condição e o clima que as entrevistas deixaram), insp (8.23.0: a inspiração dos 11), casa, dif
    const P = papeis(), a = S.adv && S.adv.k === J.adv ? S.adv.t : tatDe(J.adv), L = S.tit.map((id, i) => [acha(id), P[i]]).filter((x) => x[0]), n = Math.max(1, L.length), md = (f) => L.reduce((s, x) => s + f(x[0], x[1]), 0) / n, t = minhaTat(), F = DES[t.form], B = DES[a.form];
    const at = (x) => x.fwd * 0.5 + x.mid * 0.35 + x.def * 0.15, df = (x) => x.gk * 0.3 + x.def * 0.45 + x.mid * 0.25, D = (x, y) => (at(x) - df(y) - at(y) + df(x)) / 2, A = setores(L.map(([j, lu]) => ({ v: media(j) * fit(j.p, lu), lu }))), E2 = forca(J.adv), hab = D(A, E2);   // a mesma divisão de setores da conta dos gols
    const me = encaixe(t, a), el = encaixe(a, t), soma = (q, e, g) => ({ gk: q.gk + (g ? e.def * 0.3 : 0), def: q.def + e.def, mid: q.mid + (e.ata + e.def) / 2, fwd: q.fwd + e.ata }), en = D(soma(A, me, 1), soma(E2, el)) - hab, fo = clamp((0.28 * ((F[2] - B[0] + 2) - (B[2] - F[0] + 2)) + 0.3 * (F[1] - B[1]) + ((CASA_FC[t.com] || {})[t.form] || 0) - ((CASA_FC[a.com] || {})[a.form] || 0)) / 2 + (t.ent || 0) - (a.ent || 0), -1, 1);
    return [{ k: 'hab', v: hab }, { k: 'tat', v: en - fo }, { k: 'form', v: fo }, { k: 'mom', v: md((j) => (j.m - 60) / 100 * 0.7 - Math.max(0, 88 - j.cd) / 100 * 2.2) + (S.clima || 0) }, { k: 'insp', v: md((j) => (hiDe(j) - 50) / 50 * PESO_HI) }, { k: 'casa', v: Math.log(mando(J) / (J.casa && !J.neutro ? 0.94 : J.neutro ? 0.94 : 1.14)) / 1.04 }, { k: 'dif', v: -dfc().f }].map((x) => ({ k: x.k, v: r2(x.v) }));
  }
  function chances(J, fala) {                                            // a chance de ganhar, empatar e perder (em %), pela mesma conta que joga a partida contada
    // (8.23.0, pedido do Herick) A CHANCE É A DA PARTIDA INTEIRA: a mesma conta em pedaços de 15 minutos, com o cansaço de cada um, as três trocas aos 60, o clima (a conversa e as entrevistas) e o que cada
    //   lado faz na última meia hora se está ganhando, empatando ou perdendo. Antes ela olhava só o primeiro minuto e prometia mais do que a partida entregava. Conferida contra milhares de partidas do simular()
    const Q = criarSim(J), at0 = Q.at, tat0 = S.tat, p = (l) => { const o = [Math.exp(-l)]; for (let i = 1; i < 9; i++) o.push(o[i - 1] * l / i); return o; }; Q.fala = (S.clima || 0) + (fala || 0); let la = 0, lb = 0;
    const parte = (i) => { const mn = i * 15 + 7; Q.min = mn; for (const x of Q.campo) { const j = acha(x.id); x.cd = Math.max(5, x.c0 - gasto90(j) * (mn - (x.m0 || 0)) / 90); } const c = contaSim(Q), f = (1 + mn / 260) * 0.86 / 6; return [c.la * f, c.lb * f]; };
    for (let i = 0; i < 4; i++) { const c = parte(i); la += c[0]; lb += c[1]; Q.fala = Q.fala * 0.8 + (i === 2 ? API.falaMedia || 0.05 : 0); } Q.min = 60; for (let k = 0; k < 3; k++) trocarCansado(Q);
    const A = p(la), B2 = p(lb), fim = {}, fl = Q.fala; let g = 0, e = 0, ta = la, tb = lb;
    try {
      for (const d of [-1, 0, 1]) {                                        // d: quem está na frente aos 60 (1 = nós)
        Q.at = Object.assign({}, at0); S.tat = Object.assign({}, tat0); Q.fala = fl; let x = 0, y = 0; if (d > 0) { Q.at.linha = 1; Q.at.ritmo = 1; Q.at.com = COMS.map((c) => [c, ataqueContra(Object.assign({}, Q.at, { com: c }), S.tat)]).sort((m, n) => n[1] - m[1])[0][0]; } else if (d < 0) { Q.at.linha = -1; S.tat.linha = 1; S.tat.ritmo = 1; }
        for (const i of [4, 5]) { if (i === 5) { if (d < 0) Q.at.sem = 'baixa'; if (d > 0) { S.tat.linha = -1; S.tat.ritmo = Math.min(0, S.tat.ritmo); } } const c = parte(i); x += c[0]; y += c[1]; Q.fala *= 0.8; } fim[d] = [p(x), p(y), x, y];
      }
    } finally { S.tat = tat0; }
    for (let i = 0; i < 7; i++) for (let k = 0; k < 7; k++) { const q = A[i] * B2[k], F = fim[Math.sign(i - k)]; ta += q * F[2]; tb += q * F[3]; for (let m = 0; m < 6; m++) for (let n = 0; n < 6; n++) { const w = q * F[0][m] * F[1][n]; if (i + m > k + n) g += w; else if (i + m === k + n) e += w; } }
    const v = Math.round(g * 100), em = Math.round(e * 100); return { v, e: em, d: Math.max(0, 100 - v - em), la: r2(ta), lb: r2(tb) };
  }
  const PESOG = { GK: 0.01, DEF: 0.5, MID: 1.5, FWD: 3.4 };
  const quemFaz = (L, tira) => { const p = L.filter((x) => x !== tira).map((x) => [x, PESOG[x.lu]]); let t = p.reduce((s, x) => s + x[1], 0) * rnd(); for (const [x, w] of p) { t -= w; if (t <= 0) return x; } return p[0] && p[0][0]; };
  function passo(M) {                                                    // um minuto. Devolve a lista do que aconteceu: ['gol', time, quem, passe], ['chance', time, quem], ['am'|'vm', time, quem], ['les', quem]
    if (!M.conta || M.min % 5 === 0) contaSim(M); M.min++; const C = M.conta, ev = [], fim = 1 + M.min / 260; if (M.fala) M.fala *= 0.985;
    for (const x of M.campo) { const j = acha(x.id); x.min++; x.cd = Math.max(5, x.cd - gasto90(j) / 90); }
    for (const t of [0, 1]) { const l = (t ? C.lb : C.la) / 90 * fim * 0.86; if (!sorte(l * 3.6)) continue; M.fin[t]++; const L = t ? M.adv : M.campo, a = quemFaz(L); if (!a) continue; const as = sorte(0.68) ? quemFaz(L, a) : null; if (sorte(1 / 3.6)) { M.pl[t]++; ev.push(['gol', t, a, as]); M.gols.push({ t, id: t ? 0 : a.id, as: t || !as ? 0 : as.id, n: t ? a.n : '', m: M.min }); if (!t) { a.nota += 1.1; if (as) as.nota += 0.6; } else for (const x of M.campo) if (x.lu === 'GK' || x.lu === 'DEF') x.nota -= 0.35; } else { ev.push(['chance', t, a, rnd()]); if (!t) a.nota += 0.1; else { const gk = M.campo.find((x) => x.lu === 'GK'); if (gk) gk.nota += 0.16; } } }
    if (sorte(0.031)) { const t = sorte(0.5 + (S.tat.ritmo > 0 ? 0.08 : 0)) ? 0 : 1, L = (t ? M.adv : M.campo).filter((x) => x.lu !== 'GK'), a = pick(L); if (a) { const esq = !t && acha(a.id).pe === 'esquentado'; if (a.am && sorte(esq ? 0.34 : 0.2) || sorte(esq ? 0.018 : 0.007)) { ev.push(['vm', t, a]); M.exp[t]++; L.splice(L.indexOf(a), 1); if (t) M.adv.splice(M.adv.indexOf(a), 1); else { M.campo.splice(M.campo.indexOf(a), 1); M.vm.push(a.id); M.saiu.push(a); a.nota -= 2; } M.conta = null; } else if (!a.am) { a.am = 1; ev.push(['am', t, a]); if (!t) { M.am.push(a.id); a.nota -= 0.3; } } } }
    for (const x of M.campo) if (sorte(chanceLesao(Object.assign({}, acha(x.id), { cd: x.c0 })) * (0.7 + M.min / 150) / 90)) { ev.push(['les', 0, x]); M.les.push(x.id); M.campo.splice(M.campo.indexOf(x), 1); M.saiu.push(x); M.machucado = x; M.conta = null; break; }
    if (M.min === 60 || M.min === 75) { const d = M.pl[1] - M.pl[0]; if (d < 0) { M.at.linha = 1; M.at.ritmo = 1; if (sorte(0.6)) { const m = COMS.map((c) => [c, ataqueContra(Object.assign({}, M.at, { com: c }), S.tat)]).sort((a, b) => b[1] - a[1]); M.at.com = m[0][0]; ev.push(['tat', 1]); } } else if (d > 0) { M.at.linha = -1; if (sorte(0.5)) { M.at.sem = 'baixa'; ev.push(['tat', 1]); } } M.conta = null; }
    M.ev.push(...ev.map((e) => [M.min].concat(e))); return ev;
  }
  const maxT = (M) => (M.pr ? 6 : 5);                                     // (9.10.0) uma troca a mais na prorrogação, como no resto do jogo
  function trocar(M, saiId, entraId) {                                   // substituição na prancheta (5 por jogo)
    if (M.subs >= maxT(M) || !M.bco.includes(entraId) || !podeJogar(acha(entraId))) return false; const j = acha(entraId); let x = M.campo.find((q) => q.id === saiId), lu; if (x) { M.campo.splice(M.campo.indexOf(x), 1); M.saiu.push(x); lu = x.lu; } else { x = M.saiu.find((q) => q.id === saiId && M.les.includes(q.id) && !q.trocado); if (!x) return false; x.trocado = 1; lu = x.lu; } M.subs++; M.bco.splice(M.bco.indexOf(entraId), 1); M.campo.push({ id: entraId, sl: x.sl, lu, cd: j.cd, c0: j.cd, m0: M.min, nota: 6.2, am: 0, min: 0 }); M.conta = null; if (M.machucado === x) M.machucado = null; return true;
  }
  // (8.23.0) sai o mais cansado de quem está em campo, se o banco tem alguém que rende quase o mesmo naquele lugar. Antes só trocava abaixo de 52 de fôlego: quase nunca, e o time morria no fim
  function trocarCansado(M) { if (M.subs >= maxT(M)) return false; const c = M.campo.filter((x) => x.lu !== 'GK' && !x.m0).sort((p, q) => p.cd - q.cd)[0]; if (!c || c.cd > 74) return false; const b = M.bco.map(acha).filter((j) => j && j.p !== 'GK' && podeJogar(j)).sort((p, q) => rende(q, c.lu) - rende(p, c.lu))[0]; return !!b && rende(b, c.lu) > rende(Object.assign({}, acha(c.id), { cd: c.cd }), c.lu) - 0.15 && trocar(M, c.id, b.id); }
  const pedePen = (J, a, b) => (J.tipo === 'C' ? a === b : J.tipo === 'N' && !!INT && INT.pede(J, a, b));   // (9.4.0) este jogo, com este placar, vai para os pênaltis? (na volta, conta o agregado)
  // (9.10.0) este jogo tem prorrogação? (as regras: Prorroga, no jogo.js). Na copa do país, f 4 é a final e 3 a semifinal
  const temPr = (J) => (J.tipo === 'C' ? !!window.Prorroga && window.Prorroga.tem('cn', { pais: S.pais, fase: J.f === 4 ? 'f' : J.f === 3 ? 's' : '' }) : J.tipo === 'N' && !!INT && !!INT.temPr && INT.temPr(J));
  const vaiPr = (J, M) => !M.pr && M.min < 120 && pedePen(J, M.pl[0], M.pl[1]) && temPr(J);
  function trocarAuto(M) { for (const x of M.campo) { const j = acha(x.id); if (j && j.lim && x.min >= j.lim && M.subs < maxT(M)) { const b = M.bco.map(acha).filter((q) => podeJogar(q) && (q.p === 'GK') === (x.lu === 'GK') && !(q.lim && q.lim < 45)).sort((p, q) => rende(q, x.lu) - rende(p, x.lu))[0]; if (b) { trocar(M, x.id, b.id); break; } } } while (M.machucado && M.subs < maxT(M)) { const x = M.machucado, b = M.bco.map(acha).filter(podeJogar).sort((p, q) => rende(q, x.lu) - rende(p, x.lu))[0]; if (!b) { M.machucado = null; break; } trocar(M, x.id, b.id); } M.machucado = null; if ([58, 66, 74].includes(M.min) && M.subs < 4) trocarCansado(M); }
  function penaltisSim(M) {                                              // (9.3.0) um chute de cada vez, e acaba quando já está decidido. seq: [[time, entrou]...], para a prancheta mostrar os mesmos chutes
    const f = contaSim(M), q = [0.74 + clamp((f.A.fwd - f.B.gk) * 0.02, -0.08, 0.08) + (API.penTreino ? API.penTreino() : 0), 0.74 + clamp((f.B.fwd - f.A.gk) * 0.02, -0.08, 0.08)], pl = [0, 0], n = [0, 0], seq = [], t0 = sorte(0.5) ? 0 : 1;
    for (let k = 0; k < 60; k++) { const t = (k + t0) % 2; const g = sorte(q[t]); seq.push([t, g]); n[t]++; if (g) pl[t]++; if (n[0] <= 5 && n[1] <= 5 && n[0] + n[1] <= 10) { if (pl[0] > pl[1] + 5 - n[1] || pl[1] > pl[0] + 5 - n[0]) break; } else if (n[0] === n[1] && pl[0] !== pl[1]) break; }
    if (pl[0] === pl[1]) { pl[0]++; seq.push([0, true]); } pl.seq = seq; return pl;
  }
  function resultadoSim(M) { const notas = {}, min = {}; for (const x of M.campo.concat(M.saiu)) { notas[x.id] = r1(clamp(x.nota + (M.pl[0] > M.pl[1] ? 0.5 : M.pl[0] < M.pl[1] ? -0.4 : 0) + entre(-0.4, 0.5), 3, 10)); min[x.id] = x.min; } return { gp: M.pl[0], gc: M.pl[1], pr: !!M.pr, pen: M.pen || null, gols: M.gols, am: M.am, vm: M.vm, les: M.les, usou: M.campo.concat(M.saiu).map((x) => x.id), notas, min, fin: M.fin }; }
  // (8.23.0, pedido do Herick) A MESMA PARTIDA DA PRANCHETA, SEM A TELA. op.fala: a preleção e o clima (antes, o "só o resultado" jogava isso fora); op.Q: uma partida já começada (o PULAR no meio da partida em 3D);
  //   no intervalo o auxiliar escolhe a conversa que cabe no placar (API.falaAuto, do mestreJogo.js); as trocas são as do trocarAuto: quem se machuca, quem chegou ao limite do médico e quem cansou
  function simular(J, op) {
    op = op || {}; const M = op.Q || criarSim(J); if (op.fala) { M.fala = (M.fala || 0) + op.fala; M.conta = null; }
    const t0 = S.tat; S.tat = Object.assign({}, t0);                    // o plano de verdade volta no fim: aqui o auxiliar mexe nele, como você mexeria na prancheta (perdendo, sobe a linha e o ritmo; ganhando no fim, segura)
    try { while (M.min < 90) { passo(M); trocarAuto(M); if (M.min === 45) { M.fala = (M.fala || 0) + (API.falaAuto ? API.falaAuto(J, M.pl[0] - M.pl[1]) : 0.05); M.conta = null; } if (M.min === 61 || M.min === 76) { const d = M.pl[0] - M.pl[1]; if (d < 0) { S.tat.linha = 1; S.tat.ritmo = 1; } else if (d > 0 && M.min > 70) { S.tat.linha = -1; S.tat.ritmo = Math.min(0, S.tat.ritmo); } M.conta = null; } } if (M.pr || vaiPr(J, M)) { M.pr = 1; M.conta = null; while (M.min < 120) { passo(M); trocarAuto(M); } } } finally { S.tat = t0; } if (pedePen(J, M.pl[0], M.pl[1])) M.pen = penaltisSim(M); return resultadoSim(M);
  }

  // ============================================================================================ O FIM DA TEMPORADA
  function fecharTemporada() {
    const T3 = tabela(), pos = T3.find((x) => x.k === 'eu').ps, n = T3.length, u = PREMIO[S.div] * dfc().d, d0 = S.div, R = { temp: S.temp, div: d0, pos, n, prem: 0, muda: 0, camp: pos === 1, copa: S.copa && S.copa.camp === 'eu', aposenta: [], saem: [], base: [], pats: [], cresceu: [], tab: T3.slice(0, 5).map((x) => [x.k, x.p]) }; S.posAnt = pos;
    const pr = d0 === 'V' || d0 === 'Q' ? u * (pos === 1 ? 38 : pos <= 4 ? 16 : 5) : u * (pos === 1 ? 46 : 26 * Math.pow(1 - (pos - 1) / n, 1.5) + 4); R.prem = arred(pr); mexer(R.prem, 'pre', TX.xPremio);
    // as cobranças dos patrocinadores e dos investidores
    const golsF = T3.find((x) => x.k === 'eu').gp, quemFica = []; for (const p of S.pat.slice()) { const ok = p.ex[0] === 'pos' ? pos <= p.ex[1] : p.ex[0] === 'hum' ? S.hum >= p.ex[1] : p.ex[0] === 'gols' ? golsF >= p.ex[1] : true; if (p.ex[0] !== 'nada' && p.ex[0] !== 'esc') { if (ok) mexer(arred(p.v * 4), 'pat', TX.xMeta, { m: p.id }); p.h = clamp(p.h + (ok ? 12 : -22), 0, 100); } if (p.ate <= S.temp) { S.pat.splice(S.pat.indexOf(p), 1); R.pats.push([p.id, ok && p.h > 45]); if (ok && p.h > 45) quemFica.push(p); } }
    for (const i of S.inv) { const ok = pos <= i.meta; i.h = clamp(i.h + (ok ? 15 : -25), 0, 100); if (S.din > 0) { const lu = Math.round(S.din * i.pct / 100 * 0.3); mexer(-lu, 'inv', TX.xLucro, i.n); } }
    // quem sobe e quem cai (o meu grupo pela tabela; os outros por uma conta resumida)
    const nS = nSobe(), sobe = {}, cai = {}; for (const d of ['A', 'B', 'Q', 'V']) { const L = (d === d0 ? T3.map((x) => x.k) : S.ligas[d].slice().map((k) => [k, forca(k).media + entre(-0.55, 0.55)]).sort((a, b) => b[1] - a[1]).map((x) => x[0])); sobe[d] = L.slice(0, d === 'Q' || d === 'V' ? 4 : nS); cai[d] = L.slice(-(d === 'A' ? nS : d === 'B' ? 4 : 4)); R[d + 'camp'] = L[0]; (R._ord = R._ord || {})[d] = L; }
    const euV = d0 === 'V' && pos <= 4, euQ = d0 === 'Q', novo = { A: S.ligas.A.filter((k) => !cai.A.includes(k)).concat(sobe.B), B: S.ligas.B.filter((k) => !cai.B.includes(k) && !sobe.B.includes(k)).concat(cai.A) };
    const reserva = S.ligas.C.slice(), sobeQ = euQ && pos <= 4 ? sobe.Q : sobe.Q.filter((k) => k !== 'eu').slice(0, 1).concat(embaralha(reserva).slice(0, 3)); while (novo.B.length < S.ligas.B.length) { const k = sobeQ.shift() || reserva.find((x) => !novo.B.includes(x)); if (!k) break; if (!novo.B.includes(k)) novo.B.push(k); const i = reserva.indexOf(k); if (i >= 0) reserva.splice(i, 1); }
    for (const k of cai.B) if (k !== 'eu' && !novo.B.includes(k) && !reserva.includes(k)) reserva.push(k);
    R.muda = d0 === 'V' ? (euV ? 1 : 0) : d0 === 'Q' ? (pos <= 4 ? 1 : pos > n - 2 ? -1 : 0) : d0 === 'B' ? (sobe.B.includes('eu') ? 1 : cai.B.includes('eu') ? -1 : 0) : cai.A.includes('eu') ? -1 : 0; const d1 = DIVS[DIVS.indexOf(d0) + R.muda];
    for (const d of ['A', 'B']) S.ligas[d] = novo[d].filter((k) => k !== 'eu' || d === d1); S.ligas.C = reserva.filter((k) => k !== 'eu').slice(0, 12); for (const d of ['Q', 'V']) S.ligas[d] = S.ligas[d].filter((k) => k !== 'eu'); for (const k of sobe.Q) if (k !== 'eu' && S.ligas.B.includes(k)) { S.ligas.Q = S.ligas.Q.filter((x) => x !== k); S.fz[k] = (S.fz[k] || 0) + 0.7; }
    for (const d of ['Q', 'V']) { const quer = d === d1 ? 9 : 9; while (S.ligas[d].length < quer) { const k = S.am.shift() || (d === 'Q' ? S.ligas.V.pop() : AMADORES[S.pais].map((x, i) => 'am_' + S.pais + '_' + i).find((x) => !S.ligas.Q.includes(x) && !S.ligas.V.includes(x) && !S.ligas.B.includes(x))); if (!k) break; if (!S.ligas[d].includes(k)) S.ligas[d].push(k); if (d === 'Q') S.fz[k] = Math.max(S.fz[k] || 0, 0.75); } S.ligas[d] = S.ligas[d].slice(0, 9); }
    if (d1 === 'B' || d1 === 'A') { if (!S.ligas[d1].includes('eu')) S.ligas[d1].push('eu'); const cheio = listaReal(d1).length; while (S.ligas[d1].length > cheio) { const i = S.ligas[d1].map((k) => (k === 'eu' ? 99 : forca(k).media)).reduce((m, v, q, a) => (v < a[m] ? q : m), 0); S.ligas.C.push(S.ligas[d1].splice(i, 1)[0]); } }
    for (const d of ['A', 'B', 'Q', 'V']) for (const k of S.ligas[d]) if (k !== 'eu') S.fz[k] = r2(clamp((S.fz[k] || 0) * 0.9 + entre(-0.22, 0.24) + (d === 'Q' ? 0.08 : 0), -1, 1.3));
    if (R.muda > 0) { torcida({ Q: 1.2, B: 3.2, A: 2.6 }[d1]); S.rep = clamp(S.rep + { Q: 7, B: 18, A: 18 }[d1], 1, 100); humor(18); } else if (R.muda < 0) { torcida(-0.35); S.rep = clamp(S.rep - 12, 1, 100); humor(-22); humPat(-20); } if (pos === 1) { S.tacas.push([S.temp, d0, 'L']); humor(12); torcida(0.12); S.rep = clamp(S.rep + 4, 1, 100); } if (R.copa) { S.tacas.push([S.temp, d0, 'C']); torcida(0.2); S.rep = clamp(S.rep + 7, 1, 100); }
    // os jogadores: um ano a mais, contratos, aposentadoria, a base
    const melhor = S.jog.slice().sort((a, b) => b.st.g - a.st.g)[0]; R.arti = melhor && melhor.st.g ? [melhor.n, melhor.st.g] : null; const cr = S.jog.filter((j) => j.st.j > 5).sort((a, b) => b.st.n / b.st.j - a.st.n / a.st.j)[0]; R.craque = cr ? [cr.n, r1(cr.st.n / cr.st.j)] : null;
    for (const e of S.empr.slice()) { if ((e.ate || 0) > S.temp && e.j.f > S.temp) { e.j.i++; e.js = e.nt = e.ps = 0; e.cn1 = e.cn2 = e.nt1 = e.nt2 = e.viu = 0; e.em0 = S.sem; continue; } voltarEmprestado(e); } for (const j of S.jog.slice()) if (j.emp && !((j.emp.ate || 0) > S.temp)) { R.saem.push(j.n); S.jog.splice(S.jog.indexOf(j), 1); if (S.lev[j.emp.k]) S.lev[j.emp.k] = S.lev[j.emp.k].filter((n) => n !== j.n); }   // (8.12.0) quem estava emprestado volta; quem veio emprestado vai embora
    for (const j of S.jog.slice()) { j.i++; if (j.i >= 35 && sorte((j.i - 33) * 0.2)) { R.aposenta.push(j.n); S.jog.splice(S.jog.indexOf(j), 1); } else if (j.f <= S.temp) { R.saem.push(j.n); S.jog.splice(S.jog.indexOf(j), 1); } }
    for (const e of S.eq.slice()) if (e.f <= S.temp) { if (sorte(0.75)) { e.f = S.temp + int(1, 2); e.s = arred(Math.max(e.s, SAL_EQ[e.nv]) * entre(1, 1.12)); } else { S.eq.splice(S.eq.indexOf(e), 1); msg('equipe', TX.mProfSaiu, e.n).d = { k: 'pred', p: { olheiro: 'adm', comercial: 'adm', contador: 'adm', medico: 'medico', fisio: 'medico', psicologo: 'medico', preparador: 'academia' }[e.c] || 'ct', aba: 'equipe' }; } }
    const t0 = teto(); S.div = d1; S.topo = topo(); R.abre = teto() - t0; S.temp++; const nb = Math.round(ef('base') ? 1.6 + ef('base') : 0); S.jovens = []; for (let i = 0; i < nb; i++) { const m0 = { V: 3.3, Q: 3.9, B: 4.7, A: 5.5 }[d1] + ef('base') * 0.12 + entre(-0.5, 0.4), j = novoJogador({ p: pick(['GK', 'DEF', 'DEF', 'MID', 'MID', 'FWD']), i: int(16, 18), alvo: m0, pt: m0 + 0.9 + rnd() * rnd() * (2.4 + ef('base') * 0.45) * (S.pres.tr === 'formador' ? 1.15 : 1) }); j.c = arred(j.c * 0.5); S.jovens.push(j); } R.base = S.jovens.map((j) => j.id);
    let g = 0; while (S.jog.length < 16 && g++ < 20) { const c = { GK: 2, DEF: 5, MID: 5, FWD: 3 }, p = Object.keys(c).find((q) => S.jog.filter((j) => j.p === q).length < c[q]) || 'MID', j = novoJogador({ p, alvo: mediaTime() - 0.4 }); j.f = S.temp; S.jog.push(j); }   // o clube nunca fica sem time para entrar em campo
    S.ingresso = Math.round(INGRESSO[S.div] * (S.div === d0 ? S.ingresso / INGRESSO[d0] : 1)); S.fin.hist.push([R.temp, d0, pos, Math.round(S.din)]); S.fin.temp = {}; S.contas = S.contas.filter((c) => c); for (const j of S.jog) { j.su = 0; j.cd = 95; if (j.l) { j.l.w = Math.max(0, j.l.w - 4); if (!j.l.w) j.l = null; } } numerar(); if (INT && (d0 === 'A' || d0 === 'B')) INT.fimDaTemporada(R._ord, R.temp, S.copa && S.copa.camp, S.ligas); else if (S.int) S.int.copas = {}; delete R._ord; montarTemporada(); renovarLivres(); renovarCandidatos(); escalar(true); S.posL = 0;
    // (8.23.0) quem quer renovar o patrocínio renova pela divisão nova: marca grande não desce junto, e o valor é o da divisão
    for (const p of quemFica) { const n = [1, 2, 3, 4, 5].find((q) => marcasDoDegrau(q).includes(p.id)) || 1, o = n <= tetoPat() ? novaOfertaPat(p.slot) : null; if (o) S.ofPat.push(Object.assign(o, { id: p.id, slot: p.slot, v: arred(clamp(p.v * entre(1.05, 1.3), o.v * 0.7, o.v * 1.6)), lv: arred(o.v * 3), t: 2, em: S.sem + 8, ped: 0 })); }
    if (API.aTemporada) API.aTemporada(); return R;
  }

  // ============================================================================================ UM CLUBE NOVO
  const MIN_J = 16, MAX_J = 28;
  function novoClube(op) {                                               // op: { pais, clube: { nome, sigla, cidade, uni, uni2, kit, emb }, pres, aux }
    S = { fem: op.fem ? 1 : 0, v: 2, nId: 100, sem: 1, temp: 1, iw: 0, pais: op.pais || 'BR', div: 'V', clube: op.clube, pres: op.pres, aux: op.aux || null, din: 60000, jog: [], tit: [], bco: [], tat: { form: '4-4-2', com: 'posse', sem: 'media', linha: 0, ritmo: 0, foco: 'n', marca: 0 }, ent: {}, treino: { k: 'equilibrado', i: 1 }, eq: [], cand: [], dif: 'normal', topo: 0, pred: { estadio: 1, ct: 0, medico: 0, academia: 0, adm: 0, base: 0, loja: 0, imprensa: 0 }, obras: [], empr: [], inaug: [], pat: [], ofPat: [], inv: [], fas: 420, hum: 55, rep: 6, ingresso: INGRESSO.V, emp: [], contas: [], ext: [], fin: { sem: {}, temp: {}, ant: {}, cx: [], hist: [] }, livres: [], ach: [], neg: [], bus: [], ofV: [], lev: {}, novos: [], jovens: [], fz: {}, cx: [], hist: [], tacas: [], pubs: [], evs: {}, pend: [], verm: 0, capitao: 0, seq: 0, imp: 50, ar: 60, miss: [], prom: [], manch: [], papo: [] };
    return S;
  }
  const PRECISA = { GK: 2, DEF: 6, MID: 6, FWD: 4 };
  function sortearElenco(n) {                                            // completa o elenco com gente de 1 a 2 estrelas, uns melhores que os outros
    const conta = (p) => S.jog.filter((j) => j.p === p).length, q = Math.min(n || 22, MAX_J), out = []; while (S.jog.length < q) { const p = Object.keys(PRECISA).find((x) => conta(x) < PRECISA[x]) || pick(['DEF', 'MID', 'FWD', 'DEF', 'MID', 'GK']); const x = rnd(), j = novoJogador({ p, alvo: clamp(3.75 + (x < 0.18 ? entre(0.35, 0.75) : x < 0.6 ? entre(-0.15, 0.35) : entre(-0.75, -0.1)), 2.9, 4.55) }); j.c = salarioDe(media(j)); S.jog.push(j); out.push(j); } numerar(); return out;
  }
  function comecar() {                                                   // depois da fundação: a liga, o calendário, os primeiros contatos
    for (const j of S.jog) { j.f = S.temp + int(1, 2); if (!j.c) j.c = salarioDe(media(j)); } numerar(); montarLigas(); for (const f of ['f4-4-2', 'cposse', 'smedia']) S.ent[f] = 42; montarTemporada(); renovarLivres(); renovarCandidatos(); escalar(false); const l = S.jog.slice().sort((a, b) => (b.pe === 'lider' ? 2 : 0) + b.i / 20 - (a.pe === 'lider' ? 2 : 0) - a.i / 20)[0]; S.capitao = l ? l.id : 0;
    for (const s of ['master', 'manga']) { const o = novaOfertaPat(s); if (o) S.ofPat.push(o); } msg('clube', TX.mBemVindo, S.clube.nome);
  }

  // ============================================================================================ O SAVE
  const CH = 'futebolJs.mestre.v1';
  const indice = () => { try { return JSON.parse(localStorage.getItem(CH)) || {}; } catch (e) { return {}; } };
  function gravar(slot) {                                                // as contas de cabeça (as chaves com _) ficam de fora
    try { const tx = JSON.stringify(S, (k, v) => (k && k[0] === '_' ? undefined : v)); localStorage.setItem(CH + '.s' + slot, tx); const I = indice(); I[slot] = { nome: S.clube.nome, resumo: resumo(), data: new Date().toISOString() }; localStorage.setItem(CH, JSON.stringify(I)); if (typeof Memoria !== 'undefined') { Memoria.usar('mestre', 20 + slot); Memoria.deuCerto(0, 'mestre'); } return tx.length; } catch (e) { console.warn('[Mestre] não gravou:', e && e.name); if (typeof Memoria !== 'undefined') { Memoria.usar('mestre', 20 + slot); Memoria.falhou(e, 0, null, 'mestre'); } return 0; }   // (9.7.0) avisa na tela
  }
  const resumo = () => Tf(TX.resumo, S.temp, T(nomeDiv()), S.comp ? minhaPos() : 1) + (S.fem ? ' · ' + T('Feminino') : '');
  function abrir(slot) { let o = null; try { o = JSON.parse(localStorage.getItem(CH + '.s' + slot)); } catch (e) { o = null; } if (!o || !o.clube) return null; if (typeof Memoria !== 'undefined') Memoria.usar('mestre', 20 + slot); S = o; remendar(); if (INT) INT.abriu(); return S; }
  function remendar() { const D = { empr: [], evs: {}, pend: [], inaug: [], novos: [], jovens: [], ach: [], bus: [], neg: [], ofV: [], lev: {}, inv: [], pubs: [], tacas: [], ext: [], obras: [], ofPat: [], contas: [], emp: [], miss: [], prom: [], manch: [], papo: [] }; if (S.imp == null) S.imp = 50; if (S.ar == null) S.ar = 60; for (const j of (S.ach || []).concat(S.jog || [])) if (typeof j.ex === 'number') { if (S.jog && !S.jog.includes(j)) j.prz = j.ex; delete j.ex; } for (const j of (S.jog || []).concat((S.empr || []).map((e) => e.j))) if (j.hi == null) j.hi = r1(clamp(50 + ((j.m || 60) - 60) * 0.35, 0, 100)); for (const k in D) if (S[k] == null) S[k] = D[k]; for (const k in PRED) if (S.pred[k] == null) S.pred[k] = 0;
    if ((S.v | 0) < 2) { const EA = [0, 1, 3, 5, 7, 9, 10], OA = [0, 1, 2, 5, 7, 9]; for (const k in PRED) S.pred[k] = (k === 'estadio' ? EA : OA)[S.pred[k]] || 1; for (const o of S.obras) o.n = S.pred[o.k] + 1; S.dif = { facil: 'facil', dificil: 'dificil' }[(S.pref || {}).dif] || 'normal'; S.v = 2; }   // (8.12.0) os 5 níveis antigos viram os da régua nova que valem o mesmo
    S.topo = topo(); if (!S.dif) S.dif = 'normal'; }   // um save de versão mais velha ganha o que faltar
  function apagar(slot) { try { localStorage.removeItem(CH + '.s' + slot); const I = indice(); delete I[slot]; localStorage.setItem(CH, JSON.stringify(I)); } catch (e) { /* nada */ } }

  // ============================================================================================ OS TEXTOS QUE FICAM NO SAVE
  //   Os valores podem ser: um texto ou número · { t: chave de um time } · { m: id de uma marca } · { p: prédio } · { l: lesão } · { k: outra frase } · { f: outra frase, a: os valores dela } (8.12.0)
  const TX = {
    resumo: X('Temporada {0} · {1} · {2}º lugar', 'Season {0} · {1} · position {2}', 'Temporada {0} · {1} · puesto {2}', 'Stagione {0} · {1} · posizione {2}', 'Saison {0} · {1} · place {2}'),
    cSal: X('Salários atrasados', 'Unpaid wages', 'Sueldos atrasados', 'Stipendi arretrati', 'Salaires en retard'), cLuz: X('Conta de luz', 'Electricity bill', 'Factura de luz', 'Bolletta della luce', 'Facture d’électricité'), cImposto: X('Impostos', 'Taxes', 'Impuestos', 'Tasse', 'Impôts'), cViagem: X('Viagens do time', 'Team travel', 'Viajes del equipo', 'Trasferte della squadra', 'Déplacements de l’équipe'), cAgua: X('Conta de água', 'Water bill', 'Factura de agua', 'Bolletta dell’acqua', 'Facture d’eau'), cMaterial: X('Material esportivo', 'Sports equipment', 'Material deportivo', 'Materiale sportivo', 'Matériel sportif'), cSeguro: X('Seguro dos jogadores', 'Player insurance', 'Seguro de los jugadores', 'Assicurazione giocatori', 'Assurance des joueurs'), cMulta: X('Multa da federação', 'Federation fine', 'Multa de la federación', 'Multa della federazione', 'Amende de la fédération'),
    lMusc: X('lesão muscular', 'muscle injury', 'lesión muscular', 'lesione muscolare', 'blessure musculaire'), lTorn: X('torção no tornozelo', 'sprained ankle', 'esguince de tobillo', 'distorsione alla caviglia', 'entorse de la cheville'), lPanc: X('pancada na coxa', 'thigh knock', 'golpe en el muslo', 'botta alla coscia', 'béquille'), lJoel: X('lesão no joelho', 'knee injury', 'lesión de rodilla', 'infortunio al ginocchio', 'blessure au genou'), lFrat: X('fratura no pé', 'broken foot', 'fractura en el pie', 'frattura al piede', 'fracture du pied'),
    mAtraso: X('O caixa não deu conta: os salários atrasaram e o vestiário não gostou.', 'The cash ran out: wages are late and the dressing room is unhappy.', 'La caja no alcanzó: los sueldos se atrasaron y el vestuario está molesto.', 'La cassa non è bastata: stipendi in ritardo e spogliatoio scontento.', 'La caisse n’a pas suivi : les salaires sont en retard et le vestiaire est mécontent.'),
    mQuitou: X('Um empréstimo foi quitado.', 'A loan has been paid off.', 'Se terminó de pagar un préstamo.', 'Un prestito è stato estinto.', 'Un prêt a été remboursé.'), mProtesto: X('{0}: venceu e foi cobrada com multa. O nome do clube ficou sujo na praça.', '{0}: overdue and charged with a penalty. The club’s name took a hit.', '{0}: venció y se cobró con multa. El nombre del club quedó manchado.', '{0}: scaduta e riscossa con una multa. Il nome del club ne risente.', '{0} : échue et prélevée avec pénalité. La réputation du club en souffre.'),
    mAchou: X('{0} voltou da viagem com {1} nomes para você olhar.', '{0} is back from the trip with {1} names for you to look at.', '{0} volvió del viaje con {1} nombres para que veas.', '{0} è tornato dal viaggio con {1} nomi da guardare.', '{0} est de retour avec {1} noms à regarder.'), mClubeNao: X('{0} recusou a proposta por {1}. Falam em {2}.', '{0} turned down the bid for {1}. They mention {2}.', '{0} rechazó la oferta por {1}. Hablan de {2}.', '{0} ha rifiutato l’offerta per {1}. Parlano di {2}.', '{0} a refusé l’offre pour {1}. Ils parlent de {2}.'),
    mJogNao: X('{0} não quis vir: achou o salário ou o projeto pequeno.', '{0} did not want to come: the wage or the project felt too small.', '{0} no quiso venir: el sueldo o el proyecto le pareció chico.', '{0} non ha voluto venire: stipendio o progetto troppo piccoli.', '{0} n’a pas voulu venir : salaire ou projet trop modeste.'), mCheio: X('{0} topou, mas o elenco já está com 28.', '{0} said yes, but the squad already has 28.', '{0} aceptó, pero la plantilla ya tiene 28.', '{0} ha accettato, ma la rosa è già di 28.', '{0} a dit oui, mais l’effectif compte déjà 28 joueurs.'), mSemCaixa: X('{0} topou, mas o caixa não tinha o dinheiro na hora de assinar.', '{0} said yes, but there was no money when it was time to sign.', '{0} aceptó, pero no había dinero al firmar.', '{0} ha accettato, ma al momento della firma mancavano i soldi.', '{0} a dit oui, mais la caisse était vide au moment de signer.'),
    mChegou: X('{0} chegou, vindo de {1}.', '{0} has arrived from {1}.', '{0} llegó desde {1}.', '{0} è arrivato da {1}.', '{0} arrive de {1}.'), mProposta: X('{0} quer comprar {1}.', '{0} want to buy {1}.', '{0} quiere comprar a {1}.', '{0} vuole comprare {1}.', '{0} veut acheter {1}.'), mVoltou: X('{0} está liberado pelo departamento médico.', '{0} has been cleared by the medical team.', '{0} recibió el alta médica.', '{0} ha avuto il via libera dai medici.', '{0} a le feu vert des médecins.'),
    mLesTreino: X('{0} se machucou no treino: {1}, {2} semana(s).', '{0} got hurt in training: {1}, {2} week(s).', '{0} se lesionó en el entrenamiento: {1}, {2} semana(s).', '{0} si è fatto male in allenamento: {1}, {2} settimana/e.', '{0} s’est blessé à l’entraînement : {1}, {2} semaine(s).'), mLesJogo: X('{0} saiu machucado: {1}, {2} semana(s).', '{0} came off injured: {1}, {2} week(s).', '{0} salió lesionado: {1}, {2} semana(s).', '{0} è uscito infortunato: {1}, {2} settimana/e.', '{0} est sorti blessé : {1}, {2} semaine(s).'),
    mObra: X('Obra entregue: {0}, nível {1}.', 'Work finished: {0}, level {1}.', 'Obra entregada: {0}, nivel {1}.', 'Lavori finiti: {0}, livello {1}.', 'Travaux terminés : {0}, niveau {1}.'), mPatSaiu: X('{0} rompeu o patrocínio.', '{0} has ended the sponsorship.', '{0} rompió el patrocinio.', '{0} ha interrotto la sponsorizzazione.', '{0} a rompu le parrainage.'), mOferta: X('{0} quer aparecer no uniforme.', '{0} wants to be on the kit.', '{0} quiere aparecer en la camiseta.', '{0} vuole comparire sulla maglia.', '{0} veut figurer sur le maillot.'), mProfSaiu: X('{0} não renovou e deixou a equipe.', '{0} did not renew and left the staff.', '{0} no renovó y dejó el equipo.', '{0} non ha rinnovato e lascia lo staff.', '{0} n’a pas prolongé et quitte l’équipe.'), mVoltaEmp: X('{0} voltou do empréstimo ao {1}: {2} jogos, nota média {3}.', '{0} is back from the loan at {1}: {2} matches, average rating {3}.', '{0} volvió de la cesión en {1}: {2} partidos, nota media {3}.', '{0} è tornato dal prestito al {1}: {2} partite, media voto {3}.', '{0} revient de son prêt à {1} : {2} matchs, note moyenne {3}.'), mBemVindo: X('O {0} nasceu. O campo é de terra, o caixa é curto e a cidade ainda não sabe o nome do time.', '{0} is born. The pitch is dirt, the cash is short and the town does not know the team’s name yet.', 'Nació {0}. La cancha es de tierra, la caja es corta y la ciudad aún no sabe el nombre del equipo.', 'È nato {0}. Il campo è di terra, la cassa è corta e la città non conosce ancora il nome della squadra.', '{0} est né. Le terrain est en terre, la caisse est courte et la ville ne connaît pas encore le nom de l’équipe.'),
    xConta: X('{0}', '{0}', '{0}', '{0}', '{0}'), xProtesto: X('{0} (com multa)', '{0} (with penalty)', '{0} (con multa)', '{0} (con multa)', '{0} (avec pénalité)'), xEmp: X('Empréstimo do banco', 'Bank loan', 'Préstamo del banco', 'Prestito bancario', 'Prêt bancaire'), xMultaPat: X('Multa por trocar {0}', 'Penalty for replacing {0}', 'Multa por cambiar a {0}', 'Penale per sostituire {0}', 'Pénalité pour remplacer {0}'), xLuvas: X('Assinatura com {0}', 'Signing with {0}', 'Firma con {0}', 'Firma con {0}', 'Signature avec {0}'), xContrata: X('Contratação de {0}', 'Hiring {0}', 'Contratación de {0}', 'Ingaggio di {0}', 'Recrutement de {0}'), xRescisao: X('Rescisão de {0}', 'Termination: {0}', 'Rescisión de {0}', 'Risoluzione: {0}', 'Résiliation : {0}'), xObra: X('Obra: {0}', 'Building work: {0}', 'Obra: {0}', 'Lavori: {0}', 'Travaux : {0}'), xLuvasJ: X('Luvas de {0}', 'Signing fee: {0}', 'Prima de {0}', 'Premio alla firma: {0}', 'Prime de {0}'), xGol: X('Bônus por gol de {0}', 'Goal bonus: {0}', 'Bono por gol de {0}', 'Bonus gol di {0}', 'Prime de but de {0}'), xBusca: X('Viagem de {0}', 'Scouting trip: {0}', 'Viaje de {0}', 'Viaggio di {0}', 'Voyage de {0}'), xCompra: X('Compra de {0}', 'Bought {0}', 'Compra de {0}', 'Acquisto di {0}', 'Achat de {0}'), xVenda: X('Venda de {0}', 'Sold {0}', 'Venta de {0}', 'Cessione di {0}', 'Vente de {0}'), xBil: X('Bilheteria contra {0}', 'Gate vs {0}', 'Taquilla contra {0}', 'Incasso contro {0}', 'Billetterie contre {0}'), xCopa: X('Prêmio da copa', 'Cup prize money', 'Premio de la copa', 'Premio della coppa', 'Prime de coupe'), xBicho: X('Prêmio do jogo', 'Match prize', 'Premio del partido', 'Premio partita', 'Prime de match'), xPremio: X('Prêmio da temporada', 'Season prize money', 'Premio de la temporada', 'Premio stagionale', 'Prime de la saison'), xMeta: X('Meta cumprida com {0}', 'Target met with {0}', 'Meta cumplida con {0}', 'Obiettivo raggiunto con {0}', 'Objectif atteint avec {0}'), xLucro: X('Parte do lucro de {0}', 'Profit share: {0}', 'Parte de la ganancia de {0}', 'Quota utili di {0}', 'Part des bénéfices de {0}'),
  };
  const NOME_PRED = { estadio: X('Estádio', 'Stadium', 'Estadio', 'Stadio', 'Stade'), ct: X('Centro de treinamento', 'Training centre', 'Centro de entrenamiento', 'Centro sportivo', 'Centre d’entraînement'), medico: X('Departamento médico', 'Medical centre', 'Departamento médico', 'Centro medico', 'Centre médical'), academia: X('Preparação física', 'Fitness centre', 'Preparación física', 'Preparazione atletica', 'Préparation physique'), adm: X('Administração', 'Head office', 'Administración', 'Amministrazione', 'Administration'), base: X('Categoria de base', 'Youth academy', 'Cantera', 'Settore giovanile', 'Centre de formation'), loja: X('Loja do clube', 'Club shop', 'Tienda del club', 'Negozio del club', 'Boutique du club'), imprensa: X('Sala de imprensa', 'Press centre', 'Sala de prensa', 'Sala stampa', 'Salle de presse') };
  const valorTx = (a) => (a && typeof a === 'object' ? (a.t ? T(time(a.t).nome) : a.m ? (Marcas.porId[a.m] || { nome: '?' }).nome : a.p ? T(NOME_PRED[a.p]) : a.l ? T(TX[a.l]) : a.k ? T(a.k) : a.f ? texto(a.f, a.a) : '') : typeof a === 'number' && Math.abs(a) >= 1000 ? grana(a) : a);
  const texto = (t, a) => Tf(t, ...(a || []).map(valorTx));
  function grana(v, curto) {                                             // 1.250 · 84 mil · 3,2 mi · 1,1 bi (com a abreviação de cada idioma)
    const L = { pt: ['mil', 'mi', 'bi', ','], en: ['k', 'M', 'B', '.'], es: ['mil', 'M', 'MM', ','], it: ['mila', 'mln', 'mld', ','], fr: ['k', 'M', 'Md', ','] }[Idioma.atual] || ['mil', 'mi', 'bi', ','], n = v < 0 ? '-' : '', a = Math.abs(Math.round(v)), f = (x) => { const s = x >= 100 ? String(Math.round(x)) : x >= 10 ? x.toFixed(1) : x.toFixed(2); return s.replace(/\.?0+$/, (m) => (s.includes('.') ? '' : m)).replace('.', L[3]); };
    if (a < 10000 && !curto) return n + String(a).replace(/\B(?=(\d{3})+(?!\d))/g, L[3] === ',' ? '.' : ','); if (a < 1000) return n + a; if (a < 999500) return n + f(a / 1000) + ' ' + L[0]; if (a < 999.5e6) return n + f(a / 1e6) + ' ' + L[1]; return n + f(a / 1e9) + ' ' + L[2];
  }

  // (8.23.0) liga o futebol do clube (feminino ou masculino) no jogo inteiro e esquece as contas feitas com os times do outro
  async function mundo() { if (typeof MundoGenero !== 'undefined') await MundoGenero.preparar(fg()); for (const c of [cacheF, cacheE]) for (const k of Object.keys(c)) delete c[k]; }
  async function preparar() {                                            // baixa os times (o que o Editar já usa) uma vez
    if (SB) return; SB = (await Fases.carregar('serieb')).dados; ED = SB.editar; const R = await Promise.all([Fases.carregar('varzea'), Fases.carregar('mundo'), Fases.carregar('uniformes').catch(() => null), Fases.carregar('estadiosA').catch(() => null), Fases.carregar('cosmeticos').catch(() => null), Fases.carregar('mestreMundial').catch(() => null)]); VZ = R[0].dados; MU = window.MundoFJS; if (window.MestreMundial && window.MundialClubes) try { INT = window.MestreMundial.criar(API, SB); } catch (e) { console.warn('[Mestre] as competições de fora:', e); INT = null; } registrarLocais();
  }
  const API = { get INT() { return INT; }, pedePen, temPr, vaiPr, /* (9.10.0) */ /* (9.4.0) */ preparar, mundo, get S() { return S; }, set S(v) { S = v; }, DIVS, U, LIMITE, PRED, LUGARES, INGRESSO, CARGOS, PERS, SLOTS_PAT, FORMS, COMS, SEMS, TREINOS, TRACOS_P, TRACOS_A, DES, HABS, GRUPO, FASES, MIN_J, MAX_J, PRECISA, NOME_PRED, TX, LOCAIS, AMADORES,
    clamp, r1, rnd, sorte, pick, entre, int, embaralha, semDe, rndDe, arred, grana, texto, time, escudo, pintarEmb, media, estrelas, salarioDe, valorDe, pedeSalario, novoJogador, nomeNovo, acha, aparencia, pintado, paraMotor, patrosCamisa, arteMinha, uniObj, timeMeu, timeMotor, numerar, habObj, habArr, fit, podeJogar, rende, papeis, escalar, banco, faltam, setores, meusSetores, mediaTime, encaixe, ataqueContra, entros, minhaTat, tatDe, melhorTatica, forca, elencoAdv, nomeDiv, tabela, minhaPos, jogoDe, proximo, placar, nSobe,
    nivelEq, mexer, folha, folhaEq, manutencao, divida, podeGastar, limiteCred, capacidade, publico, tvSemana, lojaSemana, patroSemana, previsao, pagarConta, adiarConta, ofertasBanco, pegarEmprestimo, risco, humPat, humor, torcida, novaOfertaPat, negociarPat, assinarPat, livresPat, novoProf, vagasEq, contratarProf, demitirProf, obrasMax, custoObra, iniciarObra, TETO, teto, ef, tem, face, DIFS, dfc, mando, fatores, chances, emprestar, clubeParaEmprestar, voltarEmprestado, trazerEmprestado, celebDe, renovarLivres, renovarCandidatos, repercute, janela, contratarLivre, entrarNoElenco, fichaDeFora, olheiros, ocupado, negociar, buscar, vender, pedirMais, dispensar, renovar, machucar, ganharEnt, crescer, hiDe, cara, inspirar, inspTime, rendimento, mudouPreco, remontar, sugestao, janelaEm, janelaInfo, tetoPat, gasto90, PESO_HI,
    TIPOS_LES, chanceLesao, msg, avancarSemana, virarSemana, fecharJogo, criarSim, contaSim, passo, trocar, trocarAuto, penaltisSim, resultadoSim, simular, fecharTemporada, novoClube, sortearElenco, comecar, indice, gravar, abrir, apagar, resumo, get SB() { return SB; }, get ED() { return ED; }, get MU() { return MU; } };
  window.MestreNucleo = API;
  window.FutebolJS.registrarFase(Object.assign({ id: 'mestreNucleo', nome: 'Mestre de Clube (contas)', nucleoMinimo: '8.3.0', iniciar: async () => {} }, { api: API }));
})();
