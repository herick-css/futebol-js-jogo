/* =====================================================================
   FUTEBOL JS · arquibancada.js · (8.4.0, pedido do Herick) A TORCIDA DE PERTO
   ---------------------------------------------------------------------
   - Registrado com FutebolJS.registrarFase({ id: 'arquibancada' }) só para o jogo saber baixar o arquivo; NÃO roda como fase. Quem usa: o livre.js
     (a cena da torcida, na abertura), com cena(id, op). Antes dela passa um plano geral curto do estádio.
   - O PEDIDO: "quando aparece focando na torcida lá, poder ter algumas coisas diferentes que não tem no jogo, mostrar algum torcedor com uma faixa,
     com uma placa, com algo novo, focado em algum jogador, uma mensagem engraçadinha".
   - AS CENAS (CENAS): 'cartazes' três torcedores com cartaz de dois lados (a frente arma, o verso responde) · 'faixa' a faixa para um jogador, com as
     cabeças de papelão dele · 'bateria' os tambores e quem rege · 'avo' o avô e o neto nos ombros · 'nervoso' quem rói unha, quem reza e quem não larga o
     radinho · 'bandeirao' a bandeira gigante subindo por cima de todo mundo · 'casal' um de cada time · 'soneca' quem dorme no meio da festa ·
     'letras' as três letras na ordem errada.
   - O jogador da faixa é você (se o nome é seu mesmo e a torcida é a do seu time) ou o destaque do time.
   - Desempenho: o pedaço de arquibancada é 1 malha, a torcida de trás é 1 chamada (multidao.js) e de perto são até 14 bonecos.
   - (9.5.0, pedido do Herick) A fila da frente fica a 22 cm do degrau e o público deixa espaço para os personagens.
   ===================================================================== */
