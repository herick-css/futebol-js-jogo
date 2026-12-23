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
   - AS CIDADES (CID): a cidade de cada um dos 222 clubes (e a UF no Brasil) e a chance de NEVE num jogo no inverno de lá
     (dezembro a fevereiro na Europa; junho a agosto no sul). No Brasil só neva na serra gaúcha e um pouco no Paraná e em SC.
   - A 2ª DIVISÃO DE FORA: times gerados (nome, cores, brasão, cidade inventada), um pouco abaixo do pior da 1ª. Sobem e caem
     PAISES[p].sobe por temporada.
   - O MUNDO (P.mundo): as divisões de cada país em cada temporada e o resultado final das temporadas (a do país do jogador vem
     da tabela de verdade; as dos outros, de uma simulação RESUMIDA quando alguém precisa: a classificação continental, as
     propostas, a volta para lá).
   - AS CONTINENTAIS: Libertadores e Sul-Americana (América do Sul, no ano da temporada), Liga dos Campeões e Liga Europa (Europa,
     de setembro a maio). 16 times: 4 grupos de 4 (ida e volta, 6 rodadas, às terças), quartas e semifinais de ida e volta (no
     placar agregado; empate: pênaltis no jogo da volta) e final em jogo único. As vagas saem da temporada anterior (posição na
     liga e campeão da copa nacional).
   ===================================================================================================================== */
(() => {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  const T = (s) => (typeof window !== 'undefined' && typeof window.T === 'function' ? window.T(s) : s);
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

  // ============================================================================================ OS PAÍSES
  //   conf: 'sa' (Conmebol) ou 'eu' (Uefa) · cal: 'ano' ou 'eu' · nA/nB: times por divisão · turno: 1 = só ida (a Argentina, com 30)
  //   sobe: quantos sobem (e caem) · liga/liga2/copa: os nomes · cont: as vagas pela posição na liga ({ comp: [posições] }; a copa
  //   nacional dá a vaga 'copa' na competição de cima, ou a próxima da lista se o campeão já estiver nela) · sal: o fator do salário
  //   (a 2ª divisão de fora paga 0,7 disso) · fama: o peso de quem chama (as propostas de fora pesam pelo nível, não pela fama)
  const PAISES = {
    BR: { conf: 'sa', cal: 'ano', nA: 20, nB: 20, sobe: 4, sal: 1, liga: X('Brasileirão A', 'Brasileirão A', 'Brasileirão A', 'Brasileirão A', 'Brasileirão A'),
      liga2: X('Brasileirão B', 'Brasileirão B', 'Brasileirão B', 'Brasileirão B', 'Brasileirão B'), copa: X('Copa do Brasil', 'Brazilian Cup', 'Copa de Brasil', 'Coppa del Brasile', 'Coupe du Brésil'),
      cont: { lib: [1, 2, 3, 4, 5, 6], sul: [7, 8, 9, 10, 11, 12] } },
    AR: { conf: 'sa', cal: 'ano', nA: 30, nB: 30, turno: 1, sobe: 2, sal: 0.9, liga: X('Liga Argentina', 'Argentine League', 'Liga Argentina', 'Campionato argentino', 'Championnat argentin'),
      liga2: X('2ª divisão argentina', 'Argentine 2nd Division', 'Primera Nacional', 'Serie B argentina', '2e division argentine'), copa: X('Copa da Argentina', 'Argentine Cup', 'Copa Argentina', 'Coppa d’Argentina', 'Coupe d’Argentine'),
      cont: { lib: [1, 2, 3, 4], sul: [5, 6, 7, 8] } },
    CO: { conf: 'sa', cal: 'ano', nA: 20, nB: 20, sobe: 2, sal: 0.7, liga: X('Liga Colombiana', 'Colombian League', 'Liga Colombiana', 'Campionato colombiano', 'Championnat colombien'),
      liga2: X('2ª divisão colombiana', 'Colombian 2nd Division', 'Primera B colombiana', 'Serie B colombiana', '2e division colombienne'), copa: X('Copa da Colômbia', 'Colombian Cup', 'Copa Colombia', 'Coppa di Colombia', 'Coupe de Colombie'),
      cont: { lib: [1, 2], sul: [3, 4] } },
    CL: { conf: 'sa', cal: 'ano', nA: 16, nB: 16, sobe: 2, sal: 0.7, liga: X('Liga Chilena', 'Chilean League', 'Liga Chilena', 'Campionato cileno', 'Championnat chilien'),
      liga2: X('2ª divisão chilena', 'Chilean 2nd Division', 'Primera B chilena', 'Serie B cilena', '2e division chilienne'), copa: X('Copa do Chile', 'Chilean Cup', 'Copa Chile', 'Coppa del Cile', 'Coupe du Chili'),
      cont: { lib: [1, 2], sul: [3, 4] } },
    BO: { conf: 'sa', cal: 'ano', nA: 16, nB: 16, sobe: 2, sal: 0.55, liga: X('Liga Boliviana', 'Bolivian League', 'Liga Boliviana', 'Campionato boliviano', 'Championnat bolivien'),
      liga2: X('2ª divisão boliviana', 'Bolivian 2nd Division', 'Segunda boliviana', 'Serie B boliviana', '2e division bolivienne'), copa: X('Copa da Bolívia', 'Bolivian Cup', 'Copa Bolivia', 'Coppa di Bolivia', 'Coupe de Bolivie'),
      cont: { lib: [1, 2], sul: [3, 4] } },
    ES: { conf: 'eu', cal: 'eu', nA: 20, nB: 20, sobe: 3, sal: 1.6, liga: X('Liga Espanhola', 'Spanish League', 'Liga Española', 'Campionato spagnolo', 'Championnat d’Espagne'),
      liga2: X('2ª divisão espanhola', 'Spanish 2nd Division', 'Segunda División', 'Serie B spagnola', '2e division espagnole'), copa: X('Copa do Rei', 'King’s Cup', 'Copa del Rey', 'Coppa del Re', 'Coupe du Roi'),
      cont: { cha: [1, 2, 3, 4], eur: [5, 6, 7] } },
    EN: { conf: 'eu', cal: 'eu', nA: 20, nB: 20, sobe: 3, sal: 1.7, liga: X('Liga Inglesa', 'English League', 'Liga Inglesa', 'Campionato inglese', 'Championnat d’Angleterre'),
      liga2: X('2ª divisão inglesa', 'English 2nd Division', 'Segunda inglesa', 'Serie B inglese', '2e division anglaise'), copa: X('Copa da Inglaterra', 'English Cup', 'Copa de Inglaterra', 'Coppa d’Inghilterra', 'Coupe d’Angleterre'),
      cont: { cha: [1, 2, 3, 4], eur: [5, 6, 7] } },
    IT: { conf: 'eu', cal: 'eu', nA: 20, nB: 20, sobe: 3, sal: 1.4, liga: X('Liga Italiana', 'Italian League', 'Liga Italiana', 'Campionato italiano', 'Championnat d’Italie'),
      liga2: X('2ª divisão italiana', 'Italian 2nd Division', 'Segunda italiana', 'Serie B italiana', '2e division italienne'), copa: X('Copa da Itália', 'Italian Cup', 'Copa de Italia', 'Coppa Italia', 'Coupe d’Italie'),
      cont: { cha: [1, 2, 3], eur: [4, 5, 6] } },
    DE: { conf: 'eu', cal: 'eu', nA: 18, nB: 18, sobe: 3, sal: 1.45, liga: X('Liga Alemã', 'German League', 'Liga Alemana', 'Campionato tedesco', 'Championnat d’Allemagne'),
      liga2: X('2ª divisão alemã', 'German 2nd Division', 'Segunda alemana', 'Serie B tedesca', '2e division allemande'), copa: X('Copa da Alemanha', 'German Cup', 'Copa de Alemania', 'Coppa di Germania', 'Coupe d’Allemagne'),
      cont: { cha: [1, 2, 3], eur: [4, 5, 6] } },
    FR: { conf: 'eu', cal: 'eu', nA: 18, nB: 18, sobe: 3, sal: 1.3, liga: X('Liga Francesa', 'French League', 'Liga Francesa', 'Campionato francese', 'Championnat de France'),
      liga2: X('2ª divisão francesa', 'French 2nd Division', 'Segunda francesa', 'Serie B francese', '2e division française'), copa: X('Copa da França', 'French Cup', 'Copa de Francia', 'Coppa di Francia', 'Coupe de France'),
      cont: { cha: [1, 2], eur: [3, 4, 5] } },
  };
  const NOME_PAIS = { BR: X('Brasil', 'Brazil', 'Brasil', 'Brasile', 'Brésil'), ES: X('Espanha', 'Spain', 'España', 'Spagna', 'Espagne'), EN: X('Inglaterra', 'England', 'Inglaterra', 'Inghilterra', 'Angleterre'),
    FR: X('França', 'France', 'Francia', 'Francia', 'France'), DE: X('Alemanha', 'Germany', 'Alemania', 'Germania', 'Allemagne'), IT: X('Itália', 'Italy', 'Italia', 'Italia', 'Italie'),
    AR: X('Argentina', 'Argentina', 'Argentina', 'Argentina', 'Argentine'), CL: X('Chile', 'Chile', 'Chile', 'Cile', 'Chili'), BO: X('Bolívia', 'Bolivia', 'Bolivia', 'Bolivia', 'Bolivie'), CO: X('Colômbia', 'Colombia', 'Colombia', 'Colombia', 'Colombie') };
  // as competições continentais (16 times; a ordem de cima para baixo dentro de cada confederação)
  const CONT = {
    lib: { conf: 'sa', nome: X('Libertadores', 'Libertadores', 'Libertadores', 'Libertadores', 'Libertadores'), cor: '#c9a227' },
    sul: { conf: 'sa', nome: X('Sul-Americana', 'South American Cup', 'Sudamericana', 'Sudamericana', 'Sud-Américaine'), cor: '#2a64b8' },
    cha: { conf: 'eu', nome: X('Liga dos Campeões', 'Champions Cup', 'Copa de Campeones', 'Coppa dei Campioni', 'Coupe des Champions'), cor: '#1c2a6a' },
    eur: { conf: 'eu', nome: X('Liga Europa', 'Europa Cup', 'Copa Europa', 'Coppa Europa', 'Coupe Europa'), cor: '#e8742a' },
  };
  const CONTS_DE = { sa: ['lib', 'sul'], eu: ['cha', 'eur'] };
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
    const F = FAIXAS[p];
    if (F) { const n = F.length - 1; for (let i = 0; i < n; i++) { g.fillStyle = F[i + 1]; if (F[0] === 'v') g.fillRect(Math.round(i * w / n), 0, Math.ceil(w / n), h); else g.fillRect(0, Math.round(i * h / n), w, Math.ceil(h / n)); } if (p === 'AR') { g.fillStyle = '#f2c230'; g.fillRect(w / 2 - 1, h / 2 - 1, 2, 2); } return; }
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
    const paisDe = (k) => { const t = TIME_DE[k]; return t && t.pais && PAISES[t.pais] ? t.pais : 'BR'; };
    const confDe = (p) => (PAISES[p] || PAISES.BR).conf;
    const calDe = (p) => (PAISES[p] || PAISES.BR).cal;

    // ---- a 2ª divisão de cada país de fora (uma vez por carregamento; a mesma semente em todo save)
    const GERADOS = {};
    const NEVE_PAIS = { ES: 0.03, EN: 0.12, FR: 0.08, DE: 0.2, IT: 0.06, AR: 0.01, CO: 0, CL: 0.02, BO: 0.08 };
    for (const p of Object.keys(GERA)) {
      const G = GERA[p], n = PAISES[p].nB, r = SB.rndDe(SB.semDe('mundoB|' + p)), pk = (L) => L[Math.floor(r() * L.length)];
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

    // ---- o registro: país, cidade e neve de cada clube
    function lugar(k) {
      const t = TIME_DE[k], b = CID[k] || (t && t.cid) || null, e = t && t.cidEd, p = paisDe(k), c = e ? [e[0] || (b && b[0]) || '', e[1] || (b && b[1]) || '', b && !e[1] ? b[2] : e[2]] : b;   // (8.1.9) cidEd: a cidade e o estado escolhidos no Editar
      return { pais: p, uf: (c && c[1]) || (t && t.uf) || '', cidade: c ? c[0] : '', neve: c ? c[2] : 0 };
    }
    const cidadeTxt = (k) => { const L = lugar(k); return L.cidade ? T(L.cidade) : ''; };
    function chanceNeve(k, mes) { const L = lugar(k), f = INVERNO[hemisferio(L.pais)][mes] || 0; return L.neve * f; }
    // a chave da cidade (o mapa da cidade grande é montado com ela: dois clubes da mesma cidade, o mesmo mapa)
    const chaveCidade = (k) => { const L = lugar(k); return L.cidade ? L.pais + '|' + L.cidade : 'clube|' + k; };

    // ---- os nomes das competições
    function nomeLiga(p, div) { const P0 = PAISES[p] || PAISES.BR; return T(div === 'A' ? P0.liga : P0.liga2); }
    function nomeComp(Tm, comp) {
      const p = (Tm && Tm.pais) || 'BR';
      if (comp === 'liga') return nomeLiga(p, Tm ? Tm.divNosso : 'A');
      if (comp === 'cn' || comp === 'cdb') return T((PAISES[p] || PAISES.BR).copa);
      if (CONT[comp]) return T(CONT[comp].nome);
      return null;                                                       // (est e reg: o serieb.js dá o nome)
    }

    // ---- O MUNDO: as divisões e os resultados de cada país (W = P.mundo)
    const W = () => { const w = SB.W(); w.paises = w.paises || {}; w.cont = w.cont || {}; return w; };
    function divisoesPadrao(p) {
      if (p === 'BR') { const d = SB.divPadrao(); return { A: d.A.slice(), B: d.B.slice(), C: (d.C || []).slice() }; }
      return { A: (SB.LISTA[p] || []).map((t) => t.k), B: (GERADOS[p] || []).slice(), C: [] };
    }
    function entrada(p, ano) {
      const w = W(); if (!w.paises[p]) w.paises[p] = { ano, times: divisoesPadrao(p), res: {} };
      const e = w.paises[p]; if (!Number.isFinite(e.ano) && Number.isFinite(ano)) { e.ano = ano; for (const y of Object.keys(e.res || {})) if (!Number.isFinite(+y)) delete e.res[y]; }   // (8.0.29) conserta o ano estragado (NaN/null) de um save de teste
      return e;
    }
    // (8.0.29) saves de antes da 8.0.29: a temporada não tinha pais nem ano (o ano sai do 1º dia dela)
    function anoT(Tm) { if (!Tm.pais) Tm.pais = 'BR'; if (!Number.isFinite(Tm.ano)) Tm.ano = SB.anoDo(Tm.j1 != null ? Tm.j1 : SB.hoje()); return Tm.ano; }   // (8.0.29) sem j1 (antes da 7.4.6): o ano de hoje
    // uma temporada inteira de um país, num instante (liga das duas divisões e a copa): só para quem o jogador não está jogando
    function tabelaRapida(K, sem, turno) {
      const P0 = K.map((k) => ({ k, p: 0, v: 0, s: 0, g: 0 })), rod = SB.tabelaLiga(sem, K.length), R = turno === 1 ? rod.slice(0, rod.length / 2) : rod;
      for (const r of R) for (const [c, f] of r) {
        const [a, b] = SB.simularPlacar(K[c], K[f], 1, 1), A = P0[c], B = P0[f]; A.g += a; B.g += b; A.s += a - b; B.s += b - a;
        if (a > b) { A.p += 3; A.v++; } else if (a < b) { B.p += 3; B.v++; } else { A.p++; B.p++; }
      }
      return P0.sort((x, y) => y.p - x.p || y.v - x.v || y.s - x.s || y.g - x.g).map((x) => x.k);
    }
    function copaRapida(K) {                                             // mata-mata de jogo único entre os 32 mais fortes (ou todos)
      let L = K.slice().sort(forte).slice(0, 32);
      while (L.length > 1) {
        const prox = [], h = L.length / 2;
        for (let i = 0; i < h; i++) { const a = L[i], b = L[L.length - 1 - i], [x, y] = SB.simularPlacar(a, b, 1, 1); prox.push(x > y ? a : y > x ? b : (Math.random() < 0.5 ? a : b)); }
        L = prox.sort(forte);
      }
      return L[0] || null;
    }
    // quem sobe e quem cai (o Brasil: 4 da A com a B, 4 da B com a C dos reservas)
    function proxDivisoes(p, ordA, ordB, C) {
      const n = (PAISES[p] || PAISES.BR).sobe, caem = ordA.slice(-n), sobem = ordB.slice(0, n);
      const A = ordA.filter((k) => !caem.includes(k)).concat(sobem);
      if (p === 'BR') { const caemC = ordB.slice(-4), voltam = (C || []).slice(); return { A, B: ordB.filter((k) => !sobem.includes(k) && !caemC.includes(k)).concat(caem, voltam), C: caemC, sobem, caem, caemC }; }
      return { A, B: ordB.filter((k) => !sobem.includes(k)).concat(caem), C: [], sobem, caem, caemC: [] };
    }
    function simularResumida(p, e) {
      const sem = SB.semDe('res|' + p + '|' + e.ano), turno = (PAISES[p] || PAISES.BR).turno;
      const A = tabelaRapida(e.times.A, sem, turno), B = tabelaRapida(e.times.B, sem + 7, turno), copa = copaRapida(e.times.A.concat(e.times.B));
      e.res[e.ano] = { A, B, copa };
      const d = proxDivisoes(p, A, B, e.times.C); e.times = { A: d.A, B: d.B, C: d.C }; e.ano++;
      for (const y of Object.keys(e.res)) if (+y < e.ano - 3) delete e.res[y];   // (só as 3 últimas: o save não cresce)
    }
    // deixa o país p com as divisões da temporada `ano` (as anteriores simuladas). A temporada que o jogador está jogando não é simulada aqui.
    function garantirPais(p, ano) {
      const e = entrada(p, ano), J = SB.jogador(); let n = 0;
      while (e.ano < ano && n++ < 12) { if (J && J.pais === p && e.ano >= J.ano) break; simularResumida(p, e); }
      return e;
    }
    // o resultado final da temporada `ano` de um país (sem ele ainda: a ordem pela força, com um pouco de sorte)
    function resDe(p, ano) {
      const e = garantirPais(p, ano + 1); if (e.res[ano]) return e.res[ano];
      const r = SB.rndDe(SB.semDe('ini|' + p + '|' + ano)), ord = (K) => K.map((k) => [k, SB.forcaNum(k) + (r() - 0.5) * 0.6]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
      const R = { A: ord(e.times.A), B: ord(e.times.B), copa: ord(e.times.A)[Math.floor(r() * 6)] || null, ini: true }, J = SB.jogador();
      if (!(J && J.pais === p && J.ano <= ano)) e.res[ano] = R;           // (a temporada do jogador ainda vai ter o resultado de verdade)
      return R;
    }
    // a temporada do jogador terminou de verdade: guarda o resultado e as divisões da próxima
    function registrarResultado(Tm, ordA, ordB, copa, prox) {
      for (const k of Object.keys(CACHE_VAGAS)) delete CACHE_VAGAS[k];   // (as vagas continentais podem mudar)
      anoT(Tm); const p = Tm.pais || 'BR', e = entrada(p, Tm.ano);
      e.res[Tm.ano] = { A: ordA, B: ordB, copa: copa || null }; e.times = { A: prox.A.slice(), B: prox.B.slice(), C: (prox.C || []).slice() }; e.ano = Tm.ano + 1;
      for (const y of Object.keys(e.res)) if (+y < e.ano - 3) delete e.res[y];
    }
    // as vagas continentais da temporada `ano` de uma confederação (pela temporada anterior de cada país)
    const CACHE_VAGAS = {};
    function vagasConf(conf, ano) {
      const key = conf + '|' + ano; if (CACHE_VAGAS[key]) return CACHE_VAGAS[key];
      const [c1, c2] = CONTS_DE[conf], top = [], seg = [];
      for (const p of PAISES_DE[conf]) {
        const R = resDe(p, ano - 1), ord = R.A, cfg = PAISES[p].cont;
        let a = cfg[c1].map((i) => ord[i - 1]).filter(Boolean), b = cfg[c2].map((i) => ord[i - 1]).filter(Boolean);
        if (R.copa && !a.includes(R.copa)) { const sai = a.pop(); a.push(R.copa); b = b.filter((k) => k !== R.copa); if (sai) b.unshift(sai); b = b.slice(0, cfg[c2].length); }
        top.push(...a); seg.push(...b);
      }
      const usados = new Set(top.concat(seg)), resto = PAISES_DE[conf].flatMap((p) => garantirPais(p, ano).times.A).filter((k) => !usados.has(k)).sort(forte);
      while (top.length < 16 && resto.length) top.push(resto.shift());
      while (seg.length < 16 && resto.length) seg.push(resto.shift());
      return (CACHE_VAGAS[key] = { [c1]: top.slice(0, 16), [c2]: seg.slice(0, 16) });
    }
    // em qual continental um clube joga na temporada `ano` (ou null)
    function contDe(k, ano) { const conf = confDe(paisDe(k)), V = vagasConf(conf, ano); for (const c of CONTS_DE[conf]) if (V[c].includes(k)) return c; return null; }

    // ---- AS CONTINENTAIS: 4 grupos de 4 (ida e volta), quartas e semis de ida e volta, final em jogo único
    function montarCont(comp, ks, sem, ano) {
      const r = SB.rndDe(sem), L = ks.slice().sort(forte), potes = [0, 1, 2, 3].map((i) => L.slice(i * 4, i * 4 + 4).sort(() => r() - 0.5));
      let grupos = null, melhor = Infinity;                                // (8.0.29) cada grupo pega um de cada pote; até 60 sorteios, fica o com menos times do mesmo país no grupo
      for (let tent = 0; tent < 60 && melhor > 0; tent++) {
        const G = [[], [], [], []]; let rep = 0;
        for (const pote of potes) {
          const livres = pote.slice().sort(() => r() - 0.5), ordem = [0, 1, 2, 3].sort(() => r() - 0.5);
          for (const g of ordem) {
            let i = livres.findIndex((k) => !G[g].some((x) => paisDe(x) === paisDe(k))); if (i < 0) { i = 0; rep++; }
            G[g].push(livres.splice(i, 1)[0]);
          }
        }
        if (rep < melhor) { melhor = rep; grupos = G; }
      }
      const RODS = [[[0, 3], [1, 2]], [[2, 0], [3, 1]], [[0, 1], [2, 3]]], fases = [];
      for (const vira of [false, true]) for (const rod of RODS) {
        const F = []; grupos.forEach((G, gi) => { for (const [a, b] of rod) F.push({ c: vira ? G[b] : G[a], f: vira ? G[a] : G[b], gc: -1, gf: -1, pen: null, g: gi }); }); fases.push(F);
      }
      return { tipo: comp, cont: true, ano, times: L, grupos, fases, campeao: null };
    }
    function tabelaGrupo(C, gi) {
      const L = C.grupos[gi].map((k) => ({ k, j: 0, p: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 })), de = (k) => L.find((x) => x.k === k);
      for (let f = 0; f < Math.min(6, C.fases.length); f++) for (const g of C.fases[f]) {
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
    const ehVolta = (fi) => fi === 7 || fi === 9;
    function proxCont(C) {
      const nf = C.fases.length, F = C.fases[nf - 1]; if (!F || F.some((g) => g.gc < 0) || C.campeao) return;
      const novo = (c, f, extra) => Object.assign({ c, f, gc: -1, gf: -1, pen: null }, extra || {});
      if (nf === 6) { const t = [0, 1, 2, 3].map((gi) => tabelaGrupo(C, gi)); C.class = t.map((L) => L.map((x) => x.k)); C.fases.push([novo(t[1][1].k, t[0][0].k), novo(t[0][1].k, t[1][0].k), novo(t[3][1].k, t[2][0].k), novo(t[2][1].k, t[3][0].k)]); }
      else if (nf === 7 || nf === 9) C.fases.push(F.map((g, i) => novo(g.f, g.c, { ida: i })));
      else if (nf === 8) { const w = F.map((g) => vencedorDuelo(C, 7, g)); C.fases.push([novo(w[1], w[0]), novo(w[3], w[2])]); }
      else if (nf === 10) { const w = F.map((g) => vencedorDuelo(C, 9, g)).sort(forte); C.fases.push([novo(w[0], w[1], { final: true })]); }
      else if (nf === 11) { const g = F[0]; C.campeao = g.gc > g.gf ? g.c : g.gc < g.gf ? g.f : (g.pen && g.pen[1] > g.pen[0] ? g.f : g.c); }
    }
    // fecha uma fase de continental (o nosso jogo com o resultado R, se o jogador jogou)
    function fecharCont(Tm, v, nosso, R, sem) {
      const C = Tm.copas[v.comp], fi = v.fase, F = C && C.fases[fi]; if (!F) return null;
      for (const g of F) {
        if (g.gc >= 0) continue;
        const eNosso = nosso && (g.c === nosso || g.f === nosso);
        if (eNosso && R) { g.gc = R.gc; g.gf = R.gf; }
        else { const p = SB.simularPlacar(g.c, g.f, g.c === nosso ? sem : 1, g.f === nosso ? sem : 1); g.gc = p[0]; g.gf = p[1]; }
        if (g.final && g.gc === g.gf) g.pen = (eNosso && R && R.pen) || SB.penaltis(g.c, g.f);
        else if (ehVolta(fi)) { const g1 = C.fases[fi - 1][g.ida]; if (g.gc + g1.gf === g.gf + g1.gc) g.pen = (eNosso && R && R.pen) || SB.penaltis(g.c, g.f); }
      }
      proxCont(C);
      return C.campeao || null;
    }
    // o NOME da fase de uma continental (0 a 5: grupos; 6 e 7: quartas; 8 e 9: semi; 10: final)
    const FASE_CONT = [X('Fase de grupos', 'Group stage', 'Fase de grupos', 'Fase a gironi', 'Phase de groupes'), X('Quartas de final', 'Quarter-finals', 'Cuartos de final', 'Quarti di finale', 'Quarts de finale'),
      X('Semifinal', 'Semi-final', 'Semifinal', 'Semifinale', 'Demi-finale'), X('Final', 'Final', 'Final', 'Finale', 'Finale'), X('ida', 'first leg', 'ida', 'andata', 'aller'), X('volta', 'second leg', 'vuelta', 'ritorno', 'retour')];
    function nomeFaseCont(fi) { if (fi <= 5) return T(FASE_CONT[0]) + ' · ' + (fi + 1) + '/6'; if (fi === 10) return T(FASE_CONT[3]); return T(FASE_CONT[fi <= 7 ? 1 : 2]) + ' · ' + T(FASE_CONT[fi % 2 === 0 ? 4 : 5]); }
    // uma continental inteira num instante (as que o jogador não joga: o campeão fica registrado)
    function simularContInteira(C) { let n = 0; while (!C.campeao && n++ < 14) { const fi = C.fases.findIndex((F) => F.some((g) => g.gc < 0)); if (fi < 0) break; fecharCont({ copas: { x: C } }, { comp: 'x', fase: fi }, null, null, 1); } return C.campeao; }   // (8.0.29) fecha sempre a 1ª fase que ainda tem jogo sem placar (os grupos inteiros)

    // ---- O CALENDÁRIO de um país (as vagas da temporada: liga e copa nas quintas e sábados; a continental às terças)
    const METADE = { ano: [[27, 149], [180, 329]], eu: [[30, 149], [180, 329]] };
    const DIAS_CONT = { sa: [60, 74, 88, 102, 116, 130, 195, 209, 240, 254, 310], eu: [65, 79, 93, 107, 121, 135, 230, 244, 275, 289, 322] };   // (8.0.29) a final europeia até o fim de maio (antes das férias e da janela)
    function calendario(p, j1, nR, nCopa) {
      const MET = METADE[calDe(p)], N = nR + nCopa, n1 = Math.ceil(N / 2), dias = [];
      MET.forEach(([a, b], mi) => {
        const cand = []; for (let d = j1 + a; d <= j1 + b; d++) if ([3, 5].includes(SB.semanaDe(d))) cand.push(d);
        const q = mi === 0 ? n1 : N - n1; for (let i = 0; i < q; i++) dias.push(cand[Math.round(i * (cand.length - 1) / Math.max(1, q - 1))]);
      });
      const posCopa = new Map(); for (let f = 0; f < nCopa; f++) posCopa.set(Math.round((f + 0.6) * N / (nCopa + 0.4)), f);
      let rod = 0;
      return dias.map((dia, i) => {
        const h = SB.HORAS_JOGO[(i * 3 + Math.floor(i / 5)) % SB.HORAS_JOGO.length];
        return posCopa.has(i) && rod + (nCopa - posCopa.get(i)) <= N ? { dia, h, comp: 'cn', fase: posCopa.get(i), feito: false } : { dia, h, comp: 'liga', r: rod++, feito: false };
      }).filter((v) => v.comp !== 'liga' || v.r < nR);
    }
    function vagasCont(p, j1, comp) {
      return DIAS_CONT[confDe(p)].map((off, fase) => { let d = j1 + off; while (SB.semanaDe(d) !== 1) d++; return { dia: d, h: fase === 10 ? 17 : fase % 2 ? 19.5 : 21.5, comp, fase, feito: false }; });
    }
    const ordenar = (V) => V.sort((a, b) => a.dia - b.dia || a.h - b.h);
    // a continental do nosso time (se ele classificou): entra em T.copas e nas vagas
    function adicionarCont(Tm) {
      try {
        anoT(Tm); const p = Tm.pais || 'BR', comp = contDe(Tm.nosso, Tm.ano); if (!comp || Tm.copas[comp]) return Tm;
        const V = vagasConf(confDe(p), Tm.ano);
        Tm.copas[comp] = montarCont(comp, V[comp], SB.semDe('cont|' + comp + '|' + Tm.ano), Tm.ano);
        Tm.vagas = ordenar(Tm.vagas.concat(vagasCont(p, Tm.j1, comp)));
      } catch (e) { console.warn('[Mundo] continental:', e); }
      return Tm;
    }
    // ---- A COPA NACIONAL de um país de fora (32 times: a 1ª inteira e os mais fortes da 2ª; mata-mata de jogo único)
    function montarCopaPais(p, nosso, sem, times) {
      const r = SB.rndDe(sem), B = times.B.slice().sort(forte); let ks = times.A.slice().concat(B).slice(0, 32);
      if (!ks.includes(nosso)) { ks.pop(); ks.push(nosso); }
      ks.sort(forte);
      const fortes = [], fracos = []; for (let i = 0; i < 16; i++) { fortes.push(i); fracos.push(31 - i); } fortes.sort(() => r() - 0.5); fracos.sort(() => r() - 0.5);
      return { tipo: 'cn', pais: p, times: ks, fases: [fortes.map((a, i) => ({ c: ks[a], f: ks[fracos[i]], gc: -1, gf: -1, pen: null }))], campeao: null };
    }
    // ---- A TEMPORADA de um país de fora (no formato do serieb.js: times, ligaA, liga, copas, vagas)
    function tabela(sem, n, turno) { const R = SB.tabelaLiga(sem, n); return turno === 1 ? R.slice(0, R.length / 2) : R; }
    function novaTemporadaPais(p, nosso, j1, n, times, ano) {
      const P0 = PAISES[p], sem = SB.semDe('tp|' + p + '|' + nosso + '|' + n + '|' + j1);
      times = { A: times.A.slice(), B: times.B.slice(), C: [] };
      const Tm = { n, v: 3, pais: p, ano, j1, nosso, times, divNosso: times.A.includes(nosso) ? 'A' : 'B',
        ligaA: tabela(sem + 3, times.A.length, P0.turno), liga: tabela(sem, times.B.length, P0.turno), copas: { cn: montarCopaPais(p, nosso, sem + 1, times) }, fechadas: 0, est: {}, estA: {} };
      Tm.vagas = calendario(p, j1, Tm.ligaA.length, 5);
      return adicionarCont(Tm);
    }
    // o j1 (1º dia do ano da temporada) e o ano da temporada de um país num dia: a de agora ou, entre temporadas, a próxima
    function temporadaNoDia(p, dia) {
      const jan1 = SB.jan1Do(dia), mes = SB.mesDo(dia), ano = SB.anoDo(dia);
      if (calDe(p) === 'eu') { if (mes >= 6) return { j1: jan1 + 180, ano }; return { j1: jan1 - 180, ano: ano - 1 }; }
      if (mes === 12) return { j1: jan1 + 360, ano: ano + 1 };
      return { j1: jan1, ano };
    }
    // fecha as vagas que já passaram SEM o jogador (ele ainda não estava lá): simula tudo, sem "faltou"
    function fecharSemNos(Tm, v) {
      if (v.comp === 'liga') { for (const div of ['A', 'B']) if (Tm.times[div] && Tm.times[div].length) SB.simularRodada(Tm, div, v.r); }
      else { const C = Tm.copas[v.comp]; if (!C) return; if (C.cont) fecharCont(Tm, v, null, null, 1); else { const F = C.fases[v.fase]; if (F) { for (const g of F) { if (g.gc >= 0) continue; const s = SB.simularPlacar(g.c, g.f, 1, 1); g.gc = s[0]; g.gf = s[1]; if (g.gc === g.gf) g.pen = SB.penaltis(g.c, g.f); } SB.proximaFase(C); } } }
      v.feito = true;
    }
    function preSimular(Tm, ateH) {
      for (let i = Tm.fechadas | 0; i < Tm.vagas.length; i++) { const v = Tm.vagas[i]; if (SB.hAbs(v.dia, v.h) + 3 > ateH) break; if (!v.feito) fecharSemNos(Tm, v); Tm.fechadas = i + 1; }
      return Tm;
    }
    // o jogador SAI do país no meio da temporada: o resto dela é simulado e o resultado fica no mundo (sem as partidas dele)
    function sairDoPais(Tm, hojeH) {
      try {
        anoT(Tm); const p = Tm.pais || 'BR';
        if (!Tm.vagas.some((v) => v.feito)) { const e = entrada(p, Tm.ano); if (e.ano <= Tm.ano) { e.times = { A: Tm.times.A.slice(), B: Tm.times.B.slice(), C: (Tm.times.C || []).slice() }; e.ano = Tm.ano; } return; }
        if (Tm.fechadas >= Tm.vagas.length && (W().paises[p] || {}).ano > Tm.ano) return;   // (a virada já guardou)
        preSimular(Tm, Infinity);
        const ordA = SB.classificacao(Tm, 'A').map((x) => x.k), ordB = SB.classificacao(Tm, 'B').map((x) => x.k), cn = Tm.copas.cn || Tm.copas.cdb;
        registrarResultado(Tm, ordA, ordB, cn ? cn.campeao : null, proxDivisoes(p, ordA, ordB, Tm.times.C));
        void hojeH;
      } catch (e) { console.warn('[Mundo] sair do país:', e); }
    }
    // o jogador CHEGA num clube de outro país: a temporada de lá (a de agora, com o que já passou simulado, ou a próxima)
    function temporadaAoChegar(k, n, hoje, hojeH) {
      const p = paisDe(k), { j1, ano } = temporadaNoDia(p, hoje), e = garantirPais(p, ano), times = e.times;
      if (!times.A.includes(k) && !times.B.includes(k)) times.B.push(k);    // (não deveria acontecer)
      let Tm;
      if (p === 'BR') { Tm = SB.novaTemporada(k, j1, n, { A: times.A.slice(), B: times.B.slice(), C: (times.C || []).slice() }); Tm.pais = 'BR'; Tm.ano = ano; adicionarCont(Tm); }
      else Tm = novaTemporadaPais(p, k, j1, n, times, ano);
      return preSimular(Tm, hojeH);
    }
    // a virada de uma temporada de fora (o serieb.js chama no lugar do virarTemporada do Brasil)
    function virarPais(Tm) {
      const p = Tm.pais, clA = SB.classificacao(Tm, 'A'), clB = SB.classificacao(Tm, 'B'), ordA = clA.map((x) => x.k), ordB = clB.map((x) => x.k);
      const d = proxDivisoes(p, ordA, ordB, []), cn = Tm.copas.cn;
      registrarResultado(Tm, ordA, ordB, cn ? cn.campeao : null, d);
      guardarCont(Tm);
      const pos = SB.classificacao(Tm, Tm.divNosso).findIndex((x) => x.k === Tm.nosso) + 1;
      return { times: { A: d.A, B: d.B, C: [] }, resumo: { n: Tm.n, pais: p, nosso: Tm.nosso, campA: ordA[0], campB: ordB[0], sobem: d.sobem, caem: d.caem, caemC: [], voltamC: [], div: Tm.divNosso, pos, nossoCaiuC: false,
        copas: Object.assign({ cn: cn ? cn.campeao : null }, ...Object.keys(CONT).map((c) => ({ [c]: Tm.copas[c] ? Tm.copas[c].campeao : undefined }))) } };
    }

    // os campeões continentais da temporada (a que o nosso jogou, de verdade; as outras da mesma confederação, simuladas num instante)
    function guardarCont(Tm) {
      try {
        const ano = anoT(Tm), conf = confDe(Tm.pais || 'BR'), V = vagasConf(conf, ano), w = W();
        for (const c of CONTS_DE[conf]) {
          const C = Tm.copas[c] || (V[c].length === 16 ? montarCont(c, V[c], SB.semDe('cont|' + c + '|' + ano), ano) : null); if (!C) continue;
          const camp = C.campeao || simularContInteira(C); if (camp) (w.cont[c] = w.cont[c] || {})[ano] = camp;
          for (const y of Object.keys(w.cont[c] || {})) if (+y < ano - 10) delete w.cont[c][y];
        }
      } catch (e) { console.warn('[Mundo] campeões continentais:', e); }
    }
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

    return { PAISES, CONT, NOME_PAIS, paisDe, confDe, calDe, lugar, cidadeTxt, chanceNeve, chaveCidade, nomeLiga, nomeComp, nomePais: (p) => T(NOME_PAIS[p] || NOME_PAIS.BR), bandeira, bandeiraURL,
      GERADOS, guardarCont, anoT, anoDoDia: (dia) => SB.anoDo(dia), garantirPais, resDe, vagasConf, contDe, montarCont, tabelaGrupo, proxCont, fecharCont, nomeFaseCont, simularContInteira, adicionarCont, montarCopaPais, novaTemporadaPais,
      temporadaNoDia, preSimular, sairDoPais, temporadaAoChegar, virarPais, registrarResultado, proxDivisoes, rankingMundo, divNoMundo, salarioFora, escolherFora, calendario, vagasCont,
      janelaTipo: (p, mes) => (calDe(p) === 'eu' ? (mes === 6 ? 'fim' : mes === 12 ? 'meio' : null) : (mes === 6 ? 'meio' : mes === 12 ? 'fim' : null)) };
  }

  window.MundoFJS = { criar: (SB) => motor(SB), PAISES, NOME_PAIS, CONT, CID, bandeira, bandeiraURL };   // (o serieb.js cria o motor na hora, sem esperar o carregador)
  window.FutebolJS = window.FutebolJS || {};
  window.FutebolJS.registrarFase && window.FutebolJS.registrarFase({ id: 'mundo', nome: 'Mundo', nucleoMinimo: '7.1', iniciar: async () => {},
    PAISES, NOME_PAIS, CONT, CONTS_DE, PAISES_DE, CID, INVERNO, GERA, PALETA, SIMB, PADROES, TECNICOS, bandeira, bandeiraURL, hemisferio,
    criar: (SB) => motor(SB) });
})();