(function () {
  'use strict';
  const X = (pt, en, es, it, fr) => { if (typeof I18N !== 'undefined' && !I18N[pt]) I18N[pt] = [en, es, it, fr]; return pt; };
  let RM = null;   // (8.5.2) os cartazes e as faixas do melhor do mundo (mdoReacoes.js), só quando op.jogador.mdo
  const t = (k, ...a) => { let s = T(k); if (s.indexOf('|') >= 0) { const q = s.split('|'); s = typeof PERSONAGEM !== 'undefined' && PERSONAGEM.genero === 'F' ? (q[1] || q[0]) : q[0]; } a.forEach((v, i) => { s = s.split('{' + i + '}').join(String(v)); }); return s; };
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = (k) => { k = lim(k, 0, 1); return k * k * (3 - 2 * k); };
  const css = (h) => '#' + h.toString(16).padStart(6, '0'), lum = (h) => (((h >> 16) & 255) * 0.3 + ((h >> 8) & 255) * 0.59 + (h & 255) * 0.11) / 255, sobre = (h) => (lum(h) > 0.55 ? '#14181f' : '#ffffff'), escuro = (h, k) => new THREE.Color(h).multiplyScalar(k).getHex();
  const embaralha = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const TX = {
    cartazes: X('A criatividade da torcida do {0}', 'The {0} fans get creative', 'La creatividad de la afición del {0}', 'La creatività dei tifosi del {0}', 'La créativité des supporters du {0}'),
    faixa: X('Uma faixa com endereço certo: {1}', 'A banner with a clear address: {1}', 'Una pancarta con destinatario: {1}', 'Uno striscione con un destinatario: {1}', 'Une banderole avec un destinataire : {1}'),
    bateria: X('A bateria da torcida do {0} dita o ritmo', 'The {0} drummers set the rhythm', 'La batería de la afición del {0} marca el ritmo', 'I tamburi dei tifosi del {0} danno il ritmo', 'Les tambours des supporters du {0} donnent le rythme'),
    avo: X('De avô para neto: mais um torcedor do {0}', 'From grandpa to grandchild: another {0} fan', 'De abuelo a nieto: un hincha más del {0}', 'Di nonno in nipote: un tifoso in più del {0}', 'De grand-père en petit-fils : un supporter de plus du {0}'),
    nervoso: X('Cada um espera do seu jeito', 'Everyone waits in their own way', 'Cada uno espera a su manera', 'Ognuno aspetta a modo suo', 'Chacun attend à sa façon'),
    bandeirao: X('O bandeirão do {0} sobe na arquibancada', 'The giant {0} flag rises over the stand', 'La bandera gigante del {0} sube en la tribuna', 'Il bandierone del {0} sale in curva', 'Le tifo du {0} se déploie en tribune'),
    casal: X('Hoje o amor está dividido', 'Love is divided today', 'Hoy el amor está dividido', 'Oggi l’amore è diviso', 'Aujourd’hui, l’amour est divisé'),
    soneca: X('Tem quem durma em qualquer lugar', 'Some people can sleep anywhere', 'Hay quien duerme en cualquier parte', 'C’è chi dorme ovunque', 'Certains dorment n’importe où'),
    letras: X('A ideia era boa', 'It was a good idea', 'La idea era buena', 'L’idea era buona', 'L’idée était bonne'),
    gol: X('GOL', 'GOAL', 'GOL', 'GOL', 'BUT'), casa: X('EM CASA A GENTE CONVERSA', 'WE’LL TALK AT HOME', 'EN CASA HABLAMOS', 'A CASA NE PARLIAMO', 'ON EN PARLERA À LA MAISON'),
  };
  // a frente e o verso. {0} = o nome do jogador (esses só saem com um nome)
  const DO_FILHO = [X('AQUELE ALI É O MEU PAI', 'THAT ONE IS MY DAD', 'AQUEL ES MI PAPÁ', 'QUELLO È IL MIO PAPÀ', 'LÀ, C’EST MON PAPA'), X('AQUELA ALI É A MINHA MÃE', 'THAT ONE IS MY MOM', 'AQUELLA ES MI MAMÁ', 'QUELLA È LA MIA MAMMA', 'LÀ, C’EST MA MAMAN'), X('OLHA PARA CÁ!', 'LOOK OVER HERE!', '¡MIRA PARA ACÁ!', 'GUARDA QUI!', 'REGARDE PAR ICI !')];   // (9.12.0) o cartaz do filho
  const PARES = [
    [X('CHEFE, ESTOU DOENTE', 'BOSS, I’M SICK', 'JEFE, ESTOY ENFERMO', 'CAPO, SONO MALATO', 'CHEF, JE SUIS MALADE'), X('OI, CHEFE!', 'HI, BOSS!', '¡HOLA, JEFE!', 'CIAO, CAPO!', 'COUCOU, CHEF !')],
    [X('MÃE, ESTOU NA TV!', 'MUM, I’M ON TV!', '¡MAMÁ, ESTOY EN LA TELE!', 'MAMMA, SONO IN TV!', 'MAMAN, JE PASSE À LA TÉLÉ !'), X('DESLIGA O FOGÃO', 'TURN OFF THE STOVE', 'APAGA LA COCINA', 'SPEGNI IL FORNELLO', 'ÉTEINS LA GAZINIÈRE')],
    [X('{0}, ME DÁ SUA CAMISA', '{0}, GIVE ME YOUR SHIRT', '{0}, DAME TU CAMISETA', '{0}, DAMMI LA MAGLIA', '{0}, DONNE-MOI TON MAILLOT'), X('A MINHA NÃO SECOU', 'MINE IS STILL WET', 'LA MÍA NO SE SECÓ', 'LA MIA È ANCORA BAGNATA', 'LE MIEN N’EST PAS SEC')],
    [X('VIM DE TREM, BARCO E A PÉ', 'I CAME BY TRAIN, BOAT AND ON FOOT', 'VINE EN TREN, BARCO Y A PIE', 'SONO VENUTO IN TRENO, BARCA E A PIEDI', 'VENU EN TRAIN, EN BATEAU ET À PIED'), X('ALGUÉM DÁ CARONA?', 'CAN I GET A LIFT?', '¿ALGUIEN ME LLEVA?', 'QUALCUNO MI DÀ UN PASSAGGIO?', 'QUELQU’UN ME RAMÈNE ?')],
    [X('HOJE É MEU ANIVERSÁRIO', 'IT’S MY BIRTHDAY', 'HOY ES MI CUMPLEAÑOS', 'OGGI È IL MIO COMPLEANNO', 'C’EST MON ANNIVERSAIRE'), X('ACEITO UM GOL', 'I’LL TAKE A GOAL', 'ACEPTO UN GOL', 'ACCETTO UN GOL', 'J’ACCEPTE UN BUT')],
    [X('{0}, MINHA AVÓ TE AMA', '{0}, MY GRANDMA LOVES YOU', '{0}, MI ABUELA TE AMA', '{0}, MIA NONNA TI AMA', '{0}, MA MAMIE T’ADORE'), X('MEU AVÔ NEM TANTO', 'GRANDPA, NOT SO MUCH', 'MI ABUELO NO TANTO', 'MIO NONNO UN PO’ MENO', 'MON PAPI, UN PEU MOINS')],
    [X('ALUGO ESTE LUGAR', 'SEAT FOR RENT', 'ALQUILO ESTE ASIENTO', 'AFFITTO QUESTO POSTO', 'PLACE À LOUER'), X('SÓ NO INTERVALO', 'HALF-TIME ONLY', 'SOLO EN EL DESCANSO', 'SOLO ALL’INTERVALLO', 'SEULEMENT À LA MI-TEMPS')],
    [X('MEU MÉDICO PROIBIU EMOÇÃO', 'MY DOCTOR BANNED EXCITEMENT', 'MI MÉDICO PROHIBIÓ EMOCIONES', 'IL MEDICO MI HA VIETATO LE EMOZIONI', 'MON MÉDECIN M’INTERDIT LES ÉMOTIONS'), X('ELE ESTÁ AQUI DO LADO', 'HE’S SITTING NEXT TO ME', 'ESTÁ AQUÍ AL LADO', 'È SEDUTO QUI ACCANTO', 'IL EST ASSIS À CÔTÉ')],
    [X('FILMA AQUI!', 'FILM ME!', '¡GRABA AQUÍ!', 'INQUADRAMI!', 'FILMEZ-MOI !'), X('ESSE É MEU LADO RUIM', 'NOT MY GOOD SIDE', 'ESTE ES MI LADO MALO', 'QUESTO È IL MIO LATO BRUTTO', 'C’EST MON MAUVAIS PROFIL')],
    [X('A PROVA É AMANHÃ', 'THE EXAM IS TOMORROW', 'EL EXAMEN ES MAÑANA', 'L’ESAME È DOMANI', 'L’EXAMEN EST DEMAIN'), X('PROFESSOR, EU ESTUDEI', 'TEACHER, I DID STUDY', 'PROFE, SÍ ESTUDIÉ', 'PROF, HO STUDIATO', 'M’SIEUR, J’AI RÉVISÉ')],
    [X('NÃO ENTENDO DE FUTEBOL', 'I DON’T GET FOOTBALL', 'NO ENTIENDO DE FÚTBOL', 'NON CAPISCO DI CALCIO', 'JE N’Y CONNAIS RIEN'), X('MAS O LANCHE É BOM', 'BUT THE FOOD IS GOOD', 'PERO LA COMIDA ES BUENA', 'MA IL PANINO È BUONO', 'MAIS LE SANDWICH EST BON')],
    [X('{0}, OLHA PRA CÁ', '{0}, LOOK OVER HERE', '{0}, MIRA PARA ACÁ', '{0}, GUARDA QUI', '{0}, REGARDE PAR ICI'), X('AGORA OLHA A BOLA', 'NOW WATCH THE BALL', 'AHORA MIRA EL BALÓN', 'ORA GUARDA LA PALLA', 'MAINTENANT, LE BALLON')],
  ];
  const FAIXAS = [X('HOJE TEM {0}', 'IT’S {0} TIME', 'HOY JUEGA {0}', 'OGGI C’È {0}', 'CE SOIR, C’EST {0}'), X('EU VIM SÓ PARA VER {0}', 'I ONLY CAME TO SEE {0}', 'SOLO VINE A VER A {0}', 'SONO QUI SOLO PER {0}', 'JE NE SUIS VENU QUE POUR {0}'), X('{0}, TEM CAFÉ LÁ EM CASA', '{0}, COME OVER FOR COFFEE', '{0}, HAY CAFÉ EN MI CASA', '{0}, A CASA C’È IL CAFFÈ', '{0}, Y A DU CAFÉ À LA MAISON'), X('{0} NA FOTO DO MEU RG', '{0} IS ON MY ID CARD', '{0} EN LA FOTO DE MI CARNÉ', '{0} SULLA MIA CARTA D’IDENTITÀ', '{0} SUR MA CARTE D’IDENTITÉ'), X('MEU GATO SE CHAMA {0}', 'MY CAT IS CALLED {0}', 'MI GATO SE LLAMA {0}', 'IL MIO GATTO SI CHIAMA {0}', 'MON CHAT S’APPELLE {0}')];

  let VS = null, MU = null, CH = null;
  async function preparar() { VS = VS || await Fases.carregar('vestiario'); CH = CH || await Fases.carregar('chegada'); await CH.preparar(); MU = window.Multidao; }

  // ================================================================== O PEDAÇO DE ARQUIBANCADA: as fileiras sobem para x-, todo mundo olha para x+ (o campo)
  const DX = 0.95, DY = 0.44, Y0 = 1.1, yDe = (f) => Y0 + f * DY, xDe = (f) => -f * DX;
  function setor(op, o) {
    o = o || {}; const S = CH.palco(op, [0, 0, 5200]), B = S.B, P = S.P, [c1, c2] = op.quem.cores.map(MU.hexDe), N = 13, W = 26, noite = op.horario === 'noite', cad = lum(c1) > 0.8 ? 0xaeb6c0 : c1;
    for (let f = 0; f < N; f++) { B(DX, yDe(f) + 0.4, W, f % 2 ? 0x8d9096 : 0x969aa0, xDe(f), yDe(f) - (yDe(f) + 0.4) / 2, 0); for (let i = 0; i < W / 0.82; i++) { const z = -W / 2 + 0.41 + i * 0.82; if (Math.abs(((z + W / 2) % 9.4) - 4.7) > 4.1) continue; const cc = (Math.floor(i / 5) + Math.floor(f / 2)) % 4 ? cad : c2; B(0.36, 0.06, 0.52, cc, xDe(f) - 0.2, yDe(f) + 0.4, z); B(0.06, 0.4, 0.52, escuro(cc, 0.86), xDe(f) - 0.38, yDe(f) + 0.62, z); } }
    for (let q = 0; q < 3; q++) for (let f = 0; f < N; f++) B(DX * 0.5, 0.1, 0.9, 0xe8c547, xDe(f) + 0.22, yDe(f) + 0.02 - 0.03, -W / 2 + q * 9.4 + 4.7 - 4.7 + 0.2);   // as escadas entre os blocos
    B(0.16, 1.1, W, 0x3a4048, 0.72, 0.55, 0); B(0.2, 0.86, W, 0xe8eaec, 0.86, 0.6, 0); B(0.08, 0.08, W, 0xc3c8cf, 0.72, yDe(0) + 0.92, 0); for (let i = 0; i <= 16; i++) B(0.06, 0.92, 0.06, 0xaab0b8, 0.72, yDe(0) + 0.46, -W / 2 + i * W / 16);
    B(26, 0.1, 60, 0x3f9a45, 14, -0.05, 0); B(3, 0.02, 60, 0xb0533a, 2.6, 0.01, 0);   // a pista e o gramado (de lado, aparece a beirada)
    // o anel de cima e a cobertura, para o fundo não ficar vazio
    const xt = xDe(N) - 0.4, yt = yDe(N); B(0.5, 3.2, W + 14, 0x6b7078, xt, yt + 0.8, 0); B(1.0, 1.3, W + 14, escuro(c1, 0.8), xt + 0.6, yt + 2.9, 0); B(1.04, 0.14, W + 14, c2, xt + 0.6, yt + 3.6, 0); for (let i = 0; i < 9; i++) { B(0.3, 0.4, 2.6, 0x565b63, xt + 0.35, yt + 1.7, -16 + i * 4); S.luz.caixa(0.05, 0.22, 2.2, noite ? 0xfff0c8 : 0xe8ecef, xt + 0.52, yt + 1.7, -16 + i * 4); }
    for (let f = 0; f < 7; f++) B(1.0, 0.5, W + 14, f % 2 ? 0x7d8188 : 0x868a91, xt - f * 1.0, yt + 3.6 + f * 0.62, 0); B(13, 0.4, W + 20, 0x4a4f57, xt - 1.5, yt + 11.4, 0, [0, 0, -5]); for (let i = 0; i < 8; i++) B(12.6, 0.5, 0.4, 0x646a72, xt - 1.5, yt + 11.1, -17.5 + i * 5, [0, 0, -5]);
    P.poe(11, 1.0, [xt + 1.11, yt + 2.9, -6.4], PI / 2, (g, Wd, H) => { P.texto(String(op.quem.nome).toUpperCase(), null, sobre(escuro(c1, 0.8)), { larg: 0.74 })(g, Wd, H); try { desenharEmblema(g, 4, 3, H - 6, H - 6, op.quem.emblema); desenharEmblema(g, Wd - H + 2, 3, H - 6, H - 6, op.quem.emblema); } catch (e) { /* nada */ } }, { px: 42 }); P.repete(P.ultimo, [xt + 1.11, yt + 2.9, 6.4]);
    P.poe(6.4, 0.8, [0.97, 0.6, -6.6], PI / 2, (g, Wd, H) => { g.fillStyle = css(c1); g.fillRect(0, 0, Wd, H); P.texto(String(op.quem.sigla || '').toUpperCase() + '  ' + String(op.nomeEst || '').toUpperCase(), null, sobre(c1), { larg: 0.9 })(g, Wd, H); }, { px: 40 }); { const u = P.ultimo; P.repete(u, [0.97, 0.6, 0]); P.repete(u, [0.97, 0.6, 6.6]); }
    // quem está em volta: tudo o que não é dos bonecos de perto (vazio: os lugares reservados)
    const vazio = o.vazio || (() => false), modos = o.modos || ['canta', 'pula', 'palmas', 'acena', 'cachecol', 'filma', 'parado', 'canta'], L = [], r = (k) => ((sin(k * 91.17) * 43758.5453) % 1 + 1) % 1; let n = 0;
    for (let f = 0; f < N; f++) for (let i = 0; i < 31; i++) { const z = -12.4 + i * 0.82 + (f % 2) * 0.12; n++; if (vazio(f, z) || r(n) < 0.05) continue; const m = modos[Math.floor(r(n + 0.3) * modos.length)]; L.push({ x: xDe(f) + 0.12, y: yDe(f), z, ang: (r(n + 0.7) - 0.5) * 0.5, modo: m, cam: MU.camisaDe(op.quem.cores, r(n * 1.9)), ritmo: 0.6, esc: 0.95 + r(n * 2.3) * 0.1 }); }
    for (let f = 0; f < 6; f++) for (let i = 0; i < 42; i++) { n++; if (r(n) < 0.12) continue; L.push({ x: xt - f * 1.0 + 0.1, y: yt + 3.85 + f * 0.62, z: -17 + i * 0.82, ang: 0, modo: ['canta', 'pula', 'palmas', 'parado'][n % 4], cam: MU.camisaDe(op.quem.cores, r(n * 1.9)), ritmo: 0.6 }); }
    S.gente = S.mais(MU.criar({ lista: L, semente: 11 })); S.lista = L;
    S.fa = (n0, f, z, o2) => { const a = S.pessoa((o2 && o2.m) || op.figurante(o2 && o2.k ? o2.k : op.quem.k, n0), xDe(f) + 0.22, z, (o2 && o2.ang) || 0, { y0: yDe(f) }); a.f = f; return a; };
    return S;
  }
  // o cartaz de dois lados na mão (a frente e o verso)
  function cartaz(a, frente, verso, o) {
    o = o || {}; const w = o.w || 1.36, h = o.h || 0.7, P = MU.placas(512), c = o.cores || [['#f6f1dc', '#b3202a'], ['#ffe36a', '#1b1d22'], ['#f4f4f0', '#1f5bc4'], ['#ffd1dc', '#7a1f3d'], ['#d8f0c8', '#1f5a2a']][Math.floor(Math.random() * 5)];
    const arte = (txt) => (g, W, H) => { g.fillStyle = c[0]; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; g.strokeRect(3, 3, W - 6, H - 6); P.texto(CH.quebra(txt, txt.length > 24 ? 15 : 12), null, c[1], { enche: 0.86, larg: 0.88 })(g, W, H); };
    P.poe(w, h, [0.012, 0, 0], PI / 2, arte(frente), { px: 170 }); if (verso) P.poe(w, h, [-0.012, 0, 0], -PI / 2, arte(verso), { px: 170 });
    const g = P.pronta(), b = new Lote(); b.caixa(0.014, h, w, 0xd8cfae, 0, 0, 0); g.add(b.malha(MAT_CORES)); g.position.set(0.335, 1.76 + h / 2 - 0.07, 0); a.m.raiz.add(g); a.placa = g; return g;
  }
  const vira = (g, tt, em) => { const k = suave((tt - em) / 0.42); g.rotation.y = PI * k; g.position.y = g.userData.y + sin(k * PI) * 0.4; };   // (9.5.0) sobe acima do cabelo antes de virar
  const nomeCurto = (n) => { const L = String(n || '').trim().split(/\s+/); return (L.length > 1 && L[0].length < 4 ? L.slice(0, 2).join(' ') : L[0] || '').toUpperCase().slice(0, 12); };

  const CENAS = {
    // três cartazes, três cortes: a frente, a virada, o verso
    cartazes(op) {
      const nome = nomeCurto(op.jogador && op.jogador.nome), L = embaralha(PARES.filter((p) => nome || p[0].indexOf('{0}') < 0)).slice(0, 3), ZS = [-5.2, 0.4, 5.4], S = setor(op, { vazio: (f, z) => f === 0 && ZS.some((q) => Math.abs(z - q) < 2.2) || f === 1 && ZS.some((q) => Math.abs(z - q) < 1.0) });
      if (nome && !L.some((p) => p[0].indexOf('{0}') >= 0)) { const c = PARES.filter((p) => p[0].indexOf('{0}') >= 0); L[1] = c[Math.floor(Math.random() * c.length)]; }
      if (RM && op.jogador && op.jogador.mdo) { const m = embaralha(RM.CARTAZES); L[0] = m[0]; L[1] = m[1]; }
      const fi = op.filho; if (fi) L[1] = [fi.paiFem ? DO_FILHO[1] : DO_FILHO[0], DO_FILHO[2]];
      const D = 3.25, G = L.map((p, i) => { const z = ZS[i], ele = fi && i === 1, a = S.fa(200 + i * 7 + Math.floor(Math.random() * 60), 0, z, ele ? { m: pessoa(op.quem.uni || {}, { pele: fi.ap.pele, cabelo: fi.ap.cabelo, estilo: fi.ap.estilo, emb: op.quem.emblema }) } : null); if (ele) { a.m.raiz.scale.setScalar(fi.esc); if (fi.esc < 0.86) a.y0 += 0.42; }   // (9.12.0) o filho dele, em pé na cadeira se for pequeno
        a.faz(-1, 'cartaz'); a.faz(i * D + D - 0.55, 'cartaz'); const g = cartaz(a, t(p[0], nome), t(p[1], nome), ele ? { w: 1.36 + (1 - fi.esc) * 1.2, h: 0.7 + (1 - fi.esc) * 0.62 } : null); g.userData.y = g.position.y; g.userData.em = i * D + 1.55;
        const v1 = S.fa(260 + i * 5, 0, z - 1.32), v2 = S.fa(290 + i * 5, 0, z + 1.32); v1.faz(-1, ['parado', 'canta', 'cruzados'][i]); v1.olho = a; v1.faz(i * D + 1.95, ['palmas', 'vibra', 'cabeca'][i]); v2.faz(-1, ['filma', 'cruzados', 'palmas'][i]); v2.faz(i * D + 2.05, ['vibra', 'palmas', 'canta'][i]); return g; });
      const y = yDe(0); return { S, dur: D * 3, quadro: (tt) => { for (const g of G) vira(g, tt, g.userData.em); }, cam: S.planos([0, 1, 2].map((i) => [(i + 1) * D, (k) => { const z = ZS[i], s = i % 2 ? -1 : 1, p = fi && i === 1 ? 0.75 : 0; return [3.7 - p - k * 0.55, y + 1.75 + (i === 2 ? -0.35 : 0.1), z + s * (0.9 - k * 0.6), 0.1, y + 1.62, z]; }])) };
    },
    // a faixa esticada por quatro, com o nome do jogador; as cabeças de papelão sobem atrás dela
    faixa(op) {
      const j = op.jogador || {}, nome = nomeCurto(j.nome), S = setor(op, { vazio: (f, z) => (f === 0 && Math.abs(z) < 4.6) || (f === 1 && Math.abs(z) < 3.2) }), [c1, c2] = op.quem.cores.map(MU.hexDe), FX = RM && j.mdo ? RM.FAIXAS : FAIXAS, txt = j.apelido && Math.random() < 0.6 ? j.apelido : t(FX[Math.floor(Math.random() * FX.length)], nome);   // (8.16.0) o apelido que a torcida deu (espectros.js)
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 150; const g = cv.getContext('2d'); g.fillStyle = css(c1); g.fillRect(0, 0, 1024, 150); g.fillStyle = css(c2); g.fillRect(0, 0, 1024, 13); g.fillRect(0, 137, 1024, 13); g.imageSmoothingEnabled = false; try { desenharEmblema(g, 18, 25, 100, 100, op.quem.emblema); desenharEmblema(g, 906, 25, 100, 100, op.quem.emblema); } catch (e) { /* nada */ } g.save(); g.translate(130, 12); S.P.texto(txt.length > 19 ? CH.quebra(txt, Math.ceil(txt.length * 0.62)) : txt, null, sobre(c1), { larg: 0.96, enche: 0.96 })(g, 764, 126); g.restore();
      const tx = new THREE.CanvasTexture(cv), f = S.mais(MU.pano({ w: 7.6, h: 1.12, tex: tx, amp: 0.06 })), y0 = yDe(0); const QS = [-3.55, -1.25, 1.25, 3.55].map((z, i) => { const a = S.fa(310 + i * 3, 0, z); a.x += 0.18; a.atos[0].x = a.x; return a.faz(-1, 'pegaFaixa'); });
      const cab = [-2.4, 0, 2.4].map((z, i) => { const a = S.fa(330 + i * 4, 1, z); a.faz(-1, 'palmas'); a.faz(2.7 + i * 0.25, 'cartaz'); const P = MU.placas(256); P.poe(0.78, 0.86, [0.012, 0, 0], PI / 2, (q, W, H) => { const r = document.createElement('canvas'); r.width = r.height = 16; const rg = r.getContext('2d'); try { pintarRosto(rg, 0, 0, j.pele || '#bf8159', j); } catch (e) { rg.fillStyle = j.pele || '#bf8159'; rg.fillRect(0, 0, 16, 16); } q.fillStyle = '#f4f4f0'; q.fillRect(0, 0, W, H); q.imageSmoothingEnabled = false; q.fillStyle = typeof j.cabelo === 'string' ? j.cabelo : '#1c140f'; if (j.estilo !== 3) q.fillRect(W * 0.05, H * 0.03, W * 0.9, H * 0.3); q.drawImage(r, W * 0.07, H * 0.14, W * 0.86, H * 0.83); }, { px: 200 }); const m = P.pronta(), b = new Lote(); b.caixa(0.012, 0.86, 0.78, 0xd8cfae, 0, 0, 0); b.caixa(0.03, 0.5, 0.05, 0x9b6a3c, 0, -0.62, 0); m.add(b.malha(MAT_CORES)); m.position.set(0.26, 2.1, 0); a.m.raiz.add(m); a.c = m; return a; });
      return { S, dur: 7.6, quadro: (tt) => { const k = suave((tt - 0.7) / 0.9); f.malha.scale.y = mix(0.12, 1, k); f.malha.position.set(0.82, y0 + 1.45 - 0.54 * mix(0.12, 1, k) + sin(tt * 2.2) * 0.012, 0); cab.forEach((a, i) => { const q = suave((tt - 2.7 - i * 0.25) / 0.4); a.c.visible = q > 0.02; a.c.position.y = mix(1.2, 2.12, q) + sin(tt * 5 + i) * 0.03 * q; a.c.rotation.x = sin(tt * 4 + i * 2) * 0.09 * q; }); for (const a of QS) a.yFaixa = k; }, cam: S.planos([[2.6, (k) => [4.4 + k * 1.2, y0 + 1.35, 3.2 - k * 2.4, 0.2, y0 + 1.05, 1.6 - k * 1.2]], [7.6, (k) => [6.0 - k * 0.7, y0 + 1.75 - k * 0.1, -0.5 + k * 1.0, 0, y0 + 1.42, 0]]]) };
    },
    // a bateria: quatro tambores, o surdo e quem rege de costas para o campo
    bateria(op) {
      const S = setor(op, { vazio: (f, z) => (f <= 1 && Math.abs(z) < 3.4), modos: ['canta', 'pula', 'canta', 'palmas', 'pula', 'cachecol'] }), cor = MU.hexDe(op.quem.cores[0]), y0 = yDe(0);
      [-2.6, -1.35, 1.45, 2.7].forEach((z, i) => { const a = S.fa(340 + i * 3, 0, z); a.x -= 0.3; a.atos[0].x = a.x; a.faz(-1, 'tambor'); a.r = 0.3; CH.tambor(a, i % 2 ? cor : 0xf4f4f0); }); const m = S.fa(351, 0, 0.05, { ang: PI }); m.x += 0.12; m.atos[0].x = m.x; m.faz(-1, 'rege'); [-1.9, 1.95].forEach((z, i) => { const a = S.fa(355 + i, 1, z); a.faz(-1, i ? 'canta' : 'cachecol'); a.ritmo = 0.3; if (!i) cachecol(a, op.quem.cores); });
      S.mais(MU.fumaca({ cor: MU.hexDe(op.quem.cores[lum(cor) < 0.1 ? 1 : 0]), fontes: [[-2.6, y0 + 2.6, -5], [-2.6, y0 + 2.6, 5.2], [-5, y0 + 4, 0]], n: 26, tam: 3, vento: [-0.2, 0.2] })); S.mais(MU.bandeiras([-5.6, -3.6, 3.8, 6.0].map((z, i) => ({ x: xDe(3 + i % 2), y: yDe(3 + i % 2), z, ang: PI / 2, w: 2.2, h: 1.5, alto: 3.4, cel: i % 3 })).map((b) => Object.assign(b, { ang: 0 })), MU.texBandeira(op.quem.cores, op.quem.emblema), 3));
      return { S, dur: 7.2, som: 0.95, quadro: () => {}, cam: S.planos([[3.4, (k) => [3.5 - k * 0.4, y0 + 2.3, 3.6 - k * 1.0, -0.2, y0 + 1.15, 0.9 - k * 0.5]], [7.2, (k) => [3.9 - k * 0.6, y0 + 2.2 + k * 0.5, -2.9 + k * 1.7, -0.4, y0 + 1.15, -0.3 + k * 0.4]]]) };
    },
    // o avô com o neto nos ombros
    avo(op) {
      const S = setor(op, { vazio: (f, z) => f <= 1 && Math.abs(z) < 3.4, modos: ['canta', 'palmas', 'parado', 'acena', 'filma', 'cachecol'] }), y0 = yDe(0), U = op.quem.uni || {}, avo = S.fa(0, 0, 0, { m: pessoa(U, { cabelo: '#d6d6d2', barba: 2, corBarba: '#d6d6d2', estilo: 26, pele: '#bf8159', emb: op.quem.emblema }) }); avo.faz(-1, 'ombros');
      const neto = S.pessoa(pessoa(U, { cabelo: '#1c140f', estilo: 1, pele: '#bf8159', emb: op.quem.emblema, numero: 10 }), -0.14, 0, 0, { y0: y0 + 1.0 }); neto.m.raiz.scale.setScalar(0.72); neto.faz(-1, 'nosOmbros'); neto.levado = { a: avo, de: -1 }; const pin = VS.malha((L) => { const [a, b] = op.quem.cores.map(MU.hexDe); for (const s of [-1, 1]) { L.caixa(0.012, 0.05, 0.12, a, 0.256, 1.56, s * 0.14); L.caixa(0.012, 0.05, 0.12, b, 0.256, 1.5, s * 0.14); } }); neto.m.corpo.add(pin);
      const bd = S.mais(MU.bandeiras([{ x: 0, y: 0, z: 0, ang: 0, w: 0.62, h: 0.42, alto: 0.72, cel: 0 }], MU.texBandeira(op.quem.cores, op.quem.emblema), 3)), v = [[-1.35, 'palmas', 371], [1.35, 'acena', 374], [-2.4, 'filma', 377], [2.75, 'cachecol', 379]].map(([z, p, n]) => { const a = S.fa(n, 0, z); a.faz(-1, p); if (p === 'cachecol') cachecol(a, op.quem.cores); if (Math.abs(z) < 2) a.olho = (tt) => (tt > 2.4 && tt < 5 ? neto : null); return a; });
      return { S, dur: 7.4, quadro: (tt) => { const m = sin(tt * 6) * 0.1; bd.malha.position.set(neto.x + 0.1, neto.y0 + 1.3, 0.38 + m * 0.4); bd.malha.rotation.x = m; avo.vir = 0; }, cam: S.planos([[3.6, (k) => [3.1 - k * 0.4, y0 + 1.3 + k * 0.55, 1.5 - k * 0.8, 0, y0 + 1.45 + k * 0.3, 0]], [7.4, (k) => [2.3 + k * 1.5, y0 + 2.2 + k * 0.1, -0.7 - k * 0.6, -0.1, y0 + 1.95 - k * 0.3, 0.05]]]) };
    },
    // três torcedores que não aguentam esperar; no fim, o bloco inteiro pula
    nervoso(op) {
      const ZS = [-4.6, 0.2, 4.8], S = setor(op, { vazio: (f, z) => f === 0 && ZS.some((q) => Math.abs(z - q) < 2.05), modos: ['parado', 'parado', 'filma', 'palmas', 'parado', 'acena'] }), y0 = yDe(0), P = ['unhas', 'reza', 'radio'];
      ZS.forEach((z, i) => { const a = S.fa(400 + i * 9, 0, z); a.faz(-1, P[i]); if (i === 2) { a.m.corpo.add(VS.malha((L) => { L.caixa(0.1, 0.24, 0.16, 0x23272e, 0.08, 1.62, 0.33); L.caixa(0.02, 0.14, 0.1, 0xb9bec6, 0.14, 1.62, 0.33); L.caixa(0.015, 0.4, 0.015, 0xc3c8cf, 0.05, 1.92, 0.38); })); } a.faz(8.0, 'vibra'); const v1 = S.fa(430 + i * 4, 0, z - 1.12), v2 = S.fa(450 + i * 4, 0, z + 1.12); v1.faz(-1, ['cruzados', 'parado', 'cabeca'][i]); v2.faz(-1, ['joelhos', 'unhas', 'cruzados'][i] === 'joelhos' ? 'cintura' : ['x', 'unhas', 'cruzados'][i]); v1.faz(8.05, 'vibra'); v2.faz(8.1, 'vibra'); v1.olho = i === 0 ? a : null; });
      let pulou = false; return { S, dur: 10.4, quadro: (tt) => { if (tt > 8 && !pulou) { pulou = true; S.gente.modo((p, i) => ['pula', 'pula', 'canta', 'acena'][i % 4]); } }, cam: S.planos([[2.7, (k) => [2.5 - k * 0.35, y0 + 1.62, ZS[0] + 0.5 - k * 0.3, 0.1, y0 + 1.5, ZS[0]]], [5.4, (k) => [2.4 - k * 0.3, y0 + 1.35 + k * 0.1, ZS[1] - 0.6 + k * 0.3, 0.1, y0 + 1.42, ZS[1]]], [7.9, (k) => [2.4 - k * 0.3, y0 + 1.7, ZS[2] + 0.9 - k * 0.2, 0.1, y0 + 1.55, ZS[2] + 0.05]], [10.4, (k) => [5.4 + k * 1.6, y0 + 2.0 + k * 0.9, 2.2 - k * 1.8, -1.4, y0 + 1.8, 0.4]]]) };
    },
    // o bandeirão: o pano sobe de fileira em fileira por cima das cabeças e depois desce
    bandeirao(op) {
      const S = setor(op, { vazio: (f, z) => f === 0 && (Math.abs(z + 4.2) < 0.95 || Math.abs(z - 4.4) < 0.95), modos: ['canta', 'pula', 'cachecol', 'palmas', 'pula'] }), [c1, c2] = op.quem.cores.map(MU.hexDe), cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const n = 7; for (let i = 0; i < n; i++) { g.fillStyle = css(i % 2 ? c2 : c1); g.fillRect(i * 1024 / n, 0, 1024 / n + 1, 640); } g.fillStyle = css(c1); g.beginPath(); g.arc(512, 320, 270, 0, 7); g.fill(); g.strokeStyle = css(c2); g.lineWidth = 18; g.stroke(); try { desenharEmblema(g, 322, 130, 380, 380, op.quem.emblema); } catch (e) { /* nada */ }
      const w = 17, h = 10.6, p = S.mais(MU.pano({ w, h, tex: new THREE.CanvasTexture(cv), amp: 0.34 })), inc = Math.atan2(DY, DX), eixo = new THREE.Group(); S.g.remove(p.malha); eixo.add(p.malha); S.g.add(eixo); p.malha.rotation.z = PI / 2 - inc; const frente = S.fa(471, 0, -4.2), f2 = S.fa(474, 0, 4.4); frente.faz(-1, 'vibra'); f2.faz(-1, 'cachecol'); cachecol(f2, op.quem.cores);
      return { S, dur: 8, som: 1, quadro: (tt) => { const k = suave((tt - 0.5) / 2.4) * (1 - suave((tt - 6.2) / 1.6)), L = h * k; p.malha.visible = k > 0.02; p.malha.scale.y = Math.max(0.02, k); const m = L / 2 + 0.6; eixo.position.set(-cos(inc) * m + 0.5, yDe(0) + 2.3 + sin(inc) * m + sin(tt * 2.6) * 0.05, 0); }, cam: S.planos([[3.4, (k) => [9.5 + k * 2.5, 3.0 + k * 2.6, -7 + k * 4, -3.6, 4.2, 0]], [8, (k) => [12.6 - k * 1.2, 6.0 + k * 1.4, -2.4 + k * 4.2, -4.2, 4.4, 0]]]) };
    },
    // o casal com uma camisa de cada time: discutem, cruzam os braços e fazem as pazes
    casal(op) {
      const S = setor(op, { vazio: (f, z) => (f === 0 && Math.abs(z) < 2.9) || (f === 1 && Math.abs(z) < 0.9), modos: ['parado', 'canta', 'filma', 'palmas', 'acena', 'cachecol'] }), y0 = yDe(0), a = S.fa(491, 0, -0.52), b = S.fa(497, 0, 0.52, { k: op.outro.k });
      a.faz(-1, 'fala', PI / 2 - 0.25); b.faz(-1, 'cruzados', -PI / 2 + 0.25); b.faz(1.3, 'bravo', -PI / 2 + 0.25); a.faz(1.5, 'cruzados', PI / 2 - 0.25); a.faz(3.0, 'cruzados', -0.35); b.faz(3.0, 'cruzados', 0.35); a.anda(4.8, [[a.x - 0.16, -0.36]], 0.9, PI / 2 - 0.1, 'abraca'); b.anda(4.8, [[b.x - 0.16, 0.36]], 0.9, -PI / 2 + 0.1, 'abraca');
      const c = S.fa(503, 1, 0.0); c.faz(-1, 'cruzados'); c.faz(5.6, 'cartaz'); const pl = cartaz(c, T(TX.casa), null, { w: 1.7, h: 0.62 }), py = pl.position.y; pl.visible = false; [-1.75, 1.75].forEach((z, i) => { const v = S.fa(510 + i * 3, 0, z); v.faz(-1, i ? 'filma' : 'cruzados', i ? -0.9 : 0.8); v.olho = i ? a : b; v.faz(5.2, 'palmas', i ? -0.6 : 0.6); });
      return { S, dur: 8.4, quadro: (tt) => { const k = suave((tt - 5.6) / 0.4); pl.visible = k > 0; pl.position.y = mix(py - 0.7, py, k); }, cam: S.planos([[2.9, (k) => [2.75 - k * 0.3, y0 + 1.6, 0.9 - k * 0.5, 0.05, y0 + 1.42, 0]], [8.4, (k) => [2.4 + k * 1.2, y0 + 1.66 + k * 0.35, 0.3 - k * 0.6, 0, y0 + 1.46 + k * 0.36, 0]]]) };
    },
    // o que dorme no meio da festa, até alguém acordar
    soneca(op) {
      const S = setor(op, { vazio: (f, z) => (f === 0 && Math.abs(z) < 2.8) || (f === 1 && Math.abs(z) < 0.9), modos: ['pula', 'canta', 'palmas', 'pula', 'acena', 'canta'] }), y0 = yDe(0), d = S.fa(521, 0, 0); d.x = xDe(0) - 0.12; d.atos[0].x = d.x; d.y0 = y0 + 0.05; d.faz(-1, 'dorme');
      const e = S.fa(527, 0, 1.12), q = S.fa(531, 0, -1.12); e.faz(-1, 'vibra'); q.faz(-1, 'canta'); e.anda(2.9, [[e.x - 0.24, 1.0]], 0.7, -PI / 2, 'parado'); e.faz(3.7, 'sacode', -PI / 2); d.faz(4.9, 'vibra'); e.faz(5.1, 'palmas', -0.45); q.faz(5.2, 'palmas', 0.5); [-2.25, 2.25].forEach((z, i) => S.fa(537 + i * 3, 0, z).faz(-1, i ? 'cachecol' : 'vibra'));
      return { S, dur: 7.4, quadro: (tt) => { d.y0 = mix(y0 + 0.05, y0, suave((tt - 4.9) / 0.35)); }, cam: S.planos([[2.8, (k) => [5.2 - k * 2.3, y0 + 2.0 - k * 0.45, 1.8 - k * 1.5, 0, y0 + 1.1, 0]], [4.8, (k) => [2.45, y0 + 1.5, 0.3 - k * 0.2, 0, y0 + 1.15, 0.15]], [7.4, (k) => [2.6 + k * 1.4, y0 + 1.6 + k * 0.2, -0.2 - k * 0.5, 0, y0 + 1.4, 0.1]]]) };
    },
    // as letras na ordem errada: alguém avisa e dois trocam de lugar
    letras(op) {
      const S = setor(op, { vazio: (f, z) => f === 0 && Math.abs(z) < 3.7 }), y0 = yDe(0), W = T(TX.gol), n = W.length, esp = 1.24, zs = [...W].map((_, i) => ((n - 1) / 2 - i) * esp), ord = n === 4 ? [0, 2, 1, 3] : [1, 0, 2], c = op.quem.cores.map(MU.hexDe);   // de frente, a primeira letra fica em z+
      const A = [...W].map((l, i) => { const onde = ord.indexOf(i), a = S.fa(550 + i * 6, 0, zs[onde]); a.faz(-1, 'cartazP'); const g = cartaz(a, l, null, { w: 0.74, h: 0.74, cores: [css(c[0]), sobre(c[0])] }); g.position.set(0.44, 1.2, 0); a.i = i; a.onde = onde; return a; });
      const troca = A.filter((a) => a.onde !== a.i), av = S.fa(577, 0, (n === 4 ? 2.55 : 2.0) + 0.55); av.faz(-1, 'palmas'); av.faz(1.5, 'aponta', -PI / 2 + 0.5); av.faz(4.9, 'vibra', 0); S.fa(581, 0, -(n === 4 ? 3.1 : 2.55)).faz(-1, 'filma', 0.5);
      troca.forEach((a, k) => { a.faz(1.9, 'parado'); a.olho = (tt) => (tt > 1.8 && tt < 2.6 ? av : null); const xk = a.x - (k ? 0.16 : 0.8), d = Math.sign(zs[a.i] - zs[a.onde]); a.anda(2.7, [[xk, zs[a.onde] + d * 0.3], [xk, zs[a.i] - d * 0.3], [a.x - 0.12, zs[a.i]]], 1.35, 0, 'cartazP'); }); A.forEach((a) => a.faz(5.4 + a.i * 0.12, 'cartazP'));   // (9.5.0) as duas letras são vizinhas e uma passa por trás da outra (o G e o L trocavam por cima do O, um deles do lado de fora da grade)
      return { S, dur: 7.8, quadro: (tt) => { for (const a of A) a.placa.position.y = 1.2 + suave((tt - 5.2 - a.i * 0.14) / 0.3) * 0.12 * Math.abs(sin((tt - 5.2) * 5 - a.i * 0.6)); }, cam: S.planos([[2.4, (k) => [3.9 - k * 0.4, y0 + 1.6, 0.8 - k * 0.6, 0.1, y0 + 1.2, 0]], [7.8, (k) => [3.6 + k * 0.9, y0 + 1.7 + k * 0.15, -0.6 + k * 0.6, 0.1, y0 + 1.25, 0]]]) };
    },
  };
  // um torcedor com a cara escolhida (o avô, o neto)
  function pessoa(U, o) { return makeAthlete({ camisa: U.camisa || '#b3202a', listra: U.listra || '#f2f2ee', gola: U.gola || U.listra || '#f2f2ee', numero: o.numero || '', calcao: '#2f3a4f', meia: '#2f3a4f', calca: '#2f3a4f', meiao: 2, manga: 0, sola: '#f2f2ee', pele: o.pele, cabelo: o.cabelo, estilo: o.estilo || 0, barba: o.barba || 0, corBarba: o.corBarba, emblema: o.emb, nome: ' ', fundoNome: 'rgba(0,0,0,0)' }); }
  function cachecol(a, cores) { const [c, d] = cores.map(MU.hexDe); a.m.raiz.add(VS.malha((L) => { for (let i = 0; i < 9; i++) L.caixa(0.035, 0.19, 0.142, i % 2 ? d : c, 0.37, 1.78, -0.568 + i * 0.142); })); return a; }   // (9.5.0) na frente da testa (antes atravessava a cabeça)
  const poses = () => { const PO = VS.PO, sent = PO.foco; if (PO.dorme) return; Object.assign(PO, {
    dorme: (c, a) => { const r = sin(c * 1.4); return Object.assign({}, PO.exausto(c, a), { lean: 0.06 + r * 0.02, cab: -0.36 + r * 0.05, roll: 0.13, mE: [0.24, 0.6, -0.12], mD: [0.24, 0.58, 0.1] }); },
    pegaFaixa: (c, a) => ({ cab: 0.04 + sin(c * 1.5 + a.r * 5) * 0.04, mE: [0.39, 1.46 + sin(c * 2.2) * 0.012, -0.28], mD: [0.39, 1.46 + sin(c * 2.2) * 0.012, 0.28], pE: [-0.2, -0.7, -1], pD: [-0.2, -0.7, 1] }),
    sacode: (c) => ({ lean: -0.3, cab: -0.2, mE: [0.5, 1.02 + sin(c * 13) * 0.04, -0.16], mD: [0.5, 1.04 - sin(c * 13) * 0.04, 0.16], pE: [-0.2, -0.6, -1], pD: [-0.2, -0.6, 1] }),
  }); };

  // op: como o do chegada.js, mais { quem, outro (os times), jogador: { nome, pele, cabelo, ... } }. Devolve { g, dur, leg, som, quadro(t), fechar }
  async function cena(id, op) {
    if (op && op.jogador && op.jogador.mdo && !RM) try { RM = await Fases.carregar('mdoReacoes'); } catch (e) { RM = null; }
    await preparar(); poses(); const C = CENAS[id](op), S = C.S; S.pronto();
    return { g: S.g, S, dur: C.dur, leg: t(TX[id], op.quem.nome, op.jogador ? op.jogador.nome : ''), som: C.som || 0.8, quadro: (tt) => { C.quadro(tt); S.anda(tt); C.cam(tt); }, fechar: S.fechar };
  }
  const lista = (op) => Object.keys(CENAS).filter((k) => (k !== 'faixa' || (op.jogador && op.jogador.nome)) && (k !== 'casal' || op.outro));
  window.FutebolJS.registrarFase({ id: 'arquibancada', nome: 'A torcida de perto', nucleoMinimo: '9.5.0', iniciar: async () => {}, cena, lista, preparar, setor, cartaz, cachecol, _t: { CENAS, PARES, FAIXAS } });
})();
